// Deployment only. The two downloadable HTML games still run entirely offline.
// Keep classic scripts in one lexical environment so the editor uses the exact
// same validators, canvas and in-memory save as the active game.
import {createHash} from 'node:crypto';
import {writeFileSync, mkdirSync,rmSync} from 'node:fs';
import {Script} from 'node:vm';
import {join} from 'node:path';
import {createRequire} from 'node:module';

// No dependencies for an ordinary local build. The release build compresses
// the inline program only. Preserve the global names shared with lazy parts.
function compact(source){
 if(process.env.ARCADE_MINIFY!=='1')return source;
 const {transformSync}=createRequire(import.meta.url)('esbuild');
 const {code}=transformSync(source,{target:'es2020',charset:'utf8',legalComments:'inline',
  minifyWhitespace:true,minifyIdentifiers:true});
 if(/<\/script/i.test(code))throw Error('Unescaped inline script');
 return code
}

// Only the public game documents and content-addressed JS are cacheable.
// Keep identity, ranking, moderation and community endpoints out of these rules.
export function staticHeaders(prefixes){
 return prefixes.map(prefix=>prefix+'/\n  Cache-Control: public, max-age=120\n'+
   prefix+'/parts/*\n  Cache-Control: public, max-age=31536000, immutable\n').join('')
}

// Put the loading screen in the first HTML chunk, before the game stylesheet.
// The existing title, bars, animation and retry link are shared by both languages.
function earlyScreen(shell,english){
 const css=shell.match(/#boot\{position:fixed;[\s\S]*?#boot~\*\{[^}]+\}/)?.[0];
 const boot=shell.match(/<div id="boot"[^>]*>.*?<\/div>/)?.[0];
 if(!css||!boot||!shell.includes('</style></head><body>'))throw Error('Missing loading screen');
 const start=english?'Play when ready':'加载完直接开局';
 const cancel=english?'Queued · Tap to cancel':'已选开局 · 点此取消';
 const panel=boot.replace('<a href=""', '<button id="startSoon" type="button" hidden aria-pressed="false" data-cancel="'+cancel+'">'+start+'</button><a href=""');
 const critical=css+`
 :root{--screenUnit:1vh}
 @supports(height:100dvh){:root{--screenUnit:1dvh}}
 html,body{margin:0;background:#080822}
 #boot{font:600 15px system-ui,sans-serif;text-align:center}
 #startSoon{display:block;min-height:44px;padding:10px 20px;border:2px solid #fff2a3;color:#190f35;background:#ffdf51;box-shadow:0 4px #b26429;font:800 15px system-ui;touch-action:manipulation}
 #startSoon[hidden]{display:none}
 #startSoon[aria-pressed=true]{background:#152343;border-color:#72ebd4;color:#94ffdf;box-shadow:none}
 #boot a{padding:10px}
 @media(prefers-reduced-motion:reduce){#boot i:after{animation:none;width:100%}}`;
 const head=shell.indexOf('<style>');
 const rest=shell.slice(head).replace(css,'').replace('</style></head><body>','</style>').replace(boot,'');
 return shell.slice(0,head)+'<style>'+critical+'</style></head><body>'+panel+
  '<script>('+watchStart.toString()+')('+switchRoute.toString()+')</script>\n'+rest
}

// Run in the document so the browser fragment is available even on a failed
// navigation. Never send search parameters, online codes or arbitrary hashes.
function switchRoute(){
 const en=location.pathname==='/en/',hash=location.hash;
 const target='https://tyxben.github.io/Atheripoc/'+(en?'en/':'');
 const boot=document.getElementById('boot');
 if(!boot)return;
 const status=boot.querySelector('span'),link=boot.querySelector('a');
 if(hash&&!/^#(forge(-demo)?|daily=\d{4}-\d\d-\d\d|duel=[0-2]\.(?:[1-9]|1[0-2])|(?:boss|play)=[\w-]{1,3500})$/.test(hash)){
  status.textContent=en?'This link needs the main site.':'此链接需在主站打开';
  link.style.visibility='visible';
  return
 }
 status.textContent=en?'Switching to backup…':'正在切换到备用站…';
 const ref=document.createElement('meta');
 ref.name='referrer';ref.content='no-referrer';document.head.append(ref);
 location.replace(target+hash)
}

function watchStart(switchRoute){
 const boot=document.getElementById('boot'),button=document.getElementById('startSoon');
 const start=button.textContent;
 const cancel=()=>{button.setAttribute('aria-pressed','false');button.textContent=start};
 // A tap is an opt-in to normal play, never a ranked run or a shared challenge.
 if(!location.hash)setTimeout(()=>{
  if(!boot.isConnected||location.hash)return;
  button.hidden=false;
  button.onclick=()=>{
   if(button.getAttribute('aria-pressed')==='true')cancel();
   else{button.setAttribute('aria-pressed','true');button.textContent=button.dataset.cancel}
  }
 },850);
 const reset=()=>{if(document.hidden||location.hash)cancel()};
 document.addEventListener('visibilitychange',reset);
 window.addEventListener('hashchange',reset);
 const main=location.origin==='https://play.coordbound.com';
 const timeout=()=>{
  if(!boot.isConnected)return;
  if(document.hidden){document.addEventListener('visibilitychange',timeout,{once:true});return}
  switchRoute()
 };
 const timer=main&&setTimeout(timeout,Math.max(2000,10000-performance.now()));
 boot.querySelector('a').onclick=e=>{e.preventDefault();location.reload()};
 boot.finish=()=>{
  clearTimeout(timer);
  document.removeEventListener('visibilitychange',timeout);
  document.removeEventListener('visibilitychange',reset);
  window.removeEventListener('hashchange',reset);
  const play=button.getAttribute('aria-pressed')==='true'&&!document.hidden&&!location.hash;
  boot.remove();
  return play
 }
}

// A prior visit can also recover from a failure before any HTML arrives.
// No interception of API calls, assets, POST requests or other origins.
function entryWorker(fallback){
 self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(req.mode!=='navigate'||req.method!=='GET'||u.origin!==self.location.origin||
     !['/','/en/'].includes(u.pathname))return;
  event.respondWith((async()=>{
   const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),10000);
   try{
    const response=await fetch(req,{signal:stop.signal});
    if(response.status<500)return response;
    stop.abort()
   }catch{
    // The static recovery document is already inside the installed worker.
   }finally{clearTimeout(timer)}
   return new Response(fallback[u.pathname],{headers:{
    'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'
   }})
  })())
 })
}

