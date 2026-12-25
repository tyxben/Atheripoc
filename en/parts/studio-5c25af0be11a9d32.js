'use strict';
$('css-studio-0').textContent="\n#studio::backdrop{background:#050519de;backdrop-filter:blur(4px)}\n#studio *{touch-action:pan-y}\n#studio header,#studio footer,#skinTabs,#skinTypes,.adjust,#skinFields .aliasRow{display:flex;align-items:center;gap:.72em}\n#studio header,#studio footer{padding:1em 1.5em;background:#15143b}\n#studio header{border-bottom:1px solid #38325f}\n#studio h2{margin:0;font-size:1.48em;letter-spacing:.08em}\n#studio header small{font:bold .85em var(--mono);letter-spacing:.08em;color:#74edff}\n#closeStudio{font-size:1.7em;width:1.3em;height:1.3em;color:#cdc9f8;margin-left:auto}\n#studio main{padding:1.18em 1.45em .9em}\n#skinTabs button{flex:1;min-width:0;height:4.75em;flex-direction:column;gap:.25em;background:#18173e;font-weight:800;position:relative;border:2px solid #35335e;color:#d4d2ee}\n#skinTabs canvas{height:1.95em;width:3.3em;object-fit:contain}\n#skinTabs button[aria-pressed=true]{color:#ffeb76;background:#32203f;border-color:#ffe560}\n#skinTabs button.custom:after{content:\"\";width:6px;height:6px;position:absolute;top:.4em;right:.4em;background:#6bffdf;box-shadow:0 0 6px #68fff4}\n#skinBody{display:grid;grid-template-columns:43% 1fr;gap:1.5em;margin-top:1.15em}\n#rangeView{position:relative;overflow:hidden;background:#080722;border:2px solid #413969;min-height:18em}\n#rangeView>canvas{width:100%;height:100%;position:absolute;inset:0;object-fit:cover}\n#rangeView span{position:absolute;top:.7em;left:.8em;font-size:.86em;font-weight:bold;color:#94fff2;background:#0b0928da;padding:.32em .6em;border:1px solid #317076}\n#skinFields{display:flex;flex-direction:column;gap:.78em}\n#skinTypes{gap:0;background:#09091f;padding:4px}\n#skinTypes button{flex:1;height:2.3em;color:#a7a4ca;font-weight:bold}\n#skinTypes button[aria-pressed=true]{background:#393366;color:white;box-shadow:inset 0 -2px #69fbef}\n#uploadArt{background:#131738;border:2px dashed #585c99;min-height:6em;color:#8ffff5;font-weight:900;gap:1em;padding:.5em}\n#uploadArt.over{border-color:#fff665;background:#413251}\n#uploadArt small{display:block;font-size:.82em;color:#b0b1d7;font-weight:500;margin-top:.3em}\n#uploadArt span{text-align:left}\n#swatch{background-color:#171232;background-image:conic-gradient(#2b244f 25%,transparent 0 50%,#2b244f 0 75%,transparent 0);background-size:14px 14px;width:4em;height:4em;border:1px solid #4b4a72}\n#skinFields .adjust{display:grid;grid-template-columns:3em 1fr 3.4em;min-height:1.8em;font-weight:700}\n#skinFields input[type=range]{width:100%;min-width:0;accent-color:#65f9eb;cursor:pointer;touch-action:none}\n#skinFields output{font:900 1em var(--mono);text-align:right;color:#91ffed}\n#studio button:disabled,#studio label:has(input:disabled){opacity:.45;cursor:default}\n#skinOptions{display:flex;align-items:center;justify-content:space-between;gap:.65em;margin-top:auto}\n#skinHelp{color:#bcb9e3;font-size:.91em;margin:0;line-height:1.4}\n#removeArt,#clearArt,#cancelStudio{color:#dcd9ff;font-weight:700;padding:.57em .65em;white-space:nowrap}\n#removeArt,#cancelStudio{background:#262349;border:1px solid #5e5889}\n#skinNote{color:#adaddb;line-height:1.4;margin:1.15em 0 0;font-size:.92em}\n#skinNote.warn{color:#ffb573}\n#studio footer{border-top:1px solid #393463}\n#clearArt{color:#ff9eb9;padding-left:0;margin-right:auto}\n#applyArt{background:#ffe653;color:#201436;font-weight:900;padding:.73em 1.6em;box-shadow:0 3px #ed8535}\n#dunk canvas{width:1.42em;height:1.42em;object-fit:contain}";
$('css-studio-1').textContent="\n@media(max-width:620px){\n #skinTabs button span{font-size:min(3.1vw,1em);line-height:1.12;white-space:normal;max-width:4.1em;overflow-wrap:anywhere;text-wrap:balance}\n #skinTabs button{padding:0;gap:.12em}\n #studio main{padding:.85em}#studio header,#studio footer{padding:.65em .9em}#studio header small{font-size:.78em}\n #skinBody{display:flex;flex-direction:column;gap:.65em;margin-top:.65em}\n #rangeView{height:clamp(100px,20dvh,170px);min-height:0}#skinTabs{gap:.32em}\n #skinTabs button{height:4.5em;font-size:.94em}#skinFields{gap:.6em}\n #uploadArt{min-height:5em}#swatch{width:3.5em;height:3.5em}\n #skinNote{margin-top:.75em}#applyArt{padding:.72em 1em}\n}\n@media(max-height:580px){\n #studio header{padding:.5em 1em}#studio footer{padding:.6em .9em}#studio main{padding:.7em .9em}\n #studio h2{font-size:1.25em}#skinFields{gap:.42em}#skinTabs button{height:3.9em}#skinTabs canvas{height:1.6em}\n}\n@media(max-height:620px) and (min-width:621px){\n #studio{font-size:12px;max-height:98dvh}\n #studio header{padding:.25em .92em}#studio footer{padding:.5em 1em;position:sticky;bottom:0}\n #studio main{padding:.5em .9em}\n #skinBody{margin-top:.5em;gap:1em}#rangeView{min-height:0}\n #skinFields{gap:.35em}#skinTypes{padding:2px}#skinTypes button{height:2em}\n #skinTabs button{height:3.4em;gap:0}#skinTabs canvas{height:1.42em;width:2.45em}\n #swatch{width:3em;height:3em}#uploadArt{min-height:4em;padding:.25em}\n #skinNote{margin-top:.5em}\n #removeArt,#cancelStudio{padding:.45em .6em}#applyArt{padding:.57em 1em}\n}\n@media(max-width:620px) and (max-height:610px){\n #rangeView{height:15dvh;min-height:80px}\n #studio footer{position:sticky;bottom:0}#skinNote{margin-top:.4em}\n}";
$('css-studio-2').textContent="\n#workshop{margin:auto;padding:0;width:min(684px,95vw);max-width:none;max-height:95dvh;overflow:auto;overscroll-behavior:contain;color:#fcf6ff;background:#100e32;border:2px solid #8780cb;font:600 clamp(13px,1.76vh,16px) Arial, Helvetica, sans-serif;box-shadow:0 0 0 5px #080824}\n#workshop,#workshop *{touch-action:pan-y}\n#workshop::backdrop{background:#05041be3;backdrop-filter:blur(5px)}\n#workshop header,#workshop footer,.modTools{display:flex;align-items:center;gap:.8em}\n#workshop header,#workshop footer{background:#1d1949;padding:.8em 1.3em}\n#workshop footer{position:sticky;bottom:0;border-top:1px solid #534b91}\n#workshop h2{font-size:1.5em;margin:0;letter-spacing:.06em}\n#modClose{margin-left:auto;font-size:1.8em;width:1.2em;color:#d5d2ff}\n#workshop header small{color:#7affee;font:bold .9em monospace}\n.editBody{padding:1em 1.35em}\n.modRow,#modFields{display:grid;grid-template-columns:1fr 1fr;gap:.85em}\n#modFields{grid-template-columns:38% minmax(0,1fr);margin:1em 0}\n#modFields aside{display:flex;align-items:center;flex-direction:column;gap:.55em;padding:.9em;background:linear-gradient(#121434,#302052);border:2px solid var(--tint,#6665bb);text-align:center;min-width:0}\n#modPortrait{width:min(100%,19vh);margin:auto}\n#modCaption{color:var(--tint);font-size:1.17em;letter-spacing:.05em}\n#modPreview{color:#fff6c2;line-height:1.6;font-size:.95em;word-break:break-all;min-height:3.2em}\n#modFields>div{display:grid;gap:.53em;min-width:0}\n#workshop label{display:block;min-width:0;color:#c4c0e8;font-size:.93em}\n#workshop input,#workshop select{display:block;width:100%;min-width:0;color:#fff;background:#090827;border:1px solid #67639e;border-radius:0;padding:.47em .62em;user-select:text;appearance:auto;font-weight:600;font-family:inherit;font-size:1.07em;margin-top:.21em;line-height:1.4;color-scheme:dark}\n#workshop input:focus,#workshop select:focus{outline:2px solid #67f0e9}\n#workshop #modLevel{margin:0;font-weight:bold}\n.modTools button,#workshop footer button{background:#27234e;padding:.65em .9em;border:1px solid #635f99;color:#dddafe;font-weight:800}\n.modTools button{flex:1;color:#9bf9f1}\n#modMessage{font-size:.92em;color:#c3bfea;line-height:1.5;margin:.88em 0 .62em;overflow-wrap:anywhere}\n#modMessage.error{color:#ffb392}\n#workshop summary{cursor:pointer;color:#9b99c3;font-size:.88em}\n#copyright{white-space:pre-wrap;overflow-wrap:anywhere;font:400 12px/1.5 monospace;color:#c9ccea}\n#workshop footer #modReset{background:none;color:#ffa2b9;border:none;margin-right:auto;padding-left:0}\n#workshop footer #modApply{background:#ffe652;border-color:#fff9a9;box-shadow:0 3px #eb8832;color:#1d1034;padding-inline:1.35em}\n#workshop button:disabled{opacity:.48}";
$('css-studio-3').textContent="\n#skinTools{margin-top:.85em}\n#skinTools button,#pixels button,.gunTop button{background:#25214c;color:#a6fff3;border:1px solid #575288;font-weight:800;min-height:2.55em;padding:.4em .85em}\n#skinTools #useExample{gap:.45em;color:#ffe675;border-color:#86623b;background:#31213b}\n#exampleIcon{height:1.65em;width:1.65em;image-rendering:pixelated}\n#skinIn{margin-left:auto}\n#pixels{width:min(360px,94vw);max-width:none;max-height:94dvh;overflow:auto;touch-action:pan-y;color:#fff;padding:1em;background:#131237;border:2px solid #938beb;font-size:14px}\n#pixels::backdrop{background:#040319ce}\n#pixels h3{margin:0 0 .6em;font-size:1.1em;color:#98ffef}\n#pixelGrid{display:block;margin:auto;width:min(100%,48dvh);aspect-ratio:1;touch-action:none;cursor:crosshair;image-rendering:pixelated;background:repeating-conic-gradient(#252442 0 25%,#353252 0 50%) 0 0/16.6667% 16.6667%}\n#inks{margin:.9em 0;gap:.4em}\n#inks button{min-height:0;flex:1;aspect-ratio:1;padding:0;min-width:0;color:white}\n#inks button[aria-pressed=true]{outline:2px solid white;outline-offset:2px}\n#pixelActions{gap:.4em}\n#pixelActions button{padding:.4em .65em;flex:1}\n#pixelActions #pixelDone{color:#181332;background:#ffe662}\n#pixels button:disabled{opacity:.5}\n#gunEditor{margin:1em 0;border:1px solid #574c86;background:#17153b;padding:.75em}\n.gunTop strong{font-size:.95em;color:#ffeb88;margin-right:auto}\n.gunTop button{font-size:.9em;padding:.35em .7em;min-height:2.1em}\n#gunValues{display:grid;grid-template-columns:1fr 1.12fr .8fr 1fr;gap:.65em;margin-top:.5em}\n#gunValues :disabled{opacity:.5}\n@media(max-width:620px){\n #skinTools,#gunValues{display:grid;grid-template-columns:1fr 1fr;gap:.4em}\n #skinTools button{font-size:.94em;padding:.3em;min-height:2.45em}\n #skinIn{margin:0}\n .gunTop{display:grid;grid-template-columns:repeat(3,1fr)}\n .gunTop strong{grid-column:1/-1}\n .gunTop button{padding:.35em .1em}\n #skinTools #useExample{gap:.2em}\n}";
$('css-studio-4').textContent="\n#faceActions{display:flex;gap:.4em;width:100%;justify-content:center}\n#faceActions button,#faceEditor button:not([data-back]){padding:.58em .7em;background:#2b2758;color:#f1eeff;border:1px solid #716da5;font-weight:800}\n#faceActions #facePick{color:#84ffeb;background:#123945;border-color:#4bcbbd;flex:1}\n#faceActions button{font-size:.9em;white-space:nowrap}\n#faceHelp{color:#c0bbde;font-size:.82em;line-height:1.5}\n#faceHelp.error,#faceError{color:#ffa3b8}\n#faceEditor{width:min(420px,95vw);overflow:auto}\n#faceEditor header h2{font-size:1.16em;overflow-wrap:anywhere}\n#faceEditor section{text-align:center;padding:1em}\n#faceCanvas{width:min(65vw,34dvh,245px);aspect-ratio:1;display:block;touch-action:none;cursor:move;margin:auto;image-rendering:auto;background:radial-gradient(ellipse,#463060,#161335);border:1px solid #62588b}\n#faceEditor p{font-size:.9em;margin:.6em auto}\n#faceEditor label{display:flex;gap:.7em;align-items:center;font-weight:bold}\n#faceZoom{accent-color:#65ffe8;min-width:0;flex:1;touch-action:pan-y;padding:0;height:28px}\n#faceEditor output{min-width:3em}\n#faceEditor footer{display:flex;gap:.5em;justify-content:space-between}\n#faceEditor #faceUse{background:#ffe452;color:#1c1238;border-color:#ffef9f}\n#faceEditor #faceError:empty{display:none}\n@media(max-width:550px){\n #modFields #faceActions,#modFields #faceHelp{grid-column:1/-1;text-align:center}\n #modFields #faceActions{margin-top:.4em}\n #modFields #faceHelp{font-size:.84em}\n #modFields #modPortrait{max-height:110px;object-fit:contain}\n}\n@media(max-height:460px) and (orientation:landscape){\n #faceEditor{width:min(620px,96vw)}\n #faceEditor section{display:grid;grid-template-columns:36% 1fr;gap:.5em;align-items:center;padding:.6em}\n #faceCanvas{grid-row:1/4;width:min(100%,45dvh)}\n #faceEditor header,#faceEditor footer{padding:.5em .9em}\n}";
$('workshop').innerHTML="\n <header><h2 id=\"modHeading\">Mod Lab</h2><small id=\"faceStage\">01 / 12</small><button id=\"modClose\" aria-label=\"Cancel and close\">×</button></header>\n <div class=\"editBody\">\n  <div class=\"modRow\"><label>Title<input id=\"modTitle\" maxlength=\"24\"></label><label>Author (optional)<input id=\"modAuthor\" maxlength=\"24\" autocomplete=\"off\"></label></div>\n  <div class=\"forgeNav\"><button id=\"bossJump\">Be the Boss · Skills & drops ↓</button><button id=\"gunJump\">Weapons ↓</button></div>\n  <div id=\"modFields\">\n   <aside>\n    <select id=\"modLevel\" aria-label=\"Choose stage\"></select>\n    <canvas id=\"modPortrait\" width=\"200\" height=\"174\"></canvas>\n    <strong id=\"modCaption\"></strong>\n    <small id=\"modPreview\"></small>\n    <div id=\"faceActions\"><button id=\"facePick\" aria-haspopup=\"dialog\">Add portrait</button><button id=\"faceReset\" disabled>Restore</button></div>\n    <input id=\"faceFile\" type=\"file\" accept=\"image/png,image/jpeg,image/webp\" hidden>\n    <small id=\"faceHelp\" role=\"status\">PNG / JPG / WebP · 8 MB · Private by default</small>\n   </aside>\n   <div>\n    <div class=\"modRow\"><label>Name<input id=\"modName\" maxlength=\"14\"></label><label>HP<input type=\"number\" id=\"modHP\" min=\"100\" max=\"5000\" step=\"1\"></label></div>\n    <label>Opening policy<select id=\"modPolicy\"></select></label>\n    <label>Intro<input id=\"modIntro\" maxlength=\"60\"></label>\n    <label>On hit<input id=\"modHit\" maxlength=\"60\"></label>\n    <label>Defeat<input id=\"modOutro\" maxlength=\"60\"></label>\n   </div>\n  </div>\n  <section id=\"director\">\n   <div class=\"forgeHeader\"><strong>Be the Boss</strong><button id=\"forgeDemo\">Try a preset</button></div>\n   <div class=\"forgeGrid\">\n    <label>Barrage<select id=\"waveEdit\"></select></label>\n    <label>Second policy<select id=\"ruleTwo\"></select></label>\n   </div>\n   <div id=\"bossVoiceRow\"><select id=\"voicePolicy\" aria-label=\"Choose skill to voice\"></select><button class=\"clipBtn\" id=\"bossClip\"></button></div>\n   <output id=\"buildInfo\"></output>\n   <div class=\"forgeActions\">\n    <select id=\"bossMode\" aria-label=\"Difficulty\"></select>\n    <button id=\"testBoss\">Test fight</button><button id=\"sendBoss\">Get link</button><button id=\"submitBoss\">Gallery</button>\n   </div>\n   <small>Share this stage, weapon settings and drops. Images stay local. Links omit audio. Exit an unranked test to keep editing.</small>\n   <p id=\"forgeMessage\" role=\"status\"></p>\n   <details id=\"skillEdit\">\n    <summary>Skill editor · Customize the opener</summary>\n    <div class=\"forgeGrid\">\n     <label>Skill name<input id=\"skillName\" maxlength=\"16\" placeholder=\"Name to enable\"></label>\n     <label>Seconds<input id=\"skillTime\" type=\"number\" min=\".5\" max=\"8\" step=\".1\"></label>\n     <label>On activation<select id=\"skillExtra\"></select></label>\n     <label>Taunt<input id=\"skillQuote\" maxlength=\"60\" placeholder=\"Optional\"></label>\n    </div>\n    <small>The opening policy triggers the extra effect each time it fires. Clear the name to disable it.</small>\n    <div id=\"badgeRow\"><img id=\"badgePreview\" alt=\"\" hidden>\n     <input type=\"file\" id=\"badgeFile\" accept=\"image/png,image/jpeg,image/webp\" hidden>\n     <button id=\"badgePick\">Skill icon</button>\n     <button id=\"badgeRemove\" disabled>Clear icon</button>\n    </div>\n    <small>PNG / JPG / WebP · 8 MB · 64 × 64 · Private by default.</small>\n   </details>\n   <details id=\"dropEdit\">\n    <summary>Random drops · Item editor</summary>\n    <div class=\"forgeGrid\">\n     <label>Drop interval (s)<input id=\"dropGap\" type=\"number\" min=\"4\" max=\"20\" step=\"1\" value=\"7\"></label>\n     <label>Item<select id=\"dropPick\"></select><small id=\"dropHint\"></small></label>\n     <label>Custom name<input id=\"dropName\" maxlength=\"14\"></label>\n     <label>Side effect<select id=\"dropPrice\"></select></label>\n     <label id=\"durationLabel\">Duration (s)<input id=\"dropTime\" type=\"number\" min=\"1\" max=\"8\" step=\".5\"></label>\n     <label>Drop pool<select id=\"dropEnable\"><option value=\"\">Excluded</option><option value=\"1\">Included</option></select></label>\n    </div>\n    <small>Only included items drop. Move to catch them. ⚠ marks a cost.</small>\n    <div id=\"poolTags\"></div>\n   </details>\n  </section>\n  <section id=\"gunEditor\">\n   <div class=\"gunTop\"><strong>Weapons</strong><button id=\"gunExample\">Try preset</button><button id=\"gunReset\">Reset</button><button id=\"gunOut\">Export gun</button></div>\n   <div id=\"gunValues\">\n    <label>Slot<select id=\"gunSlot\"></select></label>\n    <label>Name<input id=\"gunName\" maxlength=\"8\" autocomplete=\"off\"></label>\n    <label>Damage<input type=\"number\" id=\"gunDamage\" min=\"1\" max=\"100\" step=\"1\"></label>\n    <label>Interval (s)<input type=\"number\" id=\"gunRate\" min=\".04\" max=\"2\" step=\"any\"></label>\n   </div>\n   <label>Weapon effect<select id=\"gunEffect\"></select></label><small id=\"traitHelp\"></small>\n   <div class=\"clipEdit\"><button class=\"clipBtn\" id=\"gunClip\"></button></div>\n   <button id=\"gunLink\" class=\"sendFriend\">Share weapon</button>\n  </section>\n  <label id=\"exportClipsRow\" hidden class=\"clipConsent\"><input type=\"checkbox\" id=\"exportClips\">Include audio in JSON exports only</label>\n  <div class=\"modTools\"><button id=\"modDemo\">Example</button><button id=\"modImport\">Import JSON</button><button id=\"modExport\">Export JSON</button><input type=\"file\" id=\"modFile\" accept=\".json,application/json\" hidden></div>\n  <button id=\"modLink\" class=\"sendFriend\">Share settings</button>\n  <p id=\"modMessage\" role=\"status\"></p>\n  <details id=\"terms\"><summary>MIT + NO CLAUDE · Full MITNC-1.0 license</summary><pre id=\"copyright\"></pre></details>\n </div>\n <footer><button id=\"modReset\">Reset</button><button id=\"modCancel\">Cancel</button><button id=\"modApply\">Apply mod</button></footer>\n";
$('clipPanel').innerHTML="\n <header><h2 id=\"clipTitle\"></h2><button id=\"clipClose\" aria-label=\"Close\">×</button></header>\n <section>\n  <small id=\"clipHint\"></small>\n  <input hidden id=\"clipFile\" type=\"file\" accept=\".wav,.mp3,.ogg,.m4a,.webm,audio/wav,audio/mpeg,audio/ogg,audio/mp4,audio/webm\">\n  <div class=\"row\"><button id=\"clipPick\">Choose file</button><button id=\"clipMic\">Record</button></div>\n  <canvas id=\"clipWave\" width=\"800\" height=\"112\" aria-hidden=\"true\"></canvas>\n  <div class=\"row\"><button id=\"clipListen\">Preview</button><button id=\"clipClear\">Remove</button></div>\n  <p id=\"clipStatus\" role=\"status\"></p>\n  <small>Recorded and compressed locally. Upload only with a full link or when you include audio in a post.</small>\n </section>\n <footer class=\"row\"><button id=\"clipCancel\">Cancel</button><button id=\"clipUse\" class=\"yellow\">Use in draft</button></footer>\n";
$('pixels').innerHTML="\n <h3 id=\"pixelTitle\"></h3>\n <canvas id=\"pixelGrid\" width=\"360\" height=\"360\" aria-label=\"Tap or drag to draw pixels\"></canvas>\n <div id=\"inks\"></div>\n <div id=\"pixelActions\">\n  <button id=\"pixelUndo\">Undo</button><button id=\"pixelClear\">Clear</button>\n  <button id=\"pixelCancel\">Cancel</button><button id=\"pixelDone\">Use</button>\n </div>\n";
$('faceEditor').innerHTML="\n <header><h2 id=\"faceName\"></h2><small>Portrait preview</small></header>\n <section>\n  <canvas id=\"faceCanvas\" width=\"320\" height=\"320\" tabindex=\"0\" aria-label=\"Drag or use arrow keys to position the portrait\"></canvas>\n  <p>Drag to position. Zoom to frame your portrait.</p>\n  <label>Zoom<input type=\"range\" min=\"25\" max=\"300\" id=\"faceZoom\" value=\"100\"><output id=\"facePercent\" for=\"faceZoom\">100%</output></label>\n  <p id=\"faceError\" role=\"alert\"></p>\n </section>\n <footer><button id=\"faceCancel\">Cancel</button><button id=\"faceCenter\">Reset</button><button id=\"faceUse\">Use portrait</button></footer>\n";

