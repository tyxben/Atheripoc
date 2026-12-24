// Browser -> real bilingual Worker -> disposable SQLite, with synthesized test input only.
// Run node cloudflare/build.mjs first. No real microphone, account or network.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {DatabaseSync}=require('node:sqlite'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../cloudflare'),origin='https://play.coordbound.com';
function store(file){
 const sql=new DatabaseSync(':memory:');sql.exec(fs.readFileSync(path.join(root,file),'utf8'));
 return {sql,prepare(q){
  const stmt=sql.prepare(q);let args=[];
  return {bind(...a){args=a;return this},first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)}),
   run:()=>({meta:{...stmt.run(...args),last_row_id:sql.prepare('SELECT last_insert_rowid() id').get().id}})}
 },batch(ops){sql.exec('BEGIN');try{const out=ops.map(op=>op.run());sql.exec('COMMIT');return out}catch(e){sql.exec('ROLLBACK');throw e}}}
}
(async()=>{
 const worker=(await import(pathToFileURL(path.join(root,'site.mjs')).href)).default;
 const allow={limit:async()=>({success:true})};
 const env={DB:store('schema.sql'),DB_EN:store('../en/cloudflare/schema.sql'),PLAYERS:store('players.sql'),
  PUBLISH_POLICY:'mixed',SUBMISSIONS:'review',REVIEW_CONTACT:'test',COMMUNITY_AUDIO:'review',READ_LIMIT:allow,POST_LIMIT:allow,READ_BUDGET:'40000',WRITE_BUDGET:'60000'};
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 try{for(const prefix of ['','/en']){
  const errors=[],calls=[],posts=[],db=(prefix?env.DB_EN:env.DB).sql;
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  let cookie='',delayDetail=0;
  p.setDefaultTimeout(6500);p.on('pageerror',e=>console.error(e.message)||errors.push(e.stack));
  await p.route('**/*',async r=>{
   const req=r.request(),url=new URL(req.url());
   assert.equal(url.origin,origin);
   if(/^\/(?:en\/)?parts\/[a-z]+-[0-9a-f]{16}\.js$/.test(url.pathname))return r.fulfill({path:path.join(root,'.build/public',url.pathname)});
   if(url.pathname===prefix+'/')return r.fulfill({path:path.join(root,'.build/public',prefix,'index.html')});
   const body=req.postDataBuffer(),headers=await req.allHeaders();
   if(body)headers['content-length']=String(body.length);
   if(cookie)headers.cookie=cookie;
   calls.push(url.pathname);
   if(delayDetail&&url.pathname.includes('/cards/'))await new Promise(r=>setTimeout(r,delayDetail));
   if(body&&/\/(weapons|cards)$/.test(url.pathname))posts.push(JSON.parse(body));
   const res=await worker.fetch(new Request(req.url(),{headers,method:req.method(),body}),env);
   if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0];
   return r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()})
  });
  const read=(q,data)=>{const body=JSON.stringify(data);return worker.fetch(new Request(origin+prefix+'/api/'+q,body?{method:'POST',body,headers:{cookie,origin,'content-type':'application/json','content-length':String(Buffer.byteLength(body))}}:{}),env)};
  const shot=async id=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,(prefix?'en':'zh')+id+'.png')})};
  const go=async (url=origin+prefix+'/')=>{await p.goto('about:blank');await p.goto(url);if(/#(play|gift)=/.test(url))await p.waitForSelector('#friendPanel[open]')};
  const play=async url=>{
   await go(url);await p.tap('#startFriend');
   await p.waitForFunction(()=>state==='live'&&!!visiting);
   assert.ok(!calls.some(c=>c.includes('/api/start')))
  };
  const link=async id=>{
   await p.tap('#'+id);await p.waitForSelector('#friendPanel');
   const url=await p.inputValue('#friendURL');
   assert.ok(url.startsWith(origin+prefix+'/#play='));return url
  };
  await go();await p.tap('#mods');await p.waitForSelector('#workshop[open]');
  const gun=await link('gunLink');await shot('gun');
  await p.tap('#closeFriend');const mod=await link('modLink');
  assert.deepEqual(calls,[]);
  await play(gun);await play(mod);
  await go();await p.tap('#arenaBtn');await p.tap('[data-page=make]');
  await play(await link('cardLink'));
  await go();await p.tap('#arenaBtn');await p.tap('[data-page=armory]');await p.tap('#makeWeapon');
  await shot('studio');
  const kit=await link('kitLink');await play(kit);
  await go(kit);await p.tap('#editFriend');await p.waitForSelector('#studio');
  await go();await p.tap('#mods');await p.waitForSelector('#workshop[open]');
  await p.evaluate(()=>{draftMod.clips={gun1:btoa('A'.repeat(1000))}});
  const basic=await link('gunLink');assert.ok(!calls.some(c=>c.includes('/gifts')));
  await shot('extra');p.once('dialog',d=>d.accept());await p.tap('#makeExtra');
  await p.waitForFunction(()=>!$('makeExtra').disabled);
  const url=await p.inputValue('#friendURL');
  assert.ok(url.includes('#gift='),await p.innerText('#friendStatus'));
  const code=url.split('=')[1];
  assert.equal(db.prepare('SELECT count(*) n FROM moderation').get().n,0);
  await go(url);assert.equal(calls.filter(c=>c.includes('/gifts')).length,1);
  await p.tap('#makeExtra');await p.tap('#startFriend');
  await p.waitForFunction(()=>state==='live'&&activeMod.clips.gun1);
  await go(basic);assert.equal(await p.evaluate(()=>!!gift.data.clips),false);
  await p.tap('#closeFriend');await p.tap('#arenaBtn');await p.tap('#receipts summary');
  p.once('dialog',d=>d.accept());await p.tap('#mine button');await p.waitForFunction(()=>!$('mine').children.length);
  assert.equal((await read('gifts/'+code)).status,404);
  await go();await p.tap('#topBtn');await p.tap('#identityBtn');const nick=prefix?'Lin':'Ada';
  await p.fill('#newNick',nick);await p.tap('#claimName');await p.waitForSelector('#secretCode');
  await p.waitForFunction(()=>!identityBusy);await p.tap('#savedSecret');await p.tap('#leaderboard [data-back]');
  await p.tap('#arenaBtn');await p.tap('[data-page=make]');p.once('dialog',d=>d.accept());
  const [res]=await Promise.all([p.waitForResponse(r=>r.url().endsWith('/api/cards')&&r.request().method()==='POST'),p.tap('#postCard')]);
  assert.equal((await res.json()).status,'approved');
  const make=(x)=>({...x,nick,withdrawToken:crypto.randomUUID()});
  const stock=await p.evaluate(()=>compactArt(stockKits[0]));
  const w=await (await read('weapons',make(stock))).json();assert.equal(w.status,'approved');
  const img=await p.evaluate(()=>{const c=layer(12,12);return {...stockKits[0],ammo:{...stockKits[0].ammo,src:c.toDataURL()}}});
  const card={...posts[0],pics:[img.ammo,...Array(9).fill(null)],pack:{version:1,title:'Duet'}};
  delete card.withdrawToken;
  const full=await read('gifts',{kind:'cards',data:card,shareMedia:true,withdrawToken:crypto.randomUUID()});
  assert.equal(full.status,201);
  const friend=origin+prefix+'/#gift='+(await full.json()).code;
  await go(friend);await p.tap('#makeExtra');await p.tap('#editFriend');
  await p.waitForSelector('#packSource');
  assert.equal(await p.inputValue('#packSource'),'original');
  await go(friend);await p.tap('#makeExtra');await p.tap('#startFriend');
  await p.waitForFunction(()=>state==='live'&&activeArt[0]);
  const custom=await (await read('weapons',make(img))).json();assert.equal(custom.status,'pending');
  assert.equal((await read('weapons/'+custom.id)).status,404);
  const other=prefix?'':'/en',body=JSON.stringify(make(stock));
  const limited=await worker.fetch(new Request(origin+other+'/api/weapons',{method:'POST',body,headers:{cookie,origin,'content-type':'application/json','content-length':String(Buffer.byteLength(body))}}),env);
  assert.equal((await limited.json()).error,'daily');
  env.PLAYERS.sql.exec('UPDATE publication_quota SET day=day-1');
  const voice={...stock,clips:{gun1:Buffer.alloc(800).toString('base64')}};
  const recorded=await (await read('weapons',{...make(voice),shareAudio:true})).json();
  assert.equal(recorded.status,'pending');
  const pictureCard=await (await read('cards',make(card))).json();
  assert.equal(pictureCard.status,'pending');
  const forged=await (await read('weapons',make({...stock,thumb:'A'.repeat(768)}))).json();
  const preview=db.prepare('SELECT summary FROM weapons WHERE id=?').get(forged.id);
  assert.notEqual(JSON.parse(preview.summary).thumb,'A'.repeat(768));
  const owner=cookie;
  const pathName='weapons/'+w.id;
  await read(pathName+'/report',{});
  for(let i=0;i<3;i++){
   const user=nick+'V'+i;
   const login=JSON.stringify({action:'claim',nick:user});
   const voter=await worker.fetch(new Request(origin+'/api/me',{method:'POST',body:login,headers:{origin,'CF-Connecting-IP':'192.0.2.'+(i+1),'content-type':'application/json','content-length':String(Buffer.byteLength(login))}}),env);
   cookie=voter.headers.get('set-cookie').split(';')[0];
   for(let n=0;n<2;n++)assert.equal((await read(pathName+'/report',{})).status,200);
   assert.equal((await read(pathName)).status,i<2?200:404)
  }
  cookie=owner;
  db.exec("UPDATE moderation SET status='hidden',flagged=0 WHERE kind='weapons'");
  assert.equal((await read('weapons',make(stock))).status,403);
  db.exec("UPDATE moderation SET status='approved',flagged=0 WHERE kind='weapons'");
  const payload={kind:'weapons',data:voice,shareMedia:true,withdrawToken:crypto.randomUUID()};
  const tmp=await (await read('gifts',payload)).json();
  assert.ok(tmp.code);
  db.exec('UPDATE friend_links SET expires=1');
  assert.equal((await read('gifts/'+tmp.code)).status,404);
  const bulk=db.prepare('INSERT INTO friend_links VALUES(?,?,?,?)');
  for(let i=0;i<48;i++)bulk.run('a'+i,'b'+i,Date.now()+500000,'{}');
  assert.equal((await read('gifts',{...payload,withdrawToken:crypto.randomUUID()})).status,409);
  db.exec("DELETE FROM friend_links");
  env.PLAYERS.sql.exec('UPDATE arcade_budget SET spent=45000');
  assert.equal((await read('gifts',{...payload,withdrawToken:crypto.randomUUID()})).status,409);
  env.PLAYERS.sql.exec('UPDATE arcade_budget SET spent=250');
  env.PLAYERS.sql.exec('UPDATE arcade_reads SET spent=30000');
  assert.equal((await read('gifts',{...payload,withdrawToken:crypto.randomUUID()})).status,409);
  env.PLAYERS.sql.exec('UPDATE arcade_reads SET spent=100');
  // Real canvas -> portrait cropper + badge editor -> opt-in upload -> review -> play.
  await go();await p.tap('#mods');await p.waitForSelector('#workshop[open]');
  const png=await p.evaluate(()=>{
   const canvas=layer(480,480),g=canvas.getContext('2d');
   g.fillStyle='#f3c949';g.fillRect(0,0,480,480);
   g.fillStyle='#802399';g.fillRect(90,100,90,110);g.fillRect(300,100,90,110);g.fillRect(150,315,180,40);
   return canvas.toDataURL().split(',')[1]
  });
  const file={name:'fixture.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')};
  await p.setInputFiles('#faceFile',file);await p.tap('#faceUse');await p.waitForSelector('#faceEditor',{state:'hidden'});
  await p.setInputFiles('#badgeFile',file);await p.waitForFunction(()=>$('badgePreview').naturalWidth===64);
  await p.evaluate(()=>{
   for(let i=2;i<=12;i++)for(const k of ['portraits','badges'])draftMod[k][i]=draftMod[k][1]
  });
  const small=await link('modLink');
  assert.ok(await p.isDisabled('#makeExtra'));
  assert.equal(await p.evaluate(()=>!!(gift.data.badges&&gift.data.portraits)),true);
  await p.check('#friendArt input[value=portraits]');await p.check('#friendArt input[value=badges]');
  await shot('friendArt');p.once('dialog',d=>d.accept());await p.tap('#makeExtra');
  await p.waitForFunction(()=>$('friendURL').value.includes('#gift='));
  const large=await p.inputValue('#friendURL');
  await p.tap('#closeFriend');await p.tap('#sendBoss');await p.tap('#bossExtras');
  assert.equal(await p.evaluate(()=>Object.keys(gift.data.portraits).length),1);
  await p.tap('#closeFriend');await p.evaluate(()=>bossInvite.close());
  await p.tap('#submitBoss');await p.waitForSelector('#cardArt');
  assert.equal(await p.evaluate(()=>!!(makeCard().badges||makeCard().portraits)),false);
  await p.check('#cardArt input[value=badges]');await p.check('#cardArt input[value=portraits]');
  const art=await p.evaluate(()=>makeCard());
  assert.deepEqual(Object.keys(art.portraits),['1']);assert.deepEqual(Object.keys(art.badges),['1']);
  await shot('cardArt');
  env.PLAYERS.sql.exec('UPDATE publication_quota SET day=day-1');
  p.once('dialog',d=>d.accept());
  const [posted]=await Promise.all([p.waitForResponse(r=>r.url().endsWith('/api/cards')&&r.request().method()==='POST'),p.tap('#postCard')]);
  const item=await posted.json();assert.equal(item.status,'pending');
  const detail='cards/'+item.id;
  assert.equal((await read(detail)).status,404);
  assert.equal((await read('cards',make({...art,badges:{2:art.badges[1]}}))).status,400);
  assert.equal((await read('cards',make({...art,badges:art.portraits}))).status,400);
  assert.equal((await read('cards',make({...art,portraits:{1:'data:image/png;base64,YQ=='}}))).status,400);
  for(const skip of ['portraits','badges']){
   const one=make(art);delete one[skip];
   assert.equal((await (await read('cards',one)).json()).status,'pending')
  }
  db.prepare("UPDATE moderation SET status='approved' WHERE kind='cards' AND item_id=?").run(item.id);
  const listed=await (await read('cards')).json(),summary=listed.find(o=>o.id===item.id);
  assert.ok(summary.portraits===true&&summary.badges===true&&!JSON.stringify(listed).includes('data:image'));
  assert.equal((await (await read(detail)).json()).portraits[1],art.portraits[1]);
  await go(small);assert.equal(await p.evaluate(()=>!!(gift.data.badges||gift.data.portraits)),false);
  await go(large);await p.tap('#makeExtra');await p.tap('#editFriend');await p.waitForSelector('#workshop');
  assert.equal(await p.evaluate(()=>Object.keys(draftMod.badges).length+Object.keys(draftMod.portraits).length),24);
  await go();await p.tap('#arenaBtn');await p.waitForFunction(()=>document.querySelector('#entries article')?.innerText.includes(me.nick));
  const btn=p.locator('#entries article').first().locator('button').first();
  const before=calls.length;delayDetail=850;
  await btn.tap();assert.equal(await btn.getAttribute('aria-busy'),'true');assert.ok(await btn.isDisabled());
  await btn.evaluate(b=>b.click());await shot('busy');
  await p.waitForFunction(()=>state==='live'&&!!activeMod?.portraits?.[1]&&!!portraitImage(activeMod,0));
  assert.equal(calls.slice(before).filter(url=>url.endsWith(detail)).length,1);
  assert.equal(await p.evaluate(()=>{policy=rotations[0][0];policyHUD();return $('skillBadge').getAttribute('src')}),art.badges[1]);
  delayDetail=0;
  console.log(prefix||'zh','PASS opt-in artwork, all 12 stages, server validation, review, slow response and single click')
  await p.setViewportSize({width:320,height:568});
  await go();await p.tap('#mods');await p.waitForSelector('#workshop[open]');await link('modLink');
  assert.equal(await p.evaluate(()=>friendPanel.scrollWidth<=friendPanel.clientWidth+1),true);
  await go(origin+prefix+'/#play=e30');assert.equal(await p.isVisible('#startFriend'),false);
  assert.deepEqual(errors,[]);await p.close();
  console.log(prefix||'zh','PASS direct links, consent, play, remix, revoke, auto publish, image and voice gating, quota, reports, suspension, expiry, budget')
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
