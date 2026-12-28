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
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/sdk/lab3d.js', 'js/labs/geometry_labs.js', 'js/labs/linear_labs.js']
    .forEach(file => vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file }));
  return context;
}
const site = load();
const K = site.Lab3D._math;
const G = site.GeometryLabs._math;
const L = site.LinearLabs._math;
const all = site.GeometryLabs.definitions.concat(site.LinearLabs.definitions);
const lab = id => all.find(d => d.id === id);

const near = (a, b, eps = 1e-9, note = '') => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b} ${note}`);
const close = (p, q, eps = 1e-9, note = '') => p.forEach((x, i) => near(x, q[i], eps, note));
const minus = (a, b) => a.map((x, i) => x - b[i]);
const dist = (a, b) => Math.hypot(...minus(a, b));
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

/* ================= Framework ================= */

test('Lab3D loads without a DOM and starts with no live objects', () => {
  assert.equal(site.Lab3D.supported, false);
  const counts = site.Lab3D.stats();
  ['labs', 'frames', 'contexts', 'geometries', 'materials', 'textures', 'targets', 'instances', 'listeners', 'observers'].forEach(k => assert.equal(counts[k], 0, k));
  assert.throws(() => site.Lab3D.mount(null, all[0]), /document/);
});

test('camera math: angles, nearest turn, framing, and a spring that never overshoots', () => {
  const next = random(3);
  for (let i = 0; i < 200; i++) {
    const p = [next() * 8 - 4, next() * 8 - 4, next() * 8 - 4];
    close(K.fromSpherical(K.toSpherical(p)), p, 1e-9);
    const from = next() * 40 - 20;
    const to = next() * 40 - 20;
    const turned = K.nearestTurn(from, to);
    assert.ok(Math.abs(turned - from) <= Math.PI + 1e-9);
    near(Math.cos(turned), Math.cos(to), 1e-9);
    near(Math.sin(turned), Math.sin(to), 1e-9);
  }
  /* The framed sphere touches the narrower side of the view cone. */
  near(Math.sin(13 * Math.PI / 180) * K.fitDistance(2, 26, 1.6), 2);
  assert.ok(K.fitDistance(2, 26, 0.6) > K.fitDistance(2, 26, 1));
  assert.ok(K.fitDistance(2, 26, 1.6, 6) >= K.fitDistance(2, 26, 1.6));
  /* One long step equals many short ones, and the value stays on its side of the goal. */
  let [x, v] = [1, 0];
  for (let i = 0; i < 100; i++) { [x, v] = K.approach(x, v, 0, 9, 0.005); assert.ok(x >= 0); }
  near(x, K.approach(1, 0, 0, 9, 0.5)[0], 1e-9);
});

test('the orbit keeps its limits, springs home, and slows down after a flick', () => {
  const orbit = new K.Orbit({ theta: 0.4, phi: 1 });
  orbit.rotate(0, 50);
  assert.equal(orbit.phi, orbit.maxPhi);
  orbit.rotate(0, -50);
  assert.equal(orbit.phi, orbit.minPhi);
  for (let i = 0; i < 40; i++) orbit.zoomBy(2);
  assert.ok(orbit.zoom <= 1.9);
  orbit.fling(100, 0);
  assert.ok(orbit.v.theta <= 3.2);
  let steps = 0;
  while (orbit.step(1 / 60) && steps < 1000) steps += 1;
  assert.ok(steps > 5 && steps < 120, `stopped after ${steps} frames`);
  orbit.to({ theta: 0.4 + 4 * Math.PI, phi: 1 });
  while (orbit.step(1 / 60)) { /* run to rest */ }
  near(Math.cos(orbit.theta), Math.cos(0.4));
  assert.deepEqual([orbit.phi, orbit.zoom], [1, 1]);
});

test('numbers glide between states, and discrete parameters change at once', () => {
  assert.equal(K.glides({ min: 0, max: 5 }, 1, 3), true);
  assert.equal(K.glides(undefined, 1, 3), true);
  assert.equal(K.glides({ min: 0, max: 5, discrete: true }, 1, 3), false);
  assert.equal(K.glides({ options: ['a', 'b'] }, 'a', 'b'), false);
  assert.equal(K.glides({ default: false }, false, true), false);
});

test('handle constraints return points on the plane, the line, and the sphere', () => {
  const next = random(11);
  const dirOf = () => L.unit([next() * 2 - 1, next() * 2 - 1, next() * 2 - 1]);
  for (let i = 0; i < 200; i++) {
    const ray = { origin: [next() * 6 - 3, next() * 6 - 3, next() * 6 + 4], dir: dirOf() };
    const n = dirOf();
    const p = K.rayPlane(ray, [0.2, 0.1, 0.4], n);
    if (p) { near(L.dot(minus(p, [0.2, 0.1, 0.4]), n), 0, 1e-6 * (1 + dist(p, ray.origin))); near(L.norm(L.cross(minus(p, ray.origin), ray.dir)), 0, 1e-6 * (1 + dist(p, ray.origin))); }
    const from = [1, 0, 0];
    const along = dirOf();
    const s = K.rayLine(ray, from, along);
    if (s !== null) {
      /* The connector between the two closest points is perpendicular to the line. */
      const at = from.map((x, k) => x + along[k] * s);
      const w = minus(at, ray.origin);
      const t = L.dot(w, ray.dir);
      near(L.dot(w.map((x, k) => x - ray.dir[k] * t), along), 0, 1e-6 * (1 + Math.abs(s)));
    }
    near(dist(K.raySphere(ray, [0, 0, 0], 1.5), [0, 0, 0]), 1.5, 1e-8);
  }
  close(K.raySphere({ origin: [0, 0, 5], dir: [0, 0, -1] }, [0, 0, 0], 1), [0, 0, 1]);
  assert.equal(K.rayPlane({ origin: [0, 0, 5], dir: [1, 0, 0] }, [0, 0, 0], [0, 0, 1]), null);
  assert.equal(K.rayLine({ origin: [0, 0, 5], dir: [1, 0, 0] }, [0, 0, 0], [1, 0, 0]), null);
});

test('isolines follow the level set and round levels stay inside the range', () => {
  const n = 80;
  const at = i => i / n * 4 - 2;
  const z = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) z.push(at(i) ** 2 + at(j) ** 2);
  let length = 0;
  K.isolines(z, n, n, [1], (ax, ay, bx, by, level) => {
    assert.equal(level, 1);
    near(Math.hypot(at(ax), at(ay)), 1, 2e-3);
    length += Math.hypot(at(ax) - at(bx), at(ay) - at(by));
  });
  near(length, 2 * Math.PI, 0.01);
  const levels = K.niceLevels(-1.3, 2.1, 7);
  assert.ok(levels.length >= 5 && levels.length <= 10);
  assert.ok(levels.every(v => v > -1.3 && v < 2.1));
  assert.equal(K.niceLevels(1, 1, 5).length, 0);
});

test('tube frames stay orthonormal and turn as little as possible', () => {
  const helix = Array.from({ length: 200 }, (_, i) => [Math.cos(i / 12), Math.sin(i / 12), i / 60]);
  const frames = K.tubeFrames(helix, false);
  frames.forEach(({ t, u, v }, i) => {
    near(L.dot(t, u), 0); near(L.dot(t, v), 0); near(L.dot(u, v), 0); near(L.norm(u), 1); near(L.norm(v), 1);
    if (i) assert.ok(L.dot(u, frames[i - 1].u) > 0.98);
  });
});

test('the local label solver separates labels, avoids knobs, and stays in the frame', () => {
  const items = [0, 1, 2].map(i => ({ x: 100 + i * 6, y: 80, w: 50, h: 20, prefer: 'n', priority: i }));
  const env = { width: 240, height: 160, knobs: [{ x: 100, y: 60, r: 14 }] };
  const boxes = K.solveLabels(items, env).filter(b => !b.hidden);
  assert.ok(boxes.length >= 2);
  boxes.forEach((a, i) => {
    assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= 240 && a.y + a.h <= 160);
    boxes.slice(i + 1).forEach(b => assert.ok(a.x + a.w <= b.x + 1 || b.x + b.w <= a.x + 1 || a.y + a.h <= b.y + 1 || b.y + b.h <= a.y + 1));
  });
});

test('extruded solids are closed with outward faces, whichever way the outline runs', () => {
  const outline = [[0, 0], [2, 0], [2, 1], [0, 3]];
  [outline, outline.slice().reverse()].forEach(ring => {
    const { vertices, faces } = K.prismOf(ring, 0, 1.5);
    const { area, volume } = G.measure(vertices, faces);
    near(volume, 4 * 1.5);
    near(area, 2 * 4 + 1.5 * (2 + 1 + Math.sqrt(8) + 3));
    const edges = K.edgeFaces(faces);
    assert.equal(vertices.length - edges.length + faces.length, 2);
    assert.ok(edges.every(e => e[2] !== e[3]));
  });
});

/* ================= Solids and nets ================= */

const S5 = Math.sqrt(5);
const PLATONIC = {
  tetrahedron: { count: [4, 6, 4], area: Math.sqrt(3), volume: Math.SQRT2 / 12 },
  cube: { count: [8, 12, 6], area: 6, volume: 1 },
  octahedron: { count: [6, 12, 8], area: 2 * Math.sqrt(3), volume: Math.SQRT2 / 3 },
  dodecahedron: { count: [20, 30, 12], area: 3 * Math.sqrt(25 + 10 * S5), volume: (15 + 7 * S5) / 4 },
  icosahedron: { count: [12, 30, 20], area: 5 * Math.sqrt(3), volume: 5 * (3 + S5) / 12 }
};
const families = ['prism', 'pyramid'].flatMap(solid => [3, 4, 5, 6, 7, 8].map(n => ({ solid, n, edge: 1.3, height: 1.7 })));

test('Platonic solids match their closed forms and scale with the edge', () => {
  Object.entries(PLATONIC).forEach(([solid, { count, area, volume }]) => {
    [1, 1.7].forEach(edge => {
      const p = G.polyhedron({ solid, edge });
      assert.deepEqual([p.V, p.E, p.F], count, solid);
      near(p.area, area * edge ** 2, 1e-9, solid);
      near(p.volume, volume * edge ** 3, 1e-9, solid);
      p.edges.forEach(e => near(dist(p.vertices[e.a], p.vertices[e.b]), edge, 1e-9, solid));
    });
  });
});

test('prisms and pyramids match their closed forms', () => {
  families.forEach(q => {
    const { solid, n, edge, height } = q;
    const p = G.polyhedron(q);
    const apothem = edge / (2 * Math.tan(Math.PI / n));
    const base = n * edge * apothem / 2;
    assert.deepEqual([p.V, p.E, p.F], solid === 'prism' ? [2 * n, 3 * n, n + 2] : [n + 1, 2 * n, n + 1]);
    near(p.volume, solid === 'prism' ? base * height : base * height / 3, 1e-9);
    near(p.area, solid === 'prism' ? 2 * base + n * edge * height : base + n * edge * Math.hypot(height, apothem) / 2, 1e-9);
  });
});

test('every solid has Euler characteristic 2 and unfolds to a flat net without overlap', () => {
  Object.keys(PLATONIC).map(solid => ({ solid, edge: 1 })).concat(families).forEach(q => {
    const name = `${q.solid} ${q.n || ''}`;
    const p = G.polyhedron(q);
    assert.equal(p.chi, 2, name);
    assert.ok(p.edges.every(e => e.faces.length === 2), name);
    const tree = p.net.tree;
    assert.equal(tree.length, p.F);
    assert.equal(new Set(tree.map(k => k.face)).size, p.F);
    G.unfold(p, tree, 0).forEach((face, f) => face.forEach((v, i) => close(v, p.vertices[p.faces[f][i]], 1e-12, name)));
    const flat = G.unfold(p, tree, 1);
    flat.flat().forEach(v => near(v[2], 0, 1e-9, name));
    assert.equal(G.overlaps(flat), false, name);
    /* Faces stay rigid on the way, hinges stay shut, and nothing sinks through the floor. */
    [0.3, 0.7, 1].forEach(t => {
      const open = G.unfold(p, tree, t);
      open.forEach((face, f) => face.forEach((v, i) => {
        const j = (i + 1) % face.length;
        near(dist(v, face[j]), dist(p.vertices[p.faces[f][i]], p.vertices[p.faces[f][j]]), 1e-9, name);
        assert.ok(v[2] > -1e-9, `${name} dips to ${v[2]} at ${t}`);
      }));
      tree.filter(k => k.parent >= 0).forEach(k => [k.a, k.b].forEach(v => close(open[k.face][p.faces[k.face].indexOf(v)], open[k.parent][p.faces[k.parent].indexOf(v)], 1e-9, name)));
    });
    const shoelace = face => Math.abs(face.reduce((sum, a, i) => { const b = face[(i + 1) % face.length]; return sum + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
    near(flat.reduce((sum, face) => sum + shoelace(face), 0), p.area, 1e-9, name);
  });
});

test('the overlap test sees crossing polygons and allows shared edges', () => {
  const square = (x, y) => [[x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0]];
  assert.equal(G.overlaps([square(0, 0), square(1, 0)]), false);
  assert.equal(G.overlaps([square(0, 0), square(0.9, 0.2)]), true);
});

/* ================= Equal slices ================= */

test('disc and ring agree at every height and add up to the volume', () => {
  const R = 3;
  const steps = 2000;
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    const c = G.slices(R, (i + 0.5) * R / steps);
    near(c.ball, c.ring, 1e-9);
    sum += c.ball * R / steps;
  }
  near(sum, 2 / 3 * Math.PI * R ** 3, 1e-4);
  near(G.slices(R, 0).volume, 18 * Math.PI);
  near(G.slices(R, R).ball, 0);
});

/* ================= Sections of a cone ================= */

test('conics are named by the tilt of the plane', () => {
  const kind = (tilt, shift = 1, half = 35) => G.conic({ tilt, half, shift }).type;
  assert.deepEqual([0, 20, 54, 55, 56, 90].map(t => kind(t)), ['circle', 'ellipse', 'ellipse', 'parabola', 'hyperbola', 'hyperbola']);
  assert.deepEqual([0, 20, 55, 80].map(t => kind(t, 0)), ['point', 'point', 'line', 'crossing lines']);
  assert.equal(kind(45, 1, 45), 'parabola');
  for (let half = 25; half <= 50; half++) {
    assert.equal(kind(90 - half, 1, half), 'parabola');
    near(G.conic({ tilt: 90 - half, half, shift: 1 }).e, 1);
    assert.equal(kind(89 - half, 1, half), 'ellipse');
    assert.equal(kind(91 - half, 1, half), 'hyperbola');
  }
});

test('the drawn arcs lie on the cone and in the plane, inside the cut-off', () => {
  const H = 2.7;
  [[0, 1], [20, 1.15], [35, -1.4], [55, 0.9], [70, 0.5], [80, 1.15], [90, -0.8]].forEach(([tilt, shift]) => {
    const c = G.conic({ tilt, half: 35, shift });
    const arcs = G.conicArcs(c, H);
    assert.ok(arcs.length, `${tilt}, ${shift}`);
    arcs.forEach(arc => arc.points.forEach(p => {
      near(Math.hypot(p[0], p[1]), c.k * Math.abs(p[2]), 1e-9);
      near(G.dot(p, c.n), shift, 1e-9);
      assert.ok(Math.abs(p[2]) <= H + 1e-9);
      /* The quadratic in plane coordinates describes the same points. */
      const u = G.dot(G.sub(p, G.scale(c.n, shift)), c.e1);
      near(p[1] ** 2, c.A * u * u + c.B * u + c.C, 1e-8);
    }));
  });
  assert.equal(G.conicArcs(G.conic({ tilt: 80, half: 35, shift: 1.15 }), H).length, 2);
  assert.equal(G.conicArcs(G.conic({ tilt: 20, half: 35, shift: 1.15 }), H)[0].closed, true);
  assert.equal(G.conicArcs(G.conic({ tilt: 20, half: 35, shift: 0 }), H).length, 0);
});

test('the tangent spheres touch the plane at the foci, and the eccentricity follows from them', () => {
  const spread = (values, note) => near(Math.max(...values), Math.min(...values), 1e-7, note);
  [[20, 1.15], [35, -1.4], [70, 0.5], [80, 1.15]].forEach(([tilt, shift]) => {
    const c = G.conic({ tilt, half: 35, shift });
    assert.equal(c.spheres.length, 2);
    c.spheres.forEach(({ center, radius, focus }) => {
      near(Math.abs(G.dot(center, c.n) - shift), radius, 1e-9);                       /* touches the plane */
      near(Math.abs(center[2]) * Math.sin(35 * Math.PI / 180), radius, 1e-9);         /* touches the cone */
      near(G.dot(focus, c.n), shift, 1e-9);
      near(dist(focus, center), radius, 1e-9);
    });
    const points = G.conicArcs(c, 2.7).flatMap(arc => arc.points);
    const [f, g] = c.foci;
    /* Ellipse: the distances to the foci have a constant sum. Hyperbola: a constant difference. */
    const total = points.map(p => (c.type === 'ellipse' ? dist(p, f) + dist(p, g) : Math.abs(dist(p, f) - dist(p, g))));
    spread(total, c.type);
    near(dist(f, g) / total[0], c.e, 1e-7, `eccentricity at ${tilt}`);
  });
  /* Parabola: one focus, and the distance to it equals the distance to a directrix. */
  const c = G.conic({ tilt: 55, half: 35, shift: 1 });
  assert.equal(c.foci.length, 1);
  const from = G.conicArcs(c, 2.7)[0].points.map(p => [dist(p, c.foci[0]), G.dot(p, c.e1)]);
  const sign = Math.sign((from[0][0] - from[80][0]) * (from[0][1] - from[80][1]));
  spread(from.map(([d, u]) => d - sign * u), 'directrix');
});

/* ================= Matrices ================= */

const residual = (m, value, v) => L.norm(minus(L.apply(m, v), v.map(x => x * value)));

test('determinants, rotations, and the path from the identity', () => {
  near(L.det([[2, 0, 1], [1, 3, 0], [0, 1, 1]]), 7);
  const next = random(5);
  for (let i = 0; i < 100; i++) {
    const axis = [next() - 0.5, next() - 0.5, next() - 0.5];
    const angle = next() * 6;
    const m = L.rotation(axis, angle);
    near(L.det(m), 1);
    near(L.trace(m), 1 + 2 * Math.cos(angle));
    close(L.apply(m, L.unit(axis)), L.unit(axis));
  }
  close(L.apply(L.rotation([0, 0, 1], Math.PI / 2), [1, 0, 0]), [0, 1, 0]);
  /* A rotation keeps its volume all the way; a shear does too. */
  [0, 0.25, 0.5, 1].forEach(t => {
    near(stateOf(lab('lab.linear-map'), { preset: 'rotation', t }).volume, 1);
    near(stateOf(lab('lab.linear-map'), { preset: 'shear', t }).volume, 1);
  });
});

test('symmetric matrices give an orthonormal eigenbasis, also when eigenvalues repeat', () => {
  const next = random(21);
  const check = m => {
    const list = L.symmetricEigen(m);
    list.forEach((p, i) => {
      near(residual(m, p.value, p.vector), 0, 1e-10);
      list.forEach((q, j) => near(L.dot(p.vector, q.vector), i === j ? 1 : 0, 1e-10));
    });
    near(list.reduce((sum, p) => sum + p.value, 0), L.trace(m), 1e-10);
    near(list.reduce((product, p) => product * p.value, 1), L.det(m), 1e-9);
  };
  for (let i = 0; i < 300; i++) {
    const [a, b, c, d, e, f] = Array.from({ length: 6 }, () => next() * 6 - 3);
    check([[a, b, c], [b, d, e], [c, e, f]]);
  }
  check([[2, 1, 1], [1, 2, 1], [1, 1, 2]]);
  const twice = L.eigen([[2, 1, 1], [1, 2, 1], [1, 1, 2]]);
  assert.deepEqual(Array.from(twice.pairs, p => [Math.round(p.value * 1e9) / 1e9, p.multiplicity, p.vectors.length]), [[4, 1, 1], [1, 2, 2]]);
  assert.equal(L.eigen([[1, 0, 0], [0, 1, 0], [0, 0, 1]]).pairs[0].vectors.length, 3);
});

test('general matrices: real eigenpairs, complex pairs, repeated and defective cases', () => {
  const next = random(8);
  for (let i = 0; i < 2000; i++) {
    const m = [0, 1, 2].map(() => [0, 1, 2].map(() => next() * 6 - 3));
    const { pairs, complex } = L.eigen(m);
    assert.ok(pairs.length >= 1);
    pairs.forEach(p => p.vectors.forEach(v => { near(L.norm(v), 1, 1e-9); near(residual(m, p.value, v), 0, 1e-4); }));
    const real = pairs.reduce((sum, p) => sum + p.value * p.multiplicity, 0);
    near(real + (complex ? 2 * complex.re : 0), L.trace(m), 1e-6);
    if (complex) near(pairs[0].value * (complex.re ** 2 + complex.im ** 2), L.det(m), 1e-6);
  }
  const skew = L.eigen([[1.8, 0.8, 0], [0, 1, 0], [0, 0, 0.6]]);
  close(Array.from(skew.pairs, p => p.value), [1.8, 1, 0.6], 1e-9);
  close(skew.pairs[1].vectors[0].map(Math.abs), [Math.SQRT1_2, Math.SQRT1_2, 0], 1e-6);
  /* A shear has one eigenvalue of algebraic multiplicity 3 and only a plane of eigenvectors. */
  const shear = L.eigen([[1, 0, 1], [0, 1, 0], [0, 0, 1]]);
  assert.deepEqual([shear.pairs.length, shear.pairs[0].multiplicity, shear.pairs[0].vectors.length], [1, 3, 2]);
  shear.pairs[0].vectors.forEach(v => near(v[2], 0, 1e-9));
  /* A rotation keeps its axis and has the complex pair cos a +- i sin a. */
  const turn = L.eigen(L.rotation([1, 0, 1], 70 * Math.PI / 180));
  assert.equal(turn.pairs.length, 1);
  close(turn.pairs[0].vectors[0], [Math.SQRT1_2, 0, Math.SQRT1_2], 1e-9);
  near(turn.complex.re, Math.cos(70 * Math.PI / 180));
  near(turn.complex.im, Math.sin(70 * Math.PI / 180));
});

test('the probe snaps to a nearby eigenvector, and to the nearest vector of an eigenplane', () => {
  const diagonal = L.eigen([[3, 0, 0], [0, 2, 0], [0, 0, 1]]);
  const tilted = L.rotation([0, 0, 1], 3 * Math.PI / 180);
  close(L.nearestEigen(diagonal, L.apply(tilted, [-1, 0, 0]), 4).vector, [-1, 0, 0], 1e-9);
  assert.equal(L.nearestEigen(diagonal, L.apply(tilted, [1, 0, 0]), 2), null);
  const plane = L.eigen([[2, 0, 0], [0, 2, 0], [0, 0, 1]]);
  const v = L.unit([1, 2, 0.05]);
  close(L.nearestEigen(plane, v, 4).vector, L.unit([1, 2, 0]), 1e-9);
  near(L.turnAngle([[0, -1, 0], [1, 0, 0], [0, 0, 1]], [1, 0, 0]), 90);
  near(L.turnAngle([[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [1, 0, 0]), 180);
  assert.equal(L.turnAngle([[0, 0, 0], [0, 1, 0], [0, 0, 1]], [1, 0, 0]), null);
});

/* ================= Framing ================= */

test('a framed camera shows every point and stands no farther away than it must', () => {
  const next = random(21);
  for (let i = 0; i < 300; i++) {
    const points = Array.from({ length: 9 }, () => [next() * 6 - 3, next() * 6 - 3, next() * 4 - 2]);
    const back = K.fromSpherical({ theta: next() * 6.28, phi: 0.02 + next() * 1.9 });
    const right = L.unit(L.cross([0, 0, 1], back));
    const up = L.cross(back, right);
    const free = { side: 0.15 + next() * 0.4, top: 0.1 + next() * 0.15, bottom: 0.15 + next() * 0.1 };
    const { distance, shift } = K.frameFit(points, { right, up, back }, free);
    const slack = d => points.map(p => {
      const depth = d - L.dot(p, back);
      const [x, y] = [L.dot(p, right) - shift[0], L.dot(p, up) - shift[1]];
      return Math.min(free.side * depth - Math.abs(x), free.top * depth - y, free.bottom * depth + y);
    });
    assert.ok(Math.min(...slack(distance)) > -1e-9, 'all points are visible');
    assert.ok(Math.min(...slack(distance * 0.999)) < 0, 'a closer camera would lose a point');
  }
});

test('the drawn piece of the cutting plane ends at the cone, and its tilt knob inverts exactly', () => {
  for (let tilt = 0; tilt <= 90; tilt += 5) {
    for (let shift = -2.2; shift <= 2.2; shift += 0.55) {
      const [lo, hi] = G.patchOf(tilt, shift);
      assert.ok(lo < -0.4 && hi > 0.4, `tilt ${tilt}, shift ${shift}`);
      const a = tilt * Math.PI / 180;
      [lo, hi].forEach(t => {
        const p = [shift * Math.sin(a) + t * Math.cos(a), 0, shift * Math.cos(a) - t * Math.sin(a)];
        assert.ok(Math.abs(p[2]) <= 2.85 + 1e-9);
        if (t > 0) near(G.tiltThrough(p, shift), tilt, 1e-6);
      });
    }
  }
});

/* ================= Singular values, subspaces, least squares ================= */

const biggest = m => Math.max(...m.flat().map(Math.abs));
const gapOf = (a, b) => biggest(a.map((row, i) => row.map((x, j) => x - b[i][j])));
const EYE = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const samples = (count, seed) => {
  const next = random(seed);
  return Array.from({ length: count }, (_, n) => {
    const m = [0, 1, 2].map(() => [0, 1, 2].map(() => (n % 2 ? next() * 4 - 2 : Math.round(next() * 4 - 2))));
    if (n % 5 === 0) m[2] = m[0].map((x, j) => x - m[1][j]);
    if (n % 25 === 0) { m[1] = m[0].map(x => 2 * x); m[2] = m[0].map(x => -x); }
    return m;
  });
};

test('a rotation is recovered from its axis and angle, half turns included', () => {
  const next = random(5);
  for (let i = 0; i < 200; i++) {
    const angle = i % 10 ? next() * Math.PI : Math.PI;
    const r = L.rotation([next() - 0.5, next() - 0.5, next() - 0.5], angle);
    const found = L.axisAngle(r);
    near(found.angle, angle, 1e-6);
    assert.ok(gapOf(L.rotation(found.axis, found.angle), r) < 1e-6);
  }
  assert.equal(L.axisAngle(EYE).angle, 0);
});

test('A = U S V^T with two rotations, for every rank and for mirrors', () => {
  const ranks = new Set();
  samples(600, 11).concat([[[0, 0, 0], [0, 0, 0], [0, 0, 0]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]]]).forEach(m => {
    const f = L.svd(m);
    const [U, V] = [L.transpose(f.u), L.transpose(f.v)];
    assert.ok(gapOf(L.multiply(U, L.multiply(EYE.map((row, i) => row.map(x => x * f.s[i])), f.v)), m) < 1e-9);
    [U, V].forEach(q => { assert.ok(gapOf(L.multiply(q, L.transpose(q)), EYE) < 1e-9); near(L.det(q), 1, 1e-9); });
    assert.ok(f.s[0] >= f.s[1] - 1e-9 && f.s[1] >= Math.abs(f.s[2]) - 1e-7);
    assert.equal(Math.sign(f.s[2]) || 0, Math.abs(L.det(m)) < 1e-9 ? 0 : Math.sign(L.det(m)));
    /* The stages start at the identity, pass a rotation, and end at A. */
    assert.ok(gapOf(L.stageMatrix(f, 0), EYE) < 1e-12);
    assert.ok(gapOf(L.stageMatrix(f, 1), f.v) < 1e-9);
    assert.ok(gapOf(L.stageMatrix(f, 3), m) < 1e-9);
    const half = L.stageMatrix(f, 0.5);
    assert.ok(gapOf(L.multiply(half, L.transpose(half)), EYE) < 1e-9, 'the first turn stays a rotation');
    ranks.add(f.rank);
  });
  assert.deepEqual([...ranks].sort(), [0, 1, 2, 3]);
});

test('singular values match closed forms', () => {
  const golden = (1 + Math.sqrt(5)) / 2;
  close(L.svd([[1, 0, 1], [0, 1, 0], [0, 0, 1]]).s, [golden, 1, 1 / golden], 1e-9);
  close(L.svd([[1.5, 0.5, 0], [0.5, 1.5, 0], [0, 0, 0.6]]).s, [2, 1, 0.6], 1e-9);
  close(L.svd([[0, -2, 0], [3, 0, 0], [0, 0, -1]]).s, [3, 2, -1], 1e-9);
  /* The largest factor is the largest stretch of any unit vector. */
  const next = random(8);
  samples(40, 4).forEach(m => {
    const top = L.svd(m).s[0];
    for (let i = 0; i < 40; i++) assert.ok(L.norm(L.apply(m, L.unit([next() - 0.5, next() - 0.5, next() - 0.5]))) <= top + 1e-9);
  });
  /* A symmetric matrix with positive eigenvalues turns back exactly. */
  const f = L.svd(L.FACTORS.symmetric);
  assert.ok(gapOf(f.u, f.v) < 1e-9);
});

test('the null space maps to zero, and the shortest solution reaches every point of the column space', () => {
  const next = random(13);
  samples(300, 17).forEach(m => {
    const f = L.svd(m);
    const x = [next() * 2 - 1, next() * 2 - 1, next() * 2 - 1];
    const lost = L.nullPart(f, x);
    near(L.norm(L.apply(m, lost)), 0, 1e-6);
    near(L.dot(lost, minus(x, lost)), 0, 1e-9);
    const y = L.apply(m, x);
    const shortest = L.solveShortest(f, y);
    close(L.apply(m, shortest), y, 1e-6);
    assert.ok(L.norm(shortest) <= L.norm(x) + 1e-6);
  });
  /* The presets keep the promise in their names, and the null spaces lie where the figure says. */
  assert.deepEqual(['one', 'two', 'three'].map(k => L.svd(L.RANKS[k]).rank), [1, 2, 3]);
  close(L.apply(L.RANKS.two, [1, 1, 1]), [0, 0, 0], 1e-12);
  [[1, 1, 0], [2, 0, -1]].forEach(v => close(L.apply(L.RANKS.one, v), [0, 0, 0], 1e-12));
});

test('least squares solves the normal equations, and no other point is closer', () => {
  const known = L.leastSquares([1, 0, 0.5], [0, 1, 0.5], [0.5, 0.5, 2]);
  close(known.x, [1, 1], 1e-12);
  close(known.p, [1, 1, 1], 1e-12);
  near(L.dot(known.e, known.e), 1.5, 1e-12);
  const next = random(31);
  const vector = () => [next() * 4 - 2, next() * 4 - 2, next() * 4 - 2];
  for (let i = 0; i < 300; i++) {
    const [a1, b] = [vector(), vector()];
    /* Every tenth pair of columns is parallel. */
    const a2 = i % 10 ? vector() : a1.map(x => x * -1.5);
    const { p, e } = L.leastSquares(a1, a2, b);
    near(L.dot(e, a1), 0, 1e-7);
    near(L.dot(e, a2), 0, 1e-7);
    for (let k = 0; k < 10; k++) {
      const [s, t] = [next() * 4 - 2, next() * 4 - 2];
      assert.ok(dist(b, a1.map((x, j) => s * x + t * a2[j])) >= dist(b, p) - 1e-9);
    }
  }
});

test('knobs click into place under the pointer, and arrow keys can always leave again', () => {
  /* x: next to the null line, then one key press away from it. */
  const sub3 = stateOf(lab('lab.subspaces'));
  const pack = p => ({ x1: p.x1, x2: p.x2, x3: p.x3 });
  const held = pack(L.placeInput(sub3, [0.55, 0.45, 0.5], 'pointer'));
  assert.equal(met('lab.subspaces', 'lost', held), true);
  const there = stateOf(lab('lab.subspaces'), held);
  const moved = L.placeInput(there, [there.x[0] + 0.1, there.x[1], there.x[2]], 'keys');
  close([moved.x1, moved.x2, moved.x3], [there.x[0] + 0.1, there.x[1], there.x[2]], 1e-12);
  /* Coming back by key clicks in again. */
  const back = stateOf(lab('lab.subspaces'), pack(moved));
  assert.equal(met('lab.subspaces', 'lost', pack(L.placeInput(back, there.x, 'keys'))), true);
  /* The 2D figure moves x with x2 fixed, and that plane meets the null line. */
  const page = L.flat.upright(L.flat([-0.45, -0.5, -0.52]), -0.5);
  close(page, [-0.45, -0.5, -0.52], 1e-12);
  assert.equal(met('lab.subspaces', 'lost', pack(L.placeInput(sub3, page, 'pointer'))), true);
  /* Ax and b. */
  const plane = stateOf(lab('lab.least-squares'));
  const guess = L.placeGuess(plane, [1.05, 0.97, 1.01], 'pointer');
  close([guess.x1, guess.x2], [1, 1], 1e-9);
  const best = stateOf(lab('lab.least-squares'), { x1: 1, x2: 1 });
  const step = L.placeGuess(best, [1.1, 1, 1.05], 'keys');
  close([step.x1, step.x2], [1.1, 1], 1e-9);
  assert.equal(met('lab.least-squares', 'shadow', L.placeTarget(plane, [-0.55, -0.5, 1.05], 'pointer')), true);
  const inside = L.placeTarget(plane, [0.6, 0.4, 0.55], 'pointer');
  near(inside.b3, 0.5 * (inside.b1 + inside.b2), 1e-9);
  /* v on an eigenvector: the smallest key step is one degree. */
  const probe = stateOf(lab('lab.eigenvectors'), { px: 0, py: 0, pz: 1 });
  const tilted = [Math.sin(Math.PI / 180), 0, Math.cos(Math.PI / 180)];
  close(Object.values(L.aim(probe, tilted, 'keys')), tilted, 1e-12);
  close(Object.values(L.aim(probe, tilted, 'pointer')), [0, 0, 1], 1e-9);
  assert.equal(L.sourceOf([0.3, 0.45], [0.3, 0.4], 0.05), 'keys');
  assert.equal(L.sourceOf([0.31, 0.45], [0.3, 0.4], 0.05), 'pointer');
});

/* ================= Labs ================= */

test('the labs register and describe every preset in words', () => {
  assert.deepEqual(Array.from(all, d => d.id), ['lab.solids-explorer', 'lab.cavalieri', 'lab.cone-sections', 'lab.linear-map', 'lab.eigenvectors', 'lab.subspaces', 'lab.least-squares', 'lab.svd']);
  all.forEach(def => {
    assert.deepEqual(Array.from(site.MathWidgets.validate(def)), [], def.id);
    assert.equal(site.MathWidgets.get(def.id), def);
    const choices = def.controls.filter(c => c.type === 'segmented').flatMap(c => c.options.map(o => ({ [c.key]: o.value })));
    [{}].concat(choices).forEach(patch => {
      const s = stateOf(def, patch);
      const said = [def.describe(s)].concat(def.readout.filter(r => !r.show || r.show(s)).map(r => r.value(s)));
      said.forEach(line => assert.ok(typeof line === 'string' && line && !/NaN|undefined|Infinity|\[object/.test(line), `${def.id}: ${line}`));
      Object.values(def.goals).forEach(g => assert.equal(typeof g.check(s), 'boolean', `${def.id}: ${g.prompt}`));
    });
  });
});

test('a card without the target b does not speak of it', () => {
  const def = lab('lab.subspaces');
  assert.match(def.describe(stateOf(def)), /The target/);
  assert.doesNotMatch(def.describe(stateOf(def, { target: false })), /target/);
});

test('each goal can be reached and stays unmet elsewhere', () => {
  const cases = [
    ['lab.solids-explorer', 'net', { unfold: 1 }, {}],
    ['lab.solids-explorer', 'twenty', { solid: 'icosahedron' }, { solid: 'dodecahedron' }],
    ['lab.solids-explorer', 'tenCorners', { solid: 'prism', n: 5 }, { solid: 'pyramid', n: 5 }],
    ['lab.solids-explorer', 'eightEdges', { solid: 'pyramid', n: 4 }, { solid: 'octahedron' }],
    ['lab.cavalieri', 'half', { h: 2.1 }, { h: 1.5 }],
    ['lab.cavalieri', 'base', { h: 0 }, { h: 0.5 }],
    ['lab.cavalieri', 'top', { h: 3 }, { h: 2.5 }],
    ['lab.cone-sections', 'circle', { tilt: 0 }, {}],
    ['lab.cone-sections', 'ellipse', { tilt: 35 }, { tilt: 25 }],
    ['lab.cone-sections', 'parabola', { tilt: 55 }, { tilt: 54 }],
    ['lab.cone-sections', 'hyperbola', { tilt: 80 }, { tilt: 58 }],
    ['lab.cone-sections', 'degenerate', { shift: 0 }, { shift: 0.05 }],
    ['lab.linear-map', 'flatten', { preset: 'projection' }, {}],
    ['lab.linear-map', 'flip', { preset: 'reflection' }, {}],
    ['lab.linear-map', 'double', { a11: 2 }, { a11: 1.5 }],
    ['lab.linear-map', 'sameVolume', { a11: 2, a22: 0.5 }, { preset: 'rotation' }],
    ['lab.eigenvectors', 'kept', { px: 0, py: 0, pz: 1 }, {}],
    ['lab.eigenvectors', 'largest', { px: 1, py: 1, pz: 0 }, { px: 1, py: -1, pz: 0 }],
    ['lab.eigenvectors', 'reversed', { preset: 'swap', px: 1, py: -1, pz: 0 }, { preset: 'swap', px: 1, py: 1, pz: 0 }],
    ['lab.eigenvectors', 'steady', { px: 1, py: -1, pz: 0 }, { px: 1, py: 1, pz: 0 }],
    ['lab.subspaces', 'line', { preset: 'one' }, { preset: 'one', t: 0.5 }],
    ['lab.subspaces', 'keep', { preset: 'three' }, {}],
    ['lab.subspaces', 'lost', { x1: 0.6, x2: 0.6, x3: 0.6 }, { x1: 0, x2: 0, x3: 0 }],
    /* (0.2, -0.5, -1.4) and every vector (1, 1, 1) away from it have the same image. */
    ['lab.subspaces', 'reach', { x1: 0.8, x2: 0.1, x3: -0.8 }, { x1: 0.8, x2: 0.1, x3: -0.6 }],
    ['lab.least-squares', 'closest', { x1: 1, x2: 1 }, { x1: 1, x2: 0.9 }],
    ['lab.least-squares', 'one', { x1: 1.2, x2: 0 }, { x1: 1, x2: 1 }],
    ['lab.least-squares', 'inside', { b1: 1, b2: 0.4, b3: 0.7, x1: 1, x2: 0.4 }, { b1: 1, b2: 0.4, b3: 0.7 }],
    ['lab.least-squares', 'shadow', { b1: -0.5, b2: -0.5, b3: 1 }, { b1: 0, b2: 0, b3: 0 }],
    ['lab.svd', 'align', { stage: 1 }, { stage: 0.9 }],
    ['lab.svd', 'finish', { stage: 3 }, { stage: 2 }],
    ['lab.svd', 'disc', { preset: 'flat', stage: 2 }, { preset: 'shear', stage: 2 }],
    ['lab.svd', 'undo', { preset: 'symmetric', stage: 3 }, { preset: 'shear', stage: 3 }]
  ];
  assert.equal(cases.length, all.reduce((sum, d) => sum + Object.keys(d.goals).length, 0), 'every goal has a case');
  cases.forEach(([id, goal, yes, no]) => {
    assert.equal(met(id, goal, yes), true, `${id} ${goal} is reachable`);
    assert.equal(met(id, goal, no), false, `${id} ${goal} is not always met`);
  });
});

test('"Show me" reaches every goal from any state the learner can leave behind', () => {
  const { widgets } = require('../tools/registry.cjs').loadWidgets();
  const labs = [...widgets.values()].filter(d => /(geometry|linear|calculus|field)_labs\.js$/.test(d.file));
  assert.ok(labs.length >= 21, `${labs.length} labs`);
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const choices = (d, k) => d.params[k].options || (d.controls.find(c => c.key === k && c.options) || { options: [] }).options.map(o => (o && typeof o === 'object' ? o.value : o));
  const move = (d, s, patch) => { const next = Object.assign({}, s, patch); return (d.constrain && d.constrain(next, patch, s)) || next; };
  labs.forEach(d => {
    const start = Object.fromEntries(Object.entries(d.params).map(([k, p]) => [k, p.default]));
    for (let i = 0; i < 8; i++) {
      const patch = {};
      Object.entries(d.params).forEach(([k, p]) => {
        if (/^a[123][123]$/.test(k)) return;
        const list = choices(d, k);
        if (list.length) patch[k] = list[Math.floor(random() * list.length)];
        else if (Number.isFinite(p.min)) patch[k] = p.step ? Number((p.min + Math.round(random() * (p.max - p.min) / p.step) * p.step).toFixed(6)) : p.min + random() * (p.max - p.min);
      });
      const s = move(d, start, patch);
      const full = Object.assign({}, d.derive ? d.derive(s) : {}, s);
      Object.entries(d.goals).forEach(([name, goal]) => {
        if (goal.check(full)) return;
        const solution = typeof goal.solution === 'function' ? goal.solution(full) : goal.solution;
        const where = `${d.id} ${name} from ${JSON.stringify(patch)}`;
        Object.entries(solution).forEach(([k, v]) => {
          assert.ok(d.params[k], `${where}: ${k}`);
          if (typeof v === 'number') assert.ok(v >= d.params[k].min - 1e-9 && v <= d.params[k].max + 1e-9, `${where}: ${k} = ${v}`);
        });
        const after = move(d, s, solution);
        assert.equal(goal.check(Object.assign({}, d.derive ? d.derive(after) : {}, after)), true, where);
      });
    }
  });
});

test('a preset fills the matrix, and a change by hand leaves the preset', () => {
  ['lab.linear-map', 'lab.eigenvectors', 'lab.subspaces', 'lab.svd'].forEach(id => {
    const def = lab(id);
    assert.equal(stateOf(def, { a12: 0.5 }).preset, 'custom');
    assert.equal(stateOf(def, { a12: 0.5 }).m[0][1], 0.5);
    def.controls.find(c => c.key === 'preset').options.forEach(o => {
      const s = stateOf(def, { preset: o.value });
      assert.equal(s.preset, o.value);
      /* Every entry lies inside its declared range, so a control or a lesson can hold it. */
      s.m.flat().forEach((x, i) => { const key = `a${Math.floor(i / 3) + 1}${i % 3 + 1}`; assert.ok(x >= def.params[key].min && x <= def.params[key].max, `${id} ${o.value} ${key}`); });
    });
  });
});

test('the 2D fallbacks draw, follow state, and offer knobs where a lab needs dragging', () => {
  all.forEach(def => {
    const params = site.MathWidgets.defaults(def);
    const fig = site.MathFig.create(null, { view: def.view, equal: true, state: params, derive: def.derive });
    const handle = fig.handle;
    let knobs = 0;
    fig.handle = (...args) => { knobs += 1; return handle.apply(fig, args); };
    def.fallback(fig, params);
    if (['lab.cavalieri', 'lab.linear-map', 'lab.eigenvectors', 'lab.subspaces', 'lab.least-squares'].includes(def.id)) assert.ok(knobs > 0, def.id);
    const first = def.controls.find(c => c.type === 'slider');
    fig.set({ [first.key]: first.min });
    fig.set({ [first.key]: first.max });
    fig.destroy();
  });
});
