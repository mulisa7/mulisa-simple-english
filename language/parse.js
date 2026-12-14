// MULISA SIMPLE ENGLISH: a programming language written as plain English sentences, one instruction per line.
//
//   repeat 5 times:            -> for _ in range(5):
//     say "Hello"              ->     print("Hello")
//
// This file reads the sentences into a tree of statements and expressions. emit.js writes the tree out as Python,
// JavaScript and the other languages, web.js as a web page. It runs in the browser and on the server and needs nothing else.
//
// Blocks are shown by indenting the lines under a line that ends with ":" (like Python). People who do not indent can close a
// block with a line that says "end" (or "done") instead.

export const NUMBER_WORDS = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, fifty: 50, hundred: 100, thousand: 1000 };

// the name of a thing: lower case, without "the"/"a"/"my" in front, words kept apart by single spaces ("the Total Price" -> "total price")
export function key(s) {
  return String(s || '').toLowerCase().replace(/[’']s\b/g, '').replace(/[^a-z0-9_ ]+/g, ' ').trim().replace(/\s+/g, ' ')
    .replace(/^(?:the|a|an|my|our|your|this|that)\s+/, '');
}

// strings are taken out before a line is read, so words inside quotes ("add 1 to x") never look like instructions
const OPEN = '\u0001', CLOSE = '\u0002';
export function mask(line) {
  const strings = [];
  const text = String(line).replace(/"((?:[^"\\]|\\.)*)"|“([^”]*)”/g, (_, a, b) => { strings.push((a ?? b).replace(/\\"/g, '"')); return `${OPEN}${strings.length - 1}${CLOSE}`; });
  return { text, strings };
}

