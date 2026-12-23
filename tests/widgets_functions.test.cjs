const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = [
  'functions.transformer', 'functions.composition', 'functions.inverse-mirror', 'functions.polynomial-roots', 'functions.rational', 'functions.exp-log',
  'functions.sequences', 'functions.conic-focus', 'functions.polar', 'functions.parametric', 'functions.complex-multiply', 'functions.piecewise',
  'functions.binomial', 'functions.sigma-bars',
  'trig.right-triangle', 'trig.unit-circle', 'trig.wave', 'trig.identity-squares', 'trig.cosine-law', 'trig.phasor-sum', 'trig.sum-angle',
  'trig.radian-wrap', 'trig.equation-lines',
  'functions.steps', 'functions.log-scale'
];
function load() {
  const logged = [];
  const context = { console: Object.assign({}, console, { error: (...a) => logged.push(a.join(' ')), warn: (...a) => logged.push(a.join(' ')) }), Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/functions.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { logged });
}
const context = load();
const { MathWidgets, MotionKit, logged } = context;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);
/* Parameters plus derived values, as a mounted widget computes them. */
function state(id, patch = {}) {
  const def = MathWidgets.get(id);
  const s = Object.assign(MathWidgets.defaults(def), patch);
  return Object.assign(s, def.derive ? def.derive(s) : {});
}
const readout = (id, label, patch) => {
  const s = state(id, patch);
  return String(MathWidgets.get(id).readout.find(r => r.label === label && (!r.show || r.show(s))).value(s));
};
const PI = Math.PI;

test('every listed widget registers with valid parameters', () => {
  assert.deepEqual(Array.from(MathWidgets.errors), []);
  assert.deepEqual(Array.from(MathWidgets.list(), d => d.id).sort(), IDS.slice().sort());
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    Object.entries(def.params).forEach(([key, p]) => {
      assert.notEqual(p.default, undefined, `${id} ${key}`);
      assert.ok(p.label, `${id} ${key} has a label`);
      if (p.options) assert.ok(p.options.includes(p.default), `${id} ${key} starts at one of its options`);
    });
    const goals = Object.keys(def.goals);
    assert.ok(goals.length >= 2 && goals.length <= 5, `${id} has ${goals.length} goals`);
  });
});

