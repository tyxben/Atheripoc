'use strict';
$('receipt').innerHTML="\n <header><h2 id=\"receiptTitle\">工单副本　/　仅供外传</h2><button data-back aria-label=\"关闭\">×</button></header>\n <img id=\"receiptImg\" alt=\"本局战报与原版单挑二维码\">\n <div class=\"row\"><button id=\"saveReceipt\" class=\"yellow\">保存战报</button><button id=\"copyReceipt\">复制挑战链接</button></div>\n <p id=\"receiptHint\" role=\"status\"></p><input id=\"receiptLink\" aria-label=\"挑战链接\" readonly hidden>\n";
$('copyReceipt').onclick=copyDuel;

function showReport(){
 const run=receiptData;
 if(!run)return;
 const png=printReport(run);
 $('receiptImg').src=png.toDataURL('image/png');
 $('receiptImg').alt=run.title+' · '+run.line+' '+run.tail+' · '+run.score;
 $('receiptLink').hidden=true;$('receiptLink').value=run.url;
 $('receiptHint').textContent='长按可存图。扫码单挑同难度的原版高管。';
 $('receipt').showModal();$('receipt').scrollTop=0
}
$('openReport').onclick=showReport;

$('saveReceipt').onclick=()=>{
 const a=document.createElement('a');a.download='Atheripoc-'+(receiptData.index+1)+'-'+receiptData.score+'.png';
 a.href=$('receiptImg').src;document.body.append(a);a.click();a.remove();
 $('receiptHint').textContent='如果浏览器没有下载，请长按战报保存图片。'
};


