// Cosmetic projectiles share the existing gun balance and portable image format.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),en=fs.existsSync(path.join(root,'index.html'));
const url=pathToFileURL(path.join(root,en?'index.html':'向大力奥开炮·高管连战.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome')});
 try{
  const errors=[];
  for(const [width,height] of [[360,764],[1280,760]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,offline:true});
   p.setDefaultTimeout(4500);p.on('pageerror',e=>errors.push(e.message));
   const snap=async n=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,(en?'en':'zh')+n+width+'.png')})};
   await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
   await p.goto(url);await p.click('#sound');await p.tap('#gear');
   assert.equal(await p.locator('#foodTray button').count(),3);
   for(let i=0;i<3;i++){
    await p.tap('#skinTabs button:nth-child('+[1,2,4][i]+')');
    await p.locator('#foodTray button').nth(i).tap();
    await p.waitForFunction(i=>!artBusy&&foodOf(draftArt[artIndex*2])===foodTypes[i],i,{polling:35});
    await p.evaluate(()=>previewArt(.76))
   }
   await snap('studio');await p.click('#applyArt');await p.waitForSelector('#studio',{state:'hidden'});
   await p.reload();await p.waitForFunction(()=>!$('gear').disabled,undefined,{polling:25});
   assert.ok(await p.evaluate(()=>[0,1,3].every((j,i)=>foodOf(activeArt[2*j])===foodTypes[i])));
   await p.tap('#arenaBtn');await p.tap('[data-page=armory]');await p.waitForSelector('#foodGuns article');await snap('kits');
   for(let i=0;i<3;i++){
    await p.locator('#foodGuns .equipGun').nth(i).tap();
    await p.waitForFunction(()=>state==='live'&&!!visiting,undefined,{polling:40});
    assert.ok(await p.evaluate(i=>{
     if(!visiting||wp!==[0,1,3][i]||foodOf(activeArt[wp*2])!==foodTypes[i])return false;
     const w=weapons[wp],stock=originals.weapons[wp];
     if(w.d!==stock.d||w.rate!==stock.rate||checkWeapon(foodKits[i]).slot!==wp+1)return false;
     for(let j=0;j<50;j++)update(1/90);draw();return shots.length>0
    },i));await snap('gun'+i);
    await p.evaluate(()=>{home();openArena(false);page('armory')})
   }
   await p.evaluate(()=>{arena.close();init(11)});
   for(const id of ['ban','quota','lite']){
    for(const edge of [0,1]){
     assert.ok(await p.evaluate(({id,edge})=>{
      stage(11);arm(3);player.x=goal=edge?W-19:19;nextPolicy=0;tickPolicy(.01);
      pending=id;remaining=.01;emp=0;useEMP();tickPolicy(.02);hud();draw();
      if(policy!==id||remaining!==policyLength(id)||$('policyNotice').hidden)return false;
      const dur=remaining;pause();pause();if(policy!==id||dur!==remaining)return false;
      if(id==='quota'){const t=cd;arm(0);if(cd!==t||t!==.7)return false}
      else{
       arm(2);if(wp!==(id==='lite'?0:3))return false;
       fire();if(id==='ban'?shots.length:!shots[0]?.lite)return false;
       fuel=500;launch();if(flight)return false
      }
      return true
     },{id,edge}));if(edge)await snap(id)
    }
   }
   assert.ok(await p.evaluate(()=>{stopPolicy();return !policy&&wp===3&&board.every((b,i)=>b.hp>[740,780,905,955,1100,1210,1230,1270,1440,1680,1740,1940][i])}));
   assert.deepEqual(errors,[]);await p.close();
   console.log(width,'food tray, persistence, 3 starter kits, full-screen controls PASS')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
