import {protect,reserve,costs,status} from './guard.mjs';
import {players,current,credits} from './players.mjs';
import {checkCard,checkWeapon,readFrame} from './.build/validation.mjs';

const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const validNick=n=>typeof n==='string'&&/^[\p{L}\p{N}_-]{1,12}$/u.test(n);
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function scoreRow({nick,mode,kind,stage,win,score,grazes,dunks}){
 if(!validNick(nick)||!int(mode,0,2)||!int(stage,1,12)||!['Solo','Rush','Infinite','Mod','Remix'].includes(kind)||
 typeof win!=='boolean'||![score,grazes,dunks].every(n=>int(n,0,99999999)))throw Error('Invalid score');
 return {nick,mode,kind,stage,win,score,grazes,dunks}
}
function cardBody(raw){
 const {nick,boss,mode,a,b,pack,pics,film,result,v,base,clips}=raw;
 const x=checkCard({nick,boss,mode,a,b,pack,pics,film,result,v,base,...(clips!==undefined?{clips}:{})});
 if(pack!=null&&(!pack||JSON.stringify(pack).length>20000))throw Error('Invalid pack');
 if(pics!=null){
  if(!pics)throw Error('Invalid art');
  x.pics=pics.map(p=>{
   if(p===null)return null;
   if(!p||!(p.src.startsWith('data:image/png;base64,iVBORw0KGgo')||p.src.startsWith('data:image/webp;base64,UklGR')))throw Error('Invalid art');
   return {src:p.src,angle:p.angle,size:p.size}
  })
 }
 delete x.result;
 if(film!=null){
  if(!film)throw Error('Invalid replay');
  x.result=scoreRow({...result,nick})
 }
 return x
}
async function recent(db,count=100){
 const {results}=await db.prepare('SELECT body FROM runs ORDER BY id DESC LIMIT ?').bind(count).all();
 return results.map(r=>scoreRow(JSON.parse(r.body)))
}
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(s);
async function receipt(token){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
 return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}