/* One state per goal that a learner can reach with the knobs and controls. */
const REACHED = {
  'functions.transformer': { match: { a: -1, h: 2, k: 3 }, flip: { a: -1 }, shift: { h: -3, k: -2 }, squash: { a: 0.5 } },
  'functions.composition': { nine: { x: 1 }, stuck: { f: 'root', x: -3 }, agree: { x: -0.5 } },
  'functions.inverse-mirror': { 'one-to-one': { lo: 0 }, 'on-mirror': { x: 2 }, image: { x: 0 } },
  'functions.polynomial-roots': { touch: { r1: -0.5 }, triple: { r1: 1, r2: 1, r3: 1 }, 'both-down': { n: 2, negative: true }, 'never-negative': { n: 4, r1: -2, r2: -2, r3: 1, r4: 1 } },
  'functions.rational': { hole: { p1: -1 }, slant: { zeros: 2 }, 'flat-zero': { poles: 2 }, 'slant-through-origin': { zeros: 2, z1: -1, z2: 2.5, p1: 1.5 } },
  'functions.exp-log': { 'natural-base': { b: 2.72 }, 'log-of-one': { mode: 'inverse', x: 0 }, 'height-two': { x: 1 } },
  'functions.sequences': { 'limit-ten': { first: 5, r: 0.5 }, overshoot: { r: -0.5, stack: 1 }, constant: { r: 1 }, close: { n: 7 } },
  'functions.conic-focus': { circle: { c: 0 }, 'equal-strings': { t: PI / 2 }, eccentricity: { c: 4 }, hyperbola: { kind: 'hyperbola', diff: 3 } },
  'functions.polar': { pole: { theta: PI / 4 }, negative: { theta: PI / 2 }, complete: { theta: 2 * PI }, 'inner-loop': { curve: 'limacon', m: 1.5 } },
  'functions.parametric': { up: { t: 0 }, level: { t: 1.56 }, rest: { curve: 'cycloid', t: 0 }, equal: { t: 2.36 } },
  'functions.complex-multiply': { 'quarter-turn': { wx: 0, wy: 1 }, 'root-of-unity': { mode: 'powers', n: 4, zx: 0, zy: 1 }, real: { zx: 1, zy: 1, wx: 1, wy: -1 }, halve: { wx: 0.5, wy: 0 } },
  'functions.piecewise': { continuous: { k: 1.5 }, smooth: { left: 'square', k: -0.75, m: 0.5 }, 'jump-two': { left: 'square', k: 1.25 }, hole: { k: 1.5, owner: 'none' } },
  'functions.binomial': { ten: { n: 5, k: 2 }, coefficient: { n: 6, k: 4 }, 'row-sum': { n: 5 }, 'last-path': { path: 5 } },
  'functions.sigma-bars': { 'twenty-one': { from: 1 }, empty: { from: 4, to: 3 }, 'start-at-one': { shift: -1 }, single: { to: 2 } },
  'trig.right-triangle': { half: { angle: 30 }, 'equal-legs': { angle: 45 }, 'three-four-five': { angle: 37, hyp: 5 }, grow: { hyp: 8 } },
  'trig.unit-circle': { equal: { theta: 225 }, 'half-left': { theta: 150 }, 'quadrant-three': { theta: 200 }, 'negative-cosine': { theta: 240 } },
  'trig.wave': { match: { A: 2, B: 2, C: PI / 4, D: 0.5 }, 'period-pi': { B: 2 }, cosine: { C: -PI / 2 }, 'above-axis': { D: 1 } },
  'trig.identity-squares': { equal: { angle: 45 }, quarter: { angle: 30 }, 'secant-four': { divide: 'cos', angle: 60 } },
  'trig.cosine-law': { right: { gamma: 90 }, obtuse: { gamma: 120 }, two: { mode: 'swing', swing: 3.5 }, touch: { mode: 'swing', swing: 4.5 * Math.sin(35 * PI / 180) } },
  'trig.phasor-sum': { cancel: { A2: 1.2, phi: 180 }, align: { phi: 0 }, equal: { A2: 1.2, phi: 120 } },
  'trig.sum-angle': { right: { alpha: 50, beta: 40 }, double: { alpha: 30, beta: 30 }, 'seventy-five': { alpha: 45, beta: 30 } },
  'trig.radian-wrap': { one: { theta: 1 }, half: { theta: PI }, area: { theta: 2 }, full: { theta: 2 * PI } },
  'trig.equation-lines': { none: { c: 1.2 }, four: { hi: 4 * PI }, half: { c: 0.5 }, crest: { c: 1 } },
  'functions.steps': { whole: { x: 2 }, negative: { x: -1.4 }, bill: { kind: 'bill', x: 4 } },
  'functions.log-scale': { tenfold: { ratio: 3.16 }, hundred: { ratio: 1.93 }, bent: { kind: 'add' } }
};
test('a lesson can show every control alone', () => {
  IDS.forEach(id => {
    const { controls } = MathWidgets.get(id);
    (controls || []).forEach(c => {
      const name = c.id || c.key;
      assert.ok(name, `${id}: "${c.label}" has no id`);
      assert.equal(controls.filter(q => q.id === name || q.key === name).length, 1, `${id}: "${name}" names more than one control`);
    });
  });
});
test('goals are reachable inside the parameter bounds and open at the start', () => {
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    assert.deepEqual(Object.keys(REACHED[id]).sort(), Object.keys(def.goals).sort(), id);
    Object.entries(REACHED[id]).forEach(([name, patch]) => {
      Object.entries(patch).forEach(([key, v]) => {
        const p = def.params[key];
        assert.ok(p, `${id} has no param ${key}`);
        if (typeof v === 'number') assert.ok((p.min === undefined || v >= p.min) && (p.max === undefined || v <= p.max), `${id} ${name}: ${key} is out of bounds`);
        if (p.options) assert.ok(p.options.includes(v), `${id} ${name}: ${key} is not an option`);
      });
      assert.equal(MathWidgets.goalMet({ named: name }, state(id), def.goals), false, `${id} ${name} is solved at the start`);
      assert.equal(MathWidgets.goalMet({ named: name }, state(id, patch), def.goals), true, `${id} ${name} is not reached`);
    });
  });
});

