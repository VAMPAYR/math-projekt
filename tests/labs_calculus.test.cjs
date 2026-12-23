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
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/sdk/lab3d.js', 'js/labs/calculus_labs.js', 'js/labs/field_labs.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return context;
}
const site = load();
const C = site.CalculusLabs._math;
const F = site.FieldLabs._math;
const all = site.CalculusLabs.definitions.concat(site.FieldLabs.definitions);
const lab = id => { const def = all.find(d => d.id === id); assert.ok(def, id); return def; };

const TAU = 2 * Math.PI;
const DEG = Math.PI / 180;
const near = (a, b, eps = 1e-9, note = '') => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b} ${note}`);
const close = (p, q, eps = 1e-9, note = '') => { assert.equal(p.length, q.length, note); p.forEach((x, i) => near(x, q[i], eps, note)); };
const minus = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const size = a => Math.hypot(...a);
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/* Partial derivatives by central differences: gradient(f, p)[i] = df/dx_i. */
const slope = (f, p, i, h = 1e-5) => { const at = d => f(...p.map((x, k) => (k === i ? x + d : x))); return (at(h) - at(-h)) / (2 * h); };
/* A small repeatable generator, so a failure can be reproduced. */
function random(seed) {
  let a = seed;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* State as a lab sees it: defaults, the constrain rule, then derive. */
function stateOf(def, patch = {}) {
  const base = site.MathWidgets.defaults(def);
  let next = Object.assign({}, base, patch);
  if (def.constrain) next = def.constrain(next, patch, base) || next;
  return Object.assign({}, next, def.derive ? def.derive(next) : {});
}
const met = (id, goal, patch) => !!lab(id).goals[goal].check(stateOf(lab(id), patch));

/* ================= Slopes and critical points ================= */

test('every surface has the gradient it claims', () => {
  const next = random(1);
  [C.GRAPHS, C.FIELDS].forEach(set => Object.entries(set).forEach(([name, { f, grad }]) => {
    for (let i = 0; i < 40; i++) {
      const p = [next() * 4 - 2, next() * 4 - 2];
      close(grad(...p), [slope(f, p, 0), slope(f, p, 1)], 1e-7, name);
    }
  }));
});

test('a line of sight meets the graph where it says', () => {
  const eye = [4, -6, 5];
  Object.entries(C.GRAPHS).forEach(([name, { f, grad }]) => {
    const next = random(2);
    for (let i = 0; i < 30; i++) {
      const [x, y] = [next() * 3 - 1.5, next() * 3 - 1.5];
      const target = [x, y, f(x, y)];
      const hit = C.hitSurface(eye, target, f, [-2, 2], [-2, 2]);
      assert.ok(hit, name);
      /* A line of sight that only grazes the surface may pass it by a hair. */
      const sight = minus(target, eye);
      const normal = [...grad(x, y).map(g => -g), 1];
      const grazing = Math.abs(dot(sight, normal)) < 0.02 * size(sight) * size(normal);
      near(hit[2], f(hit[0], hit[1]), grazing ? 1e-3 : 1e-6, name);
      /* The hit is on the ray. Unless the ray only grazes the target, the hit is no farther away. */
      near(size(cross(minus(hit, eye), minus(target, eye))) / size(minus(target, eye)), 0, 1e-6, name);
      if (!grazing) assert.ok(size(minus(hit, eye)) <= size(minus(target, eye)) + 1e-6, name);
    }
  });
});

test('a line of sight that rises past the edge of the hill stays at the edge', () => {
  const { f } = C.GRAPHS.hill;
  const eye = [4.4, -6.6, 5.4];
  let before = null;
  let missed = 0;
  for (let i = 0; i <= 60; i++) {
    const hit = C.hitSurface(eye, [0, 0, 2 + 0.04 * i], f, [-2, 2], [-2, 2]);
    assert.ok(hit, `step ${i}`);
    if (hit[2] - f(hit[0], hit[1]) > 1e-3) {
      missed += 1;
      /* Once the line passes above the hill, small moves of the pointer give small moves of the point. */
      if (before) assert.ok(size(minus(hit, before)) < 0.25, `step ${i} jumps by ${size(minus(hit, before))}`);
      before = hit;
    }
  }
  assert.ok(missed > 10);
  assert.equal(C.hitSurface(eye, [40, 0, 2], f, [-2, 2], [-2, 2]), null, 'a line that misses the box leaves the knob alone');
});

test('Hessian directions are orthonormal eigenvectors and the name follows from the signs', () => {
  const next = random(3);
  for (let i = 0; i < 200; i++) {
    const [a, b, c] = [next() * 2 - 1, next() * 2 - 1, next() * 2 - 1];
    const pair = C.hessianEigen(a, b, c);
    pair.forEach(({ value, dir }) => close([a * dir[0] + b * dir[1], b * dir[0] + c * dir[1]], [value * dir[0], value * dir[1]], 1e-12));
    near(dot(pair[0].dir, pair[1].dir), 0, 1e-12);
    near(pair[0].value * pair[1].value, a * c - b * b, 1e-12);
    if (Math.abs(a * c - b * b) < 5e-3) continue;
    const signs = pair.map(e => Math.sign(e.value));
    assert.equal(C.classify(a, b, c), signs[0] !== signs[1] ? 'saddle' : signs[0] > 0 ? 'minimum' : 'maximum');
  }
  assert.equal(C.classify(1, 0, 0), 'trough');
  assert.equal(C.classify(0, 0, 0), 'flat');
});

test('the released ball follows steepest descent and never climbs', () => {
  const next = random(4);
  for (let i = 0; i < 40; i++) {
    const [a, b, c] = [next() * 2 - 1, next() * 2 - 1, next() * 2 - 1];
    const start = [next() - 0.5, next() - 0.5];
    const run = C.descend(a, b, c, start, 3);
    assert.ok(Math.hypot(...run.at) <= 1.7 + 1e-6);
    const f = C.quadratic(a, b, c);
    let before = f(...start);
    for (let k = 1; k <= 20; k++) {
      const t = run.time * k / 20;
      const p = run.path(t);
      const h = 1e-5;
      const speed = minus(run.path(t + h), run.path(t - h)).map(x => x / (2 * h));
      close(speed, [-(a * p[0] + b * p[1]), -(b * p[0] + c * p[1])], 1e-6);
      assert.ok(f(...p) <= before + 1e-9);
      before = f(...p);
    }
  }
});

/* ================= Volumes and areas ================= */

test('Gauss-Legendre rules integrate polynomials exactly', () => {
  for (let k = 0; k <= 10; k++) near(C.integrate(x => x ** k, -1, 2), (2 ** (k + 1) - (-1) ** (k + 1)) / (k + 1), 1e-9 * 2 ** k);
});

test('column sums converge to the exact volume over each region', () => {
  /* Closed forms: the odd terms cancel over the square and the disc. */
  near(C.exactVolume('dome', 'square'), 16 * (2.4 - 0.5 * 4 / 3), 1e-9);
  near(C.exactVolume('dome', 'disc'), 7.6 * Math.PI, 1e-9);
  near(C.exactVolume('ramp', 'square'), 22.4, 1e-9);
  near(C.exactVolume('ripple', 'square'), 22.4, 1e-9);
  near(C.exactVolume('ramp', 'triangle'), 8 * (1.4 - 0.15 * 2 / 3), 1e-9);
  const error = (roof, region, n) => Math.abs(C.columnsOf(roof, region, n).sum - C.exactVolume(roof, region)) / C.exactVolume(roof, region);
  Object.keys(C.ROOFS).forEach(roof => Object.keys(C.REGIONS).forEach(region => {
    assert.ok(error(roof, region, 200) < 0.002, `${roof} ${region} ${error(roof, region, 200)}`);
  }));
  /* The midpoint rule over a square: half the width means a quarter of the error. */
  near(error('dome', 'square', 8) / error('dome', 'square', 16), 4, 1e-6);
  [1, 2, 5].forEach(n => assert.ok(error('ramp', 'square', n) < 1e-12, 'a plane needs no refinement'));
});

test('disks and shells converge to the same solid', () => {
  near(C.solidVolume('dome', 0), 16 * Math.PI / 3, 1e-9);
  near(C.solidVolume('cone', 0), 8 * Math.PI / 3, 1e-9);
  near(C.solidVolume('bell', 0), 4 * Math.PI * (1 - 4 / Math.PI ** 2), 1e-9);
  /* A drilled ball keeps the volume 2 pi (4 - a^2)^(3/2) / 3. */
  near(C.solidVolume('dome', 1), 2 * Math.PI / 3 * 3 ** 1.5, 1e-9);
  Object.keys(C.PROFILES).forEach(shape => [0, 0.6, 1.2].forEach(hole => ['washers', 'shells'].forEach(method => {
    const exact = C.solidVolume(shape, hole);
    const miss = n => Math.abs(C.slicesOf(shape, method, n, hole).sum - exact) / exact;
    assert.ok(miss(400) < 2e-4, `${shape} ${method} ${hole}`);
    assert.ok(miss(20) < miss(2), `${shape} ${method} ${hole}`);
    /* Each slice is pi (R^2 - r^2) times its height. */
    const cut = C.slicesOf(shape, method, 7, hole);
    near(cut.rects.reduce((sum, [r, R, a, b]) => sum + Math.PI * (R * R - r * r) * (b - a), 0), cut.sum, 1e-9);
  })));
});

test('tangent tiles: true partial derivatives, outward normals, and sums that converge to the area', () => {
  const next = random(5);
  Object.entries(C.SKINS).forEach(([name, S]) => {
    for (let i = 0; i < 40; i++) {
      const p = [S.u[0] + (S.u[1] - S.u[0]) * next(), S.v[0] + (S.v[1] - S.v[0]) * (0.02 + 0.96 * next())];
      [S.du(...p), S.dv(...p)].forEach((d, k) => range(3, j => near(d[j], slope((u, v) => S.at(u, v)[j], p, k), 1e-7, name)));
      const back = S.find(S.at(...p));
      close(S.at(...back), S.at(...p), 1e-9, `${name} find`);
      near(S.gap(S.at(...p)), 0, 1e-12, `${name} gap`);
      const out = cross(S.du(...p), S.dv(...p)).map(x => x * S.sign);
      assert.ok(S.gap(S.at(...p).map((x, k) => x + 0.01 * out[k] / size(out))) > 0, `${name} gap is positive outside`);
    }
    const miss = n => Math.abs(C.tilesOf(name, n).sum - S.area) / S.area;
    assert.ok(miss(64) < 2e-4, `${name} ${miss(64)}`);
    if (miss(4) > 1e-9) near(miss(8) / miss(16), 4, 0.1, name);
    C.tilesOf(name, 6).tiles.forEach(t => {
      near(size(t.normal), t.area, 1e-12);
      near(dot(t.normal, t.a), 0, 1e-12);
      assert.ok(dot(t.normal, cross(t.a, t.b)) * C.SKINS[name].sign > 0, `${name}: the label names the drawn product`);
      const ring = name === 'torus' ? t.center.map((x, k) => (k < 2 ? x * 1.4 / Math.hypot(t.center[0], t.center[1]) : 0)) : name === 'dome' ? [0, 0, -9] : [0, 0, 0];
      assert.ok(dot(t.normal, minus(t.center, ring)) > 0, `${name} points outward`);
    });
  });
});

/* ================= Curves ================= */

test('the moving frame is orthonormal and obeys the Frenet equations', () => {
  [['helix', 1.2, 0.3], ['helix', 0.8, -0.5], ['helix', 1, 0], ['cubic', 1, 0], ['ring', 1, 0], ['knot', 1, 0]].forEach(([name, a, b]) => {
    const curve = C.curveOf(name, a, b);
    range(25, i => {
      const t = curve.span[0] + (curve.span[1] - curve.span[0]) * (i + 0.5) / 25;
      const at = C.frameAt(curve, t);
      const h = 1e-5;
      const [p, q] = [C.frameAt(curve, t + h), C.frameAt(curve, t - h)];
      const rate = key => minus(p[key], q[key]).map(x => x / (2 * h * at.speed));
      [[at.T, at.T, 1], [at.N, at.N, 1], [at.B, at.B, 1], [at.T, at.N, 0], [at.T, at.B, 0], [at.N, at.B, 0]].forEach(([x, y, v]) => near(dot(x, y), v, 1e-12, name));
      close(cross(at.T, at.N), at.B, 1e-12, name);
      close(rate('p'), at.T, 1e-7, name);
      close(rate('T'), at.N.map(x => at.curvature * x), 1e-6, `${name} T' = kappa N`);
      close(rate('N'), at.T.map((x, k) => -at.curvature * x + at.torsion * at.B[k]), 1e-6, `${name} N' = -kappa T + tau B`);
      close(rate('B'), at.N.map(x => -at.torsion * x), 1e-6, `${name} B' = -tau N`);
    });
  });
});

