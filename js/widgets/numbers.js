/* Number and algebra widgets. The interface is described in docs/widget-sdk.md. */
(function (root) {
  'use strict';

  const W = root.MathWidgets;
  if (!W) return;
  const format = (v, digits) => root.MathFig.format(v, digits);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  /* A smooth 0 to 1 ramp while t runs from a to b. */
  const phase = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const range = n => Array.from({ length: Math.max(0, n) }, (_, i) => i);
  const round = (v, step) => Number((Math.round(v / step) * step).toPrecision(12));
  /* The SDK clips a key move to the frame. A knob whose keys do something special takes this tiny step, and its `to`
     recognizes the size. pushed() gives the signed number of key steps, or 0 for a drag. */
  const NUDGE = 0.0137;
  const pushed = d => (near(Math.abs(d), NUDGE, 1e-9) ? Math.sign(d) : near(Math.abs(d), 10 * NUDGE, 1e-9) ? 10 * Math.sign(d) : 0);
  const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
  const whole = v => near(v, Math.round(v));
  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y) [x, y] = [y, x % y];
    return x;
  }
  const divisorsOf = n => range(n).map(i => i + 1).filter(d => n % d === 0);
  const isPrime = n => n > 1 && divisorsOf(n).length === 2;

  /* ----- TeX helpers. Numbers use an ASCII minus, which KaTeX turns into a real one. ----- */
  const tn = (v, digits = 2) => { const t = String(Number(v.toFixed(digits))); return t === '-0' ? '0' : t; };
  const plus = (v, digits) => (v < 0 ? `- ${tn(-v, digits)}` : `+ ${tn(v, digits)}`);
  const frac = (n, d) => String.raw`\tfrac{${n}}{${d}}`;
  /* Coefficients with their powers: poly([[1, 'x^2'], [-3, 'x'], [2, '']]) gives x^2 - 3x + 2. */
  function poly(terms) {
    const kept = terms.filter(t => !near(t[0], 0, 1e-9));
    if (!kept.length) return '0';
    return kept.map(([c, name], i) => {
      const size = Math.abs(c);
      const body = name && near(size, 1, 1e-9) ? name : `${tn(size)}${name}`;
      return i ? ` ${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`;
    }).join('');
  }
  const lineTex = (m, b) => poly([[m, 'x'], [b, '']]);

  /* ----- Drawing helpers for fig.custom. Positions are pixels. ----- */
  const print = (ctx, x, y, text, look) => ctx.el('text', Object.assign({ x, y: y + 5, 'text-anchor': 'middle', class: 'mf-num', text }, look));
  /* A rounded rectangle as a path: on a <rect>, the paint option `width` would collide with the size. */
  const box = (ctx, cx, cy, w, h, look = {}) => {
    const r = Math.max(0, Math.min(look.round === undefined ? 5 : look.round, w / 2, h / 2));
    const [x, y] = [cx - w / 2, cy - h / 2];
    const d = `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z`;
    return ctx.el('path', Object.assign({ d }, look, { round: undefined }));
  };
  const line = (ctx, a, b, look) => ctx.el('path', Object.assign({ d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}` }, look));
  const tick = (ctx, x, y, r, look) => ctx.el('path', Object.assign({ d: `M${x - r} ${y + r * 0.1}L${x - r * 0.25} ${y + r * 0.8}L${x + r} ${y - r * 0.75}`, width: 3 }, look));
  const cross = (ctx, x, y, r, look) => ctx.el('path', Object.assign({ d: `M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, width: 3 }, look));

  /* The free place for a label closest to the pixel `at`: every direction is tried, from `from` to `far` pixels away.
     clash(x, y) prices a label box centered there. Returns the offset from `at`, in pixels, and the price. */
  function freeSpot(fig, at, size, [from, far], clash) {
    let best = [Infinity, 0, 0];
    for (let i = 0; i < 32; i++) {
      const [ux, uy] = [Math.cos(i * Math.PI / 16), -Math.sin(i * Math.PI / 16)];
      for (let r = from; r <= far; r += 6) {
        const x = at[0] + ux * r + clamp(ux * 1.4143, -1, 1) * size[0] / 2;
        const y = at[1] + uy * r + clamp(uy * 1.4143, -1, 1) * size[1] / 2;
        const out = Math.max(0, size[0] / 2 + 4 - x, x + size[0] / 2 + 4 - fig.width) + Math.max(0, size[1] / 2 + 4 - y, y + size[1] / 2 + 4 - fig.height);
        const cost = r - from + (out ? 300 + out * 5 : 0) + clash(x, y, i * Math.PI / 16);
        if (cost < best[0] - 1e-9) best = [cost, x - at[0], y - at[1]];
      }
    }
    return [best[1], best[2], best[0]];
  }
  /* How far a box reaches into a circle, in pixels. */
  const intoCircle = (x, y, size, c, r) => Math.max(0, r - Math.hypot(Math.max(0, Math.abs(x - c[0]) - size[0] / 2), Math.max(0, Math.abs(y - c[1]) - size[1] / 2)));

  /* ----- "Show me" helpers. A solution gets the full state and returns only what a learner would move. ----- */
  /* Two sides that multiply to 60, keeping the current width when it divides. */
  const sixtySides = s => (60 % s.a === 0 && 60 / s.a <= 14 ? { mode: 'whole', b: 60 / s.a } : { mode: 'whole', a: 12, b: 5 });

  /* ---------- Jumps on the number line ---------- */
  const JUMP_Y = 0.98;
  const jumpSide = (j, zero) => (j > 0 ? 1 : j < 0 ? -1 : zero);
  const jumpRise = j => 0.75 + 2.25 * Math.sqrt(Math.min(20, Math.abs(j)) / 20);
  const jumpAt = (x0, j, zero, u) => {
    const side = jumpSide(j, zero);
    return [x0 + j * (1 - Math.cos(Math.PI * u)) / 2, side * (JUMP_Y + jumpRise(j) * Math.sin(Math.PI * u))];
  };
  const wrapNegative = v => (v < 0 ? `(${tn(v)})` : tn(v));
  W.register({
    id: 'numbers.line-jumps',
    title: 'Jumps on the number line',
    tags: ['numbers', 'integers', 'absolute-value'],
    params: {
      mode: { default: 'add', options: ['add', 'distance'], label: 'Mode' },
      start: { default: 2, min: -10, max: 10, step: 1, label: 'Start' },
      jump: { default: 5, min: -20, max: 20, step: 1, label: 'First jump' },
      jump2: { default: -4, min: -20, max: 20, step: 1, label: 'Second jump' },
      jumps: { default: 2, min: 1, max: 2, step: 1, discrete: true, label: 'Number of jumps' },
      fixStart: { default: false, label: 'Start stays in place' },
      hop: { default: 1, min: 0, max: 1, label: 'Progress of the walk' },
      ask: { default: false, label: 'Show a question mark in place of the size of a jump' }
    },
    view: w => ({ x: w < 480 ? [-12, 12] : [-11.3, 11.3], y: [-4.9, 4.9] }), pad: 10, height: 312,
    derive(s) {
      const first = s.start + s.jump;
      return { first, end: s.jumps === 2 && s.mode === 'add' ? first + s.jump2 : first, distance: Math.abs(s.jump) };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Mode', hideLabel: true, options: [{ value: 'add', label: 'Add jumps' }, { value: 'distance', label: 'Distance' }] },
      { type: 'segmented', key: 'jumps', label: 'Jumps', hideLabel: true, options: [{ value: 1, label: 'One jump' }, { value: 2, label: 'Two jumps' }], show: s => s.mode === 'add' },
      { type: 'play', key: 'hop', label: 'Walk it', duration: 1900, show: s => s.mode === 'add' }
    ],
    readout: [
      { label: 'Sum', show: s => s.mode === 'add' && !s.ask, value: s => `$${tn(s.start)} ${s.jump < 0 ? '+ (' : '+ '}${tn(s.jump)}${s.jump < 0 ? ')' : ''}${s.jumps === 2 ? ` + ${wrapNegative(s.jump2)}` : ''} = ${tn(s.end)}$` },
      { label: 'Distance', show: s => s.mode !== 'add', value: s => String.raw`$\lvert ${tn(s.start)} - ${wrapNegative(s.first)} \rvert = ${tn(s.distance)}$` }
    ],
    describe(s) {
      if (s.mode !== 'add') return `Two points on a number line, at ${s.start} and ${s.first}. The distance between them is ${s.distance} units.`;
      if (s.ask) return `A number line. The path starts at ${s.start}. A question mark stands in place of the jump.`;
      const step = j => (j === 0 ? 'a jump of zero' : `a jump of ${Math.abs(j)} to the ${j > 0 ? 'right' : 'left'}`);
      return `A number line. The path starts at ${s.start} and makes ${step(s.jump)}${s.jumps === 2 ? `, then ${step(s.jump2)}` : ''}. It ends at ${s.end}.`;
    },
    goals: {
      cancel: { solution: s => { const jump = s.jump || 5; return { mode: 'add', jumps: 2, jump, jump2: -jump }; }, prompt: 'Make two jumps that bring you back to the start.', check: s => s.mode === 'add' && s.jumps === 2 && s.jump !== 0 && s.end === s.start },
      'minus-three': { solution: s => { const second = -3 - s.start - s.jump; return s.jumps === 2 && Math.abs(second) <= 20 ? { mode: 'add', jump2: second } : { mode: 'add', jumps: 1, jump: -3 - s.start }; }, prompt: 'Land on $-3$.', check: s => s.mode === 'add' && s.end === -3 },
      'cross-zero': { solution: s => { if (s.fixStart && s.start && Math.abs(s.start) < 8) return { mode: 'distance', jump: -8 * Math.sign(s.start) }; const side = s.start < 0 ? -1 : 1; return { mode: 'distance', start: 4 * side, jump: -8 * side }; }, prompt: 'Place the points on opposite sides of zero, 8 units apart.', check: s => s.distance === 8 && s.start * s.first < 0 },
      'negative-sum': { solution: s => { const start = s.start > 0 ? s.start : 3; return { mode: 'add', jumps: 1, start, jump: -start - 3 }; }, prompt: 'Start above zero and finish below zero.', check: s => s.mode === 'add' && s.start > 0 && s.end < 0 }
    },
    build(fig) {
      const add = s => s.mode === 'add';
      const side1 = s => jumpSide(s.jump, 1);
      const side2 = s => jumpSide(s.jump2, -1);
      const done = s => s.hop > 0.999;
      /* Knobs stand off the ruler, so the numbers stay readable. A zero jump hovers above its start. */
      const lift = (j, side) => side * (JUMP_Y + (j ? 0 : 1.25));

      fig.custom(ctx => {
        const { state: s } = ctx;
        const end = ctx.narrow ? 11.9 : 11.2;
        const [left, mid] = ctx.px([-end, 0]);
        const right = ctx.px([end, 0])[0];
        const out = [box(ctx, (left + right) / 2, mid, right - left, 28, { fill: 'paper', stroke: 'ink', width: 2, round: 9 })];
        /* The marked numbers come first. The others follow in even steps, as long as they have room. */
        const step = ctx.unit > 29 ? 1 : ctx.unit > 17 ? 2 : 5;
        const kinds = new Map([[Math.round(s.end), 'end']]);
        if (!kinds.has(Math.round(s.start))) kinds.set(Math.round(s.start), 'start');
        if (add(s) && s.jumps === 2 && !kinds.has(Math.round(s.first))) kinds.set(Math.round(s.first), 'first');
        const printed = [];
        const free = (x, half, gap) => printed.every(q => Math.abs(q[0] - x) >= q[1] + half + gap);
        /* On a phone the frame of a mark gets thinner, so two neighbors such as 2 and 3 both fit. */
        const wide = v => format(v).length * (ctx.narrow ? 8 : 9) + (ctx.narrow ? clamp(ctx.unit - 8.05, 2, 5) : 12);
        kinds.forEach((kind, v) => {
          const x = ctx.px([v, 0])[0];
          if (!free(x, wide(v) / 2, 0)) return;
          printed.push([x, wide(v) / 2]);
          out.push(box(ctx, x, mid, wide(v), 20, { hue: kind === 'first' ? 'cobalt' : 'ink', fill: kind === 'end' ? 'solid' : 'soft', stroke: 'none', round: 6 }));
          out.push(print(ctx, x, mid - (ctx.narrow ? 0.8 : 0), format(v), { class: ctx.narrow ? 'mf-num mf-num-sm' : 'mf-num', fill: kind === 'end' ? 'paper' : 'ink' }));
        });
        range(21).map(i => i - 10).filter(v => v % step === 0).forEach(v => {
          const x = ctx.px([v, 0])[0];
          const half = format(v).length * (ctx.narrow ? 4 : 4.5);
          if (!free(x, half, step > 1 ? 4 : 0)) return;
          printed.push([x, half]);
          out.push(print(ctx, x, mid - (ctx.narrow ? 0.8 : 0), format(v), { class: ctx.narrow ? 'mf-num mf-num-sm' : 'mf-num', fill: v === 0 ? 'ink' : 'muted' }));
        });
        range(21).map(i => ctx.px([i - 10, 0])[0]).filter(x => free(x, 1, 2)).forEach(x => out.push(line(ctx, [x, mid - 3], [x, mid + 3], { stroke: 'grid', width: 2 })));
        return out;
      }, { layer: 'grid' });

      const arc = (index, from, key, side, hue) => {
        const shown = s => add(s) && s.jumps > index;
        const upto = s => clamp(s.hop * s.jumps - index, 0, 1);
        fig.parametric((u, s) => jumpAt(from(s), s[key], side(s), u), s => [0, upto(s)], { hue, width: 4, samples: 60, show: s => shown(s) && upto(s) > 0.01 && Math.abs(s[key]) > 0.01 });
        fig.custom(ctx => {
          const j = ctx.state[key];
          if (Math.abs(j) < 0.4) return [];
          const [x, y] = ctx.px(jumpAt(from(ctx.state), j, side(ctx.state), 0.5));
          const d = j > 0 ? 1 : -1;
          return ctx.el('path', { d: `M${x + d * 9} ${y}L${x - d * 6} ${y - 8}L${x - d * 6} ${y + 8}Z`, hue, fill: 'solid', stroke: 'hue', width: 1.5 });
        }, { show: s => shown(s) && upto(s) > 0.55 });
        fig.label(s => { const p = jumpAt(from(s), s[key], side(s), 0.5); return [p[0], p[1] + (s[key] ? 0 : side(s) * 1.3)]; }, s => (s.ask ? '?' : `${s[key] > 0 ? '+' : ''}${tn(s[key])}`),
          { hue, prefer: s => side(s) * Math.PI / 2, r: 11, size: 'lg', show: s => shown(s) && upto(s) > 0.55, priority: 4 });
      };
      arc(0, s => s.start, 'jump', side1, 'cobalt');
      arc(1, s => s.first, 'jump2', side2, 'persimmon');

      /* The walker */
      fig.point(s => {
        const q = s.hop * s.jumps;
        return q < 1 || s.jumps < 2 ? jumpAt(s.start, s.jump, side1(s), Math.min(1, q)) : jumpAt(s.first, s.jump2, side2(s), Math.min(1, q - 1));
      }, { r: 9, hue: 'ink', stroke: 'paper', width: 3, layer: 'top', show: s => add(s) && s.hop > 0 && !done(s) });

      /* Distance mode: one tile per unit */
      const apart = s => !add(s);
      fig.tiles(s => {
        const low = Math.min(s.start, s.first);
        const size = Math.abs(s.jump);
        return range(Math.ceil(size - 1e-6)).map(i => ({ x: low + i + Math.min(1, size - i) / 2, y: 1.05, w: Math.min(1, size - i), h: 0.72, hue: 'teal' }));
      }, { show: apart, key: true });
      fig.brace(s => [Math.min(s.start, s.first), 1.42], s => [Math.max(s.start, s.first), 1.42], s => `${tn(s.distance)}`, { show: s => apart(s) && s.distance > 0, hue: 'teal' });

      const spread = (s, ends) => [-10 - Math.min(...ends(s)), 10 - Math.max(...ends(s))];
      const all = s => (add(s) && s.jumps === 2 ? [0, s.jump, s.jump + s.jump2] : [0, s.jump]);
      const after = s => (add(s) && s.jumps === 2 ? [0, s.jump2] : [0]);
      fig.handle({
        at: s => [s.start, apart(s) ? -JUMP_Y : side1(s) * JUMP_Y], axis: 'x', snap: 1, hue: 'ink', name: 'Start',
        to: (p, s) => {
          const [lo, hi] = spread(s, all);
          if (apart(s)) { const at = clamp(Math.round(p[0]), -10, 10); return { start: at, jump: s.first - at, hop: 1 }; }
          return { start: clamp(Math.round(p[0]), lo, hi), hop: 1 };
        },
        show: s => done(s) && !s.fixStart, valueText: s => `start at ${s.start}`
      });
      fig.handle({
        at: s => [s.first, apart(s) ? -JUMP_Y : lift(s.jump, side1(s))], axis: 'x', snap: 1, hue: 'cobalt', name: 'End of the first jump',
        to: (p, s) => { const [lo, hi] = spread(s, after); return { jump: clamp(Math.round(p[0]), lo, hi) - s.start, hop: 1 }; },
        show: done, valueText: s => `at ${s.first}, a jump of ${s.jump}`
      });
      fig.handle({
        at: s => [s.first + s.jump2, lift(s.jump2, side2(s))], axis: 'x', snap: 1, hue: 'persimmon', name: 'End of the second jump',
        to: (p, s) => ({ jump2: clamp(Math.round(p[0]), -10, 10) - s.first, hop: 1 }),
        show: s => done(s) && add(s) && s.jumps === 2, valueText: s => `at ${s.end}, a jump of ${s.jump2}`
      });
    }
  });

  /* ---------- Fraction bars ---------- */
  W.register({
    id: 'numbers.fraction-bars',
    title: 'Cut and recut two bars',
    tags: ['numbers', 'fractions'],
    params: {
      n1: { default: 1, min: 0, max: 8, step: 1, label: 'Top numerator' },
      d1: { default: 4, min: 1, max: 8, step: 1, discrete: true, label: 'Top denominator' },
      n2: { default: 4, min: 0, max: 8, step: 1, label: 'Bottom numerator' },
      d2: { default: 6, min: 1, max: 8, step: 1, discrete: true, label: 'Bottom denominator' },
      cut1: { default: 1, min: 1, max: 6, step: 1, discrete: true, label: 'Cut each top piece into' },
      cut2: { default: 1, min: 1, max: 6, step: 1, discrete: true, label: 'Cut each bottom piece into' },
      add: { default: false, label: 'Show the sum' }
    },
    view: { x: [0, 1.13], y: [0, 10] }, height: 260,
    derive(s) {
      const parts1 = s.d1 * s.cut1;
      const parts2 = s.d2 * s.cut2;
      const v1 = Math.min(1, s.n1 / s.d1);
      const v2 = Math.min(1, s.n2 / s.d2);
      return { parts1, parts2, value1: v1, value2: v2, aligned: parts1 === parts2, sum: v1 + v2 };
    },
    controls: [
      { type: 'stepper', key: 'cut1', label: 'Cut top pieces into', hue: 'cobalt' },
      { type: 'stepper', key: 'cut2', label: 'Cut bottom pieces into', hue: 'persimmon' },
      { type: 'toggle', key: 'add', label: 'Add the bars' }
    ],
    readout: [
      { label: 'Top', hue: 'cobalt', value: s => `$${sameFraction(s.n1, s.d1, s.cut1)}$` },
      { label: 'Bottom', hue: 'persimmon', value: s => `$${sameFraction(s.n2, s.d2, s.cut2)}$` },
      { label: 'Sum', show: s => s.add, value: s => (s.aligned ? `$${frac(Math.round(s.sum * s.parts1), s.parts1)}$` : 'match the pieces first') }
    ],
    describe: s => `Two bars of equal length. The top bar has ${s.parts1} pieces and ${format(s.value1 * s.parts1)} of them are shaded. The bottom bar has ${s.parts2} pieces and ${format(s.value2 * s.parts2)} are shaded. ${s.aligned
      ? `The pieces have the same size, one ${s.parts1}th of the bar.` : 'The pieces have different sizes.'}`,
    goals: {
      aligned: { solution: s => { const g = gcd(s.d1, s.d2); const [cut1, cut2] = [s.d2 / g, s.d1 / g]; return cut1 <= 6 && cut2 <= 6 ? { cut1, cut2 } : { d1: 2, d2: 3, cut1: 3, cut2: 2 }; }, prompt: 'Cut the bars so that all pieces have the same size.', check: s => s.aligned },
      equal: { solution: s => { const g = gcd(s.d1, s.d2); return g > 1 ? { n1: s.d1 / g, n2: s.d2 / g } : { d1: 4, d2: 6, n1: 2, n2: 3 }; }, prompt: 'Shade the same amount in both bars, with less than the whole bar shaded.', check: s => near(s.value1, s.value2) && s.value1 > 0 && s.value1 < 1 },
      'whole-sum': { solution: s => { const n1 = Math.max(1, Math.floor(s.d1 / 2)); const n2 = (s.d1 - n1) * s.d2 / s.d1; return s.d1 > 1 && Number.isInteger(n2) ? { n1, n2, add: true } : { d1: 4, d2: 6, n1: 2, n2: 3, add: true }; }, prompt: 'Shade both bars so that the shaded parts add up to exactly one bar.', check: s => near(s.sum, 1) && s.value1 > 0 && s.value2 > 0 }
    },
    build(fig) {
      const sumRows = s => (!s.add ? 0 : s.aligned && s.sum > 1 + 1e-9 ? 2 : 1);
      const count = fig.follow(s => 2 + sumRows(s), 'glide');
      const place = i => {
        const n = count();
        const gap = 10 / n;
        return { y: 10 - gap * (i + 0.5), h: Math.min(2.3, gap * 0.52) };
      };
      const BARS = [
        { n: 'n1', d: 'd1', cut: 'cut1', value: 'value1', parts: 'parts1', hue: 'cobalt', word: 'Top' },
        { n: 'n2', d: 'd2', cut: 'cut2', value: 'value2', parts: 'parts2', hue: 'persimmon', word: 'Bottom' }
      ];
      const joined = fig.follow(s => (s.aligned ? 1 : 0), 'glide');

      fig.custom(ctx => {
        const { state: s } = ctx;
        if (joined() < 0.02) return [];
        const [a, b] = [place(0), place(1)];
        return range(s.parts1 + 1).map(i => {
          const top = ctx.px([i / s.parts1, a.y - a.h / 2]);
          const low = ctx.px([i / s.parts1, b.y + b.h / 2]);
          return line(ctx, top, [low[0], lerp(top[1], low[1], joined())], { stroke: 'muted', width: 1.75, dash: '2 6' });
        });
      }, { layer: 'grid' });

      BARS.forEach((bar, index) => {
        const fresh = fig.follow(s => s[bar.parts], 'pop');
        fig.rect(() => [0, place(index).y - place(index).h / 2], 1, () => place(index).h, { hue: bar.hue, fill: 'soft', stroke: 'none', layer: 'fill' });
        fig.rect(() => [0, place(index).y - place(index).h / 2], s => s[bar.value], () => place(index).h, { hue: bar.hue, fill: 'solid', stroke: 'none', key: true });
        fig.custom(ctx => {
          const { state: s } = ctx;
          const { y, h } = place(index);
          const grow = clamp(1 - Math.abs(fresh() - s[bar.parts]), 0, 1);
          const out = [];
          for (let i = 1; i < s[bar.parts]; i++) {
            const old = i % s[bar.cut] === 0;
            const x = i / s[bar.parts];
            const p = ctx.px([x, y + h / 2]);
            const q = ctx.px([x, y - h / 2]);
            const inside = x < s[bar.value] - 1e-6;
            out.push(line(ctx, p, [q[0], old ? q[1] : lerp(p[1], q[1], grow)], { stroke: old ? 'ink' : inside ? 'paper' : 'hue', hue: bar.hue, width: old ? 2.5 : 1.75, dash: old ? null : '5 4' }));
          }
          const a = ctx.px([0, y + h / 2]);
          const b = ctx.px([1, y - h / 2]);
          out.push(box(ctx, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, b[0] - a[0], b[1] - a[1], { fill: 'none', stroke: 'ink', width: 2.5, round: 3 }));
          return out;
        });
        fig.label(() => [1.07, place(index).y], s => String.raw`\dfrac{${tn(s[bar.value] * s[bar.parts])}}{${s[bar.parts]}}`, { hue: bar.hue, prefer: 'c', pin: true });
        fig.handle({
          at: s => [s[bar.value], place(index).y - place(index).h * 0.5], axis: 'x', key: bar.n, snap: 1, hue: bar.hue, name: `${bar.word} shaded edge`,
          to: (p, s) => ({ [bar.n]: clamp(p[0], 0, 1) * s[bar.d] }),
          valueText: s => `${tn(s[bar.value] * s[bar.parts])} of ${s[bar.parts]} pieces shaded`
        });
      });

      /* The sum: pieces of both bars side by side, wrapping into a second whole when needed. */
      const summed = s => s.add && s.aligned;
      [0, 1].forEach(row => {
        const here = s => row < sumRows(s);
        fig.rect(() => [0, place(2 + row).y - place(2 + row).h / 2], 1, () => place(2 + row).h, { fill: 'paper', stroke: 'muted', dash: s => (summed(s) ? null : '6 6'), width: 2, layer: 'fill', show: here });
        fig.tiles(s => {
          const { y, h } = place(2 + row);
          const first = Math.round(s.value1 * s.parts1);
          const total = first + Math.round(s.value2 * s.parts2);
          return range(total).filter(i => Math.floor(i / s.parts1) === row)
            .map(i => ({ x: ((i % s.parts1) + 0.5) / s.parts1, y, w: 1 / s.parts1, h, hue: i < first ? 'cobalt' : 'persimmon' }));
        }, { show: s => summed(s) && here(s), key: true });
      });
      fig.label(() => [0.5, place(2).y], 'Cut until the pieces match', { text: true, hue: 'muted', prefer: 'c', pin: true, show: s => s.add && !s.aligned });
      fig.label(() => [1.07, place(2).y], s => String.raw`\dfrac{${tn(s.sum * s.parts1)}}{${s.parts1}}`, { prefer: 'c', pin: true, show: summed });
    }
  });
  function sameFraction(n, d, cut) {
    const top = tn(Math.min(n, d));
    return cut === 1 ? frac(top, d) : `${frac(top, d)} = ${frac(tn(Math.min(n, d) * cut), d * cut)}`;
  }

  /* ---------- Area as a product ---------- */
  const SQUARE = 13;
  W.register({
    id: 'numbers.area-product',
    title: 'A product is an area',
    tags: ['numbers', 'multiplication', 'fractions', 'algebra'],
    params: {
      mode: { default: 'whole', options: ['whole', 'fraction'], label: 'Mode' },
      a: { default: 14, min: 1, max: 20, step: 1, label: 'Width' },
      b: { default: 12, min: 1, max: 14, step: 1, label: 'Height' },
      splitA: { default: 7, min: 0, max: 20, step: 1, label: 'Split of the width' },
      splitB: { default: 5, min: 0, max: 14, step: 1, label: 'Split of the height' },
      n1: { default: 2, min: 0, max: 8, step: 1, label: 'Width numerator' }, d1: { default: 3, min: 1, max: 8, step: 1, discrete: true, label: 'Width denominator' },
      n2: { default: 1, min: 0, max: 8, step: 1, label: 'Height numerator' }, d2: { default: 4, min: 1, max: 8, step: 1, discrete: true, label: 'Height denominator' },
      areas: { default: true, label: 'Show the area of each part of a whole rectangle' }
    },
    view: { x: [0, 20], y: [0, 14] }, equal: true, maxHeight: 420, pad: { l: 46, r: 44, t: 44, b: 46 },
    derive(s) {
      const [n1, n2] = [Math.min(s.n1, s.d1), Math.min(s.n2, s.d2)];
      return {
        product: s.mode === 'whole' ? s.a * s.b : n1 * n2 / (s.d1 * s.d2),
        a1: Math.min(s.splitA, s.a), a2: Math.max(0, s.a - s.splitA), b1: Math.min(s.splitB, s.b), b2: Math.max(0, s.b - s.splitB)
      };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Numbers', hideLabel: true, options: [{ value: 'whole', label: 'Whole numbers' }, { value: 'fraction', label: 'Fractions' }] },
      { type: 'stepper', key: 'd1', label: 'Columns', show: s => s.mode !== 'whole' },
      { type: 'stepper', key: 'd2', label: 'Rows', show: s => s.mode !== 'whole' }
    ],
    readout: [
      { label: 'Parts', show: s => s.mode === 'whole' && s.areas, value: s => `$${areaParts(s).join(' + ')} = ${tn(s.a * s.b)}$` },
      { label: 'Product', show: s => s.mode === 'whole', value: s => String.raw`$${tn(s.a)} \times ${tn(s.b)}$` },
      { label: 'Overlap', show: s => s.mode !== 'whole', value: s => {
        const [n1, n2] = [Math.min(s.n1, s.d1), Math.min(s.n2, s.d2)];
        const [top, low] = [Math.round(n1 * n2), s.d1 * s.d2];
        const g = gcd(top, low) || 1;
        return String.raw`$${frac(tn(n1), s.d1)} \times ${frac(tn(n2), s.d2)} = ${frac(top, low)}${g > 1 && top ? ` = ${low / g === 1 ? top / g : frac(top / g, low / g)}` : ''}$`;
      } }
    ],
    describe: s => (s.mode === 'whole'
      ? `A rectangle ${s.a} wide and ${s.b} high, ${s.areas ? `split into parts with areas ${areaParts(s).join(', ')}. The total area is ${s.a * s.b}.` : `with the width split into ${s.a1} and ${s.a2} and the height into ${s.b1} and ${s.b2}.`}`
      : `A unit square cut into ${s.d1} columns and ${s.d2} rows. ${Math.min(s.n1, s.d1)} columns and ${Math.min(s.n2, s.d2)} rows are shaded. They overlap in ${Math.min(s.n1, s.d1) * Math.min(s.n2, s.d2)} of ${s.d1 * s.d2} cells.`),
    goals: {
      'ten-by-ten': { solution: s => ({ mode: 'whole', a: s.a >= 10 ? s.a : 14, b: s.b >= 10 ? s.b : 12, splitA: 10, splitB: 10 }), prompt: 'Split the rectangle so that one part is 10 by 10.', check: s => s.mode === 'whole' && [s.a1, s.a2].includes(10) && [s.b1, s.b2].includes(10) },
      sixty: { solution: s => sixtySides(s), prompt: 'Make a rectangle with area 60.', check: s => s.mode === 'whole' && s.a * s.b === 60 },
      half: { solution: s => { for (let n1 = 1; n1 <= s.d1; n1++) for (let n2 = 1; n2 <= s.d2; n2++) if (2 * n1 * n2 === s.d1 * s.d2) return { mode: 'fraction', n1, n2 }; return { mode: 'fraction', d1: 3, d2: 4, n1: 2, n2: 3 }; }, prompt: 'Make the overlap exactly half of the square.', check: s => s.mode === 'fraction' && near(s.product, 0.5) }
    },
    build(fig) {
      const isWhole = s => s.mode === 'whole';
      const isPart = s => s.mode !== 'whole';
      const parts = s => [
        { x: 0, y: 0, w: s.a1, h: s.b1, hue: 'cobalt' }, { x: s.a1, y: 0, w: s.a2, h: s.b1, hue: 'teal' },
        { x: 0, y: s.b1, w: s.a1, h: s.b2, hue: 'persimmon' }, { x: s.a1, y: s.b1, w: s.a2, h: s.b2, hue: 'iris' }
      ];
      fig.tiles(s => parts(s).map(q => ({ x: q.x + q.w / 2, y: q.y + q.h / 2, w: q.w, h: q.h, hue: q.hue })), { show: isWhole, key: true, width: 2.25 });
      fig.custom(ctx => {
        const { a, b } = ctx.state;
        let d = '';
        for (let i = 1; i < a; i++) { const [x, y] = ctx.px([i, 0]); d += `M${x} ${y}V${ctx.px([0, b])[1]}`; }
        for (let j = 1; j < b; j++) { const [x, y] = ctx.px([0, j]); d += `M${x} ${y}H${ctx.px([a, 0])[0]}`; }
        return ctx.el('path', { d, stroke: 'paper', width: 1, opacity: 0.35 });
      }, { show: isWhole });
      range(4).forEach(i => fig.label(s => { const q = parts(s)[i]; return [q.x + q.w / 2, q.y + q.h / 2]; }, s => { const q = parts(s)[i]; return tn(q.w * q.h); },
        { hue: 'paper', prefer: 'c', pin: true, size: 'lg', optional: true, show: s => { const q = parts(s)[i]; return isWhole(s) && s.areas && q.w * fig.unit > 34 && q.h * fig.unit > 24; } }));
      const room = (s, v) => isWhole(s) && v * fig.unit > 16;
      fig.measure(s => [s.a1, 0], [0, 0], s => tn(s.a1), { show: s => room(s, s.a1), offset: 10 });
      fig.measure(s => [s.a, 0], s => [s.a1, 0], s => tn(s.a2), { show: s => room(s, s.a2), offset: 10 });
      fig.measure([0, 0], s => [0, s.b1], s => tn(s.b1), { show: s => room(s, s.b1), offset: 10 });
      fig.measure(s => [0, s.b1], s => [0, s.b], s => tn(s.b2), { show: s => room(s, s.b2), offset: 10 });

      const off = () => fig.len(27);
      fig.segment(s => [s.a1, 0], s => [s.a1, s.b + off()], { stroke: 'ink', width: 2.5, show: isWhole });
      fig.segment(s => [0, s.b1], s => [s.a + off(), s.b1], { stroke: 'ink', width: 2.5, show: isWhole });
      fig.handle({ at: s => [s.a1, s.b + off()], axis: 'x', snap: 1, hue: 'cobalt', name: 'Split of the width', show: isWhole, to: (p, s) => ({ splitA: clamp(Math.round(p[0]), 0, s.a) }), valueText: s => `${s.a1} and ${s.a2}` });
      fig.handle({ at: s => [s.a + off(), s.b1], axis: 'y', snap: 1, hue: 'cobalt', name: 'Split of the height', show: isWhole, to: (p, s) => ({ splitB: clamp(Math.round(p[1]), 0, s.b) }), valueText: s => `${s.b1} and ${s.b2}` });
      fig.handle({ x: 'a', y: 'b', snap: 1, hue: 'ink', name: 'Corner of the rectangle', show: isWhole, valueText: s => `${s.a} by ${s.b}` });

      /* Fractions of a unit square */
      const X0 = (20 - SQUARE) / 2;
      const fx = s => Math.min(1, s.n1 / s.d1) * SQUARE;
      const fy = s => Math.min(1, s.n2 / s.d2) * SQUARE;
      fig.rect([X0, 0], SQUARE, SQUARE, { fill: 'paper', stroke: 'none', layer: 'fill', show: isPart });
      fig.rect([X0, 0], fx, SQUARE, { hue: 'cobalt', fill: 'soft', stroke: 'none', show: isPart });
      fig.rect([X0, 0], SQUARE, fy, { hue: 'persimmon', fill: true, stroke: 'none', show: isPart });
      fig.rect([X0, 0], fx, fy, { hue: 'iris', fill: 'solid', stroke: 'none', show: isPart, key: true });
      fig.custom(ctx => {
        const { state: s } = ctx;
        const [l, b] = ctx.px([X0, 0]);
        const [r, t] = ctx.px([X0 + SQUARE, SQUARE]);
        let d = `M${l} ${b}V${t}H${r}V${b}Z`;
        for (let i = 1; i < s.d1; i++) d += `M${lerp(l, r, i / s.d1)} ${b}V${t}`;
        for (let j = 1; j < s.d2; j++) d += `M${l} ${lerp(b, t, j / s.d2)}H${r}`;
        return ctx.el('path', { d, stroke: 'ink', width: 2 });
      }, { show: isPart });
      fig.brace(s => [X0 + fx(s), 0], [X0, 0], s => frac(tn(Math.min(s.n1, s.d1)), s.d1), { hue: 'cobalt', show: s => isPart(s) && s.n1 > 0, offset: 5 });
      fig.brace([X0, 0], s => [X0, fy(s)], s => frac(tn(Math.min(s.n2, s.d2)), s.d2), { hue: 'persimmon', show: s => isPart(s) && s.n2 > 0, offset: 5 });
      fig.handle({ at: s => [X0 + fx(s), SQUARE], axis: 'x', key: 'n1', snap: 1, hue: 'cobalt', name: 'Shaded columns', show: isPart, to: (p, s) => ({ n1: clamp((p[0] - X0) / SQUARE, 0, 1) * s.d1 }), valueText: s => `${Math.min(s.n1, s.d1)} of ${s.d1} columns` });
      fig.handle({ at: s => [X0 + SQUARE, fy(s)], axis: 'y', key: 'n2', snap: 1, hue: 'persimmon', name: 'Shaded rows', show: isPart, to: (p, s) => ({ n2: clamp(p[1] / SQUARE, 0, 1) * s.d2 }), valueText: s => `${Math.min(s.n2, s.d2)} of ${s.d2} rows` });
    }
  });
  function areaParts(s) {
    return [s.a1 * s.b1, s.a2 * s.b1, s.a1 * s.b2, s.a2 * s.b2].filter(v => v > 0).map(v => tn(v));
  }

  /* ---------- Percent bar ---------- */
  W.register({
    id: 'numbers.percent-bar',
    title: 'Percent of what?',
    tags: ['numbers', 'percent', 'ratio'],
    params: {
      mode: { default: 'change', options: ['of', 'change'], label: 'Mode' },
      base: { default: 200, min: 1, max: 10000, step: 1, label: 'Start value' },
      p: { default: 35, min: 0, max: 150, step: 1, label: 'Percent' },
      p1: { default: 20, min: -90, max: 100, step: 1, label: 'First change' },
      p2: { default: -20, min: -90, max: 100, step: 1, label: 'Second change' },
      steps: { default: 2, min: 1, max: 2, step: 1, discrete: true, label: 'Number of changes' },
      ask: { default: false, label: 'Show a question mark in place of the shaded value' }
    },
    view: { x: [0, 1], y: [0, 10] }, height: 320,
    derive(s) {
      const mid = s.base * (1 + s.p1 / 100);
      const final = s.steps === 2 ? mid * (1 + s.p2 / 100) : mid;
      return { part: s.base * s.p / 100, mid, final, net: (final / s.base - 1) * 100 };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Question', hideLabel: true, options: [{ value: 'of', label: 'Percent of' }, { value: 'change', label: 'Percent change' }] }
    ],
    readout: [
      { label: 'Part', show: s => s.mode === 'of' && !s.ask, value: s => String.raw`$${tn(s.p)}\% \text{ of } ${tn(s.base)} = ${tn(s.part)}$` },
      { label: 'Value', show: s => s.mode !== 'of', value: s => String.raw`$${tn(s.base)} \times ${tn(1 + s.p1 / 100)}${s.steps === 2 ? String.raw` \times ${tn(1 + s.p2 / 100)}` : ''} = ${tn(s.final)}$` },
      { label: 'Total change', show: s => s.mode !== 'of', value: s => `${s.net > 1e-9 ? '+' : ''}${format(s.net)}%` }
    ],
    describe: s => (s.mode === 'of'
      ? `A bar for ${format(s.base)} with a percent scale. ${format(s.p)} percent is shaded${s.ask ? '' : `, which is ${format(s.part)}`}.`
      : `A value of ${format(s.base)} changes by ${format(s.p1)} percent to ${format(s.mid)}${s.steps === 2 ? `, then by ${format(s.p2)} percent to ${format(s.final)}` : ''}. The total change is ${format(s.net)} percent.`),
    goals: {
      back: { solution: s => { const p1 = s.p1 === 100 ? 100 : 25; return { mode: 'change', steps: 2, p1, p2: p1 === 100 ? -50 : -20 }; }, prompt: 'Raise the value, then lower it so that it returns to the start.', check: s => s.mode === 'change' && s.steps === 2 && s.p1 > 0 && near(s.final, s.base, s.base * 1e-6) },
      quarter: { solution: { mode: 'change', steps: 2, p1: 50, p2: -50 }, prompt: 'Go up and down by the same percent and lose a quarter in total.', check: s => s.mode === 'change' && s.steps === 2 && s.p1 === -s.p2 && near(s.net, -25, 1e-6) },
      'three-quarters': { solution: { mode: 'of', p: 75 }, prompt: 'Shade 75% of the bar.', check: s => s.mode === 'of' && s.p === 75 },
      'more-than-all': { solution: { mode: 'of', p: 125 }, prompt: 'Shade more than the whole bar.', check: s => s.mode === 'of' && s.p > 100 }
    },
    build(fig) {
      const change = s => s.mode === 'change';
      const of = s => s.mode === 'of';
      /* Bars share one scale. It grows when a lesson asks for large values, and a drag never makes it grow. */
      const span = s => (of(s) ? 1.56 : Math.max(1.62, s.mid / s.base, s.final / s.base));
      const X = (s, level) => level / span(s) * 0.99 + 0.005;
      const level = (s, x) => (x - 0.005) / 0.99 * span(s);
      const rows = s => (s.steps === 2 ? [8.35, 5, 1.65] : [7.4, 2.9]);
      const H = 1.9;
      const levels = s => [1, s.mid / s.base, s.final / s.base];
      const twice = s => change(s) && s.steps === 2;

      /* Each change measures against the bar above it: a dashed line carries that length down. */
      [0, 1].forEach(i => {
        const shown = s => change(s) && i < s.steps;
        fig.segment(s => [X(s, levels(s)[i]), rows(s)[i] - H / 2], s => [X(s, levels(s)[i]), rows(s)[i + 1] - H / 2 - 0.18], { stroke: 'ink', dash: '3 6', width: 2, show: shown, layer: 'top' });
        fig.label(s => [X(s, levels(s)[i]), (rows(s)[i] + rows(s)[i + 1]) / 2], '100\\%', { prefer: s => (levels(s)[i] / span(s) > 0.8 ? 'w' : 'e'), r: 7, size: 'sm', show: shown });
      });
      [0, 1, 2].forEach(i => {
        const shown = s => change(s) && i <= s.steps;
        const [hueUp, hueDown] = ['teal', 'persimmon'];
        const before = s => (i ? levels(s)[i - 1] : 1);
        const now = s => levels(s)[i];
        const y = s => rows(s)[i];
        fig.rect(s => [X(s, 0), y(s) - H / 2], s => X(s, Math.min(before(s), now(s))) - X(s, 0), H, { hue: 'cobalt', fill: 'solid', show: shown, width: 2.25, key: true });
        if (i) {
          const up = s => now(s) >= before(s);
          fig.rect(s => [X(s, Math.min(before(s), now(s))), y(s) - H / 2], s => Math.abs(X(s, now(s)) - X(s, before(s))), H,
            { hue: s => (up(s) ? hueUp : hueDown), fill: s => (up(s) ? 'solid' : 'soft'), stroke: s => (up(s) ? 'ink' : 'hue'), dash: s => (up(s) ? null : '6 5'), width: 2.25, show: shown });
          fig.label(s => [X(s, (before(s) + now(s)) / 2), y(s)], s => `${now(s) < before(s) ? '-' : '+'}${tn(Math.abs(now(s) - before(s)) * s.base)}`,
            { hue: s => (up(s) ? 'paper' : hueDown), prefer: 'c', pin: true, optional: true,
              show: s => shown(s) && Math.abs(X(s, now(s)) - X(s, before(s))) * fig.width > 42 + 9.5 * tn(Math.abs(now(s) - before(s)) * s.base).length });
        }
        fig.label(s => [X(s, 0), y(s)], s => tn(now(s) * s.base), { hue: 'paper', prefer: 'e', r: 12, pin: true, size: 'lg', halo: false, show: s => shown(s) && X(s, Math.min(before(s), now(s))) * fig.width > 34 + 12 * tn(now(s) * s.base).length });
      });
      const knob = (key, i) => fig.handle({
        at: s => [X(s, levels(s)[i]), rows(s)[i]], axis: 'x', key, snap: 1, step: 1, hue: 'ink', name: i === 1 ? 'First change' : 'Second change',
        to: (p, s) => ({ [key]: (clamp(level(s, p[0]), 0, span(s)) / levels(s)[i - 1] - 1) * 100 }),
        show: s => change(s) && i <= s.steps, valueText: s => `${s[key]} percent`
      });
      knob('p1', 1);
      knob('p2', 2);
      ['p1', 'p2'].forEach((key, k) => fig.label(s => [X(s, Math.max(levels(s)[k], levels(s)[k + 1])), rows(s)[k + 1]], s => `${s[key] > 0 ? '+' : ''}${tn(s[key], 0)}\\%`,
        { prefer: 'e', r: 20, size: 'lg', priority: 4, show: s => change(s) && k < s.steps }));
      fig.segment(s => [X(s, 1), rows(s)[1] - H / 2], s => [X(s, 1), rows(s)[2] - H / 2 - 0.4], { stroke: 'muted', width: 2, show: s => twice(s) && Math.abs(s.mid - s.base) > 1e-6 });

      /* Percent of a base: one bar, percents above, values below */
      const MID = 4.9;
      const TALL = 2.05;
      fig.rect(s => [X(s, 0), MID - TALL / 2], s => X(s, 1) - X(s, 0), TALL, { hue: 'cobalt', fill: 'soft', stroke: 'none', layer: 'fill', show: of });
      fig.rect(s => [X(s, 0), MID - TALL / 2], s => X(s, s.p / 100) - X(s, 0), TALL, { hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2.25, show: of, key: true });
      fig.rect(s => [X(s, 0), MID - TALL / 2], s => X(s, 1) - X(s, 0), TALL, { fill: 'none', stroke: 'ink', width: 2.5, show: of });
      fig.custom(ctx => {
        const { state: s } = ctx;
        const out = [];
        for (let q = 0; q <= 150; q += 10) {
          const big = q % 50 === 0;
          const x = ctx.px([X(s, q / 100), 0])[0];
          const top = ctx.px([0, MID + TALL / 2])[1] - 5;
          const low = ctx.px([0, MID - TALL / 2])[1] + 5;
          out.push(line(ctx, [x, top], [x, top - (big ? 11 : 6)], { stroke: big ? 'ink' : 'muted', width: big ? 2 : 1.5 }), line(ctx, [x, low], [x, low + (big ? 11 : 6)], { stroke: big ? 'ink' : 'muted', width: big ? 2 : 1.5 }));
          const clash = Math.abs(q - s.p) < (ctx.narrow ? 22 : 13);
          if (big && !clash) out.push(print(ctx, Math.max(x, 14), top - 24, `${q}%`), print(ctx, Math.max(x, 12), low + 25, format(q * s.base / 100)));
        }
        return out;
      }, { show: of });
      fig.label(s => [X(s, s.p / 100), MID + TALL / 2], s => `${tn(s.p, 0)}\\%`, { prefer: 'n', r: 18, pin: true, size: 'lg', hue: 'cobalt', show: of });
      fig.label(s => [X(s, s.p / 100), MID - TALL / 2], s => (s.ask ? '?' : tn(s.part)), { prefer: 's', r: 18, pin: true, size: 'lg', hue: 'cobalt', show: of });
      fig.handle({ at: s => [X(s, s.p / 100), MID], axis: 'x', key: 'p', snap: 1, step: 1, hue: 'cobalt', name: 'Percent', show: of, to: (p, s) => ({ p: level(s, p[0]) * 100 }), valueText: s => `${s.p} percent${s.ask ? '' : `, ${format(s.part)}`}` });
    }
  });

  /* ---------- Zooming into the number line ---------- */
  const PLACES = ['ones', 'tenths', 'hundredths', 'thousandths'];
  const ZOOM_HUES = ['cobalt', 'persimmon', 'teal', 'iris'];
  const zoomStart = (v, k) => (k === 0 ? 0 : Math.floor(v * Math.pow(10, k - 1) + 1e-7) / Math.pow(10, k - 1));
  const zoomAt = (v, k) => (v - zoomStart(v, k)) * Math.pow(10, k);
  W.register({
    id: 'numbers.place-zoom',
    title: 'Zoom in by tens',
    tags: ['numbers', 'decimals', 'place-value', 'rounding'],
    params: {
      value: { default: 3.142, min: 0, max: 9.9999, discrete: true, label: 'Number' },
      levels: { default: 3, min: 1, max: 4, step: 1, discrete: true, label: 'Rulers' },
      roundTo: { default: 'off', options: ['off', 'ones', 'tenths', 'hundredths'], label: 'Round to' }
    },
    view: { x: [-0.35, 10.35], y: [0, 10] }, height: w => (w < 480 ? 340 : 380),
    derive(s) {
      const place = PLACES.indexOf(s.roundTo);
      const size = Math.pow(10, Math.max(0, place));
      return { place, rounded: place < 0 ? s.value : Math.round(s.value * size + 1e-7) / size, digits: s.levels };
    },
    controls: [
      { type: 'stepper', key: 'levels', label: 'Rulers' },
      { type: 'segmented', key: 'roundTo', label: 'Round to', options: [{ value: 'off', label: 'Off' }, { value: 'ones', label: '1' }, { value: 'tenths', label: '0.1' }, { value: 'hundredths', label: '0.01' }] }
    ],
    readout: [
      { label: 'Number', value: s => s.value.toFixed(s.levels) },
      { label: 'Rounded', show: s => s.place >= 0, value: s => s.rounded.toFixed(Math.max(0, s.place)) }
    ],
    describe: s => `The number ${s.value.toFixed(s.levels)} on ${s.levels} rulers. Each ruler magnifies one step of the ruler above it ten times.${s.place >= 0 ? ` To the nearest ${s.roundTo.replace(/s$/, '')} it rounds to ${s.rounded.toFixed(s.place)}.` : ''}`,
    goals: {
      'two-seven-five': { solution: { value: 2.75 }, prompt: 'Place the marker on 2.75.', check: s => near(s.value, 2.75, 1e-9) },
      'between-hundredths': { solution: { value: 6.285 }, prompt: 'Find a number between 6.28 and 6.29.', check: s => s.value > 6.28 + 1e-9 && s.value < 6.29 - 1e-9 },
      'rounds-up-to-five': { solution: { value: 4.7 }, prompt: 'Find a number below 5 that rounds to 5 at the ones place.', check: s => s.value < 5 && Math.round(s.value) === 5 }
    },
    build(fig) {
      const rows = fig.follow(s => s.levels, 'glide');
      const Y = k => { const gap = 9.1 / Math.max(1.6, rows()); return 9.35 - gap * (k + 0.42); };
      const shown = k => s => k < s.levels;
      range(4).forEach(k => {
        const hue = ZOOM_HUES[k];
        /* The step that the next ruler magnifies */
        if (k < 3) {
          fig.polygon(s => {
            const from = Math.floor(zoomAt(s.value, k) + 1e-6);
            return [[from, Y(k)], [from + 1, Y(k)], [10, Y(k + 1)], [0, Y(k + 1)]];
          }, { hue: ZOOM_HUES[k + 1], fill: true, stroke: 'none', layer: 'fill', show: shown(k + 1) });
        }
        fig.custom(ctx => {
          const { state: s } = ctx;
          const start = zoomStart(s.value, k);
          const at = zoomAt(s.value, k);
          const [x0, y] = ctx.px([0, Y(k)]);
          const x1 = ctx.px([10, 0])[0];
          const step = (x1 - x0) / 10;
          const cell = Math.floor(at + 1e-6);
          const out = [line(ctx, [x0, y], [x1, y], { stroke: 'ink', width: 3 })];
          for (let i = 0; i <= 10; i++) {
            const x = x0 + step * i;
            const chosen = i === cell || i === cell + 1;
            const end = i % 10 === 0;
            out.push(line(ctx, [x, y - (end ? 12 : chosen ? 9 : 6)], [x, y + (end ? 12 : chosen ? 9 : 6)], { hue, stroke: chosen ? 'hue' : 'ink', width: chosen || end ? 3 : 2 }));
            const text = (start + i / Math.pow(10, k)).toFixed(k);
            const wide = text.length * (ctx.narrow ? 7 : 8.4) + 8 > step;
            const room = !wide || chosen || (end && Math.abs(i - (i ? cell + 1 : cell)) * step > text.length * 8 + 6);
            const both = wide && chosen && step < text.length * 8.4;
            if (!room || (both && Math.abs(at - i) > 0.5 && !(at - cell === 0.5))) continue;
            out.push(print(ctx, x, y + 24, text, { class: ctx.narrow ? 'mf-num mf-num-sm' : 'mf-num', hue, fill: chosen ? 'hue' : 'muted' }));
          }
          /* Rounding: the midpoint decides which end is nearer. */
          if (s.place === k) {
            const target = x0 + step * Math.round(at + 1e-7);
            const mid = x0 + step * (cell + 0.5);
            const here = x0 + step * at;
            out.push(ctx.el('path', { d: `M${mid} ${y - 13}L${mid - 5} ${y - 22}H${mid + 5}Z`, fill: 'ink', stroke: 'none' }));
            if (Math.abs(target - here) > 16) out.push(ctx.el('path', { d: `M${here} ${y - 16}Q${(here + target) / 2} ${y - 40} ${target} ${y - 14}`, hue, stroke: 'hue', width: 3 }));
            out.push(ctx.el('circle', { cx: target, cy: y, r: 9, hue, fill: 'paper', stroke: 'hue', width: 3.5 }));
          }
          return out;
        }, { show: shown(k) });
        fig.handle({
          at: s => [zoomAt(s.value, k), Y(k)], axis: 'x', step: NUDGE, hue, name: `Marker on the ruler of ${PLACES[k]}`,
          /* An arrow key goes to the next tick. A drag settles on a nearby tick and stays inside the ruler,
             so the window under the pointer does not run away. */
          to: (p, s) => {
            const now = zoomAt(s.value, k);
            const key = pushed(p[0] - now);
            const tickMark = (key > 0 ? Math.floor(now + 1e-6) : Math.ceil(now - 1e-6)) + key;
            const free = clamp(Math.abs(p[0] - Math.round(p[0])) < 0.16 ? Math.round(p[0]) : p[0], 0, 10 - Math.pow(10, k - s.levels));
            return { value: clamp(round(zoomStart(s.value, k) + (key ? tickMark : free) / Math.pow(10, k), Math.pow(10, -s.levels)), 0, 10 - Math.pow(10, -s.levels)) };
          },
          show: shown(k), valueText: s => s.value.toFixed(s.levels)
        });
      });
    }
  });

  /* ---------- Dots in rectangles ---------- */
  const DOTS_MAX = 36;
  W.register({
    id: 'numbers.prime-rectangles',
    title: 'Which rectangles fit?',
    tags: ['numbers', 'primes', 'factors'],
    params: {
      n: { default: 12, min: 1, max: DOTS_MAX, step: 1, discrete: true, label: 'Dots' },
      cols: { default: 5, min: 1, max: DOTS_MAX, step: 1, discrete: true, label: 'Dots per row' },
      found: { default: [], label: 'Row lengths already found' }
    },
    view: { x: [-0.6, 20.6], y: [-1.35, 11.4] }, equal: true, maxHeight: 420, minHeight: 250,
    derive(s) {
      const width = Math.min(s.cols, s.n);
      const divisors = divisorsOf(s.n);
      const rest = s.n % width;
      const seen = divisors.filter(d => s.found.includes(d) || (rest === 0 && d === width));
      return { width, rows: Math.floor(s.n / width), rest, divisors, seen, complete: seen.length === divisors.length, prime: isPrime(s.n) };
    },
    controls: [{ type: 'stepper', key: 'n', label: 'Dots' }],
    readout: [
      { label: 'Rows', value: s => String.raw`$${s.n} = ${s.rows} \times ${s.width}${s.rest ? ` + ${s.rest}` : ''}$` },
      { label: 'Row lengths that fit', value: s => (s.complete ? `${s.seen.join(', ')}${s.prime ? ' (prime)' : ''}` : `${s.seen.length ? s.seen.join(', ') : 'none yet'}`) }
    ],
    describe: s => `${s.n} dots in rows of ${s.width}. ${s.rest ? `There are ${s.rows} full rows and ${s.rest} dots left over.` : `They fill a rectangle with ${s.rows} rows.`} Row lengths found so far: ${s.seen.join(', ') || 'none'}.`,
    goals: {
      'all-rectangles': { solution: s => ({ found: divisorsOf(s.n) }), prompt: 'Find every row length that leaves no dots over.', check: s => s.complete },
      square: { solution: s => { const side = Math.sqrt(s.n); return s.n > 1 && Number.isInteger(side) ? { cols: side } : { n: 16, cols: 4 }; }, prompt: 'Make a square with more than one row.', check: s => s.rest === 0 && s.rows === s.width && s.rows > 1 },
      prime: { solution: { n: 23, cols: 23 }, prompt: 'Choose a number from 20 to 30 whose only rectangles are a single row and a single column.', check: s => s.prime && s.n >= 20 && s.n <= 30 }
    },
    build(fig) {
      const TOP = 11;
      const LOW = 1.9;
      const layout = s => {
        const rows = Math.ceil(s.n / s.width);
        const pitch = Math.min(20 / s.width, (TOP - LOW) / rows, 2.3);
        return { rows, pitch, left: 10 - s.width * pitch / 2, low: (TOP + LOW) / 2 - rows * pitch / 2 };
      };
      let last = null;
      fig.on('change', s => {
        if (last !== null && s.n !== last) { last = s.n; fig.set({ found: [] }, { source: 'learner' }); return; }
        last = s.n;
        if (!s.rest && !s.found.includes(s.width)) fig.set({ found: s.found.concat(s.width).sort((a, b) => a - b) }, { source: 'learner' });
      });
      last = fig.target.n;

      const spots = fig.follow(s => {
        const { rows, pitch, left, low } = layout(s);
        return [].concat(...range(DOTS_MAX).map(i => {
          const k = Math.min(i, s.n - 1);
          return [left + (k % s.width + 0.5) * pitch, low + (rows - 1 - Math.floor(k / s.width) + 0.5) * pitch];
        }));
      }, { stiffness: 210, damping: 24 });
      const size = fig.follow(s => layout(s).pitch, 'glide');
      const many = fig.follow(s => s.n, 'pop');
      const full = fig.follow(s => (s.rest ? 0 : 1), 'pop');

      fig.custom(ctx => {
        const { state: s } = ctx;
        if (full() < 0.02) return [];
        const { rows, pitch, left, low } = layout(s);
        const grow = clamp(full(), 0, 1.06);
        const c = ctx.px([left + s.width * pitch / 2, low + rows * pitch / 2]);
        return box(ctx, c[0], c[1], ctx.len(s.width * pitch) * grow, ctx.len(rows * pitch) * grow, { hue: 'cobalt', fill: 'soft', stroke: 'hue', width: 2.5, round: Math.min(12, ctx.len(pitch) * 0.4) });
      }, { layer: 'fill', key: true });
      fig.dots(s => {
        const at = spots();
        const inRows = s.rows * s.width;
        return range(DOTS_MAX).map(i => ({ x: at[2 * i], y: at[2 * i + 1], r: fig.unit * size() * 0.33 * clamp(many() - i, 0, 1), hue: i < inRows ? 'cobalt' : 'persimmon' }));
      }, { key: true });

      /* The rail holds one stop per row length. Stops that fit keep their number. */
      const RAIL = 0.35;
      const stop = (s, k) => (s.n === 1 ? 10 : 20 * (k - 1) / (s.n - 1));
      fig.segment([0, RAIL], [20, RAIL], { stroke: 'grid', width: 5, layer: 'grid' });
      fig.custom(ctx => {
        const { state: s } = ctx;
        const out = [];
        for (let k = 1; k <= s.n; k++) {
          const [x, y] = ctx.px([stop(s, k), RAIL]);
          const hit = s.seen.includes(k);
          out.push(ctx.el('circle', { cx: x, cy: y, r: hit ? 6 : 3, hue: 'cobalt', fill: hit ? 'solid' : 'muted', stroke: 'paper', width: hit ? 2 : 0 }));
          if (hit || k === s.width) out.push(print(ctx, x, y + 23, String(k), { class: ctx.narrow ? 'mf-num mf-num-sm' : 'mf-num', hue: 'cobalt', fill: hit ? 'hue' : 'ink' }));
        }
        return out;
      }, { layer: 'grid' });
      fig.handle({
        at: s => [stop(s, s.width), RAIL], axis: 'x', key: 'cols', snap: 1, step: 1, hue: s => (s.rest ? 'persimmon' : 'cobalt'), name: 'Dots per row',
        to: (p, s) => ({ cols: s.n === 1 ? 1 : clamp(Math.round(p[0] / 20 * (s.n - 1)) + 1, 1, s.n) }), valueText: s => `${s.width} per row, ${s.rest} left over`
      });
    }
  });

  /* ---------- Largest squares that fit ---------- */
  /* The greedy tiling: each stage places as many squares as fit along the longer side. */
  function euclidStages(a, b) {
    const stages = [];
    let [x, y, w, h] = [0, 0, a, b];
    while (w > 0 && h > 0 && stages.length < 40) {
      const wide = w >= h;
      const side = Math.min(w, h);
      const count = Math.floor(Math.max(w, h) / side);
      stages.push({ side, count, rest: Math.max(w, h) - side * count, squares: range(count).map(i => ({ x: x + (wide ? i * side : 0), y: y + (wide ? 0 : i * side), side })) });
      if (wide) { x += side * count; w -= side * count; } else { y += side * count; h -= side * count; }
    }
    return stages;
  }
  const EUCLID_HUES = ['cobalt', 'teal', 'persimmon', 'iris', 'rose', 'cobalt', 'teal'];
  W.register({
    id: 'numbers.euclid-tiles',
    title: 'Cut off the largest square',
    tags: ['numbers', 'gcd', 'algorithms', 'fractions'],
    params: {
      a: { default: 21, min: 1, max: 30, step: 1, discrete: true, label: 'Width' },
      b: { default: 15, min: 1, max: 20, step: 1, discrete: true, label: 'Height' },
      t: { default: 1, min: 0, max: 1, label: 'Progress of the cutting' },
      grid: { default: false, label: 'Tile everything with the smallest square' }
    },
    view: { x: [0, 30], y: [0, 20] }, equal: true, maxHeight: 440, pad: { l: 40, r: 18, t: 18, b: 38 },
    derive(s) {
      const stages = euclidStages(s.a, s.b);
      const last = stages[stages.length - 1];
      return { gcd: last ? last.side : 0, sizes: stages.length, squares: stages.reduce((sum, q) => sum + q.count, 0) };
    },
    controls: [
      { type: 'play', key: 't', label: 'Cut again', duration: 2800 },
      { type: 'toggle', key: 'grid', label: 'Tile with the smallest square' }
    ],
    readout: [
      { label: 'Square sides', value: s => euclidStages(s.a, s.b).map(q => q.side).join(', ') },
      { label: 'Greatest common divisor', value: s => (s.t < 1 ? '?' : s.gcd) }
    ],
    describe: s => `A rectangle ${s.a} by ${s.b}. Cutting off the largest possible squares gives ${euclidStages(s.a, s.b).map(q => `${q.count} of side ${q.side}`).join(', then ')}. The smallest square has side ${s.gcd}, the greatest common divisor.`,
    goals: {
      six: { solution: { a: 24, b: 18, t: 1 }, prompt: 'Find two different sides whose smallest square has side 6.', check: s => s.gcd === 6 && s.a !== s.b },
      coprime: { solution: { a: 13, b: 9, t: 1 }, prompt: 'Find sides longer than 8 whose greatest common divisor is 1.', check: s => s.gcd === 1 && s.a > 8 && s.b > 8 },
      'five-sizes': { solution: { a: 13, b: 8, t: 1 }, prompt: 'Find a rectangle that needs squares of five different sizes.', check: s => s.sizes >= 5 }
    },
    build(fig) {
      const grid = fig.follow(s => (s.grid ? 1 : 0), 'glide');
      const list = s => {
        const stages = euclidStages(s.a, s.b);
        return [].concat(...stages.map((q, i) => q.squares.map((sq, j) => Object.assign({ hue: i === stages.length - 1 ? 'marigold' : EUCLID_HUES[i % 7], first: j === 0 }, sq))));
      };
      fig.rect([0, 0], s => s.a, s => s.b, { fill: 'paper', stroke: 'ink', width: 2.5, round: 0, layer: 'fill' });
      fig.tiles(s => {
        const all = list(s);
        const seen = s.t * all.length;
        return all.map((q, i) => {
          const u = phase(seen, i, i + 0.75);
          return { x: q.x + q.side / 2, y: q.y + q.side / 2, w: q.side * u, hue: q.hue };
        });
      }, { key: true, width: 2.25 });
      fig.custom(ctx => {
        const { state: s } = ctx;
        if (grid() < 0.02 || s.t < 1) return [];
        let d = '';
        for (let x = s.gcd; x < s.a; x += s.gcd) d += `M${ctx.px([x, 0]).join(' ')}V${ctx.px([0, s.b])[1]}`;
        for (let y = s.gcd; y < s.b; y += s.gcd) d += `M${ctx.px([0, y]).join(' ')}H${ctx.px([s.a, 0])[0]}`;
        return ctx.el('path', { d, stroke: 'paper', width: 1.75, opacity: 0.75 * grid() });
      });
      range(7).forEach(i => fig.label(s => {
        const q = euclidStages(s.a, s.b)[i];
        return q ? [q.squares[0].x + q.side / 2, q.squares[0].y + q.side / 2] : [0, 0];
      }, s => { const q = euclidStages(s.a, s.b)[i]; return q ? String(q.side) : ''; }, {
        hue: 'paper', prefer: 'c', pin: true, size: i < 2 ? 'lg' : undefined, optional: true,
        show: s => { const q = euclidStages(s.a, s.b)[i]; return !!q && s.t >= 1 && !s.grid && i < s.sizes - 1 && q.side * fig.unit > 22; }
      }));
      /* Marigold is light in both themes, so its number takes the dark ink that the theme reserves for it. */
      fig.custom(ctx => {
        const { state: s } = ctx;
        const q = euclidStages(s.a, s.b)[s.sizes - 1];
        const [x, y] = ctx.px([q.squares[0].x + q.side / 2, q.squares[0].y + q.side / 2]);
        return print(ctx, x, y, String(q.side), { style: `fill: var(--on-brand); font-size: ${Math.round(clamp(ctx.len(q.side) * 0.4, 13, 26))}px` });
      }, { show: s => s.t >= 1 && s.gcd * fig.unit > 15, layer: 'top' });
      fig.measure(s => [s.a, 0], [0, 0], s => String(s.a), { offset: 8 });
      fig.measure([0, 0], s => [0, s.b], s => String(s.b), { offset: 8 });
      fig.handle({ at: s => [s.a, s.b], to: p => ({ a: Math.round(p[0]), b: Math.round(p[1]), t: 1 }), snap: 1, hue: 'ink', name: 'Corner of the rectangle', valueText: s => `${s.a} by ${s.b}` });
    }
  });

  /* ---------- Folding: powers of two, and powers of ten ---------- */
  const SIZES_AT = {
    '-10': 'an atom', '-9': 'the width of a DNA strand', '-8': 'the wall of a cell', '-7': 'a virus', '-6': 'a bacterium', '-5': 'a blood cell', '-4': 'the width of a hair',
    '-3': 'a grain of coarse sand', '-2': 'a fingernail', '-1': 'the width of a hand', 0: 'the height of a small child', 1: 'a bus', 2: 'a football pitch', 3: 'a walk of twelve minutes',
    4: 'the height of the highest mountain', 5: 'an hour on a motorway', 6: 'the length of a large country', 7: 'the width of the Earth', 8: 'the width of Jupiter', 9: 'the width of the Sun'
  };
  const FOLD = 3;
  const half = n => (n >= 0 ? String(Math.pow(2, n)) : frac(1, Math.pow(2, -n)));
  const decimal = e => (e >= 0 ? `1${'0'.repeat(e)}`.replace(/\B(?=(\d{3})+$)/g, ' ') : `0.${'0'.repeat(-e - 1)}1`);
  W.register({
    id: 'numbers.doubling',
    title: 'Fold, unfold, and scale',
    tags: ['numbers', 'exponents', 'scientific-notation'],
    params: {
      mode: { default: 'fold', options: ['fold', 'scale'], label: 'Mode' },
      n: { default: 1, min: -FOLD, max: FOLD, label: 'Folds' },
      e: { default: 0, min: -10, max: 9, label: 'Power of ten' }
    },
    view: { x: [-4.5, 8], y: [-1.15, 8.45] }, equal: true, maxHeight: 440, pad: 8,
    derive: s => ({ folds: Math.round(s.n), layers: Math.pow(2, Math.round(s.n)), power: Math.round(s.e), size: Math.pow(10, Math.round(s.e)) }),
    controls: [
      { type: 'segmented', key: 'mode', label: 'Scale', hideLabel: true, options: [{ value: 'fold', label: 'Folding by 2' }, { value: 'scale', label: 'Scaling by 10' }] },
      { type: 'button', id: 'unfold', label: 'Unfold', animate: { stiffness: 60, damping: 15.5 }, set: s => (s.mode === 'fold' ? { n: Math.max(-FOLD, Math.round(s.n) - 1) } : { e: Math.max(-10, Math.round(s.e) - 1) }), disabled: s => s.mode === 'fold' && s.folds <= -FOLD, show: s => s.mode === 'fold' },
      { type: 'button', id: 'fold', label: 'Fold', primary: true, animate: { stiffness: 60, damping: 15.5 }, set: s => ({ n: Math.min(FOLD, Math.round(s.n) + 1) }), disabled: s => s.folds >= FOLD, show: s => s.mode === 'fold' }
    ],
    readout: [
      { label: 'Height', show: s => s.mode === 'fold', hue: 'persimmon', value: s => `$2^{${s.folds}} = ${half(s.folds)}$` },
      { label: 'Width', show: s => s.mode === 'fold', hue: 'teal', value: s => `$2^{${s.folds ? -s.folds : 0}} = ${half(-s.folds)}$` },
      { label: 'Size', show: s => s.mode !== 'fold', value: s => String.raw`$10^{${s.power}} \text{ m}$ = ${decimal(s.power)} m` }
    ],
    describe: s => (s.mode === 'fold'
      ? `A folded sheet. With exponent ${s.folds} it is ${format(s.layers)} high and ${format(1 / s.layers)} wide. The product of height and width stays 1.`
      : `A square with side 10 to the power ${s.power} meters, about the size of ${SIZES_AT[s.power]}. A square ten times smaller sits in its center.`),
    goals: {
      eight: { solution: { mode: 'fold', n: 3 }, prompt: 'Fold until the stack is 8 units high.', check: s => s.mode === 'fold' && s.folds === 3 && near(s.n, 3, 0.02) },
      zero: { solution: { mode: 'fold', n: 0 }, prompt: 'Find the exponent that makes height and width equal.', check: s => s.mode === 'fold' && s.folds === 0 && near(s.n, 0, 0.02) },
      quarter: { solution: { mode: 'fold', n: -2 }, prompt: 'Unfold until the sheet is one quarter of a unit high.', check: s => s.mode === 'fold' && near(s.n, -2, 0.02) },
      thousandth: { solution: { mode: 'scale', e: -3 }, prompt: 'Scale to one thousandth of a meter.', check: s => s.mode === 'scale' && near(s.e, -3, 0.02) }
    },
    build(fig) {
      const fold = s => s.mode === 'fold';
      const scale = s => s.mode !== 'fold';
      const rest = s => near(s.n, Math.round(s.n), 0.03);
      const RAIL = 5.35;
      const [low, high] = [0.45, 7.75];
      const railY = (s, v) => (fold(s) ? lerp(low, high, (v + FOLD) / (2 * FOLD)) : lerp(low, high, (v + 10) / 19));

      /* One sheet as stripes, turned about a hinge. The turn is the real motion of a fold. */
      const sheet = (ctx, x, y, w, h, hinge, angle, shift) => {
        const at = (px, py) => {
          const [dx, dy] = [px - hinge[0], py - hinge[1]];
          return ctx.px([hinge[0] + dx * Math.cos(angle) - dy * Math.sin(angle) + shift, hinge[1] + dx * Math.sin(angle) + dy * Math.cos(angle)]);
        };
        const d = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(p => at(p[0], p[1]).join(' ')).join('L');
        const out = [ctx.el('path', { d: `M${d}Z`, hue: 'cobalt', fill: 'solid', stroke: 'ink', width: Math.min(2.25, 0.9 + ctx.len(Math.min(w, h)) / 8) })];
        let stripes = '';
        for (let k = 1; k < Math.round(h * 8); k++) stripes += `M${at(x, y + k / 8).join(' ')}L${at(x + w, y + k / 8).join(' ')}`;
        if (stripes) out.push(ctx.el('path', { d: stripes, stroke: 'paper', width: 1, opacity: 0.55 }));
        return out;
      };
      fig.custom(ctx => {
        const n = clamp(ctx.state.n, -FOLD, FOLD);
        const k = Math.min(FOLD - 1, Math.floor(n + 1e-9));
        const t = n - k;
        const w = Math.pow(2, -k);
        const h = Math.pow(2, k);
        const shift = w / 4 * t;
        if (t < 1e-6) return sheet(ctx, -w / 2, 0, w, h, [0, 0], 0, 0);
        return sheet(ctx, -w / 2, 0, w / 2, h, [0, h], 0, shift).concat(sheet(ctx, 0, 0, w / 2, h, [0, h], Math.PI * t, shift));
      }, { show: fold, key: true });
      fig.segment([-4.4, 0], [4.4, 0], { stroke: 'ink', width: 2.5, show: fold, layer: 'grid' });
      /* The other shapes of the same sheet: every outline has area 1. */
      fig.custom(ctx => range(2 * FOLD + 1).map(i => {
        const v = Math.pow(2, i - FOLD);
        const [x, y] = ctx.px([0, v / 2]);
        return box(ctx, x, y, ctx.len(1 / v), ctx.len(v), { hue: 'cobalt', fill: 0.06, stroke: 'grid', width: 1.75, round: 2 });
      }), { show: fold, layer: 'back' });
      const w = s => Math.pow(2, -Math.round(s.n));
      fig.brace(s => [w(s) / 2, -0.05], s => [-w(s) / 2, -0.05], s => half(-s.folds), { hue: 'teal', show: s => fold(s) && rest(s) && w(s) > 0.2, offset: 5 });
      fig.label([0, -0.05], s => half(-s.folds), { hue: 'teal', prefer: 's', r: 8, pin: true, show: s => fold(s) && rest(s) && w(s) <= 0.2 });
      fig.brace(s => [-w(s) / 2, 0], s => [-w(s) / 2, 1 / w(s)], s => half(s.folds), { hue: 'persimmon', show: s => fold(s) && rest(s) && w(s) < 5, offset: 7 });
      fig.label(s => [0, 1 / w(s)], s => half(s.folds), { hue: 'persimmon', prefer: 'n', r: 8, pin: true, show: s => fold(s) && rest(s) && w(s) >= 5 });

      /* Nested squares, each ten times larger than the one inside it */
      const FRAME = 7.3;
      const CENTER = [0, 4.1];
      fig.custom(ctx => {
        const { e } = ctx.state;
        const c = ctx.px(CENTER);
        const limit = ctx.len(8.3);
        const out = [];
        for (let k = Math.ceil(e + 1e-6) + 0; k >= Math.floor(e) - 2; k--) {
          const side = ctx.len(FRAME) * Math.pow(10, k - e);
          if (side > limit * 6 || side < 1.5) continue;
          const fade = clamp((limit * 1.25 - side) / (limit * 0.3), 0, 1);
          const hue = ['cobalt', 'persimmon', 'teal'][((k % 3) + 3) % 3];
          if (fade <= 0) continue;
          out.push(box(ctx, c[0], c[1], side, side, { hue, fill: 'soft', stroke: 'hue', width: side > 60 ? 3 : 1.75, round: Math.min(10, side * 0.08), opacity: fade }));
          if (side > 90) {
            let d = '';
            for (let i = 1; i < 10; i++) d += `M${c[0] - side / 2 + side * i / 10} ${c[1] - side / 2}v${side}M${c[0] - side / 2} ${c[1] - side / 2 + side * i / 10}h${side}`;
            out.push(ctx.el('path', { d, hue, stroke: 'hue', width: 1, opacity: 0.3 * fade }));
          }
        }
        return out;
      }, { show: scale, clip: true, key: true });
      const still = s => scale(s) && near(s.e, Math.round(s.e), 0.03);
      fig.label([-FRAME / 2, CENTER[1] + FRAME / 2], s => `10^{${s.power}}`, { prefer: 'se', r: 8, pin: true, size: 'lg', show: still });
      fig.label([0.42, CENTER[1]], s => `10^{${s.power - 1}}`, { prefer: 'e', r: 4, pin: true, show: still });
      fig.label([0, 0.42], s => `about ${SIZES_AT[s.power]}`, { text: true, prefer: 's', r: 6, pin: true, show: still });

      /* The rail of exponents */
      fig.segment([RAIL, low], [RAIL, high], { stroke: 'grid', width: 5, layer: 'grid' });
      fig.custom(ctx => {
        const { state: s } = ctx;
        const [a, b, every, base] = fold(s) ? [-FOLD, FOLD, 1, 2] : [-10, 9, 3, 10];
        const now = Math.round(fold(s) ? s.n : s.e);
        const out = [];
        for (let v = a; v <= b; v++) {
          const [x, y] = ctx.px([RAIL, railY(s, v)]);
          out.push(ctx.el('circle', { cx: x, cy: y, r: 3.5, fill: v === 0 ? 'ink' : 'muted', stroke: 'none' }));
          if (v !== now && ((v % every) || Math.abs(v - now) < every * 0.7)) continue;
          const text = print(ctx, x + 22, y, String(base), { 'text-anchor': 'start', fill: v === now ? 'ink' : 'muted' });
          const top = print(ctx, x + (base === 2 ? 31 : 39.5), y - 7, format(v), { 'text-anchor': 'start', class: 'mf-num mf-num-sm', fill: v === now ? 'ink' : 'muted' });
          out.push(text, top);
        }
        return out;
      }, { layer: 'grid' });
      fig.handle({ at: s => [RAIL, railY(s, s.n)], axis: 'y', key: 'n', step: 1, name: 'Number of folds', show: fold, to: p => ({ n: (p[1] - low) / (high - low) * 2 * FOLD - FOLD }), release: s => ({ n: Math.round(s.n) }), valueText: s => `exponent ${s.folds}` });
      fig.handle({ at: s => [RAIL, railY(s, s.e)], axis: 'y', key: 'e', step: 1, name: 'Power of ten', show: scale, to: p => ({ e: (p[1] - low) / (high - low) * 19 - 10 }), release: s => ({ e: Math.round(s.e) }), valueText: s => `exponent ${s.power}` });
    }
  });

  /* ---------- Divisors as a grid of exponents ---------- */
  const power = (p, e) => (e === 0 ? '' : e === 1 ? String(p) : `${p}^{${e}}`);
  const factored = (p, i, q, j) => [power(p, i), power(q, j)].filter(Boolean).join(String.raw` \cdot `) || '1';
  W.register({
    id: 'numbers.divisor-lattice',
    title: 'Divisors form a grid',
    tags: ['numbers', 'primes', 'factors', 'gcd'],
    params: {
      mode: { default: 'one', options: ['one', 'two'], label: 'Mode' },
      p: { default: 2, options: [2, 3, 5], discrete: true, label: 'Prime along the bottom' },
      q: { default: 3, options: [2, 3, 5, 7], discrete: true, label: 'Prime along the side' },
      a: { default: 2, min: 0, max: 5, step: 1, label: 'Exponent of p in n' },
      b: { default: 1, min: 0, max: 3, step: 1, label: 'Exponent of q in n' },
      c: { default: 1, min: 0, max: 5, step: 1, label: 'Exponent of p in m' },
      d: { default: 2, min: 0, max: 3, step: 1, label: 'Exponent of q in m' }
    },
    view: { x: [-0.5, 5.5], y: [-0.5, 3.5] }, equal: true, maxHeight: 400, pad: { l: 40, r: 18, t: 18, b: 36 },
    derive(s) {
      const value = (i, j) => Math.pow(s.p, i) * Math.pow(s.q, j);
      return {
        n: value(s.a, s.b), m: value(s.c, s.d), count: (s.a + 1) * (s.b + 1),
        gcd: value(Math.min(s.a, s.c), Math.min(s.b, s.d)), lcm: value(Math.max(s.a, s.c), Math.max(s.b, s.d))
      };
    },
    controls: [{ type: 'segmented', key: 'mode', label: 'Numbers', hideLabel: true, options: [{ value: 'one', label: 'One number' }, { value: 'two', label: 'Two numbers' }] }],
    readout: [
      { label: '$n$', hue: 'cobalt', value: s => `$${tn(s.n)} = ${factored(s.p, s.a, s.q, s.b)}$` },
      { label: 'Divisors', show: s => s.mode === 'one', value: s => `$(${s.a} + 1)(${s.b} + 1) = ${s.count}$` },
      { label: '$m$', hue: 'persimmon', show: s => s.mode === 'two', value: s => `$${tn(s.m)} = ${factored(s.p, s.c, s.q, s.d)}$` },
      { label: 'gcd', show: s => s.mode === 'two', value: s => s.gcd },
      { label: 'lcm', show: s => s.mode === 'two', value: s => s.lcm }
    ],
    describe: s => `A grid of numbers. Columns count factors of ${s.p} and rows count factors of ${s.q}. The divisors of ${s.n} fill a rectangle of ${s.a + 1} by ${s.b + 1}, which is ${s.count} divisors.${s.mode === 'two'
      ? ` The divisors of ${s.m} fill another rectangle. The rectangles share the divisors of ${s.gcd}, and the smallest rectangle around both ends at ${s.lcm}.` : ''}`,
    goals: {
      twelve: { solution: { a: 3, b: 2 }, prompt: 'Find a number with exactly 12 divisors.', check: s => s.count === 12 },
      odd: { solution: { a: 2, b: 2 }, prompt: 'Find a number above 1 with an odd number of divisors.', check: s => s.n > 1 && s.count % 2 === 1 },
      'gcd-twelve': { solution: s => (s.p === 3 && s.q === 2 ? { mode: 'two', a: 1, b: 3, c: 2, d: 2 } : { mode: 'two', p: 2, q: 3, a: 3, b: 1, c: 2, d: 2 }), prompt: 'Choose two different numbers whose greatest common divisor is 12.', check: s => s.mode === 'two' && s.gcd === 12 && s.n !== s.m },
      'lcm-seventy-two': { solution: s => (s.p === 3 && s.q === 2 ? { mode: 'two', a: 0, b: 3, c: 2, d: 1 } : { mode: 'two', p: 2, q: 3, a: 3, b: 0, c: 1, d: 2 }), prompt: 'Choose two numbers below 72 whose least common multiple is 72.', check: s => s.mode === 'two' && s.lcm === 72 && s.n < 72 && s.m < 72 }
    },
    build(fig) {
      const two = s => s.mode === 'two';
      const HALF = 0.41;
      const lit = range(24).map(k => {
        const [i, j] = [k % 6, Math.floor(k / 6)];
        return fig.follow(s => (i <= s.a && j <= s.b ? 1 : 0), 'pop');
      });
      fig.custom(ctx => {
        const { state: s } = ctx;
        const t = fig.target;
        const out = [];
        for (let j = 0; j < 4; j++) {
          for (let i = 0; i < 6; i++) {
            const [x, y] = ctx.px([i, j]);
            const mine = i <= t.a && j <= t.b;
            const other = two(s) && i <= t.c && j <= t.d;
            const both = mine && other;
            const u = lit[j * 6 + i]();
            const side = ctx.len(2 * HALF) * (0.9 + 0.1 * clamp(u, 0, 1.4));
            const look = both ? { hue: 'iris', fill: 'solid', stroke: 'ink' }
              : mine ? { hue: 'cobalt', fill: two(s) ? 'soft' : 'solid', stroke: two(s) ? 'hue' : 'ink' }
              : other ? { hue: 'persimmon', fill: 'soft', stroke: 'hue' } : { fill: 'paper', stroke: 'grid' };
            out.push(box(ctx, x, y, side, side, Object.assign({ width: mine || other ? 2.25 : 1.75, round: 9 }, look)));
            const dark = both || (mine && !two(s));
            const value = Math.pow(s.p, i) * Math.pow(s.q, j);
            out.push(print(ctx, x, y, format(value), { class: value > 999 && ctx.narrow ? 'mf-num mf-num-sm' : 'mf-num', style: ctx.narrow ? null : 'font-size: 19px', fill: dark ? 'paper' : mine || other ? 'ink' : 'muted' }));
          }
        }
        return out;
      }, { key: true });
      /* Frames around the two divisor rectangles, and the smallest frame that holds both */
      const frame = (right, top, look) => fig.rect([-HALF - 0.06, -HALF - 0.06], s => right(s) + 2 * HALF + 0.12, s => top(s) + 2 * HALF + 0.12, Object.assign({ fill: 'none', width: 3, round: 0.2 }, look));
      frame(s => Math.max(s.a, s.c), s => Math.max(s.b, s.d), { stroke: 'ink', dash: '7 7', width: 2, show: two, round: 12 });
      frame(s => s.a, s => s.b, { hue: 'cobalt', stroke: 'hue', show: two, round: 12 });
      frame(s => s.c, s => s.d, { hue: 'persimmon', stroke: 'hue', show: two, round: 12 });
      /* A badge takes the first edge of its tile that no knob covers. */
      const free = (i, j) => {
        const t = fig.target;
        const knobs = [[t.a + 0.5, t.b], [t.c, t.d + 0.5]];
        const spots = [[-0.23, -HALF], [-0.23, HALF], [0.23, -HALF], [0.23, HALF]];
        return spots.find(q => knobs.every(k => Math.abs(i + q[0] - k[0]) > 0.7 || Math.abs(j + q[1] - k[1]) > 0.5)) || spots[0];
      };
      const badge = (i, j, text) => fig.label(s => { const q = free(i(fig.target), j(fig.target)); return [i(s) + q[0], j(s) + q[1]]; }, text, { text: true, chip: true, size: 'sm', hue: 'ink', prefer: 'c', pin: true, priority: 6, show: s => two(s) });
      badge(s => Math.min(s.a, s.c), s => Math.min(s.b, s.d), 'gcd');
      badge(s => Math.max(s.a, s.c), s => Math.max(s.b, s.d), 'lcm').show(s => two(s) && s.gcd !== s.lcm);

      range(6).forEach(i => fig.label([i, -HALF], s => `${s.p}^{${i}}`, { prefer: 's', r: 9, pin: true, hue: 'muted' }));
      range(4).forEach(j => fig.label([-HALF, j], s => `${s.q}^{${j}}`, { prefer: 'w', r: 9, pin: true, hue: 'muted' }));
      fig.handle({
        at: s => [s.a + 0.5, s.b], snap: q => q, step: 1, hue: 'cobalt', name: 'Largest divisor of n', to: p => ({ a: clamp(Math.round(p[0] - 0.5), 0, 5), b: clamp(Math.round(p[1]), 0, 3) }), valueText: s => `n is ${s.n} with ${s.count} divisors`
      });
      fig.handle({
        at: s => [s.c, s.d + 0.5], snap: q => q, step: 1, hue: 'persimmon', name: 'Largest divisor of m', to: p => ({ c: clamp(Math.round(p[0]), 0, 5), d: clamp(Math.round(p[1] - 0.5), 0, 3) }), show: two, valueText: s => `m is ${s.m}`
      });
    }
  });

  /* ---------- The number line wraps into a clock ---------- */
  const LINE_END = 36;
  const DIAL = 2.95;
  W.register({
    id: 'numbers.clock',
    title: 'Wrap the line into a clock',
    tags: ['numbers', 'modular-arithmetic', 'remainders'],
    params: {
      m: { default: 12, min: 2, max: 16, step: 1, discrete: true, label: 'Hours on the clock' },
      a: { default: 9, min: 0, max: LINE_END, step: 1, label: 'First number' },
      b: { default: 5, min: 1, max: LINE_END, step: 1, label: 'Second number' },
      sum: { default: true, label: 'Add a second number' },
      wrap: { default: 1, min: 0, max: 1, label: 'Wrapped' }
    },
    view: w => (w < 480 ? { x: [-4.75, 4.75], y: [-4.6, 4.75] } : { x: [-7, 7], y: [-4.6, 4.75] }), equal: true, maxHeight: 440, pad: 6,
    derive(s) {
      const total = Math.min(LINE_END, s.a + (s.sum ? s.b : 0));
      const t = Math.round(total);
      return { total: t, residue: t % s.m, turns: Math.floor(t / s.m) };
    },
    controls: [
      { type: 'segmented', key: 'wrap', label: 'Shape', hideLabel: true, options: [{ value: 0, label: 'Line' }, { value: 1, label: 'Clock' }], animate: { stiffness: 34, damping: 12.5 } },
      { type: 'stepper', key: 'm', label: 'Hours' }
    ],
    readout: [
      { label: 'Turns and remainder', value: s => String.raw`$${s.total} = ${s.turns} \cdot ${s.m} + ${s.residue}$` },
      { label: 'On the clock', value: s => String.raw`$${s.sum ? `${tn(s.a, 0)} + ${tn(s.b, 0)}` : tn(s.a, 0)} \equiv ${s.residue} \pmod{${s.m}}$` }
    ],
    describe: s => (s.wrap > 0.5
      ? `A clock with ${s.m} hours, from 0 to ${s.m - 1}. A line of length ${s.total} winds around it ${s.turns} full times and stops at ${s.residue}.`
      : `A straight number line from 0 to ${LINE_END}. The path ends at ${s.total}. Dots mark every number with the same remainder ${s.residue} after division by ${s.m}.`),
    goals: {
      zero: { solution: s => { const a = (s.m - (s.b % s.m)) % s.m; return a + s.b <= LINE_END ? { a, sum: true } : { a: s.m - 2, b: 2, sum: true }; }, prompt: 'Stop exactly at the top after at least one full turn.', check: s => s.residue === 0 && s.total > 0 },
      'land-on-four': { solution: s => (s.a + (s.sum ? s.b : 0) === 14 ? { m: 10 } : { m: 10, a: 9, b: 5, sum: true }), prompt: 'Change the clock so that 14 stops at 4.', check: s => s.total === 14 && s.residue === 4 },
      unrolled: { solution: { wrap: 0 }, prompt: 'Straighten the clock into a line.', goal: { state: 'wrap', between: [0, 0.02] } },
      'three-turns': { solution: s => { const total = Math.min(LINE_END, s.a + (s.sum ? s.b : 0)); const fits = range(15).map(i => i + 2).filter(m => Math.floor(total / m) === 3); return fits.length ? { m: fits[Math.floor(fits.length / 2)] } : { m: 4, a: 9, b: 5, sum: true }; }, prompt: 'Wind the line around the clock three full times.', check: s => s.turns === 3 }
    },
    build(fig) {
      const flat = s => 1 - s.wrap;
      const reach = () => Math.min(-fig.bounds.x[0], fig.bounds.x[1]) - 0.5;
      const length = s => lerp(LINE_END, s.total, phase(s.wrap, 0.25, 1));
      /* Bending keeps the arc length: the curvature grows from zero to that of the dial. */
      const FULL = DIAL + 0.45;
      const curve = (u, bend) => (bend < 1e-5 ? [u, 0] : [Math.sin(bend * u) / bend, (Math.cos(bend * u) - 1) / bend]);
      /* While the line bends, it stays centered and inside the frame; at the end it settles on the dial. */
      let fitted = { key: '' };
      const fitting = s => {
        const key = `${s.wrap} ${s.m} ${s.total} ${fig.width}`;
        if (fitted.key === key) return fitted;
        const t = s.wrap;
        const bend = t * 2 * Math.PI / s.m;
        const xs = [];
        const ys = [];
        for (let i = 0; i <= 80; i++) { const q = curve(length(s) * i / 80, bend); xs.push(q[0]); ys.push(q[1]); }
        const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        const wish = Math.exp(lerp(Math.log(2 * reach() / LINE_END), Math.log(2 * Math.PI * FULL / s.m), t));
        const size = t > 0.999 ? wish : Math.min(wish, 2 * reach() / Math.max(1e-6, x1 - x0), 7.4 / Math.max(1e-6, y1 - y0));
        const dock = phase(t, 0.7, 1);
        fitted = { key, bend, size, start: [lerp(-size * (x0 + x1) / 2, 0, dock), lerp(-size * (y0 + y1) / 2, FULL, dock)] };
        return fitted;
      };
      const place = (u, s) => {
        const t = s.wrap;
        const { bend, size, start } = fitting(s);
        const layer = Math.min(0.36, 1.15 / Math.max(1, s.total / s.m)) * u / s.m * t;
        const [sin, cos] = [Math.sin(bend * u), Math.cos(bend * u)];
        const [x, y] = curve(u, bend);
        return [start[0] + size * x + layer * sin, start[1] + size * y + layer * cos];
      };
      const thick = s => Math.min(9, lerp(9, fig.unit * Math.min(0.36, 1.15 / Math.max(1, s.total / s.m)) * 0.72, s.wrap));

      /* The dial */
      const dial = s => phase(s.wrap, 0.55, 1);
      fig.circle([0, 0], DIAL, { fill: 'paper', stroke: 'ink', width: 2.5, opacity: dial, layer: 'fill', show: s => dial(s) > 0 });
      fig.custom(ctx => {
        const { state: s } = ctx;
        const c = ctx.px([0, 0]);
        const out = [];
        const m = Math.round(s.m);
        for (let k = 0; k < m; k++) {
          const a = Math.PI / 2 - 2 * Math.PI * k / m;
          const at = r => [c[0] + Math.cos(a) * ctx.len(r), c[1] - Math.sin(a) * ctx.len(r)];
          const here = k === fig.target.residue;
          const p = at(DIAL - (ctx.narrow ? 0.62 : 0.52));
          out.push(line(ctx, at(DIAL), at(DIAL - 0.16), { stroke: 'ink', width: 2.5 }));
          if (here) out.push(ctx.el('circle', { cx: p[0], cy: p[1], r: ctx.narrow ? 13 : 16, hue: 'teal', fill: 'solid', stroke: 'none' }));
          out.push(print(ctx, p[0], p[1], String(k), { fill: here ? 'paper' : 'ink' }));
        }
        const end = 2 * Math.PI * (s.a + (s.sum ? s.b : 0)) / s.m;
        const tip = [c[0] + Math.sin(end) * ctx.len(1.65), c[1] - Math.cos(end) * ctx.len(1.65)];
        out.push(line(ctx, c, tip, { stroke: 'ink', width: 5 }), ctx.el('circle', { cx: c[0], cy: c[1], r: 7, fill: 'ink', stroke: 'none' }));
        return out;
      }, { opacity: dial, show: s => dial(s) > 0 });

      /* The line itself */
      const stretch = (from, to, look) => fig.parametric((u, s) => place(u, s), s => [from(s), Math.max(from(s), to(s))], Object.assign({ samples: 260, clip: false, width: thick }, look));
      stretch(s => s.a + (s.sum ? s.b : 0), length, { stroke: 'grid', layer: 'grid', show: s => length(s) > s.total + 0.02 });
      stretch(() => 0, s => s.a, { hue: 'cobalt', show: s => s.a > 0, key: true });
      stretch(s => s.a, s => Math.min(LINE_END, s.a + s.b), { hue: 'persimmon', show: s => s.sum, key: true });
      /* Numbers with the same remainder: spread along the line, stacked on one ray of the clock */
      fig.dots(s => {
        const out = [];
        const r = Math.max(2.4, thick(s) * 0.62);
        for (let u = s.residue; u <= length(s) + 1e-6; u += s.m) { const p = place(u, s); out.push({ x: p[0], y: p[1], r: r + 1.5, hue: 'teal', stroke: 'paper' }); }
        return out;
      }, { width: 2 });
      fig.custom(ctx => {
        const { state: s } = ctx;
        const out = [];
        const gap = 2 * reach() / LINE_END * ctx.unit * s.m;
        const every = Math.max(1, Math.ceil(22 / gap));
        for (let k = 0; k * s.m <= LINE_END; k++) {
          const [x, y] = ctx.px(place(k * s.m, s));
          out.push(line(ctx, [x, y - 13], [x, y + 13], { stroke: 'ink', width: 2 }));
          if (k % every === 0) out.push(print(ctx, x, y + 28, String(k * s.m), { class: ctx.narrow ? 'mf-num mf-num-sm' : 'mf-num' }));
        }
        return out;
      }, { opacity: s => 1 - phase(s.wrap, 0, 0.25), show: s => s.wrap < 0.25, layer: 'grid' });

      /* A drag along the dial keeps the number of turns closest to the present one. */
      const read = (p, s, now) => {
        if (s.wrap > 0.5) {
          const turn = (Math.PI / 2 - Math.atan2(p[1], p[0])) / (2 * Math.PI) * s.m;
          return Math.round(turn + Math.round((now - turn) / s.m) * s.m);
        }
        return Math.round((p[0] + reach()) / (2 * reach()) * LINE_END);
      };
      const still = s => s.wrap < 0.01 || s.wrap > 0.99;
      const steps = key => ({ key, snap: 1, step: 1, show: s => still(s) && (key === 'a' || s.sum) });
      fig.handle(Object.assign(steps('a'), {
        at: s => place(s.a, s), hue: 'cobalt', name: 'First number',
        to: (p, s) => ({ a: clamp(read(p, s, s.a), 0, LINE_END - (s.sum ? s.b : 0)) }), valueText: s => `${Math.round(s.a)}`
      }));
      fig.handle(Object.assign(steps('b'), {
        at: s => place(Math.min(LINE_END, s.a + s.b), s), hue: 'persimmon', name: 'Second number',
        to: (p, s) => ({ b: clamp(read(p, s, s.a + s.b), s.a + 1, LINE_END) - s.a }), valueText: s => `plus ${Math.round(s.b)}, ending at ${s.total}`
      }));
      fig.label(s => { const p = place(s.a / 2, s); return p; }, s => tn(s.a, 0), { hue: 'cobalt', prefer: 'n', r: 14, pin: true, size: 'lg', show: s => s.wrap < 0.01 && s.a > 2 });
      fig.label(s => { const p = place(s.a + s.b / 2, s); return p; }, s => tn(s.b, 0), { hue: 'persimmon', prefer: 'n', r: 14, pin: true, size: 'lg', show: s => s.wrap < 0.01 && s.sum && s.b > 2 });
    }
  });

  /* ---------- Dominoes and induction ---------- */
  const TILES = 7;
  const TILE_W = 0.34;
  const TILE_H = 1.75;
  const REST = Math.atan(1 / TILE_W);
  const TOUCH = Math.asin((1 - TILE_W) / TILE_H);
  /* Which tiles fall in the end. Tile k falls when a hand pushes it, or when the step reaches it. */
  function fallen(s) {
    const down = [false];
    for (let k = 1; k <= TILES; k++) {
      const step = down[k - 1] && s.broken !== k - 1 && (s.needs === 1 || (k > 2 && down[k - 2]));
      down.push(k <= s.bases || step);
    }
    return down.slice(1).filter(Boolean).length;
  }
  /* Lean of every tile at progress p, measured in tiles. A leaning tile rests on the next one: its upper corner
     touches the neighbor's face, which gives the angle in closed form. */
  function leans(s, count, p) {
    const angles = new Array(TILES + 1).fill(0);
    for (let k = count; k >= 1; k--) {
      const u = p - (k - 1);
      if (u <= 0) continue;
      const free = TOUCH * Math.pow(Math.min(1, u), 1.7);
      const alone = k === TILES || s.broken === k;
      if (u <= 1) angles[k - 1] = free;
      else if (alone) angles[k - 1] = lerp(TOUCH, Math.PI / 2, Math.pow(Math.min(1, (u - 1) / 0.8), 1.4));
      else if (k === count) angles[k - 1] = TOUCH;
      else { const f = angles[k]; angles[k - 1] = Math.min(REST, f + Math.asin(clamp((Math.cos(f) - TILE_W) / TILE_H, -1, 1))); }
    }
    return angles;
  }
  W.register({
    id: 'numbers.dominoes',
    title: 'Base case and step',
    tags: ['numbers', 'induction', 'proof', 'reasoning'],
    params: {
      bases: { default: 1, min: 0, max: 2, step: 1, discrete: true, label: 'Tiles pushed by hand' },
      needs: { default: 1, options: [1, 2], discrete: true, label: 'Earlier tiles needed by the step' },
      broken: { default: 0, min: 0, max: TILES - 1, step: 1, discrete: true, label: 'Gap after tile' },
      t: { default: 0, min: 0, max: 1, label: 'Progress of the fall' }
    },
    view: { x: [-1.35, 9.2], y: [-1.95, 2.35] }, equal: true, minHeight: 200, maxHeight: 380, pad: 10,
    derive: s => { const falls = fallen(s); return { falls, all: falls === TILES }; },
    controls: [
      { type: 'play', key: 't', label: 'Let go', duration: 3000 },
      { type: 'stepper', key: 'bases', label: 'Pushed by hand' },
      { type: 'segmented', key: 'needs', label: 'The step uses', options: [{ value: 1, label: 'the last tile' }, { value: 2, label: 'the last two' }] }
    ],
    readout: [
      { label: 'Base', value: s => (s.bases ? `tile${s.bases > 1 ? 's 1 and 2' : ' 1'}` : 'missing') },
      { label: 'Result', value: s => (s.t < 1 ? 'let go to see' : s.all ? 'every tile falls' : s.falls ? `stops after tile ${s.falls}` : 'no tile falls') }
    ],
    describe: s => `A row of dominoes. ${s.bases ? `${s.bases === 1 ? 'Tile 1 is' : 'Tiles 1 and 2 are'} pushed by hand.` : 'No tile is pushed.'} Each later tile falls when the ${s.needs === 1 ? 'tile' : 'two tiles'} before it fall. ${s.broken
      ? `A gap after tile ${s.broken} breaks the step.` : 'No step is missing.'} ${s.t < 1 ? 'The row has not finished falling.' : s.all ? 'All tiles have fallen.' : `${s.falls} tiles have fallen.`}`,
    goals: {
      'all-fall': { solution: s => ({ t: 1, broken: 0, bases: s.needs }), prompt: 'Make the whole row fall.', check: s => s.all && s.t >= 0.99 },
      'no-base': { solution: { t: 1, bases: 0, broken: 0 }, prompt: 'Keep every step, and still let no tile fall.', check: s => s.falls === 0 && s.broken === 0 && s.t >= 0.99 },
      'stop-at-four': { solution: s => ({ t: 1, broken: 4, bases: s.needs }), prompt: 'Break one step so that exactly four tiles fall.', check: s => s.falls === 4 && s.t >= 0.99 },
      'two-bases': { solution: { t: 1, needs: 2, bases: 2, broken: 0 }, prompt: 'The step now needs the last two tiles. Make the whole row fall.', check: s => s.needs === 2 && s.all && s.t >= 0.99 }
    },
    build(fig) {
      const GAP = 1.15;
      const xs = fig.follow(s => range(TILES).map(i => i + (s.broken && i >= s.broken ? GAP : 0)), 'glide');
      const setup = s => `${s.bases} ${s.needs} ${s.broken}`;
      let before = setup(fig.target);
      /* A new arrangement stands the row up again. "Show me" sets the arrangement and the fall together, so it is left alone. */
      fig.on('change', (s, info = {}) => { if (setup(s) !== before) { before = setup(s); if (s.t > 0 && info.source === 'learner') fig.set({ t: 0 }, { source: 'learner' }); } });
      const progress = s => s.t * (TILES + 1);
      const angles = s => leans(s, s.falls, progress(s));

      fig.segment([-1.3, 0], [9.15, 0], { stroke: 'ink', width: 3, layer: 'grid' });
      fig.custom(ctx => {
        const { state: s } = ctx;
        const lean = angles(s);
        const out = [];
        for (let k = 0; k < TILES; k++) {
          const pivot = [xs()[k] + TILE_W / 2, 0];
          const [sin, cos] = [Math.sin(lean[k]), Math.cos(lean[k])];
          const at = (x, y) => ctx.px([pivot[0] + x * cos + y * sin, pivot[1] - x * sin + y * cos]);
          const down = lean[k] > 0.02;
          const corners = [[-TILE_W, 0], [0, 0], [0, TILE_H], [-TILE_W, TILE_H]].map(q => at(q[0], q[1]).join(' '));
          out.push(ctx.el('path', { d: `M${corners.join('L')}Z`, hue: 'cobalt', fill: down ? 'solid' : 'paper', stroke: 'ink', width: 2.25 }));
          const paint = down ? 'paper' : 'ink';
          out.push(line(ctx, at(-TILE_W * 0.82, TILE_H / 2), at(-TILE_W * 0.18, TILE_H / 2), { stroke: paint, width: 1.75 }));
          [[-0.5, 0.75], [-0.5, k % 2 ? 0.32 : 0.25], ...(k % 2 ? [] : [[-0.5, 0.13]])].forEach(q => {
            const c = at(q[0] * TILE_W, q[1] * TILE_H + (q[1] === 0.25 ? 0.12 : 0));
            out.push(ctx.el('circle', { cx: c[0], cy: c[1], r: Math.max(1.6, ctx.len(0.055)), fill: paint, stroke: 'none' }));
          });
        }
        return out;
      }, { key: true });

      /* Hands on the base tiles */
      range(2).forEach(i => fig.vector(s => [xs()[i] - TILE_W / 2 - (i ? 0.58 : 1), TILE_H * 0.86], () => [xs()[i] - TILE_W / 2 - 0.06, TILE_H * 0.86],
        { hue: 'persimmon', width: 5, head: 14, show: s => i < s.bases, opacity: s => 1 - phase(progress(s), i + 0.1, i + 0.8) }));

      /* Numbers and the links of the step below the floor */
      fig.custom(ctx => {
        const { state: s } = ctx;
        const lean = angles(s);
        const out = [];
        const link = (i, j, depth, ok) => {
          const [a, b] = [ctx.px([xs()[i] + 0.1, -0.68]), ctx.px([xs()[j] - 0.1, -0.68])];
          const low = a[1] + ctx.len(depth);
          const live = ok && lean[j] > 0.02 && lean[i] > 0.02;
          const look = { hue: 'cobalt', stroke: live ? 'hue' : ok ? 'muted' : 'grid', width: live ? 3 : 2.25, dash: ok ? null : '3 6' };
          out.push(ctx.el('path', Object.assign({ d: `M${a[0]} ${a[1]}C${a[0]} ${low} ${b[0]} ${low} ${b[0]} ${b[1] + 1}` }, look)));
          if (ok) out.push(ctx.el('path', Object.assign({ d: `M${b[0] - 4.5} ${b[1] + 6}L${b[0]} ${b[1]}L${b[0] + 4.5} ${b[1] + 6}` }, look)));
        };
        for (let k = 1; k < TILES; k++) {
          const ok = s.broken !== k;
          if (s.needs === 1) link(k - 1, k, 0.62, ok);
          else { if (k > 1) { link(k - 1, k, 0.42, ok); link(k - 2, k, 1.05, ok); } }
        }
        range(TILES).forEach(k => { const [x, y] = ctx.px([xs()[k], -0.36]); out.push(print(ctx, x, y, String(k + 1), { hue: 'cobalt', fill: lean[k] > 0.02 ? 'hue' : 'ink' })); });
        const [x, y] = ctx.px([xs()[TILES - 1] + 0.75, -0.36]);
        out.push(print(ctx, x, y, '…'));
        return out;
      });

      /* The gap marker waits at the right end until the learner drags it between two tiles. */
      const home = 8.75;
      fig.segment([0.5, -1.62], [home, -1.62], { stroke: 'grid', width: 4, layer: 'grid' });
      fig.dots(range(TILES - 1).map(i => [i + 1.5 - 1, -1.62]), { r: 3.5, fill: 'muted', layer: 'grid' });
      fig.handle({
        at: s => [s.broken ? s.broken - 0.5 : home, -1.62], axis: 'x', key: 'broken', snap: 1, step: 1, hue: 'rose', name: 'Gap in the row',
        to: p => { const k = Math.round(p[0] + 0.5); return { broken: k >= TILES ? 0 : clamp(k, 1, TILES - 1) }; },
        label: { tex: s => (s.broken ? 'gap' : 'no gap'), text: true, prefer: 'n', hue: 'rose', size: 'sm', priority: 0, optional: true, show: s => !s.broken },
        valueText: s => (s.broken ? `after tile ${s.broken}` : 'no gap')
      });
    }
  });

  /* ---------- Balance scale ---------- */
  const both = change => s => ({ la: s.la + (change.x || 0), ra: s.ra + (change.x || 0), lb: s.lb + (change.one || 0), rb: s.rb + (change.one || 0) });
  const inRange = (s, change) => { const q = both(change)(s); return Math.min(q.la, q.ra) >= -2 && Math.max(q.la, q.ra) <= 6 && Math.min(q.lb, q.rb) >= -8 && Math.max(q.lb, q.rb) <= 16; };
  W.register({
    id: 'algebra.balance',
    title: 'Do the same to both sides',
    tags: ['algebra', 'equations', 'linear'],
    params: {
      la: { default: 3, min: -2, max: 6, step: 1, discrete: true, label: 'x boxes on the left' },
      lb: { default: 2, min: -8, max: 16, step: 1, discrete: true, label: 'Weights on the left' },
      ra: { default: 1, min: -2, max: 6, step: 1, discrete: true, label: 'x boxes on the right' },
      rb: { default: 8, min: -8, max: 16, step: 1, discrete: true, label: 'Weights on the right' },
      x: { default: 3, min: -9, max: 9, discrete: true, label: 'Hidden value of x' }
    },
    view: { x: [-6.75, 6.75], y: [-0.15, 7.75] }, equal: true, maxHeight: 430, pad: 8,
    derive(s) {
      const [left, right] = [s.la * s.x + s.lb, s.ra * s.x + s.rb];
      const even = near(left, right, 1e-9);
      return {
        left, right, even, common: gcd(gcd(s.la, s.lb), gcd(s.ra, s.rb)),
        solved: even && ((s.la === 1 && s.lb === 0 && s.ra === 0) || (s.ra === 1 && s.rb === 0 && s.la === 0))
      };
    },
    controls: [
      { type: 'button', id: 'minus-one', label: 'Take 1 from each', set: both({ one: -1 }), disabled: s => !inRange(s, { one: -1 }) },
      { type: 'button', id: 'plus-one', label: 'Add 1 to each', set: both({ one: 1 }), disabled: s => !inRange(s, { one: 1 }) },
      { type: 'button', id: 'minus-x', label: 'Take $x$ from each', set: both({ x: -1 }), disabled: s => !inRange(s, { x: -1 }) },
      { type: 'button', id: 'divide', label: 'Keep one equal share', disabled: s => s.common < 2, set: s => (s.common < 2 ? {} : { la: s.la / s.common, lb: s.lb / s.common, ra: s.ra / s.common, rb: s.rb / s.common }) }
    ],
    readout: [{ label: 'Scale', value: s => (s.solved ? `solved, x is ${format(s.x)}` : s.even ? 'balanced' : s.left > s.right ? 'left side is heavier' : 'right side is heavier') }],
    describe: s => `A balance scale. The left side holds ${scaleWords(s.la, s.lb)}. The right side holds ${scaleWords(s.ra, s.rb)}. ${s.even ? 'The scale is level.' : `The ${s.left > s.right ? 'left' : 'right'} side is heavier.`}`,
    goals: {
      solved: { solution: s => ({ la: 1, lb: 0, ra: 0, rb: s.x }), prompt: 'Get a single $x$ box alone on one side and keep the scale level.', check: s => s.solved },
      'one-kind': { solution: s => { const [la, ra] = [s.la - Math.min(s.la, s.ra), s.ra - Math.min(s.la, s.ra)]; return s.even && s.la !== s.ra && Math.max(la, ra) <= 6 ? { la, ra } : { la: 1, lb: 0, ra: 0, rb: s.x }; }, prompt: 'Keep the scale level and leave $x$ boxes on one side only.', check: s => s.even && (s.la === 0) !== (s.ra === 0) },
      tilt: { solution: s => (s.even ? { lb: s.lb < 16 ? s.lb + 1 : s.lb - 1 } : {}), prompt: 'Break the balance: change only one side.', check: s => !s.even }
    },
    build(fig) {
      const ARM = 3.75;
      const PIVOT = [0, 1.55];
      const PLATE = 2.62;
      const tilt = fig.follow(s => 0.17 * Math.tanh((s.right - s.left) / 5), { stiffness: 55, damping: 6.5 });
      /* A Roberval scale: the arm turns and the plates stay level. */
      const plate = side => { const a = tilt(); return [side * ARM * Math.cos(a), PIVOT[1] - side * ARM * Math.sin(a) + 0.62]; };
      const pop = { stiffness: 260, damping: 21 };
      const amounts = { [-1]: { x: fig.follow(s => s.la, pop), one: fig.follow(s => s.lb, pop) }, 1: { x: fig.follow(s => s.ra, pop), one: fig.follow(s => s.rb, pop) } };
      const solved = fig.follow(s => (s.solved ? 1 : 0), 'pop');

      fig.custom(ctx => {
        const [px, py] = ctx.px(PIVOT);
        const foot = ctx.px([0, 0])[1];
        const half = ctx.len(0.95);
        return [
          line(ctx, ctx.px([-6.6, 0]), ctx.px([6.6, 0]), { stroke: 'grid', width: 4 }),
          ctx.el('path', { d: `M${px} ${py}L${px - half} ${foot}H${px + half}Z`, fill: 'ink', stroke: 'ink', width: 4 })
        ];
      }, { layer: 'grid' });
      fig.custom(ctx => {
        const out = [];
        const ends = [-1, 1].map(side => { const p = plate(side); return [side, p, ctx.px([p[0], p[1] - 0.62])]; });
        out.push(line(ctx, ends[0][2], ends[1][2], { stroke: 'ink', width: 9 }), line(ctx, ends[0][2], ends[1][2], { hue: 'marigold', stroke: 'hue', width: 4.5 }));
        ends.forEach(([, p, low]) => {
          const top = ctx.px(p);
          out.push(line(ctx, low, top, { stroke: 'ink', width: 6 }), line(ctx, ctx.px([p[0] - PLATE, p[1]]), ctx.px([p[0] + PLATE, p[1]]), { stroke: 'ink', width: 7 }));
          out.push(ctx.el('circle', { cx: low[0], cy: low[1], r: 6, hue: 'marigold', fill: 'solid', stroke: 'ink', width: 2.25 }));
        });
        const c = ctx.px(PIVOT);
        out.push(ctx.el('circle', { cx: c[0], cy: c[1], r: 9, hue: 'marigold', fill: 'solid', stroke: 'ink', width: 2.5 }));
        return out;
      });

      const BOX = 1.12;
      const UNIT = 0.6;
      /* A box rises into place; a balloon pulls its string from the plate. */
      const strings = [];
      const balloon = (ctx, at, from, size, hue, text) => {
        const [x, y] = ctx.px(at);
        const [fx, fy] = ctx.px(from);
        const r = ctx.len(size);
        strings.push(ctx.el('path', { d: `M${fx} ${fy}Q${fx} ${(fy + y) / 2} ${x} ${y + r * 1.2}`, stroke: 'muted', width: 1.75 }));
        return [
          ctx.el('path', { d: `M${x} ${y + r * 1.08}l${-r * 0.2} ${r * 0.26}h${r * 0.4}Z`, hue, fill: 'solid', stroke: 'ink', width: 1.5 }),
          ctx.el('ellipse', { cx: x, cy: y, rx: r * 0.92, ry: r * 1.1, hue, fill: 'solid', stroke: 'ink', width: 2 }),
          text && r > 11 ? print(ctx, x, y - 0.5, text, { fill: 'paper', class: r > 15 ? 'mf-num' : 'mf-num mf-num-sm' }) : null
        ];
      };
      const load = side => ctx => {
        const [cx, y0] = plate(side);
        const y = y0 + 0.07;
        const { x, one } = amounts[side];
        const out = [];
        strings.length = 0;
        const wide = Math.max(1, Math.ceil(Math.max(0, one() - 0.02) / 3) > 3 ? 4 : 3);
        const left = cx - 2.42;
        const right = cx + 2.42;
        for (let i = 0; i < Math.ceil(x() - 0.02); i++) {
          const u = clamp(x() - i, 0, 1);
          const at = [left + (i % 2 + 0.5) * (BOX + 0.08), y + (Math.floor(i / 2) + 0.5) * (BOX + 0.03) + (1 - u) * 1.1];
          const [px, py] = ctx.px(at);
          const size = ctx.len(BOX) * lerp(0.5, 1, u);
          out.push(box(ctx, px, py, size, size, { hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2.25, round: 4, opacity: u }));
          const open = ctx.state.solved && solved() > 0.4;
          out.push(open
            ? print(ctx, px, py + 1, format(ctx.state.x), { fill: 'paper', opacity: u, style: `font-size: ${Math.round(size * 0.5)}px` })
            : print(ctx, px, py + size * 0.08, 'x', { fill: 'paper', opacity: u, style: `font-size: ${Math.round(size * 0.58)}px; font-style: italic` }));
        }
        for (let i = 0; i < Math.ceil(one() - 0.02); i++) {
          const u = clamp(one() - i, 0, 1);
          const at = [right - (i % wide + 0.5) * (UNIT + 0.04), y + (Math.floor(i / wide) + 0.5) * (UNIT + 0.02) + (1 - u) * 1.1];
          const [px, py] = ctx.px(at);
          const size = ctx.len(UNIT) * lerp(0.4, 1, u);
          out.push(box(ctx, px, py, size, size, { hue: 'persimmon', fill: 'solid', stroke: 'ink', width: 2, round: 3, opacity: u }));
          if (size > 19) out.push(print(ctx, px, py, '1', { fill: 'paper', opacity: u }));
        }
        for (let i = 0; i < Math.ceil(-x() - 0.02); i++) {
          const u = clamp(-x() - i, 0, 1);
          out.push(...balloon(ctx, [left + 0.65 + i * 1.25, y + 1.2 + 1.7 * u], [left + 1.1, y], 0.56 * u, 'cobalt', '−x'));
        }
        for (let i = 0; i < Math.ceil(-one() - 0.02); i++) {
          const u = clamp(-one() - i, 0, 1);
          const row = Math.floor(i / 4);
          out.push(...balloon(ctx, [right - 0.32 - (i % 4) * 0.74 - (row ? 0.3 : 0), y + 0.9 + (1.2 + row * 1.05) * u], [right - 1.3, y], 0.34 * u, 'teal', '−1'));
        }
        return strings.concat(out);
      };
      fig.custom(load(-1), { key: true });
      fig.custom(load(1), { key: true });

      const sign = s => (s.even ? '=' : s.left > s.right ? '>' : '<');
      fig.label([0, 7.15], s => `${poly([[s.la, 'x'], [s.lb, '']])} \\;${sign(s)}\\; ${poly([[s.ra, 'x'], [s.rb, '']])}`, { size: 'lg', prefer: 'c', pin: true, hue: s => (s.even ? 'ink' : 'persimmon') });

      /* Pressing one pan changes that side alone, and the scale answers. */
      [-1, 1].forEach(side => {
        const key = side < 0 ? 'lb' : 'rb';
        fig.rect(() => { const p = plate(side); return [p[0] - PLATE, p[1] - 0.5]; }, 2 * PLATE, 2.6, { fill: 0, stroke: false, layer: 'top', optional: true })
          .onPress((s, f) => f.set({ [key]: s[key] - 1 }, { source: 'learner' }), { label: `Take one weight off the ${side < 0 ? 'left' : 'right'} side only` });
      });
    }
  });
  function scaleWords(a, b) {
    const bits = [];
    if (a > 0) bits.push(`${a} x ${a === 1 ? 'box' : 'boxes'}`);
    if (a < 0) bits.push(`${-a} lifting x ${a === -1 ? 'balloon' : 'balloons'}`);
    if (b > 0) bits.push(`${b} unit ${b === 1 ? 'weight' : 'weights'}`);
    if (b < 0) bits.push(`${-b} lifting unit ${b === -1 ? 'balloon' : 'balloons'}`);
    return bits.join(' and ') || 'nothing';
  }

  /* ---------- Algebra tiles ---------- */
  W.register({
    id: 'algebra.tiles',
    title: 'Build a rectangle from tiles',
    tags: ['algebra', 'quadratics', 'factoring'],
    params: {
      mode: { default: 'factor', options: ['expand', 'factor'], label: 'Mode' },
      a: { default: 1, min: 0, max: 5, step: 1, label: 'Strips on the right' },
      b: { default: 5, min: 0, max: 5, step: 1, label: 'Strips on top' },
      c: { default: 8, min: 0, max: 25, step: 1, discrete: true, label: 'Unit tiles' },
      x: { default: 4, min: 3, max: 5, label: 'Length of x' }
    },
    view: { x: [0, 14.6], y: [0, 10.1] }, equal: true, maxHeight: 440, pad: { l: 36, r: 14, t: 16, b: 46 },
    derive(s) {
      const units = s.mode === 'expand' ? s.a * s.b : s.c;
      return { strips: s.a + s.b, units, missing: s.a * s.b - units, fits: near(s.a * s.b, units), isSquare: s.a === s.b && near(s.a * s.b, units) };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Task', hideLabel: true, options: [{ value: 'factor', label: 'Factor' }, { value: 'expand', label: 'Expand' }] },
      { type: 'stepper', key: 'c', label: 'Unit tiles', show: s => s.mode === 'factor' }
    ],
    readout: [
      { label: 'Tiles', value: s => `$${poly([[1, 'x^2'], [Math.round(s.strips), 'x'], [Math.round(s.units), '']])}$` },
      { label: 'Rectangle', value: s => {
        const gap = Math.round(s.missing);
        return s.fits ? `$${s.isSquare && s.a > 0 ? `(x + ${tn(s.a)})^2` : `${side1x(s.b)}${side1x(s.a)}`}$` : gap > 0 ? `${gap} unit ${gap === 1 ? 'tile' : 'tiles'} missing` : `${-gap} unit ${gap === -1 ? 'tile' : 'tiles'} left over`;
      } }
    ],
    describe: s => `One x squared tile, ${s.a} x strips on the right, ${s.b} x strips on top, and ${s.units} unit tiles. ${s.fits
      ? `They fill a rectangle x plus ${s.a} wide and x plus ${s.b} high.` : s.missing > 0 ? `The corner still needs ${s.missing} unit tiles.` : `${-s.missing} unit tiles do not fit into the corner.`}`,
    goals: {
      rectangle: { solution: s => { const a = range(6).find(i => { const b = s.a + s.b - i; return b >= 0 && b <= 5 && i * b === s.c; }); return a === undefined ? { mode: 'factor', c: s.a * s.b } : { mode: 'factor', a, b: s.a + s.b - a }; }, prompt: 'Share the strips so that all tiles form one rectangle.', check: s => s.mode === 'factor' && s.fits },
      square: { solution: s => { const half = (s.a + s.b) / 2; const a = Number.isInteger(half) && half >= 1 && half <= 5 ? half : 3; return { mode: 'factor', a, b: a, c: a * a }; }, prompt: 'Complete the square: change the strips and the unit tiles until the shape is a square.', check: s => s.mode === 'factor' && s.isSquare && s.a > 0 },
      'expand-twelve': { solution: { mode: 'expand', a: 3, b: 4 }, prompt: 'Build $x^2 + 7x + 12$.', check: s => s.mode === 'expand' && s.strips === 7 && s.units === 12 }
    },
    build(fig) {
      const factor = s => s.mode === 'factor';
      const shift = fig.follow(s => (s.mode === 'expand' ? 2.6 : 0.2), 'glide');
      const at = (x, y) => [shift() + x, y];
      const right = fig.follow(s => s.a, 'glide');
      const top = fig.follow(s => s.b, 'glide');
      const strip = (u, i) => clamp(u - i, 0, 1);

      fig.rect(() => at(0, 0), s => s.x, s => s.x, { hue: 'cobalt', fill: 'solid', width: 2.25, key: true });
      fig.tiles(s => range(5).map(i => { const u = strip(right(), i); const p = at(s.x + i + u / 2, s.x / 2); return { x: p[0], y: p[1], w: u, h: s.x, hue: 'teal' }; }), { key: true, width: 2.25 });
      fig.tiles(s => range(5).map(i => { const u = strip(top(), i); const p = at(s.x / 2, s.x + i + u / 2); return { x: p[0], y: p[1], w: s.x, h: u, hue: 'teal' }; }), { key: true, width: 2.25 });
      /* Cells of the corner that still wait for a unit tile */
      fig.tiles(s => {
        const t = fig.target;
        return range(Math.max(0, t.a * t.b - t.units)).map(k => { const i = t.units + k; const p = at(s.x + i % t.a + 0.5, s.x + Math.floor(i / t.a) + 0.5); return { x: p[0], y: p[1], w: 0.92, hue: 'rose', fill: 'none', stroke: 'hue' }; });
      }, { dash: '4 4', width: 1.75, optional: true, show: factor });
      const units = fig.follow(s => [].concat(...range(25).map(i => {
        const fit = s.a * s.b;
        if (i < fit && s.a > 0) return [s.x + i % s.a + 0.5, s.x + Math.floor(i / s.a) + 0.5];
        const k = i - fit;
        return [11.35 + (k % 3) * 1.06, 0.55 + Math.floor(k / 3) * 1.06];
      })), { stiffness: 170, damping: 22 });
      const count = fig.follow(s => s.units, 'pop');
      fig.tiles(s => range(25).map(i => {
        const loose = factor(s) && i >= fig.target.a * fig.target.b;
        const p = at(units()[2 * i], units()[2 * i + 1]);
        return { x: p[0], y: p[1], w: (loose ? 0.86 : 1) * clamp(count() - i, 0, 1), hue: 'marigold' };
      }), { key: true, width: 2 });

      fig.label(s => at(s.x / 2, s.x / 2), 'x^2', { hue: 'paper', prefer: 'c', pin: true, size: 'lg' });
      fig.measure(s => at(s.x, 0), () => at(0, 0), 'x', { offset: 9 });
      fig.measure(s => at(s.x + s.a, 0), s => at(s.x, 0), s => tn(s.a), { offset: 9, show: s => s.a >= 1 });
      fig.measure(() => at(0, 0), s => at(0, s.x), 'x', { offset: 9 });
      fig.measure(s => at(0, s.x), s => at(0, s.x + s.b), s => tn(s.b), { offset: 9, show: s => s.b >= 1 });

      fig.handle({
        at: s => at(s.x + s.a, s.x * 0.5), axis: 'x', snap: 1, hue: 'teal', name: 'Strips on the right',
        to: (p, s) => {
          const total = s.a + s.b;
          const a = clamp(Math.round(p[0] - shift.goal() - s.x), factor(s) ? Math.max(0, total - 5) : 0, factor(s) ? Math.min(5, total) : 5);
          return factor(s) ? { a, b: total - a } : { a };
        }, valueText: s => `${s.a} on the right, ${s.b} on top`
      });
      fig.handle({
        at: s => at(s.x * 0.5, s.x + s.b), axis: 'y', snap: 1, hue: 'teal', name: 'Strips on top',
        to: (p, s) => {
          const total = s.a + s.b;
          const b = clamp(Math.round(p[1] - s.x), factor(s) ? Math.max(0, total - 5) : 0, factor(s) ? Math.min(5, total) : 5);
          return factor(s) ? { b, a: total - b } : { b };
        }, valueText: s => `${s.b} on top, ${s.a} on the right`
      });
      fig.handle({ at: s => at(s.x, s.x), to: p => ({ x: (p[0] - shift.goal() + p[1]) / 2 }), key: 'x', step: 0.2, hue: 'cobalt', name: 'Length of x', valueText: s => `x drawn as ${format(s.x)}` });
    }
  });
  function side1x(v) { return v > 0 ? `(x + ${tn(v)})` : 'x'; }

  /* ---------- Two lines and their shared point ---------- */
  const REACH = 2;
  W.register({
    id: 'algebra.lines-system',
    title: 'Where two lines meet',
    tags: ['algebra', 'linear', 'systems'],
    params: {
      m1: { default: 1, min: -4, max: 4, step: 0.25, label: 'Slope of the first line' }, b1: { default: -2, min: -6, max: 6, step: 0.5, label: 'Intercept of the first line' },
      m2: { default: -0.5, min: -4, max: 4, step: 0.25, label: 'Slope of the second line' }, b2: { default: 2.5, min: -6, max: 6, step: 0.5, label: 'Intercept of the second line' }
    },
    view: { x: [-6, 6], y: [-4.5, 4.5] }, equal: true, maxHeight: 430,
    derive(s) {
      const parallel = near(s.m1, s.m2, 1e-9);
      const same = parallel && near(s.b1, s.b2, 1e-9);
      const x = parallel ? null : (s.b2 - s.b1) / (s.m1 - s.m2);
      return { kind: same ? 'same' : parallel ? 'parallel' : 'one', sx: x, sy: parallel ? null : s.m1 * x + s.b1 };
    },
    readout: [
      { label: 'First', hue: 'cobalt', value: s => `$y = ${lineTex(s.m1, s.b1)}$` },
      { label: 'Second', hue: 'persimmon', value: s => `$y = ${lineTex(s.m2, s.b2)}$` },
      { label: 'Shared', value: s => (s.kind === 'one' ? `$(${tn(s.sx)}, ${tn(s.sy)})$` : s.kind === 'same' ? 'every point of the line' : 'no point') }
    ],
    describe: s => `Two lines. The first has slope ${format(s.m1)} and intercept ${format(s.b1)}, the second slope ${format(s.m2)} and intercept ${format(s.b2)}. ${s.kind === 'one'
      ? `They meet at x ${format(s.sx)}, y ${format(s.sy)}.` : s.kind === 'same' ? 'They are the same line.' : 'They are parallel and never meet.'}`,
    goals: {
      meet: { solution: s => { const m2 = s.m1 === s.m2 ? (s.m1 === -0.5 ? 1 : -0.5) : s.m2; return { m2, b1: 2 - s.m1, b2: 2 - m2 }; }, prompt: 'Make the lines meet at $(1, 2)$.', check: s => s.kind === 'one' && near(s.sx, 1, 0.02) && near(s.sy, 2, 0.02) },
      parallel: { solution: s => ({ m2: s.m1, b2: Math.abs(s.b2 - s.b1) >= 1 ? s.b2 : s.b1 > 0 ? s.b1 - 3 : s.b1 + 3 }), prompt: 'Make a system with no solution.', check: s => s.kind === 'parallel' },
      same: { solution: s => ({ m2: s.m1, b2: s.b1 }), prompt: 'Make a system with infinitely many solutions.', check: s => s.kind === 'same' }
    },
    build(fig) {
      fig.grid({ step: 1 });
      fig.axes({ xLabel: 'x', yLabel: 'y' });
      const f = (k, x, s) => s[`m${k}`] * x + s[`b${k}`];
      const meets = s => s.kind === 'one' && s.sx > fig.bounds.x[0] && s.sx < fig.bounds.x[1] && s.sy > fig.bounds.y[0] && s.sy < fig.bounds.y[1];
      fig.curve((x, s) => f(1, x, s), { hue: 'cobalt', width: 4, key: true });
      fig.curve((x, s) => f(2, x, s), { hue: 'persimmon', width: 4, key: true, dash: s => (s.kind === 'same' ? '14 14' : null) });
      fig.segment(s => [s.sx, 0], s => [s.sx, s.sy], { stroke: 'ink', width: 2, dash: '2 6', show: meets });
      fig.segment(s => [0, s.sy], s => [s.sx, s.sy], { stroke: 'ink', width: 2, dash: '2 6', show: meets });
      fig.point(s => [s.sx || 0, s.sy || 0], { r: 8, hue: 'ink', fill: 'ink', stroke: 'paper', width: 3, show: meets, key: true });

      /* Each line has two knobs: the intercept slides it, the second one turns it about the intercept.
         A knob whose home lies above or below the plot slides along its line to the nearest visible place. */
      const EDGE = 4.4;
      const reach = k => (k === 1 ? REACH : -REACH);
      const seek = (k, s) => {
        const [m, b] = [s[`m${k}`], s[`b${k}`]];
        const ends = near(m, 0, 1e-6) ? (Math.abs(b) <= EDGE ? [-5.5, 5.5] : null) : [(-EDGE - b) / m, (EDGE - b) / m].sort((p, q) => p - q);
        if (!ends || ends[1] < -5.5 || ends[0] > 5.5) return null;
        const to = x => clamp(x, Math.max(-5.5, ends[0]), Math.min(5.5, ends[1]));
        const x = to(reach(k));
        return Math.abs(x) < 0.7 ? to(-reach(k)) : x;
      };
      const held = [null, null, null];
      const turnAt = (k, s) => (held[k] === null ? seek(k, s) : held[k]);
      const interceptAt = (k, s) => clamp(s[`b${k}`], -EDGE, EDGE);
      [1, 2].forEach(k => {
        const [m, b] = [`m${k}`, `b${k}`];
        const hue = k === 1 ? 'cobalt' : 'persimmon';
        const word = k === 1 ? 'first' : 'second';
        const turn = fig.handle({
          at: s => { const x = turnAt(k, s); return x === null ? [reach(k), clamp(f(k, reach(k), s), -EDGE, EDGE)] : [x, f(k, x, s)]; },
          axis: 'y', snap: 0.5, hue, name: `Slope of the ${word} line`, show: s => turnAt(k, s) !== null,
          to: (p, s) => {
            const x = turnAt(k, s);
            if (x === null) return {};
            const drag = turn.el.classList.contains('mf-grab');
            held[k] = drag ? x : null;
            const want = (clamp(p[1], -4, 4) - s[b]) / x;
            const next = round(want, 0.25);
            /* Far from the axis one key press asks for less than one step of the slope. It still moves one step. */
            return { [m]: !drag && near(next, s[m], 1e-9) && Math.abs(want - next) > 0.02 ? next + 0.25 * Math.sign(want - next) : next };
          },
          release: () => { held[k] = null; return {}; },
          valueText: s => `slope ${format(s[m])}`
        });
        fig.handle({
          at: s => [0, interceptAt(k, s)], axis: 'y', snap: 0.5, hue, name: `Intercept of the ${word} line`, valueText: s => `intercept ${format(s[b])}`,
          /* An intercept beyond the plot stays there until the learner pulls its knob back in. */
          to: (p, s) => ({ [b]: Math.abs(s[b]) > 4 && Math.sign(s[b]) * (p[1] - interceptAt(k, s)) > 0 ? s[b] : clamp(p[1], -4, 4) })
        });
      });

      /* The coordinates of the crossing keep clear of both lines, every knob, and the axes. A small figure can lack a
         free place. Then the readout alone states the point. */
      const crossing = s => `(${tn(s.sx || 0)}, ${tn(s.sy || 0)})`;
      const CLASH = 300;
      const big = !fig.narrow;
      const em = big ? 24 : 19.2;
      const EMS = { '(': 0.4, ')': 0.4, '.': 0.28, ',': 0.45, ' ': 0, '-': 0.78 };
      const width = text => [...text].reduce((sum, c) => sum + (c in EMS ? EMS[c] : 0.5), 0) * em;
      const away = fig.follow(s => {
        if (!meets(s)) return [0, 0, 0];
        const at = fig.px([s.sx, s.sy]);
        const size = [width(crossing(s)) + 4, em * 1.1];
        const [ox, oy] = fig.px([0, 0]);
        const knobs = [1, 2].flatMap(k => { const x = turnAt(k, s); return [[0, interceptAt(k, s)]].concat(x === null ? [] : [[x, f(k, x, s)]]); }).map(q => fig.px(q));
        const slopes = [s.m1, s.m2].map(v => [v / Math.hypot(v, 1), 1 / Math.hypot(v, 1)]);
        return freeSpot(fig, at, size, [12, 70], (x, y) => {
          const lines = slopes.reduce((sum, [nx, ny]) => sum + Math.max(0, 5 + nx * size[0] / 2 * Math.sign(nx || 1) + ny * size[1] / 2 - Math.abs(nx * (x - at[0]) + ny * (y - at[1]))), 0);
          const grips = knobs.reduce((sum, q) => sum + intoCircle(x, y, size, q, 18), 0);
          /* The axes take their numbers along: a strip below the x-axis and one to the left of the y-axis. */
          const covers = (x0, x1, y0, y1) => x + size[0] / 2 > x0 && x - size[0] / 2 < x1 && y + size[1] / 2 > y0 && y - size[1] / 2 < y1;
          const axes = (covers(ox - 24, ox + 2, 0, fig.height) ? 40 : 0) + (covers(0, fig.width, oy - 2, oy + 18) ? 40 : 0);
          const guides = (covers(Math.min(ox, at[0]), Math.max(ox, at[0]), at[1] - 2, at[1] + 2) ? 25 : 0) + (covers(at[0] - 2, at[0] + 2, Math.min(oy, at[1]), Math.max(oy, at[1])) ? 25 : 0);
          const names = covers(ox, ox + 26, 0, 34) || covers(fig.width - 28, fig.width, oy - 28, oy);
          return (lines ? CLASH + lines * 8 : 0) + (grips ? CLASH + grips * 8 : 0) + (names ? CLASH : 0) + axes + guides;
        });
      }, 'snap');
      fig.label(s => { const q = fig.px([s.sx || 0, s.sy || 0]); const d = away(); return fig.world([q[0] + d[0], q[1] + d[1]]); }, crossing, { prefer: 'c', pin: true, halo: true, priority: 5, size: big ? 'lg' : undefined, hue: 'ink', show: s => meets(s) && away.goal()[2] < CLASH });
    }
  });

  /* ---------- Half-planes and a feasible region ---------- */
  /* Cuts a convex polygon with side * (y - m x - b) >= 0. */
  function cutHalf(points, m, b, side) {
    const value = p => side * (p[1] - m * p[0] - b);
    const out = [];
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      const [vp, vq] = [value(p), value(q)];
      if (vp >= -1e-9) out.push(p);
      if ((vp > 1e-9 && vq < -1e-9) || (vp < -1e-9 && vq > 1e-9)) { const t = vp / (vp - vq); out.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); }
    });
    return out;
  }
  /* The lines the figure starts with, for when the current ones leave no suitable point. */
  const HOME_PLANES = { n: 3, m1: 1, b1: 2, g1: -1, m2: -1, b2: 3, g2: -1, m3: 0, b3: -2, g3: 1 };
  /* The best test point on a half-step grid. A margin is positive on the allowed side of its line. */
  function testPoint(s, wanted, score) {
    let best = null;
    for (let tx = -6; tx <= 6; tx += 0.5) for (let ty = -4.5; ty <= 4.5; ty += 0.5) {
      const margins = halfRows(s).map(row => row.side * (ty - row.m * tx - row.b));
      if (!wanted(margins, tx)) continue;
      const value = score(margins) - 0.02 * Math.hypot(tx, ty);
      if (!best || value > best.value) best = { value, tx, ty };
    }
    return best && { tx: best.tx, ty: best.ty };
  }
  const FAR = 1e4;
  const HALF_HUES = ['cobalt', 'persimmon', 'teal'];
  const halfRows = s => range(s.n).map(i => ({ m: s[`m${i + 1}`], b: s[`b${i + 1}`], side: s[`g${i + 1}`] }));
  const holds = (row, x, y) => row.side * (y - row.m * x - row.b) >= -1e-9;
  function feasible(rows, size) {
    return rows.reduce((poly2, row) => cutHalf(poly2, row.m, row.b, row.side), [[-size, -size], [size, -size], [size, size], [-size, size]]);
  }
  const polygonArea = points => Math.abs(points.reduce((sum, p, i) => { const q = points[(i + 1) % points.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  W.register({
    id: 'algebra.half-planes',
    title: 'Every inequality cuts away a side',
    tags: ['algebra', 'inequalities', 'linear', 'optimization'],
    params: {
      n: { default: 3, min: 1, max: 3, step: 1, discrete: true, label: 'Inequalities' },
      m1: { default: 1, min: -4, max: 4, label: 'Slope 1' }, b1: { default: 2, min: -8, max: 8, label: 'Intercept 1' }, g1: { default: -1, options: [1, -1], discrete: true, label: 'Side 1' },
      m2: { default: -1, min: -4, max: 4, label: 'Slope 2' }, b2: { default: 3, min: -8, max: 8, label: 'Intercept 2' }, g2: { default: -1, options: [1, -1], discrete: true, label: 'Side 2' },
      m3: { default: 0, min: -4, max: 4, label: 'Slope 3' }, b3: { default: -2, min: -8, max: 8, label: 'Intercept 3' }, g3: { default: 1, options: [1, -1], discrete: true, label: 'Side 3' },
      active: { default: 1, min: 1, max: 3, step: 1, discrete: true, label: 'Line with knobs' },
      tx: { default: 3.5, min: -6, max: 6, label: 'Test point x' }, ty: { default: 2, min: -4.5, max: 4.5, label: 'Test point y' }
    },
    view: { x: [-6, 6], y: [-4.5, 4.5] }, equal: true, maxHeight: 430,
    derive(s) {
      const rows = halfRows(s);
      const region = feasible(rows, FAR);
      const met = rows.filter(row => holds(row, s.tx, s.ty)).length;
      const corners = region.filter(p => Math.max(Math.abs(p[0]), Math.abs(p[1])) < FAR - 1);
      const empty = !region.length;
      return { met, inside: met === s.n, empty, bounded: region.length > 2 && corners.length === region.length && polygonArea(region) > 1e-6, corners };
    },
    controls: [
      { type: 'segmented', key: 'active', label: 'Line', options: [{ value: 1, label: '1', hue: 'cobalt' }, { value: 2, label: '2', hue: 'persimmon' }, { value: 3, label: '3', hue: 'teal' }], show: s => s.n === 3 },
      { type: 'button', id: 'flip-side', label: 'Flip side', set: s => ({ [`g${s.active}`]: -s[`g${s.active}`] }) }
    ],
    readout: range(3).map(i => ({
      label: String(i + 1), hue: HALF_HUES[i], show: s => i < s.n,
      value: s => { const k = i + 1; const row = { m: s[`m${k}`], b: s[`b${k}`], side: s[`g${k}`] }; return `$y ${row.side > 0 ? '\\ge' : '\\le'} ${lineTex(row.m, row.b)}$ ${holds(row, s.tx, s.ty) ? '✓' : '✗'}`; }
    })),
    describe: s => `${s.n} inequalities cut the plane. ${s.empty ? 'No point satisfies all of them.' : `The remaining region is ${s.bounded ? 'bounded' : 'unbounded'} and has ${s.corners.length} corners.`} The test point at x ${format(s.tx)}, y ${format(s.ty)} satisfies ${s.met} of ${s.n}.`,
    goals: {
      inside: { solution: s => testPoint(s, m => m.every(v => v >= 0), m => Math.min(1.5, ...m)) || Object.assign({}, HOME_PLANES, { tx: 0, ty: 0 }), prompt: 'Move the test point so that it satisfies every inequality.', check: s => s.inside },
      corner: { solution: s => { const seen = s.corners.filter(p => Math.abs(p[0]) <= 6 && Math.abs(p[1]) <= 4.5).sort((p, q) => Math.hypot(...p) - Math.hypot(...q)); return seen.length ? { tx: seen[0][0], ty: seen[0][1] } : Object.assign({}, HOME_PLANES, { tx: 0.5, ty: 2.5 }); }, prompt: 'Place the test point on a corner of the region.', check: s => s.corners.some(p => Math.hypot(p[0] - s.tx, p[1] - s.ty) < 0.16) },
      empty: { solution: s => { const b2 = s.b1 - 3 * s.g1; const far = Math.abs(b2) > 8; return { n: Math.max(2, s.n), m2: s.m1, g2: -s.g1, b1: far ? s.b1 + 3 * s.g1 : s.b1, b2: far ? s.b1 : b2 }; }, prompt: 'Change the inequalities so that no point satisfies them all.', check: s => s.empty },
      'exactly-two': { solution: s => (s.n === 3 && testPoint(s, (m, x) => x <= -1 && m.filter(v => v >= 0).length === 2, m => Math.min(1.5, ...m.map(Math.abs)))) || Object.assign({}, HOME_PLANES, { tx: -4, ty: 1 }), prompt: 'Find a point that satisfies exactly two of the three inequalities.', check: s => s.n === 3 && s.met === 2 && s.tx < 0 }
    },
    build(fig) {
      fig.grid({ step: 1 });
      fig.axes({ xLabel: 'x', yLabel: 'y' });
      const present = i => s => i < s.n;
      range(3).forEach(i => {
        const k = i + 1;
        const cut = s => cutHalf([[-9, -9], [9, -9], [9, 9], [-9, 9]], s[`m${k}`], s[`b${k}`], -s[`g${k}`]);
        fig.polygon(s => { const q = cut(s); return q.length > 2 ? q : [[99, 99], [99.1, 99], [99, 99.1]]; }, { hue: 'muted', fill: 0.16, stroke: 'none', layer: 'fill', show: present(i) });
      });
      fig.polygon(s => { const q = feasible(halfRows(s), 9); return q.length > 2 ? q : [[99, 99], [99.1, 99], [99, 99.1]]; }, { hue: 'marigold', fill: 'soft', stroke: 'none', layer: 'back', key: true });
      range(3).forEach(i => {
        const k = i + 1;
        const chosen = s => s.active === k || s.n === 1;
        const f = (x, s) => s[`m${k}`] * x + s[`b${k}`];
        fig.curve(f, { hue: HALF_HUES[i], width: s => (chosen(s) ? 4.5 : 3), show: present(i) });
        /* Arrows point into the side that stays */
        fig.custom(ctx => {
          const { state: s } = ctx;
          const m = s[`m${k}`];
          const long = Math.hypot(1, m);
          const dir = [-m / long * s[`g${k}`], s[`g${k}`] / long];
          return [-4.4, -1.4, 1.6, 4.6].map(c => {
            const base = [c / long, c * m / long + s[`b${k}`]];
            if (Math.abs(base[0]) > 5.7 || Math.abs(base[1]) > 4.2) return null;
            const [a, b] = [ctx.px(base), ctx.px([base[0] + dir[0] * 0.55, base[1] + dir[1] * 0.55])];
            const [ux, uy] = [(b[0] - a[0]), (b[1] - a[1])];
            const n = Math.hypot(ux, uy) || 1;
            const [vx, vy] = [ux / n * 6, uy / n * 6];
            return ctx.el('path', { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}M${b[0] - vx - vy * 0.8} ${b[1] - vy + vx * 0.8}L${b[0]} ${b[1]}L${b[0] - vx + vy * 0.8} ${b[1] - vy - vx * 0.8}`, hue: HALF_HUES[i], stroke: 'hue', width: 2.5 });
          });
        }, { show: present(i) });
        const arm = REACH * (i === 1 ? -1 : 1);
        fig.handle({
          at: s => [0, s[`b${k}`]], axis: 'y', snap: 0.5, hue: HALF_HUES[i], name: `Move line ${k}`, show: s => present(i)(s) && chosen(s) && Math.abs(s[`b${k}`]) < 4.4,
          to: (p, s) => { const rise = s[`m${k}`] * arm; return { [`b${k}`]: clamp(p[1], Math.max(-4, -4 - rise), Math.min(4, 4 - rise)) }; }, valueText: s => `intercept ${format(s[`b${k}`])}`
        });
        fig.handle({
          at: s => [arm, f(arm, s)], axis: 'y', snap: 0.5, hue: HALF_HUES[i], name: `Turn line ${k}`,
          show: s => present(i)(s) && chosen(s) && Math.abs(f(arm, s)) < 4.4,
          to: (p, s) => ({ [`m${k}`]: (clamp(p[1], -4, 4) - s[`b${k}`]) / arm }), valueText: s => `slope ${format(s[`m${k}`])}`
        });
      });
      fig.dots(s => s.corners.filter(p => Math.abs(p[0]) < 6.2 && Math.abs(p[1]) < 4.7).map(p => ({ x: p[0], y: p[1] })), { r: 5, fill: 'ink', stroke: 'paper', width: 2 });
      fig.handle({ x: 'tx', y: 'ty', snap: 0.25, step: 0.25, hue: 'ink', name: 'Test point', valueText: s => `x ${format(s.tx)}, y ${format(s.ty)}, satisfies ${s.met} of ${s.n}`,
        label: { tex: s => (s.inside ? 'fits all' : `fits ${s.met} of ${s.n}`), text: true, hue: 'ink', prefer: 'ne', priority: 5 } });
    }
  });

  /* ---------- Parabola ---------- */
  W.register({
    id: 'algebra.parabola',
    title: 'One parabola, three formulas',
    tags: ['algebra', 'quadratics', 'functions'],
    params: {
      a: { default: 1, min: -3, max: 3, step: 0.25, label: 'Stretch' },
      h: { default: 1, min: -5, max: 5, step: 0.5, label: 'Vertex x' },
      k: { default: -4, min: -4.5, max: 5.5, step: 0.5, label: 'Vertex y' }
    },
    view: { x: [-6, 6], y: [-4.9, 5.9] }, equal: true, maxHeight: 440,
    derive(s) {
      const b = -2 * s.a * s.h;
      const c = s.a * s.h * s.h + s.k;
      const disc = -4 * s.a * s.k;
      const half = disc >= -1e-9 && s.a ? Math.sqrt(Math.max(0, disc)) / (2 * Math.abs(s.a)) : null;
      return { b, c, disc: near(disc, 0, 1e-9) ? 0 : disc, roots: half === null ? 0 : half < 1e-6 ? 1 : 2, r1: half === null ? null : s.h - half, r2: half === null ? null : s.h + half };
    },
    readout: [
      { label: 'Vertex form', hue: 'persimmon', value: s => `$y = ${front(s.a)}${s.h ? `(x ${plus(-s.h)})^2` : 'x^2'}${s.k ? ` ${plus(s.k)}` : ''}$` },
      { label: 'Factored form', hue: 'teal', value: s => (s.roots === 0 ? 'no real factors' : `$y ${whole(s.r1 * 8) && whole(s.r2 * 8) ? '=' : String.raw`\approx`} ${front(s.a)}${s.roots === 1 ? `${rootTex(s.r1)}^2` : `${rootTex(s.r1)}${rootTex(s.r2)}`}$`) },
      { label: 'Standard form', hue: 'cobalt', value: s => `$y = ${poly([[s.a, 'x^2'], [s.b, 'x'], [s.c, '']])}$` },
      { label: 'Discriminant', value: s => `${format(s.disc)}, ${s.roots === 2 ? 'two roots' : s.roots === 1 ? 'one root' : 'no real root'}` }
    ],
    describe: s => `A parabola that opens ${s.a > 0 ? 'up' : 'down'} with vertex at x ${format(s.h)}, y ${format(s.k)} and stretch ${format(s.a)}. ${s.roots === 2
      ? `It crosses the x axis at ${format(s.r1)} and ${format(s.r2)}.` : s.roots === 1 ? `It touches the x axis at ${format(s.h)}.` : 'It does not reach the x axis.'} The discriminant is ${format(s.disc)}.`,
    goals: {
      'one-root': { solution: { k: 0 }, prompt: 'Make the discriminant zero.', check: s => s.disc === 0 },
      'no-roots': { solution: s => ({ k: s.a < 0 ? -2 : 2 }), prompt: 'Lift the parabola off the $x$-axis.', check: s => s.roots === 0 },
      'opens-down': { solution: { a: -1, h: 1, k: 4 }, prompt: 'Make a parabola that opens down, with roots $-1$ and $3$.', check: s => s.a < 0 && s.roots === 2 && near(s.r1, -1, 0.03) && near(s.r2, 3, 0.03) },
      vertex: { solution: { h: -2, k: 3 }, prompt: 'Move the vertex to $(-2, 3)$.', check: s => near(s.h, -2, 0.02) && near(s.k, 3, 0.02) }
    },
    build(fig) {
      fig.grid({ step: 1 });
      fig.axes({ xLabel: 'x', yLabel: 'y' });
      const f = (x, s) => s.a * (x - s.h) * (x - s.h) + s.k;
      const two = s => s.roots === 2 && s.r2 - s.r1 > 1.4;
      const seen = s => two(s) && s.r1 > -6 && s.r2 < 6;
      fig.segment(s => [s.h, -5.4], s => [s.h, 6.4], { hue: 'persimmon', width: 2, dash: '3 7', layer: 'grid' });
      fig.area(f, 0, s => (two(s) ? [s.r1, s.r2] : [0, 0]), { hue: 'cobalt', fill: 0.1 });
      fig.curve(f, { hue: 'cobalt', width: 4.5, key: true });
      /* Roots sit half a width on either side of the axis of symmetry. */
      fig.measure(s => [s.h, 0], s => [s.r1 || 0, 0], '', { hue: 'teal', offset: s => (s.a > 0 ? 18 : -18), show: s => seen(s) && s.r2 - s.r1 > 2 });
      fig.measure(s => [s.r2 || 0, 0], s => [s.h, 0], '', { hue: 'teal', offset: s => (s.a > 0 ? 18 : -18), show: s => seen(s) && s.r2 - s.r1 > 2 });

      const side = s => (s.h > 3.9 ? -1 : 1);
      const root2 = (key, other) => fig.handle({
        at: s => [s[key] === null ? s.h : s[key], 0], axis: 'x', snap: 0.5, hue: 'teal', name: key === 'r1' ? 'Left root' : 'Right root', show: seen,
        to: (p, s) => {
          const wide = 2 * Math.sqrt((s.a > 0 ? 4.5 : 5.5) / Math.abs(s.a));
          const at = key === 'r1' ? clamp(p[0], Math.max(-5.5, s[other] - wide), s[other]) : clamp(p[0], s[other], Math.min(5.5, s[other] + wide));
          const reach = (at - s[other]) / 2;
          return { h: (at + s[other]) / 2, k: -s.a * reach * reach };
        },
        valueText: s => (s[key] === null ? 'none' : `x ${format(s[key])}`)
      });
      root2('r1', 'r2');
      root2('r2', 'r1');
      fig.handle({
        at: s => [s.h + side(s), s.k + s.a], axis: 'y', key: 'a', snap: 0.25, step: 0.25, hue: 'cobalt', name: 'Stretch', show: s => s.k + s.a < 5.7 && s.k + s.a > -4.8,
        to: (p, s) => { const a = round(p[1] - s.k, 0.25); return { a: a || (s.a > 0 ? 0.25 : -0.25) }; }, valueText: s => `a is ${format(s.a)}`
      });
      fig.handle({ x: 'h', y: 'k', snap: 0.5, hue: 'persimmon', name: 'Vertex', label: { tex: s => `(${tn(s.h)}, ${tn(s.k)})`, prefer: s => (s.a > 0 ? 's' : 'n'), hue: 'persimmon' }, valueText: s => `vertex x ${format(s.h)}, y ${format(s.k)}` });
    }
  });
  function front(a) { return near(a, 1) ? '' : near(a, -1) ? '-' : tn(a); }
  function rootTex(r) { return near(r, 0) ? 'x' : `(x ${plus(-r)})`; }

  /* ---------- Absolute value as a distance ---------- */
  W.register({
    id: 'algebra.absolute-distance',
    title: 'Absolute value measures distance',
    tags: ['algebra', 'absolute-value', 'inequalities'],
    params: {
      a: { default: 2, min: -6, max: 6, step: 0.5, label: 'Center' },
      b: { default: 3, min: -1, max: 5.5, step: 0.5, label: 'Distance limit' },
      x: { default: 4, min: -7.5, max: 7.5, step: 0.5, label: 'Test number' },
      mode: { default: 'less', options: ['less', 'greater'], label: 'Inequality' },
      closed: { default: false, label: 'Include the ends' },
      showTest: { default: true, label: 'Show the test number' }
    },
    view: { x: [-8, 8], y: [-2, 6.1] }, equal: true, minHeight: 250, maxHeight: 420, pad: 10,
    derive(s) {
      const distance = Math.abs(s.x - s.a);
      const equal = near(distance, s.b, 1e-9);
      const holdsHere = (equal && s.closed) || (!equal && (s.mode === 'less' ? distance < s.b : distance > s.b));
      return { distance, holds: holdsHere, low: s.a - s.b, high: s.a + s.b, empty: s.mode === 'less' && (s.b < 0 || (near(s.b, 0, 1e-9) && !s.closed)) };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Inequality', hideLabel: true, options: [{ value: 'less', label: 'Closer than' }, { value: 'greater', label: 'Farther than' }] },
      { type: 'toggle', key: 'closed', label: 'Include the ends' }
    ],
    readout: [
      { label: 'Inequality', value: s => `$${barTex(s.a)} ${relTex(s)} ${tn(s.b)}$` },
      { label: 'Solution', hue: 'teal', value: s => `$${absSolution(s)}$` },
      { label: 'Test', show: s => s.showTest, value: s => `$${barTex(s.a).replace('x', tn(s.x))} = ${tn(s.distance)}$ ${s.holds ? '✓' : '✗'}` }
    ],
    describe: s => `A number line with center ${format(s.a)} and distance limit ${format(s.b)}. ${s.showTest ? `The test number ${format(s.x)} is ${format(s.distance)} away from the center, so it ${s.holds ? 'satisfies' : 'does not satisfy'} the inequality. ` : ''}${s.empty ? 'No number satisfies it.' : ''}`,
    goals: {
      interval: { solution: { mode: 'less', closed: false, a: 2.5, b: 3.5 }, prompt: 'Make the solution $-1 < x < 6$.', check: s => s.mode === 'less' && !s.closed && near(s.low, -1, 1e-6) && near(s.high, 6, 1e-6) },
      boundary: { solution: s => { const b = s.b > 0 ? s.b : 2; return { b, x: s.a + b <= 7.5 ? s.a + b : s.a - b }; }, prompt: 'Place the test number exactly at the distance limit.', check: s => s.b > 0 && near(s.distance, s.b, 1e-6) },
      empty: { solution: { mode: 'less', b: -1 }, prompt: 'Find an inequality with no solution.', check: s => s.empty },
      outside: { solution: { mode: 'greater', closed: false, a: 1, b: 4 }, prompt: 'Keep only the numbers more than 4 away from 1.', check: s => s.mode === 'greater' && !s.closed && near(s.a, 1, 1e-6) && near(s.b, 4, 1e-6) }
    },
    build(fig) {
      const less = s => s.mode === 'less';
      const some = s => !s.empty;
      fig.axes({ y: false, step: 1 });
      /* The graph of the distance. The unit is equal on both axes, so height and distance have the same length. */
      fig.curve((x, s) => Math.abs(x - s.a), { hue: 'cobalt', width: 3.5 });
      fig.segment(s => [-8.4, s.b], s => [8.4, s.b], { hue: 'persimmon', width: 2.5, dash: '8 6' });
      fig.area((x, s) => s.b, (x, s) => Math.abs(x - s.a), s => (less(s) && s.b > 0 ? [s.low, s.high] : [0, 0]), { hue: 'cobalt', fill: 0.1 });

      const band = (from, to, show) => fig.segment(s => [from(s), 0], s => [to(s), 0], { hue: 'teal', width: 11, opacity: 0.85, show, key: true });
      band(s => s.low, s => s.high, s => less(s) && s.b > 0);
      band(() => fig.bounds.x[0], s => (s.b < 0 ? s.a : s.low), s => !less(s));
      band(s => (s.b < 0 ? s.a : s.high), () => fig.bounds.x[1], s => !less(s));
      ['low', 'high'].forEach(key => {
        fig.segment(s => [s[key], 0], s => [s[key], s.b], { hue: 'teal', width: 2, dash: '2 6', show: s => some(s) && s.b > 0 });
        fig.point(s => [s[key], 0], { r: 7.5, hue: 'teal', open: s => !s.closed, stroke: s => (s.closed ? 'paper' : 'hue'), width: s => (s.closed ? 2 : 3.5), show: s => s.b > 0 || (s.b === 0 && (s.closed || !less(s))) });
      });

      /* The test number: its height on the graph swings down onto the distance along the axis. */
      const far = s => s.showTest && s.distance > 0.2;
      const paint = s => (s.holds ? 'teal' : 'persimmon');
      fig.arc(s => [s.x, 0], s => s.distance, Math.PI / 2, s => (s.x >= s.a ? Math.PI : 0), { stroke: 'muted', width: 2, dash: '3 6', show: far });
      fig.segment(s => [s.x, 0], s => [s.x, s.distance], { hue: 'ink', width: 3.5, show: far });
      fig.segment(s => [s.x, 0], s => [s.a, 0], { hue: 'ink', width: 3.5, show: far, layer: 'front' });
      fig.point(s => [s.x, s.distance], { r: 6, hue: 'ink', show: far });
      fig.label(s => [s.x, Math.max(0.5, s.distance / 2)], s => tn(s.distance), { prefer: s => (s.x >= s.a ? 0 : Math.PI), r: 8, size: 'lg', hue: paint, show: far, priority: 4 });

      fig.segment(s => [s.a, 0], s => [s.a, -1.42], { hue: 'cobalt', width: 2.5, layer: 'grid' });
      fig.handle({ at: s => [s.a, -1.42], axis: 'x', key: 'a', snap: 0.5, step: 0.5, hue: 'cobalt', name: 'Center', to: p => ({ a: p[0] }), valueText: s => format(s.a), label: { tex: s => `${tn(s.a)}`, prefer: 'e', hue: 'cobalt' } });
      fig.handle({ at: s => [7.4, s.b], axis: 'y', key: 'b', snap: 0.5, step: 0.5, hue: 'persimmon', name: 'Distance limit', to: p => ({ b: p[1] }), valueText: s => format(s.b), label: { tex: s => tn(s.b), prefer: 'n', hue: 'persimmon' } });
      fig.handle({ at: s => [s.x, 0], axis: 'x', key: 'x', snap: 0.5, step: 0.5, hue: 'ink', name: 'Test number', show: s => s.showTest, to: p => ({ x: p[0] }), valueText: s => `${format(s.x)}, distance ${format(s.distance)}` });
    }
  });
  function barTex(a) { return String.raw`\lvert x${near(a, 0) ? '' : ` ${plus(-a)}`} \rvert`; }
  function relTex(s) { return s.mode === 'less' ? (s.closed ? String.raw`\le` : '<') : (s.closed ? String.raw`\ge` : '>'); }
  function absSolution(s) {
    if (s.mode === 'less') {
      if (s.empty) return String.raw`\varnothing`;
      if (near(s.b, 0, 1e-9)) return `x = ${tn(s.a)}`;
      const r = s.closed ? String.raw`\le` : '<';
      return `${tn(s.low)} ${r} x ${r} ${tn(s.high)}`;
    }
    if (s.b < 0 || (near(s.b, 0, 1e-9) && s.closed)) return String.raw`\text{all numbers}`;
    if (near(s.b, 0, 1e-9)) return String.raw`x \ne ${tn(s.a)}`;
    return String.raw`x ${s.closed ? '\\le' : '<'} ${tn(s.low)} \text{ or } x ${s.closed ? '\\ge' : '>'} ${tn(s.high)}`;
  }

  /* ---------- Function machine ---------- */
  const RULES = {
    linear: ['2x + 1', x => 2 * x + 1],
    square: ['x^2 + 1', x => x * x + 1],
    reciprocal: [String.raw`\tfrac{6}{x}`, x => (x === 0 ? NaN : 6 / x)],
    root: [String.raw`\sqrt{x + 1}`, x => (x < -1 ? NaN : Math.sqrt(x + 1))],
    add: ['x + 3', x => x + 3],
    double: ['2x', x => 2 * x],
    absolute: [String.raw`\lvert x \rvert`, x => Math.abs(x)],
    opposite: ['-x', x => (x === 0 ? 0 : -x)]
  };
  /* The order of the guesses, and the order in which new machines arrive. */
  const GUESSES = ['double', 'add', 'linear', 'opposite', 'absolute', 'square', 'root', 'reciprocal'];
  const CYCLE = ['square', 'reciprocal', 'root', 'linear', 'absolute', 'add', 'opposite', 'double'];
  const outOf = (rule, x) => (RULES[rule] || RULES.linear)[1](x);
  const agree = (p, q) => (Number.isNaN(p) ? Number.isNaN(q) : near(p, q, 1e-9));
  const testedBy = s => s.inputs.slice(0, 7).filter((_, i) => s.seen & (1 << i));
  /* Three tests settle the rule, unless another guess also fits them and an untried input would tell the two apart.
     For example, -x and |x| agree on every negative input. */
  function settled(s) {
    const tried = testedBy(s);
    const same = (rule, list) => list.every(x => agree(outOf(rule, x), outOf(s.guess, x)));
    return s.guess === s.rule && tried.length >= 3 && !GUESSES.some(rule => rule !== s.guess && same(rule, tried) && !same(rule, s.inputs.slice(0, 7)));
  }
  W.register({
    id: 'algebra.function-machine',
    title: 'What does the machine do?',
    tags: ['algebra', 'functions'],
    params: {
      rule: { default: 'square', options: Object.keys(RULES), label: 'Rule inside the machine' },
      inputs: { default: [-3, -2, -1, 0, 1, 2, 3], label: 'Inputs' },
      input: { default: -1, min: -1, max: 6, step: 1, discrete: true, label: 'Position of the last input' },
      t: { default: 1, min: 0, max: 1, label: 'Progress of the run' },
      seen: { default: 0, min: 0, max: 127, discrete: true, label: 'Inputs already tried' },
      guess: { default: 'none', options: ['none'].concat(Object.keys(RULES)), label: 'Guess' },
      mystery: { default: true, label: 'Hide the rule' }
    },
    view: w => (w < 480 ? { x: [-4.62, 4.62], y: [-4.55, 4.5] } : { x: [-7, 7], y: [-4.55, 4.5] }), equal: true, maxHeight: 440, pad: 6,
    derive(s) {
      const tried = testedBy(s);
      const results = tried.map(x => outOf(s.rule, x));
      const fits = s.guess !== 'none' && tried.every((x, i) => agree(outOf(s.guess, x), results[i]));
      return { tried, count: tried.length, rejected: results.some(Number.isNaN), fits, found: settled(s) };
    },
    controls: [
      { type: 'segmented', key: 'guess', label: 'Your guess', options: GUESSES.map(key => ({ value: key, label: `$${RULES[key][0]}$` })) },
      { type: 'button', id: 'next', label: 'New machine', set: s => ({ rule: CYCLE[(CYCLE.indexOf(s.rule) + 1) % CYCLE.length], seen: 0, input: -1, guess: 'none', t: 1 }) }
    ],
    readout: [{ label: 'Evidence', value: s => (s.guess === 'none' ? (s.count ? `${s.count} ${s.count === 1 ? 'input' : 'inputs'} tried` : 'press an input') : !s.count ? 'try some inputs first' : s.found ? 'the guess is right' : s.fits ? 'fits so far, keep testing' : 'the guess fails a test') }],
    describe: s => `A machine with ${s.mystery && !s.found ? 'a hidden rule' : `the rule ${root.MathFig.plain(RULES[s.rule][0])}`}. ${s.count ? `Tried so far: ${s.tried.map(x => { const y = outOf(s.rule, x); return `${format(x)} gives ${Number.isNaN(y) ? 'nothing, the machine rejects it' : format(y)}`; }).join('; ')}.` : 'No input tried yet.'}`,
    goals: {
      found: { solution: s => { const seen = s.seen | 0b1010010; return { guess: s.rule, seen: settled(Object.assign({}, s, { guess: s.rule, seen })) ? seen : 127 }; }, prompt: 'Test at least three inputs and pick the right rule.', check: s => s.found },
      rejected: { solution: s => { const i = s.inputs.slice(0, 7).findIndex(x => Number.isNaN(outOf(s.rule, x))); return i < 0 ? { rule: 'reciprocal', seen: s.seen | (1 << Math.max(0, s.inputs.indexOf(0))) } : { seen: s.seen | (1 << i) }; }, prompt: 'Find a machine and an input that it rejects.', check: s => s.rejected },
      'same-output': { solution: s => { const list = s.inputs.slice(0, 7); for (let i = 0; i < list.length; i++) for (let j = list.length - 1; j > i; j--) { const y = outOf(s.rule, list[i]); if (!Number.isNaN(y) && agree(y, outOf(s.rule, list[j]))) return { seen: s.seen | (1 << i) | (1 << j) }; } return { rule: 'square', seen: (1 << 1) | (1 << 5) }; }, prompt: 'Find two inputs that give the same output.', check: s => s.tried.some((x, i) => s.tried.some((y, j) => j > i && !Number.isNaN(outOf(s.rule, x)) && agree(outOf(s.rule, x), outOf(s.rule, y)))) }
    },
    build(fig) {
      const GAP = 1.3;
      const Y_IN = -1.35;
      const Y_OUT = -2.75;
      const Y_CHECK = -3.95;
      const X = i => (i - 3) * GAP;
      const BODY = [0, 1.85];
      const HOPPER = [-3.3, 3.55];
      const CHUTE = [3.6, 1.25];
      const running = s => s.t < 1 && s.input >= 0;
      const bad = s => s.input >= 0 && Number.isNaN(outOf(s.rule, s.inputs[s.input]));
      const curve = (a, via, b, t) => [lerp(lerp(a[0], via[0], t), lerp(via[0], b[0], t), t), lerp(lerp(a[1], via[1], t), lerp(via[1], b[1], t), t)];
      const show = v => (Number.isNaN(v) ? '' : format(v));

      /* The machine: hopper, body with gears, chute */
      fig.custom(ctx => {
        const { state: s } = ctx;
        const work = running(s) ? phase(s.t, 0.3, 0.38) * (1 - phase(s.t, 0.56, 0.62)) : 0;
        const jolt = Math.sin(s.t * 150) * 0.045 * work;
        const at = (x, y) => ctx.px([BODY[0] + x + jolt, BODY[1] + y]);
        const shape = (list, look) => ctx.el('path', Object.assign({ d: `M${list.map(p => at(p[0], p[1]).join(' ')).join('L')}Z`, stroke: 'ink', width: 2.5 }, look));
        const spin = s.input < 0 ? 0 : phase(s.t, 0.2, 0.66) * Math.PI * 1.5;
        const gear = (x, y, r, teeth, turn, look) => {
          const c = at(x, y);
          const R = ctx.len(r);
          let d = '';
          for (let i = 0; i < teeth * 4; i++) {
            const a = turn + (i + 0.5) / (teeth * 4) * 2 * Math.PI;
            const q = i % 4 < 2 ? R : R * 0.76;
            d += `${i ? 'L' : 'M'}${c[0] + Math.cos(a) * q} ${c[1] + Math.sin(a) * q}`;
          }
          return [ctx.el('path', Object.assign({ d: `${d}Z`, stroke: 'ink', width: 2 }, look)), ctx.el('circle', { cx: c[0], cy: c[1], r: R * 0.28, fill: 'paper', stroke: 'ink', width: 2 })];
        };
        const out = [
          shape([[-3.9, 1.55], [-2.7, 1.55], [-2.35, 0.75], [-2.35, 0], [-3, 0], [-3, 0.75]], { hue: 'marigold', fill: 'solid' }),
          shape([[2.35, -0.15], [3.4, -0.15], [3.85, -0.95], [2.95, -0.95], [2.35, -0.95]], { hue: 'marigold', fill: 'solid' }),
          shape([[-2.6, -1.35], [2.6, -1.35], [2.6, 1.35], [-2.6, 1.35]], { hue: 'iris', fill: 'solid' }),
          shape([[-2.33, -0.95], [2.33, -0.95], [2.33, 0.1], [-2.33, 0.1]], { fill: 'paper', width: 2 }),
          ...gear(-1.47, 0.72, 0.5, 8, spin, { hue: 'marigold', fill: 'solid' }),
          ...gear(-0.55, 0.72, 0.4, 7, -spin * 8 / 7 + 0.2, { hue: 'marigold', fill: 'solid' })
        ];
        const lamp = at(2.05, 0.78);
        out.push(ctx.el('circle', { cx: lamp[0], cy: lamp[1], r: ctx.len(0.2), hue: bad(s) && s.t > 0.4 ? 'persimmon' : 'teal', fill: s.input >= 0 && s.t > 0.4 ? 'solid' : 'paper', stroke: 'ink', width: 2 }));
        return out;
      }, { key: true });
      fig.label([BODY[0], BODY[1] - 0.43], s => (s.mystery && !s.found ? String.raw`x \mapsto \;?` : String.raw`x \mapsto ${RULES[s.rule][0]}`), { prefer: 'c', pin: true, size: fig.narrow ? undefined : 'lg' });

      /* Inputs above, outputs below, checks of the guess at the bottom */
      const known = (s, i) => !!(s.seen & (1 << i)) && !(running(s) && s.input === i);
      const shell = (ctx, x, y, look) => { const c = ctx.px([x, y]); return box(ctx, c[0], c[1], ctx.len(1.08), ctx.len(1.08), Object.assign({ round: 10, width: 2.25 }, look)); };
      fig.custom(ctx => {
        const { state: s } = ctx;
        const font = ctx.narrow ? 'font-size: 15px' : 'font-size: 20px';
        const out = [];
        s.inputs.slice(0, 7).forEach((value, i) => {
          const c = ctx.px([X(i), Y_IN]);
          const done = known(s, i);
          const away = running(s) && s.input === i;
          out.push(line(ctx, ctx.px([X(i), Y_IN - 0.54]), ctx.px([X(i), Y_OUT + 0.54]), { stroke: done ? 'muted' : 'grid', width: 2, dash: done ? null : '3 5' }));
          out.push(shell(ctx, X(i), Y_IN, { hue: 'cobalt', fill: away ? 'paper' : 'solid', stroke: away ? 'grid' : 'ink' }));
          if (!away) out.push(print(ctx, c[0], c[1] + 1, format(value), { fill: 'paper', style: font }));
          const o = ctx.px([X(i), Y_OUT]);
          const result = outOf(s.rule, value);
          const none = Number.isNaN(result);
          out.push(shell(ctx, X(i), Y_OUT, { hue: none ? 'persimmon' : 'teal', fill: done ? 'soft' : 'paper', stroke: done ? 'hue' : 'grid', dash: done ? null : '4 5' }));
          if (done && none) out.push(cross(ctx, o[0], o[1], 7, { hue: 'persimmon', stroke: 'hue' }));
          if (done && !none) {
            /* A long output shrinks to its box. When that makes it too small to read, it loses its second decimal. */
            const fit = text => (ctx.len(1.08) - 4) / (0.6 * text.length);
            const text = fit(show(result)) < 11 ? format(result, 1) : show(result);
            out.push(print(ctx, o[0], o[1] + 1, text, { style: `font-size: ${Math.min(ctx.narrow ? 15 : 20, fit(text)).toFixed(1)}px` }));
          }
          if (done && s.guess !== 'none') {
            const q = ctx.px([X(i), Y_CHECK]);
            out.push(agree(outOf(s.guess, value), result) ? tick(ctx, q[0], q[1], 7, { hue: 'teal', stroke: 'hue' }) : cross(ctx, q[0], q[1], 6, { hue: 'persimmon', stroke: 'hue' }));
          }
        });
        return out;
      });
      range(7).forEach(i => fig.rect([X(i), Y_IN], GAP - 0.02, GAP - 0.02, { center: true, fill: 0, stroke: false, layer: 'top', show: s => i < s.inputs.length })
        .onPress((s, f) => {
          f.set({ input: i, seen: s.seen | (1 << i), t: 0 }, { source: 'learner' });
          f.set({ t: 1 }, { source: 'learner', animate: 'glide', duration: 1700 });
        }, { label: s => `Send ${format(s.inputs[i])} into the machine` }));

      /* The traveling number. A rejected number bounces off the hopper. */
      fig.custom(ctx => {
        const { state: s } = ctx;
        const x = s.inputs[s.input];
        const y = outOf(s.rule, x);
        const from = [X(s.input), Y_IN];
        let p;
        let size = 1;
        let hue = 'cobalt';
        let text = format(x);
        if (s.t < 0.36) { p = curve(from, [HOPPER[0] - 0.6, HOPPER[1] + 1.1], HOPPER, phase(s.t, 0, 0.36)); size = lerp(1, 0.75, phase(s.t, 0.2, 0.36)); }
        else if (Number.isNaN(y)) { p = curve(HOPPER, [HOPPER[0] - 0.4, HOPPER[1] + 1.4], from, phase(s.t, 0.42, 0.95)); hue = 'persimmon'; size = 0.8; }
        else if (s.t < 0.6) return [];
        else { hue = 'teal'; text = show(y); const u = phase(s.t, 0.6, 1); p = curve(CHUTE, [CHUTE[0] + 1.2, -0.4], [X(s.input), Y_OUT], u); size = lerp(0.7, 1, u); }
        const c = ctx.px(p);
        const w = ctx.len(1.08) * size;
        return [box(ctx, c[0], c[1], w, w, { hue, fill: 'solid', stroke: 'ink', width: 2.25, round: 10 }), print(ctx, c[0], c[1] + 1, text, { fill: 'paper', style: ctx.narrow ? 'font-size: 14px' : 'font-size: 19px' })];
      }, { show: running, layer: 'top' });
    }
  });

  /* ---------- Mixing in a fixed ratio ---------- */
  W.register({
    id: 'algebra.ratio-mixer',
    title: 'Same taste, different amounts',
    tags: ['algebra', 'ratio', 'proportion', 'linear'],
    params: {
      ta: { default: 2, min: 1, max: 8, step: 1, discrete: true, label: 'Recipe: cups of syrup' },
      tb: { default: 3, min: 1, max: 12, step: 1, discrete: true, label: 'Recipe: cups of water' },
      a: { default: 5, min: 1, max: 8, step: 1, label: 'Cups of syrup' },
      b: { default: 4, min: 1, max: 12, step: 1, label: 'Cups of water' },
      nameA: { default: 'syrup', label: 'First quantity' }, nameB: { default: 'water', label: 'Second quantity' }
    },
    view: { x: [-5.9, 12.7], y: [-0.2, 8.7] }, equal: true, maxHeight: 420, pad: { l: 6, r: 6, t: 6, b: 46 },
    derive(s) {
      const taste = s.a / s.b;
      const recipe = s.ta / s.tb;
      return { taste, recipe, same: near(taste, recipe, 1e-9), factor: s.a / s.ta };
    },
    controls: [
      { type: 'stepper', key: 'a', label: 'Syrup' },
      { type: 'stepper', key: 'b', label: 'Water' }
    ],
    readout: [
      { label: 'Recipe', value: s => `$${s.ta} : ${s.tb}$` },
      { label: 'Mix', value: s => `$${tn(s.a, 0)} : ${tn(s.b, 0)}$` },
      { label: 'Taste', value: s => (s.same ? 'the same' : s.taste > s.recipe ? 'too strong' : 'too weak') }
    ],
    describe: s => `A recipe with ${s.ta} cups of ${s.nameA} for ${s.tb} cups of ${s.nameB}. The mix has ${format(s.a)} cups of ${s.nameA} and ${format(s.b)} cups of ${s.nameB}. The taste is ${s.same ? 'the same as the recipe' : s.taste > s.recipe ? 'stronger than the recipe' : 'weaker than the recipe'}.`,
    goals: {
      'same-taste': { solution: s => { const a = range(8).map(i => i + 1).find(v => v !== s.ta && v !== s.a && Number.isInteger(v * s.tb / s.ta) && v * s.tb / s.ta <= 12) || 2 * s.ta; return { a, b: a * s.tb / s.ta }; }, prompt: 'Make a different amount with the same taste as the recipe.', check: s => s.same && s.a !== s.ta },
      'big-batch': { solution: s => ({ a: 8, b: 8 * s.tb / s.ta }), prompt: 'Use 8 cups of syrup and keep the taste.', check: s => s.same && s.a === 8 },
      weaker: { solution: s => { let a = s.a > s.ta ? s.a : s.ta + 2; if (Math.ceil(a * s.tb / s.ta) + 1 > 12) a = s.ta + 1; return { a, b: Math.min(12, Math.ceil(a * s.tb / s.ta) + 1) }; }, prompt: 'Use more syrup than the recipe, and still get a weaker taste.', check: s => s.a > s.ta && s.taste < s.recipe }
    },
    build(fig) {
      const [W1, H1] = [12, 8];
      const slope = s => s.ta / s.tb;
      const exit = s => (W1 * slope(s) <= H1 ? [W1, W1 * slope(s)] : [H1 / slope(s), H1]);
      /* Plot of syrup against water */
      fig.polygon(s => [[0, 0], exit(s), ...(exit(s)[0] >= W1 - 1e-9 ? [[W1, H1]] : []), [0, H1]], { hue: 'persimmon', fill: 0.12, stroke: 'none', layer: 'fill' });
      fig.polygon(s => [[0, 0], exit(s), ...(exit(s)[0] < W1 - 1e-9 ? [[W1, H1]] : []), [W1, 0]], { hue: 'teal', fill: 0.12, stroke: 'none', layer: 'fill' });
      fig.dots([].concat(...range(W1).map(i => range(H1).map(j => [i + 1, j + 1]))), { r: 2.2, fill: 'grid', layer: 'grid' });
      fig.custom(ctx => {
        const o = ctx.px([0, 0]);
        const [r, t] = [ctx.px([W1, 0])[0], ctx.px([0, H1])[1]];
        const out = [ctx.el('path', { d: `M${o[0]} ${t}V${o[1]}H${r}`, stroke: 'ink', width: 2.25 })];
        for (let i = 2; i <= W1; i += 2) out.push(print(ctx, ctx.px([i, 0])[0], o[1] + 14, String(i), { class: 'mf-num mf-num-sm', fill: 'muted' }));
        for (let j = 2; j <= H1; j += 2) out.push(print(ctx, o[0] - 10, ctx.px([0, j])[1], String(j), { class: 'mf-num mf-num-sm', fill: 'muted' }));
        return out;
      }, { layer: 'grid' });
      fig.label([W1 / 2, 0], s => `cups of ${s.nameB}`, { text: true, size: 'sm', prefer: 's', r: 25, pin: true, hue: 'teal' });
      fig.label([0.2, H1], s => s.nameA, { text: true, size: 'sm', prefer: 'se', r: 4, pin: true, hue: 'persimmon' });

      fig.segment([0, 0], exit, { stroke: 'ink', width: 3, key: true });
      /* Every multiple of the recipe lies on the ray. */
      fig.dots(s => {
        const g = gcd(s.ta, s.tb);
        const [p, q] = [s.ta / g, s.tb / g];
        return range(Math.floor(Math.min(H1 / p, W1 / q))).map(i => ({ x: (i + 1) * q, y: (i + 1) * p }));
      }, { r: 6, fill: 'paper', stroke: 'ink', width: 2.5 });
      fig.polyline(s => [[0, s.a], [s.b, s.a], [s.b, 0]], { stroke: 'muted', width: 2, dash: '3 6' });
      fig.segment([0, 0], s => [s.b, s.a], { hue: 'iris', width: 3, dash: '8 6', show: s => !s.same });

      /* Two glasses: the tint shows the share of syrup */
      const glass = (x, amounts, name, mine) => {
        const level = s => { const [p, q] = amounts(s); return (p + q) * 0.36; };
        fig.custom(ctx => {
          const { state: s } = ctx;
          const [p, q] = amounts(s);
          const [l, low] = ctx.px([x - 0.95, 0]);
          const [r, top] = ctx.px([x + 0.95, level(s)]);
          const rim = ctx.px([0, 7.9])[1];
          const out = [
            box(ctx, (l + r) / 2, (low + top) / 2, r - l, low - top, { hue: 'teal', fill: 0.2, stroke: 'none', round: 4 }),
            box(ctx, (l + r) / 2, (low + top) / 2, r - l, low - top, { hue: 'persimmon', fill: clamp(1.45 * p / (p + q), 0.08, 1), stroke: 'none', round: 4 }),
            line(ctx, [l, top], [r, top], { stroke: 'ink', width: 2 }),
            ctx.el('path', { d: `M${l} ${rim}V${low - 7}Q${l} ${low} ${l + 7} ${low}H${r - 7}Q${r} ${low} ${r} ${low - 7}V${rim}`, stroke: 'ink', width: 3 })
          ];
          for (let k = 1; k < p + q - 0.01; k++) { const y = ctx.px([0, k * 0.36])[1]; out.push(line(ctx, [l + 3, y], [l + 11, y], { stroke: 'ink', width: 1.5, opacity: 0.6 })); }
          return out;
        }, { key: mine });
        fig.label([x, 0], name, { text: true, size: 'sm', prefer: 's', r: 6, pin: true });
      };
      glass(-4.6, s => [s.ta, s.tb], 'recipe', false);
      glass(-2.15, s => [s.a, s.b], 'mix', true);

      fig.handle({ x: 'b', y: 'a', snap: 1, hue: 'iris', name: 'Mix', to: p => ({ a: clamp(Math.round(p[1]), 1, H1), b: clamp(Math.round(p[0]), 1, W1) }), valueText: s => `${format(s.a)} ${s.nameA}, ${format(s.b)} ${s.nameB}` });
    }
  });

  /* ---------- Three kinds of growth ---------- */
  const TOP_VALUE = 1100;
  const growth = { linear: (x, s) => s.m * x, square: (x, s) => s.c * x * x, power: (x, s) => Math.pow(s.base, x) };
  W.register({
    id: 'algebra.growth-compare',
    title: 'Which growth wins?',
    tags: ['algebra', 'functions', 'exponents', 'logarithms'],
    params: {
      m: { default: 20, min: 1, max: 100, step: 1, label: 'Linear: added per step' },
      c: { default: 5, min: 0.5, max: 10, step: 0.5, label: 'Quadratic coefficient' },
      base: { default: 2, min: 1.2, max: 3, step: 0.1, label: 'Exponential base' },
      x: { default: 3, min: 0, max: 10, step: 1, label: 'Position' },
      log: { default: 0, min: 0, max: 1, label: 'Log scale' },
      showLinear: { default: true, label: 'Show the linear curve' }, showSquare: { default: true, label: 'Show the quadratic curve' }
    },
    view: { x: [-0.25, 10.5], y: [-0.02, 1.04] }, height: 360, pad: { l: 46, r: 14, t: 14, b: 30 },
    derive: s => ({ linear: growth.linear(s.x, s), square: growth.square(s.x, s), power: growth.power(s.x, s) }),
    controls: [
      { type: 'segmented', key: 'log', label: 'Scale', hideLabel: true, options: [{ value: 0, label: 'Even scale' }, { value: 1, label: 'Log scale' }], animate: { stiffness: 60, damping: 16 } },
      { type: 'slider', key: 'base', label: 'Base', digits: 1, hue: 'persimmon' }
    ],
    readout: [
      { label: 'Linear', hue: 'teal', show: s => s.showLinear, value: s => String.raw`$${tn(s.linear, 0)}$, next step $+${tn(s.m)}$` },
      { label: 'Quadratic', hue: 'cobalt', show: s => s.showSquare, value: s => String.raw`$${tn(s.square, 0)}$, next step $+${tn(s.c * (2 * s.x + 1), 0)}$` },
      { label: 'Exponential', hue: 'persimmon', value: s => String.raw`$${tn(s.power, 0)}$, next step $\times ${tn(s.base)}$` }
    ],
    describe: s => `Three growth curves on ${s.log > 0.5 ? 'a logarithmic scale, where the exponential is a straight line' : 'an even scale'}. At x ${format(s.x)} the linear value is ${format(s.linear, 0)}, the quadratic ${format(s.square, 0)}, and the exponential with base ${format(s.base)} is ${format(s.power, 0)}.`,
    goals: {
      overtake: { solution: s => { const wins = x => growth.power(x, s) > Math.max(growth.linear(x, s), growth.square(x, s)); const x = range(9).map(i => i + 2).find(v => wins(v) && !wins(v - 1)); return x ? { x } : { m: 20, c: 5, base: 2, x: 9 }; }, prompt: 'Find the first whole step where the exponential is above both other curves.', check: s => { const wins = x => growth.power(x, s) > Math.max(growth.linear(x, s), growth.square(x, s)); return s.x > 1 && whole(s.x) && wins(s.x) && !wins(s.x - 1); } },
      straight: { solution: { log: 1 }, prompt: 'Switch to the scale that turns the exponential into a straight line.', goal: { state: 'log', between: [0.98, 1] } },
      'fast-base': { solution: { base: 2.8 }, prompt: 'Choose a base that passes 1000 before step 7.', check: s => Math.pow(s.base, 7) > 1000 }
    },
    build(fig) {
      const Y = (v, s) => lerp(v / TOP_VALUE, Math.log(Math.max(v, 1e-6)) / Math.log(TOP_VALUE), s.log);
      fig.custom(ctx => {
        const { state: s } = ctx;
        const out = [];
        const [x0, floor] = ctx.px([0, 0]);
        const x1 = ctx.px([10.4, 0])[0];
        const rule = (v, alpha) => {
          const y = ctx.px([0, Y(v, s)])[1];
          if (alpha < 0.02 || y < 4 || y > floor + 2) return;
          out.push(line(ctx, [x0, y], [x1, y], { stroke: 'grid', width: 1.25, opacity: alpha * (v ? 1 : 0) }), print(ctx, x0 - 8, y, format(v), { 'text-anchor': 'end', class: 'mf-num mf-num-sm', fill: 'muted', opacity: alpha }));
        };
        [0, 200, 400, 600, 800, 1000].forEach(v => rule(v, 1 - phase(s.log, 0, 0.5)));
        [1, 10, 100, 1000].forEach(v => rule(v, phase(s.log, 0.5, 1)));
        for (let i = 0; i <= 10; i++) { const x = ctx.px([i, 0])[0]; out.push(line(ctx, [x, floor - 4], [x, floor + 4], { stroke: 'ink', width: 2 }), print(ctx, x, floor + 17, String(i), { class: 'mf-num mf-num-sm', fill: 'muted' })); }
        out.push(ctx.el('path', { d: `M${x0} ${ctx.px([0, 1.02])[1]}V${floor}H${x1}`, stroke: 'ink', width: 2.25 }));
        return out;
      }, { layer: 'grid' });

      const curves = [['linear', 'teal', s => s.showLinear, s => `${tn(s.m)}x`, 9.4], ['square', 'cobalt', s => s.showSquare, s => `${near(s.c, 1) ? '' : tn(s.c)}x^2`, 9.1], ['power', 'persimmon', () => true, s => `${tn(s.base)}^x`, 8.7]];
      curves.forEach(([key, hue, show, tex, at]) => {
        const f = growth[key];
        const top = s => { let x = 10; while (x > 0.5 && Y(f(x, s), s) > 0.97) x -= 0.05; return x; };
        fig.curve((x, s) => Y(f(x, s), s), { hue, width: key === 'power' ? 5 : 3.5, domain: [0, 10.2], show, key: key === 'power', labelAt: s => Math.min(at, top(s)), label: { tex, prefer: key === 'power' ? 'nw' : 'n', hue, size: 'lg', priority: 3 } });
        fig.point(s => [s.x, clamp(Y(f(s.x, s), s), -0.5, 1.5)], { hue, r: 7, show: s => show(s) && Y(f(s.x, s), s) < 1.03 && Y(f(s.x, s), s) > -0.02 });
      });
      fig.segment(s => [s.x, 0], s => [s.x, 1.02], { stroke: 'ink', width: 2, dash: '3 6', layer: 'grid' });
      fig.handle({ at: s => [s.x, 0], axis: 'x', key: 'x', snap: 1, step: 1, hue: 'ink', name: 'Position', to: p => ({ x: p[0] }), valueText: s => `x ${format(s.x)}: linear ${format(s.linear, 0)}, quadratic ${format(s.square, 0)}, exponential ${format(s.power, 0)}` });
    }
  });

  /* ---------- Functions as arrows between dots ---------- */
  const LETTERS = [['1', '2', '3', '4', '5'], ['a', 'b', 'c', 'd', 'e'], ['p', 'q', 'r', 's', 't']];
  /* The name of dot i in set A, B, or C. */
  const dotName = (s, col, i) => (col === 0 ? s.namesA : col === 1 ? s.namesB : LETTERS[2])[i];
  const reachOf = (map, i, n) => { const v = map[i]; return v === undefined || v < 0 || v >= n ? -1 : v; };
  const BADGE = 32;
  const BADGE_GAP = 7;
  const badgeRoom = w => (w < 480 ? 2 * BADGE + BADGE_GAP : BADGE) + 12;
  function mapFacts(targets, extra, n) {
    const isFunction = targets.every(v => v >= 0) && !(extra >= 0 && extra !== targets[0]);
    const hit = new Set(targets.filter(v => v >= 0));
    const injective = isFunction && hit.size === targets.length;
    const surjective = isFunction && hit.size === n;
    return { isFunction, injective, surjective, bijective: injective && surjective, image: hit.size };
  }
  W.register({
    id: 'algebra.function-arrows',
    title: 'Arrows between two sets',
    tags: ['algebra', 'functions', 'reasoning', 'sets'],
    params: {
      mode: { default: 'one', options: ['one', 'two'], label: 'Number of maps' },
      nA: { default: 3, min: 1, max: 5, step: 1, discrete: true, label: 'Dots in A' },
      nB: { default: 3, min: 1, max: 5, step: 1, discrete: true, label: 'Dots in B' },
      nC: { default: 3, min: 1, max: 5, step: 1, discrete: true, label: 'Dots in C' },
      f: { default: [0, 1, 1, 2, 3], label: 'Target of each dot of A, counted from 0; -1 for none' },
      g: { default: [1, 0, 2, 1, 0], label: 'Target of each dot of B' },
      extra: { default: -1, min: -1, max: 4, step: 1, discrete: true, label: 'Second arrow from the first dot' },
      direct: { default: 0, min: 0, max: 1, label: 'Show only the combined map' },
      badges: { default: 'all', options: ['all', 'function', 'none'], label: 'Badges: all four, only "function", or none' },
      namesA: { default: LETTERS[0], discrete: true, label: 'Names of the dots of A' },
      namesB: { default: LETTERS[1], discrete: true, label: 'Names of the dots of B' }
    },
    /* The badges have a fixed height in pixels, so the room below the sets is set in pixels too. */
    view: w => (w < 480 ? { x: [-5, 5], y: [-3.05 - badgeRoom(w) * 10 / (w - 12), 3.95] } : { x: [-7, 7], y: [-3.05 - badgeRoom(w) * 14 / (w - 12), 3.95] }), equal: true, maxHeight: 440, pad: 6,
    derive(s) {
      const f = range(s.nA).map(i => reachOf(s.f, i, s.nB));
      const g = range(s.nB).map(i => reachOf(s.g, i, s.nC));
      const both = f.map(v => (v < 0 ? -1 : g[v]));
      const extra = s.mode === 'one' && s.extra < s.nB ? s.extra : -1;
      const facts = s.mode === 'one' ? mapFacts(f, extra, s.nB) : mapFacts(both, -1, s.nC);
      return Object.assign({ fMap: f, gMap: g, both, extraTo: extra }, facts);
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Maps', hideLabel: true, options: [{ value: 'one', label: 'One map' }, { value: 'two', label: 'Two maps' }] },
      { type: 'stepper', key: 'nA', label: 'Dots in $A$', show: s => s.mode === 'one' },
      { type: 'stepper', key: 'nB', label: 'Dots in $B$', show: s => s.mode === 'one' },
      { type: 'toggle', key: 'extra', label: 'Second arrow from 1', values: [-1, 2], show: s => s.mode === 'one' },
      { type: 'toggle', key: 'direct', label: 'Skip the middle', values: [0, 1], animate: 'glide', show: s => s.mode === 'two' }
    ],
    readout: [
      { label: 'Map', value: s => (s.mode === 'one' ? s.fMap : s.both).map((v, i, all) => String.raw`$${dotName(s, 0, i)} \mapsto ${v < 0 ? '?' : dotName(s, s.mode === 'one' ? 1 : 2, v)}${i < all.length - 1 ? ',' : ''}$`).join(' ') }
    ],
    describe(s) {
      const end = s.mode === 'one' ? 1 : 2;
      const map = s.mode === 'one' ? s.fMap : s.both;
      const facts = s.badges === 'none' ? '' : !s.isFunction ? 'It is not a function.' : s.badges === 'function' ? 'It is a function.' : `It is a function, ${s.injective ? 'injective' : 'not injective'} and ${s.surjective ? 'surjective' : 'not surjective'}${s.bijective ? ', so it is bijective' : ''}.`;
      return `${s.mode === 'one' ? 'Arrows from set A to set B' : 'Arrows from A to B and from B to C, read together'}: ${map.map((v, i) => `${dotName(s, 0, i)} goes to ${v < 0 ? 'nothing' : dotName(s, end, v)}`).join(', ')}.${s.extraTo >= 0 ? ` A second arrow leaves ${dotName(s, 0, 0)} for ${dotName(s, 1, s.extraTo)}.` : ''} ${facts}`.trim();
    },
    goals: {
      bijective: { solution: s => ({ mode: 'one', nB: s.nA, extra: -1, f: s.f.map((_, i) => (i < s.nA ? i : 0)) }), prompt: 'Make a bijective function.', check: s => s.bijective },
      'injective-only': { solution: s => { const nB = Math.max(2, s.nB); const nA = Math.min(s.nA, nB - 1); return { mode: 'one', nA, nB, extra: -1, f: s.f.map((_, i) => (i < nA ? i : 0)) }; }, prompt: 'Make a function that is injective but misses a dot of $B$.', check: s => s.injective && !s.surjective },
      'surjective-only': { solution: s => { const nA = Math.max(2, s.nA); const nB = Math.min(s.nB, nA - 1); return { mode: 'one', nA, nB, extra: -1, f: s.f.map((_, i) => i % nB) }; }, prompt: 'Make a function that is surjective but not injective.', check: s => s.surjective && !s.injective },
      'not-a-function': { solution: s => (s.nB > 2 && s.f[0] !== 2 ? { mode: 'one', extra: 2 } : { mode: 'one', f: s.f.map((v, i) => (i === 0 ? -1 : v)) }), prompt: 'Break the definition of a function.', check: s => !s.isFunction },
      collapse: { solution: s => { const nB = Math.max(2, s.nB); return { mode: 'two', nA: Math.max(2, s.nA), nB, f: s.f.map((_, i) => Math.min(i, 1)), g: s.g.map(() => Math.floor(s.nC / 2)) }; }, prompt: 'With two maps, send every dot of $A$ to the same dot of $C$ while $f$ still uses at least two dots of $B$.', check: s => s.mode === 'two' && s.isFunction && s.image === 1 && new Set(s.fMap).size > 1 }
    },
    build(fig) {
      const two = s => s.mode === 'two';
      const spread = fig.follow(s => (two(s) ? 1 : 0), 'glide');
      const half = () => (fig.narrow ? 3.5 : 4.9);
      const columns = [() => lerp(fig.narrow ? -2.7 : -3.2, -half(), spread()), () => lerp(fig.narrow ? 2.7 : 3.2, 0, spread()), () => half()];
      const sizes = ['nA', 'nB', 'nC'].map(key => fig.follow(s => s[key], 'glide'));
      /* Hidden badges leave room. Half of it goes above the sets, so the drawing stays centered. */
      const shown = s => (s.badges === 'all' ? 4 : s.badges === 'function' ? 1 : 0);
      const spare = () => { const n = shown(fig.target); return n === 4 ? 0 : badgeRoom(fig.width) - (n ? BADGE + 12 : 0); };
      const middle = () => 0.1 - fig.len(spare() / 2);
      const Y = (col, i) => ((sizes[col]() - 1) / 2 - i) * 1.12 + middle();
      const at = (col, i) => [columns[col](), Y(col, i)];
      const seen = [() => true, () => true, two];
      const veil = s => 1 - 0.88 * s.direct * spread();
      const tips = fig.follow(s => [].concat(...range(5).map(i => { const v = s.fMap[i]; return [v === undefined || v < 0 ? 0 : 1, v === undefined || v < 0 ? i : v]; })), 'pop');
      const tips2 = fig.follow(s => [].concat(...range(5).map(i => { const v = s.gMap[i]; return [v === undefined || v < 0 ? 0 : 1, v === undefined || v < 0 ? i : v]; })), 'pop');

      /* Sets */
      [0, 1, 2].forEach(col => {
        fig.custom(ctx => {
          const c = ctx.px([columns[col](), middle()]);
          const n = sizes[col]();
          return box(ctx, c[0], c[1], ctx.len(1.7), ctx.len(n * 1.12 + 0.62), { fill: 'paper', stroke: 'ink', width: 2.25, round: ctx.len(0.85) });
        }, { layer: 'fill', show: seen[col], opacity: s => (col === 1 ? veil(s) : 1) });
        fig.label(() => [columns[col](), Y(col, 0) + 0.86], ['A', 'B', 'C'][col], { prefer: 'n', r: 2, pin: true, show: seen[col] });
        fig.custom(ctx => range(ctx.state[['nA', 'nB', 'nC'][col]]).map(i => {
          const [x, y] = ctx.px(at(col, i));
          const map = col === 1 ? ctx.state.fMap.concat(ctx.state.extraTo) : two(ctx.state) ? (ctx.state.direct > 0.5 ? ctx.state.both : ctx.state.gMap) : [];
          const hit = map.includes(i);
          return [
            ctx.el('circle', { cx: x, cy: y, r: ctx.narrow ? 11 : 14, hue: 'teal', fill: hit ? 'solid' : 'paper', stroke: hit ? 'ink' : 'muted', width: 2.25 }),
            print(ctx, x, y - 0.5, dotName(ctx.state, col, i).replace('-', '−'), { fill: hit ? 'paper' : 'ink' })
          ];
        }).reduce((all, pair) => all.concat(pair), []), { layer: 'front', show: s => col > 0 && seen[col](s), opacity: s => (col === 1 ? veil(s) : 1) });
      });

      /* Arrows. They stop at the rim of the target dot. */
      const stop = (a, b, gap) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [b[0] - (b[0] - a[0]) * gap / d, b[1] - (b[1] - a[1]) * gap / d]; };
      const rim = () => fig.len(fig.narrow ? 13 : 17);
      const arrows = (col, data, count, hue, show) => range(5).forEach(i => {
        const on = s => i < count(s);
        const end = () => { const [live, row] = [data()[2 * i], data()[2 * i + 1]]; const a = at(col, i); const b = stop(a, at(col + 1, row), rim()); return [lerp(a[0] + 1, b[0], live), lerp(a[1], b[1], live)]; };
        fig.vector(() => at(col, i), end, { hue, width: 4, show: s => on(s) && show(s) && data.goal()[2 * i] > 0, opacity: veil, layer: 'main' });
      });
      arrows(0, tips, s => s.nA, 'cobalt', () => true);
      arrows(1, tips2, s => s.nB, 'persimmon', two);
      fig.vector(() => at(0, 0), s => stop(at(0, 0), at(1, Math.max(0, s.extraTo)), rim()), { hue: 'rose', width: 4, dash: '9 7', show: s => !two(s) && s.extraTo >= 0 });
      range(5).forEach(i => fig.vector(() => at(0, i), s => stop(at(0, i), at(2, Math.max(0, s.both[i] || 0)), rim()), { hue: 'iris', width: 4.5, show: s => two(s) && s.direct > 0.02 && i < s.nA && s.both[i] >= 0, opacity: s => s.direct }));

      /* Pull a dot toward its target. Arrow keys step through the targets instead. */
      const pull = (col, key, map, count, targets, hue, show) => range(5).forEach(i => {
        const goal = s => s[map][i];
        fig.handle({
          at: () => at(col, i), step: NUDGE, snap: q => q, hue, name: `Arrow from ${LETTERS[col][i]}`,
          to: (p, s) => {
            const home = at(col, i);
            const [dx, dy] = [p[0] - home[0], p[1] - home[1]];
            const n = s[targets];
            const list = s[key].slice();
            const way = near(dy, 0, 1e-9) ? pushed(dx) : near(dx, 0, 1e-9) ? -pushed(dy) : 0;
            if (way) {
              const now = goal(s) + Math.sign(way);
              list[i] = now >= n ? -1 : now < -1 ? n - 1 : now;
              return { [key]: list };
            }
            if (dx < (columns[col + 1]() - home[0]) * 0.3) { if (Math.hypot(dx, dy) > 0.7) list[i] = -1; return { [key]: list }; }
            let best = 0;
            for (let k = 1; k < n; k++) if (Math.abs(p[1] - Y(col + 1, k)) < Math.abs(p[1] - Y(col + 1, best))) best = k;
            list[i] = best;
            return { [key]: list };
          },
          show: s => i < count(s) && show(s), valueText: s => { const v = goal(s); return v === undefined || v < 0 ? 'no target' : `to ${dotName(s, col + 1, v)}`; }
        });
        if (col === 0) fig.label(() => [columns[0]() - 0.85, Y(0, i)], s => dotName(s, 0, i), { prefer: 'w', r: 5, pin: true, show: s => i < s.nA });
      });
      pull(0, 'f', 'fMap', s => s.nA, 'nB', 'cobalt', s => !(two(s) && s.direct > 0.5));
      pull(1, 'g', 'gMap', s => s.nB, 'nC', 'persimmon', s => two(s) && s.direct < 0.5);
      fig.dots(s => (two(s) && s.direct > 0.5 ? range(s.nA).map(i => at(0, i)) : []), { r: 9, hue: 'iris', stroke: 'ink', width: 2 });

      /* Badges */
      const badges = [['function', s => s.isFunction], ['injective', s => s.injective], ['surjective', s => s.surjective], ['bijective', s => s.bijective]];
      badges.forEach(([word, test], i) => {
        fig.custom(ctx => {
          const { state: s } = ctx;
          const ok = test(s);
          const all = shown(s) === 4;
          const w = ctx.narrow ? (fig.width - 12 - BADGE_GAP) / 2 : ctx.len(3.25);
          const inset = Math.min(20, w * 0.15);
          const slot = !all ? [0, 0] : ctx.narrow ? [i % 2 - 0.5, i < 2 ? 1 : 0] : [i - 1.5, 0];
          const x = fig.width / 2 + slot[0] * (ctx.narrow ? w + BADGE_GAP : ctx.len(3.45));
          const y = fig.height - 6 - BADGE / 2 - slot[1] * (BADGE + BADGE_GAP) - spare() / 2;
          return [
            box(ctx, x, y, w, BADGE, { hue: 'teal', fill: ok ? 'soft' : 'paper', stroke: ok ? 'hue' : 'grid', width: 2, round: 16 }),
            ok ? tick(ctx, x - w / 2 + inset, y, 6, { hue: 'teal', stroke: 'hue' }) : cross(ctx, x - w / 2 + inset, y, 4.5, { stroke: 'muted', width: 2.5 }),
            print(ctx, x + inset / 2 + 1, y, word, { fill: ok ? 'ink' : 'muted', style: 'font-weight: 600' })
          ];
        }, { show: s => i < shown(s) });
      });
    }
  });

  /* ---------- Sign chart ---------- */
  /* Turns a test on the real line into intervals. `marks` are the places where the answer can change. */
  function solutionSet(marks, test) {
    const points = Array.from(new Set(marks.map(v => round(v, 1e-9)))).sort((p, q) => p - q);
    const cells = [];
    points.forEach((p, i) => {
      cells.push({ lo: i ? points[i - 1] : -Infinity, hi: p, in: test(i ? (points[i - 1] + p) / 2 : p - 1) });
      cells.push({ lo: p, hi: p, point: true, in: test(p) });
    });
    if (points.length) cells.push({ lo: points[points.length - 1], hi: Infinity, in: test(points[points.length - 1] + 1) });
    else cells.push({ lo: -Infinity, hi: Infinity, in: test(0) });
    const out = [];
    let open = null;
    cells.forEach(cell => {
      if (!cell.in) { open = null; return; }
      if (!open) { open = { lo: cell.lo, hi: cell.hi, loClosed: !!cell.point, hiClosed: !!cell.point }; out.push(open); return; }
      open.hi = cell.hi;
      open.hiClosed = !!cell.point;
    });
    return out;
  }
  const RELATIONS = { gt: ['>', v => v > 0], ge: [String.raw`\ge`, v => v >= 0], lt: ['<', v => v < 0], le: [String.raw`\le`, v => v <= 0] };
  function chartOf(s) {
    const [, test] = RELATIONS[s.rel] || RELATIONS.gt;
    if (s.mode === 'absolute') {
      const value = x => Math.abs(x - s.a) + Math.abs(x - s.b) - s.bound;
      const reach = s.bound >= Math.abs(s.a - s.b) ? [(s.a + s.b - s.bound) / 2, (s.a + s.b + s.bound) / 2] : [];
      return { value, breaks: [s.a, s.b], pieces: solutionSet(reach, x => test(near(value(x), 0, 1e-8) ? 0 : value(x))) };
    }
    const quotient = s.mode === 'quotient';
    const value = x => (quotient ? (near(x, s.c, 1e-9) ? NaN : (x - s.a) * (x - s.b) / (x - s.c)) : (x - s.a) * (x - s.b));
    return { value, breaks: quotient ? [s.a, s.b, s.c] : [s.a, s.b], pieces: solutionSet(quotient ? [s.a, s.b, s.c] : [s.a, s.b], x => test(value(x))) };
  }
  const piecesTex = pieces => (!pieces.length ? String.raw`\varnothing` : pieces.map(q => (q.lo === q.hi ? String.raw`\{${tn(q.lo)}\}`
    : `${q.loClosed ? '[' : '('}${q.lo === -Infinity ? String.raw`-\infty` : tn(q.lo)}, ${q.hi === Infinity ? String.raw`\infty` : tn(q.hi)}${q.hiClosed ? ']' : ')'}`)).join(String.raw` \cup `));
  const factorTex = v => (near(v, 0) ? 'x' : `x ${plus(-v)}`);
  const group = v => (near(v, 0) ? 'x' : `(x ${plus(-v)})`);
  W.register({
    id: 'algebra.sign-chart',
    title: 'Signs decide the inequality',
    tags: ['algebra', 'inequalities', 'polynomials', 'absolute-value'],
    params: {
      mode: { default: 'product', options: ['product', 'quotient', 'absolute'], label: 'Expression' },
      a: { default: -2, min: -5, max: 5, step: 0.5, label: 'First root' },
      b: { default: 3, min: -5, max: 5, step: 0.5, label: 'Second root' },
      c: { default: 1, min: -5, max: 5, step: 0.5, label: 'Zero of the denominator' },
      bound: { default: 7, min: 0, max: 10, step: 1, discrete: true, label: 'Limit for the sum of distances' },
      rel: { default: 'gt', options: Object.keys(RELATIONS), label: 'Relation' }
    },
    view: { x: [-6, 6], y: [0, 10] }, height: w => (w < 480 ? 310 : 350), pad: { l: 66, r: 14, t: 8, b: 24 },
    derive(s) { const { pieces } = chartOf(s); return { pieces, empty: !pieces.length }; },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Expression', hideLabel: true, options: [{ value: 'product', label: 'Product' }, { value: 'quotient', label: 'Quotient' }, { value: 'absolute', label: 'Distances' }] },
      { type: 'segmented', key: 'rel', label: 'Relation', hideLabel: true, options: [{ value: 'gt', label: '$>$' }, { value: 'ge', label: String.raw`$\ge$` }, { value: 'lt', label: '$<$' }, { value: 'le', label: String.raw`$\le$` }] },
      { type: 'stepper', key: 'bound', label: 'Limit', show: s => s.mode === 'absolute' }
    ],
    readout: [
      { label: 'Inequality', value: s => {
        const sign = (RELATIONS[s.rel] || RELATIONS.gt)[0];
        if (s.mode === 'absolute') return String.raw`$\lvert ${factorTex(s.a)} \rvert + \lvert ${factorTex(s.b)} \rvert ${sign} ${s.bound}$`;
        const top = near(s.a, s.b) ? `${group(s.a)}^2` : `${group(s.a)}${group(s.b)}`;
        return s.mode === 'quotient' ? String.raw`$\dfrac{${top}}{${factorTex(s.c)}} ${sign} 0$` : `$${top} ${sign} 0$`;
      } },
      { label: 'Solution', hue: 'teal', value: s => `$${piecesTex(s.pieces)}$` }
    ],
    describe: s => `A sign chart with ${s.mode === 'quotient' ? `roots ${format(s.a)} and ${format(s.b)} and a zero of the denominator at ${format(s.c)}` : `break points ${format(s.a)} and ${format(s.b)}`}. The solution set is ${s.empty ? 'empty' : s.pieces.map(q => (q.lo === q.hi ? `the single number ${format(q.lo)}` : `from ${format(q.lo)} to ${format(q.hi)}`)).join(' and ')}.`,
    goals: {
      closed: { solution: { mode: 'product', a: -1, b: 4, rel: 'le' }, prompt: String.raw`Make the solution $[-1, 4]$.`, check: s => s.pieces.length === 1 && near(s.pieces[0].lo, -1, 1e-6) && near(s.pieces[0].hi, 4, 1e-6) && s.pieces[0].loClosed && s.pieces[0].hiClosed },
      empty: { solution: { mode: 'product', a: 2, b: 2, rel: 'lt' }, prompt: 'Find an inequality with no solution.', check: s => s.empty },
      single: { solution: { mode: 'product', a: 2, b: 2, rel: 'le' }, prompt: 'Make a solution set with exactly one number.', check: s => s.pieces.length === 1 && s.pieces[0].lo === s.pieces[0].hi },
      'three-factors': { solution: { mode: 'quotient', a: -2, b: 3, c: 1, rel: 'gt' }, prompt: 'Use the quotient, and find a solution with two separate pieces that excludes the zero of the denominator.', check: s => s.mode === 'quotient' && s.pieces.length === 2 && !near(s.c, s.a) && !near(s.c, s.b) }
    },
    build(fig) {
      const quotient = s => s.mode === 'quotient';
      const absolute = s => s.mode === 'absolute';
      const rows = fig.follow(s => (quotient(s) ? 3 : 2), 'glide');
      const third = fig.follow(s => (quotient(s) ? 1 : 0), 'glide');
      const H = () => 9.7 / (rows() + 2.15);
      const Y = i => 9.95 - H() * (i + 0.5);
      const total = () => Y(rows()) - H() * 0.24;
      const base = () => total() - H() * 1.16;
      const tall = () => H() * 0.72;
      const cuts = s => Array.from(new Set((quotient(s) ? [s.a, s.b, s.c] : [s.a, s.b]).slice())).sort((p, q) => p - q);
      const cells = s => { const [l, r] = [-6, 6]; const list = [l, ...cuts(s), r]; return range(list.length - 1).map(i => [list[i], list[i + 1]]).filter(q => q[1] - q[0] > 0.02); };

      const strip = (ctx, y, sign, options = {}) => {
        const out = [];
        const h = ctx.px([0, y - tall() / 2])[1] - ctx.px([0, y + tall() / 2])[1];
        cells(ctx.state).forEach(([l, r]) => {
          const v = sign((l + r) / 2);
          const [x0, yy] = ctx.px([l, y]);
          const x1 = ctx.px([r, y])[0];
          out.push(ctx.el('path', { d: `M${x0} ${yy - h / 2}H${x1}V${yy + h / 2}H${x0}Z`, hue: v > 0 ? 'cobalt' : 'persimmon', fill: options.solid ? 'solid' : 'soft', stroke: 'none' }));
          if (x1 - x0 > 15) {
            const c = (x0 + x1) / 2;
            const paint = { hue: v > 0 ? 'cobalt' : 'persimmon', stroke: options.solid ? 'paper' : 'hue', width: 3.25 };
            out.push(ctx.el('path', Object.assign({ d: `M${c - 6} ${yy}H${c + 6}${v > 0 ? `M${c} ${yy - 6}V${yy + 6}` : ''}` }, paint)));
          }
        });
        const [x0, top] = ctx.px([-6, y + tall() / 2]);
        out.push(ctx.el('path', { d: `M${x0} ${top}H${ctx.px([6, 0])[0]}v${h}H${x0}Z`, stroke: 'ink', width: 2 }));
        return out;
      };
      const rootLine = (ctx, x, y, look) => line(ctx, ctx.px([x, y + tall() / 2]), ctx.px([x, y - tall() / 2]), Object.assign({ stroke: 'ink', width: 3 }, look));

      const factors = [['a', 0], ['b', 1], ['c', 2]];
      fig.custom(ctx => {
        const { state: s } = ctx;
        const low = base();
        return cuts(s).map(x => line(ctx, ctx.px([x, 9.95]), ctx.px([x, low]), { stroke: 'muted', width: 1.75, dash: '2 6' }));
      }, { layer: 'main' });
      factors.forEach(([key, i]) => {
        const show = s => i < 2 || quotient(s);
        fig.custom(ctx => strip(ctx, Y(i), x => x - ctx.state[key]).concat(rootLine(ctx, ctx.state[key], Y(i))), { layer: 'fill', show, opacity: () => (i === 2 ? third() : 1) });
        fig.label(() => [-6, Y(i)], s => factorTex(s[key]), { prefer: 'w', r: 7, pin: true, show, hue: i === 2 ? 'iris' : 'ink' });
      });

      /* The row that combines them */
      fig.custom(ctx => {
        const { state: s } = ctx;
        const { value } = chartOf(s);
        const out = strip(ctx, total(), x => value(x), { solid: true });
        cuts(s).forEach(x => {
          const [px, py] = ctx.px([x, total()]);
          const pole = quotient(s) && near(x, s.c, 1e-9);
          out.push(rootLine(ctx, x, total()));
          out.push(ctx.el('circle', { cx: px, cy: py, r: 9.5, fill: 'paper', stroke: 'ink', width: 2 }));
          out.push(pole ? cross(ctx, px, py, 3.5, { stroke: 'ink', width: 2.5 }) : print(ctx, px, py - 0.5, '0', { class: 'mf-num mf-num-sm' }));
        });
        return out;
      }, { show: s => !absolute(s), key: true });
      fig.label(() => [-6, total()], s => (quotient(s) ? String.raw`\text{quotient}` : String.raw`\text{product}`), { prefer: 'w', r: 7, pin: true, size: 'sm', show: s => !absolute(s) });

      /* Distances: each region has its own expression without bars */
      fig.custom(ctx => {
        const { state: s } = ctx;
        const [x0, top] = ctx.px([-6, total() + tall() / 2]);
        const h = ctx.px([0, total() - tall() / 2])[1] - top;
        const out = [ctx.el('path', { d: `M${x0} ${top}H${ctx.px([6, 0])[0]}v${h}H${x0}Z`, hue: 'iris', fill: 'soft', stroke: 'ink', width: 2 })];
        return out.concat(cuts(s).map(x => rootLine(ctx, x, total())));
      }, { show: absolute });
      const region = i => s => { const list = cuts(s); const ends = [-6, ...list, 6]; return i < ends.length - 1 ? [ends[i], ends[i + 1]] : null; };
      range(3).forEach(i => fig.label(s => { const q = region(i)(s); return q ? [(q[0] + q[1]) / 2, total()] : [0, 0]; }, s => {
        const q = region(i)(s);
        if (!q) return '';
        const mid = (q[0] + q[1]) / 2;
        const signs = [mid > s.a ? 1 : -1, mid > s.b ? 1 : -1];
        return poly([[signs[0] + signs[1], 'x'], [-signs[0] * s.a - signs[1] * s.b, '']]);
      }, { prefer: 'c', pin: true, optional: true, priority: 0, hue: 'iris', show: s => { const q = region(i)(s); return absolute(s) && !!q && fig.px([q[1], 0])[0] - fig.px([q[0], 0])[0] > 62; } }));
      fig.label(() => [-6, total()], String.raw`\text{sum}`, { prefer: 'w', r: 7, pin: true, size: 'sm', show: absolute });

      /* Solution set on the number line */
      fig.custom(ctx => {
        const { state: s } = ctx;
        const [x0, y] = ctx.px([-6, base()]);
        const x1 = ctx.px([6, 0])[0];
        const out = [line(ctx, [x0, y], [x1, y], { stroke: 'ink', width: 2.25 })];
        for (let v = -6; v <= 6; v++) {
          const x = ctx.px([v, 0])[0];
          out.push(line(ctx, [x, y - 4], [x, y + 4], { stroke: 'ink', width: 2 }));
          if (!ctx.narrow || v % 2 === 0) out.push(print(ctx, x, y + 20, format(v), { class: 'mf-num mf-num-sm', fill: 'muted' }));
        }
        s.pieces.forEach(q => {
          const [l, r] = [Math.max(-6, q.lo), Math.min(6, q.hi)].map(v => ctx.px([v, 0])[0]);
          if (r > l) out.push(line(ctx, [l, y], [r, y], { hue: 'teal', stroke: 'hue', width: 10 }));
        });
        s.pieces.forEach(q => [[q.lo, q.loClosed], [q.hi, q.hiClosed]].forEach(([v, closed]) => {
          if (!Number.isFinite(v) || Math.abs(v) > 6.05) return;
          out.push(ctx.el('circle', { cx: ctx.px([v, 0])[0], cy: y, r: 7, hue: 'teal', fill: closed ? 'solid' : 'paper', stroke: 'hue', width: 3.25 }));
        }));
        return out;
      }, { key: true });

      factors.forEach(([key, i]) => fig.handle({
        at: s => [s[key], Y(i)], axis: 'x', key, snap: 0.5, step: 0.5, hue: i === 2 ? 'iris' : 'ink', name: i === 2 ? 'Zero of the denominator' : i ? 'Second root' : 'First root',
        to: p => ({ [key]: p[0] }), show: s => i < 2 || quotient(s), valueText: s => format(s[key])
      }));
    }
  });

  /* ---------- Word problems as bars ---------- */
  W.register({
    id: 'algebra.word-bars',
    title: 'From words to bars to an equation',
    tags: ['algebra', 'equations', 'word-problems', 'modeling'],
    params: {
      mode: { default: 'compare', options: ['compare', 'mixture', 'work'], label: 'Story' },
      k: { default: 3, min: 1, max: 5, step: 1, discrete: true, label: 'Times as many' },
      d: { default: 4, min: 0, max: 20, step: 1, discrete: true, label: 'Extra amount' },
      total: { default: 44, min: 5, max: 100, step: 1, discrete: true, label: 'Total' },
      x: { default: 6, min: 0, max: 40, label: 'Unknown amount' },
      v1: { default: 4, min: 1, max: 8, step: 1, discrete: true, label: 'First volume' },
      p1: { default: 10, min: 0, max: 60, step: 5, discrete: true, label: 'First strength in percent' },
      p2: { default: 40, min: 0, max: 60, step: 5, discrete: true, label: 'Second strength in percent' },
      goalP: { default: 20, min: 0, max: 60, step: 5, discrete: true, label: 'Target strength in percent' },
      y: { default: 5, min: 0, max: 8, label: 'Second volume' },
      wa: { default: 6, min: 1, max: 12, step: 1, discrete: true, label: 'Hours for the first person' },
      wb: { default: 3, min: 1, max: 12, step: 1, discrete: true, label: 'Hours for the second person' },
      t: { default: 1, min: 0, max: 6, label: 'Hours together' }
    },
    view: { x: [0, 1], y: [0, 10] }, height: w => (w < 480 ? 340 : 370), pad: { l: 58, r: 26, t: 8, b: 12 },
    derive(s) {
      const sum = (s.k + 1) * s.x + s.d;
      const mix = (s.v1 * s.p1 + s.y * s.p2) / (s.v1 + s.y);
      const done = s.t / s.wa + s.t / s.wb;
      return { sum, mix, done, solved: s.mode === 'compare' ? near(sum, s.total, 1e-6) : s.mode === 'mixture' ? near(mix, s.goalP, 1e-6) && s.y > 0 : near(done, 1, 1e-6) };
    },
    controls: [{ type: 'segmented', key: 'mode', label: 'Story', hideLabel: true, options: [{ value: 'compare', label: 'Compare' }, { value: 'mixture', label: 'Mixture' }, { value: 'work', label: 'Shared work' }] }],
    readout: [
      { label: 'Equation', value: s => {
        if (s.mode === 'compare') return `$x + (${poly([[s.k, 'x'], [s.d, '']])}) = ${s.total}$`;
        if (s.mode === 'mixture') return String.raw`$${tn(s.p1 / 100)} \cdot ${s.v1} + ${tn(s.p2 / 100)}\,y = ${tn(s.goalP / 100)}(${s.v1} + y)$`;
        return String.raw`$\tfrac{t}{${s.wa}} + \tfrac{t}{${s.wb}} = 1$`;
      } },
      { label: 'Your value', value: s => {
        if (s.mode === 'compare') return `$x = ${tn(s.x)}$ gives ${format(s.sum)}`;
        if (s.mode === 'mixture') return `$y = ${tn(s.y)}$ gives ${format(s.mix, 1)}%`;
        return `$t = ${tn(s.t)}$ does ${format(s.done * 100, 0)}%`;
      } }
    ],
    describe(s) {
      if (s.mode === 'compare') return `Ana has ${s.k} times as many coins as Ben plus ${s.d}. With ${format(s.x)} coins for Ben, both have ${format(s.sum)} together. The total should be ${s.total}.`;
      if (s.mode === 'mixture') return `${s.v1} liters with ${s.p1} percent salt and ${format(s.y)} liters with ${s.p2} percent salt give a mix of ${format(s.mix, 1)} percent. The target is ${s.goalP} percent.`;
      return `Ana needs ${s.wa} hours for a job and Ben ${s.wb} hours. After ${format(s.t)} hours together they have done ${format(s.done * 100, 0)} percent.`;
    },
    goals: {
      compare: { solution: s => ({ mode: 'compare', x: (s.total - s.d) / (s.k + 1) }), prompt: 'Find how many coins Ben has.', check: s => s.mode === 'compare' && s.solved },
      mixture: { solution: s => ({ mode: 'mixture', y: s.v1 * (s.goalP - s.p1) / (s.p2 - s.goalP) }), prompt: 'Find how much of the stronger salt water you need.', check: s => s.mode === 'mixture' && s.solved },
      work: { solution: s => ({ mode: 'work', t: s.wa * s.wb / (s.wa + s.wb) }), prompt: 'Find how long the job takes together.', check: s => s.mode === 'work' && s.solved }
    },
    build(fig) {
      const is = mode => s => s.mode === mode;
      const story = [
        s => (s.mode === 'compare' ? `Ana has ${s.k} times as many coins as Ben,` : s.mode === 'mixture' ? `Mix ${s.v1} L of ${s.p1}% salt water with some` : `Ana paints the wall in ${s.wa} hours,`),
        s => (s.mode === 'compare' ? `plus ${s.d} more. Together they have ${s.total}.` : s.mode === 'mixture' ? `${s.p2}% salt water. The mix must be ${s.goalP}%.` : `Ben in ${s.wb} hours. They work together.`)
      ];
      story.forEach((line2, i) => fig.label(() => [fig.world([12, 0])[0], 9.55 - i * 0.78], line2, { text: true, prefer: 'e', r: 0, pin: true, halo: false }));
      const solvedLook = fig.follow(s => (s.solved ? 1 : 0), 'pop');

      /* Compare: tiles of length x, laid end to end above the total */
      const X = (s, v) => v / Math.max(s.total * 1.18, 10);
      const H = 1.25;
      const ROWS = [7.2, 5.5, 3.3, 1.75];
      const tile = (x0, w, y, hue) => ({ x: x0 + w / 2, y, w, h: H, hue });
      fig.tiles(s => {
        const u = X(s, s.x);
        const e = X(s, s.d);
        const ana = range(s.k).map(i => tile(i * u, u, ROWS[1], 'cobalt'));
        const both = range(s.k + 1).map(i => tile(i * u, u, ROWS[2], i ? 'cobalt' : 'teal'));
        return [tile(0, u, ROWS[0], 'teal'), ...ana, tile(s.k * u, e, ROWS[1], 'persimmon'), ...both, tile((s.k + 1) * u, e, ROWS[2], 'persimmon')];
      }, { show: is('compare'), key: true, width: 2.25 });
      fig.tiles(s => [Object.assign(tile(0, X(s, s.total), ROWS[3], 'ink'), { fill: s.solved ? 'soft' : 'paper', stroke: 'ink' })], { show: is('compare'), width: 2.25 });
      fig.label(s => [X(s, s.total) / 2, ROWS[3]], s => tn(s.total), { prefer: 'c', pin: true, show: is('compare') });
      const inTile = (at, y, text, width, least = 15) => fig.label(s => [at(s), y], text, { hue: 'paper', prefer: 'c', pin: true, optional: true, show: s => is('compare')(s) && width(s) * (fig.px([1, 0])[0] - fig.px([0, 0])[0]) > least });
      inTile(s => X(s, s.x) / 2, ROWS[0], 'x', s => X(s, s.x), 46);
      range(5).forEach(i => inTile(s => X(s, s.x) * (i + 0.5), ROWS[1], s => (i < s.k ? 'x' : ''), s => X(s, s.x)));
      inTile(s => X(s, s.k * s.x + s.d / 2), ROWS[1], s => tn(s.d), s => X(s, s.d));
      ['Ben', 'Ana', 'Both', 'Total'].forEach((name, i) => fig.label([0, ROWS[i]], name, { text: true, size: 'sm', prefer: 'w', r: 8, pin: true, show: is('compare') }));
      fig.segment(s => [X(s, s.total), ROWS[2] + H * 0.75], s => [X(s, s.total), ROWS[3]], { stroke: 'ink', width: 2, dash: '3 6', show: is('compare') });
      fig.handle({ at: s => [X(s, s.x), ROWS[0]], axis: 'x', key: 'x', snap: 1, step: 1, hue: 'teal', name: 'Coins of Ben', show: is('compare'), to: (p, s) => ({ x: clamp(p[0], 0, 1) * Math.max(s.total * 1.18, 10) }), valueText: s => `x is ${format(s.x)}, together ${format(s.sum)}` });

      /* Mixture: width is volume, height is strength, area is salt. The mixed level flattens the two columns. */
      const V = v => v / 16.5;
      const P = p => 0.95 + p / 60 * 6.6;
      const mixed = is('mixture');
      fig.rect([0, P(0)], s => V(s.v1), s => P(s.p1) - P(0), { hue: 'cobalt', fill: 'solid', show: mixed, width: 2.25, key: true });
      fig.rect(s => [V(s.v1), P(0)], s => V(s.y), s => P(s.p2) - P(0), { hue: 'persimmon', fill: 'solid', show: mixed, width: 2.25, key: true });
      fig.segment([0, P(0)], [1, P(0)], { stroke: 'ink', width: 2.5, show: mixed });
      fig.segment(s => [0, P(s.mix)], s => [V(s.v1 + s.y), P(s.mix)], { stroke: 'paper', width: 7, show: mixed });
      fig.segment(s => [0, P(s.mix)], s => [V(s.v1 + s.y), P(s.mix)], { stroke: 'ink', width: 3.5, show: mixed });
      fig.segment(s => [0, P(s.goalP)], s => [1, P(s.goalP)], { hue: 'teal', width: 2.5, dash: '8 6', show: mixed });
      fig.label(s => [1, P(s.goalP)], 'target', { text: true, size: 'sm', hue: 'teal', prefer: 'nw', r: 4, pin: true, show: mixed });
      [s => s.p1, s => s.p2, s => s.goalP].forEach((p, i) => fig.label(s => [0, P(p(s))], s => `${tn(p(s))}\\%`, { size: 'sm', prefer: 'w', r: 8, optional: true, priority: i === 2 ? 3 : 1, hue: ['cobalt', 'persimmon', 'teal'][i], show: mixed }));
      fig.label(s => [V(s.v1) / 2, P(0)], s => String.raw`${s.v1}\text{ L}`, { prefer: 's', r: 3, pin: true, show: mixed });
      fig.label(s => [V(s.v1 + s.y / 2), P(0)], 'y', { prefer: 's', r: 3, pin: true, show: s => mixed(s) && s.y > 0.6 });
      fig.handle({ at: s => [V(s.v1 + s.y), P(0) + 1.1], axis: 'x', key: 'y', snap: 0.5, step: 0.5, hue: 'persimmon', name: 'Liters of the second liquid', show: mixed, to: (p, s) => ({ y: p[0] * 16.5 - s.v1 }), valueText: s => `y is ${format(s.y)}, mix ${format(s.mix, 1)} percent` });

      /* Shared work: each hour adds a fixed share of the wall */
      const work = is('work');
      const share = (s, w) => Math.min(1, s.t / w);
      const WALL = [2.95, 1.9];
      [['wa', 6.95, 'cobalt', 'Ana'], ['wb', 5.4, 'persimmon', 'Ben']].forEach(([key, y, hue, name]) => {
        fig.rect([0, y - 0.6], 1, 1.2, { fill: 'paper', stroke: 'none', show: work });
        fig.rect([0, y - 0.6], s => share(s, s[key]), 1.2, { hue, fill: 'solid', stroke: 'none', show: work });
        fig.custom(ctx => {
          const { state: s } = ctx;
          const [l, top] = ctx.px([0, y + 0.6]);
          const [r, low] = ctx.px([1, y - 0.6]);
          let d = `M${l} ${top}H${r}V${low}H${l}Z`;
          for (let i = 1; i < s[key]; i++) d += `M${lerp(l, r, i / s[key])} ${top}V${low}`;
          return ctx.el('path', { d, stroke: 'ink', width: 2.25 });
        }, { show: work });
        fig.label([0, y], name, { text: true, size: 'sm', prefer: 'w', r: 8, pin: true, show: work });
      });
      fig.rect([0, WALL[0] - WALL[1] / 2], 1, WALL[1], { fill: 'paper', stroke: 'none', show: work });
      fig.rect([0, WALL[0] - WALL[1] / 2], s => share(s, s.wa), WALL[1], { hue: 'cobalt', fill: 'solid', width: 2.25, show: work, key: true });
      fig.rect(s => [share(s, s.wa), WALL[0] - WALL[1] / 2], s => Math.max(0, Math.min(1, s.done) - share(s, s.wa)), WALL[1], { hue: 'persimmon', fill: 'solid', width: 2.25, show: work, key: true });
      fig.rect([0, WALL[0] - WALL[1] / 2], 1, WALL[1], { fill: 'none', stroke: 'ink', width: s => 2.5 + 1.5 * clamp(solvedLook(), 0, 1), show: work });
      fig.label([0, WALL[0]], 'Wall', { text: true, size: 'sm', prefer: 'w', r: 8, pin: true, show: work });
      const HOURS = 6;
      fig.custom(ctx => {
        const [l, y] = ctx.px([0, 1.05]);
        const r = ctx.px([1, 0])[0];
        const out = [line(ctx, [l, y], [r, y], { stroke: 'grid', width: 5 })];
        for (let i = 0; i <= HOURS; i++) { const x = lerp(l, r, i / HOURS); out.push(ctx.el('circle', { cx: x, cy: y, r: 3.5, fill: 'muted', stroke: 'none' }), print(ctx, x, y + 21, String(i), { class: 'mf-num mf-num-sm', fill: 'muted' })); }
        return out;
      }, { show: work, layer: 'grid' });
      fig.label([0, 1.05], 'Hours', { text: true, size: 'sm', prefer: 'w', r: 8, pin: true, show: work });
      fig.handle({ at: s => [s.t / HOURS, 1.05], axis: 'x', key: 't', snap: 0.25, step: 0.25, hue: 'ink', name: 'Hours together', show: work, to: p => ({ t: p[0] * HOURS }), valueText: s => `${format(s.t)} hours, ${format(s.done * 100, 0)} percent done` });
    }
  });

  /* ---------- Roots, powers, and squaring ---------- */
  function nearFraction(v) {
    for (let d = 1; d <= 12; d++) if (near(v * d, Math.round(v * d), 1e-6)) return [Math.round(v * d), d];
    return null;
  }
  const powerTex = p => { const q = nearFraction(p); return q ? (q[1] === 1 ? (q[0] === 1 ? 'x' : `x^{${q[0]}}`) : `x^{${q[0]}/${q[1]}}`) : `x^{${tn(p)}}`; };
  function rootForm(p) {
    const q = nearFraction(p);
    if (!q || q[1] === 1) return powerTex(p);
    const inside = q[0] === 1 ? 'x' : `x^{${q[0]}}`;
    return q[1] === 2 ? String.raw`\sqrt{${inside}}` : String.raw`\sqrt[${q[1]}]{${inside}}`;
  }
  /* Squaring sqrt(x + c) = x - d gives x^2 - (2d + 1) x + d^2 - c = 0. A root solves the original only when x >= d. */
  function radicalRoots(c, d) {
    const disc = 4 * (c + d) + 1;
    if (disc < -1e-9) return [];
    const r = Math.sqrt(Math.max(0, disc));
    const list = r < 1e-6 ? [(2 * d + 1) / 2] : [(2 * d + 1 - r) / 2, (2 * d + 1 + r) / 2];
    return list.map(x => ({ x, y: x - d, real: x - d >= -1e-9 }));
  }
  W.register({
    id: 'algebra.radical-power',
    title: 'Roots, powers, and a false solution',
    tags: ['algebra', 'radicals', 'exponents', 'equations'],
    params: {
      mode: { default: 'power', options: ['power', 'square'], label: 'Mode' },
      p: { default: 2, min: 0.25, max: 4, label: 'Exponent' },
      mirror: { default: true, label: 'Show the inverse' },
      c: { default: 3, min: -2, max: 6, step: 1, label: 'Number under the root' },
      d: { default: 3, min: -4, max: 6, step: 0.5, label: 'Where the line crosses the axis' },
      squared: { default: 0, min: 0, max: 1, label: 'Both sides squared' },
      family: { default: true, label: 'Show other powers in gray' }
    },
    view: { x: [-4.4, 8.2], y: [-3.7, 4.7] }, equal: true, maxHeight: 430,
    derive(s) {
      const roots = radicalRoots(s.c, s.d);
      return { roots, solutions: roots.filter(q => q.real).length, falseOnes: roots.filter(q => !q.real).length };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Mode', hideLabel: true, options: [{ value: 'power', label: 'Powers and roots' }, { value: 'square', label: 'Square an equation' }] },
      { type: 'slider', key: 'p', label: 'Exponent', step: 1 / 12, format: v => { const q = nearFraction(v); return q ? (q[1] === 1 ? String(q[0]) : `${q[0]}/${q[1]}`) : v.toFixed(2); }, show: s => s.mode === 'power' },
      { type: 'toggle', key: 'squared', label: 'Square both sides', values: [0, 1], animate: 'glide', show: s => s.mode === 'square' }
    ],
    readout: [
      { label: 'Curve', show: s => s.mode === 'power', hue: 'cobalt', value: s => `$y = ${powerTex(s.p)}${nearFraction(s.p) && nearFraction(s.p)[1] > 1 ? ` = ${rootForm(s.p)}` : ''}$` },
      { label: 'Inverse', show: s => s.mode === 'power' && s.mirror, hue: 'persimmon', value: s => `$y = ${rootForm(1 / s.p)}$` },
      { label: 'Equation', show: s => s.mode === 'square', value: s => (s.squared > 0.5 ? `$x ${plus(s.c)} = (x ${plus(-s.d)})^2$` : String.raw`$\sqrt{x ${plus(s.c)}} = x ${plus(-s.d)}$`) },
      { label: 'Crossings', show: s => s.mode === 'square', value: s => { const list = s.roots.filter(q => q.real || s.squared > 0.5); return list.length ? list.map(q => `$x = ${tn(q.x)}$ ${q.real ? '✓' : '✗'}`).join('  ') : 'none'; } }
    ],
    describe: s => (s.mode === 'power'
      ? `The curve x to the power ${format(s.p)} for x at least 0. It passes through 0 and 1.${s.mirror ? ' Its inverse is its mirror image across the line y equals x.' : ''}`
      : `The curve square root of x plus ${format(s.c)} and the line x minus ${format(s.d)}. ${s.solutions} crossings solve the equation.${s.squared > 0.5 ? ` Squaring adds the lower half of the curve and ${s.falseOnes} false crossing${s.falseOnes === 1 ? '' : 's'}.` : ''}`),
    goals: {
      'square-root': { solution: { mode: 'power', p: 0.5 }, prompt: 'Set the exponent that gives the square root.', check: s => s.mode === 'power' && near(s.p, 0.5, 0.01) },
      'own-inverse': { solution: { mode: 'power', p: 1 }, prompt: 'Find the exponent whose curve is its own mirror image.', check: s => s.mode === 'power' && near(s.p, 1, 0.01) },
      extra: { solution: s => Object.assign({ mode: 'square', squared: 1 }, radicalRoots(s.c, s.d).filter(q => !q.real).length === 1 ? null : { c: 3, d: 3 }), prompt: 'Square both sides and find a line that gains a false crossing.', check: s => s.mode === 'square' && s.squared > 0.98 && s.falseOnes === 1 },
      'both-real': { solution: s => (s.c <= 4 ? { mode: 'square', d: -s.c } : { mode: 'square', c: 3, d: -3 }), prompt: 'Move the line until the equation has two true solutions.', check: s => s.mode === 'square' && s.solutions === 2 }
    },
    build(fig) {
      const powers = s => s.mode === 'power';
      const squares = s => s.mode !== 'power';
      fig.grid({ step: 1 });
      fig.axes({ xLabel: 'x', yLabel: 'y' });

      /* Powers and roots */
      const pow = (x, p) => (x < 0 ? NaN : Math.pow(x, p));
      [1 / 3, 1 / 2, 2, 3].forEach(p => fig.curve(x => pow(x, p), { stroke: 'grid', width: 2, show: s => powers(s) && s.family, layer: 'grid' }));
      fig.curve(x => x, { stroke: 'muted', width: 2, dash: '2 7', show: powers, domain: [0, 9] });
      fig.curve((x, s) => pow(x, 1 / s.p), { hue: 'persimmon', width: 3, dash: '10 7', show: s => powers(s) && s.mirror });
      fig.curve((x, s) => pow(x, s.p), { hue: 'cobalt', width: 5, show: powers, key: true });
      const hold = s => Math.min(2, Math.pow(4.2, 1 / s.p));
      fig.segment(s => [hold(s), pow(hold(s), s.p)], s => [pow(hold(s), s.p), hold(s)], { stroke: 'muted', width: 2, dash: '3 6', show: s => powers(s) && s.mirror && Math.abs(pow(hold(s), s.p) - hold(s)) > 0.15 });
      fig.point(s => [pow(hold(s), s.p), hold(s)], { hue: 'persimmon', r: 6.5, show: s => powers(s) && s.mirror });
      fig.point([1, 1], { r: 6.5, hue: 'ink', fill: 'ink', stroke: 'paper', width: 2.5, show: powers, label: { tex: '(1, 1)', prefer: 'se', priority: 2 } });
      fig.point([0, 0], { r: 5.5, hue: 'ink', fill: 'ink', stroke: 'paper', width: 2, show: powers });
      fig.handle({
        at: s => [hold(s), pow(hold(s), s.p)], hue: 'cobalt', name: 'Exponent', key: 'p', step: 1 / 12, show: powers,
        to: (p, s) => { const x = hold(s) < 1.999 ? Math.max(1.06, p[0]) : 2; const y = clamp(p[1], 1.06, 4.2); return { p: hold(s) < 1.999 && p[1] > 4 ? round(Math.log(4.2) / Math.log(x), 1 / 12) : round(Math.log(y) / Math.log(2), 1 / 12) }; },
        valueText: s => `exponent ${format(s.p)}`
      });

      /* Squaring */
      const lower = s => squares(s) && s.squared > 0.01;
      fig.curve((x, s) => (x < -s.c ? NaN : Math.sqrt(x + s.c)), { hue: 'cobalt', width: 5, show: squares, key: true });
      fig.curve((x, s) => (x < -s.c ? NaN : -Math.sqrt(x + s.c) * clamp(s.squared, 0, 1.05)), { hue: 'cobalt', width: 3, dash: '10 7', show: lower });
      fig.curve((x, s) => x - s.d, { hue: 'persimmon', width: 4, show: squares });
      fig.point(s => [-s.c, 0], { hue: 'cobalt', r: 6, show: squares });
      [0, 1].forEach(i => {
        const root2 = s => s.roots[i];
        const there = s => squares(s) && !!root2(s) && (root2(s).real || s.squared > 0.9);
        const at = s => { const q = root2(s); return q ? [q.x, q.y] : [0, 0]; };
        fig.custom(ctx => {
          const q = root2(ctx.state);
          if (!q) return [];
          const [x, y] = ctx.px([q.x, q.y]);
          return [ctx.el('circle', { cx: x, cy: y, r: 11, hue: q.real ? 'teal' : 'rose', fill: q.real ? 'solid' : 'paper', stroke: q.real ? 'paper' : 'hue', width: q.real ? 2.5 : 3 }),
            q.real ? tick(ctx, x, y - 0.5, 5, { stroke: 'paper', width: 2.75 }) : cross(ctx, x, y, 4, { hue: 'rose', stroke: 'hue', width: 2.75 })];
        }, { show: there, layer: 'front' });
        fig.label(at, s => {
          const q = root2(s);
          if (!q) return '';
          return q.real ? `x = ${tn(q.x)}` : String.raw`${tn(Math.abs(q.y))} \ne ${tn(q.y)}`;
        }, { r: 15, prefer: s => (root2(s) && !root2(s).real ? 'se' : 'nw'), hue: s => (root2(s) && !root2(s).real ? 'rose' : 'teal'), size: 'lg', show: there, priority: 4 });
      });
      fig.handle({ at: s => [s.d, 0], axis: 'x', key: 'd', snap: 0.5, step: 0.5, hue: 'persimmon', name: 'Move the line', show: squares, to: p => ({ d: p[0] }), valueText: s => `the line crosses the axis at ${format(s.d)}` });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
