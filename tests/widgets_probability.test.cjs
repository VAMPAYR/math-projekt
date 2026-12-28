const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = ['tree', 'bayes-grid', 'galton', 'large-numbers', 'binomial', 'normal', 'clt', 'confidence', 'hypothesis', 'regression', 'correlation', 'summary',
  'counting', 'geometric', 'expected-value', 'data-chart', 'density-cdf', 'joint-table', 't-compare', 'chi-square', 'simpson', 'histogram-bins', 'poisson', 'confidence-interval', 'paired-differences'].map(name => `prob.${name}`);
function load() {
  const logged = [];
  const keep = (...a) => logged.push(a.join(' '));
  const context = { console: Object.assign({}, console, { error: keep, warn: keep }), Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/probability.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { logged });
}
const { MathWidgets, MotionKit, ProbabilityMath: PM, logged } = load();
const near = (a, b, eps = 1e-9, note = '') => assert.ok(Math.abs(a - b) <= eps, `${note} ${a} is not within ${eps} of ${b}`);
const range = n => Array.from({ length: n }, (_, i) => i);
const total = list => list.reduce((a, b) => a + b, 0);
/* Simpson's rule: an independent check of every cumulative function. */
function integrate(f, a, b, n = 4000) {
  const h = (b - a) / n;
  let t = f(a) + f(b);
  for (let i = 1; i < n; i++) t += f(a + i * h) * (i % 2 ? 4 : 2);
  return t * h / 3;
}
/* Parameters plus derived values, as a mounted widget computes them. */
function state(id, patch = {}) {
  const def = MathWidgets.get(id);
  const s = Object.assign(MathWidgets.defaults(def), patch);
  return Object.assign(s, def.derive ? def.derive(s) : {});
}

test('the normal functions match known values and a numerical integral', () => {
  near(PM.normPdf(0), 0.3989422804014327, 1e-15);
  near(PM.normCdf(0), 0.5, 1e-15);
  near(PM.normCdf(1.96), 0.9750021048517795, 1e-12);
  near(PM.normCdf(1) - PM.normCdf(-1), 0.6826894921370859, 1e-12);
  near(PM.normCdf(-5) / 2.866515718791939e-7, 1, 1e-9);
  near(PM.normInv(0.975), 1.959963984540054, 1e-9);
  near(PM.normInv(0.95), 1.6448536269514722, 1e-9);
  [-3.7, -1.2, 0.4, 2.9].forEach(z => {
    near(PM.normCdf(z), integrate(PM.normPdf, -12, z), 1e-10);
    near(PM.normInv(PM.normCdf(z)), z, 1e-8);
  });
});

test('the t functions match known values and a numerical integral', () => {
  near(PM.tPdf(0, 1), 1 / Math.PI, 1e-13);
  near(PM.tCdf(1, 1), 0.75, 1e-12);
  near(PM.tCdf(1, 2), 0.5 + 1 / (2 * Math.sqrt(3)), 1e-12);
  near(PM.tInv(0.975, 1), 12.706204736432095, 1e-6);
  near(PM.tInv(0.975, 10), 2.2281388519649385, 1e-8);
  near(PM.tInv(0.975, 30), 2.0422724563012373, 1e-8);
  [3, 8, 78].forEach(df => [-2.4, 0.3, 1.9].forEach(t => near(PM.tCdf(t, df), 0.5 + integrate(x => PM.tPdf(x, df), 0, t), 1e-10)));
  near(PM.tCdf(1.3, 1e6), PM.normCdf(1.3), 1e-6);
});

test('the chi-square functions match known values and a numerical integral', () => {
  near(PM.chi2Inv(0.95, 1), 3.841458820694124, 1e-7);
  near(PM.chi2Inv(0.95, 5), 11.070497693516351, 1e-7);
  near(PM.chi2Inv(0.95, 10), 18.307038053275146, 1e-7);
  [0.4, 3, 11, 40].forEach(x => {
    near(PM.chi2Cdf(x, 2), 1 - Math.exp(-x / 2), 1e-12);
    near(PM.chi2Tail(x, 2) / Math.exp(-x / 2), 1, 1e-10);
    near(PM.chi2Cdf(x, 5) + PM.chi2Tail(x, 5), 1, 1e-12);
    near(PM.chi2Cdf(x, 5), integrate(v => PM.chi2Pdf(v, 5), 0, x, 20000), 1e-7);
  });
  /* One degree of freedom is the square of a standard normal value. */
  near(PM.chi2Tail(1.96 * 1.96, 1), 2 * PM.normCdf(-1.96), 1e-11);
});

