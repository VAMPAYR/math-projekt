const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = { console, Promise };
context.window = context;
vm.createContext(context);
['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/numbers.js']
  .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
context.MotionKit.setReduced(true);
const { MathWidgets } = context;

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);
const plain = value => JSON.parse(JSON.stringify(value));
const def = id => MathWidgets.get(id);
const defaults = id => Object.fromEntries(Object.entries(def(id).params).map(([key, p]) => [key, p.default]));
const full = (id, patch) => { const s = Object.assign(defaults(id), patch); return Object.assign({}, def(id).derive ? def(id).derive(s) : {}, s); };
const met = (id, name, patch) => {
  const goal = def(id).goals[name];
  const s = full(id, patch);
  if (goal.check) return !!goal.check(s);
  const g = goal.goal;
  return 'between' in g ? s[g.state] >= g.between[0] && s[g.state] <= g.between[1] : s[g.state] === g.is;
};

/* A state for every goal, reachable with the knobs and controls of the widget. */
const SOLUTIONS = {
  'numbers.line-jumps': { cancel: { jump2: -5 }, 'minus-three': { jump: -5, jumps: 1 }, 'cross-zero': { mode: 'distance', start: 3, jump: -8 }, 'negative-sum': { jump: -4, jumps: 1 } },
  'numbers.fraction-bars': { aligned: { cut1: 3, cut2: 2 }, equal: { n1: 2, n2: 3 }, 'whole-sum': { n1: 2, n2: 3, add: true } },
  'numbers.area-product': { 'ten-by-ten': { splitA: 10, splitB: 10 }, sixty: { a: 12, b: 5 }, half: { mode: 'fraction', n2: 3 } },
  'numbers.percent-bar': { back: { p1: 25, p2: -20 }, quarter: { p1: 50, p2: -50 }, 'three-quarters': { mode: 'of', p: 75 }, 'more-than-all': { mode: 'of', p: 120 } },
  'numbers.place-zoom': { 'two-seven-five': { value: 2.75 }, 'between-hundredths': { value: 6.283 }, 'rounds-up-to-five': { value: 4.6 } },
  'numbers.prime-rectangles': { 'all-rectangles': { found: [1, 2, 3, 4, 6, 12] }, square: { n: 16, cols: 4 }, prime: { n: 23 } },
  'numbers.euclid-tiles': { six: { a: 24, b: 18 }, coprime: { a: 16, b: 9 }, 'five-sizes': { a: 13, b: 8 } },
  'numbers.doubling': { eight: { n: 3 }, zero: { n: 0 }, quarter: { n: -2 }, thousandth: { mode: 'scale', e: -3 } },
  'numbers.divisor-lattice': {
    twelve: { a: 3, b: 2 }, odd: { a: 2, b: 0 }, 'gcd-twelve': { mode: 'two', a: 3, b: 1, c: 2, d: 2 }, 'lcm-seventy-two': { mode: 'two', a: 3, b: 0, c: 1, d: 2 }
  },
  'numbers.clock': { zero: { a: 9, b: 3 }, 'land-on-four': { m: 10 }, unrolled: { wrap: 0 }, 'three-turns': { m: 4 } },
  'numbers.dominoes': { 'all-fall': { t: 1 }, 'no-base': { t: 1, bases: 0 }, 'stop-at-four': { t: 1, broken: 4 }, 'two-bases': { t: 1, needs: 2, bases: 2 } },
  'algebra.balance': { solved: { la: 1, lb: 0, ra: 0, rb: 3 }, 'one-kind': { la: 2, lb: 2, ra: 0, rb: 8 }, tilt: { lb: 1 } },
  'algebra.tiles': { rectangle: { a: 2, b: 4 }, square: { a: 3, b: 3, c: 9 }, 'expand-twelve': { mode: 'expand', a: 3, b: 4 } },
  'algebra.lines-system': { meet: { m1: 1, b1: 1, m2: -0.5, b2: 2.5 }, parallel: { m2: 1 }, same: { m2: 1, b2: -2 } },
  'algebra.half-planes': { inside: { tx: 0, ty: 0 }, corner: { tx: 0.5, ty: 2.5 }, empty: { b3: 3 }, 'exactly-two': { tx: -4, ty: 1 } },
  'algebra.parabola': { 'one-root': { k: 0 }, 'no-roots': { k: 1 }, 'opens-down': { a: -1, h: 1, k: 4 }, vertex: { h: -2, k: 3 } },
  'algebra.absolute-distance': { interval: { a: 2.5, b: 3.5 }, boundary: { x: 5 }, empty: { b: -1 }, outside: { mode: 'greater', a: 1, b: 4 } },
  'algebra.function-machine': { found: { seen: 7, guess: 'square' }, rejected: { rule: 'reciprocal', seen: 8 }, 'same-output': { seen: 0b1000001 } },
  'algebra.ratio-mixer': { 'same-taste': { a: 4, b: 6 }, 'big-batch': { a: 8, b: 12 }, weaker: { a: 5, b: 9 } },
  'algebra.growth-compare': { overtake: { x: 9 }, straight: { log: 1 }, 'fast-base': { base: 2.7 } },
  'algebra.function-arrows': {
    bijective: { f: [0, 1, 2, 0, 0] }, 'injective-only': { nA: 2, f: [0, 1, 0, 0, 0] }, 'surjective-only': { nB: 2, f: [0, 1, 1, 0, 0] },
    'not-a-function': { f: [0, -1, 1, 0, 0] }, collapse: { mode: 'two', f: [0, 1, 1, 0, 0], g: [2, 2, 0, 0, 0] }
  },
  'algebra.sign-chart': {
    closed: { a: -1, b: 4, rel: 'le' }, empty: { a: 2, b: 2, rel: 'lt' }, single: { a: 2, b: 2, rel: 'le' }, 'three-factors': { mode: 'quotient' }
  },
  'algebra.word-bars': { compare: { x: 10 }, mixture: { mode: 'mixture', y: 2 }, work: { mode: 'work', t: 2 } },
  'algebra.radical-power': { 'square-root': { p: 0.5 }, 'own-inverse': { p: 1 }, extra: { mode: 'square', squared: 1 }, 'both-real': { mode: 'square', d: -3 } }
};
const IDS = Object.keys(SOLUTIONS);

