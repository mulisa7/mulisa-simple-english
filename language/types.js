// What kind of value each name and expression holds in a MULISA SIMPLE ENGLISH program: whole number, decimal, text, yes/no, a list
// of something, or a record. Python needs it to join text with numbers; Java, C#, C++, Go and Rust need it to declare every
// name. Also found here: where each name is first given a value, which names a function shares with the main program, and
// which functions wait or can fail (JavaScript makes those async, Java marks them "throws").
//
// Types are strings: int, float, text, bool, null, any, void, list:<type>, rec:<record name>.

export const elemOf = t => t && t.startsWith('list:') ? t.slice(5) : t === 'text' ? 'text' : 'any';
export const isList = t => !!t && t.startsWith('list:');
export const isNum = t => t === 'int' || t === 'float';

export function widen(a, b) {
  if (!a || a === 'null') return b || a;
  if (!b || b === 'null' || a === b) return a;
  if (isNum(a) && isNum(b)) return 'float';
  if (a === 'any') return b;
  if (b === 'any') return a;
  if (isList(a) && isList(b)) return 'list:' + widen(elemOf(a), elemOf(b));
  return 'any';
}

const LOOPS = new Set(['repeat', 'range', 'each', 'while', 'forever']);

export function analyse(prog) {
  const info = {
    scopes: new Map([['', new Map()]]),          // scope ('' = the main program, else a function's name) -> name -> { type, depth, first, loop, reads }
    funcs: new Map(),                             // name -> { params: [{ name, type }], ret, async, throws, globals: Set, writesGlobals: Set, node }
    records: new Map(),                           // record name -> Map field -> type (in the order the fields were made)
    uses: new Set(),                              // features: input, random, sleep, math, error, page
    sharedGlobals: new Set(),                     // names of the main program that a function uses
  };
  for (const n of prog.body) if (n.k === 'func') info.funcs.set(n.name, { params: n.params.map(name => ({ name, type: null })), ret: null, async: false, throws: false, globals: new Set(), writesGlobals: new Set(), node: n, callsTo: new Set() });
  // three rounds: a function's parameter types come from the calls, and return types from its "give back" lines
  for (let round = 0; round < 4; round++) walkProgram(prog, info);
  // async and throws pass along to the callers
  for (let changed = true; changed;) {
    changed = false;
    for (const f of info.funcs.values()) for (const c of f.callsTo) { const g = info.funcs.get(c); if (!g) continue; if (g.async && !f.async) { f.async = changed = true; } if (g.throws && !f.throws) { f.throws = changed = true; } }
  }
  return info;
}

function walkProgram(prog, info) {
  for (const s of info.scopes.values()) for (const v of s.values()) { v.reads = 0; v.seen = false; }
  info.mainAsync = false; info.mainThrows = false;
  const main = { name: '', vars: info.scopes.get(''), func: null };
  for (const n of prog.body) if (n.k !== 'func') stmt(n, main, info, 0);
  for (const n of prog.body) if (n.k === 'func') {
    const f = info.funcs.get(n.name);
    if (!info.scopes.has(n.name)) info.scopes.set(n.name, new Map());
    const vars = info.scopes.get(n.name);
    for (const p of f.params) { const v = vars.get(p.name) || { depth: 0, first: null, param: true }; v.type = p.type || v.type || 'any'; v.param = true; vars.set(p.name, v); }
    const sc = { name: n.name, vars, func: f };
    for (const s of n.body) stmt(s, sc, info, 0);
  }
}

function lookup(name, sc, info) {
  const local = sc.vars.get(name);
  if (local) return local;
  if (sc.func) { const g = info.scopes.get('').get(name); if (g) { sc.func.globals.add(name); info.sharedGlobals.add(name); return g; } }
  return null;
}

