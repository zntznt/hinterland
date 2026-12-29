// An intentionally unsupported counterfactual. Keep the old storage
// ceiling but let projected stage identify cells that have become wet.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const root='study/raw/src/world/';
const load=f=>fs.readFileSync(root+f+'.mjs','utf8');
const lem=load('lem').replace(/  if \(projectedWet && !movingSills\) throw[^\n]+/,'')
 .replace('projected = movingSills ?', 'projected = (movingSills || projectedWet) ?')
 .replace('(projected ?? fill)[i]', '(movingSills ? projected : fill)[i]');
assert(lem.includes('projected = (movingSills || projectedWet)')&&lem.includes('(movingSills ? projected : fill)'));
fs.writeFileSync(root+'wet-lem.mjs',lem);
fs.writeFileSync(root+'wet-land.mjs',load('land').replace('./lem.mjs','./wet-lem.mjs'));
const code=fs.readFileSync('study/shore.mjs','utf8')
 .replace('./raw/src/world/land.mjs','./src/world/wet-land.mjs')
 .replaceAll('./raw/src/world/', './src/world/')
 .replace(/for\(const mode of \['before','after'\]\)[\s\S]*?for\(const \[mode,opts\] of Object.entries\(.*\)\{/, 'for (const [mode,opts] of [["wet-only",{projectedWet:true}]]){');
assert(code.includes('[["wet-only"'));
fs.writeFileSync('study/raw/wet-only.mjs',code);
await import('./raw/wet-only.mjs');
