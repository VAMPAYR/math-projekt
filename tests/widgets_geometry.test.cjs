const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = [
  'triangle-angles', 'parallel-transversal', 'crossing-angles', 'shear-area', 'similar-triangles', 'circle-unroll', 'circle-slices', 'polygon-angles', 'inscribed-angle',
  'distance-circle', 'rigid-motions', 'congruence-build', 'scale-solid', 'quadrilateral-family', 'altitude-similar', 'dilation', 'symmetry', 'triangle-centers',
  'sector', 'midpoint'
].map(name => `geometry.${name}`);
function load() {
  const logged = [];
  const context = { console: Object.assign({}, console, { error: (...a) => logged.push(a.join(' ')), warn: (...a) => logged.push(a.join(' ')) }), Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/geometry.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { logged });
}
const { MathWidgets, MotionKit, logged } = load();
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);
const full = name => (name.startsWith('geometry.') ? name : `geometry.${name}`);
const definition = name => MathWidgets.get(full(name));
/* Parameters plus derived values, as a mounted widget computes them. */
function state(name, patch = {}) {
  const def = definition(name);
  const s = Object.assign(MathWidgets.defaults(def), patch);
  return Object.assign(s, def.derive(s));
}
const RAD = Math.PI / 180;
const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const settle = () => MotionKit.testClock.advance(64);
/* A mounted widget, so that corrections made in response to a change also run. Reduced motion applies every change at once. */
function mounted(name, params, use) {
  MotionKit.setReduced(true);
  const handle = MathWidgets.mount(null, full(name), { width: 700, params });
  settle();
  try { return use(handle); } finally { handle.destroy(); MotionKit.setReduced(false); }
}
const press = (handle, label) => {
  const c = definition(handle.id).controls.find(control => control.label === label);
  if (c.action) c.action(handle, handle.getState());
  else handle.setState(typeof c.set === 'function' ? c.set(handle.getState()) : c.set);
  settle();
};
const corners = s => ['a', 'b', 'c', 'd'].filter(k => `${k}x` in s).map(k => [s[`${k}x`], s[`${k}y`]]);

test('every listed widget registers with valid parameters', () => {
  assert.deepEqual(Array.from(MathWidgets.errors), []);
  assert.deepEqual(Array.from(MathWidgets.list(), d => d.id).sort(), IDS.slice().sort());
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    Object.entries(def.params).forEach(([key, p]) => {
      assert.notEqual(p.default, undefined, `${id} ${key}`);
      assert.ok(p.label, `${id} ${key} has a label`);
      if (p.options) assert.ok(p.options.includes(p.default), `${id} ${key} starts at one of its options`);
      if (typeof p.default === 'number') assert.ok((p.min === undefined || p.default >= p.min) && (p.max === undefined || p.default <= p.max), `${id} ${key} starts inside its bounds`);
    });
    const goals = Object.keys(def.goals);
    assert.ok(goals.length >= 2 && goals.length <= 5, `${id} has ${goals.length} goals`);
    Object.entries(def.goals).forEach(([name, goal]) => assert.ok(goal.prompt, `${id} ${name} has a prompt`));
  });
});

