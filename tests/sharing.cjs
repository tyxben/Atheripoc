// Full two-player flow against the real Worker handler and a disposable SQLite database.
// All browser requests are intercepted. No account or remote service is used.
const {chromium}=require('playwright');
const {DatabaseSync}=require('node:sqlite');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const folder=path.resolve(__dirname,'../cloudflare');
const origin='https://arcade.invalid',errors=[],queries=[];
const read=f=>fs.readFileSync(path.join(folder,f),'utf8');
const sql=new DatabaseSync(':memory:');
sql.exec(read('schema.sql'));sql.exec(read('schema.sql'));sql.exec(read('players.sql'));
const env={WRITE_BUDGET:'60000',READ_BUDGET:'40000',READ_LIMIT:{limit:async()=>({success:true})},SUBMISSIONS:'review',REVIEW_CONTACT:'test only',POST_LIMIT:{limit:async()=>({success:true})},DB:{
 prepare(query){
  const statement=sql.prepare(query);let args=[];
  return {bind(...a){args=a;return this},all:()=>({results:statement.all(...args)}),first:()=>statement.get(...args),
   run:()=>({meta:{...statement.run(...args),last_row_id:sql.prepare("SELECT last_insert_rowid() id").get().id}})}
 },batch:ops=>{
  sql.exec('BEGIN');
  try{const out=ops.map(op=>op.run());sql.exec('COMMIT');return out}
  catch(e){sql.exec('ROLLBACK');throw e}
 }
}};
(async()=>{
 await import(pathToFileURL(path.join(folder,'build.mjs')).href);
 env.PLAYERS=env.DB;
 const worker=(await import(pathToFileURL(path.join(folder,'worker.mjs')).href)).default;
 const channel=process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome');
 const browser=await chromium.launch({channel});
 try{
  let rejectNext=false,loseNext=false;
  const approve=kind=>sql.prepare("UPDATE moderation SET status='approved' WHERE kind=? AND status='pending'").run(kind);
  const request=async(path,data)=>{
   const body=JSON.stringify(data);
   return worker.fetch(new Request(origin+'/api/'+path,data?{method:'POST',body,headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))}}:{}),env)
  };
  async function player(width,height,offline=false){
   let cookie='';const p=await browser.newPage({viewport:{width,height},hasTouch:true});
   p.setDefaultTimeout(4000);p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
   if(!offline)await p.route('**/*',async route=>{
    const r=route.request(),u=new URL(r.url());
    assert.equal(u.origin,origin);
    if(/^\/(?:en\/)?parts\/[a-z]+-[0-9a-f]{16}\.js$/.test(u.pathname))return route.fulfill({contentType:'text/javascript',body:read('.build/public'+u.pathname)});
    if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:read('.build/public/index.html')});
    queries.push(r.method()+' '+u.pathname);
    if(rejectNext&&r.method()==='POST'){rejectNext=false;return route.fulfill({status:429,body:'{}'})}
    const body=r.postDataBuffer(),headers=await r.allHeaders();
    if(cookie)headers.cookie=cookie;if(body)headers['content-length']=String(body.length);
    const response=await worker.fetch(new Request(r.url(),{method:r.method(),headers,body}),env);
    if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];
    if(loseNext&&r.method()==='POST'){loseNext=false;return route.abort('timedout')}
    await route.fulfill({status:response.status,contentType:'application/json',body:await response.text()})
   });
   else await p.context().setOffline(true);
   await p.goto(offline?pathToFileURL(path.join(__dirname,'..','向大力奥开炮·高管连战.html')).href:origin);
   await p.click('#sound');return p
  }
  async function library(p){
   await p.click('#arenaBtn');await p.click('[data-page=armory]');
   await p.waitForSelector('#presetGuns article')
  }
  const a=await player(1200,760),b=await player(390,844),local=await player(320,568,true);
  assert.deepEqual(queries,[],'no API calls on the home screen');
  await a.evaluate(()=>{init();settle(false);home();init();settle(false);home()});
  assert.deepEqual(queries,[],'no API calls on local runs or restarts');
  assert.ok(await a.isDisabled('#postScore'));
  for(const [p,n] of [[a,'Ada'],[b,'Lee']]){
   await p.click('#topBtn');await p.click('#identityBtn');await p.fill('#newNick',n);
   await p.click('#claimName');await p.waitForSelector('#secretCode');
   assert.equal((await p.innerText('#secretCode')).length,39);
   await p.waitForFunction(()=>!identityBusy,undefined,{polling:40});
   await p.click('#savedSecret');await p.click('#leaderboard header button');
  }
  queries.length=0;
  await a.evaluate(()=>installPack({...demoPack,weapons:{3:{name:'Ray',damage:21,interval:.17}}}));
  await a.click('#gear');await a.click('#useExample');await a.click('#skinTabs button:nth-child(3)');
  await a.click('#useExample');await a.fill('#weaponAlias','Comet');await a.click('#applyArt');
  await library(a);await a.selectOption('#shareSlot','2');await a.click('#makeWeapon');await a.waitForSelector('#kitPost');
  assert.equal(await a.inputValue('#shareDamage'),'21');assert.equal(await a.inputValue('#shareRate'),'0.17');
  assert.equal(await a.inputValue('#weaponAlias'),'Comet');assert.equal(await a.inputValue('#gunNick'),'Ada');
  a.once('dialog',d=>d.dismiss());await a.click('#kitPost');
  assert.ok(!queries.some(q=>q.startsWith('POST')));
  rejectNext=true;a.once('dialog',d=>d.accept());await a.click('#kitPost');
  await a.waitForSelector('#skinNote.warn');assert.equal(await a.inputValue('#weaponAlias'),'Comet');
  a.once('dialog',d=>d.accept());await a.click('#kitPost');
  await a.waitForSelector('#studio',{state:'hidden'});
  assert.deepEqual(await (await request('weapons')).json(),[]);
  assert.equal((await request('weapons/1')).status,404);
  assert.equal((await (await request('featured')).json()).weapon,null);
  approve('weapons');await a.click('#reloadShelf');
  const firstPick=(await (await request('featured')).json()).weapon;
  assert.equal(firstPick.name,'Comet');assert.equal(firstPick.nick,'Ada');assert.ok(!firstPick.ammo);
  await a.waitForSelector('#publicGuns .equipGun');
  const get=async i=>(await worker.fetch(new Request(origin+'/api/weapons/'+i),env)).json();
  const one=await get(1);
  assert.deepEqual(Object.keys(one).sort(),['ammo','damage','icon','interval','kind','name','nick','slot','v']);
  assert.equal(one.slot,3);assert.equal(one.nick,'Ada');assert.ok(one.ammo.src&&one.icon.src);
  await b.evaluate(()=>installPack(demoPack));
  await library(b);await b.waitForSelector('#publicGuns .equipGun');
  assert.ok(!queries.includes('GET /api/weapons/1'));
  const [preview]=await (await worker.fetch(new Request(origin+'/api/weapons'),env)).json();
  assert.equal(preview.thumb.length,768);assert.ok(!preview.icon&&!preview.ammo);
  await b.tap('#publicGuns .equipGun');await b.waitForFunction(()=>state==='live',undefined,{polling:40});
  assert.ok(await b.evaluate(()=>visiting&&practice===-1&&wp===2&&weapons[wp].d===21&&displayName(wp)==='Comet'&&activeArt[4]&&activeArt[5]&&!activeArt[0]&&!goldLeft));
  await b.evaluate(()=>{stage(lastBoss);boss.hp=0;clearDesk();update(1.7)});
  assert.ok(await b.evaluate(()=>state==='won'&&!goldUnlocked));
  await b.click('#again');assert.ok(await b.evaluate(()=>wp===2&&state==='live'));
  await b.evaluate(()=>home());
  assert.ok(await b.evaluate(()=>activeMod.title===demoPack.title&&!visiting&&!activeArt.some(Boolean)&&modStored));
  await library(b);await b.tap('#publicGuns article button:first-child');
  assert.equal(await b.inputValue('#gunNick'),'Lee');await b.fill('#weaponAlias','Nova');await b.fill('#shareDamage','18');await b.selectOption('#shareEffect','burn');
  await b.tap('#paintArt');await b.tap('#pixelGrid',{position:{x:6,y:6}});await b.tap('#pixelDone');
  const [dl]=await Promise.all([b.waitForEvent('download'),b.click('#kitExport')]);
  b.once('dialog',d=>d.accept());await b.click('#kitPost');await b.waitForSelector('#studio',{state:'hidden'});
  assert.equal((await request('weapons/2')).status,404);
  approve('weapons');await b.click('#reloadShelf');await b.waitForFunction(()=>document.querySelectorAll('#publicGuns article').length===2,undefined,{polling:40});
  const two=await get(2);
  assert.equal(two.effect,'burn');
  assert.equal((await (await request('weapons')).json())[0].effect,'burn');
  assert.deepEqual(two.base,{nick:'Ada',name:'Comet'});assert.deepEqual(await get(1),one);
  assert.notEqual(two.ammo.src,one.ammo.src);assert.deepEqual(two.icon,one.icon);assert.equal(two.damage,18);
  await a.click('#reloadShelf');await a.waitForSelector('#publicGuns .equipGun');
  assert.match(await a.innerText('#publicGuns'),/Nova/);
  if(process.env.SHOTS)await a.screenshot({path:path.join(process.env.SHOTS,'library.png')});
  await library(local);await local.setInputFiles('#weaponFile',await dl.path());await local.waitForSelector('#kitSave');
  assert.ok(await local.isDisabled('#kitPost'));
  await local.click('#kitSave');await local.waitForSelector('#studio',{state:'hidden'});await local.reload();await library(local);await local.click('#privateGuns .equipGun');
  await local.waitForFunction(()=>state==='live',undefined,{polling:40});assert.ok(await local.evaluate(()=>wp===2&&weapons[wp].d===18&&traitFor(wp)==='burn'&&displayName(2)==='Nova'));
  await local.evaluate(()=>home());await library(local);
  await local.click('#presetGuns article:last-child button:first-child');await local.waitForSelector('#kitPlay');assert.ok(await local.isDisabled('#shareRate'));
  await local.click('#kitPlay');assert.ok(await local.evaluate(()=>state==='live'&&wp===0&&activeArt[8]!==null));
  await a.click('[data-page=make]');
  await a.selectOption('#picSource','local');await a.check('#picChoices input[value="4"]');
  a.once('dialog',d=>d.accept());await a.click('#postCard');
  await a.waitForFunction(()=>!$('postCard').disabled&&$('mine').children.length===2,undefined,{polling:40});
  assert.equal((await request('cards/1')).status,404);assert.deepEqual(await (await request('cards')).json(),[]);
  assert.equal((await (await request('featured')).json()).card,null);
  approve('cards');
  const pick=(await (await request('featured')).json()).card;assert.equal(pick.id,1);
  await b.click('[data-page=hall]');await b.click('#featured');
  await b.waitForSelector('#spotGun .equipGun');
  await b.waitForFunction(()=>$('entries').querySelector('article')?.textContent.includes('Ada'),undefined,{polling:40});
  await b.locator('#entries article:first-of-type button').nth(1).click();
  await b.waitForSelector('#make:not([hidden])');
  assert.equal(await b.evaluate(()=>makeCard().base.nick),'Ada');
  const challenge=await (await request('cards/1')).json();
  assert.ok(challenge.pics[4]&&challenge.pics.filter(Boolean).length===1&&!challenge.pack&&!challenge.withdrawToken);
  const receipt=await a.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith(receiptPrefix)).map(k=>JSON.parse(localStorage.getItem(k))).find(x=>x.kind==='cards'));
  await request('cards/1/withdraw',{token:crypto.randomUUID()});
  assert.equal((await request('cards/1')).status,200);
  await b.click('[data-page=hall]');await b.waitForFunction(()=>$('entries').children.length===4,undefined,{polling:40});
  b.once('dialog',d=>d.accept());
  await Promise.all([b.waitForResponse(r=>r.url().endsWith('/report')),b.click('#entries article:first-child button:last-child')]);
  assert.equal(sql.prepare("SELECT flagged FROM moderation WHERE kind='cards'").get().flagged,1);
  assert.equal((await (await request('featured')).json()).card,null);
  env.SUBMISSIONS='closed';
  sql.exec("UPDATE moderation SET status='hidden' WHERE kind='cards'");
  assert.equal((await request('cards/1')).status,404);
  assert.equal((await (await request('cards/0/status',{token:receipt.token})).json()).status,'hidden');
  await a.click('#receipts summary');a.once('dialog',d=>d.accept());
  await a.locator('#mine article').filter({hasText:'cards/1'}).locator('button:last-child').click();
  await a.waitForFunction(()=>$('mine').children.length===1,undefined,{polling:40});
  assert.equal(sql.prepare("SELECT count(*) n FROM cards").get().n,0);
  assert.equal(sql.prepare("SELECT count(*) n FROM moderation WHERE kind='cards'").get().n,0);
  env.SUBMISSIONS='review';
  await a.evaluate(async()=>{setRanked(true);init();await flightTicket;score=777;lives=0;captureFrame(true);settle(false);arena.close();openRanking()});
  a.once('dialog',d=>d.accept());rejectNext=true;await a.evaluate(()=>submitScore());
  assert.equal(await a.isDisabled('#postScore'),false);
  a.once('dialog',d=>d.accept());loseNext=true;await a.evaluate(()=>submitScore());
  await a.waitForFunction(()=>me.used===1,undefined,{polling:40});
  // Retry after a lost response. Reusing a ticket must not cost the other entry.
  assert.equal(await a.isDisabled('#postScore'),false);
  a.once('dialog',d=>d.accept());await a.evaluate(()=>submitScore());
  await a.waitForFunction(()=>scoreSent&&me.used===1,undefined,{polling:40});
  assert.equal(await a.isDisabled('#postScore'),true);
  const results=await (await request('scores?kind=mod')).json();
  assert.equal(results.rows.length,1);assert.equal(results.rows[0].score,777);assert.ok(!results.rows[0].ticket);
  assert.equal(sql.prepare('SELECT count(*) n FROM scores').get().n,1);
  env.SUBMISSIONS='closed';
  await b.reload();await b.click('#arenaBtn');await b.waitForFunction(()=>$('contact').textContent.includes('test only'),undefined,{polling:40});
  assert.ok(await b.isDisabled('#postCard')&&await b.isDisabled('#postScore'));
  env.SUBMISSIONS='review';
  // A workshop Boss passes through the existing consent and review queue.
  await a.click('#leaderboard header button');await a.waitForFunction(()=>!location.hash,undefined,{polling:40});await a.reload();await a.click('#mods');await a.fill('#modName','Nora');
  await a.click('#forgeDemo');await a.click('#submitBoss');
  await a.waitForFunction(()=>!$('postCard').disabled&&me.nick==='Ada',undefined,{polling:40});
  assert.equal(await a.inputValue('#packSource'),'design');
  const posted=a.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/cards'));
  a.once('dialog',d=>d.accept());await a.click('#postCard');
  assert.equal((await posted).status(),201);
  assert.deepEqual(await (await request('cards')).json(),[]);
  approve('cards');
  const [created]=await (await request('cards')).json();
  assert.equal(created.bossName,'Nora');
  const version=await (await request('cards/'+created.id)).json();
  assert.equal(version.pack.bosses[1].skill.extra,'drain');assert.equal(version.pack.drops.items.length,3);
  await b.reload();await b.click('#arenaBtn');await b.waitForFunction(()=>$('entries').textContent.includes('Nora'),undefined,{polling:40});
  await b.locator('#entries article').filter({hasText:'Nora'}).first().locator('button').nth(2).click();
  await b.waitForSelector('#workshop');assert.equal(await b.inputValue('#modName'),'Nora');assert.equal(await b.inputValue('#gunEffect'),'split');
  await b.fill('#modName','Nova');await b.click('#submitBoss');
  assert.equal(await b.evaluate(()=>makeCard().base.nick),'Ada');
  assert.equal((await (await request('cards/'+created.id)).json()).pack.bosses[1].name,'Nora');
  const adminCookie='__Host-arc='+'b'.repeat(32);
  const digest=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('b'.repeat(32)))).toString('base64');
  sql.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest,1,Date.now()+100000);
  async function post(data){
   const body=JSON.stringify({...data,withdrawToken:crypto.randomUUID()});
   return (await worker.fetch(new Request(origin+'/api/weapons',{method:'POST',body,headers:{Cookie:adminCookie,Origin:origin,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))}}),env)).status
  }
  for(const patch of [{thumb:'broken'},{damage:101},{interval:0},{slot:5},{nick:'<a>'},{ammo:{...one.ammo,src:'https://invalid.test/a.png'}},{base:{...two.base,extra:1}},{bosses:{}},{icon:{...one.icon,size:126}}]){
   assert.equal(await post({...one,...patch}),400)
  }
  assert.equal(await post({...one,name:'x'.repeat(262144)}),413);
  for(let i=0;i<102;i++)assert.equal(await post({...one,ammo:null,icon:null}),201);
  assert.equal((await request('weapons/1')).status,200);
  assert.equal(sql.prepare("SELECT count(*) n FROM moderation WHERE status='pending'").get().n,100);
  approve('weapons');
  const rows=await (await worker.fetch(new Request(origin+'/api/weapons'),env)).json();
  assert.equal(rows.length,30);assert.ok(!('ammo' in rows[0])&&!('icon' in rows[0]));
  assert.equal(sql.prepare('SELECT count(*) as n FROM weapons').get().n,100);
  assert.equal((await worker.fetch(new Request(origin+'/api/weapons/1'),env)).status,404);
  assert.deepEqual(errors,[]);console.log('Weapon sharing, consent, isolated rush, remix, offline, validation and retention PASS')
 }finally{sql.close();await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
