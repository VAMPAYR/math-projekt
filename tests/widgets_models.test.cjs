const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = ['stat.adjust', 'stat.residuals', 'stat.logistic', 'stat.beta'];
function load() {
  const logged = [];
  const keep = (...a) => logged.push(a.join(' '));
  const context = { console: Object.assign({}, console, { error: keep, warn: keep }), Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/probability.js', 'js/widgets/models.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { logged });
}
const { MathWidgets, MotionKit, ProbabilityMath: PM, ModelsMath: MM, logged } = load();
const near = (a, b, eps = 1e-9, note = '') => assert.ok(Math.abs(a - b) <= eps, `${note} ${a} is not within ${eps} of ${b}`);
const range = n => Array.from({ length: n }, (_, i) => i);
const total = list => list.reduce((a, b) => a + b, 0);
const dot = (a, b) => total(a.map((v, i) => v * b[i]));
/* Simpson's rule: an independent check of the Beta functions. */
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
  return Object.assign(s, def.derive(s));
}
/* Every value of a parameter that its control or knob can reach. */
function values(p) {
  if (p.options) return Array.from(p.options);
  return range(Math.round((p.max - p.min) / p.step) + 1).map(i => Number((p.min + i * p.step).toPrecision(12)));
}

test('the four figures register with the parameters, controls, and goals of the contract', () => {
  assert.deepEqual(Array.from(MathWidgets.errors), []);
  assert.deepEqual(Array.from(MathWidgets.list({ tag: 'statistics' }), d => d.id).filter(id => id.startsWith('stat.')).sort(), IDS.slice().sort());
  const contract = {
    'stat.adjust': { params: { own: 0.5, shift: 4, link: 3, view: 'raw' }, derived: ['raw', 'adjusted', 'bias'], controls: ['view', 'own', 'shift', 'link'], goals: ['no-bias', 'flip', 'illusion'] },
    'stat.residuals': { params: { pattern: 'fine', strength: 0.7, degree: 1, seed: 1 }, derived: ['r2', 'trend', 'slope'], controls: ['degree', 'strength'], goals: ['straighten', 'gone'] },
    'stat.logistic': { params: { m: 3, k: 0.4, x: 5, cut: 0.5, view: 'fit' }, derived: ['p', 'odds', 'ratio', 'deviance', 'best', 'sens', 'spec'], controls: ['m', 'k', 'x', 'cut'], goals: ['best-fit', 'double', 'catch-all'] },
    'stat.beta': { params: { a: 2, b: 2, k: 7, n: 10, level: 95 }, derived: ['priorMean', 'share', 'mean', 'lo', 'hi'], controls: ['a', 'b', 'n', 'k'], goals: ['flat', 'overrule', 'stubborn'] }
  };
  Object.entries(contract).forEach(([id, want]) => {
    const def = MathWidgets.get(id);
    assert.deepEqual(Object.assign({}, MathWidgets.defaults(def)), want.params, id);
    const s = state(id);
    want.derived.forEach(key => assert.ok(Number.isFinite(s[key]), `${id} derives ${key}`));
    assert.deepEqual(Array.from(def.controls, c => c.id || c.key), want.controls, id);
    assert.deepEqual(Object.keys(def.goals), want.goals, id);
    Object.entries(def.params).forEach(([key, p]) => assert.ok(p.label && (p.options || p.step), `${id} ${key}`));
  });
});