test('a helix has constant curvature a/(a^2+b^2) and torsion b/(a^2+b^2)', () => {
  [[1.2, 0.3], [0.4, -0.6], [1.6, 0.05], [0.6, 0.6]].forEach(([a, b]) => [0, 0.3, 0.9].forEach(u => {
    const curve = C.curveOf('helix', a, b);
    const { curvature, torsion } = C.frameAt(curve, curve.span[0] + u * (curve.span[1] - curve.span[0]));
    near(curvature, a / (a * a + b * b), 1e-12);
    near(torsion, b / (a * a + b * b), 1e-12);
  }));
  const ring = stateOf(lab('lab.space-curve'), { curve: 'ring' });
  assert.equal(ring.bends.planar, true);
  assert.equal(stateOf(lab('lab.space-curve'), { curve: 'knot' }).bends.planar, false);
});

/* ================= Blocks, densities, constraints, limits ================= */

test('the curved block has the volume of its drawn faces, and the factor is its limit', () => {
  /* Divergence theorem on the triangulated faces: V = sum a . (b x c) / 6, positive for outward faces. */
  const measured = faces => faces.reduce((sum, [a, b, c, d]) => sum + (dot(a, cross(b, c)) + dot(a, cross(c, d))) / 6, 0);
  [['sphere', 1.6, 60, 66], ['sphere', 1, 90, 200], ['sphere', 2.1, 150, 10], ['cylinder', 1.6, 1.2, 66], ['cylinder', 0.7, 2, 300]].forEach(([mode, r, q, theta]) => {
    const block = C.blockOf(mode, r, q, theta, 0.5);
    const exact = C.blockVolume(mode, block);
    near(measured(C.blockFaces(mode, block, 24)) / exact, 1, 2e-3, `${mode} ${r}`);
    const factor = mode === 'sphere' ? r * r * Math.sin(q * DEG) : r;
    const gap = d => Math.abs(C.blockVolume(mode, C.blockOf(mode, r, q, theta, d)) / (factor * d ** 3) - 1);
    assert.ok(gap(0.01) < 1e-4, `${mode} ${gap(0.01)}`);
  });
});

