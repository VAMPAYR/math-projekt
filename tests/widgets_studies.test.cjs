const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const IDS = ['assign', 'power-curve', 'anova', 'bootstrap', 'permutation'].map(name => `stat.${name}`);
function load() {
  const logged = [];
  const keep = (...a) => logged.push(a.join(' '));
  const context = { console: Object.assign({}, console, { error: keep, warn: keep }), Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/widgets/probability.js', 'js/widgets/studies.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return Object.assign(context, { logged });
}
const { MathWidgets, MotionKit, ProbabilityMath: PM, StudiesMath: SM, logged } = load();
const near = (a, b, eps = 1e-9, note = '') => assert.ok(Math.abs(a - b) <= eps, `${note} ${a} is not within ${eps} of ${b}`);
const range = n => Array.from({ length: n }, (_, i) => i);
const total = list => list.reduce((a, b) => a + b, 0);
const average = list => total(list) / list.length;
const spread = list => { const m = average(list); return Math.sqrt(total(list.map(v => (v - m) ** 2)) / (list.length - 1)); };
/* Simpson's rule: an independent check of every tail. */
function integrate(f, a, b, n = 4000) {
  const h = (b - a) / n;
  let t = f(a) + f(b);
  for (let i = 1; i < n; i++) t += f(a + i * h) * (i % 2 ? 4 : 2);
  return t * h / 3;
}
/* Parameters plus derived values, as a mounted widget computes them. */
function state(id, patch = {}) {
  const def = MathWidgets.get(id);
  const s = Object.assign(MathWidgets.defaults(def), patch);
  return Object.assign(s, def.derive(s));
}

test('the five figures register with the parameters, derived values, controls, and goals of the course', () => {
  assert.deepEqual(Array.from(MathWidgets.errors), []);
  const mine = Array.from(MathWidgets.list(), d => d.id).filter(id => id.startsWith('stat.')).sort();
  assert.deepEqual(mine, IDS.slice().sort());
  const contract = {
    'stat.assign': { start: { method: 'choice', n: 40, effect: 4 }, derived: ['imbalance', 'measured'], controls: ['method', 'n', 'sample'], goals: ['balanced', 'honest'] },
    'stat.power-curve': { start: { d: 0.5, n: 20, alpha: 0.05 }, derived: ['power', 'need'], controls: ['n', 'd', 'alpha'], goals: ['eighty', 'coin-flip'] },
    'stat.anova': { start: { gap: 1, noise: 3, n: 6 }, derived: ['msb', 'msw', 'F', 'p'], controls: ['gap', 'noise', 'n'], goals: ['clear', 'unity'] },
    'stat.bootstrap': { start: { stat: 'mean', draws: 1, level: 95 }, derived: ['se', 'lo', 'hi', 'value'], controls: ['stat', 'draws', 'sample'], goals: ['settled', 'bumpy'] },
    'stat.permutation': { start: { gap: 2, shuffles: 1 }, derived: ['observed', 'extreme', 'p'], controls: ['gap', 'shuffles', 'sample'], goals: ['rare', 'ordinary'] }
  };
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    const s = state(id);
    Object.entries(contract[id].start).forEach(([key, v]) => assert.equal(s[key], v, `${id} ${key}`));
    contract[id].derived.forEach(key => assert.ok(Number.isFinite(s[key]) && !(key in def.params), `${id} derives ${key}`));
    assert.deepEqual(Array.from(def.controls, c => c.id || c.key), contract[id].controls, id);
    assert.deepEqual(Object.keys(def.goals), contract[id].goals, id);
    Object.entries(def.params).forEach(([key, p]) => {
      assert.ok(p.label, `${id} ${key} has a label`);
      if (p.options) assert.ok(p.options.includes(p.default), `${id} ${key} starts at one of its options`);
    });
  });
});

