import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
fs.mkdirSync('belt/raw',{recursive:true});
fs.mkdirSync('fleet-results',{recursive:true});
console.log(process.version,process.platform,process.arch);
for(const [seed,mode] of [[16,'open'],[13,'open'],[13,'capped'],[14,'open'],[14,'capped'],[16,'capped']]){
 execFileSync(process.execPath,['belt/grow.mjs',String(seed),mode],{stdio:'inherit'});
 for(const name of fs.readdirSync('belt/raw')){
  if(!name.startsWith(seed+'-'+mode+'.'))continue;
  if(seed===14&&!/\.(h|json)$/.test(name))continue;
  fs.writeFileSync('fleet-results/'+name+'.gz',gzipSync(fs.readFileSync('belt/raw/'+name)));
 }
}
