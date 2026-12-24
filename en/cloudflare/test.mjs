// Run after node build.mjs. No network, accounts or tokens required.
import assert from 'node:assert/strict';
import worker,{sync,markdown} from './worker.mjs';
const nick='Player1',score={nick,mode:2,stage:4,score:1280,kind:'Solo',dunks:2,grazes:1,win:true};
const rows=[score,{...score,score:2000},{...score,nick:'abc_123'}];
const snapshot=markdown(rows);
assert.ok(snapshot.includes('| Player1 | 2 | Solo | Hell | 4 | Win | 2000 |'));
assert.ok(snapshot.includes('abc\\_123'));
assert.throws(()=>markdown([{...score,nick:'a|b'}]));
const DB={prepare(){return {bind(){return {all:async()=>({results:rows.map(r=>({body:JSON.stringify(r)}))})}}}},batch:async()=>[{meta:{last_row_id:3}}]};
const env={WRITE_BUDGET:'60000',READ_BUDGET:'40000',PLAYERS:DB,DB,SUBMISSIONS:'review',REVIEW_CONTACT:'local test',POST_LIMIT:{limit:async()=>({success:true})},GITHUB_REPO:'example/game',GH_TOKEN:'test-only'};
let writes=0,file=null;
async function mock(url,opts){
 assert.equal(url,'https://api.github.com/repos/example/game/contents/PLAYERS.md');
 if(opts.method!=='PUT')return file?Response.json(file):new Response(null,{status:404});
 const draft=JSON.parse(opts.body);
 assert.equal(draft.sha,file?.sha);
 file={content:draft.content,sha:'fake'};writes++;
 return Response.json(file)
}
await sync(env,mock);await sync(env,mock);assert.equal(writes,1);
rows.push({...score,nick:'Player2'});await sync(env,mock);assert.equal(writes,2);
assert.ok(Buffer.from(file.content,'base64').toString().includes('Player2'));
file.content=btoa('unrelated');await assert.rejects(sync(env,mock));
const test=async (route,value,origin='https://test.invalid')=>{
 const body=JSON.stringify({...value,[route==='scores'?'runId':'withdrawToken']:crypto.randomUUID()});
 return (await worker.fetch(new Request('https://test.invalid/api/'+route,{method:'POST',body,headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))}}),env)).status
};
assert.equal(await test('scores',score),401);
assert.equal(await test('scores',score,'https://other.invalid'),403);
assert.equal(await test('scores',{...score,nick:'<a>'}),401);
const card={v:1,nick,mode:1,boss:2,a:'lite',b:'fee'};
assert.equal(await test('cards',card),401);
assert.equal(await test('cards',{...card,boss:20}),400);
assert.equal(await test('cards',{...card,pack:{version:1,title:'test',weapons:{1:{damage:-1}}}}),400);
assert.equal(await test('cards',{...card,film:['bad']}),400);
assert.equal(await test('cards',{...card,pics:[{src:'https://test.invalid'}]}),400);
assert.equal(await test('cards',{...card,pics:'a'.repeat(1700000)}),413);
console.log('Mock GitHub sync and Worker API tests passed.');

assert.ok(markdown([score,{...score,mode:1}]).split('\n').filter(x=>x.includes(nick)).length===2);
env.SUBMISSIONS='closed';
assert.equal(await test('cards',card),503);
assert.equal(await test('scores',score),503);
env.SUBMISSIONS='review';env.REVIEW_CONTACT='';
assert.equal(await test('cards',card),503);
