/* 2D widgets about study design and resampling: see docs/widget-sdk.md.
   StudiesMath holds the pure functions. Every random picture comes from the seeded generator of ProbabilityMath,
   so a lesson shows the same sample on every visit until the learner asks for a new one. */
(function (root) {
  'use strict';

  const PM = root.ProbabilityMath;
  if (!PM) return;
  const { rng, normCdf, normInv, betaInc, mean, deviation } = PM;

  /* ---------- Mathematics ---------- */
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sum = list => list.reduce((a, b) => a + b, 0);
  const range = n => Array.from({ length: n }, (_, i) => i);
  const tidy = (v, step) => Number((Math.round(v / step) * step).toFixed(6));

  /* Keeps the last few results of a pure function of numbers and strings. */
  function remember(fn, size = 16) {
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
  const normals = (next, count) => range(count).map(() => normInv(clamp(next(), 1e-9, 1 - 1e-9)));

  /* ----- Who lands in which group -----
     Half of the people are fit, in every block of 20. An outcome is BASE + TRAIT for fit people + effect for treated people + noise. */
  const BASE = 50;
  const TRAIT = 10;
  const SPREAD = 3;
  const JOIN = 0.75;
  const people = remember(seed => {
    const [order, noise, wish, lot] = [31, 32, 33, 34].map(stream => rng(seed, stream));
    const list = [];
    for (let block = 0; block < 10; block++) {
      const keys = range(20).map(() => order());
      const ranked = range(20).sort((a, b) => keys[a] - keys[b]);
      range(20).forEach(i => list.push({ fit: ranked.indexOf(i) < 10 }));
    }
    const z = normals(noise, list.length);
    return list.map((p, i) => ({ fit: p.fit, z: z[i], wish: wish(), lot: lot() }));
  });
  const assign = remember((seed, n, method) => {
    const crowd = people(seed).slice(0, n);
    let treated;
    if (method === 'choice') {
      treated = crowd.map(p => p.wish < (p.fit ? JOIN : 1 - JOIN));
      /* Both groups need at least one person. */
      if (treated.every(v => v === treated[0])) treated[0] = !treated[0];
    } else {
      const half = members => members.slice().sort((a, b) => crowd[a].lot - crowd[b].lot).slice(0, members.length / 2);
      const all = range(n);
      const chosen = new Set(method === 'blocked' ? half(all.filter(i => crowd[i].fit)).concat(half(all.filter(i => !crowd[i].fit))) : half(all));
      treated = all.map(i => chosen.has(i));
    }
    return crowd.map((p, i) => ({ fit: p.fit, treated: treated[i], own: BASE + (p.fit ? TRAIT : 0) + SPREAD * p.z }));
  });
  function trial(seed, n, method, effect) {
    const crowd = assign(seed, n, method);
    const [on, off] = [crowd.filter(p => p.treated), crowd.filter(p => !p.treated)];
    const fitOn = on.filter(p => p.fit).length;
    const fitOff = off.filter(p => p.fit).length;
    const meanOn = mean(on.map(p => p.own)) + effect;
    const meanOff = mean(off.map(p => p.own));
    return {
      treated: on.length, control: off.length, fitTreated: fitOn, fitControl: fitOff, meanTreated: meanOn, meanControl: meanOff,
      imbalance: fitOn / on.length - fitOff / off.length, measured: meanOn - meanOff
    };
  }

  /* ----- Power of a two-sided z test for two groups of n, with effect d in standard deviations ----- */
  const TARGET = 0.8;
  const criticalZ = remember(alpha => normInv(1 - alpha / 2));
  function power(d, n, alpha) {
    const z = criticalZ(alpha);
    const shift = d * Math.sqrt(n / 2);
    return normCdf(shift - z) + normCdf(-shift - z);
  }
  /* The smallest whole n with power at least 0.8. The one-tail formula gives a start just below it. */
  const needed = remember((d, alpha) => {
    let n = Math.max(1, Math.floor(2 * ((criticalZ(alpha) + normInv(TARGET)) / d) ** 2) - 2);
    while (power(d, n, alpha) < TARGET) n += 1;
    return n;
  }, 60);

  /* ----- Analysis of variance ----- */
  /* The chance that F with df1 and df2 degrees of freedom is at least f. */
  const fTail = (f, df1, df2) => (f <= 0 ? 1 : betaInc(df2 / (df2 + df1 * f), df2 / 2, df1 / 2));
  /* Mean squares, F, and p from the raw values of any groups. */
  function anova(groups) {
    const all = [].concat(...groups);
    const grand = mean(all);
    const ssb = sum(groups.map(g => g.length * (mean(g) - grand) ** 2));
    const ssw = sum(groups.map(g => { const m = mean(g); return sum(g.map(v => (v - m) ** 2)); }));
    const [df1, df2] = [groups.length - 1, all.length - groups.length];
    const [msb, msw] = [ssb / df1, ssw / df2];
    return { grand, ssb, ssw, df1, df2, msb, msw, F: msb / msw, p: fTail(msb / msw, df1, df2) };
  }
  const CENTER = 10;
  /* Three lists of n values, each with mean 0 and standard deviation 1. */
  const standard = remember((seed, n) => [0, 1, 2].map(k => {
    const z = normals(rng(seed, 51 + k), n);
    const [m, sd] = [mean(z), deviation(z)];
    return z.map(v => (v - m) / sd);
  }));
  const threeGroups = (seed, n, gap, noise) => standard(seed, n).map((z, k) => z.map(v => CENTER + (k - 1) * gap + noise * v));

  /* ----- Bootstrap ----- */
  const SIZE = 12;
  const MOST = 2000;
  const ENOUGH = 100;
  const middle = list => { const v = list.slice().sort((a, b) => a - b); const h = v.length >> 1; return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2; };
  /* The value at share q of a sorted list, with straight lines between neighbors. */
  function quantile(sorted, q) {
    const at = q * (sorted.length - 1);
    const i = Math.floor(at);
    return i + 1 < sorted.length ? lerp(sorted[i], sorted[i + 1], at - i) : sorted[sorted.length - 1];
  }
  /* Twelve values with a longer tail to the right: one from each twelfth of the curve, and far enough apart to be told from each other. */
  const original = remember(seed => {
    const next = rng(seed, 61);
    const out = [];
    range(SIZE).forEach(i => {
      const v = 3 + 13 * Math.exp(0.5 * normInv((i + 0.12 + 0.76 * next()) / SIZE));
      out.push(tidy(i ? Math.max(v, out[i - 1] + 1.1) : v, 0.1));
    });
    return out;
  });
  /* Resample k holds the ranks of the values drawn, in order. The first resamples stay the same when more are drawn. */
  const resamples = remember(seed => {
    const next = rng(seed, 62);
    return range(MOST).map(() => range(SIZE).map(() => Math.floor(next() * SIZE)).sort((a, b) => a - b));
  }, 6);
  const statistic = (stat, list) => (stat === 'median' ? middle(list) : mean(list));
  const resampled = remember((seed, stat) => { const v = original(seed); return resamples(seed).map(picks => statistic(stat, picks.map(i => v[i]))); }, 8);
  const bootstrap = remember((seed, stat, draws, level) => {
    const list = resampled(seed, stat).slice(0, draws);
    const sorted = list.slice().sort((a, b) => a - b);
    const tail = (1 - level / 100) / 2;
    return { value: statistic(stat, original(seed)), se: draws > 1 ? deviation(list) : 0, lo: quantile(sorted, tail), hi: quantile(sorted, 1 - tail), latest: list[draws - 1] };
  });

  /* ----- Permutation test ----- */
  const EACH = 8;
  const START = 10;
  const SIGMA = 2;
  const scores = remember(seed => normals(rng(seed, 71), 2 * EACH).map(z => START + SIGMA * z));
  /* Shuffle k lists the 8 places that carry the label B. */
  const shuffles = remember(seed => {
    const next = rng(seed, 72);
    return range(MOST).map(() => {
      const order = range(2 * EACH);
      for (let i = 0; i < EACH; i++) { const j = i + Math.floor(next() * (order.length - i)); [order[i], order[j]] = [order[j], order[i]]; }
      return order.slice(0, EACH);
    });
  }, 6);
  const twoGroups = remember((seed, gap) => scores(seed).map((v, i) => (i < EACH ? v : v + gap)));
  const differences = remember((seed, gap) => {
    const values = twoGroups(seed, gap);
    const total = sum(values);
    return shuffles(seed).map(places => { let b = 0; for (const i of places) b += values[i]; return (2 * b - total) / EACH; });
  });
  const reaches = (v, observed) => Math.abs(v) >= Math.abs(observed) - 1e-9;
  const permutation = remember((seed, gap, count) => {
    const values = twoGroups(seed, gap);
    const observed = mean(values.slice(EACH)) - mean(values.slice(0, EACH));
    const extreme = differences(seed, gap).slice(0, count).filter(v => reaches(v, observed)).length;
    return { observed, extreme, p: (extreme + 1) / (count + 1) };
  }, 40);

  root.StudiesMath = { people, assign, trial, power, needed, fTail, anova, threeGroups, quantile, median: middle, original, resamples, resampled, bootstrap, twoGroups, shuffles, differences, permutation };

  const W = root.MathWidgets;
  if (!W) return;

  /* ---------- Answers for "Show me" ----------
     A solution starts from any state the learner has reached and returns a small patch. Another sample number comes last. */
  const following = (seed, i) => (seed - 1 + i) % 99999 + 1;
  const SOLVE = {
    honest(s) {
      const near = patch => { const q = Object.assign({}, s, patch); return Math.abs(trial(q.seed, q.n, q.method, q.effect).measured - q.effect) <= 0.9; };
      const sizes = [s.n].concat(range(10).map(i => 200 - 20 * i));
      for (let i = 0; i < 50; i++) for (const method of ['blocked', 'random']) for (const n of sizes) {
        const patch = Object.assign({ method }, n === s.n ? {} : { n }, i ? { seed: following(s.seed, i) } : {});
        if (near(patch)) return patch;
      }
      return { method: 'blocked', n: 200 };
    },
    /* The size for this effect, or for the smallest effect within reach of 400 people per group. */
    eighty(s) {
      for (let d = s.d; d < 1.2001; d = tidy(d + 0.05, 0.05)) { const n = needed(d, s.alpha); if (n <= 400) return Object.assign({ n: Math.max(5, n) }, d === s.d ? {} : { d }); }
      return { d: 0.5, alpha: 0.05, n: 63 };
    },
    coinFlip(s) {
      const effects = range(23).map(i => tidy(0.1 + 0.05 * i, 0.05)).sort((a, b) => Math.abs(a - s.d) - Math.abs(b - s.d));
      for (const d of [s.d].concat(effects)) {
        const off = n => Math.abs(power(d, n, s.alpha) - 0.5);
        const guess = Math.round(2 * (criticalZ(s.alpha) / d) ** 2);
        const n = [guess - 1, guess, guess + 1].filter(v => v >= 5 && v <= 400).sort((a, b) => off(a) - off(b))[0];
        if (n && off(n) <= 0.019) return Object.assign({ n }, d === s.d ? {} : { d });
      }
      return { d: 0.5, alpha: 0.05, n: 31 };
    },
    /* The smallest gap that is clear with this noise and size, and less noise when no gap is wide enough. */
    clear(s) {
      const p = (gap, noise) => fTail(s.n * gap * gap / (noise * noise), 2, 3 * s.n - 3);
      for (let k = Math.round(s.noise * 10); k >= 5; k--) {
        const noise = tidy(k / 10, 0.1);
        for (let g = Math.round(s.gap * 10); g <= 60; g++) if (p(g / 10, noise) <= 0.045) return Object.assign({ gap: tidy(g / 10, 0.1) }, noise === s.noise ? {} : { noise });
      }
      return { gap: 6, noise: 0.5 };
    },
    /* The nearest pair of gap and noise with F close to 1. */
    unity(s) {
      let best = null;
      for (let g = 1; g <= 60; g++) for (let k = 5; k <= 50; k++) {
        const move = Math.abs(g / 10 - s.gap) + 3 * Math.abs(k / 10 - s.noise);
        if (Math.abs(s.n * g * g / (k * k) - 1) <= 0.08 && (!best || move < best.move - 1e-9)) best = { move, gap: tidy(g / 10, 0.1), noise: tidy(k / 10, 0.1) };
      }
      return Object.assign({ gap: best.gap }, best.noise === s.noise ? {} : { noise: best.noise });
    },
    /* The gap nearest to the present one that meets the test. A sample whose groups differ too much by luck gives way to the next one. */
    shuffled: wanted => s => {
      const gaps = range(25).map(i => i / 4).sort((a, b) => Math.abs(a - s.gap) - Math.abs(b - s.gap));
      const count = Math.max(1000, s.shuffles);
      for (let i = 0; i < 200; i++) {
        const seed = following(s.seed, i);
        const gap = gaps.find(g => wanted(permutation(seed, g, count).p));
        if (gap !== undefined) return Object.assign({ gap, shuffles: count }, i ? { seed } : {});
      }
      return { shuffles: count };
    }
  };

  /* ---------- Shared parts ---------- */
  const show = (v, digits) => root.MathFig.format(v, digits);
  const signed = (v, digits) => (Number(v.toFixed(digits)) > 0 ? '+' : '') + show(v, digits);
  const percent = (v, digits = 0) => `${show(100 * v, digits)}%`;
  const trim = (v, digits = 2) => String(Number(v.toFixed(digits))).replace('-', '−');
  /* For a p value: never prints a bare zero. */
  const small = v => (v < 0.001 ? '< 0.001' : v.toFixed(3));
  const val = (v, s) => (typeof v === 'function' ? v(s) : v);
  const seedParam = { default: 1, min: 1, max: 99999, step: 1, discrete: true, label: 'Sample number' };
  const newSample = () => ({ type: 'button', id: 'sample', label: 'New sample', set: s => ({ seed: following(s.seed, 1) }), animate: null });
  const COUNTS = [1, 10, 100, 1000, 2000].map(v => ({ value: v, label: String(v) }));

  /* Registers a widget drawn on a page whose unit is one pixel. `tall` is the page height below and above 480 px of width.
     A lesson on a phone may shorten the page to about 240 px: `page.mix(short, full)` blends two sizes between those heights.
     A page is tiny on the smallest phones, where a figure leaves out one part. l, r, and t are the inner edges. */
  const EDGE = 14;
  function sheet(tall, def) {
    const build = def.build;
    W.register(Object.assign({
      view: w => ({ x: [0, w], y: [0, w < 480 ? Math.min(w * 1.18, tall[0]) : tall[1]] }), equal: true, pad: 0, minHeight: 100, maxHeight: 900
    }, def, {
      build(fig) {
        build(fig, {
          l: EDGE, get r() { return fig.width - EDGE; }, get w() { return fig.width - 2 * EDGE; }, get t() { return fig.height - EDGE; }, get narrow() { return fig.width < 480; }, get tiny() { return fig.height < 235; },
          mix: (short, full) => lerp(short, full, clamp((fig.height - 250) / (tall[fig.width < 480 ? 0 : 1] - 250), 0, 1))
        });
      }
    }));
  }
  function steps(lo, hi, count) {
    const step = root.MathFig.niceStep((hi - lo) / Math.max(1, count));
    const digits = Math.max(0, Math.min(6, -Math.floor(Math.log10(step) + 1e-9)));
    const out = [];
    for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + 1e-9 * step; i++) out.push([i * step, show(i * step, digits)]);
    return out;
  }
  /* A plot inside a page. box(state) gives [left, right, bottom, top] in page units; x and y are data ranges. */
  function plot(fig, spec) {
    const me = {
      box: s => spec.box(s),
      X(v, s) { const b = me.box(s); const r = val(spec.x, s); return b[0] + (v - r[0]) / (r[1] - r[0]) * (b[1] - b[0]); },
      Y(v, s) { const b = me.box(s); const r = val(spec.y, s); return b[2] + (v - r[0]) / (r[1] - r[0]) * (b[3] - b[2]); },
      x(q, s) { const b = me.box(s); const r = val(spec.x, s); return r[0] + (q - b[0]) / (b[1] - b[0]) * (r[1] - r[0]); },
      y(q, s) { const b = me.box(s); const r = val(spec.y, s); return r[0] + (q - b[2]) / (b[3] - b[2]) * (r[1] - r[0]); },
      p: (x, y) => s => [me.X(val(x, s), s), me.Y(val(y, s), s)],
      /* Bars in data units: { x, y, w, base } */
      bars: (list, o = {}) => fig.bars(s => list(s).map(d => Object.assign({}, d, {
        x: me.X(d.x, s), y: me.Y(d.y, s), base: me.Y(d.base || 0, s), width: me.X(d.x + d.w / 2, s) - me.X(d.x - d.w / 2, s)
      })), o),
      xAxis(o = {}) {
        return fig.custom(ctx => {
          const s = ctx.state;
          const [l, r, b] = me.box(s);
          const list = steps(...val(spec.x, s), (r - l) / (o.gap || 52)).map(t => [ctx.px([me.X(t[0], s), b]), t[1]]);
          const [from, to] = [ctx.px([l, b]), ctx.px([r, b])];
          ctx.marks = list.map(t => [t[0][0], t[0][1] + 13]);
          return [
            ctx.el('path', { d: `M${from.join(' ')}L${to.join(' ')}${list.map(t => `M${t[0][0]} ${t[0][1] - 3.5}v7`).join('')}`, stroke: 'muted', width: 1.75 })
          ].concat(list.map(t => ctx.el('text', { class: 'mf-tick', x: t[0][0], y: t[0][1] + 18, 'text-anchor': 'middle', text: t[1] })));
        }, { layer: 'grid' });
      },
      yAxis(o = {}) {
        return fig.custom(ctx => {
          const s = ctx.state;
          const [l, r, b, t] = me.box(s);
          const list = (o.ticks || steps(...val(spec.y, s), (t - b) / (o.gap || 40))).map(q => [ctx.px([l, me.Y(q[0], s)]), q[1]]);
          const right = ctx.px([r, 0])[0];
          ctx.marks = list.map(q => [q[0][0] - 14, q[0][1]]);
          return [ctx.el('path', { d: list.map(q => `M${q[0][0]} ${q[0][1]}H${right}`).join(''), stroke: 'grid', width: 1.25, opacity: 0.7 })]
            .concat(list.map(q => ctx.el('text', { class: 'mf-tick', x: q[0][0] - 7, y: q[0][1] + 4.5, 'text-anchor': 'end', text: q[1] })));
        }, { layer: 'grid' });
      }
    };
    return me;
  }
  /* A value that follows the state and stands still while the learner drags a knob, so the scale does not run away from the pointer. */
  function steady(fig, fn) {
    let held;
    const read = fig.follow(s => (held === undefined ? fn(s) : held), 'glide');
    fig.on('settle', () => { if (held !== undefined) { held = undefined; fig.invalidate(); } });
    read.hold = () => { if (held === undefined) held = read.goal(); };
    return read;
  }
  const caption = (fig, at, text, o = {}) => fig.label(at, text, Object.assign({ text: true, prefer: 'e', pin: true, r: 0, size: 'sm' }, o));

  /* ---------- Who lands in which group ---------- */
  sheet([392, 412], {
    id: 'stat.assign',
    title: 'Who lands in which group',
    tags: ['statistics', 'experiments', 'simulation'],
    params: {
      method: { default: 'choice', options: ['choice', 'random', 'blocked'], label: 'How people get into a group' },
      n: { default: 40, min: 20, max: 200, step: 20, discrete: true, label: 'People in total' },
      effect: { default: 4, min: 0, max: 10, step: 0.5, label: 'True effect in points' },
      /* A typical sample: choice doubles the effect, a random draw of 20 people is lopsided, and one of 200 is close to even. */
      seed: Object.assign({}, seedParam, { default: 2500 })
    },
    derive: s => trial(s.seed, s.n, s.method, s.effect),
    controls: [
      { type: 'segmented', key: 'method', label: 'Assignment', hideLabel: true, options: [{ value: 'choice', label: 'People choose' }, { value: 'random', label: 'Random' }, { value: 'blocked', label: 'Blocked' }] },
      { type: 'slider', key: 'n', label: 'People' },
      newSample()
    ],
    readout: [
      { label: 'Gap in fit shares', value: s => show(s.imbalance, 2), hue: 'cobalt' },
      { label: 'Measured effect', value: s => signed(s.measured, 1) },
      { label: 'True effect', value: s => signed(s.effect, 1) }
    ],
    describe: s => `${s.n} people in two groups, ${{ choice: 'formed by the choice of each person', random: 'formed by a random draw', blocked: 'formed by a random draw among the fit people and another among the others' }[s.method]}. In the treated group ${s.fitTreated} of ${s.treated} are fit, in the control group ${s.fitControl} of ${s.control}. Fit people score higher with or without the treatment. The group means are ${s.meanTreated.toFixed(1)} and ${s.meanControl.toFixed(1)} points, so the measured effect is ${show(s.measured, 1)} points. The true effect is ${trim(s.effect, 1)} points.`,
    goals: {
      balanced: { prompt: 'Get the same share of fit people into both groups.', check: s => Math.abs(s.imbalance) <= 0.02, solution: { method: 'blocked' } },
      honest: { prompt: 'Get a measured effect within 1 point of the true effect.', check: s => Math.abs(s.measured - s.effect) <= 1, solution: SOLVE.honest }
    },
    build(fig, page) {
      const P = plot(fig, { box: () => [page.l + 26, page.r, 70, page.t - 20], x: [0, 1], y: [40, 80] });
      P.yAxis({ gap: 52 });
      const wide = () => (page.narrow ? 0.3 * page.w : 190);
      const at = k => page.l + 26 + (page.narrow ? [0.17, 0.53] : [0.2, 0.55])[k] * (page.w - 26);

      /* Dots stack from the middle of a column outward, one row per dot height, fit people first. The dots shrink until the widest row fits. */
      const place = s => {
        const crowd = assign(s.seed, s.n, s.method);
        for (let r = page.narrow ? 5 : 6; ; r -= 0.5) {
          const size = 2 * r + 1;
          const rows = new Map();
          crowd.forEach((p, i) => {
            const key = (p.treated ? 1000 : 0) + Math.round(P.Y(clamp(p.own + (p.treated ? s.effect : 0), 40, 80), s) / size);
            if (!rows.has(key)) rows.set(key, []);
            rows.get(key).push(i);
          });
          if (r > 1.5 && Math.max(...[...rows.values()].map(list => list.length)) * size > wide() + 4) continue;
          const out = new Array(2 * crowd.length);
          rows.forEach((list, key) => {
            list.sort((a, b) => crowd[b].fit - crowd[a].fit);
            list.forEach((i, k) => { out[2 * i] = at(key < 1000 ? 0 : 1) + (k - (list.length - 1) / 2) * size; out[2 * i + 1] = (key % 1000) * size; });
          });
          return out.concat(r);
        }
      };
      const spot = fig.follow(place, 'glide');
      fig.dots(s => { const q = spot(); return assign(s.seed, s.n, s.method).slice(0, (q.length - 1) / 2).map((p, i) => ({ x: q[2 * i], y: q[2 * i + 1], hue: p.fit ? 'cobalt' : 'persimmon' })); }, { r: () => spot()[spot().length - 1], key: true });

      /* The means run to the right, where the two arrows compare them. */
      const means = fig.follow(s => [s.meanControl, s.meanTreated], 'glide');
      const arrows = () => (page.narrow ? [page.r - 58, page.r - 16] : [page.r - 150, page.r - 48]);
      const end = k => (k ? arrows()[0] + 9 : arrows()[1] + 10);
      [0, 1].forEach(k => {
        const y = s => P.Y(means()[k], s);
        fig.segment(s => [at(k) + wide() / 2, y(s)], s => [end(k), y(s)], { stroke: 'ink', width: 1.5, dash: '3 4' });
        fig.segment(s => [at(k) - wide() / 2, y(s)], s => [at(k) + wide() / 2, y(s)], { stroke: 'ink', width: 3 });
      });
      fig.vector(s => [arrows()[0], P.Y(means()[0], s)], s => [arrows()[0], P.Y(means()[1], s)], { stroke: 'ink', hue: 'ink', width: 3.5 });
      fig.vector(s => [arrows()[1], P.Y(means()[0], s)], s => [arrows()[1], P.Y(means()[0] + s.effect, s)], { stroke: 'marigold', hue: 'marigold', width: 3.5, show: s => s.effect > 0 });
      const up = s => s.measured >= 0;
      caption(fig, s => [arrows()[0], P.Y(means()[1], s)], 'measured', { prefer: s => (up(s) ? 'n' : 's'), r: 7 });
      caption(fig, s => [arrows()[1], P.Y(means()[0] + (up(s) ? 0 : s.effect), s)], 'true', { prefer: s => (up(s) ? 's' : 'n'), r: 7 });

      /* The share of fit people in each group. */
      const share = fig.follow(s => [s.fitControl / s.control, s.fitTreated / s.treated], 'glide');
      fig.tiles(() => [0, 1].flatMap(k => {
        const [left, cut] = [at(k) - wide() / 2, wide() * share()[k]];
        return [
          { x: left + cut / 2, y: 33, w: cut, h: 13, hue: 'cobalt' },
          { x: left + (cut + wide()) / 2, y: 33, w: wide() - cut, h: 13, hue: 'persimmon' }
        ];
      }), { stroke: 'paper', width: 1 });
      [0, 1].forEach(k => {
        caption(fig, () => [at(k), 52], s => `${k ? 'treated' : 'control'}: ${k ? s.treated : s.control}`, { prefer: 'c' });
        caption(fig, () => [at(k), 14], s => `${percent(k ? s.fitTreated / s.treated : s.fitControl / s.control)} fit`, { prefer: 'c' });
      });

      const head = () => page.t - 3;
      caption(fig, () => [page.l, head()], 'points');
      const legend = () => page.r - 116;
      fig.dots(() => [{ x: legend(), y: head(), hue: 'cobalt' }, { x: legend() + 42, y: head(), hue: 'persimmon' }], { r: 5 });
      caption(fig, () => [legend() + 10, head()], 'fit');
      caption(fig, () => [legend() + 52, head()], 'not fit');
    }
  });

  /* ---------- Power against size ---------- */
  sheet([384, 380], {
    id: 'stat.power-curve',
    title: 'How many people does it take?',
    tags: ['statistics', 'power', 'hypothesis'],
    params: {
      d: { default: 0.5, min: 0.1, max: 1.2, step: 0.05, label: 'True effect in standard deviations' },
      n: { default: 20, min: 5, max: 400, step: 1, label: 'People in each group' },
      alpha: { default: 0.05, options: [0.01, 0.05, 0.1], label: 'Significance level' }
    },
    derive: s => ({ power: power(s.d, s.n, s.alpha), need: needed(s.d, s.alpha) }),
    controls: [
      { type: 'slider', key: 'n', label: 'People per group $n$', animate: null },
      { type: 'slider', key: 'd', label: 'Effect $d$', digits: 2 },
      { type: 'segmented', key: 'alpha', label: 'Level $\\alpha$', options: [{ value: 0.01, label: '1%' }, { value: 0.05, label: '5%' }, { value: 0.1, label: '10%' }] }
    ],
    readout: [
      { label: 'Power', value: s => percent(s.power, 1), hue: 'cobalt' },
      { label: 'Miss $\\beta$', value: s => percent(1 - s.power, 1) },
      { label: 'People in total', value: s => String(2 * Math.round(s.n)) }
    ],
    describe: s => `Power against the number of people in each group, for a true effect of ${trim(s.d)} standard deviations and a two-sided test at level ${percent(s.alpha)}. With ${Math.round(s.n)} people in each group the power is ${percent(s.power, 1)}, ${s.power >= TARGET ? 'at or above' : 'below'} the dashed line at 80%. Of 100 studies like this one, about ${Math.round(100 * s.power)} find the effect. ${s.need > 400 ? 'Even 400 people in each group do not reach 80%.' : 'The curve rises with n and flattens as it nears 100%.'}`,
    goals: {
      eighty: { prompt: 'Reach a power of 80% with as few people as possible.', check: s => s.power >= TARGET && s.n <= s.need + 3, solution: SOLVE.eighty },
      'coin-flip': { prompt: 'Find a study that detects the effect about half the time.', check: s => Math.abs(s.power - 0.5) <= 0.02, solution: SOLVE.coinFlip }
    },
    build(fig, page) {
      const reach = steady(fig, s => (s.need <= 130 && s.n <= 200 ? 200 : 400));
      const P = plot(fig, { box: () => [page.l + 42, page.r - 10, page.tiny ? 54 : page.narrow ? 124 : 108, page.t - 8], x: () => [0, reach()], y: [0, 1] });
      P.yAxis({ ticks: range(6).map(i => [i / 5, percent(i / 5)]) });
      P.xAxis();
      caption(fig, s => [(P.box(s)[0] + P.box(s)[1]) / 2, P.box(s)[2] - 33], 'people in each group, n', { prefer: 'c' });
      fig.segment(P.p(0, TARGET), P.p(() => reach(), TARGET), { stroke: 'ink', width: 1.75, dash: '6 5' });
      fig.curve((q, s) => P.Y(power(s.d, Math.max(0, P.x(q, s)), s.alpha), s), { domain: s => P.box(s).slice(0, 2), hue: 'cobalt', width: 3, key: true });
      const n = s => Math.min(s.n, reach());
      const top = s => P.Y(power(s.d, n(s), s.alpha), s);
      fig.segment(s => [P.X(n(s), s), P.Y(0, s)], s => [P.X(n(s), s), top(s)], { hue: 'cobalt', width: 2.5 });
      fig.handle({
        at: s => [P.X(n(s), s), top(s)], to: (p, s) => ({ n: clamp(P.x(p[0], s), 5, reach()) }), key: 'n', snap: 1, step: 1, axis: 'x', hue: 'cobalt', name: 'People in each group',
        onDrag: reach.hold, valueText: s => `${Math.round(s.n)} people in each group, power ${percent(s.power, 1)}`
      });
      fig.label(s => [P.X(n(s), s), top(s)], s => `n = ${Math.round(s.n)}`, {
        prefer: s => (P.X(n(s), s) < page.l + 130 ? 'e' : s.power < 0.7 ? 'nw' : P.X(n(s), s) > page.r - 90 ? 'sw' : 'se'), r: 20
      });

      /* The same number as a count of studies. */
      const roomy = () => !page.tiny;
      const line = () => (page.narrow ? 69 : 53);
      const legend = k => page.l + (page.narrow ? [94, 194] : [96, 206])[k];
      caption(fig, () => [page.l, line()], '100 studies:', { show: roomy });
      fig.dots(() => [{ x: legend(0), y: line(), fill: 'solid', stroke: 'hue' }, { x: legend(1), y: line(), fill: 'paper', stroke: 'muted' }], { r: 4.5, hue: 'cobalt', width: 1.5, show: roomy });
      caption(fig, () => [legend(0) + 10, line()], 'finds effect', { show: roomy });
      caption(fig, () => [legend(1) + 10, line()], 'misses it', { show: roomy });
      const found = fig.follow(s => Math.round(100 * s.power), 'snap');
      fig.dots(() => {
        const columns = page.narrow ? 25 : 50;
        const [across, down] = [(page.w - 10) / (columns - 1), page.narrow ? 12 : 16];
        return range(100).map(i => {
          const hit = i < Math.round(found());
          return { x: page.l + 5 + (i % columns) * across, y: (page.narrow ? 50 : 32) - Math.floor(i / columns) * down, fill: hit ? 'solid' : 'paper', stroke: hit ? 'hue' : 'muted' };
        });
      }, { r: () => (page.narrow ? 4 : 5), hue: 'cobalt', width: 1.5, show: roomy });
    }
  });

  /* ---------- Between and within ---------- */
  sheet([392, 408], {
    id: 'stat.anova',
    title: 'Between and within',
    tags: ['statistics', 'anova', 'hypothesis'],
    params: {
      gap: { default: 1, min: 0, max: 6, step: 0.1, label: 'Distance from the middle mean to each outer mean' },
      noise: { default: 3, min: 0.5, max: 5, step: 0.1, label: 'Standard deviation inside each group' },
      n: { default: 6, min: 3, max: 20, step: 1, discrete: true, label: 'Values in each group' },
      seed: seedParam
    },
    derive(s) {
      const [msb, msw, df2] = [s.n * s.gap * s.gap, s.noise * s.noise, 3 * s.n - 3];
      return { msb, msw, df2, F: msb / msw, p: fTail(msb / msw, 2, df2) };
    },
    controls: [
      { type: 'slider', key: 'gap', label: 'Gap' },
      { type: 'slider', key: 'noise', label: 'Noise' },
      { type: 'slider', key: 'n', label: 'Group size $n$' }
    ],
    readout: [
      { label: 'Between $MSB$', value: s => show(s.msb, 2), hue: 'persimmon' },
      { label: 'Within $MSW$', value: s => show(s.msw, 2), hue: 'cobalt' },
      { label: '$F$', value: s => show(s.F, 2) },
      { label: '$p$', value: s => small(s.p) }
    ],
    describe: s => `Three groups of ${s.n} values with means ${[-1, 0, 1].map(k => show(CENTER + k * s.gap, 1)).join(', ')}. The mean of all values is ${CENTER}, and each group has standard deviation ${show(s.noise, 1)}. The mean square between groups is ${show(s.msb, 2)} and the mean square within groups is ${show(s.msw, 2)}, so F = ${show(s.F, 2)} with 2 and ${s.df2} degrees of freedom and p = ${small(s.p)}.`,
    goals: {
      clear: { prompt: 'Make the difference between the groups clear: reach $p \\le 0.05$.', check: s => s.p <= 0.05, solution: SOLVE.clear },
      unity: { prompt: 'Make $F$ equal to 1, up to 0.1.', check: s => Math.abs(s.F - 1) <= 0.1, solution: SOLVE.unity }
    },
    build(fig, page) {
      const furthest = s => s.gap + s.noise * Math.max(...standard(s.seed, s.n).map(z => Math.max(...z.map(Math.abs)))) + 0.6;
      const reach = steady(fig, s => Math.max(13, furthest(s)));
      const P = plot(fig, { box: () => [page.l + 28, page.r, page.mix(88, 106), page.t - 16], x: [0, 3], y: () => [CENTER - reach(), CENTER + reach()] });
      P.yAxis({ gap: 44 });
      const span = s => (P.X(1, s) - P.X(0, s));
      const bar = k => s => P.X(k, s) + 0.1 * span(s);
      const left = k => s => P.X(k, s) + 0.2 * span(s);
      const right = k => s => P.X(k, s) + 0.8 * span(s);
      const level = k => s => P.Y(CENTER + (k - 1) * s.gap, s);
      const place = (k, i, s) => lerp(left(k)(s) + 5, right(k)(s) - 5, (i + 0.5) / s.n);
      const each = (s, fn) => threeGroups(s.seed, s.n, s.gap, s.noise).flatMap((list, k) => list.map((v, i) => fn(place(k, i, s), P.Y(v, s), k)));

      fig.segment(P.p(0, CENTER), P.p(3, CENTER), { stroke: 'ink', width: 1.75, dash: '6 5' });
      fig.custom(ctx => ctx.el('path', { d: each(ctx.state, (x, y, k) => { const [a, b] = [ctx.px([x, y]), ctx.px([x, level(k)(ctx.state)])]; return `M${a.join(' ')}L${b.join(' ')}`; }).join(''), hue: 'cobalt', stroke: 'hue', width: 1.75, opacity: 0.5 }), { layer: 'fill' });
      fig.dots(s => each(s, (x, y) => ({ x, y })), { hue: 'cobalt', r: s => (page.narrow ? (s.n > 12 ? 2.9 : 4.5) : s.n > 12 ? 4 : 5) });
      [0, 1, 2].forEach(k => {
        fig.segment(s => [bar(k)(s), P.Y(CENTER, s)], s => [bar(k)(s), level(k)(s)], { hue: 'persimmon', width: 7, key: true, show: s => k !== 1 && s.gap > 0 });
        fig.segment(s => [bar(k)(s) - 5, level(k)(s)], s => [right(k)(s), level(k)(s)], { stroke: 'ink', width: 3.5 });
        caption(fig, s => [(left(k)(s) + right(k)(s)) / 2, P.box(s)[2] - 14], `group ${'ABC'[k]}`, { prefer: 'c' });
      });
      fig.handle({
        at: s => [right(2)(s) + 12, level(2)(s)], to: (p, s) => ({ gap: P.y(p[1], s) - CENTER }), key: 'gap', snap: 0.1, step: 0.1, axis: 'y', hue: 'persimmon', name: 'Mean of group C',
        onDrag: reach.hold, valueText: s => `gap ${show(s.gap, 1)}, F = ${show(s.F, 2)}`
      });
      caption(fig, () => [page.l, page.t - 3], page.narrow ? 'thick: group mean, dashed: mean of all' : 'thick line: mean of the group, dashed line: mean of all values');

      /* The two mean squares on one scale. F says how often the lower bar fits into the upper one. */
      const from = page.l + 62;
      const size = fig.follow(s => [s.msb, s.msw], 'snap');
      const full = fig.follow(s => Math.max(s.msb, s.msw), 'glide');
      const thick = () => page.mix(16, 20);
      const middleOf = i => 10 + thick() / 2 + (1 - i) * (thick() + page.mix(6, 10));
      [['between', 'persimmon'], ['within', 'cobalt']].forEach(([name, hue], i) => {
        caption(fig, () => [page.l, middleOf(i)], name, { hue });
        fig.tiles(() => { const w = clamp(size()[i] / full(), 0, 1) * (page.r - from - 2); return [{ x: from + w / 2, y: middleOf(i), w, h: thick() }]; }, { hue, stroke: false, key: true });
      });
      fig.segment(() => [from, 7], () => [from, middleOf(0) + thick() / 2 + 3], { stroke: 'muted', width: 1.75 });
    }
  });

  /* ---------- Samples from the sample ---------- */
  const CELLS = 60;
  /* The share of each of `cells` equal cells of [lo, hi] among the first `count` values that pass `keep`. A short list is measured against 60 values. */
  function shares(list, count, lo, hi, cells, keep) {
    const out = new Array(cells).fill(0);
    for (let i = 0; i < count; i++) if (!keep || keep(list[i])) out[clamp(Math.floor((list[i] - lo) / (hi - lo) * cells), 0, cells - 1)] += 1;
    return out.map(v => v / Math.max(count, 60));
  }
  const frame = seed => { const v = original(seed); return [Math.floor(v[0] - 1), Math.ceil(v[SIZE - 1] + 1)]; };
  sheet([396, 412], {
    id: 'stat.bootstrap',
    title: 'Samples from the sample',
    tags: ['statistics', 'bootstrap', 'simulation'],
    params: {
      stat: { default: 'mean', options: ['mean', 'median'], label: 'Statistic' },
      draws: { default: 1, min: 1, max: MOST, step: 1, discrete: true, label: 'Number of resamples' },
      level: { default: 95, options: [80, 90, 95], label: 'Level of the percentile interval' },
      seed: seedParam
    },
    derive: s => bootstrap(s.seed, s.stat, s.draws, s.level),
    controls: [
      { type: 'segmented', key: 'stat', label: 'Statistic', hideLabel: true, options: [{ value: 'mean', label: 'Mean' }, { value: 'median', label: 'Median' }] },
      { type: 'segmented', key: 'draws', label: 'Resamples', options: COUNTS },
      newSample()
    ],
    readout: [
      { label: 'Mean of the sample', value: s => s.value.toFixed(2), show: s => s.stat === 'mean' },
      { label: 'Median of the sample', value: s => s.value.toFixed(2), show: s => s.stat === 'median' },
      { label: 'Standard error', value: s => (s.draws < 2 ? '–' : s.se.toFixed(2)), hue: 'cobalt' },
      { label: 'Interval', value: s => (s.draws < ENOUGH ? '–' : `${s.lo.toFixed(1)} to ${s.hi.toFixed(1)}`), hue: 'persimmon' }
    ],
    describe: s => `The original sample: ${original(s.seed).map(v => trim(v, 1)).join(', ')}, with ${s.stat} ${s.value.toFixed(2)}. Resample ${s.draws} draws 12 of these values with replacement: ${resamples(s.seed)[s.draws - 1].map(i => trim(original(s.seed)[i], 1)).join(', ')}. Its ${s.stat} is ${s.latest.toFixed(2)}. The histogram holds the ${s.stat} of ${s.draws === 1 ? 'this one resample' : `all ${s.draws} resamples so far; their standard deviation is ${s.se.toFixed(2)}`}. ${s.draws < ENOUGH ? 'These are too few for an interval.' : `The middle ${s.level} percent of them lie between ${s.lo.toFixed(1)} and ${s.hi.toFixed(1)}.`}`,
    goals: {
      settled: { prompt: 'Draw at least 1000 resamples.', check: s => s.draws >= 1000, solution: s => ({ draws: Math.max(1000, s.draws) }) },
      bumpy: { prompt: 'Look at the medians of at least 1000 resamples.', check: s => s.stat === 'median' && s.draws >= 1000, solution: s => ({ stat: 'median', draws: Math.max(1000, s.draws) }) }
    },
    build(fig, page) {
      const r = () => (page.narrow ? 4.4 : 5.5);
      const ends = fig.follow(s => frame(s.seed), 'glide');
      const values = fig.follow(s => original(s.seed), 'glide');
      const row = () => page.t - 25;
      const ground = () => row() - page.mix(48, page.narrow ? 78 : 88);
      const P = plot(fig, { box: () => [page.l + 6, page.r - 6, page.mix(44, 52), ground() - page.mix(12, 20)], x: () => ends(), y: [0, 1] });
      fig.segment(() => [page.l + 6, row() - r()], () => [page.r - 6, row() - r()], { stroke: 'grid', width: 1.5, layer: 'grid' });
      fig.segment(() => [page.l + 6, ground() - r()], () => [page.r - 6, ground() - r()], { stroke: 'grid', width: 1.5, layer: 'grid' });
      P.xAxis();

      /* A value that was drawn three times stands three dots high. A value that was not drawn leaves an open place. */
      const stack = s => {
        const picks = resamples(s.seed)[s.draws - 1];
        const seen = new Array(SIZE).fill(0);
        const most = Math.max(...picks.map(i => picks.filter(k => k === i).length));
        const rise = Math.min(2 * r() + 0.6, page.mix(18, 4.4 * (2 * r() + 0.6)) / Math.max(1, most - 1));
        return picks.flatMap(i => { const y = ground() + rise * seen[i]; seen[i] += 1; return [i, y]; });
      };
      const drawn = fig.follow(stack, 'snap');
      const column = (i, s) => { const k = clamp(Math.floor(i), 0, SIZE - 1); return P.X(lerp(values()[k], values()[Math.min(SIZE - 1, k + 1)], i - k), s); };
      fig.dots(s => { const picks = new Set(resamples(s.seed)[s.draws - 1]); return range(SIZE).filter(i => !picks.has(i)).map(i => ({ x: P.X(values()[i], s), y: ground() })); }, { r, fill: 'paper', stroke: 'muted', width: 1.5, layer: 'main' });
      fig.dots(s => range(SIZE).map(i => ({ x: column(drawn()[2 * i], s), y: drawn()[2 * i + 1] })), { r, hue: 'persimmon' });
      fig.dots(s => range(SIZE).map(i => ({ x: P.X(values()[i], s), y: row() })), { r, hue: 'cobalt' });

      const list = s => resampled(s.seed, s.stat);
      const heights = fig.follow(s => shares(list(s), s.draws, ...frame(s.seed), CELLS), 'snap');
      const ceiling = fig.follow(s => 1.1 * Math.max(...[MOST, s.draws].flatMap(count => shares(list(s), count, ...frame(s.seed), CELLS))), 'glide');
      P.bars(() => { const [lo, hi] = ends(); const w = (hi - lo) / CELLS; return heights().map((v, i) => ({ x: lo + (i + 0.5) * w, y: v / ceiling(), w })).filter(b => b.y > 0.002); }, { hue: 'cobalt', gap: page.narrow ? 0.8 : 1.5, round: 1.5, key: true });

      /* The statistic of the sample runs through all three parts; the one of the latest resample drops into the histogram. */
      const center = fig.follow(s => s.value, 'glide');
      const latest = fig.follow(s => s.latest, 'snap');
      fig.segment(s => [P.X(center(), s), row() + 9], s => [P.X(center(), s), P.Y(0, s)], { stroke: 'ink', width: 2, dash: '5 5' });
      fig.segment(s => [P.X(latest(), s), ground() - r()], s => [P.X(latest(), s), P.Y(0, s)], { hue: 'persimmon', width: 2.25 });
      fig.point(s => [P.X(latest(), s), P.Y(0, s)], { hue: 'persimmon', r: 6 });
      caption(fig, () => [page.l, page.t - 3], s => `12 values, dashed line: their ${s.stat}`, { hue: 'cobalt' });
      caption(fig, () => [page.l, row() - page.mix(18, 24)], s => `resample ${s.draws}, open dots: not drawn`, { hue: 'persimmon' });

      /* The percentile interval lies on the axis. */
      const limits = fig.follow(s => [s.lo, s.hi], 'snap');
      const enough = s => s.draws >= ENOUGH;
      const low = () => page.mix(13, 17);
      fig.segment(s => [P.X(limits()[0], s), low()], s => [P.X(limits()[1], s), low()], { hue: 'persimmon', width: 4, show: enough });
      [0, 1].forEach(k => fig.segment(s => [P.X(limits()[k], s), low() - 6], s => [P.X(limits()[k], s), low() + 6], { hue: 'persimmon', width: 2.5, show: enough }));
      const crowded = s => P.X(limits()[1], s) > page.r - 92;
      caption(fig, s => [P.X(limits()[crowded(s) ? 0 : 1], s), low()], s => `middle ${s.level}%`, { prefer: s => (crowded(s) ? 'w' : 'e'), r: 8, hue: 'persimmon', show: enough });
    }
  });

  /* ---------- Shuffle the labels ---------- */
  const SLOTS = 41;
  const furthestDifference = remember((seed, gap) => Math.ceil(Math.max(2.5, Math.abs(permutation(seed, gap, 1).observed), ...differences(seed, gap).map(Math.abs)) + 0.3));
  sheet([400, 424], {
    id: 'stat.permutation',
    title: 'Shuffle the labels',
    tags: ['statistics', 'permutation', 'hypothesis', 'simulation'],
    params: {
      gap: { default: 2, min: 0, max: 6, step: 0.25, label: 'Amount added to every value of group B' },
      shuffles: { default: 1, min: 1, max: MOST, step: 1, discrete: true, label: 'Number of shuffles' },
      /* In this sample the groups differ by 0.07 before the gap is added, so the observed difference stays close to the gap. */
      seed: Object.assign({}, seedParam, { default: 67 })
    },
    derive: s => permutation(s.seed, s.gap, s.shuffles),
    controls: [
      { type: 'slider', key: 'gap', label: 'Added to group B', digits: 2 },
      { type: 'segmented', key: 'shuffles', label: 'Shuffles', options: COUNTS },
      newSample()
    ],
    readout: [
      { label: 'Observed difference', value: s => signed(s.observed, 2) },
      { label: 'At least as far out', value: s => `${s.extreme} of ${s.shuffles}`, hue: 'persimmon' },
      { label: '$p$', value: s => small(s.p), hue: 'persimmon' }
    ],
    describe(s) {
      const v = twoGroups(s.seed, s.gap);
      const b = new Set(shuffles(s.seed)[s.shuffles - 1]);
      const words = list => list.map(q => show(q, 1)).join(', ');
      return `Group A: ${words(v.slice(0, EACH))}. Group B: ${words(v.slice(EACH))}. The mean of B minus the mean of A is ${show(s.observed, 2)}. Shuffle ${s.shuffles} gives the label B to ${words(v.filter((_, i) => b.has(i)))}, with a difference of ${show(differences(s.seed, s.gap)[s.shuffles - 1], 2)}. Of ${s.shuffles} shuffled differences, ${s.extreme} are at least as far from 0 as the observed one, so p = ${small(s.p)}.`;
    },
    goals: {
      rare: { prompt: 'Use at least 1000 shuffles and reach $p \\le 0.05$.', check: s => s.shuffles >= 1000 && s.p <= 0.05, solution: SOLVE.shuffled(p => p <= 0.045) },
      ordinary: { prompt: 'Use at least 1000 shuffles and make the observed difference ordinary: $p \\ge 0.5$.', check: s => s.shuffles >= 1000 && s.p >= 0.5, solution: SOLVE.shuffled(p => p >= 0.52) }
    },
    build(fig, page) {
      const top = plot(fig, { box: () => [page.l + 20, page.r - 8, 0, 1], x: [4, 22], y: [0, 1] });
      const X = (v, s) => top.X(clamp(v, 4, 22), s);
      /* On a short page the knob sits on the mark of group B, and the rows move closer. */
      const lines = () => {
        const y = [23, page.mix(42, 45), page.mix(42, 68), page.mix(62, 91), page.mix(81, 111), page.mix(100, 133)].map(v => page.t - v);
        return { real: [y[0], y[1]], knob: y[2], title: y[3], deal: [y[4], y[5]] };
      };
      const hue = k => (k ? 'persimmon' : 'cobalt');
      const jitter = i => ((i * 5) % 7 - 3) * 0.7;
      const dealt = s => { const b = new Set(shuffles(s.seed)[s.shuffles - 1]); return range(2 * EACH).map(i => (b.has(i) ? 1 : 0)); };
      const values = fig.follow(s => twoGroups(s.seed, s.gap), 'snap');
      const real = range(2 * EACH).map(i => (i < EACH ? 0 : 1));
      const labels = fig.follow(dealt, 'snap');
      const average = (label, k) => mean(values().filter((_, i) => label[i] === k));
      const roomy = () => !page.tiny;
      const row = (which, label) => {
        const seen = { show: which === 'real' || roomy };
        [0, 1].forEach(k => {
          fig.segment(() => [page.l + 20, lines()[which][k]], () => [page.r - 8, lines()[which][k]], Object.assign({ stroke: 'grid', width: 1.5, layer: 'grid' }, seen));
          caption(fig, () => [page.l + 6, lines()[which][k]], 'AB'[k], Object.assign({ prefer: 'c', hue: hue(k) }, seen));
        });
        fig.dots(s => { const own = label(s); return values().map((v, i) => ({ x: X(v, s), y: lerp(...lines()[which], own[i]) + jitter(i), hue: hue(own[i] > 0.5) })); }, Object.assign({ r: 5, fill: 0.62, stroke: false }, seen));
      };
      row('real', () => real);
      row('deal', () => labels());
      const deal = fig.follow(s => [0, 1].map(k => { const own = dealt(s); return mean(twoGroups(s.seed, s.gap).filter((_, i) => own[i] === k)); }), 'snap');
      [0, 1].forEach(k => {
        fig.segment(s => [X(average(real, k), s), lines().real[k] - 10], s => [X(average(real, k), s), lines().real[k] + 10], { hue: hue(k), width: 4 });
        fig.segment(s => [X(deal()[k], s), lines().deal[k] - 10], s => [X(deal()[k], s), lines().deal[k] + 10], { hue: hue(k), width: 4, show: roomy });
      });
      const meanB = s => X(average(real, 1), s);
      fig.segment(s => [meanB(s), lines().knob], s => [meanB(s), lines().real[1] - 10], { hue: 'persimmon', width: 2 });
      fig.handle({
        at: s => [meanB(s), lines().knob], to: (p, s) => ({ gap: top.x(p[0], s) - mean(scores(s.seed).slice(EACH)) }), key: 'gap', snap: 0.25, step: 0.25, axis: 'x', hue: 'persimmon',
        name: 'Mean of group B', valueText: s => `${trim(s.gap)} added, observed difference ${show(s.observed, 2)}`
      });
      caption(fig, () => [page.l, page.t - 3], 'real labels, thick marks: group means');
      caption(fig, () => [page.l, lines().title], s => `after shuffle ${s.shuffles}: difference ${show(differences(s.seed, s.gap)[s.shuffles - 1], 2)} (dot)`);

      const reach = fig.follow(s => furthestDifference(s.seed, s.gap), 'glide');
      const P = plot(fig, { box: () => [page.l + 6, page.r - 6, page.mix(42, 50), page.tiny ? lines().title - 35 : lines().deal[1] - page.mix(28, 36)], x: () => [-reach(), reach()], y: [0, 1] });
      P.xAxis();
      caption(fig, () => [page.l + page.w / 2, page.mix(11, 15)], 'mean of B minus mean of A', { prefer: 'c' });
      /* Each cell is split into the shuffles that reach the observed difference and the others. */
      const cells = (s, count, keep) => { const w = furthestDifference(s.seed, s.gap); return shares(differences(s.seed, s.gap), count, -w, w, SLOTS, keep); };
      const near = fig.follow(s => cells(s, s.shuffles, v => !reaches(v, s.observed)), 'snap');
      const far = fig.follow(s => cells(s, s.shuffles, v => reaches(v, s.observed)), 'snap');
      const ceiling = fig.follow(s => 1.1 * Math.max(...cells(s, MOST), ...cells(s, s.shuffles)), 'glide');
      const cell = i => ({ x: ((i + 0.5) / SLOTS * 2 - 1) * reach(), w: 2 * reach() / SLOTS });
      P.bars(() => near().map((v, i) => Object.assign(cell(i), { y: v / ceiling() })).filter(b => b.y > 0.002), { hue: 'muted', fill: 0.6, gap: 1, round: 1.5 });
      P.bars(() => far().map((v, i) => Object.assign(cell(i), { base: near()[i] / ceiling(), y: (near()[i] + v) / ceiling() })).filter(b => b.y - b.base > 0.002), { hue: 'persimmon', gap: 1, round: 1.5, key: true });
      const observed = fig.follow(s => s.observed, 'snap');
      const line = (sign, height, o) => fig.segment(s => P.p(sign * observed(), 0)(s), s => P.p(sign * observed(), height)(s), Object.assign({ stroke: 'ink' }, o));
      line(1, 1, { width: 3 });
      line(-1, 0.72, { width: 1.75, dash: '5 5' });
      fig.label(s => P.p(observed(), 1)(s), 'observed', { text: true, prefer: 'n', pin: true, r: 3, size: 'sm' });
      const apart = s => Math.abs(P.X(s.observed, s) - P.X(-s.observed, s));
      fig.label(s => P.p(-observed(), 0.72)(s), 'equally far', { text: true, prefer: 'n', pin: true, r: 3, size: 'sm', optional: true, show: s => apart(s) > 84 });
      const latest = fig.follow(s => differences(s.seed, s.gap)[s.shuffles - 1], 'snap');
      fig.point(s => P.p(latest(), 0)(s), { stroke: 'paper', r: 6 });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
