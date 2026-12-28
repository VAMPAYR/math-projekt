const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = [
  'linear.matrix-grid', 'linear.dot-projection', 'linear.combination', 'linear.eigen-2d', 'linear.row-picture', 'linear.span',
  'linear.elimination', 'linear.null-image', 'linear.least-squares', 'linear.svd-2d', 'linear.power-iteration',
  'multi.level-curves', 'multi.gradient', 'multi.lagrange', 'multi.field-flow', 'multi.line-integral', 'multi.green-cells',
  'multi.flux-box', 'multi.region-order', 'multi.polar-element', 'multi.curvature', 'multi.path-limit', 'multi.chain-tree', 'multi.surface-patch',
  'multi.jacobian-map', 'multi.projectile'
];
const context = { console, Promise };
context.window = context;
vm.createContext(context);
['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/multivariable.js']
  .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
const { MathWidgets } = context;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);
/* Parameters plus derived values, as a mounted widget computes them. */
function state(id, patch = {}) {
  const def = MathWidgets.get(id);
  const s = Object.assign(MathWidgets.defaults(def), patch);
  return Object.assign(s, def.derive ? def.derive(s) : {});
}
function met(id, name, patch) {
  const goal = MathWidgets.get(id).goals[name];
  const s = state(id, patch);
  if (goal.check) return !!goal.check(s);
  const { goal: g } = goal;
  const value = s[g.state];
  if ('near' in g) return Math.abs(value - g.near) <= (g.tolerance || 0) + 1e-9;
  if ('between' in g) return value >= g.between[0] && value <= g.between[1];
  return value === g.is;
}
const PI = Math.PI;

test('every listed widget registers with valid parameters', () => {
  assert.deepEqual(Array.from(MathWidgets.errors), []);
  assert.deepEqual(Array.from(MathWidgets.list(), d => d.id).sort(), IDS.slice().sort());
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    assert.ok(def.title && def.tags.length >= 3, id);
    Object.entries(def.params).forEach(([key, p]) => {
      assert.notEqual(p.default, undefined, `${id} ${key}`);
      if (p.options) assert.ok(p.options.includes(p.default), `${id} ${key} starts at one of its options`);
      if (p.min !== undefined) assert.ok(p.default >= p.min && p.default <= p.max, `${id} ${key} starts inside its range`);
    });
    const goals = Object.keys(def.goals);
    assert.ok(goals.length >= 2 && goals.length <= 5, `${id} has ${goals.length} goals`);
  });
});

