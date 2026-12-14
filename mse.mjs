#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {compile,LANGS} from './language/index.js';
const [source,target='python',folder]=process.argv.slice(2);
if(!source||source==='--help'){
 console.log('node mse.mjs program.mse target [new-output-folder]\nTargets: '+LANGS.map(l=>l.id).join(', '));
 process.exit(source?0:1);
}
try{
 const files=compile(fs.readFileSync(source,'utf8'),target);
 if(!folder&&files.length===1)process.stdout.write(files[0].code+'\n');
 else{
  if(!folder)throw Error('Supply a new output folder for a multi-file program.');
  fs.mkdirSync(folder);
  for(const file of files){
   const p=path.join(folder,path.basename(file.name));
   fs.writeFileSync(p,file.code,{flag:'wx'});
   console.log(p);
  }
 }
}catch(e){console.error(e.message);process.exitCode=1}