/* One state per goal that a learner can reach with the knobs and controls. */
const REACHED = {
  'triangle-angles': { straight: { tear: 1 }, exterior: { mode: 'exterior', tear: 1 }, right: { cx: -3.4, cy: 2.6 }, equilateral: { ax: -2, bx: 2, cx: 0, cy: 2.6 } },
  'parallel-transversal': { carried: { slide: 1 }, broken: { tilt: 12 }, square: { theta: 90 }, supplementary: { pair: 'cointerior', tilt: 10 } },
  'crossing-angles': { beside: { mark: 'beside' }, square: { theta: 90 }, triple: { mark: 'beside', theta: 45 } },
  'shear-area': { lean: { shift: 3 }, rectangle: { shift: 1, proof: 1 }, doubled: { shape: 'triangle', proof: 1 }, 'area-five': { shape: 'triangle', base: 2.5, height: 4 } },
  'similar-triangles': { nine: { k: 3 }, 'double-area': { k: 1.41 }, 'equal-shadow': { scene: 'shadows', sun: 45 } },
  'circle-unroll': { turn: { roll: 1 }, three: { roll: 0.955 }, size: { d: 7 } },
  'circle-slices': { row: { open: 1 }, close: { n: 20 } },
  'polygon-angles': { cut: { fan: 1 }, 'sum-720': { n: 6 }, 'one-turn': { mode: 'turns', shrink: 1 }, 'right-corner': { n: 4 } },
  'inscribed-angle': { thales: { a: 180, b: 360 }, sixty: { a: 205, b: 325 }, 'short-arc': { p: 270 } },
  'distance-circle': { five: { x: 2, y: 3 }, equation: { h: 1, k: -2, r: 3 }, 'on-circle': { x: 3, y: -1 } },
  'rigid-motions': { matched: { x: 2, y: 1, turn: 60, flip: 1 }, 'quarter-turn': { mode: 'mirrors', phi: 45, pass: 2 }, slide: { mode: 'mirrors', parallel: true, pass: 2 } },
  'congruence-build': { sss: { u: 41, v: 56 }, sas: { given: 'SAS', u: 50 }, asa: { given: 'ASA', u: 48, v: 62 }, ssa: { given: 'SSA', found: 3 } },
  'scale-solid': { 'volume-27': { k: 3 }, 'surface-16': { k: 4 }, layers: { count: 'volume' } },
  'quadrilateral-family': {
    'equal-diagonals': { bx: 2.5, dx: -2.5 }, 'crossed-square': { bx: 1, by: -2, dx: -1, dy: 2 },
    'rhombus-square': { kind: 'rhombus', ax: -2, ay: -2, bx: 2, by: -2, cx: 2, cy: 2, dx: -2, dy: 2 }, 'kite-rhombus': { kind: 'kite', ax: -2, ay: 0, bx: 0, by: -1, cx: 2, cy: 0, dx: 0, dy: 1 }
  },
  'altitude-similar': { nested: { fold: 1 }, 'height-four': { p: 2 }, twins: { p: 5 } },
  dilation: { double: { k: 2 }, 'half-turn': { k: -1 }, target: { target: true, k: 0.5, ox: 3.5, oy: 3 } },
  symmetry: { all: { seen: 255 }, 'turn-flip': { turn: -90, side: -1 }, mismatch: { motif: 'pinwheel', side: -1 } },
  'triangle-centers': { 'on-edge': { center: 'circumcenter', cx: -3.3 }, outside: { center: 'orthocenter', cx: -4, cy: 1 }, together: { ax: -2.8, bx: 2.8, cx: 0, cy: 3.2 } },
  sector: { quarter: { theta: 90 }, 'one-radian': { theta: 57 }, 'equal-numbers': { r: 2 } },
  midpoint: { 'middle-origin': { t: 0.5, bx: 3, by: 1 }, 'two-to-one': { t: 2 / 3 }, five: { bx: 1, by: 2 } }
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
    const name = id.split('.')[1];
    const def = MathWidgets.get(id);
    assert.deepEqual(Object.keys(REACHED[name]).sort(), Object.keys(def.goals).sort(), id);
    Object.entries(REACHED[name]).forEach(([goal, patch]) => {
      Object.entries(patch).forEach(([key, v]) => {
        const p = def.params[key];
        assert.ok(p, `${id} has no param ${key}`);
        if (typeof v === 'number') assert.ok((p.min === undefined || v >= p.min) && (p.max === undefined || v <= p.max), `${id} ${goal}: ${key} is out of bounds`);
        if (p.options) assert.ok(p.options.includes(v), `${id} ${goal}: ${key} is not an option`);
      });
      assert.equal(MathWidgets.goalMet({ named: goal }, state(id), def.goals), false, `${id} ${goal} is solved at the start`);
      assert.equal(MathWidgets.goalMet({ named: goal }, state(id, patch), def.goals), true, `${id} ${goal} is not reached`);
    });
  });
});