const END = /^(?:end|done|end (?:if|repeat|loop|define|function|when|try|for|while)|that's it|finish)$/i;
const ELSE_IF = /^(?:otherwise|else),? if\s+(.+)$/i;
const ELSE = /^(?:otherwise|else|if not)$/i;
const HANDLER = /^(?:if (?:it|that|this) fails|if something goes wrong|if there is an error|on error|catch(?: the error)?|otherwise if it fails)$/i;

const ELEMENTS = {
  heading: 'h1', title: 'h1', 'big heading': 'h1', 'smaller heading': 'h2', subheading: 'h2', 'small heading': 'h3',
  text: 'p', paragraph: 'p', words: 'p', button: 'button', 'text box': 'input', 'input box': 'input', input: 'input', box: 'input',
  'number box': 'number', 'list': 'ul', image: 'img', picture: 'img', link: 'a', line: 'hr', 'output area': 'output',
};
// "until guess is secret" runs while guess != secret: a plain comparison is turned around rather than wrapped in "not"
const OPPOSITE = { '==': '!=', '!=': '==', '<': '>=', '>=': '<', '>': '<=', '<=': '>' };
function negate(e) {
  if (e && e.e === 'cmp' && OPPOSITE[e.op]) return { ...e, op: OPPOSITE[e.op] };
  if (e && e.e === 'not') return e.a;
  return { e: 'not', a: e };
}

// "called bill that says "Amount"": the name, then the words shown on it
const NAMED_RE = /\s*(?:called|named)\s+(.+?)(?:\s+(?:that says|which says|saying|showing)\s+(.+))?$/i;
const KINDS = Object.keys(ELEMENTS).sort((a, b) => b.length - a.length).join('|');
const ELEMENT_RE = new RegExp(`^(?:show|add|put) (?:a |an |the |another )(${KINDS})\\b\\s*(.*)$|^show (${KINDS})\\s+((?:\\u0001|called |named |that says |saying ).*)$`, 'i');
function elementMatch(t) {
  const m = ELEMENT_RE.exec(t);
  if (!m) return null;
  const kind = (m[1] || m[3]).toLowerCase(), rest = m[1] ? m[2] : m[4];
  // "show the list" or "add a button" with nothing after it is a name in the program, not a new part of the page;
  // "add a list called x" is a list of values ("show a list called x" puts one on the page)
  if (/^(?:show|add|put) the /i.test(t) && !/(?:called|named)\s/i.test(rest)) return null;
  if (/^(?:add|put) /i.test(t) && (kind === 'list' || !/(?:called|named)\s|^\u0001/i.test(rest))) return null;
  return [m[0], kind, rest];
}

// the colours a page may use, as CSS knows them ("dark blue" -> darkblue)
export const COLOURS = new Set(['black', 'white', 'red', 'green', 'blue', 'yellow', 'orange', 'purple', 'pink', 'brown', 'grey', 'gray', 'silver',
  'gold', 'navy', 'teal', 'maroon', 'olive', 'lime', 'aqua', 'cyan', 'magenta', 'violet', 'indigo', 'coral', 'salmon', 'tomato', 'crimson', 'khaki',
  'beige', 'ivory', 'lavender', 'turquoise', 'tan', 'darkblue', 'darkgreen', 'darkred', 'darkgrey', 'darkgray', 'lightblue', 'lightgreen',
  'lightgrey', 'lightgray', 'lightyellow', 'lightpink', 'skyblue', 'royalblue', 'steelblue', 'forestgreen', 'seagreen', 'hotpink', 'darkorange',
  'slategray', 'slategrey', 'whitesmoke', 'mintcream', 'midnightblue', 'chocolate', 'plum', 'orchid', 'transparent']);
export function colourOf(s) {
  const t = String(s || '').trim().toLowerCase().replace(/^(?:the colour|the color|colour|color)\s+/, '');
  if (/^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/.test(t)) return t;
  const joined = t.replace(/\s+/g, '');
  return COLOURS.has(joined) ? joined : null;
}

/** Read a whole program. Returns { body, names, errors }: errors are lines that are not MULISA SIMPLE ENGLISH (the AI writes those). */
export function parse(source) {
  const lines = [];
  String(source || '').replace(/\r/g, '').split('\n').forEach((raw, no) => {
    const expanded = raw.replace(/\t/g, '    ');
    const text = expanded.trim().replace(/[.;]\s*$/, '').replace(/:\s*$/, '').trim();
    if (!text) return;
    lines.push({ no, indent: expanded.length - expanded.trimStart().length, text, raw: raw.trim(), colon: /:\s*$/.test(raw.trim()) });
  });
  const names = collectNames(lines);
  const p = new Parser(lines, names);
  const body = p.block(0, 0, false).body;
  return { body, names, errors: p.unknown };
}

// first pass: every name the program makes (variables, lists, records, functions, page parts), so that later lines can use names of
// more than one word ("the total price") and call functions without brackets
function collectNames(lines) {
  const n = { vars: new Set(), lists: new Set(), records: new Map(), funcs: new Map(), elems: new Map() };
  const maybe = [];   // "number of apples" is a name, unless the part after "of" is a record ("the age of person")
  const add = s => { const k = key(s); if (k && !/^(?:text|background|page|value|words) (?:of|in)\b/.test(k) && !/[’']s\b/.test(s)) (/\bof\b/.test(k) ? maybe.push(k) : n.vars.add(k)); return k; };
  for (const L of lines) {
    const t = mask(L.text).text;
    let m;
    if ((m = /^(?:set|change) (.+?) (?:to|equal to|equals?) (.+)$/i.exec(t))) {
      if (!/^the (?:text|value|words) (?:of|in) /i.test(m[1]) && !/[’']s\b/i.test(m[1]) && !/^item /i.test(m[1])) {
        const k = add(m[1]);
        if (/^(?:a |an )?(?:empty |new )?list\b|^\[/i.test(m[2])) n.lists.add(k);
      }
    } else if ((m = /^let (.+?) be (.+)$/i.exec(t))) { const k = add(m[1]); if (/^(?:a |an )?(?:empty |new )?list\b|^\[/i.test(m[2])) n.lists.add(k); }
    else if ((m = /^remember (.+) as (.+)$/i.exec(t))) add(m[2]);
    else if ((m = /^make (?:a |an )?(?:empty |new )?list (?:called|named) (.+?)(?: with (.+))?$/i.exec(t))) n.lists.add(add(m[1]));
    else if ((m = /^make (?:a |an )?(?:new )?(?:record|dictionary|object|map) (?:called|named) (.+?)(?: with (.+))?$/i.exec(t))) n.records.set(add(m[1]), new Set());
    else if ((m = /^ask\b.* (?:as|in|into) (.+)$/i.exec(t))) add(m[1]);
    else if (/^count from /i.test(t)) n.vars.add('number');
    else if ((m = /^(?:repeat with|count|for each|for every|for) (.+?) from /i.exec(t))) add(m[1]);
    else if ((m = /^(?:for each|for every|for|with each) (.+?) in /i.exec(t))) add(m[1]);
    else if ((m = FUNC_RE.exec(t))) {
      const params = splitList(m[2] || '').map(key).filter(Boolean);
      n.funcs.set(key(m[1]), { params });
      for (const q of params) n.vars.add(q);
    } else if ((m = elementMatch(t))) {
      const named = NAMED_RE.exec(m[2]);
      if (named) n.elems.set(key(named[1]), ELEMENTS[m[1].toLowerCase()]);
    }
  }
  for (const k of maybe) if (!n.records.has(k.split(/ of /).pop())) n.vars.add(k);
  return n;
}
const FUNC_RE = /^(?:define|to|function|make a function called|define a function called|create a function called|a function called) (.+?)(?: (?:with|that takes|taking|using|given|needing) (.+))?$/i;

// "a, b and c" -> ['a', 'b', 'c'] (masked text, so a comma inside a string is never a separator)
function splitList(s) {
  return String(s || '').split(/\s*,\s*(?:and\s+)?|\s+and\s+/i).map(x => x.trim()).filter(Boolean);
}

class Parser {
  constructor(lines, names) { this.lines = lines; this.names = names; this.unknown = []; this.loopDepth = 0; }

  // the lines of one block: deeper than indent, or (endMode) up to a line that says "end"
  block(i, indent, endMode) {
    const body = [];
    while (i < this.lines.length) {
      const L = this.lines[i];
      if (L.indent < indent) break;
      if (endMode && L.indent === indent && (END.test(L.text) || ELSE_IF.test(L.text) || ELSE.test(L.text) || HANDLER.test(L.text))) break;
      if (END.test(L.text)) { i++; continue; }
      const r = this.statement(i);
      if (r.node) body.push(r.node);
      i = r.next;
    }
    return { body, next: i };
  }

  // the body of a line that opens a block (if, repeat, define ...)
  child(i) {
    const L = this.lines[i], nx = this.lines[i + 1];
    if (nx && nx.indent > L.indent) return this.block(i + 1, nx.indent, false);
    // no indent: the block runs to a line that says "end" at the same depth, if there is one before the code goes back out
    for (let j = i + 1; j < this.lines.length && this.lines[j].indent >= L.indent; j++) {
      if (this.lines[j].indent === L.indent && END.test(this.lines[j].text)) return { ...this.block(i + 1, L.indent, true), endMode: true };
    }
    return { body: [], next: i + 1 };
  }

  closeEnd(r) {
    // an "end" that closed an unindented block is used up here
    if (r.endMode && this.lines[r.next] && END.test(this.lines[r.next].text)) return r.next + 1;
    return r.next;
  }

  // a line that cannot be read is kept as an "unknown" line (the AI writes those) instead of stopping the whole program
  statement(i) {
    try { return this.statementInner(i); } catch {
      const L = this.lines[i];
      this.unknown.push({ line: L.no, text: L.raw });
      return { node: { k: 'unknown', text: L.raw, line: L.no }, next: i + 1 };
    }
  }

  statementInner(i) {
    const L = this.lines[i];
    const { text, strings } = mask(L.text);
    const ex = s => this.expr(s, strings);
    const node = (n, next = i + 1) => ({ node: { ...n, line: L.no }, next });
    const opener = (n, wrap) => {
      if (n.k === 'each' || n.k === 'range' || n.k === 'repeat' || n.k === 'while' || n.k === 'forever') this.loopDepth++;
      const r = this.child(i);
      if (n.k === 'each' || n.k === 'range' || n.k === 'repeat' || n.k === 'while' || n.k === 'forever') this.loopDepth--;
      return { node: { ...n, body: r.body, line: L.no, ...(wrap || {}) }, next: this.closeEnd(r) };
    };
    let m;

    if ((m = /^(?:note|comment)\b:?\s*(.*)$/i.exec(L.text)) || (m = /^(?:#|\/\/)\s?(.*)$/.exec(L.text))) return node({ k: 'comment', text: m[1] });

    // ---- the page: parts, events, styling (web.js writes these; other languages leave them to the AI)
    if ((m = elementMatch(text))) {
      const kind = ELEMENTS[m[1].toLowerCase()];
      let rest = m[2], name = null, href = null;
      const named = NAMED_RE.exec(rest);
      if (named) { name = key(named[1]); rest = `${rest.slice(0, named.index)} ${named[2] || ''}`.trim(); }
      const to = /\s+(?:to|going to|that goes to)\s+(.+)$/i.exec(rest);
      if (kind === 'a' && to) { href = ex(to[1]); rest = rest.slice(0, to.index); }
      const label = rest.trim().replace(/^(?:that says|saying|with|showing)\s+/i, '');
      return node({ k: 'element', kind, name, text: label ? ex(label) : null, href });
    }
    if ((m = /^when (?:the )?(?:page|window|app) (?:loads|opens|starts|is ready)$/i.exec(text))) return opener({ k: 'when', event: 'load', target: null });
    if ((m = /^when (?:the )?(?:button )?(.+?) is (?:clicked|pressed|tapped)$/i.exec(text)) || (m = /^when (?:someone |you )?(?:clicks?|presses?|taps?) (?:on )?(?:the )?(?:button )?(.+)$/i.exec(text))) return opener({ k: 'when', event: 'click', target: key(m[1]) });
    if ((m = /^when (?:the )?(.+?) (?:changes|is changed|is typed in|gets typed in)$/i.exec(text))) return opener({ k: 'when', event: 'input', target: key(m[1]) });
    if ((m = /^(?:set|change) the (?:text|words) (?:of|in) (.+?) to (.+)$/i.exec(text))) return node({ k: 'setText', elem: key(m[1]), value: ex(m[2]) });
    if ((m = /^(?:show|put|write) (.+) (?:in|into|inside) (?:the )?(.+)$/i.exec(text)) && this.names.elems.has(key(m[2]))) return node({ k: 'setText', elem: key(m[2]), value: ex(m[1]) });
    if ((m = /^hide (.+)$/i.exec(text)) && this.names.elems.has(key(m[1]))) return node({ k: 'hide', elem: key(m[1]) });
    if ((m = /^show (.+)$/i.exec(text)) && this.names.elems.has(key(m[1]))) return node({ k: 'unhide', elem: key(m[1]) });
    if ((m = /^use (?:the )?font (.+)$/i.exec(text))) return node({ k: 'style', target: null, prop: 'font', value: strings[+(/\u0001(\d+)/.exec(m[1]) || [])[1]] ?? m[1].trim() });
    if ((m = /^make (?:the )?page (dark|light)$/i.exec(text))) return node({ k: 'style', target: null, prop: 'theme', value: m[1].toLowerCase() });
    if ((m = /^make (?:the )?(?:page )?background (.+)$/i.exec(text)) && colourOf(m[1])) return node({ k: 'style', target: null, prop: 'background', value: colourOf(m[1]) });
    if ((m = /^make (?:the )?(?:text|writing|words) (.+)$/i.exec(text)) && colourOf(m[1])) return node({ k: 'style', target: null, prop: 'color', value: colourOf(m[1]) });
    if ((m = /^make (.+?)(?:[’']s| ) ?background (.+)$/i.exec(text)) && this.names.elems.has(key(m[1])) && colourOf(m[2])) return node({ k: 'style', target: key(m[1]), prop: 'background', value: colourOf(m[2]) });
    if ((m = /^make (?:the )?(.+?) (bold|bigger|big|large|larger|smaller|small|round|rounded|centred|centered|wide)$/i.exec(text)) && (this.names.elems.has(key(m[1])) || /^(?:buttons?|headings?|text)$/i.test(m[1]))) return node({ k: 'style', target: key(m[1]), prop: m[2].toLowerCase(), value: true });
    if ((m = /^make (?:the )?(.+?) (.+)$/i.exec(text)) && (this.names.elems.has(key(m[1])) || /^(?:buttons?|headings?)$/i.test(m[1])) && colourOf(m[2])) return node({ k: 'style', target: key(m[1]), prop: 'color', value: colourOf(m[2]) });

    // ---- saying things
    if (/^(?:say|print) (?:nothing|a blank line|an empty line)$/i.test(text)) return node({ k: 'print', values: [] });
    if ((m = /^(?:say|show|print|display|write(?: out)?|tell (?:the user|me|them))\s+(.+)$/i.exec(text))) return node({ k: 'print', values: this.args(m[1], strings) });

    // ---- lists and records
    if ((m = /^make (?:a |an )?(?:empty |new )?list (?:called|named) (.+?)(?: (?:with|of|holding|containing) (.+))?$/i.exec(text))) return node({ k: 'assign', name: key(m[1]), value: { e: 'list', items: m[2] ? this.args(m[2], strings) : [] } });
    if ((m = /^make (?:a |an )?(?:new )?(?:record|dictionary|object|map) (?:called|named) (.+?)(?: with (.+))?$/i.exec(text))) {
      const pairs = [];
      for (const part of String(m[2] || '').split(/\s*,\s*(?:and\s+)?|\s+and\s+(?=\w+\s*(?:is\s|:|\u0001|\d|true|false|yes|no))/i).filter(Boolean)) {
        const pm = /^(?:the )?([a-z_][\w]*(?: [a-z_][\w]*)?)\s*(?:is|:|=|of)?\s+(.+)$/i.exec(part.trim());
        if (pm) pairs.push({ field: key(pm[1]), value: ex(pm[2]) });
      }
      const rec = this.names.records.get(key(m[1]));
      for (const p of pairs) rec?.add(p.field);
      return node({ k: 'assign', name: key(m[1]), value: { e: 'record', name: key(m[1]), pairs } });
    }

    // ---- names for values
    if ((m = /^(?:set|change) (.+?) (?:to|equal to|equals?) (.+)$/i.exec(text)) || (m = /^let (.+?) be (.+)$/i.exec(text)) || (m = /^make (.+?) equal (?:to )?(.+)$/i.exec(text))
      || ((m = /^([a-z_]\w*(?: [a-z_]\w*){0,3})\s*=\s*(.+)$/i.exec(text)) && !/^(?:if|while|until|repeat|for|say|show|print|when|otherwise|else|give|return)\b/i.test(text))) {
      const target = m[1].trim();
      let tm;
      if ((tm = /^item (.+?) (?:of|in) (.+)$/i.exec(target))) return node({ k: 'setItem', list: key(tm[2]), index: ex(tm[1]), value: ex(m[2]) });
      if ((tm = /^(?:the )?(.+?)[’']s (.+)$/i.exec(target)) || ((tm = /^(?:the )?(\w+) of (.+)$/i.exec(target)) && this.names.records.has(key(tm[2])) && (tm = [tm[0], tm[2], tm[1]]))) {
        this.names.records.get(key(tm[1]))?.add(key(tm[2]));
        return node({ k: 'setField', obj: key(tm[1]), field: key(tm[2]), value: ex(m[2]) });
      }
      return node({ k: 'assign', name: key(target), value: ex(m[2]) });
    }
    if ((m = /^remember (.+) as (.+)$/i.exec(text))) return node({ k: 'assign', name: key(m[2]), value: ex(m[1]) });

    // ---- changing a number, a text or a list
    if ((m = /^(?:add|append|put) (.+) (?:to|onto|into|on to|at the end of) (.+)$/i.exec(text))) return node({ k: 'update', op: '+', name: key(m[2]), value: ex(m[1]) });
    if ((m = /^(?:subtract|take away|take) (.+) (?:from|away from) (.+)$/i.exec(text))) return node({ k: 'update', op: '-', name: key(m[2]), value: ex(m[1]) });
    if ((m = /^(?:increase|raise) (.+?) by (.+)$/i.exec(text))) return node({ k: 'update', op: '+', name: key(m[1]), value: ex(m[2]) });
    if ((m = /^(?:decrease|lower|reduce) (.+?) by (.+)$/i.exec(text))) return node({ k: 'update', op: '-', name: key(m[1]), value: ex(m[2]) });
    if ((m = /^multiply (.+?) by (.+)$/i.exec(text))) return node({ k: 'update', op: '*', name: key(m[1]), value: ex(m[2]) });
    if ((m = /^divide (.+?) by (.+)$/i.exec(text))) return node({ k: 'update', op: '/', name: key(m[1]), value: ex(m[2]) });
    if ((m = /^(?:add one to|increase) (.+)$/i.exec(text))) return node({ k: 'update', op: '+', name: key(m[1]), value: { e: 'num', v: 1 } });
    // only for a list the program has made: "sort the words by how long they are" is not plain MULISA SIMPLE ENGLISH, so Amigo writes it
    const made = s => this.names.vars.has(key(s)) || this.names.lists.has(key(s));
    if (((m = /^remove (.+) from (.+)$/i.exec(text)) || (m = /^take (.+) out of (.+)$/i.exec(text))) && made(m[2])) return node({ k: 'remove', list: key(m[2]), value: ex(m[1]) });
    if ((m = /^sort (.+?)(?: (from (?:biggest|largest|highest) to (?:smallest|lowest)|in reverse(?: order)?|backwards|from z to a|largest first|biggest first)| (?:from smallest to (?:biggest|largest)|from a to z|smallest first))?$/i.exec(text)) && made(m[1])) return node({ k: 'sort', list: key(m[1]), desc: !!m[2] });
    if ((m = /^(?:reverse|flip) (.+)$/i.exec(text)) && made(m[1])) return node({ k: 'reverse', list: key(m[1]) });
    if ((m = /^(?:clear|empty|wipe) (.+)$/i.exec(text)) && made(m[1])) return node({ k: 'clear', name: key(m[1]) });

    // ---- decisions
    if ((m = /^if (.+?)(?:,? then |, )(.+)$/i.exec(text)) && /^(?:say|show|print|set|add|subtract|stop|skip|give back|return|call|change|increase|decrease|remove|wait|fail)\b/i.test(m[2])) {
      const inner = new Parser([{ ...L, text: L.text.slice(L.text.length - this.unmaskLen(m[2], strings)) }], this.names);
      inner.loopDepth = this.loopDepth;
      const r = inner.statementInner(0);
      this.unknown.push(...inner.unknown);
      return node({ k: 'if', branches: [{ cond: ex(m[1]), body: r.node ? [r.node] : [] }], other: null });
    }
    if ((m = /^if (.+)$/i.exec(text))) {
      const first = this.child(i);
      const branches = [{ cond: ex(m[1]), body: first.body }];
      let other = null, next = first.next, closedByEnd = first.endMode && this.lines[next] && END.test(this.lines[next].text);
      while (!closedByEnd && next < this.lines.length && this.lines[next].indent === L.indent) {
        const N = this.lines[next], nm = mask(N.text);
        let em;
        if ((em = ELSE_IF.exec(nm.text))) {
          const r = this.child(next);
          branches.push({ cond: this.expr(em[1], nm.strings), body: r.body });
          next = r.next; closedByEnd = r.endMode && this.lines[next] && END.test(this.lines[next].text);
        } else if (ELSE.test(N.text)) {
          const r = this.child(next);
          other = r.body; next = r.next; closedByEnd = r.endMode && this.lines[next] && END.test(this.lines[next].text);
          break;
        } else break;
      }
      if (closedByEnd) next++;
      return { node: { k: 'if', branches, other, line: L.no }, next };
    }

    // ---- repeating
    if ((m = /^(?:repeat|do this|do the following|do these|loop)(?: (?:this|the following|these lines|these))? (.+?) times?$/i.exec(text))) return opener({ k: 'repeat', count: ex(m[1]) });
    if (/^(?:repeat|loop|keep going|keep repeating)? ?(?:forever|always|for ever)$/i.test(text) || /^forever$/i.test(text)) return opener({ k: 'forever' });
    if ((m = /^(?:repeat |keep going |keep repeating |loop |do this )?(?:while|as long as) (.+)$/i.exec(text))) return opener({ k: 'while', cond: ex(m[1]) });
    if ((m = /^(?:repeat |keep going |keep repeating |loop |do this )?until (.+)$/i.exec(text))) return opener({ k: 'while', cond: negate(ex(m[1])) });
    if ((m = /^count from (.+?) (to|up to|down to|until|through) (.+?)(?: by (.+))?$/i.exec(text))) return opener({ k: 'range', name: 'number', from: ex(m[1]), to: ex(m[3]), step: m[4] ? ex(m[4]) : null, down: /down/i.test(m[2]) });
    if ((m = /^(?:repeat with|count|for each|for every|for|count with) (.+?) from (.+?) (to|up to|down to|until|through|thru) (.+?)(?: (?:by|in steps of|going up by|going down by) (.+))?$/i.exec(text))) {
      const down = /down/i.test(m[3]);
      return opener({ k: 'range', name: key(m[1]), from: ex(m[2]), to: ex(m[4]), step: m[5] ? ex(m[5]) : null, down });
    }
    if ((m = /^(?:for each|for every|for|with each|go through each|go through every) (.+?) in (.+)$/i.exec(text))) return opener({ k: 'each', name: key(m[1]), list: ex(m[2]) });
    if (/^(?:stop|break|stop the loop|stop repeating|leave the loop|get out of the loop|stop looping)$/i.test(text)) return node({ k: 'break' });
    if (/^(?:skip|continue|skip this one|skip to the next(?: one)?|go to the next(?: one)?|next one)$/i.test(text)) return node({ k: 'continue' });

    // ---- functions
    if ((m = FUNC_RE.exec(text)) && !/^to\s/i.test(text) || (m = /^to ([a-z][\w ]*?)(?: (?:with|that takes|taking|using|given) (.+))?$/i.exec(text)) && L.colon) {
      return opener({ k: 'func', name: key(m[1]), params: splitList(m[2] || '').map(key).filter(Boolean) });
    }
    if ((m = /^(?:give back|return|answer with|send back|hand back|give)\s+(.+)$/i.exec(text))) return node({ k: 'return', value: /^nothing$/i.test(m[1]) ? null : ex(m[1]) });
    if (/^(?:return|give back nothing|stop here|leave)$/i.test(text)) return node({ k: 'return', value: null });
    if ((m = /^(?:call|run|do|use) (.+?)(?: (?:with|using|on|for|giving it) (.+))?$/i.exec(text)) && this.findFunc(key(m[1]))) return node({ k: 'call', call: { e: 'call', name: this.findFunc(key(m[1])), args: m[2] ? this.args(m[2], strings) : [] } });
    {
      const f = this.funcAtStart(text);
      if (f) return node({ k: 'call', call: { e: 'call', name: f.name, args: f.rest ? this.args(f.rest, strings) : [] } });
    }

    // ---- asking, waiting, errors
    if ((m = /^ask (?:the user |them |me )?(?:(for a (?:whole )?number|for a word|for some text|for text)\s*)?(.+?)(?:,)? and (?:save|store|keep|put|remember|call) (?:it|the answer|the reply|their answer|what they type) (?:as|in|into) (.+)$/i.exec(text))
      || (m = /^ask (?:the user |them |me )?(?:(for a (?:whole )?number|for a word|for text)\s*)?(.+?) (?:as|into) (.+)$/i.exec(text))) {
      const as = !m[1] ? 'text' : /whole/i.test(m[1]) ? 'int' : /number/i.test(m[1]) ? 'float' : 'text';
      return node({ k: 'ask', prompt: ex(m[2]), name: key(m[3]), as });
    }
    if ((m = /^(?:wait|pause|sleep|rest)(?: for)? (.+?) (seconds?|secs?|milliseconds?|ms|minutes?|mins?)$/i.exec(text))) {
      const mul = /^m(?:s|illi)/i.test(m[2]) ? 0.001 : /^min/i.test(m[2]) ? 60 : 1;
      const e = ex(m[1]);
      return node({ k: 'wait', seconds: mul === 1 ? e : { e: 'bin', op: '*', a: e, b: { e: 'num', v: mul, float: mul < 1 } } });
    }
    if (/^(?:try|try this|try to do this|try the following|try these)$/i.test(text)) {
      const r = this.child(i);
      let next = r.next, handler = [];
      if (this.lines[next] && this.lines[next].indent === L.indent && HANDLER.test(this.lines[next].text)) { const h = this.child(next); handler = h.body; next = h.next; if (h.endMode && this.lines[next] && END.test(this.lines[next].text)) next++; }
      else if (r.endMode && this.lines[next] && END.test(this.lines[next].text)) next++;
      return { node: { k: 'try', body: r.body, handler, line: L.no }, next };
    }
    if ((m = /^(?:fail with|fail saying|raise|throw|stop with(?: the error| an error)?|complain|give an error saying|show an error) (.+)$/i.exec(text))) return node({ k: 'fail', message: ex(m[1]) });

    // ---- not MULISA SIMPLE ENGLISH: kept, so the AI can write this line
    this.unknown.push({ line: L.no, text: L.raw });
    return node({ k: 'unknown', text: L.raw });
  }

  unmaskLen(maskedTail, strings) {
    return maskedTail.replace(/\u0001(\d+)\u0002/g, (_, n) => `"${strings[+n].replace(/"/g, '\\"')}"`).length;
  }

  findFunc(k) {
    if (this.names.funcs.has(k)) return k;
    const s = k.replace(/^(?:the )?function /, '');
    return this.names.funcs.has(s) ? s : null;
  }

  // a line that starts with a function's name: "greet with "Sam"", "draw a square"
  funcAtStart(text) {
    const words = text.split(/\s+/);
    for (let n = Math.min(5, words.length); n >= 1; n--) {
      const k = key(words.slice(0, n).join(' '));
      if (this.names.funcs.has(k)) {
        let rest = words.slice(n).join(' ').trim();
        if (rest && !/^(?:with|using|on|for|of|giving it)\s/i.test(rest)) return null;
        rest = rest.replace(/^(?:with|using|on|for|of|giving it)\s+/i, '');
        return { name: k, rest };
      }
    }
    return null;
  }

  args(s, strings) {
    const ex = new Expr(s, strings, this.names);
    const out = ex.items();
    if (!ex.done()) throw new Error('bad list');
    return out;
  }

  expr(s, strings) {
    const ex = new Expr(s, strings, this.names);
    const e = ex.full();
    if (!ex.done()) throw new Error('not understood');
    return e;
  }
}

// ---------------------------------------------------------------- expressions

function tokenize(text, strings) {
  const out = [];
  const re = /\u0001(\d+)\u0002|(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|([’']s)\b|(>=|<=|==|!=|=>|[-+*/%()<>=,[\]^])|\S/g;
  let m;
  while ((m = re.exec(text))) {
    if (m[1] !== undefined) out.push({ t: 'str', v: strings[+m[1]] });
    else if (m[2] !== undefined) out.push({ t: 'num', v: Number(m[2]), float: m[2].includes('.') });
    else if (m[3] !== undefined) out.push({ t: 'w', v: m[3].toLowerCase(), raw: m[3] });
    else if (m[4] !== undefined) out.push({ t: 'poss' });
    else if (m[5] !== undefined) out.push({ t: 's', v: m[5] });
    else out.push({ t: 'bad', v: m[0] });
  }
  return out;
}

class Expr {
  constructor(text, strings, names) { this.toks = tokenize(text, strings); this.i = 0; this.names = names; this.strings = strings; }
  peek(o = 0) { return this.toks[this.i + o]; }
  done() { return this.i >= this.toks.length; }
  isW(...ws) { return ws.every((w, j) => { const t = this.peek(j); return t && t.t === 'w' && t.v === w; }); }
  // accept a phrase ("is greater than"); returns true and moves past it
  take(phrase) {
    const ws = phrase.split(' ');
    if (!this.isW(...ws)) return false;
    this.i += ws.length; return true;
  }
  takeAny(...phrases) { for (const p of phrases) if (this.take(p)) return p; return null; }
  sym(v) { const t = this.peek(); if (t && t.t === 's' && t.v === v) { this.i++; return true; } return false; }

  full() { return this.or(); }

  // "a, b and c": items of a list or the values given to a function
  items() {
    const out = [];
    if (this.done()) return out;
    out.push(this.cmp());
    while (!this.done()) {
      if (this.sym(',')) { this.take('and'); out.push(this.cmp()); } else if (this.take('and')) out.push(this.cmp()); else break;
    }
    return out;
  }

  or() { let a = this.and(); while (this.take('or')) a = { e: 'logic', op: 'or', a, b: this.and() }; return a; }
  and() {
    let a = this.not();
    while (this.isW('and') && !this.listContext) { this.i++; a = { e: 'logic', op: 'and', a, b: this.not() }; }
    return a;
  }
  not() {
    if (this.take('not') || this.take('it is not true that')) return { e: 'not', a: this.not() };
    return this.cmp();
  }

  cmp() {
    const a = this.add();
    const t = this.peek();
    if (!t) return a;
    if (t.t === 's' && ['==', '!=', '>', '<', '>=', '<=', '='].includes(t.v)) { this.i++; return { e: 'cmp', op: t.v === '=' ? '==' : t.v, a, b: this.add() }; }
    let neg = false, p;
    if (this.take('does not equal') || this.take('is not equal to')) return { e: 'cmp', op: '!=', a, b: this.add() };
    if (this.take('equals') || this.take('is equal to') || this.take('is the same as')) return { e: 'cmp', op: '==', a, b: this.add() };
    if (this.take('does not contain')) return { e: 'not', a: { e: 'fn', f: 'contains', args: [a, this.add()] } };
    if (this.take('contains') || this.take('includes') || this.take('has in it')) return { e: 'fn', f: 'contains', args: [a, this.add()] };
    if (this.take('starts with') || this.take('begins with')) return { e: 'fn', f: 'starts', args: [a, this.add()] };
    if (this.take('ends with')) return { e: 'fn', f: 'ends', args: [a, this.add()] };
    if (!this.take('is') && !this.take('are')) return a;
    if (this.take('not')) neg = true;
    const wrap = e => neg ? { e: 'not', a: e } : e;
    const orEq = () => this.take('or equal to') || this.take('or the same as');
    if ((p = this.takeAny('greater than', 'more than', 'bigger than', 'larger than', 'higher than', 'over', 'above', 'after'))) { const ge = orEq(); return wrap({ e: 'cmp', op: ge ? '>=' : '>', a, b: this.add() }); }
    if ((p = this.takeAny('less than', 'smaller than', 'fewer than', 'lower than', 'under', 'below', 'before'))) { const le = orEq(); return wrap({ e: 'cmp', op: le ? '<=' : '<', a, b: this.add() }); }
    if (this.takeAny('at least', 'no less than')) return wrap({ e: 'cmp', op: '>=', a, b: this.add() });
    if (this.takeAny('at most', 'no more than')) return wrap({ e: 'cmp', op: '<=', a, b: this.add() });
    if (this.take('empty') || this.take('blank')) return wrap({ e: 'fn', f: 'empty', args: [a] });
    if (this.take('even')) return wrap({ e: 'fn', f: 'even', args: [a] });
    if (this.take('odd')) return wrap({ e: 'fn', f: 'odd', args: [a] });
    if (this.takeAny('divisible by', 'a multiple of')) return wrap({ e: 'fn', f: 'divisible', args: [a, this.add()] });
    if (this.take('between')) { const lo = this.add(); this.take('and'); const hi = this.add(); return wrap({ e: 'fn', f: 'between', args: [a, lo, hi] }); }
    if (this.takeAny('in', 'one of', 'inside')) return wrap({ e: 'fn', f: 'contains', args: [this.add(), a] });
    this.take('equal to'); this.take('the same as');
    return { e: 'cmp', op: neg ? '!=' : '==', a, b: this.add() };
  }

  add() {
    let a = this.mul();
    for (;;) {
      if (this.sym('+') || this.take('plus') || this.take('joined with') || this.take('followed by') || this.take('added to')) a = { e: 'bin', op: '+', a, b: this.mul() };
      else if (this.sym('-') || this.take('minus') || this.take('take away')) a = { e: 'bin', op: '-', a, b: this.mul() };
      else return a;
    }
  }
  mul() {
    let a = this.pow();
    for (;;) {
      if (this.sym('*') || this.take('times') || this.take('multiplied by')) a = { e: 'bin', op: '*', a, b: this.pow() };
      else if (this.sym('/') || this.take('divided by') || this.take('shared between') || this.take('split between')) a = { e: 'bin', op: '/', a, b: this.pow() };
      else if (this.sym('%') || this.take('modulo') || this.take('mod')) a = { e: 'bin', op: '%', a, b: this.pow() };
      else return a;
    }
  }
  pow() {
    const a = this.unary();
    if (this.sym('^') || this.take('to the power of') || this.take('raised to the power of') || this.take('raised to')) return { e: 'bin', op: '**', a, b: this.unary() };
    return a;
  }
  unary() {
    if (this.sym('-') || this.take('minus') || this.take('negative')) return { e: 'neg', a: this.unary() };
    return this.postfix(this.primary());
  }

  postfix(a) {
    for (;;) {
      const t = this.peek();
      if (t && t.t === 'poss') {
        this.i++;
        const f = this.peek();
        if (!f || f.t !== 'w') throw new Error('field');
        this.i++;
        a = { e: 'field', obj: a, field: f.v };
        continue;
      }
      if (this.take('squared')) { a = { e: 'bin', op: '*', a, b: a }; continue; }
      if (this.take('cubed')) { a = { e: 'bin', op: '*', a: { e: 'bin', op: '*', a, b: a }, b: a }; continue; }
      if (this.take('rounded to')) { const n = this.unary(); this.takeAny('decimal places', 'decimal place', 'places', 'place', 'digits'); a = { e: 'fn', f: 'round', args: [a, n] }; continue; }
      if (this.take('rounded') || this.take('rounded off')) { a = { e: 'fn', f: 'round', args: [a] }; continue; }
      if (this.takeAny('in uppercase', 'in upper case', 'in capitals', 'in capital letters', 'in caps')) { a = { e: 'fn', f: 'upper', args: [a] }; continue; }
      if (this.takeAny('in lowercase', 'in lower case', 'in small letters')) { a = { e: 'fn', f: 'lower', args: [a] }; continue; }
      if (this.takeAny('as text', 'as words', 'as a string')) { a = { e: 'fn', f: 'str', args: [a] }; continue; }
      if (this.takeAny('as a whole number', 'as an integer')) { a = { e: 'fn', f: 'int', args: [a] }; continue; }
      if (this.takeAny('as a number', 'as a decimal')) { a = { e: 'fn', f: 'num', args: [a] }; continue; }
      if (this.takeAny('with spaces trimmed', 'trimmed', 'without spaces at the ends')) { a = { e: 'fn', f: 'trim', args: [a] }; continue; }
      return a;
    }
  }

  // a name of one or more words that the program made ("total price"), longest first
  nameAt(set) {
    const words = [];
    for (let j = 0; j < 5; j++) { const t = this.peek(j); if (!t || t.t !== 'w') break; words.push(t.v); }
    let start = 0;
    while (start < words.length && ['the', 'a', 'an', 'my', 'our', 'your'].includes(words[start])) start++;
    // a name that is itself "a" (set a to 17) is tried before "a" is read as a little word in front of a name
    for (const from of start ? [0, start] : [0]) {
      for (let n = words.length; n > from; n--) {
        const k = words.slice(from, n).join(' ');
        if (set.has(k)) { this.i += n; return k; }
      }
    }
    return null;
  }

  primary() {
    const t = this.peek();
    if (!t) throw new Error('missing value');
    if (t.t === 'num') { this.i++; return { e: 'num', v: t.v, float: t.float }; }
    if (t.t === 'str') { this.i++; return this.str(t.v); }
    if (t.t === 's' && t.v === '(') { this.i++; const e = this.or(); if (!this.sym(')')) throw new Error('missing )'); return e; }
    if (t.t === 's' && t.v === '[') {
      this.i++; const items = [];
      while (!this.sym(']')) { items.push(this.cmp()); this.sym(','); if (this.done()) throw new Error('missing ]'); }
      return { e: 'list', items };
    }
    if (t.t !== 'w') throw new Error(`unexpected ${t.v || t.t}`);

    // things the language knows
    if (NUMBER_WORDS[t.v] !== undefined && !this.names.vars.has(t.v)) { this.i++; return { e: 'num', v: NUMBER_WORDS[t.v] }; }
    if (this.take('true') || this.take('yes')) return { e: 'bool', v: true };
    if (this.take('false') || this.take('no')) return { e: 'bool', v: false };
    if (this.take('nothing') || this.take('none') || this.take('null')) return { e: 'null' };
    if (this.takeAny('an empty list', 'empty list', 'a new list', 'an empty list of', 'nothing in a list')) return { e: 'list', items: [] };
    // before "the words" below starts a list: "the words in sentence" splits a text
    if (this.takeAny('the words in', 'the words of', 'the separate words of')) return { e: 'fn', f: 'words', args: [this.operand()] };
    if (this.takeAny('a list of', 'the list of', 'list of', 'a list with', 'the numbers', 'the words')) {
      const saved = this.listContext; this.listContext = true;
      const items = this.items();
      this.listContext = saved;
      return { e: 'list', items };
    }
    if (this.takeAny('the error message', 'the error', 'what went wrong', 'the problem')) return { e: 'error' };
    if (this.takeAny('the length of', 'the size of', 'the number of items in', 'the number of things in', 'how many items are in', 'how many things are in',
      'the number of letters in', 'the count of', 'how long', 'the amount of items in', 'how many are in', 'length of', 'how many letters are in')) return { e: 'fn', f: 'len', args: [this.operand()] };
    if (this.takeAny('the first item of', 'the first item in', 'the first of', 'the first one in', 'the start of')) return { e: 'item', list: this.operand(), index: { e: 'num', v: 1 } };
    if (this.takeAny('the last item of', 'the last item in', 'the last of', 'the last one in', 'the end of')) return { e: 'last', list: this.operand() };
    if (this.take('item') || this.take('the item') || this.take('element')) {
      const index = this.add();
      if (!this.take('of') && !this.take('in') && !this.take('from')) throw new Error('item of');
      return { e: 'item', list: this.operand(), index };
    }
    if (this.takeAny('the sum of', 'the total of', 'sum of', 'the total')) { this.take('of'); return { e: 'fn', f: 'sum', args: [this.operand()] }; }
    if (this.takeAny('the bigger of', 'the larger of', 'the higher of')) { const a = this.add(); this.take('and'); return { e: 'fn', f: 'max2', args: [a, this.add()] }; }
    if (this.takeAny('the smaller of', 'the lower of')) { const a = this.add(); this.take('and'); return { e: 'fn', f: 'min2', args: [a, this.add()] }; }
    if (this.takeAny('the biggest', 'the largest', 'the highest', 'the maximum', 'the max', 'the greatest')) { this.takeAny('number', 'item', 'value'); this.takeAny('of', 'in'); return { e: 'fn', f: 'max', args: [this.operand()] }; }
    if (this.takeAny('the smallest', 'the lowest', 'the minimum', 'the min', 'the least')) { this.takeAny('number', 'item', 'value'); this.takeAny('of', 'in'); return { e: 'fn', f: 'min', args: [this.operand()] }; }
    if (this.takeAny('the average of', 'the mean of', 'the average', 'average of')) { this.take('of'); return { e: 'fn', f: 'avg', args: [this.operand()] }; }
    if (this.takeAny('the square root of', 'square root of', 'the root of')) return { e: 'fn', f: 'sqrt', args: [this.operand()] };
    if (this.takeAny('the absolute value of', 'the size without sign of')) return { e: 'fn', f: 'abs', args: [this.operand()] };
    if (this.takeAny('the remainder of', 'the remainder when', 'the leftover of')) {
      const a = this.pow();
      if (!this.take('divided by') && !this.take('shared between')) throw new Error('remainder');
      return { e: 'bin', op: '%', a, b: this.pow() };
    }
    if (this.take('round')) { const a = this.operand(); if (this.take('to')) { const n = this.unary(); this.takeAny('decimal places', 'decimal place', 'places', 'place', 'digits'); return { e: 'fn', f: 'round', args: [a, n] }; } return { e: 'fn', f: 'round', args: [a] }; }
    if (this.takeAny('a random whole number', 'a random number', 'a random integer', 'any number', 'a random')) {
      if (this.takeAny('from', 'between')) { const lo = this.add(); this.takeAny('to', 'and'); return { e: 'fn', f: 'randint', args: [lo, this.add()] }; }
      if (this.takeAny('item from', 'item in', 'item of', 'choice from', 'one of', 'thing from')) return { e: 'fn', f: 'choice', args: [this.operand()] };
      return { e: 'fn', f: 'random', args: [] };
    }
    if (this.takeAny('a random item from', 'a random item in', 'a random choice from', 'any item from', 'one of these')) return { e: 'fn', f: 'choice', args: [this.operand()] };
    if (this.takeAny('the words in', 'the words of', 'the separate words of')) return { e: 'fn', f: 'words', args: [this.operand()] };
    if (this.takeAny('the text in', 'the value of', 'what is typed in', 'what was typed in', 'the text typed in')) {
      const el = this.nameAt(new Set(this.names.elems.keys()));
      if (el) return { e: 'elemValue', elem: el, num: this.names.elems.get(el) === 'number' };
      return { e: 'fn', f: 'str', args: [this.operand()] };
    }
    if (this.takeAny('the number in', 'the number typed in')) {
      const el = this.nameAt(new Set(this.names.elems.keys()));
      if (el) return { e: 'elemValue', elem: el, num: true };
      return { e: 'fn', f: 'num', args: [this.operand()] };
    }
    if (this.takeAny('the text of', 'the text version of')) return { e: 'fn', f: 'str', args: [this.operand()] };
    if (this.takeAny('the result of calling', 'the result of', 'the answer from', 'the answer to', 'calling', 'call')) {
      const name = this.nameAt(new Set(this.names.funcs.keys()));
      if (!name) throw new Error('unknown function');
      return { e: 'call', name, args: this.callArgs() };
    }
    // a function the program made: "double of 4", "area with 3 and 4", "greet"
    const f = this.nameAt(new Set(this.names.funcs.keys()));
    if (f) {
      if (this.sym('(')) { const args = []; while (!this.sym(')')) { args.push(this.cmp()); this.sym(','); if (this.done()) throw new Error('missing )'); } return { e: 'call', name: f, args }; }
      return { e: 'call', name: f, args: this.callArgs() };
    }
    // "the age of person", "the name of the dog": a part of a record
    if (t.v === 'the' && this.peek(1)?.t === 'w' && this.peek(2)?.t === 'w' && this.peek(2).v === 'of') {
      const save = this.i; this.i += 3;
      const objName = this.nameAt(new Set([...this.names.records.keys(), ...this.names.vars]));
      if (objName) return { e: 'field', obj: { e: 'var', name: objName }, field: this.toks[save + 1].v };
      this.i = save;
    }
    const v = this.nameAt(new Set([...this.names.vars, ...this.names.lists, ...this.names.records.keys()]));
    if (v) return { e: 'var', name: v };
    if (['the', 'a', 'an'].includes(t.v)) { this.i++; return this.primary(); }
    this.i++;
    return { e: 'var', name: t.v };
  }

  // what comes after a function's name: "with 3 and 4", "of 9", "(3, 4)", or nothing
  callArgs() {
    if (this.takeAny('with', 'using', 'of', 'on', 'for', 'given', 'giving it')) {
      const saved = this.listContext; this.listContext = true;
      const a = this.items(); this.listContext = saved; return a;
    }
    return [];
  }

  // the thing after "the length of", "item 2 of": one value with its own endings, not a whole sum
  operand() { return this.postfix(this.primary()); }

  // "Hello {name}!" -> ['Hello ', <name>, '!']
  str(s) {
    const parts = [];
    let last = 0;
    const re = /\{([^{}]+)\}/g;
    let m;
    while ((m = re.exec(s))) {
      if (m.index > last) parts.push(s.slice(last, m.index));
      const inner = new Expr(m[1], this.strings, this.names);
      try { const e = inner.full(); if (!inner.done()) throw new Error('x'); parts.push(e); } catch { parts.push(m[0]); }
      last = m.index + m[0].length;
    }
    if (last < s.length) parts.push(s.slice(last));
    return { e: 'str', parts };
  }
}
