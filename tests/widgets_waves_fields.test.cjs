const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = [
  'field.superposition', 'field.fourier', 'field.string-modes', 'field.heat-modes', 'field.green-response', 'field.contour-poles',
  'field.laplace-poles', 'field.saddle', 'field.special-functions', 'field.conformal', 'field.oscillator-response', 'field.coupled-modes',
  'field.path-action', 'field.tensor-rotate', 'field.phase-plane', 'field.pendulum-period', 'field.hypergeometric', 'field.sphere-modes'
];
function load() {
  const logged = [];
  const context = { console: Object.assign({}, console, { error: (...a) => logged.push(a.join(' ')), warn: (...a) => logged.push(a.join(' ')) }), Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/waves_fields.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { logged });
}
const context = load();
const { MathWidgets, MotionKit, FieldMath: F, logged } = context;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);
const nearAll = (a, b, eps) => Array.from(a).forEach((v, i) => near(v, b[i], eps));
/* Parameters plus derived values, as a mounted widget computes them. */
function state(id, patch = {}) {
  const def = MathWidgets.get(id);
  const s = Object.assign(MathWidgets.defaults(def), patch);
  return Object.assign(s, def.derive ? def.derive(s) : {});
}
const met = (id, name, patch) => MathWidgets.goalMet({ named: name }, state(id, patch), MathWidgets.get(id).goals);
const PI = Math.PI;
const range = n => Array.from({ length: n }, (_, i) => i);
const best = mode => ({ mode, bend: Array.from(F.offsets(mode, F.bestPath(mode).y)) });

/* One state per goal that a learner can reach with the knobs and controls. */
const REACHED = {
  'field.superposition': { cancel: { lag: 180 }, double: { lag: 0 }, standing: { way: -1 }, 'two-beats': { k2: 4 } },
  'field.fourier': { gibbs: { n: 21 }, smooth: { shape: 'triangle', n: 5 }, 'by-hand': { shape: 'own', own: [1.25, 0, 0.4, 0, 0.25, 0] }, 'pure-second': { shape: 'own', own: [0, 1, 0, 0, 0, 0] } },
  'field.string-modes': { 'silence-two': { p: 0.5 }, 'silence-three': { p: 0.33 }, single: { start: 'mix', mix: [0, 0, 0.4, 0, 0, 0] }, mirror: { t: 0.5 } },
  'field.heat-modes': { 'half-two': { clock: 0.39 }, 'one-shape': { clock: 0.85 }, even: { ends: 'insulated', clock: 1 }, 'no-two': { from: 1.05, to: 2.1 } },
  'field.green-response': { quarter: { xi: 0.5 }, swap: { xi: 0.6, x: 0.3 }, smooth: { load: 'uniform', n: 24 }, slide: { ends: 'free', xi: 0.8 } },
  'field.contour-poles': { cancel: { cx: -0.2, cy: 0.9, r: 1.6 }, three: { cx: -0.1, cy: -0.4, r: 1.6 }, upper: { fn: 'lorentz', cx: 0, cy: 1, r: 1 }, 'double-zero': { fn: 'double', cx: 0, cy: 0, r: 1 } },
  'field.laplace-poles': { swing: { sigma: 0 }, grow: { sigma: 0.5, omega: 0 }, 'fade-half': { sigma: -2, omega: 0 }, 'settle-half': { drive: 'step', sigma: -2, omega: 0 } },
  'field.saddle': { percent: { lambda: 9 }, dominant: { mode: 'two', lambda: 20 }, 'best-cut': { mode: 'end', terms: 10 }, 'too-many': { mode: 'end', terms: 25 } },
  'field.special-functions': { 'first-zero': { r: 2.4 }, 'root-pi': { kind: 'gamma', x: 0.5 }, cancel: { kind: 'legendre', look: 'area', p: 1, q: 3 }, double: { kind: 'elliptic', k: 0.985 } },
  'field.conformal': { 'stretch-two': { x: 1, y: 0 }, quarter: { x: 0, y: 1 }, lost: { x: 0, y: 0 }, mirrored: { map: 'mirror' } },
  'field.oscillator-response': { critical: { mode: 'free', g: 1 }, quarter: { w: 1 }, peak: { g: 0.3, w: 0.91 }, opposite: { w: 2 } },
  'field.coupled-modes': { together: { a: 0.5, b: 0.5 }, against: { a: 0.5, b: -0.5 }, swap: { a: 0.8, b: 0, t: PI / (Math.sqrt(1.4) - 1) }, 'root-three': { kappa: 1 } },
  'field.path-action': { shortest: best('length'), light: best('light'), ramp: best('ramp'), throw: best('throw') },
  'field.tensor-rotate': { principal: { angle: 27 }, smallest: { angle: -63 }, equal: { angle: -18 } },
  'field.phase-plane': { saddle: { c: 1 }, center: { d: 0 }, node: { c: -1, d: -3 }, 'spiral-out': { d: 0.6 } },
  'field.pendulum-period': { 'one-percent': { amp: 23 }, 'right-angle': { amp: 90 }, double: { amp: 161 } },
  'field.hypergeometric': { close: { n: 9 }, worse: { z: -1.5, n: 14 }, ends: { a: -3 }, period: { a: 0.5, b: 0.5, c: 1 } },
  'field.sphere-modes': { smooth: { r: 0.2 }, half: { r: 1.4 }, 'only-even': { shape: 'belt' }, 'cap-edge': { shape: 'cap', edge: 90 } }
};