test('floor, ceiling, and rounding agree with their definitions on both sides of zero', () => {
  const out = (kind, x) => state('functions.steps', { kind, x }).count;
  assert.deepEqual([-1.6, -1, -0.3, 0, 1.6, 2].map(x => out('floor', x)), [-2, -1, -1, 0, 1, 2]);
  assert.deepEqual([-1.6, -1, -0.3, 0, 1.6, 2].map(x => out('ceil', x) + 0), [-1, -1, 0, 0, 2, 2]);
  assert.deepEqual([-1.5, -1.6, 1.4, 1.5, 2.5].map(x => out('round', x)), [-1, -2, 1, 2, 3]);
  for (let k = -30; k <= 50; k++) {
    /* Tenths written as binary fractions must still land on whole numbers. */
    const s = state('functions.steps', { x: k * 0.1 });
    assert.equal(s.count, Math.floor(k / 10));
    assert.ok(!Object.is(s.count, -0));
  }
  const bill = (x, fee = 3) => state('functions.steps', { kind: 'bill', x, fee }).out;
  assert.deepEqual([-2, 0, 0.1, 1, 1.1, 4].map(x => bill(x)), [0, 0, 3, 3, 6, 12]);
  near(bill(2.4, 2.5), 7.5);
});

test('equal ratios give equal steps on a logarithmic axis, and equal differences do not', () => {
  const steps = values => values.slice(1).map((v, i) => Math.log10(v) - Math.log10(values[i]));
  [1.1, 1.5, 3.16, 4].forEach(ratio => {
    const s = state('functions.log-scale', { ratio });
    steps(Array.from(s.values)).forEach(d => near(d, s.jump, 1e-9));
    near(s.last, ratio ** 7, 1e-9);
    assert.ok(s.last < 1e5, 'the last value stays on the axis');
  });
  const s = state('functions.log-scale', { kind: 'add', gap: 5 });
  assert.deepEqual(Array.from(s.values), [1, 6, 11, 16, 21, 26, 31, 36]);
  const shrinking = steps(Array.from(s.values));
  shrinking.forEach((d, i) => { if (i) assert.ok(d < shrinking[i - 1]); });
});

