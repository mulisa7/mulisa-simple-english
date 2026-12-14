import fs from 'node:fs';
import assert from 'node:assert/strict';
import {compile,LANGS} from './language/index.js';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const checks=JSON.parse(read('./checks.json'));
for(const {file,output,target} of checks){
 const source=read(file);
 const files=compile(source,target);
 if(target==='web'){
   assert.equal(files.length,3);
   for(const item of files)assert.equal(item.code,read('./projects/'+file.split('/').pop().slice(0,-4)+'/'+item.name));
   continue;
 }
 const results=[];
 // Run only the book's own trusted examples. The CLI never runs user code.
 Function('console','prompt',files[0].code)({log:(...v)=>results.push(v.join(' '))},()=> '3');
 assert.equal(results.join('\n'),output,file);
 assert.ok(compile(source,'python')[0].code);
}
for(const target of LANGS){
 const compiled=compile(read(checks[2].file),target.id);
 for(const item of compiled)assert.equal(item.code,read('./ports/'+target.id+'/'+item.name));
}
assert.throws(()=>compile('invent a new instruction please','python'));
console.log('Verified '+checks.length+' examples and '+LANGS.length+' output targets.');
