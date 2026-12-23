const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const url=pathToFileURL(path.join(root,'向大力奥开炮·高管连战.html')).href;
const license=fs.readFileSync(path.join(root,'LICENSE'),'utf8').trim();
const sample=JSON.parse(fs.readFileSync(path.join(root,'mods/weapons.json')));
const errors=[];
async function open(browser,width,height){
 const p=await browser.newPage({viewport:{width,height},offline:true,hasTouch:true});
 p.setDefaultTimeout(4000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await p.goto(url);
 await p.click('#sound');
 return p
}
async function download(p,id){
 const [d]=await Promise.all([p.waitForEvent('download'),p.click(id)]);
 const data=JSON.parse(fs.readFileSync(await d.path(),'utf8'));
 assert.equal(data.notice,license);return data
}
async function load(p,obj){
 await p.setInputFiles('#skinFile',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
 await p.waitForFunction(()=>!artBusy)
}
(async()=>{
 const channel=process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome');
 const browser=await chromium.launch({channel});
 try{
  const a=await open(browser,1200,760),b=await open(browser,320,568);
  await a.click('#gear');await b.tap('#gear');
  for(let i=1;i<=5;i++){
   const kit=JSON.parse(fs.readFileSync(path.join(root,'skins',i+'.json')));
   assert.equal(kit.notice,license);
   assert.deepEqual(await a.evaluate(i=>Atheripoc.weaponExample(i).weapons[i],i),sample.weapons[i]);
   await a.click('#skinTabs button:nth-child('+i+')');await a.click('#useExample');await a.waitForFunction(()=>!artBusy);
   const data=await download(a,'#skinOut');assert.equal(data.slot,i);
   assert.equal(data.name,kit.name);assert.equal(data.name,sample.weapons[i].name);
   await load(b,kit);assert.equal(await b.inputValue('#weaponAlias'),data.name)
  }
  assert.ok(await b.evaluate(()=>studio.scrollWidth<=studio.clientWidth&&draftArt.every(Boolean)));
  await a.click('#skinTabs button:first-child');
  const base=await download(a,'#skinOut');
  await a.click('#paintArt');await a.click('#pixelClear');assert.ok(await a.isDisabled('#pixelDone'));
  await a.click('#pixelUndo');await a.click('#pixelGrid',{position:{x:10,y:10}});await a.click('#pixelDone');
  await a.fill('#weaponAlias','Pop');await a.focus('#artAngle');await a.keyboard.press('ArrowRight');
  const fork=await download(a,'#skinOut');
  assert.notEqual(fork.ammo.src,base.ammo.src);assert.equal(fork.ammo.angle,5);
  assert.deepEqual(fork.icon,base.icon);assert.equal(fork.name,'Pop');
  assert.deepEqual(Object.keys(fork).sort(),['ammo','icon','kind','name','notice','slot','version']);
  await load(b,fork);assert.deepEqual(await download(b,'#skinOut'),fork);
  assert.equal(await b.evaluate(()=>draftNames[1]),sample.weapons[2].name);
  await b.tap('#iconTab');await b.tap('#paintArt');await b.tap('#pixelGrid',{position:{x:10,y:10}});
  await b.tap('#pixelDone');await b.fill('#weaponAlias','Remix');
  const remix=await download(b,'#skinOut');
  assert.notEqual(remix.icon.src,fork.icon.src);assert.deepEqual(remix.ammo,fork.ammo);
  for(const invalid of [{...fork,slot:0},{...fork,ammo:{...fork.ammo,src:'https://invalid.example/a.png'}},{...fork,icon:{...fork.icon,size:200}},sample]){
   await load(b,invalid);assert.ok(await b.evaluate(()=>$('skinNote').classList.contains('warn')));
   assert.deepEqual(await download(b,'#skinOut'),remix)
  }
  await b.tap('#applyArt');await b.waitForSelector('#studio',{state:'hidden'});await b.reload();await b.tap('#gear');
  assert.deepEqual(await download(b,'#skinOut'),remix);await b.tap('#cancelStudio');
  assert.deepEqual(await download(a,'#skinOut'),fork);await a.click('#cancelStudio');
  assert.ok(await a.evaluate(()=>!activeArt.some(Boolean)));
  await a.click('#mods');await a.click('#modDemo');
  const bossData=await a.evaluate(()=>draftMod.bosses);
  await a.selectOption('#gunSlot','3');await a.click('#gunExample');await a.fill('#gunDamage','22');await a.fill('#gunRate','0.18');
  await a.selectOption('#gunSlot','5');await a.click('#gunExample');
  assert.ok(await a.isDisabled('#gunDamage')&&await a.isDisabled('#gunRate'));
  await a.selectOption('#gunSlot','3');assert.equal(await a.inputValue('#gunDamage'),'22');
  const mod=await download(a,'#modExport');assert.deepEqual(mod.bosses,bossData);
  assert.deepEqual(mod.weapons[3],{...sample.weapons[3],damage:22,interval:.18});
  const gun=await download(a,'#gunOut');
  assert.deepEqual(gun.weapons,{3:mod.weapons[3]});assert.ok(!gun.bosses);
  await a.fill('#gunRate','0');await a.click('#modApply');assert.ok(await a.isVisible('#modMessage.error'));
  await a.fill('#gunRate','0.18');await a.click('#modApply');await a.reload();
  assert.ok(await a.evaluate(()=>activeMod&&weapons[2].rate===.18&&weapons[2].d===22));
  await b.tap('#mods');await b.setInputFiles('#modFile',path.join(root,'mods/weapons.json'));
  await b.waitForFunction(data=>draftMod.title===data.title&&draftMod.weapons?.[5]?.name===data.weapons[5].name&&!workshop.querySelector('.editBody').inert,sample,{polling:40});await b.selectOption('#gunSlot','2');await b.tap('#gunReset');
  assert.ok(await b.evaluate(()=>!draftMod.weapons[2]&&draftMod.weapons[1]&&workshop.scrollWidth<=workshop.clientWidth));
  assert.deepEqual(errors,[]);console.log('Five weapon templates, two creators, pixel edits, isolated exports, reload and mod rules PASS')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