$('copyright').textContent=licenseText;

$('testBoss').onclick=fromDesign(card=>launchDesign(card,true));
$('sendBoss').onclick=fromDesign(card=>{
 try{bossURL(card)}catch{
  return requestPart('gallery',()=>offerLink('cards',designWithExtras(card)))
 }
 previewBoss(card,true)
});
$('submitBoss').onclick=fromDesign(card=>{
 openArena(false,'make');fillCard(card);source=forgeCredit;
 attachDesign(card)
});

function updateNames(){
 const value=draftNames[artIndex];
 $('weaponAlias').placeholder=weaponNames[artIndex];
 if(document.activeElement!==$('weaponAlias')||$('weaponAlias').dataset.index!==String(artIndex))$('weaponAlias').value=value;
 $('weaponAlias').dataset.index=artIndex;
 $('undoName').disabled=!value;
 artButtons.forEach((btn,i)=>{
  const label=draftNames[i]||weaponNames[i];
  btn.lastChild.textContent=label;btn.title=label+' · '+weaponNames[i];
  btn.classList.toggle('custom',!!(draftNames[i]||draftArt[2*i]||draftArt[2*i+1]))
 });
 $('clearArt').disabled=artBusy||(!draftArt.some(Boolean)&&!draftNames.some(Boolean))
}
$('weaponAlias').oninput=e=>{
 const text=e.target.value.trim();
 draftNames[artIndex]=text===weaponNames[artIndex]?'':text;
 updateNames()
};
$('undoName').onclick=()=>{draftNames[artIndex]='';$('weaponAlias').value='';updateNames()};

