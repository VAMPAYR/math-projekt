/* Geometry widgets: figures a learner can tear, roll, cut, shear, and fold. See docs/widget-sdk.md. */
(function (root) {
  'use strict';

  const W = root.MathWidgets;
  if (!W) return;

  /* ---------- Small vector kit ---------- */
  const TAU = Math.PI * 2;
  const RAD = Math.PI / 180;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k];
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
  const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const polar = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const spin = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  const mod = (a, n) => ((a % n) + n) % n;
  const signed = a => { const q = mod(a, TAU); return q > Math.PI ? q - TAU : q; };
  /* A smooth 0 to 1 ramp while t runs from a to b. */
  const phase = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  /* Angle at v between the directions to p and q, from 0 to pi. */
  const corner = (p, v, q) => Math.abs(Math.atan2(cross(sub(p, v), sub(q, v)), dot(sub(p, v), sub(q, v))));
  const area = points => points.reduce((sum, p, i) => sum + cross(p, points[(i + 1) % points.length]), 0) / 2;
  const meet = (p, u, q, v) => add(p, mul(u, cross(sub(q, p), v) / cross(u, v)));
  const mirror = (p, a, b) => {
    const u = sub(b, a);
    const foot = add(a, mul(u, dot(sub(p, a), u) / dot(u, u)));
    return sub(mul(foot, 2), p);
  };
  /* The farthest point from `from` toward `to` that still passes the test. */
  function reach(from, to, ok) {
    if (ok(to)) return to;
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (ok(mix(from, to, m))) lo = m; else hi = m; }
    return mix(from, to, lo);
  }

  /* ---------- Numbers in text ---------- */
  const fixed = (v, digits = 0) => { const t = v.toFixed(digits); return (Number(t) === 0 ? t.replace('-', '') : t).replace('-', '−'); };
  const num = v => fixed(Math.round(v * 100) / 100, Number.isInteger(Math.round(v * 100) / 100) ? 0 : Number.isInteger(Math.round(v * 100) / 10) ? 1 : 2);
  const degrees = (a, digits = 0) => `${fixed(a, digits)}^\\circ`;
  /* Whole numbers that keep their total: rounding three angles separately can print a sum of 179 or 181. */
  function shares(values, total) {
    const out = values.map(Math.floor);
    const order = values.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]);
    for (let k = 0, left = Math.round(total - out.reduce((a, b) => a + b, 0)); k < left; k++) out[order[k % order.length][1]] += 1;
    return out;
  }

  /* ---------- Shared parts ---------- */
  /* A label centered beside a point and pushed out along an angle, so the gap looks even in every direction. */
  function tag(fig, at, angle, text, o = {}) {
    const { gap = 6, wide = 32, tall = 18 } = o;
    const options = Object.assign({ prefer: 'c', halo: true }, o);
    ['gap', 'wide', 'tall'].forEach(key => delete options[key]);
    return fig.label(s => {
      const a = angle(s);
      return polar(at(s), fig.len(gap + Math.abs(Math.cos(a)) * wide / 2 + Math.abs(Math.sin(a)) * tall / 2), a);
    }, text, options);
  }
  /* A colored bar with an ink outline, as two strokes. */
  function rod(fig, points, hue, o = {}) {
    const width = o.width || 5;
    return [
      fig.polyline(points, { stroke: 'ink', width: width + 4, show: o.show, layer: o.layer }),
      fig.polyline(points, { hue, stroke: 'hue', width, show: o.show, layer: o.layer, key: o.key })
    ];
  }
  const SLOW = { stiffness: 30, damping: 11 };
  const CORNERS = ['a', 'b', 'c'];
  const triangleOf = s => CORNERS.map(k => [s[`${k}x`], s[`${k}y`]]);
  const anglesOf = t => t.map((p, i) => corner(t[(i + 1) % 3], p, t[(i + 2) % 3]));
  const triangleParams = (points, x, y) => Object.assign({}, ...CORNERS.map((k, i) => ({
    [`${k}x`]: { default: points[i][0], min: x[0], max: x[1], step: 0.1, label: `Corner ${k.toUpperCase()}, x` },
    [`${k}y`]: { default: points[i][1], min: y[0], max: y[1], step: 0.1, label: `Corner ${k.toUpperCase()}, y` }
  })));
  /* Three vertex knobs that keep the triangle counterclockwise and no angle below `least` degrees. */
  function triangleKnobs(fig, o = {}) {
    const least = (o.least || 14) * RAD;
    const move = o.move || (() => [0, 0]);
    CORNERS.forEach((k, i) => fig.handle({
      at: s => add([s[`${k}x`], s[`${k}y`]], move(s)),
      to: (p, s) => { const m = move(s); return { [`${k}x`]: p[0] - m[0], [`${k}y`]: p[1] - m[1] }; },
      constrain: (q, s) => {
        const m = move(s);
        const t = triangleOf(s);
        const inside = v => (o.box ? [clamp(v[0], o.box[0], o.box[1]), clamp(v[1], o.box[2], o.box[3])] : v);
        const ok = v => { const n = t.map((p, j) => (j === i ? v : p)); return area(n) > 0.6 && Math.min(...anglesOf(n)) >= least; };
        return add(reach(t[i], inside(sub(q, m)), ok), m);
      },
      snap: 0.1, step: 0.1, hue: o.hues ? o.hues[i] : o.hue, name: `Corner ${k.toUpperCase()}`,
      label: o.names === false ? undefined : { tex: k.toUpperCase(), hue: 'ink', prefer: ['nw', 'se', 'ne'][i] },
      valueText: s => `${num(s[`${k}x`])}, ${num(s[`${k}y`])}`
    }));
  }

  /* ---------- Tear off the corners of a triangle ---------- */
  const TORN = [0, 0.5, -0.7, 0.35, -0.2, 0.8, -0.55, 0.25, -0.8, 0.45, -0.3, 0.6, 0];
  const CORNER_HUES = ['cobalt', 'persimmon', 'marigold'];
  const CUTS = {
    none: '', bisector: ' A dashed line from C halves the angle at C and meets side AB at M.', height: ' A dashed line of length h drops from C to side AB at a right angle.',
    parallel: ' A line through C runs parallel to side AB. Copies of angles A and B stand at C, one on each side of angle C.'
  };
  /* Points along a sector's arc. `rough` turns the clean arc into a torn edge. */
  const tornArc = (c, r, a, span, rough) => TORN.map((w, i) => polar(c, r * (1 + 0.075 * w * rough), a + span * i / (TORN.length - 1)));
  W.register({
    id: 'geometry.triangle-angles',
    title: 'Tear off the corners',
    tags: ['geometry', 'triangles', 'angles', 'proof'],
    params: Object.assign(triangleParams([[-3.4, -0.9], [2.9, -0.9], [0.9, 3.3]], [-4.2, 4.2], [-1.5, 3.6]), {
      mode: { default: 'line', options: ['line', 'exterior'], label: 'Angles to collect' },
      tear: { default: 0, min: 0, max: 1, label: 'Corners torn off' },
      cut: { default: 'none', options: ['none', 'bisector', 'height', 'parallel'], label: 'Extra line through corner C' },
      sides: { default: false, label: 'Name the sides a, b, and c' },
      values: { default: true, label: 'Show the size of each angle' }
    }),
    view: w => (w < 480 ? { x: [-4.9, 4.9], y: [-4.7, 4.4] } : { x: [-6.4, 6.4], y: [-4.5, 4.2] }), equal: true, maxHeight: 430,
    derive(s) {
      const [a, b, c] = shares(anglesOf(triangleOf(s)).map(v => v / RAD), 180);
      const exact = anglesOf(triangleOf(s)).map(v => v / RAD);
      return { alpha: exact[0], beta: exact[1], gamma: exact[2], whole: [a, b, c], largest: Math.max(...exact), smallest: Math.min(...exact), exterior: exact[0] + exact[2] };
    },
    controls: [
      { type: 'button', id: 'tear-button', label: 'Tear off or put back', primary: true, set: s => ({ tear: s.tear > 0.5 ? 0 : 1 }), animate: SLOW },
      { type: 'segmented', key: 'mode', label: 'Where the corners go', hideLabel: true, options: [{ value: 'line', label: 'Side by side' }, { value: 'exterior', label: 'Outside angle' }] }
    ],
    readout: [
      { label: 'Three corners', value: s => `$${degrees(s.whole[0])} + ${degrees(s.whole[1])} + ${degrees(s.whole[2])} = 180^\\circ$`, show: s => s.mode === 'line' },
      { label: 'Outside angle at $B$', value: s => `$${degrees(s.whole[0])} + ${degrees(s.whole[2])} = ${degrees(s.whole[0] + s.whole[2])}$`, show: s => s.mode === 'exterior' }
    ],
    describe: s => `${s.values ? `A triangle with angles of ${s.whole[0]}, ${s.whole[1]}, and ${s.whole[2]} degrees.` : 'A triangle with corners A, B, and C.'}${CUTS[s.cut]} ${s.tear < 0.5 ? 'The three corners are still attached.'
      : s.mode === 'line' ? 'The corners are torn off and placed side by side. They fill a straight angle of 180 degrees.'
        : `Corners A and C are torn off and placed outside corner B. They fill the outside angle of ${s.whole[0] + s.whole[2]} degrees.`}`,
    goals: {
      straight: { prompt: 'Tear off the corners and place them side by side.', check: s => s.mode === 'line' && s.tear >= 0.98, solution: { mode: 'line', tear: 1 } },
      exterior: { prompt: 'Fill the angle outside $B$ with the other two corners.', check: s => s.mode === 'exterior' && s.tear >= 0.98, solution: { mode: 'exterior', tear: 1 } },
      right: { prompt: 'Drag the corners until one angle is $90^\\circ$.', goal: { state: 'largest', near: 90, tolerance: 0.75 }, solution: { ax: -3.4, ay: -0.9, bx: 2.9, by: -0.9, cx: -3.4, cy: 2.6 } },
      equilateral: { prompt: 'Make all three angles equal.', check: s => s.largest - s.smallest <= 3, solution: { ax: -2.5, ay: -1.2, bx: 2.5, by: -1.2, cx: 0, cy: 3.1 } }
    },
    build(fig) {
      const out = fig.follow(s => (s.mode === 'exterior' ? 1 : 0), 'glide');
      const move = () => [-0.8 * out(), -1.1 * out()];
      const shape = s => triangleOf(s).map(p => add(p, move()));
      const radius = t => Math.min(1.3, 0.4 * Math.min(dist(t[0], t[1]), dist(t[1], t[2]), dist(t[2], t[0])));
      const rough = s => phase(s.tear, 0, 0.12);
      const landing = s => mix([0, -3.75], shape(s)[1], clamp(out(), 0, 1));
      const base = s => { const t = shape(s); return heading(t[0], t[1]) * out(); };
      /* Where each corner piece is now: tip, start angle, angular width. */
      const piece = (s, i) => {
        const t = shape(s);
        const w = anglesOf(t);
        const start = heading(t[i], t[(i + 1) % 3]);
        const goal = base(s) + (i === 0 ? 0 : i === 2 ? w[0] : w[0] + w[2]);
        const turn = i === 2 ? mod(goal - start, TAU) : signed(goal - start);
        const k = i === 0 ? phase(s.tear, 0, 0.75) : i === 2 ? phase(s.tear, 0.1, 0.9) : phase(s.tear, 0.25, 1);
        const p = landing(s);
        const via = add(mix(t[i], p, 0.5), [(i - 0.5) * -1.2 * (1 - out()), 0]);
        return { tip: mix(mix(t[i], via, k), mix(via, p, k), k), start: start + turn * k, span: w[i], k };
      };
      const done = s => s.tear > 0.985;

      /* The straight line, or the extended side, that the pieces rest on. */
      fig.segment(s => polar(landing(s), 2.3, base(s) + Math.PI), s => polar(landing(s), 2.3, base(s)), { stroke: 'ink', width: 2.5, opacity: s => Math.max(phase(s.tear, 0.05, 0.5), clamp(out(), 0, 1)), layer: 'fill' });
      fig.polygon(s => {
        const t = shape(s);
        const w = anglesOf(t);
        const r = radius(t);
        return [].concat(...t.map((p, i) => tornArc(p, r, heading(p, t[(i + 1) % 3]), w[i], rough(s)).reverse()));
      }, { hue: 'cobalt', fill: 'soft', stroke: 'ink', width: 2.25, layer: 'fill' });
      fig.polygon(shape, { stroke: 'grid', width: 2, dash: '5 6', layer: 'back' });
      [0, 1, 2].forEach(i => {
        fig.polygon(s => {
          const q = piece(s, i);
          return [q.tip].concat(tornArc(q.tip, radius(shape(s)), q.start, q.span, rough(s)));
        }, { hue: CORNER_HUES[i], fill: 'solid', stroke: 'ink', width: 2.25, key: true });
        tag(fig, s => { const q = piece(s, i); return polar(q.tip, radius(shape(s)), q.start + q.span / 2); }, s => { const q = piece(s, i); return q.start + q.span / 2; },
          s => degrees(s.whole[i]), { gap: 5, priority: 4, show: s => s.values && (s.tear < 0.03 || s.tear > 0.93) });
      });

      /* An extra line through C, for proofs: the bisector to M, the height h, or the parallel to AB with copies of A and B. */
      const along = s => { const t = shape(s); return heading(t[0], t[1]); };
      const apex = s => shape(s)[2];
      const foot = s => {
        const [a, b, c] = shape(s);
        const u = sub(b, a);
        return mix(a, b, s.cut === 'height' ? dot(sub(c, a), u) / dot(u, u) : dist(c, a) / (dist(c, a) + dist(c, b)));
      };
      const bisector = s => s.cut === 'bisector';
      const height = s => s.cut === 'height';
      const parallel = s => s.cut === 'parallel';
      fig.segment(apex, foot, { stroke: 'ink', width: 2.75, dash: '7 5', show: s => bisector(s) || height(s) });
      fig.point(foot, { r: 5, hue: 'ink', show: bisector });
      tag(fig, foot, s => along(s) - Math.PI / 2, 'M', { gap: 8, wide: 14, priority: 4, show: bisector });
      fig.angle(s => shape(s)[1], foot, apex, { r: 14, stroke: 'ink', hue: 'ink', show: height });
      tag(fig, s => mix(apex(s), foot(s), 0.6), along, 'h', { gap: 6, wide: 12, priority: 4, show: height });
      fig.line(apex, s => add(apex(s), sub(shape(s)[1], shape(s)[0])), { stroke: 'ink', width: 3, show: parallel });
      [[0, s => along(s) + Math.PI, 1], [1, along, -1]].forEach(([i, from, way]) => fig.arc(apex, s => radius(shape(s)), s => from(s) + Math.min(0, way * anglesOf(shape(s))[i]), s => from(s) + Math.max(0, way * anglesOf(shape(s))[i]),
        { close: 'sector', hue: CORNER_HUES[i], fill: 'solid', stroke: 'ink', width: 2.25, show: parallel }));
      /* Side a lies across from corner A, b from B, and c from C. */
      [0, 1, 2].forEach(i => tag(fig, s => mix(shape(s)[(i + 1) % 3], shape(s)[(i + 2) % 3], 0.5), s => heading(shape(s)[(i + 1) % 3], shape(s)[(i + 2) % 3]) - Math.PI / 2, CORNERS[i],
        { gap: 6, wide: 12, priority: 4, show: s => s.sides }));
      fig.label(landing, '180^\\circ', { prefer: 's', r: 7, size: 'lg', pin: true, show: s => done(s) && s.mode === 'line' });
      triangleKnobs(fig, { move, box: [-4.2, 4.2, -1.5, 3.6], hues: CORNER_HUES });
    }
  });

  /* ---------- Parallel lines and a transversal ---------- */
  const PAIRS = {
    corresponding: { name: 'corresponding angles', word: 'equal' },
    alternate: { name: 'alternate interior angles', word: 'equal' },
    cointerior: { name: 'co-interior angles', word: 'add to 180 degrees' },
    vertical: { name: 'vertical angles', word: 'equal' }
  };
  W.register({
    id: 'geometry.parallel-transversal',
    title: 'One line across two others',
    tags: ['geometry', 'angles', 'parallel lines', 'proof'],
    params: {
      theta: { default: 62, min: 35, max: 145, step: 1, label: 'Angle of the crossing line' },
      tilt: { default: 0, min: -20, max: 20, step: 1, label: 'Tilt of the lower line' },
      pair: { default: 'corresponding', options: Object.keys(PAIRS), label: 'Pair of angles' },
      slide: { default: 0, min: 0, max: 1, label: 'Position of the sliding copy' },
      inside: { default: false, label: 'Mark both lower angles between the lines' },
      ask: { default: false, label: 'Show a question mark in place of each blue angle' }
    },
    view: w => (w < 480 ? { x: [-4.1, 4.1], y: [-3.6, 3.6] } : { x: [-5.8, 5.8], y: [-3.3, 3.3] }), equal: true, maxHeight: 400,
    derive(s) {
      const first = s.pair === 'cointerior' ? 180 - s.theta : s.theta;
      const second = s.pair === 'vertical' ? s.theta : s.theta - s.tilt;
      return { first, second, beside: 180 - second, difference: Math.abs(first - second), total: first + second };
    },
    controls: [
      { type: 'segmented', key: 'pair', label: 'Angle pair', hideLabel: true, options: [{ value: 'corresponding', label: 'Corresponding' }, { value: 'alternate', label: 'Alternate' }, { value: 'cointerior', label: 'Co-interior' }, { value: 'vertical', label: 'Vertical' }] },
      { type: 'button', id: 'carry', label: 'Carry the angle over', set: s => ({ slide: s.slide > 0.5 ? 0 : 1 }), animate: SLOW }
    ],
    readout: [
      { label: 'Yellow', value: s => `${fixed(s.first)}°` },
      { label: 'Blue', value: s => `${fixed(s.second)}°`, show: s => !s.ask },
      { label: 'Sum', value: s => `${fixed(s.total)}°`, show: s => !s.ask && s.pair === 'cointerior' },
      { label: 'Difference', value: s => `${fixed(s.difference)}°`, show: s => !s.ask && s.pair !== 'cointerior' }
    ],
    describe: s => (s.inside || s.ask ? `Two lines crossed by a third. The lower line is ${s.tilt ? 'tilted, so the lines are not parallel' : 'parallel to the upper one'}. The yellow angle at the upper crossing measures ${fixed(s.first)} degrees. ${s.inside ? `Both lower angles between the lines are blue${s.ask ? '' : `, ${fixed(s.second)} and ${fixed(s.beside)} degrees`}` : `Its partner at the ${s.pair === 'vertical' ? 'same' : 'lower'} crossing is blue${s.ask ? '' : ` and measures ${fixed(s.second)} degrees`}`}.` : s.pair === 'vertical' ? `Two lines cross at ${fixed(s.theta)} degrees. The two marked angles face each other across the crossing. They are vertical angles, and both measure ${fixed(s.first)} degrees.` : `Two lines crossed by a third at ${fixed(s.theta)} degrees. The lower line is ${s.tilt ? `tilted by ${fixed(Math.abs(s.tilt))} degrees, so the lines are not parallel` : 'parallel to the upper one'}. The marked ${PAIRS[s.pair].name} measure ${fixed(s.first)} and ${fixed(s.second)} degrees${s.pair === 'cointerior' ? ` and add to ${fixed(s.total)}` : ''}.`),
    goals: {
      carried: { prompt: 'Carry the yellow angle to the other one and compare.', goal: { state: 'slide', between: [0.98, 1] }, solution: { slide: 1 } },
      broken: { prompt: 'Tilt the lower line until corresponding angles differ by at least $10^\\circ$.', check: s => s.pair === 'corresponding' && s.difference >= 10, solution: { pair: 'corresponding', tilt: 14 } },
      square: { prompt: 'Turn the crossing line until all eight angles are equal.', check: s => Math.abs(s.theta - 90) < 0.6 && Math.abs(s.tilt) < 0.6, solution: { theta: 90, tilt: 0 } },
      supplementary: { prompt: 'With co-interior angles marked, tilt the lower line until they add to $170^\\circ$.', check: s => s.pair === 'cointerior' && Math.abs(s.total - 170) < 0.6, solution: { pair: 'cointerior', tilt: 10 } }
    },
    build(fig) {
      const H = 1.4;
      const turn = s => s.theta * RAD;
      const lean = s => s.tilt * RAD;
      /* Vertical angles need one crossing: the lower line leaves, and the upper crossing moves to the middle. */
      const both = s => s.pair !== 'vertical';
      const alone = fig.follow(s => (both(s) ? 0 : 1), 'glide');
      const up = s => mul([H / Math.tan(turn(s)), H], 1 - clamp(alone(), 0, 1));
      const low = s => [-H / Math.tan(turn(s)), -H];
      const dir = a => [Math.cos(a), Math.sin(a)];
      const end = () => (fig.narrow ? 3.45 : 4.9);
      const r = 0.88;

      /* All eight angles, quiet. */
      [0, 1].forEach(row => [0, 1, 2, 3].forEach(k => {
        const from = s => (row ? (k % 2 ? turn(s) : lean(s)) : (k % 2 ? turn(s) : 0)) + (k > 1 ? Math.PI : 0);
        const to = s => (row ? (k % 2 ? lean(s) + Math.PI : turn(s)) : (k % 2 ? Math.PI : turn(s))) + (k > 1 ? Math.PI : 0);
        fig.arc(row ? low : up, r * 0.72, from, to, { close: 'sector', hue: k % 2 ? 'marigold' : 'cobalt', fill: 'soft', stroke: false, layer: 'fill', show: s => !row || both(s) });
      }));

      /* The first angle, its partner, and a copy that travels from one to the other. */
      const first = s => (s.pair === 'cointerior' ? [Math.PI + turn(s), TAU] : s.pair === 'alternate' ? [Math.PI, Math.PI + turn(s)] : [0, turn(s)]);
      const second = s => (s.pair === 'vertical' ? [Math.PI, Math.PI + turn(s)] : [lean(s), turn(s)]);
      const partner = s => (s.pair === 'vertical' ? up(s) : low(s));
      const other = s => [turn(s), lean(s) + Math.PI];
      const inside = s => s.inside && both(s);
      fig.arc(partner, r + 0.13, s => second(s)[0], s => second(s)[1], { close: 'sector', hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2.25, key: true });
      fig.arc(low, r + 0.13, s => other(s)[0], s => other(s)[1], { close: 'sector', hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2.25, show: inside });
      fig.arc(up, r, s => first(s)[0], s => first(s)[1], { close: 'sector', hue: 'marigold', fill: s => (s.slide > 0.02 ? 'soft' : 'solid'), stroke: 'ink', width: 2.25, key: true });
      const spun = s => (s.pair === 'alternate' ? -Math.PI : s.pair === 'vertical' ? Math.PI : 0) * phase(s.slide, 0, s.pair === 'alternate' ? 0.6 : 1);
      const carried = s => (s.pair === 'vertical' ? up(s) : mix(up(s), low(s), phase(s.slide, s.pair === 'alternate' ? 0.35 : 0, 1)));

      fig.line(s => [0, up(s)[1]], s => [1, up(s)[1]], { stroke: 'ink', width: 3 });
      fig.line(low, s => add(low(s), dir(lean(s))), { stroke: 'ink', width: 3, show: both });
      fig.line(low, up, { stroke: 'ink', width: 3 });
      fig.arc(carried, r - 0.12, s => first(s)[0] + spun(s), s => first(s)[1] + spun(s), { close: 'sector', hue: 'marigold', fill: 'solid', stroke: 'ink', width: 2.25, show: s => s.slide > 0.02, layer: 'front' });
      /* The mismatch, once the copy has arrived on a tilted line. */
      const missed = s => s.slide > 0.98 && Math.abs(s.tilt) > 0.5 && s.pair !== 'vertical';
      fig.arc(low, r + 0.13, 0, lean, { close: 'sector', hue: 'persimmon', fill: 'solid', stroke: 'ink', width: 2, layer: 'front', show: missed });

      /* Chevrons say "parallel" and leave as soon as it stops being true. */
      const calm = fig.follow(s => (Math.abs(s.tilt) < 0.5 ? 1 : 0), 'pop');
      fig.custom(ctx => [up, low].map(at => {
        const c = ctx.px([-end() + 0.35, at(ctx.state)[1]]);
        return ctx.el('path', { d: `M${c[0] - 6} ${c[1] - 7}l7 7l-7 7M${c[0] + 2} ${c[1] - 7}l7 7l-7 7`, stroke: 'ink', width: 2.5, opacity: clamp(calm(), 0, 1) * (1 - clamp(alone(), 0, 1)) });
      }));

      const label = (at, span, value, show) => tag(fig, s => polar(at(s), r + 0.13, (span(s)[0] + span(s)[1]) / 2), s => (span(s)[0] + span(s)[1]) / 2, value, { gap: 5, priority: 4, show });
      label(up, first, s => degrees(s.first));
      label(partner, second, s => (s.ask ? '?' : degrees(s.second)));
      label(low, other, s => (s.ask ? '?' : degrees(s.beside)), inside);
      tag(fig, s => polar(low(s), r + 0.13, lean(s) / 2), s => lean(s) / 2, s => degrees(Math.abs(s.tilt)), { hue: 'persimmon', gap: 8, show: missed });
      fig.handle({
        at: s => polar([0, 0], fig.narrow ? 3.2 : 2.95, turn(s)), to: p => ({ theta: Math.atan2(Math.max(0.2, p[1]), p[0]) / RAD }), key: 'theta', snap: 1, step: 1, hue: 'ink',
        name: 'Crossing line', valueText: s => `${fixed(s.theta)} degrees`
      });
      fig.handle({
        at: s => { const q = low(s); return add(q, mul(dir(lean(s)), (end() - q[0]) / Math.cos(lean(s)))); },
        to: (p, s) => ({ tilt: Math.atan2(p[1] + H, Math.max(0.5, p[0] - low(s)[0])) / RAD }), key: 'tilt', snap: 1, step: 1, hue: 'persimmon',
        name: 'Lower line', show: both, valueText: s => (s.tilt ? `tilted ${fixed(s.tilt)} degrees` : 'parallel')
      });
    }
  });

  /* ---------- One crossing and the names of its angles ---------- */
  W.register({
    id: 'geometry.crossing-angles',
    title: 'Four angles at a crossing',
    tags: ['geometry', 'angles', 'vertex', 'vertical angles', 'adjacent angles'],
    params: {
      theta: { default: 62, min: 25, max: 155, step: 1, label: 'Yellow angle' },
      mark: { default: 'opposite', options: ['opposite', 'beside'], label: 'Which angles are blue' },
      ask: { default: false, label: 'Show a question mark in place of the blue angle' },
      names: { default: false, label: 'Name the vertex' },
      letters: { default: false, label: 'Call the angles x, y, and z' }
    },
    view: w => (w < 480 ? { x: [-3.5, 3.5], y: [-2.9, 2.9] } : { x: [-4.6, 4.6], y: [-2.9, 2.9] }), equal: true, maxHeight: 380,
    derive(s) {
      const blue = s.mark === 'beside' ? 180 - s.theta : s.theta;
      return { blue, total: s.theta + blue };
    },
    controls: [
      { type: 'segmented', key: 'mark', label: 'Blue angles', hideLabel: true, options: [{ value: 'opposite', label: 'Opposite' }, { value: 'beside', label: 'Next to' }] }
    ],
    readout: [
      { label: 'Yellow', value: s => `${fixed(s.theta)}°` },
      { label: 'Blue', value: s => `${fixed(s.blue)}°`, show: s => !s.ask && s.mark === 'opposite' },
      { label: 'Each blue', value: s => `${fixed(s.blue)}°`, show: s => !s.ask && s.mark === 'beside' },
      { label: 'Yellow and one blue', value: s => `${fixed(s.total)}°`, show: s => !s.ask && s.mark === 'beside' }
    ],
    describe: s => `Two lines cross at a point, the vertex, and make four angles. The yellow angle measures ${fixed(s.theta)} degrees. ${s.mark === 'beside' ? `The two angles next to it are blue. Each shares a side with yellow and completes a straight line${s.ask ? '' : `, so each measures ${fixed(s.blue)} degrees`}.` : `The angle opposite it, across the vertex, is blue${s.ask ? '' : ` and also measures ${fixed(s.blue)} degrees`}.`}`,
    goals: {
      beside: { prompt: 'Mark the two angles next to the yellow one.', check: s => s.mark === 'beside', solution: { mark: 'beside' } },
      square: { prompt: 'Turn the line until all four angles are equal.', check: s => Math.abs(s.theta - 90) < 0.6, solution: { theta: 90 } },
      triple: { prompt: 'Mark the angles next to yellow and make each of them three times as large as yellow.', check: s => s.mark === 'beside' && Math.abs(s.theta - 45) < 0.6, solution: { mark: 'beside', theta: 45 } }
    },
    build(fig) {
      const O = [0, 0];
      const r = 0.95;
      const turn = s => s.theta * RAD;
      /* The four angles in order around the vertex: yellow, a neighbor, the opposite one, the other neighbor. */
      const span = (s, k) => [k % 2 ? turn(s) : 0, k % 2 ? Math.PI : turn(s)].map(a => a + (k > 1 ? Math.PI : 0));
      const middle = (s, k) => (span(s, k)[0] + span(s, k)[1]) / 2;
      const blue = (s, k) => (s.mark === 'beside' ? k % 2 === 1 : k === 2);
      const letter = ['x', 'y', 'z', 'y'];

      [1, 2, 3].forEach(k => {
        fig.arc(O, r, s => span(s, k)[0], s => span(s, k)[1], { close: 'sector', hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2.25, key: true, show: s => blue(s, k) });
        fig.arc(O, r * 0.62, s => span(s, k)[0], s => span(s, k)[1], { stroke: 'muted', width: 2, show: s => !blue(s, k) && !(s.names && k === 2) });
      });
      fig.arc(O, r, 0, turn, { close: 'sector', hue: 'marigold', fill: 'solid', stroke: 'ink', width: 2.25, key: true });
      fig.line(O, [1, 0], { stroke: 'ink', width: 3 });
      fig.line(O, s => polar(O, 1, turn(s)), { stroke: 'ink', width: 3 });

      /* The name of the vertex stands in an angle that is not colored, with a thin line to the point. */
      const free = s => middle(s, s.mark === 'beside' ? 2 : 3);
      fig.segment(s => polar(O, 0.14, free(s)), s => polar(O, 1.35, free(s)), { stroke: 'ink', width: 1.5, dash: '3 4', show: s => s.names });
      fig.point(O, { r: 6, hue: 'ink', show: s => s.names });
      tag(fig, s => polar(O, 1.35, free(s)), free, '\\text{vertex}', { gap: 4, wide: 52, priority: 3, show: s => s.names });

      [0, 1, 2, 3].forEach(k => tag(fig, s => polar(O, r, middle(s, k)), s => middle(s, k),
        s => (s.letters ? letter[k] : k && s.ask ? '?' : degrees(k ? s.blue : s.theta)),
        { gap: 6, priority: 4, show: s => !k || blue(s, k) || (s.letters && k === 1) }));
      fig.handle({
        at: s => polar(O, 2.45, turn(s)), to: p => ({ theta: Math.atan2(Math.max(0.2, p[1]), p[0]) / RAD }), key: 'theta', snap: 1, step: 1, hue: 'ink',
        name: 'Crossing line', valueText: s => `${fixed(s.theta)} degrees`
      });
    }
  });

  /* ---------- Shear: a deck of cards ---------- */
  W.register({
    id: 'geometry.shear-area',
    title: 'Lean it over, keep the area',
    tags: ['geometry', 'area', 'triangles', 'quadrilaterals'],
    params: {
      shape: { default: 'parallelogram', options: ['parallelogram', 'triangle'], label: 'Shape' },
      base: { default: 4, min: 2, max: 5, step: 0.5, label: 'Base' },
      height: { default: 3, min: 1, max: 4, step: 0.5, label: 'Height' },
      shift: { default: 0, min: -3, max: 4, step: 0.25, label: 'Shift of the top' },
      cards: { default: true, label: 'Show as cards' },
      proof: { default: 0, min: 0, max: 1, label: 'Progress of the proof' }
    },
    view: { x: [-3.6, 8.2], y: [-1.25, 4.85] }, equal: true, maxHeight: 400,
    derive(s) {
      const half = s.shape === 'triangle';
      const slant = Math.hypot(s.shift, s.height);
      return {
        area: s.base * s.height * (half ? 0.5 : 1),
        perimeter: half ? s.base + slant + Math.hypot(s.shift - s.base, s.height) : 2 * (s.base + slant),
        cuttable: half || Math.abs(s.shift) <= s.base
      };
    },
    controls: [
      { type: 'segmented', key: 'shape', label: 'Shape', hideLabel: true, options: [{ value: 'parallelogram', label: 'Parallelogram' }, { value: 'triangle', label: 'Triangle' }] },
      { type: 'button', id: 'cut', label: 'Compare with a rectangle', set: s => (s.cuttable ? { proof: s.proof > 0.5 ? 0 : 1 } : {}), disabled: s => !s.cuttable, animate: SLOW, show: s => s.shape === 'parallelogram' },
      { type: 'button', id: 'copy', label: 'Add a turned copy', set: s => ({ proof: s.proof > 0.5 ? 0 : 1 }), animate: SLOW, show: s => s.shape === 'triangle' },
      { type: 'slider', key: 'base', label: 'Base' },
      { type: 'slider', key: 'height', label: 'Height' }
    ],
    readout: [
      { label: 'Area', value: s => (s.shape === 'triangle' ? `$\\tfrac12 \\cdot ${num(s.base)} \\cdot ${num(s.height)} = ${num(s.area)}$` : `$${num(s.base)} \\cdot ${num(s.height)} = ${num(s.area)}$`) },
      { label: 'Perimeter', value: s => fixed(s.perimeter, 2) }
    ],
    describe: s => `A ${s.shape} with base ${num(s.base)} and height ${num(s.height)}. Its top is shifted sideways by ${num(s.shift)}. The area is ${num(s.area)} and the perimeter is ${fixed(s.perimeter, 2)}.${s.proof > 0.98
      ? s.shape === 'triangle' ? ' A turned copy completes a parallelogram with twice the area.' : ' The overhanging triangle has moved to the other side and completes a rectangle.' : ''}`,
    goals: {
      lean: { prompt: 'Slide the top at least 3 units sideways and watch the area.', check: s => Math.abs(s.shift) >= 3, solution: { shift: 3.5, proof: 0 } },
      rectangle: { prompt: 'Cut the leaning shape and rebuild it as a rectangle.', check: s => s.shape === 'parallelogram' && s.proof >= 0.98 && Math.abs(s.shift) > 0.2, solution: s => ({ shape: 'parallelogram', shift: Math.abs(s.shift) >= 0.5 && Math.abs(s.shift) <= s.base ? s.shift : 1.5, proof: 1 }) },
      doubled: { prompt: 'Show that two copies of the triangle make a parallelogram.', check: s => s.shape === 'triangle' && s.proof >= 0.98, solution: { shape: 'triangle', proof: 1 } },
      'area-five': { prompt: 'Make a triangle with area 5.', check: s => s.shape === 'triangle' && Math.abs(s.area - 5) < 0.01, solution: { shape: 'triangle', base: 2.5, height: 4, proof: 0 } }
    },
    build(fig) {
      const CARDS = 12;
      const tri = fig.follow(s => (s.shape === 'triangle' ? 1 : 0), 'glide');
      const deck = fig.follow(s => (s.cards && s.proof < 0.01 ? 1 : 0), 'snap');
      const top = s => s.base * (1 - tri());
      const outline = s => [[0, 0], [s.base, 0], [s.shift + top(s), s.height], [s.shift, s.height]];
      fig.grid({ step: 1 });
      /* The rail: the top may slide along it, and the height cannot change. */
      fig.line(s => [0, s.height], s => [1, s.height], { stroke: 'muted', dash: '3 8', width: 2 });
      fig.line([0, 0], [1, 0], { stroke: 'ink', width: 2.5 });
      fig.polygon(s => [[0, 0], [s.base, 0], [top(s), s.height], [0, s.height]], { stroke: 'muted', width: 2, dash: '6 6', show: s => Math.abs(s.shift) > 0.1 && s.proof < 0.02 });

      fig.tiles(s => {
        const h = s.height / CARDS;
        return deck() < 0.02 ? [] : Array.from({ length: CARDS }, (_, i) => {
          const u = (i + 0.5) / CARDS;
          const w = lerp(s.base, top(s), u);
          return { x: s.shift * u + w / 2, y: (i + 0.5) * h, w, h, hue: 'cobalt', fill: i % 2 ? 'solid' : 0.82 };
        });
      }, { width: 1.25, opacity: () => clamp(deck(), 0, 1), key: true });

      const plain = s => deck() < 0.98 || s.proof > 0;
      const go = s => phase(s.proof, 0.08, 1);
      /* Parallelogram: the overhang crosses to the other side. */
      fig.polygon(s => {
        const k = clamp(s.shift, -s.base, s.base);
        if (s.shape === 'triangle' || s.proof < 0.01) return outline(s);
        return k >= 0 ? [[k, 0], [s.base, 0], [s.base + k, s.height], [k, s.height]] : [[0, 0], [s.base + k, 0], [s.base + k, s.height], [k, s.height]];
      }, { hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2.25, opacity: s => (s.proof > 0 ? 1 : 1 - clamp(deck(), 0, 1)), show: plain, key: true });
      fig.polygon(s => {
        const k = clamp(s.shift, -s.base, s.base);
        const m = s.base * go(s) * (k >= 0 ? 1 : -1);
        const rise = Math.sin(Math.PI * go(s)) * 0.35;
        return (k >= 0 ? [[0, 0], [k, 0], [k, s.height]] : [[s.base + k, 0], [s.base, 0], [s.base + k, s.height]]).map(p => [p[0] + m, p[1] + rise]);
      }, { hue: 'marigold', fill: 'solid', stroke: 'ink', width: 2.25, show: s => s.shape === 'parallelogram' && s.proof > 0.01 && Math.abs(s.shift) > 0.05, layer: 'front' });
      /* Triangle: a copy makes a half turn about the middle of one side. */
      fig.polygon(s => {
        const left = s.shift >= s.base / 2;
        const pin = [((left ? 0 : s.base) + s.shift) / 2, s.height / 2];
        return [[0, 0], [s.base, 0], [s.shift, s.height]].map(p => add(pin, spin(sub(p, pin), (left ? 1 : -1) * Math.PI * go(s))));
      }, { hue: 'marigold', fill: 'solid', stroke: 'ink', width: 2.25, show: s => s.shape === 'triangle' && s.proof > 0.01, layer: 'fill' });

      fig.measure(s => [s.base, 0], [0, 0], s => num(s.base), { offset: 15 });
      const side = fig.follow(s => (s.shift < 0 ? 1 : 0), 'glide');
      const post = s => lerp(-0.45, s.base + 0.45, side());
      fig.measure(s => [post(s), 0], s => [post(s), s.height], s => num(s.height), { offset: 0, show: () => side() < 0.02 });
      fig.measure(s => [post(s), s.height], s => [post(s), 0], s => num(s.height), { offset: 0, show: () => side() >= 0.02 });
      fig.handle({
        at: s => [s.shift, s.height], to: p => ({ shift: p[0], proof: 0 }), axis: 'x', snap: 0.25, step: 0.25, hue: 'persimmon',
        name: 'Top of the shape', valueText: s => `shifted ${num(s.shift)}`
      });
    }
  });

  /* ---------- Similar triangles: tiles and shadows ---------- */
  const TILE_U = [1.95, 0];
  const TILE_V = [0.75, 1.5];
  W.register({
    id: 'geometry.similar-triangles',
    title: 'Same shape, new size',
    tags: ['geometry', 'similarity', 'ratio', 'triangles', 'measurement'],
    params: {
      scene: { default: 'tiles', options: ['tiles', 'shadows'], label: 'Scene' },
      k: { default: 2, min: 1, max: 4, step: 0.01, label: 'Scale factor' },
      sun: { default: 42, min: 36, max: 66, step: 1, label: 'Height of the sun' },
      person: { default: 1.6, min: 1.2, max: 2, step: 0.1, label: 'Height of the person' },
      tree: { default: 3.6, min: 2.6, max: 3.8, step: 0.1, label: 'Height of the tree' }
    },
    view: { x: [-0.9, 9.1], y: [-1.95, 6.4] }, equal: true, maxHeight: 460,
    derive(s) {
      const t = Math.tan(s.sun * RAD);
      return { areaFactor: s.k * s.k, shadow: s.person / t, treeShadow: s.tree / t, shadowRatio: 1 / t };
    },
    controls: [
      { type: 'segmented', key: 'scene', label: 'Scene', hideLabel: true, options: [{ value: 'tiles', label: 'Tiles' }, { value: 'shadows', label: 'Shadows' }] },
      { type: 'slider', key: 'k', label: 'Scale factor $k$', show: s => s.scene === 'tiles' },
      { type: 'slider', key: 'sun', label: 'Sun', unit: '°', hue: 'marigold', show: s => s.scene === 'shadows' }
    ],
    readout: [
      { label: 'Every side', value: s => `× ${fixed(s.k, 2)}`, show: s => s.scene === 'tiles' },
      { label: 'Area', value: s => `$k^2 = ${fixed(s.areaFactor, 2)}$`, show: s => s.scene === 'tiles' },
      { label: 'Tree', value: s => `$\\dfrac{h}{${num(s.person)}} = \\dfrac{${fixed(s.treeShadow, 2)}}{${fixed(s.shadow, 2)}}, \\quad h = ${num(s.tree)}\\text{ m}$`, show: s => s.scene === 'shadows' }
    ],
    describe: s => (s.scene === 'tiles'
      ? `A small triangle inside a similar one that is ${fixed(s.k, 2)} times as long on every side. The large triangle has ${fixed(s.areaFactor, 2)} times the area.`
      : `A person ${num(s.person)} meters tall casts a shadow of ${fixed(s.shadow, 2)} meters. A tree casts a shadow of ${fixed(s.treeShadow, 2)} meters in the same sun, ${fixed(s.sun)} degrees above the ground. The two right triangles are similar, so the tree is ${num(s.tree)} meters tall.`),
    goals: {
      nine: { prompt: 'Make the large triangle hold exactly nine small ones.', check: s => s.scene === 'tiles' && Math.abs(s.k - 3) < 0.03, solution: { scene: 'tiles', k: 3 } },
      'double-area': { prompt: 'Find the scale factor that doubles the area.', check: s => s.scene === 'tiles' && Math.abs(s.areaFactor - 2) < 0.061, solution: { scene: 'tiles', k: 1.41 } },
      'equal-shadow': { prompt: 'Move the sun until each shadow is as long as the object is tall.', check: s => s.scene === 'shadows' && Math.abs(s.shadowRatio - 1) < 0.02, solution: { scene: 'shadows', sun: 45 } }
    },
    build(fig) {
      const tiles = s => s.scene === 'tiles';
      const shade = s => s.scene === 'shadows';
      const spot = (i, j) => add(mul(TILE_U, i), mul(TILE_V, j));

      /* Tiles: a lattice of copies inside the large triangle. */
      fig.polygon(s => [[0, 0], spot(s.k, 0), spot(0, s.k)], { hue: 'cobalt', fill: 'soft', stroke: false, show: tiles, layer: 'fill' });
      const cells = [];
      for (let i = 0; i < 4; i++) {
        for (let j = 0; i + j < 4; j++) {
          cells.push({ need: i + j + 1, points: [spot(i, j), spot(i + 1, j), spot(i, j + 1)], up: true });
          if (i + j < 3) cells.push({ need: i + j + 2, points: [spot(i + 1, j), spot(i + 1, j + 1), spot(i, j + 1)], up: false });
        }
      }
      cells.slice(1).forEach(c => fig.polygon(c.points, {
        hue: 'cobalt', fill: c.up ? 'solid' : 0.55, stroke: false, layer: 'fill',
        opacity: s => phase(s.k, c.need - 0.12, c.need - 0.005), show: s => tiles(s) && s.k > c.need - 0.12
      }));
      [1, 2, 3].forEach(m => {
        const seen = s => tiles(s) && s.k > m + 0.005;
        fig.segment(spot(m, 0), spot(0, m), { stroke: 'ink', width: 1.75, show: seen });
        fig.segment(spot(m, 0), s => spot(m, s.k - m), { stroke: 'ink', width: 1.75, show: seen });
        fig.segment(spot(0, m), s => spot(s.k - m, m), { stroke: 'ink', width: 1.75, show: seen });
      });
      fig.polygon([[0, 0], spot(1, 0), spot(0, 1)], { hue: 'marigold', fill: 'solid', stroke: 'ink', width: 2.25, show: tiles, key: true });
      fig.polygon(s => [[0, 0], spot(s.k, 0), spot(0, s.k)], { stroke: 'ink', width: 3, show: tiles });
      fig.measure(spot(1, 0), [0, 0], 'a', { offset: 11, show: tiles });
      fig.measure(s => spot(s.k, 0), [0, 0], s => `${num(s.k)}\\,a`, { offset: 43, show: s => tiles(s) && s.k > 1.2, hue: 'cobalt' });
      fig.handle({
        at: s => spot(0, s.k), to: p => ({ k: dot(p, TILE_V) / dot(TILE_V, TILE_V) }), key: 'k', step: 0.1,
        snap: k => (Math.abs(k - Math.round(k)) < 0.06 ? Math.round(k) : Math.round(k * 100) / 100),
        name: 'Corner of the large triangle', valueText: s => `scale factor ${num(s.k)}`, show: tiles
      });

      /* Shadows: one sun, two right triangles with the same angles. */
      const PERSON = 0.35;
      const TREE = 3.35;
      const ray = s => [Math.cos(s.sun * RAD), -Math.sin(s.sun * RAD)];
      const sunAt = s => sub([TREE, s.tree], mul(ray(s), 2.45));
      const scenes = [[PERSON, s => s.person, s => s.shadow, 'cobalt'], [TREE, s => s.tree, s => s.treeShadow, 'teal']];
      scenes.forEach(([x, tall, long]) => {
        fig.polygon(s => [[x, 0], [x + long(s), 0], [x, tall(s)]], { hue: 'marigold', fill: 'soft', stroke: false, show: shade, layer: 'fill' });
        fig.segment(s => (x === TREE ? sunAt(s) : sub([x, tall(s)], mul(ray(s), 1.35))), s => [x + long(s), 0], { hue: 'marigold', width: 3, show: shade });
        fig.angle(s => [x, tall(s)], s => [x + long(s), 0], [x, 0], { hue: 'marigold', fill: 'solid', stroke: 'ink', r: 24, show: shade });
      });
      fig.segment([-0.9, 0], [9.1, 0], { stroke: 'ink', width: 2.5, show: shade });
      scenes.forEach(([x, , long]) => fig.segment([x, 0], s => [x + long(s), 0], { stroke: 'ink', width: 8, show: shade }));
      /* The tree and the person. */
      fig.rect([TREE - 0.13, 0], 0.26, s => s.tree * 0.6, { hue: 'persimmon', fill: 'solid', stroke: 'ink', width: 2, show: shade });
      fig.ellipse(s => [TREE, s.tree * 0.66], s => s.tree * 0.26, s => s.tree * 0.34, { hue: 'teal', fill: 'solid', stroke: 'ink', width: 2.25, show: shade });
      fig.rect([PERSON - 0.17, 0], 0.34, s => s.person - 0.36, { hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2, round: 6, show: shade });
      fig.circle(s => [PERSON, s.person - 0.2], 0.2, { hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2, show: shade });
      fig.custom(ctx => {
        const c = ctx.px(sunAt(ctx.state));
        return ctx.el('path', {
          d: Array.from({ length: 10 }, (_, i) => { const a = i * TAU / 10; return `M${c[0] + 19 * Math.cos(a)} ${c[1] + 19 * Math.sin(a)}L${c[0] + 26 * Math.cos(a)} ${c[1] + 26 * Math.sin(a)}`; }).join(''),
          hue: 'marigold', stroke: 'hue', width: 3.5
        });
      }, { show: shade });
      fig.measure(s => [PERSON + s.shadow, 0], [PERSON, 0], s => fixed(s.shadow, 2), { offset: 16, show: shade });
      fig.measure(s => [TREE + s.treeShadow, 0], [TREE, 0], s => fixed(s.treeShadow, 2), { offset: 16, show: shade });
      fig.label(s => [PERSON - 0.2, s.person * 0.55], s => num(s.person), { prefer: 'w', r: 5, show: shade });
      fig.label(s => [TREE, s.tree * 0.66], 'h', { prefer: 'c', hue: 'paper', size: 'lg', pin: true, show: shade });
      fig.handle({
        at: sunAt, to: (p, s) => ({ sun: Math.atan2(p[1] - s.tree, Math.max(0.1, TREE - p[0])) / RAD }), key: 'sun', snap: 1, step: 1, hue: 'marigold',
        name: 'Sun', valueText: s => `${fixed(s.sun)} degrees above the ground`, show: shade
      });
    }
  });

  /* ---------- A wheel lays out its circumference ---------- */
  W.register({
    id: 'geometry.circle-unroll',
    title: 'Unroll a circle',
    tags: ['geometry', 'circles', 'pi', 'measurement'],
    params: {
      d: { default: 6, min: 5, max: 8, step: 0.5, label: 'Diameter' },
      roll: { default: 0, min: 0, max: 1, label: 'Part of one turn' }
    },
    view: w => (w < 480 ? { x: [-4.4, 29.7], y: [-7.6, 12.6] } : { x: [-4.4, 29.7], y: [-5.2, 10.6] }), equal: true, maxHeight: 350,
    derive: s => ({ circumference: Math.PI * s.d, laid: s.roll * Math.PI * s.d, diameters: s.roll * Math.PI }),
    controls: [
      { type: 'play', key: 'roll', label: 'Roll', from: 0, to: 1, duration: 4600 },
      { type: 'slider', key: 'd', label: 'Diameter', unit: 'cm' }
    ],
    readout: [
      { label: 'Rolled', value: s => `${fixed(s.laid, 2)} cm` },
      { label: 'Rolled ÷ diameter', value: s => fixed(s.diameters, 3), hue: 'persimmon' }
    ],
    describe: s => `A wheel with diameter ${num(s.d)} centimeters has rolled ${fixed(s.roll * 100)} percent of one turn. Its rim has laid out ${fixed(s.laid, 2)} centimeters, which is ${fixed(s.diameters, 2)} diameters.${s.roll > 0.995 ? ' One full turn measures pi diameters, a little more than three.' : ''}`,
    goals: {
      turn: { prompt: 'Roll the wheel through one full turn.', goal: { state: 'roll', between: [0.995, 1] }, solution: { roll: 1 } },
      three: { prompt: 'Stop the wheel after exactly three diameters.', goal: { state: 'diameters', near: 3, tolerance: 0.03 }, solution: { roll: 3 / Math.PI } },
      size: { prompt: 'Choose a wheel with a circumference close to 22 cm.', goal: { state: 'circumference', near: 22, tolerance: 0.5 }, solution: { d: 7 } }
    },
    build(fig) {
      const hub = s => [s.laid, s.d / 2];
      const depth = () => (fig.narrow ? 3 : 1.9);
      const drop = () => (fig.narrow ? 1.5 : 1.1);
      const bar = i => s => [(i * s.d + Math.min((i + 1) * s.d, i < 3 ? Infinity : s.circumference)) / 2, -drop() - depth() / 2];

      /* Diameters fill up under the track while the wheel passes. */
      fig.tiles(s => [0, 1, 2, 3].map(i => {
        const w = i < 3 ? s.d : s.circumference - 3 * s.d;
        return { x: i * s.d + w / 2, y: -drop() - depth() / 2, w, h: depth(), hue: i < 3 ? 'cobalt' : 'marigold', fill: 'soft', stroke: 'grid' };
      }), { width: 1.5 });
      fig.tiles(s => [0, 1, 2, 3].map(i => {
        const w = clamp(s.laid - i * s.d, 0, i < 3 ? s.d : s.circumference - 3 * s.d);
        return { x: i * s.d + w / 2, y: -drop() - depth() / 2, w, h: depth(), hue: i < 3 ? 'cobalt' : 'marigold' };
      }), { width: 2, key: true });
      [0, 1, 2].forEach(i => fig.label(bar(i), 'd', { prefer: 'c', pin: true, hue: 'paper', size: 'lg', show: s => s.laid > (i + 0.92) * s.d }));
      fig.label(s => [3.07 * s.d, -drop() - depth()], '0.14\\,d', { prefer: 's', r: 6, show: s => s.roll > 0.985 });

      fig.segment([-4.4, 0], [29.7, 0], { stroke: 'ink', width: 2.5 });
      fig.custom(ctx => [1, 2, 3].map(i => {
        const p = ctx.px([i * ctx.state.d, 0]);
        return ctx.el('path', { d: `M${p[0]} ${p[1]}v9`, stroke: 'ink', width: 2 });
      }));
      rod(fig, s => [[0, 0], [Math.max(0.001, s.laid), 0]], 'persimmon', { width: 6, show: s => s.roll > 0.001, key: true });

      /* The wheel: the rim that has not touched the ground yet is still wrapped around it. */
      fig.circle(hub, s => s.d / 2, { hue: 'cobalt', fill: 'soft', stroke: 'muted', width: 2 });
      [[10, null], [6, 'persimmon']].forEach(([width, hue]) => fig.arc(hub, s => s.d / 2, -Math.PI / 2, s => -Math.PI / 2 + TAU * (1 - Math.min(0.9999, s.roll)), { stroke: hue || 'ink', width, show: s => s.roll < 0.999 }));
      const spoke = s => { const a = -s.roll * TAU; return [polar(hub(s), s.d / 2 - fig.len(5), a), polar(hub(s), s.d / 2 - fig.len(5), a + Math.PI)]; };
      rod(fig, spoke, 'cobalt', { width: 5 });
      fig.measure([0, 0], s => [s.circumference, 0], '\\pi d', { offset: s => s.d * fig.unit + 14, show: s => s.roll > 0.995 });
      fig.handle({
        at: hub, to: (p, s) => ({ roll: p[0] / s.circumference }), axis: 'x', key: 'roll', step: 0.05 / Math.PI, hue: 'persimmon',
        name: 'Wheel', valueText: s => `${fixed(s.diameters, 2)} diameters rolled`
      });
    }
  });

  /* ---------- Slices of a circle form a row ---------- */
  W.register({
    id: 'geometry.circle-slices',
    title: 'Rearrange a circle',
    tags: ['geometry', 'circles', 'pi', 'area', 'limits'],
    params: {
      n: { default: 10, min: 4, max: 40, step: 2, discrete: true, label: 'Slices' },
      open: { default: 0, min: 0, max: 1, label: 'How far the slices have moved' }
    },
    view: { x: [-4.15, 4.15], y: [-3.05, 3.05] }, equal: true, maxHeight: 420,
    derive(s) {
      const width = s.n * Math.sin(Math.PI / s.n);
      return { width, gap: 100 * (1 - width / Math.PI) };
    },
    controls: [
      { type: 'button', id: 'rearrange', label: 'Rearrange or close', primary: true, set: s => ({ open: s.open > 0.5 ? 0 : 1 }), animate: { stiffness: 17, damping: 8.6 } },
      { type: 'slider', key: 'n', label: 'Slices' }
    ],
    readout: [
      { label: 'Length of the row', value: s => `$${fixed(s.width, 3)}\\,r$` },
      { label: 'Short of $\\pi r$ by', value: s => `${fixed(s.gap, 2)}%` }
    ],
    describe: s => `A circle cut into ${s.n} equal slices. ${s.open > 0.98
      ? `The slices stand in a row, pointing up and down in turn. The row is ${fixed(s.width, 3)} radii long and one radius high, close to a rectangle of pi r by r.`
      : s.open < 0.02 ? 'The slices are together.' : 'The slices are moving apart into two combs.'}`,
    goals: {
      row: { prompt: 'Open the circle and fit the slices into a row.', goal: { state: 'open', between: [0.98, 1] }, solution: { open: 1 } },
      close: { prompt: 'Cut enough slices that the row is within 0.5% of $\\pi r$.', check: s => s.gap < 0.5, solution: { n: 24, open: 1 } }
    },
    build(fig) {
      const R = 2.15;
      /* Each half hinges open at the rim like a peel, then the two combs lock together. */
      const comb = s => {
        const half = s.n / 2;
        const d = TAU / s.n;
        const chord = 2 * R * Math.sin(d / 2);
        const bend = 1 - phase(s.open, 0, 0.6);
        const lock = phase(s.open, 0.6, 1);
        const slices = [];
        let p = [0, 0];
        for (let i = 0; i < half; i++) {
          const a = Math.PI / 2 + ((half - 1) / 2 - i) * d * bend;
          slices.push({ tip: sub(p, polar([0, 0], R, a + d / 2)), a });
          p = add(p, polar([0, 0], chord, a - Math.PI / 2));
        }
        const low = Math.min(...slices.map(q => q.tip[1]));
        const floor = lerp(0.22 * phase(s.open, 0, 0.2), -R / 2, lock);
        const side = chord / 4 * phase(s.open, 0.45, 0.8);
        return { d, rim: [p[0] / 2 + side, p[1] - low + floor], slices: slices.map(q => ({ tip: [q.tip[0] - p[0] / 2 + side, q.tip[1] - low + floor], a: q.a })) };
      };
      fig.custom(ctx => {
        const { d, slices } = comb(ctx.state);
        const r = ctx.len(R);
        const line = ctx.state.n > 24 ? 1.25 : 2;
        const draw = (q, flip) => {
          const at = v => ctx.px([v[0] * (flip ? -1 : 1), v[1] * (flip ? -1 : 1)]).map(v2 => v2.toFixed(2)).join(' ');
          return ctx.el('path', {
            d: `M${at(q.tip)}L${at(polar(q.tip, R, q.a - d / 2))}A${r} ${r} 0 0 0 ${at(polar(q.tip, R, q.a + d / 2))}Z`,
            hue: flip ? 'marigold' : 'cobalt', fill: 'solid', stroke: 'ink', width: line, class: 'mf-el'
          });
        };
        return slices.map(q => draw(q, false)).concat(slices.map(q => draw(q, true)));
      }, { key: true });
      const done = s => s.open > 0.985;
      const start = s => s.open < 0.015;
      fig.rect([-Math.PI * R / 2, -R / 2], Math.PI * R, R, { stroke: 'persimmon', width: 2.5, dash: '7 6', round: 0, layer: 'front', show: done });
      fig.brace([-Math.PI * R / 2, R / 2 + 0.06], [Math.PI * R / 2, R / 2 + 0.06], '\\pi r', { show: done });
      fig.brace([-Math.PI * R / 2, -R / 2], [-Math.PI * R / 2, R / 2], 'r', { show: done });
      fig.segment([0, 0], [R, 0], { stroke: 'ink', width: 3.5, show: start });
      fig.point([0, 0], { r: 4.5, show: start });
      fig.label([R * 0.6, 0], 'r', { prefer: 'n', r: 5, size: 'lg', hue: 'paper', halo: false, pin: true, show: start });
      fig.handle({
        at: s => comb(s).rim,
        to: (p, s) => {
          /* The rim corner follows a curve; take the place on it that is closest to the pointer. */
          let best = [Infinity, s.open];
          for (let i = 0; i <= 80; i++) {
            const d = dist(comb({ n: s.n, open: i / 80 }).rim, p) + 0.35 * Math.abs(i / 80 - s.open);
            if (d < best[0]) best = [d, i / 80];
          }
          return { open: best[1] };
        },
        release: s => ({ open: s.open > 0.6 ? 1 : s.open < 0.15 ? 0 : s.open }),
        key: 'open', step: 0.1, hue: 'persimmon', name: 'Edge of the upper half', valueText: s => `${fixed(s.open * 100)} percent rearranged`
      });
    }
  });

  /* ---------- Angle sums of a polygon ---------- */
  const SLOTS = 12;
  const ringPoint = (i, n) => polar([0, 0], 2.55, Math.PI / 2 + TAU * i / n);
  const convex = points => points.every((p, i) => {
    const m = points.length;
    const w = Math.PI - corner(points[(i + m - 1) % m], p, points[(i + 1) % m]);
    return cross(sub(points[(i + 1) % m], p), sub(points[(i + 2) % m], points[(i + 1) % m])) > 0 && w > 7 * RAD && w < 160 * RAD;
  });
  const polygonOf = s => {
    const ring = Array.from({ length: s.n }, (_, i) => ringPoint(i, s.n));
    const first = reach(ring[0], add(ring[0], [s.vx, s.vy]), v => convex([v].concat(ring.slice(1))));
    return [first].concat(ring.slice(1));
  };
  W.register({
    id: 'geometry.polygon-angles',
    title: 'Angles of a polygon',
    tags: ['geometry', 'polygons', 'angles', 'proof'],
    params: {
      n: { default: 5, min: 3, max: SLOTS, step: 1, discrete: true, label: 'Sides' },
      mode: { default: 'triangles', options: ['triangles', 'turns'], label: 'Angles to add' },
      fan: { default: 0, min: 0, max: 1, label: 'Triangles cut apart' },
      shrink: { default: 0, min: 0, max: 1, label: 'Polygon shrunk to a point' },
      vx: { default: 0, min: -3, max: 3, label: 'Top corner moved sideways' }, vy: { default: 0, min: -3, max: 1, label: 'Top corner moved up' }
    },
    view: { x: [-4.3, 4.3], y: [-3.35, 3.65] }, equal: true, maxHeight: 420,
    derive(s) {
      const points = polygonOf(s);
      const inside = points.map((p, i) => corner(points[(i + s.n - 1) % s.n], p, points[(i + 1) % s.n]) / RAD);
      return { points, inside, whole: shares(inside, (s.n - 2) * 180), triangles: s.n - 2, sum: (s.n - 2) * 180, top: inside[0], regular: Math.hypot(points[0][0], points[0][1] - 2.55) < 0.02 };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Angles', hideLabel: true, options: [{ value: 'triangles', label: 'Inside angles' }, { value: 'turns', label: 'Outside turns' }] },
      { type: 'stepper', key: 'n', label: 'Sides' },
      { type: 'button', id: 'cut', label: 'Cut or join', set: s => ({ fan: s.fan > 0.5 ? 0 : 1 }), show: s => s.mode === 'triangles' },
      { type: 'button', id: 'shrink-button', label: 'Shrink or grow', set: s => ({ shrink: s.shrink > 0.5 ? 0 : 1 }), animate: SLOW, show: s => s.mode === 'turns' }
    ],
    readout: [
      { label: 'Inside angles', value: s => `$(${s.n} - 2) \\cdot 180^\\circ = ${s.sum}^\\circ$`, show: s => s.mode === 'triangles' },
      { label: 'Each', value: s => `$${num(s.sum / s.n)}^\\circ$`, show: s => s.mode === 'triangles' && s.regular },
      { label: 'Outside turns', value: s => (s.regular ? `$${s.n} \\cdot ${num(360 / s.n)}^\\circ = 360^\\circ$` : `${s.n} turns, $360^\\circ$ in all`), show: s => s.mode === 'turns' }
    ],
    describe: s => (s.mode === 'triangles'
      ? `A ${s.regular ? 'regular ' : ''}polygon with ${s.n} sides. Cuts from one corner make ${s.triangles} triangles, so the inside angles add to ${s.sum} degrees.`
      : `A ${s.regular ? 'regular ' : ''}polygon with ${s.n} sides and its outside turning angle marked at every corner. ${s.shrink > 0.98 ? 'The polygon has shrunk to a point and the turning angles form one full circle of 360 degrees.' : 'The turning angles add to 360 degrees.'}`),
    goals: {
      cut: { prompt: 'Cut the polygon into triangles.', check: s => s.mode === 'triangles' && s.fan >= 0.98, solution: { mode: 'triangles', fan: 1 } },
      'sum-720': { prompt: 'Find the polygon whose inside angles add to $720^\\circ$.', goal: { state: 'sum', near: 720, tolerance: 0.5 }, solution: { n: 6 } },
      'one-turn': { prompt: 'Shrink the polygon until its outside turns meet.', check: s => s.mode === 'turns' && s.shrink >= 0.98, solution: { mode: 'turns', shrink: 1 } },
      'right-corner': { prompt: 'Drag the top corner until its angle is $90^\\circ$.', goal: { state: 'top', near: 90, tolerance: 1.2 }, solution: s => { const n = s.n <= 6 ? s.n : 5; return { n, vx: 0, vy: 2.55 * (Math.cos(TAU / n) + Math.sin(TAU / n) - 1) }; } }
    },
    build(fig) {
      const inner = s => s.mode === 'triangles';
      const outer = s => s.mode === 'turns';
      /* Twelve slots at all times. Spare slots rest on the last vertex, so a new corner grows out of an old one. */
      const flow = fig.follow(s => [].concat(...Array.from({ length: SLOTS }, (_, i) => ringPoint(Math.min(i, s.n - 1), s.n))), 'pop');
      const slot = (s, i) => (i === 0 ? s.points[0] : [flow()[2 * i], flow()[2 * i + 1]]);
      const all = s => Array.from({ length: SLOTS }, (_, i) => slot(s, i));

      fig.polygon(all, { hue: 'cobalt', fill: 'soft', stroke: 'ink', width: 2.5, show: s => inner(s) && s.fan < 0.02, layer: 'fill' });
      const apart = (s, i) => {
        const t = [slot(s, 0), slot(s, i), slot(s, i + 1)];
        const m = mul(add(add(t[0], t[1]), t[2]), 1 / 3);
        const push = mul(m, 0.24 * s.fan);
        return t.map(p => add(mix(p, m, 0.03 * s.fan), push));
      };
      for (let i = 1; i < SLOTS - 1; i++) {
        fig.polygon(s => apart(s, i), { hue: i % 2 ? 'cobalt' : 'persimmon', fill: 'solid', stroke: 'ink', width: 2.25, opacity: s => clamp(s.fan * 3, 0, 1), show: s => inner(s) && s.fan > 0.01 && i <= s.n - 2, key: true });
        fig.label(s => { const t = apart(s, i); return mul(add(add(t[0], t[1]), t[2]), 1 / 3); }, '180^\\circ', { prefer: 'c', pin: true, hue: 'paper', size: 'sm', show: s => inner(s) && s.fan > 0.9 && i <= s.n - 2 && s.n <= (fig.narrow ? 5 : 7) });
      }
      for (let i = 0; i < SLOTS; i++) {
        const live = s => i < s.n;
        const around = (s, step) => slot(s, mod(i + step, s.n));
        fig.arc(s => slot(s, i), 0.55, s => heading(slot(s, i), around(s, 1)), s => heading(slot(s, i), around(s, 1)) + corner(around(s, 1), slot(s, i), around(s, -1)),
          { close: 'sector', hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2, show: s => live(s) && inner(s) && s.fan < 0.02 });
        const bisector = s => heading(slot(s, i), around(s, 1)) + corner(around(s, 1), slot(s, i), around(s, -1)) / 2;
        tag(fig, s => polar(slot(s, i), 0.55, bisector(s)), bisector, s => degrees(s.whole[i] || 0), { gap: 3, size: 'sm', show: s => live(s) && inner(s) && s.fan < 0.02 && s.n <= (fig.narrow ? 7 : 9) });

        /* Outside: extend each side past the corner; the wedge up to the next side is the turn made there. */
        const wedge = s => lerp(0.95, 1.85, phase(s.shrink, 0.3, 1));
        const scale = s => 1 - 0.9999 * phase(s.shrink, 0, 1);
        const at = s => mul(slot(s, i), scale(s));
        const from = s => heading(around(s, -1), slot(s, i));
        const turn = s => Math.PI - corner(around(s, 1), slot(s, i), around(s, -1));
        fig.arc(at, wedge, from, s => from(s) + turn(s), { close: 'sector', hue: s => (i === s.n - 1 && s.n % 2 ? 'persimmon' : i % 2 ? 'cobalt' : 'marigold'), fill: 'solid', stroke: 'ink', width: 2.25, show: s => live(s) && outer(s), key: true });
        fig.segment(at, s => polar(at(s), wedge(s) + 0.3, from(s)), { stroke: 'ink', width: 2.25, show: s => live(s) && outer(s) });
      }
      fig.polygon(s => all(s).map(p => mul(p, 1 - 0.9999 * phase(s.shrink, 0, 1))), { hue: 'cobalt', fill: 'soft', stroke: 'ink', width: 2.5, show: outer });
      fig.label([0, -2.2], '360^\\circ', { prefer: 's', r: 8, size: 'lg', show: s => outer(s) && s.shrink > 0.985 });
      fig.handle({
        at: s => s.points[0],
        to: (p, s) => { const home = ringPoint(0, s.n); return { vx: p[0] - home[0], vy: p[1] - home[1] }; },
        constrain: (q, s) => reach(ringPoint(0, s.n), [clamp(q[0], -3, 3), clamp(q[1], -0.4, 3.3)], v => convex([v].concat(s.points.slice(1)))),
        step: 0.1, hue: 'persimmon', name: 'Top corner', valueText: s => `angle ${fixed(s.top)} degrees`,
        show: s => (inner(s) ? s.fan < 0.02 : s.shrink < 0.02)
      });
    }
  });

  /* ---------- Inscribed and central angles ---------- */
  const nearest = (value, ref) => ref + mod(value - ref + 180, 360) - 180;
  const keepOff = (value, others, least) => others.reduce((v, other) => {
    const d = mod(v - other + 180, 360) - 180;
    return Math.abs(d) < least ? v - d + (d < 0 ? -least : least) : v;
  }, value);
  W.register({
    id: 'geometry.inscribed-angle',
    title: 'The view from the circle',
    tags: ['geometry', 'circles', 'angles', 'proof'],
    params: {
      a: { default: 215, label: 'Position of A in degrees' },
      b: { default: 325, label: 'Position of B in degrees' },
      p: { default: 72, label: 'Position of P in degrees' },
      others: { default: false, label: 'More viewpoints' },
      why: { default: false, label: 'Show the two isosceles triangles' },
      chord: { default: false, label: 'Draw the chord AB' },
      center: { default: false, label: 'Name the center O' }
    },
    view: { x: [-4.2, 4.2], y: [-3.35, 3.35] }, equal: true, maxHeight: 430,
    derive(s) {
      const sweep = mod(s.b - s.a, 360);
      const inside = mod(s.p - s.a, 360) < sweep;
      const central = inside ? 360 - sweep : sweep;
      return { central, inscribed: central / 2, from: inside ? s.b : s.a };
    },
    controls: [
      { type: 'toggle', key: 'others', label: 'More viewpoints' },
      { type: 'toggle', key: 'why', label: 'Show why' }
    ],
    readout: [
      { label: 'At the circle', value: s => `${num(s.inscribed)}°` },
      { label: 'At the center', value: s => `${fixed(s.central)}°` }
    ],
    describe: s => `Points A and B on a circle seen from a third point P on the circle. The angle at P is ${num(s.inscribed)} degrees. The angle at the center over the same arc is ${fixed(s.central)} degrees, twice as large.${s.chord ? ' The straight chord AB is drawn.' : ''}${s.center ? ' The center is named O.' : ''}${Math.abs(s.central - 180) < 0.5 ? ' A B is a diameter, so the angle at P is a right angle.' : ''}`,
    goals: {
      thales: { prompt: 'Make the angle at $P$ exactly $90^\\circ$.', goal: { state: 'inscribed', near: 90, tolerance: 0.51 }, solution: s => ({ b: nearest(s.a + 180, s.b), p: Math.abs(mod(s.p - s.a, 180) - 90) < 75 ? s.p : nearest(s.a + 90, s.p) }) },
      sixty: { prompt: 'Make the angle at $P$ equal to $60^\\circ$.', goal: { state: 'inscribed', near: 60, tolerance: 0.51 }, solution: s => ({ b: nearest(s.a + 120, s.b), p: Math.abs(mod(s.p - s.a, 360) - 240) < 100 ? s.p : nearest(s.a + 240, s.p) }) },
      'short-arc': { prompt: 'Move $P$ to the short arc between $A$ and $B$.', goal: { state: 'inscribed', between: [91, 180] }, solution: s => { const sweep = mod(s.b - s.a, 360); const wide = Math.abs(sweep - 180) < 10; const arc = wide ? 110 : sweep; const middle = arc < 180 ? s.a + arc / 2 : s.a + arc / 2 + 180; return Object.assign({ p: nearest(middle, s.p) }, wide ? { b: nearest(s.a + arc, s.b) } : {}); } }
    },
    build(fig) {
      const R = 2.65;
      const on = a => polar([0, 0], R, a * RAD);
      const A = s => on(s.a);
      const B = s => on(s.b);
      const P = s => on(s.p);
      const far = s => on(s.from + s.central);
      const near = s => on(s.from);

      /* Why: the diameter from P makes two isosceles triangles. Each central part is an outside angle, so it is twice its part at P. */
      const O = [0, 0];
      const across = s => mul(P(s), -1);
      const why = s => s.why;
      const split = s => s.why && mod(s.p + 180 - s.from, 360) < s.central;
      [[near, 'marigold'], [far, 'persimmon']].forEach(([end, hue]) => {
        fig.polygon(s => [P(s), O, end(s)], { hue, fill: 'soft', stroke: false, show: why, layer: 'fill' });
        fig.angle(O, end, P, { hue, fill: 'solid', stroke: 'ink', r: 34, show: why, square: false });
      });
      fig.segment(P, across, { stroke: 'ink', dash: '7 6', width: 2, show: why, layer: 'fill' });
      fig.custom(ctx => [A, B, P].map(q => {
        const v = q(ctx.state);
        const m = ctx.px(mul(v, 0.55));
        const u = [v[1] / R, v[0] / R];
        return ctx.el('path', { d: `M${m[0] - u[0] * 7} ${m[1] - u[1] * 7}L${m[0] + u[0] * 7} ${m[1] + u[1] * 7}`, stroke: 'ink', width: 2.5 });
      }), { show: why, layer: 'front' });

      /* Other viewpoints on the same arc. */
      const seen = fig.follow(s => (s.others ? 1 : 0), 'pop');
      [0.17, 0.39, 0.61, 0.83].forEach(u => {
        const V = s => on(s.from + s.central + (360 - s.central) * u);
        const show = s => s.others && Math.abs(nearest(s.from + s.central + (360 - s.central) * u, s.p) - s.p) > 7;
        fig.polyline(s => [near(s), V(s), far(s)], { stroke: 'grid', width: 2, show, layer: 'fill' });
        fig.angle(near, V, far, { hue: 'marigold', fill: 0.55, stroke: 'ink', width: 1.5, r: 24, show, opacity: () => clamp(seen(), 0, 1) });
      });

      fig.circle([0, 0], R, { stroke: 'ink', width: 2.75, layer: 'main' });
      [[11, 'ink'], [7, 'cobalt']].forEach(([width, stroke]) => fig.arc([0, 0], R, s => s.from * RAD, s => (s.from + s.central) * RAD, { stroke, width }));

      /* The central angle is drawn as two copies of the angle at P. */
      const hub = s => (s.chord ? 0.55 : 0.82); // The chord needs the room below the center.
      [0, 1].forEach(k => fig.arc([0, 0], hub, s => (s.from + k * s.inscribed) * RAD, s => (s.from + (k + 1) * s.inscribed) * RAD, { close: 'sector', hue: 'marigold', fill: k ? 0.55 : 'solid', stroke: 'ink', width: 2, key: true, show: s => !split(s) }));
      [[near, 'marigold'], [far, 'persimmon']].forEach(([end, hue]) => fig.angle(end, O, across, { hue, fill: 'solid', stroke: 'ink', width: 2, r: 36, show: split, square: false }));
      fig.polyline(s => [A(s), [0, 0], B(s)], { hue: 'cobalt', width: 3 });
      fig.angle(near, P, far, { hue: 'marigold', fill: 'solid', stroke: 'ink', width: 2.25, r: 38, key: true, show: s => !split(s) });
      [[near, 'marigold'], [far, 'persimmon']].forEach(([end, hue]) => fig.angle(end, P, O, { hue, fill: 'solid', stroke: 'ink', width: 2.25, r: 38, show: split, square: false }));
      fig.polyline(s => [A(s), P(s), B(s)], { stroke: 'ink', width: 3 });
      fig.point([0, 0], { r: 4.5 });

      const middle = s => (s.from + s.inscribed) * RAD;
      fig.segment(A, B, { hue: 'jade', width: 4, show: s => s.chord });
      /* The letter O stands toward the shorter of the arcs PA and PB, where the lines leave the most room. */
      const roomy = s => { const [d, e] = [s.a, s.b].map(q => nearest(q, s.p) - s.p); return (s.p + (Math.abs(d) < Math.abs(e) ? d : e) / 2) * RAD; };
      fig.label(O, 'O', { prefer: roomy, r: 8, halo: true, pin: true, priority: 3, show: s => s.center });
      tag(fig, s => polar([0, 0], hub(s), middle(s)), middle, s => degrees(s.central), { gap: 6, priority: 4 });
      const view = s => heading(P(s), on(s.from + s.inscribed));
      tag(fig, s => polar(P(s), fig.len(38), view(s)), view, s => `${num(s.inscribed)}^\\circ`, { gap: 5, priority: 4, wide: 36 });

      [['a', 'A', 'cobalt', ['b', 'p']], ['b', 'B', 'cobalt', ['a', 'p']], ['p', 'P', 'marigold', ['a', 'b']]].forEach(([key, name, hue, rest]) => {
        fig.handle({
          at: s => on(s[key]),
          to: (q, s) => ({ [key]: Math.round(nearest(keepOff(Math.atan2(q[1], q[0]) / RAD, rest.map(k => s[k]), 12), s[key])) }),
          key, step: 1, hue, name: `Point ${name}`, valueText: s => `${fixed(mod(s[key], 360))} degrees around the circle`
        });
        tag(fig, s => on(s[key]), s => s[key] * RAD, name, { gap: 17, wide: 12, priority: 3 });
      });
    }
  });

  /* ---------- Distance and the equation of a circle ---------- */
  const minus = (name, v) => (Math.abs(v) < 0.005 ? name : `(${name} ${v < 0 ? '+' : '-'} ${num(Math.abs(v))})`);
  W.register({
    id: 'geometry.distance-circle',
    title: 'Distance draws a circle',
    tags: ['geometry', 'coordinates', 'circles', 'distance', 'pythagoras'],
    params: {
      h: { default: -1, min: -3, max: 3, step: 1, label: 'Center x' },
      k: { default: -1, min: -2, max: 2, step: 1, label: 'Center y' },
      x: { default: 2, min: -7, max: 7, step: 0.5, label: 'Point x' },
      y: { default: 1, min: -5, max: 5, step: 0.5, label: 'Point y' },
      r: { default: 4, min: 1, max: 5, step: 0.5, label: 'Radius' },
      hold: { default: false, label: 'Hold the distance' },
      circle: { default: true, label: 'Show the circle' }
    },
    view: w => (w < 480 ? { x: [-5.6, 5.6], y: [-5.4, 5.4] } : { x: [-7.4, 7.4], y: [-5.2, 5.2] }), equal: true, maxHeight: 460,
    derive(s) {
      const v = [s.x - s.h, s.y - s.k];
      const size = Math.hypot(v[0], v[1]);
      const [px, py] = s.hold ? add([s.h, s.k], size > 1e-6 ? mul(v, s.r / size) : [s.r, 0]) : [s.x, s.y];
      const dx = px - s.h;
      const dy = py - s.k;
      const distance = Math.hypot(dx, dy);
      return { px, py, dx, dy, distance, square: distance * distance, place: Math.abs(distance - s.r) < 0.005 ? 'on' : distance < s.r ? 'inside' : 'outside' };
    },
    controls: [
      { type: 'toggle', key: 'hold', label: 'Hold the distance', hue: 'marigold' },
      { type: 'slider', key: 'r', label: 'Radius $r$' }
    ],
    readout: [
      { label: 'Distance²', value: s => `$${squareOf(s.dx)} + ${squareOf(s.dy)} ${[s.dx, s.dy].every(v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6) ? '=' : '\\approx'} ${num(s.square)}$` },
      { label: 'Circle', value: s => `$${minus('x', s.h)}^2 + ${minus('y', s.k)}^2 = ${num(s.r * s.r)}$`, show: s => s.circle }
    ],
    describe: s => `The point P at ${num(s.px)}, ${num(s.py)} and the center C at ${num(s.h)}, ${num(s.k)}. The horizontal leg is ${num(Math.abs(s.dx))}, the vertical leg is ${num(Math.abs(s.dy))}, and the distance is ${num(s.distance)}.${s.circle ? ` P lies ${s.place === 'on' ? 'on' : s.place} the circle of radius ${num(s.r)}.` : ''}`,
    goals: {
      five: { prompt: 'Place $P$ at distance 5 from $C$, neither level with it nor straight above.', check: s => Math.abs(s.distance - 5) < 0.02 && Math.abs(s.dx) > 0.3 && Math.abs(s.dy) > 0.3, solution: s => ({ hold: false, x: s.h > 0 ? s.h - 4 : s.h + 4, y: s.k > 0 ? s.k - 3 : s.k + 3 }) },
      equation: { prompt: 'Build the circle $(x - 1)^2 + (y + 2)^2 = 9$.', check: s => s.h === 1 && s.k === -2 && Math.abs(s.r - 3) < 0.01, solution: { h: 1, k: -2, r: 3 } },
      'on-circle': { prompt: 'Place $P$ on the circle without holding the distance.', check: s => !s.hold && s.place === 'on', solution: s => ({ hold: false, x: s.h > 0 ? s.h - s.r : s.h + s.r, y: s.k }) }
    },
    build(fig) {
      const C = s => [s.h, s.k];
      const P = s => [s.px, s.py];
      const Q = s => [s.px, s.k];
      fig.grid({ step: 1 });
      fig.axes({ step: 2, xLabel: 'x', yLabel: 'y' });
      const inside = fig.follow(s => (s.place === 'outside' ? 0 : 1), 'glide');
      fig.circle(C, s => s.r, { hue: 'marigold', fill: true, stroke: 'none', opacity: () => 0.35 + 0.65 * clamp(inside(), 0, 1), show: s => s.circle, layer: 'fill' });
      fig.circle(C, s => s.r, { stroke: 'ink', width: s => (s.hold ? 8 : 0), show: s => s.circle && s.hold });
      fig.circle(C, s => s.r, { hue: 'marigold', stroke: 'hue', width: s => (s.hold ? 4.5 : 3), show: s => s.circle });
      fig.polygon(s => [C(s), Q(s), P(s)], { hue: 'cobalt', fill: 'soft', stroke: false, opacity: 0.8, layer: 'fill' });
      fig.angle(C, Q, P, { hue: 'ink', fill: 'none', r: 18, width: 2, show: s => Math.abs(s.dx) > 0.7 && Math.abs(s.dy) > 0.7 });
      fig.segment(C, Q, { hue: 'cobalt', width: 5 });
      fig.segment(Q, P, { hue: 'persimmon', width: 5 });
      fig.segment(C, P, { stroke: 'ink', width: 3.5 });
      const middle = (p, q) => s => mix(p(s), q(s), 0.5);
      tag(fig, middle(C, Q), s => (s.dy >= 0 ? -1 : 1) * Math.PI / 2, s => fixed(Math.abs(s.dx), Number.isInteger(s.dx * 2) && Number.isInteger(s.dx) ? 0 : 1), { hue: 'cobalt', gap: 7, wide: 20, show: s => Math.abs(s.dx) > 0.7 });
      tag(fig, middle(Q, P), s => (s.dx >= 0 ? 0 : Math.PI), s => fixed(Math.abs(s.dy), Number.isInteger(s.dy) ? 0 : 1), { hue: 'persimmon', gap: 9, wide: 20, show: s => Math.abs(s.dy) > 0.7 });
      tag(fig, middle(C, P), s => heading(C(s), P(s)) + (s.dx * s.dy >= 0 ? 1 : -1) * Math.PI / 2, s => (s.hold ? 'r' : num(s.distance)), { gap: 6, wide: 34, show: s => s.distance > 1.5 && Math.abs(s.dx) > 0.7 && Math.abs(s.dy) > 0.7 });
      fig.handle({ at: C, to: p => ({ h: p[0], k: p[1] }), snap: 1, step: 1, hue: 'ink', name: 'Center C', label: { tex: 'C', prefer: 'sw' }, valueText: s => `${num(s.h)}, ${num(s.k)}` });
      fig.handle({
        at: P, to: (p, s) => (s.hold ? { x: p[0], y: p[1] } : { x: Math.round(p[0] * 2) / 2, y: Math.round(p[1] * 2) / 2 }), step: 0.5, hue: 'persimmon', name: 'Point P',
        label: { tex: 'P', prefer: 'ne', hue: 'ink' }, valueText: s => `${num(s.px)}, ${num(s.py)}`
      });
    }
  });
  function squareOf(v) { return v < -0.005 ? `(-${num(-v)})^2` : `${num(Math.abs(v))}^2`; }

  /* ---------- Rigid motions: slide, turn, flip ---------- */
  const TILE_F = [[0, 0], [1, 0], [1, 1.2], [2, 1.2], [2, 2.1], [1, 2.1], [1, 3], [2.6, 3], [2.6, 4], [0, 4]].map(p => [(p[0] - 1.2) * 0.5, (p[1] - 2.1) * 0.5]);
  const poseF = (at, turn, flip, size = 1) => TILE_F.map(p => add(at, spin([p[0] * size * Math.cos(Math.PI * flip), p[1] * size], turn * RAD)));
  const turnGap = (a, b) => Math.abs(mod(a - b + 180, 360) - 180);
  W.register({
    id: 'geometry.rigid-motions',
    title: 'Slide, turn, flip',
    tags: ['geometry', 'transformations', 'congruence', 'symmetry'],
    params: {
      mode: { default: 'match', options: ['match', 'mirrors'], label: 'Task' },
      x: { default: -2.5, min: -6, max: 6, step: 0.25, label: 'Tile x' }, y: { default: -1.25, min: -4, max: 4, step: 0.25, label: 'Tile y' },
      turn: { default: 0, label: 'Turn in degrees' },
      flip: { default: 0, min: 0, max: 1, label: 'Flipped over' },
      tx: { default: 2, min: -3.5, max: 3.5, label: 'Target x' }, ty: { default: 1, min: -2.5, max: 2.5, label: 'Target y' },
      tturn: { default: 60, min: -180, max: 180, label: 'Target turn' }, tflip: { default: 1, min: 0, max: 1, label: 'Target is flipped' },
      parallel: { default: false, label: 'Parallel mirrors' },
      phi: { default: 35, min: 25, max: 70, step: 1, label: 'Angle between the mirrors' },
      gap: { default: 1.8, min: 1.4, max: 2.2, step: 0.1, label: 'Distance between the mirrors' },
      pass: { default: 0, min: 0, max: 2, label: 'Reflections made' }
    },
    view: w => (w < 480 ? { x: [-4.4, 4.4], y: [-3.7, 3.7] } : { x: [-6.2, 6.2], y: [-3.4, 3.5] }), equal: true, maxHeight: 430,
    derive(s) {
      const off = Math.hypot(s.x - s.tx, s.y - s.ty);
      return { off, matched: s.mode === 'match' && off < 0.13 && turnGap(s.turn, s.tturn) < 4 && Math.abs(s.flip - s.tflip) < 0.02, total: 2 * s.phi, travel: 2 * s.gap };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Task', hideLabel: true, options: [{ value: 'match', label: 'Reach the target' }, { value: 'mirrors', label: 'Two mirrors' }] },
      { type: 'button', id: 'flip', label: 'Flip over', set: s => ({ flip: s.flip > 0.5 ? 0 : 1 }), show: s => s.mode === 'match' },
      { type: 'toggle', key: 'parallel', label: 'Parallel mirrors', show: s => s.mode === 'mirrors' },
      { type: 'button', id: 'reflect', label: 'Reflect twice or undo', set: s => ({ pass: s.pass > 1 ? 0 : 2 }), animate: { stiffness: 11, damping: 6.8 }, show: s => s.mode === 'mirrors' }
    ],
    readout: [
      { label: 'Distance to target', value: s => fixed(s.off, 2), show: s => s.mode === 'match' },
      { label: 'Turn', value: s => `${fixed(mod(s.turn, 360))}°`, show: s => s.mode === 'match' },
      { label: 'Flipped', value: s => (s.flip > 0.5 ? 'yes' : 'no'), show: s => s.mode === 'match' },
      { label: 'Between the mirrors', value: s => (s.parallel ? num(s.gap) : `${fixed(s.phi)}°`), show: s => s.mode === 'mirrors' },
      { label: 'Both reflections', value: s => (s.parallel ? `slide by ${num(s.travel)}` : `turn by ${fixed(s.total)}°`), show: s => s.mode === 'mirrors' }
    ],
    describe: s => (s.mode === 'match'
      ? `A tile shaped like the letter F, turned by ${fixed(mod(s.turn, 360))} degrees and ${s.flip > 0.5 ? 'flipped over' : 'not flipped'}. ${s.matched ? 'It covers the target exactly.' : `It is ${num(s.off)} units from the dashed target, which is turned by ${fixed(mod(s.tturn, 360))} degrees and ${s.tflip > 0.5 ? 'flipped' : 'not flipped'}.`}`
      : `Two ${s.parallel ? `parallel mirrors ${num(s.gap)} units apart` : `mirrors that cross at ${fixed(s.phi)} degrees`}. Reflecting the tile in one and then the other ${s.parallel ? `slides it by ${num(s.travel)} units` : `turns it by ${fixed(s.total)} degrees`}. ${s.pass > 1.98 ? 'Both reflections are done.' : ''}`),
    goals: {
      matched: { prompt: 'Cover the dashed target with the tile.', goal: { state: 'matched', is: true }, solution: s => ({ mode: 'match', x: s.tx, y: s.ty, turn: nearest(s.tturn, s.turn), flip: s.tflip }) },
      'quarter-turn': { prompt: 'Set the mirrors so that two reflections make a quarter turn.', check: s => s.mode === 'mirrors' && !s.parallel && Math.abs(s.total - 90) <= 2 && s.pass > 1.98, solution: { mode: 'mirrors', parallel: false, phi: 45, pass: 2 } },
      slide: { prompt: 'Use two reflections to slide the tile without turning it.', check: s => s.mode === 'mirrors' && s.parallel && s.pass > 1.98, solution: { mode: 'mirrors', parallel: true, pass: 2 } }
    },
    build(fig) {
      const match = s => s.mode === 'match';
      const mirrors = s => s.mode === 'mirrors';
      fig.grid({ step: 1, dots: true, opacity: s => (match(s) ? 1 : 0) });

      /* Reach the target. */
      const here = s => [s.x, s.y];
      const ok = fig.follow(s => (s.matched ? 1 : 0), 'pop');
      fig.polygon(s => poseF([s.tx, s.ty], s.tturn, s.tflip), { hue: 'marigold', fill: 'soft', stroke: 'ink', dash: '6 6', width: 2.25, show: match, layer: 'fill' });
      const crown = s => (s.turn + 90) * RAD;
      const ARM = 1.75;
      fig.segment(here, s => polar(here(s), ARM, crown(s)), { stroke: 'muted', width: 2, dash: '4 5', show: match, layer: 'fill' });
      fig.polygon(s => poseF(here(s), s.turn, s.flip), { hue: s => (s.matched ? 'jade' : 'cobalt'), fill: 'solid', stroke: 'ink', width: 2.5, show: match, key: true });
      fig.custom(ctx => {
        const g = clamp(ok(), 0, 1.2);
        if (g < 0.02) return null;
        const c = ctx.px([ctx.state.tx, ctx.state.ty]);
        return ctx.el('circle', { cx: c[0], cy: c[1], r: ctx.len(1.55) * (0.8 + 0.2 * g), hue: 'jade', stroke: 'hue', width: 3, opacity: clamp(g, 0, 1) });
      }, { show: match });
      fig.handle({ at: here, to: p => ({ x: p[0], y: p[1] }), snap: 0.25, step: 0.25, hue: 'marigold', name: 'Slide the tile', valueText: s => `${num(s.x)}, ${num(s.y)}`, show: match });
      fig.handle({
        at: s => polar(here(s), ARM, crown(s)), to: (p, s) => ({ turn: nearest(heading(here(s), p) / RAD - 90, s.turn) }), key: 'turn', snap: 15, step: 15, hue: 'persimmon',
        name: 'Turn the tile', valueText: s => `${fixed(mod(s.turn, 360))} degrees`, show: match
      });

      /* Two mirrors: reflect in the left one, then in the right one. */
      const PIVOT = [0, -3];
      const REACH = 3.75;
      const level = -0.1;
      const lines = s => (s.parallel ? [[[-s.gap / 2, 0], [-s.gap / 2, 1]], [[s.gap / 2, 0], [s.gap / 2, 1]]]
        : [1, -1].map(k => [PIVOT, polar(PIVOT, 1, Math.PI / 2 + k * s.phi * RAD / 2)]));
      const size = 0.82;
      const original = s => (s.parallel ? poseF([-s.gap, level], 0, 0, size) : poseF(polar(PIVOT, REACH, (90 + s.phi) * RAD), s.phi, 0, size));
      const flipAcross = (points, line, t) => points.map(p => { const q = mirror(p, line[0], line[1]); return mix(p, q, (1 - Math.cos(Math.PI * t)) / 2); });
      const first = s => flipAcross(original(s), lines(s)[0], 1);
      const moving = s => {
        const t1 = clamp(s.pass, 0, 1);
        const once = flipAcross(original(s), lines(s)[0], t1);
        return s.pass > 1 ? flipAcross(once, lines(s)[1], clamp(s.pass - 1, 0, 1)) : once;
      };
      const center = s => (s.parallel ? [-s.gap, level] : polar(PIVOT, REACH, (90 + s.phi) * RAD));
      const last = s => mirror(mirror(center(s), ...lines(s)[0]), ...lines(s)[1]);
      const finished = s => mirrors(s) && s.pass > 1.985;
      [0, 1].forEach(k => {
        fig.line(s => lines(s)[k][0], s => lines(s)[k][1], { stroke: 'ink', width: 7, show: s => mirrors(s) && s.parallel, layer: 'fill' });
        fig.line(s => lines(s)[k][0], s => lines(s)[k][1], { hue: 'teal', stroke: 'hue', width: 3.5, show: s => mirrors(s) && s.parallel, layer: 'fill' });
        fig.ray(s => lines(s)[k][0], s => lines(s)[k][1], { stroke: 'ink', width: 7, show: s => mirrors(s) && !s.parallel, layer: 'fill' });
        fig.ray(s => lines(s)[k][0], s => lines(s)[k][1], { hue: 'teal', stroke: 'hue', width: 3.5, show: s => mirrors(s) && !s.parallel, layer: 'fill' });
      });
      fig.polygon(original, { hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2.5, show: mirrors });
      fig.polygon(first, { hue: 'cobalt', fill: 'soft', stroke: 'ink', width: 2, dash: '5 5', show: s => mirrors(s) && s.pass > 0.98 });
      fig.polygon(moving, { hue: 'marigold', fill: 'solid', stroke: 'ink', width: 2.5, show: s => mirrors(s) && s.pass > 0.01, layer: 'front', key: true });
      const cross = s => mirrors(s) && !s.parallel;
      fig.arc(PIVOT, 0.95, s => (90 - s.phi / 2) * RAD, s => (90 + s.phi / 2) * RAD, { close: 'sector', hue: 'teal', fill: 'solid', stroke: 'ink', width: 2, show: cross });
      fig.label(PIVOT, s => degrees(s.phi), { prefer: 'e', r: 14, pin: true, show: cross });
      fig.arc(PIVOT, 1.85, s => (90 + s.phi) * RAD, s => (90 - s.phi + 9) * RAD, { hue: 'marigold', stroke: 'hue', width: 4, show: s => finished(s) && !s.parallel, layer: 'fill' });
      fig.vector(s => polar(PIVOT, 1.85, (90 - s.phi + 19) * RAD), s => polar(PIVOT, 1.83, (90 - s.phi) * RAD), { hue: 'marigold', width: 4, head: 17, show: s => finished(s) && !s.parallel });
      fig.label(polar(PIVOT, 1.85, Math.PI / 2), s => degrees(s.total), { prefer: 'n', r: 4, pin: true, size: 'lg', halo: true, show: s => finished(s) && !s.parallel });
      fig.vector(s => add(center(s), [0, -1.5]), s => add(last(s), [0, -1.5]), { hue: 'marigold', width: 4, labelAt: 0.5, labelSide: 'right', label: { tex: s => num(s.travel), hue: 'ink' }, show: s => finished(s) && s.parallel });
      fig.measure(s => [-s.gap / 2, 1.7], s => [s.gap / 2, 1.7], s => num(s.gap), { offset: 0, show: s => mirrors(s) && s.parallel });
      fig.handle({
        at: s => polar(PIVOT, 5.2, (90 - s.phi / 2) * RAD), to: p => ({ phi: 2 * (90 - Math.atan2(p[1] - PIVOT[1], p[0] - PIVOT[0]) / RAD) }), key: 'phi', snap: 1, step: 1, hue: 'teal',
        name: 'Angle between the mirrors', valueText: s => `${fixed(s.phi)} degrees`, show: cross
      });
      fig.handle({
        at: s => [s.gap / 2, 2.6], to: p => ({ gap: 2 * p[0] }), key: 'gap', axis: 'x', snap: 0.1, step: 0.1, hue: 'teal', name: 'Distance between the mirrors', valueText: s => num(s.gap),
        show: s => mirrors(s) && s.parallel
      });
    }
  });

  /* ---------- Build a triangle from given parts ---------- */
  const PARTS = (() => {
    const A = [-3, -1.75];
    const B = [3, -1.75];
    const swing = Math.asin(5 * Math.sin(35 * RAD) / 3.4) / RAD;
    const apex = polar(A, 5, 35 * RAD);
    return {
      A, B, c: 6,
      SSS: { a: 4, b: 5, u: Math.acos((25 + 36 - 16) / 60) / RAD, v: Math.acos((16 + 36 - 25) / 48) / RAD, given: 'a = 4,\\; b = 5,\\; c = 6' },
      SAS: { b: 5, u: 50, given: 'b = 5,\\; A = 50^\\circ,\\; c = 6' },
      ASA: { u: 48, v: 62, given: 'A = 48^\\circ,\\; c = 6,\\; B = 62^\\circ' },
      SSA: { a: 3.4, b: 5, u: 35, apex, w: [-swing, swing - 180], given: 'A = 35^\\circ,\\; b = 5,\\; a = 3.4' }
    };
  })();
  const inward = (p, r, deg) => polar(p, r, (180 - deg) * RAD);
  const buildState = s => {
    const { A, B } = PARTS;
    const kit = PARTS[s.given];
    if (s.given === 'SSS') {
      const tips = [polar(A, kit.b, s.u * RAD), inward(B, kit.a, s.v)];
      const gap = dist(tips[0], tips[1]);
      return { gap, closed: gap < 0.12, solution: gap < 0.12 ? 1 : 0, triangle: [A, B, polar(A, kit.b, kit.u * RAD)] };
    }
    if (s.given === 'SAS') {
      const gap = Math.abs(s.u - kit.u);
      return { gap, closed: gap < 1.01, solution: gap < 1.01 ? 1 : 0, triangle: [A, B, polar(A, kit.b, kit.u * RAD)] };
    }
    if (s.given === 'ASA') {
      const gap = Math.max(Math.abs(s.u - kit.u), Math.abs(s.v - kit.v));
      return { gap, closed: gap < 1.01, solution: gap < 1.01 ? 1 : 0, triangle: [A, B, meet(A, polar([0, 0], 1, kit.u * RAD), B, inward([0, 0], 1, kit.v))] };
    }
    const tip = polar(kit.apex, kit.a, s.w * RAD);
    const gap = Math.abs(tip[1] - A[1]);
    const which = tip[0] > kit.apex[0] ? 0 : 1;
    return { gap, closed: gap < 0.09, solution: gap < 0.09 ? 1 << which : 0, triangle: [A, polar(kit.apex, kit.a, kit.w[which] * RAD), kit.apex] };
  };
  W.register({
    id: 'geometry.congruence-build',
    title: 'How many triangles fit?',
    tags: ['geometry', 'congruence', 'triangles', 'proof'],
    params: {
      given: { default: 'SSS', options: ['SSS', 'SAS', 'ASA', 'SSA'], label: 'Given parts' },
      u: { default: 80, min: 5, max: 130, step: 1, label: 'Angle of the left part' },
      v: { default: 28, min: 5, max: 130, step: 1, label: 'Angle of the right part' },
      w: { default: -90, min: -165, max: -15, step: 1, label: 'Direction of the swinging side' },
      found: { default: 0, min: 0, max: 3, discrete: true, label: 'Triangles found' }
    },
    view: w => (w < 480 ? { x: [-4.1, 4.1], y: [-2.7, 4.1] } : { x: [-5.8, 5.8], y: [-2.6, 4] }), equal: true, maxHeight: 420,
    derive(s) {
      const b = buildState(s);
      const mask = s.found | b.solution;
      return { gap: b.gap, closed: b.closed, solution: b.solution, count: (mask & 1) + (mask >> 1), possible: s.given === 'SSA' ? 2 : 1 };
    },
    controls: [
      { type: 'segmented', key: 'given', label: 'Given parts', hideLabel: true, options: ['SSS', 'SAS', 'ASA', 'SSA'], animate: null },
      { type: 'button', id: 'start-over', label: 'Start over', set: { u: 80, v: 28, w: -90, found: 0 } }
    ],
    readout: [
      { label: 'Given', value: s => `$${PARTS[s.given].given}$` },
      { label: 'Triangles found', value: s => (s.count >= s.possible ? (s.possible === 1 ? '1, and no other' : '2 different ones') : `${s.count}`) }
    ],
    describe: s => `Parts for a triangle: ${{ SSS: 'three sides of length 4, 5, and 6', SAS: 'sides of length 5 and 6 with an angle of 50 degrees between them', ASA: 'a side of length 6 with angles of 48 and 62 degrees at its ends', SSA: 'an angle of 35 degrees, a side of length 5 next to it, and a side of length 3.4 across from it' }[s.given]}. ${s.closed ? 'The parts close into a triangle.' : 'The triangle is still open.'} ${s.count} of ${s.possible} found.`,
    goals: {
      sss: { prompt: 'Swing the two sides until their ends meet.', check: s => s.given === 'SSS' && s.closed, solution: { given: 'SSS', u: PARTS.SSS.u, v: PARTS.SSS.v } },
      sas: { prompt: 'Open the side to the given angle and close the triangle.', check: s => s.given === 'SAS' && s.closed, solution: { given: 'SAS', u: PARTS.SAS.u } },
      asa: { prompt: 'Set both rays to the given angles.', check: s => s.given === 'ASA' && s.closed, solution: { given: 'ASA', u: PARTS.ASA.u, v: PARTS.ASA.v } },
      ssa: { prompt: 'Find both triangles that fit two sides and an angle that is not between them.', check: s => s.given === 'SSA' && s.count === 2, solution: { given: 'SSA', w: PARTS.SSA.w[1], found: 3 } }
    },
    build(fig) {
      const { A, B } = PARTS;
      const is = (...names) => s => names.includes(s.given);
      /* New parts start a new search. A change that picks the parts and places them at once, as "Show me" does, keeps its places. */
      let last = Object.assign({}, fig.target);
      fig.on('change', s => {
        const before = last;
        last = Object.assign({}, s);
        if (s.given !== before.given) {
          const fresh = Object.entries({ u: 80, v: 28, w: -90, found: 0 }).filter(([key]) => s[key] === before[key]);
          fig.set(Object.fromEntries(fresh), { source: 'learner' });
          return;
        }
        if (s.solution && !(s.found & s.solution)) fig.set({ found: s.found | s.solution }, { source: 'learner' });
      });
      const shut = fig.follow(s => (s.closed ? 1 : 0), 'pop');
      const solved = s => buildState(s).triangle;
      const kit = s => PARTS[s.given];

      /* Triangles already found stay as a trace. */
      [0, 1].forEach(k => fig.polygon(() => [A, polar(PARTS.SSA.apex, PARTS.SSA.a, PARTS.SSA.w[k] * RAD), PARTS.SSA.apex], { hue: k ? 'marigold' : 'teal', fill: 'soft', stroke: 'hue', width: 2, show: s => s.given === 'SSA' && !!(s.found & (1 << k)), layer: 'back' }));
      fig.polygon(solved, { hue: 'marigold', fill: 'soft', stroke: false, opacity: () => clamp(shut(), 0, 1), show: s => s.closed && s.given !== 'SSA', layer: 'back', key: true });

      /* Paths the loose ends can take. */
      const arcs = (c, r, from, to, show) => fig.arc(c, r, from, to, { stroke: 'muted', dash: '3 8', width: 2, show, layer: 'fill' });
      arcs(A, 5, 5 * RAD, 120 * RAD, is('SSS', 'SAS'));
      arcs(B, 4, 55 * RAD, 175 * RAD, is('SSS'));
      arcs(PARTS.SSA.apex, 3.4, -165 * RAD, -15 * RAD, is('SSA'));

      /* Given angles, drawn as empty templates until a side fits. */
      const template = (p, from, to, tex, show) => {
        fig.arc(p, 0.95, from, to, { close: 'sector', hue: 'teal', fill: s => (s.closed ? 'solid' : 'soft'), stroke: 'ink', width: 2, show, layer: 'fill' });
        const mid = (from + to) / 2;
        tag(fig, polarOf(p, 0.95, mid), () => mid, tex, { gap: to - from < 0.7 ? 12 : 5, show });
      };
      const polarOf = (p, r, a) => () => polar(p, r, a);
      template(A, 0, 50 * RAD, '50^\\circ', is('SAS'));
      template(A, 0, 48 * RAD, '48^\\circ', is('ASA'));
      template(B, 118 * RAD, Math.PI, '62^\\circ', is('ASA'));
      template(A, 0, 35 * RAD, '35^\\circ', is('SSA'));

      /* Sides. */
      const tipU = s => (s.given === 'SSA' ? PARTS.SSA.apex : polar(A, 5, s.u * RAD));
      const tipV = s => inward(B, 4, s.v);
      const tipW = s => polar(PARTS.SSA.apex, 3.4, s.w * RAD);
      const far = () => (fig.narrow ? 3.9 : 5.6);
      fig.segment(s => A, () => [far(), A[1]], { stroke: 'ink', width: 2.5, dash: '7 6', show: is('SSA') });
      fig.segment(s => polar(A, 0, 0), s => polar(A, 7.5, s.u * RAD), { hue: 'cobalt', width: 3, dash: '8 6', show: is('ASA') });
      fig.segment(B, s => inward(B, 7.5, s.v), { hue: 'persimmon', width: 3, dash: '8 6', show: is('ASA') });
      rod(fig, [A, B], 'marigold', { width: 6, show: is('SSS', 'SAS', 'ASA') });
      rod(fig, s => [solved(s)[0], solved(s)[2]], 'cobalt', { width: 6, show: s => s.given === 'ASA' && s.closed });
      rod(fig, s => [solved(s)[1], solved(s)[2]], 'persimmon', { width: 6, show: s => s.given === 'ASA' && s.closed });
      fig.segment(tipU, B, { stroke: 'muted', width: 2.5, dash: '7 6', show: s => s.given === 'SAS' && !s.closed });
      rod(fig, s => [tipU(s), B], 'persimmon', { width: 6, show: s => s.given === 'SAS' && s.closed });
      rod(fig, s => [A, tipU(s)], 'cobalt', { width: 6, show: is('SSS', 'SAS', 'SSA') });
      rod(fig, s => [B, tipV(s)], 'persimmon', { width: 6, show: is('SSS') });
      rod(fig, s => [PARTS.SSA.apex, tipW(s)], 'persimmon', { width: 6, show: is('SSA') });

      const mid = (p, q) => s => mix(p(s), q(s), 0.5);
      const atA = () => A;
      const atB = () => B;
      fig.label([0, A[1]], 'c = 6', { prefer: 's', r: 9, pin: true, show: is('SSS', 'SAS', 'ASA') });
      tag(fig, mid(atA, tipU), s => heading(A, tipU(s)) + Math.PI / 2, 'b = 5', { hue: 'cobalt', gap: 9, wide: 42, show: is('SSS', 'SAS', 'SSA') });
      tag(fig, mid(atB, tipV), s => heading(B, tipV(s)) - Math.PI / 2, 'a = 4', { hue: 'persimmon', gap: 9, wide: 42, show: is('SSS') });
      tag(fig, mid(() => PARTS.SSA.apex, tipW), s => s.w * RAD + (s.w > -90 ? 1 : -1) * Math.PI / 2, 'a = 3.4', { hue: 'persimmon', gap: 9, wide: 54, show: is('SSA') });
      fig.point(A, { r: 6 });
      fig.point(B, { r: 6, show: is('SSS', 'SAS', 'ASA') });
      fig.label(A, 'A', { prefer: 'sw', r: 8, show: is('SSS', 'SAS', 'ASA', 'SSA') });
      fig.label(B, 'B', { prefer: 'se', r: 8, show: is('SSS', 'SAS', 'ASA') });

      /* Loose ends. Near a solution they click into place. */
      const settle = keys => s => {
        const k = kit(s);
        if (s.given === 'SSA') { const hit = k.w.find(q => Math.abs(q - s.w) < 5); return hit === undefined ? {} : { w: hit }; }
        const close = s.given === 'SSS' ? s.gap < 0.6 : keys.every(key => Math.abs(s[key] - k[key]) < 5);
        return close ? Object.assign({}, ...(s.given === 'SSS' ? ['u', 'v'] : keys).map(key => ({ [key]: k[key] }))) : {};
      };
      const reachU = s => (s.given === 'ASA' ? 3.6 : 5);
      fig.handle({
        at: s => polar(A, reachU(s), s.u * RAD), to: p => ({ u: heading(A, p) / RAD }), key: 'u', step: 1, hue: 'cobalt', name: 'Left part', release: settle(['u']),
        valueText: s => `${fixed(s.u)} degrees`, show: is('SSS', 'SAS', 'ASA')
      });
      fig.handle({
        at: s => inward(B, s.given === 'ASA' ? 3 : 4, s.v), to: p => ({ v: 180 - mod(heading(B, p) / RAD, 360) }), key: 'v', step: 1, hue: 'persimmon', name: 'Right part', release: settle(['v']),
        valueText: s => `${fixed(s.v)} degrees`, show: is('SSS', 'ASA')
      });
      fig.handle({
        at: tipW, to: p => ({ w: Math.min(-1, heading(PARTS.SSA.apex, p) / RAD) }), key: 'w', step: 1, hue: 'persimmon', name: 'Swinging side', release: settle(['w']),
        valueText: s => `${num(s.gap)} from the base line`, show: is('SSA')
      });
    }
  });

  /* ---------- Scaling a solid ---------- */
  const ISO = Math.cos(30 * RAD);
  W.register({
    id: 'geometry.scale-solid',
    title: 'Double the edge',
    tags: ['geometry', 'similarity', 'volume', 'surface area', 'ratio'],
    params: {
      k: { default: 2, min: 1, max: 4, step: 1, discrete: true, label: 'Edge length' },
      count: { default: 'surface', options: ['edge', 'surface', 'volume'], label: 'What to count' }
    },
    view: { x: [-5.1, 5.1], y: [-0.5, 9.9] }, equal: true, maxHeight: 440,
    derive: s => ({ surface: s.k * s.k, volume: s.k ** 3, perVolume: 6 / s.k }),
    controls: [
      { type: 'segmented', key: 'count', label: 'What to count', hideLabel: true, options: [{ value: 'edge', label: 'Edge' }, { value: 'surface', label: 'Surface' }, { value: 'volume', label: 'Volume' }] },
      { type: 'stepper', key: 'k', label: 'Edge length' }
    ],
    readout: [
      { label: 'Edge ×', value: s => `$${s.k}$` },
      { label: 'Surface ×', value: s => `$${s.k}^2 = ${s.surface}$` },
      { label: 'Volume ×', value: s => `$${s.k}^3 = ${s.volume}$` }
    ],
    describe: s => `A unit cube beside a cube with edges ${s.k} times as long. Each face of the large cube holds ${s.surface} unit squares, so its surface is ${s.surface} times as large. It holds ${s.volume} unit cubes, so its volume is ${s.volume} times as large.`,
    goals: {
      'volume-27': { prompt: 'Find the cube that holds 27 unit cubes.', goal: { state: 'volume', near: 27, tolerance: 0.5 }, solution: { k: 3 } },
      'surface-16': { prompt: 'Make the surface 16 times as large.', goal: { state: 'surface', near: 16, tolerance: 0.5 }, solution: { k: 4 } },
      layers: { prompt: 'Take the large cube apart into layers and count the cubes.', goal: { state: 'count', is: 'volume' }, solution: { count: 'volume' } }
    },
    build(fig) {
      const grow = fig.follow(s => s.k, 'pop');
      const apart = fig.follow(s => (s.count === 'volume' ? 1 : 0), 'glide');
      const lit = ['edge', 'surface', 'volume'].map(name => fig.follow(s => (s.count === name ? 1 : 0), 'glide'));
      const GAP = 0.55;
      /* The unit cube keeps its size, and the left edge of the large cube keeps its place. */
      const LEFT = -2.85;
      const place = () => { const g = Math.max(0.4, grow()); return { g, small: -4.7 + ISO, big: LEFT + ISO * g }; };
      const spread = () => clamp(apart(), 0, 1.1);
      /* A point of a cube with edge g whose front bottom corner stands at (x, 0). */
      const project = (x, g, p, lift = 0) => [x + (p[0] - p[1]) * ISO, p[2] + lift + (2 * g - p[0] - p[1]) / 2];
      const rightCorner = g => project(LEFT + ISO * g, g, [g, 0, g], (Math.ceil(g - 0.02) - 1) * GAP * spread());
      const path = (ctx, points) => `M${points.map(p => ctx.px(p).map(v => v.toFixed(2)).join(' ')).join('L')}Z`;
      const box = (ctx, x, g, hue, layers, lift) => {
        const out = [];
        for (let j = 0; j < layers; j++) {
          const top = Math.min(j + 1, g);
          const at = p => project(x, g, p, j * GAP * lift);
          const faces = [
            [[[0, g, j], [g, g, j], [g, g, top], [0, g, top]], 'edge', u => [[u, g, j], [u, g, top]], []],
            [[[g, 0, j], [g, g, j], [g, g, top], [g, 0, top]], 'solid', u => [[g, u, j], [g, u, top]], []],
            [[[0, 0, top], [g, 0, top], [g, g, top], [0, g, top]], 'soft', u => [[u, 0, top], [u, g, top]], u => [[0, u, top], [g, u, top]]]
          ];
          faces.forEach(([corners, fill, lineA, lineB]) => {
            out.push(ctx.el('path', { d: path(ctx, corners.map(at)), hue, fill, stroke: 'ink', width: 2.25 }));
            let d = '';
            for (let u = 1; u < g - 0.02; u++) {
              [lineA, lineB].forEach(line => { if (typeof line === 'function') d += `M${line(u).map(p => ctx.px(at(p)).map(v => v.toFixed(2)).join(' ')).join('L')}`; });
            }
            if (d) out.push(ctx.el('path', { d, stroke: 'ink', width: 1.5 }));
          });
        }
        return out;
      };
      fig.custom(ctx => {
        const q = place();
        const layers = Math.max(1, Math.ceil(q.g - 0.02));
        return box(ctx, q.small, 1, 'marigold', 1, 0).concat(box(ctx, q.big, q.g, 'cobalt', layers, spread()));
      }, { key: true });

      /* Highlights: one edge, or one face, on both cubes. */
      fig.custom(ctx => {
        const q = place();
        const out = [];
        [[q.small, 1], [q.big, q.g]].forEach(([x, g]) => {
          const at = p => project(x, g, p);
          const e = clamp(lit[0](), 0, 1);
          if (e > 0.02) {
            const line = `M${ctx.px(at([g, g, 0])).join(' ')}L${ctx.px(at([g, 0, 0])).join(' ')}`;
            out.push(ctx.el('path', { d: line, stroke: 'ink', width: 11, opacity: e }), ctx.el('path', { d: line, hue: 'persimmon', stroke: 'hue', width: 7, opacity: e }));
          }
          const f = clamp(lit[1](), 0, 1);
          if (f > 0.02) {
            for (let i = 0; i < Math.ceil(g - 0.02); i++) {
              for (let j = 0; j < Math.ceil(g - 0.02); j++) {
                const [a, b] = [Math.min(g, i + 1), Math.min(g, j + 1)];
                out.push(ctx.el('path', { d: path(ctx, [[g, i, j], [g, a, j], [g, a, b], [g, i, b]].map(at)), hue: 'persimmon', fill: 'solid', stroke: 'ink', width: 2, opacity: f }));
              }
            }
          }
        });
        return out;
      });
      const under = (which, g) => () => { const q = place(); const size = g ? 1 : q.g; return mix(project(q[which], size, [size, size, 0]), project(q[which], size, [size, 0, 0]), 0.5); };
      tag(fig, under('small', 1), () => -Math.PI / 3, '1', { gap: 9, wide: 10 });
      tag(fig, under('big', 0), () => -Math.PI / 3, s => String(s.k), { gap: 9, wide: 10 });
      /* Stops along the path of the corner. */
      fig.custom(ctx => [1, 2, 3, 4].map(k => { const c = ctx.px(rightCorner(k)); return ctx.el('circle', { cx: c[0], cy: c[1], r: 4.5, stroke: 'muted', width: 2 }); }), { layer: 'back' });
      fig.segment(() => rightCorner(1), () => rightCorner(4), { stroke: 'grid', width: 2, dash: '3 7', layer: 'back' });
      fig.handle({
        at: () => rightCorner(place().g),
        to: p => ({ k: [1, 2, 3, 4].reduce((best, k) => (dist(p, rightCorner(k)) < dist(p, rightCorner(best)) ? k : best), 1) }),
        key: 'k', step: 1, snap: 1, hue: 'persimmon', name: 'Corner of the large cube', valueText: s => `edge ${s.k}`
      });
    }
  });

  /* ---------- The family of quadrilaterals ---------- */
  const QUAD = ['a', 'b', 'c', 'd'];
  const quadOf = s => QUAD.map(k => [s[`${k}x`], s[`${k}y`]]);
  /* Pixels for the list of properties, and the width from which it fits beside the shape. */
  const LIST = 318;
  const BESIDE = 640;
  const quadPatch = points => Object.assign({}, ...points.map((p, i) => ({ [`${QUAD[i]}x`]: p[0], [`${QUAD[i]}y`]: p[1] })));
  const unit = v => mul(v, 1 / (Math.hypot(v[0], v[1]) || 1));
  const perp = v => [-v[1], v[0]];
  const long = v => Math.hypot(v[0], v[1]);
  const kiteFrom = (A, C, t, w) => { const u = sub(C, A); const m = add(A, mul(u, t)); const n = mul(unit(perp(u)), w); return [A, sub(m, n), C, add(m, n)]; };
  /* The nearest member of a family. A quadrilateral that already belongs stays as it is. */
  function fitKind(points, kind) {
    const [A, B, C, D] = points;
    const M = mul(add(add(A, B), add(C, D)), 0.25);
    let p = mul(sub(C, A), 0.5);
    let q = mul(sub(D, B), 0.5);
    if (kind === 'kite') {
      const u = sub(C, A);
      const at = v => dot(sub(v, A), u) / dot(u, u);
      const w = Math.abs(cross(u, sub(B, D))) / long(u) / 2;
      let t = (at(B) + at(D)) / 2;
      if (Math.abs(at(B) - at(D)) > 0.01 && Math.abs(t - 0.5) < 0.12) t = 0.32;
      return kiteFrom(A, C, t, w);
    }
    if (kind === 'trapezoid') {
      const u = unit(add(sub(B, A), sub(C, D)));
      const [low, top] = [mul(add(A, B), 0.5), mul(add(C, D), 0.5)];
      const [r1, r2] = [long(sub(B, A)) / 2, long(sub(C, D)) / 2];
      const k = Math.abs(cross(sub(B, A), sub(C, D))) < 1e-6 && Math.abs(cross(sub(D, A), sub(C, B))) > 1e-6 ? 1 : Math.abs(r1 - r2) < 0.3 ? 0.55 : 1;
      return [sub(low, mul(u, r1)), add(low, mul(u, r1)), add(top, mul(u, r2 * k)), sub(top, mul(u, r2 * k))];
    }
    if (kind === 'rhombus' || kind === 'square') q = mul(unit(perp(p)), long(q));
    if (kind === 'rectangle' || kind === 'square') { const r = (long(p) + long(q)) / 2; p = mul(unit(p), r); q = mul(unit(q), r); }
    return [sub(M, p), sub(M, q), add(M, p), add(M, q)];
  }
  /* Moves one vertex and lets the others follow so that the shape stays in its family. */
  function moveVertex(points, kind, i, to) {
    const out = points.slice();
    const other = (i + 2) % 4;
    const side = (i + 1) % 4;
    const across = (i + 3) % 4;
    if (kind === 'kite') {
      if (i % 2) { out[i] = to; out[other] = mirror(to, points[0], points[2]); return out; }
      const u = sub(points[2], points[0]);
      const t = dot(sub(points[1], points[0]), u) / dot(u, u);
      const w = Math.abs(cross(u, sub(points[1], points[0]))) / long(u);
      out[i] = to;
      return kiteFrom(out[0], out[2], t, w);
    }
    if (kind === 'trapezoid') {
      out[i] = to;
      const pair = [1, 0, 3, 2][i];
      if (i < 2) { const u = unit(sub(out[1], out[0])); out[3] = sub(points[2], mul(u, long(sub(points[2], points[3])))); return out; }
      out[pair] = add(to, mul(unit(sub(points[1], points[0])), (i === 2 ? -1 : 1) * long(sub(points[2], points[3]))));
      return out;
    }
    const M = mul(add(points[0], points[2]), 0.5);
    const v = sub(to, M);
    let w = sub(points[side], M);
    if (kind === 'rhombus') w = mul(unit(perp(v)), long(w));
    if (kind === 'rectangle') w = mul(unit(w), long(v));
    if (kind === 'square') w = perp(v);
    out[i] = to;
    out[other] = sub(M, v);
    out[side] = add(M, w);
    out[across] = sub(M, w);
    return out;
  }
  const PROPERTIES = [
    ['parallelSides', 'Opposite sides parallel'], ['equalSides', 'Opposite sides equal'], ['allEqual', 'All sides equal'], ['rightAngles', 'Four right angles'],
    ['bisect', 'Diagonals cut each other in half'], ['equalDiagonals', 'Diagonals equal'], ['perpendicular', 'Diagonals perpendicular']
  ];
  const ALWAYS = {
    parallelogram: ['parallelSides', 'equalSides', 'bisect'],
    rectangle: ['parallelSides', 'equalSides', 'rightAngles', 'bisect', 'equalDiagonals'],
    rhombus: ['parallelSides', 'equalSides', 'allEqual', 'bisect', 'perpendicular'],
    square: PROPERTIES.map(p => p[0]),
    kite: ['perpendicular'],
    trapezoid: []
  };
  function propertiesOf(points) {
    const sides = points.map((p, i) => sub(points[(i + 1) % 4], p));
    const len = sides.map(long);
    const size = Math.max(...len);
    const same = (a, b) => Math.abs(a - b) < 0.02 * size;
    const along = (u, v) => Math.abs(cross(unit(u), unit(v))) < 0.018;
    const [p, q] = [sub(points[2], points[0]), sub(points[3], points[1])];
    return {
      onePair: along(sides[0], sides[2]) || along(sides[1], sides[3]),
      parallelSides: along(sides[0], sides[2]) && along(sides[1], sides[3]),
      equalSides: same(len[0], len[2]) && same(len[1], len[3]),
      allEqual: len.every(v => same(v, len[0])),
      rightAngles: points.every((v, i) => Math.abs(corner(points[(i + 3) % 4], v, points[(i + 1) % 4]) - Math.PI / 2) < 0.018),
      bisect: dist(mix(points[0], points[2], 0.5), mix(points[1], points[3], 0.5)) < 0.02 * size,
      equalDiagonals: same(long(p), long(q)),
      perpendicular: Math.abs(dot(unit(p), unit(q))) < 0.018
    };
  }
  W.register({
    id: 'geometry.quadrilateral-family',
    title: 'What stays true?',
    tags: ['geometry', 'quadrilaterals', 'polygons', 'definitions', 'proof'],
    params: Object.assign({ kind: { default: 'parallelogram', options: Object.keys(ALWAYS), label: 'Shape' }, middle: { default: false, label: 'Name the crossing of the diagonals M' } }, ...[[-2.5, -1.25], [1, -1.25], [2.5, 1.25], [-1, 1.25]].map((p, i) => ({
      [`${QUAD[i]}x`]: { default: p[0], min: -3.8, max: 3.8, step: 0.25, label: `Corner ${QUAD[i].toUpperCase()}, x` }, [`${QUAD[i]}y`]: { default: p[1], min: -2.3, max: 2.3, step: 0.25, label: `Corner ${QUAD[i].toUpperCase()}, y` }
    }))),
    /* The list needs a fixed width in pixels for its longest line. It stands beside the shape where both fit, and below it otherwise. */
    view(w) {
      if (w < BESIDE) return { x: [-4.4, 4.4], y: [-7.5, 2.95] };
      const unit = (w - LIST) / 8.8;
      const half = Math.max(2.95, 130 / unit);
      return { x: [-4.4, -4.4 + w / unit], y: [-half, half] };
    },
    equal: true, maxHeight: 420,
    derive: s => propertiesOf(quadOf(s)),
    controls: [{ type: 'segmented', key: 'kind', label: 'Shape', hideLabel: true, options: Object.keys(ALWAYS).map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) })), animate: null }],
    describe: s => {
      const now = PROPERTIES.filter(p => s[p[0]]).map(p => p[1].toLowerCase());
      const lucky = PROPERTIES.filter(p => s[p[0]] && !ALWAYS[s.kind].includes(p[0])).map(p => p[1].toLowerCase());
      return `A ${s.kind} with draggable corners.${s.middle ? ' Its diagonals AC and BD cross at M.' : ''} True now: ${now.length ? now.join(', ') : s.onePair ? 'one pair of parallel sides' : 'none of the listed properties'}.${lucky.length ? ` True only for this position: ${lucky.join(', ')}.` : ''}`;
    },
    goals: {
      'equal-diagonals': { prompt: 'Drag the parallelogram until its diagonals are equal. Look at its angles.', check: s => s.kind === 'parallelogram' && s.equalDiagonals, solution: { kind: 'parallelogram', ...quadPatch([[-2.5, -1.25], [2.5, -1.25], [2.5, 1.25], [-2.5, 1.25]]) } },
      'crossed-square': { prompt: 'Drag the parallelogram until its diagonals are perpendicular. Look at its sides.', check: s => s.kind === 'parallelogram' && s.perpendicular, solution: { kind: 'parallelogram', ...quadPatch([[-3, 0], [0, -1.75], [3, 0], [0, 1.75]]) } },
      'rhombus-square': { prompt: 'Drag the rhombus until it has four right angles.', check: s => s.kind === 'rhombus' && s.rightAngles, solution: { kind: 'rhombus', ...quadPatch([[-2, -2], [2, -2], [2, 2], [-2, 2]]) } },
      'kite-rhombus': { prompt: 'Drag the kite until all four sides are equal.', check: s => s.kind === 'kite' && s.allEqual, solution: { kind: 'kite', ...quadPatch([[-2.5, 0], [0, -1.5], [2.5, 0], [0, 1.5]]) } }
    },
    build(fig) {
      /* Whatever sets the shape or its corners, the corners settle into the chosen family. */
      const settle = (s, animate) => {
        const fitted = fitKind(quadOf(s), s.kind);
        if (fitted.some((p, i) => dist(p, quadOf(s)[i]) > 0.004)) fig.set(quadPatch(fitted), { animate, source: 'learner' });
      };
      settle(fig.target, null);
      fig.on('change', s => settle(s, 'pop'));

      const at = i => s => [s[`${QUAD[i]}x`], s[`${QUAD[i]}y`]];
      fig.polygon(quadOf, { hue: 'cobalt', fill: 'soft', stroke: false, layer: 'fill', key: true });
      fig.segment(at(0), at(2), { hue: 'persimmon', width: 3 });
      fig.segment(at(1), at(3), { hue: 'persimmon', width: 3 });
      const center = s => meet(at(0)(s), sub(at(2)(s), at(0)(s)), at(1)(s), sub(at(3)(s), at(1)(s)));
      fig.angle(at(0), center, at(1), { hue: 'persimmon', fill: 'solid', stroke: 'ink', r: 20, width: 1.75, show: s => s.perpendicular });
      [0, 1, 2, 3].forEach(i => fig.angle(at((i + 3) % 4), at(i), at((i + 1) % 4), { hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2, r: 34, show: s => s.rightAngles }));
      fig.polygon(quadOf, { stroke: 'ink', width: 3 });
      /* The letter M stands in the wider of the two gaps between the diagonals. */
      const gap = s => { const u = heading(center(s), at(2)(s)); const d = mod(heading(center(s), at(3)(s)) - u, TAU); return d > Math.PI / 2 ? u + d / 2 : u + (d + Math.PI) / 2; };
      fig.point(center, { r: 5, hue: 'ink', show: s => s.middle });
      tag(fig, center, gap, 'M', { gap: 9, wide: 14, priority: 4, show: s => s.middle });
      /* Ticks for equal lengths, chevrons for parallel sides. */
      fig.custom(ctx => {
        const s = ctx.state;
        const points = quadOf(s).map(p => ctx.px(p));
        const len = points.map((p, i) => dist(p, points[(i + 1) % 4]));
        const size = Math.max(...len);
        const group = len.map(v => len.findIndex(w => Math.abs(w - v) < 0.02 * size));
        const names = [...new Set(group.filter((g, i) => group.indexOf(g) !== i || group.lastIndexOf(g) !== i))];
        const tick = (a, b, t, count) => {
          const u = unit(sub(b, a));
          const n = perp(u);
          return Array.from({ length: count }, (_, k) => {
            const m = add(mix(a, b, t), mul(u, (k - (count - 1) / 2) * 5.5));
            return `M${m[0] - n[0] * 7} ${m[1] - n[1] * 7}L${m[0] + n[0] * 7} ${m[1] + n[1] * 7}`;
          }).join('');
        };
        const chevron = (a, b, t, count) => {
          const u = unit(sub(b, a));
          const n = perp(u);
          return Array.from({ length: count }, (_, k) => {
            const m = add(mix(a, b, t), mul(u, (k - (count - 1) / 2) * 8));
            const wing = side => add(sub(m, mul(u, 4)), mul(n, 5.5 * side));
            return `M${wing(1).join(' ')}L${add(m, mul(u, 2)).join(' ')}L${wing(-1).join(' ')}`;
          }).join('');
        };
        let sides = '';
        points.forEach((p, i) => { const k = names.indexOf(group[i]); if (k >= 0) sides += tick(p, points[(i + 1) % 4], 0.34, k + 1); });
        [0, 1].forEach(i => {
          const [a, b, c, d] = [points[i], points[i + 1], points[(i + 3) % 4], points[i + 2]];
          if (Math.abs(cross(unit(sub(b, a)), unit(sub(d, c)))) < 0.018) sides += chevron(a, b, 0.66, i + 1) + chevron(c, d, 0.34, i + 1);
        });
        const half = ctx.px(center(s));
        let marks = '';
        if (s.bisect) points.forEach((p, i) => { marks += tick(p, half, 0.5, i % 2 && !s.equalDiagonals ? 2 : 1); });
        return [ctx.el('path', { d: sides, stroke: 'ink', width: 2.25 }), marks ? ctx.el('path', { d: marks, stroke: 'ink', width: 2 }) : null];
      });

      /* The list: always true for the family, true only here, or false. */
      const below = () => fig.width < BESIDE;
      const row = k => fig.world(below() ? [Math.max(24, fig.width / 2 - 150), fig.px([0, -3.1])[1] + 4 + k * 23.5] : [fig.width - LIST + 14, fig.height / 2 + (k - 3) * 33]);
      PROPERTIES.forEach(([key, text], k) => {
        const on = fig.follow(s => (s[key] ? 1 : 0), 'pop');
        fig.custom(ctx => {
          const c = ctx.px(row(k));
          const sure = ALWAYS[ctx.state.kind].includes(key);
          const g = on();
          const r = 9.5;
          return [
            g > 0.02 ? ctx.el('circle', { cx: c[0], cy: c[1], r: Math.max(0, r * g), hue: sure ? 'cobalt' : 'marigold', fill: sure ? 'solid' : 'soft', stroke: sure ? 'ink' : 'hue', width: sure ? 1.5 : 2.5 }) : null,
            g > 0.5 ? ctx.el('path', { d: `M${c[0] - 4.2} ${c[1] + 0.2}l3 3.2l5.4 -6.4`, hue: sure ? 'paper' : 'ink', stroke: 'hue', width: 2.5 }) : ctx.el('path', { d: `M${c[0] - 4.5} ${c[1]}h9`, stroke: 'grid', width: 3 })
          ];
        });
        fig.label(() => row(k), s => (s[key] && !ALWAYS[s.kind].includes(key) ? `${text}${below() ? ' (here)' : ', only here'}` : text), { text: true, size: 'sm', prefer: 'e', r: 17, pin: true, halo: false });
      });

      const inside = points => points.every(p => Math.abs(p[0]) <= 3.75 && Math.abs(p[1]) <= 2.3)
        && points.every((p, i) => { const w = corner(points[(i + 3) % 4], p, points[(i + 1) % 4]); return w > 16 * RAD && w < 170 * RAD; })
        && points.every((p, i) => cross(sub(points[(i + 1) % 4], p), sub(points[(i + 2) % 4], points[(i + 1) % 4])) > 0);
      /* Each letter stands on the far side of its corner, away from the middle of the shape. */
      const outward = (s, i) => { const all = quadOf(s); const d = sub(all[i], mul(all.reduce((sum, p) => add(sum, p), [0, 0]), 0.25)); return Math.atan2(d[1], d[0]); };
      QUAD.forEach((k, i) => fig.handle({
        at: at(i),
        to: (p, s) => { const now = quadOf(s); const free = reach(now[i], p, v => inside(moveVertex(now, s.kind, i, v))); return quadPatch(moveVertex(now, s.kind, i, free)); },
        snap: 0.25, step: 0.25, name: `Corner ${k.toUpperCase()}`, label: { tex: k.toUpperCase(), hue: 'ink', pin: true, prefer: s => outward(s, i) }, valueText: s => `${num(s[`${k}x`])}, ${num(s[`${k}y`])}`
      }));
    }
  });

  /* ---------- The altitude makes three similar triangles ---------- */
  W.register({
    id: 'geometry.altitude-similar',
    title: 'Three triangles in one',
    tags: ['geometry', 'similarity', 'triangles', 'geometric mean', 'pythagoras'],
    params: {
      p: { default: 3.2, min: 1, max: 9, step: 0.1, label: 'Left part of the base' },
      fold: { default: 0, min: 0, max: 1, label: 'Fold the parts together' },
      areas: { default: false, label: 'Show square and rectangle' }
    },
    view: { x: [-0.9, 10.9], y: [-1.25, 5.85] }, equal: true, maxHeight: 420,
    derive(s) {
      const q = 10 - s.p;
      const h = Math.sqrt(s.p * q);
      return { q, h, ratio: h / s.p, product: s.p * q };
    },
    controls: [
      { type: 'button', id: 'fold-button', label: 'Fold together or open', primary: true, set: s => ({ fold: s.fold > 0.5 ? 0 : 1, areas: false }), animate: SLOW },
      { type: 'toggle', key: 'areas', label: 'Compare areas', hue: 'persimmon' }
    ],
    readout: [
      { label: 'Same ratio', value: s => `$\\dfrac{h}{p} = \\dfrac{q}{h} = ${fixed(s.ratio, 2)}$` },
      { label: 'So', value: s => `$h^2 = p \\cdot q = ${fixed(s.product, 2)}$` }
    ],
    describe: s => `A right triangle on a base of 10. The altitude of length ${fixed(s.h, 2)} cuts the base into ${num(s.p)} and ${num(s.q)}. The two small triangles are similar to the large one, so the altitude squared equals ${fixed(s.product, 2)}, the product of the two parts.${s.fold > 0.98 ? ' The small triangles are folded into one corner of the large one, and their third sides are parallel.' : ''}${s.areas ? ' A square on the altitude and a rectangle from the two parts have equal area.' : ''}`,
    goals: {
      nested: { prompt: 'Fold the two small triangles into one corner of the large one.', goal: { state: 'fold', between: [0.98, 1] }, solution: { fold: 1, areas: false } },
      'height-four': { prompt: 'Move the top corner until the altitude is 4.', goal: { state: 'h', near: 4, tolerance: 0.03 }, solution: s => ({ p: s.p > 5 ? 8 : 2 }) },
      twins: { prompt: 'Make the two small triangles the same size.', goal: { state: 'p', near: 5, tolerance: 0.06 }, solution: { p: 5 } }
    },
    build(fig) {
      const show = fig.follow(s => (s.areas ? 1 : 0), 'glide');
      /* The drawing shrinks and rises to make room for the rectangle below the base. */
      const T = v => { const k = lerp(1, 0.62, show()); return [5 + (v[0] - 5) * k, v[1] * k + 2.35 * show()]; };
      const A = () => T([0, 0]);
      const B = () => T([10, 0]);
      const H = s => T([s.p, 0]);
      const C = s => T([s.p, s.h]);
      const flat = s => s.fold < 0.02;
      const alpha = s => Math.atan2(s.h, s.p);

      /* A small triangle in the frame of its equal corner: the fold turns it over the bisector of that corner. */
      const folded = (s, points, tip, axis) => {
        const t = phase(s.fold, 0, 1);
        const v = mix(tip, [0, 0], t);
        const a = lerp(axis, alpha(s) / 2, t);
        return points.map(p => { const q = spin(sub(p, tip), -axis); return T(add(v, spin([q[0], q[1] * Math.cos(Math.PI * t)], a))); });
      };
      const left = s => folded(s, [[0, 0], [s.p, 0], [s.p, s.h]], [0, 0], alpha(s) / 2);
      const right = s => folded(s, [[s.p, s.h], [s.p, 0], [10, 0]], [s.p, s.h], -Math.PI / 2 + alpha(s) / 2);
      const bigFirst = s => s.p < 5;

      fig.arc(() => T([5, 0]), () => 5 * lerp(1, 0.62, show()), 0, Math.PI, { stroke: 'muted', dash: '3 8', width: 2, layer: 'back' });
      fig.polygon(s => [A(), B(), C(s)], { hue: 'iris', fill: 'soft', stroke: 'ink', width: 2.5, layer: 'fill' });
      /* The larger small triangle goes below, so both stay visible when nested. */
      [0, 1].forEach(rank => fig.polygon(s => (bigFirst(s) === (rank === 0) ? right(s) : left(s)), {
        hue: s => (bigFirst(s) === (rank === 0) ? 'marigold' : 'cobalt'), fill: 'solid', stroke: 'ink', width: 2.5, key: true
      }));

      /* Geometric mean as areas. */
      const seen = s => show() > 0.4;
      const wide = s => s.q >= s.p;
      fig.polygon(s => { const d = wide(s) ? s.h : -s.h; return [[s.p, 0], [s.p + d, 0], [s.p + d, s.h], [s.p, s.h]].map(T); }, { hue: 'persimmon', fill: 0.88, stroke: 'ink', width: 2.25, show: seen, layer: 'main' });
      fig.polygon(s => { const low = -Math.min(s.p, s.q); return (wide(s) ? [[s.p, 0], [10, 0], [10, low], [s.p, low]] : [[0, 0], [s.p, 0], [s.p, low], [0, low]]).map(T); }, { hue: 'persimmon', fill: 0.88, stroke: 'ink', width: 2.25, show: seen, layer: 'main' });
      fig.label(s => T([s.p + (wide(s) ? 0.5 : -0.5) * s.h, s.h / 2]), 'h^2', { prefer: 'c', hue: 'paper', size: 'lg', pin: true, show: s => show() > 0.9 });
      fig.label(s => T([wide(s) ? s.p + s.q / 2 : s.p / 2, -Math.min(s.p, s.q) / 2]), 'p \\cdot q', { prefer: 'c', hue: 'paper', size: 'lg', pin: true, show: s => show() > 0.9 });

      const still = s => flat(s) && show() < 0.05;
      fig.angle(B, A, C, { hue: 'persimmon', fill: 'solid', stroke: 'ink', r: 30, show: s => show() < 0.05, layer: 'front' });
      fig.angle(H, C, B, { hue: 'persimmon', fill: 'solid', stroke: 'ink', r: 42, show: still, layer: 'front' });
      fig.angle(A, H, C, { stroke: 'ink', fill: 'none', r: 20, square: true, show: still, layer: 'front', width: 2 });
      fig.label(s => T([s.p, s.h * 0.42]), 'h', { prefer: 'w', r: 6, size: 'lg', hue: s => 'paper', halo: false, pin: true, show: s => still(s) && s.p > 1.8 });
      fig.measure(H, A, s => `p = ${num(s.p)}`, { offset: 15, show: s => s.fold < 0.02 && show() < 0.05 });
      fig.measure(B, H, s => `q = ${num(s.q)}`, { offset: 15, show: s => s.fold < 0.02 && show() < 0.05 });
      const compared = s => show() > 0.95;
      const low = s => -Math.min(s.p, s.q);
      fig.measure(H, A, 'p', { offset: 11, show: s => compared(s) && wide(s) });
      fig.measure(B, H, 'q', { offset: 11, show: s => compared(s) && !wide(s) });
      fig.measure(s => T([10, 0]), s => T([10, low(s)]), 'p', { offset: 11, show: s => compared(s) && wide(s) });
      fig.measure(s => T([0, low(s)]), s => T([0, 0]), 'q', { offset: 11, show: s => compared(s) && !wide(s) });
      fig.measure(s => T([10, low(s)]), s => T([s.p, low(s)]), 'q', { offset: 11, show: s => compared(s) && wide(s) });
      fig.measure(s => T([s.p, low(s)]), s => T([0, low(s)]), 'p', { offset: 11, show: s => compared(s) && !wide(s) });
      fig.handle({
        at: C, to: p => { const k = lerp(1, 0.62, show()); const v = [(p[0] - 5) / k, Math.max(0, (p[1] - 2.35 * show()) / k)]; return { p: 5 + 5 * v[0] / (long(v) || 1) }; },
        key: 'p', snap: 0.1, step: 0.1, hue: 'persimmon', name: 'Right-angled corner', valueText: s => `parts ${num(s.p)} and ${num(s.q)}, altitude ${fixed(s.h, 2)}`
      });
    }
  });

  /* ---------- Dilation: a center and a factor ---------- */
  const HOUSE = [[-1.7, -2], [-0.5, -2], [-0.5, -0.95], [-1.1, -0.35], [-1.7, -0.95]];
  const DOOR = [[-1.3, -2], [-0.9, -2], [-0.9, -1.35], [-1.3, -1.35]];
  const TARGET = { center: [3.5, 3], k: 0.5 };
  const dilate = (p, o, k) => add(o, mul(sub(p, o), k));
  W.register({
    id: 'geometry.dilation',
    title: 'Scale from a center',
    tags: ['geometry', 'similarity', 'transformations', 'ratio'],
    params: {
      ox: { default: -3.25, min: -4.25, max: 4.25, step: 0.25, label: 'Center x' },
      oy: { default: -2.5, min: -3.5, max: 3.5, step: 0.25, label: 'Center y' },
      k: { default: 1.5, min: -1.5, max: 2.5, step: 0.05, label: 'Scale factor' },
      target: { default: false, label: 'Show a target' }
    },
    view: w => (w < 480 ? { x: [-4.6, 4.6], y: [-4, 4] } : { x: [-6.4, 6.4], y: [-3.9, 3.9] }), equal: true, maxHeight: 440,
    derive(s) {
      return { side: 1.2 * Math.abs(s.k), areaFactor: s.k * s.k, matched: Math.abs(s.k - TARGET.k) < 0.03 && Math.hypot(s.ox - TARGET.center[0], s.oy - TARGET.center[1]) < 0.13 };
    },
    controls: [
      { type: 'slider', key: 'k', label: 'Factor $k$' },
      { type: 'toggle', key: 'target', label: 'Show a target', hue: 'persimmon' }
    ],
    readout: [
      { label: 'Lengths', value: s => `× ${num(Math.abs(s.k))}` },
      { label: 'Area', value: s => `× ${num(s.areaFactor)}` },
      { label: 'Roof angle', value: () => '90° → 90°' }
    ],
    describe: s => `A small house and its image scaled from the center O at ${num(s.ox)}, ${num(s.oy)} with factor ${num(s.k)}. Every length is multiplied by ${num(Math.abs(s.k))} and every angle stays the same.${s.k < 0 ? ' The factor is negative, so the image lies on the other side of the center and is turned by half a turn.' : ''}${s.target ? s.matched ? ' The image covers the target.' : ' The image does not cover the target yet.' : ''}`,
    goals: {
      double: { prompt: 'Make every length twice as long.', goal: { state: 'k', near: 2, tolerance: 0.026 }, solution: { k: 2 } },
      'half-turn': { prompt: 'Find the factor that turns the house by half a turn and keeps its size.', goal: { state: 'k', near: -1, tolerance: 0.026 }, solution: { k: -1 } },
      target: { prompt: 'Find the center and the factor that move the house onto the target.', check: s => s.target && s.matched, solution: { target: true, ox: TARGET.center[0], oy: TARGET.center[1], k: TARGET.k } }
    },
    build(fig) {
      const O = s => [s.ox, s.oy];
      const image = (s, points) => points.map(p => dilate(p, O(s), s.k));
      fig.grid({ step: 1, dots: true });
      fig.polygon(HOUSE.map(p => dilate(p, TARGET.center, TARGET.k)), { hue: 'persimmon', fill: 'soft', stroke: 'ink', dash: '5 5', width: 2, show: s => s.target, layer: 'fill' });
      /* Rays through matching corners all pass through the center. */
      HOUSE.forEach(p => fig.segment(s => (s.k < 0 ? dilate(p, O(s), s.k) : O(s)), s => dilate(p, O(s), Math.max(1, s.k)), { stroke: 'muted', width: 1.75, dash: '2 6', layer: 'back' }));
      /* The smaller house stays in front, so neither hides the other. */
      const parts = [HOUSE, DOOR];
      const drawImage = front => parts.forEach((shape, i) => fig.polygon(s => image(s, shape), {
        hue: 'marigold', fill: i ? 'paper' : 'solid', stroke: 'ink', width: 2.5, key: !i, show: s => (Math.abs(s.k) < 1) === front && Math.abs(s.k) > 0.02 && Math.abs(s.k - 1) > 0.01
      }));
      drawImage(false);
      parts.forEach((shape, i) => fig.polygon(shape, { hue: 'cobalt', fill: i ? 'paper' : 'solid', stroke: 'ink', width: 2.5 }));
      drawImage(true);
      HOUSE.slice(0, 1).concat([HOUSE[3]]).forEach(p => fig.segment(O, s => dilate(p, O(s), s.k), { hue: 'marigold', width: 2.5, layer: 'fill' }));
      fig.handle({
        at: s => dilate(HOUSE[3], O(s), s.k), to: (p, s) => { const u = sub(HOUSE[3], O(s)); return { k: dot(sub(p, O(s)), u) / Math.max(0.05, dot(u, u)) }; }, key: 'k', step: 0.05,
        snap: k => (Math.abs(k * 2 - Math.round(k * 2)) < 0.12 ? Math.round(k * 2) / 2 : Math.round(k * 20) / 20),
        hue: 'persimmon', name: 'Roof of the image', valueText: s => `factor ${num(s.k)}`
      });
      fig.handle({ at: O, to: p => ({ ox: p[0], oy: p[1] }), snap: 0.25, step: 0.25, hue: 'ink', name: 'Center O', label: { tex: 'O', prefer: 'sw', hue: 'ink' }, valueText: s => `${num(s.ox)}, ${num(s.oy)}` });
    }
  });

  /* ---------- Symmetries of a regular polygon ---------- */
  const symmetryAt = s => { const step = 360 / s.n; const r = mod(Math.round(s.turn / step), s.n); return { step, r, rest: turnGap(s.turn, r * step) < 0.6 && s.w > 0.99 }; };
  const elementName = (r, flipped) => (r === 0 ? (flipped ? 's' : 'e') : `r${r > 1 ? `^${r}` : ''}${flipped ? 's' : ''}`);
  W.register({
    id: 'geometry.symmetry',
    title: 'Back into its own frame',
    tags: ['geometry', 'symmetry', 'groups', 'transformations'],
    params: {
      n: { default: 4, min: 3, max: 8, step: 1, discrete: true, label: 'Sides' },
      motif: { default: 'star', options: ['star', 'pinwheel'], label: 'Pattern' },
      turn: { default: 0, label: 'Turn in degrees' },
      side: { default: 1, min: -1, max: 1, discrete: true, label: 'Face up or face down' },
      w: { default: 1, min: -1, max: 1, label: 'Width during a flip' },
      seen: { default: 1, min: 0, max: 65535, discrete: true, label: 'Positions found' }
    },
    view: w => (w < 480 ? { x: [-3.85, 3.85], y: [-5.1, 2.75] } : { x: [-6.3, 7.1], y: [-2.9, 2.9] }), equal: true, maxHeight: 440,
    derive(s) {
      const { r, rest } = symmetryAt(s);
      const flipped = s.side < 0;
      const fits = rest && !(s.motif === 'pinwheel' && flipped);
      let count = 0;
      for (let i = 0; i < 2 * s.n; i++) if (s.seen & (1 << i)) count += 1;
      return { r, rest, flipped, fits, element: r + (flipped ? s.n : 0), order: s.motif === 'pinwheel' ? s.n : 2 * s.n, count };
    },
    controls: [
      { type: 'button', id: 'turn-step', label: 'Turn one step', primary: true, set: s => ({ turn: (Math.round(s.turn / (360 / s.n)) + 1) * 360 / s.n }) },
      { type: 'button', id: 'flip-button', label: 'Flip', hue: 'persimmon', primary: true, action: (handle, s) => { handle.fig.set({ turn: -s.turn, side: -s.side, w: -1 }); handle.fig.set({ w: 1 }, { animate: { stiffness: 60, damping: 14 }, source: 'learner' }); } },
      { type: 'stepper', key: 'n', label: 'Sides' },
      { type: 'segmented', key: 'motif', label: 'Pattern', hideLabel: true, options: [{ value: 'star', label: 'Star' }, { value: 'pinwheel', label: 'Pinwheel' }], animate: null }
    ],
    readout: [
      { label: 'Position', value: s => `$${elementName(s.r, s.flipped)}$` },
      { label: 'Fits the frame', value: s => (s.fits ? 'yes' : 'no') },
      { label: 'Found', value: s => `${s.count} of ${s.order}` }
    ],
    describe: s => `A ${s.motif} tile with ${s.n} equal sides in a fixed frame. It has been turned by ${s.r} steps of ${num(360 / s.n)} degrees and is ${s.flipped ? 'flipped over' : 'face up'}. ${s.fits ? 'It fits the frame and looks unchanged.' : 'It does not match the pattern in the frame.'} ${s.count} of ${s.order} symmetries found.`,
    goals: {
      all: { prompt: 'Find every way to put the tile back so that it looks the same.', check: s => s.count >= s.order, solution: s => ({ seen: (1 << (s.motif === 'pinwheel' ? s.n : 2 * s.n)) - 1 }) },
      'turn-flip': { prompt: 'Turn one step, then flip. Compare with flipping first.', check: s => s.rest && s.flipped && s.r === s.n - 1, solution: s => ({ turn: nearest(-360 / s.n, s.turn), side: -1 }) },
      mismatch: { prompt: 'Choose a pattern and a move that does not fit the frame.', check: s => s.rest && !s.fits, solution: { motif: 'pinwheel', side: -1 } }
    },
    build(fig) {
      const R = 2.05;
      const middle = () => (fig.narrow ? [0, 0.05] : [-3.15, 0]);
      const around = (n, i, r = R) => polar([0, 0], r, Math.PI / 2 + TAU * i / n);
      const pose = (s, p) => { const q = spin([p[0] * s.side, p[1]], s.turn * RAD); return add(middle(), [q[0] * s.w, q[1]]); };
      const outline = (n, r = R) => Array.from({ length: n }, (_, i) => around(n, i, r));
      /* One blade per corner. The star has mirror symmetry; the pinwheel does not. */
      const blade = (s, i, r = R) => {
        const inner = r * Math.cos(Math.PI / s.n);
        return s.motif === 'star' ? [[0, 0], around(s.n, i - 0.5, inner * 0.52), around(s.n, i, r * 0.84), around(s.n, i + 0.5, inner * 0.52)]
          : [[0, 0], around(s.n, i, r * 0.86), around(s.n, i + 0.5, inner * 0.86)];
      };

      let last = fig.target.n;
      fig.on('change', s => {
        if (s.n !== last) { last = s.n; fig.set({ turn: 0, side: 1, w: 1, seen: 1 }, { source: 'learner' }); return; }
        if (s.motif === 'pinwheel' && s.seen >> s.n) { fig.set({ seen: s.seen & ((1 << s.n) - 1) }, { source: 'learner' }); return; }
        if (s.fits && !(s.seen & (1 << s.element))) fig.set({ seen: s.seen | (1 << s.element) }, { source: 'learner' });
      });

      /* The fixed frame with the pattern printed on its floor. */
      const rim = s => outline(s.n, R + 0.2 / Math.cos(Math.PI / s.n)).map(p => add(p, middle()));
      fig.polygon(rim, { hue: 'cobalt', fill: 'soft', stroke: 'ink', width: 3, layer: 'back' });
      for (let i = 0; i < 8; i++) fig.polygon(s => blade(s, i).map(p => add(p, middle())), { stroke: 'ink', width: 1.5, dash: '3 5', opacity: 0.55, show: s => i < s.n, layer: 'back' });
      /* The tile: its front is cobalt, its back persimmon. */
      const face = s => (s.side * s.w > 0 ? 'cobalt' : 'persimmon');
      fig.polygon(s => outline(s.n).map(p => pose(s, p)), { hue: face, fill: 'paper', stroke: 'ink', width: 2.5 });
      for (let i = 0; i < 8; i++) fig.polygon(s => blade(s, i).map(p => pose(s, p)), { hue: face, fill: 'solid', stroke: 'ink', width: 2, show: s => i < s.n, key: true });
      /* Numbered corners show where each corner went; the text stays upright. */
      fig.custom(ctx => Array.from({ length: ctx.state.n - 1 }, (_, k) => {
        const c = ctx.px(pose(ctx.state, around(ctx.state.n, k + 1)));
        return ctx.el('g', {}, [
          ctx.el('circle', { cx: c[0], cy: c[1], r: 11.5, fill: 'paper', stroke: 'ink', width: 2 }),
          ctx.el('text', { x: c[0], y: c[1] + 4.5, 'text-anchor': 'middle', class: 'mf-num mf-num-sm', text: String(k + 2) })
        ]);
      }), { layer: 'front' });

      /* Every position found so far. */
      const slot = (s, e) => {
        const [i, row] = [e % s.n, e < s.n ? 0 : 1];
        const step = Math.min(fig.narrow ? 1.6 : 1.55, (fig.narrow ? 7.5 : 6.9) / s.n);
        return [(fig.narrow ? 0 : 3.45) + (i - (s.n - 1) / 2) * step, (fig.narrow ? -3.05 : 0.95) - row * (fig.narrow ? 1.32 : 1.9)];
      };
      fig.custom(ctx => {
        const s = ctx.state;
        const out = [];
        const r = ctx.narrow ? 0.4 : Math.min(0.55, 3 / s.n);
        for (let e = 0; e < s.order; e++) {
          const flipped = e >= s.n;
          const c = slot(s, e);
          const place = p => { const q = spin([flipped ? -p[0] : p[0], p[1]], (e % s.n) * 360 / s.n * RAD); return ctx.px(add(c, q)).map(v => v.toFixed(2)).join(' '); };
          const found = !!(s.seen & (1 << e));
          const now = s.rest && s.element === e;
          out.push(ctx.el('path', { d: `M${outline(s.n, r).map(place).join('L')}Z`, hue: flipped ? 'persimmon' : 'cobalt', fill: found ? 'soft' : 'none', stroke: found ? 'ink' : 'grid', width: now ? 3.5 : 2, dash: found ? null : '3 4' }));
          if (found) {
            out.push(ctx.el('path', { d: `M${[[0, 0], around(s.n, 0, r), around(s.n, 1, r)].map(place).join('L')}Z`, hue: flipped ? 'persimmon' : 'cobalt', fill: 'solid', stroke: 'ink', width: 1.5 }));
          }
        }
        return out;
      });
      for (let e = 0; e < 16; e++) {
        fig.label(s => add(slot(s, e), [0, fig.narrow ? -0.4 : -Math.min(0.55, 3 / s.n)]), s => elementName(e % s.n, e >= s.n), { prefer: 's', r: 2, size: 'sm', pin: true, halo: false, show: s => e < s.order && !!(s.seen & (1 << e)), optional: true });
      }
      fig.handle({
        at: s => pose(s, around(s.n, 0)),
        to: (p, s) => ({ turn: nearest(heading(middle(), p) / RAD - 90, s.turn) }),
        release: s => ({ turn: Math.round(s.turn / (360 / s.n)) * 360 / s.n }),
        step: 0.3, hue: 'marigold', name: 'Corner 1', valueText: s => `turned ${fixed(mod(s.turn, 360))} degrees`
      });
    }
  });

  /* ---------- Four centers of a triangle ---------- */
  const CENTERS = {
    centroid: { name: 'centroid', label: 'Centroid' }, circumcenter: { name: 'circumcenter', label: 'Circumcenter' },
    incenter: { name: 'incenter', label: 'Incenter' }, orthocenter: { name: 'orthocenter', label: 'Orthocenter' }, euler: { name: 'Euler line', label: 'Euler line' }
  };
  function centersOf(t) {
    const [A, B, C] = t;
    const [a, b, c] = [dist(B, C), dist(C, A), dist(A, B)];
    const G = mul(add(add(A, B), C), 1 / 3);
    const side = sub(B, A);
    const O = meet(mix(A, B, 0.5), perp(side), mix(A, C, 0.5), perp(sub(C, A)));
    const I = mul(add(add(mul(A, a), mul(B, b)), mul(C, c)), 1 / (a + b + c));
    const H = sub(mul(G, 3), mul(O, 2));
    return { G, O, I, H, R: dist(O, A), r: 2 * Math.abs(area(t)) / (a + b + c) };
  }
  W.register({
    id: 'geometry.triangle-centers',
    title: 'Where three lines meet',
    tags: ['geometry', 'triangles', 'circles', 'constructions', 'proof'],
    params: Object.assign(triangleParams([[-3.3, -1.6], [3.2, -1.6], [-2.2, 2.4]], [-4.1, 4.1], [-3.2, 3.4]), {
      center: { default: 'centroid', options: Object.keys(CENTERS), label: 'Center' }
    }),
    view: w => (w < 480 ? { x: [-4.5, 4.5], y: [-4.1, 4.1] } : { x: [-6, 6], y: [-4, 4] }), equal: true, maxHeight: 460,
    derive(s) {
      const t = triangleOf(s);
      const q = centersOf(t);
      const angles = anglesOf(t).map(v => v / RAD);
      const spread = Math.max(dist(q.G, q.O), dist(q.G, q.I), dist(q.G, q.H));
      const largest = Math.max(...angles);
      return Object.assign(q, { largest, spread, og: dist(q.O, q.G), gh: dist(q.G, q.H), place: Math.abs(largest - 90) < 0.75 ? 'on the edge' : largest > 90 ? 'outside' : 'inside' });
    },
    controls: [{ type: 'segmented', key: 'center', label: 'Center', hideLabel: true, options: Object.keys(CENTERS).map(value => ({ value, label: CENTERS[value].label })), animate: null }],
    readout: [
      { label: 'Each median', value: () => '2 : 1', show: s => s.center === 'centroid' },
      { label: 'To every corner', value: s => fixed(s.R, 2), show: s => s.center === 'circumcenter' },
      { label: 'To every side', value: s => fixed(s.r, 2), show: s => s.center === 'incenter' },
      { label: 'The center is', value: s => s.place, show: s => s.center === 'circumcenter' || s.center === 'orthocenter' },
      { label: '$OG$', value: s => fixed(s.og, 2), show: s => s.center === 'euler' },
      { label: '$GH$', value: s => fixed(s.gh, 2), show: s => s.center === 'euler' }
    ],
    describe: s => `A triangle whose largest angle is ${fixed(s.largest)} degrees. ${{
      centroid: 'The three medians meet at the centroid, two thirds of the way from each corner to the middle of the opposite side.',
      circumcenter: `The perpendicular bisectors of the sides meet at the circumcenter, ${s.place} of the triangle and ${fixed(s.R, 2)} from every corner.`,
      incenter: `The angle bisectors meet at the incenter, ${fixed(s.r, 2)} from every side.`,
      orthocenter: `The altitudes meet at the orthocenter, ${s.place} of the triangle.`,
      euler: `The circumcenter O, the centroid G, and the orthocenter H lie on one line. O to G is ${fixed(s.og, 2)} and G to H is ${fixed(s.gh, 2)}, twice as long.`
    }[s.center]}`,
    goals: {
      'on-edge': { prompt: 'Drag a corner until the circumcenter lies on a side.', check: s => s.center === 'circumcenter' && Math.abs(s.largest - 90) < 0.75, solution: { center: 'circumcenter', ax: -3.3, ay: -1.6, bx: 3.2, by: -1.6, cx: -3.3, cy: 2.4 } },
      outside: { prompt: 'Push the orthocenter outside the triangle.', check: s => s.center === 'orthocenter' && s.largest > 91, solution: { center: 'orthocenter', ax: -3.3, ay: -1.6, bx: 3.2, by: -1.6, cx: -4, cy: 1 } },
      together: { prompt: 'Find a triangle where all four centers fall on one point.', goal: { state: 'spread', between: [0, 0.16] }, solution: { ax: -2.8, ay: -1.6, bx: 2.8, by: -1.6, cx: 0, cy: 3.2 } }
    },
    build(fig) {
      const is = (...names) => s => names.includes(s.center);
      const v = i => s => triangleOf(s)[mod(i, 3)];
      const mid = i => s => mix(v(i + 1)(s), v(i + 2)(s), 0.5);
      const foot = (from, i) => s => { const [p, q] = [v(i + 1)(s), v(i + 2)(s)]; const u = sub(q, p); return add(p, mul(u, dot(sub(from(s), p), u) / dot(u, u))); };
      const [G, O, I, H] = ['G', 'O', 'I', 'H'].map(k => s => s[k]);

      fig.circle(O, s => s.R, { hue: 'marigold', fill: 'soft', stroke: 'hue', width: 3, show: is('circumcenter'), layer: 'back' });
      fig.polygon(triangleOf, { hue: 'cobalt', fill: 'soft', stroke: false, layer: 'back' });
      fig.circle(I, s => s.r, { hue: 'marigold', fill: 'soft', stroke: 'hue', width: 3, show: is('incenter'), layer: 'fill' });

      [0, 1, 2].forEach(i => {
        /* Centroid: each median, with equal halves marked on the side. */
        fig.segment(v(i), G, { hue: 'cobalt', width: 4, show: is('centroid'), layer: 'fill' });
        fig.segment(G, mid(i), { hue: 'marigold', width: 4, show: is('centroid'), layer: 'fill' });
        fig.point(mid(i), { r: 5, fill: 'paper', stroke: 'ink', width: 2, show: is('centroid', 'circumcenter') });
        fig.custom(ctx => [i + 1, i + 2].map(j => {
          const [a, b] = [ctx.px(v(j)(ctx.state)), ctx.px(mid(i)(ctx.state))];
          const u = unit(sub(b, a));
          const m = mix(a, b, 0.5);
          return ctx.el('path', { d: Array.from({ length: i + 1 }, (_, k) => { const c = add(m, mul(u, (k - i / 2) * 5.5)); return `M${c[0] - u[1] * 7} ${c[1] + u[0] * 7}L${c[0] + u[1] * 7} ${c[1] - u[0] * 7}`; }).join(''), stroke: 'ink', width: 2 });
        }), { show: is('centroid', 'circumcenter') });
        /* Circumcenter: perpendicular bisectors and three equal radii. */
        fig.line(mid(i), s => add(mid(i)(s), perp(sub(v(i + 1)(s), v(i + 2)(s)))), { stroke: 'muted', dash: '6 6', width: 2, show: is('circumcenter'), layer: 'fill' });
        fig.segment(O, v(i), { hue: 'marigold', width: 3.5, show: is('circumcenter'), layer: 'fill' });
        fig.angle(v(i + 1), mid(i), s => add(mid(i)(s), perp(sub(v(i + 1)(s), mid(i)(s)))), { stroke: 'ink', fill: 'none', width: 1.75, r: 17, show: is('circumcenter'), layer: 'fill' });
        /* Incenter: bisectors, equal half angles, and three equal distances. */
        fig.angle(v(i + 1), v(i), I, { hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 1.75, r: 34, square: false, show: is('incenter'), layer: 'fill' });
        fig.angle(I, v(i), v(i + 2), { hue: 'cobalt', fill: 0.5, stroke: 'ink', width: 1.75, r: 34, square: false, show: is('incenter'), layer: 'fill' });
        fig.segment(v(i), I, { stroke: 'ink', dash: '6 6', width: 2, show: is('incenter'), layer: 'fill' });
        fig.segment(I, foot(I, i), { hue: 'persimmon', width: 3.5, show: is('incenter') });
        /* Orthocenter: altitudes, continued to H and to the extended sides. */
        fig.line(v(i + 1), v(i + 2), { stroke: 'grid', width: 2, dash: '5 6', show: s => s.center === 'orthocenter' && s.largest > 90, layer: 'back' });
        fig.segment(v(i), H, { stroke: 'muted', dash: '6 6', width: 2, show: is('orthocenter'), layer: 'fill' });
        fig.segment(v(i), foot(v(i), i), { hue: 'iris', width: 3.5, show: is('orthocenter'), layer: 'fill' });
        fig.angle(v(i), foot(v(i), i), s => { const f = foot(v(i), i)(s); const p = v(i + 1)(s); return dist(f, p) > 0.4 ? p : v(i + 2)(s); }, { stroke: 'ink', fill: 'none', width: 1.75, r: 17, show: is('orthocenter'), layer: 'fill' });
      });
      fig.polygon(triangleOf, { stroke: 'ink', width: 3 });

      /* The Euler line. */
      const euler = s => s.center === 'euler' && s.spread > 0.12;
      fig.line(O, H, { stroke: 'muted', width: 2, dash: '6 6', show: euler });
      fig.segment(O, G, { hue: 'marigold', width: 6, show: euler });
      fig.segment(G, H, { hue: 'iris', width: 6, show: euler });
      [[G, 'G', 'cobalt', 'centroid'], [O, 'O', 'marigold', 'circumcenter'], [I, 'I', 'persimmon', 'incenter'], [H, 'H', 'iris', 'orthocenter']].forEach(([at, name, hue, key]) => {
        fig.point(at, { r: 8, hue, stroke: 'ink', width: 2.25, show: s => s.center === key || s.center === 'euler', key: true, label: { tex: name, hue: 'ink', priority: 4, optional: true, size: 'lg' } });
      });
      triangleKnobs(fig, { box: [-4.1, 4.1, -3.2, 3.4], least: 18, hue: 'cobalt', names: false });
    }
  });


  /* ---------- Sector: one fraction for the angle, the arc, and the area ---------- */
  const SHARES = [
    { name: 'Angle', hue: 'marigold', part: s => (s.unit === 'deg' ? `$${degrees(s.theta)}$` : `$${fixed(s.rad, 2)}$`), whole: s => (s.unit === 'deg' ? '$360^\\circ$' : '$2\\pi$') },
    { name: 'Arc', hue: 'persimmon', part: s => `$${fixed(s.arc, 2)}$`, whole: s => `$${fixed(TAU * s.r, 2)}$` },
    { name: 'Area', hue: 'teal', part: s => `$${fixed(s.sector, 2)}$`, whole: s => `$${fixed(Math.PI * s.r * s.r, 2)}$` }
  ];
  W.register({
    id: 'geometry.sector',
    title: 'A sector is a fraction of its circle',
    tags: ['geometry', 'circles', 'arc length', 'sector area', 'radians'],
    params: {
      theta: { default: 130, min: 0, max: 360, step: 1, label: 'Angle in degrees' },
      r: { default: 3, min: 1, max: 4, step: 0.1, label: 'Radius' },
      unit: { default: 'deg', options: ['deg', 'rad'], label: 'Unit of the angle' }
    },
    view: w => (w < 480 ? { x: [-5.6, 5.6], y: [-9.7, 4.4] } : { x: [-4.7, 13.4], y: [-4.5, 4.5] }), equal: true, maxHeight: 440,
    derive(s) {
      const rad = s.theta * RAD;
      return { rad, fraction: s.theta / 360, arc: s.r * rad, sector: s.r * s.r * rad / 2 };
    },
    controls: [
      { type: 'segmented', key: 'unit', label: 'Unit', hideLabel: true, options: [{ value: 'deg', label: 'Degrees' }, { value: 'rad', label: 'Radians' }], animate: null },
      { type: 'slider', key: 'r', label: 'Radius $r$' }
    ],
    readout: [
      { label: 'Fraction', value: s => (s.unit === 'deg' ? `$\\tfrac{${fixed(s.theta)}}{360} = ${fixed(s.fraction, 3)}$` : `$\\tfrac{\\theta}{2\\pi} = ${fixed(s.fraction, 3)}$`) },
      { label: 'Arc', value: s => (s.unit === 'deg' ? `$\\tfrac{${fixed(s.theta)}}{360} \\cdot 2\\pi r = ${fixed(s.arc, 2)}$` : `$r\\theta = ${fixed(s.arc, 2)}$`), hue: 'persimmon' },
      { label: 'Area', value: s => (s.unit === 'deg' ? `$\\tfrac{${fixed(s.theta)}}{360} \\cdot \\pi r^2 = ${fixed(s.sector, 2)}$` : `$\\tfrac{1}{2} r^2 \\theta = ${fixed(s.sector, 2)}$`), hue: 'teal' }
    ],
    describe: s => `A circle of radius ${num(s.r)} with a sector of ${fixed(s.theta)} degrees, which is ${fixed(s.rad, 2)} radians. The sector is ${fixed(100 * s.fraction, 1)} percent of the full turn. Its arc has length ${fixed(s.arc, 2)} out of ${fixed(TAU * s.r, 2)}, and its area is ${fixed(s.sector, 2)} out of ${fixed(Math.PI * s.r * s.r, 2)}. Three bars show the same fraction.`,
    goals: {
      quarter: { prompt: 'Cut a sector that holds a quarter of the disk.', goal: { state: 'theta', near: 90, tolerance: 0.5 }, solution: { theta: 90 } },
      'one-radian': { prompt: 'Make the arc exactly as long as the radius.', goal: { state: 'rad', near: 1, tolerance: 0.012 }, solution: { theta: 57 } },
      'equal-numbers': {
        prompt: 'Find the radius for which the arc length and the sector area show the same number.', check: s => s.theta > 10 && Math.abs(s.arc - s.sector) < 0.01,
        solution: s => (s.theta > 10 ? { r: 2 } : { r: 2, theta: 60 })
      }
    },
    build(fig) {
      const O = [0, 0];
      const rim = s => polar(O, s.r, s.theta * RAD);
      const matched = s => Math.abs(s.rad - 1) < 0.012;
      fig.circle(O, s => s.r, { fill: 'paper', stroke: 'muted', width: 2.5, dash: '6 6' });
      fig.arc(O, s => s.r, 0, s => s.theta * RAD, { hue: 'teal', close: 'sector', fill: 'soft', stroke: 'ink', width: 2.5, show: s => s.theta > 0.4 });
      fig.arc(O, s => s.r, 0, s => s.theta * RAD, { hue: 'persimmon', width: 7, key: true });
      fig.segment(O, s => [s.r, 0], { hue: s => (matched(s) ? 'persimmon' : 'ink'), width: s => (matched(s) ? 7 : 3), label: { tex: s => `r = ${num(s.r)}`, prefer: 's', priority: 3 } });
      fig.angle([1, 0], O, s => polar(O, 1, Math.max(s.theta, 0.1) * RAD), {
        hue: 'marigold', r: 26, reflex: true, square: true, show: s => s.theta > 8 && s.theta < 359,
        label: { tex: s => (s.unit === 'deg' ? degrees(s.theta) : fixed(s.rad, 2)), hue: 'ink', priority: 3 }
      });
      /* The three bars have one length, so equal fractions end on one vertical line. */
      const place = i => (fig.narrow ? [-4.9, 4.9, -5.35 - 1.75 * i] : [5.4, 12.8, 2.1 - 2.6 * i]);
      const tall = () => fig.len(15);
      SHARES.forEach((bar, i) => {
        const box = share => { const [x0, x1, y] = place(i); const x = lerp(x0, x1, share); return [[x0, y - tall()], [x, y - tall()], [x, y], [x0, y]]; };
        fig.polygon(() => box(1), { hue: 'muted', fill: 0.1, stroke: 'ink', width: 2 });
        fig.polygon(s => box(s.fraction), { hue: bar.hue, fill: 'solid', stroke: 'ink', width: 2, show: s => s.fraction > 0.002 });
        [0.25, 0.5, 0.75].forEach(q => fig.segment(() => { const [x0, x1, y] = place(i); return [lerp(x0, x1, q), y - tall()]; }, () => { const [x0, x1, y] = place(i); return [lerp(x0, x1, q), y - tall() - fig.len(5)]; }, { stroke: 'ink', width: 1.75 }));
        fig.label(() => [place(i)[0], place(i)[2]], bar.name, { text: true, size: 'sm', prefer: 'ne', r: 6, pin: true, priority: 4 });
        fig.label(() => [place(i)[1], place(i)[2]], s => `${bar.part(s)} of ${bar.whole(s)}`, { text: true, size: 'sm', prefer: 'nw', r: 6, pin: true, priority: 4 });
      });
      fig.handle({
        at: rim,
        to(p, s) { const a = mod(Math.atan2(p[1], p[0]) / RAD, 360); return { theta: Math.abs(a - s.theta) > 180 ? (s.theta > 180 ? 360 : 0) : a }; },
        key: 'theta', snap: 1, step: 1, hue: 'persimmon', name: 'End of the arc',
        valueText: s => `${fixed(s.theta)} degrees, arc ${fixed(s.arc, 2)}, area ${fixed(s.sector, 2)}`
      });
    }
  });

  /* ---------- Midpoint and dividing ratio ---------- */
  /* The fraction t in lowest terms when a small one fits, for example 1/4. */
  function lowest(t) {
    for (let q = 1; q <= 24; q++) if (Math.abs(t * q - Math.round(t * q)) < 1e-4) return [Math.round(t * q), q];
    return null;
  }
  const fractionTex = t => { const f = lowest(t); return !f ? num(t) : f[1] === 1 ? String(f[0]) : `\\tfrac{${f[0]}}{${f[1]}}`; };
  const fractionText = t => { const f = lowest(t); return !f ? num(t) : f[1] === 1 ? String(f[0]) : `${f[0]}/${f[1]}`; };
  const partsOf = t => { const f = lowest(t); return f ? [String(f[0]), String(f[1] - f[0])] : [fixed(t, 2), fixed(1 - t, 2)]; };
  const plusNumber = v => (v < 0 ? `(${num(v)})` : num(v));
  W.register({
    id: 'geometry.midpoint',
    title: 'Midpoint, ratio, and distance',
    tags: ['geometry', 'coordinates', 'midpoint', 'distance', 'ratio', 'pythagoras'],
    params: {
      ax: { default: -3, min: -5, max: 5, step: 0.5, label: 'Point A, x' },
      ay: { default: -1, min: -4, max: 4, step: 0.5, label: 'Point A, y' },
      bx: { default: 3, min: -5, max: 5, step: 0.5, label: 'Point B, x' },
      by: { default: 2, min: -4, max: 4, step: 0.5, label: 'Point B, y' },
      t: { default: 0.25, min: 0, max: 1, label: 'Fraction of the way from A to B' }
    },
    view: w => (w < 480 ? { x: [-5.6, 5.6], y: [-4.9, 4.9] } : { x: [-7.4, 7.4], y: [-4.7, 4.7] }), equal: true, maxHeight: 460,
    derive(s) {
      const dx = s.bx - s.ax;
      const dy = s.by - s.ay;
      return { dx, dy, distance: Math.hypot(dx, dy), mx: s.ax + s.t * dx, my: s.ay + s.t * dy };
    },
    controls: [{ type: 'slider', key: 't', step: 1 / 12, label: 'Fraction of the way $t$', format: fractionText, hue: 'iris' }],
    readout: [
      {
        label: 'M', hue: 'iris',
        value: s => (Math.abs(s.t - 0.5) < 1e-6
          ? `$\\left(\\tfrac{${num(s.ax)} + ${plusNumber(s.bx)}}{2},\\, \\tfrac{${num(s.ay)} + ${plusNumber(s.by)}}{2}\\right) = (${num(s.mx)},\\, ${num(s.my)})$`
          : `$A + ${fractionTex(s.t)}(B - A) = (${num(s.mx)},\\, ${num(s.my)})$`)
      },
      { label: 'AM : MB', value: s => `$${partsOf(s.t).join(' : ')}$` },
      { label: 'AB', value: s => `$\\sqrt{${num(Math.abs(s.dx))}^2 + ${num(Math.abs(s.dy))}^2} ${Math.abs(s.distance * 100 - Math.round(s.distance * 100)) < 1e-6 ? '=' : '\\approx'} ${num(s.distance)}$` }
    ],
    describe: s => `A segment from A at ${num(s.ax)}, ${num(s.ay)} to B at ${num(s.bx)}, ${num(s.by)}. The step across is ${num(s.dx)}, the step up is ${num(s.dy)}, and the distance is ${num(s.distance)}. The point M lies ${fractionText(s.t)} of the way from A to B, at ${num(s.mx)}, ${num(s.my)}. ${Math.abs(s.t - 0.5) < 1e-6 ? 'It is the midpoint.' : `It divides the segment in the ratio ${partsOf(s.t).join(' to ')}.`}`,
    goals: {
      'middle-origin': {
        prompt: 'Make the origin the midpoint of $AB$.', check: s => s.distance > 0.5 && Math.abs(s.t - 0.5) < 1e-3 && Math.hypot(s.mx, s.my) < 1e-3,
        solution: s => (Math.hypot(s.ax, s.ay) > 0.5 ? { t: 0.5, bx: -s.ax, by: -s.ay } : { t: 0.5, ax: -3, ay: -1, bx: 3, by: 1 })
      },
      'two-to-one': {
        prompt: 'Place $M$ so that $AM$ is twice as long as $MB$.', check: s => s.distance > 0.5 && Math.abs(s.t - 2 / 3) < 0.01,
        solution: s => (s.distance > 0.5 ? { t: 2 / 3 } : { t: 2 / 3, ax: -3, ay: -1, bx: 3, by: 2 })
      },
      five: {
        prompt: 'Make $AB$ exactly 5 long with a slanted segment.', check: s => Math.abs(s.distance - 5) < 0.02 && Math.abs(s.dx) > 0.3 && Math.abs(s.dy) > 0.3,
        solution: s => ({ bx: s.ax + (s.ax <= 0 ? 4 : -4), by: s.ay + (s.ay <= 0 ? 3 : -3) })
      }
    },
    build(fig) {
      const A = s => [s.ax, s.ay];
      const B = s => [s.bx, s.by];
      const C = s => [s.bx, s.ay];
      const M = s => [s.mx, s.my];
      const wide = s => Math.abs(s.dx) > 0.7;
      const tall = s => Math.abs(s.dy) > 0.7;
      const both = s => wide(s) && tall(s);
      fig.grid({ step: 1 });
      fig.axes({ step: 2, xLabel: 'x', yLabel: 'y' });
      fig.polygon(s => [A(s), C(s), B(s)], { hue: 'muted', fill: 0.12, stroke: false, layer: 'fill' });
      fig.angle(A, C, B, { hue: 'ink', fill: 'none', r: 14, width: 2, show: both });
      /* The part of each leg that belongs to AM is heavy: every side is cut in one ratio. */
      fig.segment(A, C, { hue: 'cobalt', width: 3, opacity: 0.55 });
      fig.segment(C, B, { hue: 'persimmon', width: 3, opacity: 0.55 });
      fig.segment(A, s => [s.mx, s.ay], { hue: 'cobalt', width: 7 });
      fig.segment(C, s => [s.bx, s.my], { hue: 'persimmon', width: 7 });
      fig.segment(M, s => [s.mx, s.ay], { stroke: 'ink', width: 2, dash: '5 5', show: both });
      fig.segment(M, s => [s.bx, s.my], { stroke: 'ink', width: 2, dash: '5 5', show: both });
      fig.segment(A, B, { stroke: 'ink', width: 3 });
      fig.segment(A, M, { hue: 'iris', width: 7, key: true });
      const mid = (p, q) => s => mix(p(s), q(s), 0.5);
      tag(fig, mid(A, C), s => (s.dy >= 0 ? -1 : 1) * Math.PI / 2, s => num(Math.abs(s.dx)), { hue: 'cobalt', gap: 8, wide: 24, show: wide });
      tag(fig, mid(C, B), s => (s.dx >= 0 ? 0 : Math.PI), s => num(Math.abs(s.dy)), { hue: 'persimmon', gap: 9, wide: 24, show: tall });
      const knob = (name, x, y, other, prefer) => fig.handle({
        at: s => [s[x], s[y]], to: p => ({ [x]: p[0], [y]: p[1] }), snap: 0.5, step: 0.5, hue: 'ink', name: `Point ${name}`,
        /* The ends stay one unit apart. */
        constrain: (p, s) => (dist(p, other(s)) < 0.95 ? [s[x], s[y]] : p),
        label: { tex: name, prefer }, valueText: s => `${num(s[x])}, ${num(s[y])}`
      });
      knob('A', 'ax', 'ay', B, s => (s.dx >= 0 ? Math.PI - 0.5 : 0.5));
      knob('B', 'bx', 'by', A, s => (s.dx >= 0 ? 0.6 : Math.PI - 0.6));
      fig.handle({
        at: M, to: (p, s) => ({ t: clamp(dot(sub(p, A(s)), [s.dx, s.dy]) / Math.max(s.distance * s.distance, 1e-9), 0, 1) }), key: 't', snap: v => Math.round(v * 12) / 12, step: 1 / 12,
        hue: 'iris', name: 'Point M', label: { tex: 'M', hue: 'iris', prefer: s => heading(A(s), B(s)) + (s.dx * s.dy >= 0 ? 1 : -1) * Math.PI / 2 }, valueText: s => `${fractionText(s.t)} of the way, at ${num(s.mx)}, ${num(s.my)}`
      });
    }
  });

})(typeof window !== 'undefined' ? window : globalThis);
