/* Works out TeX arithmetic, so that a tool can check the equations a learner reads.
     value('\\frac{3}{4} \\cdot 8')            6
     value('2x + 1', { x: 5 })                 11
     falsehoods('$2 \\cdot 3 = 7$')            ['2 \\cdot 3 = 7']
   value() returns null for anything it cannot read, such as a letter without a value. */
'use strict';

const DEGREE = Math.PI / 180;
/* Most texts hold letters without a value, and an Error with its stack for each of them costs most of the time. */
const UNREADABLE = { message: 'value() cannot read this' };
const GREEK = ['alpha', 'beta', 'gamma', 'delta', 'theta', 'phi', 'varphi', 'lambda', 'mu', 'sigma', 'omega', 'rho', 'tau', 'psi', 'eta', 'epsilon', 'varepsilon', 'Delta', 'Omega'];
const inverse = fn => x => fn(1 / x);
const FUNCTIONS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x),
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, arcsec: inverse(Math.acos), arccsc: inverse(Math.asin), arccot: inverse(Math.atan),
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, ln: Math.log, log: Math.log10, exp: Math.exp, gcd: null, lcm: null, max: null, min: null
};
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const LISTS = { gcd: list => list.reduce(gcd), lcm: list => list.reduce((a, b) => Math.abs(a * b) / gcd(a, b)), max: list => Math.max(...list), min: list => Math.min(...list) };
const factorial = n => { if (!Number.isInteger(n) || n < 0 || n > 170) throw UNREADABLE; let out = 1; for (let i = 2; i <= n; i++) out *= i; return out; };

/* Units and words, with the power of a unit: \mathrm{eV}^{-1}. */
const UNIT = /^\\(?:text|mathrm|textbf|mathbf)\{[^{}]*\}(?:\^(?:\{[^{}]*\}|\d))?/;
const unitsOf = side => (side.match(new RegExp(UNIT.source.slice(1), 'g')) || []).join('');
/* 1 mm and 10^{-3} m, or 0.004 and 40 bps, differ by a power of ten. */
const sameInOtherUnits = (a, b) => a !== 0 && b !== 0 && Math.abs(Math.log10(Math.abs(a / b)) - Math.round(Math.log10(Math.abs(a / b)))) < 1e-9;

