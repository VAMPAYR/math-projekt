const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = [
  'mech.potential-well', 'mech.forces', 'mech.projectile', 'mech.work-area', 'mech.pendulum', 'mech.damped-driven', 'mech.coupled-modes', 'mech.action-paths',
  'mech.kepler', 'mech.effective-potential', 'mech.rotating-frame', 'mech.collision', 'mech.rolling', 'mech.phase-flow', 'mech.brachistochrone', 'mech.scattering',
  'mech.canonical-map'
];
function load() {
  const logged = [];
  const context = { console: Object.assign({}, console, { error: (...a) => logged.push(a.join(' ')), warn: (...a) => logged.push(a.join(' ')) }), Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/mechanics.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { logged });
}
const context = load();
const { MathWidgets, MotionKit, MechMath: M, logged } = context;
const { PI, abs, sin, cos, tan, sqrt, hypot, atan2, exp } = Math;
const TAU = 2 * PI;
const DEG = PI / 180;
const G = M.G;
const near = (a, b, eps = 1e-9, say = '') => assert.ok(abs(a - b) <= eps, `${say} ${a} is not within ${eps} of ${b}`);
const range = n => Array.from({ length: n }, (_, i) => i);
/* Central differences of a function of time that returns a list of numbers. */
const speedOf = (f, t, h = 1e-4) => { const [a, b] = [f(t + h), f(t - h)]; return Array.from(a, (v, i) => (v - b[i]) / (2 * h)); };
const bendOf = (f, t, h = 1e-3) => { const [a, m, b] = [f(t + h), f(t), f(t - h)]; return Array.from(a, (v, i) => (v - 2 * m[i] + b[i]) / (h * h)); };
/* The complete elliptic integral K(k) by the arithmetic-geometric mean. */
const ellipticK = k => { let [a, b] = [1, sqrt(1 - k * k)]; for (let i = 0; i < 40; i++) [a, b] = [(a + b) / 2, sqrt(a * b)]; return PI / (2 * a); };

function state(id, patch = {}) {
  const def = MathWidgets.get(id);
  const s = Object.assign(MathWidgets.defaults(def), patch);
  return Object.assign(s, def.derive ? def.derive(s) : {});
}
const met = (id, name, patch) => MathWidgets.goalMet({ named: name }, state(id, patch), MathWidgets.get(id).goals);

/* One state per goal that a learner can reach with the knobs and controls. */
const REACHED = {
  'mech.potential-well': { cross: { push: 2.5 }, rest: { x: 1 }, reach: { shape: 'spring', x: -1.5 }, escape: { shape: 'pair', x: 1.2, push: 5.2 } },
  'mech.forces': { edge: { angle: 26.5 }, relieve: { angle: 35, pull: 11.5 }, two: { angle: 30.5 } },
  'mech.projectile': { hit: { angle: 33 }, lob: { angle: 57 }, farthest: { angle: 45 } },
  'mech.work-area': { twelve: { f: [3, 3, 3, 3, 3], x: 4 }, even: { f: [3, 0, 0, 0, -3], x: 4 }, stop: { v0: 2, f: [-1, -1, -1, -1, -1], x: 4 } },
  'mech.pendulum': { double: { amp: 60 }, halves: { t: 0.27 }, level: { amp: 60, peg: 0.5 } },
  'mech.damped-driven': { feed: { w: 2 }, half: { w: 2.25 }, balance: { t: 30 } },
  'mech.coupled-modes': { together: { a: 15, b: 15 }, against: { a: 15, b: -15 }, handover: { b: 0, t: 5.5 }, keep: { len: 0.6, k: 1.5, b: 0 } },
  'mech.action-paths': { least: { a: 0, b: 0 }, below: { mode: 'spring', dur: 2.2, a: 0.8, b: 0 }, flat: { mode: 'spring', dur: 1.58 } },
  'mech.kepler': { circle: { vx: 0, vy: 30 }, double: { vx: 0, vy: 34.5 }, escape: { vx: 0, vy: 43 }, fastest: { vx: 0, vy: 25, clock: 0.5 } },
  'mech.effective-potential': { circle: { extra: 0 }, triple: { extra: 0.2 }, leave: { extra: 0.84 } },
  'mech.rotating-frame': { catch: { u: 1.5, v: 1 }, circle: { u: 0, v: 0 }, rest: { u: 0, v: -1.3 } },
  'mech.collision': { stop: { m2: 2, u2: 0, e: 1 }, rebound: { m2: 5, u2: 0, e: 1 }, half: { m2: 2, u2: 0, e: 0 }, all: { m2: 1, u1: 1, u2: -2, e: 0 } },
  'mech.rolling': { grip: { spin: 1 }, top: { spin: 1, clock: 0.33 }, between: { mode: 'race', hub: 0.67 }, slide: { mode: 'race', hub: 0.05 } },
  'mech.phase-flow': { keep: { drag: 0, t: 3.2 }, half: { drag: 0.4, t: 1.74 }, whirl: { cx: 0, cy: 8.25, drag: 0 } },
  'mech.brachistochrone': { beat: { mx: 1.6, my: 1.4 }, near: { mx: 1.2, my: 1.55 }, tie: { mode: 'cycloid' } },
  'mech.scattering': { right: { b: 0.5 }, back: { b: 0 }, ninth: { E: 1 } },
  'mech.canonical-map': { repair: { c: 0.5 }, straight: { map: 'action' }, lucky: { map: 'radius', q: 1, p: 0.2 } }
};
/* Given by the card: no knob or control changes these. */
const GIVEN = { 'mech.forces': ['mass', 'mus', 'muk'], 'mech.projectile': ['target'], 'mech.pendulum': ['mass'] };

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
    def.controls.filter(c => c.type === 'button').forEach(c => assert.ok(c.id, `${id}: ${c.label} has an id`));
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
        assert.ok(p && !(GIVEN[id] || []).includes(key), `${id} ${name}: the learner cannot change ${key}`);
        if (typeof v === 'number') assert.ok((p.min === undefined || v >= p.min) && (p.max === undefined || v <= p.max), `${id} ${name}: ${key} is out of bounds`);
        if (p.options) assert.ok(p.options.includes(v), `${id} ${name}: ${key} is not an option`);
      });
      assert.equal(met(id, name), false, `${id} ${name} is solved at the start`);
      assert.equal(met(id, name, patch), true, `${id} ${name} is not reached`);
    });
  });
});

