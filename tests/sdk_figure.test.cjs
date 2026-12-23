const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
function load(files = ['js/sdk/motion_kit.js', 'js/sdk/figure.js']) {
  const context = { console, Promise };
  context.window = context;
  vm.createContext(context);
  files.forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return context;
}
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);
const plain = value => JSON.parse(JSON.stringify(value));
const overlaps = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.01 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.01;

test('springs converge to the target and match a numerical integration', () => {
  const { MotionKit } = load();
  Object.keys(MotionKit.springs).forEach(name => {
    const cfg = MotionKit.springs[name];
    let x = -1;
    let v = 0;
    const dt = 1e-5;
    for (let t = 0; t < 0.2; t += dt) { v += (-cfg.stiffness * x - cfg.damping * v) * dt; x += v * dt; }
    near(MotionKit.solve(name, -1, 0, 0.2).x, x, 2e-3);
    const seen = [];
    let finished = 0;
    MotionKit.tween(2, 5, { spring: name, onUpdate: q => seen.push(q), onComplete: () => { finished += 1; } });
    MotionKit.testClock.advance(4000);
    assert.equal(seen.at(-1), 5);
    assert.equal(finished, 1);
    assert.ok(seen.length > 5);
  });
  const over = MotionKit.solve({ stiffness: 100, damping: 40 }, 1, 0, 0.5);
  assert.ok(over.x > 0 && over.x < 1);
});

test('tweens interpolate flat objects, keep velocity on request, and stop', () => {
  const { MotionKit } = load();
  let last = null;
  const run = MotionKit.tween({ a: 0, b: 10 }, { a: 1, b: 20 }, { onUpdate: v => { last = v; } });
  MotionKit.testClock.advance(80);
  assert.ok(last.a > 0 && last.a < 1 && last.b > 10 && last.b < 20);
  assert.ok(run.velocity().a > 0);
  run.stop();
  const held = plain(last);
  MotionKit.testClock.advance(500);
  assert.deepEqual(plain(last), held);
  assert.equal(MotionKit.testClock.pending(), 0);
});

test('reduced motion applies the final state at once', async () => {
  const { MotionKit, MathFig } = load();
  MotionKit.setReduced(true);
  const seen = [];
  const run = MotionKit.tween(0, 7, { onUpdate: v => seen.push(v) });
  assert.deepEqual(seen, [7]);
  assert.equal(run.done, true);
  await run.finished;
  const el = { style: {} };
  await MotionKit.animate(el, { opacity: [0, 1], x: [40, 0] }).finished;
  assert.equal(el.style.opacity, '1');
  assert.equal(el.style.transform, '');
  const fig = MathFig.create(null, { state: { a: 0 } });
  fig.render();
  fig.set({ a: 3 }, { animate: 'glide' });
  assert.equal(fig.state.a, 3);
});

test('coordinates round trip, keep unit aspect, and adapt their height', () => {
  const { MathFig } = load();
  const view = { x: [-6, 6], y: [-4, 4] };
  [340, 700].forEach(width => {
    const t = MathFig.fit(view, { width, equal: true });
    near(t.sx, t.sy);
    [[0, 0], [-6, -4], [2.5, 3.1]].forEach(p => { const q = t.world(t.px(p)); near(q[0], p[0]); near(q[1], p[1]); });
    const [a, b] = [t.px([-6, 4]), t.px([6, -4])];
    assert.ok(a[0] >= 0 && a[1] >= 0 && b[0] <= t.width && b[1] <= t.height, 'the whole view is visible');
    assert.ok(t.px([0, 1])[1] < t.px([0, 0])[1], 'y points up');
  });
  assert.ok(MathFig.fit(view, { width: 340, equal: true }).height < MathFig.fit(view, { width: 700, equal: true }).height);
  assert.ok(MathFig.fit(view, { width: 340, height: 420 }).height <= 340);
});

