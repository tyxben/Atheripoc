// Browser acceptance tests. Never use a production API or storage profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const file=path.resolve(__dirname,'../cloudflare/.build/public/index.html');
const base='https://arcade.invalid/';
(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome')});
 try{
  const p=await b.newPage({hasTouch:true}),errors=[],calls=[];
  let outage=false,limit=false;
  p.setDefaultTimeout(4500);
  p.on('pageerror',error=>errors.push(error.message));
  await p.route('**/*',r=>{
   const u=new URL(r.request().url()),key=u.pathname.slice(5);
   if(/^\/(?:en\/)?parts\/[a-z]+-[0-9a-f]{16}\.js$/.test(u.pathname))return r.fulfill({path:path.join(path.dirname(file),u.pathname)});
   if(u.href===base)return r.fulfill({path:file});
   calls.push(u.pathname);
   if(outage)return r.fulfill({status:429,contentType:'text/html',body:'quota exhausted'});
   if(limit&&key==='start')return r.fulfill({status:503,json:{error:'closed'},headers:{'X-Arcade-Budget':'closed'}});
   return r.fulfill({json:({info:{open:true,low:true},start:{ticket:'test'},cards:[],weapons:[],scores:{mine:null,rows:[]}})[key]||{}})
  });
  await p.goto(base);await p.click('#sound');
  const sw=p.locator('#rankSwitch');
  assert.equal(await sw.getAttribute('aria-checked'),'false');
  for(const [width,height] of [[1366,768],[320,568],[390,844],[412,915],[568,320],[844,390],[768,1024],[1024,768],[600,600]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(70);
   const clear=await p.evaluate(()=>['play','rankSwitch','topBtn','arenaBtn','levelBtn','rideBtn','sourceLink','language'].filter(id=>{
    const el=document.getElementById(id),r=el.getBoundingClientRect();
    return r.left<0||r.right>innerWidth||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   }));
   assert.deepEqual(clear,[],width+' unreadable controls '+clear);
   assert.ok(await p.evaluate(()=>{
    const controls=['topBtn','play','rankSwitch'].map(id=>document.getElementById(id));
    const [board,play,ranked]=controls.map(el=>el.getBoundingClientRect());
    return board.right<=play.left&&play.right<=ranked.left&&board.top===play.top&&play.top===ranked.top&&
     controls.every(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1)
   }),width+' global leaderboard, play and ranked must fit in order');
   if(process.env.SHOTS&&[1366,390,568,320].includes(width))await p.screenshot({path:path.join(process.env.SHOTS,(await p.getAttribute('html','lang'))+width+'.png')})
  }
  await p.tap('#play');
  if(await p.isVisible('#dispatch')){await p.tap('#appeal');await p.tap('#fireAppeal')}
  await p.waitForFunction(()=>state==='live'&&shots.length);
  await p.evaluate(()=>{finish(false);$('again').click();finish(false)});
  assert.deepEqual(calls,[]);assert.ok(await p.isDisabled('#postScore'));
  await p.click('#exit');await sw.tap();assert.equal(await sw.getAttribute('aria-checked'),'true');
  await p.click('#play');await p.evaluate(()=>flightTicket);
  assert.deepEqual(calls,['/api/start']);
  await p.evaluate(()=>finish(false));await p.click('#rankBtn');
  await p.waitForFunction(()=>accepting&&!$('postScore').disabled&&$('ranks').childElementCount);
  assert.equal(await p.getAttribute('#online','data-level'),'warn');
  assert.equal(calls.includes('/api/cards'),false);
  await p.click('#leaderboard header button');await p.click('#exit');
  await p.reload();assert.equal(await sw.getAttribute('aria-checked'),'false');
  limit=true;await sw.press('Space');await p.click('#play');
  await p.waitForFunction(()=>state==='live'&&shots.length&&ranked.getAttribute('aria-checked')==='false');
  await p.evaluate(()=>finish(false));assert.ok(await p.isDisabled('#postScore'));
  await p.click('#exit');outage=true;await p.reload();await p.click('#topBtn');
  await p.waitForFunction(()=>$('online').dataset.level==='closed');
  await p.click('#leaderboard header button');calls.length=0;
  await p.click('#play');await p.waitForFunction(()=>state==='live'&&shots.length);
  assert.deepEqual(calls,[]);assert.deepEqual(errors,[]);
  console.log('PASS nine layouts, default-off, zero API calls on load/start/retry, opt-in, quota warnings, 503 and 429 fallback')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
