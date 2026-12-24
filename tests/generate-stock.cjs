const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
for(const [file,out] of [['向大力奥开炮·高管连战.html','cloudflare'],['en/index.html','en/cloudflare']]){
 const p=await b.newPage();await p.goto(pathToFileURL(path.resolve(file)).href);
 const assets=await p.evaluate(()=>{
  const list=[...stockKits,...foodKits].map(k=>k.ammo.src);
  for(let i=0;i<5;i++){
   const src=layer(12,12),big=layer(96,96),g=big.getContext('2d');drawBlueprint(src,i);
   g.imageSmoothingEnabled=false;g.drawImage(src,0,0,96,96);list.push(big.toDataURL())
  }
  return Promise.all(list.map(async src=>{
   const img=await decodeArt(src),cv=layer(12,12),ctx=cv.getContext('2d');
   ctx.imageSmoothingEnabled=false;ctx.drawImage(img,0,0,12,12);
   return {src,thumb:btoa(String.fromCharCode(...ctx.getImageData(0,0,12,12).data))}
  }))
 });
 fs.writeFileSync(out+'/stock.mjs','// Trusted PNGs and 12px RGBA previews: five kit sprites, three food sprites, five enlarged examples.\nexport default '+JSON.stringify(assets,null,1)+';\n');
 console.log(out,assets.length)
}
}finally{await b.close()}})()
