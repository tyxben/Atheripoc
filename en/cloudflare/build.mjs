// Use the exact same data validators in the standalone game and on the Worker.
import { buildStages } from '../../cloudflare/stages.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const game=readFileSync('../index.html','utf8');
const slice=(a,b)=>{
 const i=game.indexOf(a),j=game.indexOf(b,i);
 if(i<0||j<i)throw Error('Cannot locate validator '+a);
 return game.slice(i,j)
};
mkdirSync('.build/public',{recursive:true});
buildStages(game,'.build/public','en');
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
writeFileSync('.build/public/_headers','/parts/*\n  Cache-Control: public, max-age=31536000, immutable\n');