// a name gets a value: the first time (in this scope) is where it is declared
function define(name, type, sc, info, depth, node, extra = {}) {
  let v = sc.vars.get(name);
  if (!v && sc.func) {
    const g = info.scopes.get('').get(name);
    if (g && !g.loop) { sc.func.globals.add(name); sc.func.writesGlobals.add(name); info.sharedGlobals.add(name); g.type = widen(g.type, type); return g; }
  }
  if (!v) { v = { type, depth, first: node, reads: 0, ...extra }; sc.vars.set(name, v); return v; }
  if (!v.seen && !v.param && v.first == null) { v.first = node; v.depth = depth; }
  v.type = widen(v.type, type);
  Object.assign(v, extra);
  return v;
}

function stmt(n, sc, info, depth) {
  const T = e => typeOf(e, sc, info);
  const body = (b, d = depth + 1) => { for (const s of b || []) stmt(s, sc, info, d); };
  switch (n.k) {
    case 'print': n.values.forEach(T); break;
    case 'assign': {
      const t = T(n.value);
      if (n.value.e === 'record') {
        const rec = info.records.get(n.value.name) || new Map();
        for (const p of n.value.pairs) rec.set(p.field, widen(rec.get(p.field), typeOf(p.value, sc, info)));
        info.records.set(n.value.name, rec);
      }
      const v = define(n.name, t, sc, info, depth, n);
      v.seen = true;
      n.decl = v.first === n;
      break;
    }
    case 'ask': { info.uses.add('input'); T(n.prompt); const v = define(n.name, n.as === 'text' ? 'text' : n.as, sc, info, depth, n); v.seen = true; n.decl = v.first === n; break; }
    case 'update': {
      const t = T(n.value);
      const v = lookup(n.name, sc, info) || define(n.name, n.op === '+' && t === 'text' ? 'text' : t, sc, info, depth, n);
      if (sc.func && info.scopes.get('').get(n.name) === v) sc.func.writesGlobals.add(n.name);
      v.reads++;
      if (isList(v.type)) { n.list = true; v.type = 'list:' + widen(elemOf(v.type) === 'any' ? null : elemOf(v.type), t); n.elem = elemOf(v.type); }
      else if (v.type === 'text') n.text = true;
      else if (n.op === '/' && v.type === 'int') v.type = 'float';
      else v.type = widen(v.type, t === 'text' ? v.type : t);
      n.vtype = v.type;
      break;
    }
    case 'remove': case 'sort': case 'reverse': case 'clear': {
      const v = lookup(n.list || n.name, sc, info); if (v) { v.reads++; n.vtype = v.type; if (sc.func && info.scopes.get('').get(n.list || n.name) === v) sc.func.writesGlobals.add(n.list || n.name); }
      if (n.value) T(n.value);
      break;
    }
    case 'setField': {
      const v = lookup(n.obj, sc, info); if (v) v.reads++;
      const t = T(n.value);
      const recName = v && v.type && v.type.startsWith('rec:') ? v.type.slice(4) : n.obj;
      const rec = info.records.get(recName) || new Map();
      rec.set(n.field, widen(rec.get(n.field), t));
      info.records.set(recName, rec);
      n.rec = recName;
      break;
    }
    case 'setItem': { const v = lookup(n.list, sc, info); if (v) { v.reads++; n.vtype = v.type; } T(n.index); T(n.value); break; }
    case 'if': for (const b of n.branches) { T(b.cond); body(b.body); } body(n.other); break;
    case 'repeat': T(n.count); body(n.body); break;
    case 'range': {
      const t = widen(T(n.from), T(n.to)); if (n.step) T(n.step);
      define(n.name, t === 'float' ? 'float' : 'int', sc, info, depth + 1, null, { loop: true });
      body(n.body); break;
    }
    case 'each': {
      const lt = T(n.list);
      define(n.name, elemOf(lt), sc, info, depth + 1, null, { loop: true });
      n.ltype = lt;
      body(n.body); break;
    }
    case 'while': T(n.cond); body(n.body); break;
    case 'forever': body(n.body); break;
    case 'return': {
      if (n.value) { const t = T(n.value); if (sc.func) sc.func.ret = widen(sc.func.ret, t); }
      else if (sc.func && !sc.func.ret) sc.func.ret = 'void';
      break;
    }
    case 'call': T(n.call); break;
    case 'wait': info.uses.add('sleep'); T(n.seconds); if (sc.func) sc.func.async = true; else info.mainAsync = true; break;
    case 'try': info.uses.add('error'); body(n.body); body(n.handler); break;
    case 'fail': info.uses.add('error'); T(n.message); if (sc.func) sc.func.throws = true; else info.mainThrows = true; break;
    case 'element': case 'when': case 'setText': case 'hide': case 'unhide': case 'style':
      info.uses.add('page');
      if (n.text) T(n.text); if (n.value && typeof n.value === 'object') T(n.value); if (n.body) body(n.body); break;
    default: break;
  }
  void LOOPS;
}

