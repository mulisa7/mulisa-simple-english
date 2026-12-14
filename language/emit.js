// Writes a MULISA SIMPLE ENGLISH program (the tree from parse.js) as real code: Python, JavaScript, TypeScript, Ruby, PHP, Java, C#,
// C++, Go and Rust. Every output line remembers the English line it came from, so the page can show them side by side.
//
// A construct a language has no plain way to say (a page part in Python, a global counter in Rust) raises Unsupported: the
// caller then leaves that language to the AI.
import { analyse, elemOf, isList, isNum } from './types.js';

export class Unsupported extends Error {}

// Java and C#: a record's fields as one line of text, quoted like a Python dictionary: {'name': 'Rex', 'age': 3}
function recordText(fields, name) {
  const bits = fields.map(([f, t], i) => {
    const q = t === 'text' ? "'" : '';
    return `"${i ? ', ' : '{'}'${f}': ${q}" + ${name(f)}${q ? ` + "'"` : ''}`;
  });
  return (bits.length ? bits.join(' + ') + ' + "}"' : '"{}"').replace(/" \+ "/g, '');
}

const P = { or: 1, and: 2, not: 3, cmp: 4, add: 5, mul: 6, pow: 7, neg: 8, call: 9, atom: 10 };
const snake = k => k.replace(/ /g, '_');
const camel = k => k.split(' ').map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join('');
const pascal = k => k.split(' ').map(w => w[0].toUpperCase() + w.slice(1)).join('');
const words = s => new Set(s.split(/\s+/));
const NO = () => { throw new Unsupported('not in this language'); };

class Base {
  constructor(prog, info) {
    this.prog = prog; this.info = info; this.out = []; this.depth = 0; this.imports = new Set(); this.helpers = new Map();
    this.scope = ''; this.counters = []; this.src = null; this.inFunc = null;
  }
  get unit() { return '    '; }
  line(text, src = this.src) { this.out.push({ text: text === '' ? '' : this.unit.repeat(this.depth) + text, src: text === '' ? null : src }); }
  blank() { if (this.out.length && this.out.at(-1).text !== '') this.out.push({ text: '', src: null }); }
  id(k) { let s = this.cased(k); if (/^\d/.test(s)) s = '_' + s; return this.reserved.has(s) ? s + '_' : s; }
  fid(k) { return this.id(k); }
  field(k) { return this.id(k); }
  recType(name) { return pascal(name.replace(/[^a-z0-9 ]/g, '')) || 'Thing'; }
  st(n) {
    this.src = n.line;
    const f = this['s_' + n.k];
    if (!f) throw new Unsupported(n.k);
    f.call(this, n);
  }
  body(list) { this.depth++; if (!list.length) this.empty(); for (const s of list) this.st(s); this.depth--; }
  empty() {}
  ex(e, min = 0) {
    const f = this['e_' + e.e];
    if (!f) throw new Unsupported(e.e);
    const [c, p] = f.call(this, e);
    return p < min ? `(${c})` : c;
  }
  v(name) { return this.info.scopes.get(this.scope)?.get(name) || this.info.scopes.get('').get(name); }
  isShared(name) { return this.info.sharedGlobals.has(name) && this.info.scopes.get('').get(name) === this.v(name); }
  counter() {
    const used = new Set([...(this.info.scopes.get(this.scope)?.keys() || []), ...this.info.scopes.get('').keys()]);
    const free = ['i', 'j', 'k', 'n', 'm', 'p', 'q'].filter(c => !used.has(c) && !this.counters.includes(c));
    return free[0] || `i${this.counters.length + 2}`;
  }
  idx(e) { return e.e === 'num' && Number.isInteger(e.v) ? String(e.v - 1) : `${this.ex(e, P.add)} - 1`; }
  q(s) { return JSON.stringify(s); }
  num(e) { return e.float && Number.isInteger(e.v) ? `${e.v}.0` : String(e.v); }
  promptText(e) {
    // "What is your name?" is shown with a space after it, so the answer is not glued to the question
    if (e.e === 'str' && e.parts.length === 1 && typeof e.parts[0] === 'string' && !/\s$/.test(e.parts[0])) return { ...e, parts: [e.parts[0] + ' '] };
    return e;
  }
  s_comment(n) { this.line(`${this.cmt} ${n.text}`); }
  s_unknown(n) { this.line(`${this.cmt} TODO: ${n.text}`); }
  e_bool(e) { return [e.v ? 'true' : 'false', P.atom]; }
  e_var(e) { return [this.id(e.name), P.atom]; }
  e_neg(e) { return [`-${this.ex(e.a, P.neg)}`, P.neg]; }
  e_list(e) { return [`[${e.items.map(x => this.ex(x)).join(', ')}]`, P.atom]; }
  code() {
    this.program();
    return this.out;
  }
}

// ---------------------------------------------------------------- Python