export function buildEntryWorker(dir){
 const fallback={};
 for(const path of ['/','/en/']){
  const en=path==='/en/';
  fallback[path]='<!doctype html><html lang="'+(en?'en':'zh-CN')+'"><meta charset="utf-8">'+
   '<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,">'+
   '<title>ATHERIPOC</title><style>body{background:#080822;color:white;font:16px system-ui;text-align:center;margin:34vh auto}a{color:#83fbe9;display:block;padding:18px}</style>'+
   '<div id="boot" role="status"><span></span><a href="" onclick="location.reload();return false">'+
   (en?'Retry main site':'重新加载主站')+'</a></div><script>('+switchRoute.toString()+')()</script>'
 }
 writeFileSync(join(dir,'entry-sw.js'),'('+entryWorker.toString()+')('+JSON.stringify(fallback)+');\n')
}

export function buildStages(source,dir,lang){
 const start=source.indexOf('<script>\n'),end=source.lastIndexOf('</script>');
 if(start<0||end<=start)throw Error('Missing game script');
 let shell=source.slice(0,start).replace('<head>','<head><meta name="arcade-service" content="v1">');
 let core=source.slice(start+8,end);
 const chunks={studio:[],gallery:[],report:[]};
 function change(a,b){
  if(core.split(a).length!==2)throw Error('Ambiguous binding: '+a);
  core=core.replace(a,()=>b)
 }
 function move(name,a,b){
  const i=core.indexOf('\n'+a),j=core.indexOf('\n'+b,i+1);
  if(i<0||j<=i)throw Error('Missing boundary: '+name+' '+a+' -> '+b);
  chunks[name].push(core.slice(i,j));core=core.slice(0,i)+core.slice(j)
 }
 const studio=(a,b)=>move('studio',a,b),gallery=(a,b)=>move('gallery',a,b),report=(a,b)=>move('report',a,b);
 // The outer dialogs remain available for focus and pause checks. Their fields
 // are attached before the associated script binds any events.
 function dialog(name,id){
  const tag=shell.match(new RegExp('<dialog [^>]*id="'+id+'"[^>]*>'))?.[0];
  if(!tag)throw Error(id);
  const i=shell.indexOf(tag)+tag.length,j=shell.indexOf('</dialog>',i);
  if(j<i)throw Error(id);
  chunks[name].push("$('"+id+"').innerHTML="+JSON.stringify(shell.slice(i,j))+";");
  shell=shell.slice(0,i)+shell.slice(j)
 }
 // Keep the original cascade order when each panel's CSS arrives.
 function styles(name,from,to){
  const i=shell.indexOf('\n'+from),j=shell.indexOf('\n'+to,i+1);
  if(i<0||j<i||shell.slice(i,j).includes('</style>'))throw Error('CSS boundary: '+from);
  const id='css-'+name+'-'+chunks[name].length;
  chunks[name].push("$('"+id+"').textContent="+JSON.stringify(shell.slice(i,j))+";");
  shell=shell.slice(0,i)+'</style><style id="'+id+'"></style><style>'+shell.slice(j)
 }
 styles('studio','#studio::backdrop','@media(max-aspect-ratio:9/10),(max-height:480px){');
 styles('studio','@media(max-width:620px){\n #skinTabs button span','#talk small{');
 styles('studio','#workshop{margin:','@media(max-aspect-ratio:9/10),(max-height:480px){#mods span');
 styles('studio','#skinTools{margin-top','#arena nav{gap:');
 styles('studio','#faceActions{display:','#skillBadge,#badgePreview');
 styles('gallery','#armory{padding:','#modes #rideBtn,');
 shell=shell.replace('</style></head>',[
  '.partWait{position:fixed;inset:auto auto max(16px,env(safe-area-inset-bottom)) 50%;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:.75em;color:#ffdf65;background:#151039;border:1px solid #8878d2;box-shadow:0 4px 16px #06041c99;padding:.65em 1em;width:max-content;max-width:86vw;font:600 14px/1.4 system-ui}',
  '.partWait button{padding:.45em .75em;background:#ffdf65;color:#130d2a;white-space:nowrap}',
  '.partWait:not(:has(button)){pointer-events:none}',
  '.partWait:not(:has(button)):before{content:"";height:8px;width:8px;background:#77ffe5;animation:warm .55s ease-in-out infinite alternate;margin-right:.65em}',
  '</style></head>'
 ].join('\n'));
 for(const id of ['workshop','clipPanel','pixels','faceEditor'])dialog('studio',id);
 dialog('report','receipt');
 dialog('gallery','friendPanel');
 studio("$('copyright').textContent=", 'const demoPack=');
 studio("$('testBoss').onclick=", 'function attachDesign(');
 change("$('copyReceipt').onclick=$('inviteFriend').onclick=copyDuel;","$('inviteFriend').onclick=copyDuel;");
 chunks.report.push("$('copyReceipt').onclick=copyDuel;");
 studio('function updateNames()', 'const emptyArt=');
 studio('function previewArt(', 'const inks=');
 studio('function skinTools()', 'async function skinPicture(');
 studio("$('skinIn').onclick=", 'function decodeArt(');
 studio('function fileSize(', 'async function restoreArt(');
 change("const portraitCache=new Map(),faceEditor=", "const portraitCache=new Map();\nconst faceEditor=");
 studio('const faceEditor=', 'function publicPack(');
 studio('function faceNote(', 'let restored=null;');
 studio("$('bossJump').onclick=", 'function inviteFromHash(');
 studio('const clipPanel=', '// The Worker substitutes');
 studio("$('modLink').onclick=", 'function designAudio(');
 // Keep profile, score submission and the global ranking independent of the gallery.
 gallery('const seeds=', 'function checkCard(');
 gallery('function describe(x)', 'function restoreVisit(');
 gallery('function guard(fn)', 'function entryRow(');
 gallery('function entryCard(', 'const rackKey=');
 change("try{rack=readRack()}catch{}\naddEventListener('storage',","addEventListener('storage',");
 gallery('function readRack()', 'labels.forEach(');
 gallery('function openArena(', "$('rankBtn').onclick=");
 gallery("$('arenaBtn').onclick=",'// The ticket is');
 gallery('function attachDesign(', "window.addEventListener('hashchange',openBossHash)");
 change("const friendPanel=$('friendPanel');","");
 change("const arena=$('arena'),network=","const friendPanel=$('friendPanel');\nconst arena=$('arena'),network=");
 change("window.addEventListener('hashchange',openGift);\nopenGift();","");
 // A recipient can copy a plain Boss invitation without loading the gallery.
 gallery('// The Worker substitutes','function designAudio(');
 change("!author||!card||!hasUploads(designWithExtras(card))",
  "!author||!card||!designAudio(card)&&!['portraits','badges'].some(k=>(workshop.open?draftMod:activeMod)?.[k]?.[card.boss])");
 // Clipboard writes need a user gesture, so keep the normal copy path immediate.
 change("if(!$('receipt').open)showReport();","if(!$('receipt').open){try{await feature('report')}catch(e){hint.textContent=e.message;hint.hidden=false;return}if(receiptData!==run||!['won','lost'].includes(state))return;showReport()}");
 report('function showReport()', 'async function copyDuel(');
 report("$('saveReceipt').onclick=",'// The CEO is');
 report('// Pre-rendered QR matrices','installPack(restored,');
 // When a workshop is entered via a public creation, queue editing, not the game.
 const patch=(name,a,b)=>{
  const s=chunks[name].join('\n');
  if(s.split(a).length!==2)throw Error('Missing feature binding: '+a);
  chunks[name]=[s.replace(a,()=>b)]
 };
 patch('studio',"return offerLink('cards',designWithExtras(card))",
   "return requestPart('gallery',()=>offerLink('cards',designWithExtras(card)))");
 patch('gallery','const x=checkWeapon(await get()),images=await kitPictures(x);',
   "const x=checkWeapon(await get());if(action!==playKit)await feature('studio');const images=await kitPictures(x);");
 patch('gallery','  const pack={...copyData(card.pack),',
   "  await feature('studio');if(!arena.open||!row.isConnected)return;\n  const pack={...copyData(card.pack),");
 const urls={},parts=join(dir,'parts');
 rmSync(parts,{recursive:true,force:true});mkdirSync(parts,{recursive:true});
 for(const [name,lines] of Object.entries(chunks)){
  const text="'use strict';\n"+lines.join('\n')+"\ndocument.currentScript.dataset.ready='1';\n";
  new Script(text,{filename:name+'.js'});
  const filename=name+'-'+createHash('sha256').update(text).digest('hex').slice(0,16)+'.js';
  writeFileSync(join(parts,filename),text);urls[name]='./parts/'+filename
 }
 change("window.addEventListener('hashchange',openSectionLink);\nopenSectionLink();",
   "window.addEventListener('hashchange',followSection);\nfollowSection();");
 // Older in-app browsers may lack dynamic viewport units and :has().
 // This web-only build always includes the two online controls.
 shell=shell
  .replaceAll('#launch:has(#rankSwitch:not([hidden]))','#launch')
  .replaceAll('#home:has(#homeTip:not([hidden]))','#home')
  .replace(/<style>([\s\S]*?)<\/style>/g,(_,css)=>
   '<style>'+css.replace(/([.\d]+)dvh/g,'calc($1 * var(--screenUnit))')+'</style>');
 shell=earlyScreen(shell,lang==='en');
 change("$('boot').remove();",`const loadingScreen=$('boot');
const playSoon=loadingScreen.finish?loadingScreen.finish():loadingScreen.remove();
if(playSoon&&state==='home'&&!document.querySelector('dialog[open]')){
 $('play').click();
 if(state==='live')window.addEventListener('pointerdown',unlock,{once:true})
}
// Third-party analytics can hold up window.load even when the game is usable.
warmParts();
if(location.origin==='https://play.coordbound.com'&&'serviceWorker' in navigator){
 try{navigator.serviceWorker.register('/entry-sw.js').catch(()=>{})}catch{}
}`);
 change('signal:AbortSignal.timeout(18000)', 'signal:requestDeadline(18000)');
 const runtime=loadFeatures.toString();
 const loader="'use strict';\nconst parts="+JSON.stringify(urls)+', englishUI='+String(lang==='en')+';\n'+
   runtime.slice(runtime.indexOf('{')+1,-1);
 const script=compact(loader+'\n'+core);
 new Script(script,{filename:'core.js'});
 writeFileSync(join(dir,'index.html'),shell+'<script>'+script+source.slice(end))
}

