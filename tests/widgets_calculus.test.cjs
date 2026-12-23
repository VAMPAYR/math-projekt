const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = [
  'limit-window', 'secant-tangent', 'zoom-linear', 'derivative-trace', 'riemann', 'accumulator', 'chain-gears', 'product-rectangle', 'optimize-box',
  'related-ladder', 'concavity', 'mean-value', 'newton', 'taylor', 'series-sums', 'integral-test', 'slope-field', 'washer', 'improper-tail',
  'substitution', 'parts-rectangle', 'squeeze', 'linearize', 'lhopital', 'sketch-strips', 'numeric-rules', 'test-chooser', 'power-series-window',
  'inverse-tangent-slopes', 'sequence-band', 'polar-area', 'arc-length', 'interval-halving', 'shrinking-rectangle'
].map(id => `calculus.${id}`);
function load() {
  const logged = [];
  const context = { console: Object.assign({}, console, { error: (...a) => logged.push(a.join(' ')), warn: (...a) => logged.push(a.join(' ')) }), Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/calculus.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { logged });
}
const { MathWidgets, MotionKit, logged } = load();
const near = (a, b, eps = 1e-9, note = '') => assert.ok(Math.abs(a - b) <= eps, `${note} ${a} is not within ${eps} of ${b}`);
const get = id => MathWidgets.get(`calculus.${id}`);
/* Parameters plus derived values, as a mounted widget computes them. */
function state(id, patch = {}) {
  const def = get(id);
  const s = Object.assign(MathWidgets.defaults(def), patch);
  return Object.assign(s, def.derive ? def.derive(s) : {});
}
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let sum = f(a) + f(b); for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h); return sum * h / 3; };
const { PI } = Math;

test('every listed widget registers with valid parameters', () => {
  assert.deepEqual(Array.from(MathWidgets.errors), []);
  assert.deepEqual(Array.from(MathWidgets.list(), d => d.id).sort(), IDS.slice().sort());
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    Object.entries(def.params).forEach(([key, p]) => {
      assert.notEqual(p.default, undefined, `${id} ${key}`);
      assert.ok(p.label, `${id} ${key} has a label`);
      if (p.options) assert.ok(p.options.includes(p.default), `${id} ${key} starts at one of its options`);
      else if (typeof p.default === 'number') assert.ok(p.default >= p.min && p.default <= p.max, `${id} ${key} starts inside its bounds`);
    });
    const goals = Object.keys(def.goals);
    assert.ok(goals.length >= 2 && goals.length <= 5, `${id} has ${goals.length} goals`);
  });
});