/* One state per goal. Every value lies on the grid that the knobs and arrow keys use. */
const REACHED = {
  'linear.matrix-grid': { 'area-two': { a: 2, c: 0, b: 0, d: 1 }, collapse: { a: 2, c: 1, b: 1, d: 0.5 }, flip: { a: -2 }, match: null, 'keep-shape': { a: 0, c: 1, b: -1, d: 0 } },
  'linear.dot-projection': { perpendicular: { vx: -1, vy: 3 }, negative: { vx: -1, vy: 1 }, eight: { vx: 2, vy: 2 }, parallel: { vx: 1.5, vy: 0.5 } },
  'linear.combination': { reach: { a: 2, b: 2 }, dependent: { vx: -4, vy: -1 }, loop: { vx: -4, vy: -1, a: 1, b: 0.5 } },
  'linear.eigen-2d': { align: { theta: 45 }, weak: { theta: -45 }, complex: { a: 1, b: -2, c: 2, d: 1 }, opposite: { a: 1, b: 2, c: 2, d: 1 } },
  'linear.row-picture': { solve: { x: 2, y: 1 }, 'another-solution': { system: 'many', x: 1, y: -1 }, parallel: { system: 'none', x: 2, y: 1 } },
  'linear.span': { collapse: { vx: -2, vy: -0.5 }, 'one-too-many': { count: 3 }, 'line-with-one': { count: 1 } },
  'linear.elimination': { eliminate: { k: -3 }, diagonal: { k: -3, m: 0.25 }, 'other-way': { k: 1 } },
  'linear.null-image': { kernel: { px: 1.5, py: -1.5 }, ring: { px: -1.5, py: -0.5 }, 'only-zero': { rank: 2 } },
  'linear.least-squares': { 'right-angle': { m: 0.8 }, 'zero-error': { y1: 1, y2: 2, m: 1 } },
  'linear.svd-2d': { finish: { stage: 3 }, 'same-area': { stage: 2, s1: 2, s2: 0.5 }, flat: { stage: 2, s2: 0 } },
  'linear.power-iteration': { aligned: { n: 12 }, decay: { l1: 0.9, n: 8 }, 'weak-line': { l1: 0.5, l2: 1 }, alternate: { l1: -1.1 } },
  'multi.level-curves': { 'both-tops': { ax: -4, ay: -0.5, bx: 2, by: -0.5 }, level: { land: 'ridge', ax: -4, ay: -1.5, bx: 0, by: 0.5 }, 'long-cross': { ax: -4.5, ay: -1.5, bx: 1, by: 1 } },
  'multi.gradient': { steepest: { angle: -144 }, level: { angle: 126 }, flat: { x: -1.35, y: 0.25 } },
  'multi.lagrange': { max: { t: 52 }, min: { t: 232 }, aligned: { t: 52 } },
  'multi.field-flow': { spread: { field: 'source' }, squeeze: { field: 'sink' }, 'whirl-without-spin': { field: 'whirl' }, clockwise: { field: 'shear' } },
  'multi.line-integral': { 'path-matters': { my: 1.2 }, 'same-work': { field: 'slope', my: 1.2 }, 'zero-work': { my: -0.15 } },
  'multi.green-cells': { join: { apart: 0 }, hole: { cells: 0b011101010111 }, balance: { field: 'mixed', cells: 0b11111111 }, full: { cells: 4095 } },
  'multi.flux-box': { empty: { cx: -1.4, cy: -1.6, w: 0.6, h: 0.6 }, cancel: { cx: 1.2, cy: -0.1, w: 0.8, h: 1.6 }, drain: { cx: 1.5, cy: 1, w: 0.6, h: 0.6 }, all: { cx: 0, cy: 0, w: 2.2, h: 1.8 } },
  'multi.region-order': { switch: { order: 'dxdy' }, whole: { p: 1 }, half: { p: 0.5 }, 'two-pieces': { region: 'tent' } },
  'multi.polar-element': { triple: { r: 3 }, plain: { r: 1 }, square: { r: 2.5 } },
  'multi.curvature': { tightest: { u: 0.5 }, flat: { trace: 'wave', u: 0.5 }, unit: { u: 0.47 } },
  'multi.path-limit': { top: { angle: 45 }, negative: { angle: -45 }, trap: { f: 'trap', path: 'parabola', k: 1 }, agree: { f: 'tame' } },
  'multi.chain-tree': { cancel: { zy: -1.5, xt: 1.5, yt: 2, zx: 2 }, six: { xt: 2, zx: 2, yt: 1, zy: 2 }, 'one-branch': { zx: 0 } },
  'multi.surface-patch': { pole: { pu: 0.06 }, equator: { pu: 0.5 }, even: { sheet: 'tube' }, double: { sheet: 'bowl', pu: 0.8 } },
  'multi.jacobian-map': { settle: { h: 0.1 }, double: { u: 2 }, crease: { map: 'fold', u: -0.4, h: 0.8 } },
  'multi.projectile': { top: { progress: 0.5 }, equal: { progress: 0.15 }, farthest: { angle: 45 } }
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
test('every goal is reachable and open at the start', () => {
  assert.deepEqual(Object.keys(REACHED).sort(), IDS.slice().sort());
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    assert.deepEqual(Object.keys(REACHED[id]).sort(), Object.keys(def.goals).sort(), id);
    Object.entries(REACHED[id]).forEach(([name, found]) => {
      const d = MathWidgets.defaults(def);
      const patch = found || { a: d.ta, b: d.tb, c: d.tc, d: d.td };
      Object.entries(patch).forEach(([key, value]) => {
        const p = def.params[key];
        assert.ok(p, `${id} has no parameter ${key}`);
        if (p.options) assert.ok(p.options.includes(value), `${id} ${name} ${key}`);
        if (p.min !== undefined) assert.ok(value >= p.min && value <= p.max, `${id} ${name} ${key} lies in range`);
      });
      assert.equal(met(id, name), false, `${id} ${name} is met at the start`);
      assert.equal(met(id, name, patch), true, `${id} ${name} is met by the listed state`);
    });
  });
});