test('every widget mounts without a page, describes each state, and survives extreme parameters', () => {
  IDS.forEach(id => [340, 700].forEach(width => {
    const def = MathWidgets.get(id);
    const handle = MathWidgets.mount(null, id, { width });
    assert.ok(!handle.missing, `${id}: ${handle.reason}`);
    const check = patch => {
      handle.setState(patch, { animate: null });
      MotionKit.testClock.advance(40);
      const text = def.describe(handle.getState());
      assert.ok(text.length > 40 && !/undefined\b(?! |\.)|NaN|\[object|null/.test(text), `${id}: ${text}`);
      def.readout.filter(r => !r.show || r.show(handle.getState())).forEach(r => assert.ok(!/NaN|Infinity|null|\[object/.test(String(r.value(handle.getState()))), `${id} ${r.label}`));
    };
    const start = MathWidgets.defaults(def);
    Object.values(REACHED[id]).forEach(patch => check(Object.assign({}, start, patch)));
    Object.entries(def.params).forEach(([key, p]) => {
      (p.options || [p.min, p.max].filter(Number.isFinite)).forEach(v => check(Object.assign({}, start, { [key]: v })));
    });
    handle.destroy();
  }));
  assert.deepEqual(logged, []);
});

test('transformations and their formulas agree', () => {
  assert.equal(readout('functions.transformer', '$g(x)$', { a: -2, h: 3, k: 1 }), '$-2\\,(x - 3)^2 + 1$');
  assert.equal(readout('functions.transformer', '$g(x)$', { base: 'sine', b: 2, h: -1 }), '$\\sin (2\\,(x + 1))$');
  assert.equal(readout('functions.transformer', '$g(x)$', { a: 0, k: -1.5 }), '$-1.5$');
  /* Doubling the input of a square is the same graph as four times the output. */
  assert.ok(state('functions.transformer', { b: 2, ta: 4, th: 0, tk: 0 }).matched);
  assert.ok(!state('functions.transformer', { b: 2, ta: 2, th: 0, tk: 0 }).matched);
});

test('composition depends on the order and stops at undefined values', () => {
  const s = state('functions.composition', { x: 1 });
  assert.deepEqual([s.u, s.y, s.other], [3, 9, 3]);
  assert.equal(state('functions.composition', { g: 'reciprocal', x: 0 }).defined, false);
  assert.equal(state('functions.composition', { x: 1, order: 'gf' }).y, 3);
});

test('the horizontal line test decides whether an inverse exists', () => {
  assert.equal(state('functions.inverse-mirror').oneToOne, false);
  assert.equal(state('functions.inverse-mirror', { lo: 0 }).oneToOne, true);
  assert.equal(state('functions.inverse-mirror', { lo: -3, hi: 0 }).oneToOne, true);
  assert.equal(readout('functions.inverse-mirror', '$f^{-1}(x)$', { lo: -3, hi: 0 }), '$-\\sqrt{x + 2}$');
  assert.equal(readout('functions.inverse-mirror', '$f^{-1}(x)$', { lo: 0 }), '$\\sqrt{x + 2}$');
  assert.equal(state('functions.inverse-mirror', { fn: 'sine', lo: -1.5, hi: 1.5 }).oneToOne, true);
  assert.equal(state('functions.inverse-mirror', { fn: 'sine', lo: -3, hi: 3 }).oneToOne, false);
});

test('roots, multiplicities, and end behavior', () => {
  const s = state('functions.polynomial-roots', { n: 4, r1: 1, r2: 1, r3: 1, r4: -2, negative: true });
  assert.deepEqual([s.degree, s.distinct, s.flat, s.touching, s.left, s.right], [4, 2, 1, 0, 'down', 'down']);
  assert.equal(readout('functions.polynomial-roots', '$p(x)$', { r1: 0, r2: 0, r3: -1.5 }), '$(x + 1.5)x^2$');
  assert.deepEqual([state('functions.polynomial-roots').left, state('functions.polynomial-roots').right], ['down', 'up']);
});

test('rational functions cancel common factors and find their long-run line', () => {
  const at = patch => state('functions.rational', patch);
  assert.deepEqual([at({}).asymptotes, at({}).holes, at({}).level], [1, 0, 1]);
  assert.deepEqual([at({ p1: -1 }).asymptotes, at({ p1: -1 }).holes], [0, 1]);
  /* (x + 1)(x - 3) / (x - 1.5) = x - 0.5 - 3.75 / (x - 1.5) */
  assert.ok(at({ zeros: 2 }).slant);
  near(at({ zeros: 2 }).offset, -0.5);
  const f = x => (x + 1) * (x - 3) / (x - 1.5);
  near(f(1e6) - 1e6, -0.5, 1e-4);
  /* One copy of a double pole cancels: the asymptote stays and no hole appears. */
  const twice = at({ poles: 2, p1: -1, p2: -1 });
  assert.deepEqual([twice.asymptotes, twice.holes], [1, 0]);
});

test('exponential curve without its partner never names the logarithm', () => {
  const text = partner => { const s = state('functions.exp-log', { b: 4, x: 0.5, mode: 'inverse', partner }); const def = MathWidgets.get('functions.exp-log'); return [def.describe(s)].concat(def.readout.filter(r => r.show(s)).map(r => r.value(s))).join(' '); };
  assert.match(text(true), /logarithm.*\\log/);
  assert.doesNotMatch(text(false), /log|mirror/);
  assert.match(text(false), /height is 2\./);
});

test('exponential slope is height times the logarithm of the base', () => {
  const s = state('functions.exp-log', { b: 3, x: 0.5 });
  const h = 1e-6;
  near(s.slope, (Math.pow(3, 0.5 + h) - Math.pow(3, 0.5 - h)) / (2 * h), 1e-6);
});

test('sequence totals and limits', () => {
  const s = state('functions.sequences', { first: 4, r: 0.5, n: 6 });
  near(s.total, 4 * (1 - Math.pow(0.5, 6)) / 0.5);
  near(s.limit, 8);
  near(state('functions.sequences', { kind: 'arithmetic', first: 1, d: 1, n: 12 }).total, 78);
  assert.equal(state('functions.sequences', { r: 1.1 }).limit, null);
  assert.equal(state('functions.sequences', { r: -1 }).converges, false);
});

test('conic points keep their defining distances', () => {
  for (let i = 0; i < 24; i++) {
    const t = i * 2 * PI / 24;
    const e = state('functions.conic-focus', { t });
    near(e.d1 + e.d2, 10);
    const h = state('functions.conic-focus', { kind: 'hyperbola', t });
    near(Math.abs(h.d1 - h.d2), 4);
    const p = state('functions.conic-focus', { kind: 'parabola', p: 0.7, t });
    near(p.d1, p.d2);
  }
  near(state('functions.conic-focus').e, 0.6);
});

test('a conic drawn to scale states real lengths and keeps the asked length to itself', () => {
  const def = MathWidgets.get('functions.conic-focus');
  const bed = state('functions.conic-focus', { sum: 10.4, c: 4.8, unit: 2.5, t: PI / 2, parts: 'ask' });
  near(bed.b * bed.unit, 5);
  assert.ok(def.describe(bed).includes('foci 12 from its center') && def.describe(bed).includes('add up to 26'), def.describe(bed));
  assert.ok(!/\b5\b/.test(def.describe(bed)), def.describe(bed));
  assert.equal(def.readout[0].value(bed), '$13.00 + 13.00 = 26$');
  const branch = state('functions.conic-focus', { kind: 'hyperbola', parts: 'ask', t: 0.9 });
  near(branch.a, 2);
  assert.ok(/question mark/.test(def.describe(branch)));
  /* Without the new parameters the text is the old one. */
  assert.ok(!/named|question mark/.test(def.describe(state('functions.conic-focus'))));
});

test('parametric velocities match the paths', () => {
  const h = 1e-5;
  ['circle', 'lissajous', 'cycloid', 'flight'].forEach(curve => [0.7, 2.9, 5.1].forEach(t => {
    const [a, b, s] = [t - h, t + h, t].map(q => state('functions.parametric', { curve, t: q }));
    near(s.vx, (b.x - a.x) / (2 * h), 1e-6);
    near(s.vy, (b.y - a.y) / (2 * h), 1e-6);
  }));
});

test('complex products multiply lengths and add angles', () => {
  const s = state('functions.complex-multiply', { zx: 1, zy: 1, wx: 0, wy: 1.5 });
  near(s.modP, Math.SQRT2 * 1.5);
  near(s.argP, 135, 1e-4);
  near(state('functions.complex-multiply', { n: 6, zx: 0.5, zy: Math.sqrt(3) / 2 }).miss, 0, 1e-9);
  assert.equal(readout('functions.complex-multiply', 'Last power', { mode: 'powers', n: 3, zx: 0, zy: 1 }), '$z^{3} = -i$');
});

test('piecewise readouts state the value and the rule', () => {
  const s = state('functions.piecewise');
  near(s.gap, -2.5);
  assert.equal(s.value, -1);
  assert.equal(readout('functions.piecewise', 'At the break', { owner: 'none' }), 'undefined');
  assert.ok(readout('functions.piecewise', '$f(x)$', { m: -1, k: 2 }).includes('-x + 3'));
});

test('Pascal entries count distinct paths', () => {
  const def = MathWidgets.get('functions.binomial');
  for (let n = 1; n <= 7; n++) {
    for (let k = 0; k <= n; k++) {
      const total = state('functions.binomial', { n, k }).count;
      const words = new Set();
      for (let path = 0; path < total; path++) words.add(def.readout[2].value(state('functions.binomial', { n, k, path })).split(' ')[0]);
      assert.equal(words.size, total);
      words.forEach(w => { assert.equal(w.length, n); assert.equal(w.split('b').length - 1, k); });
    }
  }
  assert.equal(readout('functions.binomial', 'Term', { n: 3, k: 1 }), '$3a^{2}b$ of $(a+b)^{3}$');
});

test('relabelling a sum keeps its value, and empty sums are zero', () => {
  assert.equal(state('functions.sigma-bars', { rule: 'square', from: 2, to: 6 }).sum, 90);
  assert.equal(state('functions.sigma-bars', { rule: 'square', from: 2, to: 6, shift: 3 }).sum, 90);
  assert.ok(readout('functions.sigma-bars', 'Sum', { rule: 'square', shift: -1 }).includes('\\sum_{j=1}^{5} (j + 1)^2 = 90'));
  assert.deepEqual([state('functions.sigma-bars', { from: 5, to: 2 }).count, state('functions.sigma-bars', { from: 5, to: 2 }).sum], [0, 0]);
});

test('triangle ratios depend on the angle and not on size', () => {
  const [a, b] = [state('trig.right-triangle', { hyp: 3 }), state('trig.right-triangle', { hyp: 8 })];
  near(a.opp / a.h, b.opp / b.h);
  near(a.adj / a.h, b.adj / b.h);
  assert.ok(b.h > a.h);
});

test('exact values on the unit circle match their decimals', () => {
  const value = tex => {
    const t = tex.replace(/\$/g, '');
    const sign = t[0] === '-' ? -1 : 1;
    const m = t.replace('-', '').match(/^(?:\\frac\{(.+)\}\{(\d)\}|\\sqrt\{(\d)\}|([\d.]+))$/);
    assert.ok(m, `cannot read ${tex}`);
    if (m[3]) return sign * Math.sqrt(Number(m[3]));
    if (m[4] !== undefined) return sign * Number(m[4]);
    const root = m[1].match(/\\sqrt\{(\d)\}/);
    return sign * (root ? Math.sqrt(Number(root[1])) : Number(m[1])) / Number(m[2]);
  };
  for (let theta = 0; theta <= 360; theta += 5) {
    const a = theta * PI / 180;
    near(value(readout('trig.unit-circle', '$\\sin\\theta$', { theta })), Math.sin(a), 6e-4);
    near(value(readout('trig.unit-circle', '$\\cos\\theta$', { theta })), Math.cos(a), 6e-4);
    const tan = readout('trig.unit-circle', '$\\tan\\theta$', { theta, showTan: true });
    if (theta % 180 === 90) assert.equal(tan, 'undefined'); else near(value(tan), Math.tan(a), 6e-4);
  }
  assert.equal(readout('trig.unit-circle', '$\\theta$', { theta: 135, unit: 'radians' }), '$\\frac{3\\pi}{4}$');
  assert.equal(state('trig.unit-circle', { theta: 235 }).reference, 55);
});

test('identities hold at every angle', () => {
  for (let angle = 5; angle <= 85; angle += 5) {
    ['one', 'cos', 'sin'].forEach(divide => { const s = state('trig.identity-squares', { angle, divide }); near(s.first + s.second, s.total, 1e-9); });
  }
  for (let alpha = 10; alpha <= 45; alpha += 5) {
    for (let beta = 10; beta <= 45; beta += 5) {
      const s = state('trig.sum-angle', { alpha, beta });
      near(s.qy + s.up, Math.sin((alpha + beta) * PI / 180), 1e-12);
      near(s.qx - s.back, Math.cos((alpha + beta) * PI / 180), 1e-12);
    }
  }
});

test('the correction term changes sign at a right angle, and the free side makes 0, 1, or 2 triangles', () => {
  assert.ok(state('trig.cosine-law', { gamma: 60 }).correction < 0);
  near(state('trig.cosine-law', { gamma: 90 }).correction, 0, 1e-12);
  near(state('trig.cosine-law', { gamma: 90 }).c, 5, 1e-12);
  assert.ok(state('trig.cosine-law', { gamma: 120 }).correction > 0);
  const count = swing => state('trig.cosine-law', { mode: 'swing', swing }).count;
  assert.deepEqual([2, 2.5, 4.5 * Math.sin(35 * PI / 180), 3, 4.4, 4.5, 5].map(count), [0, 0, 1, 2, 2, 1, 1]);
});

test('two waves add to one wave with the amplitude of the arrow sum', () => {
  const s = state('trig.phasor-sum', { A1: 1.1, A2: 0.7, phi: 40 });
  for (let t = 0; t < 7; t += 0.5) {
    near(1.1 * Math.sin(t) + 0.7 * Math.sin(t + 40 * PI / 180), s.R * Math.sin(t + s.lead * PI / 180), 1e-12);
  }
});

test('trigonometric equations list every solution once', () => {
  const list = patch => Array.from(state('trig.equation-lines', patch).solutions);
  const same = (a, b) => { assert.equal(a.length, b.length, JSON.stringify(a)); a.forEach((v, i) => near(v, b[i], 1e-9)); };
  same(list({ c: 0.5 }), [PI / 6, 5 * PI / 6]);
  same(list({ fn: 'cos', c: -0.5 }), [2 * PI / 3, 4 * PI / 3]);
  same(list({ c: 1 }), [PI / 2]);
  same(list({ c: 0 }), [0, PI, 2 * PI]);
  same(list({ fn: 'tan', c: 1 }), [PI / 4, 5 * PI / 4]);
  same(list({ c: 1.2 }), []);
  assert.equal(readout('trig.equation-lines', 'All solutions', { c: 0.5 }), '$x = \\frac{\\pi}{6} + 2\\pi k,\\ \\frac{5\\pi}{6} + 2\\pi k$');
  assert.equal(readout('trig.equation-lines', 'All solutions', { fn: 'tan', c: 0 }), '$x = \\pi k$');
});

test('arc length and sector area follow the radian measure', () => {
  const s = state('trig.radian-wrap', { theta: 2, r: 1.5 });
  near(s.arc, 3);
  near(s.area, 2.25);
});

test('trigonometry figures leave out the values that a lesson asks for', () => {
  const says = (id, patch) => MathWidgets.get(id).describe(state(id, patch));
  const rows = (id, patch) => Array.from(MathWidgets.get(id).readout.filter(r => !r.show || r.show(state(id, patch))), r => r.label);
  assert.match(says('trig.right-triangle', {}), /sine is/);
  assert.doesNotMatch(says('trig.right-triangle', { words: 'plain' }), /sine|opposite|hypotenuse/);
  assert.equal(readout('trig.right-triangle', 'Upright ÷ slanted', { angle: 30, words: 'plain' }), '3.0 ÷ 6.0 = 0.50');
  assert.deepEqual(rows('trig.right-triangle', {}), ['$\\sin\\theta$', '$\\cos\\theta$', '$\\tan\\theta$']);
  assert.match(says('trig.radian-wrap', { theta: PI / 2 }), /3\.14/);
  const asked = says('trig.radian-wrap', { theta: PI / 2, unit: 'deg', ask: true });
  assert.match(asked, /90\.0 degrees/);
  assert.doesNotMatch(asked, /3\.14|6\.28/);
  assert.deepEqual(rows('trig.sum-angle', { ask: true }), ['Now']);
  assert.deepEqual(rows('trig.equation-lines', { only: true }), ['Equation', 'In the interval']);
  assert.doesNotMatch(says('trig.equation-lines', { only: true }), /repeats/);
});

/* One arrow press on the named knob: the change it makes to the parameters. */
function press(id, start, name, key, width = 340) {
  const handle = MathWidgets.mount(null, id, { width });
  const settle = () => MotionKit.testClock.advance(1200);
  handle.setState(start, { animate: null });
  settle();
  const find = el => (el.attributes['aria-label'] === name && el.attributes.role === 'slider' ? el : el.children.reduce((hit, c) => hit || find(c), null));
  const before = handle.getState();
  find(handle.el).dispatch('keydown', { key });
  settle();
  const after = handle.getState();
  handle.destroy();
  return k => after[k] - before[k];
}
test('one arrow press moves a knob by one visible step at phone and desktop width', () => {
  [340, 700].forEach(width => {
    const moves = (id, start, name, key, param, by, eps = 1e-6) => near(press(id, start, name, key, width)(param), by, eps);
    moves('functions.steps', {}, 'Input', 'ArrowRight', 'x', 0.1);
    moves('functions.steps', { kind: 'bill' }, 'Input', 'ArrowLeft', 'x', -0.1);
    moves('functions.log-scale', {}, 'Last value', 'ArrowUp', 'ratio', 0.02);
    moves('functions.log-scale', { kind: 'add' }, 'Last value with equal differences', 'ArrowDown', 'gap', -0.5);
  });
});