function previewArt(t){
 const canvas=$('rangeCanvas'),holder=$('rangeView'),h=200,w=round(h*holder.clientWidth/Math.max(1,holder.clientHeight));
 if(w<1)return;
 if(canvas.width!==w)canvas.width=w;
 const prev=c;c=canvas.getContext('2d');c.save();
 const x=round(w/2),y=h-30,i=artIndex;
 const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#0a0a29');grad.addColorStop(.75,'#281b57');grad.addColorStop(1,'#120d34');box(0,0,w,h,grad);
 for(let k=-8;k<=8;k++)box(x+k*24,0,1,h,'#6654a33a');
 for(let j=0;j<h;j+=24)box(0,j+(t*34)%24,w,1,'#6654a33a');
 for(let j=1;j<=44;j++)box((j*j*19.7)%w,(j*43+t*(15+j%11))%h,1,2,'#bebcff88');
 glow(x,y,80,'#7440e366');
 if(i===2)paintBeam(x,2,y,draftArt[4],t);
 else if(i===4){
  const f=t*.62%1;paintPower(x,y-28-f*185,.7+f*.87,draftArt[8])
 }else{
  const n=[5,2,0,2][i];
  for(let j=0;j<n;j++){
   const d=((t*(i===0?155:94)+j*178/n)%178);
   if(i===1){for(let a=-3;a<=3;a++)paintShot({i,x:x+a*(2+d/9),y:y-15-d,dx:a*30,dy:-360},draftArt)}
   else for(let side of [-1,1]){
    const a=i===3?d/48:0;
    paintShot({i,x:x+side*(8+24*Math.sin(a)),y:y-15-d,dx:i===3?side*.5*Math.cos(a):0,dy:-1},draftArt)
   }
  }
 }
 ship(x,y,t,i===4?0:i,0);c.restore();c=prev
}
function artSample(){
 const el=$('swatch'),g=el.getContext('2d'),item=draftArt[entry()];
 const prev=c;c=g;g.clearRect(0,0,84,84);g.save();
 if(item)paintImage(g,{...item,size:100},42,42,76,0,true);
 else if(artKind){
  if(artIndex===4){g.font='48px sans-serif';g.fillText('💩',13,60)}
  else{g.imageSmoothingEnabled=false;g.drawImage(originalIcons[artIndex],6,20,72,44)}
 }else if(artIndex===4)drawPile(42,46,1.07);
 else if(artIndex===2)paintBeam(42,6,78,null,0);
 else{g.translate(42,42);g.scale(artIndex===3?3:5,artIndex===3?3:5);paintShot({i:artIndex,x:0,y:artIndex===3?0:-3,dx:0,dy:-1},draftArt)}
 g.restore();c=prev
}
const artButtons=weaponNames.map((name,i)=>{
 const btn=document.createElement('button'),cv=layer(128,76);
 const word=document.createElement('span');word.textContent=name;btn.append(cv,word);btn.onclick=()=>{artIndex=i;artNote();updateStudio()};
 $('skinTabs').append(btn);return btn
});
// Each 12 x 12 sprite doubles as a starting point for the pixel editor.

