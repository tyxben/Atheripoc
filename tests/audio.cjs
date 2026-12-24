// Run after node cloudflare/build.mjs. Serve both builds on one intercepted origin.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const base='https://arcade.invalid',root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome')});
 try{
  const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
  await p.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(url.origin!==base||!['/','/en/'].includes(url.pathname)){errors.push(url.href);return r.abort()}
   return r.fulfill({path:path.join(root,'cloudflare/.build/public',url.pathname,'index.html')})
  });
  await p.goto(base+'/');
  assert.equal(await p.evaluate(()=>!!audio),false);
  await p.tap('#soundSettings');
  assert.equal(await p.inputValue('#soundTrack'),'off');
  assert.equal(await p.locator('#soundPads button').count(),16);
  await p.waitForFunction(()=>audio?.state==='running');
  assert.ok(await p.evaluate(()=>soundPanel.scrollWidth===soundPanel.clientWidth));
  await p.tap('[data-cue=gun0]');await p.selectOption('#soundChoice','silent');
  await p.tap('[data-cue=ban]');await p.selectOption('#soundChoice','food2');
  await p.locator('#mix-fx').press('Home');
  await p.selectOption('#soundTrack','neon');await p.waitForFunction(()=>beatIndex>2);
  await p.tap('#toggleAudio');await p.waitForFunction(()=>master.gain.value<.001);
  await p.tap('#soundPanel [data-back]');
  await p.tap('#language');await p.waitForURL(base+'/en/');
  assert.equal(await p.getAttribute('#sound','aria-pressed'),'true');
  await p.tap('#sound');await p.tap('#soundSettings');
  assert.equal(await p.inputValue('#mix-fx'),'0');
  assert.equal(await p.inputValue('#soundTrack'),'neon');
  assert.equal(await p.inputValue('#soundChoice'),'silent');
  await p.tap('[data-cue=ban]');
  assert.equal(await p.inputValue('#soundChoice'),'food2');
  await p.tap('#resetAudio');
  assert.deepEqual(await p.evaluate(()=>[mix,overrides]),[await p.evaluate(()=>mixDefaults),{}]);
  await p.selectOption('#soundTrack','rush');await p.tap('#soundPanel [data-back]');
  await p.waitForFunction(()=>beatAt===0);
  await p.tap('#play');await p.tap('#fireAppeal');await p.waitForFunction(()=>state==='live'&&beatAt>0);
  assert.equal(await p.isVisible('#soundSettings'),false);
  await p.tap('#pause');await p.waitForFunction(()=>state==='paused'&&beatAt===0);
  await p.tap('#soundSettings');await p.tap('[data-cue=gun1]');await p.selectOption('#soundChoice','food1');
  await p.tap('#soundPanel [data-back]');
  assert.equal(await p.evaluate(()=>state),'paused');
  await p.tap('#again');await p.waitForFunction(()=>state==='live'&&beatAt>0);
  // Verify combat event wiring without waiting for a particular encounter.
  const events=await p.evaluate(()=>{
   const orig=cue,seen=[];cue=(id,...args)=>{seen.push(id);orig(id,...args)};
   for(const k of [0,1,3]){setWeapon(k);fire()}
   for(let i=1;i<=3;i++){switchAmmo(i);foodImpact(20,20,roundArt(0))}
   for(const k of ['ban','lite','quota']){pending=k;beginPolicy();stopPolicy()}
   cue=orig;return seen
  });
  assert.deepEqual(events,['gun0','gun1','gun3','food1','food2','food3','ban','lite','quota']);
  // Render every pad to a real waveform. Check silence after applying an override.
  await p.addInitScript(()=>{
   if(location.pathname==='/en/'){window.AudioContext=window.webkitAudioContext=undefined;return}
   window.AudioContext=class extends OfflineAudioContext{
    constructor(){super(1,22050*18,22050)}
    resume(){return Promise.resolve()}
   }
  });
  await p.goto(base+'/');await p.tap('#soundSettings');
  const peaks=await p.evaluate(async()=>{
   Object.assign(mix,mixDefaults);for(const k in overrides)delete overrides[k];syncMix();
   const names=Object.keys(soundBank);
   [...names,'silent'].forEach((k,i)=>audio.suspend(i+.02).then(()=>{
    if(k==='silent'){overrides.gun0='silent';cue('gun0',true)}
    else cue(k,true);
    OfflineAudioContext.prototype.resume.call(audio)
   }));
   const pcm=(await audio.startRendering()).getChannelData(0);
   return [...names,'silent'].map((k,i)=>pcm.subarray(i*22050,(i+1)*22050).reduce((max,x)=>Math.max(max,Math.abs(x)),0))
  });
  assert.equal(peaks.pop(),0);assert.ok(peaks.every(v=>v>.002&&v<1),String(peaks));
  // Audio must never be required to play.
  await p.goto(base+'/en/');await p.tap('#play');
  await p.waitForFunction(()=>!audio&&state==='live'&&shots.length>0);
  assert.deepEqual(errors,[]);
  console.log('PASS 16 rendered cues, mute, routing, music, combat, pause, bilingual persistence, no audio API, zero network calls')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
