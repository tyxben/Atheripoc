'use strict';
$('css-gallery-0').textContent="\n#armory{padding:1em}\n#armory select{width:0;flex:1.2;margin:0;height:2.65em}\n#shelfTools{margin-top:.65em}\n#shelfHint{font-size:.9em;margin:.85em 0;color:#c6c6ea;overflow-wrap:anywhere}\n#shelfList{max-height:40dvh;overflow:auto;overscroll-behavior:contain}\n#shelfList h3{color:#b2adf1;font-size:.9em;margin:.55em 0;letter-spacing:.05em}\n#shelfList article{padding:.65em;gap:.55em;border-left:3px solid var(--gun)}\n#shelfList article canvas,#shareIcon{width:3.25em;height:2.65em;object-fit:contain;background:#100e29;border:1px solid #48427a}\n#shelfList article b{color:var(--gun)}\n#shelfList article div{min-width:7em;flex:1;line-height:1.32}\n#shelfList article small{margin:.2em 0 0;overflow-wrap:anywhere}\n#shelfList .gunActions{display:flex;align-items:center;gap:.5em;flex:none;margin-left:auto;min-width:0}\n#shelfList .gunActions button{font-size:.92em}\n#shelfList .gunActions .equipGun{background:#243950;border:1px solid #4ccdc4;color:#a6fff9;padding:.54em .7em}\n#shelfList .dropGun{color:#ff9aa7}\n#shareFields{display:grid;grid-template-columns:auto 1.3fr 1fr 1fr;gap:.7em;align-items:end;color:#c3bded}\n#shareFields label{font-size:.9em;min-width:0}\n#shareFields input{font:inherit;width:100%;font-size:16px;color:white;border:1px solid #62598b;background:#0b0926;display:block;padding:.4em;margin-top:.26em;user-select:text;-webkit-user-select:text}\n#gunCredit{grid-column:1/-1;color:#8ef2df;line-height:1.5}\n#studio.sharing :is(#skinTabs,#skinIn,#skinOut,#studioTitle+small,footer:not(#shareActions)){display:none}\n#shareActions{justify-content:flex-end;flex-wrap:wrap}\n#shareActions #kitPlay{border-color:#52a598;background:#153143}\n#shareActions button{padding:.75em;background:#292654;color:#b0fff5;font-weight:800;border:1px solid #6c659d}\n#shareActions #kitPost{background:#ffe653;color:#201436;border-color:#ffe653}\n#shareActions #kitExport{margin-right:auto}\n@media(max-width:500px){\n #arena nav button{font-size:min(3.25vw,14px)}\n #armory .row>*{padding:.65em .3em;font-size:.94em}\n #shelfList article div{min-width:calc(100% - 4em)}\n #shelfList .gunActions{width:100%;justify-content:flex-end;gap:1em}\n #shareFields{grid-template-columns:auto 1.25fr 1fr 1fr;gap:.4em}\n #shareFields input{font-size:14px}\n #studio.sharing #shareActions{display:grid;grid-template-columns:1fr 1fr;gap:.4em;padding:.7em;position:static}\n #shareActions #kitExport{margin:0}\n #shareActions button{padding:.75em .46em;font-size:.92em}\n}";
$('friendPanel').innerHTML="\n <header><h2 id=\"friendHeader\">Share with a friend</h2><button id=\"closeFriend\" aria-label=\"Close\">×</button></header>\n <section>\n  <strong id=\"friendTitle\"></strong>\n  <p id=\"friendInfo\"></p>\n  <div id=\"linkResult\">\n   <input id=\"friendURL\" readonly aria-label=\"Share link\">\n   <div class=\"row\"><button id=\"copyFriend\" class=\"yellow\">Copy link</button></div>\n  </div>\n  <div id=\"linkExtra\"><small id=\"extraHelp\"></small><div hidden id=\"friendArt\" class=\"artChoices\" role=\"group\" aria-label=\"Boss artwork\"></div><div class=\"row\"><button id=\"makeExtra\"></button></div></div>\n  <div class=\"row\" id=\"playFriend\"><button id=\"editFriend\">Remix</button><button id=\"startFriend\" class=\"yellow\">Play now</button></div>\n  <small id=\"friendStatus\" role=\"status\"></small>\n </section>\n";

const seeds=[
 {nick:'Staff-Pick',boss:3,mode:1,a:'ban',b:'reverse'},
 {nick:'Staff-Pick',boss:12,mode:2,a:'zone',b:'lite'},
 {nick:'Staff-Pick',boss:5,mode:0,a:'fee',b:'quota'}
].map(x=>({...x,v:1}));
for(const [i,b] of originals.board.entries())$('rivalId').add(new Option(numberOf(i)+' '+b.name,i+1));
for(const id of ['firstRule','otherRule'])for(const key of policyIds)$(id).add(new Option(originals.rules[key].name,key));

