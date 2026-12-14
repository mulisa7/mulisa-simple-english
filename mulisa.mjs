#!/usr/bin/env node
import {simple} from './language/simple.js';
import fs from 'node:fs';
import path from 'node:path';
import {compile,LANGS} from './language/index.js';
const args=process.argv.slice(2);
const explain=args[0]==='--explain';if(explain)args.shift();
const check=args[0]==='--check';
if(check)args.shift();
const [source,target='python',folder]=args;
if(source==='--version') console.log('Mulisa Compiler 3.0.0');
else if(!source||source==='--help'){
 console.log('Mulisa Compiler 3.0.0 by Mulisa Maphaha\nnode mulisa.mjs [--check] file.mse [target] [new-folder]\nTargets: '+LANGS.map(l=>l.id).join(', ')+'\nExtended instructions require python. Use web for interactive pages.');
 process.exitCode=source?0:1;
}else try{
 if(args.length>3||!source.endsWith('.mse'))throw Error('Supply one .mse source, target and optional new folder.');
 if(explain){console.log(simple(fs.readFileSync(source,'utf8').replace(/^note: Simple English\r?\n/i,'')).steps);process.exit(0)}
 const files=compile(fs.readFileSync(source,'utf8'),target);
 if(check)console.log('Compiled '+source+' for '+target+' in memory. Runtime behaviour has not been tested.');
 else if(!folder&&files.length===1)process.stdout.write(files[0].code+'\n');
 else{
  if(!folder)throw Error('Supply a new output folder for a multi-file program.');
  fs.mkdirSync(folder);
  for(const file of files){
   const p=path.join(folder,path.basename(file.name));
   fs.writeFileSync(p,file.code,{flag:'wx'});
   console.log(p);
  }
 }
}catch(e){console.error('Mulisa Compiler | '+source+' | '+e.message);process.exitCode=1}
