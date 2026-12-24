// Build both languages with node cloudflare/build.mjs first. No live requests or scores.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base='https://arcade.invalid';
const rows=[{place:1,nick:'月球车',stage:12,score:8080,win:true},{place:2,nick:'Juno',stage:8,score:4040}];
(async()=>{
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome')});
 try{
  const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true});
  p.setDefaultTimeout(5000);
  const errors=[],calls=[],scores=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.origin!==base||r.request().method()!=='GET'){errors.push(u.href);return r.abort()}
   if(['/', '/en/'].includes(u.pathname))return r.fulfill({path:path.join(__dirname,'../cloudflare/.build/public',u.pathname,'index.html')});
   calls.push(u.pathname);
   if(u.pathname==='/api/scores')scores.push(u.search);
   const json={'/api/info':{open:true},'/api/me':{used:0},'/api/scores':{rows,mine:null}}[u.pathname];
   if(!json)errors.push(u.href);
   return r.fulfill({json:json||{}})
  });
  await p.goto(base+'/#rank=week.solo.9');
  assert.ok(!await p.isVisible('#leaderboard'));
  assert.deepEqual(calls,[]);
  await p.goto(base+'/');
  await p.getByRole('button',{name:'全球排行榜',exact:true}).tap();
  await p.waitForSelector('#ranks strong');
  assert.deepEqual(scores,['?period=day&mode=0&kind=rush']);
  await p.selectOption('#rankKind','solo');
  await p.selectOption('#rankMode','1');
  await p.tap('[data-period="week"]');
  for(const [i,prefix] of ['/','/en/','/'].entries()){
   if(i)await Promise.all([p.waitForURL(base+prefix+'#rank=week.solo.1'),p.tap('#rankLanguage')]);
   await p.waitForSelector('#ranks strong');
   assert.equal(await p.textContent('#boardTitle'),prefix==='/'?'🏆 全球排行榜':'🏆 Global Leaderboard');
   assert.equal(await p.inputValue('#rankKind'),'solo');
   assert.equal(await p.inputValue('#rankMode'),'1');
   assert.equal(await p.getAttribute('[data-period="week"]','aria-pressed'),'true');
   assert.equal(scores.at(-1),'?period=week&mode=1&kind=solo');
   assert.match(await p.innerText('#ranks'),/月球车[\s\S]*Juno/);
   assert.deepEqual((await p.locator('#ranks strong').allTextContents()).map(x=>x.replace(/\D/g,'')),['8080','4040'])
  }
  assert.equal(scores.length,6);
  await p.tap('#leaderboard [data-back]');
  await p.waitForURL(base+'/');
  assert.equal(await p.getAttribute('#rankSwitch','aria-checked'),'false');
  assert.deepEqual(errors,[]);
  console.log('PASS global leaderboard, shared scores and filters across languages, no writes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
