import {protect,reserve,costs,status} from './guard.mjs';
import {players,current,credits} from './players.mjs';
import stock from './stock.mjs';
import {checkCard,checkWeapon,readFrame,checkedPack,checkClips,checkBossArt} from './.build/validation.mjs';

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
 const x=checkCard({nick,boss,mode,a,b,pack,pics,film,result,v,base,portraits:raw.portraits,badges:raw.badges,...(clips!==undefined?{clips}:{})});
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
// Client-provided flags never decide whether a submission is public.
// Resolve only known built-in sprite references. Any other image needs review.
function artwork(obj,weapon){
 return (weapon?[obj.ammo,obj.icon]:(obj.pics||[])).filter(Boolean)
}
function restoreArt(obj,weapon){
 for(const image of artwork(obj,weapon)){
  if(typeof image.src==='string'&&/^stock:(0|[1-9][0-9]?)$/.test(image.src)){
   const preset=stock[Number(image.src.slice(6))];
   if(!preset)throw Error('Unknown sprite');
   image.src=preset.src
  }
 }
}
function mixed(env){return env.PUBLISH_POLICY==='mixed'}
async function canPublish(env,player){
 const stores=new Set([env.DB,env.OTHER_GALLERY].filter(Boolean));
 const counts=await Promise.all([...stores].map(async db=>
  (await db.prepare('SELECT strikes FROM gallery_strikes WHERE player=?').bind(player).first())?.strikes||0));
 return counts.reduce((n,x)=>n+x,0)<3
}
async function usePublication(env,player){
 const day=Math.floor((Date.now()+28800000)/86400000);
 const row=await env.PLAYERS.prepare(`INSERT INTO publication_quota(player,day,used) VALUES (?,?,1)
  ON CONFLICT(player) DO UPDATE SET day=excluded.day,
   used=CASE WHEN day<excluded.day THEN 1 ELSE used+1 END
  WHERE day<excluded.day OR (day=excluded.day AND used<3) RETURNING used`).bind(player,day).first();
 return row?day:null
}
async function report(req,env,kind,id){
 const who=await current(req,env);
 if(!who)return json({error:'login'},401);
 await reserve(env,6);
 const db=env.DB;
 await db.batch([
  db.prepare(`INSERT OR IGNORE INTO gallery_votes(kind,item,player)
   SELECT kind,item_id,? FROM moderation WHERE kind=? AND item_id=? AND status='approved'
    AND NOT EXISTS(SELECT 1 FROM gallery_owner WHERE kind=? AND item=? AND player=?)`).bind(who.id,kind,id,kind,id,who.id),
  db.prepare(`UPDATE moderation SET flagged=1,
   status=CASE WHEN (SELECT count(*) FROM gallery_votes WHERE kind=? AND item=?)>=3 THEN 'pending' ELSE status END
   WHERE kind=? AND item_id=? AND status='approved' AND EXISTS
    (SELECT 1 FROM gallery_votes WHERE kind=? AND item=? AND player=?)`).bind(kind,id,kind,id,kind,id,who.id)
 ]);
 return json({ok:true})
}
// Unlisted shares never enter the public tables. A random link grants read access only.
async function gifts(req,env,u,open){
 const db=env.DB,now=Date.now(),path=u.pathname;
 const code=path.match(/^\/api\/gifts\/([a-f0-9]{32})$/)?.[1];
 if(!mixed(env))return json({error:'sharing_off'},409);
 if(req.method==='GET'&&code){
  if(!open||!await allowAudio(env))return audioClosed();
  const row=await db.prepare('SELECT body FROM friend_links WHERE code=? AND expires>?').bind(code,now).first();
  return row?json(JSON.parse(row.body)):json({},404)
 }
 if(req.method!=='POST'||!['/api/gifts','/api/gifts/revoke'].includes(path))return json({},404);
 if(req.headers.get('Origin')!==u.origin||req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return json({},403);
 const revoke=path.endsWith('/revoke'),limit=revoke?256:1700000;
 if(!int(Number(req.headers.get('Content-Length')),2,limit))return json({},413);
 if(!(await env.POST_LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'local'})).success)return json({},429);
 const raw=await req.text();
 if(new TextEncoder().encode(raw).length>limit)return json({},413);
 let payload;
 try{payload=JSON.parse(raw)}catch{return json({},400)}
 if(!uuid(payload?.withdrawToken))return json({},400);
 const key=await receipt(payload.withdrawToken);
 if(revoke){
  await reserve(env,4);
  await db.prepare('DELETE FROM friend_links WHERE receipt=?').bind(key).run();
  return json({ok:true})
 }
 if(!open||!await allowAudio(env))return audioClosed();
 const {kind,data}=payload;
 if(payload.shareMedia!==true||!['weapons','cards','mods'].includes(kind))return json({},400);
 let value;
 try{
  if(kind==='mods'){
   const {clips,portraits,badges,...config}=data;
   value=checkedPack(config);
   Object.assign(value,checkBossArt(data));
   if(clips!==undefined)value.clips=checkClips(clips)
  }else{
   restoreArt(data,kind==='weapons');
   value=kind==='weapons'?checkWeapon(data):cardBody(data)
  }
 }catch{return json({},400)}
 const body=JSON.stringify({kind,data:value});
 if(new TextEncoder().encode(body).length>(kind==='weapons'?262144:kind==='mods'&&!value.portraits&&!value.badges?786432:1700000))return json({},413);
 await reserve(env,24);
 const id=crypto.randomUUID().replaceAll('-',''),expires=now+72*3600000;
 // Bound storage even under concurrent POSTs. Evict at most one expired row per write.
 const [,added]=await db.batch([
  db.prepare('DELETE FROM friend_links WHERE code IN (SELECT code FROM friend_links WHERE expires<=? ORDER BY expires LIMIT 1)').bind(now),
  db.prepare('INSERT INTO friend_links(code,receipt,expires,body) SELECT ?,?,?,? WHERE (SELECT count(*) FROM friend_links)<48').bind(id,key,expires,body)
 ]);
 if(!added.meta.changes)return json({error:'full'},409);
 return json({code:id,expires},201)
}