const mixesOf = def => Object.entries(def.params).filter(([, p]) => p.options).reduce((sets, [key, p]) => sets.flatMap(s => p.options.map(v => Object.assign({}, s, { [key]: v }))), [{}]);
const endsOf = (def, given = []) => Object.entries(def.params).filter(([key, p]) => !p.options && Number.isFinite(p.min) && !given.includes(key)).flatMap(([key, p]) => [p.min, p.max].map(v => ({ [key]: v })));
test('every solution reaches its goal from any mix of options, any extreme setting, and every other solved state', () => {
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    const given = GIVEN[id] || [];
    Object.entries(def.goals).forEach(([name, goal]) => mixesOf(def).concat(Object.values(REACHED[id]), endsOf(def, given)).forEach(start => {
      const patch = typeof goal.solution === 'function' ? goal.solution(state(id, start)) : goal.solution;
      const where = `${id} ${name} from ${JSON.stringify(start)}`;
      Object.entries(patch).forEach(([key, v]) => {
        const p = def.params[key];
        assert.ok(p && !given.includes(key), `${where}: the learner cannot change ${key}`);
        if (typeof v === 'number') assert.ok(Number.isFinite(v) && (p.min === undefined || v >= p.min) && (p.max === undefined || v <= p.max), `${where}: ${key} = ${v}`);
      });
      assert.equal(met(id, name, Object.assign({}, start, patch)), true, `${where} with ${JSON.stringify(patch)}`);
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
    near(press('mech.kepler', width, {}, 'Starting velocity', 'ArrowUp', s => s.vy), 0.5, 1e-6);
    near(press('mech.kepler', width, {}, 'Starting velocity', 'ArrowLeft', s => s.vx), -0.5, 1e-6);
    near(press('mech.rotating-frame', width, {}, 'Launch velocity', 'ArrowUp', s => s.v), 0.1, 1e-6);
    near(press('mech.phase-flow', width, {}, 'Middle of the crowd', 'ArrowUp', s => s.cy), 0.25, 1e-6);
    near(press('mech.phase-flow', width, {}, 'Middle of the crowd', 'ArrowLeft', s => s.cx), -0.1, 1e-6);
    near(press('mech.brachistochrone', width, {}, 'Middle of your ramp', 'ArrowDown', s => s.my), 0.05, 1e-6);
    near(press('mech.canonical-map', width, {}, 'Middle of the patch', 'ArrowLeft', s => s.q), -0.1, 1e-6);
    near(press('mech.rolling', width, {}, 'Velocity of the top of the wheel', 'ArrowRight', s => s.spin), 0.05, 1e-6);
    near(press('mech.scattering', width, {}, 'Impact parameter', 'ArrowUp', s => s.b), 0.05, 1e-6);
    near(press('mech.brachistochrone', width, { mode: 'arc' }, 'Start of the left bead', 'ArrowRight', s => s.left), 0.05, 1e-6);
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
      assert.ok(text.length > 40 && !/undefined|NaN|Infinity|\[object|null/.test(text), `${where}: ${text}`);
      def.readout.filter(r => !r.show || r.show(now)).forEach(r => assert.ok(!/undefined|NaN|Infinity|null|\[object/.test(String(r.value(now))), `${where} ${r.label}: ${r.value(now)}`));
    };
    const start = MathWidgets.defaults(def);
    Object.values(REACHED[id]).forEach(patch => check(Object.assign({}, start, patch)));
    mixesOf(def).forEach(mix => [{}].concat(width === 340 ? endsOf(def) : []).forEach(end => check(Object.assign({}, start, mix, end))));
    handle.destroy();
  }));
  assert.deepEqual(logged, []);
});

test('a ball in a valley keeps its energy, turns where the energy line meets the curve, and swings as a spring does', () => {
  Object.entries({ spring: [-1.5, 0], double: [-1.25, 1.9], pair: [1.8, 1.2] }).forEach(([shape, [x, v]]) => {
    const well = M.WELLS[shape];
    const E = v * v / 2 + well.U(x);
    const run = M.wellRun(shape, x, v);
    run.rows.forEach(([q, w]) => near(w * w / 2 + well.U(q), E, 2e-6, shape));
    const [left, right] = M.turningPoints(well.U, E, x);
    near(well.U(left), E, 1e-8);
    const seen = Array.from(run.rows, r => r[0]);
    near(Math.min(...seen), left, 1e-3);
    if (Number.isFinite(right)) near(Math.max(...seen), right, 1e-3);
    [-1.1, 0.3, 1.4].forEach(q => near(well.F(q), -(well.U(q + 1e-5) - well.U(q - 1e-5)) / 2e-5, 1e-5));
  });
  /* U = 2 x^2 with 1 kg gives x = x0 cos 2t. */
  const run = M.wellRun('spring', -1.5, 0);
  [0.7, 3.1, 9.4].forEach(t => near(M.readAt(run, t)[0], -1.5 * cos(2 * t), 1e-4));
  /* Above the escape energy there is no turning point on the open side. */
  assert.equal(M.turningPoints(M.WELLS.pair.U, 0.5, 1.8)[1], Infinity);
});

test('a block slips when the slope passes the friction angle, and its forces add up', () => {
  const slope = Math.atan(0.5) / DEG;
  const block = angle => M.blockForces({ angle, mass: 2, mus: 0.5, muk: 0.35, pull: 0 });
  assert.equal(block(slope - 0.01).slips, false);
  assert.equal(block(slope + 0.01).slips, true);
  near(block(20).net, 0, 1e-12);
  near(block(40).acc, G * (sin(40 * DEG) - 0.35 * cos(40 * DEG)), 1e-12);
  const f = block(33);
  near(hypot(f.normal, f.along), f.weight, 1e-12);
  /* Mass cancels, and a pull equal to the weight along the slope leaves nothing for friction. */
  near(M.blockForces({ angle: 40, mass: 3, mus: 0.5, muk: 0.35, pull: 0 }).acc, block(40).acc, 1e-12);
  near(M.blockForces({ angle: 40, mass: 2, mus: 0.5, muk: 0.35, pull: 2 * G * sin(40 * DEG) }).friction, 0, 1e-12);
});

test('a thrown ball follows the closed form without air and loses energy with it', () => {
  [[9, 25], [6, 70], [11, 45]].forEach(([v, a]) => {
    const f = M.flight(v, a, false);
    near(f.range, v * v * sin(2 * a * DEG) / G, 2e-3);
    near(f.top, pow2(v * sin(a * DEG)) / (2 * G), 2e-3);
    near(f.time, 2 * v * sin(a * DEG) / G, 2e-3);
    const drag = M.flight(v, a, true);
    assert.ok(drag.range < f.range && drag.top < f.top);
    let last = Infinity;
    drag.rows.forEach(([, y, vx, vy]) => { const E = (vx * vx + vy * vy) / 2 + G * y; assert.ok(E <= last + 1e-12); last = E; });
  });
  near(M.bestAngle(9, false), 45, 0.2);
  assert.ok(M.bestAngle(11, true) < 45);
  /* Two angles hit one target, and without air they add to a right angle. */
  near(M.aim(7.5, 9, false, false) + M.aim(7.5, 9, false, true), 90, 0.05);
  assert.ok(Number.isNaN(M.aim(11, 6, false, false)));
});
function pow2(v) { return v * v; }

test('work equals the area under the force and the gain in kinetic energy', () => {
  const f = [4, -1, 2.5, 0, 3];
  [0.4, 1, 2.7, 4].forEach(x => near(M.workTo(f, x), M.simpson(q => M.forceAt(f, q), 0, x, 4000), 1e-6));
  const run = M.cartRun(f.join(','), 1.5);
  run.rows.forEach(([x, v]) => { if (x < 4) near(v * v, 1.5 * 1.5 + M.workTo(f, x), 2e-3); });
  /* A steady pull of 1 N against 2 J stops the cart after 2 m. */
  near(M.reachOf([-1, -1, -1, -1, -1], 2), 2, 1e-6);
  assert.equal(M.reachOf([1, 1, 1, 1, 1], 0), 4);
});

test('a pendulum keeps its energy, has the exact period, and rises to its first height behind a peg', () => {
  [[20, 0], [80, 0], [50, 0.4]].forEach(([amp, peg]) => {
    const E = 1 - cos(amp * DEG);
    range(80).forEach(i => { const s = M.swingAt(amp, peg, i / 10); near(s.speed * s.speed / (2 * G) + s.height, E, 1e-6, `${amp} ${peg} ${i}`); });
  });
  [10, 45, 90].forEach(amp => {
    /* A quarter of a period from release to the lowest point is K(sin(amp / 2)) sqrt(l / g). */
    const { rows, h } = M.swingRun(amp, 0);
    const i = rows.findIndex(r => r[0] > 0);
    const t = h * (i - rows[i][0] / (rows[i][0] - rows[i - 1][0]));
    near(t, ellipticK(sin(amp * DEG / 2)) / sqrt(G), 1e-5);
    /* At the lowest point the string pulls with 3 - 2 cos(amp) times the weight. */
    near(state('mech.pendulum', { amp }).low, 3 - 2 * cos(amp * DEG), 1e-3);
  });
  assert.ok(ellipticK(sin(45 * DEG)) > 1.18 * PI / 2);
  const rise = Math.max(...M.swingRun(50, 0.4).rows.map(r => (r[0] > 0 ? 0.6 * (1 - cos(r[0])) : 0)));
  near(rise, 1 - cos(50 * DEG), 1e-4);
});

test('the work of the push splits into stored energy and heat, and the steady motion matches the closed form', () => {
  [[1.2, 0.5], [2, 0.4], [3.4, 1.6]].forEach(([w, c]) => {
    const run = M.pushedRun(w, c);
    run.rows.filter((_, i) => i % 200 === 0).forEach(([x, v, work, heat]) => near(work, v * v / 2 + 2 * x * x + heat, 1e-7));
    const { amp, lag } = M.steadyPush(w, c);
    near(M.readAt(run, 29.5)[0], amp * cos(w * 29.5 - lag), 5e-3 + 2 * exp(-c * 14.7));
    /* Over a cycle the damper burns c v^2 on average, which is what the push delivers. */
    near(M.meanPower(w, c), c * pow2(amp * w) / 2, 1e-12);
  });
  near(M.meanPower(2, 0.5), 1, 1e-12);
  /* Half of the greatest power is delivered at two frequencies that lie c apart. */
  const c = 0.5;
  const upper = (c + sqrt(c * c + 16)) / 2;
  near(M.meanPower(upper, c), 0.5, 1e-12);
  near(M.meanPower(upper - c, c), 0.5, 1e-12);
});

test('coupled pendulums follow their equations, keep their energy, and trade it only when they match', () => {
  const [len, k] = [0.8, 2.5];
  const f = (t, [x1, x2, v1, v2]) => [v1, v2, -G * x1 - k * (x1 - x2), -G / len * x2 - k * (x2 - x1)];
  let y = [0.2, -0.05, 0, 0];
  const first = M.pairAt(0.2, -0.05, len, k, 0);
  for (let i = 0; i < 4000; i++) y = M.rk4(f, 0, y, 0.0025);
  const s = M.pairAt(0.2, -0.05, len, k, 10);
  [s.x1, s.x2, s.v1, s.v2].forEach((v, i) => near(v, y[i], 1e-8));
  range(40).forEach(i => { const q = M.pairAt(0.2, -0.05, len, k, 0.6 * i); near(q.e1 + q.e2 + q.es, first.e1 + first.e2 + first.es, 1e-12); });
  const same = M.pairModes(1, 2);
  near(same.slow, sqrt(G), 1e-12);
  near(same.fast, sqrt(G + 4), 1e-12);
  assert.ok(M.pairPeaks(0.2, 0, 1, 2).most > 0.95);
  assert.ok(M.pairPeaks(0.2, 0, 0.6, 1).most < 0.3);
});

test('the graphs under a path stay below the titles of their panes', () => {
  /* The highest point of every clipped path in the two lower panes, measured from the top of its pane. */
  const gaps = start => {
    const handle = MathWidgets.mount(null, 'mech.action-paths', { width: 340 });
    handle.setState(start, { animate: null });
    MotionKit.testClock.advance(2500);
    const found = [];
    const panes = {};
    const walk = el => {
      if (el.attributes.id && el.children.length === 1 && el.children[0].attributes.rx) panes[`url(#${el.attributes.id})`] = Number(el.children[0].attributes.y);
      if (el.attributes['clip-path'] && el.attributes.d) found.push([panes[el.attributes['clip-path']], Math.min(...el.attributes.d.match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2))]);
      el.children.forEach(walk);
    };
    walk(handle.el);
    handle.destroy();
    const low = Math.max(...found.map(q => q[0]));
    return found.filter(q => q[0] === low).map(q => q[1] - q[0]);
  };
  const starts = [{}, { a: 1.2, b: 0.8 }, { a: -1.2, b: -0.8 }, { a: 1.2, b: -0.8 }, { mode: 'spring', dur: 0.6, a: 1.2, b: 0.8 }, { mode: 'spring', dur: 2.4, a: -1.2, b: 0.8 }];
  starts.forEach(start => {
    const list = gaps(start);
    assert.ok(list.length >= 3, 'both panes are drawn');
    list.forEach(gap => assert.ok(gap >= 28, `${JSON.stringify(start)}: a graph comes within ${gap} pixels of the top`));
  });
});