function tokenize(tex) {
  const tokens = [];
  let rest = String(tex).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\u2212/g, '-').replace(/\u00b0/g, '^\\circ ');
  const rules = [
    [/^(?:\s|~|&|\\[,;:! ]|\\(?:left|right|big|Big|bigl|bigr|Bigl|Bigr|displaystyle|quad)(?![a-zA-Z]))+/, null],
    [UNIT, null],
    [/^(?:\d{1,3}(?:(?:\{,\}|\\,)\d{3})+(?!\d)(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)/, m => ({ type: 'number', value: Number(m.replace(/\{,\}|\\,/g, '')) })],
    [/^\\([a-zA-Z]+|[%{}|])/, (m, name) => ({ type: 'command', value: name })],
    [/^[a-zA-Z]/, m => ({ type: 'letter', value: m })],
    [/^[-+*/^_(){}[\]|!']/, m => ({ type: m })]
  ];
  while (rest) {
    const rule = rules.find(([pattern]) => pattern.test(rest));
    if (!rule) throw UNREADABLE;
    const match = rest.match(rule[0]);
    if (rule[1]) tokens.push(rule[1](match[0], match[1]));
    rest = rest.slice(match[0].length);
  }
  return tokens;
}

function value(tex, vars = {}) {
  let tokens;
  let at = 0;
  const peek = (type, name) => { const t = tokens[at]; return !!t && t.type === type && (name === undefined || t.value === name); };
  const take = (type, name) => (peek(type, name) ? tokens[at++] : null);
  const need = type => { const t = take(type); if (!t) throw UNREADABLE; return t; };
  const starts = () => { const t = tokens[at]; return !!t && (['number', 'letter', '('].includes(t.type) || (t.type === 'command' && !['cdot', 'times', 'div', 'circ', '%', 'rvert', 'rfloor', 'rceil', '}', 'mod', 'bmod', 'pm', 'mp', 'ldots', 'cdots', 'dots'].includes(t.value))); };

  const group = () => { need('{'); const out = sum(); need('}'); return out; };
  const argument = () => { if (peek('{')) return group(); if (peek('number')) { const t = tokens[at]; const text = String(t.value); if (text.length > 1 && Number.isInteger(t.value)) { t.value = Number(text.slice(1)); return Number(text[0]); } at++; return t.value; } return atom(); };

  function sum() {
    let out = product();
    for (;;) {
      if (take('+')) out += product();
      else if (take('-')) out -= product();
      else return out;
    }
  }
  function product() {
    let out = factor();
    for (;;) {
      if (take('command', 'cdot') || take('command', 'times') || take('*')) out *= factor();
      else if (take('command', 'div') || take('/')) out /= factor();
      else if (take('command', 'bmod')) out = ((out % factor()) + 0);
      else if (starts()) out *= power();
      else return out;
    }
  }
  function factor() {
    if (take('-')) return -factor();
    if (take('+')) return factor();
    return power();
  }
  function power() {
    let out = atom();
    for (;;) {
      if (take('!')) out = factorial(out);
      else if (take('command', '%')) out /= 100;
      else if (peek('^')) {
        at++;
        if (take('command', 'circ')) { out *= DEGREE; continue; }
        if (peek('{') && tokens[at + 1] && tokens[at + 1].value === 'circ') { at += 2; need('}'); out *= DEGREE; continue; }
        const raise = peek('-') ? (at++, -argument()) : argument();
        out = out ** raise;
      } else return out;
    }
  }
  function call(name) {
    let raise = 1;
    let base = null;
    let back = false;
    if (take('_')) base = argument();
    if (take('^')) { raise = argument(); if (raise === -1 && FUNCTIONS[`arc${name}`]) { back = true; raise = 1; } }
    if (LISTS[name]) {
      need('(');
      const list = [sum()];
      while (take('comma')) list.push(sum());
      need(')');
      return LISTS[name](list);
    }
    /* \sin 2x reads as \sin(2x), and \sin x \cos x stays a product. */
    let of;
    if (peek('(') || peek('command', 'frac') || peek('command', 'dfrac') || peek('command', 'sqrt')) of = power();
    else { of = peek('-') ? factor() : power(); while (peek('letter') || peek('command', 'pi') || peek('command', 'theta')) of *= power(); }
    const out = base === null ? FUNCTIONS[back ? `arc${name}` : name](of) : Math.log(of) / Math.log(base);
    return out ** raise;
  }
  function atom() {
    const t = tokens[at++];
    if (!t) throw UNREADABLE;
    if (t.type === 'number') return t.value;
    if (t.type === '{') { at--; return group(); }
    if (t.type === '(') { const out = sum(); need(')'); return out; }
    if (t.type === '[') { const out = sum(); need(']'); return out; }
    if (t.type === '|') { const out = sum(); need('|'); return Math.abs(out); }
    if (t.type === 'command') {
      const name = t.value;
      if (name === 'frac' || name === 'dfrac' || name === 'tfrac') { const top = argument(); return top / argument(); }
      if (name === 'binom') { const n = argument(); const k = argument(); return Math.round(factorial(n) / factorial(k) / factorial(n - k)); }
      if (name === 'sqrt') { let root = 2; if (take('[')) { root = sum(); need(']'); } const of = argument(); return of < 0 && root % 2 ? -((-of) ** (1 / root)) : of ** (1 / root); }
      if (name === 'lvert' || name === '|') { const out = sum(); if (!take('command', 'rvert') && !take('command', '|')) throw UNREADABLE; return Math.abs(out); }
      if (name === 'lfloor') { const out = sum(); if (!take('command', 'rfloor')) throw UNREADABLE; return Math.floor(out + 1e-9); }
      if (name === 'lceil') { const out = sum(); if (!take('command', 'rceil')) throw UNREADABLE; return Math.ceil(out - 1e-9); }
      if (name === 'pi') return Math.PI;
      if (name in FUNCTIONS) return call(name);
      if (GREEK.includes(name)) return letter(name);
    }
    if (t.type === 'letter') return letter(t.value);
    throw UNREADABLE;
  }
  function letter(name) {
    let full = name;
    if (take('_')) full += `_${argumentText()}`;
    while (take("'")) full += "'";
    if (full in vars) return vars[full];
    if (full === 'e' && (peek('^') || (at > 1 && ['ln', 'log'].includes(tokens[at - 2].value)))) return Math.E; /* e can also be an eccentricity */
    throw UNREADABLE;
  }
  function argumentText() {
    if (take('{')) { let out = ''; while (!peek('}')) { const t = tokens[at++]; if (!t) throw UNREADABLE; out += t.value ?? t.type; } at++; return out; }
    const t = tokens[at++];
    return t ? t.value ?? t.type : '';
  }

  try {
    tokens = tokenize(tex);
    if (!tokens.length) return null;
    const out = sum();
    return at === tokens.length && Number.isFinite(out) ? out : null;
  } catch (error) { return null; }
}

/* Splits at the top level only, so a comma inside f(2, 3) or {,} stays. */
function split(tex, pattern) {
  const parts = [''];
  const marks = [];
  let depth = 0;
  let rest = tex;
  while (rest) {
    const match = depth === 0 && rest.match(pattern);
    if (match) { parts.push(''); marks.push(match[0].trim()); rest = rest.slice(match[0].length); continue; }
    const step = rest.match(/^(?:\\[a-zA-Z]+|\\.|[\s\S])/)[0];
    if (/^[({[]$/.test(step)) depth++;
    if (/^[)}\]]$/.test(step)) depth = Math.max(0, depth - 1);
    parts[parts.length - 1] += step;
    rest = rest.slice(step.length);
  }
  return { parts, marks };
}
const BREAK = /^(?:\\(?:Rightarrow|Longrightarrow|implies|iff|Leftrightarrow|to|quad|qquad|longrightarrow|rightarrow|land|lor|mid|colon)(?![a-zA-Z])|\\text\{(?:[^{}]*[a-z]\s+[a-z][^{}]*|\s*(?:and|or|so|if|then|for|when|where|with|but|gives|because|since)\s*)\}|[,;:])/;
const RELATION = /^(?:\\(?:approx|leq?|geq?|lt|gt|neq?|equiv|sim|in|cong)(?![a-zA-Z])|=|<|>)/;
const math = text => [...String(text).matchAll(/\$\$([\s\S]*?)\$\$|\$((?:\\\$|[^$])+?)\$/g)].map(m => m[1] ?? m[2]);

/* The chains of a text: 'a = b < c' gives { sides: [a, b, c], marks: ['=', '<'] }. */
const chains = text => math(text).flatMap(tex => split(tex.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\{,\}/g, '{,}'), BREAK).parts)
  .map(piece => split(piece, RELATION)).filter(chain => chain.marks.length).map(({ parts, marks }) => ({ sides: parts.map(p => p.trim()), marks }));

/* Letters that a text gives one value, such as a = 3. A letter with two values has none. */
function given(text, vars = {}) {
  const found = new Map();
  for (const { sides, marks } of chains(text)) marks.forEach((mark, i) => {
    const name = sides[i].match(/^\\?([a-zA-Z]+(?:_(?:\{[^{}]+\}|\w))?)$/);
    if (mark !== '=' || !name || (name[1].length > 1 && !/_/.test(name[1]) && !GREEK.includes(name[1]))) return;
    const amount = value(sides[i + 1]);
    if (amount === null) return;
    const key = name[1].replace(/[{}]/g, '');
    found.set(key, found.has(key) && !(Math.abs(found.get(key) - amount) <= 1e-9) ? NaN : amount);
  });
  return { ...Object.fromEntries([...found].filter(([, amount]) => !Number.isNaN(amount))), ...vars };
}

const near = (a, b, room) => Math.abs(a - b) <= room + 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/* 5850 may stand for 5853.8: a large number that ends in zeros is rounded further. */
const roomOf = side => (/^\d{3,}0$/.test(side) ? 0.01 * Number(side) : 0);
const places = side => { const m = side.match(/^-?\d+(?:\.(\d+))?(?:\s*\\%)?$/); return m ? (m[1] || '').length + (/%/.test(side) ? 2 : 0) : null; };

/* Checks each equation and inequality whose two sides have a value. Returns how many were checked, the values seen, and the false ones.
   Letters take the values that the text gives them. With letters = false, only plain numbers are compared. */
function audit(text, vars = {}, { letters = true } = {}) {
  const all = letters ? given(text, vars) : vars;
  const out = { checked: 0, values: [], wrong: [] };
  /* Where a text writes h(t) = ..., h(5) is no product. */
  const functions = [...new Set(chains(text).flatMap(chain => chain.sides).map(side => side.match(/^([a-zA-Z])\([a-zA-Z]\)$/)?.[1]).filter(Boolean))];
  const calls = functions.length ? new RegExp(`(?<![a-zA-Z\\\\])[${functions.join('')}]\\(`) : null;
  for (const { sides, marks } of chains(text)) {
    /* 2\frac{1}{3} may be a mixed number or a product. A letter has its value in an equation only: "for x \ne 3" speaks of other values. */
    const read = (side, known) => (/\d\s*\\d?frac\{\d+\}\{\d+\}/.test(side) || (calls && calls.test(side)) ? null : value(side, known));
    const [fixed, amounts] = [sides.map(side => read(side, {})), sides.map(side => read(side, all))];
    marks.forEach((mark, i) => {
      const [a, b] = mark === '=' || /approx/.test(mark) ? [amounts[i], amounts[i + 1]] : [fixed[i], fixed[i + 1]];
      if (a === null || b === null || /equiv|sim|in|cong/.test(mark)) return;
      out.checked += 1;
      out.values.push(a, b);
      const shown = Math.min(...[sides[i], sides[i + 1]].map(places).filter(n => n !== null));
      /* Degrees may stand without their sign, and a quantity in percent may carry its sign: \sqrt{8.2} \approx 2.86\%. */
      const same = room => near(a, b, room) || near(a * DEGREE, b, room) || near(a, b * DEGREE, room) || (/\\%$/.test(sides[i + 1]) && !/%/.test(sides[i]) && near(a, b * 100, room * 100));
      const holds = mark === '=' ? same(0) : /approx/.test(mark) ? same(Number.isFinite(shown) ? Math.max(1.01 * 10 ** -shown, roomOf(sides[i + 1])) : 0.03 * Math.abs(a)) : /neq?/.test(mark) ? !near(a, b, 0)
        : /leq?$/.test(mark) ? a <= b + 1e-9 : /geq?$/.test(mark) ? a >= b - 1e-9 : /^(?:<|\\lt)$/.test(mark) ? a < b : a > b;
      if (!holds && !(unitsOf(sides[i]) !== unitsOf(sides[i + 1]) && sameInOtherUnits(a, b))) out.wrong.push(`${sides[i]} ${mark} ${sides[i + 1]}`);
    });
  }
  return out;
}
const falsehoods = (text, vars) => audit(text, vars).wrong;

module.exports = { value, chains, given, audit, falsehoods };