test('the joint density has mass 1, the stated marginals, and normal slices', () => {
  [{ sx: 1, sy: 1, rho: 0.6 }, { sx: 1.4, sy: 0.8, rho: -0.9 }, { sx: 0.8, sy: 1.2, rho: 0 }].forEach(s => {
    const over = (g, sd) => { let sum = 0; for (let i = 0; i < 400; i++) { const x = (i + 0.5) / 400 * 20 * sd - 10 * sd; sum += g(x); } return sum * 20 * sd / 400; };
    [-1.1, 0, 0.7].forEach(x0 => {
      const mass = over(y => C.jointDensity(x0, y, s), s.sy);
      near(mass, Math.exp(-0.5 * (x0 / s.sx) ** 2) / (s.sx * Math.sqrt(TAU)), 1e-9, 'marginal of X');
      const { mean, sd } = C.conditional(Object.assign({ x0 }, s));
      near(over(y => y * C.jointDensity(x0, y, s), s.sy) / mass, mean, 1e-9, 'mean of the slice');
      near(Math.sqrt(over(y => (y - mean) ** 2 * C.jointDensity(x0, y, s), s.sy) / mass), sd, 1e-9, 'spread of the slice');
    });
  });
});

test('on each constraint the height is extreme exactly where the gradients line up', () => {
  const def = lab('lab.lagrange');
  Object.keys(C.FIELDS).forEach(field => Object.entries(C.LIMITS).forEach(([limit, { at, g, find, closed }]) => {
    range(50, i => {
      const t = (i + 0.5) / 50;
      const [x, y] = at(t);
      const back = find(x, y);
      near(back < 0 ? back + 1 : back, t, 1e-9, limit);
      /* The gradient of g is perpendicular to the path. */
      const h = 1e-6;
      near(dot(minus(at(t + h), at(t - h)), g(x, y)) / h, 0, 1e-6, limit);
    });
    const height = t => C.FIELDS[field].f(...at(t));
    const [lowest, highest] = C.extremes(field, limit);
    const best = range(4001, i => i / 4000).reduce((a, b) => (height(b) > height(a) ? b : a));
    near(height(best), highest, 1e-9);
    assert.ok(lowest < highest);
    const inner = best > 0.001 && best < 0.999;
    if (closed || inner) assert.ok(stateOf(def, { field, limit, t: best }).angle < 1.5, `${field} ${limit}`);
  }));
});

