const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = [
  'quantum.amplitudes', 'quantum.double-slit', 'quantum.spin-gates', 'quantum.well', 'quantum.wavepacket', 'quantum.tunneling',
  'quantum.oscillator', 'quantum.two-level', 'quantum.variational', 'quantum.wkb', 'quantum.coupling', 'quantum.exchange',
  'quantum.density-matrix', 'quantum.partial-waves', 'quantum.spectral',
  'stat.boltzmann-ladder', 'stat.microstates', 'stat.fermi-bose', 'stat.ising', 'stat.mean-field', 'stat.speeds', 'stat.engine',
  'stat.gas-relax', 'stat.relaxation', 'stat.phase-diagram'
];
function load() {
  const logged = [];
  const context = { console: Object.assign({}, console, { error: (...a) => logged.push(a.join(' ')), warn: (...a) => logged.push(a.join(' ')) }), Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/quantum_stat.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { logged });
}
const context = load();
const { MathWidgets, MotionKit, QuantumStatMath: Q, logged } = context;
const { PI, abs, sqrt, exp, log, cos, sin, pow, tanh } = Math;
const near = (a, b, eps = 1e-9, note = '') => assert.ok(abs(a - b) <= eps, `${note} ${a} is not within ${eps} of ${b}`);
const range = n => Array.from({ length: n }, (_, i) => i);
const total = list => Array.from(list).reduce((a, b) => a + b, 0);
/* Parameters plus derived values, as a mounted widget computes them. */
function state(id, patch = {}) {
  const def = MathWidgets.get(id);
  const s = Object.assign(MathWidgets.defaults(def), patch);
  return Object.assign(s, def.derive ? def.derive(s) : {});
}
const met = (id, name, patch) => MathWidgets.goalMet({ named: name }, state(id, patch), MathWidgets.get(id).goals);
const hop = (count, test) => Q.hopRun(count, count, 1).track.findIndex((k, i) => i > 0 && test(k));

