/* Widgets of the Python course: the viewer, the editor, and five drawings. The interface is described in docs/widget-sdk.md. */
(function (root) {
  'use strict';

  const W = root.MathWidgets;
  if (!W) return;
  const range = n => Array.from({ length: Math.max(0, n) }, (_, i) => i);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const print = (ctx, x, y, text, look) => ctx.el('text', Object.assign({ x, y: y + 5, 'text-anchor': 'middle', class: 'mf-num', text }, look));
  const small = (ctx, x, y, text, look) => print(ctx, x, y - 0.8, text, Object.assign({ class: 'mf-num mf-num-sm' }, look));
  const box = (ctx, cx, cy, w, h, look = {}) => {
    const r = Math.max(0, Math.min(look.round === undefined ? 6 : look.round, w / 2, h / 2));
    const [x, y] = [cx - w / 2, cy - h / 2];
    return ctx.el('path', Object.assign({ d: `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z` }, look, { round: undefined }));
  };

  /* ---------- The program, one step at a time ---------- */
  const stepAt = s => { const { steps } = root.CodeLab.trace(s.code, s.boxes); return steps[clamp(s.step, 0, steps.length - 1)]; };
  W.register({
    id: 'python.trace', kind: 'code', mode: 'trace',
    title: 'Python, one step at a time',
    tags: ['python', 'programming'],
    params: {
      code: { default: 'a = [1, 2]\nb = a\nb.append(3)\nprint(a)\n', label: 'Program' },
      step: { default: 0, min: 0, max: 600, step: 1, discrete: true, label: 'Step, counted from 0' },
      boxes: { default: false, label: 'Numbers and strings are objects with an arrow too' },
      defs: { default: false, label: 'Functions and classes appear as objects' }
    },
    derive(s) {
      const run = root.CodeLab.trace(s.code, s.boxes);
      const now = stepAt(s);
      return {
        steps: run.steps.length, line: now ? now.line : 0, event: now ? now.event : 'error', depth: now ? now.depth - 1 : 0,
        done: !!now && (now.event === 'end' || now.event === 'error'), printed: now ? run.output.slice(0, now.output) : '', failed: run.error ? run.error.type : ''
      };
    },
    describe(s) {
      const now = stepAt(s);
      if (!now) return 'A program that Python cannot read.';
      const text = value => (value.ref ? 'an object' : value.text);
      const vars = now.frames.map(f => `${f.name === 'module' ? 'Program' : f.name}: ${[...f.vars.map(v => `${v.name} is ${text(v.value)}`), ...f.outer.map(v => `${v.name} from ${v.from} is ${text(v.value)}`)].join(', ') || 'no names'}`).join('. ');
      return `${now.event === 'end' ? 'The program has ended' : `Line ${now.line}`}. ${vars}.`;
    },
    goals: { end: { prompt: 'Run the program to its end.', check: s => s.done, solution: s => ({ step: s.steps - 1 }) } }
  });

  /* ---------- Write a program and test it ---------- */
  W.register({
    id: 'python.write', kind: 'code', mode: 'write',
    title: 'Python editor',
    tags: ['python', 'programming'],
    params: {
      code: { default: 'def double(x):\n    return x\n', typed: true, label: 'Program at the start' },
      tests: { default: 'double(4) == 8\ndouble(-1) == -2', label: 'Tests, one on each line; output is the printed text' }
    },
    derive(s) {
      if (!s.tests.trim()) return { passed: false, right: 0, total: 0 };
      const run = root.CodeLab.grade(s.code, s.tests);
      return { passed: run.passed, right: run.results.filter(r => r.ok && !r.setup).length, total: run.results.filter(r => !r.setup).length };
    },
    describe: s => `A program with ${s.code.trim().split('\n').length} lines.${s.total ? ` ${s.right} of ${s.total} tests pass.` : ''}`,
    goals: { pass: { prompt: 'Change the program until every test passes.', check: s => s.passed, solution: { code: 'def double(x):\n    return 2 * x\n' } } }
  });

  /* ---------- Hash table ---------- */
  /* A hash that a reader can compute by hand: add the places of the letters in the alphabet. */
  const FRUIT = ['fig', 'pear', 'plum', 'kiwi', 'lime', 'apple', 'peach', 'olive', 'date', 'mango'];
  const letterSum = word => [...word].reduce((sum, c) => sum + c.charCodeAt(0) - 96, 0);
  W.register({
    id: 'python.buckets',
    title: 'Hash table',
    tags: ['python', 'programming'],
    params: {
      n: { default: 5, min: 0, max: FRUIT.length, step: 1, discrete: true, label: 'Keys' },
      size: { default: 4, options: [2, 4, 8], label: 'Buckets' },
      seek: { default: -1, min: -1, max: FRUIT.length - 1, step: 1, discrete: true, label: 'Key to look up, or -1' }
    },
    view: { x: [0, 10], y: [0, 8] }, height: 330, minHeight: 300, pad: 8,
    derive(s) {
      const rows = range(s.size).map(() => []);
      FRUIT.slice(0, s.n).forEach(word => rows[letterSum(word) % s.size].push(word));
      const word = s.seek >= 0 && s.seek < s.n ? FRUIT[s.seek] : '';
      const home = word ? letterSum(word) % s.size : -1;
      return { rows, longest: Math.max(...rows.map(r => r.length)), word, home, looks: word ? rows[home].indexOf(word) + 1 : 0, sum: word ? letterSum(word) : 0 };
    },
    controls: [
      { type: 'stepper', key: 'n', label: 'Keys' },
      { type: 'segmented', key: 'size', label: 'Buckets', options: [2, 4, 8].map(v => ({ value: v, label: String(v) })) },
      { type: 'button', id: 'seek', label: 'Look up a key', set: s => ({ seek: s.n ? (s.seek + 1) % s.n : -1 }), disabled: s => !s.n }
    ],
    readout: [
      { label: 'Longest chain', value: s => s.longest },
      { label: 'Letters of the key add to', value: s => s.sum, show: s => !!s.word },
      { label: 'Keys compared', value: s => s.looks, show: s => !!s.word }
    ],
    describe: s => `Hash table with ${s.size} buckets. ${s.rows.map((r, i) => `Bucket ${i}: ${r.join(', ') || 'empty'}`).join('. ')}.${s.word ? ` Looking up ${s.word} compares ${s.looks} keys in bucket ${s.home}.` : ''}`,
    goals: {
      short: { prompt: 'Store 8 keys so that no chain is longer than 2.', check: s => s.n === 8 && s.longest <= 2, solution: { n: 8, size: 8 } },
      far: { prompt: 'Look up a key that needs three comparisons.', check: s => s.looks === 3, solution: { n: 10, size: 2, seek: FRUIT.findIndex(w => { const mine = FRUIT.filter(v => letterSum(v) % 2 === letterSum(w) % 2); return mine.indexOf(w) === 2; }) } }
    },
    build(fig) {
      fig.custom(ctx => {
        const s = ctx.state;
        const out = [];
        const h = ctx.height / s.size;
        const tall = Math.min(34, h - 6);
        const left = 34;
        const space = Math.min(94, (ctx.width - left - 8) / Math.max(4, s.longest));
        const w = space - 9;
        s.rows.forEach((row, i) => {
          const y = h * (i + 0.5);
          const home = i === s.home;
          out.push(box(ctx, left / 2 + 2, y, 28, tall, { fill: home ? 'marigold' : 'soft', stroke: 'edge', width: home ? 2.5 : 1.5, round: 7, hue: 'cobalt' }), small(ctx, left / 2 + 2, y, String(i), { fill: 'ink' }));
          if (!row.length) out.push(ctx.el('path', { d: `M${left + 8} ${y}H${left + 30}`, stroke: 'grid', width: 2 }));
          row.forEach((word, k) => {
            const x = left + 8 + space * k + w / 2;
            const found = word === s.word;
            const passed = home && k < s.looks - 1;
            out.push(ctx.el('path', { d: `M${x - w / 2 - 9} ${y}h9`, stroke: 'ink', width: 1.5 }));
            out.push(box(ctx, x, y, w, tall, { hue: found ? 'marigold' : 'cobalt', fill: found ? 'solid' : passed ? 'soft' : 'paper', stroke: found ? 'edge' : 'hue', width: 1.75, round: 7 }), small(ctx, x, y, word, { fill: 'ink' }));
          });
        });
        return out;
      }, { key: true });
    }
  });

  /* ---------- Growth of the cost ---------- */
  const COSTS = [
    { key: 'log', name: 'halving', hue: 'teal', f: n => Math.floor(Math.log2(n)) + 1, smooth: n => Math.log2(Math.max(1, n)) + 1 },
    { key: 'line', name: 'one pass', hue: 'cobalt', f: n => n },
    { key: 'sort', name: 'sorting', hue: 'iris', f: n => Math.round(n * Math.log2(n)), smooth: n => n * Math.log2(Math.max(1, n)) },
    { key: 'square', name: 'all pairs', hue: 'persimmon', f: n => n * n }
  ];
  W.register({
    id: 'python.growth',
    title: 'How the cost grows',
    tags: ['python', 'programming'],
    params: { n: { default: 8, min: 1, max: 64, step: 1, discrete: true, label: 'Items' } },
    view: { x: [0, 64], y: [0, 512] }, height: 320,
    derive: s => Object.fromEntries(COSTS.map(c => [c.key, c.f(s.n)])),
    controls: [{ type: 'slider', key: 'n', label: 'Items $n$' }],
    readout: COSTS.map(c => ({ label: c.name[0].toUpperCase() + c.name.slice(1), hue: c.hue, value: s => s[c.key] })),
    describe: s => `For ${s.n} items: halving takes ${s.log} steps, one pass ${s.line}, sorting about ${s.sort}, all pairs ${s.square}.`,
    goals: { tenfold: { prompt: 'Find the size at which all pairs cost 16 times as much as one pass.', check: s => s.n === 16, solution: { n: 16 } } },
    build(fig) {
      fig.grid({ step: [8, 64] });
      fig.axes({ step: [16, 128], xLabel: 'n', yLabel: String.raw`\text{steps}` });
      COSTS.forEach(c => {
        fig.curve(x => (x < 1 ? NaN : (c.smooth || c.f)(x)), { domain: [1, 64], hue: c.hue, width: 3 });
        fig.point(s => [s.n, Math.min(c.f(s.n), 530)], { hue: c.hue, r: 6, show: s => c.f(s.n) <= 512, key: true });
      });
      fig.segment(s => [s.n, 0], s => [s.n, 512], { hue: 'muted', stroke: 'muted', dash: true, width: 1.5 });
    }
  });

  /* ---------- Binary search ---------- */
  const CELLS = 31;
  function search(target) {
    const seen = [];
    let lo = 0;
    let hi = CELLS;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      seen.push({ lo, hi, mid });
      if (mid === target) break;
      if (mid < target) lo = mid + 1; else hi = mid;
    }
    return seen;
  }
  W.register({
    id: 'python.halving',
    title: 'Search by halving',
    tags: ['python', 'programming'],
    params: {
      target: { default: 21, min: 0, max: CELLS - 1, step: 1, discrete: true, label: 'Position of the item' },
      look: { default: 1, min: 1, max: 5, step: 1, discrete: true, label: 'Look' }
    },
    view: { x: [-0.5, CELLS - 0.5], y: [-2.6, 10] }, height: 260, minHeight: 220, pad: 8,
    derive(s) {
      const all = search(s.target);
      const at = Math.min(s.look, all.length);
      return Object.assign({ looks: all.length, at, left: all[at - 1].hi - all[at - 1].lo, found: at === all.length }, all[at - 1]);
    },
    controls: [{ type: 'slider', key: 'target', label: 'Wanted item' }, { type: 'stepper', key: 'look', label: 'Look' }],
    readout: [{ label: 'Items that can still match', value: s => s.left }, { label: 'Looks needed', value: s => s.looks, show: s => s.found }],
    describe: s => `31 sorted items. Look ${s.at} compares item ${s.mid} with the wanted item ${s.target}. ${s.left} items could still match.${s.found ? ' It is the wanted item.' : ''}`,
    goals: {
      worst: { prompt: 'Find an item that needs all five looks, and go to the last look.', check: s => s.looks === 5 && s.look === 5, solution: { target: 0, look: 5 } },
      best: { prompt: 'Find the item that the first look already finds.', check: s => s.looks === 1, solution: { target: 15 } }
    },
    build(fig) {
      fig.custom(ctx => {
        const s = ctx.state;
        const w = ctx.len(1) * 0.78;
        const base = ctx.px([0, 0])[1];
        const out = range(CELLS).map(i => {
          const [x, y] = ctx.px([i, 1.2 + i * 0.28]);
          const alive = i >= s.lo && i < s.hi;
          const mid = i === s.mid;
          return box(ctx, x, (y + base) / 2, w, base - y, { hue: mid ? 'marigold' : alive ? 'cobalt' : 'muted', fill: mid ? 'solid' : alive ? 'solid' : 'soft', stroke: alive ? 'edge' : 'grid', width: 1.25, round: 3 });
        });
        const flag = ctx.px([s.target, -1.4]);
        out.push(ctx.el('path', { d: `M${flag[0]} ${flag[1] - 12}l7 11h-14Z`, hue: 'persimmon', fill: 'solid', stroke: false }), small(ctx, clamp(flag[0], 26, ctx.width - 26), flag[1] + 11, 'wanted', { fill: 'persimmon' }));
        return out;
      }, { key: true });
    }
  });

  /* ---------- Call tree of the Fibonacci numbers ---------- */
  function callTree(n, memo) {
    const nodes = [];
    const known = new Set();
    let leaf = 0;
    const walk = (k, depth, parent) => {
      const node = { k, depth, parent, x: 0, again: memo && known.has(k) };
      nodes.push(node);
      if (k < 2 || node.again) { node.x = leaf++; known.add(k); return node; }
      const a = walk(k - 1, depth + 1, node);
      const b = walk(k - 2, depth + 1, node);
      node.x = (a.x + b.x) / 2;
      known.add(k);
      return node;
    };
    walk(n, 0, null);
    return { nodes, leaves: leaf };
  }
  W.register({
    id: 'python.calls',
    title: 'Every call of fib',
    tags: ['python', 'programming'],
    params: {
      n: { default: 5, min: 1, max: 6, step: 1, discrete: true, label: 'n' },
      memo: { default: false, label: 'Results are remembered' }
    },
    view: { x: [0, 10], y: [0, 6] }, height: 300, minHeight: 260, pad: 8,
    derive(s) { const { nodes } = callTree(s.n, s.memo); return { calls: nodes.length, repeats: nodes.length - new Set(nodes.map(v => v.k)).size }; },
    controls: [{ type: 'stepper', key: 'n', label: '$n$' }, { type: 'toggle', key: 'memo', label: 'Remember results' }],
    readout: [{ label: 'Calls', value: s => s.calls }, { label: 'Calls that repeat a value', value: s => s.repeats }],
    describe: s => `The call fib(${s.n}) leads to ${s.calls} calls. ${s.repeats} of them repeat a value that was asked before.${s.memo ? ' Results are remembered.' : ''}`,
    goals: { fewer: { prompt: 'Keep $n$ at 6 or raise it to 6, and bring the number of calls down to 11.', check: s => s.n === 6 && s.calls === 11, solution: { n: 6, memo: true } } },
    build(fig) {
      fig.custom(ctx => {
        const s = ctx.state;
        const { nodes, leaves } = callTree(s.n, s.memo);
        const r = Math.min(17, ctx.width / leaves / 2 - 1);
        const place = v => [ctx.width / 2 + (v.x - (leaves - 1) / 2) * Math.min(58, (ctx.width - 2 * r - 6) / Math.max(1, leaves - 1)), r + 5 + v.depth * ((ctx.height - 2 * r - 10) / Math.max(1, s.n - 1))];
        const seen = new Set();
        const lines = nodes.filter(v => v.parent).map(v => { const [a, b] = [place(v.parent), place(v)]; return ctx.el('path', { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, stroke: 'muted', width: 1.75 }); });
        return lines.concat(...nodes.map(v => {
          const [x, y] = place(v);
          const old = seen.has(v.k);
          seen.add(v.k);
          return [ctx.el('circle', { cx: x, cy: y, r, hue: old ? 'persimmon' : 'cobalt', fill: old ? 'soft' : 'solid', stroke: old ? 'hue' : 'edge', width: 1.75, dash: v.again ? '4 3' : undefined }), small(ctx, x, y, String(v.k), old ? { fill: 'ink' } : { fill: 'paper' })];
        }));
      }, { key: true });
    }
  });

  /* ---------- Floats near 0.3 ---------- */
  /* Distances from three tenths. The gap between neighboring floats there is 2 to the power -54. */
  const GAP = 2 ** -54;
  const STORED = -1.1102230246251565e-17;
  const SUM = STORED + GAP;
  W.register({
    id: 'python.floats',
    title: 'Floats near 0.3',
    tags: ['python', 'programming'],
    params: { zoom: { default: 0, min: 0, max: 15.9, step: 0.1, label: 'Zoom, in powers of ten' } },
    view: { x: [-1, 1], y: [-1.3, 1.5] }, height: 230, minHeight: 210, pad: 12,
    derive(s) { const half = 0.5 * 10 ** -s.zoom; return { half, gap: GAP / half, stored: STORED / half, sum: SUM / half, apart: GAP / half > 0.25 }; },
    controls: [{ type: 'slider', key: 'zoom', label: 'Zoom', format: v => `$10^{${Math.round(v)}}$` }],
    describe: s => (s.apart ? 'The number line near three tenths, enlarged until single floats show. The stored 0.3 lies just below three tenths. The result of 0.1 + 0.2 is the next float above.' : 'A number line around three tenths. The stored 0.3 and the result of 0.1 + 0.2 fall on the same spot.'),
    goals: { split: { prompt: 'Zoom in until <code>0.3</code> and <code>0.1 + 0.2</code> separate.', check: s => s.apart, solution: { zoom: 15.9 } } },
    build(fig) {
      fig.segment([-1, 0], [1, 0], { hue: 'ink', width: 2.5 });
      fig.custom(ctx => {
        const s = ctx.state;
        if (s.gap < 0.03) return [];
        const show = clamp((s.gap - 0.03) / 0.1, 0, 1);
        return range(80).map(i => s.stored + (i - 40) * s.gap).filter(x => Math.abs(x) <= 1).map(x => { const p = ctx.px([x, 0]); return ctx.el('path', { d: `M${p[0]} ${p[1] - 9}v18`, stroke: 'ink', width: 2, opacity: show }); });
      });
      fig.segment([0, -0.62], [0, 0], { hue: 'muted', stroke: 'muted', dash: true, width: 2 });
      fig.label([0, -0.92], String.raw`\text{exactly } \tfrac{3}{10}`, { prefer: 'c', pin: true, hue: 'ink' });
      fig.point(s => [s.stored, 0], { hue: 'cobalt', r: 7, key: true });
      fig.point(s => [s.sum, 0], { hue: 'persimmon', r: 7, key: true });
      fig.label(s => [Math.min(s.stored, s.apart ? -0.3 : 0), 0.62], '\\texttt{0.3}', { prefer: 'c', pin: true, hue: 'cobalt', show: s => s.apart });
      fig.label(s => [Math.min(s.sum, 0.72), 0.62], '\\texttt{0.1 + 0.2}', { prefer: 'c', pin: true, hue: 'persimmon', show: s => s.apart });
      fig.label([0, 0.72], '\\texttt{0.3} \\text{ and } \\texttt{0.1 + 0.2}', { prefer: 'c', pin: true, hue: 'ink', show: s => !s.apart });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