function loadFeatures(){
 'use strict';
 // Load a part at most once per page. A failed download can be retried;
 // the request token prevents late arrivals from opening the wrong dialog.
 const loadedParts=new Set(),pendingParts=new Map();
 let warming=null;
 function feature(name){
  if(loadedParts.has(name))return Promise.resolve();
  if(pendingParts.has(name))return pendingParts.get(name);
  const task=new Promise((resolve,reject)=>{
   const tag=document.createElement('script');
   tag.src=parts[name];tag.async=true;
   tag.onerror=tag.onload=()=>{
    tag.remove();pendingParts.delete(name);
    if(tag.dataset.ready==='1'){loadedParts.add(name);resolve()}
    else reject(Error(englishUI?'Could not load this tool. Try again.':'这部分没加载成功，请重试。'))
   };
   // Share an in-flight transfer, but never trap an explicit click behind a
   // slow speculative request. The regular loader still handles errors/retry.
   const inFlight=warming;
   if(inFlight?.name===name){
    const grace=setTimeout(()=>inFlight.stop.abort(),800);
    inFlight.done.then(()=>{clearTimeout(grace);document.head.append(tag)})
   }else document.head.append(tag)
  });
  pendingParts.set(name,task);
  return task
 }
 // Only warm same-origin, immutable static assets. Never execute their code,
 // create dialogs, fetch community data, or touch gameplay's animation loop.
 function warmParts(){
  if(!network||!window.fetch||!window.AbortController)return;
  const tried=new Set();
  let timer,active=false,stopped=false;
  function next(){
   const order=state==='live'||state==='won'||state==='lost'
    ?['report','gallery','studio']:['gallery','studio','report'];
   return order.find(name=>!tried.has(name)&&!loadedParts.has(name)&&!pendingParts.has(name))
  }
  function suitable(){
   const net=navigator.connection;
   return !document.hidden&&navigator.onLine!==false&&!net?.saveData&&
    !/^(slow-2g|2g|3g)$/.test(net?.effectiveType)&&!(net?.downlink<1.5||net?.rtt>=400)
  }
  function quiet(){
   if(!suitable())return false;
   if(pendingParts.size||sending||infoPending||profilePending||Date.now()<blockedUntil||
      ['warn','closed'].includes($('online').dataset.level))return false;
   if(state==='dying'||!$('guide').hidden||document.querySelector('dialog[open]'))return false;
   if(state==='live'&&(time<3||transition||onAir||flightTicket||dragFinger||navigator.deviceMemory<=2))return false;
   return !navigator.scheduling?.isInputPending?.()
  }
  function schedule(ms){
   clearTimeout(timer);
   if(!stopped&&!active&&suitable()&&next())timer=setTimeout(check,ms)
  }
  function check(){
   if(!quiet()){schedule(3500);return}
   // A short sample per candidate rather than a permanent per-frame callback.
   active=true;
   const mode=state;
   let last=0,left=9;
   function defer(){active=false;schedule(3500)}
   function sample(now){
    if(document.hidden||mode!==state||last&&now-last>(mode==='live'?24:45))return defer();
    last=now;
    if(--left>0){requestAnimationFrame(sample);return}
    if(window.requestIdleCallback)requestIdleCallback(send);
    else setTimeout(send,0)
   }
   function send(idle){
    const name=next();
    if(!name||mode!==state||!quiet()||idle&&idle.timeRemaining()<4)return defer();
    const url=new URL(parts[name],location.href);
    if(url.origin!==location.origin||!/^\/(?:en\/)?parts\/(gallery|studio|report)-[a-f0-9]{16}\.js$/.test(url.pathname))return;
    tried.add(name);
    const stop=new AbortController(),timeout=setTimeout(()=>stop.abort(),6000);
    // Use the browser HTTP cache. Do not attach or evaluate a script until
    // the player requests it. A bad response never enters loadedParts.
    const done=fetch(url,{priority:'low',cache:'force-cache',mode:'same-origin',
     redirect:'error',signal:stop.signal}).then(res=>{
      if(!res.ok||!/javascript/i.test(res.headers.get('content-type')||''))throw Error();
      return res.blob()
     }).catch(()=>{if(!warming?.paused)stopped=true}).finally(()=>{
      clearTimeout(timeout);warming=null;active=false;schedule(3000)
     });
    warming={name,stop,done}
   }
   requestAnimationFrame(sample)
  }
  function resume(){
   if(!suitable()&&warming){warming.paused=true;warming.stop.abort()}
   schedule(2500)
  }
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('online',resume);
  window.addEventListener('offline',resume);
  navigator.connection?.addEventListener?.('change',resume);
  schedule(2500)
 }
 function requestDeadline(ms){
  if(typeof AbortSignal.timeout==='function')return AbortSignal.timeout(ms);
  const timer=new AbortController();
  setTimeout(()=>timer.abort(),ms);
  return timer.signal
 }
 const partLabels=englishUI?{studio:'editor',gallery:'community tools',report:'report'}:{studio:'编辑器',gallery:'共创工具',report:'战报'};
 let partTurn=0,partMessage;
 function clearPartMessage(){partMessage?.remove();partMessage=null}
 function requestPart(name,run){
  const turn=++partTurn,host=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;
  const mode=state,hash=location.hash;
  clearPartMessage();
  const msg=partMessage=document.createElement('div');
  msg.className='partWait';msg.setAttribute('role','status');
  msg.textContent=(englishUI?'Loading ':'正在加载')+partLabels[name]+'…';
  host.append(msg);
  const valid=()=>turn===partTurn&&state===mode&&hash===location.hash&&
   (host===document.body?!document.querySelector('dialog[open]'):host.open);
  const slow=setTimeout(()=>{
   if(valid())msg.textContent=englishUI?'Still loading. Other controls remain available.':'加载较慢，可以先用其他功能。'
  },4000);
  feature(name).then(()=>{
   clearTimeout(slow);
   if(turn===partTurn)clearPartMessage();
   if(valid())run()
  },e=>{
   clearTimeout(slow);
   if(!valid()){if(turn===partTurn)clearPartMessage();return}
   msg.textContent=e.message;
   const retry=document.createElement('button');retry.type='button';retry.textContent=englishUI?'Retry':'重试';
   retry.onclick=()=>requestPart(name,run);msg.append(retry)
  })
 }
 const needsPart={mods:'studio',gear:'studio',forkBoss:'studio',editFriend:'studio',
  arenaBtn:'gallery',shareBtn:'gallery',submitBoss:'gallery',bossExtras:'gallery',gunLink:'gallery',modLink:'gallery',
  openReport:'report'};
 document.addEventListener('click',event=>{
  if(partMessage?.contains(event.target))return;
  const button=event.target.closest('button');
  const name=button&&Object.hasOwn(needsPart,button.id)&&needsPart[button.id];
  partTurn++;clearPartMessage();
  if(!name||loadedParts.has(name))return;
  event.preventDefault();event.stopImmediatePropagation();
  requestPart(name,()=>{if(button.isConnected&&!button.disabled)button.click()})
 },true);
 function followSection(){
  const hash=location.hash;
  const giftLink=/^#(?:gift|play)=/.test(hash);
  const name=giftLink||/^#(?:arena|armory)$/.test(hash)?'gallery':/^#forge(?:-demo)?$/.test(hash)?'studio':null;
  const run=()=>giftLink?openGift():openSectionLink();
  if(name&&!loadedParts.has(name))requestPart(name,run);else run()
 }
}
