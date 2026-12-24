// Static files at / and /en/ bypass the Worker. Only gallery data is localized.
import main from './worker.mjs';
import english from '../en/cloudflare/worker.mjs';
export default {
 fetch(request,env,ctx){
  const url=new URL(request.url);
  if(!url.pathname.startsWith('/en/api/'))return main.fetch(request,{...env,OTHER_GALLERY:env.DB_EN},ctx);
  if(!/^\/en\/api\/(?:featured|(?:cards|weapons|gifts)(?:\/|$))/.test(url.pathname))return new Response(null,{status:404});
  if(!env.DB_EN)return Response.json({error:'closed'},{status:503,headers:{'Cache-Control':'no-store','X-Arcade-Budget':'closed'}});
  url.pathname=url.pathname.slice(3);
  return english.fetch(new Request(url.href,request),{...env,OTHER_GALLERY:env.DB,DB:env.DB_EN,GALLERY_SCOPE:'en'},ctx)
 },
 scheduled:main.scheduled
};