test('binomial and Poisson probabilities are exact, add to 1, and agree in the limit', () => {
  near(PM.binomPmf(5, 10, 0.5), 252 / 1024, 1e-13);
  near(PM.binomCdf(3, 10, 0.3), 0.6496107184, 1e-10);
  near(total(range(41).map(k => PM.binomPmf(k, 40, 0.37))), 1, 1e-11);
  assert.deepEqual([PM.binomPmf(0, 6, 0), PM.binomPmf(6, 6, 1), PM.binomPmf(7, 6, 0.5)], [1, 1, 0]);
  near(PM.poissonPmf(0, 3), Math.exp(-3), 1e-14);
  near(PM.poissonPmf(4, 3), Math.exp(-3) * 81 / 24, 1e-13);
  near(PM.poissonCdf(4, 3), Math.exp(-3) * (1 + 3 + 4.5 + 4.5 + 3.375), 1e-12);
  near(total(range(60).map(k => PM.poissonPmf(k, 8))), 1, 1e-12);
  near(PM.binomPmf(3, 200000, 2 / 200000), PM.poissonPmf(3, 2), 1e-5);
  assert.deepEqual([PM.choose(6, 2), PM.choose(6, 3), PM.permute(5, 3), PM.factorial(5), PM.choose(3, 5)], [15, 20, 60, 120, 0]);
});

test('sample statistics match hand calculations', () => {
  const five = PM.fiveNumber([12, 3, 4, 4, 5, 6, 7, 8, 9]);
  assert.equal(five.median, 6);
  near(PM.deviation([2, 4, 4, 4, 5, 5, 7, 9], true), 2);
  near(PM.deviation([1, 2, 3, 4, 5]), Math.sqrt(2.5));
  near(PM.correlation([1, 2, 3], [2, 4, 6]), 1);
  near(PM.correlation([-1, 0, 1], [1, 0, 1]), 0);
  const fit = PM.leastSquares([0, 1, 2], [1, 3, 4]);
  near(fit.slope, 1.5);
  near(fit.intercept, 7 / 6);
  near(fit.sse, 1 / 6);
  near(PM.squaredError([0, 1, 2], [1, 3, 4], fit.slope, fit.intercept), fit.sse);
  const r = PM.pooledT([1, 2, 3, 4, 5], [2, 4, 6, 8, 10]);
  near(r.t, 3 / Math.sqrt(6.25 * 0.4));
  assert.equal(r.df, 8);
  near(r.p, 1 - 2 * integrate(x => PM.tPdf(x, 8), 0, r.t), 1e-9);
  const pairs = PM.pairedT([1, 2, 3, 4, 5], [2, 4, 6, 8, 10]);
  near(pairs.t, 3 / Math.sqrt(2.5 / 5));
  assert.equal(pairs.df, 4);
  near(pairs.p, 1 - 2 * integrate(x => PM.tPdf(x, 4), 0, pairs.t), 1e-9);
  assert.deepEqual([[1, 3, 1, 4, 4, 0], [2, 2, 2], [0, 1, 0, 1], [5, 4, 3]].map(c => PM.peaks(c)), [2, 1, 2, 1]);
});

test('the generator repeats for one seed and is fair across seeds', () => {
  const draw = (seed, stream) => { const next = PM.rng(seed, stream); return range(5).map(next); };
  assert.deepEqual(draw(4, 2), draw(4, 2));
  assert.notDeepEqual(draw(4, 2), draw(5, 2));
  assert.notDeepEqual(draw(4, 2), draw(4, 3));
  /* A fair die must pass the 5% cutoff in about 5% of all samples. */
  const over = range(2000).filter(i => state('prob.chi-square', { seed: i + 1 }).pValue < 0.05).length / 2000;
  near(over, 0.05, 0.015);
  /* Averages of samples spread by sigma over the root of n, over many seeds. */
  ['skewed', 'flat', 'humps', 'rare'].forEach(pop => {
    const ratios = range(40).map(i => { const s = state('prob.clt', { pop, seed: i + 1, time: 1 }); return s.spread / s.error; });
    near(PM.mean(ratios), 1, 0.03, pop);
  });
});

