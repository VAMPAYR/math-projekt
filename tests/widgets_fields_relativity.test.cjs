const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = [
  'field.charges', 'field.gauss-2d', 'field.current-field', 'field.induction', 'field.dielectric', 'field.dispersion', 'field.lorentz-line',
  'field.running-coupling', 'field.flow', 'field.stress-2d', 'relativity.spacetime', 'relativity.clocks', 'relativity.orbits'
];
function load() {
  const logged = [];
  const context = { console: Object.assign({}, console, { error: (...a) => logged.push(a.join(' ')), warn: (...a) => logged.push(a.join(' ')) }), Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/fields_relativity.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { logged });
}
const context = load();
const { MathWidgets, MotionKit, PhysicsMath: P, logged } = context;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);
const nearAll = (a, b, eps) => Array.from(a).forEach((v, i) => near(v, b[i], eps));
/* Parameters plus derived values, as a mounted widget computes them. */
function state(id, patch = {}) {
  const def = MathWidgets.get(id);
  const s = Object.assign(MathWidgets.defaults(def), patch);
  return Object.assign(s, def.derive ? def.derive(s) : {});
}
const met = (id, name, patch) => MathWidgets.goalMet({ named: name }, state(id, patch), MathWidgets.get(id).goals);
const { PI, sin, cos, sqrt, hypot, abs, log, exp } = Math;
const range = n => Array.from({ length: n }, (_, i) => i);
const sum = list => list.reduce((a, b) => a + b, 0);
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
/* Midpoint rule. */
const integral = (f, a, b, n = 20000) => sum(range(n).map(i => f(a + (b - a) * (i + 0.5) / n))) * (b - a) / n;

