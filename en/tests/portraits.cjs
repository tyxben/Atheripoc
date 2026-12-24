// No network access. Build a local fixture for each format and every boss.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const root=path.resolve(__dirname,'..'),en=fs.existsSync(path.join(root,'index.html'));
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome')});
 try{
 const p=await b.newPage({offline:true,hasTouch:true,viewport:{width:390,height:844}}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(4300);
 await p.goto(pathToFileURL(path.join(root,en?'index.html':'向大力奥开炮·高管连战.html')).href);
 await p.click('#sound');await p.click('#mods');
 const take=async tag=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,(en?'en':'zh')+tag+'.png')})};
 const fixtures=await p.evaluate(()=>Array.from({length:13},(_,i)=>{
  const cv=layer(640,480),g=cv.getContext('2d');
  if(i<12){
   g.fillStyle='hsl('+(i*30)+' 82% 45%)';g.fillRect(0,0,640,480);
   g.fillStyle='white';g.textAlign='center';g.font='bold 220px sans-serif';g.fillText(String(i+1),320,311)
  }
  return cv.toDataURL(['image/png','image/jpeg','image/webp'][i%3])
 }));
 const file=i=>({name:'test.'+['png','jpg','webp'][i%3],mimeType:fixtures[i].split(/[;:]/)[1],buffer:Buffer.from(fixtures[i].split(',')[1],'base64')});
 const set=async x=>{await p.setInputFiles('#faceFile',x);await p.waitForSelector('#faceEditor[open]')};
 const fits=async selector=>assert.ok(await p.locator(selector).evaluate(e=>e.scrollWidth<=e.clientWidth+1),selector+' overflows');
 await take('before');
 for(let i=0;i<12;i++){
  await p.selectOption('#modLevel',String(i));
  await set(file(i));
  if(i===0){
   for(const [width,height] of [[320,568],[568,320],[1366,768],[390,844]]){
    await p.setViewportSize({width,height});await take('crop'+width);await fits('#faceEditor')
   }
   await p.locator('#faceZoom').press('ArrowRight');await p.locator('#faceCanvas').press('ArrowRight');
   assert.ok(await p.evaluate(()=>crop.x>0));
   const r=await p.locator('#faceCanvas').boundingBox();
   await p.mouse.move(r.x+80,r.y+100);await p.mouse.down();await p.mouse.move(r.x+50,r.y+100);await p.mouse.up();
   assert.ok(await p.evaluate(()=>crop.x<0));await p.click('#faceCenter');
   assert.ok(await p.evaluate(()=>crop.x===0&&+$('faceZoom').value===100))
  }
  await p.click('#faceUse');await p.waitForSelector('#faceEditor',{state:'hidden'});
  assert.ok(await p.evaluate(i=>draftMod.portraits[i+1]&&bytesOf(draftMod.portraits[i+1])<=60000,i));
 }
 assert.equal(await p.evaluate(()=>new Set(Object.values(draftMod.portraits)).size),12);
 await p.fill('#modName','Kai');await p.fill('#modHP','999');
 for(const [width,height] of [[320,568],[568,320],[1366,768],[390,844]]){
  await p.setViewportSize({width,height});await p.evaluate(()=>workshop.scrollTop=0);await take('edit'+width);await fits('#workshop')
 }
 const previous=await p.evaluate(()=>draftMod.portraits[12]);
 await set(file(3));await p.click('#faceCancel');
 for(const wrong of [file(12),{name:'broken.jpg',mimeType:'image/jpeg',buffer:Buffer.from('<svg/>')},{name:'big.png',mimeType:'image/png',buffer:Buffer.alloc(8388609)}]){
  await p.setInputFiles('#faceFile',wrong);await p.waitForSelector('#faceHelp.error');
  assert.equal(await p.evaluate(()=>draftMod.portraits[12]),previous)
 }
 const download=p.waitForEvent('download');await p.click('#modExport');
 const json=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'));
 assert.equal(json.portraits,undefined);assert.equal(json.bosses[12].name,'Kai');
 await p.click('#modApply');await p.waitForSelector('#workshop',{state:'hidden'});
 await p.reload();await p.waitForFunction(()=>board.every((_,i)=>portraitImage(activeMod,i)));
 await p.click('#sound');await p.click('#file');await take('guide');
 assert.ok(await p.evaluate(()=>board[11].name==='Kai'&&board[11].hp===999&&!Atheripoc.current().portraits));
 await p.click('#board .card:last-child');await p.waitForFunction(()=>state==='live'&&phase===11);await take('fight');
 await p.evaluate(()=>{captureFrame(true);finish(false)});
 await p.click('#watchBtn');assert.ok(await p.evaluate(()=>movieMod===activeMod&&portraitImage(movieMod,11)!==null));
 await p.click('#cinema [data-back]');await p.waitForFunction(()=>movieMod===null);
 await p.evaluate(()=>{watch(lastFilm.slice());if(movieMod)throw Error('private portrait in shared replay');$('cinema').close()});
 await p.evaluate(()=>{home();resetAttachments();if(attachments.local.pack.portraits)throw Error('private portrait in community data')});
 await p.click('#mods');await p.selectOption('#modLevel','11');await p.click('#faceReset');
 assert.ok(await p.evaluate(()=>!draftMod.portraits[12]&&$('modHP').value==='999'&&$('modName').value==='Kai'));
 await p.click('#modCancel');assert.equal(await p.evaluate(()=>activeMod.portraits[12]),previous);
 await p.click('#mods');await p.selectOption('#modLevel','11');await p.click('#faceReset');await p.click('#modApply');await p.reload();
 assert.ok(await p.evaluate(()=>!activeMod.portraits[12]&&Object.keys(activeMod.portraits).length===11&&board[11].hp===999));
 await p.click('#mods');await p.click('#modReset');
 assert.ok(await p.evaluate(()=>!activeMod&&!localStorage.getItem(modKey)&&portraitCache.size===0));
 assert.deepEqual(errors,[]);console.log('PASS all 12 portraits, PNG/JPEG/WebP, crop, layout, size and format limits, cancel, restore, storage, fight, gallery, exports and community isolation')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
