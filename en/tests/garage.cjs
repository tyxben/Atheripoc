const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs');
const folder=path.resolve(__dirname,'..');
const url=pathToFileURL(path.join(folder,fs.readdirSync(folder).find(f=>f.endsWith('.html')))).href;
(async()=>{
 const channel=process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome');
 const browser=await chromium.launch({channel});
 try{
  for(const [width,height] of [[1200,760],[390,844],[320,568],[844,390]]){
   const touch=width<=390,p=await browser.newPage({offline:true,viewport:{width,height},hasTouch:touch});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4000);
   const click=s=>touch?p.tap(s):p.click(s);
   await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
   await p.goto(url);await click('#sound');await click('#rideBtn');
   assert(await p.evaluate(()=>{
    const box=garage.getBoundingClientRect(),buttons=[...$('rideGrid').children];
    if(!garage.open||buttons.length!==8||box.height>innerHeight||garage.scrollWidth>garage.clientWidth)return false;
    for(let i=0;i<4;i++){
     $('rideGuns').children[i].click();paintGarage(.3);
     if(previewGun!==i||ride!=='rail')return false
    }
    return true
   }));
   await click('#rideGrid button:nth-child(7)');await click('#rideClose');
   assert.equal(await p.evaluate(()=>ride),'rail');
   await click('#rideBtn');await click('#rideGrid button:nth-child(8)');await click('#rideUse');
   await p.reload();assert.equal(await p.evaluate(()=>ride),'arcade');
   await click('#play');await click('#fireAppeal');
   await p.evaluate(()=>{for(let n=0;n<10;n++)update(1/90)});
   const snapshot=()=>p.evaluate(()=>JSON.stringify([player,lives,score,wp,boss,shots,foes,emp,cd,fuel,age]));
   const before=await snapshot();
   for(let n=0;n<8;n++){
    await p.keyboard.press('v');
    assert.equal(await p.evaluate(()=>{draw();return rideList.indexOf(ride)}),n);
    assert.equal(await snapshot(),before)
   }
   await click('#pause');await click('#pauseRide');await click('#rideGrid button:nth-child(4)');await click('#rideUse');
   assert(await p.evaluate(()=>state==='paused'&&ride==='jet'&&!garage.open));
   await click('#again');assert.equal(await snapshot(),before);
   assert(await p.evaluate(()=>{
    for(const model of rideList){
     ride=model;
     for(let i=0;i<4;i++){arm(i);fire();draw()}
     for(const id of ['ban','lite']){pending=id;beginPolicy();draw();stopPolicy()}
    }
    return state==='live'
   }));
   if(!touch){
    await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('unavailable')}}));
    await p.reload();await click('#rideBtn');await click('#rideGrid button:nth-child(2)');await click('#rideUse');
    assert(await p.evaluate(()=>ride==='wheel'&&!$('rideToast').hidden))
   }
   assert.deepEqual(errors,[]);await p.close();console.log(width,'garage PASS')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
