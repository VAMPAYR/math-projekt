/* 3D labs for vector fields: divergence and curl, circulation and flux, and closed surfaces around charges.
   See docs/widget-sdk.md section 4. z points up in every lab. A Jacobian is a list of rows, so row i holds the partial derivatives of F_i. */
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
  const unit = a => scale(a, 1 / (norm(a) || 1));
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const round = (x, step) => Number((Math.round(x / step) * step).toFixed(6));
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const multiply = (a, b) => a.map(row => [0, 1, 2].map(j => row[0] * b[0][j] + row[1] * b[1][j] + row[2] * b[2][j]));

  /* ---------- Numbers in text ---------- */
  const digits = (x, d = 2) => (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d);
  const tidy = (x, d = 2) => digits(x, d).replace('-', '\u2212');
  const listOf = v => `(${v.map(x => tidy(x, 1)).join(', ')})`;

  /* Keeps the latest few results of a pure function of its arguments. */
  function memo(f, size = 40) {
    const cache = new Map();
    return (...args) => {
      const key = args.join('|');
      if (!cache.has(key)) { if (cache.size >= size) cache.clear(); cache.set(key, f(...args)); }
      return cache.get(key);
    };
  }

  /* ---------- Flux through a surface X(u, v) with u in [0, 1] and v once around ----------
     Gauss-Legendre in u and the trapezoid rule in v, which converges very fast for a periodic variable.
     The normal is X_u x X_v, from central differences. */
  const nodes = memo(n => range(n, i => {
    let x = Math.cos(Math.PI * (i + 0.75) / (n + 0.5));
    let slope = 1;
    for (let step = 0; step < 60; step++) {
      let p = 1;
      let before = 0;
      for (let k = 1; k <= n; k++) [p, before] = [((2 * k - 1) * x * p - (k - 1) * before) / k, p];
      slope = n * (x * p - before) / (x * x - 1);
      const dx = p / slope;
      x -= dx;
      if (Math.abs(dx) < 1e-15) break;
    }
    return [(1 + x) / 2, 1 / ((1 - x * x) * slope * slope)];
  }));
  function fluxThrough(X, G, nu = 20, nv = 40) {
    const h = 1e-5;
    let flux = 0;
    let area = 0;
    nodes(nu).forEach(([u, w]) => {
      for (let j = 0; j < nv; j++) {
        const v = TAU * j / nv;
        const n = cross(scale(sub(X(u + h, v), X(u - h, v)), 0.5 / h), scale(sub(X(u, v + h), X(u, v - h)), 0.5 / h));
        const k = w * TAU / nv;
        flux += k * dot(G(X(u, v)), n);
        area += k * norm(n);
      }
    });
    return { flux, area };
  }

  /* ---------- Many arrows in two instanced meshes ----------
     `list(state, time)` returns [from, to] pairs. */
  function arrowCloud(THREE, kit, list, o) {
    o = Object.assign({ hue: 'cobalt', tone: 'pure', width: 1, capacity: 160 }, o);
    const shaft = new THREE.CylinderGeometry(1, 1, 1, 10, 1, false).rotateX(Math.PI / 2).translate(0, 0, 0.5);
    const head = new THREE.ConeGeometry(1, 1, 16, 1, false).rotateX(Math.PI / 2).translate(0, 0, 0.5);
    const body = kit.clay(o);
    const parts = [shaft, head].map(g => { const m = new THREE.InstancedMesh(g, body.material, o.capacity); m.frustumCulled = false; m.raycast = () => {}; return m; });
    const group = new THREE.Group().add(...parts);
    const up = new THREE.Vector3(0, 0, 1);
    const [q, at, size, matrix, dir] = [new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Matrix4(), new THREE.Vector3()];
    const r = 0.016 * o.width * kit.unit;
    let seen = null;
    return kit.custom(group, {
      show: o.show,
      resources: [shaft, head, ...parts],
      update(state, time) {
        body.refresh(state, time);
        const key = o.deps && o.deps.map(k => state[k]).join('|');
        if (key && key === seen) return;
        seen = key;
        let n = 0;
        list(state, time).forEach(([a, b]) => {
          const d = sub(b, a);
          const l = norm(d);
          if (!(l > 0.01) || n >= o.capacity) return;
          const cone = Math.min(9 * r, l * 0.55);
          const k = cone / (9 * r);
          q.setFromUnitVectors(up, dir.set(d[0] / l, d[1] / l, d[2] / l));
          parts[0].setMatrixAt(n, matrix.compose(at.set(...a), q, size.set(r * k, r * k, l - cone * 0.9)));
          parts[1].setMatrixAt(n, matrix.compose(at.set(...add(a, scale(d, (l - cone) / l))), q, size.set(3.1 * r * k, 3.1 * r * k, cone)));
          n += 1;
        });
        parts.forEach(m => { m.count = n; m.instanceMatrix.needsUpdate = true; });
      },
      recolor: () => body.recolor()
    });
  }

  /* ================= Divergence and curl ================= */
  const zero = [0, 0, 0];
  const FLOWS = {
    swirl: { label: 'Swirl', words: 'turns like a solid disc', f: (x, y) => [-0.6 * y, 0.6 * x, 0], jacobian: () => [[0, -0.6, 0], [0.6, 0, 0], zero] },
    vortex: {
      label: 'Vortex', words: 'circles the z axis, faster near the middle',
      f: (x, y) => { const k = 0.8 / Math.max(1e-6, x * x + y * y); return [-k * y, k * x, 0]; },
      jacobian: (x, y) => { const r2 = Math.max(1e-6, x * x + y * y); const k = 0.8 / (r2 * r2); return [[2 * k * x * y, k * (y * y - x * x), 0], [k * (y * y - x * x), -2 * k * x * y, 0], zero]; }
    },
    river: { label: 'River', words: 'runs straight along x, faster on one bank', f: (x, y) => [0.35 * (y + 2), 0, 0], jacobian: () => [[0, 0.35, 0], zero, zero] },
    source: { label: 'Source', words: 'spreads out from the center in every direction', f: (x, y, z) => [0.45 * x, 0.45 * y, 0.45 * z], jacobian: () => [[0.45, 0, 0], [0, 0.45, 0], [0, 0, 0.45]] },
    stretch: { label: 'Stretch', words: 'pulls apart along x and squeezes along y', f: (x, y) => [0.55 * x, -0.55 * y, 0], jacobian: () => [[0.55, 0, 0], [0, -0.55, 0], zero] }
  };
  const divergence = J => J[0][0] + J[1][1] + J[2][2];
  const curl = J => [J[2][1] - J[1][2], J[0][2] - J[2][0], J[1][0] - J[0][1]];
  /* Matrix exponential by scaling and squaring: how the flow deforms a small ball after time t. */
  function expm(J, t) {
    const s = Math.max(0, Math.ceil(Math.log2(Math.max(1e-9, 4 * Math.abs(t) * Math.max(...J.flat().map(Math.abs))))));
    const A = J.map(row => row.map(x => x * t / 2 ** s));
    const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    let term = I;
    let sum = I;
    for (let k = 1; k <= 12; k++) { term = multiply(term, A).map(row => row.map(x => x / k)); sum = sum.map((row, i) => row.map((x, j) => x + term[i][j])); }
    for (let k = 0; k < s; k++) sum = multiply(sum, sum);
    return sum;
  }
  const determinant = m => dot(m[0], cross(m[1], m[2]));
  /* One Runge-Kutta step along the field. */
  function advance(f, p, h) {
    const a = f(...p);
    const b = f(...add(p, scale(a, h / 2)));
    const c = f(...add(p, scale(b, h / 2)));
    const d = f(...add(p, scale(c, h)));
    return add(p, scale(add(add(a, scale(b, 2)), add(scale(c, 2), d)), h / 6));
  }
  /* How the flow deforms a tiny ball that starts at p and rides along for time t: M' = J(x(t)) M with M(0) = I.
     Runge-Kutta steps move the ball and its shape together. */
  const deform = memo((flow, x, y, z, t) => {
    const { f, jacobian } = FLOWS[flow];
    const steps = Math.ceil(t / 0.02);
    const h = t / (steps || 1);
    let p = [x, y, z];
    let M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const mixed = (A, B, k) => A.map((row, i) => row.map((v, j) => v + k * B[i][j]));
    for (let i = 0; i < steps; i++) {
      const [half, next] = [advance(f, p, h / 2), advance(f, p, h)];
      const middle = jacobian(...half);
      const a = multiply(jacobian(...p), M);
      const b = multiply(middle, mixed(M, a, h / 2));
      const c = multiply(middle, mixed(M, b, h / 2));
      const d = multiply(jacobian(...next), mixed(M, c, h));
      M = mixed(M, mixed(mixed(a, b, 2), mixed(d, c, 2), 1), h / 6);
      p = next;
    }
    return M;
  });
  const BOX = 1.9;
  const DRIFT = 1.6;                     /* seconds in the flow at the end of the slider */
  const BEAD = 0.42;
  /* A small seeded generator keeps the tracers the same on every visit. */
  const random = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

  const vectorField = {
    id: 'lab.vector-field',
    kind: '3d',
    title: 'Does it turn? Does it spread?',
    tags: ['vector calculus', 'vector fields', 'curl', 'divergence', 'flow'],
    params: {
      flow: { default: 'swirl', options: Object.keys(FLOWS) },
      probe: { default: 'wheel', options: ['wheel', 'ball'] },
      px: { default: 0.9, min: -1.8, max: 1.8 }, py: { default: -0.7, min: -1.8, max: 1.8 }, pz: { default: 0, min: -1.2, max: 1.2 },
      tilt: { default: 0, min: 0, max: 180, step: 1 },
      carry: { default: 0, min: 0, max: 1, step: 0.01 },
      run: { default: true }
    },
    controls: [
      { type: 'segmented', key: 'flow', label: 'Field', options: Object.keys(FLOWS).map(value => ({ value, label: FLOWS[value].label })) },
      { type: 'segmented', key: 'probe', label: 'Probe', options: [{ value: 'wheel', label: 'Paddle wheel' }, { value: 'ball', label: 'Drop of dye' }] },
      { type: 'slider', key: 'tilt', label: 'Tilt the axle', format: v => `${Math.round(v)}\u00b0`, show: s => s.probe === 'wheel' },
      { type: 'slider', key: 'carry', label: 'Time in the flow', format: v => `${tidy(v * DRIFT, 1)} s`, show: s => s.probe === 'ball' }
    ],
    derive(s) {
      const { f, jacobian } = FLOWS[s.flow];
      const J = jacobian(s.px, s.py, s.pz);
      const spinVector = curl(J);
      const axle = [Math.sin(s.tilt * DEG), 0, Math.cos(s.tilt * DEG)];
      const shape = deform(s.flow, round(s.px, 0.001), round(s.py, 0.001), round(s.pz, 0.001), round(s.carry * DRIFT, 0.001));
      return { at: [s.px, s.py, s.pz], velocity: f(s.px, s.py, s.pz), divergence: divergence(J), curl: spinVector, axle, spin: dot(spinVector, axle) / 2, shape, volume: determinant(shape) };
    },
    readout: [
      { label: 'Curl', hue: 'persimmon', value: s => listOf(s.curl), show: s => s.probe === 'wheel' },
      { label: 'Wheel turns at', value: s => `${tidy(s.spin)} rad/s`, show: s => s.probe === 'wheel' },
      { label: 'Divergence', value: s => tidy(s.divergence), show: s => s.probe === 'ball' },
      { label: 'Volume of the drop', value: s => `${tidy(s.volume)} \u00d7 start`, show: s => s.probe === 'ball' }
    ],
    describe: s => `A flow that ${FLOWS[s.flow].words}. ${s.probe === 'wheel'
      ? `A paddle wheel sits at ${listOf(s.at)} with its axle tilted ${Math.round(s.tilt)} degrees from upright. The curl there is ${listOf(s.curl)}. ${Math.abs(s.spin) < 0.005 ? 'The wheel does not turn.' : `The wheel turns at ${tidy(Math.abs(s.spin))} radians per second, ${s.spin > 0 ? 'counterclockwise' : 'clockwise'} about its axle.`}`
      : `A drop of dye starts as a ball at ${listOf(s.at)}. The divergence there is ${tidy(s.divergence)}. After ${tidy(s.carry * DRIFT, 1)} seconds in the flow its volume is ${tidy(s.volume)} times the start. The picture shows its new shape at the starting place.`}`,
    goals: {
      stop: { prompt: 'In the swirl, tilt the axle until the wheel stops.', check: s => s.flow === 'swirl' && s.probe === 'wheel' && Math.abs(s.spin) < 0.012, solution: { flow: 'swirl', probe: 'wheel', tilt: 90 } },
      circling: { prompt: 'Find a field that goes around in circles while the upright wheel does not turn.', check: s => s.flow === 'vortex' && s.probe === 'wheel' && Math.abs(s.spin) < 0.005 && Math.abs(s.tilt) < 5, solution: s => Object.assign({ flow: 'vortex', probe: 'wheel', tilt: 0 }, Math.hypot(s.px, s.py) < 0.6 ? { px: 0.9, py: -0.7 } : {}) },
      grow: { prompt: 'Make the drop at least five times as large as at the start.', check: s => s.probe === 'ball' && s.volume >= 5, solution: { flow: 'source', probe: 'ball', carry: 1 } },
      reshape: { prompt: 'Pull the drop out of shape without changing its volume.', check: s => s.probe === 'ball' && Math.abs(s.volume - 1) < 0.005 && s.carry > 0.4 && Math.max(...multiply(transpose(s.shape), s.shape).flat()) > 1.25, solution: { flow: 'stretch', probe: 'ball', carry: 0.7 } }
    },
    camera: { position: [4, -6.6, 4.4], fov: 26, target: [0, 0, 0], fit: 2.72 },
    floor: { z: -1.7, step: 1, reach: 4.6, range: 3.4 },
    build({ THREE, kit }) {
      const f = s => FLOWS[s.flow].f;
      const grid = [-1.6, -0.8, 0, 0.8, 1.6];
      arrowCloud(THREE, kit, s => [-1, 0, 1].flatMap(z => grid.flatMap(y => grid.map(x => {
        const v = f(s)(x, y, z);
        const l = norm(v);
        if (l < 1e-6 || (s.flow === 'vortex' && x * x + y * y < 0.01)) return [zero, zero];
        const d = scale(v, Math.min(0.62, 0.52 * l) / l);
        return [sub([x, y, z], scale(d, 0.5)), add([x, y, z], scale(d, 0.5))];
      }))), { hue: 'cobalt', tone: 'mute', deps: ['flow'], capacity: 80 });

      /* Tracers ride the flow. Each one draws the short path behind it. */
      const next = random(7);
      const seedOf = s => [0, 1, 2].map(k => (next() * 2 - 1) * (s.flow === 'source' ? 0.7 : k === 2 ? 1.2 : BOX));
      let tracers = [];
      let flowing = null;
      let clock = 0;
      const ride = (s, time) => {
        const dt = clamp(time - clock, 0, 0.05);
        clock = time;
        if (flowing !== s.flow) { flowing = s.flow; tracers = range(34, () => ({ p: seedOf(s), age: next() * 3 })); }
        if (!dt) return;
        tracers.forEach(t => {
          t.p = advance(f(s), t.p, dt);
          t.age += dt;
          if (t.age > 4 || t.p.some(x => Math.abs(x) > BOX + 0.25)) { t.p = seedOf(s); t.age = 0; }
        });
      };
      const wake = s => tracers.flatMap(t => {
        const n = Math.min(9, Math.floor(t.age * 16));
        const out = [];
        let p = t.p;
        for (let i = 0; i < n; i++) { const q = advance(f(s), p, -0.06); if (q.some(x => Math.abs(x) > BOX + 0.3)) break; out.push([p, q]); p = q; }
        return out;
      });
      kit.segments((s, time) => { ride(s, time); return wake(s); }, { hue: 'teal', width: 2.4 });
      kit.points(() => tracers.map(t => t.p), { hue: 'teal', size: 0.62 });

      const wheel = s => s.probe === 'wheel';
      paddleWheel(THREE, kit, wheel);
      const lean = s => scale(s.axle, 0.62);
      kit.segments(s => [[sub(s.at, lean(s)), add(s.at, lean(s))]], { hue: 'ink', width: 3, show: wheel });
      kit.arrow({ from: s => s.at, to: s => add(s.at, scale(s.curl, 1)), hue: 'persimmon', width: 1.25, key: true, show: s => wheel(s) && norm(s.curl) > 0.01 });
      kit.label(s => add(s.at, scale(s.curl, 1.04)), String.raw`\nabla\times\mathbf F`, { hue: 'persimmon', prefer: 'n', priority: 4, show: s => wheel(s) && norm(s.curl) > 0.01, occlude: false });
      kit.label(s => add(s.at, scale(s.axle, 0.66)), String.raw`\nabla\times\mathbf F=\mathbf 0`, { hue: 'persimmon', prefer: 'n', priority: 4, show: s => wheel(s) && norm(s.curl) <= 0.01, occlude: false });

      const ball = s => s.probe === 'ball';
      kit.sphere({ center: s => s.at, radius: BEAD, matrix: s => s.shape, hue: 'marigold', opacity: 0.86, lines: [8, 4], key: true, show: ball });
      kit.sphere({ center: s => s.at, radius: BEAD, hue: 'ink', opacity: 0.04, outlineTone: 'pure', shadow: false, occlude: false, show: s => ball(s) && s.carry > 0.01 });
      kit.label(s => { const top = Math.hypot(...s.shape[2]) * BEAD; return add(s.at, [0, 0, top]); }, s => `V=${digits(s.volume)}\\,V_0`, { hue: 'ink', prefer: 'n', gap: 16, priority: 4, show: ball, occlude: false });
      kit.handle({
        at: s => s.at, to: p => ({ px: round(clamp(p[0], -1.8, 1.8), 0.02), py: round(clamp(p[1], -1.8, 1.8), 0.02), pz: round(clamp(p[2], -1.2, 1.2), 0.02) }),
        plane: 'auto', step: 0.1, hue: 'marigold', label: 'Place of the probe', value: s => listOf(s.at)
      });
      return { animate: s => s.run };
    },
    view: { x: [-2.4, 2.4], y: [-1.9, 1.9] },
    fallback(fig) {
      /* The level plane through the probe, seen from above. */
      fig.field((x, y, s) => { const v = FLOWS[s.flow].f(x, y, s.pz); return [v[0], v[1]]; }, { hue: 'cobalt', max: 1.2 });
      const wheel = s => s.probe === 'wheel';
      const paddle = (s, k) => { const a = k * Math.PI / 2 + 0.4; return [s.px + 0.4 * Math.cos(a), s.py + 0.4 * Math.sin(a) * Math.max(0.15, Math.abs(s.axle[2]))]; };
      range(4, k => fig.segment(s => [s.px, s.py], s => paddle(s, k), { hue: k ? 'marigold' : 'persimmon', width: 6, show: wheel }));
      fig.arc(s => [s.px, s.py], 0.58, 0.3, s => 0.3 + clamp(s.spin, -0.5, 0.5) * 5, { hue: 'persimmon', width: 3, show: s => wheel(s) && Math.abs(s.spin) > 0.005 });
      fig.polygon(s => range(48, i => { const a = TAU * i / 48; const [x, y] = [BEAD * Math.cos(a), BEAD * Math.sin(a)]; return [s.px + s.shape[0][0] * x + s.shape[0][1] * y, s.py + s.shape[1][0] * x + s.shape[1][1] * y]; }), { hue: 'marigold', fill: 0.5, stroke: 'hue', show: s => !wheel(s) });
      fig.circle(s => [s.px, s.py], BEAD, { hue: 'ink', dash: true, width: 1.5, show: s => !wheel(s) });
      fig.handle({ x: 'px', y: 'py', step: 0.1, hue: 'marigold', name: 'Place of the probe' });
    }
  };
  function transpose(m) { return [0, 1, 2].map(i => [m[0][i], m[1][i], m[2][i]]); }
  /* A hub with four paddles that turns at the rate of the field. The first paddle has its own color, so the turn is easy to follow. */
  function paddleWheel(THREE, kit, show) {
    const hub = new THREE.CylinderGeometry(0.07, 0.07, 0.36, 20).rotateX(Math.PI / 2);
    const blade = new THREE.BoxGeometry(0.4, 0.035, 0.3).translate(0.25, 0, 0);
    const [plain, marked] = [kit.clay({ hue: 'marigold', tone: 'bright' }), kit.clay({ hue: 'persimmon', tone: 'bright' })];
    const spinner = new THREE.Group().add(new THREE.Mesh(hub, plain.material), ...range(4, k => { const m = new THREE.Mesh(blade, (k ? plain : marked).material); m.rotation.z = k * Math.PI / 2; return m; }));
    spinner.traverse(m => { m.frustumCulled = false; if (m.isMesh) m.layers.enable(1); });
    const mount = new THREE.Group().add(spinner);
    const up = new THREE.Vector3(0, 0, 1);
    let clock = 0;
    kit.custom(mount, {
      show, resources: [hub, blade],
      update(s, time) {
        plain.refresh(s, time);
        marked.refresh(s, time);
        mount.position.set(...s.at);
        mount.quaternion.setFromUnitVectors(up, new THREE.Vector3(...s.axle));
        /* The wheel keeps the same clock as the tracers, so it turns at the rate in the readout. */
        spinner.rotation.z += s.spin * clamp(time - clock, 0, 0.05);
        clock = time;
      },
      recolor() { plain.recolor(); marked.recolor(); }
    });
  }

  /* ================= Stokes: a membrane on a fixed rim ================= */
  const RIM = 1.4;
  const SPINS = {
    even: { label: 'Even', f: (x, y) => [-y / 2, x / 2, 0], curl: () => [0, 0, 1] },
    mixed: { label: 'Uneven', f: (x, y, z) => [-0.4 * y + 0.5 * z * z, 0.4 * x, 0.5 * x * y], curl: (x, y, z) => [0.5 * x, z - 0.5 * y, 0.8] },
    balanced: { label: 'Balanced', f: x => [0, 0.6 * x * x, 0], curl: x => [0, 0, 1.2 * x] }
  };
  /* rho runs from 0 at the crown to 1 at the rim. Every bulge factor vanishes at the rim, so the rim never moves. */
  const membrane = ({ h, lx, ly, ripple }) => (rho, a) => {
    const b = 1 - rho * rho;
    const swell = 1 + 0.3 * Math.abs(h) * b;
    return [RIM * rho * Math.cos(a) * swell + lx * b, RIM * rho * Math.sin(a) * swell + ly * b, h * b + 1.6 * ripple * b * rho ** 3 * Math.cos(3 * a)];
  };
  const throughMembrane = memo((field, h, lx, ly, ripple) => fluxThrough(membrane({ h, lx, ly, ripple }), p => SPINS[field].curl(...p)));
  const aroundRim = memo(field => range(64, i => TAU * i / 64).reduce((sum, a) => {
    const v = SPINS[field].f(RIM * Math.cos(a), RIM * Math.sin(a), 0);
    return sum + (-v[0] * Math.sin(a) + v[1] * Math.cos(a)) * RIM * TAU / 64;
  }, 0));
  const FLAT = Math.PI * RIM * RIM;

  const stokes = {
    id: 'lab.stokes',
    kind: '3d',
    title: 'Any membrane, same total',
    tags: ['vector calculus', 'stokes theorem', 'curl', 'circulation', 'flux'],
    params: {
      field: { default: 'mixed', options: Object.keys(SPINS) },
      h: { default: 0.8, min: -1.4, max: 1.8, step: 0.05 },
      lx: { default: 0, min: -1, max: 1, step: 0.05 }, ly: { default: 0, min: -1, max: 1, step: 0.05 },
      ripple: { default: 0, min: 0, max: 1, step: 0.05 }
    },
    controls: [
      { type: 'slider', key: 'h', label: 'Bulge', format: v => tidy(v), animate: null },
      { type: 'slider', key: 'ripple', label: 'Wrinkles', format: v => `${Math.round(100 * v)}%`, animate: null },
      { type: 'segmented', key: 'field', label: 'Field', options: Object.keys(SPINS).map(value => ({ value, label: SPINS[value].label })) }
    ],
    derive(s) {
      const { flux, area } = throughMembrane(s.field, round(s.h, 0.001), round(s.lx, 0.001), round(s.ly, 0.001), round(s.ripple, 0.001));
      return { flux, area, circulation: aroundRim(s.field), stretch: area / FLAT };
    },
    readout: [
      { label: 'Circulation around the rim', hue: 'persimmon', value: s => tidy(s.circulation, 3) },
      { label: 'Flux of the curl', hue: 'cobalt', value: s => tidy(s.flux, 3) },
      { label: 'Area of the membrane', value: s => tidy(s.area) }
    ],
    describe: s => `A membrane stretched over a fixed circular rim, bulging ${s.h >= 0 ? 'up' : 'down'} by ${tidy(Math.abs(s.h))}${s.ripple > 0.02 ? ', with wrinkles' : ''}. Its area is ${tidy(s.area)}, which is ${tidy(s.stretch)} times the flat disc. The circulation of the field around the rim is ${tidy(s.circulation, 3)}. The flux of the curl through the membrane is ${tidy(s.flux, 3)}, ${Math.abs(s.flux - s.circulation) < 0.002 ? 'the same value' : 'close to the same value'}.`,
    goals: {
      double: { prompt: 'Stretch the membrane to more than twice the area of the flat disc. Watch the flux.', check: s => s.stretch > 2, solution: { h: 1.6 } },
      flat: { prompt: 'Flatten the membrane into a disc.', check: s => s.stretch < 1.003, solution: { h: 0, lx: 0, ly: 0, ripple: 0 } },
      below: { prompt: 'Push the membrane below the rim.', check: s => s.h < -0.6, solution: { h: -1.2 } },
      zero: { prompt: 'Find a field whose circulation is zero although its curl is not.', check: s => Math.abs(s.circulation) < 0.01, solution: { field: 'balanced' } }
    },
    camera: { position: [3.6, -6.8, 3.4], fov: 26, target: [0, 0, 0.32], fit: 2.45 },
    floor: { z: -1.55, step: 1, reach: 4.4, range: 3 },
    build({ THREE, kit }) {
      const shape = ['h', 'lx', 'ly', 'ripple'];
      const at = (rho, a, s) => membrane(s)(rho, a);
      kit.parametric((a, rho, s) => at(rho, a, s), { v: [0.0005, 1], segments: [96, 36], wrapU: true, hue: 'iris', opacity: 0.72, lines: [24, 6], lineTone: 'pure', deps: shape });
      /* The curl where it pierces the membrane. */
      const spots = [[0, 1], [0.36, 6], [0.68, 12], [0.92, 16]].flatMap(([rho, n]) => range(n, i => [rho, TAU * (i + 0.5) / n]));
      arrowCloud(THREE, kit, s => spots.map(([rho, a]) => { const p = at(rho, a, s); return [p, add(p, scale(SPINS[s.field].curl(...p), 0.42))]; }), { hue: 'cobalt', width: 1.25, deps: shape.concat('field'), capacity: 48 });
      /* The part of the field that runs along the rim. */
      kit.polyline(range(120, i => [RIM * Math.cos(TAU * i / 120), RIM * Math.sin(TAU * i / 120), 0]), { closed: true, hue: 'persimmon', width: 4.4 });
      const along = (s, a) => { const v = SPINS[s.field].f(RIM * Math.cos(a), RIM * Math.sin(a), 0); return -v[0] * Math.sin(a) + v[1] * Math.cos(a); };
      arrowCloud(THREE, kit, s => range(16, i => {
        const a = TAU * i / 16;
        const p = [1.1 * RIM * Math.cos(a), 1.1 * RIM * Math.sin(a), 0];
        const d = scale([-Math.sin(a), Math.cos(a), 0], 0.62 * along(s, a));
        return [sub(p, scale(d, 0.5)), add(p, scale(d, 0.5))];
      }), { hue: 'persimmon', width: 1.6, deps: ['field'], capacity: 16 });
      kit.label([1.24 * RIM * Math.cos(-0.9), 1.24 * RIM * Math.sin(-0.9), 0], s => String.raw`\oint\mathbf F\cdot d\mathbf r=${digits(s.circulation)}`, { hue: 'persimmon', prefer: 's', gap: 12, priority: 4, occlude: false });
      kit.label(s => add(at(0, 0, s), [0, 0, s.h >= 0 ? 0.3 : 0]), s => String.raw`\iint(\nabla\times\mathbf F)\cdot d\mathbf S=${digits(s.flux)}`, { hue: 'cobalt', prefer: 'n', gap: 18, priority: 5, occlude: false });
      kit.handle({
        at: s => [s.lx, s.ly, s.h], plane: 'auto', step: 0.1, hue: 'marigold', label: 'Crown of the membrane', value: s => listOf([s.lx, s.ly, s.h]),
        to: p => ({ lx: round(clamp(p[0], -1, 1), 0.05), ly: round(clamp(p[1], -1, 1), 0.05), h: round(clamp(p[2], -1.4, 1.8), 0.05) })
      });
      return {};
    },
    view: { x: [-2.6, 2.6], y: [-1.7, 2.3] },
    fallback(fig) {
      /* The upright cut through the middle, y = 0. */
      fig.field((x, z, s) => { const c = SPINS[s.field].curl(x, 0, z); return [c[0], c[2]]; }, { hue: 'cobalt', max: 1.6 });
      const cut = s => range(81, i => { const q = mix(-1, 1, i / 80); const p = membrane(s)(Math.abs(q), q < 0 ? Math.PI : 0); return [p[0], p[2]]; });
      fig.polyline(cut, { hue: 'iris', width: 4 });
      [-1, 1].forEach(k => fig.point([k * RIM, 0], { hue: 'persimmon', r: 8 }));
      fig.label([RIM, 0], String.raw`\text{rim}`, { hue: 'persimmon', prefer: 'se' });
      fig.handle({ x: 'lx', y: 'h', snap: 0.05, step: 0.1, hue: 'marigold', name: 'Crown of the membrane' });
    }
  };

  /* ================= Gauss: a closed surface around charges ================= */
  const SECOND = [-0.8, 0.35, 0];
  const LINES = 24;
  const FAR = 3.1;                       /* field lines are drawn up to this distance */
  const SETS = { one: [1], two: [1, 1], dipole: [1, -1] };
  /* Distance from the origin to the surface in direction d. Bending adds smooth bumps and dents of degree three. */
  const blob = (d, size, bend) => size * (1 + 0.34 * bend * (d[0] ** 3 - 3 * d[0] * d[1] ** 2 + 0.7 * d[2] * (5 * d[2] ** 2 - 3) / 2));
  const depth = (p, size, bend) => { const l = norm(p); return l - blob(l > 1e-9 ? scale(p, 1 / l) : [0, 0, 1], size, bend); };
  const chargesOf = s => SETS[s.set].map((q, i) => ({ q, at: i ? SECOND : [s.qx, s.qy, s.qz] }));
  /* E = sum of q r / |r|^3, so each unit charge sends out a flux of 4 pi. */
  const fieldOf = charges => (x, y, z) => charges.reduce((sum, { q, at }) => { const r = sub([x, y, z], at); return add(sum, scale(r, q / Math.max(1e-9, norm(r) ** 3))); }, zero);
  /* Directions spread evenly over the sphere. */
  const fan = n => range(n, i => { const z = 1 - (2 * i + 1) / n; const a = i * Math.PI * (3 - Math.sqrt(5)); const r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z]; });
  /* Follows the field from a charge. For two opposite charges the second half is the mirror image of the first,
     because the plane halfway between them is a plane of symmetry. */
  function traceLine(charges, from, dir) {
    if (charges.length === 1) return range(61, i => add(from, scale(dir, 0.02 + i * (FAR + 2.6) / 60)));
    const E = fieldOf(charges);
    const heading = (x, y, z) => unit(E(x, y, z));
    const mirror = charges[1].q < 0;
    const axis = unit(sub(charges[1].at, charges[0].at));
    const middle = scale(add(charges[0].at, charges[1].at), 0.5);
    const side = p => dot(sub(p, middle), axis);
    const points = [from];
    let p = add(from, scale(dir, 0.03));
    for (let i = 0; i < 900; i++) {
      points.push(p);
      if (norm(p) > (mirror ? 60 : FAR + 1)) break;
      const near = Math.min(...charges.map(c => norm(sub(p, c.at))));
      const q = advance(heading, p, clamp(0.12 * near, 0.015, mirror ? 2 : 0.12));
      if (mirror && side(q) >= 0) { const t = side(p) / (side(p) - side(q)); points.push(add(p, scale(sub(q, p), t))); break; }
      p = q;
    }
    if (!mirror) return points;
    return points.concat(points.slice().reverse().map(x => sub(x, scale(axis, 2 * side(x)))));
  }
  /* Where a path meets the surface: { at, out } with out = +1 when the path leaves. */
  function crossings(points, size, bend) {
    const out = [];
    let before = depth(points[0], size, bend);
    for (let i = 1; i < points.length; i++) {
      const now = depth(points[i], size, bend);
      if (before > 0 !== now > 0) {
        let [a, b] = [points[i - 1], points[i]];
        for (let k = 0; k < 24; k++) { const m = scale(add(a, b), 0.5); if (depth(m, size, bend) > 0 === before > 0) a = m; else b = m; }
        out.push({ at: scale(add(a, b), 0.5), out: now > 0 ? 1 : -1 });
      }
      before = now;
    }
    return out;
  }
  const picture = memo((set, qx, qy, qz, size, bend, flat) => {
    const charges = chargesOf({ set, qx, qy, qz });
    const starts = flat ? range(LINES, i => { const a = TAU * (i + 0.5) / LINES; return [Math.cos(a), Math.sin(a), 0]; }) : fan(LINES);
    const lines = charges.filter(c => c.q > 0).flatMap((c, k) => starts.map(d => traceLine(k ? [c, charges[0]] : charges, c.at, d)));
    const marks = lines.flatMap(l => crossings(l, size, bend));
    return { charges, lines, marks, net: marks.reduce((sum, m) => sum + m.out, 0) };
  });
  /* Two charges closer than this would share one spot. */
  const apart = p => { const d = sub(p, SECOND); const l = norm(d); return l < 0.3 ? add(SECOND, scale(l > 1e-6 ? unit(d) : [1, 0, 0], 0.3)) : p; };

  /* Goal solutions move the charge only when it stands on the wrong side. It leaves across the first view, so it is seen outside. */
  const SIGHT = unit([3.8, -6.6, 0]);
  const put = q => ({ qx: q[0], qy: q[1], qz: q[2] });
  function stepOutside(s) {
    const spots = range(72, i => { const d = [Math.cos(TAU * i / 72), Math.sin(TAU * i / 72), 0]; return scale(d, blob(d, s.size, s.bend) + 0.45); }).filter(q => norm(q) < 2.4 && Math.abs(dot(unit(q), SIGHT)) < 0.35);
    const far = q => norm(sub(q, [s.qx, s.qy, s.qz]));
    return Object.assign({ set: 'one' }, put(spots.reduce((a, b) => (far(b) < far(a) - 1e-9 ? b : a))));
  }
  const bendFully = s => Object.assign({ set: 'one', bend: 1 }, depth([s.qx, s.qy, s.qz], s.size, 1) < -0.15 ? {} : put([0.2, 0, 0]));
  function encloseBoth(s, set) {
    const size = [s.size, 1.4, 1.9].find(r => r >= s.size && depth(SECOND, r, s.bend) < -0.15);
    const q = [s.qx, s.qy, s.qz];
    return Object.assign({ set, size }, depth(q, size, s.bend) < -0.15 && norm(sub(q, SECOND)) > 0.5 ? {} : put([0.6, -0.4, 0]));
  }

  const gauss = {
    id: 'lab.gauss',
    kind: '3d',
    title: 'Counting what leaves a closed surface',
    tags: ['vector calculus', 'divergence theorem', 'gauss law', 'flux', 'inverse-square field'],
    params: {
      set: { default: 'one', options: Object.keys(SETS) },
      qx: { default: 0.6, min: -2.4, max: 2.4 }, qy: { default: -0.4, min: -2.4, max: 2.4 }, qz: { default: 0, min: -1.8, max: 1.8 },
      size: { default: 1.4, min: 0.8, max: 1.9, step: 0.05 }, bend: { default: 0.3, min: 0, max: 1, step: 0.02 }
    },
    controls: [
      { type: 'slider', key: 'bend', label: 'Bend the surface', format: v => `${Math.round(100 * v)}%`, animate: null },
      { type: 'slider', key: 'size', label: 'Size', format: v => tidy(v), animate: null },
      { type: 'segmented', key: 'set', label: 'Charges', options: [{ value: 'one', label: 'One' }, { value: 'two', label: 'Two equal' }, { value: 'dipole', label: 'Two opposite' }] }
    ],
    derive(s) {
      const charges = chargesOf(s);
      const gaps = charges.map(c => depth(c.at, s.size, s.bend));
      const inside = gaps.filter(g => g < 0).length;
      const enclosed = charges.reduce((sum, c, i) => sum + (gaps[i] < 0 ? c.q : 0), 0);
      /* On the surface itself the field is infinite, so the flux has no value there. */
      return { inside, enclosed, touching: gaps.some(g => Math.abs(g) < 0.015), flux: 4 * Math.PI * enclosed };
    },
    readout: [
      { label: 'Charge inside', value: s => (s.touching ? 'on the surface' : tidy(s.enclosed, 0)) },
      { label: 'Lines out minus lines in', value: s => (s.touching ? '\u2013' : tidy(LINES * s.enclosed, 0)) },
      { label: 'Flux', value: s => (s.touching ? 'undefined' : `$${s.enclosed === 0 ? '0' : `4\\pi\\cdot ${s.enclosed}`}$ = ${tidy(s.flux)}`) }
    ],
    describe: s => `A closed surface${s.bend > 0.02 ? ` bent ${Math.round(100 * s.bend)} percent away from a sphere` : ' in the shape of a sphere'} and ${{ one: 'one unit charge', two: 'two equal unit charges', dipole: 'a positive and a negative unit charge' }[s.set]}. The movable charge is at ${listOf([s.qx, s.qy, s.qz])}. ${s.touching ? 'A charge lies on the surface, so the flux is undefined.' : `The surface holds a total charge of ${tidy(s.enclosed, 0)}. The flux through it is ${tidy(s.flux)}, and ${LINES} field lines stand for each unit of charge.`}`,
    goals: {
      outside: { prompt: 'Move the charge until the flux drops to zero.', check: s => s.set === 'one' && !s.touching && s.inside === 0, solution: stepOutside },
      bend: { prompt: 'Bend the surface as far as it goes and keep the flux the same.', check: s => s.bend >= 0.95 && !s.touching && s.enclosed === 1, solution: bendFully },
      two: { prompt: 'Double the flux.', check: s => !s.touching && s.enclosed === 2, solution: s => encloseBoth(s, 'two') },
      cancel: { prompt: 'Enclose two charges and still get zero flux.', check: s => !s.touching && s.inside === 2 && s.enclosed === 0, solution: s => encloseBoth(s, 'dipole') }
    },
    camera: { position: [3.8, -6.6, 3.4], fov: 26, target: [0, 0, 0], fit: 2.62 },
    floor: { z: -2.2, step: 1, reach: 4.8, range: 3.6 },
    build({ THREE, kit }) {
      const see = s => picture(s.set, round(s.qx, 0.001), round(s.qy, 0.001), round(s.qz, 0.001), round(s.size, 0.001), round(s.bend, 0.001), false);
      const all = ['set', 'qx', 'qy', 'qz', 'size', 'bend'];
      kit.parametric((a, v, s) => { const d = [Math.sin(v) * Math.cos(a), Math.sin(v) * Math.sin(a), Math.cos(v)]; return scale(d, blob(d, s.size, s.bend)); },
        { v: [0.002, Math.PI - 0.002], segments: [96, 56], wrapU: true, flip: true, hue: 'iris', opacity: 0.42, lines: [16, 8], deps: ['size', 'bend'], key: true });
      const shown = s => see(s).lines.flatMap(l => l.slice(1).map((p, i) => [l[i], p]).filter(([a, b]) => norm(a) < FAR && norm(b) < FAR));
      kit.segments(shown, { hue: 'cobalt', width: 1.8, deps: all });
      /* A small head on each line, just before it leaves the picture or halfway along it. */
      arrowCloud(THREE, kit, s => see(s).lines.map(l => {
        const i = l.findIndex(p => norm(p) > FAR - 0.15);
        const k = i > 1 ? i : Math.floor(l.length / 2);
        const d = unit(sub(l[k], l[k - 1]));
        return [sub(l[k - 1], scale(d, 0.16)), l[k - 1]];
      }), { hue: 'cobalt', width: 1.35, deps: all, capacity: 2 * LINES });
      kit.points(s => see(s).marks.filter(m => m.out > 0).map(m => m.at), { hue: 'persimmon', size: 0.95, deps: all });
      kit.points(s => see(s).marks.filter(m => m.out < 0).map(m => m.at), { hue: 'teal', size: 0.95, deps: all });
      [0, 1].forEach(i => {
        const c = s => chargesOf(s)[i];
        const show = s => i === 0 || s.set !== 'one';
        kit.sphere({ center: s => (c(s) || { at: SECOND }).at, radius: 0.13, hue: s => ((c(s) || { q: 1 }).q > 0 ? 'marigold' : 'ink'), show });
        kit.label(s => (c(s) || { at: SECOND }).at, s => ((c(s) || { q: 1 }).q > 0 ? '+1' : '-1'), { hue: 'ink', prefer: i ? 'w' : 'e', gap: 17, priority: 5, show, occlude: false });
      });
      kit.handle({
        at: s => [s.qx, s.qy, s.qz], plane: 'auto', step: 0.1, hue: 'marigold', label: 'Movable charge', value: s => listOf([s.qx, s.qy, s.qz]),
        to(p, s) {
          const [x, y, z] = s.set === 'one' ? p : apart(p);
          return { qx: round(clamp(x, -2.4, 2.4), 0.02), qy: round(clamp(y, -2.4, 2.4), 0.02), qz: round(clamp(z, -1.8, 1.8), 0.02) };
        }
      });
      return {};
    },
    view: { x: [-3, 3], y: [-2.3, 2.3] },
    fallback(fig) {
      /* The level cut z = 0. The movable charge stays in this plane. */
      const see = s => picture(s.set, round(s.qx, 0.001), round(s.qy, 0.001), 0, round(s.size, 0.001), round(s.bend, 0.001), true);
      fig.polygon(s => range(120, i => { const a = TAU * i / 120; const d = [Math.cos(a), Math.sin(a), 0]; const r = blob(d, s.size, s.bend); return [r * d[0], r * d[1]]; }), { hue: 'iris', fill: true, stroke: 'hue', width: 3 });
      range(2 * LINES, i => fig.polyline(s => { const l = see(s).lines[i]; const end = l ? l.findIndex(p => norm(p) > 6) : -1; return l ? (end > 0 ? l.slice(0, end) : l).map(p => [p[0], p[1]]) : []; }, { hue: 'cobalt', width: 1.5, show: s => i < see(s).lines.length }));
      fig.dots(s => see(s).marks.map(m => ({ x: m.at[0], y: m.at[1], hue: m.out > 0 ? 'persimmon' : 'teal' })), { r: 4.5 });
      fig.point(s => [s.qx, s.qy], { hue: 'marigold', r: 7 });
      fig.label(s => [s.qx, s.qy], '+1', { prefer: 'e', r: 18, priority: 4 });
      fig.point([SECOND[0], SECOND[1]], { hue: s => (s.set === 'dipole' ? 'ink' : 'marigold'), r: 7, show: s => s.set !== 'one' });
      fig.label([SECOND[0], SECOND[1]], s => (s.set === 'dipole' ? '-1' : '+1'), { prefer: 'w', priority: 4, show: s => s.set !== 'one' });
      fig.handle({ at: s => [s.qx, s.qy], to: (q, s) => { const p = s.set === 'one' ? q : apart([q[0], q[1], 0]); return { qx: p[0], qy: p[1], qz: 0 }; }, step: 0.1, hue: 'marigold', name: 'Movable charge' });
    }
  };

  const _math = {
    FLOWS, divergence, curl, expm, deform, determinant, advance, fluxThrough, SPINS, membrane, throughMembrane, aroundRim, RIM,
    blob, depth, chargesOf, fieldOf, traceLine, crossings, picture, LINES, SECOND
  };

  const definitions = [vectorField, stokes, gauss];
  if (root.MathWidgets && root.MathWidgets.register) definitions.forEach(d => root.MathWidgets.register(d));

  root.FieldLabs = { definitions, _math };
})(typeof window !== 'undefined' ? window : globalThis);