/* One state per goal that a learner can reach with the knobs and controls. */
const REACHED = {
  'limit-window': { fit: { delta: 0.4 }, tight: { eps: 0.25, delta: 0.1 }, largest: { delta: 0.44 }, 'no-delta': { fn: 'jump', eps: 0.5 } },
  'secant-tangent': { settle: { h: 0.05 }, horizontal: { a: 0 }, corner: { fn: 'abs', a: 0, h: -0.3 } },
  'zoom-linear': { straight: { zoom: 2 }, 'corner-stays': { zoom: 2 } },
  'derivative-trace': { flat: { x: -1 }, 'fastest-fall': { x: 0 }, sweep: { x: 2.7, reach: 2.7 } },
  riemann: { close: { rule: 'mid', n: 40 }, over: { rule: 'right' }, cancel: { fn: 'wave', a: 0, b: 6.28 } },
  accumulator: { peak: { x: 3.14 }, cancel: { x: 6.28 }, fastest: { x: 1.57 } },
  'chain-gears': { six: { first: 3, second: 2 }, balanced: { first: 0.5, second: 2 }, still: { mode: 'scales', x: 1.25 } },
  'product-rectangle': { 'tiny-corner': { step: 0.02 }, 'equal-strips': { dv: 0.89 } },
  'optimize-box': { largest: { cut: 2 }, balance: { cut: 2 }, twin: { cut: 3.2 } },
  'related-ladder': { equal: { x: 3.54 }, triple: { x: 4.74 }, 'three-four': { x: 3 } },
  concavity: { inflection: { x: Math.SQRT1_2 }, below: { x: 0 }, 'false-alarm': { fn: 'quartic', x: 0 } },
  'mean-value': { parallel: { c: 1.14 }, level: { a: -1.73, b: 1.73, c: 1 }, 'no-match': { fn: 'corner' } },
  newton: { root: { n: 6 }, cycle: { fn: 'cycle', start: 0 }, 'far-root': { fn: 'three', start: 0.9 }, flat: { start: 0.02 } },
  taylor: { 'reach-pi': { n: 7 }, wall: { fn: 'geometric', n: 12 }, 'wider-window': { fn: 'runge', a: 1.2 } },
  'series-sums': { trap: { n: 12 }, 'past-three': { series: 'harmonic', n: 11 }, 'limit-three': { series: 'geometric', r: 0.67 } },
  'integral-test': { stack: { slide: 1 }, border: { p: 1 }, two: { p: 1.5 } },
  'slope-field': { rest: { y0: 2 }, 'euler-close': { h: 0.1 }, straight: { fn: 'ramp', x0: 1.4, y0: 0.4 } },
  washer: { full: { t: 1 }, half: { t: 0.29 }, 'largest-shell': { method: 'shell', t: 0.58 } },
  'improper-tail': { two: { p: 1.5 }, even: { p: 1 }, 'tiny-tail': { p: 2.5, k: 2 } },
  substitution: { changed: { t: 1 }, broken: { t: 1, rescale: false }, shorter: { fn: 'sine', t: 1 } },
  'parts-rectangle': { one: { share: 0.41 }, halves: { share: 0.93 }, quarter: { fn: 'trig', share: 1 } },
  squeeze: { pinch: { theta: 0.14 }, ninety: { theta: 0.79 } },
  linearize: { close: { h: 0.2 }, quarter: { h: 0.05 }, eighth: { fn: 'sine', a: 0, h: 1 } },
  lhopital: { meet: { x: 0.02 }, fails: { fn: 'fails', x: 0.04 } },
  'sketch-strips': { 'smooth-peak': { bend: '----' }, 'hill-valley': { rise: '+--+', bend: '--++' }, 'pure-inflection': { rise: '++++', bend: '--++' } },
  'numeric-rules': { tiny: { rule: 'simpson', n: 64 }, sixteen: { rule: 'simpson', n: 16 }, stubborn: { rule: 'simpson', fn: 'root' } },
  'test-chooser': { match: { p: 2 }, above: { p: 1.5 }, diverge: { series: 'shifted' } },
  'power-series-window': { endpoint: { series: 'over', x: -1 }, outside: { x: 1.2 }, everywhere: { series: 'factorial', x: 1.5 } },
  'inverse-tangent-slopes': { 'both-one': { a: 0 }, 'inverse-two': { a: -0.69 }, vertical: { fn: 'sine', a: PI / 2 } },
  'sequence-band': { tight: { eps: 0.1 }, far: { eps: 0.06 }, 'no-index': { seq: 'swing', eps: 0.5 }, place: { pick: true, eps: 0.2, cut: 10 } },
  'polar-area': { close: { share: 0.35, n: 60 }, half: { share: 0.5 }, between: { curve: 'pair', share: 1 } },
  'arc-length': { settle: { n: 8 }, stairs: { mode: 'stairs', n: 32 }, two: { end: 0.64 } },
  'interval-halving': { tenth: { path: 'LRRRR' }, ends: { a: 1, b: 2 }, jump: { fn: 'jump', path: 'RLLRL' } },
  'shrinking-rectangle': { limit: { dt: 0.04 }, steady: { rx: 0.8, ry: -0.6 }, shrink: { rx: -1.2, ry: -0.6 } }
};
test('a lesson can show every control alone', () => {
  IDS.forEach(id => {
    const { controls } = MathWidgets.get(id);
    controls.forEach(c => {
      const name = c.id || c.key;
      assert.ok(name, `${id}: "${c.label}" has no id`);
      assert.equal(controls.filter(q => q.id === name || q.key === name).length, 1, `${id}: "${name}" names more than one control`);
    });
  });
});
test('goals are reachable inside the parameter bounds and open at the start', () => {
  Object.keys(REACHED).forEach(id => {
    const def = get(id);
    assert.deepEqual(Object.keys(REACHED[id]).sort(), Object.keys(def.goals).sort(), id);
    Object.entries(REACHED[id]).forEach(([name, patch]) => {
      Object.entries(patch).forEach(([key, v]) => {
        const p = def.params[key];
        assert.ok(p, `${id} has no param ${key}`);
        if (typeof v === 'number') assert.ok((p.min === undefined || v >= p.min) && (p.max === undefined || v <= p.max), `${id} ${name}: ${key} is out of bounds`);
        if (p.options) assert.ok(p.options.includes(v), `${id} ${name}: ${key} is not an option`);
      });
      assert.equal(MathWidgets.goalMet({ named: name }, state(id), def.goals), false, `${id} ${name} is solved at the start`);
      assert.equal(MathWidgets.goalMet({ named: name }, state(id, patch), def.goals), true, `${id} ${name} is not reached`);
    });
  });
});

