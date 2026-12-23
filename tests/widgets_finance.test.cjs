const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = [
  'fin.payoff', 'fin.binomial-tree', 'fin.paths', 'fin.quadratic-variation', 'fin.bs-curve', 'fin.monte-carlo', 'fin.likelihood',
  'fin.autocorrelation', 'fin.convex', 'fin.kelly', 'fin.drawdown', 'fin.frontier', 'fin.factor-fit', 'fin.order-book', 'fin.execution',
  'fin.purged-split', 'fin.overfit', 'fin.regimes'
];
function load() {
  const logged = [];
  const context = { console: Object.assign({}, console, { error: (...a) => logged.push(a.join(' ')), warn: (...a) => logged.push(a.join(' ')) }), Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/finance.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { logged });
}
const context = load();
const { MathWidgets, MotionKit, FinanceMath: F, logged } = context;
const { PI, abs, sqrt, exp, log, pow, max, min, floor, round } = Math;
const near = (a, b, eps = 1e-9, note = '') => assert.ok(abs(a - b) <= eps, `${note} ${a} is not within ${eps} of ${b}`);
const range = n => Array.from({ length: n }, (_, i) => i);
const total = list => Array.from(list).reduce((a, b) => a + b, 0);
const mean = list => total(list) / list.length;
const spread = list => { const m = mean(list); return sqrt(mean(Array.from(list, v => (v - m) * (v - m)))); };
/* Parameters plus derived values, as a mounted widget computes them. */
function state(id, patch = {}) {
  const def = MathWidgets.get(id);
  const s = Object.assign(MathWidgets.defaults(def), patch);
  return Object.assign(s, def.derive ? def.derive(s) : {});
}
const met = (id, name, patch) => MathWidgets.goalMet({ named: name }, state(id, patch), MathWidgets.get(id).goals);
const storm = F.regimes(0.97, 1, 2.5, 1).chance;

/* One state per goal that a learner can reach with the knobs and controls. */
const REACHED = {
  'fin.payoff': { protect: { shares: 1, calls: 0, puts: 1 }, rebuild: { bonds: 1 }, flat: { shares: 1, calls: -1, puts: 1, bonds: -1 }, either: { puts: 2 } },
  'fin.binomial-tree': { even: { growth: 1 }, broken: { growth: 1.22 }, hope: { belief: 0.95 }, whole: { strike: 75 } },
  'fin.paths': { drag: { vol: 0.4 }, triple: { kind: 'brownian', t: 9 }, split: { vol: 0.55, t: 10 } },
  'fin.quadratic-variation': { long: { level: 11 }, settle: { level: 12 }, vanish: { kind: 'smooth', level: 11 } },
  'fin.bs-curve': { half: { spot: 93 }, expire: { tau: 0 }, share: { strike: 80, tau: 0.5, spot: 125 }, under: { kind: 'put', spot: 55 } },
  'fin.monte-carlo': { quarter: { n: 1600 }, smart: { method: 'control', n: 1800 }, waste: { payoff: 'square', method: 'antithetic' } },
  'fin.likelihood': { peak: { rate: 1.22 }, sharp: { n: 180 }, doubt: { n: 150, rate: 2 } },
  'fin.autocorrelation': {
    white: { phi: 0 }, walk: { phi: 1 }, cure: { view: 'pair', phi: 1, diff: true },
    match: { view: 'pair', phi: 1, seed: range(200).map(i => i + 1).find(seed => F.regress(F.memory(1, seed, 0), F.memory(1, seed, 1)).fit > 0.7) }
  },
  'fin.convex': {
    below: { shape: 'wavy' }, once: { mode: 'descent', step: 1, count: 1 }, diverge: { mode: 'descent', start: 1, step: 2.3, count: 3 },
    trap: { mode: 'descent', shape: 'wavy', start: 2.4, step: 0.15, count: 15 }, free: { mode: 'wall', wall: -0.5 }
  },
  'fin.kelly': { peak: { f: 0.2 }, zero: { f: 0.39 }, half: { f: 0.1 }, never: { p: 0.5 } },
  'fin.drawdown': { deeper: { bunch: 0.9 }, double: { bunch: 1, sharpe: 0.3 }, calm: { vol: 0.05, sharpe: 1.5 } },
  'fin.frontier': { least: { weight: 0.86 }, free: { corr: -1, weight: 0.67 }, useless: { corr: 0.6 }, three: { third: 0.2, weight: 0.8 } },
  'fin.factor-fit': { neutral: { hedge: 1 }, half: { noise: 4 }, index: { noise: 0.9 } },
  'fin.order-book': { touch: { side: 'sell', size: 50 * floor(F.book(100, 1)[0][0] / 50) }, ten: { spread: 10, size: 50 }, triple: { spread: 2, size: 4000 } },
  'fin.execution': { best: { horizon: 4 }, nervous: { vol: 2 }, patient: { order: 13 } },
  'fin.purged-split': { clean: { purge: true }, count: { purge: true, embargo: 2 }, edge: { purge: true, start: 0 }, scatter: { split: 'random', reach: 10 } },
  'fin.overfit': { coin: { trials: 20 }, mirage: { trials: 200 }, longer: { trials: 100, years: 7 } },
  'fin.regimes': { sure: { day: storm.findIndex(p => p > 0.97) }, torn: { day: storm.findIndex(p => p > 0.42 && p < 0.58) }, blind: { storm: 1 } }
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

test('every solution reaches its goal from any mix of options, any extreme setting, and every other solved state', () => {
  const wrong = [];
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    const mixes = Object.entries(def.params).filter(([, p]) => p.options).reduce((sets, [key, p]) => sets.flatMap(s => p.options.map(v => Object.assign({}, s, { [key]: v }))), [{}]);
    const ends = Object.entries(def.params).filter(([key, p]) => !p.options && Number.isFinite(p.min)).flatMap(([key, p]) => [p.min, p.max].map(v => ({ [key]: v })));
    Object.entries(def.goals).forEach(([name, goal]) => mixes.concat(Object.values(REACHED[id]), ends).forEach(start => {
      const patch = typeof goal.solution === 'function' ? goal.solution(state(id, start)) : goal.solution;
      const where = `${id} ${name} from ${JSON.stringify(start)}`;
      Object.entries(patch).forEach(([key, v]) => {
        const p = def.params[key];
        assert.ok(p, `${where}: no parameter ${key}`);
        if (typeof v === 'number') assert.ok(Number.isFinite(v) && (p.min === undefined || v >= p.min) && (p.max === undefined || v <= p.max), `${where}: ${key} = ${v}`);
      });
      if (!met(id, name, Object.assign({}, start, patch))) wrong.push(where);
    }));
  });
  assert.deepEqual(wrong, []);
});