test('with `ahead` off, a figure shows only what has already happened', () => {
  /* The width of every clipped path of a mounted figure, in drawing order. */
  const widths = (id, start) => {
    const handle = MathWidgets.mount(null, id, { width: 340 });
    handle.setState(start, { animate: null });
    MotionKit.testClock.advance(1200);
    const found = [];
    const walk = el => {
      if (el.attributes['clip-path'] && el.attributes.d) {
        const xs = el.attributes.d.match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2 === 0);
        found.push(Math.max(...xs) - Math.min(...xs));
      }
      el.children.forEach(walk);
    };
    walk(handle.el);
    handle.destroy();
    return found;
  };
  /* The energy bands come first: a narrow column at the start, half of the plot at half time. */
  const bands = patch => widths('mech.coupled-modes', Object.assign({ a: 20, b: 0 }, patch)).slice(0, 3);
  const whole = bands({})[0];
  bands({}).forEach(w => near(w, whole, 1e-6));
  bands({ ahead: false }).forEach(w => assert.ok(w > 4 && w < 10, `${w} pixels at the start`));
  bands({ ahead: false, t: 12 }).forEach(w => near(w, whole / 2 + 7, 1));

  const hit = patch => Object.assign({ m2: 1, u2: 0, e: 0 }, patch);
  const def = MathWidgets.get('mech.collision');
  const read = patch => def.readout.map(r => r.value(state('mech.collision', hit(patch)))).join(' ');
  assert.equal(read({ ahead: false }), '? ? ?');
  assert.equal(read({ ahead: false, t: 3.5 }), read({}));
  assert.doesNotMatch(def.describe(state('mech.collision', hit({ ahead: false }))), /leave at|become heat/);
  /* The second energy bar appears after the hit. */
  assert.equal(widths('mech.collision', hit({})).length - widths('mech.collision', hit({ ahead: false })).length, 3);
  assert.equal(widths('mech.collision', hit({ ahead: false, t: 4 })).length, widths('mech.collision', hit({})).length);
});

