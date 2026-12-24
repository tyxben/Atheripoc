// Browser regression for the web build. All traffic, including static assets,
// is intercepted locally. Run node cloudflare/build.mjs first.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const origin='https://arcade.invalid',root=path.resolve(__dirname,'../cloudflare/.build/public');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
 try{for(const prefix of ['','/en']){
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[],files=[],api=[];
  let fail='',delay=0;
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async r=>{
   const u=new URL(r.request().url());
   assert.equal(u.origin,origin);assert.equal(r.request().method(),'GET');
   if(u.pathname===prefix+'/')return r.fulfill({path:path.join(root,prefix,'index.html')});
   const part=u.pathname.match(/\/parts\/(report|studio|gallery)-[a-f0-9]{16}\.js$/);
   if(part){
    assert.ok(u.pathname.startsWith(prefix+'/parts/'));
    files.push(part[1]);
    if(fail===part[1])return r.abort();
    if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
    return r.fulfill({path:path.join(root,u.pathname)})
   }
   const key=u.pathname.split('/api/')[1];
   api.push(key);
   const rows=Array.from({length:50},(_,i)=>({place:i+1,score:1000-i,nick:'Player'+i,stage:3}));
   const cards=rows.slice(0,30).map((o,i)=>({v:1,a:'ban',b:'lite',boss:1,nick:o.nick,id:i+1,mode:0}));
   const weapons=cards.map(o=>({...o,slot:1,name:'Test',damage:10,interval:.2}));
   const json=key==='scores'?{rows,mine:null}:{cards,weapons,info:{open:true},me:{}}[key];
   if(!json){errors.push(u.pathname);return r.abort()}
   return r.fulfill({json})
  });
  const go=async (hash='')=>{
   await page.goto('about:blank');files.length=api.length=0;
   await page.goto(origin+prefix+'/'+hash);await page.waitForSelector('#play',{state:'attached'})
  };
  const source=fs.statSync(path.resolve(__dirname,prefix?'../en/index.html':'../向大力奥开炮·高管连战.html'));
  assert.ok(fs.statSync(path.join(root,prefix,'index.html')).size<source.size*.77);
  await go();
  assert.equal(await page.locator('#workshop input,#friendPanel button,#receipt img').count(),0);
  await page.tap('#file');await page.tap('#return');await page.tap('#play');await page.tap('#appeal');await page.tap('#fireAppeal');
  await page.waitForFunction(()=>state==='live'&&shots.length);
  await page.evaluate(()=>finish(false));await page.waitForSelector('#openReport');
  assert.deepEqual(files,[]);assert.deepEqual(api,[]);
  await page.tap('#openReport');await page.waitForSelector('#receipt[open] img');
  assert.ok(await page.evaluate(()=>$('receiptImg').naturalWidth>0));
  assert.deepEqual(files,['report']);assert.deepEqual(api,[]);
  await go();delay=850;
  await page.tap('#mods');await page.waitForSelector('.partWait');await page.tap('#mods');await page.tap('#play');
  await page.waitForFunction(()=>state==='live'&&loadedParts.has('studio'));
  assert.deepEqual(files,['studio']);assert.deepEqual(api,[]);assert.equal(await page.isVisible('#workshop'),false);
  await go();delay=0;fail='studio';
  await page.tap('#mods');await page.waitForSelector('.partWait button');fail='';
  await page.tap('.partWait button');await page.waitForSelector('#workshop[open]');
  await page.tap('#modCancel');await page.tap('#mods');await page.waitForSelector('#workshop[open]');
  assert.deepEqual(files,['studio','studio']);assert.deepEqual(api,[]);
  await go('#forge-demo');await page.waitForSelector('#workshop[open]');assert.deepEqual(files,['studio']);
  await go('#arena');await page.waitForSelector('#entries .moreRows');
  assert.deepEqual(files,['gallery']);
  const count=api.length,entries=page.locator('#entries article');
  const first=await entries.count();assert.ok(first>=6&&first<15);
  await page.evaluate(()=>$('entries').querySelector('.moreRows').click());
  assert.equal(await entries.count(),first+6);assert.equal(api.length,count);
  await page.tap('[data-page=armory]');await page.waitForSelector('#publicGuns .moreRows');
  assert.equal(await page.locator('#publicGuns article').count(),6);
  await page.tap('#makeWeapon');await page.waitForSelector('#studio[open]');
  assert.deepEqual(files,['gallery','studio']);
  await go('#rank');await page.waitForSelector('#ranks .moreRows');
  assert.equal(await page.locator('#ranks article').count(),20);
  await page.evaluate(()=>{const r=$('rank');r.scrollTop=r.scrollHeight});
  await page.waitForFunction(()=>$('ranks').querySelectorAll('article').length>=40);
  assert.deepEqual(files,[]);assert.deepEqual(errors,[]);
  await page.close();console.log(prefix||'zh','PASS core only, on-demand report, retry, duplicate taps, late response, deep links and list batches')
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