test('the slopes agree with a direct least-squares solution and the omitted-variable formula', () => {
  const next = PM.rng(3, 1);
  range(60).forEach(() => {
    const own = Math.round(next() * 20 - 10) / 10;
    const shift = Math.round(next() * 24 - 12) / 2;
    const link = Math.round(next() * 10) / 2;
    const s = state('stat.adjust', { own, shift, link });
    const p = MM.groupPoints({ own, shift, link });
    const n = p.x.length;
    const [mx, my, mz] = [p.x, p.y, p.z].map(v => total(v) / n);
    const [X, Y, Z] = [p.x.map(v => v - mx), p.y.map(v => v - my), p.z.map(v => v - mz)];
    /* One variable: covariance over variance. */
    near(s.raw, dot(X, Y) / dot(X, X), 1e-9, 'raw');
    /* Two variables: Cramer's rule on the centered normal equations. */
    const det = dot(X, X) * dot(Z, Z) - dot(X, Z) ** 2;
    near((dot(X, Y) * dot(Z, Z) - dot(Z, Y) * dot(X, Z)) / det, own, 1e-9, 'slope at fixed group');
    near((dot(Z, Y) * dot(X, X) - dot(X, Y) * dot(X, Z)) / det, shift, 1e-9, 'group effect');
    const c = MM.fitColumns([p.x.map(() => 1), p.x, p.z], p.y);
    near(c[1], own, 1e-9);
    near(c[2], shift, 1e-9);
    /* The bias is the effect of the left-out variable times the slope of that variable on x. */
    assert.equal(s.adjusted, own);
    near(s.bias, shift * dot(X, Z) / dot(X, X), 1e-9, 'bias');
    /* The centers stand `link` apart. */
    const center = g => total(p.x.filter((_, i) => p.z[i] === g)) / (n / 2);
    near(center(1) - center(0), link, 1e-9);
    assert.ok(p.x.every(v => v > 0 && v < 10) && p.y.every(v => Math.abs(v - 10) < 9.6), 'points stay in the frame');
  });
});

test('residual data carry the pattern they are named after, for every sample', () => {
  const design = (x, y, degree) => {
    /* Orthogonal polynomials, a different route from the normal equations of the figure. */
    const basis = [x.map(() => 1)];
    for (let d = 1; d <= degree; d++) {
      let v = x.map(q => q ** d);
      basis.forEach(b => { const f = dot(v, b) / dot(b, b); v = v.map((q, i) => q - f * b[i]); });
      basis.push(v);
    }
    const fitted = x.map((_, i) => total(basis.map(b => dot(y, b) / dot(b, b) * b[i])));
    return y.map((v, i) => v - fitted[i]);
  };
  range(40).forEach(i => {
    const seed = 1 + 37 * i;
    ['fine', 'curve', 'fan', 'outlier'].forEach(pattern => [0, 0.35, 1].forEach(strength => {
      const { x, y } = MM.residualData(pattern, strength, seed);
      const note = `${pattern} ${strength} seed ${seed}`;
      assert.ok(x.every(v => v > 0 && v < 10) && y.every(v => v > 0 && v < 12), `${note} stays in the frame: ${Math.min(...y)} to ${Math.max(...y)}`);
      const my = total(y) / y.length;
      const all = total(y.map(v => (v - my) ** 2));
      [1, 2].forEach(degree => {
        const s = state('stat.residuals', { pattern, strength, seed, degree });
        const rest = design(x, y, degree);
        near(s.r2, 1 - dot(rest, rest) / all, 1e-8, note);
        near(s.slope, PM.leastSquares(x, y).slope, 1e-9, note);
        assert.ok(rest.every(v => Math.abs(v) < 4.4), `${note} residuals fit the lower pane`);
        if (degree === 2) assert.equal(s.trend, 0, note);
      });
      const s = state('stat.residuals', { pattern, strength, seed });
      if (pattern === 'curve') near(s.trend, 4 * strength, 1e-8, note);
      if (pattern === 'fine' || pattern === 'fan') { near(s.trend, 0, 1e-8, note); near(s.slope, 0.45, 1e-9, note); }
    }));
    const wide = (list, a, b) => Math.sqrt(total(list.slice(a, b).map(v => v * v)) / (b - a));
    const fan = MM.residualData('fan', 1, seed);
    const rest = design(fan.x, fan.y, 1);
    assert.ok(wide(rest, 16, 24) > 2 * wide(rest, 0, 8), `the fan opens for seed ${seed}`);
    /* The far point pulls the line toward itself, so its residual hides most of the story. */
    const far = MM.residualData('outlier', 1, seed);
    const left = design(far.x, far.y, 1);
    assert.ok(Math.abs(left[22]) < 4.2, `far residual ${left[22]}`);
    assert.ok(PM.leastSquares(far.x, far.y).slope < 0.2 && Math.abs(PM.leastSquares(far.x.slice(0, 22), far.y.slice(0, 22)).slope - 0.45) < 1e-9);
  });
});