test('path limits agree with values very close to the origin', () => {
  Object.keys(C.CLIFFS).forEach(surface => [0, 1].forEach(k => [20, 45, 75, 290, 315, 345].forEach(angle => {
    near(C.CLIFFS[surface].f(...C.walk(surface, k, angle, 1e-7)), C.limitAlong(surface, k, angle), 1e-5, `${surface} ${k} ${angle}`);
    near(Math.hypot(...C.walk(surface, k, angle, 1)), 1.7, 1e-9, 'each path starts on the rim');
    assert.equal(C.aim(surface, k, C.walk(surface, k, angle, 1)), angle);
  })));
});

test('the map curves are level curves', () => {
  Object.keys(C.CLIFFS).forEach(surface => {
    const lines = C.levelPaths(surface);
    assert.equal(lines.length, 24);
    lines.forEach(line => {
      const heights = line.filter(p => Math.hypot(...p) > 1e-6).map(p => C.CLIFFS[surface].f(...p));
      assert.ok(heights.length > 10 && Math.max(...heights) - Math.min(...heights) < 1e-6, surface);
      assert.ok(line.every(p => Math.hypot(...p) < 1.7 + 1e-9));
    });
  });
});

/* ================= Fields ================= */

test('every flow has the Jacobian it claims, and the drain has no curl away from its axis', () => {
  const next = random(6);
  Object.entries(F.FLOWS).forEach(([name, { f, jacobian }]) => {
    for (let i = 0; i < 40; i++) {
      const p = range(3, () => 0.4 + next() * 1.3);
      const J = jacobian(...p);
      range(3, r => range(3, c => near(J[r][c], slope((...q) => f(...q)[r], p, c), 1e-6, name)));
    }
  });
  const J = F.FLOWS.vortex.jacobian(0.9, -0.7, 0);
  near(size(F.curl(J)), 0, 1e-12);
  near(F.divergence(J), 0, 1e-12);
  /* It still circulates: 2 pi times 0.8 around the axis. */
  near(range(200, i => TAU * i / 200).reduce((sum, a) => sum + dot(F.FLOWS.vortex.f(Math.cos(a), Math.sin(a), 0), [-Math.sin(a), Math.cos(a), 0]) * TAU / 200, 0), 0.8 * TAU, 1e-9);
});

