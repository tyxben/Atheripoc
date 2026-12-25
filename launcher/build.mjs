import {writeFileSync,mkdirSync,readFileSync,copyFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildStages} from '../cloudflare/stages.mjs';

const entry='https://atheripoc.netlify.app/';
function replaceOnce(text,key,value){
 if(text.split(key).length!==2)throw Error('Expected a single '+key);
 return text.replace(key,()=>value)
}

const output=new URL('./dist/',import.meta.url);
mkdirSync(new URL('en/',output),{recursive:true});
for(const en of [false,true]){
 const lang=en?'en/':'',title=en?'Fire the Boss':'A 畜';
 const opening=en?'Connecting to the game…':'正在连接游戏…';
 const mirror=en?'Opening the backup · Local saves only':'正在切换备用站 · 进度仅保存在本地';
 const online=en?'This link requires the main site.':'此链接需要主站，请稍后重试';
 const main='https://play.coordbound.com/'+lang;
 const standby='/local/'+lang;
 buildBackup(en,lang,main);
 writeFileSync(new URL(lang+'index.html',output),`<!doctype html><html lang="${en?'en':'zh-CN'}"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src https://play.coordbound.com; base-uri 'none'">
<link rel="icon" href="data:,"><title>${title}</title>
<style>*{box-sizing:border-box}body{background:#080822;color:#dfdcff;margin:0;display:grid;min-height:100vh;min-height:100dvh;place-items:center;text-align:center;font:600 15px system-ui}b{font:900 24px monospace;letter-spacing:3px;color:#ffdf51}p{margin:18px auto;padding-top:16px;border-top:3px solid #94ffdf}a{color:#94ffdf;padding:12px;display:inline-block}</style>
<main><b>ATHERIPOC</b><p role="status">${opening}</p><a rel="noreferrer" href="${main}">${en?'Open main site':'打开主站'}</a></main>
<script>
(function(){
 var main='${main}',mirror='${standby}',hash=location.hash,done=false;
 var link=document.querySelector('a'),status=document.querySelector('p');
 var local=/^#(forge(-demo)?|daily=\\d{4}-\\d\\d-\\d\\d|duel=[0-2]\\.(?:[1-9]|1[0-2])|(?:boss|play)=[\\w-]{1,3500})$/.test(hash);
 var remote=/^#(arena|armory|rank(=(day|week|all)\\.(rush|solo|infinite|mod|remix)\\.[0-2])?|gift=[a-f0-9]{32})$/.test(hash);
 var dest=main+((local||remote)?hash:'');
 link.href=dest;
 function stop(){done=true;clearTimeout(timer);if(controller)controller.abort()}
 function choose(ok){
  if(done)return;
  stop();
  if(ok){location.replace(dest);return}
  if(remote){status.textContent='${online}';return}
  status.textContent='${mirror}';
  location.replace(mirror+(local?hash:''))
 }
 var controller=window.AbortController?new AbortController():null;
 var timer=setTimeout(function(){choose(false)},4500);
 link.onclick=stop;
 if(!window.fetch){choose(false);return}
 var options={credentials:'omit',cache:'no-store',redirect:'error'};
 if(controller)options.signal=controller.signal;
 fetch('https://play.coordbound.com/entry-check.txt',options)
  .then(function(r){return r.status===200?r.text():''})
  .then(function(text){choose(text==='atheripoc-v1')},function(){choose(false)})
})();
</script></html>`)
}
copyFileSync(new URL('../LICENSE',import.meta.url),new URL('local/LICENSE',output));

// Build from the same sources as the main game. Keep all online features off
// and only allow the game's own lazy scripts, even on a managed static host.
function buildBackup(en,lang,main){
 const dir=new URL('local/'+lang,output);
 const file=new URL('index.html',dir);
 const source=readFileSync(new URL(en?'../en/index.html':'../向大力奥开炮·高管连战.html',import.meta.url),'utf8');
 const game=replaceOnce(source,"const deskURL='"+main+"'","const deskURL='"+entry+lang+"'");
 buildStages(game,fileURLToPath(dir),en?'en':'zh');
 let html=readFileSync(file,'utf8');
 const policy=`default-src 'none'; script-src 'unsafe-inline' ${entry}local/${lang}parts/; style-src 'unsafe-inline'; img-src 'self' data: blob:; media-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'`;
 html=replaceOnce(html,'<meta name="arcade-service" content="v1">',
  `<meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">`);
 html=replaceOnce(html,'href="https://play.coordbound.com/'+(en?'':'en/')+'"','href="'+(en?'../':'./en/')+'"');
 const label=en?'Local saves · Main site for ranked play ↗':'备用站 · 进度仅存本地 · 前往主站冲榜 ↗';
 html=replaceOnce(html,'<div id="launch">',`<style>
 #launch #play{grid-column:1/-1;width:65%;justify-self:center}
 #mirrorNote{pointer-events:auto;z-index:2;position:absolute;bottom:calc(100% + 9px);color:#94ffdf;left:50%;transform:translateX(-50%);white-space:nowrap;font:700 clamp(11px,3.2vw,15px)/1.45 system-ui;text-decoration:none;padding:3px 8px;background:#101637;border:1px solid #667db0;border-radius:5px}
 </style><div id="launch"><a id="mirrorNote" rel="noopener noreferrer" target="_blank" href="${main}">${label}</a>`);
 writeFileSync(file,html)
}