function describe(x){
 return (x.bossName||x.pack?.bosses?.[x.boss]?.name||originals.board[x.boss-1].name)+' · '+levels[x.mode].name+' '+originals.rules[x.a].name+' → '+originals.rules[x.b].name
}
function baseCard(){return {v:1,boss:+$('rivalId').value,mode:+$('tier').value,a:$('firstRule').value,b:$('otherRule').value}}
function sketch(){
 const x=baseCard(),prev=c;
 c=$('rival').getContext('2d');c.clearRect(0,0,200,174);c.save();c.translate(100,91);
 portraitArt(x.boss-1,.4,false,false,originals.board[x.boss-1].col);c.restore();c=prev;
 $('previewChallenge').textContent=x.a===x.b?'Repeats “'+originals.rules[x.a].name+'”':originals.rules[x.a].name+' → '+originals.rules[x.b].name+' · repeat'
}
for(const id of ['rivalId','tier','firstRule','otherRule'])$(id).onchange=sketch;
let attachments;
const soundRights='Includes audio. Confirm recording consent and rights to publish, download and remix these sounds.',limitedClips='Audio sharing is paused. Play or submit without sound attachments.';
const artNames={portraits:'Boss portrait',badges:'Skill icon'};
function bossArtOf(pack,boss){
 const art={};
 for(const key of Object.keys(artNames)){
  if(boss&&pack?.[key]?.[boss])art[key]={[boss]:pack[key][boss]};
  if(!boss&&pack?.[key])art[key]={...pack[key]}
 }
 return art
}
function artChoices(node,art,selected=false){
 node.replaceChildren();
 for(const [key,images] of Object.entries(art)){
  const label=document.createElement('label'),box=document.createElement('input'),img=document.createElement('img');
  box.type='checkbox';box.value=key;box.checked=selected;
  img.src=Object.values(images)[0];img.alt='';img.width=34;img.height=34;
  label.append(box,img,artNames[key]+(Object.keys(images).length>1?' × '+Object.keys(images).length:''));
  node.append(label)
 }
 node.hidden=!node.children.length
}
function chosenArt(node,art){
 const selected={};
 for(const box of node.querySelectorAll('input:checked'))if(art[box.value])selected[box.value]=art[box.value];
 return selected
}
function cardArt(){
 return bossArtOf(attachments?.[$('packSource').value],+$('rivalId').value)
}
function refreshCardArt(){
 artChoices($('cardArt'),cardArt());describeAttachments()
}
function designWithExtras(card){
 const clips=designAudio(card);
 return {...card,...bossArtOf(workshop.open?draftMod:activeMod,card.boss),...(clips?{clips}:{})}
}
function fullData(job){
 const data={...job.data};
 delete data.portraits;delete data.badges;
 return Object.assign(data,chosenArt($('friendArt'),bossArtOf(job.data)))
}
function allowFull(){
 if(!gift?.author)return;
 const data=fullData(gift);
 $('makeExtra').disabled=!!$('friendURL').value&&!hasUploads(data)&&!data.film;
 if($('makeExtra').disabled)$('friendStatus').textContent='Select artwork above, or copy the basic link without it.';else if($('friendStatus').textContent==='Select artwork above, or copy the basic link without it.')$('friendStatus').textContent='';
}
$('friendArt').onchange=allowFull;
$('cardArt').onchange=describeAttachments;
$('rivalId').addEventListener('change',refreshCardArt);
$('packSource').addEventListener('change',refreshCardArt);
function pickCardClips(){
 const src=attachments?.[$('packSource').value]?.clips;
 if(!src)return;
 const keys=['firstRule','otherRule'].map(k=>'boss'+$('rivalId').value+'.'+$(k).value);
 const clips=Object.fromEntries(Object.entries(src).filter(([k])=>k.startsWith('gun')||keys.includes(k)));
 if(Object.keys(clips).length)return clips
}
function syncCardClips(){
 $('cardInclude').checked=false;
 const clips=pickCardClips();
 $('cardConsent').hidden=!clips;
 $('clipList').textContent=clips?Object.keys(clips).map(k=>k.startsWith('gun')?weaponNames[+k.slice(3)-1]:originals.rules[k.split('.')[1]].name).join(' · '):''
}
for(const id of ['rivalId','firstRule','otherRule','packSource'])$(id).addEventListener('change',syncCardClips);
function galleryItem(row,kind,x){
 let loaded;
 if(x.id&&x.hasAudio){
  const btn=document.createElement('button');
  btn.className='loadAudio';btn.textContent='♫ Load audio';btn.setAttribute('aria-pressed','false');
  btn.onclick=guard(async()=>{
   if(loaded){loaded=null;btn.setAttribute('aria-pressed','false');btn.textContent='♫ Load audio';return}
   if(Date.now()<blockedUntil||$('online').dataset.level==='warn')throw Error(limitedClips);
   const label=btn.textContent;
   btn.disabled=true;btn.textContent='Loading…';
   try{
    const clips=await api(kind+'/'+x.id+'/audio');
    if(!arena.open||!btn.isConnected)return;
    loaded=checkClips(clips,x);btn.textContent='♫ Loaded · Remove';btn.setAttribute('aria-pressed','true')
   }finally{if(!loaded)btn.textContent=label;btn.disabled=false}
  });
  row.querySelector('div').append(btn)
 }
 return async()=>{
  if(!x.id)return x;
  const turn=requestNo;
  const data=await api(kind+'/'+x.id);
  if(turn!==requestNo||!arena.open||!row.isConnected)throw new DOMException('','AbortError');
  delete data.clips;
  if(loaded)data.clips=loaded;
  return data
 }
}