test('the drop deforms as its neighbors drift, and its volume grows like e^(div t)', () => {
  Object.entries(F.FLOWS).forEach(([name, { f, jacobian }]) => {
    const p = [0.9, -0.7, 0.2];
    const J = jacobian(...p);
    [0, 0.4, 1.6].forEach(t => near(F.determinant(F.expm(J, t)), Math.exp(F.divergence(J) * t), 1e-9, name));
    /* The shape matrix matches the motion of nearby points, also where the Jacobian changes along the way. */
    const shape = F.deform(name, ...p, 1.6);
    near(F.determinant(shape), Math.exp(F.divergence(J) * 1.6), 1e-7, name);
    range(3, k => {
      const ends = [1e-4, -1e-4].map(e => { let q = p.map((v, i) => v + (i === k ? e : 0)); for (let i = 0; i < 400; i++) q = F.advance(f, q, 0.004); return q; });
      close(minus(...ends).map(v => v / 2e-4), shape.map(row => row[k]), 1e-6, name);
    });
    if (name === 'vortex') return;
    /* For a linear flow the matrix exponential carries every offset exactly. */
    shape.forEach((row, i) => close(row, F.expm(J, 1.6)[i], 1e-8, name));
    const d = [0.1, 0.2, -0.15];
    let [x, y] = [p, p.map((v, i) => v + d[i])];
    for (let i = 0; i < 400; i++) { x = F.advance(f, x, 0.004); y = F.advance(f, y, 0.004); }
    close(minus(y, x), F.expm(J, 1.6).map(row => dot(row, d)), 1e-9, name);
  });
});

test('Stokes: every membrane on the rim carries the same flux of the curl', () => {
  const next = random(7);
  Object.entries(F.SPINS).forEach(([name, { f, curl }]) => {
    for (let i = 0; i < 20; i++) {
      const p = range(3, () => next() * 3 - 1.5);
      const d = (r, c) => slope((...q) => f(...q)[r], p, c);
      close(curl(...p), [d(2, 1) - d(1, 2), d(0, 2) - d(2, 0), d(1, 0) - d(0, 1)], 1e-7, name);
    }
    [[0, 0, 0, 0], [0.8, 0, 0, 0], [1.8, 1, -1, 1], [-1.4, 0.5, 0.7, 0.4], [1.2, -1, 0, 0.8]].forEach(([h, lx, ly, ripple]) => {
      near(F.throughMembrane(name, h, lx, ly, ripple).flux, F.aroundRim(name), 1e-6, `${name} ${h}`);
      range(12, i => { const a = TAU * i / 12; close(F.membrane({ h, lx, ly, ripple })(1, a), [F.RIM * Math.cos(a), F.RIM * Math.sin(a), 0], 1e-12, 'the rim is fixed'); });
    });
  });
  near(F.aroundRim('even'), Math.PI * F.RIM ** 2, 1e-12);
  near(F.aroundRim('balanced'), 0, 1e-12);
  near(F.throughMembrane('even', 0, 0, 0, 0).area, Math.PI * F.RIM ** 2, 1e-8);
});

