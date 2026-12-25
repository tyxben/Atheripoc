import {writeFileSync,mkdirSync} from 'node:fs';
const output=new URL('./dist/',import.meta.url);
mkdirSync(new URL('en/',output),{recursive:true});
for(const en of [false,true]){
 const lang=en?'en/':'',title=en?'Fire the Boss':'A 畜';
 const opening=en?'Connecting to the game…':'正在连接游戏…';
 const mirror=en?'Opening the backup · Local saves only':'正在切换备用站 · 进度仅保存在本地';
 const online=en?'This link requires the main site.':'此链接需要主站，请稍后重试';
 const main='https://play.coordbound.com/'+lang;
 const standby='https://tyxben.github.io/Atheripoc/'+lang;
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