// Audio rides on the moderated record. It is never returned by list or detail.
const audioClosed=()=>json({error:'audio_closed'},409);
async function allowAudio(env){
 if(env.COMMUNITY_AUDIO!=='review'||env.guard.low)return false;
 const state=await status(env);
 if(state.low||state.readOnly)return false;
 const limit=Number(env.READ_BUDGET);
 if(!Number.isInteger(limit)||limit<1||limit>40000)return false;
 const row=await env.PLAYERS.prepare('SELECT spent FROM arcade_reads WHERE day=?').bind(Math.floor(Date.now()/86400000)).first();
 return (row?.spent??0)<limit*.75
}
async function route(req,env){
 const u=new URL(req.url),p=u.pathname,db=env.DB;
 const contact=env.REVIEW_CONTACT?.trim()||'',open=env.SUBMISSIONS==='review'&&!!contact;
 // Only allow the two literal table names in SQL.
 if(['/api/me','/api/availability','/api/start','/api/scores'].includes(p))return players(req,env,readFrame);
 const match=p.match(/^\/api\/(cards|weapons)(?:\/([0-9]{1,15})(?:\/(report|withdraw|status|audio))?)?$/);
 const [,kind,num,action]=match||[],id=Number(num);
 if(req.method==='GET'){
  if(p==='/api/info'){
   const info=await status(env);
   return json({open:open&&!info.readOnly,contact,...info})
  }
  // Only public summaries. Bypass the cache so a moderation change takes effect on the next view.
  if(p==='/api/featured'){
   const day=Math.floor((Date.now()+28800000)/86400000);
   async function pick(table){
    const {results}=await db.prepare('SELECT id,summary FROM '+table+
     " JOIN moderation ON item_id=id WHERE kind=? AND status='approved' AND flagged=0 ORDER BY item_id DESC LIMIT 24").bind(table).all();
    if(!results.length)return null;
    const row=results[day%results.length];
    return {...JSON.parse(row.summary),id:row.id}
   }
   const [card,weapon]=await Promise.all([pick('cards'),pick('weapons')]);
   return json({card,weapon})
  }
  if(action==='audio'){
   if(!open||!await allowAudio(env))return audioClosed();
   const item=await db.prepare("SELECT json_extract(body,'$.clips') AS clips FROM "+kind+
    " JOIN moderation ON item_id=id WHERE kind=? AND item_id=? AND status='approved' AND flagged=0").bind(kind,id).first();
   return item?.clips?json(JSON.parse(item.clips)):json({},404)
  }
  if(!match||action)return json({},404);
  const visible=" FROM "+kind+" JOIN moderation ON item_id=id WHERE kind=? AND status='approved'";
  if(num){
   const row=await db.prepare('SELECT body'+visible+' AND id=?').bind(kind,id).first();
   if(!row)return json({},404);
   const data=JSON.parse(row.body);
   delete data.clips;
   return json(data)
  }
  const {results}=await db.prepare('SELECT id,summary'+visible+' ORDER BY id DESC LIMIT 30').bind(kind).all();
  return json(await credits(env,results.map(r=>({...JSON.parse(r.summary),id:r.id}))))
 }
 if(req.method!=='POST'||!match||action==='audio'||(num&&!action))return json({},405);
 if(req.headers.get('Origin')!==u.origin||req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return json({},403);
 if(!action&&!open)return json({},503);
 const card=kind==='cards',weapon=kind==='weapons',limit=action?1024:weapon?262144:card?1700000:1024;
 const len=Number(req.headers.get('Content-Length'));
 if(!int(len,2,limit))return json({},413);
 const rate=await env.POST_LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'local'});
 if(!rate.success)return json({},429);
 const raw=await req.text();
 if(new TextEncoder().encode(raw).length>limit)return json({},413);
 let data;
 try{data=JSON.parse(raw);if(!data||typeof data!=='object')throw Error()}catch{return json({},400)}
 if(action){
  if(action==='report'){
   await db.prepare("UPDATE moderation SET flagged=1 WHERE flagged=0 AND kind=? AND item_id=? AND status='approved'").bind(kind,id).run();
   return json({ok:true})
  }
  if(!uuid(data.token))return json({},403);
  const key=await receipt(data.token);
  // ID 0 resolves a receipt when the original POST response was lost.
  const row=await db.prepare('SELECT item_id,status FROM moderation WHERE kind=? AND receipt=?').bind(kind,key).first();
  if(!row||id&&row.item_id!==id)return json({status:'removed'});
  if(action==='status')return json({status:row.status,id:row.item_id});
  await db.prepare('DELETE FROM '+kind+' WHERE id=?').bind(row.item_id).run();
  return json({status:'removed'})
 }
 const hasAudio=Object.hasOwn(data,'clips');
 if(hasAudio&&data.shareAudio!==true)return json({},400);
 delete data.shareAudio;
 let obj,thumb;
 const token=data.withdrawToken;delete data.withdrawToken;
 if(kind&&!uuid(token))return json({},400);
 try{
  if(weapon){
   thumb=data.thumb;delete data.thumb;
   if(thumb!==undefined&&(typeof thumb!=='string'||!/^[A-Za-z0-9+/]{768}$/.test(thumb)))throw Error('Invalid preview');
   obj=checkWeapon(data)
  }else obj=cardBody(data)
 }catch{return json({},400)}
 const owner=await current(req,env);
 if(!owner||obj.nick!==owner.nick)return json({error:'login'},401);
 if(hasAudio&&!await allowAudio(env))return audioClosed();
 await reserve(env,costs.creation);
 const {slot,nick,name,damage,interval,effect,base,v,boss,mode,a,b,pack,pics,film}=obj;
 const audioFlag=hasAudio?{hasAudio:true}:{};
 const summary=JSON.stringify(weapon?{...audioFlag,slot,nick,name,damage,interval,effect,base,thumb}:
  {...audioFlag,v,nick,boss,mode,a,b,base,bossName:pack?.bosses?.[boss]?.name,pack:!!pack,pics:!!pics,film:!!film});
 const hash=await receipt(token);
 // One batch is a transaction. New submissions never evict approved work.
 const [write]=await db.batch([
  db.prepare('INSERT INTO '+kind+'(summary,body) VALUES (?,?)').bind(summary,JSON.stringify(obj)),
  db.prepare('INSERT INTO moderation(kind,item_id,receipt) SELECT ?,max(id),? FROM '+kind).bind(kind,hash),
  db.prepare("DELETE FROM "+kind+" WHERE id IN (SELECT item_id FROM moderation WHERE kind=? AND status='pending' ORDER BY item_id DESC LIMIT -1 OFFSET 100)").bind(kind)
 ]);
 return json({id:write.meta.last_row_id,status:'pending'},201)
}
export function markdown(rows){
 const header=['# Atheripoc · Leaderboard','', 'Best score per mode, difficulty and nickname across the last 1,000 runs. Scores are self-reported and identical nicknames are grouped.','',
 '| Player | Runs | Mode | Difficulty | Stage | Result | Score | Grazes | Splats |','| --- | --- | --- | --- | --- | --- | --- | --- | --- |'];
 const players=new Map();
 for(const row of rows){
  const r=scoreRow(row),key=[r.kind,r.mode,r.nick].join('/'),old=players.get(key);
  const best=old&&old.score>=r.score?old:r;
  best.plays=(old?.plays||0)+1;players.set(key,best)
 }
 return header.concat([...players.values()].sort((a,b)=>a.kind.localeCompare(b.kind)||a.mode-b.mode||b.score-a.score).map(r=>['',r.nick.replaceAll('_','\\_'),r.plays,r.kind,['Normal','Hard','Hell'][r.mode],r.stage,r.win?'Win':'Loss',r.score,r.grazes,r.dunks,''].join(' | ').trim())).join('\n')+'\n'
}
export async function sync(env,send=fetch){
 if(!env.GITHUB_REPO||!env.GH_TOKEN)return;
 if(!/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(env.GITHUB_REPO))throw Error('Invalid GitHub repository');
 const rows=await recent(env.DB,1000);if(!rows.length)return;
 const url='https://api.github.com/repos/'+env.GITHUB_REPO+'/contents/PLAYERS.md';
 const headers={Authorization:'Bearer '+env.GH_TOKEN,'User-Agent':'Atheripoc-Arcade',Accept:'application/vnd.github+json'};
 const res=await send(url,{headers,redirect:'error'});
 if(!res.ok&&res.status!==404)throw Error('GitHub read '+res.status);
 const file=res.ok?await res.json():null;
 const bytes=new TextEncoder().encode(markdown(rows));
 let str='';
 for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,i+8192));
 const content=btoa(str);
 if(file&&!atob(file.content||'').startsWith('# Atheripoc '))throw Error('PLAYERS.md is not an arcade report');
 if(file?.content?.replace(/\s/g,'')===content)return;
 const write=await send(url,{method:'PUT',headers:{...headers,'Content-Type':'application/json'},redirect:'error',
 body:JSON.stringify({message:'Update arcade scores',content,sha:file?.sha})});
 if(!write.ok)throw Error('GitHub write '+write.status)
}
export default {fetch:protect(route),scheduled(_event,env,ctx){ctx.waitUntil(sync(env))}};