test('the area ratio of a mapped square is the mean of |J| and tends to |J| at the corner', () => {
  const maps = {
    polar: (u, v) => [u * Math.cos(v), u * Math.sin(v)],
    linear: (u, v) => [1.5 * u + 0.5 * v, 0.5 * u + 1.5 * v],
    fold: (u, v) => [u * u, v + u / 2]
  };
  /* Shoelace area of the image of the boundary, walked in small steps. */
  function imageArea(f, u, v, h) {
    const n = 2000;
    const walk = [];
    [[0, 0, 1, 0], [1, 0, 0, 1], [1, 1, -1, 0], [0, 1, 0, -1]].forEach(([a, b, da, db]) => { for (let i = 0; i < n; i++) walk.push(f(u + h * (a + da * i / n), v + h * (b + db * i / n))); });
    return Math.abs(walk.reduce((sum, p, i) => { const q = walk[(i + 1) % walk.length]; return sum + p[0] * q[1] - p[1] * q[0]; }, 0)) / 2;
  }
  Object.entries(maps).forEach(([map, f]) => {
    [[1.4, 0.5, 0.8], [0.6, 1, 0.3], [1, 0.2, 0.1]].forEach(([u, v, h]) => {
      const s = state('multi.jacobian-map', { map, u, v, h });
      near(s.patch, imageArea(f, s.cu, s.cv, h), 1e-5);
      const e = 1e-5;
      const [xu, xv] = [[e, 0], [0, e]].map(([p, q]) => { const [a, b] = [f(s.cu + p, s.cv + q), f(s.cu - p, s.cv - q)]; return [(a[0] - b[0]) / (2 * e), (a[1] - b[1]) / (2 * e)]; });
      near(s.J, xu[0] * xv[1] - xu[1] * xv[0], 1e-6);
    });
    const gaps = [0.8, 0.4, 0.2, 0.1].map(h => { const s = state('multi.jacobian-map', { map, u: 1, h }); return Math.abs(s.ratio - s.size); });
    gaps.forEach((g, i) => { if (i) near(g, gaps[i - 1] / 2, 1e-9); });
  });
  /* On the left of the crease the map reverses orientation; across it both sheets count. */
  assert.ok(state('multi.jacobian-map', { map: 'fold', u: -1.5 }).J < 0);
  const s = state('multi.jacobian-map', { map: 'fold', u: -0.4, h: 0.8 });
  assert.equal(s.creased, true);
  near(s.patch, (0.4 ** 2 + 0.4 ** 2) * 0.8);
});

test('the flight obeys gravity and its acceleration splits into two perpendicular parts', () => {
  [[14, 55, 0.3], [10, 70, 0.8], [16, 20, 0.05]].forEach(([speed, angle, progress]) => {
    const s = state('multi.projectile', { speed, angle, progress });
    near(Math.hypot(s.along, s.across), 9.8, 1e-9);
    near(s.range, speed ** 2 * Math.sin(2 * angle * PI / 180) / 9.8, 1e-9);
    /* Energy: the speed falls exactly as the height grows. */
    near(s.now ** 2 / 2 + 9.8 * s.pos[1], speed ** 2 / 2, 1e-9);
    /* The tangential part is the rate of change of the speed. */
    const e = 1e-5;
    const [a, b] = [-e, e].map(d => state('multi.projectile', { speed, angle, progress: progress + d }));
    near(s.along, (b.now - a.now) / (b.t - a.t), 1e-4);
  });
  near(state('multi.projectile', { progress: 0.5 }).along, 0);
  const far = angle => state('multi.projectile', { angle }).range;
  for (let angle = 15; angle <= 80; angle++) if (angle !== 45) assert.ok(far(angle) < far(45));
  near(far(30), far(60));
});

test('descriptions and readouts are complete text in every listed state', () => {
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    [{}, ...Object.values(REACHED[id]).filter(Boolean)].forEach(patch => {
      const s = state(id, patch);
      const text = def.describe(s);
      assert.match(text, /\d/, `${id} describes numbers`);
      assert.doesNotMatch(text, /NaN|undefined|Infinity|\u2014/, `${id}: ${text}`);
      (def.readout || []).forEach(r => {
        if (r.show && !r.show(s)) return;
        const value = typeof r.value === 'function' ? r.value(s) : s[r.value];
        assert.doesNotMatch(String(value), /NaN|undefined|Infinity/, `${id} ${r.label}`);
      });
    });
  });
});