test('assignment: choice adds a bias that more people do not remove, chance has none, and blocks match exactly', () => {
  const studies = {};
  range(400).forEach(i => ['choice', 'random', 'blocked'].forEach(method => [20, 40, 100, 200].forEach(n => {
    const key = `${method} ${n}`;
    (studies[key] = studies[key] || []).push(state('stat.assign', { method, n, seed: i + 1 }));
  })));
  const many = (method, n) => studies[`${method} ${n}`];
  [20, 100, 200].forEach(n => {
    many('blocked', n).forEach(s => { assert.equal(s.imbalance, 0); assert.equal(s.treated, n / 2); });
    many('random', n).forEach(s => { assert.equal(s.treated, n / 2); assert.equal(s.fitTreated + s.fitControl, n / 2); });
  });
  /* The usual size of the share gap after a random draw is 1 / sqrt(n - 1). */
  [20, 200].forEach(n => near(Math.sqrt(average(many('random', n).map(s => s.imbalance ** 2))) * Math.sqrt(n - 1), 1, 0.08, `n = ${n}`));
  near(average(many('random', 40).map(s => s.measured)), 4, 0.25);
  near(average(many('blocked', 40).map(s => s.measured)), 4, 0.15);
  /* Three quarters of the fit people join and a quarter of the others: a gap of 0.5 in the shares, worth 5 of the 10 points of the trait. */
  [40, 200].forEach(n => { near(average(many('choice', n).map(s => s.imbalance)), 0.5, 0.02); near(average(many('choice', n).map(s => s.measured)), 9, 0.25); });
  assert.ok(spread(many('blocked', 40).map(s => s.measured)) < 0.75 * spread(many('random', 40).map(s => s.measured)), 'blocking removes scatter');
  /* The derived numbers agree with the people on the screen, and a larger study keeps the first people. */
  const crowd = SM.assign(7, 60, 'choice');
  const s = state('stat.assign', { seed: 7, n: 60, effect: 2.5 });
  const group = side => crowd.filter(p => p.treated === side);
  near(s.measured, average(group(true).map(p => p.own + 2.5)) - average(group(false).map(p => p.own)), 1e-9);
  near(s.imbalance, average(group(true).map(p => Number(p.fit))) - average(group(false).map(p => Number(p.fit))), 1e-12);
  assert.deepEqual(crowd, SM.assign(7, 200, 'choice').slice(0, 60));
});

test('power matches the area of the normal curve outside the cutoffs, and the needed size is the smallest one', () => {
  const pdf = (z, m) => Math.exp(-((z - m) ** 2) / 2) / Math.sqrt(2 * Math.PI);
  const cut = { 0.01: 2.5758293035, 0.05: 1.9599639845, 0.1: 1.6448536270 };
  [[0.5, 20, 0.05], [0.5, 63, 0.05], [0.25, 252, 0.05], [0.1, 5, 0.1], [1.2, 9, 0.01], [0.3, 85, 0.05]].forEach(([d, n, alpha]) => {
    const m = d * Math.sqrt(n / 2);
    near(state('stat.power-curve', { d, n, alpha }).power, 1 - integrate(z => pdf(z, m), -cut[alpha], cut[alpha]), 1e-8, `d ${d}, n ${n}`);
  });
  near(SM.power(0.5, 0, 0.05), 0.05, 1e-12);
  /* Values from the sample size formula, rounded up. */
  assert.deepEqual([[0.5, 0.05], [0.25, 0.05], [0.4, 0.05], [0.2, 0.05], [0.8, 0.01]].map(([d, alpha]) => state('stat.power-curve', { d, alpha }).need), [63, 252, 99, 393, 37]);
  range(23).forEach(i => [0.01, 0.05, 0.1].forEach(alpha => {
    const d = 0.1 + 0.05 * i;
    const n = SM.needed(d, alpha);
    assert.ok(SM.power(d, n, alpha) >= 0.8 && SM.power(d, n - 1, alpha) < 0.8, `d ${d}, level ${alpha}: ${n}`);
  }));
});