function skinTools(){
 foodButtons.forEach((b,i)=>{
  b.disabled=artBusy;
  b.setAttribute('aria-pressed',String(foodOf(draftArt[artIndex*2])===foodTypes[i]))
 });
 drawBlueprint($('exampleIcon'),artIndex);
 $('exampleLabel').textContent='Try '+blueprints[artIndex].name;
 for(const id of ['useExample','paintArt','skinIn','skinOut'])$(id).disabled=artBusy;
 artButtons.forEach(b=>b.disabled=artBusy);
 $('weaponAlias').disabled=artBusy;
 $('undoName').disabled=artBusy||!draftNames[artIndex]
}
async function editSkin(read){
 if(artBusy||!studio.open)return;
 const token=++artEpoch,i=artIndex;
 artBusy=true;updateStudio();
 try{
  const apply=await read(i);
  if(token===artEpoch)apply()
 }catch(err){if(token===artEpoch)artNote(err instanceof SyntaxError?'Invalid skin file. Your draft is unchanged.':err.message,true)}
 finally{if(token===artEpoch){artBusy=false;updateStudio()}}
}
$('useExample').onclick=()=>editSkin(async i=>{
 const image=await pixelImage($('exampleIcon'));
 return ()=>{
  draftNames[i]=blueprints[i].name;
  draftArt[i*2]={image,size:[125,140,100,125,115][i],angle:0};
  draftArt[i*2+1]={image,size:115,angle:0};
  artKind=0;artNote('Preset loaded. Pick ammo or icon, then open the pixel editor to redraw it.')
 }
});
const pixelBoard=layer(12,12),brush=pixelBoard.getContext('2d',{willReadFrequently:true});
let colorIndex=2,strokes=[],painting=null;
function repaint(){
 const grid=$('pixelGrid').getContext('2d');
 grid.clearRect(0,0,360,360);grid.imageSmoothingEnabled=false;
 grid.drawImage(pixelBoard,0,0,360,360);
 grid.fillStyle='#a399df55';
 for(let v=30;v<360;v+=30){grid.fillRect(v,0,1,360);grid.fillRect(0,v,360,1)}
 $('pixelUndo').disabled=!strokes.length;
 $('pixelDone').disabled=!brush.getImageData(0,0,12,12).data.some((n,i)=>i%4===3&&n>0)
}
inks.forEach((color,i)=>{
 const b=document.createElement('button');
 if(color)b.style.background=color;else b.textContent='×';
 b.title=color||'Eraser';b.setAttribute('aria-label',b.title);
 b.onclick=()=>{
  colorIndex=i;
  for(const other of $('inks').children)other.setAttribute('aria-pressed',String(other===b))
 };
 $('inks').append(b)
});
$('paintArt').onclick=()=>{
 const item=draftArt[entry()];
 strokes=[];painting=null;brush.clearRect(0,0,12,12);
 if(item){
  const im=item.image,k=12/Math.max(im.width,im.height);
  brush.imageSmoothingEnabled=true;brush.imageSmoothingQuality='high';
  brush.drawImage(im,(12-im.width*k)/2,(12-im.height*k)/2,im.width*k,im.height*k)
 }
 $('pixelTitle').textContent=(artKind?'Icon':$('ammoTab').textContent)+' · 12 × 12';
 $('inks').children[colorIndex].click();repaint();$('pixels').showModal()
};
function saveStroke(){
 if(strokes.length>=40)strokes.shift();
 strokes.push(brush.getImageData(0,0,12,12))
}
function stroke(e){
 if(painting?.id!==e.pointerId)return;
 const r=$('pixelGrid').getBoundingClientRect();
 const x=Math.floor(12*(e.clientX-r.left)/r.width),y=Math.floor(12*(e.clientY-r.top)/r.height);
 if(x<0||x>=12||y<0||y>=12)return;
 const dx=x-(painting.x??x),dy=y-(painting.y??y),steps=Math.max(1,Math.abs(dx),Math.abs(dy));
 for(let j=0;j<steps;j++){
  const a=round(x-dx*j/steps),b=round(y-dy*j/steps);
  if(inks[colorIndex]){brush.fillStyle=inks[colorIndex];brush.fillRect(a,b,1,1)}
  else brush.clearRect(a,b,1,1)
 }
 painting={id:e.pointerId,x,y};repaint()
}
$('pixelGrid').onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 e.target.setPointerCapture(e.pointerId);saveStroke();painting={id:e.pointerId};stroke(e)
};
$('pixelGrid').onpointermove=stroke;
$('pixelGrid').onlostpointercapture=()=>{painting=null};
$('pixelClear').onclick=()=>{saveStroke();brush.clearRect(0,0,12,12);repaint()};
$('pixelUndo').onclick=()=>{if(strokes.length)brush.putImageData(strokes.pop(),0,0);repaint()};
$('pixelCancel').onclick=()=>$('pixels').close();
$('pixelDone').onclick=()=>{
 const key=entry(),old=draftArt[key];
 $('pixels').close();
 editSkin(async()=>{
  const image=await pixelImage(pixelBoard);
  return ()=>{
   draftArt[key]={image,size:old?.size??100,angle:old?.angle??0};
   artNote('Your sprite is in the preview. Save to equip it.')
  }
 })
};
function skinPack(i){
 const name=draftNames[i]||'';
 if(name)shortText(name,8,'name');
 const pic=a=>a?{src:a.image.src,size:a.size,angle:a.angle}:null;
 return {kind:'weapon-skin',version:1,slot:i+1,name,ammo:pic(draftArt[i*2]),icon:pic(draftArt[i*2+1]),notice:licenseText}
}
$('skinOut').onclick=()=>{
 try{
  const pack=skinPack(artIndex);
  downloadPack(pack,'weapon-'+pack.slot+'-'+(pack.name||weaponNames[artIndex]));
  artNote('One skin exported with its name, ammo and icon. Choose Import skin to remix it.')
 }catch(e){artNote(e.message,true)}
};

$('skinIn').onclick=()=>$('skinFile').click();
$('skinFile').onchange=e=>{
 const file=e.target.files[0];e.target.value='';
 if(!file)return;
 editSkin(async()=>{
  if(file.size>256*1024)throw Error('Skin exceeds 256 KB.');
  const pack=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
  if(pack?.kind!=='weapon-skin'||pack.version!==1||pack.notice!==licenseText)
   throw Error('Select a JSON file made with Export skin.');
  record(pack,['kind','version','slot','name','ammo','icon','notice'],'skin');
  inRange(pack.slot,1,5,'slot',true);
  if(pack.name!=='')shortText(pack.name,8,'name');
  const [ammo,icon]=await Promise.all([skinPicture(pack.ammo,false),skinPicture(pack.icon,true)]);
  return ()=>{
   artIndex=pack.slot-1;artKind=0;
   draftNames[artIndex]=pack.name;draftArt.splice(artIndex*2,2,ammo,icon);
   artNote(weaponNames[artIndex]+' skin loaded. Edit the name or art and export a new copy.')
  }
 })
};
function updateStudio(){
 const item=draftArt[entry()];
 artButtons.forEach((btn,i)=>{
  renderIcon(btn.firstChild,i,draftArt);
  btn.setAttribute('aria-pressed',String(artIndex===i))
 });
 $('ammoTab').textContent=['Bullets','Pellets','Beam texture','Missile','Splat'][artIndex];
 $('ammoTab').setAttribute('aria-pressed',String(!artKind));$('iconTab').setAttribute('aria-pressed',String(!!artKind));
 $('artSize').max=artKind?125:200;$('artSize').value=item?.size??100;$('artAngle').value=item?.angle??0;
 $('sizeOut').textContent=$('artSize').value+'%';$('angleOut').textContent=$('artAngle').value+'°';
 $('fileLabel').textContent=item?'Replace image':'+ Choose or drop an image';
 $('skinHelp').textContent=artKind?'Only changes the button icon.':['Use a transparent image pointing up.','All pellets use this image.','Repeats along the beam.','Point it up. It turns in flight.','Used in flight and on impact.'][artIndex];
 for(const id of ['artSize','artAngle','removeArt'])$(id).disabled=!item||artBusy;
 updateNames();imageStats(item);skinTools();if(sharedDraft)shareControls();
 $('applyArt').disabled=$('uploadArt').disabled=artBusy;
 artSample()
}
function openStudio(){
 if(state!=='home'&&state!=='paused')return;
 artIndex=state==='paused'?wp:0;artKind=0;artBusy=false;keys.clear();
 draftNames=nameList();draftArt=activeArt.slice();$('applyArt').textContent='Save';artNote(activeMod?'Names update your mod. Share art separately with Export skin.':defaultNote);updateStudio();studio.showModal();studio.scrollTop=0;artButtons[artIndex].focus({preventScroll:true});previewArt(0)
}
function closeStudio(){
 if(savingArt||sharedDraft&&postingGun)return;
 if(sharedDraft)leaveKit();
 artEpoch++;artBusy=false;studio.close();draftNames=draftArt=null;keys.clear()
}
$('gear').onclick=openStudio;
studio.oncancel=e=>{e.preventDefault();closeStudio()};
$('closeStudio').onclick=$('cancelStudio').onclick=closeStudio;
$('ammoTab').onclick=()=>{artKind=0;artNote();updateStudio()};
$('iconTab').onclick=()=>{artKind=1;artNote();updateStudio()};
$('clearArt').onclick=()=>{draftNames=defaultNames();draftArt=emptyArt();updateStudio();artNote('All defaults restored. Save to apply or cancel to undo.')};
$('removeArt').onclick=()=>{draftArt[entry()]=null;updateStudio();artNote('Image reset. Save to apply or cancel to undo.')};
$('artSize').oninput=$('artAngle').oninput=()=>{
 const k=entry();if(!draftArt[k])return;
 draftArt[k]={...draftArt[k],size:+$('artSize').value,angle:+$('artAngle').value};
 updateStudio()
};

