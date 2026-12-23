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
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/sdk/lab3d.js', 'js/labs/mechanics_labs.js', 'js/labs/relativity_labs.js', 'js/labs/quantum_labs.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return context;
}
const site = load();
const M = site.MechanicsLabs._math;
const S = site.RelativityLabs._math;
const Q = site.QuantumLabs._math;
const all = [site.MechanicsLabs, site.RelativityLabs, site.QuantumLabs].flatMap(x => [...x.definitions]);
const lab = id => all.find(d => d.id === id);
const DEG = Math.PI / 180;
const TAU = 2 * Math.PI;

const near = (a, b, eps = 1e-9, note = '') => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b} ${note}`);
const close = (p, q, eps = 1e-9, note = '') => q.forEach((x, i) => near(p[i], x, eps, note));
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const norm = a => Math.hypot(...a);
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const unit = a => a.map(x => x / norm(a));
/* A small repeatable generator, so a failure can be reproduced. */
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
/* State as a lab sees it: defaults, the constrain rule, then derive. */
function stateOf(def, patch = {}) {
  const base = site.MathWidgets.defaults(def);
  let next = Object.assign({}, base, patch);
  if (def.constrain) next = def.constrain(next, patch, base) || next;
  return Object.assign({}, next, def.derive ? def.derive(next) : {});
}
const bare = state => def => Object.fromEntries(Object.keys(def.params).map(k => [k, state[k]]));
const solve = (def, name, state) => { const x = def.goals[name].solution; return typeof x === 'function' ? x(state) : x; };

/* ================= Mechanics ================= */
test('a torque-free body keeps its energy and its angular momentum', () => {
  Object.keys(M.SPIN_AXES).forEach(axis => [0, 2, 10].forEach(nudge => {
    const run = M.thrown(axis, nudge);
    const first = run.path[0];
    const [L0, E0] = [M.apply(first.R, first.L), M.spinEnergy(M.BOOK_INERTIA, first.L)];
    close(L0, [0, 0, run.size], 1e-12);
    run.path.filter((_, i) => i % 50 === 0).forEach(({ R, L }) => {
      close(M.apply(R, L), L0, 1e-10 * run.size, `${axis} ${nudge}`);
      near(M.spinEnergy(M.BOOK_INERTIA, L), E0, 2e-7 * E0, `${axis} ${nudge}`);
      M.multiply(M.transpose(R), R).forEach((row, i) => row.forEach((x, j) => near(x, i === j ? 1 : 0, 1e-10)));
    });
  }));
});

test('the motion obeys the Euler equations', () => {
  const I = M.BOOK_INERTIA;
  const { path } = M.thrown('middle', 5);
  const h = 1 / 120;
  [100, 333, 700].forEach(n => [0, 1, 2].forEach(i => {
    const [j, k] = [(i + 1) % 3, (i + 2) % 3];
    const w = path[n].L.map((x, a) => x / I[a]);
    const at = d => path[n + d].L[i];
    const rate = (8 * (at(1) - at(-1)) - (at(2) - at(-2))) / (12 * h);
    near(rate + (I[k] - I[j]) * w[j] * w[k], 0, 2e-5, `component ${i}`);
  }));
});

test('only the middle axis turns over, and a smaller nudge turns over later', () => {
  [0.5, 2, 5, 10].forEach(nudge => {
    assert.equal(M.thrown('long', nudge).turns.length, 0);
    assert.equal(M.thrown('short', nudge).turns.length, 0);
    assert.ok(M.thrown('middle', nudge).turns.length >= 3);
  });
  assert.equal(M.thrown('middle', 0).turns.length, 0);
  assert.ok(M.thrown('middle', 0.5).turns[0] > M.thrown('middle', 5).turns[0]);
});

test('a symmetric body wobbles at the rate (I3 - I) w3 / I', () => {
  const [I, I3, w3, w1] = [0.02, 0.03, 9, 0.4];
  const path = M.freeRotation([I, I, I3], M.rotation([0, 0, 1], 0), [I * w1, 0, I3 * w3], 2, 1 / 480);
  const rate = (I3 - I) * w3 / I;
  path.filter((_, i) => i % 40 === 0).forEach(({ L }, i) => { const t = i * 40 / 480; close(L, [I * w1 * Math.cos(rate * t), I * w1 * Math.sin(rate * t), I3 * w3], 1e-7); });
});

test('the heavy top keeps its energy, and the steady rate needs no nodding', () => {
  [[30, 70, 0], [12, 60, -1], [60, 90, 2], [15, 30, 0.5]].forEach(([spin, tilt, push]) => {
    const { path } = M.heavyTop(spin, tilt, push);
    const E = M.topEnergy(path[0]);
    path.filter((_, i) => i % 60 === 0).forEach(q => near(M.topEnergy(q), E, 2e-6 * Math.max(1, Math.abs(E)), `${spin} ${tilt} ${push}`));
  });
  [[30, 70], [12, 30], [60, 90]].forEach(([spin, tilt]) => {
    const run = M.heavyTop(spin, tilt, 1);
    assert.ok(run.nod < 1e-6);
    const w = M.steadyTurn(spin, tilt * DEG);
    /* The torque equals the rate of change of L for a steady turn. */
    near(M.TOP_SPIN * spin * w - M.TOP_SIDE * w * w * Math.cos(tilt * DEG), M.TOP_PULL, 1e-9);
    near((run.path[960].phi - run.path[0].phi) / 8, w, 1e-8);
  });
  near(M.steadyTurn(60, 90 * DEG), M.TOP_PULL / (M.TOP_SPIN * 60), 1e-12);
});

test('gravity is the only torque: dL/dt matches it, and L keeps its vertical part', () => {
  const { path } = M.heavyTop(25, 60, -1);
  const L = n => M.topPose(path[n], 25).L;
  [50, 400, 800].forEach(n => {
    const rate = [0, 1, 2].map(i => (8 * (L(n + 1)[i] - L(n - 1)[i]) - (L(n + 2)[i] - L(n - 2)[i])) * 120 / 12);
    const { e } = M.topPose(path[n], 25);
    close(rate, [M.TOP_PULL * e[1], -M.TOP_PULL * e[0], 0].map(x => -x), 2e-2);
    near(L(n)[2], L(0)[2], 1e-9);
  });
});

test('without friction the state stays on its level curve; friction only lowers it', () => {
  [['pendulum', 1.4, 0.6], ['pendulum', 0, 2.4], ['spring', 2, 0], ['double', 1.2, 1]].forEach(([name, q, p]) => {
    const E = M.energyAt(name, q, p);
    M.flowOf(name, q, p, 0).filter((_, i) => i % 25 === 0).forEach(x => near(M.energyAt(name, ...x), E, 1e-5));
    const drag = M.flowOf(name, q, p, 0.2).map(x => M.energyAt(name, ...x));
    for (let i = 1; i < drag.length; i++) assert.ok(drag[i] < drag[i - 1] + 1e-6);
  });
  Object.keys(M.WELLS).forEach(name => [0.2, 0.9, 1.9].forEach(E => M.levelCurves(name, E).flat().forEach(([q, p]) => near(M.energyAt(name, q, p), E, 1e-9))));
  /* A spring returns after one period of 2 pi. */
  const spring = M.flowOf('spring', 1, 0, 0);
  spring.forEach(([q], i) => { if (i % 100 === 0) near(q, Math.cos(i * 0.02), 1e-6); });
});

test('Kepler: the equation, equal areas, the period law, and conserved quantities', () => {
  const next = random(3);
  for (let i = 0; i < 300; i++) {
    const [e, m] = [0.8 * next(), TAU * (next() - 0.5)];
    const E = M.eccentricAnomaly(m, e);
    near(E - e * Math.sin(E), m, 1e-12);
  }
  [[0.3, 1.2], [0.8, 0.5], [0, 1.7]].forEach(([e, a]) => {
    const frame = M.orbitFrame(40, 65, 110);
    const T = Math.pow(a, 1.5);
    const states = range(12, i => M.orbitState(a, e, i / 12, frame));
    states.forEach(({ r, v }) => {
      near(dot(v, v) / 2 - M.GM / norm(r), -M.GM / (2 * a), 1e-9);
      const h = [r[1] * v[2] - r[2] * v[1], r[2] * v[0] - r[0] * v[2], r[0] * v[1] - r[1] * v[0]];
      close(h, frame[2].map(x => x * TAU * a * a * Math.sqrt(1 - e * e) / T), 1e-9);
    });
    /* The velocity is the rate of change of the place, with the period T = a^(3/2). */
    const d = 1e-5;
    const [p, q] = [M.orbitState(a, e, 0.3 + d, frame).r, M.orbitState(a, e, 0.3 - d, frame).r];
    close(p.map((x, i) => (x - q[i]) / (2 * d * T)), M.orbitState(a, e, 0.3, frame).v, 1e-6);
    near(norm(frame[0]), 1, 1e-12);
    near(frame[2][2], Math.cos(65 * DEG), 1e-12);
  });
});

test('stress: the traction is linear, the invariants do not change, and the bounds hold', () => {
  const next = random(5);
  Object.keys(M.LOADS).forEach(name => {
    const m = M.LOADS[name].m;
    const [a, b, c] = M.symmetricEigen(m).map(x => x.value);
    close(M.stressInvariants(m), [a + b + c, a * b + b * c + c * a, a * b * c], 1e-9, name);
    for (let i = 0; i < 40; i++) {
      const n = unit(range(3, () => next() - 0.5));
      const R = M.rotation(unit(range(3, () => next() - 0.5)), 3 * next());
      close(M.stressInvariants(M.multiply(R, M.multiply(m, M.transpose(R)))), M.stressInvariants(m), 1e-9, name);
      const cut = M.cutStress(m, n);
      near(cut.normal ** 2 + cut.shear ** 2, dot(cut.t, cut.t), 1e-9);
      assert.ok(cut.shear <= (a - c) / 2 + 1e-9 && cut.normal <= a + 1e-9 && cut.normal >= c - 1e-9);
    }
    M.symmetricEigen(m).forEach(x => near(M.cutStress(m, x.vector).shear, 0, 1e-9));
  });
});

test('a cut block is half of the cube, with its cut face on the plane', () => {
  const next = random(9);
  for (let i = 0; i < 40; i++) {
    const n = unit(range(3, () => next() - 0.5));
    const { faces, cut } = M.cutBlock(n);
    assert.ok(cut.length >= 3 && cut.length <= 6);
    cut.forEach(p => near(dot(p, n), 0, 1e-6));
    /* Volume from the divergence theorem. */
    const volume = [...faces, cut].reduce((sum, f) => sum + range(f.length - 2, k => { const [p, q, r] = [f[0], f[k + 1], f[k + 2]]; return (p[0] * (q[1] * r[2] - q[2] * r[1]) + p[1] * (q[2] * r[0] - q[0] * r[2]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6; }).reduce((a, b) => a + b, 0), 0);
    near(volume, (2 * M.HALF) ** 3 / 2, 1e-6);
  }
});

test('moments of inertia: the parallel axis form for balls, and the order of the race', () => {
  const m = M.pairInertia([[1, 0.7], [0.4, -0.2]]);
  near(m[2][2], 2 * (1 + 0.16));
  near(m[0][2], -2 * (0.7 - 0.08));
  near(m[1][1], m[0][0] + m[2][2]);
  near(M.tubeShare(0), 0.5);
  near(M.tubeShare(1), 1);
  assert.ok(M.finishTime(0.4, 12) < M.finishTime(2 / 3, 12) && M.finishTime(2 / 3, 12) < M.finishTime(0.95, 12));
  /* Energy: m g h = m v^2 (1 + k) / 2 at the bottom. */
  const [k, slope] = [0.4, 20];
  const v = M.rollPull(k, slope) * M.finishTime(k, slope);
  near(v * v * (1 + k) / 2, 9.81 * M.TRACK * Math.sin(slope * DEG), 1e-9);
});

/* ================= Relativity ================= */
test('a boost keeps the interval, keeps the light cone, and undoes itself', () => {
  const next = random(11);
  for (let i = 0; i < 200; i++) {
    const event = range(3, () => 4 * next() - 2);
    const beta = 1.8 * next() - 0.9;
    near(S.interval(S.boost(event, beta)), S.interval(event), 1e-9);
    close(S.boost(S.boost(event, beta), -beta), event, 1e-9);
  }
  close(S.boost([1, 0, 1], 0.6), [0.5, 0, 0.5], 1e-12);
  near(S.boost([1.5, 0.3, 0.9], 0.6)[2], 0, 1e-12);
});

test('the surface around the star has the lengths of the Schwarzschild metric and no edge at the star', () => {
  [0.05, 0.3, 0.6].forEach(rs => {
    const h = 1e-5;
    const slope = r => (S.depthAt(r + h, rs) - S.depthAt(r - h, rs)) / (2 * h);
    [1.2, 2, 4].forEach(r => near(1 + slope(r) ** 2, 1 / (1 - rs / r), 1e-6));
    /* Inside, the metric of a star of uniform density. */
    [0.2, 0.6, 0.9].forEach(r => near(1 + slope(r) ** 2, 1 / (1 - rs * r * r), 1e-6));
    near(S.depthAt(1 - 1e-9, rs), S.depthAt(1, rs), 1e-7);
  });
});

test('light bends by 2 rs / b in a weak field, and a tight string by half of that', () => {
  const rs = 1e-3;
  [1, 2, 3].forEach(c => {
    near(S.pathNear(rs, c, false).bend / (2 * rs / c), 1, 2e-3);
    near(S.pathNear(rs, c, true).bend / (rs / c), 1, 2e-3);
  });
  near(S.pathNear(0, 1.6, false).bend, 0, 1e-8);
  /* First integral of the light path: (du/dphi)^2 = 1/b^2 - u^2 (1 - rs u). */
  const run = S.pathNear(0.4, 1.5, false);
  [50, 150, 250].forEach(n => {
    const u = d => 1 / run.samples[n + d][1];
    const v = (8 * (u(1) - u(-1)) - (u(2) - u(-2))) / (12 * 0.004);
    near(v * v, 1 / run.aim ** 2 - u(0) ** 2 * (1 - 0.4 * u(0)), 1e-8);
  });
});

test('parallel transport: the turn equals the enclosed curvature, and the arrow keeps its length', () => {
  Object.keys(S.SURFACES).forEach(surface => ['around', 'back'].forEach(loop => [0.4, 1, Math.PI / 2, 1.9].forEach(size => [0.5, 2].forEach(width => {
    const run = S.carried(surface, loop, size, width);
    near(run.turn, run.curved, 1e-9, `${surface} ${loop} ${size}`);
    if (surface === 'sphere') near(run.turn, run.area, 1e-9);
    run.samples.forEach(q => near(norm(S.headingOf(surface, q)), 1, 1e-12));
  }))));
  near(S.carried('cone', 'around', 1, 1).turn, TAU * (1 - S.TIP), 1e-9);
  near(S.carried('cone', 'back', 1, 1).turn, 0, 1e-9);
});

test('the carried arrow changes only along the normal of the surface', () => {
  /* The rate of change of a parallel field has no part in the tangent plane. */
  ['sphere', 'cone', 'plane'].forEach(surface => {
    const run = S.carried(surface, 'around', 1.1, 1);
    [20, 70, 130].forEach(n => {
      const [a, b, q] = [run.samples[n - 1], run.samples[n + 1], run.samples[n]];
      const rate = S.headingOf(surface, b).map((x, i) => (x - S.headingOf(surface, a)[i]) / (b.a - a.a));
      const down = S.SURFACES[surface].down(q.r, q.a);
      near(dot(rate, down), 0, 1e-3);
      near(dot(rate, [-Math.sin(q.a), Math.cos(q.a), 0]), 0, 1e-3);
    });
  });
});

/* ================= Quantum physics ================= */
test('a gate on the two amplitudes turns the arrow on the Bloch ball', () => {
  const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
  const plus = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const expect = (psi, k) => { const y = Q.PAULI[k].map(row => plus(mul(row[0], psi[0]), mul(row[1], psi[1]))); return psi.reduce((sum, z, i) => sum + z[0] * y[i][0] + z[1] * y[i][1], 0); };
  const arrow = psi => [0, 1, 2].map(k => expect(psi, k));
  const next = random(21);
  for (let i = 0; i < 60; i++) {
    const raw = range(4, () => next() - 0.5);
    const size = norm(raw);
    const psi = [[raw[0] / size, raw[1] / size], [raw[2] / size, raw[3] / size]];
    near(norm(arrow(psi)), 1, 1e-12);
    Object.values(Q.GATES).forEach(({ axis, angle }) => {
      const [c, s] = [Math.cos(angle * DEG / 2), Math.sin(angle * DEG / 2)];
      /* U = cos(angle / 2) - i sin(angle / 2) n . sigma */
      const U = [0, 1].map(a => [0, 1].map(b => [0, 1, 2].reduce((z, k) => plus(z, mul([0, -s * axis[k]], Q.PAULI[k][a][b])), [a === b ? c : 0, 0])));
      const out = U.map(row => plus(mul(row[0], psi[0]), mul(row[1], psi[1])));
      close(arrow(out), Q.turnAbout(arrow(psi), axis, angle * DEG), 1e-12);
      near(Q.chanceOf(arrow(psi), [0, 0, 1]), psi[0][0] ** 2 + psi[0][1] ** 2, 1e-12);
    });
  }
  near(Q.purityOf([0, 0, 0]), 0.5);
  near(Q.purityOf([0.6, 0, 0.8]), 1);
});

test('spherical harmonics are orthonormal and have l - |m| nodal cones', () => {
  for (let m = -3; m <= 4; m++) for (let l = Math.abs(m); l <= 4; l++) {
    assert.equal(Q.coneNodes(l, m).length, l - Math.abs(m), `${l} ${m}`);
    for (let k = Math.abs(m); k <= 4; k++) near(TAU * integral(x => Q.thetaPart(l, m, x) * Q.thetaPart(k, m, x), -1, 1, 4000), l === k ? 1 : 0, 2e-4, `${l} ${k} ${m}`);
  }
  near(Q.thetaPart(1, 0, 0.3), Math.sqrt(3 / (4 * Math.PI)) * 0.3, 1e-12);
  near(Q.thetaPart(1, 1, 0.6), -Math.sqrt(3 / (8 * Math.PI)) * 0.8, 1e-12);
  near(Q.thetaPart(2, -1, 0.6), Math.sqrt(15 / (8 * Math.PI)) * 0.8 * 0.6, 1e-12);
});

test('hydrogen: normalization, orthogonality, nodal spheres, and mean distance', () => {
  for (let n = 1; n <= 5; n++) for (let l = 0; l < n; l++) {
    const far = Q.farOf(n);
    near(integral(r => (Q.radial(n, l, r) * r) ** 2, 0, far, 6000), 1, 1e-6, `${n} ${l}`);
    near(integral(r => Q.radial(n, l, r) ** 2 * r ** 3, 0, far, 6000), (3 * n * n - l * (l + 1)) / 2, 1e-4);
    assert.equal(Q.sphereNodes(n, l).length, n - l - 1);
    if (n > l + 1) near(integral(r => Q.radial(n, l, r) * Q.radial(n - 1, l, r) * r * r, 0, far, 6000), 0, 1e-6);
  }
  near(Q.radial(1, 0, 0.7), 2 * Math.exp(-0.7), 1e-12);
  close(Q.sphereNodes(2, 0), [2], 1e-6);
});

test('the cloud follows the density and keeps clear of the nodes', () => {
  [[1, 0, 0], [3, 1, 0], [4, 2, -1]].forEach(([n, l, m]) => {
    const { points } = Q.orbitalCloud(n, l, m);
    const mean = points.reduce((sum, { p }) => sum + norm(p), 0) / points.length;
    near(mean / ((3 * n * n - l * (l + 1)) / 2), 1, 0.01);
    const heights = points.reduce((sum, { p }) => sum + (p[2] / norm(p)) ** 2, 0) / points.length;
    near(heights, TAU * integral(x => (x * Q.thetaPart(l, m, x)) ** 2, -1, 1), 0.03);
  });
  assert.equal(Q.orbitalCloud(2, 1, 0), Q.orbitalCloud(2, 1, 0));
});

test('the wave solves the free Schrodinger equation, and the packet spreads as stated', () => {
  const [hx, ht] = [1e-3, 1e-4];
  ['wave', 'packet'].forEach(kind => [[1.5, 0.9, 0.4, 0.7], [-3, 0.5, 1.1, 1.3]].forEach(([k, sigma, x, t]) => {
    const at = (dx, dt) => Q.wave(kind, k, sigma, x + dx, t + dt);
    const second = [0, 1].map(i => (at(hx, 0)[i] - 2 * at(0, 0)[i] + at(-hx, 0)[i]) / (hx * hx));
    const rate = [0, 1].map(i => (at(0, ht)[i] - at(0, -ht)[i]) / (2 * ht));
    /* i dpsi/dt = -psi'' / 2 */
    near(-rate[1], -second[0] / 2, 1e-4);
    near(rate[0], -second[1] / 2, 1e-4);
  }));
  const [k, sigma, t] = [2, 0.6, 1.5];
  const density = x => { const [re, im] = Q.wave('packet', k, sigma, x, t); return re * re + im * im; };
  const total = integral(density, -30, 36, 6000);
  near(total, integral(x => Q.wave('packet', k, sigma, x, 0)[0] ** 2 + Q.wave('packet', k, sigma, x, 0)[1] ** 2, -30, 36, 6000), 1e-9);
  near(integral(x => x * density(x), -30, 36, 6000) / total, k * t, 1e-9);
  near(Math.sqrt(integral(x => (x - k * t) ** 2 * density(x), -30, 36, 6000) / total), Q.spreadAt(sigma, t), 1e-9);
  near(Q.spreadAt(sigma, 0) / (2 * sigma), 0.5);
});

test('filling: numbers add up, two fermions at most, and the Fermi radius counts states', () => {
  [['fermion', 14, 0], ['fermion', 60, 0], ['fermion', 112, 1.5], ['fermion', 2, 8], ['boson', 100, 0], ['boson', 100, 0.5], ['boson', 160, 8], ['boson', 2, 0.1]].forEach(([kind, N, T]) => {
    const fill = Q.filling(kind, N, T);
    near(Q.SHELLS.reduce((sum, [e, g]) => sum + g * fill.of(e), 0), N, 1e-4 * N, `${kind} ${N} ${T}`);
    if (kind === 'fermion') Q.SHELLS.forEach(([e]) => assert.ok(fill.of(e) <= 2 + 1e-12));
    else assert.ok(fill.mu <= 0);
    for (let i = 1; i < 30; i++) assert.ok(fill.of(Q.SHELLS[i][0]) <= fill.of(Q.SHELLS[i - 1][0]) + 1e-12);
  });
  near(Q.fermiRadius(112), 2 * Q.fermiRadius(14), 1e-12);
  near(2 * 4 / 3 * Math.PI * Q.fermiRadius(50) ** 3, 50, 1e-9);
  assert.ok(Q.filling('boson', 100, 6).of(0) < Q.filling('boson', 100, 2).of(0));
});

/* ================= The labs as widgets ================= */
const REACHED = 14;
test('the labs register, and describe every value of every parameter', () => {
  assert.equal(all.length, REACHED);
  all.forEach(def => {
    assert.equal(site.MathWidgets.get(def.id), def);
    const ids = def.controls.map(c => c.id || c.key);
    assert.equal(new Set(ids).size, ids.length, def.id);
    ids.forEach(id => assert.equal(def.controls.filter(c => c.id === id || c.key === id).length, 1, `${def.id} ${id}`));
    const say = patch => {
      const s = stateOf(def, patch);
      const text = [def.describe(s), ...def.readout.map(r => String(typeof r.value === 'function' ? r.value(s) : r.value))].join(' ');
      assert.doesNotMatch(text, /NaN|undefined|Infinity|\[object|null/, `${def.id} ${JSON.stringify(patch)}`);
    };
    say({});
    const flips = Object.entries(def.params).filter(([, p]) => p.options || typeof p.default === 'boolean').flatMap(([k, p]) => (p.options || [true, false]).map(v => ({ [k]: v })));
    [{}].concat(flips).forEach(first => Object.entries(def.params).forEach(([k, p]) => {
      (p.options || (typeof p.default === 'boolean' ? [true, false] : [p.min, p.max])).forEach(v => say(Object.assign({}, first, { [k]: v })));
    }));
  });
});

test('no goal is met at the start, and every solution is legal and reaches its goal', () => {
  all.forEach(def => {
    const names = Object.keys(def.goals);
    assert.ok(names.length >= 2 && names.length <= 5, def.id);
    names.forEach(name => {
      const start = stateOf(def);
      assert.equal(def.goals[name].check(start), false, `${def.id} ${name}`);
      const patch = solve(def, name, start);
      Object.entries(patch).forEach(([k, v]) => {
        const p = def.params[k];
        assert.ok(p, `${def.id} ${name} ${k}`);
        if (typeof v === 'number') assert.ok(v >= p.min && v <= p.max, `${def.id} ${name} ${k}`);
        if (p.options) assert.ok(p.options.includes(v), `${def.id} ${name} ${k}`);
      });
      assert.equal(def.goals[name].check(stateOf(def, patch)), true, `${def.id} ${name}`);
    });
  });
});

test('"Show me" reaches a goal from other states too', () => {
  const next = random(33);
  all.forEach(def => {
    for (let i = 0; i < 25; i++) {
      const patch = {};
      Object.entries(def.params).forEach(([k, p]) => {
        if (p.options) patch[k] = p.options[Math.floor(next() * p.options.length)];
        else if (typeof p.default === 'boolean') patch[k] = next() < 0.5;
        else { const x = p.min + (p.max - p.min) * next(); patch[k] = p.step ? Math.min(p.max, p.min + Math.round((x - p.min) / p.step) * p.step) : x; }
      });
      const state = stateOf(def, patch);
      Object.keys(def.goals).forEach(name => {
        const after = Object.assign(bare(state)(def), solve(def, name, state));
        assert.equal(def.goals[name].check(stateOf(def, after)), true, `${def.id} ${name} from ${JSON.stringify(patch)}`);
      });
    }
  });
});

test('goals that live on one slider can be met on a slider step', () => {
  /* [lab, goal, state before, key that the learner moves] */
  [
    ['lab.gyroscope', 'smooth', {}, 'push'], ['lab.gyroscope', 'loops', {}, 'push'], ['lab.gyroscope', 'slow', {}, 'spin'],
    ['lab.orbit', 'triple', {}, 'e'], ['lab.orbit', 'years', {}, 'a'], ['lab.orbit', 'polar', { mode: 'plane' }, 'tilt'], ['lab.orbit', 'crossing', { mode: 'plane' }, 'arg'],
    ['lab.inertia', 'tie', { mode: 'roll' }, 'hole'], ['lab.light-cone', 'together', {}, 'beta'], ['lab.light-cone', 'swapped', {}, 'beta'],
    ['lab.curved-space', 'straight', {}, 'rs'], ['lab.curved-space', 'thirty', {}, 'rs'], ['lab.curved-space', 'thirty', {}, 'closest'],
    ['lab.parallel-transport', 'whole', { loop: 'around', t: 1 }, 'size'], ['lab.parallel-transport', 'quarter', { loop: 'around', t: 1 }, 'size'],
    ['lab.bloch', 'mixed', {}, 'len'], ['lab.wavefunction-helix', 'still', {}, 'k'], ['lab.wavefunction-helix', 'half', {}, 'k'], ['lab.wavefunction-helix', 'sharp', { kind: 'packet' }, 'sigma'],
    ['lab.occupation', 'double', {}, 'N'], ['lab.occupation', 'blur', {}, 'T'], ['lab.occupation', 'melt', { kind: 'boson', N: 100 }, 'T'], ['lab.occupation', 'condense', { kind: 'boson' }, 'N']
  ].forEach(([id, goal, before, key]) => {
    const def = lab(id);
    const p = def.params[key];
    const steps = range(Math.round((p.max - p.min) / p.step) + 1, i => Number((p.min + i * p.step).toPrecision(12)));
    assert.ok(steps.some(v => def.goals[goal].check(stateOf(def, Object.assign({}, before, { [key]: v })))), `${id} ${goal} ${key}`);
  });
});

test('the gravity pages give the cosmological term the sign that their own convention needs', () => {
  /* An empty universe with ds^2 = dt^2 - e^{2Ht} dx^2 expands ever faster. Its Einstein tensor, at t = 0, with the
     convention of the page: R^r_{smn} = d_m G^r_{ns} - d_n G^r_{ms} + G G - G G, and R_{sn} = R^r_{srn}. */
  const H = 0.7;
  const metric = [1, -1, -1, -1];
  const gamma = (r, m, n) => (r === 0 && m === n && m > 0 ? H : r > 0 && ((m === 0 && n === r) || (n === 0 && m === r)) ? H : 0);
  const slope = (k, r, m, n) => (k === 0 && r === 0 && m === n && m > 0 ? 2 * H * H : 0);
  const sum = f => [0, 1, 2, 3].reduce((total, i) => total + f(i), 0);
  const ricci = (s, n) => sum(r => slope(r, r, n, s) - slope(n, r, r, s) + sum(l => gamma(r, r, l) * gamma(l, n, s) - gamma(r, n, l) * gamma(l, r, s)));
  const scalar = sum(i => ricci(i, i) / metric[i]);
  near(scalar, -12 * H * H, 1e-12);
  /* G = +3H^2 g without matter, so a positive constant 3H^2 has to stand with a minus sign on the left. */
  metric.forEach((g, i) => near(ricci(i, i) - g * scalar / 2, 3 * H * H * g, 1e-12));
  ['js/modules/m_landau_gravity.js', 'js/modules/enrich_landau_fields_gravity.js', 'js/lessons/landau-gravity.js'].forEach(file => {
    const text = fs.readFileSync(path.join(root, file), 'utf8').replace(/\s/g, '');
    assert.ok(text.includes(String.raw`G_{\mu\nu}-\Lambdag_{\mu\nu}=(8\piG/c^4)T_{\mu\nu}`), file);
    assert.ok(!/(G_\{\\mu\\nu\}|\\mathcalR)\+\\Lambdag/.test(text), file);
  });
});

test('quantum numbers keep their limits', () => {
  const def = lab('lab.orbitals');
  for (let n = 1; n <= 5; n++) for (let l = 0; l <= 4; l++) for (let m = -4; m <= 4; m++) {
    const s = stateOf(def, { n, l, m });
    assert.ok(s.l < s.n && Math.abs(s.m) <= s.l && s.N === s.n && s.L === s.l && s.M === s.m);
  }
  assert.equal(stateOf(lab('lab.angular-harmonics'), { l: 2, m: -4 }).m, -2);
});

test('the 2D fallbacks draw every choice and offer a knob where the lab has one', () => {
  const still = ['lab.rigid-body', 'lab.gyroscope', 'lab.orbitals', 'lab.wavefunction-helix', 'lab.angular-harmonics', 'lab.occupation'];
  all.forEach(def => {
    const params = site.MathWidgets.defaults(def);
    const fig = site.MathFig.create(null, { view: def.view, equal: true, state: params, derive: def.derive });
    const handle = fig.handle;
    const knobs = [];
    fig.handle = o => { knobs.push(o); return handle.call(fig, o); };
    def.fallback(fig, params);
    assert.equal(knobs.length > 0, !still.includes(def.id), def.id);
    Object.entries(def.params).forEach(([k, p]) => (p.options || (typeof p.default === 'boolean' ? [true, false] : [p.min, p.max, p.default])).forEach(v => fig.set({ [k]: v })));
    /* Every knob gives finite, legal values for points inside and outside its range. */
    knobs.filter(o => o.to).forEach(o => [[0.3, 0.4], [-2, 1], [9, -9], [0, 0]].forEach(q => {
      const patch = o.to(q, stateOf(def));
      Object.entries(patch).forEach(([k, v]) => assert.ok(def.params[k] && Number.isFinite(v) && v >= def.params[k].min - 1e-9 && v <= def.params[k].max + 1e-9, `${def.id} ${k} ${v}`));
    }));
    fig.destroy();
  });
});