test('F and p agree with the raw values, the closed form, and an integral of the density', () => {
  [[1, 3, 6], [2, 2, 6], [6, 0.5, 3], [0, 4, 9], [3.3, 4.7, 20]].forEach(([gap, noise, n]) => [1, 8].forEach(seed => {
    const s = state('stat.anova', { gap, noise, n, seed });
    const groups = SM.threeGroups(seed, n, gap, noise);
    groups.forEach((g, k) => { assert.equal(g.length, n); near(average(g), 10 + (k - 1) * gap, 1e-9); near(spread(g), noise, 1e-9); });
    const all = groups.flatMap(g => Array.from(g));
    const within = total(Array.from(groups, g => total(g.map(v => (v - average(g)) ** 2))));
    const between = total(all.map(v => (v - average(all)) ** 2)) - within;
    near(s.msb, between / 2, 1e-7);
    near(s.msw, within / (3 * n - 3), 1e-7);
    near(s.F, n * gap * gap / (noise * noise), 1e-9);
    const df = 3 * n - 3;
    /* With 2 degrees of freedom above, the tail of F has a closed form. */
    const closed = (1 + 2 * s.F / df) ** (-df / 2);
    near(s.p, closed, 1e-10 + 1e-8 * closed);
    near(SM.anova(groups).p, s.p, 1e-9);
  }));
  near(state('stat.anova', { gap: 2, noise: 2 }).F, 6, 1e-12);
  near(state('stat.anova', { gap: 2, noise: 4 }).F, 1.5, 1e-12);
  /* Other degrees of freedom, against the density built from gamma functions. */
  [[1.7, 3, 12], [2.6, 4, 7], [0.8, 5, 20]].forEach(([f, a, b]) => {
    const constant = Math.exp(PM.lnGamma((a + b) / 2) - PM.lnGamma(a / 2) - PM.lnGamma(b / 2)) * (a / b) ** (a / 2);
    near(SM.fTail(f, a, b), 1 - integrate(x => constant * x ** (a / 2 - 1) * (1 + a * x / b) ** (-(a + b) / 2), 0, f), 1e-4);
  });
  near(SM.fTail(2.3 ** 2, 1, 11), 2 * PM.tCdf(-2.3, 11), 1e-10);
});

test('the bootstrap agrees with the exact spread of the mean and the exact law of the median', () => {
  range(12).forEach(i => {
    const seed = i + 1;
    const values = Array.from(SM.original(seed));
    assert.equal(values.length, 12);
    values.forEach((v, k) => { near(v * 10, Math.round(v * 10), 1e-6); if (k) assert.ok(v - values[k - 1] > 1, 'values are apart'); });
    const byMean = state('stat.bootstrap', { seed, draws: 2000 });
    near(byMean.value, average(values), 1e-12);
    /* The mean of 12 draws with replacement has the spread of the 12 values over the root of 12. */
    const exact = Math.sqrt(average(values.map(v => (v - average(values)) ** 2)) / 12);
    near(byMean.se / exact, 1, 0.06, `seed ${seed}`);

    /* The median is the average of draws 6 and 7 in order. Their joint law on the ranks 1 to 12 follows from counting. */
    const byMedian = state('stat.bootstrap', { seed, draws: 2000, stat: 'median' });
    near(byMedian.value, (values[5] + values[6]) / 2, 1e-12);
    const upTo = k => total(range(7).map(j => j + 6).map(j => PM.binomPmf(j, 12, k / 12)));
    const law = [];
    for (let a = 1; a <= 12; a++) {
      let apart = 0;
      for (let b = a + 1; b <= 12; b++) {
        const p = 924 * ((a / 12) ** 6 - ((a - 1) / 12) ** 6) * (((13 - b) / 12) ** 6 - ((12 - b) / 12) ** 6);
        apart += p;
        law.push([(values[a - 1] + values[b - 1]) / 2, p]);
      }
      law.push([values[a - 1], upTo(a) - upTo(a - 1) - apart]);
    }
    near(total(law.map(q => q[1])), 1, 1e-9);
    const center = total(law.map(q => q[0] * q[1]));
    near(byMedian.se / Math.sqrt(total(law.map(q => q[1] * (q[0] - center) ** 2))), 1, 0.08, `median, seed ${seed}`);
    const possible = law.map(q => q[0]);
    SM.resampled(seed, 'median').forEach(v => assert.ok(possible.some(q => Math.abs(q - v) < 1e-9), `${v} is a possible median`));
  });
});

