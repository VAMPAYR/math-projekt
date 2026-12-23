/* 2D widgets for probability and statistics: see docs/widget-sdk.md.
   ProbabilityMath holds the pure functions. Every random picture comes from a seeded generator,
   so a lesson shows the same sample on every visit until the learner asks for a new one. */
(function (root) {
  'use strict';

  /* ---------- Mathematics ---------- */
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sum = list => list.reduce((a, b) => a + b, 0);
  const range = n => Array.from({ length: n }, (_, i) => i);

  /* A 32-bit generator (mulberry32) with a full period. `stream` separates independent uses of one seed. */
  function rng(seed, stream = 0) {
    let a = (Math.imul(seed | 0, 0x9E3779B1) ^ Math.imul((stream | 0) + 0x7F4A7C15, 0x85EBCA6B)) >>> 0;
    const next = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next();
    next();
    return next;
  }

  const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lnGamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lnGamma(1 - x);
    const z = x - 1;
    const t = z + 7.5;
    let a = LANCZOS[0];
    for (let i = 1; i < 9; i++) a += LANCZOS[i] / (z + i);
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a);
  }

  /* Regularized incomplete gamma functions: [P(a, x), Q(a, x)]. Each tail is computed directly, so small tails stay accurate. */
  function gammaPQ(a, x) {
    if (!(x > 0)) return [0, 1];
    if (x === Infinity) return [1, 0];
    const front = Math.exp(a * Math.log(x) - x - lnGamma(a));
    if (x < a + 1) {
      let term = 1 / a;
      let total = term;
      for (let n = 1; n < 1000; n++) { term *= x / (a + n); total += term; if (term < total * 1e-17) break; }
      const p = front * total;
      return [p, 1 - p];
    }
    const tiny = 1e-300;
    let b = x + 1 - a;
    let c = 1 / tiny;
    let d = 1 / b;
    let h = d;
    for (let i = 1; i < 1000; i++) {
      const an = -i * (i - a);
      b += 2;
      d = an * d + b; if (Math.abs(d) < tiny) d = tiny;
      c = b + an / c; if (Math.abs(c) < tiny) c = tiny;
      d = 1 / d;
      h *= d * c;
      if (Math.abs(d * c - 1) < 1e-16) break;
    }
    const q = front * h;
    return [1 - q, q];
  }

  /* Regularized incomplete beta function I_x(a, b). */
  function betaInc(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    if (x > (a + 1) / (a + b + 2)) return 1 - betaInc(1 - x, b, a);
    const front = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    const tiny = 1e-300;
    let c = 1;
    let d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < tiny) d = tiny;
    d = 1 / d;
    let h = d;
    for (let m = 1; m < 1000; m++) {
      let k = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m));
      d = 1 + k * d; if (Math.abs(d) < tiny) d = tiny;
      c = 1 + k / c; if (Math.abs(c) < tiny) c = tiny;
      d = 1 / d;
      h *= d * c;
      k = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1));
      d = 1 + k * d; if (Math.abs(d) < tiny) d = tiny;
      c = 1 + k / c; if (Math.abs(c) < tiny) c = tiny;
      d = 1 / d;
      h *= d * c;
      if (Math.abs(d * c - 1) < 1e-16) break;
    }
    return front * h / a;
  }

  const normPdf = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  function normCdf(z) {
    if (z === Infinity) return 1;
    if (z === -Infinity) return 0;
    const [p, q] = gammaPQ(0.5, z * z / 2);
    return z < 0 ? q / 2 : 0.5 + p / 2;
  }
  /* Inverse normal: Acklam's rational approximation, then one Halley step against the exact function. */
  function quickNormInv(p) {
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    const poly = (c, x) => c.reduce((a, k) => a * x + k, 0);
    const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416, 1];
    if (p < 0.02425) { const q = Math.sqrt(-2 * Math.log(p)); return poly(c, q) / poly(d, q); }
    if (p > 1 - 0.02425) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -poly(c, q) / poly(d, q); }
    const q = p - 0.5;
    const r = q * q;
    return q * poly([-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239], r)
      / poly([-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1, 1], r);
  }
  function normInv(p) {
    const x = quickNormInv(p);
    if (!Number.isFinite(x)) return x;
    const u = (normCdf(x) - p) / normPdf(x);
    return x - u / (1 + x * u / 2);
  }

  const tPdf = (t, df) => Math.exp(lnGamma((df + 1) / 2) - lnGamma(df / 2) - 0.5 * Math.log(df * Math.PI) - (df + 1) / 2 * Math.log(1 + t * t / df));
  function tCdf(t, df) {
    const tail = betaInc(df / (df + t * t), df / 2, 0.5) / 2;
    return t > 0 ? 1 - tail : tail;
  }
  function chi2Pdf(x, df) {
    if (x < 0) return 0;
    if (x === 0) return df < 2 ? Infinity : df === 2 ? 0.5 : 0;
    return Math.exp((df / 2 - 1) * Math.log(x) - x / 2 - df / 2 * Math.LN2 - lnGamma(df / 2));
  }
  const chi2Cdf = (x, df) => gammaPQ(df / 2, x / 2)[0];
  const chi2Tail = (x, df) => gammaPQ(df / 2, x / 2)[1];
  /* Solves cdf(x) = p by bisection on a bracket that grows until it holds the answer. */
  function invert(cdf, p, lo, hi) {
    while (cdf(hi) < p) hi *= 2;
    for (let i = 0; i < 200 && hi - lo > 1e-13 * Math.max(1, Math.abs(hi)); i++) { const m = (lo + hi) / 2; if (cdf(m) < p) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  const tInv = (p, df) => (p === 0.5 ? 0 : p < 0.5 ? -tInv(1 - p, df) : invert(t => tCdf(t, df), p, 0, 4));
  const chi2Inv = (p, df) => invert(x => chi2Cdf(x, df), p, 0, df + 4);

  const factorial = n => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
  function choose(n, k) {
    if (k < 0 || k > n) return 0;
    let c = 1;
    for (let i = 1; i <= Math.min(k, n - k); i++) c = c * (n - Math.min(k, n - k) + i) / i;
    return Math.round(c);
  }
  const permute = (n, k) => { let f = 1; for (let i = 0; i < k; i++) f *= n - i; return f; };
  function binomPmf(k, n, p) {
    if (k < 0 || k > n || k !== Math.floor(k)) return 0;
    if (p <= 0) return k === 0 ? 1 : 0;
    if (p >= 1) return k === n ? 1 : 0;
    return Math.exp(lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p));
  }
  const binomCdf = (k, n, p) => { let t = 0; for (let i = 0; i <= Math.min(Math.floor(k), n); i++) t += binomPmf(i, n, p); return Math.min(1, t); };
  const poissonPmf = (k, m) => (k < 0 || k !== Math.floor(k) ? 0 : m === 0 ? (k ? 0 : 1) : Math.exp(k * Math.log(m) - m - lnGamma(k + 1)));
  const poissonCdf = (k, m) => (k < 0 ? 0 : m === 0 ? 1 : gammaPQ(Math.floor(k) + 1, m)[1]);

  const mean = list => sum(list) / list.length;
  /* Standard deviation with divisor n - 1, or n when `whole` is true. */
  const deviation = (list, whole) => { const m = mean(list); return Math.sqrt(sum(list.map(v => (v - m) * (v - m))) / (list.length - (whole ? 0 : 1))); };
  /* Quartiles are the medians of the lower and upper halves; an odd middle value belongs to neither half. */
  function fiveNumber(list) {
    const v = list.slice().sort((a, b) => a - b);
    const mid = part => (part.length % 2 ? part[(part.length - 1) / 2] : (part[part.length / 2 - 1] + part[part.length / 2]) / 2);
    const half = Math.floor(v.length / 2);
    return { min: v[0], q1: mid(v.slice(0, half)), median: mid(v), q3: mid(v.slice(v.length - half)), max: v[v.length - 1] };
  }
  function correlation(xs, ys) {
    const [mx, my] = [mean(xs), mean(ys)];
    let a = 0;
    let b = 0;
    let c = 0;
    xs.forEach((x, i) => { a += (x - mx) * (ys[i] - my); b += (x - mx) * (x - mx); c += (ys[i] - my) * (ys[i] - my); });
    return b > 0 && c > 0 ? a / Math.sqrt(b * c) : 0;
  }
  function leastSquares(xs, ys) {
    const [mx, my] = [mean(xs), mean(ys)];
    const sxx = sum(xs.map(x => (x - mx) * (x - mx)));
    const slope = sxx > 0 ? sum(xs.map((x, i) => (x - mx) * (ys[i] - my))) / sxx : 0;
    const intercept = my - slope * mx;
    return { slope, intercept, mx, my, sse: squaredError(xs, ys, slope, intercept) };
  }
  const squaredError = (xs, ys, m, b) => sum(xs.map((x, i) => (ys[i] - m * x - b) * (ys[i] - m * x - b)));
  /* The same people twice: the t statistic of the differences b - a. */
  function pairedT(a, b) {
    const gaps = a.map((v, i) => b[i] - v);
    const df = gaps.length - 1;
    const difference = mean(gaps);
    const error = deviation(gaps) / Math.sqrt(gaps.length);
    const t = difference / error;
    return { difference, error, df, t, p: 2 * tCdf(-Math.abs(t), df) };
  }
  /* Two groups, equal spread assumed: the pooled t statistic for the difference b - a. */
  function pooledT(a, b) {
    const [na, nb] = [a.length, b.length];
    const df = na + nb - 2;
    const va = deviation(a) ** 2;
    const vb = deviation(b) ** 2;
    const pooled = Math.sqrt(((na - 1) * va + (nb - 1) * vb) / df);
    const error = pooled * Math.sqrt(1 / na + 1 / nb);
    const difference = mean(b) - mean(a);
    const t = difference / error;
    return { difference, error, df, t, p: 2 * tCdf(-Math.abs(t), df) };
  }

  const PM = {
    rng, lnGamma, gammaPQ, betaInc, normPdf, normCdf, normInv, tPdf, tCdf, tInv, chi2Pdf, chi2Cdf, chi2Tail, chi2Inv,
    factorial, choose, permute, binomPmf, binomCdf, poissonPmf, poissonCdf, mean, deviation, fiveNumber, correlation, leastSquares, squaredError, pooledT
  };
  root.ProbabilityMath = PM;

  const W = root.MathWidgets;
  if (!W) return;

  /* ---------- Shared parts ---------- */
  const PAD = 14;
  const show = (v, digits) => root.MathFig.format(v, digits);
  const percent = (v, digits = 0) => `${show(100 * v, digits)}%`;
  /* At most `digits` decimals, without trailing zeros. */
  const trim = (v, digits = 4) => String(Number(v.toFixed(digits))).replace('-', '−');
  /* For a p value or a tail: never prints a bare zero. */
  const small = v => (v < 0.001 ? '< 0.001' : v > 0.9995 ? '> 0.999' : v.toFixed(3));
  const ramp = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const val = (v, s) => (typeof v === 'function' ? v(s) : v);
  const seedParam = { default: 1, min: 1, max: 99999, step: 1, discrete: true, label: 'Sample number' };
  const newSample = (extra, label = 'New sample') => ({ type: 'button', id: 'sample', label, set: s => Object.assign({ seed: s.seed + 1 }, val(extra, s)), animate: null });

  /* Keeps the last few results of a pure function of numbers and strings. */
  function remember(fn, size = 12) {
    const store = new Map();
    return (...args) => {
      const key = args.join('|');
      if (store.has(key)) return store.get(key);
      const out = fn(...args);
      store.set(key, out);
      if (store.size > size) store.delete(store.keys().next().value);
      return out;
    };
  }

  /* Registers a widget drawn on a page whose world unit is one pixel, so panels can be laid out freely.
     `height(w)` is the page height for a figure w pixels wide. build receives (fig, page). */
  function sheet(height, def) {
    const tall = w => (typeof height === 'function' ? height(w) : height);
    const build = def.build;
    W.register(Object.assign({ equal: true, pad: PAD, minHeight: 180, maxHeight: 680, view: w => ({ x: [0, w - 2 * PAD], y: [0, tall(w)] }) }, def, {
      build(fig) {
        build(fig, {
          get w() { return fig.width - 2 * PAD; }, get h() { return tall(fig.width); }, get narrow() { return fig.width < 480; }
        });
      }
    }));
  }

  function steps(lo, hi, count, whole) {
    const step = Math.max(whole ? 1 : 0, root.MathFig.niceStep((hi - lo) / Math.max(1, count)));
    const digits = Math.max(0, Math.min(6, -Math.floor(Math.log10(step) + 1e-9)));
    const out = [];
    for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + 1e-9 * step; i++) out.push([i * step, show(i * step, digits)]);
    return out;
  }

  /* A plot inside a page. box(page, state) gives [left, right, bottom, top] in page units; x and y are data ranges. */
  function plot(fig, page, spec) {
    const me = {
      box: s => spec.box(page, s),
      xr: s => val(spec.x, s), yr: s => val(spec.y, s),
      X(v, s) { const b = me.box(s); const r = me.xr(s); return b[0] + (v - r[0]) / (r[1] - r[0]) * (b[1] - b[0]); },
      Y(v, s) { const b = me.box(s); const r = me.yr(s); return b[2] + (v - r[0]) / (r[1] - r[0]) * (b[3] - b[2]); },
      x(q, s) { const b = me.box(s); const r = me.xr(s); return r[0] + (q - b[0]) / (b[1] - b[0]) * (r[1] - r[0]); },
      y(q, s) { const b = me.box(s); const r = me.yr(s); return r[0] + (q - b[2]) / (b[3] - b[2]) * (r[1] - r[0]); },
      p: (x, y) => s => [me.X(val(x, s), s), me.Y(val(y, s), s)],
      span: (d, s) => { const r = val(d, s) || me.xr(s); return [me.X(r[0], s), me.X(r[1], s)]; },
      curve: (f, o = {}) => fig.curve((q, s) => me.Y(f(me.x(q, s), s), s), Object.assign({}, o, { domain: s => me.span(o.domain, s) })),
      area: (f, g, d, o = {}) => fig.area((q, s) => me.Y(f(me.x(q, s), s), s), (q, s) => me.Y(typeof g === 'function' ? g(me.x(q, s), s) : g, s), s => me.span(d, s), o),
      /* Bars in data units: { x, y, w, base } */
      bars: (list, o = {}) => fig.bars(s => list(s).map(d => Object.assign({}, d, {
        x: me.X(d.x, s), y: me.Y(d.y, s), base: me.Y(d.base || 0, s), width: me.X(d.x + d.w / 2, s) - me.X(d.x - d.w / 2, s)
      })), o),
      xAxis(o = {}) {
        return fig.custom(ctx => {
          const s = ctx.state;
          const [l, r, b] = me.box(s);
          const list = (val(o.ticks, s) || steps(...me.xr(s), (r - l) / (o.gap || 52), o.whole)).map(t => [ctx.px([me.X(t[0], s), b]), t[1]]);
          return axisNodes(ctx, ctx.px([l, b]), ctx.px([r, b]), list, false, o);
        }, { layer: 'grid', show: o.show });
      },
      yAxis(o = {}) {
        return fig.custom(ctx => {
          const s = ctx.state;
          const [l, r, b, t] = me.box(s);
          const list = (val(o.ticks, s) || steps(...me.yr(s), (t - b) / (o.gap || 40), o.whole)).map(q => [ctx.px([l, me.Y(q[0], s)]), q[1]]);
          const nodes = o.grid === false ? [] : [ctx.el('path', { d: list.map(q => `M${q[0][0]} ${q[0][1]}H${ctx.px([r, 0])[0]}`).join(''), stroke: 'grid', width: 1.25, opacity: 0.7 })];
          return nodes.concat(axisNodes(ctx, ctx.px([l, b]), ctx.px([l, t]), list, true, o));
        }, { layer: 'grid', show: o.show });
      }
    };
    return me;
  }
  function axisNodes(ctx, a, b, list, upright, o) {
    const nodes = [];
    if (!upright || o.line) nodes.push(ctx.el('path', { d: `M${a.join(' ')}L${b.join(' ')}`, stroke: 'muted', width: 1.75 }));
    if (!upright && o.marks !== false) nodes.push(ctx.el('path', { d: list.map(t => `M${t[0][0]} ${t[0][1] - 3.5}v7`).join(''), stroke: 'muted', width: 1.75 }));
    /* Numbers that would touch: keep every k-th. */
    const wide = Math.max(0, ...list.map(t => String(t[1]).length)) * 7.4 + 7;
    const gap = list.length > 1 ? Math.abs(list[1][0][0] - list[0][0][0]) : Infinity;
    const every = upright ? 1 : Math.max(1, Math.ceil(wide / gap));
    ctx.marks = [];
    list.forEach((t, i) => {
      if (i % every || t[1] === '') return;
      nodes.push(ctx.el('text', { class: 'mf-tick', x: t[0][0] - (upright ? o.away || 7 : 0), y: t[0][1] + (upright ? 4.5 : 18), 'text-anchor': upright ? 'end' : 'middle', text: t[1] }));
      ctx.marks.push([t[0][0] - (upright ? 14 : 0), t[0][1] + (upright ? 0 : 13)]);
    });
    return nodes;
  }
  /* Many equal dots as one path: a zero-length line with a round cap draws a disc. Fast enough for thousands. */
  const dotPath = points => points.map(p => `M${Math.round(p[0] * 10) / 10} ${Math.round(p[1] * 10) / 10}h0`).join('');
  /* Moves values apart until neighbors keep a distance, and stays close to where they were. Input runs from high to low. */
  function spread(values, gap, lo, hi) {
    const out = values.slice();
    for (let pass = 0; pass < 60; pass++) {
      for (let i = 1; i < out.length; i++) {
        const lack = gap - (out[i - 1] - out[i]);
        if (lack > 0) { out[i - 1] += lack / 2; out[i] -= lack / 2; }
      }
      out[0] = Math.min(out[0], hi);
      out[out.length - 1] = Math.max(out[out.length - 1], lo);
    }
    return out;
  }

  /* ---------- Answers for "Show me" ----------
     A solution starts from any state the learner has reached and returns a small patch. Where the answer depends on the
     sample or on another slider, it is worked out here with the same formulas the figure uses. */
  const tidy = (v, step) => Number((Math.round(v / step) * step).toFixed(6));
  const fits = (v, step, lo, hi) => Math.abs(v - tidy(v, step)) < 1e-6 && v > lo - 1e-9 && v < hi + 1e-9;
  const SOLVE = {
    treeHalf(s) {
      const pB = (0.5 - (1 - s.pA) * s.qB) / s.pA;
      return fits(pB, 0.05, 0, 1) ? { pB: tidy(pB, 0.05) } : { pB: 0.5, qB: 0.5 };
    },
    treeTwelve: s => (fits(0.12 / s.pA, 0.05, 0, 1) ? { pB: tidy(0.12 / s.pA, 0.05) } : { pA: 0.6, pB: 0.2 }),
    /* The base rate at which two of three positives are ill, or the highest one allowed. */
    commonEnough(s) { const odds = 2 * (1 - s.spec) / s.sens; return { base: clamp(tidy(odds / (1 + odds), 0.005), 0.005, 0.5) }; },
    boardMean: s => (fits(7 / s.p, 1, 4, 14) ? { rows: tidy(7 / s.p, 1) } : { rows: 14, p: 0.5 }),
    binomialMean: s => (fits(6 / s.n, 0.01, 0.02, 0.98) ? { p: tidy(6 / s.n, 0.01) } : { n: 10, p: 0.6 }),
    /* Grows a region from the most likely count, always toward the likelier side. */
    binomialRegion(s) {
      const pmf = k => (k < 0 || k > s.n ? -1 : binomPmf(k, s.n, s.p));
      let [lo, hi, held] = [s.mode, s.mode, pmf(s.mode)];
      while (held < 0.955 && hi - lo + 1 < s.n) { if (pmf(hi + 1) > pmf(lo - 1)) { hi += 1; held += pmf(hi); } else { lo -= 1; held += pmf(lo); } }
      return held >= 0.955 && hi - lo < s.n ? { lo, hi } : { n: 10, p: 0.5, lo: 2, hi: 8 };
    },
    /* The widest intervals. A sample with a stray study needs another sample size, and now and then the other kind of interval. */
    catchAll(s) {
      const wide = { level: 99, shown: STUDIES };
      for (const known of [s.known, !s.known]) for (const n of [s.n].concat(range(16).map(i => 64 - 4 * i))) {
        if (intervals(s.seed, n, 99, known).every(v => v.hit)) return Object.assign(wide, n === s.n ? {} : { n }, known === s.known ? {} : { known });
      }
      return wide;
    },
    power(s) {
      const effect = Math.max(s.effect, 0.4);
      return Object.assign({ cut: 1.65, n: Math.min(50, Math.ceil((2.6 / effect) ** 2)) }, effect === s.effect ? {} : { effect });
    },
    throughCenter(s) { const b = s.my - s.m * s.mx; return b >= -30 && b <= 40 ? { mode: 'line', b } : { mode: 'line', m: 0, b: s.my }; },
    /* Turns the cloud upside down; a level cloud becomes a falling line. */
    downhill(s) {
      const [lo, hi] = [Math.min(...s.xs), Math.max(...s.xs)];
      return { mode: 'points', ys: s.bestSlope > 0.1 ? s.ys.map(y => tidy(7 - y, 0.1)) : s.xs.map(x => tidy(6 - 5 * (x - lo) / Math.max(1, hi - lo), 0.1)) };
    },
    /* One dot moves; the knob goes to that dot. */
    pullMean(s) {
      const moved = list => { const i = list.indexOf(Math.max(...list)); return { data: list.map((v, k) => (k === i ? 20 : v)), pick: i + 1 }; };
      const gap = q => mean(q.data) - fiveNumber(q.data).median;
      const own = moved(s.data);
      return gap(own) >= 1.1 ? own : moved([3, 4, 4, 5, 6, 7, 8, 9, 12]);
    },
    equalMean(s) {
      let best = null;
      s.data.forEach((old, i) => range(21).forEach(v => {
        const data = s.data.map((q, k) => (k === i ? v : q));
        if (Math.abs(mean(data) - fiveNumber(data).median) < 1e-9 && (!best || Math.abs(v - old) < best.move)) best = { move: Math.abs(v - old), patch: { data, pick: i + 1 } };
      }));
      return best ? best.patch : { data: [3, 4, 4, 5, 6, 7, 8, 9, 8], pick: 9 };
    },
    /* The smallest turn of the two divisions that pays 10 on average. */
    expectedTen(s) {
      for (const pay of [{}, { low: 0, mid: 5, top: 20 }]) {
        const q = Object.assign({}, s, pay);
        let best = null;
        for (let i = 1; i <= 18; i++) for (let j = i + 1; j <= 19; j++) {
          const [a, b] = [i / 20, j / 20];
          const turn = Math.abs(a - s.cut1) + Math.abs(b - s.split);
          if (Math.abs(a * q.low + (b - a) * q.mid + (1 - b) * q.top - 10) < 0.02 && (!best || turn < best.turn - 1e-9)) best = { turn, patch: Object.assign({ cut1: a, cut2: b }, pay) };
        }
        if (best) return best.patch;
      }
      return {};
    },
    /* A difference with p near 0.02. A noisy sample first needs more values or less spread. */
    groupsApart(s) {
      for (const change of [{}, { n: 20 }, { n: 20, sd: 6 }]) {
        const q = Object.assign({}, s, change);
        const r = twoGroups(q);
        const shift = tidy(tInv(0.99, r.df) * r.error - (r.difference - q.shift) + 0.24, 0.5);
        if (shift >= -16 && shift <= 20) return Object.assign({}, change, { shift });
      }
      return {};
    },
    moreData(s) {
      const change = { n: 40, sd: Math.min(s.sd, 8) };
      const q = Object.assign({}, s, change);
      return Object.assign(change, { shift: tidy(5 - (twoGroups(q).difference - q.shift), 0.5) });
    },
    /* The lightest load that gives p below 0.01 with this sample. */
    loadDie(s) {
      for (const rolls of [s.rolls, 300, 600]) for (let k = 1; k <= 20; k++) {
        const bias = tidy(0.02 * k, 0.02);
        if (fairness(dieRolls(s.seed, bias, rolls)) < 0.01) return rolls === s.rolls ? { bias } : { bias, rolls };
      }
      return { bias: 0.4, rolls: 600 };
    },
    subtleLoad: s => ({ bias: 0.1, rolls: range(16).map(i => 600 - 30 * i).find(rolls => fairness(dieRolls(s.seed, 0.1, rolls)) < 0.01) || 600 }),
    /* A width whose neighbors show two peaks as well, as near to 1.2 as possible. */
    twoPeaks(s) {
      const list = heap('humps', s.seed);
      const two = (width, offset) => peaks(binned(list, width, offset).counts) === 2;
      const widths = range(18).map(i => tidy(0.5 + 0.1 * i, 0.1)).sort((a, b) => Math.abs(a - 1.2) - Math.abs(b - 1.2));
      for (const calm of [true, false]) for (const offset of [s.offset, 0, 0.25, 0.5, 0.75]) {
        const width = widths.find(w => two(w, offset) && (!calm || (two(w - 0.1, offset) && two(w + 0.1, offset))));
        if (width) return Object.assign({ data: 'humps', width }, offset === s.offset ? {} : { offset });
      }
      return { data: 'humps', width: 1.2, offset: 0 };
    },
    /* This goal is about the sample, so the answer is the next sample that clearly misses. */
    missedSample(s) {
      for (let i = 0; i < 5000; i++) {
        const seed = (s.seed - 1 + i) % 99999 + 1;
        const r = oneInterval(Object.assign({}, s, { seed }));
        if (Math.abs(r.truth - r.center) > 1.08 * r.half) return { seed, reveal: true };
      }
      return {};
    },
    /* A difference outside the interval of the pairs and inside the interval of the groups. */
    pairsOnly(s) {
      for (const change of [{}, { between: 12 }, { between: 16 }]) {
        const q = Object.assign({}, s, change);
        const r = subjects(q);
        if (r.groupHalf < 1.4 * r.pairHalf) continue;
        const d = Math.min((r.pairHalf + r.groupHalf) / 2, 1.6 * r.pairHalf);
        const effect = [1, -1].map(sign => tidy(sign * d - (r.difference - q.effect), 0.5)).find(v => Math.abs(v) <= 12);
        if (effect !== undefined) return Object.assign({}, change, { effect });
      }
      return {};
    }
  };

  /* ---------- Tree of chances ---------- */
  function flow(s, page) {
    const { w, h, narrow } = page;
    const [G, g] = [30, 16];
    const U = h - 12 - G - 2 * g;
    /* On a phone the last column leaves room for the longest path label. */
    const last = Math.min(0.66 * w, w - 105);
    const x = narrow ? [2, 0.575 * last, last] : [2, 0.33 * w, 0.62 * w];
    const root0 = [(h - U) / 2, (h + U) / 2];
    const stack = (top, parts) => { let y = top; return parts.map(([size, gap]) => { const hi = y; y -= size * U; const out = [y, hi]; y -= gap; return out; }); };
    const one = stack((h + U + G) / 2, [[s.pA, G], [1 - s.pA, 0]]);
    const share = [s.pA * s.pB, s.pA * (1 - s.pB), (1 - s.pA) * s.qB, (1 - s.pA) * (1 - s.qB)];
    const apart = stack(h - 6, [[share[0], g], [share[1], G], [share[2], g], [share[3], 0]]);
    const joined = stack((h + U + G + g) / 2, [[share[0], 0], [share[2], G + g], [share[1], 0], [share[3], 0]]);
    const pair = [joined[0], joined[2], joined[1], joined[3]];
    const t = s.gather;
    const leaves = apart.map((leaf, i) => leaf.map((v, k) => lerp(v, pair[i][k], t)));
    return { U, x, bar: narrow ? 11 : 13, root: root0, one, leaves, share };
  }
  const middle = band => (band[0] + band[1]) / 2;
  const notOf = name => `${name}^c`;

  sheet(w => (w < 480 ? 320 : 350), {
    id: 'prob.tree',
    title: 'A tree of chances',
    tags: ['probability', 'conditional', 'tree'],
    params: {
      pA: { default: 0.6, min: 0.1, max: 0.9, step: 0.05, label: 'Chance of the first event' },
      pB: { default: 0.5, min: 0, max: 1, step: 0.05, label: 'Chance of the second event after the first' },
      qB: { default: 0.2, min: 0, max: 1, step: 0.05, label: 'Chance of the second event otherwise' },
      gather: { default: 0, min: 0, max: 1, label: 'Paths gathered by the second event' },
      first: { default: 'A', label: 'TeX name of the first event' },
      second: { default: 'B', label: 'TeX name of the second event' }
    },
    derive(s) {
      const both = s.pA * s.pB;
      const total = both + (1 - s.pA) * s.qB;
      return { both, other: (1 - s.pA) * s.qB, total, back: total > 0 ? both / total : 0, gap: s.pB - s.qB };
    },
    controls: [
      { type: 'segmented', key: 'gather', label: 'Sort the paths', hideLabel: true, options: [{ value: 0, label: 'Path by path' }, { value: 1, label: 'Gather the second event' }], animate: { stiffness: 60, damping: 15.5 } }
    ],
    readout: [
      { label: 'Path product', value: s => `$${trim(s.pA)} \\times ${trim(s.pB)} = ${trim(s.both)}$`, show: s => s.gather < 0.5 },
      { label: 'Total', value: s => `$P(${s.second}) = ${trim(s.both)} + ${trim(s.other)} = ${trim(s.total)}$`, hue: 'persimmon', show: s => s.gather >= 0.5 },
      { label: 'Via the first branch', value: s => (s.total > 0 ? `$P(${s.first} \\mid ${s.second}) = ${trim(s.back, 3)}$` : 'none'), show: s => s.gather >= 0.5 }
    ],
    describe: s => `A stream of total width 1 splits twice. A share of ${trim(s.pA)} takes branch ${s.first}. Of that branch ${trim(s.pB)} continues to ${s.second}, and of the other branch ${trim(s.qB)} does. The two paths to ${s.second} have widths ${trim(s.both)} and ${trim(s.other)}, with total ${trim(s.total)}.`,
    goals: {
      gathered: { prompt: 'Gather the paths that lead to the second event.', goal: { state: 'gather', between: [0.98, 1] }, solution: { gather: 1 } },
      'half-total': { prompt: 'Make the total probability of the second event 0.5.', goal: { state: 'total', near: 0.5, tolerance: 0.0051 }, solution: SOLVE.treeHalf },
      independent: { prompt: 'Make the second event equally likely on both branches.', goal: { state: 'gap', near: 0, tolerance: 0.001 }, solution: s => ({ qB: s.pB }) },
      'path-twelve': { prompt: 'Make the top path have probability 0.12.', goal: { state: 'both', near: 0.12, tolerance: 0.0001 }, solution: SOLVE.treeTwelve }
    },
    build(fig, page) {
      const at = s => flow(s, page);
      const ribbon = (ctx, xa, a, xb, b, look) => {
        const [p, q, r, t] = [[xa, a[1]], [xb, b[1]], [xb, b[0]], [xa, a[0]]].map(ctx.px);
        const m = (p[0] + q[0]) / 2;
        return ctx.el('path', Object.assign({ d: `M${p.join(' ')}C${m} ${p[1]} ${m} ${q[1]} ${q.join(' ')}L${r.join(' ')}C${m} ${r[1]} ${m} ${t[1]} ${t.join(' ')}Z`, stroke: 'none' }, look));
      };
      fig.custom(ctx => {
        const s = ctx.state;
        const f = at(s);
        const [x0, x1, x2] = f.x;
        const cut = f.root[1] - s.pA * f.U;
        const cutA = f.one[0][1] - s.pB * s.pA * f.U;
        const cutC = f.one[1][1] - s.qB * (1 - s.pA) * f.U;
        const B = { hue: 'persimmon', fill: 0.34 };
        const rest = { hue: 'muted', fill: 0.16 };
        const e = f.bar;
        return [
          ribbon(ctx, x0 + e, [cut, f.root[1]], x1, f.one[0], { hue: 'cobalt', fill: 0.3 }),
          ribbon(ctx, x0 + e, [f.root[0], cut], x1, f.one[1], { hue: 'cobalt', fill: 0.13 }),
          ribbon(ctx, x1 + e, [f.one[0][0], cutA], x2, f.leaves[1], rest),
          ribbon(ctx, x1 + e, [f.one[1][0], cutC], x2, f.leaves[3], rest),
          ribbon(ctx, x1 + e, [cutA, f.one[0][1]], x2, f.leaves[0], B),
          ribbon(ctx, x1 + e, [cutC, f.one[1][1]], x2, f.leaves[2], B)
        ];
      }, { layer: 'fill', key: true });
      const bar = (x, band, o) => fig.rect(s => [x(at(s)), band(at(s))[0]], s => at(s).bar, s => band(at(s))[1] - band(at(s))[0], Object.assign({ fill: 'solid', stroke: false, round: 3 }, o));
      bar(f => f.x[0], f => f.root, { hue: 'cobalt' });
      [0, 1].forEach(i => bar(f => f.x[1], f => f.one[i], { hue: 'cobalt' }));
      [0, 1, 2, 3].forEach(i => bar(f => f.x[2], f => f.leaves[i], { hue: i % 2 ? 'muted' : 'persimmon' }));

      /* Branch labels sit on their ribbons, in ink: a hue on its own tint falls below 4.5:1. */
      const between = (i, j) => s => { const f = at(s); return (f.x[i] + f.bar + f.x[j]) / 2; };
      const stamp = (x, y, text, o) => fig.label(s => [x(s), y(s)], text, Object.assign({ prefer: 'c', pin: true, halo: true, size: page.narrow ? 'sm' : undefined }, o));
      const stem = (name, p) => (page.narrow ? `${name}\\;\\; ${trim(p)}` : `P(${name}) = ${trim(p)}`);
      stamp(between(0, 1), s => { const f = at(s); return (f.root[1] - s.pA * f.U / 2 + middle(f.one[0])) / 2; }, s => stem(s.first, s.pA));
      stamp(between(0, 1), s => { const f = at(s); return (f.root[0] + (1 - s.pA) * f.U / 2 + middle(f.one[1])) / 2; }, s => stem(notOf(s.first), 1 - s.pA));
      const sorted = s => s.gather < 0.02;
      const twig = (branch, isB) => {
        const given = s => (branch ? notOf(s.first) : s.first);
        const chance = s => { const p = branch ? s.qB : s.pB; return isB ? p : 1 - p; };
        const y = s => {
          const f = at(s);
          const size = (branch ? 1 - s.pA : s.pA) * f.U * chance(s);
          const from = isB ? f.one[branch][1] - size / 2 : f.one[branch][0] + size / 2;
          return (from + middle(f.leaves[2 * branch + (isB ? 0 : 1)])) / 2;
        };
        stamp(between(1, 2), y, s => (page.w < 500 ? trim(chance(s)) : `P(${isB ? s.second : notOf(s.second)} \\mid ${given(s)}) = ${trim(chance(s))}`),
          { show: s => sorted(s) && chance(s) > 0.001, size: 'sm' });
      };
      [0, 1].forEach(branch => { twig(branch, true); twig(branch, false); });

      /* Path products at the right end, kept apart when a path is thin. All four drop the factors when the longest would reach the bars. */
      const factors = s => [[s.pA, s.pB], [s.pA, 1 - s.pB], [1 - s.pA, s.qB], [1 - s.pA, 1 - s.qB]].map(pair => pair.map(p => trim(p)));
      const roomy = s => Math.max(...factors(s).map((pair, i) => (pair.join('') + trim(at(s).share[i])).length)) * 8.4 + 112 < page.w * 0.38 - 13 + PAD;
      const spots = s => { const f = at(s); return spread(f.leaves.map(middle), 26, 16, page.h - 16); };
      const names = s => [[s.first, s.second], [s.first, notOf(s.second)], [notOf(s.first), s.second], [notOf(s.first), notOf(s.second)]];
      [0, 1, 2, 3].forEach(i => fig.label(s => { const f = at(s); return [f.x[2] + f.bar, spots(s)[i]]; }, s => {
        const [a, b] = names(s)[i];
        if (page.narrow) return `${a} \\cap ${b}\\; ${trim(at(s).share[i], 3)}`;
        return `${a} \\cap ${b}\\!:\\; ${roomy(s) ? `${factors(s)[i].join(' \\times ')} = ` : ''}${trim(at(s).share[i])}`;
      }, { prefer: 'e', pin: true, r: 7, size: 'sm', hue: i % 2 ? undefined : 'persimmon', show: sorted }));

      const end = (s, i, k) => { const f = at(s); return [f.x[2] + f.bar, f.leaves[i][k]]; };
      const merged = s => s.gather > 0.97 && s.total > 0.001;
      fig.brace(s => end(s, 2, 0), s => end(s, 0, 1), s => (page.narrow ? trim(s.total) : `P(${s.second}) = ${trim(s.total)}`),
        { hue: 'persimmon', offset: -5, show: merged });

      /* Knobs at the three forks. `to` works on heights, so the up arrow always moves a knob up. */
      const fork = (key, x, top, size, name) => fig.handle({
        at: s => { const f = at(s); return [x(f) + f.bar / 2, top(f) - s[key] * size(f, s)]; },
        to: (p, s) => { const f = at(s); return { [key]: clamp(Math.round((top(f) - p[1]) / size(f, s) * 20) / 20, 0, 1) }; },
        axis: 'y', snap: q => q, step: 14, name, valueText: s => trim(s[key]), hue: key === 'pA' ? 'cobalt' : 'persimmon'
      });
      fork('pA', f => f.x[0], f => f.root[1], f => f.U, 'Split of the first stage');
      fork('pB', f => f.x[1], f => f.one[0][1], (f, s) => f.U * s.pA, 'Split of the upper branch');
      fork('qB', f => f.x[1], f => f.one[1][1], (f, s) => f.U * (1 - s.pA), 'Split of the lower branch');
    }
  });

  /* ---------- A thousand people take a test ---------- */
  const PEOPLE = 1000;
  const shuffled = remember(seed => {
    const next = rng(seed, 3);
    const order = range(PEOPLE);
    for (let i = PEOPLE - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    return order;
  });
  function testCounts(s) {
    const ill = Math.round(PEOPLE * s.base);
    const hit = Math.round(ill * s.sens);
    const alarm = Math.round((PEOPLE - ill) * (1 - s.spec));
    return { ill, hit, missed: ill - hit, alarm, clear: PEOPLE - ill - alarm, positives: hit + alarm };
  }
  /* The crowd fills the width, so the page grows with it and keeps room for the legend below. */
  const crowdTall = w => (w - 2 * PAD) * (w < 480 ? 25 / 40 : 20 / 50);
  sheet(w => Math.max(w < 480 ? 272 : 340, Math.ceil(crowdTall(w)) + 76), {
    id: 'prob.bayes-grid',
    title: 'What a positive test means',
    tags: ['probability', 'bayes', 'conditional'],
    params: {
      base: { default: 0.01, min: 0.005, max: 0.5, step: 0.005, label: 'Share who have the condition' },
      sens: { default: 0.9, min: 0.5, max: 1, step: 0.01, label: 'Sensitivity' },
      spec: { default: 0.95, min: 0.5, max: 0.995, step: 0.005, label: 'Specificity' },
      stage: { default: 0, min: 0, max: 2, label: 'Crowd, sorted, or positives only' },
      seed: seedParam
    },
    derive(s) {
      const c = testCounts(s);
      return Object.assign(c, { posterior: s.base * s.sens / (s.base * s.sens + (1 - s.base) * (1 - s.spec)), share: c.positives ? c.hit / c.positives : 0 });
    },
    controls: [
      { type: 'segmented', key: 'stage', label: 'Arrange', hideLabel: true, options: [{ value: 0, label: 'Crowd' }, { value: 1, label: 'Sorted' }, { value: 2, label: 'Positives only' }], animate: { stiffness: 50, damping: 14 } },
      { type: 'slider', key: 'base', label: 'Have the condition', format: v => percent(v, 1), hue: 'persimmon' },
      { type: 'slider', key: 'sens', label: 'Test finds them', format: v => percent(v) },
      { type: 'slider', key: 'spec', label: 'Healthy people cleared', format: v => percent(v, 1) }
    ],
    readout: [
      { label: 'Ill among positives', value: s => `${s.hit} of ${s.positives} = ${percent(s.share)}`, hue: 'persimmon' },
      { label: 'Ill but missed', value: s => `${s.missed} of ${s.ill}`, show: s => s.stage < 1.5 }
    ],
    describe: s => `One thousand people as dots. ${s.ill} have the condition: ${s.hit} test positive and ${s.missed} are missed. Of the ${PEOPLE - s.ill} healthy people, ${s.alarm} also test positive. So ${s.hit} of ${s.positives} positive tests, about ${percent(s.share)}, belong to people who have the condition.`,
    goals: {
      positives: { prompt: 'Keep only the people who tested positive.', goal: { state: 'stage', between: [1.98, 2] }, solution: { stage: 2 } },
      'even-chance': { prompt: 'Make a positive test mean at least a 50% chance of the condition.', goal: { state: 'posterior', between: [0.5, 1] }, solution: SOLVE.commonEnough },
      'better-test': { prompt: 'Keep the condition at 1% and improve the test until half of the positives are ill.', check: s => s.base < 0.0101 && s.posterior >= 0.5, solution: { base: 0.01, spec: 0.995 } }
    },
    build(fig, page) {
      const cols = () => (page.narrow ? 40 : 50);
      const cell = () => page.w / cols();
      const spot = (i, columnFirst) => {
        const c = cols();
        const rows = PEOPLE / c;
        const [x, y] = columnFirst ? [Math.floor(i / rows), i % rows] : [i % c, Math.floor(i / c)];
        return [(x + 0.5) * cell(), page.h - (y + 0.5) * cell()];
      };
      /* Class of each person in sorted order: ill found, ill missed, healthy alarmed, healthy cleared. */
      const LOOK = [['persimmon', 0.42, 1], ['persimmon', 0.27, 0.6], ['cobalt', 0.42, 1], ['muted', 0.2, 0.55]];
      fig.custom(ctx => {
        const s = ctx.state;
        const c = testCounts(s);
        const order = shuffled(s.seed);
        const tall = 1000 / cols() * cell();
        const sort = ramp(s.stage, 0, 1);
        const keep = ramp(s.stage, 1, 2);
        /* The positives refill the frame with the largest square cells that fit. */
        const N = Math.max(1, c.positives);
        let big = 4;
        while (Math.floor(page.w / (big + 0.5)) * Math.floor(tall / (big + 0.5)) >= N && big < 34) big += 0.5;
        const wide = Math.min(Math.floor(page.w / big), Math.max(1, Math.ceil(Math.sqrt(N * page.w / tall))));
        const across = Math.max(wide, Math.ceil(N / Math.floor(tall / big)));
        const block = i => [page.w / 2 + (i % across - (Math.min(across, N) - 1) / 2) * big, page.h - tall / 2 + ((Math.ceil(N / across) - 1) / 2 - Math.floor(i / across)) * big];
        const ends = [c.hit, c.ill, c.ill + c.alarm, PEOPLE];
        return LOOK.map(([hue, size, alpha], k) => {
          const from = k ? ends[k - 1] : 0;
          const positive = k % 2 === 0;
          const points = [];
          for (let i = from; i < ends[k]; i++) {
            const a = spot(order[i], false);
            const b = spot(i, true);
            let p = [lerp(a[0], b[0], sort), lerp(a[1], b[1], sort)];
            if (positive && keep > 0) { const q = block(k ? c.hit + i - from : i); p = [lerp(p[0], q[0], keep), lerp(p[1], q[1], keep)]; }
            points.push(ctx.px(p));
          }
          const radius = positive ? lerp(cell() * size, big * 0.4, keep) : cell() * size;
          return ctx.el('path', { d: dotPath(points), hue, stroke: 'hue', width: Math.max(1.5, 2 * radius), 'stroke-linecap': 'round', opacity: positive ? alpha : alpha * (1 - keep) });
        }).reverse();
      }, { key: true });

      /* The legend names the four kinds. Their counts are readouts, so a card can ask for them. */
      const entries = ['ill, positive', 'ill, missed', 'healthy, positive', 'healthy, cleared'];
      const place = i => (page.w < 580 ? [(i > 1 ? 0.47 : 0.02) * page.w + 6, i % 2 ? 12 : 38] : [(page.w / 4) * i + 10 + (i > 1 ? 10 : 0), 18]);
      fig.custom(ctx => entries.map((_, i) => {
        const q = ctx.px(place(i));
        const [hue, size, alpha] = LOOK[i];
        return ctx.el('circle', { cx: q[0], cy: q[1], r: size * 14, hue, fill: 'solid', stroke: 'none', opacity: i % 2 ? alpha * (1 - ramp(ctx.state.stage, 1, 2)) : 1 });
      }));
      entries.forEach((text, i) => fig.label(() => place(i), text,
        { text: true, prefer: 'e', pin: true, r: 9, size: 'sm', hue: i === 0 ? 'persimmon' : i === 2 ? 'cobalt' : undefined, show: s => i % 2 === 0 || s.stage < 1.5 }));
    }
  });

  /* ---------- Balls through pegs ---------- */
  const BALLS = 400;
  const FLIGHT = 24;
  /* For each ball: bit k is set when it bounces right at peg row k. */
  const bounces = remember((seed, rows, p) => {
    const next = rng(seed, 5);
    return range(BALLS).map(() => { let bits = 0; for (let k = 0; k < 14; k++) if (next() < p && k < rows) bits |= 1 << k; return bits; });
  });
  const ones = bits => { let n = 0; for (let b = bits; b; b &= b - 1) n++; return n; };
  sheet(w => (w < 480 ? 372 : 420), {
    id: 'prob.galton',
    title: 'Balls through pegs',
    tags: ['probability', 'binomial', 'normal', 'simulation'],
    params: {
      rows: { default: 10, min: 4, max: 14, step: 1, discrete: true, label: 'Rows of pegs' },
      p: { default: 0.5, min: 0.1, max: 0.9, step: 0.05, discrete: true, label: 'Chance of a bounce to the right' },
      drop: { default: 150, min: 0, max: BALLS + FLIGHT, label: 'Time, in balls released' },
      curve: { default: true, label: 'Show the normal curve' },
      seed: seedParam
    },
    derive(s) {
      const landed = clamp(Math.floor(s.drop - FLIGHT + 1e-9), 0, BALLS);
      const counts = new Array(s.rows + 1).fill(0);
      bounces(s.seed, s.rows, s.p).slice(0, landed).forEach(bits => { counts[ones(bits)] += 1; });
      const average = landed ? sum(counts.map((c, k) => c * k)) / landed : 0;
      return { landed, counts, average, expected: s.rows * s.p, top: counts.indexOf(Math.max(...counts)) };
    },
    controls: [
      { type: 'play', key: 'drop', label: 'Drop balls', duration: 17000 },
      newSample(),
      { type: 'stepper', key: 'rows', label: 'Rows' },
      { type: 'slider', key: 'p', label: 'Bounce right', format: v => percent(v) },
      { type: 'toggle', key: 'curve', label: 'Normal curve' }
    ],
    readout: [
      { label: 'Landed', value: s => String(s.landed) },
      { label: 'Average bin', value: s => (s.landed ? s.average.toFixed(2) : '–') },
      { label: '$np$', value: s => trim(s.expected, 2) }
    ],
    describe: s => `${s.landed} balls have fallen through ${s.rows} rows of pegs and bounced right with chance ${percent(s.p)} at each peg. ${s.landed ? `They lie in bins 0 to ${s.rows} with average ${s.average.toFixed(2)}; the expected bin is ${trim(s.expected, 2)}.` : 'The bins are empty.'}`,
    goals: {
      'all-down': { prompt: 'Let all 400 balls land.', goal: { state: 'landed', near: BALLS, tolerance: 0 }, solution: { drop: BALLS + FLIGHT } },
      'mean-seven': { prompt: 'Set the board so that the expected bin is 7.', goal: { state: 'expected', near: 7, tolerance: 0.001 }, solution: SOLVE.boardMean },
      lopsided: { prompt: 'Tilt the board until the pile leans hard to one side.', check: s => Math.abs(s.p - 0.5) >= 0.249 && s.landed >= 50, solution: s => ({ p: 0.8, drop: Math.max(s.drop, 150) }) }
    },
    build(fig, page) {
      const box = s => {
        const dx = Math.min(page.w / (s.rows + 1), 46);
        const pile = page.narrow ? 136 : 160;
        const floor = 26;
        const mouth = floor + pile + 8;
        const top = page.h - 22;
        return { dx, floor, pile, mouth, top, dy: (top - mouth) / s.rows, cx: page.w / 2 };
      };
      const spot = (s, k, right) => { const b = box(s); return [b.cx + (right - k / 2) * b.dx, b.top - k * b.dy]; };
      const peak = s => Math.max(...range(s.rows + 1).map(k => binomPmf(k, s.rows, s.p))) * 1.22;
      const ballSize = s => Math.min(box(s).dx * 0.2, 6.5);
      const height = (s, k) => box(s).pile * Math.min(1.06, s.counts[k] / Math.max(s.landed, 26) / peak(s));

      fig.dots(s => { const out = []; for (let k = 0; k < s.rows; k++) for (let j = 0; j <= k; j++) { const q = spot(s, k, j); out.push({ x: q[0], y: q[1] - ballSize(s) - 2.6 }); } return out; }, { r: 2.6, hue: 'muted', layer: 'main' });
      fig.custom(ctx => {
        const s = ctx.state;
        const b = box(s);
        const walls = range(s.rows + 2).map(k => { const [x, y] = ctx.px([b.cx + (k - (s.rows + 1) / 2) * b.dx, b.floor]); return `M${x} ${y}v-${b.pile * 0.16}`; }).join('');
        const [l, r] = [-1, 1].map(k => ctx.px([b.cx + k * (s.rows + 1) / 2 * b.dx, b.floor]));
        const every = b.dx < 19 ? 2 : 1;
        return [
          ctx.el('path', { d: `${walls}M${l.join(' ')}L${r.join(' ')}`, stroke: 'muted', width: 1.75 }),
          ...range(s.rows + 1).filter(k => k % every === 0).map(k => { const q = ctx.px([b.cx + (k - s.rows / 2) * b.dx, b.floor]); return ctx.el('text', { class: 'mf-tick', x: q[0], y: q[1] + 18, 'text-anchor': 'middle', text: k }); })
        ];
      }, { layer: 'grid' });
      const heights = fig.follow(s => range(15).map(k => (k <= s.rows ? height(s, k) : 0)), 'snap');
      fig.bars(s => { const b = box(s); return range(s.rows + 1).map(k => ({ x: b.cx + (k - s.rows / 2) * b.dx, y: b.floor + heights()[k], base: b.floor, width: b.dx })); }, { hue: 'cobalt', key: true, round: 3 });
      fig.curve((x, s) => {
        const b = box(s);
        const sd = Math.sqrt(s.rows * s.p * (1 - s.p));
        return b.floor + b.pile * normPdf(((x - b.cx) / b.dx + s.rows / 2 - s.expected) / sd) / sd / peak(s);
      }, { domain: s => { const b = box(s); return [b.cx - (s.rows + 1) / 2 * b.dx, b.cx + (s.rows + 1) / 2 * b.dx]; }, stroke: 'ink', width: 2.5, show: s => s.curve });

      /* Balls in the air. A ball takes FLIGHT ticks: in from the top, one hop per row, then down onto the pile. */
      fig.dots(s => {
        const b = box(s);
        const list = bounces(s.seed, s.rows, s.p);
        const out = [];
        for (let i = Math.max(0, Math.floor(s.drop - FLIGHT)); i < Math.min(BALLS, Math.ceil(s.drop)); i++) {
          const u = (s.drop - i) / FLIGHT;
          if (u <= 0 || u >= 1) continue;
          const t = u * (s.rows + 2.2) - 0.8;
          const k = Math.floor(t);
          const f = t - k;
          const right = ones(list[i] & ((1 << Math.max(0, k)) - 1));
          const hop = 1.5 * f * f - 0.5 * f;
          let q;
          if (k < 0) q = [b.cx, b.top + 18 * (1 - (f - 0.2) / 0.8)];
          else if (k < s.rows) { const a = spot(s, k, right); const c = spot(s, k + 1, right + ((list[i] >> k) & 1)); q = [lerp(a[0], c[0], f), a[1] - (a[1] - c[1]) * hop]; } else {
            const a = spot(s, s.rows, ones(list[i]));
            q = [a[0], lerp(a[1], b.floor + heights()[ones(list[i])], Math.min(1, (t - s.rows) / 1.4))];
          }
          out.push({ x: q[0], y: q[1], r: ballSize(s) });
        }
        return out;
      }, { hue: 'persimmon', layer: 'front' });
    }
  });

  /* ---------- Law of large numbers ---------- */
  const TRIALS = 5000;
  const RUNS = 6;
  const tallies = remember((p, seed) => range(RUNS).map(r => {
    const next = rng(seed, 20 + r);
    const out = new Int32Array(TRIALS + 1);
    for (let i = 1; i <= TRIALS; i++) out[i] = out[i - 1] + (next() < p ? 1 : 0);
    return out;
  }), 6);
  const CHECKS = (() => { const out = []; for (let i = 0; i <= 260; i++) { const n = Math.round(Math.pow(TRIALS, i / 260)); if (n !== out[out.length - 1]) out.push(n); } return out; })();
  sheet(w => (w < 480 ? 280 : 330), {
    id: 'prob.large-numbers',
    title: 'Frequencies settle down',
    tags: ['probability', 'simulation', 'limits'],
    params: {
      p: { default: 0.5, min: 0.05, max: 0.95, label: 'Chance of success', discrete: true },
      n: { default: 60, min: 1, max: TRIALS, step: 1, label: 'Trials so far' },
      measure: { default: 0, min: 0, max: 1, label: 'Share of successes, or surplus over the expected count' },
      band: { default: true, label: 'Show the two-sigma band' },
      seed: seedParam
    },
    derive(s) {
      const n = Math.round(s.n);
      const list = tallies(s.p, s.seed).map(t => t[n]);
      const sigma = Math.sqrt(s.p * (1 - s.p));
      const shares = list.map(k => k / n);
      return { trials: n, hits: list[0], share: shares[0], typical: sigma / Math.sqrt(n), surplus: list[0] - n * s.p, typicalSurplus: sigma * Math.sqrt(n), widest: Math.max(...shares) - Math.min(...shares) };
    },
    controls: [
      { type: 'segmented', key: 'p', label: 'Event', hideLabel: true, options: [{ value: 0.5, label: 'Coin: heads' }, { value: 1 / 6, label: 'Die: six' }], animate: null },
      { type: 'segmented', key: 'measure', label: 'Measure', hideLabel: true, options: [{ value: 0, label: 'Share' }, { value: 1, label: 'Surplus count' }], animate: 'settle' },
      { type: 'button', id: 'more', label: 'Ten times more trials', set: s => ({ n: Math.min(TRIALS, Math.round(s.n) * 10) }), animate: { stiffness: 16, damping: 9 }, disabled: s => s.n >= TRIALS },
      newSample()
    ],
    readout: [
      { label: 'Trials', value: s => String(s.trials) },
      { label: 'Share in run 1', value: s => s.share.toFixed(3), hue: 'cobalt', show: s => s.measure < 0.5 },
      { label: 'Typical miss', value: s => `± ${s.typical.toFixed(3)}`, show: s => s.measure < 0.5 },
      { label: 'Surplus in run 1', value: s => show(s.surplus, Number.isInteger(s.trials * s.p) ? 0 : 1), hue: 'cobalt', show: s => s.measure >= 0.5 },
      { label: 'Typical surplus', value: s => `± ${s.typicalSurplus.toFixed(1)}`, show: s => s.measure >= 0.5 }
    ],
    describe: s => (s.measure < 0.5
      ? `Six runs of ${s.trials} trials with success chance ${trim(s.p, 3)}. The share of successes in run 1 is ${s.share.toFixed(3)}. The typical miss is ${s.typical.toFixed(3)} and shrinks like one over the square root of the number of trials.`
      : `Six runs of ${s.trials} trials. Run 1 has a surplus of ${s.surplus.toFixed(1)} successes over the expected count. The typical surplus is ${s.typicalSurplus.toFixed(1)} and grows like the square root of the number of trials.`),
    goals: {
      'two-thousand': { prompt: 'Run at least 2000 trials.', goal: { state: 'trials', between: [2000, TRIALS] }, solution: { n: 2500 } },
      'within-two-percent': { prompt: 'Run enough trials that the typical miss is at most 0.02.', goal: { state: 'typical', between: [0, 0.02] }, solution: { n: 1000 } },
      surplus: { prompt: 'Look at the surplus count instead of the share.', goal: { state: 'measure', between: [0.98, 1] }, solution: { measure: 1 } }
    },
    build(fig, page) {
      const limit = s => 3.4 * Math.sqrt(TRIALS * s.p * (1 - s.p));
      /* Height from -1 to 1. Share mode shows 0 to 1; surplus mode shows the count above or below np. */
      const level = (count, n, s) => lerp(2 * count / n - 1, (count - n * s.p) / limit(s), s.measure);
      const P = plot(fig, page, { box: ({ w, h }) => [38, w - 6, 26, h - 6], x: [0, Math.log10(TRIALS)], y: [-1, 1] });
      const shareTicks = [[-1, '0'], [-0.5, '0.25'], [0, '0.5'], [0.5, '0.75'], [1, '1']];
      P.yAxis({ ticks: s => (s.measure < 0.5 ? shareTicks : steps(-limit(s), limit(s), 6).map(t => [t[0] / limit(s), t[1]])) });
      P.xAxis({ ticks: [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [Math.log10(5000), page.narrow ? '' : '5000']] });
      const edge = side => (x, s) => { const n = Math.pow(10, x); return clamp(level(n * s.p + side * 2 * Math.sqrt(n * s.p * (1 - s.p)), n, s), -1, 1); };
      P.area(edge(1), edge(-1), null, { hue: 'marigold', fill: true, show: s => s.band });
      fig.segment(P.p(0, s => level(s.p, 1, s)), P.p(Math.log10(TRIALS), s => level(s.p, 1, s)), { stroke: 'ink', width: 1.75, dash: '6 6' });
      const path = r => s => {
        const t = tallies(s.p, s.seed)[r];
        const n = s.trials;
        const list = CHECKS.filter(c => c < n).concat([n]);
        return list.map(c => [P.X(Math.log10(c), s), P.Y(clamp(level(t[c], c, s), -1.04, 1.04), s)]);
      };
      for (let r = RUNS - 1; r > 0; r--) fig.polyline(s => (s.trials > 1 ? path(r)(s) : []), { hue: 'muted', width: 1.75, opacity: 0.75 });
      for (let r = RUNS - 1; r > 0; r--) fig.point(s => path(r)(s).pop(), { hue: 'muted', r: 3, stroke: false });
      fig.polyline(s => (s.trials > 1 ? path(0)(s) : []), { hue: 'cobalt', width: 3, key: true });
      fig.handle({
        at: s => path(0)(s).pop(),
        to: (p, s) => ({ n: Math.max(1, Math.round(Math.pow(10, P.x(p[0], s)))) }),
        axis: 'x', step: 10, name: 'Number of trials in run 1', valueText: s => `${s.trials} trials`
      });
      fig.label(s => [P.X(Math.log10(TRIALS), s), P.Y(level(s.p, 1, s), s)], s => (s.measure < 0.5 ? `p = ${s.p === 0.5 ? '0.5' : Math.abs(s.p - 1 / 6) < 1e-9 ? '1/6' : trim(s.p, 3)}` : 'np'), { prefer: 'nw', r: 5, size: 'sm', optional: true });
    }
  });

  /* ---------- Binomial bars ---------- */
  const NMAX = 40;
  sheet(w => (w < 480 ? 292 : 330), {
    id: 'prob.binomial',
    title: 'Counting successes',
    tags: ['probability', 'binomial', 'distribution'],
    params: {
      n: { default: 10, min: 1, max: NMAX, step: 1, discrete: true, label: 'Number of trials' },
      p: { default: 0.5, min: 0.02, max: 0.98, step: 0.01, label: 'Chance of success' },
      lo: { default: 4, min: 0, max: NMAX, step: 1, discrete: true, label: 'Smallest count in the region' },
      hi: { default: 6, min: 0, max: NMAX, step: 1, discrete: true, label: 'Largest count in the region' },
      curve: { default: false, label: 'Show the normal curve' }
    },
    derive(s) {
      const hi = Math.min(s.hi, s.n);
      const lo = Math.min(s.lo, hi);
      const probability = sum(range(hi - lo + 1).map(i => binomPmf(lo + i, s.n, s.p)));
      return { from: lo, to: hi, bars: hi - lo + 1, probability: Math.min(1, probability), mean: s.n * s.p, sd: Math.sqrt(s.n * s.p * (1 - s.p)), mode: Math.min(s.n, Math.floor((s.n + 1) * s.p + 1e-9)) };
    },
    controls: [
      { type: 'slider', key: 'n', label: 'Trials $n$' },
      { type: 'slider', key: 'p', label: 'Chance $p$', format: v => v.toFixed(2) },
      { type: 'toggle', key: 'curve', label: 'Normal curve' }
    ],
    readout: [
      { label: 'Selected', value: s => `$P(${s.from === s.to ? `X = ${s.from}` : `${s.from} \\le X \\le ${s.to}`}) = ${s.probability.toFixed(3)}$`, hue: 'persimmon' },
      { label: 'Mean', value: s => trim(s.mean, 2) },
      { label: 'Spread $\\sigma$', value: s => s.sd.toFixed(2) }
    ],
    describe: s => `Bars for the number of successes in ${s.n} trials with chance ${trim(s.p, 2)}. The mean is ${trim(s.mean, 2)} and the standard deviation is ${s.sd.toFixed(2)}. The counts from ${s.from} to ${s.to} have total probability ${s.probability.toFixed(3)}.`,
    goals: {
      'most-likely': { prompt: 'Select only the most likely count.', check: s => s.bars === 1 && s.from === s.mode, solution: s => ({ lo: s.mode, hi: s.mode }) },
      'ninety-five': { prompt: 'Select a region that holds at least 95% and leaves something out.', check: s => s.probability >= 0.95 && s.bars < s.n + 1, solution: SOLVE.binomialRegion },
      'mean-six': { prompt: 'Make the mean equal to 6.', goal: { state: 'mean', near: 6, tolerance: 0.05 }, solution: SOLVE.binomialMean },
      narrow: { prompt: 'With at least 20 trials, make the spread smaller than 1.5.', check: s => s.n >= 20 && s.sd < 1.5, solution: { n: 20, p: 0.1 } }
    },
    build(fig, page) {
      const size = fig.follow(s => s.n, 'glide');
      const pmf = fig.follow(s => range(NMAX + 1).map(k => binomPmf(k, s.n, s.p)), 'snap');
      const ceiling = fig.follow(s => Math.max(...range(s.n + 1).map(k => binomPmf(k, s.n, s.p))) * 1.04, 'glide');
      const P = plot(fig, page, { box: ({ w, h, narrow }) => [narrow ? 34 : 40, w, 24, h - 38], x: () => [-0.6, size() + 0.6], y: () => [0, Math.max(0.02, ceiling())] });
      P.yAxis({ gap: 42 });
      P.xAxis({ marks: false, ticks: s => range(s.n + 1).map(k => [k, String(k)]) });
      P.bars(s => range(s.n + 1).filter(k => k <= size() + 0.6).map(k => ({ x: k, y: pmf()[k], w: 1, hue: k >= s.from && k <= s.to ? 'persimmon' : 'cobalt', fill: k >= s.from && k <= s.to ? 'solid' : 0.42 })), { gap: 2, key: true, round: 4 });
      P.curve((x, s) => normPdf((x - s.mean) / s.sd) / s.sd, { stroke: 'ink', width: 2.5, show: s => s.curve });

      const left = fig.follow(s => s.from - 0.5, 'snap');
      const right = fig.follow(s => s.to + 0.5, 'snap');
      const top = () => page.h - 22;
      [left, right].forEach(side => fig.segment(s => [P.X(side(), s), P.Y(0, s)], s => [P.X(side(), s), top()], { hue: 'persimmon', width: 2, dash: '5 5' }));
      fig.handle({
        at: s => [P.X(left(), s), top()], to: (p, s) => ({ lo: clamp(Math.round(P.x(p[0], s) + 0.5), 0, s.to) }),
        key: 'lo', step: 1, snap: 1, axis: 'x', hue: 'persimmon', name: 'Smallest count selected', valueText: s => `from ${s.from}`
      });
      fig.handle({
        at: s => [P.X(right(), s), top()], to: (p, s) => ({ hi: clamp(Math.round(P.x(p[0], s) - 0.5), s.from, s.n) }),
        key: 'hi', step: 1, snap: 1, axis: 'x', hue: 'persimmon', name: 'Largest count selected', valueText: s => `to ${s.to}`
      });
      fig.on('change', s => { if (s.hi > s.n || s.lo > Math.min(s.hi, s.n)) fig.set({ hi: s.to, lo: s.from }, { source: 'learner' }); });
      fig.label(s => [clamp((P.X(left(), s) + P.X(right(), s)) / 2, 46, page.w - 30), top()], s => percent(s.probability, 1), { text: true, prefer: 'c', hue: 'persimmon', show: s => P.X(s.to + 0.5, s) - P.X(s.from - 0.5, s) > 92, pin: true, halo: true });
    }
  });

  /* ---------- Area under the normal curve ---------- */
  sheet(w => (w < 480 ? 262 : 322), {
    id: 'prob.normal',
    title: 'Area under the normal curve',
    tags: ['probability', 'normal', 'distribution', 'gre'],
    params: {
      a: { default: -1, min: -4, max: 4, step: 0.05, label: 'Left limit in standard units' },
      b: { default: 1, min: -4, max: 4, step: 0.05, label: 'Right limit in standard units' },
      side: { default: 'between', options: ['between', 'outside'], label: 'Shade between or outside the limits' },
      mu: { default: 0, label: 'Mean of the raw scale' },
      sigma: { default: 1, label: 'Standard deviation of the raw scale' },
      unit: { default: '', label: 'Unit of the raw scale' },
      dots: { default: false, label: 'Show 100 equal shares as dots' }
    },
    derive(s) {
      const [lo, hi] = [Math.min(s.a, s.b), Math.max(s.a, s.b)];
      /* A limit at the edge of the picture stands for no limit. */
      const inside = normCdf(hi >= 4 ? Infinity : hi) - normCdf(lo <= -4 ? -Infinity : lo);
      return { lo, hi, probability: s.side === 'outside' ? 1 - inside : inside, rawLo: s.mu + s.sigma * lo, rawHi: s.mu + s.sigma * hi };
    },
    controls: [
      { type: 'button', id: 'one', label: '±1σ', set: { a: -1, b: 1 } },
      { type: 'button', id: 'two', label: '±2σ', set: { a: -2, b: 2 } },
      { type: 'button', id: 'three', label: '±3σ', set: { a: -3, b: 3 } },
      { type: 'segmented', key: 'side', label: 'Shade', hideLabel: true, options: [{ value: 'between', label: 'Between' }, { value: 'outside', label: 'Outside' }] },
      { type: 'toggle', key: 'dots', label: '100 dots' }
    ],
    readout: [
      { label: 'Shaded area', value: s => s.probability.toFixed(4), hue: 'persimmon' },
      { label: 'Limits', value: s => `$${limitText(s)}$` },
      { label: 'Raw limits', value: s => `${trim(s.rawLo, 1)} to ${trim(s.rawHi, 1)}${s.unit ? ` ${s.unit}` : ''}`, show: s => s.mu !== 0 || s.sigma !== 1 }
    ],
    describe: s => `A normal curve with the region ${s.side} z = ${trim(s.lo, 2)} and z = ${trim(s.hi, 2)} shaded. The shaded area is ${s.probability.toFixed(4)}, so about ${percent(s.probability)} of values fall there.${s.mu !== 0 || s.sigma !== 1 ? ` On the raw scale the limits are ${trim(s.rawLo, 1)} and ${trim(s.rawHi, 1)}.` : ''}`,
    goals: {
      'two-sigma': { prompt: 'Shade everything within two standard deviations of the mean.', check: s => s.side === 'between' && Math.abs(s.lo + 2) < 0.026 && Math.abs(s.hi - 2) < 0.026, solution: { side: 'between', a: -2, b: 2 } },
      half: { prompt: 'Shade exactly half of the area, on one side of the mean.', check: s => Math.abs(s.probability - 0.5) < 0.002 && (Math.abs(s.lo) < 0.001 || Math.abs(s.hi) < 0.001), solution: { side: 'between', a: 0, b: 4 } },
      'top-tail': { prompt: 'Shade only the values more than two standard deviations above the mean.', check: s => s.side === 'between' && Math.abs(s.lo - 2) < 0.026 && s.hi >= 4, solution: { side: 'between', a: 2, b: 4 } },
      'five-percent-tails': { prompt: 'Shade two equal tails with total area 5%.', check: s => s.side === 'outside' && Math.abs(s.lo + s.hi) < 0.026 && Math.abs(s.probability - 0.05) < 0.003, solution: { side: 'outside', a: -1.95, b: 1.95 } }
    },
    build(fig, page) {
      const raw = s => s.mu !== 0 || s.sigma !== 1;
      const P = plot(fig, page, { box: ({ w, h }, s) => [raw(s) ? 12 : 2, w - (raw(s) ? 12 : 2), raw(s) ? 44 : 26, h - 30], x: [-4, 4], y: [0, 0.4] });
      const on = (z, s) => (z >= s.lo && z <= s.hi) === (s.side === 'between');
      P.area(normPdf, 0, null, { hue: 'cobalt', fill: 0.12, show: s => !s.dots });
      P.area(normPdf, 0, s => [s.lo, s.hi], { hue: 'persimmon', fill: 0.4, key: true, show: s => s.side === 'between' && !s.dots });
      P.area(normPdf, 0, s => [-4, s.lo], { hue: 'persimmon', fill: 0.4, key: true, show: s => s.side === 'outside' && !s.dots });
      P.area(normPdf, 0, s => [s.hi, 4], { hue: 'persimmon', fill: 0.4, key: true, show: s => s.side === 'outside' && !s.dots });
      /* One dot for each percent of area: quantiles stacked in columns whose cells have 1/100 of the area under the curve. */
      const cells = remember((w, h) => {
        const unitX = w / 8;
        const unitY = h / 0.4;
        const size = Math.sqrt(unitX * unitY / 100);
        const stacks = new Map();
        return range(100).map(i => {
          const z = normInv((i + 0.5) / 100);
          const c = Math.round(z * unitX / size - 0.5) + 0.5;
          const level = stacks.get(c) || 0;
          stacks.set(c, level + 1);
          return { z: c * size / unitX, y: (level + 0.5) * size, r: size * 0.41, true: z };
        });
      });
      fig.dots(s => { const b = P.box(s); return s.dots ? cells(b[1] - b[0], b[3] - b[2]).map(d => ({ x: P.X(d.z, s), y: b[2] + d.y, r: d.r, hue: on(d.true, s) ? 'persimmon' : 'cobalt', opacity: on(d.true, s) ? 1 : 0.35 })) : []; }, { layer: 'main' });
      P.curve(normPdf, { stroke: 'ink', width: 2.75 });
      P.xAxis({ ticks: range(9).map(i => [i - 4, show(i - 4)]) });
      fig.custom(ctx => (raw(ctx.state) ? range(9).filter(i => !page.narrow || i % 2 === 0).map(i => {
        const q = ctx.px([P.X(i - 4, ctx.state), 0]);
        return ctx.el('text', { class: 'mf-tick', x: q[0], y: q[1] - 2, 'text-anchor': 'middle', text: trim(ctx.state.mu + ctx.state.sigma * (i - 4), 1) });
      }) : []), { layer: 'grid' });
      const limit = (key, name) => {
        fig.segment(P.p(s => s[key], 0), P.p(s => s[key], s => normPdf(s[key])), { hue: 'persimmon', width: 2.5 });
        fig.handle({
          at: P.p(s => s[key], s => normPdf(s[key])), to: (p, s) => ({ [key]: P.x(p[0], s) }), key, snap: 0.05, step: 0.05, axis: 'x', hue: 'persimmon', name,
          valueText: s => `z = ${trim(s[key], 2)}`
        });
      };
      limit('a', 'First limit');
      limit('b', 'Second limit');
      fig.label(s => {
        const x = s.side === 'outside' ? 0 : clamp((s.lo + s.hi) / 2, -3.2, 3.2);
        const peak = s.side === 'outside' || s.lo * s.hi <= 0 ? 0 : Math.min(Math.abs(s.lo), Math.abs(s.hi));
        return [P.X(x, s), P.Y(normPdf(s.side === 'outside' ? 0 : peak), s) + (Math.abs(s.hi - s.lo) < 1.3 && s.side === 'between' ? 30 : 17)];
      }, s => percent(s.probability, 1), { text: true, prefer: 'c', pin: true, size: 'lg', hue: 'persimmon' });
    }
  });
  function limitText(s) {
    const [lo, hi] = [trim(s.lo, 2), trim(s.hi, 2)];
    if (s.side === 'outside') return `z < ${lo} \\text{ or } z > ${hi}`;
    if (s.lo <= -4) return `z < ${hi}`;
    return s.hi >= 4 ? `z > ${lo}` : `${lo} < z < ${hi}`;
  }

  /* ---------- Averages of samples ---------- */
  const DRAWS = 600;
  const SPAN = 6.5;
  const POPULATIONS = {
    skewed: { mean: 1.2, sd: 1.2, draw: u => -1.2 * Math.log(1 - u()), pdf: x => (x < 0 ? 0 : Math.exp(-x / 1.2) / 1.2), top: 0.86 },
    flat: { mean: 3.25, sd: 5.5 / Math.sqrt(12), draw: u => 0.5 + 5.5 * u(), pdf: x => (x >= 0.5 && x <= 6 ? 1 / 5.5 : 0), top: 0.26 },
    humps: { mean: 3.25, sd: Math.sqrt(0.2 + 1.75 * 1.75), draw: u => (u() < 0.5 ? 1.5 : 5) + Math.sqrt(0.2) * quickNormInv(u()), pdf: x => 0.5 * (normPdf((x - 1.5) / Math.sqrt(0.2)) + normPdf((x - 5) / Math.sqrt(0.2))) / Math.sqrt(0.2), top: 0.5 },
    rare: { mean: 0.6, sd: 1.8, draw: u => (u() < 0.1 ? 6 : 0), atoms: [[0, 0.9], [6, 0.1]], top: 1 }
  };
  /* Sample i keeps its first values when n grows, so a larger sample extends a smaller one. */
  const drawSample = (pop, n, seed, i) => { const next = rng(seed, 100 + i); return range(n).map(() => POPULATIONS[pop].draw(next)); };
  const sampleMeans = remember((pop, n, seed) => range(DRAWS).map(i => mean(drawSample(pop, n, seed, i))));
  const BINS = 52;
  const binOf = x => clamp(Math.floor((x + 0.5 * SPAN / BINS) / SPAN * BINS), 0, BINS - 1);
  sheet(w => (w < 480 ? 366 : 410), {
    id: 'prob.clt',
    title: 'Averages of samples',
    tags: ['probability', 'statistics', 'normal', 'simulation'],
    params: {
      pop: { default: 'skewed', options: ['skewed', 'flat', 'humps', 'rare'], label: 'Population' },
      n: { default: 5, min: 1, max: 50, step: 1, discrete: true, label: 'Sample size' },
      time: { default: 0.45, min: 0, max: 1, label: 'Progress of the drawing; its square is the share of all samples' },
      curve: { default: true, label: 'Show the normal curve' },
      /* In sample 1 the averages of the humps happen to spread 25% too far, the most extreme of 2000 samples. Sample 13 is typical. */
      seed: Object.assign({}, seedParam, { default: 13 })
    },
    derive(s) {
      const draws = Math.floor(DRAWS * s.time * s.time + 1e-6);
      const pop = POPULATIONS[s.pop];
      const means = sampleMeans(s.pop, s.n, s.seed).slice(0, draws);
      return { draws, center: pop.mean, sigma: pop.sd, error: pop.sd / Math.sqrt(s.n), spread: draws > 1 ? deviation(means) : 0, latest: draws ? means[draws - 1] : null };
    },
    controls: [
      { type: 'segmented', key: 'pop', label: 'Population', hideLabel: true, options: [{ value: 'skewed', label: 'Skewed' }, { value: 'flat', label: 'Flat' }, { value: 'humps', label: 'Humps' }, { value: 'rare', label: 'Rare' }] },
      { type: 'slider', key: 'n', label: 'Sample size $n$' },
      { type: 'play', key: 'time', label: 'Draw samples', duration: 14000 },
      { type: 'button', id: 'one', label: 'Draw one', set: s => ({ time: s.draws >= DRAWS ? 0 : Math.sqrt((s.draws + 1) / DRAWS) }), animate: null },
      newSample()
    ],
    readout: [
      { label: 'Samples', value: s => String(s.draws) },
      { label: 'Spread of the averages', value: s => (s.draws > 1 ? s.spread.toFixed(2) : '–'), hue: 'cobalt' },
      { label: '$\\sigma / \\sqrt{n}$', value: s => s.error.toFixed(2) }
    ],
    describe: s => `Above, a ${{ skewed: 'skewed', flat: 'flat', humps: 'two-humped', rare: 'mostly zero' }[s.pop]} population with mean ${s.center} and standard deviation ${s.sigma.toFixed(2)}. Below, the averages of ${s.draws} samples of size ${s.n}. ${s.draws > 1 ? `Their spread is ${s.spread.toFixed(2)}; the formula gives ${s.error.toFixed(2)}.` : 'No spread can be measured yet.'}`,
    goals: {
      'three-hundred': { prompt: 'Draw at least 300 samples.', goal: { state: 'draws', between: [300, DRAWS] }, solution: { time: 1 } },
      quarter: { prompt: 'Make the averages spread at most a quarter as much as the population.', check: s => s.error <= s.sigma / 4 + 1e-9, solution: { n: 25 } },
      'bell-from-skew': { prompt: 'Build a bell shape from the skewed population.', check: s => s.pop === 'skewed' && s.n >= 25 && s.draws >= 200, solution: { pop: 'skewed', n: 30, time: 1 } }
    },
    build(fig, page) {
      const split = () => page.h * 0.62;
      const top = plot(fig, page, { box: ({ w, h }) => [10, w - 4, split(), h - 4], x: [0, SPAN], y: s => [0, POPULATIONS[s.pop].top] });
      const low = plot(fig, page, { box: ({ w }) => [10, w - 4, 26, split() - 34], x: [0, SPAN], y: () => [0, 1] });
      const ceiling = fig.follow(s => Math.max(1.3 * normPdf(0) / s.error, s.n < 3 ? POPULATIONS[s.pop].top * 1.15 : 0), 'glide');

      top.area((x, s) => (POPULATIONS[s.pop].pdf ? POPULATIONS[s.pop].pdf(x) : 0), 0, null, { hue: 'cobalt', fill: 0.2 });
      top.curve((x, s) => (POPULATIONS[s.pop].pdf ? POPULATIONS[s.pop].pdf(x) : NaN), { hue: 'cobalt', width: 2.5 });
      top.bars(s => (POPULATIONS[s.pop].atoms || []).map(a => ({ x: a[0] === 0 ? 0.16 : a[0], y: a[1], w: 0.32 })), { hue: 'cobalt', fill: 0.42 });
      top.xAxis({ whole: true });
      low.xAxis({ whole: true });

      const counts = fig.follow(s => {
        const c = new Array(BINS).fill(0);
        sampleMeans(s.pop, s.n, s.seed).slice(0, s.draws).forEach(m => { c[binOf(m)] += 1; });
        return c.map(k => k / Math.max(s.draws, 40) / (SPAN / BINS));
      }, 'snap');
      low.bars(s => counts().map((c, i) => ({ x: i * SPAN / BINS, y: clamp(c / ceiling(), 0, 1.02), w: SPAN / BINS })).filter(b => b.y > 0.002), { hue: 'cobalt', gap: 1, round: 2, key: true });
      low.curve((x, s) => normPdf((x - s.center) / s.error) / s.error / ceiling(), { stroke: 'ink', width: 2.5, show: s => s.curve });
      fig.segment(s => top.p(s.center, 0)(s), s => low.p(s.center, 0)(s), { stroke: 'muted', width: 1.75, dash: '4 5' });

      /* The newest sample: its values rest on the upper axis and its average drops to the lower one. */
      const arrived = fig.follow(s => s.draws, { stiffness: 60, damping: 15 });
      const landing = s => { const lag = s.draws - arrived(); return lag > 1.2 || lag < 0 ? 1 : clamp(1 - lag, 0, 1); };
      const edge = v => Math.min(v, SPAN);
      fig.dots(s => {
        if (!s.draws) return [];
        const t = landing(s);
        return drawSample(s.pop, s.n, s.seed, s.draws - 1).map((v, i) => ({ x: top.X(edge(v), s), y: top.Y(0, s) + 5 + (1 - ramp(t, 0, 0.55)) * (24 + (i * 37) % 50), r: page.narrow ? 4 : 5, opacity: 0.72 }));
      }, { hue: 'persimmon' });
      const fall = s => { const t = ramp(landing(s), 0.5, 1); return [low.X(edge(s.latest), s), lerp(top.Y(0, s), low.Y(0, s) + 6, t)]; };
      fig.segment(s => (s.draws ? [low.X(edge(s.latest), s), top.Y(0, s) - 24] : [0, 0]), s => (s.draws ? fall(s) : [0, 0]), { hue: 'persimmon', width: 2, show: s => s.draws > 0 });
      fig.point(s => (s.draws ? fall(s) : [0, 0]), { hue: 'persimmon', r: 6.5, show: s => s.draws > 0 });
      fig.label(s => [page.narrow && s.pop === 'humps' ? top.X(3.25, s) + 30 : page.w, page.h - 12], 'one value', { text: true, prefer: 'w', pin: true, r: 0, size: 'sm', hue: 'cobalt' });
      fig.label(s => [page.w, split() - 46], s => (s.n === 1 ? 'average of 1' : `average of ${s.n}`), { text: true, prefer: 'w', pin: true, r: 0, size: 'sm', hue: 'cobalt' });
    }
  });

  /* ---------- Many confidence intervals ---------- */
  const STUDIES = 50;
  const TRUTH = 100;
  const SIGMA = 15;
  const studies = remember((seed, n) => range(STUDIES).map(i => {
    const next = rng(seed, 800 + i);
    const x = range(n).map(() => TRUTH + SIGMA * quickNormInv(next()));
    return [mean(x), deviation(x)];
  }));
  const intervals = remember((seed, n, level, known) => {
    const q = 0.5 + level / 200;
    const k = known ? normInv(q) : tInv(q, n - 1);
    return studies(seed, n).map(([m, sd]) => { const half = k * (known ? SIGMA : sd) / Math.sqrt(n); return { m, half, hit: Math.abs(m - TRUTH) <= half }; });
  });
  sheet(w => (w < 480 ? 368 : 400), {
    id: 'prob.confidence',
    title: 'Intervals that miss',
    tags: ['statistics', 'confidence', 'simulation'],
    params: {
      level: { default: 95, min: 50, max: 99, step: 1, label: 'Confidence level in percent' },
      n: { default: 16, min: 4, max: 64, step: 4, discrete: true, label: 'Sample size' },
      shown: { default: STUDIES, min: 0, max: STUDIES, label: 'Number of studies shown' },
      known: { default: true, label: 'The population spread is known; otherwise each study estimates it' },
      seed: seedParam
    },
    derive(s) {
      const count = Math.floor(s.shown + 1e-9);
      const list = intervals(s.seed, s.n, Math.round(s.level * 100) / 100, s.known);
      const hits = list.slice(0, count).filter(v => v.hit).length;
      return { count, hits, misses: count - hits, half: mean(list.map(v => v.half)) };
    },
    controls: [
      { type: 'slider', key: 'level', label: 'Confidence', unit: '%' },
      { type: 'slider', key: 'n', label: 'Sample size $n$' },
      { type: 'play', key: 'shown', label: 'Run 50 studies', duration: 9000 },
      newSample(),
      { type: 'toggle', key: 'known', label: 'Spread $\\sigma$ known' }
    ],
    readout: [
      { label: 'Caught the mean', value: s => `${s.hits} of ${s.count}`, hue: 'cobalt' },
      { label: 'Missed', value: s => String(s.misses), hue: 'persimmon' },
      { label: 'Half-width', value: s => `± ${s.half.toFixed(1)}` }
    ],
    describe: s => `${s.count} studies, each with ${s.n} values, give ${Math.round(s.level)} percent intervals for a mean whose true value is ${TRUTH}. ${s.hits} intervals contain the true mean and ${s.misses} miss it. The average half-width is ${s.half.toFixed(1)}.`,
    goals: {
      'catch-all': { prompt: 'Raise the confidence until no interval misses.', check: s => s.count === STUDIES && s.misses === 0, solution: SOLVE.catchAll },
      'coin-flip': { prompt: 'Lower the confidence until about half of the intervals miss.', check: s => s.level <= 52, solution: { level: 50 } },
      'half-width': { prompt: 'Halve the width and keep at least 95% confidence.', check: s => s.level >= 95 && s.half <= 3.7, solution: { level: 95, n: 64, known: true } }
    },
    build(fig, page) {
      const P = plot(fig, page, { box: ({ w, h }) => [8, w - 8, 28, h - 30], x: [TRUTH - 27, TRUTH + 27], y: [STUDIES, 0] });
      P.xAxis();
      fig.segment(P.p(TRUTH, STUDIES), P.p(TRUTH, -0.6), { stroke: 'ink', width: 2 });
      const level = fig.follow(s => intervals(s.seed, s.n, s.level, s.known).map(v => v.half), 'snap');
      const center = fig.follow(s => studies(s.seed, s.n).map(v => v[0]), 'glide');
      const row = (s, i) => P.Y(i + 0.5, s);
      const strokes = hit => ctx => {
        const s = ctx.state;
        const list = intervals(s.seed, s.n, s.level, s.known);
        const d = [];
        const dots = [];
        for (let i = 0; i < s.count; i++) {
          if (list[i].hit !== hit) continue;
          const a = ctx.px([Math.max(0, P.X(center()[i] - level()[i], s)), row(s, i)]);
          const b = ctx.px([Math.min(page.w, P.X(center()[i] + level()[i], s)), row(s, i)]);
          d.push(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}H${b[0].toFixed(1)}`);
          dots.push(ctx.px([P.X(center()[i], s), row(s, i)]));
        }
        const hue = hit ? 'cobalt' : 'persimmon';
        return [
          ctx.el('path', { d: d.join(''), hue, stroke: 'hue', width: hit ? 1.75 : 3.5, opacity: hit ? 0.55 : 1, 'stroke-linecap': 'round' }),
          ctx.el('path', { d: dotPath(dots), hue, stroke: 'hue', width: hit ? 4 : 8, 'stroke-linecap': 'round' })
        ];
      };
      fig.custom(strokes(true), { key: true });
      fig.custom(strokes(false), { key: true });
      fig.label(P.p(TRUTH, -0.6), 'true mean', { text: true, prefer: 'n', pin: true, r: 3, size: 'sm' });
    }
  });

  /* ---------- Two kinds of error ---------- */
  const TRIES = 40;
  const noise = remember((seed, stream, count) => { const next = rng(seed, stream); return range(count).map(() => quickNormInv(next())); }, 40);
  sheet(w => (w < 480 ? 322 : 372), {
    id: 'prob.hypothesis',
    title: 'False alarms and misses',
    tags: ['statistics', 'hypothesis', 'normal'],
    params: {
      cut: { default: 0.7, min: -1, max: 5, step: 0.05, label: 'Cutoff in standard errors' },
      effect: { default: 0.5, min: 0.1, max: 1.2, step: 0.05, label: 'True effect in standard deviations' },
      n: { default: 16, min: 1, max: 50, step: 1, discrete: true, label: 'Sample size' },
      tries: { default: true, label: 'Show 40 simulated studies of each kind' },
      seed: seedParam
    },
    derive(s) {
      const shift = s.effect * Math.sqrt(s.n);
      const alpha = normCdf(-s.cut);
      const beta = normCdf(s.cut - shift);
      const alarms = noise(s.seed, 41, TRIES).filter(z => z > s.cut).length;
      return { shift, alpha, beta, power: 1 - beta, alarms, missed: noise(s.seed, 42, TRIES).filter(z => z + shift <= s.cut).length };
    },
    controls: [
      { type: 'slider', key: 'n', label: 'Sample size $n$' },
      newSample(undefined, 'Repeat the studies')
    ],
    readout: [
      { label: 'False alarm $\\alpha$', value: s => percent(s.alpha, 1), hue: 'persimmon' },
      { label: 'Miss $\\beta$', value: s => percent(s.beta, 1) },
      { label: 'Power', value: s => percent(s.power, 1), hue: 'cobalt' }
    ],
    describe: s => `Two bell curves for the test statistic: one centered at 0 for no effect, one centered at ${s.shift.toFixed(2)} for an effect of ${trim(s.effect, 2)} standard deviations with ${s.n} observations. With the cutoff at ${trim(s.cut, 2)}, false alarms have probability ${percent(s.alpha, 1)}, misses ${percent(s.beta, 1)}, and the power is ${percent(s.power, 1)}.`,
    goals: {
      'five-percent': { prompt: 'Move the cutoff until false alarms have probability 5%.', goal: { state: 'alpha', near: 0.05, tolerance: 0.003 }, solution: { cut: 1.645 } },
      'power-eighty': { prompt: 'Keep false alarms at 5% or less and reach a power of 80%.', check: s => s.alpha <= 0.0506 && s.power >= 0.8, solution: SOLVE.power },
      'equal-errors': { prompt: 'Balance the two errors: make them equally likely.', check: s => Math.abs(s.alpha - s.beta) < 0.012, solution: s => ({ cut: tidy(s.shift / 2, 0.01) }) }
    },
    build(fig, page) {
      const reach = fig.follow(s => Math.max(5.6, s.shift + 3.3), 'glide');
      const P = plot(fig, page, { box: ({ w, h }, s) => [2, w - 2, s.tries ? 78 : 26, h - 52], x: () => [-3.3, reach()], y: [0, 0.4] });
      const none = z => normPdf(z);
      const some = (z, s) => normPdf(z - s.shift);
      P.area(some, 0, s => [s.cut, reach()], { hue: 'cobalt', fill: 0.24 });
      P.area(some, 0, s => [-3.3, s.cut], { hue: 'cobalt', fill: 'hatch' });
      P.area(none, 0, s => [s.cut, reach()], { hue: 'persimmon', fill: 0.72, key: true });
      P.curve(none, { hue: 'persimmon', width: 2.75 });
      P.curve(some, { hue: 'cobalt', width: 2.75 });
      P.xAxis({ whole: true });
      const ceiling = () => page.h - 14;
      fig.segment(s => [P.X(s.cut, s), P.Y(0, s)], s => [P.X(s.cut, s), ceiling()], { stroke: 'ink', width: 2.25 });
      fig.segment(s => [P.X(s.cut, s), 0], s => [P.X(s.cut, s), 52], { stroke: 'ink', width: 2.25, show: s => s.tries });
      fig.label(s => [P.X(s.cut + 0.55, s), P.Y(none(s.cut + 0.55), s)], '\\alpha', { prefer: 'ne', r: 6, hue: 'persimmon', optional: true, show: s => s.alpha > 0.004 });
      fig.label(s => [P.X(s.cut - 0.55, s), P.Y(some(s.cut - 0.55, s), s)], '\\beta', { prefer: 'nw', r: 6, hue: 'cobalt', optional: true, show: s => s.beta > 0.004 });
      fig.handle({ at: s => [P.X(s.cut, s), ceiling()], to: (p, s) => ({ cut: P.x(p[0], s) }), key: 'cut', snap: 0.05, step: 0.05, axis: 'x', hue: 'ink', name: 'Cutoff', valueText: s => `${trim(s.cut, 2)} standard errors` });
      fig.handle({ at: s => [P.X(s.shift, s), P.Y(0.4, s)], to: (p, s) => ({ effect: P.x(p[0], s) / Math.sqrt(s.n) }), key: 'effect', snap: 0.05, step: 0.05, axis: 'x', hue: 'cobalt', name: 'True effect', valueText: s => `${trim(s.effect, 2)} standard deviations` });
      fig.label(s => [P.X(0, s), P.Y(0.4, s)], 'no effect', { text: true, prefer: 'nw', r: 5, size: 'sm', hue: 'persimmon' });
      fig.label(s => [P.X(s.shift, s), P.Y(0.4, s)], 'effect', { text: true, prefer: 'e', r: 20, size: 'sm', hue: 'cobalt' });
      fig.label(s => [P.X(s.cut, s), ceiling()], 'call it an effect →', { text: true, prefer: 'e', r: 20, size: 'sm', show: s => page.w - P.X(s.cut, s) > 150, optional: true });

      /* Simulated studies: a dot on the wrong side of the cutoff is an error. */
      const rowOf = (stream, base, hue, wrong) => fig.dots(s => (s.tries ? noise(s.seed, stream, TRIES).map((z, i) => {
        const v = stream === 42 ? z + s.shift : z;
        const bad = wrong(v, s);
        return { x: clamp(P.X(v, s), 4, page.w - 4), y: base + ((i * 7) % 3 - 1) * 3.5, r: bad ? 5 : 3.5, hue, fill: bad ? 'solid' : 'paper', stroke: 'hue', width: 1.75, opacity: bad ? 1 : 0.6 };
      }) : []), {});
      rowOf(41, 38, 'persimmon', (v, s) => v > s.cut);
      rowOf(42, 12, 'cobalt', (v, s) => v <= s.cut);
      fig.label(() => [page.w, 38], s => `${s.alarms} of ${TRIES}${page.narrow ? '' : ' false alarms'}`, { text: true, prefer: 'w', pin: true, r: 0, size: 'sm', hue: 'persimmon', show: s => s.tries });
      fig.label(() => [0, 12], s => `${s.missed} of ${TRIES}${page.narrow ? '' : ' missed'}`, { text: true, prefer: 'e', pin: true, r: 0, size: 'sm', hue: 'cobalt', show: s => s.tries });
    }
  });

  /* ---------- Least squares ---------- */
  sheet(w => (w < 480 ? 274 : 390), {
    id: 'prob.regression',
    title: 'The line with the least squares',
    tags: ['statistics', 'regression', 'algebra'],
    params: {
      xs: { default: [1, 2.2, 3.4, 4.8, 6.2, 7.4, 8.8], label: 'Horizontal values, 0 to 10' },
      ys: { default: [1.6, 3.2, 2.2, 4.4, 3.4, 5.8, 5], label: 'Vertical values, 0 to 7' },
      m: { default: -0.1, min: -4, max: 4, step: 0.05, label: 'Slope of the learner line' },
      b: { default: 4, min: -30, max: 40, step: 0.1, label: 'Intercept of the learner line' },
      mode: { default: 'line', options: ['line', 'points'], label: 'Move the line, or move points while the best line follows' },
      squares: { default: true, label: 'Show the squared errors' }
    },
    derive(s) {
      const best = leastSquares(s.xs, s.ys);
      const slope = s.mode === 'points' ? best.slope : s.m;
      const intercept = s.mode === 'points' ? best.intercept : s.b;
      return { slope, intercept, error: squaredError(s.xs, s.ys, slope, intercept), least: best.sse, bestSlope: best.slope, bestIntercept: best.intercept, mx: best.mx, my: best.my, r: correlation(s.xs, s.ys) };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Move', options: [{ value: 'line', label: 'the line' }, { value: 'points', label: 'the points' }] },
      { type: 'button', id: 'fit', label: 'Best line', set: s => ({ m: s.bestSlope, b: s.bestIntercept }), animate: 'settle', disabled: s => s.mode === 'points' || s.error <= s.least * 1.0005 }
    ],
    readout: [
      { label: 'Line', value: s => `$y = ${trim(s.slope, 2)}x ${s.intercept < 0 ? '-' : '+'} ${trim(Math.abs(s.intercept), 2)}$` },
      { label: 'Total area', value: s => s.error.toFixed(2), hue: 'persimmon' },
      { label: 'Least possible', value: s => s.least.toFixed(2) }
    ],
    describe: s => `${s.xs.length} points and the line y = ${trim(s.slope, 2)} x plus ${trim(s.intercept, 2)}. The squares on the vertical errors have total area ${s.error.toFixed(2)}. The least possible total is ${s.least.toFixed(2)}, reached by slope ${trim(s.bestSlope, 2)} and intercept ${trim(s.bestIntercept, 2)}.`,
    goals: {
      best: { prompt: 'Move the line until the total area is as small as you can make it.', check: s => s.mode === 'line' && s.error <= s.least * 1.03, solution: s => ({ mode: 'line', m: s.bestSlope, b: s.bestIntercept }) },
      'through-center': { prompt: 'Make the line pass through the mean point.', check: s => s.mode === 'line' && Math.abs(s.slope * s.mx + s.intercept - s.my) < 0.06, solution: SOLVE.throughCenter },
      downhill: { prompt: 'Drag points until the best line slopes down.', check: s => s.mode === 'points' && s.bestSlope < -0.02, solution: SOLVE.downhill }
    },
    build(fig, page) {
      const unit = () => Math.min((page.w - 24) / 10, (page.h - 60) / 7);
      const P = plot(fig, page, { box: ({ w, h }) => { const u = unit(); const l = Math.max(20, (w - 10 * u) / 2); return [l, l + 10 * u, h - 7 * u - 6, h - 6]; }, x: [0, 10], y: [0, 7] });
      P.yAxis({ whole: true, gap: 34 });
      P.xAxis({ whole: true });
      const on = (x, s) => s.slope * x + s.intercept;
      const squares = (x, y, s) => { const r = y - on(x, s); const side = x > 6.6 ? -Math.abs(r) : Math.abs(r); return [[x, y], [x + side, y], [x + side, y - r], [x, y - r]].map(q => P.p(q[0], q[1])(s)); };
      fig.custom(ctx => (ctx.state.squares ? ctx.state.xs.map((x, i) => {
        const q = squares(x, ctx.state.ys[i], ctx.state).map(ctx.px);
        return ctx.el('path', { d: `M${q.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z`, hue: 'persimmon', fill: 0.2, stroke: 'hue', width: 1.5 });
      }) : ctx.state.xs.map((x, i) => {
        const [a, c] = [P.p(x, ctx.state.ys[i])(ctx.state), P.p(x, on(x, ctx.state))(ctx.state)].map(ctx.px);
        return ctx.el('path', { d: `M${a.join(' ')}L${c.join(' ')}`, hue: 'persimmon', stroke: 'hue', width: 2 });
      })), { layer: 'fill', key: true });
      P.curve(on, { stroke: 'ink', width: 3, domain: [0, 10] });
      fig.custom(ctx => { const q = ctx.px(P.p(ctx.state.mx, ctx.state.my)(ctx.state)); return ctx.el('path', { d: `M${q[0] - 7} ${q[1]}h14M${q[0]} ${q[1] - 7}v14`, stroke: 'ink', width: 2.25 }); }, { layer: 'front' });
      fig.label(s => P.p(s.mx, s.my)(s), 'mean point', { text: true, prefer: 'se', size: 'sm', optional: true, show: () => !page.narrow });
      const count = fig.target.xs.length;
      for (let i = 0; i < count; i++) {
        const at = s => P.p(s.xs[i], s.ys[i])(s);
        fig.point(at, { hue: 'cobalt', r: 6.5, show: s => s.mode === 'line' });
        const swap = (list, v) => list.map((q, k) => (k === i ? v : q));
        fig.handle({
          at, to: (p, s) => ({ xs: swap(s.xs, clamp(Math.round(P.x(p[0], s) * 10) / 10, 0.2, 9.8)), ys: swap(s.ys, clamp(Math.round(P.y(p[1], s) * 10) / 10, 0.2, 6.8)) }),
          step: [8, 8], hue: 'cobalt', name: `Point ${i + 1}`, valueText: s => `${trim(s.xs[i], 1)}, ${trim(s.ys[i], 1)}`, show: s => s.mode === 'points'
        });
      }
      const end = (x, other, name) => fig.handle({
        at: s => P.p(x, on(x, s))(s),
        to: (p, s) => {
          const y = clamp(P.y(p[1], s), 0.1, 6.9);
          const far = s.m * other + s.b;
          const m = (far - y) / (other - x);
          return { m, b: y - m * x };
        },
        axis: 'y', step: [6, 6], hue: 'ink', name, valueText: s => `height ${trim(on(x, s), 2)}`, show: s => s.mode === 'line'
      });
      end(0.4, 9.6, 'Left end of the line');
      end(9.6, 0.4, 'Right end of the line');

      /* The squares side by side: total area as a bar, with the smallest possible total marked. */
      const scale = s => { const b = P.box(s); return (b[1] - b[0]) / 25; };
      const low = s => P.box(s)[0];
      fig.rect(s => [low(s), 2], s => Math.min(s.error, 25) * scale(s), 19, { hue: 'persimmon', fill: 'solid', stroke: false, round: 3 });
      fig.segment(s => [low(s) + s.least * scale(s), -3], s => [low(s) + s.least * scale(s), 26], { stroke: 'ink', width: 2.5 });
      const bar = s => Math.min(s.error, 25) * scale(s);
      const roomy = s => bar(s) - s.least * scale(s) > 86;
      fig.label(s => [low(s) + (s.least * scale(s) + bar(s)) / 2, 11.5], 'total area', { text: true, prefer: 'c', pin: true, size: 'sm', hue: 'paper', show: roomy });
      fig.label(s => [low(s) + Math.max(bar(s), s.least * scale(s)), 11.5], s => (s.error <= s.least * 1.03 ? 'least total area' : 'total area'), { text: true, prefer: 'e', pin: true, r: 9, size: 'sm', hue: 'persimmon', show: s => !roomy(s) });
    }
  });

  /* ---------- What r measures ---------- */
  const CLOUD = 28;
  /* Sample points whose correlation equals r exactly: y = cos(q) A + sin(q) B, with q solved by bisection.
     A follows x (or the group of x); B is the part that r cannot see. */
  const cloud = remember((shape, r, seed) => {
    const next = rng(seed, 60);
    const g = () => quickNormInv(next());
    const group = range(CLOUD).map(i => (i % 2 ? 1 : -1));
    const x = range(CLOUD).map(i => (shape === 'curve' ? -1.75 + 3.5 * i / (CLOUD - 1) + 0.12 * g() : shape === 'groups' ? 1.3 * group[i] + 0.36 * g() : g()));
    const standard = list => { const m = mean(list); const d = deviation(list, true); return list.map(v => (v - m) / d); };
    const X = standard(x);
    /* Remove from a list what x explains. */
    const free = list => { const v = standard(list); const k = correlation(X, v); return standard(v.map((q, i) => q - k * X[i])); };
    const A = shape === 'groups' ? standard(group.map(q => Math.sign(r || 1) * q)) : X.map(v => Math.sign(r || 1) * v);
    const B = shape === 'curve' ? free(X.map(v => v * v + 0.12 * g())) : free(range(CLOUD).map(g));
    const mixed = q => A.map((a, i) => Math.cos(q) * a + Math.sin(q) * B[i]);
    let lo = 0;
    let hi = Math.PI / 2;
    for (let i = 0; i < 60; i++) { const q = (lo + hi) / 2; if (Math.abs(correlation(X, mixed(q))) > Math.abs(r)) lo = q; else hi = q; }
    return { x: X, y: standard(mixed((lo + hi) / 2)) };
  });
  sheet(w => (w < 480 ? 300 : 360), {
    id: 'prob.correlation',
    title: 'What correlation sees',
    tags: ['statistics', 'correlation'],
    params: {
      r: { default: 0.6, min: -1, max: 1, step: 0.05, label: 'Correlation of the cloud' },
      shape: { default: 'cloud', options: ['cloud', 'curve', 'groups'], label: 'Pattern of the points' },
      outlier: { default: false, label: 'Add one point to drag' },
      ox: { default: 2.6, min: -3, max: 3, step: 0.1, label: 'Extra point, horizontal' },
      oy: { default: 1.2, min: -3, max: 3, step: 0.1, label: 'Extra point, vertical' },
      seed: seedParam
    },
    derive(s) {
      const base = cloud(s.shape, Math.round(s.r * 1000) / 1000, s.seed);
      const x = s.outlier ? base.x.concat(s.ox) : base.x;
      const y = s.outlier ? base.y.concat(s.oy) : base.y;
      return { before: correlation(base.x, base.y), actual: correlation(x, y), mx: mean(x), my: mean(y) };
    },
    controls: [
      { type: 'segmented', key: 'shape', label: 'Pattern', hideLabel: true, options: [{ value: 'cloud', label: 'Cloud' }, { value: 'curve', label: 'Curve' }, { value: 'groups', label: 'Two groups' }] },
      { type: 'slider', key: 'r', label: 'Correlation $r$', format: v => show(v, 2) },
      { type: 'toggle', key: 'outlier', label: 'Extra point' },
      newSample()
    ],
    readout: [
      { label: '$r$', value: s => show(s.actual, 2) },
      { label: 'Without the extra point', value: s => show(s.before, 2), show: s => s.outlier }
    ],
    describe: s => `${CLOUD}${s.outlier ? ' plus one' : ''} points in the pattern ${{ cloud: 'of a cloud', curve: 'of a curve', groups: 'of two groups' }[s.shape]}. The correlation is ${show(s.actual, 2)}.${s.outlier ? ` Without the extra point it is ${show(s.before, 2)}.` : ''} Points in the upper right and lower left quarters push r up; the other two quarters push it down.`,
    goals: {
      'strong-negative': { prompt: 'Make the correlation $-0.9$ or lower.', goal: { state: 'actual', between: [-1, -0.895] }, solution: { r: -0.95, outlier: false } },
      'hidden-curve': { prompt: 'Find a clear pattern with correlation near 0.', check: s => s.shape === 'curve' && Math.abs(s.actual) < 0.03, solution: { shape: 'curve', r: 0, outlier: false } },
      flip: { prompt: 'Start from a correlation of at least 0.2. Use one extra point to make it negative.', check: s => s.outlier && s.before >= 0.195 && s.actual < 0, solution: { r: 0.2, outlier: true, ox: 3, oy: -3 } }
    },
    build(fig, page) {
      const side = () => Math.min(page.w, page.h * 1.5);
      const P = plot(fig, page, { box: ({ w, h }) => [(w - side()) / 2, (w + side()) / 2, 0, h], x: [-3.15, 3.15], y: [-3.15, 3.15] });
      const spots = fig.follow(s => { const c = cloud(s.shape, Math.round(s.r * 1000) / 1000, s.seed); return c.x.concat(c.y); }, 'glide');
      const quarter = (sx, sy) => fig.polygon(s => [[s.mx, s.my], [3.15 * sx, s.my], [3.15 * sx, 3.15 * sy], [s.mx, 3.15 * sy]].map(q => P.p(q[0], q[1])(s)),
        { hue: sx * sy > 0 ? 'cobalt' : 'persimmon', fill: 0.07, stroke: false, layer: 'back', optional: true });
      [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(q => {
        quarter(q[0], q[1]);
        fig.label(P.p(2.85 * q[0], 2.75 * q[1]), q[0] * q[1] > 0 ? '+' : '-', {
          prefer: 'c', pin: true, size: 'lg', hue: q[0] * q[1] > 0 ? 'cobalt' : 'persimmon',
          /* The sign steps aside when the extra point is dragged into its corner. */
          show: s => !(s.outlier && Math.abs(s.ox - 2.85 * q[0]) < 0.8 && Math.abs(s.oy - 2.75 * q[1]) < 0.8)
        });
      });
      fig.segment(s => P.p(s.mx, -3.15)(s), s => P.p(s.mx, 3.15)(s), { stroke: 'muted', width: 1.75 });
      fig.segment(s => P.p(-3.15, s.my)(s), s => P.p(3.15, s.my)(s), { stroke: 'muted', width: 1.75 });
      fig.dots(s => range(CLOUD).map(i => {
        const [x, y] = [spots()[i], spots()[CLOUD + i]];
        return { x: P.X(x, s), y: P.Y(y, s), hue: (x - s.mx) * (y - s.my) >= 0 ? 'cobalt' : 'persimmon' };
      }), { r: page.narrow ? 5 : 6.5, key: true });
      fig.handle({
        at: s => P.p(s.ox, s.oy)(s), to: (p, s) => ({ ox: clamp(P.x(p[0], s), -3, 3), oy: clamp(P.y(p[1], s), -3, 3) }), step: [9, 9],
        hue: s => ((s.ox - s.mx) * (s.oy - s.my) >= 0 ? 'cobalt' : 'persimmon'), name: 'Extra point', valueText: s => `${trim(s.ox, 1)}, ${trim(s.oy, 1)}; correlation ${show(s.actual, 2)}`, show: s => s.outlier
      });
    }
  });

  /* ---------- Balance point and middle value ---------- */
  sheet(w => (w < 480 ? 222 : 272), {
    id: 'prob.summary',
    title: 'Mean, median, and spread',
    tags: ['statistics', 'data', 'gre'],
    params: {
      data: { default: [3, 4, 4, 5, 6, 7, 8, 9, 12], label: 'Values from 0 to 20' },
      pick: { default: 9, min: 1, max: 15, step: 1, discrete: true, label: 'Which value the knob moves' },
      auto: { default: true, label: 'Keep the support under the mean' },
      pivot: { default: 10, min: 0, max: 20, step: 0.1, label: 'Support position when it is free' },
      box: { default: true, label: 'Show the box plot' }
    },
    derive(s) {
      const f = fiveNumber(s.data);
      const m = mean(s.data);
      return { mean: m, median: f.median, q1: f.q1, q3: f.q3, least: f.min, most: f.max, iqr: f.q3 - f.q1, sd: deviation(s.data, true), gap: m - f.median, support: s.auto ? m : s.pivot, chosen: Math.min(s.pick, s.data.length) };
    },
    controls: [
      { type: 'stepper', key: 'pick', label: 'Dot to move' },
      { type: 'toggle', key: 'auto', label: 'Keep it balanced' }
    ],
    readout: [
      { label: 'Mean', value: s => trim(s.mean, 2), hue: 'persimmon' },
      { label: 'Median', value: s => trim(s.median, 2), hue: 'cobalt' },
      { label: 'Middle half', value: s => `${trim(s.q1, 2)} to ${trim(s.q3, 2)}`, show: s => s.box },
      { label: 'Population standard deviation', value: s => s.sd.toFixed(2) }
    ],
    describe: s => `${s.data.length} values on a beam: ${s.data.slice().sort((a, b) => a - b).join(', ')}. The mean ${trim(s.mean, 2)} is the balance point. The median is ${trim(s.median, 2)}, the middle half runs from ${trim(s.q1, 2)} to ${trim(s.q3, 2)}, and the population standard deviation, with divisor ${s.data.length}, is ${s.sd.toFixed(2)}.${s.auto ? '' : ` The support stands at ${trim(s.pivot, 1)}, so the beam ${Math.abs(s.mean - s.pivot) < 0.08 ? 'is level' : `tips to the ${s.mean > s.pivot ? 'right' : 'left'}`}.`}`,
    goals: {
      pull: { prompt: 'Pull the mean at least 1 above the median by moving one dot.', check: s => s.gap >= 1, solution: SOLVE.pullMean },
      equal: { prompt: 'Make the mean equal to the median.', goal: { state: 'gap', near: 0, tolerance: 0.001 }, solution: SOLVE.equalMean },
      balance: { prompt: 'Free the support and find the balance point yourself.', check: s => !s.auto && Math.abs(s.pivot - s.mean) <= 0.12, solution: s => ({ auto: false, pivot: tidy(s.mean, 0.01) }) }
    },
    build(fig, page) {
      const X = v => 12 + v / 20 * (page.w - 24);
      const beam = () => (page.narrow ? 128 : 142);
      const r = () => Math.min((page.w - 24) / 20 * 0.44, 10.5);
      const places = fig.follow(s => s.data.slice(), 'snap');
      const support = fig.follow(s => s.support, 'snap');
      const tilt = fig.follow(s => (s.auto ? 0 : clamp((s.pivot - s.mean) * 0.05, -0.13, 0.13)), 'pop');
      /* Everything on the beam turns about the support. */
      const turn = p => { const [c, q] = [Math.cos(tilt()), Math.sin(tilt())]; const o = [X(support()), beam()]; return [o[0] + (p[0] - o[0]) * c - (p[1] - o[1]) * q, o[1] + (p[0] - o[0]) * q + (p[1] - o[1]) * c]; };
      const chosen = s => s.chosen - 1;
      const levels = remember((key, moving) => {
        const list = key.split(',').map(Number);
        const seen = new Map();
        const out = [];
        range(list.length).filter(i => i !== moving).concat(moving).forEach(i => { const v = Math.round(list[i]); out[i] = seen.get(v) || 0; seen.set(v, out[i] + 1); });
        return out;
      });
      const dot = (s, i) => turn([X(places()[i]), beam() + 4 + r() + levels(s.data.join(','), chosen(s))[i] * 2.12 * r()]);

      fig.segment(() => turn([X(-0.5), beam()]), () => turn([X(20.5), beam()]), { stroke: 'ink', width: 5 });
      fig.dots(s => s.data.map((_, i) => { const q = dot(s, i); return { x: q[0], y: q[1] }; }), { r: () => r(), hue: 'cobalt', key: true });
      fig.polygon(() => { const x = X(support()); return [[x, beam() - 3], [x - 13, beam() - 28], [x + 13, beam() - 28]]; }, { hue: 'persimmon', fill: 'solid', stroke: 'hue', width: 3 });
      fig.label(() => [X(support()), beam() - 20], s => (s.auto ? `mean ${trim(s.mean, 2)}` : `support ${trim(s.pivot, 1)}`), { text: true, prefer: s => (s.support <= 13 ? 'e' : 'w'), pin: true, r: 21, hue: 'persimmon', size: 'sm' });

      const five = fig.follow(s => [s.least, s.q1, s.median, s.q3, s.most], 'snap');
      const mid = 48;
      const high = 13;
      const visible = s => s.box;
      fig.segment(() => [X(five()[0]), mid], () => [X(five()[1]), mid], { hue: 'cobalt', width: 2.5, show: visible });
      fig.segment(() => [X(five()[3]), mid], () => [X(five()[4]), mid], { hue: 'cobalt', width: 2.5, show: visible });
      [0, 4].forEach(k => fig.segment(() => [X(five()[k]), mid - 7], () => [X(five()[k]), mid + 7], { hue: 'cobalt', width: 2.5, show: visible }));
      fig.rect(() => [X(five()[1]), mid - high], () => X(five()[3]) - X(five()[1]), 2 * high, { hue: 'cobalt', fill: 'soft', stroke: 'hue', width: 2.5, round: 4, show: visible, optional: true });
      fig.segment(() => [X(five()[2]), mid - high], () => [X(five()[2]), mid + high], { hue: 'cobalt', width: 5, show: visible });
      fig.label(() => [X(five()[2]), mid + high], s => `median ${trim(s.median, 2)}`, { text: true, prefer: 'n', pin: true, r: 3, hue: 'cobalt', size: 'sm' });
      const P = plot(fig, page, { box: ({ w }) => [12, w - 12, 22, page.h], x: [0, 20], y: [0, 1] });
      P.xAxis({ ticks: range(page.narrow ? 11 : 21).map(i => { const v = page.narrow ? 2 * i : i; return [v, String(v)]; }) });

      fig.handle({
        at: s => dot(s, chosen(s)),
        to: (p, s) => ({ data: s.data.map((v, i) => (i === chosen(s) ? clamp(Math.round((p[0] - 12) / (page.w - 24) * 20), 0, 20) : v)) }),
        axis: 'x', snap: q => q, step: (page.w - 24) / 20, hue: 'cobalt', name: 'Chosen value', valueText: s => String(s.data[chosen(s)]), show: s => s.auto
      });
      fig.handle({ at: s => [X(support()), beam() - 28], to: p => ({ pivot: (p[0] - 12) / (page.w - 24) * 20 }), key: 'pivot', snap: 0.1, step: 0.1, axis: 'x', hue: 'persimmon', name: 'Support', valueText: s => `support at ${trim(s.pivot, 1)}`, show: s => !s.auto });
      fig.on('change', s => { if (s.pick > s.data.length) fig.set({ pick: s.data.length }, { source: 'learner' }); });
    }
  });

  /* ---------- Orders and choices ---------- */
  const ITEMS = [['A', 'cobalt'], ['B', 'persimmon'], ['C', 'teal'], ['D', 'iris'], ['E', 'rose'], ['F', 'marigold']];
  /* Every ordered pick of k from n, grouped by the set it uses. A group lists k! words. */
  const wordGroups = remember((n, k) => {
    const groups = new Map();
    const walk = word => {
      if (word.length === k) { const key = word.slice().sort().join(''); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(word); return; }
      for (let i = 0; i < n; i++) if (!word.includes(i)) walk(word.concat(i));
    };
    walk([]);
    return [...groups.values()];
  });
  /* Packs blocks of k by `lines` discs into a frame; returns the disc pitch and the number of columns. */
  function pack(count, k, lines, w, h, most) {
    let best = { d: 0, cols: 1, score: 0 };
    for (let cols = 1; cols <= count; cols++) {
      const rows = Math.ceil(count / cols);
      const d = Math.min(most, w / (cols * (k + 0.9)), h / (rows * (lines + 0.9)));
      const score = d * (count % cols ? 0.8 : 1);
      if (score >= best.score - 1e-9) best = { d, cols, rows, score };
    }
    return best;
  }
  sheet(w => (w < 480 ? 340 : 372), {
    id: 'prob.counting',
    title: 'Orders and choices',
    tags: ['probability', 'counting', 'combinatorics', 'gre'],
    params: {
      n: { default: 4, min: 3, max: 6, step: 1, discrete: true, label: 'Items to choose from' },
      k: { default: 2, min: 1, max: 3, step: 1, discrete: true, label: 'Slots to fill' },
      merge: { default: 0, min: 0, max: 1, label: 'Orders of the same items merged' }
    },
    derive: s => ({ orders: permute(s.n, s.k), each: factorial(s.k), sets: choose(s.n, s.k) }),
    controls: [
      { type: 'stepper', key: 'n', label: 'Items' },
      { type: 'stepper', key: 'k', label: 'Slots' },
      { type: 'segmented', key: 'merge', label: 'Count', hideLabel: true, options: [{ value: 0, label: 'Order counts' }, { value: 1, label: 'Order ignored' }], animate: { stiffness: 42, damping: 13 } }
    ],
    readout: [
      { label: 'Orders', value: s => (s.k > 1 ? `$${range(s.k).map(i => s.n - i).join(' \\times ')} = ${s.orders}$` : String(s.orders)) },
      { label: 'Choices', value: s => `$\\binom{${s.n}}{${s.k}} = \\frac{${s.orders}}{${s.each}} = ${s.sets}$`, hue: 'persimmon' }
    ],
    describe: s => `${s.k} slots filled from ${s.n} different items. The slots offer ${range(s.k).map(i => s.n - i).join(', then ')} choices, so there are ${s.orders} orders. Each set of items appears in ${s.each} orders, which leaves ${s.sets} sets.${s.merge > 0.97 ? ' The orders of each set are merged.' : ' The orders of each set stand together.'}`,
    goals: {
      merged: { prompt: 'Merge all orders that use the same items.', goal: { state: 'merge', between: [0.98, 1] }, solution: { merge: 1 } },
      sixty: { prompt: 'Find a setting with 60 orders.', goal: { state: 'orders', near: 60, tolerance: 0 }, solution: { n: 5, k: 3 } },
      fifteen: { prompt: 'Find a setting with 15 choices when order is ignored.', check: s => s.sets === 15 && s.merge > 0.97, solution: { n: 6, k: 2, merge: 1 } }
    },
    build(fig, page) {
      const slot = () => (page.narrow ? 46 : 52);
      const slotX = (s, i) => page.w / 2 + (i - (s.k - 1) / 2) * (slot() + 34);
      const slotY = () => page.h - slot() / 2 - 2;
      fig.tiles(s => range(s.k).map(i => ({ x: slotX(s, i), y: slotY(), w: slot() })), { fill: 'soft', stroke: 'ink', hue: 'cobalt', width: 2 });
      [0, 1, 2].forEach(i => {
        fig.label(s => [slotX(s, i), slotY()], s => String(s.n - i), { prefer: 'c', pin: true, size: 'lg', hue: 'cobalt', show: s => i < s.k });
        fig.label(s => [(slotX(s, i) + slotX(s, i - 1)) / 2, slotY()], '\\times', { prefer: 'c', pin: true, show: s => i > 0 && i < s.k });
      });
      const area = () => [page.w, page.h - slot() - 26];
      const sizeOf = remember((n, k, lines, w, h) => pack(choose(n, k), k, lines, w, h, 44));
      const cellOf = (g, box, count, k, lines) => {
        const [w, h] = area();
        const row = Math.floor(g / box.cols);
        const inRow = Math.min(box.cols, count - row * box.cols);
        return [w / 2 + (g % box.cols - (inRow - 1) / 2) * Math.min(w / box.cols, box.d * (k + 2)), h / 2 + ((box.rows - 1) / 2 - row) * Math.min(h / box.rows, box.d * (lines + 1.5))];
      };
      const plan = s => {
        const [w, h] = area();
        const groups = wordGroups(s.n, s.k);
        const open = sizeOf(s.n, s.k, s.each, w, h);
        const shut = sizeOf(s.n, s.k, 1, w, h);
        const t = ramp(s.merge, 0, 1);
        const d = lerp(open.d, shut.d, t);
        return groups.map((words, g) => {
          const a = cellOf(g, open, groups.length, s.k, s.each);
          const b = cellOf(g, shut, groups.length, s.k, 1);
          const c = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
          const order = words[0].slice().sort((p, q) => p - q);
          return {
            c, w: d * (s.k + 0.5), h: d * lerp(s.each + 0.5, 1.5, t), d,
            discs: [].concat(...words.map((word, line) => word.map((item, j) => ({ item, x: c[0] + (lerp(j, order.indexOf(item), t) - (s.k - 1) / 2) * d, y: c[1] + ((s.each - 1) / 2 - line) * d * (1 - t) }))))
          };
        });
      };
      fig.tiles(s => plan(s).map(g => ({ x: g.c[0], y: g.c[1], w: g.w, h: g.h })), { hue: 'muted', fill: 'soft', stroke: false, optional: true });
      fig.custom(ctx => {
        const groups = plan(ctx.state);
        const d = groups[0].d;
        const nodes = ITEMS.map(([, hue], item) => {
          const points = [].concat(...groups.map(g => g.discs.filter(q => q.item === item).map(q => ctx.px([q.x, q.y]))));
          return points.length ? ctx.el('path', { d: dotPath(points), hue, stroke: 'hue', width: d * 0.84, 'stroke-linecap': 'round' }) : null;
        });
        /* Letters appear once a disc is large enough to hold one. */
        if (d >= 15) {
          const seen = new Set();
          groups.forEach(g => g.discs.forEach(q => {
            const key = `${Math.round(q.x)} ${Math.round(q.y)}`;
            if (seen.has(key)) return;
            seen.add(key);
            const p = ctx.px([q.x, q.y]);
            nodes.push(ctx.el('text', { x: p[0], y: p[1] + d * 0.17, 'text-anchor': 'middle', class: 'mf-num', style: `font-size:${(d * 0.5).toFixed(1)}px`, hue: 'paper', fill: 'hue', text: ITEMS[q.item][0] }));
          }));
        }
        return nodes;
      }, { key: true });
    }
  });

  /* ---------- Area as probability ---------- */
  const THROWS = 1000;
  const scatter = remember(seed => { const next = rng(seed, 70); return range(THROWS).map(() => [next(), next()]); });
  const inTarget = (scene, size, x, y) => (scene === 'dart' ? Math.hypot(x - 0.5, y - 0.5) <= size / 2 : Math.abs(x - y) <= size);
  const hitTrail = remember((scene, size, seed) => { let k = 0; return scatter(seed).map(q => { if (inTarget(scene, size, q[0], q[1])) k += 1; return k; }); });
  sheet(w => (w < 480 ? 376 : 360), {
    id: 'prob.geometric',
    title: 'Area as probability',
    tags: ['probability', 'geometry', 'simulation'],
    params: {
      scene: { default: 'dart', options: ['dart', 'meeting'], label: 'Dart on a board, or two people who meet' },
      size: { default: 0.6, min: 0.05, max: 1, step: 0.01, label: 'Diameter of the target, or waiting time as a share of the hour' },
      count: { default: 200, min: 0, max: THROWS, label: 'Random points so far' },
      seed: seedParam
    },
    derive(s) {
      const thrown = Math.floor(s.count + 1e-9);
      const hits = thrown ? hitTrail(s.scene, s.size, s.seed)[thrown - 1] : 0;
      return { thrown, hits, area: s.scene === 'dart' ? Math.PI * s.size * s.size / 4 : 1 - (1 - s.size) * (1 - s.size), share: thrown ? hits / thrown : 0 };
    },
    controls: [
      { type: 'segmented', key: 'scene', label: 'Scene', hideLabel: true, options: [{ value: 'dart', label: 'Dart board' }, { value: 'meeting', label: 'Meeting' }] },
      { type: 'play', key: 'count', label: 'Random points', duration: 12000 },
      newSample()
    ],
    readout: [
      { label: 'Area of the target', value: s => percent(s.area, 1), hue: 'cobalt' },
      { label: 'Hits', value: s => `${s.hits} of ${s.thrown}${s.thrown ? ` = ${percent(s.share, 1)}` : ''}`, hue: 'persimmon' }
    ],
    describe: s => (s.scene === 'dart'
      ? `A square board of area 1 with a round target of diameter ${trim(s.size, 2)}. The target covers ${percent(s.area, 1)} of the board. Of ${s.thrown} random points, ${s.hits} hit it.`
      : `Two people arrive at random times within one hour and each waits ${Math.round(60 * s.size)} minutes. They meet when the point of arrival times lies in the band around the diagonal, which covers ${percent(s.area, 1)} of the square. Of ${s.thrown} random points, ${s.hits} lie in the band.`),
    goals: {
      half: { prompt: 'Resize the target until a random point hits it half of the time.', goal: { state: 'area', near: 0.5, tolerance: 0.01 }, solution: s => ({ size: s.scene === 'dart' ? 0.8 : 0.29 }) },
      'six-hundred': { prompt: 'Throw at least 600 random points.', goal: { state: 'thrown', between: [600, THROWS] }, solution: { count: THROWS } },
      'three-quarters': { prompt: 'Two people arrive at random within an hour. Find a waiting time that gives them a 75% chance to meet.', check: s => s.scene === 'meeting' && Math.abs(s.area - 0.75) <= 0.012, solution: { scene: 'meeting', size: 0.5 } }
    },
    build(fig, page) {
      const board = plot(fig, page, {
        box: ({ w, h, narrow }) => { const side = narrow ? 238 : h - 26; const l = narrow ? (w - side) / 2 : 26; return [l, l + side, h - side - 2, h - 2]; }, x: [0, 1], y: [0, 1]
      });
      const pane = plot(fig, page, {
        box: ({ w, h, narrow }) => (narrow ? [40, w - 6, 24, h - 278] : [h + 62, w - 8, 60, h - 40]), x: [0, THROWS], y: [0, 1]
      });
      const meeting = s => s.scene === 'meeting';
      fig.polygon(s => [[0, 0], [1, 0], [1, 1], [0, 1]].map(q => board.p(q[0], q[1])(s)), { hue: 'muted', fill: 'soft', stroke: false, layer: 'back', optional: true });
      fig.circle(board.p(0.5, 0.5), s => board.X(s.size / 2, s) - board.X(0, s), { hue: 'cobalt', fill: 0.26, stroke: 'hue', width: 2.5, layer: 'fill', key: true, show: s => !meeting(s) });
      fig.polygon(s => [[0, 0], [s.size, 0], [1, 1 - s.size], [1, 1], [1 - s.size, 1], [0, s.size]].map(q => board.p(q[0], q[1])(s)), { hue: 'cobalt', fill: 0.26, stroke: 'hue', width: 2.5, layer: 'fill', key: true, show: meeting });
      fig.custom(ctx => {
        const s = ctx.state;
        const list = scatter(s.seed).slice(0, s.thrown);
        const small = page.narrow ? 0.8 : 1;
        const points = hit => list.filter(q => inTarget(s.scene, s.size, q[0], q[1]) === hit).map(q => ctx.px(board.p(q[0], q[1])(s)));
        return [
          ctx.el('path', { d: dotPath(points(false)), hue: 'muted', stroke: 'hue', width: 4 * small, 'stroke-linecap': 'round', opacity: 0.75 }),
          ctx.el('path', { d: dotPath(points(true)), hue: 'persimmon', stroke: 'hue', width: 6 * small, 'stroke-linecap': 'round' })
        ];
      });
      fig.polygon(s => [[0, 0], [1, 0], [1, 1], [0, 1]].map(q => board.p(q[0], q[1])(s)), { stroke: 'ink', width: 2 });
      board.xAxis({ show: meeting, ticks: [[0, '0'], [0.5, 'A arrives'], [1, '60 min']] });
      board.yAxis({ show: meeting, grid: false, ticks: [[0.5, 'B'], [1, '60']] });
      fig.handle({
        at: s => (meeting(s) ? board.p(1 - s.size, 1)(s) : board.p(0.5 + s.size / 2 * Math.SQRT1_2, 0.5 + s.size / 2 * Math.SQRT1_2)(s)),
        to: (p, s) => ({ size: meeting(s) ? 1 - board.x(p[0], s) : 2 * Math.hypot(board.x(p[0], s) - 0.5, board.y(p[1], s) - 0.5) }),
        key: 'size', snap: 0.01, step: 0.01, hue: 'cobalt', name: 'Size of the target', valueText: s => (meeting(s) ? `wait ${Math.round(60 * s.size)} minutes` : `diameter ${trim(s.size, 2)}`)
      });

      pane.yAxis({ ticks: [[0, '0%'], [0.5, '50%'], [1, '100%']] });
      pane.xAxis({ ticks: page.narrow ? [[0, '0'], [500, '500'], [1000, '1000']] : [[0, '0'], [250, '250'], [500, '500'], [750, '750'], [1000, '1000']] });
      fig.segment(s => pane.p(0, s.area)(s), s => pane.p(THROWS, s.area)(s), { hue: 'cobalt', width: 2, dash: '6 5' });
      fig.polyline(s => {
        const trail = hitTrail(s.scene, s.size, s.seed);
        const step = Math.max(1, Math.floor(s.thrown / 160));
        const out = [];
        for (let i = 1; i <= s.thrown; i += step) out.push(pane.p(i, trail[i - 1] / i)(s));
        if (s.thrown > 1) out.push(pane.p(s.thrown, s.share)(s));
        return out;
      }, { hue: 'persimmon', width: 2.75 });
      fig.point(s => pane.p(s.thrown, s.share)(s), { hue: 'persimmon', r: 5, show: s => s.thrown > 0 });
      fig.label(s => [pane.box(s)[0], pane.box(s)[3]], 'share of hits', { text: true, prefer: 'ne', pin: true, r: 7, size: 'sm', hue: 'persimmon', show: () => !page.narrow });
    }
  });

  /* ---------- Expected value as a balance point ---------- */
  const SPINS = 300;
  const spinList = remember(seed => { const next = rng(seed, 80); return range(SPINS).map(() => next()); });
  const PRIZE_HUES = ['muted', 'cobalt', 'persimmon'];
  sheet(w => (w < 480 ? 366 : 272), {
    id: 'prob.expected-value',
    title: 'The fair price of a game',
    tags: ['probability', 'expectation', 'simulation'],
    params: {
      low: { default: 0, min: 0, max: 20, step: 1, label: 'Lowest payout' },
      mid: { default: 5, min: 0, max: 20, step: 1, label: 'Middle payout' },
      top: { default: 20, min: 0, max: 20, step: 1, label: 'Top payout' },
      cut1: { default: 0.5, min: 0.05, max: 0.9, step: 0.05, label: 'Chance of the lowest payout' },
      cut2: { default: 0.8, min: 0.1, max: 0.95, step: 0.05, label: 'Chance of at most the middle payout' },
      price: { default: 9, min: 0, max: 20, step: 0.1, label: 'Price of one spin' },
      spins: { default: 0, min: 0, max: SPINS, label: 'Spins so far' },
      seed: seedParam
    },
    derive(s) {
      /* A card can set one division past the other. The second one then gives way, so no chance is negative. */
      const split = Math.max(s.cut2, s.cut1 + 0.05);
      const chances = [s.cut1, split - s.cut1, 1 - split];
      const pays = [s.low, s.mid, s.top];
      const count = Math.floor(s.spins + 1e-9);
      const won = u => (u < s.cut1 ? 0 : u < split ? 1 : 2);
      const list = spinList(s.seed).slice(0, count);
      return { split, chances, pays, count, expected: sum(chances.map((p, i) => p * pays[i])), average: count ? sum(list.map(u => pays[won(u)])) / count : 0, last: count ? won(list[count - 1]) : -1, topChance: 1 - split };
    },
    controls: [
      { type: 'play', key: 'spins', label: 'Spin', duration: 24000 },
      newSample(),
      { type: 'slider', key: 'top', label: 'Top prize', hue: 'persimmon' }
    ],
    readout: [
      { label: 'Expected payout', value: s => `$${s.chances.map((p, i) => trim(p * s.pays[i], 2)).join(' + ')} = ${trim(s.expected, 2)}$` },
      { label: 'Price', value: s => trim(s.price, 1) },
      { label: 'Average', value: s => `${s.average.toFixed(2)} after ${s.count}`, hue: 'teal', show: s => s.count > 0 }
    ],
    describe: s => `A spinner pays ${s.low}, ${s.mid}, or ${s.top} with chances ${s.chances.map(p => percent(p)).join(', ')}. The payouts hang on a beam as weights in proportion to their chances. The beam balances at the expected payout ${trim(s.expected, 2)}. The support stands at the price ${trim(s.price, 1)}, so the game ${Math.abs(s.price - s.expected) <= 0.1 ? 'is fair' : s.price > s.expected ? 'costs more than it pays on average' : 'pays more than it costs on average'}.${s.count ? ` After ${s.count} spins the average payout is ${s.average.toFixed(2)}.` : ''}`,
    goals: {
      fair: { prompt: 'Set the price so that the beam balances.', check: s => Math.abs(s.price - s.expected) <= 0.1, solution: s => ({ price: tidy(s.expected, 0.01) }) },
      'hundred-spins': { prompt: 'Spin at least 100 times and compare the average with the expected payout.', goal: { state: 'count', between: [100, SPINS] }, solution: { spins: SPINS } },
      'expected-ten': { prompt: 'Change the spinner until the expected payout is 10.', goal: { state: 'expected', near: 10, tolerance: 0.051 }, solution: SOLVE.expectedTen }
    },
    build(fig, page) {
      const R = () => (page.narrow ? 74 : 104);
      const hub = () => (page.narrow ? [page.w / 2, page.h - R() - 14] : [R() + 14, page.h / 2]);
      const angle = u => Math.PI / 2 - 2 * Math.PI * u;
      const rim = (u, k = 1) => { const [x, y] = hub(); return [x + k * R() * Math.cos(angle(u)), y + k * R() * Math.sin(angle(u))]; };
      const cuts = fig.follow(s => [0, s.cut1, s.split, 1], 'snap');
      [0, 1, 2].forEach(i => fig.polygon(() => {
        const [a, b] = [cuts()[i], cuts()[i + 1]];
        const n = Math.max(2, Math.ceil((b - a) * 60));
        return [hub()].concat(range(n + 1).map(k => rim(lerp(a, b, k / n))));
      }, { hue: PRIZE_HUES[i], fill: s => (s.last === i ? 0.85 : i ? 0.5 : 0.22), stroke: 'paper', width: 2.5 }));
      fig.circle(() => hub(), () => R(), { stroke: 'ink', width: 2.5 });
      [0, 1, 2].forEach(i => fig.label(() => rim((cuts()[i] + cuts()[i + 1]) / 2, 0.68), s => String(s.pays[i]), { prefer: 'c', pin: true, show: s => s.chances[i] > 0.06 }));
      /* The needle always turns forward: one full turn or more for each spin. */
      const needle = fig.follow(s => (s.count ? s.count + spinList(s.seed)[s.count - 1] : 0.04), { stiffness: 70, damping: 15 });
      fig.vector(() => hub(), () => rim(needle() % 1, 0.86), { hue: 'ink', width: 3.5 });
      fig.point(() => hub(), { r: 7 });
      const cutKnob = (key, name) => fig.handle({
        at: s => rim(key === 'cut1' ? s.cut1 : s.split),
        to: (p, s) => {
          const [x, y] = hub();
          let u = (Math.PI / 2 - Math.atan2(p[1] - y, p[0] - x)) / (2 * Math.PI);
          u = Math.round((u - Math.floor(u)) * 20) / 20;
          return { [key]: key === 'cut1' ? clamp(u, 0.05, s.split - 0.05) : clamp(u, s.cut1 + 0.05, 0.95) };
        },
        key, snap: 0.05, step: 0.05, hue: 'ink', name, valueText: s => `chances ${s.chances.map(p => percent(p)).join(', ')}`
      });
      cutKnob('cut1', 'First division of the spinner');
      cutKnob('cut2', 'Second division of the spinner');
      fig.on('change', s => {
        if (s.cut2 < s.cut1 + 0.0499) fig.set(s.cut1 > 0.89 ? { cut1: 0.9, cut2: 0.95 } : { cut2: s.cut1 + 0.05 }, { source: 'learner' });
      });

      const left = () => (page.narrow ? 14 : 2 * R() + 72);
      const X = v => left() + v / 20 * (page.w - 16 - left());
      const beam = () => (page.narrow ? 82 : 118);
      const weights = fig.follow(s => s.pays.concat(s.chances), 'snap');
      const support = fig.follow(s => s.price, 'snap');
      const tilt = fig.follow(s => clamp((s.price - s.expected) * 0.045, -0.12, 0.12), 'pop');
      const turn = p => { const [c, q] = [Math.cos(tilt()), Math.sin(tilt())]; const o = [X(support()), beam()]; return [o[0] + (p[0] - o[0]) * c - (p[1] - o[1]) * q, o[1] + (p[0] - o[0]) * q + (p[1] - o[1]) * c]; };
      const size = i => (page.narrow ? 25 : 38) * Math.sqrt(Math.max(0, weights()[3 + i]));
      const seat = i => turn([X(weights()[i]), beam() + 3 + size(i)]);
      fig.segment(() => turn([X(-0.6), beam()]), () => turn([X(20.6), beam()]), { stroke: 'ink', width: 5 });
      [0, 1, 2].forEach(i => fig.circle(() => seat(i), () => size(i), { hue: PRIZE_HUES[i], fill: 'solid', stroke: false, key: true }));
      [0, 1, 2].forEach(i => fig.label(() => { const q = seat(i); return [q[0], q[1] + size(i)]; }, s => percent(s.chances[i]), { text: true, prefer: 'n', r: 3, size: 'sm', hue: i ? PRIZE_HUES[i] : undefined, optional: true }));
      fig.polygon(() => { const x = X(support()); return [[x, beam() - 3], [x - 12, beam() - 26], [x + 12, beam() - 26]]; }, { fill: 'ink', stroke: 'ink', width: 3 });
      fig.handle({ at: () => [X(support()), beam() - 26], to: p => ({ price: (p[0] - left()) / (page.w - 16 - left()) * 20 }), key: 'price', snap: 0.1, step: 0.1, axis: 'x', hue: 'ink', name: 'Price of one spin', valueText: s => `price ${trim(s.price, 1)}` });
      fig.label(() => [X(support()), beam() - 26], s => `price ${trim(s.price, 1)}`, { text: true, prefer: s => (s.price <= 13 ? 'e' : 'w'), pin: true, r: 19, size: 'sm' });
      const floor = () => (page.narrow ? 24 : 40);
      const P = plot(fig, page, { box: () => [X(0), X(20), floor(), page.h], x: [0, 20], y: [0, 1] });
      P.xAxis({ ticks: range(page.narrow ? 5 : 11).map(i => { const v = i * (page.narrow ? 5 : 2); return [v, String(v)]; }) });
      const drift = fig.follow(s => s.average, 'glide');
      fig.polygon(() => { const x = X(drift()); return [[x, floor() + 1], [x - 7, floor() + 13], [x + 7, floor() + 13]]; }, { hue: 'teal', fill: 'solid', stroke: 'paper', width: 1.5, show: s => s.count > 0 });
    }
  });

  /* ---------- Charts to read ---------- */
  sheet(w => (w < 480 ? 300 : 340), {
    id: 'prob.data-chart',
    title: 'Read the chart',
    tags: ['statistics', 'data', 'gre'],
    params: {
      kind: { default: 'bars', options: ['bars', 'lines', 'stacked', 'shares'], label: 'Kind of chart' },
      labels: { default: ['2019', '2020', '2021', '2022', '2023'], label: 'Column names' },
      a: { default: [10, 14, 26, 32, 38], label: 'First series' },
      b: { default: [40, 54, 38, 30, 24], label: 'Second series; an empty list leaves it out' },
      names: { default: ['Online', 'In person'], label: 'Series names' },
      unit: { default: 'thousand visits', label: 'Unit of the values' },
      pick: { default: 0, min: 0, max: 11, step: 1, discrete: true, label: 'Column marked by the reader, counting from 0' },
      values: { default: 'picked', options: ['picked', 'all', 'none'], label: 'Which columns show their numbers' }
    },
    derive(s) {
      const at = clamp(Math.round(s.pick), 0, s.labels.length - 1);
      const two = s.b.length > 0;
      const totals = s.a.map((v, i) => v + (two ? s.b[i] : 0));
      const jumps = s.a.map((v, i) => (i ? v - s.a[i - 1] : -Infinity));
      return { at, two, totals, first: s.a[at], second: two ? s.b[at] : 0, total: totals[at], share: s.a[at] / totals[at], largest: totals.indexOf(Math.max(...totals)), jump: jumps.indexOf(Math.max(...jumps)), lead: two ? s.a.findIndex((v, i) => v > s.b[i]) : -1 };
    },
    controls: [{ type: 'segmented', key: 'kind', label: 'Chart', hideLabel: true, options: [{ value: 'bars', label: 'Bars' }, { value: 'lines', label: 'Lines' }, { value: 'stacked', label: 'Stacked' }, { value: 'shares', label: 'Shares' }] }],
    readout: [
      { label: 'Column', value: s => s.labels[s.at] },
      { label: 'Total', value: s => trim(s.total, 2), show: s => s.two },
      { label: 'Share of the first series', value: s => percent(s.share, 1), hue: 'cobalt', show: s => s.two }
    ],
    describe: s => `A ${{ bars: 'bar chart', lines: 'line chart', stacked: 'stacked bar chart', shares: 'chart of shares' }[s.kind]} in ${s.unit}. ${s.labels.map((name, i) => `${name}: ${s.names[0]} ${s.a[i]}${s.two ? `, ${s.names[1]} ${s.b[i]}` : ''}`).join('. ')}. The marked column is ${s.labels[s.at]}.`,
    goals: {
      'largest-total': { prompt: 'Mark the column with the largest total.', check: s => s.at === s.largest, solution: s => ({ pick: s.largest }) },
      'biggest-jump': { prompt: 'Mark the column where the first series grew most since the column before.', check: s => s.at === s.jump, solution: s => ({ pick: s.jump }) },
      'first-lead': { prompt: 'Mark the first column where the first series is ahead of the second.', check: s => s.at === s.lead, solution: s => ({ pick: Math.max(0, s.lead) }) }
    },
    build(fig, page) {
      const count = fig.target.labels.length;
      const stackT = fig.follow(s => (s.kind === 'stacked' || s.kind === 'shares' ? 1 : 0), 'glide');
      const shareT = fig.follow(s => (s.kind === 'shares' ? 1 : 0), 'glide');
      const lineT = fig.follow(s => (s.kind === 'lines' ? 1 : 0), 'glide');
      const top = s => { const peak = s.kind === 'stacked' ? Math.max(...s.totals) : Math.max(...s.a, ...(s.two ? s.b : [])); const step = root.MathFig.niceStep(peak / 4); return s.kind === 'shares' ? 100 : Math.ceil(peak / step + 0.25) * step; };
      const ceiling = fig.follow(top, 'glide');
      const P = plot(fig, page, { box: ({ w, h }) => [40, w - 2, 26, h - 58], x: [-0.5, count - 0.5], y: () => [0, ceiling()] });
      fig.rect(s => [P.X(s.at - 0.5, s) + 2, 26], s => P.X(1, s) - P.X(0, s) - 4, s => P.box(s)[3] - 26, { hue: 'marigold', fill: 0.2, stroke: false, round: 6, layer: 'back', optional: true });
      P.yAxis({ gap: 38, ticks: s => (s.kind === 'shares' ? [0, 25, 50, 75, 100].map(v => [v, `${v}%`]) : null) });
      P.xAxis({ marks: false, ticks: s => s.labels.map((name, i) => [i, name]) });
      /* The two series as bars that slide from side by side to stacked, and to shares of 100. */
      const scale = (s, i) => lerp(1, 100 / s.totals[i], shareT());
      const width = s => (s.two ? lerp(0.36, 0.56, stackT()) : 0.56);
      const shift = s => (s.two ? 0.19 * (1 - stackT()) : 0);
      const lift = (s, i) => s.a[i] * scale(s, i) * stackT();
      P.bars(s => s.a.map((v, i) => ({ x: i - shift(s), y: v * scale(s, i), w: width(s) })), { hue: 'cobalt', gap: 0, round: 3, key: true, opacity: () => 1 - clamp(lineT(), 0, 1) });
      P.bars(s => (s.two ? s.b.map((v, i) => ({ x: i + shift(s), base: lift(s, i), y: lift(s, i) + v * scale(s, i), w: width(s) })) : []), { hue: 'persimmon', gap: 0, round: 3, key: true, opacity: () => 1 - clamp(lineT(), 0, 1) });
      const line = (key, hue) => {
        const visible = s => s.kind === 'lines' && s[key].length > 0;
        fig.polyline(s => s[key].map((v, i) => P.p(i, v)(s)), { hue, width: 3, show: visible });
        fig.dots(s => (visible(s) ? s[key].map((v, i) => ({ x: P.X(i, s), y: P.Y(v, s), r: i === s.at ? 7 : 4.5 })) : []), { hue, stroke: 'paper', width: 2 });
      };
      line('a', 'cobalt');
      line('b', 'persimmon');
      range(count).forEach(i => {
        const seen = s => s.values === 'all' || (s.values === 'picked' && i === s.at);
        const text = (v, s) => (s.kind === 'shares' ? percent(v / s.totals[i]) : trim(v, 2));
        const at = (first, s) => {
          const v = first ? s.a[i] : s.b[i] || 0;
          if (s.kind === 'stacked' || s.kind === 'shares') return [P.X(i, s), P.Y((first ? 0 : lift(s, i)) + v * scale(s, i) / 2, s)];
          return [P.X(s.kind === 'bars' ? i + (first ? -1 : 1) * shift(s) : i, s), P.Y(v, s)];
        };
        const inside = s => s.kind === 'stacked' || s.kind === 'shares';
        [[true, 'cobalt'], [false, 'persimmon']].forEach(([first, hue]) => {
          fig.label(s => at(first, s), s => text((first ? s.a[i] : s.b[i]) || 0, s), { text: true, prefer: 'c', pin: true, size: 'sm', hue: 'paper', show: s => (first || s.two) && seen(s) && inside(s) });
          fig.label(s => at(first, s), s => text((first ? s.a[i] : s.b[i]) || 0, s), { text: true, prefer: 'n', r: 5, size: 'sm', hue, show: s => (first || s.two) && seen(s) && !inside(s) });
        });
      });
      fig.label(() => [38, page.h - 40], s => s.names[0], { text: true, prefer: 'e', pin: true, r: 2, size: 'sm', hue: 'cobalt' });
      fig.label(() => [page.narrow ? 100 : 108, page.h - 40], s => s.names[1] || '', { text: true, prefer: 'e', pin: true, r: 2, size: 'sm', hue: 'persimmon', show: s => s.two });
      fig.label(() => [page.w, page.h - 40], s => (s.kind === 'shares' ? 'share of the total' : s.unit), { text: true, prefer: 'w', pin: true, r: 2, size: 'sm' });
      const mark = fig.follow(s => s.at, 'snap');
      fig.handle({ at: s => [P.X(mark(), s), page.h - 12], to: (p, s) => ({ pick: clamp(Math.round(P.x(p[0], s)), 0, count - 1) }), key: 'pick', snap: 1, step: 1, axis: 'x', hue: 'marigold', name: 'Marked column', valueText: s => s.labels[s.at] });
      fig.on('change', s => { if (s.pick > count - 1) fig.set({ pick: count - 1 }, { source: 'learner' }); });
    }
  });

  /* ---------- Area on one graph, height on the next ---------- */
  const LAWS = {
    uniform: { pdf: x => (x >= 1 && x <= 5 ? 0.25 : 0), cdf: x => clamp((x - 1) / 4, 0, 1), inverse: p => 1 + 4 * p, top: 0.32 },
    exponential: { pdf: x => (x < 0 ? 0 : Math.exp(-x / 1.5) / 1.5), cdf: x => (x < 0 ? 0 : 1 - Math.exp(-x / 1.5)), inverse: p => -1.5 * Math.log(1 - p), top: 0.72 },
    normal: { pdf: x => normPdf(x - 3), cdf: x => normCdf(x - 3), inverse: p => 3 + normInv(p), top: 0.45 }
  };
  const LAW_NAMES = Object.keys(LAWS);
  sheet(w => (w < 480 ? 366 : 410), {
    id: 'prob.density-cdf',
    title: 'Area becomes height',
    tags: ['probability', 'distribution', 'calculus'],
    params: {
      law: { default: 'normal', options: LAW_NAMES, label: 'Distribution' },
      x: { default: 2.2, min: 0, max: 6, step: 0.05, label: 'Value on the axis' }
    },
    derive: s => ({ area: LAWS[s.law].cdf(s.x), density: LAWS[s.law].pdf(s.x) }),
    controls: [{ type: 'segmented', key: 'law', label: 'Distribution', hideLabel: true, options: [{ value: 'uniform', label: 'Uniform' }, { value: 'exponential', label: 'Exponential' }, { value: 'normal', label: 'Normal' }] }],
    readout: [
      { label: 'Area = height', value: s => `$P(X \\le ${trim(s.x, 2)}) = ${s.area.toFixed(3)}$`, hue: 'persimmon' },
      { label: 'Slope below = density above', value: s => s.density.toFixed(3) }
    ],
    describe: s => `Two graphs on one axis from 0 to 6. Above, the ${s.law} density with the area to the left of ${trim(s.x, 2)} shaded. Below, the cumulative curve. Its height at ${trim(s.x, 2)} equals the shaded area, ${s.area.toFixed(3)}. Its slope there equals the density, ${s.density.toFixed(3)}.`,
    goals: {
      median: { prompt: 'Find the median: half of the area on each side.', goal: { state: 'area', near: 0.5, tolerance: 0.011 }, solution: s => ({ x: tidy(LAWS[s.law].inverse(0.5), 0.01) }) },
      'ninetieth': { prompt: 'Find the 90th percentile.', goal: { state: 'area', near: 0.9, tolerance: 0.008 }, solution: s => ({ x: tidy(LAWS[s.law].inverse(0.9), 0.01) }) },
      steepest: { prompt: 'For the normal curve, find where the cumulative curve is steepest.', check: s => s.law === 'normal' && Math.abs(s.x - 3) < 0.076, solution: { law: 'normal', x: 3 } }
    },
    build(fig, page) {
      const mix = fig.follow(s => LAW_NAMES.map(name => (name === s.law ? 1 : 0)), 'glide');
      const blend = (key, x) => { const w = mix(); let t = 0; LAW_NAMES.forEach((name, i) => { if (w[i] !== 0) t += w[i] * (typeof LAWS[name][key] === 'function' ? LAWS[name][key](x) : LAWS[name][key]); }); return t; };
      const [l, r] = [44, 8];
      const split = () => page.h * 0.53;
      const up = plot(fig, page, { box: ({ w, h }) => [l, w - r, split() + 26, h - 4], x: [0, 6], y: () => [0, blend('top')] });
      const low = plot(fig, page, { box: ({ w }) => [l, w - r, 26, split() - 26], x: [0, 6], y: [0, 1] });
      /* Once the uniform law has settled, its shading starts exactly at the edges of the box. */
      const support = s => (s.law === 'uniform' && mix()[0] === 1 ? [1.001, 4.999] : [0, 6]);
      up.area(x => blend('pdf', x), 0, support, { hue: 'cobalt', fill: 0.12 });
      up.area(x => blend('pdf', x), 0, s => [support(s)[0], clamp(s.x, ...support(s))], { hue: 'persimmon', fill: 0.42, key: true });
      up.curve(x => blend('pdf', x), { hue: 'cobalt', width: 2.75 });
      up.xAxis({ whole: true });
      low.yAxis({ away: 18, ticks: [[0, '0'], [0.5, '0.5'], [1, '1']] });
      low.xAxis({ whole: true });
      low.curve(x => blend('cdf', x), { hue: 'cobalt', width: 2.75 });
      const height = s => blend('cdf', s.x);
      fig.segment(s => up.p(s.x, 0)(s), s => low.p(s.x, height(s))(s), { hue: 'persimmon', width: 1.75, dash: '4 5' });
      fig.segment(s => low.p(s.x, 0)(s), s => low.p(s.x, height(s))(s), { hue: 'persimmon', width: 6, key: true });
      fig.segment(s => low.p(0, height(s))(s), s => low.p(s.x, height(s))(s), { hue: 'persimmon', width: 1.75, dash: '4 5' });
      fig.point(s => low.p(s.x, height(s))(s), { hue: 'persimmon', r: 6.5 });
      fig.segment(s => up.p(s.x, 0)(s), s => up.p(s.x, blend('pdf', s.x))(s), { hue: 'persimmon', width: 2.5 });
      fig.handle({ at: s => up.p(s.x, blend('pdf', s.x))(s), to: (p, s) => ({ x: up.x(p[0], s) }), key: 'x', snap: 0.05, step: 0.05, axis: 'x', hue: 'persimmon', name: 'Value on the axis', valueText: s => `${trim(s.x, 2)}, area ${s.area.toFixed(3)}` });
      fig.handle({
        at: s => low.p(0, height(s))(s), to: (p, s) => ({ x: clamp(LAWS[s.law].inverse(clamp(low.y(p[1], s), 0.0005, 0.9995)), 0, 6) }), axis: 'y', step: 5,
        hue: 'persimmon', name: 'Probability', valueText: s => `probability ${s.area.toFixed(3)}`
      });
      [['normal', 'nw', x => Math.min(x, 3) * 0.86], ['uniform', 'n', x => (1 + clamp(x, 1.4, 5)) / 2], ['exponential', 'ne', x => clamp(x * 0.5, 0.2, 1.4)]].forEach(([law, prefer, where]) =>
        fig.label(s => up.p(where(s.x), blend('pdf', where(s.x)))(s), s => percent(s.area, 1), { text: true, prefer, r: 10, hue: 'persimmon', optional: true, show: s => s.law === law }));
      fig.label(s => low.p(s.x, height(s) / 2)(s), s => s.area.toFixed(3), { text: true, prefer: 'e', r: 9, hue: 'persimmon', optional: true });
      fig.label(() => [page.w - r, page.h - 14], 'density', { text: true, prefer: 'w', pin: true, r: 0, size: 'sm', hue: 'cobalt', show: s => s.law !== 'uniform' || !page.narrow });
    }
  });

  /* ---------- Joint table ---------- */
  const ROWS = [0.3, 0.4, 0.3];
  const COLS = [0.25, 0.4, 0.35];
  /* Moves probability between the corners, which changes the dependence and keeps every row and column total. */
  function jointCells(s) {
    if (s.table && s.table.length === 9) { const total = sum(s.table); return s.table.map(v => v / total); }
    const move = s.dep * 0.075;
    return [].concat(...ROWS.map((r, i) => COLS.map((c, j) => r * c + (i === 1 || j === 1 ? 0 : i === j ? move : -move))));
  }
  sheet(w => (w < 480 ? 330 : 350), {
    id: 'prob.joint-table',
    title: 'Two variables in one table',
    tags: ['probability', 'joint', 'conditional', 'independence'],
    params: {
      dep: { default: 0.8, min: -1, max: 1, step: 0.1, label: 'Dependence' },
      given: { default: 'row', options: ['none', 'row', 'column'], label: 'Condition on a row, a column, or nothing' },
      at: { default: 0, min: 0, max: 2, step: 1, discrete: true, label: 'Chosen row or column, counting from 0' },
      table: { default: [], label: 'Nine probabilities, row by row, instead of the slider' }
    },
    derive(s) {
      const cells = jointCells(s);
      const rows = range(3).map(i => cells[3 * i] + cells[3 * i + 1] + cells[3 * i + 2]);
      const cols = range(3).map(j => cells[j] + cells[3 + j] + cells[6 + j]);
      const slice = range(3).map(k => (s.given === 'column' ? cells[3 * k + s.at] / cols[s.at] : cells[3 * s.at + k] / rows[s.at]));
      return { cells, rows, cols, slice, gap: Math.max(...cells.map((v, i) => Math.abs(v - rows[Math.floor(i / 3)] * cols[i % 3]))), chance: slice[0] };
    },
    controls: [
      { type: 'segmented', key: 'given', label: 'Look at', options: [{ value: 'none', label: 'Totals' }, { value: 'row', label: 'One row' }, { value: 'column', label: 'One column' }] },
      { type: 'slider', key: 'dep', label: 'Dependence', format: v => show(v, 1), show: s => s.table.length !== 9 }
    ],
    readout: [
      { label: 'Slice', value: s => (s.given === 'row' ? `$P(X \\mid Y = ${s.at + 1})$` : `$P(Y \\mid X = ${s.at + 1})$`), hue: 'persimmon', show: s => s.given !== 'none' },
      { label: 'Largest gap from row total × column total', value: s => trim(s.gap, 3) },
      { label: 'Independent', value: s => (s.gap < 0.0015 ? 'yes' : 'no') }
    ],
    describe: s => `A table of joint probabilities for X with values 1 to 3 across and Y with values 1 to 3 down. ${range(3).map(i => `Row ${i + 1}: ${range(3).map(j => trim(s.cells[3 * i + j], 3)).join(', ')}`).join('. ')}. Row totals ${s.rows.map(v => trim(v, 3)).join(', ')}; column totals ${s.cols.map(v => trim(v, 3)).join(', ')}.${s.given === 'none' ? '' : ` Within ${s.given} ${s.at + 1} the shares are ${s.slice.map(v => trim(v, 3)).join(', ')}.`} The variables are ${s.gap < 0.0015 ? 'independent' : 'dependent'}.`,
    goals: {
      independent: { prompt: 'Make $X$ and $Y$ independent, so that every slice matches the totals.', goal: { state: 'gap', between: [0, 0.0015] }, solution: { dep: 0 } },
      impossible: { prompt: 'Make one combination impossible and keep all totals.', check: s => Math.min(...s.cells) < 0.0005, solution: { dep: 1 } },
      'third-row': { prompt: 'Look at the slice for $Y = 3$.', check: s => s.given === 'row' && s.at === 2, solution: { given: 'row', at: 2 } }
    },
    build(fig, page) {
      const side = () => (page.narrow ? 62 : 84);
      const rise = () => (page.narrow ? 60 : 70);
      const bar = () => (page.narrow ? 66 : 84);
      const left = () => (page.w - 3 * side() - bar() - 10) / 2 + (page.narrow ? 22 : 12);
      const bottom = 26;
      const top = () => bottom + 3 * rise();
      const cx = j => left() + (j + 0.5) * side();
      const cy = i => top() - (i + 0.5) * rise();
      const live = fig.follow(s => s.cells.concat(s.rows, s.cols, s.slice), 'snap');
      const lit = (s, i, j) => s.given === 'none' || (s.given === 'row' ? i : j) === s.at;
      fig.tiles(s => range(9).map(k => {
        const [i, j] = [Math.floor(k / 3), k % 3];
        return { x: cx(j), y: cy(i), w: side() - 5, h: rise() - 5, hue: 'cobalt', fill: 0.06 + 2.6 * Math.max(0, live()[k]), stroke: lit(s, i, j) && s.given !== 'none' ? 'persimmon' : false, line: 2.5, opacity: lit(s, i, j) ? 1 : 0.4 };
      }), { key: true });
      range(9).forEach(k => fig.label(() => [cx(k % 3), cy(Math.floor(k / 3))], s => trim(s.cells[k], 4), { text: true, prefer: 'c', pin: true, size: page.narrow ? 'sm' : undefined }));
      /* Totals as soft bars above and beside the table; the chosen slice, rescaled to total 1, stands in front of them. */
      const full = () => bar() / 0.72;
      fig.bars(s => range(3).map(j => ({ x: cx(j), base: top() + 6, y: top() + 6 + live()[12 + j] * full(), width: side() - 5 })), { hue: 'cobalt', fill: 0.3, gap: 0, round: 4 });
      fig.tiles(() => range(3).map(i => { const w = live()[9 + i] * full(); return { x: left() + 3 * side() + 6 + w / 2, y: cy(i), w, h: rise() - 5 }; }), { hue: 'cobalt', fill: 0.3, stroke: false });
      fig.bars(s => (s.given === 'row' ? range(3).map(j => ({ x: cx(j), base: top() + 6, y: top() + 6 + live()[15 + j] * full(), width: side() * 0.36 })) : []), { hue: 'persimmon', gap: 0, round: 4 });
      fig.tiles(s => (s.given === 'column' ? range(3).map(i => { const w = live()[15 + i] * full(); return { x: left() + 3 * side() + 6 + w / 2, y: cy(i), w, h: rise() * 0.36 }; }) : []), { hue: 'persimmon', stroke: false });
      range(3).forEach(j => {
        const tall = s => top() + 6 + Math.max(live()[12 + j], s.given === 'row' ? live()[15 + j] : 0) * full();
        fig.label(s => [cx(j), tall(s)], s => trim(s.given === 'row' ? s.slice[j] : s.cols[j], 2), { text: true, prefer: 'n', pin: true, r: 2, size: 'sm', hue: s => (s.given === 'row' ? 'persimmon' : 'cobalt') });
        const wide = s => left() + 3 * side() + 6 + Math.max(live()[9 + j], s.given === 'column' ? live()[15 + j] : 0) * full();
        fig.label(s => [wide(s), cy(j)], s => trim(s.given === 'column' ? s.slice[j] : s.rows[j], 2), { text: true, prefer: 'e', pin: true, r: 4, size: 'sm', hue: s => (s.given === 'column' ? 'persimmon' : 'cobalt') });
        fig.label(() => [cx(j), 12], String(j + 1), { prefer: 'c', pin: true, size: 'sm', show: s => !(s.given === 'column' && s.at === j) });
        fig.label(() => [left() - 6, cy(j)], String(j + 1), { prefer: 'w', pin: true, r: 8, size: 'sm', show: s => !(s.given === 'row' && s.at === j) });
      });
      fig.label(() => [left() - 22, top() + 12], 'Y', { prefer: 'c', pin: true, size: 'sm' });
      fig.label(() => [left() - 22, 12], 'X', { prefer: 'c', pin: true, size: 'sm' });
      const where = fig.follow(s => s.at, 'snap');
      fig.handle({ at: () => [left() - 22, top() - (where() + 0.5) * rise()], to: p => ({ at: clamp(Math.round((top() - p[1]) / rise() - 0.5), 0, 2) }), axis: 'y', snap: q => q, step: 62, hue: 'persimmon', name: 'Chosen row', valueText: s => `Y = ${s.at + 1}`, show: s => s.given === 'row' });
      fig.handle({ at: () => [left() + (where() + 0.5) * side(), 10], to: p => ({ at: clamp(Math.round((p[0] - left()) / side() - 0.5), 0, 2) }), axis: 'x', snap: q => q, step: 62, hue: 'persimmon', name: 'Chosen column', valueText: s => `X = ${s.at + 1}`, show: s => s.given === 'column' });
    }
  });

  /* ---------- Two samples and the t curve ---------- */
  const BASE = 50;
  /* Both samples and their t statistic. */
  function twoGroups(s) {
    const a = noise(s.seed, 90, 40).slice(0, s.n).map(z => BASE + s.sd * z);
    const b = noise(s.seed, 91, 40).slice(0, s.n).map(z => BASE + s.shift + s.sd * z);
    const r = pooledT(a, b);
    return { a, b, meanA: mean(a), meanB: mean(b), difference: r.difference, error: r.error, df: r.df, t: r.t, pValue: r.p };
  }
  sheet(w => (w < 480 ? 356 : 392), {
    id: 'prob.t-compare',
    title: 'Is the difference real?',
    tags: ['statistics', 'hypothesis', 't-test'],
    params: {
      shift: { default: 5, min: -16, max: 20, step: 0.5, label: 'True difference between the groups' },
      sd: { default: 8, min: 2, max: 14, step: 0.5, label: 'Spread inside each group' },
      n: { default: 8, min: 2, max: 40, step: 1, discrete: true, label: 'Values in each group' },
      seed: seedParam
    },
    derive: twoGroups,
    controls: [
      { type: 'slider', key: 'n', label: 'Group size' },
      { type: 'slider', key: 'sd', label: 'Spread' },
      newSample()
    ],
    readout: [
      { label: 'Difference', value: s => show(s.difference, 1) },
      { label: 'Standard error', value: s => s.error.toFixed(2) },
      { label: '$t$', value: s => show(s.t, 2), hue: 'persimmon' },
      { label: '$p$', value: s => small(s.pValue), hue: 'persimmon' }
    ],
    describe: s => `Two groups of ${s.n} values with means ${s.meanA.toFixed(1)} and ${s.meanB.toFixed(1)}. The difference ${show(s.difference, 1)} divided by its standard error ${s.error.toFixed(2)} gives t = ${show(s.t, 2)}. On the t curve with ${s.df} degrees of freedom the two shaded tails have total area p = ${small(s.pValue)}.`,
    goals: {
      'below-five': { prompt: 'Drag the mean of group B until $p$ falls below 0.05.', goal: { state: 'pValue', between: [0, 0.05] }, solution: SOLVE.groupsApart },
      'more-data': { prompt: 'Keep a difference of at most 6 and reach $p < 0.05$ with at least 20 values per group.', check: s => Math.abs(s.difference) <= 6 && s.n >= 20 && s.pValue < 0.05, solution: SOLVE.moreData },
      'heavy-tails': { prompt: 'Make the samples so small that the $t$ curve is clearly wider than the normal curve.', check: s => s.df <= 4, solution: { n: 2 } }
    },
    build(fig, page) {
      const split = () => (page.narrow ? 200 : 214);
      const up = plot(fig, page, { box: ({ w, h }) => [22, w - 6, split() + 26, h - 4], x: [16, 104], y: [0, 1] });
      const LIMIT = 5.4;
      const low = plot(fig, page, { box: ({ w }) => [6, w - 6, 26, split() - 22], x: [-LIMIT, LIMIT], y: [0, 0.4] });
      up.xAxis();
      const rows = [['a', 'cobalt', 0.74, 'A'], ['b', 'persimmon', 0.27, 'B']];
      const values = fig.follow(s => s.a.concat(s.b), 'snap');
      const means = [fig.follow(s => s.meanA, 'snap'), fig.follow(s => s.meanB, 'snap')];
      rows.forEach(([key, hue, y, name], k) => {
        fig.segment(up.p(16, y), up.p(104, y), { stroke: 'grid', width: 1.5, layer: 'grid' });
        fig.dots(s => { const list = values().length === 2 * s.n ? values() : s.a.concat(s.b); return range(s.n).map(i => ({ x: up.X(clamp(list[k * s.n + i], 16, 104), s), y: up.Y(y, s) + ((i * 5) % 7 - 3) * (s.n > 12 ? 2 : 0.8) })); }, { hue, r: s => (s.n > 20 ? 4 : 5), fill: 0.55, stroke: false });
        fig.segment(s => [up.X(means[k](), s), up.Y(y, s) - 17], s => [up.X(means[k](), s), up.Y(y, s) + 17], { hue, width: 4 });
        fig.label(s => [6, up.Y(y, s)], name, { prefer: 'c', pin: true, hue });
      });
      /* The difference of the means, drawn between the two rows. */
      const mid = s => up.Y(0.505, s);
      fig.segment(s => [up.X(means[0](), s), up.Y(0.74, s) - 17], s => [up.X(means[0](), s), mid(s)], { hue: 'cobalt', width: 1.5, dash: '3 4' });
      fig.vector(s => [up.X(means[0](), s), mid(s)], s => [up.X(means[1](), s), mid(s)], { stroke: 'ink', hue: 'ink', width: 3 });
      fig.label(s => [Math.max(up.X(means[0](), s), up.X(means[1](), s)), mid(s)], s => `difference ${show(s.difference, 1)}`, { text: true, prefer: 'e', pin: true, r: 9, size: 'sm', show: s => s.meanB < 82 });
      fig.handle({
        at: s => up.p(means[1](), 0.27)(s), to: (p, s) => ({ shift: up.x(p[0], s) - (s.meanB - s.shift) }), key: 'shift', snap: 0.5, step: 0.5, axis: 'x', hue: 'persimmon',
        name: 'Mean of group B', valueText: s => `mean ${s.meanB.toFixed(1)}, t = ${show(s.t, 2)}`
      });

      const df = fig.follow(s => 1 / s.df, 'glide');
      const curve = x => tPdf(x, 1 / df());
      const edge = s => Math.min(Math.abs(s.t), LIMIT);
      low.area(curve, 0, null, { hue: 'muted', fill: 0.12 });
      low.area(curve, 0, s => [edge(s), LIMIT], { hue: 'persimmon', fill: 0.6, key: true });
      low.area(curve, 0, s => [-LIMIT, -edge(s)], { hue: 'persimmon', fill: 0.6, key: true });
      low.curve(normPdf, { hue: 'muted', width: 2, dash: '5 6' });
      low.curve(curve, { stroke: 'ink', width: 2.75 });
      low.xAxis({ whole: true });
      fig.segment(s => low.p(clamp(s.t, -LIMIT, LIMIT), 0)(s), s => low.p(clamp(s.t, -LIMIT, LIMIT), 0.17)(s), { hue: 'persimmon', width: 3 });
      fig.label(s => low.p(clamp(s.t, -LIMIT, LIMIT), 0.17)(s), s => `t = ${show(s.t, 2)}`, { prefer: 'n', r: 6, hue: 'persimmon' });
      fig.label(s => low.p(-0.9, curve(-0.9))(s), s => `t \\text{, } ${s.df} \\text{ df}`, { prefer: 'nw', r: 8, size: 'sm', optional: true });
      fig.label(s => [page.w, split() - 24], 'dashed: normal', { text: true, prefer: 'w', pin: true, r: 0, size: 'sm' });
    }
  });

  /* ---------- Observed against expected ---------- */
  const fairness = counts => { const e = sum(counts) / counts.length; return chi2Tail(sum(counts.map(v => (v - e) * (v - e) / e)), counts.length - 1); };
  const dieRolls = remember((seed, bias, rolls) => {
    const next = rng(seed, 95);
    const counts = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < rolls; i++) { const face = Math.floor(next() * 6); const swap = next(); counts[swap < bias ? 5 : face] += 1; }
    return counts;
  });
  sheet(w => (w < 480 ? 368 : 396), {
    id: 'prob.chi-square',
    title: 'Is the die fair?',
    tags: ['statistics', 'chi-square', 'hypothesis'],
    params: {
      rolls: { default: 60, min: 30, max: 600, step: 30, discrete: true, label: 'Number of rolls' },
      bias: { default: 0, min: 0, max: 0.4, step: 0.02, discrete: true, label: 'Chance that a roll is turned into a six' },
      counts: { default: [], label: 'Observed counts that replace the rolls, 2 to 6 of them' },
      model: { default: [], label: 'Expected shares; an empty list means equal shares' },
      names: { default: ['1', '2', '3', '4', '5', '6'], label: 'Category names' },
      ask: { default: false, label: 'Leave chi-square out of the picture, for a card that asks for it' },
      /* Sample 1 happens to land on the cutoff although the die is fair. Sample 5 is close to the average chi-square of 5. */
      seed: Object.assign({}, seedParam, { default: 5 })
    },
    derive(s) {
      const observed = s.counts.length > 1 ? s.counts : dieRolls(s.seed, s.bias, s.rolls);
      const total = sum(observed);
      const weights = s.model.length === observed.length ? s.model : observed.map(() => 1);
      const expected = weights.map(v => total * v / sum(weights));
      const parts = observed.map((v, i) => (v - expected[i]) * (v - expected[i]) / expected[i]);
      const df = observed.length - 1;
      const chi = sum(parts);
      return { observed, expected, parts, chi, df, total, pValue: chi2Tail(chi, df), critical: chi2Inv(0.95, df) };
    },
    controls: [
      { type: 'slider', key: 'bias', label: 'Load the six', format: v => percent(v), show: s => s.counts.length < 2 },
      { type: 'slider', key: 'rolls', label: 'Rolls', show: s => s.counts.length < 2 },
      Object.assign(newSample(undefined, 'Roll again'), { show: s => s.counts.length < 2 })
    ],
    readout: [
      { label: '$\\chi^2$', value: s => (s.ask ? '?' : s.chi.toFixed(2)), hue: 'persimmon' },
      { label: 'Cutoff at 5%', value: s => s.critical.toFixed(2) },
      { label: '$p$', value: s => small(s.pValue), hue: 'persimmon', show: s => !s.ask }
    ],
    describe: s => `Observed counts ${s.observed.map((v, i) => `${s.names[i] || i + 1}: ${v}`).join(', ')}, against expected counts ${s.expected.map(v => trim(v, 1)).join(', ')}. ${s.ask ? `Chi-square is left for you to work out. Its curve has ${s.df} degrees of freedom and the 5% cutoff at ${s.critical.toFixed(2)}.` : `The contributions ${s.parts.map(v => v.toFixed(2)).join(', ')} add up to chi-square ${s.chi.toFixed(2)} with ${s.df} degrees of freedom. The area to the right is p = ${small(s.pValue)}.`}`,
    goals: {
      surprise: { prompt: 'Load the die until chi-square passes the 5% cutoff.', check: s => s.pValue < 0.05, solution: SOLVE.loadDie },
      'subtle-load': { prompt: 'Load the six by 10% or less and still pass the 5% cutoff.', check: s => s.bias > 0 && s.bias <= 0.1001 && s.pValue < 0.05, solution: SOLVE.subtleLoad }
    },
    build(fig, page) {
      const count = fig.target.observed.length;
      const split = () => (page.narrow ? 196 : 212);
      const seen = fig.follow(s => s.observed, 'snap');
      const wanted = fig.follow(s => s.expected, 'snap');
      const ceiling = fig.follow(s => Math.max(...s.observed, ...s.expected) * 1.24, 'glide');
      const up = plot(fig, page, { box: ({ w, h }) => [30, w, split() + 24, h - 4], x: [-0.55, count - 0.45], y: () => [0, ceiling()] });
      up.yAxis({ gap: 38, whole: true });
      up.xAxis({ marks: false, ticks: s => s.observed.map((_, i) => [i, s.names[i] || String(i + 1)]) });
      up.bars(() => range(count).map(i => ({ x: i, y: Math.min(seen()[i], wanted()[i]), w: 0.66 })), { hue: 'cobalt', fill: 0.42, gap: 0, round: 0 });
      /* What is over the expected count stands on it as a solid block; what is missing hangs below it as an open one. */
      up.bars(() => range(count).filter(i => seen()[i] > wanted()[i]).map(i => ({ x: i, y: seen()[i], base: wanted()[i], w: 0.66 })), { hue: 'persimmon', gap: 0, round: 3, key: true });
      fig.tiles(s => range(count).filter(i => seen()[i] < wanted()[i]).map(i => ({ x: up.X(i, s), y: up.Y((seen()[i] + wanted()[i]) / 2, s), w: up.X(0.66, s) - up.X(0, s), h: up.Y(wanted()[i] - seen()[i], s) - up.Y(0, s) })), { hue: 'persimmon', fill: 0, stroke: 'hue', dash: '4 4', width: 1.75 });
      fig.custom(ctx => ctx.el('path', { d: range(count).map(i => { const [a, b] = [-0.42, 0.42].map(k => ctx.px(up.p(i + k, wanted()[i])(ctx.state))); return `M${a.join(' ')}L${b.join(' ')}`; }).join(''), stroke: 'ink', width: 2.5 }));
      fig.label(s => [up.X(-0.5, s), up.Y(ceiling(), s) - 6], 'line: expected count', { text: true, prefer: 'e', pin: true, r: 2, size: 'sm', optional: true });

      const reach = fig.follow(s => Math.max(s.critical * 1.5, s.chi * 1.12), 'glide');
      const peak = s => (s.df < 3 ? 0.6 : chi2Pdf(s.df - 2, s.df) * 1.1);
      const low = plot(fig, page, { box: ({ w }) => [6, w - 6, 26, split() - 12], x: () => [0, reach()], y: s => [-0.22 * peak(s), peak(s)] });
      const pdf = (x, s) => Math.min(chi2Pdf(Math.max(x, 1e-6), s.df), peak(s));
      const zero = s => low.Y(0, s);
      low.area(pdf, 0, null, { hue: 'muted', fill: 0.14 });
      const told = s => !s.ask;
      low.area(pdf, 0, s => [s.chi, reach()], { hue: 'persimmon', fill: 0.5, show: told });
      low.curve(pdf, { stroke: 'ink', width: 2.75 });
      low.xAxis();
      /* The contributions laid end to end reach exactly to chi-square. */
      const parts = fig.follow(s => s.parts, 'snap');
      const chain = s => { let x = 0; return parts().map((v, i) => { const out = { i, from: x, to: x + v }; x += v; return out; }); };
      fig.tiles(s => chain(s).map(c => ({ x: low.X((c.from + c.to) / 2, s), y: zero(s) - 11, w: Math.max(0, low.X(c.to, s) - low.X(c.from, s) - 1), h: 17, opacity: c.i % 2 ? 0.62 : 1 })), { hue: 'persimmon', stroke: false, key: true, show: told });
      range(count).forEach(i => fig.label(s => { const c = chain(s)[i]; return [low.X((c.from + c.to) / 2, s), zero(s) - 11]; }, s => s.names[i] || String(i + 1), { text: true, prefer: 'c', pin: true, size: 'sm', hue: 'paper', show: s => told(s) && low.X(s.parts[i], s) - low.X(0, s) > 14 }));
      fig.segment(s => [low.X(s.chi, s), zero(s) - 20], s => [low.X(s.chi, s), low.Y(peak(s) * 0.62, s)], { hue: 'persimmon', width: 3, show: told });
      fig.segment(s => [low.X(s.critical, s), zero(s)], s => [low.X(s.critical, s), low.Y(peak(s) * 0.4, s)], { stroke: 'ink', width: 2, dash: '5 5' });
      fig.label(s => [low.X(s.critical, s), low.Y(peak(s) * 0.4, s)], '5% cutoff', { text: true, prefer: 'ne', r: 4, size: 'sm' });
      fig.label(s => [low.X(s.chi, s), low.Y(peak(s) * 0.62, s)], s => `\\chi^2 = ${s.chi.toFixed(2)}`, { prefer: 'ne', r: 5, hue: 'persimmon', show: told });
    }
  });

  /* ---------- Rates in groups and overall ---------- */
  sheet(w => (w < 480 ? 306 : 356), {
    id: 'prob.simpson',
    title: 'Better in every group, worse overall',
    tags: ['statistics', 'conditional', 'paradox', 'gre'],
    params: {
      a0: { default: 0.93, min: 0, max: 1, step: 0.01, label: 'Rate of A in the first group' },
      a1: { default: 0.73, min: 0, max: 1, step: 0.01, label: 'Rate of A in the second group' },
      b0: { default: 0.87, min: 0, max: 1, step: 0.01, label: 'Rate of B in the first group' },
      b1: { default: 0.67, min: 0, max: 1, step: 0.01, label: 'Rate of B in the second group' },
      mixA: { default: 0.35, min: 0, max: 1, step: 0.01, label: 'Share of the second group among the cases of A' },
      mixB: { default: 0.6, min: 0, max: 1, step: 0.01, label: 'Share of the second group among the cases of B' },
      names: { default: ['A', 'B'], label: 'Names of the two treatments' },
      groups: { default: ['easy cases', 'hard cases'], label: 'Names of the two groups' }
    },
    derive(s) {
      const allA = lerp(s.a0, s.a1, s.mixA);
      const allB = lerp(s.b0, s.b1, s.mixB);
      return { allA, allB, lead: allA - allB, reversed: s.a0 > s.b0 && s.a1 > s.b1 ? allA < allB : s.a0 < s.b0 && s.a1 < s.b1 ? allA > allB : false };
    },
    controls: [{ type: 'button', id: 'same', label: 'Give both the same mix', set: s => ({ mixB: s.mixA }) }],
    readout: [
      { label: 'Overall', value: s => `${s.names[0]} ${percent(s.allA, 1)}`, hue: 'cobalt' },
      { label: 'Overall', value: s => `${s.names[1]} ${percent(s.allB, 1)}`, hue: 'persimmon' },
      { label: 'Ahead overall', value: s => (Math.abs(s.lead) < 0.0005 ? 'tie' : s.lead > 0 ? s.names[0] : s.names[1]) }
    ],
    describe: s => `Success rate against the share of ${s.groups[1]}. ${s.names[0]} succeeds in ${percent(s.a0)} of ${s.groups[0]} and ${percent(s.a1)} of ${s.groups[1]}; ${s.names[1]} in ${percent(s.b0)} and ${percent(s.b1)}. ${percent(s.mixA)} of the cases of ${s.names[0]} and ${percent(s.mixB)} of the cases of ${s.names[1]} are ${s.groups[1]}. The overall rates are ${percent(s.allA, 1)} and ${percent(s.allB, 1)}.${s.reversed ? ' The overall order is the reverse of the order in each group.' : ''}`,
    goals: {
      reverse: { prompt: 'A is better in both groups. Change the mixes until B looks better overall.', check: s => s.reversed && Math.abs(s.lead) >= 0.005, solution: { mixA: 0.8, mixB: 0.2 } },
      tie: { prompt: 'Make the overall rates equal although A wins in each group.', check: s => Math.abs(s.lead) <= 0.0031 && s.a0 > s.b0 && s.a1 > s.b1, solution: { mixA: 0.7, mixB: 0.4 } },
      'same-mix': { prompt: 'Give both treatments the same mix of cases.', check: s => Math.abs(s.mixA - s.mixB) <= 0.011, solution: s => ({ mixB: s.mixA }) }
    },
    build(fig, page) {
      const low = Math.floor((Math.min(fig.target.a0, fig.target.a1, fig.target.b0, fig.target.b1) - 0.04) * 10) / 10;
      const P = plot(fig, page, { box: ({ w, h, narrow }) => [46, w - (narrow ? 40 : 52), 46, h - 6], x: [0, 1], y: [Math.max(0, low), 1] });
      P.yAxis({ gap: 44, ticks: s => steps(...P.yr(s), 4).map(t => [t[0], '']) });
      P.xAxis({ ticks: [[0, '0%'], [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']] });
      fig.label(() => [(46 + page.w - (page.narrow ? 40 : 52)) / 2, 6], s => `share of ${s.groups[1]}`, { text: true, prefer: 'c', pin: true, size: 'sm' });
      const ends = (s, end) => {
        const pair = [P.Y(s[`a${end}`], s), P.Y(s[`b${end}`], s)];
        const turned = pair[0] < pair[1];
        const out = spread(turned ? pair.reverse() : pair, 17, P.Y(P.yr(s)[0], s), P.Y(1, s));
        return turned ? out.reverse() : out;
      };
      [['a', 'cobalt', 'mixA', 'allA', 0], ['b', 'persimmon', 'mixB', 'allB', 1]].forEach(([key, hue, mixKey, all, i]) => {
        fig.segment(s => P.p(0, s[`${key}0`])(s), s => P.p(1, s[`${key}1`])(s), { hue, width: 3 });
        [0, 1].forEach(end => {
          fig.point(s => P.p(end, s[`${key}${end}`])(s), { hue, r: 6 });
          fig.label(s => [P.X(end, s), ends(s, end)[i]], s => percent(s[`${key}${end}`]), { text: true, prefer: end ? 'e' : 'w', pin: true, r: 9, size: 'sm', hue });
        });
        fig.segment(s => P.p(0, s[all])(s), s => P.p(s[mixKey], s[all])(s), { hue, width: 2.25, dash: '6 5' });
        fig.segment(s => P.p(s[mixKey], P.yr(s)[0])(s), s => P.p(s[mixKey], s[all])(s), { hue, width: 1.5, dash: '2 5', opacity: 0.8 });
        fig.handle({
          at: s => P.p(s[mixKey], s[all])(s), to: (p, s) => ({ [mixKey]: P.x(p[0], s) }), key: mixKey, snap: 0.01, step: 0.01, axis: 'x', hue, name: `Mix of ${fig.target.names[i]}`,
          valueText: s => `${percent(s[mixKey])} ${s.groups[1]}, overall ${percent(s[all], 1)}`,
          label: { tex: s => `${s.names[i]}${page.narrow ? '' : ' overall'} ${percent(s[all], 1)}`, text: true, prefer: i ? 'sw' : 'ne', size: 'sm', hue }
        });
      });
    }
  });

  /* ---------- Bin width ---------- */
  const VALUES = 140;
  const HEAPS = {
    humps: g => (g.u() < 0.56 ? 3 + 0.68 * g.z() : 6.7 + 0.72 * g.z()),
    skewed: g => 0.6 - 1.05 * Math.log((1 - g.u()) * (1 - g.u())),
    bell: g => 5 + 1.3 * g.z(),
    flat: g => 0.7 + 8.6 * g.u()
  };
  const heap = remember((kind, seed) => {
    const u = rng(seed, 97);
    const g = { u, z: () => quickNormInv(u()) };
    return range(VALUES).map(() => clamp(HEAPS[kind](g), 0.02, 9.98));
  });
  /* Edges stand at (i - offset) * width. */
  function binned(list, width, offset) {
    const first = -offset * width;
    const bins = Math.ceil((10 - first) / width - 1e-9);
    const counts = new Array(bins).fill(0);
    list.forEach(v => { counts[clamp(Math.floor((v - first) / width), 0, bins - 1)] += 1; });
    return { first, counts };
  }
  /* A peak is a bar, or a flat run of bars, that is higher than what stands on both sides. */
  function peaks(counts) {
    let n = 0;
    let rising = true;
    for (let i = 0; i < counts.length; i++) {
      const next = i + 1 < counts.length ? counts[i + 1] : -1;
      if (next < counts[i]) { if (rising && counts[i] > 0) n += 1; rising = false; } else if (next > counts[i]) rising = true;
    }
    return n;
  }
  Object.assign(PM, { binned, peaks, pairedT });
  sheet(w => (w < 480 ? 300 : 346), {
    id: 'prob.histogram-bins',
    title: 'Bin width changes the story',
    tags: ['statistics', 'data', 'histogram'],
    params: {
      data: { default: 'humps', options: Object.keys(HEAPS), label: 'Shape the data come from' },
      width: { default: 2.5, min: 0.1, max: 5, step: 0.1, label: 'Bin width' },
      offset: { default: 0, min: 0, max: 0.95, step: 0.05, label: 'Shift of the bin edges, as a share of one bin' },
      seed: seedParam
    },
    derive(s) {
      const list = heap(s.data, s.seed);
      const { first, counts } = binned(list, s.width, s.offset);
      const m = mean(list);
      const sd = deviation(list, true);
      return { first, counts, bins: counts.filter((_, i) => first + (i + 1) * s.width > 0).length, peaks: peaks(counts), mean: m, median: fiveNumber(list).median, skew: mean(list.map(v => ((v - m) / sd) ** 3)) };
    },
    controls: [
      { type: 'segmented', key: 'data', label: 'Data', hideLabel: true, options: [{ value: 'humps', label: 'Set 1' }, { value: 'skewed', label: 'Set 2' }, { value: 'bell', label: 'Set 3' }, { value: 'flat', label: 'Set 4' }], animate: null },
      { type: 'slider', key: 'offset', label: 'Edge shift', format: v => percent(v) },
      newSample()
    ],
    readout: [
      { label: 'Bin width', value: s => trim(s.width, 1), hue: 'persimmon' },
      { label: 'Peaks you see', value: s => String(s.peaks), hue: 'cobalt' },
      { label: 'Tail', value: s => (s.skew > 0.45 ? 'longer on the right' : s.skew < -0.45 ? 'longer on the left' : 'about even') }
    ],
    describe: s => `A histogram of ${VALUES} values between 0 and 10 with bins of width ${trim(s.width, 1)}. Its bars show ${s.peaks} ${s.peaks === 1 ? 'peak' : 'peaks'}. The mean is ${s.mean.toFixed(2)} and the median is ${s.median.toFixed(2)}. The raw values appear as dots under the axis.`,
    goals: {
      'two-peaks': { prompt: 'Choose a bin width that shows exactly two peaks in set 1.', check: s => s.data === 'humps' && s.peaks === 2, solution: SOLVE.twoPeaks },
      noise: { prompt: 'Make the bins so narrow that noise creates at least eight peaks.', goal: { state: 'peaks', between: [8, 200] }, solution: { width: 0.1 } },
      'long-tail': { prompt: 'Find the data set with a long tail on the right.', check: s => s.data === 'skewed', solution: { data: 'skewed' } }
    },
    build(fig, page) {
      const P = plot(fig, page, { box: ({ w, h }) => [30, w - 6, 62, h - 34], x: [0, 10], y: () => [0, ceiling()] });
      const ceiling = fig.follow(s => Math.max(4, Math.max(...s.counts) * 1.06), 'glide');
      P.yAxis({ gap: 40, whole: true });
      P.xAxis({ whole: true });
      P.bars(s => s.counts.map((c, i) => { const a = Math.max(0, s.first + i * s.width); const b = Math.min(10, s.first + (i + 1) * s.width); return { x: (a + b) / 2, w: Math.max(0.001, b - a), y: c }; }), { hue: 'cobalt', gap: 1, round: 2, key: true });
      fig.custom(ctx => {
        const s = ctx.state;
        const points = heap(s.data, s.seed).map((v, i) => ctx.px([P.X(v, s), 10 + (i * 13) % 5 * 5]));
        return ctx.el('path', { d: dotPath(points), hue: 'cobalt', stroke: 'hue', width: page.narrow ? 4 : 5, 'stroke-linecap': 'round', opacity: 0.55 });
      });
      /* The second bin carries the ruler for the width. */
      const from = s => (1 - s.offset) * s.width;
      const y = () => page.h - 14;
      fig.segment(s => [P.X(from(s), s), y()], s => [P.X(from(s) + s.width, s), y()], { hue: 'persimmon', width: 3 });
      [0, 1].forEach(k => fig.segment(s => [P.X(from(s) + k * s.width, s), P.Y(0, s)], s => [P.X(from(s) + k * s.width, s), y() + 6], { hue: 'persimmon', width: 1.75, opacity: 0.8 }));
      fig.handle({ at: s => [P.X(from(s) + s.width, s), y()], to: (p, s) => ({ width: P.x(p[0], s) / (2 - s.offset) }), key: 'width', snap: 0.1, step: 0.1, axis: 'x', hue: 'persimmon', name: 'Bin width', valueText: s => `width ${trim(s.width, 1)}, ${s.peaks} peaks` });
      fig.label(s => [P.X(from(s) + s.width, s), y()], 'one bin', { text: true, prefer: 'e', pin: true, r: 20, size: 'sm', hue: 'persimmon', show: s => from(s) + s.width < 7.5 });
    }
  });

  /* ---------- Events in time ---------- */
  const WINDOWS = 200;
  const unitTimes = remember(seed => { const next = rng(seed, 99); const out = []; let t = 0; while (t < WINDOWS * 8 + 40) { t -= Math.log(1 - next()); out.push(t); } return out; });
  /* A higher rate squeezes the same events together, so the picture moves smoothly with the slider. */
  const windowCounts = remember((rate, seed) => { const out = new Array(WINDOWS).fill(0); for (const t of unitTimes(seed)) { const k = Math.floor(t / rate); if (k >= WINDOWS) break; out[k] += 1; } return out; }, 40);
  sheet(w => (w < 480 ? 352 : 384), {
    id: 'prob.poisson',
    title: 'Events at random times',
    tags: ['probability', 'poisson', 'exponential', 'simulation'],
    params: {
      rate: { default: 3, min: 0.5, max: 8, step: 0.5, label: 'Average number of events in one window' },
      time: { default: 60, min: 0, max: WINDOWS, label: 'Time, in windows' },
      view: { default: 'counts', options: ['counts', 'gaps'], label: 'Histogram of counts or of waiting times' },
      seed: seedParam
    },
    derive(s) {
      const windows = Math.floor(s.time + 1e-9);
      const counts = windowCounts(s.rate, s.seed).slice(0, windows);
      const times = unitTimes(s.seed);
      let events = 0;
      while (events < times.length && times[events] / s.rate <= s.time) events += 1;
      return {
        windows, events, average: windows ? mean(counts) : 0, variance: windows > 1 ? deviation(counts) ** 2 : 0,
        gap: events ? times[events - 1] / s.rate / events : 0, expectedGap: 1 / s.rate, zero: Math.exp(-s.rate)
      };
    },
    controls: [
      { type: 'play', key: 'time', label: 'Run time', duration: 26000 },
      newSample(),
      { type: 'segmented', key: 'view', label: 'Histogram', hideLabel: true, options: [{ value: 'counts', label: 'Counts' }, { value: 'gaps', label: 'Waiting times' }], animate: null },
      { type: 'slider', key: 'rate', label: 'Rate $\\lambda$', format: v => trim(v, 1) }
    ],
    readout: [
      { label: 'Windows', value: s => String(s.windows) },
      { label: 'Average count', value: s => s.average.toFixed(2), hue: 'cobalt', show: s => s.view === 'counts' },
      { label: 'Variance', value: s => s.variance.toFixed(2), show: s => s.view === 'counts' },
      { label: 'Average wait', value: s => s.gap.toFixed(3), hue: 'cobalt', show: s => s.view === 'gaps' },
      { label: '$1 / \\lambda$', value: s => s.expectedGap.toFixed(3), show: s => s.view === 'gaps' }
    ],
    describe: s => `Events happen at random times with an average of ${trim(s.rate, 1)} per window. After ${s.windows} windows there were ${s.events} events. ${s.view === 'counts'
      ? `The counts per window have average ${s.average.toFixed(2)} and variance ${s.variance.toFixed(2)}; a Poisson count has both equal to ${trim(s.rate, 1)}.`
      : `The average wait between events is ${s.gap.toFixed(3)} windows; the exponential curve has mean ${s.expectedGap.toFixed(3)}.`}`,
    goals: {
      'long-run': { prompt: 'Let at least 150 windows pass.', goal: { state: 'windows', between: [150, WINDOWS] }, solution: { time: WINDOWS } },
      'often-empty': { prompt: 'Lower the rate until at least one window in three is expected to be empty.', goal: { state: 'zero', between: [1 / 3, 1] }, solution: { rate: 0.5 } },
      waiting: { prompt: 'Look at the waiting times.', goal: { state: 'view', is: 'gaps' }, solution: { view: 'gaps' } }
    },
    build(fig, page) {
      const wide = () => (page.narrow ? 5 : 9);
      const lane = () => page.h - 40;
      const start = s => Math.max(0, s.time - wide());
      const X = (t, s) => (t - start(s)) / wide() * page.w;
      const each = s => range(wide() + 1).map(i => Math.floor(start(s)) + i).filter(k => k < WINDOWS);
      fig.custom(ctx => {
        const s = ctx.state;
        const now = ctx.px([Math.min(page.w, X(s.time, s)), 0])[0];
        return each(s).map(k => {
          const a = ctx.px([Math.max(0, X(k, s)), lane() + 26]);
          const b = ctx.px([Math.min(page.w, X(k + 1, s)), lane() - 26]);
          if (b[0] <= a[0]) return null;
          return ctx.el('rect', { x: a[0], y: a[1], width: b[0] - a[0], height: b[1] - a[1], hue: 'muted', fill: k % 2 ? 0.2 : 0.08, stroke: 'none' });
        }).concat(ctx.el('path', { d: `M${ctx.px([0, 0])[0]} ${ctx.px([0, lane()])[1]}H${now}`, stroke: 'ink', width: 2.25 }));
      }, { layer: 'back' });
      fig.dots(s => {
        const out = [];
        for (const t of unitTimes(s.seed)) { const at = t / s.rate; if (at > s.time) break; if (at >= start(s)) out.push({ x: X(at, s), y: lane() }); }
        return out;
      }, { hue: 'persimmon', r: page.narrow ? 5 : 6, stroke: 'paper', width: 1.5, key: true });
      /* The count of each finished window, under the window. */
      fig.custom(ctx => {
        const s = ctx.state;
        const counts = windowCounts(s.rate, s.seed);
        return each(s).filter(k => k + 1 <= s.time + 1e-9 && X(k, s) > -page.w / wide() * 0.55).map(k => {
          const q = ctx.px([Math.max(8, (X(k, s) + X(k + 1, s)) / 2), lane() - 45]);
          return ctx.el('text', { x: q[0], y: q[1] + 5, 'text-anchor': 'middle', class: 'mf-num', hue: 'cobalt', fill: 'hue', text: counts[k] });
        });
      });
      const LAST = 16;
      const top = fig.follow(s => Math.max(...range(LAST + 1).map(k => poissonPmf(k, s.rate))) * 1.35, 'glide');
      const box = ({ w, h }) => [page.narrow ? 38 : 42, w - 4, 26, h - 112];
      const last = fig.follow(s => clamp(Math.ceil(s.rate + 3.6 * Math.sqrt(s.rate)), 5, LAST), 'glide');
      const isCount = s => s.view === 'counts';
      const P = plot(fig, page, { box, x: () => [-0.6, last() + 0.6], y: () => [0, top()] });
      P.yAxis({ show: isCount, gap: 40, ticks: s => steps(0, top(), 3).map(t => [t[0], percent(t[0])]) });
      P.xAxis({ show: isCount, marks: false, ticks: () => range(Math.round(last()) + 1).map(k => [k, String(k)]) });
      const shares = fig.follow(s => { const c = new Array(LAST + 1).fill(0); windowCounts(s.rate, s.seed).slice(0, s.windows).forEach(k => { c[Math.min(k, LAST)] += 1; }); return c.map(v => v / Math.max(1, s.windows)); }, 'snap');
      P.bars(s => (isCount(s) ? shares().map((v, k) => ({ x: k, y: Math.min(v, top()), w: 0.86 })).filter(b => b.y > 0 && b.x <= last() + 0.5) : []), { hue: 'cobalt', gap: 0 });
      const model = s => range(Math.round(last()) + 1).map(k => P.p(k, poissonPmf(k, s.rate))(s));
      fig.polyline(s => model(s), { stroke: 'ink', width: 1.75, opacity: 0.6, show: isCount });
      fig.dots(s => (isCount(s) ? model(s).map(q => ({ x: q[0], y: q[1] })) : []), { r: 4.5, hue: 'ink', stroke: 'paper', width: 1.5 });

      /* Waiting times: x runs over five mean waits, so the shape stays put while the numbers change. */
      const CELLS = 20;
      const Q = plot(fig, page, { box, x: s => [0, 5 / s.rate], y: s => [0, 1.12 * s.rate] });
      Q.yAxis({ show: s => !isCount(s), gap: 40 });
      Q.xAxis({ show: s => !isCount(s) });
      const waits = fig.follow(s => {
        const c = new Array(CELLS).fill(0);
        const t = unitTimes(s.seed);
        for (let i = 0; i < s.events; i++) { const k = Math.floor((t[i] - (i ? t[i - 1] : 0)) / 5 * CELLS); if (k < CELLS) c[k] += 1; }
        return c.map(v => v / Math.max(1, s.events) / (5 / CELLS));
      }, 'snap');
      Q.bars(s => (isCount(s) ? [] : waits().map((v, k) => ({ x: (k + 0.5) * 5 / CELLS / s.rate, y: Math.min(v, 1.12) * s.rate, w: 5 / CELLS / s.rate }))), { hue: 'cobalt', gap: 1, round: 2 });
      Q.curve((x, s) => s.rate * Math.exp(-s.rate * x), { stroke: 'ink', width: 2.75, show: s => !isCount(s) });
      fig.label(s => [page.w - 2, page.h - 122], s => (isCount(s) ? 'events per window' : 'wait, in windows'), { text: true, prefer: 'w', pin: true, r: 0, size: 'sm', hue: 'cobalt' });
    }
  });

  /* ---------- One sample, one interval ---------- */
  const SPREAD = 12;
  const hiddenMean = seed => 40 + 20 * rng(seed, 110)();
  /* The sample, its interval, and the mean it aims at. */
  function oneInterval(s) {
    const truth = hiddenMean(s.seed);
    const values = noise(s.seed, 111, 60).slice(0, s.n).map(z => truth + SPREAD * z);
    const center = mean(values);
    const error = (s.known ? SPREAD : deviation(values)) / Math.sqrt(s.n);
    const reach = s.known ? normInv(0.5 + s.level / 200) : tInv(0.5 + s.level / 200, s.n - 1);
    const half = reach * error;
    return { truth, values, center, error, reach, half, low: center - half, high: center + half, covers: Math.abs(truth - center) <= half };
  }
  sheet(w => (w < 480 ? 300 : 334), {
    id: 'prob.confidence-interval',
    title: 'One interval for a hidden mean',
    tags: ['statistics', 'confidence', 'estimation'],
    params: {
      level: { default: 80, min: 50, max: 99, step: 1, label: 'Confidence level in percent' },
      n: { default: 5, min: 3, max: 60, step: 1, discrete: true, label: 'Sample size' },
      reveal: { default: false, label: 'Show the population and its mean' },
      known: { default: true, label: 'The population spread is known; otherwise the sample estimates it' },
      seed: seedParam
    },
    derive: oneInterval,
    controls: [
      { type: 'slider', key: 'level', label: 'Confidence', format: v => `${Math.round(v)}%` },
      { type: 'slider', key: 'n', label: 'Sample size $n$' },
      { type: 'toggle', key: 'reveal', label: 'Show the population mean' },
      newSample({ reveal: false })
    ],
    readout: [
      { label: 'Interval', value: s => `$${s.center.toFixed(1)} \\pm ${s.half.toFixed(1)}$`, hue: 'cobalt' },
      { label: 'Population mean', value: s => s.truth.toFixed(1), show: s => s.reveal },
      { label: 'Result', value: s => (s.covers ? 'covers' : 'misses'), show: s => s.reveal }
    ],
    describe: s => `A sample of ${s.n} values has mean ${s.center.toFixed(1)}. The ${Math.round(s.level)}% confidence interval runs from ${s.low.toFixed(1)} to ${s.high.toFixed(1)}. ${s.reveal ? `The population mean is ${s.truth.toFixed(1)}, so this interval ${s.covers ? 'covers' : 'misses'} it.` : 'The population mean is hidden.'}`,
    goals: {
      revealed: { prompt: 'Decide how sure you are, then show the population mean.', goal: { state: 'reveal', is: true }, solution: { reveal: true } },
      narrow: { prompt: 'Keep at least 95% confidence and make the interval at most 8 wide from end to end.', check: s => s.level >= 95 && 2 * s.half <= 8, solution: { level: 95, n: 60 } },
      missed: { prompt: 'Find a sample whose interval misses, and show the mean to prove it.', check: s => s.reveal && !s.covers, solution: SOLVE.missedSample }
    },
    build(fig, page) {
      const [grip, lane, dots, floor] = [56, 90, 132, 168];
      const X = v => 6 + (clamp(v, 10, 90) - 10) / 80 * (page.w - 12);
      const back = x => 10 + (x - 6) / (page.w - 12) * 80;
      const P = plot(fig, page, { box: ({ w, h }) => [6, w - 6, floor, h - 4], x: [10, 90], y: [0, 0.44] });
      const axis = plot(fig, page, { box: ({ w }) => [6, w - 6, 26, 40], x: [10, 90], y: [0, 1] });
      axis.xAxis({ ticks: [10, 20, 30, 40, 50, 60, 70, 80, 90].map(v => [v, String(v)]) });
      const bell = (x, s) => normPdf((x - s.truth) / SPREAD);
      P.area(bell, 0, null, { hue: 'marigold', fill: 0.3, show: s => s.reveal });
      P.curve(bell, { hue: 'marigold', width: 2.5, show: s => s.reveal });
      fig.segment(s => [X(s.truth), 26], s => [X(s.truth), P.Y(bell(s.truth, s), s)], { stroke: 'ink', width: 2.25, show: s => s.reveal });
      fig.label(s => [X(s.truth + (s.truth < 50 ? 1 : -1) * 1.1 * SPREAD), page.h - 16], s => `\\mu = ${s.truth.toFixed(1)}`, { prefer: s => (s.truth < 50 ? 'e' : 'w'), pin: true, r: 4, show: s => s.reveal });
      /* A cover lies over the population until the learner lifts it. */
      const cover = fig.follow(s => (s.reveal ? 0 : 1), 'glide');
      fig.rect(() => [0, lerp(page.h, floor, cover())], () => page.w, () => (page.h - floor) * cover(), { hue: 'muted', fill: 'hatch', stroke: false, round: 8 });
      fig.label(() => [page.w / 2, (page.h + floor) / 2], 'hidden population', { text: true, prefer: 'c', pin: true, halo: true, show: s => !s.reveal });

      fig.dots(s => s.values.map((v, i) => ({ x: X(v), y: dots + ((i * 5) % 7 - 3) * (s.n > 12 ? 3 : 1.2) })), { hue: 'cobalt', fill: 0.6, stroke: false, r: s => (s.n > 30 ? 4 : 5) });
      const live = fig.follow(s => [s.center, s.half], 'snap');
      const missed = s => s.reveal && !s.covers;
      const ends = () => [X(live()[0] - live()[1]), X(live()[0] + live()[1])];
      fig.segment(() => [X(live()[0]), lane], () => [X(live()[0]), dots + 14], { hue: 'cobalt', width: 1.75, dash: '4 5' });
      [[s => !missed(s), 'cobalt'], [missed, 'persimmon']].forEach(([test, hue]) => {
        fig.segment(() => [ends()[0], lane], () => [ends()[1], lane], { hue, width: 7, show: test, key: true });
        fig.segment(() => [ends()[0], lane - 11], () => [ends()[0], lane + 11], { hue, width: 3.5, show: test });
      });
      fig.point(() => [X(live()[0]), lane], { hue: 'ink', r: 5.5 });
      /* The knob hangs below the end of the bar, so a short interval stays visible. */
      fig.segment(() => [ends()[1], lane - 11], () => [ends()[1], grip], { hue: 'cobalt', width: 2 });
      fig.handle({
        at: () => [ends()[1], grip], axis: 'x', key: 'level', snap: 1, step: 1, hue: 'cobalt', name: 'Right end of the interval',
        to: (p, s) => { const z = Math.max(0, back(p[0]) - s.center) / s.error; return { level: 100 * (2 * (s.known ? normCdf(z) : tCdf(z, s.n - 1)) - 1) }; },
        valueText: s => `${Math.round(s.level)}% confidence, up to ${s.high.toFixed(1)}`
      });
      fig.label(() => [ends()[1], lane], s => (s.covers ? 'covers' : 'misses'), { text: true, prefer: 'e', pin: true, r: 9, size: 'sm', hue: s => (s.covers ? 'cobalt' : 'persimmon'), show: s => s.reveal && s.high < 74 });
      fig.label(() => [0, dots + 23], s => `sample of ${s.n}`, { text: true, prefer: 'e', pin: true, r: 0, size: 'sm', hue: 'cobalt' });
    }
  });

  /* ---------- The same people twice ---------- */
  /* Two measurements of each subject, compared as groups and as pairs. */
  function subjects(s) {
    const own = noise(s.seed, 120, 20);
    const [first, second] = [121, 122].map((stream, k) => noise(s.seed, stream, 20).slice(0, s.n).map((e, i) => 50 + s.between * clamp(own[i], -2.2, 2.2) + s.within * e + (k ? s.effect : 0)));
    const [group, pair] = [pooledT(first, second), pairedT(first, second)];
    return {
      first, second, difference: pair.difference, groupError: group.error, pairError: pair.error, groupP: group.p, pairP: pair.p,
      groupHalf: tInv(0.975, group.df) * group.error, pairHalf: tInv(0.975, pair.df) * pair.error
    };
  }
  sheet(w => (w < 480 ? 348 : 372), {
    id: 'prob.paired-differences',
    title: 'What pairing removes',
    tags: ['statistics', 't-test', 'paired', 'hypothesis'],
    params: {
      effect: { default: 1.5, min: -12, max: 12, step: 0.5, label: 'True change from the first measurement to the second' },
      between: { default: 12, min: 0, max: 16, step: 1, label: 'Spread between subjects' },
      within: { default: 3, min: 1, max: 6, step: 0.5, label: 'Spread of one measurement' },
      n: { default: 10, min: 4, max: 20, step: 1, discrete: true, label: 'Number of subjects' },
      merge: { default: 0, min: 0, max: 1, label: 'Pairs collapsed into one row of differences' },
      names: { default: ['before', 'after'], label: 'Names of the two measurements' },
      seed: seedParam
    },
    derive: subjects,
    controls: [
      { type: 'segmented', key: 'merge', label: 'Compare', hideLabel: true, options: [{ value: 0, label: 'Two rows' }, { value: 1, label: 'Differences' }], animate: { stiffness: 26, damping: 10.5 } },
      { type: 'slider', key: 'between', label: 'Subject spread' },
      newSample()
    ],
    readout: [
      { label: 'Mean difference', value: s => show(s.difference, 1) },
      { label: 'As two groups', value: s => `$p$ = ${small(s.groupP)}`.replace('= <', '<') },
      { label: 'As pairs', value: s => `$p$ = ${small(s.pairP)}`.replace('= <', '<'), hue: 'persimmon' }
    ],
    describe: s => `${s.n} subjects measured twice, ${s.names[0]} and ${s.names[1]}, with a line from each first value to its second. The mean difference is ${show(s.difference, 1)}. Treated as two separate groups, its 95% interval reaches ${s.groupHalf.toFixed(1)} to each side, p ${small(s.groupP)}. Treated as pairs it reaches ${s.pairHalf.toFixed(1)}, p ${small(s.pairP)}.${s.merge > 0.97 ? ' The pairs are collapsed into one row of differences.' : ''}`,
    goals: {
      collapsed: { prompt: 'Collapse the pairs into one row of differences.', goal: { state: 'merge', between: [0.98, 1] }, solution: { merge: 1 } },
      'pairs-only': { prompt: 'Move the mean difference until the pairs give $p < 0.05$ while two separate groups do not.', check: s => s.pairP < 0.05 && s.groupP >= 0.05, solution: SOLVE.pairsOnly },
      'alike-subjects': { prompt: 'Make all subjects alike, so that pairing has almost nothing to remove.', goal: { state: 'between', between: [0, 1] }, solution: { between: 0 } }
    },
    build(fig, page) {
      const [top, low, row] = [page.h - 14, page.h - 92, 120];
      const scale = () => (page.w - 12) / 100;
      const X = v => 6 + clamp(v, 0, 100) * scale();
      const values = plot(fig, page, { box: ({ w }) => [6, w - 6, low - 24, top], x: [0, 100], y: [0, 1] });
      values.xAxis({ ticks: [0, 20, 40, 60, 80, 100].map(v => [v, String(v)]), show: s => s.merge < 0.5 });
      const gaps = plot(fig, page, { box: ({ w }) => [X(20), X(80), 26, row], x: [-30, 30], y: [0, 1] });
      gaps.xAxis({ ticks: [-30, -20, -10, 0, 10, 20, 30].map(v => [v, show(v, 0)]) });
      fig.segment(() => [X(50), 26], () => [X(50), 152], { stroke: 'ink', width: 1.75, dash: '5 5' });
      /* First the pairs slide until every start stands on zero. Then the ends drop into one row. */
      const live = fig.follow(s => s.first.concat(s.second), 'snap');
      const pairs = s => {
        const list = live().length === 2 * s.n ? live() : s.first.concat(s.second);
        const [slide, fall] = [ramp(s.merge, 0, 0.55), ramp(s.merge, 0.5, 1)];
        return range(s.n).map(i => {
          const move = slide * (50 - list[i]);
          return { a: [X(list[i] + move), top], b: [X(list[s.n + i] + move), lerp(low, row + ((i * 5) % 7 - 3) * 2, fall)] };
        });
      };
      fig.custom(ctx => ctx.el('path', { d: pairs(ctx.state).map(q => `M${ctx.px(q.a).join(' ')}L${ctx.px(q.b).join(' ')}`).join(''), stroke: 'muted', width: 1.75, opacity: 1 - 0.8 * ramp(ctx.state.merge, 0.5, 1) }), { layer: 'main' });
      fig.dots(s => pairs(s).map(q => ({ x: q.a[0], y: q.a[1] })), { hue: 'cobalt', r: 5.5, stroke: 'paper', width: 1.5 });
      fig.dots(s => pairs(s).map(q => ({ x: q.b[0], y: q.b[1] })), { hue: 'persimmon', r: 5.5, stroke: 'paper', width: 1.5, key: true });
      fig.label(() => [0, top - 16], s => s.names[0], { text: true, prefer: 'e', pin: true, r: 0, size: 'sm', hue: 'cobalt', show: s => s.merge < 0.02 || s.merge > 0.98 });
      fig.label(() => [0, low + 16], s => s.names[1], { text: true, prefer: 'e', pin: true, r: 0, size: 'sm', hue: 'persimmon', show: s => s.merge < 0.02 });

      /* One difference, two intervals: the pairs leave out the spread between subjects. */
      const bars = fig.follow(s => [s.difference, s.groupHalf, s.pairHalf], 'snap');
      const at = v => X(50 + clamp(v, -46, 46));
      [[1, 84, 'muted', 'two groups'], [2, 54, 'persimmon', 'pairs']].forEach(([k, y, hue, name]) => {
        fig.segment(() => [at(bars()[0] - bars()[k]), y], () => [at(bars()[0] + bars()[k]), y], { hue, width: 7, key: k === 2 });
        /* The name stands on the side away from zero when the whole bar lies below zero. */
        const half = s => (k === 1 ? s.groupHalf : s.pairHalf);
        const below = s => s.difference + half(s) < 0;
        fig.label(s => [at(bars()[0] + (below(s) ? -1 : 1) * bars()[k]), y], name, {
          text: true, prefer: s => (below(s) ? 'w' : 'e'), pin: true, r: 8, size: 'sm', hue: k === 2 ? 'persimmon' : undefined,
          show: s => (below(s) ? at(s.difference - half(s)) > 84 : 50 + s.difference + half(s) < (page.narrow ? 74 : 88))
        });
      });
      fig.segment(() => [at(bars()[0]), 46], () => [at(bars()[0]), 152], { hue: 'persimmon', width: 2 });
      fig.handle({
        at: () => [at(bars()[0]), 156], axis: 'x', key: 'effect', snap: 0.5, step: 0.5, hue: 'persimmon', name: 'Mean difference',
        to: (p, s) => ({ effect: (p[0] - 6) / scale() - 50 - (s.difference - s.effect) }), valueText: s => `mean difference ${show(s.difference, 1)}`
      });
      fig.label(() => [at(bars()[0]), 156], s => `${page.narrow ? '' : 'mean '}difference ${show(s.difference, 1)}`, { text: true, prefer: s => (s.difference <= 0 ? 'w' : 'e'), pin: true, r: 20, size: 'sm', hue: 'persimmon', show: s => s.merge < 0.02 || s.merge > 0.98 });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