test('every listed widget registers with valid parameters', () => {
  assert.deepEqual(Array.from(MathWidgets.errors), []);
  assert.deepEqual(Array.from(MathWidgets.list(), d => d.id).sort(), IDS.slice().sort());
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    Object.entries(def.params).forEach(([key, p]) => {
      assert.notEqual(p.default, undefined, `${id} ${key}`);
      assert.ok(p.label, `${id} ${key} has a label`);
      if (p.options) assert.ok(p.options.includes(p.default), `${id} ${key} starts at one of its options`);
      if (p.min !== undefined) assert.ok(p.default >= p.min && p.default <= p.max, `${id} ${key} starts inside its bounds`);
    });
    const goals = Object.keys(def.goals);
    assert.ok(goals.length >= 2 && goals.length <= 5, `${id} has ${goals.length} goals`);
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
      assert.equal(met(id, name), false, `${id} ${name} is solved at the start`);
      assert.equal(met(id, name, patch), true, `${id} ${name} is not reached`);
    });
  });
});

/* Given by the card: no knob or control changes these. */
const GIVEN = {
  'field.superposition': ['A1', 'A2', 'k1'], 'field.oscillator-response': ['w0'], 'field.pendulum-period': ['length'], 'field.tensor-rotate': ['a', 'b', 'c']
};
test('every solution reaches its goal from any mix of options, any extreme setting, and every other solved state', () => {
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    const given = GIVEN[id] || [];
    const mixes = Object.entries(def.params).filter(([, p]) => p.options).reduce((sets, [key, p]) => sets.flatMap(s => p.options.map(v => Object.assign({}, s, { [key]: v }))), [{}]);
    const ends = Object.entries(def.params).filter(([key, p]) => !p.options && Number.isFinite(p.min) && !given.includes(key)).flatMap(([key, p]) => [p.min, p.max].map(v => ({ [key]: v })));
    Object.entries(def.goals).forEach(([name, goal]) => mixes.concat(Object.values(REACHED[id]), ends).forEach(start => {
      const patch = typeof goal.solution === 'function' ? goal.solution(state(id, start)) : goal.solution;
      const where = `${id} ${name} from ${JSON.stringify(start)}`;
      Object.entries(patch).forEach(([key, v]) => {
        const p = def.params[key];
        assert.ok(p && !given.includes(key), `${where}: the learner cannot change ${key}`);
        if (typeof v === 'number') assert.ok(Number.isFinite(v) && (p.min === undefined || v >= p.min) && (p.max === undefined || v <= p.max), `${where}: ${key} = ${v}`);
      });
      assert.equal(met(id, name, Object.assign({}, start, patch)), true, where);
    }));
  });
});

test('arrow keys move two-way knobs by one step at any figure size', () => {
  const press = (id, width, start, name, key, read) => {
    const handle = MathWidgets.mount(null, id, { width });
    handle.setState(start, { animate: null });
    MotionKit.testClock.advance(1200);
    const find = el => (el.attributes['aria-label'] === name && el.attributes.role === 'slider' ? el : el.children.reduce((hit, c) => hit || find(c), null));
    const before = read(handle.getState());
    find(handle.el).dispatch('keydown', { key });
    MotionKit.testClock.advance(1200);
    const moved = read(handle.getState()) - before;
    handle.destroy();
    return moved;
  };
  [340, 700].forEach(width => {
    near(press('field.fourier', width, { shape: 'own' }, 'Strength of harmonic 2', 'ArrowUp', s => s.own[1]), 0.05, 1e-6);
    near(press('field.string-modes', width, { start: 'mix' }, 'Strength of mode 2', 'ArrowDown', s => s.mix[1]), -0.05, 1e-6);
    near(press('field.contour-poles', width, {}, 'Move the loop', 'ArrowRight', s => s.cx), 0.1, 1e-6);
    near(press('field.laplace-poles', width, {}, 'Pole', 'ArrowRight', s => s.sigma), 0.1, 1e-6);
    near(press('field.laplace-poles', width, { omega: 0.1 }, 'Pole', 'ArrowDown', s => s.omega), -0.1, 1e-6);
    near(press('field.conformal', width, { x: 0, y: 0 }, 'Point z', 'ArrowUp', s => s.y), 0.1, 1e-6);
    near(press('field.coupled-modes', width, { look: 'plane' }, 'Starting point', 'ArrowLeft', s => s.a), -0.1, 1e-6);
    near(press('field.path-action', width, {}, 'Corner 3', 'ArrowUp', s => s.y[3]), 0.05, 0.0051);
    near(press('field.phase-plane', width, {}, 'Trace and determinant', 'ArrowUp', s => s.det), 0.1, 1e-6);
    near(press('field.phase-plane', width, {}, 'Starting point', 'ArrowRight', s => s.px), 0.1, 1e-6);
  });
});