export function typeOf(e, sc, info) {
  const t = typeInner(e, sc, info);
  e.ty = t;
  return t;
}

function typeInner(e, sc, info) {
  const T = x => typeOf(x, sc, info);
  switch (e.e) {
    case 'num': return e.float || !Number.isInteger(e.v) ? 'float' : 'int';
    case 'str': for (const p of e.parts) if (typeof p !== 'string') T(p); return 'text';
    case 'bool': return 'bool';
    case 'null': return 'null';
    case 'error': return 'text';
    case 'var': { const v = lookup(e.name, sc, info); if (v) { v.reads++; return v.type || 'any'; } return 'any'; }
    case 'bin': {
      const a = T(e.a), b = T(e.b);
      if (e.op === '+') { if (a === 'text' || b === 'text') return 'text'; if (isList(a) && isList(b)) return widen(a, b); }
      if (e.op === '/') return 'float';
      if (e.op === '**') return a === 'int' && b === 'int' ? 'int' : 'float';
      if (isNum(a) && isNum(b)) return a === 'int' && b === 'int' ? 'int' : 'float';
      return isNum(a) ? a : isNum(b) ? b : 'any';
    }
    case 'neg': return T(e.a);
    case 'cmp': case 'logic': T(e.a); T(e.b); return 'bool';
    case 'not': T(e.a); return 'bool';
    case 'list': { let t = null; for (const x of e.items) t = widen(t, T(x)); return 'list:' + (t || 'any'); }
    case 'record': for (const p of e.pairs) T(p.value); return 'rec:' + e.name;
    case 'call': {
      const f = info.funcs.get(e.name);
      const types = e.args.map(T);
      if (f) {
        types.forEach((t, i) => { if (f.params[i]) f.params[i].type = widen(f.params[i].type, t); });
        if (sc.func) sc.func.callsTo.add(e.name);
        if (f.async) { if (sc.func) sc.func.async = true; else info.mainAsync = true; }
        if (f.throws) { if (sc.func) sc.func.throws = true; else info.mainThrows = true; }
        return f.ret && f.ret !== 'void' ? f.ret : (f.ret || 'void');
      }
      return 'any';
    }
    case 'field': {
      const o = T(e.obj);
      const rec = info.records.get(o.startsWith('rec:') ? o.slice(4) : e.obj.name);
      e.rec = o.startsWith('rec:') ? o.slice(4) : e.obj.name;
      return rec?.get(e.field) || 'any';
    }
    case 'item': T(e.index); return elemOf(T(e.list));
    case 'last': return elemOf(T(e.list));
    case 'elemValue': return e.num ? 'float' : 'text';
    case 'fn': {
      const ts = e.args.map(T), a = ts[0];
      switch (e.f) {
        case 'len': return 'int';
        case 'sum': case 'max': case 'min': return elemOf(a) === 'any' ? 'float' : elemOf(a);
        case 'avg': case 'sqrt': case 'random': case 'num': return 'float';
        case 'abs': return a === 'int' ? 'int' : 'float';
        case 'round': if (ts.length > 1) return 'float'; return 'int';
        case 'upper': case 'lower': case 'str': case 'trim': return 'text';
        case 'int': case 'randint': if (e.f === 'randint') info.uses.add('random'); return 'int';
        case 'words': return 'list:text';
        case 'choice': info.uses.add('random'); return elemOf(a);
        case 'max2': case 'min2': return widen(ts[0], ts[1]);
        default: return 'bool';      // contains, starts, ends, empty, even, odd, divisible, between
      }
    }
    default: return 'any';
  }
}
