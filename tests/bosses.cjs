// Isolate the new attacks so a hit can be attributed to the intended wave.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(require('node:path').resolve(__dirname,'../向大力奥开炮·高管连战.html')).href;
(async()=>{
 const channel=process.env.CHROME_CHANNEL||(fs.existsSync(chromium.executablePath())?'chromium':'chrome');
 const browser=await chromium.launch({channel,headless:true});
 try{
  for(const [width,height] of [[1366,768],[320,568],[844,390]]){
   const p=await browser.newPage({viewport:{width,height},offline:true});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
   await p.goto(url);await p.click('#sound');
   await p.evaluate(()=>{
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    const step=n=>{for(let j=0;j<n;j++)update(1/90)};
    function setup(i,mode){
     home();setLevel(mode);init(i);drones=[];hurt=0;
     nextPolicy=gap=spawn=cd=50;boss.hp=maxHp*.4
    }
    // Isolate one contact at a time. Neither aim assist nor the rush bot reliably samples edges.
    for(const [mode,radius] of [4,4.5,5].entries()){
     for(const r of [3,4,5,6]){
      setup(0,mode);boss.hp=maxHp;
      const hp=lives;
      attack(player.x+r+radius,player.y,0,0,r);step(1);
      check(lives===hp&&grazes===1,'tangent should graze');
      step(1);check(grazes===1,'duplicate graze');
      attack(player.x-r-radius+.25,player.y,0,0,r);step(1);
      check(lives===hp-1&&hurt===1.95,'inside hit radius');
      attack(player.x,player.y,0,0,r);step(1);
      check(lives===hp-1,'hit protection')
     }
     for(const [offset,remaining,hit] of [[0,.6,false],[13.75,.4,true],[-14,.4,false],[14,.4,false],[16,.4,false],[0,.005,false]]){
      setup(0,mode);boss.hp=maxHp;
      const hp=lives;laserX=player.x+offset;laser=remaining;step(1);
      check(lives===hp-Number(hit),'laser boundary '+offset+' at '+remaining)
     }
     setup(0,mode);boss.hp=maxHp;
     const hp=lives;
     for(const offset of [-10,10])foes.push({x:player.x+offset,y:player.y,dx:0,dy:0,r:5,counter:true});
     step(1);check(lives===hp-1,'gap between adjacent lock shots')
    }
    // Sample actual starts, firing intervals, policy resets and post-volley cooldowns.
    for(let mode=0;mode<3;mode++){
     home();setLevel(mode);init();
     check(lives===[6,5,4][mode],'wrong initial hearts');
     lives-=2;stage(1);check(lives===levels[mode].hearts-1,'recovery after a clear');
     let previous;
     for(let i=0;i<12;i++){
      home();setLevel(mode);init(i);
      const row={hp:maxHp,total:maxHp+drones.reduce((n,d)=>n+d.hp,0),
       opening:gap,policy:nextPolicy,baseSpeed:pacing[i].speed*levels[mode].speed};
      cd=spawn=50;gap=0;step(1);row.interval=gap;
      const scale=mode===2 ? (i===10 ? .96 : i===11 ? .88 : 1) : 1;
      check(Math.abs(gap-(1.55-.048*i)*levels[mode].gap*scale)<1e-9,'unexpected wave interval '+mode+'/'+i);
      check(pacing[i].patternSpeed>0&&foes.every(f=>Number.isFinite(f.x+f.y)),'invalid pattern speed');
      check(foes.length>0,'missing attack '+i);
      pending=rotations[i][0];beginPolicy();remaining=.001;tickPolicy(.01);row.rest=nextPolicy;
      setup(i,mode);step(1);row.warning=volley.lead;
      goal=volley.wall?volley.center:volley.center-54;
      for(let n=0;n<220&&volley;n++)step(1);
      check(!volley&&counterClock>0,'counter failed to clear '+i);
      row.recovery=counterClock;
      if(previous){
       for(const field of ['hp','total','baseSpeed'])check(row[field]>previous[field],field+' did not rise at stage '+(i+1));
       for(const field of ['opening','interval','policy','rest','warning','recovery'])check(row[field]<previous[field],field+' did not shorten at stage '+(i+1))
      }
      previous=row
     }
     for(let i=0;i<12;i++){
      setup(i,mode);
      const limit=[50,60,65][mode]+(i>=10?10:0);
      boss.hp=maxHp*(limit+1)/100;step(1);check(!volley,'early rage');
      boss.hp=maxHp*limit/100;step(1);
      check(volley&&$('fill').classList.contains('rage'),'missed rage '+i+' '+limit);
      const {center,wall}=volley;
      check(wall===(i>=4&&i%2===0),'wrong opening');
      const before=lives;step(24);
      check(!foes.length&&volley.center===center,'no warning');
      goal=wall?center:center-54;for(let j=0;j<185&&volley;j++)step(1);
      check(lives===before&&!volley,'failed to dodge '+i);draw()
     }
     for(const i of [0,4]){
      setup(i,mode);const before=lives;step(210);
      check(lives===before-1,'stationary ship escaped');
      setup(i,mode);step(1);useEMP();check(!volley&&emp>0,'Pulse telegraph');
      setup(i,mode);step(1);fuel=500;launch();check(!volley&&flight>0,'Splat telegraph')
     }
    }
    for(const [index,id,seconds] of [[1,'quota',3.6],[2,'ban',2.1],[3,'lite',3.6],[7,'ban',2.3],[5,'reverse',2.6],[10,'zone',3],[11,'ban',3],[11,'lite',5],[11,'zone',3.6],[11,'quota',5],[11,'reverse',3.1]]){
     setup(index,0);pending=id;beginPolicy();
     check(remaining===seconds,'incorrect lock duration');
     tickPolicy(seconds-.01);check(policy===id,'early unlock');tickPolicy(.02);
     check(!policy&&nextPolicy===pacing[index].policyBreak,'late unlock')
    }
    home();installPack({version:1,title:'Test',duration:{ban:4.5}},false);
    setup(11,0);pending='ban';beginPolicy();check(remaining===4.5,'ignored custom policy duration');
    home();installPack(null,false);
    for(const start of [19,W-19,W/2]){
     setup(10,0);player.x=goal=start;nextPolicy=.1;step(1);
     const gapX=volley.center;
     check(gapX>=W*.25&&gapX<=W*.75,'inaccessible lane');
     goal=gapX;step(160);check(policy==='zone'&&lives===6,'zone collision')
    }
    setup(8,2);pending='delay';beginPolicy();step(1);
    check(volley.lead>=1,'latency compensation');
    goal=volley.center;step(160);check(lives===4,'late move');
    setup(7,1);pending='ban';beginPolicy();step(1);useEMP();
    check(!emp&&volley,'ban bypass');goal=player.x+54;step(170);check(lives===5,'ban dodge');
    setup(10,2);spawn=0;step(1);check(laser>0&&!volley,'laser priority');
    goal=laserX+55;step(151);check(laser<=0&&volley,'missing follow-up');
    spawn=0;step(80);check(laser<=0&&volley.fired,'laser blocks gap');
    useEMP();check(!foes.length&&!volley,'Pulse live barrage');
    setup(11,0);step(5);const frozen=volley.left;
    boss.hp=.18*maxHp;step(10);check(onAir&&volley.left===frozen,'live mic freeze');
    advanceAir();advanceAir();step(16);
    check(lastStand()&&foes.filter(b=>b.r===5).length===3,'missing final salvo');
    step(210);check(volley?.wall,'founder must alternate');
    stage(0);check(!volley&&!counterIndex&&!foes.length,'state leaked');
    setup(4,1);step(20);check(volley,'resize setup')
   });
   await p.setViewportSize({width:height,height:width});
   await p.waitForFunction(()=>!volley,undefined,{polling:50,timeout:2500});
   assert.ok(await p.evaluate(()=>{for(let i=0;i<26;i++)update(1/90);return volley?.wall&&volley.center<W}));
   assert.deepEqual(errors,[]);await p.close();console.log(width,'stage ramp, rage, dodge, policy, laser, finale, rotation PASS')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
