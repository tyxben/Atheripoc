// Exercise live ammunition switching without advancing the simulation between input checks.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const dir=path.resolve(__dirname,'..');
const url=pathToFileURL(path.join(dir,fs.existsSync(path.join(dir,'index.html'))?'index.html':'向大力奥开炮·高管连战.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome')});
 try{
  for(const [width,height] of [[1280,760],[320,568],[390,844],[844,390],[768,844],[568,320],[900,900],[1024,576]]){
   const touch=width!==1280,p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,offline:true}),errors=[];
   p.setDefaultTimeout(4500);p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
   await p.goto(url);await p.click('#sound');await p.click('#play');await p.click('#fireAppeal');
   const change=async i=>{
    const sel='[data-ammo="'+i+'"]';
    if(touch)await p.tap(sel);else await p.keyboard.press('0567'[i]);
    assert.equal(await p.getAttribute(sel,'aria-pressed'),'true');
    assert.ok(await p.evaluate(i=>state==='live'&&ammoChoice===i&&!studio.open&&document.querySelectorAll('#ammoQuick [aria-pressed=true]').length===1,i));
   };
   assert.ok(await p.evaluate(()=>{
    const boxes=[...document.querySelectorAll('#combatDock button')].map(b=>b.getBoundingClientRect());
    return boxes.length===10&&boxes.every((a,i)=>a.width>26&&a.height>=26&&a.top>=innerHeight*(portrait?.85:.87)&&a.bottom<=innerHeight+1&&a.left>=0&&a.right<=innerWidth+1&&boxes.every((b,j)=>i===j||a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top))
   }));
   // Keycaps are real visible controls on both desktop and touch layouts.
   const checkKeys=async()=>assert.deepEqual(await p.evaluate(()=>{
    const buttons=[...document.querySelectorAll('#combatDock button,#dunk,#goldBomb')];
    return buttons.filter(b=>!b.hidden).map(b=>{
     const key=b.querySelector('kbd'),k=key.getBoundingClientRect(),r=b.getBoundingClientRect();
     if(k.width<9||k.height<9||k.left<r.left-3||k.top<r.top-3||k.right>r.right+3||k.bottom>r.bottom+3)return 'clipped';
     const label=key.textContent;
     const name=b.querySelector('.weaponTitle');
     if(name&&name.scrollWidth>name.clientWidth+1)return 'truncated '+name.textContent;
     const shortcut=b.getAttribute('aria-keyshortcuts');
     return shortcut===(label==='空格'?'Space':label)?shortcut:'mismatch'
    }).sort()
   }),['0','1','2','3','4','5','6','7','E','Q','Space'].sort());
   await checkKeys();
   const stats=()=>p.evaluate(()=>JSON.stringify([wp,cd,emp,dunks,fuel,lives,score,time,activeArt,weapons,activeMod,visiting]));
   for(const gun of [0,1,2,3]){
    if(touch)await p.locator('#load .weapon').nth(gun).tap();else await p.keyboard.press(String(gun+1));
    assert.equal(await p.evaluate(()=>wp),gun);
    assert.equal(await p.locator('#load .weapon[aria-pressed=true] kbd').textContent(),String(gun+1));
    for(const ammo of [1,2,3,0]){
     const before=await stats();await change(ammo);assert.equal(await stats(),before);
     assert.ok(await p.evaluate(({gun,ammo})=>{
      const prev=shots.map(p=>p.skin);
      const skin=roundArt(gun);
      if(ammo?foodOf(skin)!==foodTypes[ammo-1]:skin!==activeArt[gun*2])return false;
      fire();draw();
      if(!prev.every((s,i)=>shots[i].skin===s))return false;
      if(gun===2)return lastRay>0;
      return shots.length>prev.length&&shots.slice(prev.length).every(p=>p.i===gun&&p.skin===skin)
     },{gun,ammo}))
    }
   }
   const beforeCycle=await stats();
   for(const choice of [1,2,3,0]){
    if(touch)await p.tap('#cycleAmmo');else await p.click('#cycleAmmo');
    assert.equal(await p.evaluate(()=>ammoChoice),choice);
    assert.equal(await stats(),beforeCycle)
   }
   await p.keyboard.press('q');assert.equal(await p.evaluate(()=>ammoChoice),1);
   await p.keyboard.press('2');assert.ok(await p.evaluate(()=>ammoChoice===1&&wp===1));
   assert.ok(await p.evaluate(()=>{
    const normal=activeArt[2];
    for(const id of ['ban','lite','quota','bundle']){
     stage(11);pending=id;beginPolicy();const snapshot=[cd,wp,remaining];
     switchAmmo(2);switchAmmo(3);
     if(cd!==snapshot[0]||wp!==snapshot[1]||remaining!==snapshot[2])return false;
     if(id==='ban'||id==='lite'){
      fire();if(id==='ban'?shots.length:!shots.at(-1)?.lite)return false
     }
     tickPolicy(remaining+.01);if(policy||foodOf(roundArt(wp))!==foodTypes[2])return false
    }
    stage(1);if(ammoChoice!==3||activeArt[2]!==normal)return false;
    home();init();if(ammoChoice!==0)return false;
    home();return true
   }));
   await p.evaluate(()=>{init();goldLeft=true;hud()});
   assert.equal(await p.locator('#goldBomb kbd').isVisible(),true);
   assert.equal(await p.locator('#goldBomb kbd').textContent(),'F');
   await p.keyboard.press('Space');await p.evaluate(()=>hud());
   assert.equal(await p.evaluate(()=>emp),8);
   assert.equal(await p.locator('#emp kbd').isVisible(),true);
   await p.evaluate(()=>{goldLeft=false;home()});
   await p.click('#arenaBtn');await p.click('[data-page=armory]');await p.locator('#foodGuns .equipGun').nth(2).click();
   await p.waitForFunction(()=>state==='live'&&!!visiting,undefined,{polling:25});
   await change(1);await change(0);
   assert.ok(await p.evaluate(()=>wp===3&&foodOf(roundArt(wp))===foodTypes[2]));
   assert.deepEqual(errors,[]);console.log(width,'all four guns, quick ammo, input, shots, locks, original kit PASS');
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
