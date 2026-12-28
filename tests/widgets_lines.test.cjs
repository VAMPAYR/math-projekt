const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = { console, Promise };
context.window = context;
vm.createContext(context);
['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/lines.js']
  .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
context.MotionKit.setReduced(true);
const { MathWidgets } = context;
const math = context.LinesWidgets._math;

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);
const def = id => MathWidgets.get(id);
const defaults = id => Object.fromEntries(Object.entries(def(id).params).map(([key, p]) => [key, p.default]));
const full = (id, patch) => { const s = Object.assign(defaults(id), patch); return Object.assign({}, def(id).derive(s), s); };
const met = (id, name, patch) => !!def(id).goals[name].check(full(id, patch));

/* A state for every goal, reachable with the knobs and controls of the widget. */
const SOLUTIONS = {
  'lines.inequality': {
    reverse: { k: -1.5 }, lost: { k: 0 }, ray: { lo: -4, loClosed: true },
    'two-to-five': { kind: 'between', lo: 2, hi: 5, hiClosed: true }, 'on-the-end': { kind: 'less', hi: 3, hiClosed: true, test: 3 }
  },
  'lines.slope-intercept': {
    build: { m: 2, b: -3 }, 'same-ratio': { drag: 'triangle', x0: -1, run: 4 }, vertical: { mode: 'points', px: 2, py: -1, qx: 2, qy: 3 },
    'minus-two': { mode: 'points', px: 1, py: 3, qx: 3, qy: -1 }, flat: { mode: 'points', py: 1, qy: 1 }
  },
  'lines.inverse-variation': {
    'three-times': { x: 6 }, square: { area: 9, x: 3 }, 'height-six': { mode: 'direct', ratio: 1.5, x: 4 }, 'twice-as-high': { mode: 'direct', ratio: 2, x: 2 }
  }
};
const IDS = Object.keys(SOLUTIONS);

