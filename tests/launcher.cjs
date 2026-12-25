const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
const path=require('node:path');
const origin='https://tyxben.github.io',mirror=origin+'/Atheripoc/',main='https://play.coordbound.com/';
(async()=>{
 await Promise.all([chromium,webkit].map(async type=>{
 const b=await type.launch(type===chromium?{channel:'chrome'}:{});
 try{
 for(const [lang,mode,hash] of [['','success',''],['en/','down','#duel=0.7'],['','503','#daily=2026-12-25'],['','invalid',''],['','hang',''],['en/','success','#rank'],['','down','#gift='+'a'.repeat(32)],['','down','#https://example.org']]){
 const p=await b.newPage({serviceWorkers:'block',isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
 const reqs=[],errors=[];
 const start=mirror+'go/'+lang+'?private=value'+hash;
 const to=mode==='success'?main+lang+hash:mode==='down'&&hash.startsWith('#gift')?start:mirror+lang+(hash.startsWith('#https')?'':hash);
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{
 const req=r.request(),url=req.url().split('#')[0],method=req.method();
 reqs.push([method,url]);
 if(url===start.split('#')[0])return r.fulfill({path:path.resolve(__dirname,'../launcher/dist',lang,'index.html'),contentType:'text/html'});
 if(method==='GET'&&url===main+'entry-check.txt'){
 if(mode==='down')return r.abort('connectionrefused');
 if(mode==='hang')return;
 return r.fulfill({status:mode==='503'?503:200,headers:{'Content-Type':'text/plain','Access-Control-Allow-Origin':origin},body:mode==='invalid'?'not game':'atheripoc-v1'})
 }
 if(method==='GET'&&[main+lang,mirror+lang].includes(url))return r.fulfill({contentType:'text/html',body:'<link rel="icon" href="data:,"><p id="game">OK</p>'});
 return r.abort()
 });
 await p.goto(start,{waitUntil:'commit'});
 if(start===to)await p.waitForFunction(()=>document.querySelector('[role=status]').textContent.includes('请稍后'));
 else await p.waitForSelector('#game',{timeout:8500});
 assert.equal(p.url(),to);
 const expected=[['GET',start.split('#')[0]],['GET',main+'entry-check.txt']];
 if(start!==to)expected.push(['GET',to.split('#')[0]]);
 assert.deepEqual(reqs,expected);assert.deepEqual(errors,[]);
 console.log(type.name(),mode,lang||'zh',hash.slice(0,7),'PASS');
 await p.close()
 }
 }finally{await b.close()}
 }))
})().catch(e=>{console.error(e);process.exitCode=1});