/* One state per goal that a learner can reach with the knobs and controls. */
const REACHED = {
  'quantum.amplitudes': { dark: { r2: 0.5, phase: -180 }, sure: { r2: 0.5, phase: 0 }, neutral: { phase: -90 }, quarter: { r2: 0.5, phase: -120 } },
  'quantum.double-slit': { dark: { x: 0.125 }, 'first-bright': { x: -0.25 }, record: { mark: 1, n: 1000 }, closer: { d: 8 } },
  'quantum.spin-gates': { revive: { middle: true }, order: { middle: true, a3: 90 }, block: { middle: true, a2: 180, a3: 90 }, agree: { a3: 0 } },
  'quantum.well': { 'two-nodes': { n: 3 }, quarter: { L: 4 }, single: { kind: 'finite', V: 1, L: 1 }, leak: { kind: 'finite', V: 1, L: 1 }, slosh: { state: 'two', t: 0.6 } },
  'quantum.wavepacket': { bound: { t: 0 }, double: { t: 2.2 }, still: { k0: 0, t: 2 }, sharp: { s0: 2 } },
  'quantum.tunneling': { thin: { L: 0.3 }, thick: { L: 2.2 }, clear: { L: 1.5, E: 6.2 }, echo: { E: 4.5 } },
  'quantum.oscillator': { 'three-steps': { n: 3 }, 'almost-classical': { n: 15 }, 'mean-five': { mode: 'coherent', x0: 3 }, 'other-side': { mode: 'coherent', t: 0.5 } },
  'quantum.two-level': { 'gap-four': { g: 2 }, even: { d: 0 }, 'good-guess': { guess: true, d: 2 }, 'bad-guess': { guess: true, d: 0.2 }, cross: { g: 0, d: 0 } },
  'quantum.variational': { least: { a: 1 }, quartic: { kind: 'quartic', a: 1.8 }, shift: { a: 1, d: -1 }, squeeze: { a: 2 } },
  'quantum.wkb': { lowest: { E: 0.5 }, third: { E: 3.5 }, quartic: { kind: 'quartic', E: 4.67 }, misfit: { E: 3 } },
  'quantum.coupling': { singlet: { a: 1, drop: 1 }, shared: { a: 1, m2: 0 }, twelve: { a: 3, b: 2 }, totals: { a: 3, b: 2 } },
  'quantum.exchange': { never: { kind: 'fermions' }, double: { kind: 'bosons', y: 0.3 }, forbidden: { kind: 'fermions', b: 1 }, plain: { kind: 'bosons', a: 2 } },
  'quantum.density-matrix': { certain: { x: 1, z: 0 }, mixed: { x: 0, z: 0 }, diagonal: { x: 0, z: 0.5 }, fade: { t: 3.2 } },
  'quantum.partial-waves': { point: { k: 0.2 }, limit: { kind: 'well', k: 0.5, depth: 1.4 }, ghost: { kind: 'well', k: 0.5, depth: 10 }, 'p-wave': { k: 2 } },
  'quantum.spectral': { certain: { angle: -135 }, even: { angle: 90 }, mean: { angle: 75 }, again: { angle: -45, last: 1, streak: 2 } },
  'stat.boltzmann-ladder': { third: { T: 0.9 }, peak: { kind: 'two', T: 0.4 }, half: { kind: 'two', g: 3, T: 0.9 }, classical: { T: 3 } },
  'stat.microstates': { even: { steps: hop(10, k => k === 5) }, back: { count: 4, steps: hop(4, k => k === 4) }, rare: { count: 100 }, steady: { count: 100, steps: hop(100, k => k === 50) } },
  'stat.fermi-bose': { half: { E: 2 }, quarter: { E: 2.55 }, agree: { E: 4.5 }, cold: { T: 0.1 }, pile: { kind: 'bose', T: 1, E: 0 } },
  'stat.ising': { order: { T: 1.5, start: 'up', sweeps: 100 }, melt: { T: 5, start: 'up', sweeps: 400 }, flip: { T: 2.5, h: -0.5, start: 'up', sweeps: 200 }, edge: { T: 2.25, sweeps: 200 } },
  'stat.mean-field': { three: { t: 0.8 }, critical: { t: 1 }, strong: { t: 0.61 }, single: { t: 0.7, h: -0.3 } },
  'stat.speeds': { double: { T: 4 }, same: { T: 4, M: 4 }, rare: { v: 3.36 }, median: { v: 1.54 } },
  'stat.engine': { half: { hot: 4 }, 'more-work': { ratio: 4 }, 'close-stirling': { kind: 'stirling', cold: 2.7, ratio: 4 }, loop: { clock: 4 } },
  'stat.gas-relax': {
    relax: { t: 2 * range(81).find(i => Q.excessH(Q.speedShares(Q.gasAt(Q.gasRun('one', 1), i / 40))) < 0.15) / 80 },
    half: { t: Q.gasRun('one', 1).hits[119] + 1e-6 },
    uphill: MathWidgets.get('stat.gas-relax').goals.uphill.solution(state('stat.gas-relax'))
  },
  'stat.relaxation': { efold: { t: 3 }, eighth: { tau: 4, t: 8.3 }, diffusion: { tau: 2, spread: 3 }, area: { t: 9.2 } },
  'stat.phase-diagram': { valleys: { T: 3, h: 0 }, critical: { T: 5, h: 0 }, alone: { T: 4, h: -1.5 }, tie: { kind: 'six', T: 5.5 } }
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
    const names = def.controls.map(c => c.id || c.key);
    assert.equal(new Set(names).size, names.length, `${id}: two controls share a name`);
    if (def.derive) Object.keys(def.derive(MathWidgets.defaults(def))).forEach(key => assert.ok(!(key in def.params), `${id}: the derived value ${key} hides a parameter`));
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
const GIVEN = { 'quantum.amplitudes': ['r1'], 'quantum.double-slit': ['a'] };
test('every solution reaches its goal from any mix of options, any extreme setting, and every other solved state', () => {
  const wrong = [];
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
      if (!met(id, name, Object.assign({}, start, patch))) wrong.push(where);
    }));
  });
  assert.deepEqual(wrong, []);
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
    near(press('quantum.amplitudes', width, { phase: 0 }, 'Tip of the second arrow', 'ArrowLeft', s => s.r2), -0.05, 1e-6);
    near(press('quantum.tunneling', width, {}, 'Corner of the barrier', 'ArrowRight', s => s.L), 0.05, 1e-6);
    near(press('quantum.tunneling', width, {}, 'Corner of the barrier', 'ArrowUp', s => s.V), 0.1, 1e-6);
    near(press('quantum.exchange', width, {}, 'Places of the two particles', 'ArrowUp', s => s.y), 0.02, 1e-6);
    near(press('quantum.coupling', width, {}, 'Chosen coupled state', 'ArrowRight', s => s.M), 2, 1e-6);
    near(press('quantum.coupling', width, {}, 'Chosen coupled state', 'ArrowDown', s => s.J), -2, 1e-6);
    near(press('quantum.density-matrix', width, { x: 0.2, z: 0.2 }, 'State in the Bloch ball', 'ArrowUp', s => s.z), 0.05, 1e-6);
    near(press('quantum.density-matrix', width, { x: 0.2, z: 0.2 }, 'State in the Bloch ball', 'ArrowRight', s => s.x), 0.05, 1e-6);
    near(press('quantum.spin-gates', width, {}, 'Direction of gate 1', 'ArrowUp', s => s.a1), 15, 1e-6);
    near(press('stat.phase-diagram', width, {}, 'Temperature and field', 'ArrowUp', s => s.h), 0.1, 1e-6);
    near(press('stat.phase-diagram', width, {}, 'Temperature and field', 'ArrowLeft', s => s.T), -0.05, 1e-6);
  });
});