/* Seeded generator, so a failure repeats. */
function randomizer(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function randomState(id, next) {
  const out = {};
  Object.entries(def(id).params).forEach(([key, p]) => {
    if (p.options) { out[key] = p.options[Math.floor(next() * p.options.length)]; return; }
    if (typeof p.default === 'boolean') { out[key] = next() < 0.5; return; }
    if (typeof p.default !== 'number' || p.min === undefined) return;
    const step = p.step || (p.discrete ? 1 : (p.max - p.min) / 97);
    out[key] = Math.min(p.max, p.min + Math.round(next() * (p.max - p.min) / step) * step);
  });
  return out;
}

test('numbers.js registers its 24 widgets with valid defaults', () => {
  assert.equal(IDS.length, 24);
  IDS.forEach(id => {
    const d = def(id);
    assert.ok(d, `${id} is not registered`);
    assert.ok(d.title && d.tags.length && typeof d.describe === 'function', id);
    Object.entries(d.params).forEach(([key, p]) => {
      if (p.options) assert.ok(p.options.includes(p.default), `${id}.${key}`);
      if (typeof p.default === 'number') assert.ok((p.min === undefined || p.default >= p.min) && (p.max === undefined || p.default <= p.max), `${id}.${key}`);
    });
  });
});

test('every goal starts open and can be reached', () => {
  IDS.forEach(id => {
    const names = Object.keys(def(id).goals);
    assert.ok(names.length >= 2 && names.length <= 5, `${id} has ${names.length} goals`);
    names.forEach(name => {
      assert.ok(def(id).goals[name].prompt, `${id}.${name} has no prompt`);
      assert.equal(met(id, name, {}), false, `${id}.${name} is met by the defaults`);
      const patch = SOLUTIONS[id][name];
      assert.ok(patch && met(id, name, patch), `${id}.${name} is not met by ${JSON.stringify(patch)}`);
      Object.entries(patch).forEach(([key, value]) => {
        const p = def(id).params[key];
        assert.ok(p, `${id}.${name} sets the unknown parameter ${key}`);
        if (p.min !== undefined && typeof value === 'number') assert.ok(value >= p.min && value <= p.max, `${id}.${key} = ${value} is out of range`);
      });
    });
  });
});

test('every widget survives any state, at two widths, with readable text', () => {
  const log = [];
  context.console = Object.assign({}, console, { error: (...all) => log.push(all.join(' ')), warn: (...all) => log.push(all.join(' ')) });
  IDS.forEach(id => {
    const next = randomizer(5);
    [340, 700].forEach(width => {
      const widget = MathWidgets.mount(null, id, { width });
      assert.ok(!widget.missing, `${id} does not build`);
      for (let i = 0; i < 40; i++) {
        const patch = randomState(id, next);
        widget.setState(patch, { animate: false });
        const texts = [def(id).describe(full(id, patch))].concat((def(id).readout || [])
          .filter(r => !r.show || r.show(full(id, patch))).map(r => String(r.value(full(id, patch)))));
        texts.forEach(text => assert.doesNotMatch(text, /NaN|undefined|Infinity|null|\[object|\+ -|- -/, `${id} ${JSON.stringify(patch)}: ${text}`));
      }
      widget.destroy();
    });
  });
  context.console = console;
  assert.deepEqual(log, []);
});

test('arithmetic widgets: jumps, percents, rounding, factors, and Euclid stay exact', () => {
  assert.equal(full('numbers.line-jumps', { start: -4, jump: 9, jump2: -7 }).end, -2);
  near(full('numbers.percent-bar', { p1: 20, p2: -20 }).net, -4);
  assert.equal(full('numbers.place-zoom', { value: 1.005, roundTo: 'hundredths' }).rounded, 1.01, 'a half rounds up in spite of binary storage');
  assert.equal(full('numbers.fraction-bars', { cut1: 3, cut2: 2 }).aligned, true);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  for (let a = 1; a <= 30; a++) for (let b = 1; b <= 20; b++) assert.equal(full('numbers.euclid-tiles', { a, b }).gcd, gcd(a, b));
  for (let n = 1; n <= 30; n++) {
    const s = full('numbers.prime-rectangles', { n, cols: 4 });
    assert.deepEqual(plain(s.divisors), Array.from({ length: n }, (_, i) => i + 1).filter(k => n % k === 0));
    assert.equal(s.rows * s.width + s.rest, n);
  }
});

test('divisor lattice: counts, gcd, and lcm agree with direct computation', () => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) {
    const s = full('numbers.divisor-lattice', { a, b, c: 5 - a, d: 2 });
    let count = 0;
    for (let k = 1; k <= s.n; k++) if (s.n % k === 0) count++;
    assert.equal(s.count, count);
    assert.equal(s.gcd, gcd(s.n, s.m));
    assert.equal(s.lcm, s.n * s.m / s.gcd);
  }
});

