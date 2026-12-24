const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const src=process.argv[2]||path.join(__dirname,fs.existsSync(path.resolve(__dirname,'../index.html'))?'../index.html':'../向大力奥开炮·高管连战.html');
(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
 try{for(const [width,height] of [[390,844],[568,320],[320,568],[1280,760]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,offline:true}),errors=[];
  p.setDefaultTimeout(4800);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
  await p.goto(pathToFileURL(path.resolve(src)).href);await p.click('#sound');
  const snap=async suffix=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,path.basename(src).slice(0,2)+width+suffix+'.png')})};
  await p.tap('#levelBtn');await snap('choose');await p.tap('#rogueStart');
  const result=await p.evaluate(()=>{
   const check=(ok,s)=>{if(!ok)throw Error(s)};
   const baseline=best;check(!flightTicket&&!goldLeft&&variant.kind==='rogue','mode');
   stage(0);boss.hp=450;tickContract(.1);check(variant.contract.hp===60,'summary');
   damage(boss,60,boss.x);check(!variant.contract&&boss.hp===450&&variant.solved===1,'break');
   stage(0);boss.hp=450;tickContract(.1);tickContract(4);check(boss.hp===570,'heal');
   stage(1);drones=[];boss.hp=355;tickContract(.1);damage(boss,10,boss.x);check(boss.hp===355,'reject');
   arm(1);tickContract(.1);check(boss.hp===295,'return');
   stage(2);boss.hp=400;tickContract(.1);arm(2);tickContract(.1);check(variant.solved===3,'pricing');
   clearDesk();update(2);check(state==='draft','draft');let t=time;update(5);check(time===t,'pause');
   return baseline
  });
  await snap('pick');
  for(const i of [2,5,8]){
   if(i>2)await p.evaluate(i=>{stage(i);clearDesk();update(2)},i);
   assert.equal(await p.locator('#offers button').count(),3);
   await p.locator('#offers button').nth(1).tap();
   assert.deepEqual(await p.evaluate(()=>[phase,state,variant.perks.length]),[i+1,'live',(i+1)/3]);
  }
  await p.evaluate(()=>{
   stage(11);boss.hp=0;finish(true);lastFilm.forEach(readFrame)
  });
  assert.deepEqual(await p.evaluate(()=>[best,goldUnlocked,!!runTicket,$('rankBtn').hidden,!!receiptData.perks]),[result,false,false,true,true]);
  await p.click('#handleCase');await p.click('#surveyVote');await p.click('#openReport');await snap('report');await p.click('#receipt [data-back]');
  await p.click('#again');assert.equal(await p.evaluate(()=>variant.perks.length),0);
  assert.deepEqual(await p.evaluate(()=>{
   variant.perks=['veto','local'];variant.veto=2;pending='ban';beginPolicy();const a=variant.veto;
   pending='lite';beginPolicy();const v=variant.veto;home();init();stage(11);pending='ban';beginPolicy();const id=policy;home();return [a,v,id,variant]
  }),[2,1,'ban',null]);
  await p.click('#levelBtn');await p.click('#openDay');await snap('day');
  assert.ok(await p.evaluate(()=>schedule('2026-02-30')===null));
  await p.click('#runDay');
  const condition=await p.evaluate(()=>[variant.options.date,phase,difficulty,...policiesForStage()]);
  await p.evaluate(()=>{finish(false);$('again').click()});
  assert.deepEqual(await p.evaluate(()=>[variant.options.date,phase,difficulty,...policiesForStage()]),condition);
  const preset=await p.evaluate(()=>{
   home();openCalendar('2026-12-20');$('runDay').click();
   nextPolicy=0;tickPolicy(.02);const a=pending;stopPolicy();nextPolicy=0;tickPolicy(.02);const b=pending;
   const result=[phase,difficulty,a,b];home();return result
  });
  assert.deepEqual(preset,[...await p.evaluate(()=>{const x=schedule('2026-12-20');return [x.index,x.mode,...x.seq]})]);
  await p.evaluate(()=>{init();stage(11);boss.hp=0;finish(true)});
  await p.click('#handleCase');await p.click('#askLogin');await p.click('#reviewNow');await snap('review');
  const replies=new Set();
  for(let i=0;i<3;i++){
   await p.locator('#decisions button').nth(i).click();
   const line=await p.evaluate(i=>{
    if(variant.kind!=='review'||phase!==11||instant||goldLeft||flightTicket)throw Error('invalid review');
    if(i===0){
     pending='ban';for(let n=0;n<3;n++)damage(drones[0],1,player.x);beginPolicy();
     if(policy||pending)throw Error('mute failed')
    }
    if(i===1){
     fuel=500;launch();update(.4);
     if(!(gap>=4&&variant.freeze===4))throw Error('freeze failed '+gap)
    }
    if(i===2){
     boss.hp=350;interruptForApology();advanceAir();advanceAir();useEMP();
     if(boss.hp!==50)throw Error('reject failed')
    }
    if(!variant.solved)throw Error('no resolution');
    boss.hp=0;finish(true);return receiptData.line
   },i);
   replies.add(line);
   if(i!==2)await p.click('#handleCase')
  }
  assert.equal(replies.size,3);
  await p.click('#exit');assert.equal(await p.evaluate(()=>variant),null);
  await p.click('#arenaBtn');await p.click('#featured');await p.waitForSelector('#spotGun .equipGun');
  await snap('featured');
  await p.click('#spotGun .equipGun');await p.waitForFunction(()=>state==='live',null,{polling:50});assert.ok(await p.evaluate(()=>state==='live'&&!!visiting));
  await p.evaluate(()=>home());
  await p.goto(pathToFileURL(path.resolve(src)).href+'#daily=2026-12-20');
  await p.waitForSelector('#calendar[open]');assert.ok((await p.innerText('#dayStamp')).includes('2026-12-20'));

  assert.deepEqual(errors,[]);console.log(width,'events PASS');await p.close()
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
