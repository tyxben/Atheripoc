// Run after cloudflare/build.mjs. No real service or user profile is touched.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),en=fs.existsSync(path.join(root,'index.html'));
const built=path.join(root,'cloudflare/.build');
const url='https://play.coordbound.com/'+(en?'en/':'');
(async()=>{
 const {checkCard,checkWeapon}=await import(pathToFileURL(path.join(built,'validation.mjs')));
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome')});
 const errors=[],calls=[];
 async function open(width,height,href=url){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:width<800});
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
  await p.route('**/*',r=>{
   const part=r.request().url().slice(url.length);
   if(/^parts\/[a-z]+-[a-f0-9]{16}\.js$/.test(part))return r.fulfill({path:path.join(built,'public',part)});
   if(r.request().url().split('#')[0]===url)return r.fulfill({contentType:'text/html',body:fs.readFileSync(path.join(built,'public/index.html'))});
   calls.push(r.request().method()+' '+r.request().url());
   return r.fulfill({status:503,headers:{'X-Arcade-Budget':'closed'},json:{error:'closed'}})
  });
  await p.goto(href);return p
 }
 try{
  const p=await open(390,844);
  await p.click('#sound');await p.click('#rankSwitch');await p.click('#mods');await p.selectOption('#modLevel','3');
  await p.fill('#modAuthor','Hidden');await p.fill('#modName','Ada');await p.fill('#modHP','2100');
  await p.click('#bossJump');await p.click('#forgeDemo');
  await p.selectOption('#bossMode','1');await p.selectOption('#waveEdit','rain');
  await p.fill('#skillName','Loan');await p.fill('#skillTime','2.5');await p.selectOption('#skillExtra','drain');
  const icon=await p.evaluate(()=>{const canvas=layer(200,100),g=canvas.getContext('2d');g.fillRect(0,0,200,100);return canvas.toDataURL().split(',')[1]});
  await p.setInputFiles('#badgeFile',{name:'skill.png',mimeType:'image/png',buffer:Buffer.from(icon,'base64')});
  await p.waitForFunction(()=>$('badgePreview').naturalWidth===64,undefined,{polling:40});
  await p.selectOption('#dropPick','power');await p.fill('#dropName','Double');await p.selectOption('#dropEnable','1');
  await p.selectOption('#dropPrice','fuel');await p.fill('#dropTime','3');
  await p.click('#gunJump');await p.selectOption('#gunSlot','2');await p.selectOption('#gunEffect','bounce');
  await p.click('#sendBoss');const link=await p.inputValue('#bossURL');
  assert.ok(link.startsWith(url+'#boss=')&&link.length<3600);
  const card=await p.evaluate(()=>bossPreview);
  checkCard(structuredClone(card));assert.equal(card.pack.author,undefined);assert.equal(card.pack.portraits,undefined);assert.equal(card.pack.badges,undefined);
  assert.equal(card.pack.bosses[4].skill.name,'Loan');assert.equal(card.pack.bosses[4].skill.seconds,2.5);
  assert.equal(card.pack.drops.items.at(-1).price,'fuel');assert.equal(card.pack.weapons[2].effect,'bounce');
  for(const modify of [x=>x.drops.every=0,x=>x.drops.items.push(x.drops.items[0]),x=>x.drops.items[0].price='bad',x=>x.bosses[4].pattern='invalid',x=>x.bosses[4].skill.seconds=90,x=>x.bosses[4].skill.quote='<b>',x=>x.bosses[4].skill.extra='bad',x=>x.weapons[3]={effect:'split'},x=>x.weapons[1].effect='code']){
   const bad=structuredClone(card);modify(bad.pack);assert.throws(()=>checkCard(bad))
  }
  const kit={kind:'arcade-weapon',v:1,name:'Dash',nick:'Ada',slot:1,damage:12,interval:.12,effect:'split',ammo:null,icon:null};
  checkWeapon(kit);assert.throws(()=>checkWeapon({...kit,effect:'other'}));
  await p.click('#leaveBoss');await p.click('#testBoss');
  assert.ok(await p.evaluate(()=>visiting&&activeMod&&phase===3&&difficulty===1&&!flightTicket&&!goldLeft));
  await p.evaluate(()=>{
   const ok=(condition,msg)=>{if(!condition)throw Error(msg)};
   gap=cd=spawn=100;fuel=300;nextPolicy=0;update(.01);tickPolicy(1.2);
   ok(policy==='quota'&&remaining===2.5&&fuel===210,'skill');hud();
   ok(!$('skillBadge').hidden&&!Atheripoc.current().badges,'icon not private');
   ok($('policyHint').innerText.includes('Loan'),'policy banner');
   stopPolicy();nextPolicy=100;gap=0;update(.01);ok(foes.length>1&&foes.every(b=>b.dx===0),'rain pattern');
   for(const pattern of ['fan','cross','spiral','rain']){foes=[];patternWave(pattern,100,0);ok(foes.length>=4,'missing wave')}
   foes=[];supply.next=0;update(.01);ok(supply.loot,'drop');
   supply.loot.x=player.x;supply.loot.y=player.y;supply.loot.item=activeMod.drops.items.at(-1);
   update(.01);ok(!supply.loot&&supply.power===3&&fuel===110,'pickup');
   const hp=boss.hp;gunImpact(boss,{x:boss.x,i:0});ok(hp-boss.hp===10,'double damage');
   pickup({kind:'shield',price:'free'});hurt=0;const l=lives;hurtMe();ok(lives===l&&!supply.shield,'shield');
   hurt=0;hurtMe();pickup({kind:'heart',price:'free'});ok(lives===l,'heal');
   pickup({kind:'charge',price:'free'});ok(fuel===500,'charge');
   pending='ban';beginPolicy();pickup({kind:'appeal',price:'free'});ok(!policy&&nextPolicy>=4,'appeal');
   pickup({kind:'rapid',price:'pulse',seconds:4});cd=0;fire();ok(emp>=5&&cd===weapons[wp].rate/2,'speed');
   const frozen=supply.rapid;pause();pause();ok(supply.rapid===frozen,'pause');
   init(practice);ok(!supply.power&&!supply.shield&&!supply.loot,'retry leak');
   shots=[];arm(0);fire();specialShot(shots[0],.15);ok(shots.length===3&&shots[2].mult===.7,'split');
   shots=[];gunImpact(boss,{i:1,x:boss.x});ok(shots.length===1&&shots[0].echo>0,'rebound');
   specialShot(shots[0],.18);ok(shots[0].dy<0,'rebound aim');
   const patch=activeMod.weapons[1];patch.effect='burn';gunImpact(boss,{i:0,x:boss.x});
   const scorched=boss.hp;for(let i=0;i<4;i++)tickBurn(boss,.5);ok(scorched>boss.hp&&!boss.burn,'burn');
   const d={x:boss.x,y:boss.y,hp:60},other={...d};drones=[d,other];patch.effect='blast';gunImpact(d,{i:0,x:d.x});
   ok(d.hp<55&&other.hp<60,'blast');
   patch.effect='pierce';const start=boss.hp;gunImpact(d,{i:0,x:d.x});ok(boss.hp<start,'pierce')
  });
  await p.click('#pause');await p.click('#exit');
  assert.equal(await p.inputValue('#skillName'),'Loan');assert.equal(await p.inputValue('#gunEffect'),'bounce');
  assert.ok(await p.evaluate(()=>!visiting&&!activeMod&&!supply&&difficulty===0&&!localStorage.getItem(modKey)));
  const guest=await open(1280,800,link);await guest.click('#acceptBoss');
  assert.ok(await guest.evaluate(()=>phase===3&&visiting&&difficulty===1&&activeMod.bosses[4].skill.name==='Loan'));
  await guest.evaluate(()=>{finish(true);if(runTicket||goldUnlocked||best)throw Error('rank leak')});
  await guest.click('#inviteFriend');assert.equal(await guest.inputValue('#bossURL'),link);assert.match(await guest.innerText('#bossRecord'),/1\/1/);
  await guest.click('#leaveBoss');await guest.click('#exit');await guest.reload();await guest.click('#forkBoss');
  assert.equal(await guest.inputValue('#modName'),'Ada');assert.equal(await guest.inputValue('#bossMode'),'1');
  assert.equal(await guest.inputValue('#waveEdit'),'rain');assert.equal(await guest.inputValue('#skillTime'),'2.5');
  await guest.click('#modApply');await guest.reload();await guest.click('#leaveBoss');
  assert.ok(await guest.evaluate(()=>activeMod.bosses[4].skill.name==='Loan'&&activeMod.drops.items.length===4));
  const bad=await open(320,568,url+'#boss=broken');await bad.waitForSelector('#bossInvite');
  assert.ok(await bad.isHidden('#acceptBoss'));assert.deepEqual(calls,[],'no API for links, play, stats or forking');
  await p.click('#submitBoss');await p.waitForSelector('#arena[open]');assert.equal(await p.inputValue('#packSource'),'design');
  assert.ok(await p.evaluate(()=>makeCard().pack.drops.items.length===4));
  await p.waitForFunction(()=>!infoPending,undefined,{polling:40});
  assert.ok(await p.isDisabled('#postCard'));assert.ok(!calls.some(x=>x.startsWith('POST')));
  await p.click('#tryCard');assert.ok(await p.evaluate(()=>state==='live'&&phase===3&&!workshop.open));
  await p.click('#pause');await p.click('#exit');await p.waitForSelector('#workshop');
  assert.deepEqual(errors,[]);console.log('Forge, five weapon effects, drops, Boss links, ranking isolation, validation and read-only fallback PASS')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