test('clock: turns and remainder rebuild the total', () => {
  for (let m = 2; m <= 16; m++) for (let a = 0; a <= 18; a++) {
    const s = full('numbers.clock', { m, a, b: 7 });
    assert.equal(s.turns * m + s.residue, a + 7);
    assert.ok(s.residue >= 0 && s.residue < m);
  }
});

test('dominoes: the row falls exactly when the bases and every step hold', () => {
  const falls = patch => full('numbers.dominoes', patch).falls;
  assert.equal(falls({}), 7);
  assert.equal(falls({ bases: 0 }), 0);
  assert.equal(falls({ needs: 2, bases: 1 }), 1);
  assert.equal(falls({ needs: 2, bases: 2 }), 7);
  for (let k = 1; k <= 6; k++) assert.equal(falls({ broken: k }), k);
  assert.equal(falls({ broken: 1, bases: 2 }), 7);
});

test('balance: every button keeps a level scale level', () => {
  const buttons = def('algebra.balance').controls;
  const next = randomizer(3);
  let used = 0;
  for (let i = 0; i < 400; i++) {
    let s = full('algebra.balance', { la: 3, lb: 2, ra: 1, rb: 8 });
    for (let k = 0; k < 8; k++) {
      const b = buttons[Math.floor(next() * buttons.length)];
      if (b.disabled(s)) continue;
      s = full('algebra.balance', Object.assign({ la: s.la, lb: s.lb, ra: s.ra, rb: s.rb }, plain(b.set(s))));
      assert.ok(s.even && [s.la, s.lb, s.ra, s.rb].every(Number.isInteger));
      used++;
    }
  }
  assert.ok(used > 1000);
});

