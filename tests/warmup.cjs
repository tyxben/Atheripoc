// Real loopback HTTP: intercepting requests through Playwright disables the cache we're testing.
// Build with node cloudflare/build.mjs. Never use a live service or player data.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.join(__dirname,'../cloudflare/.build/public');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const files=[],apis=[],errors=[];
let active=0,delay=125,fail=false;
const server=http.createServer(async(req,res)=>{
 const url=req.url;
 if(/^\/(?:en\/)?$/.test(url)){
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  return res.end(fs.readFileSync(path.join(root,url,'index.html')))
 }
 const match=url.match(/^\/(en\/)?parts\/(studio|gallery|report)-[a-f0-9]{16}\.js$/);
 if(match){
  const row={name:match[2],lang:match[1]?'en':'zh',type:req.headers['sec-fetch-dest'],start:Date.now(),other:active++};
  files.push(row);
  await pause(delay);active--;row.end=Date.now();
  if(fail){res.writeHead(503,{'Cache-Control':'no-store'});return res.end()}
  res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'public, max-age=31536000, immutable'});
  return res.end(fs.readFileSync(path.join(root,url)))
 }
 apis.push(url);
 res.writeHead(200,{'Content-Type':'application/json'});
 res.end(url.endsWith('/cards')?'[]':'{}')
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
  async function open(lang,connection={},throttle=false){
   files.length=apis.length=0;
   const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
   p.setDefaultTimeout(16500);
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(({connection,throttle})=>{
    const net=Object.assign(new EventTarget(),{effectiveType:'4g',downlink:10,rtt:40},connection);
    Object.defineProperty(navigator,'connection',{value:net});
    if(throttle){
     const schedule=requestAnimationFrame;
     window.requestAnimationFrame=cb=>schedule(t=>setTimeout(()=>cb(t),60))
    }
   },{connection,throttle});
   await p.goto(origin+(lang==='en'?'/en/':'/'));
   return p
  }
  const count=async n=>{
   const start=Date.now();
   while(files.length<n&&Date.now()-start<16000)await pause(40);
   assert.equal(files.length,n,JSON.stringify(files))
  };
  let p=await open('zh');
  await pause(1600);assert.deepEqual(files,[]);
  await count(3);await p.waitForFunction(()=>warming===null);
  assert.deepEqual(files.map(x=>x.name),['gallery','studio','report']);
  assert.ok(files.every(x=>x.lang==='zh'&&!x.other&&x.type==='empty'));
  assert.ok(files.slice(1).every((x,i)=>x.start-files[i].end>=2800));
  assert.equal(await p.evaluate(()=>loadedParts.size),0);
  assert.equal(await p.locator('#workshop input,#receipt img,#friendPanel button').count(),0);
  assert.deepEqual(apis,[]);
  await p.tap('#mods');await p.waitForSelector('#workshop[open]');
  await p.tap('#modLink');await p.waitForSelector('#friendPanel[open]');
  assert.equal(files.length,3);assert.deepEqual(apis,[]);
  await p.close();
  console.log('PASS idle, serial low-volume warming, cached editor and gallery, no API or early execution');

  p=await open('en');
  await p.tap('#play');await p.tap('#appeal');await p.tap('#fireAppeal');
  await p.evaluate(()=>{hurt=90});
  await count(1);assert.equal(files[0].lang,'en');assert.equal(files[0].name,'report');
  assert.equal(await p.evaluate(()=>state==='live'&&!loadedParts.size),true);
  await p.waitForFunction(()=>warming===null);
  await p.evaluate(()=>finish(false));await p.tap('#openReport');await p.waitForSelector('#receipt img');
  assert.equal(files.length,1);assert.deepEqual(apis,[]);
  await p.close();
  console.log('PASS report first during stable play, no API, warmed report reused');

  for(const [net,slow] of [[{saveData:true},false],[{effectiveType:'3g'},false],[{},true]]){
   p=await open('zh',net,slow);await pause(3650);assert.deepEqual(files,[]);assert.deepEqual(apis,[]);await p.close()
  }
  p=await open('en');
  await p.evaluate(()=>serviceState('warn'));await pause(3300);
  assert.deepEqual(files,[]);assert.deepEqual(apis,[]);
  await p.tap('#mods');await p.waitForSelector('#workshop[open]');assert.equal(files[0].type,'script');
  await p.close();
  console.log('PASS save-data, 3G, slow frames and low budget skip speculation, manual load works');

  p=await open('zh');
  await p.evaluate(()=>{
   Object.defineProperty(document,'hidden',{value:true,configurable:true});
   document.dispatchEvent(new Event('visibilitychange'))
  });
  await pause(3200);assert.deepEqual(files,[]);assert.deepEqual(apis,[]);
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
  await count(1);await p.waitForFunction(()=>warming===null);await p.close();
  p=await open('en');
  await p.tap('#play');await p.tap('#appeal');await p.tap('#fireAppeal');
  await p.evaluate(()=>{hurt=90;time=4;flightTicket={}});
  await pause(3650);assert.deepEqual(files,[]);assert.deepEqual(apis,[]);await p.close();
  console.log('PASS hidden tab waits, visibility resumes, no speculative transfer during a ranked run');

  delay=540;p=await open('zh');
  await count(1);await p.tap('#arenaBtn');await p.waitForSelector('#arena[open]');
  assert.equal(files.length,1);await p.close();
  delay=100;fail=true;p=await open('en');
  await count(1);await pause(3600);assert.equal(files.length,1);assert.deepEqual(apis,[]);
  fail=false;await p.tap('#arenaBtn');await p.waitForSelector('#arena[open]');
  assert.deepEqual(files.map(x=>x.type),['empty','script']);
  assert.deepEqual(errors,[]);await p.close();
  console.log('PASS in-flight reuse, no automatic retry after failure, first manual click recovers')
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