test('the action is flat on the true path and follows the closed form for bent paths', () => {
  [['throw', 1.2], ['spring', 1], ['spring', 2.2]].forEach(([mode, T]) => {
    const real = M.action(mode, 0, 0, T);
    const [A, B] = M.bowl(mode, T);
    [[0.3, 0], [0, -0.4], [0.7, 0.25]].forEach(([a, b]) => near(M.action(mode, a, b, T) - real, A * a * a + B * b * b, 1e-6));
    near((M.action(mode, 1e-3, 0, T) - M.action(mode, -1e-3, 0, T)) / 2e-3, 0, 1e-6);
  });
  /* A thrown ball has the least action. On a spring that ends after half a swing, bending lowers it. */
  assert.ok(M.bowl('throw', 1.2)[0] > 0);
  near(M.bowl('spring', PI / 2)[0], 0, 1e-12);
  assert.ok(M.bowl('spring', 2.2)[0] < 0 && M.bowl('spring', 2.2)[1] > 0);
});

test('orbits keep energy and angular momentum, sweep equal areas, and obey the period law', () => {
  [[0, 25], [6, 32], [-20, 14], [0, 43], [10, 46]].forEach(([vx, vy]) => {
    const o = M.orbit(vx, vy);
    range(25).forEach(i => {
      const p = o.at(o.when(o.span * i / 24));
      near((p.vx * p.vx + p.vy * p.vy) / 2 - M.SUN / p.r, o.energy, 1e-6 * M.SUN);
      near(p.x * p.vy - p.y * p.vx, vy, 1e-6 * vy);
      assert.ok(p.r > o.near - 1e-7 && p.r < o.far + 1e-7);
    });
    const parts = range(12).map(i => {
      const [a, b] = [o.when(o.span * i / 12), o.when(o.span * (i + 1) / 12)];
      let sum = 0;
      let last = o.at(a);
      for (let j = 1; j <= 3000; j++) { const p = o.at(a + (b - a) * j / 3000); if (p.t >= last.t) sum += (last.x * p.y - last.y * p.x) / 2; last = p; }
      return sum;
    });
    if (!o.bound) parts.forEach(v => near(v, parts[0], 1e-4 * parts[0]));
    else parts.slice(0, 11).forEach(v => near(v, parts[0], 1e-4 * parts[0]));
  });
  near(M.orbit(0, sqrt(M.SUN)).period, 1, 1e-5);
  near(sqrt(M.SUN), 29.78, 0.02);
  const o = M.orbit(6, 32);
  near(pow2(o.period), Math.pow((o.near + o.far) / 2, 3), 1e-6);
  const back = o.at(o.when(o.period * (1 - 1e-9)));
  near(back.x, 1, 1e-6);
  near(back.y, 0, 1e-6);
  assert.equal(M.orbit(0, 42.2).bound, false);
  assert.equal(M.orbit(0, 42).bound, true);
});