test('heat maps stay on their plots when a lesson shortens the figure', () => {
  const { MathFig } = context;
  const create = MathFig.create;
  const heats = [];
  MathFig.create = (...args) => {
    const fig = create(...args);
    const heat = fig.heat;
    fig.heat = (f, o) => { heats.push([fig, f]); return heat(f, o); };
    return fig;
  };
  [['quantum.exchange', { a: 1, b: 2, x: 0.3, y: 0.3 }], ['stat.phase-diagram', { kind: 'field', T: 6.5, h: 0 }]].forEach(([id, params]) => {
    heats.length = 0;
    const handle = MathWidgets.mount(null, id, { width: 362, params });
    MotionKit.testClock.advance(60);
    assert.equal(heats.length, 1, id);
    const [fig, f] = heats[0];
    /* The colored rows and columns, in pixels of the stage. */
    const extent = () => {
      const s = fig.state;
      const hits = range(181).flatMap(i => range(101).map(j => [2 * i, fig.height * j / 100])).filter(([x, y]) => Number.isFinite(f(x, y, s)));
      const pick = (k, best) => hits.reduce((out, q) => best(out, q[k]), hits[0][k]);
      return [pick(0, Math.min), pick(0, Math.max), pick(1, Math.min), pick(1, Math.max)];
    };
    const tall = extent();
    const height = fig.height;
    handle.limitHeight(Math.round(0.66 * height));
    assert.ok(fig.height < height, id);
    /* A fresh state object cannot meet an old map, so it shows where the colors belong. */
    const s = Object.assign({}, fig.state);
    range(181).forEach(i => range(101).forEach(j => {
      const [x, y] = [2 * i, fig.height * j / 100];
      assert.equal(Number.isFinite(f(x, y, fig.state)), Number.isFinite(f(x, y, s)), `${id} at ${x}, ${y}`);
    }));
    handle.limitHeight(0);
    assert.deepEqual(extent(), tall, `${id} returns to its place`);
    handle.destroy();
  });
  MathFig.create = create;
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
    const mixes = Object.entries(def.params).filter(([, p]) => p.options).reduce((sets, [key, p]) => sets.flatMap(s => p.options.map(v => Object.assign({}, s, { [key]: v }))), [{}]);
    const ends = Object.entries(def.params).filter(([, p]) => !p.options && Number.isFinite(p.min)).flatMap(([key, p]) => [p.min, p.max].map(v => ({ [key]: v })));
    mixes.forEach(mix => [{}].concat(width === 340 ? ends : []).forEach(end => check(Object.assign({}, start, mix, end))));
    handle.destroy();
  }));
  assert.deepEqual(logged, []);
});

test('players pass through fractions without broken text, and counts stay whole', () => {
  IDS.forEach(id => MathWidgets.get(id).controls.filter(c => c.type === 'play').forEach(c => {
    const def = MathWidgets.get(id);
    const { min, max } = def.params[c.key];
    const handle = MathWidgets.mount(null, id, { width: 340 });
    [0.013, 0.337, 0.7771, 0.9993].forEach(u => {
      const s = state(id, { [c.key]: min + u * (max - min) });
      const shown = [def.describe(s)].concat(def.readout.filter(r => !r.show || r.show(s)).map(r => String(r.value(s)))).join(' ');
      assert.ok(!/NaN|undefined|Infinity|null/.test(shown), `${id}: ${shown}`);
      assert.ok(!/\d\.\d{4}/.test(shown), `${id}: ${shown}`);
      handle.setState({ [c.key]: min + u * (max - min) }, { animate: null });
      MotionKit.testClock.advance(40);
      const walk = el => { ['d', 'x', 'y', 'cx', 'cy'].forEach(key => assert.ok(!/NaN|undefined/.test(String((el.attributes || {})[key] || '')), `${id} ${key}`)); (el.children || []).forEach(walk); };
      walk(handle.el);
    });
    handle.destroy();
  }));
  assert.deepEqual(logged, []);
});

/* ---------- Quantum mechanics ---------- */

test('amplitudes add before squaring, and the interference term averages to zero', () => {
  const q = Q.interfere(0.5, 0.4, PI / 3);
  near(q.together, 0.25 + 0.16 + 0.2);
  near(q.separate, 0.41);
  near(total(range(360).map(d => Q.interfere(0.5, 0.4, d * PI / 180).cross)) / 360, 0, 1e-12);
});

test('two slits show stripes 1/d apart, and a full record of the path removes them', () => {
  near(Q.slitShape(1 / 8, 4, 1.2, 1), 0, 1e-12);
  near(Q.slitShape(1 / 4, 4, 1.2, 1) / Q.slitShape(1 / 4, 4, 1.2, 0), 2, 1e-12);
  [0, 0.5, 1].forEach(sight => {
    const table = Q.slitTable(4, 1.2, sight);
    near(Q.simpson(u => Q.slitShape(u, 4, 1.2, sight), -Q.SCREEN, Q.SCREEN, 2000), table.area, 1e-4);
    /* The landing places follow the density: compare the share within one bright stripe. */
    const inside = range(20000).filter(i => abs(Q.slitLand(table, (i + 0.5) / 20000)) < 0.125).length / 20000;
    near(inside, Q.simpson(u => Q.slitShape(u, 4, 1.2, sight), -0.125, 0.125, 400) / table.area, 2e-3);
  });
});

