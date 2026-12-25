'use strict';
$('receipt').innerHTML="\n <header><h2 id=\"receiptTitle\">YOUR COPY　/　LEAK IT</h2><button data-back aria-label=\"Close\">×</button></header>\n <img id=\"receiptImg\" alt=\"Run report and friend duel QR\">\n <div class=\"row\"><button id=\"saveReceipt\" class=\"yellow\">Save PNG</button><button id=\"copyReceipt\">Copy duel link</button></div>\n <p id=\"receiptHint\" role=\"status\"></p><input id=\"receiptLink\" aria-label=\"Duel URL\" readonly hidden>\n";
$('copyReceipt').onclick=copyDuel;

function showReport(){
 const run=receiptData;
 if(!run)return;
 const png=printReport(run);
 $('receiptImg').src=png.toDataURL('image/png');
 $('receiptImg').alt=run.title+' · '+run.line+' '+run.tail+' · '+run.score;
 $('receiptLink').hidden=true;$('receiptLink').value=run.url;
 $('receiptHint').textContent='Hold to save. Scan for the original boss on this difficulty.';
 $('receipt').showModal();$('receipt').scrollTop=0
}
$('openReport').onclick=showReport;

$('saveReceipt').onclick=()=>{
 const a=document.createElement('a');a.download='Atheripoc-'+(receiptData.index+1)+'-'+receiptData.score+'.png';
 a.href=$('receiptImg').src;document.body.append(a);a.click();a.remove();
 $('receiptHint').textContent='No download? Press and hold the report to save it.'
};


// Pre-rendered QR matrices, 37 × 37, mode-major, 4-module quiet zone drawn below.
// Generated offline by tests/duel-qr.py. No requests to a QR service, even in the standalone build.
const duelCodes=[
 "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"
];
function printReport(run){
 const paper=document.createElement('canvas');paper.width=900;paper.height=1220;
 const pen=paper.getContext('2d'),ink='#191434',cream='#fff2d3',red='#c62d4e',mint='#73ffdf',violet='#473172';
 function boxAt(x,y,w,h,color){pen.fillStyle=color;pen.fillRect(x,y,w,h)}
 function type(value,x,y,size,color=ink,weight=800,align='left',width=746){
  pen.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",Arial,sans-serif';
  pen.fillStyle=color;pen.textAlign=align;pen.fillText(String(value),x,y,width)
 }
 function rule(y){for(let i=76;i<816;i+=26)boxAt(i,y,14,3,'#bd9a81')}
 function wrap(input,y,size){
  pen.font='700 '+size+'px "PingFang SC","Microsoft YaHei",Arial,sans-serif';
  let line='';
  for(const token of input.match(/[a-zA-Z0-9’']+|./gu)||[]){
   if(pen.measureText(line+token).width>724){type(line,88,y,size,ink,700);line='';y+=size+11}
   line+=token
  }
  type(line,88,y,size,ink,700);return y+size+11
 }
 boxAt(0,0,900,1220,ink);
 for(let i=0;i<900;i+=36)boxAt(i,0,18,9,i%72?mint:'#ff5983');
 type('INCIDENT REPORT',55,81,43,cream,900,'left',548);
 type('FIRE THE BOSS!',844,81,31,mint,950,'right',210);
 boxAt(42,121,816,1010,cream);
 for(let i=42;i<856;i+=24)boxAt(i,1129,12,9,cream);
 type(run.perks?run.kind:'TICKET   #000001    /    YOUR COPY',84,184,27,violet,800,'left',510);
 type(run.title,80,276,62,ink,1000,'left',506);
 type('CASE OFFICER   '+originals.board[run.index].name,85,343,32,violet,700,'left',510);
 pen.save();pen.translate(712,247);pen.scale(1.35,1.35);
 const prev=c;try{c=pen;portraitArt(run.index,.7,run.win,false,originals.board[run.index].col,null)}finally{c=prev;pen.restore()}
 rule(389);
 type('SCORE',85,447,31,violet);
 type(run.score.toLocaleString('en-US'),81,531,82,ink,950,'left',427);
 pen.save();pen.translate(663,479);pen.rotate(-.115);
 pen.strokeStyle=red;pen.lineWidth=6;pen.strokeRect(-142,-55,284,110);pen.lineWidth=2;pen.strokeRect(-132,-45,264,90);
 type(run.win?'RESOLVED?':'USER ERROR',0,20,55,red,950,'center',244);pen.restore();
 const labels=['DEFEATED','BANS','NERFS','SPLATS'];
 [run.cleared+'/'+(run.solo?1:12),run.bans,run.nerfs,run.hits].forEach((v,i)=>{
  const x=175+183*i;
  boxAt(x-86,579,172,122,'#f3dfb8');
  type(labels[i],x,622,24,violet,800,'center',158);type(v,x,679,46,ink,900,'center',158)
 });
 const size=30;
 let y=wrap(run.line,773,run.perks?26:size);if(run.tail)wrap(run.tail,y,run.perks?25:size);
 rule(878);
 type('YOUR TURN',84,957,43,ink,950,'left',470);
 type('ORIGINAL DUEL    /    '+levels[run.mode].name+'    /    '+numberOf(run.index),86,1015,27,violet,750,'left',480);
 type('SCAN TO TAKE THE CASE  →',86,1076,32,red,900,'left',474);
 const qr=atob(duelCodes[run.mode*12+run.index]);
 boxAt(597,884,225,225,'white');
 for(let i=0;i<1369;i++)if(qr.charCodeAt(i>>3)&(128>>(i%8)))boxAt(617+i%37*5,904+Math.floor(i/37)*5,5,5,'#07051a');
 type(run.kind+'   /   GRAZES '+run.grazes,54,1188,24,mint,800,'left',395);
 type('FICTIONAL GAME REPORT',844,1188,22,'#e3d8fb',700,'right',405);
 return paper
}

document.currentScript.dataset.ready='1';