function fileSize(bytes){
 return bytes<1024?bytes+' B':(bytes/1024).toFixed(1)+' KB'
}
function bytesOf(url){
 const body=url.slice(url.indexOf(',')+1);
 return Math.floor(body.length*3/4)-(body.endsWith('==')?2:body.endsWith('=')?1:0)
}
// Crop empty padding on a small alpha probe, then resample the original once.
function subjectBox(image){
 const w=image.width,h=image.height,scale=Math.min(1,1024/Math.max(w,h));
 const W=Math.max(1,round(w*scale)),H=Math.max(1,round(h*scale));
 const g=layer(W,H).getContext('2d');g.imageSmoothingQuality='high';
 g.drawImage(image,0,0,W,H);
 const rgba=g.getImageData(0,0,W,H).data;
 let l=W,r=-1,t=H,b=-1;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(!rgba[(y*W+x)*4+3])continue;
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
 }
 if(r<0)throw Error('This image is completely transparent.');
 const pad=Math.ceil(Math.max(r-l,b-t)*.025);
 l=Math.max(0,l-pad);t=Math.max(0,t-pad);r=Math.min(W,r+pad+1);b=Math.min(H,b+pad+1);
 return [l*w/W,t*h/H,(r-l)*w/W,(b-t)*h/H]
}
async function compressWeapon(image,originalSize){
 const [x,y,w,h]=subjectBox(image);
 let src;
 for(const edge of [320,256,192,128]){
  const ratio=Math.min(1,edge/Math.max(w,h));
  const cv=layer(Math.max(1,round(w*ratio)),Math.max(1,round(h*ratio)));
  const g=cv.getContext('2d');g.imageSmoothingQuality='high';
  g.drawImage(image,x,y,w,h,0,0,cv.width,cv.height);
  const png=cv.toDataURL('image/png');
  const webp=cv.toDataURL('image/webp',.92);
  // Keep sharp edges lossless for simple art. Photos normally compress better as WebP.
  src=bytesOf(png)<=Math.min(80*1024,Math.max(6144,bytesOf(webp)*1.2))?png:webp;
  if(bytesOf(src)<=80*1024)break
 }
 if(!src.startsWith('data:image/'))throw Error('Image processing failed. Try another file.');
 return {image:await decodeArt(src),originalSize,size:100,angle:0}
}
function imageStats(item){
 if(!item){$('artStats').hidden=true;return}
 const im=item.image,bytes=bytesOf(im.src);
 const original=item.originalSize?fileSize(item.originalSize)+' → ':'';
 $('artStats').textContent=original+fileSize(bytes)+' · '+im.width+' × '+im.height;
 $('artStats').hidden=false
}
async function uploadArt(file){
 if(artBusy||savingArt||!file||!studio.open)return;
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))return artNote('Select a PNG, JPG or WebP.',true);
 if(file.size>8*1024*1024)return artNote('Please choose an image under 8 MB.',true);
 const token=++artEpoch,k=entry(),url=URL.createObjectURL(file);
 artBusy=true;updateStudio();artNote('Processing locally…');
 try{
  const image=await decodeArt(url);
  if(token!==artEpoch)return;
  const item=await compressWeapon(image,file.size);
  if(token!==artEpoch)return;
  draftArt[k]=item;
  artNote((draftNames[Math.floor(k/2)]||weaponNames[Math.floor(k/2)])+' · '+(k%2?'icon':'Ammo')+' updated. Save to apply.')
 }catch(e){if(token===artEpoch)artNote(e.message||'Could not process this image.',true)}
 finally{URL.revokeObjectURL(url);if(token===artEpoch){artBusy=false;updateStudio()}}
}
$('uploadArt').onclick=()=>$('artFile').click();
$('artFile').onchange=e=>{const file=e.target.files[0];e.target.value='';uploadArt(file)};
studio.ondragover=e=>{e.preventDefault();$('uploadArt').classList.add('over')};
studio.ondragleave=e=>{if(!studio.contains(e.relatedTarget))$('uploadArt').classList.remove('over')};
studio.ondrop=e=>{e.preventDefault();$('uploadArt').classList.remove('over');uploadArt(e.dataTransfer.files[0])};
$('applyArt').onclick=async()=>{
 if(artBusy||savingArt||sharedDraft)return;
 savingArt=true;studio.querySelector('main').inert=true;$('applyArt').disabled=true;
 try{await saveLocked(artKey,saveStudio)}
 finally{savingArt=false;studio.querySelector('main').inert=false;$('applyArt').disabled=false}
};
async function saveStudio(){
 if(artBusy)return;
 let nextMod;
 try{
  draftNames.forEach((name,i)=>{if(name)shortText(name,8,weaponNames[i]+' name')});
  if(activeMod)nextMod=localPack(withWeaponNames(activeMod,draftNames))
 }catch(e){artNote(e.message,true);return}
 const temp=$('applyArt').textContent==='Use once';
 let personal=activeMod?personalNames:draftNames;
 if(!temp){
  try{
   const old=localStorage.getItem(artKey),latest=readArt(old);
   personal=mergedSlots(baseArt.names,personal,latest.names);
   const mine=artRows(draftArt),images=mergedSlots(baseArt.images,mine,latest.images);
   const result=await Promise.all(images.map(async(a,i)=>{
    if(!a||same(a,mine[i]))return a?draftArt[i]:null;
    const {originalSize,...data}=a;
    return {...await skinPicture(data,!!(i%2)),originalSize}
   }));
   if(localStorage.getItem(artKey)!==old)throw Error(conflict);
   if(activeMod&&modStored){
    const latestMod=JSON.parse(localStorage.getItem(modKey));
    if(!latestMod||!same(withWeaponNames(latestMod,defaultNames()),withWeaponNames(baseMod,defaultNames())))throw Error(conflict);
    const names=p=>weaponNames.map((_,i)=>p.weapons?.[i+1]?.name||'');
    nextMod=localPack(withWeaponNames(latestMod,mergedSlots(names(baseMod),draftNames,names(latestMod))))
   }
   if(!images.some(Boolean)&&!personal.some(Boolean))localStorage.removeItem(artKey);
   else localStorage.setItem(artKey,JSON.stringify({images,names:personal}));
   try{
    if(activeMod&&modStored){localStorage.setItem(modKey,JSON.stringify(nextMod));baseMod=nextMod}
   }catch(err){
    if(old===null)localStorage.removeItem(artKey);else localStorage.setItem(artKey,old);
    throw err
   }
   baseArt={images,names:personal};draftArt=result
  }catch(err){
   if(err.message===conflict){artNote(conflict,true);return}
   $('applyArt').textContent='Use once';
   artNote('Storage is unavailable. Use once to apply until you reload.',true);
   return
  }
 }
 if(activeMod){activeMod=nextMod;modStored=modStored&&!temp}
 personalNames=personal.slice();
 if(draftArt.some((a,i)=>i%2===0&&a?.image.src!==activeArt[i]?.image.src))chooseAmmo(0);
 activeArt=draftArt.slice();refreshIcons();refreshLabels();savingArt=false;closeStudio()
};

const faceEditor=$('faceEditor'),faceCanvas=$('faceCanvas');
const faceHelp=$('faceHelp').textContent;
let crop=null;