test('every listed widget registers with valid parameters', () => {
  assert.deepEqual(Array.from(MathWidgets.errors), []);
  assert.deepEqual(Array.from(MathWidgets.list(), d => d.id).sort(), IDS.slice().sort());
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    Object.entries(def.params).forEach(([key, p]) => {
      assert.ok(p.label, `${id} ${key} has a label`);
      if (p.min !== undefined) assert.ok(p.default >= p.min && p.default <= p.max, `${id} ${key} starts inside its bounds`);
      if (p.options) assert.ok(p.options.includes(p.default), `${id} ${key} starts at one of its options`);
    });
    const goals = Object.keys(def.goals);
    assert.ok(goals.length >= 2 && goals.length <= 5, `${id} has ${goals.length} goals`);
    /* Chance is repeatable: a widget with a sample number also offers a new sample. */
    if (def.params.seed) assert.ok(def.controls.some(c => c.id === 'sample') || id === 'prob.bayes-grid', `${id} offers a new sample`);
  });
});

/* One state per goal that a learner can reach with the knobs and controls. */
const REACHED = {
  'prob.tree': { gathered: { gather: 1 }, 'half-total': { pB: 0.7 }, independent: { qB: 0.5 }, 'path-twelve': { pB: 0.2 } },
  'prob.bayes-grid': { positives: { stage: 2 }, 'even-chance': { base: 0.1 }, 'better-test': { spec: 0.995 } },
  'prob.galton': { 'all-down': { drop: MathWidgets.get('prob.galton').params.drop.max }, 'mean-seven': { rows: 14 }, lopsided: { p: 0.8 } },
  'prob.large-numbers': { 'two-thousand': { n: 2500 }, 'within-two-percent': { n: 700 }, surplus: { measure: 1 } },
  'prob.binomial': { 'most-likely': { lo: 5, hi: 5 }, 'ninety-five': { lo: 2, hi: 8 }, 'mean-six': { p: 0.6 }, narrow: { n: 20, p: 0.1 } },
  'prob.normal': { 'two-sigma': { a: -2, b: 2 }, half: { a: 0, b: 4 }, 'top-tail': { a: 2, b: 4 }, 'five-percent-tails': { side: 'outside', a: -1.95, b: 1.95 } },
  'prob.clt': { 'three-hundred': { time: 0.8 }, quarter: { n: 16 }, 'bell-from-skew': { n: 30, time: 0.7 } },
  'prob.confidence': { 'catch-all': { level: 99 }, 'coin-flip': { level: 50 }, 'half-width': { n: 64 } },
  'prob.hypothesis': { 'five-percent': { cut: 1.65 }, 'power-eighty': { cut: 1.65, n: 25 }, 'equal-errors': { cut: 1 } },
  'prob.regression': { best: { m: 0.45, b: 1.5 }, 'through-center': { m: 0, b: 3.7 }, downhill: { mode: 'points', ys: [6.6, 6, 5, 4.4, 3.4, 2, 1] } },
  'prob.correlation': { 'strong-negative': { r: -0.9 }, 'hidden-curve': { shape: 'curve', r: 0 }, flip: { r: 0.2, outlier: true, ox: 3, oy: -3 } },
  'prob.summary': { pull: { data: [3, 4, 4, 5, 6, 7, 8, 9, 20] }, equal: { data: [3, 4, 4, 5, 6, 7, 8, 9, 8] }, balance: { auto: false, pivot: 6.4 } },
  'prob.counting': { merged: { merge: 1 }, sixty: { n: 5, k: 3 }, fifteen: { n: 6, merge: 1 } },
  'prob.geometric': { half: { size: 0.8 }, 'six-hundred': { count: 700 }, 'three-quarters': { scene: 'meeting', size: 0.5 } },
  'prob.expected-value': { fair: { price: 5.5 }, 'hundred-spins': { spins: 100 }, 'expected-ten': { cut1: 0.35, cut2: 0.65, mid: 10 } },
  'prob.data-chart': { 'largest-total': { pick: 1 }, 'biggest-jump': { pick: 2 }, 'first-lead': { pick: 3 } },
  'prob.density-cdf': { median: { x: 3 }, ninetieth: { x: 4.3 }, steepest: { x: 3 } },
  'prob.joint-table': { independent: { dep: 0 }, impossible: { dep: 1 }, 'third-row': { at: 2 } },
  'prob.t-compare': { 'below-five': { shift: 12 }, 'more-data': { n: 40 }, 'heavy-tails': { n: 3 } },
  'prob.chi-square': { surprise: { bias: 0.3 }, 'subtle-load': { bias: 0.1, rolls: 600 } },
  'prob.simpson': { reverse: { mixA: 0.8, mixB: 0.2 }, tie: { mixA: 0.7, mixB: 0.4 }, 'same-mix': { mixB: 0.35 } },
  'prob.histogram-bins': { 'two-peaks': { width: 1 }, noise: { width: 0.2 }, 'long-tail': { data: 'skewed' } },
  'prob.poisson': { 'long-run': { time: 160 }, 'often-empty': { rate: 1 }, waiting: { view: 'gaps' } },
  'prob.confidence-interval': { revealed: { reveal: true }, narrow: { level: 95, n: 40 }, missed: { reveal: true, level: 60 } },
  'prob.paired-differences': { collapsed: { merge: 1 }, 'pairs-only': { effect: 7 }, 'alike-subjects': { between: 0 } }
};
test('goals are reachable inside the parameter bounds and open at the start', () => {
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    assert.deepEqual(Object.keys(REACHED[id]).sort(), Object.keys(def.goals).sort(), id);
    Object.entries(REACHED[id]).forEach(([name, patch]) => {
      Object.entries(patch).forEach(([key, v]) => {
        const p = def.params[key];
        assert.ok(p, `${id} has no param ${key}`);
        if (typeof v === 'number') assert.ok((p.min === undefined || v >= p.min) && (p.max === undefined || v <= p.max), `${id} ${name}: ${key} is out of bounds`);
        if (typeof v === 'number' && p.step) near(v / p.step, Math.round(v / p.step), 1e-6, `${id} ${name}: ${key} is off the steps of its control`);
        if (p.options) assert.ok(p.options.includes(v), `${id} ${name}: ${key} is not an option`);
      });
      assert.equal(MathWidgets.goalMet({ named: name }, state(id), def.goals), false, `${id} ${name} is solved at the start`);
      assert.equal(MathWidgets.goalMet({ named: name }, state(id, patch), def.goals), true, `${id} ${name} is not reached`);
    });
  });
});