test('every visible knob answers an arrow key at any figure size', () => {
  const knobs = el => (el.attributes && el.attributes.role === 'slider' && el.attributes['aria-label'] ? [el] : []).concat(...(el.children || []).map(knobs));
  let seen = 0;
  IDS.forEach(id => [342, 700].forEach(width => {
    const count = (() => { const h = MathWidgets.mount(null, id, { width }); const n = knobs(h.el).length; h.destroy(); return n; })();
    range(count).forEach(i => {
      const moved = ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown'].some(key => {
        const handle = MathWidgets.mount(null, id, { width });
        if (width === 342) handle.limitHeight(260);
        const knob = knobs(handle.el)[i];
        const hidden = String(knob.attributes['aria-hidden']) === 'true' || (knob.style && knob.style.display === 'none') || String(knob.attributes.tabindex) === '-1';
        const pick = () => JSON.stringify(MathWidgets.defaults(MathWidgets.get(id)), (k, v) => (k && k in handle.getState() ? handle.getState()[k] : v));
        const before = pick();
        knob.dispatch('keydown', { key });
        MotionKit.testClock.advance(1200);
        const after = pick();
        handle.destroy();
        return hidden || before !== after;
      });
      assert.ok(moved, `${id} knob ${i} at ${width}`);
      seen += 1;
    });
  }));
  assert.ok(seen >= 2 * IDS.length, `only ${seen} knobs`);
});

