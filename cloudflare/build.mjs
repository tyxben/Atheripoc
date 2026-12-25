// Use the exact same data validators in the standalone game and on the Worker.
import { execFileSync } from 'node:child_process';
import { buildStages, staticHeaders, buildEntryWorker } from './stages.mjs';
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const game=readFileSync('../向大力奥开炮·高管连战.html','utf8');
const slice=(a,b)=>{
 const i=game.indexOf(a),j=game.indexOf(b,i);
 if(i<0||j<i)throw Error('Cannot locate validator '+a);
 return game.slice(i,j)
};
mkdirSync('.build/public',{recursive:true});
buildStages(game,'.build/public','zh');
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
rmSync('.build/public/en',{recursive:true,force:true});
cpSync('../en/cloudflare/.build/public','.build/public/en',{recursive:true});
rmSync('.build/public/en/_headers',{force:true});
// Cross-origin launchers can read this constant only. No auth, DB or API calls.
writeFileSync('.build/public/entry-check.txt','atheripoc-v1');
writeFileSync('.build/public/_headers',staticHeaders(['','/en'])+
 '/entry-check.txt\n  Access-Control-Allow-Origin: *\n  Cache-Control: public, max-age=0, must-revalidate\n');
buildEntryWorker('.build/public');
