const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
/* The files load without a DOM and without Three.js, as every site script must. */
function load() {
  const context = { console, Promise };
  context.window = context;
  vm.createContext(context);
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/sdk/lab3d.js', 'js/labs/finance_labs.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return context;
}
const site = load();
const M = site.FinanceLabs._math;
const all = [...site.FinanceLabs.definitions];
const lab = id => all.find(d => d.id === id);
const TAU = 2 * Math.PI;

const near = (a, b, eps = 1e-9, note = '') => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b} ${note}`);
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const norm = a => Math.hypot(...a);
const unit = a => a.map(x => x / norm(a));
const apply = (A, v) => A.map(row => dot(row, v));
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
function random(seed) {
  let a = seed;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* Composite Simpson rule. */
function integral(f, a, b, n = 2000) {
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
  return sum * h / 3;
}
/* State as a lab sees it: defaults, then derive. */
function stateOf(def, patch = {}) {
  const next = Object.assign({}, site.MathWidgets.defaults(def), patch);
  return Object.assign({}, next, def.derive(next));
}
const solve = (def, name, state) => { const x = def.goals[name].solution; return typeof x === 'function' ? x(state) : x; };

/* ================= Option surface ================= */
const market = [];
[60, 95, 100, 130].forEach(S => [0.1, 0.7, 2].forEach(tau => [0.12, 0.3, 0.6].forEach(vol => [0, 0.05].forEach(r => market.push([S, tau, vol, r])))));

test('the normal law matches its integral and its symmetry', () => {
  [-6, -3.2, -2.2 * Math.SQRT2, -1, 0, 0.4, 2, 3.2, 5].forEach(x => {
    near(M.below(x), 0.5 + integral(z => Math.exp(-z * z / 2) / Math.sqrt(TAU), 0, x), 1e-10, `x ${x}`);
    near(M.below(x) + M.below(-x), 1, 1e-14);
  });
});

test('a call minus a put is the share minus the discounted strike', () => {
  market.forEach(([S, tau, vol, r]) => {
    const [c, p] = ['call', 'put'].map(kind => M.option(kind, S, tau, vol, r));
    const bond = M.STRIKE * Math.exp(-r * tau);
    near(c.price - p.price, S - bond, 1e-9);
    near(c.delta - p.delta, 1, 1e-12);
    near(c.gamma, p.gamma, 1e-12);
    near(c.theta - p.theta, -r * bond, 1e-9);
  });
});

test('Delta, Gamma, and Theta are the slopes and the bend of the price surface', () => {
  market.forEach(([S, tau, vol, r]) => ['call', 'put'].forEach(kind => {
    const v = (a, b) => M.option(kind, a, b, vol, r).price;
    const q = M.option(kind, S, tau, vol, r);
    const [h, k] = [0.02, 1e-5];
    near(q.delta, (v(S + h, tau) - v(S - h, tau)) / (2 * h), 1e-5);
    near(q.gamma, (v(S + h, tau) - 2 * v(S, tau) + v(S - h, tau)) / (h * h), 1e-5);
    near(q.theta, -(v(S, tau + k) - v(S, tau - k)) / (2 * k), 1e-3);
  }));
});

test('the surface obeys the Black-Scholes equation', () => {
  market.forEach(([S, tau, vol, r]) => ['call', 'put'].forEach(kind => {
    const q = M.option(kind, S, tau, vol, r);
    near(q.theta + vol * vol * S * S * q.gamma / 2 + r * S * q.delta - r * q.price, 0, 1e-9);
  }));
});

test('the value is the discounted mean payoff under the risk-neutral law', () => {
  [[100, 1, 0.25, 0.04], [80, 0.5, 0.4, 0.02]].forEach(([S, tau, vol, r]) => {
    const end = z => S * Math.exp((r - vol * vol / 2) * tau + vol * Math.sqrt(tau) * z);
    const kink = (Math.log(M.STRIKE / S) - (r - vol * vol / 2) * tau) / (vol * Math.sqrt(tau));
    const mean = integral(z => (end(z) - M.STRIKE) * Math.exp(-z * z / 2) / Math.sqrt(TAU), kink, 12, 6000);
    near(M.option('call', S, tau, vol, r).price, Math.exp(-r * tau) * mean, 1e-7);
  });
});

test('the front edge is the payoff, and the surface runs into it', () => {
  range(21, i => 50 + 5 * i).forEach(S => {
    near(M.option('call', S, 0, 0.25, 0.04).price, Math.max(0, S - 100), 1e-12);
    near(M.option('put', S, 0, 0.25, 0.04).price, Math.max(0, 100 - S), 1e-12);
    near(M.option('call', S, 1e-8, 0.25, 0.04).price, Math.max(0, S - 100), 2e-3);
  });
});

test('heights stay in the box, and the axes convert back and forth', () => {
  ['call', 'put'].forEach(kind => Object.keys(M.SHOWN).forEach(show => [0, 0.01, 0.4, 2].forEach(tau => [50, 99, 100, 150].forEach(S => {
    const z = M.heightOf({ kind, show, vol: 0.25, rate: 0.04 }, S, tau);
    assert.ok(z >= 0 && z <= 2.1 + 1e-12, `${kind} ${show} ${S} ${tau}: ${z}`);
  }))));
  [50, 87, 150].forEach(S => near(M.spotAt(M.wideX(S)), S, 1e-12));
  [0, 0.3, 2].forEach(tau => near(M.lifeAt(M.deepY(tau)), tau, 1e-12));
});

/* ================= Volatility surface ================= */
const calm = { short: 0.2, long: 0.26, skew: -0.5, bend: 0.9 };

test('the slopes of total variance match small differences', () => {
  [calm, { short: 0.4, long: 0.2, skew: 0.6, bend: 2 }].forEach(s => [-0.45, -0.1, 0, 0.3].forEach(k => [0.2, 1, 1.9].forEach(T => {
    const h = 1e-4;
    const [a, b, c] = [-h, 0, h].map(d => M.smile(s, k + d, T));
    near(b.w1, (c.w - a.w) / (2 * h), 1e-5);
    near(b.w2, (c.w - 2 * b.w + a.w) / (h * h), 1e-3);
  })));
});

test('at the money the surface has the chosen level, and without bend it is flat across strikes', () => {
  [0.2, 0.6, 2].forEach(T => {
    near(M.smile(calm, 0, T).vol, M.levelAt(calm, T), 1e-12);
    [-0.5, 0.2, 0.5].forEach(k => near(M.smile(Object.assign({}, calm, { bend: 0 }), k, T).vol, M.levelAt(calm, T), 1e-12));
  });
  [0.1, 0.4].forEach(k => near(M.smile(Object.assign({}, calm, { skew: 0 }), k, 1).vol, M.smile(Object.assign({}, calm, { skew: 0 }), -k, 1).vol, 1e-12));
});

test('the implied density has total 1 and mean price F, and it is the normal law for a flat surface', () => {
  [[calm, 0.6], [{ short: 0.3, long: 0.2, skew: 0.3, bend: 1.2 }, 1.5]].forEach(([s, T]) => {
    near(integral(k => M.smile(s, k, T).density, -8, 8, 16000), 1, 1e-4);
    near(integral(k => Math.exp(k) * M.smile(s, k, T).density, -8, 8, 16000), 1, 1e-3);
  });
  const flat = { short: 0.3, long: 0.3, skew: 0, bend: 0 };
  [-0.4, 0, 0.35].forEach(k => near(M.smile(flat, k, 1).density, Math.exp(-((k + 0.045) ** 2) / (2 * 0.09)) / Math.sqrt(TAU * 0.09), 1e-12));
});

test('the implied density is the second strike derivative of the call price', () => {
  /* Undiscounted Black call on F = 1 with strike K = e^k. The density of ln(S/F) is K^2 C''(K). */
  const call = (s, K, T) => { const root2 = Math.sqrt(M.smile(s, Math.log(K), T).w); const d1 = -Math.log(K) / root2 + root2 / 2; return M.below(d1) - K * M.below(d1 - root2); };
  [calm, { short: 0.2, long: 0.26, skew: -0.7, bend: 3 }].forEach(s => [-0.4, -0.2, 0, 0.25].forEach(k => {
    const [K, h] = [Math.exp(k), 1e-3];
    near(K * (call(s, K + h, 0.6) - 2 * call(s, K, 0.6) + call(s, K - h, 0.6)) / (h * h), M.smile(s, k, 0.6).density, 2e-3, `k ${k}`);
  }));
});

test('the sufficient rule for a valid smile is respected, and each warning has a cause', () => {
  /* With eta^2 (1 + |rho|) <= 4 and theta phi (1 + |rho|) < 4 the density cannot turn negative. */
  [[-0.9, 1.4], [0, 1.9], [0.5, 1.6]].forEach(([skew, bend]) => assert.ok(M.auditOf({ short: 0.2, long: 0.26, skew, bend }).density >= 0));
  assert.ok(M.auditOf({ short: 0.2, long: 0.26, skew: -0.7, bend: 3 }).density < 0);
  assert.ok(M.auditOf(calm).term > 0);
  assert.ok(M.auditOf({ short: 0.6, long: 0.1, skew: -0.5, bend: 0.9 }).term < 0);
  /* A flat smile breaks the maturity rule exactly when T vol(T)^2 falls. */
  const s = { short: 0.6, long: 0.1, skew: 0, bend: 0 };
  [0.2, 0.5, 1, 1.9].forEach(T => { const h = 1e-4; near(M.termSlope(s, 0.2, T), ((T + h) * M.levelAt(s, T + h) ** 2 - (T - h) * M.levelAt(s, T - h) ** 2) / (2 * h), 1e-8); });
});

/* ================= Loss surface ================= */
test('the written slopes match small differences, and the basins are flat places', () => {
  Object.values(M.HILLS).forEach(hill => [[-1.3, 0.4], [0.2, -1], [1.7, 1.2]].forEach(([x, y]) => {
    const h = 1e-5;
    const [gx, gy] = hill.grad(x, y);
    near(gx, (hill.f(x + h, y) - hill.f(x - h, y)) / (2 * h), 1e-8);
    near(gy, (hill.f(x, y + h) - hill.f(x, y - h)) / (2 * h), 1e-8);
  }));
  const { f, grad } = M.HILLS.wells;
  [M.DEEP, M.HIGH, M.RIDGE].forEach(x => near(norm(grad(x, 0)), 0, 1e-10));
  assert.ok(f(M.DEEP, 0) < f(M.HIGH, 0) && f(M.HIGH, 0) < f(M.RIDGE, 0) && f(M.DEEP, 0) >= 0);
});

test('plain descent on the valley follows its closed form', () => {
  const [eta, n] = [0.6, 12];
  const { path: walk, lost } = M.descend('valley', 1.7, 1.2, eta, 0, n);
  assert.equal(lost, false);
  near(walk[n][0], 1.7 * (1 - 0.1 * eta) ** n, 1e-12);
  near(walk[n][1], 1.2 * (1 - 2 * eta) ** n, 1e-12);
});

test('steps settle below two over the stiffness and leave above it', () => {
  [['bowl', 2], ['valley', 1]].forEach(([shape, edge]) => {
    const below = M.descend(shape, 1.2, 1.2, edge - 0.05, 0, 60);
    assert.equal(below.lost, false);
    assert.ok(Math.abs(below.path[60][1]) < 0.06);
    assert.equal(M.descend(shape, 1.2, 1.2, edge + 0.05, 0, 60).lost, true);
  });
});

test('momentum helps in the valley, and in two basins it can carry the walk over the ridge', () => {
  const end = (shape, eta, beta, n) => { const w = M.descend(shape, 1.7, 1.2, eta, beta, n); const q = w.path[w.path.length - 1]; const goal = M.lowest(shape); return w.lost ? Infinity : Math.hypot(q[0] - goal[0], q[1] - goal[1]); };
  assert.ok(Math.min(...range(21, i => end('valley', 0.05 * (i + 1), 0, 20))) > 0.2, 'no plain step size is quick');
  assert.ok(end('valley', 0.8, 0.5, 20) < 0.05);
  assert.ok(end('wells', 0.3, 0, 60) > 2);
  assert.ok(end('wells', 0.45, 0.8, 60) < 0.15);
});

/* ================= Covariance ================= */
const settings = [];
[0, 0.3, 0.6, 0.95].forEach(shared => [0.2, 0.6, 1.2].forEach(volC => [false, true].forEach(against => settings.push([shared, volC, against]))));

test('main directions are unit, square to each other, and rebuild the covariance', () => {
  settings.forEach(q => {
    const { S, axes, root2 } = M.facts(...q);
    axes.forEach((a, i) => {
      near(norm(a.dir), 1, 1e-10);
      apply(S, a.dir).forEach((v, k) => near(v, a.value * a.dir[k], 1e-9));
      assert.ok(a.value > 0 && (i === 0 || a.value <= axes[i - 1].value));
      axes.slice(i + 1).forEach(b => near(dot(a.dir, b.dir), 0, 1e-9));
    });
    range(3, i => range(3, j => {
      near(dot(root2[i], root2.map(row => row[j])), S[i][j], 1e-9);
    }));
    near(axes.reduce((sum, a) => sum + a.value, 0), S[0][0] + S[1][1] + S[2][2], 1e-10);
  });
});

test('the cloud has exactly the drawn covariance, and a seed repeats it', () => {
  const { S, root2 } = M.facts(0.6, 0.6, false);
  const cloud = M.draws(3).map(z => apply(root2, z));
  range(3, i => {
    near(cloud.reduce((sum, p) => sum + p[i], 0) / M.DRAWS, 0, 1e-10);
    range(3, j => near(cloud.reduce((sum, p) => sum + p[i] * p[j], 0) / M.DRAWS, S[i][j], 1e-9));
  });
  const again = load().FinanceLabs._math.draws(3);
  assert.deepEqual(JSON.stringify(again), JSON.stringify(M.draws(3)));
  assert.notEqual(JSON.stringify(M.draws(4)), JSON.stringify(M.draws(3)));
});

test('the plane across a mix touches the ellipsoid at the risk of the mix', () => {
  const next = random(5);
  settings.forEach(q => {
    const { S, axes, root2 } = M.facts(...q);
    const w = unit(range(3, () => next() - 0.5));
    const risk = M.riskOf(S, w);
    assert.ok(risk <= Math.sqrt(axes[0].value) + 1e-12 && risk >= Math.sqrt(axes[2].value) - 1e-12);
    const touch = apply(S, w).map(v => v / risk);
    near(dot(touch, w), risk, 1e-10);
    /* The touching point is on the ellipsoid, and no other point of it reaches farther along w. */
    near(axes.reduce((sum, a) => sum + dot(touch, a.dir) ** 2 / a.value, 0), 1, 1e-8);
    range(200, () => unit(range(3, () => next() - 0.5))).forEach(u => assert.ok(dot(apply(root2, u), w) <= risk + 1e-12));
  });
});

test('independent assets have risks along the axes, and a shared cause gathers the variance', () => {
  const { axes } = M.facts(0, 0.6, false);
  [1, 0.8, 0.6].forEach((v, i) => { near(Math.sqrt(axes[i].value), v, 1e-12); near(Math.abs(axes[i].dir[i]), 1, 1e-12); });
  const shares = [0, 0.3, 0.6, 0.95].map(x => M.facts(x, 0.6, false).share);
  shares.slice(1).forEach((v, i) => assert.ok(v > shares[i]));
  /* Turning C around changes directions and no size. */
  M.facts(0.6, 0.6, false).axes.forEach((a, i) => near(a.value, M.facts(0.6, 0.6, true).axes[i].value, 1e-12));
});

test('the flat picture draws the outline of the same ellipsoid', () => {
  const { S, root2 } = M.facts(0.6, 0.6, false);
  const outline = M.flat.outline(S, 1);
  const next = random(9);
  const reach = a => Math.max(...outline.map(p => p[0] * Math.cos(a) + p[1] * Math.sin(a)));
  range(300, () => unit(range(3, () => next() - 0.5))).forEach(u => { const p = M.flat(apply(root2, u)); range(12, i => TAU * i / 12).forEach(a => assert.ok(p[0] * Math.cos(a) + p[1] * Math.sin(a) <= reach(a) + 2e-3)); });
  const v = unit([0.2, 0.75, 0.63]);
  M.flat.onSphere(M.flat(v), 1, v).forEach((x, i) => near(x, v[i], 1e-9));
});

/* ================= A knob on a surface ================= */
test('the line of sight meets the surface where the pointer is', () => {
  const f = (x, y) => 0.3 * x * x + 0.2 * y;
  const p = [0.7, -0.4, f(0.7, -0.4)];
  const hit = M.hitSurface([3, -6, 5], p, f, [-2, 2], [-2, 2]);
  hit.forEach((x, i) => near(x, p[i], 1e-9));
  assert.equal(M.hitSurface([3, -6, 5], [9, -6, 5], f, [-2, 2], [-2, 2]), null);
});

/* ================= Definitions ================= */
test('the four labs are registered, complete, and carry a 2D version', () => {
  assert.deepEqual(all.map(d => d.id), ['lab.option-surface', 'lab.vol-surface', 'lab.loss-landscape', 'lab.covariance']);
  all.forEach(d => {
    assert.equal(d.kind, '3d');
    ['build', 'fallback', 'describe', 'derive'].forEach(k => assert.equal(typeof d[k], 'function', `${d.id} ${k}`));
    const names = Object.keys(d.goals);
    assert.ok(names.length >= 2 && names.length <= 5);
    d.controls.forEach(c => { assert.ok(c.key || c.id, d.id); if (c.key) assert.ok(d.params[c.key], `${d.id} ${c.key}`); });
    const ids = d.controls.map(c => c.id || c.key);
    assert.equal(new Set(ids).size, ids.length, `${d.id} has two controls with one id`);
    Object.keys(d.derive(site.MathWidgets.defaults(d))).forEach(k => assert.ok(!(k in d.params), `${d.id} derives the parameter ${k}`));
  });
});

test('no goal is met at the start, and every solution works from any state', () => {
  const next = random(11);
  all.forEach(d => {
    const start = stateOf(d);
    const states = [start].concat(range(40, () => stateOf(d, Object.fromEntries(Object.entries(d.params).map(([k, p]) => {
      if (p.options) return [k, p.options[Math.floor(next() * p.options.length)]];
      if (typeof p.default === 'boolean') return [k, next() < 0.5];
      const raw = p.min + (p.max - p.min) * next();
      return [k, p.step ? Math.min(p.max, p.min + Math.round((raw - p.min) / p.step) * p.step) : raw];
    })))));
    Object.keys(d.goals).forEach(name => {
      assert.equal(!!d.goals[name].check(start), false, `${d.id} ${name} is met at the start`);
      states.forEach(s => {
        const patch = solve(d, name, s);
        Object.keys(patch).forEach(k => assert.ok(k in d.params, `${d.id} ${name} sets ${k}`));
        const bare = Object.fromEntries(Object.keys(d.params).map(k => [k, s[k]]));
        assert.ok(d.goals[name].check(stateOf(d, Object.assign(bare, patch))), `${d.id} ${name} fails from ${JSON.stringify(bare)}`);
      });
    });
  });
});

test('texts are finite in every corner, name the model, and use plain words', () => {
  all.forEach(d => {
    const corners = [{}].concat(Object.entries(d.params).flatMap(([k, p]) => (p.options || (typeof p.default === 'boolean' ? [true, false] : [p.min, p.max])).map(v => ({ [k]: v }))));
    corners.forEach(patch => {
      const s = stateOf(d, patch);
      const text = [d.describe(s)].concat(d.readout.map(r => r.value(s))).join(' ');
      assert.ok(!/NaN|Infinity|undefined|\u2014/.test(text), `${d.id} ${JSON.stringify(patch)}: ${text}`);
    });
    assert.match(d.describe(stateOf(d)), /model|made-up|stands for/);
    assert.doesNotMatch(JSON.stringify([d.title, Object.values(d.goals).map(g => g.prompt), d.describe(stateOf(d))]), /guarantee|profit|get rich|landscape/i);
  });
});
