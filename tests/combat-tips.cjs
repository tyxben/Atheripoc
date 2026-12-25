// Run after node cloudflare/build.mjs. All pages use local build artifacts only.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
const root=path.resolve(__dirname,'../cloudflare/.build/public');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
 try{
 for(const lang of ['zh','en'])for(const touch of [false,true]){
  const p=await browser.newPage({hasTouch:touch,viewport:touch?{width:390,height:844}:{width:1280,height:800}});
  p.setDefaultTimeout(5000);
  const errors=[],calls=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
  await p.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.pathname.includes('/api/')){calls.push(u.pathname);return r.abort()}
   return r.fulfill({path:path.join(root,u.pathname,u.pathname.endsWith('/')?'index.html':'')})
  });
  await p.goto('https://example.invalid/'+(lang==='zh'?'':'en/'));
  await p.click('#sound');await p.click('#play');await p.click('#appeal');await p.click('#fireAppeal');
  const lesson=()=>p.locator('#talk .lesson').innerText();
  assert.match(await lesson(),touch?/香蕉|banana/:/1–4.*5–7.*Q/);
  if(touch){await p.tap('#load .weapon:nth-child(2)');await p.tap('[data-ammo="1"]')}
  else{await p.keyboard.press('2');await p.keyboard.press('q')}
  assert(await p.evaluate(()=>wp===1&&ammoChoice===1));
  await p.evaluate(()=>{age=1.2;banner=.9;hitReply=true;respondToHits();hud()});
  assert.match(await p.innerText('#talk'),/霰弹|Spread/);
  await p.evaluate(()=>{stage(1);hud()});
  assert.match(await lesson(),touch?/原配|Default/:/5.*6.*7.*0/);
  await p.evaluate(()=>{stage(2);fuel=500;hud()});
  assert.match(await lesson(),/100/);
  assert.match(await p.innerText('#dunk'),touch?/点我砸|Tap!/:/按[\s\S]*E|Click or[\s\S]*E/);
  if(touch)await p.tap('#dunk');else await p.keyboard.press('e');
  assert(await p.evaluate(()=>dunks===1&&flight>0&&fuel===0));
  await p.evaluate(()=>{home();init();fuel=500;goldLeft=true;hud()});
  assert.equal(await p.locator('.lesson').count(),0);
  for(const [width,height] of touch?[[320,568],[390,844],[768,1024],[568,320],[844,390]]:[[1280,800],[1024,768],[600,600]]){
   await p.setViewportSize({width,height});
   const problems=await p.evaluate(()=>{
    const problems=[];
    const missed=msg=>problems.push([msg,innerWidth,innerHeight]);
    const overlap=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;
    const box=id=>$(id).getBoundingClientRect();
    stopPolicy();hud();
    if($('dunk').scrollWidth>$('dunk').clientWidth+2)missed('ready overflow');
    const effects=Object.keys(rules);
    if(effects.length!==10||effects.some(k=>!policyTips[k]))missed('missing advice');
    for(const key of effects){
     stopPolicy();pending=key;remaining=leadTime;hud();
     for(let i=0;i<2;i++){
      if(i){beginPolicy();hud()}
      const rect=box('policyNotice');
      if(!$('policyHint').textContent.includes(policyTips[key][i]))missed(key+' advice');
      if(!$('talk').hidden||!$('playHint').hidden)missed(key+' competing tip');
      if(rect.bottom>innerHeight*.4||['dunk','goldBomb','combatDock'].some(id=>overlap(rect,box(id))))missed(key+' overlap');
      if($('dunk').disabled!==restricted())missed(key+' lock');
      const label=$('policyHint').textContent;hud();
      if(label!==$('policyHint').textContent)missed('unstable text')
     }
    }
    stopPolicy();hud();return problems
   });
   assert.deepEqual(problems,[])
  }
  await p.evaluate(()=>{enterVariant('rogue');variant.perks.push('local');pending='ban';remaining=1;hud()});
  assert.match(await p.innerText('#policyHint'),/已有反制|Counter ready/);
  await p.evaluate(()=>{enterVariant('review',-1,{action:0});pending='ban';remaining=1;hud()});
  assert.match(await p.innerText('#policyHint'),/命中 3 次|3 hits/);
  assert.deepEqual(calls,[]);assert.deepEqual(errors,[]);
  console.log(lang,touch?'touch':'keyboard','PASS controls, once-only tips, charge, ten warnings and effects, perks, no API');
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
