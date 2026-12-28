/* 3D labs for quantum physics: the Bloch ball, hydrogen densities, a complex wave, angular states, and filling of states.
   See docs/widget-sdk.md section 4. Models are plain functions, exported on _math for the tests. */
(function (root) {
  'use strict';
  const DEG = Math.PI / 180;
  const TAU = Math.PI * 2;

  /* ---------- Vectors ---------- */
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
  /* Turns v by an angle in radians about a unit axis. */
  const turnAbout = (v, axis, angle) => { const [c, s] = [Math.cos(angle), Math.sin(angle)]; return add(add(scale(v, c), scale(cross(axis, v), s)), scale(axis, dot(axis, v) * (1 - c))); };

  /* ---------- Numbers in text ---------- */
  const digits = (x, d = 2) => (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d);
  const tidy = (x, d = 2) => digits(x, d).replace('-', '\u2212');
  const listOf = (v, d = 2) => `(${v.map(x => tidy(x, d)).join(', ')})`;
  const percent = x => `${Math.round(100 * x)}%`;
  function memo(f, size = 24) {
    const cache = new Map();
    return (...args) => {
      const key = args.join('|');
      if (!cache.has(key)) { if (cache.size >= size) cache.clear(); cache.set(key, f(...args)); }
      return cache.get(key);
    };
  }

  /* Parallel projection for the 2D figures. `toward` points at the reader. */
  function projector(turn, lift) {
    const [cy, sy, cl, sl] = [Math.cos(turn * DEG), Math.sin(turn * DEG), Math.cos(lift * DEG), Math.sin(lift * DEG)];
    const right = [cy, -sy, 0];
    const up = [sy * sl, cy * sl, cl];
    const project = p => [dot(p, right), dot(p, up)];
    project.toward = [-sy * cl, -cy * cl, sl];
    project.lift = q => add(scale(right, q[0]), scale(up, q[1]));
    /* The point of a sphere about the origin at page point q, on the same half as v. */
    project.onSphere = (q, r, v) => {
      const d = Math.hypot(q[0], q[1]);
      return d >= r ? scale(unit(project.lift(q)), r) : add(project.lift(q), scale(project.toward, Math.sqrt(r * r - d * d) * (dot(v, project.toward) < 0 ? -1 : 1)));
    };
    return project;
  }
  const flat = projector(-28, 22);

  /* ================= The Bloch ball =================
     A two-level state is the density matrix (1 + b . sigma) / 2. The vector b has length 1 for a pure state and less for a mixed one.
     A gate that turns the state by the angle a about the unit axis n is U = cos(a/2) - i sin(a/2) n . sigma, and it turns b by a about n.
     A measurement along n gives + with probability (1 + b . n) / 2. */
  const PAULI = [[[[0, 0], [1, 0]], [[1, 0], [0, 0]]], [[[0, 0], [0, -1]], [[0, 1], [0, 0]]], [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]]];
  const GATES = {
    x: { axis: [1, 0, 0], angle: 180, label: 'X', words: 'a half turn about x' },
    h: { axis: [Math.SQRT1_2, 0, Math.SQRT1_2], angle: 180, label: 'H', words: 'a half turn about the line between x and z' },
    s: { axis: [0, 0, 1], angle: 90, label: 'S', words: 'a quarter turn about z' }
  };
  const BASES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  const chanceOf = (b, n) => (1 + dot(b, n)) / 2;
  const purityOf = b => (1 + dot(b, b)) / 2;
  const R = 1.6;                         /* radius of the ball on the picture */
  /* The gate's turn acts first, then the precession about z. */
  const partWay = (s, share) => turnAbout([s.ux, s.uy, s.uz], GATES[s.gate].axis, share * s.angle * DEG);
  const facingOf = s => { const d = unit(turnAbout(partWay(s, 1), BASES.z, s.phase * DEG)); return d; };
  const placeState = v => { const [ux, uy, uz] = unit(v); return { ux, uy, uz, angle: 0, phase: 0 }; };
  /* A gate starts from the state on screen and turns it along an arc. */
  const pressGate = name => (handle, s) => {
    handle.setState(Object.assign(placeState(s.dir), { gate: name }), { animate: false, silent: true });
    handle.setState({ angle: GATES[name].angle }, { animate: 'glide' });
  };
  const firstState = unit([0.75, -0.35, 0.62]);
  /* What must stay in the picture: the ball, and room below it and beside it for the labels at the axis ends. The lowest label then keeps off the hint. */
  const ballFrame = [[0, 0, -1.5 * R], [1.26 * R, 0, 0], [-1.26 * R, 0, 0]].concat(...[-1, 0, 1].map(i => [].concat(...[-1, 0, 1].map(j => [-1, 0, 1].filter(k => i || j || k).map(k => scale(unit([i, j, k]), R))))));

  const bloch = {
    id: 'lab.bloch',
    kind: '3d',
    title: 'Every state of a two-level system',
    tags: ['quantum', 'spin', 'qubit', 'measurement', 'density matrix', 'landau-quantum-statistical::quantum-spin', 'landau-quantum-statistical::density-matrices'],
    params: {
      ux: { default: firstState[0], min: -1, max: 1 }, uy: { default: firstState[1], min: -1, max: 1 }, uz: { default: firstState[2], min: -1, max: 1 },
      len: { default: 1, min: 0, max: 1, step: 0.02 },
      gate: { default: 'x', options: Object.keys(GATES) }, angle: { default: 0, min: 0, max: 360 },
      phase: { default: 0, min: 0, max: 360 },
      basis: { default: 'z', options: Object.keys(BASES) }
    },
    controls: [
      { type: 'segmented', key: 'basis', label: 'Measure along', options: ['x', 'y', 'z'].map(value => ({ value, label: `$${value}$` })) },
      { type: 'button', id: 'gate-x', label: 'X gate', action: pressGate('x') },
      { type: 'button', id: 'gate-h', label: 'H gate', action: pressGate('h') },
      { type: 'button', id: 'gate-s', label: 'S gate', action: pressGate('s') },
      { type: 'play', key: 'phase', id: 'precess', label: 'Precess about $z$', duration: 7000, loop: true },
      { type: 'slider', key: 'len', id: 'length', label: 'Length of the arrow', format: v => tidy(v) }
    ],
    derive(s) {
      const dir = facingOf(s);
      const b = scale(dir, s.len);
      const n = BASES[s.basis];
      const plus = chanceOf(b, n);
      return { dir, b, n, plus, minus: 1 - plus, purity: purityOf(b), foot: scale(n, dot(b, n)) };
    },
    readout: [
      { label: 'Chance of $+$', hue: 'marigold', value: s => percent(s.plus) },
      { label: 'Chance of $-$', value: s => percent(s.minus) },
      { label: 'Arrow $(x, y, z)$', hue: 'cobalt', value: s => listOf(s.b) },
      { label: 'Purity', value: s => tidy(s.purity) }
    ],
    describe: s => `A ball that holds every state of a two-level system, such as a spin one half. The state is the arrow ${listOf(s.b)}, with length ${tidy(s.len)}. ${s.len > 0.99 ? 'It ends on the surface, so the state is pure.' : s.len < 0.01 ? 'It has no length: the state is completely mixed.' : 'It ends inside the ball, so the state is mixed.'} A measurement along ${s.basis} gives plus with chance ${percent(s.plus)} and minus with chance ${percent(s.minus)}. The purity is ${tidy(s.purity)}. The ball is a map of states and no picture of the particle in space: opposite points are states that a measurement can always tell apart.`,
    goals: {
      even: { prompt: 'Find a pure state for which a measurement along $z$ is a fair coin.', check: s => s.basis === 'z' && s.len > 0.99 && Math.abs(s.plus - 0.5) < 0.01, solution: s => { const f = norm([s.dir[0], s.dir[1], 0]); return Object.assign({ basis: 'z', len: 1 }, placeState(f > 0.05 ? [s.dir[0], s.dir[1], 0] : [1, 0, 0])); } },
      sure: { prompt: 'Find the state that gives $+$ every time when it is measured along $y$.', check: s => s.basis === 'y' && s.plus > 0.995, solution: Object.assign({ basis: 'y', len: 1 }, placeState([0, 1, 0])) },
      still: { prompt: 'Find a pure state that precession about $z$ leaves alone.', check: s => s.len > 0.99 && Math.abs(s.dir[2]) > 0.998, solution: s => Object.assign({ len: 1 }, placeState([0, 0, s.dir[2] < 0 ? -1 : 1])) },
      mixed: { prompt: 'Make every measurement a fair coin, along any direction.', check: s => s.len < 0.021, solution: { len: 0 } }
    },
    camera: { position: [4.2, -6.5, 2.9], fov: 26, target: [0, 0, 0], frame: ballFrame },
    floor: { z: -1.95, step: 1, reach: 4.6, range: 3.2 },
    build({ kit }) {
      const w = (v, k = 1) => scale(v, R * k);
      kit.sphere({ radius: R, hue: 'iris', opacity: 0.16, shadow: true });
      const ring = (a, b) => range(96, i => add(w(a, Math.cos(TAU * i / 96)), w(b, Math.sin(TAU * i / 96))));
      kit.polyline(ring(BASES.x, BASES.y), { closed: true, hue: 'iris', tone: 'mute', width: 1.6 });
      kit.polyline(ring(BASES.x, BASES.z), { closed: true, hue: 'iris', tone: 'mute', width: 1.2 });
      ['x', 'y', 'z'].forEach(k => {
        const n = BASES[k];
        const on = s => s.basis === k;
        kit.segments([[w(n, -1), w(n)]], { hue: 'muted', width: 1.5 });
        /* The measured axis is a bar of length 2. The share up to the foot of the arrow is the chance of plus. */
        kit.segments(s => [[w(n, -1), w(s.foot)]], { hue: 'marigold', width: 7, show: s => on(s) && s.plus > 0.004 });
        kit.segments(s => [[w(s.foot), w(n)]], { hue: 'muted', tone: 'mute', width: 7, show: s => on(s) && s.plus < 0.996 });
        [1, -1].forEach(sign => kit.label(w(n, sign > 0 ? 1.08 : k === 'x' ? -1.32 : -1.08), `|{${sign > 0 ? '+' : '-'}${k}}\\rangle`, { hue: s => (on(s) ? 'ink' : 'muted'), prefer: { x: sign > 0 ? 'e' : 'w', y: sign > 0 ? 'n' : 'se', z: sign > 0 ? 'n' : 's' }[k], gap: { x: 13, y: sign > 0 ? 16 : 12, z: 8 }[k], priority: s => (on(s) ? 4 : 1), show: s => on(s) || (sign > 0 && k !== 'y') || (sign > 0 && k === 'y'), occlude: false }));
      });
      /* The way of the last gate, and the circle of precession. */
      kit.polyline(s => { const n = Math.max(2, Math.ceil(s.angle / 4)); return range(n + 1, i => scale(partWay(s, i / n), R * s.len)); }, { hue: 'persimmon', width: 3, show: s => s.angle > 1 && s.len > 0.03 });
      kit.polyline(s => { const n = Math.max(2, Math.ceil(s.phase / 4)); return range(n + 1, i => scale(turnAbout(partWay(s, 1), BASES.z, s.phase * DEG * i / n), R * s.len)); }, { hue: 'teal', width: 3, show: s => s.phase > 1 && s.len > 0.03 });
      kit.segments(s => [[w(s.b), w(s.foot)]], { hue: 'ink', width: 2, dash: [0.09, 0.07], show: s => norm(sub(s.b, s.foot)) > 0.03 });
      kit.arrow({ to: s => w(s.b), hue: 'cobalt', width: 1.35, key: true });
      kit.points([[0, 0, 0]], { hue: 'cobalt', size: 1.1 });
      kit.handle({
        sphere: s => ({ center: [0, 0, 0], radius: R * Math.max(0.15, s.len) }), at: s => w(s.dir, Math.max(0.15, s.len)), hue: 'cobalt', label: 'State', value: s => listOf(s.b),
        to: p => placeState(p)
      });
      return {};
    },
    view: { x: [-2.5, 2.5], y: [-2, 2] },
    fallback(fig) {
      const w = (v, k = 1) => flat(scale(v, R * k));
      const ring = (a, b) => range(73, i => add(scale(a, Math.cos(TAU * i / 72)), scale(b, Math.sin(TAU * i / 72))));
      fig.circle([0, 0], R, { hue: 'iris', fill: true });
      fig.polyline(ring(BASES.x, BASES.y).map(p => w(p)), { hue: 'iris', width: 1.3 });
      ['x', 'y', 'z'].forEach(k => {
        const n = BASES[k];
        const on = s => s.basis === k;
        fig.segment(w(n, -1), w(n), { hue: 'muted', width: 1.3 });
        fig.segment(w(n, -1), s => w(s.foot), { hue: 'marigold', width: 6, show: s => on(s) && s.plus > 0.004 });
        fig.label(w(n, 1.06), `|{+${k}}\\rangle`, { hue: 'muted', prefer: { x: 'e', y: 'ne', z: 'n' }[k] });
      });
      fig.polyline(s => { const n = Math.max(2, Math.ceil(s.angle / 4)); return range(n + 1, i => w(partWay(s, i / n), s.len)); }, { hue: 'persimmon', width: 2.6, show: s => s.angle > 1 });
      fig.segment(s => w(s.b), s => w(s.foot), { hue: 'ink', width: 1.6, dash: true });
      fig.vector([0, 0], s => w(s.b), { hue: 'cobalt' });
      fig.handle({
        at: s => w(s.dir, Math.max(0.15, s.len)), step: 0.08, hue: 'cobalt', name: 'State', valueText: s => listOf(s.b),
        to: (q, s) => placeState(flat.onSphere(q, R * Math.max(0.15, s.len), s.dir))
      });
    }
  };

  /* Many small balls in one instanced mesh. `list(state)` returns points [x, y, z] or [x, y, z, radius].
     The matrices are written again only when one of the keys in `deps` changes. */
  function cloudOf(THREE, kit, list, o) {
    const geometry = new THREE.IcosahedronGeometry(1, o.detail || 1);
    const body = kit.clay({ hue: o.hue, tone: o.tone || 'bright' });
    const mesh = new THREE.InstancedMesh(geometry, body.material, o.capacity);
    mesh.frustumCulled = false;
    mesh.raycast = () => {};
    mesh.layers.enable(1);                         /* layer 1 casts the contact shadow */
    const matrix = new THREE.Matrix4();
    let seen = null;
    return kit.custom(mesh, {
      show: o.show, resources: [geometry, mesh],
      update(state, time) {
        body.refresh(state, time);
        const key = o.deps.map(k => state[k]).join('|');
        if (key === seen) return;
        seen = key;
        const all = list(state);
        mesh.count = Math.min(o.capacity, all.length);
        for (let i = 0; i < mesh.count; i++) { const [x, y, z, r = o.radius] = all[i]; mesh.setMatrixAt(i, matrix.makeScale(r, r, r).setPosition(x, y, z)); }
        mesh.instanceMatrix.needsUpdate = true;
      },
      recolor: () => body.recolor()
    });
  }
  /* A small repeatable generator, so the same state always gives the same cloud. */
  function random(seed) {
    let a = seed;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const factorial = n => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };

  /* ================= Spherical harmonics =================
     Y(theta, phi) = theta part * exp(i m phi), with the Condon-Shortley sign. The integral of |Y|^2 over all directions is 1. */
  function thetaPart(l, m, x) {
    const k = Math.abs(m);
    let now = 1;
    const s = Math.sqrt(Math.max(0, 1 - x * x));
    for (let i = 1; i <= k; i++) now *= -(2 * i - 1) * s;
    let before = 0;
    for (let i = k + 1; i <= l; i++) { const next = ((2 * i - 1) * x * now - (i + k - 1) * before) / (i - k); before = now; now = next; }
    return (m < 0 && k % 2 ? -1 : 1) * now * Math.sqrt((2 * l + 1) / (4 * Math.PI) * factorial(l - k) / factorial(l + k));
  }
  /* Roots of a function on an interval, found from sign changes on a fine grid. */
  function rootsOf(f, a, b, n = 2000) {
    const out = [];
    let [x0, y0] = [a, f(a)];
    for (let i = 1; i <= n; i++) {
      const x1 = mix(a, b, i / n);
      const y1 = f(x1);
      if (y0 * y1 < 0) {
        let [lo, hi, ylo] = [x0, x1, y0];
        for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; const y = f(mid); if (y * ylo > 0) { lo = mid; ylo = y; } else hi = mid; }
        out.push((lo + hi) / 2);
      } else if (y1 === 0 && i < n) out.push(x1);
      [x0, y0] = [x1, y1 === 0 ? -y0 : y1];
    }
    return out;
  }
  /* cos(theta) on the cones where the theta part is zero, away from the axis. */
  const coneNodes = memo((l, m) => rootsOf(x => thetaPart(l, m, x), -0.99999, 0.99999, 1999));

  /* ================= Hydrogen =================
     Lengths in Bohr radii. R(r) is the bound radial function with the integral of R^2 r^2 equal to 1. The energy is -13.6 eV / n^2.
     The cloud holds places drawn at random from the density |psi|^2. */
  function radial(n, l, r) {
    const rho = 2 * r / n;
    const a = 2 * l + 1;
    const k = n - l - 1;
    let [before, now] = [0, 1];
    for (let i = 0; i < k; i++) { const next = ((2 * i + 1 + a - rho) * now - (i + a) * before) / (i + 1); before = now; now = next; }
    return Math.sqrt((2 / n) ** 3 * factorial(k) / (2 * n * factorial(n + l))) * Math.pow(rho, l) * Math.exp(-rho / 2) * now;
  }
  const farOf = n => 3 * n * n + 12 * n;
  const sphereNodes = memo((n, l) => rootsOf(r => radial(n, l, r), 1e-6, farOf(n), 4000));
  /* Running total of a density on a grid, and its inverse. */
  function samplerOf(density, a, b, count) {
    const total = [0];
    for (let i = 0; i < count; i++) total.push(total[i] + density(mix(a, b, (i + 0.5) / count)));
    return u => {
      const goal = u * total[count];
      let [lo, hi] = [0, count];
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (total[mid] <= goal) lo = mid; else hi = mid; }
      return mix(a, b, (lo + (goal - total[lo]) / Math.max(1e-300, total[hi] - total[lo])) / count);
    };
  }
  const CLOUD = 3400;
  const orbitalCloud = memo((n, l, m) => {
    const next = random(7 + 100 * n + 10 * l + m);
    const far = samplerOf(r => (radial(n, l, r) * r) ** 2, 0, farOf(n), 3000);
    const lean = samplerOf(x => thetaPart(l, m, x) ** 2, -1, 1, 1500);
    const points = range(CLOUD, i => {
      /* Even steps in the running total keep small clumps out of the picture. */
      const r = far((i + next()) / CLOUD);
      const x = lean(next());
      const phi = TAU * next();
      const rho = r * Math.sqrt(1 - x * x);
      return { p: [rho * Math.cos(phi), rho * Math.sin(phi), r * x], plus: radial(n, l, r) * thetaPart(l, m, x) >= 0 };
    });
    return { points, reach: far(0.97) };
  }, 40);
  const BALL = 1.75;                     /* the cloud fills a ball of this radius on the picture */
  const barLength = reach => [1, 2, 5, 10, 20, 50].reduce((best, x) => (x <= 0.8 * reach ? x : best), 1);
  const nameOf = (n, l) => `${n}${'spdfg'[l]}`;
  const allowed = (n, l, m) => { const N = clamp(Math.round(n), 1, 5); const L = clamp(Math.round(l), 0, N - 1); return { N, L, M: clamp(Math.round(m), -L, L) }; };
  const signed = m => tidy(m, 0);

  const orbitals = {
    id: 'lab.orbitals',
    kind: '3d',
    title: 'Where an electron may be found',
    tags: ['quantum', 'hydrogen', 'orbitals', 'probability density', 'nodes', 'landau-quantum-methods::central-potential-hydrogen'],
    params: {
      n: { default: 2, min: 1, max: 5, step: 1, discrete: true }, l: { default: 1, min: 0, max: 4, step: 1, discrete: true }, m: { default: 0, min: -4, max: 4, step: 1, discrete: true },
      cut: { default: false }, nodes: { default: false }
    },
    controls: [
      { type: 'stepper', key: 'n', label: 'Size and energy $n$' },
      { type: 'stepper', key: 'l', label: 'Angular momentum $l$' },
      { type: 'stepper', key: 'm', label: 'Part along $z$, $m$', format: signed },
      { type: 'toggle', key: 'cut', label: 'Cut the cloud open' },
      { type: 'toggle', key: 'nodes', label: 'Show where it is never found' }
    ],
    /* The limits l < n and |m| <= l always hold. */
    constrain(next) { const { N, L, M } = allowed(next.n, next.l, next.m); return Object.assign({}, next, { n: N, l: L, m: M }); },
    derive(s) {
      const q = allowed(s.n, s.l, s.m);
      const cloud = orbitalCloud(q.N, q.L, q.M);
      const spheres = sphereNodes(q.N, q.L);
      const cones = coneNodes(q.L, q.M);
      return Object.assign(q, { cloud, scale: BALL / cloud.reach, spheres, cones, energy: -13.6 / (q.N * q.N), mean: (3 * q.N * q.N - q.L * (q.L + 1)) / 2, bar: barLength(cloud.reach) });
    },
    readout: [
      { label: 'State', value: s => `${nameOf(s.N, s.L)}, m = ${signed(s.M)}` },
      { label: 'Energy', value: s => `${tidy(s.energy)} eV` },
      { label: 'Mean distance', value: s => `${tidy(s.mean, 1)} a\u2080` },
      { label: 'Nodal spheres', hue: 'marigold', value: s => String(s.spheres.length) },
      { label: 'Nodal cones', hue: 'teal', value: s => String(s.cones.length) }
    ],
    describe: s => `A cloud of ${CLOUD} dots for the electron of hydrogen in the state n ${s.N}, l ${s.L}, m ${signed(s.M)}. Each dot is one place where a measurement might find the electron. Dense parts are likely places. The cloud is a density and no path of the electron. The two colors mark the two signs of the wave in distance and polar angle. The energy is ${tidy(s.energy)} electron volts, and the mean distance is ${tidy(s.mean, 1)} Bohr radii. The electron is never found on ${s.spheres.length} ${s.spheres.length === 1 ? 'sphere' : 'spheres'} and ${s.cones.length} ${s.cones.length === 1 ? 'cone' : 'cones'} about the z axis${s.cones.some(x => Math.abs(x) < 1e-6) ? ', where a flat plane counts as a cone' : ''}. The picture is scaled to fit, so the bar shows ${s.bar} Bohr radii.`,
    goals: {
      sphere: { prompt: 'Find a state with one nodal sphere and no nodal cone.', check: s => s.spheres.length === 1 && s.cones.length === 0, solution: { n: 2, l: 0, m: 0 } },
      cones: { prompt: 'Find a state with two nodal cones and no nodal sphere.', check: s => s.spheres.length === 0 && s.cones.length === 2, solution: { n: 3, l: 2, m: 0 } },
      ring: { prompt: 'For $n=4$, find a state without any nodal sphere or cone.', check: s => s.N === 4 && s.spheres.length === 0 && s.cones.length === 0, solution: { n: 4, l: 3, m: 3 } },
      weak: { prompt: 'Find a state that needs less than 1 eV to set the electron free.', check: s => s.energy > -1, solution: s => ({ n: 4, l: s.l, m: s.m }) }
    },
    camera: { position: [2.6, -7, 2.9], fov: 26, target: [0, 0, 0], fit: 2.2 },
    floor: { z: -1.95, step: 1, reach: 4.6, range: 3.6 },
    build({ THREE, kit }) {
      const deps = ['N', 'L', 'M', 'cut'];
      /* Cutting open turns the front half of the dots to the back, so the cut face shows the density inside. */
      const put = (s, plus) => s.cloud.points.filter(q => q.plus === plus).map(({ p }) => { const y = s.cut ? Math.abs(p[1]) : p[1]; return [p[0] * s.scale, y * s.scale, p[2] * s.scale]; });
      cloudOf(THREE, kit, s => put(s, true), { hue: 'persimmon', radius: 0.021, deps, capacity: CLOUD });
      cloudOf(THREE, kit, s => put(s, false), { hue: 'cobalt', radius: 0.021, deps, capacity: CLOUD });
      kit.segments([[[0, 0, -1.9], [0, 0, 2]]], { hue: 'muted', width: 1.5 });
      kit.label([0, 0, 2], 'z', { hue: 'muted', prefer: 'w', gap: 9, priority: 1, occlude: false });
      kit.points([[0, 0, 0]], { hue: 'ink', size: 0.7 });
      /* Nodal surfaces. A cut cloud gets half surfaces and their curves on the cut face. */
      const inside = s => s.spheres.filter(r => r * s.scale < 1.15 * BALL);
      const arc = s => (s.cut ? Math.PI : TAU);
      range(4, i => {
        const on = s => s.nodes && i < inside(s).length;
        const r = s => (inside(s)[i] || 0) * s.scale;
        kit.parametric((a, b, s) => { const t = a * arc(s); return [r(s) * Math.sin(b) * Math.cos(t), r(s) * Math.sin(b) * Math.sin(t), r(s) * Math.cos(b)]; }, { u: [0, 1], v: [0, Math.PI], segments: [48, 24], hue: 'marigold', opacity: 0.22, shadow: false, occlude: false, show: on, deps });
        kit.polyline(s => range(73, k => [r(s) * Math.sin(TAU * k / 72), 0, r(s) * Math.cos(TAU * k / 72)]), { hue: 'marigold', width: 3, show: on, deps });
        const open = s => s.nodes && i < s.cones.length;
        const lean = s => s.cones[i] || 0;
        kit.parametric((a, b, s) => { const t = a * arc(s); const x = lean(s); const w = BALL * 1.08 * b; return [w * Math.sqrt(1 - x * x) * Math.cos(t), w * Math.sqrt(1 - x * x) * Math.sin(t), w * x]; }, { u: [0, 1], v: [0, 1], segments: [60, 4], hue: 'teal', opacity: 0.22, shadow: false, occlude: false, show: open, deps });
        kit.segments(s => { const x = lean(s); const w = BALL * 1.08; const y = Math.sqrt(1 - x * x); return [[[-w * y, 0, w * x], [0, 0, 0]], [[0, 0, 0], [w * y, 0, w * x]]]; }, { hue: 'teal', width: 3, show: open, deps });
      });
      /* The scale bar on the floor. */
      const ends = s => [-1, 1].map(k => [-1.2 + k * s.bar * s.scale / 2, -0.9, -1.93]);
      kit.segments(s => { const [a, b] = ends(s); return [[a, b]].concat([a, b].map(p => [add(p, [0, 0, -0.01]), add(p, [0, 0, 0.12])])); }, { hue: 'ink', width: 2.4 });
      kit.label([-1.2, -0.9, -1.93], s => `${s.bar}\\,a_0`, { hue: 'ink', prefer: 'n', gap: 9, priority: 4, occlude: false });
      return {};
    },
    view: { x: [-2.5, 2.5], y: [-2.2, 2.2] },
    fallback(fig) {
      /* The figure enforces the limits here, because it does not call constrain. */
      fig.on('change', s => { if (s.n !== s.N || s.l !== s.L || s.m !== s.M) fig.set({ n: s.N, l: s.L, m: s.M }); });
      /* A cut open cloud shows the plane through the z axis: the distance from the axis across, z up. */
      const place = s => ({ p }, i) => (s.cut ? [(i % 2 ? 1 : -1) * Math.hypot(p[0], p[1]) * s.scale, p[2] * s.scale] : flat(scale(p, s.scale)));
      fig.dots(s => s.cloud.points.filter((_, i) => i % 3 === 0).map((q, i) => { const [x, y] = place(s)(q, i); return [x, y, 1.6, q.plus ? 'persimmon' : 'cobalt']; }), { r: 1.6 });
      fig.segment([0, -2.05], [0, 2.1], { hue: 'muted', width: 1.4 });
      fig.label([0, 2.1], 'z', { hue: 'muted', prefer: 'w' });
      range(4, i => {
        fig.circle([0, 0], s => Math.max(0.001, (s.spheres[i] || 0) * s.scale), { hue: 'marigold', width: 2.6, show: s => s.nodes && i < s.spheres.length });
        [1, -1].forEach(k => fig.segment([0, 0], s => { const x = s.cones[i] || 0; return [k * 2.05 * Math.sqrt(1 - x * x), 2.05 * x]; }, { hue: 'teal', width: 2.6, show: s => s.nodes && i < s.cones.length }));
      });
      fig.segment(s => [-2.3, -2.05], s => [-2.3 + s.bar * s.scale, -2.05], { hue: 'ink', width: 3 });
      fig.label(s => [-2.3 + s.bar * s.scale / 2, -2.05], s => `${s.bar}\\,a_0`, { hue: 'ink', prefer: 'n' });
    }
  };

  /* ================= A wave as a turning arrow =================
     Units with hbar = m = 1. The plane wave is exp(i (k x - k^2 t / 2)). The packet starts as a Gaussian with spread sigma in position,
     and its free motion is exact: the center moves with speed k, and the spread grows as sigma sqrt(1 + (t / 2 sigma^2)^2).
     Both are scaled so that the largest size at t = 0 is 1. */
  function wave(kind, k, sigma, x, t) {
    if (kind === 'wave') { const a = k * x - k * k * t / 2; return [Math.cos(a), Math.sin(a)]; }
    const b = t / (2 * sigma * sigma);
    const w = 1 + b * b;
    const d = x - k * t;
    const q = d * d / (4 * sigma * sigma * w);
    const size = Math.pow(w, -0.25) * Math.exp(-q);
    const a = k * x - k * k * t / 2 + q * b - Math.atan(b) / 2;
    return [size * Math.cos(a), size * Math.sin(a)];
  }
  const spreadAt = (sigma, t) => sigma * Math.sqrt(1 + (t / (2 * sigma * sigma)) ** 2);
  const WAVE_TIME = 2;
  const HALF = 6.4;                      /* the drawn half length of the line */
  const WIDE = 2.35 / HALF;
  const ARM = 0.82;
  const WALL = 1.3;
  const FLOOR = -1.3;
  /* A packet starts to one side, so that it crosses the picture. */
  const shifted = (s, x) => wave(s.kind, s.k, s.sigma, x + (s.kind === 'packet' ? s.k * WAVE_TIME / 2 : 0), s.t);
  const helixPoint = (s, x) => { const [re, im] = shifted(s, x); return [x * WIDE, -ARM * im, ARM * re]; };
  const [isWave, isPacket] = ['wave', 'packet'].map(kind => s => s.kind === kind);

  const helix = {
    id: 'lab.wavefunction-helix',
    kind: '3d',
    title: 'Momentum as a twist',
    tags: ['quantum', 'wave function', 'complex numbers', 'momentum', 'wave packet', 'uncertainty', 'landau-quantum-statistical::quantum-states-amplitudes', 'landau-quantum-statistical::quantum-dynamics', 'landau-quantum-statistical::quantum-observables-uncertainty', 'landau-math::complex-phase'],
    params: {
      kind: { default: 'wave', options: ['wave', 'packet'] },
      k: { default: 1.5, min: -4, max: 4, step: 0.1 },
      sigma: { default: 0.9, min: 0.4, max: 2, step: 0.05 },
      t: { default: 0, min: 0, max: WAVE_TIME, step: 0.01 }
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Wave', options: [{ value: 'wave', label: 'Endless wave' }, { value: 'packet', label: 'Packet' }] },
      { type: 'slider', key: 'k', id: 'momentum', label: 'Momentum $p=\\hbar k$', format: v => tidy(v, 1), animate: null },
      { type: 'slider', key: 'sigma', id: 'spread', label: 'Spread $\\Delta x$ at the start', format: v => tidy(v), show: isPacket, animate: null },
      { type: 'play', key: 't', id: 'run', label: 'Run', duration: 6000 },
      { type: 'slider', key: 't', id: 'time', label: 'Time', format: v => tidy(v), animate: null }
    ],
    derive(s) {
      return { wavelength: Math.abs(s.k) < 1e-9 ? null : TAU / Math.abs(s.k), energy: s.k * s.k / 2, dx: spreadAt(s.sigma, s.t), dp: 1 / (2 * s.sigma), mid: s.kind === 'packet' ? s.k * (s.t - WAVE_TIME / 2) : 0 };
    },
    readout: [
      { label: 'Wavelength', value: s => (s.wavelength === null ? 'none' : tidy(s.wavelength)) },
      { label: 'Energy $p^2/2m$', value: s => tidy(s.energy), show: isWave },
      { label: '$\\Delta x$', hue: 'iris', value: s => tidy(s.dx), show: isPacket },
      { label: '$\\Delta p$', hue: 'marigold', value: s => tidy(s.dp), show: isPacket },
      { label: '$\\Delta x\\,\\Delta p$', value: s => tidy(s.dx * s.dp), show: isPacket }
    ],
    describe: s => `A wave function along the x axis. At each x the complex value is an arrow across the axis: its real part points up, and its imaginary part points toward the front. The tips of the arrows form a curve that ${Math.abs(s.k) < 0.05 ? 'does not twist, so the momentum is zero' : `twists ${s.k > 0 ? 'one way for a momentum of' : 'the other way for a momentum of'} ${tidy(s.k, 1)}, with wavelength ${tidy(s.wavelength)}`}. The curves on the wall and on the floor are the real and the imaginary part. ${isPacket(s) ? `The packet has a spread in position of ${tidy(s.dx)} and a spread in momentum of ${tidy(s.dp)}. The product is ${tidy(s.dx * s.dp)}, and it is never below one half.` : 'The arrows all have the same length, so the particle is equally likely to be anywhere.'} The curve is no path in space: the two directions across the axis are the complex plane. Units have hbar and mass equal to 1.`,
    goals: {
      still: { prompt: 'Find the momentum that removes the twist.', check: s => Math.abs(s.k) < 0.05, solution: { k: 0 } },
      left: { prompt: 'Give the wave a momentum to the left.', check: s => s.k < -0.45, solution: { k: -1.5 } },
      half: { prompt: 'Make the wavelength half as long as at the start.', check: s => Math.abs(Math.abs(s.k) - 3) < 0.05, solution: { k: 3 } },
      sharp: { prompt: 'Build a packet with a momentum spread below 0.3.', check: s => isPacket(s) && s.dp < 0.3, solution: { kind: 'packet', sigma: 1.8 } }
    },
    camera: { position: [3, -6.4, 3], narrow: [1.9, -6.8, 3], fov: 26, target: [0, 0, 0], frame: [[-2.4, WALL, 1.4], [2.4, WALL, 1.4], [2.6, 0, 0], [-2.35, -ARM, FLOOR], [2.35, -ARM, FLOOR], [2.35, WALL, FLOOR]] },
    floor: { z: FLOOR - 0.02, step: 0.65, reach: 4.8, range: 2.4 },
    build({ kit }) {
      const shape = ['kind', 'k', 'sigma', 't'];
      const along = (n, f) => range(n + 1, i => f(mix(-HALF, HALF, i / n)));
      kit.polygon([[-2.35, WALL, FLOOR], [2.35, WALL, FLOOR], [2.35, WALL, 1.15], [-2.35, WALL, 1.15]], { hue: 'muted', tone: 'soft', opacity: 0.55, occlude: false });
      kit.segments([[[-2.35, WALL - 0.01, 0], [2.35, WALL - 0.01, 0]]], { hue: 'muted', width: 1.2 });
      kit.arrow({ from: [-2.45, 0, 0], to: [2.6, 0, 0], hue: 'ink', width: 0.6 });
      kit.label([2.6, 0, 0], 'x', { hue: 'ink', prefer: 'e', gap: 8, priority: 3, occlude: false });
      kit.segments(s => along(48, x => [[x * WIDE, 0, 0], helixPoint(s, x)]), { hue: 'iris', tone: 'edge', width: 1.3, deps: shape });
      kit.tube(s => along(260, x => helixPoint(s, x)), { hue: 'iris', radius: 0.035, deps: shape });
      kit.polyline(s => along(260, x => { const p = helixPoint(s, x); return [p[0], WALL - 0.015, p[2]]; }), { hue: 'cobalt', width: 3, deps: shape });
      kit.polyline(s => along(260, x => { const p = helixPoint(s, x); return [p[0], p[1], FLOOR]; }), { hue: 'persimmon', width: 3, deps: shape });
      kit.label([-2.35, WALL, 0.75], String.raw`\operatorname{Re}\psi`, { hue: 'cobalt', prefer: 'n', gap: 12, priority: 4, occlude: false });
      kit.label([-2.35, -0.85, FLOOR], String.raw`\operatorname{Im}\psi`, { hue: 'persimmon', prefer: 's', gap: 9, priority: 4, occlude: false });
      const above = s => [clamp(s.mid * WIDE, -1.9, 1.9), 0, 1.15];
      kit.arrow({ from: above, to: s => add(above(s), [0.3 * s.k, 0, 0]), hue: 'marigold', width: 1.2, key: true, show: s => Math.abs(s.k) > 0.04 });
      kit.label(s => add(above(s), [0.15 * s.k, 0, 0]), 'p', { hue: 'marigold', prefer: 'n', gap: 12, priority: 4, show: s => Math.abs(s.k) > 0.04, occlude: false });
      return {};
    },
    view: { x: [-6.8, 6.8], y: [-4.6, 4.6] },
    fallback(fig) {
      /* The two parts as two graphs, one above the other. */
      const curve = (part, base) => s => range(241, i => { const x = mix(-HALF, HALF, i / 240); return [x, base + 1.6 * shifted(s, x)[part]]; });
      [[0, 2.1, 'cobalt', 'Re'], [1, -2.1, 'persimmon', 'Im']].forEach(([part, base, hue, name]) => {
        fig.segment([-HALF, base], [HALF, base], { hue: 'muted', width: 1.4 });
        fig.polyline(curve(part, base), { hue, width: 3 });
        fig.label([-HALF, base + 1.6], `\\operatorname{${name}}\\psi`, { hue, prefer: 'e' });
      });
      fig.vector(s => [s.mid, 0], s => [s.mid + 0.8 * s.k, 0], { hue: 'marigold', label: 'p', show: s => Math.abs(s.k) > 0.04 });
    }
  };

  /* ================= Angular states ================= */
  const LONG = 1.9;                      /* size of the largest lobe, and of L, on the picture */
  const peakOf = memo((l, m) => Math.max(...range(721, i => Math.abs(thetaPart(l, m, Math.cos(Math.PI * i / 720))))));
  const lengthOf = l => Math.sqrt(l * (l + 1));
  const [isShape, isVector] = ['shape', 'vector'].map(view => s => s.view === view);
  /* The real part of Y at the moment `phase`, as a distance from the center. A state with m > 0 turns counterclockwise. */
  const lobe = (s, theta, phi) => LONG * thetaPart(s.L, s.M, Math.cos(theta)) * Math.cos(s.M * phi - s.phase * DEG * Math.abs(s.M)) / s.peak;
  const towards = (theta, phi, r) => [r * Math.sin(theta) * Math.cos(phi), r * Math.sin(theta) * Math.sin(phi), r * Math.cos(theta)];
  const arrowOf = s => { const size = lengthOf(s.L); return s.L ? towards(Math.acos(clamp(s.M / size, -1, 1)), (s.phase + 15) * DEG, LONG) : [0, 0, 0]; };
  const heightOf = (s, m) => (s.L ? LONG * m / lengthOf(s.L) : 0);

  const harmonics = {
    id: 'lab.angular-harmonics',
    kind: '3d',
    title: 'States of angular momentum',
    tags: ['quantum', 'angular momentum', 'spherical harmonics', 'vector model', 'landau-math-methods::legendre-boundary-modes', 'landau-advanced-quantum::angular-momentum-coupling'],
    params: {
      view: { default: 'shape', options: ['shape', 'vector'] },
      l: { default: 1, min: 0, max: 4, step: 1, discrete: true }, m: { default: 1, min: -4, max: 4, step: 1, discrete: true },
      phase: { default: 0, min: 0, max: 360 }
    },
    controls: [
      { type: 'segmented', key: 'view', label: 'Picture', options: [{ value: 'shape', label: 'Wave' }, { value: 'vector', label: 'Vector sketch' }] },
      { type: 'stepper', key: 'l', label: 'Angular momentum $l$' },
      { type: 'stepper', key: 'm', label: 'Part along $z$, $m$', format: signed },
      { type: 'play', key: 'phase', id: 'time', label: 'Let time run', duration: 6000, loop: true, show: s => s.L > 0 && (isVector(s) || s.M !== 0) }
    ],
    constrain(next) { const { L, M } = allowed(5, next.l, next.m); return Object.assign({}, next, { l: L, m: M }); },
    derive(s) {
      const { L, M } = allowed(5, s.l, s.m);
      const size = lengthOf(L);
      return { L, M, size, peak: peakOf(L, M), cones: coneNodes(L, M).length, lean: L ? Math.acos(M / size) / DEG : null };
    },
    readout: [
      { label: 'Size of $\\mathbf L$', hue: 'cobalt', value: s => `${tidy(s.size)} \u0127` },
      { label: 'Part along $z$', hue: 'marigold', value: s => `${signed(s.M)} \u0127` },
      { label: 'Angle to $z$', value: s => (s.lean === null ? 'none' : `${tidy(s.lean, 0)}\u00b0`), show: isVector },
      { label: 'Nodal cones', hue: 'teal', value: s => String(s.cones), show: isShape },
      { label: 'Values of $m$', value: s => String(2 * s.L + 1) }
    ],
    describe: s => (isShape(s)
      ? `The spherical harmonic with l ${s.L} and m ${signed(s.M)}. In each direction, the distance from the center is the size of the wave at one moment, and the two colors are its two signs. The distance is no place where a particle sits. ${s.M ? `The clear hull is the size of the wave over all times. The pattern turns ${s.M > 0 ? 'counterclockwise' : 'clockwise'} about z.` : 'The pattern looks the same from every side of the z axis.'} The wave is zero on ${s.cones} ${s.cones === 1 ? 'cone' : 'cones'} about the axis.`
      : `The vector sketch for l ${s.L} and m ${signed(s.M)}. The arrow L has length ${tidy(s.size)} hbar, and its part along z is ${signed(s.M)} hbar.${s.lean === null ? '' : ` The angle to the z axis is ${tidy(s.lean, 0)} degrees.`} The rings show all ${2 * s.L + 1} allowed values of m. This is only a sketch: in this state the parts of L along x and y have no definite values, so L has no direction on the cone.`),
    goals: {
      level: { prompt: 'With $l$ at least 1, find a state with no angular momentum along $z$.', check: s => s.L >= 1 && s.M === 0, solution: s => ({ l: Math.max(1, s.l), m: 0 }) },
      steep: { prompt: 'Go to $l=3$ and bring $\\mathbf L$ as close to the z axis as it can get.', check: s => s.L === 3 && Math.abs(s.M) === 3, solution: { l: 3, m: 3 } },
      five: { prompt: 'Find the $l$ that allows exactly five values of $m$.', check: s => s.L === 2, solution: s => ({ l: 2, m: s.m }) },
      cones: { prompt: 'Find a wave that is zero on three cones about the z axis.', check: s => s.cones === 3, solution: { view: 'shape', l: 3, m: 0 } }
    },
    camera: { position: [3.8, -6.4, 3], fov: 26, target: [0, 0, 0], fit: 2.3 },
    floor: { z: -2.1, step: 1, reach: 4.6, range: 3.4 },
    build({ kit }) {
      const deps = ['L', 'M', 'phase', 'view'];
      const flatEdge = { u: [0, TAU], v: [0, Math.PI], segments: [96, 64], wrapU: true };
      [[1, 'persimmon'], [-1, 'cobalt']].forEach(([sign, hue]) => kit.parametric((phi, theta, s) => towards(theta, phi, Math.max(0, sign * lobe(s, theta, phi))), Object.assign({ hue, show: isShape, deps, outline: false }, flatEdge)));
      kit.parametric((phi, theta, s) => towards(theta, phi, LONG * Math.abs(thetaPart(s.L, s.M, Math.cos(theta))) / s.peak * 1.004), Object.assign({}, flatEdge, { hue: 'iris', opacity: 0.06, segments: [64, 48], shadow: false, occlude: false, show: s => isShape(s) && s.M !== 0, deps: ['L', 'M', 'view'] }));
      kit.arrow({ from: [0, 0, -2.05], to: [0, 0, 2.3], hue: 'ink', width: 0.6 });
      kit.label([0, 0, 2.3], 'z', { hue: 'ink', prefer: 'w', gap: 9, priority: 3, occlude: false });

      const some = s => isVector(s) && s.L > 0;
      const ring = (s, m) => { const z = heightOf(s, m); const r = Math.sqrt(Math.max(0, LONG * LONG - z * z)); return range(72, i => [r * Math.cos(TAU * i / 72), r * Math.sin(TAU * i / 72), z]); };
      range(9, i => {
        const m = i - 4;
        const on = s => some(s) && Math.abs(m) <= s.L;
        kit.polyline(s => ring(s, m), { closed: true, hue: s => (s.M === m ? 'cobalt' : 'iris'), tone: s => (s.M === m ? 'pure' : 'mute'), width: s => (s.M === m ? 3.2 : 1.6), show: on, deps });
        kit.label(s => [0, 0, heightOf(s, m)], signed(m).replace('\u2212', '-'), { hue: s => (s.M === m ? 'marigold' : 'muted'), prefer: 'w', gap: 9, small: true, priority: s => (s.M === m ? 4 : 1), show: on, occlude: false });
      });
      kit.points(s => range(2 * s.L + 1, i => [0, 0, heightOf(s, i - s.L)]), { hue: 'ink', size: 0.6, show: some });
      kit.parametric((a, r, s) => { const z = heightOf(s, s.M); const w = Math.sqrt(Math.max(0, LONG * LONG - z * z)); return [r * w * Math.cos(a), r * w * Math.sin(a), r * z]; }, { v: [0, 1], segments: [72, 6], wrapU: true, hue: 'cobalt', opacity: 0.2, shadow: false, occlude: false, show: some, deps });
      kit.segments(s => [[[0, 0, 0], [0, 0, heightOf(s, s.M)]]], { hue: 'marigold', width: 7, show: s => some(s) && s.M !== 0 });
      kit.segments(s => [[arrowOf(s), [0, 0, heightOf(s, s.M)]]], { hue: 'ink', width: 1.8, dash: [0.09, 0.07], show: some });
      kit.arrow({ to: arrowOf, hue: 'cobalt', width: 1.35, key: true, show: some });
      kit.label(arrowOf, String.raw`\mathbf L`, { hue: 'cobalt', prefer: 'e', gap: 13, priority: 5, show: some, occlude: false });
      kit.points([[0, 0, 0]], { hue: 'cobalt', size: 1.4, show: s => isVector(s) && s.L === 0 });
      return {};
    },
    view: { x: [-2.5, 2.5], y: [-2.3, 2.4] },
    fallback(fig) {
      fig.on('change', s => { if (s.l !== s.L || s.m !== s.M) fig.set({ l: s.L, m: s.M }); });
      fig.vector([0, -2.1], [0, 2.3], { hue: 'ink', width: 1.4, label: 'z' });
      /* The wave: a slice through the z axis, turned to the direction where it is largest at the start. */
      const slice = (s, sign) => range(181, i => { const a = TAU * i / 180; const theta = a <= Math.PI ? a : TAU - a; const phi = a <= Math.PI ? 0 : Math.PI; const r = Math.max(0, sign * lobe(s, theta, phi)); return [(a <= Math.PI ? 1 : -1) * r * Math.sin(theta), r * Math.cos(theta)]; });
      fig.polygon(s => slice(s, 1), { hue: 'persimmon', fill: 0.6, show: isShape });
      fig.polygon(s => slice(s, -1), { hue: 'cobalt', fill: 0.6, show: isShape });
      const some = s => isVector(s) && s.L > 0;
      range(9, i => {
        const m = i - 4;
        const on = s => some(s) && Math.abs(m) <= s.L;
        const w = s => Math.sqrt(Math.max(0, LONG * LONG - heightOf(s, m) ** 2));
        fig.segment(s => [-w(s), heightOf(s, m)], s => [w(s), heightOf(s, m)], { hue: 'iris', width: 1.4, show: on });
        fig.label(s => [0, heightOf(s, m)], signed(m).replace('\u2212', '-'), { hue: 'muted', prefer: 'nw', show: on });
      });
      fig.circle([0, 0], LONG, { hue: 'iris', width: 1.4, show: some });
      fig.segment([0, 0], s => [0, heightOf(s, s.M)], { hue: 'marigold', width: 6, show: s => some(s) && s.M !== 0 });
      fig.vector([0, 0], s => { const z = heightOf(s, s.M); return [Math.sqrt(Math.max(0, LONG * LONG - z * z)) * Math.cos((s.phase + 15) * DEG), z]; }, { hue: 'cobalt', label: String.raw`\mathbf L`, show: some });
    }
  };

  /* ================= Filling states =================
     N free particles in a cube with periodic walls. Each state has a momentum p = (h / L) (i, j, k) with whole numbers,
     and the energy i^2 + j^2 + k^2 in units of h^2 / (2 m L^2). Fermions have spin one half, so two fit in each state of motion.
     Bosons have spin zero. The chemical potential is solved so that the mean numbers add up to N. */
  const SHELLS = (() => {
    const count = new Map();
    for (let i = -13; i <= 13; i++) for (let j = -13; j <= 13; j++) for (let k = -13; k <= 13; k++) { const e = i * i + j * j + k * k; if (e <= 169) count.set(e, (count.get(e) || 0) + 1); }
    return [...count].sort((a, b) => a[0] - b[0]);
  })();
  const DRAWN = (() => {
    const out = [];
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) if (i * i + j * j + k * k <= 17) out.push([i, j, k]);
    return out;
  })();
  /* Mean number of particles in one state of motion at energy e, for y = mu / T. */
  const meanNumber = (kind, e, T, y) => (kind === 'fermion' ? 2 / (Math.exp(e / T - y) + 1) : 1 / Math.expm1(e / T - y));
  const filling = memo((kind, N, T) => {
    if (T < 0.02) {
      /* The coldest state. A shell that is only partly filled shares its particles evenly. */
      if (kind === 'boson') return { of: e => (e === 0 ? N : 0), mu: 0, energy: 0, top: 0 };
      let left = N;
      const numbers = new Map();
      let [energy, top] = [0, 0];
      SHELLS.forEach(([e, g]) => { const take = Math.min(left, 2 * g); if (take > 0) { numbers.set(e, take / g); energy += take * e; top = e; left -= take; } });
      return { of: e => numbers.get(e) || 0, mu: top, energy: energy / N, top };
    }
    const total = y => SHELLS.reduce((sum, [e, g]) => sum + g * meanNumber(kind, e, T, y), 0);
    /* For bosons y stays below zero, so the search runs over ln(-y). */
    let [lo, hi] = kind === 'fermion' ? [-60, 60 / T + 60] : [Math.log(1e-12), Math.log(60)];
    const y = v => (kind === 'fermion' ? v : -Math.exp(v));
    for (let i = 0; i < 90; i++) { const mid = (lo + hi) / 2; const more = total(y(mid)) > N; if (kind === 'fermion' ? more : !more) hi = mid; else lo = mid; }
    const at = y((lo + hi) / 2);
    const of = e => meanNumber(kind, e, T, at);
    return { of, mu: at * T, energy: SHELLS.reduce((sum, [e, g]) => sum + g * e * of(e), 0) / N, top: 0 };
  }, 80);
  /* Radius of the ball that holds N / 2 states in a large box, in steps of the lattice. */
  const fermiRadius = N => Math.cbrt(3 * N / (8 * Math.PI));
  const STEP = 0.46;                     /* picture units between two states */
  const beadOf = mean => 0.15 * Math.cbrt(mean / 2);   /* the volume of a bead is the mean number of particles */
  const isFermion = s => s.kind === 'fermion';

  const occupation = {
    id: 'lab.occupation',
    kind: '3d',
    title: 'How particles fill the states',
    tags: ['quantum statistics', 'fermi sphere', 'bose condensation', 'momentum space', 'landau-quantum-statistical::quantum-statistics', 'landau-quantum-statistical::grand-canonical', 'landau-advanced-kinetics::quantum-occupations', 'landau-advanced-quantum::exchange-and-identical-particles'],
    params: {
      kind: { default: 'fermion', options: ['fermion', 'boson'] },
      N: { default: 14, min: 2, max: 160, step: 2, discrete: true },
      T: { default: 0, min: 0, max: 8, step: 0.1 }
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Particles', options: [{ value: 'fermion', label: 'Fermions' }, { value: 'boson', label: 'Bosons' }] },
      { type: 'slider', key: 'N', id: 'number', label: 'Number of particles', format: v => String(Math.round(v)), animate: null },
      { type: 'slider', key: 'T', id: 'temperature', label: 'Temperature', format: v => tidy(v, 1), animate: null }
    ],
    derive(s) {
      const fill = filling(s.kind, Math.max(1, Math.round(s.N)), round(s.T, 0.001));
      return { fill, lowest: fill.of(0), radius: fermiRadius(s.N) };
    },
    readout: [
      { label: 'In the lowest state', hue: 'persimmon', value: s => `${tidy(s.lowest, s.lowest < 10 ? 2 : 0)} of ${Math.round(s.N)}` },
      { label: 'Mean energy', value: s => tidy(s.fill.energy) },
      { label: 'Chemical potential', value: s => tidy(s.fill.mu) },
      { label: 'Fermi radius', hue: 'iris', value: s => `${tidy(s.radius)} steps`, show: isFermion }
    ],
    describe: s => `A lattice of states of motion for ${Math.round(s.N)} ${isFermion(s) ? 'fermions with spin one half' : 'bosons'} in a box. Each point is a momentum, and the center is at rest. The lattice is no arrangement of particles in space. The volume of a bead is the mean number of particles in that state. The temperature is ${tidy(s.T, 1)}, in units of the smallest energy step. ${isFermion(s) ? `At most two particles share a state. ${s.T < 0.05 ? 'At zero temperature they fill a ball of states up to the Fermi radius' : 'Heat blurs the edge of the filled ball. The Fermi radius is'} ${tidy(s.radius)} lattice steps.` : `Any number can share a state. The lowest state holds ${tidy(100 * s.lowest / s.N, 0)} percent of them.`} The mean energy per particle is ${tidy(s.fill.energy)}, and the chemical potential is ${tidy(s.fill.mu)}.`,
    goals: {
      double: { prompt: 'Make the Fermi sphere twice as wide as it is for 14 particles.', check: s => isFermion(s) && Math.abs(s.radius / fermiRadius(14) - 2) < 0.03, solution: { kind: 'fermion', N: 112 } },
      condense: { prompt: 'Gather more than 90% of at least 50 particles in the lowest state.', check: s => s.N >= 50 && s.lowest > 0.9 * s.N, solution: { kind: 'boson', N: 100, T: 0.5 } },
      blur: { prompt: 'Heat the fermions until the lowest state holds fewer than one particle on average.', check: s => isFermion(s) && s.lowest < 1, solution: { kind: 'fermion', N: 14, T: 6 } },
      melt: { prompt: 'Heat 100 bosons or more until fewer than a tenth of them are in the lowest state.', check: s => !isFermion(s) && s.N >= 100 && s.lowest < 0.1 * s.N, solution: { kind: 'boson', N: 100, T: 6 } }
    },
    camera: { position: [3.4, -6.5, 3], fov: 26, target: [0, 0, 0], fit: 2.35 },
    floor: { z: -2.15, step: 1, reach: 4.6, range: 3.6 },
    build({ THREE, kit }) {
      const deps = ['kind', 'N', 'T'];
      const mean = (s, q) => s.fill.of(dot(q, q));
      cloudOf(THREE, kit, () => DRAWN.map(q => [...scale(q, STEP), 0.02]), { hue: 'muted', tone: 'pure', deps: [], capacity: DRAWN.length, radius: 0.02 });
      const filled = low => s => DRAWN.filter(q => (dot(q, q) === 0) === low).map(q => [...scale(q, STEP), beadOf(mean(s, q))]).filter(p => p[3] > 0.024);
      cloudOf(THREE, kit, filled(false), { hue: 'cobalt', deps, capacity: DRAWN.length, detail: 2 });
      cloudOf(THREE, kit, filled(true), { hue: 'persimmon', deps, capacity: 1, detail: 6 });
      kit.sphere({ radius: s => s.radius * STEP, hue: 'iris', opacity: 0.14, shadow: false, occlude: false, show: isFermion });
      [['x', [2.25, 0, 0], 'e'], ['y', [0, 2.25, 0], 'ne'], ['z', [0, 0, 2.25], 'w']].forEach(([name, tip, prefer]) => {
        kit.arrow({ from: scale(tip, 0.9), to: tip, hue: 'ink', width: 0.6 });
        kit.segments([[[0, 0, 0], scale(tip, 0.9)]], { hue: 'muted', width: 1.2 });
        kit.label(tip, `p_${name}`, { hue: 'ink', prefer, gap: 9, priority: 3, occlude: false });
      });
      return {};
    },
    view: { x: [-2.6, 2.6], y: [-2.2, 2.3] },
    fallback(fig) {
      /* The layer of states with p_y = 0. */
      const layer = DRAWN.filter(q => q[1] === 0);
      fig.vector([0, 0], [2.3, 0], { hue: 'muted', width: 1.2, label: 'p_x' });
      fig.vector([0, 0], [0, 2.2], { hue: 'muted', width: 1.2, label: 'p_z' });
      fig.circle([0, 0], s => s.radius * STEP, { hue: 'iris', fill: true, show: isFermion });
      fig.dots(layer.map(q => [q[0] * STEP, q[2] * STEP, 1.6, 'muted']), { r: 1.6 });
      fig.dots(s => layer.map(q => ({ q, r: 62 * beadOf(s.fill.of(dot(q, q))) })).filter(d => d.r > 1.6).map(({ q, r }) => [q[0] * STEP, q[2] * STEP, r, dot(q, q) ? 'cobalt' : 'persimmon']), { r: 4 });
    }
  };

  const _math = {
    thetaPart, coneNodes, radial, sphereNodes, orbitalCloud, farOf, allowed, wave, spreadAt, WAVE_TIME, lobe, SHELLS, DRAWN, filling, fermiRadius,
    PAULI, GATES, BASES, turnAbout, chanceOf, purityOf, facingOf, placeState, flat
  };
  const definitions = [bloch, orbitals, helix, harmonics, occupation];
  if (root.MathWidgets && root.MathWidgets.register) definitions.forEach(d => root.MathWidgets.register(d));

  root.QuantumLabs = { definitions, _math };
})(typeof window !== 'undefined' ? window : globalThis);
