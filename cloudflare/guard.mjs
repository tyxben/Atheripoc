// Both language deployments use the same PLAYERS database. This is a
// conservative application budget, not the provider's billing meter.
const DAY=86400000;
const today=()=>Math.floor(Date.now()/DAY);
export const costs={start:8,score:18,identity:24,creation:20};
function ceiling(value,max){
 if(!/^(0|[1-9][0-9]{0,4})$/.test(String(value)))return 0;
 const n=Number(value);
 return Number.isInteger(n)&&n<=max?n:0
}
class Exhausted extends Error {}
// One instance per Worker. Charge only GET requests that miss the public cache.
// Concurrent isolates on both sites allocate from the same daily D1 counter.
// An evicted isolate forfeits unused units. Never share a pending I/O promise.
function readGate(){
 let local;
 return async env=>{
  const limit=ceiling(env.READ_BUDGET,40000);
  if(!limit)throw new Exhausted();
  const day=today();
  if(!local||local.day!==day||local.limit!==limit)local={day,limit,left:0,low:false,full:false};
  const pool=local;
  if(!pool.left){
   if(pool.full)throw new Exhausted();
   const size=Math.min(8,limit);
   const row=await env.PLAYERS.prepare(`INSERT INTO arcade_reads(day,spent,granted) VALUES (?,?,?)
    ON CONFLICT(day) DO UPDATE SET
     granted=min(excluded.granted,?-spent), spent=min(?,spent+excluded.granted)
     WHERE spent<? RETURNING spent,granted`).bind(day,size,size,limit,limit,limit).first();
   if(!row){pool.full=true;throw new Exhausted()}
   if(!Number.isInteger(row.granted)||row.granted<1||row.granted>size||!Number.isInteger(row.spent)||row.spent>limit||row.spent<row.granted||day!==today())throw new Exhausted();
   pool.left+=row.granted;
   if(row.spent>=limit)pool.full=true;
   if(row.spent>=limit*.75){
    pool.low=true;
    if(row.spent-row.granted<limit*.75)console.warn('Arcade read budget reached 75%',day)
   }
  }
  pool.left--;
  if(pool.low)env.guard.low=true
 }
}
export async function reserve(env,units){
 const limit=ceiling(env.WRITE_BUDGET,60000);
 if(units>limit)throw new Exhausted();
 const day=today();
 // A single UPSERT is atomic across simultaneous requests on either site.
 const result=await env.PLAYERS.prepare(
  'INSERT INTO arcade_budget(day,spent) VALUES (?,?) ON CONFLICT(day) DO UPDATE SET spent=spent+excluded.spent WHERE spent+excluded.spent<=? RETURNING spent'
 ).bind(day,units,limit).first();
 if(!Number.isInteger(result?.spent)||result.spent<units||result.spent>limit)throw new Exhausted();
 if(result.spent>=limit*.75){
  env.guard.low=true;
  if(result.spent-units<limit*.75)console.warn('Arcade write budget reached 75%',day)
 }
}
export async function status(env){
 const spent=(await env.PLAYERS.prepare('SELECT spent FROM arcade_budget WHERE day=?').bind(today()).first())?.spent||0;
 const limit=ceiling(env.WRITE_BUDGET,60000);
 return {low:env.guard.low||spent>=limit*.75,readOnly:spent+Math.min(...Object.values(costs))>limit}
}
const unavailable=()=>Response.json({error:'closed'},{status:503,headers:{
 'Cache-Control':'no-store','X-Arcade-Budget':'closed','Retry-After':'60'
}});
function snapshotKey(req,scope){
 const u=new URL(req.url);
 if(req.method!=='GET')return;
 if(u.pathname==='/api/cards'||u.pathname==='/api/weapons')return u.origin+'/__arcade_v2'+(scope==='en'?'/en':'')+u.pathname;
 // Never put personalized rankings, receipts, uploads or profiles in the public cache.
 if(u.pathname!=='/api/scores'||/(?:^|;\s*)__Host-arc=/.test(req.headers.get('cookie')||''))return;
 const q=u.searchParams,kind=q.get('kind')??'rush',period=q.get('period')||'day',mode=q.get('mode')||'0';
 if(!['day','week','all'].includes(period)||!['rush','solo','mod','remix','infinite'].includes(kind)||!['0','1','2'].includes(mode))return;
 return u.origin+'/__arcade_v2/board/'+Math.floor((Date.now()+28800000)/DAY)+'/'+period+'/'+kind+'/'+mode
}
function visible(snapshot){
 const h=new Headers(snapshot.headers);
 h.set('Vary','Cookie');
 // Respect the remaining lifetime of the snapshot (including the midnight boundary).
 const ttl=Math.max(0,Math.floor((Number(h.get('X-Arcade-Until'))-Date.now())/1000));
 h.set('Cache-Control','private, max-age='+Math.min(ttl,30));
 return new Response(snapshot.body,{headers:h})
}
export function protect(route){
 const admitRead=readGate();
 return async(req,bindings,ctx)=>{
  const env={...bindings,guard:{low:false}};
  try{
   const u=new URL(req.url);
   if(!u.pathname.startsWith('/api/'))return new Response(null,{status:404});
   if(req.method==='GET'){
    if(!env.READ_LIMIT?.limit)throw new Exhausted();
    const {success}=await env.READ_LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'local'});
    if(!success)return Response.json({error:'rate'},{status:429,headers:{'Cache-Control':'no-store','Retry-After':'60'}})
   }
   const cache=globalThis.caches?.default,key=cache&&snapshotKey(req,env.GALLERY_SCOPE);
   if(key){
    const hit=await cache.match(key).catch(()=>null);
    if(hit&&Number(hit.headers.get('X-Arcade-Until'))>Date.now())return visible(hit)
   }
   if(req.method==='GET')await admitRead(env);
   const response=await route(req,env);
   if(req.method==='POST'&&response.ok&&cache?.delete){
    const u=new URL(req.url),change=u.pathname.match(/^\/api\/(cards|weapons)(?:\/\d+\/(?:report|withdraw))?$/);
    if(change)await cache.delete(u.origin+'/__arcade_v2'+(env.GALLERY_SCOPE==='en'?'/en':'')+'/api/'+change[1]).catch(()=>{})
   }
   if(env.guard.low)response.headers.set('X-Arcade-Budget','low');
   if(!key||!response.ok||response.headers.has('Set-Cookie'))return response;
   const now=Date.now(),ttl=Math.min(60,Math.floor((DAY-(now+28800000)%DAY)/1000));
   if(ttl<1)return response;
   const headers=new Headers(response.headers);
   headers.set('Cache-Control','public, max-age='+ttl);
   headers.set('X-Arcade-Until',String(now+ttl*1000));
   const snapshot=new Response(response.body,{headers});
   const write=cache.put(key,snapshot.clone()).catch(()=>{});
   if(ctx?.waitUntil)ctx.waitUntil(write);else await write;
   return visible(snapshot)
  }catch(error){
   if(!(error instanceof Exhausted))console.error('Arcade API unavailable',error?.name);
   return unavailable()
  }
 }
}