test('a third spin gate between opposite gates lets an eighth of the atoms through', () => {
  near(Q.spinPass(0, 90), 0.5);
  near(Q.spinPass(0, 180), 0, 1e-15);
  near(state('quantum.spin-gates').passed, 0, 1e-15);
  near(state('quantum.spin-gates', { middle: true }).passed, 1 / 8);
  const many = total(range(60).map(i => state('quantum.spin-gates', { middle: true, seed: i + 1 }).counted)) / 6000;
  near(many, 1 / 8, 0.02);
});

test('square-well levels satisfy the matching condition, and every state is normalized', () => {
  near(Q.wellState(Infinity, 2, 1).E, PI * PI / 8);
  near((Q.wellState(Infinity, 3, 2).E - Q.wellState(Infinity, 3, 1).E) / Q.wellState(Infinity, 3, 1).E, 3, 1e-12);
  [[12, 2], [1, 1], [18, 4], [5, 1.3]].forEach(([V, L]) => range(Q.wellCount(V, L)).forEach(i => {
    const w = Q.wellState(V, L, i + 1);
    assert.ok(w.E > 0 && w.E < V);
    const q = sqrt(2 * w.E);
    const kappa = sqrt(2 * (V - w.E));
    near(i % 2 ? -q * cos(q * L / 2) : q * sin(q * L / 2), kappa * (i % 2 ? sin(q * L / 2) : cos(q * L / 2)), 1e-6);
    const reach = L / 2 + 30 / kappa;
    near(2 * (Q.simpson(x => w.psi(x) ** 2, 0, L / 2, 2000) + Q.simpson(x => w.psi(x) ** 2, L / 2 + 1e-9, reach, 4000)), 1, 1e-5);
    near(2 * Q.simpson(x => w.psi(x) ** 2, L / 2 + 1e-9, reach, 4000), w.outside, 1e-5);
  }));
  assert.equal(Q.wellCount(1, 1), 1);
  /* A deep well comes close to hard walls. */
  near(Q.wellState(1e6, 2, 3).E, 9 * PI * PI / 8, 0.05);
});

test('a free packet keeps its norm and momentum, spreads by the known law, and respects the bound', () => {
  [[0, 0.8, 2], [1.5, 0.8, 2], [3, 0.5, 1]].forEach(([t, s0, k0]) => {
    const density = x => { const [a, b] = Q.packet(x, t, s0, k0); return a * a + b * b; };
    const [a, b] = [k0 * t - 40, k0 * t + 40];
    near(Q.simpson(density, a, b, 8000), 1, 1e-6);
    near(Q.simpson(x => x * density(x), a, b, 8000), k0 * t, 1e-5);
    near(sqrt(Q.simpson(x => (x - k0 * t) ** 2 * density(x), a, b, 8000)), Q.packetWidth(t, s0), 1e-5);
    near(sqrt(Q.simpson(k => (k - k0) ** 2 * Q.packetMomentum(k, s0, k0), k0 - 12, k0 + 12, 4000)), 1 / (2 * s0), 1e-6);
    assert.ok(Q.packetWidth(t, s0) / (2 * s0) >= 0.5 - 1e-12);
  });
});

test('a barrier conserves the stream, joins smoothly, and matches the closed form', () => {
  [[2, 4, 1], [4, 4, 1], [6, 4, 1.5], [0.3, 7, 2.5], [7.9, 0.5, 0.2]].forEach(([E, V, L]) => {
    const b = Q.barrier(E, V, L);
    near(b.T + b.R, 1, 1e-9);
    [0, L].forEach(x => { const [p, q] = [b.psi(x - 1e-7), b.psi(x + 1e-7)]; near(p[0], q[0], 1e-5); near(p[1], q[1], 1e-5); });
  });
  near(Q.barrier(2, 4, 1).T, 1 / (1 + Math.sinh(2) ** 2), 1e-9);
  near(Q.barrier(4, 4, 1).T, 1 / 3, 1e-6);
  near(Q.barrier(4 + PI * PI / 2, 4, 1).T, 1, 1e-9);
  near(state('quantum.tunneling').leading, exp(-4), 1e-12);
  /* For a thick barrier the exponential factor governs the change: one more unit of width costs exp(-2 kappa). */
  near(Q.barrier(2, 4, 3).T / Q.barrier(2, 4, 2).T, exp(-4), 1e-4);
});

test('oscillator states are orthonormal, and a coherent state has a Poisson ladder', () => {
  const product = (a, b) => Q.simpson(x => Q.oscState(a, x) * Q.oscState(b, x), -12, 12, 2000);
  [[0, 0], [3, 3], [20, 20]].forEach(([a, b]) => near(product(a, b), 1, 1e-8));
  [[0, 2], [3, 5], [4, 9]].forEach(([a, b]) => near(product(a, b), 0, 1e-8));
  near(Q.oscOutside(0), 1 - Q.erf(1), 1e-7);
  near(total(range(60).map(n => Q.poisson(4.5, n))), 1, 1e-12);
  near(total(range(60).map(n => (n + 0.5) * Q.poisson(4.5, n))), state('quantum.oscillator', { mode: 'coherent', x0: 3 }).energy, 1e-9);
});