class Python extends Base {
  lang = 'python'; cmt = '#';
  cased = snake;
  reserved = words('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield print input list str int float len sum max min round abs range type id dict set map filter sorted open format next iter object random math time sum True False None');
  empty() { this.line('pass'); }
  program() {
    const funcs = this.prog.body.filter(n => n.k === 'func'), main = this.prog.body.filter(n => n.k !== 'func');
    for (const f of funcs) { this.st(f); this.blank(); this.blank(); }
    for (const s of main) this.st(s);
    const head = [...this.imports].sort().map(m => ({ text: `import ${m}`, src: null }));
    if (head.length) head.push({ text: '', src: null });
    this.out = [...head, ...this.out];
    while (this.out.length && this.out.at(-1).text === '') this.out.pop();
  }
  s_print(n) { this.line(`print(${n.values.map(x => this.ex(x)).join(', ')})`); }
  s_assign(n) { this.line(`${this.id(n.name)} = ${this.ex(n.value)}`); }
  s_update(n) {
    const x = this.id(n.name);
    if (n.list && n.op === '+') return this.line(`${x}.append(${this.ex(n.value)})`);
    if (n.text && n.op === '+') return this.line(`${x} += ${this.text(n.value)}`);
    this.line(`${x} ${n.op}= ${this.ex(n.value)}`);
  }
  s_remove(n) { this.line(`${this.id(n.list)}.remove(${this.ex(n.value)})`); }
  s_sort(n) { this.line(`${this.id(n.list)}.sort(${n.desc ? 'reverse=True' : ''})`); }
  s_reverse(n) { this.line(`${this.id(n.list)}.reverse()`); }
  s_clear(n) { const x = this.id(n.name); this.line(isList(n.vtype) ? `${x}.clear()` : n.vtype === 'text' ? `${x} = ""` : `${x} = 0`); }
  s_setField(n) { this.line(`${this.id(n.obj)}[${this.q(n.field)}] = ${this.ex(n.value)}`); }
  s_setItem(n) { this.line(`${this.id(n.list)}[${this.idx(n.index)}] = ${this.ex(n.value)}`); }
  s_if(n) {
    n.branches.forEach((b, i) => { this.src = n.line; this.line(`${i ? 'elif' : 'if'} ${this.ex(b.cond)}:`); this.body(b.body); });
    if (n.other) { this.line('else:', n.line); this.body(n.other); }
  }
  s_repeat(n) { this.line(`for _ in range(${this.ex(n.count)}):`); this.body(n.body); }
  s_range(n) {
    const a = this.ex(n.from), step = n.step ? this.ex(n.step, P.neg) : null;
    const end = n.down ? (n.to.e === 'num' ? String(n.to.v - 1) : `${this.ex(n.to, P.add)} - 1`) : (n.to.e === 'num' ? String(n.to.v + 1) : `${this.ex(n.to, P.add)} + 1`);
    const args = n.down ? `${a}, ${end}, ${step ? `-${step}` : '-1'}` : step ? `${a}, ${end}, ${step}` : `${a}, ${end}`;
    this.line(`for ${this.id(n.name)} in range(${args}):`); this.body(n.body);
  }
  s_each(n) { this.line(`for ${this.id(n.name)} in ${this.ex(n.list)}:`); this.body(n.body); }
  s_while(n) { this.line(`while ${this.ex(n.cond)}:`); this.body(n.body); }
  s_forever(n) { this.line('while True:'); this.body(n.body); }
  s_break() { this.line('break'); }
  s_continue() { this.line('continue'); }
  s_func(n) {
    const f = this.info.funcs.get(n.name);
    this.scope = n.name;
    this.line(`def ${this.fid(n.name)}(${n.params.map(p => this.id(p)).join(', ')}):`);
    this.depth++;
    if (f.writesGlobals.size) this.line(`global ${[...f.writesGlobals].map(g => this.id(g)).join(', ')}`);
    this.depth--;
    this.body(f.writesGlobals.size && !n.body.length ? [] : n.body);
    this.scope = '';
  }
  s_return(n) { this.line(n.value ? `return ${this.ex(n.value)}` : 'return'); }
  s_call(n) { this.line(this.ex(n.call)); }
  s_ask(n) {
    const p = this.ex(this.promptText(n.prompt));
    this.line(`${this.id(n.name)} = ${n.as === 'int' ? `int(input(${p}))` : n.as === 'float' ? `float(input(${p}))` : `input(${p})`}`);
  }
  s_wait(n) { this.imports.add('time'); this.line(`time.sleep(${this.ex(n.seconds)})`); }
  s_try(n) { this.line('try:'); this.body(n.body); this.line('except Exception as error:', n.line); this.body(n.handler); }
  s_fail(n) { this.line(`raise Exception(${this.ex(n.message)})`); }
  text(e) { return e.ty === 'text' ? this.ex(e) : `str(${this.ex(e)})`; }
  e_num(e) { return [this.num(e), P.atom]; }
  e_str(e) {
    if (e.parts.every(p => typeof p === 'string')) return [this.q(e.parts.join('')), P.atom];
    const inner = e.parts.map(p => (typeof p === 'string' ? p.replace(/[{}]/g, c => c + c).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n') : `{${this.ex(p)}}`));
    // a record's part inside an f-string: person['age'] with single quotes, so the f-string's own double quotes stay whole
    for (let i = 0; i < inner.length; i++) if (typeof e.parts[i] !== 'string') inner[i] = inner[i].replace(/\["([^"'\\]*)"\]/g, "['$1']");
    if (inner.some((x, i) => typeof e.parts[i] !== 'string' && x.includes('"'))) return [e.parts.map(p => (typeof p === 'string' ? this.q(p) : this.text(p))).join(' + '), P.add];
    return [`f"${inner.join('')}"`, P.atom];
  }
  e_bool(e) { return [e.v ? 'True' : 'False', P.atom]; }
  e_null() { return ['None', P.atom]; }
  e_error() { return ['str(error)', P.call]; }
  e_bin(e) {
    const p = { '+': P.add, '-': P.add, '*': P.mul, '/': P.mul, '%': P.mul, '**': P.pow }[e.op];
    if (e.op === '+' && (e.a.ty === 'text' || e.b.ty === 'text')) return [`${this.text(e.a)} + ${this.text(e.b)}`, P.add];
    if (e.op === '**') return [`${this.ex(e.a, p + 1)} ** ${this.ex(e.b, p)}`, p];
    return [`${this.ex(e.a, p)} ${e.op} ${this.ex(e.b, p + 1)}`, p];
  }
  e_cmp(e) { return [`${this.ex(e.a, P.add)} ${e.op} ${this.ex(e.b, P.add)}`, P.cmp]; }
  e_logic(e) { const p = e.op === 'or' ? P.or : P.and; return [`${this.ex(e.a, p)} ${e.op} ${this.ex(e.b, p + 1)}`, p]; }
  e_not(e) { return [`not ${this.ex(e.a, P.not)}`, P.not]; }
  e_record(e) { return [`{${e.pairs.map(p => `${this.q(p.field)}: ${this.ex(p.value)}`).join(', ')}}`, P.atom]; }
  e_call(e) { return [`${this.fid(e.name)}(${e.args.map(a => this.ex(a)).join(', ')})`, P.call]; }
  e_field(e) { return [`${this.ex(e.obj, P.call)}[${this.q(e.field)}]`, P.call]; }
  e_item(e) { return [`${this.ex(e.list, P.call)}[${this.idx(e.index)}]`, P.call]; }
  e_last(e) { return [`${this.ex(e.list, P.call)}[-1]`, P.call]; }
  e_elemValue() { NO(); }
  e_fn(e) {
    const a = e.args.map(x => this.ex(x)), A = i => this.ex(e.args[i], P.call), t0 = e.args[0]?.ty;
    switch (e.f) {
      case 'len': return [`len(${a[0]})`, P.call];
      case 'sum': case 'max': case 'min': case 'abs': return [`${e.f}(${a[0]})`, P.call];
      case 'avg': return [`sum(${a[0]}) / len(${a[0]})`, P.mul];
      case 'sqrt': this.imports.add('math'); return [`math.sqrt(${a[0]})`, P.call];
      case 'round': return [`round(${a.join(', ')})`, P.call];
      case 'upper': return [`${A(0)}.upper()`, P.call];
      case 'lower': return [`${A(0)}.lower()`, P.call];
      case 'trim': return [`${A(0)}.strip()`, P.call];
      case 'words': return [`${A(0)}.split()`, P.call];
      case 'str': return [t0 === 'text' ? a[0] : `str(${a[0]})`, P.call];
      case 'num': return [`float(${a[0]})`, P.call];
      case 'int': return [`int(${a[0]})`, P.call];
      case 'contains': return [`${this.ex(e.args[1], P.add)} in ${this.ex(e.args[0], P.add)}`, P.cmp];
      case 'starts': return [`${A(0)}.startswith(${a[1]})`, P.call];
      case 'ends': return [`${A(0)}.endswith(${a[1]})`, P.call];
      case 'empty': return [`len(${a[0]}) == 0`, P.cmp];
      case 'even': return [`${this.ex(e.args[0], P.mul)} % 2 == 0`, P.cmp];
      case 'odd': return [`${this.ex(e.args[0], P.mul)} % 2 == 1`, P.cmp];
      case 'divisible': return [`${this.ex(e.args[0], P.mul)} % ${this.ex(e.args[1], P.mul + 1)} == 0`, P.cmp];
      case 'between': return [`${this.ex(e.args[1], P.add)} <= ${this.ex(e.args[0], P.add)} <= ${this.ex(e.args[2], P.add)}`, P.cmp];
      case 'randint': this.imports.add('random'); return [`random.randint(${a[0]}, ${a[1]})`, P.call];
      case 'random': this.imports.add('random'); return ['random.random()', P.call];
      case 'choice': this.imports.add('random'); return [`random.choice(${a[0]})`, P.call];
      case 'max2': return [`max(${a[0]}, ${a[1]})`, P.call];
      case 'min2': return [`min(${a[0]}, ${a[1]})`, P.call];
      default: NO();
    }
  }
}

// ---------------------------------------------------------------- the brace languages share most of their expressions

class Braces extends Base {
  semi = ';';
  open(head) { this.line(`${head} {`); }
  close(src = null) { this.line('}', src); }
  blockOf(head, list) { this.open(head); this.body(list); this.close(); }
  s_if(n) {
    n.branches.forEach((b, i) => {
      this.src = n.line;
      if (i === 0) this.line(`if (${this.ex(b.cond)}) {`); else this.line(`} else if (${this.ex(b.cond)}) {`, n.line);
      this.body(b.body);
    });
    if (n.other) { this.line('} else {', n.line); this.body(n.other); }
    this.line('}', n.line);
  }
  s_while(n) { this.blockOf(`while (${this.ex(n.cond)})`, n.body); }
  s_forever(n) { this.blockOf('while (true)', n.body); }
  s_break() { this.line('break;'); }
  s_continue() { this.line('continue;'); }
  s_return(n) { this.line(n.value ? `return ${this.ret(n.value)};` : 'return;'); }
  ret(e) { return this.ex(e); }
  s_call(n) { this.line(`${this.ex(n.call)};`); }
  s_comment(n) { this.line(`// ${n.text}`); }
  s_unknown(n) { this.line(`// TODO: ${n.text}`); }
  cmt = '//';
  e_num(e) { return [this.num(e), P.atom]; }
  e_bin(e) {
    const p = { '+': P.add, '-': P.add, '*': P.mul, '/': P.mul, '%': P.mul, '**': P.pow }[e.op];
    if (e.op === '**') return this.pow(e);
    if (e.op === '/' && e.a.ty === 'int' && e.b.ty === 'int') return this.realDiv(e);
    if (e.op === '+' && (e.a.ty === 'text' || e.b.ty === 'text')) return this.concat(e);
    return [`${this.ex(e.a, p)} ${e.op} ${this.ex(e.b, p + 1)}`, p];
  }
  realDiv(e) { return [`${this.ex(e.a, P.mul)} / ${this.ex(e.b, P.mul + 1)}`, P.mul]; }
  concat(e) { return [`${this.ex(e.a, P.add)} + ${this.ex(e.b, P.add + 1)}`, P.add]; }
  pow(e) { return [`Math.pow(${this.ex(e.a)}, ${this.ex(e.b)})`, P.call]; }
  e_cmp(e) { return [`${this.ex(e.a, P.add)} ${e.op} ${this.ex(e.b, P.add)}`, P.cmp]; }
  e_logic(e) { const p = e.op === 'or' ? P.or : P.and; return [`${this.ex(e.a, p)} ${e.op === 'or' ? '||' : '&&'} ${this.ex(e.b, p + 1)}`, p]; }
  e_not(e) { return [`!${this.ex(e.a, P.neg)}`, P.neg]; }
  e_item(e) { return [`${this.ex(e.list, P.call)}[${this.idx(e.index)}]`, P.call]; }
  e_elemValue() { NO(); }
  between(e) { const a = this.ex(e.args[0], P.add); return [`${a} >= ${this.ex(e.args[1], P.add)} && ${a} <= ${this.ex(e.args[2], P.add)}`, P.and]; }
  // a for loop that counts: up or down, by one or by a step
  rangeHead(n, decl) {
    const i = this.id(n.name), a = this.ex(n.from), b = this.ex(n.to), s = n.step ? this.ex(n.step, P.mul) : null;
    return n.down ? `for (${decl}${i} = ${a}; ${i} >= ${b}; ${s ? `${i} -= ${s}` : `${i}--`})` : `for (${decl}${i} = ${a}; ${i} <= ${b}; ${s ? `${i} += ${s}` : `${i}++`})`;
  }
}

// ---------------------------------------------------------------- JavaScript

class JavaScript extends Braces {
  lang = 'javascript';
  cased = camel;
  reserved = words('break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return super switch this throw try typeof var void while with yield await enum implements interface package private protected public static null true false undefined NaN Infinity eval arguments prompt alert console Math String Number Array Object JSON parseInt parseFloat sleep');
  get unit() { return '  '; }
  program() {
    const funcs = this.prog.body.filter(n => n.k === 'func'), main = this.prog.body.filter(n => n.k !== 'func');
    const wrap = this.info.mainAsync;
    if (this.info.uses.has('sleep')) { this.line('const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));', null); this.blank(); }
    for (const f of funcs) { this.st(f); this.blank(); }
    if (wrap) { this.line('async function main() {', null); this.depth++; }
    this.hoist('');
    for (const s of main) this.st(s);
    if (wrap) { this.depth--; this.line('}', null); this.blank(); this.line('main();', null); }
    while (this.out.length && this.out.at(-1).text === '') this.out.pop();
  }
  // names first given a value inside an if or a loop are declared at the top, so the code after the block can still use them
  hoist(scope) {
    for (const [name, v] of this.info.scopes.get(scope) || []) {
      if (v.loop || v.param || !v.first || v.depth === 0) continue;
      if (scope && this.isShared(name)) continue;
      this.line(this.hoistDecl(name, v.type), v.first.line);
    }
  }
  hoistDecl(name) { return `let ${this.id(name)};`; }
  decl(n, type) { return n.decl && this.v(n.name)?.depth === 0 ? 'let ' : ''; }
  s_print(n) { this.line(`console.log(${n.values.map(x => this.ex(x)).join(', ')});`); }
  s_assign(n) { this.line(`${this.decl(n)}${this.id(n.name)}${this.ann(n.name, n)} = ${this.ex(n.value)};`); }
  ann() { return ''; }
  s_update(n) {
    const x = this.id(n.name);
    if (n.list && n.op === '+') return this.line(`${x}.push(${this.ex(n.value)});`);
    this.line(`${x} ${n.op}= ${this.ex(n.value)};`);
  }
  s_remove(n) { const x = this.id(n.list); this.line(`${x}.splice(${x}.indexOf(${this.ex(n.value)}), 1);`); }
  s_sort(n) {
    const x = this.id(n.list), numeric = isNum(elemOf(n.vtype));
    this.line(numeric ? `${x}.sort((a, b) => ${n.desc ? 'b - a' : 'a - b'});` : n.desc ? `${x}.sort().reverse();` : `${x}.sort();`);
  }
  s_reverse(n) { this.line(`${this.id(n.list)}.reverse();`); }
  s_clear(n) { const x = this.id(n.name); this.line(isList(n.vtype) ? `${x}.length = 0;` : n.vtype === 'text' ? `${x} = "";` : `${x} = 0;`); }
  s_setField(n) { this.line(`${this.id(n.obj)}.${this.field(n.field)} = ${this.ex(n.value)};`); }
  s_setItem(n) { this.line(`${this.id(n.list)}[${this.idx(n.index)}] = ${this.ex(n.value)};`); }
  s_repeat(n) {
    const c = this.counter(); this.counters.push(c);
    this.blockOf(`for (let ${c} = 0; ${c} < ${this.ex(n.count)}; ${c}++)`, n.body);
    this.counters.pop();
  }
  s_range(n) { this.blockOf(this.rangeHead(n, 'let '), n.body); }
  s_each(n) { this.blockOf(`for (const ${this.id(n.name)} of ${this.ex(n.list)})`, n.body); }
  s_func(n) {
    const f = this.info.funcs.get(n.name);
    this.scope = n.name;
    this.line(`${f.async ? 'async ' : ''}function ${this.fid(n.name)}(${this.params(n, f)})${this.retAnn(f)} {`);
    this.depth++; this.hoist(n.name); this.depth--;
    this.body(n.body);
    this.line('}');
    this.scope = '';
  }
  params(n) { return n.params.map(p => this.id(p)).join(', '); }
  retAnn() { return ''; }
  s_ask(n) {
    const p = this.ex(this.promptText(n.prompt));
    const read = this.read(p);
    this.line(`${this.decl(n)}${this.id(n.name)}${this.ann(n.name, n)} = ${n.as === 'int' ? `parseInt(${read}, 10)` : n.as === 'float' ? `Number(${read})` : read};`);
  }
  read(p) { return `prompt(${p})`; }
  s_wait(n) { this.line(`await sleep(${this.ex(n.seconds, P.mul)} * 1000);`); }
  s_try(n) { this.line('try {'); this.body(n.body); this.line('} catch (error) {', n.line); this.body(n.handler); this.line('}', n.line); }
  s_fail(n) { this.line(`throw new Error(${this.ex(n.message)});`); }
  e_str(e) {
    if (e.parts.every(p => typeof p === 'string')) return [this.q(e.parts.join('')), P.atom];
    return ['`' + e.parts.map(p => (typeof p === 'string' ? p.replace(/[`\\]/g, '\\$&').replace(/\$\{/g, '\\${') : `\${${this.ex(p)}}`)).join('') + '`', P.atom];
  }
  e_null() { return ['null', P.atom]; }
  e_error() { return ['error.message', P.call]; }
  pow(e) { return [`${this.ex(e.a, P.pow + 1)} ** ${this.ex(e.b, P.pow)}`, P.pow]; }
  e_cmp(e) { return [`${this.ex(e.a, P.add)} ${e.op === '==' ? '===' : e.op === '!=' ? '!==' : e.op} ${this.ex(e.b, P.add)}`, P.cmp]; }
  e_record(e) { return [`{ ${e.pairs.map(p => `${this.field(p.field)}: ${this.ex(p.value)}`).join(', ')} }`, P.atom]; }
  e_call(e) {
    const f = this.info.funcs.get(e.name);
    const c = `${this.fid(e.name)}(${e.args.map(a => this.ex(a)).join(', ')})`;
    return f?.async ? [`await ${c}`, P.neg] : [c, P.call];
  }
  e_field(e) { return [`${this.ex(e.obj, P.call)}.${this.field(e.field)}`, P.call]; }
  e_last(e) { return [`${this.ex(e.list, P.call)}.at(-1)`, P.call]; }
  e_fn(e) {
    const a = e.args.map(x => this.ex(x)), A = i => this.ex(e.args[i], P.call);
    const total = `${A(0)}.reduce((a, b) => a + b, 0)`;
    switch (e.f) {
      case 'len': return [`${A(0)}.length`, P.call];
      case 'sum': return [total, P.call];
      case 'max': return [`Math.max(...${A(0)})`, P.call];
      case 'min': return [`Math.min(...${A(0)})`, P.call];
      case 'avg': return [`${total} / ${A(0)}.length`, P.mul];
      case 'sqrt': return [`Math.sqrt(${a[0]})`, P.call];
      case 'abs': return [`Math.abs(${a[0]})`, P.call];
      case 'round': return a.length > 1 ? [`Number(${A(0)}.toFixed(${a[1]}))`, P.call] : [`Math.round(${a[0]})`, P.call];
      case 'upper': return [`${A(0)}.toUpperCase()`, P.call];
      case 'lower': return [`${A(0)}.toLowerCase()`, P.call];
      case 'trim': return [`${A(0)}.trim()`, P.call];
      case 'words': return [`${A(0)}.trim().split(/\\s+/)`, P.call];
      case 'str': return [e.args[0].ty === 'text' ? a[0] : `String(${a[0]})`, P.call];
      case 'num': return [`Number(${a[0]})`, P.call];
      case 'int': return [e.args[0].ty === 'text' ? `parseInt(${a[0]}, 10)` : `Math.trunc(${a[0]})`, P.call];
      case 'contains': return [`${A(0)}.includes(${a[1]})`, P.call];
      case 'starts': return [`${A(0)}.startsWith(${a[1]})`, P.call];
      case 'ends': return [`${A(0)}.endsWith(${a[1]})`, P.call];
      case 'empty': return [`${A(0)}.length === 0`, P.cmp];
      case 'even': return [`${this.ex(e.args[0], P.mul)} % 2 === 0`, P.cmp];
      case 'odd': return [`${this.ex(e.args[0], P.mul)} % 2 !== 0`, P.cmp];
      case 'divisible': return [`${this.ex(e.args[0], P.mul)} % ${this.ex(e.args[1], P.mul + 1)} === 0`, P.cmp];
      case 'between': return this.between(e);
      case 'randint': return [`Math.floor(Math.random() * (${this.ex(e.args[1], P.add)} - ${this.ex(e.args[0], P.add + 1)} + 1)) + ${this.ex(e.args[0], P.add + 1)}`, P.add];
      case 'random': return ['Math.random()', P.call];
      case 'choice': return [`${A(0)}[Math.floor(Math.random() * ${A(0)}.length)]`, P.call];
      case 'max2': return [`Math.max(${a[0]}, ${a[1]})`, P.call];
      case 'min2': return [`Math.min(${a[0]}, ${a[1]})`, P.call];
      default: NO();
    }
  }
}

// ---------------------------------------------------------------- TypeScript: JavaScript with the types written down

class TypeScript extends JavaScript {
  lang = 'typescript';
  T(t) {
    if (t === 'int' || t === 'float') return 'number';
    if (t === 'text') return 'string';
    if (t === 'bool') return 'boolean';
    if (t === 'void') return 'void';
    if (isList(t)) return `${this.T(elemOf(t))}[]`;
    if (t && t.startsWith('rec:')) return this.recType(t.slice(4));
    return 'any';
  }
  program() {
    for (const [name, fields] of this.info.records) {
      this.line(`interface ${this.recType(name)} {`, null);
      for (const [f, t] of fields) this.line(`  ${this.field(f)}: ${this.T(t)};`, null);
      this.line('}', null); this.blank();
    }
    super.program();
  }
  hoistDecl(name, type) { return `let ${this.id(name)}: ${this.T(type)} = ${this.zero(type)};`; }
  zero(t) { return t === 'int' || t === 'float' ? '0' : t === 'text' ? '""' : t === 'bool' ? 'false' : isList(t) ? '[]' : 'null as any'; }
  ann(name, n) { return n.decl && this.v(name)?.depth === 0 && /^list:any$|^null$/.test(this.v(name).type) === false ? `: ${this.T(this.v(name).type)}` : ''; }
  params(n, f) { return n.params.map((p, i) => `${this.id(p)}: ${this.T(f.params[i].type)}`).join(', '); }
  retAnn(f) { const r = f.ret || 'void'; return `: ${f.async ? `Promise<${this.T(r)}>` : this.T(r)}`; }
  read(p) { return `(prompt(${p}) ?? "")`; }
}

// ---------------------------------------------------------------- Ruby

class Ruby extends Base {
  lang = 'ruby'; cmt = '#';
  cased = snake;
  reserved = words('alias and begin break case class def defined do else elsif end ensure false for if in module next nil not or redo rescue retry return self super then true undef unless until when while yield puts print gets rand sleep loop');
  get unit() { return '  '; }
  id(k) { const s = super.id(k); return this.isShared(k) ? '$' + s : s; }
  program() {
    const funcs = this.prog.body.filter(n => n.k === 'func'), main = this.prog.body.filter(n => n.k !== 'func');
    for (const f of funcs) { this.st(f); this.blank(); }
    for (const s of main) this.st(s);
    while (this.out.length && this.out.at(-1).text === '') this.out.pop();
  }
  end() { this.line('end', null); }
  s_print(n) {
    if (n.values.length === 1 && isList(n.values[0].ty)) return this.line(`p ${this.ex(n.values[0])}`);
    this.line(n.values.length > 1 ? `puts [${n.values.map(x => this.ex(x)).join(', ')}].join(" ")` : n.values.length ? `puts ${this.ex(n.values[0])}` : 'puts');
  }
  s_assign(n) { this.line(`${this.id(n.name)} = ${this.ex(n.value)}`); }
  s_update(n) {
    const x = this.id(n.name);
    if (n.list && n.op === '+') return this.line(`${x} << ${this.ex(n.value)}`);
    if (n.text && n.op === '+') return this.line(`${x} += ${this.text(n.value)}`);
    if (n.op === '/' && n.vtype !== 'float') return this.line(`${x} = ${x}.to_f / ${this.ex(n.value, P.mul + 1)}`);
    this.line(`${x} ${n.op}= ${this.ex(n.value)}`);
  }
  s_remove(n) { const x = this.id(n.list); this.line(`${x}.delete_at(${x}.index(${this.ex(n.value)}))`); }
  s_sort(n) { const x = this.id(n.list); this.line(n.desc ? `${x}.sort!.reverse!` : `${x}.sort!`); }
  s_reverse(n) { this.line(`${this.id(n.list)}.reverse!`); }
  s_clear(n) { const x = this.id(n.name); this.line(isList(n.vtype) ? `${x}.clear` : n.vtype === 'text' ? `${x} = ""` : `${x} = 0`); }
  s_setField(n) { this.line(`${this.id(n.obj)}[:${this.field(n.field)}] = ${this.ex(n.value)}`); }
  s_setItem(n) { this.line(`${this.id(n.list)}[${this.idx(n.index)}] = ${this.ex(n.value)}`); }
  s_if(n) {
    n.branches.forEach((b, i) => { this.src = n.line; this.line(`${i ? 'elsif' : 'if'} ${this.ex(b.cond)}`); this.body(b.body); });
    if (n.other) { this.line('else', n.line); this.body(n.other); }
    this.end();
  }
  s_repeat(n) { this.line(`${this.ex(n.count, P.call)}.times do`); this.body(n.body); this.end(); }
  s_range(n) {
    const a = this.ex(n.from, P.call), b = this.ex(n.to), i = this.id(n.name);
    if (n.down) this.line(n.step ? `${a}.step(${b}, -${this.ex(n.step, P.neg)}) do |${i}|` : `${a}.downto(${b}) do |${i}|`);
    else this.line(n.step ? `${a}.step(${b}, ${this.ex(n.step)}) do |${i}|` : `(${this.ex(n.from)}..${b}).each do |${i}|`);
    this.body(n.body); this.end();
  }
  s_each(n) { this.line(`${this.ex(n.list, P.call)}.each do |${this.id(n.name)}|`); this.body(n.body); this.end(); }
  s_while(n) { this.line(`while ${this.ex(n.cond)}`); this.body(n.body); this.end(); }
  s_forever(n) { this.line('loop do'); this.body(n.body); this.end(); }
  s_break() { this.line('break'); }
  s_continue() { this.line('next'); }
  s_func(n) {
    this.scope = n.name;
    this.line(`def ${this.fid(n.name)}${n.params.length ? `(${n.params.map(p => this.id(p)).join(', ')})` : ''}`);
    this.body(n.body); this.end();
    this.scope = '';
  }
  s_return(n) { this.line(n.value ? `return ${this.ex(n.value)}` : 'return'); }
  s_call(n) { this.line(this.ex(n.call)); }
  s_ask(n) {
    this.line(`print ${this.ex(this.promptText(n.prompt))}`);
    this.line(`${this.id(n.name)} = gets.chomp${n.as === 'int' ? '.to_i' : n.as === 'float' ? '.to_f' : ''}`);
  }
  s_wait(n) { this.line(`sleep(${this.ex(n.seconds)})`); }
  s_try(n) { this.line('begin'); this.body(n.body); this.line('rescue => error', n.line); this.body(n.handler); this.end(); }
  s_fail(n) { this.line(`raise ${this.ex(n.message)}`); }
  text(e) { return e.ty === 'text' ? this.ex(e, P.add) : `${this.ex(e, P.call)}.to_s`; }
  e_num(e) { return [this.num(e), P.atom]; }
  e_str(e) {
    if (e.parts.every(p => typeof p === 'string')) return [this.q(e.parts.join('')), P.atom];
    return [`"${e.parts.map(p => (typeof p === 'string' ? JSON.stringify(p).slice(1, -1).replace(/#\{/g, '\\#{') : `#{${this.ex(p)}}`)).join('')}"`, P.atom];
  }
  e_null() { return ['nil', P.atom]; }
  e_error() { return ['error.message', P.call]; }
  e_bin(e) {
    const p = { '+': P.add, '-': P.add, '*': P.mul, '/': P.mul, '%': P.mul, '**': P.pow }[e.op];
    if (e.op === '+' && (e.a.ty === 'text' || e.b.ty === 'text')) return [`${this.text(e.a)} + ${this.text(e.b)}`, P.add];
    if (e.op === '/' && e.a.ty === 'int' && e.b.ty === 'int') return [`${this.ex(e.a, P.call)}.to_f / ${this.ex(e.b, P.mul + 1)}`, P.mul];
    if (e.op === '**') return [`${this.ex(e.a, p + 1)} ** ${this.ex(e.b, p)}`, p];
    return [`${this.ex(e.a, p)} ${e.op} ${this.ex(e.b, p + 1)}`, p];
  }
  e_cmp(e) { return [`${this.ex(e.a, P.add)} ${e.op} ${this.ex(e.b, P.add)}`, P.cmp]; }
  e_logic(e) { const p = e.op === 'or' ? P.or : P.and; return [`${this.ex(e.a, p)} ${e.op === 'or' ? '||' : '&&'} ${this.ex(e.b, p + 1)}`, p]; }
  e_not(e) { return [`!${this.ex(e.a, P.neg)}`, P.neg]; }
  e_record(e) { return [`{ ${e.pairs.map(p => `${this.field(p.field)}: ${this.ex(p.value)}`).join(', ')} }`, P.atom]; }
  e_call(e) { return [`${this.fid(e.name)}(${e.args.map(a => this.ex(a)).join(', ')})`, P.call]; }
  e_field(e) { return [`${this.ex(e.obj, P.call)}[:${this.field(e.field)}]`, P.call]; }
  e_item(e) { return [`${this.ex(e.list, P.call)}[${this.idx(e.index)}]`, P.call]; }
  e_last(e) { return [`${this.ex(e.list, P.call)}.last`, P.call]; }
  e_elemValue() { NO(); }
  e_fn(e) {
    const a = e.args.map(x => this.ex(x)), A = i => this.ex(e.args[i], P.call);
    switch (e.f) {
      case 'len': return [`${A(0)}.length`, P.call];
      case 'sum': return [`${A(0)}.sum`, P.call];
      case 'max': return [`${A(0)}.max`, P.call];
      case 'min': return [`${A(0)}.min`, P.call];
      case 'avg': return [`${A(0)}.sum.to_f / ${A(0)}.length`, P.mul];
      case 'sqrt': return [`Math.sqrt(${a[0]})`, P.call];
      case 'abs': return [`${A(0)}.abs`, P.call];
      case 'round': return [a.length > 1 ? `${A(0)}.round(${a[1]})` : `${A(0)}.round`, P.call];
      case 'upper': return [`${A(0)}.upcase`, P.call];
      case 'lower': return [`${A(0)}.downcase`, P.call];
      case 'trim': return [`${A(0)}.strip`, P.call];
      case 'words': return [`${A(0)}.split`, P.call];
      case 'str': return [`${A(0)}.to_s`, P.call];
      case 'num': return [`${A(0)}.to_f`, P.call];
      case 'int': return [`${A(0)}.to_i`, P.call];
      case 'contains': return [`${A(0)}.include?(${a[1]})`, P.call];
      case 'starts': return [`${A(0)}.start_with?(${a[1]})`, P.call];
      case 'ends': return [`${A(0)}.end_with?(${a[1]})`, P.call];
      case 'empty': return [`${A(0)}.empty?`, P.call];
      case 'even': return [`${A(0)}.even?`, P.call];
      case 'odd': return [`${A(0)}.odd?`, P.call];
      case 'divisible': return [`${this.ex(e.args[0], P.mul)} % ${this.ex(e.args[1], P.mul + 1)} == 0`, P.cmp];
      case 'between': return [`${A(0)}.between?(${a[1]}, ${a[2]})`, P.call];
      case 'randint': return [`rand(${a[0]}..${a[1]})`, P.call];
      case 'random': return ['rand', P.call];
      case 'choice': return [`${A(0)}.sample`, P.call];
      case 'max2': return [`[${a[0]}, ${a[1]}].max`, P.call];
      case 'min2': return [`[${a[0]}, ${a[1]}].min`, P.call];
      default: NO();
    }
  }
}

// ---------------------------------------------------------------- PHP

class PHP extends Braces {
  lang = 'php';
  cased = camel;
  reserved = new Set();
  id(k) { let s = camel(k); if (/^\d/.test(s)) s = '_' + s; return '$' + (s === 'this' ? 'this_' : s); }
  fid(k) { const s = camel(k); return ['list', 'echo', 'print', 'array', 'function', 'empty', 'isset', 'count', 'sort', 'max', 'min', 'round', 'abs', 'sqrt', 'rand', 'sleep'].includes(s) ? s + 'It' : s; }
  program() {
    this.line('<?php', null); this.blank();
    const funcs = this.prog.body.filter(n => n.k === 'func'), main = this.prog.body.filter(n => n.k !== 'func');
    for (const f of funcs) { this.st(f); this.blank(); }
    for (const s of main) this.st(s);
    while (this.out.length && this.out.at(-1).text === '') this.out.pop();
  }
  s_print(n) {
    if (n.values.length === 1 && isList(n.values[0].ty)) return this.line(`echo "[" . implode(", ", ${this.ex(n.values[0])}) . "]\\n";`);
    this.line(`echo ${n.values.length ? n.values.map(x => this.ex(x, P.add + 1)).join(' . " " . ') + ' . "\\n"' : '"\\n"'};`);
  }
  s_assign(n) { this.line(`${this.id(n.name)} = ${this.ex(n.value)};`); }
  s_update(n) {
    const x = this.id(n.name);
    if (n.list && n.op === '+') return this.line(`${x}[] = ${this.ex(n.value)};`);
    if (n.text && n.op === '+') return this.line(`${x} .= ${this.ex(n.value)};`);
    this.line(`${x} ${n.op}= ${this.ex(n.value)};`);
  }
  s_remove(n) { const x = this.id(n.list); this.line(`array_splice(${x}, array_search(${this.ex(n.value)}, ${x}), 1);`); }
  s_sort(n) { this.line(`${n.desc ? 'rsort' : 'sort'}(${this.id(n.list)});`); }
  s_reverse(n) { const x = this.id(n.list); this.line(`${x} = array_reverse(${x});`); }
  s_clear(n) { const x = this.id(n.name); this.line(isList(n.vtype) ? `${x} = [];` : n.vtype === 'text' ? `${x} = "";` : `${x} = 0;`); }
  s_setField(n) { this.line(`${this.id(n.obj)}[${this.q(n.field)}] = ${this.ex(n.value)};`); }
  s_setItem(n) { this.line(`${this.id(n.list)}[${this.idx(n.index)}] = ${this.ex(n.value)};`); }
  s_repeat(n) { const c = '$' + this.counter(); this.counters.push(c.slice(1)); this.blockOf(`for (${c} = 0; ${c} < ${this.ex(n.count)}; ${c}++)`, n.body); this.counters.pop(); }
  s_range(n) { this.blockOf(this.rangeHead(n, ''), n.body); }
  s_each(n) { this.blockOf(`foreach (${this.ex(n.list)} as ${this.id(n.name)})`, n.body); }
  s_func(n) {
    const f = this.info.funcs.get(n.name);
    this.scope = n.name;
    this.line(`function ${this.fid(n.name)}(${n.params.map(p => this.id(p)).join(', ')}) {`);
    this.depth++;
    if (f.globals.size) this.line(`global ${[...f.globals].map(g => this.id(g)).join(', ')};`);
    this.depth--;
    this.body(n.body);
    this.line('}');
    this.scope = '';
  }
  s_ask(n) {
    const read = `readline(${this.ex(this.promptText(n.prompt))})`;
    this.line(`${this.id(n.name)} = ${n.as === 'int' ? `(int) ${read}` : n.as === 'float' ? `(float) ${read}` : read};`);
  }
  s_wait(n) { this.line(`usleep((int) (${this.ex(n.seconds, P.mul)} * 1000000));`); }
  s_try(n) { this.line('try {'); this.body(n.body); this.line('} catch (Exception $error) {', n.line); this.body(n.handler); this.line('}', n.line); }
  s_fail(n) { this.line(`throw new Exception(${this.ex(n.message)});`); }
  e_str(e) {
    if (e.parts.every(p => typeof p === 'string')) return [this.q(e.parts.join('')).replace(/\$/g, '\\$'), P.atom];
    return [e.parts.map(p => (typeof p === 'string' ? this.q(p).replace(/\$/g, '\\$') : this.ex(p, P.add + 1))).join(' . '), P.add];
  }
  e_null() { return ['null', P.atom]; }
  e_error() { return ['$error->getMessage()', P.call]; }
  concat(e) { return [`${this.ex(e.a, P.add)} . ${this.ex(e.b, P.add + 1)}`, P.add]; }
  pow(e) { return [`${this.ex(e.a, P.pow + 1)} ** ${this.ex(e.b, P.pow)}`, P.pow]; }
  e_record(e) { return [`[${e.pairs.map(p => `${this.q(p.field)} => ${this.ex(p.value)}`).join(', ')}]`, P.atom]; }
  e_call(e) { return [`${this.fid(e.name)}(${e.args.map(a => this.ex(a)).join(', ')})`, P.call]; }
  e_field(e) { return [`${this.ex(e.obj, P.call)}[${this.q(e.field)}]`, P.call]; }
  e_last(e) { return [`end(${this.ex(e.list)})`, P.call]; }
  e_fn(e) {
    const a = e.args.map(x => this.ex(x)), t0 = e.args[0]?.ty;
    switch (e.f) {
      case 'len': return [t0 === 'text' ? `strlen(${a[0]})` : `count(${a[0]})`, P.call];
      case 'sum': return [`array_sum(${a[0]})`, P.call];
      case 'max': case 'min': case 'sqrt': case 'abs': return [`${e.f}(${a[0]})`, P.call];
      case 'avg': return [`array_sum(${a[0]}) / count(${a[0]})`, P.mul];
      case 'round': return [a.length > 1 ? `round(${a[0]}, ${a[1]})` : `(int) round(${a[0]})`, a.length > 1 ? P.call : P.neg];
      case 'upper': return [`strtoupper(${a[0]})`, P.call];
      case 'lower': return [`strtolower(${a[0]})`, P.call];
      case 'trim': return [`trim(${a[0]})`, P.call];
      case 'words': return [`preg_split('/\\s+/', trim(${a[0]}))`, P.call];
      case 'str': return [`strval(${a[0]})`, P.call];
      case 'num': return [`floatval(${a[0]})`, P.call];
      case 'int': return [`intval(${a[0]})`, P.call];
      case 'contains': return [t0 === 'text' ? `str_contains(${a[0]}, ${a[1]})` : `in_array(${a[1]}, ${a[0]})`, P.call];
      case 'starts': return [`str_starts_with(${a[0]}, ${a[1]})`, P.call];
      case 'ends': return [`str_ends_with(${a[0]}, ${a[1]})`, P.call];
      case 'empty': return [t0 === 'text' ? `${a[0]} === ""` : `count(${a[0]}) === 0`, P.cmp];
      case 'even': return [`${this.ex(e.args[0], P.mul)} % 2 == 0`, P.cmp];
      case 'odd': return [`${this.ex(e.args[0], P.mul)} % 2 != 0`, P.cmp];
      case 'divisible': return [`${this.ex(e.args[0], P.mul)} % ${this.ex(e.args[1], P.mul + 1)} == 0`, P.cmp];
      case 'between': return this.between(e);
      case 'randint': return [`rand(${a[0]}, ${a[1]})`, P.call];
      case 'random': return ['mt_rand() / mt_getrandmax()', P.mul];
      case 'choice': return [`${a[0]}[array_rand(${a[0]})]`, P.call];
      case 'max2': return [`max(${a[0]}, ${a[1]})`, P.call];
      case 'min2': return [`min(${a[0]}, ${a[1]})`, P.call];
      default: NO();
    }
  }
}

// ---------------------------------------------------------------- typed languages: every name is declared with its type

class Typed extends Braces {
  hoistAll(scope) {
    for (const [name, v] of this.info.scopes.get(scope) || []) {
      if (v.loop || v.param || !v.first || v.depth === 0) continue;
      if (this.isShared(name)) continue;
      this.line(`${this.declare(name, v.type, this.zero(v.type))}`, v.first.line);
    }
  }
  needsDecl(n) { return n.decl && this.v(n.name)?.depth === 0 && !this.isShared(n.name); }
  typeOrNo(t) { if (!t || t === 'any' || t === 'null' || t === 'list:any') throw new Unsupported(`unknown type for ${t}`); return this.T(t); }
  s_assign(n) {
    const t = this.v(n.name)?.type;
    const val = this.conv(n.value, t);
    if (this.needsDecl(n)) this.line(this.declare(n.name, t, val));
    else this.line(`${this.id(n.name)} = ${val};`);
  }
  // a whole number used where a decimal is wanted (Go and Rust ask for this to be written out)
  conv(e, want) { return this.ex(e); }
  s_ask(n) {
    this.askLines(n, this.ex(this.promptText(n.prompt)));
  }
  s_repeat(n) {
    const c = this.counter(); this.counters.push(c);
    this.blockOf(this.repeatHead(c, this.ex(n.count)), n.body);
    this.counters.pop();
  }
  s_range(n) { this.blockOf(this.rangeHead(n, `${this.T(this.v(n.name)?.type || 'int')} `), n.body); }
  realDiv(e) { return [`(double) ${this.ex(e.a, P.neg)} / ${this.ex(e.b, P.mul + 1)}`, P.mul]; }
  powType(e, code) { return e.ty === 'int' ? [`(int) ${code}`, P.neg] : [code, P.call]; }
}

// ---------------------------------------------------------------- Java

class Java extends Typed {
  lang = 'java';
  cased = camel;
  reserved = words('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null var record yield input random');
  T(t) {
    if (t === 'int') return 'int'; if (t === 'float') return 'double'; if (t === 'text') return 'String'; if (t === 'bool') return 'boolean'; if (t === 'void') return 'void';
    if (isList(t)) return `ArrayList<${this.box(elemOf(t))}>`;
    if (t && t.startsWith('rec:')) return this.recType(t.slice(4));
    return 'Object';
  }
  box(t) { return { int: 'Integer', float: 'Double', bool: 'Boolean', text: 'String' }[t] || this.T(t); }
  zero(t) { return t === 'int' ? '0' : t === 'float' ? '0.0' : t === 'text' ? '""' : t === 'bool' ? 'false' : isList(t) ? 'new ArrayList<>()' : 'null'; }
  declare(name, t, val) { return `${this.typeOrNo(t)} ${this.id(name)} = ${val};`; }
  program() {
    const funcs = this.prog.body.filter(n => n.k === 'func'), main = this.prog.body.filter(n => n.k !== 'func');
    this.depth = 1;
    const fields = [];
    for (const name of this.info.sharedGlobals) { const v = this.info.scopes.get('').get(name); fields.push(`static ${this.typeOrNo(v.type)} ${this.id(name)} = ${this.zero(v.type)};`); }
    const bodyStart = this.out.length;
    for (const [name, fs] of this.info.records) {
      this.line(`static class ${this.recType(name)} {`, null); this.depth++;
      const init = [...fs].filter(([f]) => true);
      for (const [f, t] of init) this.line(`${this.typeOrNo(t)} ${this.field(f)};`, null);
      this.line(`${this.recType(name)}(${init.map(([f, t]) => `${this.T(t)} ${this.field(f)}`).join(', ')}) {`, null); this.depth++;
      for (const [f] of init) this.line(`this.${this.field(f)} = ${this.field(f)};`, null);
      this.depth--; this.line('}', null);
      // printed the way Python prints a dictionary, so "say pet" shows what is in it
      this.line('public String toString() {', null); this.depth++;
      this.line(`return ${recordText(init, f => this.field(f))};`, null);
      this.depth--; this.line('}', null);
      this.depth--; this.line('}', null); this.blank();
    }
    for (const f of funcs) { this.st(f); this.blank(); }
    this.line(`public static void main(String[] args)${this.info.mainThrows || this.info.uses.has('sleep') ? ' throws Exception' : ''} {`, null);
    this.depth++; this.hoistAll('');
    for (const s of main) this.st(s);
    this.depth--; this.line('}', null);
    this.depth = 0;
    const head = [];
    const imp = [...this.imports].sort();
    if (imp.length) { for (const i of imp) head.push(`import ${i};`); head.push(''); }
    head.push('public class Main {');
    const extra = [];
    if (this.helpers.has('scanner')) extra.push('    static Scanner input = new Scanner(System.in);');
    if (this.helpers.has('random')) extra.push('    static Random random = new Random();');
    for (const f of fields) extra.push('    ' + f);
    if (extra.length) extra.push('');
    this.out = [...head.map(text => ({ text, src: null })), ...extra.map(text => ({ text, src: null })), ...this.out.slice(0, bodyStart), ...this.out.slice(bodyStart), { text: '}', src: null }];
  }
  s_print(n) {
    const parts = n.values.map(x => this.ex(x, n.values.length > 1 ? P.add + 1 : 0));
    this.line(`System.out.println(${parts.length > 1 ? parts.join(' + " " + ') : parts[0] || ''});`);
  }
  s_update(n) {
    const x = this.id(n.name);
    if (n.list && n.op === '+') return this.line(`${x}.add(${this.conv(n.value, n.elem)});`);
    this.line(`${x} ${n.op}= ${this.ex(n.value)};`);
  }
  s_remove(n) {
    const t = elemOf(n.vtype), v = this.ex(n.value);
    this.line(`${this.id(n.list)}.remove(${t === 'int' ? `Integer.valueOf(${v})` : t === 'float' ? `Double.valueOf(${v})` : v});`);
  }
  s_sort(n) { this.imports.add('java.util.Collections'); this.line(n.desc ? `${this.id(n.list)}.sort(Collections.reverseOrder());` : `Collections.sort(${this.id(n.list)});`); }
  s_reverse(n) { this.imports.add('java.util.Collections'); this.line(`Collections.reverse(${this.id(n.list)});`); }
  s_clear(n) { const x = this.id(n.name); this.line(isList(n.vtype) ? `${x}.clear();` : n.vtype === 'text' ? `${x} = "";` : `${x} = 0;`); }
  s_setField(n) { this.line(`${this.id(n.obj)}.${this.field(n.field)} = ${this.ex(n.value)};`); }
  s_setItem(n) { this.line(`${this.id(n.list)}.set(${this.idx(n.index)}, ${this.ex(n.value)});`); }
  repeatHead(c, count) { return `for (int ${c} = 0; ${c} < ${count}; ${c}++)`; }
  s_each(n) { this.blockOf(`for (${this.box(elemOf(n.ltype))} ${this.id(n.name)} : ${this.ex(n.list)})`, n.body); }
  s_func(n) {
    const f = this.info.funcs.get(n.name);
    this.scope = n.name;
    this.line(`static ${this.T(f.ret || 'void')} ${this.fid(n.name)}(${n.params.map((p, i) => `${this.typeOrNo(f.params[i].type)} ${this.id(p)}`).join(', ')})${f.throws || f.async ? ' throws Exception' : ''} {`);
    this.depth++; this.hoistAll(n.name); this.depth--;
    this.body(n.body); this.line('}');
    this.scope = '';
  }
  askLines(n, p) {
    this.imports.add('java.util.Scanner'); this.helpers.set('scanner', true);
    this.line(`System.out.print(${p});`);
    const read = n.as === 'int' ? 'Integer.parseInt(input.nextLine().trim())' : n.as === 'float' ? 'Double.parseDouble(input.nextLine().trim())' : 'input.nextLine()';
    if (this.needsDecl(n)) this.line(this.declare(n.name, this.v(n.name).type, read)); else this.line(`${this.id(n.name)} = ${read};`);
  }
  s_wait(n) { this.line(`Thread.sleep((long) (${this.ex(n.seconds, P.mul)} * 1000));`); }
  s_try(n) { this.line('try {'); this.body(n.body); this.line('} catch (Exception error) {', n.line); this.body(n.handler); this.line('}', n.line); }
  s_fail(n) { this.line(`throw new Exception(${this.ex(n.message)});`); }
  e_str(e) {
    if (e.parts.every(p => typeof p === 'string')) return [this.q(e.parts.join('')), P.atom];
    const parts = e.parts.map(p => (typeof p === 'string' ? this.q(p) : this.ex(p, P.add + 1)));
    if (typeof e.parts[0] !== 'string' && (e.parts.length === 1 || typeof e.parts[1] !== 'string')) parts.unshift('""');
    return [parts.join(' + '), P.add];
  }
  e_null() { return ['null', P.atom]; }
  e_error() { return ['error.getMessage()', P.call]; }
  pow(e) { return this.powType(e, `Math.pow(${this.ex(e.a)}, ${this.ex(e.b)})`); }
  concat(e) {
    const a = this.ex(e.a, P.add), b = this.ex(e.b, P.add + 1);
    return [e.a.ty !== 'text' && e.a.e !== 'str' ? `String.valueOf(${this.ex(e.a)}) + ${b}` : `${a} + ${b}`, P.add];
  }
  e_cmp(e) {
    if (e.a.ty === 'text' && (e.op === '==' || e.op === '!=')) return [`${e.op === '!=' ? '!' : ''}${this.ex(e.a, P.call)}.equals(${this.ex(e.b)})`, e.op === '!=' ? P.neg : P.call];
    return super.e_cmp(e);
  }
  // a whole number going into a list of decimals has to be written as one: List.of(12.5, 8) is not a List<Double>
  conv(e, want) { return want === 'float' && e.ty === 'int' ? (e.e === 'num' ? `${e.v}.0` : `(double) ${this.ex(e, P.neg)}`) : this.ex(e); }
  e_list(e) {
    if (!e.items.length) return ['new ArrayList<>()', P.call];
    this.imports.add('java.util.List');
    const el = elemOf(e.ty);
    return [`new ArrayList<>(List.of(${e.items.map(x => this.conv(x, el)).join(', ')}))`, P.call];
  }
  e_record(e) {
    const fs = [...this.info.records.get(e.name).keys()];
    const given = new Map(e.pairs.map(p => [p.field, p.value]));
    return [`new ${this.recType(e.name)}(${fs.map(f => (given.has(f) ? this.ex(given.get(f)) : this.zero(this.info.records.get(e.name).get(f)))).join(', ')})`, P.call];
  }
  e_call(e) { return [`${this.fid(e.name)}(${e.args.map(a => this.ex(a)).join(', ')})`, P.call]; }
  e_field(e) { return [`${this.ex(e.obj, P.call)}.${this.field(e.field)}`, P.call]; }
  e_item(e) { return [`${this.ex(e.list, P.call)}.get(${this.idx(e.index)})`, P.call]; }
  e_last(e) { const l = this.ex(e.list, P.call); return [`${l}.get(${l}.size() - 1)`, P.call]; }
  e_fn(e) {
    const a = e.args.map(x => this.ex(x)), A = i => this.ex(e.args[i], P.call), t0 = e.args[0]?.ty, el = elemOf(t0);
    const stream = `${A(0)}.stream().${el === 'int' ? 'mapToInt(Integer::intValue)' : 'mapToDouble(Double::doubleValue)'}`;
    switch (e.f) {
      case 'len': return [t0 === 'text' ? `${A(0)}.length()` : `${A(0)}.size()`, P.call];
      case 'sum': return [`${stream}.sum()`, P.call];
      case 'max': this.imports.add('java.util.Collections'); return [`Collections.max(${a[0]})`, P.call];
      case 'min': this.imports.add('java.util.Collections'); return [`Collections.min(${a[0]})`, P.call];
      case 'avg': return [`${stream}.average().orElse(0)`, P.call];
      case 'sqrt': return [`Math.sqrt(${a[0]})`, P.call];
      case 'abs': return [`Math.abs(${a[0]})`, P.call];
      case 'round': return a.length > 1 ? [`Math.round(${this.ex(e.args[0], P.mul)} * Math.pow(10, ${a[1]})) / Math.pow(10, ${a[1]})`, P.mul] : [`(int) Math.round(${a[0]})`, P.neg];
      case 'upper': return [`${A(0)}.toUpperCase()`, P.call];
      case 'lower': return [`${A(0)}.toLowerCase()`, P.call];
      case 'trim': return [`${A(0)}.trim()`, P.call];
      case 'words': this.imports.add('java.util.Arrays'); return [`new ArrayList<>(Arrays.asList(${A(0)}.trim().split("\\\\s+")))`, P.call];
      case 'str': return [t0 === 'text' ? a[0] : `String.valueOf(${a[0]})`, P.call];
      case 'num': return [t0 === 'text' ? `Double.parseDouble(${a[0]})` : `(double) ${this.ex(e.args[0], P.neg)}`, P.call];
      case 'int': return [t0 === 'text' ? `Integer.parseInt(${A(0)}.trim())` : `(int) ${this.ex(e.args[0], P.neg)}`, P.neg];
      case 'contains': return [`${A(0)}.contains(${a[1]})`, P.call];
      case 'starts': return [`${A(0)}.startsWith(${a[1]})`, P.call];
      case 'ends': return [`${A(0)}.endsWith(${a[1]})`, P.call];
      case 'empty': return [`${A(0)}.isEmpty()`, P.call];
      case 'even': return [`${this.ex(e.args[0], P.mul)} % 2 == 0`, P.cmp];
      case 'odd': return [`${this.ex(e.args[0], P.mul)} % 2 != 0`, P.cmp];
      case 'divisible': return [`${this.ex(e.args[0], P.mul)} % ${this.ex(e.args[1], P.mul + 1)} == 0`, P.cmp];
      case 'between': return this.between(e);
      case 'randint': this.imports.add('java.util.Random'); this.helpers.set('random', true); return [`random.nextInt(${this.ex(e.args[1], P.add)} - ${this.ex(e.args[0], P.add + 1)} + 1) + ${this.ex(e.args[0], P.add + 1)}`, P.add];
      case 'random': return ['Math.random()', P.call];
      case 'choice': this.imports.add('java.util.Random'); this.helpers.set('random', true); return [`${A(0)}.get(random.nextInt(${A(0)}.size()))`, P.call];
      case 'max2': return [`Math.max(${a[0]}, ${a[1]})`, P.call];
      case 'min2': return [`Math.min(${a[0]}, ${a[1]})`, P.call];
      default: NO();
    }
  }
  code() { this.imports.add('java.util.ArrayList'); return super.code(); }
}

// ---------------------------------------------------------------- C#

class CSharp extends Typed {
  lang = 'csharp';
  cased = camel;
  reserved = words('abstract as base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach goto if implicit in int interface internal is lock long namespace new null object operator out override params private protected public readonly ref return sbyte sealed short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using virtual void volatile while var random');
  fid(k) { return pascal(k.replace(/[^a-z0-9 ]/g, '')) || 'Run'; }
  field(k) { return pascal(k); }
  T(t) {
    if (t === 'int') return 'int'; if (t === 'float') return 'double'; if (t === 'text') return 'string'; if (t === 'bool') return 'bool'; if (t === 'void') return 'void';
    if (isList(t)) return `List<${this.T(elemOf(t))}>`;
    if (t && t.startsWith('rec:')) return this.recType(t.slice(4));
    return 'object';
  }
  zero(t) { return t === 'int' ? '0' : t === 'float' ? '0.0' : t === 'text' ? '""' : t === 'bool' ? 'false' : isList(t) ? `new ${this.T(t)}()` : 'null'; }
  declare(name, t, val) { return `${this.typeOrNo(t)} ${this.id(name)} = ${val};`; }
  program() {
    const funcs = this.prog.body.filter(n => n.k === 'func'), main = this.prog.body.filter(n => n.k !== 'func');
    this.depth = 1;
    for (const name of this.info.sharedGlobals) { const v = this.info.scopes.get('').get(name); this.line(`static ${this.typeOrNo(v.type)} ${this.id(name)} = ${this.zero(v.type)};`, null); }
    if (this.info.sharedGlobals.size) this.blank();
    for (const f of funcs) { this.st(f); this.blank(); }
    this.line('static void Main()', null); this.line('{', null);
    this.depth++; this.hoistAll('');
    for (const s of main) this.st(s);
    this.depth--; this.line('}', null);
    const recs = [];
    for (const [name, fs] of this.info.records) {
      recs.push(`class ${this.recType(name)}`, '{');
      for (const [f, t] of fs) recs.push(`    public ${this.typeOrNo(t)} ${this.field(f)};`);
      recs.push('', '    public override string ToString()', '    {', `        return ${recordText([...fs], f => this.field(f))};`, '    }');
      recs.push('}', '');
    }
    this.depth = 0;
    const head = ['using System;', 'using System.Collections.Generic;', 'using System.Linq;'];
    if (this.imports.has('threading')) head.push('using System.Threading;');
    head.push('');
    const cls = ['class Program', '{'];
    if (this.helpers.has('random')) cls.push('    static Random random = new Random();', '');
    this.out = [...[...head, ...recs, ...cls].map(text => ({ text, src: null })), ...this.out, { text: '}', src: null }];
  }
  open(head) { this.line(head); this.line('{', null); }
  close() { this.line('}', null); }
  s_if(n) {
    n.branches.forEach((b, i) => { this.src = n.line; this.line(`${i ? 'else if' : 'if'} (${this.ex(b.cond)})`); this.line('{', null); this.body(b.body); this.line('}', null); });
    if (n.other) { this.line('else', n.line); this.line('{', null); this.body(n.other); this.line('}', null); }
  }
  s_print(n) {
    const one = x => (isList(x.ty) ? `"[" + string.Join(", ", ${this.ex(x)}) + "]"` : this.ex(x));
    if (n.values.length <= 1) return this.line(`Console.WriteLine(${n.values.length ? one(n.values[0]) : ''});`);
    this.line(`Console.WriteLine($"${n.values.map(x => `{${isList(x.ty) ? `string.Join(", ", ${this.ex(x)})` : this.ex(x)}}`).join(' ')}");`);
  }
  s_update(n) {
    const x = this.id(n.name);
    if (n.list && n.op === '+') return this.line(`${x}.Add(${this.ex(n.value)});`);
    this.line(`${x} ${n.op}= ${this.ex(n.value)};`);
  }
  s_remove(n) { this.line(`${this.id(n.list)}.Remove(${this.ex(n.value)});`); }
  s_sort(n) { const x = this.id(n.list); this.line(`${x}.Sort();`); if (n.desc) this.line(`${x}.Reverse();`); }
  s_reverse(n) { this.line(`${this.id(n.list)}.Reverse();`); }
  s_clear(n) { const x = this.id(n.name); this.line(isList(n.vtype) ? `${x}.Clear();` : n.vtype === 'text' ? `${x} = "";` : `${x} = 0;`); }
  s_setField(n) { this.line(`${this.id(n.obj)}.${this.field(n.field)} = ${this.ex(n.value)};`); }
  s_setItem(n) { this.line(`${this.id(n.list)}[${this.idx(n.index)}] = ${this.ex(n.value)};`); }
  repeatHead(c, count) { return `for (int ${c} = 0; ${c} < ${count}; ${c}++)`; }
  s_each(n) { this.blockOf(`foreach (${this.T(elemOf(n.ltype))} ${this.id(n.name)} in ${this.ex(n.list)})`, n.body); }
  s_while(n) { this.blockOf(`while (${this.ex(n.cond)})`, n.body); }
  s_forever(n) { this.blockOf('while (true)', n.body); }
  s_func(n) {
    const f = this.info.funcs.get(n.name);
    this.scope = n.name;
    this.line(`static ${this.T(f.ret || 'void')} ${this.fid(n.name)}(${n.params.map((p, i) => `${this.typeOrNo(f.params[i].type)} ${this.id(p)}`).join(', ')})`);
    this.line('{', null);
    this.depth++; this.hoistAll(n.name); this.depth--;
    this.body(n.body); this.line('}', null);
    this.scope = '';
  }
  askLines(n, p) {
    this.line(`Console.Write(${p});`);
    const read = n.as === 'int' ? 'int.Parse(Console.ReadLine())' : n.as === 'float' ? 'double.Parse(Console.ReadLine())' : 'Console.ReadLine()';
    if (this.needsDecl(n)) this.line(this.declare(n.name, this.v(n.name).type, read)); else this.line(`${this.id(n.name)} = ${read};`);
  }
  s_wait(n) { this.imports.add('threading'); this.line(`Thread.Sleep((int) (${this.ex(n.seconds, P.mul)} * 1000));`); }
  s_try(n) { this.line('try'); this.line('{', null); this.body(n.body); this.line('}', null); this.line('catch (Exception error)', n.line); this.line('{', null); this.body(n.handler); this.line('}', null); }
  s_fail(n) { this.line(`throw new Exception(${this.ex(n.message)});`); }
  e_str(e) {
    if (e.parts.every(p => typeof p === 'string')) return [this.q(e.parts.join('')), P.atom];
    return [`$"${e.parts.map(p => (typeof p === 'string' ? JSON.stringify(p).slice(1, -1).replace(/[{}]/g, c => c + c) : `{${this.ex(p)}}`)).join('')}"`, P.atom];
  }
  e_null() { return ['null', P.atom]; }
  e_error() { return ['error.Message', P.call]; }
  pow(e) { return this.powType(e, `Math.Pow(${this.ex(e.a)}, ${this.ex(e.b)})`); }
  e_list(e) { return [`new ${this.T(e.ty)} { ${e.items.map(x => this.ex(x)).join(', ')} }`.replace('{  }', '()').replace(/ \{ \}$/, '()'), P.call]; }
  e_record(e) { return [`new ${this.recType(e.name)} { ${e.pairs.map(p => `${this.field(p.field)} = ${this.ex(p.value)}`).join(', ')} }`, P.call]; }
  e_call(e) { return [`${this.fid(e.name)}(${e.args.map(a => this.ex(a)).join(', ')})`, P.call]; }
  e_field(e) { return [`${this.ex(e.obj, P.call)}.${this.field(e.field)}`, P.call]; }
  e_last(e) { const l = this.ex(e.list, P.call); return [`${l}[${l}.Count - 1]`, P.call]; }
  e_fn(e) {
    const a = e.args.map(x => this.ex(x)), A = i => this.ex(e.args[i], P.call), t0 = e.args[0]?.ty;
    switch (e.f) {
      case 'len': return [t0 === 'text' ? `${A(0)}.Length` : `${A(0)}.Count`, P.call];
      case 'sum': return [`${A(0)}.Sum()`, P.call];
      case 'max': return [`${A(0)}.Max()`, P.call];
      case 'min': return [`${A(0)}.Min()`, P.call];
      case 'avg': return [`${A(0)}.Average()`, P.call];
      case 'sqrt': return [`Math.Sqrt(${a[0]})`, P.call];
      case 'abs': return [`Math.Abs(${a[0]})`, P.call];
      case 'round': return a.length > 1 ? [`Math.Round(${a[0]}, ${a[1]})`, P.call] : [`(int) Math.Round(${a[0]})`, P.neg];
      case 'upper': return [`${A(0)}.ToUpper()`, P.call];
      case 'lower': return [`${A(0)}.ToLower()`, P.call];
      case 'trim': return [`${A(0)}.Trim()`, P.call];
      case 'words': return [`${A(0)}.Split(' ', StringSplitOptions.RemoveEmptyEntries).ToList()`, P.call];
      case 'str': return [t0 === 'text' ? a[0] : `${A(0)}.ToString()`, P.call];
      case 'num': return [t0 === 'text' ? `double.Parse(${a[0]})` : `(double) ${this.ex(e.args[0], P.neg)}`, P.call];
      case 'int': return [t0 === 'text' ? `int.Parse(${a[0]})` : `(int) ${this.ex(e.args[0], P.neg)}`, P.neg];
      case 'contains': return [`${A(0)}.Contains(${a[1]})`, P.call];
      case 'starts': return [`${A(0)}.StartsWith(${a[1]})`, P.call];
      case 'ends': return [`${A(0)}.EndsWith(${a[1]})`, P.call];
      case 'empty': return [t0 === 'text' ? `${A(0)}.Length == 0` : `${A(0)}.Count == 0`, P.cmp];
      case 'even': return [`${this.ex(e.args[0], P.mul)} % 2 == 0`, P.cmp];
      case 'odd': return [`${this.ex(e.args[0], P.mul)} % 2 != 0`, P.cmp];
      case 'divisible': return [`${this.ex(e.args[0], P.mul)} % ${this.ex(e.args[1], P.mul + 1)} == 0`, P.cmp];
      case 'between': return this.between(e);
      case 'randint': this.helpers.set('random', true); return [`random.Next(${a[0]}, ${this.ex(e.args[1], P.add)} + 1)`, P.call];
      case 'random': this.helpers.set('random', true); return ['random.NextDouble()', P.call];
      case 'choice': this.helpers.set('random', true); return [`${A(0)}[random.Next(${A(0)}.Count)]`, P.call];
      case 'max2': return [`Math.Max(${a[0]}, ${a[1]})`, P.call];
      case 'min2': return [`Math.Min(${a[0]}, ${a[1]})`, P.call];
      default: NO();
    }
  }
}

// ---------------------------------------------------------------- C++

class Cpp extends Typed {
  lang = 'cpp';
  cased = snake;
  reserved = words('alignas alignof and asm auto bool break case catch char class const constexpr continue decltype default delete do double else enum explicit export extern false float for friend goto if inline int long mutable namespace new noexcept not nullptr operator or private protected public register return short signed sizeof static struct switch template this throw true try typedef typeid typename union unsigned using virtual void volatile while xor string vector main str ask upper lower trim words randint random_number count list');
  T(t) {
    if (t === 'int') return 'int'; if (t === 'float') return 'double'; if (t === 'text') return 'string'; if (t === 'bool') return 'bool'; if (t === 'void') return 'void';
    if (isList(t)) return `vector<${this.typeOrNo(elemOf(t))}>`;
    if (t && t.startsWith('rec:')) return this.recType(t.slice(4));
    throw new Unsupported('a value whose kind is not known');
  }
  zero(t) { return t === 'int' ? '0' : t === 'float' ? '0.0' : t === 'text' ? '""' : t === 'bool' ? 'false' : `${this.T(t)}{}`; }
  declare(name, t, val) { return `${this.typeOrNo(t)} ${this.id(name)} = ${val};`; }
  helper(name, code, ...inc) { this.helpers.set(name, code); for (const i of inc) this.imports.add(i); }
  strHelper() { this.helper('str', 'template <typename T>\nstring str(const T& value) {\n    ostringstream out;\n    out << value;\n    return out.str();\n}', 'sstream'); }
  program() {
    this.imports.add('iostream'); this.imports.add('string');
    const funcs = this.prog.body.filter(n => n.k === 'func'), main = this.prog.body.filter(n => n.k !== 'func');
    const globals = [];
    for (const name of this.info.sharedGlobals) { const v = this.info.scopes.get('').get(name); globals.push({ text: `${this.typeOrNo(v.type)} ${this.id(name)} = ${this.zero(v.type)};`, src: null }); }
    const protos = [];
    for (const f of funcs) {
      const info = this.info.funcs.get(f.name);
      protos.push({ text: `${this.T(info.ret || 'void')} ${this.fid(f.name)}(${f.params.map((p, i) => `${this.typeOrNo(info.params[i].type)} ${this.id(p)}`).join(', ')});`, src: null });
      this.st(f); this.blank();
    }
    const fnLines = this.out; this.out = [];
    this.line('int main() {', null); this.depth++;
    if (this.prog.body.some(function walk(n) { return (n.k === 'print' && n.values.some(v => v.ty === 'bool')) || ['body', 'other', 'handler'].some(k => (n[k] || []).some(walk)) || (n.branches || []).some(b => b.body.some(walk)); })) this.line('cout << boolalpha;', null);
    this.hoistAll('');
    for (const s of main) this.st(s);
    this.line('return 0;', null);
    this.depth--; this.line('}', null);
    const mainLines = this.out;
    const recs = [];
    for (const [name, fs] of this.info.records) {
      recs.push({ text: `struct ${this.recType(name)} {`, src: null });
      for (const [f, t] of fs) recs.push({ text: `    ${this.typeOrNo(t)} ${this.field(f)};`, src: null });
      recs.push({ text: '};', src: null }, { text: '', src: null });
      // "say pet" prints what is in it, the way Python prints a dictionary
      if (!fs.size || [...fs.values()].some(t => isList(t) || String(t).startsWith('rec:'))) continue;
      this.imports.add('ostream');
      const T = this.recType(name), parts = [...fs].map(([f, t], i) => `${this.q(`${i ? ', ' : '{'}'${f}': ${t === 'text' ? "'" : ''}`)} << p.${this.field(f)}${t === 'text' ? ` << "'"` : ''}`);
      recs.push({ text: `ostream& operator<<(ostream& out, const ${T}& p) {`, src: null }, { text: `    return out << ${parts.join(' << ')} << "}";`, src: null }, { text: '}', src: null }, { text: '', src: null });
    }
    const head = [...this.imports].sort().map(i => ({ text: `#include <${i}>`, src: null }));
    head.push({ text: 'using namespace std;', src: null }, { text: '', src: null });
    const helpers = [];
    for (const code of this.helpers.values()) { for (const t of code.split('\n')) helpers.push({ text: t, src: null }); helpers.push({ text: '', src: null }); }
    const sep = a => (a.length ? [...a, { text: '', src: null }] : []);
    this.out = [...head, ...recs, ...helpers, ...sep(globals), ...sep(funcs.length > 1 ? protos : []), ...fnLines, ...mainLines];
  }
  s_print(n) {
    const one = x => {
      if (isList(x.ty)) { this.helper('print_list', 'template <typename T>\nstring list_text(const vector<T>& items) {\n    ostringstream out;\n    out << "[";\n    for (size_t i = 0; i < items.size(); i++) out << (i ? ", " : "") << items[i];\n    out << "]";\n    return out.str();\n}', 'sstream', 'vector'); return `list_text(${this.ex(x)})`; }
      return this.ex(x, P.cmp);
    };
    this.line(`cout << ${n.values.length ? n.values.map(one).join(' << " " << ') + ' << ' : ''}endl;`);
  }
  s_update(n) {
    const x = this.id(n.name);
    if (n.list && n.op === '+') return this.line(`${x}.push_back(${this.ex(n.value)});`);
    if (n.text && n.op === '+') return this.line(`${x} += ${this.text(n.value)};`);
    this.line(`${x} ${n.op}= ${this.ex(n.value)};`);
  }
  s_remove(n) { const x = this.id(n.list); this.imports.add('algorithm'); this.line(`if (auto at = find(${x}.begin(), ${x}.end(), ${this.ex(n.value)}); at != ${x}.end()) ${x}.erase(at);`); }
  s_sort(n) { const x = this.id(n.list); this.imports.add('algorithm'); this.line(n.desc ? `sort(${x}.begin(), ${x}.end(), greater<>());` : `sort(${x}.begin(), ${x}.end());`); if (n.desc) this.imports.add('functional'); }
  s_reverse(n) { const x = this.id(n.list); this.imports.add('algorithm'); this.line(`reverse(${x}.begin(), ${x}.end());`); }
  s_clear(n) { const x = this.id(n.name); this.line(isList(n.vtype) ? `${x}.clear();` : n.vtype === 'text' ? `${x} = "";` : `${x} = 0;`); }
  s_setField(n) { this.line(`${this.id(n.obj)}.${this.field(n.field)} = ${this.ex(n.value)};`); }
  s_setItem(n) { this.line(`${this.id(n.list)}[${this.idx(n.index)}] = ${this.ex(n.value)};`); }
  repeatHead(c, count) { return `for (int ${c} = 0; ${c} < ${count}; ${c}++)`; }
  s_each(n) { this.blockOf(`for (${this.typeOrNo(elemOf(n.ltype))} ${this.id(n.name)} : ${this.ex(n.list)})`, n.body); }
  s_func(n) {
    const f = this.info.funcs.get(n.name);
    this.scope = n.name;
    this.line(`${this.T(f.ret || 'void')} ${this.fid(n.name)}(${n.params.map((p, i) => `${this.typeOrNo(f.params[i].type)} ${this.id(p)}`).join(', ')}) {`);
    this.depth++; this.hoistAll(n.name); this.depth--;
    this.body(n.body); this.line('}');
    this.scope = '';
  }
  askLines(n, p) {
    this.helper('ask', 'string ask(const string& question) {\n    cout << question;\n    string line;\n    getline(cin, line);\n    return line;\n}');
    const read = n.as === 'int' ? `stoi(ask(${p}))` : n.as === 'float' ? `stod(ask(${p}))` : `ask(${p})`;
    if (this.needsDecl(n)) this.line(this.declare(n.name, this.v(n.name).type, read)); else this.line(`${this.id(n.name)} = ${read};`);
  }
  s_wait(n) { this.imports.add('thread'); this.imports.add('chrono'); this.line(`this_thread::sleep_for(chrono::milliseconds((int) (${this.ex(n.seconds, P.mul)} * 1000)));`); }
  s_try(n) { this.imports.add('stdexcept'); this.line('try {'); this.body(n.body); this.line('} catch (const exception& error) {', n.line); this.body(n.handler); this.line('}', n.line); }
  s_fail(n) { this.imports.add('stdexcept'); this.line(`throw runtime_error(${this.ex(n.message)});`); }
  text(e) { if (e.ty === 'text') return this.ex(e, P.add + 1); this.strHelper(); return `str(${this.ex(e)})`; }
  e_str(e) {
    if (e.parts.every(p => typeof p === 'string')) return [this.q(e.parts.join('')), P.atom];
    const parts = e.parts.map((p, i) => (typeof p === 'string' ? (i === 0 ? `string(${this.q(p)})` : this.q(p)) : this.text(p)));
    return [parts.join(' + '), P.add];
  }
  e_null() { throw new Unsupported('nothing'); }
  e_error() { return ['string(error.what())', P.call]; }
  pow(e) { this.imports.add('cmath'); return this.powType(e, `pow(${this.ex(e.a)}, ${this.ex(e.b)})`); }
  concat(e) {
    const a = e.a.ty === 'text' ? (e.a.e === 'str' && e.a.parts.every(p => typeof p === 'string') ? `string(${this.ex(e.a)})` : this.ex(e.a, P.add)) : this.text(e.a);
    return [`${a} + ${this.text(e.b)}`, P.add];
  }
  e_list(e) { this.imports.add('vector'); return [`${this.T(e.ty)}{${e.items.map(x => this.ex(x)).join(', ')}}`, P.call]; }
  e_record(e) {
    const fs = [...this.info.records.get(e.name).keys()], given = new Map(e.pairs.map(p => [p.field, p.value]));
    return [`${this.recType(e.name)}{${fs.map(f => (given.has(f) ? this.ex(given.get(f)) : this.zero(this.info.records.get(e.name).get(f)))).join(', ')}}`, P.call];
  }
  e_call(e) { return [`${this.fid(e.name)}(${e.args.map(a => this.ex(a)).join(', ')})`, P.call]; }
  e_field(e) { return [`${this.ex(e.obj, P.call)}.${this.field(e.field)}`, P.call]; }
  e_last(e) { return [`${this.ex(e.list, P.call)}.back()`, P.call]; }
  e_cmp(e) {
    // two quoted texts compare as C strings unless one is a string object
    if (e.a.e === 'str' && e.b.e === 'str') return [`string(${this.ex(e.a)}) ${e.op} ${this.ex(e.b)}`, P.cmp];
    return super.e_cmp(e);
  }
  e_fn(e) {
    const a = e.args.map(x => this.ex(x)), A = i => this.ex(e.args[i], P.call), t0 = e.args[0]?.ty;
    const range = `${A(0)}.begin(), ${A(0)}.end()`;
    const listHelper = (name, code, ...inc) => { this.helper(name, code, 'vector', ...inc); return [`${name}(${a[0]})`, P.call]; };
    switch (e.f) {
      case 'len': return [`(int) ${A(0)}.size()`, P.neg];
      case 'sum': return listHelper('sum_of', 'template <typename T>\nT sum_of(const vector<T>& items) {\n    return accumulate(items.begin(), items.end(), T{});\n}', 'numeric');
      case 'max': return listHelper('max_of', 'template <typename T>\nT max_of(const vector<T>& items) {\n    return *max_element(items.begin(), items.end());\n}', 'algorithm');
      case 'min': return listHelper('min_of', 'template <typename T>\nT min_of(const vector<T>& items) {\n    return *min_element(items.begin(), items.end());\n}', 'algorithm');
      case 'avg': return listHelper('average_of', 'template <typename T>\ndouble average_of(const vector<T>& items) {\n    return accumulate(items.begin(), items.end(), 0.0) / items.size();\n}', 'numeric');
      case 'sqrt': this.imports.add('cmath'); return [`sqrt(${a[0]})`, P.call];
      case 'abs': this.imports.add('cmath'); return [`abs(${a[0]})`, P.call];
      case 'round': this.imports.add('cmath'); return a.length > 1 ? [`round(${this.ex(e.args[0], P.mul)} * pow(10, ${a[1]})) / pow(10, ${a[1]})`, P.mul] : [`(int) round(${a[0]})`, P.neg];
      case 'upper': case 'lower': this.imports.add('algorithm'); this.imports.add('cctype');
        this.helper(e.f, `string ${e.f}(string text) {\n    transform(text.begin(), text.end(), text.begin(), [](unsigned char c) { return to${e.f}(c); });\n    return text;\n}`);
        return [`${e.f}(${a[0]})`, P.call];
      case 'trim': this.helper('trim', 'string trim(const string& text) {\n    size_t start = text.find_first_not_of(" \\t\\n");\n    if (start == string::npos) return "";\n    size_t end = text.find_last_not_of(" \\t\\n");\n    return text.substr(start, end - start + 1);\n}'); return [`trim(${a[0]})`, P.call];
      case 'words': this.helper('words', 'vector<string> words(const string& text) {\n    istringstream in(text);\n    vector<string> out;\n    string word;\n    while (in >> word) out.push_back(word);\n    return out;\n}', 'sstream', 'vector'); return [`words(${a[0]})`, P.call];
      case 'str': return [t0 === 'text' ? a[0] : this.text(e.args[0]), P.call];
      case 'num': return [t0 === 'text' ? `stod(${a[0]})` : `(double) ${this.ex(e.args[0], P.neg)}`, P.neg];
      case 'int': return [t0 === 'text' ? `stoi(${a[0]})` : `(int) ${this.ex(e.args[0], P.neg)}`, P.neg];
      case 'contains': if (t0 === 'text') return [`${A(0)}.find(${a[1]}) != string::npos`, P.cmp]; this.helper('contains', 'template <typename T, typename V>\nbool contains(const vector<T>& items, const V& value) {\n    return find(items.begin(), items.end(), value) != items.end();\n}', 'vector', 'algorithm'); return [`contains(${a[0]}, ${a[1]})`, P.call];
      case 'starts': return [`${A(0)}.rfind(${a[1]}, 0) == 0`, P.cmp];
      case 'ends': this.helper('ends_with', 'bool ends_with(const string& text, const string& end) {\n    return text.size() >= end.size() && text.compare(text.size() - end.size(), end.size(), end) == 0;\n}'); return [`ends_with(${a[0]}, ${a[1]})`, P.call];
      case 'empty': return [`${A(0)}.empty()`, P.call];
      case 'even': return [`${this.ex(e.args[0], P.mul)} % 2 == 0`, P.cmp];
      case 'odd': return [`${this.ex(e.args[0], P.mul)} % 2 != 0`, P.cmp];
      case 'divisible': return [`${this.ex(e.args[0], P.mul)} % ${this.ex(e.args[1], P.mul + 1)} == 0`, P.cmp];
      case 'between': return this.between(e);
      case 'randint': case 'random': case 'choice':
        this.helper('random', 'mt19937 random_engine(random_device{}());\nint randint(int low, int high) {\n    return uniform_int_distribution<int>(low, high)(random_engine);\n}\ndouble random_number() {\n    return uniform_real_distribution<double>(0.0, 1.0)(random_engine);\n}', 'random');
        return e.f === 'randint' ? [`randint(${a[0]}, ${a[1]})`, P.call] : e.f === 'random' ? ['random_number()', P.call] : [`${A(0)}[randint(0, (int) ${A(0)}.size() - 1)]`, P.call];
      case 'max2': this.imports.add('algorithm'); return [`max(${a[0]}, ${a[1]})`, P.call];
      case 'min2': this.imports.add('algorithm'); return [`min(${a[0]}, ${a[1]})`, P.call];
      default: NO();
    }
  }
}

// ---------------------------------------------------------------- Go

class Go extends Typed {
  lang = 'go';
  cased = camel;
  reserved = words('break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var append cap close copy delete len make new panic print println recover string int float64 bool true false nil error max min ask sum fmt strings math time rand sort strconv os bufio slices');
  get unit() { return '\t'; }
  T(t) {
    if (t === 'int') return 'int'; if (t === 'float') return 'float64'; if (t === 'text') return 'string'; if (t === 'bool') return 'bool';
    if (isList(t)) return `[]${this.typeOrNo(elemOf(t))}`;
    if (t && t.startsWith('rec:')) return this.recType(t.slice(4));
    return 'any';
  }
  zero(t) { return t === 'int' ? '0' : t === 'float' ? '0.0' : t === 'text' ? '""' : t === 'bool' ? 'false' : `${this.T(t)}{}`; }
  declare(name, t, val) { return `${this.id(name)} := ${val}`; }
  hoistAll(scope) {
    for (const [name, v] of this.info.scopes.get(scope) || []) {
      if (v.loop || v.param || !v.first || v.depth === 0 || this.isShared(name)) continue;
      this.line(`var ${this.id(name)} ${this.typeOrNo(v.type)}`, v.first.line);
    }
  }
  conv(e, want) { return want === 'float' && e.ty === 'int' ? (e.e === 'num' ? `${e.v}.0` : `float64(${this.ex(e)})`) : this.ex(e); }
  f(e, min = 0) { return e.ty === 'int' && e.e !== 'num' ? `float64(${this.ex(e)})` : e.ty === 'int' ? `${e.v}.0` : this.ex(e, min); }
  program() {
    const funcs = this.prog.body.filter(n => n.k === 'func'), main = this.prog.body.filter(n => n.k !== 'func');
    if (this.info.funcs.size && [...this.info.funcs.values()].some(f => f.async)) { /* Go waits the same way everywhere */ }
    const globals = [];
    for (const name of this.info.sharedGlobals) { const v = this.info.scopes.get('').get(name); globals.push(`var ${this.id(name)} ${this.typeOrNo(v.type)}`); }
    for (const f of funcs) { this.st(f); this.blank(); }
    this.line('func main() {', null); this.depth++;
    this.hoistAll('');
    for (const s of main) this.st(s);
    this.unused('');
    this.depth--; this.line('}', null);
    const recs = [];
    for (const [name, fs] of this.info.records) {
      recs.push(`type ${this.recType(name)} struct {`);
      for (const [f, t] of fs) recs.push(`\t${this.field(f)} ${this.typeOrNo(t)}`);
      recs.push('}', '');
    }
    const helpers = []; for (const code of this.helpers.values()) helpers.push(...code.split('\n'), '');
    const imp = [...this.imports].sort();
    const head = ['package main', ''];
    if (imp.length === 1) head.push(`import "${imp[0]}"`, ''); else if (imp.length) head.push('import (', ...imp.map(i => `\t"${i}"`), ')', '');
    if (globals.length) globals.push('');
    this.out = [...[...head, ...recs, ...globals].map(text => ({ text, src: null })), ...this.out, { text: '', src: null }, ...helpers.map(text => ({ text, src: null }))];
    while (this.out.length && this.out.at(-1).text === '') this.out.pop();
  }
  // Go refuses names that are made but never read: "_ = name" says it is on purpose
  unused(scope) {
    for (const [name, v] of this.info.scopes.get(scope) || []) if (!v.loop && !v.param && v.first && !v.reads && !this.isShared(name)) this.line(`_ = ${this.id(name)}`, null);
  }
  s_assign(n) {
    const t = this.v(n.name)?.type;
    const val = this.conv(n.value, t);
    if (this.needsDecl(n)) {
      // a whole number put in a name that later holds decimals must start as a decimal
      this.line(t === 'float' && n.value.ty === 'int' ? `var ${this.id(n.name)} float64 = ${val}` : n.value.e === 'list' && !n.value.items.length ? `${this.id(n.name)} := ${this.T(t)}{}` : `${this.id(n.name)} := ${val}`);
    } else this.line(`${this.id(n.name)} = ${val}`);
  }
  s_print(n) { this.imports.add('fmt'); this.line(`fmt.Println(${n.values.map(x => this.ex(x)).join(', ')})`); }
  s_update(n) {
    const x = this.id(n.name);
    if (n.list && n.op === '+') return this.line(`${x} = append(${x}, ${this.conv(n.value, n.elem)})`);
    if (n.text && n.op === '+') return this.line(`${x} += ${this.text(n.value)}`);
    this.line(`${x} ${n.op}= ${this.conv(n.value, n.vtype)}`);
  }
  s_remove(n) { this.imports.add('slices'); const x = this.id(n.list); this.line(`if at := slices.Index(${x}, ${this.ex(n.value)}); at >= 0 {`); this.depth++; this.line(`${x} = slices.Delete(${x}, at, at+1)`); this.depth--; this.line('}'); }
  s_sort(n) { this.imports.add('slices'); const x = this.id(n.list); this.line(`slices.Sort(${x})`); if (n.desc) this.line(`slices.Reverse(${x})`); }
  s_reverse(n) { this.imports.add('slices'); this.line(`slices.Reverse(${this.id(n.list)})`); }
  s_clear(n) { const x = this.id(n.name); this.line(isList(n.vtype) ? `${x} = ${x}[:0]` : n.vtype === 'text' ? `${x} = ""` : `${x} = 0`); }
  s_setField(n) { this.line(`${this.id(n.obj)}.${this.field(n.field)} = ${this.ex(n.value)}`); }
  s_setItem(n) { this.line(`${this.id(n.list)}[${this.idx(n.index)}] = ${this.ex(n.value)}`); }
  s_if(n) {
    n.branches.forEach((b, i) => { this.src = n.line; if (i === 0) this.line(`if ${this.ex(b.cond)} {`); else this.line(`} else if ${this.ex(b.cond)} {`, n.line); this.body(b.body); });
    if (n.other) { this.line('} else {', n.line); this.body(n.other); }
    this.line('}', n.line);
  }
  repeatHead(c, count) { return `for ${c} := 0; ${c} < ${count}; ${c}++`; }
  s_range(n) {
    const i = this.id(n.name), a = this.ex(n.from), b = this.ex(n.to), s = n.step ? this.ex(n.step, P.mul) : null;
    this.blockOf(n.down ? `for ${i} := ${a}; ${i} >= ${b}; ${s ? `${i} -= ${s}` : `${i}--`}` : `for ${i} := ${a}; ${i} <= ${b}; ${s ? `${i} += ${s}` : `${i}++`}`, n.body);
  }
  s_each(n) { this.blockOf(`for _, ${this.id(n.name)} := range ${this.ex(n.list)}`, n.body); }
  s_while(n) { this.blockOf(`for ${this.ex(n.cond)}`, n.body); }
  s_forever(n) { this.blockOf('for', n.body); }
  s_break() { this.line('break'); }
  s_continue() { this.line('continue'); }
  s_return(n) { this.line(n.value ? `return ${this.conv(n.value, this.info.funcs.get(this.scope)?.ret)}` : 'return'); }
  s_call(n) { this.line(this.ex(n.call)); }
  s_func(n) {
    const f = this.info.funcs.get(n.name);
    this.scope = n.name;
    const ret = f.ret && f.ret !== 'void' ? ` ${this.typeOrNo(f.ret)}` : '';
    this.line(`func ${this.fid(n.name)}(${n.params.map((p, i) => `${this.id(p)} ${this.typeOrNo(f.params[i].type)}`).join(', ')})${ret} {`);
    this.depth++; this.hoistAll(n.name); this.depth--;
    this.body(n.body);
    this.depth++; this.unused(n.name); this.depth--;
    this.line('}');
    this.scope = '';
  }
  askLines(n, p) {
    this.imports.add('fmt'); this.imports.add('bufio'); this.imports.add('os'); this.imports.add('strings');
    this.helpers.set('ask', 'var reader = bufio.NewReader(os.Stdin)\n\nfunc ask(question string) string {\n\tfmt.Print(question)\n\tline, _ := reader.ReadString(\'\\n\')\n\treturn strings.TrimSpace(line)\n}');
    let read = `ask(${p})`;
    if (n.as !== 'text') { this.imports.add('strconv'); read = n.as === 'int' ? `toInt(${read})` : `toFloat(${read})`; this.numHelpers(); }
    if (this.needsDecl(n)) this.line(`${this.id(n.name)} := ${read}`); else this.line(`${this.id(n.name)} = ${read}`);
  }
  numHelpers() { this.imports.add('strconv'); this.helpers.set('nums', 'func toInt(text string) int {\n\tvalue, _ := strconv.Atoi(text)\n\treturn value\n}\n\nfunc toFloat(text string) float64 {\n\tvalue, _ := strconv.ParseFloat(text, 64)\n\treturn value\n}'); }
  s_wait(n) { this.imports.add('time'); const s = n.seconds; this.line(s.ty === 'int' ? `time.Sleep(time.Duration(${this.ex(s)}) * time.Second)` : `time.Sleep(time.Duration(${this.ex(s, P.mul)} * 1000) * time.Millisecond)`); }
  s_try(n) {
    const jumps = l => l.some(function walk(x) { return ['break', 'continue', 'return'].includes(x.k) || ['body', 'other', 'handler'].some(k => (x[k] || []).some(walk)) || (x.branches || []).some(b => b.body.some(walk)); });
    if (jumps(n.body) || jumps(n.handler)) throw new Unsupported('a jump out of a try block');
    this.imports.add('fmt');
    this.line('func() {'); this.depth++;
    this.line('defer func() {', n.line); this.depth++;
    this.line('if problem := recover(); problem != nil {', n.line); this.depth++;
    this.inHandler = true; this.line('errorMessage := fmt.Sprint(problem)', n.line); this.line('_ = errorMessage', null);
    for (const s of n.handler) this.st(s);
    this.inHandler = false;
    this.depth--; this.line('}', null); this.depth--; this.line('}()', null);
    for (const s of n.body) this.st(s);
    this.depth--; this.line('}()', null);
  }
  s_fail(n) { this.line(`panic(${this.ex(n.message)})`); }
  text(e) {
    if (e.ty === 'text') return this.ex(e, P.add + 1);
    if (e.ty === 'int') { this.imports.add('strconv'); return `strconv.Itoa(${this.ex(e)})`; }
    this.imports.add('fmt'); return `fmt.Sprint(${this.ex(e)})`;
  }
  e_str(e) {
    if (e.parts.every(p => typeof p === 'string')) return [this.q(e.parts.join('')), P.atom];
    this.imports.add('fmt');
    return [`fmt.Sprintf(${this.q(e.parts.map(p => (typeof p === 'string' ? p.replace(/%/g, '%%') : '%v')).join(''))}, ${e.parts.filter(p => typeof p !== 'string').map(p => this.ex(p)).join(', ')})`, P.call];
  }
  e_null() { return ['nil', P.atom]; }
  e_error() { return ['errorMessage', P.atom]; }
  e_bin(e) {
    const p = { '+': P.add, '-': P.add, '*': P.mul, '/': P.mul, '%': P.mul, '**': P.pow }[e.op];
    if (e.op === '+' && (e.a.ty === 'text' || e.b.ty === 'text')) return [`${this.text(e.a)} + ${this.text(e.b)}`, P.add];
    if (e.op === '**') { this.imports.add('math'); const c = `math.Pow(${this.f(e.a)}, ${this.f(e.b)})`; return e.ty === 'int' ? [`int(${c})`, P.call] : [c, P.call]; }
    if (e.ty === 'float' || e.op === '/') return [`${this.f(e.a, p)} ${e.op} ${this.f(e.b, p + 1)}`, p];
    return [`${this.ex(e.a, p)} ${e.op} ${this.ex(e.b, p + 1)}`, p];
  }
  e_cmp(e) {
    const mixed = isNum(e.a.ty) && isNum(e.b.ty) && e.a.ty !== e.b.ty;
    return [`${mixed ? this.f(e.a) : this.ex(e.a, P.add)} ${e.op} ${mixed ? this.f(e.b) : this.ex(e.b, P.add)}`, P.cmp];
  }
  e_list(e) { const el = elemOf(e.ty); return [`${this.T(e.ty)}{${e.items.map(x => this.conv(x, el)).join(', ')}}`, P.call]; }
  e_record(e) { return [`${this.recType(e.name)}{${e.pairs.map(p => `${this.field(p.field)}: ${this.conv(p.value, this.info.records.get(e.name).get(p.field))}`).join(', ')}}`, P.call]; }
  e_call(e) { const f = this.info.funcs.get(e.name); return [`${this.fid(e.name)}(${e.args.map((a, i) => this.conv(a, f?.params[i]?.type)).join(', ')})`, P.call]; }
  e_field(e) { return [`${this.ex(e.obj, P.call)}.${this.field(e.field)}`, P.call]; }
  e_last(e) { const l = this.ex(e.list, P.call); return [`${l}[len(${l})-1]`, P.call]; }
  e_fn(e) {
    const a = e.args.map(x => this.ex(x)), A = i => this.ex(e.args[i], P.call), t0 = e.args[0]?.ty;
    const sum = () => { this.helpers.set('sum', 'func sum[T int | float64](values []T) T {\n\tvar total T\n\tfor _, value := range values {\n\t\ttotal += value\n\t}\n\treturn total\n}'); return `sum(${a[0]})`; };
    switch (e.f) {
      case 'len': return [`len(${a[0]})`, P.call];
      case 'sum': return [sum(), P.call];
      case 'max': this.imports.add('slices'); return [`slices.Max(${a[0]})`, P.call];
      case 'min': this.imports.add('slices'); return [`slices.Min(${a[0]})`, P.call];
      case 'avg': return [`${elemOf(t0) === 'int' ? `float64(${sum()})` : sum()} / float64(len(${a[0]}))`, P.mul];
      case 'sqrt': this.imports.add('math'); return [`math.Sqrt(${this.f(e.args[0])})`, P.call];
      case 'abs': this.imports.add('math'); return t0 === 'int' ? [`int(math.Abs(float64(${a[0]})))`, P.call] : [`math.Abs(${a[0]})`, P.call];
      case 'round': this.imports.add('math'); return a.length > 1 ? [`math.Round(${this.f(e.args[0], P.mul)}*math.Pow(10, ${this.f(e.args[1])})) / math.Pow(10, ${this.f(e.args[1])})`, P.mul] : [`int(math.Round(${this.f(e.args[0])}))`, P.call];
      case 'upper': this.imports.add('strings'); return [`strings.ToUpper(${a[0]})`, P.call];
      case 'lower': this.imports.add('strings'); return [`strings.ToLower(${a[0]})`, P.call];
      case 'trim': this.imports.add('strings'); return [`strings.TrimSpace(${a[0]})`, P.call];
      case 'words': this.imports.add('strings'); return [`strings.Fields(${a[0]})`, P.call];
      case 'str': return [this.text(e.args[0]), P.call];
      case 'num': if (t0 === 'text') { this.numHelpers(); return [`toFloat(${a[0]})`, P.call]; } return [`float64(${a[0]})`, P.call];
      case 'int': if (t0 === 'text') { this.numHelpers(); return [`toInt(${a[0]})`, P.call]; } return [`int(${a[0]})`, P.call];
      case 'contains': if (t0 === 'text') { this.imports.add('strings'); return [`strings.Contains(${a[0]}, ${a[1]})`, P.call]; } this.imports.add('slices'); return [`slices.Contains(${a[0]}, ${a[1]})`, P.call];
      case 'starts': this.imports.add('strings'); return [`strings.HasPrefix(${a[0]}, ${a[1]})`, P.call];
      case 'ends': this.imports.add('strings'); return [`strings.HasSuffix(${a[0]}, ${a[1]})`, P.call];
      case 'empty': return [`len(${a[0]}) == 0`, P.cmp];
      case 'even': return [`${this.ex(e.args[0], P.mul)}%2 == 0`, P.cmp];
      case 'odd': return [`${this.ex(e.args[0], P.mul)}%2 != 0`, P.cmp];
      case 'divisible': return [`${this.ex(e.args[0], P.mul)}%${this.ex(e.args[1], P.mul + 1)} == 0`, P.cmp];
      case 'between': return this.between(e);
      case 'randint': this.imports.add('math/rand'); return [`rand.Intn(${this.ex(e.args[1], P.add)}-${this.ex(e.args[0], P.add + 1)}+1) + ${this.ex(e.args[0], P.add + 1)}`, P.add];
      case 'random': this.imports.add('math/rand'); return ['rand.Float64()', P.call];
      case 'choice': this.imports.add('math/rand'); return [`${A(0)}[rand.Intn(len(${a[0]}))]`, P.call];
      case 'max2': return [`max(${this.conv(e.args[0], e.ty)}, ${this.conv(e.args[1], e.ty)})`, P.call];
      case 'min2': return [`min(${this.conv(e.args[0], e.ty)}, ${this.conv(e.args[1], e.ty)})`, P.call];
      default: NO();
    }
  }
}

// ---------------------------------------------------------------- Rust

class Rust extends Typed {
  lang = 'rust';
  cased = snake;
  reserved = words('as break const continue crate else enum extern false fn for if impl in let loop match mod move mut pub ref return self static struct super trait true type unsafe use where while async await dyn abstract become box do final macro override priv typeof unsized virtual yield try main ask');
  T(t) {
    if (t === 'int') return 'i64'; if (t === 'float') return 'f64'; if (t === 'text') return 'String'; if (t === 'bool') return 'bool';
    if (isList(t)) return `Vec<${this.typeOrNo(elemOf(t))}>`;
    if (t && t.startsWith('rec:')) return this.recType(t.slice(4));
    throw new Unsupported('a value whose kind is not known');
  }
  zero(t) { return t === 'int' ? '0' : t === 'float' ? '0.0' : t === 'text' ? 'String::new()' : t === 'bool' ? 'false' : isList(t) ? 'Vec::new()' : NO(); }
  copy(t) { return t === 'int' || t === 'float' || t === 'bool'; }
  // a text, list or record handed on is copied, so the name can still be used afterwards (Rust moves it otherwise)
  own(e) {
    if (e.e === 'str' && e.parts.every(p => typeof p === 'string')) return `String::from(${this.q(e.parts.join(''))})`;
    if (!this.copy(e.ty) && (e.e === 'var' || e.e === 'field' || e.e === 'item' || e.e === 'last')) return `${this.ex(e, P.call)}.clone()`;
    return this.ex(e);
  }
  conv(e, want) { return want === 'float' && e.ty === 'int' ? (e.e === 'num' ? `${e.v}.0` : `${this.ex(e, P.call)} as f64`) : this.own(e); }
  f(e, min = 0) { return e.ty === 'int' && e.e !== 'num' ? `(${this.ex(e, P.call)} as f64)` : e.ty === 'int' ? `${e.v}.0` : this.ex(e, min); }
  declare(name, t, val) { return `let mut ${this.id(name)}: ${this.typeOrNo(t)} = ${val};`; }
  hoistAll(scope) {
    for (const [name, v] of this.info.scopes.get(scope) || []) {
      if (v.loop || v.param || !v.first || v.depth === 0) continue;
      this.line(`let mut ${this.id(name)}: ${this.typeOrNo(v.type)} = ${this.zero(v.type)};`, v.first.line);
    }
  }
  program() {
    if (this.info.sharedGlobals.size) throw new Unsupported('a function that changes a name from the main program');
    const funcs = this.prog.body.filter(n => n.k === 'func'), main = this.prog.body.filter(n => n.k !== 'func');
    for (const f of funcs) { this.st(f); this.blank(); }
    this.line('fn main() {', null); this.depth++;
    this.hoistAll('');
    for (const s of main) this.st(s);
    this.depth--; this.line('}', null);
    const recs = [];
    for (const [name, fs] of this.info.records) {
      recs.push('#[derive(Debug, Clone)]', `struct ${this.recType(name)} {`);
      for (const [f, t] of fs) recs.push(`    ${this.field(f)}: ${this.typeOrNo(t)},`);
      recs.push('}', '');
    }
    const helpers = []; for (const code of this.helpers.values()) helpers.push(...code.split('\n'), '');
    const head = [...this.imports].sort().map(i => `use ${i};`);
    if (head.length) head.push('');
    this.out = [...[...head, ...recs].map(text => ({ text, src: null })), ...helpers.map(text => ({ text, src: null })), ...this.out];
  }
  s_assign(n) {
    const t = this.v(n.name)?.type;
    const val = this.conv(n.value, t);
    if (this.needsDecl(n)) this.line(n.value.e === 'list' && !n.value.items.length ? `let mut ${this.id(n.name)}: ${this.typeOrNo(t)} = Vec::new();` : `let mut ${this.id(n.name)}${t === 'float' && n.value.ty === 'int' ? ': f64' : ''} = ${val};`);
    else this.line(`${this.id(n.name)} = ${val};`);
  }
  fmt(values) {
    return values.map(x => (isList(x.ty) || x.ty.startsWith('rec:') ? '{:?}' : '{}')).join(' ');
  }
  s_print(n) {
    if (!n.values.length) return this.line('println!();');
    this.line(`println!(${this.q(this.fmt(n.values))}, ${n.values.map(x => this.ex(x)).join(', ')});`);
  }
  s_update(n) {
    const x = this.id(n.name);
    if (n.list && n.op === '+') return this.line(`${x}.push(${this.conv(n.value, n.elem)});`);
    if (n.text && n.op === '+') return this.line(n.value.e === 'str' && n.value.parts.every(p => typeof p === 'string') ? `${x}.push_str(${this.ex(n.value)});` : `${x}.push_str(&${this.text(n.value)});`);
    this.line(`${x} ${n.op}= ${this.conv(n.value, n.vtype)};`);
  }
  s_remove(n) { const x = this.id(n.list); this.line(`if let Some(at) = ${x}.iter().position(|item| *item == ${this.own(n.value)}) {`); this.depth++; this.line(`${x}.remove(at);`); this.depth--; this.line('}'); }
  s_sort(n) {
    const x = this.id(n.list), el = elemOf(n.vtype);
    this.line(el === 'float' ? `${x}.sort_by(|a, b| a.partial_cmp(b).unwrap());` : `${x}.sort();`);
    if (n.desc) this.line(`${x}.reverse();`);
  }
  s_reverse(n) { this.line(`${this.id(n.list)}.reverse();`); }
  s_clear(n) { const x = this.id(n.name); this.line(isList(n.vtype) || n.vtype === 'text' ? `${x}.clear();` : `${x} = 0;`); }
  s_setField(n) { this.line(`${this.id(n.obj)}.${this.field(n.field)} = ${this.own(n.value)};`); }
  s_setItem(n) { this.line(`${this.id(n.list)}[${this.uidx(n.index)}] = ${this.own(n.value)};`); }
  uidx(e) { return e.e === 'num' ? String(e.v - 1) : `(${this.ex(e, P.add)} - 1) as usize`; }
  s_if(n) {
    n.branches.forEach((b, i) => { this.src = n.line; if (i === 0) this.line(`if ${this.ex(b.cond)} {`); else this.line(`} else if ${this.ex(b.cond)} {`, n.line); this.body(b.body); });
    if (n.other) { this.line('} else {', n.line); this.body(n.other); }
    this.line('}', n.line);
  }
  s_repeat(n) { this.blockOf(`for _ in 0..${this.ex(n.count, P.add)}`, n.body); }
  s_range(n) {
    const i = this.id(n.name), a = this.ex(n.from, P.add), b = this.ex(n.to, P.add);
    const step = n.step ? `.step_by(${n.step.e === 'num' ? n.step.v : `${this.ex(n.step, P.call)} as usize`})` : '';
    this.blockOf(n.down ? `for ${i} in (${b}..=${a}).rev()${step}` : step ? `for ${i} in (${a}..=${b})${step}` : `for ${i} in ${a}..=${b}`, n.body);
  }
  s_each(n) { this.blockOf(`for ${this.id(n.name)} in ${this.ex(n.list, P.call)}.clone()`, n.body); }
  s_while(n) { this.blockOf(`while ${this.ex(n.cond)}`, n.body); }
  s_forever(n) { this.blockOf('loop', n.body); }
  s_return(n) { this.line(n.value ? `return ${this.conv(n.value, this.info.funcs.get(this.scope)?.ret)};` : 'return;'); }
  s_func(n) {
    const f = this.info.funcs.get(n.name);
    this.scope = n.name;
    const ret = f.ret && f.ret !== 'void' ? ` -> ${this.typeOrNo(f.ret)}` : '';
    this.line(`fn ${this.fid(n.name)}(${n.params.map((p, i) => `${this.id(p)}: ${this.typeOrNo(f.params[i].type)}`).join(', ')})${ret} {`);
    this.depth++;
    for (const p of n.params) if (this.writes(n.body, p)) this.line(`let mut ${this.id(p)} = ${this.id(p)};`, null);
    this.hoistAll(n.name); this.depth--;
    this.body(n.body); this.line('}');
    this.scope = '';
  }
  writes(list, name) { return list.some(function walk(x) { return ((x.k === 'assign' || x.k === 'update') && x.name === name) || ['remove', 'sort', 'reverse', 'clear', 'setItem'].includes(x.k) && (x.list || x.name) === name || ['body', 'other', 'handler'].some(k => (x[k] || []).some(walk)) || (x.branches || []).some(b => b.body.some(walk)); }); }
  askLines(n, p) {
    this.imports.add('std::io::{self, Write}');
    this.helpers.set('ask', 'fn ask(question: &str) -> String {\n    print!("{}", question);\n    io::stdout().flush().unwrap();\n    let mut line = String::new();\n    io::stdin().read_line(&mut line).unwrap();\n    line.trim().to_string()\n}');
    const q = n.prompt.e === 'str' && n.prompt.parts.every(x => typeof x === 'string') ? p : `&${p}`;
    const read = n.as === 'int' ? `ask(${q}).parse::<i64>().unwrap()` : n.as === 'float' ? `ask(${q}).parse::<f64>().unwrap()` : `ask(${q})`;
    if (this.needsDecl(n)) this.line(`let mut ${this.id(n.name)} = ${read};`); else this.line(`${this.id(n.name)} = ${read};`);
  }
  s_wait(n) { this.imports.add('std::{thread, time::Duration}'); this.line(`thread::sleep(Duration::from_millis((${this.f(n.seconds, P.mul)} * 1000.0) as u64));`); }
  s_try() { throw new Unsupported('try'); }
  s_fail(n) { this.line(`panic!("{}", ${this.ex(n.message)});`); }
  text(e) { return e.ty === 'text' ? this.ex(e) : `${this.ex(e, P.call)}.to_string()`; }
  e_str(e) {
    if (e.parts.every(p => typeof p === 'string')) return [this.q(e.parts.join('')), P.atom];
    return [`format!(${this.q(e.parts.map(p => (typeof p === 'string' ? p.replace(/[{}]/g, c => c + c) : (isList(p.ty) ? '{:?}' : '{}'))).join(''))}, ${e.parts.filter(p => typeof p !== 'string').map(p => this.ex(p)).join(', ')})`, P.call];
  }
  e_null() { throw new Unsupported('nothing'); }
  e_error() { throw new Unsupported('error'); }
  e_bin(e) {
    const p = { '+': P.add, '-': P.add, '*': P.mul, '/': P.mul, '%': P.mul, '**': P.pow }[e.op];
    if (e.op === '+' && (e.a.ty === 'text' || e.b.ty === 'text')) return [`format!("{}{}", ${this.ex(e.a)}, ${this.ex(e.b)})`, P.call];
    if (e.op === '**') return e.ty === 'int' ? [`${this.ex(e.a, P.call)}.pow(${this.ex(e.b, P.call)} as u32)`, P.call] : [`${this.f(e.a, P.call)}.powf(${this.f(e.b)})`, P.call];
    if (e.ty === 'float' || e.op === '/') return [`${this.f(e.a, p)} ${e.op} ${this.f(e.b, p + 1)}`, p];
    return [`${this.ex(e.a, p)} ${e.op} ${this.ex(e.b, p + 1)}`, p];
  }
  e_cmp(e) {
    const mixed = isNum(e.a.ty) && isNum(e.b.ty) && e.a.ty !== e.b.ty;
    return [`${mixed ? this.f(e.a) : this.ex(e.a, P.add)} ${e.op} ${mixed ? this.f(e.b) : this.ex(e.b, P.add)}`, P.cmp];
  }
  e_list(e) { const el = elemOf(e.ty); return [e.items.length ? `vec![${e.items.map(x => this.conv(x, el)).join(', ')}]` : 'Vec::new()', P.call]; }
  e_record(e) { return [`${this.recType(e.name)} { ${e.pairs.map(p => `${this.field(p.field)}: ${this.conv(p.value, this.info.records.get(e.name).get(p.field))}`).join(', ')} }`, P.call]; }
  e_call(e) { const f = this.info.funcs.get(e.name); return [`${this.fid(e.name)}(${e.args.map((a, i) => this.conv(a, f?.params[i]?.type)).join(', ')})`, P.call]; }
  e_field(e) { return [`${this.ex(e.obj, P.call)}.${this.field(e.field)}`, P.call]; }
  e_item(e) { return [`${this.ex(e.list, P.call)}[${this.uidx(e.index)}]`, P.call]; }
  e_last(e) { const l = this.ex(e.list, P.call); return [`${l}[${l}.len() - 1]`, P.call]; }
  e_fn(e) {
    const a = e.args.map(x => this.ex(x)), A = i => this.ex(e.args[i], P.call), t0 = e.args[0]?.ty, el = elemOf(t0);
    const sumT = el === 'int' ? 'i64' : 'f64';
    switch (e.f) {
      case 'len': return [t0 === 'text' ? `${A(0)}.chars().count() as i64` : `${A(0)}.len() as i64`, P.neg];
      case 'sum': return [`${A(0)}.iter().sum::<${sumT}>()`, P.call];
      case 'max': return [el === 'float' ? `${A(0)}.iter().cloned().fold(f64::MIN, f64::max)` : `*${A(0)}.iter().max().unwrap()`, P.neg];
      case 'min': return [el === 'float' ? `${A(0)}.iter().cloned().fold(f64::MAX, f64::min)` : `*${A(0)}.iter().min().unwrap()`, P.neg];
      case 'avg': return [`${A(0)}.iter().sum::<${sumT}>() as f64 / ${A(0)}.len() as f64`, P.mul];
      case 'sqrt': return [`${this.f(e.args[0], P.call)}.sqrt()`, P.call];
      case 'abs': return [`${A(0)}.abs()`, P.call];
      case 'round': return a.length > 1 ? [`(${this.f(e.args[0], P.mul)} * 10f64.powi(${a[1]} as i32)).round() / 10f64.powi(${a[1]} as i32)`, P.mul] : [`${this.f(e.args[0], P.call)}.round() as i64`, P.neg];
      case 'upper': return [`${A(0)}.to_uppercase()`, P.call];
      case 'lower': return [`${A(0)}.to_lowercase()`, P.call];
      case 'trim': return [`${A(0)}.trim().to_string()`, P.call];
      case 'words': return [`${A(0)}.split_whitespace().map(String::from).collect::<Vec<String>>()`, P.call];
      case 'str': return [this.text(e.args[0]), P.call];
      case 'num': return [t0 === 'text' ? `${A(0)}.trim().parse::<f64>().unwrap()` : `${A(0)} as f64`, P.call];
      case 'int': return [t0 === 'text' ? `${A(0)}.trim().parse::<i64>().unwrap()` : `${A(0)} as i64`, P.call];
      case 'contains': return t0 === 'text' ? [`${A(0)}.contains(${e.args[1].ty === 'text' && e.args[1].e !== 'str' ? `&${this.ex(e.args[1], P.call)}` : a[1]})`, P.call] : [`${A(0)}.contains(&${this.own(e.args[1])})`, P.call];
      case 'starts': return [`${A(0)}.starts_with(${e.args[1].e === 'str' ? a[1] : `&${A(1)}`})`, P.call];
      case 'ends': return [`${A(0)}.ends_with(${e.args[1].e === 'str' ? a[1] : `&${A(1)}`})`, P.call];
      case 'empty': return [`${A(0)}.is_empty()`, P.call];
      case 'even': return [`${this.ex(e.args[0], P.mul)} % 2 == 0`, P.cmp];
      case 'odd': return [`${this.ex(e.args[0], P.mul)} % 2 != 0`, P.cmp];
      case 'divisible': return [`${this.ex(e.args[0], P.mul)} % ${this.ex(e.args[1], P.mul + 1)} == 0`, P.cmp];
      case 'between': return this.between(e);
      case 'max2': return e.ty === 'float' ? [`${this.f(e.args[0], P.call)}.max(${this.f(e.args[1])})`, P.call] : [`${A(0)}.max(${a[1]})`, P.call];
      case 'min2': return e.ty === 'float' ? [`${this.f(e.args[0], P.call)}.min(${this.f(e.args[1])})`, P.call] : [`${A(0)}.min(${a[1]})`, P.call];
      default: NO();     // random numbers need a crate in Rust: the AI writes those programs
    }
  }
}

export const EMITTERS = { python: Python, javascript: JavaScript, typescript: TypeScript, ruby: Ruby, php: PHP, java: Java, csharp: CSharp, cpp: Cpp, go: Go, rust: Rust };

/** prog: parse() result. Returns { lines: [{ text, src }], code } or throws Unsupported. */
export function emit(prog, lang) {
  const E = EMITTERS[lang];
  if (!E) throw new Unsupported(`no writer for ${lang}`);
  if (prog.body.some(function walk(n) { return ['element', 'when', 'setText', 'hide', 'unhide', 'style'].includes(n.k) || ['body', 'other', 'handler'].some(k => (n[k] || []).some(walk)) || (n.branches || []).some(b => b.body.some(walk)); })) {
    throw new Unsupported('page parts are written as a web page');
  }
  const info = analyse(prog);
  const lines = new E(prog, info).code();
  return { lines, code: lines.map(l => l.text).join('\n') + '\n' };
}
