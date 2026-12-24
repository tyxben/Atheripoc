import {reserve,costs} from './guard.mjs';
const DAY=86400000, TTL=180*DAY;
const kinds=['rush','solo','infinite','mod','remix'];
const number=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const dayAt=t=>Math.floor((t+28800000)/DAY);
const query=(db,sql,...args)=>db.prepare(sql).bind(...args);
const answer=(obj,status=200,session)=>Response.json(obj,{status,headers:{
 'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
 ...(session===undefined?{}:{'Set-Cookie':'__Host-arc='+session+'; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age='+(session?TTL/1000:0)})
}});
const fail=(error,status=400,extra={})=>answer({error,...extra},status);
const bytes=()=>crypto.randomUUID().replaceAll('-','');
async function hash(value){
 const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return btoa(String.fromCharCode(...new Uint8Array(b)))
}
export async function current(req,env){
 const token=req.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-arc=([a-f0-9]{32})(?:;|$)/)?.[1];
 if(!token||!env.PLAYERS)return null;
 return query(env.PLAYERS,'SELECT p.id,p.nick,p.title,s.digest FROM sessions s JOIN players p ON p.id=s.player WHERE digest=? AND expires>?',await hash(token),Date.now()).first()
}
export async function credits(env,rows){
 if(!env.PLAYERS||!rows.length)return rows;
 const names=[...new Set(rows.map(r=>r.nick))];
 const {results}=await query(env.PLAYERS,'SELECT nick,title FROM players WHERE nick IN ('+names.map(()=>'?').join(',')+')',...names).all();
 const byName=new Map(results.map(x=>[x.nick,x.title]));
 return rows.map(r=>({...r,title:byName.get(r.nick)||''}))
}
const clean=n=>typeof n==='string'?n.trim().normalize('NFKC'):'';
const reserved=new Set(['atheripoc','admin','administrator','moderator','official','guest','anonymous','staff-pick','launch','匿名玩家','官方','管理员','街机精选','首发挑战']);
function valid(n){return /^[\p{L}\p{N}_-]{1,12}$/u.test(n)&&!reserved.has(n.toLowerCase())}
async function identity(req,env,data,me,now,ip){
 const db=env.PLAYERS,claim=data.action==='claim';
 if(me)return fail('signed',409);
 const nick=clean(data.nick);
 if(claim&&!valid(nick))return fail('name');
 const code=String(data.code||'').toLowerCase().replace(/[-\s]/g,'');
 if(!claim&&!/^[0-9a-f]{32}$/.test(code))return fail('code');
 // Expiring, salted network buckets are shared across both language sites.
 const digest=await hash([env.TURN_SECRET,Math.floor(now/3600000),ip].join('|'));
 const {count}=await query(db,'INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(digest) DO UPDATE SET count=count+1 RETURNING count',digest,now+3600000).first();
 if(count>30)return fail('rate',429);
 if(count>3){
  if(!env.TURN_SECRET||!env.TURN_KEY)return fail('rate',429);
  const prompt=()=>fail('challenge',403,{key:env.TURN_KEY});
  if(typeof data.proof!=='string'||!data.proof||data.proof.length>2048)return prompt();
  const result=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',
   body:new URLSearchParams({secret:env.TURN_SECRET,response:data.proof,remoteip:ip})}).then(r=>r.json());
  if(!result.success||result.hostname!==new URL(req.url).hostname||result.action!=='player')return prompt()
 }
 const recovery=claim?bytes():code, key=await hash('recover:'+recovery);
 const player=claim?await query(db,'INSERT INTO players(nick,canonical,recovery,created) VALUES(?,?,?,?) ON CONFLICT DO NOTHING RETURNING id,nick',nick,nick.toLowerCase(),key,now).first()
  :await query(db,'SELECT id,nick FROM players WHERE recovery=?',key).first();
 if(!player)return claim?fail('taken',409):fail('code',403);
 const session=bytes();
 await db.batch([
  query(db,'DELETE FROM attempts WHERE digest IN (SELECT digest FROM attempts WHERE expires<? ORDER BY expires LIMIT 4)',now),
  query(db,'DELETE FROM sessions WHERE digest IN (SELECT digest FROM sessions WHERE expires<? ORDER BY expires LIMIT 4)',now),
  query(db,'INSERT INTO sessions VALUES(?,?,?)',await hash(session),player.id,now+TTL)
 ]);
 return answer({nick:player.nick,...(claim?{code:recovery.match(/.{4}/g).join('-')}:{})},200,session)
}
async function badges(db,id){
 // First place means having held first at least once on a standard rush board.
 const row=await query(db,`WITH mine AS (
 SELECT *,day-dense_rank() OVER(ORDER BY day) streak FROM scores WHERE player=? AND status='ok'
 ) SELECT count(*) AS first, max(win AND kind='rush') AS win,
 max(win AND kind='rush' AND mode=2) AS hell,max(win AND gold AND kind='rush') AS gold,
 EXISTS(SELECT streak FROM mine GROUP BY streak HAVING count(DISTINCT day)>=7) AS week,
 EXISTS(SELECT 1 FROM awards WHERE player=? AND badge='daily') AS daily,
 EXISTS(SELECT 1 FROM awards WHERE player=? AND badge='champion') AS champion FROM mine`,id,id,id).first();
 return Object.keys(row).filter(k=>row[k])
}
async function profile(db,me,day){
 const reset=(day+1)*DAY-28800000;
 if(!me)return {reset,used:0};
 const today=await query(db,'SELECT status,count(*) OVER() AS used FROM scores WHERE player=? AND day=? ORDER BY id DESC LIMIT 1',me.id,day).first();
 return {nick:me.nick,title:me.title,badges:await badges(db,me.id),today:today?.status||'',used:today?.used||0,reset}
}
async function board(u,db,me,day){
 const p=u.searchParams,kind=p.get('kind')??'rush',mode=Number(p.get('mode')||0),period=p.get('period')||'day';
 if(!kinds.includes(kind)||!number(mode,0,2)||!['day','week','all'].includes(period))return fail('format');
 const start=period==='all'?0:period==='week'?day-(day+3)%7:day;
 const {results}=await query(db,`WITH best AS (
 SELECT id,player,stage,win,score,row_number() OVER(PARTITION BY player ORDER BY score DESC,id) pick
 FROM scores WHERE kind=? AND mode=? AND status='ok' AND day BETWEEN ? AND ?
 ), ranked AS (
 SELECT *,row_number() OVER(ORDER BY score DESC,id) place,lag(score) OVER(ORDER BY score DESC,id) ahead FROM best WHERE pick=1
 )
 SELECT nick,title,score,stage,win,place,ahead,player=? mine FROM ranked JOIN players p ON p.id=player
 WHERE place<=100 OR player=? ORDER BY place`,kind,mode,start,day,me?.id||0,me?.id||0).all();
 return answer({rows:results.filter(x=>x.place<=100),mine:results.find(x=>x.mine)||null,reset:(day+1)*DAY-28800000})
}
async function submit(db,me,d,day,now,readFrame){
 if(!me||d.nick!==undefined&&d.nick!==me.nick)return fail('login',401);
 const {ticket,score,stage,win,kind,mode,gold,grazes,dunks,seconds,film}=d;
 if(typeof ticket!=='string'||ticket.length!==36)return fail('ticket');
 async function existing(){
  const {results}=await query(db,'SELECT ticket,status FROM scores WHERE player=? AND day=?',me.id,day).all();
  const same=results.find(row=>row.ticket===ticket);
  return same?answer({status:same.status,used:results.length}):results.length>=2?fail('daily',409):null
 }
 const prior=await existing();
 if(prior)return prior;
 const start=await query(db,'SELECT * FROM tickets WHERE id=? AND started>?',ticket,now-6*3600000).first();
 if(!start||start.mode!==mode||start.kind!==kind)return fail('ticket');
 if(!number(score,0,99999999)||!number(stage,1,12)||typeof win!=='boolean'||typeof gold!=='boolean'||
    !number(grazes,0,999999)||!number(dunks,0,99999)||!number(seconds,0,21600)||
    !Array.isArray(film)||!film.length||film.length>1600||seconds*1000>now-start.started+30000||
    gold&&kind!=='rush'||win&&kind==='rush'&&stage!==12)return fail('format');
 let frames;
 try{frames=film.map(readFrame)}catch{return fail('film')}
 const last=frames.at(-1),rush=kind==='rush';
 if(last[0]!==stage-1||frames.some(f=>f[1]>[6,5,4][mode]||f[2]>100)||(!win&&last[1]!==0)||(win&&last[2]!==0))return fail('film');
 if(rush&&(score>25000+seconds*20000||grazes>100+seconds*40||dunks>10+seconds*5||stage>seconds+2))return fail('format');
 const suspicious=score>300000||score>25000+seconds*2400||grazes>80+seconds*8||
    rush&&(seconds<(stage-1)*3||frames.length<Math.min(1500,Math.max(0,seconds-1)*6)||frames.some((f,i)=>i&&(f[0]<frames[i-1][0]||f[0]>frames[i-1][0]+1)));
 const status=suspicious?'review':'ok';
 const batch=[query(db,`INSERT OR IGNORE INTO scores(player,day,ticket,kind,mode,score,stage,win,gold,grazes,dunks,seconds,status,created,slot)
 SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,1+count(*) FROM scores WHERE player=? AND day=? HAVING count(*)<2`,me.id,day,ticket,kind,mode,score,stage,+win,+gold,grazes,dunks,seconds,status,now,me.id,day)];
 if(suspicious)batch.push(query(db,`INSERT OR IGNORE INTO replays SELECT id,? FROM scores WHERE player=? AND ticket=? AND status='review'`,JSON.stringify(film),me.id,ticket));
 if(!suspicious&&rush)for(const [badge,first] of [['daily',day],['champion',0]]){
  batch.push(query(db,`INSERT OR IGNORE INTO awards SELECT ?,? WHERE ?=(SELECT ticket FROM scores
   WHERE kind='rush' AND mode=? AND status='ok' AND day>=? ORDER BY score DESC,id LIMIT 1)
   AND EXISTS(SELECT 1 FROM scores WHERE player=? AND ticket=?)`,me.id,badge,ticket,mode,first,me.id,ticket))
 }
 const [write]=await db.batch(batch);
 if(!write.meta.changes)return (await existing())||fail('ticket',409);
 return answer({status},201)
}
export async function players(req,env,readFrame){
 const u=new URL(req.url),p=u.pathname.slice(5),now=Date.now(),day=dayAt(now),db=env.PLAYERS;
 if(!db)return fail('closed',503);
 if(req.method==='GET'){
  if(p==='availability'){
   const nick=clean(u.searchParams.get('nick'));
   return answer({valid:valid(nick),available:valid(nick)&&!await query(db,'SELECT 1 FROM players WHERE canonical=?',nick.toLowerCase()).first()})
  }
  const me=await current(req,env);
  if(p==='me')return answer(await profile(db,me,day));
  if(p==='scores')return board(u,db,me,day);
  return fail('method',405)
 }
 if(req.method!=='POST'||req.headers.get('Origin')!==u.origin||req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return fail('origin',403);
 if(env.SUBMISSIONS!=='review'||!env.REVIEW_CONTACT?.trim())return fail('closed',503);
 const ip=req.headers.get('CF-Connecting-IP')||'local',limit=p==='scores'?900000:4096;
 if(!number(Number(req.headers.get('Content-Length')),2,limit))return fail('length',413);
 if(!(await env.POST_LIMIT.limit({key:p+':'+ip})).success)return fail('rate',429);
 let data;
 try{data=await req.json();if(!data||typeof data!=='object')throw Error()}catch{return fail('format')}
 if(!data||typeof data!=='object'||Array.isArray(data))return fail('format');
 if(p==='start'){
  if(!kinds.includes(data.kind)||!number(data.mode,0,2))return fail('format');
  await reserve(env,costs.start);
  const ticket=crypto.randomUUID();
  await db.batch([query(db,'DELETE FROM tickets WHERE id IN (SELECT id FROM tickets WHERE started<? ORDER BY started LIMIT 4)',now-6*3600000),query(db,'INSERT INTO tickets VALUES(?,?,?,?)',ticket,data.kind,data.mode,now)]);
  return answer({ticket})
 }
 const me=await current(req,env);
 if(p==='scores'){
  if(!me)return fail('login',401);
  await reserve(env,costs.score);
  return submit(db,me,data,day,now,readFrame)
 }
 if(['claim','recover','title'].includes(data?.action))await reserve(env,costs.identity);
 if(data.action==='claim'||data.action==='recover')return identity(req,env,data,me,now,ip);
 if(!me)return fail('login',401);
 if(data.action==='logout'){
  await query(db,'DELETE FROM sessions WHERE digest=?',me.digest).run();
  return answer({ok:true},200,'')
 }
 if(data.action==='title'){
  if(data.title!==''&&!(await badges(db,me.id)).includes(data.title))return fail('locked',403);
  await query(db,'UPDATE players SET title=? WHERE id=?',data.title,me.id).run();
  return answer({ok:true})
 }
 return fail('format')
}