test('the percentile interval holds the stated share, and resamples accumulate', () => {
  ['mean', 'median'].forEach(stat => [80, 90, 95].forEach(level => {
    const s = state('stat.bootstrap', { stat, level, draws: 2000, seed: 3 });
    const list = Array.from(SM.resampled(3, stat));
    const below = list.filter(v => v < s.lo - 1e-9).length / 2000;
    const above = list.filter(v => v > s.hi + 1e-9).length / 2000;
    const tail = (1 - level / 100) / 2;
    assert.ok(below <= tail + 1e-9 && above <= tail + 1e-9, `${stat} ${level}`);
    if (stat === 'mean') { near(below, tail, 0.002); near(above, tail, 0.002); }
    assert.ok(s.lo < s.value && s.value < s.hi);
  }));
  const one = state('stat.bootstrap');
  assert.deepEqual([one.se, one.lo, one.hi], [0, one.latest, one.latest]);
  const values = SM.original(1);
  near(one.latest, average(Array.from(SM.resamples(1)[0], i => values[i])), 1e-12);
  near(state('stat.bootstrap', { draws: 10 }).se, spread(Array.from(SM.resampled(1, 'mean')).slice(0, 10)), 1e-12);
  assert.deepEqual([1, 2, 3, 4].map(q => SM.quantile([10, 20, 30, 50, 90], q / 4)), [20, 30, 50, 90]);
});

test('the permutation p value counts what it says and settles near the exact one', () => {
  /* Every way to give 8 of 16 places the label B. */
  const subsets = [];
  for (let mask = 0; mask < 65536; mask++) { let bits = 0; for (let m = mask; m; m &= m - 1) bits += 1; if (bits === 8) subsets.push(mask); }
  assert.equal(subsets.length, 12870);
  [[1, 0], [2, 1], [5, 2], [67, 2], [9, 4]].forEach(([seed, gap]) => {
    const values = Array.from(SM.twoGroups(seed, gap));
    const sum = total(values);
    const observed = average(values.slice(8)) - average(values.slice(0, 8));
    const s = state('stat.permutation', { seed, gap, shuffles: 2000 });
    near(s.observed, observed, 1e-9);
    const exact = subsets.filter(mask => { let b = 0; for (let i = 0; i < 16; i++) if (mask >> i & 1) b += values[i]; return Math.abs((2 * b - sum) / 8) >= Math.abs(observed) - 1e-9; }).length / 12870;
    near(s.p, exact, 4 * Math.sqrt(exact * (1 - exact) / 2000) + 1 / 2001, `seed ${seed}, gap ${gap}`);
    const counted = SM.shuffles(seed).slice(0, 100).filter(places => {
      assert.equal(new Set(places).size, 8);
      const b = average(Array.from(places, i => values[i]));
      const a = average(values.filter((_, i) => !places.includes(i)));
      return Math.abs(b - a) >= Math.abs(observed) - 1e-9;
    }).length;
    const early = state('stat.permutation', { seed, gap, shuffles: 100 });
    assert.equal(early.extreme, counted);
    near(early.p, (counted + 1) / 101, 1e-12);
  });
  /* The gap is added to every value of group B and to nothing else. */
  const [plain, moved] = [0, 3].map(gap => Array.from(SM.twoGroups(4, gap)));
  moved.forEach((v, i) => near(v - plain[i], i < 8 ? 0 : 3, 1e-12));
  /* Without an effect, p falls to 0.05 or below in about one sample in twenty. */
  near(range(300).filter(i => state('stat.permutation', { gap: 0, shuffles: 200, seed: i + 1 }).p <= 0.05).length / 300, 0.05, 0.03);
});

