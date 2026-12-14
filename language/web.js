// Writes a MULISA SIMPLE ENGLISH page as three files: index.html (the parts of the page), style.css (how it looks) and script.js (what
// happens when someone clicks or types). Lines keep the English line they came from, the same way emit.js does.
import { analyse, isList } from './types.js';
import { EMITTERS, Unsupported } from './emit.js';

const TAGS = { h1: 'h1', h2: 'h2', h3: 'h3', p: 'p', button: 'button', input: 'input', number: 'input', ul: 'ul', img: 'img', a: 'a', hr: 'hr', output: 'div' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const kebab = k => k.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'part';
const plain = e => (e && e.e === 'str' && e.parts.every(p => typeof p === 'string') ? e.parts.join('') : null);
const walk = (list, f) => { for (const n of list || []) { f(n); walk(n.body, f); walk(n.other, f); walk(n.handler, f); for (const b of n.branches || []) walk(b.body, f); } };

const SIZE = { bold: ['font-weight', '700'], bigger: ['font-size', '1.35em'], big: ['font-size', '1.35em'], large: ['font-size', '1.35em'], larger: ['font-size', '1.35em'],
  smaller: ['font-size', '0.85em'], small: ['font-size', '0.85em'], round: ['border-radius', '999px'], rounded: ['border-radius', '999px'],
  centred: ['text-align', 'center'], centered: ['text-align', 'center'], wide: ['width', '100%'] };

class Page extends EMITTERS.javascript {
  constructor(prog, info, opts) {
    super(prog, info);
    this.opts = opts || {};
    this.elems = new Map();                       // name -> { kind, id }
    this.used = new Set();                        // names the script reaches for
    this.css = [];                                // { text, src }
    this.html = [];
    this.needOutput = false;
    walk(prog.body, n => { if (n.k === 'element' && n.name && !this.elems.has(n.name)) this.elems.set(n.name, { kind: n.kind, id: kebab(n.name) }); });
    this.onPage = new Set(prog.body.filter(n => n.k === 'element' && n.name).map(n => n.name));
    // a name that only one click handler uses is made inside that handler, not at the top of the script
    const owners = new Map();
    const note = (name, owner) => { if (!owners.has(name)) owners.set(name, new Set()); owners.get(name).add(owner); };
    const scan = (x, owner) => {
      if (!x || typeof x !== 'object') return;
      if (Array.isArray(x)) { x.forEach(y => scan(y, owner)); return; }
      if (x.k === 'when') { scan(x.body, x); return; }
      if (x.e === 'var') note(x.name, owner);
      if ((x.k === 'assign' || x.k === 'update' || x.k === 'ask') && x.name) note(x.name, owner);
      for (const [k, v] of Object.entries(x)) if (k !== 'ty' && v && typeof v === 'object') scan(v, owner);
    };
    scan(prog.body, '');
    this.localNodes = new Set(); this.localNames = new Set();
    walk(prog.body, w => {
      if (w.k !== 'when') return;
      for (const s of w.body) if ((s.k === 'assign' || s.k === 'ask') && s.decl && owners.get(s.name)?.size === 1 && owners.get(s.name).has(w)) { this.localNodes.add(s); this.localNames.add(s.name); }
    });
  }
  hoist(scope) {
    if (scope) return super.hoist(scope);
    for (const [name, v] of this.info.scopes.get('') || []) {
      if (v.loop || v.param || !v.first || v.depth === 0 || this.localNames.has(name)) continue;
      this.line(this.hoistDecl(name, v.type), v.first.line);
    }
  }
  decl(n) { return this.localNodes.has(n) ? 'let ' : super.decl(n); }
  el(name) {
    const e = this.elems.get(name);
    if (!e) throw new Unsupported(`there is no part of the page called ${name}`);
    // a part that only appears after a click is looked up when it is needed
    if (!this.onPage.has(name)) return `document.getElementById("${e.id}")`;
    this.used.add(name);
    return this.id(name) + 'El';
  }
  isBox(name) { const k = this.elems.get(name)?.kind; return k === 'input' || k === 'number'; }

  // ---- the parts of the page
  tag(n, inScript) {
    const tag = TAGS[n.kind] || 'div', id = n.name ? this.elems.get(n.name).id : null;
    const text = plain(n.text), attrs = [];
    if (id) attrs.push(`id="${id}"`);
    if (n.kind === 'output') attrs.push('class="output"');
    if (n.kind === 'number') attrs.push('type="number"');
    if (n.kind === 'input') attrs.push('type="text"');
    if ((n.kind === 'input' || n.kind === 'number') && text != null) attrs.push(`placeholder="${esc(text)}"`);
    if (n.kind === 'img') attrs.push(`src="${esc(text ?? '')}"`, 'alt=""');
    if (n.kind === 'a') attrs.push(`href="${esc(plain(n.href) ?? '#')}"`);
    const open = `<${tag}${attrs.length ? ' ' + attrs.join(' ') : ''}>`;
    if (['input', 'number', 'img', 'hr'].includes(n.kind)) return { html: open, later: null };
    // words that are worked out when the page runs are put in by the script
    const later = n.text && text == null ? n.text : null;
    return { html: `${open}${text != null && n.kind !== 'ul' ? esc(text) : ''}</${tag}>`, later };
  }
  s_element(n) {
    // a part made while the page runs (inside "when ... is clicked") is built by the script
    const { html, later } = this.tag(n, true);
    this.line(`document.querySelector("main").insertAdjacentHTML("beforeend", ${this.q(html)});`);
    if (later && n.name) this.line(`document.getElementById("${this.elems.get(n.name).id}").textContent = ${this.ex(later)};`);
  }
  s_when(n) {
    const asyncFn = n.body.some(function has(x) { return x.k === 'wait' || ['body', 'other', 'handler'].some(k => (x[k] || []).some(has)) || (x.branches || []).some(b => b.body.some(has)); });
    const head = asyncFn ? 'async () =>' : '() =>';
    if (n.event === 'load') {
      this.line(`window.addEventListener("load", ${head} {`);
    } else {
      this.line(`${this.el(n.target)}.addEventListener("${n.event}", ${head} {`);
    }
    this.body(n.body);
    this.line('});', n.line);
  }
  s_setText(n) {
    const kind = this.elems.get(n.elem)?.kind, el = this.el(n.elem);
    if (kind === 'ul') {
      if (isList(n.value.ty)) return this.line(`${el}.replaceChildren(...${this.ex(n.value, 9)}.map((item) => Object.assign(document.createElement("li"), { textContent: item })));`);
      return this.line(`${el}.append(Object.assign(document.createElement("li"), { textContent: ${this.ex(n.value)} }));`);
    }
    if (kind === 'img') return this.line(`${el}.src = ${this.ex(n.value)};`);
    this.line(`${el}.${this.isBox(n.elem) ? 'value' : 'textContent'} = ${this.ex(n.value)};`);
  }
  s_hide(n) { this.line(`${this.el(n.elem)}.hidden = true;`); }
  s_unhide(n) { this.line(`${this.el(n.elem)}.hidden = false;`); }
  s_style(n) {
    // a change of look while the page runs goes on the part itself
    const target = n.target && this.elems.has(n.target) ? this.el(n.target) : 'document.body';
    const map = { background: 'background', color: 'color', font: 'fontFamily' };
    if (n.prop === 'theme') return this.line(`document.body.classList.toggle("dark", ${n.value === 'dark'});`);
    if (map[n.prop]) return this.line(`${target}.style.${map[n.prop]} = ${this.q(n.prop === 'font' ? `"${n.value}", system-ui, sans-serif` : n.value)};`);
    const s = SIZE[n.prop];
    if (s) this.line(`${target}.style.${s[0].replace(/-([a-z])/g, (_, c) => c.toUpperCase())} = ${this.q(s[1])};`);
  }
  s_print(n) {
    this.needOutput = true;
    this.line(`show(${n.values.map(x => this.ex(x)).join(', ')});`);
  }
  e_elemValue(e) {
    const el = this.el(e.elem), box = this.isBox(e.elem);
    const v = `${el}.${box ? 'value' : 'textContent'}`;
    return e.num ? [`Number(${v})`, 9] : [v, 9];
  }

  // ---- how the page looks: the styling the English asked for, at the top level, becomes style.css
  styleRules(list) {
    const rules = [];
    for (const n of list) {
      if (n.k !== 'style') continue;
      const sel = n.target ? (this.elems.has(n.target) ? `#${this.elems.get(n.target).id}` : /^button/.test(n.target) ? 'button' : /^heading/.test(n.target) ? 'h1, h2, h3' : 'p') : null;
      if (!n.target && n.prop === 'theme') { rules.push({ sel: ':root', decl: n.value === 'dark' ? ['--bg: #101114', '--text: #ececf1', '--card: #1b1c21', '--line: #2c2d35'] : ['--bg: #ffffff', '--text: #18181b', '--card: #f4f4f5', '--line: #e4e4e7'], src: n.line }); continue; }
      if (!n.target && n.prop === 'background') { rules.push({ sel: ':root', decl: [`--bg: ${n.value}`], src: n.line }); continue; }
      if (!n.target && n.prop === 'color') { rules.push({ sel: ':root', decl: [`--text: ${n.value}`], src: n.line }); continue; }
      if (!n.target && n.prop === 'font') { rules.push({ sel: ':root', decl: [`--font: "${n.value}", system-ui, sans-serif`], src: n.line }); continue; }
      if (sel === 'button' && n.prop === 'color') { rules.push({ sel: ':root', decl: [`--accent: ${n.value}`], src: n.line }); continue; }
      if (n.prop === 'color' || n.prop === 'background') { rules.push({ sel, decl: [`${n.prop}: ${n.value}`], src: n.line }); continue; }
      const s = SIZE[n.prop];
      if (s) rules.push({ sel, decl: [`${s[0]}: ${s[1]}`], src: n.line });
    }
    return rules;
  }

  program() {
    const top = this.prog.body;
    const theme = this.opts.theme || {};
    // style.css: a calm starting look, then the English styling on top
    const css = (text, src = null) => this.css.push({ text, src });
    css(':root {');
    css(`  --bg: ${theme.background || '#ffffff'};`);
    css(`  --text: ${theme.text || '#18181b'};`);
    css(`  --accent: ${theme.accent || '#2563eb'};`);
    css(`  --card: ${theme.card || '#f4f4f5'};`);
    css(`  --line: ${theme.line || '#e4e4e7'};`);
    css(`  --radius: ${theme.radius || '10px'};`);
    css(`  --font: ${theme.font ? `"${theme.font}", ` : ''}system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;`);
    css('}');
    css('');
    for (const t of ['* { box-sizing: border-box; }', '',
      'body {', '  margin: 0;', '  background: var(--bg);', '  color: var(--text);', '  font-family: var(--font);', '  line-height: 1.5;', '}', '',
      'main {', '  max-width: 720px;', '  margin: 0 auto;', '  padding: 32px 20px;', '  display: flex;', '  flex-direction: column;', '  gap: 14px;', '}', '',
      'h1, h2, h3 { margin: 0; line-height: 1.2; }', '',
      'button {', '  align-self: flex-start;', '  padding: 10px 18px;', '  border: 0;', '  border-radius: var(--radius);', '  background: var(--accent);', '  color: #fff;', '  font: inherit;', '  font-weight: 600;', '  cursor: pointer;', '}', '',
      'button:hover { filter: brightness(1.1); }', '',
      'input {', '  padding: 10px 12px;', '  border: 1px solid var(--line);', '  border-radius: var(--radius);', '  background: var(--card);', '  color: inherit;', '  font: inherit;', '}', '',
      'img { max-width: 100%; border-radius: var(--radius); }', '',
      'a { color: var(--accent); }', '',
      'ul { margin: 0; padding-left: 20px; }', '',
      '.output {', '  min-height: 24px;', '  padding: 12px 14px;', '  border-radius: var(--radius);', '  background: var(--card);', '  white-space: pre-wrap;', '}', '',
      'body.dark { --bg: #101114; --text: #ececf1; --card: #1b1c21; --line: #2c2d35; }']) css(t);
    const rules = this.styleRules(top);
    if (rules.length) css('');
    for (const r of rules) { css(`${r.sel} {`, r.src); for (const d of r.decl) css(`  ${d};`, r.src); css('}', r.src); }

    // script.js: everything that is not a part of the page or its look
    const script = top.filter(n => n.k !== 'element' && n.k !== 'style');
    const funcs = script.filter(n => n.k === 'func'), main = script.filter(n => n.k !== 'func');
    if (this.info.uses.has('sleep')) { this.line('const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));', null); this.blank(); }
    const showAt = this.out.length;
    for (const f of funcs) { this.st(f); this.blank(); }
    if (this.info.mainAsync) { this.line('(async () => {', null); this.depth++; }
    this.hoist('');
    const later = [];
    for (const n of top.filter(x => x.k === 'element')) { const t = this.tag(n, false); if (t.later && n.name) later.push([n, t.later]); }
    for (const [n, e] of later) { this.src = n.line; this.line(`${this.el(n.name)}.textContent = ${this.ex(e)};`); }
    for (const s of main) this.st(s);
    if (this.info.mainAsync) { this.depth--; this.line('})();', null); }
    const hasOutput = [...this.elems.values()].some(e => e.kind === 'output');
    const outId = hasOutput ? [...this.elems.values()].find(e => e.kind === 'output').id : 'output';
    const head = [];
    for (const name of this.used) head.push({ text: `const ${this.id(name)}El = document.getElementById("${this.elems.get(name).id}");`, src: null });
    if (this.needOutput) {
      head.push({ text: '', src: null });
      head.push({ text: '// "say" writes a new line in the output box', src: null });
      head.push({ text: 'function show(...values) {', src: null });
      head.push({ text: '  const line = document.createElement("p");', src: null });
      head.push({ text: '  line.textContent = values.join(" ");', src: null });
      head.push({ text: `  document.getElementById("${outId}").append(line);`, src: null });
      head.push({ text: '}', src: null });
    }
    if (head.length) head.push({ text: '', src: null });
    this.out.splice(showAt, 0, ...head);
    while (this.out.length && this.out.at(-1).text === '') this.out.pop();

    // index.html: the parts in the order the English names them
    const title = plain(top.find(n => n.k === 'element' && n.kind === 'h1')?.text) || 'My page';
    const h = (text, src = null) => this.html.push({ text, src });
    h('<!DOCTYPE html>'); h('<html lang="en">'); h('<head>');
    h('  <meta charset="utf-8">'); h('  <meta name="viewport" content="width=device-width, initial-scale=1">');
    h(`  <title>${esc(title)}</title>`); h('  <link rel="stylesheet" href="style.css">'); h('</head>'); h('<body>'); h('  <main>');
    for (const n of top.filter(x => x.k === 'element')) {
      const t = this.tag(n, false);
      if (n.kind === 'ul' && plain(n.text)) { h(`    ${t.html.replace('</ul>', '')}`, n.line); for (const item of plain(n.text).split(/\s*,\s*/)) h(`      <li>${esc(item)}</li>`, n.line); h('    </ul>', n.line); continue; }
      h(`    ${t.html}`, n.line);
    }
    if (this.needOutput && !hasOutput) h('    <div id="output" class="output"></div>');
    h('  </main>');
    if (this.out.some(l => l.text)) h('  <script src="script.js"></script>');
    h('</body>'); h('</html>');
  }
}

/** prog: parse() result. Returns [{ name, part, lines, code }]: index.html, style.css and (when there is anything to run) script.js. */
export function emitPage(prog, opts = {}) {
  const info = analyse(prog);
  const p = new Page(prog, info, opts);
  p.program();
  const file = (name, part, lines) => ({ name, part, lines, code: lines.map(l => l.text).join('\n') + '\n' });
  const files = [file('index.html', 'front', p.html), file('style.css', 'styling', p.css)];
  if (p.out.some(l => l.text)) files.push(file('script.js', 'front', p.out));
  return files;
}

/** One page to show in a preview frame: the three files joined, so it needs nothing from outside. */
export function bundle(files) {
  const get = n => files.find(f => f.name === n)?.code || '';
  let html = get('index.html') || '<!DOCTYPE html><html><head></head><body></body></html>';
  html = html.replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${get('style.css')}</style>`);
  html = html.replace('<script src="script.js"></script>', () => `<script>\n${get('script.js').replace(/<\/script/gi, '<\\/script')}</script>`);
  return html;
}
