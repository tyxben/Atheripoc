// Build with node cloudflare/build.mjs. Local fixtures only, including all submissions.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'../cloudflare/.build/public');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
 try{
  for(const lang of ['zh','en']){
   const p=await browser.newPage({hasTouch:true});
   const api=[],errors=[];
   p.setDefaultTimeout(6000);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('dialog',d=>d.accept());
   let used=0,fail=false;
   await p.route('**/*',r=>{
    const req=r.request(),url=new URL(req.url()),file=url.pathname;
    if(!file.startsWith('/api/'))return r.fulfill({path:path.join(root,file,file.endsWith('/')?'index.html':'')});
    const key=file.slice(5);api.push(key);
    if(key==='start'&&fail)return r.fulfill({status:503,json:{error:'closed'}});
    if(key==='scores'&&req.method()==='POST')return r.fulfill({status:201,json:{used:++used,status:'ok'}});
    return r.fulfill({json:({info:{open:true},me:{nick:'Pilot',used,reset:Date.now()+3600000},scores:{rows:[],mine:null},start:{ticket:'test'}})[key]||{}})
   });
   const url='https://example.invalid/'+(lang==='en'?'en/':'');
   await p.goto(url);
   const text=()=>p.innerText('#tipText');
   const first=await text();
   assert.match(first,/冲榜模式|Turn on Ranked/);
   for(const [width,height] of [[1366,768],[320,568],[390,844],[412,915],[568,320],[844,390],[768,1024],[1024,768],[600,600]]){
    await p.setViewportSize({width,height});
    const issues=await p.evaluate(()=>{
     const bad=[];
     for(let i=0;i<8;i++){
      const el=$('homeTip'),r=el.getBoundingClientRect();
      if(r.left<0||r.right>innerWidth||r.bottom>=$('play').getBoundingClientRect().top||
         !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||el.scrollWidth>el.clientWidth+1)bad.push(el.textContent);
      el.click()
     }
     return bad
    });
    assert.deepEqual(issues,[],lang+width)
   }
   await p.tap('#homeTip');assert.match(await text(),/名次|global/);
   await p.press('#homeTip','Space');assert.match(await text(),/自动开火|automatically/);
   await p.hover('#arenaBtn');assert.match(await text(),/共创|Hub/);
   await p.focus('#mods');assert.match(await text(),/工坊|Mod Lab/);
   await p.setViewportSize({width:390,height:844});
   const play=async()=>{
    await p.tap('#play');
    if(await p.isVisible('#dispatch')){await p.tap('#appeal');await p.tap('#fireAppeal')}
    await p.waitForFunction(()=>state==='live'&&shots.length);
    await p.evaluate(async()=>{await flightTicket;finish(false)})
   };
   await play();
   assert.match(await p.innerText('#endRankTip'),/本局没开冲榜|Unranked/);
   assert.deepEqual(api,[]);
   await p.tap('#exit');await p.tap('#rankSwitch');
   assert.match(await text(),/冲榜已开启|Ranked on/);
   await play();
   assert.match(await p.innerText('#endRankTip'),/重开|Playing again/);
   assert.deepEqual(api,['start']);
   await p.tap('#rankBtn');await p.waitForFunction(()=>me.nick&&accepting);
   assert.match(await p.innerText('#rankHelp'),/用本局冲榜|Submit this run/);
   await p.tap('#postScore');await p.waitForFunction(()=>scoreSent);
   await p.tap('#leaderboard [data-back]');
   assert.match(await p.innerText('#endRankTip'),/已提交|submitted/);
   assert.match(await p.innerText('#rankBtn'),/看榜|Ranks/);
   fail=true;await p.tap('#exit');await p.tap('#rankSwitch');await play();
   assert.equal(await p.innerText('#endRankTip'),await p.evaluate(()=>offlineNotice));
   assert.deepEqual(errors,[]);
   console.log(lang,'PASS nine layouts, touch, keyboard, hover, unranked, ranked, submitted, unavailable');
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