test('a height limit shrinks the scale, keeps the width, and shows more to the sides', () => {
  const { MathFig } = load();
  const fig = MathFig.create(null, { width: 340, equal: true, minHeight: 480, maxHeight: 480, view: { x: [-3, 3], y: [-4, 4] }, state: {} });
  fig.render();
  const [height, unit] = [fig.height, fig.unit];
  assert.equal(height, 480);
  fig.limitHeight(300);
  assert.deepEqual([fig.width, fig.height], [340, 300]);
  assert.ok(fig.unit < unit);
  assert.ok(fig.bounds.x[0] <= -3 && fig.bounds.x[1] >= 3 && fig.bounds.y[0] <= -4 && fig.bounds.y[1] >= 4, 'nothing is cropped');
  fig.limitHeight(20);
  assert.equal(fig.height, 160, 'a figure keeps a readable height');
  fig.limitHeight(0);
  assert.equal(fig.height, height);
});

test('label options may depend on the state', () => {
  const { MathFig } = load();
  const fig = MathFig.create(null, { width: 600, equal: true, view: { x: [-5, 5], y: [-3, 3] }, state: { left: false } });
  const spot = fig.label([0, 0], 'P', { prefer: s => (s.left ? 'w' : 'e'), r: s => (s.left ? 40 : 10), priority: s => (s.left ? 2 : 1) });
  const place = () => Number(spot.el.style.transform.match(/translate(?:3d)?\(([-\d.]+)px/)[1]);
  fig.render();
  const right = place();
  fig.set({ left: true }, { animate: false });
  fig.render();
  const left = place();
  assert.ok(left < right - 40, `the label moved from ${right} to ${left}`);
  assert.deepEqual(plain(fig.audit()), []);
});

test('literal points and functions of state both draw, and arrays are not treated as anchors', () => {
  const { MathFig } = load();
  const fig = MathFig.create(null, { width: 600, equal: true, view: { x: [-5, 5], y: [-3, 3] }, state: { a: 1 } });
  const made = {
    fixed: fig.polygon([[0, 0], [2, 0], [0, 2]], { fill: true }),
    moving: fig.polygon(s => [[0, 0], [s.a, 0], [0, s.a]]),
    parts: fig.polygon([[0, 0], [s => s.a, 0], s => [0, s.a]]),
    segment: fig.segment([0, 0], [1, 1]), angle: fig.angle([1, 0], [0, 0], [1, 1]),
    circle: fig.circle([0, 0], 1), arc: fig.arc([0, 0], 1, 0, 2), brace: fig.brace([0, 0], [2, 0], 'n'), measure: fig.measure([0, 0], [2, 0], 'w')
  };
  const dot = fig.point(s => [s.a, 1]);
  made.anchored = fig.segment([0, 0], dot);
  fig.label([0, 0], 'O');
  fig.render();
  Object.entries(made).forEach(([name, prim]) => {
    const d = prim.el.getAttribute('d');
    assert.ok(d && d.length > 6 && !d.includes('NaN'), `${name} drew "${d}"`);
  });
  const before = Object.fromEntries(Object.entries(made).map(([k, p]) => [k, p.el.getAttribute('d')]));
  fig.set({ a: 2 });
  fig.render();
  ['moving', 'parts', 'anchored'].forEach(k => assert.notEqual(made[k].el.getAttribute('d'), before[k], `${k} follows the state`));
  assert.equal(made.fixed.el.getAttribute('d'), before.fixed);
  assert.deepEqual(plain(fig.audit()), []);
});

test('curves break at poles and at the edge of their domain', () => {
  const { MathFig } = load();
  const t = MathFig.fit({ x: [-3, 3], y: [-3, 3] }, { width: 600 });
  assert.equal(MathFig.sampleCurve(x => 1 / x, -3, 3, t).length, 2);
  assert.equal(MathFig.sampleCurve(x => x * x, -3, 3, t).length, 1);
  assert.equal(MathFig.sampleCurve(Math.floor, -2.5, 2.5, t).length, 6);
  const root2 = MathFig.sampleCurve(Math.sqrt, -3, 3, t);
  assert.equal(root2.length, 1);
  near(root2[0][0][0], t.X(0), 0.05);
});

test('region outlines follow the boundary', () => {
  const { MathFig } = load();
  const t = MathFig.fit({ x: [-3, 3], y: [-2, 2] }, { width: 600, equal: true });
  const loops = MathFig.isoline((x, y) => Math.hypot(x, y) < 1.5, t, { closed: true });
  assert.equal(loops.length, 1);
  assert.equal(loops[0].closed, true);
  loops[0].points.forEach(p => { const w = t.world(p); near(Math.hypot(w[0], w[1]), 1.5, 0.02); });
  assert.equal(MathFig.isoline(() => true, t, { closed: true }).length, 1, 'a full region closes on the frame');
});

test('the label solver separates labels when it can and hides by priority when it cannot', () => {
  const { MathFig } = load();
  const env = { width: 400, height: 300 };
  const items = [[200, 150], [212, 152], [206, 140], [196, 160]].map((p, i) => ({ x: p[0], y: p[1], w: 34, h: 18, r: 9, priority: i }));
  const placed = MathFig.solveLabels(items, env);
  assert.ok(placed.every(p => !p.hidden));
  placed.forEach((a, i) => placed.slice(i + 1).forEach(b => assert.ok(!overlaps(a, b))));
  const tight = MathFig.solveLabels([{ x: 30, y: 15, w: 56, h: 26, priority: 1 }, { x: 30, y: 15, w: 56, h: 26, priority: 9 }], { width: 60, height: 30, margin: 1 });
  assert.deepEqual(plain(tight.map(p => p.hidden)), [true, false]);
  const edge = MathFig.solveLabels([{ x: 398, y: 2, w: 40, h: 18, prefer: 'ne' }], env)[0];
  assert.ok(edge.x >= 0 && edge.x + edge.w <= 400 && edge.y >= 0);
});

test('the label solver avoids knobs and does not flicker under small moves', () => {
  const { MathFig } = load();
  const env = { width: 400, height: 300, knobs: [{ x: 230, y: 130, r: 14 }] };
  const item = { x: 200, y: 150, w: 40, h: 18, r: 9, prefer: 'ne' };
  const first = MathFig.solveLabels([item], env)[0];
  assert.ok(!overlaps(first, { x: 216, y: 116, w: 28, h: 28 }));
  let prev = first.index;
  let changes = 0;
  for (let k = 0; k < 60; k++) {
    const jitter = (k % 2 ? 1 : -1) * 1.5;
    const next = MathFig.solveLabels([Object.assign({}, item, { x: 200 + jitter, prev })], env)[0].index;
    if (next !== prev) changes += 1;
    prev = next;
  }
  assert.ok(changes <= 1, `${changes} changes`);
});

test('state springs, snapped text reads its destination, and derive merges', () => {
  const { MathFig, MotionKit } = load();
  const fig = MathFig.create(null, { state: { a: 0 }, derive: s => ({ twice: 2 * s.a }), limits: { a: [0, 10] } });
  const changes = [];
  fig.on('change', s => changes.push(s.twice));
  fig.render();
  fig.set({ a: 4 }, { animate: 'snap' });
  MotionKit.testClock.advance(48);
  assert.ok(fig.state.a > 0 && fig.state.a < 4);
  near(fig.state.twice, 2 * fig.state.a);
  assert.equal(fig.target.a, 4);
  assert.equal(fig.textState.a, 4);
  MotionKit.testClock.advance(1500);
  assert.equal(fig.state.a, 4);
  assert.deepEqual(changes, [8]);
  fig.set({ a: 99 });
  assert.equal(fig.target.a, 10);
  fig.destroy();
  fig.set({ a: 1 });
  assert.equal(MotionKit.testClock.pending(), 0);
});

test('number formatting uses a true minus sign and no negative zero', () => {
  const { MathFig } = load();
  assert.equal(MathFig.format(-2.5), '−2.5');
  assert.equal(MathFig.format(-0.001, 2), '0.00');
  assert.equal(MathFig.format(3, 1), '3.0');
  assert.equal(MathFig.niceStep(0.13), 0.2);
});
