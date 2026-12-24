// Deployment only. The two downloadable HTML games still run entirely offline.
// Keep classic scripts in one lexical environment so the editor uses the exact
// same validators, canvas and in-memory save as the active game.
import {createHash} from 'node:crypto';
import {writeFileSync, mkdirSync,rmSync} from 'node:fs';
import {Script} from 'node:vm';
import {join} from 'node:path';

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
 const runtime=loadFeatures.toString();
 const loader="'use strict';\nconst parts="+JSON.stringify(urls)+', englishUI='+String(lang==='en')+';\n'+
   runtime.slice(runtime.indexOf('{')+1,-1);
 const script=loader+'\n'+core;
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
 window.addEventListener('load',warmParts,{once:true});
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
