// Use the exact same data validators in the standalone game and on the Worker.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const game=readFileSync('../向大力奥开炮·高管连战.html','utf8');
const slice=(a,b)=>{
 const i=game.indexOf(a),j=game.indexOf(b,i);
 if(i<0||j<i)throw Error('Cannot locate validator '+a);
 return game.slice(i,j)
};
mkdirSync('.build/public',{recursive:true});
writeFileSync('.build/public/index.html',game.replace('<head>', '<head><meta name="arcade-service" content="v1">'));
writeFileSync('.build/validation.mjs',[
 'const board=Array(12),weaponNames=Array(5),copyData=structuredClone,licenseText=null;',
 slice('const rules={','const rotations='),
 'const policyIds=Object.keys(rules);',
 slice('const oneBased=', 'function materialize('),
 slice('function readFrame(', 'function showFrame('),
 slice('function portraitSize(', 'function faceNote('),
 slice('function checkCard(', 'function describe('),
 'export {checkCard,checkWeapon,readFrame,checkedPack,checkClips,checkBossArt};'
].join('\n'));

// Generate both language bundles before Wrangler resolves the shared site entry.
execFileSync(process.execPath,['../en/cloudflare/build.mjs'],{stdio:'inherit'});
mkdirSync('.build/public/en',{recursive:true});
writeFileSync('.build/public/en/index.html',readFileSync('../en/cloudflare/.build/public/index.html'));
