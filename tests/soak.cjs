const {chromium}=require('playwright'),assert=require('node:assert/strict'),url=require('url').pathToFileURL(require('node:path').resolve(__dirname,'../向大力奥开炮·高管连战.html')).href;
(async()=>{
const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||(require('node:fs').existsSync(chromium.executablePath())?'chromium':'chrome')});try{
for (const [width,height] of [[1366,768],[390,844],[844,390],[320,568],[768,844],[900,900]]){
 const p=await b.newPage({viewport:{width,height},offline:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>window.requestAnimationFrame=()=>0);await p.goto(url);await p.click('#sound');
 const results=await p.evaluate(()=>{
 const record={runs:0,clears:0,bombs:0,frames:0,maxShots:0};
 for(let i=0;i<18;i++){
  // Keep the shotgun-only opener and use one standard run to exercise mid-fight swaps.
  const tactical=i===3;
  const reaction=i===0 ? .18 : tactical ? .32 : .22;
  home();setLevel(i%3);init();arm(i===0||tactical?1:i%4);
  if(lives!==[6,5,4][i%3]||goldLeft!==goldUnlocked||dunks||grazes||score||flight||splat||policy||goldFlying||goldSplash)throw Error('start dirty '+i);
  const start=goldLeft;let ammoUsed=0;
  for(let j=0;j<45000&&['live','dying'].includes(state);j++){
   if(state==='live'&&j%500===100){pause();if(state!=='paused')throw Error('no pause');pause()}
   if(tactical&&j%18===0)arm(drones.length?2:phase===0?1:W>H*1.2?3:0);
   goal=target(player.x).x;
   if(foes.some(f=>Math.abs(f.x-player.x)<18&&f.y-player.y>-34&&f.y<player.y+8))goal+=player.x>W/2?-60:60;
   if(laser>0)goal=laserX<W/2?laserX+43:laserX-43;
   // Read the same lane cues the player sees. Wait a moment before reacting.
   if(volley&&volley.left<volley.lead-reaction){
    if(volley.wall)goal=volley.center;
    else if(Math.abs(goal-volley.center)<volley.half+12)goal=volley.center+(volley.center<W/2?54:-54)
   }
   if(goldLeft&&phase>=i%6&&!restricted()&&!policy&&!pending&&!flight&&!transition&&state==='live'){launch(true);record.bombs++;ammoUsed++}
   if(fuel>=500&&policy!=='cap')launch();
   if(emp===0&&foes.some(b=>Math.abs(b.x-player.x)<23&&Math.abs(b.y-player.y)<27))useEMP();
   update(1/90);if(state==='live'&&!transition)captureFrame(false,1/90);
   if(j%310===0)draw();
   if(!Number.isFinite(player.x+boss.x+score+boss.hp)||fuel<0||fuel>500||film.length>1600||lives<0||dunks<0||pieces.length>900||foes.length>500)throw Error('bad bounds at '+i+' '+j);
   record.frames++;record.maxShots=Math.max(record.maxShots,foes.length)
  }
  if(!['lost','won'].includes(state))throw Error('stuck in '+state);
  if(state==='won')record.clears++;
  const earned=!start&&state==='won';
  if(ammoUsed>Number(start)||goldUnlocked!==(start||earned))throw Error('unexpected unlock or ammo state at run '+i);
  if(!$('goldAward').hidden!==earned)throw Error('incorrect first-clear notice at run '+i);
  lastFilm.forEach(readFrame);record.runs++
 }
 return record
 });
 assert.equal(results.runs,18);assert.ok(results.clears>0,'no clear at '+width);console.log(width,results);assert.deepEqual(errors,[]);await p.close()
}
}finally{await b.close()}})()
