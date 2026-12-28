/* 2D widgets about statistical models: see docs/widget-sdk.md.
   ModelsMath holds the pure functions. Random numbers and distribution functions come from ProbabilityMath, which is
   read at call time because the command-line tools load the widget files in alphabetical order. */
(function (root) {
  'use strict';

  /* ---------- Mathematics ---------- */
  const lib = name => (...args) => root.ProbabilityMath[name](...args);
  const [rng, normInv, betaInc, lnGamma, leastSquares] = ['rng', 'normInv', 'betaInc', 'lnGamma', 'leastSquares'].map(lib);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sum = list => list.reduce((a, b) => a + b, 0);
  const mean = list => sum(list) / list.length;
  const range = n => Array.from({ length: n }, (_, i) => i);
  const tidy = (v, step) => Number((Math.round(v / step) * step).toFixed(6));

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

  /* Least squares for any list of columns: solves the normal equations by elimination and returns the coefficients. */
  function fitColumns(columns, y) {
    const n = columns.length;
    const rows = columns.map(a => columns.map(b => sum(a.map((v, i) => v * b[i]))).concat(sum(a.map((v, i) => v * y[i]))));
    for (let i = 0; i < n; i++) {
      let best = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(rows[r][i]) > Math.abs(rows[best][i])) best = r;
      [rows[i], rows[best]] = [rows[best], rows[i]];
      for (let r = 0; r < n; r++) {
        if (r === i) continue;
        const f = rows[r][i] / rows[i][i];
        for (let c = i; c <= n; c++) rows[r][c] -= f * rows[i][c];
      }
    }
    return rows.map((row, i) => row[n] / row[i]);
  }
  const combine = (columns, c) => columns[0].map((_, i) => sum(columns.map((col, k) => c[k] * col[i])));
  /* What the columns leave over of a list, scaled to standard deviation 1. */
  function leftover(list, columns) {
    const fitted = combine(columns, fitColumns(columns, list));
    const rest = list.map((v, i) => v - fitted[i]);
    const size = Math.sqrt(mean(rest.map(v => v * v)));
    return rest.map(v => v / size);
  }
  /* Evenly spread normal values in random order. Each run of `block` neighbors holds small and large values. */
  function normalNoise(n, next, block = n) {
    const out = [];
    while (out.length < n) {
      const size = Math.min(block, n - out.length);
      const part = range(size).map(i => normInv((i + 0.2 + 0.6 * next()) / size));
      for (let i = size - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [part[i], part[j]] = [part[j], part[i]]; }
      out.push(...part);
    }
    return out;
  }

  /* Two groups around (5, 10). The noise is orthogonal to the constant, to x, and to the group, so the model with both
     variables returns `own` and `shift` exactly. */
  const EACH = 12;
  const REACH = 2.2;
  const groupShape = remember(() => {
    const side = EACH / 2;
    const offsets = range(EACH).map(i => (i < side ? -1 : 1) * lerp(0.62, REACH, (i < side ? side - 1 - i : i - side) / (side - 1)));
    const ones = offsets.map(() => 1);
    return [0, 1].map(g => {
      const x = g ? offsets.map(v => -v).reverse() : offsets;
      return { x, noise: leftover(normalNoise(EACH, rng(5, 210 + g), 4), [ones, x]).map(v => 0.72 * v) };
    });
  });
  const centers = s => [0, 1].map(g => { const side = g - 0.5; return [5 + side * s.link, 10 + side * (s.own * s.link + s.shift)]; });
  function groupPoints(s) {
    const mid = centers(s);
    const out = { x: [], y: [], z: [] };
    groupShape().forEach((shape, g) => shape.x.forEach((d, i) => {
      out.x.push(mid[g][0] + d);
      out.y.push(mid[g][1] + s.own * d + shape.noise[i]);
      out.z.push(g);
    }));
    return out;
  }
  const adjustment = remember((own, shift, link) => {
    const p = groupPoints({ own, shift, link });
    const line = leastSquares(p.x, p.y);
    return { points: p, raw: line.slope, intercept: line.intercept };
  }, 40);

  /* Scatter for the residual plots: x from 0 to 10, u = (x - 5) / 5. The noise is orthogonal to 1, u, and u squared. */
  const BEND = 4;
  const DROP = 6;
  const FAR = 9.5;
  const residualNoise = remember((pattern, seed) => {
    const next = rng(seed, 230);
    const far = pattern === 'outlier';
    const n = far ? 22 : 24;
    const x = range(n).map(i => (far ? 0.35 + 5.9 * i / (n - 1) : 0.4 + 9.2 * i / (n - 1)) + 0.2 * (next() - 0.5));
    const u = x.map(v => (v - 5) / 5);
    const columns = [u.map(() => 1), u, u.map(v => v * v)];
    return { x, u, columns, noise: leftover(normalNoise(n, next, 6), columns) };
  });
  function residualData(pattern, strength, seed) {
    const { x, u, columns, noise } = residualNoise(pattern, seed);
    const line = v => 3.5 + 0.45 * v;
    let rest;
    if (pattern === 'fine') rest = noise.map(v => 1.15 * strength * v);
    else if (pattern === 'fan') {
      /* The root moves small values away from 0, so the edges of the fan show with few points. */
      const raw = noise.map((v, i) => Math.sign(v) * Math.sqrt(Math.abs(v)) * lerp(0.6, 0.06 + 0.23 * x[i], strength));
      const fitted = combine(columns, fitColumns(columns, raw));
      rest = raw.map((v, i) => v - fitted[i]);
    } else rest = noise.map(v => 0.5 * v);
    if (pattern === 'curve') {
      const c = fitColumns(columns.slice(0, 2), columns[2]);
      rest = rest.map((v, i) => v - BEND * strength * (columns[2][i] - c[0] - c[1] * u[i]));
    }
    const y = x.map((v, i) => line(v) + rest[i]);
    return pattern === 'outlier' ? { x: x.concat(FAR), y: y.concat(line(FAR) - DROP * strength) } : { x, y };
  }
  /* Coefficients [c0, c1, c2] of the fitted polynomial in u. */
  function polynomialFit(x, y, degree) {
    const u = x.map(v => (v - 5) / 5);
    const c = fitColumns([u.map(() => 1), u, u.map(v => v * v)].slice(0, degree + 1), y);
    return [c[0], c[1], c[2] || 0];
  }
  const polynomial = (c, x) => { const u = (x - 5) / 5; return c[0] + c[1] * u + c[2] * u * u; };
  const residualStudy = remember((pattern, strength, seed) => {
    const { x, y } = residualData(pattern, strength, seed);
    const fits = [1, 2].map(d => polynomialFit(x, y, d));
    const my = mean(y);
    const all = sum(y.map(v => (v - my) * (v - my)));
    return {
      x, y, fits,
      r2: fits.map(c => 1 - sum(y.map((v, i) => (v - polynomial(c, x[i])) ** 2)) / all),
      /* How far the quadratic part of the residuals rises from the ends to the middle. */
      trend: fits.map(c => { const t = Math.abs(polynomialFit(x, y.map((v, i) => v - polynomial(c, x[i])), 2)[2]); return t < 1e-9 ? 0 : t; }),
      slope: fits[0][1] / 5,
      without: pattern === 'outlier' ? polynomialFit(x.slice(0, -1), y.slice(0, -1), 1) : null
    };
  }, 40);

  /* Sixteen people: hours of study, and 1 for a pass. The two classes overlap, so the likelihood has a finite maximum. */
  const PEOPLE = [[0.5, 0], [1, 0], [1.5, 0], [2, 0], [2.5, 1], [3, 0], [3.5, 0], [4, 1], [4.5, 0], [5, 1], [5.5, 0], [6, 1], [6.5, 1], [7.5, 1], [8.5, 1], [9.5, 1]];
  const chance = (x, m, k) => 1 / (1 + Math.exp(-k * (x - m)));
  /* log(1 + e^z) without overflow */
  const softplus = z => (z > 0 ? z + Math.log1p(Math.exp(-z)) : Math.log1p(Math.exp(z)));
  const logisticDeviance = (people, m, k) => 2 * sum(people.map(([x, y]) => softplus(y ? -k * (x - m) : k * (x - m))));
  /* Maximum likelihood by Newton steps on the log-odds b0 + b1 x. A step that raises the deviance is halved. */
  function logisticFit(people) {
    const cost = b => 2 * sum(people.map(([x, y]) => softplus(y ? -b[0] - b[1] * x : b[0] + b[1] * x)));
    let b = [0, 0];
    for (let round = 0; round < 60; round++) {
      let [g0, g1, h00, h01, h11] = [0, 0, 0, 0, 0];
      people.forEach(([x, y]) => {
        const p = 1 / (1 + Math.exp(-b[0] - b[1] * x));
        const w = p * (1 - p);
        g0 += y - p; g1 += (y - p) * x; h00 += w; h01 += w * x; h11 += w * x * x;
      });
      const det = h00 * h11 - h01 * h01;
      let step = [(h11 * g0 - h01 * g1) / det, (h00 * g1 - h01 * g0) / det];
      const now = cost(b);
      for (let half = 0; half < 40 && cost([b[0] + step[0], b[1] + step[1]]) > now; half++) step = step.map(v => v / 2);
      b = [b[0] + step[0], b[1] + step[1]];
      if (Math.abs(step[0]) + Math.abs(step[1]) < 1e-12) break;
    }
    return { m: -b[0] / b[1], k: b[1], deviance: cost(b) };
  }
  const bestCurve = remember(() => logisticFit(PEOPLE));
  /* A person is predicted to pass when the chance reaches the cutoff. */
  const saysPass = (x, s) => chance(x, s.m, s.k) >= s.cut - 1e-9;
  const rate = (y, s) => { const group = PEOPLE.filter(q => q[1] === y); return group.filter(q => saysPass(q[0], s) === (y === 1)).length / group.length; };

  /* The density of Beta(a, b) as a function of x. */
  function betaDensity(a, b) {
    const scale = lnGamma(a + b) - lnGamma(a) - lnGamma(b);
    const power = (base, e) => (e === 0 ? 0 : e * Math.log(base));
    return x => (x < 0 || x > 1 ? 0 : Math.exp(scale + power(x, a - 1) + power(1 - x, b - 1)));
  }
  const betaPdf = (x, a, b) => betaDensity(a, b)(x);
  /* The highest value of the density for a, b of at least 1. */
  const betaPeak = (a, b) => betaPdf(a + b > 2 + 1e-9 ? (a - 1) / (a + b - 2) : 0.5, a, b);
  function betaInv(p, a, b) {
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (betaInc(mid, a, b) < p) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  /* Equal tails: the same chance is left out on each side. */
  const betaInterval = remember((a, b, level) => [betaInv((1 - level / 100) / 2, a, b), betaInv((1 + level / 100) / 2, a, b)], 40);

  root.ModelsMath = {
    fitColumns, groupPoints, residualData, polynomialFit, polynomial, PEOPLE, chance, logisticDeviance, logisticFit, betaPdf, betaPeak, betaInv, betaInterval
  };

  const W = root.MathWidgets;
  if (!W) return;

  /* ---------- Shared parts ---------- */
  const EDGE = 14;
  const show = (v, digits) => root.MathFig.format(v, digits);
  const val = (v, s) => (typeof v === 'function' ? v(s) : v);
  const seedParam = { default: 1, min: 1, max: 99999, step: 1, discrete: true, label: 'Sample number' };

  /* Registers a widget drawn on a page whose world unit is one pixel, at every size. When a lesson is short of room it
     lowers the page and keeps the scale, so text never outgrows its place. build receives (fig, page). */
  function sheet(narrow, wide, def) {
    const build = def.build;
    W.register(Object.assign({ view: w => ({ x: [0, w], y: [0, w < 480 ? Math.min(w * 1.18, narrow) : wide] }), equal: true, pad: 0, minHeight: 100, maxHeight: 900 }, def, {
      build(fig) {
        build(fig, { get w() { return fig.width; }, get h() { return fig.height; }, get narrow() { return fig.width < 480; }, get short() { return fig.height < 230; } });
      }
    }));
  }
  function steps(lo, hi, count) {
    const step = root.MathFig.niceStep((hi - lo) / Math.max(1, count));
    const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
    const out = [];
    for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + 1e-9 * step; i++) out.push([i * step, show(i * step, digits)]);
    return out;
  }
  /* A plot inside a page. box(page, state) gives [left, right, bottom, top] in page units; x and y are data ranges. */
  function plot(fig, page, spec) {
    const me = {
      box: s => spec.box(page, s),
      yr: s => val(spec.y, s),
      X(v, s) { const b = me.box(s); return b[0] + (v - spec.x[0]) / (spec.x[1] - spec.x[0]) * (b[1] - b[0]); },
      Y(v, s) { const b = me.box(s); const r = me.yr(s); return b[2] + (v - r[0]) / (r[1] - r[0]) * (b[3] - b[2]); },
      x(q, s) { const b = me.box(s); return spec.x[0] + (q - b[0]) / (b[1] - b[0]) * (spec.x[1] - spec.x[0]); },
      y(q, s) { const b = me.box(s); const r = me.yr(s); return r[0] + (q - b[2]) / (b[3] - b[2]) * (r[1] - r[0]); },
      p: (x, y) => s => [me.X(val(x, s), s), me.Y(val(y, s), s)],
      span: (d, s) => (val(d, s) || spec.x).map(v => me.X(v, s)),
      curve: (f, o = {}) => fig.curve((q, s) => me.Y(f(me.x(q, s), s), s), Object.assign({}, o, { domain: s => me.span(o.domain, s) })),
      area: (f, d, o = {}) => fig.area((q, s) => me.Y(f(me.x(q, s), s), s), (q, s) => me.Y(0, s), s => me.span(d, s), o),
      /* `drop` lowers the numbers to leave room for a knob on the axis. */
      xAxis: (o = {}) => fig.custom(ctx => {
        const s = ctx.state;
        const [l, r, b] = me.box(s);
        const list = (o.ticks || steps(spec.x[0], spec.x[1], (r - l) / 52)).map(t => [ctx.px([me.X(t[0], s), b]), t[1]]);
        const [from, to] = [ctx.px([l, b]), ctx.px([r, b])];
        ctx.marks = list.map(t => [t[0][0], t[0][1] + 13 + (o.drop || 0)]);
        return [
          ctx.el('path', { d: `M${from.join(' ')}L${to.join(' ')}`, stroke: 'muted', width: 1.75 }),
          ctx.el('path', { d: list.map(t => `M${t[0][0]} ${t[0][1] - 3.5}v7`).join(''), stroke: 'muted', width: 1.75 })
        ].concat(o.numbers === false ? [] : list.map(t => ctx.el('text', { class: 'mf-tick', x: t[0][0], y: t[0][1] + 18 + (o.drop || 0), 'text-anchor': 'middle', text: t[1] })));
      }, { layer: 'grid' }),
      yAxis: (o = {}) => fig.custom(ctx => {
        const s = ctx.state;
        const [l, r, b, t] = me.box(s);
        const list = (val(o.ticks, s) || steps(...me.yr(s), (t - b) / (o.gap || 40))).map(q => [ctx.px([l, me.Y(q[0], s)]), q[1]]);
        const right = ctx.px([r, 0])[0];
        ctx.marks = list.map(q => [q[0][0] - 14, q[0][1]]);
        return [ctx.el('path', { d: list.map(q => `M${q[0][0]} ${q[0][1]}H${right}`).join(''), stroke: 'grid', width: 1.25, opacity: 0.7 })]
          .concat(list.map(q => ctx.el('text', { class: 'mf-tick', x: q[0][0] - (o.away || 7), y: q[0][1] + 4.5, 'text-anchor': 'end', text: q[1] })));
      }, { layer: 'grid' })
    };
    return me;
  }
  /* One row of marks with names along the top. Each item is { text, mark: 'dot' | 'open' | 'line' | 'dash', hue, wide, show };
     `wide` is the measured width of the name in pixels. The gaps shrink on a narrow page. */
  function legend(fig, page, items) {
    const mark = q => (q.mark === 'dot' || q.mark === 'open' ? 13 : 22);
    const room = q => mark(q) + 6 + val(q.wide);
    const y = () => page.h - EDGE - 9;
    const left = (i, s) => {
      const shown = items.filter(q => !q.show || q.show(s));
      const gap = clamp((page.w - 2 * EDGE - sum(shown.map(room))) / Math.max(1, shown.length - 1), 6, 16);
      return EDGE + sum(items.slice(0, i).filter(q => shown.includes(q)).map(q => room(q) + gap));
    };
    items.forEach((item, i) => {
      const o = { hue: item.hue || 'ink', show: item.show };
      if (mark(item) === 13) fig.dots(s => (!item.show || item.show(s) ? [{ x: left(i, s) + 6.5, y: y(), r: 5.5, hue: o.hue, fill: item.mark === 'dot' ? 'solid' : 'paper', stroke: item.mark === 'dot' ? false : 'hue', width: 2.25 }] : []));
      else fig.segment(s => [left(i, s), y()], s => [left(i, s) + 22, y()], Object.assign({ stroke: 'hue', width: 3, dash: item.mark === 'dash' ? '6 5' : false }, o));
      fig.label(s => [left(i, s) + mark(item) + 2, y()], item.text, { text: true, prefer: 'e', pin: true, r: 4, size: 'sm', hue: item.hue, show: item.show });
    });
  }

  /* ---------- Hold the other variable fixed ---------- */
  const signOf = v => (v < 0 ? -1 : 1);
  const adjusted = s => { const r = adjustment(s.own, s.shift, s.link); return { raw: r.raw, adjusted: s.own, bias: r.raw - s.own }; };
  const firstThat = (s, tests, patches) => patches.find(patch => { const q = Object.assign({}, s, patch); return tests(Object.assign(q, adjusted(q))); }) || patches[patches.length - 1];
  const GAPS = [{}, { link: 3 }, { shift: 4 }, { link: 3, shift: 4 }];
  const flipped = s => s.raw * s.own < 0 && Math.min(Math.abs(s.raw), Math.abs(s.own)) >= 0.1 - 1e-9;
  const illusory = s => Math.abs(s.own) < 1e-9 && Math.abs(s.raw) >= 0.3;
  sheet(346, 400, {
    id: 'stat.adjust',
    title: 'Hold the other variable fixed',
    tags: ['statistics', 'regression', 'confounding'],
    params: {
      own: { default: 0.5, min: -1, max: 1, step: 0.1, label: 'Slope inside each group' },
      shift: { default: 4, min: -6, max: 6, step: 0.5, label: 'Effect of the second variable on y' },
      link: { default: 3, min: 0, max: 5, step: 0.5, label: 'Distance between the group centers in x' },
      view: { default: 'raw', options: ['raw', 'adjusted', 'both'], label: 'Line through all points, lines of the model with both variables, or both' }
    },
    derive: adjusted,
    controls: [
      { type: 'segmented', key: 'view', label: 'Lines', hideLabel: true, options: [{ value: 'raw', label: 'All points' }, { value: 'adjusted', label: 'Each group' }, { value: 'both', label: 'Both' }] },
      { type: 'slider', key: 'own', label: 'Slope inside groups', format: v => show(v, 1) },
      { type: 'slider', key: 'shift', label: 'Effect of group', format: v => show(v, 1) },
      { type: 'slider', key: 'link', label: 'Distance in $x$', format: v => show(v, 1) }
    ],
    readout: [
      { label: 'Slope, all points', value: s => show(s.raw, 2), show: s => s.view !== 'adjusted' },
      { label: 'Slope, group held fixed', value: s => show(s.adjusted, 2), show: s => s.view !== 'raw' },
      { label: 'Bias', value: s => show(s.bias, 2), hue: 'iris', show: s => s.view === 'both' }
    ],
    describe: s => `${2 * EACH} points, ${EACH} in group 0 and ${EACH} in group 1. Inside each group y changes by ${show(s.own, 1)} per unit of x. At equal x, group 1 stands ${show(s.shift, 1)} from group 0 in y, and the group centers lie ${show(s.link, 1)} apart in x. ${{ raw: 'The figure shows the line through all points', adjusted: 'The figure shows two parallel lines, one for each group', both: 'The figure shows the line through all points and two parallel lines, one for each group' }[s.view]}. The line through all points has slope ${show(s.raw, 2)}. With the group held fixed the slope is ${show(s.adjusted, 2)}, so the bias is ${show(s.bias, 2)}.`,
    goals: {
      'no-bias': {
        prompt: 'Keep an effect of the second variable, and give the line through all points the same slope as the groups.',
        check: s => Math.abs(s.bias) < 0.02 && Math.abs(s.shift) > 1e-9,
        solution: s => Object.assign({ link: 0 }, Math.abs(s.shift) < 1e-9 ? { shift: 4 } : {})
      },
      flip: {
        prompt: 'Make the line through all points slope one way while both groups slope the other way.',
        check: flipped,
        /* Half of the bias, with the opposite sign, leaves two slopes of about the same size. */
        solution: s => firstThat(s, flipped, GAPS.map(gap => {
          const bias = adjusted(Object.assign({}, s, gap)).bias;
          return Object.assign({ own: tidy(-signOf(bias) * clamp(Math.floor(Math.abs(bias) * 5 + 1e-9) / 10, 0.1, 1), 0.1) }, gap);
        }))
      },
      illusion: {
        prompt: 'Set the slope inside the groups to 0 and still get a slope of at least 0.3 in size through all points.',
        check: illusory,
        solution: s => firstThat(s, illusory, GAPS.map(gap => Object.assign({ own: 0 }, gap)))
      }
    },
    build(fig, page) {
      const HUES = ['cobalt', 'persimmon'];
      const tallest = s => Math.max(...adjustment(s.own, s.shift, s.link).points.y.map(y => Math.abs(y - 10)));
      const half = fig.follow(s => (tallest(s) <= 6 ? 6.4 : 9.6), 'glide');
      const P = plot(fig, page, { box: ({ w, h }) => [42, w - 22, 50, h - 40], x: [0, 10], y: () => [10 - half(), 10 + half()] });
      P.yAxis();
      P.xAxis({ drop: 7 });
      legend(fig, page, [
        { text: 'group 0', mark: 'dot', hue: 'cobalt', wide: 51 }, { text: 'group 1', mark: 'dot', hue: 'persimmon', wide: 48 },
        { text: 'all points', mark: 'line', wide: 60, show: s => s.view !== 'adjusted' }
      ]);
      const apart = s => s.view !== 'raw';
      const on = (g, x, s) => { const c = centers(s)[g]; return c[1] + s.own * (x - c[0]); };
      const reach = (g, s) => { const c = centers(s)[g][0]; return [c - REACH - 0.15, c + REACH + 0.15]; };
      /* The gap between the parallel lines at one x is the effect of the group. */
      fig.segment(s => P.p(centers(s)[1][0], on(0, centers(s)[1][0], s))(s), s => P.p(...centers(s)[1])(s), { hue: 'iris', stroke: 'hue', width: 2.5, dash: '3 4', show: apart });
      HUES.forEach((hue, g) => {
        P.curve((x, s) => on(g, x, s), { hue, width: 2, dash: '6 5', opacity: 0.75, show: apart });
        P.curve((x, s) => on(g, x, s), { hue, width: 3.5, domain: s => reach(g, s), show: apart });
        fig.dots(s => { const p = groupPoints(s); return range(EACH).map(i => ({ x: P.X(p.x[g * EACH + i], s), y: P.Y(p.y[g * EACH + i], s), hue })); }, { r: page.narrow ? 4.5 : 6, key: true });
      });
      P.curve((x, s) => { const r = adjustment(s.own, s.shift, s.link); return r.intercept + r.raw * x; }, { stroke: 'ink', width: 3.25, show: s => s.view !== 'adjusted', layer: 'front' });
      /* The distance between the centers, on the axis. */
      const foot = g => s => [P.X(centers(s)[g][0], s), P.box(s)[2]];
      fig.segment(foot(0), foot(1), { stroke: 'ink', width: 4 });
      fig.point(foot(0), { hue: 'cobalt', r: 6 });
      fig.handle({ at: foot(1), to: (p, s) => ({ link: 2 * (P.x(p[0], s) - 5) }), key: 'link', snap: 0.5, step: 0.5, axis: 'x', hue: 'persimmon', name: 'Distance between the group centers', valueText: s => show(s.link, 1) });
      fig.handle({
        at: s => P.p(...centers(s)[1])(s), to: (p, s) => ({ shift: 2 * (P.y(p[1], s) - 10) - s.own * s.link }), key: 'shift', snap: 0.5, step: 0.5, axis: 'y', hue: 'persimmon',
        name: 'Effect of the group on y', valueText: s => show(s.shift, 1)
      });
    }
  });

  /* ---------- Residual plots ---------- */
  sheet(408, 480, {
    id: 'stat.residuals',
    title: 'What the leftovers show',
    tags: ['statistics', 'regression', 'residuals'],
    params: {
      pattern: { default: 'fine', options: ['fine', 'curve', 'fan', 'outlier'], label: 'What the data hold: plain scatter, a bend, growing scatter, or one far point' },
      strength: { default: 0.7, min: 0, max: 1, step: 0.05, label: 'Strength of the pattern; for plain scatter, its size' },
      degree: { default: 1, min: 1, max: 2, step: 1, discrete: true, label: 'Degree of the fitted model: 1 for a line, 2 for a parabola' },
      seed: seedParam
    },
    derive(s) {
      const r = residualStudy(s.pattern, s.strength, s.seed);
      const i = s.degree === 2 ? 1 : 0;
      return { r2: r.r2[i], trend: r.trend[i], slope: r.slope };
    },
    controls: [
      { type: 'segmented', key: 'degree', label: 'Model', options: [{ value: 1, label: 'Line' }, { value: 2, label: 'Parabola' }] },
      { type: 'slider', key: 'strength', label: 'Strength', format: v => show(v, 2) }
    ],
    readout: [
      { label: '$R^2$', value: s => show(s.r2, 2) },
      { label: 'Slope of the line', value: s => show(s.slope, 2), show: s => s.degree === 1 },
      { label: 'Bend left in the residuals', value: s => show(s.trend, 2), hue: 'persimmon' }
    ],
    describe(s) {
      const n = s.pattern === 'outlier' ? 23 : 24;
      const held = {
        fine: s.strength > 0 ? 'The points scatter evenly around a straight trend' : 'The points lie exactly on a straight line',
        curve: s.strength > 0 ? 'The points follow a trend that bends down' : 'The points scatter evenly around a straight trend',
        fan: s.strength > 0 ? 'The scatter grows from left to right' : 'The points scatter evenly around a straight trend',
        outlier: `One point stands far to the right at x = ${FAR}, ${show(DROP * s.strength, 1)} below the trend of the others`
      }[s.pattern];
      const last = s.pattern === 'outlier' ? (() => { const r = residualStudy(s.pattern, s.strength, s.seed); return r.y[n - 1] - polynomial(r.fits[s.degree - 1], FAR); })() : 0;
      return `Above, ${n} points with a fitted ${s.degree === 2 ? 'parabola' : `line of slope ${show(s.slope, 2)}`}. ${held}. R squared is ${show(s.r2, 2)}. Below, the residuals against x. The bend left in them has size ${show(s.trend, 2)}.${s.pattern === 'outlier' ? ` The residual of the far point is ${show(last, 2)}.` : ''}`;
    },
    goals: {
      straighten: {
        prompt: 'The points bend. Change the model until no bend is left in the residuals.',
        check: s => s.pattern === 'curve' && s.trend < 0.05, solution: s => Object.assign({ degree: 2 }, s.pattern === 'curve' ? {} : { pattern: 'curve' })
      },
      gone: { prompt: 'Move the strength to 0 and see what the residuals keep.', check: s => s.strength < 1e-9, solution: { strength: 0 } }
    },
    build(fig, page) {
      const [left, right] = [44, 22];
      const low = () => Math.min(page.narrow ? 112 : 136, 0.42 * (page.h - 114));
      const P = plot(fig, page, { box: ({ w, h }) => [left, w - right, low() + 78, h - 36], x: [0, 10], y: [0, 12] });
      const R = plot(fig, page, { box: ({ w }) => [left, w - right, 38, 38 + low()], x: [0, 10], y: [-4.4, 4.4] });
      P.yAxis({ gap: 44 });
      P.xAxis({ numbers: false });
      R.yAxis({ ticks: () => (low() < 44 ? [[-4, ''], [0, '0'], [4, '']] : [[-4, '−4'], [0, '0'], [4, '4']]) });
      R.xAxis();
      const curved = fig.follow(s => s.degree - 1, 'glide');
      const study = s => residualStudy(s.pattern, s.strength, s.seed);
      const model = (x, s) => { const [a, b] = study(s).fits; return lerp(polynomial(a, x), polynomial(b, x), curved()); };
      const far = s => s.pattern === 'outlier';
      fig.segment(s => [left, R.Y(0, s)], s => [page.w - right, R.Y(0, s)], { stroke: 'ink', width: 2.5 });
      /* The same stick in both panes: from the model to the point, and from zero to the residual. */
      fig.custom(ctx => {
        const s = ctx.state;
        const { x, y } = study(s);
        const stick = (a, b) => { const [p, q] = [ctx.px(a), ctx.px(b)]; return `M${p.map(v => v.toFixed(1)).join(' ')}L${q.map(v => v.toFixed(1)).join(' ')}`; };
        const d = x.map((v, i) => stick([P.X(v, s), P.Y(model(v, s), s)], [P.X(v, s), P.Y(y[i], s)]) + stick([R.X(v, s), R.Y(0, s)], [R.X(v, s), R.Y(y[i] - model(v, s), s)])).join('');
        return ctx.el('path', { d, hue: 'persimmon', stroke: 'hue', width: 2 });
      }, { layer: 'fill' });
      P.curve((x, s) => { const c = study(s).without; return c ? polynomial(c, x) : NaN; }, { stroke: 'ink', width: 2, dash: '6 5', opacity: 0.7, show: far });
      P.curve(model, { stroke: 'ink', width: 3.25 });
      const r = page.narrow ? 4.5 : 5.5;
      fig.dots(s => { const { x, y } = study(s); return x.map((v, i) => ({ x: P.X(v, s), y: P.Y(y[i], s), hue: 'cobalt' })); }, { r });
      fig.dots(s => { const { x, y } = study(s); return x.map((v, i) => ({ x: R.X(v, s), y: R.Y(y[i] - model(v, s), s), r: far(s) && i === x.length - 1 ? 7.5 : r, hue: 'persimmon' })); }, { r, key: true });
      fig.handle({
        at: s => P.p(FAR, 3.5 + 0.45 * FAR - DROP * s.strength)(s), to: (p, s) => ({ strength: (3.5 + 0.45 * FAR - P.y(p[1], s)) / DROP }), key: 'strength', snap: 0.05, step: -0.05, axis: 'y', hue: 'cobalt',
        name: 'Far point', valueText: s => `${show(DROP * s.strength, 1)} below the trend of the others`, show: far
      });
      const caption = (y, text) => fig.label(() => [left, y()], text, { text: true, prefer: 'e', pin: true, r: 0, size: 'sm' });
      caption(() => page.h - EDGE - 9, s => `data and fitted ${s.degree === 2 ? 'parabola' : 'line'}`);
      caption(() => low() + 52, 'residuals: data minus fitted value');
      fig.label(P.p(10, 8), 'without the far point', { text: true, prefer: 'nw', pin: true, r: 6, size: 'sm', show: s => far(s) && !page.short });
    }
  });

  /* ---------- The S curve ---------- */
  const oddsText = v => (v >= 1000 ? 'over 1000' : v < 0.001 ? 'under 0.001' : show(v, v < 0.1 ? 3 : v < 100 ? 2 : 0));
  const probabilityText = p => (p > 0.9995 ? 'over 0.999' : p < 0.0005 ? 'under 0.001' : show(p, 3));
  const fitting = s => s.view === 'fit';
  const sorting = s => s.view === 'classify';
  const best = () => { const b = bestCurve(); return { m: tidy(b.m, 0.1), k: tidy(b.k, 0.05) }; };
  /* The highest cutoff on the scale of the slider that still finds everyone who passed; 0 when there is none. */
  const widestCut = s => { const least = Math.min(...PEOPLE.filter(q => q[1]).map(q => chance(q[0], s.m, s.k))); return clamp(tidy(Math.floor(least / 0.05 + 1e-6) * 0.05, 0.05), 0, 0.95); };
  sheet(328, 378, {
    id: 'stat.logistic',
    title: 'The S curve',
    tags: ['statistics', 'regression', 'logistic', 'classification'],
    params: {
      m: { default: 3, min: 0, max: 10, step: 0.1, label: 'Hours at which the chance is one half' },
      k: { default: 0.4, min: -2, max: 3, step: 0.05, label: 'Change of the log-odds for one more hour' },
      x: { default: 5, min: 0, max: 10, step: 0.5, label: 'Hours of the person being read' },
      cut: { default: 0.5, min: 0.05, max: 0.95, step: 0.05, label: 'Cutoff: predict a pass from this chance upward' },
      view: { default: 'fit', options: ['fit', 'classify'], label: 'Fit the curve, or predict pass and fail with a cutoff' }
    },
    derive(s) {
      const z = s.k * (s.x - s.m);
      return {
        p: chance(s.x, s.m, s.k), odds: Math.exp(z), ratio: Math.exp(s.k), deviance: logisticDeviance(PEOPLE, s.m, s.k), best: bestCurve().deviance,
        sens: rate(1, s), spec: rate(0, s)
      };
    },
    controls: [
      { type: 'slider', key: 'm', label: 'Midpoint $m$', format: v => show(v, 1), show: fitting },
      { type: 'slider', key: 'k', label: 'Steepness $k$', format: v => show(v, 2), show: fitting },
      { type: 'slider', key: 'x', label: 'Hours $x$', format: v => show(v, 1), hue: 'iris', show: fitting },
      { type: 'slider', key: 'cut', label: 'Cutoff', format: v => show(v, 2), show: sorting }
    ],
    readout: [
      { label: 'Chance $p$', value: s => probabilityText(s.p), hue: 'iris', show: fitting },
      { label: 'Odds', value: s => oddsText(s.odds), hue: 'iris', show: fitting },
      { label: 'Odds ratio for one hour', value: s => show(s.ratio, 2), show: fitting },
      { label: 'Deviance', value: s => show(s.deviance, 2), hue: 'persimmon', show: fitting },
      { label: 'Lowest possible', value: s => show(s.best, 2), show: fitting },
      { label: 'Sensitivity', value: s => show(s.sens, 3), hue: 'cobalt', show: sorting },
      { label: 'Specificity', value: s => show(s.spec, 3), hue: 'persimmon', show: sorting }
    ],
    describe(s) {
      const count = y => PEOPLE.filter(q => q[1] === y).length;
      const start = `${PEOPLE.length} people by hours of study: ${count(1)} passed, drawn at 1, and ${count(0)} failed, drawn at 0. The curve for the chance of passing has midpoint ${show(s.m, 1)} hours and steepness ${show(s.k, 2)}.`;
      return sorting(s)
        ? `${start} Everyone with a chance of at least ${show(s.cut, 2)} is predicted to pass. This finds ${Math.round(s.sens * count(1))} of the ${count(1)} who passed, sensitivity ${show(s.sens, 3)}, and ${Math.round(s.spec * count(0))} of the ${count(0)} who failed, specificity ${show(s.spec, 3)}.`
        : `${start} At ${show(s.x, 1)} hours the chance is ${probabilityText(s.p)} and the odds are ${oddsText(s.odds)}. One more hour multiplies the odds by ${show(s.ratio, 2)}. The deviance is ${show(s.deviance, 2)}; the lowest possible is ${show(s.best, 2)}.`;
    },
    goals: {
      'best-fit': { prompt: 'Move the midpoint and the steepness until the deviance is within 0.3 of the lowest possible value.', check: s => s.deviance <= s.best + 0.3, solution: best },
      double: { prompt: 'Choose the steepness so that one more hour doubles the odds.', goal: { state: 'ratio', near: 2, tolerance: 0.06 }, solution: { k: 0.7 } },
      'catch-all': {
        prompt: 'Move the cutoff until everyone who passed is predicted to pass.', check: s => sorting(s) && s.sens === 1,
        solution(s) {
          const own = widestCut(s);
          const curve = own >= 0.05 ? {} : best();
          return Object.assign({ view: 'classify', cut: own >= 0.05 ? own : widestCut(curve) }, curve);
        }
      }
    },
    build(fig, page) {
      /* Between the row of failures and the axis there is always room for a knob or a line of text. */
      const [under, over] = [28, 9];
      const box = ({ w, h }) => [48, w - 32, 56, h - 36];
      const P = plot(fig, page, { box, x: [0, 10], y: () => { const b = box(page); const inner = Math.max(20, b[3] - b[2] - under - over); return [-under / inner, 1 + over / inner]; } });
      const curve = (x, s) => chance(x, s.m, s.k);
      const floor = s => P.box(s)[2];
      const r = page.narrow ? 5 : 6.5;
      P.yAxis({ ticks: [[0, '0'], [0.5, '0.5'], [1, '1']], away: 14 });
      P.xAxis({ drop: 6 });
      fig.label(() => [(48 + page.w - 32) / 2, EDGE + 5], 'hours of study', { text: true, prefer: 'c', pin: true, size: 'sm' });
      fig.label(() => [EDGE, page.h - EDGE - 9], 'chance of passing', { text: true, prefer: 'e', pin: true, r: 0, size: 'sm', show: fitting });

      /* Where the curve meets the cutoff. The predicted side is a band of the plane. */
      const edge = s => s.m + Math.log(s.cut / (1 - s.cut)) / s.k;
      const band = s => {
        if (Math.abs(s.k) < 1e-6) return s.cut <= 0.5 + 1e-9 ? [0, 10] : null;
        const e = clamp(edge(s), 0, 10);
        const out = s.k > 0 ? [e, 10] : [0, e];
        return out[1] - out[0] > 1e-6 ? out : null;
      };
      const corners = s => { const b = band(s) || [0, 0]; const q = P.box(s); return [[P.X(b[0], s), q[2]], [P.X(b[1], s), q[2]], [P.X(b[1], s), q[3]], [P.X(b[0], s), q[3]]]; };
      fig.polygon(corners, { hue: 'cobalt', fill: 0.12, stroke: false, layer: 'back', show: s => sorting(s) && !!band(s) });
      fig.segment(P.p(0, s => s.cut), P.p(10, s => s.cut), { stroke: 'ink', width: 2.25, dash: '6 5', show: sorting });
      const inside = s => Math.abs(s.k) > 1e-6 && edge(s) > 0 && edge(s) < 10;
      fig.segment(s => [P.X(edge(s), s), floor(s)], s => [P.X(edge(s), s), P.box(s)[3]], { hue: 'cobalt', stroke: 'hue', width: 2.25, show: s => sorting(s) && inside(s) });
      const side = (pass, text) => fig.label(s => {
        const b = band(s);
        const [lo, hi] = pass ? b || [0, 0] : !b ? [0, 10] : b[0] > 0 ? [0, b[0]] : [b[1], 10];
        return [P.X((lo + hi) / 2, s), floor(s) + 13];
      }, text, {
        text: true, prefer: 'c', pin: true, size: 'sm', hue: pass ? 'cobalt' : undefined,
        show(s) { const b = band(s); const wide = P.X(b ? b[1] - b[0] : 0, s) - P.X(0, s); return sorting(s) && (pass ? wide : P.X(10, s) - P.X(0, s) - wide) > 92; }
      });
      side(true, 'predict pass');
      side(false, 'predict fail');

      /* The stick from a person to the curve is the part of the chance that the curve gave to the other outcome. */
      fig.custom(ctx => (fitting(ctx.state) ? [0, 1].map(y => {
        const s = ctx.state;
        const d = PEOPLE.filter(q => q[1] === y).map(q => { const [a, b] = [ctx.px(P.p(q[0], y)(s)), ctx.px(P.p(q[0], curve(q[0], s))(s))]; return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}V${b[1].toFixed(1)}`; }).join('');
        return ctx.el('path', { d, hue: y ? 'cobalt' : 'persimmon', stroke: 'hue', width: 2, opacity: 0.45 });
      }) : []), { layer: 'fill' });
      P.curve(curve, { stroke: 'ink', width: 3.25 });
      fig.dots(s => PEOPLE.map(([x, y]) => {
        const right = !sorting(s) || saysPass(x, s) === (y === 1);
        return { x: P.X(x, s), y: P.Y(y, s), hue: y ? 'cobalt' : 'persimmon', fill: right ? 'solid' : 'paper', stroke: right ? false : 'hue', width: 2.5 };
      }), { r, key: true });
      fig.label(() => [page.w - 32, page.h - EDGE - 9], 'passed', { text: true, prefer: 'w', pin: true, r: 5, size: 'sm', hue: 'cobalt', show: fitting });
      fig.label(P.p(10, 0), 'failed', { text: true, prefer: s => (curve(8.6, s) > 0.3 ? 'nw' : 'sw'), pin: true, r: 5, size: 'sm', hue: 'persimmon', show: fitting });
      const brief = () => page.w < 330;
      legend(fig, page, [
        { text: () => (brief() ? 'right' : 'predicted right'), mark: 'dot', wide: () => (brief() ? 32 : 98), show: sorting },
        { text: () => (brief() ? 'wrong' : 'predicted wrong'), mark: 'open', wide: () => (brief() ? 40 : 106), show: sorting }
      ]);

      /* Reading one person: up to the curve, then across to the scale. */
      fig.segment(s => [P.X(s.x, s), floor(s)], s => P.p(s.x, s.p)(s), { hue: 'iris', stroke: 'hue', width: 2.5, dash: '6 5', show: fitting, layer: 'front' });
      fig.segment(s => P.p(s.x, s.p)(s), s => P.p(0, s.p)(s), { hue: 'iris', stroke: 'hue', width: 2.5, dash: '6 5', show: fitting, layer: 'front' });
      fig.point(s => P.p(s.x, s.p)(s), { hue: 'iris', r: 6, show: fitting });
      fig.handle({ at: s => [P.X(s.x, s), floor(s)], to: (p, s) => ({ x: P.x(p[0], s) }), key: 'x', snap: 0.5, step: 0.5, axis: 'x', hue: 'iris', name: 'Hours of the person being read', valueText: s => `${show(s.x, 1)} hours, chance ${probabilityText(s.p)}`, show: fitting });
      fig.handle({ at: P.p(s => s.m, 0.5), to: (p, s) => ({ m: P.x(p[0], s) }), key: 'm', snap: 0.1, step: 0.1, axis: 'x', hue: 'ink', name: 'Midpoint of the curve', valueText: s => `${show(s.m, 1)} hours`, show: fitting });
      fig.handle({ at: s => [P.X(10, s) + 9, P.Y(s.cut, s)], to: (p, s) => ({ cut: P.y(p[1], s) }), key: 'cut', snap: 0.05, step: 0.05, axis: 'y', hue: 'ink', name: 'Cutoff', valueText: s => show(s.cut, 2), show: sorting });
    }
  });

  /* ---------- Prior, data, posterior ---------- */
  const hits = s => Math.min(s.k, s.n);
  function means(s) {
    const k = hits(s);
    return { priorMean: s.a / (s.a + s.b), share: s.n ? k / s.n : 0, mean: (s.a + k) / (s.a + s.b + s.n) };
  }
  const overruled = s => s.n >= 10 && Math.abs(s.mean - s.share) <= 0.02 + 1e-9;
  const held = s => s.n >= 10 && Math.abs(s.priorMean - s.share) >= 0.2 - 1e-9 && Math.abs(s.mean - s.priorMean) < Math.abs(s.mean - s.share) - 1e-9;
  const pick = (s, test, patches) => patches.find(patch => { const q = Object.assign({}, s, patch); return test(Object.assign(q, means(q))); }) || patches[patches.length - 1];
  const SOLVE = {
    /* More data with the same share. A firm prior also has to give way. */
    overrule(s) {
      const data = { n: 60, k: s.n ? Math.round(60 * hits(s) / s.n) : 42 };
      return pick(s, overruled, [data, Object.assign({ a: 1, b: 1 }, data)]);
    },
    /* A firm prior on the other side of the data. Only when the data leave no room do they change as well. */
    stubborn: s => pick(s, held, [[20, 20], [10, 40], [40, 10], [22, 40], [40, 22]].map(([a, b]) => ({ a, b })).concat({ n: 10, k: 9, a: 20, b: 20 }))
  };
  sheet(346, 394, {
    id: 'stat.beta',
    title: 'Belief meets data',
    tags: ['statistics', 'bayes', 'probability', 'distribution'],
    params: {
      a: { default: 2, min: 1, max: 40, step: 1, discrete: true, label: 'Prior a' },
      b: { default: 2, min: 1, max: 40, step: 1, discrete: true, label: 'Prior b' },
      k: { default: 7, min: 0, max: 60, step: 1, discrete: true, label: 'Successes in the data, at most n' },
      n: { default: 10, min: 0, max: 60, step: 1, discrete: true, label: 'Trials in the data' },
      level: { default: 95, options: [80, 95], discrete: true, label: 'Level of the credible interval in percent' }
    },
    derive(s) {
      const k = hits(s);
      const [lo, hi] = betaInterval(s.a + k, s.b + s.n - k, s.level);
      return Object.assign({ k, lo, hi }, means(s));
    },
    controls: [
      { type: 'slider', key: 'a', label: 'Prior $a$' },
      { type: 'slider', key: 'b', label: 'Prior $b$' },
      { type: 'slider', key: 'n', label: 'Trials $n$', hue: 'persimmon' },
      { type: 'slider', key: 'k', label: 'Successes $k$', hue: 'persimmon' }
    ],
    readout: [
      { label: 'Prior mean', value: s => show(s.priorMean, 3) },
      { label: 'Share in the data', value: s => (s.n ? show(s.share, 3) : 'no data'), hue: 'persimmon' },
      { label: 'Posterior mean', value: s => show(s.mean, 3), hue: 'cobalt' },
      { label: 'Credible interval', value: s => `${s.level}%: ${show(s.lo, 2)} to ${show(s.hi, 2)}`, hue: 'cobalt' }
    ],
    describe: s => `Densities of an unknown share from 0 to 1. The prior is Beta(${s.a}, ${s.b}) with mean ${show(s.priorMean, 3)}. ${s.n ? `The data hold ${hits(s)} successes in ${s.n} trials, a share of ${show(s.share, 3)}.` : 'There are no data yet.'} The posterior is Beta(${s.a + hits(s)}, ${s.b + s.n - hits(s)}) with mean ${show(s.mean, 3)}. The ${s.level}% credible interval runs from ${show(s.lo, 2)} to ${show(s.hi, 2)}.`,
    goals: {
      flat: { prompt: 'Choose the prior that gives every share the same density.', check: s => s.a === 1 && s.b === 1, solution: { a: 1, b: 1 } },
      overrule: { prompt: 'With at least 10 trials, bring the posterior mean within 0.02 of the share in the data.', check: overruled, solution: SOLVE.overrule },
      stubborn: { prompt: 'Keep at least 10 trials and a share at least 0.2 away from the prior mean. Make the prior so firm that the posterior mean stays closer to the prior mean.', check: held, solution: SOLVE.stubborn }
    },
    build(fig, page) {
      const flow = fig.follow(s => [s.a, s.b, hits(s), s.n], 'glide');
      const ends = fig.follow(s => [s.lo, s.hi], 'glide');
      /* The posterior always fits. A much sharper prior or likelihood runs out at the top. */
      const shapes = remember((a, b, k, n) => {
        const pairs = { prior: [a, b], data: [k + 1, Math.max(1, n - k + 1)], posterior: [a + k, Math.max(1, b + n - k)] };
        const peak = betaPeak(...pairs.posterior);
        const out = { top: 1.05 * Math.max(peak, Math.min(betaPeak(...pairs.prior), 1.6 * peak), Math.min(betaPeak(...pairs.data), 1.6 * peak)) };
        Object.keys(pairs).forEach(key => { out[key] = betaDensity(...pairs[key]); });
        return out;
      });
      const now = () => shapes(...flow());
      /* A short page gives up the two names under the scale; the legend has the same colors. */
      const low = () => (page.short ? 22 : 0);
      const P = plot(fig, page, { box: ({ w, h }) => [24, w - 24, 98 - low(), h - 40], x: [0, 1], y: () => [0, now().top] });
      const density = key => x => { const v = now()[key](clamp(x, 0, 1)); return v <= now().top ? v : NaN; };
      const known = s => s.n > 0;
      P.area(density('posterior'), null, { hue: 'cobalt', fill: 0.1 });
      P.area(density('posterior'), () => ends(), { hue: 'cobalt', fill: 0.34, key: true });
      P.curve(density('prior'), { stroke: 'ink', width: 2.5, dash: '6 5' });
      /* With a flat prior the two curves agree, so the thin one lies on the thick one. */
      P.curve(density('posterior'), { hue: 'cobalt', width: 4.5 });
      P.curve(density('data'), { hue: 'persimmon', width: 2.25, show: known });
      P.xAxis({ ticks: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']] });
      legend(fig, page, [
        { text: 'prior', mark: 'dash', wide: 32 }, { text: 'likelihood', mark: 'line', hue: 'persimmon', wide: 63, show: known }, { text: 'posterior', mark: 'line', hue: 'cobalt', wide: 60 }
      ]);

      /* The posterior mean divides the way from the prior mean to the share as n to a + b. */
      const row = () => 52 - low();
      const place = { prior: () => { const [a, b] = flow(); return a / (a + b); }, share: () => { const [, , k, n] = flow(); return n > 0 ? k / n : 0; }, post: () => { const [a, b, k, n] = flow(); return (a + k) / (a + b + n); } };
      const at = (key, up = 0) => s => [P.X(clamp(place[key](), 0, 1), s), row() + up];
      const base = s => P.box(s)[2];
      fig.segment(s => [P.X(place.post(), s), base(s)], s => [P.X(place.post(), s), P.Y(now().posterior(place.post()), s)], { hue: 'cobalt', stroke: 'hue', width: 2, dash: '3 4' });
      fig.point(s => [P.X(place.post(), s), base(s)], { r: 6, hue: 'cobalt' });
      fig.segment(at('prior'), at('share'), { stroke: 'muted', width: 4, show: known });
      fig.segment(at('post', -10), at('post', 10), { hue: 'cobalt', stroke: 'hue', width: 4.5, show: known });
      fig.point(at('prior'), { r: 7, open: true, hue: 'ink' });
      fig.handle({
        at: at('share'), to: (p, s) => ({ k: clamp(Math.round(P.x(p[0], s) * s.n), 0, s.n) }), key: 'k', snap: 1, step: 1, axis: 'x', hue: 'persimmon', name: 'Successes in the data',
        valueText: s => `${hits(s)} of ${s.n}`, show: known
      });
      /* The two names keep apart when the means are close. */
      const names = s => {
        const [a, b] = [at('prior')(s)[0], at('share')(s)[0]];
        const [wa, wb] = [70, 108];
        const [from, to] = [6, page.w - 6];
        if (!known(s)) return [clamp(a, from + wa / 2, to - wa / 2), 0];
        const first = a <= b;
        const need = (wa + wb) / 2 + 8;
        const lack = Math.max(0, need - Math.abs(b - a)) / 2;
        let [l, r] = first ? [a - lack, b + lack] : [b - lack, a + lack];
        const [wl, wr] = first ? [wa, wb] : [wb, wa];
        l = clamp(l, from + wl / 2, to - wr / 2 - need);
        r = clamp(Math.max(r, l + need), l + need, to - wr / 2);
        l = Math.min(l, r - need);
        return first ? [l, r] : [r, l];
      };
      fig.label(s => [names(s)[0], 27], 'prior mean', { text: true, prefer: 'c', pin: true, size: 'sm', show: () => !page.short });
      fig.label(s => [names(s)[1], 27], 'share in the data', { text: true, prefer: 'c', pin: true, size: 'sm', hue: 'persimmon', show: s => known(s) && !page.short });

      /* k never exceeds n: a smaller n takes the surplus successes with it. */
      fig.on('change', (s, info = {}) => fig.set({ k: hits(s) }, { source: info.source, silent: info.silent }));
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