test('lines: the shared point lies on both lines', () => {
  const next = randomizer(8);
  for (let i = 0; i < 300; i++) {
    const s = full('algebra.lines-system', randomState('algebra.lines-system', next));
    if (s.kind === 'one') { near(s.m1 * s.sx + s.b1, s.sy, 1e-9); near(s.m2 * s.sx + s.b2, s.sy, 1e-9); } else assert.equal(s.m1, s.m2);
  }
});

test('half-planes: the region agrees with point tests', () => {
  const next = randomizer(21);
  for (let i = 0; i < 200; i++) {
    const patch = randomState('algebra.half-planes', next);
    ['m1', 'm2', 'm3'].forEach(k => { patch[k] = Math.round(patch[k] * 2) / 2; });
    ['b1', 'b2', 'b3'].forEach(k => { patch[k] = Math.round(patch[k]); });
    const s = full('algebra.half-planes', patch);
    s.corners.forEach(p => assert.equal(full('algebra.half-planes', Object.assign({}, patch, { tx: p[0], ty: p[1] })).met, s.n, 'a corner satisfies every inequality'));
    if (s.empty) for (let x = -6; x <= 6; x += 1.5) for (let y = -4.5; y <= 4.5; y += 1.5) assert.equal(full('algebra.half-planes', Object.assign({}, patch, { tx: x, ty: y })).inside, false);
  }
  assert.equal(full('algebra.half-planes').bounded, true);
  assert.equal(full('algebra.half-planes').corners.length, 3);
  assert.equal(full('algebra.half-planes', { n: 1 }).bounded, false);
});

test('parabola: the three forms agree', () => {
  const next = randomizer(4);
  for (let i = 0; i < 300; i++) {
    const patch = randomState('algebra.parabola', next);
    if (!patch.a) continue;
    const s = full('algebra.parabola', patch);
    [-2, 0, 1.5].forEach(x => {
      const vertex = s.a * (x - s.h) ** 2 + s.k;
      near(s.a * x * x + s.b * x + s.c, vertex, 1e-9);
      if (s.roots) near(s.a * (x - s.r1) * (x - s.r2), vertex, 1e-6);
    });
    near(s.disc, s.b * s.b - 4 * s.a * s.c, 1e-9);
    assert.equal(s.roots, s.disc > 0 ? 2 : s.disc === 0 ? 1 : 0);
  }
});

test('absolute distance: the solution text and the test number agree at the ends', () => {
  const s = patch => full('algebra.absolute-distance', patch);
  assert.equal(s({ x: 5 }).holds, false);
  assert.equal(s({ x: 5, closed: true }).holds, true);
  assert.equal(s({ x: 5, mode: 'greater' }).holds, false);
  assert.equal(s({ b: 0 }).empty, true);
  assert.equal(s({ b: 0, closed: true }).empty, false);
  assert.equal(s({ b: -1, mode: 'greater', x: 2 }).holds, true);
  const text = patch => def('algebra.absolute-distance').readout[1].value(s(patch));
  assert.equal(text({}), '$-1 < x < 5$');
  assert.equal(text({ b: 0, closed: true }), '$x = 2$');
  assert.match(text({ b: -1 }), /varnothing/);
});

