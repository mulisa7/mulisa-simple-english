import subprocess as sp, pathlib, tempfile, sys, json
root=pathlib.Path(__file__).resolve().parent
cases=json.loads((root/'extended.json').read_text('utf8'))
scripts=json.loads(sp.check_output(['node','--input-type=module','-e',"""import fs from 'node:fs';import {compile} from './language/index.js';
console.log(JSON.stringify(JSON.parse(fs.readFileSync('extended.json')).map(c=>{try{return compile(fs.readFileSync(c.file,'utf8'))[0].code}catch(e){return '# '+e.message}})))"""],cwd=root))
failed=[]
for row,code in zip(cases,scripts):
 with tempfile.TemporaryDirectory() as folder:
  if '43-' in row['file']:
   code=code.replace('till.mainloop()', 'till.after(180, till.destroy)\ntill.mainloop()')
  p=sp.run([sys.executable,'-I','-c',code],cwd=folder,capture_output=True,text=True,timeout=30)
  if p.returncode or p.stdout.strip()!=row['answer']:
   print(row['file'],code,p.stdout,p.stderr);failed.append(row['file'])
  if row['file'][9:11] in ('30','31','32','36'):
   assert sp.run([sys.executable,'-I','-c',code],cwd=folder,capture_output=True,timeout=30).returncode
assert not failed,failed
print('Passed',len(cases),'extended examples')
