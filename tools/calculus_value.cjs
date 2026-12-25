/* Works out derivatives, integrals, limits, sums, and vectors with numbers, so that a tool can check a calculus answer in a second way.
     secondWay('$\\int_0^2 3x^2\\,dx =$?', [8])          { way: 'integral', got: 8, holds: true }
     secondWay('$\\frac{d}{dx}[x^3] =$?', ['3x'])        { way: 'derivative', got: '...', holds: false }
   It reads the question alone and never the explanation. For a question it cannot read, such as a word problem, it returns null. */
'use strict';
const { value } = require('./tex_value.cjs');

const POINTS = [0.37, 0.83, 1.21, 2.3, 3.7];
const OTHERS = { a: 1.7, b: 2.6, c: 0.9, k: 1.4, m: 2.2, y: 1.3, z: 0.8, t: 1.1 };
const FUNCTIONS = 'arcsin|arccos|arctan|arcsec|arccsc|arccot|sinh|cosh|tanh|sin|cos|tan|sec|csc|cot|ln|log|exp';
const at = (tex, vars) => value(tex, { e: Math.E, C: 0, ...vars });

/* The place of the bracket that closes the one at i. */
function closing(text, i) {
  const pair = { '(': ')', '[': ']', '{': '}' };
  const open = text[i];
  for (let j = i, depth = 0; j < text.length; j++) {
    if (text[j] === open) depth++;
    if (text[j] === pair[open] && --depth === 0) return j;
  }
  return -1;
}

/* A typed answer as TeX: 3e^(2x)/sqrt(x) + C gives 3e^{2x}/\sqrt{x}. */
function typedToTex(text) {
  let s = String(text).trim().replace(/\\left|\\right/g, '').replace(/\+\s*[cC]\s*$/, '').replace(/\*\*/g, '^').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/θ/g, 'theta').replace(/\u2212/g, '-');
  s = s.replace(new RegExp(`\\\\?(${FUNCTIONS})(?=[^a-z]|[a-z]\\b|pi|theta|$)`, 'g'), '\\$1 ').replace(/\\?(pi|theta|phi|rho)(?![a-z])/g, '\\$1 ');
  for (let i = 0; i < 40; i++) {
    const mark = s.match(/(\^|(?<!\\)sqrt)\s*\(/);
    if (!mark) break;
    const open = mark.index + mark[0].length - 1;
    const close = closing(s, open);
    if (close < 0) break;
    s = `${s.slice(0, mark.index)}${mark[1] === '^' ? '^' : '\\sqrt'}{${s.slice(open + 1, close)}}${s.slice(close + 1)}`;
  }
  return s;
}

const splitTop = text => {
  const parts = [''];
  let depth = 0;
  for (const ch of text) {
    if (/[([{]/.test(ch)) depth++;
    if (/[)\]}]/.test(ch)) depth--;
    if (ch === ',' && depth === 0) parts.push(''); else parts[parts.length - 1] += ch;
  }
  return parts.map(p => p.trim());
};
/* <1, 2> and (1, 2) as a list of TeX texts, or null. */
const listOf = text => {
  const m = String(text).trim().match(/^(?:<|&lt;|\\langle|\()([\s\S]*,[\s\S]*)(?:>|&gt;|\\rangle|\))$/);
  return m ? splitTop(m[1]) : null;
};

/* ----- Numbers for the limit processes ----- */
const slope = (f, x, h = 1e-3) => (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h);
const bend = (f, x, h = 1e-2) => (-f(x + 2 * h) + 16 * f(x + h) - 30 * f(x) + 16 * f(x - h) - f(x - 2 * h)) / (12 * h * h);

