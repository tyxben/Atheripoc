// Local browser test only. All requests, including score submissions, are intercepted.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||(require('node:fs').existsSync(chromium.executablePath())?'chromium':'chrome')});
 try{
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:568}});
 p.setDefaultTimeout(5500);
 const calls=[],errors=[];
 let used=0,accept=false,reset=Date.now()+86400000;
 p.on('pageerror',e=>errors.push(e.message));
 p.on('dialog',d=>accept?d.accept():d.dismiss());
 await p.route('**/*',r=>{
  const req=r.request(),u=new URL(req.url()),k=u.pathname.slice(5);
  if(/^\/(?:en\/)?parts\/[a-z]+-[0-9a-f]{16}\.js$/.test(u.pathname))return r.fulfill({path:path.join(__dirname,'../cloudflare/.build/public',u.pathname)});
  if(!u.pathname.startsWith('/api/'))return r.fulfill({path:path.resolve(__dirname,'../cloudflare/.build/public/index.html')});
  calls.push(k);
  if(k==='scores'&&req.method()==='POST'){used++;return r.fulfill({status:201,json:{status:'ok'}})}
  return r.fulfill({json:({info:{open:true},start:{ticket:'test'},me:{nick:'Pilot',today:used?'ok':'',used,reset},scores:{mine:null,rows:[]},cards:[]})[k]||{}})
 });
 const base='https://example.invalid/';
 await p.goto(base+'#rank');
 await p.waitForFunction(()=>leaderboard.open&&me.nick&&accepting);
 assert.ok(!calls.includes('cards'));assert.ok(!await p.isVisible('#arena'));
 assert.equal(await p.getAttribute('#rankLanguage','href'),(await p.getAttribute('#language','href'))+'#rank');
 for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]){
  await p.setViewportSize({width,height});
  assert.ok(await p.evaluate(()=>leaderboard.scrollWidth<=leaderboard.clientWidth+1&&$('rank').scrollWidth<=$('rank').clientWidth+1));
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,(await p.getAttribute('html','lang'))+width+'rank.png')})
 }
 await p.click('#leaderboard [data-back]');await p.click('#arenaBtn');
 assert.ok(!await p.isVisible('#rank'));assert.equal(await p.locator('#arena [data-page=rank]').count(),0);
 await p.click('#arena header button');await p.click('#sound');
 for(let i=0;i<2;i++){
  await p.click('#rankSwitch');await p.click('#play');
  if(await p.isVisible('#dispatch')){await p.click('#appeal');await p.click('#fireAppeal')}
  await p.waitForFunction(()=>state==='live'&&flightTicket!==null&&shots.length>0);
  await p.evaluate(()=>finish(false));await p.click('#rankBtn');
  await p.waitForSelector('#postScore:enabled');accept=false;await p.click('#postScore');assert.equal(used,i);
  accept=true;await p.click('#postScore');await p.waitForFunction(n=>me.used===n&&scoreSent,i+1);
  assert.ok(await p.isDisabled('#postScore'));assert.equal(used,i+1);
  assert.match(await p.textContent('#allowance'),new RegExp(String(1-i)));
  await p.click('#leaderboard [data-back]');await p.click('#exit');
 }
 await p.click('#rankSwitch');await p.waitForSelector('#leaderboard[open]');
 assert.equal(calls.filter(k=>k==='start').length,2);
 await p.click('#leaderboard [data-back]');await p.evaluate(()=>me.reset=Date.now()-1);await p.click('#rankSwitch');
 assert.equal(await p.getAttribute('#rankSwitch','aria-checked'),'true');
 assert.deepEqual(errors,[]);console.log('PASS standalone board, language links, cancellation, 2 submitted scores, lock, reset')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