test('two coupled levels repel, and second-order theory works far from the crossing', () => {
  near(state('quantum.two-level', { d: 0, g: 2 }).gap, 4);
  near(state('quantum.two-level', { d: 0, g: 3 }).gap, 6);
  near(state('quantum.two-level', { d: 4, g: 3 }).half, 5);
  near(Q.twoLevel(4, 0.1).estimate, sqrt(16.01), 1e-5);
  /* The lower state solves the eigenvalue equation. */
  const { half, lowerInOne: w } = Q.twoLevel(1.5, 1);
  near(1.5 * w - 1.5 * (1 - w) - 2 * sqrt(w * (1 - w)), -half, 1e-9);
});

test('every Gaussian trial energy lies above the true ground energy', () => {
  ['oscillator', 'quartic', 'vee'].forEach(kind => {
    const truth = Q.WELLS[kind].level(0);
    range(60).forEach(i => [-1, 0, 0.7].forEach(d => assert.ok(Q.trial(kind, 0.2 + 0.08 * i, d).energy >= truth - 1e-6)));
    const { a, energy } = Q.bestTrial(kind);
    [0.98, 1.02].forEach(k => assert.ok(Q.trial(kind, a * k).energy > energy));
    /* The closed form agrees with a direct integral. */
    const density = x => sqrt(0.9 / PI) * exp(-0.9 * (x - 0.4) ** 2);
    near(Q.simpson(x => Q.WELLS[kind].V(x) * density(x), -9.6, 0, 4000) + Q.simpson(x => Q.WELLS[kind].V(x) * density(x), 0, 10.4, 4000), Q.trial(kind, 0.9, 0.4).potential, 1e-6);
    near(Q.simpson(x => Q.groundState(kind)(x) ** 2, -8, 8, 3200), 1, 2e-3);
  });
  near(Q.trial('oscillator', 2.5).energy, (2.5 + 1 / 2.5) / 4);
  near(Q.trial('oscillator', 1, 1).energy, 1);
  near(Q.WELLS.oscillator.level(0), 0.5, 1e-6);
  near(Q.WELLS.vee.level(0), 0.808617, 2e-5);
  near(Q.WELLS.quartic.level(0), 0.667986, 2e-5);
});

test('the phase integral gives exact oscillator levels and closes in on the others', () => {
  near(Q.WELLS.oscillator.phase(3), 3 * PI, 1e-6);
  range(5).forEach(n => near(Q.WELLS.oscillator.wkb(n), n + 0.5, 1e-9));
  ['quartic', 'vee'].forEach(kind => {
    const miss = n => abs(Q.WELLS[kind].wkb(n) / Q.WELLS[kind].level(n) - 1);
    assert.ok(miss(3) < 0.004 && miss(3) < miss(0) / 10);
  });
  const { V, turn, phase } = Q.WELLS.quartic;
  const reach = turn(2);
  near(Q.simpson(a => sqrt(Math.max(0, 2 * (2 - V(reach * sin(a))))) * reach * cos(a), -PI / 2, PI / 2, 4000), phase(2), 1e-4);
});

test('coupling coefficients are orthonormal and count every state', () => {
  near(Q.clebsch(1, 1, 1, -1, 0, 0) ** 2, 1 / 2);
  near(Q.clebsch(1, 1, 1, -1, 2, 0) ** 2, 1 / 2);
  near(Q.clebsch(2, 2, 1, -1, 3, 1) ** 2, 1 / 3);
  [1, 2, 3].forEach(a => [1, 2, 3].forEach(b => {
    const list = [];
    for (let J = abs(a - b); J <= a + b; J += 2) for (let M = -J; M <= J; M += 2) list.push([J, M]);
    assert.equal(list.length, (a + 1) * (b + 1));
    list.forEach(([J, M]) => list.filter(q => q[1] === M).forEach(([K]) => {
      let sum = 0;
      for (let m = -a; m <= a; m += 2) if (abs(M - m) <= b) sum += Q.clebsch(a, m, b, M - m, J, M) * Q.clebsch(a, m, b, M - m, K, M);
      near(sum, J === K ? 1 : 0, 1e-9, `${a} ${b} ${J} ${K} ${M}`);
    }));
  }));
  near(state('quantum.coupling', { a: 1, b: 1, drop: 1, m2: 0 }).dot, -3 / 4);
  near(state('quantum.coupling', { a: 1, b: 1, drop: 0, m2: 0 }).dot, 1 / 4);
});