const originalLabel='Original',localLabel='Local';
function resetAttachments(from){
 const selected=visiting?visiting.pack:activeMod,local=publicPack(selected);
 attachments={
  local:{...bossArtOf(selected),clips:selected?.clips,pack:local||(personalNames.some(Boolean)?withWeaponNames({version:1,title:'My loadout'},personalNames):null),
   pics:(visiting?visiting.art:activeArt).map(picture)},
  original:from||{}
 };
 for(const id of ['packSource','picSource']){
  const el=$(id);el.replaceChildren(new Option('None',''));
  for(const key of ['original','local']){
   const a=attachments[key],opt=new Option(key==='original'?originalLabel+(from?' · '+from.nick:''):localLabel,key);
   opt.disabled=id==='packSource'?!a.pack:!a.pics?.some(Boolean);
   el.add(opt)
  }
  el.value=''
 }
 pickImages();syncCardClips();refreshCardArt()
}
function pickImages(){
 const el=$('picChoices');el.replaceChildren();
 attachments[$('picSource').value]?.pics?.forEach((a,i)=>{
  if(!a)return;
  const l=document.createElement('label'),im=document.createElement('img'),box=document.createElement('input');
  box.type='checkbox';box.value=i;box.onchange=describeAttachments;
  im.src=a.src;im.alt='';l.append(im,box,(1+Math.floor(i/2))+' '+(i%2?'Icon':'Ammo'));el.append(l)
 });
 describeAttachments()
}
const selectedImages=()=>[...$('picChoices').querySelectorAll('input:checked')].map(el=>+el.value);
function describeAttachments(){
 const pack=attachments[$('packSource').value]?.pack,indices=selectedImages();
 const parts=[];
 if(pack)parts.push($('packSource').selectedOptions[0].text+' · '+pack.title+' · Author '+(pack.author||'unspecified'));
 if($('picSource').value)parts.push($('picSource').selectedOptions[0].text+' · Images selected '+indices.length);
 for(const key of Object.keys(chosenArt($('cardArt'),cardArt())))parts.push(artNames[key]);
 $('attachmentInfo').textContent=parts.join(' / ')||'No mod or images attached.';
 return $('attachmentInfo').textContent
}
$('packSource').onchange=describeAttachments;$('picSource').onchange=pickImages;
function reviewCard(x){
 return describe(x)+(x.clips?'\n'+soundRights:'')+'\nBy '+x.nick+'\n'+describeAttachments()+(x.film?'\nIncludes the last score and replay':'')
}
function makeCard(){
 const x={...baseCard(),nick:nickname()};
 if(source?.nick&&source.boss)x.base={nick:source.nick,boss:source.boss};
 const mod=$('packSource').value,pics=$('picSource').value,indices=selectedImages();
 if(mod){
  if(!attachments[mod]?.pack)throw Error('No mod from this source.');
  x.pack=attachments[mod].pack;
  Object.assign(x,chosenArt($('cardArt'),cardArt()))
 }
 if(pics){
  if(!indices.length||!indices.every(i=>attachments[pics]?.pics?.[i]))throw Error('Select images or choose None.');
  x.pics=attachments[pics].pics.map((a,i)=>indices.includes(i)?a:null)
 }
 if($('cardInclude').checked&&pickCardClips())x.clips=pickCardClips();
 if($('includeFilm').checked){x.film=lastFilm;x.result=lastRun}
 const out=checkCard(copyData(x));
 if(new Blob([JSON.stringify(out)]).size>1700000)throw Error('Over 1.7 MB. Remove an attachment.');
 return out
}
function fillCard(x,from=null){
 source=from;
 $('rivalId').value=x.boss;$('tier').value=x.mode;$('firstRule').value=x.a;$('otherRule').value=x.b;
 $('includeFilm').checked=false;$('includeFilm').disabled=!lastRun;
 resetAttachments(from);
 sketch()
}
async function playCard(x){
 const data=checkCard(copyData(x)),turn=requestNo;
 const art=data.pics?await Promise.all(data.pics.map(async a=>{
  if(!a)return null;
  const image=await decodeArt(a.src);
  if(image.width>320||image.height>320)throw Error('Image dimensions exceed the limit.');
  return {image,size:a.size,angle:a.angle}
 })):null;
 if(!arena.open||turn!==requestNo)return;
 const pack=data.pack||{version:1,title:'Community duel'};
 const patch=(pack.bosses??={})[data.boss]??={};patch.policies=[data.a,data.b];
 const checked=checkedPack(pack);
 Object.assign(checked,bossArtOf(data,data.boss));
 if(data.clips)checked.clips=data.clips;
 const resume=workshop.open?editorSnapshot(data.mode):visiting?.resume||null;
 if(resume)closeWorkshop();
 arena.close();home();
 visiting={mode:difficulty,art:activeArt,pack:activeMod,saved:modStored,resume};
 installPack(checked,false);setLevel(data.mode);if(art){activeArt=art;refreshIcons()}
 init(data.boss-1)
}