test('every widget mounts without a page, describes each state, and survives extreme parameters', () => {
  IDS.forEach(id => [340, 700].forEach(width => {
    const def = MathWidgets.get(id);
    const handle = MathWidgets.mount(null, id, { width });
    assert.ok(!handle.missing, `${id}: ${handle.reason}`);
    const start = MathWidgets.defaults(def);
    const check = patch => {
      handle.setState(Object.assign({}, start, patch), { animate: null });
      MotionKit.testClock.advance(40);
      const s = handle.getState();
      const text = def.describe(s);
      assert.ok(text.length > 40 && !/undefined|NaN|\[object|null/.test(text), `${id}: ${text}`);
      (def.readout || []).filter(r => !r.show || r.show(s)).forEach(r => assert.ok(!/NaN|Infinity|null|undefined|\[object/.test(String(r.value(s))), `${id} ${r.label}`));
    };
    Object.values(REACHED[id.split('.')[1]]).forEach(check);
    Object.entries(def.params).forEach(([key, p]) => {
      /* Corners of a figure stay off one line because the knobs keep them apart. */
      if (/^[abcd][xy]$/.test(key)) return;
      (p.options || [p.min, p.max].filter(Number.isFinite)).forEach(v => check({ [key]: v }));
    });
    handle.destroy();
  }));
  assert.deepEqual(logged, []);
});

test('angle, arc, and area of a sector are one fraction of the whole', () => {
  [[90, 2], [57, 3], [240, 3.5], [360, 1.2]].forEach(([theta, r]) => {
    const s = state('sector', { theta, r });
    near(s.arc / (2 * Math.PI * r), theta / 360);
    near(s.sector / (Math.PI * r * r), theta / 360);
    near(s.sector, s.arc * r / 2);
  });
  near(state('sector', { theta: 90, r: 2 }).arc, Math.PI);
  near(state('sector', { theta: 60, r: 3 }).sector, 1.5 * Math.PI);
  /* An arc as long as the radius spans 57.3 degrees at every size. */
  [1, 2.7, 4].forEach(r => near(state('sector', { theta: 180 / Math.PI, r }).arc, r));
});

test('a point that divides a segment divides both legs of the step triangle in the same ratio', () => {
  [[-3, -1, 3, 2, 0.25], [4, 3, -2, -1, 2 / 3], [-1, 2, 5, 2, 5 / 12]].forEach(([ax, ay, bx, by, t]) => {
    const s = state('midpoint', { ax, ay, bx, by, t });
    const [A, B, M] = [[ax, ay], [bx, by], [s.mx, s.my]];
    near(dist(A, M), t * dist(A, B));
    near(dist(A, M) + dist(M, B), s.distance);
    near(s.mx - ax, t * (bx - ax));
    near(s.my - ay, t * (by - ay));
  });
  const half = state('midpoint', { t: 0.5 });
  near(half.mx, 0);
  near(half.my, 0.5);
  near(state('midpoint', { ax: -1, ay: -2, bx: 2, by: 2 }).distance, 5);
  const ratio = t => definition('midpoint').readout.find(r => r.label === 'AM : MB').value(state('midpoint', { t }));
  assert.deepEqual([0.25, 1 / 3, 0.5, 0.4, 2 / 3].map(ratio), ['$1 : 3$', '$1 : 2$', '$1 : 1$', '$2 : 3$', '$2 : 1$']);
});

test('angles of a triangle and of polygons add up', () => {
  [{}, { cx: -3, cy: 1 }, { bx: 4, by: 2, cy: 3.6 }].forEach(patch => {
    const s = state('triangle-angles', patch);
    near(s.alpha + s.beta + s.gamma, 180, 1e-6);
    /* The outside angle is measured at one corner and equals the two far ones together. */
    assert.ok([s.alpha + s.beta, s.beta + s.gamma, s.alpha + s.gamma].some(v => Math.abs(v - s.exterior) < 1e-6));
  });
  for (let n = 3; n <= 12; n++) {
    const s = state('polygon-angles', { n });
    assert.equal(s.triangles, n - 2);
    near(s.sum, (n - 2) * 180, 1e-6);
    near(s.top, 180 - 360 / n, 1e-6);
  }
});

test('angle pairs agree exactly when the lines are parallel', () => {
  ['corresponding', 'alternate', 'vertical'].forEach(pair => near(state('parallel-transversal', { pair, theta: 71 }).difference, 0, 1e-9));
  near(state('parallel-transversal', { pair: 'cointerior', theta: 71 }).total, 180, 1e-9);
  near(state('parallel-transversal', { tilt: 7 }).difference, 7, 1e-9);
  /* Vertical angles share one crossing, so tilting the other line leaves them equal. */
  near(state('parallel-transversal', { pair: 'vertical', tilt: 7 }).difference, 0, 1e-9);
});

test('a crossing marks the opposite angle or both neighbors, and hides the size while it asks', () => {
  near(state('crossing-angles', { theta: 37 }).blue, 37);
  near(state('crossing-angles', { theta: 37, mark: 'beside' }).blue, 143);
  near(state('crossing-angles', { theta: 37, mark: 'beside' }).total, 180);
  const def = MathWidgets.get('geometry.crossing-angles');
  assert.match(def.describe(state('crossing-angles', { theta: 37, mark: 'beside' })), /143/);
  const asked = state('crossing-angles', { theta: 37, mark: 'beside', ask: true });
  assert.doesNotMatch(def.describe(asked), /143/);
  assert.equal(def.readout.filter(row => !row.show || row.show(asked)).map(row => row.label).join(), 'Yellow');
});

test('both lower angles between parallel lines are marked, and their sizes stay hidden while it asks', () => {
  const def = definition('parallel-transversal');
  const both = { theta: 72, pair: 'alternate', inside: true };
  near(state('parallel-transversal', both).second, 72);
  near(state('parallel-transversal', both).beside, 108);
  near(state('parallel-transversal', { ...both, tilt: 10 }).beside, 118);
  assert.match(def.describe(state('parallel-transversal', both)), /72 and 108 degrees/);
  const asked = state('parallel-transversal', { ...both, ask: true });
  assert.doesNotMatch(def.describe(asked), /108/);
  assert.equal(def.describe(asked).match(/72/g).length, 1, 'only the yellow angle is given');
  assert.equal(def.readout.filter(row => !row.show || row.show(asked)).map(row => row.label).join(), 'Yellow');
});

test('a triangle can carry a line for a proof and hide the size of its angles', () => {
  const def = definition('triangle-angles');
  assert.match(def.describe(state('triangle-angles')), /angles of \d+, \d+, and \d+ degrees/);
  assert.doesNotMatch(def.describe(state('triangle-angles', { values: false })), /\d/);
  assert.match(def.describe(state('triangle-angles', { cut: 'parallel' })), /parallel to side AB/);
  assert.match(def.describe(state('triangle-angles', { cut: 'bisector' })), /halves the angle at C/);
  assert.match(def.describe(state('triangle-angles', { cut: 'height' })), /at a right angle/);
  assert.match(definition('inscribed-angle').describe(state('inscribed-angle', { chord: true, center: true })), /chord AB is drawn.*named O/);
  assert.match(definition('quadrilateral-family').describe(state('quadrilateral-family', { middle: true })), /cross at M/);
});

test('shearing keeps the area and changes the perimeter', () => {
  const [upright, leaning] = [state('shear-area'), state('shear-area', { shift: 4 })];
  near(upright.area, 12);
  near(leaning.area, 12);
  near(upright.perimeter, 14);
  near(leaning.perimeter, 18);
  near(state('shear-area', { shape: 'triangle' }).area, 6);
});

test('similar figures scale areas by the square and shadows by the height', () => {
  near(state('similar-triangles', { k: 2.5 }).areaFactor, 6.25);
  const s = state('similar-triangles', { scene: 'shadows', sun: 40, person: 1.7, tree: 3.4 });
  near(s.treeShadow / s.shadow, 2, 1e-9);
  near(s.shadow, 1.7 / Math.tan(40 * RAD), 1e-9);
  near(state('dilation', { k: -1.5 }).areaFactor, 2.25);
  [[1, 1, 1], [3, 9, 27], [4, 16, 64]].forEach(([k, surface, volume]) => {
    const cube = state('scale-solid', { k });
    assert.deepEqual([cube.surface, cube.volume], [surface, volume]);
    near(cube.perVolume, 6 * k * k / k ** 3);
  });
});

test('a circle unrolls to pi diameters and its slices approach a rectangle', () => {
  [5, 6.5, 8].forEach(d => {
    const s = state('circle-unroll', { d, roll: 1 });
    near(s.circumference, Math.PI * d);
    near(s.diameters, Math.PI);
  });
  /* The row of n slices is half of the inscribed polygon with n sides. */
  [4, 10, 40].forEach(n => near(state('circle-slices', { n }).width, n * Math.sin(Math.PI / n)));
  const gaps = [4, 8, 16, 32].map(n => state('circle-slices', { n }).gap);
  gaps.slice(1).forEach((g, i) => assert.ok(g > 0 && g < gaps[i] / 3.5));
});

test('an inscribed angle is half of the central angle over the same arc', () => {
  [[215, 325, 72], [215, 325, 130], [180, 360, 40], [200, 300, 10]].forEach(([a, b, p]) => {
    const s = state('inscribed-angle', { a, b, p });
    const at = deg => [Math.cos(deg * RAD), Math.sin(deg * RAD)];
    const [A, B, P] = [a, b, p].map(at);
    const [u, v] = [[A[0] - P[0], A[1] - P[1]], [B[0] - P[0], B[1] - P[1]]];
    near(s.inscribed, Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) / RAD, 1e-6);
    near(s.central, 2 * s.inscribed, 1e-6);
  });
});

test('distance follows the right triangle and decides inside, on, or outside', () => {
  const s = state('distance-circle', { h: 1, k: -2, x: 4, y: 2, r: 5 });
  near(s.distance, 5);
  near(s.square, 25);
  assert.equal(s.place, 'on');
  assert.equal(state('distance-circle', { h: 1, k: -2, x: 4, y: 2, r: 4 }).place, 'outside');
  assert.equal(state('distance-circle', { h: 1, k: -2, x: 2, y: -2, r: 4 }).place, 'inside');
});

test('two reflections make a turn by twice the angle or a slide by twice the distance', () => {
  near(state('rigid-motions', { mode: 'mirrors', phi: 40 }).total, 80);
  near(state('rigid-motions', { mode: 'mirrors', parallel: true, gap: 1.6 }).travel, 3.2);
  assert.ok(state('rigid-motions', { x: 2, y: 1, turn: 420, flip: 1 }).matched, 'a full extra turn changes nothing');
  assert.ok(!state('rigid-motions', { x: 2, y: 1, turn: 60, flip: 0 }).matched, 'the flip matters');
});

test('three congruence conditions give one triangle and two sides with a loose angle give two', () => {
  const count = (given, accept) => {
    const seen = new Set();
    for (let w = -165; w <= -15; w += 0.25) { const s = state('congruence-build', { given, w }); if (s.closed) seen.add(s.solution); }
    return accept(seen);
  };
  count('SSA', seen => assert.deepEqual([...seen].sort(), [1, 2]));
  const hits = [];
  for (let u = 5; u <= 130; u++) for (let v = 5; v <= 130; v++) if (state('congruence-build', { u, v }).closed) hits.push([u, v]);
  assert.ok(hits.length > 0 && hits.every(([u, v]) => Math.abs(u - 41.4) < 2.5 && Math.abs(v - 55.8) < 2.5), 'three sides close at one shape only');
  mounted('congruence-build', { given: 'SSA' }, handle => {
    handle.setState({ w: -57 });
    settle();
    assert.equal(handle.getState().count, 1);
    handle.setState({ w: -123 });
    settle();
    assert.equal(handle.getState().count, 2, 'a triangle found earlier stays found');
    handle.setState({ given: 'SAS' });
    settle();
    assert.equal(handle.getState().count, 0, 'new parts start a new search');
  });
});

test('a quadrilateral settles into its family and keeps the family properties', () => {
  const always = {
    parallelogram: ['parallelSides', 'equalSides', 'bisect'], rectangle: ['parallelSides', 'rightAngles', 'equalDiagonals', 'bisect'],
    rhombus: ['parallelSides', 'allEqual', 'perpendicular', 'bisect'], square: ['allEqual', 'rightAngles', 'equalDiagonals', 'perpendicular'], kite: ['perpendicular'], trapezoid: ['onePair']
  };
  const kinds = Object.keys(always);
  kinds.forEach(from => kinds.forEach(to => mounted('quadrilateral-family', { kind: from }, handle => {
    handle.setState({ kind: to });
    settle();
    const s = handle.getState();
    always[to].forEach(key => assert.ok(s[key], `${from} to ${to}: ${key}`));
    corners(s).forEach(([x, y]) => assert.ok(Math.abs(x) < 4 && Math.abs(y) < 2.9, `${from} to ${to} stays in view`));
  })));
  /* Moving a corner by itself pulls the others along. */
  mounted('quadrilateral-family', {}, handle => {
    handle.setState({ bx: 2, by: -2 });
    settle();
    assert.ok(handle.getState().bisect && handle.getState().parallelSides);
  });
});

test('the altitude is the geometric mean of the two parts', () => {
  [1, 2, 3.2, 5, 9].forEach(p => {
    const s = state('altitude-similar', { p });
    near(s.h * s.h, p * (10 - p), 1e-9);
    near(s.h / p, s.q / s.h, 1e-9);
  });
});

test('turns and flips of a polygon form its symmetry group', () => {
  [3, 4, 5, 8].forEach(n => mounted('symmetry', { n }, handle => {
    for (let i = 0; i < n; i++) press(handle, 'Turn one step');
    assert.equal(handle.getState().element, 0, 'a full round returns to the start');
    press(handle, 'Flip');
    for (let i = 0; i < n; i++) press(handle, 'Turn one step');
    const s = handle.getState();
    assert.deepEqual([s.order, s.count], [2 * n, 2 * n]);
    press(handle, 'Flip');
    assert.equal(handle.getState().element, 0, 'a second flip undoes the first');
  }));
  const end = steps => mounted('symmetry', {}, handle => { steps.forEach(label => press(handle, label)); return handle.getState().element; });
  assert.notEqual(end(['Turn one step', 'Flip']), end(['Flip', 'Turn one step']), 'the order matters');
  assert.equal(end(['Turn one step', 'Flip']), end(['Flip', 'Turn one step', 'Turn one step', 'Turn one step']));
  mounted('symmetry', { motif: 'pinwheel' }, handle => {
    for (let i = 0; i < 4; i++) press(handle, 'Turn one step');
    press(handle, 'Flip');
    const s = handle.getState();
    assert.deepEqual([s.order, s.count, s.fits], [4, 4, false]);
  });
});

test('the four centers keep their defining distances and three of them share a line', () => {
  [{}, { cx: -4, cy: 1 }, { cx: 0.5, cy: 3.1, ay: -2 }].forEach(patch => {
    const s = state('triangle-centers', patch);
    const t = corners(s);
    t.forEach(p => near(dist(s.O, p), s.R, 1e-9));
    t.forEach((p, i) => {
      const q = t[(i + 1) % 3];
      const third = t[(i + 2) % 3];
      const side = [q[0] - p[0], q[1] - p[1]];
      near(Math.abs(side[0] * (s.I[1] - p[1]) - side[1] * (s.I[0] - p[0])) / Math.hypot(...side), s.r, 1e-9);
      near(side[0] * (s.H[0] - third[0]) + side[1] * (s.H[1] - third[1]), 0, 1e-8);
    });
    near(s.gh, 2 * s.og, 1e-9);
    near((s.G[0] - s.O[0]) * (s.H[1] - s.O[1]) - (s.G[1] - s.O[1]) * (s.H[0] - s.O[0]), 0, 1e-8);
  });
  assert.equal(state('triangle-centers', { cx: -3.3 }).place, 'on the edge');
  assert.equal(state('triangle-centers', { cx: -4, cy: 1 }).place, 'outside');
});

/* One arrow press on the named knob: the change it makes to the parameters. */
function tap(id, start, name, key, width = 340) {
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
    const moves = (id, start, name, key, param, by, eps = 1e-6) => near(tap(id, start, name, key, width)(param), by, eps);
    moves('geometry.sector', {}, 'End of the arc', 'ArrowUp', 'theta', 1);
    moves('geometry.midpoint', {}, 'Point A', 'ArrowLeft', 'ax', -0.5);
    moves('geometry.midpoint', {}, 'Point B', 'ArrowUp', 'by', 0.5);
    moves('geometry.midpoint', {}, 'Point M', 'ArrowRight', 't', 1 / 12);
    moves('geometry.distance-circle', {}, 'Point P', 'ArrowUp', 'y', 0.5);
  });
});

test('vertical angles are described and drawn without a second line', () => {
  const def = MathWidgets.get('geometry.parallel-transversal');
  assert.doesNotMatch(def.describe(state('parallel-transversal', { pair: 'vertical' })), /lower|parallel/);
  assert.match(def.describe(state('parallel-transversal', { pair: 'corresponding' })), /lower line is parallel/);
});
test('the shape keeps the space of its corners at every width', () => {
  const { view } = MathWidgets.get('geometry.quadrilateral-family');
  [300, 340, 480, 560, 639, 640, 700, 900].forEach(w => {
    const { x, y } = view(w);
    assert.ok(x[0] <= -4.4 + 1e-9 && x[1] >= 4.4 - 1e-9 && y[1] >= 2.9, `${w}`);
    /* Beside the shape stay at least 318 pixels for the list. */
    if (w >= 640) assert.ok((x[1] - 4.4) / (x[1] - x[0]) * w >= 317.9, `${w}`);
  });
});