test('identical pairs are normalized, fermions never meet, and bosons double the chance to meet', () => {
  const sum = swap => Q.simpson(s => Q.separation(1, 2, swap, s), 0, 1, 200);
  [1, 0, -1].forEach(swap => near(sum(swap), 1, 1e-5));
  [0.2, 0.55, 0.9].forEach(x => {
    near(Q.pairDensity(1, 3, -1, x, x), 0, 1e-15);
    near(Q.pairDensity(1, 3, 1, x, x), 2 * Q.pairDensity(1, 3, 0, x, x), 1e-12);
    near(Q.pairDensity(2, 2, 1, x, 0.4), Q.pairDensity(2, 2, 0, x, 0.4), 1e-12);
    near(Q.pairDensity(1, 3, -1, x, 0.4), Q.pairDensity(1, 3, -1, 0.4, x), 1e-12);
  });
  [1, 0, -1].forEach(swap => near(sqrt(Q.simpson(s => s * s * Q.separation(1, 2, swap, s), 0, 1, 200)), Q.pairDistance(1, 2, swap), 1e-5));
  assert.ok(Q.pairDistance(1, 2, -1) > Q.pairDistance(1, 2, 0) && Q.pairDistance(1, 2, 0) > Q.pairDistance(1, 2, 1));
});

test('a density matrix keeps its trace, and dephasing removes only the coherence', () => {
  near(state('quantum.density-matrix', { x: 0, z: 0.5 }).purity, 5 / 8);
  near(state('quantum.density-matrix', { x: 1, z: 0 }).purity, 1);
  near(state('quantum.density-matrix', { x: 0, z: 0 }).purity, 1 / 2);
  const [early, late] = [state('quantum.density-matrix'), state('quantum.density-matrix', { t: 2 })];
  near(late.p, early.p);
  near(late.q, early.q * exp(-2));
  range(20).forEach(i => { const s = state('quantum.density-matrix', { x: -1 + i / 10, z: 1 }); assert.ok(s.purity <= 1 + 1e-12 && s.q * s.q <= s.p * (1 - s.p) + 1e-12); });
});

test('phase shifts give one cross section by three routes', () => {
  [['hard', Infinity, 0.1], ['hard', Infinity, 3], ['well', -5, 1.3], ['well', -10, 0.4], ['zero', 0, 1]].forEach(([kind, V, k]) => {
    const shifts = Q.phaseShifts(kind, V, k);
    const sigma = total(shifts.map((d, l) => Q.waveShare(d, l, k)));
    near(4 * PI / k * Q.scatterAmp(shifts, k, 0)[1], sigma, 1e-9 * (1 + sigma), 'optical theorem');
    near(2 * PI * Q.simpson(a => { const [x, y] = Q.scatterAmp(shifts, k, a); return (x * x + y * y) * sin(a); }, 0, PI, 600), sigma, 1e-4 * (1 + sigma), 'angles');
    shifts.forEach((d, l) => assert.ok(Q.waveShare(d, l, k) <= 4 * PI * (2 * l + 1) / (k * k) + 1e-12));
  });
  near(state('quantum.partial-waves', { k: 0.1 }).sigma, 4, 0.02);
  near(state('quantum.partial-waves', { kind: 'zero', k: 1 }).sigma, 2);
  near(Q.phaseShifts('hard', Infinity, 0.7)[0], -0.7, 1e-9);
  near(state('quantum.partial-waves', { kind: 'well', depth: 0, k: 2 }).sigma, 0, 1e-9);
});

test('a measurement returns eigenvalues, repeats itself, and has the stated mean', () => {
  near(state('quantum.spectral', { angle: 0 }).p, 1 / 2);
  near(state('quantum.spectral', { angle: 0 }).mean, 2);
  /* The mean from the matrix [[2, 1], [1, 2]] itself. */
  [20, -75, 160].forEach(angle => { const [x, y] = [cos(angle * PI / 180), sin(angle * PI / 180)]; near(state('quantum.spectral', { angle }).mean, 2 * x * x + 2 * x * y + 2 * y * y, 1e-12); });
  const press = MathWidgets.get('quantum.spectral').controls.find(c => c.id === 'measure').set;
  let threes = 0;
  range(400).forEach(i => {
    const once = press(state('quantum.spectral', { seed: i + 1 }));
    threes += once.last === 3 ? 1 : 0;
    const twice = press(state('quantum.spectral', once));
    assert.equal(twice.last, once.last);
    assert.equal(twice.streak, 2);
    assert.equal(twice.angle, once.angle);
  });
  near(threes / 400, state('quantum.spectral').p, 0.06);
  assert.equal(state('quantum.spectral', { last: 3, streak: 2, angle: 60 }).row, 0);
});

/* ---------- Statistical physics ---------- */

test('Boltzmann populations sum to one, and heat capacity is the slope of the energy', () => {
  [['two', 1], ['two', 3], ['ladder', 1]].forEach(([kind, g]) => [0.2, 0.9, 3].forEach(T => {
    const q = Q.boltzmann(kind, T, g);
    near(total(range(200).map(q.share)), 1, 1e-9);
    near(total(range(200).map(n => n * q.share(n))), q.mean, 1e-9);
    near((Q.boltzmann(kind, T + 1e-4, g).mean - Q.boltzmann(kind, T - 1e-4, g).mean) / 2e-4, q.heat, 1e-6);
  }));
  near(Q.boltzmann('two', 1 / log(3), 1).share(1), 1 / 4);
  near(Q.boltzmann('ladder', 50).heat, 1, 1e-4);
});