test('Gauss: the flux through any closed surface is 4 pi times the charge inside', () => {
  /* The surface is star-shaped, so X(u, v) = r(d) d covers it once, with an outward normal. */
  const skin = (s, b) => (u, v) => { const a = Math.PI * u; const d = [Math.sin(a) * Math.cos(v), Math.sin(a) * Math.sin(v), Math.cos(a)]; const r = F.blob(d, s, b); return d.map(x => r * x); };
  const flux = (charges, s, b) => F.fluxThrough(skin(s, b), p => F.fieldOf(charges)(...p), 60, 120).flux;
  [0, 0.3, 1].forEach(bend => {
    [[[0.2, -0.1, 0.1], 1], [[2.4, 0, 0], 0], [[0, -2.3, 1], 0], [[-0.4, 0.3, 0.2], 1]].forEach(([at, inside]) => {
      assert.equal(F.depth(at, 1.4, bend) < 0, !!inside);
      near(flux([{ q: 1, at }], 1.4, bend), 4 * Math.PI * inside, 1e-4, `bend ${bend} at ${at}`);
    });
    near(flux([{ q: 1, at: [0.3, 0, 0] }, { q: -1, at: [-0.4, 0.2, 0] }], 1.4, bend), 0, 1e-4, 'opposite charges cancel');
    near(flux([{ q: 1, at: [0.3, 0, 0] }, { q: 1, at: [-0.4, 0.2, 0] }], 1.4, bend), 8 * Math.PI, 1e-4, 'equal charges add');
  });
  const volume = F.fluxThrough(skin(1.4, 1), p => p.map(x => x / 3), 60, 120).flux;
  assert.ok(volume > 4 / 3 * Math.PI * 1.4 ** 3, 'a bent surface encloses a larger volume at the same size');
});

test('field lines: every crossing is counted, out minus in follows the charge', () => {
  const N = F.LINES;
  const def = lab('lab.gauss');
  [
    ['one', [0.6, -0.4, 0]], ['one', [2.2, 0.3, 0]], ['one', [0, -2, 0.4]],
    ['two', [0.6, -0.4, 0]], ['two', [2.2, -0.5, 0]],
    ['dipole', [0.6, -0.4, 0]], ['dipole', [2.2, -0.5, 0]]
  ].forEach(([set, [qx, qy, qz]]) => [0, 0.5, 1].forEach(bend => {
    const s = stateOf(def, { set, qx, qy, qz, bend });
    const seen = F.picture(set, qx, qy, qz, s.size, bend, false);
    /* A line that starts at +1 and leaves the picture inside no surface counts once per enclosed charge. */
    assert.equal(seen.net, N * s.enclosed, `${set} ${[qx, qy, qz]} bend ${bend}`);
    seen.marks.forEach(m => near(F.depth(m.at, s.size, bend), 0, 1e-6));
  }));
  /* Lines between opposite charges follow the field and end at the negative charge. */
  const charges = F.chargesOf({ set: 'dipole', qx: 0.6, qy: -0.4, qz: 0 });
  const line = F.traceLine(charges, charges[0].at, [0, 0.6, 0.8]);
  near(size(minus(line[line.length - 1], charges[1].at)), 0, 1e-9);
  for (let i = 5; i < line.length - 5; i += 7) {
    const d = minus(line[i + 1], line[i - 1]);
    const E = F.fieldOf(charges)(...line[i]);
    assert.ok(dot(d, E) / size(d) / size(E) > 0.995, `step ${i}`);
  }
});

/* ================= Planes ================= */

test('the distance to a plane is the shortest one, and the line of two planes lies in both', () => {
  const next = random(11);
  const def = lab('lab.planes');
  const tenth = (reach) => Math.round((next() * 2 - 1) * reach * 10) / 10;
  for (let i = 0; i < 60; i++) {
    const s = stateOf(def, {
      tilt: Math.round(next() * 180), turn: Math.round(next() * 360 - 180), tilt2: Math.round(next() * 180), turn2: Math.round(next() * 360 - 180),
      px: tenth(1), py: tenth(1), pz: tenth(1), qx: tenth(1.6), qy: tenth(1.6), qz: tenth(1.6)
    });
    const [n, m, P, Q, foot] = [s.n, s.m, s.P, s.Q, s.foot].map(v => Array.from(v));
    near(size(n), 1);
    near(dot(n, minus(foot, P)), 0, 1e-12);
    near(size(minus(Q, foot)), s.distance, 1e-12);
    /* No other point of the plane is closer to Q. */
    const u = cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]);
    const v = cross(n, u);
    for (let k = 0; k < 8; k++) { const [a, b] = [next() * 4 - 2, next() * 4 - 2]; assert.ok(size(minus(Q, P.map((x, j) => x + a * u[j] + b * v[j]))) >= s.distance - 1e-12); }
    if (s.same) continue;
    const along = Array.from(s.along);
    near(dot(n, along), 0, 1e-12);
    near(dot(m, along), 0, 1e-12);
    near(size(Array.from(s.w)), Math.sin(s.angle * DEG), 1e-9);
  }
  /* A known case: from (1, 1, 1) to x + y + z = 0 the distance is the square root of 3. */
  const n = [1, 1, 1].map(x => x / Math.sqrt(3));
  near(dot(n, [1, 1, 1]), Math.sqrt(3));
  const s = stateOf(def, { tilt: Math.acos(1 / Math.sqrt(3)) / DEG, turn: 45, px: 0, py: 0, pz: 0, qx: 1, qy: 1, qz: 1 });
  near(s.distance, Math.sqrt(3), 1e-9);
  close(Array.from(s.foot), [0, 0, 0], 1e-9);
});

