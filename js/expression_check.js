/* ExpressionCheck: recognizes the same algebraic answer in a different typed order or notation.
   "cos(3x)*3" matches "3cos(3x)", and "C + x^3/3" matches "1/3 x^3 + C".
   It never expands, factors, cancels, or combines powers, so retyping the question does not count
   as an answer to "factor" or "simplify". Text is parsed, never executed. */
(function (root) {
  'use strict';

  const FUNCTIONS = ['arcsinh', 'arccosh', 'arctanh', 'arcsin', 'arccos', 'arctan', 'arcsec', 'arccsc', 'arccot', 'sinh', 'cosh', 'tanh', 'sqrt', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'exp', 'log', 'ln', 'abs'];
  const NAMES = ['epsilon', 'lambda', 'theta', 'alpha', 'beta', 'gamma', 'delta', 'sigma', 'omega', 'infty', 'phi', 'psi', 'rho', 'tau', 'eta', 'mu', 'nu', 'pi'];
  const GREEK = { θ: 'theta', α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', σ: 'sigma', ω: 'omega', λ: 'lambda', φ: 'phi', ψ: 'psi', ρ: 'rho', τ: 'tau', μ: 'mu', ν: 'nu', η: 'eta', ε: 'epsilon', π: 'pi', '∞': 'infty' };
  const POWERS = { '⁻': '-', '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  const RELATIONS = ['<=', '>=', '!=', '<', '>', '='];
  const MIRROR = { '<=': '>=', '>=': '<=', '<': '>', '>': '<', '=': '=', '!=': '!=' };

  function clean(text) {
    let s = String(text).trim().toLowerCase();
    if (s.length > 200) return null;
    s = s.replace(/^\$+|\$+$/g, '').replace(/\\left|\\right|\\[,;! ]/g, '').replace(/\\(?:cdot|times)(?![a-z])/g, '*').replace(/\\div(?![a-z])/g, '/')
      .replace(/\\(?:leq?)(?![a-z])/g, '<=').replace(/\\(?:geq?)(?![a-z])/g, '>=').replace(/\\neq?(?![a-z])/g, '!=')
      .replace(/\\lt(?![a-z])/g, '<').replace(/\\gt(?![a-z])/g, '>').replace(/\\langle/g, '<').replace(/\\rangle/g, '>');
    /* Braces inside a fraction, as in \frac{x^{3}}{3}, give way first. */
    for (let i = 0; i < 6 && /\\d?frac/.test(s); i++) s = s.replace(/(\^|_|sqrt)\s*\{([^{}]*)\}/g, '$1($2)').replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))');
    s = s.replace(/\\/g, '').replace(/[{]/g, '(').replace(/[}]/g, ')')
      .replace(/[\u2212\u2013]/g, '-').replace(/[×·∙⋅]/g, '*').replace(/÷/g, '/').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!=').replace(/√/g, 'sqrt')
      .replace(/[⟨]/g, '<').replace(/[⟩]/g, '>').replace(/\*\*/g, '^')
      .replace(/[θαβγδσωλφψρτμνηεπ∞]/g, ch => ` ${GREEK[ch]} `).replace(/ _/g, '_')
      .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, run => `^(${[...run].map(ch => POWERS[ch]).join('')})`)
      .replace(/\binf(?:inity)?\b/g, 'infty');
    return s;
  }

  /* Words are not algebra: "irrational" must not match an anagram. */
  function tokenize(text) {
    const tokens = [];
    let i = 0;
    while (i < text.length) {
      const rest = text.slice(i);
      if (/^\s/.test(rest)) { i++; continue; }
      const number = rest.match(/^(?:\d+(?:\.\d+)?|\.\d+)/);
      if (number) {
        if (tokens.length && tokens[tokens.length - 1].type === 'number') return null;
        tokens.push({ type: 'number', value: Number(number[0]) });
        i += number[0].length;
        continue;
      }
      const letters = rest.match(/^[a-z]+/);
      if (letters) {
        let word = letters[0];
        i += word.length;
        let plain = 0;
        while (word) {
          const fn = FUNCTIONS.find(name => word.startsWith(name));
          const name = fn ? null : NAMES.find(n => word.startsWith(n));
          if (fn) { tokens.push({ type: 'function', value: fn }); word = word.slice(fn.length); plain = 0; }
          else if (name) { tokens.push({ type: 'name', value: name }); word = word.slice(name.length); plain = 0; }
          else { if (++plain > 3) return null; tokens.push({ type: 'name', value: word[0] }); word = word.slice(1); }
        }
        const sub = text.slice(i).match(/^_\(?([a-z0-9]+)\)?/);
        if (sub && tokens[tokens.length - 1].type === 'name') { tokens[tokens.length - 1].value += `_${sub[1]}`; i += sub[0].length; }
        continue;
      }
      if (/^[-+*/^()|']/.test(rest)) { tokens.push({ type: rest[0] }); i++; continue; }
      return null;
    }
    return tokens;
  }

  /* ----- Parser: sum, product (explicit and implicit), power, atom ----- */
  function parse(text) {
    const tokens = tokenize(text);
    if (!tokens || !tokens.length) return null;
    let at = 0;
    let bars = 0;
    const peek = () => (tokens[at] ? tokens[at].type : null);
    const fail = () => { throw new Error('not an expression'); };

    function sum() {
      const terms = [];
      let sign = 1;
      while (peek() === '+' || peek() === '-') { if (peek() === '-') sign = -sign; at++; }
      terms.push(signed(product(), sign));
      while (peek() === '+' || peek() === '-') {
        sign = 1;
        while (peek() === '+' || peek() === '-') { if (peek() === '-') sign = -sign; at++; }
        terms.push(signed(product(), sign));
      }
      return terms.length === 1 ? terms[0] : { op: 'sum', items: terms };
    }
    const signed = (node, sign) => (sign === 1 ? node : { op: 'neg', of: node });
    const startsAtom = () => ['number', 'name', 'function', '('].includes(peek()) || (peek() === '|' && bars === 0);

    function product() {
      const up = [power()];
      const down = [];
      for (;;) {
        if (peek() === '*') { at++; up.push(factor()); }
        else if (peek() === '/') { at++; down.push(factor()); }
        else if (startsAtom()) up.push(power());
        else break;
      }
      return up.length === 1 && !down.length ? up[0] : { op: 'product', up, down };
    }
    function factor() {
      if (peek() === '-') { at++; return { op: 'neg', of: factor() }; }
      return power();
    }
    function power() {
      const base = atom();
      if (peek() !== '^') return base;
      at++;
      return { op: 'power', base, exponent: exponent() };
    }
    function exponent() {
      if (peek() === '-') { at++; return { op: 'neg', of: exponent() }; }
      return power();
    }
    function atom() {
      const token = tokens[at++];
      if (!token) return fail();
      if (token.type === 'number') return { op: 'number', value: token.value };
      if (token.type === 'name') {
        let name = token.value;
        while (peek() === "'") { at++; name += "'"; }
        return { op: 'name', name };
      }
      if (token.type === '(') {
        const outer = bars;
        bars = 0;
        const inner = sum();
        if (peek() !== ')') return fail();
        at++;
        bars = outer;
        return inner;
      }
      if (token.type === '|') {
        bars++;
        const inner = sum();
        if (peek() !== '|') return fail();
        at++;
        bars--;
        return { op: 'call', fn: 'abs', of: inner };
      }
      if (token.type === 'function') {
        let raised = null;
        if (peek() === '^') { at++; raised = exponent(); }
        let of;
        if (peek() === '(' || peek() === '|') of = atom();
        else {
          /* sin 3x reads as sin(3x); a following function starts a new factor. */
          const parts = [];
          while (peek() === 'number' || peek() === 'name') parts.push(power());
          if (!parts.length) return fail();
          of = parts.length === 1 ? parts[0] : { op: 'product', up: parts, down: [] };
        }
        /* sin^-1 names the inverse function. The reciprocal is (sin x)^-1. */
        if (raised && raised.op === 'neg' && raised.of.value === 1 && FUNCTIONS.includes(`arc${token.value}`)) return { op: 'call', fn: `arc${token.value}`, of };
        const call = token.value === 'exp' ? { op: 'power', base: { op: 'name', name: 'e' }, exponent: of } : { op: 'call', fn: token.value, of };
        return raised ? { op: 'power', base: call, exponent: raised } : call;
      }
      return fail();
    }

    try {
      const tree = sum();
      return at === tokens.length ? tree : null;
    } catch (error) { return null; }
  }

  /* ----- Canonical text: order, signs, simple fractions, sqrt and exp notation ----- */
  const show = value => String(Number(value.toPrecision(12)));

  function canonical(node) {
    const { sign, text } = signedForm(node);
    return sign < 0 ? `-${text}` : text;
  }

  const opposite = node => (node.op === 'sum' ? { op: 'sum', items: node.items.map(item => ({ op: 'neg', of: item })) } : node);

  function signedForm(node) {
    if (node.op === 'number') return { sign: 1, text: show(node.value) };
    if (node.op === 'name') return { sign: 1, text: node.name };
    if (node.op === 'neg') { const inner = signedForm(node.of); return { sign: -inner.sign, text: inner.text }; }
    if (node.op === 'sum') {
      const terms = [];
      const flatten = (item, sign) => {
        if (item.op === 'sum') item.items.forEach(part => flatten(part, sign));
        else if (item.op === 'neg') flatten(item.of, -sign);
        else { const form = signedForm(item); terms.push(`${form.sign * sign < 0 ? '-' : '+'}${form.text}`); }
      };
      flatten(node, 1);
      return { sign: 1, text: `[${terms.sort().join('')}]` };
    }
    if (node.op === 'call') {
      if (node.fn === 'sqrt') return { sign: 1, text: `(${canonical(node.of)})^(0.5)` };
      const inner = signedForm(node.of);
      /* A difference has the same size in either order: |1-x| is |x-1|. */
      if (node.fn === 'abs') return { sign: 1, text: `abs(${[inner.text, signedForm(opposite(node.of)).text].sort()[0]})` };
      return { sign: 1, text: `${node.fn}(${inner.sign < 0 ? '-' : ''}${inner.text})` };
    }
    if (node.op === 'power' && node.exponent.op === 'neg') return signedForm({ op: 'product', up: [node], down: [] });
    if (node.op === 'power') return { sign: 1, text: `(${canonical(node.base)})^(${canonical(node.exponent)})` };

    let sign = 1;
    const up = [];
    const down = [];
    const numbers = { up: [], down: [] };
    const flatten = (item, over) => {
      if (item.op === 'neg') { sign = -sign; flatten(item.of, over); return; }
      if (item.op === 'product') { item.up.forEach(part => flatten(part, over)); item.down.forEach(part => flatten(part, !over)); return; }
      if (item.op === 'number') { numbers[over ? 'up' : 'down'].push(item.value); return; }
      if (item.op === 'power' && item.exponent.op === 'neg') { flatten({ op: 'power', base: item.base, exponent: item.exponent.of }, !over); return; }
      if (item.op === 'power' && item.exponent.op === 'number' && item.exponent.value === 1) { flatten(item.base, over); return; }
      const form = signedForm(item);
      sign *= form.sign;
      (over ? up : down).push(form.text);
    };
    flatten(node, true);
    const useful = numbers.up.filter(v => v !== 1);
    const under = numbers.down.filter(v => v !== 1);
    /* One number over one number is a plain coefficient. Longer unfinished arithmetic stays visible. */
    if (useful.length <= 1 && under.length <= 1 && under[0] !== 0) {
      const coefficient = (useful.length ? useful[0] : 1) / (under.length ? under[0] : 1);
      if (coefficient !== 1 || (!up.length && !down.length)) up.push(`#${show(coefficient)}`);
    } else {
      useful.forEach(v => up.push(`#${show(v)}`));
      under.forEach(v => down.push(`#${show(v)}`));
    }
    if (up.length === 1 && !down.length) return { sign, text: up[0].replace(/^#/, '') };
    return { sign, text: `{${up.sort().join('*')}${down.length ? `/${down.sort().join('*')}` : ''}}` };
  }

  /* Reads a whole answer: an expression, a relation chain, or a tuple. */
  function normal(text) {
    const s = clean(text);
    if (!s) return null;
    const tuple = s.match(/^\s*([(<[])(.*)([)>\]])\s*$/);
    if (tuple && tuple[2].includes(',') && !/[<>=]/.test(tuple[2])) {
      const parts = split(tuple[2]);
      const forms = parts.map(part => single(part));
      if (forms.some(form => form === null)) return null;
      const kind = `${tuple[1]}${tuple[3]}`;
      return `${kind === '<>' ? '()' : kind}:${forms.join(',')}`;
    }
    const pieces = s.split(/(<=|>=|!=|<|>|=)/);
    if (pieces.length === 1) return single(s);
    if (pieces.length > 5) return null;
    const sides = pieces.filter((_, i) => i % 2 === 0).map(side => single(side));
    let relations = pieces.filter((_, i) => i % 2 === 1);
    if (sides.some(side => side === null) || !relations.every(r => RELATIONS.includes(r))) return null;
    const forward = weave(sides, relations);
    relations = relations.slice().reverse().map(r => MIRROR[r]);
    const backward = weave(sides.slice().reverse(), relations);
    return forward < backward ? forward : backward;
  }
  const weave = (sides, relations) => sides.map((side, i) => side + (relations[i] || '')).join(' ');
  function single(text) {
    const tree = parse(text);
    return tree ? canonical(tree) : null;
  }
  function split(text) {
    const parts = [''];
    let depth = 0;
    for (const ch of text) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ',' && depth === 0) parts.push('');
      else parts[parts.length - 1] += ch;
    }
    return parts;
  }

  /* A key made only of letters is a word or a lone symbol; exact matching handles those. */
  const isAlgebra = text => /[\d+\-*/^()|=<>√²³]/.test(text) && !/[a-z]{4,}/i.test(String(text).replace(new RegExp(FUNCTIONS.concat(NAMES, 'frac', 'dfrac', 'left', 'right', 'cdot', 'times', 'langle', 'rangle', 'infinity').join('|'), 'gi'), ' '));

  function same(answer, accepted) {
    if (typeof accepted !== 'string' || typeof answer !== 'string' || !isAlgebra(accepted)) return false;
    const target = normal(accepted);
    return target !== null && target === normal(answer);
  }

  root.ExpressionCheck = { same, normal };
})(typeof window !== 'undefined' ? window : globalThis);