test('the distance from the center moves like a ball in the effective potential', () => {
  [['planet', 1, 0.3], ['planet', 1.2, 0.7], ['planet', 0.9, 0.9], ['string', 1, 0.4], ['string', 0.8, 1]].forEach(([kind, k, extra]) => {
    const c = M.CENTERS[kind];
    const { E, near: lo, far: hi } = M.between(kind, k, extra);
    M.radialRun(kind, k, extra).rows.forEach(([r, v], i) => {
      if (i % 40) return;
      near(c.inertia * v * v / 2 + M.effective(kind, r, k), E, 1e-4 * abs(E) + 1e-5, `${kind} ${k} ${extra}`);
      assert.ok(r > lo - 1e-6 && r < hi + 1e-6);
    });
    const home = c.home(k);
    near((M.effective(kind, home + 1e-5, k) - M.effective(kind, home - 1e-5, k)) / 2e-5, 0, 1e-4 * abs(E));
  });
  /* The planet closes its orbit after one turn. The puck on a string does not. */
  const turnsPerRound = (kind, extra) => {
    const { rows } = M.radialRun(kind, 1, extra);
    let i = 5;
    while (!(rows[i][1] < 0 && rows[i + 1][1] >= 0)) i++;
    return rows[i][2] / TAU;
  };
  near(turnsPerRound('planet', 0.3), 1, 5e-3);
  /* Small swings of the puck: angle per round = 2 pi sqrt((m + M) / (3 m)), here 0.816 turns. */
  near(turnsPerRound('string', 0.002), sqrt(2 / 3), 5e-3);
});