/* Tanh-sinh for a finite interval, and its sibling for an infinite one. Both cope with an integrand that blows up at an end. */
function area(f, a, b, steps = 16) {
  if (a === b) return 0;
  if (a > b) return -area(f, b, a, steps);
  if (a === -Infinity && b === Infinity) return area(f, -Infinity, 0) + area(f, 0, Infinity);
  if (a === -Infinity) return area(x => f(-x), -b, Infinity);
  if (b === Infinity && steps === 16) {
    /* A wave that dies out slowly gives another total for other steps, so its total is no answer. */
    const [rough, fine] = [area(f, a, b, 11), area(f, a, b, 23)];
    return Math.abs(rough - fine) <= 1e-4 * Math.max(1, Math.abs(fine)) ? fine : NaN;
  }
  const h = 1 / steps;
  const reach = b === Infinity ? 6 : 4;
  let total = 0;
  let last = 0;
  for (let i = -reach * steps; i <= reach * steps; i++) {
    const s = (Math.PI / 2) * Math.sinh(i * h);
    const w = (Math.PI / 2) * Math.cosh(i * h);
    const [x, weight] = b === Infinity ? [a + Math.exp(s), w * Math.exp(s)] : [(a + b) / 2 + ((b - a) / 2) * Math.tanh(s), ((b - a) / 2) * w / Math.cosh(s) ** 2];
    const y = x > a && (b === Infinity || x < b) ? f(x) : 0;
    last = Number.isFinite(y * weight) ? y * weight : 0;
    total += last;
  }
  /* An integrand such as 1/(x (ln x)^2) falls too slowly for this method. */
  if (Math.abs(last) > 1e-5 * Math.max(1, Math.abs(total))) return NaN;
  /* A corner, as in |x - 2|, needs many short pieces instead. */
  if (steps === 16 && b !== Infinity && Number.isFinite(f(a)) && Number.isFinite(f(b)) && Math.abs(area(f, a, b, 29) - total * h) > 1e-7 * Math.max(1, Math.abs(total * h))) {
    const at = i => a + ((b - a) * i) / 400;
    return Array.from({ length: 400 }, (_, i) => quick(f, at(i), at(i + 1))).reduce((p, q) => p + q, 0);
  }
  return total * h;
}
const NODES = [[0.1252334085, 0.2491470458], [0.3678314990, 0.2334925365], [0.5873179543, 0.2031674267], [0.7699026742, 0.1600783285], [0.9041172564, 0.1069393260], [0.9815606342, 0.0471753364]].flatMap(([x, w]) => [[x, w], [-x, w]]);
const quick = (f, a, b) => NODES.reduce((sum, [x, w]) => sum + w * f((a + b) / 2 + ((b - a) / 2) * x), 0) * (b - a) / 2;

/* scale 0.001 looks from much closer, for a term such as x sin(1/x). */
function near(f, to, side, scale = 1) {
  const steady = (p, q) => Math.abs(p - q) <= 0.02 * Math.max(1, Math.abs(p), Math.abs(q));
  if (Math.abs(to) === Infinity) {
    const s = Math.sign(to);
    for (const x of [2e4, 300, 40, 12]) {
      const [p, q] = [f(s * x), f(2 * s * x)];
      if (!Number.isFinite(p) || !Number.isFinite(q)) continue;
      if (!steady(p, q)) return Math.abs(q) > 1.2 * Math.abs(p) ? Math.sign(q) * Infinity : NaN;
      return 2 * q - p;
    }
    return NaN;
  }
  const from = s => {
    const [p, q] = [f(to + s * 2e-4 * scale), f(to + s * 1e-4 * scale)];
    if (!Number.isFinite(p) || !Number.isFinite(q)) return NaN;
    /* ln x grows so slowly that only a far closer point shows it. */
    const far = side ? f(to + s * 1e-8) : 0;
    if (Math.abs(q) > 1.5 * Math.abs(p) || (Number.isFinite(far) && Math.abs(far) > 1.5 * Math.abs(q) + 3)) return Math.sign(q) * Infinity;
    return 2 * q - p;
  };
  if (side) return from(side);
  const [left, right] = [from(-1), from(1)];
  if (left === right) return left;
  return Number.isFinite(left) && Number.isFinite(right) && steady(left, right) ? (left + right) / 2 : NaN;
}

function series(f, from, to) {
  const add = (a, b) => { let sum = 0; for (let n = a; n <= b; n++) { const term = f(n); if (!Number.isFinite(term)) return n > from + 20 ? sum : NaN; sum += term; } return sum; };
  if (to !== Infinity) return to - from > 1e4 ? NaN : add(from, to);
  const first = add(from, from + 599);
  const more = add(from + 600, from + 1199);
  return first + 2 * more;
}

