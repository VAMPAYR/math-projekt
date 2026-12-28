/* Linear algebra in the plane and multivariable calculus. See docs/widget-sdk.md.
   All mathematics lives in the `derive` functions and the small helpers above them, so tests can read it without a browser. */
(function (root) {
  'use strict';

  const W = root.MathWidgets;
  if (!W) return;

  /* ---------- Numbers and text ---------- */
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const snapTo = (v, step) => Number((Math.round(v / step) * step).toPrecision(12));
  /* Plain ASCII minus for TeX, true minus for text. */
  const num = (v, d = 2) => { const r = Number(Number(v).toFixed(d)); return String(r === 0 ? 0 : r); };
  const txt = (v, d = 2) => num(v, d).replace('-', '−');
  const pairTex = (p, d = 2) => `(${num(p[0], d)},\\, ${num(p[1], d)})`;
  const pairText = (p, d = 2) => `(${txt(p[0], d)}, ${txt(p[1], d)})`;
  const paren = (v, d = 2) => (Number(num(v, d)) < 0 ? `(${num(v, d)})` : num(v, d));
  /* 2x - y, with coefficients 1 and 0 written the usual way. */
  function linearTex(a, b, x = 'x', y = 'y') {
    const term = (k, name) => (Math.abs(k) === 1 ? name : `${num(Math.abs(k))}${name}`);
    if (!a && !b) return '0';
    const first = a ? `${a < 0 ? '-' : ''}${term(a, x)}` : '';
    if (!b) return first;
    return first ? `${first} ${b < 0 ? '-' : '+'} ${term(b, y)}` : `${b < 0 ? '-' : ''}${term(b, y)}`;
  }
  const matrixTex = (a, b, c, d, digits = 2) => `\\begin{pmatrix} ${num(a, digits)} & ${num(b, digits)} \\\\ ${num(c, digits)} & ${num(d, digits)} \\end{pmatrix}`;

  /* ---------- Plane vectors and 2 by 2 matrices ---------- */
  const O = [0, 0];
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k];
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
  const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
  const norm = p => Math.hypot(p[0], p[1]);
  const unit = p => { const l = norm(p); return l > 1e-12 ? [p[0] / l, p[1] / l] : [1, 0]; };
  const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  /* Angle between two lines, from 0 to 90 degrees. */
  const lineAngle = (p, q) => Math.atan2(Math.abs(cross(p, q)), Math.abs(dot(p, q))) / DEG;

  /* Eigenvalues (larger first) and unit directions of [[a, b], [c, d]]. `pairs` is empty for a complex pair. */
  function eigen(a, b, c, d) {
    const tr = a + d;
    const det = a * d - b * c;
    const disc = (a - d) * (a - d) / 4 + b * c;
    if (disc < -1e-9) return { tr, det, disc, pairs: [], re: tr / 2, im: Math.sqrt(-disc) };
    const root2 = Math.sqrt(Math.max(0, disc));
    const every = root2 < 1e-9 && Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9;
    const pairs = [tr / 2 + root2, tr / 2 - root2].map((value, i) => {
      if (every) return { value, dir: i ? [0, 1] : [1, 0] };
      const u = [b, value - a];
      const v = [value - d, c];
      return { value, dir: unit(norm(u) >= norm(v) ? u : v) };
    });
    return { tr, det, disc, pairs, every, re: tr / 2, im: 0 };
  }

  /* ---------- Drawing helpers ---------- */
  const read = (v, s, fig) => (typeof v === 'function' ? v(s, fig) : v);

  /* A knob just past the tip of an arrow, so the arrowhead stays visible. Values snap to `snap`. */
  function tipKnob(fig, kx, ky, o) {
    const snap = o.snap || 0.5;
    const map = o.pane || { at: p => p, back: q => q };
    const lead = () => fig.len(15);
    const at = s => { const q = map.at([s[kx], s[ky]], s); const base = map.at(O, s); return add(q, mul(unit(sub(q, base)), lead())); };
    return fig.handle(Object.assign({
      at,
      to(p, s) {
        const now = at(s);
        const d = sub(p, now);
        const key = o.pane ? 0 : Math.abs(d[0]) + Math.abs(d[1]);
        const base = map.at(O, s);
        /* An arrow key moves the tip by whole steps along one axis; a pointer drag subtracts the lead. */
        const byKey = key > 1e-9 && (Math.abs(d[0]) < 1e-9 || Math.abs(d[1]) < 1e-9) && Math.abs(key / snap - Math.round(key / snap)) < 1e-6;
        const arm = sub(p, base);
        const q = byKey ? add([s[kx], s[ky]], d) : map.back(add(base, mul(unit(arm), Math.max(0, norm(arm) - lead()))), s);
        return { [kx]: snapTo(q[0], snap), [ky]: snapTo(q[1], snap) };
      },
      step: o.pane ? undefined : snap,
      valueText: s => pairText([s[kx], s[ky]])
      /* `to` rounds the tip. Rounding the knob as well would swallow key presses, because the knob sits off the grid. */
    }, o, { snap: q => q }));
  }

  /* Text pinned to the upper left corner of the figure. A readout would reserve too much room for a matrix. */
  const corner = (fig, tex, o) => fig.label(() => [fig.bounds.x[0], fig.bounds.y[1]], tex, Object.assign({ prefer: 'se', pin: true, r: 10, priority: 6 }, o));

  /* Label options whose direction follows the state. The SDK reads `prefer` anew on every frame as long as it is not enumerable. */
  const facing = (fig, direction, o = {}) => Object.defineProperty(o, 'prefer', { get: () => direction(fig.state), enumerable: false });
  /* The border that grids and contours bring along, for figures without them. */
  const framed = fig => fig.stage.classList.add('mf-framed');
  const inFrame = (fig, p, m = 0.2) => p[0] > fig.bounds.x[0] + m && p[0] < fig.bounds.x[1] - m && p[1] > fig.bounds.y[0] + m && p[1] < fig.bounds.y[1] - m;

  /* A framed plot inside a figure, with its own value ranges. `box` holds world corners [x0, y0, x1, y1]. */
  let panes = 0;
  function pane(fig, o) {
    const id = `${fig.id}-pane${++panes}`;
    const box = s => read(o.box, s, fig);
    const xr = s => read(o.x, s, fig);
    const yr = s => read(o.y, s, fig);
    const at = (p, s) => {
      const [b, x, y] = [box(s), xr(s), yr(s)];
      return [lerp(b[0], b[2], (p[0] - x[0]) / (x[1] - x[0])), lerp(b[1], b[3], (p[1] - y[0]) / (y[1] - y[0]))];
    };
    const back = (q, s) => {
      const [b, x, y] = [box(s), xr(s), yr(s)];
      return [lerp(x[0], x[1], (q[0] - b[0]) / (b[2] - b[0])), lerp(y[0], y[1], (q[1] - b[1]) / (b[3] - b[1]))];
    };
    const clip = api => { api.el.setAttribute('clip-path', `url(#${id})`); return api; };
    const on = p => s => at(read(p, s, fig), s);
    fig.custom(ctx => {
      const s = ctx.state;
      const b = box(s);
      const [x, y] = [xr(s), yr(s)];
      const [p, q] = [ctx.px([b[0], b[3]]), ctx.px([b[2], b[1]])];
      const size = { x: p[0], y: p[1], width: q[0] - p[0], height: q[1] - p[1], rx: 12 };
      const hair = (axis, v) => {
        const [m, n] = axis ? [at([x[0], v], s), at([x[1], v], s)] : [at([v, y[0]], s), at([v, y[1]], s)];
        return `M${ctx.px(m).map(k => k.toFixed(1)).join(' ')}L${ctx.px(n).map(k => k.toFixed(1)).join(' ')}`;
      };
      const many = (range, step) => { const out = []; for (let k = Math.ceil(range[0] / step + 1e-9); k * step < range[1] - 1e-9; k++) out.push(k * step); return out; };
      const step = read(o.grid, s, fig);
      const lines = step ? many(x, step[0]).map(v => hair(0, v)).concat(many(y, step[1]).map(v => hair(1, v))).join('') : '';
      const axes = (o.axes === false ? [] : [x[0] < 0 && x[1] > 0 ? hair(0, 0) : '', y[0] < 0 && y[1] > 0 ? hair(1, 0) : '']).join('');
      return [
        ctx.el('clipPath', { id }, [ctx.el('rect', size)]),
        ctx.el('rect', Object.assign({ fill: 'paper', stroke: false }, size)),
        lines ? ctx.el('path', { d: lines, stroke: 'grid', width: 1.25, opacity: 0.55, 'clip-path': `url(#${id})` }) : null,
        axes ? ctx.el('path', { d: axes, stroke: 'muted', width: 1.75, 'clip-path': `url(#${id})` }) : null
      ].concat(o.ticks ? many(x, step[0]).filter(v => Math.abs(v) > 1e-9).map(v => { const c = ctx.px(at([v, 0], s)); return ctx.el('text', { x: c[0], y: c[1] + 18, 'text-anchor': 'middle', class: 'mf-tick', text: txt(v) }); })
        .concat(many(y, step[1]).filter(v => Math.abs(v) > 1e-9).map(v => { const c = ctx.px(at([0, v], s)); return ctx.el('text', { x: c[0] - 8, y: c[1] + 4.5, 'text-anchor': 'end', class: 'mf-tick', text: txt(v) }); })) : []);
    }, { layer: o.layer || 'back' });
    /* The border is drawn above clipped content, so thick strokes end cleanly. */
    fig.custom(ctx => {
      const b = box(ctx.state);
      const [p, q] = [ctx.px([b[0], b[3]]), ctx.px([b[2], b[1]])];
      return ctx.el('rect', { x: p[0], y: p[1], width: q[0] - p[0], height: q[1] - p[1], rx: 12, fill: false, stroke: 'grid' });
    }, { layer: 'front' });
    if (o.title) fig.label(s => { const b = box(s); return [b[0], b[3]]; }, o.title, { text: true, size: 'sm', prefer: 'se', pin: true, r: 8, priority: 6, room: s => { const b = box(s); return (b[2] - b[0]) * fig.unit - 14; } });
    return {
      id, box, at, back, on, clip,
      /* A length on the x scale in world units. */
      len: (v, s) => { const [b, x] = [box(s), xr(s)]; return v * (b[2] - b[0]) / (x[1] - x[0]); },
      curve: (f, range, opts) => clip(fig.parametric((t, s) => at([t, f(t, s)], s), s => read(range, s, fig), Object.assign({ clip: false }, opts)))
    };
  }
  /* Two square panes: side by side, or stacked on a phone. */
  const TWIN = {
    view: w => (w < 480 ? { x: [0, 5], y: [0, 10.35] } : { x: [0, 10.35], y: [0, 5] }),
    equal: true, pad: 6, minHeight: 640, height: w => (w < 480 ? Math.round(Math.min(556, w * 2.07)) : Math.round(clamp(w * 0.49, 240, 420)))
  };
  const FIRST = (s, fig) => (fig.narrow ? [0, 5.35, 5, 10.35] : [0, 0, 5, 5]);
  const SECOND = (s, fig) => (fig.narrow ? [0, 0, 5, 5] : [5.35, 0, 10.35, 5]);

  /* Images of the integer grid lines when (1, 0) goes to p and (0, 1) goes to q, as two path strings. */
  function gridPaths(px, p, q, reach) {
    const at = (x, y) => px([x * p[0] + y * q[0], x * p[1] + y * q[1]]).map(v => v.toFixed(1)).join(' ');
    let along = '';
    let across = '';
    for (let k = -reach; k <= reach; k++) {
      along += `M${at(-reach, k)}L${at(reach, k)}`;
      across += `M${at(k, -reach)}L${at(k, reach)}`;
    }
    return [along, across];
  }

  /* ================= Linear algebra ================= */
  const E1 = 'persimmon';
  const E2 = 'teal';
  const IMAGE = 'iris';

  /* ---------- A matrix moves the whole grid ---------- */
  const LETTER = [[0.3, 0.17], [0.3, 0.83], [0.76, 0.83], [0.76, 0.68], [0.46, 0.68], [0.46, 0.56], [0.68, 0.56], [0.68, 0.42], [0.46, 0.42], [0.46, 0.17]];
  const TARGET = { a: 1, c: 1, b: -1, d: 1 };
  const IMAGE_NAMES = [String.raw`A\mathbf{e}_1`, String.raw`A\mathbf{e}_2`];
  /* A short TeX name as plain words: \mathbf{u} becomes u. */
  const spoken = tex => tex.replace(/\\[a-zA-Z]+|[{}$_^\\]/g, ' ').replace(/\s+/g, ' ').trim();
  W.register({
    id: 'linear.matrix-grid',
    title: 'A matrix moves the whole grid',
    tags: ['linear algebra', 'matrix', 'determinant', 'basis', 'linear-algebra::linear-maps-matrices', 'linear-algebra::determinants-volume', 'precalculus::systems-matrices'],
    params: {
      a: { default: 2, min: -4, max: 4, step: 0.25, label: 'First column, x' }, c: { default: 0.5, min: -3, max: 3, step: 0.25, label: 'First column, y' },
      b: { default: 0.5, min: -4, max: 4, step: 0.25, label: 'Second column, x' }, d: { default: 1.5, min: -3, max: 3, step: 0.25, label: 'Second column, y' },
      t: { default: 1, min: 0, max: 1 },
      target: { default: false, label: 'Show the target' },
      ta: { default: TARGET.a, min: -4, max: 4 }, tb: { default: TARGET.b, min: -4, max: 4 }, tc: { default: TARGET.c, min: -3, max: 3 }, td: { default: TARGET.d, min: -3, max: 3 },
      showLetter: { default: true, label: 'Show the letter' },
      showMatrix: { default: true, label: 'Show the matrix' },
      ask: { default: false, label: 'Leave the area and the orientation for the reader to find' },
      firstName: { default: IMAGE_NAMES[0], label: 'Name of the first arrow, in TeX' }, secondName: { default: IMAGE_NAMES[1], label: 'Name of the second arrow, in TeX' }
    },
    view: { x: [-4.8, 4.8], y: [-3.4, 3.4] }, equal: true, pad: 8, maxHeight: 460,
    derive(s) {
      const p = [lerp(1, s.a, s.t), s.c * s.t];
      const q = [s.b * s.t, lerp(1, s.d, s.t)];
      const det = s.a * s.d - s.b * s.c;
      return {
        p, q, det, area: Math.abs(det), signed: cross(p, q),
        orientation: Math.abs(det) < 1e-9 ? 'collapsed' : det > 0 ? 'kept' : 'reversed',
        miss: Math.max(Math.abs(s.a - s.ta), Math.abs(s.b - s.tb), Math.abs(s.c - s.tc), Math.abs(s.d - s.td)),
        skew: Math.abs(dot([s.a, s.c], [s.b, s.d])), first: Math.hypot(s.a, s.c), second: Math.hypot(s.b, s.d)
      };
    },
    controls: [
      { type: 'button', id: 'replay', label: 'Replay the move', action: replay },
      { type: 'button', id: 'plain', label: 'Back to the plain grid', set: { a: 1, b: 0, c: 0, d: 1, t: 1 } },
      { type: 'toggle', key: 'target', label: 'Target' }
    ],
    readout: [
      { label: 'Determinant', value: s => txt(s.det, 3), hue: IMAGE, show: s => !s.ask },
      { label: 'Orientation', value: s => s.orientation, show: s => !s.ask }
    ],
    describe: s => `A grid and its image under a matrix. ${s.firstName === IMAGE_NAMES[0] && s.secondName === IMAGE_NAMES[1]
      ? `The point (1, 0) lands on ${pairText([s.a, s.c])} and (0, 1) lands on ${pairText([s.b, s.d])}.`
      : `The arrow ${spoken(s.firstName)} ends at ${pairText([s.a, s.c])} and the arrow ${spoken(s.secondName)} ends at ${pairText([s.b, s.d])}.`} ${s.ask ? 'The two arrows are sides of the shaded shape.' : `The unit square becomes a parallelogram with signed area ${txt(s.det, 3)}. Orientation is ${s.orientation}.`}`,
    goals: {
      'area-two': { prompt: 'Give the unit square the area 2 without flipping it.', check: s => Math.abs(s.det - 2) < 0.02, solution: { a: 2, c: 0, b: 0.5, d: 1 } },
      collapse: { prompt: 'Flatten the plane onto a line. Keep both arrows longer than zero.', check: s => Math.abs(s.det) < 0.01 && s.first > 0.2 && s.second > 0.2, solution: { a: 2, c: 1, b: 1, d: 0.5 } },
      flip: { prompt: 'Turn the letter into its mirror image.', check: s => s.det < -0.1, solution: { a: -1, c: 0, b: 0, d: 1 } },
      match: { prompt: 'Drag the two arrows until the grid matches the target.', check: s => s.miss < 0.01, solution: s => ({ a: s.ta, b: s.tb, c: s.tc, d: s.td, target: true }) },
      'keep-shape': { prompt: 'Make a map that turns the grid and keeps every length.', check: s => Math.abs(s.first - 1) < 0.02 && Math.abs(s.second - 1) < 0.02 && s.skew < 0.02 && s.det > 0 && Math.abs(s.c) > 0.1, solution: { a: 0, c: 1, b: -1, d: 0 } }
    },
    build(fig) {
      const settled = s => s.t > 0.99;
      corner(fig, s => `A = ${matrixTex(s.a, s.b, s.c, s.d)}`, { show: s => s.showMatrix });
      const sign = s => (s.signed < -1e-6 ? 'rose' : IMAGE);
      fig.grid({ step: 1 });
      fig.axes({ numbers: false, step: 1 });
      fig.custom(ctx => {
        const lines = gridPaths(ctx.px, ctx.state.p, ctx.state.q, 12);
        return ctx.el('path', { d: lines.join(''), hue: sign(ctx.state), stroke: 'hue', width: 1.5, opacity: 0.38 });
      }, { layer: 'fill' });
      const goal = s => [O, [s.ta, s.tc], [s.ta + s.tb, s.tc + s.td], [s.tb, s.td]];
      fig.polygon(goal, { stroke: 'ink', dash: '7 6', width: 2.25, show: s => s.target, layer: 'main' });
      const place = s => p => add(mul(s.p, p[0]), mul(s.q, p[1]));
      fig.polygon(s => [O, s.p, add(s.p, s.q), s.q], { hue: sign, fill: 0.26, stroke: 'hue', width: 2.25, key: true });
      fig.polygon(s => LETTER.map(place(s)), { hue: sign, fill: 'solid', stroke: 'none', show: s => s.showLetter });
      fig.vector(O, s => s.p, { hue: E1, width: 4, label: { tex: s => s.firstName, hue: E1, priority: 4 }, labelAt: 0.62, labelSide: 'right' });
      fig.vector(O, s => s.q, { hue: E2, width: 4, label: { tex: s => s.secondName, hue: E2, priority: 4 }, labelAt: 0.62 });
      const called = (key, i, usual) => (fig.state[key] === IMAGE_NAMES[i] ? usual : `Arrow ${spoken(fig.state[key])}`);
      tipKnob(fig, 'a', 'c', { snap: 0.25, hue: E1, name: called('firstName', 0, 'Image of the first basis arrow'), show: settled });
      tipKnob(fig, 'b', 'd', { snap: 0.25, hue: E2, name: called('secondName', 1, 'Image of the second basis arrow'), show: settled });
    }
  });
  function replay(handle) {
    handle.setState({ t: 0 }, { animate: null });
    handle.setState({ t: 1 }, { animate: { stiffness: 22, damping: 9.4 } });
  }

  /* ---------- Dot product as a shadow ---------- */
  W.register({
    id: 'linear.dot-projection',
    title: 'The dot product measures a shadow',
    tags: ['linear algebra', 'vectors', 'dot product', 'work', 'calculus-3::vectors', 'calculus3::vectors-space', 'linear-algebra::orthogonality-least-squares'],
    params: {
      ux: { default: 3, min: -4.5, max: 4.5, step: 0.5 }, uy: { default: 1, min: -3, max: 3, step: 0.5 },
      vx: { default: 1, min: -4.5, max: 4.5, step: 0.5 }, vy: { default: 3, min: -3, max: 3, step: 0.5 },
      story: { default: 'dot', options: ['dot', 'work'], label: 'Vectors, or force and displacement' },
      showArea: { default: false, label: 'Show the product as an area' },
      third: { default: false, label: 'Draw u - v from the tip of v to the tip of u' }
    },
    view: { x: [-4.8, 4.8], y: [-3.5, 3.5] }, equal: true, pad: 8, maxHeight: 460,
    derive(s) {
      const u = [s.ux, s.uy];
      const v = [s.vx, s.vy];
      const lu = norm(u);
      const d = dot(u, v);
      const along = lu > 1e-9 ? d / lu : 0;
      return {
        u, v, dot: d, lu, lv: norm(v), along, foot: mul(unit(u), along),
        angle: lu > 1e-9 && norm(v) > 1e-9 ? Math.atan2(Math.abs(cross(u, v)), d) / DEG : 0
      };
    },
    controls: [{ type: 'toggle', key: 'showArea', label: 'Show the product as an area' }],
    readout: [
      { label: 'By components', value: s => `$${paren(s.ux)} \\cdot ${paren(s.vx)} + ${paren(s.uy)} \\cdot ${paren(s.vy)} = ${num(s.dot)}$` },
      { label: 'By shadow', value: s => `$${num(s.lu)} \\cdot ${paren(s.along)} = ${num(s.dot)}$`, hue: IMAGE }
    ],
    describe(s) {
      const [first, second] = s.story === 'work' ? ['Displacement d', 'force F'] : ['Vector u', 'vector v'];
      return `${first} is ${pairText(s.u)} and ${second} is ${pairText(s.v)}, ${txt(s.angle, 0)} degrees apart. The shadow of the second on the line of the first has signed length ${txt(s.along)}. The ${s.story === 'work' ? 'work' : 'dot product'} is ${txt(s.dot)}.${s.third ? ` A third arrow, u minus v, runs from the tip of v to the tip of u. Its length is ${txt(norm(sub(s.u, s.v)))}.` : ''}`;
    },
    goals: {
      perpendicular: { prompt: 'Make the dot product zero with two arrows that are not zero.', check: s => Math.abs(s.dot) < 1e-6 && s.lu > 0.4 && s.lv > 0.4, solution: s => (s.lu > 0.4 && Math.abs(s.uy) <= 4.5 && Math.abs(s.ux) <= 3 ? { vx: -s.uy, vy: s.ux } : { ux: 3, uy: 1, vx: -1, vy: 3 }) },
      negative: { prompt: 'Make the dot product negative.', check: s => s.dot < -0.01, solution: { ux: 3, uy: 1, vx: -1, vy: 1 } },
      eight: { prompt: 'Make the dot product equal to 8.', goal: { state: 'dot', near: 8, tolerance: 0.01 }, solution: { ux: 3, uy: 1, vx: 2, vy: 2 } },
      parallel: { prompt: 'Point both arrows the same way, so the shadow is as long as the arrow itself.', check: s => s.lu > 0.4 && s.lv > 0.4 && s.dot > 0 && s.angle < 0.01, solution: { ux: 3, uy: 1, vx: 1.5, vy: 0.5 } }
    },
    build(fig, params) {
      const work = params.story === 'work';
      const sign = s => (s.dot < -1e-9 ? 'persimmon' : IMAGE);
      const normal = s => { const n = [-s.u[1], s.u[0]]; const e = unit(n); return cross(s.u, s.v) > 0 ? mul(e, -1) : e; };
      fig.grid({ step: 1 });
      fig.line(O, s => (s.lu > 1e-9 ? s.u : [1, 0]), { stroke: 'muted', width: 1.75, dash: '3 7' });
      /* A rectangle with the length of u and the length of the shadow as sides: its area is the dot product. */
      fig.polygon(s => { const n = mul(normal(s), Math.abs(s.along)); return [O, s.u, add(s.u, n), n]; }, {
        hue: sign, fill: true, stroke: 'hue', width: 2, show: s => s.showArea && Math.abs(s.along) > 0.02, label: { tex: s => num(s.dot), hue: sign, size: 'lg' }
      });
      fig.angle(s => s.u, O, s => s.v, { hue: 'ink', fill: false, stroke: 'ink', r: 30, width: 2, label: { tex: s => `${num(s.angle, 0)}^\\circ`, optional: true }, show: s => s.lu > 0.4 && s.lv > 0.4 });
      fig.segment(s => s.v, s => s.foot, { stroke: 'ink', width: 2, dash: '5 6' });
      fig.angle(s => s.v, s => s.foot, s => (Math.abs(s.along) > 0.3 ? O : s.u), { fill: false, stroke: 'ink', width: 1.75, r: 20, show: s => norm(sub(s.v, s.foot)) > 0.4 });
      fig.segment(O, s => s.foot, { hue: sign, width: 12, opacity: 0.5, key: true });
      fig.vector(s => s.v, s => s.u, { hue: 'marigold', width: 4, show: s => s.third, label: { tex: '\\mathbf{u} - \\mathbf{v}', priority: 4 }, labelAt: 0.5 });
      fig.vector(O, s => s.u, { stroke: 'ink', hue: 'ink', width: 3.5, label: { tex: work ? '\\mathbf{d}' : '\\mathbf{u}', hue: 'ink', priority: 4 }, labelAt: 0.8, labelSide: 'right' });
      fig.vector(O, s => s.v, { hue: 'cobalt', width: 4, label: { tex: work ? '\\mathbf{F}' : '\\mathbf{v}', priority: 4 }, labelAt: 0.7 });
      tipKnob(fig, 'ux', 'uy', { hue: 'ink', name: work ? 'Displacement' : 'Vector u' });
      tipKnob(fig, 'vx', 'vy', { hue: 'cobalt', name: work ? 'Force' : 'Vector v' });
    }
  });

  /* ---------- Reach a target with a u + b v ---------- */
  W.register({
    id: 'linear.combination',
    title: 'Reach a target with two arrows',
    tags: ['linear algebra', 'vectors', 'linear combination', 'linear-algebra::vectors-span-independence'],
    params: {
      a: { default: 1, min: -3, max: 3, step: 0.25, label: 'Amount of u' }, b: { default: -0.5, min: -3, max: 3, step: 0.25, label: 'Amount of v' },
      ux: { default: 2, min: -4, max: 4, step: 0.5 }, uy: { default: 0.5, min: -3, max: 3, step: 0.5 },
      vx: { default: -1, min: -4, max: 4, step: 0.5 }, vy: { default: 1, min: -3, max: 3, step: 0.5 },
      tx: { default: 2, min: -4.5, max: 4.5 }, ty: { default: 3, min: -3.2, max: 3.2 },
      edit: { default: false, label: 'Move u and v' },
      kind: { default: true, label: 'Say whether the arrows are independent' }
    },
    view: { x: [-4.8, 4.8], y: [-3.5, 3.5] }, equal: true, pad: 8, maxHeight: 460,
    derive(s) {
      const u = [s.ux, s.uy];
      const v = [s.vx, s.vy];
      const tip = add(mul(u, s.a), mul(v, s.b));
      const det = cross(u, v);
      const goal = [s.tx, s.ty];
      const reach = Math.abs(det) > 1e-9 ? [cross(goal, v) / det, cross(u, goal) / det] : null;
      return { u, v, tip, det, independent: Math.abs(det) > 1e-9, miss: norm(sub(tip, goal)), need: reach, size: norm(tip) };
    },
    controls: [
      { type: 'slider', key: 'a', label: '$a$', hue: E1 },
      { type: 'slider', key: 'b', label: '$b$', hue: E2 },
      { type: 'toggle', key: 'edit', label: 'Move $\\mathbf{u}$ and $\\mathbf{v}$' }
    ],
    readout: [
      { label: 'Combination', value: s => `$${linearTex(s.a, s.b, '\\mathbf{u}', '\\mathbf{v}')} = ${pairTex(s.tip)}$` },
      { label: 'Arrows', value: s => (s.independent ? 'independent' : 'dependent'), show: s => s.kind }
    ],
    describe: s => `Arrows u ${pairText(s.u)} and v ${pairText(s.v)} ${!s.kind ? 'start at the origin' : s.independent ? 'are independent' : 'are dependent, so their combinations stay on one line'}. The path ${txt(s.a)} times u, then ${txt(s.b)} times v ends at ${pairText(s.tip)}. The target is at ${pairText([s.tx, s.ty])}, ${txt(s.miss)} away.`,
    goals: {
      reach: { prompt: 'Choose $a$ and $b$ so that the path ends on the target.', goal: { state: 'miss', between: [0, 0.02] }, solution: s => (s.need && s.need.every(v => Math.abs(v) <= 3) ? { a: s.need[0], b: s.need[1] }
        : { ux: 2, uy: 0.5, vx: -1, vy: 1, a: (s.tx + s.ty) / 2.5, b: (2 * s.ty - 0.5 * s.tx) / 2.5 }) },
      dependent: { prompt: 'Turn $\\mathbf{u}$ and $\\mathbf{v}$ until their combinations fill only one line.', check: s => !s.independent && norm(s.u) > 0.4 && norm(s.v) > 0.4, solution: { ux: 2, uy: 0.5, vx: -4, vy: -1 } },
      loop: { prompt: 'Return to the origin with $a$ and $b$ both different from zero.', check: s => s.size < 0.01 && Math.abs(s.a) > 0.2 && Math.abs(s.b) > 0.2, solution: { ux: 2, uy: 0.5, vx: -4, vy: -1, a: 1, b: 0.5 } }
    },
    build(fig) {
      const done = s => s.miss < 0.02;
      const middle = s => mul(s.u, s.a);
      const wide = fig.follow(s => (s.independent ? 1 : 0), 'glide');
      fig.grid({ step: 1, opacity: 0.5 });
      fig.custom(ctx => {
        const lines = gridPaths(ctx.px, ctx.state.u, ctx.state.v, 9);
        return [
          ctx.el('path', { d: lines[0], hue: E1, stroke: 'hue', width: 1.5, opacity: 0.3 }),
          ctx.el('path', { d: lines[1], hue: E2, stroke: 'hue', width: 1.5, opacity: 0.3 })
        ];
      }, { layer: 'fill' });
      fig.line(O, s => (norm(s.u) > 0.01 ? s.u : s.v), { hue: IMAGE, width: 14, opacity: () => 0.28 * clamp(1 - wide(), 0, 1), layer: 'fill' });
      fig.circle(s => [s.tx, s.ty], () => fig.len(17), { hue: 'marigold', fill: s => (done(s) ? 'solid' : 'soft'), stroke: 'ink', width: 2.5, key: true });
      fig.label(s => [s.tx, s.ty], '\\text{target}', facing(fig, s => (s.tx > 0 ? 'e' : 'w'), { r: 20, priority: 2, show: s => !done(s) }));
      fig.segment(O, middle, { hue: E1, width: 11, opacity: 0.42 });
      fig.segment(middle, s => s.tip, { hue: E2, width: 11, opacity: 0.42 });
      fig.vector(O, s => s.u, { hue: E1, width: 3.5, label: { tex: '\\mathbf{u}', priority: 4 }, labelAt: 0.75, labelSide: 'right' });
      fig.vector(O, s => s.v, { hue: E2, width: 3.5, label: { tex: '\\mathbf{v}', priority: 4 }, labelAt: 0.75 });
      fig.label(middle, s => `${num(s.a)}\\mathbf{u}`, { hue: E1, prefer: 's', show: s => Math.abs(s.a) > 0.2 && s.a !== 1, optional: true, priority: 1 });
      fig.point(O, { r: 4.5 });
      tipKnob(fig, 'ux', 'uy', { hue: E1, name: 'Arrow u', show: s => s.edit });
      tipKnob(fig, 'vx', 'vy', { hue: E2, name: 'Arrow v', show: s => s.edit });
      fig.handle({
        at: s => s.tip,
        to(p, s) {
          if (s.independent) return { a: snapTo(cross(p, s.v) / s.det, 0.25), b: snapTo(cross(s.u, p) / s.det, 0.25) };
          const size = dot(s.u, s.u);
          return size > 1e-9 ? { a: snapTo(dot(sub(p, mul(s.v, s.b)), s.u) / size, 0.25) } : { b: snapTo(dot(p, s.v) / (dot(s.v, s.v) || 1), 0.25) };
        },
        step: 0.5, hue: IMAGE, name: 'End of the path', show: s => !s.edit && inFrame(fig, s.tip),
        valueText: s => `a is ${txt(s.a)}, b is ${txt(s.b)}, at ${pairText(s.tip)}`
      });
    }
  });

  /* ---------- Directions a matrix keeps, in the plane ---------- */
  W.register({
    id: 'linear.eigen-2d',
    title: 'Find the directions a matrix keeps',
    tags: ['linear algebra', 'eigenvalue', 'eigenvector', 'trace', 'determinant', 'linear-algebra::eigenvalues-diagonalization', 'landau-math::eigenmodes'],
    params: {
      a: { default: 2, min: -8, max: 8, step: 0.25 }, b: { default: 1, min: -8, max: 8, step: 0.25 },
      c: { default: 1, min: -8, max: 8, step: 0.25 }, d: { default: 2, min: -8, max: 8, step: 0.25 },
      theta: { default: 12, min: -180, max: 180, step: 1, label: 'Direction of v' },
      showLines: { default: false, label: 'Show the kept directions' },
      showPlot: { default: true, label: 'Show the plot of trace and determinant. Read once, when the figure opens' },
      values: { default: true, label: 'Say the eigenvalues' }
    },
    ...TWIN,
    view: (w, s) => (s.showPlot === false ? { x: [0, 5], y: [0, 5] } : TWIN.view(w)),
    height: (w, s) => (s.showPlot === false ? Math.round(clamp(w * 0.92, 240, 330)) : TWIN.height(w)),
    derive(s) {
      const e = eigen(s.a, s.b, s.c, s.d);
      const v = polar(1, s.theta * DEG);
      const image = [s.a * v[0] + s.b * v[1], s.c * v[0] + s.d * v[1]];
      const off = norm(image) < 1e-9 ? 0 : lineAngle(v, image);
      const near = e.pairs.length ? Math.min(...e.pairs.map(p => lineAngle(v, p.dir))) : 90;
      return { tr: e.tr, det: e.det, disc: e.disc, pairs: e.pairs, re: e.re, im: e.im, v, image, off, aligned: near < 0.6, factor: dot(image, v), kinds: e.pairs.length ? 'real' : 'complex' };
    },
    controls: [{ type: 'slider', key: 'theta', label: 'Turn $\\mathbf{v}$', unit: '°', hue: 'cobalt' }],
    readout: [
      { label: 'Eigenvalues', value: s => (s.kinds === 'real' ? s.pairs.map(p => txt(p.value)).join(' and ') : `${txt(s.re)} ± ${txt(s.im)}i`), show: s => s.values },
      { label: 'Angle to its image', value: s => `${txt(s.off, 0)}°` }
    ],
    describe: s => `The probe v points at ${txt(s.theta, 0)} degrees. ${s.aligned
      ? `Its image lies on the same line, ${txt(s.factor)} times as long.${s.values ? ' This is an eigenvector.' : ''}` : `The line of its image is ${txt(s.off, 0)} degrees away.`}${!s.values ? '' : ` Trace ${txt(s.tr)}, determinant ${txt(s.det)}. ${s.kinds === 'real'
      ? `The eigenvalues are ${s.pairs.map(p => txt(p.value)).join(' and ')}.` : 'The eigenvalues are complex, so no direction is kept.'}`}`,
    goals: {
      align: { prompt: 'Turn $\\mathbf{v}$ until its image lies on the same line.', check: s => s.aligned, solution: s => {
        if (!s.pairs.length) return { a: 2, b: 1, c: 1, d: 2, theta: 45 };
        const turns = s.pairs.flatMap(p => [0, 180].map(half => Math.atan2(p.dir[1], p.dir[0]) / DEG + half)).map(a => a - 360 * Math.round((a - s.theta) / 360));
        const theta = turns.sort((a, b) => Math.abs(a - s.theta) - Math.abs(b - s.theta))[0];
        return { theta: theta - 360 * Math.round(theta / 360) };
      } },
      weak: { prompt: 'Find the direction with the smaller eigenvalue.', check: s => s.aligned && s.pairs.length === 2 && s.pairs[0].value - s.pairs[1].value > 0.05 && Math.abs(s.factor - s.pairs[1].value) < 0.02, solution: s => (s.pairs.length === 2 && s.pairs[0].value - s.pairs[1].value > 0.05
        ? { theta: Math.atan2(s.pairs[1].dir[1], s.pairs[1].dir[0]) / DEG } : { a: 2, b: 1, c: 1, d: 2, theta: -45 }) },
      complex: { prompt: 'Move the point in the lower plot until no direction is kept.', check: s => s.kinds === 'complex', solution: { a: 1, b: -2, c: 2, d: 1 } },
      opposite: { prompt: 'Give the two eigenvalues opposite signs.', check: s => s.det < -0.05, solution: { a: 1, b: 2, c: 2, d: 1 } }
    },
    build(fig) {
      const both = fig.state.showPlot !== false;
      const plane = pane(fig, { box: both ? FIRST : [0, 0, 5, 5], x: [-3.4, 3.4], y: [-3.4, 3.4], grid: [1, 1], title: 'Arrow and image' });
      const at = p => plane.on(p);
      const glow = fig.follow(s => (s.aligned ? 1 : 0), 'pop');

      [0, 1].forEach(i => {
        plane.clip(fig.segment(at(s => mul((s.pairs[i] || { dir: O }).dir, -6)), at(s => mul((s.pairs[i] || { dir: O }).dir, 6)), {
          hue: 'jade', width: s => (s.aligned && lineAngle(s.v, s.pairs[i].dir) < 0.6 ? 4 : 2.5), dash: s => (s.aligned && lineAngle(s.v, s.pairs[i].dir) < 0.6 ? null : '8 7'),
          show: s => s.kinds === 'real' && (s.showLines || (s.aligned && lineAngle(s.v, s.pairs[i].dir) < 0.6))
        }));
      });
      plane.clip(fig.circle(at(O), s => plane.len(1, s), { stroke: 'cobalt', width: 1.75, opacity: 0.55 }));
      plane.clip(fig.parametric((t, s) => { const v = polar(1, t); return plane.at([s.a * v[0] + s.b * v[1], s.c * v[0] + s.d * v[1]], s); }, [0, TAU], { hue: 'persimmon', fill: 0.08, stroke: 'hue', width: 1.75, closed: true, clip: false }));
      plane.clip(fig.vector(at(O), at(s => s.image), { hue: 'persimmon', width: () => 4 + 2 * clamp(glow(), 0, 1.3), label: { tex: s => (s.aligned ? `A\\mathbf{v} = ${num(s.factor)}\\,\\mathbf{v}` : 'A\\mathbf{v}'), priority: 4 }, labelAt: 0.92, labelSide: 'right', key: true }));
      fig.vector(at(O), at(s => s.v), { hue: 'cobalt', width: 4 });
      const lead = () => fig.len(15);
      fig.handle({
        at: s => { const q = plane.at(s.v, s); return add(q, mul(s.v, lead())); },
        to(p, s) {
          const q = sub(p, plane.at(O, s));
          let theta = snapTo(Math.atan2(q[1], q[0]) / DEG, 1);
          /* A small pull toward a kept direction, so it can be hit exactly. */
          s.pairs.forEach(pair => [0, 180].forEach(turn => {
            const exact = Math.atan2(pair.dir[1], pair.dir[0]) / DEG + turn;
            const wrapped = exact > 180 ? exact - 360 : exact;
            if (Math.abs(wrapped - Math.atan2(q[1], q[0]) / DEG) < 2.4) theta = wrapped;
          }));
          return { theta };
        },
        key: 'theta', step: 1, hue: 'cobalt', name: 'Direction of v', valueText: s => `${txt(s.theta, 0)} degrees${s.aligned ? ', image on the same line' : ''}`
      });
      fig.label(s => add(plane.at(s.v, s), mul(s.v, lead())), '\\mathbf{v}', facing(fig, s => s.theta * DEG, { hue: 'cobalt', r: 20 }));
      fig.label(plane.on([-3.4, -3.4]), s => `A = ${matrixTex(s.a, s.b, s.c, s.d)}`, { size: 'sm', prefer: 'ne', pin: true, r: 10, priority: 5 });
      if (!both) return;

      const plot = pane(fig, { box: SECOND, x: [-4.6, 4.6], y: [-3.2, 6], grid: [1, 1], title: 'Trace and determinant' });
      /* A place on the upright axis, in pixels below the top edge, so it stays clear of the title at every size. */
      const under = px => s => { const q = fig.px(plot.at([0, 6], s)); return fig.world([q[0], q[1] + px]); };
      plot.clip(fig.polygon(s => {
        const list = Array.from({ length: 41 }, (_, i) => { const x = lerp(-5, 5, i / 40); return plot.at([x, x * x / 4], s); });
        return list.concat([plot.at([5, 8], s), plot.at([-5, 8], s)]);
      }, { hue: 'persimmon', fill: true, stroke: 'none', layer: 'back' }));
      plot.curve(x => x * x / 4, [-4.6, 4.6], { hue: 'persimmon', width: 2.5 });
      fig.label(under(78), 'complex pair', { text: true, size: 'sm', prefer: 'c', hue: 'persimmon', optional: true });
      fig.label(plot.on([0, -2]), 'opposite signs', { text: true, size: 'sm', prefer: 'c', optional: true });
      fig.label(plot.on([4.6, 0]), '\\operatorname{tr}', { prefer: 'nw', r: 6 });
      fig.label(under(42), '\\det', { prefer: 'e', r: 7, pin: true });
      fig.handle({
        at: s => plot.at([s.tr, s.det], s),
        /* The point sets trace and determinant. The difference a - d and the entry b stay as they are. */
        to(p, s) {
          const q = plot.back(p, s);
          const tr = snapTo(clamp(q[0], -4, 4), 0.5);
          const det = snapTo(clamp(q[1], -2.5, 5.5), 0.5);
          const gap = s.a - s.d;
          const b = Math.abs(s.b) < 0.2 ? 1 : s.b;
          const [a, d] = [(tr + gap) / 2, (tr - gap) / 2];
          return { a, d, b, c: (a * d - det) / b };
        },
        step: 0.5 * 5 / 9.2, hue: 'ink', name: 'Trace and determinant', valueText: s => `trace ${txt(s.tr)}, determinant ${txt(s.det)}, ${s.kinds} eigenvalues`
      });
    }
  });

  /* ---------- One system, two pictures ---------- */
  const SYSTEMS = {
    one: { row: [1, 2], value: 4 },
    none: { row: [-2, 1], value: 1 },
    many: { row: [-2, 1], value: -3 }
  };
  W.register({
    id: 'linear.row-picture',
    title: 'One system, two pictures',
    tags: ['linear algebra', 'system', 'linear combination', 'linear-algebra::solving-linear-systems'],
    params: {
      x: { default: 1, min: -2, max: 5, step: 0.25 }, y: { default: 2, min: -3, max: 4, step: 0.25 },
      system: { default: 'one', options: ['one', 'none', 'many'], label: 'Number of solutions' }
    },
    /* On a phone the two panes are wide and low, so both fit on the screen with the controls. */
    ...TWIN,
    view: w => (w < 480 ? { x: [0, 5], y: [0, 6.5] } : TWIN.view(w)), height: w => (w < 480 ? Math.round(Math.min(424, w * 1.3)) : TWIN.height(w)),
    derive(s) {
      const { row, value } = SYSTEMS[s.system] || SYSTEMS.one;
      const first = 2 * s.x - s.y;
      const second = row[0] * s.x + row[1] * s.y;
      return { row, value, first, second, end: [first, second], goal: [3, value], ok1: Math.abs(first - 3) < 1e-6, ok2: Math.abs(second - value) < 1e-6, solved: Math.abs(first - 3) + Math.abs(second - value) < 1e-6, gap: Math.hypot(first - 3, second - value) };
    },
    controls: [{ type: 'segmented', key: 'system', label: 'Solutions', animate: null, options: [{ value: 'one', label: 'One' }, { value: 'none', label: 'None' }, { value: 'many', label: 'Infinitely many' }] }],
    readout: [
      { label: '$2x - y = 3$', value: s => `${s.ok1 ? 'holds' : `gives ${txt(s.first)}`}`, hue: 'cobalt' },
      { label: 'Second equation', value: s => `$${linearTex(s.row[0], s.row[1])} = ${num(s.value)}$ ${s.ok2 ? 'holds' : `gives ${txt(s.second)}`}`, hue: 'persimmon' }
    ],
    describe: s => `The point is x = ${txt(s.x)}, y = ${txt(s.y)}. The first equation gives ${txt(s.first)} and needs 3. The second gives ${txt(s.second)} and needs ${txt(s.value)}. In the column picture the path ends at ${pairText(s.end)} and the target is ${pairText(s.goal)}. ${s.solved ? 'The point solves the system.' : ''}`,
    goals: {
      solve: { prompt: 'Move the point until both equations hold.', check: s => s.solved, solution: s => (s.system === 'none' ? { system: 'one', x: 2, y: 1 } : { x: 2, y: 1 }) },
      'another-solution': { prompt: 'In the system with infinitely many solutions, find one that does not have $x = 2$.', check: s => s.system === 'many' && s.solved && Math.abs(s.x - 2) > 0.2, solution: { system: 'many', x: 1, y: -1 } },
      parallel: { prompt: 'Choose the system without a solution and satisfy its first equation.', check: s => s.system === 'none' && s.ok1, solution: { system: 'none', x: 2, y: 1 } }
    },
    build(fig) {
      const wide = () => (fig.narrow ? [-4.6, 7.8] : [-2.4, 5.4]);
      const rows = pane(fig, { box: (s, f) => (f.narrow ? [0, 3.35, 5, 6.5] : FIRST(s, f)), x: wide, y: [-3.2, 4.6], grid: [1, 1], title: 'Rows: two lines' });
      const cols = pane(fig, { box: (s, f) => (f.narrow ? [0, 0, 5, 3.15] : SECOND(s, f)), x: () => (fig.narrow ? [-6.4, 10.3] : [-5, 8]), y: () => (fig.narrow ? [-3.5, 7] : [-6, 7]), grid: [1, 1], title: 'Columns: one path' });
      const solved = s => s.solved;
      rows.curve(x => 2 * x - 3, wide, { hue: 'cobalt', width: s => (s.ok1 ? 5 : 3) });
      const other = (x, s) => (s.value - s.row[0] * x) / s.row[1];
      rows.curve(other, wide, { hue: 'persimmon', width: s => (s.ok2 ? 5 : 3), dash: s => (s.system === 'many' ? '10 10' : null) });
      fig.label(rows.on([0.35, -2.3]), '2x - y = 3', { hue: 'cobalt', size: 'sm', prefer: 'e' });
      fig.label(rows.on(s => (s.system === 'one' ? [3.9, other(3.9, s)] : s.system === 'none' ? [0.9, 2.8] : [3.4, 3.8])), s => `${linearTex(s.row[0], s.row[1])} = ${num(s.value)}`, facing(fig, s => (s.system === 'one' ? 'n' : 'w'), { hue: 'persimmon', size: 'sm' }));
      /* The coordinates of the point are the amounts of the two columns. */
      rows.clip(fig.segment(rows.on(O), rows.on(s => [s.x, 0]), { hue: E2, width: 8, opacity: 0.55 }));
      rows.clip(fig.segment(rows.on(s => [s.x, 0]), rows.on(s => [s.x, s.y]), { hue: IMAGE, width: 8, opacity: 0.55 }));
      fig.handle({
        at: s => rows.at([s.x, s.y], s),
        to(p, s) { const q = rows.back(p, s); return { x: snapTo(q[0], 0.25), y: snapTo(q[1], 0.25) }; },
        hue: 'ink', name: 'Point x, y', step: 0.13, label: { tex: s => pairTex([s.x, s.y]), hue: 'ink' }, valueText: s => `x ${txt(s.x)}, y ${txt(s.y)}`
      });

      const c1 = s => [2, s.row[0]];
      const c2 = s => [-1, s.row[1]];
      cols.clip(fig.line(cols.on(O), cols.on(c1), { hue: 'muted', stroke: 'muted', width: 1.75, dash: '3 7', show: s => s.system !== 'one' }));
      cols.clip(fig.segment(cols.on(O), cols.on(s => mul(c1(s), s.x)), { hue: E2, width: 9, opacity: 0.4 }));
      cols.clip(fig.segment(cols.on(s => mul(c1(s), s.x)), cols.on(s => s.end), { hue: IMAGE, width: 9, opacity: 0.4 }));
      cols.clip(fig.vector(cols.on(O), cols.on(c1), { hue: E2, width: 3.5 }));
      cols.clip(fig.vector(cols.on(s => mul(c1(s), s.x)), cols.on(s => add(mul(c1(s), s.x), c2(s))), { hue: IMAGE, width: 3.5 }));
      fig.label(cols.on(s => mul(c1(s), s.x / 2)), s => `${num(s.x)}\\begin{pmatrix}2\\\\${num(s.row[0])}\\end{pmatrix}`, { hue: E2, size: 'sm', prefer: 'se', r: 12, show: s => Math.abs(s.x) > 0.6 && norm(mul(c1(s), s.x)) < 8, optional: true });
      fig.label(cols.on(s => add(mul(c1(s), s.x), mul(c2(s), s.y / 2))), s => `${num(s.y)}\\begin{pmatrix}-1\\\\${num(s.row[1])}\\end{pmatrix}`, { hue: IMAGE, size: 'sm', prefer: 'w', r: 12, show: s => Math.abs(s.y) > 0.6 && Math.abs(s.end[1]) < 6.5 && Math.abs(s.end[0]) < 6.5, optional: true });
      fig.circle(cols.on(s => s.goal), () => fig.len(13), { hue: 'marigold', fill: s => (solved(s) ? 'solid' : 'soft'), stroke: 'ink', width: 2.5, key: true });
      cols.clip(fig.point(cols.on(s => s.end), { r: 6.5, fill: 'ink' }));
      fig.point(cols.on(O), { r: 4 });
    }
  });

  /* ---------- What the arrows can reach ---------- */
  const SPAN = [['ux', 'uy', 'u', E1], ['vx', 'vy', 'v', E2], ['wx', 'wy', 'w', 'cobalt']];
  W.register({
    id: 'linear.span',
    title: 'What the arrows can reach',
    tags: ['linear algebra', 'vectors', 'span', 'independence', 'linear-algebra::vectors-span-independence', 'linear-algebra::subspaces-rank-nullity'],
    params: {
      ux: { default: 2, min: -4, max: 4, step: 0.5 }, uy: { default: 0.5, min: -3, max: 3, step: 0.5 },
      vx: { default: -0.5, min: -4, max: 4, step: 0.5 }, vy: { default: 1.5, min: -3, max: 3, step: 0.5 },
      wx: { default: 2.5, min: -4, max: 4, step: 0.5 }, wy: { default: -1.5, min: -3, max: 3, step: 0.5 },
      count: { default: 2, min: 1, max: 3, step: 1, discrete: true, label: 'Arrows' },
      kind: { default: true, label: 'Say whether the arrows are independent' }
    },
    view: { x: [-4.8, 4.8], y: [-3.5, 3.5] }, equal: true, pad: 8, maxHeight: 460,
    derive(s) {
      const list = SPAN.slice(0, s.count).map(r => [s[r[0]], s[r[1]]]);
      const live = list.filter(p => norm(p) > 1e-9);
      const flat = live.every(p => Math.abs(cross(p, live[0])) < 1e-9);
      const rank = !live.length ? 0 : flat ? 1 : 2;
      const det = cross([s.ux, s.uy], [s.vx, s.vy]);
      const w = [s.wx, s.wy];
      return {
        list, rank, zero: list.length - live.length, independent: rank === s.count, line: live[0] || [1, 0],
        mixOfW: s.count === 3 && Math.abs(det) > 1e-9 ? [cross(w, [s.vx, s.vy]) / det, cross([s.ux, s.uy], w) / det] : null
      };
    },
    controls: [{ type: 'segmented', key: 'count', label: 'Arrows', options: [{ value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' }] }],
    readout: [
      { label: 'Reach', value: s => ['only the origin', 'a line', 'the whole plane'][s.rank], hue: IMAGE },
      { label: 'Arrows', value: s => (s.independent ? 'independent' : 'dependent'), show: s => s.kind }
    ],
    describe: s => `${s.count} arrow${s.count > 1 ? 's' : ''} from the origin: ${s.list.map(p => pairText(p)).join(', ')}. Their combinations fill ${['only the origin', 'one line', 'the whole plane'][s.rank]}.${!s.kind ? '' : ` The arrows are ${s.independent ? 'independent' : 'dependent: at least one of them adds nothing new'}.`}${s.mixOfW ? ` The third arrow equals ${txt(s.mixOfW[0])} u plus ${txt(s.mixOfW[1])} v.` : ''}`,
    goals: {
      collapse: { prompt: 'Turn the arrows until together they reach only one line.', check: s => s.count >= 2 && s.rank === 1 && s.zero === 0, solution: s => Object.assign({ ux: 2, uy: 0.5, vx: -2, vy: -0.5 }, s.count === 1 ? { count: 2 } : {}, s.count === 3 ? { wx: 4, wy: 1 } : {}) },
      'one-too-many': { prompt: 'Use three arrows. Can they be independent in the plane?', check: s => s.count === 3 && s.rank === 2, solution: { count: 3, ux: 2, uy: 0.5, vx: -0.5, vy: 1.5, wx: 2.5, wy: -1.5 } },
      'line-with-one': { prompt: 'Reach exactly one line with as few arrows as possible.', check: s => s.count === 1 && s.rank === 1, solution: s => (s.ux || s.uy ? { count: 1 } : { count: 1, ux: 2, uy: 0.5 }) }
    },
    build(fig) {
      const full = fig.follow(s => (s.rank === 2 ? 1 : 0), 'glide');
      const thin = fig.follow(s => (s.rank === 1 ? 1 : 0), 'glide');
      fig.grid({ step: 1 });
      fig.rect(() => [fig.bounds.x[0], fig.bounds.y[0]], () => fig.bounds.x[1] - fig.bounds.x[0], () => fig.bounds.y[1] - fig.bounds.y[0], { hue: IMAGE, fill: true, stroke: 'none', round: 0, opacity: () => clamp(full(), 0, 1), layer: 'fill', optional: true });
      fig.line(O, s => s.line, { hue: IMAGE, width: 20, opacity: () => 0.3 * clamp(thin(), 0, 1), layer: 'fill', key: true });
      /* Whole-number combinations of the first two independent arrows. */
      fig.dots(s => {
        const out = [];
        const reach = 9;
        const inside = p => p[0] > fig.bounds.x[0] && p[0] < fig.bounds.x[1] && p[1] > fig.bounds.y[0] && p[1] < fig.bounds.y[1];
        const live = s.list.filter(p => norm(p) > 1e-9);
        const p = live[0];
        const q = s.rank === 2 ? live.find(r => Math.abs(cross(r, p)) > 1e-9) : live[1];
        if (!p) return out;
        for (let i = -reach; i <= reach; i++) {
          for (let j = q ? -reach : 0; j <= (q ? reach : 0); j++) {
            const at = add(mul(p, i), q ? mul(q, j) : O);
            if (inside(at)) out.push({ x: at[0], y: at[1], r: 3.6, hue: IMAGE });
          }
        }
        return out;
      }, { layer: 'fill' });
      /* The third arrow as a sum of the first two: a dashed path. */
      const elbow = s => (s.mixOfW ? mul([s.ux, s.uy], s.mixOfW[0]) : O);
      const third = s => s.count === 3 && !!s.mixOfW;
      fig.segment(O, elbow, { hue: E1, width: 9, opacity: 0.38, show: third });
      fig.segment(elbow, s => [s.wx, s.wy], { hue: E2, width: 9, opacity: 0.38, show: third });
      SPAN.forEach(([kx, ky, name, hue], i) => {
        const on = s => i < s.count;
        fig.vector(O, s => [s[kx], s[ky]], { hue, width: 4, label: { tex: `\\mathbf{${name}}`, priority: 4 }, labelAt: 0.7, labelSide: i ? 'left' : 'right', show: on });
        tipKnob(fig, kx, ky, { hue, name: `Arrow ${name}`, show: on });
      });
      fig.point(O, { r: 5 });
    }
  });

  /* ---------- Row operations keep the crossing ---------- */
  const ROWS = [[1, 1, 3], [3, -1, 5]];
  const SOLUTION = [2, 1];
  const mixRows = (p, q, k) => p.map((v, i) => v + k * q[i]);
  const rowTex = r => `${linearTex(Number(num(r[0])), Number(num(r[1])))} = ${num(r[2])}`;
  W.register({
    id: 'linear.elimination',
    title: 'Row operations keep the crossing',
    tags: ['linear algebra', 'elimination', 'system', 'pivot', 'linear-algebra::solving-linear-systems', 'precalculus::systems-matrices'],
    params: {
      k: { default: 0, min: -4, max: 4, step: 0.25, label: 'Multiple of row 1 added to row 2' },
      m: { default: 0, min: -1, max: 1, step: 0.05, label: 'Multiple of row 2 added to row 1' }
    },
    view: { x: [-2.4, 6.4], y: [-2.1, 4.1] }, equal: true, pad: 8, maxHeight: 470,
    derive(s) {
      const second = mixRows(ROWS[1], ROWS[0], s.k);
      const first = mixRows(ROWS[0], second, s.m);
      const zero = v => Math.abs(v) < 1e-9;
      return { first, second, pivot2: second[1], eliminated: zero(second[0]), solvedX: zero(first[1]), diagonal: zero(second[0]) && zero(first[1]) };
    },
    controls: [
      { type: 'slider', key: 'k', label: '$R_2 + k R_1$', hue: 'persimmon' },
      { type: 'slider', key: 'm', label: '$R_1 + m R_2$', hue: 'cobalt' }
    ],
    readout: [
      { label: 'Row 1', value: s => `$${rowTex(s.first)}$`, hue: 'cobalt' },
      { label: 'Row 2', value: s => `$${rowTex(s.second)}$`, hue: 'persimmon' }
    ],
    describe: s => `Two lines cross at (2, 1). Row 1 reads ${rowTex(s.first)}. Row 2 reads ${rowTex(s.second)}. ${s.diagonal ? 'Each row now holds one unknown, so the solution can be read off: x is 2 and y is 1.' : s.eliminated ? 'Row 2 no longer contains x, so its line is horizontal and gives y.' : 'Adding a multiple of one row to the other turns a line about the crossing.'}`,
    goals: {
      eliminate: { prompt: 'Turn the second line until its equation contains no $x$.', check: s => s.eliminated, solution: { k: -3 } },
      diagonal: { prompt: 'Leave one unknown in each row.', check: s => s.diagonal, solution: { k: -3, m: 0.25 } },
      'other-way': { prompt: 'Eliminate $y$ from row 2 instead.', check: s => Math.abs(s.second[1]) < 1e-9, solution: { k: 1 } }
    },
    build(fig) {
      const heading = r => unit([-r[1], r[0]]);
      const along = (row, r) => s => add(SOLUTION, mul(heading(s[row]), r));
      const arm = () => (fig.narrow ? 1.9 : 2.3);
      fig.grid({ step: 1 });
      fig.axes({ step: 1, xLabel: 'x', yLabel: 'y' });
      ROWS.forEach((r, i) => fig.line(SOLUTION, add(SOLUTION, heading(r)), { hue: i ? 'persimmon' : 'cobalt', width: 2, dash: '3 8', opacity: 0.55 }));
      fig.segment(SOLUTION, [0, 1], { hue: 'persimmon', width: 9, opacity: 0.32, show: s => s.eliminated });
      fig.segment(SOLUTION, [2, 0], { hue: 'cobalt', width: 9, opacity: 0.32, show: s => s.solvedX });
      fig.line(SOLUTION, along('first', 1), { hue: 'cobalt', width: s => (s.solvedX ? 5 : 3.5), key: true });
      fig.line(SOLUTION, along('second', 1), { hue: 'persimmon', width: s => (s.eliminated ? 5 : 3.5), key: true });
      fig.label(along('first', -2.1), s => rowTex(s.first), facing(fig, s => { const h = heading(s.first); return Math.atan2(h[0], -h[1]); }, { hue: 'cobalt', r: 11, priority: 3 }));
      fig.label(along('second', -2.1), s => rowTex(s.second), facing(fig, s => { const h = heading(s.second); return Math.atan2(-h[0], h[1]); }, { hue: 'persimmon', r: 11, priority: 3 }));
      fig.point(SOLUTION, { r: 8, hue: 'marigold', stroke: 'ink', width: 2.5, label: { tex: '(2,\\, 1)', hue: 'ink', prefer: 'e', r: 14, priority: 2 } });
      fig.handle({
        at: s => add(SOLUTION, mul(heading(s.second), arm())),
        to(p, s) { const d = sub(p, SOLUTION); const b = d[0] + d[1]; return { k: Math.abs(b) < 1e-6 ? s.k : clamp((d[1] - 3 * d[0]) / b, -4, 4) }; },
        key: 'k', snap: 0.25, step: 0.25, hue: 'persimmon', name: 'Turn row 2', valueText: s => `k is ${txt(s.k)}, row 2 is ${rowTex(s.second)}`
      });
      fig.handle({
        at: s => add(SOLUTION, mul(heading(s.first), arm())),
        to(p, s) { const d = sub(p, SOLUTION); const b = s.second[0] * d[0] + s.second[1] * d[1]; return { m: Math.abs(b) < 1e-6 ? s.m : clamp(-(d[0] + d[1]) / b, -1, 1) }; },
        key: 'm', snap: 0.05, step: 0.05, hue: 'cobalt', name: 'Turn row 1', valueText: s => `m is ${txt(s.m)}, row 1 is ${rowTex(s.first)}`
      });
    }
  });

  /* ---------- A map that loses a direction ---------- */
  const LOSSY = { 0: [0, 0, 0, 0], 1: [0.5, 0.5, 0.25, 0.25], 2: [0.5, -0.5, 0.5, 0.5] };
  const RING = [-1, -0.5];
  W.register({
    id: 'linear.null-image',
    title: 'A map that loses a direction',
    tags: ['linear algebra', 'kernel', 'image', 'rank', 'nullity', 'linear-algebra::subspaces-rank-nullity'],
    params: {
      px: { default: 1.5, min: -2.75, max: 2.75, step: 0.25 }, py: { default: 1, min: -2.75, max: 2.75, step: 0.25 },
      rank: { default: 1, min: 0, max: 2, step: 1, discrete: true, label: 'Rank of the map' },
      words: { default: true, label: 'Name the kernel, the image, and the rank. Without the names, the lost line appears only once it is found' },
      ring: { default: true, label: 'Show the target ring' }
    },
    ...TWIN,
    derive(s) {
      const [a, b, c, d] = LOSSY[s.rank];
      const out = [a * s.px + b * s.py, c * s.px + d * s.py];
      return { m: LOSSY[s.rank], input: [s.px, s.py], out, nullity: 2 - s.rank, lost: norm(out) < 1e-9 && Math.hypot(s.px, s.py) > 0.2, hit: norm(sub(out, RING)) < 0.01 };
    },
    controls: [{ type: 'segmented', key: 'rank', label: 'Rank', options: [{ value: 0, label: '0' }, { value: 1, label: '1' }, { value: 2, label: '2' }] }],
    readout: [
      { label: 'Kernel', value: s => ['a point', 'a line', 'the plane'][s.nullity], hue: 'persimmon', show: s => s.words },
      { label: 'Image', value: s => ['a point', 'a line', 'the plane'][s.rank], hue: 'teal', show: s => s.words },
      { label: 'Rank + nullity', value: s => `${s.rank} + ${s.nullity} = 2`, show: s => s.words },
      { label: 'Input', value: s => `$\\mathbf{x} = ${pairTex(s.input)}$`, hue: 'cobalt', show: s => !s.words },
      { label: 'Output', value: s => `$A\\mathbf{x} = ${pairTex(s.out)}$`, hue: 'cobalt', show: s => !s.words }
    ],
    describe: s => !s.words ? `The input ${pairText(s.input)} goes to the output ${pairText(s.out)}.${s.rank === 1 ? ' All outputs lie on the line through (2, 1).' : ''}` : `The input ${pairText(s.input)} goes to ${pairText(s.out)}. The map has rank ${s.rank}. Its kernel is ${['only the origin', 'the line through (1, −1)', 'the whole plane'][s.nullity]} and its image is ${['only the origin', 'the line through (2, 1)', 'the whole plane'][s.rank]}. ${s.rank === 1 ? 'Every input on one dashed line has the same output.' : ''}`,
    goals: {
      kernel: { prompt: 'With the rank-one map, find an input different from zero whose output is zero.', check: s => s.rank === 1 && s.lost, solution: { rank: 1, px: 1.5, py: -1.5 } },
      ring: { prompt: 'Find an input that lands on the ring.', check: s => s.hit, solution: { rank: 1, px: -1.5, py: -0.5 } },
      'only-zero': { prompt: 'Choose the map whose kernel contains only the origin.', check: s => s.rank === 2, solution: { rank: 2 } }
    },
    build(fig) {
      const left = pane(fig, { box: FIRST, x: [-3.2, 3.2], y: [-3.2, 3.2], title: 'Inputs' });
      const right = pane(fig, { box: SECOND, x: [-3.2, 3.2], y: [-3.2, 3.2], title: 'Outputs' });
      const fold = fig.follow(s => s.m, 'settle');
      const send = p => { const m = fold(); return [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]]; };
      const whole = side => s => { const b = side.box(s); return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; };
      left.clip(fig.polygon(whole(left), { hue: 'persimmon', fill: true, stroke: 'none', layer: 'back', show: s => s.nullity === 2 }));
      right.clip(fig.polygon(whole(right), { hue: 'teal', fill: true, stroke: 'none', layer: 'back', show: s => s.rank === 2 }));
      left.clip(fig.line(left.on(O), left.on([1, -1]), { hue: 'persimmon', width: 14, opacity: 0.35, show: s => s.nullity === 1 && (s.words || s.lost), layer: 'fill' }));
      right.clip(fig.line(right.on(O), right.on([2, 1]), { hue: 'teal', width: 14, opacity: 0.35, show: s => s.rank === 1, layer: 'fill' }));
      left.clip(fig.line(left.on(s => s.input), left.on(s => add(s.input, [1, -1])), { hue: 'cobalt', width: 2.25, dash: '7 6', show: s => s.words && s.rank === 1 }));

      const lattice = [];
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) lattice.push([i, j]);
      const together = (p, s) => s.words && s.rank === 1 && Math.abs(p[0] + p[1] - s.px - s.py) < 0.01;
      fig.dots(s => lattice.map(p => { const q = left.at(p, s); return { x: q[0], y: q[1], r: together(p, s) ? 6 : 4, hue: together(p, s) ? 'cobalt' : 'muted' }; }), { layer: 'main' });
      fig.dots(s => lattice.map(p => { const q = right.at(send(p), s); return { x: q[0], y: q[1], r: 4, hue: 'muted' }; }), { layer: 'main' });
      fig.label(left.on([1.75, -1.75]), s => (s.words ? '\\text{kernel}' : '\\text{sent to } \\mathbf{0}'), { hue: 'persimmon', prefer: 'ne', r: 12, show: s => s.nullity === 1 && (s.words || s.lost) });
      fig.label(right.on([1.7, 0.85]), s => (s.words ? '\\text{image}' : '\\text{all outputs}'), { hue: 'teal', prefer: 'nw', r: 12, show: s => s.rank === 1 });
      fig.circle(right.on(RING), () => fig.len(12), { fill: s => (s.hit ? 'marigold' : 'paper'), stroke: 'ink', width: 2.5, show: s => s.ring && s.words && s.rank > 0 });
      fig.vector(right.on(O), right.on(() => send([fig.state.px, fig.state.py])), { hue: 'cobalt', width: 4 });
      fig.point(right.on(() => send([fig.state.px, fig.state.py])), { hue: 'cobalt', r: 7, key: true, label: { tex: 'A\\mathbf{x}', priority: 4, r: 14 } });
      fig.vector(left.on(O), left.on(s => s.input), { hue: 'cobalt', width: 4 });
      const unitStep = 0.25 * 5 / 6.4;
      fig.handle({
        at: s => left.at(s.input, s),
        to(p, s) { const q = left.back(p, s); return { px: snapTo(q[0], 0.25), py: snapTo(q[1], 0.25) }; },
        step: unitStep, hue: 'cobalt', label: { tex: '\\mathbf{x}', hue: 'cobalt' }, name: 'Input x', valueText: s => `input ${pairText(s.input)}, output ${pairText(s.out)}`
      });
      fig.label(left.on([-3.2, -3.2]), s => `A = ${matrixTex(...s.m)}`, { size: 'sm', prefer: 'ne', pin: true, r: 10, priority: 5 });
    }
  });

  /* ---------- Least squares: the residual meets the line at a right angle ---------- */
  W.register({
    id: 'linear.least-squares',
    title: 'The best fit is a shadow',
    tags: ['linear algebra', 'least squares', 'projection', 'regression', 'linear-algebra::orthogonality-least-squares'],
    params: {
      m: { default: 0.3, min: -0.2, max: 1.6, step: 0.05, label: 'Slope' },
      y1: { default: 2, min: 0, max: 3, step: 0.5, label: 'Measurement at 1' }, y2: { default: 1, min: 0, max: 3, step: 0.5, label: 'Measurement at 2' }
    },
    ...TWIN,
    derive(s) {
      const b = [s.y1, s.y2];
      const a = [1, 2];
      const best = dot(a, b) / dot(a, a);
      const fit = mul(a, s.m);
      const rest = sub(b, fit);
      const size = norm(rest);
      return { b, best, fit, rest, error: dot(rest, rest), least: dot(b, b) - best * dot(a, b), angle: size < 1e-9 ? 90 : lineAngle(rest, a), off: Math.abs(s.m - best) };
    },
    controls: [{ type: 'slider', key: 'm', label: 'Slope $m$', hue: 'cobalt' }],
    readout: [
      { label: 'Squared error', value: s => `$${paren(s.rest[0])}^2 + ${paren(s.rest[1])}^2 = ${num(s.error)}$`, hue: 'persimmon' },
      { label: 'Angle', value: s => `${txt(s.angle, 0)}°` }
    ],
    describe: s => `Data points (1, ${txt(s.y1)}) and (2, ${txt(s.y2)}) with the line y = ${txt(s.m)} x. The residuals are ${txt(s.rest[0])} and ${txt(s.rest[1])}, with squared error ${txt(s.error)}. In measurement space the residual meets the line of possible fits at ${txt(s.angle, 0)} degrees.${s.off < 0.026 ? ` The least error, ${txt(s.least)}, occurs at slope ${txt(s.best)}.` : ''}`,
    goals: {
      'right-angle': { prompt: 'Slide the fit until the residual meets the line at a right angle.', check: s => s.off < 0.026, solution: s => (s.best <= 1.6 ? { m: s.best } : { y1: 2, y2: 1, m: 0.8 }) },
      'zero-error': { prompt: 'Move the measurements so that some line through the origin fits both exactly, and find that line.', check: s => s.error < 0.01 && norm(s.b) > 0.4, solution: { y1: 1, y2: 2, m: 1 } }
    },
    build(fig) {
      /* The room above 3 keeps a tip at the top clear of the titles. */
      const range = [-0.6, 4];
      const data = pane(fig, { box: FIRST, x: range, y: range, grid: [1, 1], title: 'Data and line' });
      const space = pane(fig, { box: SECOND, x: range, y: range, grid: [1, 1], title: 'Data as one arrow' });
      const best = s => s.off < 0.026;
      [0, 1].forEach(i => {
        const x = i + 1;
        const y = s => s.b[i];
        /* The square on each residual has the area that enters the error. */
        data.clip(fig.polygon(s => { const r = s.rest[i]; const side = (i ? 1 : -1) * Math.abs(r); return [[x, y(s)], [x, y(s) - r], [x + side, y(s) - r], [x + side, y(s)]].map(p => data.at(p, s)); }, { hue: 'persimmon', fill: true, stroke: 'none' }));
        fig.segment(data.on(s => [x, y(s)]), data.on(s => [x, s.m * x]), { hue: 'persimmon', width: 4 });
      });
      data.curve((x, s) => s.m * x, range, { hue: 'cobalt', width: 4 });
      [0, 1].forEach(i => fig.point(data.on(s => [i + 1, s.b[i]]), { r: 7.5, label: { tex: s => pairTex([i + 1, s.b[i]]), prefer: 'n' } }));
      fig.label(data.on(s => [2.9, 2.9 * s.m]), 'y = mx', { hue: 'cobalt', prefer: 's', r: 16 });

      space.clip(fig.line(space.on(O), space.on([1, 2]), { hue: 'cobalt', width: 3 }));
      fig.vector(space.on(O), space.on(s => s.fit), { hue: 'cobalt', width: 5 });
      fig.segment(space.on(s => s.fit), space.on(s => s.b), { hue: 'persimmon', width: 4, label: { tex: '\\mathbf{r}', priority: 3 }, key: true });
      fig.angle(space.on(s => s.b), space.on(s => s.fit), space.on(s => add(s.fit, [1, 2])), { hue: s => (best(s) ? 'jade' : 'persimmon'), r: 24, show: s => norm(s.rest) > 0.3, label: { tex: s => `${num(s.angle, 0)}^\\circ`, show: s => !best(s), optional: true } });
      fig.vector(space.on(O), space.on(s => s.b), { stroke: 'ink', hue: 'ink', width: 3.5, label: { tex: '\\mathbf{b}', hue: 'ink', priority: 4 }, labelAt: 0.6, labelSide: 'right' });
      fig.label(space.on([1.5, 3]), 'm\\,(1,\\,2)', { hue: 'cobalt', prefer: 'e', r: 10 });
      const slope = { key: 'm', snap: 0.05, step: 0.05, hue: 'cobalt', valueText: s => `slope ${txt(s.m)}, squared error ${txt(s.error)}` };
      fig.handle(Object.assign({}, slope, { at: s => data.at([2.9, 2.9 * s.m], s), to: (p, s) => ({ m: data.back(p, s)[1] / 2.9 }), name: 'Slope of the line', show: s => s.m < 1.12 }));
      fig.handle(Object.assign({}, slope, { at: s => space.at(s.fit, s), to: (p, s) => ({ m: dot(space.back(p, s), [1, 2]) / 5 }), name: 'Fitted values' }));
      fig.handle({
        at: s => space.at(s.b, s),
        to(p, s) { const q = space.back(p, s); return { y1: snapTo(q[0], 0.5), y2: snapTo(q[1], 0.5) }; },
        step: 0.5 * 5 / 4, hue: 'ink', name: 'Measurements', valueText: s => `measurements ${txt(s.y1)} and ${txt(s.y2)}`
      });
    }
  });

  /* ---------- Rotate, stretch, rotate ---------- */
  const spin = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  /* The point reached from p at stage t of A = U S V^T: 0 to 1 turns V back, 1 to 2 stretches, 2 to 3 turns by U. */
  function svdStage(s, p) {
    const q = spin(p, -s.va * DEG * clamp(s.stage, 0, 1));
    const k = clamp(s.stage - 1, 0, 1);
    return spin([q[0] * lerp(1, s.s1, k), q[1] * lerp(1, s.s2, k)], s.ua * DEG * clamp(s.stage - 2, 0, 1));
  }
  W.register({
    id: 'linear.svd-2d',
    title: 'Rotate, stretch, rotate',
    tags: ['linear algebra', 'singular values', 'svd', 'ellipse', 'linear-algebra::symmetric-matrices-svd'],
    params: {
      stage: { default: 0, min: 0, max: 3, label: 'Stage' },
      s1: { default: 2.5, min: 0, max: 3.4, step: 0.1, label: 'First singular value' }, s2: { default: 1, min: 0, max: 2.6, step: 0.1, label: 'Second singular value' },
      va: { default: 40, min: -90, max: 90, step: 5, label: 'Direction of the first input axis' }, ua: { default: 25, min: -90, max: 90, step: 5, label: 'Direction of the first output axis' },
      names: { default: true, label: 'Write the matrix factors and the names of the arrows' }
    },
    view: { x: [-4, 4], y: [-2.9, 2.9] }, equal: true, pad: 8, maxHeight: 460,
    derive(s) {
      const full = Object.assign({}, s, { stage: 3 });
      const [p, q] = [svdStage(full, [1, 0]), svdStage(full, [0, 1])];
      return {
        a: p[0], c: p[1], b: q[0], d: q[1], area: s.s1 * s.s2, step: Math.round(s.stage), settled: Math.abs(s.stage - Math.round(s.stage)) < 0.01,
        one: svdStage(s, polar(1, s.va * DEG)), two: svdStage(s, polar(1, s.va * DEG + Math.PI / 2)), rank: (s.s1 > 1e-9 ? 1 : 0) + (s.s2 > 1e-9 ? 1 : 0)
      };
    },
    controls: [{ type: 'segmented', key: 'stage', label: 'Stage', hideLabel: true, animate: { stiffness: 40, damping: 12.7 }, options: [{ value: 0, label: 'Circle' }, { value: 1, label: 'Rotate' }, { value: 2, label: 'Stretch' }, { value: 3, label: 'Rotate' }] }],
    readout: [
      { label: 'Singular values', value: s => `${txt(s.s1)} and ${txt(s.s2)}`, show: s => s.names },
      { label: 'Area factor', value: s => `$${num(s.s1)} \\cdot ${num(s.s2)} = ${num(s.area)}$`, hue: IMAGE }
    ],
    describe: s => `${['The unit circle with two perpendicular arrows.', 'The circle after the first rotation. The arrows lie on the axes.', 'The circle stretched along the axes into an ellipse.', 'The ellipse after the second rotation. This is the image under the whole matrix.'][s.step]} The stretch factors are ${txt(s.s1)} and ${txt(s.s2)}, so area is multiplied by ${txt(s.area)}. The arrows stay perpendicular at every stage.`,
    goals: {
      finish: { prompt: 'Go through all three moves and reach the final ellipse.', goal: { state: 'stage', near: 3, tolerance: 0.02 }, solution: { stage: 3 } },
      'same-area': { prompt: 'Change the shape of the circle but keep its area.', check: s => s.stage > 1.98 && Math.abs(s.area - 1) < 0.06 && s.s1 - s.s2 > 0.2, solution: { stage: 2, s1: 2, s2: 0.5 } },
      flat: { prompt: 'Make the matrix lose a dimension.', check: s => s.stage > 1.98 && s.s2 < 0.01 && s.s1 > 0.2, solution: s => (s.s1 > 0.5 ? { stage: 2, s2: 0 } : { stage: 2, s1: 2.5, s2: 0 }) }
    },
    build(fig) {
      const names = [['\\mathbf{v}_1', '\\mathbf{v}_2'], ['\\mathbf{e}_1', '\\mathbf{e}_2'], ['\\sigma_1\\mathbf{e}_1', '\\sigma_2\\mathbf{e}_2'], ['\\sigma_1\\mathbf{u}_1', '\\sigma_2\\mathbf{u}_2']];
      const at = k => s => s.settled && s.step === k;
      fig.grid({ step: 1 });
      fig.axes({ step: 1, numbers: false });
      fig.circle(O, 1, { stroke: 'muted', width: 1.75, dash: '5 6' });
      fig.parametric((t, s) => svdStage(s, polar(1, t)), [0, TAU], { hue: IMAGE, fill: true, stroke: 'hue', width: 3, closed: true, key: true });
      /* Beads show where each point of the circle goes. */
      fig.dots(s => Array.from({ length: 24 }, (_, i) => { const p = svdStage(s, polar(1, i * TAU / 24 + s.va * DEG)); return { x: p[0], y: p[1], r: 3.6, hue: IMAGE }; }));
      [['one', E1], ['two', E2]].forEach(([key, hue], i) => {
        fig.vector(O, s => s[key], { hue, width: 4.5, label: { tex: s => (s.names ? names[s.step][i] : num(s.step < 2 ? 1 : i ? s.s2 : s.s1)), priority: 4 }, labelAt: 0.55, labelSide: i ? 'left' : 'right' });
      });
      fig.angle(s => s.one, O, s => s.two, { fill: false, stroke: 'ink', width: 1.75, r: 20, show: s => norm(s.two) > 0.35 && norm(s.one) > 0.35 });
      corner(fig, s => ['I', 'V^{\\mathsf T}', '\\Sigma V^{\\mathsf T}', `U\\Sigma V^{\\mathsf T} = ${matrixTex(s.a, s.b, s.c, s.d)}`][s.step], { show: s => s.names });
      const lead = () => fig.len(15);
      const turn = (key, stage, name, size) => fig.handle({
        at: s => polar(size(s) + lead(), s[key] * DEG),
        to: p => { let a = Math.atan2(p[1], p[0]) / DEG; if (a > 90) a -= 180; if (a < -90) a += 180; return { [key]: a }; },
        key, snap: 5, step: 5, hue: E1, name, show: at(stage), valueText: s => `${txt(s[key], 0)} degrees`
      });
      turn('va', 0, 'Direction of v1', () => 1);
      turn('ua', 3, 'Direction of u1', s => s.s1);
      fig.handle({ at: s => [s.s1 + lead(), 0], to: (p, s) => ({ s1: Math.max(s.s2, p[0] - lead()) }), key: 's1', snap: 0.1, step: 0.1, hue: E1, name: 'First singular value', show: at(2) });
      fig.handle({ at: s => [0, s.s2 + lead()], to: (p, s) => ({ s2: Math.min(s.s1, p[1] - lead()) }), key: 's2', snap: 0.1, step: 0.1, hue: E2, name: 'Second singular value', show: at(2) });
    }
  });

  /* ---------- Apply the same matrix again and again ---------- */
  const AXIS1 = polar(1, 20 * DEG);
  const AXIS2 = polar(1, 105 * DEG);
  W.register({
    id: 'linear.power-iteration',
    title: 'Apply the same matrix again and again',
    tags: ['linear algebra', 'eigenvalue', 'stability', 'dynamical system', 'linear-algebra::eigenvalues-diagonalization'],
    params: {
      l1: { default: 1.1, min: -1.3, max: 1.3, step: 0.05, label: 'First eigenvalue' }, l2: { default: 0.6, min: -1.3, max: 1.3, step: 0.05, label: 'Second eigenvalue' },
      x0: { default: -1.5, min: -4, max: 4, step: 0.25 }, y0: { default: 2, min: -2.75, max: 2.75, step: 0.25 },
      n: { default: 2, min: 0, max: 24, step: 1, label: 'Steps' },
      rescale: { default: false, label: 'Rescale after each step' }
    },
    view: { x: [-4.4, 4.4], y: [-3.1, 3.1] }, equal: true, pad: 8, maxHeight: 460,
    derive(s) {
      const start = [s.x0, s.y0];
      const det = cross(AXIS1, AXIS2);
      const [c1, c2] = [cross(start, AXIS2) / det, cross(AXIS1, start) / det];
      const at = k => add(mul(AXIS1, c1 * Math.pow(s.l1, k)), mul(AXIS2, c2 * Math.pow(s.l2, k)));
      const count = Math.round(s.n);
      const trail = Array.from({ length: count + 1 }, (_, k) => at(k));
      const lead = Math.abs(s.l1) >= Math.abs(s.l2) ? 1 : 2;
      const end = trail[count];
      const top = Math.max(Math.abs(s.l1), Math.abs(s.l2));
      return {
        c1, c2, trail, lead, end, length: norm(end), top,
        off: norm(end) < 1e-12 ? 0 : lineAngle(end, lead === 1 ? AXIS1 : AXIS2),
        fate: top < 1 - 1e-9 ? 'every start dies out' : top > 1 + 1e-9 ? 'most starts grow' : 'most starts stay bounded'
      };
    },
    controls: [
      { type: 'stepper', key: 'n', label: 'Steps' },
      { type: 'toggle', key: 'rescale', label: 'Rescale after each step' },
      { type: 'slider', key: 'l1', label: '$\\lambda_1$', hue: E1 },
      { type: 'slider', key: 'l2', label: '$\\lambda_2$', hue: E2 }
    ],
    readout: [
      { label: 'Angle to the leading line', value: s => `${txt(s.off, 1)}°` },
      { label: 'Long run', value: s => s.fate }
    ],
    describe: s => `A start arrow ${pairText([s.x0, s.y0])} after ${s.trail.length - 1} steps has length ${txt(s.length)} and makes an angle of ${txt(s.off, 1)} degrees with the line of eigenvalue ${txt(s.lead === 1 ? s.l1 : s.l2)}. The eigenvalues are ${txt(s.l1)} and ${txt(s.l2)}. In the long run ${s.fate}.`,
    goals: {
      aligned: { prompt: 'Take steps until the arrow is within 1 degree of the leading line.', check: s => s.off < 1 && s.n >= 1 && Math.abs(s.c1) > 0.05 && Math.abs(s.c2) > 0.05, solution: { l1: 1.1, l2: 0.6, x0: -1.5, y0: 2, n: 12 } },
      decay: { prompt: 'Choose eigenvalues so that every start dies out, and check it with at least 8 steps.', check: s => s.top < 0.999 && s.n >= 8, solution: { l1: 0.8, l2: 0.6, n: 10 } },
      'weak-line': { prompt: 'Swap the roles: let $\\lambda_2$ lead.', check: s => s.lead === 2, solution: { l1: 0.5, l2: 1, n: 8 } },
      alternate: { prompt: 'Make the arrow jump from side to side of the origin.', check: s => (s.lead === 1 ? s.l1 : s.l2) < 0 && s.n >= 2, solution: { l1: -1.1, l2: 0.6, n: 6 } }
    },
    build(fig) {
      const shown = (p, s) => (s.rescale && norm(p) > 1e-12 ? mul(unit(p), 2.3) : p);
      const near = p => { const r = norm(p); return r > 9 ? mul(p, 9 / r) : p; };
      fig.grid({ step: 1 });
      fig.circle(O, 2.3, { stroke: 'muted', width: 1.75, dash: '5 6', show: s => s.rescale });
      [[AXIS1, E1, 'l1', 1], [AXIS2, E2, 'l2', 2]].forEach(([dir, hue, key, i]) => {
        fig.line(O, dir, { hue, width: s => (s.lead === i ? 6 : 2.5), opacity: s => (s.lead === i ? 0.4 : 0.55), dash: s => (s.lead === i ? null : '8 7') });
        fig.label(i === 1 ? mul(dir, -3.3) : mul(dir, -2.35), s => `\\lambda_${i} = ${num(s[key])}`, { hue, prefer: i === 1 ? 'n' : 'e', r: 12, priority: 3 });
      });
      fig.polyline(s => s.trail.map(p => near(shown(p, s))).concat(s.trail.length < 2 ? [near(shown(s.trail[0], s))] : []), { hue: 'cobalt', width: 2, opacity: 0.5 });
      fig.dots(s => s.trail.map((p, k) => { const q = near(shown(p, s)); const age = s.trail.length - 1 - k; return { x: q[0], y: q[1], r: Math.max(3, 6 - age * 0.35), hue: 'cobalt', opacity: Math.max(0.3, 1 - age * 0.09) }; }));
      const end = fig.follow(s => near(shown(s.end, s)), 'snap');
      fig.vector(O, () => end(), { hue: 'cobalt', width: 5, key: true, label: { tex: s => (s.trail.length > 1 ? `A^{${s.trail.length - 1}}\\mathbf{x}` : ''), priority: 4 } });
      fig.handle({ x: 'x0', y: 'y0', snap: 0.25, hue: 'cobalt', label: { tex: '\\mathbf{x}', hue: 'cobalt' }, name: 'Start x', valueText: s => `start ${pairText([s.x0, s.y0])}`, show: s => !s.rescale });
    }
  });

  /* ================= Functions of two variables ================= */
  /* Hills for the map widgets: height, gradient, contour levels, and the range used for tinting. */
  const bump = (x, y, h, cx, cy, w) => h * Math.exp(-((x - cx) * (x - cx) + (y - cy) * (y - cy)) / w);
  const PEAKS = [[2.4, -1.35, 0.25, 1.5], [1.7, 1.55, -0.35, 1.0]];
  const LANDS = {
    hills: {
      label: 'Two hills', tex: 'f', levels: [0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1], range: [0, 2.6],
      f: (x, y) => PEAKS.reduce((sum, p) => sum + bump(x, y, ...p), 0),
      grad: (x, y) => PEAKS.reduce((g, p) => { const v = bump(x, y, ...p); return [g[0] - 2 * (x - p[1]) / p[3] * v, g[1] - 2 * (y - p[2]) / p[3] * v]; }, [0, 0])
    },
    bowl: { label: 'Bowl', levels: [0.2, 0.6, 1, 1.4, 1.8, 2.2, 2.6, 3], range: [0, 4], f: (x, y) => 0.2 * x * x + 0.4 * y * y, grad: (x, y) => [0.4 * x, 0.8 * y] },
    saddle: { label: 'Saddle', levels: [-1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5], range: [-1.6, 3.2], f: (x, y) => 0.25 * (x * x - y * y) + 0.6, grad: (x, y) => [0.5 * x, -0.5 * y] },
    ridge: { label: 'Ridge', levels: [-1.6, -0.8, 0, 0.8, 1.6, 2.1], range: [-2.4, 2.6], f: (x, y) => 2.2 - 0.8 * (y - 0.5 * x) * (y - 0.5 * x), grad: (x, y) => [0.8 * (y - 0.5 * x), -1.6 * (y - 0.5 * x)] }
  };
  const landOf = s => LANDS[s.land] || LANDS.hills;
  const landParam = { default: 'hills', options: Object.keys(LANDS), label: 'Surface' };
  const landControl = { type: 'segmented', key: 'land', label: 'Surface', hideLabel: true, animate: null, options: Object.keys(LANDS).map(value => ({ value, label: LANDS[value].label })) };
  /* Tint and contour lines of each surface. They are drawn once and only switched, so dragging stays smooth. */
  function terrain(fig, hue = 'teal') {
    const parts = [];
    Object.keys(LANDS).forEach(name => {
      const land = LANDS[name];
      const on = s => (LANDS[s.land] ? s.land : 'hills') === name;
      [fig.heat((x, y) => land.f(x, y), { hue, range: land.range, opacity: 0.42, frame: true }), fig.contour((x, y) => land.f(x, y), land.levels, { hue, width: 1.75, opacity: 0.8 })].forEach(api => parts.push([api.show(on), on]));
    });
    let last = fig.state.land;
    fig.on('change', s => { if (s.land !== last) { last = s.land; parts.forEach(([api, on]) => api.show(on)); } });
  }

  /* ---------- A contour map and the profile along a cut ---------- */
  W.register({
    id: 'multi.level-curves',
    title: 'A contour map and the walk across it',
    tags: ['multivariable', 'contour', 'level curve', 'calculus-3::partial-derivatives', 'calculus3::partial-derivatives'],
    params: {
      land: landParam,
      ax: { default: -2.6, min: -4.6, max: 4.6, step: 0.1 }, ay: { default: 1.4, min: -1.75, max: 1.75, step: 0.1 },
      bx: { default: 1, min: -4.6, max: 4.6, step: 0.1 }, by: { default: 1.4, min: -1.75, max: 1.75, step: 0.1 },
      t: { default: 0.4, min: 0, max: 1, step: 0.01, label: 'Walk' }
    },
    view: w => (w < 480 ? { x: [-3.2, 3.2], y: [-4.3, 2.1] } : { x: [-4.6, 4.6], y: [-4.3, 2.1] }), equal: true, pad: 0, maxHeight: 460,
    derive(s) {
      const land = landOf(s);
      const [a, b] = [[s.ax, s.ay], [s.bx, s.by]];
      const at = t => { const p = mix(a, b, t); return land.f(p[0], p[1]); };
      const N = 120;
      const profile = Array.from({ length: N + 1 }, (_, i) => at(i / N));
      const crossings = [];
      land.levels.forEach(level => profile.forEach((v, i) => {
        if (!i || (profile[i - 1] - level) * (v - level) > 0 || profile[i - 1] === v) return;
        crossings.push({ t: (i - 1 + (level - profile[i - 1]) / (v - profile[i - 1])) / N, level });
      }));
      const [low, high] = [Math.min(...profile), Math.max(...profile)];
      let tops = 0;
      profile.forEach((v, i) => { if (i && i < N && v > profile[i - 1] && v >= profile[i + 1]) tops += 1; });
      const length = norm(sub(b, a));
      return { a, b, profile, crossings, low, high, tops, length, spot: mix(a, b, s.t), height: at(s.t), slope: length > 1e-6 ? (at(Math.min(1, s.t + 1e-4)) - at(Math.max(0, s.t - 1e-4))) / ((Math.min(1, s.t + 1e-4) - Math.max(0, s.t - 1e-4)) * length) : 0 };
    },
    controls: [landControl, { type: 'slider', key: 't', label: 'Walk from A to B', format: v => `${Math.round(v * 100)}%`, hue: 'persimmon' }],
    readout: [
      { label: 'Height', value: s => txt(s.height), hue: 'persimmon' },
      { label: 'Slope along the walk', value: s => txt(s.slope) }
    ],
    describe: s => `A contour map with a straight walk from A ${pairText(s.a, 1)} to B ${pairText(s.b, 1)}. Heights along the walk run from ${txt(s.low)} to ${txt(s.high)} and the path crosses ${s.crossings.length} contour lines. At ${Math.round(s.t * 100)} percent of the way the height is ${txt(s.height)} and the slope is ${txt(s.slope)}.`,
    goals: {
      'both-tops': { prompt: 'Lay a walk over both hills, so that the profile has two tops above 1.5.', check: s => s.land === 'hills' && s.tops === 2 && twoTops(s.profile, 1.5), solution: { land: 'hills', ax: -2.5, ay: 0.25, bx: 2.5, by: -0.35 } },
      level: { prompt: 'Find a walk at least 2 long that stays almost level and higher than 1.', check: s => s.length >= 2 && s.high - s.low < 0.12 && s.low > 1, solution: { land: 'ridge', ax: -2.8, ay: -1.4, bx: 2.8, by: 1.4 } },
      'long-cross': { prompt: 'Cross at least ten contour lines in one walk.', check: s => s.crossings.length >= 10, solution: { land: 'hills', ax: -2.5, ay: 0.25, bx: 2.5, by: -0.35 } }
    },
    build(fig) {
      const FLOOR = -2.12;
      const left = () => fig.bounds.x[0] + (fig.narrow ? 0.3 : 0.5);
      const right = () => fig.bounds.x[1] - (fig.narrow ? 0.3 : 0.5);
      const scale = s => { const r = landOf(s).range; return [r[0], r[1]]; };
      const strip = (t, h, s) => { const [lo, hi] = scale(s); return [lerp(left(), right(), t), lerp(-4.1, -2.4, clamp((h - lo) / (hi - lo), -0.2, 1.1))]; };
      terrain(fig);
      fig.rect(() => [fig.bounds.x[0] - 1, -9], () => fig.bounds.x[1] - fig.bounds.x[0] + 2, 9 + FLOOR, { fill: 'paper', stroke: 'none', round: 0, layer: 'main', optional: true });
      fig.segment(() => [fig.bounds.x[0], FLOOR], () => [fig.bounds.x[1], FLOOR], { stroke: 'grid', width: 2 });

      /* The profile uses the same levels as the map: one crossing on the map is one crossing in the profile. */
      fig.custom(ctx => landOf(ctx.state).levels.map(level => {
        const [p, q] = [ctx.px(strip(0, level, ctx.state)), ctx.px(strip(1, level, ctx.state))];
        return ctx.el('path', { d: `M${p.join(' ')}L${q.join(' ')}`, hue: 'teal', stroke: 'hue', width: 1.25, opacity: 0.45 });
      }));
      fig.polygon(s => s.profile.map((h, i) => strip(i / 120, h, s)).concat([[right(), -4.25], [left(), -4.25]]), { hue: 'persimmon', fill: true, stroke: 'none' });
      fig.polyline(s => s.profile.map((h, i) => strip(i / 120, h, s)), { hue: 'persimmon', width: 3.5, key: true });
      fig.segment(s => s.a, s => s.b, { stroke: 'paper', width: 7 });
      fig.segment(s => s.a, s => s.b, { hue: 'persimmon', width: 3.5 });
      fig.dots(s => [].concat(...s.crossings.map(c => { const p = mix(s.a, s.b, c.t); const q = strip(c.t, c.level, s); return [{ x: p[0], y: p[1] }, { x: q[0], y: q[1] }]; })), { r: 4, fill: 'paper', hue: 'teal', stroke: 'hue', width: 2 });
      fig.segment(s => [strip(s.t, 0, s)[0], -4.25], s => strip(s.t, s.height, s), { hue: 'persimmon', width: 2, dash: '4 5' });
      fig.point(s => s.spot, { hue: 'persimmon', r: 7.5, key: true });
      fig.point(s => strip(s.t, s.height, s), { hue: 'persimmon', r: 7.5, label: { tex: s => num(s.height), priority: 3, prefer: 'n' } });
      fig.label(() => [left(), -4.08], '\\text{A}', { prefer: 'w', r: 4, hue: 'ink', size: 'sm', priority: 4 });
      fig.label(() => [right(), -4.08], '\\text{B}', { prefer: 'e', r: 4, hue: 'ink', size: 'sm', priority: 4 });
      const inside = p => [clamp(p[0], fig.bounds.x[0] + 0.3, fig.bounds.x[1] - 0.3), clamp(p[1], -1.75, 1.75)];
      [['ax', 'ay', 'A'], ['bx', 'by', 'B']].forEach(([x, y, name]) => fig.handle({
        x, y, snap: 0.1, constrain: inside, hue: 'ink', label: { tex: `\\text{${name}}`, hue: 'ink' }, name: `End ${name} of the walk`
      }));
    }
  });
  function twoTops(profile, above) {
    let count = 0;
    for (let i = 1; i < profile.length - 1; i++) if (profile[i] > profile[i - 1] && profile[i] >= profile[i + 1] && profile[i] > above) count += 1;
    return count === 2;
  }

  /* ---------- The gradient and the slope in any direction ---------- */
  W.register({
    id: 'multi.gradient',
    title: 'Which way is up, and how steep',
    tags: ['multivariable', 'gradient', 'directional derivative', 'contour', 'calculus-3::partial-derivatives', 'calculus3::partial-derivatives'],
    params: {
      land: landParam,
      x: { default: -0.35, min: -4, max: 4, step: 0.05 }, y: { default: 0.95, min: -2.4, max: 2.4, step: 0.05 },
      angle: { default: 155, min: -180, max: 180, step: 1, label: 'Direction' }
    },
    view: { x: [-3.7, 3.7], y: [-2.6, 2.6] }, equal: true, pad: 0, maxHeight: 460,
    derive(s) {
      const land = landOf(s);
      const g = land.grad(s.x, s.y);
      const u = polar(1, s.angle * DEG);
      const steep = norm(g);
      return { p: [s.x, s.y], height: land.f(s.x, s.y), g, u, steep, rate: dot(g, u), turn: steep < 1e-9 ? 0 : Math.abs(Math.atan2(cross(g, u), dot(g, u))) / DEG };
    },
    controls: [landControl, { type: 'slider', key: 'angle', label: 'Direction', unit: '°', hue: 'cobalt' }],
    readout: [
      { label: 'Gradient', value: s => `$${pairTex(s.g)}$`, hue: 'persimmon' },
      { label: 'Slope this way', value: s => `$${num(s.steep)}\\cos ${num(s.turn, 0)}^\\circ = ${num(s.rate)}$`, hue: 'cobalt' }
    ],
    describe: s => `At ${pairText(s.p)} the height is ${txt(s.height)}. The gradient is ${pairText(s.g)} with size ${txt(s.steep)}, at a right angle to the contour. In the direction ${txt(s.angle, 0)} degrees the slope is ${txt(s.rate)}.`,
    goals: {
      steepest: { prompt: 'Turn the direction until the slope is as large as it can be.', check: s => s.steep > 0.2 && s.turn < 2.5, solution: s => {
        const at = s.steep > 0.2 ? {} : { x: -0.35, y: 0.95 };
        const g = LANDS[s.land].grad(at.x === undefined ? s.x : at.x, at.y === undefined ? s.y : at.y);
        return Object.assign(at, { angle: Math.atan2(g[1], g[0]) / DEG });
      } },
      level: { prompt: 'Find a direction in which the height does not change at first.', check: s => s.steep > 0.2 && Math.abs(s.turn - 90) < 1.5, solution: s => {
        const at = s.steep > 0.2 ? {} : { x: -0.35, y: 0.95 };
        const g = LANDS[s.land].grad(at.x === undefined ? s.x : at.x, at.y === undefined ? s.y : at.y);
        const wrap = a => a - 360 * Math.round(a / 360);
        const turns = [90, -90].map(q => wrap(Math.atan2(g[1], g[0]) / DEG + q));
        return Object.assign(at, { angle: turns.sort((a, b) => Math.abs(wrap(a - s.angle)) - Math.abs(wrap(b - s.angle)))[0] });
      } },
      flat: { prompt: 'Move the point to a place where the gradient vanishes.', check: s => s.steep < 0.06 && s.height > 0.15, solution: s => (s.land === 'saddle' || s.land === 'ridge' ? { x: 0, y: 0 } : { land: 'hills', x: -1.35, y: 0.25 }) }
    },
    build(fig) {
      const K = () => (fig.narrow ? 1.25 : 1.05);
      const grown = s => add(s.p, mul(s.g, K()));
      const reach = () => fig.len(fig.narrow ? 58 : 74);
      terrain(fig);
      fig.contour((x, y, s) => landOf(s).f(x, y), s => [s.height], { hue: 'teal', width: 4 });
      fig.circle(s => s.p, reach, { stroke: 'muted', width: 1.75, dash: '4 6' });
      /* Every directional slope, drawn as an arrow, ends on the circle whose diameter is the gradient. */
      fig.circle(s => mix(s.p, grown(s), 0.5), s => s.steep * K() / 2, { hue: 'persimmon', fill: true, stroke: 'none', layer: 'main' });
      fig.segment(grown, s => add(s.p, mul(s.u, s.rate * K())), { stroke: 'ink', width: 1.75, dash: '4 5' });
      fig.segment(s => s.p, s => add(s.p, mul(s.u, reach())), { hue: 'cobalt', width: 2.5 });
      fig.segment(s => s.p, s => add(s.p, mul(s.u, s.rate * K())), { hue: 'cobalt', width: 10, opacity: 0.6, key: true });
      fig.vector(s => s.p, grown, { hue: 'persimmon', width: 5, label: { tex: '\\nabla f', priority: 4 }, labelAt: 0.7, labelSide: 'left', key: true });
      fig.handle({
        at: s => add(s.p, mul(s.u, reach())),
        to(p, s) { const d = sub(p, s.p); return { angle: Math.atan2(d[1], d[0]) / DEG }; },
        key: 'angle', snap: 1, step: 1, hue: 'cobalt', name: 'Direction u', valueText: s => `${txt(s.angle, 0)} degrees, slope ${txt(s.rate)}`
      });
      fig.label(s => add(s.p, mul(s.u, reach())), '\\mathbf{u}', facing(fig, s => s.angle * DEG, { hue: 'cobalt', r: 20 }));
      fig.handle({ x: 'x', y: 'y', snap: 0.05, step: 0.05, hue: 'ink', name: 'Place on the map', constrain: p => [clamp(p[0], fig.bounds.x[0] + 0.3, fig.bounds.x[1] - 0.3), clamp(p[1], -2.3, 2.3)], valueText: s => `at ${pairText(s.p)}, height ${txt(s.height)}` });
    }
  });

  /* ---------- Best point on a constraint ---------- */
  const AIMS = {
    plane: { label: '$x + 2y$', tex: 'x + 2y', levels: [-7, -5, -3, -1, 1, 3, 5, 7], f: (x, y) => x + 2 * y, grad: () => [1, 2] },
    product: { label: '$xy$', tex: 'xy', levels: [-5, -3.2, -1.8, -0.8, 0.8, 1.8, 3.2, 5], f: (x, y) => x * y, grad: (x, y) => [y, x] },
    distance: { label: 'Closeness to a post', tex: '-d^2', levels: [-36, -25, -16, -9, -4, -1, -0.25], f: (x, y) => -((x - 1.1) * (x - 1.1) + (y - 1.3) * (y - 1.3)), grad: (x, y) => [-2 * (x - 1.1), -2 * (y - 1.3)] }
  };
  const TRACKS = {
    ellipse: { label: 'Ellipse', at: t => [2.8 * Math.cos(t * DEG), 1.8 * Math.sin(t * DEG)], grad: p => [2 * p[0] / 7.84, 2 * p[1] / 3.24] },
    circle: { label: 'Circle', at: t => polar(2.1, t * DEG), grad: p => [2 * p[0], 2 * p[1]] },
    line: { label: 'Line', at: t => { const x = lerp(-2.3, 3.7, t / 360); return [x, 1.2 - 0.6 * x]; }, grad: () => [0.6, 1] }
  };
  /* Largest and smallest value of the aim along the track, and every tangency between them. */
  const peaksCache = new Map();
  function trackPeaks(aim, track) {
    const key = `${aim}|${track}`;
    if (peaksCache.has(key)) return peaksCache.get(key);
    const h = t => AIMS[aim].f(...TRACKS[track].at(t));
    const values = Array.from({ length: 361 }, (_, i) => h(i));
    const stops = [];
    const slope = t => h(t + 1e-3) - h(t - 1e-3);
    for (let i = 0; i < 360; i++) {
      let [a, b] = [i + 0.013, i + 1.013];
      if (slope(a) * slope(b) > 0 || (Math.abs(slope(a)) < 1e-10 && Math.abs(slope(b)) < 1e-10)) continue;
      for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (slope(a) * slope(m) <= 0) b = m; else a = m; }
      stops.push((a + b) / 2);
    }
    const all = values.concat(stops.map(h));
    const out = { stops, max: Math.max(...all), min: Math.min(...all) };
    peaksCache.set(key, out);
    return out;
  }
  /* The place on the track with the largest (sign 1) or smallest (sign -1) value, ends included. */
  function trackBest(aim, track, sign) {
    const score = t => sign * AIMS[aim].f(...TRACKS[track].at(t));
    return [...trackPeaks(aim, track).stops, 0, 360].sort((a, b) => score(b) - score(a))[0];
  }
  W.register({
    id: 'multi.lagrange',
    title: 'The best point on a track',
    tags: ['multivariable', 'optimization', 'constraint', 'lagrange multiplier', 'calculus-3::constrained-optimization'],
    params: {
      aim: { default: 'plane', options: Object.keys(AIMS), label: 'Quantity' }, track: { default: 'ellipse', options: Object.keys(TRACKS), label: 'Constraint' },
      t: { default: 130, min: 0, max: 360, label: 'Place on the track' },
      arrows: { default: true, label: 'Show the two gradients and the multiplier' }
    },
    view: { x: [-4.1, 4.1], y: [-2.8, 2.8] }, equal: true, pad: 0, maxHeight: 460,
    derive(s) {
      const aim = AIMS[s.aim] || AIMS.plane;
      const track = TRACKS[s.track] || TRACKS.ellipse;
      const p = track.at(s.t);
      const [gf, gg] = [aim.grad(p[0], p[1]), track.grad(p)];
      const peaks = trackPeaks(s.aim, s.track);
      const value = aim.f(p[0], p[1]);
      const span = peaks.max - peaks.min;
      const turn = norm(gf) < 1e-9 ? 0 : lineAngle(gf, gg);
      let better = 0;
      for (let i = 0; i < 360; i++) if (aim.f(...track.at(i + 0.5)) > value + span * 1e-4) better += 1;
      return { p, gf, gg, value, turn, tangent: turn < 1.2, multiplier: dot(gf, gg) / (dot(gg, gg) || 1), better: better / 3.6, top: peaks.max, bottom: peaks.min, atTop: peaks.max - value < span * 0.0015, atBottom: value - peaks.min < span * 0.0015 };
    },
    controls: [
      { type: 'segmented', key: 'aim', label: 'Quantity', hideLabel: true, animate: null, options: Object.keys(AIMS).map(value => ({ value, label: AIMS[value].label })) },
      { type: 'segmented', key: 'track', label: 'Constraint', hideLabel: true, animate: null, options: Object.keys(TRACKS).map(value => ({ value, label: TRACKS[value].label })) }
    ],
    readout: [
      { label: 'Value', value: s => txt(s.value), hue: 'teal' },
      { label: 'Track with a larger value', value: s => `${txt(s.better, 0)}%`, hue: 'marigold' },
      { label: 'Multiplier', value: s => (s.tangent ? `$\\nabla f = ${num(s.multiplier)}\\,\\nabla g$` : 'none here'), show: s => s.arrows }
    ],
    describe: s => `A point at ${pairText(s.p)} moves on a ${s.track}. The value there is ${txt(s.value)}. On ${txt(s.better, 0)} percent of the track the value is larger. ${s.arrows ? `The two gradients differ in direction by ${txt(s.turn, 0)} degrees. ` : ''}${s.tangent ? 'The level curve touches the track without crossing it.' : 'The level curve crosses the track, so moving along the track changes the value.'}`,
    goals: {
      max: { prompt: 'Move the point until no part of the track has a larger value.', check: s => s.atTop, solution: s => ({ t: trackBest(s.aim, s.track, 1) }) },
      min: { prompt: 'Find the smallest value on the track.', check: s => s.atBottom, solution: s => ({ t: trackBest(s.aim, s.track, -1) }) },
      aligned: { prompt: 'Find a place where the two gradients lie on one line.', check: s => s.tangent, solution: s => {
        const { stops } = trackPeaks(s.aim, s.track);
        return stops.length ? { t: stops.slice().sort((a, b) => Math.abs(a - s.t) - Math.abs(b - s.t))[0] } : { aim: 'plane', track: 'ellipse', t: trackBest('plane', 'ellipse', 1) };
      } }
    },
    build(fig) {
      const lines = Object.keys(AIMS).map(name => {
        const on = s => s.aim === name;
        return [fig.contour((x, y) => AIMS[name].f(x, y), AIMS[name].levels, { hue: 'teal', width: 1.5, opacity: 0.45 }).show(on), on];
      });
      let last = fig.state.aim;
      fig.on('change', s => { if (s.aim !== last) { last = s.aim; lines.forEach(([api, on]) => api.show(on)); } });
      framed(fig);
      const trackAt = (t, s) => TRACKS[s.track].at(t);
      fig.parametric(trackAt, [0, 360], { stroke: 'ink', width: 4 });
      fig.parametric((t, s) => { const p = trackAt(t, s); return AIMS[s.aim].f(p[0], p[1]) > s.value + 1e-9 ? p : null; }, [0, 360], { hue: 'marigold', width: 11, samples: 720, key: true });
      fig.parametric(trackAt, [0, 360], { stroke: 'ink', width: 2 });
      fig.contour((x, y, s) => AIMS[s.aim].f(x, y), s => [s.value], { hue: 'teal', width: 4 });
      fig.point([1.1, 1.3], { r: 7, fill: 'ink', show: s => s.aim === 'distance', label: { tex: '\\text{post}', prefer: 's' } });
      const reach = 1;
      fig.vector(s => s.p, s => add(s.p, mul(unit(s.gg), reach * 1.4)), { hue: 'ink', stroke: 'ink', width: 3.5, label: { tex: '\\nabla g', hue: 'ink', priority: 4 }, show: s => s.arrows });
      fig.vector(s => s.p, s => add(s.p, mul(unit(s.gf), reach)), { hue: 'persimmon', width: 5, label: { tex: '\\nabla f', priority: 4 }, show: s => s.arrows && norm(s.gf) > 1e-6 });
      fig.handle({
        at: s => s.p,
        to(p, s) {
          let best = [Infinity, s.t];
          for (let t = 0; t <= 360; t++) { const d = norm(sub(trackAt(t, s), p)); if (d < best[0]) best = [d, t]; }
          /* A small pull toward a tangency, so it can be hit exactly. */
          const stop = trackPeaks(s.aim, s.track).stops.find(t => Math.abs(t - best[1]) < 2.2);
          return { t: stop === undefined ? best[1] : stop };
        },
        key: 't', step: 1, hue: 'persimmon', name: 'Point on the track', valueText: s => `at ${pairText(s.p)}, value ${txt(s.value)}`
      });
    }
  });

  /* ================= Vector fields ================= */
  const WHIRL = 0.06;
  const FLOWS = {
    source: { label: 'Source', f: (x, y) => [0.55 * x, 0.55 * y] },
    sink: { label: 'Sink', f: (x, y) => [-0.55 * x, -0.55 * y] },
    rotation: { label: 'Rotation', f: (x, y) => [-0.7 * y, 0.7 * x] },
    whirl: { label: 'Whirl', f: (x, y) => { const k = 1.5 / (x * x + y * y + WHIRL); return [-k * y, k * x]; } },
    shear: { label: 'Shear', f: (x, y) => [0.8 * y, 0] },
    saddle: { label: 'Saddle', f: (x, y) => [0.6 * x, -0.6 * y] },
    stream: { label: 'Stream', f: x => [1.1, 1.1 * Math.sin(1.5 * x)] }
  };
  /* Rate matrix of a plane field by central differences. */
  function rates(f, x, y) {
    const e = 1e-4;
    const [r, l, u, d] = [f(x + e, y), f(x - e, y), f(x, y + e), f(x, y - e)];
    return [(r[0] - l[0]) / (2 * e), (u[0] - d[0]) / (2 * e), (r[1] - l[1]) / (2 * e), (u[1] - d[1]) / (2 * e)];
  }
  /* exp(J t) for a 2 by 2 matrix, by its power series. */
  function flowMatrix(j, t) {
    let term = [1, 0, 0, 1];
    const sum = term.slice();
    for (let k = 1; k < 24; k++) {
      term = [term[0] * j[0] + term[1] * j[2], term[0] * j[1] + term[1] * j[3], term[2] * j[0] + term[3] * j[2], term[2] * j[1] + term[3] * j[3]].map(v => v * t / k);
      term.forEach((v, i) => { sum[i] += v; });
    }
    return sum;
  }
  function advance(f, p, dt) {
    const k1 = f(p[0], p[1]);
    const k2 = f(p[0] + k1[0] * dt / 2, p[1] + k1[1] * dt / 2);
    const k3 = f(p[0] + k2[0] * dt / 2, p[1] + k2[1] * dt / 2);
    const k4 = f(p[0] + k3[0] * dt, p[1] + k3[1] * dt);
    return [p[0] + dt * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) / 6, p[1] + dt * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) / 6];
  }
  const halton = (i, base) => { let f = 1; let r = 0; for (let k = i; k > 0; k = Math.floor(k / base)) { f /= base; r += f * (k % base); } return r; };

  W.register({
    id: 'multi.field-flow',
    title: 'Does it spread? Does it spin?',
    tags: ['multivariable', 'vector field', 'divergence', 'curl', 'calculus3::vector-fields-line-integrals', 'landau-math::vector-integral-theorems'],
    params: {
      field: { default: 'rotation', options: Object.keys(FLOWS), label: 'Field' },
      px: { default: 1.6, min: -4, max: 4, step: 0.1 }, py: { default: 0.8, min: -2.6, max: 2.6, step: 0.1 },
      clock: { default: 0.6, min: 0, max: 60, label: 'Time' },
      loop: { default: 0, min: 0, max: 2.4, step: 0.1, label: 'Radius of a loop around the center. Zero shows the probe instead' }
    },
    view: { x: [-3.9, 3.9], y: [-2.7, 2.7] }, equal: true, pad: 0, maxHeight: 460,
    derive(s) {
      const f = (FLOWS[s.field] || FLOWS.rotation).f;
      const j = rates(f, s.px, s.py);
      const clean = v => Number(v.toFixed(5));
      return { j, div: clean(j[0] + j[3]), curl: clean(j[2] - j[1]), here: f(s.px, s.py) };
    },
    controls: [
      { type: 'segmented', key: 'field', label: 'Field', hideLabel: true, animate: null, options: Object.keys(FLOWS).map(value => ({ value, label: FLOWS[value].label })) },
      { type: 'play', key: 'clock', label: 'Let it flow', from: 0, to: 60, duration: 60000, loop: true }
    ],
    readout: [
      { label: 'Divergence at the probe', value: s => txt(s.div), hue: 'persimmon', show: s => !s.loop },
      { label: 'Curl', value: s => txt(s.curl), hue: 'persimmon', show: s => !s.loop }
    ],
    describe: s => s.loop ? `Particles drift in a ${s.field} field. A circle of radius ${txt(s.loop, 1)} runs counterclockwise around the center at (0, 0).` : `Particles drift in a ${s.field} field. The probe is at ${pairText([s.px, s.py], 1)}. Divergence there is ${txt(s.div)}, so a small patch ${s.div > 0.02 ? 'grows' : s.div < -0.02 ? 'shrinks' : 'keeps its area'}. Curl is ${txt(s.curl)}, so a small paddle wheel ${s.curl > 0.02 ? 'turns counterclockwise' : s.curl < -0.02 ? 'turns clockwise' : 'does not turn'}.`,
    goals: {
      spread: { prompt: 'Find a field in which a small patch grows.', check: s => s.div > 0.2, solution: { field: 'source' } },
      squeeze: { prompt: 'Find a field in which a small patch shrinks.', check: s => s.div < -0.2, solution: { field: 'sink' } },
      'whirl-without-spin': { prompt: 'Find a place where particles go around the center but the paddle wheel does not turn.', check: s => s.field === 'whirl' && Math.abs(s.curl) < 0.1, solution: { field: 'whirl', px: 1.6, py: 0.8 } },
      clockwise: { prompt: 'Make the paddle wheel turn clockwise.', check: s => s.curl < -0.2, solution: { field: 'shear' } }
    },
    build(fig) {
      const LIFE = 2.6;
      const STEPS = 52;
      const TAIL = 11;
      const cache = new Map();
      /* Each particle starts from a fixed seed, lives for LIFE time units, and starts again, so the picture depends only on the clock. */
      const paths = field => {
        const key = `${field}|${fig.width}`;
        if (!cache.has(key)) {
          const f = FLOWS[field].f;
          const count = fig.narrow ? 38 : 62;
          const { x, y } = fig.bounds;
          cache.set(key, Array.from({ length: count }, (_, i) => {
            /* The seed is the middle of the life, so sources and sinks fill the frame evenly. */
            const list = [[lerp(x[0], x[1], halton(i + 1, 2)), lerp(y[0], y[1], halton(i + 1, 3))]];
            for (let k = 0; k < STEPS / 2; k++) list.unshift(advance(f, list[0], -LIFE / STEPS));
            for (let k = 0; k < STEPS / 2; k++) list.push(advance(f, list[list.length - 1], LIFE / STEPS));
            return { list, offset: halton(i + 1, 5) };
          }));
        }
        return cache.get(key);
      };
      fig.rect(() => [fig.bounds.x[0], fig.bounds.y[0]], () => fig.bounds.x[1] - fig.bounds.x[0], () => fig.bounds.y[1] - fig.bounds.y[0], { hue: 'teal', fill: 0.05, stroke: false, round: 12, optional: true, layer: 'back' });
      framed(fig);
      fig.custom(ctx => {
        const tails = ['', '', '', ''];
        const heads = ['', '', '', ''];
        paths(ctx.state.field).forEach(({ list, offset }) => {
          const age = ((ctx.state.clock * 0.9 / LIFE + offset) % 1) * STEPS;
          const at = q => { const c = clamp(q, 0, STEPS); const i = Math.min(STEPS - 1, Math.floor(c)); return ctx.px(mix(list[i], list[i + 1], c - i)); };
          const points = [];
          for (let k = Math.max(0, age - TAIL); k < age; k += 1.5) points.push(at(k));
          const end = at(age);
          points.push(end);
          const before = at(age - 1.2);
          const go = Math.hypot(end[0] - before[0], end[1] - before[1]);
          if (go < 0.15) return;
          const u = [(end[0] - before[0]) / go, (end[1] - before[1]) / go];
          const shade = Math.min(3, Math.floor(4 * Math.sin(Math.PI * clamp(age / STEPS, 0.04, 0.96)) ** 0.7));
          const f = v => v.toFixed(1);
          tails[shade] += `M${points.map(p => `${f(p[0])} ${f(p[1])}`).join('L')}`;
          heads[shade] += `M${f(end[0] + u[0] * 7)} ${f(end[1] + u[1] * 7)}L${f(end[0] - u[1] * 4)} ${f(end[1] + u[0] * 4)}L${f(end[0] + u[1] * 4)} ${f(end[1] - u[0] * 4)}Z`;
        });
        return [0.25, 0.5, 0.75, 1].flatMap((alpha, i) => [
          ctx.el('path', { d: tails[i], hue: 'teal', stroke: 'hue', width: 2.5, opacity: alpha * 0.55 }),
          ctx.el('path', { d: heads[i], hue: 'teal', fill: 'solid', stroke: false, opacity: alpha })
        ]);
      }, { layer: 'main' });

      /* The probe: a small disc, the shape the flow gives it a moment later, and a paddle wheel. */
      const size = () => fig.len(40);
      const center = s => [s.px, s.py];
      const probe = s => !s.loop;
      const looped = s => s.loop > 0;
      fig.circle(O, s => s.loop, { hue: 'persimmon', stroke: 'hue', width: 4, show: looped, key: true });
      [20, 110, 200, 290].forEach(a => fig.vector(s => polar(s.loop, (a - 5) * DEG), s => polar(s.loop, (a + 5) * DEG), { hue: 'persimmon', width: 4, show: looped }));
      fig.segment(O, s => polar(s.loop, -35 * DEG), { stroke: 'ink', width: 2, dash: '5 5', show: looped, label: { tex: s => num(s.loop), hue: 'ink', priority: 4 } });
      fig.point(O, { fill: 'paper', stroke: 'ink', width: 2.5, r: 6, show: looped });
      fig.circle(center, size, { fill: 'paper', stroke: false, opacity: 0.8, show: probe });
      fig.parametric((t, s) => { const m = flowMatrix(s.j, 0.42); const v = polar(size(), t); return [s.px + m[0] * v[0] + m[1] * v[1], s.py + m[2] * v[0] + m[3] * v[1]]; }, [0, TAU], { hue: 'persimmon', fill: true, stroke: 'hue', width: 3, closed: true, samples: 72, clip: false, key: true, show: probe });
      fig.circle(center, size, { stroke: 'ink', width: 1.75, dash: '5 5', show: probe });
      fig.custom(ctx => {
        if (ctx.state.loop) return null;
        const c = ctx.px(center(ctx.state));
        const a = -ctx.state.curl / 2 * ctx.state.clock * 0.9;
        return Array.from({ length: 4 }, (_, i) => {
          const q = a + i * Math.PI / 2;
          const [x, y] = [Math.cos(q), Math.sin(q)];
          return ctx.el('path', { d: `M${c[0] + x * 13} ${c[1] + y * 13}L${c[0] + x * 33} ${c[1] + y * 33}`, hue: 'persimmon', stroke: i ? 'ink' : 'hue', width: i ? 3.5 : 6 });
        });
      });
      fig.handle({ x: 'px', y: 'py', snap: 0.1, step: 0.1, hue: 'persimmon', name: 'Probe', show: probe, constrain: p => [clamp(p[0], fig.bounds.x[0] + 0.5, fig.bounds.x[1] - 0.5), clamp(p[1], -2.2, 2.2)], valueText: s => `divergence ${txt(s.div)}, curl ${txt(s.curl)}` });
    }
  });

  /* ---------- Work along a path ---------- */
  const FORCES = {
    swirl: { label: 'Swirl', f: (x, y) => [-0.5 * y, 0.5 * x] },
    wind: { label: 'Wind', f: () => [0.8, 0.25] },
    slope: { label: 'Slope', f: (x, y) => [0.35 * y + 0.35, 0.35 * x], potential: (x, y) => 0.35 * x * y + 0.35 * x }
  };
  const PATH_N = 160;
  /* Running work along a parametrized path, by the midpoint rule on short chords. */
  function workAlong(f, path) {
    const out = [0];
    for (let i = 1; i <= PATH_N; i++) {
      const [p, q] = [path((i - 1) / PATH_N), path(i / PATH_N)];
      const m = path((i - 0.5) / PATH_N);
      out.push(out[i - 1] + dot(f(m[0], m[1]), sub(q, p)));
    }
    return out;
  }
  W.register({
    id: 'multi.line-integral',
    title: 'Work collected along a path',
    tags: ['multivariable', 'line integral', 'work', 'conservative field', 'calculus3::vector-fields-line-integrals'],
    params: {
      field: { default: 'swirl', options: Object.keys(FORCES), label: 'Force field' },
      ax: { default: -2.6, min: -4, max: 4, step: 0.1 }, ay: { default: -0.6, min: -1.7, max: 1.7, step: 0.1 },
      bx: { default: 2.6, min: -4, max: 4, step: 0.1 }, by: { default: -0.6, min: -1.7, max: 1.7, step: 0.1 },
      mx: { default: 0, min: -4, max: 4, step: 0.1 }, my: { default: 0.6, min: -1.7, max: 1.7, step: 0.05 },
      t: { default: 0.62, min: 0, max: 1, step: 0.01, label: 'Walk' },
      compare: { default: true, label: 'Say the work of the straight path' }
    },
    view: w => (w < 480 ? { x: [-3.3, 3.3], y: [-4.1, 2.1] } : { x: [-4.4, 4.4], y: [-4.1, 2.1] }), equal: true, pad: 0, maxHeight: 460,
    derive(s) {
      const [a, b, m] = [[s.ax, s.ay], [s.bx, s.by], [s.mx, s.my]];
      const c = sub(mul(m, 2), mix(a, b, 0.5));
      const path = t => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };
      const f = (FORCES[s.field] || FORCES.swirl).f;
      const run = workAlong(f, path);
      const straight = workAlong(f, t => mix(a, b, t))[PATH_N];
      const i = clamp(s.t, 0, 1) * PATH_N;
      const k = Math.min(PATH_N - 1, Math.floor(i));
      const chord = norm(sub(b, a));
      return { a, b, m, control: c, path, run, work: run[PATH_N], straight, sofar: lerp(run[k], run[k + 1], i - k), spot: path(s.t), difference: run[PATH_N] - straight, bend: chord > 1e-6 ? Math.abs(cross(sub(m, a), sub(b, a))) / chord : norm(sub(m, a)) };
    },
    controls: [
      { type: 'segmented', key: 'field', label: 'Force field', hideLabel: true, animate: null, options: Object.keys(FORCES).map(value => ({ value, label: FORCES[value].label })) },
      { type: 'play', key: 't', label: 'Walk', from: 0, to: 1, duration: 4200 }
    ],
    readout: [
      { label: 'Work so far', value: s => txt(s.sofar), hue: 'cobalt' },
      { label: 'Whole path', value: s => txt(s.work) },
      { label: 'Straight path', value: s => txt(s.straight), show: s => s.compare }
    ],
    describe: s => `A path from ${pairText(s.a, 1)} through ${pairText(s.m, 1)} to ${pairText(s.b, 1)} in a ${s.field} field. After ${Math.round(s.t * 100)} percent of the walk the force has done work ${txt(s.sofar)}. The whole path gives ${txt(s.work)}${s.compare ? ` and the straight path gives ${txt(s.straight)}` : ''}.`,
    goals: {
      'path-matters': { prompt: 'Bend the path until its work differs from the straight path by at least 5.', check: s => Math.abs(s.difference) >= 5, solution: { field: 'swirl', ax: -2.6, ay: -0.6, bx: 2.6, by: -0.6, mx: 0, my: 1.2 } },
      'same-work': { prompt: 'Find a field in which a strongly bent path and the straight path give the same work.', check: s => s.bend > 1 && Math.abs(s.difference) < 0.01 && Math.abs(s.work) > 0.2, solution: { field: 'slope', ax: -2.6, ay: -0.6, bx: 2.6, by: -0.6, mx: 0, my: 1.2 } },
      'zero-work': { prompt: 'Shape a path on which the total work is zero.', check: s => Math.abs(s.work) < 0.05 && s.bend > 0.4, solution: { field: 'swirl', ax: -2.6, ay: -1.2, bx: 2.6, by: -1.2, mx: 0, my: -0.3 } }
    },
    build(fig) {
      const FLOOR = -2.08;
      const left = () => fig.bounds.x[0] + 0.35;
      const right = () => fig.bounds.x[1] - 0.35;
      const arrows = Object.keys(FORCES).map(name => { const on = s => s.field === name; return [fig.field((x, y) => FORCES[name].f(x, y), { hue: 'muted', spacing: fig.narrow ? 46 : 60, opacity: 0.75, max: 2 }).show(on), on]; });
      let last = fig.state.field;
      fig.on('change', s => { if (s.field !== last) { last = s.field; arrows.forEach(([api, on]) => api.show(on)); } });

      /* A curtain on the path: its height is the part of the force along the path. */
      const HEIGHT = 0.55;
      const side = positive => s => {
        const f = FORCES[s.field].f;
        const n = 80;
        const base = [];
        const top = [];
        for (let i = 0; i <= n; i++) {
          const t = s.t * i / n;
          const p = s.path(t);
          const d = unit(sub(s.path(t + 1e-3), s.path(t - 1e-3)));
          const along = dot(f(p[0], p[1]), d) * HEIGHT;
          const h = positive ? Math.max(0, along) : Math.min(0, along);
          base.push(p);
          top.push([p[0] - d[1] * h, p[1] + d[0] * h]);
        }
        return base.concat(top.reverse());
      };
      fig.polygon(side(true), { hue: 'cobalt', fill: 0.38, stroke: 'none', key: true, show: s => s.t > 0.01 });
      fig.polygon(side(false), { hue: 'persimmon', fill: 0.38, stroke: 'none', key: true, show: s => s.t > 0.01 });
      fig.segment(s => s.a, s => s.b, { stroke: 'muted', width: 2, dash: '4 6' });
      fig.parametric((t, s) => s.path(t), [0, 1], { stroke: 'ink', width: 3.5, samples: 80 });
      fig.rect(() => [fig.bounds.x[0] - 1, -9], () => fig.bounds.x[1] - fig.bounds.x[0] + 2, 9 + FLOOR, { fill: 'paper', stroke: 'none', round: 0, optional: true });
      fig.segment(() => [fig.bounds.x[0], FLOOR], () => [fig.bounds.x[1], FLOOR], { stroke: 'grid', width: 2 });

      const span = s => { const [lo, hi] = [Math.min(0, ...s.run), Math.max(0, ...s.run)]; const wide = Math.max(hi - lo, 1.5); return [lo - wide * 0.08, lo + wide * 1.08]; };
      const strip = (t, w, s) => { const [lo, hi] = span(s); return [lerp(left(), right(), t), lerp(-3.95, -2.3, (w - lo) / (hi - lo))]; };
      const graph = (from, to) => s => { const out = []; for (let i = 0; i <= 80; i++) { const t = lerp(from(s), to(s), i / 80) * PATH_N; const k = Math.min(PATH_N - 1, Math.floor(t)); out.push(strip(t / PATH_N, lerp(s.run[k], s.run[k + 1], t - k), s)); } return out; };
      fig.segment(s => strip(0, 0, s), s => strip(1, 0, s), { stroke: 'muted', width: 1.75 });
      fig.polyline(graph(() => 0, () => 1), { hue: 'cobalt', width: 2, dash: '3 6', opacity: 0.7 });
      fig.polygon(s => graph(() => 0, q => q.t)(s).concat([strip(s.t, 0, s), strip(0, 0, s)]), { hue: 'cobalt', fill: true, stroke: 'none', show: s => s.t > 0.01 });
      fig.polyline(graph(() => 0, s => s.t), { hue: 'cobalt', width: 3.5, show: s => s.t > 0.01 });
      fig.handle({ at: s => strip(s.t, s.sofar, s), to: p => ({ t: (p[0] - left()) / (right() - left()) }), key: 't', snap: 0.01, step: 0.02, hue: 'cobalt', label: { tex: s => `W = ${num(s.sofar)}`, hue: 'cobalt', priority: 4, show: () => !fig.narrow }, name: 'Progress along the path', valueText: s => `${Math.round(s.t * 100)} percent, work ${txt(s.sofar)}` });
      fig.point(s => s.spot, { hue: 'cobalt', r: 9 });
      const inside = p => [clamp(p[0], fig.bounds.x[0] + 0.3, fig.bounds.x[1] - 0.3), clamp(p[1], -1.7, 1.7)];
      [['ax', 'ay', 'A', 'Start A'], ['bx', 'by', 'B', 'End B'], ['mx', 'my', '', 'Bend']].forEach(([x, y, tag, name]) => fig.handle({
        x, y, snap: tag ? 0.1 : 0.05, step: tag ? 0.1 : 0.05, constrain: inside, hue: tag ? 'ink' : 'persimmon', label: tag ? { tex: `\\text{${tag}}`, hue: 'ink' } : undefined, name
      }));
    }
  });

  /* ---------- Green's theorem, cell by cell ---------- */
  const COLS = 4;
  const ROWS_N = 3;
  const SPINS = {
    steady: { label: 'Same everywhere', curl: () => 2, f: (x, y) => [-y, x] },
    mixed: { label: 'Changes sign', curl: x => x, f: x => [0, x * x / 2] }
  };
  const cellOn = (mask, i, j) => i >= 0 && j >= 0 && i < COLS && j < ROWS_N && !!(mask & (1 << (j * COLS + i)));
  /* Work of F along the counterclockwise edges of the unit cell (i, j): bottom, right, top, left. Two-point Gauss is exact for these fields. */
  function edgeWork(field, i, j) {
    const f = SPINS[field].f;
    const [x, y] = [i - COLS / 2, j - ROWS_N / 2];
    const g = 0.5 / Math.sqrt(3);
    const go = (p, d) => [0.5 - g, 0.5 + g].reduce((sum, t) => { const q = add(p, mul(d, t)); return sum + dot(f(q[0], q[1]), d) / 2; }, 0);
    return [go([x, y], [1, 0]), go([x + 1, y], [0, 1]), go([x + 1, y + 1], [-1, 0]), go([x, y + 1], [0, -1])];
  }
  const NEXT = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const START_CELLS = [1, 2, 5, 6, 10].reduce((m, k) => m | (1 << k), 0);
  W.register({
    id: 'multi.green-cells',
    title: 'Inside edges cancel',
    tags: ['multivariable', 'green theorem', 'circulation', 'curl', 'calculus3::vector-fields-line-integrals', 'landau-math::vector-integral-theorems', 'calculus3::stokes-divergence-theorems'],
    params: {
      field: { default: 'steady', options: Object.keys(SPINS), label: 'Field' },
      cells: { default: START_CELLS, min: 0, max: 4095, step: 1, discrete: true, label: 'Chosen cells, as a bit mask' },
      apart: { default: 1, min: 0, max: 1, step: 0.01, label: 'Pull apart' }
    },
    view: { x: [-2.5, 2.5], y: [-1.9, 1.9] }, equal: true, pad: 4, maxHeight: 470,
    derive(s) {
      let sum = 0;
      let boundary = 0;
      let count = 0;
      let rim = 0;
      let hole = false;
      for (let j = 0; j < ROWS_N; j++) {
        for (let i = 0; i < COLS; i++) {
          if (!cellOn(s.cells, i, j)) {
            if (NEXT.every(d => cellOn(s.cells, i + d[0], j + d[1]))) hole = true;
            continue;
          }
          count += 1;
          const work = edgeWork(s.field, i, j);
          sum += work.reduce((p, q) => p + q, 0);
          work.forEach((w, k) => { if (!cellOn(s.cells, i + NEXT[k][0], j + NEXT[k][1])) { boundary += w; rim += 1; } });
        }
      }
      return { sum, boundary, count, rim, hole, inner: (4 * count - rim) / 2 };
    },
    controls: [
      { type: 'slider', key: 'apart', label: 'Pull the cells apart', format: v => `${Math.round(v * 100)}%` },
      { type: 'segmented', key: 'field', label: 'Curl', animate: null, options: Object.keys(SPINS).map(value => ({ value, label: SPINS[value].label })) }
    ],
    readout: [
      { label: 'Sum over the cells', value: s => txt(s.sum), hue: 'cobalt' },
      { label: 'Along the outer edge', value: s => txt(s.boundary), hue: 'persimmon' }
    ],
    describe: s => `${s.count} square cells are chosen, each with arrows running counterclockwise. Their circulations add up to ${txt(s.sum)}. ${s.inner} shared edge${s.inner === 1 ? ' is' : 's are'} used twice in opposite directions and cancel${s.inner === 1 ? 's' : ''}. The remaining ${s.rim} edges give ${txt(s.boundary)}. The cells are ${s.apart < 0.02 ? 'joined' : 'pulled apart'}.`,
    goals: {
      join: { prompt: 'Push the cells together and watch the shared edges cancel.', goal: { state: 'apart', between: [0, 0.02] }, solution: { apart: 0 } },
      hole: { prompt: 'Choose cells that leave a hole. Which way do the arrows run around it?', check: s => s.hole, solution: { cells: 0b011101010111 } },
      balance: { prompt: 'With the curl that changes sign, choose at least four cells whose circulations add to zero.', check: s => s.field === 'mixed' && s.count >= 4 && Math.abs(s.sum) < 1e-9, solution: { field: 'mixed', cells: 0b11111111 } },
      full: { prompt: 'Choose all twelve cells.', check: s => s.count === 12, solution: { cells: 4095 } }
    },
    build(fig) {
      const gap = s => 1 + 0.24 * s.apart;
      framed(fig);
      const middle = (s, i, j) => [(i - (COLS - 1) / 2) * gap(s), (j - (ROWS_N - 1) / 2) * gap(s)];
      const each = [];
      for (let j = 0; j < ROWS_N; j++) for (let i = 0; i < COLS; i++) each.push([i, j]);
      each.forEach(([i, j]) => {
        const bit = 1 << (j * COLS + i);
        const lit = fig.follow(s => (s.cells & bit ? 1 : 0), 'snap');
        const value = s => edgeWork(s.field, i, j).reduce((p, q) => p + q, 0);
        fig.rect(s => middle(s, i, j), 1, 1, { center: true, stroke: 'grid', fill: 0, dash: '4 5', width: 1.75, round: 3, optional: true, layer: 'fill' });
        fig.rect(s => middle(s, i, j), 1, 1, {
          center: true, hue: s => (value(s) < 0 ? 'persimmon' : 'cobalt'), fill: s => 0.1 + 0.09 * Math.abs(value(s)), stroke: false, round: 0, opacity: () => clamp(lit(), 0, 1), layer: 'fill', optional: true
        });
        fig.rect(s => middle(s, i, j), 1, 1, { center: true, fill: 0, stroke: false, optional: true, layer: 'top' }).onPress(
          (s, f) => f.set({ cells: s.cells ^ bit }, { source: 'learner' }),
          { role: 'checkbox', label: s => `Cell in column ${i + 1}, row ${j + 1}, circulation ${txt(value(s))}`, pressed: s => !!(s.cells & bit) });
        fig.label(s => middle(s, i, j), s => num(value(s)), { prefer: 'c', pin: true, size: fig.narrow ? 'sm' : undefined, hue: s => (value(s) < 0 ? 'persimmon' : 'cobalt'), show: s => !!(s.cells & bit) });
      });
      /* Four arrows per cell. Shared edges fade as the cells close up; the outer edge stays bold. */
      fig.custom(ctx => {
        const s = ctx.state;
        const loud = [];
        const quiet = [];
        const inset = 0.09 * clamp(s.apart * 3, 0.4, 1);
        const half = 0.5 - inset;
        each.forEach(([i, j]) => {
          if (!cellOn(s.cells, i, j)) return;
          const c = middle(s, i, j);
          NEXT.forEach((n, k) => {
            const shared = cellOn(s.cells, i + n[0], j + n[1]);
            const flow = [-n[1], n[0]];
            const h = shared ? half : half * lerp(1, 0.5 / half, 1 - clamp(s.apart * 3, 0, 1));
            const mid = add(c, mul(n, h));
            const reach = shared ? half * 0.86 : lerp(half * 0.86, 0.5, 1 - clamp(s.apart * 3, 0, 1));
            const [p, q] = [ctx.px(sub(mid, mul(flow, reach))), ctx.px(add(mid, mul(flow, reach)))];
            const u = [(q[0] - p[0]) / Math.hypot(q[0] - p[0], q[1] - p[1]), (q[1] - p[1]) / Math.hypot(q[0] - p[0], q[1] - p[1])];
            const head = mix(p, q, 0.64);
            const w = shared ? 5 : 6.5;
            const f = v => v.toFixed(1);
            const line = `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`;
            const tip = `M${f(head[0] + u[0] * w)} ${f(head[1] + u[1] * w)}L${f(head[0] - u[0] * w - u[1] * w)} ${f(head[1] - u[1] * w + u[0] * w)}L${f(head[0] - u[0] * w + u[1] * w)} ${f(head[1] - u[1] * w - u[0] * w)}Z`;
            (shared ? quiet : loud).push(line, tip);
          });
        });
        const pick = (list, odd) => list.filter((_, i) => i % 2 === odd).join('');
        const fade = 0.12 + 0.88 * clamp(s.apart * 1.6, 0, 1);
        return [
          ctx.el('path', { d: pick(quiet, 0), hue: 'cobalt', stroke: 'hue', width: 2.5, opacity: fade }),
          ctx.el('path', { d: pick(quiet, 1), hue: 'cobalt', fill: 'solid', stroke: false, opacity: fade }),
          ctx.el('path', { d: pick(loud, 0), hue: 'persimmon', stroke: 'hue', width: 4.5 }),
          ctx.el('path', { d: pick(loud, 1), hue: 'persimmon', fill: 'solid', stroke: 'hue', width: 1.5 })
        ];
      }, { layer: 'main', key: true }).el.setAttribute('pointer-events', 'none');
    }
  });

  /* ---------- Flux through a box ---------- */
  const TAPS = [[-1.7, 0.7], [1.5, 1.0], [0.8, -1.25]];
  W.register({
    id: 'multi.flux-box',
    title: 'What leaves the box was made inside',
    tags: ['multivariable', 'flux', 'divergence theorem', 'source', 'calculus3::surface-integrals-flux', 'calculus3::stokes-divergence-theorems', 'landau-math::vector-integral-theorems'],
    params: {
      cx: { default: -1.2, min: -3.6, max: 3.6, step: 0.1 }, cy: { default: 0, min: -2.3, max: 2.3, step: 0.1 },
      w: { default: 1.1, min: 0.4, max: 3.6, step: 0.1, label: 'Half width' }, h: { default: 1.2, min: 0.4, max: 2.4, step: 0.1, label: 'Half height' },
      q1: { default: 2, min: -3, max: 3, step: 1 }, q2: { default: -1, min: -3, max: 3, step: 1 }, q3: { default: 1, min: -3, max: 3, step: 1 }
    },
    view: { x: [-4, 4], y: [-2.8, 2.8] }, equal: true, pad: 0, maxHeight: 460,
    derive(s) {
      const q = [s.q1, s.q2, s.q3];
      const corners = [[s.cx - s.w, s.cy - s.h], [s.cx + s.w, s.cy - s.h], [s.cx + s.w, s.cy + s.h], [s.cx - s.w, s.cy + s.h]];
      /* A point source sends out equal amounts in every direction, so a side receives the share of the angle it covers. */
      const sides = corners.map((a, i) => {
        const b = corners[(i + 1) % 4];
        return TAPS.reduce((sum, p, k) => { const [u, v] = [sub(a, p), sub(b, p)]; return sum + q[k] * Math.atan2(cross(u, v), dot(u, v)) / TAU; }, 0);
      });
      const inside = TAPS.map(p => Math.abs(p[0] - s.cx) < s.w && Math.abs(p[1] - s.cy) < s.h);
      return { q, corners, sides, inside, net: sides.reduce((a, b) => a + b, 0), made: q.reduce((sum, v, i) => sum + (inside[i] ? v : 0), 0), count: inside.filter(Boolean).length };
    },
    readout: [
      { label: 'Four sides', value: s => `$${s.sides.map((v, i) => (i && v >= 0 ? `+ ${num(v)}` : num(v).replace('-', i ? '- ' : '-'))).join(' ')} = ${num(s.net)}$`, hue: 'cobalt' },
      { label: 'Made inside', value: s => txt(s.made), hue: 'marigold' }
    ],
    describe: s => `A box around ${s.count} of three sources with strengths ${s.q.map(v => txt(v)).join(', ')}. The flux out of its bottom, right, top, and left sides is ${s.sides.map(v => txt(v)).join(', ')}. The total is ${txt(s.net)}, equal to the strength inside.`,
    goals: {
      empty: { prompt: 'Place the box where flow passes through it but the total is zero because no source is inside.', check: s => s.count === 0 && s.w * s.h > 0.2, solution: { cx: -1.4, cy: -1.6, w: 0.6, h: 0.6 } },
      cancel: { prompt: 'Enclose a source and a drain that cancel exactly.', check: s => s.count >= 2 && Math.abs(s.made) < 1e-9, solution: { cx: 1.2, cy: -0.1, w: 0.8, h: 1.6 } },
      drain: { prompt: 'Make the total flux negative.', check: s => s.net < -0.5, solution: { cx: 1.5, cy: 1, w: 0.6, h: 0.6 } },
      all: { prompt: 'Enclose all three.', check: s => s.count === 3, solution: { cx: 0, cy: 0, w: 2.2, h: 1.8 } }
    },
    build(fig) {
      const flow = (x, y, s) => TAPS.reduce((sum, p, k) => { const d = [x - p[0], y - p[1]]; const r = dot(d, d) + 1e-4; return add(sum, mul(d, s.q[k] / (TAU * r))); }, O);
      fig.field((x, y, s) => (TAPS.some(p => Math.hypot(x - p[0], y - p[1]) < 0.3) ? null : flow(x, y, s)), { hue: 'muted', spacing: () => (fig.narrow ? 38 : 50), opacity: 0.75, max: 0.35 });
      fig.polygon(s => s.corners, { hue: 'marigold', fill: s => (s.count ? 0.2 : 0.08), stroke: 'ink', width: 3, key: true });
      TAPS.forEach((p, k) => {
        fig.circle(p, () => fig.len(17), { hue: s => (s.q[k] < 0 ? 'persimmon' : 'cobalt'), fill: 'solid', stroke: 'paper', width: 2.5, show: s => s.q[k] !== 0 });
        fig.label(p, s => (s.q[k] > 0 ? `+${s.q[k]}` : num(s.q[k])), { prefer: 'c', pin: true, hue: 'paper', size: 'sm', show: s => s.q[k] !== 0 });
      });
      /* Arrows across the sides show how much passes at each place: out in blue, in in red. */
      const OUT = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      fig.custom(ctx => {
        const s = ctx.state;
        const nodes = [];
        s.corners.forEach((a, i) => {
          const b = s.corners[(i + 1) % 4];
          const count = Math.max(2, Math.round(norm(sub(b, a)) * ctx.unit / 34));
          for (let k = 0; k < count; k++) {
            const p = mix(a, b, (k + 0.5) / count);
            const through = dot(flow(p[0], p[1], s), OUT[i]);
            const len = clamp(Math.abs(through) * 105, 0, 44);
            if (len < 5) continue;
            const c = ctx.px(p);
            const n = [OUT[i][0], -OUT[i][1]];
            const [from, to] = through > 0 ? [c, [c[0] + n[0] * len, c[1] + n[1] * len]] : [[c[0] + n[0] * len, c[1] + n[1] * len], c];
            const u = through > 0 ? n : mul(n, -1);
            const back = [to[0] - u[0] * 8, to[1] - u[1] * 8];
            nodes.push(ctx.el('path', { d: `M${from.join(' ')}L${back.join(' ')}`, hue: through > 0 ? 'cobalt' : 'persimmon', stroke: 'hue', width: 3 }));
            nodes.push(ctx.el('path', { d: `M${to.join(' ')}L${back[0] - u[1] * 5} ${back[1] + u[0] * 5}L${back[0] + u[1] * 5} ${back[1] - u[0] * 5}Z`, hue: through > 0 ? 'cobalt' : 'persimmon', fill: 'solid', stroke: 'hue', width: 1.5 }));
          }
        });
        return nodes;
      }, { layer: 'main' });
      const keep = (c, half, lo, hi) => clamp(c, Math.min(lo + half, 0), Math.max(hi - half, 0));
      fig.handle({
        at: s => [s.cx, s.cy], step: 0.1, hue: 'ink', name: 'Move the box',
        to: (p, s) => ({ cx: snapTo(keep(p[0], s.w, fig.bounds.x[0] + 0.1, fig.bounds.x[1] - 0.1), 0.1), cy: snapTo(keep(p[1], s.h, fig.bounds.y[0] + 0.1, fig.bounds.y[1] - 0.1), 0.1) }),
        valueText: s => `center ${pairText([s.cx, s.cy], 1)}, total flux ${txt(s.net)}`
      });
      fig.handle({
        at: s => [s.cx + s.w, s.cy + s.h], step: 0.1, hue: 'marigold', name: 'Resize the box',
        to: (p, s) => ({ w: snapTo(clamp(p[0] - s.cx, 0.4, 3.6), 0.1), h: snapTo(clamp(p[1] - s.cy, 0.4, 2.4), 0.1) }),
        valueText: s => `${txt(2 * s.w)} wide, ${txt(2 * s.h)} high, total flux ${txt(s.net)}`
      });
    }
  });

  /* ---------- One region, two orders of integration ---------- */
  const REGIONS = {
    lens: {
      label: 'Lens', view: { x: [-0.35, 2.6], y: [-0.55, 4.7] }, x: [0, 2], y: [0, 4],
      low: x => x * x, high: x => 2 * x, left: y => y / 2, right: y => Math.sqrt(Math.max(0, y)),
      lowTex: 'x^2', highTex: '2x', leftTex: 'y/2', rightTex: '\\sqrt{y}',
      dydx: '\\int_0^2\\!\\int_{x^2}^{2x} dy\\,dx', dxdy: '\\int_0^4\\!\\int_{y/2}^{\\sqrt{y}} dx\\,dy', steps: [[1, 1], [1, 1]]
    },
    triangle: {
      label: 'Triangle', view: { x: [-0.35, 2.6], y: [-0.35, 2.4] }, x: [0, 2], y: [0, 2],
      low: () => 0, high: x => x, left: y => y, right: () => 2, lowTex: '0', highTex: 'x', leftTex: 'y', rightTex: '2',
      dydx: '\\int_0^2\\!\\int_0^{x} dy\\,dx', dxdy: '\\int_0^2\\!\\int_{y}^{2} dx\\,dy'
    },
    tent: {
      label: 'Tent', view: { x: [-0.3, 2.45], y: [-0.18, 1.35] }, x: [0, 2], y: [0, 1],
      low: () => 0, high: x => Math.min(x, 2 - x), left: y => y, right: y => 2 - y, lowTex: '0', highTex: x => (x < 1 ? 'x' : '2 - x'), leftTex: 'y', rightTex: '2 - y',
      dydx: '\\int_0^1\\!\\int_0^{x} dy\\,dx + \\int_1^2\\!\\int_0^{2-x} dy\\,dx', dxdy: '\\int_0^1\\!\\int_{y}^{2-y} dx\\,dy', pieces: { dydx: 2 }
    }
  };
  const span01 = (f, g, a, b) => { const n = 400; let sum = 0; for (let i = 0; i < n; i++) { const v = a + (b - a) * (i + 0.5) / n; sum += Math.max(0, g(v) - f(v)); } return sum * (b - a) / n; };
  /* The sweep position that leaves half of the area behind, found by bisection. */
  function halfSweep(region, order) {
    const r = REGIONS[region];
    const [outer, from, to] = order === 'dydx' ? [r.x, r.low, r.high] : [r.y, r.left, r.right];
    const half = span01(from, to, outer[0], outer[1]) / 2;
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 20; i++) { const p = (lo + hi) / 2; if (span01(from, to, outer[0], lerp(outer[0], outer[1], p)) < half) lo = p; else hi = p; }
    return snapTo((lo + hi) / 2, 0.01);
  }
  W.register({
    id: 'multi.region-order',
    title: 'One region, two ways to slice it',
    tags: ['multivariable', 'double integral', 'order of integration', 'calculus-3::multiple-integrals', 'calculus3::multiple-integrals'],
    params: {
      region: { default: 'lens', options: Object.keys(REGIONS), label: 'Region' },
      order: { default: 'dydx', options: ['dydx', 'dxdy'], label: 'Order' },
      p: { default: 0.45, min: 0, max: 1, step: 0.01, label: 'Sweep' },
      ask: { default: false, label: 'Question marks for the ends of a level strip. The two boundary curves of the lens carry their equations' }
    },
    view: w => (w < 480 ? { x: [0, 5], y: [0, 4.6] } : { x: [0, 8], y: [0, 5] }), equal: true, pad: 6, maxHeight: 450,
    derive(s) {
      const r = REGIONS[s.region] || REGIONS.lens;
      const upright = s.order === 'dydx';
      const outer = upright ? r.x : r.y;
      const [from, to] = upright ? [r.low, r.high] : [r.left, r.right];
      const at = lerp(outer[0], outer[1], s.p);
      const total = span01(from, to, outer[0], outer[1]);
      return { upright, outer, at, from: from(at), to: to(at), total, swept: s.p > 0 ? span01(from, to, outer[0], at) : 0, pieces: (r.pieces && r.pieces[s.order]) || 1 };
    },
    controls: [
      { type: 'segmented', key: 'order', label: 'Inner strips', animate: null, options: [{ value: 'dydx', label: 'Upright' }, { value: 'dxdy', label: 'Level' }] },
      { type: 'segmented', key: 'region', label: 'Region', animate: null, hideLabel: true, options: Object.keys(REGIONS).map(value => ({ value, label: REGIONS[value].label })) }
    ],
    readout: [
      { label: 'Area swept', value: s => txt(s.swept, 3), hue: 'cobalt' },
      { label: 'Whole region', value: s => txt(s.total, 3) }
    ],
    describe: s => s.ask ? `A ${s.region} region cut into ${s.upright ? 'vertical' : 'horizontal'} strips. The marked strip lies at ${s.upright ? 'x' : 'y'} = ${txt(s.at)}. Its two ends are yours to find.` : `A ${s.region} region cut into ${s.upright ? 'vertical' : 'horizontal'} strips. At ${s.upright ? 'x' : 'y'} = ${txt(s.at)} the strip runs from ${txt(s.from)} to ${txt(s.to)}. The strips up to here cover ${txt(s.swept, 3)} of the area ${txt(s.total, 3)}. This order needs ${s.pieces === 1 ? 'one integral' : 'two integrals'}.`,
    goals: {
      switch: { prompt: 'Cut the region into level strips instead.', check: s => s.order === 'dxdy', solution: { order: 'dxdy' } },
      whole: { prompt: 'Sweep across the whole region.', check: s => s.p > 0.995, solution: { p: 1 } },
      half: { prompt: 'Stop when the strips cover half of the area.', check: s => Math.abs(s.swept / s.total - 0.5) < 0.012, solution: s => ({ p: halfSweep(s.region, s.order) }) },
      'two-pieces': { prompt: 'Find a region and an order for which one integral is not enough.', check: s => s.pieces === 2, solution: { region: 'tent', order: 'dydx' } }
    },
    build(fig) {
      const region = s => REGIONS[s.region];
      const plot = pane(fig, { box: (s, f) => (f.narrow ? [0, 0, 5, 4.6] : [0, 0, 8, 5]), x: s => region(s).view.x, y: s => region(s).view.y, grid: s => (s.region === 'tent' ? [0.5, 0.5] : [1, 1]), ticks: true });
      const outline = s => {
        const r = region(s);
        const n = 60;
        const list = [];
        for (let i = 0; i <= n; i++) { const x = lerp(r.x[0], r.x[1], i / n); list.push([x, r.low(x)]); }
        for (let i = n; i >= 0; i--) { const x = lerp(r.x[0], r.x[1], i / n); list.push([x, r.high(x)]); }
        return list.map(p => plot.at(p, s));
      };
      const slab = (s, a, b) => {
        const r = region(s);
        const m = (a + b) / 2;
        const q = s.upright ? [[a, r.low(m)], [b, r.low(m)], [b, r.high(m)], [a, r.high(m)]] : [[r.left(m), a], [r.right(m), a], [r.right(m), b], [r.left(m), b]];
        return q.map(p => plot.at(p, s));
      };
      fig.polygon(outline, { hue: 'cobalt', fill: 0.1, stroke: 'none' });
      fig.custom(ctx => {
        const s = ctx.state;
        const n = 16;
        const shape = list => `M${list.map(p => ctx.px(p).map(v => v.toFixed(1)).join(' ')).join('L')}Z`;
        const done = [];
        for (let i = 0; i < n; i++) {
          const [a, b] = [i, i + 1].map(k => lerp(s.outer[0], s.outer[1], k / n));
          if (b <= s.at + 1e-9) done.push(shape(slab(s, a, b)));
          else if (a < s.at) done.push(shape(slab(s, a, s.at)));
        }
        return done.length ? ctx.el('path', { d: done.join(''), hue: 'cobalt', fill: 0.45, stroke: 'hue', width: 1.25 }) : null;
      }, { layer: 'fill' });
      fig.polygon(outline, { stroke: 'ink', width: 3 });
      const ends = [s => plot.at(s.upright ? [s.at, s.from] : [s.from, s.at], s), s => plot.at(s.upright ? [s.at, s.to] : [s.to, s.at], s)];
      fig.segment(ends[0], ends[1], { hue: 'persimmon', width: 7, key: true });
      const named = (v, x) => (typeof v === 'function' ? v(x) : v);
      const open = s => Math.abs(s.to - s.from) > 0.02;
      const small = fig.narrow ? 'sm' : undefined;
      /* The upper bound of an upright strip sits just past the strip, on the side away from the boundary curve. */
      fig.label(ends[1], s => (s.ask ? 'y =\\ ?' : `y = ${named(region(s).highTex, s.at)}`), facing(fig, s => (s.region === 'tent' && s.at > 1 ? 0.35 : -0.5), { hue: 'persimmon', size: small, r: 11, pin: true, priority: 3, show: s => s.upright && open(s) }));
      ends.forEach((at, i) => {
        fig.point(at, { hue: 'persimmon', r: 6.5, show: open });
        fig.label(at, s => { const r = region(s); return s.ask ? `${s.upright ? 'y' : 'x'} =\\ ?` : s.upright ? `y = ${r.lowTex}` : `x = ${i ? r.rightTex : r.leftTex}`; },
          facing(fig, s => (s.upright ? 'se' : i ? 'e' : 'w'), { hue: 'persimmon', size: small, r: 11, priority: 3, show: s => open(s) && !(i && s.upright) }));
      });
      fig.segment(s => plot.at(s.upright ? [s.at, s.outer && 0] : [0, s.at], s), ends[0], { hue: 'persimmon', width: 1.75, dash: '4 5' });
      fig.handle({
        at: s => plot.at(s.upright ? [s.at, 0] : [0, s.at], s),
        to(p, s) { const q = plot.back(p, s); return { p: ((s.upright ? q[0] : q[1]) - s.outer[0]) / (s.outer[1] - s.outer[0]) }; },
        key: 'p', snap: 0.01, step: 0.01, hue: 'persimmon', name: 'Sweep position', valueText: s => `${s.upright ? 'x' : 'y'} is ${txt(s.at)}, area ${txt(s.swept, 3)}`
      });
      fig.label(s => [plot.at(O, s)[0], plot.box(s)[3]], s => region(s)[s.order], { prefer: 'se', pin: true, r: 12, priority: 6, size: fig.narrow ? 'sm' : undefined, show: s => !s.ask });
      /* With the strip ends hidden, the reader works from the equations of the two curves. */
      const lens = s => s.ask && s.region === 'lens';
      fig.label(s => plot.at([1.8, 3.6], s), 'y = 2x', { hue: 'ink', size: small, prefer: 'w', r: 12, show: lens });
      fig.label(s => plot.at([1.55, 1.55 * 1.55], s), 'y = x^2', { hue: 'ink', size: small, prefer: 'e', r: 12, show: lens });
    }
  });

  /* ---------- The polar area element ---------- */
  W.register({
    id: 'multi.polar-element',
    title: 'Why polar area carries an extra r',
    tags: ['multivariable', 'polar coordinates', 'double integral', 'jacobian', 'calculus3::multiple-integrals'],
    params: {
      r: { default: 2, min: 0.5, max: 4.5, step: 0.1, label: 'Distance r' }, theta: { default: 38, min: 15, max: 75, step: 1, label: 'Angle' },
      dr: { default: 0.6, min: 0.2, max: 1, step: 0.1, label: 'Radial step' }, dth: { default: 14, min: 6, max: 30, step: 2, label: 'Angular step in degrees' }
    },
    view: { x: [-0.55, 5.6], y: [-0.55, 4.05] }, equal: true, pad: 0, maxHeight: 470,
    derive(s) {
      const wide = s.dth * DEG;
      return { wide, arc: s.r * wide, area: s.r * s.dr * wide, flat: s.dr * wide, ratio: s.r };
    },
    controls: [
      { type: 'slider', key: 'dr', label: '$dr$' },
      { type: 'slider', key: 'dth', label: '$d\\theta$', unit: '°' }
    ],
    readout: [
      { label: 'Area', value: s => `$r\\,dr\\,d\\theta = ${num(s.r)} \\cdot ${num(s.dr)} \\cdot ${num(s.wide)} = ${num(s.area)}$`, hue: 'persimmon' },
      { label: 'Compared with r = 1', value: s => `${txt(s.ratio, 1)} times` }
    ],
    describe: s => `A small piece of a polar grid at distance ${txt(s.r)}, ${txt(s.dr)} deep and ${txt(s.dth, 0)} degrees wide. Its curved side has length ${txt(s.arc)} and its area is ${txt(s.area)}. The piece with the same steps at distance 1 has area ${txt(s.flat)}.`,
    goals: {
      triple: { prompt: 'Keep both steps and make the area three times as large as at $r = 1$.', goal: { state: 'r', near: 3, tolerance: 0.05 }, solution: { r: 3 } },
      plain: { prompt: 'Find the distance at which the area is exactly $dr\\,d\\theta$.', goal: { state: 'r', near: 1, tolerance: 0.04 }, solution: { r: 1 } },
      square: { prompt: 'Make the piece nearly square: equal depth and width.', check: s => Math.abs(s.arc - s.dr) < 0.035, solution: s => { const r = snapTo(s.dr / s.wide, 0.1); return r >= 0.5 && r <= 4.5 ? { r } : { r: 2.5, dr: 0.6, dth: 14 }; } }
    },
    build(fig) {
      framed(fig);
      const Q = Math.PI / 2;
      const ring = (r, a, dr, da) => { const out = []; for (let i = 0; i <= 16; i++) out.push(polar(r + dr / 2, a - da / 2 + da * i / 16)); for (let i = 16; i >= 0; i--) out.push(polar(Math.max(0, r - dr / 2), a - da / 2 + da * i / 16)); return out; };
      fig.custom(ctx => {
        const c = ctx.px(O);
        const u = ctx.unit;
        let d = '';
        for (let r = 1; r <= 7; r++) d += `M${c[0] + r * u} ${c[1]}A${r * u} ${r * u} 0 0 0 ${c[0]} ${c[1] - r * u}`;
        for (let k = 0; k <= 6; k++) { const p = ctx.px(polar(9, k * Q / 6)); d += `M${c[0]} ${c[1]}L${p[0]} ${p[1]}`; }
        return ctx.el('path', { d, stroke: 'grid', width: 1.25 });
      }, { layer: 'grid' });
      fig.segment([-1, 0], [9, 0], { stroke: 'muted', width: 1.75 });
      fig.segment([0, -1], [0, 9], { stroke: 'muted', width: 1.75 });
      /* The wedge between two rays: the same angle spans more length farther out. */
      fig.polygon(s => [O, polar(9, s.theta * DEG - s.wide / 2), polar(9, s.theta * DEG + s.wide / 2)], { hue: 'persimmon', fill: 0.07, stroke: 'none' });
      [-1, 1].forEach(k => fig.segment(O, s => polar(9, s.theta * DEG + k * s.wide / 2), { hue: 'persimmon', width: 1.75, dash: '4 6' }));
      fig.polygon(s => ring(1, s.theta * DEG, s.dr, s.wide), { hue: 'cobalt', fill: 0.25, stroke: 'hue', width: 2, dash: '5 4' });
      fig.polygon(s => ring(s.r, s.theta * DEG, s.dr, s.wide), { hue: 'persimmon', fill: 0.5, stroke: 'ink', width: 2.75, key: true });
      fig.label(s => polar(1, s.theta * DEG + s.wide / 2), 'r = 1', facing(fig, s => s.theta * DEG + Q, { hue: 'cobalt', r: 8, show: s => Math.abs(s.r - 1) > 0.45 }));
      fig.label(s => polar(s.r, s.theta * DEG + s.wide / 2), 'dr', facing(fig, s => s.theta * DEG + Q, { hue: 'ink', r: 7, priority: 4 }));
      fig.label(s => polar(s.r + s.dr / 2, s.theta * DEG), 'r\\,d\\theta', facing(fig, s => s.theta * DEG, { hue: 'ink', r: 9, pin: true, priority: 4 }));
      fig.segment(O, s => polar(Math.max(0, s.r - s.dr / 2), s.theta * DEG), { stroke: 'ink', width: 2 });
      fig.label(s => polar(s.r * 0.48, s.theta * DEG), 'r', facing(fig, s => s.theta * DEG - Q, { r: 8, show: s => s.r > 1.7 }));
      fig.point(O, { r: 4.5 });
      fig.handle({
        at: s => polar(s.r, s.theta * DEG),
        to: p => ({ r: snapTo(norm(p), 0.1), theta: snapTo(Math.atan2(p[1], p[0]) / DEG, 1) }),
        step: 0.12, hue: 'persimmon', name: 'Position of the piece', valueText: s => `distance ${txt(s.r)}, angle ${txt(s.theta, 0)} degrees, area ${txt(s.area)}`
      });
    }
  });

  /* ---------- The circle that hugs a curve ---------- */
  const TRACES = {
    parabola: { label: 'Parabola', at: u => { const x = (u - 0.5) * 5.6; return [x, 0.5 * x * x - 1.6]; }, d1: u => { const x = (u - 0.5) * 5.6; return [1, x]; }, d2: () => [0, 1], find: p => p[0] / 5.6 + 0.5 },
    wave: { label: 'Wave', at: u => { const x = (u - 0.5) * 7.6; return [x, 1.4 * Math.sin(1.3 * x)]; }, d1: u => [1, 1.82 * Math.cos(1.3 * (u - 0.5) * 7.6)], d2: u => [0, -2.366 * Math.sin(1.3 * (u - 0.5) * 7.6)], find: p => p[0] / 7.6 + 0.5 },
    ellipse: { label: 'Ellipse', at: u => [2.8 * Math.cos(u * TAU), 1.7 * Math.sin(u * TAU)], d1: u => [-2.8 * Math.sin(u * TAU), 1.7 * Math.cos(u * TAU)], d2: u => [-2.8 * Math.cos(u * TAU), -1.7 * Math.sin(u * TAU)], find: p => (Math.atan2(p[1] / 1.7, p[0] / 2.8) / TAU + 1) % 1 }
  };
  const bendAt = (trace, u) => { const [v, a] = [trace.d1(u), trace.d2(u)]; return cross(v, a) / Math.pow(norm(v), 3); };
  const sharpest = {};
  Object.keys(TRACES).forEach(name => { let top = 0; for (let i = 0; i <= 1000; i++) top = Math.max(top, Math.abs(bendAt(TRACES[name], i / 1000))); sharpest[name] = top; });
  /* The step of the slider with the highest score; among equals, the one nearest to where the point is. */
  function bestPlace(score, near) {
    const places = Array.from({ length: 101 }, (_, i) => i / 100);
    const top = Math.max(...places.map(score));
    return places.filter(u => score(u) > top * 0.9999).sort((a, b) => Math.abs(a - near) - Math.abs(b - near))[0];
  }
  W.register({
    id: 'multi.curvature',
    title: 'The circle that hugs a curve',
    tags: ['multivariable', 'curvature', 'osculating circle', 'normal', 'calculus3::vector-functions-motion'],
    params: {
      trace: { default: 'parabola', options: Object.keys(TRACES), label: 'Curve' },
      u: { default: 0.64, min: 0, max: 1, step: 0.01, label: 'Place on the curve' },
      centers: { default: false, label: 'Trace the centers' }
    },
    view: { x: [-4.1, 4.1], y: [-2.8, 2.8] }, equal: true, pad: 0, maxHeight: 460,
    derive(s) {
      const trace = TRACES[s.trace] || TRACES.parabola;
      const p = trace.at(s.u);
      const tangent = unit(trace.d1(s.u));
      const signed = bendAt(trace, s.u);
      const left = [-tangent[1], tangent[0]];
      const inward = mul(left, signed < 0 ? -1 : 1);
      const bend = Math.abs(signed);
      const radius = bend > 1e-9 ? 1 / bend : Infinity;
      return { p, tangent, inward, bend, radius, center: radius < 60 ? add(p, mul(inward, radius)) : null, share: bend / sharpest[s.trace] };
    },
    controls: [
      { type: 'segmented', key: 'trace', label: 'Curve', hideLabel: true, animate: null, options: Object.keys(TRACES).map(value => ({ value, label: TRACES[value].label })) },
      { type: 'toggle', key: 'centers', label: 'Trace the centers' }
    ],
    readout: [
      { label: 'Curvature', value: s => txt(s.bend), hue: 'persimmon' },
      { label: 'Radius', value: s => (s.radius > 60 ? 'endless' : txt(s.radius)) }
    ],
    describe: s => `A ${s.trace} with a circle that touches it at ${pairText(s.p)} and bends just as much there. Curvature is ${txt(s.bend)}. ${s.center ? `The radius is ${txt(s.radius)} and the center is ${pairText(s.center)}.` : 'The curve is straight at this point, so the circle has become a line.'}`,
    goals: {
      tightest: { prompt: 'Find the place where the curve bends most.', check: s => s.share > 0.995, solution: s => ({ u: bestPlace(u => Math.abs(bendAt(TRACES[s.trace], u)), s.u) }) },
      flat: { prompt: 'Find a place where the circle opens into a straight line.', check: s => s.bend < 0.03, solution: { trace: 'wave', u: 0.5 } },
      unit: { prompt: 'Find a place where the circle has radius 1.', check: s => Math.abs(s.radius - 1) < 0.06, solution: { trace: 'parabola', u: 0.5 } }
    },
    build(fig) {
      fig.grid({ step: 1 });
      const near = s => s.radius < 60;
      const evolute = (u, s) => { const t = TRACES[s.trace]; const k = bendAt(t, u); if (Math.abs(k) < 0.04) return null; const v = unit(t.d1(u)); return add(t.at(u), mul([-v[1], v[0]], 1 / k)); };
      fig.parametric(evolute, [0, 1], { hue: 'persimmon', width: 2.25, dash: '2 7', samples: 400, show: s => s.centers });
      fig.circle(s => s.center || O, s => (near(s) ? s.radius : 0), { hue: 'persimmon', fill: 0.13, stroke: 'hue', width: 3, key: true, show: near });
      fig.line(s => s.p, s => add(s.p, s.tangent), { hue: 'persimmon', width: 3, show: s => !near(s) });
      fig.parametric((u, s) => TRACES[s.trace].at(u), [0, 1], { hue: 'cobalt', width: 4.5, samples: 300 });
      fig.segment(s => s.p, s => s.center || s.p, { hue: 'persimmon', width: 2, dash: '5 5', show: near, label: { tex: s => `\\rho = ${num(s.radius)}`, hue: 'persimmon', priority: 3, show: s => s.radius > 0.8 && inFrame(fig, mix(s.p, s.center || s.p, 0.5), 0.5) } });
      fig.point(s => s.center || [99, 99], { hue: 'persimmon', r: 5.5, show: s => near(s) && inFrame(fig, s.center, 0) });
      fig.vector(s => s.p, s => add(s.p, mul(s.tangent, 1.15)), { stroke: 'ink', hue: 'ink', width: 4, label: { tex: '\\mathbf{T}', hue: 'ink', priority: 4 } });
      fig.vector(s => s.p, s => add(s.p, mul(s.inward, 1.15)), { stroke: 'ink', hue: 'ink', width: 4, label: { tex: '\\mathbf{N}', hue: 'ink', priority: 4 }, show: near });
      fig.handle({
        at: s => s.p,
        to(p, s) {
          const trace = TRACES[s.trace];
          let best = [Infinity, s.u];
          for (let i = 0; i <= 200; i++) { const q = trace.at(i / 200); const d = inFrame(fig, q, 0.15) ? norm(sub(q, p)) : Infinity; if (d < best[0]) best = [d, i / 200]; }
          return { u: best[1] };
        },
        key: 'u', step: 0.01, hue: 'cobalt', name: 'Point on the curve', valueText: s => `curvature ${txt(s.bend)}, radius ${near(s) ? txt(s.radius) : 'endless'}`, show: s => inFrame(fig, s.p, 0.1)
      });
    }
  });

  /* ---------- Limits along paths ---------- */
  const APPROACH = {
    ratio: { label: '$\\frac{2xy}{x^2 + y^2}$', f: (x, y) => 2 * x * y / (x * x + y * y), line: a => Math.sin(2 * a), bend: () => 0 },
    trap: { label: '$\\frac{2x^2y}{x^4 + y^2}$', f: (x, y) => 2 * x * x * y / (x * x * x * x + y * y), line: () => 0, bend: k => 2 * k / (1 + k * k) },
    tame: { label: '$\\frac{x^2y}{x^2 + y^2}$', f: (x, y) => x * x * y / (x * x + y * y), line: () => 0, bend: () => 0 }
  };
  const REACH = 1.55;
  W.register({
    id: 'multi.path-limit',
    title: 'Does every path agree?',
    tags: ['multivariable', 'limit', 'path', 'continuity', 'calculus-3::limits-several-variables'],
    params: {
      f: { default: 'ratio', options: Object.keys(APPROACH), label: 'Function' },
      path: { default: 'line', options: ['line', 'parabola'], label: 'Path' },
      angle: { default: 20, min: -180, max: 180, step: 1, label: 'Direction of the line' },
      k: { default: 0.4, min: -3, max: 3, step: 0.1, label: 'Coefficient of the parabola' },
      s: { default: 0.75, min: 0, max: 1, step: 0.01, label: 'Distance left' }
    },
    view: w => (w < 480 ? { x: [-3, 3], y: [-3.9, 1.9] } : { x: [-4.2, 4.2], y: [-3.9, 1.9] }), equal: true, pad: 0, maxHeight: 460,
    derive(s) {
      const spec = APPROACH[s.f] || APPROACH.ratio;
      const span = Math.min(1.6, Math.sqrt(1.6 / Math.max(0.01, Math.abs(s.k))));
      const at = q => (s.path === 'line' ? polar(REACH * q, s.angle * DEG) : [span * q, s.k * span * span * q * q]);
      const limit = s.path === 'line' ? spec.line(s.angle * DEG) : spec.bend(s.k);
      const value = q => { const p = at(q); return Math.abs(p[0]) + Math.abs(p[1]) < 1e-9 ? limit : spec.f(p[0], p[1]); };
      return { at, value, limit: Math.abs(limit) < 1e-12 ? 0 : limit, spot: at(s.s), now: value(s.s), start: at(1) };
    },
    controls: [
      { type: 'segmented', key: 'f', label: 'Function', hideLabel: true, animate: null, options: Object.keys(APPROACH).map(value => ({ value, label: APPROACH[value].label })) },
      { type: 'segmented', key: 'path', label: 'Path', hideLabel: true, animate: null, options: [{ value: 'line', label: 'Line' }, { value: 'parabola', label: 'Parabola' }] },
      { type: 'play', key: 's', label: 'Approach', from: 1, to: 0, duration: 3600 }
    ],
    readout: [
      { label: 'Path', value: s => (s.path === 'line' ? `line at ${txt(s.angle, 0)}°` : `$y = ${linearTex(Number(num(s.k)), 0, 'x^2')}$`) },
      { label: 'Value here', value: s => txt(s.now), hue: 'teal' },
      { label: 'Limit on this path', value: s => txt(s.limit) }
    ],
    describe: s => `A map of a function that has no value at the origin. A ${s.path === 'line' ? `straight line at ${txt(s.angle, 0)} degrees` : `parabola with coefficient ${txt(s.k)}`} leads to the origin. At ${Math.round(s.s * 100)} percent of the way out the value is ${txt(s.now)}. Along this path the values approach ${txt(s.limit)}.`,
    goals: {
      top: { prompt: 'Find a path on which the values approach 1.', check: s => s.limit > 0.985, solution: { f: 'ratio', path: 'line', angle: 45 } },
      negative: { prompt: 'Find a path to the same point with a limit below $-0.5$.', check: s => s.limit < -0.5, solution: { f: 'ratio', path: 'line', angle: -45 } },
      trap: { prompt: 'For the second function every line gives 0. Find a path that does not.', check: s => s.f === 'trap' && Math.abs(s.limit) > 0.3, solution: { f: 'trap', path: 'parabola', k: 1 } },
      agree: { prompt: 'Find the function whose limit is 0 on every path shown here.', check: s => s.f === 'tame', solution: { f: 'tame' } }
    },
    build(fig) {
      const FLOOR = -1.92;
      const maps = Object.keys(APPROACH).map(name => { const on = s => s.f === name; return [fig.heat((x, y) => APPROACH[name].f(x, y), { hue: 'persimmon', hueBelow: 'cobalt', range: [-1.05, 1.05], opacity: 0.62, cell: 3 }).show(on), on]; });
      let last = fig.state.f;
      fig.on('change', s => { if (s.f !== last) { last = s.f; maps.forEach(([api, on]) => api.show(on)); } });
      fig.rect(() => [fig.bounds.x[0] - 1, -9], () => fig.bounds.x[1] - fig.bounds.x[0] + 2, 9 + FLOOR, { fill: 'paper', stroke: 'none', round: 0, optional: true });
      fig.segment(() => [fig.bounds.x[0], FLOOR], () => [fig.bounds.x[1], FLOOR], { stroke: 'grid', width: 2 });
      /* The whole path, and the side on which the point travels. */
      const both = q => s => s.path === 'line' ? s.at(q) : [Math.sign(q) * s.at(Math.abs(q))[0], s.at(Math.abs(q))[1]];
      fig.parametric((q, s) => both(q)(s), [-1, 1], { stroke: 'ink', width: 2, dash: '3 6', samples: 60, clip: false });
      fig.parametric((q, s) => s.at(q), [0, 1], { stroke: 'paper', width: 7, samples: 60, clip: false });
      fig.parametric((q, s) => s.at(q), [0, 1], { stroke: 'ink', width: 3.5, samples: 60, clip: false });
      fig.point(O, { r: 6.5, fill: 'paper', stroke: 'ink', width: 2.75 });

      const left = () => fig.bounds.x[0] + (fig.narrow ? 0.55 : 0.7);
      const right = () => fig.bounds.x[1] - (fig.narrow ? 0.4 : 0.6);
      const strip = (q, v) => [lerp(right(), left(), q), -2.92 + 0.72 * clamp(v, -1.15, 1.15)];
      [1, 0, -1].forEach(v => {
        fig.segment(() => strip(1, v), () => strip(0, v), { stroke: v ? 'grid' : 'muted', width: v ? 1.5 : 1.75, dash: v ? '3 6' : null });
        fig.label(() => strip(1, v), num(v), { prefer: 'w', r: 6, pin: true, size: 'sm', halo: false });
      });
      fig.polyline(s => Array.from({ length: 101 }, (_, i) => strip(i / 100, s.value(Math.max(i / 100, 0.001)))), { hue: 'teal', width: 3.5, key: true });
      fig.point(s => strip(0, s.limit), { r: 7, hue: 'teal', open: true, label: { tex: s => num(s.limit), hue: 'teal', prefer: 'nw', priority: 3 } });
      fig.segment(s => strip(s.s, 0), s => strip(s.s, s.now), { hue: 'teal', width: 2, dash: '4 5' });
      fig.point(s => s.spot, { hue: 'teal', r: 9, stroke: 'paper', width: 2.5, show: s => s.s > 0.005 });
      fig.handle({ at: s => strip(s.s, s.now), to: p => ({ s: (right() - p[0]) / (right() - left()) }), key: 's', snap: 0.01, step: -0.02, hue: 'teal', name: 'Distance to the origin', valueText: s => `${Math.round(s.s * 100)} percent of the way out, value ${txt(s.now)}` });
      fig.handle({
        at: s => polar(REACH, s.angle * DEG), to: p => ({ angle: snapTo(Math.atan2(p[1], p[0]) / DEG, 1) }), step: 0.06, hue: 'ink', name: 'Turn the path',
        show: s => s.path === 'line', valueText: s => `line at ${txt(s.angle, 0)} degrees, limit ${txt(s.limit)}`
      });
      fig.handle({
        at: s => s.start, to(p) { const x = Math.max(0.3, p[0]); return { k: clamp(p[1] / (x * x), -3, 3) }; }, key: 'k', snap: 0.1, step: 0.1, hue: 'ink', name: 'Bend the path',
        show: s => s.path === 'parabola', valueText: s => `coefficient ${txt(s.k)}, limit ${txt(s.limit)}`
      });
    }
  });

  /* ---------- The chain rule as a tree of rates ---------- */
  const LINKS = [
    { key: 'xt', from: 't', to: 'x', hue: 'cobalt', name: 'Rate of x with respect to t', tex: h => (h ? '\\partial x/\\partial t' : 'dx/dt') },
    { key: 'yt', from: 't', to: 'y', hue: 'persimmon', name: 'Rate of y with respect to t', tex: h => (h ? '\\partial y/\\partial t' : 'dy/dt') },
    { key: 'zx', from: 'x', to: 'z', hue: 'cobalt', name: 'Rate of z with respect to x', tex: () => '\\partial z/\\partial x' },
    { key: 'zy', from: 'y', to: 'z', hue: 'persimmon', name: 'Rate of z with respect to y', tex: () => '\\partial z/\\partial y' }
  ];
  const rateParam = (value, label) => ({ default: value, min: -2, max: 2, step: 0.5, label });
  W.register({
    id: 'multi.chain-tree',
    title: 'Rates multiply along a branch and add at the top',
    tags: ['multivariable', 'chain rule', 'partial derivative', 'calculus3::multivariable-chain-rule'],
    params: {
      xt: rateParam(1.5, 'Rate of x'), yt: rateParam(1, 'Rate of y'), zx: rateParam(2, 'Rate of z in x'), zy: rateParam(-1, 'Rate of z in y'),
      pulse: { default: 0, min: 0, max: 1, label: 'Nudge' },
      held: { default: false, label: 'Show a second input, held fixed' },
      bars: { default: true, label: 'Show the contributions as bars, and the rates as numbers' }
    },
    /* Without the bars, the picture needs no room for them. */
    view: (w, s) => (s && s.bars === false ? { x: [-3.35, 3.35], y: [-2.8, 2.8] } : w < 480 ? { x: [-3.35, 3.35], y: [-6.35, 2.8] } : { x: [-3.5, 7.6], y: [-2.8, 2.8] }), equal: true, pad: 4,
    minHeight: 640, height: (w, s) => (s && s.bars === false ? Math.round(clamp(w * 0.84, 240, 400)) : w < 480 ? Math.round(w * 1.365) : Math.round(clamp(w * 0.51, 240, 440))),
    derive: s => ({ viaX: s.zx * s.xt, viaY: s.zy * s.yt, total: s.zx * s.xt + s.zy * s.yt }),
    controls: [
      { type: 'play', key: 'pulse', label: 'Nudge t', from: 0, to: 1, duration: 2800 }
    ],
    readout: [
      { label: 'Total rate', value: s => `$${paren(s.zx)} \\cdot ${paren(s.xt)} + ${paren(s.zy)} \\cdot ${paren(s.yt)} = ${num(s.total)}$` }
    ],
    describe: s => `A tree of rates: t drives x at rate ${txt(s.xt)} and y at rate ${txt(s.yt)}. z changes at rate ${txt(s.zx)} per unit of x and ${txt(s.zy)} per unit of y. The branch through x contributes ${txt(s.viaX)}, the branch through y contributes ${txt(s.viaY)}, and the total rate is ${txt(s.total)}.`,
    goals: {
      cancel: { prompt: 'Make the two branches cancel while both are active.', check: s => Math.abs(s.total) < 1e-9 && Math.abs(s.viaX) > 0.01, solution: { xt: 1.5, yt: 2, zx: 2, zy: -1.5 } },
      six: { prompt: 'Make $z$ change 6 times as fast as $t$.', goal: { state: 'total', near: 6, tolerance: 0.001 }, solution: { xt: 2, yt: 1, zx: 2, zy: 2 } },
      'one-branch': { prompt: 'Cut the branch through $x$, so that only $y$ passes the change on.', check: s => Math.abs(s.viaX) < 1e-9 && Math.abs(s.viaY) > 0.01, solution: s => (s.viaY ? { zx: 0 } : { zx: 0, yt: 1, zy: -1 }) }
    },
    build(fig) {
      framed(fig);
      const shift = fig.follow(s => (s.held ? 1 : 0), 'glide');
      const PLACE = { t: () => [-1.15 * shift(), -2.1], x: () => [-2.1, 0], y: () => [2.1, 0], z: () => [0, 2.1] };
      const link = (l, t) => mix(PLACE[l.from](), PLACE[l.to](), t);
      /* The middle part of each branch is a scale from -2 to 2, with 0 at its center. */
      const [LOW, HIGH] = [0.27, 0.73];
      const spot = (l, v) => link(l, lerp(LOW, HIGH, (v + 2) / 4));
      const HELD = [1.15, -2.1];
      ['x', 'y'].forEach(n => fig.segment(HELD, () => PLACE[n](), { stroke: 'muted', width: 2, dash: '3 7', show: s => s.held }));
      LINKS.forEach(l => {
        fig.segment(() => link(l, 0), () => link(l, 1), { hue: l.hue, width: s => 3 + 5 * Math.abs(s[l.key]), opacity: 0.3 });
        fig.segment(() => link(l, 0), () => link(l, 1), { hue: l.hue, width: 2.5, dash: s => (s[l.key] ? null : '4 7') });
        fig.custom(ctx => {
          const a = PLACE[l.from]();
          const u = unit(sub(PLACE[l.to](), a));
          let d = '';
          for (let v = -2; v <= 2; v++) { const p = spot(l, v); const h = v ? 0.07 : 0.15; const [m, n] = [ctx.px([p[0] - u[1] * h, p[1] + u[0] * h]), ctx.px([p[0] + u[1] * h, p[1] - u[0] * h])]; d += `M${m.join(' ')}L${n.join(' ')}`; }
          return ctx.el('path', { d, stroke: 'ink', width: 2 });
        });
        const out = l.to === 'x' || l.from === 'x' ? -1 : 1;
        const lift = l.to === 'z' ? 1 : -1;
        const free = () => (l.key === 'yt' ? mix(link(l, 0.5), [1.5, -1.15], shift()) : link(l, 0.5));
        fig.label(free, s => (s.held && (fig.narrow || !s.bars) ? l.tex(true) : `${l.tex(s.held)} = ${num(s[l.key])}`), facing(fig, s => (s.held && l.from === 't' ? (out < 0 ? Math.PI : 0) : Math.atan2(lift * 0.72, out * 0.7)), {
          /* With a second input the lower left branch is steep, and its knob needs more room beside it. */
          hue: l.hue, size: fig.narrow ? 'sm' : undefined, r: s => (s.held && l.key === 'xt' ? 32 : 22), priority: 4
        }));
      });
      /* The nudge: a bead whose size is the change that reaches that place. */
      fig.dots(s => {
        if (s.pulse <= 0 || s.pulse >= 1) return [];
        const first = clamp(s.pulse / 0.46, 0, 1);
        const second = clamp((s.pulse - 0.52) / 0.46, 0, 1);
        const size = v => clamp(4.5 * Math.sqrt(Math.abs(v)) + (v ? 3 : 0), 0, 22);
        return [0, 1].map(i => {
          const [low, high] = [LINKS[i], LINKS[i + 2]];
          const q = second > 0 ? link(high, second) : link(low, first);
          const amount = second > 0 ? s[low.key] * lerp(1, s[high.key], second) : lerp(1, s[low.key], first);
          return { x: q[0], y: q[1], r: size(amount), hue: low.hue, fill: amount < 0 ? 'paper' : 'solid', stroke: amount < 0 ? 'hue' : 'paper', width: 3 };
        });
      }, { layer: 'front' });
      Object.keys(PLACE).forEach(name => {
        fig.circle(() => PLACE[name](), () => fig.len(fig.narrow ? 17 : 21), { fill: 'paper', stroke: 'ink', width: 2.75, layer: 'front', key: name === 'z' });
        fig.label(() => PLACE[name](), name, { prefer: 'c', pin: true, size: 'lg', priority: 6 });
      });
      fig.circle(HELD, () => fig.len(fig.narrow ? 17 : 21), { fill: 'paper', stroke: 'muted', width: 2, dash: '3 5', layer: 'front', show: s => s.held });
      fig.label(HELD, 's', { prefer: 'c', pin: true, size: 'lg', show: s => s.held });
      LINKS.forEach(l => fig.handle({
        at: s => spot(l, s[l.key]),
        to(p) { const [a, b] = [spot(l, -2), spot(l, 2)]; const d = sub(b, a); return { [l.key]: -2 + 4 * dot(sub(p, a), d) / dot(d, d) }; },
        key: l.key, snap: 0.5, step: 0.5, hue: l.hue, name: l.name, valueText: s => txt(s[l.key])
      }));

      /* Contributions as signed bars on one scale. */
      const base = () => (fig.narrow ? [0, -4.6] : [5.55, -0.1]);
      const tall = v => v * (fig.narrow ? 0.15 : 0.25);
      const wide = () => (fig.narrow ? 1.9 : 1.3);
      const BARS = [['viaX', 'cobalt', 'x'], ['viaY', 'persimmon', 'y'], ['total', 'iris', null]];
      fig.segment(() => add(base(), [-1.62 * wide(), 0]), () => add(base(), [1.62 * wide(), 0]), { stroke: 'muted', width: 1.75, show: s => s.bars });
      BARS.forEach(([key, hue, via], i) => {
        const x = () => base()[0] + (i - 1) * wide() * 1.06;
        const top = s => base()[1] + tall(s[key]);
        fig.rect(s => [x() - 0.42, Math.min(base()[1], top(s))], 0.84, s => Math.abs(tall(s[key])), { hue, fill: 'solid', stroke: 'none', round: 4, key: i === 2, show: s => s.bars });
        fig.label(s => [x(), top(s)], s => num(s[key]), facing(fig, s => (s[key] < 0 ? 's' : 'n'), { hue, r: 5, pin: true, priority: 5, show: s => s.bars }));
        fig.label(s => [x(), base()[1]], via ? `\\text{via }${via}` : '\\text{total}', facing(fig, s => (s[key] < 0 ? 'n' : 's'), { hue: 'ink', size: 'sm', r: 6, pin: true, priority: 5, show: s => s.bars }));
      });
    }
  });

  /* ---------- A parameter grid becomes a surface ---------- */
  const SHEETS = {
    sphere: {
      label: 'Sphere', u: [0, Math.PI], v: [0, TAU], cells: [9, 18], names: ['\\varphi', '\\theta'], scale: 2.1, drop: 0, tilt: 24, spin: v => v + 0.35, closed: true,
      at: (u, v) => [Math.sin(u) * Math.cos(v), Math.sin(u) * Math.sin(v), Math.cos(u)]
    },
    bowl: {
      label: 'Bowl', u: [0, 1.4], v: [0, TAU], cells: [7, 18], names: ['r', '\\theta'], scale: 1.5, drop: -0.95, tilt: 38, spin: v => v + Math.PI + 0.4,
      at: (u, v) => [u * Math.cos(v), u * Math.sin(v), 0.75 * u * u]
    },
    tube: {
      label: 'Cylinder', u: [-1, 1], v: [0, TAU], cells: [8, 18], names: ['z', '\\theta'], scale: 1.75, drop: 0, tilt: 20, spin: v => v + 0.35,
      at: (u, v) => [Math.cos(v), Math.sin(v), u]
    },
    sheet: {
      label: 'Hilly sheet', u: [-1.4, 1.4], v: [-1.4, 1.4], cells: [12, 12], names: ['y', 'x'], scale: 1.24, drop: 0, tilt: 52, spin: () => -1.05,
      at: (u, v) => [v, u, -0.55 * Math.sin(2.1 * v) * Math.cos(1.6 * u)]
    }
  };
  const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function tangents(sheet, u, v) {
    const e = 1e-5;
    const diff = (p, q) => p.map((x, i) => (x - q[i]) / (2 * e));
    return [diff(sheet.at(u + e, v), sheet.at(u - e, v)), diff(sheet.at(u, v + e), sheet.at(u, v - e))];
  }
  /* Orthographic view from azimuth `spin` and height `tilt`. Returns screen x, screen y, and nearness. */
  function project(p, spinBy, tilt) {
    const [ca, sa, ce, se] = [Math.cos(spinBy), Math.sin(spinBy), Math.cos(tilt), Math.sin(tilt)];
    return [-sa * p[0] + ca * p[1], -se * (ca * p[0] + sa * p[1]) + ce * p[2], ce * (ca * p[0] + sa * p[1]) + se * p[2]];
  }
  W.register({
    id: 'multi.surface-patch',
    title: 'From a flat grid to a curved patch',
    tags: ['multivariable', 'surface', 'parametrization', 'surface area', 'jacobian', 'calculus3::surface-integrals-flux'],
    params: {
      sheet: { default: 'sphere', options: Object.keys(SHEETS), label: 'Surface' },
      pu: { default: 0.36, min: 0.06, max: 0.94, step: 0.02, label: 'First parameter, as a share of its range' },
      pv: { default: 0.4, min: 0.06, max: 0.94, step: 0.02, label: 'Second parameter, as a share of its range' }
    },
    ...TWIN,
    derive(s) {
      const sheet = SHEETS[s.sheet] || SHEETS.sphere;
      const [u, v] = [lerp(sheet.u[0], sheet.u[1], s.pu), lerp(sheet.v[0], sheet.v[1], s.pv)];
      const [ru, rv] = tangents(sheet, u, v);
      const du = (sheet.u[1] - sheet.u[0]) / sheet.cells[0];
      const dv = (sheet.v[1] - sheet.v[0]) / sheet.cells[1];
      const factor = Math.hypot(...cross3(ru, rv));
      return { u, v, ru, rv, du, dv, factor, flat: du * dv, area: factor * du * dv };
    },
    controls: [{ type: 'segmented', key: 'sheet', label: 'Surface', hideLabel: true, animate: null, options: Object.keys(SHEETS).map(value => ({ value, label: SHEETS[value].label })) }],
    readout: [
      { label: 'Area factor', value: s => `$|\\mathbf{r}_u \\times \\mathbf{r}_v| = ${num(s.factor)}$`, hue: 'persimmon' }
    ],
    describe: s => `A flat grid of parameters and the ${SHEETS[s.sheet].label.toLowerCase()} it describes. The marked cell at ${txt(s.u)}, ${txt(s.v)} has flat area ${txt(s.flat, 3)} and covers about ${txt(s.area, 3)} on the surface. The area factor there is ${txt(s.factor)}.`,
    goals: {
      pole: { prompt: 'On the sphere, find a cell that almost shrinks to nothing.', check: s => s.sheet === 'sphere' && s.factor < 0.25, solution: { sheet: 'sphere', pu: 0.06 } },
      equator: { prompt: 'On the sphere, find where cells keep their full size.', check: s => s.sheet === 'sphere' && s.factor > 0.995, solution: { sheet: 'sphere', pu: 0.5 } },
      even: { prompt: 'Find the surface whose area factor is the same everywhere.', check: s => s.sheet === 'tube', solution: { sheet: 'tube' } },
      double: { prompt: 'Find a cell on the bowl that grows to more than twice its flat area.', check: s => s.sheet === 'bowl' && s.factor > 2, solution: { sheet: 'bowl', pu: 0.86 } }
    },
    build(fig) {
      const flat = pane(fig, { box: FIRST, x: [0, 1], y: [0, 1], axes: false });
      const space = pane(fig, { box: SECOND, x: [-2.5, 2.5], y: [-2.5, 2.5], axes: false });
      const sheetOf = s => SHEETS[s.sheet];
      const turn = fig.follow(s => sheetOf(s).spin(s.v), 'glide');
      /* The polar angle runs downward, like latitude on a map. */
      const down = s => s.sheet === 'sphere';
      const M = 0.1;
      const onFlat = (a, b, s) => flat.at([lerp(M + 0.03, 1 - M * 0.4, b), lerp(M + 0.03, 1 - M * 0.4, down(s) ? 1 - a : a)], s);
      const share = (range, x) => (x - range[0]) / (range[1] - range[0]);
      const show = (u, v, s) => { const k = sheetOf(s); const q = project(k.at(u, v), turn(), k.tilt * DEG); return [q[0] * k.scale, q[1] * k.scale + k.drop, q[2]]; };

      fig.custom(ctx => {
        const s = ctx.state;
        const [m, n] = sheetOf(s).cells;
        let d = '';
        const go = (a, b, c, e) => { const [p, q] = [ctx.px(onFlat(a, b, s)), ctx.px(onFlat(c, e, s))]; d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
        for (let i = 0; i <= m; i++) go(i / m, 0, i / m, 1);
        for (let j = 0; j <= n; j++) go(0, j / n, 1, j / n);
        const box = [[0, 0], [0, 1], [1, 1], [1, 0]].map(c => ctx.px(onFlat(c[0], c[1], s)).join(' ')).join('L');
        return [ctx.el('path', { d: `M${box}Z`, hue: 'iris', fill: true, stroke: false }), ctx.el('path', { d, hue: 'iris', stroke: 'hue', width: 1.25, opacity: 0.6 })];
      }, { layer: 'fill' });
      const cell = s => { const k = sheetOf(s); const [a, b] = [0.5 / k.cells[0], 0.5 / k.cells[1]]; return [[-a, -b], [-a, b], [a, b], [a, -b]].map(c => onFlat(clamp(s.pu + c[0], 0, 1), clamp(s.pv + c[1], 0, 1), s)); };
      fig.polygon(cell, { hue: 'persimmon', fill: 'solid', stroke: 'ink', width: 2.25, key: true });
      fig.label(s => onFlat(down(s) ? 1 : 0, 0.5, s), s => sheetOf(s).names[1], { prefer: 's', r: 5, pin: true });
      fig.label(s => onFlat(0.5, 0, s), s => sheetOf(s).names[0], { prefer: 'w', r: 6, pin: true });

      /* The surface: far cells first, so near cells cover them. */
      fig.custom(ctx => {
        const s = ctx.state;
        const k = sheetOf(s);
        const [m, n] = k.cells;
        const faces = [];
        const grid = [];
        for (let i = 0; i <= m; i++) { grid.push([]); for (let j = 0; j <= n; j++) grid[i].push(show(lerp(k.u[0], k.u[1], i / m), lerp(k.v[0], k.v[1], j / n), s)); }
        for (let i = 0; i < m; i++) {
          for (let j = 0; j < n; j++) {
            const q = [grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]];
            const turned = q.reduce((sum, p, t) => sum + cross(p, q[(t + 1) % 4]), 0) / 2;
            faces.push({ q, depth: q.reduce((sum, p) => sum + p[2], 0), size: Math.abs(turned) });
          }
        }
        faces.sort((a, b) => a.depth - b.depth);
        const shape = q => `M${q.map(p => ctx.px(space.at(p, s)).map(v => v.toFixed(1)).join(' ')).join('L')}Z`;
        const top = faces[faces.length - 1].depth || 1;
        const low = faces[0].depth;
        return faces.filter(f => !k.closed || f.depth > low + (top - low) * 0.28).flatMap(f => {
          const d = shape(f.q);
          return [ctx.el('path', { d, fill: 'paper', stroke: 'paper', width: 1 }), ctx.el('path', { d, hue: 'iris', fill: 0.14 + 0.3 * (1 - (f.depth - low) / (top - low || 1)), stroke: 'hue', width: 1 })];
        });
      }, { layer: 'fill' });
      const rim = s => {
        const out = [];
        const k = sheetOf(s);
        const at = (a, b) => { const u = clamp(s.u + a * s.du / 2, k.u[0], k.u[1]); const q = show(u, s.v + b * s.dv / 2, s); out.push(space.at(q, s)); };
        for (let i = 0; i < 8; i++) at(-1, -1 + i / 4);
        for (let i = 0; i < 8; i++) at(-1 + i / 4, 1);
        for (let i = 0; i < 8; i++) at(1, 1 - i / 4);
        for (let i = 0; i < 8; i++) at(1 - i / 4, -1);
        return out;
      };
      fig.polygon(rim, { hue: 'persimmon', fill: 'solid', stroke: 'ink', width: 2.25, key: true });
      /* The two tangent arrows that span the patch. */
      const side = (key, step) => s => {
        const e = 1e-4;
        const p = show(s.u, s.v, s);
        const q = key === 'u' ? show(s.u + e, s.v, s) : show(s.u, s.v + e, s);
        return space.at([p[0] + (q[0] - p[0]) / e * s[step] * 1.7, p[1] + (q[1] - p[1]) / e * s[step] * 1.7], s);
      };
      const home = s => space.at(show(s.u, s.v, s), s);
      fig.vector(home, side('u', 'du'), { stroke: 'ink', hue: 'ink', width: 3, label: { tex: '\\mathbf{r}_u', hue: 'ink', priority: 4 } });
      fig.vector(home, side('v', 'dv'), { stroke: 'ink', hue: 'ink', width: 3, label: { tex: '\\mathbf{r}_v', hue: 'ink', priority: 4 } });
      fig.handle({
        at: s => onFlat(s.pu, s.pv, s),
        to(p, s) {
          const [o, x, y] = [onFlat(0, 0, s), onFlat(0, 1, s), onFlat(1, 0, s)];
          return { pv: snapTo((p[0] - o[0]) / (x[0] - o[0]), 0.02), pu: snapTo((p[1] - o[1]) / (y[1] - o[1]), 0.02) };
        },
        step: 0.18, hue: 'persimmon', name: 'Cell in the parameter grid', valueText: s => `parameters ${txt(s.u)} and ${txt(s.v)}, area factor ${txt(s.factor)}`
      });
    }
  });


  /* ---------- What a change of variables does to a small square ---------- */
  /* `d` gives the partial derivatives [x_u, y_u, x_v, y_v]. The square with corner (u, v) and side h stays between `lo` and `hi`. */
  const CHANGES = {
    polar: {
      label: 'Polar', names: ['r', '\\theta'], tex: 'x = r\\cos\\theta,\\; y = r\\sin\\theta', say: 'x is r cosine theta, y is r sine theta',
      f: (u, v) => [u * Math.cos(v), u * Math.sin(v)], d: (u, v) => [Math.cos(v), Math.sin(v), -u * Math.sin(v), u * Math.cos(v)],
      mean: (u, h) => u + h / 2, lo: [0, 0], hi: [3, 2], from: [[-0.7, 3.9], [-0.7, 3.9]], to: [[-1.4, 3.2], [-0.7, 3.9]]
    },
    linear: {
      label: 'Linear', names: ['u', 'v'], tex: 'x = \\tfrac{3}{2}u + \\tfrac{1}{2}v,\\; y = \\tfrac{1}{2}u + \\tfrac{3}{2}v', say: 'x is 1.5 u plus 0.5 v, y is 0.5 u plus 1.5 v',
      f: (u, v) => [1.5 * u + 0.5 * v, 0.5 * u + 1.5 * v], d: () => [1.5, 0.5, 0.5, 1.5],
      mean: () => 2, lo: [0, 0], hi: [2, 2], from: [[-0.5, 4.1], [-0.5, 4.1]], to: [[-0.5, 4.1], [-0.5, 4.1]]
    },
    fold: {
      label: 'Fold', names: ['u', 'v'], tex: 'x = u^2,\\; y = v + \\tfrac{1}{2}u', say: 'x is u squared, y is v plus one half u',
      f: (u, v) => [u * u, v + u / 2], d: u => [2 * u, 0.5, 0, 1],
      mean: (u, h) => { const F = q => q * Math.abs(q); return (F(u + h) - F(u)) / h; }, lo: [-2, 0], hi: [2, 2.2], from: [[-2.3, 2.3], [-1.3, 3.3]], to: [[-0.4, 4.2], [-1.3, 3.3]]
    }
  };
  W.register(Object.assign({
    id: 'multi.jacobian-map',
    title: 'How a map stretches a small square',
    tags: ['multivariable', 'jacobian', 'change of variables', 'double integral', 'polar coordinates', 'calculus3::multiple-integrals', 'calculus-3::change-of-variables'],
    params: {
      map: { default: 'polar', options: Object.keys(CHANGES), label: 'Map' },
      u: { default: 1.4, min: -2, max: 3, step: 0.1, label: 'First coordinate of the corner' },
      v: { default: 0.5, min: 0, max: 2.2, step: 0.1, label: 'Second coordinate of the corner' },
      h: { default: 0.8, min: 0.1, max: 1, step: 0.05, label: 'Side of the square' }
    },
    derive(s) {
      const map = CHANGES[s.map] || CHANGES.polar;
      const cu = clamp(s.u, map.lo[0], map.hi[0] - s.h);
      const cv = clamp(s.v, map.lo[1], map.hi[1] - s.h);
      const [xu, yu, xv, yv] = map.d(cu, cv);
      const J = xu * yv - xv * yu;
      const ratio = map.mean(cu, s.h);
      return { cu, cv, J, size: Math.abs(J), ratio, square: s.h * s.h, patch: ratio * s.h * s.h, creased: s.map === 'fold' && cu < -1e-9 && cu + s.h > 1e-9 };
    },
    controls: [
      { type: 'segmented', key: 'map', label: 'Map', hideLabel: true, animate: null, options: Object.keys(CHANGES).map(value => ({ value, label: CHANGES[value].label })) },
      { type: 'slider', key: 'h', label: 'Side $h$', hue: 'persimmon' }
    ],
    readout: [
      { label: 'Map', value: s => `$${CHANGES[s.map].tex}$` },
      { label: 'Patch ÷ square', value: s => `${txt(s.patch, 3)} ÷ ${txt(s.square, 3)} = ${s.ratio.toFixed(2)}`, hue: 'persimmon' },
      { label: '|J| at the corner', value: s => s.size.toFixed(2) }
    ],
    describe: s => `Two planes joined by a map: ${CHANGES[s.map].say}. On the left, a square of side ${txt(s.h)} has its corner at ${pairText([s.cu, s.cv])}. On the right, its image has area ${txt(s.patch, 3)}, which is ${txt(s.ratio)} times the area of the square. The absolute Jacobian determinant at the corner is ${txt(s.size)}.${s.map === 'linear' ? ' A linear map sends every square to a parallelogram and stretches all areas alike.' : s.creased ? '' : ' A dashed parallelogram shows the image under the derivative at the corner.'}${s.creased ? ' The square lies across the crease, so its image covers part of the plane twice, and both layers count.' : ''}`,
    goals: {
      settle: {
        prompt: 'On a curved map, shrink the square until the area ratio is within 5 percent of $|J|$.', check: s => s.map !== 'linear' && s.size > 0.3 && Math.abs(s.ratio / s.size - 1) < 0.05,
        solution: s => Object.assign({ h: 0.1 }, s.map === 'linear' ? { map: 'polar' } : {}, Math.abs(s.cu) < 1.2 || s.map === 'linear' ? { u: 1.4 } : {})
      },
      double: {
        prompt: 'On a curved map, place the corner where the map doubles small areas.', check: s => s.map !== 'linear' && Math.abs(s.size - 2) < 0.06,
        solution: s => (s.map === 'fold' ? { u: 1 } : s.map === 'polar' ? { u: 2 } : { map: 'polar', u: 2 })
      },
      crease: { prompt: 'Open the folded map and lay the square across the crease.', check: s => s.creased && Math.min(-s.cu, s.cu + s.h) > 0.09, solution: { map: 'fold', u: -0.5, h: 1 } }
    },
    build(fig) {
      const chart = s => CHANGES[s.map];
      const L = pane(fig, { box: FIRST, x: s => chart(s).from[0], y: s => chart(s).from[1] });
      const R = pane(fig, { box: SECOND, x: s => chart(s).to[0], y: s => chart(s).to[1] });
      const heading = (box, text) => fig.label(s => { const b = box(s, fig); return [b[0], b[3]]; }, text, { text: true, size: 'sm', prefer: 'se', pin: true, r: 9, priority: 6, halo: true, room: s => { const b = box(s, fig); return (b[2] - b[0]) * fig.unit - 14; } });
      heading(FIRST, s => `The $(${chart(s).names.join(',\\, ')})$ plane`);
      heading(SECOND, 'The $(x,\\, y)$ plane');
      const same = p => p;
      /* The net of coordinate lines on the left and its image on the right. */
      [[L, () => same], [R, s => p => chart(s).f(p[0], p[1])]].forEach(([P, map]) => {
        P.clip(fig.custom(ctx => {
          const s = ctx.state;
          const { lo, hi } = chart(s);
          const to = map(s);
          const path = (a, b) => { let d = ''; for (let i = 0; i <= 24; i++) d += `${i ? 'L' : 'M'}${ctx.px(P.at(to(mix(a, b, i / 24)), s)).map(q => q.toFixed(1)).join(' ')}`; return d; };
          const net = k => { let d = ''; for (let q = lo[k]; q <= hi[k] + 1e-9; q += 0.5) d += k ? path([lo[0], q], [hi[0], q]) : path([q, lo[1]], [q, hi[1]]); return d; };
          return [
            ctx.el('path', { d: net(1), hue: 'cobalt', stroke: 'hue', width: 1.75, opacity: 0.6 }),
            ctx.el('path', { d: net(0), hue: 'teal', stroke: 'hue', width: 1.75, opacity: 0.6 }),
            s.map === 'fold' ? ctx.el('path', { d: path([0, lo[1]], [0, hi[1]]), stroke: 'ink', width: 3 }) : null
          ].filter(Boolean);
        }, { layer: 'grid' }));
        const place = (a, b) => s => P.at(to(s)([s.cu + a * s.h, s.cv + b * s.h]), s);
        const to = map;
        /* The patch, seen through `view`. A square on the crease is drawn as two sheets, so the double layer shows. */
        const cut = s => (s.creased ? -s.cu / s.h : 1);
        const patch = (view, show, clip, key) => {
          const side = (a, b) => s => Array.from({ length: 13 }, (_, i) => view(...mix(a, b, i / 12))(s));
          const rim = (a, b) => s => [].concat(side([a(s), 0], [b(s), 0])(s), side([b(s), 0], [b(s), 1])(s), side([b(s), 1], [a(s), 1])(s), side([a(s), 1], [a(s), 0])(s));
          clip(fig.polygon(rim(() => 0, cut), { hue: 'persimmon', fill: 0.45, stroke: 'ink', width: 2, key, show }));
          clip(fig.polygon(rim(cut, () => 1), { hue: 'persimmon', fill: 0.45, stroke: 'ink', width: 2, show: s => s.creased && show(s) }));
          clip(fig.polyline(side([0, 0], [1, 0]), { hue: 'cobalt', stroke: 'hue', width: 5, show }));
          clip(fig.polyline(side([0, 0], [0, 1]), { hue: 'teal', stroke: 'hue', width: 5, show }));
          if (P === L) return;
          /* The image under the derivative: the parallelogram whose area is |J| times the square. */
          clip(fig.polygon(s => {
            const [xu, yu, xv, yv] = chart(s).d(s.cu, s.cv);
            const c = chart(s).f(s.cu, s.cv);
            const [p, q] = [[xu * s.h, yu * s.h], [xv * s.h, yv * s.h]];
            return [c, add(c, p), add(c, add(p, q)), add(c, q)].map(k => view.spot(k, s));
          }, { fill: false, stroke: 'ink', width: 2, dash: '5 4', show: s => s.map !== 'linear' && !s.creased && show(s) }));
        };
        place.spot = P.at;
        patch(place, () => true, P.clip, P === R);
        fig.point(place(0, 0), { hue: 'ink', r: 4.5 });
        fig.label(place(0.5, 0), s => (P === L ? 'h' : ''), { prefer: 's', r: 8, size: 'sm', priority: 2, show: s => P === L && s.h > 0.35 });
        /* A lens for small squares. Both lenses have one magnification, so the two areas can be compared. */
        const small = s => s.h <= 0.25;
        const plane = (a, b, s) => to(s)([s.cu + a * s.h, s.cv + b * s.h]);
        const high = fig.follow(s => { const y = (P === L ? chart(s).from : chart(s).to)[1]; return plane(0.5, 0.5, s)[1] < (y[0] + y[1]) / 2 ? 1 : 0; }, 'glide');
        const lens = s => { const b = P.box(s); return [b[2] - 1.12, lerp(b[1] + 1.12, b[3] - 1.12, high())]; };
        const power = s => { const [xu, yu, xv, yv] = chart(s).d(s.cu, s.cv); return 1 / (s.h * Math.max(1, Math.hypot(xu, yu), Math.hypot(xv, yv))); };
        const glass = (a, b) => s => glass.spot(plane(a, b, s), s);
        glass.spot = (q, s) => add(lens(s), mul(sub(q, plane(0.5, 0.5, s)), power(s)));
        fig.segment(place(0.5, 0.5), s => { const [p, q] = [place(0.5, 0.5)(s), lens(s)]; return add(q, mul(unit(sub(p, q)), 0.98)); }, { stroke: 'ink', width: 1.5, show: small });
        fig.circle(lens, 0.98, { fill: 'paper', stroke: 'ink', width: 2, show: small });
        patch(glass, small, k => k, false);
      });
      /* The knob sits outside the corner, so a small square stays visible. */
      const lead = () => fig.len(13);
      fig.handle({
        at: s => sub(L.at([s.cu, s.cv], s), [lead(), lead()]),
        to(p, s) {
          const q = L.back(add(p, [lead(), lead()]), s);
          const { lo, hi } = chart(s);
          return { u: clamp(snapTo(q[0], 0.1), lo[0], hi[0] - s.h), v: clamp(snapTo(q[1], 0.1), lo[1], hi[1] - s.h) };
        },
        step: 0.115, hue: 'persimmon', name: 'Corner of the square', valueText: s => `corner ${pairText([s.cu, s.cv])}, area ratio ${txt(s.ratio)}, Jacobian ${txt(s.size)}`
      });
    }
  }, TWIN));

  /* ---------- Position, velocity, and acceleration of a thrown ball ---------- */
  const G = 9.8;
  W.register({
    id: 'multi.projectile',
    title: 'Three arrows on one flight',
    tags: ['multivariable', 'vector functions', 'projectile', 'velocity', 'acceleration', 'motion', 'calculus3::vector-functions-motion'],
    params: {
      speed: { default: 14, min: 8, max: 16, step: 0.5, label: 'Launch speed in meters per second' },
      angle: { default: 55, min: 15, max: 80, step: 1, label: 'Launch angle in degrees' },
      progress: { default: 0.3, min: 0, max: 1, step: 0.01, label: 'Part of the flight' },
      parts: { default: true, label: 'Split the acceleration' }
    },
    view: w => ({ x: [-1.6, 27.6], y: [w < 480 ? -6.6 : -3.9, 14.6] }), equal: true, pad: 0, maxHeight: 460,
    derive(s) {
      const [vx, rise] = polar(s.speed, s.angle * DEG);
      const flight = 2 * rise / G;
      const t = s.progress * flight;
      const vy = rise - G * t;
      const now = Math.hypot(vx, vy);
      return { vx, vy, t, flight, now, pos: [vx * t, Math.max(0, rise * t - G * t * t / 2)], range: vx * flight, along: -G * vy / now, across: G * vx / now };
    },
    controls: [
      { type: 'play', key: 'progress', label: 'Launch', duration: 5200 },
      { type: 'slider', key: 'angle', label: 'Angle', unit: '°' },
      { type: 'slider', key: 'speed', label: 'Speed', unit: ' m/s' },
      { type: 'toggle', key: 'parts', label: 'Split $\\mathbf{a}$', hue: 'iris' }
    ],
    readout: [
      { label: 'Speed', value: s => `${s.now.toFixed(1)} m/s`, hue: 'persimmon' },
      { label: 'Along the path', value: s => `$a_T = ${num(s.along, 1)}$`, hue: 'iris', show: s => s.parts },
      { label: 'Across the path', value: s => `$a_N = ${num(s.across, 1)}$`, hue: 'iris', show: s => s.parts },
      { label: 'Range', value: s => `${s.range.toFixed(1)} m`, hue: 'cobalt' }
    ],
    describe: s => `A ball launched at ${txt(s.speed)} meters per second and ${txt(s.angle)} degrees, ${txt(s.t)} seconds after launch. Its position is ${pairText(s.pos, 1)} in meters and its speed is ${txt(s.now, 1)} meters per second. The velocity arrow touches the path. The acceleration arrow points straight down with length 9.8 at every moment. Its part along the path is ${txt(s.along, 1)}, so the ball is ${Math.abs(s.along) < 0.2 ? 'neither speeding up nor slowing down' : s.along < 0 ? 'slowing down' : 'speeding up'}. Its part across the path is ${txt(s.across, 1)} and turns the ball. The range is ${txt(s.range, 1)} meters.`,
    goals: {
      top: { prompt: 'Find the moment in flight when gravity turns the ball but does not change its speed.', check: s => Math.abs(s.along) < 0.2, solution: { progress: 0.5 } },
      equal: {
        prompt: 'Find a moment when the two parts of the acceleration are equally large.', check: s => Math.abs(Math.abs(s.along) - s.across) < 0.25,
        solution: s => { const angle = s.angle > 48 ? s.angle : 55; const progress = snapTo((1 - 1 / Math.tan(angle * DEG)) / 2, 0.01); return angle === s.angle ? { progress } : { angle, progress }; }
      },
      farthest: { prompt: 'Find the launch angle with the longest range.', goal: { state: 'angle', near: 45, tolerance: 0.5 }, solution: { angle: 45 } }
    },
    build(fig) {
      /* World units per meter per second. A phone needs longer arrows. */
      const stretch = () => (fig.narrow ? 0.62 : 0.36);
      const where = (q, s) => { const t = q * s.flight; return [s.vx * t, (G * s.flight / 2) * t - G * t * t / 2]; };
      const P = s => s.pos;
      const reach = v => s => add(s.pos, mul(v(s), stretch()));
      const T = s => unit([s.vx, s.vy]);
      const N = s => { const d = T(s); return [d[1], -d[0]]; };
      const velocity = reach(s => [s.vx, s.vy]);
      const pull = reach(() => [0, -G]);
      const along = reach(s => mul(T(s), s.along));
      const across = reach(s => mul(N(s), s.across));
      fig.grid({ step: 5 });
      fig.axes({ step: 5, xLabel: 'x', yLabel: 'y' });
      fig.parametric((q, s) => where(q, s), [0, 1], { hue: 'cobalt', width: 2.25, dash: '2 7' });
      fig.parametric((q, s) => where(q * s.progress, s), [0, 1], { hue: 'cobalt', width: 4.5 });
      fig.vector([0, 0], P, { stroke: 'ink', hue: 'ink', width: 2.25, show: s => norm(s.pos) > 2.5 });
      fig.label(s => mul(s.pos, 0.5), '\\mathbf{r}', facing(fig, s => Math.atan2(s.pos[1], s.pos[0]) - Math.PI / 2, { r: 8, priority: 2, show: s => norm(s.pos) > 4 }));
      fig.polygon(s => [P(s), along(s), pull(s), across(s)], { hue: 'iris', fill: 0.14, stroke: false, show: s => s.parts });
      [along, across].forEach(tip => fig.segment(tip, pull, { hue: 'iris', width: 1.75, dash: '4 5', show: s => s.parts }));
      fig.vector(P, along, { hue: 'iris', width: 2.75, head: 8, show: s => s.parts && Math.abs(s.along) > 1.2 });
      fig.vector(P, across, { hue: 'iris', width: 2.75, head: 8, show: s => s.parts && s.across > 1.2 });
      fig.vector(P, pull, { hue: 'iris', width: 5, key: true });
      fig.vector(P, velocity, { hue: 'persimmon', width: 5 });
      const name = (tip, tex, hue, show, o) => fig.label(tip, tex, facing(fig, s => { const d = sub(tip(s), s.pos); return Math.atan2(d[1], d[0]); }, Object.assign({ hue, r: 6, show }, o)));
      name(velocity, '\\mathbf{v}', 'persimmon', true, { priority: 5 });
      name(pull, '\\mathbf{a}', 'iris', true, { priority: 4 });
      name(along, 'a_T', 'iris', s => s.parts && Math.abs(s.along) > 3.2 && s.across > 2, { priority: 3, size: 'sm', optional: true });
      name(across, 'a_N', 'iris', s => s.parts && s.across > 3.2 && Math.abs(s.along) > 2, { priority: 3, size: 'sm', optional: true });
      fig.handle({
        at: P, to: (p, s) => ({ progress: p[0] / s.range }), key: 'progress', step: 0.01, snap: 0.01, hue: 'cobalt', name: 'Ball',
        valueText: s => `${txt(s.t)} seconds, speed ${txt(s.now, 1)}, along ${txt(s.along, 1)}, across ${txt(s.across, 1)}`
      });
    }
  });

})(typeof window !== 'undefined' ? window : globalThis);
