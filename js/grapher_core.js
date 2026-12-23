/* GrapherCore: the mathematics behind the graphing calculator. No document and no network.
   Part 1 reads text or TeX into a tree. Part 2 turns a tree into functions. Part 3 decides what a row
   draws. Part 4 finds curves, regions, and special points. Text is parsed, never executed. */
(function (root) {
  'use strict';

  class GraphError extends Error {
    constructor(message, extra) { super(message); Object.assign(this, extra); }
  }
  const fail = (message, extra) => { throw new GraphError(message, extra); };
  const finite = Number.isFinite;

  /* ============================================================
     PART 1. Reading
     ============================================================ */
  const FUNCTIONS = [
    'arcsinh', 'arccosh', 'arctanh', 'arcsin', 'arccos', 'arctan', 'arcsec', 'arccsc', 'arccot', 'sinh', 'cosh', 'tanh', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot',
    'nthroot', 'sqrt', 'cbrt', 'exp', 'log', 'ln', 'abs', 'sign', 'floor', 'ceil', 'round', 'mod', 'gcd', 'lcm', 'nCr', 'nPr',
    'median', 'mean', 'total', 'length', 'stdevp', 'stdev', 'varp', 'var', 'corr', 'sort', 'min', 'max',
    'distance', 'midpoint', 'polygon', 'segment'
  ].sort((a, b) => b.length - a.length);
  const SHAPES = ['polygon', 'segment'];
  const BIG = { sum: 'sum', prod: 'prod', int: 'int' };
  const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', sigma: 'σ', omega: 'ω', infty: '∞', phi: 'φ', psi: 'ψ', rho: 'ρ', tau: 'τ', eta: 'η', mu: 'μ', nu: 'ν', pi: 'π' };
  const WORDS = [...FUNCTIONS, ...Object.keys(BIG), ...Object.keys(GREEK)].sort((a, b) => b.length - a.length);
  const FROM_GREEK = Object.fromEntries(Object.entries(GREEK).map(([word, letter]) => [letter, word]));
  const POWERS = { '⁻': '-', '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  const CONSTANTS = { pi: Math.PI, e: Math.E, tau: 2 * Math.PI, infty: Infinity };
  const PLANE = ['x', 'y', 'r', 'theta', 't'];

  /* The text between the brace at `at` and its partner. */
  function braced(text, at) {
    let depth = 0;
    for (let i = at; i < text.length; i++) {
      if (text[i] === '{') depth++;
      else if (text[i] === '}' && --depth === 0) return [text.slice(at + 1, i), i + 1];
    }
    return fail('A brace is not closed.');
  }

  /* TeX, as the course pages write it, becomes the plain notation that a learner types. */
  function fromTex(source) {
    if (!source.includes('\\')) return source;
    let s = source.replace(/\\left\\?\{|\\\{/g, '\u0001').replace(/\\right\\?\}|\\\}/g, '\u0002').replace(/\\left|\\right|\\[,;:! ]/g, ' ')
      .replace(/\\operatorname\{([A-Za-z]+)\}/g, ' $1').replace(/\\[dt]?frac\{d\}\{d([A-Za-z]|\\theta)\}/g, ' d/d$1 ');
    for (let at = s.search(/\\[dt]?frac\s*\{/); at >= 0; at = s.search(/\\[dt]?frac\s*\{/)) {
      const [top, next] = braced(s, s.indexOf('{', at));
      const [bottom, end] = braced(s, s.indexOf('{', next));
      s = `${s.slice(0, at)}((${top})/(${bottom}))${s.slice(end)}`;
    }
    for (let at = s.indexOf('\\sqrt'); at >= 0; at = s.indexOf('\\sqrt')) {
      const order = s.slice(at + 5).match(/^\[([^\]]*)\]/);
      const open = s.indexOf('{', at);
      if (open < 0) fail('A root needs braces around its content.');
      const [inside, end] = braced(s, open);
      s = `${s.slice(0, at)}${order ? ` nthroot(${inside},${order[1]})` : ` sqrt(${inside})`}${s.slice(end)}`;
    }
    return s.replace(/\\(?:cdot|times)(?![a-z])/g, '*').replace(/\\div(?![a-z])/g, '/').replace(/\\(?:leq?)(?![a-z])/g, '<=').replace(/\\(?:geq?)(?![a-z])/g, '>=')
      .replace(/\\lt(?![a-z])/g, '<').replace(/\\gt(?![a-z])/g, '>').replace(/\\sim(?![a-z])/g, '~').replace(/\\(?:ldots|dots)(?![a-z])/g, '...')
      .replace(/\\(?=[A-Za-z])/g, ' ').replace(/\\/g, '').replace(/\u0001/g, '{').replace(/\u0002/g, '}');
  }

  function tokenize(source) {
    if (source.length > 400) fail('This row is too long.');
    const text = fromTex(source).replace(/[\u2212\u2013]/g, '-').replace(/[×·∙⋅]/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^').replace(/≤/g, '<=').replace(/≥/g, '>=')
      .replace(/√/g, ' sqrt').replace(/∛/g, ' cbrt').replace(/[∑Σ]/g, ' sum').replace(/∏/g, ' prod').replace(/∫/g, ' int').replace(/[′’]/g, "'").replace(/…/g, '...')
      .replace(/[αβγδεθλσωφψρτημνπ∞]/g, letter => ` ${FROM_GREEK[letter]} `).replace(/ +_/g, '_')
      .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, run => `^(${[...run].map(ch => POWERS[ch]).join('')})`);
    const tokens = [];
    const add = (type, value) => tokens.push({ type, value });
    let i = 0;
    while (i < text.length) {
      const rest = text.slice(i);
      const space = rest.match(/^\s+/);
      if (space) { i += space[0].length; continue; }
      const number = rest.match(/^(?:\d+(?:\.(?!\.)\d*)?|\.\d+)/);
      if (number) { add('number', Number(number[0])); i += number[0].length; continue; }
      if (/^[A-Za-z]/.test(rest)) {
        const word = WORDS.find(w => rest.startsWith(w)) || (rest.startsWith('inf') ? 'inf' : rest[0]);
        i += word.length;
        if (FUNCTIONS.includes(word)) { add('function', word); continue; }
        if (BIG[word]) { add('big', word); continue; }
        /* x_1, x_{12}, and x1 name one variable. */
        const sub = text.slice(i).match(/^(?:_\{([A-Za-z0-9]+)\}|_\(([A-Za-z0-9]+)\)|_([A-Za-z0-9]+)|(\d+))/);
        if (sub) i += sub[0].length;
        add('name', (word === 'inf' ? 'infty' : word) + (sub ? `_${sub[1] || sub[2] || sub[3] || sub[4]}` : ''));
        continue;
      }
      const mark = rest.match(/^(?:\.\.\.|<=|>=|[-+*/^_()[\]{}|,=<>~:!'.°%])/);
      if (!mark) fail(`The sign "${rest[0]}" has no meaning here.`);
      add(mark[0]);
      i += mark[0].length;
    }
    return tokens;
  }

  const num = value => ({ op: 'num', value });
  const RELATIONS = ['=', '<', '>', '<=', '>=', '~'];
  const EXPECTS_FUNCTION = ['f', 'g', 'h'];

  /* Reads one row. `functions` lists the names that the sheet defines as functions. */
  function parse(source, functions = new Set()) {
    const tokens = tokenize(source);
    let at = 0;
    let bars = 0;
    let integrals = 0;
    const peek = (k = 0) => (tokens[at + k] ? tokens[at + k].type : null);
    const value = (k = 0) => (tokens[at + k] ? tokens[at + k].value : null);
    const expect = (type, message) => { if (peek() !== type) fail(message); at++; };
    const isD = k => peek(k) === 'name' && value(k) === 'd';
    const endsIntegral = () => integrals > 0 && isD(0) && peek(1) === 'name';

    function sum() {
      let node;
      if (peek() === '-') { at++; node = { op: 'neg', a: product() }; } else { if (peek() === '+') at++; node = product(); }
      while (peek() === '+' || peek() === '-') {
        const op = tokens[at++].type === '+' ? 'add' : 'sub';
        node = { op, a: node, b: product() };
      }
      return node;
    }
    const startsAtom = () => !endsIntegral() && (['number', 'name', 'function', 'big', '(', '['].includes(peek()) || (peek() === '|' && bars === 0));
    function product() {
      let node = factor();
      for (;;) {
        if (peek() === '*') { at++; node = { op: 'mul', a: node, b: factor(), dot: true }; }
        else if (peek() === '/') { at++; node = { op: 'div', a: node, b: factor() }; }
        else if (startsAtom()) node = { op: 'mul', a: node, b: power() };
        else return node;
      }
    }
    function factor() {
      if (peek() === '-') { at++; return { op: 'neg', a: factor() }; }
      return power();
    }
    function power() {
      const base = postfix(atom());
      if (peek() !== '^') return base;
      at++;
      return { op: 'pow', a: base, b: exponent() };
    }
    function exponent() {
      if (peek() === '-') { at++; return { op: 'neg', a: exponent() }; }
      if (peek() === '{') { at++; const inside = sum(); expect('}', 'Close the brace of the exponent.'); return inside; }
      return power();
    }
    function postfix(start) {
      let node = start;
      for (;;) {
        if (peek() === '!') { at++; node = { op: 'call', fn: 'factorial', args: [node] }; }
        else if (peek() === '°' || peek() === '%') node = { op: 'call', fn: tokens[at++].type === '%' ? 'percent' : 'degree', args: [node] };
        else if (peek() === '.' && peek(1) === 'name' && /^[xy]$/.test(value(1))) { node = { op: 'member', a: node, key: value(1) }; at += 2; }
        else if (peek() === '[' && /^(?:var|list|range|index)$/.test(node.op)) { at++; node = { op: 'index', a: node, b: sum() }; expect(']', 'Close the square bracket.'); }
        else return node;
      }
    }
    function list(close, message) {
      const items = [];
      if (peek() === close) { at++; return items; }
      for (;;) {
        items.push(sum());
        if (peek() === ',') { at++; continue; }
        expect(close, message);
        return items;
      }
    }
    /* What stands behind _ or ^ of a sum or an integral. */
    function limit() {
      if (peek() === '{') { at++; const inside = sum(); expect('}', 'Close the brace.'); return inside; }
      if (peek() === '-') { at++; return { op: 'neg', a: limit() }; }
      return postfix(atom());
    }
    function big(kind) {
      if (peek() === '(') {
        at++;
        const args = list(')', `Write ${kind}(formula, ${kind === 'int' ? 'x' : 'n'}, from, to).`);
        if (args.length !== 4 || args[1].op !== 'var') fail(`Write ${kind}(formula, ${kind === 'int' ? 'x' : 'n'}, from, to).`);
        return { op: kind, body: args[0], name: args[1].name, from: args[2], to: args[3] };
      }
      expect('_', `Write ${kind}(formula, ${kind === 'int' ? 'x' : 'n'}, from, to).`);
      if (kind === 'int') {
        const from = limit();
        expect('^', 'An integral needs an upper limit, such as int_0^1.');
        const to = limit();
        integrals++;
        const body = sum();
        integrals--;
        if (!isD(0) || peek(1) !== 'name') fail('End the integral with dx, or with d and your own variable.');
        const name = value(1);
        at += 2;
        return { op: 'int', body, name, from, to };
      }
      const close = peek() === '{' ? '}' : ')';
      if (peek() !== '{' && peek() !== '(') fail(`Write ${kind}(formula, n, from, to).`);
      at++;
      if (peek() !== 'name') fail('Name the counter, such as n = 1.');
      const name = tokens[at++].value;
      expect('=', 'Give the counter its first value, such as n = 1.');
      const from = sum();
      expect(close, 'Close the bracket.');
      expect('^', `A ${kind === 'sum' ? 'sum' : 'product'} needs a last value.`);
      const to = limit();
      return { op: kind, body: product(), name, from, to };
    }
    function condition() {
      const items = [sum()];
      const ops = [];
      while (RELATIONS.includes(peek()) && peek() !== '~') { ops.push(tokens[at++].type); items.push(sum()); }
      if (!ops.length) return { value: items[0] };
      return { when: { op: 'rel', ops, items } };
    }
    /* {x < 0: -x, x >= 0: x} and {x > 0}. */
    function pieces() {
      const cases = [];
      let otherwise = null;
      while (peek() !== '}') {
        const part = condition();
        if (part.when) {
          if (peek() === ':') { at++; cases.push({ when: part.when, value: sum() }); } else cases.push({ when: part.when, value: num(1) });
        } else otherwise = part.value;
        if (peek() === ',') { at++; continue; }
        break;
      }
      expect('}', 'Close the brace.');
      if (!cases.length) fail('A brace holds a condition, such as {x > 0}.');
      return { op: 'piece', cases, otherwise };
    }
    function atom() {
      const token = tokens[at++];
      if (!token) return fail('Something is missing at the end.');
      if (token.type === 'number') return num(token.value);
      if (token.type === 'big') return big(token.value);
      if (token.type === '{') return pieces();
      if (token.type === 'name') {
        if (token.value === 'd' && peek() === '/' && isD(1) && peek(2) === 'name') {
          const name = value(2);
          at += 3;
          return { op: 'diff', name, body: product() };
        }
        let primes = 0;
        while (peek() === "'") { primes++; at++; }
        if (functions.has(token.value)) {
          expect('(', `Write ${token.value}(x) with brackets.`);
          return { op: 'apply', name: token.value, primes, args: list(')', 'Close the bracket.') };
        }
        if (primes || (EXPECTS_FUNCTION.includes(token.value) && peek() === '(')) fail(`${token.value} is not defined yet. Add a row such as ${token.value}(x) = x^2.`);
        return { op: 'var', name: token.value };
      }
      if (token.type === '(') {
        const outer = [bars, integrals];
        bars = 0;
        integrals = 0;
        const items = list(')', 'A bracket is not closed.');
        [bars, integrals] = outer;
        if (items.length === 1) return items[0];
        if (items.length === 2) return { op: 'point', x: items[0], y: items[1] };
        return fail(items.length ? 'A point has two coordinates.' : 'The brackets are empty.');
      }
      if (token.type === '[') {
        const first = sum();
        const items = [first];
        while (peek() === ',' && peek(1) !== '...') { at++; items.push(sum()); }
        if (peek() === ',') at++;
        if (peek() === '...') {
          at++;
          if (peek() === ',') at++;
          const to = sum();
          expect(']', 'Close the square bracket.');
          return { op: 'range', from: first, next: items[1] || null, to };
        }
        expect(']', 'Close the square bracket.');
        return { op: 'list', items };
      }
      if (token.type === '|') {
        bars++;
        const inside = sum();
        expect('|', 'Close the absolute value with a second bar.');
        bars--;
        return { op: 'call', fn: 'abs', args: [inside] };
      }
      if (token.type === 'function') return called(token.value);
      return fail(`Something is missing before "${token.type}".`);
    }
    function called(name) {
      let base = null;
      let raised = null;
      if (peek() === '_') { at++; base = limit(); }
      if (peek() === '^') { at++; raised = exponent(); }
      let args;
      if (peek() === '(') { at++; args = list(')', 'A bracket is not closed.'); }
      else {
        /* sin 3x reads as sin(3x). A following function starts a new factor. */
        if (!['number', 'name', '|', '['].includes(peek()) || endsIntegral()) fail(`${name} needs an input, such as ${name}(x).`);
        let inside = power();
        while ((peek() === 'number' || peek() === 'name') && !endsIntegral()) inside = { op: 'mul', a: inside, b: power() };
        args = [inside];
      }
      if (!args.length) fail(`${name} needs an input, such as ${name}(x).`);
      if (base) args = [args[0], base];
      /* sin^-1 names the inverse function. */
      if (raised && raised.op === 'neg' && raised.a.value === 1 && FUNCTIONS.includes(`arc${name}`)) return { op: 'call', fn: `arc${name}`, args };
      const call = { op: 'call', fn: name, args };
      return raised ? { op: 'pow', a: call, b: raised } : call;
    }

    const items = [sum()];
    const ops = [];
    /* (1, 2), (3, 4): several points in one row. */
    if (items[0].op === 'point' && peek() === ',') { const points = [items[0]]; while (peek() === ',') { at++; points.push(sum()); } items[0] = { op: 'list', items: points }; }
    while (RELATIONS.includes(peek())) { ops.push(tokens[at++].type); items.push(sum()); }
    const limits = [];
    while (peek() === '{') { at++; limits.push(pieces()); }
    if (at < tokens.length) {
      const left = tokens[at];
      fail(left.type === ')' ? 'A closing bracket has no partner.' : `"${left.value === undefined ? left.type : left.value}" does not fit here.`);
    }
    return { ops, items, limits };
  }

  /* f(x) = ... or a = ...: the name that a row defines, read before any row is parsed. */
  function heading(source) {
    let plain;
    try { plain = fromTex(source); } catch (error) { return null; }
    const name = '([A-Za-zα-ωΑ-Ω]|alpha|beta|gamma|delta|epsilon|theta|lambda|sigma|omega|phi|psi|rho|eta|mu|nu)(?:_\\{?([A-Za-z0-9]+)\\}?|(\\d+))?';
    const hit = plain.match(new RegExp(`^\\s*${name}\\s*(?:\\(\\s*([A-Za-z0-9_{}, ]*?)\\s*\\))?\\s*=(?!=)`));
    if (!hit) return null;
    const full = (FROM_GREEK[hit[1]] || hit[1]) + (hit[2] || hit[3] ? `_${hit[2] || hit[3]}` : '');
    if (hit[4] === undefined) return { name: full, params: null };
    const params = hit[4].split(',').map(p => p.trim().replace(/[{}]/g, '').replace(/^([A-Za-z])(\d+)$/, '$1_$2'));
    if (!params.every(p => /^[A-Za-z](?:_[A-Za-z0-9]+)?$|^theta$/.test(p)) || ['x', 'y'].includes(full)) return null;
    return { name: full, params };
  }

  /* ----- Trees ----- */
  const PARTS = {
    num: [], var: [], angle: [], add: ['a', 'b'], sub: ['a', 'b'], mul: ['a', 'b'], div: ['a', 'b'], pow: ['a', 'b'], neg: ['a'], member: ['a'], index: ['a', 'b'],
    point: ['x', 'y'], guard: ['of', 'by'], sum: ['from', 'to', 'body'], prod: ['from', 'to', 'body'], int: ['from', 'to', 'body'], diff: ['body'], slope: ['body']
  };
  const BINDS = ['sum', 'prod', 'int'];

  /* A copy of the tree with `change` applied to each direct part. */
  function mapParts(node, change) {
    if (!node) return node;
    if (node.op === 'call' || node.op === 'apply') return { ...node, args: node.args.map(change) };
    if (node.op === 'list' || node.op === 'rel') return { ...node, items: node.items.map(change) };
    if (node.op === 'range') return { ...node, from: change(node.from), next: node.next && change(node.next), to: change(node.to) };
    if (node.op === 'piece') return { ...node, cases: node.cases.map(c => ({ when: change(c.when), value: change(c.value) })), otherwise: node.otherwise && change(node.otherwise) };
    const copy = { ...node };
    PARTS[node.op].forEach(key => { copy[key] = change(node[key]); });
    return copy;
  }

  /* Free names of a tree, functions excluded. */
  function names(node, found = new Set(), bound = []) {
    if (!node) return found;
    if (node.op === 'var') { if (!bound.includes(node.name)) found.add(node.name); return found; }
    if (BINDS.includes(node.op)) { names(node.from, found, bound); names(node.to, found, bound); names(node.body, found, [...bound, node.name]); return found; }
    mapParts(node, part => { names(part, found, bound); return part; });
    return found;
  }

  let fresh = 0;
  function substitute(node, swaps) {
    if (!node) return node;
    if (node.op === 'var') return Object.prototype.hasOwnProperty.call(swaps, node.name) ? swaps[node.name] : node;
    if (BINDS.includes(node.op)) {
      const inner = { ...swaps };
      delete inner[node.name];
      let { name } = node;
      /* Keep a counter apart from an equal name in the inserted tree. */
      if (Object.values(inner).some(tree => names(tree).has(node.name))) { name = `${node.name}#${++fresh}`; inner[node.name] = { op: 'var', name }; }
      return { ...node, name, from: substitute(node.from, swaps), to: substitute(node.to, swaps), body: substitute(node.body, inner) };
    }
    return mapParts(node, part => substitute(part, swaps));
  }

  /* ----- Typeset form ----- */
  const TEX_NAME = name => {
    const [head, sub] = name.split('_');
    const letter = GREEK[head] ? `\\${head}` : head;
    return sub ? `${letter}_{${sub}}` : letter;
  };
  const TEX_FUNCTION = /^(?:arcsin|arccos|arctan|sinh|cosh|tanh|sin|cos|tan|sec|csc|cot|exp|log|ln|min|max|gcd)$/;
  const LEVEL = { add: 1, sub: 1, neg: 1, mul: 2, div: 5, pow: 4, sum: 1, prod: 1, int: 1, diff: 2 };
  const SIGNS = { '=': '=', '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge', '~': '\\sim' };

  function toTex(node) {
    const wrap = (part, level) => { const tex = toTex(part); return (LEVEL[part.op] || 5) < level ? `\\left(${tex}\\right)` : tex; };
    const { a, b } = node;
    switch (node.op) {
      case 'num': return finite(node.value) ? String(node.value) : '\\infty';
      case 'var': return TEX_NAME(node.name);
      case 'add': return `${toTex(a)} + ${toTex(b)}`;
      case 'sub': return `${toTex(a)} - ${wrap(b, 2)}`;
      case 'neg': return `-${wrap(a, 2)}`;
      case 'mul': {
        const right = wrap(b, 2);
        return `${wrap(a, 2)}${node.dot || /^[\d.]/.test(right) || (b.op === 'neg') ? ' \\cdot ' : ' '}${right}`;
      }
      case 'div': return `\\frac{${toTex(a)}}{${toTex(b)}}`;
      case 'pow': return a.op === 'call' && TEX_FUNCTION.test(a.fn) && a.args.length === 1 && b.op === 'num' ? `\\${a.fn}^{${toTex(b)}}\\left(${toTex(a.args[0])}\\right)` : `${a.op === 'div' ? `\\left(${toTex(a)}\\right)` : wrap(a, 5)}^{${toTex(b)}}`;
      case 'point': return `\\left(${toTex(node.x)},\\ ${toTex(node.y)}\\right)`;
      case 'list': return `\\left[${node.items.map(toTex).join(',\\ ')}\\right]`;
      case 'range': return `\\left[${toTex(node.from)}${node.next ? `,\\ ${toTex(node.next)}` : ''}, \\ldots, ${toTex(node.to)}\\right]`;
      case 'index': return `${wrap(a, 5)}\\left[${toTex(b)}\\right]`;
      case 'member': return `${wrap(a, 5)}.${node.key}`;
      case 'rel': return node.items.map((item, i) => (i ? `${SIGNS[node.ops[i - 1]]} ${toTex(item)}` : toTex(item))).join(' ');
      case 'piece': {
        if (!node.otherwise && node.cases.length === 1 && node.cases[0].value.op === 'num' && node.cases[0].value.value === 1) return `\\left\\{${toTex(node.cases[0].when)}\\right\\}`;
        return `\\begin{cases}${node.cases.map(c => `${toTex(c.value)} & ${toTex(c.when)}`).concat(node.otherwise ? [`${toTex(node.otherwise)} & \\text{otherwise}`] : []).join(' \\\\ ')}\\end{cases}`;
      }
      case 'sum': case 'prod': return `\\${node.op}_{${TEX_NAME(node.name)}=${toTex(node.from)}}^{${toTex(node.to)}} ${wrap(node.body, 2)}`;
      case 'int': return `\\int_{${toTex(node.from)}}^{${toTex(node.to)}} ${toTex(node.body)}\\,d${TEX_NAME(node.name)}`;
      case 'diff': return `\\frac{d}{d${TEX_NAME(node.name)}} ${LEVEL[node.body.op] === 1 ? `\\left(${toTex(node.body)}\\right)` : toTex(node.body)}`;
      case 'apply': return `${TEX_NAME(node.name)}${"'".repeat(node.primes)}\\left(${node.args.map(toTex).join(',\\ ')}\\right)`;
      case 'call': {
        const inside = node.args.map(toTex).join(',\\ ');
        if (node.fn === 'sqrt') return `\\sqrt{${inside}}`;
        if (node.fn === 'cbrt') return `\\sqrt[3]{${inside}}`;
        if (node.fn === 'nthroot' && node.args[1]) return `\\sqrt[${toTex(node.args[1])}]{${toTex(node.args[0])}}`;
        if (node.fn === 'abs') return `\\left|${inside}\\right|`;
        if (node.fn === 'factorial') return `${wrap(node.args[0], 5)}!`;
        if (node.fn === 'degree') return `${wrap(node.args[0], 5)}^{\\circ}`;
        if (node.fn === 'percent') return `${wrap(node.args[0], 5)}\\%`;
        if (node.fn === 'log' && node.args[1]) return `\\log_{${toTex(node.args[1])}}\\left(${toTex(node.args[0])}\\right)`;
        return `${TEX_FUNCTION.test(node.fn) ? `\\${node.fn}` : `\\operatorname{${node.fn}}`}\\left(${inside}\\right)`;
      }
      default: return '';
    }
  }
  const statementTex = ({ ops, items, limits }) => [toTex(ops.length ? { op: 'rel', ops, items } : items[0]), ...limits.map(toTex)].join('\\ ');

  /* ============================================================
     PART 2. From a tree to a function
     Every compiled tree is { t: 'num' | 'point', list, fixed, run(frame) }. A frame is an array that
     holds the running values, such as x and y. A list applies an operation to each of its members.
     ============================================================ */
  const LANCZOS = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function gamma(z) {
    if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
    const x = z - 1;
    const t = x + 7.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * LANCZOS.reduce((sum, c, i) => sum + c / (x + i + 1), 0.99999999999980993);
  }
  function factorial(n) {
    if (n < 0 && Number.isInteger(n)) return NaN;
    if (!Number.isInteger(n)) return gamma(n + 1);
    if (n > 170) return Infinity;
    let product = 1;
    for (let i = 2; i <= n; i++) product *= i;
    return product;
  }
  const gcd = (a, b) => { let [p, q] = [Math.abs(Math.round(a)), Math.abs(Math.round(b))]; while (q) [p, q] = [q, p % q]; return p; };
  function choose(n, k) {
    if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || k > n) return Number.isInteger(k) && k >= 0 && Number.isInteger(n) ? 0 : NaN;
    let result = 1;
    for (let i = 1; i <= Math.min(k, n - k); i++) result = result * (n - Math.min(k, n - k) + i) / i;
    return Math.round(result);
  }
  /* The real root of a negative number exists for an odd denominator: (-8)^(1/3) is -2. */
  function realPower(b) {
    if (Number.isInteger(b) || !finite(b)) return a => Math.pow(a, b);
    for (let q = 3; q < 100; q += 2) {
      const p = b * q;
      if (Math.abs(p - Math.round(p)) < 1e-9) { const odd = Math.round(p) % 2 !== 0; return a => (a < 0 ? (odd ? -1 : 1) * Math.pow(-a, b) : Math.pow(a, b)); }
    }
    return a => Math.pow(a, b);
  }
  /* sin(pi) should be 0, and tan(pi/2) has no value. */
  const near0 = v => (Math.abs(v) < 1e-15 ? 0 : v);
  const over = (a, b) => (Math.abs(b) < 1e-15 ? NaN : a / b);
  const sin = u => near0(Math.sin(u));
  const cos = u => near0(Math.cos(u));
  const PLAIN = {
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, arcsinh: Math.asinh, arccosh: Math.acosh, arctanh: Math.atanh,
    sqrt: Math.sqrt, cbrt: Math.cbrt, exp: Math.exp, ln: Math.log, abs: Math.abs, sign: Math.sign, floor: Math.floor, ceil: Math.ceil, factorial
  };
  const ANGLE_IN = { sin, cos, tan: u => over(sin(u), cos(u)), sec: u => over(1, cos(u)), csc: u => over(1, sin(u)), cot: u => over(cos(u), sin(u)) };
  const ANGLE_OUT = { arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, arcsec: u => Math.acos(1 / u), arccsc: u => Math.asin(1 / u), arccot: u => Math.PI / 2 - Math.atan(u) };
  const PAIRS = {
    mod: (a, b) => a - b * Math.floor(a / b), gcd, lcm: (a, b) => Math.abs(a * b) / (gcd(a, b) || NaN), nCr: choose, nPr: (n, k) => choose(n, k) * factorial(k),
    nthroot: (a, n) => realPower(1 / n)(a), log: (a, base) => Math.log(a) / Math.log(base), round: (a, d) => { const m = 10 ** Math.round(d); return Math.round(a * m) / m; }
  };
  const mean = v => v.reduce((s, x) => s + x, 0) / v.length;
  const spread = v => { const m = mean(v); return v.reduce((s, x) => s + (x - m) ** 2, 0); };
  const OF_LIST = {
    mean, total: v => v.reduce((s, x) => s + x, 0), length: v => v.length, min: v => Math.min(...v), max: v => Math.max(...v),
    median: v => { const s = v.slice().sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; },
    var: v => spread(v) / (v.length - 1), varp: v => spread(v) / v.length, stdev: v => Math.sqrt(spread(v) / (v.length - 1)), stdevp: v => Math.sqrt(spread(v) / v.length)
  };

  /* Gauss and Kronrod points on [-1, 1]. The rule never touches the ends, so 1/sqrt(x) from 0 is fine. */
  const GK = [
    [0.991455371120812639206854697526329, 0.022935322010529224963732008058970, 0], [0.949107912342758524526189684047851, 0.063092092629978553290700663189204, 0.129484966168869693270611432679082],
    [0.864864423359769072789712788640926, 0.104790010322250183839876322541518, 0], [0.741531185599394439863864773280788, 0.140653259715525918745189590510238, 0.279705391489276667901467771423780],
    [0.586087235467691130294144691693013, 0.169004726639267902826583426598550, 0], [0.405845151377397166906606412076961, 0.190350578064785409913256402421014, 0.381830050505118944950369775488975],
    [0.207784955007898467600689403773245, 0.204432940075298892414161999234649, 0], [0, 0.209482141084727828012999174891714, 0.417959183673469387755102040816327]
  ];
  function integrate(f, from, to) {
    if (from === to) return 0;
    if (from > to) return -integrate(f, to, from);
    if (from === -Infinity && to === Infinity) return integrate(f, from, 0) + integrate(f, 0, to);
    if (to === Infinity) return integrate(t => f(from + t / (1 - t)) / (1 - t) ** 2, 0, 1);
    if (from === -Infinity) return integrate(t => f(to - t / (1 - t)) / (1 - t) ** 2, 0, 1);
    const rule = (a, b) => {
      const [c, h] = [(a + b) / 2, (b - a) / 2];
      let fine = 0;
      let rough = 0;
      GK.forEach(([x, k, g]) => { const v = x ? f(c - h * x) + f(c + h * x) : f(c); fine += k * v; rough += g * v; });
      return [fine * h, Math.abs(fine - rough) * h];
    };
    let budget = 400;
    const solve = (a, b, whole, tolerance, depth) => {
      if (!finite(whole[0])) return NaN;
      if (whole[1] <= Math.max(tolerance, 1e-13 * Math.abs(whole[0])) || depth > 24 || budget-- < 0) return whole[0];
      const m = (a + b) / 2;
      return solve(a, m, rule(a, m), tolerance / 2, depth + 1) + solve(m, b, rule(m, b), tolerance / 2, depth + 1);
    };
    return solve(from, to, rule(from, to), 1e-9, 0);
  }

  /* ----- Derivatives by rule ----- */
  const isNum = (node, v) => node.op === 'num' && node.value === v;
  const plus = (a, b) => (isNum(a, 0) ? b : isNum(b, 0) ? a : { op: 'add', a, b });
  const times = (a, b) => (isNum(a, 0) || isNum(b, 0) ? num(0) : isNum(a, 1) ? b : isNum(b, 1) ? a : { op: 'mul', a, b });
  const minus = a => (isNum(a, 0) ? a : { op: 'neg', a });
  const ratio = (a, b) => (isNum(a, 0) ? a : { op: 'div', a, b });
  const raise = (a, b) => (isNum(b, 1) ? a : { op: 'pow', a, b });
  const call = (fn, ...args) => ({ op: 'call', fn, args });
  const ANGLE = { op: 'angle' };
  const one = num(1);
  const square = u => raise(u, num(2));
  const less = (a, b) => ({ op: 'sub', a, b });
  const SLOPES = {
    sin: u => times(ANGLE, call('cos', u)), cos: u => minus(times(ANGLE, call('sin', u))), tan: u => times(ANGLE, square(call('sec', u))),
    sec: u => times(ANGLE, times(call('sec', u), call('tan', u))), csc: u => minus(times(ANGLE, times(call('csc', u), call('cot', u)))), cot: u => minus(times(ANGLE, square(call('csc', u)))),
    arcsin: u => ratio(one, times(ANGLE, call('sqrt', less(one, square(u))))), arccos: u => minus(ratio(one, times(ANGLE, call('sqrt', less(one, square(u)))))),
    arctan: u => ratio(one, times(ANGLE, plus(one, square(u)))), arccot: u => minus(ratio(one, times(ANGLE, plus(one, square(u))))),
    sinh: u => call('cosh', u), cosh: u => call('sinh', u), tanh: u => ratio(one, square(call('cosh', u))),
    arcsinh: u => ratio(one, call('sqrt', plus(square(u), one))), arccosh: u => ratio(one, call('sqrt', less(square(u), one))), arctanh: u => ratio(one, less(one, square(u))),
    sqrt: u => ratio(one, times(num(2), call('sqrt', u))), cbrt: u => ratio(one, times(num(3), square(call('cbrt', u)))), exp: u => call('exp', u), ln: u => ratio(one, u),
    abs: u => ratio(u, call('abs', u))
  };

  function expand(node, sheet) {
    const definition = sheet.functionNamed(node.name);
    if (definition.params.length !== node.args.length) fail(`${node.name} takes ${definition.params.length} ${definition.params.length === 1 ? 'input' : 'inputs'}.`);
    if (node.primes && definition.params.length !== 1) fail(`${node.name}' needs a function of one input.`);
    let body = definition.body;
    for (let i = 0; i < node.primes; i++) body = derive(body, definition.params[0], sheet);
    return substitute(body, Object.fromEntries(definition.params.map((p, i) => [p, node.args[i]])));
  }

  /* The rate of change of a tree with respect to one name. It has no value where the tree has none. */
  function derive(node, name, sheet) {
    const slope = part => {
      if (part.op === 'apply') return slope(expand(part, sheet));
      if (part.op === 'diff') return slope(derive(part.body, part.name, sheet));
      if (!names(part).has(name)) return num(0);
      const { a, b } = part;
      switch (part.op) {
        case 'var': return one;
        case 'neg': return minus(slope(a));
        case 'add': return plus(slope(a), slope(b));
        case 'sub': return plus(slope(a), minus(slope(b)));
        case 'mul': return plus(times(slope(a), b), times(a, slope(b)));
        case 'div': return names(b).has(name) ? ratio(less(times(slope(a), b), times(a, slope(b))), square(b)) : ratio(slope(a), b);
        case 'pow':
          if (!names(b).has(name)) return times(times(b, raise(a, b.op === 'num' ? num(b.value - 1) : less(b, one))), slope(a));
          if (!names(a).has(name)) return times(times(part, call('ln', a)), slope(b));
          return times(part, plus(times(slope(b), call('ln', a)), ratio(times(b, slope(a)), a)));
        case 'point': return { op: 'point', x: slope(part.x), y: slope(part.y) };
        case 'list': return { op: 'list', items: part.items.map(slope) };
        case 'guard': return { op: 'guard', of: slope(part.of), by: part.by };
        case 'piece': return { op: 'piece', cases: part.cases.map(c => ({ when: c.when, value: slope(c.value) })), otherwise: part.otherwise && slope(part.otherwise) };
        case 'sum': if (!names(part.from).has(name) && !names(part.to).has(name)) return { ...part, body: slope(part.body) }; break;
        case 'int': {
          const end = (limit, sign) => { const rate = slope(limit); const value = times(substitute(part.body, { [part.name]: limit }), rate); return sign < 0 ? minus(value) : value; };
          const inside = part.name !== name && names(part.body).has(name) ? { ...part, body: slope(part.body) } : num(0);
          return plus(plus(end(part.to, 1), end(part.from, -1)), inside);
        }
        case 'call':
          if (/^(?:floor|ceil|round|sign)$/.test(part.fn)) return num(0);
          if (part.fn === 'log') return slope(ratio(call('ln', part.args[0]), call('ln', part.args[1] || num(10))));
          if (SLOPES[part.fn] && part.args.length === 1) return times(SLOPES[part.fn](part.args[0]), slope(part.args[0]));
          break;
        default: break;
      }
      return { op: 'slope', name, body: part };
    };
    const result = slope(node);
    return result.op === 'num' ? result : { op: 'guard', of: result, by: node };
  }

  function lift(args, t, fn) {
    const fixed = args.every(a => a.fixed);
    const f = args.map(a => a.run);
    let run;
    if (args.some(a => a.list)) {
      run = frame => {
        const values = f.map(g => g(frame));
        const n = Math.min(...values.filter((_, i) => args[i].list).map(v => v.length));
        return Array.from({ length: n }, (_, k) => fn(...values.map((v, i) => (args[i].list ? v[k] : v))));
      };
    } else if (f.length === 1) { const [g] = f; run = frame => fn(g(frame)); }
    else if (f.length === 2) { const [g, h] = f; run = frame => fn(g(frame), h(frame)); }
    else run = frame => fn(...f.map(g => g(frame)));
    return { t, list: args.some(a => a.list), fixed, run };
  }

  const holds = { '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b, '=': (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)) };

  /* `scope` gives the place of each running name in the frame. */
  function compile(node, scope, sheet) {
    const go = part => compile(part, scope, sheet);
    const number = (part, what) => { const c = go(part); if (c.t !== 'num' || c.list) fail(`${what} must be a number.`); return c; };
    switch (node.op) {
      case 'num': { const v = node.value; return { t: 'num', list: false, fixed: true, run: () => v }; }
      case 'angle': { const v = sheet.degrees ? Math.PI / 180 : 1; return { t: 'num', list: false, fixed: true, run: () => v }; }
      case 'var': {
        if (node.name in scope) { const slot = scope[node.name]; const types = scope[' types'] || {}; return { t: types[node.name] || 'num', list: false, fixed: false, run: frame => frame[slot] }; }
        const known = sheet.valueOf(node.name);
        return { t: known.t, list: known.list, fixed: true, run: () => known.value };
      }
      case 'neg': { const a = go(node.a); return lift([a], a.t, a.t === 'point' ? p => [-p[0], -p[1]] : v => -v); }
      case 'add': case 'sub': {
        const pair = [go(node.a), go(node.b)];
        if (pair[0].t !== pair[1].t) fail('A point and a number cannot be added.');
        const s = node.op === 'add' ? 1 : -1;
        return lift(pair, pair[0].t, pair[0].t === 'point' ? (p, q) => [p[0] + s * q[0], p[1] + s * q[1]] : s > 0 ? (a, b) => a + b : (a, b) => a - b);
      }
      case 'mul': {
        const [a, b] = [go(node.a), go(node.b)];
        if (a.t === 'point' && b.t === 'point') fail('Two points cannot be multiplied.');
        if (a.t === 'point') return lift([a, b], 'point', (p, k) => [p[0] * k, p[1] * k]);
        if (b.t === 'point') return lift([a, b], 'point', (k, p) => [p[0] * k, p[1] * k]);
        return lift([a, b], 'num', (p, q) => p * q);
      }
      case 'div': {
        const [a, b] = [go(node.a), go(node.b)];
        if (b.t === 'point') fail('Dividing by a point has no meaning.');
        return a.t === 'point' ? lift([a, b], 'point', (p, k) => [p[0] / k, p[1] / k]) : lift([a, b], 'num', (p, q) => p / q);
      }
      case 'pow': {
        const [a, b] = [go(node.a), go(node.b)];
        if (a.t === 'point' || b.t === 'point') fail('A point has no powers.');
        return b.fixed && !b.list ? lift([a], 'num', realPower(b.run([]))) : lift([a, b], 'num', (p, q) => realPower(q)(p));
      }
      case 'point': {
        const pair = [go(node.x), go(node.y)];
        if (pair.some(c => c.t !== 'num')) fail('The coordinates of a point must be numbers.');
        return lift(pair, 'point', (x, y) => [x, y]);
      }
      case 'member': {
        const a = go(node.a);
        if (a.t !== 'point') fail(`Only a point has .${node.key}.`);
        const k = node.key === 'x' ? 0 : 1;
        return lift([a], 'num', p => p[k]);
      }
      case 'list': {
        const parts = node.items.map(go);
        if (parts.some(c => c.list)) fail('A list cannot hold another list.');
        if (new Set(parts.map(c => c.t)).size > 1) fail('A list holds only numbers or only points.');
        return { t: parts.length ? parts[0].t : 'num', list: true, fixed: parts.every(c => c.fixed), run: frame => parts.map(c => c.run(frame)) };
      }
      case 'range': {
        const [from, next, to] = [number(node.from, 'The start'), node.next && number(node.next, 'The second value'), number(node.to, 'The end')];
        return {
          t: 'num', list: true, fixed: from.fixed && to.fixed && (!next || next.fixed),
          run: frame => {
            const start = from.run(frame);
            const step = next ? next.run(frame) - start : Math.sign(to.run(frame) - start) || 1;
            const n = Math.floor((to.run(frame) - start) / step + 1e-9) + 1;
            return finite(n) && n > 0 ? Array.from({ length: Math.min(n, 2000) }, (_, i) => start + i * step) : [];
          }
        };
      }
      case 'index': {
        const [a, b] = [go(node.a), number(node.b, 'The place in a list')];
        if (!a.list) fail('Square brackets pick from a list.');
        return { t: a.t, list: false, fixed: a.fixed && b.fixed, run: frame => { const v = a.run(frame)[b.run(frame) - 1]; return v === undefined ? (a.t === 'point' ? [NaN, NaN] : NaN) : v; } };
      }
      case 'guard': {
        const [of, by] = [go(node.of), go(node.by)];
        const good = v => (Array.isArray(v) ? v.every(finite) : finite(v));
        return { ...of, fixed: of.fixed && by.fixed, run: of.list || of.t === 'point' ? of.run : frame => (good(by.run(frame)) ? of.run(frame) : NaN) };
      }
      case 'rel': {
        const parts = node.items.map(go);
        if (parts.some(c => c.t !== 'num' || c.list)) fail('A condition compares numbers.');
        const f = parts.map(c => c.run);
        const tests = node.ops.map(op => holds[op]);
        return { t: 'bool', list: false, fixed: parts.every(c => c.fixed), run: frame => { let left = f[0](frame); return tests.every((ok, i) => { const right = f[i + 1](frame); const yes = ok(left, right); left = right; return yes; }); } };
      }
      case 'piece': {
        const cases = node.cases.map(c => ({ when: go(c.when), value: go(c.value) }));
        const otherwise = node.otherwise && go(node.otherwise);
        const values = cases.map(c => c.value).concat(otherwise || []);
        if (values.some(v => v.list) || new Set(values.map(v => v.t)).size > 1) fail('Every piece must give the same kind of value.');
        const nothing = values[0].t === 'point' ? [NaN, NaN] : NaN;
        return {
          t: values[0].t, list: false, fixed: values.every(v => v.fixed) && cases.every(c => c.when.fixed),
          run: frame => { const hit = cases.find(c => c.when.run(frame)); return hit ? hit.value.run(frame) : otherwise ? otherwise.run(frame) : nothing; }
        };
      }
      case 'sum': case 'prod': {
        const [from, to] = [number(node.from, 'The first value'), number(node.to, 'The last value')];
        const slot = scope[' size'] || 0;
        const body = compile(node.body, { ...scope, [node.name]: slot, ' size': slot + 1 }, sheet);
        if (body.t !== 'num' || body.list) fail('The terms must be numbers.');
        const add = node.op === 'sum';
        return {
          t: 'num', list: false, fixed: from.fixed && to.fixed && ![...names(node.body)].some(n => n in scope && n !== node.name),
          run: frame => {
            const [a, b] = [Math.round(from.run(frame)), Math.round(to.run(frame))];
            if (!finite(a) || !finite(b) || b - a > 20000) return NaN;
            const inner = frame.slice();
            let result = add ? 0 : 1;
            for (let n = a; n <= b; n++) { inner[slot] = n; const v = body.run(inner); result = add ? result + v : result * v; }
            return result;
          }
        };
      }
      case 'int': {
        const [from, to] = [number(node.from, 'The lower limit'), number(node.to, 'The upper limit')];
        const slot = scope[' size'] || 0;
        const body = compile(node.body, { ...scope, [node.name]: slot, ' size': slot + 1 }, sheet);
        if (body.t !== 'num' || body.list) fail('The integrand must be a number.');
        return {
          t: 'num', list: false, fixed: from.fixed && to.fixed && ![...names(node.body)].some(n => n in scope && n !== node.name),
          run: frame => { const inner = frame.slice(); return integrate(v => { inner[slot] = v; return body.run(inner); }, from.run(frame), to.run(frame)); }
        };
      }
      case 'diff': {
        if (!(node.name in scope)) fail(`d/d${node.name} needs a graph that runs along ${node.name}.`);
        return go(derive(node.body, node.name, sheet));
      }
      /* A rule is missing here, so two short steps to either side give the rate. */
      case 'slope': {
        const body = go(node.body);
        const slot = scope[node.name];
        return {
          t: 'num', list: false, fixed: false,
          run: frame => {
            const inner = frame.slice();
            const at = (v => (finite(v) ? v : 0))(frame[slot]);
            const h = 1e-3 * Math.max(1, Math.abs(at));
            const f = d => { inner[slot] = at + d; return body.run(inner); };
            return (8 * (f(h) - f(-h)) - (f(2 * h) - f(-2 * h))) / (12 * h);
          }
        };
      }
      case 'apply': {
        if (node.primes) return go(expand(node, sheet));
        const definition = sheet.functionNamed(node.name);
        if (definition.params.length !== node.args.length) fail(`${node.name} takes ${definition.params.length} ${definition.params.length === 1 ? 'input' : 'inputs'}.`);
        const args = node.args.map(go);
        const body = sheet.bodyFor(node.name, args.map(a => a.t));
        if (body.list) { if (args.some(a => a.list)) fail('This would make a list of lists.'); const f = args.map(a => a.run); return { ...body, fixed: args.every(a => a.fixed), run: frame => body.run(f.map(g => g(frame))) }; }
        return lift(args, body.t, args.length === 1 ? a => body.run([a]) : (...values) => body.run(values));
      }
      case 'call': return builtin(node, node.args.map(go), sheet);
      default: return fail('This part cannot be read.');
    }
  }

  function builtin(node, args, sheet) {
    const { fn } = node;
    const label = fn === 'factorial' ? 'A factorial' : fn;
    const [first, second] = args;
    if (fn === 'length' && args.length === 1 && first.list) return { t: 'num', list: false, fixed: first.fixed, run: frame => first.run(frame).length };
    if (SHAPES.includes(fn)) fail(`${fn} draws a shape. Write it in a row of its own.`);
    if (fn === 'distance' || fn === 'midpoint') {
      if (args.length !== 2 || args.some(a => a.t !== 'point')) fail(`${fn} needs two points, such as ${fn}((0, 0), (3, 4)).`);
      return fn === 'distance' ? lift(args, 'num', (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])) : lift(args, 'point', (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
    }
    if (args.some(a => a.t !== 'num')) fail(`${label} needs numbers.`);
    if (fn === 'percent') return lift(args, 'num', v => v / 100);
    if (fn === 'degree') return lift(args, 'num', sheet.degrees ? v => v : v => v * Math.PI / 180);
    if (fn === 'sort') { if (!first.list) fail('sort needs a list.'); return { ...first, run: frame => first.run(frame).slice().sort((a, b) => a - b) }; }
    if (fn === 'corr') {
      if (args.length !== 2 || !first.list || !second.list) fail('corr compares two lists.');
      return { t: 'num', list: false, fixed: first.fixed && second.fixed, run: frame => {
        const [p, q] = [first.run(frame), second.run(frame)];
        const [mp, mq] = [mean(p), mean(q)];
        return p.reduce((s, v, i) => s + (v - mp) * (q[i] - mq), 0) / Math.sqrt(spread(p) * spread(q));
      } };
    }
    if (OF_LIST[fn]) {
      const combine = OF_LIST[fn];
      if (args.length === 1 && first.list) return { t: 'num', list: false, fixed: first.fixed, run: frame => combine(first.run(frame)) };
      if (args.length > 1) return lift(args, 'num', (...values) => combine(values));
      return fail(`${fn} needs a list, such as ${fn}([1, 2, 3]).`);
    }
    const turn = sheet.degrees ? Math.PI / 180 : 1;
    if (args.length === 1) {
      if (ANGLE_IN[fn]) { const g = ANGLE_IN[fn]; return lift(args, 'num', turn === 1 ? g : v => g(v * turn)); }
      if (ANGLE_OUT[fn]) { const g = ANGLE_OUT[fn]; return lift(args, 'num', turn === 1 ? g : v => g(v) / turn); }
      if (PLAIN[fn]) return lift(args, 'num', PLAIN[fn]);
      if (fn === 'log') return lift(args, 'num', Math.log10);
      if (fn === 'round') return lift(args, 'num', Math.round);
    }
    if (args.length === 2) {
      if (fn === 'arctan') return lift(args, 'num', (y, x) => Math.atan2(y, x) / turn);
      if (PAIRS[fn]) return lift(args, 'num', PAIRS[fn]);
    }
    return fail(`${label} takes ${PAIRS[fn] && fn !== 'log' && fn !== 'round' ? 'two inputs' : 'one input'}.`);
  }

  /* ============================================================
     PART 3. The sheet: what each row means
     ============================================================ */
  const show = (v, digits = 6) => {
    /* A division by zero has no value, and neither has a number too large to hold. */
    if (!finite(v)) return 'undefined';
    const size = Math.abs(v);
    let text;
    if (size !== 0 && (size >= 1e7 || size < 1e-4)) { const [m, e] = v.toExponential(digits - 2).split('e'); text = `${Number(m)} × 10^${Number(e)}`; }
    else text = String(Number(v.toPrecision(digits)));
    return text.replace(/-/g, '−');
  };
  const plainNumber = v => String(Number(Number(v).toPrecision(8)));

  /* rows: [{ id, text }] or [{ id, columns: [{ name, cells }] }]. Returns what each row draws or reports. */
  function readSheet(rows, options = {}) {
    const functions = new Map();
    const variables = new Map();
    const problems = new Map();
    const results = {};
    const heads = new Map();
    const claim = (map, name, entry) => {
      if (functions.has(name) || variables.has(name)) problems.set(entry.id, `${name.replace('_', '')} is already defined in another row.`);
      else map.set(name, entry);
    };
    const formulas = rows.filter(row => typeof row.text === 'string' && row.text.trim() && !/^\s*["“]/.test(row.text));
    formulas.forEach(row => {
      const head = heading(row.text);
      if (!head || (!head.params && ['x', 'y', 'r', 'theta'].includes(head.name))) return;
      if (head.name in CONSTANTS) { problems.set(row.id, `${head.name === 'e' ? 'e' : GREEK[head.name]} already has a fixed value. Choose another letter.`); return; }
      heads.set(row.id, head);
      claim(head.params ? functions : variables, head.name, { id: row.id, params: head.params });
    });
    rows.filter(row => row.columns).forEach(row => row.columns.forEach((column, k) => {
      const name = column.name.trim().replace(/^([A-Za-z])(\d+)$/, '$1_$2').replace(/_\{(\w+)\}/, '_$1');
      if (/^[A-Za-z](?:_\w+)?$/.test(name) && !['x', 'y'].includes(name)) claim(variables, name, { id: row.id, column: k });
    }));

    const known = new Set(functions.keys());
    const trees = new Map();
    const read = text => parse(text, known);
    formulas.forEach(row => { try { trees.set(row.id, read(row.text)); } catch (error) { trees.set(row.id, error); } });
    const treeOf = id => { const tree = trees.get(id); if (tree instanceof Error) throw tree; return tree; };
    const unready = name => fail(`${GREEK[name] || name.replace('_', '')} depends on a row with a problem.`);

    /* A fitted model gives values to the letters that no other row defines. */
    const fits = new Map();
    trees.forEach((tree, id) => {
      if (tree instanceof Error || tree.ops[0] !== '~') return;
      const params = [...names(tree.items[1])].filter(n => !variables.has(n) && !(n in CONSTANTS));
      params.forEach(name => { if (!variables.has(name)) variables.set(name, { id, fit: name }); });
      fits.set(id, params);
    });

    const values = new Map();
    const busy = new Set();
    const bodies = new Map();
    const sheet = {
      degrees: !!options.degrees,
      functionNamed(name) {
        const entry = functions.get(name);
        if (!entry) fail(`${name} is not defined yet.`);
        const tree = trees.get(entry.id);
        if (tree instanceof Error || tree.ops.length !== 1) unready(name);
        const body = tree.limits.reduce((of, limit) => ({ op: 'piece', cases: [{ when: limit.cases[0].when, value: of }], otherwise: null }), tree.items[1]);
        return { params: entry.params, body };
      },
      bodyFor(name, types) {
        const key = `${name}|${types}`;
        if (bodies.has(key)) return bodies.get(key);
        if (busy.has(key)) fail(`${name} refers to itself.`);
        busy.add(key);
        try {
          const { params, body } = sheet.functionNamed(name);
          const scope = Object.fromEntries(params.map((p, i) => [p, i]));
          scope[' types'] = Object.fromEntries(params.map((p, i) => [p, types[i]]));
          scope[' size'] = params.length;
          missing([body], params);
          const compiled = compile(body, scope, sheet);
          bodies.set(key, compiled);
          return compiled;
        } finally { busy.delete(key); }
      },
      valueOf(name) {
        if (values.has(name)) return values.get(name);
        const entry = variables.get(name);
        if (!entry) { if (name in CONSTANTS) return { t: 'num', list: false, value: CONSTANTS[name] }; return fail(`${GREEK[name] || name.replace('_', '')} has no value yet.`, { missing: [name] }); }
        if (busy.has(name)) fail(`${GREEK[name] || name.replace('_', '')} refers to itself.`);
        busy.add(name);
        try {
          let result;
          if (entry.column !== undefined) result = { t: 'num', list: true, value: columnValues(rows.find(r => r.id === entry.id), entry.column) };
          else if (entry.fit) { const fit = fitOf(entry.id); result = { t: 'num', list: false, value: fit.values[entry.fit] }; }
          else {
            const tree = trees.get(entry.id);
            if (tree instanceof Error) unready(name);
            missing([tree.items[1]], []);
            const compiled = compile(tree.items[1], {}, sheet);
            result = { t: compiled.t, list: compiled.list, value: compiled.run([]) };
          }
          values.set(name, result);
          return result;
        } finally { busy.delete(name); }
      }
    };

    /* Names without a value. The screen offers a slider for each. */
    function missing(trees_, allowed) {
      const lost = [...new Set(trees_.flatMap(tree => [...names(tree)]))].filter(n => !allowed.includes(n) && !variables.has(n) && !(n in CONSTANTS));
      if (!lost.length) return;
      if (lost.some(n => n === 'X' || n === 'Y')) fail('Write x and y as small letters.');
      const plane = lost.filter(n => PLANE.includes(n));
      if (plane.length) fail(`${GREEK[plane[0]] || plane[0]} cannot stand here.`);
      fail(`${lost.map(n => GREEK[n] || n.replace('_', '')).join(', ')} ${lost.length === 1 ? 'has' : 'have'} no value yet.`, { missing: lost });
    }

    function columnValues(row, k) {
      const column = row.columns[k];
      const typed = /^[A-Za-z](?:_\w+|\d+)?$/.test(column.name.trim().replace(/[{}]/g, ''));
      if (!typed) {
        const tree = read(column.name);
        const compiled = compile(tree.items[0], {}, sheet);
        const v = compiled.run([]);
        return compiled.list ? v : row.columns[0].cells.map(() => v);
      }
      return column.cells.map(cell => {
        if (!String(cell).trim()) return NaN;
        try { const compiled = compile(read(String(cell)).items[0], {}, sheet); return compiled.t === 'num' && !compiled.list ? compiled.run([]) : NaN; } catch (error) { return NaN; }
      });
    }

    const fitted = new Map();
    function fitOf(id) {
      if (fitted.has(id)) return fitted.get(id);
      const tree = treeOf(id);
      const params = fits.get(id);
      const target = compile(tree.items[0], {}, sheet);
      const scope = Object.fromEntries(params.map((p, i) => [p, i]));
      scope[' size'] = params.length;
      const model = compile(tree.items[1], scope, sheet);
      if (!target.list || !model.list) fail('A fit compares two columns of a table, such as y1 ~ m x1 + b.');
      const goal = target.run([]);
      const kept = goal.map((_, i) => i).filter(i => finite(goal[i]));
      const best = fitModel(p => model.run(p), goal, kept, params.length);
      if (!best) fail(`The fit needs at least ${params.length} complete rows.`);
      const result = { values: Object.fromEntries(params.map((p, i) => [p, best.p[i]])), r2: best.r2 };
      fitted.set(id, result);
      return result;
    }

    const angleFull = options.degrees ? 360 : 2 * Math.PI;
    formulas.forEach(row => {
      if (problems.has(row.id)) { results[row.id] = { type: 'error', message: problems.get(row.id) }; return; }
      let tex = '';
      try {
        const tree = treeOf(row.id);
        tex = statementTex(tree);
        results[row.id] = { ...meaning(row, tree, heads.get(row.id)), tex };
      } catch (error) {
        if (!(error instanceof GraphError) && !(error instanceof RangeError)) throw error;
        results[row.id] = { type: 'error', message: error instanceof RangeError ? 'This row is too deeply nested.' : error.message, missing: error.missing || [], tex };
      }
    });
    rows.filter(row => row.columns).forEach(row => {
      if (problems.has(row.id)) { results[row.id] = { type: 'error', message: problems.get(row.id) }; return; }
      try {
        const columns = row.columns.map((_, k) => columnValues(row, k));
        results[row.id] = { type: 'table', values: columns, series: columns.slice(1).map(ys => ys.map((y, i) => [columns[0][i], y]).filter(p => p.every(finite))) };
      } catch (error) { if (!(error instanceof GraphError)) throw error; results[row.id] = { type: 'error', message: error.message, missing: error.missing || [] }; }
    });
    rows.filter(row => typeof row.text === 'string' && !results[row.id]).forEach(row => { results[row.id] = /^\s*["“]/.test(row.text) ? { type: 'note', text: row.text.replace(/^\s*["“]\s*/, '') } : { type: 'empty' }; });
    return results;

    /* ----- One row ----- */
    function meaning(row, tree, head) {
      const { ops, items, limits } = tree;
      if (ops.includes('~')) {
        if (ops.length > 1) fail('A fit has one ~ sign.');
        const fit = fitOf(row.id);
        const xs = [...names(tree.items[1])].filter(n => variables.has(n) && sheet.valueOf(n).list);
        let f = null;
        if (xs.length === 1) { const swapped = substitute(items[1], { [xs[0]]: { op: 'var', name: 'x' } }); const c = compile(swapped, { x: 0, ' size': 1 }, sheet); if (!c.list && c.t === 'num') f = running(c); }
        return { type: 'fit', params: Object.entries(fit.values), r2: fit.r2, ...(f ? { draw: [{ kind: 'curve', axis: 'x', f }] } : {}) };
      }
      const conditions = limits.map(limit => { if (limit.cases.length !== 1 || limit.otherwise || !isNum(limit.cases[0].value, 1)) fail('Braces at the end hold one condition, such as {x > 0}.'); return limit.cases[0].when; });

      if (head && head.params) {
        const { params, body } = sheet.functionNamed(head.name);
        missing([body], params);
        if (params.length !== 1) { compile(body, { ...Object.fromEntries(params.map((p, i) => [p, i])), ' size': params.length }, sheet); return { type: 'function', name: head.name }; }
        const compiled = compile(body, { [params[0]]: 0, ' size': 1 }, sheet);
        if (compiled.t === 'point') return { type: 'function', name: head.name };
        return { type: 'curve', name: head.name, draw: curves(compiled, 'x', body, params[0]) };
      }
      if (head) {
        if (conditions.length) fail('A value has no condition.');
        const free = [...names(items[1])].filter(n => PLANE.includes(n) && !variables.has(n));
        if (free.length) fail(`To define a function, write ${head.name.replace('_', '')}(${GREEK[free[0]] || free[0]}) = ...`);
        const right = items[1];
        const literal = right.op === 'num' || (right.op === 'neg' && right.a.op === 'num');
        const known_ = sheet.valueOf(head.name);
        if (literal) return { type: 'slider', name: head.name, value: known_.value };
        return { type: 'value', name: head.name, ...known_, ...(known_.t === 'point' ? { draw: [{ kind: 'points', points: known_.list ? known_.value : [known_.value], drag: known_.list ? null : grips(right), label: known_.list ? null : head.name.replace('_', '') }] } : {}) };
      }

      const plane = PLANE.filter(n => !variables.has(n));
      const used = new Set([...items, ...conditions].flatMap(item => [...names(item)]).filter(n => plane.includes(n)));
      const has = (node, name) => names(node).has(name) && plane.includes(name);
      missing([...items, ...conditions], plane);

      if (!ops.length) {
        const [only] = items;
        if (only.op === 'call' && SHAPES.includes(only.fn)) {
          const parts = only.args.map(arg => compile(arg, {}, sheet));
          const points = parts.flatMap(c => (c.t !== 'point' ? fail(`${only.fn} needs points, such as ${only.fn}((0, 0), (4, 0)${only.fn === 'polygon' ? ', (0, 3)' : ''}).`) : c.list ? c.run([]) : [c.run([])]));
          if (points.length < (only.fn === 'polygon' ? 3 : 2)) fail(only.fn === 'polygon' ? 'A polygon needs three corners or more.' : 'A segment needs two points.');
          return { type: 'shape', draw: [{ kind: 'shape', points, closed: only.fn === 'polygon' }] };
        }
        const isPoint = shapeOf(only) === 'point';
        if (isPoint) {
          if (used.has('x') || used.has('y')) fail('Use t for a moving point, such as (cos t, sin t).');
          if (used.has('t')) {
            const domain = span(conditions, 't') || [0, angleFull];
            const c = compile(only, { t: 0, ' size': 1 }, sheet);
            return { type: 'curve', domain, draw: family(c, i => ({ kind: 'path', f: t => (i === null ? c.run([t]) : c.run([t])[i]), domain })) };
          }
          const c = compile(only, {}, sheet);
          const v = c.run([]);
          return { type: 'points', t: 'point', list: c.list, value: v, draw: [{ kind: 'points', points: c.list ? v : [v], drag: c.list ? null : grips(only) }] };
        }
        if (used.has('y')) fail('Compare it with something, such as x + y = 3.');
        if (used.has('theta')) return polar(only, conditions);
        if (used.has('x')) return explicit(only, 'x', conditions);
        if (used.has('t')) fail('Use x for a graph, or write a point such as (t, t^2).');
        if (conditions.length) fail('A value has no condition.');
        const c = compile(only, {}, sheet);
        return { type: 'value', t: c.t, list: c.list, value: c.run([]) };
      }

      const [left, right] = items;
      const single = ops.length === 1;
      const isName = (node, name) => node.op === 'var' && node.name === name && plane.includes(name);
      if (single && ops[0] === '=') {
        if (isName(left, 'y') && !has(right, 'y') && !has(right, 'theta') && !has(right, 'r')) return explicit(right, 'x', conditions);
        if (isName(right, 'y') && !has(left, 'y') && !has(left, 'theta') && !has(left, 'r')) return explicit(left, 'x', conditions);
        if (isName(left, 'x') && !has(right, 'x') && !has(right, 'theta') && !has(right, 'r')) return explicit(right, 'y', conditions);
        if (isName(right, 'x') && !has(left, 'x') && !has(left, 'theta') && !has(left, 'r')) return explicit(left, 'y', conditions);
        if (isName(left, 'r') && !has(right, 'r') && !used.has('x') && !used.has('y')) return polar(right, conditions);
      }
      if (used.has('t')) fail('Use t only in a moving point, such as (cos t, sin t).');
      if (!used.size) { const c = compile({ op: 'rel', ops, items }, {}, sheet); return { type: 'truth', value: c.run([]) }; }
      const turnAxes = node => substitute(node, {
        ...(plane.includes('r') ? { r: call('sqrt', plus(square({ op: 'var', name: 'x' }), square({ op: 'var', name: 'y' }))) } : {}),
        ...(plane.includes('theta') ? { theta: call('arctan', { op: 'var', name: 'y' }, { op: 'var', name: 'x' }) } : {})
      });
      const flat = items.map(turnAxes);
      const rules = conditions.map(turnAxes);
      const scope = { x: 0, y: 1, ' size': 2 };
      const mask = rules.length ? allOf(rules.map(rule => compile(rule, scope, sheet))) : null;
      if (ops.every(op => op === '=')) {
        const draw = [];
        for (let i = 0; i < ops.length; i++) {
          const c = compile({ op: 'sub', a: flat[i], b: flat[i + 1] }, scope, sheet);
          if (c.t !== 'num') fail('An equation compares numbers.');
          draw.push(...family(c, k => ({ kind: 'level', F: at2(c, k), mask })));
        }
        return { type: 'relation', draw };
      }
      if (ops.includes('=')) fail('Write either an equation or an inequality in one row.');
      /* A positive value of every gap marks the region. */
      const gaps = [...pairsOf(ops, flat), ...rules.flatMap(rule => pairsOf(rule.ops.filter(op => op !== '='), rule.items))];
      const compiled = gaps.map(gap => compile(gap.node, scope, sheet));
      if (compiled.some(c => c.list || c.t !== 'num')) fail('An inequality compares numbers.');
      const runs = compiled.map(c => at2(c, null));
      const F = (x, y) => { let least = Infinity; for (const run of runs) { const v = run(x, y); if (Number.isNaN(v)) return NaN; if (v < least) least = v; } return least; };
      const borders = ops.map((op, i) => {
        const dashed = op === '<' || op === '>';
        const others = runs.filter((_, k) => k !== i);
        const inside = others.length ? (x, y) => others.every(run => run(x, y) >= -1e-9) : null;
        const [p, q] = [flat[i], flat[i + 1]];
        const side = isName(p, 'y') && !has(q, 'y') ? q : isName(q, 'y') && !has(p, 'y') ? p : null;
        if (side) { const c = compile(side, { x: 0, ' size': 1 }, sheet); return { kind: 'curve', axis: 'x', f: running(c), dashed, mask: inside }; }
        return { kind: 'level', F: runs[i], dashed, mask: inside };
      });
      return { type: 'region', draw: [{ kind: 'region', F }, ...borders] };
    }

    function pairsOf(ops, items) { return ops.map((op, i) => ({ node: /^</.test(op) ? less(items[i + 1], items[i]) : less(items[i], items[i + 1]) })); }
    function allOf(tests) { const frame = [0, 0]; return (x, y) => { frame[0] = x; frame[1] = y; return tests.every(test => test.run(frame)); }; }
    function running(c, i = null) { const frame = [0]; return i === null ? v => { frame[0] = v; return c.run(frame); } : v => { frame[0] = v; const all = c.run(frame); return i < all.length ? all[i] : NaN; }; }
    function at2(c, i) { const frame = [0, 0]; return i === null ? (x, y) => { frame[0] = x; frame[1] = y; return c.run(frame); } : (x, y) => { frame[0] = x; frame[1] = y; return c.run(frame)[i]; }; }
    /* A list in a formula draws one curve for each member. */
    function family(c, make) {
      if (!c.list) return [make(null)];
      const n = Math.min(40, c.run([1, 1]).length);
      return Array.from({ length: n }, (_, i) => make(i));
    }
    function curves(c, axis, tree, name) {
      if (c.t !== 'num') fail('This graph needs a number for each input.');
      const holes = c.list ? [] : denominators(tree, sheet).map(d => { try { return running(compile(d, { [name]: 0, ' size': 1 }, sheet)); } catch (error) { return null; } }).filter(Boolean);
      return family(c, i => ({ kind: 'curve', axis, f: running(c, i), holes }));
    }
    function explicit(tree, name, conditions) {
      const other = conditions.flatMap(c => [...names(c)]).find(n => n !== name && PLANE.includes(n) && !variables.has(n));
      let body = tree;
      if (other === (name === 'x' ? 'y' : 'x')) {
        /* A condition on the output, such as {y > 0}, reads the formula itself. */
        body = conditions.reduce((of, when) => ({ op: 'piece', cases: [{ when: substitute(when, { [other]: tree }), value: of }], otherwise: null }), tree);
      } else { if (other) fail(`${GREEK[other] || other} cannot stand in this condition.`); body = conditions.reduce((of, when) => ({ op: 'piece', cases: [{ when, value: of }], otherwise: null }), tree); }
      const c = compile(conditions.length ? body : tree, { [name]: 0, ' size': 1 }, sheet);
      return { type: 'curve', draw: curves(c, name, tree, name) };
    }
    function polar(tree, conditions) {
      const c = compile(tree, { theta: 0, ' size': 1 }, sheet);
      if (c.t !== 'num') fail('r must be a number.');
      const domain = span(conditions, 'theta') || [0, 6 * angleFull];
      const turn = options.degrees ? Math.PI / 180 : 1;
      return { type: 'curve', domain, draw: family(c, i => { const r = running(c, i); return { kind: 'path', polar: true, domain, f: a => { const d = r(a); return [d * Math.cos(a * turn), d * Math.sin(a * turn)]; } }; }) };
    }
    /* {0 <= t <= 2pi} gives the ends of a run. */
    function span(conditions, name) {
      if (!conditions.length) return null;
      let [low, high] = [-Infinity, Infinity];
      conditions.forEach(({ ops, items }) => ops.forEach((op, i) => {
        const [p, q] = [items[i], items[i + 1]];
        const [v, up] = p.op === 'var' && p.name === name ? [q, /^</.test(op)] : q.op === 'var' && q.name === name ? [p, /^>/.test(op)] : fail(`Write the range as {0 <= ${GREEK[name] || name} <= 5}.`);
        const end = compile(v, {}, sheet).run([]);
        if (up) high = Math.min(high, end); else low = Math.max(low, end);
      }));
      if (!finite(low)) low = Math.min(0, high);
      if (!finite(high)) high = Math.max(low, 0) + angleFull;
      if (!(high > low)) fail('The range is empty.');
      return [low, high];
    }
    function shapeOf(tree) { const scope = { x: 0, y: 1, t: 2, theta: 3, r: 4, ' size': 5 }; Object.keys(scope).forEach(k => { if (variables.has(k)) delete scope[k]; }); return compile(tree, scope, sheet).t; }
    /* What a drag of a point changes: its own number, or the slider that sets it. */
    function grips(node) {
      const both = node.op === 'point' ? [grip(node.x), grip(node.y)] : [];
      return both.some(Boolean) ? both : null;
    }
    function grip(node) {
      if (node.op === 'num' || (node.op === 'neg' && node.a.op === 'num')) return { literal: true };
      if (node.op !== 'var') return null;
      const entry = variables.get(node.name);
      if (!entry || entry.column !== undefined || entry.fit) return null;
      const right = trees.get(entry.id) instanceof Error ? null : trees.get(entry.id).items[1];
      return right && (right.op === 'num' || (right.op === 'neg' && right.a.op === 'num')) ? { row: entry.id, name: node.name } : null;
    }
  }

  /* Every divisor in a tree. Where one is zero, the curve may have a hole. */
  function denominators(tree, sheet, found = [], depth = 0) {
    if (!tree || depth > 40) return found;
    if (tree.op === 'apply') { try { denominators(expand(tree, sheet), sheet, found, depth + 1); } catch (error) { /* the row reports it */ } return found; }
    if (tree.op === 'div' && tree.b.op !== 'num') found.push(tree.b);
    if (!BINDS.includes(tree.op) && tree.op !== 'diff') mapParts(tree, part => { denominators(part, sheet, found, depth + 1); return part; });
    return found;
  }

  /* Least squares by Levenberg and Marquardt, from several starts. */
  function fitModel(model, goal, kept, size) {
    if (kept.length < size || !kept.length) return null;
    const error = p => { const v = model(p); let sum = 0; for (const i of kept) { const d = goal[i] - v[i]; if (!finite(d)) return Infinity; sum += d * d; } return sum; };
    const starts = [1, 0.1, -1, 3].map(v => Array(size).fill(v)).concat([Array.from({ length: size }, (_, i) => (i % 2 ? 0.5 : 2)), Array.from({ length: size }, (_, i) => (i % 2 ? 2 : 0.5))]);
    const centre = mean(kept.map(i => goal[i]));
    const total = kept.reduce((s, i) => s + (goal[i] - centre) ** 2, 0);
    let best = null;
    for (const start of starts) {
      let p = start.slice();
      let now = error(p);
      if (!finite(now)) continue;
      let damp = 1e-3;
      for (let round = 0; round < 200 && size; round++) {
        const base = model(p);
        const J = p.map((v, k) => { const h = 1e-6 * Math.max(1, Math.abs(v)); const q = p.slice(); q[k] += h; const up = model(q); return kept.map(i => (up[i] - base[i]) / h); });
        const rest = kept.map(i => goal[i] - base[i]);
        const A = J.map(a => J.map(b => a.reduce((s, v, i) => s + v * b[i], 0)));
        const g = J.map(a => a.reduce((s, v, i) => s + v * rest[i], 0));
        let better = false;
        for (let tries = 0; tries < 12 && !better; tries++) {
          const step = solve(A.map((r, i) => r.map((v, j) => (i === j ? v * (1 + damp) + 1e-12 : v))), g);
          const q = step && p.map((v, i) => v + step[i]);
          const then = q ? error(q) : Infinity;
          if (then < now) { better = now - then > 1e-15 * (1 + now); p = q; now = then; damp = Math.max(damp / 9, 1e-12); if (!better) break; } else damp *= 6;
        }
        if (!better) break;
      }
      if (!best || now < best.now - 1e-12) best = { p, now };
      if (total > 0 && now / total < 1e-10) break;
    }
    if (!best) return null;
    return { p: best.p.map(v => { const near = Number(v.toPrecision(9)); return Math.abs(near - v) < 1e-7 * Math.max(1, Math.abs(v)) ? near : v; }), r2: total ? 1 - best.now / total : 1 };
  }
  function solve(matrix, right) {
    const n = right.length;
    const m = matrix.map((row, i) => [...row, right[i]]);
    for (let c = 0; c < n; c++) {
      let top = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[top][c])) top = r;
      if (!(Math.abs(m[top][c]) > 1e-300)) return null;
      [m[c], m[top]] = [m[top], m[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const k = m[r][c] / m[c][c]; for (let j = c; j <= n; j++) m[r][j] -= k * m[c][j]; }
    }
    return m.map((row, i) => row[n] / row[i]);
  }

  /* ============================================================
     PART 4. Curves, regions, and special points
     ============================================================ */
  /* Splits the gap between two samples until it closes, which shows a steep curve, or stays open, which shows a break. */
  function breakBetween(f, a0, fa0, b0, fb0) {
    let [a, fa, b, fb] = [a0, fa0, b0, fb0];
    const start = Math.abs(fb - fa);
    for (let i = 0; i < 50; i++) {
      const m = (a + b) / 2;
      if (m <= a || m >= b) break;
      const fm = f(m);
      if (!finite(fm)) return { a, fa, b, fb };
      if (Math.abs(fm - fa) > Math.abs(fb - fm)) { b = m; fb = fm; } else { a = m; fa = fm; }
      if (Math.abs(fb - fa) < start * 1e-3) return null;
    }
    return Math.abs(fb - fa) > start * 0.02 ? { a, fa, b, fb } : null;
  }
  /* The last input with a value, between one that has a value and one that has none. */
  function edgeOf(f, good, bad) {
    let [a, b] = [good, bad];
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (finite(f(m))) a = m; else b = m; }
    return a;
  }

  /* Unbroken pieces of v = f(u). `unit` is the height of one pixel. */
  function sampleCurve(f, from, to, count, unit) {
    const lines = [];
    let line = [];
    const close = () => { if (line.length) lines.push(line); line = []; };
    let u = from;
    let v = f(u);
    if (finite(v)) line.push([u, v]);
    for (let i = 1; i <= count; i++) {
      const u2 = from + (to - from) * i / count;
      const v2 = f(u2);
      if (finite(v) && finite(v2)) {
        const cut = Math.abs(v2 - v) > 3 * unit ? breakBetween(f, u, v, u2, v2) : null;
        if (cut) { line.push([cut.a, cut.fa]); close(); line.push([cut.b, cut.fb]); }
        line.push([u2, v2]);
      } else if (finite(v)) { const e = edgeOf(f, u, u2); line.push([e, f(e)]); close(); }
      else if (finite(v2)) { const e = edgeOf(f, u2, u); line.push([e, f(e)], [u2, v2]); }
      u = u2;
      v = v2;
    }
    close();
    return lines;
  }

  /* Pieces of a path t -> [x, y], cut where it jumps by more than `leap`. */
  function samplePath(f, [from, to], count, leap) {
    const lines = [];
    let line = [];
    let last = null;
    const add = (t, p, depth) => {
      const ok = p.every(finite);
      if (ok && last && last.ok) {
        const d = Math.hypot(p[0] - last.p[0], p[1] - last.p[1]);
        if (d > leap && depth < 9) { const m = (last.t + t) / 2; add(m, f(m), depth + 1); add(t, p, depth + 1); return; }
        if (d > leap * 8) { lines.push(line); line = []; }
      }
      if (!ok && line.length) { lines.push(line); line = []; }
      if (ok) line.push(p);
      last = { t, p, ok };
    };
    for (let i = 0; i <= count; i++) { const t = from + (to - from) * i / count; add(t, f(t), 0); }
    if (line.length) lines.push(line);
    return lines;
  }

  function gridOf(F, view, cols, rows) {
    const grid = new Float64Array((cols + 1) * (rows + 1));
    const dx = (view.right - view.left) / cols;
    const dy = (view.top - view.bottom) / rows;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) grid[j * (cols + 1) + i] = F(view.left + i * dx, view.bottom + j * dy);
    return { grid, dx, dy, x: i => view.left + i * dx, y: j => view.bottom + j * dy, at: (i, j) => grid[j * (cols + 1) + i] };
  }

  /* The curve F(x, y) = 0 as joined lines, by marching squares. */
  function levelLines(F, view, cols, rows, mask) {
    const g = gridOf(F, view, cols, rows);
    const cuts = new Map();
    const cut = (i, j, i2, j2) => {
      const key = `${i},${j},${i2},${j2}`;
      if (cuts.has(key)) return cuts.get(key);
      const [p, q] = [g.at(i, j), g.at(i2, j2)];
      let result = null;
      if (finite(p) && finite(q) && (p < 0) !== (q < 0)) {
        let [lo, hi, flo] = [0, 1, p];
        const [x0, y0, x1, y1] = [g.x(i), g.y(j), g.x(i2), g.y(j2)];
        const at = s => F(x0 + (x1 - x0) * s, y0 + (y1 - y0) * s);
        for (let n = 0; n < 12; n++) { const m = (lo + hi) / 2; const v = at(m); if ((v < 0) === (flo < 0)) { lo = m; flo = v; } else hi = m; }
        const s = (lo + hi) / 2;
        /* Across a pole the value grows instead of closing in on zero. */
        const v = Math.abs(at(s));
        if (v <= Math.max(Math.abs(p), Math.abs(q)) * 0.6) result = { key, x: x0 + (x1 - x0) * s, y: y0 + (y1 - y0) * s };
      }
      cuts.set(key, result);
      return result;
    };
    const links = new Map();
    const join = (p, q) => {
      if (!p || !q || (mask && !mask((p.x + q.x) / 2, (p.y + q.y) / 2))) return;
      [[p, q], [q, p]].forEach(([a, b]) => { if (!links.has(a.key)) links.set(a.key, { p: a, to: [] }); links.get(a.key).to.push(b.key); });
    };
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const s = [g.at(i, j), g.at(i + 1, j), g.at(i + 1, j + 1), g.at(i, j + 1)];
      const signs = s.map(v => v < 0);
      if (s.every(finite) && signs.every(v => v === signs[0])) continue;
      const found = [cut(i, j, i + 1, j), cut(i + 1, j, i + 1, j + 1), cut(i, j + 1, i + 1, j + 1), cut(i, j, i, j + 1)];
      const real = found.filter(Boolean);
      if (real.length === 2) join(real[0], real[1]);
      else if (real.length === 4) {
        const middle = F(g.x(i) + g.dx / 2, g.y(j) + g.dy / 2) < 0;
        if (middle === signs[0]) { join(found[0], found[1]); join(found[2], found[3]); } else { join(found[0], found[3]); join(found[1], found[2]); }
      }
    }
    const lines = [];
    const walk = key => {
      const line = [];
      let now = key;
      while (now) {
        const link = links.get(now);
        line.push([link.p.x, link.p.y]);
        const next = link.to.pop();
        if (!next) break;
        const back = links.get(next).to;
        back.splice(back.indexOf(now), 1);
        now = next;
      }
      if (line.length > 1) lines.push(line);
    };
    links.forEach((link, key) => { if (link.to.length === 1) walk(key); });
    links.forEach((link, key) => { while (link.to.length) walk(key); });
    return lines;
  }

  /* The area with F >= 0 as polygons. Full cells of a row join into one strip. */
  function regionShapes(F, view, cols, rows) {
    const g = gridOf(F, view, cols, rows);
    const value = (i, j) => { const v = g.at(i, j); return Number.isNaN(v) ? -Infinity : v; };
    const shapes = [];
    for (let j = 0; j < rows; j++) {
      let start = -1;
      for (let i = 0; i <= cols; i++) {
        const corners = i < cols ? [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]] : [];
        const v = corners.map(c => value(...c));
        const full = corners.length && v.every(n => n >= 0);
        if (full) { if (start < 0) start = i; continue; }
        if (start >= 0) { shapes.push([[g.x(start), g.y(j)], [g.x(i), g.y(j)], [g.x(i), g.y(j + 1)], [g.x(start), g.y(j + 1)]]); start = -1; }
        if (!corners.length || v.every(n => n < 0)) continue;
        const shape = [];
        corners.forEach((c, k) => {
          const n = (k + 1) % 4;
          if (v[k] >= 0) shape.push([g.x(c[0]), g.y(c[1])]);
          if ((v[k] >= 0) !== (v[n] >= 0)) {
            const s = finite(v[k]) && finite(v[n]) ? v[k] / (v[k] - v[n]) : v[k] >= 0 ? 0 : 1;
            const d = corners[n];
            shape.push([g.x(c[0]) + (g.x(d[0]) - g.x(c[0])) * s, g.y(c[1]) + (g.y(d[1]) - g.y(c[1])) * s]);
          }
        });
        if (shape.length > 2) shapes.push(shape);
      }
    }
    return shapes;
  }

  /* A root such as 1.9999999998 becomes 2 when 2 fits at least as well. */
  function tidy(u, miss) {
    for (const digits of [3, 6, 9]) { const near = Number(u.toFixed(digits)); if (miss(near) <= Math.max(miss(u), 1e-11)) return near + 0; }
    return u;
  }
  function rootBetween(f, a0, b0) {
    let [a, b, fa] = [a0, b0, f(a0)];
    if (fa === 0) return a;
    for (let i = 0; i < 80; i++) { const m = (a + b) / 2; const v = f(m); if (v === 0) return m; if ((v < 0) === (fa < 0)) { a = m; fa = v; } else b = m; }
    return (a + b) / 2;
  }
  const apart = (list, gap) => list.filter((p, i) => list.findIndex(q => Math.abs(q.x - p.x) < gap && Math.abs(q.y - p.y) < gap) === i);

  /* Zeros, turning points, and the start value of v = f(u), for u in the view. */
  function specialPoints(f, lines) {
    const found = [];
    const add = (kind, u, v) => { if (finite(v)) found.push({ kind, x: u, y: v + 0 }); };
    lines.forEach(line => {
      for (let i = 0; i < line.length; i++) {
        const [u, v] = line[i];
        const next = line[i + 1];
        if (v === 0 && (i === 0 || line[i - 1][1] !== 0) && (!next || next[1] !== 0)) add('zero', u, 0);
        if (next && v !== 0 && next[1] !== 0 && (v < 0) !== (next[1] < 0)) { const r = tidy(rootBetween(f, u, next[0]), n => Math.abs(f(n))); add('zero', r, 0); }
        const before = line[i - 1];
        if (!before || !next || (v - before[1]) * (next[1] - v) >= 0 && !(v === next[1] && line[i + 2] && (v - before[1]) * (line[i + 2][1] - next[1]) < 0)) continue;
        const s = v > before[1] ? 1 : -1;
        let [a, b] = [before[0], v === next[1] ? line[i + 2][0] : next[0]];
        for (let n = 0; n < 60; n++) { const p = a + (b - a) / 3; const q = b - (b - a) / 3; if (s * f(p) < s * f(q)) a = p; else b = q; }
        const top = (a + b) / 2;
        const height = f(top);
        const nice = [3, 6].map(d => Number(top.toFixed(d))).find(n => Math.abs(f(n) - height) <= 1e-12 * Math.max(1, Math.abs(height)));
        const at = nice === undefined ? Number(top.toFixed(7)) : nice;
        if (Math.abs(height - v) < 1e-14 && Math.abs(v - before[1]) < 1e-13 * Math.max(1, Math.abs(v))) continue;
        add(s > 0 ? 'maximum' : 'minimum', at + 0, Math.abs(f(at)) < 1e-12 ? 0 : f(at));
        if (Math.abs(f(at)) < 1e-12) add('zero', at + 0, 0);
      }
    });
    if (lines.some(line => line[0][0] <= 0 && line[line.length - 1][0] >= 0) && finite(f(0))) add('start', 0, f(0));
    return found.filter((p, i) => found.findIndex(q => q.kind === p.kind && Math.abs(q.x - p.x) < 1e-6) === i);
  }

  /* Points where two graphs meet. `lines` belong to the first one, and `gap` is zero on the second one. */
  function crossings(lines, gap, exact) {
    const found = [];
    lines.forEach(line => {
      for (let i = 0; i + 1 < line.length; i++) {
        const [a, b] = [line[i], line[i + 1]];
        const [ga, gb] = [gap(...a), gap(...b)];
        if (!finite(ga) || !finite(gb)) continue;
        if (ga === 0) { found.push({ kind: 'crossing', x: a[0], y: a[1] }); continue; }
        if (gb === 0 || (ga < 0) === (gb < 0)) continue;
        const on = exact || (s => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]);
        const f = exact ? s => gap(...on(a[0] + (b[0] - a[0]) * s)) : s => gap(...on(s));
        const s = rootBetween(f, 0, 1);
        if (Math.abs(f(s)) > Math.max(Math.abs(ga), Math.abs(gb))) continue;
        let p = exact ? on(a[0] + (b[0] - a[0]) * s) : on(s);
        if (exact) { const u = tidy(a[0] + (b[0] - a[0]) * s, n => Math.abs(gap(...on(n)))); p = on(u); }
        found.push({ kind: 'crossing', x: p[0] + 0, y: Math.abs(p[1]) < 1e-12 ? 0 : p[1] });
      }
    });
    return found;
  }

  /* Open circles: the curve has no value at one input, and both sides agree on what is missing. */
  function holesOf(f, divisors, from, to) {
    const found = [];
    divisors.forEach(d => {
      let u = from;
      let v = d(u);
      for (let i = 1; i <= 600; i++) {
        const u2 = from + (to - from) * i / 600;
        const v2 = d(u2);
        let at = null;
        if (v2 === 0) at = u2;
        else if (finite(v) && finite(v2) && v !== 0 && (v < 0) !== (v2 < 0)) at = tidy(rootBetween(d, u, u2), n => Math.abs(d(n)));
        u = u2;
        v = v2;
        if (at === null || Math.abs(d(at)) > 1e-9) continue;
        const h = (to - from) * 1e-7;
        const [left, right] = [f(at - h), f(at + h)];
        if (finite(f(at)) && Math.abs(d(at)) !== 0) continue;
        if (finite(left) && finite(right) && !finite(f(at)) && Math.abs(left - right) < 1e-4 * Math.max(1, Math.abs(left))) { const y = (left + right) / 2; found.push({ kind: 'hole', x: at, y: Math.abs(y - Number(y.toFixed(6))) < 1e-6 ? Number(y.toFixed(6)) + 0 : y }); }
      }
    });
    return apart(found, 1e-9);
  }

  /* 1, 2, or 5 times a power of ten, at least `target`. */
  function niceStep(target) {
    const base = 10 ** Math.floor(Math.log10(target));
    const lead = target / base;
    return (lead <= 1 ? 1 : lead <= 2 ? 2 : lead <= 5 ? 5 : 10) * base;
  }

  root.GrapherCore = {
    parse, fromTex, toTex, statementTex, readSheet, integrate, show, plainNumber, niceStep, FUNCTIONS, GREEK,
    sampleCurve, samplePath, levelLines, regionShapes, specialPoints, crossings, holesOf, apart
  };
})(typeof window !== 'undefined' ? window : globalThis);