test('the Coriolis and centrifugal terms explain the whole curve on the turntable', () => {
  [[0.8, 1.6, 0], [-1.3, 0.4, 2], [1.5, 0, 0]].forEach(([w, u, v]) => [0.3, 0.9].forEach(t => {
    const at = q => M.riding(w, u, v, q).place;
    const now = M.riding(w, u, v, t);
    const velocity = speedOf(at, t);
    const bend = bendOf(at, t);
    [0, 1].forEach(i => { near(now.speed[i], velocity[i], 1e-6); near(now.coriolis[i] + now.outward[i], bend[i], 1e-5); });
  }));
  /* A puck at rest on the floor circles for the rider, and the two terms add to the pull a circle needs. */
  const s = state('mech.rotating-frame', { u: 0, v: 0, clock: 0.5 });
  near(hypot(...s.place), 1.6, 1e-12);
  near(s.cor, 2 * s.cen, 1e-12);
  const [u, v] = M.leadThrow(0.8, 1.8);
  near(hypot(u, v), 1.8, 1e-6);
  assert.ok(M.nearCatch(0.8, u, v) < 0.02);
});

test('collisions keep momentum, and the loss is the center-of-mass energy times 1 - e^2', () => {
  [[2, 1, 2, -0.5, 0.6], [2, 5, 1.5, 0, 1], [2, 3, 3, -2, 0]].forEach(([m1, m2, u1, u2, e]) => {
    const { V, v1, v2 } = M.collide(m1, m2, u1, u2, e);
    near(m1 * v1 + m2 * v2, m1 * u1 + m2 * u2, 1e-12);
    near(v2 - v1, e * (u1 - u2), 1e-12);
    near(V, (m1 * v1 + m2 * v2) / (m1 + m2), 1e-12);
    const K = (a, b) => (m1 * a * a + m2 * b * b) / 2;
    near(K(u1, u2) - K(v1, v2), (1 - e * e) * m1 * m2 / (m1 + m2) * pow2(u1 - u2) / 2, 1e-12);
  });
  const swap = M.collide(2, 2, 1.7, 0, 1);
  near(swap.v1, 0, 1e-12);
  near(swap.v2, 1.7, 1e-12);
});