/* Parameters a learner moves with a knob on the figure. Those with a control come from the definition. */
const KNOBS = {
  'prob.tree': ['pA', 'pB', 'qB'], 'prob.large-numbers': ['n'], 'prob.binomial': ['lo', 'hi'], 'prob.normal': ['a', 'b'], 'prob.hypothesis': ['cut', 'effect'],
  'prob.regression': ['m', 'b', 'ys', 'xs'], 'prob.correlation': ['ox', 'oy'], 'prob.summary': ['pivot', 'data'], 'prob.geometric': ['size'],
  'prob.expected-value': ['cut1', 'cut2', 'price'], 'prob.data-chart': ['pick'], 'prob.density-cdf': ['x'], 'prob.joint-table': ['at'], 'prob.t-compare': ['shift'],
  'prob.simpson': ['mixA', 'mixB'], 'prob.histogram-bins': ['width'], 'prob.confidence-interval': ['level'], 'prob.paired-differences': ['effect']
};
test('"Show me" reaches every goal from any state a learner can leave behind', () => {
  const next = PM.rng(11, 1);
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    const free = new Set((KNOBS[id] || []).concat(def.controls.map(c => c.key).filter(Boolean)));
    const wander = () => {
      const patch = def.params.seed ? { seed: 1 + Math.floor(next() * 400) } : {};
      free.forEach(key => {
        const p = def.params[key];
        if (Array.isArray(p.default)) patch[key] = p.default.map(() => (id === 'prob.summary' ? Math.floor(next() * 21) : Math.round(next() * (key === 'xs' ? 100 : 70)) / 10));
        else if (p.options) patch[key] = p.options[Math.floor(next() * p.options.length)];
        else if (typeof p.default === 'boolean') patch[key] = next() < 0.5;
        else { const step = p.step || (p.max - p.min) / 1000; patch[key] = Math.min(p.max, p.min + step * Math.floor(next() * ((p.max - p.min) / step + 1))); }
      });
      if (id === 'prob.expected-value') patch.cut2 = Math.min(0.95, Math.max(patch.cut2, patch.cut1 + 0.05));
      return patch;
    };
    Object.entries(def.goals).forEach(([name, goal]) => {
      assert.ok(goal.solution, `${id} ${name} has a solution`);
      [{}].concat(range(40).map(wander)).forEach(from => {
        const before = state(id, from);
        const patch = typeof goal.solution === 'function' ? goal.solution(before) : goal.solution;
        const note = `${id} ${name}: ${JSON.stringify(patch)} from ${JSON.stringify(from)}`;
        Object.entries(patch).forEach(([key, v]) => {
          const p = def.params[key];
          assert.ok(p, `${note} names a derived value`);
          if (typeof v === 'number') assert.ok(Number.isFinite(v) && (p.min === undefined || v >= p.min) && (p.max === undefined || v <= p.max), `${note} leaves the range of ${key}`);
          /* A new sample is an answer only when the goal asks for one. */
          const asked = key === 'seed' && id === 'prob.confidence-interval' && name === 'missed';
          if (JSON.stringify(v) !== JSON.stringify(before[key])) assert.ok(free.has(key) || asked, `${note} moves ${key}, which the learner cannot`);
        });
        assert.ok(MathWidgets.goalMet({ named: name }, state(id, Object.assign({}, from, patch)), def.goals), `${note} misses the goal`);
      });
    });
  });
});