test('function machine: rejects what the rule does not define', () => {
  const s = patch => full('algebra.function-machine', patch);
  assert.equal(s({ rule: 'reciprocal', seen: 0b1110111 }).rejected, false);
  assert.equal(s({ rule: 'root', seen: 0b0000001 }).rejected, true);
  assert.equal(s({ rule: 'root', seen: 0b1111100 }).rejected, false);
  assert.equal(s({ rule: 'square', guess: 'linear', seen: 0b0101000 }).fits, true, '0 and 2 cannot separate the two rules');
  assert.equal(s({ rule: 'square', guess: 'linear', seen: 0b0111000 }).fits, false);
  assert.equal(s({ rule: 'square', guess: 'linear', seen: 0b0101000 }).found, false);
});

test('function arrows: badges follow the definitions', () => {
  const s = patch => full('algebra.function-arrows', patch);
  assert.equal(s({ extra: 2 }).isFunction, false);
  assert.equal(s({ extra: 0 }).isFunction, true, 'a second arrow to the same target changes nothing');
  assert.equal(s({ nB: 2, f: [0, 2, 1, 0, 0] }).isFunction, false, 'a target outside B does not count');
  assert.deepEqual(plain(s({ mode: 'two' }).both), [1, 0, 0]);
  const bijection = s({ f: [2, 0, 1, 0, 0] });
  assert.ok(bijection.injective && bijection.surjective && bijection.bijective);
});

test('sign chart: the pieces match the expression at sampled points', () => {
  const next = randomizer(17);
  const holds = { gt: v => v > 0, ge: v => v >= 0, lt: v => v < 0, le: v => v <= 0 };
  for (let i = 0; i < 300; i++) {
    const s = full('algebra.sign-chart', randomState('algebra.sign-chart', next));
    for (let x = -8; x <= 8; x += 0.25) {
      const value = s.mode === 'absolute' ? Math.abs(x - s.a) + Math.abs(x - s.b) - s.bound
        : s.mode === 'quotient' ? (x === s.c ? NaN : (x - s.a) * (x - s.b) / (x - s.c)) : (x - s.a) * (x - s.b);
      const inside = s.pieces.some(q => (x > q.lo && x < q.hi) || (x === q.lo && q.loClosed) || (x === q.hi && q.hiClosed));
      assert.equal(inside, holds[s.rel](value), `${JSON.stringify(plain(s))} at ${x}`);
    }
  }
});

test('radical equation: true crossings solve it and false ones solve only the square', () => {
  for (let c = -2; c <= 6; c++) for (let d = -4; d <= 6; d += 0.5) {
    const s = full('algebra.radical-power', { mode: 'square', c, d });
    s.roots.forEach(q => {
      near(q.x + c, (q.x - d) ** 2, 1e-6);
      if (q.real) near(Math.sqrt(Math.max(0, q.x + c)), q.x - d, 1e-4);
      else assert.ok(q.x - d < 0);
    });
  }
});

test('word bars: the solved states satisfy each story', () => {
  const s = patch => full('algebra.word-bars', patch);
  assert.equal(s({ x: 10 }).sum, 44);
  near(s({ mode: 'mixture', y: 2 }).mix, 20);
  near(s({ mode: 'work', t: 2 }).done, 1);
});

test('every action without a parameter has its own id, so a lesson can show it alone', () => {
  const { widgets } = require('../tools/registry.cjs').loadWidgets();
  const mine = Array.from(widgets.values()).filter(d => /widgets\/(numbers|reasoning)\.js$/.test(d.file));
  assert.ok(mine.length > IDS.length);
  mine.forEach(d => {
    const names = (d.controls || []).map(c => c.key || c.id);
    assert.ok(names.every(Boolean), `${d.id} has a control without a name`);
    assert.equal(new Set(names).size, names.length, `${d.id} repeats a control name`);
  });
  const names = id => widgets.get(id).controls.map(c => c.key || c.id);
  assert.deepEqual(plain(names('numbers.doubling')), ['mode', 'unfold', 'fold']);
  assert.deepEqual(plain(names('reasoning.visual-proof-difference-squares')), ['b', 'cut']);
});