test('a gripping wheel rests at its contact point, and mass near the axle wins the race', () => {
  const R = M.WHEEL;
  range(5).forEach(k => {
    const p = M.rimMark(1, TAU * R * k);
    near(hypot(p.vx, p.vy), 0, 1e-9);
    near(p.y, 0, 1e-12);
  });
  near(M.rimMark(1, PI * R).vx, 2, 1e-12);
  [0.6, 1, 1.7].forEach(spin => { const q = M.rimMark(spin, 0.7); const [vx, vy] = speedOf(t => { const p = M.rimMark(spin, t); return [p.x, p.y]; }, 0.7); near(q.vx, vx, 1e-6); near(q.vy, vy, 1e-6); });
  /* One arch of a cycloid is 8 R long. */
  near(M.simpson(x => { const p = M.rimMark(1, x); return hypot(p.vx, p.vy); }, 0, TAU * R, 2000), 8 * R, 1e-6);
  const times = ['block', 'ball', 'disk', 'ring'].map(k => M.rampTime(M.ROLLERS[k].beta));
  range(3).forEach(i => assert.ok(times[i] < times[i + 1]));
  near(times[3] / times[0], sqrt(2), 1e-12);
  /* Forward motion, spinning, and height always add to the first height. */
  [0, 0.4, 0.8, 1].forEach(clock => { const s = state('mech.rolling', { mode: 'race', clock }); near(s.forward + s.turning + s.left, G * 3 * sin(15 * DEG), 1e-9); });
  const s = state('mech.rolling', { mode: 'race', clock: 0.5 });
  near(s.forward, pow2(M.rampAcc(s.beta) * s.time) / 2, 1e-9);
});

test('a patch of pendulum states keeps its area, and drag shrinks it as exp(-drag t)', () => {
  const start = PI * M.FLOW.wide * M.FLOW.high;
  [[1.2, 0], [0, 5.5], [2.6, 0], [-1, 6], [0, 8.5], [2.6, -8.5]].forEach(([x, y]) => [0, 0.3].forEach(drag => {
    const outline = M.flowRun(x, y, drag);
    [0, 1, 2.51, 4].forEach(t => near(abs(M.shoelace(outline(t))) / start, exp(-drag * t), 5e-3, `${x} ${y} ${drag} ${t}`));
  }));
  /* Without drag every pendulum keeps its energy. */
  const energy = ([a, w]) => w * w / 2 - G * cos(a);
  const [before, after] = [M.crowdAt(1.2, 0, 0, 0), M.crowdAt(1.2, 0, 0, 3.7)];
  before.forEach((p, i) => near(energy(after[i]), energy(p), 1e-5));
  assert.ok(M.leastLift(0, 8.25) > 0 && M.leastLift(0, 6.3) < 0);
});