function guard(fn){return async()=>{try{await fn()}catch(e){if(e.name==='AbortError')return;note(e.message||'Something went wrong. Try again.')}}}
$('tryCard').onclick=guard(()=>playCard(makeCard()));
function saveCard(x){
 const url=URL.createObjectURL(new Blob([JSON.stringify({...x,notice:licenseText})],{type:'application/json'})),link=document.createElement('a');
 link.download='Atheripoc-Challenge-'+x.boss+'.json';link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
$('exportCard').onclick=guard(()=>{const x=makeCard();if((x.pack||x.pics||x.film||x.clips||x.portraits||x.badges)&&!confirm('Export challenge?\n'+reviewCard(x)))return;saveCard(x);note('Exported. Friends can import it under Challenges.')});
$('postCard').onclick=guard(async()=>{
 if(needIdentity())return;
 const x=makeCard(),btn=$('postCard');
 if(!confirm(reviewCard(x)+'\n'+postPrompt(x)))return;
 const label=btn.textContent;btn.disabled=true;btn.textContent='Sending…';
 try{const result=await submitCreation('cards',x,describe(x));note(postResult(result))}finally{btn.disabled=!accepting;btn.textContent=label}
});
function addButton(parent,txt,fn){
 const b=document.createElement('button');b.textContent=txt;parent.append(b);
 b.onclick=guard(async()=>{
  const row=b.closest('article')||parent;
  if(row.hasAttribute('aria-busy'))return;
  row.setAttribute('aria-busy','true');
  const keys=[...row.querySelectorAll('button:not(:disabled)')];
  keys.forEach(k=>k.disabled=true);
  b.setAttribute('aria-busy','true');b.textContent='Loading…';
  try{await fn()}finally{
   keys.forEach(k=>k.disabled=false);
   b.removeAttribute('aria-busy');b.textContent=txt;row.removeAttribute('aria-busy')
  }
 })
}

function entryCard(x){
 const row=entryRow(describe(x),x.nick+titleText(x.title)+(x.portraits?' · Portrait':'')+(x.badges?' · Skill icon':'')+(x.pack?' · Mod':'')+(x.pics?' · Art':'')+(x.film?' · Film':''));
 if(x.base){const by=document.createElement('small');by.textContent='Based on '+x.base.nick+' · '+numberOf(x.base.boss);row.firstChild.append(by)}
 const fetchCard=galleryItem(row,'cards',x);
 async function get(){return checkCard(await fetchCard())}
 addButton(row,'Play',async()=>playCard(await get()));
 addButton(row,'Remix',async()=>{const card=await get();fillCard(card,card);page('make');note('Loaded. Check the boxes to include the original settings or art.')});
 if(x.pack&&state==='home'&&!workshop.open)addButton(row,'Edit Boss',async()=>{
  const card=await get();
  if(!arena.open||!card.pack||state!=='home'||workshop.open)return;
  await feature('studio');if(!arena.open||!row.isConnected)return;
  const pack={...copyData(card.pack),...bossArtOf(card,card.boss)};
  if(card.clips)pack.clips=card.clips;
  ((pack.bosses??={})[card.boss]??={}).policies=[card.a,card.b];
  arena.close();resumeDesign(pack,card.boss-1,card.mode,Object.keys(pack.weapons||{})[0]);
  forgeCredit={nick:card.nick,boss:card.boss}
 });
 if(x.id)addReport(row,'cards/'+x.id);
 if(x.film)addButton(row,'Watch',async()=>{const card=await get();watch(card.film,card.result.score)});
 return row
}
let importedCards=[];
$('challengeFile').onchange=guard(async()=>{
 const f=$('challengeFile').files[0];$('challengeFile').value='';if(!f)return;
 if(f.size>1720000)throw Error('File too large');
 const x=checkCard(JSON.parse(await f.text()));delete x.id;
 importedCards=[x,...importedCards.filter(y=>!same(x,y))].slice(0,10);
 if(arena.open&&!$('hall').hidden)loadBoard('hall');
 note('Challenge loaded locally. Nothing uploaded.')
});
// The library stores independent one-slot copies. Neither equipping nor editing writes a loadout.

function readRack(){
 const data=JSON.parse(localStorage.getItem(rackKey)??'[]');
 if(!Array.isArray(data))throw Error(conflict);
 return data.slice(0,12).map(checkWeapon)
}
addEventListener('storage',e=>{
 if(e.key!==rackKey)return;
 try{rack=readRack();drawPrivate()}catch{hints(conflict)}
});
const hints=text=>{$('shelfHint').textContent=text};
const byline=b=>'Based on '+b.nick+' · '+b.name;
const picture=a=>a?{src:a.image.src,angle:a.angle,size:a.size}:null;
const kitPictures=x=>Promise.all([skinPicture(x.ammo,false),skinPicture(x.icon,true)]);
function stockKit(i){
 const sprite=layer(12,12);drawBlueprint(sprite,i);
 const src=sprite.toDataURL(),slot=i+1;
 return {kind:'arcade-weapon',v:1,slot,nick:'Atheripoc',...weaponExample(slot).weapons[slot],
  ammo:{src,size:[125,140,100,125,115][i],angle:0},icon:{src,size:115,angle:0}}
}
const stockKits=weaponNames.map((_,i)=>stockKit(i));
const foodKits=foodTypes.map(({name,src,slot})=>{
 const w=originals.weapons[slot-1];
 return {kind:'arcade-weapon',v:1,slot,nick:'Atheripoc',name,damage:w.d,interval:w.rate,
  ammo:{src,size:slot===1?135:slot===2?120:110,angle:0},icon:{src,size:120,angle:0}}
});
function myKit(i){
 const w=weapons[i];
 return {kind:'arcade-weapon',v:1,slot:i+1,name:displayName(i),nick:nickname(),
  ...(activeMod?.clips?.['gun'+(i+1)]?{clips:{['gun'+(i+1)]:activeMod.clips['gun'+(i+1)]}}:{}),
  ...(w?{damage:w.d,interval:w.rate}:{}),...(traitFor(i)?{effect:traitFor(i)}:{}),ammo:picture(activeArt[2*i]),icon:picture(activeArt[2*i+1])}
}
function studioKit(){
 const {slot,base}=sharedDraft;
 const x={kind:'arcade-weapon',v:1,slot,name:draftNames[slot-1]||weaponNames[slot-1],
  nick:$('gunNick').value.trim()||'Guest',ammo:picture(draftArt[2*slot-2]),icon:picture(draftArt[2*slot-1])};
 if(slot<5){x.damage=Number($('shareDamage').value);x.interval=Number($('shareRate').value);if($('shareEffect').value)x.effect=$('shareEffect').value}
 if(base)x.base=base;
 if(sharedDraft.sound)x.clips={['gun'+slot]:sharedDraft.sound};
 return checkWeapon(x)
}
function shareControls(){
 const busy=artBusy||postingGun;
 $('kitPost').disabled=busy||!accepting;
 $('kitLink').disabled=$('kitPlay').disabled=$('kitExport').disabled=$('kitSave').disabled=busy;
 renderIcon($('shareIcon'),artIndex,draftArt)
}
function editKit(x,images,origin){
 const i=x.slot-1;
 sharedDraft={slot:x.slot,base:origin==='own'?x.base:{nick:x.nick,name:x.name}};
 sharedDraft.sound=x.clips?.['gun'+x.slot];$('kitInclude').checked=false;updateClipLabels();
 studio.classList.add('sharing');$('shareFields').hidden=$('shareActions').hidden=false;
 $('studioTitle').textContent=weaponNames[i]+' · Weapon studio';
 $('gunNick').value=me.nick?me.nick:origin==='own'?x.nick:$('alias').value.trim();
 $('shareDamage').value=x.damage??'';$('shareRate').value=x.interval??'';
 traitMenu('shareEffect',x.slot,x.effect);
 for(const id of ['shareDamage','shareRate'])$(id).disabled=i===4;
 const sourceLine=sharedDraft.base?byline(sharedDraft.base)+'  ·  ':'';
 $('gunCredit').textContent=sourceLine+(i===4?'Fixed Splat damage. ':'')+
  (network?'Only custom images and audio need review. Other work goes live immediately. Up to 3 posts a day across both galleries.':'Offline. Save locally or export a kit for a friend.');
 draftArt=emptyArt();draftNames=defaultNames();draftNames[i]=x.name;draftArt.splice(i*2,2,...images);
 artIndex=i;artKind=0;artBusy=false;keys.clear();
 updateStudio();artNote('Save a copy before playing to keep your edits.');
 studio.showModal();studio.scrollTop=0;previewArt(0)
}
function leaveKit(){
 sharedDraft=null;studio.classList.remove('sharing');
 $('shareFields').hidden=$('shareActions').hidden=true;$('studioTitle').textContent='Loadout'
}
function playKit(x,images){
 const resume=workshop.open?editorSnapshot(difficulty):visiting?.resume||null;
 if(resume)closeWorkshop();
 arena.close();home();
 const i=x.slot-1;
 const patch={name:x.name};
 if(i<4){patch.damage=x.damage;patch.interval=x.interval;if(x.effect)patch.effect=x.effect}
 // Start a separate rush with the current difficulty. Restore the exact prior setup on exit.
 const pack=withWeaponNames({version:1,title:x.name},nameList());(pack.weapons??={})[x.slot]=patch;
 if(x.clips)pack.clips=x.clips;
 visiting={mode:difficulty,art:activeArt,pack:activeMod,saved:modStored,weapon:x,resume,startGun:i<4?i:0};
 activeArt=activeArt.slice();activeArt.splice(i*2,2,...images);refreshIcons();
 installPack(pack,false);init()
}
function updateRack(edit){
 return saveLocked(rackKey,()=>{
  let latest;
  try{latest=readRack()}catch{throw Error('Cannot read the library. Local copies were left untouched.')}
  saveRack(edit(latest))
 })
}
function saveRack(next){
 if(next.length>12)throw Error('All 12 local slots are full. Export or remove a weapon first.');
 try{localStorage.setItem(rackKey,JSON.stringify(next))}
 catch{throw Error('Storage unavailable or full. Export your kit first.')}
 rack=next;drawPrivate()
}
function keepKit(x){
 const data=JSON.stringify(x);
 return updateRack(items=>[x,...items.filter(y=>JSON.stringify(y)!==data)])
}
function shelfOpen(turn){
 return turn===shelfAction&&arena.open&&(!$('armory').hidden||!$('hall').hidden&&!!$('spotGun'))&&!studio.open
}
async function resolveKit(get,action){
 const turn=++shelfAction;
 try{
  const x=checkWeapon(await get());if(action!==playKit)await feature('studio');const images=await kitPictures(x);
  if(shelfOpen(turn))action(x,images)
 }catch(e){if(shelfOpen(turn))$('armory').hidden?note(e.message):hints(e.message)}
}
// A preview is 12 x 12 raw RGBA pixels, never a remote URL or a second full-size image.
function weaponPreview(){
 const image=draftArt[artIndex*2+1]||draftArt[artIndex*2];
 if(!image)return;
 const g=layer(12,12).getContext('2d');
 paintImage(g,image,6,6,12,0,true);
 return btoa(String.fromCharCode(...g.getImageData(0,0,12,12).data))
}
function paintPreview(canvas,thumb){
 const small=layer(12,12),g=small.getContext('2d'),pixels=g.createImageData(12,12);
 pixels.data.set(Uint8Array.from(atob(thumb),v=>v.charCodeAt(0)));
 g.putImageData(pixels,0,0);
 const ctx=canvas.getContext('2d');ctx.clearRect(0,0,128,76);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(small,28,2,72,72)
}
function shelfGroup(id,title,items,kind){
 const el=$(id);el.replaceChildren();
 if(!items.length)return;
 const h=document.createElement('h3');h.textContent=title;el.append(h);
 batchRows(el,items,6,x=>{
  const i=x.slot-1,stat=i===4?'Special':x.damage+' DMG / '+x.interval+'s'+(x.effect?' · '+gunLabels[x.effect]:'');
  const row=entryRow(x.name+'  ·  '+x.nick+titleText(x.title),weaponNames[i]+' · '+stat);
  row.style.setProperty('--gun',originals.weapons[i]?.color||'#ffda6a');
  if(x.base){const s=document.createElement('small');s.textContent=byline(x.base);row.firstChild.append(s)}
  const icon=layer(128,76);row.prepend(icon);
  renderIcon(icon,i,emptyArt());
  if(kind==='public'&&x.thumb)paintPreview(icon,x.thumb);
  else if(x.icon||x.ammo){
   const a=x.icon||x.ammo;
   skinPicture(a,!!x.icon).then(pic=>{const art=emptyArt();art[i*2+1]=pic;renderIcon(icon,i,art)}).catch(()=>{})
  }
  const get=kind==='public'?galleryItem(row,'weapons',x):async()=>x;
  const actions=document.createElement('div');actions.className='gunActions';row.append(actions);
  if(kind==='local'){
   addButton(actions,'Remove',()=>{
    if(confirm('Remove local copy of '+x.name+'?'))return updateRack(items=>items.filter(y=>!same(x,y)))
   });
   actions.lastChild.className='dropGun'
  }
  addButton(actions,'Remix',()=>resolveKit(get,(data,art)=>editKit(data,art,kind==='local'?'own':'fork')));
  addButton(actions,'Equip & play',()=>resolveKit(get,playKit));actions.lastChild.className='equipGun';
  if(kind==='public')addReport(actions,'weapons/'+x.id);
  return row
 })
}
function drawPrivate(){
 shelfGroup('privateGuns','On this device · '+rack.length+'/12',rack,'local')
}
async function loadShelf(){
 const id=++requestNo;
 const old=visiting?.weapon?String(visiting.weapon.slot-1):$('shareSlot').value;
 $('shareSlot').replaceChildren(...weaponNames.map((_,i)=>new Option(displayName(i),i)));
 $('shareSlot').value=old||'0';
 $('reloadShelf').disabled=!network;
 $('shelfList').scrollTop=0;
 try{rack=readRack()}catch{}
 drawPrivate();$('publicGuns').replaceChildren();
 shelfGroup('foodGuns','Food fight · equip or remix',foodKits,'stock');
 shelfGroup('presetGuns','Starter weapons',stockKits,'stock');
 note('Equip starts a separate rush on your difficulty. Return to the menu to restore your gear. No ranked records.');
 hints(network?'Loading player weapons…':'Offline. Import a kit or create one from your loadout.');
 if(!network)return;
 try{
  const list=await previewList('weapons',()=>api('weapons'));
  if(id!==requestNo||!arena.open)return;
  shelfGroup('publicGuns','New releases',list,'public');
  hints(list.length?'Remix to preview, edit or save a copy.':'Be the first to publish a weapon!')
 }catch(e){if(id===requestNo)hints(e.message)}
}
$('reloadShelf').onclick=()=>reloadPage('armory');
$('makeWeapon').onclick=()=>resolveKit(()=>{
 if($('gear').disabled)throw Error('Your weapons are still loading.');
 return myKit(Number($('shareSlot').value))
},(x,art)=>{
 const from=visiting?.weapon;
 if(from?.slot===x.slot)x.base={name:from.name,nick:from.nick};
 editKit(x,art,'own')
});
$('weaponFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 await resolveKit(async()=>{
  if(file.size>262144)throw Error('Weapon kit exceeds 256 KB.');
  const x=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
  if(x?.notice!==licenseText)throw Error('Select a kit exported from Weapons.');
  delete x.notice;return x
 },(x,art)=>editKit(x,art,'fork'))
};
function kitAction(fn){
 return async()=>{
  if(artBusy||postingGun||!sharedDraft)return;
  try{await fn(studioKit())}catch(e){artNote(e.message,true)}
 }
}
$('kitExport').onclick=kitAction(x=>{
 if(!$('kitInclude').checked)delete x.clips;
 downloadPack(x,'kit-'+x.slot+'-'+x.name);
 artNote('Kit exported. Import it in Weapons to continue editing.')
});
$('kitPlay').onclick=kitAction(x=>{
 const images=draftArt.slice(artIndex*2,artIndex*2+2);
 closeStudio();playKit(x,images)
});
$('kitSave').onclick=kitAction(async x=>{
 const current=sharedDraft;
 await keepKit(x);if(sharedDraft!==current)return;closeStudio();$('shelfList').scrollTop=0;
 hints('Saved on this device. Nothing uploaded.')
});
$('kitPost').onclick=kitAction(async x=>{
 if(!$('kitInclude').checked)delete x.clips;
 if(needIdentity())return;
 x.nick=me.nick;
 if(!network)return;
 const credit=x.base?'\n'+byline(x.base):'';
 if(!confirm('Publish '+x.name+' · '+x.nick+'?'+credit+(x.clips?'\n'+soundRights:'')+'\nIncludes this weapon’s name, stats, ammo, icon and preview.'+'\n'+postPrompt(x)))return;
 const label=$('kitPost').textContent;$('kitPost').textContent='Sending…';
 postingGun=true;shareControls();const draft=sharedDraft;studio.querySelector('main').inert=true;
 try{
  const result=await submitCreation('weapons',x.ammo||x.icon?{...x,thumb:weaponPreview()}:x,x.name);
  if(sharedDraft!==draft)return;
  postingGun=false;studio.querySelector('main').inert=false;closeStudio();await loadShelf();
  if(arena.open&&!$('armory').hidden){
   note(postResult(result))
  }
 }finally{$('kitPost').textContent=label;studio.querySelector('main').inert=false;postingGun=false;if(sharedDraft)shareControls()}
});