test('every widget mounts without a page, describes each state, and survives extreme parameters', () => {
  Object.keys(REACHED).forEach(id => [340, 700].forEach(width => {
    const def = get(id);
    const handle = MathWidgets.mount(null, def.id, { width });
    assert.ok(!handle.missing, `${id}: ${handle.reason}`);
    const check = patch => {
      handle.setState(patch, { animate: null });
      MotionKit.testClock.advance(40);
      const text = def.describe(handle.getState());
      assert.ok(text.length > 40 && !/undefined\b(?! |\.)|NaN|\[object|null/.test(text), `${id}: ${text}`);
      def.readout.filter(r => !r.show || r.show(handle.getState())).forEach(r => assert.ok(!/NaN|Infinity|null|\[object/.test(String(r.value(handle.getState()))), `${id} ${r.label}: ${r.value(handle.getState())} at ${JSON.stringify(patch)}`));
    };
    const start = MathWidgets.defaults(def);
    /* Goal states on a phone, extreme values on a wide page. */
    if (width === 340) Object.values(REACHED[id]).forEach(patch => check(Object.assign({}, start, patch)));
    const extremes = p => p.options || (typeof p.default === 'boolean' ? [true, false] : [p.min, p.max].filter(Number.isFinite));
    if (width === 700) Object.entries(def.params).forEach(([key, p]) => extremes(p).forEach(v => {
      check(Object.assign({}, start, { [key]: v }));
      if (def.params.fn && key !== 'fn') def.params.fn.options.forEach(fn => check(Object.assign({}, start, { fn, [key]: v })));
    }));
    handle.destroy();
  }));
  assert.deepEqual(logged, []);
});

test('the function library has exact derivatives and antiderivatives', () => {
  const { library } = get('secant-tangent');
  assert.ok(Object.keys(library).length >= 15);
  Object.entries(library).forEach(([name, q]) => [-1.7, -0.6, 0.35, 0.9, 1.8].filter(x => q.from === undefined || x > q.from).forEach(x => {
    const h = 1e-5;
    const slope = g => (g(x + h) - g(x - h)) / (2 * h);
    near(q.d(x), slope(q.f), 1e-6, `${name} d`);
    near(q.dd(x), slope(q.d), 1e-6, `${name} dd`);
    near(q.f(x), slope(q.F), 1e-6, `${name} F`);
  }));
});

test('the widest column of a limit works and a wider one fails', () => {
  const f = x => x * x / 2 + 1;
  [0.2, 0.5, 1].forEach(eps => {
    const { best } = state('limit-window', { eps });
    assert.ok(span(-1, 1, 400).every(t => Math.abs(f(2 + t * best) - 3) <= eps + 1e-9));
    assert.ok(span(-1, 1, 400).some(t => Math.abs(f(2 + t * best * 1.01) - 3) > eps));
  });
  assert.equal(state('limit-window', { fn: 'hole', eps: 0.3, delta: 0.3 }).fits, true);
  assert.equal(state('limit-window', { fn: 'wobble', eps: 0.5, delta: 0.02 }).fits, false);
});

test('secants, areas, and boxes agree with the formulas', () => {
  const s = state('secant-tangent', { a: 0.5, h: 0.75 });
  near(s.slope, 2 * 0.5 + 0.75);
  near(s.limit, 1);
  near(state('riemann', { fn: 'climb', a: 1, b: 5 }).exact, 124 / 24);
  near(state('accumulator', { x: PI }).area, 4);
  near(state('optimize-box', { cut: 2 }).volume, 128);
  near(state('optimize-box').most, 128, 1e-3);
  const box = state('product-rectangle', { step: 0.5 });
  near(box.total, (3 + box.gu) * (1.9 + box.gv) - 3 * 1.9);
  const ladder = state('related-ladder', { x: 3, speed: 1 });
  near(ladder.y, 4);
  near(ladder.drop, 0.75);
});

test('Taylor polynomials settle inside the radius of convergence and never beyond it', () => {
  near(state('taylor', { fn: 'runge', a: 1 }).radius, Math.SQRT2);
  near(state('taylor', { fn: 'log', a: 1 }).radius, 2);
  near(state('taylor', { fn: 'geometric', a: -1 }).radius, 2);
  ['geometric', 'log', 'runge'].forEach(fn => [-0.4, 0, 0.5].forEach(a => {
    const s = state('taylor', { fn, a, n: 20 });
    assert.ok(s.match > 0.7 * s.radius && s.match < 1.15 * s.radius, `${fn} ${a}: ${s.match} against ${s.radius}`);
  }));
  /* Closed forms of the coefficients. */
  near(state('taylor', { fn: 'runge', n: 4 }).newest, 1);
  assert.equal(state('taylor', { fn: 'runge', n: 5 }).newest, 0);
  near(state('taylor', { fn: 'sine', n: 5 }).newest, 1 / 120);
  near(state('taylor', { fn: 'log', n: 3 }).newest, 1 / 3);
  near(state('taylor', { fn: 'runge', n: 1, a: 1 }).newest, -0.5);
});

test('a figure that hides a letter, a wall, or a verdict hides it from the description too', () => {
  const say = (id, patch) => get(id).describe(state(id, patch));
  const shown = (id, patch) => get(id).readout.filter(r => !r.show || r.show(state(id, patch))).map(r => r.label).join(', ');
  assert.match(say('limit-window'), /around L = 3\.00 /);
  assert.match(say('limit-window', { letters: 'none' }), /around height 3\.00 .* from height 3\.00\./);
  assert.equal(shown('limit-window', { letters: 'none' }), 'Band, Column, Curve in the column');
  assert.equal(shown('limit-window'), '$\\varepsilon$, $\\delta$, Curve in the column');
  assert.match(say('taylor', { fn: 'log' }), /radius of convergence is 1\.00\./);
  assert.ok(!/radius/i.test(say('taylor', { fn: 'log', showRadius: false }) + shown('taylor', { fn: 'log', showRadius: false })));
  assert.equal(get('interval-halving').params.verdict.default, true);
  const [parts, solid] = [{ fn: 'log', share: 0.41 }, { region: 'ring', method: 'shell', t: 0.5 }];
  assert.match(say('parts-rectangle', parts), /up to x = 2\.72: 1\.00/);
  assert.match(say('parts-rectangle', { ...parts, amounts: false }), /up to x = 2\.72\. The part to the left/);
  assert.equal(shown('parts-rectangle', { ...parts, amounts: false }), '$x$, Rectangle $uv$');
  assert.match(say('washer', solid), / of 8\.38\.$/);
  assert.match(say('washer', { ...solid, amounts: false }), /Its area is 6\.28\.$/);
  assert.equal(shown('washer', { ...solid, amounts: false }), 'Area of the slice');
});

test('bounds on the partial sums always contain the limit', () => {
  for (let n = 1; n <= 40; n++) {
    [{ series: 'alternating' }, { series: 'squares' }, { series: 'geometric', r: 0.8 }, { series: 'geometric', r: -0.7 }].forEach(patch => {
      const s = state('series-sums', Object.assign({ n }, patch));
      assert.ok(s.low <= s.limit + 1e-12 && s.limit <= s.high + 1e-12, `${patch.series} ${n}`);
    });
  }
  assert.ok(Number.isNaN(state('series-sums', { series: 'geometric', r: 1.05 }).limit));
});

test('bars bound the integral from both sides, and the leftovers fit in one unit square', () => {
  [0.5, 1, 1.5, 3].forEach(p => [2, 9, 30].forEach(n => {
    const above = state('integral-test', { p, n });
    const below = state('integral-test', { p, n, side: 'below' });
    assert.ok(above.sum > above.integral && above.gap < 1);
    assert.ok(below.sum < below.integral);
    near(above.integral, simpson(x => Math.pow(x, -p), 1, n + 1), 1e-5);
  }));
});

test('Euler errors shrink in proportion to the step, so the drawn solutions are the true ones', () => {
  ['logistic', 'cooling', 'growth', 'ramp'].forEach(fn => {
    const [a, b] = [0.1, 0.05].map(h => state('slope-field', { fn, x0: 0, y0: 0.5, h }));
    near(a.endX, b.endX, 1e-6);
    const ratio = a.error / b.error;
    assert.ok(ratio > 1.8 && ratio < 2.25, `${fn}: ${ratio}`);
  });
  near(state('slope-field', { fn: 'ramp', x0: 1.4, y0: 0.4 }).error, 0, 1e-9);
  near(state('slope-field', { y0: 2 }).error, 0, 1e-9);
});

test('washers and shells give the same volume', () => {
  const totals = { dome: 8 * PI, bowl: 8 * PI, cone: 16 * PI / 3, ring: 8 * PI / 3 };
  Object.entries(totals).forEach(([region, volume]) => ['washer', 'shell'].forEach(method => {
    near(state('washer', { region, method }).total, volume, 1e-9, `${region} ${method}`);
    near(state('washer', { region, method, t: 1 }).volume, volume, 1e-9);
  }));
});

test('improper integrals approach their limits', () => {
  near(state('improper-tail', { p: 2, k: 6 }).area, 1, 1e-5);
  near(state('improper-tail', { p: 0.5, k: 6, end: 'zero' }).area, 2, 3e-3);
  assert.equal(state('improper-tail', { p: 1 }).total, Infinity);
  assert.equal(state('improper-tail', { p: 1, end: 'zero' }).total, Infinity);
  const s = state('improper-tail', { p: 1.5, k: 2 });
  near(s.area, simpson(x => Math.pow(x, -1.5), 1, 100, 20000), 1e-5);
  near(s.decade / state('improper-tail', { p: 1.5, k: 1 }).decade, s.growth, 1e-9);
});

test('substitution keeps every strip area; skipping the rescale changes the total', () => {
  ['square', 'linear', 'sine'].forEach(fn => {
    [0, 0.3, 0.7, 1].forEach(t => near(state('substitution', { fn, t }).total, state('substitution', { fn }).exact, 1e-9));
    assert.ok(Math.abs(state('substitution', { fn, t: 1, rescale: false }).total - state('substitution', { fn }).exact) > 0.05);
  });
  near(state('substitution').exact, simpson(x => 2 * x / (1 + x * x), 0, 2), 1e-9);
  near(state('substitution', { fn: 'linear' }).exact, simpson(x => 2 * Math.exp(-2 * x), 0, 2), 1e-9);
  near(state('substitution', { fn: 'sine' }).exact, simpson(x => Math.sin(x) ** 2 * Math.cos(x), 0, PI / 2), 1e-9);
});

test('the two integrals of integration by parts fill the rectangle', () => {
  const f = { log: Math.log, exp: x => x * Math.exp(x), trig: x => x * Math.cos(x) };
  const from = { log: 1, exp: 0, trig: 0 };
  Object.keys(f).forEach(fn => [0.2, 0.6, 1].forEach(share => {
    const s = state('parts-rectangle', { fn, share });
    near(s.udv + s.vdu, s.box, 1e-9);
    near(s.udv, simpson(f[fn], from[fn], s.x), 1e-8);
  }));
});

test('the squeeze and the error ratios hold', () => {
  span(0.02, 1, 50).forEach(theta => {
    const s = state('squeeze', { theta });
    assert.ok(s.lower < s.ratio && s.ratio < 1 && s.inner < s.sector && s.sector < s.outer);
  });
  near(state('linearize', { h: 0.4 }).error, 1.2 - Math.sqrt(1.4));
  near(state('linearize', { fn: 'exp', a: 0, h: 0.01 }).ratio, 4, 0.05);
  near(state('lhopital', { x: 1e-3 }).ratio, 0.5, 1e-3);
  near(state('lhopital', { fn: 'twice', x: 1e-3 }).slopes, 0.5, 1e-3);
  near(state('lhopital', { fn: 'fails', x: 1e-3 }).gap, 0.5, 1e-3);
});

test('sketched curves carry the signs they were built from', () => {
  const signs = get('sketch-strips').params.rise.options;
  assert.equal(new Set(signs).size, 16);
  signs.forEach(rise => signs.forEach(bend => {
    const s = state('sketch-strips', { rise, bend });
    const y = s.heights;
    assert.equal(y.length, 81);
    for (let i = 0; i < 80; i++) {
      const k = Math.floor(i / 20);
      assert.equal(y[i + 1] > y[i], rise[k] === '+', `${rise} ${bend} slope at ${i}`);
      if (i % 20) assert.equal(y[i + 1] - 2 * y[i] + y[i - 1] > 0, bend[k] === '+', `${rise} ${bend} bend at ${i}`);
    }
    /* A join is a corner exactly when the slope changes sign while moving away from zero on some side. */
    s.joins.forEach(j => {
      const [r0, r1, b0, b1] = [rise[j.x - 1], rise[j.x], bend[j.x - 1], bend[j.x]];
      assert.equal(j.corner, r0 !== r1 && (r0 === b0 || r1 !== b1), `${rise} ${bend} corner at ${j.x}`);
      assert.equal(j.kind, r0 === r1 ? 'inflection' : r0 === '+' ? 'max' : 'min');
    });
  }));
});

test('quadrature rules gain 2, 4, 4, and 16 per doubling on smooth functions', () => {
  ['exp', 'sine'].forEach(fn => Object.entries({ left: 2, mid: 4, trap: 4, simpson: 16 }).forEach(([rule, gain]) => {
    near(state('numeric-rules', { fn, rule, n: 32 }).factor, gain, 0.06 * gain, `${fn} ${rule}`);
  }));
  near(state('numeric-rules', { fn: 'root', rule: 'simpson', n: 32 }).factor, 2 ** 1.5, 0.02);
});

test('comparisons never contradict the true behavior of a series', () => {
  const truth = { rational: 'converges', root: 'converges', shifted: 'diverges', power: 'converges' };
  const terms = { rational: n => (3 * n + 1) / (n ** 3 + 2), root: n => 2 * Math.sqrt(n) / (n * n + 1), shifted: n => 1 / (n + 5) };
  Object.entries(truth).forEach(([series, fate]) => {
    const seen = new Set();
    span(0.5, 3, 10).forEach(p => seen.add(state('test-chooser', { series, p }).verdict));
    span(0.1, 0.95, 17).forEach(r => seen.add(state('test-chooser', { series, family: 'geometric', r }).verdict));
    seen.delete('undecided');
    assert.deepEqual([...seen], [fate], series);
  });
  Object.entries({ rational: 2, root: 1.5, shifted: 1 }).forEach(([series, p]) => near(terms[series](1e7) * 1e7 ** p, state('test-chooser', { series, p }).limit, 1e-4));
});

test('power series converge where the window says', () => {
  const at = (series, x) => state('power-series-window', { series, x });
  assert.deepEqual(['plain', 'over', 'squares'].map(k => [at(k, -1).converges, at(k, 1).converges]), [[false, false], [true, false], [true, true]]);
  near(at('plain', 0.5).last, at('plain', 0.5).sum, 1e-8);
  near(at('over', 0.5).last, at('over', 0.5).sum, 1e-8);
  near(at('squares', 0.5).last, at('squares', 0.5).sum, 1e-8);
  near(at('factorial', 1.5).last, Math.exp(1.5), 1e-12);
  near(at('squares', -1).sum, -PI * PI / 12, 1e-6);
  near(at('over', -1).sum, -Math.LN2);
});

test('after the index N every term of a convergent sequence stays in the band, and term N does not', () => {
  const a = { above: n => 1 + 2 / n, alternating: n => 1 + 2 * (-1) ** n / n, geometric: n => 1 - 2 * 0.8 ** n };
  Object.keys(a).forEach(seq => [0.02, 0.05, 0.1, 0.24, 0.8, 1.5].forEach(eps => {
    const { N } = state('sequence-band', { seq, eps });
    assert.ok(span(N + 1, N + 3000, 2999).every(n => Math.abs(a[seq](n) - 1) < eps), `${seq} ${eps}`);
    if (N) assert.ok(Math.abs(a[seq](N) - 1) >= eps - 1e-9, `${seq} ${eps}: N is not the least`);
  }));
  assert.equal(state('sequence-band', { eps: 0.1 }).N, 20);
  assert.equal(state('sequence-band', { eps: 0.1, pick: true, cut: 19 }).fits, false);
  assert.equal(state('sequence-band', { eps: 0.1, pick: true, cut: 20 }).fits, true);
  /* A band around 1 holds both values of the swinging sequence only when it is wider than 1. */
  assert.equal(state('sequence-band', { seq: 'swing', eps: 1 }).N, Infinity);
  assert.equal(state('sequence-band', { seq: 'swing', eps: 1.02 }).N, 0);
  assert.equal(state('sequence-band', { seq: 'climb', eps: 1.5 }).N, Infinity);
});

test('polar sectors close in on the exact areas', () => {
  Object.entries({ cardioid: 1.5 * PI, petal: PI / 2, spiral: 4 * PI / 3, pair: PI }).forEach(([curve, area]) => {
    near(state('polar-area', { curve, share: 1 }).exact, area, 1e-12, curve);
    const errors = [6, 24, 96].map(n => state('polar-area', { curve, share: 0.7, n })).map(s => Math.abs(s.sum - s.exact));
    assert.ok(errors[2] < errors[1] && errors[1] < errors[0], `${curve}: ${errors}`);
  });
  const s = state('polar-area', { curve: 'cardioid', share: 0.4 });
  near(s.exact, simpson(t => (1 + Math.cos(t)) ** 2 / 2, 0, s.theta), 1e-9);
  const pair = state('polar-area', { curve: 'pair', share: 0.3 });
  near(pair.exact, simpson(t => (9 * Math.sin(t) ** 2 - (1 + Math.sin(t)) ** 2) / 2, PI / 6, pair.theta), 1e-9);
});

test('chords approach the length of a curve; a staircase only approaches the curve', () => {
  near(state('arc-length').exact, PI);
  near(state('arc-length', { curve: 'power' }).exact, 14 / 3);
  near(state('arc-length', { curve: 'power', end: 0.5 }).exact, simpson(x => Math.sqrt(1 + x), 0, 1.5), 1e-9);
  near(state('arc-length', { curve: 'line', n: 1 }).error, 0);
  near(state('arc-length', { n: 1 }).total, 2 * Math.SQRT2);
  ['quarter', 'power'].forEach(curve => {
    const errors = [1, 2, 4, 8, 16, 32, 64].map(n => state('arc-length', { curve, n }).error);
    errors.forEach((e, i) => { assert.ok(e < 0); if (i) assert.ok(e / errors[i - 1] < 0.5, `${curve} ${i}`); });
  });
  Object.entries({ quarter: 4, power: 3 + 2 * Math.sqrt(3), line: 4 }).forEach(([curve, total]) => {
    const runs = [1, 4, 16, 64].map(n => state('arc-length', { curve, n, mode: 'stairs' }));
    runs.forEach((s, i) => { near(s.total, total, 1e-9, curve); if (i) assert.ok(s.stray < runs[i - 1].stray); });
    assert.ok(runs[3].stray < 0.07);
  });
  /* The sagitta of a chord that spans 45 degrees of a circle of radius 2. */
  near(state('arc-length', { n: 2 }).stray, 2 * (1 - Math.cos(PI / 8)), 1e-6);
});

test('halving keeps a sign change around the root and shrinks the interval by powers of two', () => {
  const roots = { square: Math.SQRT2, cosine: 0.7390851332151607, cubic: 2.1038034027355366, jump: 1.7 };
  Object.entries(roots).forEach(([fn, root]) => {
    let path = '';
    for (let i = 0; i <= 12; i++) {
      const s = state('interval-halving', { fn, path });
      near(s.width, 3 / 2 ** i);
      assert.ok(s.changes && s.lo <= root && root <= s.hi, `${fn} ${path}`);
      path += s.side;
    }
  });
  assert.equal(state('interval-halving', { path: 'R' }).changes, false);
  /* The function with the jump has no zero at all. */
  assert.ok(span(0, 3, 3000).every(x => Math.abs(x < 1.7 ? x / 2 - 1.6 : x / 2 + 0.3) > 0.7));
});

test('two strips and a corner account for the change of a rectangle, whatever the signs of the rates', () => {
  [[1, -0.5], [-1.2, -0.6], [0.7, 1.1], [-0.4, 0.9]].forEach(([rx, ry]) => {
    [1, 0.3, 0.01].forEach(dt => {
      const s = state('shrinking-rectangle', { rx, ry, dt });
      near(s.change, (4 + rx * dt) * (3 + ry * dt) - 12);
      near(s.mean - s.rate, rx * ry * dt);
    });
  });
  near(state('shrinking-rectangle').rate, 1);
});

test('mirrored points have reciprocal slopes', () => {
  ['exp', 'square', 'cubic', 'sine'].forEach(fn => {
    const s = state('inverse-tangent-slopes', { fn, a: 0.8 });
    near(s.slope * s.back, 1);
  });
  assert.equal(state('inverse-tangent-slopes', { fn: 'cubic', a: 0 }).back, Infinity);
});

/* One arrow press on the named knob: the change it makes to the parameters. */
function press(id, start, name, key, width = 340) {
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
    const moves = (id, start, name, key, param, by, eps = 1e-6) => near(press(id, start, name, key, width)(param), by, eps);
    moves('calculus.shrinking-rectangle', {}, 'Corner of the rectangle', 'ArrowRight', 'x', 0.1);
    moves('calculus.shrinking-rectangle', {}, 'Corner of the rectangle', 'ArrowUp', 'y', 0.1);
    moves('calculus.interval-halving', {}, 'First end of the interval', 'ArrowRight', 'a', 0.1);
    moves('calculus.arc-length', {}, 'End of the curve', 'ArrowLeft', 'end', -0.01);
    /* A knob that a change of function pushed to the edge answers the first press back. */
    moves('calculus.secant-tangent', { fn: 'exp' }, 'Point Q', 'ArrowLeft', 'q', -0.05);
    moves('calculus.linearize', { fn: 'exp' }, 'Where the estimate is used', 'ArrowLeft', 'x', -0.05);
    /* These knobs step in pixels, so the change depends on the scale of the plot. */
    [['calculus.product-rectangle', 'Corner of the rectangle', 'u', 'v'], ['calculus.product-rectangle', 'Corner after the growth', 'du', 'dv'], ['calculus.slope-field', 'Start of the solution', 'x0', 'y0']].forEach(([id, name, x, y]) => {
      assert.ok(press(id, {}, name, 'ArrowRight', width)(x) > 0.02, `${id} ${name} right`);
      assert.ok(press(id, {}, name, 'ArrowUp', width)(y) > 0.02, `${id} ${name} up`);
    });
  });
});

