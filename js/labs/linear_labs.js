/* 3D labs for linear algebra: a 3x3 matrix acting on space, the directions it keeps, the spaces it reaches and loses,
   the closest point in a plane, and the three steps inside every matrix.
   See docs/widget-sdk.md section 4. z points up in every lab. Matrices are arrays of rows. */
(function (root) {
  'use strict';
  const DEG = Math.PI / 180;

  /* ---------- Vectors and matrices ---------- */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => Math.hypot(a[0], a[1], a[2]);
  const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const unit = a => { const n = norm(a); return n > 0 ? scale(a, 1 / n) : [0, 0, 0]; };
  const IDENTITY = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

  const apply = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
  const column = (m, j) => [m[0][j], m[1][j], m[2][j]];
  const det = m => dot(m[0], cross(m[1], m[2]));
  const trace = m => m[0][0] + m[1][1] + m[2][2];
  const lerp = (a, b, t) => a.map((row, i) => row.map((v, j) => v + (b[i][j] - v) * t));
  const transpose = m => [0, 1, 2].map(i => [m[0][i], m[1][i], m[2][i]]);
  const size = m => Math.max(...m.map(row => Math.max(...row.map(Math.abs))));
  const isSymmetric = m => {
    const eps = 1e-12 * Math.max(1, size(m));
    return Math.abs(m[0][1] - m[1][0]) <= eps && Math.abs(m[0][2] - m[2][0]) <= eps && Math.abs(m[1][2] - m[2][1]) <= eps;
  };

  /* Rotation by angle (radians) about a unit axis. */
  function rotation(axis, angle) {
    const [x, y, z] = unit(axis);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const k = 1 - c;
    return [
      [c + x * x * k, x * y * k - z * s, x * z * k + y * s],
      [y * x * k + z * s, c + y * y * k, y * z * k - x * s],
      [z * x * k - y * s, z * y * k + x * s, c + z * z * k]
    ];
  }

  /* ---------- Eigenvalues ----------
     The characteristic polynomial of a 3x3 matrix is x^3 - tr x^2 + m2 x - det, with m2 the sum of principal 2x2 minors. */
  function characteristic(m) {
    const minors = m[0][0] * m[1][1] - m[0][1] * m[1][0]
      + m[0][0] * m[2][2] - m[0][2] * m[2][0]
      + m[1][1] * m[2][2] - m[1][2] * m[2][1];
    return [-trace(m), minors, -det(m)];
  }

  /* Roots of x^3 + a x^2 + b x + c. Real roots descend; a complex pair is reported once as { re, im } with im > 0. */
  function cubicRoots(a, b, c) {
    const shift = -a / 3;
    const p = b - a * a / 3;
    const q = 2 * a * a * a / 27 - a * b / 3 + c;
    const scaleOf = Math.max(1, Math.abs(a), Math.sqrt(Math.abs(b)), Math.cbrt(Math.abs(c)));
    const polish = x => {
      for (let i = 0; i < 3; i++) {
        const slope = (3 * x + 2 * a) * x + b;
        if (Math.abs(slope) < 1e-9 * scaleOf * scaleOf) break;
        const next = x - (((x + a) * x + b) * x + c) / slope;
        if (!Number.isFinite(next)) break;
        x = next;
      }
      return x;
    };
    const disc = q * q / 4 + p * p * p / 27;
    const tiny = 1e-13 * Math.pow(scaleOf, 6);
    if (Math.abs(p) < 1e-10 * scaleOf * scaleOf && Math.abs(q) < 1e-10 * Math.pow(scaleOf, 3)) return { real: [shift, shift, shift], complex: null };
    if (Math.abs(disc) <= tiny) {
      const single = polish(shift + 3 * q / p);
      const double = shift - 1.5 * q / p;
      return { real: [single, double, double].sort((x, y) => y - x), complex: null };
    }
    if (disc < 0) {
      const r = 2 * Math.sqrt(-p / 3);
      const phi = Math.acos(Math.max(-1, Math.min(1, 3 * q / (p * r)))) / 3;
      return { real: [0, 1, 2].map(k => polish(shift + r * Math.cos(phi - 2 * Math.PI * k / 3))).sort((x, y) => y - x), complex: null };
    }
    const s = Math.sqrt(disc);
    const big = q > 0 ? -q / 2 - s : -q / 2 + s;   /* no cancellation */
    const u = Math.cbrt(big);
    const real = polish(shift + u - p / (3 * u));
    /* The remaining quadratic x^2 + (a + real) x + (b + real (a + real)). */
    const h = a + real;
    const g = b + real * h;
    return { real: [real], complex: { re: -h / 2, im: Math.sqrt(Math.max(0, g - h * h / 4)) } };
  }

  /* Symmetric matrices use Jacobi rotations, which return an orthonormal basis even when eigenvalues repeat. */
  function symmetricEigen(m) {
    let a = m.map(row => row.slice());
    let v = IDENTITY.map(row => row.slice());
    for (let sweep = 0; sweep < 60; sweep++) {
      let p = 0;
      let q = 1;
      [[0, 2], [1, 2]].forEach(([i, j]) => { if (Math.abs(a[i][j]) > Math.abs(a[p][q])) { p = i; q = j; } });
      if (Math.abs(a[p][q]) < 1e-15 * Math.max(1, size(m))) break;
      const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = (theta >= 0 ? 1 : -1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
      const c = 1 / Math.sqrt(t * t + 1);
      const s = t * c;
      const turn = rows => rows.map(row => {
        const next = row.slice();
        next[p] = c * row[p] - s * row[q];
        next[q] = s * row[p] + c * row[q];
        return next;
      });
      a = transpose(turn(transpose(turn(a))));
      v = turn(v);
    }
    return [0, 1, 2].map(k => ({ value: a[k][k], vector: column(v, k) })).sort((x, y) => y.value - x.value);
  }

  /* Basis of the null space of m, found from cross products of its rows. */
  function nullSpace(m, tolerance) {
    const eps = tolerance || 1e-6 * Math.max(1, size(m));
    const rows = m.slice();
    const pairs = [cross(rows[0], rows[1]), cross(rows[0], rows[2]), cross(rows[1], rows[2])];
    const best = pairs.reduce((x, y) => (norm(y) > norm(x) ? y : x));
    if (norm(best) > eps * Math.max(eps, size(m))) return [unit(best)];
    const row = rows.reduce((x, y) => (norm(y) > norm(x) ? y : x));
    if (norm(row) <= eps) return IDENTITY.map(r => r.slice());
    const n = unit(row);
    const helper = Math.abs(n[0]) < 0.6 ? [1, 0, 0] : [0, 1, 0];
    const u = unit(cross(n, helper));
    return [u, cross(n, u)];
  }

  /* Points each vector the way a reader expects: largest coordinate positive. */
  const orient = v => {
    const k = v.map(Math.abs).reduce((best, x, i, all) => (x > all[best] + 1e-9 ? i : best), 0);
    return v[k] < 0 ? scale(v, -1) : v;
  };

  const orientUp = v => (v[2] < 0 ? scale(v, -1) : v);

  /* { pairs: [{ value, vectors, multiplicity }], complex: { re, im } | null, symmetric }.
     `vectors` spans the eigenspace, so its length is the geometric multiplicity. */
  function eigen(m) {
    if (isSymmetric(m)) {
      const list = symmetricEigen(m);
      const pairs = [];
      const eps = 1e-7 * Math.max(1, size(m));
      list.forEach(({ value, vector }) => {
        const last = pairs[pairs.length - 1];
        if (last && Math.abs(last.value - value) < eps) { last.vectors.push(orient(vector)); last.multiplicity += 1; }
        else pairs.push({ value, vectors: [orient(vector)], multiplicity: 1 });
      });
      return { pairs, complex: null, symmetric: true };
    }
    const { real, complex } = cubicRoots(...characteristic(m));
    const eps = 1e-5 * Math.max(1, size(m));
    const pairs = [];
    real.forEach(value => {
      const last = pairs[pairs.length - 1];
      if (last && Math.abs(last.value - value) < eps) last.multiplicity += 1;
      else pairs.push({ value, multiplicity: 1, vectors: null });
    });
    pairs.forEach(pair => {
      const shifted = m.map((row, i) => row.map((v, j) => v - (i === j ? pair.value : 0)));
      pair.vectors = nullSpace(shifted, pair.multiplicity > 1 ? 1e-4 * Math.max(1, size(m)) : undefined).slice(0, pair.multiplicity).map(orient);
    });
    return { pairs, complex, symmetric: false };
  }

  /* Angle in degrees between a vector and its image, 0 to 180. A zero image has no direction, so the angle is null. */
  function turnAngle(m, v) {
    const w = apply(m, v);
    if (norm(w) < 1e-9 || norm(v) < 1e-9) return null;
    return Math.atan2(norm(cross(v, w)), dot(v, w)) / DEG;
  }

  /* The nearest unit eigenvector within `degrees` of v, or null. Handles whole eigenplanes by projection. */
  function nearestEigen(system, v, degrees) {
    let best = null;
    system.pairs.forEach(pair => {
      /* Orthonormalize the eigenspace, then project v onto it. */
      const basis = [];
      pair.vectors.forEach(u => {
        let w = u;
        basis.forEach(b => { w = add(w, scale(b, -dot(w, b))); });
        if (norm(w) > 1e-8) basis.push(unit(w));
      });
      const p = basis.reduce((sum, b) => add(sum, scale(b, dot(v, b))), [0, 0, 0]);
      if (norm(p) < 1e-9) return;
      const u = unit(p);
      const angle = Math.atan2(norm(cross(v, u)), dot(v, u)) / DEG;
      if (angle <= degrees && (!best || angle < best.angle)) best = { vector: u, value: pair.value, angle };
    });
    return best;
  }

  /* ---------- Singular values ---------- */
  const multiply = (a, b) => a.map(row => [0, 1, 2].map(j => dot(row, column(b, j))));
  const fromColumns = v => transpose(v);
  const diagonal = d => IDENTITY.map((row, i) => scale(row, d[i]));
  /* The axis and angle of a rotation, with the angle from 0 to pi. */
  function axisAngle(r) {
    const w = [r[2][1] - r[1][2], r[0][2] - r[2][0], r[1][0] - r[0][1]];
    const angle = Math.atan2(norm(w) / 2, (trace(r) - 1) / 2);
    if (norm(w) > 1e-7) return { axis: unit(w), angle };
    if (angle < 1) return { axis: [0, 0, 1], angle: 0 };
    /* A half turn: R + I is twice the projection onto the axis. */
    const p = r.map((row, i) => row.map((v, j) => v + (i === j ? 1 : 0)));
    return { axis: unit([0, 1, 2].map(j => column(p, j)).reduce((x, y) => (norm(y) > norm(x) ? y : x))), angle: Math.PI };
  }
  /* A = U S V^T with U and V rotations: { u, v, s, rank }, where u and v list the columns. The factors descend in size, and the
     third one is negative when A mirrors space. Of the four choices of sign, this one turns the least. */
  function svd(m) {
    const values = symmetricEigen(multiply(transpose(m), m));
    const top = Math.sqrt(Math.max(0, values[0].value));
    const eps = 1e-7 * Math.max(top, 1e-9);
    const v = [values[0].vector, values[1].vector];
    v.push(cross(v[0], v[1]));
    const square = (w, first) => { const p = add(w, scale(first, -dot(w, first))); return norm(p) > 1e-6 ? unit(p) : null; };
    const u = [top > eps ? unit(apply(m, v[0])) : v[0]];
    const second = apply(m, v[1]);
    u.push((norm(second) > eps && square(second, u[0])) || square(v[1], u[0]) || square(v[2], u[0]));
    u.push(cross(u[0], u[1]));
    const s = u.map((w, i) => { const x = dot(w, apply(m, v[i])); return Math.abs(x) <= eps ? 0 : x; });
    const signed = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => {
      const g = [a, b, a * b];
      const pair = { u: u.map((w, i) => scale(w, g[i])), v: v.map((w, i) => scale(w, g[i])) };
      return Object.assign(pair, { turn: axisAngle(fromColumns(pair.u)).angle + axisAngle(fromColumns(pair.v)).angle });
    });
    const best = signed.reduce((x, y) => (y.turn < x.turn - 1e-9 ? y : x));
    return { u: best.u, v: best.v, s, rank: s.filter(x => x !== 0).length };
  }
  /* The shortest x whose image comes closest to y. */
  const solveShortest = (f, y) => f.s.reduce((sum, s, i) => (s === 0 ? sum : add(sum, scale(f.v[i], dot(f.u[i], y) / s))), [0, 0, 0]);
  /* The part of x that lies in the null space. */
  const nullPart = (f, x) => f.s.reduce((sum, s, i) => (s === 0 ? add(sum, scale(f.v[i], dot(f.v[i], x))) : sum), [0, 0, 0]);
  /* The map on the way from I to A: turn by V^T until stage 1, stretch until stage 2, turn by U until stage 3. */
  function stageMatrix(f, stage) {
    const part = k => Math.min(1, Math.max(0, stage - k));
    const partial = (r, t) => { const { axis, angle } = axisAngle(r); return t >= 1 ? r : rotation(axis, angle * t); };
    const first = partial(f.v, part(0));
    const stretch = diagonal(f.s.map(x => 1 + (x - 1) * part(1)));
    return multiply(partial(fromColumns(f.u), part(2)), multiply(stretch, first));
  }

  /* ---------- Least squares with two columns ---------- */
  /* The x that brings x1 a1 + x2 a2 closest to b, that closest point p, and the error e = b - p. */
  function leastSquares(a1, a2, b) {
    const [g11, g12, g22] = [dot(a1, a1), dot(a1, a2), dot(a2, a2)];
    const [r1, r2] = [dot(a1, b), dot(a2, b)];
    const d = g11 * g22 - g12 * g12;
    let x;
    if (d > 1e-10 * Math.max(1e-12, g11 * g22)) x = [(g22 * r1 - g12 * r2) / d, (g11 * r2 - g12 * r1) / d];
    /* Parallel columns span only a line; the longer one is enough to reach it. */
    else x = g11 >= g22 ? [g11 > 0 ? r1 / g11 : 0, 0] : [0, r2 / g22];
    const p = add(scale(a1, x[0]), scale(a2, x[1]));
    return { x, p, e: sub(b, p) };
  }

  /* ---------- Shared readout text ---------- */
  const tidy = (x, digits = 2) => {
    const s = (Math.abs(x) < 0.5 * Math.pow(10, -digits) ? 0 : x).toFixed(digits);
    return s.replace('-', '\u2212');
  };
  const short = x => tidy(x, 2).replace(/\.?0+$/, '');
  const list = v => `(${v.map(short).join(', ')})`;
  const texMatrix = m => String.raw`\begin{pmatrix}` + m.map(row => row.map(x => short(x).replace('\u2212', '-')).join('&')).join(String.raw`\\`) + String.raw`\end{pmatrix}`;

  const _math = {
    apply, column, det, trace, lerp, transpose, rotation, characteristic, cubicRoots, symmetricEigen, nullSpace, eigen,
    turnAngle, nearestEigen, isSymmetric, multiply, axisAngle, svd, solveShortest, nullPart, stageMatrix, leastSquares, cross, dot, norm, unit, texMatrix
  };

  /* ---------- Matrices as lab state: nine entries a11 to a33, filled by a preset or by hand ---------- */
  const KEYS = ['a11', 'a12', 'a13', 'a21', 'a22', 'a23', 'a31', 'a32', 'a33'];
  const entries = m => Object.fromEntries(KEYS.map((k, i) => [k, m[Math.floor(i / 3)][i % 3]]));
  const matrixOf = s => [0, 1, 2].map(i => [0, 1, 2].map(j => s[KEYS[i * 3 + j]]));
  const entryParams = (m, limit) => Object.fromEntries(KEYS.map((k, i) => [k, { default: m[Math.floor(i / 3)][i % 3], min: -limit, max: limit }]));
  /* Choosing a preset fills the entries; changing an entry by hand leaves the preset. */
  const presetRule = presets => (next, patch) => {
    if (patch.preset !== undefined && presets[patch.preset] && !KEYS.some(k => patch[k] !== undefined)) return Object.assign(next, entries(presets[patch.preset]));
    if (KEYS.some(k => patch[k] !== undefined) && patch.preset === undefined) next.preset = 'custom';
    return next;
  };
  /* Goal solutions name a preset together with its entries, or a matrix made by hand, so they do not depend on `constrain`. */
  const choose = (presets, name, more) => Object.assign({ preset: name }, entries(presets[name]), more);
  const byHand = m => Object.assign({ preset: 'custom', t: 1 }, entries(m));
  /* The 2D fallback has no `constrain`, so it applies the same rule when the preset changes. */
  const followPreset = (fig, presets, first) => {
    let last = first;
    fig.on('change', s => {
      if (s.preset === last) return;
      last = s.preset;
      if (presets[last]) fig.set(entries(presets[last]), { animate: 'glide' });
    });
  };
  /* Parallel projection for the fallbacks. `lift` turns a move on the page into a move in space, `toward` points at the reader. */
  const flat = (() => {
    const [cy, sy, cl, sl] = [Math.cos(-28 * DEG), Math.sin(-28 * DEG), Math.cos(20 * DEG), Math.sin(20 * DEG)];
    const right = [cy, -sy, 0];
    const up = [sy * sl, cy * sl, cl];
    const project = p => [dot(p, right), dot(p, up)];
    project.lift = q => add(scale(right, q[0]), scale(up, q[1]));
    project.toward = [-sy * cl, -cy * cl, sl];
    /* The point with second coordinate y that is drawn at page point q. */
    project.upright = (q, y) => {
      const x = (q[0] - right[1] * y) / right[0];
      return [x, y, (q[1] - up[0] * x - up[1] * y) / up[2]];
    };
    /* The point of the unit sphere at page point q, on the same half as v. The other half holds the opposite vectors, on the same lines. */
    project.onSphere = (q, v) => {
      const r = Math.hypot(q[0], q[1]);
      return r >= 1 ? unit(project.lift(q)) : add(project.lift(q), scale(project.toward, Math.sqrt(1 - r * r) * (dot(v, project.toward) < 0 ? -1 : 1)));
    };
    return project;
  })();
  const round = (x, step) => Math.round(x / step) * step;

  /* ================= A matrix acts on space ================= */
  const TURN = 60 * DEG;
  const MAPS = {
    shear: [[1, 0, 0.8], [0, 1, 0], [0, 0, 1]],
    rotation: rotation([0, 0, 1], TURN),
    stretch: [[1.5, 0, 0], [0, 0.8, 0], [0, 0, 1.5]],
    projection: [[1, 0, 0.5], [0, 1, 0.4], [0, 0, 0]],
    reflection: [[-1, 0, 0], [0, 1, 0], [0, 0, 1]]
  };
  /* A rotation is followed along its angle, so no volume is lost on the way. Every other map moves along a straight line from I. */
  const mapAt = (s, m) => (s.preset === 'rotation' ? rotation([0, 0, 1], TURN * s.t) : lerp(IDENTITY, m, s.t));
  const CORNERS = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
  const FACES = [[3, 2, 1, 0], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  const MIRRORED = FACES.map(face => face.slice().reverse());
  const BASIS = [{ hue: 'persimmon', name: '1' }, { hue: 'teal', name: '2' }, { hue: 'cobalt', name: '3' }];
  /* Knobs sit just past the tip, so the arrowhead stays visible. */
  const LEAD = 0.2;
  const beyond = v => add(v, scale(norm(v) > 1e-6 ? unit(v) : [0, 0, 1], LEAD));
  const before = p => { const l = norm(p); return l > 1e-6 ? scale(p, Math.max(0, l - LEAD) / l) : p; };
  /* Moving one image edits the finished matrix, so the map jumps to 100 percent first. */
  const withColumn = (s, j, v) => {
    const m = s.now.map(row => row.slice());
    v.forEach((x, i) => { m[i][j] = Math.max(-2, Math.min(2, round(x, 0.1))); });
    return Object.assign(entries(m), { preset: 'custom', t: 1 });
  };
  const side = d => (Math.abs(d) < 0.005 ? 'collapsed' : d > 0 ? 'kept' : 'reversed');

  const linearMap = {
    id: 'lab.linear-map',
    kind: '3d',
    title: 'A matrix acts on space',
    tags: ['linear algebra', 'matrix', 'determinant', 'linear map', 'basis'],
    params: Object.assign({ preset: { default: 'shear' }, t: { default: 1, min: 0, max: 1, step: 0.01 }, lattice: { default: false } }, entryParams(MAPS.shear, 2)),
    constrain: presetRule(MAPS),
    controls: [
      { type: 'segmented', key: 'preset', label: 'Map', options: [{ value: 'shear', label: 'Shear' }, { value: 'rotation', label: 'Rotate' }, { value: 'stretch', label: 'Stretch' }, { value: 'projection', label: 'Project' }, { value: 'reflection', label: 'Reflect' }] },
      { type: 'slider', key: 't', min: 0, max: 1, step: 0.01, label: 'Apply the map', format: v => `${Math.round(v * 100)}%` },
      { type: 'toggle', key: 'lattice', label: 'Show the image of the floor grid' }
    ],
    derive(s) {
      const m = matrixOf(s);
      const now = mapAt(s, m);
      const d = det(now);
      return { m, now, det: det(m), volume: Math.abs(d) < 5e-7 ? 0 : d, orientation: side(d), columns: [0, 1, 2].map(j => column(now, j)) };
    },
    readout: [
      { label: 'Matrix', value: s => `$${texMatrix(s.now)}$` },
      { label: 'Determinant', value: s => tidy(s.volume) },
      { label: 'Orientation', value: s => s.orientation }
    ],
    describe: s => `A unit cube and its image under a matrix. The image has signed volume ${tidy(s.volume)}. Orientation is ${s.orientation}. The basis vectors land on ${s.columns.map(list).join(', ')}.`,
    goals: {
      flatten: { prompt: 'Flatten the cube so that its volume is zero.', check: s => Math.abs(s.volume) < 0.02, solution: choose(MAPS, 'projection', { t: 1 }) },
      flip: { prompt: 'Make the determinant negative.', check: s => s.volume < -0.02, solution: choose(MAPS, 'reflection', { t: 1 }) },
      double: { prompt: 'Double the volume.', check: s => Math.abs(s.volume - 2) < 0.05, solution: byHand([[1, 0, 0.8], [0, 1, 0], [0, 0, 2]]) },
      sameVolume: { prompt: 'Make one edge longer and another shorter, and keep the volume at 1.', check: s => Math.abs(s.volume - 1) < 0.02 && s.columns.some(c => norm(c) > 1.3) && s.columns.some(c => norm(c) < 0.8), solution: byHand([[2, 0, 0], [0, 0.5, 0], [0, 0, 1]]) }
    },
    camera: { position: [4.3, -6.6, 3.7], fov: 26, target: [0.55, 0.45, 0.55], fit: 2.05 },
    floor: { step: 1, reach: 4.6, range: 2.4 },
    build({ kit }) {
      kit.axes({ x: [-1.6, 2.6], y: [-1.6, 2.6], z: [-0.6, 2.2], width: 1.4 });
      /* The unit cube before the map. */
      const cubeEdges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].map(e => e.map(i => CORNERS[i]));
      kit.segments(cubeEdges, { hue: 'muted', width: 1.6, dash: [0.07, 0.055] });
      /* The image of the integer lines z = 0. */
      kit.segments(s => {
        const out = [];
        for (let i = -3; i <= 3; i++) {
          out.push([apply(s.now, [i, -3, 0]), apply(s.now, [i, 3, 0])]);
          out.push([apply(s.now, [-3, i, 0]), apply(s.now, [3, i, 0])]);
        }
        return out;
      }, { hue: 'iris', tone: 'mute', width: 1.3, show: s => s.lattice });
      /* The image of the cube. Its hue follows the sign of the determinant, and the readout says it in words. */
      kit.solid({ vertices: s => CORNERS.map(p => apply(s.now, p)), faces: s => (s.volume < 0 ? MIRRORED : FACES) }, { hue: s => (s.volume < -0.005 ? 'rose' : 'iris'), opacity: 0.44, tone: 'clay', key: true });
      BASIS.forEach((b, j) => {
        kit.arrow({ to: s => s.columns[j], hue: b.hue, width: 1.25 });
        kit.label(s => s.columns[j], `A\\mathbf{e}_${b.name}`, { hue: b.hue, prefer: ['se', 'e', 'nw'][j], gap: 17, priority: 4, occlude: false });
        kit.handle({
          at: s => beyond(s.columns[j]), plane: 'auto', step: 0.1, hue: b.hue, label: `Image of basis vector ${b.name}`, value: s => list(s.columns[j]),
          to: (p, s) => withColumn(s, j, before(p))
        });
      });
      kit.label(s => apply(s.now, [1, 1, 1]), s => `\\det A=${tidy(s.volume).replace('\u2212', '-')}`, { hue: 'ink', prefer: 'ne', priority: 5, occlude: false });
      return {};
    },
    view: { x: [-2.4, 3.4], y: [-1.6, 2.6] },
    fallback(fig, params) {
      followPreset(fig, MAPS, params.preset);
      const drawn = (m, order) => order.map(i => flat(apply(m, CORNERS[i])));
      for (let i = -2; i <= 2; i++) {
        [[[i, -2, 0], [i, 2, 0]], [[-2, i, 0], [2, i, 0]]].forEach(([p, q]) => fig.segment(s => flat(apply(s.now, p)), s => flat(apply(s.now, q)), { hue: 'iris', opacity: 0.45, width: 1.2, show: s => s.lattice }));
      }
      FACES.forEach(face => {
        fig.polygon(drawn(IDENTITY, face), { hue: 'muted', dash: true });
        fig.polygon(s => drawn(s.now, face), { hue: 'iris', fill: true });
      });
      BASIS.forEach((b, j) => fig.vector([0, 0], s => flat(s.columns[j]), { hue: b.hue, label: `A\\mathbf{e}_${b.name}` }));
      /* Each knob moves its arrow parallel to the page. */
      BASIS.forEach((b, j) => fig.handle({
        at: s => flat(beyond(s.columns[j])), step: 0.1, hue: b.hue, name: `Image of basis vector ${b.name}`, valueText: s => list(s.columns[j]),
        to: (q, s) => {
          const from = beyond(s.columns[j]);
          const now = flat(from);
          return withColumn(s, j, before(add(from, flat.lift([q[0] - now[0], q[1] - now[1]]))));
        }
      }));
    }
  };

  /* ================= Directions a matrix keeps ================= */
  const S2 = Math.SQRT1_2;
  const KEEPS = {
    stretch: [[1.5, 0.5, 0], [0.5, 1.5, 0], [0, 0, 0.6]],
    skew: [[1.8, 0.8, 0], [0, 1, 0], [0, 0, 0.6]],
    swap: [[0, 1, 0], [1, 0, 0], [0, 0, 1.4]],
    turn: rotation([S2, 0, S2], 70 * DEG),
    shear: [[1, 0, 1], [0, 1, 0], [0, 0, 1]]
  };
  const probeOf = s => unit([s.px, s.py, s.pz]);
  /* Within 4 degrees the probe clicks onto the eigenvector. A key press clicks only on the way in, so it can also leave. */
  const aim = (s, v, via) => {
    let near = nearestEigen(s.system, v, 4);
    if (near && via === 'keys' && Math.abs(dot(near.vector, v)) <= Math.abs(dot(near.vector, s.v)) + 1e-12) near = null;
    const [px, py, pz] = near ? near.vector : v;
    return { px, py, pz };
  };
  const start = unit([0.5, 0.15, 0.85]);
  const eigenCache = new Map();
  function eigenOf(m) {
    const key = m.flat().map(x => x.toFixed(6)).join();
    if (!eigenCache.has(key)) { if (eigenCache.size > 60) eigenCache.clear(); eigenCache.set(key, eigen(m)); }
    return eigenCache.get(key);
  }
  const valuesText = sys => {
    const real = sys.pairs.map(p => short(p.value) + (p.multiplicity > 1 ? ` (\u00d7${p.multiplicity})` : ''));
    return real.concat(sys.complex ? [`${short(sys.complex.re)} \u00b1 ${short(sys.complex.im)}i`] : []).join(', ');
  };

  /* The 2D figure does not say where a move comes from. A key press changes one coordinate by exactly one step or ten. */
  const sourceOf = (q, now, step) => {
    const [a, b] = [Math.abs(q[0] - now[0]), Math.abs(q[1] - now[1])].sort((x, y) => x - y);
    return a < 1e-9 && [step, 10 * step].some(h => Math.abs(b - h) < 1e-9) ? 'keys' : 'pointer';
  };

  /* Turns v to the nearest kept direction whose eigenvalue passes the test. Without one, `other` names a matrix that has one. */
  const turnTo = (ok, other) => s => {
    const lines = system => system.pairs.filter(p => ok(p.value, system)).flatMap(p => p.vectors);
    const own = lines(s.system);
    const best = (own.length ? own : lines(eigenOf(KEEPS[other]))).reduce((a, b) => (Math.abs(dot(b, s.v)) > Math.abs(dot(a, s.v)) + 1e-9 ? b : a));
    const [px, py, pz] = scale(best, dot(best, s.v) < 0 ? -1 : 1);
    return own.length ? { px, py, pz } : choose(KEEPS, other, { px, py, pz });
  };
  const eigenvectors = {
    id: 'lab.eigenvectors',
    kind: '3d',
    title: 'Directions a matrix keeps',
    tags: ['linear algebra', 'eigenvectors', 'eigenvalues', 'matrix', 'ellipsoid'],
    params: Object.assign({
      preset: { default: 'stretch' }, t: { default: 1, min: 0, max: 1, step: 0.01 }, reveal: { default: false },
      px: { default: start[0], min: -1, max: 1 }, py: { default: start[1], min: -1, max: 1 }, pz: { default: start[2], min: -1, max: 1 }
    }, entryParams(KEEPS.stretch, 3)),
    constrain: presetRule(KEEPS),
    controls: [
      { type: 'segmented', key: 'preset', label: 'Matrix', options: [{ value: 'stretch', label: 'Stretch' }, { value: 'skew', label: 'Skew' }, { value: 'swap', label: 'Swap' }, { value: 'turn', label: 'Turn' }, { value: 'shear', label: 'Shear' }] },
      { type: 'slider', key: 't', min: 0, max: 1, step: 0.01, label: 'Apply the matrix', format: v => `${Math.round(v * 100)}%` },
      { type: 'toggle', key: 'reveal', label: 'Show the kept directions' }
    ],
    derive(s) {
      const m = matrixOf(s);
      const now = lerp(IDENTITY, m, s.t);
      const v = probeOf(s);
      const image = apply(m, v);
      const angle = turnAngle(m, v);
      const system = eigenOf(m);
      /* A zero image is parallel to everything: v is then an eigenvector with eigenvalue 0. */
      const kept = angle === null || angle < 0.6 || angle > 179.4;
      return { m, now, v, image, shown: apply(now, v), angle: angle === null ? 0 : angle, kept, lambda: dot(v, image), system, largest: Math.max(...system.pairs.map(p => Math.abs(p.value))) };
    },
    readout: [
      { label: 'Matrix', value: s => `$${texMatrix(s.m)}$` },
      { label: 'Angle from v to Av', value: s => `${tidy(s.angle, 0)}\u00b0` },
      { label: 'Eigenvalue at v', value: s => (s.kept ? short(s.lambda) : 'not yet') },
      { label: 'All eigenvalues', value: s => valuesText(s.system), show: s => s.reveal }
    ],
    describe: s => `A unit sphere and its image under a matrix. The probe vector v points along ${list(s.v)}. ${s.kept ? `It keeps its line: A v equals ${short(s.lambda)} times v.` : `A v turns away from v by ${tidy(s.angle, 0)} degrees.`}`,
    goals: {
      kept: { prompt: 'Drag v until Av lies on the same line.', check: s => s.kept, solution: turnTo(() => true, 'stretch') },
      largest: { prompt: 'Among the kept directions, find the one that stretches the most.', check: s => s.kept && Math.abs(Math.abs(s.lambda) - s.largest) < 0.02, solution: turnTo((value, system) => Math.abs(value) > Math.max(...system.pairs.map(p => Math.abs(p.value))) - 1e-6, 'stretch') },
      reversed: { prompt: 'Find a direction that the matrix reverses.', check: s => s.kept && s.lambda < -0.01, solution: turnTo(value => value < -0.1, 'swap') },
      steady: { prompt: 'Find a direction that the matrix leaves completely alone.', check: s => s.kept && Math.abs(s.lambda - 1) < 0.02, solution: turnTo(value => Math.abs(value - 1) < 1e-3, 'stretch') }
    },
    /* A matrix set by a lesson may stretch the sphere past the usual frame. */
    camera: { position: [4.6, -6.4, 3.4], fov: 26, target: [0, 0, 0], fit: s => (s.preset === 'custom' ? Math.max(2.3, 1.06 * Math.sqrt(Math.max(...eigenOf(multiply(transpose(s.m), s.m)).pairs.map(p => p.value)))) : 2.3) },
    floor: { z: -1.65, step: 1, reach: 5, range: 3.2 },
    build({ kit }) {
      kit.axes({ x: [-2.3, 2.3], y: [-2.3, 2.3], z: [-1.6, 2], width: 1.3 });
      kit.sphere({ hue: 'muted', opacity: 0.08, tone: 'pure', outlineTone: 'mute', shadow: false });
      kit.sphere({ matrix: s => s.now, hue: 'iris', opacity: 0.34, lines: [12, 6], key: true, deps: KEYS.concat('t') });
      /* Kept directions as lines through the center. A repeated eigenvalue can keep a whole plane; it shows two of its lines. */
      kit.segments(s => s.system.pairs.flatMap(p => p.vectors.map(u => [scale(u, -2.25), scale(u, 2.25)])), { hue: 'jade', width: 2.6, dash: [0.12, 0.08], show: s => s.reveal });
      kit.segments(s => [[scale(s.v, -2.25), scale(s.v, 2.25)]], { hue: s => (s.kept ? 'marigold' : 'cobalt'), tone: s => (s.kept ? 'pure' : 'mute'), width: s => (s.kept ? 2.6 : 1.4) });
      /* On a shared line the shorter arrow is drawn thicker, so both stay visible. The longer one carries the glow. */
      const long = s => norm(s.shown) > 1;
      const width = (s, first) => (s.kept ? (first ? 1.7 : 1.15) : 1.3);
      kit.arrow({ to: s => s.shown, hue: 'persimmon', width: s => width(s, !long(s)), glow: s => (s.kept && long(s) ? 1 : 0), key: true });
      kit.arrow({ to: s => s.v, hue: 'cobalt', width: s => width(s, long(s)), glow: s => (s.kept && !long(s) ? 1 : 0), key: true });
      /* The angle between v and its image, drawn on the arc that joins them. */
      kit.polyline(s => {
        const a = s.v;
        const n = cross(a, s.shown);
        if (s.kept || norm(n) < 1e-6) return [];
        const b = unit(cross(n, a));
        const total = Math.atan2(norm(n), dot(a, s.shown));
        return Array.from({ length: 33 }, (_, i) => { const q = total * i / 32; return scale(add(scale(a, Math.cos(q)), scale(b, Math.sin(q))), 0.46); });
      }, { hue: 'ink', width: 2.2 });
      kit.label(s => s.v, String.raw`\mathbf{v}`, { hue: 'cobalt', prefer: 'nw', gap: 17, priority: 5, occlude: false });
      kit.label(s => s.shown, s => (s.kept && s.t > 0.99 ? `A\\mathbf{v}=${short(s.lambda).replace('\u2212', '-')}\\,\\mathbf{v}` : s.t > 0.99 ? String.raw`A\mathbf{v}` : ''), { hue: 'persimmon', prefer: 'e', gap: 14, priority: 4, occlude: false });
      kit.handle({
        sphere: { center: [0, 0, 0], radius: 1 + LEAD }, at: s => beyond(s.v), hue: 'cobalt', label: 'Probe vector v', value: s => list(s.v),
        to: (p, s, via) => aim(s, unit(p), via)
      });
      return {};
    },
    view: { x: [-3.2, 3.2], y: [-2.2, 2.2] },
    fallback(fig, params) {
      followPreset(fig, KEEPS, params.preset);
      const ring = (m, k) => Array.from({ length: 73 }, (_, i) => {
        const a = i * 5 * DEG;
        const p = [[Math.cos(a), Math.sin(a), 0], [Math.cos(a), 0, Math.sin(a)], [0, Math.cos(a), Math.sin(a)]][k];
        return flat(apply(m, p));
      });
      [0, 1, 2].forEach(k => {
        fig.polyline(ring(IDENTITY, k), { hue: 'muted', width: 1.2 });
        fig.polyline(s => ring(s.now, k), { hue: 'iris', width: 2 });
      });
      /* At most three independent directions are kept. */
      [0, 1, 2].forEach(i => {
        const line = s => s.system.pairs.flatMap(p => p.vectors)[i];
        const end = k => s => flat(scale(line(s) || [0, 0, 0], k * 2.1));
        fig.segment(end(-1), end(1), { hue: 'jade', width: 2.4, dash: true, show: s => s.reveal && !!line(s) });
      });
      fig.vector([0, 0], s => flat(s.shown), { hue: 'persimmon', label: String.raw`A\mathbf{v}` });
      fig.vector([0, 0], s => flat(s.v), { hue: 'cobalt', label: String.raw`\mathbf{v}` });
      fig.handle({ at: s => flat(s.v), to: (q, s) => aim(s, flat.onSphere(q, s.v), sourceOf(q, flat(s.v), 0.05)), step: 0.05, hue: 'cobalt', name: 'Probe vector v', valueText: s => list(s.v) });
    }
  };

  /* A key press may snap only on the way in, so a snapped knob can always be moved off again. */
  const closer = (via, gap, was) => via !== 'keys' || gap < was - 1e-9;
  const svdCache = new Map();
  function svdOf(m) {
    const key = m.flat().map(x => x.toFixed(6)).join();
    if (!svdCache.has(key)) { if (svdCache.size > 60) svdCache.clear(); svdCache.set(key, svd(m)); }
    return svdCache.get(key);
  }
  /* A direction scaled so that its largest coordinate is 1. */
  const plainDirection = v => { const w = orient(v); return scale(w, 1 / Math.max(...w.map(Math.abs))); };
  const at = (u, v, a, b) => add(scale(u, a), scale(v, b));

  /* ================= Column space and null space ================= */
  /* Chosen so that the first view shows both spaces from the side: the null line is (1, 1, 1), the null plane x1 - x2 + 2 x3 = 0. */
  const RANKS = {
    one: [[0.4, -0.4, 0.8], [0.2, -0.2, 0.4], [0.4, -0.4, 0.8]],
    two: [[0.8, 0, -0.8], [0, 0.8, -0.8], [-0.4, 0.4, 0]],
    three: [[0.9, -0.4, 0], [0.4, 0.9, 0], [0, 0.3, 0.8]]
  };
  const GRID = [-1.2, -0.6, 0, 0.6, 1.2];
  const LATTICE = GRID.flatMap(z => GRID.flatMap(y => GRID.map(x => [x, y, z])));
  const SPACES = ['a point', 'a line', 'a plane', 'all of space'];
  const RANGE = 1.8;
  /* b is the image of this vector, so Ax = b always has a solution. */
  const HIT = [0.2, -0.5, -1.4];
  /* The knob for x clicks onto the null space and onto the solutions of Ax = b. */
  function placeInput(s, p, via) {
    const found = [q => nullPart(s.f, q), q => sub(q, solveShortest(s.f, sub(apply(s.m, q), s.b)))]
      .map(to => ({ q: to(p), gap: norm(sub(p, to(p))), was: norm(sub(s.x, to(s.x))) }))
      .filter(c => c.gap < 0.16 && closer(via, c.gap, c.was) && c.q.every(v => Math.abs(v) <= RANGE))
      .sort((a, b) => a.gap - b.gap)[0];
    const [x1, x2, x3] = found ? found.q : p;
    return { x1, x2, x3 };
  }
  const place3 = x => ({ x1: x[0], x2: x[1], x3: x[2] });
  /* Slides x straight onto the null space, and far enough from the origin to be seen. */
  function loseX(s) {
    const f = s.rank < 3 ? s.f : svdOf(RANKS.two);
    const p = nullPart(f, s.x);
    const along = norm(p) > 1e-6 ? p : f.v[2];
    const x = place3(scale(unit(along), Math.min(RANGE, Math.max(0.9, norm(p)))));
    return s.rank < 3 ? x : choose(RANKS, 'two', x);
  }
  /* The nearest x that lands on b, or the one that made b when the nearest lies outside the box. */
  function reachB(s) {
    const x = add(s.x, solveShortest(s.f, sub(s.b, s.image)));
    return place3(x.every(c => Math.abs(c) <= RANGE) ? x : HIT);
  }
  const subspaces = {
    id: 'lab.subspaces',
    kind: '3d',
    title: 'What a matrix reaches and what it loses',
    tags: ['linear algebra', 'column space', 'null space', 'rank', 'linear systems'],
    params: Object.assign({
      preset: { default: 'two' }, t: { default: 1, min: 0, max: 1, step: 0.01 }, fiber: { default: false },
      target: { default: true, label: 'Show the target b' },
      x1: { default: -0.7, min: -RANGE, max: RANGE }, x2: { default: -0.5, min: -RANGE, max: RANGE }, x3: { default: 0.7, min: -RANGE, max: RANGE }
    }, entryParams(RANKS.two, 2)),
    constrain: presetRule(RANKS),
    controls: [
      { type: 'segmented', key: 'preset', label: 'Matrix', options: [{ value: 'one', label: 'Rank 1' }, { value: 'two', label: 'Rank 2' }, { value: 'three', label: 'Rank 3' }] },
      { type: 'slider', key: 't', min: 0, max: 1, step: 0.01, label: 'Apply the matrix', format: v => `${Math.round(v * 100)}%` },
      { type: 'toggle', key: 'fiber', label: 'Show every x with the same image' }
    ],
    derive(s) {
      const m = matrixOf(s);
      const f = svdOf(m);
      const x = [s.x1, s.x2, s.x3];
      const now = lerp(IDENTITY, m, s.t);
      return { m, f, now, x, rank: f.rank, image: apply(m, x), shown: apply(now, x), b: apply(m, HIT) };
    },
    readout: [
      { label: 'Matrix', value: s => `$${texMatrix(s.m)}$` },
      { label: 'Column space', hue: 'iris', value: s => SPACES[s.rank] },
      { label: 'Null space', hue: 'jade', value: s => SPACES[3 - s.rank] },
      { label: 'Image of x', hue: 'persimmon', value: s => list(s.image) }
    ],
    describe: s => `A grid of points in space and its image under a matrix of rank ${s.rank}${s.t < 0.995 ? `, ${Math.round(100 * s.t)} percent of the way there` : ''}. The images fill ${SPACES[s.rank]}. The vectors that land on the origin form ${SPACES[3 - s.rank]}${s.rank === 2 ? ` along ${list(plainDirection(s.f.v[2]))}` : ''}. The vector x is ${list(s.x)}, and its image is ${list(s.image)}.${s.target ? ` The target b is at ${list(s.b)}.` : ''}${s.fiber ? ` ${s.rank === 3 ? 'No other vector has the same image as x.' : `The vectors with the same image as x form ${SPACES[3 - s.rank]} through x.`}` : ''}`,
    goals: {
      line: { prompt: 'Find a matrix that flattens space onto a line.', check: s => s.rank === 1 && s.t > 0.98, solution: choose(RANKS, 'one', { t: 1 }) },
      keep: { prompt: 'Find a matrix that flattens nothing.', check: s => s.rank === 3 && s.t > 0.98, solution: choose(RANKS, 'three', { t: 1 }) },
      lost: { prompt: 'Drag x away from the origin to a place that the matrix sends to the origin.', check: s => norm(s.x) > 0.4 && norm(s.image) < 0.02, solution: loseX },
      reach: { prompt: 'Drag x until its image lands on b.', check: s => norm(sub(s.image, s.b)) < 0.03, solution: reachB }
    },
    camera: {
      position: [4.1, -6.6, 3.5], fov: 26, target: [0, 0, 0],
      frame: [-1.6, 1.6].flatMap(z => [-1.6, 1.6].flatMap(y => [-1.6, 1.6].map(x => [x, y, z])))
    },
    floor: { z: -2, step: 1, reach: 5, range: 3.4 },
    build({ kit }) {
      const [rank1, rank2] = [1, 2].map(k => s => s.rank === k);
      const [u, v] = [k => s => s.f.u[k], k => s => s.f.v[k]];
      kit.points(s => LATTICE.map(p => apply(s.now, p)), { hue: 'iris', size: 0.62, deps: KEYS.concat('t') });
      /* The column space, with one arrow for each column. */
      kit.plane({ normal: u(2), axes: s => [u(0)(s), u(1)(s)], size: [4.2, 4.2], hue: 'iris', opacity: 0.16, edgeTone: 'edge', width: 1.6, show: rank2 });
      kit.segments(s => [[scale(u(0)(s), -2.4), scale(u(0)(s), 2.4)]], { hue: 'iris', tone: 'edge', width: 3, show: rank1 });
      [0, 1, 2].forEach(j => {
        kit.arrow({ to: s => column(s.now, j), hue: 'iris', tone: 'edge', width: 0.95 });
        kit.label(s => beyond(column(s.now, j)), s => (s.t > 0.99 ? `\\mathbf a_${j + 1}` : ''), { hue: 'iris', prefer: 'c', priority: 2, occlude: false });
      });
      /* The null space, and its copy through x: every vector there has the same image. */
      const through = (from, extra) => {
        kit.segments(s => [[add(from(s), scale(v(2)(s), -2.3)), add(from(s), scale(v(2)(s), 2.3))]], Object.assign({ hue: 'jade' }, extra, { show: s => rank2(s) && (!extra.show || extra.show(s)) }));
        kit.plane({ point: from, normal: v(0), axes: s => [v(1)(s), v(2)(s)], size: [3.6, 3.6], hue: 'jade', opacity: extra.dash ? 0.12 : 0.2, edgeTone: 'pure', width: 1.6, show: s => rank1(s) && (!extra.show || extra.show(s)) });
      };
      through(() => [0, 0, 0], { width: 2.8, dash: [0.12, 0.08] });
      through(s => s.x, { width: 3.6, show: s => s.fiber });
      kit.points([[0, 0, 0]], { hue: 'jade', size: 1.5, show: s => s.rank === 3 });
      kit.label(s => (rank2(s) ? scale(orientUp(v(2)(s)), 2.3) : rank1(s) ? at(v(1)(s), v(2)(s), 1.7, 1.7) : [0, 0, 0]), String.raw`\text{null space}`, { hue: 'jade', prefer: s => (s.rank === 1 ? 'n' : 'e'), gap: 12, priority: 3, occlude: false });
      /* The target: a ring that lies in the column plane, or a hoop around the column line. */
      kit.polyline(s => Array.from({ length: 40 }, (_, i) => add(s.b, at(u(1)(s), u(rank1(s) ? 2 : 0)(s), 0.17 * Math.cos(i * 9 * DEG), 0.17 * Math.sin(i * 9 * DEG)))), { closed: true, hue: 'marigold', width: 4, show: s => s.target });
      kit.label(s => s.b, String.raw`\mathbf b`, { hue: 'marigold', prefer: 'e', gap: 18, priority: 4, occlude: false, show: s => s.target });
      kit.arrow({ to: s => s.shown, hue: 'persimmon', width: 1.3, key: true });
      kit.arrow({ to: s => s.x, hue: 'cobalt', width: 1.3, key: true });
      kit.label(s => beyond(s.shown), s => (s.t > 0.99 ? (norm(s.image) < 0.02 ? String.raw`A\mathbf x=\mathbf 0` : String.raw`A\mathbf x`) : ''), { hue: 'persimmon', prefer: 'c', priority: 5, occlude: false });
      kit.label(s => s.x, String.raw`\mathbf x`, { hue: 'cobalt', prefer: 'nw', gap: 18, priority: 5, occlude: false });
      kit.handle({ at: s => s.x, plane: 'auto', step: 0.1, hue: 'cobalt', label: 'Vector x', value: s => list(s.x), to: (p, s, via) => placeInput(s, p, via) });
      return {};
    },
    view: { x: [-3.3, 3.3], y: [-2.4, 2.4] },
    fallback(fig, params) {
      followPreset(fig, RANKS, params.preset);
      const line = (from, dir, r) => [s => flat(add(from(s), scale(dir(s), -r))), s => flat(add(from(s), scale(dir(s), r)))];
      const patch = (from, a, b, r) => s => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => flat(add(from(s), at(a(s), b(s), i * r, j * r))));
      const zero = () => [0, 0, 0];
      const [u, v] = [k => s => s.f.u[k], k => s => s.f.v[k]];
      const rank = k => s => s.rank === k;
      fig.polygon(patch(zero, u(0), u(1), 2.1), { hue: 'iris', fill: 0.14, stroke: 'hue', width: 1.4, show: rank(2) });
      fig.segment(...line(zero, u(0), 2.3), { hue: 'iris', width: 3, show: rank(1) });
      fig.polygon(patch(zero, v(1), v(2), 1.8), { hue: 'jade', fill: 0.12, stroke: 'hue', width: 1.4, show: rank(1) });
      fig.segment(...line(zero, v(2), 2.2), { hue: 'jade', width: 2.4, dash: true, show: rank(2) });
      fig.polygon(patch(s => s.x, v(1), v(2), 1.4), { hue: 'jade', fill: 0.2, stroke: 'hue', width: 1.8, show: s => s.fiber && s.rank === 1 });
      fig.segment(...line(s => s.x, v(2), 2.2), { hue: 'jade', width: 3.4, show: s => s.fiber && s.rank === 2 });
      fig.dots(s => LATTICE.map(p => { const [x, y] = flat(apply(s.now, p)); return { x, y, hue: 'iris' }; }), { r: 2.4 });
      fig.point([0, 0], { hue: 'jade', r: 6, show: rank(3) });
      fig.point(s => flat(s.b), { hue: 'marigold', open: true, r: 9, label: { tex: String.raw`\mathbf b`, prefer: 'e' }, show: s => s.target });
      fig.vector([0, 0], s => flat(s.shown), { hue: 'persimmon', label: { tex: s => (s.t > 0.99 ? String.raw`A\mathbf x` : ''), prefer: 'w' } });
      fig.vector([0, 0], s => flat(s.x), { hue: 'cobalt', label: String.raw`\mathbf x` });
      /* The knob keeps x2 as it is. A move along the page would run beside the null line (1, 1, 1) and never meet it. */
      fig.handle({
        at: s => flat(s.x), step: 0.1, hue: 'cobalt', name: 'Vector x', valueText: s => list(s.x),
        to: (q, s) => placeInput(s, flat.upright(q, s.x[1]), sourceOf(q, flat(s.x), 0.1))
      });
    }
  };

  /* ================= The closest point in a plane ================= */
  const COLUMNS = [[1, 0], [0, 1], [0.5, 0.5]];
  const SIX = ['a11', 'a12', 'a21', 'a22', 'a31', 'a32'];
  /* The knob for Ax moves in the plane and clicks onto the closest point. */
  function placeGuess(s, p, via) {
    const x = leastSquares(s.a1, s.a2, p).x;
    const gap = q => norm(sub(at(s.a1, s.a2, q[0], q[1]), s.best.p));
    const [x1, x2] = gap(x) < 0.12 && closer(via, gap(x), gap([s.x1, s.x2])) ? s.best.x : x;
    return { x1, x2 };
  }
  /* The knob for b clicks into the plane, and onto the line through the origin at a right angle to the plane. */
  function placeTarget(s, p, via) {
    const parts = q => { const { p: inside, e } = leastSquares(s.a1, s.a2, q); return [{ q: inside, gap: norm(e) }, { q: e, gap: norm(inside) }]; };
    const was = parts(s.b);
    const found = parts(p).map((c, i) => Object.assign(c, { was: was[i].gap })).filter(c => c.gap < 0.12 && closer(via, c.gap, c.was)).sort((a, b) => a.gap - b.gap)[0];
    /* Key steps stay exact, because rounding each one would bend the path. */
    const [b1, b2, b3] = found ? found.q : via === 'keys' ? p : p.map(v => round(v, 0.05));
    return { b1, b2, b3 };
  }
  /* One side of the square is the error itself. The other side runs across the first view. */
  const across = s => { const r = unit(s.r); const [d, other] = [[0.82, 0.57, 0], [0, 0, 1]].map(w => add(w, scale(r, -dot(w, r)))); return scale(unit(norm(d) > 0.2 ? d : other), norm(s.r)); };
  /* Solutions for the goals. Each one moves as few of b and x as it can, and stays in the range of the knobs. */
  const placeB = b => ({ b1: b[0], b2: b[1], b3: b[2] });
  const inX = x => x.every(c => c >= -1 && c <= 2);
  const inB = b => b.every(c => c >= -1.5 && c <= 2.5);
  const lifted = (s, h) => add(add(s.a1, s.a2), scale(s.normal, h));
  const nearestGuess = s => (s.smallest > 0.1 && inX(s.best.x) ? { x1: s.best.x[0], x2: s.best.x[1] } : Object.assign({ x1: 1, x2: 1 }, placeB(lifted(s, 1.2))));
  function squareToFirst(s) {
    const first = (b, x2) => dot(s.a1, sub(b, scale(s.a2, x2))) / dot(s.a1, s.a1);
    const second = (b, x1, x2) => dot(s.a2, sub(b, at(s.a1, s.a2, x1, x2)));
    const works = (b, x2) => inX([first(b, x2), x2]) && Math.abs(second(b, first(b, x2), x2)) > 0.6;
    const x2 = [s.x2, s.best.x[1] - 1, s.best.x[1] + 1].find(x => works(s.b, x));
    if (x2 !== undefined) return { x1: first(s.b, x2), x2 };
    const b = lifted(s, 1.2);
    return Object.assign({ x1: first(b, 0), x2: 0 }, placeB(b));
  }
  function dropB(s) {
    const fine = inX(s.best.x) && inB(s.best.p);
    const [x, p] = fine ? [s.best.x, s.best.p] : [[1, 1], lifted(s, 0)];
    return Object.assign({ x1: x[0], x2: x[1] }, placeB(p));
  }
  const overOrigin = s => { const h = dot(s.b, s.normal); return placeB(scale(s.normal, (h < 0 ? -1 : 1) * Math.min(1.5, Math.max(0.9, Math.abs(h))))); };
  const least = {
    id: 'lab.least-squares',
    kind: '3d',
    title: 'The closest point in a plane',
    tags: ['linear algebra', 'least squares', 'projection', 'orthogonality', 'column space'],
    params: Object.assign({
      b1: { default: 0.5, min: -1.5, max: 2.5 }, b2: { default: 0.5, min: -1.5, max: 2.5 }, b3: { default: 2, min: -1.5, max: 2.6 },
      x1: { default: 1.1, min: -1, max: 2 }, x2: { default: -0.5, min: -1, max: 2 },
      square: { default: true }, drop: { default: false }
    }, Object.fromEntries(SIX.map((k, i) => [k, { default: COLUMNS[Math.floor(i / 2)][i % 2], min: -2, max: 2 }]))),
    controls: [
      { type: 'slider', key: 'x1', step: 0.05, label: '$x_1$', format: v => tidy(v) },
      { type: 'slider', key: 'x2', step: 0.05, label: '$x_2$', format: v => tidy(v) },
      { type: 'toggle', key: 'square', label: 'Draw the sum of squares as an area' },
      { type: 'toggle', key: 'drop', label: 'Show the closest point' }
    ],
    derive(s) {
      const a1 = [s.a11, s.a21, s.a31];
      const a2 = [s.a12, s.a22, s.a32];
      const b = [s.b1, s.b2, s.b3];
      const best = leastSquares(a1, a2, b);
      const guess = at(a1, a2, s.x1, s.x2);
      const r = sub(b, guess);
      return { a1, a2, b, best, guess, r, normal: unit(cross(a1, a2)), sum: dot(r, r), smallest: dot(best.e, best.e), dots: [dot(a1, r), dot(a2, r)] };
    },
    readout: [
      { label: 'Error b \u2212 Ax', hue: 'rose', value: s => list(s.r) },
      { label: 'Sum of squares', value: s => tidy(s.sum) },
      { label: 'Error \u00b7 column 1', value: s => tidy(s.dots[0]) },
      { label: 'Error \u00b7 column 2', value: s => tidy(s.dots[1]) }
    ],
    describe: s => `A plane spanned by the columns ${list(s.a1)} and ${list(s.a2)}, and a point b at ${list(s.b)}${s.smallest < 1e-6 ? ' in the plane' : ''}. The guess x1 = ${tidy(s.x1)}, x2 = ${tidy(s.x2)} gives the point A x at ${list(s.guess)}. The error b minus A x is ${list(s.r)}, with sum of squares ${tidy(s.sum)}. Its dot products with the columns are ${tidy(s.dots[0])} and ${tidy(s.dots[1])}. ${s.sum - s.smallest < 0.002 ? (s.smallest < 0.002 ? 'The error is zero.' : 'The error stands at a right angle to the plane, so no point of the plane is closer to b.') : 'Some point of the plane is closer to b.'}`,
    goals: {
      closest: { prompt: 'Move Ax until the sum of squares is as small as it can be.', check: s => s.smallest > 0.05 && s.sum - s.smallest < 0.002, solution: nearestGuess },
      one: { prompt: 'Make the error perpendicular to the first column but not to the second.', check: s => Math.abs(s.dots[0]) < 0.03 && Math.abs(s.dots[1]) > 0.3, solution: squareToFirst },
      inside: { prompt: 'Move b to a place where the error can shrink to zero, and shrink it.', check: s => s.sum < 0.002, solution: dropB },
      shadow: { prompt: 'Move b so that the closest point of the plane is the origin.', check: s => norm(s.best.p) < 0.03 && norm(s.b) > 0.4, solution: overOrigin }
    },
    camera: {
      position: [4.4, -6.4, 4.2], fov: 26, target: [0.5, 0.5, 0.5],
      frame: s => [[-1, -1], [2, -1], [2, 2], [-1, 2]].map(([i, j]) => at(s.a1, s.a2, i, j)).concat([s.b, s.guess], s.square ? [add(s.b, across(s)), add(s.guess, across(s))] : [])
    },
    floor: { z: -1.35, center: [0.5, 0.5], step: 1, reach: 5, range: 3.6 },
    build({ kit }) {
      /* Grid lines sit at whole-number combinations of the columns. */
      kit.plane({ point: s => at(s.a1, s.a2, 0.5, 0.5), normal: s => s.normal, axes: s => [s.a1, s.a2], size: [3, 3], grid: 3, hue: 'iris', opacity: 0.2, edgeTone: 'edge', width: 1.4 });
      ['a1', 'a2'].forEach((k, j) => {
        kit.arrow({ to: s => s[k], hue: 'iris', tone: 'edge', width: 1.15 });
        kit.label(s => beyond(s[k]), `\\mathbf a_${j + 1}`, { hue: 'iris', prefer: 'c', priority: 3, occlude: false });
      });
      kit.points([[0, 0, 0]], { hue: 'ink', size: 0.9 });
      const off = s => norm(s.r) > 0.03;
      const corners = s => [s.guess, add(s.guess, across(s)), add(s.b, across(s)), s.b];
      kit.polygon(corners, { hue: 'rose', tone: 'pure', opacity: 0.2, occlude: false, show: s => s.square && off(s) });
      kit.label(s => add(scale(add(s.guess, s.b), 0.5), scale(across(s), 0.6)), s => `\\text{area}=${tidy(s.sum).replace('\u2212', '-')}`, { hue: 'rose', prefer: 'c', priority: 3, show: s => s.square && s.sum > 0.6, occlude: false });
      kit.segments(s => [[s.guess, s.b]], { hue: 'rose', width: 4.4, show: off, key: true });
      kit.arrow({ to: s => s.guess, hue: 'cobalt', width: 1.25, key: true });
      kit.arrow({ to: s => s.b, hue: 'marigold', width: 1.25 });
      /* The closest point, and the right angle there. */
      const drop = s => s.drop && s.smallest > 0.01;
      kit.segments(s => [[s.best.p, s.b]], { hue: 'ink', width: 2.2, dash: [0.1, 0.07], show: drop });
      kit.points(s => [s.best.p], { hue: 'ink', size: 1.3, show: s => s.drop });
      kit.polyline(s => {
        const e = scale(unit(s.best.e), 0.17);
        const toward = sub(s.guess, s.best.p);
        const d = scale(unit(norm(toward) > 0.05 ? toward : s.a1), 0.17);
        return [add(s.best.p, e), add(s.best.p, add(e, d)), add(s.best.p, d)];
      }, { hue: 'ink', width: 2.2, show: drop });
      kit.label(s => s.b, String.raw`\mathbf b`, { hue: 'marigold', prefer: 'n', gap: 18, priority: 5, occlude: false });
      kit.label(s => s.guess, String.raw`A\mathbf x`, { hue: 'cobalt', prefer: 's', gap: 18, priority: 5, occlude: false });
      kit.handle({ at: s => s.b, plane: 'auto', step: 0.1, hue: 'marigold', label: 'Point b', value: s => list(s.b), to: (p, s, via) => placeTarget(s, p, via) });
      kit.handle({
        at: s => s.guess, plane: s => ({ point: [0, 0, 0], normal: s.normal, axes: [s.a1, s.a2] }), step: 0.1, hue: 'cobalt', label: 'Point Ax in the plane',
        value: s => `x1 ${tidy(s.x1)}, x2 ${tidy(s.x2)}`, to: (p, s, via) => placeGuess(s, p, via)
      });
      return {};
    },
    view: { x: [-2.2, 3.9], y: [-1.8, 2.7] },
    fallback(fig) {
      const spot = (i, j) => s => flat(at(s.a1, s.a2, i, j));
      fig.polygon(s => [[-1, -1], [2, -1], [2, 2], [-1, 2]].map(([i, j]) => spot(i, j)(s)), { hue: 'iris', fill: 0.14, stroke: 'hue', width: 1.6 });
      [0, 1].forEach(k => { fig.segment(spot(k, -1), spot(k, 2), { hue: 'iris', width: 1.1 }); fig.segment(spot(-1, k), spot(2, k), { hue: 'iris', width: 1.1 }); });
      fig.vector([0, 0], s => flat(s.a1), { hue: 'iris', label: String.raw`\mathbf a_1` });
      fig.vector([0, 0], s => flat(s.a2), { hue: 'iris', label: String.raw`\mathbf a_2` });
      /* The page foreshortens the error, so its square stands beside the plane, always at the same scale. */
      const [right, floor] = [3.75, -1.65];
      const width = s => 0.45 * Math.sqrt(s.sum);
      fig.polygon(s => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => [right - i * width(s), floor + j * width(s)]), { hue: 'rose', fill: 0.3, stroke: 'hue', width: 2, show: s => s.square });
      fig.label(s => [right - width(s) / 2, floor + width(s)], s => `\\text{area }${tidy(s.sum)}`, { hue: 'rose', prefer: 'n', priority: 3, show: s => s.square });
      fig.segment(s => flat(s.best.p), s => flat(s.b), { hue: 'ink', width: 2, dash: true, show: s => s.drop });
      fig.point(s => flat(s.best.p), { hue: 'ink', r: 5, show: s => s.drop });
      fig.segment(s => flat(s.guess), s => flat(s.b), { hue: 'rose', width: 3.4 });
      fig.vector([0, 0], s => flat(s.b), { hue: 'marigold', label: String.raw`\mathbf b` });
      fig.vector([0, 0], s => flat(s.guess), { hue: 'cobalt', label: String.raw`A\mathbf x` });
      fig.handle({
        at: s => flat(s.b), step: 0.1, hue: 'marigold', name: 'Point b', valueText: s => list(s.b),
        to: (q, s) => { const now = flat(s.b); return placeTarget(s, add(s.b, flat.lift([q[0] - now[0], q[1] - now[1]])), sourceOf(q, now, 0.1)); }
      });
      fig.handle({
        at: s => flat(s.guess), step: 0.1, hue: 'cobalt', name: 'Point Ax in the plane', valueText: s => `x1 ${tidy(s.x1)}, x2 ${tidy(s.x2)}`,
        to(q, s) {
          const [p, r] = [flat(s.a1), flat(s.a2)];
          const d = p[0] * r[1] - p[1] * r[0];
          if (Math.abs(d) < 1e-6) return {};
          return placeGuess(s, at(s.a1, s.a2, (q[0] * r[1] - q[1] * r[0]) / d, (p[0] * q[1] - p[1] * q[0]) / d), sourceOf(q, flat(s.guess), 0.1));
        }
      });
    }
  };

  /* ================= Turn, stretch, turn ================= */
  const FACTORS = {
    general: [[1.2, 0.4, -0.6], [0, 0.6, 0.2], [0, -1, 0.6]],
    shear: [[1, 0, 1], [0, 1, 0], [0, 0, 1]],
    symmetric: [[1.5, 0.5, 0], [0.5, 1.5, 0], [0, 0, 0.6]],
    flat: [[0.8, 0, -0.8], [0, 0.8, 0.8], [0.4, 0.4, 0]]
  };
  const near = (stage, k) => Math.abs(stage - k) < 0.02;
  const degrees = r => `${Math.round(axisAngle(r).angle / DEG)}\u00b0`;
  const factorNames = (s, k) => (near(s.stage, 0) ? `\\mathbf v_${k}` : near(s.stage, 1) ? `\\mathbf e_${k}` : near(s.stage, 2) ? `\\sigma_${k}\\mathbf e_${k}` : near(s.stage, 3) ? `\\sigma_${k}\\mathbf u_${k}` : '');
  const singular = {
    id: 'lab.svd',
    kind: '3d',
    title: 'Every matrix turns, stretches, and turns',
    tags: ['linear algebra', 'singular value decomposition', 'svd', 'ellipsoid', 'matrix'],
    params: Object.assign({ preset: { default: 'general' }, stage: { default: 0, min: 0, max: 3, step: 0.01 } }, entryParams(FACTORS.general, 2)),
    constrain: presetRule(FACTORS),
    controls: [
      { type: 'segmented', key: 'stage', label: 'Stage', animate: 'glide', options: [{ value: 0, label: 'Sphere' }, { value: 1, label: 'Turn' }, { value: 2, label: 'Stretch' }, { value: 3, label: 'Turn again' }] },
      { type: 'slider', key: 'stage', min: 0, max: 3, step: 0.01, label: 'Move through the stages', format: v => tidy(v), animate: null },
      { type: 'segmented', key: 'preset', label: 'Matrix', options: [{ value: 'general', label: 'General' }, { value: 'shear', label: 'Shear' }, { value: 'symmetric', label: 'Symmetric' }, { value: 'flat', label: 'Rank 2' }] }
    ],
    derive(s) {
      const m = matrixOf(s);
      const f = svdOf(m);
      const now = stageMatrix(f, s.stage);
      return { m, f, now, arrows: f.v.map(w => apply(now, w)) };
    },
    readout: [
      { label: 'Matrix A', value: s => `$${texMatrix(s.m)}$` },
      { label: 'Done so far', value: s => `$${texMatrix(s.now)}$` },
      { label: 'First turn', value: s => degrees(s.f.v) },
      { label: 'Stretch factors', value: s => s.f.s.map(short).join(', ') },
      { label: 'Second turn', value: s => degrees(fromColumns(s.f.u)) }
    ],
    describe: s => `${s.stage < 0.02 ? 'A unit sphere with three perpendicular unit arrows.' : s.stage < 0.98 ? `The sphere is ${Math.round(100 * s.stage)} percent of the way through its first turn of ${degrees(s.f.v)}.` : s.stage < 1.02 ? 'The first turn has brought the three arrows onto the axes.' : s.stage < 1.98 ? `The stretch along the axes is ${Math.round(100 * (s.stage - 1))} percent done.` : s.stage < 2.02 ? `The sphere is now ${s.f.rank === 3 ? 'an ellipsoid' : s.f.rank === 2 ? 'a flat disc' : 'a line'} lined up with the axes.` : s.stage < 2.98 ? `The second turn of ${degrees(fromColumns(s.f.u))} is ${Math.round(100 * (s.stage - 2))} percent done.` : 'All three steps are done, and together they equal the matrix A.'} The stretch factors are ${s.f.s.map(short).join(', ')}.${s.f.s[2] < 0 ? ' The negative factor mirrors space.' : ''} The arrows end at ${s.arrows.map(list).join(', ')}.`,
    goals: {
      align: { prompt: 'Turn the sphere until its three arrows lie on the axes.', check: s => near(s.stage, 1), solution: { stage: 1 } },
      finish: { prompt: 'Carry out all three steps, so that the sphere has gone through the whole matrix.', check: s => near(s.stage, 3), solution: { stage: 3 } },
      disc: { prompt: 'Find a matrix that flattens the sphere to a disc, and flatten it.', check: s => s.f.rank === 2 && s.stage > 1.98, solution: s => (s.f.rank === 2 ? { stage: 2 } : choose(FACTORS, 'flat', { stage: 2 })) },
      undo: { prompt: 'Find a matrix whose second turn undoes the first, and carry out all three steps.', check: s => near(s.stage, 3) && s.f.u.every((w, i) => norm(sub(w, s.f.v[i])) < 0.01), solution: choose(FACTORS, 'symmetric', { stage: 3 }) }
    },
    camera: { position: [4.6, -6.4, 3.4], fov: 26, target: [0, 0, 0], frame: [[2.1, 0, 0], [-2.1, 0, 0], [0, 2.1, 0], [0, -2.1, 0], [0, 0, 1.75], [0, 0, -1.6], [1.5, -1.5, 1], [-1.5, 1.5, -1], [1.5, 1.5, 0], [-1.5, -1.5, 0]] },
    floor: { z: -1.75, step: 1, reach: 5, range: 3.2 },
    build({ kit }) {
      kit.axes({ x: [-2, 2], y: [-2, 2], z: [-1.5, 1.7], width: 1.3 });
      kit.sphere({ hue: 'muted', opacity: 0.07, tone: 'pure', outlineTone: 'mute', shadow: false, show: s => s.stage > 1.01 });
      kit.sphere({ matrix: s => s.now, hue: 'iris', opacity: 0.4, lines: [12, 6], key: true, deps: KEYS.concat('stage') });
      BASIS.forEach((q, i) => {
        kit.arrow({ to: s => s.arrows[i], hue: q.hue, width: 1.35, key: true });
        kit.label(s => s.arrows[i], s => (norm(s.arrows[i]) < 0.02 ? '' : factorNames(s, i + 1)), { hue: q.hue, prefer: ['e', 'nw', 'n'][i], gap: 14, priority: 5 - i, occlude: false });
      });
      return {};
    },
    view: { x: [-3, 3], y: [-2.1, 2.1] },
    fallback(fig, params) {
      followPreset(fig, FACTORS, params.preset);
      const ring = (m, k) => Array.from({ length: 73 }, (_, i) => {
        const a = i * 5 * DEG;
        const p = [[Math.cos(a), Math.sin(a), 0], [Math.cos(a), 0, Math.sin(a)], [0, Math.cos(a), Math.sin(a)]][k];
        return flat(apply(m, p));
      });
      IDENTITY.forEach(e => fig.segment(flat(scale(e, -2)), flat(scale(e, 2)), { hue: 'muted', width: 1.2 }));
      [0, 1, 2].forEach(k => {
        fig.polyline(ring(IDENTITY, k), { hue: 'muted', width: 1.2, show: s => s.stage > 1.01 });
        /* These circles turn with the sphere: they pass through the three arrows. */
        fig.polyline(s => ring(multiply(s.now, fromColumns(s.f.v)), k), { hue: 'iris', width: 2.2 });
      });
      BASIS.forEach((q, i) => fig.vector([0, 0], s => flat(s.arrows[i]), { hue: q.hue, label: { tex: s => factorNames(s, i + 1), prefer: ['e', 'nw', 'n'][i] } }));
    }
  };

  Object.assign(_math, { flat, RANKS, FACTORS, aim, sourceOf, placeInput, placeGuess, placeTarget });
  const definitions = [linearMap, eigenvectors, subspaces, least, singular];
  if (root.MathWidgets && root.MathWidgets.register) definitions.forEach(d => root.MathWidgets.register(d));

  root.LinearLabs = { definitions, _math };
})(typeof window !== 'undefined' ? window : globalThis);
