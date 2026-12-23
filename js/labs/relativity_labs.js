/* 3D labs for spacetime and curved surfaces: the light cone, the space around a mass, and parallel transport.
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

  /* ---------- Numbers in text ---------- */
  const digits = (x, d = 2) => (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d);
  const tidy = (x, d = 2) => digits(x, d).replace('-', '\u2212');
  const angleText = x => `${tidy(x, 0)}\u00b0`;
  const degText = x => `${digits(x, 0)}^\\circ`;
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
    project.onPlane = (q, point, normal) => { const d = dot(project.toward, normal); const p = project.lift(q); return Math.abs(d) < 0.05 ? null : add(p, scale(project.toward, dot(sub(point, p), normal) / d)); };
    project.onSphere = (q, r) => { const d = Math.hypot(q[0], q[1]); return d >= r ? scale(unit(project.lift(q)), r) : add(project.lift(q), scale(project.toward, Math.sqrt(r * r - d * d))); };
    return project;
  }
  const flat = projector(-28, 24);
  /* A line of up to n + 1 points in the 2D figure. It breaks at every point that is not finite. */
  function brokenLine(fig, list, n, o) {
    let points = [];
    fig.parametric((i, s) => { if (i === 0) points = list(s); return points[Math.round(i)] || [NaN, NaN]; }, [0, n], Object.assign({ samples: n, clip: false }, o));
  }

  /* ================= The light cone =================
     Coordinates (x, y, ct) in meters, with one direction of space left out. The interval is s^2 = (ct)^2 - x^2 - y^2.
     The rider moves along x with speed beta c. Events at the same time for the rider fill the plane ct = beta x + constant. */
  const interval = ([x, y, ct]) => ct * ct - x * x - y * y;
  const boost = ([x, y, ct], beta) => { const g = 1 / Math.sqrt(1 - beta * beta); return [g * (x - beta * ct), y, g * (ct - beta * x)]; };
  const EPS = 0.03;
  const kindOf = s2 => (Math.abs(s2) < EPS ? 'lightlike' : s2 > 0 ? 'timelike' : 'spacelike');
  const [FUTURE, PAST, SIDE] = [2, -1.4, 2];
  /* The part of the plane ct = beta x inside the drawn box, as four corners. */
  const nowPlane = beta => { const x = Math.min(SIDE, Math.abs(beta) > 1e-6 ? Math.min(FUTURE, -PAST) / Math.abs(beta) : SIDE); return [[-x, -SIDE], [x, -SIDE], [x, SIDE], [-x, SIDE]].map(([a, b]) => [a, b, beta * a]); };
  const ORDER = s => (Math.abs(s.seen[2]) < 0.02 ? 'at the same time' : s.seen[2] > 0 ? 'after O' : 'before O');
  function aimEvent([x, y, ct], s) {
    const p = [round(clamp(x, -1.9, 1.9), 0.02), round(clamp(y, -1.9, 1.9), 0.02), clamp(ct, -1.3, 1.9)];
    const r = Math.hypot(p[0], p[1]);
    const near = [r, -r, s.beta * p[0]].find(h => h >= -1.3 && h <= 1.9 && Math.abs(p[2] - h) < 0.06);
    return { x: p[0], y: p[1], ct: near !== undefined && r > 0.2 ? near : round(p[2], 0.02) };
  }

  const lightCone = {
    id: 'lab.light-cone',
    kind: '3d',
    title: 'Whose now is it?',
    tags: ['relativity', 'spacetime', 'light cone', 'simultaneity', 'interval', 'lorentz boost', 'landau-fields-relativity::special-relativity'],
    params: {
      x: { default: 1.5, min: -1.9, max: 1.9 }, y: { default: -0.4, min: -1.9, max: 1.9 }, ct: { default: 0.9, min: -1.3, max: 1.9 },
      beta: { default: 0.3, min: -0.9, max: 0.9, step: 0.01 },
      equal: { default: false }
    },
    controls: [
      { type: 'slider', key: 'beta', id: 'speed', label: 'Speed of the rider', format: v => `${tidy(v)} c` },
      { type: 'toggle', key: 'equal', label: 'Events with the same interval' }
    ],
    derive(s) {
      const event = [s.x, s.y, s.ct];
      const s2 = interval(event);
      return { event, s2, kind: kindOf(s2), seen: boost(event, s.beta) };
    },
    readout: [
      { label: 'Interval $\\Delta s^2$', hue: 'persimmon', value: s => `${tidy(s.s2)} m² (${s.kind})` },
      { label: 'At rest, $c\\Delta t$', value: s => `${tidy(s.ct)} m` },
      { label: "For the rider, $c\\Delta t'$", hue: 'teal', value: s => `${tidy(s.seen[2])} m` },
      { label: 'For the rider, P happens', hue: 'teal', value: ORDER }
    ],
    describe: s => `A map of events with two directions of space, x and y, and time upward as ct in meters. One direction of space is left out. Light from the event O at the origin spreads along the cone. The event P is at x ${tidy(s.x)}, y ${tidy(s.y)}, ct ${tidy(s.ct)}. The interval squared is ${tidy(s.s2)} square meters, which is ${s.kind}. A rider moves along x at ${tidy(s.beta)} of the speed of light. The tilted plane holds all events that happen at the same time as O for the rider. For the rider, P happens ${s.seen[2] > 0.02 ? 'after O' : s.seen[2] < -0.02 ? 'before O' : 'at the same time as O'}, with time difference ${tidy(s.seen[2])} meters. Both observers find the same interval.`,
    goals: {
      together: { prompt: 'Find a speed for which O and P happen at the same time for the rider.', check: s => Math.abs(s.beta) > 0.05 && Math.abs(s.seen[2]) < 0.02 && s.s2 < -EPS, solution: s => (Math.abs(s.x) > 0.3 && Math.abs(s.ct / s.x) > 0.06 && Math.abs(s.ct / s.x) < 0.89 ? { beta: round(s.ct / s.x, 0.01) } : { x: 1.5, y: 0, ct: 0.9, beta: 0.6 }) },
      swapped: { prompt: 'P comes after O at rest. Find a speed for which P happens before O for the rider.', check: s => s.ct > 0.1 && s.seen[2] < -0.05, solution: { x: 1.6, y: 0, ct: 0.6, beta: 0.7 } },
      light: { prompt: 'Place P so that a flash of light from O reaches it.', check: s => s.ct > 0.3 && Math.abs(s.s2) < EPS, solution: { x: 1.2, y: 0, ct: 1.2 } },
      here: { prompt: 'Make P timelike. Then find a rider for whom O and P happen in the same place.', check: s => s.s2 > 0.2 && Math.hypot(s.seen[0], s.seen[1]) < 0.05 && Math.abs(s.beta) > 0.05, solution: { x: 0.6, y: 0, ct: 1.2, beta: 0.5 } }
    },
    /* Both rims of the cone, both planes, and the ends of the axes with their letters. */
    camera: { position: [3.3, -6.5, 2.9], fov: 26, target: [0, 0, 0.25], frame: s => [[FUTURE, FUTURE], [-PAST, PAST]].flatMap(([r, z]) => range(12, i => [r * Math.cos(TAU * i / 12), r * Math.sin(TAU * i / 12), z])).concat(nowPlane(0), nowPlane(s.beta), [[0, 0, 2.7], [2.65, 0, 0]]) },
    floor: { z: PAST - 0.35, step: 1, reach: 4.8, range: 3 },
    build({ kit }) {
      const cone = (top, sign) => kit.parametric((a, r) => [r * Math.cos(a), r * Math.sin(a), sign * r], { v: [0, top], segments: [72, 6], wrapU: true, flip: sign > 0, hue: 'marigold', opacity: 0.32, occlude: false, lines: [12, 0], deps: [] });
      cone(FUTURE, 1);
      cone(-PAST, -1);
      [[FUTURE, FUTURE], [-PAST, PAST]].forEach(([r, z]) => kit.polyline(range(96, i => [r * Math.cos(TAU * i / 96), r * Math.sin(TAU * i / 96), z]), { closed: true, hue: 'marigold', width: 2.4 }));
      /* Everything at the same time as O: level for the observer at rest, tilted for the rider. */
      kit.polygon([[-SIDE, -SIDE, 0], [SIDE, -SIDE, 0], [SIDE, SIDE, 0], [-SIDE, SIDE, 0]], { hue: 'muted', tone: 'soft', opacity: 0.3, occlude: false });
      kit.polygon(s => nowPlane(s.beta), { hue: 'teal', opacity: 0.42, occlude: false, show: s => Math.abs(s.beta) > 0.004 });
      kit.arrow({ from: [0, 0, PAST], to: [0, 0, 2.35], hue: 'ink', width: 0.7 });
      kit.label([0, 0, 2.35], 'ct', { hue: 'ink', prefer: 'n', gap: 9, priority: 3, occlude: false });
      kit.arrow({ from: [-SIDE, 0, 0], to: [2.35, 0, 0], hue: 'ink', width: 0.7 });
      kit.label([2.35, 0, 0], 'x', { hue: 'ink', prefer: 'e', gap: 9, priority: 3, occlude: false });
      const line = (s, k) => { const top = Math.min(FUTURE + 0.15, k); return [s.beta * top, 0, top]; };
      kit.arrow({ from: s => line(s, PAST), to: s => line(s, 9), hue: 'teal', width: 1 });
      kit.label(s => line(s, 9), String.raw`\text{rider}`, { hue: 'teal', prefer: 'ne', gap: 10, priority: 4, show: s => Math.abs(s.beta) > 0.004, occlude: false });

      /* Every observer places P somewhere on this surface, because the interval is the same for all. */
      const sheet = s => s.equal && Math.abs(s.s2) >= EPS;
      const upper = s => (s.ct < 0 ? -1 : 1);
      kit.parametric((a, r, s) => { const h = Math.sqrt(Math.max(0, s.s2)); const top = s.ct < 0 ? -PAST : FUTURE; const rho = r * Math.sqrt(Math.max(0, top * top - h * h)); return [rho * Math.cos(a), rho * Math.sin(a), upper(s) * Math.sqrt(h * h + rho * rho)]; }, { v: [0, 1], segments: [72, 20], wrapU: true, hue: 'iris', opacity: 0.6, occlude: false, lines: [12, 4], show: s => sheet(s) && s.s2 > 0, deps: ['x', 'y', 'ct'] });
      kit.parametric((a, v, s) => { const h2 = Math.max(0, -s.s2); const z = mix(PAST, FUTURE, v); const rho = Math.sqrt(h2 + z * z); return [rho * Math.cos(a), rho * Math.sin(a), z]; }, { v: [0, 1], segments: [72, 24], wrapU: true, hue: 'iris', opacity: 0.45, occlude: false, lines: [12, 6], show: s => sheet(s) && s.s2 < 0, deps: ['x', 'y', 'ct'] });

      kit.points([[0, 0, 0]], { hue: 'ink', size: 1.3 });
      kit.label([0, 0, 0], 'O', { hue: 'ink', prefer: 'sw', gap: 11, priority: 5, occlude: false });
      kit.segments(s => [[s.event, [s.x, s.y, 0]]], { hue: 'ink', width: 2, dash: [0.08, 0.06] });
      kit.segments(s => [[[s.x, s.y, 0], [s.x, s.y, s.beta * s.x]]], { hue: 'teal', width: 6, show: s => Math.abs(s.beta * s.x) > 0.02 });
      kit.points(s => [[s.x, s.y, s.beta * s.x]], { hue: 'teal', size: 1.1 });
      kit.segments(s => [[[0, 0, 0], s.event]], { hue: 'persimmon', width: 3 });
      kit.label(s => s.event, 'P', { hue: 'persimmon', prefer: 'e', gap: 17, priority: 5, occlude: false });
      kit.handle({ at: s => s.event, to: (p, s) => aimEvent(p, s), plane: 'auto', step: 0.1, hue: 'persimmon', label: 'Event P', value: s => `x ${tidy(s.x)}, y ${tidy(s.y)}, ct ${tidy(s.ct)}` });
      return {};
    },
    view: { x: [-2.4, 2.4], y: [-1.6, 2.2] },
    fallback(fig) {
      /* The slice through P with fixed y: x across, ct up. */
      const slice = (f, n = 80) => s => range(n + 1, i => { const x = mix(-2.3, 2.3, i / n); return [x, f(x, s)]; });
      [1, -1].forEach(k => fig.polyline(slice((x, s) => k * Math.hypot(x, s.y)), { hue: 'marigold', width: 3 }));
      fig.segment([-2.3, 0], [2.3, 0], { hue: 'muted', width: 2 });
      fig.segment([0, -1.5], [0, 2.1], { hue: 'muted', width: 2 });
      fig.label([2.3, 0], 'x', { hue: 'muted', prefer: 'nw' });
      fig.label([0, 2.1], 'ct', { hue: 'muted', prefer: 'w' });
      fig.segment(s => [-2.3, -2.3 * s.beta], s => [2.3, 2.3 * s.beta], { hue: 'teal', width: 2.6 });
      fig.vector(s => [-1.4 * s.beta, -1.4], s => [2 * s.beta, 2], { hue: 'teal', label: String.raw`\text{rider}` });
      [1, -1].forEach(k => brokenLine(fig, slice((x, s) => { const h = s.s2 + x * x + s.y * s.y; return h >= 0 ? k * Math.sqrt(h) : NaN; }, 600), 600, { hue: 'iris', width: 2.6, show: s => s.equal && Math.abs(s.s2) >= EPS }));
      fig.segment(s => [s.x, 0], s => [s.x, s.ct], { hue: 'ink', width: 1.6, dash: true });
      fig.segment(s => [s.x, 0], s => [s.x, s.beta * s.x], { hue: 'teal', width: 5 });
      fig.point([0, 0], { hue: 'ink', label: 'O' });
      fig.handle({ at: s => [s.x, s.ct], step: 0.1, hue: 'persimmon', name: 'Event P', label: 'P', valueText: s => `x ${tidy(s.x)}, ct ${tidy(s.ct)}`, to: (q, s) => aimEvent([q[0], s.y, q[1]], s) });
    }
  };

  /* ================= Space around a star =================
     A star of radius R = 1 and uniform density with Schwarzschild radius rs. Outside, the circle at r has circumference 2 pi r,
     and the surface z = 2 sqrt(rs (r - rs)) has the same distances as a slice of space through the center at one moment.
     Inside the star the surface is a piece of a sphere of radius sqrt(R^3 / rs).
     With u = 1 / r, light obeys u'' = -u + 3/2 rs u^2. A tight string in the slice obeys u'' = -u + 3/2 rs u^2 - rs / (2 c^2), with closest distance c. */
  const EDGE = 4.2;                      /* the drawn part of space, in star radii */
  const depthAt = (r, rs) => {
    if (rs < 1e-9) return 0;
    if (r >= 1) return 2 * Math.sqrt(rs * (r - rs));
    const a2 = 1 / rs;
    return 2 * Math.sqrt(rs * (1 - rs)) + Math.sqrt(a2 - 1) - Math.sqrt(a2 - r * r);
  };
  /* Half of a path that is symmetric about its closest point: samples [phi, r] to the edge, and the total bending in radians. */
  const pathNear = memo((rs, closest, string) => {
    const pull = string ? rs / (2 * closest * closest) : 0;
    const rate = u => -u + 1.5 * rs * u * u - pull;
    const h = 0.004;
    const samples = [[0, closest]];
    let [u, v, phi] = [1 / closest, 0, 0];
    for (let i = 0; i < 4000; i++) {
      const [k1, l1] = [v, rate(u)];
      const [k2, l2] = [v + h / 2 * l1, rate(u + h / 2 * k1)];
      const [k3, l3] = [v + h / 2 * l2, rate(u + h / 2 * k2)];
      const [k4, l4] = [v + h * l3, rate(u + h * k3)];
      const next = u + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
      if (next <= 0) { phi += h * u / (u - next); break; }
      if (next > 1 / EDGE) samples.push([phi + h, 1 / next]);
      else if (u > 1 / EDGE) samples.push([phi + h * (u - 1 / EDGE) / (u - next), EDGE]);
      u = next;
      v += h / 6 * (l1 + 2 * l2 + 2 * l3 + l4);
      phi += h;
    }
    return { samples, bend: 2 * phi - Math.PI, limit: phi, aim: closest / Math.sqrt(1 - rs / closest) };
  });
  const SPREAD = 0.53;                   /* picture units per star radius */
  const RIM = 0.62;
  const MAP_Z = -1.75;
  /* The closest point lies toward the reader, so the light runs from left to right. */
  const NEAREST = -Math.PI / 2;
  const onSurface = (s, r, phi, up = 0) => [SPREAD * r * Math.cos(NEAREST + phi), SPREAD * r * Math.sin(NEAREST + phi), RIM + SPREAD * (depthAt(r, s.rs) - depthAt(EDGE, s.rs)) + up];
  const onMap = (r, phi, up = 0) => [SPREAD * r * Math.cos(NEAREST + phi), SPREAD * r * Math.sin(NEAREST + phi), MAP_Z + up];
  const wholePath = path => path.samples.slice(1).reverse().map(([p, r]) => [-p, r]).concat(path.samples).filter((_, i, all) => i % 4 === 0 || i === all.length - 1);
  /* The straight continuation of the incoming light, from its closest point to the edge. */
  const unbent = s => { const out = Math.acos(clamp(s.light.aim / EDGE, -1, 1)); const turn = Math.PI / 2 - s.light.limit; return range(33, i => { const a = mix(-out, out, i / 32); return [a + turn, s.light.aim / Math.cos(a)]; }); };
  const closestOf = p => clamp(round(Math.hypot(p[0], p[1]) / SPREAD, 0.02), 1, 3);
  /* What has to stay in the picture: the rim above, and the part of the map that light can cross. */
  const SPACE_FRAME = range(16, i => [SPREAD * EDGE * Math.cos(TAU * i / 16), SPREAD * EDGE * Math.sin(TAU * i / 16), RIM]).concat([[2.2, 0.2], [2.2, -0.5], [1.6, -1.65], [0, -1.9], [-0.7, -1.9], [-1.6, -1.65], [-2.2, -0.5], [-2.2, 0.2]].map(([x, y]) => [x, y, MAP_Z]));

  const curvedSpace = {
    id: 'lab.curved-space',
    kind: '3d',
    title: 'The shape of space around a star',
    tags: ['relativity', 'gravity', 'schwarzschild', 'curvature', 'light bending', 'geodesic', 'landau-gravity::gravity-schwarzschild', 'landau-gravity::gravity-geodesics', 'landau-gravity::gravity-metric'],
    params: {
      rs: { default: 0.3, min: 0, max: 0.6, step: 0.01 },
      closest: { default: 1.6, min: 1, max: 3, step: 0.02 },
      string: { default: false }
    },
    controls: [
      { type: 'slider', key: 'rs', id: 'mass', label: 'Schwarzschild radius $r_s$', format: v => `${tidy(v)} R`, animate: null },
      { type: 'slider', key: 'closest', label: 'Closest approach', format: v => `${tidy(v)} R`, animate: null },
      { type: 'toggle', key: 'string', label: 'Compare a tight string' }
    ],
    derive(s) {
      const [rs, closest] = [round(s.rs, 1e-4), round(s.closest, 1e-4)];
      const light = pathNear(rs, closest, false);
      const taut = pathNear(rs, closest, true);
      return { light, taut, bend: light.bend / DEG, slack: taut.bend / DEG, guess: 2 * rs / light.aim / DEG };
    },
    readout: [
      { label: 'Light bends by', hue: 'marigold', value: s => `${tidy(s.bend, 1)}°` },
      { label: 'First estimate $2r_s/b$', value: s => `${tidy(s.guess, 1)}°` },
      { label: 'The string bends by', hue: 'cobalt', value: s => `${tidy(s.slack, 1)}°`, show: s => s.string },
      { label: 'The dip', value: 'is no direction in space', show: s => !s.string }
    ],
    describe: s => `A curved surface that has the same distances as a flat slice of space through a star. The star has radius R and a Schwarzschild radius of ${tidy(s.rs)} R. ${s.rs < 0.005 ? 'With no mass the surface is flat and light runs straight.' : 'The surface dips near the star. The dip shows only that distances are stretched: it is no direction in space, and nothing rolls into it.'} A ray of light passes the center at ${tidy(s.closest)} R and bends by ${tidy(s.bend, 1)} degrees. The first estimate gives ${tidy(s.guess, 1)} degrees. The map below shows the same ray with the straight continuation of its first direction.${s.string ? ` A tight string on the surface with the same closest point bends by ${tidy(s.slack, 1)} degrees. Light bends more, because gravity also changes the rate of time.` : ''}`,
    goals: {
      straight: { prompt: 'Make the light run straight.', check: s => s.rs < 0.005, solution: { rs: 0 } },
      thirty: { prompt: 'Bend the light by 30 degrees.', check: s => Math.abs(s.bend - 30) < 1.2, solution: { rs: 0.4, closest: 1.88 } },
      graze: { prompt: 'Let the light graze the star, and bend it by more than 60 degrees.', check: s => s.closest < 1.03 && s.bend > 60, solution: { rs: 0.5, closest: 1 } },
      double: { prompt: 'Compare with a tight string. Find a case where the light bends by at least 10 degrees and the string by about half of that.', check: s => s.string && s.bend >= 10 && Math.abs(s.slack / s.bend - 0.5) < 0.03, solution: { string: true, rs: 0.2, closest: 2 } }
    },
    camera: { position: [2.4, -5.8, 4.4], fov: 26, target: [0, 0, -0.45], frame: SPACE_FRAME },
    floor: { z: MAP_Z, step: 0.53, reach: 4.6, range: 2.4, lines: true },
    build({ kit }) {
      kit.parametric((a, r, s) => onSurface(s, r, a), { v: [1, EDGE], segments: [96, 28], wrapU: true, flip: true, hue: 'iris', lines: [24, 6], shadow: false, deps: ['rs'] });
      kit.parametric((a, r, s) => onSurface(s, r, a), { v: [0, 1], segments: [96, 12], wrapU: true, flip: true, hue: 'rose', shadow: false, deps: ['rs'] });
      kit.polyline(s => range(96, i => onSurface(s, EDGE, TAU * i / 96)), { closed: true, hue: 'iris', tone: 'edge', width: 2.2, deps: ['rs'] });
      const track = (path, place) => wholePath(path).map(([phi, r]) => place(r, phi));
      kit.polyline(s => track(s.taut, (r, phi) => onSurface(s, r, phi, 0.012)), { hue: 'cobalt', width: 3.2, show: s => s.string });
      kit.polyline(s => track(s.light, (r, phi) => onSurface(s, r, phi, 0.018)), { hue: 'marigold', width: 5, key: true });
      /* The map below uses the same r and angle on a flat page. */
      kit.polygon(range(64, i => onMap(1, TAU * i / 64, 0.004)), { hue: 'rose', tone: 'soft', occlude: false });
      kit.polyline(s => unbent(s).map(([phi, r]) => onMap(r, phi, 0.008)), { hue: 'muted', width: 2.2, dash: [0.1, 0.08], avoid: true });
      kit.polyline(s => track(s.taut, (r, phi) => onMap(r, phi, 0.01)), { hue: 'cobalt', width: 2.2, show: s => s.string, avoid: true });
      kit.polyline(s => track(s.light, (r, phi) => onMap(r, phi, 0.012)), { hue: 'marigold', width: 3, avoid: true });
      /* In front of the star, where the light on the map does not run. */
      kit.label([-0.6, -1.45, MAP_Z], String.raw`\text{map}`, { hue: 'muted', prefer: 'c', priority: 1, occlude: false });
      kit.handle({
        line: s => { const p = onSurface(s, s.closest, 0, 0.02); return { from: [0, 0, p[2]], along: [0, -1, 0], range: [SPREAD, 3 * SPREAD] }; },
        at: s => onSurface(s, s.closest, 0, 0.02), step: 0.05, hue: 'marigold', label: 'Closest point of the light', value: s => `${tidy(s.closest)} star radii`, to: p => ({ closest: closestOf(p) })
      });
      return {};
    },
    view: { x: [-2.4, 2.4], y: [-1.9, 1.9] },
    fallback(fig) {
      const page = (r, phi) => onMap(r, phi).slice(0, 2);
      [2, 3, 4].forEach(r => fig.circle([0, 0], r * SPREAD, { hue: 'iris', width: 1 }));
      fig.circle([0, 0], SPREAD, { hue: 'rose', fill: true });
      fig.polyline(s => unbent(s).map(([phi, r]) => page(r, phi)), { hue: 'muted', width: 2, dash: true });
      fig.polyline(s => wholePath(s.taut).map(([phi, r]) => page(r, phi)), { hue: 'cobalt', width: 2.6, show: s => s.string });
      fig.polyline(s => wholePath(s.light).map(([phi, r]) => page(r, phi)), { hue: 'marigold', width: 4 });
      fig.handle({ at: s => page(s.closest, 0), step: 0.05, hue: 'marigold', name: 'Closest point of the light', valueText: s => `${tidy(s.closest)} star radii`, to: q => ({ closest: closestOf(q) }) });
    }
  };

  /* ================= Parallel transport =================
     A surface with circular symmetry has the metric d rho^2 + f(rho)^2 d phi^2, where rho is the distance from the top along the surface.
     In the frame (e_rho, e_phi), an arrow that is carried without turning changes its angle by d psi = -f'(rho) d phi.
     Lengths are in units of the sphere's radius, so the sphere has curvature 1. The cone and the plane have curvature 0 away from the tip. */
  const TIP = 0.75;                      /* sine of the half angle of the cone, which leaves 90 degrees missing at the tip */
  const DROP = Math.sqrt(1 - TIP * TIP);
  const SURFACES = {
    sphere: { label: 'Sphere', f: Math.sin, slope: Math.cos, size: 1.6, reach: Math.PI, lift: 0,
      at: (r, a) => [Math.sin(r) * Math.cos(a), Math.sin(r) * Math.sin(a), Math.cos(r)], down: (r, a) => [Math.cos(r) * Math.cos(a), Math.cos(r) * Math.sin(a), -Math.sin(r)] },
    cone: { label: 'Cone', f: r => TIP * r, slope: () => TIP, size: 1.35, reach: 1.95, lift: 0.95,
      at: (r, a) => [TIP * r * Math.cos(a), TIP * r * Math.sin(a), -DROP * r], down: (r, a) => [TIP * Math.cos(a), TIP * Math.sin(a), -DROP] },
    plane: { label: 'Plane', f: r => r, slope: () => 1, size: 1.1, reach: 1.95, lift: 0,
      at: (r, a) => [r * Math.cos(a), r * Math.sin(a), 0], down: (r, a) => [Math.cos(a), Math.sin(a), 0] }
  };
  const acrossOf = a => [-Math.sin(a), Math.cos(a), 0];
  const FRONT = -62 * DEG;               /* the direction that faces the first view */
  /* Legs of the loop as [rho, phi] corners. Every loop runs counterclockwise seen from outside.
     The three-sided loop starts at its lower left corner. Its upper side shrinks to the top of the sphere, and stays clear of the tip of the cone. */
  function legsOf(surface, loop, size, width) {
    if (loop === 'around') return [[size, FRONT], [size, FRONT + TAU]];
    const inner = surface === 'sphere' ? 0 : 0.3 * size;
    const [a, b] = [FRONT - width / 2, FRONT + width / 2];
    return [[size, a], [size, b], [inner, b], [inner, a], [size, a]];
  }
  /* Carries an arrow around the loop. Each sample holds the place and the angle of the arrow in the local frame. */
  const carried = memo((surface, loop, size, width) => {
    const { f, slope } = SURFACES[surface];
    const legs = legsOf(surface, loop, size, width);
    const samples = [];
    let [psi, length] = [0, 0];
    legs.slice(1).forEach(([r1, a1], leg) => {
      const [r0, a0] = legs[leg];
      const n = loop === 'around' ? 144 : 48;
      for (let i = leg ? 1 : 0; i <= n; i++) {
        const [r, a] = [mix(r0, r1, i / n), mix(a0, a1, i / n)];
        if (i) {
          /* Along each leg either rho or phi stays fixed, so one step is exact. */
          psi -= slope(r) * (a1 - a0) / n;
          length += Math.hypot(r1 - r0, f(r) * (a1 - a0)) / n;
        }
        samples.push({ r, a, psi, s: length });
      }
    });
    const winding = legs[legs.length - 1][1] - legs[0][1];
    /* Curvature times area: the integral of -f'' over the region. The tip of the cone holds 2 pi (1 - sin(half angle)). */
    const inner = loop === 'around' ? 0 : legs[2][0];
    const curved = loop === 'around' ? TAU * (1 - slope(size)) : width * (slope(inner) - slope(size));
    const area = loop === 'around' ? TAU * (surface === 'sphere' ? 1 - Math.cos(size) : f(1) * size * size / 2) : width * (surface === 'sphere' ? Math.cos(inner) - Math.cos(size) : f(1) * (size * size - inner * inner) / 2);
    return { samples, length, area, curved, turn: psi + winding };
  });
  function sampleAt(run, t) {
    const goal = t * run.length;
    const { samples } = run;
    let k = samples.findIndex(q => q.s >= goal - 1e-12);
    if (k < 0 || t >= 1) return samples[samples.length - 1];
    if (k === 0) return samples[0];
    const [p, q] = [samples[k - 1], samples[k]];
    const u = q.s > p.s ? (goal - p.s) / (q.s - p.s) : 1;
    return { r: mix(p.r, q.r, u), a: mix(p.a, q.a, u), psi: mix(p.psi, q.psi, u), s: goal };
  }
  /* World position and direction of the arrow. It starts out pointing straight down the slope. */
  const spotOf = (surface, r, a, up = 0) => { const g = SURFACES[surface]; const n = cross(g.down(r, a), acrossOf(a)); return add(add(scale(g.at(r, a), g.size), scale(n, up)), [0, 0, g.lift]); };
  const headingOf = (surface, { r, a, psi }) => add(scale(SURFACES[surface].down(r, a), Math.cos(psi)), scale(acrossOf(a), Math.sin(psi)));
  const LIFT = 0.025;
  const ARROW = 0.62;
  const arrowFrom = (s, q) => spotOf(s.surface, q.r, q.a, LIFT);
  const arrowTo = (s, q, length = ARROW) => add(arrowFrom(s, q), scale(headingOf(s.surface, q), length));
  const STOPS = 11;
  const [onSphere, offSphere] = [s => s.surface === 'sphere', s => s.surface !== 'sphere'];
  const threeSides = s => s.loop === 'back';
  const home = s => s.t > 0.995;
  /* What has to stay in the picture: the surface, the first arrow, the last one, and the angle written below them. */
  const AROUND = range(12, i => TAU * i / 12);
  const surfaceFrame = s => {
    const g = SURFACES[s.surface];
    const body = s.surface === 'sphere' ? AROUND.flatMap(a => [[Math.cos(a), Math.sin(a), 0], [Math.cos(a), 0, Math.sin(a)], [0, Math.cos(a), Math.sin(a)]].map(p => scale(p, 1.1 * g.size))) : AROUND.map(a => spotOf(s.surface, g.reach, a)).concat([spotOf(s.surface, 0, 0)]);
    const [first, last] = [s.run.samples[0], s.run.samples[s.run.samples.length - 1]];
    return body.concat([arrowTo(s, first, (threeSides(s) ? 1.25 : 2.1) * ARROW), arrowTo(s, last, 1.25 * ARROW)]);
  };
  /* The corner that carries the knob. */
  const cornerOf = s => [s.rho, s.loop === 'around' ? FRONT + 0.75 : FRONT + s.width * DEG / 2];

  const transport = {
    id: 'lab.parallel-transport',
    kind: '3d',
    title: 'Carry an arrow without turning it',
    tags: ['relativity', 'curvature', 'parallel transport', 'geometry', 'holonomy', 'landau-gravity::gravity-curvature'],
    params: {
      surface: { default: 'sphere', options: Object.keys(SURFACES) },
      loop: { default: 'back', options: ['back', 'around'] },
      size: { default: 90, min: 20, max: 110, step: 1 }, width: { default: 60, min: 20, max: 180, step: 1 },
      t: { default: 0, min: 0, max: 1, step: 0.005 }
    },
    controls: [
      { type: 'play', key: 't', id: 'carry', label: 'Carry', duration: 7000 },
      { type: 'slider', key: 't', id: 'progress', label: 'Way around the loop', format: v => `${Math.round(100 * v)}%`, animate: null },
      { type: 'segmented', key: 'surface', label: 'Surface', options: Object.keys(SURFACES).map(value => ({ value, label: SURFACES[value].label })), animate: null },
      { type: 'segmented', key: 'loop', label: 'Loop', options: [{ value: 'back', label: 'Three sides' }, { value: 'around', label: 'Around the top' }], animate: null },
      { type: 'slider', key: 'size', id: 'angle', label: 'Distance from the top', format: v => `${Math.round(v)}\u00b0`, show: onSphere, animate: null },
      { type: 'slider', key: 'size', id: 'distance', label: 'Distance from the center', format: v => tidy(v * DEG), show: offSphere, animate: null }
    ],
    derive(s) {
      const rho = s.size * DEG;
      const run = carried(s.surface, s.loop, round(rho, 1e-6), round(s.width * DEG, 1e-6));
      const now = sampleAt(run, s.t);
      /* A whole turn cannot be seen, so the angle on the picture lies between 0 and 360. */
      const turn = run.turn / DEG;
      const visible = Math.abs(turn - 360) < 0.05 ? 0 : turn;
      return { rho, run, now, turn, visible, area: run.area, curved: run.curved / DEG, tip: s.surface === 'cone' && s.loop === 'around' };
    },
    readout: [
      { label: 'Area inside', hue: 'marigold', value: s => tidy(s.area) },
      { label: 'Curvature', value: s => (s.surface === 'sphere' ? '1' : s.tip ? '0, except at the tip' : '0') },
      { label: 'Curvature \u00d7 area', value: s => `${tidy(s.curved * DEG)} rad = ${angleText(s.curved)}` },
      { label: 'Arrow comes back turned by', hue: 'persimmon', value: s => (home(s) ? angleText(s.turn) : '?') }
    ],
    describe: s => `${{ sphere: 'A sphere of radius 1', cone: 'A cone with a quarter turn missing at its tip', plane: 'A flat disc' }[s.surface]} with a closed loop ${s.loop === 'around' ? `around its ${s.surface === 'plane' ? 'center' : 'top'}` : s.surface === 'sphere' ? 'of three sides that meet at the top' : `beside its ${s.surface === 'cone' ? 'tip' : 'center'}`}. An arrow is carried along the loop and never turned on the way. It has gone ${Math.round(100 * s.t)} percent of the way. The loop encloses an area of ${tidy(s.area)}. ${home(s) ? `Back at the start, the arrow is turned by ${tidy(s.turn, 0)} degrees${Math.abs(s.turn - 360) < 0.05 ? ', a whole turn, so it looks unchanged' : ''}. Curvature times area gives the same angle${s.tip ? ', all of it from the tip' : ''}.` : ''}`,
    goals: {
      quarter: { prompt: 'On the sphere, find a loop that brings the arrow back turned by 90 degrees, and carry it home.', check: s => s.surface === 'sphere' && home(s) && Math.abs(s.turn - 90) < 2, solution: s => Object.assign({ surface: 'sphere', t: 1 }, s.loop === 'around' ? { size: 41 } : { size: 90, width: 90 }) },
      flat: { prompt: 'Find a surface where every loop brings the arrow back unchanged, and carry it home.', check: s => s.surface === 'plane' && home(s), solution: { surface: 'plane', t: 1 } },
      beside: { prompt: 'On the cone, find a loop that does not turn the arrow, and carry it home.', check: s => s.surface === 'cone' && home(s) && Math.abs(s.turn) < 0.5, solution: { surface: 'cone', loop: 'back', t: 1 } },
      whole: { prompt: 'On the sphere, find a loop around the top that turns the arrow by exactly one whole turn, and carry it home.', check: s => s.surface === 'sphere' && s.loop === 'around' && home(s) && Math.abs(s.turn - 360) < 7, solution: { surface: 'sphere', loop: 'around', size: 90, t: 1 } }
    },
    camera: { position: [3.2, -6.6, 3.7], fov: 26, target: [0, 0, 0], frame: surfaceFrame },
    floor: { z: -1.75, step: 1, reach: 4.6, range: 3.2 },
    build({ kit }) {
      const g = s => SURFACES[s.surface];
      kit.sphere({ radius: SURFACES.sphere.size, hue: 'iris', lines: [12, 6], show: onSphere });
      kit.parametric((a, r, s) => spotOf(s.surface, r, a), { v: s => [0, s.surface === 'sphere' ? 1 : g(s).reach], segments: [96, 24], wrapU: true, flip: true, hue: 'iris', lines: [12, 6], deps: ['surface'], show: offSphere });
      kit.polyline(s => range(96, i => spotOf(s.surface, g(s).reach, TAU * i / 96)), { closed: true, hue: 'iris', tone: 'edge', width: 2.2, deps: ['surface'], show: offSphere });
      /* The region inside the loop. */
      kit.parametric((u, v, s) => {
        const around = s.loop === 'around';
        const inner = around || onSphere(s) ? 0 : 0.3 * s.rho;
        return spotOf(s.surface, mix(inner, s.rho, v), around ? TAU * u : FRONT + (u - 0.5) * s.width * DEG, 0.008);
      }, { u: [0, 1], v: [0, 1], segments: [96, 32], flip: true, hue: 'marigold', tone: 'bright', shadow: false, deps: ['surface', 'loop', 'size', 'width'] });
      kit.polyline(s => s.run.samples.map(q => spotOf(s.surface, q.r, q.a, 0.016)), { hue: 'ink', width: 3, deps: ['surface', 'loop', 'size', 'width'] });
      /* Where the arrow has been. */
      range(STOPS, i => {
        const q = s => sampleAt(s.run, (i + 1) / (STOPS + 1));
        kit.arrow({ from: s => arrowFrom(s, q(s)), to: s => arrowTo(s, q(s), 0.5), hue: 'cobalt', tone: 'edge', width: 0.6, show: s => s.t > (i + 1) / (STOPS + 1) });
      });
      const start = s => s.run.samples[0];
      kit.arrow({ from: s => arrowFrom(s, start(s)), to: s => arrowTo(s, start(s)), hue: 'cobalt', width: 1.05 });
      kit.arrow({ from: s => arrowFrom(s, s.now), to: s => arrowTo(s, s.now), hue: 'persimmon', width: 1.2, key: true });
      /* The angle between the first arrow and the last: written between the two or, when they lie close together, past their tips.
         A wide angle and a loop of three sides leave room on the other side. */
      const arc = s => { const q = start(s); return range(49, i => add(arrowFrom(s, q), scale(headingOf(s.surface, { r: q.r, a: q.a, psi: s.visible * DEG * i / 48 }), 0.36))); };
      kit.polyline(arc, { hue: 'persimmon', width: 3.2, show: s => home(s) && s.visible > 1 });
      const beside = (s, psi, length) => { const q = start(s); return add(arrowFrom(s, q), scale(headingOf(s.surface, { r: q.r, a: q.a, psi }), length)); };
      kit.label(s => (s.visible > 120 ? beside(s, -0.9, 0.58) : beside(s, s.visible * DEG / 2, s.visible > 40 ? 0.68 : 0.88)), s => degText(s.turn), { hue: 'persimmon', prefer: 'c', priority: 5, show: s => home(s) && !threeSides(s), occlude: false });
      kit.label(s => beside(s, -0.8, 0.5), s => degText(s.turn), { hue: 'persimmon', prefer: 'c', priority: 5, show: s => home(s) && threeSides(s), occlude: false });
      kit.label(s => arrowTo(s, start(s)), s => (home(s) ? '' : String.raw`\text{start}`), { hue: 'cobalt', prefer: 'e', gap: 12, priority: 3, show: s => s.t > 0.04 });

      /* The knob sets how far the loop reaches, and the width of the three-sided loop. */
      const value = s => `${Math.round(s.size)} degrees from the top${threeSides(s) ? `, ${Math.round(s.width)} degrees wide` : ''}`;
      const reach = (rho, phi, s) => Object.assign({ size: clamp(Math.round(rho / DEG), 20, 110) }, threeSides(s) ? { width: clamp(Math.round(2 * Math.atan2(Math.sin(phi - FRONT), Math.cos(phi - FRONT)) / DEG), 20, 180) } : {});
      const at = s => spotOf(s.surface, ...cornerOf(s), 0.02);
      kit.handle({
        sphere: { center: [0, 0, 0], radius: SURFACES.sphere.size + 0.02 }, at, show: onSphere, hue: 'marigold', label: 'Corner of the loop', value,
        to: (p, s) => reach(Math.acos(clamp(p[2] / norm(p), -1, 1)), Math.atan2(p[1], p[0]), s)
      });
      kit.handle({
        line: s => ({ from: [0, 0, g(s).lift], along: g(s).down(1, cornerOf(s)[1]), range: [0.3, 3] }), at, step: 0.1, show: offSphere, hue: 'marigold', label: 'Reach of the loop', value: s => `${tidy(s.rho)} from the center`,
        to: (p, s) => ({ size: clamp(Math.round(norm(sub(p, [0, 0, g(s).lift])) / g(s).size / DEG), 20, 110) })
      });
      return {};
    },
    view: { x: [-2.5, 2.5], y: [-1.9, 1.9] },
    fallback(fig) {
      const g = s => SURFACES[s.surface];
      const front = (s, r, a) => s.surface !== 'sphere' || dot(g(s).at(r, a), flat.toward) > 0;
      const page = (s, r, a) => flat(spotOf(s.surface, r, a));
      fig.circle([0, 0], SURFACES.sphere.size, { hue: 'iris', fill: true, show: onSphere });
      fig.polygon(s => range(73, i => page(s, g(s).reach, TAU * i / 72)), { hue: 'iris', fill: true, show: s => s.surface === 'plane' });
      fig.polygon(s => {
        /* The cone: its rim and the two edges that run to the tip. */
        const rim = range(120, i => page(s, SURFACES.cone.reach, TAU * i / 120));
        const tip = page(s, 0, 0);
        const side = [-1, 1].map(k => rim.reduce((best, p) => (k * (p[0] - tip[0]) / Math.max(0.05, tip[1] - p[1] + 0.6) > k * (best[0] - tip[0]) / Math.max(0.05, tip[1] - best[1] + 0.6) ? p : best)));
        const [i, j] = side.map(p => rim.indexOf(p));
        const lower = [];
        for (let k = i; k !== j; k = (k + 1) % 120) lower.push(rim[k]);
        return [tip].concat(lower, [rim[j]]);
      }, { hue: 'iris', fill: true, show: s => s.surface === 'cone' });
      const loop = (s, near) => s.run.samples.map(q => (front(s, q.r, q.a) === near ? page(s, q.r, q.a) : [NaN, NaN]));
      brokenLine(fig, s => loop(s, true), 200, { hue: 'marigold', width: 3.4 });
      brokenLine(fig, s => loop(s, false), 200, { hue: 'marigold', width: 1.4, opacity: 0.6 });
      const arrow = (q, length) => [s => flat(arrowFrom(s, q(s))), s => flat(arrowTo(s, q(s), length))];
      range(STOPS, i => {
        const q = s => sampleAt(s.run, (i + 1) / (STOPS + 1));
        fig.vector(...arrow(q, 0.5), { hue: 'cobalt', width: 1.6, opacity: 0.45, show: s => s.t > (i + 1) / (STOPS + 1) });
      });
      fig.vector(...arrow(s => s.run.samples[0], ARROW), { hue: 'cobalt' });
      fig.vector(...arrow(s => s.now, ARROW), { hue: 'persimmon' });
      fig.label(s => page(s, s.run.samples[0].r, s.run.samples[0].a), s => degText(s.turn), { hue: 'persimmon', prefer: 'n', r: 20, priority: 4, show: home });
      fig.handle({
        at: s => page(s, ...cornerOf(s)), step: 0.08, hue: 'marigold', name: 'Reach of the loop', valueText: s => `${Math.round(s.size)} degrees`,
        to(q, s) {
          /* The distance along the drawn meridian that comes closest to the pointer. */
          let best = [Infinity, s.size];
          for (let size = 20; size <= 110; size++) { const p = page(s, size * DEG, cornerOf(s)[1]); const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, size]; }
          return { size: best[1] };
        }
      });
    }
  };

  const _math = { interval, boost, depthAt, pathNear, EDGE, SURFACES, TIP, carried, legsOf, sampleAt, spotOf, headingOf, flat };
  const definitions = [lightCone, curvedSpace, transport];
  if (root.MathWidgets && root.MathWidgets.register) definitions.forEach(d => root.MathWidgets.register(d));

  root.RelativityLabs = { definitions, _math };
})(typeof window !== 'undefined' ? window : globalThis);