test('the logistic fit is the maximum of the likelihood', () => {
  const direct = (m, k) => -2 * Math.log(MM.PEOPLE.reduce((t, [x, y]) => { const p = 1 / (1 + Math.exp(-k * (x - m))); return t * (y ? p : 1 - p); }, 1));
  assert.equal(MM.PEOPLE.length, 16);
  const [pass, fail] = [1, 0].map(y => MM.PEOPLE.filter(q => q[1] === y).map(q => q[0]));
  assert.ok(Math.min(...pass) < Math.max(...fail) && Math.min(...fail) < Math.max(...pass), 'the classes overlap');
  const fit = MM.logisticFit(MM.PEOPLE);
  near(direct(fit.m, fit.k), fit.deviance, 1e-9);
  near(MM.logisticDeviance(MM.PEOPLE, 3, 0.4), direct(3, 0.4), 1e-9);
  let best = { v: Infinity };
  for (let m = 0; m <= 10; m += 0.02) for (let k = -2; k <= 3; k += 0.01) { const v = direct(m, k); if (v < best.v) best = { v, m, k }; }
  assert.ok(best.v >= fit.deviance && best.v < fit.deviance + 1e-3, `${best.v} against ${fit.deviance}`);
  near(best.m, fit.m, 0.03);
  near(best.k, fit.k, 0.03);
  /* At the maximum the expected number of passes and the expected hours of those who pass match the data. */
  const p = MM.PEOPLE.map(([x]) => MM.chance(x, fit.m, fit.k));
  near(total(p), pass.length, 1e-9);
  near(total(p.map((v, i) => v * MM.PEOPLE[i][0])), total(pass), 1e-8);
  near(state('stat.logistic').best, fit.deviance, 1e-12);
});

test('odds, ratio, sensitivity, and specificity follow their definitions', () => {
  const s = state('stat.logistic', { m: 4.3, k: 0.85, x: 6 });
  near(s.odds, s.p / (1 - s.p), 1e-12);
  near(state('stat.logistic', { m: 4.3, k: 0.85, x: 7 }).odds / s.odds, s.ratio, 1e-12);
  [[4.3, 0.85, 0.5], [4.3, 0.85, 0.15], [5, -1, 0.4], [3, 0, 0.5], [3, 0, 0.55]].forEach(([m, k, cut]) => {
    const q = state('stat.logistic', { m, k, cut, view: 'classify' });
    const said = MM.PEOPLE.map(([x]) => 1 / (1 + Math.exp(-k * (x - m))) >= cut - 1e-9);
    near(q.sens, MM.PEOPLE.filter((v, i) => v[1] && said[i]).length / 8);
    near(q.spec, MM.PEOPLE.filter((v, i) => !v[1] && !said[i]).length / 8);
  });
  const extreme = state('stat.logistic', { m: 0, k: 3, x: 10 });
  assert.ok(Number.isFinite(extreme.deviance) && Number.isFinite(extreme.odds));
});