test('a normal and its angles agree, and the equation of a plane leaves out zero terms', () => {
  [[35, 25], [90, -120], [150, 179]].forEach(([tilt, turn]) => assert.deepEqual(Object.assign({}, C.anglesOf(C.facing(tilt, turn), 0)), { tilt, turn }));
  /* A vertical normal keeps the compass direction it had. */
  assert.deepEqual(Object.assign({}, C.anglesOf([0, 0, 1], 70)), { tilt: 0, turn: 70 });
  assert.equal(C.planeTex([0, 0, 1], -0.3), 'z = -0.30');
  assert.equal(C.planeTex([0.6, 0, -0.8], 1.2), '0.60x-0.80z = 1.20');
  assert.equal(C.planeTex([-1, 0, 0], 0), '-x = 0.00');
});

test('a lesson can show every control of a lab alone', () => {
  all.forEach(def => (def.controls || []).forEach(c => {
    const name = c.id || c.key;
    assert.ok(name, `${def.id}: "${c.label}" has no id`);
    assert.equal(def.controls.filter(q => q.id === name || q.key === name).length, 1, `${def.id}: "${name}" names more than one control`);
  }));
});

/* ================= Definitions ================= */

test('the fourteen labs register and describe every choice in words', () => {
  assert.deepEqual(Array.from(all, d => d.id), ['lab.tangent-plane', 'lab.critical-points', 'lab.double-integral', 'lab.revolution', 'lab.space-curve', 'lab.spherical-element', 'lab.bivariate', 'lab.lagrange', 'lab.surface-area', 'lab.two-paths', 'lab.planes', 'lab.vector-field', 'lab.stokes', 'lab.gauss']);
  all.forEach(def => {
    assert.deepEqual(Array.from(site.MathWidgets.validate(def)), [], def.id);
    assert.equal(site.MathWidgets.get(def.id), def);
    const goals = Object.keys(def.goals).length;
    assert.ok(goals >= 2 && goals <= 5, `${def.id} has ${goals} goals`);
    const patches = [{}];
    Object.entries(def.params).forEach(([key, p]) => {
      if (p.options) p.options.forEach(value => patches.push({ [key]: value }));
      else if (typeof p.default === 'number') patches.push({ [key]: p.min }, { [key]: p.max });
      else patches.push({ [key]: !p.default });
    });
    patches.forEach(patch => {
      const s = stateOf(def, patch);
      const said = [def.describe(s)].concat(def.readout.filter(r => !r.show || r.show(s)).map(r => r.value(s)));
      said.forEach(line => assert.ok(typeof line === 'string' && line && !/NaN|undefined|Infinity|\[object/.test(line.replace(/flux is undefined|^undefined$/g, '')), `${def.id} ${JSON.stringify(patch)}: ${line}`));
      Object.values(def.goals).forEach(g => assert.equal(typeof g.check(s), 'boolean', `${def.id}: ${g.prompt}`));
    });
  });
});

test('a card can hold back a name or a value that the reader is about to find', () => {
  [
    ['lab.tangent-plane', { gradient: false }, ['Steepness $|\\nabla f|$'], /gradient/],
    ['lab.critical-points', { test: false }, ['Hessian', 'Determinant'], /determinant/],
    ['lab.spherical-element', { ask: true }, ['Factor $\\rho^2\\sin\\phi$', 'Factor \u00d7 steps'], /factor/i],
    ['lab.surface-area', { arrows: false }, [], /cross product/]
  ].forEach(([id, patch, gone, words]) => {
    const def = lab(id);
    const listed = s => def.readout.filter(r => !r.show || r.show(s)).map(r => r.label);
    const [open, quiet] = [stateOf(def), stateOf(def, patch)];
    gone.forEach(label => { assert.ok(listed(open).includes(label), `${id} shows ${label}`); assert.ok(!listed(quiet).includes(label), `${id} hides ${label}`); });
    assert.match(def.describe(open), words, id);
    assert.doesNotMatch(def.describe(quiet), words, id);
  });
});

const REACHED = {
  'lab.tangent-plane': { level: { px: 0, py: 0 }, steepest: { px: 1.1, py: 0 }, oneWay: { px: 0, py: -0.8 }, diagonal: { px: -0.7, py: -0.7 } },
  'lab.critical-points': { saddle: { c: -0.5 }, maximum: { a: -0.9, c: -0.5 }, hidden: { b: 0.8 }, undecided: { c: 0 }, settle: { t: 1 } },
  'lab.double-integral': { close: { n: 8 }, disc: { region: 'disc', n: 15 }, lucky: { roof: 'ramp', n: 2 } },
  'lab.revolution': { full: { turn: 360 }, close: { n: 10 }, washers: { hole: 0.5 }, shells: { method: 'shells', lift: 1 } },
  'lab.space-curve': { flat: { curve: 'ring' }, sharpest: { curve: 'cubic', u: 0.5 }, mirror: { b: -0.3 }, equal: { a: 0.5, b: 0.5 } },
  'lab.spherical-element': { equator: { phi: 90 }, pole: { phi: 2 }, quadruple: { r: 2, phi: 90 }, double: { mode: 'cylinder', r: 2 } },
  'lab.bivariate': { independent: { rho: 0 }, opposite: { rho: -0.8 }, half: { rho: 0.9 } },
  'lab.lagrange': { highest: { t: Math.atan2(0.24, 0.32) / TAU }, lowest: { t: Math.atan2(0.24, 0.32) / TAU + 0.5 }, crossing: { t: Math.atan2(0.24, 0.32) / TAU + 0.25 }, local: { field: 'bowl', limit: 'ellipse', t: 0.025 } },
  'lab.surface-area': { close: { n: 9 }, largest: { skin: 'torus', v: 0.05 }, smallest: { skin: 'sphere', v: 0.05 } },
  'lab.two-paths': { widest: { a: 45, b: 315 }, arrive: { t: 0 }, agree: { a: 20, b: 200 }, parabola: { surface: 'fold', b: 45 } },
  'lab.planes': { touch: { qx: 0, qy: 0, qz: -0.3 }, level: { tilt: 0 }, right: { mode: 'meet', tilt2: 55, turn2: -155 }, upright: { mode: 'meet', tilt: 90, tilt2: 90, turn2: 110 } },
  'lab.vector-field': { stop: { tilt: 90 }, circling: { flow: 'vortex' }, grow: { flow: 'source', probe: 'ball', carry: 1 }, reshape: { flow: 'stretch', probe: 'ball', carry: 0.6 } },
  'lab.stokes': { double: { h: 1.8 }, flat: { h: 0 }, below: { h: -1 }, zero: { field: 'balanced' } },
  'lab.gauss': { outside: { qx: 2.3 }, bend: { bend: 1 }, two: { set: 'two' }, cancel: { set: 'dipole' } }
};
/* A slider stops only on its steps, so a goal must hold at a stop close to the exact answer. */
const onStep = (p, x) => (p && p.step && typeof x === 'number' ? Number((p.min + Math.round((x - p.min) / p.step) * p.step).toFixed(9)) : x);

test('each goal can be reached with values the controls offer, and no goal is met at the start', () => {
  all.forEach(def => {
    assert.deepEqual(Object.keys(REACHED[def.id]), Object.keys(def.goals), def.id);
    Object.entries(REACHED[def.id]).forEach(([goal, exact]) => {
      const patch = {};
      Object.entries(exact).forEach(([key, x]) => {
        const p = def.params[key];
        patch[key] = onStep(p, x);
        assert.ok(p.options ? p.options.includes(x) : typeof x !== 'number' || (patch[key] >= p.min && patch[key] <= p.max), `${def.id} ${goal} ${key}`);
      });
      assert.equal(met(def.id, goal, patch), true, `${def.id} ${goal} is reachable`);
      assert.equal(met(def.id, goal, {}), false, `${def.id} ${goal} is open at the start`);
    });
  });
});

test('the 2D fallbacks draw every choice and offer a knob', () => {
  /* The columns lab works through its sliders and choices alone. */
  const sliders = ['lab.double-integral'];
  all.forEach(def => {
    const params = site.MathWidgets.defaults(def);
    const fig = site.MathFig.create(null, { view: def.fallbackView || def.view, equal: true, state: params, derive: def.derive });
    const handle = fig.handle;
    let knobs = 0;
    fig.handle = (...args) => { knobs += 1; return handle.apply(fig, args); };
    def.fallback(fig, params);
    if (!sliders.includes(def.id)) assert.ok(knobs > 0, `${def.id} needs a knob`);
    Object.entries(def.params).forEach(([key, p]) => {
      (p.options || (typeof p.default === 'number' ? [p.min, p.max] : [!p.default])).forEach(value => fig.set({ [key]: value }));
      fig.set({ [key]: p.default });
    });
    fig.destroy();
  });
});
