// Offline release checks. Both pages share the same storage partition.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome')});
 try{
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:480}});
  const url=pathToFileURL(path.join(__dirname,'..','向大力奥开炮·高管连战.html')).href,errors=[];
  const [a,b]=await Promise.all([context.newPage(),context.newPage()]);
  for(const p of [a,b]){
   p.setDefaultTimeout(4000);p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);await p.click('#sound')
  }
  await a.click('#file');
  assert.deepEqual(await a.evaluate(()=>['guide','board'].filter(id=>$(id).scrollWidth>$(id).clientWidth+1)),[]);
  await a.click('#return');
  const keep=(p,name)=>p.evaluate(name=>keepKit({...stockKits[0],name}),name);
  const titles=p=>p.evaluate(()=>readRack().map(x=>x.name).sort());
  await Promise.all([keep(a,'Rocket'),keep(b,'Tower')]);
  assert.deepEqual(await titles(a),['Rocket','Tower']);
  await a.evaluate(()=>updateRack(items=>items.filter(x=>x.name!=='Tower')));
  await keep(b,'Beacon');await a.reload();
  assert.deepEqual(await titles(a),['Beacon','Rocket']);
  async function change(p,index,name,save=true){
   await p.click('#gear');await p.click('#skinTabs button:nth-child('+index+')');
   await p.fill('#weaponAlias',name);
   if(save){await p.click('#applyArt');await p.waitForSelector('#studio',{state:'hidden'})}
  }
  const names=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(artKey)).names);
  await Promise.all([change(a,1,'X'),change(b,2,'Y')]);
  assert.deepEqual((await names(b)).slice(0,2),['X','Y']);
  await a.reload();await b.reload();
  await change(a,1,'Newest');await change(b,1,'Stale',false);
  await b.click('#applyArt');await b.waitForSelector('#skinNote.warn');
  assert.equal((await names(a))[0],'Newest');await b.click('#cancelStudio');
  await a.evaluate(()=>{init();score=2500;finish(false);home()});
  await b.evaluate(()=>{init();score=100;finish(false);home()});
  await b.reload();assert.equal(await b.evaluate(()=>best),2500);
  await a.evaluate(()=>installPack(demoPack));await b.reload();
  await change(a,2,'Comet');await change(b,3,'Planet');
  assert.deepEqual(await b.evaluate(()=>nameList().slice(1,3)),['Comet','Planet']);
  await a.reload();await a.setViewportSize({width:1200,height:760});
  await a.click('#arenaBtn');
  if(process.env.HALL_SHOT)await a.screenshot({path:process.env.HALL_SHOT});
  const original=await a.evaluate(()=>{
   const o=stockKits[0];
   return {...seeds[0],nick:'Guest',pack:{version:1,title:'Foreign',author:'Ada'},pics:[o.ammo,...Array(9).fill(null)]}
  });
  await a.setInputFiles('#challengeFile',{name:'local.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(original))});
  await a.waitForFunction(()=>$('entries').children.length===4);
  await a.click('[data-page=armory]');await a.click('[data-page=hall]');
  assert.equal(await a.locator('#entries article').count(),4);
  await a.evaluate(async()=>{activeArt=[...await kitPictures(stockKits[1]),...await kitPictures(stockKits[2]),...Array(6).fill(null)]});
  await a.click('#entries article:first-child button:nth-of-type(2)');
  assert.ok(await a.evaluate(()=>!makeCard().pics&&!makeCard().pack));
  await a.selectOption('#picSource','original');await a.selectOption('#packSource','original');
  assert.equal(await a.locator('#picChoices input').count(),1);await a.check('#picChoices input');
  assert.match(await a.innerText('#attachmentInfo'),/Ada/);
  async function exported(){
   a.once('dialog',d=>d.accept());
   const [d]=await Promise.all([a.waitForEvent('download'),a.click('#exportCard')]);
   return JSON.parse(fs.readFileSync(await d.path(),'utf8'))
  }
  const first=await exported();assert.deepEqual(first.pics,original.pics);assert.equal(first.pack.author,'Ada');
  await a.selectOption('#picSource','local');await a.selectOption('#packSource','');
  assert.equal(await a.locator('#picChoices input').count(),4);
  assert.equal(await a.locator('#picChoices input:checked').count(),0);
  await a.check('#picChoices input[value="2"]');
  const second=await exported();
  assert.ok(!second.pack&&second.pics[2]&&second.pics.filter(Boolean).length===1);
  await a.evaluate(()=>fillCard(seeds[0],seeds[0]));
  assert.ok(await a.evaluate(()=>$('picSource').options[1].disabled&&$('packSource').options[1].disabled&&!makeCard().pics));
  await a.setViewportSize({width:320,height:568});
  assert.ok(await a.evaluate(()=>arena.scrollWidth<=arena.clientWidth+1));
  assert.deepEqual(errors,[]);console.log('Shared saves, conflicts, high scores, viewport, offline imports and selective attachments PASS')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
