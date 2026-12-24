// Browser -> real bilingual Worker -> disposable SQLite, with synthesized test input only.
// Run node cloudflare/build.mjs first. No real microphone, account or network.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {DatabaseSync}=require('node:sqlite'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../cloudflare'),origin='https://arcade.invalid';
function store(file){
 const sql=new DatabaseSync(':memory:');sql.exec(fs.readFileSync(path.join(root,file),'utf8'));
 return {sql,prepare(q){
  const stmt=sql.prepare(q);let args=[];
  return {bind(...a){args=a;return this},first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)}),
   run:()=>({meta:{...stmt.run(...args),last_row_id:sql.prepare('SELECT last_insert_rowid() id').get().id}})}
 },batch(ops){sql.exec('BEGIN');try{const out=ops.map(op=>op.run());sql.exec('COMMIT');return out}catch(e){sql.exec('ROLLBACK');throw e}}}
}
function wav(){
 const n=5*44100,b=Buffer.alloc(44+4*n);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);
 b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(44100,24);b.writeUInt32LE(176400,28);
 b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*4,40);
 for(let i=0;i<n;i++)for(const c of [0,2])b.writeInt16LE(11000*Math.sin(i*.063),44+i*4+c);
 return {buffer:b,name:'test.wav',mimeType:'audio/wav'}
}
(async()=>{
 const worker=(await import(pathToFileURL(path.join(root,'site.mjs')).href)).default;
 const allow={limit:async()=>({success:true})};
 const env={DB:store('schema.sql'),DB_EN:store('../en/cloudflare/schema.sql'),PLAYERS:store('players.sql'),
  SUBMISSIONS:'review',REVIEW_CONTACT:'test',COMMUNITY_AUDIO:'review',READ_LIMIT:allow,POST_LIMIT:allow,READ_BUDGET:'40000',WRITE_BUDGET:'60000'};
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 try{for(const prefix of ['','/en']){
  const errors=[],calls=[],posts=[],db=(prefix?env.DB_EN:env.DB).sql;
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  let cookie='';
  p.setDefaultTimeout(6500);p.on('pageerror',e=>errors.push(e.stack));
  await p.route('**/*',async r=>{
   const req=r.request(),url=new URL(req.url());
   assert.equal(url.origin,origin);
   if(/^\/(?:en\/)?parts\/[a-z]+-[0-9a-f]{16}\.js$/.test(url.pathname))return r.fulfill({path:path.join(root,'.build/public',url.pathname)});
   if(url.pathname===prefix+'/')return r.fulfill({path:path.join(root,'.build/public',prefix,'index.html')});
   const body=req.postDataBuffer(),headers=await req.allHeaders();
   if(body)headers['content-length']=String(body.length);
   if(cookie)headers.cookie=cookie;
   calls.push(url.pathname);
   if(body&&/\/(weapons|cards)$/.test(url.pathname))posts.push(JSON.parse(body));
   const res=await worker.fetch(new Request(req.url(),{headers,method:req.method(),body}),env);
   if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0];
   return r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()})
  });
  const read=(q,data)=>{const body=JSON.stringify(data);return worker.fetch(new Request(origin+prefix+'/api/'+q,body?{method:'POST',body,headers:{cookie,origin,'content-type':'application/json','content-length':String(Buffer.byteLength(body))}}:{}),env)};
  const shot=async id=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,(prefix?'en':'zh')+id+'.png')})};
  const ready=()=>p.waitForFunction(()=>clipEdit&&!clipEdit.busy&&clipEdit.value);
  await p.goto(origin+prefix+'/');await p.tap('#mods');await p.selectOption('#modPolicy','ban');
  for(const id of ['gunClip','bossClip']){
   await p.tap('#'+id);await p.setInputFiles('#clipFile',wav());await ready();
   const size=await p.evaluate(()=>atob(clipEdit.value).length);
   assert.equal(size,id==='gunClip'?8000:32000);await p.tap('#clipListen');await shot(id);
   await p.tap('#clipUse')
  }
  await p.tap('#bossClip');await p.setInputFiles('#clipFile',{name:'bad.wav',mimeType:'audio/wav',buffer:Buffer.from('not a wav')});
  await ready();assert.equal(await p.evaluate(()=>clipEdit.value===draftMod.clips[voiceKey()]),true);
  await p.tap('#clipCancel');await p.tap('#gunClip');
  await p.tap('#clipMic');await p.waitForFunction(()=>clipEdit.rec?.state==='recording');
  await p.evaluate(()=>window.testStream=clipEdit.stream);await p.tap('#clipCancel');
  assert.ok(await p.evaluate(()=>testStream.getTracks().every(t=>t.readyState==='ended')));
  await p.tap('#gunClip');await p.tap('#clipMic');await p.waitForFunction(()=>clipEdit.rec?.state==='recording');
  await p.waitForFunction(()=>!clipEdit.busy,undefined,{timeout:5000});
  assert.ok(await p.evaluate(()=>!clipEdit.stream&&$('clipStatus').textContent.includes('ADPCM')));
  await p.tap('#clipCancel');
  assert.deepEqual(await p.evaluate(()=>Object.keys(draftMod.clips).sort()),['boss1.ban','gun1']);
  await p.tap('#bossJump');await shot('boss');await p.tap('#testBoss');
  assert.deepEqual(await p.evaluate(()=>{
   fire();pending='ban';beginPolicy();return [...clipSources.keys()]
  }),['shots','danger']);
  await p.evaluate(()=>{pause();$('exit').click()});await p.waitForSelector('#workshop[open]');
  assert.equal(await p.evaluate(()=>!!designCard().pack.clips),false);
  for(const yes of [false,true]){
   await p.locator('#exportClips').setChecked(yes);
   const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#modExport')]);
   const pack=JSON.parse(fs.readFileSync(await dl.path()));
   assert.equal(!!pack.clips,yes);
   if(yes){await p.setInputFiles('#modFile',{name:'mod.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pack))});await p.waitForFunction(()=>!$('modApply').disabled)}
  }
  await p.tap('#modApply');await p.reload();
  assert.ok(await p.evaluate(()=>activeMod?.clips?.gun1&&!Atheripoc.current().clips));assert.deepEqual(calls,[]);
  await p.tap('#topBtn');await p.tap('#identityBtn');await p.fill('#newNick',prefix?'Lin':'Ada');
  await p.tap('#claimName');await p.waitForSelector('#secretCode');await p.waitForFunction(()=>!identityBusy);
  await p.tap('#savedSecret');await p.tap('#leaderboard [data-back]');
  await p.tap('#mods');await p.tap('#submitBoss');await p.waitForSelector('#cardInclude');
  assert.equal(await p.evaluate(()=>!!makeCard().clips),false);
  await p.check('#cardInclude');await shot('consent');
  p.once('dialog',d=>d.accept());
  const [submit]=await Promise.all([p.waitForResponse(r=>r.url().endsWith('/api/cards')&&r.request().method()==='POST'),p.tap('#postCard')]);
  assert.equal(submit.status(),201);
  assert.equal(posts.length,1);assert.equal(posts[0].shareAudio,true);assert.ok(posts[0].clips['boss1.ban']);
  await p.reload();await p.tap('#arenaBtn');await p.tap('[data-page=armory]');await p.tap('#makeWeapon');
  await p.waitForSelector('#kitInclude');assert.equal(await p.isChecked('#kitInclude'),false);
  await p.check('#kitInclude');await shot('kit');
  p.once('dialog',d=>d.accept());await p.tap('#kitPost');await p.waitForSelector('#studio',{state:'hidden'});
  assert.equal(posts.length,2);assert.deepEqual(Object.keys(posts[1].clips),['gun1']);
  for(const [i,kind] of ['cards','weapons'].entries()){
   assert.equal((await read(kind+'/1/audio')).status,404);
   const item=posts[i],bad={...item,clips:{gun5:'X'.repeat(10672)}};
   assert.equal((await read(kind,bad)).status,400);
   assert.equal((await read(kind,{...item,shareAudio:false})).status,400);
   db.prepare("UPDATE moderation SET status='approved' WHERE kind=?").run(kind);
   assert.ok((await (await read(kind)).json())[0].hasAudio);
   assert.equal((await (await read(kind+'/1')).json()).clips,undefined);
   assert.deepEqual(await (await read(kind+'/1/audio')).json(),item.clips);
   env.COMMUNITY_AUDIO='off';assert.equal((await read(kind+'/1/audio')).status,409);env.COMMUNITY_AUDIO='review';
   const day=Math.floor(Date.now()/86400000),counters=env.PLAYERS.sql;
   const reads=counters.prepare('SELECT spent FROM arcade_reads WHERE day=?').get(day).spent;
   env.READ_BUDGET='39999';counters.prepare('UPDATE arcade_reads SET spent=30000 WHERE day=?').run(day);
   assert.equal((await read(kind+'/1/audio')).status,409);
   assert.equal((await read(kind,item)).status,409);
   assert.equal((await read(kind+'/1')).status,200);
   env.READ_BUDGET='40000';counters.prepare('UPDATE arcade_reads SET spent=? WHERE day=?').run(reads,day);
   env.WRITE_BUDGET='24';assert.equal((await read(kind+'/1/audio')).status,409);
   assert.equal((await read(kind,item)).status,409);env.WRITE_BUDGET='60000'
  }
  await p.tap('#reloadShelf');await p.waitForSelector('#publicGuns .loadAudio');
  assert.ok(!calls.some(q=>q.endsWith('/audio')));
  await p.tap('#publicGuns .loadAudio');await p.waitForSelector('#publicGuns .loadAudio[aria-pressed=true]');
  await shot('shelf');await p.tap('#publicGuns .equipGun');
  await p.waitForFunction(()=>state==='live'&&!!activeMod?.clips?.gun1);
  await p.reload();await p.tap('#arenaBtn');await p.waitForSelector('#hall .loadAudio');
  await p.tap('#hall .loadAudio');await p.waitForSelector('#hall .loadAudio[aria-pressed=true]');await shot('hall');
  await p.locator('#hall article').filter({has:p.locator('.loadAudio')}).locator(':scope > button').first().click();
  await p.waitForFunction(()=>state==='live'&&!!activeMod?.clips?.['boss1.ban']);
  assert.equal(calls.filter(q=>q.endsWith('/audio')).length,2);
  for(const [i,kind] of ['cards','weapons'].entries()){
   await read(kind+'/1/report',{});assert.equal((await read(kind+'/1/audio')).status,404);
   await read(kind+'/1/withdraw',{token:posts[i].withdrawToken});assert.equal((await read(kind+'/1')).status,404)
  }
  assert.deepEqual(errors,[]);await p.close();
  console.log(prefix||'zh','PASS compression, mic cleanup, preview, persistence, export, moderation, lazy loading, combat, budget, report and withdrawal')
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