function openArena(after,first=after?'make':'hall'){
 if(network){
  ensureService();
  checkProfile()
 }
 const i=after?phase:0,seq=rotations[i];
 fillCard({mode:difficulty,boss:i+1,a:seq[0],b:seq[1]||((i===0&&!after)?'quota':seq[0])});
 page(first);arena.showModal()
}

$('arenaBtn').onclick=()=>openArena(false);
$('shareBtn').onclick=()=>{
 openArena(true);
 if(visiting?.design)attachDesign(visiting.design)
};


function attachDesign(card){
 attachments.design={...bossArtOf(workshop.open?draftMod:activeMod,card.boss),pack:card.pack,clips:workshop.open?draftMod?.clips:activeMod?.clips};
 const picker=$('packSource');picker.add(new Option('Boss design','design'));picker.value='design';syncCardClips();refreshCardArt();
 note('Design attached. Review the settings before submitting.')
}

// The Worker substitutes its own sprite for each well-known ID. No trust in client thumbnails.
let artRefs;
function knownArt(){
 if(!artRefs){
  artRefs=[...stockKits,...foodKits].map(k=>k.ammo.src);
  for(const k of stockKits){
   const cv=layer(12,12),big=layer(96,96),g=big.getContext('2d');
   drawBlueprint(cv,k.slot-1);g.imageSmoothingEnabled=false;g.drawImage(cv,0,0,96,96);
   artRefs.push(big.toDataURL())
  }
 }
 return artRefs
}
function mapArt(data,transform){
 if(data.kind==='arcade-weapon'){
  for(const k of ['ammo','icon'])if(data[k])data[k]=transform(data[k])
 }else if(data.pics){
  data.pics=data.pics.map(p=>p?transform(p):null);
  if(!data.pics.some(Boolean))delete data.pics
 }
}
function compactArt(x,strip=false){
 // Replace references without serializing the whole recording and portrait bundle.
 const data={...x};
 mapArt(data,p=>{
  const i=knownArt().indexOf(p.src);
  return i<0?(strip?null:p):{...p,src:'stock:'+i}
 });
 if(strip){delete data.portraits;delete data.badges;delete data.clips;delete data.film;delete data.result}
 return data
}
function hasUploads(x){
 return !!(x.portraits||x.badges||x.clips||[x.ammo,x.icon,...(x.pics||[])].some(p=>p&&!knownArt().includes(p.src)))
}
function postPrompt(x){
 return (hasUploads(x)?'Custom images or sounds require approval before listing.':'This will go public immediately.')+'\n'+consent
}
function postResult(response){
 return response.status==='approved'?'Published to the gallery.':queued
}

