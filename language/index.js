import {simple} from './simple.js';
import {mulisa} from './extended.js';
import {chartProgram} from './chart.js';
import { parse } from './parse.js';
import { emit } from './emit.js';
import { emitPage, bundle } from './web.js';

export { parse, bundle };

export const LANGS = [
  { id: 'python', name: 'Python', ext: 'py', file: 'main.py' },
  { id: 'javascript', name: 'JavaScript', ext: 'js', file: 'main.js' },
  { id: 'typescript', name: 'TypeScript', ext: 'ts', file: 'main.ts' },
  { id: 'java', name: 'Java', ext: 'java', file: 'Main.java' },
  { id: 'csharp', name: 'C#', ext: 'cs', file: 'Program.cs' },
  { id: 'cpp', name: 'C++', ext: 'cpp', file: 'main.cpp' },
  { id: 'go', name: 'Go', ext: 'go', file: 'main.go' },
  { id: 'rust', name: 'Rust', ext: 'rs', file: 'main.rs' },
  { id: 'ruby', name: 'Ruby', ext: 'rb', file: 'main.rb' },
  { id: 'php', name: 'PHP', ext: 'php', file: 'main.php' },
  { id: 'web', name: 'Web page (HTML, CSS, JS)', ext: 'html', file: 'index.html' },
];

const hasPage = list => (list || []).some(function walk(n) {
  return ['element', 'when', 'setText', 'hide', 'unhide', 'style'].includes(n.k) || ['body', 'other', 'handler'].some(k => (n[k] || []).some(walk)) || (n.branches || []).some(b => b.body.some(walk));
});
const unknownLines = list => {
  const out = [];
  (function walk(l) { for (const n of l || []) { if (n.k === 'unknown') out.push({ line: n.line, text: n.text }); walk(n.body); walk(n.other); walk(n.handler); for (const b of n.branches || []) walk(b.body); } })(list);
  return out;
};

export function compile(source,lang='python'){if(/^note: Simple English\r?\n/i.test(source))source=simple(source.slice(source.indexOf('\n')+1)).code;return mulisa(source,lang,compileCore)}
function compileCore(source,lang){
  if(!LANGS.some(l=>l.id===lang))throw Error('Unknown output target: '+lang);
  if(!source.trim())throw Error('Write at least one instruction.');
  const chart=chartProgram(source,lang);
  if(chart){
    if(chart.needsAi)throw Error('Charts need web, python, javascript or typescript.');
    return chart.files;
  }
  const prog=parse(source), unknown=unknownLines(prog.body);
  if(unknown.length)throw Error('Check line '+(unknown[0].line+1)+': '+unknown[0].text);
  if(prog.errors.length)throw Error('Check your blocks. '+JSON.stringify(prog.errors));
  if(hasPage(prog.body)&&lang!=='web')throw Error('Choose web for page instructions.');
  if(lang==='web')return emitPage(prog,{});
  const meta=LANGS.find(l=>l.id===lang);
  return [{name:meta.file,code:emit(prog,lang).code}];
}