test('hops conserve the balls, and long runs match the count of arrangements', () => {
  const run = Q.hopRun(10, 10, 3);
  run.track.slice(1).forEach((k, i) => { assert.equal(abs(k - run.track[i]), 1); assert.ok(k >= 0 && k <= 10); });
  near(exp(Q.logChoose(10, 5)), 252, 1e-9);
  near(total(range(41).map(k => exp(Q.logChoose(40, k)))), pow(2, 40), 1);
  const visits = total(range(60).map(i => Q.hopRun(10, 10, i + 1).track.slice(100).filter(k => k === 5).length)) / (60 * 501);
  near(visits, 252 / 1024, 0.02);
});

test('occupations meet their limits, and random fillings have the right mean', () => {
  near(Q.occupation.fermi(0), 1 / 2);
  near(Q.occupation.fermi(log(3)), 1 / 4);
  near(Q.occupation.bose(log(2)), 1);
  ['fermi', 'bose'].forEach(kind => near(Q.occupation[kind](9) / Q.occupation.classical(9), 1, 2e-4));
  ['fermi', 'bose', 'classical'].forEach(kind => [0.4, 1.5].forEach(x => {
    const mean = total(range(40000).map(i => Q.occupy(kind, x, (i + 0.5) / 40000))) / 40000;
    near(mean, Q.occupation[kind](x), 2e-3, `${kind} ${x}`);
  }));
});

test('the spin lattice samples the Boltzmann distribution', () => {
  /* All 65536 states of a 4 by 4 lattice give the exact averages. */
  const T = 2.6;
  const h = 0.1;
  let [Z, m1, e1] = [0, 0, 0];
  const spin = new Int8Array(16);
  for (let c = 0; c < 65536; c++) {
    let sum = 0;
    for (let i = 0; i < 16; i++) { spin[i] = c >> i & 1 ? 1 : -1; sum += spin[i]; }
    const E = 16 * Q.isingEnergy(spin, 4, h);
    const w = exp(-E / T);
    Z += w; m1 += w * abs(sum) / 16; e1 += w * E / 16;
  }
  const rounds = 60000;
  const long = Q.ising(4, T, h, 'up', 7, rounds);
  near(total(long.m.slice(200).map(abs)) / (rounds - 199), m1 / Z, 0.012);
  let energy = 0;
  range(4000).forEach(i => { energy += Q.isingEnergy(Q.ising(4, T, h, 'up', 11, 200 + 5 * i).spin, 4, h) / 4000; });
  near(energy, e1 / Z, 0.03);
  /* Hot spins without coupling to speak of answer a field like free spins: m = tanh(h / T) at leading order in 1 / T. */
  near(total(Q.ising(24, 200, 40, 'random', 1, 400).m.slice(50)) / 351, tanh(40 / 200) * (1 + 4 / 200 * (1 - tanh(0.2) ** 2)), 0.01);
  /* The same seed gives the same lattice, whether it is reached in one run or in parts. */
  const whole = Array.from(Q.ising(24, 2.2, 0, 'random', 5, 60).spin);
  Q.ising(24, 2.2, 0, 'random', 5, 20);
  assert.deepEqual(Array.from(Q.ising(24, 2.2, 0, 'random', 5, 60).spin), whole);
  near(Q.ISING_TC, 2.269185, 1e-6);
  near(Q.onsager(1.5), pow(1 - pow(Math.sinh(2 / 1.5), -4), 1 / 8));
});

test('mean-field solutions solve their equation and sit at the extremes of the free energy', () => {
  [[0.6, 0], [0.6, 0.05], [1.3, 0], [0.9, -0.2]].forEach(([t, h]) => Q.fieldRoots(t, h).forEach(r => {
    near(r.m, tanh((r.m + h) / t), 1e-8);
    near((Q.fieldFree(r.m + 1e-5, t, h) - Q.fieldFree(r.m - 1e-5, t, h)) / 2e-5, 0, 1e-6);
    assert.equal(Q.fieldFree(r.m + 1e-3, t, h) > Q.fieldFree(r.m, t, h), r.stable);
  }));
  assert.equal(Q.fieldRoots(0.99, 0).length, 3);
  assert.equal(Q.fieldRoots(1.01, 0).length, 1);
  /* Above the transition the response to a small field is h / (t - 1). */
  near(Q.fieldRoots(1.5, 1e-4)[0].m / 1e-4, 2, 1e-3);
});

test('the Maxwell curve has unit area, known typical speeds, and mean energy 3kT/2', () => {
  const c = 0.8;
  near(Q.simpson(v => Q.speedPdf(v, c), 0, 12, 4000), 1, 1e-9);
  near(Q.simpson(v => v * Q.speedPdf(v, c), 0, 12, 4000), sqrt(8 / PI) * c, 1e-9);
  near(Q.simpson(v => v * v * Q.speedPdf(v, c), 0, 12, 4000), 3 * c * c, 1e-8);
  near(Q.simpson(v => Q.speedPdf(v, c), 0, 1.7, 2000), Q.speedCdf(1.7, c), 1e-9);
  near(state('stat.speeds', { T: 3, M: 5 }).energy, 4.5);
});