function faceNote(text,error=false){
 $('faceHelp').textContent=text;$('faceHelp').classList.toggle('error',error)
}
function drawDraftPortrait(){
 const cv=$('modPortrait'),old=c,id=editIndex,col=draftMod.bosses?.[id+1]?.color||originals.board[id].col;
 c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.save();c.translate(100,90);
 try{portraitArt(id,.3,false,false,col,portraitImage(draftMod,id))}finally{c.restore();c=old}
 const src=draftMod.portraits?.[id+1];
 $('faceReset').disabled=!src;
 $('facePick').textContent=src?faceText.replace:faceText.choose;
 faceNote(src?fileSize(bytesOf(src))+' · '+faceText.local:faceHelp)
}
function setPortrait(src){
 const id=editIndex+1;
 if(src)(draftMod.portraits??={})[id]=src;
 else if(draftMod.portraits){
  delete draftMod.portraits[id];
  if(!Object.keys(draftMod.portraits).length)delete draftMod.portraits
 }
 trimPortraitCache();drawDraftPortrait();
 $('modLevel').options[editIndex].textContent=stageLabel(editIndex,$('modName').value)
}
function stageLabel(i,name){return numberOf(i)+'  '+name+(draftMod.portraits?.[i+1]?'  ◆':'')}
function drawCrop(){
 if(!crop)return;
 const {image,work}=crop,zoom=+$('faceZoom').value/100;
 const scale=256/Math.min(image.width,image.height)*zoom;
 const w=image.width*scale,h=image.height*scale;
 crop.x=clamp(crop.x,-Math.abs(w-256)/2,Math.abs(w-256)/2);
 crop.y=clamp(crop.y,-Math.abs(h-256)/2,Math.abs(h-256)/2);
 const out=work.getContext('2d');out.clearRect(0,0,256,256);
 out.imageSmoothingQuality='high';out.drawImage(image,(256-w)/2+crop.x,(256-h)/2+crop.y,w,h);
 const g=faceCanvas.getContext('2d');
 g.clearRect(0,0,320,320);g.save();g.translate(160,160);g.scale(2.15,2.15);
 framedPortrait(g,work,crop.col);g.restore();
 $('facePercent').textContent=$('faceZoom').value+'%'
}
async function selectPortrait(file){
 if(!file||!workshop.open||faceEditor.open)return;
 if(file.size>8388608)return faceNote(faceText.size,true);
 const ticket=++fileGeneration,id=editIndex,live=()=>ticket===fileGeneration&&workshop.open&&id===editIndex;
 importing(true);faceNote(faceText.loading);
 let url;
 try{
  const [w,h,type]=portraitSize(new Uint8Array(await file.arrayBuffer()));
  if(!live())return;
  if(!type||!w||!h||file.type&&file.type!==type)throw Error();
  if(w*h>24000000||Math.max(w,h)>8192)return faceNote(faceText.dim,true);
  url=URL.createObjectURL(file);
  const original=await decodeArt(url);
  if(!live())return;
  const [x,y,sw,sh]=subjectBox(original);
  const scale=Math.min(1,1600/Math.max(sw,sh)),image=layer(Math.max(1,round(sw*scale)),Math.max(1,round(sh*scale)));
  const g=image.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(original,x,y,sw,sh,0,0,image.width,image.height);
  crop={image,work:layer(256,256),x:0,y:0,id,ticket,col:draftMod.bosses?.[id+1]?.color||originals.board[id].col};
  $('faceName').textContent=numberOf(id)+'  '+$('modName').value;
  $('faceError').textContent='';$('faceZoom').value=100;
  drawDraftPortrait();drawCrop();faceEditor.showModal();faceEditor.scrollTop=0
 }catch(e){if(live())faceNote(faceText.bad,true)}
 finally{if(url)URL.revokeObjectURL(url);if(live())importing(false)}
}
$('facePick').onclick=()=>$('faceFile').click();
$('faceFile').onchange=e=>{const file=e.target.files[0];e.target.value='';selectPortrait(file)};
$('faceReset').onclick=()=>setPortrait(null);
$('faceZoom').oninput=drawCrop;
$('faceCenter').onclick=()=>{crop.x=crop.y=0;$('faceZoom').value=100;drawCrop()};
faceCanvas.onpointerdown=e=>{
 if(!crop||!e.isPrimary)return;
 faceCanvas.setPointerCapture(e.pointerId);crop.drag={x:e.clientX,y:e.clientY}
};
faceCanvas.onpointermove=e=>{
 if(!crop?.drag||!faceCanvas.hasPointerCapture(e.pointerId))return;
 const scale=256*320/(126*2.15*faceCanvas.clientWidth);
 crop.x+=(e.clientX-crop.drag.x)*scale;crop.y+=(e.clientY-crop.drag.y)*scale;
 crop.drag={x:e.clientX,y:e.clientY};drawCrop()
};
faceCanvas.onlostpointercapture=()=>{if(crop)crop.drag=null};
faceCanvas.onkeydown=e=>{
 const step={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];
 if(!crop||!step)return;
 e.preventDefault();crop.x+=step[0];crop.y+=step[1];drawCrop()
};
function dismissPortrait(){
 crop=null;faceEditor.close();faceCanvas.getContext('2d').clearRect(0,0,320,320)
}
faceEditor.oncancel=e=>{e.preventDefault();dismissPortrait()};
$('faceCancel').onclick=dismissPortrait;
$('faceUse').onclick=async()=>{
 const item=crop;if(!item)return;
 $('faceUse').disabled=true;faceEditor.querySelector('section').inert=true;
 try{
  subjectBox(item.work);
  let src;
  for(const edge of [256,192,128,96]){
   const small=layer(edge,edge),g=small.getContext('2d');
   g.imageSmoothingQuality='high';g.drawImage(item.work,0,0,edge,edge);
   const png=small.toDataURL('image/png');
   src=bytesOf(png)<24000?png:small.toDataURL('image/webp',.91);
   if(bytesOf(src)<=60000)break
  }
  if(bytesOf(src)>60000)throw Error();
  const im=await decodeArt(src);
  if(crop!==item||editIndex!==item.id||item.ticket!==fileGeneration||!workshop.open)return;
  portraitCache.set(src,im);setPortrait(src);dismissPortrait()
 }catch(e){if(item===crop)$('faceError').textContent=faceText.empty}
 finally{$('faceUse').disabled=false;faceEditor.querySelector('section').inert=false}
};

const fieldKeys={modName:'name',modHP:'hp',modIntro:'intro',modHit:'hit',modOutro:'defeat'};
function message(text,error=false){
 $('modMessage').textContent=text;$('modMessage').classList.toggle('error',error)
}
const introHelp='Choose a stage to edit. Opt in to share its portrait and skill icon. Mod runs are unranked.';
weaponNames.forEach((name,i)=>$('gunSlot').add(new Option(name,i+1)));
// The same optional weapon field travels through the workshop, shelf and gallery.
function forgeOptions(id,list){
 $(id).replaceChildren(...Object.entries(list).map(([v,n])=>new Option(n,v)))
}
function traitMenu(id,slot,effect){
 const opt={'':'Standard'};
 for(const k of gunTraits)if(slot!==3||!['split','bounce'].includes(k))opt[k]=gunLabels[k];
 forgeOptions(id,opt);$(id).disabled=slot===5;$(id).value=effect||'';
 traitTip(id)
}
function traitTip(id){
 $(id==='gunEffect'?'traitHelp':'shareTraitHelp').textContent=gunTips[$(id).value]||''
}
$('shareEffect').onchange=()=>traitTip('shareEffect');
$('gunEffect').onchange=()=>{
 const patch={...draftMod.weapons?.[$('gunSlot').value]};
 const key=$('gunEffect').value;
 if(key)patch.effect=key;else delete patch.effect;
 setGun(patch);traitTip('gunEffect')
};
forgeOptions('waveEdit',{'':'Stage default',...patternNames});
forgeOptions('skillExtra',extraNames);
forgeOptions('dropPick',Object.fromEntries(dropTypes.map(k=>[k,itemDefs[k][0]+' '+itemDefs[k][1]])));
forgeOptions('dropPrice',priceLabels);
forgeOptions('ruleTwo',Object.fromEntries(policyIds.map(k=>[k,originals.rules[k].name])));
levels.forEach((l,i)=>$('bossMode').add(new Option(l.name,i)));
function forgePatch(){return (draftMod.bosses??={})[editIndex+1]??={}}
function showDrop(){
 const key=$('dropPick').value,item=draftMod.drops?.items.find(x=>x.kind===key);
 $('dropHint').textContent=itemDefs[key][2];
 $('dropName').value=item?.name||'';$('dropName').placeholder=itemDefs[key][1];
 $('dropTime').value=item?.seconds??5;$('durationLabel').hidden=!['rapid','power'].includes(key);
 $('dropPrice').value=item?.price||'free';$('dropEnable').value=item?'1':''
}
function forgeSummary(){
 const patch=draftMod.bosses?.[editIndex+1],skill=patch?.skill;
 const line=originals.rules[$('modPolicy').value].name;
 const extra=skill&&skill.extra!=='none'?' + '+extraNames[skill.extra]:'';
 $('buildInfo').textContent=(skill?skill.name+' · '+line+extra+' · '+skill.seconds+'s':line)+' → '+rules[$('ruleTwo').value].name+'  /  '+(patternNames[patch?.pattern]||'Stage default');
 $('forgeMessage').textContent='';
 const tags=$('poolTags');tags.replaceChildren();
 for(const item of draftMod.drops?.items||[]){
  const [icon,name]=itemDefs[item.kind],btn=document.createElement('button');
  btn.textContent=icon+' '+(item.name||name)+(item.price==='free'?'':' ⚠');
  btn.onclick=()=>{$('dropPick').value=item.kind;showDrop()};tags.append(btn)
 }
 if(!tags.children.length)tags.textContent='Drops off'
}
function renderBadge(){
 const src=draftMod.badges?.[editIndex+1];
 const im=$('badgePreview');
 im.hidden=$('badgeRemove').disabled=!src;
 if(src)im.src=src;else im.removeAttribute('src')
}
$('badgePick').onclick=()=>$('badgeFile').click();
$('badgeRemove').onclick=()=>{
 delete draftMod.badges[editIndex+1];
 if(!Object.keys(draftMod.badges).length)delete draftMod.badges;
 renderBadge()
};
$('badgeFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';
 if(!file||!workshop.open)return;
 const ticket=++fileGeneration,index=editIndex+1;
 let url;importing(true);
 try{
  if(file.size>8388608)throw Error();
  const [w,h,type]=portraitSize(new Uint8Array(await file.arrayBuffer()));
  if(!type||!w||!h||w*h>24000000||Math.max(w,h)>8192||file.type&&file.type!==type)throw Error();
  url=URL.createObjectURL(file);
  const im=await decodeArt(url),cv=layer(64,64),g=cv.getContext('2d');
  const scale=64/Math.max(im.width,im.height),sw=im.width*scale,sh=im.height*scale;
  g.imageSmoothingQuality='high';g.drawImage(im,(64-sw)/2,(64-sh)/2,sw,sh);
  if(ticket!==fileGeneration||!workshop.open)return;
  (draftMod.badges??={})[index]=cv.toDataURL('image/png');
  renderBadge();$('forgeMessage').textContent=''
 }catch{
  if(ticket===fileGeneration)$('forgeMessage').textContent='Choose a still PNG, JPG or WebP up to 8 MB.'
 }finally{
  if(url)URL.revokeObjectURL(url);
  if(ticket===fileGeneration)importing(false)
 }
};
function showDirector(data){
 voiceOptions();
 renderBadge();
 const patch=draftMod.bosses?.[editIndex+1],skill=patch?.skill;
 const seq=data.rotations[editIndex];
 $('waveEdit').value=patch?.pattern||'';
 $('ruleTwo').value=seq[1]||seq[0];
 $('skillName').value=skill?.name||'';$('skillTime').value=skill?.seconds??3;
 $('skillExtra').value=skill?.extra||'none';$('skillQuote').value=skill?.quote||'';
 $('skillEdit').open=!!skill;
 $('dropGap').value=draftMod.drops?.every??7;
 $('dropPick').value=draftMod.drops?.items[0]?.kind||'heart';
 showDrop();forgeSummary()
}
$('waveEdit').onchange=()=>{
 const p=forgePatch(),v=$('waveEdit').value;
 if(v)p.pattern=v;else delete p.pattern;
 forgeSummary()
};
$('ruleTwo').onchange=()=>{
 const p=forgePatch();p.policies=[$('modPolicy').value,$('ruleTwo').value,...(p.policies||originals.rotations[editIndex]).slice(2)];forgeSummary()
};

