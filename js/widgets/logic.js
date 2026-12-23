/* Logic widgets: truth tables, quantifiers, and relations. The interface is described in docs/widget-sdk.md. */
(function (root) {
  'use strict';

  const W = root.MathWidgets;
  if (!W) return;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const range = n => Array.from({ length: Math.max(0, n) }, (_, i) => i);
  const has = (mask, i) => !!(mask & (1 << i));
  const S = String.raw;

  /* ----- Drawing helpers for fig.custom. Positions are pixels. ----- */
  const print = (ctx, x, y, text, look) => ctx.el('text', Object.assign({ x, y: y + 5, 'text-anchor': 'middle', class: 'mf-num', text }, look));
  const small = (ctx, x, y, text, look) => print(ctx, x, y - 0.8, text, Object.assign({ class: 'mf-num mf-num-sm' }, look));
  /* A rounded rectangle as a path: on a <rect>, the paint option `width` would collide with the size. */
  const box = (ctx, cx, cy, w, h, look = {}) => {
    const r = Math.max(0, Math.min(look.round === undefined ? 6 : look.round, w / 2, h / 2));
    const [x, y] = [cx - w / 2, cy - h / 2];
    const d = `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z`;
    return ctx.el('path', Object.assign({ d }, look, { round: undefined }));
  };
  const line = (ctx, a, b, look) => ctx.el('path', Object.assign({ d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}` }, look));
  const tick = (ctx, x, y, r, look) => ctx.el('path', Object.assign({ d: `M${x - r} ${y + r * 0.1}L${x - r * 0.25} ${y + r * 0.8}L${x + r} ${y - r * 0.75}`, width: 3 }, look));
  const cross = (ctx, x, y, r, look) => ctx.el('path', Object.assign({ d: `M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, width: 3 }, look));
  /* An invisible area that takes the press. */
  const pad = (fig, at, w, h, show, press, options) => fig.rect(at, w, h, { center: true, fill: 0, stroke: false, layer: 'top', show }).onPress(press, options);

  /* ---------- Truth table ---------- */
  /* Each formula: TeX, words, value. */
  const FORMULAS = {
    and: [S`P \wedge Q`, 'P and Q', (p, q) => p && q],
    or: [S`P \vee Q`, 'P or Q', (p, q) => p || q],
    xor: [S`P \oplus Q`, 'exactly one of P and Q', (p, q) => p !== q],
    if: [S`P \to Q`, 'if P then Q', (p, q) => !p || q],
    iff: [S`P \leftrightarrow Q`, 'P if and only if Q', (p, q) => p === q],
    converse: [S`Q \to P`, 'if Q then P', (p, q) => !q || p],
    inverse: [S`\neg P \to \neg Q`, 'if not P then not Q', (p, q) => p || !q],
    contra: [S`\neg Q \to \neg P`, 'if not Q then not P', (p, q) => q || !p],
    'if-not': [S`P \to \neg Q`, 'if P then not Q', (p, q) => !p || !q],
    'not-if': [S`\neg(P \to Q)`, 'not (if P then Q)', (p, q) => !(!p || q)],
    'p-and-not-q': [S`P \wedge \neg Q`, 'P and not Q', (p, q) => p && !q],
    'not-p-or-q': [S`\neg P \vee Q`, 'not P, or Q', (p, q) => !p || q],
    'not-and': [S`\neg(P \wedge Q)`, 'not (P and Q)', (p, q) => !(p && q)],
    'or-nots': [S`\neg P \vee \neg Q`, 'not P or not Q', (p, q) => !p || !q],
    'not-or': [S`\neg(P \vee Q)`, 'not (P or Q)', (p, q) => !(p || q)],
    'and-nots': [S`\neg P \wedge \neg Q`, 'not P and not Q', (p, q) => !p && !q]
  };
  const KEYS = Object.keys(FORMULAS);
  const CASES = [[true, true], [true, false], [false, true], [false, false]];
  const column = key => (FORMULAS[key] ? CASES.reduce((mask, c, i) => mask | (FORMULAS[key][2](c[0], c[1]) ? 1 << i : 0), 0) : 0);
  /* What a learner may compare each formula with. */
  const RIVALS = { if: ['converse', 'inverse', 'contra'], 'not-if': ['inverse', 'if-not', 'p-and-not-q'], 'not-and': ['and-nots', 'or-nots'], 'not-or': ['or-nots', 'and-nots'] };
  const twinOf = f => (RIVALS[f] || KEYS).find(k => k !== f && column(k) === column(f));
  const BASIC = ['and', 'or', 'if'];
  const truthWord = v => (v ? 'true' : 'false');

  W.register({
    id: 'logic.truth-table',
    title: 'Truth table',
    tags: ['logic', 'reasoning', 'proof'],
    params: {
      f: { default: 'if', options: KEYS, label: 'Formula' },
      g: { default: 'none', options: ['none'].concat(KEYS), label: 'Second formula, for comparison' },
      fill: { default: true, label: 'The learner fills the column' },
      known: { default: 0, min: 0, max: 15, discrete: true, label: 'Filled rows, as bits' },
      truth: { default: 0, min: 0, max: 15, discrete: true, label: 'Rows filled with true, as bits' },
      row: { default: -1, min: -1, max: 3, step: 1, discrete: true, label: 'Marked row, or -1' }
    },
    view: w => (w < 480 ? { x: [-5, 5], y: [-0.1, 6.85] } : { x: [-6.7, 6.7], y: [-0.1, 5.75] }), equal: true, maxHeight: 400, pad: 6,
    derive(s) {
      const pair = s.g !== 'none';
      const filling = s.fill && !pair;
      const [a, b] = [column(s.f), column(s.g)];
      const differ = pair ? range(4).filter(i => has(a, i) !== has(b, i)) : [];
      return {
        pair, filling, fColumn: a, gColumn: b, differ, same: pair && !differ.length,
        filled: range(4).filter(i => has(s.known, i)).length,
        right: range(4).filter(i => has(s.known, i) && has(s.truth, i) === has(a, i)).length
      };
    },
    controls: [
      { type: 'segmented', key: 'f', label: 'Formula', hideLabel: true, options: BASIC.map(k => ({ value: k, label: `$${FORMULAS[k][0]}$` })), show: s => !s.pair && BASIC.includes(s.f) }
    ].concat(Object.keys(RIVALS).map(f => (
      { type: 'segmented', key: 'g', label: 'Compare with', hue: 'persimmon', options: RIVALS[f].map(k => ({ value: k, label: `$${FORMULAS[k][0]}$` })), show: s => s.f === f && (!s.filling || s.filled === 4) }
    )), [
      { type: 'button', id: 'clear', label: 'Clear', set: { known: 0, truth: 0, row: -1, g: 'none' }, show: s => s.fill, disabled: s => !s.known && !s.pair }
    ]),
    readout: [
      { label: 'Rows filled', value: s => `${s.filled} of 4`, show: s => s.filling && s.filled < 4 },
      { label: 'Rows right', value: s => `${s.right} of 4`, show: s => s.filling && s.filled === 4 },
      { label: 'The columns', value: s => (s.same ? 'agree in every row' : `differ in ${s.differ.length} of 4 rows`), show: s => s.pair }
    ],
    describe(s) {
      const rows = CASES.map((c, i) => {
        const own = s.filling ? (has(s.known, i) ? truthWord(has(s.truth, i)) : 'not filled') : truthWord(has(s.fColumn, i));
        return `P ${truthWord(c[0])}, Q ${truthWord(c[1])}: ${own}${s.pair ? ` and ${truthWord(has(s.gColumn, i))}` : ''}`;
      }).join('. ');
      const names = `"${FORMULAS[s.f][1]}"${s.pair ? ` and "${FORMULAS[s.g][1]}"` : ''}`;
      const end = s.pair ? (s.same ? ' The two columns agree in every row.' : ` The two columns differ in ${s.differ.length} of 4 rows.`) : s.filling && s.filled === 4 ? ` ${s.right} of 4 rows are right.` : '';
      return `Truth table for ${names}. ${rows}.${end}${s.row >= 0 ? ` Row ${s.row + 1} is marked.` : ''}`;
    },
    goals: {
      column: { solution: s => ({ fill: true, g: 'none', known: 15, truth: s.fColumn }), prompt: 'Fill the column. One tap gives true, two give false.', check: s => s.filling && s.right === 4 },
      equivalent: { solution: s => (twinOf(s.f) ? { g: twinOf(s.f) } : { f: 'if', g: 'contra' }), prompt: 'Find the formula whose column agrees in every row.', check: s => s.same && s.g !== s.f },
      split: {
        solution: s => { const g = s.pair && s.differ.length ? s.g : KEYS.find(k => column(k) !== s.fColumn && (RIVALS[s.f] || KEYS).includes(k)); return { g, row: range(4).find(i => has(s.fColumn, i) !== has(column(g), i)) }; },
        prompt: 'Press a row where the two columns differ.', check: s => s.pair && s.differ.includes(s.row)
      }
    },
    build(fig) {
      const pair = fig.follow(s => (s.pair ? 1 : 0), 'glide');
      const lit = fig.follow(s => range(4).map(i => (!s.filling || has(s.known, i) ? 1 : 0)), 'pop');
      const marker = fig.follow(s => (s.row >= 0 ? s.row : 0), 'glide');
      /* Column centers, row height, and header height in world units. */
      const at = () => (fig.narrow
        ? { p: -4.25, q: -2.95, bar: -2.2, f: lerp(1.4, -0.6, pair()), g: lerp(4, 2.35, pair()), mark: 4.4, w: 2.3, row: 1.38, wide: 9.8 }
        : { p: -5.7, q: -4.1, bar: -3.1, f: lerp(1.9, -0.75, pair()), g: lerp(5.4, 3.05, pair()), mark: 5.9, w: 2.7, row: 1.14, wide: 13.4 });
      const rowY = i => (3.5 - i) * at().row + 0.02;
      const headY = () => 4 * at().row + (fig.narrow ? 0.62 : 0.55);
      const head = text => (fig.narrow ? S`{\small ${text}}` : text);
      const word = (ctx, v) => (ctx.unit < 28 ? (v ? 'T' : 'F') : truthWord(v));

      fig.custom(ctx => {
        const g = at();
        const s = ctx.state;
        const out = [];
        if (s.row >= 0 && s.pair) {
          const c = ctx.px([0, rowY(marker())]);
          out.push(box(ctx, c[0], c[1], ctx.len(g.wide), ctx.len(g.row * 0.96), { hue: 'marigold', fill: 'soft', stroke: 'hue', width: 2.25, round: 10 }));
        }
        range(4).forEach(i => {
          const y = ctx.px([0, rowY(i) + g.row / 2])[1];
          out.push(line(ctx, [ctx.px([-g.wide / 2, 0])[0], y], [ctx.px([g.wide / 2, 0])[0], y], { stroke: i ? 'grid' : 'ink', width: i ? 1.25 : 2 }));
        });
        const x = ctx.px([g.bar, 0])[0];
        out.push(line(ctx, [x, ctx.px([0, headY() + 0.42])[1]], [x, ctx.px([0, 0.06])[1]], { stroke: 'ink', width: 2 }));
        return out;
      }, { layer: 'fill' });

      ['p', 'q'].forEach((key, k) => {
        fig.label(() => [at()[key], headY()], key.toUpperCase(), { prefer: 'c', pin: true });
        fig.custom(ctx => CASES.map((c, i) => {
          const q = ctx.px([at()[key], rowY(i)]);
          return print(ctx, q[0], q[1], word(ctx, c[k]), { fill: c[k] ? 'ink' : 'muted' });
        }));
      });
      fig.label(() => [at().f, headY()], s => head(FORMULAS[s.f][0]), { prefer: 'c', pin: true, hue: 'cobalt' });
      fig.label(() => [at().g, headY()], s => (s.pair ? head(FORMULAS[s.g][0]) : ''), { prefer: 'c', pin: true, hue: 'persimmon', show: s => s.pair });

      const chip = (ctx, x, i, value, hue, grow) => {
        const c = ctx.px([x, rowY(i)]);
        const w = ctx.len(at().w * 0.8) * lerp(0.8, 1, grow);
        const h = ctx.len(at().row * 0.7) * lerp(0.8, 1, grow);
        return [
          box(ctx, c[0], c[1], w, h, { hue, fill: value ? 'solid' : 'paper', stroke: value ? 'edge' : 'hue', width: 2.25, round: 9 }),
          print(ctx, c[0], c[1], word(ctx, value), { hue, fill: value ? 'paper' : 'hue' })
        ];
      };
      fig.custom(ctx => {
        const s = ctx.state;
        return [].concat(...range(4).map(i => {
          if (s.filling && !has(s.known, i)) {
            const c = ctx.px([at().f, rowY(i)]);
            return [box(ctx, c[0], c[1], ctx.len(at().w * 0.8), ctx.len(at().row * 0.7), { fill: 'paper', stroke: 'muted', width: 2, dash: '5 5', round: 9 }), print(ctx, c[0], c[1], '?', { fill: 'muted' })];
          }
          return chip(ctx, at().f, i, has(s.filling ? s.truth : s.fColumn, i), 'cobalt', lit()[i]);
        }));
      }, { key: true });
      fig.custom(ctx => [].concat(...range(4).map(i => {
        const s = ctx.state;
        const c = ctx.px([at().mark, rowY(i)]);
        const off = s.differ.includes(i);
        return chip(ctx, at().g, i, has(s.gColumn, i), 'persimmon', 1).concat(off
          ? cross(ctx, c[0], c[1], 5.5, { hue: 'rose', stroke: 'hue' })
          : tick(ctx, c[0], c[1], 6.5, { hue: 'jade', stroke: 'hue' }));
      })), { show: s => s.pair, opacity: () => clamp(pair(), 0, 1) });

      range(4).forEach(i => {
        const name = `Row ${i + 1}, P ${truthWord(CASES[i][0])}, Q ${truthWord(CASES[i][1])}`;
        pad(fig, () => [0, rowY(i)], () => at().wide, () => at().row, s => s.filling || s.pair, (s, f) => {
          if (s.pair) { f.set({ row: s.row === i ? -1 : i }, { source: 'learner' }); return; }
          const bit = 1 << i;
          f.set(has(s.known, i) ? { truth: s.truth ^ bit } : { known: s.known | bit, truth: s.truth | bit }, { source: 'learner' });
        }, {
          label: s => (s.pair ? `${name}: ${truthWord(has(s.fColumn, i))} and ${truthWord(has(s.gColumn, i))}` : `${name}: ${has(s.known, i) ? truthWord(has(s.truth, i)) : 'empty'}`),
          pressed: s => (s.pair ? s.row === i : has(s.known, i) && has(s.truth, i))
        });
      });
    }
  });

  /* ---------- Quantifiers over a small domain ---------- */
  const LOCKS = 3;
  const KEYRING = 4;
  W.register({
    id: 'logic.quantifiers',
    title: 'Every and some',
    tags: ['logic', 'reasoning', 'proof', 'sets'],
    params: {
      mode: { default: 'one', options: ['one', 'two'], label: 'Number of quantifiers' },
      n: { default: 4, min: 0, max: 6, step: 1, discrete: true, label: 'Lamps' },
      on: { default: 5, min: 0, max: 63, discrete: true, label: 'Lamps that are on, as bits' },
      rows: { default: 3, min: 1, max: LOCKS, step: 1, discrete: true, label: 'Locks' },
      cols: { default: 3, min: 1, max: KEYRING, step: 1, discrete: true, label: 'Keys' },
      cells: { default: [1, 2, 0], discrete: true, label: 'For each lock, the keys that open it, as bits' },
      symbols: { default: true, label: 'Write the lamp sentences in symbols too' }
    },
    view: w => (w < 480 ? { x: [-5, 5], y: [-0.05, 7.85] } : { x: [-6.7, 6.7], y: [-0.05, 6.45] }), equal: true, maxHeight: 400, pad: 6,
    derive(s) {
      const lamps = range(s.n).map(i => has(s.on, i));
      const lit = lamps.filter(Boolean).length;
      const mask = (1 << s.cols) - 1;
      const locks = range(s.rows).map(i => (s.cells[i] || 0) & mask);
      const master = range(s.cols).filter(j => locks.every(r => has(r, j)));
      const stuck = range(s.rows).filter(i => !locks[i]);
      return {
        lamps, lit, everyOn: lit === s.n, someOff: lit < s.n, someOn: lit > 0, everyOff: lit === 0,
        locks, master, stuck, everyLock: !stuck.length, oneKey: master.length > 0
      };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Scene', hideLabel: true, options: [{ value: 'one', label: 'Lamps' }, { value: 'two', label: 'Locks and keys' }] },
      { type: 'stepper', key: 'n', label: 'Lamps', show: s => s.mode === 'one' },
      { type: 'stepper', key: 'cols', label: 'Keys', show: s => s.mode === 'two' }
    ],
    describe(s) {
      if (s.mode === 'one') {
        const lamps = s.n ? `${s.n} ${s.n === 1 ? 'lamp' : 'lamps'}, ${s.lit} on and ${s.n - s.lit} off.` : 'An empty shelf with no lamps.';
        return `${lamps} "Every lamp is on" is ${s.everyOn}. "Some lamp is off" is ${s.someOff}. "Some lamp is on" is ${s.someOn}. "Every lamp is off" is ${s.everyOff}.`;
      }
      const locks = s.locks.map((r, i) => { const keys = range(s.cols).filter(j => has(r, j)).map(j => j + 1); return `Lock ${i + 1} opens with ${keys.length ? `key ${keys.join(' and key ')}` : 'no key'}.`; }).join(' ');
      return `${locks} "Every lock has a key" is ${s.everyLock}. "One key opens them all" is ${s.oneKey}.`;
    },
    goals: {
      vacuous: { solution: { mode: 'one', n: 0 }, prompt: 'Make "every lamp is on" and "every lamp is off" true together.', check: s => s.mode === 'one' && s.everyOn && s.everyOff },
      counterexample: { solution: s => { const n = Math.max(2, s.n); return { mode: 'one', n, on: (1 << n) - 2 }; }, prompt: 'Break "every lamp is on" with a single lamp.', check: s => s.mode === 'one' && s.n > 1 && s.lit === s.n - 1 },
      swap: { solution: s => ({ mode: 'two', rows: Math.max(2, s.rows), cols: Math.max(2, s.cols), cells: range(LOCKS).map(i => 1 << (i % Math.max(2, s.cols))) }), prompt: 'Give every lock a key, with no key that opens them all.', check: s => s.mode === 'two' && s.everyLock && !s.oneKey },
      shared: { solution: s => ({ mode: 'two', cells: s.cells.map(r => r | 1) }), prompt: 'Make one key that opens every lock.', check: s => s.mode === 'two' && s.oneKey }
    },
    build(fig) {
      const one = s => s.mode === 'one';
      const two = s => s.mode === 'two';
      const glow = fig.follow(s => range(6).map(i => (has(s.on, i) ? 1 : 0)), 'settle');
      const here = fig.follow(s => range(6).map(i => (i < s.n ? 1 : 0)), 'pop');
      const place = fig.follow(s => [].concat(...range(6).map(i => lampAt(i, s.n))), 'glide');

      /* Lamps: one row, or two rows of three on a narrow figure. */
      function lampAt(i, n) {
        const per = fig.narrow && n > 3 ? Math.ceil(n / 2) : Math.max(1, n);
        const row = Math.floor(i / per);
        const count = Math.min(per, Math.max(1, n - row * per));
        const gap = fig.narrow ? 2.9 : 2.1;
        const y = fig.narrow ? (n > 3 ? 6.95 - row * 2.2 : 5.95) : 4.95;
        return [((i % per) - (count - 1) / 2) * gap, y];
      }
      const spot = i => [place()[2 * i], place()[2 * i + 1]];
      fig.custom(ctx => {
        if (!ctx.state.n) {
          const c = ctx.px([0, fig.narrow ? 5.6 : 4.6]);
          return [box(ctx, c[0], c[1], ctx.len(5), ctx.len(1.5), { fill: 'none', stroke: 'muted', width: 2, dash: '6 6', round: 12 }), print(ctx, c[0], c[1], 'no lamps here', { fill: 'muted' })];
        }
        return [].concat(...range(6).filter(i => here()[i] > 0.05).map(i => {
          const g = clamp(glow()[i], 0, 1);
          const [x, y] = ctx.px(spot(i));
          const r = ctx.unit * (ctx.narrow ? 0.5 : 0.6) * here()[i];
          const rays = range(7).map(k => {
            const a = Math.PI * (k / 6) + Math.PI;
            return `M${x + Math.cos(a) * r * 1.3} ${y + Math.sin(a) * r * 1.3}L${x + Math.cos(a) * r * (1.3 + 0.35 * g)} ${y + Math.sin(a) * r * (1.3 + 0.35 * g)}`;
          }).join('');
          return [
            g > 0.05 ? ctx.el('path', { d: rays, hue: 'marigold', stroke: 'hue', width: 3, opacity: g }) : null,
            box(ctx, x, y + r * 1.02, r * 0.86, r * 0.6, { fill: 'muted', stroke: 'ink', width: 2, round: 3 }),
            ctx.el('circle', { cx: x, cy: y, r, fill: 'paper', stroke: 'none' }),
            ctx.el('circle', { cx: x, cy: y, r, hue: 'marigold', fill: g, stroke: 'ink', width: 2.25 }),
            small(ctx, x, y + r * 1.32 + 12, has(ctx.state.on, i) ? 'on' : 'off', { fill: has(ctx.state.on, i) ? 'ink' : 'muted' })
          ];
        }));
      }, { show: one });
      range(6).forEach(i => pad(fig, () => { const p = spot(i); return [p[0], p[1] - 0.2]; }, () => (fig.narrow ? 2.4 : 1.9), () => 2.05, s => one(s) && i < s.n,
        (s, f) => f.set({ on: s.on ^ (1 << i) }, { source: 'learner' }),
        { role: 'switch', label: `Lamp ${i + 1}`, pressed: s => has(s.on, i) }));

      /* A sentence with its truth value. */
      const verdict = (ctx, x, y, ok) => [
        ok ? tick(ctx, x, y - 6, 6, { hue: 'jade', stroke: 'hue' }) : cross(ctx, x, y - 6, 4.5, { hue: 'rose', stroke: 'hue', width: 2.75 }),
        small(ctx, x, y + 11, truthWord(ok), { fill: 'ink' })
      ];
      const card = (ctx, c, w, h, ok) => box(ctx, c[0], c[1], w, h, { hue: 'jade', fill: ok ? 'soft' : 'paper', stroke: ok ? 'hue' : 'grid', width: 2, round: 10 });

      /* One quantifier: each row of cards holds a sentence and its denial. */
      const PAIRS = [
        [S`\forall x\,P(x)`, 'every lamp is on', 'everyOn', S`\exists x\,\neg P(x)`, 'some lamp is off', 'someOff'],
        [S`\exists x\,P(x)`, 'some lamp is on', 'someOn', S`\forall x\,\neg P(x)`, 'every lamp is off', 'everyOff']
      ];
      const cards = () => (fig.narrow ? { x: 2.5, w: 4.8, y: [2.5, 0.8], h: 1.55, text: 0.55 } : { x: 3.4, w: 6.5, y: [2.05, 0.65], h: 1.24, text: 0.75 });
      PAIRS.forEach((p, r) => {
        [0, 1].forEach(k => {
          const [math, words, key] = p.slice(3 * k, 3 * k + 3);
          const center = () => [(k ? 1 : -1) * cards().x, cards().y[r]];
          fig.custom(ctx => {
            const c = ctx.px(center());
            const g = cards();
            return [card(ctx, c, ctx.len(g.w), ctx.len(g.h), ctx.state[key])]
              .concat(verdict(ctx, c[0] + ctx.len(g.w / 2) - (ctx.narrow ? 27 : 36), c[1], ctx.state[key]))
              .concat(small(ctx, c[0] - ctx.len(g.text), c[1] + (ctx.state.symbols ? 13 : 0), words, { fill: 'ink' }));
          }, { show: one, layer: 'fill' });
          fig.label(() => { const c = center(); return [c[0] - cards().text, c[1] + fig.len(10)]; }, math, { prefer: 'c', pin: true, size: 'sm', halo: false, show: s => one(s) && s.symbols });
        });
        fig.custom(ctx => {
          const c = ctx.px([0, cards().y[r]]);
          return [ctx.el('circle', { cx: c[0], cy: c[1], r: 11, fill: 'paper', stroke: 'ink', width: 2 }), print(ctx, c[0], c[1], '≠', { fill: 'ink' })];
        }, { show: s => one(s) && s.symbols, layer: 'front' });
      });

      /* Two quantifiers: locks in rows, keys in columns. */
      const grid = () => (fig.narrow ? { cell: 1.4, top: 6.95, row: 1.14, y: [2.0, 0.68] } : { cell: 1.15, top: 5.72, row: 0.96, y: [1.65, 0.55] });
      const cols = fig.follow(s => s.cols, 'glide');
      const cellAt = (i, j) => [(j - (cols() - 1) / 2 + 0.35) * grid().cell, grid().top - (i + 0.5) * grid().cell];
      const lockIcon = (ctx, x, y) => [
        ctx.el('path', { d: `M${x - 5} ${y - 2}v-4a5 5 0 0 1 10 0v4`, stroke: 'ink', width: 2.25, fill: 'none' }),
        box(ctx, x, y + 4, 15, 12, { hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2, round: 3 })
      ];
      const keyIcon = (ctx, x, y) => [
        ctx.el('circle', { cx: x - 6, cy: y, r: 4.5, hue: 'marigold', fill: 'solid', stroke: 'ink', width: 2 }),
        ctx.el('path', { d: `M${x - 1.5} ${y}H${x + 10}M${x + 6} ${y}v4.5M${x + 10} ${y}v4.5`, stroke: 'ink', width: 2.25 })
      ];
      fig.custom(ctx => {
        const s = ctx.state;
        const g = grid();
        const size = ctx.len(g.cell);
        const out = [];
        s.master.forEach(j => {
          const c = ctx.px([cellAt(0, j)[0], g.top - s.rows * g.cell / 2]);
          out.push(box(ctx, c[0], c[1], size * 0.98, size * s.rows, { hue: 'jade', fill: 'soft', stroke: 'hue', width: 2.25, round: 10 }));
        });
        s.stuck.forEach(i => {
          const c = ctx.px([(cellAt(i, 0)[0] + cellAt(i, s.cols - 1)[0]) / 2, cellAt(i, 0)[1]]);
          out.push(box(ctx, c[0], c[1], size * s.cols, size * 0.96, { hue: 'rose', fill: 'none', stroke: 'hue', width: 2.25, dash: '6 5', round: 10 }));
        });
        range(s.rows).forEach(i => {
          const c = ctx.px([cellAt(i, 0)[0] - g.cell * 1.15, cellAt(i, 0)[1]]);
          out.push(...lockIcon(ctx, c[0] - 8, c[1]), print(ctx, c[0] + 12, c[1], String(i + 1), { fill: 'ink' }));
        });
        range(s.cols).forEach(j => {
          const c = ctx.px([cellAt(0, j)[0], g.top + (ctx.narrow ? 0.48 : 0.4)]);
          out.push(...keyIcon(ctx, c[0] - 6, c[1]), print(ctx, c[0] + 15, c[1], String(j + 1), { fill: 'ink' }));
          range(s.rows).forEach(i => {
            const q = ctx.px(cellAt(i, j));
            const opens = has(s.locks[i], j);
            out.push(box(ctx, q[0], q[1], size * 0.74, size * 0.74, { hue: 'cobalt', fill: opens ? 'solid' : 'paper', stroke: opens ? 'edge' : 'grid', width: 2, round: 8 }));
            if (opens) out.push(tick(ctx, q[0], q[1], size * 0.15, { stroke: 'paper', width: 3.25 }));
          });
        });
        return out;
      }, { show: two, key: true });
      range(LOCKS).forEach(i => range(KEYRING).forEach(j => pad(fig, () => cellAt(i, j), () => grid().cell, () => grid().cell, s => two(s) && i < s.rows && j < s.cols,
        (s, f) => f.set({ cells: range(LOCKS).map(k => (s.cells[k] || 0) ^ (k === i ? 1 << j : 0)) }, { source: 'learner' }),
        { label: `Key ${j + 1} opens lock ${i + 1}`, pressed: s => has(s.cells[i] || 0, j) })));
      [[S`\forall l\,\exists k\;O(k,l)`, 'every lock has a key', 'everyLock'], [S`\exists k\,\forall l\;O(k,l)`, 'one key opens them all', 'oneKey']].forEach(([math, words, key], r) => {
        const wide = () => (fig.narrow ? 9.8 : 11);
        const y = () => grid().y[r];
        fig.custom(ctx => {
          const c = ctx.px([0, y()]);
          const right = c[0] + ctx.len(wide() / 2);
          const ok = ctx.state[key];
          return [
            card(ctx, c, ctx.len(wide()), ctx.len(grid().row), ok),
            small(ctx, c[0] + ctx.len(ctx.narrow ? 0.8 : 0.6), c[1], words, { fill: 'ink' }),
            small(ctx, right - 22, c[1], truthWord(ok), { fill: 'ink' }),
            ok ? tick(ctx, right - 47, c[1], 6, { hue: 'jade', stroke: 'hue' }) : cross(ctx, right - 47, c[1], 4.5, { hue: 'rose', stroke: 'hue', width: 2.75 })
          ];
        }, { show: two, layer: 'fill' });
        fig.label(() => [-wide() / 2 + (fig.narrow ? 1.75 : 1.9), y()], math, { prefer: 'c', pin: true, size: 'sm', halo: false, show: two });
      });
    }
  });

  /* ---------- A relation as a grid of yes and no ---------- */
  const SIZE = 5;
  const CLASS_HUES = ['cobalt', 'persimmon', 'teal', 'iris', 'rose'];
  /* First failure of each property, as the pairs that hold and the pair that is missing. */
  function gapsOf(rel, n) {
    const on = (a, b) => has(rel[a], b);
    const all = range(n);
    const out = { reflexive: null, symmetric: null, transitive: null };
    all.forEach(a => { if (!out.reflexive && !on(a, a)) out.reflexive = { given: [], missing: [a, a] }; });
    all.forEach(a => all.forEach(b => { if (!out.symmetric && on(a, b) && !on(b, a)) out.symmetric = { given: [[a, b]], missing: [b, a] }; }));
    all.forEach(a => all.forEach(b => all.forEach(c => {
      if (!out.transitive && on(a, b) && on(b, c) && !on(a, c)) out.transitive = { given: [[a, b], [b, c]], missing: [a, c] };
    })));
    return out;
  }
  const TESTS = ['reflexive', 'symmetric', 'transitive'];
  /* For a figure that the player has shrunk to fit a small screen. */
  const SHORT = { reflexive: 'refl.', symmetric: 'sym.', transitive: 'trans.', equivalence: 'equiv.' };
  W.register({
    id: 'logic.relation-grid',
    title: 'A relation as a grid',
    tags: ['logic', 'reasoning', 'sets', 'proof'],
    params: {
      n: { default: 4, min: 2, max: SIZE, step: 1, discrete: true, label: 'Elements' },
      rel: { default: [3, 4, 0, 0, 0], discrete: true, label: 'For each row a, the related columns b, as bits' },
      first: { default: 1, min: 0, max: 1, step: 1, discrete: true, label: 'Name of the first element' },
      test: { default: 'none', options: ['none'].concat(TESTS), label: 'Property whose first gap is shown' },
      group: { default: 0, min: 0, max: 1, label: 'Bring each class together' }
    },
    view: w => (w < 480 ? { x: [-5, 5], y: [-0.05, 7.6] } : { x: [-6.7, 6.7], y: [-0.05, 6.4] }), equal: true, maxHeight: 400, pad: 4,
    derive(s) {
      const mask = (1 << s.n) - 1;
      const rows = range(SIZE).map(i => (i < s.n ? (s.rel[i] || 0) & mask : 0));
      const gaps = gapsOf(rows, s.n);
      const [reflexive, symmetric, transitive] = TESTS.map(t => !gaps[t]);
      const equivalence = reflexive && symmetric && transitive;
      const heads = equivalence ? range(s.n).filter(i => range(i).every(k => rows[k] !== rows[i])) : [];
      const classOf = range(SIZE).map(i => (equivalence && i < s.n ? heads.findIndex(h => rows[h] === rows[i]) : -1));
      const order = equivalence ? [].concat(...heads.map((_, c) => range(s.n).filter(i => classOf[i] === c))) : range(s.n);
      const slots = range(SIZE).map(i => (i < s.n ? order.indexOf(i) : i));
      const marks = rows.reduce((sum, r) => sum + range(SIZE).filter(j => has(r, j)).length, 0);
      return { rows, gaps, reflexive, symmetric, transitive, equivalence, classes: heads.length, classOf, slots, marks, gap: s.test === 'none' ? null : gaps[s.test] };
    },
    controls: [
      { type: 'stepper', key: 'n', label: 'Elements' },
      { type: 'toggle', key: 'group', label: 'Bring classes together', values: [0, 1], animate: 'glide', show: s => s.equivalence }
    ],
    readout: [
      { label: 'Gap', show: s => s.test !== 'none', value: s => {
        if (!s.gap) return 'none';
        const pair = p => S`$${p[0] + s.first} \sim ${p[1] + s.first}$`;
        return `${s.gap.given.length ? `${s.gap.given.map(pair).join(' and ')}, but no ` : 'no '}${pair(s.gap.missing)}`;
      } },
      { label: 'Classes', value: s => String(s.classes), show: s => s.equivalence }
    ],
    describe(s) {
      const rows = range(s.n).map(i => { const to = range(s.n).filter(j => has(s.rows[i], j)).map(j => j + s.first); return `${i + s.first} is related to ${to.length ? to.join(', ') : 'nothing'}`; }).join('. ');
      const facts = TESTS.map(t => (s[t] ? t : `not ${t}`)).join(', ');
      return `A grid for a relation on ${s.n} elements. ${rows}. The relation is ${facts}.${s.equivalence ? ` It is an equivalence relation with ${s.classes} ${s.classes === 1 ? 'class' : 'classes'}.` : ''}`;
    },
    goals: {
      reflexive: { solution: s => ({ rel: s.rel.map((r, i) => r | (1 << i)) }), prompt: 'Mark squares until the relation is reflexive.', check: s => s.reflexive },
      'two-classes': { solution: s => ({ rel: range(SIZE).map(i => (i ? (1 << s.n) - 2 : 1)) }), prompt: 'Make an equivalence relation with exactly two classes.', check: s => s.equivalence && s.classes === 2 },
      'not-transitive': { solution: s => { const n = Math.max(3, s.n); return { n, rel: range(SIZE).map(i => range(n).filter(j => Math.abs(i - j) < 2).reduce((m, j) => m | (1 << j), 0)) }; }, prompt: 'Make it reflexive and symmetric, but not transitive.', check: s => s.reflexive && s.symmetric && !s.transitive },
      'not-reflexive': { solution: { rel: [1, 0, 0, 0, 0] }, prompt: 'With at least one square marked, make it symmetric and transitive, but not reflexive.', check: s => s.marks > 0 && s.symmetric && s.transitive && !s.reflexive }
    },
    build(fig) {
      const pos = fig.follow(s => range(SIZE).map(i => lerp(i, s.slots[i], s.group)), 'glide');
      const count = fig.follow(s => s.n, 'glide');
      const lit = fig.follow(s => [].concat(...range(SIZE).map(i => range(SIZE).map(j => (has(s.rows[i], j) ? 1 : 0)))), 'pop');
      const g = () => (fig.narrow ? { left: -4.3, top: 6.8, side: 6.75, chipX: 3.77, chipW: 2.4, chipH: 1.5, pitch: 1.72 } : { left: -4.9, top: 5.7, side: 5.6, chipX: 3.3, chipW: 3.9, chipH: 1.16, pitch: 1.42 });
      const cell = () => g().side / count();
      const at = (i, j) => [g().left + (pos()[j] + 0.5) * cell(), g().top - (pos()[i] + 0.5) * cell()];
      const same = (p, i, j) => p[0] === i && p[1] === j;

      fig.custom(ctx => {
        const s = ctx.state;
        const size = ctx.len(cell());
        const out = [];
        range(s.n).forEach(i => {
          const side = ctx.px([g().left - 0.35, at(i, 0)[1]]);
          const top = ctx.px([at(0, i)[0], g().top + 0.36]);
          out.push(print(ctx, side[0], side[1], String(i + s.first), { fill: 'ink' }), print(ctx, top[0], top[1], String(i + s.first), { fill: 'ink' }));
        });
        range(s.n).forEach(i => range(s.n).forEach(j => {
          const c = ctx.px(at(i, j));
          const on = lit()[i * SIZE + j];
          const hue = s.equivalence ? CLASS_HUES[s.classOf[i]] : 'cobalt';
          out.push(box(ctx, c[0], c[1], size * 0.92, size * 0.92, { hue: 'muted', fill: i === j ? 'soft' : 'paper', stroke: 'grid', width: 1.75, round: 7 }));
          if (on > 0.04) out.push(box(ctx, c[0], c[1], size * 0.7 * on, size * 0.7 * on, { hue, fill: 'solid', stroke: 'edge', width: 2, round: 7 }));
          if (!s.gap) return;
          if (s.gap.given.some(p => same(p, i, j))) out.push(box(ctx, c[0], c[1], size * 0.92, size * 0.92, { fill: 'none', stroke: 'ink', width: 3, round: 7 }));
          if (same(s.gap.missing, i, j)) out.push(box(ctx, c[0], c[1], size * 0.8, size * 0.8, { hue: 'rose', fill: 'soft', stroke: 'hue', width: 2.75, dash: '5 5', round: 7 }), print(ctx, c[0], c[1], '?', { hue: 'rose', fill: 'hue' }));
        }));
        return out;
      }, { key: true });
      range(SIZE).forEach(i => range(SIZE).forEach(j => pad(fig, () => at(i, j), cell, cell, s => i < s.n && j < s.n,
        (s, f) => f.set({ rel: range(SIZE).map(k => (s.rel[k] || 0) ^ (k === i ? 1 << j : 0)) }, { source: 'learner' }),
        { label: s => `${i + s.first} related to ${j + s.first}`, pressed: s => has(s.rows[i], j) })));

      /* The three tests, and what they add up to. */
      TESTS.concat('equivalence').forEach((name, k) => {
        const center = () => [g().chipX, g().top - (k + 0.5) * g().pitch + (g().pitch * 4 - g().side) / 2];
        fig.custom(ctx => {
          const s = ctx.state;
          const c = ctx.px(center());
          const ok = s[name];
          const [w, h] = [ctx.len(g().chipW), ctx.len(g().chipH)];
          const picked = s.test === name;
          const look = { hue: 'jade', fill: ok ? 'soft' : 'paper', stroke: picked ? 'ink' : ok ? 'hue' : 'grid', width: picked ? 3 : 2, round: 10 };
          const mark = (x, y) => (ok ? tick(ctx, x, y, 6, { hue: 'jade', stroke: 'hue' }) : cross(ctx, x, y, 4.5, { hue: 'rose', stroke: 'hue', width: 2.75 }));
          return ctx.narrow
            ? [box(ctx, c[0], c[1], w, h, look), small(ctx, c[0], c[1] - h * 0.18, ctx.unit < 30 ? SHORT[name] : name, { fill: 'ink' }), mark(c[0], c[1] + h * 0.22)]
            : [box(ctx, c[0], c[1], w, h, look), mark(c[0] - w / 2 + 26, c[1]), print(ctx, c[0] + 14, c[1], name, { fill: 'ink' })];
        });
        if (k < 3) {
          pad(fig, center, () => g().chipW, () => g().chipH, () => true, (s, f) => f.set({ test: s.test === name ? 'none' : name }, { source: 'learner' }),
            { label: s => `${name}: ${s[name] ? 'yes' : 'no'}. Show the first gap`, pressed: s => s.test === name });
        }
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
