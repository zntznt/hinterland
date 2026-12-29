// Build an offline report after generating the fine export and deep run.
import fs from 'node:fs';
const dir=process.argv[2]||'fleet-results';
const html=fs.readFileSync(new URL('./lake-plates.html',import.meta.url),'utf8');
const read=name=>JSON.stringify(JSON.parse(fs.readFileSync(dir+'/'+name+'.json'))).replaceAll('<','\\u003c');
const boot='<script>Promise.resolve(window.render('+read('deep')+','+read('detail604')+')).then(()=>window.rendered=true)</script>';
fs.writeFileSync('evolution.html',html.includes('</body>')?html.replace('</body>',()=>boot+'</body>'):html+boot);
