// Local-only browser checks for the two static entry documents and the optional
// service worker. Shorten the deadlines, keep the original browser APIs.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium,webkit}=require('playwright');
const root=path.join(__dirname,'../cloudflare/.build/public');
const primary='https://play.coordbound.com',secondary='https://tyxben.github.io/Atheripoc/';
const listen=s=>new Promise(ok=>s.listen(0,'127.0.0.1',()=>ok('http://127.0.0.1:'+s.address().port)));
const visits=[],api=[],hits=[],errors=[];
let origin,backup;
function asset(file){
 return fs.readFileSync(path.join(root,file),'utf8')
  .replaceAll(primary,origin).replaceAll(secondary,backup)
  .replace('2000,10000-performance.now()','600,1400-performance.now()')
  .replace('stop.abort(),10000','stop.abort(),1400')
}
const mirror=http.createServer((req,res)=>{
 visits.push([req.url,req.headers.referer]);
 res.writeHead(200,{'Content-Type':'text/html'});res.end('<link rel="icon" href="data:,"><div id="safe">Backup</div>');
});
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,origin);
 if(u.pathname==='/entry-sw.js'){
  res.writeHead(200,{'Content-Type':'text/javascript'});return res.end(asset('entry-sw.js'))
 }
 if(u.pathname.startsWith('/api/')){
  api.push(req.method);res.writeHead(503);return res.end('closed')
 }
 if(!['/','/en/'].includes(u.pathname)){res.writeHead(404);return res.end()}
 hits.push(req.url);
 if(u.searchParams.has('stall'))return;
 if(u.searchParams.has('busy')){res.writeHead(503);return res.end()}
 if(u.searchParams.has('denied')){res.writeHead(403);return res.end('denied')}
 const html=asset(u.pathname+'index.html');
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
 if(u.searchParams.has('partial'))return res.write(html.slice(0,html.indexOf('</script>')+9));
 res.end(html)
});
(async()=>{
 backup=await listen(mirror)+'/Atheripoc/';origin=await listen(server);
 try{
  for(const type of [webkit,chromium]){
   const browser=await type.launch(type===chromium?{channel:process.env.CHROME_CHANNEL||'chrome'}:{});
   try{
    for(const lang of ['','en/']){
     const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
     p.setDefaultTimeout(7000);
     p.on('pageerror',e=>errors.push(e.message));
     const base=origin+'/'+lang;
     const fail=async (query,hash='')=>{
      const before=hits.length;
      await p.goto(base+query+hash,{waitUntil:'commit'});
      await p.waitForSelector('#safe');
      assert.equal(p.url(),backup+lang+hash);
      assert.deepEqual(visits.splice(0),[['/Atheripoc/'+lang,undefined]]);
      assert.equal(hits.length,before+1);
     };
     // No service worker on a first visit. The inline script must stand alone.
     await fail('?partial&private=abc','#duel=0.7');
     await p.goto(base+'?partial#gift=0123456789abcdef0123456789abcdef',{waitUntil:'commit'});
     await p.waitForFunction(()=>document.querySelector('#boot a')?.style.visibility==='visible',null,{polling:50});
     assert.deepEqual(visits,[]);
     await p.goto(base);await p.waitForSelector('#play');
     await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active);
     await p.waitForTimeout(1550);
     assert.equal(p.url(),base);assert.deepEqual(visits,[]);
     await p.reload();await p.waitForSelector('#play');
     assert(await p.evaluate(()=>!!navigator.serviceWorker.controller));
     await p.tap('#play');await p.tap('#appeal');await p.tap('#fireAppeal');
     await p.waitForFunction(()=>state==='live'&&shots.length>0);
     await p.waitForTimeout(1550);assert.equal(p.url(),base);
     assert.deepEqual(api,[]);assert.deepEqual(visits,[]);
     for(const method of ['GET','POST']){
      assert.equal(await p.evaluate(async method=>(await fetch('/api/test',{method})).status,method),503)
     }
     assert.deepEqual(api.splice(0),['GET','POST']);
     assert.equal((await p.goto(base+'?denied')).status(),403);
     await p.goto(base+'?busy&rank#rank');await p.waitForSelector('#boot a');assert.equal(p.url(),base+'?busy&rank#rank');
     await fail('?busy','#daily=2026-12-25');
     await fail('?stall&private=123');
     await fail('?partial','#forge-demo');
     assert.deepEqual(errors,[]);
     console.log(type.name(),lang||'zh','PASS first visit, blocked headers, interrupted body, 503, 403, no prefetch, local play, API isolation, safe links');
     await p.close()
    }
   }finally{await browser.close()}
  }
 }finally{for(const s of [server,mirror]){s.close();s.closeAllConnections()}}
})().catch(e=>{console.error(e);process.exitCode=1});