let gift=null;
const friendKind={weapons:'Weapon',cards:'Challenge',mods:'Remix'};
function friendLabel({kind,data}){
 return friendKind[kind]+' · '+(data.name||data.title||data.pack?.title||numberOf(data.boss-1)+' '+originals.board[data.boss-1].name)
}
function smallURL(kind,data){
 const bytes=new TextEncoder().encode(JSON.stringify({kind,data:compactArt(data,true)}));
 if(bytes.length>2600)return '';
 return deskURL+'#play='+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function unpackGift(raw,local){
 record(raw,['kind','data'],'link');
 const {kind,data}=raw;
 if(typeof kind!=='string'||!Object.hasOwn(friendKind,kind)||!data||typeof data!=='object')throw Error();
 if(local&&(data.portraits||data.badges||data.clips||data.film||data.result))throw Error();
 if(kind==='mods'){
  return {kind,data:localPack(data)}
 }
 if(local)mapArt(data,p=>{
  if(!/^stock:(0|[1-9][0-9]?)$/.test(p.src))throw Error();
  return {...p,src:knownArt()[Number(p.src.slice(6))]}
 });
 if(kind==='weapons')checkWeapon(data);
 else{
  record(data,['v','boss','mode','a','b','nick','pack','base','film','pics','result','clips','portraits','badges'],'card');
  checkCard(data)
 }
 return {kind,data}
}
function friendUI(title,info,url='',extra='',hint='',play=false){
 $('friendTitle').textContent=title;
 $('makeExtra').disabled=false;artChoices($('friendArt'),{});
 $('friendInfo').textContent=info;$('friendStatus').textContent='';
 $('linkResult').hidden=!url;$('friendURL').value=url;
 $('linkExtra').hidden=!extra;$('makeExtra').textContent=extra;$('extraHelp').textContent=hint;
 $('playFriend').hidden=!play;
 if(!friendPanel.open)friendPanel.showModal()
}
function offerLink(kind,data,chosen=false){
 const url=smallURL(kind,data),extra=hasUploads(data)||data.film||!url;
 gift={kind,data:copyData(data),author:true};
 const counts=[data.clips?'Sounds × '+Object.keys(data.clips).length:'',data.film?'Replay':'',[data.ammo,data.icon,...(data.pics||[])].some(p=>p&&!knownArt().includes(p.src))?'Custom images':''].filter(Boolean);
 const hint=(counts.length?counts.join(' · ')+'\n':'')+'Want to include extras or share a large setup? Upload only what you have permission to share. Leave out personal details.';
 friendUI(friendLabel(gift),url?'Settings and built-in assets only. No upload. Anyone with the link can use and forward it. This link cannot be revoked.':'Too large for a direct link. Create a 72-hour link or export a file.',url,extra&&network?'Create full link · 72 hours':'',hint);
 if(extra&&network&&(data.portraits||data.badges)){
  $('extraHelp').textContent+='\nChoose which Boss images to upload.';artChoices($('friendArt'),bossArtOf(data),chosen);allowFull()
 }
 if(extra&&!network)$('friendStatus').textContent='Export a file to share extras offline.'
}
function receiveGift(value){
 gift=value;
 const x=gift.data;
 friendUI(friendLabel(gift),('This run is unranked. Your setup returns after play.'+(x.clips?'\nCustom sounds may play during the game.':'')),'','','',true)
}
function openGift(){
 if(state!=='home'||document.querySelector('dialog[open]')||!/^#(play|gift)=/.test(location.hash))return;
 const hash=location.hash;
 try{
  if(/^#gift=[a-f0-9]{32}$/.test(hash)&&network){
   gift={code:hash.slice(6)};
   friendUI('A friend shared a creation','This link may contain images or audio that have not been reviewed. Only open links you trust.','','Load creation','Download on request. Sounds will not autoplay.')
  }else{
   if(!/^#play=[A-Za-z0-9_-]{1,3467}$/.test(hash))throw Error();
   const s=atob(hash.slice(6).replaceAll('-','+').replaceAll('_','/'));
   if(s.length>2600)throw Error();
   receiveGift(unpackGift(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(s,c=>c.charCodeAt(0)))),true))
  }
 }catch{gift=null;friendUI('Invalid link','This link expired, was revoked or is incomplete.')}
}
$('copyFriend').onclick=async()=>{
 try{await navigator.clipboard.writeText($('friendURL').value);$('friendStatus').textContent='Copied. Send it to a friend.'}
 catch{$('friendURL').focus();$('friendURL').select();$('friendStatus').textContent='Copy the selected link.'}
};
$('makeExtra').onclick=async()=>{
 const job=gift,button=$('makeExtra');
 if(!job||button.disabled)return;
 const label=button.textContent;button.disabled=true;button.textContent=job.code?'Loading…':'Sending…';
 $('friendArt').inert=true;$('friendStatus').textContent='Working…';
 try{
  if(Date.now()<blockedUntil)throw Error(offlineNotice);
  if(job.code){
   const value=await api('gifts/'+job.code);
   if(job===gift)receiveGift(unpackGift(value,false));
   return
  }
  if(!job.author){$('friendStatus').textContent='';return}
  const chosen=fullData(job),titles=Object.keys(bossArtOf(chosen)).map(key=>artNames[key]);
  if(!confirm((titles.length?titles.join(' · ')+'\n':'')+'Upload this creation with the listed extras? It stays off the gallery. Anyone with the link can view, download and share it for 72 hours. Downloaded copies cannot be recalled.')){$('friendStatus').textContent='';return}
  const token=crypto.randomUUID(),key=receiptPrefix+token;
  const entry={kind:'gifts',token,title:friendLabel(job),expires:Date.now()+72*3600000};
  try{localStorage.setItem(key,JSON.stringify(entry))}catch{throw Error('Could not save a revocation key. Nothing uploaded.')}
  let result;
  try{result=await api('gifts',{kind:job.kind,data:compactArt(chosen),shareMedia:true,withdrawToken:token})}
  catch(e){if(e.responseStatus<500)localStorage.removeItem(key);throw e}
  finally{showMine()}
  if(job===gift)friendUI(entry.title,'Valid for 72 hours. Off the gallery. Revoke early from your submissions in this browser.',deskURL+'#gift='+result.code)
 }catch(e){if(job===gift)$('friendStatus').textContent=e.responseStatus===413?'Too large. Remove some images or sounds and retry.':e.responseStatus===404?'This link expired, was revoked or is incomplete.':e.responseStatus===409?'Full links unavailable. Use a basic link or export a file.':e.message||'Invalid link'}
 finally{$('friendArt').inert=false;button.disabled=false;if(job===gift)button.textContent=label;if(job===gift&&job.author&&!$('linkExtra').hidden)allowFull()}
};
$('closeFriend').onclick=()=>friendPanel.close();
friendPanel.onclose=()=>{
 gift=null;
 if(/^#(play|gift)=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)
};
async function useGift(edit){
 const selected=gift;
 if(!selected||selected.author||!selected.data||selected.busy)return;
 selected.busy=true;
 const btn=$(edit?'editFriend':'startFriend'),label=btn.textContent;
 $('editFriend').disabled=$('startFriend').disabled=true;
 btn.textContent='Loading…';btn.setAttribute('aria-busy','true');
 const {kind,data}=selected;
 try{
  const images=kind==='weapons'?await kitPictures(data):null;
  if(selected!==gift)return;
  friendPanel.close();setRanked(false);
  if(kind==='weapons'){
   if(edit)editKit(data,images,'fork');else playKit(data,images)
  }else if(kind==='cards'){
   if(edit){
    openArena(false,'make');fillCard(data,data);
    if(data.pack){$('packSource').value='original';syncCardClips();refreshCardArt()}
   }
   else{arena.showModal();await playCard(data)}
  }else if(edit){$('mods').click();loadDraft(data,introHelp)}
  else{
   const restore={mode:difficulty,art:activeArt,pack:activeMod,saved:modStored};
   installPack(data,false);visiting=restore;init()
  }
 }catch(e){
  if(!friendPanel.open&&arena.open)arena.close();
  if(!friendPanel.open)friendUI('Invalid link','This link expired, was revoked or is incomplete.');
  $('friendStatus').textContent=e.message||'Invalid link'
 }finally{
  selected.busy=false;btn.textContent=label;btn.removeAttribute('aria-busy');
  $('editFriend').disabled=$('startFriend').disabled=false
 }
}
$('editFriend').onclick=()=>useGift(true);
$('startFriend').onclick=()=>useGift(false);
$('cardLink').onclick=guard(()=>offerLink('cards',makeCard(),true));
$('kitLink').onclick=kitAction(x=>offerLink('weapons',x));
document.currentScript.dataset.ready='1';