test('two-way knobs move by the stated step on their logarithmic scales', () => {
  const press = (id, width, start, name, key, read) => {
    const handle = MathWidgets.mount(null, id, { width });
    handle.setState(start, { animate: null });
    MotionKit.testClock.advance(1200);
    const find = el => (el.attributes['aria-label'] === name && el.attributes.role === 'slider' ? el : el.children.reduce((hit, c) => hit || find(c), null));
    find(handle.el).dispatch('keydown', { key });
    MotionKit.testClock.advance(1200);
    const out = read(handle.getState());
    handle.destroy();
    return out;
  };
  [342, 700].forEach(width => {
    assert.equal(press('fin.monte-carlo', width, { n: 1000 }, 'Number of draws', 'ArrowRight', s => s.n), 1258);
    assert.equal(press('fin.monte-carlo', width, { n: 1000 }, 'Number of draws', 'ArrowLeft', s => s.n), 794);
    assert.equal(press('fin.overfit', width, { trials: 100 }, 'Strategies tried', 'ArrowRight', s => s.trials), 126);
    assert.ok(press('fin.overfit', width, { trials: 1 }, 'Strategies tried', 'ArrowRight', s => s.trials) >= 1);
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
    const mixes = Object.entries(def.params).filter(([, p]) => p.options).reduce((sets, [key, p]) => sets.flatMap(s => p.options.map(v => Object.assign({}, s, { [key]: v }))), [{}]);
    const ends = Object.entries(def.params).filter(([, p]) => !p.options && Number.isFinite(p.min)).flatMap(([key, p]) => [p.min, p.max].map(v => ({ [key]: v })));
    mixes.forEach(mix => [{}].concat(width === 340 ? ends : []).forEach(end => check(Object.assign({}, start, mix, end))));
    /* A lesson card shortens the figure. */
    handle.limitHeight(260);
    Object.values(REACHED[id]).forEach(patch => check(Object.assign({}, start, patch)));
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

/* ---------- Options ---------- */

test('the normal law is accurate in the middle and in the tails', () => {
  near(F.normalCdf(0), 0.5, 1e-15);
  near(F.normalCdf(1.959963984540054), 0.975, 1e-12);
  near(F.normalCdf(-6) / 9.865876450376946e-10, 1, 1e-9);
  [2.1, 3.1, 3.2].forEach(x => near(F.normalCdf(x) + F.normalCdf(-x), 1, 1e-14));
  /* Both formulas for the tail agree where they meet. */
  near(F.normalCdf(2.2 * Math.SQRT2 + 1e-9), F.normalCdf(2.2 * Math.SQRT2 - 1e-9), 1e-10);
  near(F.normalCdf(1.3) - F.normalCdf(-0.4), F.simpson(F.normalPdf, -0.4, 1.3, 400), 1e-10);
  [1e-6, 0.05, 0.3, 0.5, 0.95, 0.9999].forEach(p => near(F.normalCdf(F.normalInv(p)), p, 1e-12));
});

test('Black-Scholes prices match known values, parity, and simple bounds', () => {
  near(F.blackScholes('call', 100, 100, 1, 0.2, 0.05).price, 10.450583572185565, 1e-9);
  near(F.blackScholes('put', 100, 100, 1, 0.2, 0.05).price, 5.573526022256971, 1e-9);
  [60, 95, 140].forEach(S => [80, 120].forEach(K => [0.1, 2].forEach(tau => [0.05, 0.6].forEach(vol => [0, 0.08].forEach(r => {
    const [c, p] = ['call', 'put'].map(kind => F.blackScholes(kind, S, K, tau, vol, r));
    near(c.price - p.price, S - K * exp(-r * tau), 1e-9, 'parity');
    near(c.delta - p.delta, 1, 1e-12);
    near(c.gamma, p.gamma, 1e-12);
    assert.ok(c.price >= max(0, S - K * exp(-r * tau)) - 1e-9 && c.price <= S);
    assert.ok(p.price >= max(0, K * exp(-r * tau) - S) - 1e-9 && p.price <= K * exp(-r * tau));
  })))));
});

test('the sensitivities are the slopes of the price, and the pricing equation holds', () => {
  [['call', 90, 100, 0.7, 0.3, 0.04], ['put', 115, 100, 1.4, 0.2, 0.06]].forEach(([kind, S, K, tau, vol, r]) => {
    const price = (x, t) => F.blackScholes(kind, x, K, t, vol, r).price;
    const v = F.blackScholes(kind, S, K, tau, vol, r);
    const h = 1e-3;
    near(v.delta, (price(S + h, tau) - price(S - h, tau)) / (2 * h), 1e-7);
    near(v.gamma, (price(S + 0.05, tau) - 2 * price(S, tau) + price(S - 0.05, tau)) / 0.0025, 1e-6);
    near(v.theta, -(price(S, tau + 1e-5) - price(S, tau - 1e-5)) / 2e-5, 1e-6);
    near(v.theta + 0.5 * vol * vol * S * S * v.gamma + r * S * v.delta - r * v.price, 0, 1e-9);
  });
});

test('at the end the price is the payoff, and the price is a discounted risk-neutral mean', () => {
  [70, 99, 130].forEach(S => ['call', 'put'].forEach(kind => {
    near(F.blackScholes(kind, S, 100, 0, 0.2, 0.05).price, F.payoff(kind, S, 100), 1e-12);
    near(F.blackScholes(kind, S, 100, 1e-7, 0.2, 0.05).price, F.payoff(kind, S, 100), 1e-4);
    const end = z => S * exp((0.05 - 0.02) + 0.2 * z);
    const kink = (log(100 / S) - 0.03) / 0.2;
    const value = exp(-0.05) * (F.simpson(z => F.payoff(kind, end(z), 100) * F.normalPdf(z), -10, kink, 2000) + F.simpson(z => F.payoff(kind, end(z), 100) * F.normalPdf(z), kink, 10, 2000));
    near(F.blackScholes(kind, S, 100, 1, 0.2, 0.05).price, value, 1e-7);
  }));
});

test('one step: the copy pays the same as the option in both outcomes', () => {
  const t = F.tree('call', 100, 100, 1.2, 0.8, 1.05, 1);
  near(t.q, 0.625);
  near(t.value[0][0], 0.625 * 20 / 1.05);
  const { shares, bond } = t.hold[0][0];
  near(shares, 0.5);
  near(shares * 120 + bond * 1.05, 20);
  near(shares * 80 + bond * 1.05, 0);
  near(shares * 100 + bond, t.value[0][0]);
});

test('many steps: the copy pays for itself, and backward pricing equals the discounted mean with q', () => {
  ['call', 'put'].forEach(kind => {
    const t = F.tree(kind, 100, 95, 1.15, 0.9, 1.02, 3);
    range(3).forEach(i => range(i + 1).forEach(j => {
      const { shares, bond } = t.hold[i][j];
      near(shares * t.price[i + 1][j + 1] + bond * 1.02, t.value[i + 1][j + 1], 1e-9);
      near(shares * t.price[i + 1][j] + bond * 1.02, t.value[i + 1][j], 1e-9);
      near(shares * t.price[i][j] + bond, t.value[i][j], 1e-9);
    }));
    near(F.expected(kind, 100, 95, 1.15, 0.9, 3, t.q) / pow(1.02, 3), t.value[0][0], 1e-9);
  });
  const [c, p] = ['call', 'put'].map(kind => F.tree(kind, 100, 95, 1.15, 0.9, 1.02, 3).value[0][0]);
  near(c - p, 100 - 95 / pow(1.02, 3), 1e-9);
});

test('fine trees approach Black-Scholes with an error that falls like one over the steps', () => {
  ['call', 'put'].forEach(kind => [90, 110].forEach(K => {
    const exact = F.blackScholes(kind, 100, K, 1, 0.25, 0.04).price;
    near(F.treePrice(kind, 100, K, 1, 0.25, 0.04, 800), exact, 0.01);
  }));
  const exact = F.blackScholes('call', 100, 100, 1, 0.2, 0.05).price;
  const [a, b] = [50, 200].map(n => abs(F.treePrice('call', 100, 100, 1, 0.2, 0.05, n) - exact));
  near(a / b, 4, 0.3);
});

test('the payoff builder keeps put-call parity at every end price and in the cost', () => {
  [80, 100, 120].forEach(strike => [40, 97, 160].forEach(end => {
    const left = state('fin.payoff', { shares: 1, calls: 0, puts: 1, bonds: 0, strike, end });
    const right = state('fin.payoff', { shares: 0, calls: 1, puts: 0, bonds: 1, strike, end });
    near(left.pays, right.pays, 1e-9);
    near(left.pays, max(end, strike), 1e-9);
    near(left.cost, right.cost, 1e-9);
  }));
});

test('an impossible bond breaks the tree: q leaves the unit interval and no price is shown', () => {
  const s = state('fin.binomial-tree', { growth: 1.25 });
  assert.ok(s.q > 1 && !s.fair);
  assert.match(MathWidgets.get('fin.binomial-tree').describe(s), /No fair price/);
  /* Your own chance changes the mean and leaves the price alone. */
  const [a, b] = [0.1, 0.9].map(belief => state('fin.binomial-tree', { belief }));
  assert.equal(a.price, b.price);
  assert.ok(b.believed > a.believed + 1);
});

/* ---------- Paths ---------- */

test('Brownian paths have independent steps with variance equal to time', () => {
  const paths = F.brownian(5, 4000, 10);
  near(mean(paths.map(p => p[10])), 0, 0.05);
  near(spread(paths.map(p => p[10])), 1, 0.03);
  near(spread(paths.map(p => p[4])), sqrt(0.4), 0.02);
  near(mean(paths.map(p => p[4] * (p[10] - p[4]))), 0, 0.03);
  const s = state('fin.paths', { t: 10, vol: 0.4 });
  near(s.median, 100, 1e-9);
  near(s.mean, 100 * exp(0.8), 1e-9);
  near(s.below, 0.5, 1e-9);
});

test('with finer steps the squares settle at one while the sizes grow by the square root of two', () => {
  const squares = range(40).map(seed => F.variation(F.wander('brownian', seed + 1), 12).square);
  near(mean(squares), 1, 0.01);
  near(spread(squares), sqrt(2 / 4096), 0.01);
  const sizes = range(40).map(seed => { const p = F.wander('brownian', seed + 1); return F.variation(p, 12).size / F.variation(p, 11).size; });
  near(mean(sizes), Math.SQRT2, 0.02);
  const smooth = level => F.variation(F.wander('smooth', 1), level);
  near(smooth(12).size, smooth(10).size, 1e-3);
  near(smooth(11).square / smooth(12).square, 2, 0.01);
});

/* ---------- Simulation, inference, series ---------- */

test('exact facts about the simulated payoffs match closed forms', () => {
  const call = F.simFacts('call');
  near(call.exact, F.blackScholes('call', 100, 100, 1, 0.2, 0.05).price, 1e-8);
  /* E[(S - K)^+ ^2] in closed form. */
  const [d1, d2] = [0.35, 0.15];
  const second = 1e4 * exp(0.04) * F.normalCdf(d1 + 0.2) - 2 * 1e4 * exp(-0.05) * F.normalCdf(d1) + 1e4 * exp(-0.1) * F.normalCdf(d2);
  near(call.sd, sqrt(second - call.exact * call.exact), 1e-6);
  assert.ok(call.pair < 0 && call.aid > 0.9);
  const square = F.simFacts('square');
  near(square.exact, 1, 1e-9);
  near(square.sd, sqrt(2), 1e-8);
  near(square.pair, 1, 1e-9);
  near(F.simFactor('square', 'antithetic'), sqrt(2), 1e-9);
});

test('the stated standard error is the spread that repeated simulations show', () => {
  ['call', 'square'].forEach(kind => ['plain', 'antithetic', 'control'].forEach(method => {
    const { exact, sd } = F.simFacts(kind);
    const ends = range(300).map(run => F.simRun(kind, method, 7, run + 10)[199]);
    const stated = sd * F.simFactor(kind, method) / sqrt(400);
    near(spread(ends) / stated, 1, 0.13, `${kind} ${method}`);
    near((mean(ends) - exact) / stated, 0, 0.25, `${kind} ${method}`);
  }));
});

test('the likelihood peaks at one over the mean, and its curvature is the information', () => {
  const [n, sum] = [40, 31];
  const best = n / sum;
  near(F.likelihood(best, n, sum), 0, 1e-12);
  near(F.score(best, n, sum), 0, 1e-12);
  near(F.score(0.8, n, sum), (F.likelihood(0.8 + 1e-5, n, sum) - F.likelihood(0.8 - 1e-5, n, sum)) / 2e-5, 1e-6);
  near(-(F.score(best + 1e-5, n, sum) - F.score(best - 1e-5, n, sum)) / 2e-5, n / (best * best), 1e-5);
  /* The stated standard error describes the scatter of the estimate over many samples. */
  const estimates = range(400).map(seed => 200 / total(F.waits(seed + 1)));
  near(spread(estimates) * sqrt(200), 1, 0.1);
});

test('memory fades by the factor phi, and two unrelated random walks often look related', () => {
  [-0.6, 0.5, 0.9].forEach(phi => {
    const first = mean(range(60).map(seed => F.correlogram(F.memory(phi, seed + 1, 0), 2)[1]));
    near(first, phi, 0.02, 'lag 1');
    const width = sqrt(mean(range(200).map(seed => mean(F.memory(phi, seed + 1, 0).map(v => v * v)))));
    near(width * sqrt(1 - phi * phi), 1, 0.04, 'lasting spread');
  });
  const share = make => range(200).filter(seed => abs(F.regress(make(seed + 1, 0), make(seed + 1, 1)).t) > 1.96).length / 200;
  assert.ok(share((seed, k) => F.memory(1, seed, k)) > 0.7);
  assert.ok(share((seed, k) => F.changes(F.memory(1, seed, k))) < 0.1);
  const line = F.regress([0, 1, 2, 3], [1, 3.1, 4.9, 7]);
  near(line.slope, 1.98, 1e-12);
  near(line.start, 1.03, 1e-12);
});

test('descent in the bowl multiplies the distance by one minus the step, and the wall has the price of its slope', () => {
  F.walkDown('bowl', 2, 0.3, 5).forEach((x, i) => near(x, 2 * pow(0.7, i), 1e-12));
  assert.equal(F.walkDown('bowl', 2, 2.5, 20).length, 3);
  [['bowl', 1.3], ['wavy', 2.4]].forEach(([shape, wall]) => {
    const w = F.walled(shape, wall);
    assert.ok(w.held);
    near(w.price, (F.walled(shape, wall + 1e-4).value - F.walled(shape, wall - 1e-4).value) / 2e-4, 1e-6);
  });
  const free = F.walled('bowl', -1);
  near(free.best, 0, 1e-9);
  assert.equal(free.price, 0);
  near(F.HILLS.wavy.slope(F.walled('wavy', -2.8).best), 0, 1e-9);
  range(20).forEach(i => assert.ok(F.chordGap('bowl', -2 + i / 10, 1 + i / 20) >= 0));
  assert.ok(F.chordGap('wavy', -2, 2) < -1);
});

/* ---------- Risk ---------- */

test('the best stake solves the growth problem, and overbetting loses all growth', () => {
  [[0.6, 1], [0.45, 2], [0.7, 0.5]].forEach(([p, b]) => {
    const best = F.bestStake(p, b);
    near(best, p - (1 - p) / b, 1e-12);
    range(97).forEach(i => assert.ok(F.growth(i / 100, p, b) <= F.growth(best, p, b) + 1e-12));
    near(F.growth(F.breakStake(p, b), p, b), 0, 1e-9);
    assert.ok(F.breakStake(p, b) > best);
  });
  near(F.growth(0.2, 0.6, 1), 0.020136, 1e-6);
  near(F.growth(0.1, 0.6, 1) / F.growth(0.2, 0.6, 1), 0.75, 0.01);
  assert.equal(F.bestStake(0.5, 1), 0);
  /* The average of log wealth over many players follows the growth rate. */
  const ends = F.wealth(3, 3000, 0.2, 0.6, 1).map(row => row[F.BETS]);
  near(mean(ends) * Math.LN10 / F.BETS, F.growth(0.2, 0.6, 1), 1e-3);
});

test('bunching changes the drawdown and nothing else', () => {
  [1, 2, 3].forEach(seed => {
    const [a, b] = [0, 1].map(bunch => Array.from(F.weekly(1.2, 0.2, bunch, seed)));
    a.slice().sort((x, y) => x - y).forEach((v, i) => near(v, b.slice().sort((x, y) => x - y)[i], 1e-12));
    near(mean(b) / spread(b) * sqrt(52), 1.2, 1e-9);
    const [ea, eb] = [a, b].map(F.equity);
    near(ea.end, eb.end, 1e-6);
    assert.ok(eb.worst > 1.5 * ea.worst);
  });
  const e = F.equity([0.1, -0.5, 0.2, 1]);
  near(e.worst, 0.5, 1e-12);
  assert.deepEqual([e.top, e.trough], [1, 2]);
  near(F.regain(0.5), 1);
  near((1 - 0.2) * (1 + F.regain(0.2)), 1, 1e-12);
});

test('the calmest mix is the lowest point of the frontier, and perfect opposites cancel', () => {
  [[0.1, 0.2, 0.2], [0.12, 0.2, -0.5], [0.2, 0.1, 0.1]].forEach(([a, b, rho]) => {
    const w = F.calmest(a, b, rho);
    range(101).forEach(i => assert.ok(F.mix(w, 0, a, b, rho).risk <= F.mix(i / 100, 0, a, b, rho).risk + 1e-12));
    near(pow(F.mix(w, 0, a, b, rho).risk, 2), a * a * b * b * (1 - rho * rho) / (a * a + b * b - 2 * rho * a * b), 1e-12);
  });
  near(F.mix(2 / 3, 0, 0.1, 0.2, -1).risk, 0, 1e-9);
  near(F.mix(0.3, 0, 0.1, 0.2, 1).risk, 0.17, 1e-12);
  /* A mix helps as long as the correlation is below the ratio of the risks. */
  assert.ok(F.calmest(0.1, 0.2, 0.49) < 1);
  assert.equal(F.calmest(0.1, 0.2, 0.5), 1);
});

test('market risk and own risk add as squares in the drawn sample', () => {
  const { f, e } = F.factorDraw(4);
  near(mean(f), 0, 1e-12);
  near(mean(f.map((v, i) => v * e[i])), 0, 1e-12);
  const held = f.map((v, i) => 0.7 * 4 * v + 3 * e[i]);
  near(pow(spread(held), 2), pow(2.8, 2) + 9, 1e-9);
  const s = state('fin.factor-fit', { beta: 0.7 });
  near(s.risk, spread(held), 1e-9);
  near(F.regress(f.map(v => 4 * v), held).slope, 0.7, 1e-9);
  near(F.regress(f, held).fit, s.fit, 1e-9);
  near(state('fin.factor-fit', { hedge: 1 }).risk, 3, 1e-12);
});

/* ---------- Trading ---------- */

test('an order pays exactly the levels it takes, and large orders follow a square-root law', () => {
  const [bids, asks] = F.book(100, 3);
  [bids, asks].forEach(side => assert.ok(total(side) >= 5000));
  const f = F.fill([100, 200, 300], 2, 250);
  assert.deepEqual(Array.from(f.taken), [100, 150, 0]);
  near(f.average, (100 * 2 + 150 * 3) / 250, 1e-12);
  assert.equal(f.used, 2);
  range(50).forEach(i => { const q = 100 * (i + 1); const g = F.fill(asks, 2, q); assert.equal(total(g.taken), q); assert.ok(g.average <= g.last + 1e-12 && g.average >= 2); });
  /* Mean over many books against the law drawn in the figure. */
  [1000, 3000, 5000].forEach(q => {
    const cost = mean(range(300).map(seed => F.fill(F.book(100, seed + 1)[1], 2, q).average));
    near(cost, 2 + 2 / 3 * sqrt(2 * q / 100) - 1, 0.12);
  });
});

test('the best horizon balances impact and timing risk', () => {
  [[8, 1, 1, 0.5], [14, 0.7, 1.4, 0.2]].forEach(([q, k, vol, a]) => {
    const best = F.bestHorizon(q, k, vol, a);
    const { hurry, wait } = F.tradeCost(best, q, k, vol, a);
    near(hurry, wait, 1e-9);
    near(hurry + wait, 2 * sqrt(k * q * a) * vol, 1e-9);
    range(100).forEach(i => { const c = F.tradeCost(0.1 + i / 5, q, k, vol, a); assert.ok(c.hurry + c.wait >= hurry + wait - 1e-12); });
  });
  near(F.bestHorizon(8, 1, 2, 0.5), 2, 1e-12);
});

/* ---------- Validation ---------- */

test('purging removes exactly the rows whose labels overlap a validation label', () => {
  assert.equal(F.splitRows('block', 40, 5, 2, true, 1).train, 78);
  ['block', 'random'].forEach(kind => [0, 37, 90].forEach(start => [1, 4, 10].forEach(h => [0, 3].forEach(e => {
    const { status, train, leak, purged, embargo } = F.splitRows(kind, start, h, e, true, 5);
    const held = range(100).filter(i => status[i] === 'check');
    assert.equal(held.length, 10);
    status.forEach((v, i) => {
      if (v === 'check') return;
      /* Labels read the prices i, ..., i + h. */
      const shares = held.some(j => range(h + 1).some(k => i + k >= j && i + k <= j + h));
      const after = held.some(j => i > j + h && i <= j + h + e);
      assert.equal(v, shares ? 'purged' : after ? 'embargo' : 'train', `${kind} ${start} ${h} ${e} row ${i}`);
    });
    assert.equal(train + purged + embargo, 90);
    assert.equal(leak, 0);
    const open = F.splitRows(kind, start, h, e, false, 5);
    assert.equal(open.leak, purged);
    if (kind === 'block' && start === 37) assert.deepEqual([purged, embargo], [2 * h, e]);
  }))));
});

test('the expected best of many skill-free tests matches exact values and the simulation', () => {
  near(F.expectedMax(1), 0);
  near(F.expectedMax(2), 1 / sqrt(PI), 1e-9);
  near(F.expectedMax(3), 1.5 / sqrt(PI), 1e-9);
  near(F.expectedMax(100), 2.50759, 1e-4);
  const years = 4;
  const best = range(80).map(seed => { const list = F.leaders(seed + 1, 20, years, 0); return F.trial(seed + 1, list[19], years, 0); });
  near(mean(best.map(t => t.back)) * sqrt(years), F.expectedMax(20), 0.16);
  near(mean(best.map(t => t.live)) * sqrt(years), 0, 0.35);
  near(F.falseAlarm(20), 1 - pow(0.95, 20), 1e-12);
  near(F.bar(1), 1.6448536269514722, 1e-9);
  /* With the strict bar, the whole search raises a false alarm in just under 5 percent of all cases. */
  [5, 200].forEach(m => { const alarm = 1 - pow(F.normalCdf(F.bar(m)), m); assert.ok(alarm <= 0.05 && alarm > 0.048); });
});

test('leaders name the best backtest of every prefix', () => {
  const list = F.leaders(18, 60, 3, 0.4);
  range(60).forEach(m => {
    const scores = range(m + 1).map(k => F.trial(18, k, 3, 0.4).back);
    assert.equal(scores[list[m]], max(...scores));
  });
});

test('the filter equals the sum over all hidden histories, and learns nothing from equal volatilities', () => {
  const [stay, calm, wild] = [0.9, 1, 2.5];
  const { returns, chance, forecast } = F.regimes(stay, calm, wild, 9);
  const days = 9;
  let [all, stormy] = [0, 0];
  range(1 << days).forEach(code => {
    let weight = 0.5;
    range(days).forEach(i => {
      const now = (code >> i) & 1;
      if (i) weight *= now === ((code >> (i - 1)) & 1) ? stay : 1 - stay;
      const vol = now ? wild : calm;
      weight *= F.normalPdf(returns[i] / vol) / vol;
    });
    all += weight;
    if ((code >> (days - 1)) & 1) stormy += weight;
  });
  near(chance[days - 1], stormy / all, 1e-12);
  const ahead = stay * chance[days - 1] + (1 - stay) * (1 - chance[days - 1]);
  near(forecast[days], sqrt(ahead * wild * wild + (1 - ahead) * calm * calm), 1e-12);
  F.regimes(0.97, 1.3, 1.3, 2).chance.forEach(p => near(p, 0.5, 1e-12));
  /* Days with a stated chance near 80% are stormy about 80% of the time. */
  const days80 = range(150).flatMap(seed => { const r = F.regimes(0.95, 1, 2.5, seed + 1); return r.chance.flatMap((p, i) => (i > 40 && p > 0.75 && p < 0.85 ? [r.truth[i]] : [])); });
  near(mean(days80), 0.8, 0.05);
});

test('with `ahead` off, a figure draws and tells only what the learner has reached', () => {
  /* The width of every clipped path of a mounted figure, in drawing order. */
  const widths = (id, start) => {
    const handle = MathWidgets.mount(null, id, { width: 340 });
    handle.setState(start, { animate: null });
    MotionKit.testClock.advance(1200);
    const found = [];
    const walk = el => {
      if (el.attributes['clip-path'] && el.attributes.d) {
        const xs = el.attributes.d.match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2 === 0);
        found.push(max(...xs) - min(...xs));
      }
      el.children.forEach(walk);
    };
    walk(handle.el);
    handle.destroy();
    return found;
  };
  const tell = (id, patch) => MathWidgets.get(id).describe(state(id, patch));
  /* Each curve ends at the present value: a share of the full width. */
  const ends = (id, index, key, value, share) => {
    const whole = widths(id, { [key]: value })[index];
    near(widths(id, { [key]: value, ahead: false })[index], share * whole, 3, id);
  };
  ends('fin.kelly', 2, 'f', 0.1, 0.1 / 0.995);
  ends('fin.kelly', 2, 'f', 0.5, 0.5 / 0.995);
  ends('fin.order-book', 1, 'size', 2500, 0.5);
  ends('fin.execution', 2, 'horizon', 5, 0.47);

  assert.match(tell('fin.kelly', { f: 0.1 }), /greatest at the fraction 0\.20/);
  assert.doesNotMatch(tell('fin.kelly', { f: 0.1, ahead: false }), /greatest/);
  assert.equal(MathWidgets.get('fin.kelly').readout.filter(r => !r.show || r.show(state('fin.kelly', { ahead: false }))).length, 2);
  assert.doesNotMatch(tell('fin.order-book', { ahead: false }), /square root/);
  assert.doesNotMatch(tell('fin.execution', { ahead: false }), /least|equal/);

  /* The limit of the squares appears once the path has 512 steps, on a scale that does not tell it. */
  assert.match(tell('fin.quadratic-variation', { level: 2 }), /settles near 1/);
  assert.doesNotMatch(tell('fin.quadratic-variation', { level: 8, ahead: false }), /settles/);
  assert.match(tell('fin.quadratic-variation', { level: 9, ahead: false }), /settles near 1/);

  /* The tree keeps its payoffs and drops every value that they determine. */
  assert.match(tell('fin.binomial-tree', { steps: 2, up: 1.1, down: 0.9, growth: 1.02 }), /costs 7\.27/);
  assert.match(tell('fin.binomial-tree', { steps: 2, up: 1.1, down: 0.9, growth: 1.02, ahead: false }), /at the end only: 21\.00, 0\.00, 0\.00,/);
  assert.doesNotMatch(tell('fin.binomial-tree', { steps: 2, up: 1.1, down: 0.9, growth: 1.02, ahead: false }), /costs|weight q/);
  assert.doesNotMatch(tell('fin.frontier', { ahead: false }), /calmest/);
  assert.match(tell('fin.frontier', {}), /calmest mix/);

  /* Without a mark at the best value, a stake or a horizon close to it counts. */
  assert.equal(met('fin.kelly', 'peak', { f: 0.18 }), false);
  assert.equal(met('fin.kelly', 'peak', { f: 0.18, ahead: false }), true);
  assert.equal(met('fin.kelly', 'peak', { f: 0.17, ahead: false }), false);
  assert.equal(met('fin.execution', 'best', { horizon: 3.7 }), false);
  assert.equal(met('fin.execution', 'best', { horizon: 3.7, ahead: false }), true);
});

test('a seed always gives the same picture, and a new run changes it', () => {
  const fresh = load().FinanceMath;
  [[1, 2]].forEach(([a, b]) => {
    assert.deepEqual(Array.from(fresh.memory(0.8, a, 0)), Array.from(F.memory(0.8, a, 0)));
    assert.deepEqual(Array.from(fresh.trial(a, 3, 2, 0).line), Array.from(F.trial(a, 3, 2, 0).line));
    assert.notEqual(F.memory(0.8, a, 0)[5], F.memory(0.8, b, 0)[5]);
  });
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    if (!def.params.seed) return;
    const button = def.controls.find(c => c.id === 'sample');
    assert.ok(button, `${id} offers a new run`);
    assert.notEqual(button.set(state(id)).seed, state(id).seed);
  });
});

test('random figures name themselves as models and promise nothing', () => {
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    const words = [def.title, def.describe(state(id))].concat(Object.values(def.goals).map(g => g.prompt), def.controls.map(c => String(c.label))).join(' ');
    assert.ok(!/guarantee|sure profit|risk-free profit|you will earn|beat the market/i.test(words), id);
    assert.ok(!/\u2014/.test(words), `${id} has an em dash`);
  });
  ['fin.payoff', 'fin.paths', 'fin.bs-curve', 'fin.kelly', 'fin.frontier', 'fin.factor-fit', 'fin.execution'].forEach(id => assert.match(MathWidgets.get(id).describe(state(id)), /model/, id));
});