test('the Beta density, interval, and posterior mean match numerical integrals', () => {
  [[2, 2], [9, 5], [1, 1], [1, 7], [40, 1], [27, 23], [62, 42]].forEach(([a, b]) => {
    const f = x => MM.betaPdf(x, a, b);
    near(integrate(f, 0, 1), 1, 1e-7, `Beta(${a}, ${b})`);
    near(integrate(x => x * f(x), 0, 1), a / (a + b), 1e-7);
    near(MM.betaPeak(a, b), Math.max(...range(20001).map(i => f(i / 20000))), 1e-3 * MM.betaPeak(a, b));
    [80, 95].forEach(level => {
      const [lo, hi] = MM.betaInterval(a, b, level);
      near(integrate(f, 0, lo), (1 - level / 100) / 2, 1e-7);
      near(integrate(f, lo, hi), level / 100, 1e-7);
    });
  });
  /* The posterior is prior times likelihood, divided by its integral. */
  const s = state('stat.beta', { a: 3, b: 5, k: 11, n: 16 });
  const joint = x => x ** 2 * (1 - x) ** 4 * x ** 11 * (1 - x) ** 5;
  const area = integrate(joint, 0, 1);
  near(integrate(x => x * joint(x), 0, 1) / area, s.mean, 1e-9);
  near(integrate(joint, s.lo, s.hi) / area, 0.95, 1e-8);
  near(s.mean, (8 * s.priorMean + 16 * s.share) / 24, 1e-12);
  /* k stays at or below n, and no data is a valid state. */
  const cut = state('stat.beta', { k: 30, n: 12 });
  assert.equal(cut.k, 12);
  assert.equal(cut.share, 1);
  const none = state('stat.beta', { n: 0, k: 0 });
  assert.deepEqual([none.share, none.mean], [0, 0.5]);
});

/* One state per goal that a learner can reach with the knobs and controls. */
const REACHED = {
  'stat.adjust': { 'no-bias': { link: 0 }, flip: { own: -0.3 }, illusion: { own: 0 } },
  'stat.residuals': { straighten: { pattern: 'curve', degree: 2 }, gone: { strength: 0 } },
  'stat.logistic': { 'best-fit': { m: 4.5, k: 0.8 }, double: { k: 0.7 }, 'catch-all': { view: 'classify', cut: 0.3 } },
  'stat.beta': { flat: { a: 1, b: 1 }, overrule: { n: 40, k: 24 }, stubborn: { a: 10, b: 30 } }
};
test('goals are open at the start and reachable on the steps of the controls', () => {
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    assert.deepEqual(Object.keys(REACHED[id]).sort(), Object.keys(def.goals).sort(), id);
    Object.entries(REACHED[id]).forEach(([name, patch]) => {
      Object.entries(patch).forEach(([key, v]) => assert.ok(values(def.params[key]).includes(v), `${id} ${name}: ${key} = ${v} is off the steps`));
      assert.equal(MathWidgets.goalMet({ named: name }, state(id), def.goals), false, `${id} ${name} is solved at the start`);
      assert.equal(MathWidgets.goalMet({ named: name }, state(id, patch), def.goals), true, `${id} ${name} is not reached`);
    });
  });
});

test('"Show me" reaches every goal from any state a learner can leave behind', () => {
  const next = PM.rng(11, 1);
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    const wander = () => {
      const patch = {};
      Object.entries(def.params).forEach(([key, p]) => { const list = key === 'seed' ? range(400).map(i => i + 1) : values(p); patch[key] = list[Math.floor(next() * list.length)]; });
      /* Corners of the range are the hard cases. */
      if (next() < 0.3) Object.entries(def.params).forEach(([key, p]) => { if (!p.options && key !== 'seed' && next() < 0.6) patch[key] = next() < 0.5 ? p.min : p.max; });
      return patch;
    };
    Object.entries(def.goals).forEach(([name, goal]) => {
      [{}].concat(range(400).map(wander)).forEach(from => {
        const before = state(id, from);
        const patch = typeof goal.solution === 'function' ? goal.solution(before) : goal.solution;
        const note = `${id} ${name}: ${JSON.stringify(patch)} from ${JSON.stringify(from)}`;
        Object.entries(patch).forEach(([key, v]) => {
          assert.ok(def.params[key], `${note} names a derived value`);
          assert.ok(values(def.params[key]).some(q => q === v || Math.abs(q - v) < 1e-9), `${note}: ${key} is off the steps of its control`);
        });
        assert.ok(MathWidgets.goalMet({ named: name }, state(id, Object.assign({}, from, patch)), def.goals), `${note} misses the goal`);
      });
    });
  });
  /* With the fitted curve on the card, the cutoff alone solves the last goal. */
  const solution = MathWidgets.get('stat.logistic').goals['catch-all'].solution(state('stat.logistic', { view: 'classify', m: 4.3, k: 0.85 }));
  assert.deepEqual(Object.assign({}, solution), { view: 'classify', cut: 0.15 });
});

