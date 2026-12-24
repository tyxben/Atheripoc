// Local browser regression suite. No Worker or network access needed.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname,'..');
const url = pathToFileURL(path.join(root,'index.html')).href;
const license = fs.readFileSync(path.join(root,'LICENSE'),'utf8').trim();
const sample = JSON.parse(fs.readFileSync(path.join(root,'mods/trial.json'),'utf8'));
assert.equal(sample.notice, license);

async function exercise(browser,width,height,blocked=false){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,offline:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(3500);
 // Drive the simulation directly at 90 Hz, independent of browser frame rate.
 await p.addInitScript(block=>{
  window.requestAnimationFrame=()=>0;
  if(block)Storage.prototype.setItem=function(){throw Error('Local storage disabled')};
 },blocked);
 const snap=async tag=>{
  if(!process.env.SHOTS||blocked)return;
  await p.evaluate(()=>draw());
  await p.screenshot({path:path.join(process.env.SHOTS,tag+width+'.png')})
 };
 const run=fn=>p.evaluate(fn);
 await p.goto(url);
 assert.equal(await run(()=>$('gameLicense').textContent.trim()),license);
 await p.tap('#sound');
 assert.ok(await run(()=>!goldUnlocked&&$('goldHint').hidden));
 await p.tap('#play');await p.tap('#fireAppeal');await p.keyboard.press('f');
 assert.ok(await run(()=>!flight&&!dunks&&!goldLeft&&$('goldBomb').hidden));
 // Losing at the final boss and winning a practice, community or mod game cannot unlock it.
 assert.ok(await run(async()=>{
  stage(lastBoss);lives=1;hurt=0;hurtMe();
  if(state!=='lost'||goldUnlocked)return false;
  home();unlimited=true;init(lastBoss);boss.hp=0;clearDesk();update(1.7);
  if(goldUnlocked||state!=='won')return false;
  home();openArena(false);await playCard(seeds[1]);boss.hp=0;clearDesk();update(1.7);
  if(goldUnlocked||instant||state!=='won')return false;
  home();installPack(demoPack,false);init();stage(lastBoss);boss.hp=0;clearDesk();update(1.7);
  home();installPack(null,false);unlimited=false;
  return !goldUnlocked&&!localStorage.getItem(goldKey)
 }));
 const full=await run(()=>{
  init();arm(1);
  const visited=new Set();
  for(let j=0;j<30000&&['live','dying'].includes(state);j++){
   // Clear orange shots, break shields, then use homing rounds on wide arenas.
   if(j%18===0)arm(drones.length?2:phase===0?1:W>H*1.2?3:0);
   visited.add(phase);goal=target(player.x).x;
   if(foes.some(f=>Math.abs(f.x-player.x)<18&&f.y-player.y>-34&&f.y<player.y+8))goal+=player.x>W/2?-60:60;
   if(laser>0)goal=laserX<W/2?laserX+43:laserX-43;
   // Read the same lane cues the player sees. Wait a moment before reacting.
   if(volley&&volley.left<volley.lead-.32){
    if(volley.wall)goal=volley.center;
    else if(Math.abs(goal-volley.center)<volley.half+12)goal=volley.center+(volley.center<W/2?54:-54)
   }
   if(fuel>=500&&policy!=='cap')launch();
   if(emp===0&&foes.some(b=>Math.abs(b.x-player.x)<23&&Math.abs(b.y-player.y)<27))useEMP();
   update(1/90);if(state==='live'&&!transition)captureFrame(false,1/90)
  }
  lastFilm.forEach(readFrame);
  return [visited.size,state,goldUnlocked,!$('goldAward').hidden,localStorage.getItem(goldKey),$('awardHint').textContent]
 });
 assert.deepEqual(full.slice(0,5),[12,'won',true,true,blocked?null:'1']);
 if(blocked)assert.match(full[5],/this session/);
 await snap('award');
 await p.tap('#again');
 assert.ok(await run(()=>goldLeft&&!$('goldBomb').hidden&&$('goldAward').hidden));
 await snap('gold');
 const collisions=await run(()=>{
  const rect=id=>$(id).getBoundingClientRect(),g=rect('goldBomb');
  return ['controls','dunk','hp','self'].filter(id=>{
   const a=rect(id);return g.left<a.right&&g.right>a.left&&g.top<a.bottom&&g.bottom>a.top
  })
 });
 assert.deepEqual(collisions,[]);
 await run(()=>{fuel=175;pending='ban';remaining=.14});
 await p.keyboard.press('f');
 assert.ok(await run(()=>goldFlying&&!goldLeft&&dunks===1&&fuel===175));
 await run(()=>{for(let i=0;i<15;i++)update(1/90)});
 assert.ok(await run(()=>policy==='ban'&&goldLeft&&!flight&&fuel===175&&dunks===0&&$('goldBomb').disabled));
 assert.ok(await run(()=>{
  launch(true);if(flight)return false;
  stopPolicy();launch(true);pending='lite';beginPolicy();launch(true);
  if(flight||!goldLeft||fuel!==175||dunks)return false;
  stopPolicy();nextPolicy=6;hud();return true
 }));
 await p.tap('#goldBomb');await run(()=>{for(let i=0;i<22;i++)update(1/90)});
 await snap('launch');
 assert.ok(await run(()=>goldFlying&&flight>0&&fuel===175));
 await run(()=>{for(let i=0;i<14;i++)update(1/90)});
 assert.ok(await run(()=>goldSplash&&boss.hp===maxHp-520&&fuel===175&&dunks===1&&!goldLeft));
 await snap('impact');
 assert.ok(await run(()=>{
  stage(1);launch(true);if(flight||goldLeft)return false;
  fuel=500;launch();if(!flight||goldFlying||fuel)return false;
  pending='ban';beginPolicy();if(goldLeft||fuel!==500||flight)return false;
  stopPolicy();launch();update(.4);return boss.hp===maxHp-260&&!goldSplash&&!drones.length
 }));
 await p.reload();assert.equal(await run(()=>goldUnlocked),!blocked);
 if(!blocked){
  assert.ok(await run(()=>{
   for(let mode=0;mode<3;mode++){
    setLevel(mode);init();if(!goldLeft||lives!==levels[mode].hearts)return false;
    stage(lastBoss);pending='cap';beginPolicy();launch(true);update(.4);
    if(boss.hp!==maxHp-3||drones.length!==2||goldLeft)return false;
    boss.hp=0;clearDesk();update(1.7);if(!$('goldAward').hidden)return false;
    home();init(0);if(goldLeft)return false;
    home();installPack(demoPack,false);init();if(goldLeft)return false;
    home();installPack(null,false)
   }
   return true
  }));
  await p.tap('#arenaBtn');await p.tap('#entries article:first-child button');
  assert.ok(await run(()=>visiting&&!goldLeft&&$('goldBomb').hidden));
  await p.tap('#pause');await p.tap('#exit');await p.tap('#play');
  assert.ok(await run(()=>goldLeft&&!activeMod&&!visiting));
 }
 assert.deepEqual(errors,[]);
 await p.close();
 console.log(width,height,blocked?'storage disabled':'persistent storage','PASS')
}
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome'),headless:true});
 try{
  for(const [w,h] of [[1200,760],[390,844],[320,568],[844,390]])await exercise(browser,w,h);
  await exercise(browser,1200,760,true)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
