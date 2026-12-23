/* Reasoning and proof widgets. They also serve as worked examples of the SDK in docs/widget-sdk.md. */
(function (root) {
  'use strict';

  const W = root.MathWidgets;
  if (!W) return;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  /* A smooth 0 to 1 ramp while t runs from a to b. */
  const phase = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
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
  const LAYER_HUES = ['cobalt', 'persimmon', 'teal', 'iris', 'rose'];

  /* ---------- Odd numbers build a square ---------- */
  W.register({
    id: 'reasoning.sum-of-odds',
    title: 'Odd numbers build a square',
    tags: ['reasoning', 'proof', 'algebra', 'sequences'],
    params: {
      n: { default: 4, min: 1, max: 8, step: 1, discrete: true },
      fold: { default: 0, min: 0, max: 1 }
    },
    view: { x: [-1, 9], y: [-1, 8.6] }, equal: true, maxHeight: 400,
    derive: s => ({ sum: s.n * s.n, last: 2 * s.n - 1 }),
    controls: [
      { type: 'stepper', key: 'n', label: 'Odd numbers' },
      { type: 'segmented', key: 'fold', label: 'Arrange as', hideLabel: true, options: [{ value: 0, label: 'Rows' }, { value: 1, label: 'Square' }], animate: { stiffness: 70, damping: 17 } }
    ],
    readout: [
      { label: 'Sum', value: s => `$${oddSum(s.n)} = ${s.sum}$` },
      { label: 'Square', value: s => `$${s.n}^2 = ${s.sum}$` }
    ],
    describe: s => (s.fold > 0.5
      ? `The first ${s.n} odd numbers drawn as L-shaped layers of dots. Together they fill a square of ${s.n} by ${s.n}, which is ${s.sum} dots.`
      : `The first ${s.n} odd numbers drawn as rows of dots, from 1 to ${s.last}. There are ${s.sum} dots in all.`),
    goals: {
      'thirty-six': { solution: { n: 6 }, prompt: 'Make the odd numbers add up to 36.', check: s => s.sum === 36 },
      folded: { solution: { fold: 1 }, prompt: 'Fold the rows into a square.', goal: { state: 'fold', near: 1, tolerance: 0.02 } }
    },
    build(fig) {
      const N = 8;
      const small = N / (2 * N - 1);
      const grow = fig.follow(s => s.n, { stiffness: 90, damping: 19 });
      const size = s => lerp(small, 1, s.fold);
      /* Dot m of layer k: a row of 2k + 1 dots, bent at its middle dot into an L. */
      const spot = (k, m, s) => mix(
        [N / 2 + (m - k) * small, k + 0.5],
        m <= k ? [m + 0.5, k + 0.5] : [k + 0.5, 2 * k - m + 0.5],
        s.fold);
      const layers = Array.from({ length: N }, (_, k) => k);
      const arrived = (k, u) => clamp((grow() - k) * 1.9 - u * 0.9, 0, 1);

      fig.dots(s => {
        const out = [];
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (Math.max(i, j) >= s.n - 1) out.push([i + 0.5, j + 0.5]);
        return out;
      }, { fill: 'grid', r: 2.5, opacity: s => phase(s.fold, 0.7, 1), layer: 'grid' });

      fig.custom(ctx => layers.map(k => {
        const seen = clamp((grow() - k) * 1.4, 0, 1);
        if (seen <= 0) return null;
        const corner = ctx.px(spot(k, k, ctx.state));
        const ends = [0, 2 * k].map(m => ctx.px(mix(spot(k, k, ctx.state), spot(k, m, ctx.state), seen)));
        return ctx.el('path', {
          d: `M${ends[0].join(' ')}L${corner.join(' ')}L${ends[1].join(' ')}`,
          hue: LAYER_HUES[k % 5], stroke: 'soft', width: ctx.unit * size(ctx.state) * 0.84, class: 'mf-el', 'stroke-linejoin': 'round', 'stroke-linecap': 'round'
        });
      }), { layer: 'fill' });

      fig.dots(s => [].concat(...layers.map(k => Array.from({ length: 2 * k + 1 }, (_, m) => {
        const p = spot(k, m, s);
        const seen = arrived(k, k ? Math.abs(m - k) / k : 0);
        return { x: p[0], y: p[1], r: fig.unit * size(s) * 0.27 * seen, hue: LAYER_HUES[k % 5] };
      }))), { key: true });

      layers.forEach(k => fig.label(
        s => mix([N / 2 + (k + 1.35) * small, k + 0.5], [k + 0.5, -0.45], s.fold),
        String(2 * k + 1),
        { hue: LAYER_HUES[k % 5], prefer: 'c', pin: true, show: s => k < s.n }));

      fig.brace(() => [0, 0], () => [0, grow()], s => `${s.n}`, { show: s => s.fold > 0.97 && s.n > 1, offset: 5 });
      fig.handle({
        at: () => [grow() + 0.12, grow() + 0.12],
        to: p => ({ n: Math.round((p[0] + p[1]) / 2) }),
        key: 'n', snap: 1, step: 1, name: 'Corner of the square', valueText: s => `${s.n} layers, ${s.sum} dots`,
        show: s => s.fold > 0.97
      });
    }
  });
  function oddSum(n) {
    const odds = Array.from({ length: n }, (_, i) => 2 * i + 1);
    return n <= 5 ? odds.join(' + ') : `1 + 3 + 5 + \\cdots + ${2 * n - 1}`;
  }

  /* ---------- Two staircases make a rectangle ---------- */
  W.register({
    id: 'reasoning.triangular-pairing',
    title: 'Two staircases make a rectangle',
    tags: ['reasoning', 'proof', 'algebra', 'sequences'],
    params: {
      n: { default: 5, min: 1, max: 9, step: 1, discrete: true },
      join: { default: 0, min: 0, max: 1 },
      ask: { default: false, label: 'Show question marks in place of the side lengths of the rectangle' }
    },
    view: { x: [-1, 21], y: [-1.6, 9.2] }, equal: true, maxHeight: 360,
    derive: s => ({ total: s.n * (s.n + 1) / 2, area: s.n * (s.n + 1) }),
    controls: [
      { type: 'stepper', key: 'n', label: 'Steps' },
      { type: 'button', id: 'join', label: 'Join or separate', set: s => ({ join: s.join > 0.5 ? 0 : 1 }), animate: { stiffness: 46, damping: 13.5 } }
    ],
    readout: [
      { label: 'One staircase', value: s => `$${stairSum(s.n)} = ${s.total}$` },
      { label: 'Both together', show: s => !s.ask, value: s => `$${s.n} \\times ${s.n + 1} = ${s.area}$` }
    ],
    describe: s => `A staircase with steps 1 to ${s.n} holds ${s.total} squares. ${s.join > 0.97
      ? `A second copy, turned upside down, completes a rectangle${s.ask ? '' : ` ${s.n} high and ${s.n + 1} wide with ${s.area} squares`}.`
      : 'A second copy stands beside it.'}`,
    goals: {
      joined: { solution: { join: 1 }, prompt: 'Turn the copy and fit the two staircases together.', goal: { state: 'join', between: [0.98, 1] } },
      'twenty-eight': { solution: { n: 7 }, prompt: 'Find the staircase with 28 squares.', check: s => s.total === 28 }
    },
    build(fig) {
      const grow = fig.follow(s => s.n, { stiffness: 120, damping: 22 });
      const cell = () => Math.min(8.4 / grow(), 20 / (2 * grow() + 2.6));
      /* The copy turns about the middle of the rectangle, so a half turn lands it in place. */
      const place = s => {
        const c = cell();
        const n = grow();
        const apart = (1 - phase(s.join, 0.25, 1)) * (n + 1.4) * c;
        const left = 10 - ((n + 1) * c + apart) / 2 + lerp(0.5, 0, phase(s.join, 0, 1)) * c;
        return { c, n, left, bottom: (8.2 - n * c) / 2, apart, turn: Math.PI * phase(s.join, 0, 0.72) };
      };
      const stair = (s, copy) => {
        const { c, n, left, bottom, apart, turn } = place(s);
        const out = [];
        const mid = [left + (n + 1) * c / 2 + apart, bottom + n * c / 2];
        /* Before the turn the copy looks like the first staircase; its box is one column wider. */
        const ease = copy ? turn : 0;
        for (let row = 0; row < Math.ceil(n - 1e-6); row++) {
          const seen = clamp(n - row, 0, 1);
          for (let col = 0; col <= row; col++) {
            const x = left + (col + 0.5) * c;
            const y = bottom + (n - row - 0.5) * c;
            if (!copy) { out.push({ x, y, w: c * seen, hue: 'cobalt' }); continue; }
            const dx = x + apart - mid[0];
            const dy = y - mid[1];
            out.push({
              x: mid[0] + dx * Math.cos(ease) - dy * Math.sin(ease), y: mid[1] + dx * Math.sin(ease) + dy * Math.cos(ease),
              w: c * seen, turn: ease, hue: 'marigold'
            });
          }
        }
        return out;
      };
      fig.tiles(s => stair(s, false), { key: true, width: 1.75 });
      fig.tiles(s => stair(s, true), { key: true, width: 1.75 });

      const corner = (s, x, y) => { const q = place(s); return [q.left + x * q.c, q.bottom + y * q.c]; };
      const joined = s => s.join > 0.985;
      fig.brace(s => corner(s, 0, 0), s => corner(s, 0, grow()), s => (s.ask ? '?' : 'n'), { show: joined });
      fig.brace(s => corner(s, grow() + 1, 0), s => corner(s, 0, 0), s => (s.ask ? '?' : 'n + 1'), { show: joined });
      fig.brace(s => corner(s, grow(), 0), s => corner(s, 0, 0), 'n', { show: s => s.join < 0.02 && s.n > 1, hue: 'cobalt' });
      fig.handle({
        at: s => { const q = place(s); return [q.left + (q.n + 1) * q.c / 2 + q.apart, q.bottom + q.n * q.c / 2]; },
        to: (p, s) => {
          /* Search the one-dimensional path for the point closest to the pointer. */
          let best = [Infinity, s.join];
          for (let i = 0; i <= 100; i++) {
            const q = place({ join: i / 100 });
            const d = Math.abs(q.left + (q.n + 1) * q.c / 2 + q.apart - p[0]);
            if (d < best[0]) best = [d, i / 100];
          }
          return { join: best[1] };
        },
        release: s => ({ join: s.join > 0.6 ? 1 : s.join < 0.25 ? 0 : s.join }),
        key: 'join', step: 0.1, hue: 'persimmon', name: 'Second staircase', valueText: s => `${Math.round(s.join * 100)} percent joined`
      });
    }
  });
  function stairSum(n) {
    return n <= 5 ? Array.from({ length: n }, (_, i) => i + 1).join(' + ') : `1 + 2 + \\cdots + ${n}`;
  }

  /* ---------- Sets as movable regions ---------- */
  const TOKENS = [[-1.65, 1.5], [-2.5, 0.35], [-1.25, -0.95], [-0.25, 1.15], [-0.2, -0.3], [1.3, 1.65], [2.45, 0.45], [1.05, -1], [-0.35, -2.2], [-4.2, 2.3], [-3.65, -1.9], [3.65, -1.95]];
  const RADII = [1.95, 2.2, 1.95];
  const NAMES = ['A', 'B', 'C'];
  const HOMES = [['ax', 'ay'], ['bx', 'by'], ['cx', 'cy']];
  const inSet = (s, k, x, y) => Math.hypot(x - s[HOMES[k][0]], y - s[HOMES[k][1]]) < RADII[k];
  const codeAt = (s, x, y) => { let code = 0; for (let k = 0; k < s.sets; k++) if (inSet(s, k, x, y)) code |= 1 << k; return code; };
  /* Every selection is a set of region codes, stored as a bit mask. These are the ones with a short name. */
  function maskOf(sets, test) {
    let mask = 0;
    for (let code = 0; code < 1 << sets; code++) if (test(!!(code & 1), !!(code & 2), !!(code & 4))) mask |= 1 << code;
    return mask;
  }
  const NAMED = [
    ['\\varnothing', () => false], ['U', () => true], ['A', a => a], ['B', (a, b) => b], ['C', (a, b, c) => c, 3],
    ['A \\cup B', (a, b) => a || b], ['A \\cap B', (a, b) => a && b], ['A \\setminus B', (a, b) => a && !b], ['B \\setminus A', (a, b) => b && !a],
    ['A^c', a => !a], ['B^c', (a, b) => !b], ['C^c', (a, b, c) => !c, 3], ['(A \\cup B)^c', (a, b) => !(a || b)], ['(A \\cap B)^c', (a, b) => !(a && b)], ['A \\mathbin{\\triangle} B', (a, b) => a !== b],
    ['A \\cup B^c', (a, b) => a || !b], ['A^c \\cup B', (a, b) => !a || b],
    ['A \\cup B \\cup C', (a, b, c) => a || b || c, 3], ['A \\cap B \\cap C', (a, b, c) => a && b && c, 3], ['(A \\cup B \\cup C)^c', (a, b, c) => !(a || b || c), 3],
    ['A \\cap C', (a, b, c) => a && c, 3], ['B \\cap C', (a, b, c) => b && c, 3], ['A \\cup C', (a, b, c) => a || c, 3], ['B \\cup C', (a, b, c) => b || c, 3],
    ['A \\cap (B \\cup C)', (a, b, c) => a && (b || c), 3], ['B \\cap (A \\cup C)', (a, b, c) => b && (a || c), 3], ['A \\cup (B \\cap C)', (a, b, c) => a || (b && c), 3], ['(A \\cup B) \\cap C', (a, b, c) => (a || b) && c, 3],
    ['(A \\cap B) \\cup C', (a, b, c) => (a && b) || c, 3], ['(A \\cap B) \\setminus C', (a, b, c) => a && b && !c, 3], ['A \\setminus (B \\cup C)', (a, b, c) => a && !b && !c, 3],
    ['B \\setminus (A \\cup C)', (a, b, c) => b && !a && !c, 3], ['C \\setminus (A \\cup B)', (a, b, c) => c && !a && !b, 3],
    ['(A \\cap C) \\setminus B', (a, b, c) => a && c && !b, 3], ['(B \\cap C) \\setminus A', (a, b, c) => b && c && !a, 3]
  ];
  function nameOf(sets, mask) {
    const hit = NAMED.find(row => (row[2] || 2) <= sets && maskOf(sets, row[1]) === mask);
    return hit ? hit[0] : null;
  }
  const regionWords = (code, sets) => {
    const inside = NAMES.slice(0, sets).filter((_, k) => code & (1 << k));
    return inside.length ? `Region in ${inside.join(' and ')} only` : 'Region outside every set';
  };

  W.register({
    id: 'reasoning.set-regions',
    title: 'Regions of overlapping sets',
    tags: ['reasoning', 'sets', 'logic', 'probability'],
    params: {
      sets: { default: 2, discrete: true },
      mask: { default: 8, min: 0, max: 255, discrete: true },
      ax: { default: -1.45, min: -5, max: 5 }, ay: { default: 0.3, min: -4, max: 4 },
      bx: { default: 1.3, min: -5, max: 5 }, by: { default: 0.3, min: -4, max: 4 },
      cx: { default: 0, min: -5, max: 5 }, cy: { default: -1.2, min: -4, max: 4 }
    },
    view: { x: [-5, 5], y: [-3.35, 3.35] }, equal: true, pad: 10, maxHeight: 440,
    derive(s) {
      const chosen = TOKENS.map((t, i) => [i + 1, codeAt(s, t[0], t[1])]).filter(q => s.mask & (1 << q[1])).map(q => q[0]);
      return { chosen, count: chosen.length, name: nameOf(s.sets, s.mask), gap: Math.hypot(s.ax - s.bx, s.ay - s.by) };
    },
    controls: [
      { type: 'segmented', key: 'sets', label: 'Number of sets', hideLabel: true, options: [{ value: 2, label: 'Two sets' }, { value: 3, label: 'Three sets' }] },
      { type: 'button', id: 'clear', label: 'Clear shading', set: { mask: 0 }, disabled: s => !s.mask }
    ],
    readout: [
      { label: 'Shaded set', value: s => (s.name ? `$${s.name}$` : 'a union of regions') },
      /* One formula per element, so a long list can wrap on a phone. */
      { label: 'Elements', value: s => (s.count ? s.chosen.map((v, i) => `$${i ? '' : '\\{'}${v}${i < s.count - 1 ? ',' : '\\}'}$`).join(' ') : '$\\varnothing$') }
    ],
    describe: s => `${s.sets} overlapping sets drawn as circles over the numbers 1 to 12. ${s.count ? `The shaded regions contain ${s.chosen.join(', ')}.` : 'The shaded regions contain no numbers.'}`,
    goals: {
      union: { solution: s => ({ mask: maskOf(s.sets, (a, b) => a || b) }), prompt: 'Shade $A \\cup B$.', check: s => s.mask === maskOf(s.sets, (a, b) => a || b) },
      difference: { solution: s => ({ mask: maskOf(s.sets, (a, b) => a && !b) }), prompt: 'Shade $A \\setminus B$.', check: s => s.mask === maskOf(s.sets, (a, b) => a && !b) },
      'symmetric-difference': { solution: s => ({ mask: maskOf(s.sets, (a, b) => a !== b) }), prompt: 'Shade the elements in exactly one of $A$ and $B$.', check: s => s.mask === maskOf(s.sets, (a, b) => a !== b) },
      'complement-of-union': { solution: s => ({ mask: maskOf(s.sets, (a, b) => !(a || b)) }), prompt: 'Shade $(A \\cup B)^c$.', check: s => s.mask === maskOf(s.sets, (a, b) => !(a || b)) },
      disjoint: { solution: { ax: -2.4, bx: 2.4 }, prompt: 'Move the sets until $A$ and $B$ share no point.', check: s => s.gap >= RADII[0] + RADII[1] },
      subset: { solution: s => (TOKENS.some(t => inSet(Object.assign({}, s, { ax: s.bx, ay: s.by }), 0, t[0], t[1])) ? { ax: s.bx, ay: s.by } : { ax: 1.3, ay: 0.3, bx: 1.3, by: 0.3 }), prompt: 'Move $A$ until every element of $A$ belongs to $B$.', check: s => TOKENS.every(t => !inSet(s, 0, t[0], t[1]) || inSet(s, 1, t[0], t[1])) && TOKENS.some(t => inSet(s, 0, t[0], t[1])) }
    },
    build(fig) {
      const on = Array.from({ length: 8 }, (_, code) => fig.follow(s => (s.mask & (1 << code) ? 1 : 0), 'snap'));
      for (let code = 0; code < 8; code++) {
        fig.region((x, y, s) => codeAt(s, x, y) === code, {
          fill: 'solid', opacity: () => clamp(on[code](), 0, 1), show: s => code < 1 << s.sets, cell: 5, frame: false, optional: true
        }).onPress((s, f) => f.set({ mask: s.mask ^ (1 << code) }, { source: 'learner' }), {
          label: s => regionWords(code, s.sets), pressed: s => !!(s.mask & (1 << code))
        });
      }
      const third = fig.follow(s => (s.sets === 3 ? 1 : 0), 'pop');
      NAMES.forEach((name, k) => {
        const center = s => [s[HOMES[k][0]], s[HOMES[k][1]]];
        fig.circle(center, () => RADII[k] * (k === 2 ? clamp(third(), 0, 1.1) : 1), { stroke: 'ink', width: 2.5, layer: 'main', show: s => k < s.sets });
      });
      fig.custom(ctx => TOKENS.map((t, i) => {
        const q = ctx.px(t);
        const lit = on[codeAt(ctx.state, t[0], t[1])]() > 0.5;
        const r = ctx.narrow ? 10.5 : 13;
        return ctx.el('g', {}, [
          ctx.el('circle', { cx: q[0], cy: q[1], r, fill: 'paper', stroke: lit ? 'paper' : 'muted', width: 1.75 }),
          ctx.el('text', { x: q[0], y: q[1] + (ctx.narrow ? 4 : 5), 'text-anchor': 'middle', class: ctx.narrow ? 'mf-num mf-num-sm' : 'mf-num', text: i + 1, fill: lit ? 'hue' : 'ink' })
        ]);
      }), { layer: 'front' }).el.setAttribute('pointer-events', 'none');

      const away = [2.35, 0.8, -1.05];
      const grip = (s, k) => [s[HOMES[k][0]] + Math.cos(away[k]) * RADII[k], s[HOMES[k][1]] + Math.sin(away[k]) * RADII[k]];
      /* Each name stays beside its knob, clear of the numbers, the knobs, the circles, and the names before it. */
      const spots = fig.follow(s => {
        const size = [22, 29];
        const present = NAMES.map((_, k) => k).filter(k => k < s.sets);
        const knobs = present.map(k => fig.px(grip(s, k)));
        const rims = present.map(k => [fig.px([s[HOMES[k][0]], s[HOMES[k][1]]]), RADII[k] * fig.unit]);
        const dots = TOKENS.map(t => fig.px(t));
        const taken = [];
        return NAMES.flatMap((_, k) => {
          if (k >= s.sets) return [0, 0];
          const [dx, dy] = freeSpot(fig, knobs[k], size, [15, 45], (x, y, angle) => {
            const hits = dots.reduce((sum, q) => sum + intoCircle(x, y, size, q, fig.narrow ? 13 : 16), 0) + knobs.reduce((sum, q) => sum + intoCircle(x, y, size, q, 14), 0)
              + taken.reduce((sum, q) => sum + Math.max(0, size[0] + 4 - Math.abs(x - q[0])) * Math.max(0, size[1] + 4 - Math.abs(y - q[1])) / 10, 0);
            const rim = rims.reduce((sum, [c, r]) => sum + Math.max(0, 13 - Math.abs(Math.hypot(x - c[0], y - c[1]) - r)), 0);
            const turn = Math.abs(Math.atan2(Math.sin(angle - away[k]), Math.cos(angle - away[k])));
            return (hits ? 150 + hits * 8 : 0) + rim * 2 + turn * 8;
          });
          taken.push([knobs[k][0] + dx, knobs[k][1] + dy]);
          return [dx, dy];
        });
      }, 'snap');
      NAMES.forEach((name, k) => {
        const [kx, ky] = HOMES[k];
        const arm = [Math.cos(away[k]) * RADII[k], Math.sin(away[k]) * RADII[k]];
        fig.handle({
          at: s => [s[kx] + arm[0], s[ky] + arm[1]],
          to: p => ({ [kx]: clamp(p[0] - arm[0], -4.9 + RADII[k], 4.9 - RADII[k]), [ky]: clamp(p[1] - arm[1], -3.25 + RADII[k], 3.25 - RADII[k]) }),
          step: 0.1, name: `Move set ${name}`, show: s => k < s.sets,
          valueText: s => `center ${s[kx].toFixed(1)}, ${s[ky].toFixed(1)}`
        });
        fig.label(s => { const q = fig.px(grip(s, k)); const d = spots(); return fig.world([q[0] + d[2 * k], q[1] + d[2 * k + 1]]); }, name,
          { prefer: 'c', pin: true, halo: true, hue: 'ink', size: 'lg', priority: 3, show: s => k < s.sets });
      });
    }
  });

  /* ---------- If P then Q, as a circuit ---------- */
  const caseBit = s => 1 << ((s.p ? 2 : 0) + (s.q ? 1 : 0));
  W.register({
    id: 'reasoning.implication-switch',
    title: 'If P then Q, as a circuit',
    tags: ['reasoning', 'logic', 'proof'],
    params: {
      p: { default: true }, q: { default: true },
      seen: { default: 8, min: 0, max: 15, discrete: true }
    },
    view: w => (w < 480 ? { x: [-5.4, 5.4], y: [-5.35, 3.8] } : { x: [-7.6, 7.6], y: [-4.3, 3.8] }), equal: true, maxHeight: 420,
    derive: s => ({ lamp: !s.p || s.q, cases: [0, 1, 2, 3].filter(i => (s.seen | caseBit(s)) & (1 << i)).length }),
    controls: [
      { type: 'toggle', key: 'p', label: '$P$ is true' },
      { type: 'toggle', key: 'q', label: '$Q$ is true' }
    ],
    readout: [{ label: '$P \\to Q$', value: s => (s.lamp ? 'true' : 'false') }],
    describe: s => `P is ${s.p ? 'true' : 'false'} and Q is ${s.q ? 'true' : 'false'}. The upper branch conducts when P is false, the lower one when Q is true. ${s.lamp
      ? 'Current reaches the lamp, so the implication is true.' : 'Both branches are open, the lamp is dark, and the implication is false.'}`,
    goals: {
      broken: { solution: { p: true, q: false }, prompt: 'Find the only case where "if $P$ then $Q$" is false.', check: s => s.p && !s.q },
      vacuous: { solution: { p: false, q: false }, prompt: 'Light the lamp while $Q$ is false.', check: s => !s.q && s.lamp },
      'all-cases': { solution: { seen: 15 }, prompt: 'Try all four cases.', check: s => s.cases === 4 }
    },
    build(fig) {
      fig.on('change', s => { if (!(s.seen & caseBit(s))) fig.set({ seen: s.seen | caseBit(s) }, { source: 'learner' }); });
      const top = fig.follow(s => (s.p ? 0 : 1), 'pop');
      const low = fig.follow(s => (s.q ? 1 : 0), 'pop');
      const glow = fig.follow(s => (s.lamp ? 1 : 0), 'settle');
      const Y = [2.6, 0];
      const MID = 1.3;
      /* The loop is wide enough for the words between its branches, also on a phone. */
      const C = -0.6;
      const [L, R, HINGE, TIP] = [-3.65, 2.45, C - 0.95, C + 0.95];
      const LAMP = [4, MID];
      const wire = (points, live) => {
        fig.polyline(points, { stroke: 'ink', width: 8, layer: 'main' });
        fig.polyline(points, { hue: 'marigold', stroke: s => (live(s) ? 'hue' : 'paper'), width: 4, layer: 'main' });
      };
      const always = () => true;
      wire([[-4.6, MID], [L, MID]], always);
      wire([[L, MID], [L, Y[0]], [HINGE, Y[0]]], always);
      wire([[L, MID], [L, Y[1]], [HINGE, Y[1]]], always);
      wire([[TIP, Y[0]], [R, Y[0]], [R, MID]], s => !s.p);
      wire([[TIP, Y[1]], [R, Y[1]], [R, MID]], s => s.q);
      wire([[R, MID], [LAMP[0] - 0.8, MID]], s => s.lamp);

      /* Battery */
      fig.rect([-4.75, MID], 0.95, 1.7, { center: true, fill: 'marigold', stroke: 'ink', round: 5 });
      fig.rect([-4.75, MID + 1.0], 0.42, 0.26, { center: true, fill: 'ink', stroke: 'ink', round: 1.5 });
      fig.segment([-4.98, MID + 0.32], [-4.52, MID + 0.32], { stroke: 'ink', width: 2.5 });
      fig.segment([-4.75, MID + 0.09], [-4.75, MID + 0.55], { stroke: 'ink', width: 2.5 });

      /* Lamp: rays, glass, filament */
      fig.custom(ctx => {
        const g = clamp(glow(), 0, 1);
        const c = ctx.px(LAMP);
        const r = ctx.unit * 0.8;
        const rays = Array.from({ length: 8 }, (_, i) => {
          const a = (i + 0.5) * Math.PI / 4;
          const from = r + ctx.unit * 0.2;
          const to = from + ctx.unit * 0.36 * g;
          return `M${c[0] + Math.cos(a) * from} ${c[1] + Math.sin(a) * from}L${c[0] + Math.cos(a) * to} ${c[1] + Math.sin(a) * to}`;
        }).join('');
        const k = ctx.unit * 0.3;
        return [
          g > 0.04 ? ctx.el('path', { d: rays, hue: 'marigold', stroke: 'hue', width: 3.5, opacity: g }) : null,
          ctx.el('circle', { cx: c[0], cy: c[1], r, fill: 'paper', stroke: 'none' }),
          ctx.el('circle', { cx: c[0], cy: c[1], r, hue: 'marigold', fill: g, stroke: 'ink', width: 2.5 }),
          ctx.el('path', { d: `M${c[0] - k} ${c[1] + k * 1.2}L${c[0] - k} ${c[1] - k * 0.4}L${c[0]} ${c[1] + k * 0.5}L${c[0] + k} ${c[1] - k * 0.4}L${c[0] + k} ${c[1] + k * 1.2}`, stroke: 'ink', width: 2.25 })
        ];
      }, { key: true });

      /* Levers */
      const words = [s => (s.p ? '$P$ true: open' : '$P$ false: closed'), s => (s.q ? '$Q$ true: closed' : '$Q$ false: open')];
      [[Y[0], top, 'p'], [Y[1], low, 'q']].forEach(([y, closed, key], i) => {
        const tip = () => { const a = (1 - closed()) * 0.5; return [HINGE + 1.9 * Math.cos(a), y + 1.9 * Math.sin(a)]; };
        fig.segment([HINGE, y], tip, { stroke: 'ink', width: 8 });
        fig.segment([HINGE, y], tip, { stroke: i ? 'cobalt' : 'persimmon', width: 4 });
        fig.point([HINGE, y], { r: 6.5, hue: i ? 'cobalt' : 'persimmon', stroke: 'ink', width: 2 });
        fig.point([TIP, y], { r: 5, fill: 'paper', stroke: 'ink', width: 2 });
        fig.rect([C, y + 0.42], 3, 1.5, { center: true, fill: 0, stroke: false, layer: 'top' }).onPress(
          (s, f) => f.set({ [key]: !s[key] }, { source: 'learner' }),
          { role: 'switch', label: i ? 'Lower switch, closed when Q is true' : 'Upper switch, closed when P is false', pressed: s => (i ? s.q : !s.p) });
        fig.label([C, y], words[i], { text: true, prefer: 's', r: 7, hue: i ? 'cobalt' : 'persimmon', size: 'sm', pin: true, halo: false });
      });

      /* The four cases, filled in as they are tried. */
      const cards = [[1, 1], [1, 0], [0, 1], [0, 0]];
      const spots = () => (fig.narrow
        ? cards.map((_, i) => [(i % 2 ? 1 : -1) * 2.7, i < 2 ? -2.55 : -4.35])
        : cards.map((_, i) => [(i - 1.5) * 3.7, -2.85]));
      fig.tiles(s => cards.map((c, i) => {
        const now = caseBit(s) === 1 << (c[0] * 2 + c[1]);
        const [x, y] = spots()[i];
        return { x, y, w: fig.narrow ? 5.2 : 3.4, h: fig.narrow ? 1.5 : 1.7, hue: 'marigold', fill: now ? 'soft' : 'paper', stroke: now ? 'ink' : 'grid', line: now ? 2.5 : 1.75 };
      }), { optional: true });
      cards.forEach((c, i) => {
        const value = !c[0] || c[1];
        const bit = 1 << (c[0] * 2 + c[1]);
        const known = s => !!((s.seen | caseBit(s)) & bit);
        fig.label(() => { const q = spots()[i]; return [q[0] - (fig.narrow ? fig.len(12) : 0), q[1] + (fig.narrow ? 0 : 0.36)]; }, () => `P\\,\\text{${c[0] ? 'T' : 'F'}}${fig.narrow ? '\\enspace' : '\\quad'} Q\\,\\text{${c[1] ? 'T' : 'F'}}`, { prefer: 'c', pin: true, size: 'sm' });
        fig.custom(ctx => {
          const q = spots()[i];
          const at = ctx.px([q[0] + (ctx.narrow ? fig.len(38) : 0), q[1] - (ctx.narrow ? 0 : 0.36)]);
          if (!known(ctx.state)) return ctx.el('path', { d: `M${at[0] - 5} ${at[1]}h10`, stroke: 'grid', width: 3 });
          return value
            ? ctx.el('circle', { cx: at[0], cy: at[1], r: 7.5, hue: 'marigold', fill: 'solid', stroke: 'ink', width: 2 })
            : ctx.el('path', { d: `M${at[0] - 5.5} ${at[1] - 5.5}l11 11m0 -11l-11 11`, stroke: 'ink', width: 3 });
        });
      });
    }
  });

  /* ---------- Four triangles, two arrangements ---------- */
  const SIDE = 10;
  W.register({
    id: 'reasoning.pythagoras-dissection',
    title: 'Four triangles, two arrangements',
    tags: ['reasoning', 'proof', 'geometry'],
    params: {
      a: { default: 3.5, min: 2, max: 8, step: 0.1 },
      slide: { default: 0, min: 0, max: 1 }
    },
    view: { x: [-1.4, 11.4], y: [-1.7, 11] }, equal: true, maxHeight: 430,
    derive: s => ({ b: SIDE - s.a, cc: s.a * s.a + (SIDE - s.a) * (SIDE - s.a) }),
    controls: [
      { type: 'slider', key: 'slide', label: 'Slide', min: 0, max: 1, step: 0.005, format: v => `${Math.round(v * 100)}%` },
      { type: 'button', id: 'swap', label: 'Swap arrangement', set: s => ({ slide: s.slide > 0.5 ? 0 : 1 }), animate: { stiffness: 26, damping: 10.4 } }
    ],
    readout: [
      { label: '$a^2 + b^2$', value: s => `${s.a.toFixed(1)}² + ${s.b.toFixed(1)}² = ${(s.a * s.a + s.b * s.b).toFixed(2)}`, hue: 'persimmon' },
      { label: '$c^2$', value: s => s.cc.toFixed(2), hue: 'persimmon' }
    ],
    describe: s => `Four equal right triangles with legs ${s.a.toFixed(1)} and ${s.b.toFixed(1)} inside a square of side 10. ${s.slide < 0.02
      ? 'They leave one tilted square whose side is the hypotenuse c.' : s.slide > 0.98 ? 'They leave two squares, with sides a and b.' : 'The triangles are sliding between two arrangements.'} The uncovered area is ${s.cc.toFixed(2)}.`,
    goals: {
      'two-squares': { solution: { slide: 1 }, prompt: 'Slide the triangles until the uncovered area splits into two squares.', goal: { state: 'slide', between: [0.98, 1] } },
      isosceles: { solution: { a: 5 }, prompt: 'Make the two legs equal.', goal: { state: 'a', near: 5, tolerance: 0.051 } }
    },
    build(fig) {
      fig.rect([0, 0], SIDE, SIDE, { hue: 'persimmon', fill: 'soft', stroke: 'ink', width: 2.5, layer: 'fill' });
      /* Triangle vertices in the c-square arrangement and the translation that leads to the other one. */
      const pieces = [
        s => [[[0, 0], [s.a, 0], [0, s.b]], [0, 0], 0],
        s => [[[SIDE, SIDE], [s.b, SIDE], [SIDE, s.a]], [-s.b, -s.a], phase(s.slide, 0, 0.5)],
        s => [[[SIDE, 0], [s.a, 0], [SIDE, s.a]], [0, s.b], phase(s.slide, 0.5, 1)],
        s => [[[0, SIDE], [s.b, SIDE], [0, s.b]], [s.a, 0], phase(s.slide, 0.5, 1)]
      ];
      pieces.forEach(piece => fig.polygon(s => {
        const [points, move, t] = piece(s);
        return points.map(p => [p[0] + move[0] * t, p[1] + move[1] * t]);
      }, { hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2.25, key: true }));

      const start = s => s.slide < 0.02;
      const end = s => s.slide > 0.98;
      fig.label([SIDE / 2, SIDE / 2], 'c^2', { prefer: 'c', size: 'lg', show: start });
      fig.label(s => [s.a / 2, s.b + s.a / 2], 'a^2', { prefer: 'c', size: 'lg', show: end });
      fig.label(s => [s.a + s.b / 2, s.b / 2], 'b^2', { prefer: 'c', size: 'lg', show: end });
      fig.label(s => [s.a / 2, s.b / 2], 'c', { prefer: s => Math.atan2(s.a, s.b), show: start, r: 6 });
      fig.measure(s => [s.a, 0], [0, 0], 'a', { offset: 20 });
      fig.measure([SIDE, 0], s => [s.a, 0], 'b', { offset: 20 });
      fig.measure([0, 0], s => [0, s.b], 'b', { offset: 14, show: start });
      fig.measure(s => [0, s.b], [0, SIDE], 'a', { offset: 14, show: start });
      fig.measure([0, 0], s => [0, s.b], 'b', { offset: 14, show: end });
      fig.measure(s => [0, s.b], [0, SIDE], 'a', { offset: 14, show: end });
      fig.handle({ x: 'a', y: 0, axis: 'x', snap: 0.1, name: 'Split between a and b', hue: 'persimmon', valueText: s => `a is ${s.a.toFixed(1)}, b is ${s.b.toFixed(1)}` });
    }
  });

  /* ---------- Difference of two squares ---------- */
  const BIG = 7;
  W.register({
    id: 'reasoning.visual-proof-difference-squares',
    title: 'A square minus a square',
    tags: ['reasoning', 'proof', 'algebra'],
    params: {
      b: { default: 3, min: 1, max: 6, step: 0.5 },
      move: { default: 0, min: 0, max: 1 }
    },
    view: { x: [0, 13], y: [0, 7] }, equal: true, maxHeight: 400, pad: { l: 68, r: 16, t: 54, b: 52 },
    derive: s => ({ a: BIG, sum: BIG + s.b, diff: BIG - s.b, area: BIG * BIG - s.b * s.b }),
    controls: [
      { type: 'slider', key: 'b', label: 'Side $b$' },
      { type: 'button', id: 'cut', label: 'Cut and move', set: s => ({ move: s.move > 0.5 ? 0 : 1 }), animate: { stiffness: 24, damping: 10 } }
    ],
    readout: [
      { label: '$a^2 - b^2$', value: s => `49 − ${num(s.b * s.b)} = ${num(s.area)}` },
      { label: '$(a+b)(a-b)$', value: s => `${num(s.sum)} × ${num(s.diff)} = ${num(s.area)}` }
    ],
    describe: s => (s.move > 0.98
      ? `The two pieces form a rectangle ${num(s.sum)} wide and ${num(s.diff)} high, with area ${num(s.area)}.`
      : `A square of side 7 with a corner square of side ${num(s.b)} marked for removal. The rest has area ${num(s.area)} and is cut into two rectangles.`),
    goals: {
      rearranged: { solution: { move: 1 }, prompt: 'Turn the L-shape into one rectangle.', goal: { state: 'move', between: [0.98, 1] } },
      'twenty-four': { solution: { b: 5 }, prompt: 'Choose $b$ so that $a^2 - b^2 = 24$.', goal: { state: 'area', near: 24, tolerance: 0.01 } }
    },
    build(fig) {
      /* At the start the right side needs room for a label, at the end the left side does. */
      const shift = s => lerp((13 - BIG) / 2 - Math.min(2, fig.len(24)), (13 - BIG - s.b) / 2, phase(s.move, 0.2, 1));
      const at = (s, x, y) => [shift(s) + x, y];
      const out = s => phase(s.move, 0, 0.3);
      const go = s => phase(s.move, 0.28, 1);
      const start = s => s.move < 0.02;
      const end = s => s.move > 0.98;

      fig.polygon(s => [at(s, 0, 0), at(s, BIG, 0), at(s, BIG, BIG), at(s, 0, BIG)], { stroke: 'grid', dash: '6 7', width: 2, layer: 'back', optional: true });
      fig.tiles(s => {
        const [x, y] = at(s, BIG - s.b / 2 + out(s) * 1.1, BIG - s.b / 2 + out(s) * 0.5);
        return out(s) < 0.995 ? [{ x, y, w: s.b, h: s.b, turn: -0.22 * out(s), hue: 'persimmon', fill: 'soft', opacity: 1 - out(s) }] : [];
      }, { dash: '7 6', optional: true });
      fig.tiles(s => { const [x, y] = at(s, BIG / 2, s.diff / 2); return [{ x, y, w: BIG, h: s.diff, hue: 'cobalt', fill: 'solid' }]; }, { key: true, width: 2.25 });

      /* The upper piece turns a quarter turn while its center follows an arc to the right end of the lower one. */
      const upper = s => {
        const t = go(s);
        const from = [s.diff / 2, BIG - s.b / 2];
        const to = [BIG + s.b / 2, s.diff / 2];
        const via = [Math.max(BIG, to[0]) + 0.4, BIG + 0.4];
        const p = mix(mix(from, via, t), mix(via, to, t), t);
        return { x: shift(s) + p[0], y: p[1], w: s.diff, h: s.b, turn: -Math.PI / 2 * t };
      };
      fig.tiles(s => [Object.assign(upper(s), { hue: 'teal', fill: 'solid' })], { key: true, width: 2.25 });

      fig.label(s => { const q = at(s, BIG / 2, s.diff / 2); return q; }, 'a(a-b)', { prefer: 'c', hue: 'paper', pin: true, show: s => s.diff * fig.unit > (start(s) && Math.abs(BIG / 2 - s.diff) * fig.unit < 52 ? 45 : 24) });
      /* The formula of the upper piece sits inside when the piece is large enough on this screen, else right above it. */
      const inside = s => lerp(s.diff, s.b, go(s)) * fig.unit > 80 && lerp(s.b, s.diff, go(s)) * fig.unit > 30;
      fig.label(s => { const q = upper(s); return [q.x, q.y]; }, 'b(a-b)', { prefer: 'c', pin: true, hue: 'paper', show: inside });
      fig.label(s => { const q = upper(s); return start(s) ? [Math.min(q.x, q.x + s.diff / 2 - fig.len(41)), q.y + s.b / 2] : [q.x, q.y + s.diff / 2]; }, 'b(a-b)', { prefer: 'n', r: 5, pin: true, hue: 'teal', show: s => !inside(s) && (start(s) || end(s)) });
      fig.label(s => at(s, BIG - s.b * 0.42, BIG - s.b * 0.42), 'b^2', { prefer: 'c', pin: true, hue: 'persimmon', show: s => start(s) && s.b * fig.unit > 38 });

      fig.brace(s => at(s, BIG, 0), s => at(s, 0, 0), 'a', { show: start });
      fig.brace(s => at(s, 0, 0), s => at(s, 0, BIG), 'a', { show: start });
      fig.brace(s => at(s, BIG - s.b, BIG), s => at(s, BIG, BIG), 'b', { show: start });
      fig.brace(s => at(s, BIG, s.diff), s => at(s, BIG, 0), 'a-b', { show: start });
      fig.brace(s => at(s, BIG + s.b, 0), s => at(s, 0, 0), 'a+b', { show: end });
      fig.brace(s => at(s, 0, 0), s => at(s, 0, s.diff), 'a-b', { show: end });
      fig.handle({
        at: s => at(s, s.diff, s.diff),
        to: (p, s) => ({ b: BIG - ((p[0] - shift(s)) + p[1]) / 2 }),
        key: 'b', snap: 0.5, step: 0.5, hue: 'persimmon', name: 'Corner of the removed square', valueText: s => `b is ${num(s.b)}`,
        show: start
      });
    }
  });
  function num(v) { return String(Math.round(v * 100) / 100); }
})(typeof window !== 'undefined' ? window : globalThis);
