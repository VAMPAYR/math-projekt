/* MiniPython: runs the part of Python that the course teaches, inside the page and without a connection.
   Programs pass through a parser and are never executed as JavaScript. tests/mini_python.test.cjs compares the
   results with recorded results of CPython. Values: int is BigInt, float is Number, None is null, str is a string.
   Evaluation uses generator functions on an explicit stack, so a deep recursion in a program cannot exhaust the page. */
(function (root) {
  'use strict';

  /* ============================================================
     PART 1. Values
     ============================================================ */
  class PyList { constructor(items) { this.items = items; } }
  class PyTuple { constructor(items) { this.items = items; } }
  class PyDict { constructor() { this.map = new Map(); } }
  class PySet { constructor(frozen) { this.map = new Map(); this.frozen = !!frozen; } }
  class PyView { constructor(dict, kind) { this.dict = dict; this.kind = kind; } }
  class PyRange { constructor(start, stop, step) { this.start = start; this.stop = stop; this.step = step; } }
  class PySlice { constructor(start, stop, step) { this.start = start; this.stop = stop; this.step = step; } }
  class PyClass { constructor(name, bases, dict) { this.name = name; this.bases = bases; this.dict = dict || new Map(); this.mro = null; this.builtin = false; } }
  class PyObj { constructor(cls) { this.cls = cls; this.dict = new Map(); } }
  class PyFunc { constructor(node, frame, defaults, kwDefaults) { this.node = node; this.name = node.name; this.frame = frame; this.defaults = defaults; this.kwDefaults = kwDefaults; this.dict = new Map(); this.owner = null; } }
  class PyBuiltin { constructor(name, fn) { this.name = name; this.fn = fn; this.dict = null; } }
  class PyMethod { constructor(self, fn) { this.self = self; this.fn = fn; } }
  class PyGen { constructor(name, frame, stack) { this.name = name; this.frame = frame; this.co = { stack }; this.done = false; this.running = false; } }
  class PyIter { constructor(type, pull) { this.type = type; this.pull = pull; } }
  class PyModule { constructor(name, dict) { this.name = name; this.dict = dict; } }
  class PyProperty { constructor(get, set) { this.get = get; this.set = set; } }
  class PyStatic { constructor(fn, cls) { this.fn = fn; this.cls = cls; } }

  const DONE = { done: true };          // an iterator has no more values
  const NotImplemented = { notImplemented: true };
  class Out { constructor(value) { this.value = value; } }                      // a Python yield on its way to the caller
  class PyErr extends Error { constructor(value) { super('Python exception'); this.value = value; this.trail = null; } }
  class Halt extends Error { constructor(reason, message) { super(message); this.reason = reason; } }
  class Unsupported extends Error { constructor(message, line) { super(message); this.line = line; } }
  class PySyntax extends Error { constructor(message, line, kind) { super(message); this.line = line; this.kind = kind || 'SyntaxError'; } }

  const isInt = v => typeof v === 'bigint' || typeof v === 'boolean';
  const isNum = v => typeof v === 'bigint' || typeof v === 'number' || typeof v === 'boolean';
  const big = v => (typeof v === 'boolean' ? (v ? 1n : 0n) : v);
  const num = v => Number(v);
  const chars = s => (/[\ud800-\udfff]/.test(s) ? Array.from(s) : s);
  const strLen = s => chars(s).length;
  function Running() { /* stands for every generator object of JavaScript */ }
  Running.prototype = Object.getPrototypeOf(function* () { /* empty */ }).prototype;
  const isGen = v => v instanceof Running;

  /* ============================================================
     PART 2. Tokens and syntax tree
     ============================================================ */
  const KEYWORDS = new Set(['False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except',
    'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield']);
  const OPERATORS = ['**=', '//=', '>>=', '<<=', '...', '!=', '==', '<=', '>=', '->', ':=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '**', '//', '<<', '>>',
    '+', '-', '*', '/', '%', '&', '|', '^', '~', '<', '>', '(', ')', '[', ']', '{', '}', ',', ':', '.', ';', '=', '@'];
  const ESCAPES = { n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', 0: '\0', a: '\x07', b: '\b', f: '\f', v: '\v' };

  function unescape(text) {
    return text.replace(/\\(\r?\n|x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|[\s\S])/g, (all, e) => {
      if (/^\r?\n$/.test(e)) return '';
      if ((e[0] === 'x' || e[0] === 'u') && e.length > 1) return String.fromCharCode(parseInt(e.slice(1), 16));
      return e in ESCAPES ? ESCAPES[e] : all;
    });
  }

  function tokenize(source) {
    const src = source.replace(/\r\n?/g, '\n').replace(/\t/g, '        ');
    const out = [];
    const indents = [0];
    const brackets = [];
    let i = 0;
    let line = 1;
    let fresh = true;                  // at the start of a logical line
    const push = (type, value, extra) => out.push(Object.assign({ type, value, line }, extra));
    while (i < src.length) {
      if (fresh && !brackets.length) {
        const lead = /^ */.exec(src.slice(i, i + 400))[0].length;
        const next = src[i + lead];
        if (next === '\n') { i += lead + 1; line++; continue; }
        if (next === undefined) break;
        if (next === '#') { while (i < src.length && src[i] !== '\n') i++; continue; }
        if (lead > indents[indents.length - 1]) { indents.push(lead); push('indent', lead); }
        while (lead < indents[indents.length - 1]) { indents.pop(); push('dedent', lead); }
        if (lead !== indents[indents.length - 1]) throw new PySyntax('unindent does not match any outer indentation level', line, 'IndentationError');
        i += lead;
        fresh = false;
        continue;
      }
      const c = src[i];
      if (c === '\n') {
        if (!brackets.length) { if (out.length && out[out.length - 1].type !== 'newline') push('newline', '\n'); fresh = true; }
        i++; line++;
        continue;
      }
      if (c === ' ' || c === '\f') { i++; continue; }
      if (c === '#') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === '\\' && src[i + 1] === '\n') { i += 2; line++; continue; }
      const text = /^([rRbBfFuU]{0,2})('''|"""|'|")/.exec(src.slice(i, i + 5));
      if (text) {
        const mode = text[1].toLowerCase();
        const quote = text[2];
        const from = line;
        if (mode.includes('b')) throw new Unsupported('Byte strings are not part of this small Python.', line);
        let j = i + text[0].length;
        let depth = 0;                 // inside { } of an f-string, quotes belong to the expression
        for (;;) {
          if (j >= src.length || (quote.length === 1 && src[j] === '\n')) throw new PySyntax(quote.length === 3 ? `unterminated triple-quoted string literal (detected at line ${line})` : `unterminated ${mode.includes('f') ? 'f-string' : 'string'} literal (detected at line ${from})`, from);
          if (src[j] === '\n') line++;
          if (src[j] === '\\' && !depth) { if (src[j + 1] === '\n') line++; j += 2; continue; }
          if (mode.includes('f')) {
            if (src[j] === '{') { if (!depth && src[j + 1] === '{') { j += 2; continue; } depth++; } else if (src[j] === '}' && depth) depth--;
          }
          if (!depth && src.startsWith(quote, j)) break;
          j++;
        }
        const body = src.slice(i + text[0].length, j);
        out.push({ type: mode.includes('f') ? 'fstring' : 'string', value: mode.includes('r') || mode.includes('f') ? body : unescape(body), raw: mode.includes('r'), line: from });
        i = j + quote.length;
        continue;
      }
      const number = /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?)/.exec(src.slice(i, i + 400));
      if (number && /[\d.]/.test(c) && !(c === '.' && !/\d/.test(src[i + 1] || ''))) {
        const raw = number[0].replace(/_/g, '');
        if (/[a-zA-Z_]/.test(src[i + number[0].length] || '')) {
          if (src[i + number[0].length] === 'j') throw new Unsupported('Complex numbers are not part of this small Python.', line);
          throw new PySyntax('invalid decimal literal', line);
        }
        if (/^0\d+$/.test(raw) && !/^0+$/.test(raw)) throw new PySyntax('leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers', line);
        push('number', /^0[xXbBoO]/.test(raw) || /^\d+$/.test(raw) ? BigInt(raw) : Number(raw));
        i += number[0].length;
        continue;
      }
      const name = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(src.slice(i, i + 200));
      if (name) { push(KEYWORDS.has(name[0]) ? 'keyword' : 'name', name[0]); i += name[0].length; continue; }
      const op = OPERATORS.find(o => src.startsWith(o, i));
      if (!op) throw new PySyntax(/[\u2018\u2019\u201c\u201d]/.test(c) ? `invalid character '${c}' (U+${c.charCodeAt(0).toString(16).toUpperCase()})` : 'invalid syntax', line);
      if ('([{'.includes(op)) brackets.push({ op, line });
      if (')]}'.includes(op)) {
        const open = brackets.pop();
        if (!open) throw new PySyntax(`unmatched '${op}'`, line);
        if ('([{'.indexOf(open.op) !== ')]}'.indexOf(op)) throw new PySyntax(`closing parenthesis '${op}' does not match opening parenthesis '${open.op}'${open.line === line ? '' : ` on line ${open.line}`}`, line);
      }
      push('op', op);
      i += op.length;
    }
    if (brackets.length) throw new PySyntax(`'${brackets[brackets.length - 1].op}' was never closed`, brackets[brackets.length - 1].line);
    if (out.length && out[out.length - 1].type !== 'newline') push('newline', '\n');
    while (indents.length > 1) { indents.pop(); push('dedent', 0); }
    push('end', '');
    return out;
  }

  const COMPARE = new Set(['<', '>', '==', '>=', '<=', '!=']);
  const BINARY = { '|': 1, '^': 2, '&': 3, '<<': 4, '>>': 4, '+': 5, '-': 5, '*': 6, '/': 6, '//': 6, '%': 6, '@': 6 };
  const BLOCK_NAMES = { if: "'if' statement", elif: "'elif' statement", else: "'else' statement", while: "'while' statement", for: "'for' statement", try: "'try' statement", except: "'except' statement", finally: "'finally' statement", with: "'with' statement", def: 'function definition', class: 'class definition' };

  function parse(source) {
    const tokens = tokenize(source);
    let p = 0;
    const scopes = [];                 // one entry for each function around the present place
    const peek = () => tokens[p];
    const at = value => (tokens[p].type === 'op' || tokens[p].type === 'keyword') && tokens[p].value === value;
    const accept = value => (at(value) ? tokens[p++] : null);
    const bad = (message, line) => { throw new PySyntax(message || 'invalid syntax', line || (peek().type === 'newline' || peek().type === 'end' ? tokens[Math.max(0, p - 1)].line : peek().line)); };
    const expect = (value, message) => accept(value) || bad(message);
    const node = (t, line, fields) => Object.assign({ t, line }, fields);
    const ident = () => (peek().type === 'name' ? tokens[p++].value : bad());

    /* ---------- Expressions, loosest first ---------- */
    function namedExpr() {
      if (peek().type === 'name' && tokens[p + 1].type === 'op' && tokens[p + 1].value === ':=') {
        const line = peek().line;
        const name = ident();
        p++;
        return node('Walrus', line, { name, value: expression() });
      }
      return expression();
    }
    function expression() {
      const line = peek().line;
      if (at('lambda')) {
        p++;
        scopes.push({ gen: false });
        const params = parameters(':');
        expect(':', 'invalid syntax');
        const body = expression();
        scopes.pop();
        return finishFunction(node('Lambda', line, { name: '<lambda>', params, body: [node('Return', line, { value: body })], gen: false }));
      }
      const value = orExpr();
      if (at('if')) {
        p++;
        const test = orExpr();
        expect('else', "expected 'else' after 'if' expression");
        return node('IfExp', line, { test, body: value, orelse: expression() });
      }
      return value;
    }
    function chain(op, next) {
      const line = peek().line;
      const values = [next()];
      while (accept(op)) values.push(next());
      return values.length === 1 ? values[0] : node('Bool', line, { op, values });
    }
    const orExpr = () => chain('or', andExpr);
    const andExpr = () => chain('and', notExpr);
    function notExpr() {
      if (at('not')) { const line = tokens[p++].line; return node('Unary', line, { op: 'not', value: notExpr() }); }
      return comparison();
    }
    function comparison() {
      const line = peek().line;
      const left = binary(1);
      const ops = [];
      const rights = [];
      for (;;) {
        let op = null;
        if (peek().type === 'op' && COMPARE.has(peek().value)) op = tokens[p++].value;
        else if (accept('in')) op = 'in';
        else if (at('not') && tokens[p + 1].value === 'in') { p += 2; op = 'not in'; } else if (accept('is')) op = accept('not') ? 'is not' : 'is';
        if (!op) break;
        ops.push(op);
        rights.push(binary(1));
      }
      return ops.length ? node('Compare', line, { left, ops, rights }) : left;
    }
    function binary(level) {
      let left = unary();
      for (;;) {
        const t = peek();
        const rank = t.type === 'op' ? BINARY[t.value] : 0;
        if (!rank || rank < level) return left;
        p++;
        left = node('Bin', t.line, { op: t.value, left, right: binary(rank + 1) });
      }
    }
    function unary() {
      const t = peek();
      if (t.type === 'op' && '+-~'.includes(t.value)) { p++; return node('Unary', t.line, { op: t.value, value: unary() }); }
      const base = postfix();
      if (at('**')) { const line = tokens[p++].line; return node('Bin', line, { op: '**', left: base, right: unary() }); }
      return base;
    }
    function postfix() {
      let value = atom();
      for (;;) {
        const line = peek().line;
        if (accept('(')) value = node('Call', line, Object.assign({ func: value }, callArguments()));
        else if (accept('[')) { const index = subscript(); expect(']', 'invalid syntax. Perhaps you forgot a comma?'); value = node('Sub', line, { value, index }); } else if (accept('.')) value = node('Attr', line, { value, name: ident() });
        else return value;
      }
    }
    function callArguments() {
      const args = [];
      const kw = [];
      while (!at(')')) {
        const line = peek().line;
        if (accept('*')) args.push(node('Star', line, { value: expression() }));
        else if (accept('**')) kw.push({ name: null, value: expression() });
        else if (peek().type === 'name' && tokens[p + 1].type === 'op' && tokens[p + 1].value === '=') { const name = ident(); p++; kw.push({ name, value: expression() }); } else {
          let value = namedExpr();
          if (at('for')) value = comprehension('gen', value, null, line);
          else if (kw.some(k => k.name)) bad('positional argument follows keyword argument', line);
          args.push(value);
        }
        if (!accept(',') && !at(')')) bad('invalid syntax. Perhaps you forgot a comma?');
      }
      p++;
      return { args, kw };
    }
    function subscript() {
      const line = peek().line;
      const one = () => {
        const parts = [null, null, null];
        let colon = false;
        if (!at(':')) parts[0] = namedExpr();
        if (accept(':')) {
          colon = true;
          if (!at(':') && !at(']') && !at(',')) parts[1] = expression();
          if (accept(':') && !at(']') && !at(',')) parts[2] = expression();
        }
        return colon ? node('Slice', line, { parts }) : parts[0];
      };
      const first = one();
      if (!at(',')) return first;
      const items = [first];
      while (accept(',')) if (!at(']')) items.push(one());
      return node('Tuple', line, { items });
    }
    function comprehension(kind, value, key, line) {
      const gens = [];
      while (accept('for')) {
        const target = targetList();
        expect('in');
        const iter = orExpr();
        const ifs = [];
        while (accept('if')) ifs.push(at('lambda') ? bad() : orExpr());
        gens.push({ target, iter, ifs });
      }
      if (at('async')) throw new Unsupported('async is not part of this small Python.', line);
      const names = new Set();
      gens.forEach(g => bindTarget(g.target, names));
      return node('Comp', line, { kind, value, key, gens, names });
    }
    function starOr(next) {
      if (at('*')) { const line = tokens[p++].line; return node('Star', line, { value: binary(1) }); }
      return next();
    }
    function atom() {
      const t = tokens[p];
      if (t.type === 'number') { p++; return node('Const', t.line, { value: t.value }); }
      if (t.type === 'string' || t.type === 'fstring') return strings();
      if (t.type === 'name') { p++; return node('Name', t.line, { name: t.value }); }
      if (t.type === 'keyword') {
        if (t.value in { None: 1, True: 1, False: 1 }) { p++; return node('Const', t.line, { value: t.value === 'None' ? null : t.value === 'True' }); }
        if (t.value === 'yield') bad();
        if (t.value === 'await' || t.value === 'async') throw new Unsupported('async and await are not part of this small Python.', t.line);
      }
      if (accept('(')) {
        if (accept(')')) return node('Tuple', t.line, { items: [] });
        if (at('yield')) { const value = yieldExpr(); expect(')'); return value; }
        const first = starOr(namedExpr);
        if (at('for')) { const value = comprehension('gen', first, null, t.line); expect(')'); return value; }
        if (at(',')) {
          const items = [first];
          while (accept(',')) if (!at(')')) items.push(starOr(namedExpr));
          expect(')', 'invalid syntax. Perhaps you forgot a comma?');
          return node('Tuple', t.line, { items });
        }
        if (at('=')) bad("invalid syntax. Maybe you meant '==' or ':=' instead of '='?");
        expect(')', 'invalid syntax. Perhaps you forgot a comma?');
        return Object.assign({}, first, { grouped: true });
      }
      if (accept('[')) {
        if (accept(']')) return node('List', t.line, { items: [] });
        const first = starOr(namedExpr);
        if (at('for')) { const value = comprehension('list', first, null, t.line); expect(']'); return value; }
        const items = [first];
        while (accept(',')) if (!at(']')) items.push(starOr(namedExpr));
        expect(']', 'invalid syntax. Perhaps you forgot a comma?');
        return node('List', t.line, { items });
      }
      if (accept('{')) return braces(t.line);
      if (at('...')) throw new Unsupported('The value ... is not part of this small Python. Write pass for an empty body.', t.line);
      return bad();
    }
    function braces(line) {
      if (accept('}')) return node('Dict', line, { pairs: [] });
      if (at('**') ) return dictRest(line, []);
      const first = starOr(namedExpr);
      if (accept(':')) {
        const value = expression();
        if (at('for')) { const comp = comprehension('dict', value, first, line); expect('}'); return comp; }
        return dictRest(line, [{ key: first, value }]);
      }
      if (at('for')) { const comp = comprehension('set', first, null, line); expect('}'); return comp; }
      const items = [first];
      while (accept(',')) if (!at('}')) items.push(starOr(namedExpr));
      expect('}', 'invalid syntax. Perhaps you forgot a comma?');
      return node('Set', line, { items });
    }
    function dictRest(line, pairs) {
      const pair = () => { if (accept('**')) { pairs.push({ key: null, value: binary(1) }); return; } const key = expression(); expect(':', "':' expected after dictionary key"); pairs.push({ key, value: expression() }); };
      if (!pairs.length) pair();
      while (accept(',')) if (!at('}')) pair();
      expect('}', 'invalid syntax. Perhaps you forgot a comma?');
      return node('Dict', line, { pairs });
    }
    function strings() {
      const line = peek().line;
      const parts = [];
      let format = false;
      while (peek().type === 'string' || peek().type === 'fstring') {
        const t = tokens[p++];
        if (t.type === 'string') parts.push(t.value);
        else { format = true; parts.push(...formatParts(t.value, t.raw, t.line)); }
      }
      return format ? node('FStr', line, { parts }) : node('Const', line, { value: parts.join('') });
    }
    function formatParts(text, raw, line) {
      const parts = [];
      let literal = '';
      let i = 0;
      const flush = () => { if (literal) parts.push(raw ? literal : unescape(literal)); literal = ''; };
      while (i < text.length) {
        if (text.startsWith('{{', i) || text.startsWith('}}', i)) { literal += text[i]; i += 2; continue; }
        if (text[i] === '}') throw new PySyntax("f-string: single '}' is not allowed", line);
        if (text[i] !== '{') { if (text[i] === '\\' && !raw) { literal += text[i++]; } literal += text[i++]; continue; }
        flush();
        let depth = 0;
        let quote = null;
        let j = i + 1;
        let bang = -1;
        let colon = -1;
        for (; j < text.length; j++) {
          const c = text[j];
          if (quote) { if (c === quote) quote = null; continue; }
          if (colon < 0 && (c === '"' || c === "'")) { quote = c; continue; }
          if ('([{'.includes(c)) depth++;
          else if (')]'.includes(c)) depth--;
          else if (c === '}') { if (!depth) break; depth--; } else if (!depth && colon < 0 && c === '!' && text[j + 1] !== '=') bang = j;
          else if (!depth && colon < 0 && c === ':') colon = j;
        }
        if (j >= text.length) throw new PySyntax("f-string: expecting '}'", line);
        const end = bang > 0 ? bang : colon > 0 ? colon : j;
        let code = text.slice(i + 1, end);
        let echo = null;
        if (/[^=!<>]=\s*$/.test(code) && bang < 0) { echo = code; code = code.replace(/=\s*$/, ''); }
        if (!code.trim()) throw new PySyntax("f-string: valid expression required before '}'", line);
        const value = subParse(code, line);
        const conv = bang > 0 ? text.slice(bang + 1, colon > 0 ? colon : j).trim() : '';
        const spec = colon > 0 ? formatParts(text.slice(colon + 1, j), raw, line) : null;
        if (echo) parts.push(echo);
        parts.push({ value, conv: conv || (echo && !spec ? 'r' : ''), spec });
        i = j + 1;
      }
      flush();
      return parts;
    }
    function subParse(code, line) {
      const inner = parse(`(${code})`);
      const shift = item => { if (item && typeof item === 'object') { if (Array.isArray(item)) item.forEach(shift); else { if (typeof item.line === 'number') item.line = line; Object.values(item).forEach(v => { if (!(v instanceof Set)) shift(v); }); } } };
      const value = inner.body[0].value;
      shift(value);
      return value;
    }
    function yieldExpr() {
      const line = tokens[p++].line;
      if (!scopes.length) throw new PySyntax("'yield' outside function", line);
      scopes[scopes.length - 1].gen = true;
      if (accept('from')) return node('YieldFrom', line, { value: expression() });
      const empty = peek().type === 'newline' || at(')') || at('=');
      return node('Yield', line, { value: empty ? null : exprList() });
    }
    function exprList() {
      const line = peek().line;
      const first = starOr(namedExpr);
      if (!at(',')) { if (first.t === 'Star') bad("can't use starred expression here", line); return first; }
      const items = [first];
      while (accept(',')) { if (peek().type === 'newline' || at('=') || at(')') || at(':') || at(']')) break; items.push(starOr(namedExpr)); }
      return node('Tuple', line, { items });
    }
    function targetList() {
      const line = peek().line;
      const one = () => starOr(() => (at('(') || at('[') ? atom() : postfix()));
      const items = [one()];
      let tuple = false;
      while (accept(',')) { tuple = true; if (at('in') || at('=')) break; items.push(one()); }
      const target = tuple ? node('Tuple', line, { items }) : items[0];
      checkTarget(target);
      return target;
    }
    const TARGET_NAMES = { Call: 'function call', Const: 'literal', Bin: 'expression', Unary: 'expression', Bool: 'expression', Compare: 'comparison', Lambda: 'lambda', FStr: 'f-string expression', IfExp: 'conditional expression', Dict: 'dict literal', Set: 'set display', Comp: 'comprehension', Walrus: 'named expression', Yield: 'yield expression' };
    function checkTarget(target, single) {
      if (target.t === 'Name' || target.t === 'Attr' || target.t === 'Sub') return;
      if ((target.t === 'Tuple' || target.t === 'List') && !single) { target.items.forEach(item => checkTarget(item)); return; }
      if (target.t === 'Star' && !single) { checkTarget(target.value); return; }
      let what = TARGET_NAMES[target.t] || 'expression';
      if (target.t === 'Const' && (target.value === null || typeof target.value === 'boolean')) bad(`cannot assign to ${target.value === null ? 'None' : target.value ? 'True' : 'False'}`, target.line);
      if (single) bad(`'${what}' is an illegal expression for augmented assignment`, target.line);
      bad(`cannot assign to ${what} here. Maybe you meant '==' instead of '='?`, target.line);
    }

    /* ---------- Statements ---------- */
    function parameters(stop) {
      const list = { names: [], defaults: [], star: null, kwOnly: [], kwDefaults: [], double: null };
      let afterStar = false;
      while (!at(stop)) {
        if (accept('**')) list.double = ident();
        else if (accept('*')) { afterStar = true; if (!at(',')) list.star = ident(); } else if (accept('/')) { /* positional-only marker: accepted, not enforced */ } else {
          const name = ident();
          if (stop === ')' && accept(':')) expression();
          const value = accept('=') ? expression() : null;
          if (afterStar) { list.kwOnly.push(name); list.kwDefaults.push(value); } else {
            if (!value && list.defaults.some(Boolean)) bad('parameter without a default follows parameter with a default');
            list.names.push(name);
            list.defaults.push(value);
          }
          if (stop === ')' && accept(':')) expression();
        }
        if (!accept(',') && !at(stop)) bad();
      }
      const all = [...list.names, ...list.kwOnly, list.star, list.double].filter(Boolean);
      const twice = all.find((name, i) => all.indexOf(name) !== i);
      if (twice) bad(`duplicate argument '${twice}' in function definition`);
      return list;
    }
    function finishFunction(fn) {
      const bound = new Set([...fn.params.names, ...fn.params.kwOnly, fn.params.star, fn.params.double].filter(Boolean));
      const globals = new Set();
      const nonlocals = new Set();
      const uses = new Set();
      scan(fn.body, bound, globals, nonlocals, uses);
      globals.forEach(n => bound.delete(n));
      nonlocals.forEach(n => bound.delete(n));
      return Object.assign(fn, { locals: bound, globals, nonlocals, uses });
    }
    function body(kind, line) {
      expect(':', "expected ':'");
      if (peek().type !== 'newline') return simpleLine();
      p++;
      if (peek().type !== 'indent') throw new PySyntax(`expected an indented block after ${BLOCK_NAMES[kind]} on line ${line}`, peek().type === 'end' ? line : peek().line, 'IndentationError');
      p++;
      const list = [];
      while (peek().type !== 'dedent') list.push(...statement());
      p++;
      return list;
    }
    function simpleLine() {
      const list = [simple()];
      while (accept(';')) { if (peek().type === 'newline') break; list.push(simple()); }
      if (peek().type !== 'newline') {
        const last = list[list.length - 1];
        if (last.t === 'Expr' && last.value.t === 'Name' && last.value.name === 'print') bad("Missing parentheses in call to 'print'. Did you mean print(...)?");
        bad();
      }
      p++;
      return list;
    }
    const AUGMENTED = { '+=': '+', '-=': '-', '*=': '*', '/=': '/', '//=': '//', '%=': '%', '**=': '**', '&=': '&', '|=': '|', '^=': '^', '>>=': '>>', '<<=': '<<' };
    function simple() {
      const t = peek();
      const line = t.line;
      if (t.type === 'keyword') {
        const inFunction = scopes.length > 0;
        switch (t.value) {
          case 'pass': p++; return node('Pass', line);
          case 'break': case 'continue':
            p++;
            if (!loops) bad(t.value === 'break' ? "'break' outside loop" : "'continue' not properly in loop", line);
            return node(t.value === 'break' ? 'Break' : 'Continue', line);
          case 'return': p++; if (!inFunction) bad("'return' outside function", line); return node('Return', line, { value: peek().type === 'newline' || at(';') ? null : exprList() });
          case 'global': case 'nonlocal': {
            p++;
            const names = [ident()];
            while (accept(',')) names.push(ident());
            if (t.value === 'nonlocal' && !inFunction) bad('nonlocal declaration not allowed at module level', line);
            return node(t.value === 'global' ? 'Global' : 'Nonlocal', line, { names });
          }
          case 'del': { p++; const target = targetList(); return node('Del', line, { targets: target.t === 'Tuple' ? target.items : [target] }); }
          case 'assert': { p++; const test = expression(); return node('Assert', line, { test, message: accept(',') ? expression() : null }); }
          case 'raise': { p++; if (peek().type === 'newline') return node('Raise', line, { value: null }); const value = expression(); return node('Raise', line, { value, cause: accept('from') ? expression() : null }); }
          case 'import': {
            p++;
            const names = [];
            do { let name = ident(); while (accept('.')) name += `.${ident()}`; names.push({ name, as: accept('as') ? ident() : name }); } while (accept(','));
            return node('Import', line, { names });
          }
          case 'from': {
            p++;
            const module = ident();
            expect('import');
            if (at('*')) throw new Unsupported('Import the names one by one. This small Python does not read "import *".', line);
            const open = accept('(');
            const names = [];
            do { if (at(')')) break; const name = ident(); names.push({ name, as: accept('as') ? ident() : name }); } while (accept(','));
            if (open) expect(')');
            return node('From', line, { module, names });
          }
          case 'yield': break;
          default: break;
        }
      }
      if (t.type === 'name' && t.value === 'type' && tokens[p + 1].type === 'name') throw new Unsupported('Type aliases are not part of this small Python.', line);
      const first = at('yield') ? yieldExpr() : exprList();
      if (peek().type === 'op' && AUGMENTED[peek().value]) {
        checkTarget(first, true);
        const op = AUGMENTED[tokens[p++].value];
        return node('Aug', line, { target: first, op, value: at('yield') ? yieldExpr() : exprList() });
      }
      if (at(':') && ['Name', 'Attr', 'Sub'].includes(first.t)) {
        p++;
        expression();
        return accept('=') ? node('Assign', line, { targets: [first], value: exprList() }) : node('Pass', line);
      }
      if (at('=')) {
        const targets = [first];
        let value = null;
        while (accept('=')) { value = at('yield') ? yieldExpr() : exprList(); targets.push(value); }
        targets.pop();
        targets.forEach(target => checkTarget(target));
        return node('Assign', line, { targets, value });
      }
      return node('Expr', line, { value: first });
    }
    let loops = 0;
    function looped(kind, line) { loops++; const list = body(kind, line); loops--; return list; }
    const orElse = () => { const line = peek().line; return accept('else') ? body('else', line) : []; };
    function ifRest(kind, line) {
      const test = namedExpr();
      if (at('=')) bad("invalid syntax. Maybe you meant '==' or ':=' instead of '='?");
      const then = body(kind, line);
      const next = peek().line;
      if (accept('elif')) return node('If', line, { test, body: then, orelse: [ifRest('elif', next)] });
      return node('If', line, { test, body: then, orelse: orElse() });
    }
    function functionDef(decorators) {
      const line = tokens[p++].line;
      const name = ident();
      expect('(', "expected '('");
      const params = parameters(')');
      p++;
      if (accept('->')) expression();
      const saved = loops;
      loops = 0;
      scopes.push({ gen: false });
      const list = body('def', line);
      const gen = scopes.pop().gen;
      loops = saved;
      return finishFunction(node('Def', line, { name, params, body: list, decorators, gen }));
    }
    function classDef(decorators) {
      const line = tokens[p++].line;
      const name = ident();
      let bases = [];
      if (accept('(')) { const list = callArguments(); if (list.kw.length) throw new Unsupported('Keywords in a class line are not part of this small Python.', line); bases = list.args; }
      const saved = loops;
      loops = 0;
      const list = body('class', line);
      loops = saved;
      return node('Class', line, { name, bases, body: list, decorators });
    }
    function statement() {
      const t = peek();
      const line = t.line;
      if (t.type === 'indent') throw new PySyntax('unexpected indent', line, 'IndentationError');
      if (at('@')) {
        const decorators = [];
        while (accept('@')) { decorators.push(namedExpr()); if (peek().type !== 'newline') bad(); p++; }
        if (at('def')) return [functionDef(decorators)];
        if (at('class')) return [classDef(decorators)];
        bad();
      }
      if (t.type === 'keyword') {
        switch (t.value) {
          case 'if': p++; return [ifRest('if', line)];
          case 'while': { p++; const test = namedExpr(); if (at('=')) bad("invalid syntax. Maybe you meant '==' or ':=' instead of '='?"); const list = looped('while', line); return [node('While', line, { test, body: list, orelse: orElse() })]; }
          case 'for': { p++; const target = targetList(); expect('in'); const iter = exprList(); const list = looped('for', line); return [node('For', line, { target, iter, body: list, orelse: orElse() })]; }
          case 'def': return [functionDef([])];
          case 'class': return [classDef([])];
          case 'with': {
            p++;
            const items = [];
            const open = at('(') ? null : null;
            do { const value = expression(); items.push({ value, target: accept('as') ? targetList() : null }); } while (accept(','));
            void open;
            return [node('With', line, { items, body: body('with', line) })];
          }
          case 'try': {
            p++;
            const list = body('try', line);
            const handlers = [];
            while (at('except')) {
              const own = tokens[p++].line;
              if (at('*')) throw new Unsupported('except* is not part of this small Python.', own);
              let type = null;
              let name = null;
              if (!at(':')) {
                type = expression();
                if (at(',')) { const items = [type]; while (accept(',')) items.push(expression()); type = node('Tuple', own, { items }); }
                if (accept('as')) name = ident();
              }
              handlers.push({ type, name, body: body('except', own), line: own });
            }
            const orelse = handlers.length ? orElse() : [];
            const end = peek().line;
            const final = accept('finally') ? body('finally', end) : null;
            if (!handlers.length && !final) bad("expected 'except' or 'finally' block");
            return [node('Try', line, { body: list, handlers, orelse, final })];
          }
          case 'async': throw new Unsupported('async is not part of this small Python.', line);
          default: break;
        }
      }
      if (t.type === 'name' && t.value === 'match' && tokens[p + 1].type !== 'op') throw new Unsupported('The match statement is not part of this small Python. Use if and elif.', line);
      return simpleLine();
    }

    const list = [];
    while (peek().type !== 'end') list.push(...statement());
    return { t: 'Module', body: list };
  }

  /* ---------- Which names does a function bind and read? ---------- */
  function bindTarget(target, bound) {
    if (target.t === 'Name') bound.add(target.name);
    else if (target.t === 'Tuple' || target.t === 'List') target.items.forEach(item => bindTarget(item, bound));
    else if (target.t === 'Star') bindTarget(target.value, bound);
  }
  function scan(item, bound, globals, nonlocals, uses) {
    const visit = child => scan(child, bound, globals, nonlocals, uses);
    if (!item || typeof item !== 'object' || item instanceof Set) return;
    if (Array.isArray(item)) { item.forEach(visit); return; }
    switch (item.t) {
      case 'Name': uses.add(item.name); return;
      case 'Assign': item.targets.forEach(t => { bindTarget(t, bound); visit(t); }); visit(item.value); return;
      case 'Aug': case 'For': bindTarget(item.target, bound); break;
      case 'Walrus': bound.add(item.name); break;
      case 'Del': item.targets.forEach(t => bindTarget(t, bound)); break;
      case 'With': item.items.forEach(i => { if (i.target) bindTarget(i.target, bound); }); break;
      case 'Try': item.handlers.forEach(h => { if (h.name) bound.add(h.name); }); break;
      case 'Import': item.names.forEach(n => bound.add(n.as.split('.')[0])); return;
      case 'From': item.names.forEach(n => bound.add(n.as)); return;
      case 'Global': item.names.forEach(n => globals.add(n)); return;
      case 'Nonlocal': item.names.forEach(n => nonlocals.add(n)); return;
      case 'Def': case 'Lambda':
        if (item.t === 'Def') { bound.add(item.name); visit(item.decorators); }
        visit(item.params.defaults); visit(item.params.kwDefaults);
        item.uses.forEach(n => { if (!item.locals.has(n)) uses.add(n); });
        item.nonlocals.forEach(n => uses.add(n));
        return;
      case 'Class': {
        bound.add(item.name);
        visit(item.bases); visit(item.decorators);
        const own = new Set();
        const inner = new Set();
        scan(item.body, own, globals, nonlocals, inner);
        inner.forEach(n => uses.add(n));
        return;
      }
      case 'Comp': {
        const inner = new Set();
        const walrus = new Set();
        [item.value, item.key, item.gens.map(g => [g.iter, g.ifs, g.target])].forEach(part => scan(part, walrus, globals, nonlocals, inner));
        walrus.forEach(n => bound.add(n));
        inner.forEach(n => { if (!item.names.has(n)) uses.add(n); });
        return;
      }
      default: break;
    }
    Object.keys(item).forEach(key => { if (key !== 't' && key !== 'line') visit(item[key]); });
  }

  /* ============================================================
     PART 3. Numbers as text
     ============================================================ */
  function floatRepr(x) {
    if (Number.isNaN(x)) return 'nan';
    if (!Number.isFinite(x)) return x > 0 ? 'inf' : '-inf';
    if (Object.is(x, -0)) return '-0.0';
    const [mantissa, e] = x.toExponential().split('e');
    const exp = Number(e);
    if (exp < -4 || exp >= 16) return `${mantissa}e${exp < 0 ? '-' : '+'}${String(Math.abs(exp)).padStart(2, '0')}`;
    const digits = mantissa.replace(/[-.]/g, '');
    const sign = x < 0 ? '-' : '';
    if (exp < 0) return `${sign}0.${'0'.repeat(-exp - 1)}${digits}`;
    if (digits.length <= exp + 1) return `${sign}${digits}${'0'.repeat(exp + 1 - digits.length)}.0`;
    return `${sign}${digits.slice(0, exp + 1)}.${digits.slice(exp + 1)}`;
  }
  /* A finite float as an exact fraction [numerator, denominator]. */
  function exactRatio(x) {
    let n = x;
    let d = 0;
    while (!Number.isInteger(n)) { n *= 2; d++; }
    let top = BigInt(n);
    let bottom = 2n ** BigInt(d);
    while (bottom > 1n && top % 2n === 0n) { top /= 2n; bottom /= 2n; }
    return [top, bottom];
  }
  const abs = v => (v < 0n ? -v : v);
  /* Rounds top/bottom to an integer; a tie goes to the even neighbor. */
  function divideEven(top, bottom) {
    const sign = top < 0n ? -1n : 1n;
    const a = abs(top);
    let q = a / bottom;
    const twice = 2n * (a - q * bottom);
    if (twice > bottom || (twice === bottom && q % 2n === 1n)) q += 1n;
    return sign * q;
  }
  function fixed(x, digits) {
    if (!Number.isFinite(x)) return floatRepr(x);
    const [top, bottom] = exactRatio(x);
    const n = divideEven(top * 10n ** BigInt(digits), bottom);
    const text = String(abs(n)).padStart(digits + 1, '0');
    const negative = x < 0 || Object.is(x, -0);
    return `${negative ? '-' : ''}${text.slice(0, text.length - digits)}${digits ? `.${text.slice(text.length - digits)}` : ''}`;
  }
  function scientific(x, digits, mark = 'e') {
    if (!Number.isFinite(x)) return floatRepr(x);
    const [m, e] = x.toExponential(digits).split('e');
    return `${m}${mark}${Number(e) < 0 ? '-' : '+'}${String(Math.abs(Number(e))).padStart(2, '0')}`;
  }
  function general(x, digits) {
    if (!Number.isFinite(x)) return floatRepr(x);
    if (x === 0) return Object.is(x, -0) ? '-0' : '0';
    const p = digits || 1;
    const exp = Number(x.toExponential(p - 1).split('e')[1]);
    if (exp < -4 || exp >= p) { const [m, e] = scientific(x, p - 1).split('e'); return `${m.includes('.') ? m.replace(/\.?0+$/, '') : m}e${e}`; }
    const text = fixed(x, Math.max(0, p - 1 - exp));
    return text.includes('.') ? text.replace(/\.?0+$/, '') : text;
  }
  const quoteStr = s => {
    const q = s.includes("'") && !s.includes('"') ? '"' : "'";
    const body = s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(/\r/g, '\\r')
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, c => `\\x${c.charCodeAt(0).toString(16).padStart(2, '0')}`);
    return `${q}${q === "'" ? body.replace(/'/g, "\\'") : body}${q}`;
  };

  /* ============================================================
     PART 4. The machine
     ============================================================ */
  class Frame {
    constructor(name, options) {
      this.name = name;
      this.vars = new Map();
      this.outer = options.outer || null;       // the frame in which the function was defined
      this.node = options.node || null;
      this.locals = options.locals || null;     // null: every name lives in this.vars (module and class bodies)
      this.kind = options.kind;                 // 'module', 'function', 'class', 'comp'
      this.line = 0;
      this.fn = options.fn || null;
      this.args = options.args || null;
      this.id = 0;
    }
  }
  const BREAK = { signal: 'break' };
  const CONTINUE = { signal: 'continue' };
  const RECURSION_LIMIT = 1000;

  function Machine(options) {
    const limits = Object.assign({ ticks: 6000000, steps: 1500, output: 20000, digits: 4300 }, options);
    const tracing = !!options.trace;
    const steps = [];
    const frames = [];
    const ids = new WeakMap();
    let nextId = 1;
    let ticks = 0;
    let began = Date.now();
    let output = '';
    let handling = null;                         // the exception that an except block is working on

    /* ---------- Exceptions ---------- */
    const classes = {};
    const defClass = (name, bases, builtin = true) => {
      const cls = new PyClass(name, bases);
      cls.builtin = builtin;
      cls.mro = linearize(cls);
      classes[name] = cls;
      return cls;
    };
    function linearize(cls) {
      const lists = cls.bases.map(b => b.mro.slice()).concat([cls.bases.slice()]);
      const out = [cls];
      while (lists.some(l => l.length)) {
        const next = lists.map(l => l[0]).find(c => c && !lists.some(l => l.indexOf(c) > 0));
        if (!next) throw raise('TypeError', `Cannot create a consistent method resolution order (MRO) for bases ${cls.bases.map(b => b.name).join(', ')}`);
        out.push(next);
        lists.forEach(l => { if (l[0] === next) l.shift(); });
      }
      return out;
    }
    const objectClass = defClass('object', []);
    const typeNames = ['type', 'int', 'float', 'str', 'NoneType', 'list', 'tuple', 'dict', 'set', 'frozenset', 'range', 'slice', 'function', 'builtin_function_or_method', 'method', 'generator', 'module', 'property', 'staticmethod', 'classmethod', 'NotImplementedType', 'dict_keys', 'dict_values', 'dict_items'];
    typeNames.forEach(name => defClass(name, [objectClass]));
    defClass('bool', [classes.int]);
    defClass('BaseException', [objectClass]);
    [['Exception', 'BaseException'], ['KeyboardInterrupt', 'BaseException'], ['ArithmeticError', 'Exception'], ['ZeroDivisionError', 'ArithmeticError'], ['OverflowError', 'ArithmeticError'], ['AssertionError', 'Exception'],
      ['AttributeError', 'Exception'], ['ImportError', 'Exception'], ['ModuleNotFoundError', 'ImportError'], ['LookupError', 'Exception'], ['IndexError', 'LookupError'], ['KeyError', 'LookupError'], ['NameError', 'Exception'], ['UnboundLocalError', 'NameError'],
      ['OSError', 'Exception'], ['FileNotFoundError', 'OSError'], ['RuntimeError', 'Exception'], ['NotImplementedError', 'RuntimeError'], ['RecursionError', 'RuntimeError'], ['StopIteration', 'Exception'], ['GeneratorExit', 'BaseException'], ['TypeError', 'Exception'], ['ValueError', 'Exception']
    ].forEach(([name, base]) => defClass(name, [classes[base]]));
    const isException = cls => cls instanceof PyClass && cls.mro.includes(classes.BaseException);
    const place = () => frames.map(f => ({ name: f.name, line: f.line }));
    function throwValue(obj) { const e = new PyErr(obj); e.trail = place(); return e; }
    function raise(name, ...args) {
      const obj = new PyObj(classes[name]);
      obj.dict.set('args', new PyTuple(args));
      return throwValue(obj);
    }
    const isError = (e, name) => e instanceof PyErr && e.value.cls.mro.includes(classes[name]);

    /* ---------- Types and identity ---------- */
    function typeOf(v) {
      if (v === null) return classes.NoneType;
      switch (typeof v) { case 'bigint': return classes.int; case 'number': return classes.float; case 'boolean': return classes.bool; case 'string': return classes.str; default: break; }
      if (v instanceof PyObj) return v.cls;
      if (v instanceof PyList) return classes.list;
      if (v instanceof PyTuple) return classes.tuple;
      if (v instanceof PyDict) return v.type || classes.dict;
      if (v instanceof PySet) return v.frozen ? classes.frozenset : classes.set;
      if (v instanceof PyRange) return classes.range;
      if (v instanceof PyFunc) return classes.function;
      if (v instanceof PyBuiltin) return classes.builtin_function_or_method;
      if (v instanceof PyMethod) return classes.method;
      if (v instanceof PyGen) return classes.generator;
      if (v instanceof PyClass) return classes.type;
      if (v instanceof PyIter) return v.type;
      if (v instanceof PyModule) return classes.module;
      if (v instanceof PyView) return classes[`dict_${v.kind}`];
      if (v instanceof PySlice) return classes.slice;
      if (v instanceof PyProperty) return classes.property;
      if (v instanceof PyStatic) return v.cls ? classes.classmethod : classes.staticmethod;
      return classes.NotImplementedType;
    }
    const typeName = v => typeOf(v).name;
    const interned = new Map();
    function idOf(v) {
      if (v !== null && typeof v === 'object') { if (!ids.has(v)) ids.set(v, nextId++); return ids.get(v); }
      const key = `${typeof v}:${String(v)}`;
      if (!interned.has(key)) interned.set(key, nextId++);
      return interned.get(key);
    }
    const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Object.is(a, b) : a === b);

    /* ---------- Attributes ---------- */
    const inClass = (cls, name) => { for (const c of cls.mro) if (c.dict.has(name)) return c.dict.get(name); return undefined; };
    /* The special method of an instance, already bound to it. Built-in values answer through JavaScript. */
    function special(v, name) {
      if (!(v instanceof PyObj)) return undefined;
      const found = inClass(v.cls, name);
      return found === undefined || found === null ? undefined : bind(found, v, v.cls);
    }
    function bind(found, self, cls) {
      if (found instanceof PyFunc || (found instanceof PyBuiltin && found.binds)) return new PyMethod(self, found);
      if (found instanceof PyStatic) return found.cls ? new PyMethod(cls, found.fn) : found.fn;
      return found;
    }
    function* getAttr(v, name, fallback) {
      let missing = null;
      if (v instanceof PyObj) {
        const found = inClass(v.cls, name);
        if (found instanceof PyProperty) return yield call(found.get, [v]);
        if (v.dict.has(name)) return v.dict.get(name);
        if (found !== undefined) return bind(found, v, v.cls);
        if (name === '__class__') return v.cls;
        if (name === '__dict__') { const d = new PyDict(); for (const [k, x] of v.dict) put(d, k, x); return d; }
        const hook = special(v, '__getattr__');
        if (hook) return yield call(hook, [name]);
        if (isException(v.cls) && name === '__cause__') return null;
        missing = `'${v.cls.name}' object has no attribute '${name}'`;
      } else if (v instanceof PyClass) {
        const found = inClass(v, name);
        if (found !== undefined) return found instanceof PyStatic ? bind(found, null, v) : found;
        if (name === '__name__') return v.name;
        if (name === '__mro__') return new PyTuple(v.mro.slice());
        if (name === '__init__' ) return builtin('__init__', () => null);
        if (v.builtin && METHODS[v.name] && METHODS[v.name][name]) return builtin(name, function* (args, kw) { return yield METHODS[v.name][name](args[0], args.slice(1), kw); });
        if (v === classes.dict && name === 'fromkeys') return builtin(name, function* (args) { const d = new PyDict(); yield each(args[0], function* (k) { yield setItem(d, k, args.length > 1 ? args[1] : null); }); return d; });
        missing = `type object '${v.name}' has no attribute '${name}'`;
      } else if (v instanceof PyModule) {
        if (v.dict.has(name)) return v.dict.get(name);
        missing = `module '${v.name}' has no attribute '${name}'`;
      } else if (v instanceof SuperRef) {
        for (const cls of v.rest) if (cls.dict.has(name)) { const found = cls.dict.get(name); if (found instanceof PyProperty) return yield call(found.get, [v.self]); return bind(found, v.self, v.self.cls || v.self); }
        if (name === '__init__') return builtin('__init__', args => { if (v.self instanceof PyObj && isException(v.self.cls)) v.self.dict.set('args', new PyTuple(args)); return null; });
        if (name === '__repr__' || name === '__str__') return builtin(name, () => plainRepr(v.self));
        missing = `'super' object has no attribute '${name}'`;
      } else {
        const type = typeName(v);
        if ((v instanceof PyFunc || v instanceof PyBuiltin) && v.dict && v.dict.has(name)) return v.dict.get(name);
        if (name === '__name__' && 'name' in Object(v)) return v.name;
        if (name === '__doc__') return null;
        if (name === '__class__') return typeOf(v);
        if (v instanceof PyMethod && name === '__self__') return v.self;
        if (v instanceof PyMethod && name === '__func__') return v.fn;
        if (v instanceof PyMethod && name === '__name__') return v.fn.name;
        if (v instanceof PyFunc && name === '__defaults__') return v.defaults.length ? new PyTuple(v.defaults.slice()) : null;
        const table = v instanceof PyIter && !METHODS[type] ? METHODS.iterator : METHODS[type === 'bool' ? 'int' : type];
        if (table && Object.prototype.hasOwnProperty.call(table, name)) { const fn = builtin(name, (args, kw) => table[name](v, args, kw)); fn.self = v; return fn; }
        missing = `'${type}' object has no attribute '${name}'`;
      }
      if (fallback !== undefined) return fallback;
      throw raise('AttributeError', missing);
    }
    function* setAttr(v, name, value) {
      if (v instanceof PyObj) {
        const found = inClass(v.cls, name);
        if (found instanceof PyProperty) {
          if (!found.set) throw raise('AttributeError', `property '${name}' of '${v.cls.name}' object has no setter`);
          yield call(found.set, [v, value]);
          return;
        }
        v.dict.set(name, value);
      } else if (v instanceof PyClass && !v.builtin) v.dict.set(name, value);
      else if (v instanceof PyFunc) v.dict.set(name, value);
      else if (v instanceof PyClass) throw raise('TypeError', `cannot set '${name}' attribute of immutable type '${v.name}'`);
      else throw raise('AttributeError', `'${typeName(v)}' object has no attribute '${name}'${METHODS[typeName(v)] ? ' and no __dict__ for setting new attributes' : ''}`);
    }

    /* ---------- Truth, equality, order ---------- */
    function* truth(v) {
      if (typeof v === 'boolean') return v;
      if (v === null) return false;
      if (typeof v === 'bigint') return v !== 0n;
      if (typeof v === 'number') return v !== 0;
      if (typeof v === 'string') return v.length > 0;
      if (v instanceof PyObj) {
        const own = special(v, '__bool__');
        if (own) return (yield call(own, [])) === true;
        if (special(v, '__len__')) return (yield lengthOf(v)) !== 0n;
        return true;
      }
      if (v instanceof PyList || v instanceof PyTuple) return v.items.length > 0;
      if (v instanceof PyDict || v instanceof PySet) return v.map.size > 0;
      if (v instanceof PyRange) return rangeLength(v) > 0n;
      if (v instanceof PyView) return v.dict.map.size > 0;
      return true;
    }
    const flat = v => v === null || typeof v !== 'object';
    function* equal(a, b) {
      if (isNum(a) && isNum(b)) return typeof a === 'number' && typeof b === 'number' ? a === b : (typeof a === 'boolean' ? big(a) : a) == (typeof b === 'boolean' ? big(b) : b); // eslint-disable-line eqeqeq
      if (flat(a) && flat(b)) return a === b;
      if (a instanceof PyObj || b instanceof PyObj) {
        for (const [x, y] of [[a, b], [b, a]]) {
          const own = special(x, '__eq__');
          if (own) { const r = yield call(own, [y]); if (r !== NotImplemented) return yield truth(r); }
        }
        return a === b;
      }
      if (a === b) return true;
      if ((a instanceof PyList && b instanceof PyList) || (a instanceof PyTuple && b instanceof PyTuple)) {
        if (a.items.length !== b.items.length) return false;
        for (let i = 0; i < a.items.length; i++) if (!same(a.items[i], b.items[i]) && !(yield equal(a.items[i], b.items[i]))) return false;
        return true;
      }
      if (a instanceof PyDict && b instanceof PyDict) {
        if (a.map.size !== b.map.size) return false;
        for (const [key, entry] of a.map) { const other = b.map.get(key); if (!other || !(yield equal(entry.value, other.value))) return false; }
        return true;
      }
      const setA = asSet(a);
      const setB = asSet(b);
      if (setA && setB) return setA.size === setB.size && [...setA.keys()].every(key => setB.has(key));
      if (a instanceof PyRange && b instanceof PyRange) return rangeLength(a) === rangeLength(b) && (rangeLength(a) === 0n || (a.start === b.start && (rangeLength(a) === 1n || a.step === b.step)));
      if (a instanceof PyMethod && b instanceof PyMethod) return a.self === b.self && a.fn === b.fn;
      return false;
    }
    const asSet = v => (v instanceof PySet ? v.map : v instanceof PyView && v.kind === 'keys' ? v.dict.map : null);
    const ORDER = { '<': ['__lt__', '__gt__'], '>': ['__gt__', '__lt__'], '<=': ['__le__', '__ge__'], '>=': ['__ge__', '__le__'] };
    const ordered = (op, a, b) => (op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b);
    function* compare(op, a, b) {
      if (isNum(a) && isNum(b)) return ordered(op, big(a), big(b));
      if (typeof a === 'string' && typeof b === 'string') return ordered(op, a, b);
      if ((a instanceof PyList && b instanceof PyList) || (a instanceof PyTuple && b instanceof PyTuple)) {
        const n = Math.min(a.items.length, b.items.length);
        for (let i = 0; i < n; i++) if (!(yield equal(a.items[i], b.items[i]))) return yield compare(op, a.items[i], b.items[i]);
        return ordered(op, a.items.length, b.items.length);
      }
      if (a instanceof PyObj || b instanceof PyObj) {
        const [left, right] = ORDER[op];
        for (const [x, y, name] of [[a, b, left], [b, a, right]]) {
          const own = special(x, name);
          if (own) { const r = yield call(own, [y]); if (r !== NotImplemented) return r; }
        }
      }
      const setA = asSet(a);
      const setB = asSet(b);
      if (setA && setB) {
        const inside = (x, y) => [...x.keys()].every(key => y.has(key));
        if (op === '<=') return inside(setA, setB);
        if (op === '>=') return inside(setB, setA);
        return op === '<' ? setA.size < setB.size && inside(setA, setB) : setB.size < setA.size && inside(setB, setA);
      }
      throw raise('TypeError', `'${op}' not supported between instances of '${typeName(a)}' and '${typeName(b)}'`);
    }

    /* ---------- Hashing: equal keys get the same text ---------- */
    function plainKey(v) {
      switch (typeof v) {
        case 'bigint': return `n${v}`;
        case 'boolean': return v ? 'n1' : 'n0';
        case 'number': return Number.isInteger(v) ? `n${BigInt(v)}` : `f${v}`;
        case 'string': return `s${v}`;
        default: return v === null ? 'None' : null;
      }
    }
    function* keyOf(v, use = 'key') {
      const plain = plainKey(v);
      if (plain) return plain;
      if (v instanceof PyTuple) { const parts = []; for (const item of v.items) parts.push(yield keyOf(item, use)); return `t${JSON.stringify(parts)}`; }
      if (v instanceof PySet && v.frozen) return `z${JSON.stringify([...v.map.keys()].sort())}`;
      if (v instanceof PyList || v instanceof PyDict || v instanceof PySet || (v instanceof PyObj && inClass(v.cls, '__eq__') && !inClass(v.cls, '__hash__'))) {
        const why = `unhashable type: '${typeName(v)}'`;
        throw raise('TypeError', use === 'key' ? `cannot use '${typeName(v)}' as a dict key (${why})` : use === 'member' ? `cannot use '${typeName(v)}' as a set element (${why})` : why);
      }
      if (v instanceof PyObj && inClass(v.cls, '__hash__')) return { hash: yield call(special(v, '__hash__'), []) };
      return `o${idOf(v)}`;
    }
    /* A key object with its own __hash__ shares a chain with the other keys of that hash, and __eq__ decides. */
    const slot = (map, v, use) => plainKey(v) || findSlot(map, v, use);
    function* findSlot(map, v, use) {
      const key = yield keyOf(v, use);
      if (typeof key === 'string') return key;
      for (let i = 0; ; i++) {
        const text = `h${key.hash}#${i}`;
        const entry = map.get(text);
        if (!entry || entry.key === v || (yield equal(entry.key, v))) return text;
      }
    }
    const put = (dict, k, value) => dict.map.set(`s${k}`, { key: k, value });
    function* setItem(box, key, value) {
      if (box instanceof PyDict) { const at = yield slot(box.map, key); const old = box.map.get(at); if (old) old.value = value; else box.map.set(at, { key, value }); return; }
      if (box instanceof PyList) {
        if (key instanceof PySlice) {
          const list = yield toArray(value);
          const [from, to, step] = sliceRange(key, box.items.length);
          if (step === 1) box.items.splice(from, Math.max(0, to - from), ...list);
          else {
            const at = sliceIndexes(key, box.items.length);
            if (at.length !== list.length) throw raise('ValueError', `attempt to assign sequence of size ${list.length} to extended slice of size ${at.length}`);
            at.forEach((i, k) => { box.items[i] = list[k]; });
          }
          return;
        }
        box.items[position(key, box.items.length, 'list', 'list assignment index out of range')] = value;
        return;
      }
      const own = special(box, '__setitem__');
      if (own) { yield call(own, [key, value]); return; }
      throw raise('TypeError', `'${typeName(box)}' object does not support item assignment`);
    }
    function* addItem(set, v) { const at = yield slot(set.map, v, 'member'); if (!set.map.has(at)) set.map.set(at, { key: v }); }

    /* ---------- Sequences ---------- */
    const rangeLength = r => { const span = r.step > 0n ? r.stop - r.start : r.start - r.stop; const size = r.step > 0n ? r.step : -r.step; return span <= 0n ? 0n : (span + size - 1n) / size; };
    function position(index, length, what, message) {
      if (!isInt(index)) throw raise('TypeError', what === 'str' ? `string indices must be integers, not '${typeName(index)}'` : `${what} indices must be integers or slices, not ${typeName(index)}`);
      let i = num(big(index));
      if (i < 0) i += length;
      if (i < 0 || i >= length) throw raise('IndexError', message || `${what === 'str' ? 'string' : what} index out of range`);
      return i;
    }
    function sliceRange(s, length) {
      const part = v => { if (v === null) return null; if (!isInt(v)) throw raise('TypeError', 'slice indices must be integers or None or have an __index__ method'); return num(big(v)); };
      const step = part(s.step) === null ? 1 : part(s.step);
      if (step === 0) throw raise('ValueError', 'slice step cannot be zero');
      const lo = step > 0 ? 0 : -1;
      const hi = step > 0 ? length : length - 1;
      const fit = (v, fallback) => { if (v === null) return fallback; const w = v < 0 ? v + length : v; return Math.min(hi, Math.max(lo, w)); };
      return [fit(part(s.start), step > 0 ? 0 : length - 1), fit(part(s.stop), step > 0 ? length : -1), step];
    }
    function sliceIndexes(s, length) {
      const [from, to, step] = sliceRange(s, length);
      const out = [];
      for (let i = from; step > 0 ? i < to : i > to; i += step) out.push(i);
      return out;
    }
    function* getItem(box, key) {
      if (box instanceof PyList || box instanceof PyTuple) {
        const what = box instanceof PyList ? 'list' : 'tuple';
        if (key instanceof PySlice) { const items = sliceIndexes(key, box.items.length).map(i => box.items[i]); return what === 'list' ? new PyList(items) : new PyTuple(items); }
        return box.items[position(key, box.items.length, what)];
      }
      if (typeof box === 'string') {
        const text = chars(box);
        if (key instanceof PySlice) return sliceIndexes(key, text.length).map(i => text[i]).join('');
        return text[position(key, text.length, 'str')];
      }
      if (box instanceof PyDict) {
        const entry = box.map.get(yield slot(box.map, key));
        if (entry) return entry.value;
        if (box.missing) return yield box.missing(key);
        throw raise('KeyError', key);
      }
      if (box instanceof PyRange) {
        const n = num(rangeLength(box));
        if (key instanceof PySlice) { const [from, to, step] = sliceRange(key, n); return new PyRange(box.start + BigInt(from) * box.step, box.start + BigInt(to) * box.step, box.step * BigInt(step)); }
        return box.start + BigInt(position(key, n, 'range', 'range object index out of range')) * box.step;
      }
      const own = special(box, '__getitem__');
      if (own) return yield call(own, [key]);
      if (box instanceof PyClass) { if (box.builtin) return box; throw raise('TypeError', `type '${box.name}' is not subscriptable`); }
      throw raise('TypeError', `'${typeName(box)}' object is not subscriptable`);
    }
    function* delItem(box, key) {
      if (box instanceof PyDict) { const at = yield slot(box.map, key); if (!box.map.has(at)) throw raise('KeyError', key); box.map.delete(at); return; }
      if (box instanceof PyList) {
        if (key instanceof PySlice) { const gone = new Set(sliceIndexes(key, box.items.length)); box.items = box.items.filter((_, i) => !gone.has(i)); return; }
        box.items.splice(position(key, box.items.length, 'list', 'list assignment index out of range'), 1);
        return;
      }
      const own = special(box, '__delitem__');
      if (own) { yield call(own, [key]); return; }
      throw raise('TypeError', `'${typeName(box)}' object doesn't support item deletion`);
    }
    function* contains(box, v) {
      if (typeof box === 'string') { if (typeof v !== 'string') throw raise('TypeError', `'in <string>' requires string as left operand, not ${typeName(v)}`); return box.includes(v); }
      if (box instanceof PyDict) return box.map.has(yield slot(box.map, v));
      if (box instanceof PySet) return box.map.has(yield slot(box.map, v, 'member'));
      if (box instanceof PyView && box.kind === 'keys') return box.dict.map.has(yield slot(box.dict.map, v));
      if (box instanceof PyRange && isInt(v)) { const x = big(v); const off = x - box.start; return off % box.step === 0n && off / box.step >= 0n && off / box.step < rangeLength(box); }
      const own = special(box, '__contains__');
      if (own) return yield truth(yield call(own, [v]));
      const it = yield iterate(box, `argument of type '${typeName(box)}' is not a container or iterable`);
      for (;;) { const x = yield it.pull(); if (x === DONE) return false; if (same(x, v) || (yield equal(x, v))) return true; }
    }
    function* lengthOf(v) {
      if (typeof v === 'string') return BigInt(strLen(v));
      if (v instanceof PyList || v instanceof PyTuple) return BigInt(v.items.length);
      if (v instanceof PyDict || v instanceof PySet) return BigInt(v.map.size);
      if (v instanceof PyView) return BigInt(v.dict.map.size);
      if (v instanceof PyRange) return rangeLength(v);
      const own = special(v, '__len__');
      if (!own) throw raise('TypeError', `object of type '${typeName(v)}' has no len()`);
      const n = yield call(own, []);
      if (!isInt(n)) throw raise('TypeError', `'${typeName(n)}' object cannot be interpreted as an integer`);
      if (big(n) < 0n) throw raise('ValueError', '__len__() should return >= 0');
      return big(n);
    }

    /* ---------- Iteration ---------- */
    const iterType = name => { if (!classes[name]) defClass(name, [objectClass]); return classes[name]; };
    const listIter = (list, name) => { let i = 0; return new PyIter(iterType(name), () => (i < list.length ? list[i++] : DONE)); };
    function* iterate(v, message) {
      if (v instanceof PyIter) return v;
      if (v instanceof PyGen) return { pull: () => resume(v, null) };
      if (v instanceof PyList) { let i = 0; return new PyIter(iterType('list_iterator'), () => (i < v.items.length ? v.items[i++] : DONE)); }
      if (v instanceof PyTuple) return listIter(v.items, 'tuple_iterator');
      if (typeof v === 'string') return listIter(chars(v), 'str_iterator');
      if (v instanceof PyRange) { let x = v.start; return new PyIter(iterType('range_iterator'), () => { if (v.step > 0n ? x >= v.stop : x <= v.stop) return DONE; const now = x; x += v.step; return now; }); }
      if (v instanceof PyDict || v instanceof PySet || v instanceof PyView) {
        const box = v instanceof PyView ? v.dict : v;
        const kind = v instanceof PyView ? v.kind : 'keys';
        const size = box.map.size;
        const inner = box.map.values();
        return new PyIter(iterType(v instanceof PySet ? 'set_iterator' : `dict_${kind === 'keys' ? 'key' : kind === 'values' ? 'value' : 'item'}iterator`), () => {
          if (box.map.size !== size) throw raise('RuntimeError', `${v instanceof PySet ? 'Set' : 'dictionary'} changed size during iteration`);
          const { done, value } = inner.next();
          if (done) return DONE;
          return kind === 'keys' ? value.key : kind === 'values' ? value.value : new PyTuple([value.key, value.value]);
        });
      }
      const own = special(v, '__iter__');
      if (own) {
        const it = yield call(own, []);
        if (it instanceof PyIter || it instanceof PyGen) return yield iterate(it);
        const next = special(it, '__next__');
        if (!next) throw raise('TypeError', `iter() returned non-iterator of type '${typeName(it)}'`);
        return { obj: it, pull: function* () { try { return yield call(next, []); } catch (e) { if (isError(e, 'StopIteration')) return DONE; throw e; } } };
      }
      const get = special(v, '__getitem__');
      if (get) { let i = 0n; return new PyIter(iterType('iterator'), function* () { try { return yield call(get, [i++]); } catch (e) { if (isError(e, 'IndexError')) return DONE; throw e; } }); }
      throw raise('TypeError', message || `'${typeName(v)}' object is not iterable`);
    }
    function* toArray(v, message) {
      if (v instanceof PyList || v instanceof PyTuple) return v.items.slice();
      const it = yield iterate(v, message);
      const out = [];
      for (;;) { const x = yield it.pull(); if (x === DONE) return out; out.push(x); if (out.length > 2000000) throw new Halt('steps', ''); }
    }
    function* each(v, fn) { const it = yield iterate(v); for (;;) { const x = yield it.pull(); if (x === DONE) return; yield fn(x); } }

    /* Runs a stack of evaluations until it ends or a Python yield leaves it. */
    function drive(co, send, error) {
      const { stack } = co;
      let failed = error !== undefined;
      while (stack.length) {
        if (++ticks > limits.ticks || (limits.time && !(ticks & 8191) && Date.now() - began > limits.time)) throw new Halt('steps', '');
        let step;
        const top = stack[stack.length - 1];
        try {
          if (failed) { const e = error; failed = false; error = undefined; step = top.throw(e); } else step = top.next(send);
        } catch (e) {
          stack.pop();
          if (e instanceof Halt || !stack.length) throw e;
          error = e;
          failed = true;
          continue;
        }
        if (step.done) { stack.pop(); send = step.value; } else if (step.value instanceof Out) return { yielded: true, value: step.value.value };
        else if (isGen(step.value)) { stack.push(step.value); send = undefined; } else send = step.value;
      }
      return { yielded: false, value: send };
    }
    function resume(gen, send, error) {
      if (gen.done) { if (error !== undefined) throw error; return DONE; }
      if (gen.running) throw raise('ValueError', 'generator already executing');
      gen.running = true;
      gen.started = true;
      frames.push(gen.frame);
      const saved = handling;
      try {
        const step = drive(gen.co, send, error);
        if (step.yielded) { hook('yield', gen.frame, step.value); return step.value; }
        hook('return', gen.frame, step.value);
        gen.done = true;
        gen.result = step.value;
        return DONE;
      } catch (e) {
        gen.done = true;
        if (isError(e, 'StopIteration')) throw raise('RuntimeError', 'generator raised StopIteration');
        throw e;
      } finally { frames.pop(); gen.running = false; handling = saved; }
    }

    /* ---------- Calls ---------- */
    class SuperRef { constructor(self, rest) { this.self = self; this.rest = rest; } }
    const builtin = (name, fn) => new PyBuiltin(name, fn);
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const listNames = names => (names.length < 2 ? names.join('') : names.length === 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`);
    function bindArguments(fn, args, kw) {
      const { params } = fn.node;
      const name = fn.owner ? `${fn.owner.name}.${fn.name}` : fn.name;
      const f = new Frame(fn.name, { outer: fn.frame, node: fn.node, locals: fn.node.locals, kind: 'function', fn, args });
      const count = params.names.length;
      for (let i = 0; i < Math.min(args.length, count); i++) f.vars.set(params.names[i], args[i]);
      if (args.length === count && !(kw && kw.length) && !params.star && !params.double && !params.kwOnly.length) return f;
      if (args.length > count && !params.star) {
        const least = count - fn.defaults.length;
        const takes = fn.defaults.length ? `from ${least} to ${plural(count, 'positional argument')}` : plural(count, 'positional argument');
        throw raise('TypeError', `${name}() takes ${takes} but ${args.length} ${args.length === 1 ? 'was' : 'were'} given`);
      }
      if (params.star) f.vars.set(params.star, new PyTuple(args.slice(count)));
      const extra = params.double ? new PyDict() : null;
      (kw || []).forEach(([key, value]) => {
        if (params.names.includes(key) || params.kwOnly.includes(key)) {
          if (f.vars.has(key)) throw raise('TypeError', `${name}() got multiple values for argument '${key}'`);
          f.vars.set(key, value);
        } else if (extra) put(extra, key, value);
        else throw raise('TypeError', `${name}() got an unexpected keyword argument '${key}'`);
      });
      if (extra) f.vars.set(params.double, extra);
      const first = count - fn.defaults.length;
      params.names.forEach((key, i) => { if (!f.vars.has(key) && i >= first) f.vars.set(key, fn.defaults[i - first]); });
      const missing = params.names.filter(key => !f.vars.has(key));
      if (missing.length) throw raise('TypeError', `${name}() missing ${plural(missing.length, 'required positional argument')}: ${listNames(missing.map(m => `'${m}'`))}`);
      params.kwOnly.forEach((key, i) => { if (!f.vars.has(key) && fn.kwDefaults[i] !== undefined) f.vars.set(key, fn.kwDefaults[i]); });
      const wanted = params.kwOnly.filter(key => !f.vars.has(key));
      if (wanted.length) throw raise('TypeError', `${name}() missing ${plural(wanted.length, 'required keyword-only argument')}: ${listNames(wanted.map(m => `'${m}'`))}`);
      return f;
    }
    function* runBody(fn, f) { const signal = yield block(fn.node.body, f); return signal && signal.signal === 'return' ? signal.value : null; }
    function* call(fn, args, kw) {
      if (fn instanceof PyFunc) {
        if (frames.length >= RECURSION_LIMIT) throw raise('RecursionError', 'maximum recursion depth exceeded');
        const f = bindArguments(fn, args, kw);
        f.id = nextId++;
        f.line = fn.node.line;
        if (fn.node.gen) return new PyGen(fn.name, f, [runBody(fn, f)]);
        frames.push(f);
        const saved = handling;
        try {
          const value = yield runBody(fn, f);
          hook('return', f, value);
          return value;
        } finally { frames.pop(); handling = saved; }
      }
      if (fn instanceof PyMethod) return yield call(fn.fn, [fn.self, ...args], kw);
      if (fn instanceof PyBuiltin) return yield fn.fn(args, kw || []);
      if (fn instanceof PyClass) return yield construct(fn, args, kw || []);
      const own = special(fn, '__call__');
      if (own) return yield call(own, args, kw);
      throw raise('TypeError', `'${typeName(fn)}' object is not callable`);
    }
    function* construct(cls, args, kw) {
      if (cls.make) return yield cls.make(args, kw);
      if (cls.builtin && !isException(cls) && cls !== objectClass) throw raise('TypeError', `cannot create '${cls.name}' instances`);
      const obj = new PyObj(cls);
      if (isException(cls)) obj.dict.set('args', new PyTuple(args));
      const init = inClass(cls, '__init__');
      if (init) {
        const result = yield call(bind(init, obj, cls), args, kw);
        if (result !== null) throw raise('TypeError', `__init__() should return None, not '${typeName(result)}'`);
      } else if ((args.length || kw.length) && !isException(cls)) throw raise('TypeError', `${cls.name}() takes no arguments`);
      return obj;
    }

    /* ---------- Text of a value ---------- */
    const plainRepr = v => `<${v.cls.builtin ? '' : '__main__.'}${v.cls.name} object at 0x${(0x7f00a0 + idOf(v) * 64).toString(16).padStart(12, '0')}>`;
    const working = new Set();
    function* repr(v) {
      switch (typeof v) {
        case 'bigint': return intText(v);
        case 'number': return floatRepr(v);
        case 'boolean': return v ? 'True' : 'False';
        case 'string': return quoteStr(v);
        default: break;
      }
      if (v === null) return 'None';
      if (v instanceof PyObj) {
        const own = special(v, '__repr__');
        if (own) return yield textResult(own, '__repr__');
        if (isException(v.cls)) { const { items } = v.dict.get('args') || { items: [] }; const parts = []; for (const item of items) parts.push(yield repr(item)); return `${v.cls.name}(${parts.join(', ')})`; }
        return plainRepr(v);
      }
      if (v instanceof PyList || v instanceof PyTuple || v instanceof PyDict || v instanceof PySet) {
        const [open, close] = v instanceof PyList ? '[]' : v instanceof PyTuple ? '()' : '{}';
        if (working.has(v)) return `${open}...${close}`;
        working.add(v);
        try {
          const parts = [];
          if (v instanceof PyDict) for (const e of v.map.values()) parts.push(`${yield repr(e.key)}: ${yield repr(e.value)}`);
          else for (const item of v instanceof PySet ? [...v.map.values()].map(e => e.key) : v.items) parts.push(yield repr(item));
          const inner = parts.join(', ');
          if (v instanceof PyDict && v.type) return v.type === classes.Counter ? `Counter(${parts.length ? `{${inner}}` : ''})` : `defaultdict(${yield repr(v.factory)}, {${inner}})`;
          if (v instanceof PySet) { if (!parts.length) return v.frozen ? 'frozenset()' : 'set()'; return v.frozen ? `frozenset({${inner}})` : `{${inner}}`; }
          return `${open}${inner}${v instanceof PyTuple && parts.length === 1 ? ',' : ''}${close}`;
        } finally { working.delete(v); }
      }
      if (v instanceof PyRange) return `range(${v.start}, ${v.stop}${v.step === 1n ? '' : `, ${v.step}`})`;
      if (v instanceof PyClass) return `<class '${v.builtin ? '' : '__main__.'}${v.name}'>`;
      const where = `0x${(0x7f00a0 + idOf(v) * 64).toString(16).padStart(12, '0')}`;
      if (v instanceof PyFunc) return `<function ${v.owner ? `${v.owner.name}.` : ''}${v.name} at ${where}>`;
      if (v instanceof PyBuiltin) return `<built-in function ${v.name}>`;
      if (v instanceof PyMethod) return `<bound method ${v.fn.owner ? `${v.fn.owner.name}.` : ''}${v.fn.name} of ${yield repr(v.self)}>`;
      if (v instanceof PyGen) return `<generator object ${v.name} at ${where}>`;
      if (v instanceof PyModule) return `<module '${v.name}'>`;
      if (v instanceof PyView) return `dict_${v.kind}(${yield repr(new PyList(yield toArray(v)))})`;
      if (v instanceof PySlice) return `slice(${yield repr(v.start)}, ${yield repr(v.stop)}, ${yield repr(v.step)})`;
      if (v === NotImplemented) return 'NotImplemented';
      return `<${typeName(v)} object at ${where}>`;
    }
    function* textResult(fn, name) {
      const text = yield call(fn, []);
      if (typeof text !== 'string') throw raise('TypeError', `${name} returned non-string (type ${typeName(text)})`);
      return text;
    }
    function* str(v) {
      if (typeof v === 'string') return v;
      if (v instanceof PyObj) {
        const own = special(v, '__str__');
        if (own) return yield textResult(own, '__str__');
        if (isException(v.cls) && !special(v, '__repr__')) {
          const { items } = v.dict.get('args');
          if (!items.length) return '';
          return items.length > 1 ? yield repr(new PyTuple(items)) : v.cls.mro.includes(classes.KeyError) ? yield repr(items[0]) : yield str(items[0]);
        }
      }
      return yield repr(v);
    }
    function intText(v) {
      const text = String(v);
      if (text.length > limits.digits) throw raise('ValueError', `Exceeds the limit (${limits.digits} digits) for integer string conversion; use sys.set_int_max_str_digits() to increase the limit`);
      return text;
    }
    function* format(v, spec) {
      const own = special(v, '__format__');
      if (own) return yield call(own, [spec]);
      if (!spec) return yield str(v);
      const m = /^(?:([\s\S])?([<>^=]))?([-+ ])?(#)?(0)?(\d+)?([,_])?(?:\.(\d+))?([bcdeEfFgGnosxX%])?$/.exec(spec);
      if (!m) throw raise('ValueError', `Invalid format specifier '${spec}' for object of type '${typeName(v)}'`);
      const [, fillChar, alignSet, sign, alt, zero, widthText, group, digitsText, type] = m;
      const width = Number(widthText || 0);
      const digits = digitsText === undefined ? null : Number(digitsText);
      let body;
      let negative = false;
      if (isNum(v) && type !== 's' && !(typeof v === 'boolean' && !type)) {
        const asFloat = typeof v === 'number' || 'eEfFgG%'.includes(type || '#');
        if (asFloat) {
          if (type && !'eEfFgG%n'.includes(type)) throw raise('ValueError', `Unknown format code '${type}' for object of type 'float'`);
          const x = num(big(v));
          negative = x < 0 || Object.is(x, -0);
          const a = Math.abs(x);
          const d = digits === null ? 6 : digits;
          if (type === '%') body = `${fixed(a * 100, d)}%`;
          else if (type === 'f' || type === 'F') body = fixed(a, d);
          else if (type === 'e' || type === 'E') { body = scientific(a, d); if (type === 'E') body = body.toUpperCase(); } else if (type === 'g' || type === 'G') body = general(a, d);
          else body = digits === null ? floatRepr(a) : (() => { const text = general(a, digits); return /[.e]|n/.test(text) ? text : `${text}.0`; })();
        } else {
          if (digits !== null) throw raise('ValueError', 'Precision not allowed in integer format specifier');
          const n = big(v);
          negative = n < 0n;
          const base = { b: 2, o: 8, x: 16, X: 16 }[type] || 10;
          body = type === 'c' ? String.fromCodePoint(num(n)) : abs(n).toString(base);
          if (type === 'X') body = body.toUpperCase();
          if (alt && base !== 10) body = `0${type}${body}`;
        }
        if (group) body = body.replace(/^\d+/, whole => whole.replace(/\B(?=(\d{3})+(?!\d))/g, group));
        const lead = negative ? '-' : sign === '+' ? '+' : sign === ' ' ? ' ' : '';
        const align = alignSet || (zero ? '=' : '>');
        const fill = fillChar || (zero && !alignSet ? '0' : ' ');
        const room = width - lead.length - body.length;
        if (room <= 0) return lead + body;
        if (align === '=') return lead + fill.repeat(room) + body;
        if (align === '<') return lead + body + fill.repeat(room);
        if (align === '^') return fill.repeat(Math.floor(room / 2)) + lead + body + fill.repeat(Math.ceil(room / 2));
        return fill.repeat(room) + lead + body;
      }
      if (typeof v !== 'string' && typeof v !== 'boolean') throw raise('TypeError', `unsupported format string passed to ${typeName(v)}.__format__`);
      if (type && type !== 's') throw raise('ValueError', `Unknown format code '${type}' for object of type '${typeName(v)}'`);
      body = yield str(v);
      if (digits !== null) body = body.slice(0, digits);
      const room = width - strLen(body);
      const fill = fillChar || ' ';
      if (room <= 0) return body;
      if (alignSet === '>') return fill.repeat(room) + body;
      if (alignSet === '^') return fill.repeat(Math.floor(room / 2)) + body + fill.repeat(Math.ceil(room / 2));
      return body + fill.repeat(room);
    }

    /* ---------- Operators ---------- */
    const DUNDER = { '+': 'add', '-': 'sub', '*': 'mul', '/': 'truediv', '//': 'floordiv', '%': 'mod', '**': 'pow', '&': 'and', '|': 'or', '^': 'xor', '<<': 'lshift', '>>': 'rshift', '@': 'matmul' };
    const floorDiv = (a, b) => { const q = a / b; return a % b !== 0n && (a < 0n) !== (b < 0n) ? q - 1n : q; };
    const floorMod = (a, b) => { const r = a % b; return r !== 0n && (r < 0n) !== (b < 0n) ? r + b : r; };
    const bits = v => abs(v).toString(16).length * 4;
    function arithmetic(op, a, b) {
      if (isInt(a) && isInt(b)) {
        const x = big(a);
        const y = big(b);
        switch (op) {
          case '+': return x + y;
          case '-': return x - y;
          case '*': if (bits(x) + bits(y) > 400000) throw new Halt('size', ''); return x * y;
          case '/': if (y === 0n) throw raise('ZeroDivisionError', 'division by zero'); { const q = bits(x) < 53 && bits(y) < 53 ? num(x) / num(y) : bigRatio(y < 0n ? -x : x, abs(y)); if (!Number.isFinite(q)) throw raise('OverflowError', 'integer division result too large for a float'); return q; }
          case '//': if (y === 0n) throw raise('ZeroDivisionError', 'division by zero'); return floorDiv(x, y);
          case '%': if (y === 0n) throw raise('ZeroDivisionError', 'division by zero'); return floorMod(x, y);
          case '**':
            if (y < 0n) { if (x === 0n) throw raise('ZeroDivisionError', 'zero to a negative power'); return num(x) ** num(y); }
            if (bits(x) * num(y) > 400000 && x !== 1n && x !== 0n && x !== -1n) throw new Halt('size', '');
            return x ** y;
          case '&': return typeof a === 'boolean' && typeof b === 'boolean' ? a && b : x & y;
          case '|': return typeof a === 'boolean' && typeof b === 'boolean' ? a || b : x | y;
          case '^': return typeof a === 'boolean' && typeof b === 'boolean' ? a !== b : x ^ y;
          case '<<': if (y < 0n) throw raise('ValueError', 'negative shift count'); if (y > 400000n) throw new Halt('size', ''); return x << y;
          case '>>': if (y < 0n) throw raise('ValueError', 'negative shift count'); return x >> y;
          default: return undefined;
        }
      }
      const x = num(big(a));
      const y = num(big(b));
      if ((!Number.isFinite(x) && isInt(a)) || (!Number.isFinite(y) && isInt(b))) throw raise('OverflowError', 'int too large to convert to float');
      switch (op) {
        case '+': return x + y;
        case '-': return x - y;
        case '*': return x * y;
        case '/': if (y === 0) throw raise('ZeroDivisionError', 'division by zero'); return x / y;
        case '//': if (y === 0) throw raise('ZeroDivisionError', 'division by zero'); return Math.floor(x / y);
        case '%': { if (y === 0) throw raise('ZeroDivisionError', 'division by zero'); const r = x % y; return r !== 0 && (r < 0) !== (y < 0) ? r + y : r; }
        case '**': {
          if (x === 0 && y < 0) throw raise('ZeroDivisionError', 'zero to a negative power');
          if (x < 0 && !Number.isInteger(y)) throw new Unsupported('A negative base with a fractional exponent gives a complex number, which this small Python does not have.', frames[frames.length - 1].line);
          const r = x ** y;
          if (!Number.isFinite(r) && Number.isFinite(x) && Number.isFinite(y)) throw raise('OverflowError', "(34, 'Numerical result out of range')");
          return r;
        }
        default: return undefined;
      }
    }
    const repeat = (list, n) => { const k = Math.max(0, num(big(n))); if (list.length * k > 2000000) throw new Halt('size', ''); const out = []; for (let i = 0; i < k; i++) out.push(...list); return out; };
    function* binary(op, a, b, mark) {
      if (isNum(a) && isNum(b)) { const r = arithmetic(op, a, b); if (r !== undefined) return r; }
      if (a instanceof PyObj || b instanceof PyObj) {
        const name = DUNDER[op];
        const tries = [[a, `__${name}__`, b], [b, `__r${name}__`, a]];
        if (a instanceof PyObj && b instanceof PyObj && a.cls !== b.cls && b.cls.mro.includes(a.cls) && inClass(b.cls, `__r${name}__`)) tries.reverse();
        for (const [x, method, y] of tries) {
          const own = special(x, method);
          if (own) { const r = yield call(own, [y]); if (r !== NotImplemented) return r; }
        }
      }
      if (op === '+') {
        if (typeof a === 'string' && typeof b === 'string') { if (a.length + b.length > 2000000) throw new Halt('size', ''); return a + b; }
        if (a instanceof PyList && b instanceof PyList) return new PyList(a.items.concat(b.items));
        if (a instanceof PyTuple && b instanceof PyTuple) return new PyTuple(a.items.concat(b.items));
        if (mark !== '+=') {
          if (typeof a === 'string') throw raise('TypeError', `can only concatenate str (not "${typeName(b)}") to str`);
          if (a instanceof PyList) throw raise('TypeError', `can only concatenate list (not "${typeName(b)}") to list`);
          if (a instanceof PyTuple) throw raise('TypeError', `can only concatenate tuple (not "${typeName(b)}") to tuple`);
        } else if (typeof a === 'string') throw raise('TypeError', `can only concatenate str (not "${typeName(b)}") to str`);
      }
      if (op === '*') {
        for (const [seq, n] of [[a, b], [b, a]]) {
          const sequence = typeof seq === 'string' || seq instanceof PyList || seq instanceof PyTuple;
          if (!sequence) continue;
          if (!isInt(n)) throw raise('TypeError', `can't multiply sequence by non-int of type '${typeName(n)}'`);
          if (typeof seq === 'string') { if (seq.length * num(big(n)) > 2000000) throw new Halt('size', ''); return seq.repeat(Math.max(0, num(big(n)))); }
          return seq instanceof PyList ? new PyList(repeat(seq.items, n)) : new PyTuple(repeat(seq.items, n));
        }
      }
      if (op === '%' && typeof a === 'string') throw new Unsupported('Use an f-string. This small Python does not read the older % formatting.', frames[frames.length - 1].line);
      if ('|&-^'.includes(op) && asSet(a) && asSet(b)) {
        const x = asSet(a);
        const y = asSet(b);
        const out = new PySet(a instanceof PySet && a.frozen);
        for (const [key, e] of x) if (op === '|' || (op === '&') === y.has(key)) out.map.set(key, { key: e.key });
        if (op === '|' || op === '^') for (const [key, e] of y) if (!x.has(key)) out.map.set(key, { key: e.key });
        return out;
      }
      if (op === '|' && a instanceof PyDict && b instanceof PyDict) { const out = new PyDict(); [a, b].forEach(d => d.map.forEach((e, key) => out.map.set(key, { key: e.key, value: e.value }))); return out; }
      throw raise('TypeError', `unsupported operand type(s) for ${mark || (op === '**' ? '** or pow()' : op)}: '${typeName(a)}' and '${typeName(b)}'`);
    }
    function* inPlace(op, a, b) {
      if (a instanceof PyObj) {
        const own = special(a, `__i${DUNDER[op]}__`);
        if (own) { const r = yield call(own, [b]); if (r !== NotImplemented) return r; }
      }
      if (a instanceof PyList && op === '+') { a.items.push(...(yield toArray(b))); return a; }
      if (a instanceof PyList && op === '*' && isInt(b)) { a.items = repeat(a.items, b); return a; }
      if (a instanceof PySet && !a.frozen && b instanceof PySet && '|&-^'.includes(op)) { a.map = (yield binary(op, a, b)).map; return a; }
      if (a instanceof PyDict && op === '|' && b instanceof PyDict) { a.map = (yield binary(op, a, b)).map; return a; }
      return yield binary(op, a, b, op === '**' ? '** or pow()' : `${op}=`);
    }
    function* negate(op, v) {
      if (isNum(v)) {
        if (op === '-') return typeof v === 'number' ? -v : -big(v);
        if (op === '+') return typeof v === 'number' ? v : big(v);
        if (isInt(v)) return ~big(v);
      }
      const own = special(v, { '-': '__neg__', '+': '__pos__', '~': '__invert__' }[op]);
      if (own) return yield call(own, []);
      throw raise('TypeError', `bad operand type for unary ${op}: '${typeName(v)}'`);
    }

    /* ---------- Names ---------- */
    const globalsFrame = new Frame('<module>', { kind: 'module' });
    globalsFrame.vars.set('__name__', '__main__');
    function lookup(name, f) {
      let here = f;
      if (here.node && here.node.globals && here.node.globals.has(name)) here = globalsFrame;
      if (here.locals ? here.locals.has(name) : true) {
        if (here.vars.has(name)) return here.vars.get(name);
        if (here.locals && here.kind === 'function') throw raise('UnboundLocalError', `cannot access local variable '${name}' where it is not associated with a value`);
      }
      for (let g = here.outer; g; g = g.outer) {
        if (g.kind === 'class' && !(here.kind === 'comp' && here.outer === g)) continue;
        if (g.node && g.node.globals && g.node.globals.has(name)) break;
        if (g.vars.has(name)) return g.vars.get(name);
        if (g.kind === 'function' && g.locals.has(name)) throw raise('NameError', `cannot access free variable '${name}' where it is not associated with a value in enclosing scope`);
      }
      if (globalsFrame.vars.has(name)) return globalsFrame.vars.get(name);
      if (BUILTINS.has(name)) return BUILTINS.get(name);
      throw raise('NameError', `name '${name}' is not defined`);
    }
    function home(name, f) {
      if (f.node && f.node.globals && f.node.globals.has(name)) return globalsFrame;
      if (f.node && f.node.nonlocals && f.node.nonlocals.has(name)) {
        for (let g = f.outer; g; g = g.outer) if (g.kind === 'function' && g.locals.has(name)) return g;
        throw new PySyntax(`no binding for nonlocal '${name}' found`, f.line);
      }
      return f;
    }
    function* assign(target, value, f) {
      switch (target.t) {
        case 'Name': home(target.name, f).vars.set(target.name, value); return;
        case 'Attr': yield setAttr(yield E(target.value, f), target.name, value); return;
        case 'Sub': { const box = yield E(target.value, f); yield setItem(box, yield E(target.index, f), value); return; }
        case 'Star': yield assign(target.value, value, f); return;
        default: break;
      }
      const { items } = target;
      const starAt = items.findIndex(item => item.t === 'Star');
      const known = value instanceof PyList || value instanceof PyTuple;
      const list = yield toArray(value, `cannot unpack non-iterable ${typeName(value)} object`);
      if (starAt < 0) {
        if (list.length < items.length) throw raise('ValueError', `not enough values to unpack (expected ${items.length}, got ${list.length})`);
        if (list.length > items.length) throw raise('ValueError', `too many values to unpack (expected ${items.length}${known || value instanceof PyDict ? `, got ${list.length}` : ''})`);
        for (let i = 0; i < items.length; i++) yield assign(items[i], list[i], f);
        return;
      }
      const after = items.length - starAt - 1;
      if (list.length < items.length - 1) throw raise('ValueError', `not enough values to unpack (expected at least ${items.length - 1}, got ${list.length})`);
      for (let i = 0; i < starAt; i++) yield assign(items[i], list[i], f);
      yield assign(items[starAt], new PyList(list.slice(starAt, list.length - after)), f);
      for (let i = 0; i < after; i++) yield assign(items[starAt + 1 + i], list[list.length - after + i], f);
    }

    /* ---------- Expressions. What needs no code of the program answers at once; everything else is an evaluation. ---------- */
    const LATER = {};
    function quick(n, f) {
      switch (n.t) {
        case 'Const': return n.value;
        case 'Name': return lookup(n.name, f);
        case 'Bin': {
          const a = quick(n.left, f);
          if (a === LATER || !isNum(a)) return LATER;
          const b = quick(n.right, f);
          if (b === LATER || !isNum(b)) return LATER;
          const r = arithmetic(n.op, a, b);
          return r === undefined ? LATER : r;
        }
        case 'Compare': {
          if (n.ops.length > 1) return LATER;
          const a = quick(n.left, f);
          if (a === LATER) return LATER;
          const b = quick(n.rights[0], f);
          if (b === LATER) return LATER;
          const op = n.ops[0];
          if (op === 'is') return same(a, b);
          if (op === 'is not') return !same(a, b);
          if (typeof a === 'bigint' && typeof b === 'bigint' && op !== 'in' && op !== 'not in') return op === '==' ? a === b : op === '!=' ? a !== b : ordered(op, a, b);
          return LATER;
        }
        case 'Unary': { if (n.op !== 'not') return LATER; const v = quick(n.value, f); return typeof v === 'boolean' ? !v : LATER; }
        case 'Attr': {
          const v = quick(n.value, f);
          if (!(v instanceof PyObj) || !v.dict.has(n.name) || inClass(v.cls, n.name) instanceof PyProperty) return LATER;
          return v.dict.get(n.name);
        }
        case 'Sub': {
          const box = quick(n.value, f);
          if (!(box instanceof PyList || box instanceof PyTuple)) return LATER;
          const at = quick(n.index, f);
          return typeof at === 'bigint' && at >= 0n && at < box.items.length ? box.items[num(at)] : LATER;
        }
        default: return LATER;
      }
    }
    function E(n, f) {
      const v = quick(n, f);
      return v === LATER ? evaluate(n, f) : v;
    }
    function* spread(items, f) {
      const out = [];
      for (const item of items) { if (item.t === 'Star') out.push(...(yield toArray(yield E(item.value, f), `Value after * must be an iterable, not ${typeName(yield E(item.value, f))}`))); else out.push(yield E(item, f)); }
      return out;
    }
    function* evaluate(n, f) {
      switch (n.t) {
        case 'Bin': { const a = yield E(n.left, f); const b = yield E(n.right, f); return yield binary(n.op, a, b); }
        case 'Unary': { const v = yield E(n.value, f); return n.op === 'not' ? !(yield truth(v)) : yield negate(n.op, v); }
        case 'Bool': {
          let v;
          for (let i = 0; i < n.values.length; i++) {
            v = yield E(n.values[i], f);
            if (i < n.values.length - 1 && (yield truth(v)) === (n.op === 'or')) return v;
          }
          return v;
        }
        case 'Compare': {
          let left = yield E(n.left, f);
          let result = true;
          for (let i = 0; i < n.ops.length; i++) {
            const right = yield E(n.rights[i], f);
            switch (n.ops[i]) {
              case '==': result = yield equal(left, right); break;
              case '!=': { const own = special(left, '__ne__'); result = own ? yield call(own, [right]) : !(yield equal(left, right)); break; }
              case 'is': result = same(left, right); break;
              case 'is not': result = !same(left, right); break;
              case 'in': result = yield contains(right, left); break;
              case 'not in': result = !(yield contains(right, left)); break;
              default: result = yield compare(n.ops[i], left, right);
            }
            if (i < n.ops.length - 1 && !(yield truth(result))) return result;
            left = right;
          }
          return result;
        }
        case 'IfExp': return (yield truth(yield E(n.test, f))) ? yield E(n.body, f) : yield E(n.orelse, f);
        case 'Call': {
          if (n.func.t === 'Name' && n.func.name === 'super' && !n.args.length) return superOf(f);
          const fn = yield E(n.func, f);
          const args = yield spread(n.args, f);
          const kw = [];
          for (const k of n.kw) {
            const value = yield E(k.value, f);
            if (k.name) { kw.push([k.name, value]); continue; }
            if (!(value instanceof PyDict)) throw raise('TypeError', `argument after ** must be a mapping, not ${typeName(value)}`);
            for (const e of value.map.values()) { if (typeof e.key !== 'string') throw raise('TypeError', 'keywords must be strings'); kw.push([e.key, e.value]); }
          }
          return yield call(fn, args, kw);
        }
        case 'Attr': return yield getAttr(yield E(n.value, f), n.name);
        case 'Sub': { const box = yield E(n.value, f); return yield getItem(box, yield E(n.index, f)); }
        case 'Slice': { const parts = []; for (const part of n.parts) parts.push(part ? yield E(part, f) : null); return new PySlice(...parts); }
        case 'List': return new PyList(yield spread(n.items, f));
        case 'Tuple': return new PyTuple(yield spread(n.items, f));
        case 'Set': { const out = new PySet(); for (const v of yield spread(n.items, f)) yield addItem(out, v); return out; }
        case 'Dict': {
          const out = new PyDict();
          for (const pair of n.pairs) {
            if (!pair.key) { const other = yield E(pair.value, f); if (!(other instanceof PyDict)) throw raise('TypeError', `'${typeName(other)}' object is not a mapping`); other.map.forEach((e, key) => out.map.set(key, { key: e.key, value: e.value })); continue; }
            const key = yield E(pair.key, f);
            yield setItem(out, key, yield E(pair.value, f));
          }
          return out;
        }
        case 'FStr': {
          let text = '';
          for (const part of n.parts) {
            if (typeof part === 'string') { text += part; continue; }
            let v = yield E(part.value, f);
            if (part.conv === 'r' || part.conv === 'a') v = yield repr(v);
            else if (part.conv === 's') v = yield str(v);
            const spec = part.spec ? yield evaluate({ t: 'FStr', parts: part.spec }, f) : '';
            text += yield format(v, spec);
          }
          return text;
        }
        case 'Lambda': return yield makeFunction(n, f);
        case 'Walrus': { const v = yield E(n.value, f); let g = f; while (g.kind === 'comp') g = g.outer; home(n.name, g).vars.set(n.name, v); return v; }
        case 'Comp': return yield comprehension(n, f);
        case 'Yield': { const v = n.value ? yield E(n.value, f) : null; return yield new Out(v); }
        case 'YieldFrom': {
          const source = yield E(n.value, f);
          const it = yield iterate(source);
          for (;;) { const v = yield it.pull(); if (v === DONE) return source instanceof PyGen && source.result !== undefined ? source.result : null; yield new Out(v); }
        }
        case 'Star': throw new PySyntax("can't use starred expression here", n.line);
        default: throw new Error(`No rule for ${n.t}`);
      }
    }
    function superOf(f) {
      let g = f;
      while (g && !(g.kind === 'function' && g.fn && g.fn.owner)) g = g.outer;
      if (!g || !g.args.length) throw raise('RuntimeError', 'super(): no arguments');
      const self = g.args[0];
      const { mro } = self instanceof PyClass ? self : self.cls;
      return new SuperRef(self, mro.slice(mro.indexOf(g.fn.owner) + 1));
    }
    function* comprehension(n, f) {
      const inner = new Frame('<comprehension>', { outer: f, locals: n.names, kind: 'comp' });
      inner.line = f.line;
      const first = yield iterate(yield E(n.gens[0].iter, f));
      const emit = function* (give, level) {
        const g = n.gens[level];
        const it = level ? yield iterate(yield E(g.iter, inner)) : first;
        for (;;) {
          const v = yield it.pull();
          if (v === DONE) return;
          yield assign(g.target, v, inner);
          let keep = true;
          for (const test of g.ifs) if (!(yield truth(yield E(test, inner)))) { keep = false; break; }
          if (!keep) continue;
          if (level < n.gens.length - 1) yield emit(give, level + 1);
          else yield give();
        }
      };
      if (n.kind === 'gen') return new PyGen('<genexpr>', Object.assign(inner, { hidden: true }), [emit(function* () { yield new Out(yield E(n.value, inner)); }, 0)]);
      if (n.kind === 'dict') { const out = new PyDict(); yield emit(function* () { const key = yield E(n.key, inner); yield setItem(out, key, yield E(n.value, inner)); }, 0); return out; }
      if (n.kind === 'set') { const out = new PySet(); yield emit(function* () { yield addItem(out, yield E(n.value, inner)); }, 0); return out; }
      const out = [];
      yield emit(function* () { out.push(yield E(n.value, inner)); }, 0);
      return new PyList(out);
    }
    function* makeFunction(n, f) {
      const defaults = [];
      const kwDefaults = [];
      for (const d of n.params.defaults) if (d) defaults.push(yield E(d, f));
      for (const d of n.params.kwDefaults) kwDefaults.push(d ? yield E(d, f) : undefined);
      let outer = f;
      while (outer.kind === 'class') outer = outer.outer;
      return new PyFunc(n, outer === globalsFrame ? null : outer, defaults, kwDefaults);
    }

    /* ---------- Statements. A statement returns a signal for return, break, and continue. ---------- */
    function* block(list, f) {
      for (const n of list) {
        f.line = n.line;
        if (tracing && n.t !== 'Try' && n.t !== 'Global' && n.t !== 'Nonlocal' && !(n.t === 'Expr' && n.value.t === 'Const')) hook('line', f);
        const now = perform(n, f);
        const signal = isGen(now) ? yield now : now;
        if (signal) return signal;
      }
      return undefined;
    }
    /* The common short statements run at once. */
    function perform(n, f) {
      switch (n.t) {
        case 'Assign': {
          if (n.targets.length > 1 || n.targets[0].t !== 'Name') break;
          const v = quick(n.value, f);
          if (v === LATER) break;
          home(n.targets[0].name, f).vars.set(n.targets[0].name, v);
          return undefined;
        }
        case 'Return': {
          if (!n.value) return { signal: 'return', value: null };
          const value = quick(n.value, f);
          return value === LATER ? execute(n, f) : { signal: 'return', value };
        }
        case 'If': {
          const v = quick(n.test, f);
          if (typeof v !== 'boolean') break;
          return v ? block(n.body, f) : n.orelse.length ? block(n.orelse, f) : undefined;
        }
        case 'Pass': return undefined;
        case 'Break': return BREAK;
        case 'Continue': return CONTINUE;
        default: break;
      }
      return execute(n, f);
    }
    function* execute(n, f) {
      switch (n.t) {
        case 'Expr': yield E(n.value, f); return undefined;
        case 'Assign': { const v = yield E(n.value, f); for (const target of n.targets) yield assign(target, v, f); return undefined; }
        case 'Aug': {
          const { target } = n;
          if (target.t === 'Name') { const g = home(target.name, f); const old = g === f ? lookup(target.name, f) : lookup(target.name, g); g.vars.set(target.name, yield inPlace(n.op, old, yield E(n.value, f))); return undefined; }
          const box = yield E(target.value, f);
          if (target.t === 'Attr') { const old = yield getAttr(box, target.name); yield setAttr(box, target.name, yield inPlace(n.op, old, yield E(n.value, f))); return undefined; }
          const key = yield E(target.index, f);
          const old = yield getItem(box, key);
          yield setItem(box, key, yield inPlace(n.op, old, yield E(n.value, f)));
          return undefined;
        }
        case 'If': return yield block((yield truth(yield E(n.test, f))) ? n.body : n.orelse, f);
        case 'While': {
          for (;;) {
            if (!(yield truth(yield E(n.test, f)))) return yield block(n.orelse, f);
            const signal = yield block(n.body, f);
            if (signal === BREAK) return undefined;
            if (signal && signal !== CONTINUE) return signal;
            f.line = n.line;
            if (tracing) hook('line', f);
          }
        }
        case 'For': {
          const it = yield iterate(yield E(n.iter, f));
          for (let first = true; ; first = false) {
            if (!first) { f.line = n.line; if (tracing) hook('line', f); }
            const v = yield it.pull();
            if (v === DONE) return yield block(n.orelse, f);
            yield assign(n.target, v, f);
            const signal = yield block(n.body, f);
            if (signal === BREAK) return undefined;
            if (signal && signal !== CONTINUE) return signal;
          }
        }
        case 'Def': {
          let fn = yield makeFunction(n, f);
          for (const d of n.decorators.slice().reverse()) fn = yield call(yield E(d, f), [fn]);
          home(n.name, f).vars.set(n.name, fn);
          return undefined;
        }
        case 'Class': yield defineClass(n, f); return undefined;
        case 'Return': return { signal: 'return', value: n.value ? yield E(n.value, f) : null };
        case 'Break': return BREAK;
        case 'Continue': return CONTINUE;
        case 'Pass': case 'Global': case 'Nonlocal': return undefined;
        case 'Del':
          for (const target of n.targets) {
            if (target.t === 'Name') { lookup(target.name, f); home(target.name, f).vars.delete(target.name); } else if (target.t === 'Sub') { const box = yield E(target.value, f); yield delItem(box, yield E(target.index, f)); } else {
              const box = yield E(target.value, f);
              if (!(box instanceof PyObj && box.dict.delete(target.name))) throw raise('AttributeError', `'${typeName(box)}' object has no attribute '${target.name}'`);
            }
          }
          return undefined;
        case 'Assert': if (!(yield truth(yield E(n.test, f)))) throw n.message ? raise('AssertionError', yield E(n.message, f)) : raise('AssertionError'); return undefined;
        case 'Raise': {
          if (!n.value) { if (handling) throw handling; throw raise('RuntimeError', 'No active exception to reraise'); }
          let v = yield E(n.value, f);
          if (n.cause) yield E(n.cause, f);
          if (isException(v)) v = yield call(v, []);
          if (!(v instanceof PyObj && isException(v.cls))) throw raise('TypeError', 'exceptions must derive from BaseException');
          throw throwValue(v);
        }
        case 'Try': return yield attempt(n, f);
        case 'With': return yield withBlock(n, 0, f);
        case 'Import':
          for (const { name, as } of n.names) home(as, f).vars.set(as, loadModule(name));
          return undefined;
        case 'From': {
          const module = loadModule(n.module);
          for (const { name, as } of n.names) {
            if (!module.dict.has(name)) throw raise('ImportError', `cannot import name '${name}' from '${n.module}'`);
            home(as, f).vars.set(as, module.dict.get(name));
          }
          return undefined;
        }
        default: throw new Error(`No rule for ${n.t}`);
      }
    }
    function* matches(e, type, f) {
      const wanted = yield E(type, f);
      const list = wanted instanceof PyTuple ? wanted.items : [wanted];
      if (!list.every(isException)) throw raise('TypeError', 'catching classes that do not inherit from BaseException is not allowed');
      return list.some(cls => e.value.cls.mro.includes(cls));
    }
    function* attempt(n, f) {
      let signal;
      let failure = null;
      try {
        signal = yield block(n.body, f);
        if (!signal) signal = yield block(n.orelse, f);
      } catch (e) {
        if (!(e instanceof PyErr)) throw e;
        failure = e;
      }
      if (failure && n.handlers.length) {
        const caught = failure;
        const saved = handling;
        try {
          for (const h of n.handlers) {
            f.line = h.line;
            if (h.type && !(yield matches(caught, h.type, f))) continue;
            if (tracing) hook('line', f);
            failure = null;
            handling = caught;
            if (h.name) f.vars.set(h.name, caught.value);
            signal = yield block(h.body, f);
            if (h.name) f.vars.delete(h.name);
            break;
          }
        } catch (e) {
          if (!(e instanceof PyErr)) throw e;
          failure = e;
        }
        handling = saved;
      }
      if (n.final) { const last = yield block(n.final, f); if (last) return last; }
      if (failure) throw failure;
      return signal;
    }
    function* withBlock(n, at, f) {
      if (at === n.items.length) return yield block(n.body, f);
      const manager = yield E(n.items[at].value, f);
      const enter = special(manager, '__enter__');
      const exit = special(manager, '__exit__');
      if (!enter || !exit) throw raise('TypeError', `'${typeName(manager)}' object does not support the context manager protocol${enter && !exit ? ' (missed __exit__ method)' : ''}`);
      const v = yield call(enter, []);
      let signal;
      try {
        if (n.items[at].target) yield assign(n.items[at].target, v, f);
        signal = yield withBlock(n, at + 1, f);
      } catch (e) {
        if (!(e instanceof PyErr)) throw e;
        if (yield truth(yield call(exit, [e.value.cls, e.value, null]))) return undefined;
        throw e;
      }
      yield call(exit, [null, null, null]);
      return signal;
    }
    function* defineClass(n, f) {
      const bases = yield spread(n.bases, f);
      bases.forEach(base => {
        if (!(base instanceof PyClass)) throw raise('TypeError', `cannot inherit from ${typeName(base)}`);
        if (base.builtin && base !== objectClass && !isException(base)) throw new Unsupported(`This small Python cannot inherit from ${base.name}. Keep a ${base.name} inside the object instead.`, n.line);
      });
      const inner = new Frame(n.name, { outer: f, kind: 'class' });
      yield block(n.body, inner);
      const cls = new PyClass(n.name, bases.length ? bases : [objectClass], inner.vars);
      cls.mro = linearize(cls);
      const own = fn => { if (fn instanceof PyFunc && !fn.owner) fn.owner = cls; };
      inner.vars.forEach(v => { own(v); if (v instanceof PyStatic) own(v.fn); if (v instanceof PyProperty) { own(v.get); own(v.set); } });
      let result = cls;
      for (const d of n.decorators.slice().reverse()) result = yield call(yield E(d, f), [result]);
      home(n.name, f).vars.set(n.name, result);
    }

    /* ============================================================
       PART 5. Built-in functions, methods, and modules
       ============================================================ */
    const BUILTINS = new Map();
    const take = (name, args, least, most = least) => {
      if (args.length >= least && args.length <= most) return;
      if (least === most) throw raise('TypeError', `${name}() takes ${least === 0 ? 'no arguments' : least === 1 ? 'exactly one argument' : `exactly ${least} arguments`} (${args.length} given)`);
      throw raise('TypeError', args.length < least ? `${name} expected at least ${plural(least, 'argument')}, got ${args.length}` : `${name} expected at most ${plural(most, 'argument')}, got ${args.length}`);
    };
    const option = (kw, name, fallback) => { const found = kw.find(([key]) => key === name); return found ? found[1] : fallback; };
    const only = (kw, name, allowed) => kw.forEach(([key]) => { if (!allowed.includes(key)) throw raise('TypeError', `${name}() got an unexpected keyword argument '${key}'`); });
    const def = (name, fn) => BUILTINS.set(name, builtin(name, fn));
    const wantInt = v => { if (!isInt(v)) throw raise('TypeError', `'${typeName(v)}' object cannot be interpreted as an integer`); return big(v); };

    def('print', function* (args, kw) {
      only(kw, 'print', ['sep', 'end', 'flush', 'file']);
      const parts = [];
      for (const v of args) parts.push(yield str(v));
      const sep = option(kw, 'sep', null);
      const end = option(kw, 'end', null);
      output += parts.join(sep === null ? ' ' : sep) + (end === null ? '\n' : end);
      if (output.length > limits.output) { output = `${output.slice(0, limits.output)}\n`; throw new Halt('output', ''); }
      return null;
    });
    def('len', args => { take('len', args, 1); return lengthOf(args[0]); });
    def('repr', args => { take('repr', args, 1); return repr(args[0]); });
    def('id', args => { take('id', args, 1); return BigInt(0x7f00a0 + idOf(args[0]) * 64); });
    def('input', () => { throw new Unsupported('input() needs a keyboard dialog, which this page does not have. Assign the value in the code instead.', frames[frames.length - 1].line); });
    ['open', 'eval', 'exec', 'compile'].forEach(name => def(name, () => { throw new Unsupported(`${name}() is not part of this small Python. Run the program in full Python for that.`, frames[frames.length - 1].line); }));
    def('hash', function* (args) {
      const key = yield keyOf(args[0], 'hash');
      if (typeof key !== 'string') return key.hash;
      if (isInt(args[0])) { const M = (1n << 61n) - 1n; const v = big(args[0]); const h = v < 0n ? -(-v % M) : v % M; return h === -1n ? -2n : h; }
      if (key[0] === 'n') return BigInt(key.slice(1));
      let h = 0xcbf29ce484222325n;
      for (const c of key) h = ((h ^ BigInt(c.codePointAt(0))) * 0x100000001b3n) & ((1n << 61n) - 1n);
      return h;
    });
    def('callable', args => args[0] instanceof PyFunc || args[0] instanceof PyBuiltin || args[0] instanceof PyClass || args[0] instanceof PyMethod || !!special(args[0], '__call__'));
    def('abs', function* (args) {
      take('abs', args, 1);
      const v = args[0];
      if (isNum(v)) return typeof v === 'number' ? Math.abs(v) : abs(big(v));
      const own = special(v, '__abs__');
      if (own) return yield call(own, []);
      throw raise('TypeError', `bad operand type for abs(): '${typeName(v)}'`);
    });
    def('round', function* (args, kw) {
      const v = args[0];
      const n = args.length > 1 ? args[1] : option(kw, 'ndigits', null);
      if (isInt(v)) { if (n === null || big(n) >= 0n) return big(v); const p = 10n ** -big(n); return divideEven(big(v), p) * p; }
      if (typeof v !== 'number') { const own = special(v, '__round__'); if (own) return yield call(own, n === null ? [] : [n]); throw raise('TypeError', `type ${typeName(v)} doesn't define __round__ method`); }
      if (n === null) {
        if (Number.isNaN(v)) throw raise('ValueError', 'cannot convert float NaN to integer');
        if (!Number.isFinite(v)) throw raise('OverflowError', 'cannot convert float infinity to integer');
        return divideEven(...exactRatio(v));
      }
      if (!Number.isFinite(v)) return v;
      const d = num(wantInt(n));
      if (d >= 0) return d > 300 ? v : Number(fixed(v, d));
      const p = 10n ** BigInt(-d);
      const [top, bottom] = exactRatio(v);
      return num(divideEven(top, bottom * p) * p);
    });
    def('divmod', function* (args) { take('divmod', args, 2); return new PyTuple([yield binary('//', args[0], args[1]), yield binary('%', args[0], args[1])]); });
    def('pow', function* (args) {
      take('pow', args, 2, 3);
      if (args.length === 2 || args[2] === null) return yield binary('**', args[0], args[1]);
      let [base, exp, mod] = args.map(wantInt);
      if (mod === 0n) throw raise('ValueError', 'pow() 3rd argument cannot be 0');
      if (exp < 0n) throw new Unsupported('pow() with a negative exponent and a modulus is not part of this small Python.', frames[frames.length - 1].line);
      let out = 1n;
      base = floorMod(base, mod);
      while (exp > 0n) { if (exp & 1n) out = out * base % mod; base = base * base % mod; exp >>= 1n; }
      return floorMod(out, mod);
    });
    const extreme = (name, op) => function* (args, kw) {
      only(kw, name, ['key', 'default']);
      if (!args.length) throw raise('TypeError', `${name} expected at least 1 argument, got 0`);
      const list = args.length === 1 ? yield toArray(args[0]) : args;
      const key = option(kw, 'key', null);
      if (!list.length) { const fallback = option(kw, 'default'); if (fallback !== undefined) return fallback; throw raise('ValueError', `${name}() iterable argument is empty`); }
      let best = list[0];
      let rank = key ? yield call(key, [best]) : best;
      for (let i = 1; i < list.length; i++) { const r = key ? yield call(key, [list[i]]) : list[i]; if (yield truth(yield compare(op, r, rank))) { best = list[i]; rank = r; } }
      return best;
    };
    def('max', extreme('max', '>'));
    def('min', extreme('min', '<'));
    def('sum', function* (args, kw) {
      let total = args.length > 1 ? args[1] : option(kw, 'start', 0n);
      if (typeof total === 'string') throw raise('TypeError', "sum() can't sum strings [use ''.join(seq) instead]");
      const list = yield toArray(args[0]);
      /* CPython adds floats with a running correction, which gives a more accurate last digit. */
      let fix = 0;
      let float = false;
      for (const v of list) {
        if (isNum(total) && isNum(v) && (float || typeof total === 'number' || typeof v === 'number')) {
          float = true;
          const a = num(big(total));
          const b = num(big(v));
          const t = a + b;
          fix += Math.abs(a) >= Math.abs(b) ? (a - t) + b : (b - t) + a;
          total = t;
        } else total = yield binary('+', total, v);
      }
      return float && Number.isFinite(fix) && typeof total === 'number' ? total + fix : total;
    });
    function* sortList(list, kw, name) {
      only(kw, name, ['key', 'reverse']);
      const key = option(kw, 'key', null);
      const reverse = yield truth(option(kw, 'reverse', false));
      let items = [];
      for (const v of list) items.push({ v, k: key ? yield call(key, [v]) : v });
      if (reverse) items.reverse();
      const plainOrder = items.every(i => isNum(i.k) && !Number.isNaN(i.k)) || items.every(i => typeof i.k === 'string');
      if (plainOrder) items.sort((a, b) => (a.k < b.k ? -1 : b.k < a.k ? 1 : 0));
      else {
        for (let size = 1; size < items.length; size *= 2) {
          const out = [];
          for (let from = 0; from < items.length; from += 2 * size) {
            let i = from;
            let j = Math.min(from + size, items.length);
            const [mid, end] = [j, Math.min(from + 2 * size, items.length)];
            while (i < mid && j < end) out.push((yield truth(yield compare('<', items[j].k, items[i].k))) ? items[j++] : items[i++]);
            while (i < mid) out.push(items[i++]);
            while (j < end) out.push(items[j++]);
          }
          items = out;
        }
      }
      if (reverse) items.reverse();
      return items.map(i => i.v);
    }
    def('sorted', function* (args, kw) { take('sorted', args, 1); return new PyList(yield sortList(yield toArray(args[0]), kw, 'sort')); });
    def('any', function* (args) { const it = yield iterate(args[0]); for (;;) { const v = yield it.pull(); if (v === DONE) return false; if (yield truth(v)) return true; } });
    def('all', function* (args) { const it = yield iterate(args[0]); for (;;) { const v = yield it.pull(); if (v === DONE) return true; if (!(yield truth(v))) return false; } });
    def('ord', args => { if (typeof args[0] !== 'string') throw raise('TypeError', `ord() expected string of length 1, but ${typeName(args[0])} found`); if (strLen(args[0]) !== 1) throw raise('TypeError', `ord() expected a character, but string of length ${strLen(args[0])} found`); return BigInt(args[0].codePointAt(0)); });
    def('chr', args => String.fromCodePoint(num(wantInt(args[0]))));
    [['bin', 2, '0b'], ['oct', 8, '0o'], ['hex', 16, '0x']].forEach(([name, base, mark]) => def(name, args => { const v = wantInt(args[0]); return `${v < 0n ? '-' : ''}${mark}${abs(v).toString(base)}`; }));
    def('format', args => format(args[0], args.length > 1 ? args[1] : ''));
    def('iter', function* (args) {
      take('iter', args, 1, 2);
      if (args.length === 2) return new PyIter(iterType('callable_iterator'), function* () { const v = yield call(args[0], []); return (yield equal(v, args[1])) ? DONE : v; });
      if (args[0] instanceof PyGen) return args[0];
      const it = yield iterate(args[0]);
      return it.obj || it;
    });
    def('next', function* (args) {
      take('next', args, 1, 2);
      const v = args[0];
      let got;
      if (v instanceof PyGen) got = resume(v, null);
      else if (v instanceof PyIter) got = yield v.pull();
      else {
        const own = special(v, '__next__');
        if (!own) throw raise('TypeError', `'${typeName(v)}' object is not an iterator`);
        if (args.length === 1) return yield call(own, []);
        try { return yield call(own, []); } catch (e) { if (isError(e, 'StopIteration')) return args[1]; throw e; }
      }
      if (got !== DONE) return got;
      if (args.length > 1) return args[1];
      if (v instanceof PyGen && v.result !== undefined && v.result !== null) { const { result } = v; v.result = null; throw raise('StopIteration', result); }
      throw raise('StopIteration');
    });
    def('isinstance', function* (args) {
      take('isinstance', args, 2);
      const list = args[1] instanceof PyTuple ? args[1].items : [args[1]];
      if (!list.every(c => c instanceof PyClass)) throw raise('TypeError', 'isinstance() arg 2 must be a type, a tuple of types, or a union');
      return list.some(c => typeOf(args[0]).mro.includes(c));
    });
    def('issubclass', args => (args[1] instanceof PyTuple ? args[1].items : [args[1]]).some(c => args[0].mro.includes(c)));
    def('getattr', args => { take('getattr', args, 2, 3); return getAttr(args[0], args[1], args[2]); });
    def('setattr', function* (args) { take('setattr', args, 3); yield setAttr(args[0], args[1], args[2]); return null; });
    def('hasattr', function* (args) { take('hasattr', args, 2); try { yield getAttr(args[0], args[1]); return true; } catch (e) { if (isError(e, 'AttributeError')) return false; throw e; } });
    def('vars', args => getAttr(args[0], '__dict__'));
    def('globals', () => { const d = new PyDict(); globalsFrame.vars.forEach((v, k) => put(d, k, v)); return d; });
    def('locals', () => { const d = new PyDict(); frames[frames.length - 1].vars.forEach((v, k) => put(d, k, v)); return d; });
    BUILTINS.set('NotImplemented', NotImplemented);
    Object.keys(classes).forEach(name => { if (['object', 'type', 'int', 'float', 'str', 'bool', 'list', 'tuple', 'dict', 'set', 'frozenset', 'range', 'slice', 'property', 'staticmethod', 'classmethod'].includes(name) || isException(classes[name])) BUILTINS.set(name, classes[name]); });

    /* ---------- Constructors of the built-in types ---------- */
    const make = (name, fn) => { classes[name].make = fn; };
    make('type', function* (args) { take('type', args, 1); return typeOf(args[0]); });
    make('bool', args => { take('bool', args, 0, 1); return args.length ? truth(args[0]) : false; });
    make('int', function* (args, kw) {
      take('int', args, 0, 2);
      if (!args.length) return 0n;
      const v = args[0];
      const base = args.length > 1 ? args[1] : option(kw, 'base', null);
      if (typeof v === 'string') {
        const b = base === null ? 10 : num(base);
        const text = v.trim().replace(/(?<=\d)_(?=\d)/g, '').toLowerCase();
        const m = /^([+-]?)(?:0([xbo]))?([0-9a-z]+)$/.exec(text);
        const mark = m && m[2];
        const digits = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, b);
        const plainText = m && (mark && { x: 16, b: 2, o: 8 }[mark] === b ? m[3] : `${mark ? `0${mark}` : ''}${m[3]}`);
        if (!m || [...plainText].some(c => !digits.includes(c))) throw raise('ValueError', `invalid literal for int() with base ${b}: ${quoteStr(v)}`);
        let out = 0n;
        if (b === 10) out = BigInt(plainText); else for (const c of plainText) out = out * BigInt(b) + BigInt(digits.indexOf(c));
        return m[1] === '-' ? -out : out;
      }
      if (isInt(v)) return big(v);
      if (typeof v === 'number') {
        if (Number.isNaN(v)) throw raise('ValueError', 'cannot convert float NaN to integer');
        if (!Number.isFinite(v)) throw raise('OverflowError', 'cannot convert float infinity to integer');
        return BigInt(Math.trunc(v));
      }
      const own = special(v, '__int__');
      if (own) return yield call(own, []);
      throw raise('TypeError', `int() argument must be a string, a bytes-like object or a real number, not '${typeName(v)}'`);
    });
    make('float', function* (args) {
      take('float', args, 0, 1);
      if (!args.length) return 0;
      const v = args[0];
      if (typeof v === 'string') {
        const text = v.trim().replace(/(?<=\d)_(?=\d)/g, '').toLowerCase();
        if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/.test(text)) return Number(text);
        const word = /^([+-]?)(inf|infinity|nan)$/.exec(text);
        if (word) return word[2] === 'nan' ? NaN : word[1] === '-' ? -Infinity : Infinity;
        throw raise('ValueError', `could not convert string to float: ${quoteStr(v)}`);
      }
      if (isNum(v)) { const x = num(big(v)); if (isInt(v) && !Number.isFinite(x)) throw raise('OverflowError', 'int too large to convert to float'); return x; }
      const own = special(v, '__float__');
      if (own) return yield call(own, []);
      throw raise('TypeError', `float() argument must be a string or a real number, not '${typeName(v)}'`);
    });
    make('str', function* (args) { return args.length ? yield str(args[0]) : ''; });
    make('list', function* (args) { take('list', args, 0, 1); return new PyList(args.length ? yield toArray(args[0]) : []); });
    make('tuple', function* (args) { take('tuple', args, 0, 1); return args[0] instanceof PyTuple ? args[0] : new PyTuple(args.length ? yield toArray(args[0]) : []); });
    const makeSet = frozen => function* (args) { take(frozen ? 'frozenset' : 'set', args, 0, 1); const out = new PySet(frozen); if (args.length) for (const v of yield toArray(args[0])) yield addItem(out, v); return out; };
    make('set', makeSet(false));
    make('frozenset', makeSet(true));
    function* fillDict(dict, args, kw) {
      if (args.length) {
        const from = args[0];
        if (from instanceof PyDict) from.map.forEach((e, key) => { const old = dict.map.get(key); if (old) old.value = e.value; else dict.map.set(key, { key: e.key, value: e.value }); });
        else {
          let i = 0;
          for (const pair of yield toArray(from)) {
            const list = yield toArray(pair, `cannot convert dictionary update sequence element #${i} to a sequence`);
            if (list.length !== 2) throw raise('ValueError', `dictionary update sequence element #${i} has length ${list.length}; 2 is required`);
            yield setItem(dict, list[0], list[1]);
            i++;
          }
        }
      }
      kw.forEach(([key, value]) => { const old = dict.map.get(`s${key}`); if (old) old.value = value; else put(dict, key, value); });
      return dict;
    }
    make('dict', (args, kw) => { take('dict', args, 0, 1); return fillDict(new PyDict(), args, kw); });
    make('range', args => {
      take('range', args, 1, 3);
      const [a, b, c] = args.map(wantInt);
      if (c === 0n) throw raise('ValueError', 'range() arg 3 must not be zero');
      return args.length === 1 ? new PyRange(0n, a, 1n) : new PyRange(a, b, c === undefined ? 1n : c);
    });
    make('slice', args => (args.length === 1 ? new PySlice(null, args[0], null) : new PySlice(args[0], args[1], args.length > 2 ? args[2] : null)));
    make('property', args => new PyProperty(args[0] || null, args[1] || null));
    make('staticmethod', args => new PyStatic(args[0], false));
    make('classmethod', args => new PyStatic(args[0], true));
    const iterClass = (name, build) => { const cls = iterType(name); cls.make = build; BUILTINS.set(name, cls); };
    iterClass('enumerate', function* (args, kw) { const it = yield iterate(args[0]); let i = big(args.length > 1 ? args[1] : option(kw, 'start', 0n)); return new PyIter(classes.enumerate, function* () { const v = yield it.pull(); return v === DONE ? DONE : new PyTuple([i++, v]); }); });
    iterClass('zip', function* (args, kw) {
      const list = [];
      const strict = option(kw, 'strict', false) === true;
      for (const v of args) list.push(yield iterate(v));
      return new PyIter(classes.zip, function* () {
        const out = [];
        for (let i = 0; i < list.length; i++) {
          const v = yield list[i].pull();
          if (v === DONE) {
            if (strict && i) throw raise('ValueError', `zip() argument ${i + 1} is shorter than argument${i === 1 ? ' 1' : `s 1-${i}`}`);
            if (strict) for (let j = 1; j < list.length; j++) if ((yield list[j].pull()) !== DONE) throw raise('ValueError', `zip() argument ${j + 1} is longer than argument${j === 1 ? ' 1' : `s 1-${j}`}`);
            return DONE;
          }
          out.push(v);
        }
        return out.length ? new PyTuple(out) : DONE;
      });
    });
    iterClass('map', function* (args) {
      const list = [];
      for (const v of args.slice(1)) list.push(yield iterate(v));
      return new PyIter(classes.map, function* () { const out = []; for (const it of list) { const v = yield it.pull(); if (v === DONE) return DONE; out.push(v); } return yield call(args[0], out); });
    });
    iterClass('filter', function* (args) {
      const it = yield iterate(args[1]);
      return new PyIter(classes.filter, function* () { for (;;) { const v = yield it.pull(); if (v === DONE) return DONE; if (yield truth(args[0] === null ? v : yield call(args[0], [v]))) return v; } });
    });
    iterClass('reversed', function* (args) {
      const v = args[0];
      const own = special(v, '__reversed__');
      if (own) return yield call(own, []);
      if (v instanceof PyDict) return listIter([...v.map.values()].map(e => e.key).reverse(), 'dict_reversekeyiterator');
      if (!(v instanceof PyList || v instanceof PyTuple || v instanceof PyRange || typeof v === 'string' || (special(v, '__len__') && special(v, '__getitem__')))) throw raise('TypeError', `'${typeName(v)}' object is not reversible`);
      return listIter((yield toArray(v)).reverse(), 'reversed');
    });

    /* ---------- Methods of the built-in types: (self, args, keywords) ---------- */
    const wantStr = (v, name) => { if (typeof v !== 'string') throw raise('TypeError', `${name}() argument 1 must be str, not ${typeName(v)}`); return v; };
    const stripper = (left, right) => (s, [set]) => {
      const drop = set === undefined || set === null ? c => /\s/.test(c) : c => set.includes(c);
      let a = 0;
      let b = s.length;
      if (left) while (a < b && drop(s[a])) a++;
      if (right) while (b > a && drop(s[b - 1])) b--;
      return s.slice(a, b);
    };
    const span = (s, from, to) => { const [a, b] = sliceRange(new PySlice(from === undefined ? null : from, to === undefined ? null : to, null), s.length); return [a, Math.max(a, b)]; };
    const affix = method => (s, [what, from]) => { const text = from === undefined ? s : s.slice(num(from)); return what instanceof PyTuple ? what.items.some(w => text[method](w)) : text[method](wantStr(what, method === 'startsWith' ? 'startswith' : 'endswith')); };
    const finder = last => (s, [what, from, to]) => { const [a, b] = span(s, from, to); const i = last ? s.slice(a, b).lastIndexOf(what) : s.slice(a, b).indexOf(what); return i < 0 ? -1n : BigInt(a + i); };
    const every = test => s => s.length > 0 && test(s);
    const cased = s => s.toLowerCase() !== s.toUpperCase();
    const pad = (s, args, side) => { const room = Math.max(0, num(args[0]) - strLen(s)); const c = args[1] || ' '; const left = side === 'center' ? (room >> 1) + (room & num(args[0]) & 1) : side === 'left' ? room : 0; return c.repeat(left) + s + c.repeat(room - left); };
    const view = kind => d => new PyView(d, kind);
    const copyDict = d => { const out = new PyDict(); d.map.forEach((e, key) => out.map.set(key, { key: e.key, value: e.value })); return out; };
    const setMethod = op => function* (s, args) { let out = s; for (const other of args) out = yield binary(op, out, yield makeSet(false)([other])); return out === s ? yield makeSet(s.frozen)([s]) : out; };
    const setTest = op => function* (s, args) { return yield compare(op, s, yield makeSet(false)([args[0]])); };
    const METHODS = {
      str: {
        upper: s => s.toUpperCase(), lower: s => s.toLowerCase(), casefold: s => s.toLowerCase(), swapcase: s => [...s].map(c => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join(''),
        capitalize: s => s.slice(0, 1).toUpperCase() + s.slice(1).toLowerCase(),
        title: s => s.toLowerCase().replace(/\p{L}+/gu, w => w[0].toUpperCase() + w.slice(1)),
        strip: stripper(true, true), lstrip: stripper(true, false), rstrip: stripper(false, true),
        split(s, args, kw) {
          const sep = args.length ? args[0] : option(kw, 'sep', null);
          let most = num(args.length > 1 ? args[1] : option(kw, 'maxsplit', -1n));
          if (sep === null) {
            const out = [];
            let rest = s.replace(/^\s+/, '');
            while (rest) { const m = most === 0 ? null : /\s+/.exec(rest); if (!m) { out.push(most === 0 ? rest.replace(/\s+$/, '') : rest); break; } out.push(rest.slice(0, m.index)); rest = rest.slice(m.index + m[0].length); most--; }
            return new PyList(out);
          }
          if (sep === '') throw raise('ValueError', 'empty separator');
          const all = s.split(wantStr(sep, 'split'));
          return new PyList(most >= 0 && all.length > most + 1 ? all.slice(0, most).concat(all.slice(most).join(sep)) : all);
        },
        splitlines: s => new PyList(s ? s.replace(/\r?\n$/, '').split(/\r?\n/) : []),
        *join(s, args) { const list = yield toArray(args[0], 'can only join an iterable'); list.forEach((v, i) => { if (typeof v !== 'string') throw raise('TypeError', `sequence item ${i}: expected str instance, ${typeName(v)} found`); }); return list.join(s); },
        replace: (s, [a, b, n]) => { if (n === undefined || n < 0n) return s.split(wantStr(a, 'replace')).join(b); const parts = s.split(a); const k = num(n); return parts.slice(0, k + 1).join(b) + (parts.length > k + 1 ? a + parts.slice(k + 1).join(a) : ''); },
        find: finder(false), rfind: finder(true),
        index(s, args) { const i = METHODS.str.find(s, args); if (i < 0n) throw raise('ValueError', 'substring not found'); return i; },
        count: (s, [what, from, to]) => { const [a, b] = span(s, from, to); return BigInt(what === '' ? b - a + 1 : s.slice(a, b).split(what).length - 1); },
        startswith: affix('startsWith'), endswith: affix('endsWith'),
        isdigit: every(s => /^\p{Nd}+$/u.test(s)), isdecimal: every(s => /^\p{Nd}+$/u.test(s)), isnumeric: every(s => /^\p{N}+$/u.test(s)), isalpha: every(s => /^\p{L}+$/u.test(s)), isalnum: every(s => /^[\p{L}\p{N}]+$/u.test(s)), isspace: every(s => /^\s+$/.test(s)),
        isupper: s => cased(s) && s === s.toUpperCase(), islower: s => cased(s) && s === s.toLowerCase(), isidentifier: s => /^[\p{L}_][\p{L}\p{N}_]*$/u.test(s),
        zfill: (s, [w]) => { const sign = /^[+-]/.test(s) ? s[0] : ''; return sign + s.slice(sign.length).padStart(num(w) - sign.length, '0'); },
        ljust: (s, args) => pad(s, args, 'right'), rjust: (s, args) => pad(s, args, 'left'), center: (s, args) => pad(s, args, 'center'),
        partition: (s, [sep]) => { const i = s.indexOf(sep); return new PyTuple(i < 0 ? [s, '', ''] : [s.slice(0, i), sep, s.slice(i + sep.length)]); },
        removeprefix: (s, [x]) => (s.startsWith(x) ? s.slice(x.length) : s), removesuffix: (s, [x]) => (x && s.endsWith(x) ? s.slice(0, -x.length) : s),
        format() { throw new Unsupported('Use an f-string. This small Python does not have str.format.', frames[frames.length - 1].line); }
      },
      int: { bit_length: v => BigInt(big(v) === 0n ? 0 : abs(big(v)).toString(2).length), bit_count: v => BigInt(abs(big(v)).toString(2).replace(/0/g, '').length), is_integer: () => true },
      float: { is_integer: v => Number.isInteger(v), as_integer_ratio: v => new PyTuple(exactRatio(v)) },
      list: {
        append: (l, args) => { take('list.append', args, 1); l.items.push(args[0]); return null; },
        *extend(l, args) { take('list.extend', args, 1); l.items.push(...(yield toArray(args[0]))); return null; },
        insert: (l, args) => { take('insert', args, 2); const n = l.items.length; let i = num(wantInt(args[0])); if (i < 0) i = Math.max(0, i + n); l.items.splice(i, 0, args[1]); return null; },
        *remove(l, args) { for (let i = 0; i < l.items.length; i++) if (yield equal(l.items[i], args[0])) { l.items.splice(i, 1); return null; } throw raise('ValueError', 'list.remove(x): x not in list'); },
        pop: (l, args) => { if (!l.items.length) throw raise('IndexError', 'pop from empty list'); return l.items.splice(position(args.length ? args[0] : -1n, l.items.length, 'list', 'pop index out of range'), 1)[0]; },
        clear: l => { l.items = []; return null; },
        *index(l, args) { for (let i = args.length > 1 ? num(args[1]) : 0; i < l.items.length; i++) if (yield equal(l.items[i], args[0])) return BigInt(i); throw raise('ValueError', l instanceof PyTuple ? 'tuple.index(x): x not in tuple' : `list.index(x): x not in list`); },
        *count(l, args) { let n = 0n; for (const v of l.items) if (yield equal(v, args[0])) n++; return n; },
        *sort(l, args, kw) { if (args.length) throw raise('TypeError', 'sort() takes no positional arguments'); l.items = yield sortList(l.items.slice(), kw, 'sort'); return null; },
        reverse: l => { l.items.reverse(); return null; }, copy: l => new PyList(l.items.slice())
      },
      dict: {
        *get(d, args) { take('get', args, 1, 2); const e = d.map.get(yield slot(d.map, args[0])); return e ? e.value : args.length > 1 ? args[1] : null; },
        keys: view('keys'), values: view('values'), items: view('items'),
        *pop(d, args) { take('pop', args, 1, 2); const at = yield slot(d.map, args[0]); const e = d.map.get(at); if (e) { d.map.delete(at); return e.value; } if (args.length > 1) return args[1]; throw raise('KeyError', args[0]); },
        popitem: d => { if (!d.map.size) throw raise('KeyError', 'popitem(): dictionary is empty'); const [key, e] = [...d.map].pop(); d.map.delete(key); return new PyTuple([e.key, e.value]); },
        *setdefault(d, args) { const at = yield slot(d.map, args[0]); if (!d.map.has(at)) d.map.set(at, { key: args[0], value: args.length > 1 ? args[1] : null }); return d.map.get(at).value; },
        *update(d, args, kw) { yield fillDict(d, args, kw); return null; },
        clear: d => { d.map.clear(); return null; }, copy: copyDict
      },
      set: {
        *add(s, args) { yield addItem(s, args[0]); return null; },
        *remove(s, args) { const at = yield slot(s.map, args[0], 'member'); if (!s.map.delete(at)) throw raise('KeyError', args[0]); return null; },
        *discard(s, args) { s.map.delete(yield slot(s.map, args[0], 'member')); return null; },
        pop: s => { if (!s.map.size) throw raise('KeyError', 'pop from an empty set'); const [key, e] = s.map.entries().next().value; s.map.delete(key); return e.key; },
        clear: s => { s.map.clear(); return null; }, copy: s => makeSet(s.frozen)([s]),
        *update(s, args) { for (const other of args) for (const v of yield toArray(other)) yield addItem(s, v); return null; },
        union: setMethod('|'), intersection: setMethod('&'), difference: setMethod('-'), symmetric_difference: setMethod('^'), issubset: setTest('<='), issuperset: setTest('>='),
        *isdisjoint(s, args) { for (const v of yield toArray(args[0])) if (yield contains(s, v)) return false; return true; }
      },
      generator: {
        send: (g, args) => { if (!g.started && args[0] !== null) throw raise('TypeError', "can't send non-None value to a just-started generator"); const v = resume(g, args[0]); if (v === DONE) throw g.result === null || g.result === undefined ? raise('StopIteration') : raise('StopIteration', g.result); return v; },
        close: g => { if (!g.done && g.started) { try { resume(g, null, raise('GeneratorExit')); } catch (e) { if (!isError(e, 'GeneratorExit')) throw e; } } g.done = true; return null; }
      },
      function: {}, iterator: {}, range: { *index(r, args) { if (yield contains(r, args[0])) return (big(args[0]) - r.start) / r.step; throw raise('ValueError', `${yield repr(args[0])} is not in range`); }, *count(r, args) { return (yield contains(r, args[0])) ? 1n : 0n; } }
    };
    METHODS.tuple = { index: METHODS.list.index, count: METHODS.list.count };
    METHODS.frozenset = Object.fromEntries(['copy', 'union', 'intersection', 'difference', 'symmetric_difference', 'issubset', 'issuperset', 'isdisjoint'].map(name => [name, METHODS.set[name]]));
    /* property.setter returns a new property with both functions. */
    METHODS.property = { setter: (p, args) => new PyProperty(p.get, args[0]) };

    /* ---------- Modules ---------- */
    const wantReal = (v, name) => { if (isNum(v)) return num(big(v)); throw raise('TypeError', `must be real number, not ${typeName(v)}`); };
    const domain = (x, ok, message) => { if (!ok) throw raise('ValueError', message); return x; };
    const real = fn => args => { const x = wantReal(args[0]); const y = fn(x, args[1] === undefined ? undefined : wantReal(args[1])); if (!Number.isFinite(y) && Number.isFinite(x)) throw raise('OverflowError', 'math range error'); return y; };
    const toInt = fn => function* (args) { if (isInt(args[0])) return big(args[0]); const x = wantReal(args[0]); if (!Number.isFinite(x)) throw Number.isNaN(x) ? raise('ValueError', 'cannot convert float NaN to integer') : raise('OverflowError', 'cannot convert float infinity to integer'); return BigInt(fn(x)); };
    const gcd = (a, b) => { let [x, y] = [abs(a), abs(b)]; while (y) [x, y] = [y, x % y]; return x; };
    const isqrt = n => { if (n < 2n) return n; let x = 1n << BigInt((n.toString(2).length + 1) >> 1); for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } };
    const falling = (n, k) => { let out = 1n; for (let i = 0n; i < k; i++) out *= n - i; return out; };
    const MODULES = {
      math: {
        pi: Math.PI, e: Math.E, tau: 2 * Math.PI, inf: Infinity, nan: NaN,
        sqrt: args => Math.sqrt(domain(wantReal(args[0]), !(wantReal(args[0]) < 0), `expected a nonnegative input, got ${floatRepr(wantReal(args[0]))}`)),
        exp: real(Math.exp), sin: real(Math.sin), cos: real(Math.cos), tan: real(Math.tan), atan: real(Math.atan), sinh: real(Math.sinh), cosh: real(Math.cosh), tanh: real(Math.tanh), atan2: real(Math.atan2),
        asin: args => Math.asin(domain(wantReal(args[0]), Math.abs(wantReal(args[0])) <= 1, `expected a number in range from -1 up to 1, got ${floatRepr(wantReal(args[0]))}`)),
        acos: args => Math.acos(domain(wantReal(args[0]), Math.abs(wantReal(args[0])) <= 1, `expected a number in range from -1 up to 1, got ${floatRepr(wantReal(args[0]))}`)),
        log(args) {
          const ln = (v, base) => { const x = wantReal(v); if (!(x > 0)) throw raise('ValueError', isInt(v) ? 'expected a positive input' : `expected a positive input, got ${floatRepr(x)}`); return base === 2 ? Math.log2(x) : base === 10 ? Math.log10(x) : Math.log(x); };
          return args.length > 1 ? ln(args[0]) / ln(args[1]) : ln(args[0]);
        },
        log2: args => { const x = wantReal(args[0]); return Math.log2(domain(x, x > 0, isInt(args[0]) ? 'expected a positive input' : `expected a positive input, got ${floatRepr(x)}`)); },
        log10: args => { const x = wantReal(args[0]); return Math.log10(domain(x, x > 0, isInt(args[0]) ? 'expected a positive input' : `expected a positive input, got ${floatRepr(x)}`)); },
        floor: toInt(Math.floor), ceil: toInt(Math.ceil), trunc: toInt(Math.trunc), fabs: args => Math.abs(wantReal(args[0])), pow: args => arithmetic('**', wantReal(args[0]), wantReal(args[1])),
        hypot: args => Math.hypot(...args.map(v => wantReal(v))), degrees: args => wantReal(args[0]) * 180 / Math.PI, radians: args => wantReal(args[0]) * Math.PI / 180,
        isnan: args => Number.isNaN(wantReal(args[0])), isinf: args => Math.abs(wantReal(args[0])) === Infinity, isfinite: args => Number.isFinite(wantReal(args[0])),
        isclose(args, kw) { const [a, b] = [wantReal(args[0]), wantReal(args[1])]; if (a === b) return true; const rel = wantReal(option(kw, 'rel_tol', 1e-9)); const own = wantReal(option(kw, 'abs_tol', 0)); const d = Math.abs(a - b); return Number.isFinite(d) && d <= Math.max(rel * Math.max(Math.abs(a), Math.abs(b)), own); },
        gcd: args => args.map(wantInt).reduce(gcd, 0n), lcm: args => args.map(wantInt).reduce((a, b) => (a && b ? abs(a * b) / gcd(a, b) : 0n), 1n),
        isqrt: args => { const n = wantInt(args[0]); domain(n, n >= 0n, 'isqrt() argument must be nonnegative'); return isqrt(n); },
        factorial: args => { const n = wantInt(args[0]); domain(n, n >= 0n, 'factorial() not defined for negative values'); if (n > 5000n) throw new Halt('size', ''); return falling(n, n); },
        comb: args => { const [n, k] = args.map(wantInt); return k > n ? 0n : falling(n, k) / falling(k, k); }, perm: args => { const [n, k] = args.map(wantInt); return k === undefined ? falling(n, n) : k > n ? 0n : falling(n, k); },
        *prod(args, kw) { let out = option(kw, 'start', 1n); for (const v of yield toArray(args[0])) out = yield binary('*', out, v); return out; },
        *fsum(args) { let [top, bottom] = [0n, 1n]; for (const v of yield toArray(args[0])) { const [a, b] = exactRatio(wantReal(v)); top = top * b + a * bottom; bottom *= b; const g = gcd(top, bottom) || 1n; top /= g; bottom /= g; } return bigRatio(top, bottom); }
      },
      functools: {
        *reduce(args) { const list = yield toArray(args[1]); if (args.length < 3 && !list.length) throw raise('TypeError', 'reduce() of empty iterable with no initial value'); let out = args.length > 2 ? args[2] : list.shift(); for (const v of list) out = yield call(args[0], [out, v]); return out; },
        wraps: args => builtin('wraps', ([fn]) => { if (fn instanceof PyFunc) { fn.name = args[0].name; fn.dict.set('__wrapped__', args[0]); } return fn; }),
        partial: (args, kw) => builtin('partial', (more, extra) => call(args[0], args.slice(1).concat(more), kw.filter(([key]) => !extra.some(([k]) => k === key)).concat(extra))),
        cache: args => memo(args[0]), lru_cache: (args, kw) => (args[0] instanceof PyFunc ? memo(args[0]) : (void kw, builtin('lru_cache', ([fn]) => memo(fn))))
      },
      itertools: {
        *count(args) { let x = args.length ? args[0] : 0n; const step = args.length > 1 ? args[1] : 1n; return new PyIter(iterType('count'), function* () { const now = x; x = yield binary('+', x, step); return now; }); },
        *islice(args) {
          const it = yield iterate(args[0]);
          const [from, to, step] = args.length === 2 ? [0, args[1], 1] : [args[1] === null ? 0 : num(args[1]), args[2], args.length > 3 ? num(args[3]) : 1];
          const stop = to === null ? Infinity : num(to);
          let i = 0;
          let next = Number(from);
          return new PyIter(iterType('islice'), function* () { while (next < stop) { const v = yield it.pull(); if (v === DONE) return DONE; if (i++ === next) { next += step; return v; } } return DONE; });
        },
        *chain(args) { let i = 0; let it = null; return new PyIter(iterType('chain'), function* () { for (;;) { if (!it) { if (i >= args.length) return DONE; it = yield iterate(args[i++]); } const v = yield it.pull(); if (v !== DONE) return v; it = null; } }); },
        *takewhile(args) { const it = yield iterate(args[1]); let over = false; return new PyIter(iterType('takewhile'), function* () { if (over) return DONE; const v = yield it.pull(); if (v === DONE || !(yield truth(yield call(args[0], [v])))) { over = true; return DONE; } return v; }); },
        *cycle(args) { const list = yield toArray(args[0]); let i = 0; return new PyIter(iterType('cycle'), () => (list.length ? list[i++ % list.length] : DONE)); }
      },
      collections: {
        *defaultdict(args) { const d = new PyDict(); d.type = iterType('defaultdict'); d.factory = args.length ? args[0] : null; if (d.factory !== null) d.missing = function* (key) { const v = yield call(d.factory, []); yield setItem(d, key, v); return v; }; return yield fillDict(d, args.slice(1), []); },
        *Counter(args) {
          const d = new PyDict();
          d.type = iterType('Counter');
          d.missing = () => 0n;
          if (args[0] instanceof PyDict) yield fillDict(d, args, []);
          else if (args.length) for (const v of yield toArray(args[0])) { const at = yield slot(d.map, v); const e = d.map.get(at); if (e) e.value += 1n; else d.map.set(at, { key: v, value: 1n }); }
          return d;
        }
      }
    };
    /* The nearest float to top/bottom. */
    function bigRatio(top, bottom) {
      const shift = BigInt(Math.max(0, 60 - (bits(top) - bits(bottom))));
      const q = (abs(top) << shift) / bottom;
      const half = Math.floor(num(shift) / 2);
      const value = num(q | ((abs(top) << shift) % bottom ? 1n : 0n)) / 2 ** half / 2 ** (num(shift) - half);
      return top < 0n ? -value : value;
    }
    METHODS.defaultdict = METHODS.dict;
    METHODS.Counter = Object.assign({ most_common: (d, args) => new PyList([...d.map.values()].map((e, i) => ({ e, i })).sort((a, b) => (a.e.value < b.e.value ? 1 : a.e.value > b.e.value ? -1 : a.i - b.i)).slice(0, args.length && args[0] !== null ? num(args[0]) : undefined).map(({ e }) => new PyTuple([e.key, e.value]))) }, METHODS.dict);
    function memo(fn) {
      const store = new PyDict();
      const out = builtin(fn.name, function* (args, kw) {
        const at = yield slot(store.map, new PyTuple(args.concat(kw.flat())));
        if (!store.map.has(at)) { const value = yield call(fn, args, kw); store.map.set(at, { key: null, value }); }
        return store.map.get(at).value;
      });
      out.dict = new Map([['__wrapped__', fn]]);
      return out;
    }
    const loaded = {};
    function loadModule(name) {
      if (!Object.prototype.hasOwnProperty.call(MODULES, name)) throw new Unsupported(`This small Python has the modules math, functools, itertools, and collections. Run the program in full Python to use ${name}.`, frames[frames.length - 1].line);
      if (!loaded[name]) loaded[name] = new PyModule(name, new Map(Object.entries(MODULES[name]).map(([key, v]) => [key, typeof v === 'function' ? builtin(key, v) : v])));
      return loaded[name];
    }

    /* ============================================================
       PART 6. Pictures of the memory, one for each step
       ============================================================ */
    const INLINE = 60;
    /* repr without running code of the program. */
    function sketch(v, depth = 0) {
      if (v === null) return 'None';
      if (typeof v === 'string') { const text = quoteStr(v); return text.length > INLINE ? `${text.slice(0, INLINE)}…'` : text; }
      if (typeof v === 'bigint') { const text = String(v); return text.length > 24 ? `${text.slice(0, 20)}… (${text.length} digits)` : text; }
      if (typeof v === 'number') return floatRepr(v);
      if (typeof v === 'boolean') return v ? 'True' : 'False';
      if (v instanceof PyRange) return `range(${v.start}, ${v.stop}${v.step === 1n ? '' : `, ${v.step}`})`;
      if (v instanceof PyClass) return `class ${v.name}`;
      if (v instanceof PyBuiltin) return `built-in ${v.name}`;
      if (v instanceof PyModule) return `module ${v.name}`;
      if (v instanceof PyTuple && depth < 2 && v.items.every(flat)) return `(${v.items.map(i => sketch(i, depth + 1)).join(', ')}${v.items.length === 1 ? ',' : ''})`;
      return typeName(v);
    }
    const boxed = v => v !== null && typeof v === 'object' && !(v instanceof PyRange || v instanceof PyBuiltin || v instanceof PyModule || (v instanceof PyClass && v.builtin) || (v instanceof PyTuple && v.items.every(i => flat(i))));
    /* The variables of the functions around a function that its body uses: [name, value, function that owns it]. */
    function enclosing(node, frame) {
      const found = [];
      node.uses.forEach(name => {
        if (node.locals.has(name)) return;
        for (let g = frame; g; g = g.outer) if (g.kind === 'function' && g.vars.has(name)) { found.push([name, g.vars.get(name), g.name]); return; }
      });
      return found;
    }
    function capture(event, f, value) {
      const heap = new Map();
      const see = (v, name) => {
        if (!boxed(v) && !(limits.boxAll && name && (typeof v !== 'object' || v === null || v instanceof PyTuple))) return { text: sketch(v), type: typeName(v) };
        const id = idOf(v);
        if (heap.has(id)) return { ref: id };
        const entry = { id, type: typeName(v), kind: 'plain', cells: [], text: boxed(v) ? '' : sketch(v) };
        heap.set(id, entry);
        if (v instanceof PyList || v instanceof PyTuple) { entry.kind = 'sequence'; entry.cells = v.items.slice(0, 24).map((item, i) => ({ name: String(i), value: see(item) })); entry.more = Math.max(0, v.items.length - 24); } else if (v instanceof PyDict) { entry.kind = 'pairs'; entry.cells = [...v.map.values()].slice(0, 24).map(e => ({ name: sketch(e.key), value: see(e.value) })); entry.more = Math.max(0, v.map.size - 24); } else if (v instanceof PySet) { entry.kind = 'members'; entry.cells = [...v.map.values()].slice(0, 24).map(e => ({ name: '', value: see(e.key) })); } else if (v instanceof PyObj) { entry.kind = 'pairs'; entry.cells = [...v.dict].map(([name, item]) => ({ name, value: see(item) })); } else if (v instanceof PyClass) { entry.kind = 'pairs'; entry.type = 'class'; entry.title = v.name; entry.cells = [...v.dict].filter(([name]) => name !== '__module__').map(([name, item]) => ({ name, value: item instanceof PyFunc ? { text: `${name}(…)`, type: 'function' } : see(item) })); } else if (v instanceof PyFunc) {
          entry.kind = 'function';
          entry.title = `${v.name === '<lambda>' ? 'lambda' : v.name}(${v.node.params.names.join(', ')})`;
          /* A function keeps the variables of the functions around it that its body uses. */
          enclosing(v.node, v.frame).forEach(([name, item]) => entry.cells.push({ name, value: see(item) }));
          v.defaults.forEach((d, i) => { if (boxed(d)) entry.cells.push({ name: `default ${v.node.params.names[v.node.params.names.length - v.defaults.length + i]}`, value: see(d) }); });
        } else if (v instanceof PyMethod) { entry.kind = 'pairs'; entry.title = v.fn.name; entry.cells = [{ name: 'self', value: see(v.self) }]; } else if (v instanceof PyGen) { entry.kind = 'pairs'; entry.title = v.name; entry.cells = v.done || v.frame.hidden ? [] : [...v.frame.vars].map(([name, item]) => ({ name, value: see(item) })); entry.state = v.done ? 'finished' : v.running ? 'running' : v.started ? `paused at line ${v.frame.line}` : 'not started'; }
        return entry && { ref: id };
      };
      const shown = frames.filter(g => !g.hidden);
      return {
        event, line: f.line, output: output.length, depth: shown.length,
        frames: shown.map(g => ({ id: g.id, name: g.kind === 'module' ? 'module' : g.name, line: g.line, vars: [...g.vars].filter(([name]) => name !== '__name__').map(([name, v]) => ({ name, value: see(v, true) })),
          outer: g.kind === 'function' && g.node ? enclosing(g.node, g.outer).map(([name, v, from]) => ({ name, from, value: see(v) })) : [] })),
        value: event === 'return' || event === 'yield' ? see(value) : null,
        heap: [...heap.values()]
      };
    }
    function hook(event, f, value) {
      if (!tracing || f.hidden || f.kind === 'class') return;
      if (steps.length >= limits.steps) throw new Halt('trace', '');
      steps.push(capture(event, f, value));
    }

    /* ============================================================
       PART 7. Running
       ============================================================ */
    const HALTS = {
      steps: 'The program ran for a long time, so the page stopped it. Look for a loop that never ends.',
      trace: 'The program has too many steps to show. Try smaller numbers.',
      output: 'The program printed too much, so the page stopped it. Look for a loop that never ends.',
      size: 'The program asked for a very large value, so the page stopped it.'
    };
    function describe(error) {
      if (error instanceof PyErr) {
        let message;
        try { message = drive({ stack: [str(error.value)] }); message = message.value; } catch (inner) { message = ''; }
        const trail = error.trail || [];
        const last = trail[trail.length - 1] || { line: 0, name: '<module>' };
        return { type: error.value.cls.name, message, line: last.line, where: last.name, trail };
      }
      if (error instanceof PySyntax) return { type: error.kind, message: error.message, line: error.line, trail: [] };
      if (error instanceof Unsupported) return { type: 'NotInThisPython', message: error.message, line: error.line, trail: [] };
      if (error instanceof Halt) return { type: 'Stopped', message: HALTS[error.reason], line: frames.length ? frames[frames.length - 1].line : 0, trail: [] };
      return { type: 'InternalError', message: `The page could not run this program (${error.message}).`, line: 0, trail: [] };
    }
    function finish(work) {
      ticks = 0;
      began = Date.now();
      frames.length = 0;
      frames.push(globalsFrame);
      try { drive({ stack: [work] }); return null; } catch (error) {
        const info = describe(error);
        if (tracing && !(error instanceof PySyntax)) { frames.length = 0; frames.push(globalsFrame); if (error instanceof PyErr) globalsFrame.line = (error.trail && error.trail[0] && error.trail[0].line) || globalsFrame.line; }
        return info;
      }
    }
    return {
      execute(tree) { const error = finish(block(tree.body, globalsFrame)); if (tracing && (!error || error.type !== 'Stopped')) steps.push(Object.assign(capture(error ? 'error' : 'end', globalsFrame), { error })); return error; },
      /* Evaluates one expression tree and returns { value, text } or { error }. */
      evaluate(tree) { let value; let text; const error = finish((function* () { value = yield E(tree, globalsFrame); text = yield repr(value); }())); return error ? { error } : { value, text }; },
      equal(a, b) { return drive({ stack: [equal(a, b)] }).value; },
      setGlobal(name, value) { globalsFrame.vars.set(name, value); },
      describe,
      get output() { return output; },
      get steps() { return steps; },
      get ticks() { return ticks; }
    };
  }

  /* ============================================================
     PART 8. Public functions
     ============================================================ */
  /* Runs a program. Returns { output, error, steps }. `trace: true` records the memory before every line. */
  function run(source, options = {}) {
    const machine = Machine(options);
    let error = null;
    let tree = null;
    try { tree = parse(String(source)); } catch (e) { error = machine.describe(e); }
    if (tree) error = machine.execute(tree);
    return { output: machine.output, error, steps: machine.steps, ticks: machine.ticks };
  }

  /* Runs a program, then one test on each line of `tests`. A test is an expression; `left == right` also reports what
     the left side gave. An assignment, or a line that ends with a semicolon, prepares the tests after it.
     The name `output` holds everything the program printed, and raises(ValueError, f, x) tests for an error. */
  const HELPERS = 'def raises(kind, function, *arguments):\n    try:\n        function(*arguments)\n    except kind:\n        return True\n    return False\n';
  function check(source, tests, options = {}) {
    const machine = Machine(options);
    let error = null;
    let tree = null;
    try { tree = parse(String(source)); } catch (e) { error = machine.describe(e); }
    if (tree) error = machine.execute(tree);
    const { output } = machine;
    if (!error && /\braises\(/.test(tests)) machine.execute(parse(HELPERS));
    const lines = String(tests || '').split('\n').map(line => line.trim()).filter(line => line && !line.startsWith('#'));
    const results = error ? [] : lines.map(line => {
      machine.setGlobal('output', output);
      const tree = parse(line);
      if (tree.body[0].t !== 'Expr' || line.endsWith(';')) { const trouble = machine.execute(tree); return { test: line.replace(/;$/, ''), setup: true, ok: !trouble, error: trouble }; }
      const node = tree.body[0].value;
      const split = node.t === 'Compare' && node.ops.length === 1 && node.ops[0] === '==';
      if (!split) { const got = machine.evaluate(node); return got.error ? { test: line, ok: false, error: got.error } : { test: line, ok: got.value === true, got: got.text, want: 'True' }; }
      const call = sideText(line);
      const got = machine.evaluate(node.left);
      if (got.error) return { test: call, ok: false, error: got.error };
      const want = machine.evaluate(node.rights[0]);
      let ok = false;
      let trouble = null;
      try { ok = machine.equal(got.value, want.value); } catch (e) { trouble = machine.describe(e); }
      return { test: call, ok, got: got.text, want: want.text, error: trouble };
    });
    return { output, error, results, passed: !error && results.length > 0 && results.every(r => r.ok) };
  }
  /* The text before the comparison that stands outside all brackets and quotes. */
  function sideText(line) {
    let depth = 0;
    let quote = null;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (quote) { if (c === '\\') i++; else if (c === quote) quote = null; continue; }
      if (c === '"' || c === "'") quote = c;
      else if ('([{'.includes(c)) depth++;
      else if (')]}'.includes(c)) depth--;
      else if (!depth && line.startsWith('==', i)) return line.slice(0, i).trim();
    }
    return line;
  }

  /* Splits source into [kind, text] for coloring. It never fails, so half-typed code can be shown too. */
  const PAINT = /(#[^\n]*)|([rRfF]{0,2}(?:'''[\s\S]*?(?:'''|$)|"""[\s\S]*?(?:"""|$)|'(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?))|(\b(?:0[xXbBoO][\da-fA-F_]+|\d[\d_]*(?:\.[\d_]*)?(?:[eE][+-]?\d+)?)\b)|([\p{L}_][\p{L}\p{N}_]*)/gu;
  const COMMON = new Set(['print', 'len', 'range', 'int', 'float', 'str', 'bool', 'list', 'tuple', 'dict', 'set', 'frozenset', 'type', 'isinstance', 'id', 'hash', 'abs', 'min', 'max', 'sum', 'sorted', 'reversed', 'enumerate', 'zip', 'map', 'filter', 'any', 'all', 'round', 'repr', 'iter', 'next', 'super', 'property', 'divmod', 'object']);
  function paint(source) {
    const out = [];
    let at = 0;
    let previous = '';
    String(source).replace(PAINT, (all, comment, string, number, name, offset) => {
      if (offset > at) out.push(['', source.slice(at, offset)]);
      const kind = comment ? 'comment' : string ? 'string' : number ? 'number' : KEYWORDS.has(name) ? 'keyword' : previous === 'def' || previous === 'class' ? 'define' : COMMON.has(name) ? 'builtin' : '';
      out.push([kind, all]);
      previous = name || '';
      at = offset + all.length;
      return all;
    });
    if (at < source.length) out.push(['', source.slice(at)]);
    return out;
  }

  const api = { run, check, parse, paint, floatRepr };
  root.MiniPython = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