test('every widget mounts without a page, describes each state, and survives extreme parameters', () => {
  const extra = {
    'prob.data-chart': [{ b: [], labels: ['Mon', 'Tue', 'Wed'], a: [3, 9, 4], names: ['Rain'], unit: 'mm' }],
    'prob.joint-table': [{ table: [1, 2, 1, 2, 4, 2, 1, 2, 1] }],
    'prob.chi-square': [{ counts: [30, 14, 16], model: [2, 1, 1], names: ['round', 'long', 'flat'] }]
  };
  IDS.forEach(id => [340, 700].forEach(width => {
    const def = MathWidgets.get(id);
    const start = MathWidgets.defaults(def);
    const check = (handle, patch) => {
      handle.setState(patch, { animate: null });
      MotionKit.testClock.advance(40);
      const s = handle.getState();
      const text = def.describe(s);
      assert.ok(text.length > 40 && !/undefined|NaN|Infinity|\[object|null/.test(text), `${id}: ${text}`);
      def.readout.filter(r => !r.show || r.show(s)).forEach(r => assert.ok(!/undefined|NaN|Infinity|null|\[object/.test(String(r.value(s))), `${id} ${r.label}`));
    };
    const handle = MathWidgets.mount(null, id, { width });
    assert.ok(!handle.missing, `${id}: ${handle.reason}`);
    Object.values(REACHED[id]).forEach(patch => check(handle, Object.assign({}, start, patch)));
    if (width === 700) Object.entries(def.params).forEach(([key, p]) => {
      (p.options || [p.min, p.max].filter(Number.isFinite)).forEach(v => check(handle, Object.assign({}, start, { [key]: v })));
    });
    handle.destroy();
    (extra[id] || []).forEach(params => {
      const other = MathWidgets.mount(null, id, { width, params });
      assert.ok(!other.missing, `${id} with its own data: ${other.reason}`);
      check(other, params);
      other.destroy();
    });
  }));
  assert.deepEqual(logged, []);
});

test('derived quantities follow the formulas on the page', () => {
  const tree = state('prob.tree', { pA: 0.6, pB: 0.5, qB: 0.2 });
  near(tree.total, 0.38);
  near(tree.both, 0.3);
  const bayes = state('prob.bayes-grid', { base: 0.01, sens: 0.9, spec: 0.95 });
  near(bayes.posterior, 0.009 / (0.009 + 0.0495));
  near(state('prob.geometric', { size: 0.6 }).area, Math.PI * 0.09);
  near(state('prob.geometric', { scene: 'meeting', size: 0.5 }).area, 0.75);
  near(state('prob.expected-value').expected, 0.3 * 5 + 0.2 * 20);
  [[0.9, 0.8], [0.9, 0.1], [0.05, 0.95]].forEach(([cut1, cut2]) => {
    const { chances } = state('prob.expected-value', { cut1, cut2 });
    near(total(chances), 1);
    assert.ok(Math.min(...chances) >= 0, `chances ${chances}`);
  });
  const joint = state('prob.joint-table', { dep: 0.7 });
  near(total(joint.cells), 1);
  [0.3, 0.4, 0.3].forEach((v, i) => near(joint.rows[i], v));
  [0.25, 0.4, 0.35].forEach((v, i) => near(joint.cols[i], v));
  near(total(joint.slice), 1);
  const die = state('prob.chi-square', { counts: [5, 8, 9, 8, 10, 20] });
  near(die.chi, 13.4);
  near(die.critical, 11.070497693516351, 1e-7);
  /* While the card asks for chi-square, neither the text nor the readout states it or p. */
  const quiz = state('prob.chi-square', { counts: [45, 25, 20], names: ['V', 'M', 'C'], ask: true });
  const quizDef = MathWidgets.get('prob.chi-square');
  assert.ok(!/11\.67|7\.50|0\.83|p = /.test(quizDef.describe(quiz)), quizDef.describe(quiz));
  assert.deepEqual(Array.from(quizDef.readout.filter(r => !r.show || r.show(quiz)), r => r.value(quiz)), ['?', '5.99']);
  assert.ok(quizDef.describe(Object.assign({}, quiz, { ask: false })).includes('11.67'));
  const mixed = state('prob.simpson', { mixA: 0.8, mixB: 0.2 });
  near(mixed.allA, 0.77);
  near(mixed.allB, 0.83);
  assert.equal(mixed.reversed, true);
  near(state('prob.hypothesis', { cut: 1.65, effect: 0.5, n: 25 }).power, PM.normCdf(2.5 - 1.65), 1e-12);
  near(state('prob.confidence', { level: 95, n: 16 }).half, 1.959963984540054 * 15 / 4, 1e-6);
  /* The cloud is built to have exactly the correlation on the slider. */
  [-0.9, 0, 0.35, 1].forEach(r => near(state('prob.correlation', { r }).actual, r, 1e-9));
  const fit = state('prob.regression');
  near(fit.least, PM.leastSquares(fit.xs, fit.ys).sse, 1e-9);
  /* The density is the slope of the cumulative curve. */
  ['uniform', 'exponential', 'normal'].forEach(law => [1.4, 3.3].forEach(x => {
    const h = 1e-5;
    near((state('prob.density-cdf', { law, x: x + h }).area - state('prob.density-cdf', { law, x: x - h }).area) / (2 * h), state('prob.density-cdf', { law, x }).density, 1e-5, law);
  }));
});

/* Every element of a figure mounted without a page. */
function drawn(id, params, width) {
  const handle = MathWidgets.mount(null, id, { width, params });
  const all = [];
  const walk = el => { all.push(el); (el.children || []).forEach(walk); };
  walk(handle.fig.root);
  handle.destroy();
  return all;
}

test('the spread of the summary widget names its divisor', () => {
  const def = MathWidgets.get('prob.summary');
  const s = state('prob.summary', { data: [3, 5, 7, 9] });
  near(s.sd, Math.sqrt(5), 1e-12);
  const spread = def.readout.filter(r => /deviation/i.test(r.label));
  assert.deepEqual(Array.from(spread, r => r.label), ['Population standard deviation']);
  assert.match(def.describe(s), /population standard deviation, with divisor 4, is 2\.24/);
});

test('the legend of the test grid clears the crowd and itself at every width', () => {
  for (let width = 240; width <= 900; width += 10) {
    const all = drawn('prob.bayes-grid', {}, width);
    const dots = all.filter(el => el.getAttribute && el.getAttribute('cx') !== null && el.getAttribute('cx') !== undefined).map(el => ['cx', 'cy', 'r'].map(k => Number(el.getAttribute(k))));
    assert.equal(dots.length, 4, `legend dots at ${width}`);
    const crowd = all.map(el => el.getAttribute && el.getAttribute('d')).filter(d => d && d.length > 5000)
      .flatMap(d => Array.from(d.matchAll(/M\s*[-\d.]+[ ,]([-\d.]+)/g), m => Number(m[1])));
    assert.ok(crowd.length > 500, `crowd at ${width}`);
    const top = Math.min(...dots.map(q => q[1] - q[2]));
    assert.ok(top - Math.max(...crowd) > 14, `legend against crowd at ${width}: ${top - Math.max(...crowd)}`);
    /* Four entries share one row only when the longest name has room before the next dot. */
    if (new Set(dots.map(q => q[1])).size === 1) assert.ok(dots[3][0] - dots[2][0] > 135, `legend row at ${width}`);
  }
});

test('labels on the tinted bands of the tree are written in ink', () => {
  /* A hue on its own tint falls below 4.5:1, so only the path products beside the bands carry a hue. */
  [342, 700].forEach(width => {
    const labels = drawn('prob.tree', {}, width).filter(el => el.classList.contains('mf-label') && !el.classList.contains('mf-off'));
    assert.ok(labels.length >= 10, `${labels.length} labels`);
    const text = el => [el.textContent, ...(el.children || []).map(text)].join(' ');
    labels.filter(el => el.getAttribute('data-hue')).forEach(el => assert.match(text(el), /cap/, `hue on a band label at ${width}`));
  });
});

test('numbers a card may ask for stay out of the drawing', () => {
  /* A figure without readouts must not print the answer, and a hidden mean must stay hidden in words too. */
  const written = (id, params) => {
    const seen = [];
    const handle = MathWidgets.mount(null, id, { width: 326, params });
    const walk = el => { (el.children || []).forEach(walk); if (el.textContent) seen.push(el.textContent); };
    walk(handle.fig.root);
    handle.destroy();
    return seen.join(' ');
  };
  const s = state('prob.bayes-grid', { stage: 2 });
  assert.match(written('prob.bayes-grid', { stage: 2 }), /ill, positive/);
  assert.ok(!new RegExp(`\\b(${s.hit}|${s.alarm}) (ill|healthy)`).test(written('prob.bayes-grid', { stage: 2 })));
  range(20).forEach(i => {
    const one = state('prob.confidence-interval', { seed: i + 1 });
    const def = MathWidgets.get('prob.confidence-interval');
    assert.ok(/hidden/.test(def.describe(one)) && !/covers|misses/.test(def.describe(one)));
    assert.ok(def.readout.filter(r => r.show && r.show(one)).length === 0);
  });
  /* New samples cover at the stated rate. */
  const covered = range(2000).filter(i => state('prob.confidence-interval', { seed: i + 1, level: 80 }).covers).length / 2000;
  near(covered, 0.8, 0.03);
  const estimated = range(2000).filter(i => state('prob.confidence-interval', { seed: i + 1, level: 80, known: false }).covers).length / 2000;
  near(estimated, 0.8, 0.03);
  /* Pairing helps in proportion to the spread between subjects. */
  const apart = state('prob.paired-differences');
  assert.ok(apart.pairError < apart.groupError / 2);
  near(PM.mean(range(200).map(i => { const q = state('prob.paired-differences', { seed: i + 1, between: 0 }); return q.pairError / q.groupError; })), 1, 0.05);
});

test('simulated counts add up and settle near the theory', () => {
  const landed = state('prob.galton', REACHED['prob.galton']['all-down']);
  assert.equal(landed.landed, 400);
  near(landed.average, landed.expected, 0.35);
  range(6).forEach(i => {
    const seed = i + 1;
    near(state('prob.geometric', { seed, count: 1000 }).share, Math.PI * 0.09, 0.06);
    const events = state('prob.poisson', { seed, time: 200 });
    near(events.average, 3, 0.5);
    near(events.gap, 1 / 3, 0.06);
    const bins = state('prob.histogram-bins', { seed, width: 0.7, offset: 0.35 });
    assert.equal(total(bins.counts), 140);
    near(state('prob.expected-value', { seed, spins: 300 }).average, 5.5, 1.8);
  });
  /* About one interval in twenty misses at 95 percent. */
  const misses = total(range(100).map(i => state('prob.confidence', { seed: i + 1 }).misses)) / 5000;
  near(misses, 0.05, 0.012);
});
