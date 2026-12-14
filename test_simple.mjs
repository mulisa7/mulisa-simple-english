import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compile} from './language/index.js';
import {simple} from './language/simple.js';
const starters=JSON.parse(fs.readFileSync(new URL('./starters.json',import.meta.url),'utf8'));
for(const [name,source] of starters){
 const {code,steps}=simple(source);
 assert.equal(steps.split('\n').length,source.split('\n').length,name);
 assert.deepEqual(compile('note: Simple English\n'+source),compile(code),name);
}
assert.throws(()=>compile('note: Simple English\nShow missing.'),/Line 1/);
assert.throws(()=>simple('Show 2 divided by 0.'),/zero/);
assert.throws(()=>simple('Show Hello 101 times.'),/100/);
assert.match(simple('Let count be 5.\nShow count times 12.').steps,/Multiply/);
console.log('Passed eight Simple builds, explanations and error checks.');