function setSkill(){
 const p=forgePatch(),name=$('skillName').value.trim(),quote=$('skillQuote').value.trim();
 if(!name)delete p.skill;
 else p.skill={name,extra:$('skillExtra').value,seconds:Number($('skillTime').value),...(quote?{quote}:{})};
 forgeSummary()
}
for(const id of ['skillName','skillTime','skillQuote','skillExtra'])$(id).oninput=setSkill;
$('skillName').addEventListener('change',voiceOptions);
$('dropPick').onchange=showDrop;
function writeDrop(){
 const kind=$('dropPick').value,items=draftMod.drops?.items||[],i=items.findIndex(x=>x.kind===kind);
 if($('dropEnable').value){
  const name=$('dropName').value.trim(),item={kind,price:$('dropPrice').value,...(name?{name}:{})};
  if(['rapid','power'].includes(kind))item.seconds=Number($('dropTime').value);
  items[i<0?items.length:i]=item
 }else if(i>=0)items.splice(i,1);
 if(items.length)draftMod.drops={every:Number($('dropGap').value),items};else delete draftMod.drops;
 forgeSummary()
}
for(const id of ['dropEnable','dropName','dropTime','dropPrice','dropGap'])$(id).oninput=writeDrop;
$('forgeDemo').onclick=()=>{
 const p=forgePatch();
 p.policies=['quota','reverse'];p.pattern='cross';
 p.skill={name:'Premium Service',seconds:3,extra:'drain',quote:'We spent your savings for you.'};
 draftMod.drops={every:6,items:[{kind:'rapid',name:'Free Trial',seconds:5,price:'pulse'},{kind:'shield',price:'free'},{kind:'heart',price:'free'}]};
 const slot=$('gunSlot').value==='5'?'1':$('gunSlot').value;
 $('gunSlot').value=slot;setGun({...draftMod.weapons?.[slot],effect:slot==='3'?'burn':'split'});
 renderDraft();$('dropEdit').open=true;
 $('forgeMessage').textContent='Preset loaded. Catch Free Trial for double fire rate at the cost of a 5s Pulse lock.'
};
function showGun(){
 const id=$('gunSlot').value,w=originals.weapons[id-1],patch=draftMod.weapons?.[id];
 traitMenu('gunEffect',+id,patch?.effect);
 $('gunName').value=patch?.name||'';$('gunName').placeholder=weaponNames[id-1];
 $('gunDamage').disabled=$('gunRate').disabled=!w;
 $('gunDamage').value=patch?.damage??w?.d??'';$('gunRate').value=patch?.interval??w?.rate??'';
 updateClipLabels()
}
function setGun(patch){
 const id=$('gunSlot').value;
 if(patch&&Object.keys(patch).length)(draftMod.weapons??={})[id]=patch;
 else if(draftMod.weapons){
  delete draftMod.weapons[id];if(!Object.keys(draftMod.weapons).length)delete draftMod.weapons
 }
 updateClipLabels()
}
$('gunOut').onclick=()=>{
 try{
  const id=$('gunSlot').value,patch=draftMod.weapons?.[id]||{};
  const pack=checkedPack({version:1,title:patch.name||weaponNames[id-1],weapons:{[id]:patch}});
  if($('exportClips').checked&&draftMod.clips?.[gunKey()])pack.clips={[gunKey()]:draftMod.clips[gunKey()]};
  downloadPack(pack,'gun-'+id+'-'+pack.title);
  if(pack.clips){message('Exported with selected audio.');return}
  message('One gun exported. Open it with Import JSON. Export images separately in Loadout.')
 }catch(e){message(e.message,true)}
};
$('gunSlot').onchange=showGun;
$('gunExample').onclick=()=>{
 const slot=Number($('gunSlot').value);
 setGun(weaponExample(slot).weapons[slot]);showGun();
 message(slot===5?'Splat has a fixed damage and charge cost. Only the name can change.':'One preset applied to the draft. Damage 1–100, interval 0.04–2 seconds.')
};
$('gunReset').onclick=()=>{
 if(draftMod.clips){delete draftMod.clips[gunKey()];if(!Object.keys(draftMod.clips).length)delete draftMod.clips}
 setGun(null);showGun();message(introHelp)};
