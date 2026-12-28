/* 3D labs for calculus: slopes, volumes, space curves, densities, constraints, and limits.
   See docs/widget-sdk.md section 4. z points up in every lab. Spherical coordinates are (rho, phi, theta) with phi measured from the z axis. */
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

  /* ---------- Numbers in text ---------- */
  const digits = (x, d = 2) => (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d);
  const tidy = (x, d = 2) => digits(x, d).replace('-', '\u2212');
  const matrixTex = rows => String.raw`\begin{pmatrix}` + rows.map(r => r.map(x => digits(x, 1)).join('&')).join(String.raw`\\`) + String.raw`\end{pmatrix}`;

  /* ---------- Quadrature ---------- */
  /* Gauss-Legendre nodes and weights on [-1, 1]. */
  const rules = new Map();
  function gauss(n) {
    if (rules.has(n)) return rules.get(n);
    const rule = range(n, i => {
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
      return [x, 2 / ((1 - x * x) * slope * slope)];
    });
    rules.set(n, rule);
    return rule;
  }
  const integrate = (f, a, b, n = 40) => gauss(n).reduce((sum, [x, w]) => sum + w * f((a + b) / 2 + x * (b - a) / 2), 0) * (b - a) / 2;

  /* Keeps the latest few results of a pure function of its arguments. */
  function memo(f, size = 40) {
    const cache = new Map();
    return (...args) => {
      const key = args.join('|');
      if (!cache.has(key)) { if (cache.size >= size) cache.clear(); cache.set(key, f(...args)); }
      return cache.get(key);
    };
  }

  /* Walks along at(t) from near to far and returns the first point where gap changes sign. A line of sight that misses
     the surface gives its closest approach, so a knob stops at the visible edge and stays under the pointer. */
  function firstMeeting(at, gap, near, far, n = 160) {
    const value = t => gap(at(t));
    const step = (far - near) / n;
    let a = near;
    let ga = value(a);
    let best = [Math.abs(ga), a];
    for (let i = 1; i <= n; i++) {
      let b = near + step * i;
      const gb = value(b);
      if (ga > 0 !== gb > 0) {
        for (let k = 0; k < 50; k++) { const m = (a + b) / 2; if (value(m) > 0 === ga > 0) a = m; else b = m; }
        return at((a + b) / 2);
      }
      if (Math.abs(gb) < best[0]) best = [Math.abs(gb), b];
      a = b;
      ga = gb;
    }
    let [lo, hi] = [Math.max(near, best[1] - step), Math.min(far, best[1] + step)];
    for (let k = 0; k < 40; k++) { const [p, q] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3]; if (Math.abs(value(p)) < Math.abs(value(q))) hi = q; else lo = p; }
    return at((lo + hi) / 2);
  }
  /* The point of z = f(x, y) on the line of sight from `eye` through `target`, or null when the line misses the whole box. */
  function hitSurface(eye, target, f, [x0, x1], [y0, y1]) {
    const dir = unit(sub(target, eye));
    let near = 0;
    let far = Infinity;
    [[eye[0], dir[0], x0, x1], [eye[1], dir[1], y0, y1]].forEach(([o, d, lo, hi]) => {
      if (Math.abs(d) < 1e-12) { if (o < lo || o > hi) far = -1; return; }
      const [a, b] = [(lo - o) / d, (hi - o) / d];
      near = Math.max(near, Math.min(a, b));
      far = Math.min(far, Math.max(a, b));
    });
    if (!(far > near) || !Number.isFinite(far)) return null;
    return firstMeeting(t => add(eye, scale(dir, t)), p => p[2] - f(p[0], p[1]), near, far);
  }
  /* A knob that rides on the graph of f. The pointer picks the surface point under it; arrow keys move along x and y. */
  function rideSurface(kit, lab, o) {
    const at = s => { const [x, y] = o.xy(s); return [x, y, o.f(x, y, s)]; };
    return kit.handle(Object.assign({}, o, {
      at,
      plane: s => ({ point: at(s), normal: [0, 0, 1] }),
      to(p, s, via) {
        const q = via === 'keys' ? p : hitSurface(lab.eye, p, (x, y) => o.f(x, y, s), o.x, o.y);
        return q ? o.move([clamp(q[0], ...o.x), clamp(q[1], ...o.y)], s) : {};
      }
    }));
  }

  /* Level curves of f as pairs of points, cut off outside a disc or left whole. `lift(x, y)` gives their height. */
  function levelLines(f, { x, y, levels, count = 10, radius = Infinity, lift = () => 0, n = 60 }) {
    const { isolines, niceLevels } = root.Lab3D._math;
    const X = i => mix(x[0], x[1], i / n);
    const Y = j => mix(y[0], y[1], j / n);
    const z = new Float64Array((n + 1) * (n + 1));
    let lo = Infinity;
    let hi = -Infinity;
    for (let j = 0; j <= n; j++) {
      for (let i = 0; i <= n; i++) {
        const v = f(X(i), Y(j));
        z[j * (n + 1) + i] = v;
        if (Math.hypot(X(i), Y(j)) <= radius) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      }
    }
    const out = [];
    isolines(z, n, n, levels || niceLevels(lo, hi, count), (ax, ay, bx, by) => {
      let a = [X(ax), Y(ay)];
      let b = [X(bx), Y(by)];
      const outside = p => Math.hypot(p[0], p[1]) > radius;
      if (outside(a) && outside(b)) return;
      if (outside(a) !== outside(b)) {
        let [inner, outer] = outside(a) ? [b, a] : [a, b];
        for (let k = 0; k < 24; k++) { const m = [(inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2]; if (outside(m)) outer = m; else inner = m; }
        if (outside(a)) a = inner; else b = inner;
      }
      out.push([[a[0], a[1], lift(...a)], [b[0], b[1], lift(...b)]]);
    });
    return out;
  }
  const ring = (r, z, n = 96) => range(n, i => [r * Math.cos(TAU * i / n), r * Math.sin(TAU * i / n), z]);
  /* Parallel projection for the 2D fallbacks. */
  const projector = (yaw, lift) => {
    const [cy, sy, cl, sl] = [Math.cos(yaw * DEG), Math.sin(yaw * DEG), Math.cos(lift * DEG), Math.sin(lift * DEG)];
    return p => [p[0] * cy - p[1] * sy, (p[0] * sy + p[1] * cy) * sl + p[2] * cl];
  };

  /* ================= Tangent plane ================= */
  const SPAN = [-2, 2];
  const REACH = [-1.8, 1.8];
  const GRAPHS = {
    hill: { label: 'Hill', f: (x, y) => 1 + 1.9 * Math.exp(-(x * x + y * y) / 2.4), grad: (x, y) => { const k = -1.9 / 1.2 * Math.exp(-(x * x + y * y) / 2.4); return [k * x, k * y]; } },
    bowl: { label: 'Bowl', f: (x, y) => 1 + 0.25 * (x * x + y * y), grad: (x, y) => [0.5 * x, 0.5 * y] },
    saddle: { label: 'Saddle', f: (x, y) => 2 + 0.25 * (x * x - y * y), grad: (x, y) => [0.5 * x, -0.5 * y] },
    waves: { label: 'Waves', f: (x, y) => 1.9 + 0.55 * Math.sin(1.4 * x) * Math.cos(1.1 * y), grad: (x, y) => [0.77 * Math.cos(1.4 * x) * Math.cos(1.1 * y), -0.605 * Math.sin(1.4 * x) * Math.sin(1.1 * y)] }
  };
  /* Largest steepness over the square the point can reach. */
  const steepestOf = memo(name => {
    let best = 0;
    for (let i = 0; i <= 72; i++) for (let j = 0; j <= 72; j++) best = Math.max(best, Math.hypot(...GRAPHS[name].grad(REACH[0] + i * 0.05, REACH[0] + j * 0.05)));
    return best;
  });

  /* Goal solution: the nearest place on the grid whose slopes pass the test. */
  const spotWhere = ok => s => {
    const { grad } = GRAPHS[s.surface];
    const grid = range(73, i => round(REACH[0] + 0.05 * i, 0.05));
    const spots = grid.flatMap(px => grid.map(py => ({ px, py }))).filter(q => ok(...grad(q.px, q.py), steepestOf(s.surface)));
    const far = q => Math.hypot(q.px - s.px, q.py - s.py);
    return spots.reduce((a, b) => (far(b) < far(a) - 1e-9 ? b : a));
  };

  const tangentPlane = {
    id: 'lab.tangent-plane',
    kind: '3d',
    title: 'A flat plane that touches a surface',
    tags: ['multivariable calculus', 'partial derivatives', 'tangent plane', 'gradient'],
    params: {
      surface: { default: 'hill', options: Object.keys(GRAPHS) },
      px: { default: 0.5, min: REACH[0], max: REACH[1], step: 0.05 },
      py: { default: -0.4, min: REACH[0], max: REACH[1], step: 0.05 },
      slices: { default: true }, plane: { default: true }, gradient: { default: true }
    },
    controls: [
      { type: 'segmented', key: 'surface', label: 'Surface', options: Object.keys(GRAPHS).map(value => ({ value, label: GRAPHS[value].label })) },
      { type: 'toggle', key: 'slices', label: 'Slices' },
      { type: 'toggle', key: 'plane', label: 'Tangent plane' }
    ],
    derive(s) {
      const g = GRAPHS[s.surface];
      const [slopeX, slopeY] = g.grad(s.px, s.py);
      return { height: g.f(s.px, s.py), slopeX, slopeY, steepness: Math.hypot(slopeX, slopeY), steepest: steepestOf(s.surface) };
    },
    readout: [
      { label: 'Height', value: s => tidy(s.height) },
      { label: '$f_x$', hue: 'persimmon', value: s => tidy(s.slopeX) },
      { label: '$f_y$', hue: 'teal', value: s => tidy(s.slopeY) },
      { label: 'Steepness $|\\nabla f|$', value: s => tidy(s.steepness), show: s => s.gradient }
    ],
    describe: s => `The surface called ${GRAPHS[s.surface].label.toLowerCase()} with a plane touching it at x ${tidy(s.px)}, y ${tidy(s.py)}, height ${tidy(s.height)}. The slope is ${tidy(s.slopeX)} in the x direction and ${tidy(s.slopeY)} in the y direction.${s.steepness < 0.005 ? ` The plane is level${s.gradient ? ' and the gradient is zero' : ''}.` : s.gradient ? ` On the map below, the gradient has length ${tidy(s.steepness)} and points uphill.` : ''}`,
    goals: {
      level: { prompt: 'Find a point where the tangent plane is level.', check: s => s.steepness < 0.05, solution: spotWhere((x, y) => Math.hypot(x, y) < 0.025) },
      steepest: { prompt: 'Find the steepest point you can reach.', check: s => s.steepness > 0.985 * s.steepest, solution: spotWhere((x, y, most) => Math.hypot(x, y) > 0.995 * most) },
      oneWay: { prompt: 'Find a point where the surface climbs in the y direction and is level in the x direction.', check: s => Math.abs(s.slopeX) < 0.03 && s.slopeY > 0.2, solution: spotWhere((x, y) => Math.abs(x) < 0.01 && y > 0.35) },
      diagonal: { prompt: 'Make both slopes equal and positive, so the gradient points along the diagonal.', check: s => s.slopeX > 0.15 && Math.abs(s.slopeX - s.slopeY) < 0.03, solution: spotWhere((x, y) => x > 0.22 && Math.abs(x - y) < 0.012) }
    },
    camera: { position: [4.4, -6.6, 5.4], fov: 26, target: [0, 0, 1.28], fit: 3 },
    floor: { lines: false, reach: 5, range: 3.4 },
    build({ kit, lab }) {
      const f = (x, y, s) => GRAPHS[s.surface].f(x, y);
      const at = s => [s.px, s.py, s.height];
      kit.surface(f, { x: SPAN, y: SPAN, hue: 'cobalt', opacity: 0.7, deps: ['surface'] });
      /* The map on the floor: the same level curves seen from above. */
      kit.segments(s => levelLines(GRAPHS[s.surface].f, { x: SPAN, y: SPAN }), { hue: 'cobalt', tone: 'mute', width: 1.3, deps: ['surface'] });
      kit.polyline([[-2, -2, 0], [2, -2, 0], [2, 2, 0], [-2, 2, 0]], { closed: true, hue: 'muted', tone: 'mute', width: 1.5 });
      const along = (s, k) => range(61, i => { const t = mix(-2, 2, i / 60); return k ? [s.px, t, f(s.px, t, s) + 0.004] : [t, s.py, f(t, s.py, s) + 0.004]; });
      const side = [s => unit([1, 0, s.slopeX]), s => unit([0, 1, s.slopeY])];
      kit.plane({ point: at, normal: s => unit([-s.slopeX, -s.slopeY, 1]), axes: s => side.map(d => d(s)), size: [1.7, 1.7], hue: 'marigold', opacity: 0.3, edgeTone: 'edge', show: s => s.plane });
      ['persimmon', 'teal'].forEach((hue, k) => {
        kit.polyline(s => along(s, k), { hue, tone: 'pure', width: 2.6, show: s => s.slices });
        kit.segments(s => [[add(at(s), scale(side[k](s), -0.85)), add(at(s), scale(side[k](s), 0.85))]], { hue, width: 4.2, show: s => s.plane });
        kit.label(s => add(at(s), scale(side[k](s), 0.95)), s => `f_${'xy'[k]}=${digits(k ? s.slopeY : s.slopeX)}`, { hue, prefer: k ? 'n' : 'e', priority: 4, show: s => s.plane, occlude: false });
      });
      kit.segments(s => [[at(s), [s.px, s.py, 0]]], { hue: 'muted', width: 1.6, dash: [0.07, 0.06] });
      const flat = s => s.steepness < 0.02;
      kit.points(s => [[s.px, s.py, 0]], { hue: 'ink', size: 0.8 });
      kit.arrow({ from: s => [s.px, s.py, 0.02], to: s => [s.px + 0.95 * s.slopeX, s.py + 0.95 * s.slopeY, 0.02], hue: 'ink', width: 1.1, key: true, show: s => s.gradient && !flat(s) });
      kit.label(s => [s.px + 0.95 * s.slopeX, s.py + 0.95 * s.slopeY, 0], s => (flat(s) ? String.raw`\nabla f=\mathbf 0` : String.raw`\nabla f`), { hue: 'ink', prefer: 's', priority: 3, show: s => s.gradient, occlude: false });
      rideSurface(kit, lab, {
        f, x: REACH, y: REACH, xy: s => [s.px, s.py], move: ([x, y]) => ({ px: round(x, 0.05), py: round(y, 0.05) }),
        step: 0.05, hue: 'marigold', label: 'Point of contact', value: s => `x ${tidy(s.px)}, y ${tidy(s.py)}`
      });
      return {};
    },
    view: { x: [-2.6, 2.6], y: [-2.1, 2.1] },
    fallback(fig) {
      const f = (x, y, s) => GRAPHS[s.surface].f(x, y);
      fig.contour(f, range(14, i => 1 + 0.15 * i), { hue: 'cobalt', width: 1.4, opacity: 0.7 });
      /* The plane seen from above: straight, evenly spaced level lines that agree with the surface near the point. */
      fig.circle(s => [s.px, s.py], 0.75, { hue: 'marigold', fill: true, stroke: 'hue', width: 1.6, show: s => s.plane });
      const chord = (s, i) => {
        const d = (1 + 0.15 * i - s.height) / Math.max(1e-6, s.steepness);
        if (!(Math.abs(d) < 0.74)) return null;
        const [ux, uy] = [s.slopeX / s.steepness, s.slopeY / s.steepness];
        const l = Math.sqrt(0.75 ** 2 - d * d);
        return [[s.px + d * ux - l * uy, s.py + d * uy + l * ux], [s.px + d * ux + l * uy, s.py + d * uy - l * ux]];
      };
      range(14, i => fig.polyline(s => chord(s, i) || [], { hue: 'marigold', width: 2.2, show: s => s.plane && !!chord(s, i) }));
      fig.segment(s => [-2.6, s.py], s => [2.6, s.py], { hue: 'persimmon', dash: true, width: 1.6, show: s => s.slices });
      fig.segment(s => [s.px, -2.1], s => [s.px, 2.1], { hue: 'teal', dash: true, width: 1.6, show: s => s.slices });
      fig.vector(s => [s.px, s.py], s => [s.px + 0.95 * s.slopeX, s.py + 0.95 * s.slopeY], { hue: 'ink', label: String.raw`\nabla f`, show: s => s.gradient && s.steepness > 0.02 });
      fig.handle({ x: 'px', y: 'py', snap: 0.05, hue: 'marigold', name: 'Point of contact' });
    }
  };

  /* ================= Critical points ================= */
  const DISC = 1.7;
  const quadratic = (a, b, c) => (x, y) => (a * x * x + 2 * b * x * y + c * y * y) / 2;
  /* Eigenvalues of the Hessian (a, b; b, c), larger first, with unit eigenvectors. */
  function hessianEigen(a, b, c) {
    const m = (a + c) / 2;
    const r = Math.hypot((a - c) / 2, b);
    const turn = r < 1e-12 ? 0 : 0.5 * Math.atan2(2 * b, a - c);
    return [{ value: m + r, dir: [Math.cos(turn), Math.sin(turn)] }, { value: m - r, dir: [-Math.sin(turn), Math.cos(turn)] }];
  }
  function classify(a, b, c) {
    const det = a * c - b * b;
    if (Math.abs(det) < 5e-3) return Math.abs(a + c) < 5e-3 ? 'flat' : 'trough';
    return det < 0 ? 'saddle' : a > 0 ? 'minimum' : 'maximum';
  }
  /* Steepest descent x' = -H x is solved exactly in the eigenbasis. The ball stops at the rim. */
  function descend(a, b, c, start, time, radius = DISC) {
    const parts = hessianEigen(a, b, c).map(e => ({ e, k: start[0] * e.dir[0] + start[1] * e.dir[1] }));
    const at = t => parts.reduce((p, { e, k }) => { const w = k * Math.exp(-e.value * t); return [p[0] + w * e.dir[0], p[1] + w * e.dir[1]]; }, [0, 0]);
    const out = t => Math.hypot(...at(t)) > radius;
    if (!out(time)) return { at: at(time), time, left: false, path: t => at(t) };
    /* The squared distance is a sum of exponentials, so it is convex in t and leaves the disc once. */
    let [lo, hi] = [0, time];
    for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (out(m)) hi = m; else lo = m; }
    return { at: at(lo), time: lo, left: true, path: t => at(t) };
  }
  const KINDS = { minimum: 'Minimum', maximum: 'Maximum', saddle: 'Saddle', trough: 'Undecided', flat: 'Undecided' };
  const ROLL = 7;

  /* Goal solutions change as few of the three derivatives as they can. */
  function toSaddle(s) { const a = Math.abs(s.a) < 0.2 ? 0.8 : s.a; return { a, c: a > 0 ? -0.6 : 0.6 }; }
  function toHiddenSaddle(s) {
    const [a, c] = [s.a, s.c].map(q => (q < 0.2 ? 0.5 : Math.min(q, 0.8)));
    const [p, q] = s.a * s.c <= 0.64 && s.a >= 0.2 && s.c >= 0.2 ? [s.a, s.c] : [a, c];
    return { a: p, c: q, b: (s.b < 0 ? -1 : 1) * Math.min(1, round(Math.sqrt(p * q) + 0.2, 0.1)) };
  }
  const toRest = s => (s.type === 'minimum' && Math.hypot(...descend(s.a, s.b, s.c, [s.bx, s.by], ROLL).at) < 0.06 ? { t: 1 } : { a: 0.9, c: 0.6, b: 0, t: 1 });

  const criticalPoints = {
    id: 'lab.critical-points',
    kind: '3d',
    title: 'What kind of level point?',
    tags: ['multivariable calculus', 'critical points', 'hessian', 'second derivative test', 'saddle point'],
    params: {
      a: { default: 0.9, min: -1, max: 1, step: 0.1 }, c: { default: 0.5, min: -1, max: 1, step: 0.1 }, b: { default: 0, min: -1, max: 1, step: 0.1 },
      bx: { default: 0.9, min: -1.6, max: 1.6 }, by: { default: -1, min: -1.6, max: 1.6 },
      t: { default: 0, min: 0, max: 1 },
      test: { default: true, label: 'Show the Hessian, its determinant, and its eigenvalues' }
    },
    controls: [
      { type: 'slider', key: 'a', label: '$f_{xx}$', format: v => tidy(v, 1), animate: null },
      { type: 'slider', key: 'c', label: '$f_{yy}$', format: v => tidy(v, 1), animate: null },
      { type: 'slider', key: 'b', label: '$f_{xy}$', format: v => tidy(v, 1), animate: null },
      { type: 'play', key: 't', label: 'Release the ball', duration: 3200 }
    ],
    derive(s) {
      const eigen = hessianEigen(s.a, s.b, s.c);
      const roll = descend(s.a, s.b, s.c, [s.bx, s.by], s.t * ROLL);
      return { det: s.a * s.c - s.b * s.b, type: classify(s.a, s.b, s.c), high: eigen[0].value, low: eigen[1].value, eigen, roll, distance: Math.hypot(...roll.at) };
    },
    readout: [
      { label: 'Hessian', value: s => `$${matrixTex([[s.a, s.b], [s.b, s.c]])}$`, show: s => s.test },
      { label: 'Determinant', value: s => tidy(s.det), show: s => s.test },
      { label: 'Level point', value: s => KINDS[s.type] }
    ],
    describe: s => `A surface that is level at its center. Second derivatives: f x x ${tidy(s.a, 1)}, f y y ${tidy(s.c, 1)}, f x y ${tidy(s.b, 1)}${s.test ? `, so the determinant is ${tidy(s.det)}. The curvature along the two main directions is ${tidy(s.high)} and ${tidy(s.low)}` : ''}. ${s.type === 'trough' || s.type === 'flat' ? 'One main curvature is zero, so the second derivative test does not decide.' : `The center is a ${s.type}${s.type === 'saddle' ? ' point' : ''}.`} ${s.t > 0.01 ? `The ball moved downhill and is ${tidy(s.distance)} from the center${s.roll.left ? ', at the rim' : ''}.` : 'A ball waits on the slope.'}`,
    goals: {
      saddle: { prompt: 'Make a saddle: up in one direction, down in the other.', check: s => s.type === 'saddle', solution: toSaddle },
      maximum: { prompt: 'Turn the center into a maximum.', check: s => s.type === 'maximum', solution: { a: -0.9, c: -0.5, b: 0 } },
      hidden: { prompt: 'Keep $f_{xx}$ and $f_{yy}$ positive and still make a saddle.', check: s => s.a > 0.05 && s.c > 0.05 && s.type === 'saddle', solution: toHiddenSaddle },
      undecided: { prompt: 'Find a case where the determinant is zero and the test does not decide.', check: s => s.type === 'trough', solution: s => ({ a: Math.abs(s.a) < 0.2 ? 0.8 : s.a, c: 0, b: 0 }) },
      settle: { prompt: 'Release the ball so that it settles at the center.', check: s => s.t > 0.9 && s.distance < 0.12, solution: toRest }
    },
    camera: { position: [4.2, -6.4, 4.6], fov: 26, target: s => [0, 0, (Math.max(0, s.high) + Math.min(0, s.low)) * DISC * DISC / 4 - 0.15], fit: 2.75 },
    floor: { lines: false, z: s => Math.min(-0.55, Math.min(0, s.low) * DISC * DISC / 2 - 0.35), reach: 4.4, range: 3 },
    build({ kit, lab }) {
      const f = (x, y, s) => quadratic(s.a, s.b, s.c)(x, y);
      const shape = ['a', 'b', 'c'];
      kit.parametric((u, r, s) => { const [x, y] = [r * Math.cos(u), r * Math.sin(u)]; return [x, y, f(x, y, s)]; }, { v: [0, DISC], segments: [96, 24], wrapU: true, hue: 'cobalt', opacity: 0.86, deps: shape });
      kit.polyline(s => ring(DISC, 0, 120).map(([x, y]) => [x, y, f(x, y, s)]), { closed: true, hue: 'cobalt', tone: 'edge', width: 2, deps: shape });
      kit.segments(s => levelLines(quadratic(s.a, s.b, s.c), { x: [-DISC, DISC], y: [-DISC, DISC], radius: DISC, count: 9, lift: (x, y) => f(x, y, s) + 0.004 }), { hue: 'cobalt', tone: 'edge', width: 1.1, deps: shape });
      /* The two main directions, colored by the way they bend. The label carries the sign. */
      const bend = v => (v > 0.02 ? 'persimmon' : v < -0.02 ? 'teal' : 'ink');
      [0, 1].forEach(k => {
        const curve = (s, q) => { const [x, y] = scale([...s.eigen[k].dir, 0], q); return [x, y, f(x, y, s) + 0.012]; };
        kit.polyline(s => range(49, i => curve(s, mix(-DISC, DISC, i / 48))), { hue: s => bend(s.eigen[k].value), width: 4, deps: shape });
        kit.label(s => { const d = s.eigen[k].dir; return curve(s, (k ? d[0] - d[1] : d[0]) >= 0 ? DISC : -DISC); }, s => `\\lambda_${k + 1}=${digits(s.eigen[k].value)}`, { hue: s => bend(s.eigen[k].value), prefer: k ? 'w' : 'e', priority: 4, occlude: false, show: s => s.test });
      });
      const rest = ([x, y], s, r) => { const n = unit([-(s.a * x + s.b * y), -(s.b * x + s.c * y), 1]); return add([x, y, f(x, y, s)], scale(n, r)); };
      kit.polyline(s => range(61, i => { const p = s.roll.path(s.roll.time * i / 60); return rest(p, s, 0.02); }), { hue: 'ink', width: 2.6, dash: [0.07, 0.05], show: s => s.t > 0.005 });
      kit.sphere({ center: s => rest(s.roll.at, s, 0.12), radius: 0.12, hue: 'marigold', key: true, show: s => s.t > 0.001 });
      rideSurface(kit, lab, {
        f, x: [-1.6, 1.6], y: [-1.6, 1.6], xy: s => [s.bx, s.by],
        move([x, y]) { const k = Math.min(1, 1.6 / (Math.hypot(x, y) || 1)); return { bx: round(x * k, 0.02), by: round(y * k, 0.02), t: 0 }; },
        step: 0.1, hue: 'marigold', label: 'Start of the ball', value: s => `x ${tidy(s.bx)}, y ${tidy(s.by)}`
      });
      return {};
    },
    view: { x: [-2.4, 2.4], y: [-1.85, 1.85] },
    fallback(fig) {
      fig.heat((x, y, s) => quadratic(s.a, s.b, s.c)(x, y), { hue: 'persimmon', hueBelow: 'teal', opacity: 0.35 });
      fig.circle([0, 0], DISC, { hue: 'muted', dash: true, width: 1.6 });
      fig.contour((x, y, s) => quadratic(s.a, s.b, s.c)(x, y), range(17, i => -2 + 0.25 * i).filter(Boolean), { hue: 'cobalt', width: 1.2, opacity: 0.6 });
      [0, 1].forEach(k => {
        const end = (s, q) => [s.eigen[k].dir[0] * q, s.eigen[k].dir[1] * q];
        fig.segment(s => end(s, -DISC), s => end(s, DISC), { hue: s => (s.eigen[k].value > 0.02 ? 'persimmon' : s.eigen[k].value < -0.02 ? 'teal' : 'ink'), width: 3 });
        fig.label(s => end(s, DISC * 0.92), s => `\\lambda_${k + 1}=${digits(s.eigen[k].value)}`, { prefer: k ? 'n' : 'e', priority: 4, show: s => s.test });
      });
      fig.polyline(s => range(41, i => s.roll.path(s.roll.time * i / 40)), { hue: 'ink', dash: true, show: s => s.t > 0.005 });
      fig.point(s => s.roll.at, { hue: 'marigold', r: 7, show: s => s.t > 0.001 });
      fig.handle({ at: s => [s.bx, s.by], to: q => { const k = Math.min(1, 1.6 / (Math.hypot(...q) || 1)); return { bx: q[0] * k, by: q[1] * k, t: 0 }; }, step: 0.1, hue: 'marigold', name: 'Start of the ball' });
    }
  };

  /* ================= Double integral ================= */
  const HALF = 2;
  const ROOFS = {
    dome: { label: 'Dome', f: (x, y) => 2.4 - 0.3 * x * x - 0.2 * y * y },
    ramp: { label: 'Ramp', f: (x, y) => 1.4 + 0.35 * x + 0.15 * y },
    ripple: { label: 'Ripple', f: (x, y) => 1.4 + 0.45 * Math.sin(1.6 * x) * Math.cos(1.2 * y) + 0.15 * x }
  };
  /* Each region lies between y = lo(x) and y = hi(x). `turn(u)` spreads x so that a round side stays smooth. */
  const REGIONS = {
    square: { label: 'Square', lo: () => -HALF, hi: () => HALF, inside: () => true, edge: () => [[-2, -2], [2, -2], [2, 2], [-2, 2]] },
    disc: { label: 'Disc', lo: x => -Math.sqrt(Math.max(0, 4 - x * x)), hi: x => Math.sqrt(Math.max(0, 4 - x * x)), inside: (x, y) => x * x + y * y <= 4, edge: () => ring(2, 0, 120) },
    triangle: { label: 'Triangle', lo: () => -HALF, hi: x => 2 - 2 * Math.abs(x), inside: (x, y) => y <= 2 - 2 * Math.abs(x), edge: () => [[-2, -2], [2, -2], [0, 2]] }
  };
  const exactVolume = memo((roof, region) => {
    const { f } = ROOFS[roof];
    const { lo, hi } = REGIONS[region];
    /* x = 2 sin(a) removes the square root at the sides of the disc. The two halves meet at the tip of the triangle. */
    const half = (a0, a1) => integrate(a => { const x = HALF * Math.sin(a); return integrate(y => f(x, y), lo(x), hi(x)) * HALF * Math.cos(a); }, a0, a1);
    return half(-Math.PI / 2, 0) + half(0, Math.PI / 2);
  });
  const columnsOf = memo((roof, region, n) => {
    const { f } = ROOFS[roof];
    const w = 2 * HALF / n;
    const list = [];
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = -HALF + (i + 0.5) * w;
        const y = -HALF + (j + 0.5) * w;
        if (REGIONS[region].inside(x, y)) list.push({ x, y, h: f(x, y) });
      }
    }
    const sum = list.reduce((total, q) => total + q.h, 0) * w * w;
    /* The highlighted column stands near the front corner. */
    const pick = list.reduce((best, q) => (Math.hypot(q.x - 1, q.y + 1.5) < Math.hypot(best.x - 1, best.y + 1.5) ? q : best), list[0]);
    return { list, w, sum, pick };
  });

  /* Goal solutions: the first whole number from `from` up to `most` that passes, or the nearest one below. */
  const refine = (from, least, most, ok) => {
    const n = Math.round(from);
    return [...range(most - n + 1, i => n + i), ...range(n - least, i => n - 1 - i)].find(ok);
  };
  const columnsFor = (s, region, miss) => refine(s.n, 1, 24, n => Math.abs(columnsOf(s.roof, region, n).sum / exactVolume(s.roof, region) - 1) < miss);

  const doubleIntegral = {
    id: 'lab.double-integral',
    kind: '3d',
    title: 'Volume from thin columns',
    tags: ['multivariable calculus', 'double integral', 'volume', 'riemann sum'],
    params: {
      n: { default: 4, min: 1, max: 24, step: 1, discrete: true },
      roof: { default: 'dome', options: Object.keys(ROOFS) },
      region: { default: 'square', options: Object.keys(REGIONS) },
      sheet: { default: true },
      tag: { default: true, label: 'Label the marked column' }
    },
    controls: [
      { type: 'slider', key: 'n', label: 'Columns per side' },
      { type: 'segmented', key: 'region', label: 'Region', options: Object.keys(REGIONS).map(value => ({ value, label: REGIONS[value].label })) },
      { type: 'segmented', key: 'roof', label: 'Surface', options: Object.keys(ROOFS).map(value => ({ value, label: ROOFS[value].label })) }
    ],
    derive(s) {
      const grid = columnsOf(s.roof, s.region, Math.round(s.n));
      const exact = exactVolume(s.roof, s.region);
      return { grid, count: grid.list.length, sum: grid.sum, exact, error: Math.abs(grid.sum - exact) / exact };
    },
    readout: [
      { label: 'Columns', value: s => String(s.count) },
      { label: 'Sum of columns', value: s => tidy(s.sum, 3) },
      { label: 'Volume', value: s => tidy(s.exact, 3) },
      { label: 'Miss', value: s => `${tidy(100 * s.error, s.error < 0.001 ? 3 : 2)}%` }
    ],
    describe: s => `${s.count} upright columns over a ${s.region} fill the space under a surface. Each column is as tall as the surface above its middle. Together they hold ${tidy(s.sum, 3)}. The exact volume is ${tidy(s.exact, 3)}, so the columns miss by ${tidy(100 * s.error, 2)} percent.`,
    goals: {
      close: { prompt: 'Refine the columns until they miss the volume by less than 1 percent.', check: s => s.error < 0.01, solution: s => ({ n: columnsFor(s, s.region, 0.0065) }) },
      disc: { prompt: 'Over the disc, bring the miss below half a percent.', check: s => s.region === 'disc' && s.error < 0.005, solution: s => ({ region: 'disc', n: columnsFor(s, 'disc', 0.0045) }) },
      lucky: { prompt: 'Find a surface and a region where 4 columns already give the exact volume.', check: s => s.count === 4 && s.error < 1e-9, solution: { roof: 'ramp', region: 'square', n: 2 } }
    },
    camera: { position: [4.6, -7, 4.4], fov: 26, target: [0, 0, 0.85], fit: 3.05 },
    floor: { step: 1, reach: 5.4, range: 2.8 },
    build({ THREE, kit }) {
      const all = ['n', 'roof', 'region'];
      const roof = s => ROOFS[s.roof].f;
      columnPart(THREE, kit, s => ({ list: s.grid.list, w: s.grid.w }), { hue: 'cobalt', deps: all });
      kit.segments(s => columnEdges(s.grid.list, s.grid.w), { hue: 'cobalt', tone: 'edge', width: s => (s.n > 14 ? 0.8 : 1.3), deps: all });
      kit.solid({ box: s => [s.grid.w * 1.004, s.grid.w * 1.004, s.grid.pick.h * 1.002], at: s => [s.grid.pick.x, s.grid.pick.y, s.grid.pick.h * 0.501] }, { hue: 'marigold', key: true });
      kit.label(s => [s.grid.pick.x + s.grid.w / 2, s.grid.pick.y - s.grid.w / 2, s.grid.pick.h * 0.62], String.raw`f(x,y)\,\Delta A`, { hue: 'ink', prefer: 'e', priority: 4, occlude: false, show: s => s.tag });
      kit.parametric((a, v, s) => {
        const { lo, hi } = REGIONS[s.region];
        const x = HALF * Math.sin(a);
        const y = mix(lo(x), hi(x), v);
        return [x, y, roof(s)(x, y) + 0.006];
      }, { u: [-Math.PI / 2, Math.PI / 2], v: [0, 1], segments: [48, 24], hue: 'iris', tone: 'pure', opacity: 0.26, lines: [6, 6], shadow: false, show: s => s.sheet, deps: ['roof', 'region'] });
      const edge = lift => s => {
        const corners = REGIONS[s.region].edge();
        return corners.flatMap((p, i) => { const q = corners[(i + 1) % corners.length]; const n = corners.length > 10 ? 1 : 24; return range(n, k => { const [x, y] = [mix(p[0], q[0], k / n), mix(p[1], q[1], k / n)]; return [x, y, lift ? roof(s)(x, y) + 0.008 : 0.004]; }); });
      };
      kit.polyline(edge(true), { closed: true, hue: 'iris', width: 2.6, show: s => s.sheet, deps: ['roof', 'region'] });
      kit.polyline(edge(false), { closed: true, hue: 'iris', width: 2, deps: ['region'] });
      return {};
    },
    view: { x: [-2.9, 2.9], y: [-2.3, 2.3] },
    fallback(fig) {
      /* Seen from above: a darker tile stands for a taller column. */
      fig.tiles(s => s.grid.list.map(q => ({ x: q.x, y: q.y, w: s.grid.w, h: s.grid.w, opacity: 0.12 + 0.3 * q.h })), { hue: 'cobalt', line: 0.8, stroke: 'paper' });
      fig.tiles(s => [{ x: s.grid.pick.x, y: s.grid.pick.y, w: s.grid.w }], { hue: 'marigold' });
      fig.polygon(s => REGIONS[s.region].edge().map(p => [p[0], p[1]]), { hue: 'iris', stroke: 'hue', width: 3 });
      fig.label(s => [s.grid.pick.x, s.grid.pick.y], s => `f=${digits(s.grid.pick.h)}`, { prefer: 'e', r: 18, priority: 4, show: s => s.tag });
    }
  };
  /* Upright boxes as one instanced mesh. */
  function columnPart(THREE, kit, list, o) {
    const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5);
    const body = kit.clay(o);
    const mesh = new THREE.InstancedMesh(box, body.material, 576);
    const matrix = new THREE.Matrix4();
    mesh.frustumCulled = false;
    mesh.raycast = () => {};
    mesh.layers.enable(1);
    let seen = '';
    kit.custom(mesh, {
      resources: [box, mesh],
      update(state, time) {
        body.refresh(state, time);
        const key = o.deps.map(k => state[k]).join('|');
        if (key === seen) return;
        seen = key;
        const { list: all, w } = list(state);
        all.forEach((q, i) => mesh.setMatrixAt(i, matrix.makeScale(w, w, Math.max(1e-3, q.h)).setPosition(q.x, q.y, 0)));
        mesh.count = all.length;
        mesh.instanceMatrix.needsUpdate = true;
      },
      recolor: () => body.recolor()
    });
  }
  /* The top rim of every column, and the uprights that a lower neighbor leaves visible. */
  function columnEdges(list, w) {
    const h = w / 2;
    const out = [];
    const height = new Map(list.map(q => [`${Math.round(q.x / w * 2)},${Math.round(q.y / w * 2)}`, q.h]));
    const at = (q, i, j) => height.get(`${Math.round(q.x / w * 2) + 2 * i},${Math.round(q.y / w * 2) + 2 * j}`) || 0;
    list.forEach(q => {
      const corner = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      corner.forEach(([i, j], k) => {
        const [m, n] = corner[(k + 1) % 4];
        const e = 0.002;
        out.push([[q.x + i * h, q.y + j * h, q.h + e], [q.x + m * h, q.y + n * h, q.h + e]]);
        /* Two side faces meet here; the upright shows above the taller of the two neighbors. */
        const low = Math.max(at(q, i, 0), at(q, 0, j));
        if (q.h > low + 1e-6) out.push([[q.x + i * h, q.y + j * h, low], [q.x + i * h, q.y + j * h, q.h]]);
      });
    });
    return out;
  }

  /* ================= Solid of revolution ================= */
  const EDGE = 2;
  /* z = f(x) falls from f(0) to 0 at x = 2; `inv` gives x from z. */
  const PROFILES = {
    dome: { label: 'Dome', f: x => Math.sqrt(Math.max(0, 4 - x * x)), inv: z => Math.sqrt(Math.max(0, 4 - z * z)) },
    cone: { label: 'Cone', f: x => 2 - x, inv: z => 2 - z },
    bell: { label: 'Bell', f: x => 1 + Math.cos(Math.PI * x / 2), inv: z => 2 / Math.PI * Math.acos(clamp(z - 1, -1, 1)) }
  };
  /* Shells in the variable a with x = 2 sin(a), which keeps the vertical rim of the dome smooth. */
  const solidVolume = memo((shape, hole) => integrate(a => { const x = EDGE * Math.sin(a); return TAU * x * PROFILES[shape].f(x) * EDGE * Math.cos(a); }, Math.asin(hole / EDGE), Math.PI / 2));
  /* Washers are cut across the axis, shells around it. Both use the middle of each slice.
     A slice is the rectangle x0..x1 by z0..z1 that spins about the z axis. */
  const slicesOf = memo((shape, method, n, hole) => {
    const { f, inv } = PROFILES[shape];
    const top = f(hole);
    const rects = range(n, i => {
      if (method === 'shells') { const w = (EDGE - hole) / n; const x0 = hole + i * w; return [x0, x0 + w, 0, f(x0 + w / 2)]; }
      const w = top / n;
      return [hole, Math.max(hole, inv((i + 0.5) * w)), i * w, (i + 1) * w];
    });
    const sizes = rects.map(([x0, x1, z0, z1]) => Math.PI * (x1 * x1 - x0 * x0) * (z1 - z0));
    /* The outline of the stack, counterclockwise from the foot of the inner wall. */
    const outline = [[hole, 0]];
    if (method === 'shells') rects.slice().reverse().forEach(([x0, x1, z0, z1], i) => { if (!i) outline.push([x1, 0]); outline.push([x1, z1], [x0, z1]); });
    else rects.forEach(([, x1, z0, z1]) => outline.push([x1, z0], [x1, z1]));
    if (method !== 'shells') outline.push([hole, top]);
    return { rects, outline, sizes, sum: sizes.reduce((a, b) => a + b, 0) };
  });
  /* Points of the profile, crowded near the rim where it may be steep. t = 0 is the rim. */
  const arcX = (hole, t) => hole + (EDGE - hole) * Math.cos(Math.PI * t / 2);
  const SKIN = 90;
  /* Two points close to each corner keep flat faces flat after normals are averaged. */
  function bevel(corners, closed) {
    const out = [];
    for (let i = 0; i < corners.length - (closed ? 0 : 1); i++) {
      const [p, q] = [corners[i], corners[(i + 1) % corners.length]];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const e = Math.min(0.004 / l, 0.2);
      out.push([mix(p[0], q[0], e), mix(p[1], q[1], e)], [mix(q[0], p[0], e), mix(q[1], p[1], e)]);
    }
    return out;
  }
  const skinOf = memo((shape, method, n, hole) => {
    const { f } = PROFILES[shape];
    const wall = hole > 1e-3;
    if (method !== 'solid') {
      const { outline } = slicesOf(shape, method, n, hole);
      return bevel(outline, wall);
    }
    const curve = range(41, i => { const x = arcX(hole, i / 40); return [x, f(x)]; });
    return bevel([[hole, 0], [EDGE, 0]]).concat(curve, wall ? bevel([[hole, f(hole)], [hole, 0]]) : []);
  });
  const spin = ([x, z], a) => [Math.max(x, 0.002) * Math.cos(a), Math.max(x, 0.002) * Math.sin(a), z];
  const sliceTex = s => (s.method === 'shells' ? String.raw`2\pi x\,f(x)\,\Delta x` : s.hole > 0.01 ? String.raw`\pi(R^2-r^2)\,\Delta z` : String.raw`\pi R^2\,\Delta z`);

  /* Goal solution: more slices of the same kind, or of the other kind when 20 are not enough. */
  function finerSlices(s) {
    const hole = round(s.hole, 0.01);
    const tries = [s.method, 'washers', 'shells'].filter(method => method !== 'solid');
    return tries.map(method => ({ method, n: refine(s.n, 1, 20, n => Math.abs(slicesOf(s.shape, method, n, hole).sum / solidVolume(s.shape, hole) - 1) < 0.0021) })).find(q => q.n);
  }

  const revolution = {
    id: 'lab.revolution',
    kind: '3d',
    title: 'Spin a region into a solid',
    tags: ['calculus', 'volume', 'solid of revolution', 'washers', 'shells', 'disks'],
    params: {
      shape: { default: 'dome', options: Object.keys(PROFILES) },
      method: { default: 'washers', options: ['solid', 'washers', 'shells'] },
      turn: { default: 250, min: 0, max: 360, step: 1 },
      n: { default: 6, min: 1, max: 20, step: 1, discrete: true },
      hole: { default: 0, min: 0, max: 1.2, step: 0.05 },
      lift: { default: 0, min: 0, max: 1 }
    },
    controls: [
      { type: 'segmented', key: 'method', label: 'Cut into', options: [{ value: 'solid', label: 'Nothing' }, { value: 'washers', label: 'Disks' }, { value: 'shells', label: 'Shells' }] },
      { type: 'slider', key: 'turn', label: 'Turn', format: v => `${Math.round(v)}\u00b0` },
      { type: 'slider', key: 'n', label: 'Slices', show: s => s.method !== 'solid' },
      { type: 'slider', key: 'hole', label: 'Hole radius', format: v => tidy(v) },
      { type: 'segmented', key: 'shape', label: 'Profile', options: Object.keys(PROFILES).map(value => ({ value, label: PROFILES[value].label })) },
      { type: 'toggle', key: 'lift', values: [0, 1], animate: 'glide', label: 'Lift one slice out', show: s => s.method !== 'solid' }
    ],
    derive(s) {
      const n = Math.round(s.n);
      const hole = round(s.hole, 0.01);
      const sliced = s.method !== 'solid';
      const slices = sliced ? slicesOf(s.shape, s.method, n, hole) : null;
      const exact = solidVolume(s.shape, hole);
      return { slices, skin: skinOf(s.shape, s.method, n, hole), pick: s.method === 'shells' ? Math.floor(n * 0.55) : Math.floor(n * 0.4), exact, sum: slices ? slices.sum : exact, error: slices ? Math.abs(slices.sum - exact) / exact : 0 };
    },
    readout: [
      { label: 'Sum of slices', value: s => tidy(s.sum, 3), show: s => s.method !== 'solid' },
      { label: 'Volume', value: s => tidy(s.exact, 3) },
      { label: 'Miss', value: s => `${tidy(100 * s.error)}%`, show: s => s.method !== 'solid' }
    ],
    describe: s => `A ${s.shape} profile turned ${Math.round(s.turn)} degrees about the vertical axis${s.hole > 0.01 ? `, with a hole of radius ${tidy(s.hole)}` : ''}. ${s.method === 'solid' ? 'The solid is whole.' : `It is cut into ${Math.round(s.n)} ${s.method === 'shells' ? 'shells, one inside the other' : s.hole > 0.01 ? 'flat washers' : 'flat disks'}. The slices of the full solid add up to ${tidy(s.sum, 3)}.`} The exact volume of the full solid is ${tidy(s.exact, 3)}.`,
    goals: {
      full: { prompt: 'Turn the region all the way around.', check: s => s.turn >= 359.5, solution: { turn: 360 } },
      close: { prompt: 'Add slices until the sum misses the volume by less than a quarter of a percent.', check: s => s.method !== 'solid' && s.error < 0.0025, solution: finerSlices },
      washers: { prompt: 'Drill a hole so that the disks become washers.', check: s => s.method === 'washers' && s.hole >= 0.3, solution: s => ({ method: 'washers', hole: s.hole >= 0.4 ? s.hole : 0.6 }) },
      shells: { prompt: 'Cut the same solid into shells and lift one out.', check: s => s.method === 'shells' && s.lift > 0.95, solution: { method: 'shells', lift: 1 } }
    },
    camera: { position: [3.4, -6.8, 4.6], fov: 26, target: s => [0.34, 0.15, 0.75 + 0.4 * s.lift], fit: s => 2.95 + 0.4 * s.lift },
    floor: { step: 1, reach: 4.6, range: 2.6 },
    build({ kit }) {
      const end = s => s.turn * DEG;
      const some = s => s.turn > 0.5;
      const open = s => s.turn < 359.5;
      const sliced = s => s.method !== 'solid';
      const hue = 'cobalt';
      kit.parametric((u, v, s) => spin(s.skin[Math.min(s.skin.length - 1, Math.round(v * SKIN))], u), { u: s => [0, end(s)], v: [0, 1], segments: [84, SKIN], hue, show: some, deps: ['shape', 'method', 'n', 'hole', 'turn'] });
      /* Circles along every step of the outline. */
      const arc = (p, s, raise = 0) => range(73, i => { const q = spin(p, end(s) * i / 72); return [q[0], q[1], q[2] + raise]; });
      const corners = s => (sliced(s) ? s.slices.outline : [[s.hole, 0], [EDGE, 0], [s.hole, PROFILES[s.shape].f(s.hole)]]).filter(p => p[0] > 0.02);
      const chain = list => list.flatMap(points => points.slice(1).map((p, i) => [points[i], p]));
      kit.segments(s => chain(corners(s).map(p => arc(p, s))), { hue, tone: 'edge', width: 1.4, show: some, deps: ['shape', 'method', 'n', 'hole', 'turn'] });
      /* Cut faces at the start and at the end of the turn. */
      const face = (x0, x1, z0, z1, a) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(p => [p[0] * Math.cos(a), p[0] * Math.sin(a), p[1]]);
      const curve = s => range(41, i => { const x = arcX(s.hole, 1 - i / 40); return [x, PROFILES[s.shape].f(x)]; });
      const whole = (s, a) => [[s.hole, 0], [EDGE, 0]].concat(curve(s).reverse()).map(p => [p[0] * Math.cos(a), p[0] * Math.sin(a), p[1]]);
      kit.solid({ polygons: s => [0, end(s)].flatMap(a => (sliced(s) ? s.slices.rects.map(r => face(...r, a)) : [whole(s, a)])) }, { hue: 'iris', show: open, shadow: false });
      [() => 0, end].forEach(a => kit.polyline(s => curve(s).map(p => [p[0] * Math.cos(a(s)), p[0] * Math.sin(a(s)), p[1]]), { hue: 'persimmon', width: 3.6, show: open }));
      /* One slice, drawn slightly larger than its place in the stack so that it covers it. */
      const e = 0.007;
      const piece = s => { const [x0, x1, z0, z1] = s.slices.rects[Math.min(s.pick, s.slices.rects.length - 1)]; return [Math.max(0, x0 - e), x1 + e, z0 - (z0 > 0 ? e : -0.002), z1 + e]; };
      const raise = s => s.lift * (PROFILES[s.shape].f(s.hole) + 0.45 - (s.method === 'shells' ? 0.25 : piece(s)[2]));
      const cornersOf = ([x0, x1, z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
      const loop = s => { const c = cornersOf(piece(s)); return piece(s)[0] < 0.02 ? bevel(c) : bevel(c, true); };
      const lone = s => sliced(s) && some(s);
      kit.parametric((u, v, s) => { const p = loop(s); const q = spin(p[Math.min(p.length - 1, Math.round(v * 8))], u); return [q[0], q[1], q[2] + raise(s)]; }, { u: s => [0, end(s)], v: [0, 1], segments: [84, 8], hue: 'marigold', key: true, show: lone });
      kit.segments(s => chain(cornersOf(piece(s)).filter(p => p[0] > 0.02).map(p => arc(p, s, raise(s)))), { hue: 'marigold', tone: 'edge', width: 1.8, show: lone });
      kit.solid({ polygons: s => [0, end(s)].map(a => face(...piece(s), a).map(p => [p[0] * 1.001 + 0.004 * Math.sin(a) * (a ? -1 : 0), p[1] - (a ? 0 : 0.004), p[2] + raise(s)])) }, { hue: 'marigold', show: s => lone(s) && open(s), shadow: false });
      kit.label(s => { const [, x1, z0, z1] = piece(s); return [x1 * Math.cos(-0.05), 0, (z0 + z1) / 2 + raise(s)]; }, sliceTex, { hue: 'ink', prefer: 'e', priority: 4, show: sliced, occlude: false });
      kit.polyline([[0, 0, 0], [0, 0, 2.55]], { hue: 'muted', width: 1.6, dash: [0.08, 0.06] });
      /* The knob turns the region about the axis. */
      const R = 2.3;
      kit.handle({
        at: s => [R * Math.cos(end(s)), R * Math.sin(end(s)), 0], plane: s => ({ point: [0, 0, 0], normal: [0, 0, 1], axes: [scale([-Math.sin(end(s)), Math.cos(end(s)), 0], 1), scale([-Math.sin(end(s)), Math.cos(end(s)), 0], 1)] }),
        to(p, s) {
          const a = Math.atan2(p[1], p[0]) / DEG;
          /* The angle nearest to the present one, held between 0 and one full turn. */
          return { turn: clamp(Math.round(s.turn + ((((a - s.turn) % 360) + 540) % 360) - 180), 0, 360) };
        },
        step: 0.2, hue: 'marigold', label: 'Turn of the region', value: s => `${Math.round(s.turn)} degrees`
      });
      return {};
    },
    view: { x: [-2.5, 5.1], y: [-0.75, 3.2] },
    fallback(fig) {
      const rects = s => (s.slices ? s.slices.rects : []);
      const up = s => (rects(s)[s.pick] ? s.lift * (PROFILES[s.shape].f(s.hole) + 0.2 - rects(s)[s.pick][2]) : 0);
      fig.polygon(s => [[s.hole, 0], [EDGE, 0]].concat(range(41, i => { const x = arcX(s.hole, i / 40); return [x, PROFILES[s.shape].f(x)]; })), { hue: 'iris', fill: true, stroke: false });
      fig.polygon(s => [[-s.hole, 0], [-EDGE, 0]].concat(range(41, i => { const x = arcX(s.hole, i / 40); return [-x, PROFILES[s.shape].f(x)]; })), { hue: 'iris', fill: true, stroke: false, show: s => s.turn >= 180 });
      fig.tiles(s => rects(s).flatMap(([x0, x1, z0, z1], i) => (s.turn >= 180 ? [1, -1] : [1]).map(k => ({ x: k * (x0 + x1) / 2, y: (z0 + z1) / 2 + (i === s.pick ? up(s) : 0), w: x1 - x0, h: z1 - z0, hue: i === s.pick ? 'marigold' : 'cobalt', fill: i === s.pick ? 0.8 : true }))), { hue: 'cobalt', stroke: 'hue', line: 1.4 });
      [1, -1].forEach(k => fig.polyline(s => range(41, i => { const x = arcX(s.hole, i / 40); return [k * x, PROFILES[s.shape].f(x)]; }), { hue: 'persimmon', width: 3, show: s => k > 0 || s.turn >= 180 }));
      fig.segment([-2.5, 0], [2.5, 0], { hue: 'muted', width: 1.6 });
      fig.segment([0, -0.3], [0, 2.5], { hue: 'muted', dash: true, width: 1.6 });
      fig.label([-2.4, 2.75], s => (s.slices ? sliceTex(s) : ''), { hue: 'marigold', prefer: 'e', priority: 4 });
      /* From above: how far the region has turned. */
      const C = [3.9, 1.05];
      const spot = (s, r, a) => [C[0] + 0.5 * r * Math.cos(a), C[1] + 0.5 * r * Math.sin(a)];
      fig.circle(C, 0.5 * EDGE, { hue: 'muted', dash: true, width: 1.5 });
      const sector = s => { const a = s.turn * DEG; return range(73, i => spot(s, EDGE, a * i / 72)).concat(range(73, i => spot(s, s.hole, a * (72 - i) / 72))); };
      fig.polygon(sector, { hue: 'iris', fill: true, stroke: 'hue', width: 2, show: s => s.turn > 0.5 });
      fig.segment(s => spot(s, s.hole, s.turn * DEG), s => spot(s, EDGE, s.turn * DEG), { hue: 'persimmon', width: 3 });
      fig.label([C[0], C[1] - 0.5 * EDGE], s => String.raw`\text{from above}`, { prefer: 's', gap: 18 });
      fig.handle({
        at: s => spot(s, EDGE, s.turn * DEG), step: 0.1, hue: 'marigold', name: 'Turn of the region', valueText: s => `${Math.round(s.turn)} degrees`,
        to: (q, s) => ({ turn: clamp(Math.round(s.turn + (((Math.atan2(q[1] - C[1], q[0] - C[0]) / DEG - s.turn) % 360 + 540) % 360) - 180), 0, 360) })
      });
    }
  };

  /* ================= Space curves ================= */
  /* A coordinate returns its value and first three derivatives. */
  const waves = terms => t => range(4, k => terms.reduce((sum, [amp, freq, phase]) => sum + amp * Math.pow(freq, k) * Math.sin(freq * t + phase + k * Math.PI / 2), 0));
  const cubicPoly = ([a, b, c, d]) => t => [a + t * (b + t * (c + t * d)), b + t * (2 * c + 3 * d * t), 2 * c + 6 * d * t, 6 * d];
  const Q = Math.PI / 2;
  const CURVES = {
    helix: { label: 'Helix', make: (a, b) => { const T = Math.min(TAU, 1.75 / Math.max(1e-6, Math.abs(b))); return { span: [-T, T], xyz: [waves([[a, 1, Q]]), waves([[a, 1, 0]]), cubicPoly([0, b, 0, 0])] }; } },
    cubic: { label: 'Cubic', make: () => ({ span: [-1.15, 1.15], xyz: [cubicPoly([0, 1.4, 0, 0]), cubicPoly([-0.7, 0, 1.4, 0]), cubicPoly([0, 0, 0, 1.2])] }) },
    ring: { label: 'Tilted ring', make: () => ({ span: [0, TAU], closed: true, xyz: [waves([[1.8, 1, Q]]), waves([[1.1, 1, 0]]), waves([[0.8, 1, Q]])] }) },
    knot: { label: 'Knot', make: () => ({ span: [0, TAU], closed: true, xyz: [waves([[0.62, 1, 0], [1.24, 2, 0]]), waves([[0.62, 1, Q], [-1.24, 2, Q]]), waves([[-0.75, 3, 0]])] }) }
  };
  const curveOf = memo((name, a, b) => CURVES[name].make(a, b));
  /* Position, moving frame, curvature, and torsion at t. */
  function frameAt(curve, t) {
    const jet = curve.xyz.map(f => f(t));
    const [p, v, a, j] = range(4, k => jet.map(c => c[k]));
    const w = cross(v, a);
    const speed = norm(v);
    const T = scale(v, 1 / speed);
    const B = unit(w);
    return { p, speed, T, B, N: cross(B, T), curvature: norm(w) / speed ** 3, torsion: dot(w, j) / dot(w, w) };
  }
  const bendRange = memo((name, a, b) => {
    const curve = curveOf(name, a, b);
    const all = range(801, i => frameAt(curve, mix(...curve.span, i / 800)));
    return { sharpest: Math.max(...all.map(q => q.curvature)), planar: all.every(q => Math.abs(q.torsion) < 1e-6) };
  });

  const spaceCurve = {
    id: 'lab.space-curve',
    kind: '3d',
    title: 'A frame that travels along a curve',
    tags: ['multivariable calculus', 'curvature', 'torsion', 'frenet frame', 'space curves'],
    params: {
      curve: { default: 'helix', options: Object.keys(CURVES) },
      u: { default: 0.62, min: 0, max: 1, step: 0.005 },
      a: { default: 1.2, min: 0.4, max: 1.6, step: 0.05 }, b: { default: 0.3, min: -0.6, max: 0.6, step: 0.05 },
      circle: { default: true }
    },
    controls: [
      { type: 'segmented', key: 'curve', label: 'Curve', options: Object.keys(CURVES).map(value => ({ value, label: CURVES[value].label })) },
      { type: 'slider', key: 'u', id: 'position', label: 'Position', format: v => `${Math.round(100 * v)}%`, animate: null },
      { type: 'slider', key: 'a', label: 'Helix radius', show: s => s.curve === 'helix', animate: null },
      { type: 'slider', key: 'b', label: 'Rise per radian', format: v => tidy(v), show: s => s.curve === 'helix', animate: null },
      { type: 'play', key: 'u', id: 'travel', label: 'Travel', duration: 9000 },
      { type: 'toggle', key: 'circle', label: 'Circle of best fit' }
    ],
    derive(s) {
      const path = curveOf(s.curve, s.a, s.b);
      const frame = frameAt(path, mix(...path.span, s.u));
      return { path, frame, curvature: frame.curvature, torsion: frame.torsion, radius: 1 / frame.curvature, bends: bendRange(s.curve, s.a, s.b) };
    },
    readout: [
      { label: 'Curvature $\\kappa$', hue: 'teal', value: s => tidy(s.curvature) },
      { label: 'Torsion $\\tau$', hue: 'cobalt', value: s => tidy(s.torsion) },
      { label: 'Circle radius $1/\\kappa$', value: s => tidy(s.radius) }
    ],
    describe: s => `${{ helix: `A helix of radius ${tidy(s.a)} that rises ${tidy(s.b)} per radian`, cubic: 'A twisted cubic curve', ring: 'A flat ring, tilted in space', knot: 'A closed knotted curve' }[s.curve]} with three perpendicular unit arrows ${Math.round(100 * s.u)} percent of the way along: the tangent T, the normal N toward the inside of the bend, and the binormal B. The curvature is ${tidy(s.curvature)}, so the circle of best fit has radius ${tidy(s.radius)}. The torsion is ${tidy(s.torsion)}${s.bends.planar ? '. The curve stays in one plane, so B never turns' : ''}.`,
    goals: {
      flat: { prompt: 'Find a curve whose torsion is zero, so that it stays in one plane.', check: s => s.bends.planar, solution: { curve: 'ring' } },
      sharpest: { prompt: 'On the cubic, stop where the curve bends most.', check: s => s.curve === 'cubic' && s.curvature > 0.99 * s.bends.sharpest, solution: { curve: 'cubic', u: 0.5 } },
      mirror: { prompt: 'Make the helix twist the other way.', check: s => s.curve === 'helix' && s.torsion < -0.05, solution: s => ({ curve: 'helix', b: -Math.max(0.3, Math.abs(s.b)) }) },
      equal: { prompt: 'Give the helix equal curvature and torsion.', check: s => s.curve === 'helix' && Math.abs(s.curvature - s.torsion) < 0.02, solution: { curve: 'helix', a: 0.6, b: 0.6 } }
    },
    camera: { position: [4.4, -6.6, 3.4], fov: 26, target: [0, 0, 0.05], fit: 2.75 },
    floor: { z: -2.05, step: 1, reach: 4.8, range: 4 },
    build({ kit }) {
      const shape = ['curve', 'a', 'b'];
      kit.tube(s => range(s.path.closed ? 180 : 181, i => frameAt(s.path, mix(...s.path.span, i / 180)).p), { hue: 'iris', radius: 0.04, closed: false, deps: shape, show: s => !s.path.closed });
      kit.tube(s => range(180, i => frameAt(s.path, mix(...s.path.span, i / 180)).p), { hue: 'iris', radius: 0.04, closed: true, deps: shape, show: s => !!s.path.closed });
      const disc = s => { const { p, N, T } = s.frame; const c = add(p, scale(N, s.radius)); return range(96, i => add(c, add(scale(N, -s.radius * Math.cos(TAU * i / 96)), scale(T, s.radius * Math.sin(TAU * i / 96))))); };
      kit.polygon(disc, { hue: 'marigold', tone: 'pure', opacity: 0.16, outline: false, occlude: false, show: s => s.circle && s.radius < 4 });
      kit.polyline(disc, { closed: true, hue: 'marigold', width: 2.6, show: s => s.circle && s.radius < 4 });
      [['T', 'persimmon', 'e'], ['N', 'teal', 'w'], ['B', 'cobalt', 'n']].forEach(([key, hue, prefer]) => {
        kit.arrow({ from: s => s.frame.p, to: s => add(s.frame.p, s.frame[key]), hue, width: 1.35, key: true });
        kit.label(s => add(s.frame.p, scale(s.frame[key], 1.08)), `\\mathbf ${key}`, { hue, prefer, priority: 4, occlude: false });
      });
      /* The knob slides along the tangent, and each move lands back on the curve. */
      kit.handle({
        line: s => ({ from: s.frame.p, along: s.frame.T, range: [-0.5, 0.5] }), at: s => s.frame.p,
        to(p, s) {
          const du = dot(sub(p, s.frame.p), s.frame.T) / s.frame.speed / (s.path.span[1] - s.path.span[0]);
          const u = s.u + du;
          return { u: s.path.closed ? u - Math.floor(u) : clamp(u, 0, 1) };
        },
        step: 0.12, hue: 'marigold', label: 'Position on the curve', value: s => `${Math.round(100 * s.u)} percent`
      });
      return {};
    },
    view: { x: [-3, 3], y: [-2.3, 2.3] },
    fallback(fig) {
      const flat = projector(-28, 24);
      const at = (s, u) => flat(frameAt(s.path, mix(...s.path.span, u)).p);
      fig.parametric((u, s) => at(s, u), [0, 1], { hue: 'iris', width: 3.5, clip: false });
      fig.polyline(s => { const { p, N, T } = s.frame; const c = add(p, scale(N, s.radius)); return range(73, i => flat(add(c, add(scale(N, s.radius * Math.cos(TAU * i / 72)), scale(T, s.radius * Math.sin(TAU * i / 72)))))); }, { hue: 'marigold', width: 2, show: s => s.circle && s.radius < 4 });
      [['T', 'persimmon'], ['N', 'teal'], ['B', 'cobalt']].forEach(([key, hue]) => fig.vector(s => flat(s.frame.p), s => flat(add(s.frame.p, s.frame[key])), { hue, label: `\\mathbf ${key}` }));
      fig.handle({
        at: s => flat(s.frame.p), step: 0.12, hue: 'marigold', name: 'Position on the curve', valueText: s => `${Math.round(100 * s.u)} percent`,
        to(q, s) {
          /* The nearest drawn point close to the present position. */
          let best = [Infinity, s.u];
          range(121, i => { const raw = s.u + (i - 60) * 0.0025; const u = s.path.closed ? raw - Math.floor(raw) : clamp(raw, 0, 1); const p = at(s, u); const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, u]; });
          return { u: best[1] };
        }
      });
    }
  };

  /* ================= Volume elements ================= */
  /* Corners of the block in (radius, second coordinate, theta). The second coordinate is phi or z. */
  function blockOf(mode, r, q, theta, d) {
    const mid = theta * DEG;
    const lo = mode === 'sphere' ? Math.max(0, q * DEG - d / 2) : Math.max(0, q - d / 2);
    const hi = mode === 'sphere' ? Math.min(Math.PI, q * DEG + d / 2) : lo + d;
    return { r: [r - d / 2, r + d / 2], q: [lo, hi], a: [mid - d / 2, mid + d / 2] };
  }
  const placeOf = (mode, r, q, a) => (mode === 'sphere' ? [r * Math.sin(q) * Math.cos(a), r * Math.sin(q) * Math.sin(a), r * Math.cos(q)] : [r * Math.cos(a), r * Math.sin(a), q]);
  function blockVolume(mode, { r, q, a }) {
    const turn = a[1] - a[0];
    return mode === 'sphere' ? (r[1] ** 3 - r[0] ** 3) / 3 * (Math.cos(q[0]) - Math.cos(q[1])) * turn : (r[1] ** 2 - r[0] ** 2) / 2 * (q[1] - q[0]) * turn;
  }
  /* The six curved faces as small quadrilaterals, counterclockwise from outside. */
  function blockFaces(mode, block, k = 7) {
    const spans = [block.r, block.q, block.a];
    const center = placeOf(mode, ...spans.map(s => (s[0] + s[1]) / 2));
    const out = [];
    [0, 1, 2].forEach(axis => [0, 1].forEach(end => {
      const [i, j] = [0, 1, 2].filter(x => x !== axis);
      const at = (u, v) => { const c = []; c[axis] = spans[axis][end]; c[i] = mix(...spans[i], u); c[j] = mix(...spans[j], v); return placeOf(mode, ...c); };
      const middle = at(0.5, 0.5);
      const normal = cross(sub(at(0.6, 0.5), at(0.4, 0.5)), sub(at(0.5, 0.6), at(0.5, 0.4)));
      const flip = dot(normal, sub(middle, center)) < 0;
      for (let u = 0; u < k; u++) for (let v = 0; v < k; v++) {
        const quad = [at(u / k, v / k), at((u + 1) / k, v / k), at((u + 1) / k, (v + 1) / k), at(u / k, (v + 1) / k)];
        out.push(flip ? quad.reverse() : quad);
      }
    }));
    return out;
  }
  const secondOf = s => (s.mode === 'sphere' ? s.phi : s.z);
  /* Edge of the block along one coordinate, at the outer upper corner on the side of smaller theta. */
  const blockEdge = (s, axis, ends = [1, s.mode === 'sphere' ? 0 : 1, 0]) => {
    const spans = [s.block.r, s.block.q, s.block.a];
    return range(17, i => placeOf(s.mode, ...spans.map((x, k) => (k === axis ? mix(...x, i / 16) : x[ends[k]]))));
  };
  const EDGES = {
    sphere: [String.raw`d\rho`, String.raw`\rho\,d\phi`, String.raw`\rho\sin\phi\,d\theta`],
    cylinder: ['dr', 'dz', String.raw`r\,d\theta`]
  };

  const sphericalElement = {
    id: 'lab.spherical-element',
    kind: '3d',
    title: 'The size of a small block',
    tags: ['multivariable calculus', 'spherical coordinates', 'cylindrical coordinates', 'triple integral', 'jacobian'],
    params: {
      mode: { default: 'sphere', options: ['sphere', 'cylinder'] },
      r: { default: 1.6, min: 0.5, max: 2.1, step: 0.05 },
      phi: { default: 60, min: 0, max: 180, step: 1 }, z: { default: 1.2, min: 0, max: 2.2, step: 0.05 },
      theta: { default: 66, min: 0, max: 360, step: 1 },
      d: { default: 0.5, min: 0.1, max: 0.6, step: 0.05 },
      names: { default: 'edges', options: ['edges', 'angles'] },
      ask: { default: false, label: 'Hide the factor and the edge lengths, so the reader can predict them' }
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Coordinates', options: [{ value: 'sphere', label: 'Spherical' }, { value: 'cylinder', label: 'Cylindrical' }] },
      { type: 'segmented', key: 'names', label: 'Labels', options: [{ value: 'edges', label: 'Edges' }, { value: 'angles', label: 'Coordinates' }] },
      { type: 'slider', key: 'r', id: 'distance', label: 'Distance $\\rho$', format: v => tidy(v), show: s => s.mode === 'sphere' },
      { type: 'slider', key: 'r', id: 'radius', label: 'Distance $r$', format: v => tidy(v), show: s => s.mode === 'cylinder' },
      { type: 'slider', key: 'phi', label: 'Angle $\\phi$', format: v => `${Math.round(v)}\u00b0`, show: s => s.mode === 'sphere' },
      { type: 'slider', key: 'z', label: 'Height $z$', format: v => tidy(v), show: s => s.mode === 'cylinder' },
      { type: 'slider', key: 'd', label: 'Step size', format: v => tidy(v) }
    ],
    derive(s) {
      const block = blockOf(s.mode, s.r, secondOf(s), s.theta, s.d);
      const factor = s.mode === 'sphere' ? s.r * s.r * Math.sin(s.phi * DEG) : s.r;
      return { block, factor, product: factor * s.d ** 3, volume: blockVolume(s.mode, block) };
    },
    readout: [
      { label: 'Factor $\\rho^2\\sin\\phi$', value: s => tidy(s.factor), show: s => s.mode === 'sphere' && !s.ask },
      { label: 'Factor $r$', value: s => tidy(s.factor), show: s => s.mode === 'cylinder' && !s.ask },
      { label: 'Factor \u00d7 steps', value: s => tidy(s.product, 4), show: s => !s.ask },
      { label: 'Block volume', value: s => tidy(s.volume, 4) }
    ],
    describe: s => `A small curved block in ${s.mode === 'sphere' ? `spherical coordinates at distance ${tidy(s.r)} from the origin and ${Math.round(s.phi)} degrees from the z axis` : `cylindrical coordinates at distance ${tidy(s.r)} from the z axis and height ${tidy(s.z)}`}. Every step has size ${tidy(s.d)}. ${s.ask ? `The block holds ${tidy(s.volume, 4)}.` : `The volume factor is ${tidy(s.factor)}. The factor times the three steps gives ${tidy(s.product, 4)}, and the block really holds ${tidy(s.volume, 4)}.`}`,
    goals: {
      equator: { prompt: 'Keep the distance and turn the block to the place where it is largest.', check: s => s.mode === 'sphere' && Math.abs(s.phi - 90) <= 2, solution: { mode: 'sphere', phi: 90 } },
      pole: { prompt: 'Find where the spherical block shrinks almost to nothing.', check: s => s.mode === 'sphere' && Math.sin(s.phi * DEG) < 0.09, solution: s => ({ mode: 'sphere', phi: s.phi > 90 ? 178 : 2 }) },
      quadruple: { prompt: 'Move the spherical block until its factor is 4.', check: s => s.mode === 'sphere' && Math.abs(s.factor - 4) < 0.1, solution: { mode: 'sphere', r: 2, phi: 90 } },
      double: { prompt: 'In cylindrical coordinates, make the block twice as large as it is at $r=1$.', check: s => s.mode === 'cylinder' && Math.abs(s.factor - 2) < 0.03, solution: { mode: 'cylinder', r: 2 } }
    },
    camera: { position: [6.8, 3.2, 3], fov: 26, target: s => [0, 0.12, s.mode === 'sphere' ? 0.12 : 1.1], fit: 2.36 },
    floor: { z: s => (s.mode === 'sphere' ? -2.45 : 0), lines: true, step: 1, reach: 4.6, range: 3 },
    build({ kit, lab }) {
      const ball = s => s.mode === 'sphere';
      const drum = s => s.mode === 'cylinder';
      kit.sphere({ radius: s => s.r, hue: 'iris', tone: 'pure', opacity: 0.07, lines: [12, 6], outlineTone: 'mute', shadow: false, show: ball });
      kit.parametric((u, v, s) => [s.r * Math.cos(u), s.r * Math.sin(u), v], { v: [0, 2.5], segments: [84, 6], wrapU: true, hue: 'iris', tone: 'pure', opacity: 0.08, lines: [12, 5], shadow: false, show: drum });
      [0, 2.5].forEach(z => kit.polyline(s => ring(s.r, z), { closed: true, hue: 'iris', tone: 'mute', width: 1.8, show: drum }));
      kit.axes({ x: [0, 2.35], y: [0, 2.35], z: [0, 2.3], width: 1.4 });
      const spot = s => placeOf(s.mode, s.r, ball(s) ? s.phi * DEG : s.z, s.theta * DEG);
      const face = s => placeOf(s.mode, s.block.r[1], ball(s) ? s.phi * DEG : s.z, s.theta * DEG);
      /* The way to the block: along the floor direction, then out or up. */
      const foot = s => { const p = spot(s); return [p[0], p[1], 0]; };
      kit.segments(s => (ball(s) ? [[[0, 0, 0], spot(s)]] : [[[0, 0, s.z], spot(s)], [foot(s), spot(s)]]), { hue: 'ink', width: 2 });
      kit.segments(s => (ball(s) ? [[[0, 0, 0], foot(s)], [foot(s), spot(s)]] : [[[0, 0, 0], foot(s)]]), { hue: 'muted', width: 1.5, dash: [0.07, 0.06] });
      const arcTheta = s => range(49, i => { const a = s.theta * DEG * i / 48; return [0.55 * Math.cos(a), 0.55 * Math.sin(a), 0]; });
      const arcPhi = s => range(33, i => placeOf('sphere', 0.8, s.phi * DEG * i / 32, s.theta * DEG));
      const named = s => s.names === 'angles';
      kit.polyline(arcTheta, { hue: 'cobalt', width: s => (named(s) ? 3 : 1.8) });
      kit.polyline(arcPhi, { hue: 'teal', width: s => (named(s) ? 3 : 1.8), show: ball });
      /* The block and the three edges that meet at its outer corner. */
      kit.solid({ polygons: s => blockFaces(s.mode, s.block) }, { hue: 'marigold', edges: false, key: true });
      const corners = [[0, 0], [0, 1], [1, 0], [1, 1]];
      kit.segments(s => [0, 1, 2].flatMap(axis => corners.flatMap(([m, n]) => { const ends = [m, n]; ends.splice(axis, 0, 0); const e = blockEdge(s, axis, ends); return e.slice(1).map((p, i) => [e[i], p]); })), { hue: 'marigold', tone: 'edge', width: 1.8 });
      ['persimmon', 'teal', 'cobalt'].forEach((hue, axis) => {
        kit.polyline(s => blockEdge(s, axis), { hue, width: 4.6 });
        kit.label(s => blockEdge(s, axis)[8], s => EDGES[s.mode][axis], { hue, prefer: ['n', 'w', 'e'][axis], gap: 12, priority: 4, show: s => !named(s) && !s.ask, occlude: false });
      });
      kit.label(s => scale(ball(s) ? spot(s) : add(spot(s), [0, 0, s.z]), 0.5), s => (ball(s) ? String.raw`\rho` : 'r'), { hue: 'ink', prefer: 'se', priority: 4, show: named, occlude: false });
      kit.label(s => (ball(s) ? arcPhi(s)[16] : scale(add(foot(s), spot(s)), 0.5)), s => (ball(s) ? String.raw`\phi` : 'z'), { hue: s => (ball(s) ? 'teal' : 'ink'), prefer: 'ne', priority: 4, show: named, occlude: false });
      kit.label(s => arcTheta(s)[24], String.raw`\theta`, { hue: 'cobalt', prefer: 'w', priority: 4, show: named, occlude: false });
      const text = s => (ball(s) ? `phi ${Math.round(s.phi)} degrees, theta ${Math.round(s.theta)} degrees` : `z ${tidy(s.z)}, theta ${Math.round(s.theta)} degrees`);
      const turn = p => (Math.round(Math.atan2(p[1], p[0]) / DEG) + 360) % 360;
      kit.handle({
        sphere: s => ({ center: [0, 0, 0], radius: s.block.r[1] }), at: face, show: ball, hue: 'marigold', label: 'Place of the block', value: text,
        to: (p, s) => ({ phi: Math.round(Math.acos(clamp(p[2] / norm(p), -1, 1)) / DEG), theta: Math.hypot(p[0], p[1]) < 1e-3 ? s.theta : turn(p) })
      });
      kit.handle({
        plane: s => ({ point: face(s), normal: [Math.cos(s.theta * DEG), Math.sin(s.theta * DEG), 0], axes: [[-Math.sin(s.theta * DEG), Math.cos(s.theta * DEG), 0], [0, 0, 1]] }),
        at: face, show: drum, step: 0.1, hue: 'marigold', label: 'Place of the block', value: text,
        to(p, s) {
          /* Follow the line of sight to the wall of the cylinder. */
          const dir = unit(sub(p, lab.eye));
          const A = dir[0] ** 2 + dir[1] ** 2;
          const B = lab.eye[0] * dir[0] + lab.eye[1] * dir[1];
          const C = lab.eye[0] ** 2 + lab.eye[1] ** 2 - s.block.r[1] ** 2;
          const w = add(lab.eye, scale(dir, (-B - Math.sqrt(Math.max(0, B * B - A * C))) / A));
          return { theta: turn(w), z: round(clamp(w[2], 0, 2.2), 0.02) };
        }
      });
      return {};
    },
    view: { x: [-3.1, 3.1], y: [-1.9, 1.75] },
    fallback(fig) {
      /* Left: the half-plane through the z axis. Right: the view from above. */
      const k = 0.68;
      const L = s => [-2.7, s.mode === 'sphere' ? 0 : -1.2];
      const R = [1.45, 0];
      const side = (s, r, q) => (s.mode === 'sphere' ? [L(s)[0] + k * r * Math.sin(q), L(s)[1] + k * r * Math.cos(q)] : [L(s)[0] + k * r, L(s)[1] + k * q]);
      const away = (s, r) => (s.mode === 'sphere' ? r * Math.sin(s.phi * DEG) : r);
      const top = (s, r, a) => [R[0] + k * r * Math.cos(a), R[1] + k * r * Math.sin(a)];
      fig.segment(s => side(s, 0, 0), s => [L(s)[0], L(s)[1] + 2.4 * k], { hue: 'muted', width: 1.6 });
      fig.polyline(s => range(49, i => (s.mode === 'sphere' ? side(s, s.r, Math.PI * i / 48) : side(s, s.r, 2.4 * i / 48))), { hue: 'iris', width: 1.8 });
      fig.polyline(s => range(73, i => top(s, away(s, s.r), TAU * i / 72)), { hue: 'iris', width: 1.8 });
      const loop = (s, at, b) => range(13, i => at(s, b.r[0], mix(...b.x, i / 12))).concat(range(13, i => at(s, b.r[1], mix(b.x[1], b.x[0], i / 12))));
      fig.polygon(s => loop(s, side, { r: s.block.r, x: s.block.q }), { hue: 'marigold', fill: 0.6, stroke: 'hue' });
      fig.polygon(s => loop(s, (_, r, a) => top(s, away(s, r), a), { r: s.block.r, x: s.block.a }), { hue: 'marigold', fill: 0.6, stroke: 'hue' });
      const second = s => s.block.q;
      const angles = s => s.names === 'angles';
      const edges = s => !angles(s) && !s.ask;
      const mid = s => (second(s)[0] + second(s)[1]) / 2;
      fig.label(s => side(s, s.block.r[1], mix(mid(s), second(s)[s.mode === 'sphere' ? 1 : 0], 0.7)), s => EDGES[s.mode][1], { hue: 'teal', prefer: 'se', priority: 4, show: edges });
      fig.label(s => side(s, s.r, second(s)[s.mode === 'sphere' ? 0 : 1]), s => EDGES[s.mode][0], { hue: 'persimmon', prefer: 'n', priority: 4, show: edges });
      fig.label(s => top(s, away(s, s.block.r[1]), s.block.a[0]), s => EDGES[s.mode][2], { hue: 'cobalt', prefer: 'e', gap: 12, priority: 4, show: edges });
      /* The coordinates themselves: a distance and an angle or height on the left, theta on the right. */
      fig.segment(s => side(s, 0, s.mode === 'sphere' ? 0 : s.z), s => side(s, s.r, secondOf(s) * (s.mode === 'sphere' ? DEG : 1)), { hue: 'ink', width: 2, show: angles });
      fig.polyline(s => range(25, i => side(s, 0.55, s.phi * DEG * i / 24)), { hue: 'teal', width: 2.4, show: s => angles(s) && s.mode === 'sphere' });
      fig.segment(s => side(s, s.r, 0), s => side(s, s.r, s.z), { hue: 'teal', width: 2.4, show: s => angles(s) && s.mode !== 'sphere' });
      fig.segment(R, s => top(s, away(s, s.r), s.theta * DEG), { hue: 'ink', width: 2, show: angles });
      fig.segment(R, [R[0] + 0.7, R[1]], { hue: 'muted', dash: true, width: 1.6, show: angles });
      fig.polyline(s => range(49, i => [R[0] + 0.3 * Math.cos(s.theta * DEG * i / 48), R[1] + 0.3 * Math.sin(s.theta * DEG * i / 48)]), { hue: 'cobalt', width: 2.4, show: angles });
      fig.label(s => side(s, 0.5 * s.r, s.mode === 'sphere' ? s.phi * DEG : s.z), s => (s.mode === 'sphere' ? String.raw`\rho` : 'r'), { prefer: 's', priority: 4, show: angles });
      fig.label(s => (s.mode === 'sphere' ? side(s, 0.55, s.phi * DEG / 2) : side(s, s.r, s.z / 2)), s => (s.mode === 'sphere' ? String.raw`\phi` : 'z'), { hue: 'teal', prefer: 'ne', priority: 4, show: angles });
      fig.label(s => [R[0] + 0.3 * Math.cos(s.theta * DEG / 2), R[1] + 0.3 * Math.sin(s.theta * DEG / 2)], String.raw`\theta`, { hue: 'cobalt', prefer: 'e', priority: 4, show: angles });
      fig.label([-2, -1.42], String.raw`\text{from the side}`, { prefer: 's' });
      fig.label([R[0], -1.42], String.raw`\text{from above}`, { prefer: 's' });
      fig.handle({
        at: s => side(s, s.block.r[1] + 0.42, secondOf(s) * (s.mode === 'sphere' ? DEG : 1)), step: 0.05, hue: 'marigold', name: 'Block seen from the side', valueText: s => (s.mode === 'sphere' ? `phi ${Math.round(s.phi)} degrees` : `z ${tidy(s.z)}`),
        to: (q, s) => (s.mode === 'sphere' ? { phi: Math.round(Math.atan2(Math.max(0, q[0] - L(s)[0]), q[1] - L(s)[1]) / DEG) } : { z: round(clamp((q[1] - L(s)[1]) / k, 0, 2.2), 0.05) })
      });
      fig.handle({
        at: s => top(s, away(s, s.block.r[1]) + 0.42, s.theta * DEG), step: 0.05, hue: 'marigold', name: 'Block seen from above', valueText: s => `theta ${Math.round(s.theta)} degrees`,
        to: q => ({ theta: (Math.round(Math.atan2(q[1] - R[1], q[0] - R[0]) / DEG) + 360) % 360 })
      });
      fig.point(s => side(s, 0, 0), { hue: 'ink', r: 3.5 });
      fig.point(R, { hue: 'ink', r: 3.5 });
    }
  };

  /* ================= Joint density ================= */
  const bell = (x, m, sd) => Math.exp(-0.5 * ((x - m) / sd) ** 2) / (sd * Math.sqrt(TAU));
  const jointDensity = (x, y, { sx, sy, rho }) => {
    const [a, b] = [x / sx, y / sy];
    const k = 1 - rho * rho;
    return Math.exp(-(a * a - 2 * rho * a * b + b * b) / (2 * k)) / (TAU * sx * sy * Math.sqrt(k));
  };
  /* The slice at x = x0, scaled to area one, is normal with this mean and spread. */
  const conditional = ({ sx, sy, rho, x0 }) => ({ mean: rho * sy / sx * x0, sd: sy * Math.sqrt(1 - rho * rho) });
  const WALL = 3.1;
  const RISE = 1.15 * TAU;               /* drawing height of the joint density */
  const LIFT = 2.6;                      /* drawing height of the wall curves */

  const bivariate = {
    id: 'lab.bivariate',
    kind: '3d',
    title: 'Two variables, one hill of probability',
    tags: ['probability', 'joint distribution', 'conditional distribution', 'correlation', 'normal distribution'],
    params: {
      rho: { default: 0.6, min: -0.9, max: 0.9, step: 0.05 },
      x0: { default: 0.8, min: -2.2, max: 2.2, step: 0.1 },
      sx: { default: 1, min: 0.8, max: 1.4, step: 0.1 }, sy: { default: 1, min: 0.8, max: 1.4, step: 0.1 },
      walls: { default: true }
    },
    controls: [
      { type: 'slider', key: 'rho', label: 'Correlation', format: v => tidy(v), animate: null },
      { type: 'slider', key: 'x0', label: 'Slice at $x$', format: v => tidy(v, 1), animate: null },
      { type: 'toggle', key: 'walls', label: 'Densities on the walls' }
    ],
    derive: s => { const { mean, sd } = conditional(s); return { mean, sd, narrowing: sd / s.sy }; },
    readout: [
      { label: 'Mean of $Y$ in the slice', value: s => tidy(s.mean) },
      { label: 'Spread of $Y$ in the slice', value: s => tidy(s.sd) },
      { label: 'Spread of $Y$ overall', value: s => tidy(s.sy) }
    ],
    describe: s => `A joint density drawn as a hill over the plane, with correlation ${tidy(s.rho)}. The hill is cut open at x equal to ${tidy(s.x0, 1)}. In that slice, Y has mean ${tidy(s.mean)} and standard deviation ${tidy(s.sd)}. Over all x, Y has mean 0 and standard deviation ${tidy(s.sy)}. ${Math.abs(s.rho) < 0.005 ? 'The slice has the same shape everywhere, so X tells nothing about Y.' : 'The slice moves and narrows, so X carries information about Y.'}`,
    goals: {
      independent: { prompt: 'Set the correlation so that knowing $X$ tells nothing about $Y$.', check: s => Math.abs(s.rho) < 0.01, solution: { rho: 0 } },
      opposite: { prompt: 'Slice at a positive $x$ where the mean of $Y$ falls below $-0.5$.', check: s => s.x0 > 0 && s.mean < -0.5, solution: s => ({ rho: -0.8, x0: Math.max(s.x0, round(0.9 * s.sx / s.sy + 0.05, 0.1)) }) },
      half: { prompt: 'Make the slice at most half as wide as the density of $Y$.', check: s => s.narrowing <= 0.5, solution: s => ({ rho: s.rho < 0 ? -0.9 : 0.9 }) }
    },
    camera: { position: [5.2, -6.2, 4], fov: 26, target: [-0.1, 0.1, 0.72], fit: 4.25, presets: { slice: { label: 'Slice', name: 'Face the slice', from: [1, 0, 0.12] }, side: null } },
    floor: { step: 1, reach: 6, range: 3 },
    build({ kit }) {
      const f = (x, y, s) => RISE * jointDensity(x, y, s);
      const box = [-WALL, WALL];
      const all = ['rho', 'sx', 'sy'];
      kit.surface(f, { x: box, y: box, segments: 72, hue: 'cobalt', isolines: 8, rim: false, clip: s => ({ normal: [-1, 0, 0], offset: -s.x0 }), deps: all });
      kit.surface(f, { x: box, y: box, segments: 48, hue: 'cobalt', tone: 'pure', opacity: 0.05, isolines: false, rim: false, shadow: false, clip: s => ({ normal: [1, 0, 0], offset: s.x0 }), deps: all });
      const line = (g, n = 90) => range(n + 1, i => { const q = mix(...box, i / n); return [q, g(q)]; });
      const closed = points => [[points[0][0], 0]].concat(points, [[points[points.length - 1][0], 0]]);
      kit.polygon(s => closed(line(y => f(s.x0, y, s))).map(([y, z]) => [s.x0, y, z]), { hue: 'marigold', key: true });
      kit.segments(s => [[[s.x0, s.mean, 0], [s.x0, s.mean, f(s.x0, s.mean, s)]]], { hue: 'marigold', tone: 'edge', width: 2.4, dash: [0.08, 0.06] });
      /* Back walls: how X spreads alone, how Y spreads alone, and how Y spreads inside the slice. */
      const wallX = g => s => closed(line(x => LIFT * g(x, s))).map(([x, z]) => [x, WALL, z]);
      const wallY = (g, off = 0) => s => closed(line(y => LIFT * g(y, s))).map(([y, z]) => [-WALL + off, y, z]);
      const on = s => s.walls;
      kit.polygon(wallX((x, s) => bell(x, 0, s.sx)), { hue: 'cobalt', tone: 'pure', opacity: 0.16, occlude: false, show: on });
      kit.polygon(wallY((y, s) => bell(y, 0, s.sy)), { hue: 'cobalt', tone: 'pure', opacity: 0.16, occlude: false, show: on });
      kit.polygon(wallY((y, s) => bell(y, s.mean, s.sd), 0.02), { hue: 'marigold', tone: 'pure', opacity: 0.22, occlude: false, show: on });
      kit.label(s => [0, WALL, LIFT * bell(0, 0, s.sx)], 'f(x)', { hue: 'cobalt', prefer: 'n', priority: 3, show: on, occlude: false });
      kit.label(s => { const y = (s.mean < -0.05 ? 1.9 : -1.9) * s.sy; return [-WALL, y, LIFT * bell(y, 0, s.sy)]; }, 'f(y)', { hue: 'cobalt', prefer: 'n', gap: 14, priority: 3, show: on, occlude: false });
      kit.label(s => [-WALL, s.mean, LIFT * bell(s.mean, s.mean, s.sd)], String.raw`f(y\mid x)`, { hue: 'marigold', prefer: 'n', priority: 4, show: on, occlude: false });
      kit.polyline([[-WALL, WALL, 0], [-WALL, -WALL, 0], [WALL, -WALL, 0], [WALL, WALL, 0]], { closed: true, hue: 'muted', width: 1.6 });
      kit.label([0.2, -WALL - 0.35, 0], 'x', { hue: 'muted', prefer: 'c', priority: 1, occlude: false });
      kit.label([WALL + 0.35, 0, 0], 'y', { hue: 'muted', prefer: 'c', priority: 1, occlude: false });
      kit.handle({
        line: { from: [0, -WALL, 0], along: [1, 0, 0], range: [-2.2, 2.2] }, at: s => [s.x0, -WALL, 0], to: p => ({ x0: round(p[0], 0.05) }),
        step: 0.1, hue: 'marigold', label: 'Position of the slice', value: s => tidy(s.x0)
      });
      return {};
    },
    view: { x: [-3.3, 3.3], y: [-2.9, 2.9] },
    fallback(fig) {
      fig.axes({ xLabel: 'x', yLabel: 'y', numbers: false });
      /* Ellipses that hold 20, 50, 80, and 95 percent of the probability. */
      [0.2, 0.5, 0.8, 0.95].forEach((p, i) => {
        const c = Math.sqrt(-2 * Math.log(1 - p));
        fig.polygon(s => range(72, k => { const a = TAU * k / 72; const [u, v] = [c * Math.cos(a), c * Math.sin(a)]; return [s.sx * u, s.sy * (s.rho * u + Math.sqrt(1 - s.rho ** 2) * v)]; }), { hue: 'cobalt', stroke: 'hue', width: 1.6, fill: 0.16 - 0.03 * i });
      });
      fig.segment(s => [-2.6, s.rho * s.sy / s.sx * -2.6], s => [2.6, s.rho * s.sy / s.sx * 2.6], { hue: 'persimmon', dash: true, width: 2 });
      fig.polygon(s => range(61, i => { const y = mix(-2.8, 2.8, i / 60); return [s.x0 + 1.3 * bell(y, s.mean, s.sd), y]; }).concat([[s.x0, 2.8], [s.x0, -2.8]]), { hue: 'marigold', fill: 0.45, stroke: 'hue', width: 2 });
      const flank = (g, s) => range(61, i => { const q = mix(-3, 3, i / 60); return [q, 1.5 * g(q, s)]; });
      const on = s => s.walls;
      fig.polygon(s => flank(q => bell(q, 0, s.sx), s).map(([q, h]) => [q, h - 2.9]), { hue: 'cobalt', fill: 0.14, stroke: 'hue', width: 1.8, show: on });
      fig.polygon(s => flank(q => bell(q, 0, s.sy), s).map(([q, h]) => [h - 3.3, q]), { hue: 'cobalt', fill: 0.14, stroke: 'hue', width: 1.8, show: on });
      fig.label(s => [1.1 * s.sx, 1.5 * bell(1.1 * s.sx, 0, s.sx) - 2.9], 'f(x)', { hue: 'cobalt', prefer: 'ne', priority: 3, show: on });
      fig.label(s => [1.5 * bell(1.1 * s.sy, 0, s.sy) - 3.3, 1.1 * s.sy], 'f(y)', { hue: 'cobalt', prefer: 'ne', priority: 3, show: on });
      fig.point(s => [s.x0, s.mean], { hue: 'persimmon' });
      fig.label(s => [s.x0 + 1.3 * bell(s.mean, s.mean, s.sd), s.mean], String.raw`f(y\mid x)`, { hue: 'marigold', prefer: 'e', priority: 4 });
      fig.handle({ at: s => [s.x0, 2.5], to: q => ({ x0: q[0] }), key: 'x0', snap: 0.1, axis: 'x', hue: 'marigold', name: 'Position of the slice' });
    }
  };

  /* ================= Lagrange multipliers ================= */
  const FIELDS = {
    ramp: { label: 'Ramp', f: (x, y) => 2.1 + 0.32 * x + 0.24 * y, grad: () => [0.32, 0.24] },
    saddle: { label: 'Saddle', f: (x, y) => 2.1 + 0.3 * x * y, grad: (x, y) => [0.3 * y, 0.3 * x] },
    bowl: { label: 'Bowl', f: (x, y) => 1.35 + 0.17 * ((x - 0.3) ** 2 + (y + 0.2) ** 2), grad: (x, y) => [0.34 * (x - 0.3), 0.34 * (y + 0.2)] }
  };
  /* Constraint curves g(x, y) = constant with a parameter t from 0 to 1. */
  const LIMITS = {
    circle: { label: 'Circle', closed: true, at: t => [1.5 * Math.cos(TAU * t), 1.5 * Math.sin(TAU * t)], g: (x, y) => [2 * x, 2 * y], find: (x, y) => Math.atan2(y, x) / TAU },
    ellipse: { label: 'Ellipse', closed: true, at: t => [1.8 * Math.cos(TAU * t), 1.1 * Math.sin(TAU * t)], g: (x, y) => [2 * x / 3.24, 2 * y / 1.21], find: (x, y) => Math.atan2(y / 1.1, x / 1.8) / TAU },
    line: { label: 'Line', closed: false, at: t => [mix(-1.6, 1.9, t), mix(1.9, -1.6, t)], g: () => [1, 1], find: (x, y) => clamp(((x - y) / 2 + 1.75) / 3.5, 0, 1) }
  };
  const extremes = memo((field, limit) => {
    const values = range(4001, i => FIELDS[field].f(...LIMITS[limit].at(i / 4000)));
    return [Math.min(...values), Math.max(...values)];
  });

  /* Goal solution: the place on this path where `off`, in degrees, is smallest, and the nearest one of equals.
     Some paths have no such place. Then another path or surface takes over. */
  const seek = off => s => {
    const limits = [s.limit, ...Object.keys(LIMITS)];
    const tries = [s.field, ...Object.keys(FIELDS)].flatMap(field => limits.map(limit => [field, limit]));
    for (const [field, limit] of tries) {
      const spots = range(401, i => { const t = round(i / 400, 0.0025); const q = lagrange.derive({ field, limit, t }); return { t, off: off(q, (q.height - q.lowest) / (q.highest - q.lowest)) + 0.05 * Math.abs(t - s.t) }; });
      const best = spots.reduce((a, b) => (b.off < a.off ? b : a));
      if (best.off < 1) return { field, limit, t: best.t };
    }
    return {};
  };

  const lagrange = {
    id: 'lab.lagrange',
    kind: '3d',
    title: 'The highest point on a path',
    tags: ['multivariable calculus', 'lagrange multipliers', 'optimization', 'constraint', 'gradient'],
    params: {
      field: { default: 'ramp', options: Object.keys(FIELDS) },
      limit: { default: 'circle', options: Object.keys(LIMITS) },
      t: { default: 0.94, min: 0, max: 1, step: 0.0025 }
    },
    controls: [
      { type: 'slider', key: 't', label: 'Position on the path', format: v => `${Math.round(100 * v)}%`, animate: null },
      { type: 'segmented', key: 'field', label: 'Surface', options: Object.keys(FIELDS).map(value => ({ value, label: FIELDS[value].label })) },
      { type: 'segmented', key: 'limit', label: 'Path', options: Object.keys(LIMITS).map(value => ({ value, label: LIMITS[value].label })) }
    ],
    derive(s) {
      const { f, grad } = FIELDS[s.field];
      const [x, y] = LIMITS[s.limit].at(s.t);
      const df = grad(x, y);
      const dg = LIMITS[s.limit].g(x, y);
      const [lowest, highest] = extremes(s.field, s.limit);
      const angle = Math.atan2(Math.abs(df[0] * dg[1] - df[1] * dg[0]), Math.abs(df[0] * dg[0] + df[1] * dg[1])) / DEG;
      return { x, y, df, dg, height: f(x, y), angle, aligned: angle < 1.5, lambda: (df[0] * dg[0] + df[1] * dg[1]) / (dg[0] ** 2 + dg[1] ** 2), lowest, highest };
    },
    readout: [
      { label: 'Height $f$', value: s => tidy(s.height, 3) },
      { label: 'Angle between the gradient lines', value: s => `${tidy(s.angle, 1)}\u00b0` },
      { label: 'Multiplier $\\lambda$', value: s => (s.aligned ? tidy(s.lambda) : 'none yet') }
    ],
    describe: s => `A path in the shape of a ${s.limit}, lifted onto a surface called ${FIELDS[s.field].label.toLowerCase()}. The marked point is at x ${tidy(s.x)}, y ${tidy(s.y)}, with height ${tidy(s.height, 3)}. Along the path the height runs from ${tidy(s.lowest, 3)} to ${tidy(s.highest, 3)}. On the map below, the gradients of f and g lie on lines ${tidy(s.angle, 1)} degrees apart. ${s.aligned ? 'They line up, so the level curve touches the path without crossing it.' : 'The level curve crosses the path, so moving along the path still changes the height.'}`,
    goals: {
      highest: { prompt: 'Move to the highest point of the path.', check: s => s.angle < 3 && s.height > s.highest - 0.01 * (s.highest - s.lowest), solution: seek((q, level) => (level > 0.995 ? q.angle : 90)) },
      lowest: { prompt: 'Move to the lowest point of the path.', check: s => s.angle < 3 && s.height < s.lowest + 0.01 * (s.highest - s.lowest), solution: seek((q, level) => (level < 0.005 ? q.angle : 90)) },
      crossing: { prompt: 'Find a point where the two gradients are perpendicular.', check: s => s.angle > 87, solution: seek(q => 90 - q.angle) },
      local: { prompt: 'Find a point where the gradients line up and the height is neither the highest nor the lowest.', check: s => s.angle < 2 && s.height < s.highest - 0.05 * (s.highest - s.lowest) && s.height > s.lowest + 0.05 * (s.highest - s.lowest), solution: seek((q, level) => (level > 0.08 && level < 0.92 ? q.angle : 90)) }
    },
    camera: { position: [3.6, -6.8, 5], fov: 26, target: [0, 0, 1.2], fit: 3.1 },
    floor: { lines: false, reach: 5, range: 3.6 },
    build({ kit, lab }) {
      const f = (x, y, s) => FIELDS[s.field].f(x, y);
      const both = ['field', 'limit'];
      const path = s => range(LIMITS[s.limit].closed ? 144 : 145, i => LIMITS[s.limit].at(i / 144));
      const lifted = s => path(s).map(([x, y]) => [x, y, f(x, y, s) + 0.01]);
      const on = s => [s.x, s.y, s.height];
      const flat = s => [s.x, s.y, 0.02];
      kit.surface(f, { x: SPAN, y: SPAN, hue: 'cobalt', opacity: 0.62, isolines: 10, deps: ['field'] });
      kit.segments(s => levelLines(FIELDS[s.field].f, { x: SPAN, y: SPAN }), { hue: 'cobalt', tone: 'mute', width: 1.3, deps: ['field'] });
      kit.polyline([[-2, -2, 0], [2, -2, 0], [2, 2, 0], [-2, 2, 0]], { closed: true, hue: 'muted', tone: 'mute', width: 1.5 });
      const loop = s => LIMITS[s.limit].closed;
      [true, false].forEach(closed => {
        const show = s => loop(s) === closed;
        kit.tube(lifted, { closed, hue: 'persimmon', radius: 0.035, deps: both, show });
        kit.polyline(s => path(s).map(([x, y]) => [x, y, 0.01]), { closed, hue: 'persimmon', width: 3, deps: both, show });
      });
      /* The level curve through the point, on the surface and on the map. */
      [1, 0].forEach(up => kit.segments(s => levelLines(FIELDS[s.field].f, { x: SPAN, y: SPAN, levels: [s.height], lift: () => (up ? s.height + 0.012 : 0.012) }), { hue: 'ink', width: 2.6 }));
      kit.segments(s => [[on(s), flat(s)]], { hue: 'muted', width: 1.6, dash: [0.07, 0.06] });
      const tip = (s, v, l) => { const n = Math.hypot(...v) || 1; return [s.x + v[0] / n * l, s.y + v[1] / n * l, 0.02]; };
      const long = s => 2.2 * Math.hypot(...s.df);
      kit.arrow({ from: flat, to: s => tip(s, s.dg, 0.62), hue: 'persimmon', width: 1.1, glow: s => (s.aligned ? 1 : 0), key: true });
      kit.arrow({ from: flat, to: s => tip(s, s.df, long(s)), hue: 'cobalt', width: 1.1, glow: s => (s.aligned ? 1 : 0), key: true });
      kit.label(s => tip(s, s.dg, 0.66), String.raw`\nabla g`, { hue: 'persimmon', prefer: 'se', gap: 12, priority: 4, occlude: false });
      kit.label(s => tip(s, s.df, long(s) + 0.05), String.raw`\nabla f`, { hue: 'cobalt', prefer: 'e', priority: 4, occlude: false });
      kit.handle({
        at: on, plane: s => ({ point: on(s), normal: [0, 0, 1], axes: (() => { const d = Math.sign(LIMITS[s.limit].at(s.t + 1e-4)[0] - s.x) || 1; const u = unit([...LIMITS[s.limit].at(s.t + 1e-4), 0].map((v, i) => v - [s.x, s.y, 0][i])); return [scale(u, d), scale(u, u[1] >= 0 ? 1 : -1)]; })() }),
        to(p, s, via) {
          const q = via === 'keys' ? p : hitSurface(lab.eye, p, FIELDS[s.field].f, SPAN, SPAN);
          if (!q) return {};
          const t = LIMITS[s.limit].find(q[0], q[1]);
          return { t: t < 0 ? t + 1 : t };
        },
        step: 0.05, hue: 'marigold', label: 'Point on the path', value: s => `x ${tidy(s.x)}, y ${tidy(s.y)}, height ${tidy(s.height)}`
      });
      return {};
    },
    view: { x: [-2.7, 2.7], y: [-2.2, 2.2] },
    fallback(fig) {
      const f = (x, y, s) => FIELDS[s.field].f(x, y);
      fig.contour(f, range(18, i => 1.3 + 0.12 * i), { hue: 'cobalt', width: 1.3, opacity: 0.55 });
      fig.contour(f, s => [s.height], { hue: 'ink', width: 2.6 });
      fig.parametric((t, s) => LIMITS[s.limit].at(t), [0, 1], { hue: 'persimmon', width: 3.5 });
      const tip = (s, v, l) => { const n = Math.hypot(...v) || 1; return [s.x + v[0] / n * l, s.y + v[1] / n * l]; };
      fig.vector(s => [s.x, s.y], s => tip(s, s.dg, 0.62), { hue: 'persimmon', label: String.raw`\nabla g` });
      fig.vector(s => [s.x, s.y], s => tip(s, s.df, 2.2 * Math.hypot(...s.df)), { hue: 'cobalt', label: String.raw`\nabla f` });
      fig.handle({ at: s => [s.x, s.y], to: (q, s) => { const t = LIMITS[s.limit].find(...q); return { t: t < 0 ? t + 1 : t }; }, step: 0.08, hue: 'marigold', name: 'Point on the path', valueText: s => { const [x, y] = LIMITS[s.limit].at(s.t); return `x ${tidy(x)}, y ${tidy(y)}, height ${tidy(FIELDS[s.field].f(x, y))}`; } });
    }
  };

  /* ================= Surface area ================= */
  const DOME = { k: 0.4, R: 1.7 };
  const BALL = 1.5;
  const TORUS = { R: 1.4, r: 0.6 };
  /* Each surface gives position and both partial derivatives; r_u x r_v times `sign` points outward. */
  /* `gap` is positive outside the surface, zero on it, and negative inside. */
  const SKINS = {
    dome: {
      label: 'Dome', u: [0, TAU], v: [0, DOME.R], at: (u, v) => [v * Math.cos(u), v * Math.sin(u), 0.6 - DOME.k * v * v],
      gap: p => p[2] - 0.6 + DOME.k * (p[0] ** 2 + p[1] ** 2),
      du: (u, v) => [-v * Math.sin(u), v * Math.cos(u), 0], dv: (u, v) => [Math.cos(u), Math.sin(u), -2 * DOME.k * v], sign: -1,
      area: Math.PI / (6 * DOME.k ** 2) * ((1 + 4 * DOME.k ** 2 * DOME.R ** 2) ** 1.5 - 1), find: p => [Math.atan2(p[1], p[0]), Math.hypot(p[0], p[1])]
    },
    sphere: {
      label: 'Sphere', u: [0, TAU], v: [0, Math.PI], at: (u, v) => [BALL * Math.sin(v) * Math.cos(u), BALL * Math.sin(v) * Math.sin(u), BALL * Math.cos(v)],
      gap: p => norm(p) - BALL,
      du: (u, v) => [-BALL * Math.sin(v) * Math.sin(u), BALL * Math.sin(v) * Math.cos(u), 0], dv: (u, v) => [BALL * Math.cos(v) * Math.cos(u), BALL * Math.cos(v) * Math.sin(u), -BALL * Math.sin(v)], sign: -1,
      area: 4 * Math.PI * BALL ** 2, find: p => [Math.atan2(p[1], p[0]), Math.acos(clamp(p[2] / (norm(p) || 1), -1, 1))]
    },
    torus: {
      label: 'Torus', u: [0, TAU], v: [0, TAU], at: (u, v) => [(TORUS.R + TORUS.r * Math.cos(v)) * Math.cos(u), (TORUS.R + TORUS.r * Math.cos(v)) * Math.sin(u), TORUS.r * Math.sin(v)],
      gap: p => Math.hypot(Math.hypot(p[0], p[1]) - TORUS.R, p[2]) - TORUS.r,
      du: (u, v) => [-(TORUS.R + TORUS.r * Math.cos(v)) * Math.sin(u), (TORUS.R + TORUS.r * Math.cos(v)) * Math.cos(u), 0], dv: (u, v) => [-TORUS.r * Math.sin(v) * Math.cos(u), -TORUS.r * Math.sin(v) * Math.sin(u), TORUS.r * Math.cos(v)], sign: 1,
      area: 4 * Math.PI ** 2 * TORUS.R * TORUS.r, find: p => [Math.atan2(p[1], p[0]), Math.atan2(p[2], Math.hypot(p[0], p[1]) - TORUS.R)]
    }
  };
  /* Flat tangent tiles, 2n around and n across, each centered on its patch. */
  const tilesOf = memo((name, n) => {
    const S = SKINS[name];
    const [hu, hv] = [(S.u[1] - S.u[0]) / (2 * n), (S.v[1] - S.v[0]) / n];
    const tiles = [];
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < 2 * n; i++) {
        const [u, v] = [S.u[0] + (i + 0.5) * hu, S.v[0] + (j + 0.5) * hv];
        const center = S.at(u, v);
        const a = scale(S.du(u, v), hu);
        const b = scale(S.dv(u, v), hv);
        const normal = scale(cross(a, b), S.sign);
        tiles.push({ center, a, b, normal, area: norm(normal) });
      }
    }
    return { tiles, sum: tiles.reduce((t, q) => t + q.area, 0), largest: Math.max(...tiles.map(q => q.area)) };
  });
  const tileCorners = ({ center, a, b }, sign = 1) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => add(center, add(scale(a, i / 2), scale(b, j * sign / 2))));

  /* Goal solution: the middle of the nearest of the largest tiles on the upper side of the torus. */
  function largestTile(s) {
    const n = Math.round(s.n);
    const cover = tilesOf('torus', n);
    const spots = cover.tiles.map((q, i) => ({ area: q.area, u: (i % (2 * n) + 0.5) / (2 * n), v: (Math.floor(i / (2 * n)) + 0.5) / n })).filter(q => q.v < 0.5 && q.area > 0.9995 * cover.largest);
    const far = p => Math.hypot(p.u - s.u, p.v - s.v);
    const { u, v } = spots.reduce((a, b) => (far(b) < far(a) - 1e-9 ? b : a));
    return { skin: 'torus', u, v };
  }
  function finerTiles(s) {
    const skin = s.skin === 'torus' ? 'dome' : s.skin;
    return { skin, n: refine(s.n, 3, 16, n => Math.abs(tilesOf(skin, n).sum / SKINS[skin].area - 1) < 0.0017) };
  }

  const surfaceArea = {
    id: 'lab.surface-area',
    kind: '3d',
    title: 'Flat tiles on a curved surface',
    tags: ['multivariable calculus', 'surface area', 'parametric surface', 'cross product', 'normal vector'],
    params: {
      skin: { default: 'dome', options: Object.keys(SKINS) },
      n: { default: 4, min: 3, max: 16, step: 1, discrete: true },
      u: { default: 0.94, min: 0, max: 0.9999 }, v: { default: 0.62, min: 0, max: 0.9999 },
      arrows: { default: true, label: 'Show the edges and the normal of the marked tile' }
    },
    controls: [
      { type: 'slider', key: 'n', label: 'Tiles across' },
      { type: 'segmented', key: 'skin', label: 'Surface', options: Object.keys(SKINS).map(value => ({ value, label: SKINS[value].label })) }
    ],
    derive(s) {
      const n = Math.round(s.n);
      const cover = tilesOf(s.skin, n);
      const index = Math.min(n - 1, Math.floor(s.v * n)) * 2 * n + Math.min(2 * n - 1, Math.floor(s.u * 2 * n));
      const tile = cover.tiles[index];
      const exact = SKINS[s.skin].area;
      return { cover, tile, index, tileArea: tile.area, tilt: tile.normal[2] / (tile.area || 1), sum: cover.sum, exact, error: Math.abs(cover.sum - exact) / exact };
    },
    readout: [
      { label: 'This tile', hue: 'marigold', value: s => tidy(s.tileArea, 3) },
      { label: 'All tiles', value: s => tidy(s.sum, 3) },
      { label: 'Surface area', value: s => tidy(s.exact, 3) },
      { label: 'Miss', value: s => `${tidy(100 * s.error)}%` }
    ],
    describe: s => `A ${s.skin} covered by ${2 * Math.round(s.n) ** 2} flat tiles that touch it. The marked tile is a parallelogram with area ${tidy(s.tileArea, 3)}${s.arrows ? ', the length of the cross product of its two edges' : ''}. All tiles together have area ${tidy(s.sum, 3)}. The surface has area ${tidy(s.exact, 3)}, so the tiles miss by ${tidy(100 * s.error)} percent.`,
    goals: {
      close: { prompt: 'On the dome or the sphere, use smaller tiles until they miss the area by less than a fifth of a percent.', check: s => s.skin !== 'torus' && s.error < 0.002, solution: finerTiles },
      largest: { prompt: 'On the torus, find one of the largest tiles.', check: s => s.skin === 'torus' && s.tileArea > 0.999 * s.cover.largest, solution: largestTile },
      smallest: { prompt: 'On the sphere, find a tile near a pole, where tiles are smallest.', check: s => s.skin === 'sphere' && s.tileArea < 1.01 * Math.min(...s.cover.tiles.map(q => q.area)), solution: s => ({ skin: 'sphere', v: 0.5 / Math.round(s.n) }) }
    },
    camera: { position: [3.8, -6.4, 4.4], fov: 26, target: [0, 0, 0.05], fit: 2.42 },
    floor: { z: -1.75, step: 1, reach: 4.4, range: 2.6 },
    build({ kit, lab }) {
      const same = ['skin', 'n'];
      const S = s => SKINS[s.skin];
      kit.parametric((u, v, s) => { const { u: a, v: b, at, sign, du, dv } = S(s); const [x, y] = [mix(...a, u), mix(...b, v)]; return sub(at(x, y), scale(unit(cross(du(x, y), dv(x, y))), sign * 0.02)); }, { u: [0, 1], v: [0, 1], segments: [96, 48], wrapU: true, hue: 'iris', deps: ['skin'] });
      kit.solid({ polygons: s => s.cover.tiles.filter((_, i) => i !== s.index).map(t => tileCorners(t, S(s).sign)) }, { hue: 'cobalt', backTone: 'clay', deps: same.concat('index') });
      kit.polygon(s => tileCorners(s.tile, S(s).sign).map(p => add(p, scale(unit(s.tile.normal), 0.012))), { hue: 'marigold', key: true });
      const corner = s => add(tileCorners(s.tile)[0], scale(unit(s.tile.normal), 0.03));
      const named = s => s.arrows;
      kit.arrow({ from: corner, to: s => add(corner(s), s.tile.a), hue: 'persimmon', width: 1, show: named });
      kit.arrow({ from: corner, to: s => add(corner(s), s.tile.b), hue: 'teal', width: 1, show: named });
      /* The normal is the cross product of the edges, in the order that points outward. Its length grows with the tile. */
      const high = s => add(s.tile.center, scale(s.tile.normal, 1.6));
      kit.arrow({ from: s => s.tile.center, to: high, hue: 'ink', width: 1.15, key: true, show: named });
      kit.label(s => add(corner(s), scale(s.tile.a, 0.55)), String.raw`\mathbf r_u\,\Delta u`, { hue: 'persimmon', prefer: 's', priority: 4, occlude: false, show: named });
      kit.label(s => add(corner(s), scale(s.tile.b, 0.55)), String.raw`\mathbf r_v\,\Delta v`, { hue: 'teal', prefer: 'w', priority: 4, occlude: false, show: named });
      kit.label(high, s => (S(s).sign > 0 ? String.raw`\mathbf r_u\times\mathbf r_v` : String.raw`\mathbf r_v\times\mathbf r_u`), { hue: 'ink', prefer: 'n', priority: 3, occlude: false, show: named });
      kit.handle({
        /* Arrow keys move in the plane of the screen. The pointer picks the surface point on its line of sight. */
        at: s => S(s).at(mix(...S(s).u, s.u), mix(...S(s).v, s.v)),
        plane: s => ({ point: S(s).at(mix(...S(s).u, s.u), mix(...S(s).v, s.v)), normal: scale(lab.forward(), -1) }),
        to(p, s, via) {
          const { u, v, find, gap } = S(s);
          const dir = unit(sub(p, lab.eye));
          const middle = -dot(lab.eye, dir);
          const [a, b] = find(via === 'keys' ? p : firstMeeting(t => add(lab.eye, scale(dir, t)), gap, middle - 2.2, middle + 2.2));
          const wrap = (x, [lo, hi]) => { const q = (x - lo) / (hi - lo); return q - Math.floor(q); };
          return { u: wrap(a, u), v: s.skin === 'torus' ? wrap(b, v) : clamp((b - v[0]) / (v[1] - v[0]), 0, 0.9999) };
        },
        step: 0.12, hue: 'marigold', label: 'Marked tile', value: s => `area ${tidy(s.tileArea, 3)}`
      });
      return {};
    },
    view: { x: [-0.35, 6.2], y: [-0.5, 3.5] },
    fallback(fig) {
      /* The parameter rectangle. A darker cell stands for a larger tile on the surface. */
      const n = s => Math.round(s.n);
      fig.tiles(s => s.cover.tiles.map((t, i) => ({ x: ((i % (2 * n(s))) + 0.5) * 6 / (2 * n(s)), y: (Math.floor(i / (2 * n(s))) + 0.5) * 3 / n(s), w: 6 / (2 * n(s)), h: 3 / n(s), hue: i === s.index ? 'marigold' : 'cobalt', opacity: i === s.index ? 1 : 0.12 + 0.75 * t.area / s.cover.largest })), { hue: 'cobalt', stroke: 'paper', line: 1.4 });
      fig.rect([0, 0], 6, 3, { hue: 'ink', width: 1.6 });
      fig.label([3, 0], 'u', { prefer: 's' });
      fig.label([0, 1.5], 'v', { prefer: 'w' });
      fig.handle({ at: s => [6 * s.u, 3 * s.v], to: q => ({ u: clamp(q[0] / 6, 0, 0.9999), v: clamp(q[1] / 3, 0, 0.9999) }), step: 0.2, hue: 'marigold', name: 'Marked tile', valueText: s => { const n = Math.round(s.n); return `row ${Math.min(n, Math.floor(s.v * n) + 1)} of ${n}, column ${Math.min(2 * n, Math.floor(s.u * 2 * n) + 1)} of ${2 * n}`; } });
    }
  };

  /* ================= Two paths, two limits ================= */
  const RIM = 1.7;
  const TALL = 1.7;                      /* vertical stretch of the drawing */
  const CLIFFS = {
    ridge: { label: String.raw`$\frac{xy}{x^2+y^2}$`, f: (x, y) => x * y / (x * x + y * y) },
    fold: { label: String.raw`$\frac{x^2y}{x^4+y^2}$`, f: (x, y) => x * x * y / (x ** 4 + y * y) },
    calm: { label: String.raw`$\frac{x^2y}{x^2+y^2}$`, f: (x, y) => x * x * y / (x * x + y * y) }
  };
  /* On the fold the second path is the parabola y = m x^2 with m = tan(b); every other path is a ray. */
  const bent = (surface, k) => surface === 'fold' && k === 1;
  const edgeOf = memo(b => { const m = Math.tan(b * DEG); return Math.sqrt((Math.sqrt(1 + 4 * m * m * RIM * RIM) - 1) / (2 * m * m) || RIM * RIM); });
  function walk(surface, k, angle, q) {
    if (bent(surface, k)) { const x = edgeOf(angle) * q; return [x, Math.tan(angle * DEG) * x * x]; }
    return [RIM * q * Math.cos(angle * DEG), RIM * q * Math.sin(angle * DEG)];
  }
  /* Limit of f along a path, found by hand: rays on the ridge keep the height sin(2a)/2, the fold gives 0 on rays and sin(2b)/2 on parabolas. */
  function limitAlong(surface, k, angle) {
    if (surface === 'calm' || (surface === 'fold' && k === 0)) return 0;
    return Math.sin(2 * angle * DEG) / 2;
  }
  /* The point at distance r on the parabola y = m x^2 with m = tan(u). Past a quarter turn the point lies on the left half. */
  function onFold(u, r) {
    const left = u > Math.PI / 2;
    const w = clamp(left ? Math.PI - u : u, -Math.PI / 2 + 1e-7, Math.PI / 2 - 1e-7);
    const k = Math.tan(w) * r;
    const sine = Math.abs(k) < 1e-9 ? k : (Math.sqrt(1 + 4 * k * k) - 1) / (2 * k);
    return [(left ? -1 : 1) * r * Math.sqrt(Math.max(0, 1 - sine * sine)), r * sine];
  }
  /* The angle of a path whose outer end is dragged to p, in steps of five degrees. */
  const aim = (surface, k, p) => (Math.round((bent(surface, k) ? Math.atan2(p[1], Math.max(0.05, p[0]) ** 2) : Math.atan2(p[1], p[0])) / DEG / 5) * 5 + 360) % 360;
  /* Twenty-four level curves for the map: rays, parabolas, or loops through the origin. */
  const levelPaths = memo(surface => {
    if (surface === 'calm') {
      return [0.1, 0.25, 0.4, 0.55, 0.7, 0.85].flatMap(h => [0, 1, 2, 3].map(q => {
        const reach = u => h / 1.7 / Math.max(1e-9, Math.cos(u) ** 2 * Math.sin(u));
        const inside = range(1501, i => mix(0.001, Math.PI / 2 - 0.001, i / 1500)).filter(u => reach(u) <= RIM);
        return inside.filter((u, i) => i % 12 === 0 || i === inside.length - 1).map(u => [(q % 2 ? -1 : 1) * reach(u) * Math.cos(u), (q > 1 ? -1 : 1) * reach(u) * Math.sin(u)]);
      }));
    }
    return range(24, i => { const u = -Math.PI / 2 + TAU * i / 24; return range(41, j => { const r = RIM * j / 40; return surface === 'ridge' ? [r * Math.cos(u), r * Math.sin(u)] : onFold(u, r); }); });
  });
  const heightOn = (surface, k, angle, q) => (q < 1e-9 ? limitAlong(surface, k, angle) : CLIFFS[surface].f(...walk(surface, k, angle, q)));

  /* Goal solutions turn each path to the nearest angle that works. */
  const nearestOf = (angle, list) => list.reduce((a, b) => (Math.abs(b - angle) < Math.abs(a - angle) ? b : a));
  const widen = s => {
    const [p, q] = [[45, 225], [135, 315]];
    const one = { a: nearestOf(s.a, p), b: nearestOf(s.b, q) };
    const two = { a: nearestOf(s.a, q), b: nearestOf(s.b, p) };
    const turn = o => Math.abs(o.a - s.a) + Math.abs(o.b - s.b);
    return Object.assign({ surface: 'ridge' }, turn(two) < turn(one) ? two : one);
  };
  const bend = s => ({ surface: 'fold', b: nearestOf(s.b, [45, 315]) });
  function walkIn(s) {
    if (s.gap > 0.35) return { t: 0 };
    return Object.assign(s.surface === 'fold' ? bend(s) : widen(s), { t: 0 });
  }
  /* xy/(x^2+y^2) = sin(2 angle)/2 has the same value at a and at 90 - a, and half a turn away from each. */
  function matchPaths(s) {
    const twins = [90 - s.a, 270 - s.a, 450 - s.a, s.a + 180, s.a - 180].filter(b => b >= 0 && b <= 355 && Math.abs(((b - s.a) % 360 + 540) % 360 - 180) >= 20);
    return { surface: 'ridge', b: nearestOf(s.b, twins) };
  }

  const twoPaths = {
    id: 'lab.two-paths',
    kind: '3d',
    title: 'Two paths to the same point',
    tags: ['multivariable calculus', 'limits', 'continuity', 'path dependence'],
    params: {
      surface: { default: 'ridge', options: Object.keys(CLIFFS) },
      a: { default: 20, min: 0, max: 355, step: 5 }, b: { default: 290, min: 0, max: 355, step: 5 },
      t: { default: 0.75, min: 0, max: 1, step: 0.01 }
    },
    constrain(next) {
      /* A parabola needs a finite steepness, so its angle stays between -85 and 85 degrees. */
      if (next.surface === 'fold') { const b = (next.b + 180) % 360 - 180; next.b = (clamp(b, -80, 80) + 360) % 360; }
      return next;
    },
    controls: [
      { type: 'segmented', key: 'surface', label: 'Surface', options: Object.keys(CLIFFS).map(value => ({ value, label: CLIFFS[value].label })), animate: null },
      { type: 'slider', key: 't', id: 'distance', label: 'Distance left', format: v => `${Math.round(100 * v)}%`, animate: null },
      { type: 'play', key: 't', id: 'walk', from: 1, to: 0, label: 'Walk to the origin', duration: 4200 }
    ],
    derive(s) {
      const [h1, h2] = [heightOn(s.surface, 0, s.a, s.t), heightOn(s.surface, 1, s.b, s.t)];
      const [l1, l2] = [limitAlong(s.surface, 0, s.a), limitAlong(s.surface, 1, s.b)];
      return { h1, h2, limit1: l1, limit2: l2, gap: Math.abs(l1 - l2), apart: Math.abs(((s.a - s.b) % 360 + 540) % 360 - 180) };
    },
    readout: [
      { label: 'Path 1 now', hue: 'persimmon', value: s => tidy(s.h1) },
      { label: 'Path 2 now', hue: 'teal', value: s => tidy(s.h2) },
      { label: 'Gap at the origin', value: s => tidy(s.gap) }
    ],
    describe: s => `A surface with a hole at the origin and two paths that lead there. ${s.surface === 'fold' ? `Path 1 is a straight line at ${s.a} degrees. Path 2 is a parabola.` : `Path 1 comes from ${s.a} degrees and path 2 from ${s.b} degrees.`} With ${Math.round(100 * s.t)} percent of the way left, the heights are ${tidy(s.h1)} and ${tidy(s.h2)}. At the origin they approach ${tidy(s.limit1)} and ${tidy(s.limit2)}. ${s.gap > 0.005 ? 'The two values differ, so the function has no limit there.' : s.surface === 'calm' ? 'On this surface every path approaches 0.' : 'These two paths agree. Other paths do not.'}`,
    goals: {
      widest: { prompt: 'Turn the paths until the gap at the origin is as wide as possible.', check: s => s.gap > 0.995, solution: widen },
      arrive: { prompt: 'Walk both paths to the origin and end at two different heights.', check: s => s.t < 0.015 && s.gap > 0.3, solution: walkIn },
      agree: { prompt: 'On the first surface, find two different directions with the same limit.', check: s => s.surface === 'ridge' && s.gap < 0.005 && s.apart > 4, solution: matchPaths },
      parabola: { prompt: 'On the second surface every line gives 0. Bend the parabola so that it gives at least 0.45.', check: s => s.surface === 'fold' && Math.abs(s.limit2) >= 0.45, solution: bend }
    },
    camera: { position: [4, -6.4, 4.2], fov: 26, target: [0, 0, 0], fit: 2.35 },
    floor: { z: -1.35, step: 1, reach: 4.2, range: 2.6 },
    build({ kit }) {
      const up = ([x, y], h, off = 0) => [x, y, TALL * h + off];
      /* The mesh follows the level curves, so the surface stays sharp all the way to the origin. */
      const patch = (u, r, s) => {
        if (s.surface !== 'fold') { const h = s.surface === 'ridge' ? Math.sin(2 * u) / 2 : r * Math.cos(u) ** 2 * Math.sin(u); return up([r * Math.cos(u), r * Math.sin(u)], h); }
        return up(onFold(u, r), Math.sin(2 * (u > Math.PI / 2 ? Math.PI - u : u)) / 2);
      };
      const turn = [-Math.PI / 2, 1.5 * Math.PI];
      kit.parametric(patch, { u: turn, v: [0.002, RIM], segments: [144, 36], hue: 'cobalt', lines: [24, 1], lineTone: 'edge', opacity: 0.9, deps: ['surface'] });
      kit.polyline(s => range(193, i => patch(mix(...turn, i / 192), RIM, s)), { hue: 'cobalt', tone: 'edge', width: 2, deps: ['surface'] });
      kit.segments([[[0, 0, -1.15], [0, 0, 1.15]]], { hue: 'ink', width: 1.8, dash: [0.07, 0.05] });
      [['persimmon', 'a', 'h1', 'e'], ['teal', 'b', 'h2', 'w']].forEach(([hue, key, height, prefer], k) => {
        const spot = (s, q, off = 0) => up(walk(s.surface, k, s[key], q), heightOn(s.surface, k, s[key], q), off);
        kit.polyline(s => range(61, i => spot(s, i / 60, 0.014)), { hue, width: 2, tone: 'pure', dash: [0.07, 0.05] });
        kit.polyline(s => range(61, i => spot(s, mix(s.t, 1, i / 60), 0.016)), { hue, width: 4.4, show: s => s.t < 0.995 });
        kit.points(s => [spot(s, s.t, 0.05)], { hue, size: 1.9 });
        kit.label(s => spot(s, s.t, 0.05), s => digits(s[height]), { hue, prefer, gap: 13, priority: 4, occlude: false });
        kit.handle({
          at: s => { const [x, y, z] = spot(s, 1); const l = Math.hypot(x, y); return [x * (l + 0.14) / l, y * (l + 0.14) / l, z]; }, plane: s => ({ point: spot(s, 1), normal: [0, 0, 1], axes: (() => { const [x, y] = walk(s.surface, k, s[key], 1); const d = [-y / RIM, x / RIM, 0]; return [d, d]; })() }),
          to(p, s) {
            return { [key]: aim(s.surface, k, p) };
          },
          step: 0.18, hue, label: `Direction of path ${k + 1}`, value: s => (bent(s.surface, k) ? `parabola with steepness ${tidy(Math.tan(s[key] * DEG))}` : `${s[key]} degrees`)
        });
      });
      return {};
    },
    view: { x: [-2.05, 5.05], y: [-2, 2] },
    fallback(fig) {
      /* Left: the map of level curves with both paths. Right: height along each path against the distance that is left. */
      fig.circle([0, 0], RIM, { hue: 'cobalt', width: 1.8 });
      range(24, i => fig.polyline(s => levelPaths(s.surface)[i], { hue: 'cobalt', width: 1.2, opacity: 0.5 }));
      const X = 2.75;
      const chart = (d, h) => [X + 1.15 * d, 2.6 * h];
      fig.segment(chart(0, 0), chart(1.85, 0), { hue: 'muted', width: 1.6 });
      fig.segment(chart(0, -0.6), chart(0, 0.6), { hue: 'muted', width: 1.6 });
      [0.5, -0.5].forEach(h => { fig.segment(chart(0, h), chart(1.8, h), { hue: 'muted', dash: true, width: 1.2 }); fig.label(chart(0, h), h > 0 ? '0.5' : '-0.5', { prefer: 'w' }); });
      fig.label(chart(0, 0.6), String.raw`\text{height}`, { prefer: 'n' });
      [['persimmon', 'a', 'h1', 'limit1'], ['teal', 'b', 'h2', 'limit2']].forEach(([hue, key, height, limit], k) => {
        const spot = (s, q) => walk(s.surface, k, s[key], q);
        const point = (s, q) => chart(Math.hypot(...spot(s, q)), heightOn(s.surface, k, s[key], q));
        fig.parametric((q, s) => spot(s, q), [0, 1], { hue, width: 3.4 });
        fig.point(s => spot(s, s.t), { hue, r: 6 });
        fig.parametric((q, s) => point(s, q), [0, 1], { hue, width: 3 });
        fig.point(s => chart(0, s[limit]), { hue, open: true });
        fig.point(s => point(s, s.t), { hue, r: 6 });
        fig.label(s => point(s, s.t), s => digits(s[height]), { hue, prefer: s => (s[height] >= s[k ? 'h1' : 'h2'] ? 'n' : 's'), priority: 4 });
        fig.handle({ at: s => spot(s, 1), to: (q, s) => ({ [key]: aim(s.surface, k, q) }), step: 0.2, hue, name: `Direction of path ${k + 1}`, valueText: s => (bent(s.surface, k) ? `parabola with steepness ${tidy(Math.tan(s[key] * DEG))}` : `${s[key]} degrees`) });
      });
      fig.point([0, 0], { hue: 'ink', open: true, r: 5 });
      fig.handle({ at: s => chart(RIM * s.t, -0.7), to: q => ({ t: clamp((q[0] - X) / 1.15 / RIM, 0, 1) }), key: 't', axis: 'x', snap: 0.01, hue: 'marigold', name: 'Distance left', valueText: s => `${Math.round(100 * s.t)} percent` });
    }
  };

  /* ================= Planes: a point, a normal, a distance, a line ================= */
  const REACH_P = 1;
  const REACH_Q = 1.6;
  const SHAFT = 1.15;
  const facing = (tilt, turn) => [Math.sin(tilt * DEG) * Math.cos(turn * DEG), Math.sin(tilt * DEG) * Math.sin(turn * DEG), Math.cos(tilt * DEG)];
  /* The angles of a direction, in whole degrees. A vertical normal has no compass direction, so it keeps the present one. */
  function anglesOf(v, turn) {
    const [x, y, z] = unit(v);
    return { tilt: Math.round(Math.acos(clamp(z, -1, 1)) / DEG), turn: Math.hypot(x, y) < 0.02 ? turn : Math.round(Math.atan2(y, x) / DEG) };
  }
  /* 0.6x - 0.8z = 1.2, without terms that round to zero. */
  function planeTex(n, d) {
    const terms = n.map((k, i) => [Number(digits(k)), 'xyz'[i]]).filter(([k]) => k !== 0);
    return `${terms.map(([k, name], i) => `${k < 0 ? '-' : i ? '+' : ''}${Math.abs(k) === 1 ? '' : digits(Math.abs(k))}${name}`).join('')} = ${digits(d)}`;
  }
  /* The level direction inside a plane; it turns with the normal and never jumps. */
  const levelIn = turn => [-Math.sin(turn * DEG), Math.cos(turn * DEG), 0];
  const inReach = (p, r) => p.every(x => Math.abs(x) <= r + 1e-9);

  const planes = {
    id: 'lab.planes',
    kind: '3d',
    title: 'Planes, normals, and distance',
    tags: ['multivariable calculus', 'planes', 'normal vector', 'distance', 'cross product', 'dot product', 'lines in space'],
    params: {
      mode: { default: 'distance', options: ['distance', 'meet'] },
      tilt: { default: 35, min: 0, max: 180, step: 1 }, turn: { default: 25, min: -180, max: 180, step: 1 },
      px: { default: 0, min: -REACH_P, max: REACH_P, step: 0.1 }, py: { default: 0, min: -REACH_P, max: REACH_P, step: 0.1 }, pz: { default: -0.3, min: -REACH_P, max: REACH_P, step: 0.1 },
      qx: { default: -0.6, min: -REACH_Q, max: REACH_Q, step: 0.1 }, qy: { default: -0.8, min: -REACH_Q, max: REACH_Q, step: 0.1 }, qz: { default: 1.3, min: -REACH_Q, max: REACH_Q, step: 0.1 },
      tilt2: { default: 75, min: 0, max: 180, step: 1 }, turn2: { default: -110, min: -180, max: 180, step: 1 }
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Show', hideLabel: true, options: [{ value: 'distance', label: 'Distance to a point' }, { value: 'meet', label: 'Two planes' }] },
      { type: 'slider', key: 'tilt', label: 'Tilt of $\\mathbf n$', unit: '\u00b0', hue: 'cobalt' },
      { type: 'slider', key: 'tilt2', label: 'Tilt of $\\mathbf m$', unit: '\u00b0', hue: 'teal', show: s => s.mode === 'meet' }
    ],
    derive(s) {
      const n = facing(s.tilt, s.turn);
      const m = facing(s.tilt2, s.turn2);
      const P = [s.px, s.py, s.pz];
      const Q = [s.qx, s.qy, s.qz];
      const gap = dot(n, sub(Q, P));
      const w = cross(n, m);
      const same = norm(w) < 0.03;
      return { n, m, P, Q, gap, distance: Math.abs(gap), foot: sub(Q, scale(n, gap)), offset: dot(n, P), w, same, along: same ? null : unit(w), angle: Math.acos(clamp(Math.abs(dot(n, m)), 0, 1)) / DEG };
    },
    readout: [
      { label: 'Plane', hue: 'cobalt', value: s => `$${planeTex(s.n, s.offset)}$` },
      { label: 'Distance $|\\mathbf n \\cdot \\overrightarrow{PQ}|$', hue: 'persimmon', value: s => tidy(s.distance), show: s => s.mode === 'distance' },
      { label: 'Angle between the planes', value: s => `${tidy(s.angle, 0)}\u00b0`, show: s => s.mode === 'meet' },
      { label: '$\\mathbf n \\times \\mathbf m$', hue: 'persimmon', value: s => (s.same ? 'none' : `(${s.w.map(x => tidy(x)).join(', ')})`), show: s => s.mode === 'meet' }
    ],
    describe: s => `A plane through the point P at ${s.P.map(x => tidy(x, 1)).join(', ')} with unit normal n = ${s.n.map(x => tidy(x)).join(', ')}. ${s.mode === 'distance'
      ? `The point Q is at ${s.Q.map(x => tidy(x, 1)).join(', ')}. ${s.distance < 0.04 ? 'Q lies on the plane.' : `The shortest segment from Q to the plane is parallel to n, meets the plane at a right angle, and has length ${tidy(s.distance)}.`}`
      : `A second plane passes through P with unit normal m = ${s.m.map(x => tidy(x)).join(', ')}. ${s.same ? 'The two normals are parallel, so the two planes are the same.' : `The planes meet at ${tidy(s.angle, 0)} degrees in a line through P. The line is perpendicular to both normals, with direction ${s.w.map(x => tidy(x)).join(', ')}.`}`}`,
    goals: {
      touch: {
        prompt: 'Move the plane or the point $Q$ until $Q$ lies on the plane.', check: s => s.mode === 'distance' && s.distance < 0.05,
        solution(s) {
          const show = s.mode === 'distance' ? {} : { mode: 'distance' };
          const moved = add(s.P, scale(s.n, s.gap));
          if (inReach(moved, REACH_P)) return Object.assign(show, { px: moved[0], py: moved[1], pz: moved[2] });
          if (inReach(s.foot, REACH_Q)) return Object.assign(show, { qx: s.foot[0], qy: s.foot[1], qz: s.foot[2] });
          return Object.assign(show, { qx: s.px, qy: s.py, qz: s.pz });
        }
      },
      level: {
        prompt: 'Turn the normal until the distance is the difference in height between $Q$ and the plane.', check: s => s.mode === 'distance' && s.distance > 0.05 && Math.abs(s.n[2]) > 0.9994,
        solution: s => Object.assign({ tilt: s.tilt > 90 ? 180 : 0 }, s.mode === 'distance' ? {} : { mode: 'distance' }, Math.abs(s.qz - s.pz) > 0.06 ? {} : { qz: s.pz > 0 ? s.pz - 1 : s.pz + 1 })
      },
      right: {
        prompt: 'Show two planes and make them meet at a right angle.', check: s => s.mode === 'meet' && Math.abs(dot(s.n, s.m)) < 0.035,
        solution: s => ({ mode: 'meet', tilt2: s.tilt <= 90 ? s.tilt + 90 : s.tilt - 90, turn2: s.turn })
      },
      upright: {
        prompt: 'Show two planes and make them meet in a vertical line.', check: s => s.mode === 'meet' && !s.same && Math.abs(s.along[2]) > 0.998,
        solution: s => Object.assign({ mode: 'meet', tilt: 90, tilt2: 90 }, Math.abs(Math.sin((s.turn - s.turn2) * DEG)) > 0.2 ? {} : { turn2: s.turn > 0 ? s.turn - 90 : s.turn + 90 })
      }
    },
    camera: { position: [5, -6.2, 3.1], fov: 26, target: [0, 0, 0], fit: 2.5 },
    floor: { z: -2, step: 1, reach: 5, range: 4 },
    build({ kit }) {
      const near = s => s.mode === 'distance';
      const meet = s => s.mode === 'meet';
      kit.axes({ x: [-2, 2], y: [-2, 2], z: [-1.7, 2], width: 1.2 });
      /* The drawn piece of the first plane is centered between P and the foot. With two planes, one side runs along their line. */
      const side = (s, k) => (meet(s) && s.along ? s.along : levelIn(k ? s.turn2 : s.turn));
      const axes = k => s => { const u = side(s, k); return [u, cross(k ? s.m : s.n, u)]; };
      kit.plane({ point: s => (near(s) ? scale(add(s.P, s.foot), 0.5) : s.P), normal: s => s.n, axes: axes(0), size: s => (near(s) ? 2.7 : [3.2, 2.3]), grid: s => (near(s) ? 6 : 4), hue: 'cobalt', opacity: 0.3, edgeTone: 'edge' });
      kit.plane({ point: s => s.P, normal: s => s.m, axes: axes(1), size: [3.2, 2.3], grid: 4, hue: 'teal', opacity: 0.3, edgeTone: 'edge', show: meet });
      const tip = (s, v, l = 1) => add(s.P, scale(v, l));
      kit.arrow({ from: s => s.P, to: s => tip(s, s.n), hue: 'cobalt', width: 1.3 });
      kit.label(s => tip(s, s.n, 0.6), String.raw`\mathbf n`, { hue: 'cobalt', prefer: 'w', gap: 12, priority: 4, occlude: false });
      kit.arrow({ from: s => s.P, to: s => tip(s, s.m), hue: 'teal', width: 1.3, show: meet });
      kit.label(s => tip(s, s.m, 0.6), String.raw`\mathbf m`, { hue: 'teal', prefer: 'e', gap: 12, priority: 4, occlude: false, show: meet });
      kit.label(s => s.P, 'P', { hue: 'ink', prefer: 's', gap: 15, priority: 3, occlude: false });

      /* The shortest way from Q to the plane runs along the normal. */
      const away = s => near(s) && s.distance > 0.04;
      kit.segments(s => [[s.P, s.Q], [s.P, s.foot]], { hue: 'ink', width: 1.8, dash: [0.08, 0.06], show: near });
      kit.segments(s => [[s.foot, s.Q]], { hue: 'persimmon', width: 5.5, key: true, show: away });
      kit.points(s => [s.foot], { hue: 'persimmon', size: 1.3, show: near });
      const elbow = s => {
        const back = sub(s.P, s.foot);
        const u = scale(norm(back) > 0.05 ? unit(back) : levelIn(s.turn), 0.17);
        const v = scale(s.n, 0.17 * Math.sign(s.gap || 1));
        return [add(s.foot, u), add(s.foot, add(u, v)), add(s.foot, v)];
      };
      kit.polyline(elbow, { hue: 'ink', width: 2, show: s => near(s) && s.distance > 0.25 });
      kit.label(s => scale(add(s.foot, s.Q), 0.5), s => digits(s.distance), { hue: 'persimmon', prefer: 'e', gap: 12, priority: 5, occlude: false, show: s => near(s) && s.distance > 0.25 });
      kit.label(s => s.Q, 'Q', { hue: 'persimmon', prefer: 'n', gap: 15, priority: 3, occlude: false, show: near });

      const line = s => meet(s) && !s.same;
      kit.segments(s => (s.along ? [[tip(s, s.along, -1.6), tip(s, s.along, 1.6)]] : []), { hue: 'persimmon', width: 6, key: true, show: line });
      kit.label(s => tip(s, s.along || s.n, 1.6), String.raw`\mathbf n \times \mathbf m`, { hue: 'persimmon', prefer: 'n', gap: 12, priority: 4, occlude: false, show: line });

      const point = (keys, reach) => p => Object.fromEntries(keys.map((k, i) => [k, clamp(round(p[i], 0.1), -reach, reach)]));
      const spoken = p => p.map(x => tidy(x, 1)).join(', ');
      kit.handle({ at: s => s.P, to: point(['px', 'py', 'pz'], REACH_P), step: 0.1, hue: 'ink', label: 'Point P', value: s => spoken(s.P) });
      kit.handle({ at: s => s.Q, to: point(['qx', 'qy', 'qz'], REACH_Q), step: 0.1, hue: 'persimmon', label: 'Point Q', value: s => `${spoken(s.Q)}, distance ${tidy(s.distance)}`, show: near });
      [['n', 'tilt', 'turn', 'cobalt', () => true], ['m', 'tilt2', 'turn2', 'teal', meet]].forEach(([name, tilt, turn, hue, show]) => kit.handle({
        sphere: s => ({ center: s.P, radius: SHAFT }), at: s => tip(s, s[name], SHAFT),
        to(p, s) { const a = anglesOf(sub(p, s.P), s[turn]); return { [tilt]: a.tilt, [turn]: a.turn }; },
        step: 0.045, hue, label: `Normal ${name}`, value: s => s[name].map(x => tidy(x)).join(', '), show
      }));
      return {};
    },
    view: { x: [-2.9, 2.9], y: [-2.5, 2.5] },
    fallback(fig) {
      const yaw = -38;
      const lift = 24;
      const flat = projector(yaw, lift);
      const near = s => s.mode === 'distance';
      const meet = s => s.mode === 'meet';
      const tip = (s, v, l = 1) => add(s.P, scale(v, l));
      [[[-2.2, 0, 0], [2.2, 0, 0], 'x'], [[0, -2.2, 0], [0, 2.2, 0], 'y'], [[0, 0, -1.9], [0, 0, 2.2], 'z']].forEach(([a, b, name]) => { fig.segment(flat(a), flat(b), { stroke: 'muted', width: 1.4 }); fig.label(flat(b), name, { prefer: name === 'z' ? 'n' : 'e', size: 'sm', priority: 1, optional: true }); });
      const sheet = (k, size) => s => {
        const u = meet(s) && s.along ? s.along : levelIn(k ? s.turn2 : s.turn);
        const v = cross(k ? s.m : s.n, u);
        const c = near(s) ? scale(add(s.P, s.foot), 0.5) : s.P;
        const [a, b] = near(s) ? [1.35, 1.35] : size;
        return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => flat(add(c, add(scale(u, i * a), scale(v, j * b)))));
      };
      fig.polygon(sheet(0, [1.6, 1.15]), { hue: 'cobalt', fill: 0.22, stroke: 'hue', width: 2 });
      fig.polygon(sheet(1, [1.6, 1.15]), { hue: 'teal', fill: 0.22, stroke: 'hue', width: 2, show: meet });
      fig.segment(s => flat(s.P), s => flat(s.Q), { stroke: 'ink', width: 1.8, dash: '5 5', show: near });
      fig.segment(s => flat(s.P), s => flat(s.foot), { stroke: 'ink', width: 1.8, dash: '5 5', show: near });
      fig.segment(s => flat(s.foot), s => flat(s.Q), { hue: 'persimmon', width: 5, show: near, key: true, label: { tex: s => digits(s.distance), prefer: 'e', show: s => s.distance > 0.25 } });
      fig.point(s => flat(s.foot), { hue: 'persimmon', r: 5, show: near });
      const line = s => meet(s) && !s.same;
      fig.segment(s => flat(tip(s, s.along || s.n, -1.6)), s => flat(tip(s, s.along || s.n, 1.6)), { hue: 'persimmon', width: 5, show: line, key: true });
      /* A knob on a normal turns it to the nearby direction that projects closest to the pointer. */
      const aimAt = (q, s, tilt, turn) => {
        let best = [Infinity, 0, 0];
        for (let i = -24; i <= 24; i++) {
          const a = s[tilt] + i;
          if (a < 0 || a > 180) continue;
          for (let j = -24; j <= 24; j++) {
            const p = flat(add(s.P, scale(facing(a, s[turn] + j), SHAFT)));
            const cost = Math.hypot(p[0] - q[0], p[1] - q[1]) + 2e-5 * (i * i + j * j);
            if (cost < best[0]) best = [cost, i, j];
          }
        }
        const swing = s[turn] + best[2];
        return { [tilt]: s[tilt] + best[1], [turn]: swing > 180 ? swing - 360 : swing < -180 ? swing + 360 : swing };
      };
      [['n', 'tilt', 'turn', 'cobalt', () => true], ['m', 'tilt2', 'turn2', 'teal', meet]].forEach(([name, tilt, turn, hue, show]) => {
        fig.vector(s => flat(s.P), s => flat(tip(s, s[name])), { hue, width: 4, show });
        fig.handle({ at: s => flat(tip(s, s[name], SHAFT)), to: (q, s) => aimAt(q, s, tilt, turn), step: 0.06, hue, name: `Normal ${name}`, label: { tex: `\\mathbf ${name}`, hue }, valueText: s => s[name].map(x => tidy(x)).join(', '), show });
      });
      /* P and Q move in the upright plane that faces the reader. */
      const right = [Math.cos(yaw * DEG), -Math.sin(yaw * DEG), 0];
      const slide = (P, keys, reach) => (q, s) => {
        const from = flat(s[P]);
        const p = add(add(s[P], scale(right, q[0] - from[0])), [0, 0, (q[1] - from[1]) / Math.cos(lift * DEG)]);
        return Object.fromEntries(keys.map((k, i) => [k, clamp(p[i], -reach, reach)]));
      };
      fig.handle({ at: s => flat(s.P), to: slide('P', ['px', 'py', 'pz'], REACH_P), step: 0.1, hue: 'ink', name: 'Point P', label: { tex: 'P', prefer: 's' }, valueText: s => s.P.map(x => tidy(x, 1)).join(', ') });
      fig.handle({ at: s => flat(s.Q), to: slide('Q', ['qx', 'qy', 'qz'], REACH_Q), step: 0.1, hue: 'persimmon', name: 'Point Q', label: { tex: 'Q', prefer: 'n', hue: 'persimmon' }, valueText: s => `${s.Q.map(x => tidy(x, 1)).join(', ')}, distance ${tidy(s.distance)}`, show: near });
    }
  };

  const _math = {
    gauss, integrate, firstMeeting, hitSurface, hessianEigen, classify, descend, quadratic, GRAPHS, ROOFS, REGIONS, exactVolume, columnsOf, columnEdges, PROFILES, solidVolume, slicesOf, bevel,
    curveOf, frameAt, blockOf, blockVolume, blockFaces, jointDensity, conditional, FIELDS, LIMITS, extremes, SKINS, tilesOf, CLIFFS, walk, limitAlong, heightOn, onFold, levelPaths, aim, facing, anglesOf, planeTex
  };

  const definitions = [tangentPlane, criticalPoints, doubleIntegral, revolution, spaceCurve, sphericalElement, bivariate, lagrange, surfaceArea, twoPaths, planes];
  if (root.MathWidgets && root.MathWidgets.register) definitions.forEach(d => root.MathWidgets.register(d));

  root.CalculusLabs = { definitions, _math };
})(typeof window !== 'undefined' ? window : globalThis);