/* One state per goal that a learner can reach with the knobs and controls. */
const REACHED = {
  'stat.assign': { balanced: { method: 'blocked' }, honest: { method: 'blocked', n: 200 } },
  'stat.power-curve': { eighty: { n: 65 }, 'coin-flip': { n: 31 } },
  'stat.anova': { clear: { gap: 3 }, unity: { gap: 1.2 } },
  'stat.bootstrap': { settled: { draws: 1000 }, bumpy: { stat: 'median', draws: 2000 } },
  'stat.permutation': { rare: { gap: 4, shuffles: 1000 }, ordinary: { gap: 0, shuffles: 2000 } }
};
test('goals are reachable inside the parameter bounds and open at the start', () => {
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    assert.deepEqual(Object.keys(REACHED[id]), Object.keys(def.goals), id);
    Object.entries(REACHED[id]).forEach(([name, patch]) => {
      assert.equal(MathWidgets.goalMet({ named: name }, state(id), def.goals), false, `${id} ${name} is solved at the start`);
      assert.equal(MathWidgets.goalMet({ named: name }, state(id, patch), def.goals), true, `${id} ${name} is not reached`);
    });
  });
  /* The edges of the goals. */
  const met = (id, name, patch) => MathWidgets.goalMet({ named: name }, state(id, patch), MathWidgets.get(id).goals);
  assert.deepEqual([62, 63, 66, 67].map(n => met('stat.power-curve', 'eighty', { n })), [false, true, true, false]);
  assert.equal(met('stat.bootstrap', 'bumpy', { draws: 2000 }), false);
  assert.equal(met('stat.permutation', 'rare', { gap: 6, shuffles: 100 }), false);
  assert.equal(met('stat.permutation', 'ordinary', { gap: 0, shuffles: 100 }), false);
});

/* A random state: every parameter with a control or a knob, another sample, and values that only a card sets. */
const FIXED = { 'stat.assign': ['effect'], 'stat.power-curve': [], 'stat.anova': [], 'stat.bootstrap': ['level'], 'stat.permutation': [] };
function wander(id, next) {
  const out = {};
  Object.entries(MathWidgets.get(id).params).forEach(([key, p]) => {
    if (key === 'seed') out.seed = id === 'stat.anova' && next() < 0.5 ? 1 : 1 + Math.floor(next() * 99999);
    else if (p.options) out[key] = p.options[Math.floor(next() * p.options.length)];
    else if (key === 'draws' || key === 'shuffles') out[key] = [1, 10, 100, 1000, 2000][Math.floor(next() * 5)];
    else out[key] = Number(Math.min(p.max, p.min + p.step * Math.floor(next() * ((p.max - p.min) / p.step + 1))).toFixed(6));
  });
  return out;
}
test('"Show me" reaches every goal from any state a learner can leave behind', () => {
  const next = PM.rng(23, 1);
  const cases = { 'stat.assign': 250, 'stat.power-curve': 400, 'stat.anova': 120, 'stat.bootstrap': 40, 'stat.permutation': 60 };
  IDS.forEach(id => {
    const def = MathWidgets.get(id);
    Object.entries(def.goals).forEach(([name, goal]) => {
      assert.ok(goal.solution, `${id} ${name} has a solution`);
      [{}].concat(range(cases[id]).map(() => wander(id, next))).forEach(from => {
        const before = state(id, from);
        const patch = typeof goal.solution === 'function' ? goal.solution(before) : goal.solution;
        const note = `${id} ${name}: ${JSON.stringify(patch)} from ${JSON.stringify(from)}`;
        Object.entries(patch).forEach(([key, v]) => {
          const p = def.params[key];
          assert.ok(p, `${note} names a derived value`);
          assert.ok(!FIXED[id].includes(key), `${note} moves ${key}, which the learner cannot`);
          if (p.options) assert.ok(p.options.includes(v), `${note} leaves the options of ${key}`);
          else {
            assert.ok(Number.isFinite(v) && v >= p.min && v <= p.max, `${note} leaves the range of ${key}`);
            near((v - p.min) / p.step, Math.round((v - p.min) / p.step), 1e-6, `${note} is off the steps of ${key}`);
          }
        });
        assert.ok(MathWidgets.goalMet({ named: name }, state(id, Object.assign({}, from, patch)), def.goals), `${note} misses the goal`);
      });
    });
  });
});