for(const [field,key] of [['gunName','name'],['gunDamage','damage'],['gunRate','interval']]){
 $(field).oninput=()=>{
  const id=$('gunSlot').value,patch={...draftMod.weapons?.[id]};
  if(key==='name'){
   const name=$(field).value.trim();
   if(name)patch.name=name;else delete patch.name
  }else patch[key]=Number($(field).value);
  setGun(patch)
 }
}
function renderDraft(){
 showGun();
 const data=materialize(draftMod),b=data.board[editIndex];
 $('modLevel').replaceChildren(...data.board.map((item,i)=>new Option(stageLabel(i,item.name),i)));
 $('modLevel').value=String(editIndex);$('faceStage').textContent=numberOf(editIndex)+' / 12';
 $('modTitle').value=draftMod.title;$('modAuthor').value=draftMod.author||'';
 $('modName').value=b.name;$('modHP').value=b.hp;
 $('modIntro').value=b.quotes[0];$('modHit').value=b.quotes[1];$('modOutro').value=data.lastWords[editIndex];
 $('modPolicy').value=data.rotations[editIndex][0];
 showDirector(data);
 drawDraftPortrait();
 $('modFields').style.setProperty('--tint',b.col);
 previewText()
}
function previewText(){
 $('modCaption').textContent=$('modName').value+' · '+$('modHP').value+' HP';
 $('modPreview').textContent='“'+$('modIntro').value+'”'
}
for(const key of policyIds)$('modPolicy').add(new Option(rules[key].name,key));
for(const [el,key] of Object.entries(fieldKeys)){
 $(el).oninput=()=>{
  const patch=(draftMod.bosses??={})[editIndex+1]??={};
  patch[key]=key==='hp'?Number($(el).value):$(el).value;
  if(key==='name')$('modLevel').options[editIndex].textContent=stageLabel(editIndex,$(el).value);
  if(['intro','hit','defeat'].includes(key))$('modPreview').textContent='“'+$(el).value+'”';
  else previewText()
 }
}
$('modTitle').oninput=()=>{draftMod.title=$('modTitle').value};
$('modAuthor').oninput=()=>{
 const author=$('modAuthor').value.trim();if(author)draftMod.author=author;else delete draftMod.author
};
$('modPolicy').onchange=()=>{
 const patch=(draftMod.bosses??={})[editIndex+1]??={};
 const sequence=patch.policies||originals.rotations[editIndex];
 const next=$('modPolicy').value;
 patch.policies=[next,...sequence.slice(1).filter(id=>id!==next)];
 $('ruleTwo').value=patch.policies[1]||next;forgeSummary();
 message('Policy order · '+patch.policies.map(k=>rules[k].name).join(' → '))
};
$('modLevel').onchange=()=>{editIndex=Number($('modLevel').value);renderDraft();message(introHelp)};
function loadDraft(pack,info){
 $('exportClips').checked=false;
 ++fileGeneration;draftMod=copyData(pack);trimPortraitCache();editIndex=Number(Object.keys(pack.portraits||{})[0]||Object.keys(pack.bosses||{})[0]||1)-1;
 $('gunSlot').value=Object.keys(pack.weapons||{})[0]||'1';
 renderDraft();message(info)
}
function importing(busy){
 workshop.querySelector('.editBody').inert=busy;
 $('modApply').disabled=$('modReset').disabled=busy
}
function closeWorkshop(){fileGeneration++;importing(false);workshop.close();draftMod=null;trimPortraitCache();keys.clear()}
$('mods').onclick=()=>{
 forgeCredit=null;$('bossMode').value=difficulty;$('dropEdit').open=false;
 if(state!=='home')return;
 sessionOnly=false;$('modReset').textContent='Restore defaults';$('modApply').textContent='Apply mod';$('terms').open=false;
 loadDraft(activeMod||withWeaponNames({version:1,title:'My mod'},personalNames),introHelp);
 workshop.showModal();workshop.scrollTop=0
};
$('modCancel').onclick=$('modClose').onclick=closeWorkshop;
workshop.oncancel=e=>{e.preventDefault();closeWorkshop()};
$('modDemo').onclick=()=>loadDraft(demoPack,'Try stages 1 and 4 with the upgraded Twin gun.');
$('modImport').onclick=()=>$('modFile').click();
$('modFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 const ticket=++fileGeneration;importing(true);
 try{
  if(file.size>786432)throw Error('Mod exceeds 768 KiB.');
  const text=await file.text();
  if(!workshop.open||ticket!==fileGeneration)return;
  const raw=JSON.parse(text.replace(/^\uFEFF/,''));
  const {clips,...config}=raw;
  if(new Blob([JSON.stringify(config)]).size>131072||clips===undefined&&file.size>131072)throw Error('Configuration without audio is limited to 128 KiB.');
  const pack=checkedPack(config);
  if(clips!==undefined)pack.clips=checkClips(clips);
  importing(false);loadDraft(pack,'Draft loaded. Apply to play.')
 }catch(err){if(ticket===fileGeneration)message(err instanceof SyntaxError?'Invalid JSON. Draft unchanged.':err.message,true)}
 finally{if(ticket===fileGeneration)importing(false)}
};
function downloadPack(pack,title){
  const blob=new Blob([JSON.stringify({...pack,notice:licenseText},null,2)+'\n'],{type:'application/json'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='Atheripoc-'+title.replace(/[\\/:*?"|]/g,'_')+'.json';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),8000);
}
$('modExport').onclick=()=>{
 try{
  const pack=checkedPack(publicPack(draftMod));
  if($('exportClips').checked&&draftMod.clips)pack.clips=checkClips(draftMod.clips);
  downloadPack(pack,pack.title);
  if(pack.clips){message('Exported with selected audio.');return}
  message('Mod exported with its license. Portraits and weapon images stay local.')
 }catch(e){message(e.message,true)}
};
function commitMod(reset){
 try{
  installPack(reset?null:draftMod,!sessionOnly);closeWorkshop()
 }catch(e){
  if(e.message.includes('Cannot save')){
   sessionOnly=true;$('modApply').textContent='Use once';$('modReset').textContent='Reset once'
  }
  message(e.message,true)
 }
}
$('modApply').onclick=()=>commitMod(false);
$('modReset').onclick=()=>commitMod(true);

$('bossJump').onclick=()=>$('director').scrollIntoView({block:'start'});
$('gunJump').onclick=()=>$('gunEditor').scrollIntoView({block:'start'});

const clipPanel=$('clipPanel');
let clipEdit=null;
const gunKey=()=> 'gun'+$('gunSlot').value;
const voiceKey=()=> 'boss'+(editIndex+1)+'.'+$('voicePolicy').value;
const clipDuration=s=>Number((atob(s).length/8000).toFixed(2))+'s';
function clipLabel(id,name,s){
 $(id).textContent='♫ '+name+' · '+(s?clipDuration(s):'Add')
}
function voiceOptions(){
 const p=draftMod.bosses?.[editIndex+1],seq=p?.policies||originals.rotations[editIndex],el=$('voicePolicy');
 const ids=new Set([...seq,...policyIds.filter(id=>draftMod.clips?.['boss'+(editIndex+1)+'.'+id])]);
 el.replaceChildren(...Array.from(ids,id=>new Option((p?.skill&&id===seq[0]?p.skill.name:rules[id].name)+(draftMod.clips?.['boss'+(editIndex+1)+'.'+id]?' ♫':''),id)));
 updateClipLabels()
}
function updateClipLabels(){
 if(draftMod){
  clipLabel('gunClip','Fire sound',draftMod.clips?.[gunKey()]);
  clipLabel('bossClip','Boss voice',draftMod.clips?.[voiceKey()]);
  $('exportClipsRow').hidden=!draftMod.clips;
  if(!draftMod.clips)$('exportClips').checked=false;
  const present=draftMod.clips?.[gunKey()]||draftMod.weapons?.[$('gunSlot').value];
  $('gunReset').disabled=$('gunOut').disabled=!present
 }
 if(sharedDraft){
  clipLabel('kitClip','Fire sound',sharedDraft.sound);
  $('kitConsent').hidden=!sharedDraft.sound
 }
}
function editSound(kind){
 unlock();stopClip('preview');
 const key=kind==='kit'?'gun'+sharedDraft.slot:kind==='boss'?voiceKey():gunKey();
 const boss=kind==='boss',seconds=boss?4:1;
 const name=boss?$('voicePolicy').selectedOptions[0].textContent:weaponNames[+key.slice(3)-1];
 clipEdit={kind,key,seconds,value:kind==='kit'?sharedDraft.sound:draftMod.clips?.[key]};
 $('clipTitle').textContent=(boss?'Boss voice':'Fire sound')+' · '+name;
 $('clipHint').textContent='MP3, WAV, M4A, OGG or WebM up to 6 MB and 60 s. Skips leading silence and keeps up to '+seconds+' s.';
 $('clipMic').hidden=!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder;
 showTake();clipPanel.showModal();clipPanel.scrollTop=0
}
function showTake(info=''){
 const {busy,rec,value}=clipEdit,recording=rec?.state==='recording';
 $('clipPick').disabled=$('clipUse').disabled=!!busy;
 $('clipMic').disabled=!!busy&&!recording;
 $('clipMic').classList.toggle('recording',!!recording);
 $('clipMic').textContent=recording?'Stop recording':'Record';
 $('clipListen').disabled=$('clipClear').disabled=!!busy||!value;
 $('clipStatus').textContent=info||(value?clipDuration(value)+' · '+(atob(value).length/1024).toFixed(1)+' KiB · 16 kHz ADPCM':'No clip. Uses the built-in sound.');
 const g=$('clipWave').getContext('2d'),bytes=value?atob(value):'',{decode}=clipCodec();
 g.clearRect(0,0,800,112);g.fillStyle='#64f6df';
 for(let x=0,j=0;x<800;x+=5){
  let peak=0;
  for(;j<(x+5)*bytes.length/800;j++){
   const v=bytes.charCodeAt(j);peak=Math.max(peak,Math.abs(decode(v&15)),Math.abs(decode(v>>4)))
  }
  const h=1+Math.round(peak/640);g.fillRect(x,56-h,3,h*2)
 }
}
function releaseMic(job){
 clearTimeout(job.timer);
 if(job.rec?.state==='recording')job.rec.stop();
 job.stream?.getTracks().forEach(t=>t.stop())
}
function cancelTake(){
 const job=clipEdit;clipEdit=null;
 if(job)releaseMic(job);
 stopClip('preview');clipPanel.close()
}
$('clipClose').onclick=$('clipCancel').onclick=cancelTake;
clipPanel.oncancel=e=>{e.preventDefault();cancelTake()};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopTakes();if(clipEdit?.asking||clipEdit?.stream)cancelTake()}
});
async function loadTake(job,file,mic=false){
 if(job!==clipEdit)return;
 stopClip('preview');job.busy=true;showTake('Compressing on this device…');
 try{
  if(!file.size||file.size>6291456)throw Error('File is empty or larger than 6 MB.');
  if(!mic&&!/\.(wav|mp3|ogg|m4a|webm)$/i.test(file.name))throw Error('Cannot decode audio. Try MP3 or WAV.');
  const data=await file.arrayBuffer();
  if(job!==clipEdit)return;
  const ctx=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,16000);
  const decoded=await ctx.decodeAudioData(data);
  if(job!==clipEdit)return;
  if(decoded.duration>60||decoded.numberOfChannels>2)throw Error('Choose mono or stereo audio up to 60 seconds.');
  const pcm=decoded.getChannelData(0);
  if(decoded.numberOfChannels===2){
   const right=decoded.getChannelData(1);
   for(let j=0;j<pcm.length;j++)pcm[j]=(pcm[j]+right[j])*.5
  }
  job.value=packClip(pcm,job.seconds);
  job.busy=false;showTake()
 }catch(e){
  if(job!==clipEdit)return;
  job.busy=false;showTake(e.constructor===Error?e.message:'Cannot decode audio. Try MP3 or WAV.')
 }
}
$('clipPick').onclick=()=>$('clipFile').click();
$('clipFile').onchange=e=>{
 const file=e.target.files[0];e.target.value='';
 if(file&&clipEdit&&!clipEdit.busy)loadTake(clipEdit,file)
};
$('clipMic').onclick=async()=>{
 const job=clipEdit;
 if(job.busy){if(job.rec?.state==='recording')releaseMic(job);return}
 stopClip('preview');job.asking=job.busy=true;showTake('Allow microphone access or cancel and pick a file.');
 try{
  job.stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(job!==clipEdit){releaseMic(job);return}
  job.asking=false;
  const rec=job.rec=new MediaRecorder(job.stream),parts=[];
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  rec.onerror=()=>{job.failed=true;releaseMic(job)};
  rec.onstop=()=>{
   releaseMic(job);job.stream=job.rec=null;
   if(job!==clipEdit)return;
   if(!parts.length||job.failed){job.busy=job.failed=false;showTake('Cannot record. Check microphone access or choose a file.');return}
   loadTake(job,new Blob(parts,{type:rec.mimeType}),true)
  };
  rec.start();showTake('Recording. Stops at the time limit.');job.timer=setTimeout(()=>releaseMic(job),job.seconds*1000)
 }catch{
  releaseMic(job);job.stream=job.rec=null;job.asking=job.busy=false;if(job===clipEdit)showTake('Cannot record. Check microphone access or choose a file.')
 }
};
$('clipListen').onclick=()=>{
 unlock();showTake();
 if(!playClip(clipEdit.value,clipEdit.kind==='boss'?'danger':'shots',true))showTake('Unmute audio and turn up the matching volume.')
};
$('clipClear').onclick=()=>{stopClip('preview');clipEdit.value=null;showTake()};
$('clipUse').onclick=()=>{
 const {kind,key,value}=clipEdit;
 if(kind==='kit'){
  sharedDraft.sound=value;$('kitInclude').checked=false
 }else{
  const clips={...draftMod.clips};
  if(value)clips[key]=value;else delete clips[key];
  if(Object.keys(clips).length){
   try{draftMod.clips=checkClips(clips)}catch(e){showTake(e.message);return}
  }else delete draftMod.clips;
  $('exportClips').checked=false;
  if(kind==='boss'){voiceOptions();$('voicePolicy').value=key.split('.')[1]}
 }
 updateClipLabels();cancelTake()
};
$('gunClip').onclick=()=>editSound('gun');$('bossClip').onclick=()=>editSound('boss');
$('kitClip').onclick=()=>editSound('kit');$('voicePolicy').onchange=updateClipLabels;
$('ruleTwo').addEventListener('change',voiceOptions);
$('modPolicy').addEventListener('change',voiceOptions);


$('modLink').onclick=()=>{
 try{
  const pack=checkedPack(publicPack(draftMod));
  Object.assign(pack,bossArtOf(draftMod));
  if(draftMod.clips)pack.clips=checkClips(draftMod.clips);
  offerLink('mods',pack)
 }catch(e){message(e.message,true)}
};
$('gunLink').onclick=()=>{
 try{
  const slot=+$('gunSlot').value,i=slot-1,w=originals.weapons[i],patch=draftMod.weapons?.[slot]||{};
  const x={kind:'arcade-weapon',v:1,nick:'Player',slot,name:patch.name||weaponNames[i],ammo:null,icon:null};
  if(w){x.damage=patch.damage??w.d;x.interval=patch.interval??w.rate;if(patch.effect)x.effect=patch.effect}
  if(draftMod.clips?.[gunKey()])x.clips={[gunKey()]:draftMod.clips[gunKey()]};
  offerLink('weapons',checkWeapon(x))
 }catch(e){message(e.message,true)}
};
document.currentScript.dataset.ready='1';