test('the secant settles by keyboard: the last stop before the merge meets the goal', () => {
  const settle = get('secant-tangent').goals.settle;
  const handle = MathWidgets.mount(null, 'calculus.secant-tangent', { width: 340 });
  const find = el => (el.attributes['aria-label'] === 'Point Q' && el.attributes.role === 'slider' ? el : el.children.reduce((hit, c) => hit || find(c), null));
  const knob = find(handle.el);
  let met = false;
  for (let i = 0; i < 40 && !met; i++) { knob.dispatch('keydown', { key: 'ArrowLeft' }); MotionKit.testClock.advance(1200); met = settle.check(handle.getState()); }
  assert.ok(met, 'the arrow keys never reach the goal');
  handle.destroy();
});
test('the sum has to come close on the interval from 1 to 5', () => {
  const { check, solution } = get('riemann').goals.close;
  assert.equal(check(state('riemann', { rule: 'mid', n: 40 })), true);
  /* A short interval has a small error with few strips. That does not count. */
  const short = state('riemann', { a: 1, b: 1.4, rule: 'mid', n: 4 });
  assert.ok(Math.abs(short.error) < 0.02);
  assert.equal(check(short), false);
  assert.equal(check(state('riemann', { a: 0.5, b: 5, rule: 'mid', n: 40 })), false);
  ['climb', 'hill', 'wave', 'decay'].forEach(fn => assert.equal(check(state('riemann', Object.assign({ fn, a: 3, b: 6 }, solution))), true, fn));
});