async function route(req,env){
 const u=new URL(req.url),p=u.pathname,db=env.DB;
 const contact=env.REVIEW_CONTACT?.trim()||'',open=env.SUBMISSIONS==='review'&&!!contact;
 if(p.startsWith('/api/gifts'))return gifts(req,env,u,open);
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
   if(mixed(env))return report(req,env,kind,id);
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
  restoreArt(data,weapon);
  if(weapon){
   thumb=data.thumb;delete data.thumb;
   if(thumb!==undefined&&(typeof thumb!=='string'||!/^[A-Za-z0-9+/]{768}$/.test(thumb)))throw Error('Invalid preview');
   obj=checkWeapon(data)
  }else obj=cardBody(data)
 }catch{return json({},400)}
 const owner=await current(req,env);
 if(!owner||obj.nick!==owner.nick)return json({error:'login'},401);
 if(hasAudio&&!await allowAudio(env))return audioClosed();
 const media=artwork(obj,weapon),preset=stock.find(p=>p.src===(obj.icon||obj.ammo)?.src);
 const needsReview=hasAudio||!!obj.portraits||!!obj.badges||media.some(image=>!stock.some(p=>p.src===image.src))||!!thumb&&!preset;
 const decision=mixed(env)&&!needsReview?'approved':'pending';
 if(decision==='approved')thumb=preset?.thumb;
 if(mixed(env)&&!await canPublish(env,owner.id))return json({error:'suspended'},403);
 await reserve(env,costs.creation);
 const {slot,nick,name,damage,interval,effect,base,v,boss,mode,a,b,pack,pics,film}=obj;
 const audioFlag=hasAudio?{hasAudio:true}:{};
 const summary=JSON.stringify(weapon?{...audioFlag,slot,nick,name,damage,interval,effect,base,thumb}:
  {...audioFlag,v,nick,boss,mode,a,b,base,bossName:pack?.bosses?.[boss]?.name,...(obj.portraits?{portraits:true}:{}),...(obj.badges?{badges:true}:{}),pack:!!pack,pics:!!pics,film:!!film});
 const hash=await receipt(token);
 const day=mixed(env)?await usePublication(env,owner.id):null;
 if(mixed(env)&&day===null)return json({error:'daily'},429);
 const ops=[
  db.prepare('INSERT INTO '+kind+'(summary,body) VALUES (?,?)').bind(summary,JSON.stringify(obj)),
  db.prepare('INSERT INTO moderation(kind,item_id,receipt,status) SELECT ?,max(id),?,? FROM '+kind).bind(kind,hash,decision)
 ];
 if(mixed(env))ops.push(db.prepare('INSERT INTO gallery_owner(kind,item,player) SELECT ?,max(id),? FROM '+kind).bind(kind,owner.id));
 ops.push(db.prepare('DELETE FROM '+kind+' WHERE id IN (SELECT item_id FROM moderation WHERE kind=? AND status=? ORDER BY item_id DESC LIMIT -1 OFFSET 100)').bind(kind,decision));
 try{
  const [write]=await db.batch(ops);
  return json({id:write.meta.last_row_id,status:decision},201)
 }catch(err){
  if(day!==null)await env.PLAYERS.prepare('UPDATE publication_quota SET used=used-1 WHERE player=? AND day=? AND used>0').bind(owner.id,day).run();
  throw err
 }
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
