const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),en=fs.existsSync(path.join(root,'index.html'));
const url=pathToFileURL(path.join(root,en?'index.html':'向大力奥开炮·高管连战.html')).href;
(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chromium'});
 try{
  for(const [width,height] of [[390,844],[320,568],[844,390],[1280,768]]){
   const touch=width<1000;
   const p=await b.newPage({viewport:{width,height},offline:true,hasTouch:touch,isMobile:touch});
   p.setDefaultTimeout(5500);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
   const click=x=>touch?p.tap(x):p.click(x);
   const snap=async name=>{
    if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,(en?'en':'zh')+width+name+'.png')})
   };
   await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>window.copied=v}})});
   await p.goto(url);
   await click('#sound');await click('#play');await click('#appeal');
   assert(await p.isVisible('#reply'));await snap('mail');
   await click('#fireAppeal');
   assert.equal(await p.evaluate(()=>state),'live');
   if(touch){
    const client=await p.context().newCDPSession(p);
    const start=await p.evaluate(()=>goal);
    for(const [type,points] of [['touchStart',[{x:width*.1,y:height*.55}]],['touchMove',[{x:width*.3,y:height*.55}]],['touchEnd',[]]]){
     await client.send('Input.dispatchTouchEvent',{type,touchPoints:points});
     if(type==='touchStart')assert.equal(await p.evaluate(()=>goal),start)
    }
    assert.ok(await p.evaluate(()=>goal)>start)
   }
   await p.evaluate(()=>{for(let i=0;i<90;i++)update(1/90);draw()});await snap('play');
   await click('#pause');await click('#exit');await click('#play');
   assert.equal(await p.evaluate(()=>state),'live');
   await p.evaluate(()=>{
    stage(6);for(const id of ['ban','lite','ban','cap']){pending=id;beginPolicy();stopPolicy()}
    pending='cap';beginPolicy();fuel=500;launch();update(.41);
    lives=1;hurt=0;hurtMe();draw()
   });
   assert.deepEqual(await p.evaluate(()=>[receiptData.bans,receiptData.nerfs,receiptData.hits,receiptData.capped,receiptData.cleared]),[2,1,1,1,6]);
   await snap('loss');await click('#inviteFriend');
   assert.equal(await p.evaluate(()=>window.copied),await p.evaluate(()=>deskURL+'#duel=0.7'));
   await click('#openReport');await p.evaluate(()=>$('receiptImg').decode());await snap('report');
   assert.deepEqual(await p.evaluate(()=>[$('receiptImg').naturalWidth,$('receiptImg').naturalHeight]),[900,1220]);
   const download=p.waitForEvent('download');await click('#saveReceipt');
   const file=await download;assert.equal(await file.failure(),null);
   if(process.env.SHOTS)await file.saveAs(path.join(process.env.SHOTS,(en?'en':'zh')+'-sample.png'));
   await click('#receipt [data-back]');await click('#again');
   assert.equal(await p.evaluate(()=>ledger.bans+ledger.nerfs+ledger.hits),0);
   await p.evaluate(()=>{stage(lastBoss);drones=[];boss.hp=0;update(.01);advanceAir();advanceAir();update(1.7);draw()});
   assert(await p.evaluate(()=>state==='won'&&goldUnlocked&&!$('goldAward').hidden));
   await snap('win');
   await click('#handleCase');await click(width===390?'#askLogin':'#reinstate');await snap('verdict');
   assert(await p.isVisible('#appealAnswer'));
   await click('#appealDone button');await click('#openReport');
   assert(await p.evaluate(()=>$('receiptImg').alt.includes($('appealAnswer').textContent)));
   await click('#receipt [data-back]');
   console.log(width,'end overflow',await p.evaluate(()=>$('end').scrollHeight-$('end').clientHeight));
   await click('#exit');
   await p.evaluate(()=>{installPack(demoPack,true);location.hash='duel=2.7'});
   await p.waitForSelector('#duel');await snap('duel');await click('#acceptDuel');
   assert(await p.evaluate(()=>!activeMod&&difficulty===2&&phase===6&&practice===6&&!instant&&!visiting));
   await click('#pause');await click('#exit');
   assert(await p.evaluate(()=>activeMod?.title===demoPack.title&&modStored&&difficulty===0));
   await p.goto(url+'#duel=2.13');assert(!await p.isVisible('#duel'));
   await p.goto(url+'#duel=2.12');await p.waitForSelector('#duel');await click('#duel [data-back]');
   await p.evaluate(()=>installPack(null,true));await p.reload();await click('#duel [data-back]');
   await click('#play');assert.equal(await p.evaluate(()=>state),'live');
   assert.deepEqual(errors,[]);await p.close();console.log(width,'ticket, touch, report, download, victory, invite and mod restoration PASS')
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