/* The coefficient of x^n in the power series of f around 0, from the polynomial through 14 points near 0. */
function coefficient(f, n) {
  const through = r => {
    const xs = Array.from({ length: 14 }, (_, k) => Math.cos(((2 * k + 1) * Math.PI) / 28));
    const parts = xs.map(x => f(r * x) ?? NaN);
    for (let j = 1; j < 14; j++) for (let k = 13; k >= j; k--) parts[k] = (parts[k] - parts[k - 1]) / (xs[k] - xs[k - j]);
    let poly = [parts[13]];
    for (let k = 12; k >= 0; k--) poly = [...poly, 0].map((_, i) => (poly[i - 1] || 0) - xs[k] * (poly[i] || 0)).map((c, i) => (i ? c : c + parts[k]));
    return poly[n] / r ** n;
  };
  const tries = [0.4, 0.15, 0.06, 0.025].map(through);
  const i = tries.findIndex((c, k) => k && Math.abs(c - tries[k - 1]) <= 1e-5 * Math.max(1, Math.abs(c)));
  return i < 0 ? NaN : tries[i];
}

/* ----- Reading the question ----- */
const amount = tex => {
  const s = String(tex).replace(/^\{([\s\S]*)\}$/, '$1').trim();
  if (/^\+?\s*\\infty$/.test(s)) return Infinity;
  if (/^-\s*\\infty$/.test(s)) return -Infinity;
  return at(s, {});
};
const trimEnd = tex => tex.replace(/(?:=|\\approx)\s*(?:\\?\s*\?)?\s*$/, '').replace(/[.,;:]\s*$/, '').replace(/\\displaystyle/g, '').trim();
/* One argument after _ or ^: a group or one sign. */
function script(tex) {
  if (tex[0] === '{') { const end = closing(tex, 0); return [tex.slice(1, end), tex.slice(end + 1)]; }
  const one = tex.match(/^(?:\\[a-zA-Z]+|.)/)[0];
  return [one, tex.slice(one.length)];
}

function readIntegral(tex, vars = {}) {
  const bounds = [];
  let rest = tex.trim();
  while (/^\\int(?![a-z])/.test(rest)) {
    rest = rest.slice(4).trim();
    let low = null, high = null;
    for (let i = 0; i < 2; i++) {
      if (rest[0] === '_') [low, rest] = script(rest.slice(1).trim());
      else if (rest[0] === '^') [high, rest] = script(rest.slice(1).trim());
      rest = rest.trim();
    }
    bounds.push([low, high]);
  }
  const letters = [];
  for (;;) {
    const m = rest.match(/(?:\\[,;! ]|\s)*d(\\theta|\\phi|\\rho|[a-z])\s*$/);
    if (!m || letters.length === bounds.length) break;
    letters.unshift(m[1].replace('\\', ''));
    rest = rest.slice(0, m.index);
  }
  let body = rest.replace(/(?:\\[,;! ]|\s)+$/, '') || '1';
  /* \int \frac{dx}{x^2+1} */
  if (!letters.length && bounds.length === 1) { const m = body.match(/\\d?frac\{((?:[^{}]|\{[^{}]*\})*?)\\?,?\s*d([a-z])\}/); if (m) { letters.push(m[2]); body = body.replace(m[0], m[0].replace(m[0].slice(m[0].indexOf('{')), `{${m[1].trim() || '1'}}`)); } }
  if (letters.length !== bounds.length || !bounds.length) return null;
  if (bounds.some(([low, high]) => (low === null) !== (high === null))) return null;
  if (bounds[0][0] === null) return bounds.length === 1 ? { body, letter: letters[0] } : null;
  if (value(body, { e: Math.E, ...OTHERS, ...Object.fromEntries(letters.map(l => [l, 0.61])), theta: 0.61, phi: 0.61, rho: 0.61, r: 0.61, x: 0.61 }) === null) return null;
  const deep = bounds.length > 1;
  const go = (i, known) => {
    if (i === bounds.length) return at(body, known);
    const letter = letters[bounds.length - 1 - i];
    const [low, high] = bounds[i].map(b => (/infty/.test(b) ? amount(b) : at(b, known)));
    if (low === null || high === null) return NaN;
    return (deep && Number.isFinite(low) && Number.isFinite(high) ? quick : area)(x => { const y = go(i + 1, { ...known, [letter]: x }); return y === null ? NaN : y; }, low, high);
  };
  return { total: go(0, vars) };
}

