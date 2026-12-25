// Build with node cloudflare/build.mjs. Serve partial responses and a slow
// deferred script on loopback. Do not test form submissions on a live site.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'../cloudflare/.build/public');
const rules=fs.readFileSync(path.join(root,'_headers'),'utf8');
const errors=[],api=[];
let resume,finish,documents=0;
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/tracker.js'){
  finish=()=>{res.writeHead(200,{'Content-Type':'text/javascript'});res.end('window.trackerLoaded=true')};
  return
 }
 if(u.pathname==='/api/scores'){
  api.push('scores');res.writeHead(200,{'Content-Type':'application/json'});res.end('{"mine":null,"rows":[]}');return
 }
 if(u.pathname.includes('/api/'))api.push(u.pathname);
 if(!['/','/en/'].includes(u.pathname)){res.writeHead(404);return res.end()}
 documents++;
 const html=fs.readFileSync(path.join(root,u.pathname,'index.html'),'utf8')
  .replace('</body>','<script defer src="/tracker.js"></script></body>');
 const policy=rules.split('\n').findIndex(row=>row===u.pathname);
 const cache=rules.split('\n')[policy+1].split(': ')[1];
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':cache});
 const boundary=html.indexOf('</script>')+'</script>'.length;
 if(u.search){res.write(html.slice(0,boundary));resume=()=>res.end(html.slice(boundary))}
 else res.end(html)
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
 const origin='http://127.0.0.1:'+server.address().port;
 for(const type of [chromium,webkit]){
  const isIOS=type===webkit;
  const b=await type.launch(isIOS?{}:{channel:process.env.CHROME_CHANNEL||'chrome'});
  try{
   for(const lang of ['','en/']){
    const url=origin+'/'+lang;
    const raw=fs.readFileSync(path.join(root,lang,'index.html'),'utf8');
    assert.ok(raw.indexOf('id="boot"')<2400&&raw.indexOf('</script>')<4800);
    assert(!raw.includes('#launch:has('));
    const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,
     userAgent:(isIOS?'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148':'Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36')+' MicroMessenger/8.0.50'});
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(5500);
    await p.addInitScript(()=>{Object.defineProperty(AbortSignal,'timeout',{value:undefined})});
    const done=async()=>{
     for(let i=0;!finish&&i<120;i++)await p.waitForTimeout(20);
     assert(finish);finish();finish=null;await p.waitForLoadState()
    };
    // WebKit's actionability wait can itself await the rest of the
    // document. Send a real touchscreen tap at the visible control.
    async function tapLoading(){
     const target=await p.waitForSelector('#startSoon:visible');
     const r=await target.boundingBox(),before=await target.getAttribute('aria-pressed');
     await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);
     await p.waitForFunction(v=>document.getElementById('startSoon').getAttribute('aria-pressed')!==v,before,{polling:30})
    }
    await p.goto(url+'?partial',{waitUntil:'commit'});
    await p.waitForSelector('#startSoon:visible');
    assert.equal(await p.locator('#play').count(),0);
    await tapLoading();assert.equal(await p.getAttribute('#startSoon','aria-pressed'),'true');
    resume();await p.waitForSelector('#dispatch[open]');
    await p.tap('#appeal');await p.tap('#fireAppeal');
    await p.waitForFunction(()=>state==='live'&&shots.length>0);
    assert(!await p.evaluate(()=>window.trackerLoaded));
    assert.deepEqual(api,[]);await done();
    await p.goto(url+'?cancel',{waitUntil:'commit'});
    await tapLoading();await tapLoading();resume();
    await p.waitForSelector('#play');assert.equal(await p.evaluate(()=>state),'home');
    await done();
    await p.goto(url+'?invite#duel=0.7',{waitUntil:'commit'});
    await p.waitForSelector('#boot');await p.waitForTimeout(950);assert(!await p.isVisible('#startSoon'));
    resume();await p.waitForSelector('#acceptDuel');await done();
    await p.goto(url,{waitUntil:'commit'});await p.waitForSelector('#play');
    await p.tap('#play');await p.waitForFunction(()=>state==='live');
    await done();const cached=documents;
    await p.goto('about:blank');await p.goto(url,{waitUntil:'commit'});
    await p.waitForSelector('#play');assert.equal(documents,cached,'document cache miss');
    assert.equal(await p.evaluate(()=>state),'home');
    assert.deepEqual(api,[]);await done();
    assert(await p.evaluate(async()=>Array.isArray((await onlineApi('scores')).rows)));
    assert.deepEqual(api.splice(0),['scores']);assert.deepEqual(errors,[]);
    await p.close();console.log(type.name(),lang||'zh','PASS partial response, queue, cancel, deep link, slow deferred JS, early tap, cache, timeout fallback')
   }
  }finally{await b.close()}
 }
 }finally{server.close();server.closeAllConnections()}
})().catch(e=>{console.error(e);process.exitCode=1})