// Pre-rendered QR matrices, 37 × 37, mode-major, 4-module quiet zone drawn below.
// Generated offline by tests/duel-qr.py. No requests to a QR service, even in the standalone build.
const duelCodes=[
 "/r7yq/wSgGCQbp+fSLt1hjLV26441a7Ba991B/qqqq/gE31UAIvnI//LqFTiPJnnshVJijyJOOAxH/hlxi0w3GV6PL3PuxxxufcX7JhF90gDt1Ompk1qsKDPugsrbebJcCxIQrzO2YMkd86SzVQ0Y4sz+uxMlOI8A4CyFUhi4MkwzLZ7WP2AfzCUR/pMn6owRnG7H7qOmE/10TOVuy6PTPyVBNs6dS/poOGRgA==",
 "/r7yq/wTsGCQbp6fSLt1VzLV26yw1a7BYx91B/qqqq/gE01UAIvnI//L6HTiPIvvMhVJkjyJOOAxf/hl5mgw3GV4HL3PvwxxufcW7JhF8woDt1OGvk1qsKDHugsiIYbJcCxNQrzOX+Mkd86QzVQ0Y5sz+uxOlOI8AYmiFUhyoIkwzbK7WP2AbzCUR/oMn6owRXG7H7qemE/10zOVuy6GzPyVBJ86dS/rYOGRgA==",
 "/n3u2/wTmIMQbqgnqrt1b/XF26rxEq7BRBFNB/qqqq/gF3ElAL4wP4vgZGwBsovoCvbHGslOJJopbj957t++5IfMvzP3SJttyDBHK4Q0NIQ7VN2muHWJPyB2fRdQe1cObCzjzIQsaWCqTz8n0SXzE0wviy+CrAGyIZea9sd6HQ4suuqqn/mASL6sZ/ivEarQUG3LGLrJhD+11St2NS6gdB8bBGL9aV/tUSaNgA==",
 "/vryq/wToGCQbo4fSLt1lzLV262g1a7Bb991B/qqqq/gE31UAIvmI//P6lTiPIjvMhVJgjiJOOh5P/hl5Ckw3GV6XL3PvS5xufcX7JhF8wgDt1OWtk1qsSgLugsiYWbJcB7ZQrzOHeMkd86zzVQ0Y5sz+uxMlOI8AJk6FUh6YIkwzT4bWP2AczCUR/pMn6owRHG7H7qOmE/10ROVuy6XTPyVBN86dS/pAOGRgA==",
 "/v7yq/wRsGCQbpafSLt13jLV26+Q1a7Ba191B/qqqq/gEF1UAIv2I//P6HTiPKvmMhVIEryJOOV9X/hl1H0w3GX+HL3Puz5xufc37JhF9wgDt1OVvk1qsbDLugsnJ8bJcCaUQrzOG4Mkd86DzVQ0Yosz+uwOlOI8A4k6FUhqrMkwzXp7WP2AdzCUR/oMn6owRnG7H7qemE/10TOVuy6fzPyVBFM6dS/rQOGRgA==",
 "/jnu2/wSuIMQbrmnqrt1fvXF26lpEq7BQBFNB/qqqq/gF3ElAL4xP4vkJmwBsprgivbHEs1OJJJhTj95zNu+5IfM3zP3TqltyDBHK4Q0MMQ7VN2WqHWJPqiyfRdZd9cObB5yzIQsrQCqTz8G0SXzE1wviy+CrAGyIo4S9sdinU4su2LKn/mARL6sZ/ivEarQUm3LGLrJhD+11Qt2NS64dB8bBGb9aV/t8SaNgA==",
 "/vryq/wSkGCQbo8fSLt1RjLV268o1a7BZx91B/qqqq/gE01UAIvmI//PqnTiPJrnshVJmjiJOOh5X/hlxGww3GV4fL3PuT5xufcW7JhF90oDt1O2rk1qsSgDugsrLQbJcB7cQrzOm4Mkd86xzVQ0Y4sz+uxOlOI8ApAqFUhqIMkwzDrbWP2AYzCUR/oMn6owR3G7H7qemE/10xOVuy6ezPyVBJs6dS/rwOGRgA==",
 "/v7yq/wTgGCQbo+fSLt1kjLV268A1a7Ba191B/qqqq/gEU1UAIvnI//PqlTiPInuMhVIGvSJOOjzf/hlxPgw3GV4fL3PvR9xufc37JhF9woDt1O0p01qsbiHugsq50bJcBaBQrzOHaMkd8qCzVQ0Y4sz+uwMtuI8AoEyFUh66IkwzXKbWP2AazCUR/pMn6owRHG7H7qemE/10TOVuy6PzPyVBJs6dS/vgOGRgA==",
 "/vryq/wRkGCQbpcfSLt12zLV260w1a7Bb991B/qqqq/gEm1UAIv3I//PqHTiPKrnMhVJinCJOOX3H/hl9Kww3GX8PL3Puw9xufcX7JhF8woDt1O3r01qsSBHugsvoebJcC7MQrzOG8Mkd8qyzVQ0Ypsz+uxOtuI8AZEyFUhqJMkwzTb7WP2AbzCUR/oMn6owRnG7H7qOmE/10ROVuy6HTPyVBBc6dS/twOGRgA==",
 "/rdYA/wRTKxQbpC5Lrt1vBD1263ska7BZGxFB/qqqq/gHOGYAIvriVfLbwG3U6i8VHMwM5u6Cye4BulhoixS/GzNQyRXxgeNdTT3UzLq6QKW4jyNrysMyHK0iTjrpJ/YdHryIJzGfFS977MgMZj3v3qZVfYMcbdTCY/UczBJM/oDPyhmSfmAfkK0T/sDBipQSs13HLq/Mu/t0yTAuC6espyNBGSJWe/ok/B1gA==",
 "/nREc/wTVE/Qbq4BzLt1CNfl26gtVq7BT+J9B/qqqq/gGs3pAL48lSPk4RlU3buz7JC+o+p9F1lkty59ql7cxI57gKpvMYGRBPOHhC6bLoyOAbKuuZPvR/qFTiSQNG4faECcrqQkzNcz10SmLekwzq2FJDWCaVTdKYjskL9Jxj0fSfL3jv2ATMyMb/mAiCqwXNEHG7roLp+t1TwjNi6oin8DBB0ORZ/sQjdpgA==",
 "/rdYA/wRfKxQbog5Lrt14BD1263Uka7BZGxFB/qqqq/gHPGYAIv6iVfPbyG3U5q81HMxI5e6Cy/0xulhmiFS/GyJIyRXxCWNdTTXQzLq6QC24jyttysMyPq4iTjrZn/YdFo7IJzGPFS977EiMZj3n2qZVfZOcbdTCo5UczBR9/oDP+6mSfmAc0K0T/tDBipQSM13HLqvMu/t0STAuC6WopyNBGSJWe/oc/B1gA==",
 "/vryq/wTkGCQbo6fSLt1SzLV26+A1a7BZx91B/qqqq/gE11UAIvmI//PqlTiPJjvshVJinTJOOE1H/hl3i0w3GU+fL3Pvx9xufc3/JhF90gDt1OUr01qsTiHugsiK+bJcDbNQrzO28Mkd86BzVQ0Q5sz+uwOtOI8ApiyFUh6pMkwzbAbWP2AfjCUR/psn6owRHG7H7qOmE/10TOVuy6GTPyVBFc6dS/roOGRgA==",
 "/vryq/wSoGCQbo+fSLt1mjLV260I1a7Bb991B/qqqq/gE21UAIvmI//P6nTiPIrnMhVJknTJOOE1f/hl/mgw3GU8XL3Puw9xufc2/JhF8woDt1O0t01qsTiPugsrZ4bJcDbIQrzOXaMkd86DzVQ0Q4sz+uwMtOI8AJGiFUhq5IkwzLTbWP2AbjCUR/osn6owR3G7H7qemE/10zOVuy6PzPyVBBM6dS/pYOGRgA==",
 "/v7yq/wQsGCQbpcfSLt10zLV26841a7Ba191B/qqqq/gEE1UAIv2I//P6FTiPKnuMhVIAvDJOOwxH/hlzjww3GW4HL3PvR9xufcW/JhF9woDt1O3v01qsaBPugsuISbJcA6FQrzOW8Mkd86zzVQ0Qpsz+uxOtOI8A4GiFUh6KMkwzPC7WP2AajCUR/psn6owRXG7H7qOmE/10xOVuy6HTPyVBJ86dS/rIOGRgA==",
 "/r7yq/wSsGCQbp8fSLt1WjLV26wY1a7BYx91B/qqqq/gE11UAIvnI//L6FTiPInnMhVJgnDJOOl9P/hl/Ckw3GU+HL3PuS1xufc3/JhF8wgDt1Okv01qsLBDugsrJ2bJcARcQrzOH6Mkd86gzVQ0Q4sz+uwOtOI8AYE6FUhiJIkwzDh7WP2AcjCUR/psn6owRnG7H7qOmE/10ROVuy6eTPyVBFM6dS/rAOGRgA==",
 "/rryq/wQoGCQboefSLt1EzLV264o1a7BZ591B/qqqq/gEH1UAIv3I//L6nTiPKruMhVIEvTJOOR5X/hlzH0w3GW6XL3Pvz1xufcX/JhF9wgDt1Ont01qsCiDugsuYcbJcDwRQrzOGcMkd86QzVQ0Qpsz+uxMtOI8ApE6FUhy6MkwzHwbWP2AdjCUR/osn6owRHG7H7qemE/10TOVuy6WzPyVBN86dS/pQOGRgA==",
 "/rryq/wRkGCQboafSLt1wjLV26yg1a7Bb191B/qqqq/gEE1UAIv3I//LqlTiPLjmshVICvTJOOR5P/hl7Dgw3GW4fL3Puy1xufcW/JhF80oDt1OHr01qsCiLugsnLabJcDwUQrzOn6Mkd86SzVQ0Qosz+uxOtOI8AJgqFUhiqIkwzXjbWP2AZjCUR/psn6owR3G7H7qOmE/10zOVuy6fTPyVBJs6dS/rgOGRgA==",
 "/r7yq/wTgGCQbp4fSLt1izLV266Q1a7Ba991B/qqqq/gE21UAIvnI//LqHTiPJvvshVJmnDJOOl9X/hl3Gww3GU8PL3PvT1xufc2/JhF90oDt1OEp01qsLBLugsiawbJcARZQrzOmcMkd86izVQ0Q5sz+uwMtOI8A4gqFUhyZMkwzTy7WP2AYjCUR/osn6owRXG7H7qemE/10xOVuy6XzPyVBBc6dS/pwOGRgA==",
 "/n3u2/wQqIMQbrCnqrt1LvXF26rJEq7BRBFNB/qqqq/gFnElAL4hP4vgJmwBsqvoCvbHAs0OJJ7rDj955Bu+5IcM3zP3SJttyDBmO4Q0NIQ7VN2loHWJPzi+fRdUvTcObDTnzIQsLwCqTzsW0SXzMlwviy/ArgGyIJcK9sd63U4su2iKn/mASb6sZ/iPEarQUW3LGLrZhD+11wt2NS6o9B8bBGb9aV/p8SaNgA==",
 "/nnu2/wSuIMQbqgnqrt1Z/XF26j5Eq7BQJFNB/qqqq/gFVElAL4xP4vgJEwBsojhCvbGkkkOJJPvbj951E++5IeInzP3TottyDBGO4Q0MIQ7VN2mqHWJP6B+fRdR+5cObAyqzIQsKWCqTzsm0SXzM0wviy+CrgGyI4cK9sdqEQ4suyzqn/mATb6sZ/jPEarQU23LGLrJhD+11yt2NS6gdB8bBOr9aV/rsSaNgA==",
 "/vNYA/wQXKxQboG5Lrt1cRD126xUka7BaKxFB/qqqq/gHMGYAIvqiVfPbQG3U6m0VHMwM9P6Cya8BulhuixS/GyJAyRXwgSNdTTXQzLq6QKW4jy/pisMyer8iTji4p/YdGB3IJzGfhS977MzMZj3n2qZVfZOUbdTCJfUczBRd/oDPi4GSfmAf0K0T/sjBipQSM13HLq/Mu/t0yTAuC6XspyNBOiJWe/qk/B1gA==",
 "/vdYA/wQfKxQbpE5Lrt1tBD1263kka7BYKxFB/qqqq/gHfGYAIv6iVfLbSG3U5m11HMxu9P6Cy98xulhir1S/GwPIyRXxAWNdTTWUzLq7QK24jy/vqsMyXq8iTjubh/YdGL6IJzG/nS977UyMZj3n3qZVfZOcbdTC57UczBJ8/oDP+jmSfmAbkK0T/tDBipQSc13HLqvMu/t0wTAuC6PspyNBODJWe/qM/B1gA==",
 "/vNYA/wQbKxQbpk5Lrt1LRD126xska7BaKxFB/qqqq/gHNGYAIv7iVfLbSG3U5u01HMxI9/6Cy7wxulhgiFS/GzNYyRXwCaNdTT3UzLq6QC24jyfvisMyWLwiTjiIH/YdEC+IJzGPhS977ExMZj3v3qZVfYMUbdTC5ZUczBJs/oDPujGSfmAckK0T/tjBipQSs13HLqvMu/t0STAuC6fopyNBOiJWe/qc/B1gA==",
 "/vryq/wSgGCQbp+fSLt1jzLV26yI1a7BZ991B/qqqq/gEU1UAIvnI//L6lTiPJn3ohVICviJOOUxn/hl9jkw3GU4fL3PvR1xufcX/JhF80oDt1OVts1qsDhLugsu7ybJcDwMQrzOmYMkd86zzVQ0Ypsz+uwOlOI8AZmyFUhypMkwzXY7WP2AbjCUR/pMn6owRXG7H7qOmE/10zOVuy6OzPyVBB86dS/poOGRgA==",
 "/os1s/wXsGCQbrmDOLt06Om126tVgK7BNHLBB/qqqq/gDoKrAJ+ErcS541BwdaHViL/jMmrAHHT244mi1nww3GYuLXrTz5YcDyxDqc0QpGW1bD4NzUNSU8O8RfTULX4q/hibC5hcvUmO3Xy46cZ9fvr05pwMlOI8Mte+ZI8LUlJdeSeuDfiAZV0kX/o0fCoQWY5FELr9Fn+V1BcH8i6N5lY/BMlzUb/sfJBWgA==",
 "/jnu2/wTmIMQbqgnqrt1ZvXF26hBEq7BSBFNB/qqqq/gFUElAL4wP4vgJmwBsov4GvbGmg1OJJ8p7j953su+5IeO/zP3TpptyDBHO4Q0MIY7VN2VqPWJP7jyfRdV+ZcObDynzIQsKWCqTz8G0SXzElwviy/ArAGyI46a9sdqWQ4suyrqn/mAWb6sZ/ivEarQU23LGLrJhD+11yt2NS6h9B8bBKb9aV/tUSaNgA==",
 "/nnu2/wRmIMQbqAnqrt17/XF26thEq7BQFFNB/qqqq/gFlElAL4hP4vkJmwBsqvxGvbHGo1OJJplzj957N6+5IcI/zP3SqhtyDBmO4Q0NIQ7VN2GqPWJPqj+fRdQ/9cObDZ+zIQsbQCqTz8V0SXzE0wviy+ArAGyIY4C9sdyVU4su+Iqn/mAQb6sZ/ivEarQUG3LGLrJhD+11St2NS649B8bBGr9aV/tcSaNgA==",
 "/rryq/wRsGCQbpafSLt11zLV260g1a7BZ191B/qqqq/gEm1UAIv2I//PqnTiPKv2IhVJkniJOOB93/hl5Gkw3GW8XL3PvT9xufc3/JhF8woDt1Omrs1qsShPugsipQbJcDbQQrzOW4Mkd86izVQ0Y5sz+uxMlOI8AZA6FUh66MkwzLo7WP2AZjCUR/oMn6owRXG7H7qemE/10zOVuy6eTPyVBJc6dS/rQOGRgA==",
 "/n3u2/wSuIMQbrmnqrt1d/XF26vZEq7BTBFNB/qqqq/gFUElAL4xP4vkZGwBsprwmvbGkglOJJdhzj95/M++5IeOnzP3SKhtyDBHO4Q0NMY7VN2luPWJPjA2fRdc9RcObA42zIQs7QCqTz8n0SXzEkwviy/ArAGyIJcS9sdy2U4suqKKn/mAVb6sZ/ivEarQUW3LGLrJhD+11wt2NS659B8bBKL9aV/t8SaNgA==",
 "/r7yq/wSkGCQbo8fSLt1TzLV262Y1a7Bax91B/qqqq/gEX1UAIvmI//P6HTiPJr3ohVIGvyJOO153/hl9Hgw3GU6PL3Pvz9xufcW/JhF80gDt1OFvs1qsbCHugsur8bJcA6YQrzO24Mkd86QzVQ0Ypsz+uwMlOI8AIkqFUh6ZMkwzfqbWP2AcjCUR/oMn6owRHG7H7qemE/10ROVuy6fTPyVBF86dS/rwOGRgA==",
 "/rryq/wTgGCQbo+fSLt1mzLV262w1a7BZ191B/qqqq/gE31UAIvnI//P6FTiPIn+IhVJmjCJOO3z//hl9Oww3GU6PL3Pux5xufc3/JhF8wgDt1OHt81qsSADugsvZYbJcAbFQrzOXaMkd8qjzVQ0Ypsz+uxOtuI8AJgyFUhqrIkwzLLbWP2AejCUR/pMn6owR3G7H7qemE/10zOVuy6OTPyVBF86dS/vgOGRgA==",
 "/nnu2/wTqIMQbrknqrt1o/XF26vxEq7BQFFNB/qqqq/gF0ElAL4wP4vkZEwBson5GvbHEsVOJJfr7j95/Fu+5IeOnzP3TIltyDBmO4Q0NIY7VN2nsfWJPqCyfRddP1cObAZrzIQsayCqTzsU0SXzEkwviy+CjgGyIIYK9sdiEQ4su+rKn/mAXb6sZ/jvEarQUm3LGLrJhD+11St2NS6o9B8bBKL9aV/psSaNgA==",
 "/jREc/wTdE/Qbr6BzLt1xNfl26stVq7BS+J9B/qqqq/gGc3pAL4slSPgozlU3YuifJC+qy59F1Wk9y59qtvcxI6/4KpvMYGRBPOGhC6bLo6uAbKdsZPvR/JBTiSZOi4faFJVrqQkDLcz10KGLekwz62FJDXASVTdKJjskL9BBj0fSfRXjv2ATMyMb/ngiCqwXtEHG7r4Lp+t1xwjNi6xCn8DBNFORZ/s4jdpgA==",
 "/jBEc/wTVE/Qbq4BzLt1Adfl26qdVq7BQ+J9B/qqqq/gGP3pAL48lSPkoxlU3buj/JC/Iy59F1xkNy59mkrcxI45wKpvN4CRBPOHlC6bKo6OAbKdqRPvR2IBTiSVtq4faFDYrqQkjNcz10SHLekwz72FJDXAaVTdK5HskL9Zgj0fSDK3jv2AXcyMb/mAiCqwX9EHG7roLp+t1zwjNi6pCn8DBNkORZ/sQjdpgA==",
 "/vNYA/wRfKxQbog5Lrt16RD1269kka7BaGxFB/qqqq/gHsGYAIv6iVfPLSG3U5qsxHMwo1O6Cyr0RulhqjVS/GzLYyRXwiSNdTTXUzLq7QK24jyep6sMyGI8iTju5L/YdEp/IJzGfFS977EDMZj3nnqZVfYMcbdTCJdUczBBs/oDPi7mSfmAYkK0T/tDBipQS813HLqvMu/t0yTAuC6XIpyNBKCJWe/oc/B1gA=="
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
 type('恐怖公司　/　用户处置报告',55,81,43,cream,900,'left',548);
 type('A 畜',844,81,31,mint,950,'right',210);
 boxAt(42,121,816,1010,cream);
 for(let i=42;i<856;i+=24)boxAt(i,1129,12,9,cream);
 type(run.perks?run.kind:'TICKET   #000001    /    客户留存联',84,184,27,violet,800,'left',510);
 type(run.title,80,276,62,ink,1000,'left',506);
 type('经办人   '+originals.board[run.index].name,85,343,32,violet,700,'left',510);
 pen.save();pen.translate(712,247);pen.scale(1.35,1.35);
 const prev=c;try{c=pen;portraitArt(run.index,.7,run.win,false,originals.board[run.index].col,null)}finally{c=prev;pen.restore()}
 rule(389);
 type('解气分',85,447,31,violet);
 type(run.score.toLocaleString('en-US'),81,531,82,ink,950,'left',427);
 pen.save();pen.translate(663,479);pen.rotate(-.115);
 pen.strokeStyle=red;pen.lineWidth=6;pen.strokeRect(-142,-55,284,110);pen.lineWidth=2;pen.strokeRect(-132,-45,264,90);
 type(run.win?'已读乱回':'用户全责',0,20,55,red,950,'center',244);pen.restore();
 const labels=['击败高管','遭遇封号','降智次数','糊脸命中'];
 [run.cleared+'/'+(run.solo?1:12),run.bans,run.nerfs,run.hits].forEach((v,i)=>{
  const x=175+183*i;
  boxAt(x-86,579,172,122,'#f3dfb8');
  type(labels[i],x,622,24,violet,800,'center',158);type(v,x,679,46,ink,900,'center',158)
 });
 const size=35;
 let y=wrap(run.line,773,run.perks?26:size);if(run.tail)wrap(run.tail,y,run.perks?25:size);
 rule(878);
 type('替我找他谈谈',84,957,43,ink,950,'left',470);
 type('原版单挑    /    '+levels[run.mode].name+'    /    '+numberOf(run.index),86,1015,27,violet,750,'left',480);
 type('扫码接手工单  →',86,1076,32,red,900,'left',474);
 const qr=atob(duelCodes[run.mode*12+run.index]);
 boxAt(597,884,225,225,'white');
 for(let i=0;i<1369;i++)if(qr.charCodeAt(i>>3)&(128>>(i%8)))boxAt(617+i%37*5,904+Math.floor(i/37)*5,5,5,'#07051a');
 type(run.kind+'   /   擦弹 '+run.grazes,54,1188,24,mint,800,'left',395);
 type('虚构游戏战报 · 请勿寄回客服',844,1188,22,'#e3d8fb',700,'right',405);
 return paper
}

document.currentScript.dataset.ready='1';