const VECTOR = '\\\\langle([^<>]*?)\\\\rangle';
const numbersOf = text => { const list = splitTop(text).map(t => at(t, {})); return list.includes(null) ? null : list; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
function readVectors(tex) {
  const s = tex.replace(/\\left|\\right|\\[,;! ]/g, '').trim();
  const two = s.match(new RegExp(`^${VECTOR}\\s*(\\\\cdot|\\\\times|\\+|-)\\s*${VECTOR}$`));
  if (two) {
    const [a, b] = [numbersOf(two[1]), numbersOf(two[3])];
    if (!a || !b || a.length !== b.length) return null;
    if (two[2] === '\\cdot') return dot(a, b);
    if (two[2] === '\\times') return a.length === 3 ? cross(a, b) : null;
    return a.map((x, i) => (two[2] === '+' ? x + b[i] : x - b[i]));
  }
  const size = s.match(new RegExp(`^(?:\\\\\\||\\||\\\\lvert|\\\\lVert)\\s*${VECTOR}\\s*(?:\\\\\\||\\||\\\\rvert|\\\\rVert)$`));
  if (size) { const a = numbersOf(size[1]); return a && Math.hypot(...a); }
  const many = s.match(new RegExp(`^(-?[\\d.]+|\\\\frac\\{\\d+\\}\\{\\d+\\})\\s*${VECTOR}$`));
  if (many) { const a = numbersOf(many[2]); return a && a.map(x => x * at(many[1], {})); }
  return null;
}

/* What the question asks for: a number, a list of numbers, or a function of the letters. */
function asked(question) {
  const text = String(question).replace(/<[a-zA-Z/][^<>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const math = [...text.matchAll(/\$\$?([^$]+)\$\$?/g)].map(m => m[1].replace(/\\d(?=frac)/g, '\\').trim());
  if (!math.length) return null;
  const words = text.replace(/\$[^$]*\$/g, ' ').toLowerCase().replace(/^\s*use (?:the |a )?(?:\w+ )?series to /, '');

  /* The coefficient of x^3 in the series of a function */
  if (/^\s*(?:what is|find) the coefficient of[^.]*series of/.test(words)) {
    const power = math[0].match(/^x(?:\^\{?(\d)\}?)?$/);
    const body = trimEnd(math[1] || '').replace(/^[a-z]\(x\)\s*=/, '');
    const c = power && math.length === 2 && /x/.test(body) ? coefficient(x => at(body, { x }), Number(power[1] || 1)) : NaN;
    return Number.isFinite(c) ? { way: 'coefficient', got: c } : null;
  }

  const whole = trimEnd(math[0]);
  if (/how many|how often|\bset\b|choose|because|should|which|requires|\bname|called|substitut|\bfirst\b|\bthen\b|\btrue\b|coefficient|suppose|\buses?\b|identity|curvature/.test(words) || math.some(m => /^(?:u|v|dv)\s*=/.test(m))) return null;
  /* "Find $...$", "Find the dot product $...$", and "Improper integral: $...$" ask for the formula itself. */
  const alone = /^(?:\s*|[^.$]*(?:(?:find|evaluate|compute|calculate|work out|integrate|differentiate|simplify|what is)(?: the (?:(?:value|limit|sum) of|limit|(?:(?:definite|double|triple|improper|iterated) )?integral|(?:dot|cross) product))?|:)\s*)\$/i.test(text);

  /* Limits */
  const lim = whole.match(/^\\lim(?:\\limits)?_\{\s*([a-zA-Z])\s*\\to\s*([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\s*([\s\S]+)$/);
  if (lim && alone) {
    const [, letter, target, body] = lim;
    const side = /\^\{?\+\}?\s*$/.test(target) ? 1 : /\^\{?-\}?\s*$/.test(target) ? -1 : 0;
    const to = amount(target.replace(/\^\{?[+-]\}?\s*$/, ''));
    if (to === null) return null;
    const f = x => at(body, { [letter]: x });
    if ([to === Infinity ? 40 : to === -Infinity ? -40 : to + (side || 1) * 0.0123].every(x => f(x) === null)) return null;
    return { way: 'limit', got: near(x => f(x) ?? NaN, to, side), also: near(x => f(x) ?? NaN, to, side, 0.001) };
  }

  /* Sums */
  const sum = whole.match(/^\\sum(?:\\limits)?_\{\s*([a-zA-Z])\s*=\s*(-?\d+)\s*\}\s*\^(\{[^{}]*\}|\\infty|\d)\s*([\s\S]+)$/);
  if (sum && alone) {
    const f = n => at(sum[4], { [sum[1]]: n });
    if (f(Number(sum[2])) === null && f(Number(sum[2]) + 1) === null) return null;
    return { way: 'sum', got: series(n => f(n) ?? NaN, Number(sum[2]), amount(sum[3])) };
  }

  /* Integrals */
  if (/^\\int(?![a-z])/.test(whole) && alone) {
    const read = readIntegral(whole);
    if (!read) return null;
    if (read.body) return value(read.body, { e: Math.E, ...OTHERS, [read.letter]: 0.61 }) === null ? null : { way: 'antiderivative', letter: read.letter, inner: read.body };
    return Number.isFinite(read.total) ? { way: 'integral', got: read.total } : null;
  }

  /* d/dx of an expression, or a partial derivative */
  const d = whole.match(/^\\frac\{(?:d|\\partial)(?:\^(\d))?\}\{(?:d|\\partial)\s*([a-zA-Z])(?:\^\d)?\}\s*([\s\S]+)$/);
  if (d && alone && Number(d[1] || 1) <= 2) {
    let body = d[3].replace(/^\\left|\\right(?=[\])}|]\s*$)/g, '').trim();
    if (/^[[(]/.test(body) && closing(body, 0) === body.length - 1) body = body.slice(1, -1);
    const order = Number(d[1] || 1);
    const f = vars => x => at(body, { ...OTHERS, ...vars, [d[2]]: x }) ?? NaN;
    if (POINTS.every(x => !Number.isFinite(f({})(x)))) return null;
    const place = math.slice(1).map(m => m.match(new RegExp(`^${d[2]}\\s*=\\s*([\\s\\S]+)$`))).find(Boolean);
    const go = (x, vars = {}) => (order === 1 ? slope : bend)(f(vars), x);
    if (place && / at /.test(words)) { const x = amount(place[1]); return x === null ? null : { way: 'derivative', got: go(x) }; }
    return { way: 'derivative', letter: d[2], of: go };
  }

  /* Vectors */
  if (alone && /\\langle/.test(whole)) { const got = readVectors(whole); if (got !== null) return { way: 'vector', got }; }

  /* f(x) = ... and a question about f */
  const defined = math.map(m => m.match(/^([a-zA-Z])\s*\(\s*([a-zA-Z])\s*(?:,\s*([a-zA-Z])\s*)?(?:,\s*([a-zA-Z])\s*)?\)\s*=\s*([^=]+)$/)).filter(Boolean);
  const curves = math.map(m => m.match(/^y\s*=\s*([^=]*[a-zA-Z\d][^=]*)$/)).filter(Boolean);
  const at1 = letter => math.map(m => m.match(new RegExp(`^${letter}\\s*=\\s*([^=]+)$`))).filter(Boolean).map(m => amount(trimEnd(m[1])));
  const spanOf = letter => {
    for (const m of math) {
      const inside = m.match(/^\[([^,[\]]+),([^,[\]]+)\]$/) || m.match(new RegExp(`^([^<]+?)\\s*\\\\leq?\\s*${letter}\\s*\\\\leq?\\s*([^<]+)$`));
      if (inside) { const ends = [amount(inside[1]), amount(inside[2])]; if (!ends.includes(null)) return ends; }
    }
    const ends = at1(letter);
    return /from/.test(words) && ends.length === 2 && !ends.includes(null) ? ends : null;
  };

  /* L_4, R_4, M_4, T_4, or S_4 of an integral */
  const plan = math.map(m => m.match(/^([LRMTS])_\{?(\d+)\}?$/)).find(Boolean);
  const plain = math.find(m => /^\\int_/.test(m));
  if (plan && plain && !/error|bound|guarantee|given/.test(words)) {
    const m = plain.match(/^\\int_(\{[^{}]*\}|-?\d)\^(\{[^{}]*\}|\\[a-z]+|\d)\s*([\s\S]+?)(?:\\[,;! ]|\s)*d([a-z])$/);
    const [low, high] = m ? [amount(m[1]), amount(m[2])] : [null, null];
    if (low === null || high === null) return null;
    const n = Number(plan[2]);
    const h = (high - low) / n;
    const f = x => at(m[3], { [m[4]]: x }) ?? NaN;
    const add = weight => Array.from({ length: n + 1 }, (_, i) => weight(i) * (weight(i) ? f(low + i * h) : 0)).reduce((a, b) => a + b, 0);
    const got = { L: () => h * add(i => (i < n ? 1 : 0)), R: () => h * add(i => (i ? 1 : 0)), T: () => h * add(i => (i && i < n ? 1 : 0.5)), S: () => (h / 3) * add(i => (i && i < n ? (i % 2 ? 4 : 2) : 1)), M: () => h * Array.from({ length: n }, (_, i) => f(low + (i + 0.5) * h)).reduce((a, b) => a + b, 0) }[plan[1]]();
    return Number.isFinite(got) ? { way: 'numerical integral', got } : null;
  }

  /* The slope of a curve such as x^2 + xy = 7 at a point */
  const curve = math.map(m => m.match(/^([^=]*[xy][^=]*)=([^=]+)$/)).find(m => m && /x/.test(m[0]) && /y/.test(m[1]) && /[+\-xy^]/.test(m[1].replace(/^y$/, '')) && !/^[a-z]\s*\(/.test(m[1]));
  const spot = math.map(m => m.match(/^\(([^(),]+),([^(),]+)\)$/)).find(Boolean);
  if (curve && spot && (/slope/.test(words) || math.some(m => /dy/.test(m))) && !/normal|perpendicular/.test(words)) {
    const F = (x, y) => { const [a, b] = [at(curve[1], { x, y }), at(curve[2], { x, y })]; return a === null || b === null ? NaN : a - b; };
    const [x, y] = [amount(spot[1]), amount(spot[2])];
    if (x === null || y === null || !Number.isFinite(F(x, y))) return null;
    if (Math.abs(F(x, y)) > 1e-6) return { way: 'slope of a curve', got: NaN };
    return { way: 'slope of a curve', got: -slope(u => F(u, y), x) / slope(u => F(x, u), y) };
  }

  /* The area between two curves */
  if (/\barea\b/.test(words) && /between|enclosed/.test(words) && !/revolve|rotat|centroid|square|half/.test(words) && curves.length === 2) {
    const [f, g] = curves.map(m => x => at(trimEnd(m[1]), { x }) ?? NaN);
    const span = spanOf('x');
    if (span && Number.isFinite(f(span[0] + 0.01) + g(span[0] + 0.01))) {
      const cut = 400;
      let total = 0;
      for (let i = 0; i < cut; i++) { const [a, b] = [span[0] + ((span[1] - span[0]) * i) / cut, span[0] + ((span[1] - span[0]) * (i + 1)) / cut]; total += quick(x => Math.abs(f(x) - g(x)), a, b); }
      return { way: 'area', got: total };
    }
    return null;
  }

  if (defined.length > 1 || (defined.length && curves.length) || curves.length > 1) return null;
  const rule = defined[0] || (curves[0] && [curves[0][0], 'y', 'x', undefined, undefined, curves[0][1]]);
  if (!rule) return null;
  const [, name, p, q, r, bodyText] = rule;
  const body = trimEnd(bodyText);
  const letters = [p, q, r].filter(Boolean);
  const inner = /^\\int_/.test(body);
  const f = (...xs) => { const vars = Object.fromEntries(letters.map((l, i) => [l, xs[i]])); return (inner ? (readIntegral(body, vars) || {}).total : at(body, vars)) ?? NaN; };
  if (!Number.isFinite(f(...letters.map(() => 0.61))) && !Number.isFinite(f(...letters.map(() => 5.61)))) return null;
  const rest = math.filter(m => m !== rule[0]).map(trimEnd);
  if (letters.length === 1) {
    for (const m of rest) {
      const prime = m.match(new RegExp(`^${name}('{1,2})\\s*\\(([^()]+)\\)$`));
      if (!prime) continue;
      const x = amount(prime[2]);
      if (x !== null) return { way: 'derivative', got: (prime[1].length === 1 ? slope : bend)(f, x) };
      if (prime[2].trim() === p) return { way: 'derivative', letter: p, of: y => (prime[1].length === 1 ? slope : bend)(f, y) };
    }
    const span = spanOf(p);
    if (/average value/.test(words)) return span ? { way: 'average', got: area(f, ...span) / (span[1] - span[0]) } : null;
    const total = rest.find(m => new RegExp(`^\\\\int_[\\s\\S]*${name}\\s*\\(\\s*${p}\\s*\\)`).test(m));
    if (total) { const read = readIntegral(total.replace(new RegExp(`${name}\\s*\\(\\s*${p}\\s*\\)`, 'g'), () => `(${body})`)); return read && Number.isFinite(read.total) ? { way: 'integral', got: read.total } : null; }
    if (/tangent|slope/.test(words) && !/normal|perpendicular|horizontal|cross|parallel|intercept|which|where|equation|\bline\b.*\bvalue|does/.test(words)) { const spots = at1(p); return spots.length === 1 && spots[0] !== null ? { way: 'derivative', got: slope(f, spots[0]) } : null; }
    if (/(?:absolute|largest|smallest|greatest|least|maximum|minimum) (?:maximum |minimum |max |min )?value/.test(words) && span && span.every(Number.isFinite)) {
      const ys = Array.from({ length: 4001 }, (_, i) => f(span[0] + ((span[1] - span[0]) * i) / 4000)).filter(Number.isFinite);
      const [most, least] = [Math.max(...ys), Math.min(...ys)];
      if (/maxim[\s\S]*(?:minus|difference)[\s\S]*minim|difference[\s\S]*maxim[\s\S]*minim/.test(words)) return { way: 'extreme values', got: most - least };
      return { way: 'extreme value', got: /maxim|largest|greatest/.test(words) ? most : least };
    }
    /* "At which x" is checked at the answer itself. */
    const zero = /inflection/.test(words) ? bend : /critical (?:point|number)|vertex|horizontal (?:tangent|slope)|tangent[^.]*horizontal|local (?:max|min)[a-z]* (?:at|occur)|x-coordinate of the (?:local|max|min)/.test(words) ? slope : null;
    if (zero && !/value|how|number of/.test(words.replace(/critical number/g, ''))) return { way: zero === bend ? 'inflection' : 'critical point', zeroAt: x => zero(f, x), f };
    return null;
  }
  const partial = (list, xs) => {
    const [first, ...more] = list;
    if (first === undefined) return f(...xs);
    return slope(x => partial(more, xs.map((old, i) => (letters[i] === first ? x : old))), xs[letters.indexOf(first)], 0.004);
  };
  const point = rest.map(m => m.match(/^\(?\s*(?:[a-z]\s*,\s*[a-z](?:\s*,\s*[a-z])?\s*\)\s*=\s*\()?([^()=]+,[^()=]+)\)$/)).find(Boolean);
  const place = point && splitTop(point[1]).map(amount);
  if (place && (place.includes(null) || place.length !== letters.length)) return null;
  for (const m of rest) {
    const sub = m.match(new RegExp(`^${name}_\\{?([a-z]{1,2})\\}?\\s*(?:\\(([^()]+)\\))?$`));
    if (!sub || [...sub[1]].some(l => !letters.includes(l))) continue;
    const spot = sub[2] ? splitTop(sub[2]).map(amount) : place;
    if (spot && !spot.includes(null)) return { way: 'partial derivative', got: partial([...sub[1]].reverse(), spot) };
    return { way: 'partial derivative', letters, ofMany: (...xs) => partial([...sub[1]].reverse(), xs) };
  }
  if ((/gradient/.test(words) || rest.some(m => new RegExp(`^\\\\nabla ${name}$`).test(m))) && !/direction|steep|rate|length|size|magnitude|largest|unit|perpendicular|tangent|maximum|zero/.test(words)) {
    if (place) return { way: 'gradient', got: letters.map(l => partial([l], place)) };
    return { way: 'gradient', letters, ofMany: (...xs) => letters.map(l => partial([l], xs)) };
  }
  return null;
}

const WORDS = { inf: Infinity, infinity: Infinity, '∞': Infinity, '\\infty': Infinity };
/* The answer as a number, as a list of numbers, or as null. Letters may have values. */
function answerValue(answer, vars = {}) {
  if (typeof answer === 'number') return answer;
  const text = String(answer).trim();
  const word = text.toLowerCase().replace(/^[+-]/, '');
  if (word in WORDS) return text[0] === '-' ? -Infinity : Infinity;
  if (/^(?:dne|none|no limit|does not exist|no)$/i.test(text)) return NaN;
  const list = listOf(text);
  if (list) { const out = list.map(part => at(typedToTex(part), vars)); return out.includes(null) ? null : out; }
  return at(typedToTex(text), vars);
}
const same = (a, b, room) => {
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => same(x, b[i], room));
  if (Number.isNaN(a) || Number.isNaN(b)) return Number.isNaN(a) && Number.isNaN(b);
  return a === b || Math.abs(a - b) <= room + 2e-4 * Math.max(1, Math.abs(a));
};

function secondWay(question, accept, tolerance = 0) {
  const task = asked(question);
  if (!task) return null;
  const { way } = task;
  if (task.zeroAt) {
    /* (2, 7) is a point of the graph, and "0, 2" are two places. */
    const point = answerValue(accept.find(a => /^\(/.test(String(a).trim())) ?? '');
    if (Array.isArray(point) && point.length === 2) { const holds = same(point[1], task.f(point[0]), tolerance || 0) && Math.abs(task.zeroAt(point[0])) <= 0.02; return { way, got: holds ? point : `f(${point[0]}) = ${task.f(point[0])}`, holds }; }
    const spots = accept.map(a => (typeof a === 'number' ? [a] : splitTop(String(a).replace(/^\(|\)$/g, '').replace(/\bx\s*=\s*/g, '').replace(/\s*(?:and|or)\s*/g, ',')).map(part => answerValue(part)))).find(list => !list.includes(null));
    if (!spots) return null;
    const wrong = spots.find(x => !(Math.abs(task.zeroAt(x)) <= 0.02 + 40 * (tolerance || 0)));
    return { way, got: wrong === undefined ? spots : `${task.zeroAt(wrong)} at ${wrong}`, holds: wrong === undefined };
  }
  const answer = accept.find(a => typeof a === 'number' || answerValue(a, { ...OTHERS, x: 0.61, y: 0.61, z: 0.61, t: 0.61, n: 2, theta: 0.61 }) !== null);
  if (answer === undefined) return null;
  if ('got' in task) {
    const typed = answerValue(answer);
    if (typed === null) return { way, got: task.got, holds: false };
    return { way, got: task.got, holds: [task.got, task.also].some(got => got !== undefined && same(typed, got, tolerance || 0)) };
  }
  let compared = 0;
  let off = null;
  const compare = (typed, real, spot) => {
    const numbers = [typed, real].flat();
    if (numbers.some(n => n === null || !Number.isFinite(n))) return;
    compared++;
    if (!same(typed, real, 1e-6) && !off) off = `${real} at ${spot}`;
  };
  if (way === 'antiderivative') {
    const F = x => answerValue(answer, { ...OTHERS, [task.letter]: x });
    if (F(0.61) === null && F(2.3) === null) return null;
    for (const x of POINTS) compare(slope(y => F(y) ?? NaN, x), at(task.inner, { ...OTHERS, [task.letter]: x }), x);
  } else if (task.ofMany) {
    for (const x of POINTS) { const spot = task.letters.map((l, i) => x + 0.31 * i); compare(answerValue(answer, Object.fromEntries(task.letters.map((l, i) => [l, spot[i]]))), task.ofMany(...spot), spot.join(', ')); }
  } else {
    for (const x of POINTS) compare(answerValue(answer, { ...OTHERS, [task.letter]: x }), task.of(x), x);
  }
  return compared >= 2 ? { way, got: off || 'the same', holds: !off } : null;
}

module.exports = { secondWay, asked, answerValue, typedToTex, area, near, series, coefficient };
