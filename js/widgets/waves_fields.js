/* 2D widgets for waves, fields, and mathematical methods: see docs/widget-sdk.md.
   FieldMath holds the pure functions. Figures are pixel stages that hold one or two plots,
   because most ideas here link a picture in space with a spectrum, a plane, or a history. */
(function (root) {
  'use strict';

  const { PI, abs, sin, cos, exp, log, sqrt, hypot, floor, ceil, round, pow, atan2, asin } = Math;
  const TAU = 2 * PI;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = n => Array.from({ length: n }, (_, i) => i);

  /* ---------- General numerics ---------- */
  function simpson(f, a, b, n = 400) {
    const m = n + (n % 2);
    const h = (b - a) / m;
    let sum = f(a) + f(b);
    for (let i = 1; i < m; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
    return sum * h / 3;
  }
  function bisect(f, a, b) {
    let fa = f(a);
    for (let i = 0; i < 80; i++) {
      const m = (a + b) / 2;
      const fm = f(m);
      if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m;
    }
    return (a + b) / 2;
  }
  /* One classical Runge-Kutta step for a system y' = f(t, y). */
  function rk4(f, t, y, h) {
    const move = (k, c) => y.map((v, i) => v + c * k[i]);
    const k1 = f(t, y);
    const k2 = f(t + h / 2, move(k1, h / 2));
    const k3 = f(t + h / 2, move(k2, h / 2));
    const k4 = f(t + h, move(k3, h));
    return y.map((v, i) => v + h * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6);
  }

  /* ---------- Complex numbers as pairs ---------- */
  const C = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div(a, b) { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
    exp: a => [exp(a[0]) * cos(a[1]), exp(a[0]) * sin(a[1])]
  };
  /* Integral of f around a circle. The trapezoid rule converges geometrically for a function analytic near it. */
  function circleIntegral(f, center, radius, n = 512) {
    let sum = [0, 0];
    for (let i = 0; i < n; i++) {
      const u = [radius * cos(TAU * i / n), radius * sin(TAU * i / n)];
      sum = C.add(sum, C.mul(f(C.add(center, u)), [-u[1], u[0]]));
    }
    return [sum[0] * TAU / n, sum[1] * TAU / n];
  }

  /* ---------- Special functions ---------- */
  const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function gamma(x) {
    if (x <= 0 && x === floor(x)) return NaN;
    if (x < 0.5) return PI / (sin(PI * x) * gamma(1 - x));
    const z = x - 1;
    let a = LANCZOS[0];
    for (let i = 1; i < 9; i++) a += LANCZOS[i] / (z + i);
    const t = z + 7.5;
    return sqrt(TAU) * pow(t, (z + 0.5) / 2) * exp(-t) * pow(t, (z + 0.5) / 2) * a;
  }
  /* Integer order. The integrand is periodic, so equal steps reach rounding error once n passes |x| + order. */
  function besselJ(order, x) {
    const n = ceil(abs(x)) + order + 32;
    let sum = 0;
    for (let i = 0; i < n; i++) { const a = TAU * i / n; sum += cos(order * a - x * sin(a)); }
    return sum / n;
  }
  const zeroStore = new Map();
  /* The m-th positive zero of J_order, m = 1, 2, ... Neighboring zeros are more than 3 apart, so a step of 0.4 finds each one. */
  function besselZero(order, m) {
    const key = `${order}|${m}`;
    if (zeroStore.has(key)) return zeroStore.get(key);
    let x = Math.max(order, 0.5);
    let y = besselJ(order, x);
    let found = 0;
    for (;;) {
      const x1 = x + 0.4;
      const y1 = besselJ(order, x1);
      if (y * y1 < 0) {
        found += 1;
        if (found === m) { const z = bisect(q => besselJ(order, q), x, x1); zeroStore.set(key, z); return z; }
      }
      x = x1;
      y = y1;
    }
  }
  function legendre(l, x) {
    let a = 1;
    let b = x;
    if (l === 0) return a;
    for (let n = 1; n < l; n++) [a, b] = [b, ((2 * n + 1) * x * b - n * a) / (n + 1)];
    return b;
  }
  function legendreZeros(l) {
    const out = [];
    const n = 60 * Math.max(1, l) + 1;
    for (let i = 0; i < n; i++) {
      const a = -cos(PI * i / n);
      const b = -cos(PI * (i + 1) / n);
      if (legendre(l, a) * legendre(l, b) < 0) out.push(bisect(x => legendre(l, x), a, b));
    }
    return out;
  }
  /* Complete elliptic integral of the first kind with modulus k, by the arithmetic-geometric mean. */
  function ellipticK(k) {
    if (abs(k) >= 1) return Infinity;
    let a = 1;
    let b = sqrt((1 - k) * (1 + k));
    for (let i = 0; i < 40 && abs(a - b) > 1e-16 * a; i++) [a, b] = [(a + b) / 2, sqrt(a * b)];
    return PI / (2 * a);
  }
  /* Jacobi functions [sn, cn, dn] with modulus k, by the descending chain of the same mean. */
  function jacobi(u, k) {
    const a = [1];
    const c = [k];
    let b = sqrt((1 - k) * (1 + k));
    let n = 0;
    while (abs(c[n]) > 1e-16 && n < 40) {
      a.push((a[n] + b) / 2);
      c.push((a[n] - b) / 2);
      b = sqrt(a[n] * b);
      n += 1;
    }
    let phi = pow(2, n) * a[n] * u;
    for (let i = n; i > 0; i--) phi = (phi + asin(clamp(c[i] / a[i] * sin(phi), -1, 1))) / 2;
    const sn = sin(phi);
    return [sn, cos(phi), sqrt(1 - k * k * sn * sn)];
  }
  /* The integral of e^(-x t) / (1 + t) over t > 0, which equals e^x E1(x). */
  function expE1(x) {
    if (x < 1) {
      let term = 1;
      let sum = -0.5772156649015329 - log(x);
      for (let n = 1; n < 40; n++) { term *= -x / n; sum -= term / n; }
      return exp(x) * sum;
    }
    let b = x + 1;
    let c = 1e300;
    let d = 1 / b;
    let h = d;
    for (let i = 1; i < 500; i++) {
      b += 2;
      d = 1 / (b - i * i * d);
      c = b - i * i / c;
      h *= c * d;
      if (abs(c * d - 1) < 1e-16) break;
    }
    return h;
  }

  /* ---------- Modes ---------- */
  /* Period 2 pi. `mean` is the constant term, `a(n)` and `b(n)` the cosine and sine coefficients, `power` the mean square. */
  const sign1 = n => (n % 2 ? -1 : 1);
  const wrap = x => x - TAU * floor((x + PI) / TAU);
  const SHAPES = {
    square: { f: x => { const u = wrap(x); return abs(sin(u)) < 1e-12 ? 0 : Math.sign(u); }, mean: 0, a: () => 0, b: n => (n % 2 ? 4 / (PI * n) : 0), power: 1, jump: 2, edge: 0 },
    saw: { f: x => { const u = wrap(x); return PI - abs(u) < 1e-12 ? 0 : u; }, mean: 0, a: () => 0, b: n => -2 * sign1(n) / n, power: PI * PI / 3, jump: TAU, edge: PI },
    parabola: { f: x => pow(wrap(x), 2), mean: PI * PI / 3, a: n => 4 * sign1(n) / (n * n), b: () => 0, power: pow(PI, 4) / 5, jump: 0 },
    triangle: { f: x => 2 / PI * asin(sin(x)), mean: 0, a: () => 0, b: n => (n % 2 ? 8 * sign1((n - 1) / 2) / (PI * PI * n * n) : 0), power: 1 / 3, jump: 0 }
  };
  function partialSum(shape, count, x) {
    const c = SHAPES[shape];
    let sum = c.mean;
    for (let n = 1; n <= count; n++) sum += c.a(n) * cos(n * x) + c.b(n) * sin(n * x);
    return sum;
  }
  /* Root mean square error of a partial sum, from Parseval's identity. */
  function partialError(shape, count) {
    const c = SHAPES[shape];
    let left = c.power - c.mean * c.mean;
    for (let n = 1; n <= count; n++) left -= (pow(c.a(n), 2) + pow(c.b(n), 2)) / 2;
    return sqrt(Math.max(0, left));
  }
  /* Height of the first crest beside a jump above the limit there, as a share of the whole jump. */
  function overshoot(shape, count) {
    const c = SHAPES[shape];
    if (!c.jump || count < 1) return 0;
    if (shape === 'square') { const odd = count - (count % 2 ? 0 : 1); return (partialSum(shape, count, PI / (odd + 1)) - 1) / c.jump; }
    return (partialSum(shape, count, PI - PI / (count + 1)) - PI) / c.jump;
  }

  /* A string of length 1 pulled to height 1 at p and let go. Time is counted in periods of the lowest mode. */
  const pluckMode = (p, n) => 2 * sin(n * PI * p) / (n * n * PI * PI * p * (1 - p));
  function pluckShape(p, x, t) {
    const tent = q => { const u = q - 2 * floor((q + 1) / 2); const v = abs(u); return (u < 0 ? -1 : 1) * (v < p ? v / p : (1 - v) / (1 - p)); };
    return (tent(x - 2 * t) + tent(x + 2 * t)) / 2;
  }

  /* Heat on 0 < x < pi with unit diffusivity. The block has temperature 1 between a and b. */
  function blockModes(ends, a, b, count) {
    return range(count + 1).map(n => {
      if (ends === 'zero') return n ? 2 * (cos(n * a) - cos(n * b)) / (n * PI) : 0;
      return n ? 2 * (sin(n * b) - sin(n * a)) / (n * PI) : (b - a) / PI;
    });
  }
  const heatAt = (ends, modes, x, t) => modes.reduce((sum, c, n) => sum + c * exp(-n * n * t) * (ends === 'zero' ? sin(n * x) : cos(n * x)), 0);

  /* Response at x to a unit point source at q for -u'' = f on (0, 1), u(0) = 0. */
  const green = (ends, x, q) => (ends === 'fixed' ? Math.min(x, q) * (1 - Math.max(x, q)) : Math.min(x, q));

  /* ---------- Linear systems and oscillators ---------- */
  /* Solution of x' = A x at time t for A = [a, b, c, d] by rows, from the closed form of the matrix exponential. */
  function flow2(A, p, t) {
    const m = (A[0] + A[3]) / 2;
    const q = m * m - (A[0] * A[3] - A[1] * A[2]);
    const w = sqrt(abs(q));
    const small = w * abs(t) < 1e-6;
    const c = small ? 1 + q * t * t / 2 : q > 0 ? Math.cosh(w * t) : cos(w * t);
    const s = small ? t : q > 0 ? Math.sinh(w * t) / w : sin(w * t) / w;
    const g = exp(m * t);
    return [g * (c * p[0] + s * ((A[0] - m) * p[0] + A[1] * p[1])), g * (c * p[1] + s * (A[2] * p[0] + (A[3] - m) * p[1]))];
  }
  /* Principal values (largest first) of [[a, b], [b, c]] and the direction of the first. */
  function principal(a, b, c) {
    const r = hypot((a - c) / 2, b);
    return { first: (a + c) / 2 + r, second: (a + c) / 2 - r, angle: r < 1e-12 ? 0 : atan2(2 * b, a - c) / 2 };
  }
  /* Steady response of x'' + 2 g x' + w0^2 x = F cos(w t): x = amp cos(w t - lag). */
  function steady(w0, g, w, F = 1) {
    const re = w0 * w0 - w * w;
    const im = 2 * g * w;
    const size = hypot(re, im);
    return { amp: size > 0 ? F / size : Infinity, lag: atan2(im, re) };
  }
  /* Exact motion [x, v] from the start [x0, v0]. */
  function driven(w0, g, w, F, start, t) {
    const A = [0, 1, -w0 * w0, -2 * g];
    const { amp, lag } = steady(w0, g, w, F);
    if (!Number.isFinite(amp)) {
      const own = flow2(A, start, t);
      return [own[0] + F * t * sin(w0 * t) / (2 * w0), own[1] + F * (sin(w0 * t) / (2 * w0) + t * cos(w0 * t) / 2)];
    }
    const at = q => [amp * cos(w * q - lag), -amp * w * sin(w * q - lag)];
    const own = flow2(A, C.sub(start, at(0)), t);
    return C.add(own, at(t));
  }
  /* Pendulum released at rest from `amplitude` radians; `phase` is the small-angle frequency times time. */
  function pendulum(amplitude, phase) {
    const k = sin(amplitude / 2);
    const [, cn, dn] = jacobi(phase, k);
    return 2 * asin(clamp(k * cn / dn, -1, 1));
  }
  const periodRatio = amplitude => 2 / PI * ellipticK(sin(amplitude / 2));

  /* Fastest frictionless ramp from (0, 0) to a point `wide` across and `drop` below: x = r (u - sin u), y = r (1 - cos u). */
  function cycloid(wide, drop, g = 9.81) {
    const end = bisect(u => (u - sin(u)) / (1 - cos(u)) - wide / drop, 1e-4, TAU - 1e-4);
    const r = drop / (1 - cos(end));
    return { r, end, time: end * sqrt(r / g), at: u => [r * (u - sin(u)), r * (1 - cos(u))] };
  }

  const FM = {
    simpson, bisect, rk4, C, circleIntegral, gamma, besselJ, besselZero, legendre, legendreZeros, ellipticK, jacobi, expE1,
    SHAPES, partialSum, partialError, overshoot, pluckMode, pluckShape, blockModes, heatAt, green, flow2, principal, steady, driven,
    pendulum, periodRatio, cycloid
  };
  root.FieldMath = FM;

  const W = root.MathWidgets;
  if (!W) return;

  /* ---------- Shared parts of the figures ---------- */
  const get = (v, s) => (typeof v === 'function' ? v(s) : v);
  const num = (v, digits = 2) => root.MathFig.format(v, digits);
  /* Up to `digits` decimals, without trailing zeros. */
  const short = (v, digits = 2) => num(v, (String(Number(Number(v).toFixed(digits))).split('.')[1] || '').length);
  /* Two significant digits, or a power of ten below 0.001, so a small error never reads as zero. */
  const tiny = v => (v !== 0 && abs(v) >= 1e-3 ? num(v, Math.max(0, 1 - floor(Math.log10(abs(v))))) : root.MathFig.format(v));
  const stick = (v, targets, reach) => { const hit = targets.find(t => abs(v - t) < reach); return hit === undefined ? v : hit; };
  const pathOf = (points, close) => (points.length ? `M${points.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}${close ? 'Z' : ''}` : '');

  /* World units are pixels with y pointing up, so a widget can place several plots with boxes [left, bottom, right, top]. */
  const stage = (wide, narrow = 400) => ({
    view: w => ({ x: [0, w], y: [0, w < 480 ? Math.min(w * 1.18, narrow) : wide] }), equal: true, pad: 0, minHeight: 100, maxHeight: 900
  });
  const GAP = 12;
  /* A lesson card on a phone draws a figure about 232 px wide. There a long formula gives way to a short one. */
  const cramped = fig => fig.width < 330;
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
      let sx = (r - l - pad.l - pad.r) / (xb - xa);
      let sy = (t - b - pad.t - pad.b) / (yb - ya);
      if (o.equal) sx = sy = Math.min(sx, sy);
      const x0 = l + pad.l + (r - l - pad.l - pad.r - sx * (xb - xa)) / 2 - xa * sx;
      const y0 = b + pad.b + (t - b - pad.t - pad.b - sy * (yb - ya)) / 2 - ya * sy;
      return { l, b, r, t, sx, sy, X: x => x0 + x * sx, Y: y => y0 + y * sy, x: [(l - x0) / sx, (r - x0) / sx], y: [(b - y0) / sy, (t - y0) / sy] };
    };
    const at = p => s => { const m = map(s); const q = get(p, s); return [m.X(q[0]), m.Y(q[1])]; };
    const inv = (p, s) => { const m = map(s); return [(p[0] - m.X(0)) / m.sx, (p[1] - m.Y(0)) / m.sy]; };
    /* Draws paths clipped to the plot. `make` returns { d, ...paint } or a list of them. */
    function draw(make, opts = {}) {
      const id = `${fig.id}-w${++serial}`;
      return fig.custom(ctx => {
        const m = map(ctx.state);
        const X = x => ctx.px([m.X(x), 0])[0];
        const Y = y => ctx.px([0, m.Y(y)])[1];
        const list = [].concat(make(ctx.state, { m, X, Y, px: (x, y) => [X(x), Y(y)], ctx })).filter(q => q && q.d);
        ctx.marks = opts.quiet ? null : [].concat(...list.map(q => q.marks || []));
        const [x0, y0] = ctx.px([m.l, m.t]);
        const [x1, y1] = ctx.px([m.r, m.b]);
        const window = ctx.el('clipPath', { id }, [ctx.el('rect', { x: x0, y: y0, width: Math.max(0, x1 - x0), height: Math.max(0, y1 - y0), rx: 14 })]);
        return [window].concat(list.map(q => {
          const look = Object.assign({ 'clip-path': `url(#${id})`, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, q);
          delete look.marks;
          Object.keys(look).forEach(k => { if (look[k] === undefined) delete look[k]; });
          return ctx.el('path', look);
        }));
      }, { layer: opts.layer || 'main', show: opts.show, key: opts.key });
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
          const st = [step(given[0], m.sx, 48), step(given[1], m.sy, 42)];
          const ticks = k => { const out = []; const r = k ? m.y : m.x; for (let i = ceil(r[0] / st[k]); i * st[k] <= r[1] && out.length < 80; i++) out.push(i * st[k]); return out; };
          const xs = ticks(0);
          const ys = ticks(1);
          const nodes = [];
          if (a.grid !== false) nodes.push(ctx.el('path', { d: xs.map(x => `M${X(x).toFixed(2)} ${y0}V${y1}`).concat(ys.map(y => `M${x0} ${Y(y).toFixed(2)}H${x1}`)).join(''), stroke: 'grid', width: 1.25, opacity: 0.55 }));
          nodes.push(ctx.el('rect', { x: x0 + 0.75, y: y0 + 0.75, width: x1 - x0 - 1.5, height: y1 - y0 - 1.5, rx: 14, stroke: 'grid' }));
          const ax = clamp(X(0), x0, x1);
          const ay = clamp(Y(0), y0, y1);
          const hasX = a.xAxis !== false && ay > y0 + 1 && ay < y1 - 1;
          const hasY = a.yAxis !== false && ax > x0 + 1 && ax < x1 - 1;
          const right = x1 - 6;
          const top = y0 + 6;
          let d = '';
          if (hasX) d += `M${x0} ${ay}H${right}M${right - 6} ${ay - 4.5}L${right} ${ay}L${right - 6} ${ay + 4.5}`;
          if (hasY) d += `M${ax} ${y1}V${top}M${ax - 4.5} ${top + 6}L${ax} ${top}L${ax + 4.5} ${top + 6}`;
          const digits = q => { const e = Math.max(0, -floor(Math.log10(q) + 1e-9)); return abs(q * pow(10, e) - round(q * pow(10, e))) > 1e-6 ? e + 1 : e; };
          const show = (v, k) => (a.tick ? a.tick(v, k, ctx.state) : a.pi && k === 0 ? piText(v) : num(v, digits(st[k])));
          const shown = [].concat(a.numbers === undefined ? ['x', 'y'] : a.numbers || []);
          const texts = [];
          if (hasX) {
            let last = -Infinity;
            xs.forEach(x => {
              const q = X(x);
              if (q > right - 10 || q < x0 + 9 || (hasY && abs(q - ax) < 2)) return;
              d += `M${q.toFixed(2)} ${ay - 3.5}v7`;
              const text = shown.includes('x') ? show(x, 0) : '';
              const wide = text.length * 7.4;
              if (!text || q - wide / 2 < Math.max(last + 6, x0 + 4) || q + wide / 2 > right - 4) return;
              last = q + wide / 2;
              texts.push([q, ay + 17 < y1 - 2 ? ay + 17 : ay - 9, 'middle', text]);
            });
          }
          if (hasY) {
            ys.forEach(y => {
              const q = Y(y);
              if (q < top + 9 || q > y1 - 7 || (hasX && abs(q - ay) < 2)) return;
              d += `M${ax - 3.5} ${q.toFixed(2)}h7`;
              const text = shown.includes('y') ? show(y, 1) : '';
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
        const ends = k => s => { const m = map(s); return k ? [clamp(m.X(0), m.l, m.r), m.t - 12] : [m.r - 8, clamp(m.Y(0), m.b, m.t)]; };
        if (a.xLabel) fig.label(ends(0), a.xLabel, { prefer: a.xSide || 'nw', r: 6, priority: 4, show: a.show });
        if (a.yLabel) fig.label(ends(1), a.yLabel, { prefer: 'se', r: 8, priority: 4, show: a.show });
        if (a.title) P.title(a.title, { hue: a.hue, show: a.show, corner: a.corner });
        return P;
      },
      /* A caption in a corner of the plot, or beside the vertical axis. */
      title(text, opts = {}) {
        const corner = opts.corner || 'nw';
        return fig.label(s => { const m = map(s); if (corner === 'axis') return [m.X(0) + 14, m.t - 9]; return [corner.includes('w') ? m.l + 12 : m.r - 12, corner.includes('n') ? m.t - 9 : m.b + 9]; }, text,
          { text: true, size: 'sm', prefer: { axis: 'se', nw: 'se', ne: 'sw', sw: 'ne', se: 'nw' }[corner], r: 0, pin: true, priority: 6, room: s => { const m = map(s); return m.r - m.l - 20; }, hue: opts.hue, show: opts.show, halo: true });
      },
      curve(f, opts = {}) {
        return draw((s, { m, X, Y }) => {
          const dom = get(opts.domain, s) || m.x;
          const a = Math.max(m.x[0], dom[0]);
          const b = Math.min(m.x[1], dom[1]);
          const runs = b > a ? root.MathFig.sampleCurve(x => f(x, s), a, b, { X, Y, height: fig.height }) : [];
          return { d: runs.map(r => pathOf(r)).join(''), hue: get(opts.hue, s), stroke: opts.stroke, width: get(opts.width, s) || 3.25, dash: get(opts.dash, s), opacity: get(opts.opacity, s), marks: [].concat(...runs).filter((_, i) => i % 3 === 0) };
        }, opts);
      },
      area(f, g, limits, opts = {}) {
        const low = typeof g === 'function' ? g : () => g || 0;
        return draw((s, { m, X, Y }) => {
          const [p, q] = get(limits, s) || m.x;
          const a = Math.max(Math.min(p, q), m.x[0]);
          const b = Math.min(Math.max(p, q), m.x[1]);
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
          const yy = y => clamp(Y(y), -2 * fig.height, 3 * fig.height);
          const shape = list => (list.length > 1 ? pathOf(list.map(k => [X(k[0]), yy(k[1])]).concat(list.map(k => [X(k[0]), yy(k[2])]).reverse()), true) : '');
          const paint = { stroke: false, fill: opts.fill === undefined ? true : get(opts.fill, s), opacity: get(opts.opacity, s) };
          return [Object.assign({ d: shape(parts[0]), hue: get(opts.hue, s) }, paint), opts.hueBelow ? Object.assign({ d: shape(parts[1]), hue: opts.hueBelow }, paint) : null];
        }, Object.assign({ layer: 'fill' }, opts));
      },
      polygon: (list, opts) => fig.polygon(s => get(list, s).map(p => at(p)(s)), opts),
      polyline: (list, opts) => fig.polyline(s => get(list, s).map(p => at(p)(s)), opts),
      segment: (p, q, opts) => fig.segment(at(p), at(q), opts),
      vector: (p, q, opts) => fig.vector(at(p), at(q), opts),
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
         A knob with its own `to` receives plot coordinates and moves in both directions, so it carries no key. */
      knob(key, spot, read, opts = {}) {
        /* A hidden knob waits inside its plot, so it never widens the page. */
        let scale = [1, 1];
        const place = s => { const m = map(s); scale = [m.sx, m.sy]; return opts.show && !opts.show(s) ? [(m.l + m.r) / 2, (m.b + m.t) / 2] : at(spot)(s); };
        if (opts.to) {
          /* Without a key, an arrow press moves the knob by `step` in stage pixels. The getter turns plot units into pixels at the present scale. */
          const step = [].concat(opts.step, opts.step).slice(0, 2);
          const free = Object.assign({}, opts, { at: place, to: (p, s) => opts.to(inv(p, s), s) });
          Object.defineProperty(free, 'step', { get: () => step.map((v, i) => v * scale[i]) });
          return fig.handle(free);
        }
        return fig.handle(Object.assign({ key, at: place, to: (p, s) => ({ [key]: read(inv(p, s), s) }) }, opts));
      }
    };
    return P;
  }
  /* Numbers 1 to n along the foot of a plot, below its bars or thumbnails. */
  function footNumbers(fig, P, n, spot, show) {
    fig.custom(ctx => range(n).map(i => {
      const m = P.map(ctx.state);
      const [x, y] = ctx.px([m.X(spot(i)), m.b + 9]);
      return ctx.el('text', { class: 'mf-tick', x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': 'middle', text: String(i + 1) });
    }), { layer: 'grid', show });
  }
  /* Numbers along the foot and the left side of a plot: lists of [value, text]. */
  function edgeNumbers(fig, P, o) {
    fig.custom(ctx => {
      const m = P.map(ctx.state);
      const text = ([x, y], anchor, shown) => ctx.el('text', { class: 'mf-tick', x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, text: shown });
      return get(o.x || [], ctx.state).map(([v, t]) => text(ctx.px([m.X(v), m.b + 8]), 'middle', t))
        .concat(get(o.y || [], ctx.state).map(([v, t]) => text(ctx.px([m.l + o.inset, m.Y(v) - 4.5]), 'end', t)));
    }, { layer: 'grid', show: o.show });
  }
  function piText(v) {
    const q = round(v / (PI / 12));
    if (!q) return '0';
    const g = (a, b) => (b ? g(b, a % b) : abs(a));
    const d = g(q, 12);
    const top = abs(q / d);
    return `${q < 0 ? '−' : ''}${top === 1 ? '' : top}π${12 / d === 1 ? '' : `/${12 / d}`}`;
  }

  /* ====================================================================================================
     Waves and modes
     ==================================================================================================== */

  /* ---------- Two waves on one line ---------- */
  const SPAN = 4 * PI;
  const DEG = PI / 180;
  const firstWave = (x, s) => s.A1 * sin(s.k1 * (x - s.t));
  const secondWave = (x, s) => s.A2 * sin(s.k2 * (x - s.way * s.t) - s.lag * DEG);
  /* Slowly varying height of the sum. Waves that meet head-on have a fixed pattern in space when their lengths agree. */
  function envelope(x, s) {
    const a = s.k1 * (x - s.t);
    const b = s.k2 * (x - s.way * s.t) - s.lag * DEG;
    const c = s.way > 0 ? cos(a - b) : -cos(a + b);
    return sqrt(Math.max(0, s.A1 * s.A1 + s.A2 * s.A2 + 2 * s.A1 * s.A2 * c));
  }
  W.register(Object.assign(stage(420, 400), {
    id: 'field.superposition',
    title: 'Two waves share one line',
    tags: ['waves', 'superposition', 'interference', 'beats', 'landau-math::complex-phase'],
    params: {
      A1: { default: 1, min: 0, max: 1.2, step: 0.1, label: 'Height of the first wave' },
      A2: { default: 1, min: 0, max: 1.2, step: 0.1, label: 'Height of the second wave' },
      k1: { default: 3, min: 2, max: 6, step: 0.5, label: 'Wave number of the first wave' },
      k2: { default: 3, min: 2, max: 6, step: 0.5, label: 'Wave number of the second wave' },
      lag: { default: 60, min: -180, max: 180, step: 5, label: 'Shift of the second wave in degrees' },
      way: { default: 1, options: [1, -1], discrete: true, label: 'Direction of the second wave' },
      t: { default: 0, min: 0, max: SPAN, label: 'Time' },
      x: { default: 5, min: 0.3, max: 12.2, step: 0.1, label: 'Reading point' }
    },
    derive(s) {
      const same = abs(s.k1 - s.k2) < 1e-9;
      const kind = !same ? (s.way > 0 ? 'beats' : 'mixed') : s.way > 0 ? 'steady' : 'standing';
      const y1 = firstWave(s.x, s);
      const y2 = secondWave(s.x, s);
      const steadyHeight = sqrt(Math.max(0, s.A1 * s.A1 + s.A2 * s.A2 + 2 * s.A1 * s.A2 * cos(s.lag * DEG)));
      return { kind, y1, y2, y: y1 + y2, height: kind === 'steady' ? steadyHeight : s.A1 + s.A2, spacing: same ? PI / s.k1 : TAU / abs(s.k1 - s.k2) };
    },
    controls: [
      { type: 'play', key: 't', id: 't', label: 'Run', duration: 16000, loop: true },
      { type: 'segmented', key: 'way', id: 'way', label: 'Second wave', hideLabel: true, options: [{ value: 1, label: 'Same way' }, { value: -1, label: 'Head-on' }], animate: null },
      { type: 'slider', key: 'k2', id: 'k2', label: 'Second wave number $k_2$', hue: 'persimmon', digits: 1 }
    ],
    readout: [
      { label: 'Tallest sum', value: s => num(s.height), hue: 'iris' },
      { label: 'Shift', value: s => `${short(s.lag)}°`, hue: 'persimmon', show: s => s.kind === 'steady' },
      { label: 'Still points every', value: s => num(s.spacing), show: s => s.kind === 'standing' },
      { label: 'Beats every', value: s => num(s.spacing), show: s => s.kind === 'beats' }
    ],
    describe: s => `Two waves with wave numbers ${short(s.k1)} and ${short(s.k2)} run ${s.way > 0 ? 'the same way' : 'toward each other'}. The second is shifted by ${short(s.lag)} degrees. ${{
      steady: `Their sum is one traveling wave of height ${num(s.height)}.`,
      standing: `Their sum stays in place, with still points ${num(s.spacing)} apart when the heights agree.`,
      beats: `Their sum swells and fades, with beats ${num(s.spacing)} apart.`,
      mixed: 'Their sum changes shape as they pass through each other.'
    }[s.kind]} At the reading point the heights ${num(s.y1)} and ${num(s.y2)} add to ${num(s.y)}.`,
    goals: {
      cancel: { prompt: 'Slide the second wave until the sum is flat.', check: s => s.kind === 'steady' && s.A1 > 0.05 && s.height < 0.1, solution: s => ({ way: 1, k2: s.k1, lag: s.lag < 0 ? -180 : 180 }) },
      double: { prompt: 'Line the waves up so that the sum is as tall as possible.', check: s => s.kind === 'steady' && s.height > 0.995 * (s.A1 + s.A2), solution: s => ({ way: 1, k2: s.k1, lag: 0 }) },
      standing: { prompt: 'Make a sum that stays in place.', check: s => s.kind === 'standing' && abs(s.A1 - s.A2) < 0.01, solution: s => ({ way: -1, k2: s.k1 }) },
      'two-beats': { prompt: 'Fit exactly two beats into the window.', check: s => s.kind === 'beats' && abs(s.spacing - TAU) < 0.01, solution: s => ({ way: 1, k2: s.k1 > 5 ? s.k1 - 1 : s.k1 + 1 }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.42);
      const A = plot(fig, { box: topBox, x: [0, SPAN], y: [-1.45, 1.45], pad: { l: 14, r: 14, t: 32, b: 10 } });
      const B = plot(fig, { box: lowBox, x: [0, SPAN], y: [-2.55, 2.55], pad: { l: 14, r: 14, t: 14, b: 10 } });
      const total = (x, s) => firstWave(x, s) + secondWave(x, s);
      A.frame({ yAxis: false, numbers: false, step: [PI, 1] });
      B.frame({ yAxis: false, numbers: 'x', pi: true, step: [PI, 1], xLabel: 'x' });
      B.area(envelope, (x, s) => -envelope(x, s), null, { hue: 'iris', fill: 0.13 });
      A.curve(firstWave, { hue: 'cobalt' });
      A.curve(secondWave, { hue: 'persimmon' });
      B.curve(total, { hue: 'iris', width: 3.75, key: true });
      A.title('The two waves', { corner: 'nw' });
      B.title('Their sum', { corner: 'nw', hue: 'iris' });
      /* The two heights stack up at the reading point. */
      fig.segment(s => A.at([s.x, 1.45])(s), s => B.at([s.x, -2.3])(s), { stroke: 'muted', width: 1.75, dash: '2 6' });
      B.segment(s => [s.x, 0], s => [s.x, s.y1], { hue: 'cobalt', width: 6 });
      B.segment(s => [s.x, s.y1], s => [s.x, s.y], { hue: 'persimmon', width: 6 });
      A.point(s => [s.x, s.y1], { hue: 'cobalt', r: 5.5 });
      A.point(s => [s.x, s.y2], { hue: 'persimmon', r: 5.5 });
      B.point(s => [s.x, s.y], { hue: 'iris', r: 7.5 });
      /* The crest of the second wave that sits nearest the middle when there is no shift. */
      const crest = s => {
        const at0 = m => (PI / 2 + TAU * m) / s.k2 + s.way * s.t;
        const m = round((0.62 * SPAN - at0(0)) * s.k2 / TAU);
        return at0(m) + s.lag * DEG / s.k2;
      };
      A.knob('lag', s => [crest(s), s.A2], (p, s) => s.lag + (p[0] - crest(s)) * s.k2 / DEG, { axis: 'x', snap: 5, step: 5, hue: 'persimmon', name: 'Slide the second wave', valueText: s => `shifted ${short(s.lag)} degrees` });
      B.knob('x', s => [s.x, -2.3], p => p[0], { axis: 'x', step: 0.1, hue: 'ink', name: 'Reading point', valueText: s => `x ${num(s.x)}, sum ${num(s.y)}` });
    }
  }));

  /* ---------- Harmonics build a wave ---------- */
  const WAVES = {
    square: { label: 'Square', say: 'a square wave', y: [-1.45, 1.45], tall: 1.4, step: 1 },
    saw: { label: '$x$', say: 'the ramp x, repeated with a jump', y: [-4.3, 4.3], tall: 2.2, step: 2 },
    parabola: { label: '$x^2$', say: 'the arch x squared, repeated', y: [-1.6, 11.4], tall: 4.4, step: 4 },
    triangle: { label: 'Triangle', say: 'a triangle wave', y: [-1.45, 1.45], tall: 0.95, step: 1 },
    own: { label: 'By hand', say: 'a square wave to copy by hand', y: [-1.75, 1.75], tall: 1.5, step: 1 }
  };
  const shapeOf = s => (s.shape === 'own' ? 'square' : s.shape);
  const strength = (s, n) => { const c = SHAPES[shapeOf(s)]; return s.shape === 'own' ? s.own[n - 1] || 0 : c.a(n) + c.b(n); };
  function built(x, s) {
    if (s.shape !== 'own') return partialSum(s.shape, s.n, x);
    return s.own.reduce((sum, b, i) => sum + b * sin((i + 1) * x), 0);
  }
  function builtError(s) {
    if (s.shape !== 'own') return partialError(s.shape, s.n);
    return sqrt(Math.max(0, s.own.reduce((sum, b, i) => sum + b * b / 2 - b * SHAPES.square.b(i + 1), 1)));
  }
  const HARMONICS = 30;
  W.register(Object.assign(stage(430, 402), {
    id: 'field.fourier',
    title: 'Harmonics build a wave',
    tags: ['waves', 'fourier', 'series', 'landau-math::fourier-analysis'],
    params: {
      shape: { default: 'square', options: Object.keys(WAVES), label: 'Shape to build' },
      n: { default: 3, min: 1, max: HARMONICS, step: 1, discrete: true, label: 'Highest harmonic included' },
      own: { default: [1, 0, 0, 0, 0, 0], label: 'Six sine strengths set by hand' }
    },
    derive(s) {
      const over = s.shape === 'own' ? 0 : overshoot(s.shape, s.n);
      return { error: builtError(s), overshoot: 100 * over, jumps: SHAPES[shapeOf(s)].jump > 0 };
    },
    controls: [
      { type: 'segmented', key: 'shape', id: 'shape', label: 'Shape', hideLabel: true, options: Object.keys(WAVES).map(value => ({ value, label: WAVES[value].label })), animate: null },
      { type: 'slider', key: 'n', id: 'n', label: 'Harmonics up to', show: s => s.shape !== 'own' }
    ],
    readout: [
      { label: 'Typical error', value: s => num(s.error, 3), hue: 'cobalt' },
      { label: 'Overshoot at the jump', value: s => `${num(s.overshoot, 1)}%`, hue: 'rose', show: s => s.shape !== 'own' && s.jumps }
    ],
    describe: s => `The target is ${WAVES[s.shape].say}. ${s.shape === 'own' ? `The first six sine waves have strengths ${s.own.map(v => num(v)).join(', ')}.` : `The sum includes harmonics up to ${s.n}.`} The root mean square error is ${num(s.error, 3)}.${s.shape !== 'own' && s.jumps ? ` Beside the jump the sum overshoots by ${num(s.overshoot, 1)} percent of the jump.` : ''}`,
    goals: {
      gibbs: { prompt: 'Include harmonics up to 21 or more in a wave that jumps. Does the overshoot disappear?', check: s => s.shape !== 'own' && s.jumps && s.n >= 21, solution: s => ({ shape: s.shape === 'saw' ? 'saw' : 'square', n: 25 }) },
      smooth: { prompt: 'Find a shape that six harmonics or fewer copy with an error below 0.02.', check: s => s.shape !== 'own' && s.n <= 6 && s.error < 0.02, solution: { shape: 'triangle', n: 5 } },
      'by-hand': { prompt: 'Set the six strengths by hand until the error is below 0.3.', check: s => s.shape === 'own' && s.error < 0.3, solution: { shape: 'own', own: [1.25, 0, 0.4, 0, 0.25, 0] } },
      'pure-second': { prompt: 'Build the pure mode $\\sin 2x$ by hand.', check: s => s.shape === 'own' && s.own.every((b, i) => abs(b - (i === 1 ? 1 : 0)) < 0.051), solution: { shape: 'own', own: [0, 1, 0, 0, 0, 0] } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.58);
      const X = [-1.5 * PI, 1.5 * PI];
      const yr = fig.follow(s => WAVES[s.shape].y, 'glide');
      const tall = fig.follow(s => WAVES[s.shape].tall, 'glide');
      const A = plot(fig, { box: topBox, x: X, y: () => yr(), pad: { l: 10, r: 10, t: 12, b: 12 } });
      const B = plot(fig, { box: lowBox, x: s => (s.shape === 'own' ? [0.3, 6.7] : [0, HARMONICS + 0.8]), y: () => [-0.52 * tall(), tall()], pad: { l: 12, r: 14, t: 20, b: 8 } });
      A.frame({ pi: true, step: s => [PI / 2, WAVES[s.shape].step], xLabel: 'x' });
      B.frame({ yAxis: false, step: s => [s.shape === 'own' ? 1 : 5, 100], numbers: 'x', grid: false, tick: (v, k, s) => (s.shape === 'own' ? '' : short(v)) });
      footNumbers(fig, B, 6, i => i + 1, s => s.shape === 'own');
      B.title('Strength of each harmonic', { corner: 'ne' });
      /* The target, drawn without the vertical strokes at its jumps. */
      A.curve((x, s) => { const c = SHAPES[shapeOf(s)]; const u = wrap(x); return c.jump && (PI - abs(u) < 0.012 || (shapeOf(s) === 'square' && abs(u) < 0.012)) ? NaN : c.f(x); }, { hue: 'muted', width: 7, opacity: 0.32 });
      A.curve(built, { hue: 'cobalt', width: 3.5, key: true });
      /* The crest beside the jump. */
      const crest = s => { const odd = s.n - (s.n % 2 ? 0 : 1); const x = s.shape === 'square' ? PI / (odd + 1) : PI - PI / (s.n + 1); return [x, built(x, s)]; };
      A.point(crest, { hue: 'rose', r: 6, show: s => s.jumps && s.shape !== 'own' });
      A.label(crest, 'overshoot', { text: true, size: 'sm', hue: 'rose', prefer: 'n', r: 9, optional: true, show: s => s.jumps && s.shape !== 'own' && s.n > 1 });
      B.bars(s => (s.shape === 'own' ? range(6) : range(HARMONICS)).map(i => {
        const v = strength(s, i + 1);
        const on = s.shape === 'own' || i < s.n;
        return { x: i + 1, y: v, width: s.shape === 'own' ? 0.34 : 0.8, hue: on ? 'cobalt' : 'muted', fill: on ? 'solid' : 0.22 };
      }), { gap: 2, round: 3 });
      /* The cut: everything to its left takes part in the sum. */
      B.segment(s => [s.n + 0.5, -0.42 * tall()], s => [s.n + 0.5, 0.78 * tall()], { stroke: 'ink', width: 2, dash: '2 6', show: s => s.shape !== 'own' });
      B.knob('n', s => [s.n + 0.5, -0.42 * tall()], p => round(p[0] - 0.5), { axis: 'x', step: 1, hue: 'cobalt', show: s => s.shape !== 'own', name: 'Highest harmonic included', valueText: s => `harmonics up to ${s.n}` });
      range(6).forEach(i => B.knob(null, s => [i + 1, s.own[i]], null, {
        axis: 'y', step: [1, 0.05], hue: 'cobalt', show: s => s.shape === 'own', name: `Strength of harmonic ${i + 1}`, valueText: s => num(s.own[i]),
        to: (p, s) => ({ own: s.own.map((b, j) => (j === i ? clamp(round(p[1] * 20) / 20, -0.7, 1.4) : b)) })
      }));
    }
  }));

  /* ---------- A string and its modes ---------- */
  const STRINGS = 6;
  const modeStrength = (s, n) => (s.start === 'pluck' ? pluckMode(s.p, n) : s.mix[n - 1] || 0);
  const stringAt = (x, s) => (s.start === 'pluck' ? pluckShape(s.p, x, s.t) : s.mix.reduce((sum, a, i) => sum + a * sin((i + 1) * PI * x) * cos(TAU * (i + 1) * s.t), 0));
  W.register(Object.assign(stage(420, 402), {
    id: 'field.string-modes',
    title: 'A string plays several modes at once',
    tags: ['waves', 'modes', 'standing waves', 'fourier', 'landau-math::differential-equations'],
    params: {
      start: { default: 'pluck', options: ['pluck', 'mix'], label: 'How the string starts' },
      p: { default: 0.25, min: 0.06, max: 0.94, step: 0.01, label: 'Place of the pluck' },
      mix: { default: [0.7, 0, 0.4, 0, 0, 0], label: 'Six mode strengths set by hand' },
      t: { default: 0, min: 0, max: 1, label: 'Time in periods of the lowest mode' }
    },
    derive(s) {
      const a = range(STRINGS).map(i => modeStrength(s, i + 1));
      const top = Math.max(1e-9, ...a.map(abs));
      const energy = s.start === 'pluck' ? 1 / (s.p * (1 - s.p)) : a.reduce((sum, v, i) => sum + pow((i + 1) * PI * v, 2) / 2, 0);
      return {
        strengths: a, silent: range(STRINGS).filter(i => abs(a[i]) < 0.02 * top).map(i => i + 1), sounding: range(STRINGS).filter(i => abs(a[i]) >= 0.02 * top).map(i => i + 1),
        first: energy > 0 ? pow(PI * a[0], 2) / 2 / energy : 0
      };
    },
    controls: [
      { type: 'play', key: 't', id: 't', label: 'Let go', duration: 5000, loop: true },
      { type: 'segmented', key: 'start', id: 'start', label: 'Start', hideLabel: true, options: [{ value: 'pluck', label: 'Pluck' }, { value: 'mix', label: 'Mix modes' }], animate: null }
    ],
    readout: [
      { label: 'Silent modes', value: s => (s.silent.length ? s.silent.join(', ') : 'none') },
      { label: 'Energy in mode 1', value: s => `${num(100 * s.first, 0)}%`, hue: 'cobalt' }
    ],
    describe: s => `A string fixed at both ends, ${s.start === 'pluck' ? `plucked at ${num(s.p)} of its length` : 'started as a mix of modes'}, shown ${num(s.t)} periods after release. The strengths of modes 1 to 6 are ${s.strengths.map(v => num(v)).join(', ')}. Silent modes: ${s.silent.length ? s.silent.join(', ') : 'none'}.`,
    goals: {
      'silence-two': { prompt: 'Pluck the string where mode 2 stays silent.', check: s => s.start === 'pluck' && s.silent.includes(2), solution: { start: 'pluck', p: 0.5 } },
      'silence-three': { prompt: 'Pluck the string where mode 3 stays silent.', check: s => s.start === 'pluck' && s.silent.includes(3) && !s.silent.includes(2), solution: { start: 'pluck', p: 0.33 } },
      single: { prompt: 'Mix a string on which only mode 3 sounds.', check: s => s.start === 'mix' && s.sounding.length === 1 && s.sounding[0] === 3 && abs(s.strengths[2]) > 0.1, solution: { start: 'mix', mix: [0, 0, 0.6, 0, 0, 0] } },
      mirror: { prompt: 'Run the plucked string until its corner sits upside down at the other end.', check: s => s.start === 'pluck' && abs(s.t - 0.5) < 0.02, solution: { start: 'pluck', t: 0.5 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.55);
      const A = plot(fig, { box: topBox, x: [0, 1], y: [-1.25, 1.25], pad: { l: 26, r: 26, t: 34, b: 12 } });
      const B = plot(fig, { box: lowBox, x: [0, STRINGS], y: [-1.25, 1.45], pad: { l: 8, r: 8, t: 14, b: 22 } });
      A.frame({ xAxis: false, yAxis: false, grid: false });
      A.segment([0, 0], [1, 0], { stroke: 'muted', width: 1.75, dash: '2 6' });
      B.frame({ xAxis: false, yAxis: false, grid: false });
      footNumbers(fig, B, STRINGS, i => i + 0.5);
      A.curve((x, s) => (x < 0 || x > 1 ? NaN : stringAt(x, Object.assign({}, s, { t: 0 }))), { hue: 'muted', width: 2, dash: '2 7', show: s => s.t > 0.004 && s.t < 0.996 });
      A.area((x, s) => stringAt(x, s), 0, [0, 1], { hue: 'cobalt', fill: 0.12 });
      A.curve((x, s) => (x < 0 || x > 1 ? NaN : stringAt(x, s)), { hue: 'cobalt', width: 4.5, key: true });
      [0, 1].forEach(x => A.segment([x, -0.34], [x, 0.34], { stroke: 'ink', width: 6 }));
      A.title('The string', { corner: 'nw' });
      B.title('Its modes', { corner: 'nw' });
      /* Each mode swings inside its own envelope, n times as fast as the first. */
      const size = (s, i) => clamp(modeStrength(s, i + 1), -1.1, 1.1);
      B.draw((s, { px }) => [].concat(...range(STRINGS).map(i => {
        const a = size(s, i);
        const line = k => range(41).map(j => px(i + 0.12 + 0.76 * j / 40, k * a * sin((i + 1) * PI * j / 40)));
        const now = line(cos(TAU * (i + 1) * s.t));
        const quiet = s.silent.includes(i + 1);
        return [
          { d: pathOf(line(1).concat(line(-1).reverse()), true), hue: 'iris', fill: 0.16, stroke: false },
          { d: pathOf([px(i + 0.12, 0), px(i + 0.88, 0)]), stroke: 'muted', width: 1.5, dash: '1 5' },
          { d: pathOf(now), hue: quiet ? 'muted' : 'iris', stroke: 'hue', width: 3, marks: now }
        ];
      })));
      A.knob('p', s => [s.p, stringAt(s.p, Object.assign({}, s, { t: 0 }))], p => stick(clamp(p[0], 0.06, 0.94), [0.25, 1 / 3, 0.5, 2 / 3, 0.75], 0.012), { axis: 'x', step: 0.01, hue: 'cobalt', show: s => s.start === 'pluck' && (s.t < 0.004 || s.t > 0.996), name: 'Place of the pluck', valueText: s => `${num(s.p)} of the length` });
      range(STRINGS).forEach(i => B.knob(null, s => [i + 0.5, clamp(s.mix[i], -1, 1)], null, {
        axis: 'y', step: [1, 0.05], hue: 'iris', show: s => s.start === 'mix', name: `Strength of mode ${i + 1}`, valueText: s => num(s.mix[i]),
        to: (p, s) => ({ mix: s.mix.map((v, j) => (j === i ? clamp(round(p[1] * 20) / 20, -1, 1) : v)) })
      }));
    }
  }));

  /* ---------- Heat forgets the fine details first ---------- */
  const HEAT_MODES = 80;
  const HEAT_BARS = 10;
  const heatStore = { key: '', modes: null };
  function heatModes(s) {
    const key = [s.profile, s.ends, s.from, s.to].join('|');
    if (heatStore.key !== key) {
      const b = Math.max(s.to, s.from + 0.2);
      const modes = s.profile === 'block' ? blockModes(s.ends, s.from, b, HEAT_MODES)
        : range(9).map(n => (s.ends === 'zero' ? { 1: 0.75, 8: 0.25 } : { 0: 0.5, 1: 0.25, 8: 0.25 })[n] || 0);
      Object.assign(heatStore, { key, modes });
    }
    return heatStore.modes;
  }
  const startHeat = (x, s) => (s.profile === 'block' ? (x >= s.from && x <= s.right ? 1 : 0) : heatAt(s.ends, heatModes(s), x, 0));
  const nowHeat = (x, s) => (s.time < 1e-7 ? startHeat(x, s) : heatAt(s.ends, heatModes(s), x, s.time));
  W.register(Object.assign(stage(440, 402), {
    id: 'field.heat-modes',
    title: 'Heat forgets the fine details first',
    tags: ['heat', 'diffusion', 'modes', 'fourier', 'landau-math::pde-green-functions'],
    params: {
      profile: { default: 'block', options: ['block', 'waves'], label: 'Starting temperature' },
      ends: { default: 'zero', options: ['zero', 'insulated'], label: 'What happens at the ends' },
      from: { default: 0.6, min: 0, max: 2.9, step: 0.05, label: 'Left edge of the hot block' },
      to: { default: 1.6, min: 0.2, max: PI, step: 0.05, label: 'Right edge of the hot block' },
      clock: { default: 0.2, min: 0, max: 1, step: 0.01, label: 'Time control; time is 3 times its cube' }
    },
    derive(s) {
      const right = Math.min(PI, Math.max(s.to, s.from + 0.2));
      const time = 3 * pow(s.clock, 3);
      const q = Object.assign({}, s, { right, time });
      const modes = heatModes(q);
      const total = t => (s.ends === 'zero' ? modes.reduce((sum, c, n) => sum + (n % 2 ? 2 * c * exp(-n * n * t) / n : 0), 0) : modes[0] * PI);
      const heights = range(61).map(i => nowHeat(PI * i / 60, q));
      const now = range(HEAT_BARS + 1).map(n => modes[n] ? modes[n] * exp(-n * n * time) : 0);
      const first = Math.max(1e-12, abs(now[1]));
      return {
        right, time, modes: modes.slice(0, HEAT_BARS + 1), now, kept: total(time) / total(0), top: Math.max(...heights), bottom: Math.min(...heights),
        rest: Math.max(...now.slice(2).map(abs)) / first
      };
    },
    controls: [
      { type: 'play', key: 'clock', id: 'clock', label: 'Let it cool', duration: 9000 },
      { type: 'slider', key: 'clock', id: 'time', label: 'Time $t$', format: v => num(3 * v * v * v, 3) },
      { type: 'segmented', key: 'ends', id: 'ends', label: 'Ends', hideLabel: true, options: [{ value: 'zero', label: 'Cold ends' }, { value: 'insulated', label: 'Insulated ends' }], animate: null },
      { type: 'segmented', key: 'profile', id: 'profile', label: 'Start', hideLabel: true, options: [{ value: 'block', label: 'Hot block' }, { value: 'waves', label: 'Slow + fast wave' }], animate: null }
    ],
    readout: [
      { label: 'Heat left', value: s => `${num(100 * s.kept, 0)}%`, hue: 'persimmon' },
      { label: 'Hottest point', value: s => num(s.top) }
    ],
    describe: s => `A rod from 0 to pi with ${s.ends === 'zero' ? 'ends held at temperature zero' : 'insulated ends'}, at time ${num(s.time, 3)}. The hottest point is at ${num(s.top)} and ${num(100 * s.kept, 0)} percent of the heat is left. Mode n fades by the factor e to the minus n squared t, so mode 2 has kept ${num(100 * exp(-4 * s.time), 0)} percent of its strength and mode 8 has kept ${num(100 * exp(-64 * s.time), 0)} percent.`,
    goals: {
      'half-two': { prompt: 'Stop the clock when mode 2 has lost half of its strength.', check: s => abs(exp(-4 * s.time) - 0.5) < 0.03, solution: { clock: 0.39 } },
      'one-shape': { prompt: 'Wait until only the slowest wave is left: every other mode below 1% of mode 1.', check: s => s.ends === 'zero' && s.rest < 0.01, solution: { ends: 'zero', clock: 0.85 } },
      even: { prompt: 'Insulate the ends and wait until the rod has one temperature to within 0.05.', check: s => s.ends === 'insulated' && s.top - s.bottom < 0.05, solution: s => Object.assign({ ends: 'insulated', clock: 1 }, abs(heatModes(Object.assign({}, s, { ends: 'insulated' }))[1]) < 0.4 ? {} : { profile: 'block', from: 1.05, to: PI - 1.05 }) },
      'no-two': { prompt: 'Place the hot block so that mode 2 never appears.', check: s => s.profile === 'block' && s.ends === 'zero' && abs(s.modes[2]) < 0.012, solution: s => ({ profile: 'block', ends: 'zero', from: Math.min(s.from, 1.05), to: PI - Math.min(s.from, 1.05) }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.6);
      const A = plot(fig, { box: topBox, x: [0, PI], y: [-0.3, 1.2], pad: { l: 22, r: 22, t: 14, b: 28 } });
      const B = plot(fig, { box: lowBox, x: [-0.6, HEAT_BARS + 0.6], y: [-0.55, 0.85], pad: { l: 8, r: 8, t: 16, b: 6 } });
      const inside = f => (x, s) => (x < -1e-9 || x > PI + 1e-9 ? NaN : f(clamp(x, 0, PI), s));
      A.frame({ xAxis: false, yAxis: false, grid: false });
      B.frame({ yAxis: false, grid: false, numbers: 'x', step: [1, 100] });
      B.title('Strength of each mode', { corner: 'ne' });
      /* The knobs of the block can stand anywhere along the top, so the title goes below the rod. */
      A.title('Temperature along the rod', { corner: 'sw' });
      A.draw((s, { px }) => { const pts = s.profile === 'block' ? [[0, 0], [s.from, 0], [s.from, 1], [s.right, 1], [s.right, 0], [PI, 0]].map(p => px(...p)) : range(161).map(i => px(PI * i / 160, startHeat(PI * i / 160, s))); return { d: pathOf(pts), stroke: 'muted', width: 2, dash: '3 6', marks: pts }; });
      A.area(inside(nowHeat), 0, [0, PI], { hue: 'persimmon', fill: 0.16 });
      A.curve(inside(nowHeat), { hue: 'persimmon', width: 4, key: true });
      /* The rod itself, tinted by temperature. */
      fig.custom(ctx => {
        const s = ctx.state;
        const m = A.map(s);
        const [x0, y0] = ctx.px([m.X(0), m.Y(-0.06)]);
        const [x1, y1] = ctx.px([m.X(PI), m.Y(-0.2)]);
        const n = floor((x1 - x0) / 4);
        const cells = range(n).map(i => ctx.el('rect', { x: (x0 + (x1 - x0) * i / n).toFixed(2), y: y0, width: ((x1 - x0) / n).toFixed(2), height: y1 - y0, 'shape-rendering': 'crispEdges', hue: 'persimmon', fill: clamp(nowHeat(PI * (i + 0.5) / n, s), 0, 1), stroke: false }));
        return cells.concat(ctx.el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 4, stroke: 'ink' }));
      }, { layer: 'fill' });
      const slim = 0.62;
      B.bars(s => s.modes.map((v, n) => ({ x: n, y: v, width: slim, hue: 'muted', fill: 0.24 })), { gap: 0, round: 3 });
      B.bars(s => s.now.map((v, n) => ({ x: n, y: v, width: slim, hue: 'persimmon' })), { gap: 0, round: 3 });
      const edge = (key, spot, name) => A.knob(key, s => [spot(s), 1], p => p[0], { axis: 'x', step: 0.05, snap: 0.05, hue: 'ink', show: s => s.profile === 'block', name, valueText: s => num(spot(s)) });
      edge('from', s => s.from, 'Left edge of the hot block');
      edge('to', s => s.right, 'Right edge of the hot block');
    }
  }));

  /* ---------- Point responses add up ---------- */
  const LOADS = { point: () => 1, uniform: () => 1, ramp: q => 2 * q };
  const SMOOTH = {
    uniform: { fixed: x => x * (1 - x) / 2, free: x => x - x * x / 2 },
    ramp: { fixed: x => (x - x * x * x) / 3, free: x => x - x * x * x / 3 }
  };
  const pushes = s => (s.load === 'point' ? [[s.xi, 1]] : range(s.n).map(i => { const q = (i + 0.5) / s.n; return [q, LOADS[s.load](q) / s.n]; }));
  const lifted = (x, s) => pushes(s).reduce((sum, [q, f]) => sum + f * green(s.ends, x, q), 0);
  W.register(Object.assign(stage(380, 392), {
    id: 'field.green-response',
    title: 'Point responses add up',
    tags: ['green functions', 'superposition', 'boundary values', 'landau-math::pde-green-functions'],
    params: {
      load: { default: 'point', options: Object.keys(LOADS), label: 'Load' },
      ends: { default: 'fixed', options: ['fixed', 'free'], label: 'Right end' },
      xi: { default: 0.3, min: 0.05, max: 0.95, step: 0.05, label: 'Place of the point load' },
      x: { default: 0.6, min: 0.05, max: 0.95, step: 0.05, label: 'Reading point' },
      n: { default: 3, min: 1, max: 24, step: 1, discrete: true, label: 'Number of point loads' }
    },
    derive(s) {
      const exact = s.load === 'point' ? null : SMOOTH[s.load][s.ends];
      const grid = range(201).map(i => i / 200);
      const peak = Math.max(...grid.map(x => lifted(x, s)));
      const gap = exact ? Math.max(...grid.map(x => abs(lifted(x, s) - exact(x)))) / Math.max(...grid.map(exact)) : 0;
      return { u: lifted(s.x, s), swapped: green(s.ends, s.xi, s.x), peak, gap };
    },
    controls: [
      { type: 'segmented', key: 'load', id: 'load', label: 'Load', hideLabel: true, options: [{ value: 'point', label: 'One point' }, { value: 'uniform', label: 'Even' }, { value: 'ramp', label: 'Growing' }], animate: null },
      { type: 'stepper', key: 'n', id: 'n', label: 'Point loads', show: s => s.load !== 'point' },
      { type: 'button', id: 'swap', label: 'Swap load and reading', set: s => ({ xi: s.x, x: s.xi }), show: s => s.load === 'point' },
      { type: 'segmented', key: 'ends', id: 'ends', label: 'Right end', options: [{ value: 'fixed', label: 'Held' }, { value: 'free', label: 'Free to slide' }], animate: null }
    ],
    readout: [
      { label: 'Height at $x$', value: s => num(s.u, 3), hue: 'cobalt' },
      { label: 'Highest point', value: s => num(s.peak, 3) },
      { label: 'Gap to the smooth load', value: s => `${num(100 * s.gap, 1)}%`, show: s => s.load !== 'point' }
    ],
    describe: s => `A string held at 0${s.ends === 'fixed' ? ' and at 1' : ', with its right end free to slide'}. ${s.load === 'point' ? `One unit push at ${num(s.xi)} lifts it into a tent.` : `${s.n} point pushes stand in for ${s.load === 'uniform' ? 'an even' : 'a growing'} load, and their tents add up to a curve that misses the smooth answer by at most ${num(100 * s.gap, 1)} percent of its height.`} At ${num(s.x)} the string is ${num(s.u, 3)} high. The highest point is ${num(s.peak, 3)}.`,
    goals: {
      quarter: { prompt: 'Place one push so that it lifts the held string as high as possible.', check: s => s.load === 'point' && s.ends === 'fixed' && s.peak > 0.2495, solution: { load: 'point', ends: 'fixed', xi: 0.5 } },
      swap: { prompt: 'Exchange the push at 0.3 and the reading point at 0.6. What happens to the reading?', check: s => s.load === 'point' && abs(s.xi - 0.6) < 0.011 && abs(s.x - 0.3) < 0.011, solution: { load: 'point', xi: 0.6, x: 0.3 } },
      smooth: { prompt: 'Use enough point loads to match a smooth load within 1%.', check: s => s.load !== 'point' && s.gap < 0.01, solution: s => ({ load: s.load === 'point' ? 'uniform' : s.load, n: 20 }) },
      slide: { prompt: 'Free the right end and make one push lift it to 0.8.', check: s => s.load === 'point' && s.ends === 'free' && abs(s.peak - 0.8) < 0.011, solution: { load: 'point', ends: 'free', xi: 0.8 } }
    },
    build(fig) {
      const top = fig.follow(s => (s.ends === 'free' ? (s.load === 'point' ? 1.02 : s.load === 'uniform' ? 0.56 : 0.74) : s.load === 'point' ? 0.29 : 0.15), 'glide');
      const A = plot(fig, { box: (w, h) => [0, 0, w, h], x: [0, 1], y: () => [-0.3 * top(), top()], pad: { l: 24, r: 24, t: 26, b: 8 } });
      const free = s => s.ends === 'free';
      A.frame({ xAxis: false, yAxis: false, grid: false });
      A.segment([0, 0], [1, 0], { stroke: 'muted', width: 1.75, dash: '2 6' });
      const inside = f => (x, s) => (x < -1e-9 || x > 1 + 1e-9 ? NaN : f(x, s));
      /* One tent for each push. */
      A.draw((s, { px }) => pushes(s).map(([q, f]) => ({ d: pathOf([px(0, 0), px(q, f * green(s.ends, q, q)), px(1, f * green(s.ends, 1, q)), px(1, 0)], true), hue: 'persimmon', fill: s.load === 'point' ? 0.16 : 0.12, stroke: s.load === 'point' ? false : 'hue', width: 1.25 })), { layer: 'fill', quiet: true });
      A.curve(inside((x, s) => (s.load === 'point' ? NaN : SMOOTH[s.load][s.ends](x))), { hue: 'muted', width: 8, opacity: 0.34 });
      A.curve(inside(lifted), { hue: 'cobalt', width: 4.5, key: true });
      /* The pushes, longer for a stronger push. */
      A.draw((s, { m, px }) => {
        const list = pushes(s);
        const most = Math.max(...list.map(p => p[1]));
        const marks = [];
        const d = list.map(([q, f]) => {
          const len = (s.load === 'point' ? 44 : 14 + 28 * f / most);
          const [x, y] = px(q, 0);
          const tip = y + 5;
          const w = s.load === 'point' ? 7 : clamp(m.sx / s.n / 3.4, 2.5, 5.5);
          marks.push([x, tip], [x, tip + len]);
          return `M${x.toFixed(1)} ${(tip + len).toFixed(1)}V${tip.toFixed(1)}M${(x - w).toFixed(1)} ${(tip + w * 1.1).toFixed(1)}L${x.toFixed(1)} ${tip.toFixed(1)}L${(x + w).toFixed(1)} ${(tip + w * 1.1).toFixed(1)}`;
        }).join('');
        return { d, hue: 'persimmon', stroke: 'hue', width: s.load === 'point' ? 4 : 2.25, marks };
      });
      A.point([0, 0], { r: 7 });
      A.point([1, 0], { r: 7, show: s => !free(s) });
      A.segment(() => [1, -0.12 * top()], () => [1, 0.96 * top()], { stroke: 'ink', width: 3, show: free });
      A.point(s => [1, lifted(1, s)], { r: 7, open: true, hue: 'ink', show: free });
      A.segment(s => [s.x, 0], s => [s.x, s.u], { hue: 'cobalt', width: 2.5, dash: '2 6' });
      A.point(s => [s.xi, lifted(s.xi, s)], { hue: 'persimmon', r: 6, show: s => s.load === 'point' });
      A.label(s => [s.x, 0], 'x', { hue: 'cobalt', prefer: 's', r: 6, pin: true, halo: false, show: s => s.load === 'point' && abs(s.x - s.xi) > 0.12 });
      A.knob('xi', s => [s.xi, -0.2 * top()], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'persimmon', show: s => s.load === 'point', name: 'Place of the push', label: { tex: '\\xi', prefer: 'e' }, valueText: s => num(s.xi) });
      A.knob('x', s => [s.x, s.u], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'cobalt', name: 'Reading point', valueText: s => `x ${num(s.x)}, height ${num(s.u, 3)}` });
    }
  }));

  /* ====================================================================================================
     The complex plane
     ==================================================================================================== */
  const halves = (share, narrowShare = 0.5) => [
    (w, h, narrow) => (narrow ? [0, (h - GAP) * (1 - narrowShare) + GAP, w, h] : [0, 0, (w - GAP) * share, h]),
    (w, h, narrow) => (narrow ? [0, 0, w, (h - GAP) * (1 - narrowShare)] : [(w - GAP) * share + GAP, 0, w, h])
  ];
  /* TeX for a complex number, with a true zero and no unit coefficient. */
  function complexTex(z, digits = 2) {
    const text = v => String(Number(abs(v).toFixed(digits)));
    const [a, b] = z.map(v => Number(v.toFixed(digits)));
    if (!b) return `${a < 0 ? '-' : ''}${text(a)}`;
    const im = `${text(b) === '1' ? '' : text(b)}i`;
    return a ? `${a < 0 ? '-' : ''}${text(a)} ${b < 0 ? '-' : '+'} ${im}` : `${b < 0 ? '-' : ''}${im}`;
  }
  const complexSay = z => complexTex(z).replace(/-/g, 'minus ').replace(/\+/g, 'plus');

  /* ---------- A loop counts residues ---------- */
  const POLES = {
    three: { label: 'Three poles', say: 'three simple poles', list: [{ at: [-1.3, 0.5], res: [1, 0], tex: '1' }, { at: [1.2, -0.8], res: [2, 0], tex: '2' }, { at: [0.9, 1.2], res: [-1, 0], tex: '-1' }] },
    lorentz: { label: '$\\frac{1}{1 + z^2}$', say: '1 over 1 plus z squared', list: [{ at: [0, 1], res: [0, -0.5], tex: '-\\tfrac{i}{2}' }, { at: [0, -1], res: [0, 0.5], tex: '\\tfrac{i}{2}' }] },
    double: { label: '$\\frac{1}{z^2}$', say: '1 over z squared', list: [{ at: [0, 0], res: [0, 0], tex: '0', double: true }] }
  };
  /* The integral from angle 0 to each of n equal steps, divided by 2 pi i. Logarithms are followed continuously, so no step size limits it. */
  function loopTotals(poles, center, radius, turn, n) {
    const at = i => [center[0] + radius * cos(turn * TAU * i / n), center[1] + radius * sin(turn * TAU * i / n)];
    const out = [[0, 0]];
    const angles = poles.map(() => 0);
    const start = at(0);
    let before = start;
    for (let i = 1; i <= n; i++) {
      const z = i === n ? start : at(i);
      let sum = [0, 0];
      poles.forEach((p, k) => {
        const [u, v, o] = [C.sub(before, p.at), C.sub(z, p.at), C.sub(start, p.at)];
        if (p.double) { sum = C.add(sum, C.sub(C.div([1, 0], o), C.div([1, 0], v))); return; }
        angles[k] += atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]);
        sum = C.add(sum, C.mul(p.res, [log(hypot(v[0], v[1]) / hypot(o[0], o[1])), angles[k]]));
      });
      out.push([sum[1] / TAU, -sum[0] / TAU]);
      before = z;
    }
    return out;
  }
  FM.loopTotals = loopTotals;
  const PLANE = [3.3, 2.5];
  /* Finds a place for each residue label, in stage pixels with y upward. A label stays near its pole and clear of
     the loop, the knobs, the axis names, the other poles, and the other labels.
     poles: [{ x, y, w, h }]; loop: { x, y, r }; frame: [left, bottom, right, top]; axes: [x, y]; avoid: [{ x, y, w, h }], centered boxes. */
  const boxGap = (a, b) => Math.max(abs(a.x - b.x) - (a.w + b.w) / 2, abs(a.y - b.y) - (a.h + b.h) / 2);
  function ringGap(box, loop) {
    const [dx, dy] = [abs(box.x - loop.x), abs(box.y - loop.y)];
    const near = hypot(Math.max(0, dx - box.w / 2), Math.max(0, dy - box.h / 2));
    const far = hypot(dx + box.w / 2, dy + box.h / 2);
    return near > loop.r ? near - loop.r : loop.r - far;
  }
  function residueSpots({ poles, loop, frame, axes, avoid }) {
    const miss = (gap, wanted, price) => (gap >= wanted ? 0 : price + 2 * Math.min(40, wanted - gap));
    const sets = poles.map((p, i) => {
      const found = [];
      [13, 19, 27, 37, 49, 63].forEach(far => range(16).forEach(k => {
        const u = [cos(k * PI / 8), sin(k * PI / 8)];
        const side = u.map(v => clamp(v * 1.4143, -1, 1) / 2);
        const box = { x: p.x + u[0] * far + side[0] * p.w, y: p.y + u[1] * far + side[1] * p.h, w: p.w, h: p.h };
        const inner = Math.min(box.x - p.w / 2 - frame[0], frame[2] - box.x - p.w / 2, box.y - p.h / 2 - frame[1], frame[3] - box.y - p.h / 2);
        if (inner < 4) return;
        const reach = q => hypot(Math.max(0, abs(q.x - box.x) - p.w / 2), Math.max(0, abs(q.y - box.y) - p.h / 2));
        let cost = 0.6 * far + 2 * (1 - u[1]) + miss(ringGap(box, loop), 5, 90);
        avoid.forEach(q => { cost += miss(boxGap(box, q), 4, 120); });
        poles.forEach((q, j) => { if (j !== i) cost += miss(boxGap(box, { x: q.x, y: q.y, w: 16, h: 16 }), 3, 120) + (reach(q) < reach(p) ? 40 : 0); });
        cost += miss(abs(box.x - axes[0]) - p.w / 2, 3, 12) + miss(abs(box.y - axes[1]) - p.h / 2, 2, 12);
        found.push(Object.assign(box, { cost }));
      }));
      return found.length ? found : [{ x: p.x, y: p.y, w: p.w, h: p.h, cost: 0 }];
    });
    /* Labels choose in turn. The cheapest order wins, and the search stops once every label has its cheapest place. */
    const orders = poles.length < 2 ? [[0]] : poles.length === 2 ? [[0, 1], [1, 0]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    const least = sets.reduce((sum, set) => sum + Math.min(...set.map(box => box.cost)), 0);
    let best = null;
    orders.forEach(order => {
      if (best && best.total < least + 1e-9) return;
      const spots = [];
      let total = 0;
      order.forEach(i => {
        const taken = spots.filter(Boolean);
        let pick = null;
        let price = Infinity;
        sets[i].forEach(box => { const c = taken.reduce((sum, q) => sum + miss(boxGap(box, q), 3, 120), box.cost); if (c < price) { price = c; pick = box; } });
        spots[i] = pick;
        total += price;
      });
      if (!best || total < best.total - 1e-9) best = { total, spots };
    });
    return best.spots;
  }
  /* The size knob sits on the right of the loop, or on the left when the right side leaves the plane. */
  const sizeSide = s => (s.cx + s.r <= PLANE[0] - 0.1 ? 1 : -1);
  /* Lays out the labels of the plane for the plot map m. The axis names come first, each at a spot of its axis that the loop leaves free.
     A small plane shows bare values and one caption in the corner. */
  function contourPlaces(s, m, small) {
    const loop = { x: m.X(s.cx), y: m.Y(s.cy), r: s.r * m.sx };
    const knobs = [0, sizeSide(s) * s.r].map(d => ({ x: m.X(s.cx + d), y: loop.y, w: 30, h: 30 }));
    const axes = [m.X(0), m.Y(0)];
    const clear = q => Math.min(ringGap(q, loop), ...knobs.map(k => boxGap(q, k)));
    const name = (...list) => list.find(q => clear(q) >= 2) || list.reduce((best, q) => (clear(q) > clear(best) ? q : best));
    const spot = (x, y) => ({ x, y, w: 24, h: 20 });
    const im = name(spot(axes[0] + 20, m.t - 16), spot(axes[0] - 20, m.t - 16));
    const before = Math.max(axes[0] + 30, loop.x - loop.r - 20);
    const re = name(spot(m.r - 24, axes[1] + 15), spot(m.r - 24, axes[1] - 16), spot(before, axes[1] + 15), spot(before, axes[1] - 16));
    const poles = POLES[s.fn].list.map(p => ({ x: m.X(p.at[0]), y: m.Y(p.at[1]), w: (small ? 14 : 67) + (p.tex.includes('-') ? 15 : 0), h: 24 }));
    const note = small ? name(...[m.l + 42, m.r - 42].map(x => ({ x, y: m.b + 19, w: 62, h: 20 }))) : null;
    return { loop, knobs, im, re, note, res: residueSpots({ poles, loop, frame: [m.l, m.b, m.r, m.t], axes, avoid: [im, re, note, ...knobs].filter(Boolean) }) };
  }
  Object.assign(FM, { residueSpots, contourPlaces, ringGap, boxGap });
  FM.POLES = POLES;
  W.register(Object.assign(stage(372, 404), {
    id: 'field.contour-poles',
    title: 'A loop counts what it encloses',
    tags: ['complex', 'residues', 'contour', 'landau-math-methods::residues-and-contours'],
    params: {
      fn: { default: 'three', options: Object.keys(POLES), label: 'Function' },
      cx: { default: -1.7, min: -2.6, max: 2.6, step: 0.1, label: 'Center of the loop, real part' },
      cy: { default: -0.1, min: -1.9, max: 1.9, step: 0.1, label: 'Center of the loop, imaginary part' },
      r: { default: 1, min: 0.3, max: 2.3, step: 0.1, label: 'Radius of the loop' },
      turn: { default: 1, options: [1, -1], discrete: true, label: 'Direction of travel' },
      walk: { default: 1, min: 0, max: 1, label: 'Part of the loop walked' }
    },
    derive(s) {
      const list = POLES[s.fn].list;
      const far = list.map(p => hypot(p.at[0] - s.cx, p.at[1] - s.cy) - s.r);
      const inside = far.map(d => d < 0);
      const touching = far.some(d => abs(d) < 0.03);
      const total = list.reduce((sum, p, i) => (inside[i] ? C.add(sum, [s.turn * p.res[0], s.turn * p.res[1]]) : sum), [0, 0]);
      return { inside, count: inside.filter(Boolean).length, touching, total, re: total[0], im: total[1], value: [-TAU * total[1], TAU * total[0]] };
    },
    controls: [
      { type: 'play', key: 'walk', id: 'walk', label: 'Walk the loop', duration: 5000 },
      { type: 'segmented', key: 'fn', id: 'fn', label: 'Function', hideLabel: true, options: Object.keys(POLES).map(value => ({ value, label: POLES[value].label })), animate: null },
      { type: 'toggle', key: 'turn', id: 'turn', label: 'Clockwise', values: [1, -1] }
    ],
    readout: [
      { label: 'Signed residue sum', value: s => (s.touching ? 'a pole is on the loop' : `$${complexTex(s.total)}$`), hue: 'iris' },
      { label: '$\\oint f\\,dz$', value: s => (s.touching ? 'undefined' : `$2\\pi i \\times ${s.total[0] < 0 || (s.total[1] && s.total[0]) || s.total[1] < 0 ? `(${complexTex(s.total)})` : complexTex(s.total)} = ${complexTex(s.value)}$`) }
    ],
    describe: s => `The complex plane for ${POLES[s.fn].say}. A ${s.turn > 0 ? 'counterclockwise' : 'clockwise'} circle of radius ${num(s.r, 1)} is centered at ${complexSay([s.cx, s.cy])}. ${s.touching ? 'A pole lies on the circle, so the integral is not defined.' : `It encloses ${s.count} ${s.count === 1 ? 'pole' : 'poles'}, and the integral divided by 2 pi i is ${complexSay(s.total)}.`}`,
    goals: {
      cancel: { prompt: 'Enclose two poles whose residues cancel.', check: s => !s.touching && s.fn === 'three' && s.count === 2 && hypot(s.re, s.im) < 1e-9, solution: { fn: 'three', cx: -0.2, cy: 0.9, r: 1.6 } },
      three: { prompt: 'Make the residues inside the loop add up to 3.', check: s => !s.touching && abs(s.re - 3) < 1e-9, solution: { fn: 'three', turn: 1, cx: -0.2, cy: -0.5, r: 1.7 } },
      upper: { prompt: 'For $1/(1 + z^2)$, make the integral equal to $\\pi$.', check: s => !s.touching && s.fn === 'lorentz' && abs(s.value[0] - PI) < 1e-9, solution: { fn: 'lorentz', turn: 1, cx: 0, cy: 1, r: 1 } },
      'double-zero': { prompt: 'Enclose a pole and still get zero.', check: s => !s.touching && s.fn === 'double' && s.count === 1, solution: { fn: 'double', cx: 0, cy: 0, r: 1 } }
    },
    build(fig) {
      const [left, right] = halves(0.6, 0.62);
      const A = plot(fig, { box: left, x: [-PLANE[0], PLANE[0]], y: [-PLANE[1], PLANE[1]], equal: true, pad: { l: 6, r: 6, t: 6, b: 6 } });
      const B = plot(fig, { box: right, x: [-1.5, 3.3], y: [-1.3, 1.3], equal: true, pad: { l: 8, r: 8, t: 8, b: 8 } });
      const list = s => POLES[s.fn].list;
      const STEPS = 240;
      const store = { key: '', path: null };
      const path = s => {
        const key = [s.fn, s.cx, s.cy, s.r, s.turn].join('|');
        if (store.key !== key) Object.assign(store, { key, path: loopTotals(list(s), [s.cx, s.cy], s.r, s.turn, STEPS) });
        return store.path;
      };
      const rim = (s, u) => [s.cx + s.r * cos(s.turn * TAU * u), s.cy + s.r * sin(s.turn * TAU * u)];
      A.frame({ numbers: false, step: 1 });
      B.frame({ step: 1 });
      B.title('Total so far $/\\,2\\pi i$', { corner: 'se' });
      A.draw((s, { px }) => {
        const pts = range(97).map(i => px(...rim(s, i / 96)));
        const done = range(97).map(i => px(...rim(s, s.walk * i / 96)));
        /* Two arrowheads show the direction of travel. */
        const heads = [0.3, 0.8].map(u => {
          const [x, y] = px(...rim(s, u));
          const a = s.turn * TAU * u + s.turn * PI / 2;
          const wing = k => [x - 11 * cos(a + k * 0.5), y + 11 * sin(a + k * 0.5)];
          return `M${wing(1).join(' ')}L${x} ${y}L${wing(-1).join(' ')}`;
        }).join('');
        const hue = s.touching ? 'rose' : 'cobalt';
        return [
          { d: pathOf(pts, true), hue, fill: 0.1, stroke: false },
          { d: pathOf(pts, true), hue, stroke: 'hue', width: 2.5, opacity: 0.35, marks: pts },
          { d: pathOf(done), hue, stroke: 'hue', width: 4 },
          { d: heads, hue, stroke: 'hue', width: 4 }
        ];
      }, { key: true });
      const places = { key: '', found: null };
      const spots = s => {
        const m = A.map(s);
        const key = [s.fn, s.cx, s.cy, s.r, m.sx, m.l, m.r, m.b, m.t].join('|');
        if (places.key !== key) Object.assign(places, { key, found: contourPlaces(s, m, cramped(fig)) });
        return places.found;
      };
      const pinned = { prefer: 'c', r: 0, pin: true, halo: true, priority: 5 };
      fig.label(s => { const q = spots(s).note; return q ? [q.x, q.y] : [NaN, NaN]; }, 'Residues', Object.assign({ text: true, size: 'sm', show: () => cramped(fig) }, pinned));
      ['re', 'im'].forEach((key, i) => fig.label(s => { const q = spots(s)[key]; return [q.x, q.y]; }, ['\\mathrm{Re}', '\\mathrm{Im}'][i], pinned));
      range(3).forEach(i => {
        const there = s => !!list(s)[i];
        const at = s => (there(s) ? list(s)[i].at : [NaN, NaN]);
        const hue = s => (s.inside[i] ? 'iris' : 'muted');
        A.draw((s, { px }) => {
          if (!there(s)) return null;
          const [x, y] = px(...at(s));
          const k = list(s)[i].double ? 9 : 7;
          return { d: `M${x - k} ${y - k}l${2 * k} ${2 * k}m0 ${-2 * k}l${-2 * k} ${2 * k}`, hue: hue(s), stroke: 'hue', width: 4.5, marks: [[x, y]] };
        });
        fig.label(s => { const q = spots(s).res[i]; return q ? [q.x, q.y] : [NaN, NaN]; }, s => (there(s) ? `${cramped(fig) ? '' : '\\mathrm{Res} = '}${list(s)[i].tex}` : ''), Object.assign({ hue, show: there }, pinned));
      });
      B.draw((s, { px }) => {
        const pts = path(s).slice(0, round(s.walk * STEPS) + 1).map(p => px(...p));
        return s.touching ? null : { d: pathOf(pts), hue: 'iris', stroke: 'hue', width: 3.5, marks: pts };
      });
      B.point([0, 0], { r: 5 });
      B.point(s => (s.touching ? [NaN, NaN] : path(s)[round(s.walk * STEPS)]), { hue: 'iris', r: 7.5, key: true });
      A.point(s => rim(s, s.walk), { hue: 'cobalt', r: 6, show: s => s.walk < 0.999 });
      A.knob(null, s => [s.cx, s.cy], null, {
        hue: 'cobalt', step: 0.1, name: 'Move the loop', valueText: s => `center ${complexSay([s.cx, s.cy])}`,
        to: p => ({ cx: clamp(round(p[0] * 20) / 20, -2.6, 2.6), cy: clamp(round(p[1] * 20) / 20, -1.9, 1.9) })
      });
      A.knob('r', s => [s.cx + sizeSide(s) * s.r, s.cy], (p, s) => clamp(sizeSide(s) * (p[0] - s.cx), 0.3, Math.min(2.3, PLANE[0] - 0.1 - sizeSide(s) * s.cx)), { axis: 'x', step: 0.1, hue: 'ink', name: 'Size of the loop', valueText: s => `radius ${num(s.r, 1)}` });
    }
  }));

  /* ---------- A pole sets the time response ---------- */
  function poleResponse(s, t) {
    const { sigma: a, omega: w } = s;
    if (s.drive === 'push') return exp(a * t) * cos(w * t);
    if (w < 1e-9) return abs(a) < 1e-9 ? t : (exp(a * t) - 1) / a;
    return (1 - exp(a * t) * (cos(w * t) - a / w * sin(w * t))) / (a * a + w * w);
  }
  FM.poleResponse = poleResponse;
  const shiftTex = a => (abs(a) < 0.005 ? 's' : `s ${a < 0 ? '+' : '-'} ${short(abs(a), 1)}`);
  function transformTex(s) {
    const base = shiftTex(s.sigma);
    const group = base === 's' ? 's' : `(${base})`;
    const square = `${group}^2 + ${short(s.omega * s.omega, 2)}`;
    if (s.drive === 'push') return s.omega ? `\\frac{${base}}{${square}}` : `\\frac{1}{${base}}`;
    return s.omega ? `\\frac{1}{s\\,[${square}]}` : `\\frac{1}{s${group === 's' ? '^2' : group}}`;
  }
  const LONG = 5;
  W.register(Object.assign(stage(372, 404), {
    id: 'field.laplace-poles',
    title: 'Where the pole sits, how the signal moves',
    tags: ['laplace', 'complex', 'response', 'landau-math-methods::laplace-response'],
    params: {
      sigma: { default: -0.6, min: -4, max: 2, step: 0.1, label: 'Real part of the pole' },
      omega: { default: 3, min: 0, max: 5, step: 0.1, label: 'Imaginary part of the pole' },
      drive: { default: 'push', options: ['push', 'step'], label: 'Input' },
      sides: { default: true, label: 'Name the fading and the growing side of the plane' }
    },
    derive(s) {
      const size = s.omega > 0 ? s.sigma * s.sigma + s.omega * s.omega : -s.sigma;
      const trend = abs(s.sigma) < 0.01 ? 'steady' : s.sigma < 0 ? 'fades' : 'grows';
      return { trend, limit: s.drive === 'step' && s.sigma < -0.01 ? 1 / size : s.drive === 'push' && s.sigma < -0.01 ? 0 : NaN, slow: s.sigma < -0.01 ? -1 / s.sigma : Infinity };
    },
    controls: [
      { type: 'segmented', key: 'drive', id: 'drive', label: 'Input', hideLabel: true, options: [{ value: 'push', label: 'One push' }, { value: 'step', label: 'Steady input' }], animate: null }
    ],
    readout: [
      { label: '$F(s)$', value: s => `$${transformTex(s)}$` },
      { label: 'Signal', value: s => ({ steady: s.omega ? 'keeps swinging' : 'does not fade', fades: `${s.omega ? 'swings and ' : ''}${s.drive === 'step' ? 'settles' : 'fades'}`, grows: s.omega ? 'swings and grows' : 'grows' }[s.trend]), hue: 'cobalt' },
      { label: 'Settles at', value: s => num(s.limit, 3), show: s => s.drive === 'step' && Number.isFinite(s.limit) }
    ],
    describe: s => `The s-plane with ${s.omega ? `a pair of poles at ${num(s.sigma, 1)} plus and minus ${num(s.omega, 1)} i` : `one real pole at ${num(s.sigma, 1)}`}${s.drive === 'step' ? ' and a pole at 0 from the steady input' : ''}. Beside it, the signal over time ${s.trend === 'steady' ? 'neither fades nor grows' : s.trend === 'fades' && s.drive === 'step' ? 'settles' : s.trend}${s.omega ? ` and swings with period ${num(TAU / s.omega)}` : ''}.${s.trend === 'fades' ? ` The fading part shrinks by the factor e every ${num(s.slow)}.` : ''}`,
    goals: {
      swing: { prompt: 'Place the poles so that the signal swings forever at the same height.', check: s => abs(s.sigma) < 0.05 && s.omega > 0.9, solution: s => ({ sigma: 0, omega: s.omega < 1 ? 3 : s.omega }) },
      grow: { prompt: 'Place a real pole so that the signal grows without swinging.', check: s => s.sigma > 0.15 && s.omega === 0, solution: { sigma: 0.4, omega: 0 } },
      'fade-half': { prompt: 'Make the signal shrink by the factor $e$ every 0.5, without swinging.', check: s => s.drive === 'push' && abs(s.sigma + 2) < 0.051 && s.omega === 0, solution: { drive: 'push', sigma: -2, omega: 0 } },
      'settle-half': { prompt: 'Switch on a steady input. Find a real pole that lets the signal settle at $\\tfrac{1}{2}$.', check: s => s.drive === 'step' && s.omega === 0 && abs(s.limit - 0.5) < 0.014, solution: { drive: 'step', sigma: -2, omega: 0 } }
    },
    build(fig) {
      const [left, right] = halves(0.46, 0.56);
      const A = plot(fig, { box: left, x: [-4.5, 2.5], y: [-5.6, 5.6], pad: { l: 6, r: 6, t: 6, b: 6 } });
      const band = fig.follow(s => (s.drive === 'push' ? [-1.3, 1.6] : [0, 1.75 * clamp(Number.isFinite(s.limit) ? s.limit : 1.6, 0.03, 4)]), 'glide');
      const B = plot(fig, { box: right, x: [0, LONG], y: () => { const [lo, hi] = band(); return [lo === 0 ? -0.09 * hi : lo, hi]; }, pad: { l: 40, r: 12, t: 22, b: 10 } });
      A.frame({ step: s => [1, 2], xLabel: '\\mathrm{Re}\\,s', yLabel: '\\mathrm{Im}\\,s' });
      B.frame({ xLabel: 't' });
      A.draw((s, { X, Y, m }) => {
        const strip = (a, b) => pathOf([[X(a), Y(m.y[0])], [X(b), Y(m.y[0])], [X(b), Y(m.y[1])], [X(a), Y(m.y[1])]], true);
        return [{ d: strip(m.x[0], 0), hue: 'teal', fill: 0.09, stroke: false }, { d: strip(0, m.x[1]), hue: 'rose', fill: 0.12, stroke: false }];
      }, { layer: 'back', quiet: true });
      A.title('fades', { corner: 'sw', hue: 'teal', show: s => s.sides });
      A.title('grows', { corner: 'se', hue: 'rose', show: s => s.sides });
      const cross = (at, hue, show) => A.draw((s, { px }) => {
        const q = at(s);
        if (!show(s)) return null;
        const [x, y] = px(...q);
        return { d: `M${x - 7} ${y - 7}l14 14m0 -14l-14 14`, hue, stroke: 'hue', width: 4.5, marks: [[x, y]] };
      });
      cross(s => [s.sigma, -s.omega], 'cobalt', s => s.omega > 0);
      cross(() => [0, 0], 'persimmon', s => s.drive === 'step');
      A.segment(s => [s.sigma, -s.omega], s => [s.sigma, s.omega], { stroke: 'muted', width: 1.75, dash: '2 6', show: s => s.omega > 0.4 });
      A.segment([0, 0], s => [s.sigma, 0], { hue: 'cobalt', width: 3, opacity: 0.5 });
      /* The envelope e^(sigma t) carries the real part; the swing inside it carries the imaginary part. */
      const wall = k => (t, s) => (t < 0 ? NaN : s.drive === 'push' ? k * exp(s.sigma * t) : NaN);
      B.area(wall(1), (t, s) => wall(-1)(t, s), [0, LONG + 1], { hue: 'cobalt', fill: 0.1 });
      [1, -1].forEach(k => B.curve(wall(k), { hue: 'cobalt', width: 1.75, dash: '3 6', opacity: 0.8 }));
      B.segment(s => [0, s.limit], s => [LONG, s.limit], { hue: 'persimmon', width: 2, dash: '3 6', show: s => s.drive === 'step' && Number.isFinite(s.limit) });
      B.curve((t, s) => (t < 0 ? NaN : poleResponse(s, t)), { hue: 'cobalt', width: 4, key: true });
      B.point(s => [s.slow, 1 / Math.E], { hue: 'cobalt', open: true, r: 6, show: s => s.drive === 'push' && s.slow < LONG });
      B.label(s => [s.slow, 1 / Math.E], 'e^{\\sigma t} = \\tfrac{1}{e}', { hue: 'cobalt', prefer: 'ne', r: 9, optional: true, show: s => s.drive === 'push' && s.slow < 0.72 * LONG });
      A.knob(null, s => [s.sigma, s.omega], null, {
        hue: 'cobalt', step: 0.1, name: 'Pole', valueText: s => `real part ${num(s.sigma, 1)}, imaginary part ${num(s.omega, 1)}`,
        /* A pointer near an axis settles on it; an arrow key moves by single steps. */
        to: (p, s) => {
          const settle = (v, now) => { const q = round(v * 10) / 10; return abs(v) < 0.16 && abs(v - now) > 0.1001 ? 0 : q; };
          return { sigma: clamp(settle(p[0], s.sigma), -4, 2), omega: clamp(settle(Math.max(0, p[1]), s.omega), 0, 5) };
        }
      });
    }
  }));

  /* ---------- Large parameters sharpen a peak ---------- */
  /* Integrands scaled by their highest value. `two` has a tall peak near 1 and a lower one near -1. */
  const phi = x => -pow(x * x - 1, 2) + 0.15 * x;
  const TALL = bisect(x => -4 * x * (x * x - 1) + 0.15, 0.6, 1.4);
  const DIP = bisect(x => -4 * x * (x * x - 1) + 0.15, -0.3, 0.3);
  const factorialBump = (u, n) => (u <= 0 ? 0 : exp(n * (log(u) - u + 1)));
  const twoPeaks = (x, l) => exp(l * (phi(x) - phi(TALL)));
  /* Stirling's estimate divided by n!. */
  const stirlingRatio = n => sqrt(TAU * n) * exp(n * log(n) - n) / gamma(n + 1);
  const peakStore = new Map();
  function peakShare(l) {
    const key = l.toFixed(3);
    if (!peakStore.has(key)) {
      if (peakStore.size > 600) peakStore.clear();
      const right = simpson(x => twoPeaks(x, l), DIP, 3, 600);
      const all = right + simpson(x => twoPeaks(x, l), -3, DIP, 600);
      peakStore.set(key, right / all);
    }
    return peakStore.get(key);
  }
  /* Sum of the first n terms of 1/x - 1/x^2 + 2/x^3 - ..., the expansion of the integral of e^(-x t) / (1 + t). */
  function cutSeries(x, n) {
    let term = 1 / x;
    let sum = 0;
    for (let k = 0; k < n; k++) { sum += term; term *= -(k + 1) / x; }
    return sum;
  }
  const cutError = (x, n) => abs(cutSeries(x, n) - expE1(x));
  Object.assign(FM, { stirlingRatio, peakShare, cutSeries, cutError });
  const MOST = 25;
  const bestCut = x => range(MOST).map(i => i + 1).reduce((best, n) => (cutError(x, n) < cutError(x, best) ? n : best), 1);
  /* The first cut past the best one whose error is twice that of a single term. */
  const worseCut = x => range(MOST).map(i => i + 1).find(n => n > bestCut(x) && cutError(x, n) > 2 * cutError(x, 1)) || MOST;
  const PEAKS = {
    factorial: { label: '$n!$', view: [0, 3], low: [0.9, 1.022] },
    two: { label: 'Two peaks', view: [-1.9, 1.9], low: [0.5, 1.12] },
    end: { label: 'Series at an end', view: [0, 1.4], low: [-6.6, 2.1] }
  };
  W.register(Object.assign(stage(430, 404), {
    id: 'field.saddle',
    title: 'A large parameter sharpens the peak',
    tags: ['asymptotics', 'laplace method', 'stirling', 'landau-math-methods::asymptotic-methods'],
    params: {
      mode: { default: 'factorial', options: Object.keys(PEAKS), label: 'Integral' },
      lambda: { default: 4, min: 1, max: 40, step: 1, label: 'Large parameter' },
      rate: { default: 10, min: 2, max: 12, step: 1, discrete: true, label: 'Decay rate in the series case' },
      terms: { default: 2, min: 1, max: MOST, step: 1, discrete: true, label: 'Number of terms kept' },
      mark: { default: true, label: 'Mark the best cut in the series case' }
    },
    derive(s) {
      const ratio = stirlingRatio(s.lambda);
      return { ratio, share: peakShare(s.lambda), miss: cutError(s.rate, s.terms), exact: expE1(s.rate), kept: cutSeries(s.rate, s.terms), best: bestCut(s.rate), width: s.mode === 'two' ? 1 / sqrt(s.lambda * (12 * TALL * TALL - 4)) : 1 / sqrt(s.lambda) };
    },
    controls: [
      { type: 'segmented', key: 'mode', id: 'mode', label: 'Integral', hideLabel: true, options: Object.keys(PEAKS).map(value => ({ value, label: PEAKS[value].label })), animate: null },
      { type: 'slider', key: 'lambda', id: 'lambda', label: 'Parameter $\\lambda$', show: s => s.mode !== 'end' },
      { type: 'slider', key: 'rate', id: 'rate', label: 'Decay rate $\\lambda$', show: s => s.mode === 'end' }
    ],
    readout: [
      { label: 'Gaussian estimate / true area', value: s => num(s.ratio, 4), hue: 'persimmon', show: s => s.mode === 'factorial' },
      { label: 'Area under the tall peak', value: s => `${num(100 * s.share, 1)}%`, hue: 'cobalt', show: s => s.mode === 'two' },
      { label: 'Terms', value: s => String(s.terms), show: s => s.mode === 'end' },
      { label: 'Error', value: s => tiny(s.miss), hue: 'persimmon', show: s => s.mode === 'end' }
    ],
    describe: s => ({
      factorial: `The integrand of n factorial, scaled to height 1, for n = ${num(s.lambda)}, with a Gaussian of width ${num(s.width)} at its peak. The Gaussian estimate divided by the true area is ${num(s.ratio, 4)}.`,
      two: `An integrand with two peaks, for a parameter of ${num(s.lambda)}. The taller peak near 1 holds ${num(100 * s.share, 1)} percent of the area.`,
      end: `The integral of e to the minus ${s.rate} x over 1 plus x, with ${s.terms} ${s.terms === 1 ? 'term' : 'terms'} of its series. The error is ${tiny(s.miss)}.${s.mark ? ` The error is smallest with ${s.best} terms and grows again after that.` : ''}`
    }[s.mode]),
    goals: {
      percent: { prompt: 'Raise $\\lambda$ until the Gaussian estimate of $n!$ is within 1% of the truth.', check: s => s.mode === 'factorial' && abs(s.ratio - 1) < 0.01, solution: { mode: 'factorial', lambda: 12 } },
      dominant: { prompt: 'Make the tall peak hold at least 99% of the area.', check: s => s.mode === 'two' && s.share >= 0.99, solution: { mode: 'two', lambda: 25 } },
      'best-cut': { prompt: 'Cut the series where its error is smallest.', check: s => s.mode === 'end' && s.terms === s.best, solution: s => ({ mode: 'end', terms: bestCut(s.rate) }) },
      'too-many': { prompt: 'Keep so many terms that the sum is worse than one term alone.', check: s => s.mode === 'end' && s.terms > 1 && s.miss > cutError(s.rate, 1), solution: s => ({ mode: 'end', rate: Math.min(s.rate, 10), terms: worseCut(Math.min(s.rate, 10)) }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.56);
      const xr = fig.follow(s => PEAKS[s.mode].view, 'glide');
      const low = fig.follow(s => PEAKS[s.mode].low, 'glide');
      const lx = fig.follow(s => (s.mode === 'end' ? [0, MOST + 0.8] : [0, 41]), 'glide');
      const A = plot(fig, { box: topBox, x: () => xr(), y: [-0.02, 1.14], pad: { l: 16, r: 16, t: 14, b: 24 } });
      const B = plot(fig, { box: lowBox, x: () => lx(), y: () => low(), pad: { l: 46, r: 14, t: 36, b: 24 } });
      const is = (...modes) => s => modes.includes(s.mode);
      A.frame({ yAxis: false, step: s => [s.mode === 'end' ? 0.5 : 1, 1], grid: false });
      const height = (x, s) => (s.mode === 'factorial' ? factorialBump(x, s.lambda) : s.mode === 'two' ? twoPeaks(x, s.lambda) : x < 0 ? NaN : exp(-s.rate * x) / (1 + x));
      const guess = (x, s) => {
        if (s.mode === 'factorial') return exp(-s.lambda * pow(x - 1, 2) / 2);
        if (s.mode === 'two' || x < 0) return NaN;
        let sum = 0;
        for (let k = 0; k < s.terms; k++) sum += pow(-x, k);
        return sum;
      };
      A.area((x, s) => (s.mode === 'two' && x < DIP ? NaN : height(x, s)), 0, null, { hue: 'cobalt', fill: 0.2 });
      A.area((x, s) => (s.mode === 'two' && x < DIP ? height(x, s) : NaN), 0, null, { hue: 'muted', fill: 0.22 });
      A.curve((x, s) => (s.mode === 'end' && x >= 0 ? 1 / (1 + x) : NaN), { hue: 'muted', width: 6, opacity: 0.45 });
      A.label([0.95, 1 / 1.95], '\\tfrac{1}{1 + x}', { either: ['n', 's', s => s.terms % 2 === 0], r: 10, show: is('end') });
      A.label(s => (s.mode === 'end' ? [0.36, guess(0.36, s)] : [NaN, NaN]), s => (s.terms === 1 ? '1 term' : `${s.terms} terms`), { text: true, size: 'sm', hue: 'persimmon', prefer: 'ne', r: 9, optional: true, show: is('end') });
      A.curve(height, { hue: 'cobalt', width: 4, key: true });
      A.curve(guess, { hue: 'persimmon', width: 2.75, dash: '7 6' });
      A.segment(s => [1 - s.width, 0.6065], s => [1 + s.width, 0.6065], { hue: 'persimmon', width: 2.5, show: is('factorial') });
      A.label(s => [1 + s.width, 0.6065], 'x = 1 \\pm \\tfrac{1}{\\sqrt{\\lambda}}', { hue: 'persimmon', prefer: 'e', r: 10, priority: 4, show: is('factorial') });
      A.label(s => (s.mode === 'end' ? [2.2 / s.rate, height(2.2 / s.rate, s)] : [xr()[1] * 0.93, 0.97]), s => ({ factorial: '\\left(x\\,e^{1 - x}\\right)^{\\lambda}', two: 'e^{\\lambda \\varphi(x)}', end: '\\frac{e^{-\\lambda x}}{1 + x}' }[s.mode]), { hue: 'cobalt', prefer: 'ne', r: 6, priority: 5 });

      /* The lower plot follows the quality of the estimate. */
      B.frame({ step: s => (s.mode === 'end' ? [5, 2] : s.mode === 'two' ? [10, 0.25] : [10, 0.05]), xAxis: false, yAxis: false, show: undefined });
      fig.custom(ctx => {
        const s = ctx.state;
        const m = B.map(s);
        const row = s.mode === 'end' ? [-6, -4, -2, 0].map(v => [v, v ? `10${String(v).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶'[d])}` : '1']) : s.mode === 'two' ? [[0.5, '50%'], [0.75, '75%'], [1, '100%']] : [[0.9, '0.90'], [0.95, '0.95'], [1, '1.00']];
        const nodes = row.map(([v, text]) => { const [x, y] = ctx.px([m.l + 40, m.Y(v)]); return ctx.el('text', { class: 'mf-tick', x, y: y + 4.5, 'text-anchor': 'end', text }); });
        (s.mode === 'end' ? [1, 5, 10, 15, 20, 25] : [1, 10, 20, 30, 40]).forEach(v => { const [x, y] = ctx.px([m.X(v), m.b + 8]); nodes.push(ctx.el('text', { class: 'mf-tick', x, y, 'text-anchor': 'middle', text: String(v) })); });
        return nodes;
      }, { layer: 'grid' });
      B.title(s => ({ factorial: 'Estimate / truth, against $\\lambda$', two: 'Share of the tall peak, against $\\lambda$', end: 'Error, against the number of terms' }[s.mode]), { corner: 'ne' });
      B.segment(() => [lx()[0], 1], () => [lx()[1], 1], { stroke: 'muted', width: 2, dash: '3 6', show: is('factorial', 'two') });
      B.curve((x, s) => (x < 1 || x > 40 || s.mode === 'end' ? NaN : s.mode === 'factorial' ? stirlingRatio(x) : peakShare(x)), { hue: 'cobalt', width: 3.5 });
      const size = (s, n) => Math.log10(Math.max(1e-9, cutError(s.rate, n)));
      B.dots(s => (s.mode === 'end' ? range(MOST).filter(i => size(s, i + 1) < 1).map(i => ({ x: i + 1, y: size(s, i + 1), r: s.mark && i + 1 === s.best ? 6 : 4, hue: s.mark && i + 1 === s.best ? 'cobalt' : 'muted' })) : []));
      B.label(s => [s.best, size(s, s.best)], 'best cut', { text: true, size: 'sm', hue: 'cobalt', either: ['se', 's', s => s.best < 4], r: 9, optional: true, show: s => s.mode === 'end' && s.mark });
      B.knob('lambda', s => [s.lambda, s.mode === 'factorial' ? s.ratio : s.share], p => round(p[0]), { axis: 'x', step: 1, hue: 'cobalt', show: is('factorial', 'two'), name: 'Large parameter', valueText: s => num(s.lambda) });
      B.knob('terms', s => [s.terms, clamp(size(s, s.terms), -6.4, 0.5)], p => round(p[0]), { axis: 'x', step: 1, hue: 'persimmon', show: is('end'), name: 'Number of terms kept', valueText: s => `${s.terms} terms, error ${tiny(s.miss)}` });
    }
  }));

  /* ---------- Special functions ---------- */
  const KINDS = { gamma: 'Gamma', bessel: 'Bessel', legendre: 'Legendre', elliptic: 'Elliptic' };
  const EDGE = 0.995;
  /* Integral of the product of two modes with its weight. The closed forms hold for equal and unequal modes. */
  function modeProduct(kind, n, p, q) {
    if (kind === 'legendre') return p === q ? 2 / (2 * p + 1) : 0;
    return p === q ? pow(besselJ(n + 1, besselZero(n, p)), 2) / 2 : 0;
  }
  FM.modeProduct = modeProduct;
  W.register(Object.assign(stage(380, 392), {
    id: 'field.special-functions',
    title: 'Four special functions',
    tags: ['special functions', 'gamma', 'bessel', 'legendre', 'elliptic', 'landau-math-methods::gamma-bessel', 'landau-math-methods::legendre-boundary-modes'],
    params: {
      kind: { default: 'bessel', options: Object.keys(KINDS), label: 'Function' },
      look: { default: 'graph', options: ['graph', 'area'], label: 'Graph, or the area behind it' },
      x: { default: 2.5, min: -3.95, max: 4.5, step: 0.05, label: 'Argument of Gamma' },
      r: { default: 1, min: 0, max: 15, step: 0.05, label: 'Argument of the Bessel function' },
      c: { default: 0.3, min: -1, max: 1, step: 0.01, label: 'Argument of the Legendre polynomial' },
      k: { default: 0.5, min: 0, max: EDGE, step: 0.005, label: 'Elliptic modulus k' },
      n: { default: 0, min: 0, max: 3, step: 1, discrete: true, label: 'Order of the Bessel function' },
      l: { default: 2, min: 0, max: 7, step: 1, discrete: true, label: 'Degree of the Legendre polynomial' },
      p: { default: 1, min: 1, max: 5, step: 1, discrete: true, label: 'First mode' },
      q: { default: 1, min: 1, max: 5, step: 1, discrete: true, label: 'Second mode' }
    },
    derive(s) {
      const arg = { gamma: s.x, bessel: s.r, legendre: s.c, elliptic: s.k }[s.kind];
      const value = { gamma: () => gamma(s.x), bessel: () => besselJ(s.n, s.r), legendre: () => legendre(s.l, s.c), elliptic: () => ellipticK(s.k) }[s.kind]();
      const modes = s.look === 'area' && (s.kind === 'bessel' || s.kind === 'legendre');
      return { arg, value: Number.isFinite(value) ? value : NaN, modes, product: modes ? modeProduct(s.kind, s.n, s.p, s.q) : 0 };
    },
    controls: [
      { type: 'segmented', key: 'kind', id: 'kind', label: 'Function', hideLabel: true, options: Object.keys(KINDS).map(value => ({ value, label: KINDS[value] })), animate: null },
      { type: 'segmented', key: 'look', id: 'look', label: 'View', hideLabel: true, options: [{ value: 'graph', label: 'Graph' }, { value: 'area', label: 'As an area' }], animate: null },
      { type: 'stepper', key: 'n', id: 'n', label: 'Order', show: s => s.kind === 'bessel' && s.look === 'graph' },
      { type: 'stepper', key: 'l', id: 'l', label: 'Degree', show: s => s.kind === 'legendre' && s.look === 'graph' },
      { type: 'stepper', key: 'p', id: 'p', label: 'Mode $p$', show: s => s.modes },
      { type: 'stepper', key: 'q', id: 'q', label: 'Mode $q$', show: s => s.modes },
      { type: 'slider', key: 'x', id: 'x-area', label: 'Argument $x$', min: 0.5, max: 4.5, show: s => s.kind === 'gamma' && s.look === 'area' },
      { type: 'slider', key: 'k', id: 'k', label: 'Modulus $k$', show: s => s.kind === 'elliptic' && s.look === 'area' }
    ],
    readout: [
      { label: 'Value', value: s => `$${{ gamma: `\\Gamma(${short(s.x)})`, bessel: `J_{${s.n}}(${short(s.r)})`, legendre: `P_{${s.l}}(${short(s.c)})`, elliptic: `K(${short(s.k, 3)})` }[s.kind].replace('−', '-')} = ${Number.isFinite(s.value) ? num(s.value, 3).replace('−', '-') : '\\text{undefined}'}$`, hue: 'cobalt', show: s => !s.modes },
      { label: 'One step up', value: s => (Number.isFinite(s.value) ? `$\\Gamma(x + 1) = x\\,\\Gamma(x) = ${num(s.x * s.value, 3).replace('−', '-')}$` : 'undefined'), show: s => s.kind === 'gamma' && s.look === 'graph' },
      { label: 'Zeros', value: s => (s.kind === 'bessel' ? `${[1, 2, 3].map(m => num(besselZero(s.n, m))).join(', ')}, …` : s.l ? `${s.l} between −1 and 1` : 'none'), show: s => s.look === 'graph' && (s.kind === 'bessel' || s.kind === 'legendre') },
      { label: 'Compared with $\\pi/2$', value: s => `${num(s.value * 2 / PI, 3)} times`, show: s => s.kind === 'elliptic' },
      { label: 'Signed area', value: s => num(s.product, 4), hue: 'cobalt', show: s => s.modes }
    ],
    describe(s) {
      if (s.modes) return `The product of ${KINDS[s.kind]} modes ${s.p} and ${s.q}${s.kind === 'bessel' ? ' of order ' + s.n + ', weighted by the radius' : ''}. The areas above and below the axis ${s.p === s.q ? `do not cancel: the total is ${num(s.product, 4)}` : 'cancel, so the total is 0'}.`;
      const name = { gamma: 'The Gamma function', bessel: `The Bessel function of order ${s.n}`, legendre: `The Legendre polynomial of degree ${s.l}`, elliptic: 'The complete elliptic integral K' }[s.kind];
      return `${name}${s.look === 'area' ? ', shown as the area under its integrand' : ''}. At ${num(s.arg, 3)} its value is ${Number.isFinite(s.value) ? num(s.value, 3) : 'undefined, because the function has a pole there'}.`;
    },
    goals: {
      'first-zero': { prompt: 'Move the point to the first zero of $J_0$, the lowest note of a drum.', check: s => s.kind === 'bessel' && s.look === 'graph' && s.n === 0 && abs(s.r - 2.4048) < 0.06, solution: { kind: 'bessel', look: 'graph', n: 0, r: 2.4 } },
      'root-pi': { prompt: 'Find where $\\Gamma(x) = \\sqrt{\\pi} \\approx 1.772$ for $0 < x < 1$.', check: s => s.kind === 'gamma' && abs(s.x - 0.5) < 0.026, solution: { kind: 'gamma', x: 0.5 } },
      cancel: { prompt: 'Pick two Legendre modes whose product has zero area.', check: s => s.kind === 'legendre' && s.modes && s.p !== s.q, solution: s => ({ kind: 'legendre', look: 'area', q: s.p < 4 ? s.p + 2 : s.p - 2 }) },
      double: { prompt: 'Raise $K(k)$ to at least twice its value at $k = 0$.', check: s => s.kind === 'elliptic' && s.value >= PI, solution: { kind: 'elliptic', k: 0.99 } }
    },
    build(fig) {
      const windows = s => ({
        'gamma|graph': [[-4, 4.6], [-6.5, 12.5]], 'gamma|area': [[0, 11], [-0.1, 1].map(v => v * Math.max(0.62, 1.3 * (s.x > 1 ? pow((s.x - 1) / Math.E, s.x - 1) : 1.5)))],
        'bessel|graph': [[0, 15.6], [-0.7, 1.2]], 'bessel|area': [[0, 1], [-0.62, 1.25]],
        'legendre|graph': [[-1, 1], [-1.3, 1.4]], 'legendre|area': [[-1, 1], [-1.3, 1.4]],
        'elliptic|graph': [[0, 1], [0, 5]], 'elliptic|area': [[0, PI / 2], [0, 5]]
      }[`${s.kind}|${s.look}`]);
      const x = fig.follow(s => windows(s)[0], 'glide');
      const y = fig.follow(s => windows(s)[1], 'glide');
      const P = plot(fig, { box: (w, h) => [0, 0, w, h], x: () => x(), y: () => y(), pad: { l: 32, r: 22, t: 14, b: 26 } });
      const on = (kind, look) => s => s.kind === kind && (!look || s.look === look);
      const pick = (kind, look, f) => (t, s) => (s.kind === kind && s.look === look ? f(t, s) : NaN);
      const within = (t, a, b) => t >= a - 1e-9 && t <= b + 1e-9;
      P.frame({
        step: s => ({ gamma: s.look === 'graph' ? [1, 5] : [2, 1], bessel: s.look === 'graph' ? [5, 0.5] : [0.5, 0.5], legendre: [0.5, 0.5], elliptic: s.look === 'graph' ? [0.25, 1] : [PI / 4, 1] }[s.kind]),
        tick: (v, axis, s) => (axis === 0 && s.kind === 'elliptic' && s.look === 'area' ? piText(v) : short(v))
      });

      /* Graphs. */
      const main = { hue: 'cobalt', width: 4, key: true };
      P.curve(pick('gamma', 'graph', t => (t < -3.98 ? NaN : gamma(t))), main);
      P.curve(pick('bessel', 'graph', (t, s) => (t < 0 ? NaN : besselJ(s.n, t))), main);
      P.curve(pick('legendre', 'graph', (t, s) => (within(t, -1, 1) ? legendre(s.l, t) : NaN)), main);
      P.curve(pick('elliptic', 'graph', t => (t < 0 || t >= 1 ? NaN : ellipticK(t))), main);
      [1, -1].forEach(k => P.curve(pick('bessel', 'graph', t => (t < 0.7 ? NaN : k * sqrt(2 / (PI * t)))), { hue: 'muted', width: 2, dash: '3 7' }));
      range(4).forEach(i => P.segment([-i, -7], [-i, 13], { stroke: 'muted', width: 1.75, dash: '2 7', show: on('gamma', 'graph') }));
      P.segment([1, 0], [1, 5.4], { stroke: 'muted', width: 2, dash: '2 7', show: on('elliptic', 'graph') });
      P.segment([0, PI / 2], [1, PI / 2], { hue: 'persimmon', width: 2, dash: '3 7', show: on('elliptic', 'graph') });
      P.label([0.62, PI / 2], '\\pi/2', { hue: 'persimmon', prefer: 's', r: 8, show: on('elliptic', 'graph') });
      P.dots(s => (on('gamma', 'graph')(s) ? [1, 2, 3, 4].map(i => ({ x: i, y: gamma(i), r: 5, hue: 'ink' })) : []));
      P.label([4, 6], '\\Gamma(4) = 3!', { prefer: 'w', r: 12, show: on('gamma', 'graph'), optional: true });
      P.dots(s => {
        if (s.look !== 'graph') return [];
        const zeros = s.kind === 'bessel' ? [1, 2, 3, 4, 5].map(m => besselZero(s.n, m)).filter(z => z < 15.5) : s.kind === 'legendre' ? legendreZeros(s.l) : [];
        return zeros.map(z => ({ x: z, y: 0, r: 5.5, hue: 'persimmon', fill: 'paper', stroke: 'hue', width: 2.5 }));
      });
      P.point(s => [s.x + 1, s.x * s.value], { hue: 'persimmon', r: 7, show: s => on('gamma', 'graph')(s) && Number.isFinite(s.value) && abs(s.x * s.value) < 12 && s.x < 3.6 });
      P.segment(s => [s.x, s.value], s => [s.x + 1, s.x * s.value], { hue: 'persimmon', width: 2, dash: '2 6', show: s => on('gamma', 'graph')(s) && Number.isFinite(s.value) && abs(s.x * s.value) < 12 && abs(s.value) < 12 && s.x < 3.6 });

      /* Areas. */
      const factor = (s, i, t) => (s.kind === 'bessel' ? besselJ(s.n, besselZero(s.n, i) * t) : legendre(i, t));
      const product = (t, s) => (!s.modes || !within(t, s.kind === 'bessel' ? 0 : -1, 1) ? NaN : factor(s, s.p, t) * factor(s, s.q, t) * (s.kind === 'bessel' ? t : 1));
      const kernel = (t, s) => {
        if (s.look !== 'area') return NaN;
        if (s.kind === 'gamma') return t <= 0 || s.x <= 0 ? NaN : exp((s.x - 1) * log(t) - t);
        return s.kind === 'elliptic' && within(t, 0, PI / 2) ? 1 / sqrt(1 - pow(s.k * sin(t), 2)) : NaN;
      };
      P.area(product, 0, null, { hue: 'cobalt', hueBelow: 'persimmon', fill: 0.34 });
      ['p', 'q'].forEach((key, i) => P.curve((t, s) => (s.modes && within(t, s.kind === 'bessel' ? 0 : -1, 1) ? factor(s, s[key], t) : NaN), { hue: 'muted', width: 2.25, dash: i ? '3 6' : undefined }));
      P.curve(product, { hue: 'cobalt', width: 3.5 });
      P.area(kernel, 0, null, { hue: 'cobalt', fill: 0.22 });
      P.curve(kernel, main);
      P.segment([0, 1], [PI / 2, 1], { hue: 'persimmon', width: 2, dash: '3 7', show: on('elliptic', 'area') });
      P.label(() => [lerp(x()[0], x()[1], 0.97), y()[1] * 0.93], s => ({
        bessel: s.modes ? 'r\\,J(z_p r)\\,J(z_q r)' : `J_{${s.n}}(x)`, legendre: s.modes ? (cramped(fig) ? `P_{${s.p}}\\,P_{${s.q}}` : `P_{${s.p}}(x)\\,P_{${s.q}}(x)`) : `P_{${s.l}}(x)`, elliptic: s.look === 'area' ? '\\frac{1}{\\sqrt{1 - k^2 \\sin^2\\theta}}' : 'K(k)'
      }[s.kind]), { hue: 'cobalt', prefer: 'sw', r: 0, priority: 5, show: s => s.kind !== 'gamma' });
      P.label(() => [lerp(x()[0], x()[1], 0.97), y()[1] * 0.93], s => `t^{${short(s.x - 1).replace('−', '-')}}\\,e^{-t}`, { hue: 'cobalt', prefer: 'sw', r: 0, priority: 5, show: on('gamma', 'area') });

      const cap = v => (Number.isFinite(v) ? clamp(v, y()[0] * 0.97, y()[1] * 0.97) : 0);
      const ride = (key, kind, name) => P.knob(key, s => [s[key], cap(s.value)], p => p[0], { axis: 'x', step: key === 'c' ? 0.05 : key === 'k' ? 0.005 : 0.05, hue: 'cobalt', show: on(kind, 'graph'), name, valueText: s => `at ${num(s[key], 3)} the value is ${num(s.value, 3)}` });
      ride('x', 'gamma', 'Argument of Gamma');
      ride('r', 'bessel', 'Argument of the Bessel function');
      ride('c', 'legendre', 'Argument of the Legendre polynomial');
      ride('k', 'elliptic', 'Elliptic modulus');
    }
  }));

  /* ---------- Maps that keep right angles ---------- */
  /* Each map gives f, its real-direction derivative dx, and its imaginary-direction quotient dy / i. */
  const MAPS = {
    square: { label: '$z^2$', say: 'z squared', f: z => C.mul(z, z), d: z => [2 * z[0], 2 * z[1]], reach: 4.6 },
    exp: { label: '$e^z$', say: 'e to the z', f: C.exp, d: C.exp, reach: 5 },
    inverse: { label: '$1/z$', say: '1 over z', f: z => C.div([1, 0], z), d: z => C.div([-1, 0], C.mul(z, z)), reach: 2.7 },
    mirror: { label: '$\\overline{z}$', say: 'the conjugate of z', f: z => [z[0], -z[1]], d: () => [1, 0], across: () => [-1, 0], reach: 2.5 }
  };
  const RANGE = 2;
  W.register(Object.assign(stage(354, 408), {
    id: 'field.conformal',
    title: 'Maps that keep right angles',
    tags: ['complex', 'analytic', 'conformal', 'landau-math-methods::analytic-functions'],
    params: {
      map: { default: 'square', options: Object.keys(MAPS), label: 'Map' },
      x: { default: 1.1, min: -RANGE, max: RANGE, step: 0.1, label: 'Real part of z' },
      y: { default: 0.5, min: -RANGE, max: RANGE, step: 0.1, label: 'Imaginary part of z' }
    },
    derive(s) {
      const m = MAPS[s.map];
      const z = [s.x, s.y];
      const pole = s.map === 'inverse' && hypot(s.x, s.y) < 0.02;
      const real = pole ? [NaN, NaN] : m.d(z);
      const across = pole ? [NaN, NaN] : (m.across || m.d)(z);
      const stretch = hypot(real[0], real[1]);
      return { pole, real, across, stretch, turn: atan2(real[1], real[0]) / DEG, agree: !pole && hypot(real[0] - across[0], real[1] - across[1]) < 1e-9, critical: !pole && stretch < 0.06 };
    },
    controls: [{ type: 'segmented', key: 'map', id: 'map', label: 'Map', hideLabel: true, options: Object.keys(MAPS).map(value => ({ value, label: MAPS[value].label })), animate: null }],
    readout: [
      { label: 'Quotient, real step', value: s => (s.pole ? 'undefined' : `$${complexTex(s.real)}$`), hue: 'persimmon' },
      { label: 'Quotient, imaginary step', value: s => (s.pole ? 'undefined' : `$${complexTex(s.across)}$`), hue: 'cobalt' },
      { label: 'Right angle', value: s => (s.pole ? 'undefined' : s.critical ? 'lost: the derivative is 0' : s.agree ? 'kept' : 'mirrored') }
    ],
    describe: s => `The map ${MAPS[s.map].say} sends a grid in one plane to curves in another. At z = ${complexSay([s.x, s.y])} ${s.pole ? 'the map has no value.' : `the difference quotient is ${complexSay(s.real)} along the real direction and ${complexSay(s.across)} along the imaginary direction. ${s.critical ? 'The derivative is zero, and the right angle is lost.' : s.agree ? `The two agree, so a small square stays a square, scaled by ${num(s.stretch)} and turned by ${num(s.turn, 0)} degrees.` : 'They disagree, so the map has no complex derivative and it mirrors the small square.'}`}`,
    goals: {
      'stretch-two': { prompt: 'Under $z^2$, find a point where lengths double.', check: s => s.map === 'square' && abs(s.stretch - 2) < 0.06, solution: { map: 'square', x: 1, y: 0 } },
      quarter: { prompt: 'Under $z^2$, find a point where the square turns by 90 degrees.', check: s => s.map === 'square' && abs(s.turn - 90) < 3 && s.stretch > 0.3, solution: { map: 'square', x: 0, y: 1 } },
      lost: { prompt: 'Find the point where $z^2$ destroys the right angle.', check: s => s.map === 'square' && s.critical, solution: { map: 'square', x: 0, y: 0 } },
      mirrored: { prompt: 'Choose the map whose two quotients never agree.', check: s => !s.pole && !s.agree, solution: { map: 'mirror' } }
    },
    build(fig) {
      const [left, right] = halves(0.5, 0.5);
      const reach = fig.follow(s => MAPS[s.map].reach, 'glide');
      const A = plot(fig, { box: left, x: [-2.35, 2.35], y: [-2.35, 2.35], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const B = plot(fig, { box: right, x: () => [-reach(), reach()], y: () => [-reach(), reach()], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const same = z => z;
      const image = s => MAPS[s.map].f;
      A.frame({ numbers: false, grid: false });
      B.frame({ numbers: false, grid: false });
      A.title('$z$', { corner: 'nw' });
      B.title(s => `$w = ${MAPS[s.map].label.slice(1, -1)}$`, { corner: 'nw' });
      /* Lines y = c in persimmon and x = c in cobalt, then their images. */
      const mesh = (P, map) => P.draw((s, { px }) => {
        const f = map(s);
        const trace = (c, flip) => {
          let d = '';
          let pen = false;
          for (let i = 0; i <= 80; i++) {
            const t = lerp(-RANGE, RANGE, i / 80);
            const w = f(flip ? [c, t] : [t, c]);
            const ok = Number.isFinite(w[0] + w[1]) && hypot(w[0], w[1]) < 30;
            if (ok) { const q = px(...w); d += `${pen ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }
            pen = ok;
          }
          return d;
        };
        const lines = range(9).map(i => -RANGE + i / 2);
        return [false, true].map(flip => ({ d: lines.map(c => trace(c, flip)).join(''), hue: flip ? 'cobalt' : 'persimmon', stroke: 'hue', width: 1.5, opacity: 0.5 }));
      }, { quiet: true });
      mesh(A, () => same);
      mesh(B, image);
      const size = () => (fig.narrow ? 0.7 : 0.5);
      const patch = (P, map) => P.draw((s, { px }) => {
        if (s.pole) return null;
        const f = map(s);
        const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
        const pts = [].concat(...corners.map((c, i) => range(12).map(j => { const n = corners[(i + 1) % 4]; return px(...f([s.x + size() * lerp(c[0], n[0], j / 12), s.y + size() * lerp(c[1], n[1], j / 12)])); })));
        const edge = (a, b) => pathOf(range(13).map(j => px(...f([s.x + size() * a * j / 12, s.y + size() * b * j / 12]))));
        return pts.some(q => !Number.isFinite(q[0] + q[1])) ? null : [
          { d: pathOf(pts, true), hue: 'iris', fill: 0.4, stroke: 'ink', width: 1.5, marks: pts },
          { d: edge(1, 0), hue: 'persimmon', stroke: 'hue', width: 5 }, { d: edge(0, 1), hue: 'cobalt', stroke: 'hue', width: 5 }
        ];
      }, { key: true });
      patch(A, () => same);
      patch(B, image);
      B.point(s => (s.pole ? [NaN, NaN] : image(s)([s.x, s.y])), { r: 6 });
      A.knob(null, s => [s.x, s.y], null, {
        hue: 'ink', step: 0.1, name: 'Point z', valueText: s => complexSay([s.x, s.y]),
        to: (p, s) => {
          const settle = (v, now) => (abs(v) < 0.09 && abs(v - now) > 0.1001 ? 0 : round(v * 20) / 20);
          return { x: clamp(settle(p[0], s.x), -RANGE, RANGE), y: clamp(settle(p[1], s.y), -RANGE, RANGE) };
        }
      });
    }
  }));

  /* ====================================================================================================
     Motion and geometry
     ==================================================================================================== */

  /* ---------- Damping and driving ---------- */
  /* The push has size w0^2, so a very slow push moves the mass by 1. */
  const slowRate = (w0, g) => (g <= w0 ? g : g - sqrt(g * g - w0 * w0));
  FM.slowRate = slowRate;
  const wobble = (s, t) => (s.mode === 'free' ? driven(s.w0, s.g, 1, 0, [1, 0], t)[0] : driven(s.w0, s.g, s.w, s.w0 * s.w0, [0, 0], t)[0]);
  W.register(Object.assign(stage(430, 404), {
    id: 'field.oscillator-response',
    title: 'Damping, driving, and delay',
    tags: ['oscillator', 'resonance', 'damping', 'differential equations', 'landau-math::differential-equations'],
    params: {
      mode: { default: 'driven', options: ['free', 'driven'], label: 'Released once, or pushed all the time' },
      g: { default: 0.15, min: 0.05, max: 2, step: 0.05, label: 'Damping gamma' },
      w: { default: 0.6, min: 0.1, max: 2.4, step: 0.01, label: 'Frequency of the push' },
      w0: { default: 1, min: 0.5, max: 2, step: 0.1, label: 'Natural frequency' }
    },
    derive(s) {
      const { amp, lag } = steady(s.w0, s.g, s.w, s.w0 * s.w0);
      const q = s.w0 * s.w0 - 2 * s.g * s.g;
      const peak = q > 0 ? sqrt(q) : 0;
      const regime = abs(s.g - s.w0) < 1e-6 ? 'critical' : s.g < s.w0 ? 'swings' : 'creeps';
      return { amp, lag: lag / DEG, peak, top: q > 0 ? steady(s.w0, s.g, peak, s.w0 * s.w0).amp : 1, regime, rate: slowRate(s.w0, s.g), ratio: s.w / s.w0 };
    },
    controls: [
      { type: 'segmented', key: 'mode', id: 'mode', label: 'Motion', hideLabel: true, options: [{ value: 'driven', label: 'Pushed' }, { value: 'free', label: 'Released' }], animate: null },
      { type: 'slider', key: 'g', id: 'g', label: 'Damping $\\gamma$' }
    ],
    readout: [
      { label: 'Steady height', value: s => num(s.amp), hue: 'cobalt', show: s => s.mode === 'driven' },
      { label: 'Delay behind the push', value: s => `${num(s.lag, 0)}°`, hue: 'persimmon', show: s => s.mode === 'driven' },
      { label: 'Motion', value: s => ({ swings: 'swings while it fades', critical: 'returns fastest, no swing', creeps: 'creeps back' }[s.regime]), hue: 'cobalt', show: s => s.mode === 'free' },
      { label: 'Slowest decay rate', value: s => num(s.rate), hue: 'persimmon', show: s => s.mode === 'free' }
    ],
    describe: s => (s.mode === 'driven'
      ? `A mass on a spring with natural frequency ${num(s.w0, 1)} and damping ${num(s.g)}, pushed at frequency ${num(s.w)}. After the start-up motion fades it swings with height ${num(s.amp)}, ${num(s.lag, 0)} degrees behind the push. The response is largest near frequency ${num(s.peak)}.`
      : `A mass on a spring with natural frequency ${num(s.w0, 1)} and damping ${num(s.g)}, released from height 1. It ${{ swings: 'swings while it fades', critical: 'returns as fast as possible without swinging', creeps: 'creeps back without swinging' }[s.regime]}. Its slowest part decays at rate ${num(s.rate)}.`),
    goals: {
      critical: { prompt: 'Release the mass and choose the damping that brings it back fastest.', check: s => s.mode === 'free' && s.regime === 'critical', solution: s => ({ mode: 'free', g: s.w0 }) },
      quarter: { prompt: 'Push so that the mass follows exactly a quarter turn, 90 degrees, behind.', check: s => s.mode === 'driven' && abs(s.lag - 90) < 2, solution: s => ({ mode: 'driven', w: s.w0 }) },
      peak: { prompt: 'Keep the damping at 0.3 or more and find the push frequency with the tallest swing.', check: s => s.mode === 'driven' && s.g > 0.299 && s.peak > 0 && s.amp > 0.999 * s.top, solution: s => { const g = s.g > 0.299 && s.g < 0.6 * s.w0 ? s.g : 0.3; return { mode: 'driven', g, w: round(100 * sqrt(s.w0 * s.w0 - 2 * g * g)) / 100 }; } },
      opposite: { prompt: 'Push so fast that the mass moves almost opposite to the push: at least 165 degrees behind.', check: s => s.mode === 'driven' && s.lag >= 165, solution: s => ({ mode: 'driven', w: 2.3, g: Math.min(s.g, floor(0.92 * (5.29 - s.w0 * s.w0)) / 20) }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.54);
      const span = s => (s.mode === 'free' ? 20 : 56) / s.w0;
      const T = fig.follow(span, 'glide');
      const high = fig.follow(s => { let m = 0; for (let i = 0; i <= 160; i++) m = Math.max(m, abs(wobble(s, span(s) * i / 160))); return 1.18 * Math.max(0.6, m); }, 'glide');
      const side = k => (w, h) => { const [l, b, r, t] = lowBox(w, h); const half = (r - l - GAP) / 2; return k ? [r - half, b, r, t] : [l, b, l + half, t]; };
      const A = plot(fig, { box: topBox, x: () => [0, T()], y: () => [-high(), high()], pad: { l: 34, r: 12, t: 20, b: 8 } });
      const free = s => s.mode === 'free';
      const push = s => s.mode === 'driven';
      const R = plot(fig, { box: side(0), x: [0, 2.5], y: s => [0, 1.12 * Math.max(1.6, s.top)], pad: { l: 26, r: 10, t: 38, b: 26 } });
      const L = plot(fig, { box: side(1), x: [0, 2.5], y: [0, 195], pad: { l: 36, r: 10, t: 26, b: 26 } });
      const D = plot(fig, { box: lowBox, x: [0, 2.05], y: [0, 1.3], pad: { l: 34, r: 14, t: 26, b: 26 } });
      A.frame({ xLabel: 't' });
      A.title(s => (free(s) ? 'Position after release' : 'Position, starting from rest'), { corner: 'ne' });
      A.curve((t, s) => (push(s) && t >= 0 ? s.amp * cos(s.w * t - s.lag * DEG) : NaN), { hue: 'persimmon', width: 7, opacity: 0.35 });
      A.curve((t, s) => (free(s) && t >= 0 && s.g < s.w0 ? exp(-s.g * t) : NaN), { hue: 'muted', width: 2, dash: '3 6' });
      A.curve((t, s) => (t < 0 ? NaN : wobble(s, t)), { hue: 'cobalt', width: 3.25, key: true });
      A.label(() => [0.86 * T(), 0.8 * high()], 'settled motion', { text: true, size: 'sm', hue: 'persimmon', prefer: 'c', show: s => push(s) && s.amp < 0.66 * high(), optional: true });

      R.frame({ show: push, xLabel: '\\omega', step: s => [1, s.top > 6 ? 4 : s.top > 2.6 ? 1 : 0.5] });
      R.title('Height', { corner: 'ne', show: push });
      L.frame({ show: push, xLabel: '\\omega', step: [1, 90], tick: (v, axis) => (axis ? `${v}°` : num(v, 0)) });
      L.title('Delay', { corner: 'ne', show: push });
      R.segment(s => [s.w0, 0], s => [s.w0, 1.1 * Math.max(1.6, s.top)], { stroke: 'muted', width: 1.75, dash: '2 6', show: push });
      L.segment(s => [s.w0, 0], s => [s.w0, 90], { stroke: 'muted', width: 1.75, dash: '2 6', show: push });
      L.segment([0, 90], s => [s.w0, 90], { stroke: 'muted', width: 1.75, dash: '2 6', show: push });
      R.curve((w, s) => (w < 0 || free(s) ? NaN : steady(s.w0, s.g, w, s.w0 * s.w0).amp), { hue: 'cobalt', width: 3.5 });
      L.curve((w, s) => (w < 0 || free(s) ? NaN : steady(s.w0, s.g, w).lag / DEG), { hue: 'persimmon', width: 3.5 });
      R.knob('w', s => [s.w, s.amp], p => p[0], { axis: 'x', step: 0.01, snap: 0.01, hue: 'cobalt', show: push, name: 'Frequency of the push', valueText: s => `frequency ${num(s.w)}, height ${num(s.amp)}` });
      L.point(s => [s.w, s.lag], { hue: 'persimmon', r: 7, show: push });

      D.frame({ show: free, step: [0.5, 0.5], xLabel: '\\gamma' });
      D.title(() => (fig.narrow ? 'Decay rate against damping' : 'Slowest decay rate against damping'), { corner: 'ne', show: free });
      D.segment(s => [s.w0, 0], s => [s.w0, s.w0], { stroke: 'muted', width: 1.75, dash: '2 6', show: free });
      D.curve((g, s) => (g < 0 || push(s) ? NaN : slowRate(s.w0, g)), { hue: 'persimmon', width: 3.5 });
      D.knob('g', s => [s.g, s.rate], p => p[0], { axis: 'x', step: 0.05, snap: 0.05, hue: 'persimmon', show: free, name: 'Damping', valueText: s => `damping ${num(s.g)}, slowest rate ${num(s.rate)}` });
    }
  }));

  /* ---------- Two carts, two modes ---------- */
  /* Unit masses, outer springs of stiffness 1, middle spring of stiffness kappa. */
  function carts(s, t) {
    const both = (s.a + s.b) / 2 * cos(t);
    const against = (s.a - s.b) / 2 * cos(sqrt(1 + 2 * s.kappa) * t);
    return [both + against, both - against];
  }
  FM.carts = carts;
  const CART_TIME = 48;
  W.register(Object.assign(stage(420, 404), {
    id: 'field.coupled-modes',
    title: 'Two carts, two modes',
    tags: ['oscillator', 'normal modes', 'beats', 'eigenvectors', 'landau-math::differential-equations'],
    params: {
      a: { default: 0.8, min: -1, max: 1, step: 0.1, label: 'Start of the first cart' },
      b: { default: 0.2, min: -1, max: 1, step: 0.1, label: 'Start of the second cart' },
      kappa: { default: 0.2, min: 0.05, max: 1.5, step: 0.05, label: 'Stiffness of the middle spring' },
      t: { default: 0, min: 0, max: CART_TIME, label: 'Time' },
      look: { default: 'time', options: ['time', 'plane'], label: 'Lower picture' }
    },
    derive(s) {
      const [x1, x2] = carts(s, s.t);
      const fast = sqrt(1 + 2 * s.kappa);
      return { x1, x2, both: (s.a + s.b) / 2, against: (s.a - s.b) / 2, fast, swap: PI / (fast - 1) };
    },
    controls: [
      { type: 'play', key: 't', id: 't', label: 'Let go', duration: 24000 },
      { type: 'segmented', key: 'look', id: 'look', label: 'Lower picture', hideLabel: true, options: [{ value: 'time', label: 'Over time' }, { value: 'plane', label: 'Mode axes' }], animate: null },
      { type: 'slider', key: 'kappa', id: 'kappa', label: 'Middle spring $\\kappa$' },
      { type: 'button', id: 'rewind', label: 'Back to start', set: { t: 0 }, animate: null, show: s => s.t > 0 }
    ],
    readout: [
      { label: 'Together', value: s => `${num(s.both)} at $\\omega = 1$`, hue: 'teal' },
      { label: 'Against', value: s => `${num(s.against)} at $\\omega = ${num(s.fast)}$`, hue: 'iris' }
    ],
    describe: s => `Two carts between walls, joined by three springs. The middle spring has stiffness ${num(s.kappa)}. They start at ${num(s.a, 1)} and ${num(s.b, 1)}, which is ${num(s.both)} of the mode that moves together and ${num(s.against)} of the mode that moves against. At time ${num(s.t, 1)} the carts sit at ${num(s.x1)} and ${num(s.x2)}. The motion passes from one cart to the other every ${num(s.swap, 1)}.`,
    goals: {
      together: { prompt: 'Start the carts so that only the mode that moves together is present.', check: s => abs(s.against) < 0.001 && abs(s.both) > 0.15, solution: s => { const v = abs(s.a) < 0.3 ? 0.6 : s.a; return { a: v, b: v }; } },
      against: { prompt: 'Start the carts so that only the mode that moves against is present.', check: s => abs(s.both) < 0.001 && abs(s.against) > 0.15, solution: s => { const v = abs(s.a) < 0.3 ? 0.6 : s.a; return { a: v, b: -v }; } },
      swap: { prompt: 'Start with only the first cart displaced. Run until the second cart has all the motion.', check: s => abs(s.b) < 0.001 && abs(s.a) > 0.15 && s.t > 1 && abs(cos(PI * s.t / (2 * s.swap))) < 0.08, solution: s => { const kappa = Math.max(0.1, s.kappa); return { a: abs(s.a) < 0.3 ? 0.8 : s.a, b: 0, kappa, t: PI / (sqrt(1 + 2 * kappa) - 1) }; } },
      'root-three': { prompt: 'Make the mode that moves against $\\sqrt{3}$ times as fast as the other.', check: s => abs(s.fast - sqrt(3)) < 0.01, solution: { kappa: 1 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.32);
      const A = plot(fig, { box: topBox, x: [-4.6, 4.6], y: [-1.05, 1.35], pad: { l: 4, r: 4, t: 4, b: 4 } });
      const REST = [-1.55, 1.55];
      const HALF = 0.52;
      A.frame({ xAxis: false, yAxis: false, grid: false });
      A.draw((s, { px, X }) => {
        const zig = (from, to, bold) => {
          const n = 16;
          const [y] = [px(0, 0)[1]];
          const [p, q] = [X(from), X(to)];
          const lead = 0.12 * (q - p);
          const pts = [[p, y], [p + lead, y]].concat(range(n).map(i => [p + lead + (q - p - 2 * lead) * (i + 0.5) / n, y + (i % 2 ? 7 : -7)]), [[q - lead, y], [q, y]]);
          return { d: pathOf(pts), hue: bold ? 'iris' : 'muted', stroke: 'hue', width: bold ? clamp(1.5 + 2 * s.kappa, 1.5, 4) : 2.25 };
        };
        const [p, q] = [REST[0] + s.x1, REST[1] + s.x2];
        const [y0, y1] = [px(0, -0.62)[1], px(0, 0.75)[1]];
        const floorY = px(0, -0.64)[1];
        return [
          { d: `M${X(-4.2)} ${y1}V${floorY}H${X(4.2)}V${y1}`, stroke: 'ink', width: 3 },
          { d: REST.map(x => `M${X(x)} ${y0}V${y1 - 6}`).join(''), stroke: 'muted', width: 1.75, dash: '2 6' },
          zig(-4.2, p - HALF), zig(p + HALF, q - HALF, true), zig(q + HALF, 4.2)
        ];
      });
      const cart = (x, hue) => fig.custom(ctx => {
        const m = A.map(ctx.state);
        const c = ctx.px([m.X(x(ctx.state)), m.Y(0)]);
        const w = 2 * HALF * m.sx;
        const h = 1.05 * m.sy;
        const wheel = k => ctx.el('circle', { cx: c[0] + k * w * 0.27, cy: c[1] + h / 2 + 2, r: 4.5, fill: 'ink', stroke: 'paper', width: 1.5 });
        return [ctx.el('rect', { x: c[0] - w / 2, y: c[1] - h / 2, width: w, height: h, rx: 7, hue, fill: 'solid', stroke: 'ink' }), wheel(-1), wheel(1)];
      }, { key: true });
      cart(s => REST[0] + s.x1, 'cobalt');
      cart(s => REST[1] + s.x2, 'persimmon');

      /* Two lanes over time: a gap opens in one while the other swells. */
      const time = s => s.look === 'time';
      const plane = s => s.look === 'plane';
      const B = plot(fig, { box: lowBox, x: [0, CART_TIME], y: [-2.3, 2.3], pad: { l: 14, r: 14, t: 8, b: 8 } });
      const lane = [1.15, -1.15];
      B.frame({ xAxis: false, yAxis: false, grid: false, show: time });
      lane.forEach((y, i) => {
        const hue = i ? 'persimmon' : 'cobalt';
        B.segment([0, y], [CART_TIME, y], { stroke: 'muted', width: 1.5, dash: '2 6', show: time });
        const hull = (t, s) => { const c = cos((s.fast - 1) * t); return sqrt(Math.max(0, s.both * s.both + s.against * s.against + (i ? -2 : 2) * s.both * s.against * c)); };
        B.area((t, s) => (time(s) ? y + hull(t, s) : NaN), (t, s) => y - hull(t, s), [0, CART_TIME], { hue, fill: 0.12 });
        B.curve((t, s) => (time(s) && t >= 0 && t <= CART_TIME ? y + carts(s, t)[i] : NaN), { hue, width: 2.75 });
        B.point(s => [s.t, y + (i ? s.x2 : s.x1)], { hue, r: 6.5, show: time });
        B.label([0, y + 1], i ? 'second cart' : 'first cart', { text: true, size: 'sm', hue, prefer: 'e', r: 0, pin: true, show: time });
      });
      B.segment(s => [s.t, -2.2], s => [s.t, 2.2], { stroke: 'ink', width: 1.75, dash: '2 6', show: s => time(s) && s.t > 0 });

      /* The same motion as one point (x1, x2). Along either diagonal it stays on a line. */
      const Q = plot(fig, { box: lowBox, x: [-1.4, 1.4], y: [-1.4, 1.4], equal: true, pad: { l: 6, r: 6, t: 6, b: 6 } });
      Q.frame({ show: plane, numbers: false, step: 0.5, grid: false, xLabel: 'x_1', yLabel: 'x_2' });
      Q.segment([-1.25, -1.25], [1.25, 1.25], { hue: 'teal', width: 2.5, opacity: 0.6, show: plane });
      Q.segment([-1.25, 1.25], [1.25, -1.25], { hue: 'iris', width: 2.5, opacity: 0.6, show: plane });
      Q.label([-1.2, -1.2], 'together', { text: true, size: 'sm', hue: 'teal', prefer: 'e', r: 14, show: plane });
      Q.label([1.2, -1.2], 'against', { text: true, size: 'sm', hue: 'iris', prefer: 'w', r: 14, show: plane });
      Q.draw((s, { px }) => { const path = to => pathOf(range(701).map(i => px(...carts(s, to * i / 700)))); return [{ d: path(CART_TIME), stroke: 'muted', width: 1.25, opacity: 0.5 }, { d: s.t > 0 ? path(s.t) : '', stroke: 'ink', width: 2 }]; }, { show: plane, quiet: true });
      Q.vector([0, 0], s => [s.both, s.both], { hue: 'teal', show: s => plane(s) && abs(s.both) > 0.04 });
      Q.vector(s => [s.both, s.both], s => [s.a, s.b], { hue: 'iris', show: s => plane(s) && abs(s.against) > 0.04 });
      Q.point(s => [s.x1, s.x2], { r: 7, show: s => plane(s) && s.t > 0 });
      Q.knob(null, s => [s.a, s.b], null, { hue: 'ink', step: 0.1, show: s => plane(s) && s.t === 0, name: 'Starting point', valueText: s => `carts start at ${num(s.a, 1)} and ${num(s.b, 1)}`, to: p => ({ a: clamp(round(p[0] * 10) / 10, -1, 1), b: clamp(round(p[1] * 10) / 10, -1, 1) }) });
      [['a', 0, 'cobalt', 'first'], ['b', 1, 'persimmon', 'second']].forEach(([key, i, hue, name]) => A.knob(key, s => [REST[i] + s[key], 1.02], p => p[0] - REST[i], { axis: 'x', step: 0.1, snap: 0.1, hue, show: s => s.t === 0, name: `Start of the ${name} cart`, valueText: s => num(s[key], 1) }));
    }
  }));

  /* ---------- A whole path is the unknown ---------- */
  /* Six straight pieces between fixed ends. `bend` moves the five inner corners off the straight line. */
  const PIECES = 6;
  const WIDE = 4;
  const G = 9.81;
  const GLASS = 1.6;
  const FLIGHT = 1.2;
  const PATHS = {
    length: { label: 'Length', from: 0.5, to: 2, unit: '', name: 'length', words: 'the length of the path', digits: 3,
      cost: (dx, y0, y1) => hypot(dx, y1 - y0) },
    light: { label: 'Light', from: 2.3, to: 0.3, unit: '', name: 'travel time', words: 'the travel time of light, which is 1.6 times slower in the right half', digits: 3,
      cost: (dx, y0, y1, i) => hypot(dx, y1 - y0) * (i < PIECES / 2 ? 1 : GLASS) },
    /* A bead without friction: on a straight ramp the time is length over mean speed. */
    ramp: { label: 'Ramp', from: 2.5, to: 0.5, unit: ' s', name: 'descent time', words: 'the time of a bead that slides from rest without friction', digits: 3, cap: 2.46,
      cost: (dx, y0, y1) => { const v = sqrt(Math.max(0, 2 * G * (2.5 - y0))) + sqrt(Math.max(0, 2 * G * (2.5 - y1))); return v > 1e-9 ? 2 * hypot(dx, y1 - y0) / v : Infinity; } },
    /* The horizontal axis is time. Kinetic minus potential energy for unit mass, exact on a straight piece. */
    throw: { label: 'Throw', from: 0.4, to: 0.4, unit: '', name: 'action', words: 'the action of a ball in free flight, with time along the horizontal axis', digits: 2,
      cost: (dx, y0, y1) => { const dt = dx / WIDE * FLIGHT; return pow((y1 - y0) / dt, 2) * dt / 2 - G * (y0 + y1) / 2 * dt; } }
  };
  const chord = (mode, i) => lerp(PATHS[mode].from, PATHS[mode].to, i / PIECES);
  const LOW = 0.08;
  const HIGH = 2.72;
  const heights = (mode, bend) => range(PIECES + 1).map(i => (i === 0 || i === PIECES ? chord(mode, i) : clamp(chord(mode, i) + bend[i - 1], LOW, PATHS[mode].cap || HIGH)));
  const pathCost = (mode, y) => range(PIECES).reduce((sum, i) => sum + PATHS[mode].cost(WIDE / PIECES, y[i], y[i + 1], i), 0);
  /* The best height of corner i while its neighbors stay where they are. */
  function settleCorner(mode, y, i) {
    const f = v => PATHS[mode].cost(WIDE / PIECES, y[i - 1], v, i - 1) + PATHS[mode].cost(WIDE / PIECES, v, y[i + 1], i);
    const ratio = (sqrt(5) - 1) / 2;
    let a = LOW;
    let b = PATHS[mode].cap || HIGH;
    let [p, q] = [b - ratio * (b - a), a + ratio * (b - a)];
    let [fp, fq] = [f(p), f(q)];
    for (let k = 0; k < 40; k++) {
      if (fp < fq) { b = q; q = p; fq = fp; p = b - ratio * (b - a); fp = f(p); } else { a = p; p = q; fp = fq; q = a + ratio * (b - a); fq = f(q); }
    }
    return (a + b) / 2;
  }
  function relax(mode, y, sweeps) {
    const out = y.slice();
    for (let k = 0; k < sweeps; k++) for (let i = 1; i < PIECES; i++) out[i] = settleCorner(mode, out, i);
    return out;
  }
  const bestStore = {};
  function bestPath(mode) {
    if (!bestStore[mode]) { const y = relax(mode, range(PIECES + 1).map(i => chord(mode, i) - (mode === 'ramp' && i && i < PIECES ? 0.2 : 0)), 160); bestStore[mode] = { y, cost: pathCost(mode, y) }; }
    return bestStore[mode];
  }
  const offsets = (mode, y) => range(PIECES - 1).map(i => y[i + 1] - chord(mode, i + 1));
  const settled = mode => ({ mode, bend: offsets(mode, bestPath(mode).y) });
  /* The smooth path that no six-piece path can beat. */
  function truePath(mode) {
    const { from, to } = PATHS[mode];
    if (mode === 'length') return [[0, from], [WIDE, to]];
    if (mode === 'light') {
      const y = bisect(v => (v - from) / hypot(WIDE / 2, v - from) + GLASS * (v - to) / hypot(WIDE / 2, v - to), to, from);
      return [[0, from], [WIDE / 2, y], [WIDE, to]];
    }
    if (mode === 'throw') return range(61).map(i => { const t = FLIGHT * i / 60; return [WIDE * i / 60, from + G * t * (FLIGHT - t) / 2]; });
    const c = cycloid(WIDE, from - to, G);
    return range(61).map(i => { const [x, d] = c.at(c.end * i / 60); return [x, from - d]; });
  }
  /* Position of a bead on a six-piece ramp after time t. */
  function bead(y, t) {
    const dx = WIDE / PIECES;
    for (let i = 0; i < PIECES; i++) {
      const spent = PATHS.ramp.cost(dx, y[i], y[i + 1]);
      if (t <= spent || i === PIECES - 1) {
        const v0 = sqrt(2 * G * Math.max(0, 2.5 - y[i]));
        const len = hypot(dx, y[i + 1] - y[i]);
        const pull = G * (y[i] - y[i + 1]) / len;
        const u = clamp((v0 * t + pull * t * t / 2) / len, 0, 1);
        return [dx * (i + u), lerp(y[i], y[i + 1], u)];
      }
      t -= spent;
    }
    return [WIDE, y[PIECES]];
  }
  Object.assign(FM, { heights, pathCost, bestPath, truePath, bead, offsets, relax });
  W.register(Object.assign(stage(372, 384), {
    id: 'field.path-action',
    title: 'The best path among all paths',
    tags: ['variational', 'action', 'brachistochrone', 'optimization', 'landau-math::variational-calculus'],
    params: {
      mode: { default: 'length', options: Object.keys(PATHS), label: 'Quantity to make small' },
      bend: { default: [0.55, -0.35, 0.5, 0.3, -0.5], label: 'Offsets of the five inner corners' },
      clock: { default: 0, min: 0, max: 1, label: 'Progress of the race' },
      showBest: { default: false, label: 'Show the smooth best path' }
    },
    derive(s) {
      const y = heights(s.mode, s.bend);
      const cost = pathCost(s.mode, y);
      const least = bestPath(s.mode).cost;
      return { y, cost, least, extra: cost - least, share: s.mode === 'throw' ? NaN : cost / least - 1 };
    },
    controls: [
      { type: 'segmented', key: 'mode', id: 'mode', label: 'Quantity', hideLabel: true, options: Object.keys(PATHS).map(value => ({ value, label: PATHS[value].label })), animate: null },
      { type: 'button', id: 'relax', label: 'Settle each corner once', set: s => ({ bend: offsets(s.mode, relax(s.mode, s.y, 1)) }) },
      { type: 'play', key: 'clock', id: 'clock', label: 'Race', duration: 3600, show: s => s.mode === 'ramp' },
      { type: 'toggle', key: 'showBest', id: 'showBest', label: 'Smooth best path' }
    ],
    readout: [
      { label: 'Your path', value: s => (Number.isFinite(s.cost) ? `${num(s.cost, PATHS[s.mode].digits)}${PATHS[s.mode].unit}` : 'never arrives'), hue: 'cobalt' },
      { label: 'Least with six pieces', value: s => `${num(s.least, PATHS[s.mode].digits)}${PATHS[s.mode].unit}` }
    ],
    describe: s => `A path of six straight pieces between two fixed ends, judged by ${PATHS[s.mode].words}. The inner corners are at heights ${s.y.slice(1, -1).map(v => num(v)).join(', ')}. The ${PATHS[s.mode].name} is ${Number.isFinite(s.cost) ? num(s.cost, 3) : 'infinite'}, and the least possible with six pieces is ${num(s.least, 3)}.`,
    goals: {
      shortest: { prompt: 'Drag the corners until the path is as short as it can be, within 0.3%.', check: s => s.mode === 'length' && s.share < 0.003, solution: () => settled('length') },
      light: { prompt: 'Find the fastest path for light through both halves, within 0.3%.', check: s => s.mode === 'light' && s.share < 0.003, solution: () => settled('light') },
      ramp: { prompt: 'Build a ramp whose descent time is within 1% of the least.', check: s => s.mode === 'ramp' && s.share < 0.01, solution: () => settled('ramp') },
      throw: { prompt: 'Give the thrown ball an action within 0.1 of the least.', check: s => s.mode === 'throw' && s.extra < 0.1, solution: () => settled('throw') }
    },
    build(fig) {
      const P = plot(fig, { box: (w, h) => [0, 0, w, h], x: [0, WIDE], y: [0, 2.8], pad: { l: 24, r: 24, t: 12, b: 32 } });
      const is = mode => s => s.mode === mode;
      const X = i => WIDE * i / PIECES;
      P.frame({ xAxis: false, yAxis: false, step: [X(1), 0.5] });
      P.draw((s, { X: x, m, Y }) => (s.mode === 'light' ? { d: pathOf([[x(WIDE / 2), Y(m.y[0])], [x(m.x[1]), Y(m.y[0])], [x(m.x[1]), Y(m.y[1])], [x(WIDE / 2), Y(m.y[1])]], true), hue: 'teal', fill: 0.16, stroke: false } : null), { layer: 'back', quiet: true });
      P.label([3.9, 2.62], 'slow', { text: true, size: 'sm', hue: 'teal', prefer: 'w', r: 0, pin: true, show: is('light') });
      P.label([1.9, 2.62], 'fast', { text: true, size: 'sm', prefer: 'w', r: 0, pin: true, show: is('light') });
      /* The strip below the lowest corner stays free for the axis name. */
      fig.label(s => { const m = P.map(s); return [m.r - 12, m.b + 13]; }, 'time', { text: true, size: 'sm', prefer: 'w', r: 0, pin: true, show: is('throw') });
      P.draw((s, { px }) => (s.showBest ? { d: pathOf(truePath(s.mode).map(p => px(...p))), hue: 'persimmon', stroke: 'hue', width: 7, opacity: 0.4 } : null));
      P.draw((s, { px }) => { const pts = s.y.map((v, i) => px(X(i), v)); return { d: pathOf(pts), hue: 'cobalt', stroke: 'hue', width: 4.5, marks: pts }; }, { key: true });
      /* Each arrow points to the height where its corner would settle if the neighbors stayed put. */
      range(PIECES - 1).forEach(i => {
        const aim = s => settleCorner(s.mode, s.y, i + 1);
        P.vector(s => [X(i + 1), s.y[i + 1]], s => [X(i + 1), aim(s)], { hue: 'persimmon', width: 3, show: s => abs(aim(s) - s.y[i + 1]) > 0.13 });
      });
      [0, PIECES].forEach(i => P.point(s => [X(i), s.y[i]], { r: 8 }));
      /* The race: the learner's bead against a bead on the cycloid. */
      const run = cycloid(WIDE, 2, G);
      const longest = s => Math.max(run.time, Number.isFinite(s.cost) ? Math.min(s.cost, 3 * run.time) : 0);
      const racing = s => s.mode === 'ramp' && s.clock > 0;
      P.draw((s, { px }) => (racing(s) ? { d: pathOf(truePath('ramp').map(p => px(...p))), hue: 'persimmon', stroke: 'hue', width: 2.5, dash: '3 6' } : null), { quiet: true });
      P.point(s => { const u = run.end * clamp(s.clock * longest(s) / run.time, 0, 1); const [x, d] = run.at(u); return [x, 2.5 - d]; }, { hue: 'persimmon', r: 9, show: racing });
      P.point(s => bead(s.y, s.clock * longest(s)), { hue: 'iris', r: 9, show: racing });
      range(PIECES - 1).forEach(i => P.knob(null, s => [X(i + 1), s.y[i + 1]], null, {
        axis: 'y', step: [1, 0.05], hue: 'cobalt', name: `Corner ${i + 1}`, valueText: s => `height ${num(s.y[i + 1])}`,
        to: (p, s) => ({ bend: s.y.slice(1, -1).map((v, j) => (j === i ? clamp(round(p[1] * 100) / 100, LOW, PATHS[s.mode].cap || HIGH) : v) - chord(s.mode, j + 1)) })
      }));
    }
  }));

  /* ---------- One tensor, many component tables ---------- */
  function turned(s, degrees) {
    const [c, q] = [cos(degrees * DEG), sin(degrees * DEG)];
    return { p: s.a * c * c + 2 * s.b * c * q + s.c * q * q, q: s.a * q * q - 2 * s.b * c * q + s.c * c * c, m: (s.c - s.a) * c * q + s.b * (c * c - q * q) };
  }
  FM.turned = turned;
  /* The angle closest to the present one among the first principal axis plus each offset, within a quarter turn. */
  const nearestTurn = (s, offsetsFromAxis) => offsetsFromAxis.map(d => s.axis + d).filter(q => abs(q) <= 90 + 1e-9).sort((p, q) => abs(p - s.angle) - abs(q - s.angle))[0];
  W.register(Object.assign(stage(360, 408), {
    id: 'field.tensor-rotate',
    title: 'One tensor, many component tables',
    tags: ['tensors', 'principal axes', 'eigenvectors', 'invariants', 'landau-math::tensor-basics'],
    params: {
      a: { default: 6, min: -4, max: 8, step: 0.5, label: 'Component T11' },
      b: { default: 2, min: -4, max: 4, step: 0.5, label: 'Component T12' },
      c: { default: 3, min: -4, max: 8, step: 0.5, label: 'Component T22' },
      angle: { default: 0, min: -90, max: 90, step: 1, label: 'Turn of the axes in degrees' }
    },
    derive(s) {
      const t = turned(s, s.angle);
      const e = principal(s.a, s.b, s.c);
      return { t11: t.p, t22: t.q, t12: t.m, trace: s.a + s.c, det: s.a * s.c - s.b * s.b, first: e.first, second: e.second, axis: e.angle / DEG, size: Math.max(abs(e.first), abs(e.second), 0.5) };
    },
    controls: [{ type: 'slider', key: 'angle', id: 'angle', label: 'Turn the axes', unit: '°' }],
    readout: [
      { label: 'Components', value: s => `$\\begin{pmatrix} ${num(s.t11).replace('−', '-')} & ${num(s.t12).replace('−', '-')} \\\\ ${num(s.t12).replace('−', '-')} & ${num(s.t22).replace('−', '-')} \\end{pmatrix}$` },
      { label: 'Trace', value: s => num(s.t11 + s.t22) },
      { label: 'Determinant', value: s => num(s.t11 * s.t22 - s.t12 * s.t12) }
    ],
    describe: s => `A symmetric tensor drawn as the ellipse it makes from the unit circle. With the axes turned by ${num(s.angle, 0)} degrees its components are ${num(s.t11)}, ${num(s.t12)}, and ${num(s.t22)}. The trace ${num(s.trace)} and the determinant ${num(s.det)} do not depend on the axes. The principal values are ${num(s.first)} and ${num(s.second)}, with the first axis at ${num(s.axis, 0)} degrees.`,
    goals: {
      principal: { prompt: 'Turn the axes until the off-diagonal component vanishes.', check: s => abs(s.t12) < 0.09 && abs(s.first - s.second) > 0.5, solution: s => ({ angle: nearestTurn(s, [-90, 0, 90]) }) },
      smallest: { prompt: 'Make $T_{11}$ as small as it can be.', check: s => abs(s.first - s.second) > 0.5 && s.t11 - s.second < 0.02, solution: s => ({ angle: nearestTurn(s, [-90, 90]) }) },
      equal: { prompt: 'Make the two diagonal components equal.', check: s => abs(s.first - s.second) > 0.5 && abs(s.t11 - s.t22) < 0.16, solution: s => ({ angle: nearestTurn(s, [-135, -45, 45, 135]) }) }
    },
    build(fig) {
      const [left, right] = halves(0.52, 0.6);
      const size = fig.follow(s => s.size, 'glide');
      /* Sizes in pixels, so that the knob clears the arrow and the labels clear the curves on a small card. */
      const reach = () => { const [l, b, r, t] = left(fig.width, fig.height, fig.narrow); return Math.max(30, Math.min(r - l, t - b) / 2 - 6); };
      const room = () => Math.min(38, 0.36 * reach());
      const unit = () => size() / (reach() - room());
      const half = () => reach() * unit();
      const rim = () => (reach() - 16) * unit();
      const tall = s => {
        const [, b, , t] = right(fig.width, fig.height, fig.narrow);
        const h = Math.max(30, t - b - 20);
        const lo = Math.min(s.second, -(s.first - s.second) / 2, 0);
        const hi = Math.max(s.first, 0, (s.first - s.second) / 2);
        const m = Math.min(24, 0.22 * h);
        const k = Math.max(0.5, hi - lo) / (h - 2 * m);
        return [lo - m * k, hi + m * k];
      };
      const A = plot(fig, { box: left, x: () => [-half(), half()], y: () => [-half(), half()], equal: true, pad: { l: 6, r: 6, t: 6, b: 6 } });
      const B = plot(fig, { box: right, x: [-90, 90], y: s => tall(s), pad: { l: 16, r: 16, t: 10, b: 10 } });
      const dir = (s, k = 0) => [cos((s.angle + k) * DEG), sin((s.angle + k) * DEG)];
      const along = (s, k, len) => { const u = dir(s, k); return [u[0] * len, u[1] * len]; };
      A.frame({ numbers: false });
      B.frame({ numbers: false, step: [45, 2] });
      /* Each name stands over a crest or under a trough, where no other curve passes. */
      const spot = (s, i) => { const c = s.axis + [0, 90, 45][i]; return clamp(c > 90 ? c - 180 : c < -90 ? c + 180 : c, -76, 76); };
      /* The angles stand along the bottom edge, or on the axis when the name of T12 needs that place. */
      [-45, 45].forEach(x => B.label(s => [x, abs(spot(s, 2) - x) < 26 ? 0 : tall(s)[0]], `${num(x, 0)}°`, { text: true, size: 'sm', hue: 'muted', r: 1, priority: 0, pin: true, prefer: 'n' }));
      A.draw((s, { px }) => {
        const pts = range(121).map(i => { const q = TAU * i / 120; return px(s.a * cos(q) + s.b * sin(q), s.b * cos(q) + s.c * sin(q)); });
        return { d: pathOf(pts, true), hue: 'iris', fill: 0.14, stroke: 'hue', width: 2.5, marks: pts };
      }, { layer: 'fill' });
      [0, 90].forEach((k, i) => {
        A.segment(s => along(s, k, -rim()), s => along(s, k, rim()), { stroke: 'ink', width: 2, dash: i ? '5 6' : undefined, opacity: 0.75 });
        if (i) A.label(s => along(s, k, rim() * 0.94), 'e_2', { prefer: s => (s.angle + (s.t12 > 0 ? 180 : 0)) * DEG, r: 7, priority: 3 });
      });
      /* T applied to e1 lands on the ellipse. Its parts along e1 and e2 are the components T11 and T12. */
      const image = s => { const u = dir(s); return [s.a * u[0] + s.b * u[1], s.b * u[0] + s.c * u[1]]; };
      A.segment([0, 0], s => along(s, 0, s.t11), { hue: 'cobalt', width: 6.5 });
      A.segment(s => along(s, 0, s.t11), image, { hue: 'persimmon', width: 6.5, show: s => abs(s.t12) > 0.02 });
      A.vector([0, 0], image, { hue: 'iris', width: 3.5, label: { tex: 'T e_1', priority: 4, r: 12, prefer: s => (s.angle + (s.t12 < -0.02 ? -1 : 1) * (reach() > 110 ? 24 : 62)) * DEG }, key: true });
      B.segment(s => [s.angle, Math.min(0, s.t11, s.t22, s.t12)], s => [s.angle, tall(s)[1]], { stroke: 'ink', width: 1.75, dash: '2 6' });
      [['p', 't11', 'cobalt', 'T_{11}'], ['q', 't22', 'teal', 'T_{22}'], ['m', 't12', 'persimmon', 'T_{12}']].forEach(([part, key, hue, tex], i) => {
        B.curve((x, s) => turned(s, x)[part], { hue, width: 3.25 });
        B.point(s => [s.angle, s[key]], { hue, r: 6.5 });
        B.label(s => [spot(s, i), turned(s, spot(s, i))[part]], tex, { hue, prefer: i === 2 ? 's' : 'n', r: 5, priority: 4 });
      });
      A.knob('angle', s => along(s, 0, rim()), (p, s) => {
        let q = atan2(p[1], p[0]) / DEG;
        if (q > 90) q -= 180;
        if (q < -90) q += 180;
        const other = s.axis > 0 ? s.axis - 90 : s.axis + 90;
        return stick(round(q), [s.axis, other], 1.6);
      }, { step: 1, hue: 'ink', name: 'Turn the axes', label: { tex: 'e_1', prefer: s => (s.angle + (s.t12 > 0 ? -90 : 90)) * DEG, pin: true }, valueText: s => `${num(s.angle, 0)} degrees` });
    }
  }));

  /* ---------- Linear flows ---------- */
  const PORTRAITS = {
    saddle: 'saddle', 'node-in': 'stable node', 'node-out': 'unstable node', 'spiral-in': 'stable spiral', 'spiral-out': 'unstable spiral', center: 'center',
    'repeated-in': 'stable node, one rate', 'repeated-out': 'unstable node, one rate', line: 'line of rest points'
  };
  function portrait(trace, det) {
    const gap = trace * trace - 4 * det;
    if (abs(det) < 1e-6) return 'line';
    if (det < 0) return 'saddle';
    if (abs(trace) < 1e-6) return 'center';
    const end = trace < 0 ? 'in' : 'out';
    return `${abs(gap) < 0.02 ? 'repeated' : gap > 0 ? 'node' : 'spiral'}-${end}`;
  }
  /* Directions that the flow keeps, for real and different rates. */
  function keptLines(a, b, c, d) {
    const [t, det] = [a + d, a * d - b * c];
    const gap = t * t - 4 * det;
    if (gap < 1e-9) return [];
    return [1, -1].map(k => {
      const rate = (t + k * sqrt(gap)) / 2;
      const [u, v] = [[b, rate - a], [rate - d, c]];
      const w = hypot(...u) > hypot(...v) ? u : v;
      const len = hypot(w[0], w[1]) || 1;
      return { rate, dir: len > 1e-9 ? [w[0] / len, w[1] / len] : [k > 0 ? 1 : 0, k > 0 ? 0 : 1] };
    });
  }
  Object.assign(FM, { portrait, keptLines });
  const FLOW_TIME = 12;
  W.register(Object.assign(stage(372, 408), {
    id: 'field.phase-plane',
    title: 'Two numbers decide the flow',
    tags: ['differential equations', 'phase plane', 'stability', 'eigenvalues', 'landau-math::eigenmodes'],
    params: {
      a: { default: 0, min: -5, max: 5, label: 'Matrix entry a' }, b: { default: 1, min: -5, max: 5, label: 'Matrix entry b' },
      c: { default: -1.5, min: -6, max: 6, label: 'Matrix entry c' }, d: { default: -0.6, min: -5, max: 5, label: 'Matrix entry d' },
      px: { default: 2, min: -2.8, max: 2.8, step: 0.1, label: 'Start, horizontal' },
      py: { default: 1, min: -2.4, max: 2.4, step: 0.1, label: 'Start, vertical' },
      t: { default: 0, min: 0, max: FLOW_TIME, label: 'Time' }
    },
    derive(s) {
      const trace = s.a + s.d;
      const det = s.a * s.d - s.b * s.c;
      return { trace, det, kind: portrait(trace, det), gap: trace * trace - 4 * det };
    },
    controls: [{ type: 'play', key: 't', id: 't', label: 'Follow the flow', duration: 9000 }],
    readout: [
      { label: 'Flow', value: s => PORTRAITS[s.kind], hue: 'cobalt' },
      { label: 'Rates', value: s => { const m = s.trace / 2; const q = sqrt(abs(s.gap)) / 2; return s.gap >= 0 ? `${num(m + q)}, ${num(m - q)}` : `${num(m)} ± ${num(q)}i`; } }
    ],
    describe(s) {
      const m = s.trace / 2;
      const q = sqrt(abs(s.gap)) / 2;
      return `The flow of a linear system with trace ${num(s.trace)} and determinant ${num(s.det)}: a ${PORTRAITS[s.kind]}. Its rates are ${s.gap >= 0 ? `${num(m + q)} and ${num(m - q)}` : `${num(m)} plus and minus ${num(q)} i`}. The followed path starts at (${num(s.px, 1)}, ${num(s.py, 1)}).`;
    },
    goals: {
      saddle: { prompt: 'Choose a trace and a determinant that give a saddle.', check: s => s.kind === 'saddle', solution: { a: 0, b: 1, c: 1, d: 0 } },
      center: { prompt: 'Make every path a closed loop.', check: s => s.kind === 'center', solution: { a: 0, b: 1, c: -1.5, d: 0 } },
      node: { prompt: 'Make every path run into the origin without circling it.', check: s => s.kind === 'node-in' || s.kind === 'repeated-in', solution: { a: 0, b: 1, c: -2, d: -3 } },
      'spiral-out': { prompt: 'Make every path wind outward.', check: s => s.kind === 'spiral-out', solution: { a: 0, b: 1, c: -1.5, d: 0.6 } }
    },
    build(fig) {
      const [left, right] = halves(0.62, 0.58);
      const A = plot(fig, { box: left, x: [-3.1, 3.1], y: [-2.7, 2.7], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const B = plot(fig, { box: right, x: [-4, 4], y: [-2.4, 4.4], pad: { l: 8, r: 8, t: 8, b: 8 } });
      const M = s => [s.a, s.b, s.c, s.d];
      A.frame({ numbers: false, grid: false });
      /* Arrows of equal length show direction; faint ones are slow. */
      A.draw((s, { m, px }) => {
        const gap = fig.narrow ? 27 : 34;
        const parts = ['', '', ''];
        const nx = floor((m.r - m.l) / gap);
        const ny = floor((m.t - m.b) / gap);
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
          const x = lerp(m.x[0], m.x[1], (i + 0.5) / nx);
          const y = lerp(m.y[0], m.y[1], (j + 0.5) / ny);
          const v = [s.a * x + s.b * y, s.c * x + s.d * y];
          const len = hypot(v[0], v[1]);
          if (len < 1e-6) continue;
          const [ux, uy] = [v[0] / len, -v[1] / len];
          const [cx, cy] = px(x, y);
          const [tx, ty] = [cx + 7 * ux, cy + 7 * uy];
          parts[len < 0.9 ? 0 : len < 2.4 ? 1 : 2] += `M${(cx - 7 * ux).toFixed(1)} ${(cy - 7 * uy).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}M${(tx - 4.5 * ux - 3 * uy).toFixed(1)} ${(ty - 4.5 * uy + 3 * ux).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}L${(tx - 4.5 * ux + 3 * uy).toFixed(1)} ${(ty - 4.5 * uy - 3 * ux).toFixed(1)}`;
        }
        return parts.map((d, i) => ({ d, stroke: 'muted', width: 1.6, opacity: [0.35, 0.6, 0.85][i] }));
      }, { layer: 'fill', quiet: true });
      A.draw((s, { px }) => keptLines(s.a, s.b, s.c, s.d).map(l => { const pts = [px(-6 * l.dir[0], -6 * l.dir[1]), px(6 * l.dir[0], 6 * l.dir[1])]; return { d: pathOf(pts), hue: 'persimmon', stroke: 'hue', width: 2.5, opacity: 0.75 }; }), { quiet: true });
      const trail = (s, from, to) => {
        const out = [];
        for (let i = 0; i <= 480; i++) {
          const q = flow2(M(s), [s.px, s.py], lerp(from, to, i / 480));
          if (hypot(q[0], q[1]) > 12) { if (from < to || out.length) break; continue; }
          out.push(q);
        }
        return out;
      };
      A.draw((s, { px }) => {
        const pts = trail(s, 0, FLOW_TIME).map(q => px(...q));
        const past = trail(s, 0, -FLOW_TIME).map(q => px(...q));
        return [{ d: pathOf(past), hue: 'cobalt', stroke: 'hue', width: 2, dash: '2 6', opacity: 0.8 }, { d: pathOf(pts), hue: 'cobalt', stroke: 'hue', width: 4, marks: pts }];
      }, { key: true });
      A.point([0, 0], { r: 5.5 });
      A.point(s => { const q = flow2(M(s), [s.px, s.py], s.t); return hypot(q[0], q[1]) < 12 ? [clamp(q[0], -9, 9), clamp(q[1], -9, 9)] : [NaN, NaN]; }, { hue: 'ink', r: 7, show: s => { const q = flow2(M(s), [s.px, s.py], s.t); return s.t > 0 && abs(q[0]) < 3 && abs(q[1]) < 2.6; } });

      /* The map of all cases. The parabola separates paths that circle from paths that do not. */
      B.draw((s, { px, m }) => {
        const curve = range(61).map(i => { const x = lerp(m.x[0], m.x[1], i / 60); return px(x, x * x / 4); });
        const saddle = [px(m.x[0], 0), px(m.x[1], 0), px(m.x[1], m.y[0]), px(m.x[0], m.y[0])];
        return [{ d: pathOf(saddle, true), hue: 'rose', fill: 0.13, stroke: false }, { d: pathOf(curve.concat([px(m.x[1], m.y[1] + 1), px(m.x[0], m.y[1] + 1)]), true), hue: 'cobalt', fill: 0.12, stroke: false }, { d: pathOf(curve), hue: 'cobalt', stroke: 'hue', width: 2 }];
      }, { layer: 'fill', quiet: true });
      B.frame({ numbers: false, grid: false, xLabel: '\\mathrm{tr}', xSide: 'sw', yLabel: '\\det' });
      const tag = (p, text, hue, prefer = 'c') => B.label(p, text, { text: true, size: 'sm', hue, prefer, r: 0, optional: true, priority: 1 });
      tag([2.2, -1.5], 'saddle', 'rose');
      tag([-1.75, 3.3], 'spiral in', 'cobalt');
      tag([1.75, 3.3], 'spiral out', 'cobalt');
      tag([-2.95, 0.62], 'node in', 'ink');
      tag([2.95, 0.62], 'node out', 'ink');
      B.knob(null, s => [clamp(s.trace, -3.9, 3.9), clamp(s.det, -2.2, 4.2)], null, {
        hue: 'cobalt', step: 0.1, name: 'Trace and determinant', valueText: s => `trace ${num(s.trace, 1)}, determinant ${num(s.det, 1)}`,
        to(p, s) {
          const settle = (v, now) => (abs(v) < 0.16 && abs(v - now) > 0.1001 ? 0 : round(v * 10) / 10);
          return { a: 0, b: 1, c: -clamp(settle(p[1], s.det), -2.2, 4.2), d: clamp(settle(p[0], s.trace), -3.9, 3.9) };
        }
      });
      A.knob(null, s => [s.px, s.py], null, { hue: 'cobalt', step: 0.1, name: 'Starting point', valueText: s => `(${num(s.px, 1)}, ${num(s.py, 1)})`, to: p => ({ px: clamp(round(p[0] * 20) / 20, -2.8, 2.8), py: clamp(round(p[1] * 20) / 20, -2.4, 2.4) }) });
    }
  }));

  /* ---------- A pendulum keeps imperfect time ---------- */
  W.register(Object.assign(stage(400, 404), {
    id: 'field.pendulum-period',
    title: 'A wide swing takes longer',
    tags: ['pendulum', 'elliptic', 'period', 'nonlinear', 'landau-math-methods::elliptic-hypergeometric'],
    params: {
      amp: { default: 60, min: 2, max: 179, step: 1, label: 'Release angle in degrees' },
      length: { default: 1, min: 0.25, max: 4, step: 0.25, label: 'Length in meters' },
      t: { default: 0, min: 0, max: 4, label: 'Time in small-angle periods' }
    },
    derive(s) {
      const ratio = periodRatio(s.amp * DEG);
      const small = TAU * sqrt(s.length / G);
      return { ratio, small, period: ratio * small, k: sin(s.amp * DEG / 2), now: pendulum(s.amp * DEG, TAU * s.t) / DEG, ideal: s.amp * cos(TAU * s.t) };
    },
    controls: [
      { type: 'play', key: 't', id: 't', label: 'Release', duration: 11000 },
      { type: 'slider', key: 'amp', id: 'amp', label: 'Release angle', unit: '°' }
    ],
    readout: [
      { label: 'Small-angle formula', value: s => `${num(s.small, 3)} s`, hue: 'persimmon' },
      { label: 'True period', value: s => `${num(s.period, 3)} s`, hue: 'cobalt' },
      { label: 'Ratio', value: s => num(s.ratio, 3) }
    ],
    describe: s => `A pendulum ${num(s.length)} meters long, released at ${num(s.amp, 0)} degrees. The small-angle formula gives ${num(s.small, 3)} seconds. The true period is ${num(s.period, 3)} seconds, which is ${num(s.ratio, 3)} times as long. After ${num(s.t)} small-angle periods the pendulum is at ${num(s.now, 0)} degrees and the formula places it at ${num(s.ideal, 0)} degrees.`,
    goals: {
      'one-percent': { prompt: 'Find the release angle at which the simple formula is wrong by 1%.', check: s => abs(s.ratio - 1.01) < 0.0011, solution: { amp: 23 } },
      'right-angle': { prompt: 'Release the pendulum with its rod level. How much longer is the period?', check: s => abs(s.amp - 90) < 1.01, solution: { amp: 90 } },
      double: { prompt: 'Release it so high that the period at least doubles.', check: s => s.ratio >= 2, solution: { amp: 165 } }
    },
    build(fig) {
      const swing = (w, h, narrow) => [0, h * (narrow ? 0.44 : 0.4) + GAP / 2, w * (narrow ? 0.5 : 0.42) - GAP / 2, h];
      const ratio = (w, h, narrow) => [w * (narrow ? 0.5 : 0.42) + GAP / 2, h * (narrow ? 0.44 : 0.4) + GAP / 2, w, h];
      const time = (w, h, narrow) => [0, 0, w, h * (narrow ? 0.44 : 0.4) - GAP / 2];
      const A = plot(fig, { box: swing, x: [-1.25, 1.25], y: [-1.25, 1.25], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const R = plot(fig, { box: ratio, x: [0, 180], y: [0.75, 4.2], pad: { l: 26, r: 10, t: 24, b: 24 } });
      const B = plot(fig, { box: time, x: [0, 4], y: s => [-1.2 * s.amp, 1.35 * s.amp], pad: { l: 14, r: 14, t: 18, b: 10 } });
      const at = deg => [sin(deg * DEG), -cos(deg * DEG)];
      A.frame({ xAxis: false, yAxis: false, grid: false });
      R.frame({ xAxis: false, yAxis: false, step: [45, 1] });
      B.frame({ yAxis: false, numbers: false, step: [1, 1000] });
      A.draw((s, { px }) => ({ d: pathOf(range(81).map(i => px(...at(lerp(-s.amp, s.amp, i / 80))))), stroke: 'muted', width: 1.75, dash: '2 6' }));
      A.segment([0, 0], [0, -1.12], { stroke: 'muted', width: 1.5, dash: '2 6' });
      A.segment([0, 0], s => at(s.ideal), { hue: 'persimmon', width: 2.5, opacity: 0.6, show: s => s.t > 0 });
      A.point(s => at(s.ideal), { hue: 'persimmon', r: 8, open: true, show: s => s.t > 0 });
      A.segment([0, 0], s => at(s.now), { stroke: 'ink', width: 4 });
      A.point(s => at(s.now), { hue: 'cobalt', r: 12, key: true, show: s => s.t > 0 });
      A.point([0, 0], { r: 5.5 });

      R.title('True / formula', { corner: 'nw' });
      R.segment([0, 1], [180, 1], { hue: 'persimmon', width: 2.5, dash: '3 6' });
      R.segment([180, 0.75], [180, 4.2], { stroke: 'muted', width: 1.75, dash: '2 6' });
      R.curve(x => (x < 0 || x >= 180 ? NaN : periodRatio(x * DEG)), { hue: 'cobalt', width: 3.5 });
      /* On a phone the plot holds two of the angles without a collision. */
      edgeNumbers(fig, R, { x: s => (45 * R.map(s).sx < 40 ? [0, 90] : [0, 45, 90, 135]).map(v => [v, `${v}°`]), y: () => [1, 2, 3, 4].map(v => [v, String(v)]), inset: 18 });
      R.point(s => [s.amp, s.ratio], { hue: 'cobalt', r: 7.5 });

      B.curve((t, s) => (t < 0 || t > 4 ? NaN : s.amp * cos(TAU * t)), { hue: 'persimmon', width: 2.5, dash: '6 6' });
      B.curve((t, s) => (t < 0 || t > 4 ? NaN : pendulum(s.amp * DEG, TAU * t) / DEG), { hue: 'cobalt', width: 3.5 });
      B.title('Angle over time', { corner: 'nw' });
      B.segment(s => [s.t, -1.15 * s.amp], s => [s.t, 1.15 * s.amp], { stroke: 'ink', width: 1.75, dash: '2 6', show: s => s.t > 0 });
      B.point(s => [s.t, s.now], { hue: 'cobalt', r: 6.5, show: s => s.t > 0 });
      A.knob('amp', s => at(s.amp), p => clamp(abs(atan2(p[0], -p[1])) / DEG, 2, 179), { snap: 1, step: 1, hue: 'cobalt', show: s => s.t === 0, name: 'Release angle', valueText: s => `${num(s.amp, 0)} degrees` });
    }
  }));

  /* ====================================================================================================
     Series and spheres
     ==================================================================================================== */

  /* ---------- The hypergeometric series ---------- */
  const stops = v => v <= 0 && v === round(v);
  const MANY = 6000;
  /* Sum of up to `count` terms. Term k is term k - 1 times (a + k - 1)(b + k - 1) z / ((c + k - 1) k). */
  function hyperSum(a, b, c, z, count) {
    let term = 1;
    let sum = 0;
    for (let k = 0; k < count; k++) {
      sum += term;
      term *= (a + k) * (b + k) / ((c + k) * (k + 1)) * z;
      if (term === 0 || (k > 12 && abs(term) < 1e-17 * abs(sum))) break;
    }
    return sum;
  }
  const hyperRatio = (a, b, c, z, k) => (a + k - 1) * (b + k - 1) / ((c + k - 1) * k) * z;
  /* The function itself for real z and c > 0. NaN marks z > 1 where its value is not real, and Infinity marks a pole at z = 1. */
  function hyper(a, b, c, z) {
    if (stops(a) || stops(b)) return hyperSum(a, b, c, z, MANY);
    const [p, q, rest] = [c - a, c - b, c - a - b];
    /* The factor (1 - z)^(c - a - b) may leave a polynomial, which holds for every z. */
    if (stops(p) || stops(q)) {
      const other = hyperSum(p, q, c, z, MANY);
      if (z === 1) return rest > 0 ? 0 : rest === 0 ? other : Infinity;
      return z < 1 || rest === round(rest) ? pow(1 - z, rest) * other : NaN;
    }
    if (z > 1) return NaN;
    if (z === 1) return rest > 0 ? gamma(c) * gamma(rest) / (gamma(p) * gamma(q)) : Infinity;
    /* For z < 0 the point z / (z - 1) lies between 0 and 1, where the series converges. */
    if (z < 0) return pow(1 - z, -a) * hyperSum(a, q, c, z / (z - 1), MANY);
    return rest < 0 ? pow(1 - z, rest) * hyperSum(p, q, c, z, MANY) : hyperSum(a, b, c, z, MANY);
  }
  /* Triples with a familiar name. The series does not change when a and b trade places. */
  function hyperName(first, second, c) {
    const [a, b] = first <= second ? [first, second] : [second, first];
    const is = (...t) => t[0] === a && t[1] === b && t[2] === c;
    if (a === 0 || b === 0) return '1';
    if (is(1, 1, 2)) return '-\\frac{\\ln(1 - z)}{z}';
    if (is(0.5, 0.5, 1)) return '\\tfrac{2}{\\pi} K(\\sqrt{z})';
    if (is(0.5, 1, 1.5)) return '\\frac{\\arctan\\sqrt{-z}}{\\sqrt{-z}}';
    if (is(0.5, 0.5, 1.5)) return '\\frac{\\arcsin\\sqrt{z}}{\\sqrt{z}}';
    if (c === 1 && stops(a) && b === 1 - a) return `P_{${-a}}(1 - 2z)`;
    if (a === c || b === c) { const p = b === c ? a : b; return p === 1 ? '\\frac{1}{1 - z}' : p === -1 ? '1 - z' : `(1 - z)^{${-p}}`; }
    return '';
  }
  const TERMS = 30;
  const hyperMiss = (s, z, n) => abs(hyperSum(s.a, s.b, s.c, z, n) - hyper(s.a, s.b, s.c, z));
  const worsens = (s, z, n) => abs(z) > 1 && n >= 6 && Number.isFinite(hyper(s.a, s.b, s.c, z)) && hyperMiss(s, z, n) > 2 * hyperMiss(s, z, ceil(n / 2));
  const LOG = { a: 1, b: 1, c: 2 };
  Object.assign(FM, { hyper, hyperSum, hyperRatio, hyperName });
  const plainNumber = v => (abs(v) < 1000 ? short(v, 4) : root.MathFig.format(v));
  const hyperValue = s => (Number.isNaN(s.value) ? 'not a real number' : Number.isFinite(s.value) ? plainNumber(s.value) : 'infinite');
  W.register(Object.assign(stage(430, 408), {
    id: 'field.hypergeometric',
    title: 'One series, many functions',
    tags: ['series', 'hypergeometric', 'convergence', 'special functions'],
    params: {
      a: { default: 1, min: -4, max: 4, step: 0.5, discrete: true, label: 'Upper parameter a' },
      b: { default: 1, min: -4, max: 4, step: 0.5, discrete: true, label: 'Upper parameter b' },
      c: { default: 2, min: 0.5, max: 4, step: 0.5, discrete: true, label: 'Lower parameter c' },
      z: { default: 0.5, min: -2, max: 2, step: 0.05, label: 'Argument z' },
      n: { default: 3, min: 1, max: TERMS, step: 1, discrete: true, label: 'Number of terms added' }
    },
    derive(s) {
      const ends = stops(s.a) || stops(s.b);
      const degree = ends ? Math.min(...[s.a, s.b].filter(stops).map(v => -v)) : Infinity;
      const value = hyper(s.a, s.b, s.c, s.z);
      const sum = hyperSum(s.a, s.b, s.c, s.z, s.n);
      const rest = s.c - s.a - s.b;
      return {
        ends, degree, value, sum, miss: abs(sum - value), ratio: s.n > degree ? 0 : hyperRatio(s.a, s.b, s.c, s.z, s.n),
        converges: ends || abs(s.z) < 1 || (s.z === 1 && rest > 0) || (s.z === -1 && rest > -1), name: hyperName(s.a, s.b, s.c)
      };
    },
    controls: [
      ...[['log', '$-\\frac{\\ln(1 - z)}{z}$', LOG], ['geometric', '$\\frac{1}{1 - z}$', { a: 1, b: 1, c: 1 }], ['period', '$\\frac{2}{\\pi} K$', { a: 0.5, b: 0.5, c: 1 }]]
        .map(([id, label, set]) => ({ type: 'button', id, label, set, animate: null })),
      { type: 'stepper', key: 'a', id: 'a', label: '$a$', format: v => short(v) },
      { type: 'stepper', key: 'b', id: 'b', label: '$b$', format: v => short(v) },
      { type: 'stepper', key: 'c', id: 'c', label: '$c$', format: v => short(v) }
    ],
    readout: [
      { label: 'Sum', value: s => `${plainNumber(s.sum)} from ${s.n} ${s.n === 1 ? 'term' : 'terms'}`, hue: 'cobalt' },
      { label: 'True value', value: hyperValue },
      { label: 'Known as', value: s => `$${s.name}$`, show: s => !!s.name }
    ],
    describe: s => `The hypergeometric series with a = ${short(s.a)}, b = ${short(s.b)}, and c = ${short(s.c)} at z = ${short(s.z)}. The sum of ${s.n} ${s.n === 1 ? 'term' : 'terms'} is ${plainNumber(s.sum)}, and the function there is ${hyperValue(s)}. ${s.ends ? `The series ends after ${s.degree + 1} ${s.degree ? 'terms' : 'term'}, so it holds for every z.` : `The ratio of successive terms tends to z, so the series ${s.converges ? 'converges here' : 'diverges here'}.`}`,
    goals: {
      close: { prompt: 'With $|z|$ at least 0.5, add terms until the sum is within 0.001 of the true value.', check: s => !s.ends && abs(s.z) > 0.499 && abs(s.z) < 1 && s.miss < 0.001,
        solution: s => { const n = s.ends ? 0 : range(TERMS).map(i => i + 1).find(k => hyperMiss(s, 0.5, k) < 0.0005 && hyperMiss(s, 0.5, k + 1) < 0.0005); return n ? { z: 0.5, n } : Object.assign({ z: 0.5, n: 9 }, LOG); } },
      worse: { prompt: 'Find a $z$ where the function has a value but more terms make the sum worse.', check: s => !s.ends && worsens(s, s.z, s.n),
        solution: s => Object.assign({ z: -1.5, n: 14 }, !s.ends && worsens(s, -1.5, 14) ? {} : LOG) },
      ends: { prompt: 'Choose $a$ or $b$ so that the series stops by itself after two terms or more.', check: s => s.ends && s.degree >= 1, solution: s => (s.b === 0 ? { a: -3, b: 1 } : { a: -3 }) },
      period: { prompt: 'Set $a$, $b$, and $c$ to get $\\tfrac{2}{\\pi} K(k)$ with $z = k^2$, the factor in the period of a pendulum.', check: s => s.a === 0.5 && s.b === 0.5 && s.c === 1, solution: { a: 0.5, b: 0.5, c: 1 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.54);
      const view = fig.follow(s => {
        const seen = [-2, -1.5, -1, -0.5, 0, 0.5, 0.75, 1.5, 2].map(z => hyper(s.a, s.b, s.c, z)).filter(Number.isFinite);
        const hi = clamp(Math.max(...seen), 1.6, 9);
        const lo = clamp(Math.min(...seen), -9, 0);
        return [lo - 0.36 * (hi - lo), hi + 0.3 * (hi - lo)];
      }, 'glide');
      const A = plot(fig, { box: topBox, x: [-2.15, 2.15], y: () => view(), pad: { l: 8, r: 8, t: 8, b: 8 } });
      /* Room for the ratio z, and for the knob below the lowest ratio. */
      const span = fig.follow(s => [Math.min(-1.15, 1.12 * s.z), Math.max(1.15, 1.12 * s.z)], 'glide');
      const under = () => lerp(span()[0], span()[1], -0.24);
      const B = plot(fig, { box: lowBox, x: [0, TERMS + 1], y: () => [lerp(span()[0], span()[1], -0.36), span()[1]], pad: { l: 32, r: 12, t: 26, b: 22 } });
      const inside = v => Number.isFinite(v) && v > view()[0] && v < view()[1];
      const held = v => clamp(v, view()[0], view()[1]);
      const foot = () => lerp(view()[0], view()[1], 0.075);
      A.frame({ xLabel: 'z', step: [0.5, null] });
      A.draw((s, { X, Y, m }) => {
        const strip = (a, b) => pathOf([[X(a), Y(m.y[0])], [X(b), Y(m.y[0])], [X(b), Y(m.y[1])], [X(a), Y(m.y[1])]], true);
        return s.ends ? null : { d: strip(m.x[0], -1) + strip(1, m.x[1]), hue: 'rose', fill: 0.12, stroke: false };
      }, { layer: 'back', quiet: true });
      A.title(s => (s.ends ? 'The series ends, so every $z$ works' : 'Shaded: the series diverges'), { corner: 'nw' });
      A.curve((x, s) => { const v = hyper(s.a, s.b, s.c, x); return Number.isFinite(v) ? v : NaN; }, { hue: 'muted', width: 7, opacity: 0.4 });
      A.curve((x, s) => hyperSum(s.a, s.b, s.c, x, s.n), { hue: 'cobalt', width: 3.5, key: true });
      A.segment(s => [s.z, foot()], s => [s.z, inside(s.sum) ? s.sum : held(s.sum)], { stroke: 'ink', width: 1.75, dash: '2 6' });
      A.segment(s => [s.z, held(s.sum)], s => [s.z, held(s.value)], { hue: 'persimmon', width: 5, show: s => Number.isFinite(s.value) && (inside(s.sum) || inside(s.value)) });
      A.point(s => [s.z, s.value], { stroke: 'muted', open: true, r: 6, show: s => inside(s.value) });
      A.point(s => [s.z, s.sum], { hue: 'cobalt', r: 6.5, show: s => inside(s.sum) });
      A.knob('z', s => [s.z, foot()], p => stick(p[0], [-1, 0, 1], 0.03), { axis: 'x', step: 0.05, snap: 0.05, hue: 'ink', name: 'Argument z', valueText: s => `z = ${short(s.z)}, sum ${plainNumber(s.sum)}, true value ${hyperValue(s)}` });

      /* The ratio of successive terms. A ratio that stays between -1 and 1 shrinks the terms. */
      B.frame({ xAxis: false, yAxis: false, grid: false });
      B.title(s => (s.ends || fig.narrow ? 'Each term / the one before' : 'Each term / the one before, tends to $z$'), { corner: 'ne' });
      B.area(() => 1, () => -1, [0.4, TERMS + 0.6], { hue: 'teal', fill: 0.12 });
      edgeNumbers(fig, B, { x: () => [1, 5, 10, 15, 20, 25, 30].map(v => [v, String(v)]), y: () => [[1, '1'], [0, '0'], [-1, '−1']], inset: 24 });
      B.segment(s => [0.4, s.z], s => [TERMS + 0.6, s.z], { hue: 'persimmon', width: 2, dash: '3 6', show: s => !s.ends });
      B.segment(s => [s.n - 0.5, under()], s => [s.n - 0.5, span()[1]], { stroke: 'ink', width: 2, dash: '2 6' });
      B.dots(s => range(TERMS).map(i => i + 1).filter(k => k <= s.degree + 1).map(k => {
        const q = hyperRatio(s.a, s.b, s.c, s.z, k);
        const off = q > span()[1] || q < span()[0];
        return Object.assign({ x: k, y: clamp(q, span()[0], span()[1]), r: 4.5, hue: k < s.n ? 'persimmon' : 'muted' }, off ? { fill: 'paper', stroke: 'hue', width: 2 } : {});
      }));
      B.label(s => [s.degree + 1, 0], 'the series ends', { text: true, size: 'sm', hue: 'persimmon', prefer: 'ne', r: 9, show: s => s.ends && s.degree < 20 });
      B.knob('n', s => [s.n - 0.5, under()], p => round(p[0] + 0.5), { axis: 'x', step: 1, hue: 'cobalt', name: 'Number of terms added', valueText: s => `${s.n} ${s.n === 1 ? 'term' : 'terms'}` });
    }
  }));

  /* ---------- A sphere and its modes ---------- */
  const TOP = 10;
  const KINDS_OF_BOUNDARY = { halves: 'Two halves', belt: 'Warm belt', cap: 'Warm cap' };
  /* The belt keeps some width, so its edge stays 10 degrees away from the equator. */
  const rimOf = s => (s.shape === 'belt' ? (s.edge <= 90 ? Math.min(s.edge, 80) : Math.max(s.edge, 100)) : s.edge);
  const boundaryAt = (shape, rim, degrees) => (shape === 'halves' ? (degrees < 90 ? 1 : -1) : shape === 'belt' ? (abs(degrees - 90) < abs(rim - 90) ? 1 : 0) : degrees < rim ? 1 : 0);
  /* Coefficients (2l + 1)/2 times the integral of g P_l over -1 < x < 1, from (2l + 1) P_l = P'_(l+1) - P'_(l-1). */
  function sphereModes(shape, rim, count = TOP) {
    const x = shape === 'halves' ? 0 : cos(rim * DEG);
    const above = l => (l ? (legendre(l - 1, x) - legendre(l + 1, x)) / 2 : (1 - x) / 2);
    return range(count + 1).map(l => {
      if (shape === 'halves') return l % 2 ? 2 * above(l) : 0;
      if (shape === 'cap') return above(l);
      if (l % 2) return 0;
      const wide = abs(x);
      return l ? legendre(l + 1, wide) - legendre(l - 1, wide) : wide;
    });
  }
  /* Laplace's equation lets mode l change with the radius only as r^l inside and r^-(l + 1) outside. */
  const reach = (l, r) => (r <= 1 ? pow(r, l) : pow(r, -l - 1));
  const sphereAt = (modes, top, r, degrees) => modes.reduce((sum, a, l) => (l > top || !a ? sum : sum + a * reach(l, r) * legendre(l, cos(degrees * DEG))), 0);
  Object.assign(FM, { sphereModes, sphereAt, boundaryAt, reach });
  const silentMode = v => abs(v) < 1e-9;
  W.register(Object.assign(stage(400, 440), {
    id: 'field.sphere-modes',
    title: 'Away from the sphere, detail fades',
    tags: ['legendre', 'laplace', 'potential', 'boundary values', 'special functions'],
    params: {
      shape: { default: 'halves', options: Object.keys(KINDS_OF_BOUNDARY), label: 'Boundary value on the sphere' },
      edge: { default: 60, min: 30, max: 150, step: 5, label: 'Edge of the warm region, in degrees from the north pole' },
      r: { default: 0.8, min: 0.1, max: 2, step: 0.05, label: 'Radius, with the sphere at 1' },
      top: { default: TOP, min: 0, max: TOP, step: 1, discrete: true, label: 'Highest mode in the sum' },
      compare: { default: false, label: 'Read out the size of mode 3 against mode 1' }
    },
    derive(s) {
      const rim = rimOf(s);
      const modes = sphereModes(s.shape, rim);
      const now = modes.map((a, l) => a * reach(l, s.r));
      const group = odd => modes.filter((a, l) => l && l % 2 === odd);
      const [noEven, noOdd] = [group(0).every(silentMode), group(1).every(silentMode)];
      const sounding = range(TOP + 1).filter(l => l && !silentMode(modes[l])).slice(0, 3);
      return {
        rim, modes, now, noEven, noOdd, sounding, missing: noEven ? (silentMode(modes[0]) ? 'every even mode' : 'every even mode but 0') : noOdd ? 'every odd mode' : 'none',
        north: sphereAt(modes, s.top, s.r, 0), rest: silentMode(modes[1]) ? Infinity : abs(now[3] / now[1])
      };
    },
    controls: [
      { type: 'segmented', key: 'shape', id: 'shape', label: 'Boundary value', hideLabel: true, options: Object.keys(KINDS_OF_BOUNDARY).map(value => ({ value, label: KINDS_OF_BOUNDARY[value] })), animate: null },
      { type: 'stepper', key: 'top', id: 'top', label: 'Modes up to' }
    ],
    readout: [
      { label: 'Radius', value: s => short(s.r), hue: 'iris' },
      { label: 'Kept by mode', value: s => (s.r === 1 ? 'all of each' : s.sounding.map(l => `${l}: ${num(100 * reach(l, s.r), 0)}%`).join(', ')), show: s => !s.compare },
      { label: 'Mode 3 against mode 1', value: s => (Number.isFinite(s.rest) ? `${num(100 * s.rest, 1)}%` : 'no mode 1'), show: s => s.compare },
      { label: 'Missing', value: s => s.missing }
    ],
    describe: s => `A sphere of radius 1 with ${{ halves: 'a warm northern half at 1 and a cold southern half at minus 1', belt: 'a warm belt around the equator at 1 and cold caps at 0', cap: `a warm cap at 1 down to ${num(s.rim, 0)} degrees from the north pole and the rest at 0` }[s.shape]}. Its Legendre coefficients for modes 0 to ${TOP} are ${s.modes.map(v => num(v)).join(', ')}. At radius ${short(s.r)}, ${s.r === 1 ? 'on the sphere,' : s.r < 1 ? 'inside,' : 'outside,'} modes ${s.sounding.join(', ')} keep ${s.sounding.map(l => num(100 * reach(l, s.r), 0)).join(', ')} percent of their strength.${s.compare && Number.isFinite(s.rest) ? ` Mode 3 has ${num(100 * s.rest, 1)} percent of the size of mode 1.` : ''} Missing: ${s.missing}.`,
    goals: {
      smooth: { prompt: 'Keep the warm and cold halves. Move inward until mode 3 is below 5% of mode 1.', check: s => s.shape === 'halves' && s.r < 1 && s.rest < 0.05, solution: { shape: 'halves', r: 0.2 } },
      half: { prompt: 'Move outward until mode 1 has half of its strength on the sphere.', check: s => s.r > 1 && !silentMode(s.modes[1]) && abs(reach(1, s.r) - 0.5) < 0.03, solution: s => (s.shape === 'belt' ? { shape: 'halves', r: 1.41 } : { r: 1.41 }) },
      'only-even': { prompt: 'Choose a boundary value that removes every odd mode.', check: s => s.noOdd, solution: { shape: 'belt' } },
      'cap-edge': { prompt: 'Give the warm cap an edge that removes every even mode but mode 0.', check: s => s.shape === 'cap' && s.noEven, solution: { shape: 'cap', edge: 90 } }
    },
    build(fig) {
      const low = 0.42;
      const ball = (w, h, narrow) => (narrow ? [0, h * low + GAP / 2, w, h] : [0, 0, (w - GAP) * 0.52, h]);
      const profile = (w, h, narrow) => (narrow ? [0, 0, (w - GAP) / 2, h * low - GAP / 2] : [(w - GAP) * 0.52 + GAP, (h + GAP) / 2, w, h]);
      const bars = (w, h, narrow) => (narrow ? [(w + GAP) / 2, 0, w, h * low - GAP / 2] : [(w - GAP) * 0.52 + GAP, 0, w, (h - GAP) / 2]);
      const FAR = 2.1;
      const A = plot(fig, { box: ball, x: [-FAR, FAR], y: [-FAR, FAR], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const floorAt = fig.follow(s => (s.shape === 'halves' ? -1.45 : -0.5), 'glide');
      const B = plot(fig, { box: profile, x: [0, 180], y: () => [floorAt(), 1.45], pad: { l: 26, r: 20, t: 26, b: 22 } });
      const size = fig.follow(s => Math.max(...s.modes.map(abs)), 'glide');
      const D = plot(fig, { box: bars, x: [-0.6, TOP + 0.6], y: () => [-1.05 * size(), 1.05 * size()], pad: { l: 8, r: 8, t: 26, b: 22 } });

      /* A slice through both poles. For each level the region beyond it gets one thin coat, so the coats stack toward the hot and cold spots.
         A cell that the level crosses is cut along the straight line between its interpolated crossings. */
      const store = { key: '', list: [] };
      const SECTORS = 36;
      const RINGS = 21;
      const shade = (s, px) => {
        const [cx, cy] = px(0, 0);
        const unit = px(1, 0)[0] - cx;
        const key = [s.shape, s.rim, s.top, cx, cy, unit].join('|');
        if (store.key === key) return store.list;
        const value = range(SECTORS + 1).map(i => range(RINGS + 1).map(k => sphereAt(s.modes, s.top, k / 10, 180 * i / SECTORS)));
        const spot = (side, [i, k]) => `${(cx + side * unit * k / 10 * sin(PI * i / SECTORS)).toFixed(1)} ${(cy - unit * k / 10 * cos(PI * i / SECTORS)).toFixed(1)}`;
        const coat = (sign, level) => {
          let d = '';
          const add = corners => [1, -1].forEach(side => { d += `M${corners.map(c => spot(side, c)).join('L')}Z`; });
          const over = (i, k) => sign * value[i][k] - level;
          for (let i = 0; i < SECTORS; i++) {
            let from = -1;
            for (let k = 0; k <= RINGS; k++) {
              const cell = k < RINGS ? [[i, k], [i, k + 1], [i + 1, k + 1], [i + 1, k]] : [];
              const full = cell.length > 0 && cell.every(c => over(...c) >= 0);
              if (full && from < 0) from = k;
              if (!full && from >= 0) { add([[i, from], [i, k], [i + 1, k], [i + 1, from]]); from = -1; }
              if (full || !cell.some(c => over(...c) > 0)) continue;
              const cut = [];
              cell.forEach((p, j) => {
                const q = cell[(j + 1) % 4];
                const [u, v] = [over(...p), over(...q)];
                if (u >= 0) cut.push(p);
                if ((u >= 0) !== (v >= 0)) cut.push([lerp(p[0], q[0], u / (u - v)), lerp(p[1], q[1], u / (u - v))]);
              });
              add(cut);
            }
          }
          return d;
        };
        const list = [].concat(...[1, -1].map(sign => range(10).map(j => ({ d: coat(sign, 0.05 + j / 10), hue: sign > 0 ? 'persimmon' : 'cobalt', fill: 0.1, stroke: false }))));
        Object.assign(store, { key, list: list.filter(q => q.d) });
        return store.list;
      };
      const ring = (px, r) => pathOf(range(97).map(i => px(r * sin(TAU * i / 96), r * cos(TAU * i / 96))), true);
      A.frame({ xAxis: false, yAxis: false, grid: false });
      A.draw((s, { px }) => shade(s, px), { layer: 'fill', quiet: true });
      A.draw((s, { px }) => [{ d: ring(px, 1), stroke: 'ink', width: 2.25 }, { d: ring(px, s.r), hue: 'iris', stroke: 'hue', width: 3.5, dash: s.r === 1 ? '10 8' : undefined }], { quiet: true });
      A.title(() => (fig.narrow ? 'Slice' : 'Slice through the poles'), { corner: 'nw' });
      A.knob('r', s => [0, s.r], p => clamp(p[1], 0.1, 2), { axis: 'y', step: 0.05, snap: 0.05, hue: 'iris', name: 'Radius', valueText: s => `radius ${short(s.r)}` });
      A.knob('edge', s => [sin(s.rim * DEG), cos(s.rim * DEG)], p => clamp(atan2(Math.max(0, p[0]), p[1]) / DEG, 30, 150), { step: 5, snap: 5, hue: 'ink', show: s => s.shape !== 'halves', name: 'Edge of the warm region', valueText: s => `${num(s.rim, 0)} degrees from the north pole` });

      B.frame({ yAxis: false, numbers: false, step: [90, 1] });
      B.title(() => (fig.narrow ? 'Pole to pole' : 'Along the circle, pole to pole'), { corner: 'nw', hue: 'iris' });
      edgeNumbers(fig, B, { x: () => [0, 90, 180].map(v => [v, `${v}°`]), y: s => (s.shape === 'halves' ? [[1, '1'], [-1, '−1']] : [[1, '1']]), inset: 18 });
      B.curve((q, s) => { const jumps = s.shape === 'halves' ? [90] : s.shape === 'cap' ? [s.rim] : [s.rim, 180 - s.rim]; return q < 0 || q > 180 || jumps.some(j => abs(q - j) < 0.8) ? NaN : boundaryAt(s.shape, s.rim, q); }, { hue: 'muted', width: 7, opacity: 0.35 });
      B.curve((q, s) => (q < 0 || q > 180 ? NaN : sphereAt(s.modes, s.top, s.r, q)), { hue: 'iris', width: 3.5, key: true });

      D.frame({ yAxis: false, numbers: false, grid: false, step: [100, 100] });
      D.title(() => (fig.narrow ? 'Modes' : 'Strength of each mode'), { corner: 'ne' });
      edgeNumbers(fig, D, { x: s => range(TOP + 1).filter(l => D.map(s).sx > 15 || l % 2 === 0).map(l => [l, String(l)]) });
      D.bars(s => s.modes.map((v, l) => ({ x: l, y: v, width: 0.66, hue: 'muted', fill: 0.26 })), { gap: 0, round: 3 });
      D.bars(s => s.now.map((v, l) => ({ x: l, y: l > s.top ? 0 : v, width: 0.66, hue: 'iris' })), { gap: 0, round: 3 });
    }
  }));

})(typeof window !== 'undefined' ? window : globalThis);
