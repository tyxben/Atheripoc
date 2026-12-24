// Measure actual collisions and reloads with the simulation clock under test control.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const file=fs.existsSync(path.join(root,'index.html'))?'index.html':'向大力奥开炮·高管连战.html';
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome')});
 try{
  for(const [width,height] of [[1366,768],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},offline:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
   await page.goto(pathToFileURL(path.join(root,file)).href);await page.click('#sound');
   const result=await page.evaluate(()=>{
    function start(gun){
     home();init(0);arm(gun);
     boss.hp=maxHp=100000;gap=spawn=nextPolicy=counterClock=10000;cd=0
    }
    const stats=weapons.map(w=>[w.d,w.rate]);
    const reloads=weapons.map((w,i)=>{
     start(i);fire();const initial=cd;
     arm(i);pause();arm((i+1)%4);pause();
     const unchanged=cd===initial&&wp===i;
     arm((i+1)%4);arm(i);
     return unchanged&&Math.abs(cd-w.rate)<1e-8
    });
    start(1);fire();
    const pellets=shots.length;
    attack(shots[3].x,shots[3].y-4,0,0,6);update(1/90);
    const clear=score===60&&!foes.length;
    pending='quota';beginPolicy();arm(0);arm(1);
    const quota=wp===1&&cd===.7;
    home();init(0);arm(1);const fresh=Math.abs(cd-weapons[1].rate*.4)<1e-8;
    const dps=weapons.map((_,gun)=>['track','weave','shield'].map(aim=>{
     start(gun);
     if(aim==='shield')drones=[{x:boss.x,y:boss.y,k:0,hp:100000,cap:100000}];
     let initial;
     for(let j=0;j<2790;j++){
      if(aim!=='weave'||j%12===0)goal=target(player.x).x+(aim==='weave'?65*Math.sin(j/49):0);
      update(1/90);
      if(j===89)initial=target(player.x).hp
     }
     return (initial-target(player.x).hp)/30
    }));
    return {stats,reloads,pellets,clear,quota,fresh,dps}
   });
   assert.deepEqual(result.stats,[[5,.082],[9,.40],[5,.048],[22,.47]]);
   assert.deepEqual(result.reloads,[true,true,true,true]);
   assert.equal(result.pellets,7);assert.ok(result.clear&&result.quota&&result.fresh);
   const top=[0,1,2].map(i=>result.dps.map(row=>row[i]).indexOf(Math.max(...result.dps.map(row=>row[i]))));
   assert.deepEqual(top,[0,3,2],'Twin tracks, Seeker dodges, Beam breaks shields');
   assert.ok(result.dps[1][1]>result.dps[0][1],'Spread still beats Twin while weaving');
   assert.deepEqual(errors,[]);await page.close();
   console.log(width,'reload, orange interception, quota, restart and damage roles PASS')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
