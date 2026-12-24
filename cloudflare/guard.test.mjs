import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from './worker.mjs';
import {protect} from './guard.mjs';
const db=new DatabaseSync(':memory:');
for(const file of ['players.sql','guard.sql','guard.sql'])db.exec(readFileSync(new URL(file,import.meta.url),'utf8'));
const players={prepare(sql){
 const s=db.prepare(sql);return {bind(...a){return {first:()=>s.get(...a),all:()=>({results:s.all(...a)}),run:()=>({meta:s.run(...a)})}}}
},batch(batch){return batch.map(x=>x.run())}};
const env={PLAYERS:players,SUBMISSIONS:'review',REVIEW_CONTACT:'contact',WRITE_BUDGET:'32',READ_BUDGET:'40000',POST_LIMIT:{limit:async()=>({success:true})},READ_LIMIT:{limit:async()=>({success:true})}};
let now=Date.UTC(2026,11,19,23,58);
Date.now=()=>now;
const request=(path,post=false,loggedIn=false,origin='https://arcade.invalid')=>{
 const body=post?JSON.stringify({kind:'rush',mode:0}):undefined;
 return new Request(origin+'/api/'+path,{method:post?'POST':'GET',body,headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(body?.length||0),...(loggedIn?{cookie:'__Host-arc='+'a'.repeat(32)}:{})}})
};
const start=(e=env)=>worker.fetch(request('start',true),e);
const info=async()=>await (await worker.fetch(request('info'),env)).json();
assert.equal((await info()).low,false);
assert.equal((await start()).status,200);
assert.equal((await start()).status,200);
assert.equal((await start()).headers.get('X-Arcade-Budget'),'low');
assert.equal((await info()).low,true);
const race=await Promise.all([start(),start(),start()]);
assert.deepEqual(race.map(x=>x.status).sort(),[200,503,503]);
assert.equal((await info()).open,false);
assert.equal(db.prepare('SELECT count(*) n FROM tickets').get().n,4);
assert.equal(db.prepare('SELECT spent FROM arcade_budget').get().spent,32);
assert.equal((await start()).headers.get('X-Arcade-Budget'),'closed');
assert.equal((await worker.fetch(request('scores'),env)).status,200);
now+=120001;
assert.equal((await info()).open,true);
assert.equal((await start()).status,200);
assert.equal((await start({...env,WRITE_BUDGET:'invalid'})).status,503);
assert.equal((await worker.fetch(request('me'),{...env,READ_LIMIT:{limit:async()=>({success:false})}})).status,429);
const cache=new Map();
globalThis.caches={default:{match:async k=>cache.get(k)?.clone(),put:async (k,r)=>cache.set(k,r)}};
let calls=0;
const serve=protect(async r=>Response.json({calls:++calls,personal:r.headers.has('Cookie')}));
for(const path of ['cards','weapons','scores?kind=rush&mode=0&period=day']){
 const res=await serve(request(path),env);
 assert.match(res.headers.get('Cache-Control'),/^private, max-age=/);
 const n=(await res.json()).calls;
 assert.equal((await (await serve(request(path),env)).json()).calls,n);
 now+=61000;
 assert.notEqual((await (await serve(request(path),env)).json()).calls,n)
}
for(const path of ['me','cards/1','weapons/2','scores']){
 const a=await (await serve(request(path,false,true),env)).json();
 const b=await (await serve(request(path,false,true),env)).json();
 assert.ok(a.personal&&b.personal&&a.calls!==b.calls)
}
assert.equal((await (await serve(request('scores'),env)).json()).personal,false);
assert.equal(cache.size,3);
console.log('PASS atomic shared budget, warning, read-only and UTC reset, rate limit, cache expiry and isolation');

// A second gate is shared across both language Workers. It must fail closed.
const initial=now;
for(const bad of [undefined,null,'',' 8','-1','0','abc','1e3',1.5,60001]){
 assert.equal((await start({...env,WRITE_BUDGET:bad})).status,503);
 assert.equal((await (await worker.fetch(request('info'),{...env,WRITE_BUDGET:bad})).json()).open,false);
 assert.equal((await worker.fetch(request('me'),{...env,READ_BUDGET:bad})).status,503)
}
assert.equal((await worker.fetch(request('me'),{...env,READ_LIMIT:undefined})).status,503);
now=initial+86400000;
let reads=0;
const gate=()=>protect(async()=>Response.json({ok:++reads}));
const left=gate(),right=gate(),budget={...env,READ_BUDGET:'11'};
const call=(side=left,path='me',e=budget)=>side(request(path),e);
assert.equal((await call(left,'cards')).status,200);
assert.equal((await call(right,'me')).headers.get('X-Arcade-Budget'),'low');
const day=()=>Math.floor(now/86400000);
const counter=()=>db.prepare('SELECT spent FROM arcade_reads WHERE day=?').get(day())?.spent||0;
assert.equal(counter(),11);
for(let i=0;i<7;i++)assert.equal((await call()).status,200);
for(let i=0;i<2;i++)assert.equal((await call(right)).status,200);
assert.equal(reads,11);
assert.equal((await call()).status,503);
assert.equal((await call(right)).status,503);
assert.equal((await call(gate())).status,503);
assert.equal((await call(right,'cards')).status,200);
assert.equal(reads,11); // cached public page is still usable
assert.equal((await worker.fetch(request('me'),budget)).status,503);
assert.equal((await start(budget)).status,200); // separate write budget
now+=86400000;
assert.equal((await call()).status,200);
assert.equal(counter(),8);
now+=86400000; // old unused allocation expires
const surge=await Promise.all(Array.from({length:32},()=>call(gate())));
assert.equal(surge.filter(x=>x.status===200).length,2);
assert.equal(counter(),11);
const down={...budget,PLAYERS:{prepare(){throw Error('unavailable')}}};
assert.equal((await call(gate(),'me',down)).status,503);
assert.equal((await start(down)).status,503);
console.log('PASS missing settings, cross-site read allocations, cache hits, simultaneous claims, D1 outage and daily rollover');