test('from the start, "Show me" uses the one or two controls that a card is likely to offer', () => {
  const moved = (id, name, from = {}) => {
    const before = state(id, from);
    const goal = MathWidgets.get(id).goals[name];
    const patch = typeof goal.solution === 'function' ? goal.solution(before) : goal.solution;
    return Object.keys(patch).filter(key => patch[key] !== before[key]).sort();
  };
  assert.deepEqual(moved('stat.assign', 'honest'), ['method']);
  range(20).map(i => 0.25 + 0.05 * i).filter(d => d <= 1.2).forEach(d => assert.deepEqual(moved('stat.power-curve', 'eighty', { n: 5, d: Number(d.toFixed(2)) }), ['n'], `d = ${d}`));
  [0.2, 0.3, 0.4, 0.5].forEach(d => assert.deepEqual(moved('stat.power-curve', 'coin-flip', { d }), ['n'], `d = ${d}`));
  ['clear', 'unity'].forEach(name => assert.deepEqual(moved('stat.anova', name), ['gap']));
  ['rare', 'ordinary'].forEach(name => assert.deepEqual(moved('stat.permutation', name), ['gap', 'shuffles']));
});

test('every figure mounts at 340 and 700 px, on a short page too, and describes each state', () => {
  const next = PM.rng(5, 9);
  IDS.forEach(id => [340, 700].forEach(width => {
    const def = MathWidgets.get(id);
    const handle = MathWidgets.mount(null, id, { width });
    assert.ok(!handle.missing, `${id}: ${handle.reason}`);
    const start = MathWidgets.defaults(def);
    const ends = Object.entries(def.params).flatMap(([key, p]) => (p.options || [p.min, p.max]).map(v => Object.assign({}, start, { [key]: v })));
    const states = Object.values(REACHED[id]).map(patch => Object.assign({}, start, patch)).concat(ends, range(12).map(() => wander(id, next)));
    states.forEach((patch, i) => {
      if (width === 340) handle.limitHeight([0, 260, 200][i % 3]);
      handle.setState(patch, { animate: i % 2 ? 'glide' : null });
      MotionKit.testClock.advance(i % 2 ? 90 : 40);
      const s = handle.getState();
      const text = def.describe(s);
      assert.ok(text.length > 80 && !/undefined|NaN|Infinity|\[object|null/.test(text), `${id}: ${text}`);
      def.readout.filter(r => !r.show || r.show(s)).forEach(r => assert.ok(!/undefined|NaN|Infinity|null|\[object/.test(String(r.value(s))), `${id} ${r.label}`));
      const walk = el => {
        ['d', 'cx', 'cy', 'r', 'x', 'y', 'transform'].forEach(key => { const v = el.getAttribute && el.getAttribute(key); assert.ok(!/NaN|undefined|Infinity/.test(String(v)), `${id} draws ${key} = ${v}`); });
        (el.children || []).forEach(walk);
      };
      walk(handle.fig.root);
    });
    handle.destroy();
  }));
  assert.deepEqual(logged, []);
});

test('the pictures show the counts they stand for', () => {
  const circles = (id, params, hue) => {
    const handle = MathWidgets.mount(null, id, { width: 700, params });
    const out = [];
    const walk = el => { if (el.getAttribute && el.getAttribute('cx') && el.getAttribute('data-hue') === hue && el.getAttribute('fill') !== 'none') out.push(el); (el.children || []).forEach(walk); };
    walk(handle.fig.root);
    handle.destroy();
    return out;
  };
  /* Half of the people are fit; one more dot of each hue belongs to the legend. */
  assert.equal(circles('stat.assign', { n: 120 }, 'cobalt').length, 61);
  assert.equal(circles('stat.assign', { n: 120 }, 'persimmon').length, 61);
  const solid = circles('stat.power-curve', { n: 63 }, 'cobalt').filter(el => el.getAttribute('fill') === 'var(--hue)');
  assert.equal(solid.length, Math.round(100 * state('stat.power-curve', { n: 63 }).power) + 1);
  assert.equal(circles('stat.anova', { n: 9 }, 'cobalt').length, 27);
  /* Twelve dots for the sample; twelve for the resample and one for its mean on the axis. */
  assert.equal(circles('stat.bootstrap', { draws: 10 }, 'cobalt').length, 12);
  assert.equal(circles('stat.bootstrap', { draws: 10 }, 'persimmon').length, 13);
  /* Eight B labels before the shuffle and eight after it. */
  assert.equal(circles('stat.permutation', { shuffles: 10 }, 'persimmon').length, 16);
});