test('matrix map: determinant is the signed area, eigenvalues and singular values agree with known cases', () => {
  near(state('linear.matrix-grid').det, 2 * 1.5 - 0.5 * 0.5);
  const pairs = state('linear.eigen-2d').pairs.map(p => p.value).sort();
  near(pairs[0], 1); near(pairs[1], 3);
  assert.equal(state('linear.eigen-2d', { a: 0, b: -1, c: 1, d: 0 }).kinds, 'complex');
  near(state('linear.svd-2d', { stage: 2, s1: 2, s2: 0.5 }).area, 1, 1e-9);
  near(state('linear.dot-projection', { ux: 3, uy: 1, vx: 2, vy: 2 }).dot, 8);
});

test('constrained optimum: x + 2y on the ellipse peaks at sqrt(a^2 + 4 b^2) with parallel gradients', () => {
  const best = Math.sqrt(2.8 ** 2 + 4 * 1.8 ** 2);
  const s = state('multi.lagrange', { t: Math.atan2(2 * 1.8, 2.8) * 180 / PI });
  near(s.top, best, 1e-6); near(s.bottom, -best, 1e-6); near(s.value, best, 1e-9);
  near(s.turn, 0, 1e-6);
  near(s.better, 0, 1e-9);
  near(s.gf[0], s.multiplier * s.gg[0], 1e-9); near(s.gf[1], s.multiplier * s.gg[1], 1e-9);
  /* On a circle of radius r, xy peaks at r^2 / 2. */
  near(state('multi.lagrange', { aim: 'product', track: 'circle', t: 45 }).top, 2.1 * 2.1 / 2, 1e-9);
});

test('divergence and curl have their exact values', () => {
  const probe = (field, px, py) => { const s = state('multi.field-flow', { field, px, py }); return [s.div, s.curl]; };
  const same = (got, want, eps = 1e-4) => { near(got[0], want[0], eps); near(got[1], want[1], eps); };
  same(probe('source', 1, 2), [1.1, 0]); same(probe('sink', -1, 0.5), [-1.1, 0]); same(probe('rotation', 2, 1), [0, 1.4]);
  same(probe('shear', 0, 1), [0, -0.8]); same(probe('saddle', 3, 1), [0, 0]);
  same(probe('stream', 0.4, 0), [0, 1.65 * Math.cos(0.6)]);
  assert.ok(probe('whirl', 0, 0)[1] > 10, 'the whirl spins at its center');
  near(probe('whirl', 2, 0)[1], 0, 0.05);
});

test('work: the swirl field measures area, a gradient field ignores the path', () => {
  const s = state('multi.line-integral', { ax: -2, ay: 0, bx: 2, by: 0, mx: 0, my: 1 });
  /* The parabola through (0, 1) encloses 8/3 above the chord; the field (-y/2, x/2) gives minus that area. */
  near(s.straight, 0, 1e-12); near(s.work, -8 / 3, 1e-3);
  const u = (x, y) => 0.35 * x * y + 0.35 * x;
  const g = state('multi.line-integral', { field: 'slope', ax: -2, ay: -1, bx: 2.5, by: 1, mx: 1, my: -1 });
  near(g.work, u(2.5, 1) - u(-2, -1), 1e-3); near(g.straight, g.work, 1e-3);
  near(state('multi.line-integral', { t: 0 }).sofar, 0); near(s.run[160], s.work);
});

test('Green: cell sums equal the boundary for every choice of cells', () => {
  for (const field of ['steady', 'mixed']) {
    for (let cells = 0; cells < 4096; cells += 37) {
      const s = state('multi.green-cells', { field, cells });
      near(s.sum, s.boundary, 1e-9);
      if (field === 'steady') near(s.sum, 2 * s.count, 1e-9);
      assert.equal(Number.isInteger(s.inner), true);
    }
  }
  assert.equal(state('multi.green-cells', { cells: 4095 }).rim, 14);
});

test('flux through the box equals the strength inside', () => {
  for (let i = 0; i < 60; i++) {
    const s = state('multi.flux-box', { cx: -3 + (i * 7 % 60) / 10, cy: -1.5 + (i * 11 % 30) / 10 + 0.03, w: 0.43 + (i % 9) / 5, h: 0.41 + (i % 7) / 5, q1: 3, q2: -2, q3: 1 });
    near(s.net, s.made, 1e-9);
  }
});