test('function arrows: hidden badges also stay out of the description', () => {
  const text = patch => def('algebra.function-arrows').describe(full('algebra.function-arrows', patch));
  assert.match(text({}), /not injective and not surjective/);
  assert.match(text({ badges: 'function' }), /It is a function\.$/);
  assert.match(text({ badges: 'function', extra: 2 }), /It is not a function\.$/);
  assert.doesNotMatch(text({ badges: 'function' }), /jective/);
  assert.doesNotMatch(text({ badges: 'none' }), /jective|a function/);
  assert.match(text({ namesA: ['0', '1', '4'], namesB: ['-2', '-1', '0', '1', '2'], nB: 5, f: [2, 3, 4], extra: 1 }), /0 goes to 0, 1 goes to 1, 4 goes to 2\. A second arrow leaves 0 for -1\./);
});

test('a hidden area or value also stays out of the readout and the description', () => {
  const texts = (id, patch) => [def(id).describe(full(id, patch))].concat(def(id).readout.filter(r => r.show(full(id, patch))).map(r => r.value(full(id, patch)))).join(' ');
  const split = { a: 20, b: 7, splitA: 18, splitB: 7 };
  assert.match(texts('numbers.area-product', split), /126/);
  assert.doesNotMatch(texts('numbers.area-product', Object.assign({ areas: false }, split)), /126|140/);
  assert.match(texts('numbers.percent-bar', { mode: 'of', base: 812, p: 50 }), /406/);
  assert.doesNotMatch(texts('numbers.percent-bar', { mode: 'of', base: 812, p: 50, ask: true }), /406/);
});

test('a hidden jump or test number also stays out of the readout and the description', () => {
  const texts = (id, patch) => { const s = full(id, patch); return [def(id).describe(s)].concat(def(id).readout.filter(r => !r.show || r.show(s)).map(r => r.value(s))).join(' '); };
  const walk = { mode: 'add', start: 3, jump: 5, jumps: 1 };
  assert.match(texts('numbers.line-jumps', walk), /ends at 8/);
  assert.doesNotMatch(texts('numbers.line-jumps', Object.assign({ ask: true }, walk)), /5|8|ends/);
  const band = { a: 1, b: 2, x: 4.5, mode: 'less' };
  assert.match(texts('algebra.absolute-distance', band), /test number 4\.5/i);
  assert.doesNotMatch(texts('algebra.absolute-distance', Object.assign({ showTest: false }, band)), /test|4\.5/i);
});

test('clock: "Show me" keeps a single line of length 14', () => {
  const start = { a: 14, sum: false };
  const { solution } = def('numbers.clock').goals['land-on-four'];
  assert.deepEqual(plain(solution(full('numbers.clock', start))), { m: 10 });
  assert.ok(met('numbers.clock', 'land-on-four', Object.assign({ m: 10 }, start)));
});

test('function machine: every rule can be guessed, found, and reached with New machine', () => {
  const id = 'algebra.function-machine';
  const [guess, next] = def(id).controls;
  const rules = plain(def(id).params.rule.options);
  assert.deepEqual(plain(guess.options.map(o => o.value)).sort(), rules.slice().sort());
  const visited = new Set();
  let rule = 'square';
  rules.forEach(() => { visited.add(rule); rule = next.set(full(id, { rule })).rule; });
  assert.equal(visited.size, rules.length);
  rules.forEach(r => {
    const solved = def(id).goals.found.solution(full(id, { rule: r }));
    assert.equal(full(id, Object.assign({ rule: r }, plain(solved))).found, true, r);
    rules.filter(g => g !== r).forEach(g => assert.equal(full(id, { rule: r, guess: g, seen: 127 }).fits, false, `${g} for ${r}`));
  });
});

test('function machine: a look-alike rule keeps the question open until a test separates them', () => {
  const s = patch => full('algebra.function-machine', Object.assign({ rule: 'opposite', guess: 'opposite' }, patch));
  assert.equal(s({ seen: 0b0000111 }).fits, true);
  assert.equal(s({ seen: 0b0000111 }).found, false, '-3, -2, and -1 also fit |x|');
  assert.equal(s({ seen: 0b0010111 }).found, true, '1 separates -x from |x|');
  assert.equal(s({ seen: 7, inputs: [-3, -2, -1] }).found, true, 'without a separating input, three tests are enough');
});
