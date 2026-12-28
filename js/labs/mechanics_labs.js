/* 3D labs for mechanics: free rotation, the heavy top, phase space, orbits, stress, and moments of inertia.
   See docs/widget-sdk.md section 4. z points up in every lab. Matrices are arrays of rows.
   Every model is a plain function of its parameters, and all of them are exported on _math for the tests. */
(function (root) {
  'use strict';
  const DEG = Math.PI / 180;
  const TAU = Math.PI * 2;

  /* ---------- Vectors and matrices ---------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => { const n = norm(a); return n > 0 ? scale(a, 1 / n) : [0, 0, 1]; };
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const round = (x, step) => Number((Math.round(x / step) * step).toFixed(6));
  const apply = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
  const column = (m, j) => [m[0][j], m[1][j], m[2][j]];
  const transpose = m => [0, 1, 2].map(i => column(m, i));
  const multiply = (a, b) => a.map(row => [0, 1, 2].map(j => dot(row, column(b, j))));
  const AXES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  /* Rotation by an angle in radians about a unit axis. */
  function rotation([x, y, z], angle) {
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const k = 1 - c;
    return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
  }
  /* Two unit vectors that complete n to a right-handed frame. */
  const frameOf = n => { const w = unit(n); const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : unit(cross([0, 0, 1], w)); return [u, cross(w, u), w]; };
  const degreesBetween = (a, b) => Math.atan2(norm(cross(a, b)), dot(a, b)) / DEG;

  /* Eigenvalues and orthonormal eigenvectors of a symmetric matrix, largest value first, by Jacobi rotations. */
  function symmetricEigen(m) {
    let a = m.map(row => row.slice());
    let v = AXES.map(row => row.slice());
    const size = Math.max(1e-12, ...m.flat().map(Math.abs));
    for (let sweep = 0; sweep < 60; sweep++) {
      let [p, q] = [0, 1];
      [[0, 2], [1, 2]].forEach(([i, j]) => { if (Math.abs(a[i][j]) > Math.abs(a[p][q])) { p = i; q = j; } });
      if (Math.abs(a[p][q]) < 1e-15 * size) break;
      const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = (theta >= 0 ? 1 : -1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
      const c = 1 / Math.sqrt(t * t + 1);
      const s = t * c;
      const turn = rows => rows.map(row => { const next = row.slice(); next[p] = c * row[p] - s * row[q]; next[q] = s * row[p] + c * row[q]; return next; });
      a = transpose(turn(transpose(turn(a))));
      v = turn(v);
    }
    return [0, 1, 2].map(k => ({ value: a[k][k], vector: column(v, k) })).sort((x, y) => y.value - x.value);
  }

  /* ---------- Numbers in text ---------- */
  const digits = (x, d = 2) => (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d);
  const tidy = (x, d = 2) => digits(x, d).replace('-', '\u2212');
  const listOf = (v, d = 1) => `(${v.map(x => tidy(x, d)).join(', ')})`;
  const angleText = x => `${tidy(x, 0)}\u00b0`;

  /* Keeps the latest few results of a pure function of its arguments. */
  function memo(f, size = 24) {
    const cache = new Map();
    return (...args) => {
      const key = args.join('|');
      if (!cache.has(key)) { if (cache.size >= size) cache.clear(); cache.set(key, f(...args)); }
      return cache.get(key);
    };
  }
  /* A key press may snap only on the way in, so a snapped knob can always be moved off again. */
  const closer = (via, gap, was) => via !== 'keys' || gap < was - 1e-9;
  /* The 2D figure does not say where a move comes from. A key press changes one coordinate by exactly one step or ten. */
  const sourceOf = (q, now, step) => {
    const [a, b] = [Math.abs(q[0] - now[0]), Math.abs(q[1] - now[1])].sort((x, y) => x - y);
    return a < 1e-9 && [step, 10 * step].some(h => Math.abs(b - h) < 1e-9) ? 'keys' : 'pointer';
  };

  /* Parallel projection for the 2D figures. `toward` points at the reader. */
  const flat = (() => {
    const [cy, sy, cl, sl] = [Math.cos(-28 * DEG), Math.sin(-28 * DEG), Math.cos(22 * DEG), Math.sin(22 * DEG)];
    const right = [cy, -sy, 0];
    const up = [sy * sl, cy * sl, cl];
    const project = p => [dot(p, right), dot(p, up)];
    project.toward = [-sy * cl, -cy * cl, sl];
    project.lift = q => add(scale(right, q[0]), scale(up, q[1]));
    /* The point of the plane through `point` that is drawn at page point q. */
    project.onPlane = (q, point, normal) => { const d = dot(project.toward, normal); const p = project.lift(q); return Math.abs(d) < 0.05 ? null : add(p, scale(project.toward, dot(sub(point, p), normal) / d)); };
    /* The point of a sphere about the origin at page point q, on the same half as v. */
    project.onSphere = (q, r, v) => {
      const d = Math.hypot(q[0], q[1]);
      return d >= r ? scale(unit(project.lift(q)), r) : add(project.lift(q), scale(project.toward, Math.sqrt(r * r - d * d) * (dot(v, project.toward) < 0 ? -1 : 1)));
    };
    return project;
  })();
  const circlePoints = (center, u, v, r, n = 72) => range(n, i => add(center, add(scale(u, r * Math.cos(TAU * i / n)), scale(v, r * Math.sin(TAU * i / n)))));

  /* A line of up to n + 1 points in the 2D figure. It breaks at every point that is not finite. */
  function brokenLine(fig, list, n, o) {
    let points = [];
    fig.parametric((i, s) => { if (i === 0) points = list(s); return points[Math.round(i)] || [NaN, NaN]; }, [0, n], Object.assign({ samples: n, clip: false }, o));
  }

  /* A box by its half edges. Faces run counterclockwise seen from outside. */
  const boxCorners = ([a, b, c]) => [[-a, -b, -c], [a, -b, -c], [a, b, -c], [-a, b, -c], [-a, -b, c], [a, -b, c], [a, b, c], [-a, b, c]];
  const BOX_FACES = [[3, 2, 1, 0], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  const seen = (corners, face) => dot(cross(sub(corners[face[1]], corners[face[0]]), sub(corners[face[2]], corners[face[0]])), flat.toward) > 0;
  const flatBox = (fig, corners, o) => BOX_FACES.forEach(face => fig.polygon(s => face.map(i => flat(corners(s)[i])), Object.assign({}, o, { show: s => (!o.show || o.show(s)) && seen(corners(s), face) })));

  /* Fourth-order composition of a symmetric second-order step (three steps of different lengths). */
  const W1 = 1 / (2 - Math.cbrt(2));
  const fourth = (step, h) => { step(W1 * h); step((1 - 2 * W1) * h); step(W1 * h); };

  /* ================= Free rotation =================
     Model: a uniform box of 24 x 16 x 4 cm and 1 kg, thrown with one turn per second. No torque acts about its center.
     The kinetic energy is the sum of L_i^2 / (2 I_i), and each part alone turns the body about one fixed body axis.
     Composing these exact turns keeps the size of L exactly and its direction in the room up to rounding. */
  const BOOK = { half: [0.12, 0.08, 0.02], mass: 1 };
  const boxInertia = ([a, b, c], mass) => [b * b + c * c, a * a + c * c, a * a + b * b].map(x => mass * x / 3);
  const BOOK_INERTIA = boxInertia(BOOK.half, BOOK.mass);
  const SPIN = TAU;                      /* rad/s about the chosen axis */
  const SPIN_TIME = 10;                  /* seconds */
  /* Turns the body by `angle` about its own axis k. R holds the body axes as columns, L the components of L along them. */
  function turnBody(state, k, angle) {
    const [i, j] = [(k + 1) % 3, (k + 2) % 3];
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    state.R.forEach(row => { const [a, b] = [row[i], row[j]]; row[i] = c * a + s * b; row[j] = c * b - s * a; });
    const [a, b] = [state.L[i], state.L[j]];
    state.L[i] = c * a + s * b;
    state.L[j] = c * b - s * a;
  }
  /* Free motion from an attitude R0 and body components L0: samples of both every dt seconds. */
  function freeRotation(inertia, R0, L0, time, dt = 1 / 120) {
    const state = { R: R0.map(row => row.slice()), L: L0.slice() };
    const step = h => [[0, h / 2], [1, h / 2], [2, h], [1, h / 2], [0, h / 2]].forEach(([k, d]) => turnBody(state, k, d * state.L[k] / inertia[k]));
    const n = Math.round(time / dt);
    const out = [{ R: R0.map(row => row.slice()), L: L0.slice() }];
    for (let i = 0; i < n; i++) { fourth(step, dt); out.push({ R: state.R.map(row => row.slice()), L: state.L.slice() }); }
    return out;
  }
  const spinEnergy = (inertia, L) => (L[0] ** 2 / inertia[0] + L[1] ** 2 / inertia[1] + L[2] ** 2 / inertia[2]) / 2;
  /* The rotation that takes unit vector a to unit vector b by the shortest way. */
  const between = (a, b) => { const n = cross(a, b); const s = norm(n); return s < 1e-12 ? AXES : rotation(scale(n, 1 / s), Math.atan2(s, dot(a, b))); };
  const SPIN_AXES = {
    long: { k: 0, label: 'Long', words: 'long axis, which has the smallest moment of inertia' },
    middle: { k: 1, label: 'Middle', words: 'middle axis, whose moment of inertia lies between the other two' },
    short: { k: 2, label: 'Short', words: 'short axis, which has the largest moment of inertia' }
  };
  const thrown = memo((axis, nudge) => {
    const { k } = SPIN_AXES[axis];
    const [i, j] = [(k + 1) % 3, (k + 2) % 3];
    const size = BOOK_INERTIA[k] * SPIN;
    /* The book starts with its axis tilted away from L by the nudge. */
    const d = [0, 0, 0];
    d[k] = Math.cos(nudge * DEG);
    d[i] = d[j] = Math.sin(nudge * DEG) * Math.SQRT1_2;
    const upright = [0, 1, 2].map(row => AXES[(k + 1 + row) % 3]);   /* rows: the body axis k points up */
    const R0 = multiply(between(unit(apply(upright, d)), [0, 0, 1]), upright);
    const path = freeRotation(BOOK_INERTIA, R0, scale(d, size), SPIN_TIME);
    const turns = [];
    for (let n = 1; n < path.length; n++) {
      const [a, b] = [path[n - 1].L[k], path[n].L[k]];
      if (a * b < 0) turns.push((n - 1 + a / (a - b)) / 120);
    }
    return { k, size, path, turns, energy: spinEnergy(BOOK_INERTIA, path[0].L) };
  });
  /* The state between two samples. The axes are made perpendicular again after the blend. */
  function poseAt(path, t, dt = 1 / 120) {
    const x = clamp(t / dt, 0, path.length - 1);
    const n = Math.min(path.length - 2, Math.floor(x));
    const f = x - n;
    const blend = (a, b) => a.map((v, i) => mix(v, b[i], f));
    const [a, b] = [path[n], path[n + 1]];
    const cols = [0, 1].map(j => blend(column(a.R, j), column(b.R, j)));
    const x1 = unit(cols[0]);
    const x2 = unit(sub(cols[1], scale(x1, dot(cols[1], x1))));
    return { R: transpose([x1, x2, cross(x1, x2)]), L: blend(a.L, b.L) };
  }

  const BIG = 8.4;                       /* world units per meter of the book */
  const BALL = 1.25;                     /* radius of the sphere of equal |L| */
  const bookCorners = boxCorners(BOOK.half.map(x => x * BIG));
  const cover = [[-0.72, -0.35], [0.72, -0.35], [0.72, 0.35], [-0.72, 0.35]].map(([x, y]) => [x * BOOK.half[0] * BIG, y * BOOK.half[1] * BIG, BOOK.half[2] * BIG + 0.004]);
  const reachOf = k => BOOK.half[k] * BIG + 0.42;
  const [inRoom, inBook] = ['room', 'book'].map(name => s => s.frame === name);
  const markAt = s => scale(column(s.pose.R, s.k), reachOf(s.k));
  const recent = (s, seconds, f) => { const n = Math.floor(s.t * 120); const from = Math.max(0, n - Math.round(seconds * 120)); return range(Math.floor((n - from) / 3) + 1, i => f(s.throw.path[n - 3 * i])).reverse(); };

  const rigidBody = {
    id: 'lab.rigid-body',
    kind: '3d',
    title: 'The axis that will not hold',
    tags: ['mechanics', 'rigid body', 'angular momentum', 'euler equations', 'intermediate axis', 'landau-analytical-mechanics::euler-rigid-body'],
    params: {
      axis: { default: 'short', options: Object.keys(SPIN_AXES) },
      frame: { default: 'room', options: ['room', 'book'] },
      nudge: { default: 2, min: 0, max: 10, step: 0.5 },
      t: { default: 0, min: 0, max: SPIN_TIME, step: 0.05 }
    },
    controls: [
      { type: 'segmented', key: 'axis', label: 'Spin about the', options: Object.keys(SPIN_AXES).map(value => ({ value, label: `${SPIN_AXES[value].label} axis` })) },
      { type: 'play', key: 't', id: 'throw', label: 'Throw', duration: SPIN_TIME * 1000 },
      { type: 'slider', key: 't', id: 'time', label: 'Time', format: v => `${tidy(v, 1)} s`, animate: null },
      { type: 'slider', key: 'nudge', label: 'Nudge at the start', format: v => `${tidy(v, 1)}\u00b0`, animate: null },
      { type: 'segmented', key: 'frame', label: 'Seen from', options: [{ value: 'room', label: 'The room' }, { value: 'book', label: 'The book' }] }
    ],
    derive(s) {
      const run = thrown(s.axis, round(s.nudge, 0.001));
      const pose = poseAt(run.path, s.t);
      const omega = pose.L.map((x, i) => x / BOOK_INERTIA[i]);
      return {
        throw: run, k: run.k, pose, bodyL: scale(pose.L, 1 / run.size), omega: apply(pose.R, omega),
        momentum: norm(pose.L), energy: spinEnergy(BOOK_INERTIA, pose.L),
        tilt: degreesBetween(pose.L, AXES[run.k]), turns: run.turns.filter(x => x <= s.t).length, first: run.turns.length ? run.turns[0] : Infinity
      };
    },
    readout: [
      { label: 'Axis tilted from $\\mathbf L$', hue: 'marigold', value: s => angleText(s.tilt) },
      { label: 'Turned over', value: s => `${s.turns}\u00d7` },
      { label: 'Size of $\\mathbf L$', hue: 'cobalt', value: s => `${tidy(1000 * s.momentum, 1)} g\u00b7m\u00b2/s` },
      { label: 'Energy', value: s => `${tidy(1000 * s.energy, 1)} mJ` }
    ],
    describe: s => `A book of 24 by 16 by 4 centimeters and 1 kilogram spins freely about its ${SPIN_AXES[s.axis].words}. It started ${tidy(s.nudge, 1)} degrees away from an exact spin. After ${tidy(s.t, 1)} seconds the axis is ${tidy(s.tilt, 0)} degrees from the angular momentum L, and the book has turned over ${s.turns} ${s.turns === 1 ? 'time' : 'times'}. No torque acts, so L keeps its size and its direction in the room, and the energy stays at ${tidy(1000 * s.energy, 1)} millijoules.${s.frame === 'book' ? ' The view rides on the book. The tip of L moves along the seam where the sphere of equal angular momentum meets the ellipsoid of equal energy. Both surfaces live in the space of angular momentum, so they are no part of the book.' : ''}`,
    goals: {
      flip: { prompt: 'Find the axis that does not hold, and let the book turn over.', check: s => s.axis === 'middle' && s.turns >= 1, solution: s => Object.assign({ axis: 'middle', t: SPIN_TIME }, s.nudge < 0.5 ? { nudge: 2 } : {}) },
      steady: { prompt: 'Nudge the book by at least 5 degrees, and find a spin that still holds for all 10 seconds.', check: s => s.axis !== 'middle' && s.nudge >= 5 && s.t > SPIN_TIME - 0.05, solution: s => Object.assign({ t: SPIN_TIME, nudge: Math.max(5, s.nudge) }, s.axis === 'middle' ? { axis: 'short' } : {}) },
      crossing: { prompt: 'Look from the book, and find the spin where the seam of the two surfaces crosses itself.', check: s => s.frame === 'book' && s.axis === 'middle' && s.nudge <= 0.5, solution: { frame: 'book', axis: 'middle', nudge: 0 } }
    },
    camera: { position: [4.2, -6.4, 3.1], fov: 26, target: [0, 0, 0.1], fit: s => (s.frame === 'book' ? 2.45 : 2.2) },
    floor: { z: -1.95, step: 1, reach: 4.6, range: 3.2 },
    build({ kit }) {
      const turned = (s, p) => apply(s.pose.R, p);
      const body = s => bookCorners.map(p => turned(s, p));
      kit.solid({ vertices: body, faces: BOX_FACES }, { hue: 'iris', show: inRoom, key: true });
      kit.polygon(s => cover.map(p => turned(s, p)), { hue: 'iris', tone: 'soft', show: inRoom, occlude: false });
      /* One end of the spin axis carries a ball, so a turn over is easy to see. */
      kit.segments(s => [[scale(column(s.pose.R, s.k), -reachOf(s.k)), markAt(s)]], { hue: 'ink', width: 3, show: inRoom });
      kit.polyline(s => recent(s, 2.5, q => scale(column(q.R, s.k), reachOf(s.k))), { hue: 'marigold', width: 3, show: s => inRoom(s) && s.t > 0.05 });
      kit.sphere({ center: markAt, radius: 0.12, hue: 'marigold', show: inRoom });
      kit.arrow({ to: [0, 0, 1.95], hue: 'cobalt', width: 1.35, show: inRoom });
      kit.label([0, 0, 1.95], String.raw`\mathbf L`, { hue: 'cobalt', prefer: 'e', gap: 14, priority: 5, show: inRoom, occlude: false });
      kit.arrow({ to: s => scale(s.omega, 1.65 / SPIN), hue: 'persimmon', width: 1.2, show: inRoom });
      kit.label(s => scale(s.omega, 1.7 / SPIN), String.raw`\boldsymbol\omega`, { hue: 'persimmon', prefer: 'w', gap: 15, priority: 4, show: inRoom, occlude: false });

      /* The space of angular momentum, seen from the book. The ellipsoid has the half axes sqrt(2 I_i E). */
      const half = s => BOOK_INERTIA.map(x => Math.sqrt(2 * x * s.throw.energy) / s.throw.size);
      kit.sphere({ radius: BALL, hue: 'teal', show: inBook, outline: false });
      kit.sphere({ radius: BALL, matrix: s => half(s).map((x, i) => scale(AXES[i], x)), hue: 'rose', show: inBook, deps: ['axis', 'nudge', 'frame'] });
      const lift = L => scale(L, 1.012 * BALL);
      const seam = s => range(Math.floor(s.throw.path.length / 4), i => lift(scale(s.throw.path[4 * i].L, 1 / s.throw.size)));
      [1, -1].forEach(sign => kit.polyline(s => seam(s).map(p => scale(p, sign)), { hue: 'ink', width: 2, show: s => inBook(s) && s.nudge > 0.01, deps: ['axis', 'nudge', 'frame'] }));
      kit.polyline(s => recent(s, 1.2, q => lift(scale(q.L, 1 / s.throw.size))), { hue: 'marigold', width: 5, show: s => inBook(s) && s.t > 0.05 });
      kit.points(s => [lift(s.bodyL)], { hue: 'marigold', size: 1.9, show: inBook });
      kit.label(s => scale(s.bodyL, BALL + 0.05), String.raw`\mathbf L`, { hue: 'ink', prefer: 'ne', gap: 16, priority: 5, show: inBook });
      const out = s => half(s).map(x => BALL * Math.max(1, x) + 0.4);
      kit.segments(s => out(s).flatMap((r, i) => [[scale(AXES[i], -r), scale(AXES[i], r)]]), { hue: 'muted', width: 2, show: inBook });
      ['long', 'middle', 'short'].forEach((name, i) => kit.label(s => scale(AXES[i], (i === 1 ? -1 : 1) * out(s)[i]), `${name} axis`, { text: true, hue: 'muted', prefer: ['e', 's', 'n'][i], gap: 8, priority: 3, show: inBook, occlude: false }));
      return {};
    },
    view: { x: [-2.6, 2.6], y: [-1.9, 2.1] },
    fallback(fig) {
      const body = s => bookCorners.map(p => apply(s.pose.R, p));
      flatBox(fig, body, { hue: 'iris', fill: 0.5, show: inRoom });
      fig.segment(s => flat(scale(column(s.pose.R, s.k), -reachOf(s.k))), s => flat(markAt(s)), { hue: 'ink', width: 2.4, show: inRoom });
      fig.polyline(s => recent(s, 2.5, q => flat(scale(column(q.R, s.k), reachOf(s.k)))), { hue: 'marigold', width: 2.6, show: inRoom });
      fig.point(s => flat(markAt(s)), { hue: 'marigold', r: 8, show: inRoom });
      fig.vector([0, 0], flat([0, 0, 1.95]), { hue: 'cobalt', label: String.raw`\mathbf L`, show: inRoom });
      fig.vector([0, 0], s => flat(scale(s.omega, 1.65 / SPIN)), { hue: 'persimmon', label: String.raw`\boldsymbol\omega`, show: inRoom });
      /* The sphere of equal |L| with the seam on it. The part behind the sphere is drawn thin. */
      fig.circle([0, 0], BALL, { hue: 'teal', fill: true, show: inBook });
      const seam = (s, front) => range(Math.floor(s.throw.path.length / 4), i => scale(s.throw.path[4 * i].L, BALL / s.throw.size)).map(p => ((dot(p, flat.toward) > 0) === front ? flat(p) : [NaN, NaN]));
      brokenLine(fig, s => seam(s, true), 300, { hue: 'rose', width: 3, show: inBook });
      brokenLine(fig, s => seam(s, false), 300, { hue: 'rose', width: 1.2, opacity: 0.6, show: inBook });
      ['long', 'middle', 'short'].forEach((name, i) => {
        const sign = i === 1 ? -1 : 1;
        fig.segment([0, 0], flat(scale(AXES[i], sign * (BALL + 0.35))), { hue: 'muted', width: 1.6, show: inBook });
        fig.label(flat(scale(AXES[i], sign * (BALL + 0.35))), `${name} axis`, { text: true, hue: 'muted', prefer: ['e', 'w', 'n'][i], show: inBook });
      });
      fig.point(s => flat(scale(s.bodyL, BALL)), { hue: 'marigold', r: 8, show: inBook });
    }
  };

  /* Meshes that move as one body. `place(state)` returns { R, at } with the body axes as columns of R.
     Each entry of `parts` is [geometry, hue, tone]. */
  function movingBody(THREE, kit, parts, place, o = {}) {
    const group = new THREE.Group();
    group.matrixAutoUpdate = false;
    const clays = parts.map(([geometry, hue, tone]) => {
      const clay = kit.clay({ hue, tone: tone || 'clay' });
      const mesh = new THREE.Mesh(geometry, clay.material);
      mesh.frustumCulled = false;
      mesh.raycast = () => {};
      mesh.layers.enable(1);                       /* layer 1 casts the contact shadow */
      group.add(mesh);
      return clay;
    });
    return kit.custom(group, {
      show: o.show, resources: parts.map(p => p[0]),
      update(state, time) {
        clays.forEach(c => c.refresh(state, time));
        const { R, at } = place(state);
        group.matrix.set(...R[0], at[0], ...R[1], at[1], ...R[2], at[2], 0, 0, 0, 1);
        group.matrixWorldNeedsUpdate = true;
      },
      recolor: () => clays.forEach(c => c.recolor())
    });
  }

  /* ================= Heavy top =================
     Model: a hoop of 2 kg and radius 25 cm on a light axle. The other end of the axle rests on a post, 20 cm from the hoop.
     In the angles (theta, phi, psi) the spin about the axle and the momentum about the vertical stay fixed,
     so the tilt theta moves in an effective potential. Drift and kick steps keep the energy within rounding of a constant. */
  const TOP = { mass: 2, radius: 0.25, arm: 0.2, g: 9.81 };
  const TOP_SPIN = TOP.mass * TOP.radius ** 2;                              /* kg m^2 about the axle */
  const TOP_SIDE = TOP_SPIN / 2 + TOP.mass * TOP.arm ** 2;                  /* kg m^2 across the axle, about the pivot */
  const TOP_PULL = TOP.mass * TOP.g * TOP.arm;                              /* N m when the axle is level */
  const TOP_TIME = 8;                                                       /* seconds */
  /* The rate of the slow turn that needs no nodding: the smaller root of I cos(theta) w^2 - I3 spin w + m g l = 0. */
  const steadyTurn = (spin, theta) => { const p = TOP_SPIN * spin; return 2 * TOP_PULL / (p + Math.sqrt(Math.max(0, p * p - 4 * TOP_SIDE * TOP_PULL * Math.cos(theta)))); };
  const topEnergy = q => q.p * q.p / (2 * TOP_SIDE) + TOP_SIDE * (Math.sin(q.theta) * q.rate) ** 2 / 2 + TOP_PULL * Math.cos(q.theta);
  const heavyTop = memo((spin, tilt, push) => {
    const p3 = TOP_SPIN * spin;
    const start = tilt * DEG;
    const upright = TOP_SIDE * Math.sin(start) ** 2 * push * steadyTurn(spin, start) + p3 * Math.cos(start);
    const rate = theta => (upright - p3 * Math.cos(theta)) / (TOP_SIDE * Math.sin(theta) ** 2);
    const q = { theta: start, p: 0, phi: -118 * DEG, psi: 0 };
    const step = h => {
      q.theta += h * q.p / (2 * TOP_SIDE);
      const [w, c, s] = [rate(q.theta), Math.cos(q.theta), Math.sin(q.theta)];
      q.p += h * s * (TOP_PULL + TOP_SIDE * w * w * c - p3 * w);
      q.phi += h * w;
      q.psi += h * (spin - w * c);
      q.theta += h * q.p / (2 * TOP_SIDE);
    };
    const path = [Object.assign({ rate: rate(start) }, q)];
    for (let i = 0; i < TOP_TIME * 120; i++) { for (let k = 0; k < 4; k++) fourth(step, 1 / 480); path.push(Object.assign({ rate: rate(q.theta) }, q)); }
    const tilts = path.map(x => x.theta);
    return { path, steady: steadyTurn(spin, start), nod: (Math.max(...tilts) - Math.min(...tilts)) / DEG, slowest: Math.min(...path.map(x => x.rate)) };
  }, 40);
  const axleOf = q => [Math.sin(q.theta) * Math.cos(q.phi), Math.sin(q.theta) * Math.sin(q.phi), Math.cos(q.theta)];
  function topAt(run, t) {
    const x = clamp(t * 120, 0, run.path.length - 1);
    const n = Math.min(run.path.length - 2, Math.floor(x));
    const q = {};
    Object.keys(run.path[0]).forEach(k => { q[k] = mix(run.path[n][k], run.path[n + 1][k], x - n); });
    return q;
  }
  /* Axes of the wheel, and the angular momentum about the pivot. */
  function topPose(q, spin) {
    const e = axleOf(q);
    const down = [Math.cos(q.theta) * Math.cos(q.phi), Math.cos(q.theta) * Math.sin(q.phi), -Math.sin(q.theta)];
    const across = [-Math.sin(q.phi), Math.cos(q.phi), 0];
    const [c, s] = [Math.cos(q.psi), Math.sin(q.psi)];
    const L = add(scale(e, TOP_SPIN * spin), add(scale(across, q.p), scale(down, -TOP_SIDE * Math.sin(q.theta) * q.rate)));
    return { e, across, R: transpose([add(scale(down, c), scale(across, s)), add(scale(down, -s), scale(across, c)), e]), L };
  }
  const WHEEL = TOP.radius / TOP.arm;     /* the arm is one unit of the picture */
  const L_REACH = 2.1;
  const AXLE_END = 1.5;
  const PIVOT_FLOOR = -1.75;

  const gyroscope = {
    id: 'lab.gyroscope',
    kind: '3d',
    title: 'A wheel that will not fall',
    tags: ['mechanics', 'gyroscope', 'precession', 'nutation', 'torque', 'angular momentum', 'landau-analytical-mechanics::euler-rigid-body', 'landau-mechanics::mechanics-rigid-bodies'],
    params: {
      spin: { default: 30, min: 12, max: 60, step: 1 },
      push: { default: 0, min: -1, max: 2, step: 0.1 },
      tilt: { default: 70, min: 30, max: 90, step: 5 },
      t: { default: 0, min: 0, max: TOP_TIME, step: 0.05 }
    },
    controls: [
      { type: 'play', key: 't', id: 'release', label: 'Let go', duration: TOP_TIME * 1000 },
      { type: 'slider', key: 't', id: 'time', label: 'Time', format: v => `${tidy(v, 1)} s`, animate: null },
      { type: 'slider', key: 'spin', label: 'Spin', format: v => `${tidy(v, 0)} rad/s`, animate: null },
      { type: 'slider', key: 'push', label: 'Sideways push', format: v => `${tidy(v, 1)}\u00d7 steady`, animate: null },
      { type: 'slider', key: 'tilt', label: 'First tilt', format: angleText, animate: null }
    ],
    derive(s) {
      const run = heavyTop(round(s.spin, 0.001), round(s.tilt, 0.001), round(s.push, 0.001));
      const now = topAt(run, s.t);
      return { run, now, pose: topPose(now, s.spin), nod: run.nod, steady: run.steady, round: TAU / run.steady, slowest: run.slowest, lean: now.theta / DEG };
    },
    readout: [
      { label: 'Tilt $\\theta$', hue: 'marigold', value: s => angleText(s.lean) },
      { label: 'Nods by', value: s => `${tidy(s.nod, 1)}\u00b0` },
      { label: 'Slow turn now', value: s => `${tidy(s.now.rate)} rad/s` },
      { label: 'One steady round', value: s => `${tidy(s.round, 1)} s` }
    ],
    describe: s => `A heavy wheel spins at ${tidy(s.spin, 0)} radians per second on an axle. One end of the axle rests on a post. The wheel started at a tilt of ${tidy(s.tilt, 0)} degrees with a sideways push of ${tidy(s.push, 1)} times the steady rate. After ${tidy(s.t, 1)} seconds the tilt is ${tidy(s.lean, 0)} degrees. Gravity gives a sideways torque, and the torque carries the tip of the angular momentum L around the post. ${s.nod < 0.3 ? 'The axle circles at a fixed tilt.' : `The axle nods through ${tidy(s.nod, 1)} degrees as it circles.`} A steady round would take ${tidy(s.round, 1)} seconds. The arrow for L shows its direction only.`,
    goals: {
      smooth: { prompt: 'Find the push that lets the axle circle without nodding.', check: s => s.nod < 0.3, solution: { push: 1 } },
      loops: { prompt: 'Find a push that makes the end of the axle draw loops.', check: s => s.slowest < -0.05 && s.nod > 1, solution: { push: -1 } },
      slow: { prompt: 'Make one steady round take longer than 10 seconds.', check: s => s.round > 10, solution: { spin: 56 } },
      deep: { prompt: 'Let the axle nod through more than 20 degrees.', check: s => s.nod > 20, solution: { spin: 12, push: 0, tilt: 60 } }
    },
    camera: { position: [4.2, -6.4, 2.9], fov: 26, target: [0, 0, 0.05], fit: 2.35 },
    floor: { z: PIVOT_FLOOR, step: 1, reach: 4.8, range: 3.2 },
    build({ THREE, kit }) {
      kit.tube([[0, 0, PIVOT_FLOOR], [0, 0, -0.06]], { radius: 0.05, hue: 'muted' });
      kit.solid({ extrude: range(32, i => [0.4 * Math.cos(TAU * i / 32), 0.4 * Math.sin(TAU * i / 32)]), z: [PIVOT_FLOOR, PIVOT_FLOOR + 0.1] }, { hue: 'muted', edges: false });
      kit.points([[0, 0, 0]], { hue: 'ink', size: 1.3 });
      const rod = (r, length, z) => new THREE.CylinderGeometry(r, r, length, 20).rotateX(Math.PI / 2).translate(0, 0, z);
      const spoke = a => new THREE.CylinderGeometry(0.03, 0.03, 2 * WHEEL, 10).rotateZ(a).translate(0, 0, 1);
      movingBody(THREE, kit, [
        [new THREE.TorusGeometry(WHEEL, 0.1, 18, 72).translate(0, 0, 1), 'iris', 'pure'],
        [rod(0.15, 0.26, 1), 'iris', 'pure'],
        [rod(0.04, AXLE_END, AXLE_END / 2), 'ink', 'pure'],
        ...[0, 1, 2].map(k => [spoke(k * Math.PI / 3), 'iris', 'clay']),
        [new THREE.SphereGeometry(0.17, 24, 16).translate(WHEEL, 0, 1), 'marigold', 'bright']
      ], s => ({ R: s.pose.R, at: [0, 0, 0] }));
      kit.polyline(s => { const n = Math.floor(s.t * 120); return range(Math.floor(n / 3) + 1, i => scale(axleOf(s.run.path[3 * i]), AXLE_END)).concat([scale(s.pose.e, AXLE_END)]); }, { hue: 'marigold', width: 3, show: s => s.t > 0.05 });
      const tip = s => scale(unit(s.pose.L), L_REACH);
      kit.arrow({ from: s => scale(unit(s.pose.L), AXLE_END), to: tip, hue: 'cobalt', width: 1.35 });
      kit.label(tip, String.raw`\mathbf L`, { hue: 'cobalt', prefer: 'n', gap: 13, priority: 5, occlude: false });
      const torque = s => add(tip(s), scale(s.pose.across, 0.85 * Math.sin(s.now.theta)));
      kit.arrow({ from: tip, to: torque, hue: 'rose', width: 1.15 });
      kit.label(torque, String.raw`\boldsymbol\tau`, { hue: 'rose', prefer: 'e', gap: 12, priority: 4, occlude: false });
      kit.arrow({ from: s => s.pose.e, to: s => add(s.pose.e, [0, 0, -1]), hue: 'persimmon', width: 1.15 });
      kit.label(s => add(s.pose.e, [0, 0, -1]), String.raw`m\mathbf g`, { hue: 'persimmon', prefer: 's', gap: 13, priority: 3, occlude: false });
      return {};
    },
    view: { x: [-2.7, 2.7], y: [-2, 2.2] },
    fallback(fig) {
      const wheel = (s, a, r = WHEEL) => flat(add(s.pose.e, apply(s.pose.R, [r * Math.cos(a), r * Math.sin(a), 0])));
      fig.segment(flat([0, 0, PIVOT_FLOOR]), [0, 0], { hue: 'muted', width: 5 });
      fig.polyline(range(33, i => flat([0.4 * Math.cos(TAU * i / 32), 0.4 * Math.sin(TAU * i / 32), PIVOT_FLOOR])), { hue: 'muted', width: 2 });
      fig.polyline(s => range(73, i => wheel(s, TAU * i / 72)), { hue: 'iris', width: 7 });
      range(3, k => fig.segment(s => wheel(s, k * Math.PI / 3), s => wheel(s, k * Math.PI / 3 + Math.PI), { hue: 'iris', width: 1.6 }));
      fig.point(s => wheel(s, 0), { hue: 'marigold', r: 8 });
      fig.segment([0, 0], s => flat(scale(s.pose.e, AXLE_END)), { hue: 'ink', width: 3.4 });
      fig.polyline(s => range(Math.floor(s.t * 40) + 1, i => flat(scale(axleOf(s.run.path[3 * i]), AXLE_END))), { hue: 'marigold', width: 2.4 });
      const tip = s => scale(unit(s.pose.L), L_REACH);
      fig.vector(s => flat(scale(unit(s.pose.L), AXLE_END)), s => flat(tip(s)), { hue: 'cobalt', label: String.raw`\mathbf L` });
      fig.vector(s => flat(tip(s)), s => flat(add(tip(s), scale(s.pose.across, 0.85 * Math.sin(s.now.theta)))), { hue: 'rose', label: String.raw`\boldsymbol\tau` });
      fig.vector(s => flat(s.pose.e), s => flat(add(s.pose.e, [0, 0, -1])), { hue: 'persimmon', label: String.raw`m\mathbf g` });
    }
  };

  /* ================= Phase space =================
     Model: one coordinate q with momentum p, H = p^2 / 2 + U(q), and a drag force -friction * p. All units are natural:
     for the pendulum, energy in units of m g l and time in units of sqrt(l / g). `edge` is the energy of the separatrix. */
  const WELLS = {
    pendulum: { label: 'Pendulum', words: 'pendulum', U: q => 1 - Math.cos(q), slope: Math.sin, top: 3.3, span: Math.PI, edge: 2, wrap: true,
      turning: E => (E < 2 ? [[-Math.acos(1 - E), Math.acos(1 - E)]] : [[-Math.PI, Math.PI]]) },
    spring: { label: 'Spring', words: 'mass on a spring', U: q => q * q / 2, slope: q => q, top: 2.6, span: Math.sqrt(5.2), edge: null,
      turning: E => [[-Math.sqrt(2 * E), Math.sqrt(2 * E)]] },
    double: { label: 'Two wells', words: 'ball in a track with two wells', U: q => (q * q - 1) ** 2, slope: q => 4 * q * (q * q - 1), top: 2.2, span: Math.sqrt(1 + Math.sqrt(2.2)), edge: 1,
      turning: E => { const r = Math.sqrt(E); const outer = Math.sqrt(1 + r); return E < 1 ? [[Math.sqrt(1 - r), outer], [-outer, -Math.sqrt(1 - r)]] : [[-outer, outer]]; } }
  };
  const energyAt = (name, q, p) => p * p / 2 + WELLS[name].U(q);
  /* Curves of equal energy as lists of [q, p]. */
  function levelCurves(name, E, n = 96) {
    const { U, turning } = WELLS[name];
    const half = q => Math.sqrt(Math.max(0, 2 * (E - U(q))));
    return turning(E).flatMap(([a, b]) => {
      const side = sign => range(n + 1, i => { const q = (a + b) / 2 - sign * (b - a) / 2 * Math.cos(Math.PI * i / n); return [q, sign * half(q)]; });
      return half(b) < 1e-6 ? [side(1).concat(side(-1).slice(1))] : [side(1), side(-1)];
    });
  }
  const PHASE_TIME = 20;
  const wrapped = q => q - TAU * Math.round(q / TAU);
  const flowOf = memo((name, q0, p0, friction) => {
    const { slope } = WELLS[name];
    const s = { q: q0, p: p0 };
    const step = h => { s.q += h * s.p / 2; s.p -= h * slope(s.q); s.q += h * s.p / 2; };
    const [dt, path] = [0.02, [[q0, p0]]];
    const fade = Math.exp(-friction * dt / 2);
    for (let i = 0; i < PHASE_TIME / dt; i++) { s.p *= fade; fourth(step, dt); s.p *= fade; path.push([s.q, s.p]); }
    return path;
  });
  /* The nearest state inside the drawn part of the plane. */
  function insideOf(name, q, p) {
    const { U, top, span } = WELLS[name];
    const x = clamp(q, -span, span);
    const most = Math.sqrt(Math.max(0, 2 * (0.985 * top - U(x))));
    return [x, clamp(p, -most, most)];
  }
  const PLANE_Z = -1.3;
  const phaseSpot = (name, q, p, E = energyAt(name, q, p)) => { const w = WELLS[name]; return [1.95 * q / w.span, 1.45 * p / Math.sqrt(2 * w.top), -0.62 + 1.15 * E / w.top]; };
  const motionWords = s => {
    if (s.friction > 0) return s.energy < 0.02 ? 'at rest' : 'losing energy';
    const w = WELLS[s.system];
    if (s.energy < 1e-3) return 'at rest';
    if (w.edge !== null && Math.abs(s.start - w.edge) < 0.02) return 'on the edge';
    if (s.system === 'pendulum') return s.start > w.edge ? 'over the top' : 'swings';
    if (s.system === 'double') return s.start > w.edge ? 'visits both wells' : 'stays in one well';
    return 'swings';
  };

  const phaseSpace = {
    id: 'lab.phase-space',
    kind: '3d',
    title: 'Motion at constant height',
    tags: ['mechanics', 'phase space', 'energy', 'pendulum', 'separatrix', 'hamiltonian', 'landau-mechanics::mechanics-hamilton', 'landau-mechanics::mechanics-oscillations'],
    params: {
      system: { default: 'pendulum', options: Object.keys(WELLS) },
      q0: { default: 1.4, min: -Math.PI, max: Math.PI }, p0: { default: 0.6, min: -2.6, max: 2.6 },
      friction: { default: 0, min: 0, max: 0.4, step: 0.05 },
      t: { default: 0, min: 0, max: PHASE_TIME, step: 0.1 }
    },
    controls: [
      { type: 'segmented', key: 'system', label: 'System', options: Object.keys(WELLS).map(value => ({ value, label: WELLS[value].label })), animate: null },
      { type: 'play', key: 't', id: 'run', label: 'Run', duration: 12000 },
      { type: 'slider', key: 't', id: 'time', label: 'Time', format: v => tidy(v, 1), animate: null },
      { type: 'slider', key: 'friction', label: 'Friction', format: v => tidy(v), animate: null }
    ],
    derive(s) {
      const from = insideOf(s.system, s.q0, s.p0);
      const path = flowOf(s.system, round(from[0], 1e-6), round(from[1], 1e-6), round(s.friction, 1e-6));
      const x = clamp(s.t * 50, 0, path.length - 1);
      const n = Math.min(path.length - 2, Math.floor(x));
      const raw = [0, 1].map(i => mix(path[n][i], path[n + 1][i], x - n));
      const now = [WELLS[s.system].wrap ? wrapped(raw[0]) : raw[0], raw[1]];
      return { from, path, now, start: energyAt(s.system, ...from), energy: energyAt(s.system, ...now) };
    },
    readout: [
      { label: 'Position $q$', value: s => tidy(s.now[0]) },
      { label: 'Momentum $p$', value: s => tidy(s.now[1]) },
      { label: 'Energy', hue: 'persimmon', value: s => tidy(s.energy) },
      { label: 'Motion', value: motionWords }
    ],
    describe: s => `A surface over the plane of position and momentum for a ${WELLS[s.system].words}. Its height is the energy of each state. The state now is position ${tidy(s.now[0])} and momentum ${tidy(s.now[1])}, with energy ${tidy(s.energy)}. The motion: ${motionWords(s)}. ${s.friction > 0 ? 'Friction takes energy away, so the point sinks along a spiral.' : 'Without friction the point keeps its height as it moves. The height on this map is energy, so nothing rolls downhill here.'}${WELLS[s.system].edge === null ? '' : ` The marked curve at energy ${WELLS[s.system].edge} separates two kinds of motion.`}`,
    goals: {
      over: { prompt: 'Give the pendulum enough energy to go over the top.', check: s => s.system === 'pendulum' && s.start > 2.03, solution: { system: 'pendulum', q0: 0, p0: 2.3 } },
      edge: { prompt: 'Start the pendulum exactly on the curve between swinging and going over.', check: s => s.system === 'pendulum' && Math.abs(s.start - 2) < 0.02 && Math.abs(s.from[1]) > 0.3, solution: { system: 'pendulum', q0: 0, p0: 2 } },
      one: { prompt: 'In the track with two wells, find a start that stays on the right side and moves.', check: s => s.system === 'double' && s.start < 0.98 && s.start > 0.02 && s.from[0] > 0, solution: { system: 'double', q0: 1, p0: 0.8 } },
      rest: { prompt: 'Let a moving system come to rest.', check: s => s.friction > 0 && s.start > 0.3 && s.energy < 0.02, solution: s => Object.assign({ friction: 0.4, t: PHASE_TIME }, s.start > 0.3 ? {} : { q0: 0.3, p0: 1.2 }) }
    },
    camera: { position: [2.7, -5.7, 5], fov: 26, target: [0, -0.1, -0.5], fit: 2.5 },
    floor: { z: PLANE_Z, step: 0.65, reach: 4.6, range: 2 },
    build({ kit }) {
      const spot = (s, [q, p], E) => phaseSpot(s.system, q, p, E);
      const rise = 0.012;
      const lifted = (s, x) => add(spot(s, x), [0, 0, rise]);
      kit.parametric((u, v, s) => {
        const w = WELLS[s.system];
        const q = w.span * Math.sin(Math.PI / 2 * u);
        return spot(s, [q, v * Math.sqrt(Math.max(0, 2 * (w.top - w.U(q))))]);
      }, { u: [-0.998, 0.998], v: [-1, 1], segments: [84, 48], hue: 'iris', deps: ['system'] });
      /* Curves of equal energy. */
      const levels = s => { const w = WELLS[s.system]; return [0.15, 0.3, 0.45, 0.6, 0.78, 1].map(k => k * w.top).filter(E => w.edge === null || Math.abs(E - w.edge) > 0.1); };
      const strokes = (s, E, z) => levelCurves(s.system, E).flatMap(c => c.slice(1).map((x, i) => [c[i], x].map(y => { const p = spot(s, y, E); return z === undefined ? add(p, [0, 0, rise]) : [p[0], p[1], z]; })));
      kit.segments(s => levels(s).flatMap(E => strokes(s, E)), { hue: 'iris', tone: 'edge', width: 1.3, deps: ['system'] });
      const edged = s => WELLS[s.system].edge !== null;
      kit.segments(s => (edged(s) ? strokes(s, WELLS[s.system].edge) : []), { hue: 'marigold', width: 4, deps: ['system'] });
      kit.segments(s => (edged(s) ? strokes(s, WELLS[s.system].edge, PLANE_Z + 0.004) : []), { hue: 'marigold', width: 2, deps: ['system'] });
      /* The way so far, on the surface and on the plane below it. */
      const trail = (s, place) => {
        const w = WELLS[s.system];
        const n = Math.floor(s.t * 50 / 2);
        const pts = range(n + 1, i => s.path[2 * i]).map(([q, p]) => [w.wrap ? wrapped(q) : q, p]).concat([s.now]);
        return pts.slice(1).map((x, i) => [pts[i], x]).filter(([a, b]) => Math.abs(a[0] - b[0]) < 1).map(ab => ab.map(place));
      };
      const under = s => x => { const p = spot(s, x); return [p[0], p[1], PLANE_Z + 0.008]; };
      kit.segments(s => trail(s, x => lifted(s, x)), { hue: 'persimmon', width: 4.5, show: s => s.t > 0.02 });
      kit.segments(s => trail(s, under(s)), { hue: 'persimmon', width: 2.6, show: s => s.t > 0.02 });
      kit.segments(s => [[lifted(s, s.now), under(s)(s.now)]], { hue: 'persimmon', width: 1.8, dash: [0.07, 0.06] });
      kit.points(s => [under(s)(s.now)], { hue: 'persimmon', size: 0.8 });
      /* The axes run along two edges of the plane, clear of the surface. */
      kit.arrow({ from: [-2.1, -1.75, PLANE_Z], to: [2, -1.75, PLANE_Z], hue: 'muted', width: 0.55 });
      kit.arrow({ from: [2.2, -1.55, PLANE_Z], to: [2.2, 1.7, PLANE_Z], hue: 'muted', width: 0.55 });
      kit.label([2, -1.75, PLANE_Z], 'q', { hue: 'ink', prefer: 'e', gap: 9, priority: 3, occlude: false });
      kit.label([2.2, 1.7, PLANE_Z], 'p', { hue: 'ink', prefer: 'ne', gap: 9, priority: 3, occlude: false });
      kit.arrow({ from: [-2.3, 0.9, PLANE_Z], to: [-2.3, 0.9, 0.75], hue: 'muted', width: 0.55 });
      kit.label([-2.3, 0.9, 0.75], String.raw`\text{energy}`, { hue: 'ink', prefer: 'n', gap: 9, priority: 3, occlude: false });
      kit.handle({
        plane: s => ({ point: lifted(s, s.now), normal: [0, 0, 1] }), at: s => lifted(s, s.now), step: 0.08, hue: 'persimmon', label: 'State', value: s => `position ${tidy(s.now[0])}, momentum ${tidy(s.now[1])}`,
        to: (p, s, via) => aimState(s, p, via)
      });
      return {};
    },
    view: { x: [-2.4, 2.4], y: [-1.9, 1.9] },
    fallback(fig) {
      /* The plane itself, with curves of equal energy. */
      const page = (s, x) => phaseSpot(s.system, ...x).slice(0, 2);
      const broken = (s, list) => list.flatMap(c => c.map(x => page(s, x)).concat([[NaN, NaN]]));
      fig.axes({ labels: ['q', 'p'], numbers: false, ticks: false });
      [0.15, 0.3, 0.45, 0.6, 0.78, 1].forEach(k => brokenLine(fig, s => broken(s, levelCurves(s.system, k * WELLS[s.system].top)), 400, { hue: 'iris', width: 1.6 }));
      brokenLine(fig, s => (WELLS[s.system].edge === null ? [] : broken(s, levelCurves(s.system, WELLS[s.system].edge))), 400, { hue: 'marigold', width: 3, show: s => WELLS[s.system].edge !== null });
      brokenLine(fig, s => {
        const w = WELLS[s.system];
        const pts = range(Math.floor(s.t * 25) + 1, i => s.path[2 * i]).map(([q, p]) => [w.wrap ? wrapped(q) : q, p]).concat([s.now]);
        return pts.flatMap((x, i) => (i && Math.abs(x[0] - pts[i - 1][0]) > 1 ? [[NaN, NaN], page(s, x)] : [page(s, x)]));
      }, 540, { hue: 'persimmon', width: 3.4, show: s => s.t > 0.02 });
      fig.handle({ at: s => page(s, s.now), step: 0.08, hue: 'persimmon', name: 'State', valueText: s => `position ${tidy(s.now[0])}, momentum ${tidy(s.now[1])}`, to: (q, s) => aimState(s, q, sourceOf(q, page(s, s.now), 0.08)) });
    }
  };
  /* A drag sets a new start. Near the marked curve the start lands on it. */
  function aimState(s, [x, y], via) {
    const w = WELLS[s.system];
    let [q, p] = insideOf(s.system, x * w.span / 1.95, y * Math.sqrt(2 * w.top) / 1.45);
    if (w.edge !== null) {
      const on = Math.sqrt(Math.max(0, 2 * (w.edge - w.U(q)))) * (p < 0 ? -1 : 1);
      if (Math.abs(p - on) < 0.09 && Math.abs(on) > 0.3 && closer(via, Math.abs(p - on), Math.abs(s.now[1] - on))) p = on;
    }
    return { q0: q, p0: p, t: 0 };
  }

  /* ================= Orbits =================
     Model: a planet of negligible mass around a star of one solar mass. Lengths in AU, times in years, so G M = 4 pi^2
     and the period is T = a^(3/2). One unit of the picture is 1 AU. */
  const GM = 4 * Math.PI * Math.PI;
  const KMS = 4.74047;                   /* km/s in one AU per year */
  /* Kepler's equation M = E - e sin E, by Newton steps from a safe start. */
  function eccentricAnomaly(M, e) {
    const m = M - TAU * Math.round(M / TAU);
    let E = Math.abs(m) < 1e-12 ? m : m + (e > 0.6 ? Math.sign(m) * e : e * Math.sin(m));
    for (let i = 0; i < 40; i++) { const d = (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-14) break; }
    return E;
  }
  /* Axes of the orbit: toward the nearest point, along the motion there, and along the angular momentum. */
  function orbitFrame(node, tilt, arg) {
    const m = multiply(rotation(AXES[2], node * DEG), multiply(rotation(AXES[0], tilt * DEG), rotation(AXES[2], arg * DEG)));
    return [0, 1, 2].map(j => column(m, j));
  }
  const inFrame = ([P, Q], x, y) => add(scale(P, x), scale(Q, y));
  const orbitSpot = (a, e, E, frame) => inFrame(frame, a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E));
  /* Position and velocity at the share u of the period after the nearest point. */
  function orbitState(a, e, u, frame) {
    const E = eccentricAnomaly(TAU * u, e);
    const pace = Math.sqrt(GM / a) / (1 - e * Math.cos(E));
    return { E, r: orbitSpot(a, e, E, frame), v: inFrame(frame, -pace * Math.sin(E), pace * Math.sqrt(1 - e * e) * Math.cos(E)) };
  }
  const SECTORS = 12;
  const shareOf = s => ((s.t % 1) + 1) % 1;
  const isPlane = s => s.mode === 'plane';
  const isAreas = s => s.mode === 'areas';
  const arcIn = (u, v, r, from, to, at = [0, 0, 0]) => range(41, i => { const x = mix(from, to, i / 40); return add(at, add(scale(u, r * Math.cos(x)), scale(v, r * Math.sin(x)))); });

  const orbit = {
    id: 'lab.orbit',
    kind: '3d',
    title: 'An orbit and its plane',
    tags: ['mechanics', 'orbits', 'kepler', 'angular momentum', 'equal areas', 'orbital elements', 'landau-mechanics::mechanics-symmetry-orbits'],
    params: {
      mode: { default: 'areas', options: ['areas', 'plane'] },
      e: { default: 0.3, min: 0, max: 0.8, step: 0.01 }, a: { default: 1.2, min: 0.5, max: 1.7, step: 0.01 },
      t: { default: 0.22, min: 0, max: 1, step: 0.005 },
      tilt: { default: 35, min: 0, max: 180, step: 1 }, node: { default: 40, min: 0, max: 360, step: 1 }, arg: { default: 60, min: 0, max: 360, step: 1 }
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Look at', options: [{ value: 'areas', label: 'Equal areas' }, { value: 'plane', label: 'Orbit plane' }], animate: null },
      { type: 'play', key: 't', id: 'run', label: 'Run one year of the planet', duration: 8000, loop: true },
      { type: 'slider', key: 'e', id: 'eccentricity', label: 'Eccentricity $e$', format: v => tidy(v), show: isAreas, animate: null },
      { type: 'slider', key: 'a', id: 'size', label: 'Half axis $a$', format: v => `${tidy(v)} AU`, show: isAreas, animate: null },
      { type: 'slider', key: 'tilt', label: 'Tilt $i$', format: angleText, show: isPlane, animate: null },
      { type: 'slider', key: 'node', label: 'Rising crossing $\\Omega$', format: angleText, show: isPlane, animate: null },
      { type: 'slider', key: 'arg', id: 'nearest', label: 'Nearest point $\\omega$', format: angleText, show: isPlane, animate: null }
    ],
    derive(s) {
      const frame = isPlane(s) ? orbitFrame(s.node, s.tilt, s.arg) : orbitFrame(0, 0, 0);
      const now = orbitState(s.a, s.e, shareOf(s), frame);
      const period = Math.pow(s.a, 1.5);
      return {
        frame, now, period, distance: norm(now.r), speed: KMS * norm(now.v), ratio: (1 + s.e) / (1 - s.e),
        patch: Math.PI * s.a * s.a * Math.sqrt(1 - s.e * s.e) / SECTORS, sector: Math.min(SECTORS - 1, Math.floor(shareOf(s) * SECTORS))
      };
    },
    readout: [
      { label: 'Period', value: s => `${tidy(s.period)} years` },
      { label: 'Distance', value: s => `${tidy(s.distance)} AU` },
      { label: 'Speed', hue: 'persimmon', value: s => `${tidy(s.speed, 1)} km/s` },
      { label: 'Fastest \u00f7 slowest', value: s => tidy(s.ratio), show: isAreas },
      { label: 'Each sector', hue: 'marigold', value: s => `${tidy(s.patch, 3)} AU\u00b2`, show: isAreas }
    ],
    describe: s => `A planet on an elliptical orbit around a star of one solar mass. The star sits at a focus of the ellipse. The eccentricity is ${tidy(s.e)}, half the long axis is ${tidy(s.a)} AU, and the period is ${tidy(s.period)} years. The planet is ${tidy(s.distance)} AU from the star and moves at ${tidy(s.speed, 1)} kilometers per second. ${isAreas(s) ? `The orbit is cut into ${SECTORS} sectors. The planet spends the same time in each, and each has the same area, ${tidy(s.patch, 3)} square AU.` : `The plane of the orbit is tilted by ${tidy(s.tilt, 0)} degrees from the flat reference plane. The planet crosses that plane upward at ${tidy(s.node, 0)} degrees from the x axis, and its nearest point lies ${tidy(s.arg, 0)} degrees further along the orbit.`} Star and planet are drawn far too large.`,
    goals: {
      triple: { prompt: 'Make the planet three times as fast at its nearest point as at its farthest.', check: s => isAreas(s) && Math.abs(s.ratio - 3) < 0.05, solution: { mode: 'areas', e: 0.5 } },
      years: { prompt: 'Find an orbit that takes two years.', check: s => isAreas(s) && Math.abs(s.period - 2) < 0.011, solution: { mode: 'areas', a: 1.59 } },
      polar: { prompt: 'Tilt the orbit until it stands upright on the reference plane.', check: s => isPlane(s) && Math.abs(s.tilt - 90) < 1.5, solution: { mode: 'plane', tilt: 90 } },
      crossing: { prompt: 'Keep the orbit tilted, and turn it so that its nearest point lies in the reference plane.', check: s => isPlane(s) && s.tilt > 10 && s.tilt < 170 && Math.abs(Math.sin(s.arg * DEG)) < 0.03, solution: s => Object.assign({ mode: 'plane', arg: 180 }, s.tilt > 10 && s.tilt < 170 ? {} : { tilt: 35 }) }
    },
    camera: {
      position: [3.2, -5.6, 4.6], fov: 26, target: [0, 0, 0],
      frame: s => range(12, i => orbitSpot(s.a, s.e, TAU * i / 12, s.frame)).concat(isPlane(s) ? [[2, 0, 0], [1.5, 1.5, 0], [-1.5, 1.5, 0], [-1.5, -1.5, 0], [1.5, -1.5, 0]] : [], [[0.6, 0, 0.6]])
    },
    floor: { z: s => (isPlane(s) ? -1.9 : -0.55), step: 1, reach: 5.2, range: 1.6 },
    build({ kit }) {
      const at = (s, E) => orbitSpot(s.a, s.e, E, s.frame);
      const shape = ['a', 'e', 'mode', 'tilt', 'node', 'arg'];
      const cut = (s, k) => eccentricAnomaly(TAU * k / SECTORS, s.e) + (k > SECTORS / 2 ? TAU : 0);
      kit.polygon(s => range(120, i => at(s, TAU * i / 120)), { hue: 'iris', tone: 'soft', opacity: s => (isPlane(s) ? 0.55 : 1), outline: false, shadow: true, deps: shape });
      /* The sector that holds the planet, and the lines between sectors. */
      const wedge = (s, k) => { const [a, b] = [k ? cut(s, k) : 0, k === SECTORS - 1 ? TAU : cut(s, k + 1)]; return [[0, 0, 0]].concat(range(17, i => at(s, mix(a, b, i / 16)))); };
      const up = (s, d) => p => add(p, scale(s.frame[2], d));
      kit.polygon(s => wedge(s, s.sector).map(up(s, 0.006)), { hue: 'marigold', show: isAreas, occlude: false });
      kit.polygon(s => wedge(s, (s.sector + SECTORS / 2) % SECTORS).map(up(s, 0.006)), { hue: 'marigold', tone: 'soft', show: isAreas, occlude: false });
      kit.segments(s => range(SECTORS, k => [[0, 0, 0], at(s, k ? cut(s, k) : 0)].map(up(s, 0.01))), { hue: 'iris', tone: 'edge', width: 1.2, show: isAreas, deps: shape });
      kit.polyline(s => range(144, i => at(s, TAU * i / 144)), { closed: true, hue: 'iris', width: 3.4, deps: shape });

      kit.plane({ point: [0, 0, 0], normal: [0, 0, 1], axes: [[1, 0, 0], [0, 1, 0]], size: 3, hue: 'muted', opacity: 0.22, show: isPlane });
      const node = s => [Math.cos(s.node * DEG), Math.sin(s.node * DEG), 0];
      const ahead = s => [-Math.sin(s.node * DEG), Math.cos(s.node * DEG), 0];
      const climb = s => cross(s.frame[2], node(s));
      kit.arrow({ from: [0, 0, 0], to: [1.95, 0, 0], hue: 'muted', width: 0.7, show: isPlane });
      kit.label([1.95, 0, 0], 'x', { hue: 'muted', prefer: 'e', gap: 9, priority: 2, show: isPlane, occlude: false });
      kit.segments(s => [[scale(node(s), -1.7), scale(node(s), 1.7)]], { hue: 'ink', width: 2, dash: [0.1, 0.08], show: isPlane });
      kit.segments(s => [[[0, 0, 0], at(s, 0)]], { hue: 'marigold', width: 3, show: isPlane });
      const mark = (points, tex, hue, when) => {
        kit.polyline(points, { hue, width: 4, show: s => isPlane(s) && when(s) });
        kit.label(s => { const p = points(s)[20]; return p; }, tex, { hue, prefer: 'e', gap: 12, priority: 5, show: s => isPlane(s) && when(s), occlude: false });
      };
      mark(s => arcIn(AXES[0], AXES[1], 0.6, 0, s.node * DEG), String.raw`\Omega`, 'cobalt', s => s.node > 2);
      mark(s => arcIn(ahead(s), AXES[2], 0.55, 0, s.tilt * DEG, scale(node(s), 1.35)), 'i', 'teal', s => s.tilt > 2);
      mark(s => arcIn(node(s), climb(s), 0.42, 0, s.arg * DEG), String.raw`\omega`, 'marigold', s => s.arg > 2);
      kit.segments(s => { const c = scale(node(s), 1.35); return [[c, add(c, scale(ahead(s), 0.62))], [c, add(c, scale(climb(s), 0.62))]]; }, { hue: 'teal', width: 1.8, show: s => isPlane(s) && s.tilt > 2 });

      kit.sphere({ radius: 0.11, hue: 'marigold', key: true });
      kit.arrow({ from: s => s.now.r, to: s => add(s.now.r, scale(s.now.v, 0.115)), hue: 'persimmon', width: 1.15 });
      kit.label(s => add(s.now.r, scale(s.now.v, 0.118)), String.raw`\mathbf v`, { hue: 'persimmon', prefer: 'n', gap: 12, priority: 4, occlude: false, show: isAreas });
      kit.handle({
        plane: s => ({ point: [0, 0, 0], normal: s.frame[2], axes: [s.frame[0], s.frame[1]] }), at: s => s.now.r, step: 0.12, hue: 'cobalt', label: 'Planet', value: s => `${tidy(s.distance)} AU from the star`,
        to: (p, s) => ({ t: shareAt(s, dot(p, s.frame[0]), dot(p, s.frame[1])) })
      });
      return {};
    },
    view: { x: [-2.9, 2.5], y: [-2, 2] },
    fallback(fig) {
      const see = (s, p) => (isPlane(s) ? flat(p) : [p[0], p[1]]);
      const at = (s, E) => see(s, orbitSpot(s.a, s.e, E, s.frame));
      const cut = (s, k) => eccentricAnomaly(TAU * k / SECTORS, s.e) + (k > SECTORS / 2 ? TAU : 0);
      const wedge = (s, k) => { const [a, b] = [k ? cut(s, k) : 0, k === SECTORS - 1 ? TAU : cut(s, k + 1)]; return [see(s, [0, 0, 0])].concat(range(17, i => at(s, mix(a, b, i / 16)))); };
      fig.polygon(s => wedge(s, s.sector), { hue: 'marigold', fill: 0.6, show: isAreas });
      fig.polygon(s => wedge(s, (s.sector + SECTORS / 2) % SECTORS), { hue: 'marigold', fill: 0.25, show: isAreas });
      range(SECTORS, k => fig.segment([0, 0], s => at(s, k ? cut(s, k) : 0), { hue: 'iris', width: 1.1, show: isAreas }));
      fig.polygon([[1.5, 1.5, 0], [-1.5, 1.5, 0], [-1.5, -1.5, 0], [1.5, -1.5, 0]].map(flat), { hue: 'muted', fill: 0.18, show: isPlane });
      fig.polyline(s => range(121, i => at(s, TAU * i / 120)), { hue: 'iris', width: 3 });
      const node = s => [Math.cos(s.node * DEG), Math.sin(s.node * DEG), 0];
      const ahead = s => [-Math.sin(s.node * DEG), Math.cos(s.node * DEG), 0];
      fig.vector([0, 0], flat([1.9, 0, 0]), { hue: 'muted', label: 'x', show: isPlane });
      fig.segment(s => flat(scale(node(s), -1.7)), s => flat(scale(node(s), 1.7)), { hue: 'ink', width: 1.6, dash: true, show: isPlane });
      fig.segment([0, 0], s => at(s, 0), { hue: 'marigold', width: 2.6, show: isPlane });
      const mark = (points, tex, hue) => {
        fig.polyline(s => points(s).map(flat), { hue, width: 3.4, show: isPlane });
        fig.label(s => flat(points(s)[20]), tex, { hue, prefer: 'e', priority: 4, show: isPlane });
      };
      mark(s => arcIn(AXES[0], AXES[1], 0.6, 0, s.node * DEG), String.raw`\Omega`, 'cobalt');
      mark(s => arcIn(ahead(s), AXES[2], 0.55, 0, s.tilt * DEG, scale(node(s), 1.35)), 'i', 'teal');
      mark(s => arcIn(node(s), cross(s.frame[2], node(s)), 0.42, 0, s.arg * DEG), String.raw`\omega`, 'marigold');
      fig.point([0, 0], { hue: 'marigold', r: 9 });
      fig.vector(s => see(s, s.now.r), s => see(s, add(s.now.r, scale(s.now.v, 0.115))), { hue: 'persimmon', label: String.raw`\mathbf v` });
      fig.handle({
        at: s => see(s, s.now.r), step: 0.12, hue: 'cobalt', name: 'Planet', valueText: s => `${tidy(s.distance)} AU from the star`,
        to(q, s) {
          if (!isPlane(s)) return { t: shareAt(s, q[0], q[1]) };
          /* The nearest drawn point of the orbit. */
          let best = [Infinity, s.t];
          range(240, i => { const p = at(s, TAU * i / 240); const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, shareFrom(TAU * i / 240, s.e)]; });
          return { t: best[1] };
        }
      });
    }
  };
  const shareFrom = (E, e) => { const u = (E - e * Math.sin(E)) / TAU; return u - Math.floor(u); };
  /* The time at which the planet is closest to the direction of a point in its plane, measured from the center of the ellipse. */
  const shareAt = (s, x, y) => shareFrom(Math.atan2(y / Math.sqrt(1 - s.e * s.e), x + s.a * s.e), s.e);

  /* ================= Stress =================
     Entry (i, j) of the stress matrix is component i of the force per area on a face with normal j, in MPa. Pull is positive.
     The traction on a cut with unit normal n is sigma n. */
  const LOADS = {
    pull: { label: 'Pull', words: 'pulled along x', m: [[3, 0, 0], [0, 0, 0], [0, 0, 0]] },
    shear: { label: 'Shear', words: 'sheared in the x and y directions', m: [[0, 2, 0], [2, 0, 0], [0, 0, 0]] },
    pressure: { label: 'Pressure', words: 'pressed equally from all sides', m: [[-2, 0, 0], [0, -2, 0], [0, 0, -2]] },
    mixed: { label: 'Mixed', words: 'pulled, pressed, and sheared at once', m: [[2, 2, 0], [2, -1, 0], [0, 0, 1]] }
  };
  function cutStress(m, n) {
    const t = apply(m, n);
    const normal = dot(t, n);
    const along = sub(t, scale(n, normal));
    return { t, normal, along, shear: norm(along) };
  }
  const stressInvariants = m => [
    m[0][0] + m[1][1] + m[2][2],
    m[0][0] * m[1][1] + m[1][1] * m[2][2] + m[2][2] * m[0][0] - m[0][1] ** 2 - m[1][2] ** 2 - m[2][0] ** 2,
    dot(m[0], cross(m[1], m[2]))
  ];
  const principalOf = memo(load => symmetricEigen(LOADS[load].m));
  const HALF = 1.05;                     /* half the edge of the block on the picture */
  const block = boxCorners([HALF, HALF, HALF]);
  /* The part of the block with n . p <= 0: its faces, and the cut face with its normal along n. */
  function cutBlock(n) {
    const faces = [];
    const rim = [];
    BOX_FACES.forEach(face => {
      const out = [];
      face.forEach((v, i) => {
        const [a, b] = [block[v], block[face[(i + 1) % 4]]];
        const [da, db] = [dot(a, n), dot(b, n)];
        if (da <= 1e-9) out.push(a);
        if ((da < -1e-9 && db > 1e-9) || (da > 1e-9 && db < -1e-9)) out.push(add(a, scale(sub(b, a), da / (da - db))));
      });
      out.forEach(p => { if (Math.abs(dot(p, n)) < 1e-7 && !rim.some(q => norm(sub(p, q)) < 1e-6)) rim.push(p); });
      if (out.length > 2) faces.push(out);
    });
    const [u, v] = frameOf(n);
    const angle = p => Math.atan2(dot(p, v), dot(p, u));
    return { faces, cut: rim.sort((a, b) => angle(a) - angle(b)) };
  }
  const TENSION = 0.52;                  /* length of an arrow per MPa */
  const N_REACH = 1.75;
  /* Directions that a dragged normal may snap to: principal axes, and the directions of greatest shear between them. */
  const stressAims = memo(load => {
    if (load === 'pressure') return [];
    const e = principalOf(load).map(x => x.vector);
    return e.concat([scale(add(e[0], e[2]), Math.SQRT1_2), scale(sub(e[0], e[2]), Math.SQRT1_2)]).flatMap(v => [v, scale(v, -1)]);
  });
  function aimNormal(s, p, via) {
    let n = unit(p);
    stressAims(s.load).forEach(v => { const gap = degreesBetween(n, v); if (gap < 5 && closer(via, gap, degreesBetween(s.n, v))) n = v; });
    return { nx: n[0], ny: n[1], nz: n[2] };
  }
  const normalPatch = ([nx, ny, nz]) => ({ nx, ny, nz });
  const towardReader = v => (dot(v, [0.45, -0.75, 0.48]) < 0 ? scale(v, -1) : v);
  const firstNormal = unit([-0.3, -0.5, 0.81]);
  /* A pull leaves the cut. A push ends on it. */
  const pushed = (v, inward) => (inward ? [scale(v, -TENSION), [0, 0, 0]] : [[0, 0, 0], scale(v, TENSION)]);

  const stressCube = {
    id: 'lab.stress-cube',
    kind: '3d',
    title: 'Cut the block and read the force',
    tags: ['mechanics', 'stress', 'tensor', 'eigenvectors', 'elasticity', 'landau-continuum-kinetics::elasticity-and-tensors', 'landau-math::tensor-basics'],
    params: {
      load: { default: 'shear', options: Object.keys(LOADS) },
      nx: { default: firstNormal[0], min: -1, max: 1 }, ny: { default: firstNormal[1], min: -1, max: 1 }, nz: { default: firstNormal[2], min: -1, max: 1 },
      principal: { default: false }
    },
    controls: [
      { type: 'segmented', key: 'load', label: 'Load on the block', options: Object.keys(LOADS).map(value => ({ value, label: LOADS[value].label })), animate: null },
      { type: 'toggle', key: 'principal', label: 'Principal directions' }
    ],
    derive(s) {
      const n = unit([s.nx, s.ny, s.nz]);
      const values = principalOf(s.load);
      return Object.assign({ n, values, stress: LOADS[s.load].m, half: cutBlock(n), most: (values[0].value - values[2].value) / 2 }, cutStress(LOADS[s.load].m, n));
    },
    readout: [
      { label: 'Force per area', hue: 'persimmon', value: s => `${tidy(norm(s.t))} MPa` },
      { label: 'Straight out $\\sigma_n$', hue: 'cobalt', value: s => `${tidy(s.normal)} MPa` },
      { label: 'Along the cut $\\tau$', hue: 'teal', value: s => `${tidy(s.shear)} MPa` },
      { label: 'Principal stresses', value: s => s.values.map(x => tidy(x.value, 1)).join(', '), show: s => s.principal }
    ],
    describe: s => `A block that is ${LOADS[s.load].words}, cut by a plane with unit normal ${listOf(s.n, 2)}. The removed half pulled on the cut with ${tidy(norm(s.t))} megapascals. The part of this force straight out of the cut is ${tidy(s.normal)}, ${s.normal < -0.005 ? 'a push' : 'a pull when positive'}, and the part along the cut is ${tidy(s.shear)}. The principal stresses are ${s.values.map(x => tidy(x.value, 1)).join(', ')} megapascals: on cuts across those three directions nothing acts along the cut. The largest shear on any cut is ${tidy(s.most)}. The stress is the same at every point of the block.`,
    goals: {
      straight: { prompt: 'Turn the cut until it feels a straight pull and no shear.', check: s => s.load !== 'pressure' && s.shear < 0.04 && s.normal > 0.5, solution: s => (s.load === 'pressure' ? { load: 'shear', nx: Math.SQRT1_2, ny: Math.SQRT1_2, nz: 0 } : normalPatch(towardReader(s.values[0].vector))) },
      shear: { prompt: 'Find a cut with the greatest shear this load can give.', check: s => s.load !== 'pressure' && s.shear > 0.995 * s.most, solution: s => (s.load === 'pressure' ? { load: 'shear', nx: 0, ny: -1, nz: 0 } : normalPatch(towardReader(unit(add(s.values[0].vector, s.values[2].vector))))) },
      free: { prompt: 'In the pulled block, find a cut that feels no force at all.', check: s => s.load === 'pull' && norm(s.t) < 0.04, solution: { load: 'pull', nx: 0, ny: -1, nz: 0 } },
      never: { prompt: 'Find a load that puts no shear on any cut.', check: s => s.most < 0.01, solution: { load: 'pressure' } }
    },
    camera: { position: [3.6, -6, 3.7], fov: 26, target: [0, 0, 0], fit: 2.35 },
    floor: { z: -1.7, step: 1, reach: 4.6, range: 3.2 },
    build({ kit }) {
      kit.solid({ polygons: s => s.half.faces }, { hue: 'iris' });
      kit.polygon(s => s.half.cut, { hue: 'marigold', occlude: false });
      const lines = BOX_FACES.flatMap(face => face.map((v, i) => [block[v], block[face[(i + 1) % 4]]])).filter(([a, b]) => a[0] + a[1] * 3 + a[2] * 9 < b[0] + b[1] * 3 + b[2] * 9);
      kit.segments(lines, { hue: 'muted', width: 1.4, dash: [0.08, 0.07] });
      /* The loads on the outer faces, one arrow for each face that carries a force. */
      range(3, j => [1, -1].forEach(sign => {
        const outward = scale(AXES[j], sign);
        const load = s => scale(column(s.stress, j), sign * TENSION * 0.62);
        const push = s => dot(load(s), outward) < -1e-6;
        const base = s => scale(outward, HALF + (Math.abs(dot(load(s), outward)) < 1e-6 ? 0.14 : 0.03));
        const shift = s => (push(s) ? scale(load(s), -1) : Math.abs(dot(load(s), outward)) < 1e-6 ? scale(load(s), -0.5) : [0, 0, 0]);
        kit.arrow({ from: s => add(base(s), shift(s)), to: s => add(add(base(s), shift(s)), load(s)), hue: 'muted', width: 1, show: s => norm(load(s)) > 0.01 });
      }));
      const big = v => norm(v) > 0.03;
      kit.segments(s => s.values.map(x => [scale(x.vector, -2), scale(x.vector, 2)]), { hue: 'rose', width: 2.6, dash: [0.12, 0.08], show: s => s.principal && s.load !== 'pressure' });
      range(3, k => kit.label(s => scale(towardReader(s.values[k].vector), 2), s => tidy(s.values[k].value, 1).replace('\u2212', '-'), { hue: 'rose', prefer: 'n', gap: 11, priority: 2, show: s => s.principal && s.load !== 'pressure', occlude: false }));
      const inward = s => s.normal < 0;
      kit.arrow({ from: s => pushed(scale(s.n, s.normal), inward(s))[0], to: s => pushed(scale(s.n, s.normal), inward(s))[1], hue: 'cobalt', width: 1.25, show: s => big(scale(s.n, s.normal)) && s.shear > 0.03 });
      kit.arrow({ from: [0, 0, 0], to: s => scale(s.along, TENSION), hue: 'teal', width: 1.25, show: s => big(s.along) && Math.abs(s.normal) > 0.03 });
      kit.arrow({ from: s => pushed(s.t, inward(s))[0], to: s => pushed(s.t, inward(s))[1], hue: 'persimmon', width: 1.45, key: true, show: s => big(s.t) });
      kit.label(s => { const p = pushed(s.t, inward(s)); return inward(s) ? p[0] : p[1]; }, String.raw`\boldsymbol\sigma\mathbf n`, { hue: 'persimmon', prefer: 'e', gap: 14, priority: 5, show: s => big(s.t), occlude: false });
      kit.segments(s => [[[0, 0, 0], scale(s.n, N_REACH)]], { hue: 'ink', width: 2 });
      kit.label(s => scale(s.n, N_REACH), String.raw`\mathbf n`, { hue: 'ink', prefer: 'n', gap: 17, priority: 4, occlude: false });
      kit.handle({ sphere: { center: [0, 0, 0], radius: N_REACH }, at: s => scale(s.n, N_REACH), hue: 'ink', label: 'Direction of the cut', value: s => listOf(s.n, 2), to: (p, s, via) => aimNormal(s, p, via) });
      return {};
    },
    view: { x: [-2.6, 2.6], y: [-2, 2] },
    fallback(fig) {
      brokenLine(fig, () => BOX_FACES.flatMap(face => face.concat(face[0]).map(i => flat(block[i])).concat([[NaN, NaN]])), 36, { hue: 'muted', width: 1.2, dash: true });
      range(6, k => fig.polygon(s => (s.half.faces[k] || []).map(flat), { hue: 'iris', fill: true, show: s => { const f = s.half.faces[k]; return !!f && dot(cross(sub(f[1], f[0]), sub(f[2], f[0])), flat.toward) > 0; } }));
      fig.polygon(s => s.half.cut.map(flat), { hue: 'marigold', fill: 0.55, show: s => dot(s.n, flat.toward) > 0 });
      const big = v => norm(v) > 0.03;
      const inward = s => s.normal < 0;
      range(3, k => fig.segment(s => flat(scale(s.values[k].vector, -1.9)), s => flat(scale(s.values[k].vector, 1.9)), { hue: 'rose', width: 2, dash: true, show: s => s.principal && s.load !== 'pressure' }));
      fig.vector(s => flat(pushed(scale(s.n, s.normal), inward(s))[0]), s => flat(pushed(scale(s.n, s.normal), inward(s))[1]), { hue: 'cobalt', show: s => big(scale(s.n, s.normal)) && s.shear > 0.03 });
      fig.vector([0, 0], s => flat(scale(s.along, TENSION)), { hue: 'teal', show: s => big(s.along) && Math.abs(s.normal) > 0.03 });
      fig.vector(s => flat(pushed(s.t, inward(s))[0]), s => flat(pushed(s.t, inward(s))[1]), { hue: 'persimmon', label: String.raw`\boldsymbol\sigma\mathbf n`, show: s => big(s.t) });
      fig.segment([0, 0], s => flat(scale(s.n, N_REACH)), { hue: 'ink', width: 1.6 });
      fig.handle({
        at: s => flat(scale(s.n, N_REACH)), step: 0.08, hue: 'ink', name: 'Direction of the cut', valueText: s => listOf(s.n, 2),
        to: (q, s) => aimNormal(s, flat.onSphere(q, N_REACH, s.n), sourceOf(q, flat(scale(s.n, N_REACH)), 0.08))
      });
    }
  };

  /* ================= Moments of inertia =================
     Axle: pairs of 1 kg balls at (x, 0, z) and (-x, 0, -z), in meters, turning at 1 rad/s about z. Then L = I omega.
     Race: bodies of equal mass and radius roll without slipping, so a = g sin(slope) / (1 + k) with I = k m R^2. */
  const pairInertia = pairs => {
    const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    pairs.forEach(([x, z]) => {
      const p = [x, 0, z];
      m.forEach((row, i) => row.forEach((_, j) => { row[j] += 2 * ((i === j ? dot(p, p) : 0) - p[i] * p[j]); }));
    });
    return m;
  };
  const TRACK = 2;                       /* meters */
  const RACE_TIME = 3.2;                 /* seconds */
  const ROLL = { ball: { k: 2 / 5, words: 'solid ball' }, shell: { k: 2 / 3, words: 'hollow ball' }, tube: { words: 'tube' } };
  const tubeShare = hole => (1 + hole * hole) / 2;
  const rollPull = (k, slope) => 9.81 * Math.sin(slope * DEG) / (1 + k);
  const finishTime = (k, slope) => Math.sqrt(2 * TRACK / rollPull(k, slope));
  const PER_METER = 1.65;                /* picture units per meter on the ramp */
  const DISC = 0.3;                      /* radius of the rolling bodies on the picture */
  const isAxle = s => s.mode === 'axle';
  const isRoll = s => s.mode === 'roll';
  const rampFrame = slope => ({ down: [Math.cos(slope * DEG), 0, -Math.sin(slope * DEG)], out: [Math.sin(slope * DEG), 0, Math.cos(slope * DEG)] });
  const LANES = { ball: 0.95, shell: 0.1, tube: -0.8 };
  const pairPatch = (names, [x, , z]) => { const [a, b] = [clamp(x, 0, 1.4), clamp(z, -1.2, 1.2)]; return { [names[0]]: round(a, 0.02), [names[1]]: round(b, 0.02) }; };

  const inertia = {
    id: 'lab.inertia',
    kind: '3d',
    title: 'Where the mass sits',
    tags: ['mechanics', 'moment of inertia', 'principal axes', 'angular momentum', 'rolling', 'tensor', 'landau-mechanics::mechanics-rigid-bodies', 'landau-analytical-mechanics::constraints-rolling'],
    params: {
      mode: { default: 'axle', options: ['axle', 'roll'] },
      ax: { default: 1, min: 0, max: 1.4, step: 0.02 }, az: { default: 0.7, min: -1.2, max: 1.2, step: 0.02 },
      second: { default: false },
      bx: { default: 1.1, min: 0, max: 1.4, step: 0.02 }, bz: { default: 0.2, min: -1.2, max: 1.2, step: 0.02 },
      turn: { default: 0, min: 0, max: 360 },
      hole: { default: 0.9, min: 0, max: 0.95, step: 0.01 }, slope: { default: 12, min: 5, max: 30, step: 1 },
      t: { default: 0, min: 0, max: RACE_TIME, step: 0.02 }
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Try', options: [{ value: 'axle', label: 'On an axle' }, { value: 'roll', label: 'Down a ramp' }], animate: null },
      { type: 'play', key: 'turn', id: 'spin', label: 'Spin', duration: 6000, loop: true, show: isAxle },
      { type: 'toggle', key: 'second', label: 'Second pair of balls', show: isAxle },
      { type: 'play', key: 't', id: 'race', label: 'Race', duration: RACE_TIME * 1000, show: isRoll },
      { type: 'slider', key: 't', id: 'time', label: 'Time', format: v => `${tidy(v)} s`, show: isRoll, animate: null },
      { type: 'slider', key: 'hole', label: 'Hole in the tube', format: v => `${Math.round(100 * v)}%`, show: isRoll, animate: null },
      { type: 'slider', key: 'slope', label: 'Slope of the ramp', format: angleText, show: isRoll, animate: null }
    ],
    derive(s) {
      const pairs = [[s.ax, s.az]].concat(s.second ? [[s.bx, s.bz]] : []);
      const tensor = pairInertia(pairs);
      const R = rotation(AXES[2], isAxle(s) ? s.turn * DEG : 0);
      const still = column(tensor, 2);              /* L for one radian per second about z, in the frame of the body */
      const shares = { ball: ROLL.ball.k, shell: ROLL.shell.k, tube: tubeShare(s.hole) };
      const race = {};
      Object.keys(shares).forEach(name => { const time = finishTime(shares[name], s.slope); race[name] = { k: shares[name], time, way: Math.min(TRACK, rollPull(shares[name], s.slope) * s.t * s.t / 2) }; });
      return { pairs, tensor, R, L: apply(R, still), about: tensor[2][2], off: norm(still) > 1e-9 ? degreesBetween(still, AXES[2]) : 0, axes: symmetricEigen(tensor), race };
    },
    readout: [
      { label: '$I$ about the axle', value: s => `${tidy(s.about)} kg\u00b7m\u00b2`, show: isAxle },
      { label: '$\\mathbf L$ tilted by', hue: 'cobalt', value: s => angleText(s.off), show: isAxle },
      { label: 'Solid ball', hue: 'marigold', value: s => `${tidy(s.race.ball.time)} s`, show: isRoll },
      { label: 'Hollow ball', hue: 'teal', value: s => `${tidy(s.race.shell.time)} s`, show: isRoll },
      { label: 'Tube', hue: 'iris', value: s => `${tidy(s.race.tube.time)} s`, show: isRoll }
    ],
    describe: s => (isAxle(s)
      ? `${s.second ? 'Two mirrored pairs' : 'One mirrored pair'} of 1 kilogram balls on light rods turns about a vertical axle at 1 radian per second. The first pair sits ${tidy(s.ax)} meters from the axle and ${tidy(s.az)} meters above and below the center${s.second ? `, the second pair ${tidy(s.bx)} meters out and ${tidy(s.bz)} meters up` : ''}. The moment of inertia about the axle is ${tidy(s.about)} kilogram square meters. The angular momentum L is tilted by ${tidy(s.off, 0)} degrees from the axle. ${s.off > 0.5 ? 'It turns with the balls, so the bearings must supply a torque.' : 'It lies along the axle, which is now a principal axis, so the bearings feel no torque.'}`
      : `A solid ball, a hollow ball, and a tube of equal mass and radius roll down a ramp of 2 meters with a slope of ${tidy(s.slope, 0)} degrees. The hole takes ${Math.round(100 * s.hole)} percent of the tube's radius. They need ${tidy(s.race.ball.time)}, ${tidy(s.race.shell.time)}, and ${tidy(s.race.tube.time)} seconds. After ${tidy(s.t)} seconds they have rolled ${tidy(s.race.ball.way)}, ${tidy(s.race.shell.way)}, and ${tidy(s.race.tube.way)} meters. The more mass sits near the rim, the slower a body rolls.`),
    goals: {
      line: { prompt: 'With one pair of balls away from the axle, make $\\mathbf L$ point along the axle.', check: s => isAxle(s) && !s.second && s.ax > 0.3 && s.off < 0.5, solution: s => ({ mode: 'axle', second: false, ax: Math.max(1, s.ax), az: 0 }) },
      balance: { prompt: 'Leave the first pair tilted. Use a second pair to bring $\\mathbf L$ back to the axle.', check: s => isAxle(s) && s.second && Math.abs(s.ax * s.az) > 0.2 && s.off < 1, solution: { mode: 'axle', second: true, ax: 1, az: 0.7, bx: 1, bz: -0.7 } },
      tie: { prompt: 'Give the tube a hole that makes it tie with the hollow ball.', check: s => isRoll(s) && Math.abs(s.race.tube.k - 2 / 3) < 0.008, solution: { mode: 'roll', hole: 0.58, t: RACE_TIME } }
    },
    camera: { position: [3.4, -6.4, 3.2], fov: 26, target: [0, 0, 0], fit: s => (isAxle(s) ? 2.15 : 2.7) },
    floor: { z: -1.75, step: 1, reach: 4.6, range: 3.2 },
    build({ kit }) {
      /* On the axle. */
      kit.tube([[0, 0, -1.62], [0, 0, 1.45]], { radius: 0.035, hue: 'ink', show: isAxle });
      const spot = (s, [x, z], sign = 1) => apply(s.R, [sign * x, 0, sign * z]);
      const pair = (keys, hue, on, label) => {
        const at = s => keys.map(k => s[k]);
        [1, -1].forEach(sign => {
          kit.tube(s => [[0, 0, 0], spot(s, at(s), sign)], { radius: 0.045, hue: 'muted', show: s => on(s) && Math.hypot(...at(s)) > 0.05 });
          kit.sphere({ center: s => spot(s, at(s), sign), radius: 0.2, hue, show: on });
        });
        kit.handle({
          plane: s => ({ point: [0, 0, 0], normal: column(s.R, 1), axes: [column(s.R, 0), AXES[2]] }), at: s => spot(s, at(s)), step: 0.1, hue, label, show: on, value: s => `${tidy(at(s)[0])} meters out, ${tidy(at(s)[1])} meters up`,
          to: (p, s) => pairPatch(keys, apply(transpose(s.R), p))
        });
      };
      pair(['ax', 'az'], 'marigold', isAxle, 'First pair of balls');
      pair(['bx', 'bz'], 'teal', s => isAxle(s) && s.second, 'Second pair of balls');
      const long = s => 0.55 * norm(s.L) > 0.05;
      const tip = s => scale(s.L, 1.75 / Math.max(1.75, norm(s.L)));
      kit.arrow({ to: tip, hue: 'cobalt', width: 1.4, key: true, show: s => isAxle(s) && long(s) });
      kit.label(tip, String.raw`\mathbf L`, { hue: 'cobalt', prefer: 'ne', gap: 13, priority: 5, show: s => isAxle(s) && long(s), occlude: false });
      /* The circle that the tip of L follows while the axle turns. */
      kit.polyline(s => { const p = tip(s); const r = Math.hypot(p[0], p[1]); return range(72, i => [r * Math.cos(TAU * i / 72), r * Math.sin(TAU * i / 72), p[2]]); }, { closed: true, hue: 'cobalt', tone: 'mute', width: 1.8, show: s => isAxle(s) && long(s) && s.off > 0.5 });
      kit.arrow({ to: [0, 0, 1.95], hue: 'persimmon', width: 1.1, show: isAxle });
      kit.label([0, 0, 1.95], String.raw`\boldsymbol\omega`, { hue: 'persimmon', prefer: 'ne', gap: 13, priority: 4, show: isAxle, occlude: false });
      kit.segments(s => s.axes.filter(x => Math.abs(x.vector[1]) < 0.5).map(x => [scale(apply(s.R, x.vector), -1.75), scale(apply(s.R, x.vector), 1.75)]), { hue: 'rose', width: 2, dash: [0.1, 0.08], show: isAxle });

      /* Down the ramp. */
      const wedge = s => {
        const { down } = rampFrame(s.slope);
        const [a, b] = [scale(down, -0.5 * TRACK * PER_METER - 0.4), scale(down, 0.5 * TRACK * PER_METER + 0.4)];
        return [-1.35, 1.45].flatMap(y => [[a[0], y, a[2] - 0.45], [b[0], y, b[2] - 0.45], [b[0], y, -1.72], [a[0], y, -1.72]]);
      };
      kit.solid({ vertices: wedge, faces: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]] }, { hue: 'muted', show: isRoll });
      const place = (s, name) => { const { down, out } = rampFrame(s.slope); const w = s.race[name].way; return add(add(scale(down, (w - TRACK / 2) * PER_METER), scale(out, DISC)), [0, LANES[name], -0.45]); };
      const turned = (s, name) => rotation(AXES[1], s.race[name].way * PER_METER / DISC + 0.4);
      const goalLine = s => { const { down, out } = rampFrame(s.slope); return [-1.25, 1.35].map(y => add(add(scale(down, TRACK / 2 * PER_METER), scale(out, 0.012)), [0, y, -0.45])); };
      kit.segments(s => [goalLine(s)], { hue: 'ink', width: 3, show: isRoll });
      const upright = multiply(AXES, rotation(AXES[0], Math.PI / 2));
      kit.sphere({ center: s => place(s, 'ball'), radius: DISC, matrix: s => multiply(turned(s, 'ball'), upright), lines: [8, 0], hue: 'marigold', show: isRoll });
      kit.sphere({ center: s => place(s, 'shell'), radius: DISC, matrix: s => multiply(turned(s, 'shell'), upright), lines: [8, 0], hue: 'teal', show: isRoll });
      const wide = 0.26;
      const round3 = (s, a, r, y) => add(place(s, 'tube'), apply(turned(s, 'tube'), [r * DISC * Math.cos(a), y, r * DISC * Math.sin(a)]));
      const tube = { hue: 'iris', show: isRoll, wrapU: true };
      kit.parametric((a, v, s) => round3(s, a, 1, mix(-wide, wide, v)), Object.assign({ v: [0, 1], segments: [48, 1] }, tube));
      kit.parametric((a, v, s) => round3(s, a, s.hole, mix(wide, -wide, v)), Object.assign({ v: [0, 1], segments: [48, 1], deps: null }, tube, { show: s => isRoll(s) && s.hole > 0.03 }));
      [-1, 1].forEach(side => {
        kit.parametric((a, v, s) => round3(s, a, mix(s.hole, 1, v), side * wide), Object.assign({ v: [0, 1], segments: [48, 1], flip: side < 0 }, tube));
        kit.polyline(s => range(48, i => round3(s, TAU * i / 48, 1, side * wide)), { closed: true, hue: 'iris', tone: 'edge', width: 2, show: isRoll });
        kit.segments(s => range(6, i => [round3(s, TAU * i / 6, Math.max(0.05, s.hole), side * (wide + 0.004)), round3(s, TAU * i / 6, 1, side * (wide + 0.004))]), { hue: 'iris', tone: 'edge', width: 1.6, show: isRoll });
      });
      Object.keys(LANES).forEach(name => kit.label(s => add(place(s, name), [0, 0, DISC]), ROLL[name].words, { text: true, hue: { ball: 'marigold', shell: 'teal', tube: 'iris' }[name], prefer: name === 'tube' ? 'nw' : 'n', gap: name === 'tube' ? 15 : 8, priority: 3, show: isRoll, occlude: false }));
      return {};
    },
    view: { x: [-2.4, 2.4], y: [-1.9, 2.1] },
    fallback(fig) {
      fig.segment(flat([0, 0, -1.6]), flat([0, 0, 1.45]), { hue: 'ink', width: 3, show: isAxle });
      const spot = (s, x, z) => flat(apply(s.R, [x, 0, z]));
      const pair = (keys, hue, on, name) => {
        const at = (s, sign) => spot(s, sign * s[keys[0]], sign * s[keys[1]]);
        fig.segment(s => at(s, -1), s => at(s, 1), { hue: 'muted', width: 4, show: on });
        fig.point(s => at(s, -1), { hue, r: 11, show: on });
        fig.handle({
          at: s => at(s, 1), step: 0.1, hue, name, show: on, valueText: s => `${tidy(s[keys[0]])} meters out, ${tidy(s[keys[1]])} meters up`,
          to(q, s) { const p = flat.onPlane(q, [0, 0, 0], column(s.R, 1)); return p ? pairPatch(keys, apply(transpose(s.R), p)) : {}; }
        });
      };
      fig.segment(s => flat(scale(apply(s.R, s.axes[1].vector), -1.7)), s => flat(scale(apply(s.R, s.axes[1].vector), 1.7)), { hue: 'rose', width: 1.8, dash: true, show: s => isAxle(s) && Math.abs(s.axes[1].vector[1]) < 0.5 });
      fig.segment(s => flat(scale(apply(s.R, s.axes[2].vector), -1.7)), s => flat(scale(apply(s.R, s.axes[2].vector), 1.7)), { hue: 'rose', width: 1.8, dash: true, show: s => isAxle(s) && Math.abs(s.axes[2].vector[1]) < 0.5 });
      fig.vector([0, 0], flat([0, 0, 1.95]), { hue: 'persimmon', label: String.raw`\boldsymbol\omega`, show: isAxle });
      fig.vector([0, 0], s => flat(scale(s.L, 1.75 / Math.max(1.75, norm(s.L)))), { hue: 'cobalt', label: String.raw`\mathbf L`, show: s => isAxle(s) && norm(s.L) > 0.05 });
      pair(['ax', 'az'], 'marigold', isAxle, 'First pair of balls');
      pair(['bx', 'bz'], 'teal', s => isAxle(s) && s.second, 'Second pair of balls');
      /* The race from the side, one lane under the other. */
      Object.keys(LANES).forEach((name, i) => {
        const hue = { ball: 'marigold', shell: 'teal', tube: 'iris' }[name];
        const y = 1.25 - 1.15 * i;
        const { r } = { r: 0.26 };
        const start = s => { const { down } = rampFrame(s.slope); return p => [p * down[0], y + p * down[2]]; };
        const center = s => { const { out } = rampFrame(s.slope); const p = start(s)((s.race[name].way - 1) * PER_METER); return [p[0] + r * out[0], p[1] + r * out[2]]; };
        fig.segment(s => start(s)(-PER_METER - 0.2), s => start(s)(PER_METER), { hue: 'muted', width: 2.4, show: isRoll });
        fig.circle(center, r, { hue, fill: true, show: isRoll });
        if (name === 'tube') fig.circle(center, s => Math.max(0.01, r * s.hole), { hue, show: isRoll });
        fig.segment(center, s => { const a = s.race[name].way * PER_METER / r; const c = center(s); return [c[0] + r * Math.sin(a), c[1] + r * Math.cos(a)]; }, { hue, width: 2.4, show: isRoll });
        fig.label(s => center(s), ROLL[name].words, { text: true, hue, prefer: 'n', r: 30, show: isRoll });
      });
    }
  };

  const _math = {
    rotation, apply, column, multiply, transpose, symmetricEigen, flat,
    BOOK_INERTIA, boxInertia, freeRotation, spinEnergy, thrown, poseAt, SPIN, SPIN_TIME, SPIN_AXES,
    TOP_SPIN, TOP_SIDE, TOP_PULL, TOP_TIME, steadyTurn, heavyTop, topEnergy, topPose, topAt,
    WELLS, energyAt, levelCurves, flowOf, insideOf, PHASE_TIME,
    GM, eccentricAnomaly, orbitFrame, orbitState, LOADS, cutStress, stressInvariants, cutBlock, HALF,
    pairInertia, tubeShare, rollPull, finishTime, TRACK
  };
  const definitions = [rigidBody, gyroscope, phaseSpace, orbit, stressCube, inertia];
  if (root.MathWidgets && root.MathWidgets.register) definitions.forEach(d => root.MathWidgets.register(d));

  root.MechanicsLabs = { definitions, _math };
})(typeof window !== 'undefined' ? window : globalThis);