test('engines close their cycle, and none passes the Carnot limit', () => {
  range(40).forEach(i => {
    const [hot, cold, ratio] = [2 + 3 * (i % 7) / 6, 1 + 0.9 * (i % 5) / 4, 1.2 + 2.8 * (i % 8) / 7];
    ['carnot', 'stirling'].forEach(kind => {
      const e = Q.engine(kind, hot, cold, ratio);
      if (kind === 'carnot') near(e.efficiency, 1 - cold / hot, 1e-9); else assert.ok(e.efficiency < e.limit);
      const end = e.at(4);
      near(end.energy, 0, 1e-9);
      near(end.workOut, e.work, 1e-9);
      near(end.S - e.at(0).S, 0, 1e-9);
      /* The area inside the loop in the P-V plane is the work. */
      near(total(range(4).map(k => Q.simpson(u => { const d = 1e-6; const [p, q] = [e.leg(k, Math.max(0, u - d)), e.leg(k, Math.min(1, u + d))]; return e.leg(k, u).P * (q.V - p.V) / (Math.min(1, u + d) - Math.max(0, u - d)); }, 0, 1, 400))), e.work, 1e-4);
    });
  });
});

test('disc collisions conserve energy, keep discs apart, and relax the speeds', () => {
  near(total(Q.SPEED_REST), 1, 1e-12);
  ['one', 'two'].forEach(start => {
    const run = Q.gasRun(start, 1);
    const energy = t => total(Q.gasAt(run, t).map(q => q[2] ** 2 + q[3] ** 2)) / Q.GAS.count;
    near(energy(2), energy(0), 1e-9);
    [0, 0.7, 2].forEach(t => {
      const all = Q.gasAt(run, t);
      all.forEach(([x, y], i) => {
        assert.ok(x > 0 && x < Q.GAS.wide && y > 0 && y < Q.GAS.tall);
        all.slice(i + 1).forEach(q => assert.ok(Math.hypot(q[0] - x, q[1] - y) > 2 * Q.GAS.r - 1e-7));
      });
    });
    const excess = t => Q.excessH(Q.speedShares(Q.gasAt(run, t)));
    assert.ok(excess(0) > 1 && excess(2) < 0.25 && excess(2) >= 0);
  });
});

test('velocity paths forget their start and keep the thermal spread', () => {
  const [tau, s2, span] = [2, 4, 20];
  const rows = Q.forgetful(1, 4000, 6, s2, tau, span);
  const at = t => rows.map(row => row[Math.round(t / span * Q.STEPS)]);
  [1, 2, 4].forEach(t => {
    const list = at(t);
    const mean = total(list) / list.length;
    near(mean, 6 * exp(-t / tau), 0.1);
    near(total(list.map(v => (v - mean) ** 2)) / list.length, s2 * (1 - exp(-2 * t / tau)), 0.25);
  });
  near(state('stat.relaxation', { tau: 2, spread: 3 }).D, 18);
  near(state('stat.relaxation', { tau: 2, spread: 3, t: 5 }).part, Q.simpson(t => 9 * exp(-t / 2), 0, 5, 1000), 1e-9);
});

test('Landau minima match the closed form, and the jump sits at 5.5', () => {
  near(Q.minima('field', 3, 0)[1].m, 2, 1e-9);
  near(Q.minima('field', 3, 0)[0].f, -4, 1e-9);
  assert.equal(Q.minima('field', 5, 0).length, 1);
  assert.deepEqual(Array.from(Q.minima('field', 3, 0.5), q => q.lowest), [false, true]);
  const tie = Q.minima('six', 5.5, 0);
  assert.deepEqual(Array.from(tie, q => q.lowest), [true, true, true]);
  near(tie[2].m, sqrt(3), 1e-9);
  near(state('stat.phase-diagram', { kind: 'six', T: 5.55 }).m, 0, 1e-9);
  assert.ok(state('stat.phase-diagram', { kind: 'six', T: 5.45 }).m > 1.7);
});

test('the same seed draws the same picture', () => {
  const again = load();
  ['quantum.double-slit', 'quantum.spin-gates', 'stat.microstates', 'stat.fermi-bose', 'stat.ising', 'stat.gas-relax', 'stat.relaxation'].forEach(id => {
    const picture = ({ MathWidgets: M, MotionKit: K }, seed) => {
      const handle = M.mount(null, id, { width: 340 });
      handle.setState({ seed, n: 200, middle: true, steps: 30, t: 0.5 }, { animate: null });
      K.testClock.advance(1200);
      const paths = [];
      const walk = el => { if (el.attributes && el.attributes.d) paths.push(el.attributes.d); (el.children || []).forEach(walk); };
      walk(handle.el);
      handle.destroy();
      return paths.join('|');
    };
    const first = picture(context, 4);
    assert.ok(first.length > 200, id);
    assert.equal(picture(again, 4), first, id);
    assert.notEqual(picture(again, 5), first, id);
  });
});