/* Seeded generator, so a failure repeats. */
function randomizer(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function randomState(id, next) {
  const out = {};
  Object.entries(def(id).params).forEach(([key, p]) => {
    if (p.options) { out[key] = p.options[Math.floor(next() * p.options.length)]; return; }
    if (typeof p.default === 'boolean') { out[key] = next() < 0.5; return; }
    const step = p.step || (p.max - p.min) / 97;
    out[key] = Math.min(p.max, p.min + Math.round(next() * (p.max - p.min) / step) * step);
  });
  return out;
}

test('lines.js registers its 3 widgets with valid defaults', () => {
  IDS.forEach(id => {
    const d = def(id);
    assert.ok(d, `${id} is not registered`);
    assert.ok(d.title && d.tags.length && typeof d.describe === 'function', id);
    Object.entries(d.params).forEach(([key, p]) => {
      if (p.options) assert.ok(p.options.includes(p.default), `${id}.${key}`);
      if (typeof p.default === 'number') assert.ok(p.default >= p.min && p.default <= p.max, `${id}.${key}`);
    });
  });
});

test('every goal starts open and can be reached', () => {
  IDS.forEach(id => {
    const names = Object.keys(def(id).goals);
    assert.ok(names.length >= 2 && names.length <= 5, `${id} has ${names.length} goals`);
    assert.deepEqual(names.slice().sort(), Object.keys(SOLUTIONS[id]).sort());
    names.forEach(name => {
      const goal = def(id).goals[name];
      assert.ok(goal.prompt && goal.solution, `${id}.${name} needs a prompt and a solution`);
      assert.equal(met(id, name, {}), false, `${id}.${name} is met by the defaults`);
      assert.ok(met(id, name, SOLUTIONS[id][name]), `${id}.${name} is not met by ${JSON.stringify(SOLUTIONS[id][name])}`);
    });
  });
});

test('the stored solution of a goal works from any state', () => {
  IDS.forEach(id => {
    const next = randomizer(11);
    for (let i = 0; i < 400; i++) {
      const from = randomState(id, next);
      Object.entries(def(id).goals).forEach(([name, goal]) => {
        const patch = typeof goal.solution === 'function' ? goal.solution(full(id, from)) : goal.solution;
        assert.ok(met(id, name, Object.assign({}, from, patch)), `${id}.${name} from ${JSON.stringify(from)} with ${JSON.stringify(patch)}`);
        Object.entries(patch).forEach(([key, value]) => {
          const p = def(id).params[key];
          if (typeof value === 'number') assert.ok(value >= p.min && value <= p.max, `${id}.${name} sets ${key} to ${value}`);
        });
      });
    }
  });
});

test('every widget survives any state, at two widths, with readable text', () => {
  const log = [];
  context.console = Object.assign({}, console, { error: (...all) => log.push(all.join(' ')), warn: (...all) => log.push(all.join(' ')) });
  IDS.forEach(id => {
    const next = randomizer(5);
    [340, 700].forEach(width => {
      const widget = MathWidgets.mount(null, id, { width });
      assert.ok(!widget.missing, `${id} does not build`);
      for (let i = 0; i < 60; i++) {
        const patch = randomState(id, next);
        widget.setState(patch, { animate: false });
        const texts = [def(id).describe(full(id, patch))].concat((def(id).readout || [])
          .filter(r => !r.show || r.show(full(id, patch))).map(r => String(r.value(full(id, patch)))));
        texts.forEach(text => assert.doesNotMatch(text, /NaN|undefined|Infinity|null|\[object|\+ -|- -/, `${id} ${JSON.stringify(patch)}: ${text}`));
      }
      widget.destroy();
    });
  });
  context.console = console;
  assert.deepEqual(log, []);
});

test('inequality: the new statement holds exactly for the images of the solutions', () => {
  const next = randomizer(7);
  for (let i = 0; i < 1500; i++) {
    const s = full('lines.inequality', Object.assign(randomState('lines.inequality', next), { image: true }));
    if (s.kind === 'pair') continue;
    const step = x => (s.op === 'multiply' ? x * s.factor : x + s.k);
    for (let x = -10; x <= 10; x += 0.5) {
      const before = s.pieces.some(p => math.inPiece(p, x));
      const after = s.images.some(p => math.inPiece(p, step(x)));
      if (before) assert.ok(after, `${x} is lost in ${JSON.stringify(s)}`);
      /* Every step except multiplying by zero can be undone, so nothing new appears. */
      if (!before && s.order !== 'lost') assert.ok(!after, `${x} is new in ${JSON.stringify(s)}`);
    }
  }
});

test('inequality: signs, brackets, and closed ends follow the order', () => {
  const text = (patch, after) => math.statement(full('lines.inequality', patch), after);
  assert.equal(text({ kind: 'pair', lo: 2, hi: 4 }), '2 < 4');
  assert.equal(text({ kind: 'pair', lo: 2, hi: 4, k: -1 }, true), '-2 > -4');
  assert.equal(text({ kind: 'pair', lo: 2, hi: 4, k: 0 }, true), '0 = 0');
  assert.equal(text({ kind: 'greater', lo: 2, k: -2 }, true), '-2x < -4');
  assert.equal(text({ kind: 'less', hi: 3, hiClosed: true, k: -1 }, true), String.raw`-x \ge -3`);
  assert.equal(text({ kind: 'greater', lo: 2, op: 'add', k: -5 }, true), 'x - 5 > -3');
  assert.equal(text({ kind: 'between', lo: 2, hi: 5, hiClosed: true }), String.raw`2 < x \le 5`);
  assert.equal(text({ kind: 'between', lo: 2, hi: 5, hiClosed: true, k: -1 }, true), String.raw`-5 \le -x < -2`);
  assert.equal(text({ kind: 'outside', lo: -1, hi: 3, loClosed: true }), String.raw`x \le -1 \;\text{or}\; x > 3`);
  const interval = patch => math.intervalTex(full('lines.inequality', patch).pieces);
  assert.equal(interval({ kind: 'greater', lo: -4, loClosed: true }), String.raw`[-4,\, \infty)`);
  assert.equal(interval({ kind: 'between', lo: 2, hi: 5, hiClosed: true }), String.raw`(2,\, 5]`);
  assert.equal(interval({ kind: 'between', lo: 3, hi: 3, loClosed: true }), String.raw`\varnothing`);
  assert.equal(interval({ kind: 'outside', lo: -1, hi: 3 }), String.raw`(-\infty,\, -1) \cup (3,\, \infty)`);
});

test('slope: every triangle on one line gives the same ratio and stays in the frame', () => {
  const next = randomizer(3);
  for (let i = 0; i < 2000; i++) {
    const s = full('lines.slope-intercept', Object.assign(randomState('lines.slope-intercept', next), { mode: 'form', drag: 'triangle' }));
    near(s.rise / s.across, s.m, 1e-9);
    near(s.base, s.m * s.left + s.b, 1e-9);
    [s.base, s.base + s.rise].forEach(y => assert.ok(Math.abs(y) <= 4.5 + 1e-9, `y = ${y} leaves the frame: ${JSON.stringify(s)}`));
    assert.ok(s.left >= -6 && s.left + s.across <= 6);
  }
});

test('slope: two points, a flat line, and a vertical line', () => {
  const s = patch => full('lines.slope-intercept', Object.assign({ mode: 'points' }, patch));
  near(s({ px: -2, py: 4, qx: 1, qy: -2 }).slope, -2);
  near(s({ px: -2, py: 4, qx: 1, qy: -2 }).intercept, 0);
  const swapped = s({ px: 1, py: -2, qx: -2, qy: 4 });
  near(swapped.slope, -2);
  assert.equal(s({ px: 1, py: 2, qx: 4, qy: 2 }).shape, 'flat');
  const upright = s({ px: 3, py: -1, qx: 3, qy: 2 });
  assert.equal(upright.shape, 'vertical');
  assert.equal(upright.slope, null);
  assert.match(def('lines.slope-intercept').readout[0].value(upright), /x = 3/);
  assert.match(def('lines.slope-intercept').readout[1].value(upright), /no value/);
  assert.equal(s({ px: 1, py: 1, qx: 1, qy: 1 }).shape, 'none');
});

test('variation: the product stays fixed, or the ratio does', () => {
  const next = randomizer(9);
  for (let i = 0; i < 1000; i++) {
    const s = full('lines.inverse-variation', randomState('lines.inverse-variation', next));
    if (s.mode === 'inverse') near(s.product, s.area, 1e-9); else near(s.quotient, s.ratio, 1e-9);
    assert.ok(s.w > 0 && s.w <= 12 + 1e-9 && s.h > 0 && s.h <= 8 + 1e-9, JSON.stringify(s));
  }
  const wide = full('lines.inverse-variation', { area: 12, x: 6 });
  near(wide.h, 2);
});