test('both orders of integration give the same area', () => {
  [['lens', 4 / 3], ['triangle', 2], ['tent', 1]].forEach(([region, area]) => ['dydx', 'dxdy'].forEach(order => {
    const s = state('multi.region-order', { region, order, p: 1 });
    near(s.total, area, 1e-3); near(s.swept, s.total, 1e-9);
  }));
  assert.equal(state('multi.region-order', { region: 'tent', order: 'dydx' }).pieces, 2);
  assert.equal(state('multi.region-order', { region: 'tent', order: 'dxdy' }).pieces, 1);
});

test('the polar element is the exact area of its ring sector', () => {
  const s = state('multi.polar-element', { r: 3, dr: 0.8, dth: 20 });
  near(s.area, (3.4 ** 2 - 2.6 ** 2) / 2 * (20 * PI / 180), 1e-12);
  near(s.area / s.flat, 3);
});

test('curvature: a parabola vertex, ellipse ends, and a straight point', () => {
  near(state('multi.curvature', { u: 0.5 }).radius, 1, 1e-12);
  near(state('multi.curvature', { trace: 'ellipse', u: 0 }).bend, 2.8 / 1.7 ** 2, 1e-9);
  near(state('multi.curvature', { trace: 'ellipse', u: 0.25 }).bend, 1.7 / 2.8 ** 2, 1e-9);
  assert.equal(state('multi.curvature', { trace: 'wave', u: 0.5 }).center, null);
  const s = state('multi.curvature', { u: 0.7 });
  near(Math.hypot(s.center[0] - s.p[0], s.center[1] - s.p[1]), s.radius, 1e-9);
});

test('limits along paths match the values just before the origin', () => {
  for (const f of ['ratio', 'trap', 'tame']) {
    for (const angle of [20, 45, 110, -70]) { const s = state('multi.path-limit', { f, angle }); near(s.value(1e-5), s.limit, 1e-4); }
    for (const k of [-2, 0.4, 1]) { const s = state('multi.path-limit', { f, path: 'parabola', k }); near(s.value(1e-5), s.limit, 1e-4); }
  }
  near(state('multi.path-limit', { f: 'trap', path: 'parabola', k: 1 }).limit, 1);
});

test('the chain rule agrees with a direct rate, and area factors with known surfaces', () => {
  const s = state('multi.chain-tree', { xt: 1.5, yt: -2, zx: 0.5, zy: 1 });
  /* z = 0.5 x + y with x = 1.5 t and y = -2 t. */
  near(s.total, 0.5 * 1.5 - 2);
  [0.2, 0.5, 0.8].forEach(pu => near(state('multi.surface-patch', { pu }).factor, Math.sin(PI * pu), 1e-6));
  near(state('multi.surface-patch', { sheet: 'tube', pu: 0.3 }).factor, 1, 1e-6);
  const r = 0.5 * 1.4;
  near(state('multi.surface-patch', { sheet: 'bowl', pu: 0.5 }).factor, r * Math.sqrt(1 + (1.5 * r) ** 2), 1e-6);
});

/* One arrow press on the named knob: the change it makes to the parameters. */
function press(id, start, name, key, width = 340) {
  const handle = MathWidgets.mount(null, id, { width });
  const settle = () => context.MotionKit.testClock.advance(1200);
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
    /* The knob of an arrow sits beyond the tip, off the grid that the tip keeps to. */
    [['ArrowRight', 'a', 0.25], ['ArrowLeft', 'a', -0.25], ['ArrowUp', 'c', 0.25], ['ArrowDown', 'c', -0.25]].forEach(([key, param, by]) => moves('linear.matrix-grid', {}, 'Image of the first basis arrow', key, param, by));
    [['ArrowRight', 'b', 0.25], ['ArrowLeft', 'b', -0.25], ['ArrowUp', 'd', 0.25], ['ArrowDown', 'd', -0.25]].forEach(([key, param, by]) => moves('linear.matrix-grid', {}, 'Image of the second basis arrow', key, param, by));
    moves('linear.dot-projection', { vx: 2, vy: 1.5 }, 'Vector v', 'ArrowUp', 'vy', 0.5);
    moves('multi.path-limit', { path: 'parabola' }, 'Bend the path', 'ArrowUp', 'k', 0.1);
    moves('multi.jacobian-map', {}, 'Corner of the square', 'ArrowRight', 'u', 0.1);
    moves('multi.jacobian-map', {}, 'Corner of the square', 'ArrowDown', 'v', -0.1);
    moves('multi.projectile', {}, 'Ball', 'ArrowRight', 'progress', 0.01);
  });
});