test('every widget mounts without a page, describes each state, and survives extreme parameters', () => {
  IDS.forEach(id => [340, 700].forEach(width => {
    const def = MathWidgets.get(id);
    const handle = MathWidgets.mount(null, id, { width });
    assert.ok(!handle.missing, `${id}: ${handle.reason}`);
    const check = patch => {
      handle.setState(patch, { animate: null });
      MotionKit.testClock.advance(40);
      const now = handle.getState();
      const text = def.describe(now);
      const where = `${id} ${JSON.stringify(patch)}`;
      assert.ok(text.length > 40 && !/undefined\b(?! |\.|,)|NaN|Infinity|\[object|null/.test(text), `${where}: ${text}`);
      def.readout.filter(r => !r.show || r.show(now)).forEach(r => assert.ok(!/NaN|Infinity|null|\[object/.test(String(r.value(now))), `${where} ${r.label}: ${r.value(now)}`));
    };
    const start = MathWidgets.defaults(def);
    Object.values(REACHED[id]).forEach(patch => check(Object.assign({}, start, patch)));
    /* Every mix of options, each with every numeric parameter at both ends of its range. */
    const mixes = Object.entries(def.params).filter(([, p]) => p.options).reduce((sets, [key, p]) => sets.flatMap(s => p.options.map(v => Object.assign({}, s, { [key]: v }))), [{}]);
    const ends = Object.entries(def.params).filter(([, p]) => !p.options && Number.isFinite(p.min)).flatMap(([key, p]) => [p.min, p.max].map(v => ({ [key]: v })));
    mixes.forEach(mix => [{}].concat(width === 340 ? ends : []).forEach(end => check(Object.assign({}, start, mix, end))));
    handle.destroy();
  }));
  assert.deepEqual(logged, []);
});

test('Gamma, Bessel, Legendre, and elliptic values match known constants', () => {
  near(F.gamma(0.5), Math.sqrt(PI), 1e-12);
  near(F.gamma(2.5), 3 * Math.sqrt(PI) / 4, 1e-12);
  near(F.gamma(4), 6, 1e-12);
  near(F.gamma(11) / 3628800, 1, 1e-12);
  assert.ok(Number.isNaN(F.gamma(-2)));
  [0.3, 1.7, -1.4].forEach(x => near(F.gamma(x + 1), x * F.gamma(x), 1e-11));
  near(F.besselJ(0, 1), 0.7651976865579666, 1e-12);
  near(F.besselJ(1, 10), 0.04347274616886144, 1e-12);
  near(F.besselJ(2, 7), 2 / 7 * F.besselJ(1, 7) - F.besselJ(0, 7), 1e-12);
  near(F.besselZero(0, 1), 2.404825557695773, 1e-10);
  near(F.besselZero(0, 2), 5.520078110286311, 1e-10);
  near(F.besselZero(3, 1), 6.380161895923984, 1e-10);
  near(F.legendre(2, 0.5), -0.125, 1e-12);
  near(F.legendre(3, 0.5), -0.4375, 1e-12);
  near(F.legendreZeros(5)[4], 0.906179845938664, 1e-10);
  range(8).forEach(l => assert.equal(F.legendreZeros(l).length, l));
  near(F.ellipticK(0), PI / 2, 1e-12);
  near(F.ellipticK(0.5), 1.685750354812596, 1e-12);
  near(F.expE1(10), 0.0915633339397881, 1e-12);
  near(F.expE1(1), Math.E * 0.21938393439552029, 1e-12);
});

test('different modes have zero product area and equal modes have the stated norm', () => {
  [[1, 1], [1, 3], [2, 5], [4, 4]].forEach(([p, q]) => {
    near(F.simpson(x => F.legendre(p, x) * F.legendre(q, x), -1, 1, 2000), F.modeProduct('legendre', 0, p, q), 1e-9);
    [0, 2].forEach(n => {
      const [a, b] = [F.besselZero(n, p), F.besselZero(n, q)];
      near(F.simpson(r => r * F.besselJ(n, a * r) * F.besselJ(n, b * r), 0, 1, 2000), F.modeProduct('bessel', n, p, q), 1e-9);
    });
  });
});

test('Fourier coefficients, error, and overshoot are right', () => {
  Object.entries(F.SHAPES).forEach(([name, c]) => {
    /* A midpoint rule never samples a jump. */
    const n = 20000;
    const mean = g => range(n).reduce((sum, i) => sum + g(-PI + 2 * PI * (i + 0.5) / n), 0) / n;
    near(mean(c.f), c.mean, 1e-6);
    near(2 * mean(x => c.f(x) * Math.cos(2 * x)), c.a(2), 1e-6);
    near(2 * mean(x => c.f(x) * Math.sin(3 * x)), c.b(3), 1e-6);
    near(mean(x => c.f(x) ** 2), c.power, 1e-6);
    near(Math.sqrt(mean(x => (c.f(x) - F.partialSum(name, 7, x)) ** 2)), F.partialError(name, 7), 1e-5);
  });
  const limit = F.simpson(t => (t ? Math.sin(t) / t : 1), 0, PI) / PI - 0.5;
  near(limit, 0.0894899, 1e-6);
  near(F.overshoot('square', 199), limit, 1e-4);
  /* The first crest beside the ramp's jump sits at pi - pi/(N + 1), where the ramp itself has dropped by pi/(N + 1). */
  [40, 400].forEach(n => near(F.overshoot('saw', n) + 1 / (2 * (n + 1)), limit, 1e-4));
  assert.equal(F.overshoot('triangle', 5), 0);
});

test('string, heat, and point-load responses satisfy their equations', () => {
  let sum = 0;
  for (let n = 1; n < 4000; n++) sum += F.pluckMode(0.3, n) * Math.sin(n * PI * 0.45) * Math.cos(2 * PI * n * 0.17);
  near(sum, F.pluckShape(0.3, 0.45, 0.17), 1e-4);
  near(F.pluckShape(0.25, 0.75, 0.5), -1, 1e-9);
  /* 2 sin 2x cools as e^(-4t). */
  near(F.heatAt('zero', [0, 0, 2], 0.6, 0.3), 2 * Math.exp(-1.2) * Math.sin(1.2), 1e-12);
  near(F.heatAt('zero', F.blockModes('zero', 0.6, 1.6, 4000), 1.1, 0), 1, 1e-3);
  near(F.heatAt('insulated', F.blockModes('insulated', 0.6, 1.6, 4000), 2.4, 0), 0, 1e-3);
  near(F.green('fixed', 0.5, 0.5), 0.25);
  near(F.green('fixed', 0.3, 0.6), F.green('fixed', 0.6, 0.3));
  near(F.green('fixed', 0.3, 0.6), 0.12);
  near(F.green('free', 1, 0.8), 0.8);
  /* An even load lifts the held string to x(1 - x)/2. */
  near(F.simpson(q => F.green('fixed', 0.4, q), 0, 0.4) + F.simpson(q => F.green('fixed', 0.4, q), 0.4, 1), 0.12, 1e-9);
});

test('contour integrals count residues, with sign and without a double pole', () => {
  const { C } = F;
  const one = [1, 0];
  nearAll(F.circleIntegral(z => C.div(one, C.sub(z, one)), [0, 0], 2), [0, 2 * PI], 1e-9);
  nearAll(F.circleIntegral(z => C.div(one, C.add(one, C.mul(z, z))), [0, 1], 0.8), [PI, 0], 1e-9);
  nearAll(F.circleIntegral(z => C.div(one, C.mul(z, z)), [0.2, 0.1], 1), [0, 0], 1e-9);
  Object.entries(F.POLES).forEach(([fn, def]) => {
    const f = z => def.list.reduce((sum, p) => { const u = C.sub(z, p.at); return C.add(sum, p.double ? C.div(one, C.mul(u, u)) : C.div(p.res, u)); }, [0, 0]);
    [[[-1.3, 0.2], 1], [[0.3, 0.1], 1.9], [[2.2, 1.5], 0.4]].forEach(([center, radius]) => [1, -1].forEach(turn => {
      const total = F.loopTotals(def.list, center, radius, turn, 240).pop();
      const direct = F.circleIntegral(f, center, radius, 4096);
      nearAll(total, [turn * direct[1] / (2 * PI), -turn * direct[0] / (2 * PI)], 1e-8);
      const s = state('field.contour-poles', { fn, cx: center[0], cy: center[1], r: radius, turn });
      nearAll(total, Array.from(s.total), 1e-8);
    }));
  });
});

test('a pole gives the response that solves the equation', () => {
  [[-0.6, 3], [0.3, 2], [-2, 0], [0, 1.5]].forEach(([sigma, omega]) => {
    /* x'' - 2 sigma x' + (sigma^2 + omega^2) x = input */
    const run = (start, input) => { let y = start; for (let i = 0; i < 4000; i++) y = F.rk4((t, q) => [q[1], input + 2 * sigma * q[1] - (sigma ** 2 + omega ** 2) * q[0]], 0, y, 2 / 4000); return y[0]; };
    if (omega) near(F.poleResponse({ sigma, omega, drive: 'step' }, 2), run([0, 0], 1), 1e-8);
    near(F.poleResponse({ sigma, omega, drive: 'push' }, 2), Math.exp(2 * sigma) * Math.cos(2 * omega), 1e-12);
  });
  near(F.poleResponse({ sigma: -2, omega: 0, drive: 'step' }, 0.7), (1 - Math.exp(-1.4)) / 2, 1e-12);
  near(state('field.laplace-poles', { drive: 'step', sigma: -2, omega: 0 }).limit, 0.5, 1e-12);
});

test('asymptotic estimates have the known errors', () => {
  near(1 - F.stirlingRatio(10), 0.0083, 5e-5);
  near(F.cutSeries(10, 2), 0.09, 1e-12);
  assert.ok(F.cutError(10, 2) < 0.002);
  assert.equal(state('field.saddle', { rate: 10 }).best, 10);
  assert.ok(F.cutError(10, 25) > F.cutError(10, 1));
  assert.ok(F.peakShare(1) < 0.7 && F.peakShare(40) > 0.9999);
  /* The share of the tall peak rises at every step. */
  range(39).forEach(i => assert.ok(F.peakShare(i + 2) > F.peakShare(i + 1)));
});

test('the conformal quotients are the derivative of each map', () => {
  const h = 1e-6;
  const { C } = F;
  const maps = { square: z => C.mul(z, z), exp: C.exp, inverse: z => C.div([1, 0], z), mirror: z => [z[0], -z[1]] };
  Object.entries(maps).forEach(([map, f]) => {
    const z = [0.7, -0.4];
    const s = state('field.conformal', { map, x: z[0], y: z[1] });
    nearAll(C.div(C.sub(f(C.add(z, [h, 0])), f(z)), [h, 0]), Array.from(s.real), 1e-4);
    nearAll(C.div(C.sub(f(C.add(z, [0, h])), f(z)), [0, h]), Array.from(s.across), 1e-4);
    assert.equal(s.agree, map !== 'mirror');
  });
});

test('oscillator formulas match step-by-step integration', () => {
  [[2, 0, 2], [1, 0.1, 1], [1, 1, 2], [1, 1.6, 0.5], [1, 0, 0.9]].forEach(([w0, g, w]) => {
    let y = [0.3, -0.2];
    for (let i = 0; i < 9000; i++) y = F.rk4((t, q) => [q[1], Math.cos(w * t) - 2 * g * q[1] - w0 * w0 * q[0]], i / 1000, y, 1 / 1000);
    nearAll(F.driven(w0, g, w, 1, [0.3, -0.2], 9), Array.from(y), 1e-8);
  });
  near(state('field.oscillator-response', { w: 1 }).lag, 90, 1e-9);
  near(F.slowRate(1, 1), 1);
  near(F.slowRate(1, 1.25), 0.5, 1e-12);
  const s = state('field.oscillator-response', { g: 0.3 });
  range(230).forEach(i => assert.ok(F.steady(1, 0.3, 0.1 + i / 100).amp <= s.top + 1e-12));
});

test('coupled carts follow the equations of motion', () => {
  const s = { a: 0.8, b: -0.3, kappa: 0.7 };
  let y = [s.a, s.b, 0, 0];
  for (let i = 0; i < 8000; i++) y = F.rk4((t, q) => [q[2], q[3], -q[0] + s.kappa * (q[1] - q[0]), -q[1] - s.kappa * (q[1] - q[0])], 0, y, 1 / 1000);
  nearAll(F.carts(s, 8), [y[0], y[1]], 1e-9);
  near(state('field.coupled-modes', { kappa: 1 }).fast, Math.sqrt(3), 1e-12);
});

test('the best six-piece paths approach the known curves', () => {
  near(F.bestPath('length').cost, Math.hypot(4, 1.5), 1e-9);
  /* Fermat: the sines of the two angles are in the ratio of the speeds. */
  const [a, m, b] = F.truePath('light');
  near((a[1] - m[1]) / Math.hypot(2, a[1] - m[1]), 1.6 * (m[1] - b[1]) / Math.hypot(2, m[1] - b[1]), 1e-9);
  near(F.bestPath('light').y[3], m[1], 1e-5);
  /* A thrown ball: corners of the best path lie on the true parabola. */
  F.bestPath('throw').y.forEach((y, i) => near(y, 0.4 + 9.81 * (0.2 * i) * (1.2 - 0.2 * i) / 2, 1e-5));
  const fastest = F.cycloid(4, 2).time;
  const straight = 2 * Math.hypot(4, 2) / Math.sqrt(2 * 9.81 * 2);
  assert.ok(F.bestPath('ramp').cost > fastest && F.bestPath('ramp').cost < 1.06 * fastest && F.bestPath('ramp').cost < straight);
  near(F.pathCost('ramp', range(7).map(i => 2.5 - i / 3)), straight, 1e-9);
  const y = F.bestPath('ramp').y;
  nearAll(F.bead(y, F.bestPath('ramp').cost), [4, 0.5], 1e-6);
  /* The "Settle each corner once" button alone reaches every goal. */
  const names = { length: 'shortest', light: 'light', ramp: 'ramp', throw: 'throw' };
  const button = MathWidgets.get('field.path-action').controls.find(c => c.id === 'relax');
  Object.entries(names).forEach(([mode, goal]) => {
    let patch = { mode };
    let presses = 0;
    while (!met('field.path-action', goal, patch) && presses < 30) { patch = Object.assign({ mode }, button.set(state('field.path-action', patch))); presses += 1; }
    assert.ok(presses > 0 && presses < 20, `${mode} took ${presses}`);
  });
});

test('rotated tensor components match the matrix product and keep the invariants', () => {
  const s = { a: 6, b: 2, c: 3 };
  range(13).forEach(i => {
    const deg = -90 + 15 * i;
    const [c, q] = [Math.cos(deg * PI / 180), Math.sin(deg * PI / 180)];
    const t = F.turned(s, deg);
    near(t.p, c * (6 * c + 2 * q) + q * (2 * c + 3 * q), 1e-12);
    near(t.p + t.q, 9, 1e-12);
    near(t.p * t.q - t.m * t.m, 14, 1e-11);
  });
  const e = F.principal(6, 2, 3);
  nearAll([e.first, e.second, Math.tan(e.angle)], [7, 2, 0.5], 1e-12);
});

test('linear flows are exact and named correctly', () => {
  [[0, 1, -1.5, -0.6], [0, 1, 1, 0], [0, 1, -1, -2], [2, 1, 1, 2]].forEach(A => {
    let y = [1.2, -0.4];
    for (let i = 0; i < 1500; i++) y = F.rk4((t, q) => [A[0] * q[0] + A[1] * q[1], A[2] * q[0] + A[3] * q[1]], 0, y, 1 / 1000);
    nearAll(F.flow2(A, [1.2, -0.4], 1.5), Array.from(y), 1e-8);
  });
  const cases = [[[0, -1], 'saddle'], [[0, 2], 'center'], [[-3, 1], 'node-in'], [[3, 1], 'node-out'], [[-1, 2], 'spiral-in'], [[1, 2], 'spiral-out'], [[-2, 1], 'repeated-in'], [[1, 0], 'line']];
  cases.forEach(([[t, d], kind]) => assert.equal(F.portrait(t, d), kind));
  const lines = F.keptLines(2, 1, 1, 2);
  assert.deepEqual(Array.from(lines, l => l.rate), [3, 1]);
  near(lines[0].dir[0] / lines[0].dir[1], 1, 1e-12);
  near(lines[1].dir[0] / lines[1].dir[1], -1, 1e-12);
  assert.equal(F.keptLines(0, 1, -2, 0).length, 0);
});

test('the pendulum matches integration, and its period matches the elliptic integral', () => {
  [10, 60, 120, 179].forEach(deg => {
    const a = deg * PI / 180;
    let y = [a, 0];
    for (let i = 0; i < 14000; i++) y = F.rk4((t, q) => [q[1], -Math.sin(q[0])], 0, y, 7 / 14000);
    near(F.pendulum(a, 7), y[0], 1e-8);
    near(F.pendulum(a, 2 * PI * F.periodRatio(a)), a, 1e-6);
  });
  near(F.periodRatio(PI / 2), 1.18034, 1e-5);
  const s = state('field.pendulum-period');
  near(s.small, 2.006, 1e-3);
  near(s.period, 2.153, 1e-3);
});

test('a small error never reads as zero', () => {
  const row = MathWidgets.get('field.saddle').readout.find(r => r.label === 'Error');
  range(11).forEach(i => range(25).forEach(j => {
    const s = state('field.saddle', { mode: 'end', rate: i + 2, terms: j + 1 });
    assert.ok(s.miss > 0 && /[1-9]/.test(row.value(s)), `rate ${s.rate}, ${s.terms} terms: ${row.value(s)}`);
  }));
  assert.equal(row.value(state('field.saddle', { mode: 'end', rate: 8, terms: 2 })), '0.0029');
  assert.match(row.value(state('field.saddle', { mode: 'end', rate: 10, terms: 10 })), /× 10⁻⁵$/);
  /* Three decimals survive in a formula. */
  const value = MathWidgets.get('field.special-functions').readout.find(r => r.label === 'Value');
  assert.ok(value.value(state('field.special-functions', { kind: 'elliptic', k: 0.985 })).includes('K(0.985)'));
});

test('angle numbers under the period plot keep their distance at every width', () => {
  [300, 320, 340, 390, 480, 600, 700].forEach(width => {
    const handle = MathWidgets.mount(null, 'field.pendulum-period', { width });
    MotionKit.testClock.advance(40);
    const found = [];
    const walk = el => { if (el.tagName === 'text' && /^\d+°$/.test(el.textContent)) found.push([Number(el.attributes.x), el.textContent.length * 7.4]); el.children.forEach(walk); };
    walk(handle.el);
    handle.destroy();
    assert.ok(found.length >= 2, `${width}: ${found.length} numbers`);
    found.sort((a, b) => a[0] - b[0]).slice(1).forEach(([x, w], i) => assert.ok(x - found[i][0] >= (w + found[i][1]) / 2 + 3, `${width}: numbers ${i} and ${i + 1} collide`));
  });
});

/* Every label of a figure drawn without a page: its words and the point that anchors it, in pixels from the top left. */
function labelsOf(id, width, patch) {
  const handle = MathWidgets.mount(null, id, { width });
  handle.setState(patch, { animate: null });
  MotionKit.testClock.advance(1200);
  const [labels, knobs] = [[], []];
  const spot = el => (String(el.style.transform).match(/-?[\d.]+/g) || []).map(Number);
  const walk = el => {
    if (el.classList.contains('mf-label')) labels.push({ text: el.textContent.replace(/<[^>]*>/g, ''), at: spot(el), off: el.classList.contains('mf-off') });
    if (el.classList.contains('mf-knob')) knobs.push(spot(el));
    el.children.forEach(walk);
  };
  walk(handle.el);
  const height = handle.fig.height;
  handle.destroy();
  return { labels: labels.filter(l => l.text), knobs, height };
}

test('every control has its own id, and a lesson can still name it by its key', () => {
  IDS.forEach(id => {
    const { controls } = MathWidgets.get(id);
    const names = controls.map(c => c.id);
    names.forEach((name, i) => assert.ok(typeof name === 'string' && name, `${id}: control ${i + 1} has no id`));
    assert.equal(new Set(names).size, names.length, `${id}: ${names.join(', ')}`);
    /* A control may carry the key of another one only when both change that parameter. */
    controls.forEach(c => controls.filter(d => d.id === c.key).forEach(d => assert.equal(d.key, c.key, `${id}: ${c.key}`)));
  });
});

test('plot titles fit their panels at the widths that lessons use', () => {
  /* The small label face takes at most 6.6 px for each character. A title keeps 12 px clear on both sides. */
  const fits = (id, width, room, patch, pattern) => {
    const found = labelsOf(id, width, patch).labels.filter(l => pattern.test(l.text));
    assert.ok(found.length, `${id} ${width}: no title`);
    found.forEach(l => { const words = l.text.replace(/\$/g, ''); assert.ok(words.length * 6.6 <= room - 24, `${id} at ${width}: "${words}"`); });
  };
  [232, 257, 294, 342, 479, 480, 545, 700].forEach(width => {
    const half = (width - 12) * 0.48;
    fits('field.hypergeometric', width, width, {}, /the one before/);
    fits('field.oscillator-response', width, width, { mode: 'free' }, /against damping/);
    fits('field.sphere-modes', width, half, {}, /pole to pole|Pole to pole/);
    fits('field.sphere-modes', width, half, {}, /Strength|Modes/);
  });
});

test('a title and the knobs of its plot never share a height', () => {
  /* A label box is 20 px tall and a knob reaches 11 px from its center, so a knob may slide anywhere without covering the title. */
  [
    ['field.heat-modes', {}, 'Temperature along the rod'], ['field.string-modes', {}, 'The string'], ['field.superposition', { lag: -180 }, 'The two waves'],
    ['field.saddle', { mode: 'two', lambda: 40 }, 'Share of the tall peak'], ['field.saddle', { lambda: 40 }, 'Estimate / truth'], ['field.oscillator-response', { mode: 'driven', w: 1 }, 'Height']
  ].forEach(([id, patch, words]) => [232, 294, 342, 545, 700].forEach(width => {
    const { labels, knobs } = labelsOf(id, width, patch);
    const title = labels.find(l => l.text.startsWith(words));
    assert.ok(title && !title.off, `${id} ${width}: no title`);
    knobs.forEach(k => assert.ok(k[1] >= title.at[1] + 20 + 9 || k[1] <= title.at[1] - 9, `${id} at ${width}: a knob at ${k[1]} meets the title at ${title.at[1]}`));
  }));
});

test('residue labels keep clear of the loop, the axis names, the knobs, and each other', () => {
  /* The same geometry as the plane in the figure: 6 px of padding and equal scales. */
  const plane = width => {
    const height = width < 480 ? Math.min(width * 1.18, 404) : 372;
    const [l, b, r, t] = width < 480 ? [0, (height - 12) * 0.38 + 12, width, height] : [0, 0, (width - 12) * 0.6, height];
    const sx = Math.min((r - l - 12) / 6.6, (t - b - 12) / 5);
    return { l, b, r, t, sx, X: x => (l + r) / 2 + x * sx, Y: y => (b + t) / 2 + y * sx };
  };
  const lessons = [['three', -1.7, -0.1, 1], ['three', -1.3, 0.5, 1.4], ['double', -1.7, -0.1, 1], ['lorentz', 0, 1, 0.8], ['lorentz', 0, -1, 0.8]];
  [232, 257, 294, 329, 330, 342, 390, 480, 545, 700].forEach(width => {
    const m = plane(width);
    const check = ([fn, cx, cy, r], gap) => {
      const { loop, knobs, im, re, res } = F.contourPlaces({ fn, cx, cy, r }, m, width < 330);
      assert.equal(res.length, F.POLES[fn].list.length);
      return res.every((q, i) => {
        assert.ok(q.x - q.w / 2 >= m.l && q.x + q.w / 2 <= m.r && q.y - q.h / 2 >= m.b && q.y + q.h / 2 <= m.t, `${width} ${fn} ${cx} ${cy} ${r}: label ${i} leaves the plane`);
        res.slice(i + 1).forEach(p => assert.ok(F.boxGap(q, p) >= 0, `${width} ${fn} ${cx} ${cy} ${r}: labels touch`));
        return F.ringGap(q, loop) >= gap && [im, re, ...knobs].every(p => F.boxGap(q, p) >= gap);
      });
    };
    lessons.forEach(s => assert.ok(check(s, 2), `${width}: ${s.join(' ')}`));
    /* A large loop can fill the plane, so a few positions leave no clear place. */
    const all = ['three', 'lorentz', 'double'].flatMap(fn => [-2.4, -1.2, 0, 1.2, 2.4].flatMap(cx => [-1.6, -0.8, 0, 0.8, 1.6].flatMap(cy => [0.4, 1, 1.6, 2.2].map(r => [fn, cx, cy, r]))));
    const clear = all.filter(s => check(s, 0)).length;
    assert.ok(clear >= 0.98 * all.length, `${width}: ${clear} of ${all.length} loops leave the labels clear`);
  });
});

test('short names take over on small figures, and the time axis keeps its name in view', () => {
  const formula = width => labelsOf('field.special-functions', width, { kind: 'legendre', look: 'area', p: 2, q: 3 }).labels.map(l => l.text).find(text => text.startsWith('P_2'));
  assert.ok(!formula(232).includes('(x)'));
  assert.ok(formula(545).includes('(x)'));
  [232, 294, 342, 545].forEach(width => {
    /* All corners rest at the lowest height, and the top of the name stays below their knobs. */
    const bend = Array(5).fill(-3);
    const { labels, knobs, height } = labelsOf('field.path-action', width, { mode: 'throw', bend });
    const time = labels.find(l => l.text === 'time');
    assert.ok(time && !time.off, `${width}: no name`);
    knobs.forEach(k => assert.ok(time.at[1] >= k[1] + 12, `${width}: a corner at ${k[1]} covers the name at ${time.at[1]} of ${height}`));
  });
});

test('the hypergeometric function matches named functions and its own equation', () => {
  const cases = [
    [1, 1, 2, z => -Math.log(1 - z) / z, [-2, -0.9, 0.5, 0.95]], [1, 2.5, 2.5, z => 1 / (1 - z), [-2, 0.5, 1.5, 2]],
    [0.5, 0.5, 1, z => 2 / PI * F.ellipticK(Math.sqrt(z)), [0.05, 0.5, 0.95]], [0.5, 1, 1.5, z => Math.atan(Math.sqrt(-z)) / Math.sqrt(-z), [-2, -1, -0.3]],
    [0.5, 0.5, 1.5, z => Math.asin(Math.sqrt(z)) / Math.sqrt(z), [0.2, 0.9, 1]], [-3, 4, 1, z => F.legendre(3, 1 - 2 * z), [-2, 0.4, 1, 2]], [-2.5, 3, 3, z => (1 - z) ** 2.5, [-1.5, 0.5]]
  ];
  cases.forEach(([a, b, c, f, points]) => points.forEach(z => { near(F.hyper(a, b, c, z) / f(z), 1, 1e-9); near(F.hyper(b, a, c, z) / f(z), 1, 1e-9); }));
  /* z(1 - z) y'' + (c - (a + b + 1) z) y' - a b y = 0 */
  [[1.5, -0.5, 2.5], [2, 3, 0.5], [-3.5, 1, 4], [4, 4, 3.5]].forEach(([a, b, c]) => [-1.7, -0.6, 0.3, 0.7].forEach(z => {
    const h = 1e-3;
    const [l, m, r] = [-h, 0, h].map(d => F.hyper(a, b, c, z + d));
    const parts = [z * (1 - z) * (l - 2 * m + r) / (h * h), (c - (a + b + 1) * z) * (r - l) / (2 * h), -a * b * m];
    near(parts.reduce((x, y) => x + y) / Math.max(1, ...parts.map(Math.abs)), 0, 2e-4);
  }));
  /* On the cut the function is not real, and without enough decay it is infinite at 1. */
  assert.ok(Number.isNaN(F.hyper(1, 1, 2, 1.5)) && Number.isNaN(F.hyper(0.5, 1, 1, 2)));
  assert.equal(F.hyper(1, 1, 2, 1), Infinity);
  near(F.hyper(0.5, 0.5, 2, 1), F.hyperSum(0.5, 0.5, 2, 1, 200000), 1e-4);
});

test('the ratio of terms tends to z, and a non-positive integer ends the series', () => {
  [[1, 1, 2], [0.5, 0.5, 1], [4, 3.5, 0.5]].forEach(([a, b, c]) => {
    near(F.hyperRatio(a, b, c, 0.8, 1e6), 0.8, 1e-4);
    const terms = n => F.hyperSum(a, b, c, 0.8, n) - F.hyperSum(a, b, c, 0.8, n - 1);
    near(terms(7) / terms(6), F.hyperRatio(a, b, c, 0.8, 6), 1e-9);
  });
  const ended = state('field.hypergeometric', { a: -3, b: 1.5, z: 2, n: 4 });
  assert.deepEqual([ended.ends, ended.degree, ended.converges], [true, 3, true]);
  near(ended.miss, 0, 1e-12);
  assert.ok(state('field.hypergeometric', { a: -3, b: 1.5, z: 2, n: 3 }).miss > 0.1);
  /* The geometric series at z = 2: the first four terms add to 15, and the function is -1. */
  const outside = state('field.hypergeometric', { c: 1, z: 2, n: 4 });
  assert.deepEqual([outside.sum, outside.value, outside.converges], [15, -1, false]);
  [[0.95, true], [1, false], [-1, true], [-1.05, false]].forEach(([z, converges]) => assert.equal(state('field.hypergeometric', { z }).converges, converges, `z = ${z}`));
});

test('sphere coefficients match direct integrals, and the symmetry of the boundary removes modes', () => {
  [['halves', 60], ['cap', 60], ['cap', 125], ['belt', 60], ['belt', 130]].forEach(([shape, edge]) => {
    const s = state('field.sphere-modes', { shape, edge });
    const n = 40000;
    s.modes.forEach((a, l) => {
      const direct = range(n).reduce((sum, i) => { const x = -1 + 2 * (i + 0.5) / n; return sum + F.boundaryAt(shape, s.rim, Math.acos(x) * 180 / PI) * F.legendre(l, x); }, 0) * (2 * l + 1) / n;
      near(a, direct, 2e-3);
    });
  });
  near(state('field.sphere-modes').modes[1], 1.5, 1e-12);
  near(state('field.sphere-modes').modes[3], -0.875, 1e-12);
  assert.equal(state('field.sphere-modes').missing, 'every even mode');
  assert.equal(state('field.sphere-modes', { shape: 'belt' }).missing, 'every odd mode');
  assert.equal(state('field.sphere-modes', { shape: 'cap' }).missing, 'none');
  assert.equal(state('field.sphere-modes', { shape: 'cap', edge: 90 }).missing, 'every even mode but 0');
});

test('the field solves the equation of Laplace, meets the boundary, and loses high modes first', () => {
  const modes = F.sphereModes('cap', 70);
  /* On the plane through the axis, with rho the distance from the axis: u_zz + u_rr + u_r / rho = 0. */
  const u = (rho, z) => F.sphereAt(modes, 10, Math.hypot(rho, z), Math.atan2(rho, z) * 180 / PI);
  const h = 1e-3;
  [[0.3, 0.4], [0.5, -0.2], [1.1, 0.6], [0.7, -1.4]].forEach(([p, z]) => {
    const bend = (u(p, z + h) + u(p, z - h) + u(p + h, z) + u(p - h, z) - 4 * u(p, z)) / (h * h) + (u(p + h, z) - u(p - h, z)) / (2 * h * p);
    near(bend, 0, 1e-4);
  });
  near(u(0, 0), modes[0], 1e-12);
  /* Many modes come back to the boundary value away from its edge, and to the midpoint at a jump. */
  const many = F.sphereModes('halves', 90, 200);
  near(F.sphereAt(many, 200, 1, 40), 1, 0.02);
  near(F.sphereAt(many, 200, 1, 90), 0, 1e-12);
  [0.3, 0.9, 1.2, 2].forEach(r => range(10).forEach(l => assert.ok(F.reach(l + 1, r) < F.reach(l, r))));
  /* Outside, mode 1 falls as the square of the distance: a quarter at twice the radius. */
  near(F.reach(1, 2), 0.25, 1e-12);
});

test('a figure can keep its answer back, and reads out the ratio that a task names', () => {
  const tell = (id, patch) => MathWidgets.get(id).describe(state(id, patch));
  assert.match(tell('field.saddle', { mode: 'end', rate: 8 }), /smallest with 8 terms/);
  assert.doesNotMatch(tell('field.saddle', { mode: 'end', rate: 8, mark: false }), /smallest/);
  assert.equal(state('field.laplace-poles').sides, true);
  const rows = patch => { const s = state('field.sphere-modes', patch); return Array.from(MathWidgets.get('field.sphere-modes').readout).filter(r => !r.show || r.show(s)).map(r => [r.label, r.value(s)]); };
  assert.deepEqual(rows({}).map(r => r[0]), ['Radius', 'Kept by mode', 'Missing']);
  /* On the sphere the ratio is 0.875 / 1.5, and inside it falls with the square of the radius. */
  assert.deepEqual(rows({ compare: true, r: 1 })[1], ['Mode 3 against mode 1', '58.3%']);
  assert.deepEqual(rows({ compare: true, r: 0.2 })[1], ['Mode 3 against mode 1', '2.3%']);
  assert.match(tell('field.sphere-modes', { compare: true, r: 0.2 }), /Mode 3 has 2\.3 percent of the size of mode 1/);
});