test('the cycloid is the fastest ramp and the only bowl that ignores the starting height', () => {
  near(M.straightTime, sqrt(2 * hypot(4, 2) / (G * 2 / hypot(4, 2))), 1e-12);
  near(M.rampRun(2, 1).time, M.straightTime, 1e-6);
  let best = Infinity;
  for (let x = 1; x <= 3.001; x += 0.1) for (let y = 0.6; y <= 2.401; y += 0.1) best = Math.min(best, M.rampRun(x, y).time);
  assert.ok(best > M.cycloidTime && best < 1.01 * M.cycloidTime);
  /* The beads on the cycloid and on the learner's ramp move at the speed their depth allows. */
  [t => M.cycloidAt(t), t => M.rampAt(1.4, 1.5, t)].forEach(f => [0.4, 0.8].forEach(t => near(hypot(...speedOf(f, t, 1e-3)), sqrt(2 * G * f(t)[1]), 0.02)));
  const end = M.cycloidAt(M.cycloidTime);
  near(end[0], 4, 1e-9);
  near(end[1], 2, 1e-9);
  near(M.bowlTime('cycloid', -1.8), M.bowlTime('cycloid', 0.3), 1e-12);
  [0.4, 1.2, 1.9].forEach(x => near(M.bowlTime('arc', x), ellipticK(sin(Math.asin(x / 2) / 2)) * sqrt(2 / G), 1e-5));
  ['arc', 'cycloid'].forEach(kind => {
    near(M.beadAt(kind, -1.5, 0), -1.5, 1e-6);
    near(M.beadAt(kind, -1.5, M.bowlTime(kind, -1.5) - 1e-5), 0, 1e-3);
    const place = t => { const x = M.beadAt(kind, -1.5, t); return [x, M.BOWLS[kind](x)]; };
    near(hypot(...speedOf(place, 0.5, 1e-3)), sqrt(2 * G * (place(0)[1] - place(0.5)[1])), 5e-3);
  });
});

test('scattering paths follow the force, keep energy and angular momentum, and leave at the predicted angle', () => {
  [[1, 1], [2, 0.4], [3.5, 2.2], [1, -1.4]].forEach(([E, b]) => {
    const at = t => { const p = M.passAt(E, b, t); return [p.x, p.y]; };
    [-1.3, 0.2, 0.9].forEach(t => {
      const p = M.passAt(E, b, t);
      near(hypot(p.x, p.y), p.r, 1e-9);
      near((p.vx * p.vx + p.vy * p.vy) / 2 + p.U, E, 1e-9);
      near(p.x * p.vy - p.y * p.vx, -b * sqrt(2 * E), 1e-9);
      const [vx, vy] = speedOf(at, t);
      near(p.vx, vx, 1e-5);
      near(p.vy, vy, 1e-5);
      const [ax, ay] = bendOf(at, t);
      near(ax, M.PUSH * p.x / Math.pow(p.r, 3), 1e-3);
      near(ay, M.PUSH * p.y / Math.pow(p.r, 3), 1e-3);
    });
    const [first, last] = [M.passAt(E, b, -4e4), M.passAt(E, b, 4e4)];
    near(first.y, b, 1e-2);
    near(atan2(first.vy, first.vx), 0, 1e-4);
    near(abs(atan2(last.vy, last.vx)), M.turnedBy(E, b), 1e-3);
  });
  near(M.turnedBy(1, 1), PI / 2, 1e-12);
  /* Aims that turn by more than 90 degrees fill a disk with the radius k / (2E). */
  const s = state('mech.scattering', { E: 1 });
  near(s.half, 1, 1e-12);
  near(s.share, 1 / 9, 1e-12);
  near(state('mech.scattering', { E: 2, b: 0 }).near, M.PUSH / 2, 1e-12);
});

test('canonical maps keep every small area, and the others change it by their bracket', () => {
  Object.keys(M.SWAPS).forEach(map => [[1.1, 0.7], [-0.8, 0.9], [0.2, -1.3]].forEach(([q, p]) => {
    const to = (a, b) => M.SWAPS[map].to(a, b, 0.7);
    const h = 1e-5;
    const [dq, dp] = [speedOf(v => to(v, p), q, h), speedOf(v => to(q, v), p, h)];
    near(dq[0] * dp[1] - dq[1] * dp[0], M.SWAPS[map].bracket(q, p, 0.7), 1e-6, map);
  }));
  const share = (map, c, q, p, t = 0) => { const k = M.swap(map, c, q, p, t); return k.areaTo / k.area; };
  near(share('stretch', 0.5, 1, 0.7), 1, 1e-9);
  near(share('stretch', 1.5, 1, 0.7), 3, 1e-9);
  near(share('bend', 1, 1.1, 0.7), 1, 1e-3);
  [0, 1.7, 3, 5].forEach(t => near(share('action', 1, 1.1, 0.7, t), 1, 1e-3));
  assert.ok(share('radius', 1, 0.7, 0) > 1.4 && share('radius', 1, 1.3, 1) < 0.7);
  /* In action and angle the oscillator moves at a steady rate along a level line. */
  const [a, b] = [M.swap('action', 1, 1.1, 0.7, 0.2).center, M.swap('action', 1, 1.1, 0.7, 0.9).center];
  near(b[1], a[1], 1e-12);
  near(b[0] - a[0], 0.7, 1e-12);
});