/* Labels of a mounted figure that are on screen. */
function written(handle) {
  const seen = [];
  const walk = el => { (el.children || []).forEach(walk); if (el.textContent) seen.push(el.textContent); };
  walk(handle.fig.root);
  return seen.join(' ');
}
test('every figure mounts at 340 and 700 px and describes each state', () => {
  const next = PM.rng(17, 2);
  IDS.forEach(id => [340, 700].forEach(width => {
    const def = MathWidgets.get(id);
    const start = MathWidgets.defaults(def);
    const handle = MathWidgets.mount(null, id, { width });
    assert.ok(!handle.missing, `${id}: ${handle.reason}`);
    const check = patch => {
      handle.setState(Object.assign({}, start, patch), { animate: null });
      MotionKit.testClock.advance(40);
      const s = handle.getState();
      const text = def.describe(s);
      assert.ok(text.length > 40 && !/undefined|NaN|Infinity|\[object|null/.test(text), `${id}: ${text}`);
      def.readout.filter(r => !r.show || r.show(s)).forEach(r => assert.ok(!/undefined|NaN|Infinity|null|\[object/.test(String(r.value(s))), `${id} ${r.label}`));
      assert.ok(!/undefined|NaN|Infinity|\[object/.test(written(handle)), `${id} at ${JSON.stringify(patch)}`);
    };
    Object.values(REACHED[id]).forEach(check);
    Object.entries(def.params).forEach(([key, p]) => (p.options || [p.min, p.max]).forEach(v => check({ [key]: v })));
    range(40).forEach(() => check(Object.fromEntries(Object.entries(def.params).filter(([key]) => key !== 'seed').map(([key, p]) => { const list = values(p); return [key, list[Math.floor(next() * list.length)]]; }))));
    handle.destroy();
  }));
  assert.deepEqual(logged, []);
});

test('a smaller n takes surplus successes with it and does not give them back', () => {
  const handle = MathWidgets.mount(null, 'stat.beta', { width: 700, params: { k: 30, n: 40 } });
  const move = patch => { handle.fig.set(patch, { source: 'learner' }); MotionKit.testClock.advance(60); return handle.getState(); };
  assert.equal(move({ n: 12 }).k, 12);
  assert.equal(move({ n: 50 }).k, 12);
  assert.equal(move({ k: 60 }).k, 50);
  handle.destroy();
});

test('a short page keeps one pixel per unit, and every knob stays in the frame', () => {
  const looks = {
    'stat.adjust': [{}, { view: 'both', own: 1, shift: 6, link: 5 }], 'stat.residuals': [{ pattern: 'curve' }, { pattern: 'outlier', degree: 2 }],
    'stat.logistic': [{}, { view: 'classify', cut: 0.95 }], 'stat.beta': [{}, { a: 1, b: 40, n: 60, k: 60 }]
  };
  IDS.forEach(id => [272, 326, 390, 700].forEach(width => [0, 300, 215, 180].forEach(limit => looks[id].forEach(params => {
    const handle = MathWidgets.mount(null, id, { width, params });
    if (limit) handle.limitHeight(limit);
    const note = `${id} ${width} px wide, limit ${limit}, ${JSON.stringify(params)}`;
    near(handle.fig.unit, 1, 1e-6, note);
    if (limit) assert.ok(handle.fig.height <= limit, note);
    /* Text widths are only estimates without a page, so the browser check covers the names. */
    assert.deepEqual(Array.from(handle.audit()).filter(issue => issue.type === 'knob-frame'), [], note);
    handle.destroy();
  }))));
  assert.deepEqual(logged, []);
});
