import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import zh from './worker.mjs';
import en from '../en/cloudflare/worker.mjs';
const db=new DatabaseSync(':memory:');
const schema=readFileSync(new URL('./players.sql',import.meta.url),'utf8');
db.exec(schema);db.exec(schema);
const players={prepare(q){
 const s=db.prepare(q);
 return {bind(...a){return {first:()=>s.get(...a),all:()=>({results:s.all(...a)}),run:()=>({meta:s.run(...a)})}}}
},batch(st){db.exec('BEGIN');try{let rows=st.map(x=>x.run());db.exec('COMMIT');return rows}catch(e){db.exec('ROLLBACK');throw e}}};
const env={WRITE_BUDGET:'60000',READ_BUDGET:'40000',READ_LIMIT:{limit:async()=>({success:true})},SUBMISSIONS:'review',REVIEW_CONTACT:'test',PLAYERS:players,POST_LIMIT:{limit:async()=>({success:true})},TURN_SECRET:'test',TURN_KEY:'test'};
let now=Date.parse('2026-12-20T15:59:58Z');
const day=86400000;Date.now=()=>now;
function browser(worker,ip){
 const origin=worker===zh?'https://zh.invalid':'https://en.invalid';
 let cookie='';
 return async(path,d,status=200,extra={})=>{
  const body=d?JSON.stringify(d):undefined;
  const r=await worker.fetch(new Request(origin+'/api/'+path,{method:d?'POST':'GET',body,headers:{Cookie:cookie,Origin:origin,'CF-Connecting-IP':ip,'Content-Type':'application/json','Content-Length':String(body?.length?Buffer.byteLength(body):0),...extra}}),env);
  if(r.headers.has('Set-Cookie')){
   const h=r.headers.get('Set-Cookie');assert.ok(h.includes('HttpOnly')&&h.includes('Secure'));cookie=h.split(';')[0]
  }
  const obj=await r.json();
  assert.equal(r.status,status,path+' '+JSON.stringify(obj).slice(0,100));return obj
 }
}
const a=browser(zh,'a'),b=browser(en,'b'),c=browser(en,'c');
const claim=(p,n,s=200)=>p('me',{action:'claim',nick:n},s);
const one=await claim(a,'米Test');
await claim(b,'米tEsT',409);await claim(b,'米Ｔｅｓｔ',409);
assert.ok(!(await b('availability?nick='+encodeURIComponent('米test'))).available);
await b('me',{action:'recover',code:one.code});await claim(c,'Owner2');
assert.equal((await b('me')).nick,'米Test');
assert.ok(!(await b('me')).code);
assert.equal((await b('me',{action:'title',title:'gold'},403)).error,'locked');
await c('me',{action:'logout'},403,{Origin:'https://other.invalid'});
const d=browser(en,'d');await claim(d,'anonymous',400);
for(let i=0;i<3;i++)await claim(d,'Owner2',409);
assert.equal((await claim(d,'Foo',403)).error,'challenge');
const orig=globalThis.fetch;
globalThis.fetch=async()=>Response.json({success:true,hostname:'zh.invalid',action:'player'});
await d('me',{action:'claim',nick:'Foo',proof:'bad-host'},403);
globalThis.fetch=async()=>Response.json({success:true,hostname:'en.invalid',action:'player'});
await d('me',{action:'claim',nick:'Foo',proof:'pass'});globalThis.fetch=orig;
const frame=Buffer.alloc(17);frame[2]=12;frame[4]=83;
async function make(p,score,mode=0,kind='rush'){
 const {ticket}=await p('start',{kind,mode});
 return {ticket,mode,kind,stage:1,win:false,gold:false,score,dunks:0,grazes:0,seconds:0,film:[frame.toString('base64')]}
}
const run=await make(a,4100);
await a('scores',{...run,mode:1},400);await a('scores',{...run,score:9999999},400);
await a('scores',{...run,film:['x']},400);
await a('scores',run,201);await b('scores',run,200);
assert.equal((await b('me')).used,1);
const lower=await make(b,4000);
await b('scores',lower,201);
await a('scores',run,200);
assert.equal((await a('me')).used,2);
assert.equal((await a('scores')).mine.score,4100);
assert.equal((await b('scores')).rows.length,1);
await b('scores',await make(b,12,2,'solo'),409);
await c('scores',await make(c,4100),201);
assert.equal((await c('scores')).mine.place,2);
assert.ok((await a('me')).badges.includes('champion'));
await b('me',{action:'title',title:'first'});
assert.equal((await a('scores')).mine.title,'first');
assert.equal((await a('scores?mode=1')).rows.length,0);
now+=2000;
assert.equal((await a('scores?period=week')).rows.length,0);
assert.equal((await a('scores?period=all')).rows.length,2);
assert.equal((await a('me')).today,'');
const p=await make(a,2000),q=await make(b,3200,2,'mod');
assert.equal((await b('me')).used,0);
await b('scores',await make(b,1500),201);
const race=await Promise.allSettled([a('scores',p,201),b('scores',q,201)]);
assert.equal(race.filter(x=>x.status==='fulfilled').length,1);
assert.match(race.find(x=>x.status==='rejected').reason.message,/daily/);
assert.equal(db.prepare('SELECT count(*) n FROM scores WHERE player=1').get().n,4);
for(let i=1;i<=4;i++){now+=day;await a('scores',await make(a,3000+i),201)}
assert.ok(!(await a('me')).badges.includes('week'));
now+=day;await a('scores',await make(a,3005),201);
assert.equal((await a('scores?period=week')).mine.score,3005);
assert.equal((await b('scores?period=all')).mine.score,4100);
assert.ok((await a('me')).badges.includes('week'));
const review=await make(c,302000,1,'remix');
assert.equal((await c('scores',review,201)).status,'review');
assert.equal((await c('scores?mode=1&kind=remix')).rows.length,0);
assert.equal((await c('me')).used,1);
await c('scores',await make(c,2000,1,'solo'),201);
await c('scores',await make(c,1000),409);
assert.equal(db.prepare('SELECT count(*) n FROM replays').get().n,1);
db.exec("UPDATE scores SET status='ok' WHERE status='review'");
assert.equal(db.prepare('SELECT count(*) n FROM replays').get().n,0);
assert.equal((await c('scores?mode=1&kind=remix')).rows.length,1);
const add=db.prepare('INSERT INTO players(nick,canonical,recovery,created) VALUES(?,?,?,1)');
for(let i=0;i<103;i++){
 const id=add.run('P'+i,'p'+i,'r'+i).lastInsertRowid;
 db.prepare("INSERT INTO scores(player,day,ticket,kind,mode,score,stage,win,gold,grazes,dunks,seconds,status,created) VALUES(?,?,?,'rush',0,5500,1,0,0,0,0,1,'ok',0)").run(id,Math.floor((now+28800000)/day),'r'+i)
}
const result=await b('scores');
assert.equal(result.rows.length,100);assert.equal(result.mine.place,104);
assert.ok(!JSON.stringify(result).includes('ticket'));
await a('me',{action:'logout'});assert.ok(!(await a('me')).nick);assert.equal((await b('me')).nick,'米Test');
console.log('Global identity, recovery, challenge, cross-site race, UTC+8 reset, weekly and all-time best, titles, replay review, top 100 + own rank PASS');
