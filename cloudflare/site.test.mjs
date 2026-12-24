import assert from 'node:assert/strict';
import site from './site.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
function db(file){
 const engine=new DatabaseSync(':memory:');
 engine.exec(readFileSync(new URL(file,import.meta.url),'utf8'));
 return {engine,prepare(sql){
  const st=engine.prepare(sql);let args=[];
  return {bind(...v){args=v;return this},first(){return st.get(...args)},all(){return {results:st.all(...args)}},run(){return {meta:st.run(...args)}}}
 }}
}
const ok={limit:async()=>({success:true})};
const env={DB:db('./schema.sql'),DB_EN:db('../en/cloudflare/schema.sql'),PLAYERS:db('./players.sql'),READ_BUDGET:'40000',WRITE_BUDGET:'60000',READ_LIMIT:ok,POST_LIMIT:ok};
const cache=new Map();
globalThis.caches={default:{match:async k=>cache.get(k)?.clone(),put:async(k,r)=>cache.set(k,r)}};
const root='https://test.invalid';
const get=(path,body,bindings=env)=>site.fetch(new Request(root+path,body?{method:'POST',body,headers:{'Content-Type':'application/json','Content-Length':String(body.length),Origin:root}}:{}),bindings);
for(const [db,lang] of [[env.DB,'zh'],[env.DB_EN,'en']]){
 db.engine.prepare('INSERT INTO cards(summary,body) VALUES(?,?)').run(JSON.stringify({lang,nick:lang}),JSON.stringify({lang,nick:lang}));
 db.engine.prepare("INSERT INTO moderation(kind,item_id,receipt,status) VALUES('cards',1,?,'approved')").run(lang)
}
for(const prefix of ['','/en','','/en']){
 const lang=prefix?'en':'zh';
 const cards=await (await get(prefix+'/api/cards')).json();
 assert.equal(cards[0]?.lang,lang);
 assert.equal((await (await get(prefix+'/api/cards/1')).json()).lang,lang);
 assert.equal((await (await get(prefix+'/api/featured')).json()).card.lang,lang);
}
assert.equal(cache.size,2);
assert.equal((await get('/en/api/cards/1/report','{}')).status,200);
assert.equal((await (await get('/en/api/featured')).json()).card,null);
assert.equal((await (await get('/api/featured')).json()).card.lang,'zh');
assert.equal((await get('/en/api/cards',null,{...env,DB_EN:null})).status,503);
assert.equal((await get('/en/api/me')).status,404);
assert.equal((await get('/api/me')).status,200);
console.log('PASS shared player endpoint, separate databases, cache isolation, featured picks and reporting');