test('a card can hide the matrix, rename the arrows, and hide the second plot', () => {
  const grid = MathWidgets.get('linear.matrix-grid');
  assert.match(grid.describe(state('linear.matrix-grid')), /\(1, 0\) lands on \(2, 0\.5\)/);
  assert.match(grid.describe(state('linear.matrix-grid', { firstName: '\\mathbf{u}', secondName: '\\vec{v}' })), /The arrow u ends at \(2, 0\.5\) and the arrow v ends at \(0\.5, 1\.5\)/);
  const heights = [true, false].map(showPlot => {
    const handle = MathWidgets.mount(null, 'linear.eigen-2d', { width: 340, params: { showPlot } });
    const out = handle.fig.height;
    handle.destroy();
    return out;
  });
  assert.ok(heights[1] < 0.62 * heights[0], heights.join(' and '));
});
test('a card can hold back a name or a value, in the figure and in its description', () => {
  /* Widget, the parameters that hide something, the readouts that go, and the words that must go from the description. */
  [
    ['linear.matrix-grid', { ask: true }, ['Determinant', 'Orientation'], /signed area|Orientation/],
    ['linear.combination', { kind: false }, ['Arrows'], /independent|dependent/],
    ['linear.span', { kind: false }, ['Arrows'], /independent|dependent/],
    ['linear.eigen-2d', { values: false, theta: 45 }, ['Eigenvalues'], /eigen|Trace|determinant/i],
    ['linear.null-image', { words: false }, ['Kernel', 'Image', 'Rank + nullity'], /kernel|rank/i],
    ['linear.svd-2d', { names: false }, ['Singular values'], null],
    ['multi.lagrange', { arrows: false }, ['Multiplier'], /gradient/i],
    ['multi.field-flow', { field: 'whirl', loop: 2 }, ['Divergence at the probe', 'Curl'], /probe|curl/i],
    ['multi.line-integral', { compare: false }, ['Straight path'], /straight/i]
  ].forEach(([id, patch, gone, words]) => {
    const def = MathWidgets.get(id);
    const listed = s => def.readout.filter(r => !r.show || r.show(s)).map(r => r.label);
    const shown = Object.fromEntries(Object.keys(patch).map(k => [k, def.params[k].default]));
    const open = state(id, Object.assign({}, patch, shown));
    const quiet = state(id, patch);
    gone.forEach(label => {
      assert.ok(listed(open).includes(label), `${id} shows ${label}`);
      assert.ok(!listed(quiet).includes(label), `${id} hides ${label}`);
    });
    if (words) {
      assert.match(def.describe(open), words, id);
      assert.doesNotMatch(def.describe(quiet), words, id);
    }
  });
  const say = (id, patch) => MathWidgets.get(id).describe(state(id, patch));
  assert.match(say('multi.field-flow', { field: 'whirl', loop: 2 }), /circle of radius 2 runs counterclockwise/);
  assert.match(say('linear.dot-projection', { ux: 3, uy: 0, vx: 0, vy: 4, third: true }), /u minus v.*length is 5\./);
  assert.doesNotMatch(say('linear.dot-projection', { ux: 3, uy: 0, vx: 0, vy: 4 }), /u minus v/);
  assert.doesNotMatch(say('linear.least-squares', { m: 0.3 }), /least error/);
  assert.match(say('linear.least-squares', { m: 0.8 }), /least error, 1\.8, occurs at slope 0\.8/);
  assert.doesNotMatch(say('multi.region-order', { ask: true, order: 'dxdy' }), /runs from/);
  assert.match(say('multi.region-order', { order: 'dxdy' }), /runs from/);
});
test('the two panes of a system stay short on a phone', () => {
  const handle = MathWidgets.mount(null, 'linear.row-picture', { width: 340 });
  assert.ok(handle.fig.height <= 440, `${handle.fig.height}`);
  handle.destroy();
  [340, 700].forEach(width => {
    near(press('linear.row-picture', {}, 'Point x, y', 'ArrowRight', width)('x'), 0.25);
    near(press('linear.row-picture', {}, 'Point x, y', 'ArrowDown', width)('y'), -0.25);
  });
});