/* One state per goal that a learner can reach with the knobs and controls. */
const REACHED = {
  'field.charges': { null: { q1: 1, q2: 1, x1: -1, y1: 0, x2: 1, y2: 0, px: 0, py: 0 }, 'zero-volt': { q1: 2, q2: -1, x1: -1.5, y1: 0, x2: 1.5, y2: 0, px: 0.5, py: 0 }, balanced: { q1: 3, q2: -3 } },
  'field.gauss-2d': { three: { x1: 0.4, y1: 0.4, x2: 2.4, y2: 1.6, x3: -0.4, y3: 0 }, cancel: { x1: 2.4, y1: 1.6, x2: 0.3, y2: 0, x3: -0.3, y3: 0 }, empty: { x1: 2.4, y1: 1.6 } },
  'field.current-field': { nothing: { cx: -1.7, cy: 0.4, r: 1.1 }, cancel: { arrange: 'two', I2: -3, cx: 0.1, cy: 0, r: 1.8 }, five: { arrange: 'coil', cx: 0, r: 1.2 } },
  'field.induction': { quiet: { t: 2.4 }, return: { t: 3.4 }, tall: { v: 3.5, t: 0.4 }, 'minus-two': { mode: 'change', rate: 2 } },
  'field.dielectric': { half: { e1: 2, e2: 4 }, plain: { e1: 4, e2: 4 }, volts: { e1: 2, e2: 5 }, along: { look: 'crystal', turn: 90 }, apart: { look: 'crystal', turn: 55 } },
  'field.dispersion': { together: { rel: 'light' }, half: { rel: 'water' }, five: { rel: 'mass', k: 4 }, wide: { rel: 'matter', sigma: 1.2, t: 10 } },
  'field.lorentz-line': { absorb: { w: 2 }, half: { w: 2.2 }, against: { w: 2.4 }, clear: { w: 0.5 } },
  'field.running-coupling': { double: { L: 2.5 }, fade: { b: -1, L: 5 }, flat: { b: 0 }, break: { L: 4.5 } },
  'field.flow': { triple: { ratio: 3 }, six: { ratio: 2 }, still: { look: 'whirl', r: 1.6 }, all: { look: 'whirl', r: 0.2, size: 1.3 } },
  'field.stress-2d': { principal: { th: 27 }, greatest: { th: 72 }, free: { th: -63 }, dot: { sx: -6, sy: -6, txy: 0 } },
  'relativity.spacetime': { same: { beta: 0.5 }, together: { t: 1.5, x: -3, beta: -0.5 }, reversed: { t: 1, x: 4, beta: 0.5 }, sixteen: { t: 5, x: -3 } },
  'relativity.clocks': { four: { beta: 0.6 }, two: { beta: 0.87 }, sync: { side: true, beta: 0.8, len: 0.6 } },
  'relativity.orbits': { circle: { r0: 12 }, edge: { L: 3.47, r0: 6.4 }, fall: { L: 3.5 }, corner: { what: 'light', b: 6.2 } }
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
  'field.gauss-2d': ['q1', 'q2', 'q3'], 'field.current-field': ['I1'], 'field.induction': ['B', 'w', 'h'], 'field.dielectric': ['D', 'sheet', 'a', 'b', 'E0'],
  'field.dispersion': ['m'], 'field.lorentz-line': ['w0', 'wp']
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
    near(press('field.charges', width, {}, 'Probe', 'ArrowRight', s => s.px), 0.1, 1e-6);
    near(press('field.charges', width, {}, 'First charge', 'ArrowDown', s => s.y1), -0.1, 1e-6);
    near(press('field.gauss-2d', width, {}, 'Second charged line', 'ArrowLeft', s => s.x2), -0.1, 1e-6);
    near(press('field.current-field', width, {}, 'Move the loop', 'ArrowUp', s => s.cy), 0.1, 1e-6);
    near(press('field.current-field', width, {}, 'Size of the loop', 'ArrowUp', s => s.r), 0.1, 1e-6);
    near(press('field.induction', width, {}, 'Slide the loop', 'ArrowRight', s => s.t), 0.05, 1e-6);
    near(press('field.dielectric', width, {}, 'Boundary between the layers', 'ArrowRight', s => s.cut), 0.05, 1e-6);
    near(press('field.dispersion', width, {}, 'Central wave number', 'ArrowRight', s => s.k), 0.1, 1e-6);
    near(press('field.lorentz-line', width, {}, 'Frequency of the light', 'ArrowRight', s => s.w), 0.05, 1e-6);
    near(press('field.running-coupling', width, {}, 'Scale of the probe', 'ArrowRight', s => s.L), 0.1, 1e-6);
    near(press('field.flow', width, {}, 'Wall at the throat', 'ArrowUp', s => s.ratio), 0.25, 1e-6);
    near(press('field.flow', width, { look: 'whirl', r: 1, th: 0 }, 'Paddle wheel', 'ArrowRight', s => s.r), 0.1, 1e-6);
    near(press('field.stress-2d', width, {}, 'Point on the circle', 'ArrowUp', s => s.th), 1, 1e-6);
    near(press('relativity.spacetime', width, {}, 'Event', 'ArrowUp', s => s.t), 0.5, 1e-6);
    near(press('relativity.clocks', width, {}, 'Speed of the moving clock', 'ArrowRight', s => s.beta), 0.01, 1e-6);
    assert.ok(press('relativity.orbits', width, {}, 'Starting distance', 'ArrowLeft', s => s.r0) < -0.3);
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

/* ---------- Electric and magnetic fields ---------- */
test('the flux of point charges through a sphere counts the charge inside', () => {
  /* The charges lie on the x axis, so the field in the plane fixes the field on the whole sphere of radius 1. */
  const flux = charges => integral(q => { const e = P.pointField(charges, cos(q), sin(q)); return (e[0] * cos(q) + e[1] * sin(q)) * 2 * PI * sin(q); }, 0, PI, 4000);
  const unit = 4 * PI * 8.988;
  near(flux([{ x: 0.3, y: 0, q: 2 }]) / unit, 2, 1e-5);
  near(flux([{ x: 0.3, y: 0, q: 2 }, { x: -0.5, y: 0, q: -1 }, { x: 1.7, y: 0, q: 3 }]) / unit, 1, 1e-5);
  near(unit, 1e-9 / 8.8541878e-12, 0.02);
});

test('the point field is minus the slope of the potential, and field lines keep their share of the flux', () => {
  const charges = [{ x: -1.3, y: 0, q: 2 }, { x: 1.1, y: 0, q: -1 }];
  [[0.6, 1.3], [-2, -0.7], [2.1, 0.4]].forEach(([x, y]) => nearAll(P.pointField(charges, x, y), [-slope(u => P.pointPotential(charges, u, y), x), -slope(u => P.pointPotential(charges, x, u), y)], 1e-5));
  /* For charges on one axis, the sum of q cos(angle) is constant along every field line. */
  const mark = p => sum(charges.map(c => c.q * (p[0] - c.x) / hypot(p[0] - c.x, p[1] - c.y)));
  P.fieldLines(charges, 8, 14).forEach(line => {
    const inside = Array.from(line).slice(2, -2).filter(p => charges.every(c => hypot(p[0] - c.x, p[1] - c.y) > 0.15));
    inside.forEach(p => near(mark(p), mark(inside[0]), 0.02));
  });
  [-8, -4, 4, 8].forEach(level => {
    const lines = Array.from(P.levelLines(charges, [level], 6));
    assert.ok(lines.length >= 1);
    lines.forEach(line => Array.from(line).forEach(p => near(P.pointPotential(charges, ...p), level, 0.03 * Math.abs(level))));
  });
});

test('loops collect exactly what line charges and wires inside them supply', () => {
  const lines = [{ x: 0.3, y: 0.2, q: 2 }, { x: -0.4, y: 0.1, q: -1 }, { x: 2.2, y: 0.4, q: 3 }];
  [0, 0.5, 1].forEach(dent => {
    const loop = P.walkLoop(P.blob(0, 0, 1.25, dent), lines);
    near(loop.total[loop.total.length - 1], 1, 1e-12);
    assert.deepEqual(Array.from(loop.turns), [1, 1, 0]);
    near(sum(Array.from(loop.density).map((v, i) => v * (loop.share[i + 1] - loop.share[i]))), 1, 1e-12);
  });
  /* The drawn density is the outward field times the length of the loop. */
  const loop = P.walkLoop(P.blob(0, 0, 1.25, 0, 720), lines);
  [0, 100, 333].forEach(i => { const a = 2 * PI * (i + 0.5) / 720; const [x, y] = [1.25 * cos(a), 1.25 * sin(a)]; const out = sum(lines.map(c => c.q * ((x - c.x) * cos(a) + (y - c.y) * sin(a)) / (2 * PI * ((x - c.x) ** 2 + (y - c.y) ** 2)))); near(loop.density[i], out * 2 * PI * 1.25, 1e-3); });
});

test('the field of a wire is mu0 I / 2 pi r counterclockwise, and its circulation is mu0 I', () => {
  nearAll(P.wireField([{ x: 0, y: 0, q: 3 }], 2, 0), [0, 30], 1e-12);
  const wires = [{ x: 0.2, y: 0.1, q: 3 }, { x: -0.3, y: 0.4, q: -2 }, { x: 3, y: 0, q: 5 }];
  /* Microtesla times centimeters, turned into microtesla meters. */
  const around = integral(a => { const b = P.wireField(wires, cos(a), sin(a)); return b[1] * cos(a) - b[0] * sin(a); }, 0, 2 * PI, 4000) / 100;
  near(around, 0.4 * PI * 1, 1e-9);
  near(state('field.current-field').circulation, 0.4 * PI * 3, 1e-12);
  const coil = state('field.current-field', { arrange: 'coil', cx: 0, r: 1.2 });
  assert.equal(coil.through, 15);
  /* Nine turns at two per centimeter give less than an endless coil, mu0 n I = 754 microtesla at 3 A, inside, and little outside. */
  const row = range(9).map(i => (i - 4) / 2);
  const all = row.map(x => ({ x, y: 0.85, q: 3 })).concat(row.map(x => ({ x, y: -0.85, q: -3 })));
  const [inside, outside] = [hypot(...P.wireField(all, 0, 0)), hypot(...P.wireField(all, 0, 1.9))];
  assert.ok(inside > 0.7 * 754 && inside < 754 && outside < 0.3 * inside);
});

test('the voltage is minus the rate of change of the flux, and the drag opposes the motion', () => {
  const base = { mode: 'move', B: 1.5, v: 1, rate: 0.5, w: 1, h: 1 };
  [base, Object.assign({}, base, { B: -2, v: 2.5, w: 2 }), Object.assign({}, base, { mode: 'change', rate: -1.5 })].forEach(s => {
    range(56).map(i => 0.137 + i * 0.1).forEach(t => near(P.loopVoltage(s, t), -slope(u => P.loopFlux(s, u), t, 1e-6), 1e-6));
    /* A loop with resistance feels a force I dPhi/dx, with I along the voltage. */
    if (s.mode === 'move') range(40).forEach(i => assert.ok(P.loopVoltage(s, i * 0.1 + 0.013) * slope(t => P.loopFlux(s, t), i * 0.1 + 0.013, 1e-6) <= 1e-9));
  });
  /* A 2 m^2 loop in a field that grows by 2 T each second. */
  near(state('field.induction', { mode: 'change', w: 2, h: 1, rate: 2 }).emf, -4, 1e-12);
  assert.equal(state('field.induction', { mode: 'change', rate: 1 }).turn, 'clockwise');
});

/* ---------- Matter, waves in matter, and scale ---------- */
test('D jumps by the free charge, E by all of it, and the voltage adds the layers', () => {
  const s = { e1: 2, e2: 5, D: 6, sheet: 4, cut: 0.3 };
  const r = P.layers(s);
  near(r.E1, 3); near(r.E2, 2);
  near(r.D2 - r.D1, 4);
  near(r.E2 - r.E1, s.sheet + r.bound);
  near(r.volts, 3 * 0.3 + 2 * 0.7);
  /* No free charge: 2 E1 = E2 eps ratio, so 6 becomes 3. */
  near(P.layers({ e1: 1, e2: 2, D: 6, sheet: 0, cut: 0.5 }).E2, 3);
  near(P.layers({ e1: 4, e2: 4, D: 6, sheet: 0, cut: 0.5 }).volts, 1.5);
});

test('a crystal turns D toward the axis that responds more, by at most the stated angle', () => {
  const at = turn => P.crystal({ a: 3, b: 2, E0: sqrt(5), turn });
  const r = at(Math.atan2(1, 2) * 180 / PI);
  nearAll(r.Dc, [6, 2], 1e-12);
  near(r.apart, (Math.atan2(2, 6) - Math.atan2(1, 2)) * 180 / PI, 1e-10);
  [0, 90, 180, -90].forEach(q => near(at(q).apart, 0, 1e-9));
  const widest = Math.max(...range(9001).map(i => abs(at(i / 100).apart)));
  near(widest, r.widest, 1e-5);
  near(abs(at(Math.atan(sqrt(3 / 2)) * 180 / PI).apart), r.widest, 1e-9);
  range(36).forEach(i => assert.ok(at(10 * i).energy > 0));
});

test('packets move at the slope of the dispersion curve and spread by its curvature', () => {
  Object.entries(P.RELATIONS).forEach(([name, r]) => [1.7, 2.6, 4].forEach(k => {
    near(r.v(k, 3), slope(q => r.w(q, 3), k), 1e-7);
    near(r.c(k, 3), slope(q => r.v(q, 3), k), 1e-6);
    if (name === 'mass') near(r.v(k, 3) * r.w(k, 3) / k, 1, 1e-12);
    if (name === 'water') near(r.w(k, 3) / k / r.v(k, 3), 2, 1e-12);
  }));
  near(P.RELATIONS.mass.w(4, 3), 5);
  /* Center and width of the squared height, measured on the drawn sum of modes. */
  const measure = (rel, sigma, k, t) => {
    const modes = P.packetModes(rel, 3, k, sigma);
    const xs = range(1601).map(i => -20 + i * 0.04);
    const mass = xs.map(x => { const [re, im] = P.packetAt(modes, x, t); return re * re + im * im; });
    const all = sum(mass);
    const mid = sum(xs.map((x, i) => x * mass[i])) / all;
    return [mid, sqrt(sum(xs.map((x, i) => (x - mid) ** 2 * mass[i])) / all)];
  };
  nearAll(measure('light', 1.6, 2.4, 6), [6, 1.6], 0.01);
  nearAll(measure('matter', 1.6, 3, 6), [0.6 * 3 * 6, 1.6 * P.packetGrowth(0.6, 1.6, 6)], 0.02);
  near(measure('mass', 3, 3, 8)[0], 8 * P.RELATIONS.mass.v(3, 3), 0.1);
});

test('a resonance absorbs at positive frequency and obeys the Kramers-Kronig and strength sums', () => {
  const [w0, wp, g] = [2, 1.5, 0.5];
  const chi = w => P.lorentz(w0, wp, g, w);
  nearAll(P.lorentz(2, 2, 1, 1), [1.2, 0.4], 1e-12);
  range(50).forEach(i => assert.ok(chi(0.1 + 0.2 * i)[1] > 0));
  nearAll(chi(-1.3), [chi(1.3)[0], -chi(1.3)[1]], 1e-12);
  near(chi(0)[0], (wp / w0) ** 2, 1e-12);
  /* (2/pi) times the integral of Im chi / w is chi(0); w = tan(q) covers all frequencies. */
  const whole = f => integral(q => { const w = Math.tan(q); return f(w) * (1 + w * w); }, 0, PI / 2, 40000);
  near(2 / PI * whole(w => chi(w)[1] / w), chi(0)[0], 1e-4);
  near(whole(w => w * chi(w)[1]), PI * wp * wp / 2, 1e-3);
  /* At another frequency, with the pole taken out by subtraction. */
  const at = 1.4;
  near(2 / PI * whole(w => (abs(w - at) < 1e-9 ? 0 : (w * chi(w)[1] - at * chi(at)[1]) / (w * w - at * at))), chi(at)[0], 1e-3);
  /* The absorbed power w Im chi peaks exactly at the natural frequency. */
  const power = w => w * chi(w)[1];
  range(200).forEach(i => assert.ok(power(0.02 * (i + 1)) <= power(w0) + 1e-12));
  near(state('field.lorentz-line', { w0, wp, g, w: 1.7 }).share, power(1.7) / power(w0), 1e-12);
});

test('the wave is continuous at the surface, and the energy that enters is what does not return', () => {
  [[2, 1, 0.4, 1.4], [2, 1, 0.4, 2], [2, 3, 0.1, 2.5]].forEach(([w0, wp, g, w]) => {
    const [re, im] = P.lorentz(w0, wp, g, w);
    const n = P.root2([1 + re, im]);
    nearAll([n[0] * n[0] - n[1] * n[1], 2 * n[0] * n[1]], [1 + re, im], 1e-9);
    assert.ok(n[0] > 0 && n[1] > 0);
    [0, 0.7, 2.1].forEach(t => {
      near(P.slabWave(n, w, 0, t), P.slabWave(n, w, 1e-9, t), 1e-6);
      near((P.slabWave(n, w, 0, t) - P.slabWave(n, w, -1e-5, t)) / 1e-5, (P.slabWave(n, w, 2e-5, t) - P.slabWave(n, w, 1e-5, t)) / 1e-5, 1e-3);
    });
    const back = ((1 - n[0]) ** 2 + n[1] ** 2) / ((1 + n[0]) ** 2 + n[1] ** 2);
    near(1 - back, n[0] * P.throughSize(n) ** 2, 1e-12);
  });
});

test('the running coupling solves its equation, composes over scales, and has the stated pole', () => {
  near(P.running(0.1, 1, 2), 1 / 8, 1e-12);
  [[0.2, 1, 1.5], [0.3, -2, 4], [0.1, 0.5, -3]].forEach(([g0, b, L]) => {
    near(slope(q => P.running(g0, b, q), L), b * P.running(g0, b, L) ** 2, 1e-8);
    near(P.running(P.running(g0, b, L / 3), b, 2 * L / 3), P.running(g0, b, L), 1e-12);
  });
  near(state('field.running-coupling', { g0: 0.2, b: 1 }).pole, 5, 1e-12);
  assert.ok(P.running(0.2, 1, 4.999) > 100 && Number.isNaN(P.running(0.2, 1, 5.001)));
  assert.equal(P.running(0.2, 0, 7), 0.2);
});

/* ---------- Continuous media ---------- */
test('the channel keeps the flow rate and the Bernoulli sum', () => {
  range(41).forEach(i => {
    const x = -2.4 + 0.12 * i;
    near(P.channelWidth(3, x) * P.channelSpeed(3, 2, x), 2, 1e-12);
    near(P.channelPressure(3, 2, x) * 1000 + 500 * P.channelSpeed(3, 2, x) ** 2, 2000, 1e-9);
  });
  near(P.channelSpeed(3, 2, 0), 6, 1e-12);
  near(P.channelPressure(2, 2, 0), -6, 1e-12);
});

test('the circulation of the whirl equals its vorticity summed over the loop', () => {
  const flow = (x, y) => { const r = hypot(x, y); const v = P.whirlSpeed(r) / r; return [-v * y, v * x]; };
  const spin = (x, y) => slope(u => flow(u, y)[1], x) - slope(u => flow(x, u)[0], y);
  near(spin(0.4, 0.3), P.whirlSpin(0.5), 1e-8);
  near(spin(1.2, 0.9), 0, 1e-8);
  [[0, 0.5], [0.3, 1.5], [0.8, 0.5], [1.2, 0.6], [1.8, 0.5], [0.9, 1.6]].forEach(([r, q]) => {
    const around = integral(a => { const v = flow(r + q * cos(a), q * sin(a)); return q * (v[1] * cos(a) - v[0] * sin(a)); }, 0, 2 * PI, 40000);
    near(P.whirlCirculation(r, q), around, 1e-5);
  });
  near(P.whirlCirculation(0, 1.2), 2 * PI, 1e-12);
  assert.equal(P.whirlCirculation(1.8, 0.5), 0);
});

test('stress on a cut follows the traction rule and the circle', () => {
  const [sx, sy, txy] = [8, 2, 4];
  const c = P.mohr(sx, sy, txy);
  near(c.center, 5); near(c.radius, 5);
  range(24).forEach(i => {
    const q = i * PI / 12;
    const now = P.cutStress(sx, sy, txy, q);
    const next = P.cutStress(sx, sy, txy, q + PI / 2);
    near(now.normal + next.normal, sx + sy, 1e-12);
    near(now.shear, -next.shear, 1e-12);
    near(hypot(now.normal, now.shear), hypot(...now.pull), 1e-12);
    /* The point turns the same way as the cut, twice as far. */
    nearAll([now.normal, now.shear], [c.center + c.radius * cos(2 * (q - c.axis)), c.radius * sin(2 * (q - c.axis))], 1e-12);
    /* Positive shear pushes along the normal turned clockwise by a right angle. */
    near(now.pull[0] * sin(q) - now.pull[1] * cos(q), now.shear, 1e-12);
  });
  near(P.cutStress(sx, sy, txy, c.axis).normal, 10, 1e-12);
  near(P.cutStress(10, 0, 0, PI / 4).shear, 5, 1e-12);
});

/* ---------- Relativity ---------- */
test('boosts keep the interval, undo each other, and compose by the velocity rule', () => {
  [[5, 3], [2, 4], [-1, 0.5], [3, 3]].forEach(([t, x]) => [-0.9, -0.3, 0.5, 0.8].forEach(b => {
    const [tp, xp] = P.boost(b, t, x);
    near(P.interval(tp, xp), P.interval(t, x), 1e-9);
    nearAll(P.boost(-b, tp, xp), [t, x], 1e-9);
    nearAll(P.boost(0.4, tp, xp), P.boost((b + 0.4) / (1 + 0.4 * b), t, x), 1e-9);
  }));
  assert.equal(P.interval(5, 3), 16);
  near(state('relativity.spacetime', { t: 2, x: 4, beta: 0.5 }).tp, 0, 1e-12);
  /* Events that a slow signal can link keep their order for every observer. */
  range(181).forEach(i => assert.ok(P.boost(-0.9 + 0.01 * i, 4, 3.5)[0] > 0));
});

test('light in the moving clock keeps speed 1, and both arms agree only at length 1 / gamma', () => {
  near(P.gamma(0.6), 1.25, 1e-12);
  near(state('relativity.clocks', { beta: 0.6, t: 5 }).own, 4, 1e-12);
  [0.3, 0.6, 0.85].forEach(b => {
    const g = P.gamma(b);
    /* One crossing takes gamma, covers beta gamma sideways and 1 upward. */
    near(hypot(b * g, 1), g, 1e-12);
    [0.2, 1.1, 2.7].forEach(t => near(hypot(b, slope(u => P.zigzag(u / g), t)), 1, 1e-6));
    [0.1, 0.4].forEach(t => near(b + slope(u => P.alongPulse(b, 1 / g, u), t), 1, 1e-6));
    near(P.roundTripAlong(b, 1 / g), P.roundTripUp(b), 1e-12);
    near(P.alongPulse(b, 0.8, P.roundTripAlong(b, 0.8) - 1e-9), 0, 1e-6);
  });
});

test('orbits conserve energy, and circles end at r = 6', () => {
  near(P.circleRadius(sqrt(12)), 6, 1e-6);
  near(P.circleRadius(4), 12, 1e-12);
  near(P.circleRadius(4, -1), 4, 1e-12);
  assert.ok(Number.isNaN(P.circleRadius(3.4)));
  [[4, 1], [4, -1], [3.7, 1]].forEach(([L, way]) => near(slope(r => P.orbitEnergy(r, L), P.circleRadius(L, way)), 0, 1e-9));
  /* At r = 6 the valley and the hill merge, so the second slope vanishes too. */
  near(slope(r => slope(q => P.orbitEnergy(q, sqrt(12)), r, 1e-3), 6, 1e-3), 0, 1e-6);
  const L = 4;
  const { points, end } = P.orbitPath(L, 24);
  assert.equal(end, 'bound');
  const u = i => 1 / points[i][1];
  range(100).map(i => 5 + 11 * i).forEach(i => { const v = (u(i + 1) - u(i - 1)) / (points[i + 1][0] - points[i - 1][0]); near(L * L * v * v / 2 + P.orbitEnergy(points[i][1], L), P.orbitEnergy(24, L), 2e-5); });
  /* Proper time of one turn on a circle: 2 pi r^2 / L. */
  const ring = P.orbitPath(4, 12, 1).points;
  near(ring[ring.length - 1][2] / ring[ring.length - 1][0], 144 / 4, 1e-6);
  assert.equal(P.orbitPath(3.4, 24).end, 'captured');
});

test('the orbit turns by the exact elliptic amount, and by 6 pi / L^2 when the field is weak', () => {
  /* Angle between two far points, from the drawn path by parabolas through its highest samples. */
  const turn = (L, r0) => { const list = Array.from(P.orbitPath(L, r0, 3, 1e9).points); const i = list.findIndex((p, k) => k > 50 && k < list.length - 1 && p[1] >= list[k - 1][1] && p[1] > list[k + 1][1]); const [a, b, c] = [list[i - 1][1], list[i][1], list[i + 1][1]]; return list[i][0] + 0.02 * 0.5 * (a - c) / (a - 2 * b + c); };
  const agm = (a, b) => { for (let i = 0; i < 40; i++) [a, b] = [(a + b) / 2, sqrt(a * b)]; return a; };
  const [L, r0] = [4, 24];
  /* Roots of (du/dphi)^2 = 2 (u - u1)(u - u2)(u - u3), whose sum is 1/2 and whose product fixes the rest. */
  const [u1, E] = [1 / r0, P.orbitEnergy(r0, L)];
  const [s, p] = [0.5 - u1, -E / (L * L) / u1];
  const [u2, u3] = [(s - sqrt(s * s - 4 * p)) / 2, (s + sqrt(s * s - 4 * p)) / 2];
  const k2 = (u2 - u1) / (u3 - u1);
  near(turn(L, r0), 4 * (PI / 2 / agm(1, sqrt(1 - k2))) / sqrt(2 * (u3 - u1)), 1e-4);
  near((turn(60, 6000) - 2 * PI) / (6 * PI / 3600), 1, 0.02);
});

test('light bends by 4 GM / b c^2 in weak fields and is swallowed below the square root of 27', () => {
  near(P.lightPath(1e4).bend * 1e4 / 4, 1, 1e-3);
  [60, 200].forEach(b => near(P.lightPath(b).bend, 4 / b + 15 * PI / (4 * b * b), 200 / b ** 3));
  /* Exact angle: twice the integral from far away to the closest point, with u = top (1 - q^2). */
  const exact = b => { let [lo, hi] = [0, 1 / 3]; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (1 / (b * b) - m * m + 2 * m ** 3 > 0) lo = m; else hi = m; } const top = lo; return 2 * integral(q => { const v = top * (1 - q * q); const rest = (top + v) - 2 * (top * top + top * v + v * v); return 2 * top * q / sqrt(rest * top * q * q); }, 0, 1, 20000) - PI; };
  [6.2, 9, 18].forEach(b => near(P.lightPath(b).bend, exact(b), 1e-5));
  assert.equal(P.lightPath(sqrt(27) - 0.01).captured, true);
  assert.equal(P.lightPath(sqrt(27) + 0.01).captured, false);
  near(P.lightBarrier(3), 1 / 27, 1e-12);
  near(slope(P.lightBarrier, 3), 0, 1e-9);
});
