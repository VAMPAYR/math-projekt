/* Calculus widgets. The SDK contract is docs/widget-sdk.md.
   Every figure here is a pixel stage that holds one or two plots, because most ideas in calculus link two graphs.
   Hue language: cobalt is the function, persimmon is slope or change, teal is area or accumulation,
   iris is a second comparison, rose marks what fails. */
(function (root) {
  'use strict';

  const W = root.MathWidgets;
  if (!W) return;

  const { PI, abs, sin, cos, tan, atan2, exp, log, sqrt, hypot, sign, floor, ceil, round, pow } = Math;
  const TAU = 2 * PI;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const phase = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const get = (v, s) => (typeof v === 'function' ? v(s) : v);
  const num = (v, digits = 2) => root.MathFig.format(v, digits);
  /* Up to two decimals, without trailing zeros. */
  const short = v => root.MathFig.format(round(v * 100) / 100);
  const range = n => Array.from({ length: n }, (_, i) => i);
  /* Pulls a dragged value onto a special one when it comes close. */
  const stick = (v, targets, reach) => { const hit = targets.find(t => abs(v - t) < reach); return hit === undefined ? v : hit; };
  const bisect = (f, a, b) => {
    let fa = f(a);
    for (let i = 0; i < 60; i++) {
      const m = (a + b) / 2;
      const fm = f(m);
      if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m;
    }
    return (a + b) / 2;
  };
  /* All sign changes of f on [a, b]. */
  const rootsOf = (f, a, b, n = 400) => {
    const out = [];
    let x0 = a;
    let y0 = f(a);
    for (let i = 1; i <= n; i++) {
      const x1 = lerp(a, b, i / n);
      const y1 = f(x1);
      if (y0 === 0) out.push(x0);
      else if (y1 !== 0 && y0 * y1 < 0) out.push(bisect(f, x0, x1));
      x0 = x1;
      y0 = y1;
    }
    if (y0 === 0) out.push(x0);
    return out;
  };
  /* The error function, from a series with positive terms only. */
  const erf = x => {
    if (abs(x) > 6) return sign(x);
    let term = x;
    let sum = x;
    for (let n = 1; n < 200 && abs(term) > 1e-17; n++) { term *= 2 * x * x / (2 * n + 1); sum += term; }
    return 2 / sqrt(PI) * exp(-x * x) * sum;
  };

  /* ---------- Functions a lesson can choose by name ----------
     f, first derivative d, second derivative dd, antiderivative F. `kinks` lists points without a derivative. */
  const LIB = {
    constant: { tex: '\\tfrac{3}{2}', say: 'the constant 1.5', f: () => 1.5, d: () => 0, dd: () => 0, F: x => 1.5 * x },
    line: { tex: '2 - \\tfrac{2}{3}x', say: '2 minus two thirds x', f: x => 2 - 2 * x / 3, d: () => -2 / 3, dd: () => 0, F: x => 2 * x - x * x / 3 },
    square: { tex: 'x^2', say: 'x squared', f: x => x * x, d: x => 2 * x, dd: () => 2, F: x => x * x * x / 3 },
    cubic: { tex: '\\tfrac{1}{3}x^3 - x', say: 'one third x cubed minus x', f: x => x * x * x / 3 - x, d: x => x * x - 1, dd: x => 2 * x, F: x => pow(x, 4) / 12 - x * x / 2 },
    quartic: { tex: '\\tfrac{1}{4}x^4', say: 'one quarter x to the fourth', f: x => pow(x, 4) / 4, d: x => x * x * x, dd: x => 3 * x * x, F: x => pow(x, 5) / 20 },
    double: { tex: '\\tfrac{1}{8}x^4 - x^2', say: 'one eighth x to the fourth minus x squared', f: x => pow(x, 4) / 8 - x * x, d: x => x * x * x / 2 - 2 * x, dd: x => 1.5 * x * x - 2, F: x => pow(x, 5) / 40 - x * x * x / 3 },
    sine: { tex: '\\sin x', say: 'sine of x', f: sin, d: cos, dd: x => -sin(x), F: x => -cos(x) },
    cosine: { tex: '\\cos x', say: 'cosine of x', f: cos, d: x => -sin(x), dd: x => -cos(x), F: sin },
    wave: { tex: '2\\sin x', say: '2 sine of x', f: x => 2 * sin(x), d: x => 2 * cos(x), dd: x => -2 * sin(x), F: x => -2 * cos(x) },
    exp: { tex: 'e^x', say: 'e to the x', f: exp, d: exp, dd: exp, F: exp },
    decay: { tex: '4e^{-x/2}', say: '4 e to the minus x over 2', f: x => 4 * exp(-x / 2), d: x => -2 * exp(-x / 2), dd: x => exp(-x / 2), F: x => -8 * exp(-x / 2) },
    bell: { tex: 'e^{-x^2}', say: 'e to the minus x squared', f: x => exp(-x * x), d: x => -2 * x * exp(-x * x), dd: x => (4 * x * x - 2) * exp(-x * x), F: x => sqrt(PI) / 2 * erf(x) },
    hill: { tex: '\\tfrac{1}{3}x(6 - x)', say: 'one third x times 6 minus x', f: x => x * (6 - x) / 3, d: x => 2 - 2 * x / 3, dd: () => -2 / 3, F: x => x * x - x * x * x / 9 },
    mound: { tex: '\\tfrac{1}{6}x(6 - x)', say: 'one sixth x times 6 minus x', f: x => x * (6 - x) / 6, d: x => 1 - x / 3, dd: () => -1 / 3, F: x => x * x / 2 - x * x * x / 18 },
    climb: { tex: '\\tfrac{1}{8}x^2', say: 'one eighth x squared', f: x => x * x / 8, d: x => x / 4, dd: () => 0.25, F: x => x * x * x / 24 },
    log: { tex: '\\ln x', say: 'natural log of x', from: 0, f: x => (x > 0 ? log(x) : NaN), d: x => 1 / x, dd: x => -1 / (x * x), F: x => x * log(x) - x },
    root: { tex: '\\sqrt{x}', say: 'square root of x', from: 0, f: x => (x < 0 ? NaN : sqrt(x)), d: x => 1 / (2 * sqrt(x)), dd: x => -1 / (4 * pow(x, 1.5)), F: x => 2 / 3 * pow(x, 1.5) },
    reciprocal: { tex: '\\tfrac{1}{x}', say: '1 over x', from: 0, f: x => 1 / x, d: x => -1 / (x * x), dd: x => 2 / (x * x * x), F: x => log(abs(x)) },
    abs: { tex: '|x|', say: 'absolute value of x', kinks: [0], f: abs, d: x => (x === 0 ? NaN : sign(x)), dd: () => 0, F: x => x * abs(x) / 2, sides: [-1, 1] },
    cusp: { tex: 'x^{2/3}', say: 'x to the two thirds', kinks: [0], f: x => pow(abs(x), 2 / 3), d: x => (x === 0 ? NaN : 2 / 3 * sign(x) * pow(abs(x), -1 / 3)), dd: x => -2 / 9 * pow(abs(x), -4 / 3), F: x => 3 / 5 * sign(x) * pow(abs(x), 5 / 3), sides: [-Infinity, Infinity] }
  };
  const choices = (...keys) => keys.map(k => ({ value: k, label: `$${LIB[k].tex}$` }));
  const smoothAt = (fn, x) => !(LIB[fn].kinks || []).some(k => abs(x - k) < 1e-9);

  /* ---------- Plots inside a pixel stage ---------- */
  /* World units are pixels with y pointing up, so a widget can place several plots with boxes. */
  const stage = (wide, narrow = 400) => ({
    view: w => ({ x: [0, w], y: [0, w < 480 ? Math.min(w * 1.18, narrow) : wide] }), equal: true, pad: 0, minHeight: 100, maxHeight: 900
  });
  const GAP = 12;
  /* Common boxes: [left, bottom, right, top]. `share` is the part of the main plot. */
  const whole = (w, h) => [0, 0, w, h];
  const sideBySide = (share, narrowShare = share) => [
    (w, h, narrow) => (narrow ? [0, (h - GAP) * (1 - narrowShare) + GAP, w, h] : [0, 0, (w - GAP) * share, h]),
    (w, h, narrow) => (narrow ? [0, 0, w, (h - GAP) * (1 - narrowShare)] : [(w - GAP) * share + GAP, 0, w, h])
  ];
  const stacked = share => [
    (w, h) => [0, (h - GAP) * (1 - share) + GAP, w, h],
    (w, h) => [0, 0, w, (h - GAP) * (1 - share)]
  ];

  let serial = 0;
  function plot(fig, o) {
    const pad = Object.assign({ l: 12, r: 14, t: 12, b: 12 }, o.pad);
    const map = (s = fig.state) => {
      const [l, b, r, t] = o.box(fig.width, fig.height, fig.narrow);
      const [xa, xb] = get(o.x, s);
      const [ya, yb] = get(o.y, s);
      const p = Object.assign({}, pad, o.padFor ? o.padFor(fig.narrow) : null);
      let sx = (r - l - p.l - p.r) / (xb - xa);
      let sy = (t - b - p.t - p.b) / (yb - ya);
      if (o.equal) sx = sy = Math.min(sx, sy);
      const x0 = l + p.l + (r - l - p.l - p.r - sx * (xb - xa)) / 2 - xa * sx;
      const y0 = b + p.b + (t - b - p.t - p.b - sy * (yb - ya)) / 2 - ya * sy;
      return { l, b, r, t, sx, sy, X: x => x0 + x * sx, Y: y => y0 + y * sy, x: [(l - x0) / sx, (r - x0) / sx], y: [(b - y0) / sy, (t - y0) / sy] };
    };
    const at = p => s => { const m = map(s); const q = get(p, s); return [m.X(q[0]), m.Y(q[1])]; };
    const inv = (p, s) => { const m = map(s); return [(p[0] - m.X(0)) / m.sx, (p[1] - m.Y(0)) / m.sy]; };
    const pathOf = (points, close) => (points.length ? `M${points.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}${close ? 'Z' : ''}` : '');
    const clipped = (ctx, m, id) => {
      const [x, y] = ctx.px([m.l, m.t]);
      const [x1, y1] = ctx.px([m.r, m.b]);
      return ctx.el('clipPath', { id }, [ctx.el('rect', { x, y, width: Math.max(0, x1 - x), height: Math.max(0, y1 - y), rx: 14 })]);
    };
    /* Draws paths clipped to the plot. `make` returns a list of { d, ...paint }. */
    function draw(make, opts = {}) {
      const id = `${fig.id}-c${++serial}`;
      return fig.custom(ctx => {
        const m = map(ctx.state);
        const X = x => ctx.px([m.X(x), 0])[0];
        const Y = y => ctx.px([0, m.Y(y)])[1];
        const list = [].concat(make(ctx.state, { m, X, Y, px: (x, y) => [X(x), Y(y)], ctx })).filter(q => q && q.d);
        ctx.marks = opts.quiet ? null : [].concat(...list.map(q => q.marks || []));
        return [clipped(ctx, m, id)].concat(list.map(q => {
          const look = Object.assign({ 'clip-path': `url(#${id})`, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, q);
          delete look.marks;
          Object.keys(look).forEach(k => { if (look[k] === undefined) delete look[k]; });
          return ctx.el('path', look);
        }));
      }, { layer: opts.layer || 'main', show: opts.show });
    }

    const P = {
      map, at, inv, draw,
      /* Border, grid, axes, and numbers. */
      frame(a = {}) {
        fig.custom(ctx => {
          const m = map(ctx.state);
          const [x0, y0] = ctx.px([m.l, m.t]);
          const [x1, y1] = ctx.px([m.r, m.b]);
          const X = x => ctx.px([m.X(x), 0])[0];
          const Y = y => ctx.px([0, m.Y(y)])[1];
          const step = (given, scale, gap) => { let q = given || root.MathFig.niceStep(gap / scale); while (q * scale < (gap > 44 ? 26 : 19)) q *= 2; return q; };
          const given = [].concat(get(a.step, ctx.state));
          const st = [step(given[0], m.sx, 48), step(given.length > 1 ? given[1] : undefined, m.sy, 42)];
          const ticks = k => { const out = []; const r = k ? m.y : m.x; for (let i = ceil(r[0] / st[k]); i * st[k] <= r[1] && out.length < 80; i++) out.push(i * st[k]); return out; };
          const xs = ticks(0);
          const ys = ticks(1);
          const nodes = [];
          if (a.grid !== false) {
            const d = xs.map(x => `M${X(x).toFixed(2)} ${y0}V${y1}`).join('') + (a.grid === 'x' ? [] : ys).map(y => `M${x0} ${Y(y).toFixed(2)}H${x1}`).join('');
            nodes.push(ctx.el('path', { d, class: 'mf-el', stroke: 'grid', width: 1.25, opacity: 0.55 }));
          }
          if (a.border !== false) nodes.push(ctx.el('rect', { x: x0 + 0.75, y: y0 + 0.75, width: x1 - x0 - 1.5, height: y1 - y0 - 1.5, rx: 14, stroke: 'grid' }));
          const ax = clamp(X(a.originX || 0), x0, x1);
          const ay = clamp(Y(a.originY || 0), y0, y1);
          const hasX = a.xAxis !== false && ay > y0 + 1 && ay < y1 - 1;
          const hasY = a.yAxis !== false && ax > x0 + 1 && ax < x1 - 1;
          let d = '';
          const right = x1 - 6;
          const top = y0 + 6;
          if (hasX) d += `M${x0} ${ay}H${right}M${right - 6} ${ay - 4.5}L${right} ${ay}L${right - 6} ${ay + 4.5}`;
          if (hasY) d += `M${ax} ${y1}V${top}M${ax - 4.5} ${top + 6}L${ax} ${top}L${ax + 4.5} ${top + 6}`;
          const texts = [];
          const digits = q => { const e = Math.max(0, -floor(Math.log10(q) + 1e-9)); return abs(q * pow(10, e) - round(q * pow(10, e))) > 1e-6 ? e + 1 : e; };
          const show = (v, k) => (a.tick ? a.tick(v, k, ctx.state) : a.pi && k === 0 ? piText(v) : num(v, digits(st[k])));
          const shown = new Set([].concat(a.numbers === undefined ? ['x', 'y'] : a.numbers || []));
          if (a.origin && hasX && hasY) texts.push([ax + 7, ay + 17, 'middle', a.origin]);
          if (hasX) {
            let last = -Infinity;
            xs.forEach(x => {
              const q = X(x);
              if (q > right - 10 || q < x0 + 9 || (hasY && abs(q - ax) < 2)) return;
              d += `M${q.toFixed(2)} ${ay - 3.5}v7`;
              const text = shown.has('x') ? show(x, 0) : '';
              const wide = text.length * 7.4;
              if (!text || q - wide / 2 < last + 6 || q + wide / 2 > right - 4) return;
              last = q + wide / 2;
              const under = !a.above && ay + 17 < y1 - 2;
              texts.push([q, under ? ay + 17 : ay - 9, 'middle', text]);
            });
          }
          if (hasY) {
            ys.forEach(y => {
              const q = Y(y);
              if (q < top + 9 || q > y1 - 7 || (hasX && abs(q - ay) < 2)) return;
              d += `M${ax - 3.5} ${q.toFixed(2)}h7`;
              const text = shown.has('y') ? show(y, 1) : '';
              const left = ax - 9 - text.length * 7 > x0 + 1;
              if (text) texts.push([left ? ax - 8 : ax + 8, q + 4.5, left ? 'end' : 'start', text]);
            });
          }
          nodes.push(ctx.el('path', { d, stroke: 'muted', width: 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
          texts.forEach(t => nodes.push(ctx.el('text', { class: 'mf-tick', x: t[0].toFixed(1), y: t[1].toFixed(1), 'text-anchor': t[2], text: t[3] })));
          ctx.marks = [];
          if (hasX) for (let q = x0; q < right; q += 9) ctx.marks.push([q, ay]);
          if (hasY) for (let q = top; q < y1; q += 9) ctx.marks.push([ax, q]);
          texts.forEach(t => { const w = t[3].length * 7; const l = t[2] === 'end' ? t[0] - w : t[2] === 'start' ? t[0] : t[0] - w / 2; for (let q = l; q <= l + w; q += 7) ctx.marks.push([q, t[1] - 4], [q, t[1] - 10]); });
          return nodes;
        }, { layer: 'grid', show: a.show });
        const ends = k => s => { const m = map(s); return k ? [clamp(m.X(a.originX || 0), m.l, m.r), m.t - 8] : [m.r - 8, clamp(m.Y(a.originY || 0), m.b, m.t)]; };
        if (a.xLabel) fig.label(ends(0), a.xLabel, { prefer: 'nw', r: 6, priority: 4, show: a.show });
        if (a.yLabel) fig.label(ends(1), a.yLabel, { prefer: 'se', r: 8, priority: 4, show: a.show });
        if (a.title) P.title(a.title, { hue: a.hue, show: a.show, corner: a.corner });
        return P;
      },
      /* A caption in a corner of the plot. */
      title(text, opts = {}) {
        const corner = opts.corner || 'nw';
        return fig.label(s => { const m = map(s); if (corner === 'axis') return [m.X(0) + 14, m.t - 9]; return [corner.includes('w') ? m.l + 12 : m.r - 12, corner.includes('n') ? m.t - 9 : m.b + 9]; }, text,
          { text: true, size: 'sm', prefer: { axis: 'se', nw: 'se', ne: 'sw', sw: 'ne', se: 'nw' }[corner], r: 0, pin: true, priority: 6, room: s => { const m = map(s); return m.r - m.l - 20; }, hue: opts.hue, show: opts.show, halo: true });
      },
      curve(f, opts = {}) {
        const handle = draw((s, { m, X, Y }) => {
          const dom = get(opts.domain, s) || m.x;
          const a = Math.max(m.x[0], dom[0]);
          const b = Math.min(m.x[1], dom[1]);
          const runs = b > a ? root.MathFig.sampleCurve(x => f(x, s), a, b, { X, Y, height: fig.height }) : [];
          return { d: runs.map(r => pathOf(r)).join(''), hue: get(opts.hue, s), stroke: opts.stroke, width: get(opts.width, s) || 3.25, dash: get(opts.dash, s), opacity: get(opts.opacity, s), marks: [].concat(...runs).filter((_, i) => i % 3 === 0) };
        }, opts);
        if (opts.label) {
          fig.label(at(s => { const x = get(opts.labelAt, s); return [x, f(x, s)]; }), opts.label, Object.assign({ hue: opts.hue, show: opts.show, prefer: 'ne' }, opts.labelOptions));
        }
        return handle;
      },
      area(f, g, limits, opts = {}) {
        const low = typeof g === 'function' ? g : () => g || 0;
        return draw((s, { m, X, Y }) => {
          let [a, b] = get(limits, s);
          if (a > b) [a, b] = [b, a];
          a = Math.max(a, m.x[0]);
          b = Math.min(b, m.x[1]);
          if (!(b > a)) return null;
          const n = clamp(ceil((b - a) * m.sx / 2.5), 2, 500);
          const parts = [[], []];
          for (let i = 0; i <= n; i++) {
            const x = lerp(a, b, i / n);
            const y1 = f(x, s);
            const y0 = low(x, s);
            if (!Number.isFinite(y0 + y1)) continue;
            parts[0].push([x, opts.hueBelow ? Math.max(y1, y0) : y1, y0]);
            parts[1].push([x, Math.min(y1, y0), y0]);
          }
          const H = fig.height;
          const yy = y => clamp(Y(y), -2 * H, 3 * H);
          const shape = list => (list.length > 1 ? pathOf(list.map(q => [X(q[0]), yy(q[1])]).concat(list.map(q => [X(q[0]), yy(q[2])]).reverse()), true) : '');
          const paint = { stroke: false, fill: opts.fill === undefined ? true : get(opts.fill, s), opacity: get(opts.opacity, s) };
          return [Object.assign({ d: shape(parts[0]), hue: get(opts.hue, s) }, paint), opts.hueBelow ? Object.assign({ d: shape(parts[1]), hue: opts.hueBelow }, paint) : null];
        }, Object.assign({ layer: 'fill' }, opts));
      },
      /* A line through [x, y] with slope m. `half` limits its half-length in pixels. An infinite slope is vertical. */
      line(spec, opts = {}) {
        return draw((s, { m, px }) => {
          const q = spec(s);
          if (!q || !Number.isFinite(q[0] + q[1]) || Number.isNaN(q[2])) return null;
          const c = px(q[0], q[1]);
          const u = Number.isFinite(q[2]) ? [m.sx, -q[2] * m.sy] : [0, -1];
          const len = hypot(u[0], u[1]);
          const half = get(opts.half, s) || 1500;
          const ends = [-1, 1].map(k => (opts.side && opts.side !== k ? c : [c[0] + k * half * u[0] / len, c[1] + k * half * u[1] / len]));
          const marks = [];
          for (let i = 0; i <= 200; i++) { const p = [lerp(ends[0][0], ends[1][0], i / 200), lerp(ends[0][1], ends[1][1], i / 200)]; if (p[0] > 0 && p[1] > 0 && p[0] < fig.width && p[1] < fig.height) marks.push(p); }
          return { d: pathOf(ends), hue: get(opts.hue, s), stroke: opts.stroke, width: get(opts.width, s) || 3, dash: get(opts.dash, s), opacity: get(opts.opacity, s), marks };
        }, opts);
      },
      polygon: (list, opts) => fig.polygon(s => get(list, s).map(p => at(p)(s)), opts),
      polyline: (list, opts) => fig.polyline(s => get(list, s).map(p => at(p)(s)), opts),
      segment: (p, q, opts) => fig.segment(at(p), at(q), opts),
      point: (p, opts) => fig.point(at(p), opts),
      /* `either: [side, otherSide, test]` places the label by state, since `prefer` takes a fixed side. */
      label(p, tex, opts = {}) {
        if (!opts.either) return fig.label(at(p), tex, opts);
        const [side, other, test] = opts.either;
        const rest = Object.assign({}, opts);
        delete rest.either;
        const shown = s => (opts.show === undefined ? true : !!get(opts.show, s));
        fig.label(at(p), tex, Object.assign({}, rest, { prefer: side, show: s => !!test(s) && shown(s) }));
        return fig.label(at(p), tex, Object.assign({}, rest, { prefer: other, show: s => !test(s) && shown(s) }));
      },
      dots: (list, opts) => fig.dots(s => { const m = map(s); return list(s).map(d => Object.assign({}, d, { x: m.X(d.x), y: m.Y(d.y) })); }, opts),
      bars: (list, opts) => fig.bars(s => { const m = map(s); return list(s).map(d => Object.assign({}, d, { x: m.X(d.x), width: (d.width === undefined ? 1 : d.width) * m.sx, y: m.Y(d.y), base: m.Y(d.base || 0) })); }, opts),
      /* A knob for one parameter. `spot` gives its position; `read` turns plot coordinates into a value.
         A knob with its own `to` moves in both directions, so it carries no key. */
      knob(key, spot, read, opts = {}) {
        return fig.handle(Object.assign(opts.to ? { at: at(spot) } : { key, at: at(spot), to: (p, s) => ({ [key]: read(inv(p, s), s) }) }, opts));
      }
    };
    return P;
  }
  function piText(v) {
    const q = round(v / (PI / 12));
    if (!q) return '0';
    const g = (a, b) => (b ? g(b, a % b) : abs(a));
    const d = g(q, 12);
    const top = abs(q / d);
    return `${q < 0 ? '−' : ''}${top === 1 ? '' : top}π${12 / d === 1 ? '' : `/${12 / d}`}`;
  }
  /* Blends the entries of a table while the choice in state[key] changes, so one curve turns into the next. */
  function blend(fig, key, keys) {
    const weight = fig.follow(s => keys.map(k => (k === s[key] ? 1 : 0)), 'glide');
    return pick => (...args) => {
      const w = weight();
      let sum = 0;
      for (let i = 0; i < keys.length; i++) if (abs(w[i]) > 1e-3) sum += w[i] * pick(keys[i])(...args);
      return sum;
    };
  }
  const followRange = (fig, fn) => { const read = fig.follow(fn, 'glide'); return () => read(); };

  /* ====================================================================================================
     Limits and slopes
     ==================================================================================================== */

  /* ---------- Epsilon and delta ---------- */
  const LIMIT_AT = 2;
  const LIMITS = {
    curve: { label: 'Smooth', say: 'one half x squared plus 1', f: x => x * x / 2 + 1, ends: [3, 3], value: 3 },
    hole: { label: 'Hole', say: 'a line with a hole at x = 2', f: x => (abs(x - LIMIT_AT) < 1e-9 ? NaN : x + 1), ends: [3, 3], value: null },
    jump: { label: 'Jump', say: 'two pieces with a jump at x = 2', f: x => (x < LIMIT_AT ? x / 2 + 1 : x / 2 + 2.5), ends: [2, 3.5], value: 3.5 },
    wobble: { label: 'Wobble', say: 'a wave that oscillates faster and faster near x = 2', f: x => (abs(x - LIMIT_AT) < 1e-9 ? NaN : 3 + sin(PI / (x - LIMIT_AT))), ends: null, value: null }
  };
  const limitLevel = s => (s.fn === 'jump' ? s.level : 3);
  /* Least upper bound of |f(x) - L| for 0 < |x - 2| < delta. Each piece is monotone, so its ends decide. */
  function limitReach(fn, L, delta) {
    const c = LIMITS[fn];
    if (!c.ends) return Math.max(abs(4 - L), abs(2 - L));
    return Math.max(...[c.f(LIMIT_AT - delta), c.ends[0], c.ends[1], c.f(LIMIT_AT + delta)].map(v => abs(v - L)));
  }
  function limitBest(fn, L, eps, cap = 1.6) {
    if (limitReach(fn, L, 1e-7) > eps) return 0;
    if (limitReach(fn, L, cap) <= eps) return cap;
    return bisect(d => eps - limitReach(fn, L, d), 1e-7, cap);
  }
  /* A half-width on the slider grid: `part` of the widest one that serves the tolerance. */
  const columnFor = (s, eps, part) => Math.max(1, floor(limitBest(s.fn, limitLevel(s), eps) * part * 50 + 1e-6)) / 50;
  const plain = v => String(round(100 * v) / 100);
  W.register(Object.assign(stage(400, 340), {
    id: 'calculus.limit-window',
    title: 'A window for every tolerance',
    tags: ['calculus', 'limits', 'continuity'],
    params: {
      fn: { default: 'curve', options: Object.keys(LIMITS), label: 'Function' },
      eps: { default: 1, min: 0.05, max: 1.6, step: 0.05, label: 'Tolerance epsilon' },
      delta: { default: 1.2, min: 0.02, max: 1.6, step: 0.02, label: 'Half-width delta' },
      level: { default: 2.75, min: 1.5, max: 4, step: 0.05, label: 'Proposed limit in the jump case' },
      letters: { default: 'all', options: ['all', 'limit', 'none'], label: 'Letters used: all, only L and a, or none' }
    },
    derive(s) {
      const L = limitLevel(s);
      const reach = limitReach(s.fn, L, s.delta);
      const best = limitBest(s.fn, L, s.eps);
      return { L, reach, fits: reach <= s.eps + 1e-9, best, share: best > 0 ? s.delta / best : Infinity };
    },
    controls: [
      { type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: Object.keys(LIMITS).map(k => ({ value: k, label: LIMITS[k].label })) },
      { type: 'slider', key: 'level', label: 'Proposed limit $L$', show: s => s.fn === 'jump' }
    ],
    readout: [
      { label: '$\\varepsilon$', value: s => num(s.eps), hue: 'teal', show: s => s.letters === 'all' },
      { label: '$\\delta$', value: s => num(s.delta), hue: 'persimmon', show: s => s.letters === 'all' },
      { label: 'Band', value: s => `${plain(s.L - s.eps)} to ${plain(s.L + s.eps)}`, hue: 'teal', show: s => s.letters !== 'all' },
      { label: 'Column', value: s => `${plain(2 - s.delta)} to ${plain(2 + s.delta)}`, hue: 'persimmon', show: s => s.letters !== 'all' },
      { label: 'Curve in the column', value: s => (s.fits ? 'stays in the band' : 'leaves the band') }
    ],
    describe: s => `The graph of ${LIMITS[s.fn].say}. The band around ${s.letters === 'none' ? 'height' : 'L ='} ${num(s.L)} has half-height ${num(s.eps)}. The column around x = 2 has half-width ${num(s.delta)}. ${s.fits
      ? 'Every point of the curve inside the column stays inside the band.' : `Part of the curve inside the column leaves the band: it gets as far as ${num(s.reach)} from ${s.letters === 'none' ? `height ${num(s.L)}` : 'L'}.`}${s.best === 0 ? ' No half-width works for this tolerance.' : ''}`,
    goals: {
      fit: { prompt: 'Narrow the column until the curve stays inside the band.', check: s => s.fits, solution: s => (s.best > 0 ? { delta: columnFor(s, s.eps, 0.8) } : s.fn === 'jump' && limitReach('jump', s.level, 0.4) > 1.15 ? { level: 2.75, eps: 1.2, delta: 0.4 } : { eps: 1.2, delta: columnFor(s, 1.2, 0.8) }) },
      tight: { prompt: 'Set $\\varepsilon$ to 0.25 or less and find a $\\delta$ that still works.', check: s => s.eps <= 0.25 + 1e-9 && s.fits, solution: s => { const fn = s.fn === 'hole' ? 'hole' : 'curve'; return Object.assign({ eps: 0.25, delta: columnFor({ fn }, 0.25, 0.8) }, fn === s.fn ? {} : { fn }); } },
      largest: { prompt: 'Find the widest column that still works.', check: s => s.fits && s.share > 0.95 && s.best < 1.6, solution: s => { const fn = s.fn === 'hole' ? 'hole' : 'curve'; const keep = fn === s.fn && s.best > 0.4 && s.best < 1.6 && columnFor(s, s.eps, 1) > 0.96 * s.best; const eps = keep ? s.eps : 1; return Object.assign({ eps, delta: columnFor({ fn }, eps, 1) }, fn === s.fn ? {} : { fn }); } },
      'no-delta': { prompt: 'At the jump, choose an $\\varepsilon$ that no $\\delta$ can serve.', check: s => s.fn === 'jump' && s.best === 0, solution: { fn: 'jump', eps: 0.5 } }
    },
    build(fig) {
      const P = plot(fig, { box: whole, x: [0, 4.5], y: [0, 5], pad: { l: 40, b: 40, t: 12, r: 14 } });
      const inColumn = (x, s) => abs(x - LIMIT_AT) < s.delta;
      const f = (x, s) => LIMITS[s.fn].f(x);
      P.frame({ numbers: false, step: [1, 1], xLabel: 'x' });
      P.polygon(s => [[-1, s.L - s.eps], [6, s.L - s.eps], [6, s.L + s.eps], [-1, s.L + s.eps]], { hue: 'teal', fill: true, stroke: false, layer: 'fill', optional: true });
      P.polygon(s => [[2 - s.delta, -1], [2 + s.delta, -1], [2 + s.delta, 6], [2 - s.delta, 6]], { hue: 'persimmon', fill: true, stroke: false, layer: 'fill', optional: true });
      P.polygon(s => [[2 - s.delta, s.L - s.eps], [2 + s.delta, s.L - s.eps], [2 + s.delta, s.L + s.eps], [2 - s.delta, s.L + s.eps]], { fill: 'paper', stroke: 'ink', width: 2, layer: 'fill', key: true });
      P.segment(s => [0, s.L], s => [LIMIT_AT, s.L], { stroke: 'muted', dash: '3 6', width: 1.75 });
      P.segment([LIMIT_AT, 0], s => [LIMIT_AT, s.L], { stroke: 'muted', dash: '3 6', width: 1.75 });

      P.curve((x, s) => (inColumn(x, s) ? NaN : f(x, s)), { hue: 'cobalt', width: 3 });
      P.curve((x, s) => (inColumn(x, s) && abs(f(x, s) - s.L) <= s.eps ? f(x, s) : NaN), { hue: 'cobalt', width: 6 });
      P.curve((x, s) => (inColumn(x, s) && abs(f(x, s) - s.L) > s.eps ? f(x, s) : NaN), { hue: 'rose', width: 6 });
      P.point(s => [LIMIT_AT, s.fn === 'jump' ? 2 : 3], { open: true, hue: 'cobalt', r: 6, show: s => s.fn === 'hole' || s.fn === 'jump' });
      P.point([LIMIT_AT, 3.5], { hue: 'cobalt', r: 6, show: s => s.fn === 'jump' });
      /* The visible point of the curve that strays farthest from the band. */
      const escape = s => range(81).map(i => { const x = LIMIT_AT + s.delta * 0.98 * (i / 40 - 1); return [x, LIMITS[s.fn].f(x)]; })
        .filter(q => q[1] > 0.4 && q[1] < 4.6).sort((p, q) => abs(q[1] - s.L) - abs(p[1] - s.L))[0] || [NaN, NaN];
      P.label(escape, 'escapes', { text: true, hue: 'rose', prefer: 'nw', r: 12, show: s => !s.fits, optional: true, priority: 2 });

      P.label(s => [0, s.L], s => (s.letters === 'none' ? plain(s.L) : 'L'), { prefer: 'w', r: 9, pin: true, hue: 'teal' });
      P.label([LIMIT_AT, 0], s => (s.letters === 'none' ? '2' : 'a'), { prefer: 's', r: 9, pin: true, hue: 'persimmon' });
      const EDGE = 4.2;
      const greek = s => s.letters === 'all';
      P.segment(s => [EDGE, s.L], s => [EDGE, s.L + s.eps], { hue: 'teal', width: 4, label: { tex: '\\varepsilon', size: 'lg', optional: true, show: greek }, labelAt: 0.5 });
      P.segment([LIMIT_AT, 0], s => [LIMIT_AT + s.delta, 0], { hue: 'persimmon', width: 5, label: { tex: '\\delta', size: 'lg', optional: true, show: greek }, labelAt: 0.5, labelSide: 'right' });
      P.knob('eps', s => [EDGE, s.L + s.eps], (p, s) => p[1] - s.L, { axis: 'y', step: 0.05, hue: 'teal', name: 'Tolerance epsilon', valueText: s => num(s.eps) });
      P.knob('delta', s => [LIMIT_AT + s.delta, 0], p => p[0] - LIMIT_AT, { axis: 'x', step: 0.02, hue: 'persimmon', name: 'Half-width delta', valueText: s => num(s.delta) });
    }
  }));

  /* ---------- Secant to tangent ---------- */
  const SECANT = {
    square: { x: [-1.95, 2.05], slope: [-3, 4.4] }, sine: { x: [-2.4, 2.4], slope: [-1.6, 1.9] }, cubic: { x: [-2.4, 2.4], slope: [-1.8, 3] }, exp: { x: [-2.4, 1.38], slope: [-0.7, 4.2] },
    abs: { x: [-2.4, 2.4], slope: [-1.9, 1.9] }, cusp: { x: [-2.4, 2.4], slope: [-4, 4] }
  };
  W.register(Object.assign(stage(380, 402), {
    id: 'calculus.secant-tangent',
    library: LIB,
    title: 'From secant to tangent',
    tags: ['calculus', 'derivatives', 'limits'],
    params: {
      fn: { default: 'square', options: Object.keys(SECANT), label: 'Function' },
      a: { default: 0.6, min: -1.8, max: 1.8, step: 0.05, label: 'Point P' },
      h: { default: 1.2, min: -3, max: 3, step: 0.05, label: 'Step h' },
      showTangent: { default: true, label: 'Show the tangent and the limiting slope' }
    },
    derive(s) {
      const { f, d, sides } = LIB[s.fn];
      const [lo, hi] = SECANT[s.fn].x;
      const a = clamp(s.a, lo, hi);
      const b = clamp(a + s.h, lo, hi);
      const smooth = smoothAt(s.fn, a);
      /* `a` and `h` are given back inside the window of this function, so a key press starts from the drawn place. */
      return { a, h: b - a, p: a, q: b, run: b - a, rise: f(b) - f(a), slope: b === a ? NaN : (f(b) - f(a)) / (b - a), limit: smooth ? d(a) : NaN, left: smooth ? d(a) : sides[0], right: smooth ? d(a) : sides[1], smooth };
    },
    controls: [
      { type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: choices('square', 'sine', 'cubic', 'abs', 'cusp') },
      { type: 'slider', key: 'a', label: 'Point $P$', hue: 'cobalt' }
    ],
    readout: [
      { label: '$h$', value: s => num(s.run) },
      { label: 'Secant slope', value: s => (s.run === 0 ? '0 ÷ 0' : num(s.slope)), hue: 'persimmon' },
      { label: 'Slope at $P$', value: s => (s.smooth ? num(s.limit) : 'none'), show: s => s.showTangent }
    ],
    describe: s => `The graph of ${LIB[s.fn].say}. P is at x = ${num(s.p)}. ${s.run === 0 ? 'Q sits on P, so the secant slope is 0 divided by 0.'
      : `Q is ${num(abs(s.run))} to the ${s.run > 0 ? 'right' : 'left'}, and the secant slope is ${num(s.slope)}.`} ${s.smooth ? `As Q approaches P the slope settles at ${num(s.limit)}.`
      : 'The slopes from the left and from the right do not agree, so there is no tangent at P.'}`,
    goals: {
      settle: { prompt: 'Bring $Q$ so close to $P$ that the secant slope is within 0.05 of the slope at $P$. Do not merge them.', check: s => s.smooth && s.run !== 0 && abs(s.run) < 0.3 && abs(s.slope - s.limit) < 0.05 + 1e-9, solution: s => (s.smooth && abs(LIB[s.fn].dd(s.a)) < 2.1 ? { h: s.a > 1.2 ? -0.04 : 0.04 } : { a: 0.5, h: 0.04 }) },
      horizontal: { prompt: 'Put $P$ where the tangent is horizontal.', check: s => s.smooth && abs(s.limit) < 0.06, solution: s => (s.fn === 'sine' ? { a: s.a < 0 ? -1.57 : 1.57 } : s.fn === 'cubic' ? { a: s.a < 0 ? -1 : 1 } : Object.assign({ a: 0 }, s.fn === 'square' ? {} : { fn: 'square' })) },
      corner: { prompt: 'Choose $|x|$, put $P$ at the corner, and bring $Q$ in from the left.', check: s => s.fn === 'abs' && abs(s.p) < 0.03 && s.run < 0 && s.run > -0.5, solution: { fn: 'abs', a: 0, h: -0.3 } }
    },
    build(fig) {
      const keys = Object.keys(SECANT);
      const mix = blend(fig, 'fn', keys);
      const f = mix(k => LIB[k].f);
      const span = followRange(fig, s => SECANT[s.fn].slope);
      const [main, side] = sideBySide(0.62, 0.62);
      const P = plot(fig, { box: main, x: [-2.7, 2.7], y: [-1.5, 4.3] });
      const Q = plot(fig, { box: side, x: [-2.2, 2.2], y: span });
      P.frame({ step: [1, 1], xLabel: 'x' });
      P.curve(f, { hue: 'cobalt' });
      const base = s => [s.p, f(s.p)];
      const tip = s => [s.q, f(s.q)];
      P.line(s => (s.smooth && s.showTangent ? [s.p, f(s.p), s.limit] : null), { hue: 'persimmon', width: 2.5, dash: '2 8', opacity: 0.9 });
      P.line(s => (s.run === 0 ? (s.smooth ? [s.p, f(s.p), s.limit] : null) : [s.p, f(s.p), (f(s.q) - f(s.p)) / s.run]), { hue: 'persimmon', width: 3.5 });
      P.segment(base, s => [s.q, f(s.p)], { stroke: 'ink', width: 2.25, label: { tex: 'h', optional: true, show: s => abs(s.run) > 0.45 }, labelSide: 'right' });
      P.segment(s => [s.q, f(s.p)], tip, { hue: 'persimmon', width: 4 });
      P.label(s => [s.q, (f(s.p) + tip(s)[1]) / 2], s => num(s.rise), { hue: 'persimmon', optional: true, show: s => abs(s.run) > 0.45 && abs(s.rise) > 0.3, either: ['e', 'w', s => s.run > 0] });

      Q.frame({ xLabel: 'h', title: 'secant slope', hue: 'persimmon' });
      const slopeAt = (h, s) => (abs(h) < 1e-6 ? NaN : (f(s.p + h) - f(s.p)) / h);
      Q.curve(slopeAt, { hue: 'persimmon', width: 3, domain: s => [SECANT[s.fn].x[0] - s.p, SECANT[s.fn].x[1] - s.p] });
      Q.segment(s => [-2.2, s.limit], s => [2.2, s.limit], { stroke: 'muted', dash: '3 6', width: 1.75, show: s => s.smooth && s.showTangent });
      Q.point(s => [0, s.left], { hue: 'persimmon', open: true, show: s => Number.isFinite(s.left) });
      Q.point(s => [0, s.right], { hue: 'persimmon', open: true, show: s => Number.isFinite(s.right) });
      Q.segment(s => [s.run, 0], s => [s.run, clamp(s.slope, -9, 9)], { hue: 'persimmon', width: 2, dash: '2 6', show: s => s.run !== 0 });
      Q.point(s => [s.run, s.slope], { hue: 'persimmon', r: 7, show: s => s.run !== 0 && s.slope > span()[0] - 0.4 && s.slope < span()[1] + 0.4, key: true });

      P.knob('h', tip, (p, s) => { const h = clamp(p[0], ...SECANT[s.fn].x) - s.p; return abs(h) < 0.03 ? 0 : abs(h) < 0.1 ? (h < 0 ? -0.05 : 0.05) : h; }, {
        /* The last stop before the merge is 0.05, close enough for every smooth curve here. */
        step: 0.05, hue: 'persimmon', name: 'Point Q', label: { tex: 'Q', prefer: 'nw', show: s => abs(s.run) > 0.25, optional: true }, valueText: s => `h ${num(s.run)}, slope ${num(s.slope)}`
      });
      P.knob('a', base, p => stick(p[0], [0], 0.07), { step: 0.05, hue: 'cobalt', name: 'Point P', label: { tex: 'P', prefer: 'nw', priority: 4 }, valueText: s => `x ${num(s.p)}` });
    }
  }));

  /* ---------- Zoom until straight ---------- */
  /* A Weierstrass sum: every zoom by 3 shows nearly the same shape again. */
  const JAGGED = x => { let sum = 0; for (let k = 0; k < 14; k++) sum += pow(0.37, k) * (1 - cos(pow(3, k) * PI * x)); return sum * 0.55; };
  const ROUGH = {
    corner: { label: 'Corner', say: 'a corner', f: abs }, cusp: { label: 'Cusp', say: 'a cusp', f: LIB.cusp.f }, jagged: { label: 'Rough at every scale', say: 'a curve that is rough at every scale', f: JAGGED }
  };
  const lens = zoom => 2 * pow(10, -zoom);
  /* Half the spread around the best straight line, as a share of the half-width of the window. */
  function bend(f, a, r) {
    const n = 200;
    const us = range(n + 1).map(i => -1 + 2 * i / n);
    const ys = us.map(u => f(a + u * r));
    const mean = ys.reduce((p, y) => p + y, 0) / ys.length;
    const slope = us.reduce((p, u, i) => p + u * (ys[i] - mean), 0) / us.reduce((p, u) => p + u * u, 0);
    const rest = ys.map((y, i) => y - mean - slope * us[i]);
    return (Math.max(...rest) - Math.min(...rest)) / 2 / r;
  }
  const percent = v => (v >= 0.1 ? `${round(v * 100)}%` : v >= 0.001 ? `${num(v * 100, 1)}%` : 'under 0.1%');
  W.register(Object.assign(stage(330, 226), {
    id: 'calculus.zoom-linear',
    title: 'Zoom until it looks straight',
    tags: ['calculus', 'derivatives', 'linear approximation'],
    params: {
      fn: { default: 'sine', options: ['sine', 'square', 'cubic', 'exp'], label: 'Smooth function' },
      rough: { default: 'corner', options: Object.keys(ROUGH), label: 'Curve to compare' },
      a: { default: 1, min: -1.5, max: 1.5, step: 0.05, label: 'Point on the smooth curve' },
      zoom: { default: 0, min: 0, max: 3, step: 0.01, label: 'Zoom, as a power of ten' }
    },
    derive(s) {
      const r = lens(s.zoom);
      return { factor: pow(10, s.zoom), window: 2 * r, bend: bend(LIB[s.fn].f, s.a, r), bendRough: bend(ROUGH[s.rough].f, 0, r), slope: LIB[s.fn].d(s.a) };
    },
    controls: [
      { type: 'play', key: 'zoom', id: 'zoom-play', label: 'Zoom in', from: 0, to: 3, duration: 7000 },
      { type: 'slider', key: 'zoom', id: 'zoom-slider', label: 'Zoom', format: v => `×${pow(10, v) < 10 ? num(pow(10, v), 1) : round(pow(10, v))}` },
      { type: 'segmented', key: 'rough', label: 'Compare with', options: Object.keys(ROUGH).map(k => ({ value: k, label: ROUGH[k].label })) }
    ],
    readout: [
      { label: 'Smooth curve, off a straight line by', value: s => percent(s.bend), hue: 'cobalt' },
      { label: 'Other curve', value: s => percent(s.bendRough), hue: 'rose' }
    ],
    describe: s => `Two windows of width ${num(s.window, 3)}. On the left, ${LIB[s.fn].say} around x = ${num(s.a)} departs from a straight line by ${percent(s.bend)} of the window. On the right, ${ROUGH[s.rough].say} departs by ${percent(s.bendRough)}.`,
    goals: {
      straight: { prompt: 'Zoom in until the smooth curve is within 1% of a straight line.', check: s => s.bend < 0.01, solution: s => ({ zoom: bend(LIB[s.fn].f, s.a, lens(2)) < 0.008 ? 2 : 3 }) },
      'corner-stays': { prompt: 'Zoom into the corner by a factor of 100 or more. Watch what changes.', check: s => s.rough === 'corner' && s.zoom >= 2, solution: { rough: 'corner', zoom: 2 } }
    },
    build(fig) {
      const smooth = blend(fig, 'fn', ['sine', 'square', 'cubic', 'exp'])(k => LIB[k].f);
      const rough = blend(fig, 'rough', Object.keys(ROUGH))(k => ROUGH[k].f);
      const half = (w, k) => (k ? [(w + GAP) / 2, w] : [0, (w - GAP) / 2]);
      const panes = [[smooth, s => s.a, 'cobalt'], [rough, () => 0, 'rose']].map(([f, center, hue], k) => {
        const box = (w, h) => { const [l, r] = half(w, k); return [l, 0, r, h]; };
        const P = plot(fig, {
          box, equal: true, pad: { l: 0, r: 0, t: 0, b: 0 },
          x: s => { const r = lens(s.zoom); return [center(s) - r, center(s) + r]; },
          y: s => { const r = lens(s.zoom); const y = f(center(s)); const drop = k ? 0.45 * r : 0; return [y - r + drop, y + r + drop]; }
        });
        /* Grid lines of the next power of ten fade in while the window shrinks. */
        P.draw((s, { m, X, Y }) => {
          const level = -Math.log10(lens(s.zoom)) + 0.2;
          const from = P.map(s);
          return [0, 1].map(j => {
            const step = pow(10, -(floor(level) + j)) * (j ? 1 : 1);
            const c = [center(s), f(center(s))];
            const lines = [];
            for (let i = ceil((from.x[0] - c[0]) / step); i * step + c[0] <= from.x[1] && lines.length < 90; i++) lines.push(`M${X(c[0] + i * step)} ${Y(m.y[0])}V${Y(m.y[1])}`);
            for (let i = ceil((from.y[0] - c[1]) / step); i * step + c[1] <= from.y[1] && lines.length < 180; i++) lines.push(`M${X(m.x[0])} ${Y(c[1] + i * step)}H${X(m.x[1])}`);
            return { d: lines.join(''), stroke: 'grid', width: 1.25, opacity: j ? phase(level - floor(level), 0.15, 1) * 0.8 : 0.8 };
          });
        }, { layer: 'grid', quiet: true });
        P.frame({ grid: false, xAxis: false, yAxis: false });
        if (!k) P.line(s => [s.a, f(s.a), s.slope], { hue: 'persimmon', dash: '3 8', width: 2.5 });
        P.curve(f, { hue, width: 4 });
        P.point(s => [center(s), f(center(s))], { hue, r: 6.5, key: true });
        P.title(k ? s => ROUGH[s.rough].label.toLowerCase() : s => `$${LIB[s.fn].tex}$`, { hue });
        return P;
      });
      panes[0].title(s => `width ${root.MathFig.format(Number(s.window.toPrecision(2)))}`, { corner: 'sw' });
      panes[1].title(s => `width ${root.MathFig.format(Number(s.window.toPrecision(2)))}`, { corner: 'sw' });
    }
  }));

  /* ---------- The slope draws the derivative ---------- */
  const TRACE = { cubic: { f: [-1.9, 1.9], d: [-1.7, 3.1] }, sine: { f: [-1.7, 1.7], d: [-1.6, 1.8] }, bell: { f: [-0.35, 1.3], d: [-1.2, 1.35] }, double: { f: [-2.7, 1.2], d: [-3, 3.4] } };
  const TRACE_X = [-2.7, 2.7];
  W.register(Object.assign(stage(440, 402), {
    id: 'calculus.derivative-trace',
    title: 'Slope draws the derivative',
    tags: ['calculus', 'derivatives', 'graphs'],
    params: {
      fn: { default: 'cubic', options: Object.keys(TRACE), label: 'Function' },
      x: { default: -1.9, min: TRACE_X[0], max: TRACE_X[1], step: 0.05, label: 'Point on the graph' },
      reach: { default: -2.7, min: TRACE_X[0], max: TRACE_X[1], label: 'How far the derivative is already drawn' }
    },
    derive(s) {
      const { f, d, dd } = LIB[s.fn];
      const slope = d(s.x);
      return { y: f(s.x), slope: abs(slope) < 5e-7 ? 0 : slope, turn: dd(s.x), seen: Math.max(s.reach, s.x), trend: abs(slope) < 0.03 ? 'level' : slope > 0 ? 'rising' : 'falling' };
    },
    controls: [
      { type: 'play', key: 'x', label: 'Sweep', duration: 6500 },
      { type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: choices('cubic', 'sine', 'bell', 'double') }
    ],
    readout: [
      { label: '$x$', value: s => num(s.x) },
      { label: 'Slope of $f$', value: s => num(s.slope), hue: 'persimmon' },
      { label: 'Here $f$ is', value: s => s.trend }
    ],
    describe: s => `The upper graph shows ${LIB[s.fn].say}. At x = ${num(s.x)} its slope is ${num(s.slope)}, so the function is ${s.trend} there. The lower graph plots that slope as a height and is drawn up to x = ${num(s.seen)}.`,
    goals: {
      flat: { prompt: 'Find a point where the slope is zero.', check: s => abs(s.slope) < 0.04, solution: s => (s.fn === 'cubic' ? { x: s.x < 0 ? -1 : 1 } : s.fn === 'sine' ? { x: s.x < 0 ? -1.57 : 1.57 } : { x: 0 }) },
      'fastest-fall': { prompt: 'Find the point where $f$ falls fastest.', check: s => s.slope < -0.4 && abs(s.turn) < 0.12, solution: s => (s.fn === 'bell' ? { x: 0.71 } : s.fn === 'double' ? { x: 1.15 } : s.fn === 'cubic' ? { x: 0 } : { fn: 'cubic', x: 0 }) },
      sweep: { prompt: 'Move the point from end to end and draw the whole derivative.', check: s => s.seen > 2.6, solution: { x: 2.7 } }
    },
    build(fig) {
      const keys = Object.keys(TRACE);
      const mix = blend(fig, 'fn', keys);
      const f = mix(k => LIB[k].f);
      const d = mix(k => LIB[k].d);
      const [topBox, lowBox] = stacked(0.53);
      const A = plot(fig, { box: topBox, x: TRACE_X, y: followRange(fig, s => TRACE[s.fn].f), pad: { l: 20, r: 20 } });
      const B = plot(fig, { box: lowBox, x: TRACE_X, y: followRange(fig, s => TRACE[s.fn].d), pad: { l: 20, r: 20 } });
      fig.on('change', s => { if (s.x > s.reach) fig.set({ reach: s.x }, { source: 'learner' }); });
      A.frame({ step: [1, 1], title: '$f$', hue: 'cobalt', corner: 'axis' });
      B.frame({ step: [1, 1], title: "$f'$, the slope of $f$", hue: 'persimmon', corner: 'axis' });
      const zeros = Object.fromEntries(keys.map(k => [k, rootsOf(LIB[k].d, -2.65, 2.65, 401)]));
      range(3).forEach(i => {
        const at = s => zeros[s.fn][i];
        const known = s => at(s) !== undefined && at(s) <= s.seen + 1e-6;
        fig.segment(s => A.at([at(s), LIB[s.fn].f(at(s))])(s), s => B.at([at(s), 0])(s), { stroke: 'muted', dash: '2 6', width: 1.75, show: known });
        A.point(s => [at(s), LIB[s.fn].f(at(s))], { hue: 'cobalt', open: true, r: 6, show: known });
        B.point(s => [at(s), 0], { hue: 'persimmon', open: true, r: 6, show: known });
      });
      B.area(d, 0, s => [TRACE_X[0] - 1, s.seen], { hue: 'persimmon', hueBelow: 'iris' });
      B.curve(d, { hue: 'persimmon', domain: s => [-9, s.seen] });
      A.curve(f, { hue: 'cobalt' });
      const tone = s => (s.slope >= 0 ? 'persimmon' : 'iris');
      A.line(s => [s.x, f(s.x), d(s.x)], { half: () => (fig.narrow ? 52 : 82), hue: tone, width: 4.5 });
      fig.segment(s => A.at([s.x, f(s.x)])(s), s => B.at([s.x, d(s.x)])(s), { stroke: 'ink', width: 1.75, dash: '2 6' });
      B.segment(s => [s.x, 0], s => [s.x, d(s.x)], { hue: tone, width: 5 });
      B.point(s => [s.x, d(s.x)], { hue: tone, r: 7.5, key: true });
      B.label(s => [s.x, d(s.x)], s => num(s.slope), { hue: tone, r: 14, priority: 3, either: ['w', 'e', s => s.x > 1.6] });
      A.knob('x', s => [s.x, f(s.x)], (p, s) => stick(p[0], zeros[s.fn], 0.05), { axis: 'x', step: 0.05, hue: 'cobalt', name: 'Point on the graph', valueText: s => `x ${num(s.x)}, slope ${num(s.slope)}` });
    }
  }));

  /* ---------- Riemann sums ---------- */
  const RULES = { left: 'Left', right: 'Right', mid: 'Midpoint', trap: 'Trapezoid' };
  const SUMS = { hill: [-0.75, 3.5], wave: [-2.5, 2.5], climb: [-0.95, 4.9], decay: [-0.85, 4.3] };
  const SUM_X = [0, 6.3];
  function panelHeights(f, a, dx, i, rule) {
    const x = a + i * dx;
    if (rule === 'trap') return [f(x), f(x + dx)];
    const y = f(x + (rule === 'left' ? 0 : rule === 'right' ? dx : dx / 2));
    return [y, y];
  }
  function ruleSum(f, a, b, n, rule) {
    const dx = (b - a) / n;
    if (rule === 'simpson') {
      let sum = f(a) + f(b);
      for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * dx);
      return sum * dx / 3;
    }
    let sum = 0;
    for (let i = 0; i < n; i++) { const [p, q] = panelHeights(f, a, dx, i, rule); sum += (p + q) / 2; }
    return sum * dx;
  }
  W.register(Object.assign(stage(440, 402), {
    id: 'calculus.riemann',
    title: 'Sums that settle on an area',
    tags: ['calculus', 'integrals', 'riemann sums'],
    params: {
      fn: { default: 'climb', options: Object.keys(SUMS), label: 'Function' },
      rule: { default: 'left', options: Object.keys(RULES), label: 'Rule' },
      n: { default: 4, min: 1, max: 40, step: 1, discrete: true, label: 'Number of strips' },
      a: { default: 1, min: 0, max: 5.8, step: 0.1, label: 'Left end' },
      b: { default: 5, min: 0.4, max: 6.28, step: 0.1, label: 'Right end' }
    },
    derive(s) {
      const { f, F } = LIB[s.fn];
      const b = Math.max(s.b, s.a + 0.4);
      const sum = ruleSum(f, s.a, b, s.n, s.rule);
      const exact = F(b) - F(s.a);
      return { right: b, dx: (b - s.a) / s.n, sum, exact, error: sum - exact };
    },
    controls: [
      { type: 'segmented', key: 'rule', label: 'Rule', hideLabel: true, options: Object.keys(RULES).map(k => ({ value: k, label: RULES[k] })) },
      { type: 'slider', key: 'n', label: 'Strips' },
      { type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: choices('climb', 'hill', 'wave', 'decay') }
    ],
    readout: [
      { label: 'Sum', value: s => num(s.sum, 3), hue: 'teal' },
      { label: 'Exact', value: s => num(s.exact, 3) },
      { label: 'Error', value: s => `${s.error > 5e-4 ? '+' : ''}${num(s.error, 3)}` }
    ],
    describe: s => `${s.n} ${RULES[s.rule].toLowerCase()} strips under ${LIB[s.fn].say} from ${num(s.a)} to ${num(s.right)}. Their signed area is ${num(s.sum, 3)}. The exact value is ${num(s.exact, 3)}, so the error is ${num(s.error, 3)}.`,
    goals: {
      close: { prompt: 'Bring the error below 0.02 on the interval from 1 to 5.', check: s => abs(s.error) < 0.02 && abs(s.a - 1) < 0.01 && abs(s.right - 5) < 0.01, solution: { rule: 'mid', n: 40, a: 1, b: 5 } },
      over: { prompt: 'Find a sum that is too large by more than 0.5.', check: s => s.error > 0.5, solution: s => { for (const n of [4, 2, 1]) for (const rule of ['right', 'left', 'mid', 'trap']) if (ruleSum(LIB[s.fn].f, s.a, s.right, n, rule) - s.exact > 0.6) return { rule, n }; return { fn: 'climb', rule: 'right', n: 4, a: 1, b: 5 }; } },
      cancel: { prompt: 'Choose $2\\sin x$ and an interval where the exact integral is 0.', check: s => s.fn === 'wave' && abs(s.exact) < 0.06, solution: { fn: 'wave', a: 0, b: 6.28 } }
    },
    build(fig) {
      const keys = Object.keys(SUMS);
      const f = blend(fig, 'fn', keys)(k => LIB[k].f);
      const [topBox, lowBox] = stacked(0.7);
      const A = plot(fig, { box: topBox, x: SUM_X, y: followRange(fig, s => SUMS[s.fn]), pad: { l: 26, r: 14, t: 8, b: 4 } });
      const weight = fig.follow(s => Object.keys(RULES).map(k => (k === s.rule ? 1 : 0)), 'glide');
      A.frame({ step: [1, 1], xLabel: 'x' });
      A.draw((s, { X, Y }) => {
        const w = weight();
        const out = [];
        const gap = s.n > 24 ? 0 : 0.8;
        for (let i = 0; i < s.n; i++) {
          const x = s.a + i * s.dx;
          let [p, q] = [0, 0];
          Object.keys(RULES).forEach((k, j) => { if (abs(w[j]) > 1e-3) { const e = panelHeights(f, s.a, s.dx, i, k); p += w[j] * e[0]; q += w[j] * e[1]; } });
          const [l, r] = [X(x) + gap, X(x + s.dx) - gap];
          out.push({ d: `M${l} ${Y(0)}L${l} ${Y(p)}L${r} ${Y(q)}L${r} ${Y(0)}Z`, hue: p + q >= 0 ? 'teal' : 'rose', fill: 0.26, stroke: 'hue', width: s.n > 24 ? 1.25 : 2, marks: [[(l + r) / 2, Y((p + q) / 2)]] });
        }
        return out;
      }, { layer: 'fill' });
      A.curve(f, { hue: 'cobalt', width: 3.5 });
      A.dots(s => (s.n > 16 ? [] : range(s.n + (s.rule === 'trap' ? 1 : 0)).map(i => {
        const x = s.a + (i + (s.rule === 'right' ? 1 : s.rule === 'mid' ? 0.5 : 0)) * s.dx;
        return { x, y: f(x) };
      })), { hue: 'cobalt', r: 4.5, stroke: 'paper' });

      /* The same sum for every number of strips. */
      const spread = followRange(fig, s => {
        const f0 = LIB[s.fn].f;
        const all = range(40).map(i => ruleSum(f0, s.a, s.right, i + 1, s.rule) - s.exact).slice(1).concat([s.error]);
        const top = Math.max(0.4, ...all.map(abs)) * 1.25;
        return [s.exact - top, s.exact + top];
      });
      const B = plot(fig, { box: lowBox, x: [0, 41], y: spread, pad: { l: 14, r: 12, t: 12, b: 12 } });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      B.segment(s => [0, s.exact], s => [41, s.exact], { hue: 'cobalt', width: 2.25, dash: '3 6' });
      B.dots(s => range(40).map(i => ({ x: i + 1, y: ruleSum(f, s.a, s.right, i + 1, s.rule), hue: 'teal', opacity: i + 1 === s.n ? 1 : 0.42, r: fig.narrow ? 2.7 : 3.6 }))
        .filter(d => d.y > spread()[0] && d.y < spread()[1]), {});
      B.title('sum against the number of strips', { corner: 'ne', hue: 'teal' });
      B.label(s => [41, s.exact], 'exact', { text: true, size: 'sm', hue: 'cobalt', prefer: 'sw', r: 4 });
      B.knob('n', s => [s.n, clamp(s.sum, ...spread())], p => p[0], { axis: 'x', snap: 1, step: 1, hue: 'teal', name: 'Number of strips', valueText: s => `${s.n} strips, sum ${num(s.sum, 3)}` });
      A.knob('a', s => [s.a, 0], (p, s) => clamp(p[0], 0, s.right - 0.4), { axis: 'x', snap: 0.1, step: 0.1, hue: 'cobalt', name: 'Left end', valueText: s => num(s.a) });
      A.knob('b', s => [s.right, 0], (p, s) => Math.max(stick(p[0], [PI, 6.28], 0.05), s.a + 0.4), { axis: 'x', step: 0.1, hue: 'cobalt', name: 'Right end', valueText: s => num(s.right) });
    }
  }));

  /* ---------- Area so far ---------- */
  const AREA = { wave: [-2.35, 2.35], line: [-2.35, 2.35], mound: [-2.35, 2.35], constant: [-2.35, 2.35] };
  W.register(Object.assign(stage(470, 402), {
    id: 'calculus.accumulator',
    title: 'Area so far',
    tags: ['calculus', 'integrals', 'fundamental theorem'],
    params: {
      fn: { default: 'wave', options: Object.keys(AREA), label: 'Function' },
      a: { default: 0, min: 0, max: 3, step: 0.1, label: 'Start of the area' },
      x: { default: 1.2, min: 0, max: 6.28, step: 0.05, label: 'End of the area' },
      ahead: { default: true, label: 'Show the rest of the area graph as a dashed line' }
    },
    derive(s) {
      const { f, F } = LIB[s.fn];
      const x = Math.max(s.x, s.a);
      const height = f(x);
      const area = F(x) - F(s.a);
      return { end: x, height: abs(height) < 5e-7 ? 0 : height, area: abs(area) < 5e-7 ? 0 : area };
    },
    controls: [
      { type: 'play', key: 'x', label: 'Collect area', from: 0, to: 6.28, duration: 6500 },
      { type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: choices('wave', 'line', 'mound') }
    ],
    readout: [
      { label: 'Area so far $A(x)$', value: s => num(s.area), hue: 'teal' },
      { label: 'Height $f(x)$', value: s => num(s.height), hue: 'persimmon' },
      { label: "Slope $A'(x)$", value: s => num(s.height), hue: 'persimmon' }
    ],
    describe: s => `The upper graph shows ${LIB[s.fn].say} with the signed area from ${num(s.a)} to ${num(s.end)} filled: ${num(s.area)}. The lower graph plots that area. Its slope at x = ${num(s.end)} is ${num(s.height)}, equal to the height of the upper graph.`,
    goals: {
      peak: { prompt: 'Stop where the area so far is as large as it gets.', check: s => s.end > s.a + 0.5 && abs(s.height) < 0.07 && LIB[s.fn].d(s.end) < 0, solution: s => { const fn = s.fn === 'constant' ? 'wave' : s.fn; const x = { wave: 3.14, line: 3, mound: 6 }[fn]; return Object.assign({ x }, fn === s.fn ? {} : { fn }, s.a > x - 0.6 ? { a: 0 } : {}); } },
      cancel: { prompt: 'Collect equal areas above and below the axis, so the total is 0.', check: s => s.end > s.a + 1 && abs(s.area) < 0.05, solution: s => { const fn = s.fn === 'line' ? 'line' : 'wave'; const a = s.a < 2.4 ? s.a : 0; return Object.assign({ x: (fn === 'line' ? 6 : 6.28) - a }, fn === s.fn ? {} : { fn }, a === s.a ? {} : { a }); } },
      fastest: { prompt: 'Find where the area grows fastest.', check: s => s.fn !== 'constant' && s.height > 1 && abs(LIB[s.fn].d(s.end)) < 0.12, solution: s => { const fn = s.fn === 'mound' ? 'mound' : 'wave'; const x = fn === 'mound' ? 3 : 1.57; return Object.assign({ x }, fn === s.fn ? {} : { fn }, s.a > x - 0.5 ? { a: 0 } : {}); } }
    },
    build(fig) {
      const keys = Object.keys(AREA);
      const mix = blend(fig, 'fn', keys);
      const f = mix(k => LIB[k].f);
      const F = mix(k => LIB[k].F);
      const A = (x, s) => F(x) - F(s.a);
      /* One unit has the same height in both plots, so the height above and the rise below are the same length. */
      const tops = [-2.35, 2.35];
      const lows = [-0.9, 4.35];
      const share = 4.7 / (4.7 + 5.25);
      const [topBox, lowBox] = stacked(share);
      const pad = { l: 26, r: 16, t: 6, b: 6 };
      const U = plot(fig, { box: topBox, x: [0, 6.5], y: tops, pad });
      const V = plot(fig, { box: lowBox, x: [0, 6.5], y: lows, pad });
      U.frame({ step: [1, 1], title: '$f$', hue: 'cobalt', corner: 'axis' });
      V.frame({ step: [1, 1], title: '$A(x)$, the area so far', hue: 'teal', corner: 'axis' });
      U.area(f, 0, s => [s.a, s.end], { hue: 'teal', hueBelow: 'rose', fill: 0.3 });
      U.curve(f, { hue: 'cobalt', width: 3.25 });
      V.curve(A, { hue: 'teal', domain: s => [s.a, 6.6], width: 2.5, opacity: 0.35, dash: '3 7', show: s => s.ahead });
      V.curve(A, { hue: 'teal', domain: s => [s.a, s.end], width: 4 });
      fig.segment(s => U.at([s.end, 0])(s), s => V.at([s.end, A(s.end, s)])(s), { stroke: 'muted', width: 1.75, dash: '2 6' });
      U.segment(s => [s.end, 0], s => [s.end, f(s.end)], { hue: 'persimmon', width: 5.5, key: true });
      U.label(s => [s.end, f(s.end)], s => num(s.height), { hue: 'persimmon', either: ['nw', 'ne', s => s.end > 5.5], priority: 3, r: 7, show: s => abs(s.height) > 0.25 });
      const run = s => (s.end > 5.4 ? -1 : 1);
      V.line(s => [s.end, A(s.end, s), f(s.end)], { hue: 'persimmon', width: 3, half: s => { const m = V.map(s); return hypot(m.sx, f(s.end) * m.sy) * 1.18; } });
      V.segment(s => [s.end, A(s.end, s)], s => [s.end + run(s), A(s.end, s)], { stroke: 'ink', width: 2 });
      V.label(s => [s.end + run(s) / 2, A(s.end, s)], '1', { optional: true, either: ['s', 'n', s => s.height >= 0], r: 5 });
      V.segment(s => [s.end + run(s), A(s.end, s)], s => [s.end + run(s), A(s.end, s) + run(s) * f(s.end)], { hue: 'persimmon', width: 5.5, key: true });
      V.point(s => [s.end, A(s.end, s)], { hue: 'teal', r: 7.5 });
      U.knob('x', s => [s.end, 0], (p, s) => Math.max(s.a, stick(p[0], [PI, 6.28, 3, 6], 0.05)), { axis: 'x', step: 0.05, hue: 'teal', name: 'End of the area', valueText: s => `x ${num(s.end)}, area ${num(s.area)}` });
    }
  }));

  /* ====================================================================================================
     Rules and applications of derivatives
     ==================================================================================================== */

  /* ---------- Chain rule: linked sprockets, and linked scales ---------- */
  const TEETH = { 0.5: [8, 16], 1: [12, 12], 1.5: [15, 10], 2: [18, 9], 2.5: [20, 8], 3: [21, 7] };
  const teethFor = ratio => TEETH[clamp(round(ratio * 2) / 2, 0.5, 3)];
  const CHAINS = {
    sine: { label: '$\\sin(x^2)$', inner: '$u = x^2$', outer: '$y = \\sin u$', g: x => x * x, dg: x => 2 * x, f: sin, df: cos, y: -1.7 },
    square: { label: '$(2x)^2 / 4$', inner: '$u = 2x$', outer: '$y = \\frac{1}{4}u^2$', g: x => 2 * x, dg: () => 2, f: u => u * u / 4, df: u => u / 2, y: -0.3 }
  };
  W.register(Object.assign(stage(350, 306), {
    id: 'calculus.chain-gears',
    title: 'Linked rates multiply',
    tags: ['calculus', 'derivatives', 'chain rule'],
    params: {
      mode: { default: 'gears', options: ['gears', 'scales'], label: 'Sprockets or number lines' },
      first: { default: 2, min: 0.5, max: 3, step: 0.5, label: 'Turns of u for one turn of x' },
      second: { default: 1.5, min: 0.5, max: 3, step: 0.5, label: 'Turns of y for one turn of u' },
      turn: { default: 0.15, min: 0, max: 3, step: 0.05, label: 'Turns of x' },
      pair: { default: 'sine', options: Object.keys(CHAINS), label: 'Composition on the number lines' },
      x: { default: 0.8, min: 0, max: 2, step: 0.05, label: 'Input x' },
      dx: { default: 0.4, min: 0.01, max: 0.6, step: 0.01, label: 'Small change of x' }
    },
    derive(s) {
      if (s.mode === 'gears') return { rate1: s.first, rate2: s.second, rate: s.first * s.second, exact: s.first * s.second, u: s.turn * s.first, y: s.turn * s.first * s.second };
      const c = CHAINS[s.pair];
      const [u, u2] = [c.g(s.x), c.g(s.x + s.dx)];
      const [y, y2] = [c.f(u), c.f(u2)];
      return { rate1: (u2 - u) / s.dx, rate2: (y2 - y) / (u2 - u), rate: (y2 - y) / s.dx, exact: c.df(u) * c.dg(s.x), exact1: c.dg(s.x), exact2: c.df(u), u, u2, y, y2 };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'View', hideLabel: true, options: [{ value: 'gears', label: 'Sprockets' }, { value: 'scales', label: 'Number lines' }] },
      { type: 'slider', key: 'first', label: '$u$ per $x$', hue: 'cobalt', show: s => s.mode === 'gears' },
      { type: 'slider', key: 'second', label: '$y$ per $u$', hue: 'teal', show: s => s.mode === 'gears' },
      { type: 'segmented', key: 'pair', label: 'Function', hideLabel: true, options: Object.keys(CHAINS).map(k => ({ value: k, label: CHAINS[k].label })), show: s => s.mode === 'scales' },
      { type: 'slider', key: 'dx', label: 'Change $\\Delta x$', show: s => s.mode === 'scales' }
    ],
    readout: [
      { label: 'Rate of $u$', value: s => num(s.rate1), hue: 'cobalt' },
      { label: 'Rate of $y$ per $u$', value: s => num(s.rate2), hue: 'teal' },
      { label: 'Product', value: s => num(s.rate), hue: 'persimmon' },
      { label: 'Limit', value: s => num(s.exact), show: s => s.mode === 'scales' }
    ],
    describe: s => (s.mode === 'gears'
      ? `Three shafts joined by two chains. One turn of x gives ${num(s.first)} turns of u, and one turn of u gives ${num(s.second)} turns of y. So y turns ${num(s.rate)} times as fast as x. Now x has made ${num(s.turn)} turns, u ${num(s.u)}, and y ${num(s.y)}.`
      : `Three number lines. A step of ${num(s.dx)} at x = ${num(s.x)} becomes ${num(s.u2 - s.u)} on the u line and ${num(s.y2 - s.y)} on the y line. The stretch factors are ${num(s.rate1)} and ${num(s.rate2)}; their product is ${num(s.rate)}. For tiny steps the product settles at ${num(s.exact)}.`),
    goals: {
      six: { prompt: 'Make $y$ turn six times as fast as $x$.', check: s => s.mode === 'gears' && abs(s.rate - 6) < 1e-6, solution: s => Object.assign({ first: 3, second: 2 }, s.mode === 'gears' ? {} : { mode: 'gears' }) },
      balanced: { prompt: 'Make $y$ turn exactly as fast as $x$, with chains that both change the speed.', check: s => s.mode === 'gears' && abs(s.rate - 1) < 1e-6 && s.first !== 1, solution: s => Object.assign({ first: 0.5, second: 2 }, s.mode === 'gears' ? {} : { mode: 'gears' }) },
      still: { prompt: 'On the number lines for $\\sin(x^2)$, find an $x$ where $y$ hardly moves although $u$ does.', check: s => s.mode === 'scales' && s.pair === 'sine' && s.x > 0.5 && abs(s.exact) < 0.15, solution: s => Object.assign({ x: 1.25 }, s.mode === 'scales' ? {} : { mode: 'scales' }, s.pair === 'sine' ? {} : { pair: 'sine' }) }
    },
    build(fig) {
      const gears = s => s.mode === 'gears';
      const scales = s => s.mode === 'scales';
      const teeth = fig.follow(s => teethFor(s.first).concat(teethFor(s.second)), 'glide');
      const unit = () => Math.min(fig.width * 0.0855, 56) / 12;
      const hub = k => [fig.width * [0.2, 0.52, 0.83][k], fig.height * 0.56];
      const radius = k => teeth()[k] * unit();
      const angle = turns => PI / 2 - TAU * turns;
      const turns = s => [s.turn, s.u, s.u, s.y];
      const SHAFT = [0, 1, 1, 2];
      const PAINT = ['cobalt', 'cobalt', 'teal', 'teal'];

      const chain = (ctx, i, j) => {
        const [a, b] = [hub(SHAFT[i]), hub(SHAFT[j])];
        const [ra, rb] = [radius(i), radius(j)];
        const D = b[0] - a[0];
        const lean = Math.acos((ra - rb) / D);
        const pts = [];
        const arc = (c, r, from, to) => { for (let k = 0; k <= 24; k++) { const t = lerp(from, to, k / 24); pts.push(ctx.px([c[0] + r * cos(t), c[1] + r * sin(t)])); } };
        arc(b, rb, lean, -lean);
        arc(a, ra, -lean, lean - TAU);
        const length = pts.reduce((sum, p, k) => { const q = pts[(k + 1) % pts.length]; return sum + hypot(q[0] - p[0], q[1] - p[1]); }, 0);
        const link = length / round(length / (TAU * unit()));
        const d = `M${pts.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}Z`;
        const travel = TAU * ra * turns(ctx.state)[i];
        return [
          ctx.el('path', { d, stroke: 'ink', width: fig.narrow ? 5 : 7, 'stroke-linejoin': 'round' }),
          ctx.el('path', { d, stroke: 'paper', width: fig.narrow ? 2.2 : 3, 'stroke-linecap': 'round', 'stroke-dasharray': `${(link * 0.42).toFixed(2)} ${(link * 0.58).toFixed(2)}`, 'stroke-dashoffset': (-travel % link).toFixed(2) })
        ];
      };
      const wheel = (ctx, i) => {
        const c = hub(SHAFT[i]);
        const r = radius(i);
        const n = round(teeth()[i]);
        const a0 = angle(turns(ctx.state)[i]);
        const deep = unit() * 1.5;
        const pts = [];
        for (let k = 0; k < n; k++) [[-0.34, -1], [-0.16, 1], [0.16, 1], [0.34, -1]].forEach(([off, side]) => { const t = a0 + TAU * (k + off) / n; const q = r + side * deep; pts.push(ctx.px([c[0] + q * cos(t), c[1] + q * sin(t)])); });
        const at = (q, t) => ctx.px([c[0] + q * cos(t), c[1] + q * sin(t)]);
        const [m, e] = [at(0, 0), at(r * 0.82, a0)];
        return [
          ctx.el('path', { d: `M${pts.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L')}Z`, hue: i === 3 ? 'persimmon' : PAINT[i], fill: i === 1 ? 'soft' : 'solid', stroke: 'ink', width: 2, 'stroke-linejoin': 'round' }),
          ctx.el('path', { d: `M${m.join(' ')}L${e.join(' ')}`, stroke: i === 1 ? 'ink' : 'paper', width: 4, 'stroke-linecap': 'round' }),
          ctx.el('circle', { cx: m[0], cy: m[1], r: fig.narrow ? 5 : 7, fill: 'paper', stroke: 'ink', width: 2 })
        ];
      };
      /* The middle shaft carries two wheels; the smaller one is drawn in front. */
      fig.custom(ctx => {
        const pairs = radius(1) <= radius(2) ? [[2, 3], [0, 1]] : [[0, 1], [2, 3]];
        return [].concat(...pairs.map(([i, j]) => [].concat(chain(ctx, i, j), wheel(ctx, i), wheel(ctx, j))));
      }, { show: gears, key: true });
      ['x', 'u', 'y'].forEach((name, k) => fig.label(() => [hub(k)[0], 26], s => `${name} = ${num([s.turn, s.u, s.y][k], 2)}`, { prefer: 'c', pin: true, hue: ['cobalt', 'teal', 'persimmon'][k], show: gears }));
      [[0, 'first', 'cobalt'], [1, 'second', 'teal']].forEach(([k, key, hue]) => fig.label(() => [(hub(k)[0] + hub(k + 1)[0]) / 2, fig.height - 24], s => `\\times ${num(s[key], 1)}`, { prefer: 'c', pin: true, hue, size: 'lg', show: gears }));
      const arm = () => 24.5 * unit();
      fig.segment(() => hub(0), s => { const t = angle(s.turn); return [hub(0)[0] + arm() * cos(t), hub(0)[1] + arm() * sin(t)]; }, { stroke: 'ink', width: 7, show: gears, layer: 'front' });
      fig.handle({
        key: 'turn', step: 0.05, hue: 'cobalt', name: 'Crank of the x shaft', show: gears,
        at: s => { const t = angle(s.turn); return [hub(0)[0] + arm() * cos(t), hub(0)[1] + arm() * sin(t)]; },
        to: (p, s) => {
          const q = (PI / 2 - Math.atan2(p[1] - hub(0)[1], p[0] - hub(0)[0])) / TAU;
          return { turn: clamp(q + round(s.turn - q), 0, 3) };
        },
        valueText: s => `x ${num(s.turn)} turns, y ${num(s.y)} turns`
      });

      /* Three number lines with the same unit. A small step becomes a ribbon that is stretched twice. */
      const start = (s, k) => [-0.3, -0.3, CHAINS[s.pair].y][k];
      const size = () => (fig.width - 24) / 4.7;
      const level = k => fig.height * [0.82, 0.48, 0.14][k];
      const on = (s, k, v) => [12 + (v - start(s, k)) * size(), level(k)];
      const names = [() => '$x$', s => CHAINS[s.pair].inner, s => CHAINS[s.pair].outer];
      const hues = ['cobalt', 'teal', 'persimmon'];
      const ribbon = (k, from, to, hue) => fig.polygon(s => [on(s, k, from(s)[0]), on(s, k, from(s)[1]), on(s, k + 1, to(s)[1]), on(s, k + 1, to(s)[0])], { hue, fill: true, stroke: false, layer: 'fill', show: scales });
      const stepX = s => [s.x, s.x + s.dx];
      const stepU = s => [s.u, s.u2];
      const stepY = s => [s.y, s.y2];
      ribbon(0, stepX, stepU, 'cobalt');
      ribbon(1, stepU, stepY, 'teal');
      range(3).forEach(k => {
        fig.custom(ctx => {
          const s = ctx.state;
          let d = `M${ctx.px([10, level(k)]).join(' ')}H${ctx.px([fig.width - 10, 0])[0]}`;
          const nodes = [];
          for (let v = ceil(start(s, k)); on(s, k, v)[0] < fig.width - 8; v++) {
            const p = ctx.px(on(s, k, v));
            d += `M${p[0]} ${p[1] - 5}v10`;
            nodes.push(ctx.el('text', { class: 'mf-tick', x: p[0], y: p[1] + 20, 'text-anchor': 'middle', text: num(v, 0) }));
          }
          return [ctx.el('path', { d, stroke: 'muted', width: 2, 'stroke-linecap': 'round' })].concat(nodes);
        }, { show: scales, layer: 'grid' });
        const step = [stepX, stepU, stepY][k];
        fig.segment(s => on(s, k, step(s)[0]), s => on(s, k, step(s)[1]), { hue: hues[k], width: 8, show: scales, key: true });
        if (k) [0, 1].forEach(e => fig.point(s => on(s, k, step(s)[e]), { hue: hues[k], r: 5, show: scales }));
        fig.label(() => [fig.width - 12, level(k) + 6], names[k], { text: true, hue: hues[k], prefer: 'nw', r: 0, pin: true, show: scales });
      });
      fig.label(s => { const [a, b] = [on(s, 0, s.x + s.dx / 2), on(s, 1, (s.u + s.u2) / 2)]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, s => `\\times ${num(s.rate1)}`, { hue: 'cobalt', prefer: 'e', r: 14, show: scales, priority: 3 });
      fig.label(s => { const [a, b] = [on(s, 1, (s.u + s.u2) / 2), on(s, 2, (s.y + s.y2) / 2)]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, s => `\\times ${num(s.rate2)}`, { hue: 'teal', prefer: 'e', r: 14, show: scales, priority: 3 });
      fig.handle({
        key: 'x', step: 0.05, hue: 'cobalt', axis: 'x', name: 'Input x', show: scales, at: s => on(s, 0, s.x),
        to: (p, s) => ({ x: clamp((p[0] - 12) / size() + start(s, 0), 0, 2) }), valueText: s => `x ${num(s.x)}, total rate ${num(s.rate)}`
      });
    }
  }));

  /* ---------- Product rule as a growing rectangle ---------- */
  W.register(Object.assign(stage(430, 332), {
    id: 'calculus.product-rectangle',
    title: 'A rectangle that grows on two sides',
    tags: ['calculus', 'derivatives', 'product rule'],
    params: {
      u: { default: 3, min: 1, max: 3.6, step: 0.1, label: 'Width u' },
      v: { default: 1.9, min: 0.8, max: 2.4, step: 0.1, label: 'Height v' },
      du: { default: 1.4, min: 0, max: 1.6, step: 0.1, label: 'Growth of u at full step' },
      dv: { default: 0.6, min: 0, max: 1, step: 0.05, label: 'Growth of v at full step' },
      step: { default: 1, min: 0.01, max: 1, step: 0.01, label: 'Size of the step' }
    },
    derive(s) {
      const [du, dv] = [s.du * s.step, s.dv * s.step];
      const [side, top, corner] = [s.v * du, s.u * dv, du * dv];
      const total = side + top + corner;
      return { gu: du, gv: dv, side, top, corner, total, share: total > 0 ? corner / total : 0, linear: side + top };
    },
    controls: [{ type: 'slider', key: 'step', label: 'Step size', format: v => `${round(v * 100)}%` }],
    readout: [
      { label: '$v\\,\\Delta u$', value: s => num(s.side, 3), hue: 'persimmon' },
      { label: '$u\\,\\Delta v$', value: s => num(s.top, 3), hue: 'teal' },
      { label: 'Corner', value: s => num(s.corner, 3), hue: 'iris' },
      { label: 'Corner share of the change', value: s => `${num(s.share * 100, 1)}%`, hue: 'iris' }
    ],
    describe: s => `A rectangle ${num(s.u)} wide and ${num(s.v)} high grows by ${num(s.gu)} in width and ${num(s.gv)} in height. The side strip adds ${num(s.side)}, the top strip ${num(s.top)}, and the corner ${num(s.corner)}. The corner is ${num(s.share * 100, 1)} percent of the change.`,
    goals: {
      'tiny-corner': { prompt: 'Shrink the step until the corner is less than 1% of the change.', check: s => s.total > 0 && s.gu > 0 && s.gv > 0 && s.share < 0.01, solution: s => Object.assign({ step: 0.02 }, s.du ? {} : { du: 1.4 }, s.dv ? {} : { dv: 0.6 }) },
      'equal-strips': { prompt: 'Make the two strips equal in area.', check: s => s.side > 0.05 * s.step && abs(s.side - s.top) < 0.03 * Math.max(s.side, s.top), solution: s => { const du = s.du || 1; const dv = s.v * du / s.u; return dv <= 1 ? Object.assign({ dv }, s.du ? {} : { du }) : { dv: 1, du: s.u / s.v }; } }
    },
    build(fig) {
      const bar = () => (fig.narrow ? 70 : 74);
      const P = plot(fig, { box: (w, h) => [0, bar(), w, h], x: [0, 5.3], y: [0, 3.45], equal: true, pad: { l: 44, r: 12, t: 12, b: 42 }, padFor: narrow => (narrow ? { l: 60 } : null) });
      const block = (corners, opts) => P.polygon(s => { const [x0, y0, x1, y1] = corners(s); return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }, Object.assign({ stroke: 'ink', width: 2.25 }, opts));
      const far = (s, k) => (k ? s.v + s.gv : s.u + s.gu);
      block(s => [0, 0, s.u, s.v], { hue: 'cobalt', fill: 'soft' });
      block(s => [s.u, 0, far(s, 0), s.v], { hue: 'persimmon', fill: 'solid', key: true, show: s => s.gu > 0 });
      block(s => [0, s.v, s.u, far(s, 1)], { hue: 'teal', fill: 'solid', key: true, show: s => s.gv > 0 });
      block(s => [s.u, s.v, far(s, 0), far(s, 1)], { hue: 'iris', fill: 'solid', key: true, show: s => s.gu > 0 && s.gv > 0 });
      const roomy = (s, w, h) => { const m = P.map(s); return w * m.sx > 44 && h * m.sy > 26; };
      P.label(s => [s.u / 2, s.v / 2], 'uv', { prefer: 'c', size: 'lg', hue: 'cobalt', pin: true });
      P.label(s => [s.u + s.gu / 2, s.v / 2], 'v\\,\\Delta u', { prefer: 'c', pin: true, hue: 'paper', show: s => roomy(s, s.gu, s.v) });
      P.label(s => [s.u / 2, s.v + s.gv / 2], 'u\\,\\Delta v', { prefer: 'c', pin: true, hue: 'paper', show: s => roomy(s, s.u, s.gv) });
      P.label(s => [s.u + s.gu / 2, s.v + s.gv / 2], '\\Delta u\\,\\Delta v', { prefer: 'c', pin: true, hue: 'paper', size: fig.narrow ? 'sm' : undefined, show: s => roomy(s, s.gu * (fig.narrow ? 0.8 : 0.72), s.gv) });
      const wide = (v, s) => v * P.map(s).sx > 22;
      fig.brace(s => P.at([s.u, 0])(s), s => P.at([0, 0])(s), 'u', { hue: 'cobalt' });
      fig.brace(s => P.at([far(s, 0), 0])(s), s => P.at([s.u, 0])(s), '\\Delta u', { hue: 'persimmon', show: s => wide(s.gu, s) });
      fig.brace(s => P.at([0, 0])(s), s => P.at([0, s.v])(s), 'v', { hue: 'cobalt' });
      fig.brace(s => P.at([0, s.v])(s), s => P.at([0, far(s, 1)])(s), '\\Delta v', { hue: 'teal', show: s => wide(s.gv, s) });

      /* The change as one bar: each strip keeps its share, and the corner fades. */
      shareBar(fig, 'How the change of area splits', 3, s => [[s.side, 'persimmon'], [s.top, 'teal'], [s.corner, 'iris']]);
      P.knob('u', s => [s.u, s.v], p => p[0], {
        to: (p, s) => { const q = P.inv(p, s); return { u: q[0], v: q[1] }; }, step: 9, hue: 'cobalt', name: 'Corner of the rectangle', valueText: s => `u ${num(s.u)}, v ${num(s.v)}`
      });
      P.knob('du', s => [far(s, 0), far(s, 1)], p => p[0], {
        to: (p, s) => { const q = P.inv(p, s); return { du: (q[0] - s.u) / s.step, dv: (q[1] - s.v) / s.step }; }, step: 6, hue: 'iris', name: 'Corner after the growth',
        valueText: s => `growth ${num(s.gu)} by ${num(s.gv)}`, show: s => s.step > 0.3
      });
    }
  }));

  /* ---------- Cut corners, fold a box ---------- */
  W.register(Object.assign(stage(360, 402), {
    id: 'calculus.optimize-box',
    title: 'The largest box from one sheet',
    tags: ['calculus', 'derivatives', 'optimization'],
    params: {
      width: { default: 12, min: 6, max: 16, step: 1, label: 'Width of the sheet' },
      depth: { default: 12, min: 6, max: 16, step: 1, label: 'Depth of the sheet' },
      cut: { default: 1, min: 0.1, max: 7.9, step: 0.05, label: 'Side of the cut squares' },
      fold: { default: 1, min: 0, max: 1, label: 'Fold, from flat to upright' }
    },
    derive(s) {
      const [w, d] = [s.width, s.depth];
      const x = Math.min(s.cut, Math.min(w, d) / 2 - 0.05);
      const volume = q => q * (w - 2 * q) * (d - 2 * q);
      const best = (w + d - sqrt(w * w - w * d + d * d)) / 6;
      return { x, volume: volume(x), base: (w - 2 * x) * (d - 2 * x), walls: 2 * x * (w + d - 4 * x), best, most: volume(best), rate: (w - 2 * x) * (d - 2 * x) - 2 * x * (w + d - 4 * x) };
    },
    controls: [
      { type: 'button', id: 'fold-button', label: 'Fold or flatten', set: s => ({ fold: s.fold > 0.5 ? 0 : 1 }), animate: { stiffness: 40, damping: 11 } },
      { type: 'slider', key: 'cut', label: 'Cut $x$', min: 0.1, max: 5.9, show: s => s.width === 12 && s.depth === 12 }
    ],
    readout: [
      { label: 'Base area', value: s => num(s.base, 1), hue: 'cobalt' },
      { label: 'Wall area', value: s => num(s.walls, 1), hue: 'persimmon' },
      { label: 'Volume', value: s => num(s.volume, 1), hue: 'teal' }
    ],
    describe: s => `Squares of side ${num(s.x)} are cut from the corners of a sheet ${num(s.width)} by ${num(s.depth)}. The box has base area ${num(s.base, 1)}, wall area ${num(s.walls, 1)}, and volume ${num(s.volume, 1)}. ${abs(s.rate) < 1.5
      ? 'Base and walls have nearly the same area, and the volume is at its peak.' : s.rate > 0 ? 'The base is larger than the walls, so a deeper cut still adds volume.' : 'The walls are larger than the base, so a deeper cut loses volume.'}`,
    goals: {
      largest: { prompt: 'Find the cut that gives the largest box.', check: s => s.volume > 0.9985 * s.most, solution: s => ({ cut: round(s.best * 100) / 100 }) },
      balance: { prompt: 'Make the base and the four walls equal in area.', check: s => abs(s.base - s.walls) < 0.03 * s.base, solution: s => ({ cut: round(s.best * 100) / 100 }) },
      twin: { prompt: 'On the 12 by 12 sheet, find a cut larger than 2 whose box holds 100.', check: s => s.width === 12 && s.depth === 12 && s.x > 2 && abs(s.volume - 100) < 1.5, solution: s => Object.assign({ cut: 3.2 }, s.width === 12 ? {} : { width: 12 }, s.depth === 12 ? {} : { depth: 12 }) }
    },
    build(fig) {
      const [left, right] = sideBySide(0.56, 0.54);
      const span = followRange(fig, s => [s.width, s.depth]);
      const iso = (X, Y, Z) => {
        const [w, d] = span();
        const [l, b, r, t] = left(fig.width, fig.height, fig.narrow);
        const k = Math.min((r - l - 20) / ((w + d) * 0.866), (t - b - 16) / ((w + d) * 0.5 + 2.6));
        return [(l + r) / 2 + ((X - Y) * 0.866 - (w - d) * 0.433) * k, b + 8 + ((w + d) * 0.5 - (X + Y) * 0.5 + Z) * k];
      };
      const [W0, D0] = [s => span()[0], s => span()[1]];
      const sheet = s => [[0, 0], [W0(s), 0], [W0(s), D0(s)], [0, D0(s)]].map(p => iso(p[0], p[1], 0));
      fig.polygon(sheet, { stroke: 'muted', dash: '5 6', width: 1.75, layer: 'back' });
      /* Each wall turns about its base edge. */
      const lift = s => [s.x * cos(s.fold * PI / 2), s.x * sin(s.fold * PI / 2)];
      const wall = {
        backX: s => { const [o, z] = lift(s); const x = s.x; return [[x, x, 0], [x, D0(s) - x, 0], [x - o, D0(s) - x, z], [x - o, x, z]]; },
        backY: s => { const [o, z] = lift(s); const x = s.x; return [[x, x, 0], [W0(s) - x, x, 0], [W0(s) - x, x - o, z], [x, x - o, z]]; },
        frontX: s => { const [o, z] = lift(s); const x = s.x; const e = W0(s) - x; return [[e, x, 0], [e, D0(s) - x, 0], [e + o, D0(s) - x, z], [e + o, x, z]]; },
        frontY: s => { const [o, z] = lift(s); const x = s.x; const e = D0(s) - x; return [[x, e, 0], [W0(s) - x, e, 0], [W0(s) - x, e + o, z], [x, e + o, z]]; }
      };
      const face = (points, opts) => fig.polygon(s => points(s).map(p => iso(...p)), Object.assign({ stroke: 'ink', width: 2 }, opts));
      face(s => { const x = s.x; return [[x, x, 0], [W0(s) - x, x, 0], [W0(s) - x, D0(s) - x, 0], [x, D0(s) - x, 0]]; }, { hue: 'cobalt', fill: 'solid', key: true });
      face(wall.backX, { hue: 'persimmon', fill: 'soft' });
      face(wall.backY, { hue: 'persimmon', fill: 'soft' });
      face(wall.frontX, { hue: 'persimmon', fill: 0.62, key: true });
      face(wall.frontY, { hue: 'persimmon', fill: 0.62, key: true });
      fig.segment(s => iso(0, D0(s), 0), s => iso(s.x, D0(s), 0), { hue: 'persimmon', width: 4.5, label: { tex: 'x', size: 'lg' }, labelSide: 'right' });

      const P = plot(fig, { box: right, x: s => [0, Math.min(...span()) / 2], y: () => { const [w, d] = span(); const q = (w + d - sqrt(w * w - w * d + d * d)) / 6; return [0, q * (w - 2 * q) * (d - 2 * q) * 1.14]; }, pad: { l: 40, r: 16, t: 26, b: 28 } });
      const V = x => { const [w, d] = span(); return x * (w - 2 * x) * (d - 2 * x); };
      P.frame({ xLabel: 'x', title: 'volume', hue: 'teal', corner: 'ne' });
      P.area(V, 0, s => [0, s.x], { hue: 'teal', opacity: 0.7 });
      P.curve(V, { hue: 'teal', domain: s => [0, Math.min(...span()) / 2] });
      P.segment(s => [s.x, 0], s => [s.x, V(s.x)], { hue: 'teal', width: 2, dash: '2 6' });
      P.line(s => [s.x, V(s.x), s.rate], { hue: 'persimmon', width: 4, half: () => (fig.narrow ? 46 : 58) });
      P.knob('cut', s => [s.x, V(s.x)], (p, s) => stick(clamp(p[0], 0.1, Math.min(s.width, s.depth) / 2 - 0.05), [s.best], 0.05), { axis: 'x', step: 0.05, hue: 'teal', name: 'Side of the cut squares', valueText: s => `cut ${num(s.x)}, volume ${num(s.volume, 1)}` });
    }
  }));

  /* ---------- Sliding ladder ---------- */
  const LADDER = 5;
  W.register(Object.assign(stage(380, 402), {
    id: 'calculus.related-ladder',
    title: 'A sliding ladder',
    tags: ['calculus', 'derivatives', 'related rates'],
    params: {
      x: { default: 2, min: 0.2, max: 5, step: 0.05, label: 'Distance of the foot from the wall' },
      speed: { default: 1, min: 0.5, max: 2, step: 0.1, label: 'Speed of the foot' }
    },
    derive(s) {
      const y = sqrt(Math.max(0, LADDER * LADDER - s.x * s.x));
      return { y, drop: y > 1e-9 ? s.speed * s.x / y : Infinity, ratio: y > 1e-9 ? s.x / y : Infinity };
    },
    controls: [
      { type: 'play', key: 'x', label: 'Pull the foot', from: 0.2, to: 5, duration: 6000 },
      { type: 'slider', key: 'speed', label: 'Speed of the foot' }
    ],
    readout: [
      { label: '$x$', value: s => num(s.x), hue: 'cobalt' },
      { label: '$y$', value: s => num(s.y), hue: 'persimmon' },
      { label: '$dx/dt$', value: s => num(s.speed), hue: 'cobalt' },
      { label: '$dy/dt$', value: s => num(-s.drop), hue: 'persimmon' }
    ],
    describe: s => `A ladder of length 5 leans on a wall. Its foot is ${num(s.x)} from the wall and its top is ${num(s.y)} high. The foot moves out at ${num(s.speed)}, and the top drops at ${num(s.drop)}.`,
    goals: {
      equal: { prompt: 'Find the moment when the top moves exactly as fast as the foot.', check: s => abs(s.x - s.y) < 0.08, solution: { x: 3.55 } },
      triple: { prompt: 'Find the moment when the top drops three times as fast as the foot moves.', check: s => s.ratio > 2.8 && s.ratio < 3.2, solution: { x: 4.75 } },
      'three-four': { prompt: 'Place the ladder so it forms a 3, 4, 5 triangle with its foot 3 from the wall.', goal: { state: 'x', near: 3, tolerance: 0.03 } }
    },
    build(fig) {
      const [main, side] = sideBySide(0.55, 0.6);
      const P = plot(fig, { box: main, x: [0, 5.7], y: [0, 5.5], equal: true, pad: { l: 40, r: 6, t: 8, b: 32 } });
      const Q = plot(fig, { box: side, x: [0, 5.3], y: s => [0, 4.4 * s.speed], pad: { l: 32, r: 14, t: 26, b: 28 } });
      const high = x => sqrt(Math.max(0, LADDER * LADDER - x * x));
      /* Floor and wall */
      fig.custom(ctx => {
        const m = P.map(ctx.state);
        const [x, y] = ctx.px([m.X(0), m.Y(0)]);
        const right = ctx.px([m.X(5.75), 0])[0];
        const top = ctx.px([0, m.Y(5.5)])[1];
        return [
          ctx.el('path', { d: `M${x} ${top}V${y}H${right}V${y + 13}H${x - 13}V${top}Z`, fill: 'hatch', stroke: 'none' }),
          ctx.el('path', { d: `M${x} ${top}V${y}H${right}`, stroke: 'ink', width: 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
        ];
      }, { layer: 'back' });
      /* Stamps at equal time steps: evenly spaced on the floor, spreading on the wall. */
      const times = range(10).map(i => 0.5 * (i + 1));
      P.dots(s => times.filter(x => x <= s.x + 1e-9).map(x => ({ x, y: 0, r: 5 })), { hue: 'cobalt', stroke: 'paper' });
      P.dots(s => times.filter(x => x <= s.x + 1e-9).map(x => ({ x: 0, y: high(x), r: 5 })), { hue: 'persimmon', stroke: 'paper' });
      range(10).forEach(i => P.segment([times[i], 0], [0, high(times[i])], { stroke: 'grid', width: 2, layer: 'grid', show: s => times[i] <= s.x - 0.05 }));
      fig.custom(ctx => {
        const s = ctx.state;
        const a = ctx.px(P.at([s.x, 0])(s));
        const b = ctx.px(P.at([0, s.y])(s));
        const len = hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
        const n = [-u[1] * 5.5, u[0] * 5.5];
        const rail = k => `M${a[0] + k * n[0]} ${a[1] + k * n[1]}L${b[0] + k * n[0]} ${b[1] + k * n[1]}`;
        let rungs = '';
        for (let i = 1; i < 12; i++) { const c = [lerp(a[0], b[0], i / 12), lerp(a[1], b[1], i / 12)]; rungs += `M${c[0] - n[0]} ${c[1] - n[1]}L${c[0] + n[0]} ${c[1] + n[1]}`; }
        ctx.marks = range(21).map(i => [lerp(a[0], b[0], i / 20), lerp(a[1], b[1], i / 20)]);
        return [ctx.el('path', { d: rungs, stroke: 'ink', width: 2 }), ctx.el('path', { d: rail(1) + rail(-1), stroke: 'ink', width: 3, 'stroke-linecap': 'round' })];
      }, { key: true });
      P.label(s => [s.x / 2, s.y / 2], '5', { prefer: 'ne', r: 12, priority: 3 });
      fig.vector(s => { const p = P.at([s.x, 0])(s); return [p[0], p[1]]; }, s => P.at([Math.min(5.65, s.x + 0.35 + s.speed), 0])(s), { hue: 'cobalt', width: 4.5, show: s => s.x < 4.9 });
      fig.vector(s => P.at([0, s.y])(s), s => P.at([0, Math.max(0, s.y - s.drop)])(s), { hue: 'persimmon', width: 4.5 });
      P.knob('x', s => [s.x, 0], p => stick(p[0], [3], 0.05), { axis: 'x', step: 0.05, hue: 'cobalt', name: 'Foot of the ladder', valueText: s => `foot at ${num(s.x)}, top drops at ${num(s.drop)}` });

      Q.frame({ step: 1, xLabel: 'x', title: 'speed of the top', hue: 'persimmon', corner: 'axis' });
      Q.line(() => [LADDER, 0, Infinity], { stroke: 'muted', dash: '3 6', width: 1.75 });
      Q.curve((x, s) => (x >= 0 && x < LADDER ? s.speed * x / high(x) : NaN), { hue: 'persimmon', domain: [0, LADDER] });
      Q.curve((x, s) => s.speed, { hue: 'cobalt', width: 2, dash: '3 7', domain: [0, 5.2] });
      Q.point(s => [s.x, Math.min(s.drop, 4.6 * s.speed)], { hue: 'persimmon', r: 7.5, key: true });
      Q.label(s => [0.15, s.speed], 'foot', { text: true, size: 'sm', hue: 'cobalt', prefer: 'ne', r: 3 });
    }
  }));

  /* ---------- Bending and the tangent line ---------- */
  const BENDS = { cubic: { y: [-1.7, 1.7], turns: [0] }, sine: { y: [-1.6, 1.6], turns: [0] }, bell: { y: [-0.5, 1.5], turns: [-sqrt(0.5), sqrt(0.5)] }, quartic: { y: [-1, 2.8], turns: [] } };
  W.register(Object.assign(stage(400, 380), {
    id: 'calculus.concavity',
    title: 'Which side of the tangent?',
    tags: ['calculus', 'derivatives', 'concavity', 'graphs'],
    params: {
      fn: { default: 'bell', options: Object.keys(BENDS), label: 'Function' },
      x: { default: -1.4, min: -2.4, max: 2.4, step: 0.05, label: 'Point of tangency' }
    },
    derive(s) {
      const { f, d, dd } = LIB[s.fn];
      const turning = BENDS[s.fn].turns.some(t => abs(s.x - t) < 0.045);
      const bendValue = dd(s.x);
      return { y: f(s.x), slope: d(s.x), bend: abs(bendValue) < 5e-7 ? 0 : bendValue, turning, side: turning ? 'on both sides' : bendValue >= 0 ? 'above' : 'below' };
    },
    controls: [{ type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: choices('bell', 'cubic', 'sine', 'quartic') }],
    readout: [
      { label: "$f''(x)$", value: s => num(s.bend) },
      { label: 'Nearby the curve lies', value: s => (s.turning ? 'on both sides' : `${s.side} the tangent`) }
    ],
    describe: s => `The graph of ${LIB[s.fn].say} with its tangent at x = ${num(s.x)}. The second derivative there is ${num(s.bend)}. ${s.turning ? 'The curve crosses its tangent: this is an inflection point.' : `Near the point the curve lies ${s.side} the tangent.`}`,
    goals: {
      inflection: { prompt: 'Find a point where the curve crosses its own tangent.', check: s => s.turning, solution: s => (s.fn === 'bell' ? { x: (s.x > 0 ? 1 : -1) * sqrt(0.5) } : s.fn === 'quartic' ? { fn: 'bell', x: -sqrt(0.5) } : { x: 0 }) },
      below: { prompt: 'Find a place where the curve lies below its tangent.', check: s => !s.turning && s.bend < -0.1, solution: s => (s.fn === 'bell' ? { x: 0 } : s.fn === 'cubic' ? { x: -1.2 } : s.fn === 'sine' ? { x: 1.55 } : { fn: 'bell', x: 0 }) },
      'false-alarm': { prompt: "On $\\tfrac{1}{4}x^4$, find the point where $f'' = 0$. Does the curve cross its tangent there?", check: s => s.fn === 'quartic' && abs(s.x) < 0.06, solution: { fn: 'quartic', x: 0 } }
    },
    build(fig) {
      const keys = Object.keys(BENDS);
      const mix = blend(fig, 'fn', keys);
      const [f, d, dd] = ['f', 'd', 'dd'].map(part => mix(k => LIB[k][part]));
      const X = [-2.7, 2.7];
      const strip = () => (fig.narrow ? 62 : 66);
      const P = plot(fig, { box: (w, h) => [0, strip() + GAP, w, h], x: X, y: followRange(fig, s => BENDS[s.fn].y) });
      const S = plot(fig, { box: w => [0, 0, w, strip()], x: X, y: [0, 1], pad: { t: 0, b: 0 } });
      P.frame({ step: [1, 1], xLabel: 'x' });
      const tangentLine = (x, s) => f(s.x) + d(s.x) * (x - s.x);
      P.area(f, tangentLine, s => [s.x - 1.5, s.x + 1.5], { hue: 'teal', hueBelow: 'iris', fill: 0.3 });
      P.curve(x => (dd(x) >= 0 ? f(x) : NaN), { hue: 'teal', width: 4.5 });
      P.curve(x => (dd(x) < 0 ? f(x) : NaN), { hue: 'iris', width: 4.5 });
      P.line(s => [s.x, f(s.x), d(s.x)], { hue: 'persimmon', width: 3.5, half: s => { const m = P.map(s); return hypot(1.5 * m.sx, 1.5 * d(s.x) * m.sy); } });
      range(2).forEach(i => P.point(s => [BENDS[s.fn].turns[i], LIB[s.fn].f(BENDS[s.fn].turns[i])], { stroke: 'ink', fill: 'paper', r: 5.5, width: 2.5, show: s => BENDS[s.fn].turns[i] !== undefined }));
      P.knob('x', s => [s.x, f(s.x)], (p, s) => stick(clamp(p[0], -2.4, 2.4), BENDS[s.fn].turns.concat(0), 0.05), { axis: 'x', step: 0.05, hue: 'persimmon', name: 'Point of tangency', valueText: s => `x ${num(s.x)}, second derivative ${num(s.bend)}` });

      /* Sign of the second derivative, with the shape it stands for. */
      const cells = s => { const cuts = [-9].concat(BENDS[s.fn].turns, 9); return range(cuts.length - 1).map(i => [cuts[i], cuts[i + 1], LIB[s.fn].dd(clamp((cuts[i] + cuts[i + 1]) / 2, -2, 2) + 0.01) >= 0]); };
      S.draw((s, { X: px, Y }) => cells(s).map(([a, b, up]) => ({ d: `M${px(a)} ${Y(0)}H${px(b)}V${Y(1)}H${px(a)}Z`, hue: up ? 'teal' : 'iris', fill: 'soft', stroke: false })), { layer: 'fill', quiet: true });
      S.draw((s, { px, X: at, Y, m }) => cells(s).map(([a, b, up]) => {
        const mid = at((Math.max(a, m.x[0]) + Math.min(b, m.x[1])) / 2);
        const y = Y(0.68);
        const k = up ? 1 : -1;
        return { d: `M${mid - 15} ${y - 6 * k}Q${mid} ${y + 18 * k} ${mid + 15} ${y - 6 * k}`, hue: up ? 'teal' : 'iris', stroke: 'hue', width: 5 };
      }), { quiet: true });
      S.draw((s, { X: px, Y }) => BENDS[s.fn].turns.map(t => ({ d: `M${px(t)} ${Y(0)}V${Y(1)}`, stroke: 'ink', width: 2.5 })), { quiet: true });
      S.frame({ grid: false, xAxis: false, yAxis: false });
      fig.segment(s => P.at([s.x, f(s.x)])(s), s => S.at([s.x, 1])(s), { stroke: 'ink', dash: '2 6', width: 1.75 });
      range(3).forEach(i => S.label(s => { const c = cells(s)[i]; if (!c) return [NaN, NaN]; const m = S.map(s); return [(Math.max(c[0], m.x[0]) + Math.min(c[1], m.x[1])) / 2, 0.24]; }, s => (cells(s)[i] ? `f'' ${cells(s)[i][2] ? '> 0' : '< 0'}` : ''), { prefer: 'c', pin: true, size: 'sm', hue: s => (cells(s)[i] && cells(s)[i][2] ? 'teal' : 'iris') }));
      S.draw((s, { X: px, Y }) => ({ d: `M${px(s.x)} ${Y(1)}V${Y(0)}`, hue: 'persimmon', stroke: 'hue', width: 4 }), { quiet: true });
    }
  }));

  /* ---------- Mean value theorem ---------- */
  const MEANS = {
    cubic: { label: '$\\tfrac{1}{3}x^3 - x$', say: LIB.cubic.say, f: LIB.cubic.f, d: LIB.cubic.d, ok: true },
    sine: { label: '$\\sin x$', say: LIB.sine.say, f: sin, d: cos, ok: true },
    corner: { label: 'Corner', say: 'the absolute value of x, which has a corner at 0', f: abs, d: x => (abs(x) < 1e-9 ? NaN : sign(x)), breaks: 0, why: 'corner' },
    jump: { label: 'Jump', say: 'two pieces of slope one half with a jump at 0.3', f: x => (x < 0.3 ? x / 2 + 1.2 : x / 2 - 0.7), d: x => (abs(x - 0.3) < 1e-9 ? NaN : 0.5), breaks: 0.3, why: 'jump' }
  };
  W.register(Object.assign(stage(390, 360), {
    id: 'calculus.mean-value',
    title: 'One moment moves at the average rate',
    tags: ['calculus', 'derivatives', 'mean value theorem'],
    params: {
      fn: { default: 'cubic', options: Object.keys(MEANS), label: 'Function' },
      a: { default: -1.8, min: -2.4, max: 1.4, step: 0.05, label: 'Left end' },
      b: { default: 2.1, min: -1.4, max: 2.4, step: 0.05, label: 'Right end' },
      c: { default: 0.3, min: -2.4, max: 2.4, step: 0.05, label: 'Point between the ends' }
    },
    derive(s) {
      const { f, d } = MEANS[s.fn];
      const right = Math.max(s.b, s.a + 0.5);
      const c = clamp(s.c, s.a, right);
      const chord = (f(right) - f(s.a)) / (right - s.a);
      const slope = d(c);
      const spots = MEANS[s.fn].ok ? rootsOf(x => d(x) - chord, s.a + 1e-6, right - 1e-6, 300) : abs(chord - d(right)) < 1e-9 ? [c] : [];
      return { right, at: c, chord: abs(chord) < 5e-7 ? 0 : chord, slope, gap: f(c) - f(s.a) - chord * (c - s.a), spots: spots.length, first: spots.length ? spots[0] : NaN, match: abs(slope - chord) < 0.04, nearest: spots.reduce((q, x) => (abs(x - c) < abs(q - c) ? x : q), Infinity) };
    },
    controls: [{ type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: Object.keys(MEANS).map(k => ({ value: k, label: MEANS[k].label })) }],
    readout: [
      { label: 'Average slope', value: s => num(s.chord), hue: 'teal' },
      { label: 'Slope at $c$', value: s => (Number.isNaN(s.slope) ? 'none' : num(s.slope)), hue: 'persimmon' },
      { label: 'Matching points', value: s => String(s.spots) }
    ],
    describe: s => `The graph of ${MEANS[s.fn].say} with a chord from x = ${num(s.a)} to x = ${num(s.right)}. The chord has slope ${num(s.chord)}. At c = ${num(s.at)} the tangent has ${Number.isNaN(s.slope) ? 'no single slope' : `slope ${num(s.slope)}`}. ${s.match ? 'The tangent is parallel to the chord.' : ''} ${s.spots} point${s.spots === 1 ? '' : 's'} between the ends match${s.spots === 1 ? 'es' : ''} the chord.`,
    goals: {
      parallel: { prompt: 'Move $c$ until the tangent is parallel to the chord.', check: s => s.match, solution: s => (s.spots ? { c: MEANS[s.fn].ok ? s.nearest : (s.a + s.right) / 2 } : { fn: 'cubic', a: -1.8, b: 2.1, c: 1.14 }) },
      level: { prompt: 'Place the ends at equal heights, then find a horizontal tangent between them.', check: s => abs(s.chord) < 0.03 && s.match, solution: s => (s.fn === 'sine' ? { a: 1, b: 2.15, c: 1.57 } : Object.assign({ a: -1.73, b: 1.73, c: s.c < 0 ? -1 : 1 }, s.fn === 'cubic' ? {} : { fn: 'cubic' })) },
      'no-match': { prompt: 'Find a function and an interval where no tangent matches the chord.', check: s => s.spots === 0, solution: s => Object.assign({ fn: 'corner' }, s.a < -0.2 && s.right > 0.2 ? {} : { a: -1.8, b: 2.1 }) }
    },
    build(fig) {
      const keys = Object.keys(MEANS);
      const mix = blend(fig, 'fn', keys);
      const f = mix(k => MEANS[k].f);
      const P = plot(fig, { box: whole, x: [-2.7, 2.7], y: [-1.75, 2.35] });
      P.frame({ step: [1, 1], xLabel: 'x' });
      const chordAt = (x, s) => { const [p, q] = [f(s.a), f(s.right)]; return p + (q - p) * (x - s.a) / (s.right - s.a); };
      P.area(f, chordAt, s => [s.a, s.right], { hue: 'cobalt', opacity: 0.75 });
      P.curve(f, { hue: 'cobalt', width: 3.5 });
      P.segment(s => [s.a, f(s.a)], s => [s.right, f(s.right)], { hue: 'teal', width: 4 });
      P.segment(s => [s.at, f(s.at)], s => [s.at, chordAt(s.at, s)], { stroke: 'muted', dash: '2 6', width: 2 });
      P.line(s => (Number.isNaN(s.slope) ? null : [s.at, f(s.at), s.slope]), { hue: s => (s.match ? 'teal' : 'persimmon'), width: s => (s.match ? 5 : 3.5), half: () => (fig.narrow ? 78 : 135), key: true });
      P.label(s => [s.at, f(s.at)], 'parallel', { text: true, hue: 'teal', prefer: 'n', r: 24, show: s => s.match, optional: true });
      P.point([0.3, 1.35], { open: true, hue: 'cobalt', show: s => s.fn === 'jump' });
      P.point([0.3, -0.55], { hue: 'cobalt', show: s => s.fn === 'jump' });
      P.knob('c', s => [s.at, f(s.at)], (p, s) => stick(clamp(p[0], s.a + 0.02, s.right - 0.02), Number.isFinite(s.nearest) ? [s.nearest] : [], 0.05), { axis: 'x', step: 0.05, hue: 'persimmon', name: 'Point c', label: { tex: 'c', prefer: 'se', r: 15 }, valueText: s => `c ${num(s.at)}` });
      P.knob('a', s => [s.a, f(s.a)], (p, s) => clamp(p[0], -2.4, s.right - 0.5), { axis: 'x', step: 0.05, hue: 'teal', name: 'Left end', label: { tex: 'a', prefer: 'nw', r: 15 }, valueText: s => `a ${num(s.a)}` });
      P.knob('b', s => [s.right, f(s.right)], (p, s) => clamp(p[0], s.a + 0.5, 2.4), { axis: 'x', step: 0.05, hue: 'teal', name: 'Right end', label: { tex: 'b', prefer: 'nw', r: 15 }, valueText: s => `b ${num(s.right)}` });
    }
  }));

  /* ---------- Newton's method ---------- */
  const cbrt = x => sign(x) * pow(abs(x), 1 / 3);
  const NEWTON = {
    parabola: { label: '$x^2 - 2$', say: 'x squared minus 2', f: x => x * x - 2, d: x => 2 * x, y: [-2.7, 5.2], roots: [-Math.SQRT2, Math.SQRT2] },
    three: { label: LIB.cubic.tex, say: LIB.cubic.say, f: LIB.cubic.f, d: LIB.cubic.d, y: [-1.7, 2.6], roots: [-sqrt(3), 0, sqrt(3)] },
    cycle: { label: 'x^3 - 2x + 2', say: 'x cubed minus 2x plus 2', f: x => x * x * x - 2 * x + 2, d: x => 3 * x * x - 2, y: [-2.6, 5.4], roots: [bisect(x => x * x * x - 2 * x + 2, -2, -1)] },
    cube: { label: '\\sqrt[3]{x}', say: 'the cube root of x', f: cbrt, d: x => 1 / (3 * pow(abs(x), 2 / 3)), y: [-1.9, 1.9], roots: [0] }
  };
  const newtonStep = (c, x) => { const d = c.d(x); return abs(d) < 1e-12 ? NaN : Number.isFinite(d) ? x - c.f(x) / d : x; };
  function newtonPath(fn, x0, n) {
    const out = [x0];
    for (let i = 0; i < n; i++) { const next = newtonStep(NEWTON[fn], out[i]); if (!Number.isFinite(next) || abs(next) > 1e9) break; out.push(next); }
    return out;
  }
  /* Index of the root the start leads to, or -1. */
  function newtonFate(fn, x0) {
    const path = newtonPath(fn, x0, 60);
    const x = path[path.length - 1];
    return path.length < 61 ? -1 : NEWTON[fn].roots.findIndex(r => abs(r - x) < 1e-6);
  }
  const ROOT_HUES = { parabola: ['iris', 'teal'], three: ['iris', 'cobalt', 'teal'], cycle: ['teal'], cube: ['teal'] };
  const NEWTON_X = [-2.7, 2.7];
  W.register(Object.assign(stage(420, 390), {
    id: 'calculus.newton',
    title: 'Follow tangents to a root',
    tags: ['calculus', 'derivatives', 'numerical methods'],
    params: {
      fn: { default: 'parabola', options: Object.keys(NEWTON), label: 'Function' },
      start: { default: 0.6, min: -2.6, max: 2.6, step: 0.05, label: 'First guess' },
      n: { default: 1, min: 0, max: 8, step: 1, discrete: true, label: 'Steps taken' },
      basins: { default: true, label: 'Show which root each start reaches' }
    },
    derive(s) {
      const path = newtonPath(s.fn, s.start, s.n);
      const now = path[path.length - 1];
      const fate = newtonFate(s.fn, s.start);
      const two = newtonPath(s.fn, s.start, 2);
      return { now, taken: path.length - 1, value: NEWTON[s.fn].f(now), stuck: path.length - 1 < s.n, fate, root: fate < 0 ? NaN : NEWTON[s.fn].roots[fate], cycles: two.length > 2 && abs(two[2] - two[0]) < 0.03 && abs(two[1] - two[0]) > 0.5, flat: abs(NEWTON[s.fn].d(s.start)) };
    },
    controls: [
      { type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: Object.keys(NEWTON).map(k => ({ value: k, label: `$${NEWTON[k].label.replace(/\$/g, '')}$` })) },
      { type: 'stepper', key: 'n', label: 'Steps' }
    ],
    readout: [
      { label: 'Guess', value: s => num(s.now, 6), hue: 'persimmon' },
      { label: '$f$ there', value: s => (abs(s.value) < 1e-3 && s.value !== 0 ? root.MathFig.format(s.value) : num(s.value, 4)) },
      { label: 'This start', value: s => (s.fate >= 0 ? `finds ${num(s.root, 3)}` : 'finds no root') }
    ],
    describe: s => `Newton's method on ${NEWTON[s.fn].say}, starting at ${num(s.start)}. After ${s.taken} step${s.taken === 1 ? '' : 's'} the guess is ${num(s.now, 5)}, where the function is ${root.MathFig.format(s.value)}. ${s.fate >= 0 ? `This start leads to the root ${num(s.root, 3)}.` : 'This start leads to no root.'}`,
    goals: {
      root: { prompt: 'Reach a guess where $|f|$ is below one millionth.', check: s => abs(s.value) < 1e-6, solution: s => { const n = range(9).find(k => { const p = newtonPath(s.fn, s.start, k); return abs(NEWTON[s.fn].f(p[p.length - 1])) < 1e-6; }); return n === undefined ? { fn: 'parabola', start: 0.6, n: 6 } : { n }; } },
      cycle: { prompt: 'With $x^3 - 2x + 2$, find a start that jumps back and forth forever.', check: s => s.fn === 'cycle' && s.cycles, solution: { fn: 'cycle', start: 0 } },
      'far-root': { prompt: 'With $\\tfrac{1}{3}x^3 - x$, start at a positive guess that lands on the negative root.', check: s => s.fn === 'three' && s.start > 0 && s.root < -1, solution: { fn: 'three', start: 0.9 } },
      flat: { prompt: 'Start where the tangent is nearly flat and see where it throws the next guess.', check: s => s.flat < 0.06, solution: s => (s.fn === 'cube' ? { fn: 'parabola', start: 0.02 } : { start: { parabola: 0.02, three: 0.98, cycle: 0.81 }[s.fn] }) }
    },
    build(fig) {
      const keys = Object.keys(NEWTON);
      const f = blend(fig, 'fn', keys)(k => NEWTON[k].f);
      const strip = 30;
      const P = plot(fig, { box: (w, h) => [0, strip + GAP, w, h], x: NEWTON_X, y: followRange(fig, s => NEWTON[s.fn].y) });
      const S = plot(fig, { box: w => [0, 0, w, strip], x: NEWTON_X, y: [0, 1], pad: { t: 0, b: 0 } });
      P.frame({ step: [1, 1], xLabel: 'x' });
      P.curve(f, { hue: 'cobalt', width: 3.5 });
      const path = s => newtonPath(s.fn, s.start, 8);
      range(8).forEach(i => {
        const seen = s => i < s.taken;
        const fade = s => clamp(1 - 0.22 * (s.taken - 1 - i), 0.25, 1);
        P.draw((s, { px }) => {
          const p = path(s);
          if (!seen(s) || p[i + 1] === undefined) return null;
          const y = f(p[i]);
          const [a, b] = [px(p[i], y), px(p[i + 1], 0)];
          return [{ d: `M${px(p[i], 0).join(' ')}L${a.join(' ')}`, stroke: 'ink', width: 2, dash: '2 6', opacity: fade(s) }, { d: `M${a.join(' ')}L${b.join(' ')}`, hue: 'persimmon', stroke: 'hue', width: 3.5, opacity: fade(s), marks: range(9).map(k => [lerp(a[0], b[0], k / 8), lerp(a[1], b[1], k / 8)]) }];
        });
        P.point(s => (seen(s) ? [path(s)[i], f(path(s)[i])] : [NaN, NaN]), { hue: 'cobalt', r: 5 });
      });
      range(8).forEach(i => P.point(s => (i < s.taken ? [path(s)[i + 1], 0] : [NaN, NaN]), {
        hue: 'persimmon', r: s => (i === s.taken - 1 ? 7.5 : 4.5), key: true, label: { tex: `x_${i + 1}`, prefer: 'sw', optional: true, priority: 1, show: s => i < s.taken && i < 3 && abs(path(s)[i + 1]) < 2.6 }
      }));
      P.draw((s, { px }) => (s.stuck || (s.taken && abs(s.now) > 2.7) ? null : NEWTON[s.fn].roots.map(r => { const p = px(r, 0); return { d: `M${p[0] - 6} ${p[1] - 6}l12 12m0 -12l-12 12`, stroke: 'ink', width: 2, opacity: 0.5 }; })), { quiet: true });
      P.knob('start', s => [s.start, 0], (p, s) => stick(clamp(p[0], -2.6, 2.6), [0], 0.04), { axis: 'x', step: 0.05, hue: 'persimmon', name: 'First guess', label: { tex: 'x_0', prefer: 's', priority: 4 }, valueText: s => `start ${num(s.start)}, now ${num(s.now, 4)}` });

      /* The strip colors each start by the root it reaches. */
      const cache = {};
      S.draw((s, { m, X, Y }) => {
        const cells = Math.min(420, round(fig.width / 1.7));
        const key = `${s.fn}|${cells}`;
        const fates = cache[key] || (cache[key] = range(cells).map(i => newtonFate(s.fn, lerp(m.x[0], m.x[1], (i + 0.5) / cells))));
        const paths = {};
        let from = 0;
        for (let i = 1; i <= cells; i++) {
          if (i < cells && fates[i] === fates[from]) continue;
          const [a, b] = [from, i].map(k => X(lerp(m.x[0], m.x[1], k / cells)));
          paths[fates[from]] = `${paths[fates[from]] || ''}M${a.toFixed(1)} ${Y(0)}H${(b + 0.3).toFixed(1)}V${Y(1)}H${a.toFixed(1)}Z`;
          from = i;
        }
        return Object.keys(paths).map(k => (Number(k) < 0 ? { d: paths[k], fill: 'hatch', stroke: false } : { d: paths[k], hue: ROOT_HUES[s.fn][k], fill: 'solid', opacity: 0.62, stroke: false }));
      }, { layer: 'fill', quiet: true, show: s => s.basins });
      S.frame({ grid: false, xAxis: false, yAxis: false, show: s => s.basins });
      S.draw((s, { X, Y }) => ({ d: `M${X(s.start)} ${Y(1) + 1}V${Y(0) - 1}`, stroke: 'ink', width: 3.5 }), { quiet: true, show: s => s.basins });
      S.label([-2.6, 0.5], 'each start, colored by the root it finds', { text: true, size: 'sm', prefer: 'e', r: 0, pin: true, halo: true, show: s => s.basins });
    }
  }));

  /* ====================================================================================================
     Series, differential equations, and volumes
     ==================================================================================================== */

  /* ---------- Taylor polynomials ---------- */
  const factorial = n => { let q = 1; for (let i = 2; i <= n; i++) q *= i; return q; };
  const complexPower = (re, im, n) => { const r = pow(hypot(re, im), n); const t = Math.atan2(im, re) * n; return [r * cos(t), r * sin(t)]; };
  const TAYLOR = {
    sine: { tex: '\\sin x', say: 'sine of x', f: sin, c: (k, a) => sin(a + k * PI / 2) / factorial(k), radius: () => Infinity, x: [-6.6, 6.6], y: [-2.5, 2.5], center: [-4, 4] },
    exp: { tex: 'e^x', say: 'e to the x', f: exp, c: (k, a) => exp(a) / factorial(k), radius: () => Infinity, x: [-4.2, 3], y: [-3, 10], center: [-3, 2] },
    geometric: { tex: '\\tfrac{1}{1-x}', say: '1 over 1 minus x', f: x => (abs(x - 1) < 1e-9 ? NaN : 1 / (1 - x)), c: (k, a) => pow(1 - a, -(k + 1)), radius: a => abs(1 - a), x: [-2.7, 2.7], y: [-3.4, 5], center: [-2, 0.6] },
    log: { tex: '\\ln(1+x)', say: 'the natural log of 1 plus x', f: x => (x > -1 ? log(1 + x) : NaN), c: (k, a) => (k ? (k % 2 ? 1 : -1) / (k * pow(1 + a, k)) : log(1 + a)), radius: a => 1 + a, x: [-1.7, 4], y: [-2.8, 2.6], center: [-0.5, 2.5] },
    runge: { tex: '\\tfrac{1}{1+x^2}', say: '1 over 1 plus x squared', f: x => 1 / (1 + x * x), c: (k, a) => (k % 2 ? -1 : 1) * complexPower(a, -1, -(k + 1))[1], radius: a => sqrt(1 + a * a), x: [-3.1, 3.1], y: [-0.75, 1.75], center: [-2, 2] }
  };
  const TAYLOR_MAX = 20;
  const taylorCoefficients = (fn, a, n) => range(TAYLOR_MAX + 1).map(k => { const c = k <= n ? TAYLOR[fn].c(k, a) : 0; return abs(c) < 1e-15 ? 0 : c; });
  const horner = (c, t, top = c.length - 1) => { let sum = 0; for (let k = top; k >= 0; k--) sum = sum * t + c[k]; return sum; };
  W.register(Object.assign(stage(400, 380), {
    id: 'calculus.taylor',
    title: 'Polynomials that hug a curve',
    tags: ['calculus', 'series', 'taylor series'],
    params: {
      fn: { default: 'sine', options: Object.keys(TAYLOR), label: 'Function' },
      n: { default: 1, min: 0, max: TAYLOR_MAX, step: 1, discrete: true, label: 'Degree' },
      a: { default: 0, min: -4, max: 4, step: 0.1, label: 'Center of the expansion' },
      showRadius: { default: true, label: 'Show where the match can never reach' }
    },
    derive(s) {
      const t = TAYLOR[s.fn];
      const a = clamp(s.a, ...t.center);
      const c = taylorCoefficients(s.fn, a, s.n);
      const side = dir => { let x = 0; while (x < 12) { const q = a + dir * (x + 0.02); const y = t.f(q); if (!(abs(horner(c, q - a) - y) < 0.1)) break; x += 0.02; } return x; };
      const [left, right] = [side(-1), side(1)];
      return { center: a, coefficients: c, radius: t.radius(a), newest: c[s.n], left, right, match: Math.min(left, right), atPi: abs(horner(c, PI - a) - t.f(PI)) };
    },
    controls: [
      { type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: Object.keys(TAYLOR).map(k => ({ value: k, label: `$${TAYLOR[k].tex}$` })) },
      { type: 'stepper', key: 'n', label: 'Degree' }
    ],
    readout: [
      { label: 'Newest term', value: s => termTex(s.newest, s.n, s.center), hue: 'persimmon' },
      { label: 'Agrees to 0.1 up to a distance of', value: s => (s.match > 11.9 ? 'over 12' : num(s.match)), hue: 'teal' },
      { label: 'Radius of convergence', value: s => num(s.radius), show: s => s.showRadius }
    ],
    describe: s => `The graph of ${TAYLOR[s.fn].say} and its Taylor polynomial of degree ${s.n} centered at x = ${num(s.center)}. They agree to within 0.1 up to a distance of ${s.match > 11.9 ? 'more than 12' : num(s.match)} from the center.${s.showRadius ? ` The radius of convergence is ${Number.isFinite(s.radius) ? num(s.radius) : 'infinite'}.` : ''}`,
    goals: {
      'reach-pi': { prompt: 'For $\\sin x$ with center 0, raise the degree until the error at $x = \\pi$ is below 0.1.', check: s => s.fn === 'sine' && abs(s.center) < 0.05 && s.atPi < 0.1, solution: s => Object.assign({ n: 7 }, s.fn === 'sine' ? {} : { fn: 'sine' }, abs(s.center) < 0.05 ? {} : { a: 0 }) },
      wall: { prompt: 'Choose a function with a finite radius and raise the degree to 12 or more. Does the match pass the boundary?', check: s => Number.isFinite(s.radius) && s.n >= 12, solution: s => (Number.isFinite(s.radius) ? { n: 12 } : { fn: 'geometric', n: 12 }) },
      'wider-window': { prompt: 'For $\\tfrac{1}{1+x^2}$, move the center until the radius exceeds 1.5.', check: s => s.fn === 'runge' && s.radius > 1.5, solution: s => Object.assign({ a: s.a < 0 ? -1.5 : 1.5 }, s.fn === 'runge' ? {} : { fn: 'runge' }) }
    },
    build(fig) {
      const keys = Object.keys(TAYLOR);
      const f = blend(fig, 'fn', keys)(k => TAYLOR[k].f);
      const c = fig.follow(s => s.coefficients, 'glide');
      const P = plot(fig, { box: whole, x: followRange(fig, s => TAYLOR[s.fn].x), y: followRange(fig, s => TAYLOR[s.fn].y) });
      const finiteR = s => s.showRadius && Number.isFinite(s.radius);
      /* Outside the radius no degree helps. */
      [-1, 1].forEach(k => {
        P.draw((s, { m, X, Y }) => {
          const edge = clamp(s.center + k * s.radius, ...m.x);
          const far = k < 0 ? m.x[0] : m.x[1];
          return finiteR(s) ? { d: `M${X(edge)} ${Y(m.y[0])}H${X(far)}V${Y(m.y[1])}H${X(edge)}Z`, fill: 'hatch', stroke: false, opacity: 0.4 } : null;
        }, { layer: 'back', quiet: true });
        P.line(s => (finiteR(s) ? [s.center + k * s.radius, 0, Infinity] : null), { stroke: 'ink', width: 2, dash: '6 6' });
      });
      P.frame({ xLabel: 'x' });
      P.area((x, s) => horner(c(), x - s.center), f, s => [s.center - s.left, s.center + s.right], { hue: 'teal', fill: 0.4 });
      P.segment(s => [s.center - s.left, 0], s => [s.center + s.right, 0], { hue: 'teal', width: 7, opacity: 0.55, layer: 'fill' });
      [3, 2, 1].forEach(back => P.curve((x, s) => horner(s.coefficients, x - s.center, s.n - back), { hue: 'persimmon', width: 2, opacity: 0.42 - back * 0.1, show: s => s.n >= back }));
      P.curve(f, { hue: 'cobalt', width: 4 });
      P.curve((x, s) => horner(c(), x - s.center), { hue: 'persimmon', width: 3.5, key: true });
      P.label(s => { const m = P.map(s); return [m.x[0], m.y[1]]; }, s => `P_{${s.n}}`, { hue: 'persimmon', prefer: 'se', r: 14, pin: true });
      P.knob('a', s => [s.center, f(s.center)], (p, s) => stick(clamp(p[0], ...TAYLOR[s.fn].center), [0], 0.12), { axis: 'x', step: 0.1, hue: 'persimmon', name: 'Center of the expansion', valueText: s => `center ${num(s.center)}` });
    }
  }));
  function termTex(c, n, a) {
    if (c === 0) return '$0$';
    const size = abs(c);
    const e = floor(Math.log10(size));
    const lead = size >= 0.01 && size < 1000 ? String(Number(size.toPrecision(3))) : `${(size / pow(10, e)).toFixed(1)} \\cdot 10^{${e}}`;
    const base = a === 0 ? 'x' : `(x ${a < 0 ? '+' : '-'} ${num(abs(a), 1)})`;
    const power = n === 0 ? '' : n === 1 ? base : `${base}^{${n}}`;
    return `$${c < 0 ? '-' : ''}${lead === '1' && n ? '' : lead}${lead === '1' && n ? '' : '\\,'}${power}$`;
  }

  /* ---------- Partial sums ---------- */
  const SERIES = {
    alternating: { label: 'Alternating', tex: '1 - \\tfrac{1}{2} + \\tfrac{1}{3} - \\cdots', say: 'the alternating harmonic series', a: k => (k % 2 ? 1 : -1) / k, limit: () => Math.LN2, bounds: (S, n) => [S, S + (n % 2 ? -1 : 1) / (n + 1)] },
    squares: { label: '$1/k^2$', tex: '1 + \\tfrac{1}{4} + \\tfrac{1}{9} + \\cdots', say: 'the sum of 1 over k squared', a: k => 1 / (k * k), limit: () => PI * PI / 6, bounds: (S, n) => [S + 1 / (n + 1), S + 1 / n] },
    geometric: { label: 'Geometric', tex: '1 + r + r^2 + \\cdots', say: 'a geometric series', a: (k, r) => pow(r, k - 1), limit: r => (abs(r) < 1 ? 1 / (1 - r) : NaN), bounds: (S, n, r) => (abs(r) < 1 ? [S, r < 0 ? S + pow(r, n) : S + pow(r, n) / (1 - r)] : null) },
    harmonic: { label: 'Harmonic', tex: '1 + \\tfrac{1}{2} + \\tfrac{1}{3} + \\cdots', say: 'the harmonic series', a: k => 1 / k, limit: () => NaN, bounds: () => null }
  };
  const partialSums = (s, n) => { const out = [0]; for (let k = 1; k <= n; k++) out.push(out[k - 1] + SERIES[s.series].a(k, s.r)); return out; };
  W.register(Object.assign(stage(420, 400), {
    id: 'calculus.series-sums',
    title: 'Partial sums, one row at a time',
    tags: ['calculus', 'series', 'convergence', 'sequences'],
    params: {
      series: { default: 'alternating', options: Object.keys(SERIES), label: 'Series' },
      n: { default: 5, min: 1, max: 40, step: 1, discrete: true, label: 'Number of terms' },
      r: { default: 0.5, min: -0.95, max: 1.1, step: 0.01, label: 'Ratio of the geometric series' }
    },
    derive(s) {
      const c = SERIES[s.series];
      const sum = partialSums(s, s.n)[s.n];
      const limit = c.limit(s.r);
      const box = c.bounds(sum, s.n, s.r);
      return { sum, term: c.a(s.n, s.r), limit, low: box ? Math.min(...box) : NaN, high: box ? Math.max(...box) : NaN, width: box ? abs(box[1] - box[0]) : Infinity };
    },
    controls: [
      { type: 'segmented', key: 'series', label: 'Series', hideLabel: true, options: Object.keys(SERIES).map(k => ({ value: k, label: SERIES[k].label })) },
      { type: 'slider', key: 'n', label: 'Terms' },
      { type: 'slider', key: 'r', label: 'Ratio $r$', hue: 'persimmon', show: s => s.series === 'geometric' }
    ],
    readout: [
      { label: 'Sum of the terms', value: s => num(s.sum, 4), hue: 'cobalt' },
      { label: 'Last term', value: s => num(s.term, 4), hue: 'persimmon' },
      { label: 'The limit lies in', value: s => (Number.isFinite(s.width) ? `${num(s.low, 3)} to ${num(s.high, 3)}` : 'no limit'), hue: 'teal' }
    ],
    describe: s => `Partial sums of ${SERIES[s.series].say}${s.series === 'geometric' ? ` with ratio ${num(s.r)}` : ''}, one row for each number of terms. After ${s.n} terms the sum is ${num(s.sum, 4)}. ${Number.isFinite(s.width)
      ? `The limit lies between ${num(s.low, 3)} and ${num(s.high, 3)}.` : 'The sums have no limit.'}`,
    goals: {
      trap: { prompt: 'Trap the limit in an interval shorter than 0.1.', check: s => s.width < 0.1, solution: s => { const series = s.series === 'harmonic' ? 'alternating' : s.series; const r = series === 'geometric' && abs(s.r) > 0.8 ? 0.5 : s.r; const box = SERIES[series].bounds; const n = range(40).map(i => i + 1).find(k => { const b = box(partialSums({ series, r }, k)[k], k, r); return abs(b[1] - b[0]) < 0.08; }); return Object.assign({ n }, series === s.series ? {} : { series }, r === s.r ? {} : { r }); } },
      'past-three': { prompt: 'Push the harmonic sum past 3.', check: s => s.series === 'harmonic' && s.sum > 3, solution: { series: 'harmonic', n: 12 } },
      'limit-three': { prompt: 'Choose the ratio of a geometric series so that its limit is 3.', check: s => s.series === 'geometric' && abs(s.limit - 3) < 0.05, solution: s => Object.assign({ r: 0.67 }, s.series === 'geometric' ? {} : { series: 'geometric' }) }
    },
    build(fig) {
      const rows = fig.follow(s => Math.max(8, Math.min(40, s.n + 1)), 'glide');
      const span = followRange(fig, s => {
        const sums = partialSums(s, Math.max(s.n, 6));
        const finiteLimit = Number.isFinite(s.limit) ? [s.limit, s.limit * 1.02] : [];
        const all = sums.concat(finiteLimit, s.series === 'squares' ? [2] : []);
        const [lo, hi] = [Math.min(...all), Math.max(...all)];
        return [lo - (hi - lo) * 0.04, hi + (hi - lo) * 0.1];
      });
      const P = plot(fig, { box: whole, x: span, y: () => [-(rows() + 0.75), 0], pad: { l: 18, r: 18, t: 38, b: 8 } });
      const size = () => { const m = P.map(); return clamp(m.sy * 0.3, 1.8, 9); };
      P.frame({ grid: 'x', yAxis: false, above: true });
      P.line(s => (Number.isFinite(s.limit) ? [s.limit, 0, Infinity] : null), { stroke: 'ink', width: 2, dash: '3 6' });
      P.label(s => [s.limit, -(rows() + 0.4)], 'limit', { text: true, size: 'sm', prefer: 'e', r: 8, show: s => Number.isFinite(s.limit), optional: true });
      P.draw((s, { X, Y, m }) => {
        const sums = partialSums(s, s.n);
        const h = Math.min(11, m.sy * 0.36);
        const out = [];
        for (let k = 1; k <= s.n; k++) {
          const box = SERIES[s.series].bounds(sums[k], k, s.r);
          if (box) {
            const [a, b] = [X(Math.min(...box)), X(Math.max(...box))];
            const y = Y(-k);
            out.push({ d: `M${a} ${y - h}H${Math.max(b, a + 1)}V${y + h}H${a}Z`, hue: 'teal', fill: k === s.n ? 0.5 : 0.2, stroke: false });
          }
        }
        return out;
      }, { layer: 'fill', quiet: true });
      P.draw((s, { px }) => {
        const sums = partialSums(s, s.n);
        const width = clamp(size() * 0.62, 1.4, 5);
        return [
          { d: range(s.n - 1).map(i => `M${px(sums[i + 1], -(i + 1)).join(' ')}L${px(sums[i + 1], -(i + 2)).join(' ')}`).join(''), stroke: 'muted', width: 1.25, opacity: 0.7 },
          { d: range(s.n).map(i => `M${px(sums[i], -(i + 1)).join(' ')}L${px(sums[i + 1], -(i + 1)).join(' ')}`).join(''), hue: 'persimmon', stroke: 'hue', width }
        ];
      });
      const powers = [1, 2, 4, 8, 16, 32];
      P.dots(s => partialSums(s, s.n).slice(1).map((x, i) => {
        const mark = s.series === 'harmonic' && powers.includes(i + 1);
        return { x, y: -(i + 1), r: size() * (mark ? 1.35 : 0.95), hue: mark ? 'iris' : 'cobalt' };
      }), { key: true });
      powers.slice(1).forEach((k, i) => P.label(s => [partialSums(s, k)[k], -k], `${k} terms: over ${short(1 + (i + 1) / 2)}`, { text: true, hue: 'iris', size: 'sm', prefer: 'sw', r: 15, optional: true, show: s => s.series === 'harmonic' && s.n >= k && k > 2 }));
      P.knob('n', s => [s.sum, -s.n], p => round(-p[1]), { axis: 'y', snap: 1, step: 1, hue: 'cobalt', name: 'Number of terms', valueText: s => `${s.n} terms, sum ${num(s.sum, 4)}` });
    }
  }));

  /* ---------- Integral test ---------- */
  const powerArea = (p, a, b) => (abs(p - 1) < 1e-9 ? log(b / a) : (pow(b, 1 - p) - pow(a, 1 - p)) / (1 - p));
  W.register(Object.assign(stage(390, 350), {
    id: 'calculus.integral-test',
    title: 'Bars against a curve',
    tags: ['calculus', 'series', 'integral test', 'convergence'],
    params: {
      p: { default: 1.2, min: 0.5, max: 3, step: 0.05, label: 'Exponent p' },
      n: { default: 8, min: 2, max: 30, step: 1, discrete: true, label: 'Number of bars' },
      side: { default: 'above', options: ['above', 'below'], label: 'Bars above or below the curve' },
      slide: { default: 0, min: 0, max: 1, label: 'Slide the leftovers into the first column' }
    },
    derive(s) {
      const start = s.side === 'above' ? 1 : 2;
      let sum = 0;
      for (let k = start; k <= s.n; k++) sum += pow(k, -s.p);
      const integral = powerArea(s.p, 1, s.side === 'above' ? s.n + 1 : s.n);
      return { sum, integral, gap: abs(sum - integral), whole: s.p > 1 ? 1 / (s.p - 1) : Infinity };
    },
    controls: [
      { type: 'slider', key: 'p', label: 'Exponent $p$', hue: 'cobalt' },
      { type: 'segmented', key: 'side', label: 'Bars', hideLabel: true, options: [{ value: 'above', label: 'Bars above' }, { value: 'below', label: 'Bars below' }] },
      { type: 'button', id: 'slide-button', label: 'Slide the leftovers', set: s => ({ slide: s.slide > 0.5 ? 0 : 1 }), animate: { stiffness: 30, damping: 11 }, show: s => s.side === 'above' }
    ],
    readout: [
      { label: 'Bars', value: s => num(s.sum, 3), hue: 'teal' },
      { label: 'Integral', value: s => num(s.integral, 3), hue: 'cobalt' },
      { label: 'Difference', value: s => num(s.gap, 3), hue: 'iris' },
      { label: 'Integral to infinity', value: s => num(s.whole) }
    ],
    describe: s => `Bars of height 1 over k to the ${num(s.p)} ${s.side === 'above' ? 'rise above' : 'stay below'} the curve 1 over x to the ${num(s.p)}. Up to k = ${s.n} the bars total ${num(s.sum, 3)} and the integral is ${num(s.integral, 3)}; the difference is ${num(s.gap, 3)}. The integral to infinity is ${Number.isFinite(s.whole) ? num(s.whole) : 'infinite'}.${s.slide > 0.98 ? ' The leftover pieces fit inside one unit square.' : ''}`,
    goals: {
      stack: { prompt: 'Slide the leftover pieces into the first column. Do they fit in one unit square?', check: s => s.side === 'above' && s.slide > 0.98, solution: s => Object.assign({ slide: 1 }, s.side === 'above' ? {} : { side: 'above' }) },
      border: { prompt: 'Find the largest $p$ for which the integral to infinity is still infinite.', check: s => abs(s.p - 1) < 1e-6, solution: { p: 1 } },
      two: { prompt: 'Choose $p$ so that the integral from 1 to infinity equals 2.', check: s => abs(s.whole - 2) < 0.02, solution: { p: 1.5 } }
    },
    build(fig) {
      /* Room for one more bar, so the knob can also be dragged outward. */
      const end = fig.follow(s => Math.max(7, s.n) + 2.4, 'glide');
      const shift = fig.follow(s => (s.side === 'above' ? 0 : 1), 'glide');
      const P = plot(fig, { box: whole, x: () => [0, end()], y: [0, 1.1], pad: { l: 40, r: 12, t: 12, b: 30 } });
      const f = (x, s) => pow(x, -s.p);
      P.frame({ step: [1, 0.25], xLabel: 'x' });
      P.draw((s, { X, Y }) => range(s.n).map(i => {
        const k = i + 1;
        const x = k - shift();
        const y = pow(k, -s.p);
        return { d: `M${X(x) + 0.8} ${Y(0)}V${Y(y)}H${X(x + 1) - 0.8}V${Y(0)}Z`, hue: 'teal', fill: 0.26, stroke: 'hue', width: s.n > 20 ? 1.25 : 2, opacity: k === 1 ? 1 - 0.8 * shift() : 1 };
      }), { layer: 'fill' });
      /* Leftover pieces between bar and curve. Their height ranges do not overlap, so they stack without overlap. */
      P.draw((s, { X, Y }) => range(s.n).map(i => {
        const k = i + 1;
        const back = phase(s.slide, 0, 1) * k;
        const pts = range(13).map(j => { const x = k + j / 12; return `${X(x - back).toFixed(2)} ${Y(f(x, s)).toFixed(2)}`; });
        return { d: `M${pts.join('L')}L${X(k + 1 - back).toFixed(2)} ${Y(pow(k, -s.p)).toFixed(2)}Z`, hue: 'iris', fill: 'solid', stroke: 'paper', width: s.n > 14 ? 0.75 : 1.25, opacity: 1 - shift() };
      }), { quiet: true, show: s => s.side === 'above' });
      P.polygon([[0, 0], [1, 0], [1, 1], [0, 1]], { hue: 'iris', stroke: 'hue', dash: '6 6', width: 2, show: s => s.side === 'above' });
      P.curve((x, s) => (x > 0.02 ? f(x, s) : NaN), { hue: 'cobalt', width: 4 });
      P.label(s => [end() * 0.52, f(end() * 0.52, s)], s => powerTex(s.p), { hue: 'cobalt', prefer: 'n', r: 26 });
      P.knob('n', s => [s.n + 1 - (s.side === 'above' ? 0 : 1), 0], (p, s) => round(p[0] - (s.side === 'above' ? 1 : 0)), { axis: 'x', snap: 1, step: 1, hue: 'teal', name: 'Number of bars', valueText: s => `${s.n} bars, total ${num(s.sum, 3)}` });
    }
  }));

  /* ---------- Slope fields ---------- */
  const flow = {
    logistic(x, x0, y0) {
      if (y0 === 0) return 0;
      const g = 1 + (2 / y0 - 1) * exp(-(x - x0));
      return g * y0 > 0 ? 2 / g : NaN;
    }
  };
  const FIELDS = {
    logistic: { tex: "y' = y\\left(1 - \\tfrac{y}{2}\\right)", say: 'y prime equals y times 1 minus y over 2', f: (x, y) => y * (1 - y / 2), exact: flow.logistic, rest: [[0, false], [2, true]] },
    cooling: { tex: "y' = 1 - y", say: 'y prime equals 1 minus y', f: (x, y) => 1 - y, exact: (x, x0, y0) => 1 + (y0 - 1) * exp(-(x - x0)), rest: [[1, true]] },
    growth: { tex: "y' = \\tfrac{3}{5}y", say: 'y prime equals three fifths y', f: (x, y) => 0.6 * y, exact: (x, x0, y0) => y0 * exp(0.6 * (x - x0)), rest: [[0, false]] },
    ramp: { tex: "y' = x - y", say: 'y prime equals x minus y', f: (x, y) => x - y, exact: (x, x0, y0) => x - 1 + (y0 - x0 + 1) * exp(-(x - x0)), rest: [] }
  };
  const FIELD_X = [0, 5];
  const FIELD_Y = [-1.2, 3.4];
  function eulerPath(fn, x0, y0, h) {
    const out = [[x0, y0]];
    while (out[out.length - 1][0] + h <= FIELD_X[1] + 1e-9 && out.length < 120) { const [x, y] = out[out.length - 1]; out.push([x + h, y + h * FIELDS[fn].f(x, y)]); }
    return out;
  }
  W.register(Object.assign(stage(420, 380), {
    id: 'calculus.slope-field',
    title: 'Follow the slopes',
    tags: ['calculus', 'differential equations', 'numerical methods'],
    params: {
      fn: { default: 'logistic', options: Object.keys(FIELDS), label: 'Equation' },
      x0: { default: 0.4, min: 0, max: 4.5, step: 0.1, label: 'Start, x' },
      y0: { default: 0.3, min: -1.2, max: 3.4, step: 0.1, label: 'Start, y' },
      h: { default: 1, min: 0.05, max: 1.5, step: 0.05, label: 'Euler step' },
      showEuler: { default: true, label: 'Show Euler steps' },
      restLines: { default: 'named', options: ['named', 'plain', 'hidden'], label: 'Equilibrium lines: with names, all alike, or hidden' }
    },
    derive(s) {
      const c = FIELDS[s.fn];
      const path = eulerPath(s.fn, s.x0, s.y0, s.h);
      const [x, y] = path[path.length - 1];
      const truth = c.exact(x, s.x0, s.y0);
      const rest = c.rest.find(q => abs(q[0] - s.y0) < 0.04);
      return { endX: x, endY: y, truth, error: abs(y - truth), steps: path.length - 1, slope: c.f(s.x0, s.y0), resting: !!rest };
    },
    controls: [
      { type: 'segmented', key: 'fn', label: 'Equation', hideLabel: true, options: Object.keys(FIELDS).map(k => ({ value: k, label: `$${FIELDS[k].tex.replace('\\left', '').replace('\\right', '')}$` })) },
      { type: 'toggle', key: 'showEuler', label: 'Euler steps', hue: 'persimmon' },
      { type: 'slider', key: 'h', label: 'Step $h$', hue: 'persimmon', show: s => s.showEuler }
    ],
    readout: [
      { label: 'Slope at the start', value: s => num(s.slope), hue: 'cobalt' },
      { label: 'Euler error at the end', value: s => num(s.error, 3), hue: 'persimmon', show: s => s.showEuler }
    ],
    describe: s => `Slope field of ${FIELDS[s.fn].say}. The solution starts at x = ${num(s.x0)}, y = ${num(s.y0)} with slope ${num(s.slope)}${s.resting ? ', on an equilibrium, so it stays level' : ''}. ${s.showEuler ? `Euler's method with step ${num(s.h)} ends at ${num(s.endY)}; the true value is ${num(s.truth)}.` : ''}`,
    goals: {
      rest: { prompt: 'Start on an equilibrium, where the solution stays level.', check: s => s.resting, solution: s => (s.fn === 'ramp' ? { fn: 'logistic', y0: 2 } : { y0: { logistic: 2, cooling: 1, growth: 0 }[s.fn] }) },
      'euler-close': { prompt: 'Starting away from an equilibrium, bring the Euler error below 0.02.', check: s => s.showEuler && !s.resting && s.steps > 2 && abs(s.slope) > 0.1 && s.error < 0.02, solution: s => {
        const close = q => { const c = FIELDS[q.fn]; const path = eulerPath(q.fn, q.x0, q.y0, q.h); const [x, y] = path[path.length - 1];
          return path.length > 3 && !c.rest.some(r => abs(r[0] - q.y0) < 0.04) && abs(c.f(q.x0, q.y0)) > 0.1 && abs(y - c.exact(x, q.x0, q.y0)) < 0.018; };
        const patch = [{ h: 0.1 }, { h: 0.05 }, { x0: 0.4, y0: 0.3, h: 0.1 }].find(p => close(Object.assign({}, s, p))) || { fn: 'logistic', x0: 0.4, y0: 0.3, h: 0.1 };
        return Object.assign(s.showEuler ? {} : { showEuler: true }, patch);
      } },
      straight: { prompt: "For $y' = x - y$, find a start whose solution is a straight line.", check: s => s.fn === 'ramp' && abs(s.y0 - s.x0 + 1) < 0.06, solution: s => (s.fn === 'ramp' && s.x0 <= 4.4 ? { y0: round((s.x0 - 1) * 10) / 10 } : { fn: 'ramp', x0: 1.4, y0: 0.4 }) }
    },
    build(fig) {
      const keys = Object.keys(FIELDS);
      const mix = blend(fig, 'fn', keys);
      const slope = mix(k => FIELDS[k].f);
      const P = plot(fig, { box: whole, x: FIELD_X, y: FIELD_Y, pad: { l: 28, r: 14, t: 6, b: 6 } });
      P.frame({ grid: false, step: [1, 1], xLabel: 'x', yLabel: 'y' });
      P.draw((s, { m, px }) => {
        const gap = fig.narrow ? 27 : 33;
        const nx = round((m.r - m.l) / gap);
        const ny = round((m.t - m.b) / gap);
        let d = '';
        for (let i = 0; i < nx; i++) {
          for (let j = 0; j < ny; j++) {
            const x = lerp(m.x[0], m.x[1], (i + 0.5) / nx);
            const y = lerp(m.y[0], m.y[1], (j + 0.5) / ny);
            const u = [m.sx, -slope(x, y) * m.sy];
            const k = gap * 0.34 / hypot(u[0], u[1]);
            const c = px(x, y);
            d += `M${(c[0] - u[0] * k).toFixed(1)} ${(c[1] - u[1] * k).toFixed(1)}L${(c[0] + u[0] * k).toFixed(1)} ${(c[1] + u[1] * k).toFixed(1)}`;
          }
        }
        return { d, stroke: 'muted', width: 2.25, opacity: 0.62 };
      }, { layer: 'fill', quiet: true });
      range(2).forEach(i => {
        const rest = s => (s.restLines === 'hidden' ? undefined : FIELDS[s.fn].rest[i]);
        /* Plain lines look alike, so a card can ask which of them draws the solutions in. */
        const named = s => s.restLines === 'named';
        P.line(s => (rest(s) ? [0, rest(s)[0], 0] : null), { hue: s => (!named(s) ? 'muted' : rest(s) && rest(s)[1] ? 'teal' : 'rose'), width: 3, dash: s => (named(s) && rest(s) && rest(s)[1] ? null : '7 7') });
        P.label(s => (rest(s) ? [4.95, rest(s)[0]] : [NaN, NaN]), s => (rest(s) ? (rest(s)[1] ? 'stable' : 'unstable') : ''), { text: true, size: 'sm', prefer: 'nw', r: 5, hue: s => (rest(s) && rest(s)[1] ? 'teal' : 'rose'), priority: 2, optional: true, show: named });
      });
      const exact = (x, s) => FIELDS[s.fn].exact(x, s.x0, s.y0);
      P.curve(exact, { hue: 'cobalt', width: 2.5, opacity: 0.5, domain: s => [-1, s.x0] });
      P.curve(exact, { hue: 'cobalt', width: 4.5, domain: s => [s.x0, 9] });
      const path = s => eulerPath(s.fn, s.x0, s.y0, s.h);
      P.draw((s, { px }) => ({ d: `M${path(s).map(p => px(p[0], clamp(p[1], -40, 40)).join(' ')).join('L')}`, hue: 'persimmon', stroke: 'hue', width: 3, marks: path(s).map(p => px(p[0], p[1])) }), { show: s => s.showEuler });
      P.dots(s => path(s).slice(1).filter(p => p[1] > P.map(s).y[0] && p[1] < P.map(s).y[1]).map(p => ({ x: p[0], y: p[1], r: s.h < 0.2 ? 2.5 : 4.5 })), { hue: 'persimmon', stroke: 'paper', show: s => s.showEuler });
      P.segment(s => [s.endX, s.endY], s => [s.endX, s.truth], { stroke: 'ink', width: 2.5, dash: '2 5', show: s => s.showEuler && s.error > 0.03 && abs(s.endY) < 3.4 });
      P.knob('x0', s => [s.x0, s.y0], p => p[0], {
        to: (p, s) => { const q = P.inv(p, s); return { x0: clamp(q[0], 0, 4.5), y0: stick(clamp(q[1], -1.1, 3.3), FIELDS[s.fn].rest.map(r => r[0]).concat(s.fn === 'ramp' ? [clamp(q[0], 0, 4.5) - 1] : []), 0.05) }; },
        step: 7, hue: 'cobalt', name: 'Start of the solution', valueText: s => `x ${num(s.x0)}, y ${num(s.y0)}, slope ${num(s.slope)}`
      });
    }
  }));

  /* ---------- Washers and shells ---------- */
  const SOLIDS = {
    dome: { label: 'Dome', say: 'the region under 4 minus x squared', top: x => 4 - x * x, low: () => 0, outer: y => sqrt(Math.max(0, 4 - y)), inner: () => 0 },
    bowl: { label: 'Bowl', say: 'the region under x squared', top: x => x * x, low: () => 0, outer: () => 2, inner: y => sqrt(y) },
    cone: { label: 'Cone', say: 'the region under 4 minus 2x', top: x => 4 - 2 * x, low: () => 0, outer: y => 2 - y / 2, inner: () => 0 },
    ring: { label: 'Horn', say: 'the region between x squared and 2x', top: x => 2 * x, low: x => x * x, outer: y => sqrt(y), inner: y => y / 2 }
  };
  /* Simpson's rule. Every integrand here is a polynomial of degree 3 or less, so the result is exact. */
  const simpson = (f, a, b, n = 8) => { const h = (b - a) / n; let sum = f(a) + f(b); for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h); return sum * h / 3; };
  const sliceArea = (region, method, q) => {
    const c = SOLIDS[region];
    return method === 'washer' ? PI * (pow(c.outer(q), 2) - pow(c.inner(q), 2)) : TAU * q * (c.top(q) - c.low(q));
  };
  const inPi = v => `${num(v / PI)}π`;
  W.register(Object.assign(stage(400, 326), {
    id: 'calculus.washer',
    title: 'Washers or shells',
    tags: ['calculus', 'integrals', 'volume'],
    params: {
      region: { default: 'dome', options: Object.keys(SOLIDS), label: 'Region' },
      method: { default: 'washer', options: ['washer', 'shell'], label: 'Way of slicing' },
      t: { default: 0.4, min: 0, max: 1, step: 0.01, label: 'Position of the slice' },
      amounts: { default: true, label: 'Tell the volumes; false keeps them out of the readout and the description' }
    },
    derive(s) {
      const washer = s.method === 'washer';
      const full = washer ? 4 : 2;
      const q = s.t * full;
      const c = SOLIDS[s.region];
      const area = z => sliceArea(s.region, s.method, z);
      const total = simpson(area, 0, full);
      const widest = Math.max(...range(201).map(i => area(full * i / 200)));
      return { q, area: area(q), volume: simpson(area, 0, q), total, widest, big: washer ? c.outer(q) : q, small: washer ? c.inner(q) : 0, height: washer ? 0 : c.top(q) - c.low(q) };
    },
    controls: [
      { type: 'segmented', key: 'method', label: 'Slices', hideLabel: true, options: [{ value: 'washer', label: 'Washers' }, { value: 'shell', label: 'Shells' }] },
      { type: 'play', key: 't', label: 'Sweep', duration: 5000 },
      { type: 'segmented', key: 'region', label: 'Region', hideLabel: true, options: Object.keys(SOLIDS).map(k => ({ value: k, label: SOLIDS[k].label })) }
    ],
    readout: [
      { label: 'Area of the slice', value: s => inPi(s.area), hue: 'persimmon' },
      { label: 'Volume so far', value: s => inPi(s.volume), hue: 'teal', show: s => s.amounts },
      { label: 'Whole solid', value: s => inPi(s.total), show: s => s.amounts }
    ],
    describe: s => `${SOLIDS[s.region].say.replace(/^./, m => m.toUpperCase())} turns around the vertical axis. ${s.method === 'washer'
      ? `A horizontal slice at height ${num(s.q)} has outer radius ${num(s.big)} and inner radius ${num(s.small)}.` : `A shell at radius ${num(s.q)} has height ${num(s.height)}; unrolled it is ${num(TAU * s.q)} long.`} Its area is ${num(s.area)}.${s.amounts ? ` The slices so far hold ${num(s.volume)} of ${num(s.total)}.` : ''}`,
    goals: {
      full: { prompt: 'Sweep the slice through the whole solid.', check: s => s.t > 0.99, solution: { t: 1 } },
      half: { prompt: 'Stop when the slices hold half of the volume.', check: s => abs(s.volume / s.total - 0.5) < 0.012, solution: s => { const full = s.method === 'washer' ? 4 : 2; return { t: round(100 * bisect(t => simpson(q => sliceArea(s.region, s.method, q), 0, t * full) - s.total / 2, 0.01, 1)) / 100 }; } },
      'largest-shell': { prompt: 'Switch to shells and find the one with the largest area.', check: s => s.method === 'shell' && s.area > 0.998 * s.widest, solution: s => { const area = t => sliceArea(s.region, 'shell', 2 * t); const t = range(101).map(i => i / 100).reduce((a, b) => (area(b) > area(a) ? b : a)); return Object.assign({ t }, s.method === 'shell' ? {} : { method: 'shell' }); } }
    },
    build(fig) {
      const main = (w, h, narrow) => (narrow ? [0, 58, w * 0.6, h] : [0, 0, w * 0.58, h]);
      const side = (w, h, narrow) => (narrow ? [w * 0.6, 58, w, h] : [w * 0.6, 58, w, h]);
      const barLeft = () => (fig.narrow ? 6 : fig.width * 0.6 + 6);
      const TILT = 0.24;
      const keys = Object.keys(SOLIDS);
      const mix = blend(fig, 'region', keys);
      const [top, low, outer, inner] = ['top', 'low', 'outer', 'inner'].map(k => mix(r => SOLIDS[r][k]));
      const P = plot(fig, { box: main, x: [-2.35, 2.35], y: [-0.62, 4.55], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const washer = s => s.method === 'washer';
      const shell = s => s.method === 'shell';
      const xs = range(41).map(i => i / 20);
      const outline = (k, from, to) => { const list = xs.filter(x => x >= from && x <= to).concat(to); const first = [from].concat(list); return first.map(x => [k * x, top(x)]).concat(first.slice().reverse().map(x => [k * x, low(x)])); };
      const ring = (cx, cy, r, m, ctxPx, from = 0, to = TAU) => range(49).map(i => { const a = lerp(from, to, i / 48); return ctxPx(cx + r * cos(a), cy + r * TILT * sin(a)); });
      const path = (pts, close) => `M${pts.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}${close ? 'Z' : ''}`;
      [1, -1].forEach(k => P.polygon(() => outline(k, 0, 2), { hue: 'cobalt', fill: k > 0 ? 0.2 : 0.1, stroke: false, layer: 'back' }));
      /* The swept part */
      P.draw((s, { px }) => [1, -1].map(k => {
        if (shell(s)) return s.q > 0.01 ? { d: path(outline(k, 0, s.q).map(p => px(p[0], p[1])), true), hue: 'teal', fill: k > 0 ? 0.55 : 0.3, stroke: false } : null;
        const ys = range(31).map(i => s.q * i / 30);
        return s.q > 0.01 ? { d: path(ys.map(y => px(k * outer(y), y)).concat(ys.slice().reverse().map(y => px(k * inner(y), y))), true), hue: 'teal', fill: k > 0 ? 0.55 : 0.3, stroke: false } : null;
      }), { layer: 'back', quiet: true });
      /* Edges of the solid */
      P.draw((s, { px }) => {
        const rims = range(41).map(i => i / 20).map(x => [x, top(x), low(x)]);
        const widest = rims[rims.length - 1];
        const crest = Math.max(...rims.map(r => r[1]));
        const at = rims.find(r => r[1] > crest - 1e-6);
        const out = [
          { d: [1, -1].map(k => path(rims.map(r => px(k * r[0], r[1])))).join(''), hue: 'cobalt', stroke: 'hue', width: 3 },
          { d: [1, -1].map(k => path(rims.map(r => px(k * r[0], r[2])))).join(''), hue: 'cobalt', stroke: 'hue', width: 3 },
          { d: path(ring(0, widest[2], widest[0], 0, px, 0, PI)), hue: 'cobalt', stroke: 'hue', width: 1.75, dash: '3 5', opacity: 0.7 },
          { d: path(ring(0, widest[2], widest[0], 0, px, PI, TAU)), hue: 'cobalt', stroke: 'hue', width: 1.75 }
        ];
        if (at[0] > 0.05) out.push({ d: path(ring(0, crest, at[0], 0, px)), hue: 'cobalt', stroke: 'hue', width: 1.75 });
        if (widest[1] - widest[2] > 0.1) out.push({ d: [1, -1].map(k => path([px(k * 2, widest[1]), px(k * 2, widest[2])])).join(''), hue: 'cobalt', stroke: 'hue', width: 3 });
        return out;
      });
      P.segment([0, -0.55], [0, 4.5], { stroke: 'muted', width: 1.75, dash: '8 5 2 5' });
      /* The slice in perspective */
      P.draw((s, { px }) => {
        if (washer(s)) {
          const [R, r] = [outer(s.q), inner(s.q)];
          const y = s.q;
          const t = 0.13;
          const front = path(ring(0, y, R, 0, px, PI, TAU).concat(ring(0, y - t, R, 0, px, TAU, PI)), true);
          return [
            { d: front, hue: 'persimmon', fill: 'edge', stroke: 'ink', width: 1.75 },
            { d: path(ring(0, y, R, 0, px), true) + (r > 0.02 ? path(ring(0, y, r, 0, px).reverse(), true) : ''), hue: 'persimmon', fill: 'solid', stroke: 'ink', width: 2, 'fill-rule': 'evenodd' }
          ];
        }
        const [a, b] = [low(s.q), top(s.q)];
        if (s.q < 0.02) return null;
        return [
          { d: path(ring(0, a, s.q, 0, px, 0, PI).concat(ring(0, b, s.q, 0, px, PI, 0)), true), hue: 'persimmon', fill: 0.35, stroke: 'ink', width: 1.75 },
          { d: path(ring(0, a, s.q, 0, px, PI, TAU).concat(ring(0, b, s.q, 0, px, TAU, PI)), true), hue: 'persimmon', fill: 0.72, stroke: 'ink', width: 2 }
        ];
      }, { key: true, quiet: true });
      P.knob('t', s => (washer(s) ? [Math.max(outer(s.q), 0.001), s.q] : [s.q, top(s.q)]), (p, s) => (washer(s) ? p[1] / 4 : p[0] / 2), { step: 0.02, hue: 'persimmon', name: 'Position of the slice', valueText: s => `${washer(s) ? 'height' : 'radius'} ${num(s.q)}, volume so far ${num(s.volume)}` });

      /* The slice laid flat, at true size */
      const flat = () => { const [l, b, r, t] = side(fig.width, fig.height, fig.narrow); return { l, r, t, b, w: r - l, h: t - b }; };
      const unit = () => { const q = flat(); return Math.min((q.w - (fig.narrow ? 12 : 46)) / (4 * PI), (q.h - 50) / 4); };
      const disc = () => { const q = flat(); return Math.min(q.w - 20, q.h - 34) / 4.1; };
      const center = () => { const q = flat(); return [(q.l + q.r) / 2, q.b + (q.h - 20) / 2]; };
      fig.custom(ctx => {
        const s = ctx.state;
        const c = ctx.px(center());
        if (washer(s)) {
          const [R, r] = [outer(s.q) * disc(), inner(s.q) * disc()];
          const circle = q => `M${c[0] - q} ${c[1]}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0Z`;
          return [
            ctx.el('path', { d: circle(2 * disc()), stroke: 'grid', width: 1.75, dash: '4 6' }),
            ctx.el('path', { d: circle(Math.max(R, 0.5)) + (r > 0.5 ? circle(r) : ''), hue: 'persimmon', fill: 'solid', stroke: 'ink', width: 2.25, 'fill-rule': 'evenodd' })
          ];
        }
        const [w, h] = [TAU * s.q * unit(), (top(s.q) - low(s.q)) * unit()];
        return [ctx.el('rect', { x: c[0] - w / 2, y: c[1] - h / 2, width: Math.max(w, 0.5), height: Math.max(h, 0.5), hue: 'persimmon', fill: 'solid', stroke: 'ink' })];
      });
      const cap = () => { const q = flat(); return [q.l + 6, q.t - 6]; };
      fig.label(cap, s => (washer(s) ? (fig.narrow ? 'from above' : 'slice, seen from above') : fig.narrow ? 'unrolled' : 'shell, cut and unrolled'), { text: true, size: 'sm', prefer: 'se', r: 0, pin: true, hue: 'persimmon' });
      fig.segment(center, s => [center()[0] + outer(s.q) * disc(), center()[1]], { hue: 'paper', width: 2.5, show: s => washer(s) && s.small === 0 && s.big > 0.3 });
      fig.label(s => [center()[0] + outer(s.q) * disc() / 2, center()[1]], s => num(s.big), { hue: 'paper', prefer: 'n', r: 4, pin: true, halo: false, show: s => washer(s) && s.small === 0 && s.big * disc() > 40 });
      fig.label(s => [center()[0], center()[1] - (top(s.q) - low(s.q)) * unit() / 2], s => `2\\pi \\cdot ${num(s.q)}`, { prefer: 's', r: 5, pin: true, show: shell });
      fig.label(s => [center()[0] - TAU * s.q * unit() / 2, center()[1] + (fig.narrow ? (top(s.q) - low(s.q)) * unit() / 2 : 0)], s => num(s.height), { prefer: fig.narrow ? 'ne' : 'w', r: 6, show: s => shell(s) && s.height > 0.15 && s.q > 0.05, optional: true });

      /* One bar for the volume. Both ways of slicing fill it completely. */
      fig.custom(ctx => {
        const [x, y] = ctx.px([barLeft(), 32]);
        const w = fig.width - barLeft() - 6;
        return [
          ctx.el('rect', { x, y, width: w, height: 22, rx: 7, fill: 'none', stroke: 'muted' }),
          ctx.el('rect', { x: x + 1, y: y + 1, width: Math.max(0, (w - 2) * ctx.state.volume / ctx.state.total), height: 20, rx: 6, hue: 'teal', fill: 'solid', stroke: 'none' })
        ];
      });
      fig.label(() => [barLeft(), 35], s => `volume so far: ${round(100 * s.volume / s.total)}%`, { text: true, size: 'sm', prefer: 'ne', r: 0, pin: true, hue: 'teal' });
    }
  }));

  /* ---------- Improper integrals ---------- */
  const SUPER = v => String(v).split('').map(c => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])).join('');
  /* Area under x^-p over k factors of ten, from 1 outward, or from 1 down toward zero. */
  const decadeArea = (p, end, k) => (end === 'infinity' ? powerArea(p, 1, pow(10, k)) : powerArea(p, pow(10, -k), 1));
  W.register(Object.assign(stage(450, 402), {
    id: 'calculus.improper-tail',
    title: 'Area without an end',
    tags: ['calculus', 'integrals', 'improper integrals', 'convergence'],
    params: {
      p: { default: 1.25, min: 0.4, max: 3, step: 0.05, label: 'Exponent p' },
      k: { default: 1.6, min: 0, max: 6, step: 0.05, label: 'Upper limit as a power of ten' },
      end: { default: 'infinity', options: ['infinity', 'zero'], label: 'Toward infinity or toward the spike at 0' }
    },
    derive(s) {
      const total = s.end === 'infinity' ? (s.p > 1 ? 1 / (s.p - 1) : Infinity) : s.p < 1 ? 1 / (1 - s.p) : Infinity;
      const area = decadeArea(s.p, s.end, s.k);
      const j = Math.max(1, ceil(s.k - 1e-9));
      return { total, area, left: total - area, bound: pow(10, s.end === 'infinity' ? s.k : -s.k), decade: decadeArea(s.p, s.end, j) - decadeArea(s.p, s.end, j - 1), growth: pow(10, (s.end === 'infinity' ? 1 : -1) * (1 - s.p)) };
    },
    controls: [
      { type: 'slider', key: 'p', label: 'Exponent $p$', hue: 'cobalt' },
      { type: 'segmented', key: 'end', label: 'Region', hideLabel: true, options: [{ value: 'infinity', label: 'From 1 to infinity' }, { value: 'zero', label: 'From 0 to 1' }] }
    ],
    readout: [
      { label: 'Area so far', value: s => num(s.area, 3), hue: 'teal' },
      { label: 'Each factor of ten adds', value: s => `${num(s.growth)} × the last`, hue: 'persimmon' },
      { label: 'Whole area', value: s => num(s.total, 2) }
    ],
    describe: s => `Area under 1 over x to the ${num(s.p)} between ${s.end === 'infinity' ? '1 and' : '1 and, below it,'} ${root.MathFig.format(Number(s.bound.toPrecision(3)))}: ${num(s.area, 3)}. Each further factor of ten adds ${num(s.growth)} times as much area as the one before. The whole area is ${Number.isFinite(s.total) ? num(s.total) : 'infinite'}.`,
    goals: {
      two: { prompt: 'Choose $p$ so that the whole area from 1 to infinity is 2.', check: s => s.end === 'infinity' && abs(s.total - 2) < 0.02, solution: s => Object.assign({ p: 1.5 }, s.end === 'infinity' ? {} : { end: 'infinity' }) },
      even: { prompt: 'Find the $p$ for which every factor of ten adds the same area.', check: s => abs(s.p - 1) < 1e-6, solution: { p: 1 } },
      'tiny-tail': { prompt: 'Make the whole area finite and collect all but 0.01 of it.', check: s => s.left < 0.01, solution: s => (s.end === 'zero' ? { p: 0.5, k: 6 } : { p: 2.5, k: 2 }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.52);
      const out = s => s.end === 'infinity';
      const xr = followRange(fig, s => (out(s) ? [0, 12] : [0, 1.5]));
      const yr = followRange(fig, s => (out(s) ? [0, 1.25] : [0, 12]));
      const pad = { l: 46, r: 16, t: 12, b: 28 };
      const A = plot(fig, { box: topBox, x: xr, y: yr, pad });
      const f = (x, s) => (x > 0 ? pow(x, -s.p) : NaN);
      A.frame({ xLabel: 'x' });
      A.area(f, 0, s => (out(s) ? [1, s.bound] : [s.bound, 1]), { hue: 'teal', fill: 0.36 });
      A.curve(f, { hue: 'cobalt', width: 3.5, domain: [1e-4, 99] });
      A.label(s => (out(s) ? [4.2, f(4.2, s)] : [0.62, f(0.62, s)]), s => powerTex(s.p), { hue: 'cobalt', prefer: 'ne', r: 12 });
      A.segment(s => [1, 0], s => [1, 1], { stroke: 'ink', width: 2 });
      A.segment(s => [s.bound, 0], s => [s.bound, Math.min(f(s.bound, s), yr()[1] * 1.04)], { hue: 'teal', width: 3, show: s => s.bound <= 12.4 });
      /* Near the start the label stands to the right of the edge, clear of the steep curve. */
      const early = s => out(s) && s.bound < 5;
      A.label(s => (out(s) ? [early(s) ? Math.max(s.bound, 1.3) : Math.min(s.bound, 12), yr()[1] * 0.98] : [1.5, yr()[1] * 0.98]), s => boundTex(s), { hue: 'teal', prefer: s => (early(s) ? 'e' : 'w'), r: 2, priority: 3, pin: true });

      /* The room above the whole area holds its label, so the label never meets the bars.
         An area that grows without end is drawn up to one more factor of ten, so its bars stay visible. */
      const height = fig.follow(s => (Number.isFinite(s.total) ? s.total * (fig.narrow ? 1.36 : 1.26) : decadeArea(s.p, s.end, Math.min(6, Math.max(s.k, 1) + 1)) * 1.12), 'glide');
      const B = plot(fig, { box: lowBox, x: [0, 6.05], y: () => [0, height()], pad });
      B.frame({ grid: false, step: 1, origin: '1', tick: (v, k, s) => (k ? short(v) : v === 1 && out(s) ? '10' : `10${SUPER(out(s) ? v : -v)}`) });
      const total = (s, k) => decadeArea(s.p, s.end, clamp(k, 0, s.k));
      B.draw((s, { X, Y }) => [].concat(...range(6).map(j => {
        if (j >= s.k) return [];
        const [a, b] = [total(s, j), total(s, j + 1)];
        const [l, r] = [X(j) + 1.5, X(Math.min(j + 1, s.k)) - 1.5];
        if (r <= l) return [];
        return [
          { d: `M${l} ${Y(0)}V${Y(a)}H${r}V${Y(0)}Z`, hue: 'teal', fill: 0.18, stroke: false },
          { d: `M${l} ${Y(a)}V${Y(b)}H${r}V${Y(a)}Z`, hue: 'teal', fill: 'solid', stroke: false, marks: [[l, Y(b)], [r, Y(b)]] }
        ];
      })), { layer: 'fill' });
      B.segment(s => [0, s.total], s => [6.05, s.total], { hue: 'persimmon', width: 2.5, dash: '7 6', show: s => Number.isFinite(s.total) });
      B.label(s => [s.k < 3 ? 6 : 0.05, s.total], s => `\\text{whole area } ${short(s.total)}`, { hue: 'persimmon', prefer: s => (s.k < 3 ? 'nw' : 'ne'), r: 7, pin: true, show: s => Number.isFinite(s.total) });
      B.curve((k, s) => decadeArea(s.p, s.end, k), { hue: 'cobalt', width: 2.5, domain: s => [0, 6] });
      B.knob('k', s => [s.k, Math.min(s.area, height())], p => stick(p[0], [1, 2, 3, 4, 5, 6], 0.06), { axis: 'x', step: 0.05, hue: 'teal', name: 'Limit of the area', valueText: s => `limit ${root.MathFig.format(Number(s.bound.toPrecision(3)))}, area ${num(s.area, 3)}` });
    }
  }));
  const powerTex = p => (abs(p - 1) < 1e-9 ? '\\dfrac{1}{x}' : `\\dfrac{1}{x^{${short(p)}}}`);
  function boundTex(s) {
    const name = s.end === 'infinity' ? 'b' : 'a';
    const e = abs(s.k - round(s.k)) < 1e-6 ? round(s.k) : null;
    if (e !== null && e > 3) return `${name} = 10^{${s.end === 'infinity' ? e : -e}}`;
    if (s.end === 'infinity') return `${name} = ${s.bound < 100 ? num(s.bound, 1) : s.bound < 1e4 ? round(s.bound) : `10^{${num(s.k, 1)}}`}`;
    return `${name} = ${s.bound > 0.001 ? Number(s.bound.toPrecision(2)) : `10^{-${num(s.k, 1)}}`}`;
  }

  /* ====================================================================================================
     Integration techniques and approximation
     ==================================================================================================== */

  /* ---------- Substitution as a stretched axis ---------- */
  const SUBS = {
    square: { label: '$u = x^2$', say: 'u equals x squared', from: '\\int_0^2 \\frac{2x}{1+x^2}\\,dx', to: '\\int_0^4 \\frac{1}{1+u}\\,du', end: 2, g: x => x * x, dg: x => 2 * x, f: u => 1 / (1 + u), F: u => log(1 + u), y: 1.25 },
    linear: { label: '$u = 2x$', say: 'u equals 2x', from: '\\int_0^2 2e^{-2x}\\,dx', to: '\\int_0^4 e^{-u}\\,du', end: 2, g: x => 2 * x, dg: () => 2, f: u => exp(-u), F: u => -exp(-u), y: 2.2 },
    sine: { label: '$u = \\sin x$', say: 'u equals sine of x', from: '\\int_0^{\\pi/2} \\sin^2 x \\cos x\\,dx', to: '\\int_0^1 u^2\\,du', end: PI / 2, g: sin, dg: cos, f: u => u * u, F: u => u * u * u / 3, y: 1.12 }
  };
  const SUB_FINE = 240;
  /* Positions of the points x on the axis when it is stretched by the factor g'(x)^t. At t = 1 the axis reads u. */
  function stretched(c, t) {
    const dx = c.end / SUB_FINE;
    const out = [0];
    for (let i = 0; i < SUB_FINE; i++) out.push(out[i] + pow(Math.max(0, c.dg((i + 0.5) * dx)), t) * dx);
    const exact = t >= 1 ? c.g(c.end) - c.g(0) : 0;
    return exact ? out.map(v => v * exact / out[SUB_FINE]) : out;
  }
  function subStrips(s) {
    const c = SUBS[s.fn];
    const flat = stretched(c, 0);
    const now = stretched(c, s.t);
    const every = SUB_FINE / s.n;
    return range(s.n).map(i => {
      const [p, q] = [i * every, (i + 1) * every];
      const area = c.F(c.g(q * c.end / SUB_FINE)) - c.F(c.g(p * c.end / SUB_FINE));
      const width = now[q] - now[p];
      const height = area / (s.rescale ? width : flat[q] - flat[p]);
      return { from: now[p], to: now[q], width, height, area: width * height };
    });
  }
  W.register(Object.assign(stage(380, 340), {
    id: 'calculus.substitution',
    title: 'Stretch the axis, keep the area',
    tags: ['calculus', 'integrals', 'substitution'],
    params: {
      fn: { default: 'square', options: Object.keys(SUBS), label: 'Substitution' },
      t: { default: 0, min: 0, max: 1, step: 0.01, label: 'From the x axis (0) to the u axis (1)' },
      rescale: { default: true, label: 'Rescale the heights when the widths change' },
      n: { default: 8, options: [4, 6, 8, 10, 12], label: 'Number of strips' },
      pick: { default: 3, min: 1, max: 12, step: 1, discrete: true, label: 'Highlighted strip' }
    },
    derive(s) {
      const strips = subStrips(s);
      const c = SUBS[s.fn];
      return { strips, chosen: strips[Math.min(s.pick, s.n) - 1], total: strips.reduce((sum, q) => sum + q.area, 0), exact: c.F(c.g(c.end)) - c.F(c.g(0)) };
    },
    controls: [
      { type: 'segmented', key: 'fn', label: 'Substitution', hideLabel: true, options: Object.keys(SUBS).map(k => ({ value: k, label: SUBS[k].label })) },
      { type: 'button', id: 'change', label: 'Change the variable', set: s => ({ t: s.t > 0.5 ? 0 : 1 }), animate: { stiffness: 26, damping: 10.4 } },
      { type: 'toggle', key: 'rescale', label: 'Rescale heights' }
    ],
    readout: [
      { label: 'Marked strip', value: s => `${num(s.chosen.width)} × ${num(s.chosen.height)} = ${num(s.chosen.area, 3)}`, hue: 'persimmon' },
      { label: 'Total area', value: s => num(s.total, 3), hue: 'teal' },
      { label: 'Integral', value: s => num(s.exact, 3) }
    ],
    describe: s => `${s.n} strips for the substitution ${SUBS[s.fn].say}. ${s.t < 0.02 ? 'They stand on the x axis.' : s.t > 0.98 ? 'They stand on the u axis.' : 'The axis is being stretched.'} The marked strip is ${num(s.chosen.width)} wide and ${num(s.chosen.height)} high, with area ${num(s.chosen.area, 3)}. All strips total ${num(s.total, 3)}; the integral is ${num(s.exact, 3)}.${s.rescale ? '' : ' The heights are not rescaled.'}`,
    goals: {
      changed: { prompt: 'Change the variable completely and keep the total area.', check: s => s.t > 0.98 && s.rescale, solution: s => Object.assign({ t: 1 }, s.rescale ? {} : { rescale: true }) },
      broken: { prompt: 'Stretch the axis without rescaling the heights. What happens to the total?', check: s => s.t > 0.98 && !s.rescale && abs(s.total - s.exact) > 0.05, solution: { t: 1, rescale: false } },
      shorter: { prompt: 'Find a substitution that makes the axis shorter, and carry it out.', check: s => s.fn === 'sine' && s.t > 0.98 && s.rescale, solution: s => Object.assign({ t: 1 }, s.fn === 'sine' ? {} : { fn: 'sine' }, s.rescale ? {} : { rescale: true }) }
    },
    build(fig) {
      const P = plot(fig, { box: whole, x: [0, 4.25], y: followRange(fig, s => [0, SUBS[s.fn].y]), pad: { l: 40, r: 16, t: 12, b: 32 } });
      const atX = s => s.t < 0.02;
      const atU = s => s.t > 0.98;
      P.frame({ step: [1], tick: (v, k, s) => (k === 0 && !atX(s) && !atU(s) ? '' : short(v)) });
      P.draw((s, { X, Y }) => s.strips.map((q, i) => ({
        d: `M${X(q.from) + 0.7} ${Y(0)}V${Y(q.height)}H${X(q.to) - 0.7}V${Y(0)}Z`, hue: i === Math.min(s.pick, s.n) - 1 ? 'persimmon' : 'teal', fill: i === Math.min(s.pick, s.n) - 1 ? 0.75 : 0.28, stroke: 'hue', width: 2, marks: [[X(q.from), Y(q.height)], [X(q.to), Y(q.height)]]
      })), { layer: 'fill' });
      P.draw((s, { px }) => {
        const c = SUBS[s.fn];
        const now = stretched(c, s.t);
        const pts = now.map((p, i) => { const x = i * c.end / SUB_FINE; const d = Math.max(0, c.dg(x)); return px(p, c.f(c.g(x)) * (s.rescale ? pow(d, 1 - s.t) : d)); }).filter(p => Number.isFinite(p[1]));
        return { d: `M${pts.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}`, hue: 'cobalt', stroke: 'hue', width: 3.5, marks: pts.filter((_, i) => i % 4 === 0) };
      }, { key: true });
      const spot = s => { const m = P.map(s); return [m.x[1], m.y[1]]; };
      P.label(spot, s => SUBS[s.fn].from, { hue: 'cobalt', prefer: 'sw', r: 16, pin: true, show: s => s.t < 0.5 });
      P.label(spot, s => SUBS[s.fn].to, { hue: 'cobalt', prefer: 'sw', r: 16, pin: true, show: s => s.t >= 0.5 });
      const tip = s => stretched(SUBS[s.fn], s.t)[SUB_FINE];
      P.knob('t', s => [tip(s), 0], (p, s) => {
        let best = [Infinity, s.t];
        for (let i = 0; i <= 50; i++) { const d = abs(stretched(SUBS[s.fn], i / 50)[SUB_FINE] - p[0]); if (d < best[0]) best = [d, i / 50]; }
        return best[1];
      }, { axis: 'x', step: 0.1, hue: 'cobalt', name: 'End of the axis', label: { tex: s => (atX(s) ? 'x' : atU(s) ? 'u' : '\\cdot'), prefer: 'ne', r: 14 }, release: s => ({ t: s.t > 0.85 ? 1 : s.t < 0.15 ? 0 : s.t }), valueText: s => `${round(100 * s.t)} percent of the way from x to u` });
    }
  }));

  /* A bar cut into parts, for a total that splits. `parts(s)` returns [value, hue] pairs. */
  function shareBar(fig, text, count, parts, y = 12) {
    const long = () => fig.width - 28;
    const cuts = s => { const list = parts(s); const total = list.reduce((sum, q) => sum + q[0], 0) || 1; let at = 0; return list.map(q => { const from = at; at += q[0] / total; return [from, at, q[1]]; }); };
    range(count).forEach(i => fig.polygon(s => { const [a, b] = cuts(s)[i]; return [[a, y], [b, y], [b, y + 26], [a, y + 26]].map(q => [14 + q[0] * long(), q[1]]); },
      { hue: s => cuts(s)[i][2], fill: 'solid', stroke: 'ink', width: 2, show: s => cuts(s)[i][1] - cuts(s)[i][0] > 1e-3 }));
    fig.label(() => [14, y + 33], text, { text: true, size: 'sm', prefer: 'ne', r: 0, pin: true });
  }

  /* ---------- Integration by parts in the (v, u) plane ---------- */
  const PARTS = {
    log: { label: '$\\int \\ln x\\,dx$', say: 'natural log of x', u: log, v: x => x, udv: x => x * log(x) - x + 1, vdu: x => x - 1, x: [1, 5.2], v1: 5.7, u1: 1.85, uTex: 'u = \\ln x', vTex: 'v = x', start: 3 },
    exp: { label: '$\\int x e^x\\,dx$', say: 'x times e to the x', u: x => x, v: exp, udv: x => x * exp(x) - exp(x) + 1, vdu: x => exp(x) - 1, x: [0, 1.65], v1: 5.7, u1: 1.85, uTex: 'u = x', vTex: 'v = e^x' },
    trig: { label: '$\\int x \\cos x\\,dx$', say: 'x times cosine of x', u: x => x, v: sin, udv: x => x * sin(x) + cos(x) - 1, vdu: x => 1 - cos(x), x: [0, PI / 2], v1: 1.14, u1: 1.85, uTex: 'u = x', vTex: 'v = \\sin x' }
  };
  W.register(Object.assign(stage(430, 396), {
    id: 'calculus.parts-rectangle',
    title: 'One rectangle, two integrals',
    tags: ['calculus', 'integrals', 'integration by parts'],
    params: {
      fn: { default: 'log', options: Object.keys(PARTS), label: 'Integral' },
      share: { default: 0.45, min: 0.02, max: 1, step: 0.01, label: 'Upper limit, as a fraction of its range' },
      amounts: { default: true, label: 'Tell the two areas; false keeps them out of the readout and the description' }
    },
    derive(s) {
      const c = PARTS[s.fn];
      const x = lerp(c.x[0], c.x[1], s.share);
      return { x, u: c.u(x), v: c.v(x), udv: c.udv(x), vdu: c.vdu(x), box: c.u(x) * c.v(x) };
    },
    controls: [{ type: 'segmented', key: 'fn', label: 'Integral', hideLabel: true, options: Object.keys(PARTS).map(k => ({ value: k, label: PARTS[k].label })) }],
    readout: [
      { label: '$x$', value: s => num(s.x) },
      { label: 'Rectangle $uv$', value: s => num(s.box, 3) },
      { label: '$\\int u\\,dv$', value: s => num(s.udv, 3), hue: 'cobalt', show: s => s.amounts },
      { label: '$\\int v\\,du$', value: s => num(s.vdu, 3), hue: 'persimmon', show: s => s.amounts }
    ],
    describe: s => `A curve splits a rectangle of width v = ${num(s.v)} and height u = ${num(s.u)}. The part below the curve is the integral of ${PARTS[s.fn].say} up to x = ${num(s.x)}${s.amounts ? `: ${num(s.udv, 3)}. The part to the left of the curve is ${num(s.vdu, 3)}. Together they fill the rectangle, ${num(s.box, 3)}.` : '. The part to the left of the curve fills the rest of the rectangle.'}`,
    goals: {
      one: { prompt: 'For $\\int \\ln x\\,dx$, choose the upper limit so that the integral equals 1.', check: s => s.fn === 'log' && abs(s.udv - 1) < 0.03, solution: s => Object.assign({ share: 0.41 }, s.fn === 'log' ? {} : { fn: 'log' }) },
      halves: { prompt: 'Find an upper limit where the two parts are equal.', check: s => s.box > 0.1 && abs(s.udv - s.vdu) < 0.02 * s.box, solution: s => { const c = PARTS[s.fn]; const [share] = rootsOf(q => { const x = lerp(c.x[0], c.x[1], q); return c.udv(x) - c.vdu(x); }, 0.3, 1); return share ? { share: round(share * 100) / 100 } : { fn: 'log', share: 0.93 }; } },
      quarter: { prompt: 'For $\\int x\\cos x\\,dx$, carry the upper limit to $\\pi/2$.', check: s => s.fn === 'trig' && s.x > PI / 2 - 0.02, solution: s => Object.assign({ share: 1 }, s.fn === 'trig' ? {} : { fn: 'trig' }) }
    },
    build(fig) {
      const c = s => PARTS[s.fn];
      const P = plot(fig, { box: (w, h) => [0, 76, w, h], x: followRange(fig, s => [0, c(s).v1]), y: followRange(fig, s => [0, c(s).u1]), pad: { l: 44, r: 18, t: 14, b: 32 } });
      P.frame({ xLabel: 'v', yLabel: 'u' });
      const along = (s, n = 60) => range(n + 1).map(i => { const x = lerp(c(s).x[0], s.x, i / n); return [c(s).v(x), c(s).u(x)]; });
      P.polygon(s => along(s).concat([[s.v, 0], [c(s).v(c(s).x[0]), 0]]), { hue: 'cobalt', fill: 0.34, stroke: false, layer: 'fill', key: true });
      P.polygon(s => along(s).concat([[0, s.u], [0, 0]]), { hue: 'persimmon', fill: 0.34, stroke: false, layer: 'fill', key: true });
      P.draw((s, { px }) => ({ d: `M${range(121).map(i => { const x = lerp(c(s).x[0], c(s).x[1] * 1.12, i / 120); return px(c(s).v(x), c(s).u(x)).map(v => v.toFixed(2)).join(' '); }).join('L')}`, stroke: 'ink', width: 3.5, marks: along(s, 24).map(p => px(...p)) }));
      P.polygon(s => [[0, 0], [s.v, 0], [s.v, s.u], [0, s.u]], { fill: 0, stroke: 'ink', width: 2.25 });
      const wide = (s, w, h) => { const m = P.map(s); return w * m.sx > 74 && h * m.sy > 46; };
      P.label(s => { const q = along(s, 40).map(p => [p[0], p[1]]); const k = q[30]; return [lerp(k[0], s.v, 0.35), k[1] * 0.42]; }, '\\int u\\,dv', { hue: 'cobalt', prefer: 'c', pin: true, show: s => wide(s, s.v - c(s).v(c(s).x[0]), s.u * 0.8) });
      P.label(s => { const k = along(s, 40)[24]; return [k[0] * 0.36, lerp(k[1], s.u, 0.35)]; }, '\\int v\\,du', { hue: 'persimmon', prefer: 'c', pin: true, show: s => wide(s, s.v * 0.8, s.u * 0.8) });
      shareBar(fig, 'The rectangle $uv$ splits into two integrals', 2, s => [[s.udv, 'cobalt'], [s.vdu, 'persimmon']]);
      P.knob('share', s => [s.v, s.u], (p, s) => {
        let best = [Infinity, s.share];
        const m = P.map(s);
        for (let i = 2; i <= 200; i++) { const x = lerp(c(s).x[0], c(s).x[1], i / 200); const d = hypot((c(s).v(x) - p[0]) * m.sx, (c(s).u(x) - p[1]) * m.sy); if (d < best[0]) best = [d, i / 200]; }
        return best[1];
      }, { step: 0.01, hue: 'teal', name: 'Upper limit', valueText: s => `x ${num(s.x)}, integral ${num(s.udv, 3)}` });
    }
  }));

  /* ---------- Squeeze: sin x over x ---------- */
  W.register(Object.assign(stage(390, 402), {
    id: 'calculus.squeeze',
    title: 'Three areas squeeze a limit',
    tags: ['calculus', 'limits', 'squeeze theorem', 'trigonometry'],
    params: { theta: { default: 0.85, min: 0.02, max: 1, step: 0.01, label: 'Angle in radians' } },
    derive: s => ({ ratio: sin(s.theta) / s.theta, lower: cos(s.theta), gap: 1 - cos(s.theta), inner: sin(s.theta) / 2, sector: s.theta / 2, outer: tan(s.theta) / 2 }),
    controls: [{ type: 'slider', key: 'theta', label: 'Angle $\\theta$', hue: 'persimmon' }],
    readout: [
      { label: '$\\cos\\theta$', value: s => num(s.lower, 4), hue: 'iris' },
      { label: '$\\sin\\theta / \\theta$', value: s => num(s.ratio, 4), hue: 'persimmon' },
      { label: 'Upper bound', value: () => '1', hue: 'teal' }
    ],
    describe: s => `A unit circle with an angle of ${num(s.theta)} radians. The triangle inside has area ${num(s.inner, 3)}, the sector ${num(s.sector, 3)}, and the outer triangle ${num(s.outer, 3)}. So sine theta over theta, ${num(s.ratio, 4)}, lies between cosine theta, ${num(s.lower, 4)}, and 1.`,
    goals: {
      pinch: { prompt: 'Bring the two bounds within 0.01 of each other.', check: s => s.gap < 0.01, solution: { theta: 0.1 } },
      ninety: { prompt: 'Find the angle where $\\sin\\theta / \\theta$ is 0.9.', check: s => abs(s.ratio - 0.9) < 0.004, solution: { theta: 0.79 } }
    },
    build(fig) {
      const [main, side] = sideBySide(0.5, 0.56);
      const C = plot(fig, { box: main, x: [0, 1.32], y: [0, 1.62], equal: true, pad: { l: 14, r: 34, t: 8, b: 32 } });
      const O = [0, 0];
      const A = [1, 0];
      const at = s => [cos(s.theta), sin(s.theta)];
      const T = s => [1, tan(s.theta)];
      const arc = s => range(41).map(i => { const t = s.theta * i / 40; return [cos(t), sin(t)]; });
      C.polyline(() => range(61).map(i => [cos(PI / 2 * i / 60), sin(PI / 2 * i / 60)]), { stroke: 'muted', width: 2 });
      C.segment(O, [1.3, 0], { stroke: 'muted', width: 2 });
      C.segment(O, [0, 1.12], { stroke: 'muted', width: 2 });
      C.polygon(s => [O, A, T(s)], { hue: 'iris', fill: 0.3, stroke: 'hue', width: 2.5 });
      C.polygon(s => [O].concat(arc(s)), { hue: 'persimmon', fill: 0.55, stroke: 'hue', width: 2.5 });
      C.polygon(s => [O, A, at(s)], { hue: 'teal', fill: 'solid', stroke: 'hue', width: 2.5, key: true });
      C.segment(A, T, { hue: 'iris', width: 5 });
      C.label(s => [1, tan(s.theta) / 2], '\\tan\\theta', { hue: 'iris', prefer: 'e', r: 8, show: s => s.theta > 0.25 });
      C.label(s => [cos(s.theta) * 0.58, sin(s.theta) * 0.24], '\\tfrac{1}{2}\\sin\\theta', { hue: 'paper', prefer: 'c', pin: true, show: s => s.theta > 0.62, size: 'sm' });
      C.label([0.5, 0], '1', { prefer: 's', r: 6 });
      C.knob('theta', at, p => Math.atan2(Math.max(0, p[1]), Math.max(0.05, p[0])), { step: 0.02, hue: 'persimmon', name: 'Angle theta', label: { tex: '\\theta', prefer: 'nw' }, valueText: s => `angle ${num(s.theta)}, ratio ${num(s.ratio, 4)}` });

      const Q = plot(fig, { box: side, x: [-1.35, 1.35], y: [0.42, 1.12], pad: { l: 12, r: 12, t: 10, b: 28 } });
      Q.frame({ originY: 0.42, step: [0.5, 0.2], xLabel: '\\theta' });
      Q.area(() => 1, cos, [-1.5, 1.5], { hue: 'persimmon', fill: 0.13 });
      Q.curve(() => 1, { hue: 'teal', width: 3.5 });
      Q.curve(cos, { hue: 'iris', width: 3.5 });
      Q.curve(x => (abs(x) < 1e-6 ? NaN : sin(x) / x), { hue: 'persimmon', width: 4 });
      Q.label([-1.05, 1], '1', { hue: 'teal', prefer: 'n', r: 5 });
      Q.label([-1.02, cos(1.02)], '\\cos\\theta', { hue: 'iris', prefer: 'se', r: 7 });
      Q.label([-0.8, sin(0.8) / 0.8], '\\dfrac{\\sin\\theta}{\\theta}', { hue: 'persimmon', prefer: 's', r: 9, show: () => !fig.narrow });
      Q.segment(s => [s.theta, cos(s.theta)], s => [s.theta, 1], { stroke: 'ink', width: 2, dash: '2 5' });
      Q.point(s => [s.theta, 1], { hue: 'teal', r: 5.5 });
      Q.point(s => [s.theta, cos(s.theta)], { hue: 'iris', r: 5.5 });
      Q.point(s => [s.theta, sin(s.theta) / s.theta], { hue: 'persimmon', r: 7.5, key: true });
      Q.point([0, 1], { stroke: 'ink', fill: 'paper', width: 2.5, r: 6 });
    }
  }));

  /* ---------- Linear approximation and the size of its error ---------- */
  const LINEAR = {
    root: { x: [0, 4.3], y: [0, 2.7], a: [0.4, 3.4], reach: [0.02, 4.2] }, sine: { x: [-2.8, 2.8], y: [-1.9, 1.9], a: [-2, 2], reach: [-2.7, 2.7] }, exp: { x: [-2.4, 2], y: [-0.9, 5.4], a: [-2, 1], reach: [-2.3, 1.6] }
  };
  W.register(Object.assign(stage(380, 402), {
    id: 'calculus.linearize',
    title: 'Tangent estimate and its error',
    tags: ['calculus', 'derivatives', 'linear approximation', 'error'],
    params: {
      fn: { default: 'root', options: Object.keys(LINEAR), label: 'Function' },
      a: { default: 1, min: -2, max: 3.4, step: 0.05, label: 'Point of tangency' },
      h: { default: 1.8, min: -4, max: 4, step: 0.05, label: 'Step from the point of tangency' },
      showStep: { default: false, label: 'Mark the step on the horizontal axis' }
    },
    derive(s) {
      const c = LINEAR[s.fn];
      const { f, d, dd } = LIB[s.fn];
      const a = clamp(s.a, ...c.a);
      const x = clamp(a + s.h, ...c.reach);
      const h = x - a;
      const err = q => f(a) + d(a) * q - f(a + q);
      const list = range(4).map(i => abs(err(h / pow(2, i))));
      /* As above: `a` and `h` are given back inside the window. */
      return { a, h, at: a, x, step: h, estimate: f(a) + d(a) * h, truth: f(x), error: abs(err(h)), list, ratio: list[1] > 1e-12 ? list[0] / list[1] : NaN, scaled: h === 0 ? NaN : err(h) / (h * h), limit: -dd(a) / 2 };
    },
    controls: [
      { type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: choices('root', 'sine', 'exp') },
      { type: 'button', id: 'halve', label: 'Halve the step', set: s => ({ h: s.step / 2 }), animate: 'glide' }
    ],
    readout: [
      { label: 'Tangent estimate', value: s => num(s.estimate, 4), hue: 'persimmon' },
      { label: 'True value', value: s => num(s.truth, 4), hue: 'cobalt' },
      { label: 'Error', value: s => num(s.error, 4) },
      { label: 'Halving the step divides it by', value: s => (Number.isFinite(s.ratio) ? num(s.ratio, 1) : 'undefined') }
    ],
    describe: s => `The graph of ${LIB[s.fn].say} with its tangent at x = ${num(s.at)}. A step of ${num(s.step)} leads to the estimate ${num(s.estimate, 4)}; the true value is ${num(s.truth, 4)}, so the error is ${num(s.error, 4)}. ${Number.isFinite(s.ratio) ? `Halving the step divides the error by ${num(s.ratio, 1)}.` : ''}`,
    goals: {
      close: { prompt: 'Keep a step of at least 0.2 and bring the error below 0.01.', check: s => abs(s.step) > 0.2 - 1e-9 && s.error < 0.01, solution: s => ({ a: { root: 1.5, sine: 0, exp: -2 }[s.fn], h: 0.25 }) },
      quarter: { prompt: 'Make the step small enough that halving it divides the error by almost exactly 4.', check: s => abs(s.step) > 0.01 && s.ratio > 3.9 && s.ratio < 4.1, solution: s => ({ a: { root: 1, sine: 1, exp: 0 }[s.fn], h: 0.05 }) },
      eighth: { prompt: 'On $\\sin x$, find a point of tangency where halving the step divides the error by about 8.', check: s => s.fn === 'sine' && s.ratio > 7.4 && s.ratio < 8.6 && abs(s.step) > 0.1, solution: s => Object.assign({ a: 0, h: 1 }, s.fn === 'sine' ? {} : { fn: 'sine' }) }
    },
    build(fig) {
      const keys = Object.keys(LINEAR);
      const f = blend(fig, 'fn', keys)(k => LIB[k].f);
      const [main, side] = sideBySide(0.64, 0.64);
      const P = plot(fig, { box: main, x: followRange(fig, s => LINEAR[s.fn].x), y: followRange(fig, s => LINEAR[s.fn].y), pad: { l: 26, r: 12, t: 10, b: 26 } });
      const line = (x, s) => f(s.at) + LIB[s.fn].d(s.at) * (x - s.at);
      P.frame({ step: [1, 1], xLabel: 'x' });
      P.area(line, f, s => [s.at, s.x], { hue: 'persimmon', fill: 0.22 });
      P.curve(f, { hue: 'cobalt', width: 3.5 });
      P.line(s => [s.at, f(s.at), LIB[s.fn].d(s.at)], { hue: 'persimmon', width: 3 });
      P.segment(s => [s.x, 0], s => [s.x, Math.min(f(s.x), line(s.x, s))], { stroke: 'muted', dash: '2 6', width: 1.75 });
      /* The step lies on the axis, from under the point of tangency to under the blue point. */
      P.segment(s => [s.at, 0], s => [s.at, f(s.at)], { stroke: 'muted', dash: '2 6', width: 1.75, show: s => s.showStep });
      P.segment(s => [s.at, 0], s => [s.x, 0], { hue: 'teal', width: 6, show: s => s.showStep });
      P.label(s => [(s.at + s.x) / 2, 0], s => `step ${num(abs(s.step))}`, { text: true, hue: 'teal', prefer: 'n', r: 9, priority: 4, show: s => s.showStep });
      P.segment(s => [s.x, f(s.x)], s => [s.x, line(s.x, s)], { stroke: 'ink', width: 5, key: true });
      P.label(s => [s.x, (f(s.x) + line(s.x, s)) / 2], 'error', { text: true, either: ['e', 'w', s => s.step > 0], r: 9, optional: true, show: s => s.error > 0.12 });
      P.point(s => [s.x, line(s.x, s)], { hue: 'persimmon', r: 6 });
      P.knob('h', s => [s.x, f(s.x)], (p, s) => clamp(p[0], ...LINEAR[s.fn].reach) - s.at, { axis: 'x', step: 0.05, hue: 'cobalt', name: 'Where the estimate is used', valueText: s => `step ${num(s.step)}, error ${num(s.error, 4)}` });
      P.knob('a', s => [s.at, f(s.at)], (p, s) => stick(clamp(p[0], ...LINEAR[s.fn].a), [0, 1], 0.05), { axis: 'x', step: 0.05, hue: 'persimmon', name: 'Point of tangency', label: { tex: 'a', prefer: 'nw' }, valueText: s => `a ${num(s.at)}` });

      /* Steps halve; errors fall faster. */
      const heights = fig.follow(s => (s.list[0] > 1e-12 ? s.list.map(e => e / s.list[0]) : [0, 0, 0, 0]), 'glide');
      const Q = plot(fig, { box: side, x: [-0.55, 3.55], y: [0, 1.08], pad: { l: 10, r: 10, t: 44, b: 28 } });
      Q.frame({ grid: false, yAxis: false, numbers: false, title: 'step (outline) and error (solid)' });
      Q.bars(() => range(4).map(i => ({ x: i, y: pow(2, -i), width: 0.8 })), { fill: 0, stroke: 'ink', width: 2, gap: 0, round: 3 });
      Q.bars(() => heights().map((y, i) => ({ x: i, y: Math.max(0, y), width: 0.8 })), { hue: 'persimmon', gap: 6, round: 2, key: true });
      range(4).forEach(i => Q.label([i, 0], ['h', '\\tfrac{h}{2}', '\\tfrac{h}{4}', '\\tfrac{h}{8}'][i], { prefer: 's', r: 5, pin: true, size: 'sm' }));
      range(3).forEach(i => Q.label(() => [i + 1, pow(2, -(i + 1))], s => (Number.isFinite(s.ratio) && s.list[i + 1] > 1e-13 ? `\\div ${num(s.list[0] / s.list[i + 1], 0)}` : ''), { hue: 'persimmon', prefer: 'n', r: 5, size: 'sm', pin: true }));
    }
  }));

  /* ---------- Ratio of heights and ratio of slopes ---------- */
  const RATIOS = {
    simple: { label: '$\\dfrac{e^x - 1}{x + \\sin x}$', say: 'e to the x minus 1 over x plus sine x', f: x => exp(x) - 1, g: x => x + sin(x), df: exp, dg: x => 1 + cos(x), limit: 0.5, y: [-1.7, 1.9], q: [0, 1.5] },
    twice: { label: '$\\dfrac{1 - \\cos x}{x^2}$', say: '1 minus cosine x over x squared', f: x => 1 - cos(x), g: x => x * x, df: sin, dg: x => 2 * x, limit: 0.5, y: [-0.35, 1.7], q: [0.3, 0.6] },
    fails: { label: '$\\dfrac{x + 1}{x + 2}$', say: 'x plus 1 over x plus 2, where neither part is 0 at x = 0', f: x => x + 1, g: x => x + 2, df: () => 1, dg: () => 1, limit: 0.5, y: [-0.6, 3.5], q: [-0.2, 1.3] }
  };
  W.register(Object.assign(stage(380, 402), {
    id: 'calculus.lhopital',
    title: 'When heights vanish, slopes decide',
    tags: ['calculus', 'limits', 'derivatives', "l'hopital"],
    params: {
      fn: { default: 'simple', options: Object.keys(RATIOS), label: 'Quotient' },
      x: { default: 0.8, min: -1.3, max: 1.3, step: 0.02, label: 'Position' },
      showSlopes: { default: true, label: 'Show the ratio of slopes' }
    },
    derive(s) {
      const c = RATIOS[s.fn];
      const x = s.x;
      const zero = abs(x) < 1e-9;
      const ratio = zero && s.fn !== 'fails' ? NaN : c.f(x) / c.g(x);
      const slopes = zero && s.fn === 'twice' ? NaN : c.df(x) / c.dg(x);
      return { top: c.f(x), bottom: c.g(x), ratio, slopes, gap: abs(ratio - slopes), limit: c.limit };
    },
    controls: [
      { type: 'segmented', key: 'fn', label: 'Quotient', hideLabel: true, options: Object.keys(RATIOS).map(k => ({ value: k, label: RATIOS[k].label })) },
      { type: 'slider', key: 'x', label: '$x$' }
    ],
    readout: [
      { label: 'Ratio of heights', value: s => (Number.isNaN(s.ratio) ? '0 ÷ 0' : num(s.ratio, 3)), hue: 'teal' },
      { label: 'Ratio of slopes', value: s => (Number.isNaN(s.slopes) ? '0 ÷ 0' : num(s.slopes, 3)), hue: 'persimmon', show: s => s.showSlopes }
    ],
    describe: s => `Two curves for ${RATIOS[s.fn].say}. At x = ${num(s.x)} the heights are ${num(s.top, 3)} and ${num(s.bottom, 3)}, with ratio ${Number.isNaN(s.ratio) ? '0 over 0' : num(s.ratio, 3)}. The ratio of slopes is ${Number.isNaN(s.slopes) ? '0 over 0' : num(s.slopes, 3)}. ${s.fn === 'fails' ? 'The heights are not 0 at x = 0, so the two ratios do not meet.' : 'Both ratios approach 0.5 at x = 0.'}`,
    goals: {
      meet: { prompt: 'Bring $x$ so close to 0 that both ratios agree to 0.02. Stay off 0 itself.', check: s => s.fn !== 'fails' && abs(s.x) > 1e-6 && s.gap < 0.02 && abs(s.ratio - s.limit) < 0.02, solution: s => Object.assign({ x: 0.02 }, s.fn === 'fails' ? { fn: 'simple' } : {}) },
      fails: { prompt: 'Find the quotient whose two ratios stay apart as $x$ goes to 0.', check: s => s.fn === 'fails' && abs(s.x) < 0.1, solution: { fn: 'fails', x: 0.04 } }
    },
    build(fig) {
      const keys = Object.keys(RATIOS);
      const mix = blend(fig, 'fn', keys);
      const [f, g] = ['f', 'g'].map(k => mix(q => RATIOS[q][k]));
      const [main, side] = sideBySide(0.55, 0.56);
      const X = [-1.4, 1.4];
      const P = plot(fig, { box: main, x: X, y: followRange(fig, s => RATIOS[s.fn].y) });
      P.frame({ step: [0.5], xLabel: 'x', title: 'heights' });
      ['f', 'g'].forEach((k, i) => P.line(s => { const c = RATIOS[s.fn]; return [0, c[k](0), c[i ? 'dg' : 'df'](0)]; }, { hue: i ? 'iris' : 'cobalt', width: 2, dash: '3 7', opacity: 0.75, show: s => s.showSlopes }));
      P.curve(g, { hue: 'iris', width: 3.5, label: 'g', labelAt: -0.95 });
      P.curve(f, { hue: 'cobalt', width: 3.5, label: 'f', labelAt: 0.92 });
      const nudge = s => 5 / P.map(s).sx;
      P.segment(s => [s.x - nudge(s), 0], s => [s.x - nudge(s), f(s.x)], { hue: 'cobalt', width: 6, key: true });
      P.segment(s => [s.x + nudge(s), 0], s => [s.x + nudge(s), g(s.x)], { hue: 'iris', width: 6, key: true });
      P.knob('x', s => [s.x, 0], p => stick(p[0], [0], 0.03), { axis: 'x', step: 0.05, hue: 'teal', name: 'Position x', valueText: s => `x ${num(s.x)}, ratio ${Number.isNaN(s.ratio) ? 'undefined' : num(s.ratio, 3)}` });

      const quotient = (a, b, hole) => (x, s) => (hole(s) && abs(x) < 1e-6 ? NaN : RATIOS[s.fn][a](x) / RATIOS[s.fn][b](x));
      const Q = plot(fig, { box: side, x: X, y: followRange(fig, s => RATIOS[s.fn].q) });
      Q.frame({ step: [0.5], xLabel: 'x', title: 'ratios' });
      Q.curve(quotient('df', 'dg', s => s.fn === 'twice'), { hue: 'persimmon', width: 3.5, dash: '9 7', show: s => s.showSlopes });
      Q.curve(quotient('f', 'g', s => s.fn !== 'fails'), { hue: 'teal', width: 3.5 });
      Q.label(s => [-0.62, RATIOS[s.fn].df(-0.62) / RATIOS[s.fn].dg(-0.62)], "f'/g'", { hue: 'persimmon', either: ['n', 's', s => s.fn === 'fails'], r: 9, show: s => s.showSlopes });
      Q.label(s => [0.75, RATIOS[s.fn].f(0.75) / RATIOS[s.fn].g(0.75)], 'f/g', { hue: 'teal', either: ['n', 's', s => s.fn === 'twice'], r: 9 });
      Q.point([0, 0.5], { hue: 'teal', open: true, r: 6.5, show: s => s.fn !== 'fails' });
      Q.point(s => [s.x, s.slopes], { hue: 'persimmon', r: 6.5, show: s => s.showSlopes && s.slopes < 1.6 });
      Q.point(s => [s.x, s.ratio], { hue: 'teal', r: 7, key: true });
    }
  }));

  /* ====================================================================================================
     Signs, rules, and tests
     ==================================================================================================== */

  /* ---------- A curve built from sign charts ---------- */
  const SIGNS = range(16).map(i => range(4).map(k => (i & (8 >> k) ? '-' : '+')).join(''));
  const SKETCH_FINE = 20;
  /* One parabola for each stretch of equal signs. The slope is linear in x, runs between 0 and 1 in size, and never hits 0 inside a stretch.
     Neighbors share a slope whenever the signs allow it. When they do not, the graph must have a corner. */
  function sketch(rise, bend) {
    const runs = [];
    range(4).forEach(i => { const last = runs[runs.length - 1]; if (last && last.r === rise[i] && last.b === bend[i]) last.to = i + 1; else runs.push({ from: i, to: i + 1, r: rise[i], b: bend[i], grows: rise[i] === bend[i] }); });
    runs.forEach((q, i) => {
      const before = runs[i - 1];
      const after = runs[i + 1];
      q.start = q.grows ? (before ? (before.r === q.r ? 0.3 : 0) : 0.12) : 1;
      q.end = q.grows ? 1 : after ? (after.r === q.r ? 0.3 : 0) : 0.12;
    });
    const y = [0];
    const step = 1 / SKETCH_FINE;
    runs.forEach(q => { const k = q.r === '+' ? 1 : -1; for (let j = 0; j < (q.to - q.from) * SKETCH_FINE; j++) { const mid = (j + 0.5) * step / (q.to - q.from); y.push(y[y.length - 1] + k * step * lerp(q.start, q.end, mid)); } });
    const lo = Math.min(...y);
    const size = Math.max(...y) - lo;
    const joins = runs.slice(1).map((q, i) => {
      const p = runs[i];
      const corner = p.r !== q.r && abs(p.end + q.start) > 1e-9;
      return { x: q.from, corner, kind: p.r !== q.r ? (p.r === '+' ? 'max' : 'min') : 'inflection' };
    });
    return { heights: y.map(v => (v - lo) / size), joins };
  }
  const JOIN_WORDS = { max: 'maximum', min: 'minimum', inflection: 'inflection' };
  W.register(Object.assign(stage(410, 390), {
    id: 'calculus.sketch-strips',
    title: 'Draw a graph from its signs',
    tags: ['calculus', 'derivatives', 'curve sketching', 'concavity'],
    params: {
      rise: { default: '++--', options: SIGNS, label: 'Signs of the first derivative on four intervals' },
      bend: { default: '++++', options: SIGNS, label: 'Signs of the second derivative on four intervals' }
    },
    derive(s) {
      const { heights, joins } = sketch(s.rise, s.bend);
      return { heights, joins, corners: joins.filter(j => j.corner).length, extrema: joins.filter(j => j.kind !== 'inflection').length, inflections: joins.filter(j => j.kind === 'inflection').length };
    },
    controls: [],
    readout: [
      { label: 'Maxima and minima', value: s => String(s.extrema), hue: 'persimmon' },
      { label: 'Inflection points', value: s => String(s.inflections), hue: 'cobalt' },
      { label: 'Corners', value: s => String(s.corners), hue: 'rose' }
    ],
    describe: s => `A curve on four intervals. The signs of the first derivative are ${s.rise.split('').map(c => (c === '+' ? 'plus' : 'minus')).join(', ')}; those of the second derivative are ${s.bend.split('').map(c => (c === '+' ? 'plus' : 'minus')).join(', ')}. ${s.joins.length ? s.joins.map(j => `At x = ${j.x} there is ${j.kind === 'inflection' ? 'an inflection point' : `a ${JOIN_WORDS[j.kind]}`}${j.corner ? ' at a corner' : ''}.`).join(' ') : 'The curve has no maximum, minimum, or inflection point inside.'}`,
    goals: {
      'smooth-peak': { prompt: 'Turn the corner into a smooth peak.', check: s => s.joins.some(j => j.kind === 'max' && !j.corner), solution: { rise: '++--', bend: '----' } },
      'hill-valley': { prompt: 'Draw a smooth hill followed by a smooth valley.', check: s => s.corners === 0 && s.joins.filter(j => j.kind !== 'inflection').map(j => j.kind).join() === 'max,min', solution: { rise: '+--+', bend: '--++' } },
      'pure-inflection': { prompt: 'Draw an inflection point on a curve with no maximum and no minimum.', check: s => s.extrema === 0 && s.inflections > 0, solution: { rise: '++++', bend: '--++' } }
    },
    build(fig) {
      const ROW = 46;
      const strips = 2 * ROW + 8;
      const P = plot(fig, { box: (w, h) => [0, strips + 10, w, h], x: [0, 4], y: [-0.14, 1.2], pad: { l: 46, r: 12, t: 6, b: 6 } });
      const y = fig.follow(s => s.heights, 'glide');
      const level = x => y()[round(x * SKETCH_FINE)];
      P.draw((s, { X, m }) => ({ d: range(5).map(i => `M${X(i)} ${fig.height - m.t}V${fig.height - m.b}`).join(''), stroke: 'grid', width: 1.75 }), { layer: 'grid', quiet: true });
      P.frame({ grid: false, xAxis: false, yAxis: false });
      const tone = c => (c === '+' ? 'teal' : 'iris');
      P.draw((s, { px }) => range(4).map(i => {
        const pts = range(SKETCH_FINE + 1).map(j => px(i + j / SKETCH_FINE, y()[i * SKETCH_FINE + j]));
        return { d: `M${pts.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}`, hue: tone(s.bend[i]), stroke: 'hue', width: 5.5, marks: pts };
      }), { key: true });
      range(3).forEach(i => {
        const x = i + 1;
        const join = s => s.joins.find(j => j.x === x);
        const spot = () => [x, level(x)];
        P.point(spot, { hue: 'persimmon', r: 7.5, show: s => !!join(s) && join(s).kind !== 'inflection' && !join(s).corner });
        P.point(spot, { hue: 'rose', r: 7.5, show: s => !!join(s) && join(s).corner });
        P.point(spot, { stroke: 'ink', fill: 'paper', width: 2.5, r: 6, show: s => !!join(s) && join(s).kind === 'inflection' });
        ['max', 'min', 'inflection'].forEach(kind => P.label(spot, s => { const j = join(s); return !j ? '' : j.corner ? `${fig.narrow ? JOIN_WORDS[kind].slice(0, 3) : JOIN_WORDS[kind]}, corner` : fig.narrow && kind !== 'inflection' ? kind : JOIN_WORDS[kind]; },
          { text: true, size: 'sm', prefer: { max: 'n', min: 's', inflection: 'se' }[kind], r: 13, show: s => !!join(s) && join(s).kind === kind }));
      });
      [['rise', "f'", ROW + 8, 'first derivative'], ['bend', "f''", 0, 'second derivative']].forEach(([key, name, base, words]) => {
        fig.label(() => [38, base + ROW / 2], name, { prefer: 'w', r: 0, pin: true });
        range(4).forEach(i => {
          const ends = s => { const m = P.map(s); return [m.X(i) + 2, m.X(i + 1) - 2]; };
          fig.polygon(s => { const [a, b] = ends(s); return [[a, base + 1], [b, base + 1], [b, base + ROW - 1], [a, base + ROW - 1]]; },
            { hue: s => (key === 'bend' ? tone(s.bend[i]) : 'cobalt'), fill: 0.2, stroke: 'hue', width: 2 })
            .onPress((s, f) => f.set({ [key]: s[key].slice(0, i) + (s[key][i] === '+' ? '-' : '+') + s[key].slice(i + 1) }, { source: 'learner' }),
              { role: 'switch', label: s => `Sign of the ${words} between ${i} and ${i + 1}: ${s[key][i] === '+' ? 'plus' : 'minus'}`, pressed: s => s[key][i] === '+' });
        });
        fig.custom(ctx => range(4).map(i => {
          const plus = ctx.state[key][i] === '+';
          const m = P.map(ctx.state);
          const [cx, cy] = ctx.px([(m.X(i) + m.X(i + 1)) / 2, base + ROW / 2]);
          const k = plus ? -1 : 1;
          const sign = `M${cx - 21} ${cy}h12${plus ? `M${cx - 15} ${cy - 6}v12` : ''}`;
          const icon = key === 'rise' ? `M${cx + 4} ${cy - 7 * k}L${cx + 20} ${cy + 7 * k}m-8 0h8v${-8 * k}` : `M${cx + 2} ${cy + 6 * k}Q${cx + 12} ${cy - 16 * k} ${cx + 22} ${cy + 6 * k}`;
          return ctx.el('path', { d: sign + icon, stroke: 'ink', width: 2.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'pointer-events': 'none' });
        }));
      });
    }
  }));

  const powerOfTen = v => { const k = round(v); return k === 0 ? '1' : k === 1 ? '10' : `10${SUPER(k)}`; };

  /* ---------- Error of the quadrature rules ---------- */
  const QUAD = { exp: { to: 2, y: [0, 8] }, sine: { to: 2, y: [0, 1.15] }, root: { to: 4, y: [0, 2.3] } };
  const QUAD_RULES = { left: 'Left', mid: 'Midpoint', trap: 'Trapezoid', simpson: 'Simpson' };
  const quadError = (fn, n, rule) => abs(ruleSum(LIB[fn].f, 0, QUAD[fn].to, n, rule) - (LIB[fn].F(QUAD[fn].to) - LIB[fn].F(0)));
  const tiny = v => (v === 0 ? '0' : v >= 0.001 ? num(v, 4) : `${(v / pow(10, floor(Math.log10(v)))).toFixed(1)} × 10${SUPER(floor(Math.log10(v)))}`);
  W.register(Object.assign(stage(380, 420), {
    id: 'calculus.numeric-rules',
    title: 'How fast each rule improves',
    tags: ['calculus', 'integrals', 'numerical methods', 'error'],
    params: {
      fn: { default: 'exp', options: Object.keys(QUAD), label: 'Function' },
      rule: { default: 'left', options: Object.keys(QUAD_RULES), label: 'Rule' },
      n: { default: 4, min: 2, max: 64, step: 2, discrete: true, label: 'Number of strips' }
    },
    derive(s) {
      const error = quadError(s.fn, s.n, s.rule);
      return { estimate: ruleSum(LIB[s.fn].f, 0, QUAD[s.fn].to, s.n, s.rule), exact: LIB[s.fn].F(QUAD[s.fn].to) - LIB[s.fn].F(0), error, factor: error / quadError(s.fn, 2 * s.n, s.rule) };
    },
    controls: [
      { type: 'segmented', key: 'rule', label: 'Rule', hideLabel: true, options: Object.keys(QUAD_RULES).map(k => ({ value: k, label: QUAD_RULES[k] })) },
      { type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: choices('exp', 'sine', 'root') },
      { type: 'button', id: 'double', label: 'Double the strips', set: s => ({ n: s.n >= 64 ? 2 : Math.min(64, 2 * s.n) }) }
    ],
    readout: [
      { label: 'Strips', value: s => String(s.n) },
      { label: 'Error', value: s => tiny(s.error), hue: 'persimmon' },
      { label: 'Doubling the strips divides it by', value: s => num(s.factor, 1), hue: 'teal' }
    ],
    describe: s => `The ${QUAD_RULES[s.rule].toLowerCase()} rule with ${s.n} strips on ${LIB[s.fn].say} from 0 to ${QUAD[s.fn].to}. The estimate is ${num(s.estimate, 5)} and the integral is ${num(s.exact, 5)}; the error is ${tiny(s.error)}. Twice as many strips divide the error by ${num(s.factor, 1)}.`,
    goals: {
      tiny: { prompt: 'Bring the error below one millionth.', check: s => s.error < 1e-6, solution: s => Object.assign({ rule: 'simpson', n: 64 }, s.fn === 'root' ? { fn: 'exp' } : {}) },
      sixteen: { prompt: 'Find a rule whose error falls by a factor of about 16 when the strips double.', check: s => s.factor > 15 && s.factor < 17, solution: s => Object.assign({ rule: 'simpson', n: 16 }, s.fn === 'root' ? { fn: 'exp' } : {}) },
      stubborn: { prompt: "Find a function on which Simpson's rule gains less than a factor of 4 per doubling.", check: s => s.rule === 'simpson' && s.factor < 4, solution: { rule: 'simpson', fn: 'root' } }
    },
    build(fig) {
      const [main, side] = sideBySide(0.52, 0.52);
      const P = plot(fig, { box: main, x: followRange(fig, s => [0, QUAD[s.fn].to]), y: followRange(fig, s => QUAD[s.fn].y), pad: { l: 32, r: 12, t: 12, b: 28 } });
      P.frame({ xLabel: 'x' });
      const f = blend(fig, 'fn', Object.keys(QUAD))(k => LIB[k].f);
      P.draw((s, { X, Y }) => {
        const dx = QUAD[s.fn].to / s.n;
        const wide = s.n > 24 ? 1 : 2;
        if (s.rule === 'simpson') {
          return range(s.n / 2).map(i => {
            const a = 2 * i * dx;
            const [p, q, r] = [f(a), f(a + dx), f(a + 2 * dx)];
            const top = range(13).map(j => { const t = j / 6; return `${X(a + t * dx).toFixed(2)} ${Y(p * (1 - t) * (2 - t) / 2 + q * t * (2 - t) + r * t * (t - 1) / 2).toFixed(2)}`; });
            return { d: `M${X(a)} ${Y(0)}L${top.join('L')}V${Y(0)}Z`, hue: 'teal', fill: 0.3, stroke: 'hue', width: wide };
          });
        }
        return range(s.n).map(i => {
          const [p, q] = panelHeights(f, 0, dx, i, s.rule);
          return { d: `M${X(i * dx)} ${Y(0)}V${Y(p)}L${X((i + 1) * dx)} ${Y(q)}V${Y(0)}Z`, hue: 'teal', fill: 0.3, stroke: 'hue', width: wide };
        });
      }, { layer: 'fill', quiet: true });
      P.curve(f, { hue: 'cobalt', width: 3.5, domain: s => [0, QUAD[s.fn].to] });

      const level = (fn, n, rule) => Math.log10(Math.max(1e-13, quadError(fn, n, rule)));
      const counts = range(6).map(i => pow(2, i + 1));
      const Q = plot(fig, { box: side, x: [0.5, 6], y: [-8.6, 1], pad: { l: 42, r: 82, t: 32, b: 30 } });
      Q.frame({ step: [1, 2], originX: 0.5, originY: -8.6, tick: (v, k) => (k ? (v < -8.5 || v > 1 ? '' : powerOfTen(v)) : v < 1 || v > 6 ? '' : String(pow(2, round(v)))), xLabel: 'n', title: 'error', hue: 'persimmon', corner: 'ne' });
      const ends = {};
      /* Names sit beside the right ends of their lines, at least 21 pixels apart. */
      const beside = s => {
        const m = Q.map(s);
        const list = Object.keys(ends).map(rule => ({ rule, y: m.Y(ends[rule]()[5]) })).sort((p, q) => q.y - p.y);
        for (let k = 0; k < 6; k++) for (let i = 1; i < list.length; i++) { const lack = 21 - (list[i - 1].y - list[i].y); if (lack > 0) { list[i - 1].y += lack / 2; list[i].y -= lack / 2; } }
        return list;
      };
      Object.keys(QUAD_RULES).forEach(rule => {
        const lines = fig.follow(s => counts.map(n => level(s.fn, n, rule)), 'glide');
        const chosen = s => s.rule === rule;
        const pts = () => counts.map((n, i) => [i + 1, lines()[i]]);
        Q.polyline(pts, { stroke: 'muted', width: 2.25, show: s => !chosen(s) });
        Q.polyline(pts, { hue: 'persimmon', width: 4, show: chosen, key: true });
        Q.dots(s => pts().map(p => ({ x: p[0], y: p[1], r: 4 })), { hue: 'persimmon', show: chosen });
        ends[rule] = lines;
        const place = s => [Q.map(s).X(6), beside(s).find(q => q.rule === rule).y];
        [true, false].forEach(on => fig.label(place, QUAD_RULES[rule], { text: true, size: 'sm', prefer: 'e', r: 9, pin: true, hue: on ? 'persimmon' : undefined, show: s => chosen(s) === on }));
      });
      Q.knob('n', s => [Math.log2(s.n), level(s.fn, s.n, s.rule)], p => 2 * round(pow(2, clamp(p[0], 1, 6)) / 2), { axis: 'x', step: 2, hue: 'persimmon', name: 'Number of strips', valueText: s => `${s.n} strips, error ${tiny(s.error)}` });
    }
  }));

  /* ---------- Limit comparison ---------- */
  const lg = Math.log10;
  /* Each series: log10 of its nth term, its leading behavior, and the constant in front. */
  const TERMS = {
    rational: { tex: '\\dfrac{3n+1}{n^3+2}', say: '3n plus 1 over n cubed plus 2', at: n => lg((3 * n + 1) / (n * n * n + 2)), p: 2, c: 3 },
    root: { tex: '\\dfrac{2\\sqrt{n}}{n^2+1}', say: '2 root n over n squared plus 1', at: n => lg(2 * sqrt(n) / (n * n + 1)), p: 1.5, c: 2 },
    shifted: { tex: '\\dfrac{1}{n+5}', say: '1 over n plus 5', at: n => -lg(n + 5), p: 1, c: 1 },
    power: { tex: '\\dfrac{1}{2^n-1}', say: '1 over 2 to the n minus 1', at: n => -n * lg(2) - lg(1 - pow(2, -n)), r: 0.5, c: 1 }
  };
  const TERM_AT = Array.from(new Set(range(37).map(i => round(pow(10, i / 12)))));
  W.register(Object.assign(stage(440, 410), {
    id: 'calculus.test-chooser',
    title: 'Find a series that behaves the same',
    tags: ['calculus', 'series', 'convergence', 'comparison test'],
    params: {
      series: { default: 'rational', options: Object.keys(TERMS), label: 'Series to test' },
      family: { default: 'p', options: ['p', 'geometric'], label: 'Family of the comparison series' },
      p: { default: 1, min: 0.5, max: 3, step: 0.25, label: 'Exponent of the comparison series' },
      r: { default: 0.8, min: 0.1, max: 0.95, step: 0.05, label: 'Ratio of the comparison series' }
    },
    derive(s) {
      const a = TERMS[s.series];
      const other = s.family === 'p' ? s.p > 1 : true;
      let limit;
      if (s.family === 'p') limit = a.r || a.p > s.p + 1e-9 ? 0 : abs(a.p - s.p) < 1e-9 ? a.c : Infinity;
      else limit = a.p || a.r > s.r + 1e-9 ? Infinity : abs(a.r - s.r) < 1e-9 ? a.c : 0;
      const same = limit > 0 && limit < Infinity;
      const verdict = same ? (other ? 'converges' : 'diverges') : limit === 0 && other ? 'converges' : limit === Infinity && !other ? 'diverges' : 'undecided';
      return { limit, same, other: other ? 'converges' : 'diverges', verdict };
    },
    controls: [
      { type: 'segmented', key: 'series', label: 'Series', hideLabel: true, options: Object.keys(TERMS).map(k => ({ value: k, label: `$${TERMS[k].tex}$` })) },
      { type: 'segmented', key: 'family', label: 'Compare with', options: [{ value: 'p', label: '$1/n^p$' }, { value: 'geometric', label: '$r^n$' }] },
      { type: 'slider', key: 'p', label: '$p$', hue: 'persimmon', show: s => s.family === 'p' },
      { type: 'slider', key: 'r', label: '$r$', hue: 'persimmon', show: s => s.family !== 'p' }
    ],
    readout: [
      { label: 'Ratio tends to', value: s => num(s.limit, 0), hue: 'teal' },
      { label: 'Comparison series', value: s => s.other, hue: 'persimmon' },
      { label: 'Series to test', value: s => s.verdict, hue: 'cobalt' }
    ],
    describe: s => `The terms ${TERMS[s.series].say} compared with ${s.family === 'p' ? `1 over n to the ${num(s.p)}` : `${num(s.r)} to the n`}. The ratio of terms tends to ${s.limit === Infinity ? 'infinity' : num(s.limit, 0)}. The comparison series ${s.other}. ${s.verdict === 'undecided' ? 'This comparison decides nothing.' : `So the series ${s.verdict}.`}`,
    goals: {
      match: { prompt: 'Find a comparison whose ratio settles on a number other than 0.', check: s => s.same, solution: s => { const a = TERMS[s.series]; return Object.assign(a.p ? { p: a.p } : { r: a.r }, s.family === (a.p ? 'p' : 'geometric') ? {} : { family: a.p ? 'p' : 'geometric' }); } },
      above: { prompt: 'Show convergence with a comparison whose terms shrink more slowly.', check: s => s.limit === 0 && s.verdict === 'converges', solution: s => { const series = s.series === 'shifted' ? 'rational' : s.series; return Object.assign({ family: 'p', p: series === 'root' ? 1.25 : 1.5 }, series === s.series ? {} : { series }); } },
      diverge: { prompt: 'Show that $\\sum \\tfrac{1}{n+5}$ diverges.', check: s => s.series === 'shifted' && s.verdict === 'diverges', solution: { series: 'shifted', family: 'p', p: 1 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.56);
      const pad = { l: 44, r: 14, t: 12, b: 28 };
      const count = (v, k) => (k ? powerOfTen(v) : String(pow(10, round(v))));
      const a = fig.follow(s => TERM_AT.map(n => TERMS[s.series].at(n)), 'glide');
      const b = fig.follow(s => TERM_AT.map(n => (s.family === 'p' ? -s.p * lg(n) : n * lg(s.r))), 'glide');
      const line = (list, m, px) => {
        const pts = list.map((v, i) => px(lg(TERM_AT[i]), clamp(v, m.y[0] - 30, m.y[1] + 30)));
        return { d: `M${pts.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}`, marks: pts };
      };
      const A = plot(fig, { box: topBox, x: [0, 3.05], y: [-8, 0.9], pad });
      A.frame({ step: [1, 2], originY: -8, tick: count, xLabel: 'n', title: 'size of the terms', corner: 'ne' });
      A.draw((s, { m, px }) => Object.assign(line(b(), m, px), { hue: 'persimmon', stroke: 'hue', width: 3.5, dash: '10 7' }));
      A.draw((s, { m, px }) => Object.assign(line(a(), m, px), { hue: 'cobalt', stroke: 'hue', width: 2, opacity: 0.6 }));
      A.dots(() => TERM_AT.map((n, i) => ({ x: lg(n), y: a()[i], r: 3.6 })).filter(p => p.y > -7.9 && p.y < 0.85), { hue: 'cobalt', key: true });
      const B = plot(fig, { box: lowBox, x: [0, 3.05], y: [-2.6, 2.6], pad });
      B.frame({ step: [1, 1], tick: count, numbers: 'y', title: 'ratio of the terms', hue: 'teal', corner: 'ne' });
      B.line(s => (s.same ? [0, lg(s.limit), 0] : null), { stroke: 'ink', width: 2, dash: '3 6' });
      const ratio = () => a().map((v, i) => v - b()[i]);
      B.draw((s, { m, px }) => Object.assign(line(ratio(), m, px), { hue: 'teal', stroke: 'hue', width: 4 }), { key: true });
      B.dots(() => ratio().map((v, i) => ({ x: lg(TERM_AT[i]), y: v, r: 3.6 })).filter(p => abs(p.y) < 2.55), { hue: 'teal' });
    }
  }));

  /* ---------- Where a power series converges ---------- */
  const POWERS = {
    plain: { tex: '\\sum x^n', say: 'the sum of x to the n', first: 0, term: (x, n) => pow(x, n), ends: [false, false], radius: 1, sum: x => 1 / (1 - x) },
    over: { tex: '\\sum \\tfrac{x^n}{n}', say: 'the sum of x to the n over n', first: 1, term: (x, n) => pow(x, n) / n, ends: [true, false], radius: 1, sum: x => -log(1 - x) },
    squares: { tex: '\\sum \\tfrac{x^n}{n^2}', say: 'the sum of x to the n over n squared', first: 1, term: (x, n) => pow(x, n) / (n * n), ends: [true, true], radius: 1, sum: x => { if (x === 1) return PI * PI / 6; let q = 0; for (let n = 1; n < 4000; n++) q += pow(x, n) / (n * n); return q; } },
    factorial: { tex: '\\sum \\tfrac{x^n}{n!}', say: 'the sum of x to the n over n factorial', first: 0, term: (x, n) => pow(x, n) / factorial(n), ends: [true, true], radius: Infinity, sum: exp }
  };
  const POWER_TERMS = 30;
  W.register(Object.assign(stage(400, 390), {
    id: 'calculus.power-series-window',
    title: 'The interval where a power series settles',
    tags: ['calculus', 'series', 'power series', 'convergence'],
    params: {
      series: { default: 'plain', options: Object.keys(POWERS), label: 'Power series' },
      x: { default: 0.6, min: -1.6, max: 1.6, step: 0.01, label: 'Value of x' }
    },
    derive(s) {
      const c = POWERS[s.series];
      const sums = [];
      for (let i = 0; i < POWER_TERMS; i++) sums.push((i ? sums[i - 1] : 0) + c.term(s.x, c.first + i));
      const edge = c.radius < 2 && abs(abs(s.x) - 1) < 1e-9;
      const converges = edge ? c.ends[s.x < 0 ? 0 : 1] : abs(s.x) < c.radius;
      return { sums, edge, converges, sum: converges ? c.sum(s.x) : NaN, last: sums[POWER_TERMS - 1] };
    },
    controls: [
      { type: 'segmented', key: 'series', label: 'Power series', hideLabel: true, options: Object.keys(POWERS).map(k => ({ value: k, label: `$${POWERS[k].tex}$` })) },
      { type: 'slider', key: 'x', label: '$x$', hue: 'persimmon' }
    ],
    readout: [
      { label: `Sum of ${POWER_TERMS} terms`, value: s => (abs(s.last) < 1e4 ? num(s.last, 3) : s.last < 0 ? 'below −10⁴' : 'over 10⁴'), hue: 'cobalt' },
      { label: 'At this $x$ the series', value: s => (s.converges ? 'converges' : 'diverges'), hue: 'teal' },
      { label: 'Limit', value: s => num(s.sum, 3), show: s => s.converges }
    ],
    describe: s => `Partial sums of ${POWERS[s.series].say} at x = ${num(s.x)}${s.edge ? ', an endpoint of the interval' : ''}. The series ${s.converges ? `converges to ${num(s.sum, 3)}` : 'diverges'}. ${POWERS[s.series].radius < 2 ? `It converges between −1 and 1; at −1 it ${POWERS[s.series].ends[0] ? 'converges' : 'diverges'}, at 1 it ${POWERS[s.series].ends[1] ? 'converges' : 'diverges'}.` : 'It converges for every x.'}`,
    goals: {
      endpoint: { prompt: 'Find a series that converges at an endpoint, and stand on that endpoint.', check: s => s.edge && s.converges, solution: s => (s.series === 'squares' ? { x: 1 } : { series: 'over', x: -1 }) },
      outside: { prompt: 'Move $x$ outside the interval and watch the sums leave.', check: s => !s.converges && abs(s.x) > 1.02, solution: s => Object.assign({ x: 1.2 }, s.series === 'factorial' ? { series: 'plain' } : {}) },
      everywhere: { prompt: 'Find the series that settles for every $x$. Test it at $|x| = 1.4$ or beyond.', check: s => s.converges && abs(s.x) > 1.395, solution: { series: 'factorial', x: 1.5 } }
    },
    build(fig) {
      const LINE = 92;
      const yr = followRange(fig, s => {
        const seen = s.sums.map(v => clamp(v, -6, 8)).concat(0, s.converges ? clamp(s.sum, -6, 8) : 0);
        const [lo, hi] = [Math.min(...seen), Math.max(...seen)];
        const more = Math.max(0.12 * (hi - lo), 0.1);
        return [lo < 0 ? lo - more : -0.6 * more, hi + more];
      });
      const P = plot(fig, { box: (w, h) => [0, LINE + 6, w, h], x: [0, POWER_TERMS + 0.8], y: yr, pad: { l: 42, r: 12, t: 12, b: 28 } });
      P.frame({ step: [5], xLabel: 'n', title: 'sum of $n$ terms', corner: 'ne' });
      P.line(s => (s.converges ? [0, s.sum, 0] : null), { hue: 'teal', width: 3, dash: '9 7' });
      const tone = s => (s.converges ? 'cobalt' : 'rose');
      P.draw((s, { px }) => ({ d: `M${s.sums.map((v, i) => px(i + 1, clamp(v, -400, 400)).map(q => q.toFixed(1)).join(' ')).join('L')}`, hue: tone(s), stroke: 'hue', width: 1.75, opacity: 0.55 }), { quiet: true });
      P.dots(s => { const m = P.map(s); return s.sums.map((v, i) => ({ x: i + 1, y: v, r: fig.narrow ? 3.4 : 4.6, hue: tone(s) })).filter(p => p.y > m.y[0] && p.y < m.y[1]); }, { key: true });

      const N = plot(fig, { box: w => [0, 0, w, LINE], x: [-1.7, 1.7], y: [-1, 1], pad: { l: 14, r: 14, t: 0, b: 0 } });
      const half = fig.follow(s => (POWERS[s.series].radius < 2 ? 1 : 2.2), 'glide');
      N.segment([-1.7, 0], [1.7, 0], { stroke: 'muted', width: 2.5 });
      N.draw((s, { X, Y }) => ({ d: `M${X(-half())} ${Y(0)}H${X(half())}`, hue: 'teal', stroke: 'hue', width: 13, opacity: 0.5 }), { quiet: true });
      [-1, 0, 1].forEach(v => N.segment([v, -0.2], [v, 0.2], { stroke: 'ink', width: 2, show: s => v === 0 || POWERS[s.series].radius > 2 }));
      [-1, 1].forEach((v, i) => {
        N.point([v, 0], { hue: 'teal', r: 8.5, show: s => POWERS[s.series].radius < 2 && POWERS[s.series].ends[i] });
        N.point([v, 0], { hue: 'teal', open: true, r: 8.5, show: s => POWERS[s.series].radius < 2 && !POWERS[s.series].ends[i] });
      });
      [-1, 0, 1].forEach(v => N.label([v, 0], String(v), { prefer: 's', r: 15, pin: true, size: 'sm' }));
      N.knob('x', s => [s.x, 0], p => stick(p[0], [-1, 0, 1], 0.035), { axis: 'x', step: 0.05, hue: 'persimmon', name: 'Value of x', label: { tex: 'x', prefer: 'n', r: 15 }, valueText: s => `x ${num(s.x)}, ${s.converges ? 'converges' : 'diverges'}` });
    }
  }));

  /* ---------- Slopes of an inverse ---------- */
  const MIRROR = {
    exp: { label: '$e^x$', say: 'e to the x', back: 'natural log', f: exp, d: exp, a: [-2.2, 1.1], domain: [-9, 9], keep: [0] },
    square: { label: '$x^2,\\ x \\ge 0$', say: 'x squared for x at least 0', back: 'square root', f: x => x * x, d: x => 2 * x, a: [0, 1.75], domain: [0, 9], keep: [0, 0.5, 1] },
    cubic: { label: '$\\tfrac{1}{3}x^3$', say: 'one third x cubed', back: 'cube root of 3x', f: x => x * x * x / 3, d: x => x * x, a: [-1.8, 2.05], domain: [-9, 9], keep: [-1, 0, 1] },
    sine: { label: '$\\sin x$', say: 'sine of x between minus and plus pi over 2', back: 'arcsine', f: sin, d: cos, a: [-PI / 2, PI / 2], domain: [-PI / 2, PI / 2], keep: [-PI / 2, 0, PI / 2] }
  };
  W.register(Object.assign(stage(410, 390), {
    id: 'calculus.inverse-tangent-slopes',
    title: 'A mirror turns slopes over',
    tags: ['calculus', 'derivatives', 'inverse functions'],
    params: {
      fn: { default: 'exp', options: Object.keys(MIRROR), label: 'Function' },
      a: { default: 0.6, min: -2.2, max: 2.05, step: 0.01, label: 'Input of f' }
    },
    derive(s) {
      const c = MIRROR[s.fn];
      const at = clamp(s.a, ...c.a);
      const slope = abs(c.d(at)) < 1e-6 ? 0 : c.d(at);
      return { at, out: c.f(at), slope, back: slope === 0 ? Infinity : 1 / slope };
    },
    controls: [{ type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: Object.keys(MIRROR).map(k => ({ value: k, label: MIRROR[k].label })) }],
    readout: [
      { label: 'Slope of $f$', value: s => num(s.slope), hue: 'cobalt' },
      { label: 'Slope of $f^{-1}$', value: s => (Number.isFinite(s.back) ? num(s.back) : 'vertical'), hue: 'iris' },
      { label: 'Product', value: s => (Number.isFinite(s.back) ? '1' : 'undefined') }
    ],
    describe: s => `The graph of ${MIRROR[s.fn].say} and its mirror image in the line y = x, the ${MIRROR[s.fn].back}. At (${num(s.at)}, ${num(s.out)}) the slope is ${num(s.slope)}. At the mirrored point (${num(s.out)}, ${num(s.at)}) the inverse has ${Number.isFinite(s.back) ? `slope ${num(s.back)}` : 'a vertical tangent'}.`,
    goals: {
      'both-one': { prompt: 'Find a point where both slopes are 1.', check: s => abs(s.slope - 1) < 0.02, solution: s => ({ a: { exp: 0, square: 0.5, cubic: s.a < 0 ? -1 : 1, sine: 0 }[s.fn] }) },
      'inverse-two': { prompt: 'Make the slope of the inverse equal to 2.', check: s => abs(s.back - 2) < 0.06, solution: s => ({ a: { exp: -0.69, square: 0.25, cubic: s.a < 0 ? -0.71 : 0.71, sine: s.a < 0 ? -1.05 : 1.05 }[s.fn] }) },
      vertical: { prompt: 'Give the inverse a vertical tangent.', check: s => s.slope === 0, solution: s => (s.fn === 'sine' ? { a: s.a < 0 ? -PI / 2 : PI / 2 } : s.fn === 'exp' ? { fn: 'sine', a: PI / 2 } : { a: 0 }) }
    },
    build(fig) {
      const mix = blend(fig, 'fn', Object.keys(MIRROR));
      const f = mix(k => MIRROR[k].f);
      const P = plot(fig, { box: whole, x: [-2.4, 3.3], y: [-2.4, 3.3], equal: true, pad: { l: 8, r: 8, t: 8, b: 8 } });
      P.frame({ step: [1, 1], xLabel: 'x', yLabel: 'y' });
      P.line(() => [0, 0, 1], { stroke: 'muted', width: 2, dash: '10 8' });
      P.label([2.55, 2.55], 'y = x', { prefer: 'se', r: 15, size: 'sm' });
      const along = s => { const [a, b] = MIRROR[s.fn].domain; const [lo, hi] = [Math.max(a, -7), Math.min(b, 7)]; return range(281).map(i => { const x = lerp(lo, hi, i / 280); return [x, f(x)]; }).filter(p => abs(p[1]) < 60); };
      const path = pts => `M${pts.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}`;
      [['iris', p => [p[1], p[0]]], ['cobalt', p => p]].forEach(([hue, turn]) => P.draw((s, { px }) => { const pts = along(s).map(p => px(...turn(p))); return { d: path(pts), hue, stroke: 'hue', width: 3.5, marks: pts }; }));
      P.line(s => [s.at, f(s.at), s.slope], { hue: 'cobalt', width: 2, opacity: 0.65, half: () => (fig.narrow ? 84 : 118) });
      P.line(s => [f(s.at), s.at, s.back], { hue: 'iris', width: 2, opacity: 0.65, half: () => (fig.narrow ? 84 : 118) });
      P.segment(s => [s.at, f(s.at)], s => [f(s.at), s.at], { stroke: 'muted', width: 2, dash: '2 6' });
      /* The same triangle twice. The mirror exchanges its legs. */
      const legs = s => { const k = 1 / Math.max(1, abs(s.slope)); return [k, k * s.slope]; };
      const corners = s => { const [u, v] = legs(s); const b = f(s.at); return [[s.at, b], [s.at + u, b], [s.at + u, b + v]]; };
      [p => p, p => [p[1], p[0]]].forEach((turn, i) => {
        P.draw((s, { px }) => {
          const [p, q, r] = corners(s).map(c => px(...turn(c)));
          return [
            { d: `${path([p, q, r])}Z`, hue: i ? 'iris' : 'cobalt', fill: 0.22, stroke: false },
            { d: path([p, q]), hue: 'teal', stroke: 'hue', width: 5.5, marks: [p, q] },
            { d: path([q, r]), hue: 'persimmon', stroke: 'hue', width: 5.5, marks: [q, r] }
          ];
        }, { key: true });
      });
      P.point(s => [f(s.at), s.at], { hue: 'iris', r: 8, label: { tex: 'f^{-1}', prefer: 'se', priority: 3 } });
      P.knob('a', s => [s.at, f(s.at)], (p, s) => {
        const c = MIRROR[s.fn];
        let best = [Infinity, s.at];
        for (let i = 0; i <= 300; i++) { const x = lerp(c.a[0], c.a[1], i / 300); const d = hypot(x - p[0], c.f(x) - p[1]); if (d < best[0]) best = [d, x]; }
        return stick(best[1], c.keep, 0.04);
      }, { step: 0.05, hue: 'cobalt', name: 'Point on the graph of f', label: { tex: 'f', prefer: 'nw', priority: 3 }, valueText: s => `x ${num(s.at)}, slope ${num(s.slope)}, inverse slope ${Number.isFinite(s.back) ? num(s.back) : 'vertical'}` });
    }
  }));

  /* ---------- A sequence and the band around its limit ---------- */
  /* `last` is the last index outside the band, from the formula of the gap, so rounding cannot move N. */
  const lastBelow = v => Math.max(0, floor(v + 1e-9));
  const SEQUENCES = {
    above: { tex: '1 + \\tfrac{2}{n}', say: '1 plus 2 over n', a: n => 1 + 2 / n, last: eps => lastBelow(2 / eps) },
    alternating: { tex: '1 + (-1)^n\\tfrac{2}{n}', say: '1 plus or minus 2 over n, with alternating signs', a: n => 1 + (n % 2 ? -2 : 2) / n, last: eps => lastBelow(2 / eps) },
    geometric: { tex: '1 - 2(0.8)^n', say: '1 minus 2 times 0.8 to the n', a: n => 1 - 2 * pow(0.8, n), last: eps => lastBelow(log(eps / 2) / log(0.8)) },
    swing: { tex: '1 + (-1)^n', say: '1 plus or minus 1, with alternating signs', a: n => (n % 2 ? 0 : 2), free: true, last: (eps, L) => (Math.max(abs(L), abs(2 - L)) < eps - 1e-9 ? 0 : Infinity) },
    climb: { tex: '\\tfrac{1}{2}\\ln n', say: 'half the natural log of n', a: n => log(n) / 2, free: true, last: () => Infinity }
  };
  W.register(Object.assign(stage(390, 372), {
    id: 'calculus.sequence-band',
    title: 'From some index on, every term stays in the band',
    tags: ['calculus', 'sequences', 'limits', 'convergence'],
    params: {
      seq: { default: 'above', options: Object.keys(SEQUENCES), label: 'Sequence' },
      eps: { default: 0.8, min: 0.02, max: 1.5, step: 0.02, label: 'Half-width epsilon of the band' },
      level: { default: 1, min: -0.5, max: 2.5, step: 0.05, label: 'Proposed limit for a sequence that does not settle' },
      pick: { default: false, label: 'Let the learner place N' },
      cut: { default: 1, min: 0, max: 180, step: 1, discrete: true, label: 'Index N placed by the learner' }
    },
    derive(s) {
      const c = SEQUENCES[s.seq];
      const L = c.free ? s.level : 1;
      const N = c.last(s.eps, L);
      const served = Number.isFinite(N);
      const reach = s.seq === 'climb' ? 1.4 * exp(2 * (L + s.eps)) : served ? 2 * N : 40;
      const shown = clamp(ceil(reach), 24, 180);
      const mark = s.pick ? Math.min(s.cut, shown) : N;
      return { L, N, served, shown, mark, fits: served && mark >= N, settles: !c.free };
    },
    controls: [
      { type: 'segmented', key: 'seq', label: 'Sequence', hideLabel: true, options: Object.keys(SEQUENCES).map(k => ({ value: k, label: `$${SEQUENCES[k].tex}$` })) },
      { type: 'toggle', key: 'pick', label: 'Place $N$ yourself' }
    ],
    readout: [
      { label: '$\\varepsilon$', value: s => num(s.eps), hue: 'teal' },
      { label: '$N$', value: s => (s.pick || s.served ? num(s.mark, 0) : 'none works'), hue: 'persimmon' },
      { label: 'Terms after $N$', value: s => (s.fits ? 'all inside' : 'some leave') }
    ],
    describe: s => `The first ${s.shown} terms of the sequence ${SEQUENCES[s.seq].say}. The band around ${num(s.L)} has half-width ${num(s.eps)}. ${s.pick
      ? `N is placed at ${s.mark}. ${s.fits ? 'Every later term lies inside the band.' : 'Some later terms lie outside the band.'}`
      : s.served ? (s.N ? `After N = ${s.N} every term lies inside the band.` : 'Every term lies inside the band.') : 'However far you go, more terms fall outside the band, so no N works.'}`,
    goals: {
      tight: { prompt: 'Narrow the band to $\\varepsilon = 0.1$ or less around a limit. Watch where $N$ moves.', check: s => s.settles && s.eps <= 0.1 + 1e-9 && s.fits,
        solution: s => Object.assign({ eps: 0.1 }, s.settles ? {} : { seq: 'above' }, s.pick ? { cut: 20 } : {}) },
      far: { prompt: 'Narrow the band until $N$ passes 30.', check: s => s.served && s.N > 30 && s.fits,
        solution: s => Object.assign({ eps: 0.06 }, s.seq === 'alternating' ? {} : { seq: 'above' }, s.pick ? { cut: 34 } : {}) },
      'no-index': { prompt: 'Choose the sequence that swings between 0 and 2, and find a band that no $N$ can serve.', check: s => s.seq === 'swing' && !s.served && s.eps < 0.8 - 1e-9, solution: { seq: 'swing', eps: 0.5 } },
      place: { prompt: 'Place $N$ yourself: with $\\varepsilon$ at 0.3 or less, no later term may leave the band.', check: s => s.pick && s.settles && s.eps <= 0.3 + 1e-9 && s.fits,
        solution: s => Object.assign({ pick: true, eps: 0.2, cut: 10 }, s.settles ? {} : { seq: 'above' }) }
    },
    build(fig) {
      const LOW = -1.4;
      const shown = fig.follow(s => s.shown, 'glide');
      const mark = fig.follow(s => (Number.isFinite(s.mark) ? s.mark : s.shown), 'snap');
      const P = plot(fig, { box: whole, x: () => [0, shown() + 0.5], y: [LOW, 3.3], pad: { l: 34, r: 54, t: 14, b: 32 } });
      P.frame({ originY: LOW, xLabel: 'n', grid: 'x' });
      const edge = (s, px) => { const m = P.map(s); return m.x[1] - px / m.sx; };
      const band = (from, opts) => P.polygon(s => { const a = from(s); const b = P.map(s).x[1]; return [[a, s.L - s.eps], [b, s.L - s.eps], [b, s.L + s.eps], [a, s.L + s.eps]]; }, Object.assign({ stroke: false, layer: 'fill' }, opts));
      band(() => 0, { hue: 'teal', fill: 0.12 });
      band(() => mark(), { hue: s => (s.fits ? 'teal' : 'rose'), fill: 0.26, show: s => s.pick || s.served, key: true });
      P.segment(s => [0, s.L], s => [P.map(s).x[1], s.L], { hue: 'teal', width: 2, dash: '3 6' });
      P.segment(() => [mark(), LOW], () => [mark(), 3.3], { hue: 'persimmon', width: 2.25, dash: '6 5', show: s => (s.pick || s.served) && s.mark > 0 });
      P.label(() => [mark(), 3.12], s => `N = ${s.mark}`, { hue: 'persimmon', prefer: 'e', r: 7, priority: 4, show: s => (s.pick || s.served) && s.mark > 0 });
      P.label(s => [P.map(s).x[1] / 2, 3.12], 'more terms leave, however far you go', { text: true, size: 'sm', hue: 'rose', prefer: 'c', show: s => !s.pick && !s.served, optional: true });
      P.dots(s => {
        const r = clamp(P.map(s).sx * 0.3, 2.1, 5.5);
        const { a } = SEQUENCES[s.seq];
        return range(Math.min(180, floor(shown()))).map(i => {
          const n = i + 1;
          const y = a(n);
          const inside = abs(y - s.L) < s.eps - 1e-9;
          const after = n > s.mark;
          return { x: n, y, r: inside && after ? r * 1.15 : r, hue: inside ? (after ? 'teal' : 'cobalt') : after || !s.served ? 'rose' : 'persimmon' };
        });
      });
      P.segment(s => [edge(s, 26), s.L], s => [edge(s, 26), s.L + s.eps], { hue: 'teal', width: 4, label: { tex: '\\varepsilon', size: 'lg', optional: true }, labelAt: 0.45, labelSide: 'right' });
      P.label(s => [edge(s, 26), s.L], 'L', { hue: 'teal', prefer: 's', r: 8, optional: true });
      P.knob('level', s => [edge(s, 78), s.L], p => p[1], { axis: 'y', step: 0.05, hue: 'iris', name: 'Proposed limit', valueText: s => num(s.level), show: s => !s.settles });
      P.knob('eps', s => [edge(s, 26), s.L + s.eps], (p, s) => p[1] - s.L, { axis: 'y', step: 0.02, hue: 'teal', name: 'Half-width of the band', valueText: s => `epsilon ${num(s.eps)}${s.served ? `, N ${s.N}` : ''}` });
      P.knob('cut', s => [s.mark, LOW], (p, s) => clamp(round(p[0]), 0, s.shown), { axis: 'x', snap: 1, step: 1, hue: 'persimmon', name: 'Index N', valueText: s => `N ${s.mark}, ${s.fits ? 'all later terms inside' : 'some later terms outside'}`, show: s => s.pick });
    }
  }));

  /* ---------- Area in polar coordinates ---------- */
  /* `F` is an antiderivative of (R^2 - r^2) / 2. `box` holds [x0, x1, y0, y1]. */
  const POLAR = {
    cardioid: { label: '$1 + \\cos\\theta$', say: 'the cardioid r = 1 plus cosine theta', R: t => 1 + cos(t), from: 0, to: TAU, F: t => 0.75 * t + sin(t) + sin(2 * t) / 8, box: [-0.6, 2.25, -1.45, 1.75] },
    petal: { label: '$2\\sin 2\\theta$', say: 'one petal of the rose r = 2 sine of 2 theta', R: t => 2 * sin(2 * t), from: 0, to: PI / 2, F: t => t - sin(4 * t) / 4, box: [-0.55, 1.95, -0.5, 1.95], turn: true },
    spiral: { label: '$\\theta/\\pi$', say: 'the spiral r = theta over pi', R: t => t / PI, from: 0, to: TAU, F: t => t * t * t / (6 * PI * PI), box: [-1.25, 2.2, -1.75, 0.85] },
    pair: { label: 'Between two', say: 'the region inside the circle r = 3 sine theta and outside the cardioid r = 1 plus sine theta', R: t => 3 * sin(t), r: t => 1 + sin(t), from: PI / 6, to: 5 * PI / 6, F: t => (3 * t - 2 * sin(2 * t) + 2 * cos(t)) / 2, box: [-2.1, 2.1, -0.45, 3.25], turn: true }
  };
  const inner = c => c.r || (() => 0);
  W.register(Object.assign(stage(400, 372), {
    id: 'calculus.polar-area',
    title: 'Thin sectors fill a polar curve',
    tags: ['calculus', 'integrals', 'polar coordinates', 'area'],
    params: {
      curve: { default: 'cardioid', options: Object.keys(POLAR), label: 'Polar curve' },
      n: { default: 5, min: 1, max: 96, step: 1, discrete: true, label: 'Number of sectors' },
      share: { default: 0.28, min: 0, max: 1, step: 0.005, label: 'Angle swept, as a fraction of its range' }
    },
    derive(s) {
      const c = POLAR[s.curve];
      const theta = lerp(c.from, c.to, s.share);
      const d = (theta - c.from) / s.n;
      const sum = range(s.n).reduce((q, i) => { const t = c.from + i * d; return q + (c.R(t) ** 2 - inner(c)(t) ** 2) * d / 2; }, 0);
      const exact = c.F(theta) - c.F(c.from);
      const whole = c.F(c.to) - c.F(c.from);
      return { theta, step: d, sum, exact, whole, part: exact / whole, miss: exact > 1e-9 ? abs(sum - exact) / exact : 0 };
    },
    controls: [
      { type: 'segmented', key: 'curve', label: 'Curve', hideLabel: true, options: Object.keys(POLAR).map(k => ({ value: k, label: POLAR[k].label })) },
      { type: 'slider', key: 'n', label: 'Sectors' }
    ],
    readout: [
      { label: '$\\theta$', value: s => num(s.theta), hue: 'persimmon' },
      { label: 'Sum of the sectors', value: s => num(s.sum, 3), hue: 'teal' },
      { label: 'Exact area', value: s => num(s.exact, 3), hue: 'cobalt' }
    ],
    describe: s => `A ray sweeps ${POLAR[s.curve].say} from angle ${num(POLAR[s.curve].from)} to angle ${num(s.theta)}. ${s.n === 1 ? 'One piece of a circle has' : `${s.n} circular ${POLAR[s.curve].r ? 'ring pieces' : 'sectors'} have`} area ${num(s.sum, 3)}. The exact area is ${num(s.exact, 3)}, which is ${num(100 * s.part, 0)} percent of the whole range.`,
    goals: {
      close: { prompt: 'Sweep past angle 1 and use enough sectors to bring their sum within 3% of the exact area.', check: s => s.theta > 1 && s.exact > 0.05 && s.miss < 0.03, solution: s => ({ share: Math.max(s.share, 0.7), n: 96 }) },
      half: { prompt: 'Stop the ray where it has covered half of the whole area.', goal: { state: 'part', near: 0.5, tolerance: 0.012 }, solution: s => ({ share: s.curve === 'spiral' ? 0.795 : 0.5 }) },
      between: { prompt: 'Choose the region between two curves and sweep all of it. Compare the area with $\\pi$.', check: s => s.curve === 'pair' && s.share > 0.99, solution: { curve: 'pair', share: 1 } }
    },
    build(fig) {
      const keys = Object.keys(POLAR);
      const mix = blend(fig, 'curve', keys);
      const R = mix(k => POLAR[k].R);
      const r = mix(k => inner(POLAR[k]));
      const span = followRange(fig, s => POLAR[s.curve].box);
      const from = fig.follow(s => POLAR[s.curve].from, 'glide');
      const P = plot(fig, { box: whole, x: () => span().slice(0, 2), y: () => span().slice(2), equal: true, pad: { l: 10, r: 10, t: 10, b: 10 } });
      const dir = (t, q) => [q * cos(t), q * sin(t)];
      const line = (px, f, a, b, k = 160) => range(k + 1).map(i => { const t = lerp(a, b, i / k); return px(...dir(t, f(t))); });
      const path = (pts, close) => `M${pts.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}${close ? 'Z' : ''}`;
      P.draw((s, { px }) => ({ d: [1, 2, 3, 4].map(q => path(line(px, () => q, 0, TAU, 90), true)).join(''), stroke: 'grid', width: 1.25 }), { layer: 'grid', quiet: true });
      P.frame({ grid: false, step: [1, 1], numbers: 'x' });
      P.draw((s, { px }) => {
        const a = from();
        const d = (s.theta - a) / s.n;
        if (d < 1e-6) return null;
        const thin = clamp(2.4 - s.n / 28, 0.6, 2);
        return range(s.n).map(i => {
          const t = a + i * d;
          const [q, p] = [R(t), r(t)];
          const k = Math.max(2, ceil(d * 24));
          return { d: path(line(px, () => q, t, t + d, k).concat(p > 1e-6 ? line(px, () => p, t + d, t, k) : [px(0, 0)]), true), hue: 'teal', fill: i % 2 ? 0.3 : 0.46, stroke: 'hue', width: thin };
        });
      }, { layer: 'fill', quiet: true });
      /* The whole curve is thin; the part already swept is bold. */
      [['iris', r, s => !!POLAR[s.curve].r], ['cobalt', R, () => true]].forEach(([hue, f, on]) => P.draw((s, { px }) => {
        if (!on(s)) return null;
        const rest = line(px, f, 0, TAU, 360);
        const swept = line(px, f, from(), s.theta);
        return [{ d: path(rest), hue, stroke: 'hue', width: 2, opacity: 0.45, marks: rest.filter((_, i) => i % 4 === 0) }, { d: path(swept), hue, stroke: 'hue', width: 3.75 }];
      }));
      const tip = s => dir(s.theta, Math.max(0.42, R(s.theta)));
      P.segment([0, 0], tip, { hue: 'persimmon', width: 3 });
      P.point([0, 0], { r: 4.5 });
      P.label(() => dir(1.25, R(1.25)), 'r = 3\\sin\\theta', { hue: 'cobalt', prefer: 'ne', show: s => s.curve === 'pair', optional: true });
      P.label(() => dir(-0.35, r(-0.35)), 'r = 1 + \\sin\\theta', { hue: 'iris', prefer: 'e', show: s => s.curve === 'pair', optional: true });
      P.knob('share', tip, (p, s) => {
        const c = POLAR[s.curve];
        /* The turn nearest to the present angle, so a full turn does not jump back to zero. */
        const turn = atan2(p[1], p[0]);
        const t = turn + TAU * round((s.theta - turn) / TAU);
        return (clamp(t, c.from, c.to) - c.from) / (c.to - c.from);
      }, { step: 0.01, hue: 'persimmon', name: 'Angle swept', label: { tex: '\\theta', size: 'lg' }, valueText: s => `angle ${num(s.theta)}, area ${num(s.exact, 3)}` });
    }
  }));

  /* ---------- Length of a curve from a chain of chords ---------- */
  /* Each curve runs over t from 0 to 1. `length(t)` is exact. */
  const ARCS = {
    quarter: { label: 'Quarter circle', say: 'a quarter circle of radius 2', at: t => [2 * sin(PI * t / 2), 2 * cos(PI * t / 2)], length: t => PI * t, box: [0, 2, 0, 2] },
    power: { label: '$y = \\tfrac{2}{3}x^{3/2}$', say: 'the curve y = two thirds x to the three halves', at: t => [3 * t, 2 / 3 * pow(3 * t, 1.5)], length: t => 2 / 3 * (pow(1 + 3 * t, 1.5) - 1), box: [0, 3, 0, 3.47] },
    line: { label: '$y = x$', say: 'the straight line y = x', at: t => [2 * t, 2 * t], length: t => 2 * Math.SQRT2 * t, box: [0, 2, 0, 2] }
  };
  const jointsOf = (at, s) => range(s.n + 1).map(i => at(s.end * i / s.n));
  /* Corners of the chain. A staircase goes across first, then up or down. */
  const linksOf = (at, s) => {
    const joints = jointsOf(at, s);
    return s.mode === 'chords' ? joints : [].concat(...joints.map((p, i) => (i ? [[p[0], joints[i - 1][1]], p] : [p])));
  };
  const chainLength = points => points.reduce((sum, p, i) => (i ? sum + hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0), 0);
  /* The farthest that the chain strays from the curve. */
  function strays(s) {
    const { at } = ARCS[s.curve];
    const joints = jointsOf(at, s);
    let most = 0;
    range(s.n).forEach(i => {
      const [p, q] = [joints[i], joints[i + 1]];
      const tests = s.mode === 'stairs' ? [[q[0], p[1]]] : range(7).map(k => [lerp(p[0], q[0], (k + 1) / 8), lerp(p[1], q[1], (k + 1) / 8)]);
      tests.forEach(c => {
        let [a, b] = [s.end * i / s.n, s.end * (i + 1) / s.n];
        const d = t => { const u = at(t); return hypot(u[0] - c[0], u[1] - c[1]); };
        for (let k = 0; k < 24; k++) { const [m1, m2] = [a + (b - a) / 3, b - (b - a) / 3]; if (d(m1) < d(m2)) b = m2; else a = m1; }
        most = Math.max(most, d((a + b) / 2));
      });
    });
    return most;
  }
  W.register(Object.assign(stage(430, 392), {
    id: 'calculus.arc-length',
    title: 'Measure a curve with straight pieces',
    tags: ['calculus', 'integrals', 'arc length', 'limits'],
    params: {
      curve: { default: 'quarter', options: Object.keys(ARCS), label: 'Curve' },
      mode: { default: 'chords', options: ['chords', 'stairs'], label: 'Kind of chain' },
      n: { default: 2, min: 1, max: 64, step: 1, discrete: true, label: 'Number of pieces' },
      end: { default: 1, min: 0.1, max: 1, step: 0.01, label: 'End of the curve, as a fraction of its range' }
    },
    derive(s) {
      const c = ARCS[s.curve];
      const total = chainLength(linksOf(c.at, s));
      const exact = c.length(s.end);
      return { total, exact, error: total - exact, stray: strays(s), endX: c.at(s.end)[0] };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Chain', hideLabel: true, options: [{ value: 'chords', label: 'Chords' }, { value: 'stairs', label: 'Staircase' }], animate: null },
      { type: 'slider', key: 'n', label: 'Pieces' },
      { type: 'button', id: 'double', label: 'Double the pieces', set: s => ({ n: s.n >= 64 ? 1 : Math.min(64, 2 * s.n) }) },
      { type: 'segmented', key: 'curve', label: 'Curve', hideLabel: true, options: Object.keys(ARCS).map(k => ({ value: k, label: ARCS[k].label })) }
    ],
    readout: [
      { label: 'Chain', value: s => num(s.total, 3), hue: 'persimmon' },
      { label: 'Curve', value: s => num(s.exact, 3), hue: 'cobalt' },
      { label: 'Widest gap between them', value: s => num(s.stray, 3) }
    ],
    describe: s => `A chain of ${s.n} ${s.mode === 'stairs' ? (s.n === 1 ? 'step' : 'steps') : s.n === 1 ? 'chord' : 'chords'} along ${ARCS[s.curve].say}. The chain is ${num(s.total, 3)} long and the curve is ${num(s.exact, 3)} long. The chain strays from the curve by at most ${num(s.stray, 3)}. ${s.mode === 'stairs'
      ? 'More steps bring the staircase closer, but its length does not change.' : s.curve === 'line' ? 'One chord already gives the exact length.' : 'More chords bring the total closer to the length of the curve.'}`,
    goals: {
      settle: { prompt: 'Use enough chords to come within 0.01 of the length of the quarter circle.', check: s => s.mode === 'chords' && s.curve === 'quarter' && s.end > 0.95 && abs(s.error) < 0.01, solution: { curve: 'quarter', mode: 'chords', end: 1, n: 8 } },
      stairs: { prompt: 'Switch to the staircase and refine it to 32 steps or more. Compare the two lengths.', check: s => s.mode === 'stairs' && s.n >= 32, solution: { mode: 'stairs', n: 32 } },
      two: { prompt: 'Move the end point until the curve is 2 units long.', goal: { state: 'exact', near: 2, tolerance: 0.025 }, solution: s => ({ end: { quarter: 0.64, power: 0.51, line: 0.71 }[s.curve] }) }
    },
    build(fig) {
      const BAR = 92;
      const mix = blend(fig, 'curve', Object.keys(ARCS));
      const [spotX, spotY] = [0, 1].map(k => mix(c => t => ARCS[c].at(t)[k]));
      const spot = t => [spotX(t), spotY(t)];
      const span = followRange(fig, s => ARCS[s.curve].box);
      const P = plot(fig, { box: (w, h) => [0, BAR, w, h], x: () => span().slice(0, 2), y: () => span().slice(2), equal: true, pad: { l: 34, r: 26, t: 22, b: 30 } });
      const hue = 'persimmon';
      const path = pts => `M${pts.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}`;
      P.frame({ step: [1, 1], xLabel: 'x' });
      P.draw((s, { px }) => {
        const [all, part] = [1, s.end].map(e => range(121).map(i => px(...spot(e * i / 120))));
        return [{ d: path(all), hue: 'cobalt', stroke: 'hue', width: 2, opacity: 0.4 }, { d: path(part), hue: 'cobalt', stroke: 'soft', width: 13 }, { d: path(part), hue: 'cobalt', stroke: 'hue', width: 3.25, marks: part.filter((_, i) => i % 3 === 0) }];
      });
      P.draw((s, { px }) => { const pts = linksOf(spot, s).map(p => px(...p)); return { d: path(pts), hue, stroke: 'hue', width: 3, marks: pts }; });
      P.dots(s => (s.n > 24 ? [] : jointsOf(spot, s).map(p => ({ x: p[0], y: p[1], r: s.n > 12 ? 3 : 4.5, hue }))));

      /* The chain and the curve pulled straight, on one scale. */
      const START = 62;
      const scale = () => (fig.width - START - 14) / (span()[1] - span()[0] + span()[3] - span()[2]);
      const bar = (y, length, opts) => fig.polygon(s => { const b = START + length(s) * scale(); return [[START, y], [b, y], [b, y + 22], [START, y + 22]]; }, Object.assign({ stroke: 'ink', width: 2, fill: 'solid' }, opts));
      bar(48, s => chainLength(linksOf(spot, s)), { hue, key: true });
      bar(14, s => s.exact, { hue: 'cobalt' });
      fig.custom(ctx => {
        const s = ctx.state;
        if (s.n > 24) return [];
        const pts = linksOf(spot, s);
        let far = 0;
        const d = pts.slice(1, -1).map((p, i) => { far += hypot(p[0] - pts[i][0], p[1] - pts[i][1]); const [x, y] = ctx.px([START + far * scale(), 70]); return `M${x.toFixed(2)} ${y.toFixed(2)}v22`; }).join('');
        return d ? ctx.el('path', { d, stroke: 'paper', width: 1.75 }) : [];
      }, { layer: 'front' });
      fig.segment(s => [START + s.exact * scale(), 8], s => [START + s.exact * scale(), 78], { stroke: 'ink', width: 2, dash: '3 4', layer: 'front' });
      fig.label([START, 59], 'chain', { text: true, size: 'sm', prefer: 'w', r: 8, pin: true, hue });
      fig.label([START, 25], 'curve', { text: true, size: 'sm', prefer: 'w', r: 8, pin: true, hue: 'cobalt' });
      P.knob('end', s => spot(s.end), (p, s) => {
        let best = [Infinity, s.end];
        for (let i = 10; i <= 100; i++) { const q = ARCS[s.curve].at(i / 100); const d = hypot(q[0] - p[0], q[1] - p[1]); if (d < best[0]) best = [d, i / 100]; }
        return best[1];
      }, { step: 0.01, hue: 'cobalt', name: 'End of the curve', valueText: s => `x ${num(s.endX)}, length ${num(s.exact, 3)}` });
    }
  }));

  /* ---------- Halve the interval, keep the sign change ---------- */
  const HALVED = {
    square: { label: '$x^2 - 2$', say: 'x squared minus 2', f: x => x * x - 2, y: [-2.9, 7.4], near: [1, 2] },
    cosine: { label: '$\\cos x - x$', say: 'cosine x minus x', f: x => cos(x) - x, y: [-4.5, 1.7], near: [0, 1] },
    cubic: { label: '$\\tfrac{1}{3}x^3 - x - 1$', say: 'one third x cubed minus x minus 1', f: x => x * x * x / 3 - x - 1, y: [-2.5, 5.5], near: [2, 3] },
    jump: { label: 'With a jump', say: 'a function that jumps from below zero to above zero at x = 1.7', f: x => (x < 1.7 ? x / 2 - 1.6 : x / 2 + 0.3), y: [-2.2, 2.4], near: [1, 2] }
  };
  const HALVINGS = 12;
  /* The interval left after a path such as 'LRR': L keeps the left half, R the right half. */
  function halved(s) {
    let [lo, hi] = [Math.min(s.a, s.b), Math.max(s.a, s.b)];
    for (const side of String(s.path).slice(0, HALVINGS)) { const m = (lo + hi) / 2; if (side === 'L') hi = m; else lo = m; }
    return [lo, hi];
  }
  /* The state after halving until the interval is shorter than `limit`. It goes on from the present interval when that one shows a sign change. */
  function halveTo(s, fn, limit) {
    const start = s.fn === fn && s.changes ? { path: s.path } : { a: 0, b: 3, path: '' };
    const { f } = HALVED[fn];
    for (let i = 0; i < HALVINGS; i++) {
      const [lo, hi] = halved(Object.assign({}, s, start));
      if (hi - lo < limit) break;
      start.path += (f(lo) > 0) === (f((lo + hi) / 2) > 0) ? 'R' : 'L';
    }
    return s.fn === fn ? start : Object.assign({ fn }, start);
  }
  W.register({
    id: 'calculus.interval-halving',
    title: 'Halve the interval and keep the root',
    tags: ['calculus', 'continuity', 'intermediate value theorem', 'bisection'],
    view: w => ({ x: [0, w], y: [0, w < 480 ? 452 : 352] }), equal: true, pad: 0, minHeight: 640, maxHeight: 900, height: w => (w < 480 ? 452 : 352),
    params: {
      fn: { default: 'square', options: Object.keys(HALVED), label: 'Function' },
      a: { default: 0, min: 0, max: 3, step: 0.1, label: 'Left end of the first interval' },
      b: { default: 3, min: 0, max: 3, step: 0.1, label: 'Right end of the first interval' },
      path: { default: '', label: 'Halves kept so far, L or R for each step' },
      verdict: { default: true, label: 'Name the half where the sign changes' }
    },
    derive(s) {
      const { f } = HALVED[s.fn];
      const [lo, hi] = halved(s);
      const mid = (lo + hi) / 2;
      const plus = x => f(x) > 0;
      const changes = hi > lo && plus(lo) !== plus(hi);
      return { lo, hi, mid, width: hi - lo, steps: String(s.path).slice(0, HALVINGS).length, changes, atMid: f(mid), side: !changes ? '' : plus(lo) === plus(mid) ? 'R' : 'L' };
    },
    controls: [
      { type: 'button', id: 'halve', label: 'Halve and keep the sign change', primary: true, set: s => ({ path: s.path + s.side }), disabled: s => !s.changes || s.steps >= HALVINGS },
      { type: 'button', id: 'back', label: 'Step back', set: s => ({ path: s.path.slice(0, -1) }), disabled: s => !s.steps },
      { type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: Object.keys(HALVED).map(k => ({ value: k, label: HALVED[k].label })) }
    ],
    readout: [
      { label: 'Interval', value: s => `${num(s.lo, 3)} to ${num(s.hi, 3)}`, hue: 'iris' },
      { label: 'Length', value: s => num(s.width, 4) },
      { label: 'Halvings', value: s => String(s.steps) }
    ],
    describe: s => `The graph of ${HALVED[s.fn].say}. After ${s.steps} halvings the interval runs from ${num(s.lo, 4)} to ${num(s.hi, 4)}. The function is ${HALVED[s.fn].f(s.lo) > 0 ? 'positive' : 'negative'} at the left end, ${s.atMid > 0 ? 'positive' : 'negative'} in the middle, and ${HALVED[s.fn].f(s.hi) > 0 ? 'positive' : 'negative'} at the right end. ${!s.changes
      ? 'Both ends have the same sign, so a root here is not guaranteed.' : s.fn === 'jump' ? 'The sign changes, but the function jumps over zero, so there is no root.' : 'The sign changes and the function is continuous, so a root lies inside.'}`,
    goals: {
      tenth: { prompt: 'With a continuous function, halve until the interval is shorter than 0.1 and still shows a sign change.', check: s => s.fn !== 'jump' && s.changes && s.width < 0.1, solution: s => halveTo(s, s.fn === 'jump' ? 'square' : s.fn, 0.1) },
      ends: { prompt: 'Before you halve, drag the ends to an interval of length 1 or less with a sign change.', check: s => s.steps === 0 && s.changes && s.width <= 1 + 1e-9, solution: s => ({ path: '', a: HALVED[s.fn].near[0], b: HALVED[s.fn].near[1] }) },
      jump: { prompt: 'Choose the function with a jump and halve until the interval is shorter than 0.1. Look for a zero inside.', check: s => s.fn === 'jump' && s.changes && s.width < 0.1, solution: s => halveTo(s, 'jump', 0.1) }
    },
    build(fig) {
      const f = blend(fig, 'fn', Object.keys(HALVED))(k => HALVED[k].f);
      const [main, side] = sideBySide(0.46, 0.42);
      const STRIP = 52;
      const ySpan = followRange(fig, s => HALVED[s.fn].y);
      const near = followRange(fig, s => [s.lo, Math.max(s.hi, s.lo + 1e-4)]);
      const lens = followRange(fig, s => {
        const g = HALVED[s.fn].f;
        const all = range(21).map(i => g(lerp(s.lo, s.hi, i / 20))).concat(0);
        const [low, high] = [Math.min(...all), Math.max(...all)];
        const room = (high - low || 1) * 0.16;
        return [low - room, high + room];
      });
      const mark = v => (v > 0 ? '+' : '−');
      const tone = v => (v > 0 ? 'teal' : 'persimmon');
      const P = plot(fig, { box: main, x: [0, 3], y: ySpan, pad: { l: 20, r: 20, t: 14, b: 18 } });
      const Q = plot(fig, { box: (w, h, narrow) => { const [l, b, r, t] = side(w, h, narrow); return [l, b + STRIP, r, t]; }, x: near, y: lens, pad: { l: 22, r: 22, t: 34, b: 28 } });
      P.frame({ xLabel: 'x', step: [1], numbers: 'x' });
      P.draw((s, { X, m, Y }) => ({ d: `M${X(s.lo)} ${Y(m.y[0])}V${Y(m.y[1])}H${Math.max(X(s.hi), X(s.lo) + 1.5)}V${Y(m.y[0])}Z`, hue: s.changes ? 'iris' : 'muted', fill: 0.24, stroke: 'hue', width: 1.75 }), { layer: 'fill', quiet: true });
      P.curve((x, s) => (x < -1e-9 || x > 3 + 1e-9 ? NaN : f(x, s)), { hue: 'cobalt' });
      [['a', s => s.lo], ['b', s => s.hi]].forEach(([key, at]) => {
        const lower = s => (key === 'a') === (s.a <= s.b);
        const place = s => (s.path ? at(s) : s[key]);
        P.point(s => [place(s), f(place(s))], { hue: s => tone(f(place(s))), r: 5.5, show: s => s.width > 0.12 });
        P.knob(key, s => [s[key], 0], p => clamp(p[0], 0, 3), { axis: 'x', snap: 0.1, step: 0.1, hue: 'iris', name: key === 'a' ? 'First end of the interval' : 'Second end of the interval', valueText: s => `${num(s[key], 1)}, function ${HALVED[s.fn].f(s[key]) > 0 ? 'positive' : 'negative'}`, show: s => !s.path,
          label: { tex: s => mark(HALVED[s.fn].f(s[key])), text: true, size: 'lg', prefer: s => (lower(s) ? 'nw' : 'ne'), hue: 'ink', priority: 4 } });
      });

      /* The lens stretches the present interval over the whole width. */
      Q.frame({ grid: false, yAxis: false, numbers: false, title: s => (s.steps ? `magnified ${num(3 / Math.max(s.width, 1e-9), 0)} times` : 'magnified') });
      Q.draw((s, { X, m, Y }) => ({ d: `M${X(s.mid)} ${Y(m.y[1])}V${Y(m.y[0]) - 26}`, stroke: 'ink', width: 2, dash: '4 5' }), { quiet: true });
      Q.curve((x, s) => f(x, s), { hue: 'cobalt', width: 3.5 });
      [['lo', 'n'], ['mid', 'ne'], ['hi', 'n']].forEach(([key, prefer]) => {
        Q.point(s => [s[key], f(s[key])], { hue: s => tone(HALVED[s.fn].f(s[key])), r: 7, key: true, label: { tex: s => mark(HALVED[s.fn].f(s[key])), text: true, size: 'lg', prefer, optional: true, hue: s => tone(HALVED[s.fn].f(s[key])) } });
      });
      [['lo', 'ne', -20], ['mid', 'n', 0], ['hi', 'nw', 20]].forEach(([key, prefer, dx]) => fig.label(s => { const m = Q.map(s); return [m.X(s[key]) + dx, m.b + 5]; }, s => num(s[key], s.steps > 5 ? 4 : s.steps > 2 ? 3 : 2), { text: true, size: 'sm', prefer, r: 0, pin: true, priority: 5 }));
      ['L', 'R'].forEach((key, i) => {
        const box = s => { const [l, b, r] = side(fig.width, fig.height, fig.narrow); const c = (l + r) / 2; return i ? [c + 3, b + 3, r - 3, b + STRIP - 5] : [l + 3, b + 3, c - 3, b + STRIP - 5]; };
        const mine = s => s.side === key;
        const lit = s => mine(s) || !s.verdict;
        const half = `Keep the ${i ? 'right' : 'left'} half`;
        fig.rect(s => box(s).slice(0, 2), s => box(s)[2] - box(s)[0], s => box(s)[3] - box(s)[1], { round: 12, hue: s => (lit(s) ? 'iris' : 'muted'), fill: s => (lit(s) ? 0.22 : 0.06), stroke: 'hue', width: 2.25 })
          .onPress((s, g) => { if (s.steps < HALVINGS && s.width > 0) g.set({ path: s.path + key }, { source: 'learner', animate: 'glide' }); }, { label: s => (s.verdict ? `${half}: ${mine(s) ? 'the sign changes' : 'both ends have the same sign'}` : half) });
        fig.label(s => { const [x0, y0, x1, y1] = box(s); return [(x0 + x1) / 2, (y0 + y1) / 2]; }, s => (!s.verdict ? half : mine(s) ? 'sign change' : 'same sign'), { text: true, size: 'sm', prefer: 'c', pin: true, hue: s => (lit(s) ? 'iris' : 'ink') });
      });
      /* A new function starts from the first interval again, unless a lesson set the state. */
      let last = fig.target.fn;
      fig.on('change', (s, info) => {
        if (s.fn === last) return;
        last = s.fn;
        if (info.source === 'learner') fig.set({ path: '', a: 0, b: 3 }, { animate: 'glide', source: 'learner' });
      });
    }
  });

  /* ---------- A rectangle whose sides change at set rates ---------- */
  const signedText = (v, digits = 2) => { const t = num(v, digits); return t.startsWith('−') || Number(v.toFixed(digits)) === 0 ? t : `+${t}`; };
  W.register(Object.assign(stage(452, 392), {
    id: 'calculus.shrinking-rectangle',
    title: 'A rectangle whose sides move',
    tags: ['calculus', 'derivatives', 'product rule', 'related rates'],
    params: {
      x: { default: 4, min: 1.5, max: 5, step: 0.1, label: 'Width x' },
      y: { default: 3, min: 1.4, max: 3.4, step: 0.1, label: 'Height y' },
      rx: { default: 1, min: -1.4, max: 1.4, step: 0.1, label: 'Rate of the width' },
      ry: { default: -0.5, min: -1.2, max: 1.2, step: 0.1, label: 'Rate of the height' },
      dt: { default: 1, min: 0.01, max: 1, step: 0.01, label: 'Time step' }
    },
    derive(s) {
      const [dx, dy] = [s.rx * s.dt, s.ry * s.dt];
      const [side, top, corner] = [dx * s.y, dy * s.x, dx * dy];
      const change = side + top + corner;
      return { dx, dy, side, top, corner, change, mean: change / s.dt, rate: s.rx * s.y + s.ry * s.x };
    },
    controls: [{ type: 'slider', key: 'dt', label: 'Time step $\\Delta t$' }],
    readout: [
      { label: '$\\Delta A / \\Delta t$', value: s => signedText(s.mean, 3), hue: 'cobalt' },
      { label: "$x'y + xy'$", value: s => signedText(s.rate, 3) }
    ],
    describe: s => `A rectangle ${num(s.x)} wide and ${num(s.y)} high. Its width changes at the rate ${num(s.rx)} and its height at the rate ${num(s.ry)}. In a time step of ${num(s.dt)} the side strip changes the area by ${num(s.side, 3)}, the top strip by ${num(s.top, 3)}, and the corner by ${num(s.corner, 3)}. The area changes at an average rate of ${num(s.mean, 3)}. The rate at the first instant is ${num(s.rate, 3)}.`,
    goals: {
      limit: { prompt: "Shrink the time step until $\\Delta A / \\Delta t$ is within 0.02 of $x'y + xy'$.", check: s => abs(s.rx * s.ry) > 0.05 && abs(s.mean - s.rate) <= 0.02 + 1e-9,
        solution: s => Object.assign({ dt: 0.01 }, abs(s.rx * s.ry) > 0.05 ? {} : { rx: 1, ry: -0.5 }) },
      steady: { prompt: 'Let both sides move, but keep the area steady at the first instant.', check: s => abs(s.rx) > 0.15 && abs(s.ry) > 0.15 && abs(s.rate) < 0.04,
        solution: s => { const k = Math.min(0.8, 1.2 * s.x / s.y); return { rx: k, ry: -k * s.y / s.x }; } },
      shrink: { prompt: 'Let both sides shrink so that the area falls at the rate 6.', check: s => s.rx < -0.05 && s.ry < -0.05 && abs(s.rate + 6) < 0.08,
        solution: s => (s.x >= 2.5 && s.y >= 2.2 ? { rx: -3 / s.y, ry: -3 / s.x } : { x: 4, y: 3, rx: -1, ry: -0.75 }) }
    },
    build(fig) {
      const PANEL = 116;
      const P = plot(fig, { box: (w, h) => [0, PANEL, w, h], x: [0, 6.5], y: [0, 4.65], equal: true, pad: { l: 54, r: 12, t: 12, b: 40 }, padFor: narrow => (narrow ? { l: 60 } : null) });
      const block = (corners, opts) => P.polygon(s => { const [x0, y0, x1, y1] = corners(s); return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }, opts);
      const roomy = (s, w, h) => { const m = P.map(s); return abs(w) * m.sx > 40 && abs(h) * m.sy > 21; };
      block(s => [0, 0, s.x, s.y], { hue: 'cobalt', fill: 'soft', stroke: 'hue', width: 2, dash: '7 5' });
      /* A gain is a plain wash outside the old rectangle; a loss is hatched inside it. */
      const strip = (corners, hue, value) => {
        block(corners, { hue, fill: 0.36, stroke: false, show: s => abs(value(s)) > 1e-9 });
        block(corners, { hue, fill: 'hatch', stroke: false, show: s => value(s) < -1e-9 });
        block(corners, { hue, fill: false, stroke: 'hue', width: 2, show: s => abs(value(s)) > 1e-9, key: true });
      };
      strip(s => [s.x, 0, s.x + s.dx, s.y], 'persimmon', s => s.dx);
      strip(s => [0, s.y, s.x, s.y + s.dy], 'teal', s => s.dy);
      block(s => [s.x, s.y, s.x + s.dx, s.y + s.dy], { hue: 'iris', fill: 'solid', stroke: 'hue', width: 1.5, show: s => abs(s.corner) > 1e-9, key: true });
      block(s => [0, 0, s.x + s.dx, s.y + s.dy], { stroke: 'ink', fill: false, width: 3 });
      P.label(s => [s.x + s.dx / 2, s.y * 0.2], s => signedText(s.side), { text: true, size: 'sm', prefer: 'c', pin: true, hue: 'persimmon', halo: true, show: s => roomy(s, s.dx, s.y) });
      P.label(s => [s.x * 0.2, s.y + s.dy / 2], s => signedText(s.top), { text: true, size: 'sm', prefer: 'c', pin: true, hue: 'teal', halo: true, show: s => roomy(s, s.x, s.dy) });
      fig.brace(s => P.at([s.x, 0])(s), s => P.at([0, 0])(s), s => `x = ${short(s.x)}`, { hue: 'cobalt' });
      fig.brace(s => P.at([0, 0])(s), s => P.at([0, s.y])(s), fig.narrow ? s => short(s.y) : s => `y = ${short(s.y)}`, { hue: 'cobalt' });
      /* Each arrow is the distance that its side covers in one unit of time. */
      const arrow = (from, to, hue, rate) => fig.vector(s => P.at(from(s))(s), s => P.at(to(s))(s), { hue, width: 4, show: s => abs(rate(s)) > 0.05 });
      const [sideTip, topTip] = [s => [s.x + s.rx, s.y * 0.55], s => [s.x * 0.55, s.y + s.ry]];
      arrow(s => [s.x, s.y * 0.55], sideTip, 'persimmon', s => s.rx);
      arrow(s => [s.x * 0.55, s.y], topTip, 'teal', s => s.ry);

      /* The same three parts divided by the time step: two hold still while the corner vanishes. */
      const ROWS = [['persimmon', "x'y", s => s.rx * s.y], ['teal', "xy'", s => s.ry * s.x], ['iris', "x'y'\\,\\Delta t", s => s.rx * s.ry * s.dt]];
      const zero = () => (fig.width + 60) / 2;
      const unit = () => (fig.width - 60 - 108) / 2 / 6.4;
      ROWS.forEach(([hue, tex, value], i) => {
        const y = 62 - i * 26;
        fig.polygon(s => { const b = zero() + value(s) * unit(); return [[zero(), y], [b, y], [b, y + 18], [zero(), y + 18]]; }, { hue, fill: 'solid', stroke: 'ink', width: 1.75, show: s => abs(value(s)) * unit() > 0.6 });
        fig.label([12, y + 9], tex, { hue, prefer: 'e', r: 0, pin: true });
        fig.label(s => [zero() + value(s) * unit(), y + 9], s => signedText(value(s)), { text: true, size: 'sm', prefer: s => (value(s) < 0 ? 'w' : 'e'), r: 7, pin: true, hue });
      });
      fig.segment(() => [zero(), 6], () => [zero(), 86], { stroke: 'ink', width: 2 });
      fig.label([12, 100], 'Change of the area per unit of time', { text: true, size: 'sm', prefer: 'e', r: 0, pin: true });

      P.knob('x', s => [s.x, s.y], p => p[0], { to: (p, s) => { const q = P.inv(p, s); return { x: round(q[0] * 10) / 10, y: round(q[1] * 10) / 10 }; }, step: 5, hue: 'cobalt', name: 'Corner of the rectangle', valueText: s => `width ${num(s.x)}, height ${num(s.y)}` });
      P.knob('rx', sideTip, (p, s) => p[0] - s.x, { axis: 'x', snap: 0.1, step: 0.1, hue: 'persimmon', name: 'Rate of the width', label: { tex: "x'", prefer: 's' }, valueText: s => num(s.rx) });
      P.knob('ry', topTip, (p, s) => p[1] - s.y, { axis: 'y', snap: 0.1, step: 0.1, hue: 'teal', name: 'Rate of the height', label: { tex: "y'", prefer: 'w' }, valueText: s => num(s.ry) });
    }
  }));

})(typeof window !== 'undefined' ? window : globalThis);
