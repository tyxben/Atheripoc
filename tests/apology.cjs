const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async()=>{
 const channel=process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome');
 const b=await chromium.launch({channel,headless:true});
 try{
  const p=await b.newPage({offline:true,viewport:{width:390,height:844},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
  await p.goto(pathToFileURL(path.resolve(__dirname,'../向大力奥开炮·高管连战.html')).href);
  const run=fn=>p.evaluate(fn);
  await p.tap('#sound');
  assert.ok(await run(()=>{
   init();stage(4);boss.hp=1;update(.01);
   if(onAir)return false;
   stage(lastBoss);drones=[];boss.hp=maxHp*.19;cd=1;update(.01);
   if(onAir)return false;
   boss.hp=maxHp*.18;pending='quota';remaining=.6;update(.01);
   const left=remaining,hp=boss.hp;fuel=500;launch();useEMP();update(.5);
   return onAir===1&&left===remaining&&boss.hp===hp&&!flight&&!emp&&!$('apology').hidden
  }));
  await p.keyboard.press('p');
  assert.ok(await run(()=>state==='paused'&&$('apology').hidden));
  await p.keyboard.press('p');
  await p.keyboard.press('Enter');
  assert.ok(await run(()=>onAir===2&&!$('apology').hidden));
  const first=await p.innerText('#apologyLine');
  await p.tap('#micNext');
  assert.ok(await run(()=>{
   update(.01);if(onAir||$('hud').inert||!aired)return false;
   boss.hp=-1;update(.01);update(1.7);
   return state==='won'&&goldUnlocked&&!onAir
  }));
  await p.reload();
  await run(()=>{
   init();stage(lastBoss);drones=[];boss.hp=100;launch(true);update(.41);
   if(onAir!==1||boss.hp>0)throw Error('Lethal hit missed the scene');
   update(2.7)
  });
  assert.notEqual(await p.innerText('#apologyLine'),first);
  assert.ok(await run(()=>{
   update(3.1);update(1.7);
   if(state!=='won'||onAir||!$('goldAward').hidden)return false;
   home();installPack({version:1,title:'Override',bosses:{12:{defeat:'I quit.'}}},false);
   init(11);boss.hp=0;update(.01);update(1.7);
   return !onAir&&state==='won'&&$('endText').textContent.includes('I quit.')
  }));
  assert.deepEqual(errors,[]);console.log('Apology, pause, policy freeze, lethal hit, repeat and mod override PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
