/* Function, sequence, conic, complex-number, and trigonometry widgets. See docs/widget-sdk.md. */
(function (root) {
  'use strict';

  const W = root.MathWidgets;
  if (!W) return;
  const PI = Math.PI;
  const TAU = 2 * PI;
  const DEG = PI / 180;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const near = (a, b, eps) => Math.abs(a - b) <= (eps === undefined ? 1e-6 : eps);
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const steps = (v, step) => Number((Math.round(v / step) * step).toPrecision(12));
  const mod = (v, m) => ((v % m) + m) % m;

  /* A label whose side depends on the state. The figure takes constant directions, so each side has its own label and one shows. */
  function aim(fig, at, tex, sides, side, o) {
    sides.forEach(prefer => fig.label(at, tex, Object.assign({}, o, { prefer, show: s => (!o.show || o.show(s)) && side(s) === prefer })));
  }
  const COMPASS = ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'];
  const compass = (x, y) => COMPASS[mod(Math.round(Math.atan2(y, x) / (PI / 4)), 8)];

  /* ---------- Numbers and formulas as text ---------- */
  /* `say` is for prose and mono readouts, `num` for TeX. */
  const say = (v, digits) => root.MathFig.format(v, digits);
  const num = (v, digits = 2) => { const t = String(Number(Number(v).toFixed(digits))); return t === '-0' ? '0' : t; };
  const plus = v => (near(v, 0, 5e-3) ? '' : v < 0 ? ` - ${num(-v)}` : ` + ${num(v)}`);
  const minus = (x, r) => (near(r, 0, 5e-3) ? x : `${x}${plus(-r)}`);
  const fractions = { 0.5: '\\tfrac{1}{2}', 0.25: '\\tfrac{1}{4}', 0.75: '\\tfrac{3}{4}', 1.5: '\\tfrac{3}{2}' };
  /* A factor in front of a formula: 1 disappears and -1 leaves only its sign. */
  const factor = v => (near(v, 1) ? '' : near(v, -1) ? '-' : `${v < 0 ? '-' : ''}${fractions[Math.abs(num(v))] || num(Math.abs(v))}\\,`);
  const group = u => (/^[a-z0-9.]+$/i.test(u) ? u : `(${u})`);
  /* A multiple of pi / 12 as a TeX fraction of pi; anything else as a decimal. */
  function piTex(rad, digits = 2) {
    const q = rad / (PI / 12);
    const k = Math.round(q);
    if (!near(q, k, 1e-3)) return num(rad, digits);
    if (!k) return '0';
    const g = (a, b) => (b ? g(b, a % b) : a);
    const d = g(Math.abs(k), 12);
    const top = Math.abs(k) / d;
    const word = `${top === 1 ? '' : top}\\pi`;
    return `${k < 0 ? '-' : ''}${12 / d === 1 ? word : `\\frac{${word}}{${12 / d}}`}`;
  }
  /* The rightmost x in [a, b] where a curve is a good place for its label. */
  function spot(f, a, b, good) {
    for (let i = 0; i <= 60; i++) {
      const x = lerp(b, a, i / 60);
      const y = f(x);
      if (Number.isFinite(y) && good(x, y)) return x;
    }
    return b;
  }

  /* ----- "Show me" helpers. A solution gets the full state and returns only what a learner would move. ----- */
  /* A time at which the pen does what the goal asks, preferring simple fractions of pi. Falls back to another path. */
  function penTime(s, wanted, error, fallback) {
    let best = null;
    range(25, k => k * PI / 12).concat(range(315, k => k * 0.02)).forEach(t => {
      const [vx, vy] = PENS[s.curve].v(t, s);
      if (wanted(vx, vy) && (!best || error(vx, vy) < best.error - 1e-9)) best = { t, error: error(vx, vy) };
    });
    return best ? { t: best.t } : Object.assign({ curve: fallback }, penTime(Object.assign({}, s, { curve: fallback }), wanted, error, fallback));
  }

  /* ---------- Shift, stretch, reflect ---------- */
  const BASES = {
    square: { label: '$x^2$', f: x => x * x, unit: [1, 1], tex: (u, a) => `${factor(a)}${group(u)}^2` },
    abs: { label: '$|x|$', f: Math.abs, unit: [1, 1], tex: (u, a) => `${factor(a)}|${u}|` },
    root: { label: '$\\sqrt{x}$', f: x => (x < 0 ? NaN : Math.sqrt(x)), unit: [1, 1], tex: (u, a) => `${factor(a)}\\sqrt{${u}}` },
    cube: { label: '$x^3$', f: x => x * x * x, unit: [1, 1], tex: (u, a) => `${factor(a)}${group(u)}^3` },
    reciprocal: { label: '$1/x$', f: x => (x === 0 ? NaN : 1 / x), unit: [1, 1], tex: (u, a) => `${a < 0 ? '-' : ''}\\frac{${num(Math.abs(a))}}{${u}}` },
    power: { label: '$2^x$', f: x => Math.pow(2, x), unit: [1, 2], tex: (u, a) => `${near(Math.abs(a), 1) ? (a < 0 ? '-' : '') : `${num(a)} \\cdot `}2^{${u}}` },
    sine: { label: '$\\sin x$', f: Math.sin, unit: [PI / 2, 1], tex: (u, a) => `${factor(a)}\\sin ${group(u)}` }
  };
  const moved = (base, a, b, h, k) => x => a * BASES[base].f(b * (x - h)) + k;
  function movedTex(base, a, b, h, k) {
    if (near(a, 0)) return num(k);
    const x = minus('x', h);
    const u = near(b, 1) ? x : near(h, 0) ? `${factor(b)}x` : `${factor(b)}(${x})`;
    return `${BASES[base].tex(u, a)}${plus(k)}`;
  }
  /* The largest vertical distance between two graphs inside the window. */
  function graphGap(f, g, a, b, cap) {
    let worst = 0;
    for (let i = 0; i <= 80; i++) {
      const x = lerp(a, b, (i + 0.37) / 81);
      const [p, q] = [f(x), g(x)];
      const [pOk, qOk] = [Number.isFinite(p), Number.isFinite(q)];
      if (!pOk && !qOk) continue;
      if (pOk !== qOk) return cap;
      if (Math.abs(p) > cap && Math.abs(q) > cap && p * q > 0) continue;
      worst = Math.max(worst, Math.abs(p - q));
    }
    return worst;
  }
  W.register({
    id: 'functions.transformer',
    title: 'Shift, stretch, reflect',
    tags: ['functions', 'transformations', 'graphs', 'precalculus::graph-transformations'],
    params: {
      base: { default: 'square', options: Object.keys(BASES), label: 'Base graph' },
      a: { default: 1, min: -3, max: 3, step: 0.5, label: 'Vertical factor a' },
      b: { default: 1, min: -3, max: 3, label: 'Horizontal factor b' },
      h: { default: 0, min: -5, max: 5, step: 0.5, label: 'Shift right h' },
      k: { default: 0, min: -4, max: 4, step: 0.5, label: 'Shift up k' },
      ta: { default: -1, min: -3, max: 3, label: 'Target a' }, tb: { default: 1, min: -3, max: 3, label: 'Target b' },
      th: { default: 2, min: -5, max: 5, label: 'Target h' }, tk: { default: 3, min: -4, max: 4, label: 'Target k' },
      showTarget: { default: true, label: 'Show the target graph' },
      showBase: { default: true, label: 'Show the base graph' }
    },
    view: { x: [-6, 6], y: [-4.5, 4.5] }, equal: true,
    derive(s) {
      const gap = graphGap(moved(s.base, s.a, s.b, s.h, s.k), moved(s.base, s.ta, s.tb, s.th, s.tk), -6, 6, 6);
      return { gap, matched: gap < 0.12 };
    },
    controls: [
      { type: 'segmented', key: 'base', label: 'Base graph', hideLabel: true, options: Object.keys(BASES).map(value => ({ value, label: BASES[value].label })), animate: null },
      { type: 'slider', key: 'a', label: 'Vertical $a$' },
      { type: 'segmented', key: 'b', label: 'Horizontal $b$', options: [[-1, '−1'], [-0.5, '−½'], [0.5, '½'], [1, '1'], [2, '2']].map(([value, label]) => ({ value, label })) }
    ],
    readout: [{ label: '$g(x)$', value: s => `$${movedTex(s.base, s.a, s.b, s.h, s.k)}$`, hue: 'cobalt' }],
    describe: s => `The graph of g is the base graph moved ${say(Math.abs(s.h))} ${s.h < 0 ? 'left' : 'right'} and ${say(Math.abs(s.k))} ${s.k < 0 ? 'down' : 'up'}, with vertical factor ${say(s.a)} and horizontal factor ${say(s.b)}.${s.showTarget ? (s.matched ? ' It covers the target graph.' : ` The largest gap to the target graph in the window is ${say(s.gap)}.`) : ''}`,
    goals: {
      match: { solution: s => ({ a: s.ta, b: s.tb, h: s.th, k: s.tk }), prompt: 'Cover the target graph with $g$.', check: s => s.matched },
      flip: { solution: { a: -1, b: 1, h: 0, k: 0 }, prompt: 'Reflect the graph across the $x$-axis and leave everything else alone.', check: s => near(s.a, -1, 0.01) && near(s.b, 1, 0.01) && near(s.h, 0, 0.01) && near(s.k, 0, 0.01) },
      shift: { solution: { a: 1, b: 1, h: -3, k: -2 }, prompt: 'Build $g(x) = f(x + 3) - 2$.', check: s => near(s.a, 1, 0.01) && near(s.b, 1, 0.01) && near(s.h, -3, 0.01) && near(s.k, -2, 0.01) },
      squash: { solution: { a: 0.5, b: 1, h: 0, k: 0 }, prompt: 'Halve every height and keep the base point at the origin.', check: s => near(s.a, 0.5, 0.01) && near(s.b, 1, 0.01) && near(s.h, 0, 0.01) && near(s.k, 0, 0.01) }
    },
    build(fig) {
      const g = s => moved(s.base, s.a, s.b, s.h, s.k);
      const target = s => moved(s.base, s.ta, s.tb, s.th, s.tk);
      const inside = (x, y) => Math.abs(y) < 3.7;
      fig.grid();
      fig.axes();
      const paint = s => (s.matched ? 'jade' : 'persimmon');
      fig.curve((x, s) => target(s)(x), { hue: paint, stroke: 'soft', width: 13, show: s => s.showTarget, layer: 'back' });
      fig.curve((x, s) => target(s)(x), {
        hue: paint, width: 1.75, dash: '5 6', show: s => s.showTarget, layer: 'fill',
        labelAt: s => spot(target(s), -5, 5.2, (x, y) => inside(x, y) && Math.abs(y - g(s)(x)) > 0.8),
        label: { tex: s => (s.matched ? 'match' : 'target'), text: true, size: 'sm', hue: paint, show: s => s.showTarget }
      });
      fig.curve((x, s) => BASES[s.base].f(x), {
        hue: 'muted', width: 2, show: s => s.showBase,
        labelAt: s => -spot(x => BASES[s.base].f(-x), -5.4, 5, (x, y) => inside(x, y) && Math.abs(y) > 0.4 && Math.abs(y - g(s)(-x)) > 0.6),
        label: { tex: 'f', show: s => graphGap(g(s), BASES[s.base].f, -6, 6, 6) > 0.3 }
      });
      fig.segment([0, 0], s => [s.h, s.k], { stroke: 'muted', width: 2, dash: '2 6', show: s => Math.hypot(s.h, s.k) > 0.9 && s.showBase });
      fig.curve((x, s) => g(s)(x), {
        hue: 'cobalt', width: 3.5, key: true,
        labelAt: s => spot(g(s), -5, 5, (x, y) => inside(x, y) && Math.abs(y - target(s)(x)) > (s.showTarget ? 0.9 : -1) && Math.hypot(x - s.h, y - s.k) > 1.4),
        label: { tex: 'g', size: 'lg' }
      });
      fig.handle({ x: 'h', y: 'k', snap: 0.5, hue: 'cobalt', name: 'Move the graph', constrain: q => [clamp(q[0], -5, 5), clamp(q[1], -4, 4)], valueText: s => `shifted ${say(s.h)} across, ${say(s.k)} up` });
      fig.handle({
        at: s => { const [x, y] = BASES[s.base].unit; return [clamp(s.h + x / fig.target.b, -5.7, 5.7), clamp(s.k + s.a * y, -4.2, 4.2)]; },
        to: (p, s) => ({ a: (p[1] - s.k) / BASES[s.base].unit[1] }),
        key: 'a', snap: 0.5, step: 0.5, axis: 'y', hue: 'iris', name: 'Stretch the graph vertically', valueText: s => `vertical factor ${say(s.a)}`
      });
    }
  });

  /* ---------- Composition on three number lines ---------- */
  const MAPS = {
    plus: { label: '$x + 2$', tex: x => `${x} + 2`, f: x => x + 2 },
    double: { label: '$2x$', tex: x => `2${group(x)}`, f: x => 2 * x },
    square: { label: '$x^2$', tex: x => `${group(x)}^2`, f: x => x * x },
    root: { label: '$\\sqrt{x}$', tex: x => `\\sqrt{${x}}`, f: x => (x < -1e-9 ? NaN : Math.sqrt(Math.max(0, x))) },
    reciprocal: { label: '$1/x$', tex: x => `\\frac{1}{${x}}`, f: x => (near(x, 0, 1e-9) ? NaN : 1 / x) }
  };
  const LINES = [4, 2, 0];
  const SCALE = [-6, 10];
  W.register({
    id: 'functions.composition',
    title: 'One function after another',
    tags: ['functions', 'composition', 'precalculus::functions-domain-range', 'foundations::functions-as-maps'],
    params: {
      x: { default: 0, min: -5, max: 5, step: 0.5, label: 'Input x' },
      g: { default: 'plus', options: Object.keys(MAPS), label: 'Function g' },
      f: { default: 'square', options: Object.keys(MAPS), label: 'Function f' },
      order: { default: 'fg', options: ['fg', 'gf'], label: 'Order' }
    },
    view: w => (w < 480 ? { x: [-7.6, 11.2], y: [-0.65, 4.7] } : { x: [-10, 12.4], y: [-0.65, 4.7] }), height: 320,
    derive(s) {
      const [one, two] = s.order === 'fg' ? [s.g, s.f] : [s.f, s.g];
      const u = MAPS[one].f(s.x);
      const y = MAPS[two].f(u);
      const other = MAPS[one].f(MAPS[two].f(s.x));
      return { u, y, other, one, two, defined: Number.isFinite(y), agree: Number.isFinite(y) && near(y, other, 0.02) };
    },
    controls: [
      { type: 'segmented', key: 'g', label: '$g$', hue: 'cobalt', options: Object.keys(MAPS).map(value => ({ value, label: MAPS[value].label })), animate: null },
      { type: 'segmented', key: 'f', label: '$f$', hue: 'persimmon', options: Object.keys(MAPS).map(value => ({ value, label: MAPS[value].label })), animate: null },
      { type: 'segmented', key: 'order', label: 'Order', hideLabel: true, options: [{ value: 'fg', label: '$g$ first' }, { value: 'gf', label: '$f$ first' }], animate: null }
    ],
    readout: [
      { label: 'Rule', value: s => `$${s.order === 'fg' ? 'f(g(x))' : 'g(f(x))'} = ${MAPS[s.two].tex(MAPS[s.one].tex('x'))}$` },
      { label: 'Other order', value: s => (Number.isFinite(s.other) ? `$${num(s.other)}$` : 'undefined') }
    ],
    describe(s) {
      const names = s.order === 'fg' ? ['g', 'f'] : ['f', 'g'];
      const start = `Three number lines. The input ${say(s.x)} `;
      if (!Number.isFinite(s.u)) return `${start}has no image under ${names[0]}, so the chain stops there.`;
      return `${start}goes to ${say(s.u)} under ${names[0]}, ${s.defined ? `and then to ${say(s.y)} under ${names[1]}.` : `where ${names[1]} is undefined.`} ${s.agree ? 'Both orders give the same output here.' : ''}`;
    },
    goals: {
      nine: { solution: s => { const [one, two] = s.order === 'fg' ? [s.g, s.f] : [s.f, s.g]; const x = [1, -5, 3, -3].concat(range(21, i => i / 2 - 5)).find(v => near(MAPS[two].f(MAPS[one].f(v)), 9, 0.01)); return x === undefined ? { g: 'plus', f: 'square', order: 'fg', x: 1 } : { x }; }, prompt: 'Choose an input whose final output is 9.', goal: { state: 'y', near: 9, tolerance: 0.01 } },
      stuck: { solution: s => { const [one, two] = s.order === 'fg' ? [s.g, s.f] : [s.f, s.g]; const x = [-3, 0, -2].concat(range(21, i => i / 2 - 5)).find(v => !Number.isFinite(MAPS[two].f(MAPS[one].f(v)))); return x === undefined ? { f: 'root', g: 'plus', order: 'fg', x: -3 } : { x }; }, prompt: 'Find functions and an input that never reach the last line.', check: s => !s.defined },
      agree: { solution: s => { const x = s.f === s.g ? undefined : [-0.5, 0, 1, 2].concat(range(21, i => i / 2 - 5)).find(v => near(MAPS[s.f].f(MAPS[s.g].f(v)), MAPS[s.g].f(MAPS[s.f].f(v)), 0.02)); return x === undefined ? { g: 'plus', f: 'square', x: -0.5 } : { x }; }, prompt: 'Find an input for which both orders give the same output.', check: s => s.agree && s.f !== s.g }
    },
    build(fig) {
      const names = s => (s.order === 'fg' ? ['g', 'f'] : ['f', 'g']);
      const hues = s => (s.order === 'fg' ? ['cobalt', 'persimmon'] : ['persimmon', 'cobalt']);
      const onScale = v => v >= SCALE[0] - 1e-9 && v <= SCALE[1] + 1e-9;
      /* An arrow that would leave the line stops at the end of the scale. */
      const reach = (from, to, y0, y1) => {
        if (onScale(to)) return [to, y1];
        const edge = to > 0 ? SCALE[1] + 1 : SCALE[0] - 1;
        const t = clamp((edge - from) / (to - from), 0, 1);
        return [edge, lerp(y0, y1, t)];
      };
      /* All images at once, as faint threads. */
      fig.custom(ctx => [0, 1].map(k => {
        const map = MAPS[k ? ctx.state.two : ctx.state.one].f;
        let d = '';
        for (let v = k ? SCALE[0] : -5; v <= (k ? SCALE[1] : 5); v += 0.5) {
          const w = map(v);
          if (!Number.isFinite(w)) continue;
          const [a, b] = [ctx.px([v, LINES[k]]), ctx.px(reach(v, w, LINES[k], LINES[k + 1]))];
          d += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
        }
        return ctx.el('path', { d, hue: hues(ctx.state)[k], stroke: 'soft', width: 1.75 });
      }), { layer: 'back' });
      fig.custom(ctx => LINES.map((y, k) => {
        const lo = k === 0 ? -5 : SCALE[0];
        const hi = k === 0 ? 5 : SCALE[1];
        const [a, b] = [ctx.px([lo - 0.4, y]), ctx.px([hi + 0.4, y])];
        let d = `M${a[0]} ${a[1]}H${b[0]}`;
        const texts = [];
        for (let v = Math.ceil(lo); v <= hi; v++) {
          const q = ctx.px([v, y]);
          d += `M${q[0]} ${q[1] - (v ? 3.5 : 6)}v${v ? 7 : 12}`;
          if (v % 2 === 0) texts.push(ctx.el('text', { x: q[0], y: q[1] + 19, 'text-anchor': 'middle', class: 'mf-tick', text: say(v), fill: 'muted' }));
        }
        return ctx.el('g', {}, [ctx.el('path', { d, stroke: 'muted', width: 1.75 }), ...texts]);
      }), { layer: 'grid', static: true });
      [0, 1].forEach(k => {
        fig.label(() => [fig.narrow ? -7.2 : -9.6, LINES[k] - 0.86], s => names(s)[k], { hue: s => hues(s)[k], prefer: 'e', r: 0, pin: true, size: 'lg' });
      });
      const undefinedAt = (s, k) => (k ? Number.isFinite(s.u) && !Number.isFinite(s.y) : !Number.isFinite(s.u));
      [0, 1].forEach(k => {
        const from = s => (k ? s.u : s.x);
        const to = s => (k ? s.y : s.u);
        fig.vector(s => [from(s), LINES[k]], s => (onScale(from(s)) && Number.isFinite(to(s)) ? reach(from(s), to(s), LINES[k] - 0.08, LINES[k + 1] + 0.1) : [NaN, NaN]), { hue: s => hues(s)[k], width: 4, key: true });
        fig.point(s => (onScale(to(s)) ? [to(s), LINES[k + 1]] : [NaN, NaN]), {
          hue: s => hues(s)[k], r: 7
        });
        /* The name of a value stands above its line, on the side the arrow does not come from. At the edge of the figure it takes the other side, clear of the arrow. */
        const text = s => (k ? `${s.order === 'fg' ? 'f(g(x))' : 'g(f(x))'} = ${num(s.y)}` : `${names(s)[0]}(x) = ${num(s.u)}`);
        const spot = s => {
          const [tail, tip] = [fig.px([from(s), LINES[k]]), fig.px([to(s), LINES[k + 1]])];
          const room = (k ? 88 : 60) + 9.5 * num(to(s)).length;
          const free = tip[0] < tail[0] ? -1 : 1;
          const fits = side => (side > 0 ? tip[0] + 12 + room < fig.width : tip[0] - 12 - room > 0);
          const side = fits(free) || !fits(-free) ? free : -free;
          return { side, at: fig.world([tip[0] + side * (12 + (side === free ? 0 : Math.abs(tail[0] - tip[0]) * 34 / Math.max(1, tip[1] - tail[1]))), tip[1] - 21]) };
        };
        const shown = s => onScale(from(s)) && Number.isFinite(to(s)) && onScale(to(s));
        fig.label(s => (shown(s) ? spot(s).at : [NaN, NaN]), text, { hue: s => hues(s)[k], prefer: s => (shown(s) && spot(s).side < 0 ? 'w' : 'e'), r: 0, pin: true, priority: 4 });
        fig.label(s => (Number.isFinite(to(s)) && !onScale(to(s)) && onScale(from(s)) ? [to(s) > 0 ? SCALE[1] - 0.5 : SCALE[0] + 1.5, LINES[k + 1] + 0.2] : [NaN, NaN]), s => `${num(to(s))} \\to`, { hue: s => hues(s)[k], prefer: 'n', priority: 4 });
        fig.custom(ctx => {
          if (!undefinedAt(ctx.state, k)) return ctx.el('g');
          const q = ctx.px([from(ctx.state), LINES[k] - 0.55]);
          return ctx.el('path', { d: `M${q[0] - 7} ${q[1] - 7}l14 14m0 -14l-14 14`, stroke: 'ink', width: 3.5 });
        });
        fig.label(s => (undefinedAt(s, k) ? [from(s), LINES[k] - 0.55] : [NaN, NaN]), s => `$${names(s)[k]}$ is undefined here`, { text: true, prefer: 'e', r: 14, priority: 4 });
      });
      fig.handle({ x: 'x', y: LINES[0], axis: 'x', snap: 0.5, hue: 'ink', name: 'Input x', label: { tex: s => `x = ${num(s.x)}`, prefer: 'n', hue: 'ink' }, valueText: s => `input ${say(s.x)}, output ${s.defined ? say(s.y) : 'undefined'}` });
    }
  });

  /* ---------- Inverse as a mirror image ---------- */
  const MIRRORS = {
    square: { label: '$x^2 - 2$', f: x => x * x - 2, inverse: s => (s.oneToOne ? (s.lo >= -0.01 ? '\\sqrt{x + 2}' : '-\\sqrt{x + 2}') : null) },
    cube: { label: '$\\tfrac{1}{4}x^3$', f: x => x * x * x / 4, inverse: () => '\\sqrt[3]{4x}' },
    power: { label: '$2^x$', f: x => Math.pow(2, x), inverse: () => '\\log_2 x' },
    line: { label: '$2x - 1$', f: x => 2 * x - 1, inverse: () => '\\tfrac{1}{2}(x + 1)' },
    sine: { label: '$2\\sin x$', f: x => 2 * Math.sin(x), inverse: s => (s.oneToOne && s.lo >= -PI / 2 - 0.05 && s.hi <= PI / 2 + 0.05 ? '\\arcsin \\tfrac{x}{2}' : s.oneToOne ? 'f^{-1}(x)' : null) }
  };
  const TOP = 3.8;
  /* Other inputs in [lo, hi] with the same output as x0. */
  function twins(f, x0, lo, hi) {
    const y = f(x0);
    const out = [];
    const n = 240;
    let a = lo;
    let va = f(a) - y;
    for (let i = 1; i <= n; i++) {
      const b = lerp(lo, hi, i / n);
      const vb = f(b) - y;
      if (va * vb < 0 || vb === 0) {
        let [l, r, vl] = [a, b, va];
        for (let k = 0; k < 30; k++) { const m = (l + r) / 2; const vm = f(m) - y; if (vm * vl > 0) { l = m; vl = vm; } else r = m; }
        const x = (l + r) / 2;
        if (Math.abs(x - x0) > 0.04 && !out.some(q => near(q, x, 0.01))) out.push(x);
      }
      a = b;
      va = vb;
    }
    return out;
  }
  function monotone(f, lo, hi) {
    let up = false;
    let down = false;
    for (let i = 1; i <= 160; i++) {
      const d = f(lerp(lo, hi, i / 160)) - f(lerp(lo, hi, (i - 1) / 160));
      if (d > 1e-4) up = true;
      if (d < -1e-4) down = true;
    }
    return !(up && down);
  }
  W.register({
    id: 'functions.inverse-mirror',
    title: 'The inverse is a mirror image',
    tags: ['functions', 'inverse', 'graphs', 'precalculus::inverse-functions-modeling'],
    params: {
      fn: { default: 'square', options: Object.keys(MIRRORS), label: 'Function' },
      x: { default: 1.5, min: -4.5, max: 4.5, step: 0.1, label: 'Point' },
      lo: { default: -3, min: -4.5, max: 3.5, step: 0.1, label: 'Left end of the domain' },
      hi: { default: 3, min: -3.5, max: 4.5, step: 0.1, label: 'Right end of the domain' },
      showDomain: { default: true, label: 'Show the domain handles' }
    },
    view: { x: [-5, 5], y: [-4.2, 4.2] }, equal: true,
    derive(s) {
      const f = MIRRORS[s.fn].f;
      const hi = Math.max(s.hi, s.lo + 0.5);
      let px = clamp(s.x, s.lo, hi);
      for (let i = 0; i < 90 && Math.abs(f(px)) > TOP; i++) px += px > 0 ? -0.05 : 0.05;
      px = clamp(px, s.lo, hi);
      return { px, py: f(px), right: hi, oneToOne: monotone(f, s.lo, hi), width: hi - s.lo };
    },
    controls: [{ type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: ['square', 'cube', 'power', 'sine'].map(value => ({ value, label: MIRRORS[value].label })), animate: null }],
    readout: [
      { label: 'Point on $f$', value: s => `$(${num(s.px)},\\, ${num(s.py)})$`, hue: 'cobalt' },
      { label: 'Mirror image', value: s => `$(${num(s.py)},\\, ${num(s.px)})$`, hue: 'persimmon' },
      { label: '$f^{-1}(x)$', value: s => { const t = MIRRORS[s.fn].inverse(s); return t && t !== 'f^{-1}(x)' ? `$${t}$` : s.oneToOne ? 'exists' : 'not a function yet'; } }
    ],
    describe: s => `The graph of f on the domain from ${say(s.lo)} to ${say(s.right)} and its mirror image across the line y = x. The point (${say(s.px)}, ${say(s.py)}) reflects to (${say(s.py)}, ${say(s.px)}). ${s.oneToOne ? 'Each output comes from one input, so the mirror image is a function.' : 'Some output comes from two inputs, so the mirror image is not a function.'}`,
    goals: {
      'one-to-one': { solution: s => (s.fn === 'sine' ? { lo: -1.5, hi: 1.5 } : { lo: 0, hi: 3 }), prompt: 'Trim the domain until the mirror image is a function.', check: s => s.oneToOne && s.width >= 1 },
      'on-mirror': { solution: s => { const x = { square: 2, cube: 2, line: 1, sine: 0 }[s.fn]; const patch = x === undefined ? { fn: 'square', x: 2 } : { x }; return patch.x >= s.lo && patch.x <= s.hi ? patch : Object.assign(patch, { lo: -3, hi: 3 }); }, prompt: 'Find a point of $f$ that its mirror image does not move.', check: s => near(s.px, s.py, 0.06) },
      image: { solution: s => Object.assign({ fn: 'square', x: 0 }, s.lo <= 0 && s.hi >= 0.5 ? null : { lo: -3, hi: 3 }), prompt: 'Make the mirror image land on $(-2, 0)$.', check: s => near(s.py, -2, 0.03) && near(s.px, 0, 0.05) }
    },
    build(fig) {
      const f = s => MIRRORS[s.fn].f;
      const others = s => twins(f(s), s.px, s.lo, s.right).slice(0, 3);
      fig.grid();
      fig.axes();
      fig.line([0, 0], [1, 1], { stroke: 'muted', width: 2, dash: '7 7', layer: 'grid' });
      fig.label(() => [fig.bounds.y[1] - 0.9, fig.bounds.y[1] - 0.9], 'y = x', { prefer: 'se', size: 'sm', priority: 0, optional: true });
      /* Horizontal line test, and the same line after reflection. */
      const meets = s => others(s).length > 0;
      fig.line(s => [0, s.py], s => [1, s.py], { hue: 'cobalt', width: 1.75, dash: '4 6', show: meets });
      fig.line(s => [s.py, 0], s => [s.py, 1], { hue: 'persimmon', width: 1.75, dash: '4 6', show: meets });
      fig.parametric((t, s) => [f(s)(t), t], s => [s.lo, s.right], { hue: 'persimmon', width: 3.5, key: true });
      fig.curve((x, s) => f(s)(x), { hue: 'cobalt', width: 3.5, domain: s => [s.lo, s.right], key: true });
      fig.label(s => { const x = spot(f(s), s.lo, s.right, (q, y) => Math.abs(y) < 3.3 && y > q + 0.6); return [x, f(s)(x)]; }, 'f', { hue: 'cobalt', size: 'lg', prefer: 'nw' });
      fig.label(s => { const x = spot(f(s), s.lo, s.right, (q, y) => Math.abs(y) < 3.9 && y > q + 0.6 && Math.abs(q) < 3.6); return [f(s)(x), x]; }, s => (s.oneToOne ? 'f^{-1}' : '\\text{mirror}'), { hue: 'persimmon', size: 'lg', prefer: 'se' });
      /* The domain as a bar on the axis. */
      fig.segment(s => [s.lo, 0], s => [s.right, 0], { hue: 'cobalt', width: 7, opacity: 0.35, show: s => s.showDomain, layer: 'grid' });
      fig.dots(s => { const y = s.py; return [].concat(...others(s).map(x => [{ x, y, hue: 'cobalt' }, { x: y, y: x, hue: 'persimmon' }])); }, { r: 7, fill: 'paper', stroke: 'hue', width: 3 });
      fig.segment(s => [s.px, s.py], s => [s.py, s.px], { stroke: 'ink', width: 2 });
      fig.point(s => [s.py, s.px], { hue: 'persimmon', r: 8, show: s => Math.abs(s.px - s.py) > 0.04 });
      [['lo', 'Left end of the domain'], ['hi', 'Right end of the domain']].forEach(([key, name], i) => fig.handle({
        at: s => [i ? s.right : s.lo, 0], to: (p, s) => ({ [key]: i ? Math.max(p[0], s.lo + 0.5) : Math.min(p[0], s.right - 0.5) }),
        key, snap: 0.1, step: 0.1, axis: 'x', hue: 'ink', name, show: s => s.showDomain, valueText: s => say(i ? s.right : s.lo)
      }));
      fig.handle({
        at: s => [s.px, s.py],
        to: (p, s) => {
          /* The nearest point of the visible curve follows the pointer. */
          let best = [Infinity, s.px];
          for (let i = 0; i <= 200; i++) {
            const x = lerp(s.lo, s.right, i / 200);
            const y = f(s)(x);
            const d = Math.hypot(x - p[0], y - p[1]);
            if (Math.abs(y) <= TOP && d < best[0]) best = [d, x];
          }
          return { x: best[1] };
        },
        key: 'x', snap: 0.1, step: 0.1, hue: 'cobalt', name: 'Point on f', valueText: s => `(${say(s.px)}, ${say(s.py)})`
      });
    }
  });

  /* ---------- Roots shape a polynomial ---------- */
  const ROOT_KEYS = ['r1', 'r2', 'r3', 'r4'];
  const rootsOf = s => ROOT_KEYS.slice(0, Math.round(s.n)).map(k => s[k]);
  /* Equal roots merge into one entry with a multiplicity. */
  function clusters(roots) {
    const out = [];
    roots.slice().sort((a, b) => a - b).forEach(r => {
      const last = out[out.length - 1];
      if (last && near(last.r, r, 0.02)) last.m += 1; else out.push({ r, m: 1 });
    });
    return out;
  }
  const product = (roots, x) => roots.reduce((p, r) => p * (x - r), 1);
  const loneTex = list => (list.length === 1 && list[0].m === 1 ? minus('x', list[0].r) : factorsTex(list));
  const factorsTex = list => list.map(c => `${near(c.r, 0, 5e-3) ? 'x' : `(${minus('x', c.r)})`}${c.m > 1 ? `^${c.m}` : ''}`).join('');
  W.register({
    id: 'functions.polynomial-roots',
    title: 'Roots shape the curve',
    tags: ['functions', 'polynomials', 'graphs', 'precalculus::poly-rational-graphs', 'algebra-advanced::polynomials-factoring'],
    params: {
      n: { default: 3, min: 1, max: 4, step: 1, discrete: true, label: 'Number of roots' },
      r1: { default: -3, min: -4, max: 4, step: 0.5, label: 'Root 1' }, r2: { default: -0.5, min: -4, max: 4, step: 0.5, label: 'Root 2' },
      r3: { default: 2, min: -4, max: 4, step: 0.5, label: 'Root 3' }, r4: { default: 3.5, min: -4, max: 4, step: 0.5, label: 'Root 4' },
      negative: { default: false, label: 'Negative leading coefficient' },
      showSign: { default: true, label: 'Shade where the value is positive or negative' }
    },
    view: { x: [-5.2, 5.2], y: [-3.2, 3.2] }, height: 340,
    derive(s) {
      const roots = rootsOf(s);
      const list = clusters(roots);
      const right = s.negative ? 'down' : 'up';
      const left = (roots.length % 2 === 0) === !s.negative ? 'up' : 'down';
      let top = 0;
      for (let i = 0; i <= 120; i++) top = Math.max(top, Math.abs(product(roots, lerp(list[0].r - 0.6, list[list.length - 1].r + 0.6, i / 120))));
      return { degree: roots.length, left, right, distinct: list.length, touching: list.filter(c => c.m % 2 === 0).length, flat: list.filter(c => c.m > 1 && c.m % 2 === 1).length, fit: 2.1 / top };
    },
    controls: [
      { type: 'stepper', key: 'n', label: 'Roots' },
      { type: 'toggle', key: 'negative', label: 'Negative leading coefficient' }
    ],
    readout: [
      { label: '$p(x)$', value: s => `$${s.negative ? '-' : ''}${factorsTex(clusters(rootsOf(s)))}$`, hue: 'cobalt' },
      { label: 'Ends', value: s => `left ${s.left}, right ${s.right}` }
    ],
    describe: s => `A polynomial of degree ${s.degree} with ${clusters(rootsOf(s)).map(c => `a root at ${say(c.r)}${c.m > 1 ? ` of multiplicity ${c.m}` : ''}, where the curve ${c.m % 2 ? 'crosses' : 'touches'} the axis`).join('; ')}. The left end goes ${s.left} and the right end goes ${s.right}. The vertical scale adjusts to fit the frame.`,
    goals: {
      touch: { solution: s => { const r = s.r2; const patch = { n: Math.max(2, s.n), r1: r }; if (patch.n > 2 && Math.abs(s.r3 - r) < 0.5) patch.r3 = r > 0 ? r - 3 : r + 3; return patch; }, prompt: 'Make the curve touch the axis at a point without crossing it there.', check: s => s.touching > 0 },
      triple: { solution: { n: 3, r1: 1, r2: 1, r3: 1 }, prompt: 'Make the curve flatten as it crosses the axis.', check: s => s.flat > 0 },
      'both-down': { solution: s => ({ n: s.n % 2 === 0 ? s.n : 2, negative: true }), prompt: 'Make both ends point down.', check: s => s.left === 'down' && s.right === 'down' },
      'never-negative': { solution: { n: 4, r1: -2, r2: -2, r3: 1, r4: 1, negative: false }, prompt: 'Build a curve that never goes below the axis.', check: s => s.distinct === s.touching && !s.negative }
    },
    build(fig) {
      const p = (x, s) => (s.negative ? -1 : 1) * s.fit * product(rootsOf(s), x);
      fig.grid({ step: 1 });
      fig.axes({ numbers: true, step: 1, tick: (v, axis) => (axis === 'y' ? '' : say(v)) });
      /* The curve ends in arrowheads where it reaches a fixed height outside the outer roots. */
      const reach = (s, side, level) => {
        const roots = rootsOf(s);
        const start = side < 0 ? Math.min(...roots) : Math.max(...roots);
        let [a, b] = [0, 4];
        for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (Math.abs(p(start + side * m, s)) < level) a = m; else b = m; }
        const x = start + side * a;
        return [x, p(x, s)];
      };
      const span = s => [reach(s, -1, 2.8)[0], reach(s, 1, 2.8)[0]];
      fig.area(p, 0, span, { hue: 'cobalt', hueBelow: 'persimmon', show: s => s.showSign });
      fig.curve(p, { hue: 'cobalt', width: 3.5, domain: span, key: true });
      [-1, 1].forEach(side => fig.vector(s => reach(s, side, 2.6), s => reach(s, side, 3.05), { hue: 'cobalt', width: 3.5, head: 16 }));
      /* A cluster of equal roots gets one note about its behavior. */
      ROOT_KEYS.forEach((_, i) => {
        const here = s => clusters(rootsOf(s)).filter(c => c.m > 1)[i];
        /* The note stands in the free space next to the root: opposite the curve, clear of the tick numbers and of the upright axis. */
        const note = s => {
          const c = here(s);
          if (!c) return { at: [NaN, NaN], prefer: 'c' };
          const after = Math.sign(p(c.r + 0.02, s));
          const q = fig.px([c.r, 0]);
          const zero = fig.px([0, 0])[0];
          if (c.m % 2) {
            /* A flat crossing leaves two free corners: one above the axis, and the opposite one below it. */
            const side = after > 0 ? -1 : 1;
            const far = q[0] + side * 124;
            const fits = far > 0 && far < fig.width && !((q[0] - zero) * side < 0 && (far - zero) * side > 0);
            const turn = fits ? side : -side;
            return { at: fig.world([q[0] + turn * 4, q[1] + (fits ? -30 : 40)]), prefer: turn > 0 ? 'e' : 'w' };
          }
          const x = q[0] < zero ? Math.min(q[0], zero - 48) : Math.max(q[0], zero + 48);
          return { at: fig.world([x, q[1] + (after > 0 ? 40 : -30)]), prefer: 'c' };
        };
        fig.label(s => note(s).at, s => { const c = here(s); return c ? `$\\times ${c.m}$ ${c.m % 2 ? 'flat crossing' : 'touches'}` : ''; }, { text: true, size: 'sm', prefer: s => note(s).prefer, r: 0, pin: true, halo: true, priority: 4 });
      });
      ROOT_KEYS.forEach((key, i) => fig.handle({ x: key, y: 0, axis: 'x', snap: 0.5, hue: 'cobalt', name: `Root ${i + 1}`, show: s => i < s.n, valueText: s => say(s[key]), constrain: q => [clamp(q[0], -4, 4), 0] }));
    }
  });

  /* ---------- Rational functions from their factors ---------- */
  /* Cancels common factors. A canceled pole leaves a hole unless another copy of it stays. */
  function reduceFactors(zeros, poles) {
    const top = zeros.slice();
    const bottom = [];
    const cut = [];
    poles.forEach(p => {
      const i = top.findIndex(z => near(z, p, 0.02));
      if (i >= 0) { top.splice(i, 1); cut.push(p); } else bottom.push(p);
    });
    return { top, bottom, holes: cut.filter((p, i) => !bottom.some(q => near(p, q, 0.02)) && cut.findIndex(q => near(p, q, 0.02)) === i) };
  }
  const RATIO_Z = ['z1', 'z2'];
  const RATIO_P = ['p1', 'p2'];
  function rational(s) {
    const r = reduceFactors(RATIO_Z.slice(0, s.zeros).map(k => s[k]), RATIO_P.slice(0, s.poles).map(k => s[k]));
    const f = x => product(r.top, x) / product(r.bottom, x);
    const gap = r.top.length - r.bottom.length;
    const sum = list => list.reduce((a, b) => a + b, 0);
    /* The long-run line y = m x + c: from polynomial division when the degrees allow it. */
    const line = gap < 0 ? [0, 0] : gap === 0 ? [0, 1] : gap === 1 ? [1, sum(r.bottom) - sum(r.top)] : null;
    return Object.assign(r, { f, line });
  }
  const lineTex = l => (l[0] ? `y = x${plus(l[1])}` : `y = ${num(l[1])}`);
  W.register({
    id: 'functions.rational',
    title: 'Zeros, poles, and holes',
    tags: ['functions', 'rational', 'graphs', 'asymptotes', 'intermediate-algebra::rational-expressions'],
    params: {
      zeros: { default: 1, min: 0, max: 2, step: 1, discrete: true, label: 'Factors above' },
      poles: { default: 1, min: 1, max: 2, step: 1, discrete: true, label: 'Factors below' },
      z1: { default: -1, min: -5, max: 5, step: 0.5, label: 'Zero 1' }, z2: { default: 3, min: -5, max: 5, step: 0.5, label: 'Zero 2' },
      p1: { default: 1.5, min: -5, max: 5, step: 0.5, label: 'Pole 1' }, p2: { default: -3, min: -5, max: 5, step: 0.5, label: 'Pole 2' }
    },
    view: { x: [-6, 6], y: [-4.8, 4.8] }, equal: true,
    derive(s) {
      const r = rational(s);
      return { holes: r.holes.length, asymptotes: Array.from(new Set(r.bottom.map(p => steps(p, 0.01)))).length, level: r.line && !r.line[0] ? r.line[1] : null, slant: !!(r.line && r.line[0]) && r.bottom.length > 0, offset: r.line ? r.line[1] : 0 };
    },
    controls: [
      { type: 'stepper', key: 'zeros', label: 'Factors above', hue: 'cobalt' },
      { type: 'stepper', key: 'poles', label: 'Factors below', hue: 'persimmon' }
    ],
    readout: [
      { label: '$f(x)$', value: s => `$\\dfrac{${s.zeros ? loneTex(clusters(RATIO_Z.slice(0, s.zeros).map(k => s[k]))) : '1'}}{${loneTex(clusters(RATIO_P.slice(0, s.poles).map(k => s[k])))}}$` },
      { label: 'Far away', value: s => { const l = rational(s).line; return l ? `$${lineTex(l)}$` : 'no line'; }, hue: 'persimmon' }
    ],
    describe(s) {
      const r = rational(s);
      const parts = [r.top.length ? `The curve crosses the axis at ${r.top.map(z => say(z)).join(' and ')}.` : 'The curve has no zeros.'];
      parts.push(r.bottom.length ? `It has a vertical asymptote at ${Array.from(new Set(r.bottom)).map(p => say(p)).join(' and ')}.` : 'It has no vertical asymptote.');
      if (r.holes.length) parts.push(`A common factor cancels and leaves a hole at x = ${r.holes.map(p => say(p)).join(' and ')}.`);
      if (r.line) parts.push(`Far from the origin the curve approaches ${lineTex(r.line)}.`);
      return parts.join(' ');
    },
    goals: {
      hole: { solution: s => ({ zeros: Math.max(1, s.zeros), p1: s.z1 }), prompt: 'Turn a vertical asymptote into a hole.', check: s => s.holes > 0 },
      slant: { solution: s => Object.assign({ zeros: 2, poles: 1 }, s.z1 !== s.p1 && s.z2 !== s.p1 ? null : { z1: -1, z2: 3, p1: 1.5 }), prompt: 'Make the curve approach a slanted line.', check: s => s.slant },
      'flat-zero': { solution: s => ({ zeros: Math.min(1, s.zeros), poles: 2 }), prompt: 'Make the curve approach $y = 0$ on both sides.', check: s => s.level === 0 },
      'slant-through-origin': { solution: { zeros: 2, poles: 1, z1: -2, z2: 3, p1: 1 }, prompt: 'Make the curve approach the line $y = x$.', check: s => s.slant && near(s.offset, 0, 0.01) }
    },
    build(fig) {
      const poleY = -4;
      const cancelled = (s, key) => { const v = s[key]; return !rational(s).bottom.some(p => near(p, v, 0.02)); };
      fig.grid();
      fig.axes();
      RATIO_P.forEach((key, i) => {
        fig.line(s => [s[key], 0], s => [s[key], 1], { hue: 'persimmon', width: 2, dash: s => (cancelled(s, key) ? '1 7' : '8 6'), opacity: s => (cancelled(s, key) ? 0.6 : 1), show: s => i < s.poles });
      });
      fig.line(s => { const l = rational(s).line || [0, 99]; return [0, l[1]]; }, s => { const l = rational(s).line || [0, 99]; return [1, l[0] + l[1]]; }, { hue: 'persimmon', width: 2, dash: '8 6' });
      fig.label(s => {
        const r = rational(s);
        if (!r.line) return [NaN, NaN];
        const [m, c] = r.line;
        const xs = m ? [clamp(3.6 - c, -5, 5), clamp(-3.4 - c, -5, 5)] : [5.2, -5.2];
        const x = xs.slice().sort((a, b) => Math.min(...r.bottom.map(p => Math.abs(b - p)), 9) - Math.min(...r.bottom.map(p => Math.abs(a - p)), 9))[0];
        return [x, m * x + c];
      }, s => { const l = rational(s).line; return l ? lineTex(l) : ''; }, { hue: 'persimmon', prefer: 'n', size: 'sm', priority: 2 });
      fig.curve((x, s) => rational(s).f(x), { hue: 'cobalt', width: 3.5, key: true });
      fig.dots(s => { const r = rational(s); return r.holes.map(x => ({ x, y: r.f(x) })); }, { hue: 'cobalt', r: 7, fill: 'paper', stroke: 'hue', width: 3 });
      fig.label(s => { const r = rational(s); return r.holes.length ? [r.holes[0], r.f(r.holes[0])] : [NaN, NaN]; }, 'hole', { text: true, size: 'sm', prefer: 'ne', r: 13, priority: 3 });
      RATIO_P.forEach((key, i) => fig.handle({ x: key, y: poleY, axis: 'x', snap: 0.5, hue: 'persimmon', name: `Pole ${i + 1}`, show: s => i < s.poles, valueText: s => `${say(s[key])}${cancelled(s, key) ? ', canceled' : ''}` }));
      RATIO_Z.forEach((key, i) => fig.handle({ x: key, y: 0, axis: 'x', snap: 0.5, hue: 'cobalt', name: `Zero ${i + 1}`, show: s => i < s.zeros, valueText: s => say(s[key]) }));
    }
  });

  /* ---------- Exponential growth: slope against height ---------- */
  W.register({
    id: 'functions.exp-log',
    title: 'Slope against height',
    tags: ['functions', 'exponentials', 'logarithms', 'precalculus::exponentials-logarithms', 'algebra-advanced::exponents-logarithms'],
    params: {
      b: { default: 2, min: 1.2, max: 4, step: 0.02, label: 'Base b' },
      x: { default: 0.8, min: -2.5, max: 4, step: 0.05, label: 'Position x' },
      mode: { default: 'slope', options: ['slope', 'inverse'], label: 'Picture' },
      partner: { default: true, label: 'Show the logarithm beside the power' }
    },
    view: { x: [-3.2, 4.8], y: [-2.6, 4.8] }, equal: true,
    derive(s) {
      const x = Math.min(s.x, Math.log(4) / Math.log(s.b), 3.4);
      const y = Math.pow(s.b, x);
      return { px: x, height: y, slope: y * Math.log(s.b), ratio: Math.log(s.b) };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Picture', hideLabel: true, options: [{ value: 'slope', label: 'Slope' }, { value: 'inverse', label: 'Logarithm' }], animate: null },
      { type: 'slider', key: 'b', label: 'Base $b$' }
    ],
    readout: [
      { label: 'Height', value: s => say(s.height, 2), hue: 'cobalt', show: s => s.mode === 'slope' },
      { label: 'Slope', value: s => say(s.slope, 2), hue: 'persimmon', show: s => s.mode === 'slope' },
      { label: 'Slope ÷ height', value: s => say(s.ratio, 3), show: s => s.mode === 'slope' },
      { label: 'Power', value: s => `$${num(s.b)}^{${num(s.px)}} = ${num(s.height)}$`, hue: 'cobalt', show: s => s.mode === 'inverse' },
      { label: 'Logarithm', value: s => `$\\log_{${num(s.b)}} ${num(s.height)} = ${num(s.px)}$`, hue: 'persimmon', show: s => s.mode === 'inverse' && s.partner }
    ],
    describe: s => (s.mode === 'slope'
      ? `The curve y = ${say(s.b)} to the x. At x = ${say(s.px)} the height is ${say(s.height)} and the tangent has slope ${say(s.slope)}. Slope divided by height is ${say(s.ratio, 3)} at every point.`
      : !s.partner ? `The curve y = ${say(s.b)} to the x. At x = ${say(s.px)} the height is ${say(s.height)}.`
      : `The curve y = ${say(s.b)} to the x and its mirror image, the logarithm with base ${say(s.b)}. The point (${say(s.px)}, ${say(s.height)}) reflects to (${say(s.height)}, ${say(s.px)}).`),
    goals: {
      'natural-base': { solution: { b: 2.72 }, prompt: 'Find the base for which the slope equals the height at every point.', goal: { state: 'ratio', near: 1, tolerance: 0.0081 } },
      'log-of-one': { solution: { mode: 'inverse', x: 0 }, prompt: 'Move the point to where the logarithm is zero.', check: s => s.mode === 'inverse' && near(s.px, 0, 0.026) },
      'height-two': { solution: s => { const x = Math.log(2) / Math.log(s.b); return x <= 3.4 ? { x: steps(x, 0.001) } : { b: 2, x: 1 }; }, prompt: 'Find the input that makes the height 2.', goal: { state: 'height', near: 2, tolerance: 0.04 } }
    },
    build(fig) {
      const slope = s => s.mode === 'slope';
      const log = s => !slope(s) && s.partner;
      const equal = s => near(s.ratio, 1, 0.0081);
      fig.grid();
      fig.axes();
      fig.line([0, 0], [1, 1], { stroke: 'muted', width: 2, dash: '7 7', layer: 'grid', show: log });
      fig.parametric((t, s) => [Math.pow(s.b, t), t], [-3.5, 5], { hue: 'persimmon', width: 3.5, show: log, key: true });
      fig.label(s => { const t = 4.1; return [t, Math.log(t) / Math.log(s.b)]; }, 'y = \\log_b x', { hue: 'persimmon', prefer: 's', show: log });
      fig.curve((x, s) => Math.pow(s.b, x), { hue: 'cobalt', width: 3.5, key: true });
      fig.label(s => [-2.2, Math.pow(s.b, -2.2)], s => (s.partner ? 'y = b^x' : `y = ${num(s.b)}^x`), { hue: 'cobalt', prefer: 'n' });
      /* Height beside the rise of the tangent over a run of one. */
      const run = s => [s.px + 1, s.height];
      const rise = s => [s.px + 1, s.height + s.slope];
      fig.line(s => [s.px, s.height], rise, { stroke: 'ink', width: 2, show: slope });
      fig.polygon(s => [[s.px, s.height], run(s), rise(s)], { hue: 'persimmon', fill: 'soft', stroke: 'none', show: slope, layer: 'fill' });
      fig.segment(s => [s.px, 0], s => [s.px, s.height], { hue: 'cobalt', width: 8, show: slope, label: { tex: s => (equal(s) ? '\\text{height} = \\text{slope}' : '\\text{height}'), prefer: 'w', size: 'sm', r: 12 } });
      fig.segment(s => [s.px, s.height], run, { stroke: 'ink', width: 2, dash: '5 5', show: slope, label: { tex: '1', prefer: 's', size: 'sm' } });
      fig.segment(run, rise, { hue: 'persimmon', width: 8, show: slope, label: { tex: '\\text{slope}', prefer: 'e', size: 'sm', r: 11 } });
      fig.segment(s => [s.px, s.height], s => [s.height, s.px], { stroke: 'ink', width: 2, show: log });
      fig.point(s => [s.height, s.px], { hue: 'persimmon', r: 8, show: log, label: { tex: s => `(${num(s.height)},\\, ${num(s.px)})`, prefer: 'se', size: 'sm' } });
      fig.handle({ at: s => [s.px, s.height], to: p => ({ x: p[0] }), key: 'x', step: 0.05, snap: 0.05, hue: 'cobalt', name: 'Point on the curve', valueText: s => `x ${say(s.px)}, height ${say(s.height)}` });
    }
  });

  /* ---------- Sequences and partial sums ---------- */
  const termOf = (s, i) => (s.kind === 'geometric' ? s.first * Math.pow(s.r, i - 1) : s.first + (i - 1) * s.d);
  function sumOf(s, n) { let t = 0; for (let i = 1; i <= n; i++) t += termOf(s, i); return t; }
  W.register({
    id: 'functions.sequences',
    title: 'Terms and running totals',
    tags: ['functions', 'sequences', 'series', 'precalculus::sequences-series-sums', 'calculus2::sequences'],
    params: {
      kind: { default: 'geometric', options: ['arithmetic', 'geometric'], label: 'Kind of sequence' },
      first: { default: 4, min: 0.5, max: 5, step: 0.5, label: 'First term' },
      d: { default: 0.5, min: -1, max: 1, step: 0.25, label: 'Difference d' },
      r: { default: 0.5, min: -1, max: 1.25, step: 0.05, label: 'Ratio r' },
      n: { default: 6, min: 1, max: 12, step: 1, discrete: true, label: 'Number of terms' },
      stack: { default: 0, min: 0, max: 1, label: 'Terms (0) or running totals (1)' }
    },
    view: { x: [-0.5, 12.8], y: [-5.4, 10.8] }, height: 340,
    derive(s) {
      const converges = s.kind === 'geometric' && Math.abs(s.r) < 0.999;
      return { last: termOf(s, s.n), total: sumOf(s, s.n), converges, limit: converges ? s.first / (1 - s.r) : null };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Kind', hideLabel: true, options: [{ value: 'arithmetic', label: 'Add $d$' }, { value: 'geometric', label: 'Multiply by $r$' }], animate: null },
      { type: 'segmented', key: 'stack', label: 'Show', hideLabel: true, options: [{ value: 0, label: 'Terms' }, { value: 1, label: 'Running totals' }] },
      { type: 'slider', key: 'r', label: 'Ratio $r$', show: s => s.kind === 'geometric' },
      { type: 'slider', key: 'd', label: 'Difference $d$', show: s => s.kind === 'arithmetic' },
      { type: 'stepper', key: 'n', label: 'Terms' }
    ],
    readout: [
      { label: 'Term', value: s => `$a_{${s.n}} = ${num(s.last, 3)}$`, hue: 'cobalt' },
      { label: 'Total', value: s => `$S_{${s.n}} = ${num(s.total, 3)}$` },
      { label: 'Limit of the totals', value: s => (s.converges ? `$${num(s.limit, 3)}$` : 'none'), hue: 'persimmon' }
    ],
    describe: s => `${s.n} terms that start at ${say(s.first)}, each ${s.kind === 'geometric' ? `${say(s.r)} times` : `${say(Math.abs(s.d))} ${s.d < 0 ? 'less' : 'more'} than`} the one before. The last term is ${say(s.last)} and the total is ${say(s.total)}. ${s.converges ? `The running totals approach ${say(s.limit)}.` : 'The running totals do not settle on a limit.'}`,
    goals: {
      'limit-ten': { solution: s => ({ kind: 'geometric', r: steps(1 - s.first / 10, 0.05) }), prompt: 'Choose the ratio and first term so that the totals approach 10.', check: s => s.converges && near(s.limit, 10, 0.02) },
      overshoot: { solution: { kind: 'geometric', r: -0.5, stack: 1 }, prompt: 'Make the totals jump back and forth around their limit.', check: s => s.converges && s.r < -0.2 && s.stack > 0.95 },
      constant: { solution: s => (s.kind === 'arithmetic' ? { d: 0 } : { r: 1 }), prompt: 'Make every term equal to the first.', check: s => (s.kind === 'arithmetic' ? near(s.d, 0, 1e-6) : near(s.r, 1, 1e-6)) },
      close: { solution: s => { const found = r => range(12, i => i + 1).find(n => s.first * Math.pow(Math.abs(r), n) / (1 - r) < 0.08); const r = s.kind === 'geometric' && Math.abs(s.r) < 0.999 && found(s.r) ? s.r : 0.5; return { kind: 'geometric', r, n: found(r) }; }, prompt: 'Bring the total to within 0.1 of its limit.', check: s => s.converges && Math.abs(s.total - s.limit) < 0.1 }
    },
    build(fig) {
      const N = 12;
      const list = range(N, i => i + 1);
      const grow = fig.follow(s => s.n, 'glide');
      /* The vertical scale changes in steps, so a growing total stays in view. */
      const top = s => {
        const all = list.slice(0, s.n).map(i => termOf(s, i)).concat(s.stack > 0.5 ? list.slice(0, s.n).map(i => sumOf(s, i)) : []).concat(s.stack > 0.5 && s.converges ? [s.limit] : []);
        const need = Math.max(...all, ...all.map(v => -2 * v));
        return [[5, 10, 20, 50, 100, 200, 500].find(m => need <= m * 1.02) || 1000, Math.min(...all) < 0 ? 1 : 0];
      };
      const scale = fig.follow(top, 'glide');
      const unit = () => lerp(14.6, 10, scale()[1]) / scale()[0];
      const Y = v => lerp(-4.6, 0, scale()[1]) + v * unit();
      fig.custom(ctx => {
        const [t, dips] = scale.goal();
        const step = t / 5;
        const out = [];
        const [left, right] = [ctx.px([0.25, 0])[0], ctx.px([12.75, 0])[0]];
        for (let i = dips ? -2 : 0; i <= 5; i++) {
          const w = i * step;
          const y = ctx.px([0, Y(w)])[1];
          if (y < 8 || y > ctx.height - 6) continue;
          out.push(ctx.el('path', { d: `M${left} ${y}H${right}`, stroke: i ? 'grid' : 'muted', width: i ? 1.25 : 1.75 }));
          out.push(ctx.el('text', { x: left - 7, y: y + 4.5, 'text-anchor': 'end', class: 'mf-tick', text: say(w), fill: 'muted' }));
        }
        return out;
      }, { layer: 'back' });
      const shown = (s, i) => clamp(grow() - i + 1, 0, 1);
      const base = (s, i) => s.stack * sumOf(s, i - 1);
      fig.line(s => [0, Y(s.limit || 0)], s => [1, Y(s.limit || 0)], { hue: 'persimmon', width: 2, dash: '8 6', show: s => s.converges && s.stack > 0.5, labelAt: 0.5 });
      fig.label(s => [10.6, Y(s.limit || 0)], s => `\\text{limit } ${num(s.limit || 0)}`, { hue: 'persimmon', prefer: 'n', r: 6, show: s => s.converges && s.stack > 0.5 });
      fig.bars(s => list.filter(i => shown(s, i) > 0.01).map(i => {
        const [a, b] = [base(s, i), base(s, i) + termOf(s, i) * shown(s, i)];
        return { x: i, width: 0.82, base: Y(a), y: Y(b), hue: termOf(s, i) < 0 ? 'persimmon' : 'cobalt' };
      }), { key: true, round: 4 });
      /* In the totals view a thin step joins the end of one bar to the start of the next. */
      fig.custom(ctx => {
        const s = ctx.state;
        const d = list.filter(i => i < s.n).map(i => { const y = Y(base(s, i) + termOf(s, i)); const [a, b] = [ctx.px([i - 0.41, y]), ctx.px([i + 1.41, y])]; return `M${a[0]} ${a[1]}H${b[0]}`; }).join('');
        return ctx.el('path', { d, stroke: 'ink', width: 1.5, opacity: clamp(s.stack * 2 - 1, 0, 1) });
      });
      const end = s => Y(base(s, s.n) + termOf(s, s.n));
      aim(fig, s => [s.n, end(s)], s => (s.stack > 0.5 ? `S_{${s.n}} = ${num(s.total)}` : `a_{${s.n}} = ${num(s.last)}`), ['ne', 'se'], s => (termOf(s, s.n) < 0 ? 'se' : 'ne'), { r: 15, priority: 3, show: s => s.n > 1 });
      fig.handle({
        at: s => [1, Y(s.first)], to: p => ({ first: (p[1] - Y(0)) / unit() }), key: 'first', snap: 0.5, step: 0.5, axis: 'y', hue: 'ink', name: 'First term',
        label: { tex: s => `a_1 = ${num(s.first)}`, prefer: 'n', hue: 'ink' }, valueText: s => say(s.first)
      });
    }
  });

  /* ---------- Conics from distances ---------- */
  const VERTEX = -1.4;
  function conic(s) {
    if (s.kind === 'parabola') {
      const p = s.p;
      const wide = Math.min(5.3, Math.sqrt(4 * p * 4.9));
      const x = lerp(-wide, wide, clamp(s.t / TAU, 0, 1));
      const y = VERTEX + x * x / (4 * p);
      return { a: null, b: null, half: p, e: 1, px: x, py: y, d1: Math.hypot(x, y - VERTEX - p), d2: y - VERTEX + p, wide };
    }
    if (s.kind === 'hyperbola') {
      const half = Math.max(s.c, 1);
      const a = Math.min(s.diff / 2, half - 0.3);
      const b = Math.sqrt(half * half - a * a);
      const lim = Math.min(Math.atan(3.6 / b), Math.acos(a / 5.5));
      const side = s.t < PI ? 1 : -1;
      const u = lerp(-lim, lim, side > 0 ? s.t / PI : (s.t - PI) / PI);
      const [x, y] = [side * a / Math.cos(u), b * Math.tan(u)];
      return { a, b, half, e: half / a, px: x, py: y, d1: Math.hypot(x + half, y), d2: Math.hypot(x - half, y), lim };
    }
    const a = s.sum / 2;
    const half = Math.min(s.c, a - 0.2);
    const b = Math.sqrt(a * a - half * half);
    const [x, y] = [a * Math.cos(s.t), b * Math.sin(s.t)];
    return { a, b, half, e: half / a, px: x, py: y, d1: Math.hypot(x + half, y), d2: Math.hypot(x - half, y) };
  }
  W.register({
    id: 'functions.conic-focus',
    title: 'Conics from distances',
    tags: ['functions', 'geometry', 'conics', 'precalculus::conic-sections'],
    params: {
      kind: { default: 'ellipse', options: ['ellipse', 'parabola', 'hyperbola'], label: 'Curve' },
      sum: { default: 10, min: 6, max: 11, step: 0.5, label: 'String length (ellipse)' },
      diff: { default: 4, min: 1, max: 6, step: 0.5, label: 'Difference of distances (hyperbola)' },
      c: { default: 3, min: 0, max: 5, step: 0.1, label: 'Distance from center to focus' },
      p: { default: 1, min: 0.4, max: 2, step: 0.1, label: 'Distance from vertex to focus (parabola)' },
      t: { default: 0.6, min: 0, max: TAU, label: 'Position of the point' },
      parts: { default: 'none', options: ['none', 'named', 'ask'], label: 'Named lengths from the center; ask puts a question mark on one of them' },
      unit: { default: 1, min: 0.1, max: 100, label: 'Real length of one unit of the picture' }
    },
    view: { x: [-6, 6], y: [-6.15, 4.2] }, equal: true, maxHeight: 460,
    derive: conic,
    controls: [
      { type: 'segmented', key: 'kind', label: 'Curve', hideLabel: true, options: [{ value: 'ellipse', label: 'Ellipse' }, { value: 'parabola', label: 'Parabola' }, { value: 'hyperbola', label: 'Hyperbola' }], animate: null },
      { type: 'slider', key: 'sum', label: 'String length', show: s => s.kind === 'ellipse' },
      { type: 'slider', key: 'diff', label: 'Difference', show: s => s.kind === 'hyperbola' },
      { type: 'play', key: 't', label: 'Trace', loop: true, duration: 9000 }
    ],
    readout: [
      { label: 'Distances', value: s => { const [d1, d2] = [s.d1 * s.unit, s.d2 * s.unit]; return s.kind === 'ellipse' ? `$${d1.toFixed(2)} + ${d2.toFixed(2)} = ${num(d1 + d2)}$` : s.kind === 'parabola' ? `$${d1.toFixed(2)} = ${d2.toFixed(2)}$` : `$|${d1.toFixed(2)} - ${d2.toFixed(2)}| = ${num(Math.abs(d1 - d2))}$`; } },
      { label: 'Eccentricity', value: s => say(s.e, 2) }
    ],
    describe: s => (s.kind === 'parabola'
      ? `A parabola with its focus ${say(s.p * s.unit)} above the vertex. The point is ${say(s.d1 * s.unit)} from the focus and ${say(s.d2 * s.unit)} from the directrix, so the two distances are equal.`
      : s.kind === 'ellipse'
        ? `An ellipse with foci ${say(s.half * s.unit)} from its center. The distances from the point to the foci are ${say(s.d1 * s.unit)} and ${say(s.d2 * s.unit)}. They add up to ${say(s.sum * s.unit)} for every point of the curve.${{ named: ' The line from the center to the top is named b, from the center to a focus c, and from a focus to the top a.', ask: ' A question mark stands beside the line from the center to the top.' }[s.parts] || ''}`
        : `A hyperbola with foci ${say(s.half * s.unit)} from its center. The distances from the point to the foci are ${say(s.d1 * s.unit)} and ${say(s.d2 * s.unit)}. They differ by ${say(2 * s.a * s.unit)} for every point of the curve.${{ named: ' The line from the center to a vertex is named a.', ask: ' A question mark stands beside the line from the center to a vertex.' }[s.parts] || ''}`),
    goals: {
      circle: { solution: { kind: 'ellipse', c: 0 }, prompt: 'Move the foci until the ellipse becomes a circle.', check: s => s.kind === 'ellipse' && s.half < 0.06 },
      'equal-strings': { solution: s => ({ kind: 'ellipse', c: s.c >= 1 ? s.c : 3, t: PI / 2 }), prompt: 'On the ellipse, find a point equally far from both foci.', check: s => s.kind === 'ellipse' && s.half > 0.5 && Math.abs(s.d1 - s.d2) < 0.15 },
      eccentricity: { solution: s => ({ kind: 'ellipse', c: steps(0.4 * s.sum, 0.1) }), prompt: 'Make an ellipse with eccentricity 0.8.', check: s => s.kind === 'ellipse' && near(s.e, 0.8, 0.012) },
      hyperbola: { solution: s => ({ kind: 'hyperbola', diff: 3, c: s.c >= 2 ? s.c : 3 }), prompt: 'Make a hyperbola whose distances differ by 3.', check: s => s.kind === 'hyperbola' && near(2 * s.a, 3, 0.01) }
    },
    build(fig) {
      const is = kind => s => s.kind === kind;
      const parabola = is('parabola');
      const two = s => !parabola(s);
      const P = s => [s.px, s.py];
      const F1 = s => (parabola(s) ? [0, VERTEX + s.p] : [-s.half, 0]);
      const F2 = s => (parabola(s) ? [s.px, VERTEX - s.p] : [s.half, 0]);
      fig.ellipse([0, 0], s => s.a, s => s.b, { stroke: 'ink', width: 3, show: is('ellipse'), key: true });
      [-1, 1].forEach(side => fig.parametric((u, s) => [side * s.a / Math.cos(u), s.b * Math.tan(u)], s => [-(s.lim || 1) - 0.06, (s.lim || 1) + 0.06], { stroke: 'ink', width: 3, show: is('hyperbola'), key: true }));
      fig.parametric((x, s) => [x, VERTEX + x * x / (4 * s.p)], s => [-(s.wide || 1) - 0.1, (s.wide || 1) + 0.1], { stroke: 'ink', width: 3, show: parabola, key: true });
      fig.segment(s => [-5.6, VERTEX - s.p], s => [5.6, VERTEX - s.p], { hue: 'persimmon', width: 2, dash: '8 6', show: parabola });
      fig.label(s => [s.px < 0 ? 4.6 : -4.6, VERTEX - s.p], 'directrix', { text: true, size: 'sm', hue: 'persimmon', prefer: 's', r: 4, show: parabola });
      fig.segment(F1, P, { hue: 'cobalt', width: 4.5 });
      fig.segment(F2, P, { hue: 'persimmon', width: 4.5 });
      fig.angle(P, F2, s => [s.px + (s.px > 0 ? -1 : 1), VERTEX - s.p], { r: 13, hue: 'persimmon', show: parabola });
      fig.point(F1, { hue: 'cobalt', r: 7, show: two });

      /* Lengths from the center: up to the top and out to a focus on an ellipse, out to a vertex on a hyperbola. */
      const parts = (kind, mode) => s => s.kind === kind && (mode ? s.parts === mode : s.parts !== 'none');
      const named = parts('ellipse', 'named');
      fig.segment([0, 0], s => [0, s.b || 0], { hue: 'iris', width: 4, show: parts('ellipse') });
      fig.label(s => [0, (s.b || 0) / 2], s => (s.parts === 'ask' ? '?' : 'b'), { hue: 'iris', prefer: 'w', r: 7, priority: 3, show: parts('ellipse') });
      fig.segment([0, 0], F2, { hue: 'teal', width: 4, show: named });
      fig.label(s => [s.half / 2, 0], 'c', { hue: 'teal', prefer: 's', r: 7, priority: 3, show: named });
      fig.label(s => [s.half / 2, (s.b || 0) / 2], 'a', { hue: 'persimmon', prefer: 'ne', r: 7, priority: 3, show: s => named(s) && Math.abs(s.px) < 0.02 && s.py > 0 });
      fig.measure(s => [s.half, 0], s => [-s.half, 0], s => num(2 * s.half * s.unit), { offset: 22, show: parts('ellipse', 'ask') });
      fig.segment([0, 0], s => [s.a || 0, 0], { hue: 'iris', width: 4, show: parts('hyperbola') });
      fig.label(s => [(s.a || 0) / 2, 0], s => (s.parts === 'ask' ? '?' : 'a'), { hue: 'iris', prefer: 's', r: 7, priority: 3, show: parts('hyperbola') });
      fig.point(s => [s.a || 0, 0], { hue: 'iris', r: 6, show: parts('hyperbola') });
      fig.point([0, 0], { r: 5, show: s => !parabola(s) && s.parts !== 'none' });

      /* The same two lengths, laid out straight. */
      const row = [-4.75, -5.3];
      /* Under a flat ellipse with named lengths the string moves up, so its number has room below. */
      const string = s => (s.parts === 'none' ? row[0] : Math.max(row[0], -s.b - 1.6));
      const start = s => (s.kind === 'ellipse' ? -s.sum / 2 : -Math.max(s.d1, s.d2) / 2);
      const bar = (from, to, y, hue, show) => fig.rect(s => [from(s), y(s) - 0.17], s => Math.max(0.001, to(s) - from(s)), 0.34, { hue, fill: 'solid', stroke: 'none', round: 3, show, optional: true });
      bar(start, s => start(s) + s.d1, s => (s.kind === 'ellipse' ? string(s) : row[0]), 'cobalt');
      bar(s => (s.kind === 'ellipse' ? start(s) + s.d1 : start(s)), s => (s.kind === 'ellipse' ? start(s) + s.d1 + s.d2 : start(s) + s.d2), s => (s.kind === 'ellipse' ? string(s) : row[1]), 'persimmon');
      fig.brace(s => [s.sum / 2, string(s) - 0.17], s => [-s.sum / 2, string(s) - 0.17], s => num(s.sum * s.unit), { show: is('ellipse'), offset: 3 });
      fig.measure(s => [start(s) + Math.min(s.d1, s.d2), s.d1 < s.d2 ? row[0] : row[1]], s => [start(s) + Math.max(s.d1, s.d2), s.d1 < s.d2 ? row[0] : row[1]], null, { offset: 0, show: is('hyperbola') });
      fig.label(s => [start(s) + Math.max(s.d1, s.d2), (row[0] + row[1]) / 2], s => (parabola(s) ? '\\text{equal}' : num(2 * s.a * s.unit)), { prefer: 'e', r: 6, size: 'sm', show: s => s.kind !== 'ellipse' });

      fig.handle({ at: s => [s.half, 0], to: p => ({ c: p[0] }), key: 'c', snap: 0.1, step: 0.1, axis: 'x', hue: 'persimmon', name: 'Focus', show: two, valueText: s => `${say(s.half * s.unit)} from the center` });
      fig.handle({ at: s => [0, VERTEX + s.p], to: p => ({ p: p[1] - VERTEX }), key: 'p', snap: 0.1, step: 0.1, axis: 'y', hue: 'cobalt', name: 'Focus', show: parabola, valueText: s => `${say(s.p * s.unit)} above the vertex` });
      fig.handle({
        at: P,
        to(p, s) {
          if (s.kind === 'ellipse') return { t: mod(Math.atan2(p[1] / s.b, p[0] / s.a), TAU) };
          if (s.kind === 'parabola') return { t: TAU * clamp((p[0] + s.wide) / (2 * s.wide), 0, 1) };
          const u = clamp(Math.atan(p[1] / s.b), -s.lim, s.lim);
          const q = PI * (u + s.lim) / (2 * s.lim);
          return { t: p[0] >= 0 ? clamp(q, 0, PI - 1e-6) : PI + q };
        },
        key: 't', step: TAU / 72, hue: 'ink', name: 'Point on the curve', valueText: s => `distances ${say(s.d1 * s.unit)} and ${say(s.d2 * s.unit)}`
      });
    }
  });

  /* ---------- Polar curves ---------- */
  const POLAR = {
    rose: { label: 'Rose', r: (a, s) => 3 * Math.cos(s.k * a), tex: s => `3\\cos ${s.k === 1 ? '' : s.k}\\theta` },
    limacon: { label: 'Limaçon', r: (a, s) => 1 + s.m * Math.cos(a), tex: s => `1${near(s.m, 0, 5e-3) ? '' : ` + ${near(s.m, 1) ? '' : num(s.m)}\\cos\\theta`}` },
    spiral: { label: 'Spiral', r: a => 0.45 * a, tex: () => '0.45\\,\\theta' }
  };
  W.register({
    id: 'functions.polar',
    title: 'A turning ray draws the curve',
    tags: ['functions', 'polar', 'graphs', 'precalculus::polar-complex-plane', 'calculus2::parametric-polar'],
    params: {
      curve: { default: 'rose', options: Object.keys(POLAR), label: 'Curve' },
      k: { default: 2, min: 1, max: 5, step: 1, discrete: true, label: 'Petal number k (rose)' },
      m: { default: 1, min: 0, max: 2, step: 0.1, label: 'Factor m (limaçon)' },
      theta: { default: PI / 6, min: 0, max: TAU, label: 'Angle of the ray' }
    },
    view: w => (w < 480 ? { x: [-3.75, 3.75], y: [-7.25, 3.6] } : { x: [-3.8, 11], y: [-3.7, 3.7] }), equal: true, maxHeight: 460,
    derive: s => ({ r: POLAR[s.curve].r(s.theta, s), degrees: s.theta / DEG }),
    controls: [
      { type: 'segmented', key: 'curve', label: 'Curve', hideLabel: true, options: Object.keys(POLAR).map(value => ({ value, label: POLAR[value].label })), animate: null },
      { type: 'stepper', key: 'k', label: '$k$', show: s => s.curve === 'rose' },
      { type: 'slider', key: 'm', label: '$m$', show: s => s.curve === 'limacon' },
      { type: 'play', key: 'theta', label: 'Turn', duration: 8000 }
    ],
    readout: [
      { label: '$r(\\theta)$', value: s => `$${POLAR[s.curve].tex(s)}$` },
      { label: 'Now', value: s => `$r(${num(s.degrees, 1)}^\\circ) = ${num(s.r)}$` }
    ],
    describe: s => `A ray at ${say(s.degrees, 0)} degrees with r = ${say(s.r)}. ${s.r < -0.005 ? 'The value is negative, so the point lies on the opposite side of the origin.' : ''} The linked graph shows r against the angle from 0 to 360 degrees.`,
    goals: {
      pole: { solution: s => { if (s.curve === 'rose') return { theta: (s.k < 5 ? 1 : 3) * PI / (2 * s.k) }; if (s.curve === 'limacon') return s.m >= 1 ? { theta: Math.acos(-1 / s.m) } : { m: 1, theta: PI }; return { curve: 'rose', k: 2, theta: PI / 4 }; }, prompt: 'Stop the ray where the curve passes through the origin.', check: s => Math.abs(s.r) < 0.14 && s.theta > 0.35 },
      negative: { solution: s => { if (s.curve === 'rose') return { theta: PI / s.k }; if (s.curve === 'limacon') return s.m > 1.3 ? { theta: PI } : { m: 1.5, theta: PI }; return { curve: 'rose', k: 2, theta: PI / 2 }; }, prompt: 'Find an angle where $r$ is negative.', check: s => s.r < -0.3 },
      complete: { solution: { theta: TAU }, prompt: 'Trace the whole curve once around.', goal: { state: 'theta', between: [TAU - 0.05, TAU] } },
      'inner-loop': { solution: { curve: 'limacon', m: 1.5 }, prompt: 'Give the limaçon an inner loop.', check: s => s.curve === 'limacon' && s.m > 1.15 }
    },
    build(fig) {
      const r = (a, s) => POLAR[s.curve].r(a, s);
      const at = (a, s) => [r(a, s) * Math.cos(a), r(a, s) * Math.sin(a)];
      /* The linked graph has its own origin and, on a phone, a smaller vertical scale. */
      const frame = () => (fig.narrow ? { x: -PI, y: -5.55, k: 0.5 } : { x: 4.35, y: 0, k: 1 });
      const graph = (a, s) => { const f = frame(); return [f.x + a, f.y + f.k * r(a, s)]; };
      const hue = s => (s.r < 0 ? 'persimmon' : 'cobalt');
      fig.custom(ctx => {
        const [o, f] = [ctx.px([0, 0]), frame()];
        const rings = [1, 2, 3].map(k => ctx.el('circle', { cx: o[0], cy: o[1], r: ctx.len(k), stroke: 'grid', width: 1.25 }));
        const spokes = range(6, i => { const [c, q] = [Math.cos(i * PI / 6), Math.sin(i * PI / 6)]; const [a, b] = [ctx.px([3 * c, 3 * q]), ctx.px([-3 * c, -3 * q])]; return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`; }).join('');
        const ends = [ctx.px([f.x, f.y]), ctx.px([f.x + TAU, f.y])];
        const up = [ctx.px([f.x, f.y + 3 * f.k]), ctx.px([f.x, f.y - 3 * f.k])];
        let grid = '';
        range(5, i => { const x = ctx.px([f.x + i * PI / 2, 0])[0]; grid += `M${x} ${up[0][1]}V${up[1][1]}`; });
        [-3, -2, -1, 1, 2, 3].filter(v => !ctx.narrow || v % 3 === 0).forEach(v => { const y = ctx.px([0, f.y + v * f.k])[1]; grid += `M${ends[0][0]} ${y}H${ends[1][0]}`; });
        const text = range(5, i => ctx.el('text', { x: ctx.px([f.x + i * PI / 2, 0])[0], y: up[1][1] + 17, 'text-anchor': i === 0 && ctx.narrow ? 'start' : i === 4 && ctx.narrow ? 'end' : 'middle', class: 'mf-tick', fill: 'muted', text: ['0', 'π/2', 'π', '3π/2', '2π'][i] }));
        return [ctx.el('path', { d: spokes, stroke: 'grid', width: 1.25 }), ...rings, ctx.el('path', { d: grid, stroke: 'grid', width: 1.25 }),
          ctx.el('path', { d: `M${ends[0][0]} ${ends[0][1]}H${ends[1][0]}M${up[0][0]} ${up[0][1]}V${up[1][1]}`, stroke: 'muted', width: 1.75 }), ...text];
      }, { layer: 'grid', static: true });
      const o = { samples: 480 };
      fig.parametric(at, [0, TAU], Object.assign({ stroke: 'muted', width: 1.75, opacity: 0.55 }, o));
      fig.parametric(graph, [0, TAU], Object.assign({ stroke: 'muted', width: 1.75, opacity: 0.55 }, o));
      [[1, 'cobalt'], [-1, 'persimmon']].forEach(([sign, tone]) => {
        const part = f => (a, s) => (r(a, s) * sign >= -1e-9 ? f(a, s) : [NaN, NaN]);
        fig.parametric(part(at), s => [0, s.theta], Object.assign({ hue: tone, width: 4, key: sign > 0 }, o));
        fig.parametric(part(graph), s => [0, s.theta], Object.assign({ hue: tone, width: 4 }, o));
      });
      fig.segment([0, 0], s => [3.3 * Math.cos(s.theta), 3.3 * Math.sin(s.theta)], { stroke: 'ink', width: 1.75 });
      fig.segment([0, 0], s => at(s.theta, s), { hue, width: 7, opacity: 0.75, label: { tex: 'r', show: s => Math.abs(s.r) > 0.7 }, show: s => Math.abs(s.r) > 0.06 });
      fig.segment(s => [graph(s.theta, s)[0], frame().y], s => graph(s.theta, s), { hue, width: 7, opacity: 0.75, label: { tex: 'r', show: s => Math.abs(s.r) > 0.7 }, labelSide: 'right', show: s => Math.abs(s.r) > 0.06 });
      fig.point(s => at(s.theta, s), { hue, r: 7 });
      fig.point(s => graph(s.theta, s), { hue, r: 7 });
      fig.handle({
        at: s => [3.3 * Math.cos(s.theta), 3.3 * Math.sin(s.theta)],
        to(p, s) {
          const a = mod(Math.atan2(p[1], p[0]), TAU);
          /* The ray stops at the start and at the full turn, so a drag cannot jump between them. */
          return { theta: Math.abs(a - s.theta) > PI ? (s.theta > PI ? TAU : 0) : a };
        },
        key: 'theta', snap: PI / 72, step: PI / 36, hue: 'ink', name: 'Turn the ray', valueText: s => `${say(s.degrees, 1)} degrees, r ${say(s.r)}`
      });
    }
  });

  /* ---------- A pen on two rails ---------- */
  const PENS = {
    circle: { label: 'Circle', at: t => [3 * Math.cos(t), 3 * Math.sin(t)], v: t => [-3 * Math.sin(t), 3 * Math.cos(t)], tex: () => ['3\\cos t', '3\\sin t'] },
    lissajous: { label: 'Lissajous', at: (t, s) => [3 * Math.sin(s.a * t), 3 * Math.sin(s.b * t)], v: (t, s) => [3 * s.a * Math.cos(s.a * t), 3 * s.b * Math.cos(s.b * t)], tex: s => [`3\\sin ${s.a === 1 ? '' : s.a}t`, `3\\sin ${s.b === 1 ? '' : s.b}t`] },
    cycloid: { label: 'Cycloid', at: t => [t - Math.sin(t), 1 - Math.cos(t)], home: [-PI, -1], v: t => [1 - Math.cos(t), Math.sin(t)], tex: () => ['t - \\sin t', '1 - \\cos t'] },
    flight: { label: 'Throw', at: t => [t, 6 * (t / PI) * (2 - t / PI)], home: [-PI, -3], v: t => [1, 12 / PI * (1 - t / PI)], tex: () => ['t', '\\tfrac{6}{\\pi^2}\\,t\\,(2\\pi - t)'] }
  };
  const [RAIL_X, RAIL_Y] = [-4.25, -4];
  W.register({
    id: 'functions.parametric',
    title: 'A pen on two rails',
    tags: ['functions', 'parametric', 'motion', 'calculus2::parametric-polar'],
    params: {
      curve: { default: 'circle', options: Object.keys(PENS), label: 'Path' },
      t: { default: 0.9, min: 0, max: TAU, step: 0.02, label: 'Time t' },
      a: { default: 2, min: 1, max: 5, step: 1, discrete: true, label: 'Horizontal frequency' },
      b: { default: 3, min: 1, max: 5, step: 1, discrete: true, label: 'Vertical frequency' },
      showVelocity: { default: true, label: 'Show velocity arrows' }
    },
    view: { x: [-4.9, 4.4], y: [-4.6, 3.8] }, equal: true, maxHeight: 460,
    derive(s) {
      const [x, y] = PENS[s.curve].at(s.t, s);
      const [vx, vy] = PENS[s.curve].v(s.t, s);
      return { x, y, vx, vy, speed: Math.hypot(vx, vy) };
    },
    controls: [
      { type: 'segmented', key: 'curve', label: 'Path', hideLabel: true, options: Object.keys(PENS).map(value => ({ value, label: PENS[value].label })), animate: null },
      { type: 'stepper', key: 'a', label: '$x$ swings', hue: 'persimmon', show: s => s.curve === 'lissajous' },
      { type: 'stepper', key: 'b', label: '$y$ swings', hue: 'cobalt', show: s => s.curve === 'lissajous' },
      { type: 'slider', key: 't', id: 'time', label: 'Time $t$', animate: null },
      { type: 'play', key: 't', id: 'play', label: 'Run', duration: 7000 }
    ],
    readout: [
      { label: '$x(t)$', value: s => `$${PENS[s.curve].tex(s)[0]}$`, hue: 'persimmon' },
      { label: '$y(t)$', value: s => `$${PENS[s.curve].tex(s)[1]}$`, hue: 'cobalt' },
      { label: 'Velocity', value: s => `$(${s.vx.toFixed(1)},\\, ${s.vy.toFixed(1)})$` }
    ],
    describe: s => `A pen at horizontal position ${say(s.x)} and vertical position ${say(s.y)} at time ${say(s.t)}. Its horizontal velocity is ${say(s.vx)} and its vertical velocity is ${say(s.vy)}.`,
    goals: {
      up: { solution: s => penTime(s, (vx, vy) => Math.abs(vx) < 0.13 && vy > 0.5, vx => Math.abs(vx), 'circle'), prompt: 'Stop the pen when it moves straight up.', check: s => Math.abs(s.vx) < 0.13 && s.vy > 0.5 },
      level: { solution: s => penTime(s, (vx, vy) => Math.abs(vy) < 0.13 && Math.abs(vx) > 0.5, (vx, vy) => Math.abs(vy), 'circle'), prompt: 'Stop the pen when it moves horizontally.', check: s => Math.abs(s.vy) < 0.13 && Math.abs(s.vx) > 0.5 },
      rest: { solution: s => (s.curve === 'cycloid' ? { t: TAU } : penTime(s, (vx, vy) => Math.hypot(vx, vy) < 0.13, (vx, vy) => Math.hypot(vx, vy), 'cycloid')), prompt: 'Find a moment when the pen stands still.', check: s => s.speed < 0.13 },
      equal: { solution: s => penTime(s, (vx, vy) => Math.abs(vx - vy) < 0.15 && Math.hypot(vx, vy) > 0.4, (vx, vy) => Math.abs(vx - vy), 'circle'), prompt: 'Find a moment when both beads move at the same velocity.', check: s => Math.abs(s.vx - s.vy) < 0.15 && s.speed > 0.4 }
    },
    build(fig) {
      /* `home` centers a path in the frame. */
      const pen = (t, s) => { const [q, c] = [PENS[s.curve].at(t, s), PENS[s.curve].home || [0, 0]]; return [q[0] + c[0], q[1] + c[1]]; };
      const P = s => pen(s.t, s);
      const [bx, by] = [s => [P(s)[0], RAIL_Y], s => [RAIL_X, P(s)[1]]];
      const size = 0.36;
      fig.segment([-3.5, RAIL_Y], [3.5, RAIL_Y], { stroke: 'grid', width: 8 });
      fig.segment([RAIL_X, -3.2], [RAIL_X, 3.2], { stroke: 'grid', width: 8 });
      fig.parametric(pen, [0, TAU], { stroke: 'muted', width: 1.75, opacity: 0.6, samples: 480 });
      fig.parametric(pen, s => [0, s.t], { stroke: 'ink', width: 4, samples: 480, key: true });
      fig.segment(bx, P, { hue: 'persimmon', width: 1.75, dash: '4 6' });
      fig.segment(by, P, { hue: 'cobalt', width: 1.75, dash: '4 6' });
      const moving = s => s.showVelocity;
      const cap = v => clamp(v * size, -2.4, 2.4);
      fig.vector(bx, s => [P(s)[0] + cap(s.vx), RAIL_Y], { hue: 'persimmon', width: 3.5, show: s => moving(s) && Math.abs(s.vx) > 0.35 });
      fig.vector(by, s => [RAIL_X, P(s)[1] + cap(s.vy)], { hue: 'cobalt', width: 3.5, show: s => moving(s) && Math.abs(s.vy) > 0.35 });
      fig.vector(P, s => [P(s)[0] + cap(s.vx), P(s)[1] + cap(s.vy)], { hue: 'iris', width: 4, show: s => moving(s) && s.speed > 0.3, label: { tex: '\\vec v', priority: 1, optional: true } });
      fig.point(bx, { hue: 'persimmon', r: 9, label: { tex: 'x', prefer: 'ne', r: 9 } });
      fig.point(by, { hue: 'cobalt', r: 9, label: { tex: 'y', prefer: 'ne', r: 9 } });
      fig.handle({
        at: P,
        to(p, s) {
          /* Follow the path from the current time, so crossings do not switch branches. */
          let best = [Infinity, s.t];
          for (let i = -60; i <= 60; i++) {
            const t = clamp(s.t + i * 0.012, 0, TAU);
            const q = pen(t, s);
            const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
            if (d < best[0] - 1e-9) best = [d, t];
          }
          return { t: best[1] };
        },
        key: 't', step: 0.06, hue: 'ink', name: 'Pen', valueText: s => `time ${say(s.t)}, at ${say(s.x)}, ${say(s.y)}`
      });
    }
  });

  /* ---------- Multiplication in the complex plane ---------- */
  const times = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
  function powers(z, n) { const out = [[1, 0]]; for (let i = 0; i < n; i++) out.push(times(out[i], z)); return out; }
  const argDeg = z => (Math.hypot(z[0], z[1]) < 1e-6 ? 0 : mod(Math.atan2(z[1], z[0]) / DEG + 1e-7, 360));
  const complexTex = (x, y) => (near(y, 0, 5e-3) ? num(x) : `${near(x, 0, 5e-3) ? (y < 0 ? '-' : '') : `${num(x)} ${y < 0 ? '-' : '+'} `}${near(Math.abs(y), 1, 5e-3) ? '' : num(Math.abs(y))}i`);
  W.register({
    id: 'functions.complex-multiply',
    title: 'Multiply by turning and scaling',
    tags: ['functions', 'complex-numbers', 'geometry', 'precalculus::polar-complex-plane'],
    params: {
      mode: { default: 'product', options: ['product', 'powers'], label: 'Picture' },
      zx: { default: 1.4, min: -1.8, max: 1.8, label: 'Real part of z' }, zy: { default: 0.7, min: -1.8, max: 1.8, label: 'Imaginary part of z' },
      wx: { default: 0.6, min: -1.8, max: 1.8, label: 'Real part of w' }, wy: { default: 1.4, min: -1.8, max: 1.8, label: 'Imaginary part of w' },
      n: { default: 5, min: 2, max: 12, step: 1, discrete: true, label: 'Highest power n' },
      roots: { default: true, label: 'Mark the points whose last power is 1' }
    },
    view: { x: [-3.9, 3.9], y: [-3.1, 3.1] }, equal: true,
    derive(s) {
      const [z, w] = [[s.zx, s.zy], [s.wx, s.wy]];
      const q = times(z, w);
      const last = powers(z, s.n)[s.n];
      return {
        px: q[0], py: q[1], modZ: Math.hypot(...z), modW: Math.hypot(...w), modP: Math.hypot(...q), argZ: argDeg(z), argW: argDeg(w), argP: argDeg(q),
        lastX: last[0], lastY: last[1], miss: Math.hypot(last[0] - 1, last[1])
      };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Picture', hideLabel: true, options: [{ value: 'product', label: 'Product $zw$' }, { value: 'powers', label: 'Powers of $z$' }], animate: null },
      { type: 'stepper', key: 'n', label: 'Powers up to', show: s => s.mode === 'powers' }
    ],
    readout: [
      { label: 'Lengths', value: s => `$${num(s.modZ)} \\times ${num(s.modW)} = ${num(s.modP)}$`, show: s => s.mode === 'product' },
      { label: 'Angles', value: s => `$${Math.round(s.argZ)}^\\circ + ${Math.round(s.argW)}^\\circ = ${Math.round(s.argZ + s.argW)}^\\circ$`, show: s => s.mode === 'product' },
      { label: '$z$', value: s => `$${complexTex(s.zx, s.zy)}$`, hue: 'cobalt', show: s => s.mode === 'powers' },
      { label: 'Last power', value: s => (Math.hypot(s.lastX, s.lastY) > 999 ? 'very large' : `$z^{${s.n}} = ${complexTex(s.lastX, s.lastY)}$`), hue: 'persimmon', show: s => s.mode === 'powers' }
    ],
    describe: s => (s.mode === 'product'
      ? `z has length ${say(s.modZ)} and angle ${say(s.argZ, 0)} degrees. w has length ${say(s.modW)} and angle ${say(s.argW, 0)} degrees. Their product has length ${say(s.modP)} and angle ${say(s.argP, 0)} degrees: lengths multiply and angles add.`
      : `The powers of z from 0 to ${s.n}, with z of length ${say(s.modZ)} at ${say(s.argZ, 0)} degrees. ${s.miss < 0.03 ? `The last power returns to 1, so z is a root of unity.` : s.modZ > 1.01 ? 'The powers spiral outward.' : s.modZ < 0.99 ? 'The powers spiral inward.' : 'The powers stay on the unit circle.'}`),
    goals: {
      'quarter-turn': { solution: { mode: 'product', wx: 0, wy: 1 }, prompt: 'Choose $w$ so that multiplying by it gives $z$ a quarter turn and keeps its length.', check: s => Math.hypot(s.wx, s.wy - 1) < 0.08 },
      'root-of-unity': { solution: s => ({ mode: 'powers', zx: Math.cos(TAU / s.n), zy: Math.sin(TAU / s.n) }), prompt: 'Find a number $z$ other than 1 whose last power shown is 1.', check: s => s.mode === 'powers' && s.miss < 0.12 && Math.hypot(s.zx - 1, s.zy) > 0.2 },
      real: { solution: s => { const r = Math.hypot(s.zx, s.zy); return r > 0.35 ? { mode: 'product', wx: s.zx / r, wy: -s.zy / r } : { mode: 'product', zx: 1, zy: 1, wx: 1, wy: -1 }; }, prompt: 'Make the product $zw$ a real number.', check: s => s.mode === 'product' && Math.abs(s.py) < 0.06 && s.modP > 0.3 },
      halve: { solution: { mode: 'product', wx: 0.5, wy: 0 }, prompt: 'Choose $w$ so that the product is half as long as $z$.', check: s => s.mode === 'product' && near(s.modW, 0.5, 0.035) }
    },
    build(fig) {
      const product2 = s => s.mode === 'product';
      const many = s => !product2(s);
      const [Z, V, Q] = [s => [s.zx, s.zy], s => [s.wx, s.wy], s => [s.px, s.py]];
      fig.grid();
      fig.axes({ xLabel: '\\mathrm{Re}', yLabel: '\\mathrm{Im}' });
      fig.circle([0, 0], 1, { stroke: 'muted', width: 1.75, dash: '5 6', layer: 'grid' });
      fig.polygon(s => [[0, 0], [1, 0], Z(s)], { hue: 'cobalt', fill: true, stroke: 'hue', width: 1.75, show: product2, key: true });
      fig.polygon(s => [[0, 0], V(s), Q(s)], { hue: 'persimmon', fill: true, stroke: 'hue', width: 1.75, show: product2, key: true });
      fig.vector([0, 0], V, { stroke: 'ink', hue: 'ink', width: 3, show: product2 });
      fig.vector([0, 0], Z, { hue: 'cobalt', width: 3.5, show: product2 });
      fig.vector([0, 0], Q, { hue: 'persimmon', width: 4.5, label: { tex: 'zw', size: 'lg', priority: 4 }, show: product2 });
      fig.angle([1, 0], [0, 0], Z, { hue: 'cobalt', r: 20, reflex: true, square: false, show: product2 });
      fig.angle(V, [0, 0], Q, { hue: 'cobalt', r: 28, reflex: true, square: false, show: product2 });
      fig.point([1, 0], { r: 5, label: { tex: '1', prefer: 'se' } });

      /* Powers: a spiral, or a polygon that closes at a root of unity. */
      const list = s => powers(Z(s), s.n);
      fig.dots(s => range(s.n, k => ({ x: Math.cos(TAU * k / s.n), y: Math.sin(TAU * k / s.n) })), { r: 8, fill: 'paper', stroke: 'muted', width: 2, show: s => many(s) && s.roots, optional: true });
      fig.polyline(s => list(s).filter(q => Math.hypot(...q) < 40), { hue: 'persimmon', width: 3, show: many, key: true });
      fig.dots(s => list(s).slice(1).map((q, i) => ({ x: q[0], y: q[1], r: i === s.n - 1 ? 7.5 : 5, hue: i === s.n - 1 && s.miss < 0.12 ? 'jade' : 'persimmon' })), { show: many });
      range(12, i => i + 1).filter(k => k > 1).forEach(k => aim(fig, s => (k <= s.n ? list(s)[k] : [NaN, NaN]), `z^{${k}}`, COMPASS, s => compass(...(list(s)[k] || [1, 0])), {
        hue: 'persimmon', size: 'sm', r: 10, priority: k === 2 ? 1 : 0, optional: true,
        show: s => many(s) && (k <= 3 || k === s.n) && (k < s.n || s.miss > 0.12)
      }));

      /* A light pull toward the unit circle and toward round angles makes special positions easy to hit. */
      const pull = (q, s, own) => {
        let m = Math.hypot(q[0], q[1]);
        if (m < 1e-6) return q;
        let a = Math.atan2(q[1], q[0]);
        if (m > 1.8) m = 1.8;
        [0.5, 1, 1.5].forEach(v => { if (Math.abs(m - v) < 0.06) m = v; });
        const grain = own && many(s) ? TAU / s.n : PI / 12;
        const round = steps(a, grain);
        if (Math.abs(a - round) * m < 0.07) a = round;
        return [m * Math.cos(a), m * Math.sin(a)];
      };
      const text = (x, y) => s => `length ${say(Math.hypot(s[x], s[y]))}, angle ${say(argDeg([s[x], s[y]]), 0)} degrees`;
      fig.handle({ x: 'wx', y: 'wy', hue: 'ink', step: 0.1, constrain: (q, s) => pull(q, s, false), name: 'Number w', label: { tex: 'w', hue: 'ink', size: 'lg' }, show: product2, valueText: text('wx', 'wy') });
      fig.handle({ x: 'zx', y: 'zy', hue: 'cobalt', step: 0.1, constrain: (q, s) => pull(q, s, true), name: 'Number z', label: { tex: 'z', size: 'lg' }, valueText: text('zx', 'zy') });
    }
  });

  /* ---------- Pieces that meet or miss ---------- */
  const LEFT = {
    line: { label: 'Line', f: x => x / 2 + 1, slope: () => 0.5, tex: '\\tfrac{1}{2}x + 1' },
    square: { label: 'Parabola', f: x => x * x / 4 - 1, slope: x => x / 2, tex: '\\tfrac{1}{4}x^2 - 1' }
  };
  W.register({
    id: 'functions.piecewise',
    title: 'Pieces that meet or miss',
    tags: ['functions', 'piecewise', 'continuity', 'graphs', 'precalculus::functions-domain-range', 'intermediate-algebra::functions-intro'],
    params: {
      left: { default: 'line', options: Object.keys(LEFT), label: 'Left piece' },
      cut: { default: 1, min: -3, max: 3, step: 0.5, label: 'Breakpoint' },
      k: { default: -1, min: -3, max: 3, step: 0.25, label: 'Height where the right piece starts' },
      m: { default: 0.5, min: -1.5, max: 1.5, step: 0.25, label: 'Slope of the right piece' },
      owner: { default: 'right', options: ['left', 'right', 'none'], label: 'Piece that owns the breakpoint' },
      knobs: { default: true, label: 'Show the two handles; hide them in a still picture' }
    },
    view: { x: [-5, 5], y: [-3.6, 3.6] }, equal: true,
    derive(s) {
      const end = LEFT[s.left].f(s.cut);
      const gap = s.k - end;
      return { end, gap, jump: Math.abs(gap), continuous: Math.abs(gap) < 0.03 && s.owner !== 'none', bend: s.m - LEFT[s.left].slope(s.cut), value: s.owner === 'left' ? end : s.owner === 'right' ? s.k : null };
    },
    controls: [
      { type: 'segmented', key: 'left', label: 'Left piece', options: Object.keys(LEFT).map(value => ({ value, label: LEFT[value].label })), animate: null },
      { type: 'segmented', key: 'owner', label: 'Endpoint belongs to', options: [{ value: 'left', label: 'left' }, { value: 'right', label: 'right' }, { value: 'none', label: 'neither' }], animate: null },
      { type: 'slider', key: 'm', label: 'Right slope' }
    ],
    readout: [
      { label: '$f(x)$', value: s => `$\\begin{cases} ${LEFT[s.left].tex} & x ${s.owner === 'left' ? '\\le' : ' < '} ${num(s.cut)} \\\\ ${near(s.m, 0) ? num(s.k) : `${factor(s.m)}x${plus(s.k - s.m * s.cut)}`} & x ${s.owner === 'right' ? '\\ge' : ' > '} ${num(s.cut)} \\end{cases}$` },
      { label: 'At the break', value: s => (s.value === null ? 'undefined' : `$f(${num(s.cut)}) = ${num(s.value)}$`) },
      { label: 'Continuous', value: s => (s.continuous ? 'yes' : 'no'), hue: 'cobalt' }
    ],
    describe: s => `A function in two pieces that change over at x = ${say(s.cut)}. The left piece ends at height ${say(s.end)} and the right piece starts at height ${say(s.k)}. ${s.value === null ? 'The function has no value at the break.' : `Its value at the break is ${say(s.value)}.`} The function is ${s.continuous ? 'continuous' : 'not continuous'} there.`,
    goals: {
      continuous: { solution: s => ({ k: LEFT[s.left].f(s.cut), owner: s.owner === 'none' ? 'right' : s.owner }), prompt: 'Repair the function so that it is continuous.', check: s => s.continuous },
      smooth: { solution: s => ({ k: LEFT[s.left].f(s.cut), m: LEFT[s.left].slope(s.cut), owner: s.owner === 'none' ? 'right' : s.owner }), prompt: 'Join the pieces without a jump and without a corner.', check: s => s.continuous && near(s.bend, 0, 0.02) },
      'jump-two': { solution: s => { const end = LEFT[s.left].f(s.cut); return end <= 1 ? { k: end + 2 } : { cut: 0, k: LEFT[s.left].f(0) + 2 }; }, prompt: 'Make the function jump up by exactly 2.', check: s => near(s.gap, 2, 0.03) },
      hole: { solution: s => ({ k: LEFT[s.left].f(s.cut), owner: 'none' }), prompt: 'Let the pieces meet, and leave a hole at the break.', check: s => s.jump < 0.03 && s.owner === 'none' }
    },
    build(fig) {
      const L = (x, s) => LEFT[s.left].f(x);
      const R = (x, s) => s.k + s.m * (x - s.cut);
      const meets = s => s.jump < 0.03;
      fig.grid();
      fig.axes({ step: 1 });
      fig.line(s => [s.cut, 0], s => [s.cut, 1], { stroke: 'muted', width: 1.75, dash: '4 6', layer: 'grid' });
      fig.curve(L, { hue: 'cobalt', width: 4, domain: s => [-9, s.cut], key: true });
      fig.curve(R, { hue: s => (meets(s) ? 'cobalt' : 'persimmon'), width: 4, domain: s => [s.cut, 9], key: true });
      fig.measure(s => [s.cut, Math.min(s.end, s.k)], s => [s.cut, Math.max(s.end, s.k)], s => `\\text{jump } ${num(s.jump)}`, { offset: -22, stroke: 'ink', show: s => s.jump > 0.3 });
      fig.dots(s => (meets(s)
        ? [{ x: s.cut, y: s.end, hue: 'cobalt', fill: s.owner === 'none' ? 'paper' : 'solid' }]
        : [{ x: s.cut, y: s.end, hue: 'cobalt', fill: s.owner === 'left' ? 'solid' : 'paper' }, { x: s.cut, y: s.k, hue: 'persimmon', fill: s.owner === 'right' ? 'solid' : 'paper' }]), { r: 7.5, stroke: 'hue', width: 3 });
      const arm = 1.75;
      fig.handle({
        at: s => [s.cut + arm, clamp(R(s.cut + arm, s), -3.4, 3.4)],
        to(p, s) {
          const k = clamp(p[1] - s.m * arm, -3, 3);
          return { k: Math.abs(k - s.end) < 0.14 ? s.end : steps(k, 0.25) };
        },
        key: 'k', step: 0.25, axis: 'y', hue: 'persimmon', name: 'Lift the right piece', show: s => s.knobs, valueText: s => `starts at height ${say(s.k)}, ${s.continuous ? 'continuous' : `jump ${say(s.jump)}`}`
      });
      fig.handle({ x: 'cut', y: -3.1, axis: 'x', snap: 0.5, constrain: q => [clamp(q[0], -3, 3), -3.1], hue: 'ink', name: 'Breakpoint', show: s => s.knobs, valueText: s => say(s.cut) });
    }
  });

  /* ---------- Paths through Pascal's triangle ---------- */
  function choose(n, k) { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return Math.round(c); }
  /* Path number `index` to place k of row n, as steps 0 (left) and 1 (right). */
  function pathSteps(n, k, index) {
    const out = [];
    let rest = index;
    let right = k;
    for (let i = 0; i < n; i++) {
      const goLeft = n - i - 1 >= right ? choose(n - i - 1, right) : 0;
      if (rest < goLeft) out.push(0); else { rest -= goLeft; out.push(1); right -= 1; }
    }
    return out;
  }
  const ROWS = 7;
  const cell = (n, k) => [(k - n / 2) * 1.08, -n];
  const power = (x, e) => (e === 0 ? '' : e === 1 ? x : `${x}^{${e}}`);
  W.register({
    id: 'functions.binomial',
    title: 'Coefficients count paths',
    tags: ['functions', 'binomial', 'counting', 'sequences', 'algebra', 'precalculus::sequences-series-sums'],
    params: {
      n: { default: 4, min: 0, max: ROWS, step: 1, discrete: true, label: 'Row n' },
      k: { default: 2, min: 0, max: ROWS, step: 1, discrete: true, label: 'Place k' },
      path: { default: 0, min: 0, max: 34, step: 1, discrete: true, label: 'Which path' }
    },
    view: { x: [-4.4, 4.4], y: [-7.55, 0.55] }, equal: true, maxHeight: 460,
    derive(s) {
      const place = Math.min(s.k, s.n);
      const count = choose(s.n, place);
      return { place, count, index: s.path % count };
    },
    controls: [
      { type: 'stepper', key: 'n', label: 'Row $n$' },
      { type: 'stepper', key: 'k', label: 'Place $k$' },
      { type: 'button', id: 'next-path', label: 'Next path', set: s => ({ path: (s.index + 1) % s.count }), primary: true, hue: 'persimmon', animate: null, disabled: s => s.count < 2 }
    ],
    readout: [
      { label: 'Paths', value: s => `$\\binom{${s.n}}{${s.place}} = ${s.count}$`, hue: 'cobalt' },
      { label: 'Term', value: s => `$${s.count === 1 && s.n ? '' : s.count}${power('a', s.n - s.place)}${power('b', s.place)}$ of $(a+b)^{${s.n}}$` },
      { label: 'Shown', value: s => (s.n ? `${pathSteps(s.n, s.place, s.index).map(q => (q ? 'b' : 'a')).join('')} (${s.index + 1} of ${s.count})` : 'start'), hue: 'persimmon' }
    ],
    describe: s => `Pascal's triangle with place ${s.place} of row ${s.n} selected. ${s.count} ${s.count === 1 ? 'path leads' : 'paths lead'} there from the top, so the coefficient of a to the ${s.n - s.place} times b to the ${s.place} in the expansion of a plus b to the ${s.n} is ${s.count}.${s.place > 0 && s.place < s.n ? ` It is the sum of the two entries above it, ${choose(s.n - 1, s.place - 1)} and ${choose(s.n - 1, s.place)}.` : ''}`,
    goals: {
      ten: { solution: { n: 5, k: 2 }, prompt: 'Find a place that exactly 10 paths reach.', goal: { state: 'count', near: 10, tolerance: 0 } },
      coefficient: { solution: { n: 6, k: 4 }, prompt: 'Select the coefficient of $a^2b^4$ in $(a+b)^6$.', check: s => s.n === 6 && s.place === 4 },
      'row-sum': { solution: { n: 5 }, prompt: 'Select any place in the row whose entries add up to 32.', check: s => s.n === 5 },
      'last-path': { solution: s => (s.count > 2 ? { path: s.count - 1 } : { n: 4, k: 2, path: 5 }), prompt: 'Step through the paths until you reach the last one.', check: s => s.count > 2 && s.index === s.count - 1 }
    },
    build(fig) {
      fig.on('change', s => { if (s.k > s.n) fig.set({ k: s.n }, { source: 'learner' }); });
      const all = [].concat(...range(ROWS + 1, n => range(n + 1, k => [n, k])));
      /* Places on some path to the selected one. */
      const below = (s, n, k) => n <= s.n && k <= s.place && n - k <= s.n - s.place;
      const link = (a, b) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
      fig.custom(ctx => {
        const [rest, on] = [[], []];
        all.filter(q => q[0] < ROWS).forEach(([n, k]) => [0, 1].forEach(q => {
          (below(ctx.state, n, k) && below(ctx.state, n + 1, k + q) ? on : rest).push(link(ctx.px(cell(n, k)), ctx.px(cell(n + 1, k + q))));
        }));
        return [ctx.el('path', { d: rest.join(''), stroke: 'grid', width: 1.75 }), ctx.el('path', { d: on.join(''), hue: 'cobalt', stroke: 'soft', width: 7 }), ctx.el('path', { d: on.join(''), hue: 'cobalt', stroke: 'hue', width: 1.75 })];
      }, { layer: 'back' });
      fig.polyline(s => { let k = 0; return [[0, 0]].concat(pathSteps(s.n, s.place, s.index).map((q, i) => { k += q; return cell(i + 1, k); })); }, { hue: 'persimmon', width: 6, show: s => s.n > 0, layer: 'fill' });
      const face = fig.custom(ctx => all.map(([n, k]) => {
        const s = ctx.state;
        const q = ctx.px(cell(n, k));
        const [chosen, on] = [n === s.n && k === s.place, below(s, n, k)];
        const parent = n === s.n - 1 && (k === s.place || k === s.place - 1);
        return ctx.el('g', {}, [
          ctx.el('circle', { cx: q[0], cy: q[1], r: ctx.len(chosen ? 0.45 : 0.37), hue: 'cobalt', fill: chosen ? 'solid' : on ? 'soft' : 'paper', stroke: chosen ? 'ink' : on ? 'hue' : 'grid', width: chosen || parent ? 3 : 1.75 }),
          ctx.el('text', { x: q[0], y: q[1] + (ctx.narrow ? 4.5 : 5.5), 'text-anchor': 'middle', class: ctx.narrow ? 'mf-num mf-num-sm' : 'mf-num', hue: chosen ? 'paper' : undefined, fill: chosen ? 'hue' : on || n === s.n ? 'ink' : 'muted', text: choose(n, k) })
        ]);
      }), { key: true });
      /* A click anywhere near a place selects it; the steppers do the same from the keyboard. */
      face.el.classList.add('mf-press');
      const pick = event => {
        if (fig.locked) return;
        const box = fig.stage.getBoundingClientRect();
        const p = fig.world([event.clientX - box.left, event.clientY - box.top]);
        const hit = all.map(([n, k]) => { const c = cell(n, k); return [Math.hypot(c[0] - p[0], c[1] - p[1]), n, k]; }).sort((a, b) => a[0] - b[0])[0];
        if (hit[0] > 0.6) return;
        fig.used();
        fig.set({ n: hit[1], k: hit[2], path: 0 }, { source: 'learner' });
        fig.release('learner');
      };
      fig.stage.addEventListener('click', pick);
    }
  });

  /* ---------- Sigma notation as bars ---------- */
  const RULES = {
    linear: { label: '$i$', f: i => i, tex: i => i },
    odd: { label: '$2i + 1$', f: i => 2 * i + 1, tex: i => `(2${group(i)} + 1)` },
    square: { label: '$i^2$', f: i => i * i, tex: i => `${group(i)}^2` },
    constant: { label: '$3$', f: () => 3, tex: () => '3' },
    half: { label: '$1/2^i$', f: i => Math.pow(0.5, i), tex: i => `\\frac{1}{2^{${i}}}` }
  };
  const LAST = 9;
  W.register({
    id: 'functions.sigma-bars',
    title: 'Sigma notation as bars',
    tags: ['functions', 'sequences', 'series', 'notation', 'precalculus::sequences-series-sums'],
    params: {
      rule: { default: 'linear', options: Object.keys(RULES), label: 'Rule for each term' },
      from: { default: 2, min: 0, max: LAST, step: 1, discrete: true, label: 'Lower bound' },
      to: { default: 6, min: -1, max: LAST, step: 1, discrete: true, label: 'Upper bound' },
      shift: { default: 0, min: -2, max: 3, step: 1, discrete: true, label: 'Relabel the index by' }
    },
    view: { x: [-1, 10], y: [-2.3, 7.4] }, height: 330,
    derive(s) {
      const top = Math.max(s.to, s.from - 1);
      let sum = 0;
      for (let i = s.from; i <= top; i++) sum += RULES[s.rule].f(i);
      return { top, count: top - s.from + 1, sum, lowerLabel: s.from + s.shift, upperLabel: top + s.shift };
    },
    controls: [
      { type: 'segmented', key: 'rule', label: 'Term', options: Object.keys(RULES).map(value => ({ value, label: RULES[value].label })), animate: null },
      { type: 'stepper', key: 'shift', label: 'Relabel index by' }
    ],
    readout: [
      { label: 'Sum', value: s => { const j = s.shift ? minus('j', s.shift) : 'i'; return `$\\displaystyle\\sum_{${s.shift ? 'j' : 'i'}=${s.lowerLabel}}^{${s.upperLabel}} ${RULES[s.rule].tex(j) === j && s.shift ? `(${j})` : RULES[s.rule].tex(j)} = ${num(s.sum, 4)}$`; }, hue: 'cobalt' },
      { label: 'Terms', value: s => say(s.count) }
    ],
    describe: s => (s.count
      ? `Bars for the index values ${s.lowerLabel} to ${s.upperLabel}. The ${s.count} selected ${s.count === 1 ? 'term is' : 'terms are'} ${range(s.count, i => say(RULES[s.rule].f(s.from + i))).join(', ')}, and the sum is ${say(s.sum)}.`
      : 'The upper bound lies below the lower bound, so no term is selected and the sum is 0.'),
    goals: {
      'twenty-one': { solution: s => { const total = (a, b) => range(Math.max(0, b - a + 1), i => RULES[s.rule].f(a + i)).reduce((sum, v) => sum + v, 0); const pairs = range(10, a => [a, s.to]).concat(range(10, b => [s.from, b]), range(100, i => [Math.floor(i / 10), i % 10])); const hit = pairs.find(p => p[1] >= p[0] && near(total(p[0], p[1]), 21, 0.001)); return hit ? { from: hit[0], to: hit[1] } : { rule: 'linear', from: 1, to: 6 }; }, prompt: 'Set the bounds so that the sum is 21.', goal: { state: 'sum', near: 21, tolerance: 0.001 } },
      empty: { solution: s => ({ to: s.from - 1 }), prompt: 'Make an empty sum.', goal: { state: 'count', near: 0, tolerance: 0 } },
      'start-at-one': { solution: s => (s.from !== 1 && s.from <= 3 ? { shift: 1 - s.from } : { from: 2, to: Math.max(2, s.to), shift: -1 }), prompt: 'Relabel the index so that the same sum starts at 1.', check: s => s.lowerLabel === 1 && s.shift !== 0 },
      single: { solution: s => ({ to: s.from }), prompt: 'Select exactly one term.', goal: { state: 'count', near: 1, tolerance: 0 } }
    },
    build(fig) {
      const list = range(LAST + 1, i => i);
      const tall = s => { const m = Math.max(...list.map(i => RULES[s.rule].f(i))); return i => 6 * RULES[s.rule].f(i) / m; };
      const heights = fig.follow(s => list.map(tall(s)), 'glide');
      const lit = fig.follow(s => list.map(i => (i >= s.from && i <= s.top ? 1 : 0)), 'snap');
      const [lo, hi] = [fig.follow(s => s.from, 'snap'), fig.follow(s => s.top, 'snap')];
      /* A lower bound that passes the upper one takes it along, so the sum stays empty. */
      fig.on('change', s => { if (s.to !== s.top) fig.set({ to: s.top }, { source: 'learner' }); });
      fig.segment([-0.6, 0], [LAST + 0.6, 0], { stroke: 'muted', width: 2, layer: 'grid' });
      fig.bars(() => list.map(i => ({ x: i, y: heights()[i], width: 0.84 })), { fill: 'none', stroke: 'grid', width: 2, layer: 'back' });
      fig.bars(() => list.map(i => ({ x: i, y: heights()[i], width: 0.84, opacity: clamp(lit()[i], 0, 1) })), { hue: 'cobalt', key: true });
      fig.custom(ctx => [].concat(...list.map(i => {
        const on = i >= ctx.state.from && i <= ctx.state.top;
        const v = RULES[ctx.state.rule].f(i);
        const [a, b] = [ctx.px([i, heights()[i]]), ctx.px([i, 0])];
        const css = ctx.narrow ? 'mf-num mf-num-sm' : 'mf-num';
        const text = ctx.state.rule === 'half' ? (i < 5 ? ['1', '½', '¼', '⅛', '1/16'][i] : '') : say(v);
        return [
          ctx.el('text', { x: a[0], y: a[1] - 7, 'text-anchor': 'middle', class: css, fill: on ? 'ink' : 'muted', text }),
          ctx.el('text', { x: b[0], y: b[1] + 19, 'text-anchor': 'middle', class: css, hue: 'persimmon', fill: on ? 'hue' : 'muted', text: say(i + ctx.state.shift) })
        ];
      })));
      fig.segment(() => [lo() - 0.5, -1.55], () => [hi() + 0.5, -1.55], { hue: 'persimmon', width: 5 });
      fig.handle({ at: () => [lo() - 0.5, -1.55], to: (p, s) => ({ from: Math.min(Math.round(p[0] + 0.5), s.top + 1), to: s.top }), key: 'from', snap: 1, step: 1, axis: 'x', hue: 'persimmon', name: 'Lower bound', valueText: s => `from ${s.lowerLabel}, sum ${say(s.sum)}` });
      fig.handle({ at: () => [hi() + 0.5, -1.55], to: (p, s) => ({ to: Math.max(Math.round(p[0] - 0.5), s.from - 1) }), key: 'to', snap: 1, step: 1, axis: 'x', hue: 'persimmon', name: 'Upper bound', valueText: s => `to ${s.upperLabel}, sum ${say(s.sum)}` });
    }
  });

  /* ================= Trigonometry ================= */
  const SURDS = { 0: ['0', 0], 30: ['\\frac{1}{2}', 0.5], 45: ['\\frac{\\sqrt{2}}{2}', Math.SQRT1_2], 60: ['\\frac{\\sqrt{3}}{2}', Math.sqrt(3) / 2], 90: ['1', 1] };
  /* The sine of a whole number of degrees as exact TeX, or null when it has no short form. */
  function exactSin(deg) {
    const d = mod(deg, 360);
    if (!near(d, Math.round(d), 1e-6)) return null;
    const up = d > 180 ? 360 - d : d;
    const hit = SURDS[Math.round(up > 90 ? 180 - up : up)];
    return hit ? `${d > 180 && hit[1] ? '-' : ''}${hit[0]}` : null;
  }
  const exactCos = deg => exactSin(90 - deg);
  function exactTan(deg) {
    const d = mod(deg, 180);
    const hit = { 0: '0', 30: '\\frac{\\sqrt{3}}{3}', 45: '1', 60: '\\sqrt{3}', 90: null, 120: '-\\sqrt{3}', 135: '-1', 150: '-\\frac{\\sqrt{3}}{3}' };
    return near(d, Math.round(d), 1e-6) ? hit[Math.round(d)] : undefined;
  }
  const ray = (deg, r) => [r * Math.cos(deg * DEG), r * Math.sin(deg * DEG)];
  /* Pulls a value to the nearest target within `reach`; otherwise rounds it to `step`. */
  const magnet = (v, targets, reach, step) => { const hit = targets.find(t => Math.abs(t - v) <= reach); return hit === undefined ? steps(v, step) : hit; };

  /* ---------- Ratios in a right triangle ---------- */
  W.register({
    id: 'trig.right-triangle',
    title: 'Same angle, same ratios',
    tags: ['trigonometry', 'geometry', 'similarity', 'trigonometry::right-triangle-ratios'],
    params: {
      angle: { default: 35, min: 10, max: 75, step: 1, label: 'Angle in degrees' },
      hyp: { default: 6, min: 2, max: 9, step: 0.5, label: 'Hypotenuse' },
      showGauges: { default: true, label: 'Show the ratio bars' },
      words: { default: 'roles', options: ['roles', 'plain'], label: 'Names of the sides' }
    },
    /* Without the bars, the picture needs no room for them. */
    view: (w, s) => ({ x: [-0.5, 9.3], y: [s && s.showGauges === false ? -1.1 : -3.3, 6] }), equal: true, maxHeight: 430,
    derive(s) {
      const a = s.angle * DEG;
      const h = Math.min(s.hyp, 8.2 / Math.cos(a), 5.4 / Math.sin(a));
      return { h, opp: h * Math.sin(a), adj: h * Math.cos(a), sin: Math.sin(a), cos: Math.cos(a), tan: Math.tan(a) };
    },
    controls: [],
    readout: [
      { label: '$\\sin\\theta$', value: s => `${s.opp.toFixed(1)} ÷ ${s.h.toFixed(1)} = ${s.sin.toFixed(2)}`, hue: 'persimmon', show: s => s.words === 'roles' },
      { label: '$\\cos\\theta$', value: s => `${s.adj.toFixed(1)} ÷ ${s.h.toFixed(1)} = ${s.cos.toFixed(2)}`, hue: 'cobalt', show: s => s.words === 'roles' },
      { label: '$\\tan\\theta$', value: s => `${s.opp.toFixed(1)} ÷ ${s.adj.toFixed(1)} = ${s.tan.toFixed(2)}`, show: s => s.words === 'roles' },
      { label: 'Upright ÷ slanted', value: s => `${s.opp.toFixed(1)} ÷ ${s.h.toFixed(1)} = ${s.sin.toFixed(2)}`, hue: 'persimmon', show: s => s.words === 'plain' },
      { label: 'Base ÷ slanted', value: s => `${s.adj.toFixed(1)} ÷ ${s.h.toFixed(1)} = ${s.cos.toFixed(2)}`, hue: 'cobalt', show: s => s.words === 'plain' },
      { label: 'Upright ÷ base', value: s => `${s.opp.toFixed(1)} ÷ ${s.adj.toFixed(1)} = ${s.tan.toFixed(2)}`, show: s => s.words === 'plain' }
    ],
    describe: s => (s.words === 'plain' ? `A right triangle. The base and the slanted side make an angle of ${say(s.angle)} degrees. The upright side is ${say(s.opp, 1)}, the base ${say(s.adj, 1)}, and the slanted side ${say(s.h, 1)}.` : `A right triangle with an angle of ${say(s.angle)} degrees. The opposite side is ${say(s.opp, 1)}, the adjacent side ${say(s.adj, 1)}, and the hypotenuse ${say(s.h, 1)}. The sine is ${say(s.sin)}, the cosine ${say(s.cos)}, and the tangent ${say(s.tan)}. Changing the size leaves these ratios alone.`),
    goals: {
      half: { solution: { angle: 30 }, prompt: 'Make the opposite side half as long as the hypotenuse.', goal: { state: 'sin', near: 0.5, tolerance: 0.01 } },
      'equal-legs': { solution: { angle: 45 }, prompt: 'Make the tangent equal to 1.', goal: { state: 'tan', near: 1, tolerance: 0.02 } },
      'three-four-five': { solution: { angle: Math.atan2(3, 4) / DEG, hyp: 5 }, prompt: 'Build the triangle with sides 3, 4, and 5.', check: s => near(s.opp, 3, 0.07) && near(s.adj, 4, 0.07) },
      grow: { solution: { angle: 35, hyp: 8 }, prompt: 'Make the hypotenuse at least 8 and keep the angle at 35 degrees.', check: s => s.h >= 7.95 && near(s.angle, 35, 0.5) }
    },
    build(fig) {
      const O = [0, 0];
      const A = s => [s.adj, 0];
      const B = s => [s.adj, s.opp];
      const side = (s, role, plain, v) => `\\text{${s.words === 'plain' ? plain : role} } ${v.toFixed(1)}`;
      /* Similar triangles of other sizes share the same ray. */
      fig.ray(O, B, { stroke: 'grid', width: 2, layer: 'back' });
      fig.segment(O, [8.9, 0], { stroke: 'grid', width: 2, layer: 'back' });
      fig.custom(ctx => {
        const s = ctx.state;
        const d = [2, 3, 4, 5, 6, 7, 8, 9].map(h => [h * s.cos, h * s.sin]).filter(q => q[0] < 8.8 && q[1] < 5.8).map(q => { const [a, b] = [ctx.px([q[0], 0]), ctx.px(q)]; return `M${a[0]} ${a[1]}V${b[1]}`; }).join('');
        return ctx.el('path', { d, stroke: 'grid', width: 1.75 });
      }, { layer: 'main' });
      fig.polygon(s => [O, A(s), B(s)], { hue: 'cobalt', fill: 'soft', stroke: 'none', layer: 'fill', key: true });
      fig.segment(O, B, { stroke: 'ink', width: 4, label: { tex: s => side(s, 'hyp', 'slanted', s.h), prefer: undefined, priority: 3 } });
      fig.segment(A, O, { hue: 'cobalt', width: 5, label: { tex: s => side(s, 'adj', 'base', s.adj), prefer: 's', priority: 3 }, labelAt: 0.55 });
      fig.segment(B, A, { hue: 'persimmon', width: 5, label: { tex: s => side(s, 'opp', 'upright', s.opp), prefer: 'e', priority: 3 } });
      fig.angle(O, A, B, { r: 18, stroke: 'ink', hue: 'ink' });
      fig.angle(A, O, B, { r: 34, hue: 'ink', label: { tex: s => `${Math.round(s.angle)}^\\circ`, priority: 4 } });

      const gauge = (y, key, hue, tex) => {
        const show = s => s.showGauges;
        const [x0, x1] = [1.75, 8.9];
        fig.rect([x0, y - 0.21], x1 - x0, 0.42, { fill: 'grid', stroke: 'none', round: 5, show, optional: true });
        fig.rect([x0, y - 0.21], s => (x1 - x0) * s[key], 0.42, { hue, fill: 'solid', stroke: 'none', round: 5, show, optional: true });
        fig.label([x0 - 0.2, y], tex, { prefer: 'w', r: 0, pin: true, hue, show });
        fig.label([x1, y - 0.21], '1', { prefer: 's', r: 1, pin: true, size: 'sm', show: s => show(s) && key === 'cos' });
      };
      gauge(-1.55, 'sin', 'persimmon', '\\sin\\theta');
      gauge(-2.4, 'cos', 'cobalt', '\\cos\\theta');

      fig.handle({ at: A, to: (p, s) => ({ hyp: steps(p[0] / s.cos, 0.5) }), key: 'hyp', step: 0.5, axis: 'x', hue: 'cobalt', name: 'Size of the triangle', valueText: s => `hypotenuse ${say(s.h, 1)}, sine ${say(s.sin)}` });
      fig.handle({
        at: B,
        to(p) {
          const a = clamp(Math.atan2(Math.max(p[1], 0.01), Math.max(p[0], 0.01)) / DEG, 10, 75);
          return { angle: a, hyp: steps(Math.hypot(p[0], p[1]), 0.5) };
        },
        key: 'angle', snap: v => magnet(v, [30, 45, 60], 1.2, 1), step: 1, hue: 'persimmon', name: 'Corner of the triangle', valueText: s => `angle ${say(s.angle)} degrees, hypotenuse ${say(s.h, 1)}`
      });
    }
  });

  /* ---------- The unit circle ---------- */
  const SPECIAL = range(25, i => i * 15);
  W.register({
    id: 'trig.unit-circle',
    title: 'Coordinates on the unit circle',
    tags: ['trigonometry', 'unit-circle', 'trigonometry::unit-circle'],
    params: {
      theta: { default: 40, min: 0, max: 360, step: 1, label: 'Angle in degrees' },
      unit: { default: 'degrees', options: ['degrees', 'radians'], label: 'Angle unit' },
      showTan: { default: false, label: 'Show the tangent segment' },
      showRef: { default: false, label: 'Show the reference angle' },
      showSigns: { default: true, label: 'Show the signs in each quadrant' }
    },
    view: { x: [-1.72, 1.72], y: [-1.42, 1.42] }, equal: true, maxHeight: 440,
    derive(s) {
      const a = s.theta * DEG;
      const d = mod(s.theta, 360);
      const half = mod(d, 180);
      const cos = Math.cos(a);
      return { cos, sin: Math.sin(a), tan: Math.abs(cos) < 1e-6 ? null : Math.tan(a), radians: a, reference: Math.min(half, 180 - half), quadrant: d % 90 === 0 ? 0 : Math.floor(d / 90) + 1 };
    },
    controls: [
      { type: 'segmented', key: 'unit', label: 'Angle unit', hideLabel: true, options: [{ value: 'degrees', label: 'Degrees' }, { value: 'radians', label: 'Radians' }], animate: null },
      { type: 'toggle', key: 'showTan', label: 'Tangent' },
      { type: 'toggle', key: 'showRef', label: 'Reference angle' }
    ],
    readout: [
      { label: '$\\theta$', value: s => angleTex(s, s.theta, true) },
      { label: '$\\cos\\theta$', value: s => `$${exactCos(s.theta) || s.cos.toFixed(3)}$`, hue: 'cobalt' },
      { label: '$\\sin\\theta$', value: s => `$${exactSin(s.theta) || s.sin.toFixed(3)}$`, hue: 'persimmon' },
      { label: '$\\tan\\theta$', value: s => (s.tan === null ? 'undefined' : `$${exactTan(s.theta) || s.tan.toFixed(3)}$`), hue: 'iris', show: s => s.showTan },
      { label: 'Reference', value: s => (s.quadrant ? angleTex(s, s.reference, true) : 'none'), hue: 'iris', show: s => s.showRef }
    ],
    describe: s => `A point on the unit circle at ${say(s.theta)} degrees, which is ${say(s.radians, 3)} radians. Its x coordinate, the cosine, is ${say(s.cos, 3)}. Its y coordinate, the sine, is ${say(s.sin, 3)}. ${s.tan === null ? 'The tangent is undefined.' : `The tangent is ${say(s.tan, 3)}.`} The reference angle is ${say(s.reference)} degrees.`,
    goals: {
      equal: { solution: { theta: 45 }, prompt: 'Find an angle whose sine equals its cosine.', check: s => Math.abs(s.sin - s.cos) < 0.02 },
      'half-left': { solution: { theta: 150 }, prompt: 'Find the obtuse angle whose sine is $\\frac{1}{2}$.', check: s => near(s.sin, 0.5, 0.012) && s.cos < 0 },
      'quadrant-three': { solution: { theta: 225 }, prompt: 'Find an angle with positive tangent and negative sine.', check: s => s.tan !== null && s.tan > 0.05 && s.sin < 0 },
      'negative-cosine': { solution: { theta: 120 }, prompt: 'Find an angle whose cosine is $-\\frac{1}{2}$.', check: s => near(s.cos, -0.5, 0.012) }
    },
    build(fig) {
      const P = s => [s.cos, s.sin];
      const O = [0, 0];
      fig.axes({ numbers: false, step: 0.5 });
      [[1, 1, 1], [-1, 1, 2], [-1, -1, 3], [1, -1, 4]].forEach(([x, y, q]) => {
        const sign = v => (v > 0 ? '+' : '-');
        fig.label([x * 1.34, y * 1.2], `(${sign(x)},\\,${sign(y)})`, { prefer: 'c', pin: true, size: 'sm', hue: s => (s.quadrant === q ? 'ink' : 'muted'), priority: 0, optional: true, show: s => s.showSigns });
      });
      fig.circle(O, 1, { stroke: 'ink', width: 2.75 });
      fig.dots(SPECIAL.filter(d => d % 30 === 0 || d % 45 === 0).slice(0, 16).map(d => { const q = ray(d, 1); return [q[0], q[1]]; }), { r: 2.75, fill: 'muted', layer: 'main' });
      /* The tangent is the height at which the line through the point meets x = 1. */
      const tan = s => s.showTan && s.tan !== null && Math.abs(s.tan) < 1.38;
      fig.line([1, 0], [1, 1], { stroke: 'grid', width: 2, layer: 'grid', show: s => s.showTan });
      fig.segment(s => (s.cos < 0 ? P(s) : O), s => [1, s.tan || 0], { stroke: 'muted', width: 2, dash: '5 6', show: tan });
      fig.segment([1, 0], s => [1, s.tan || 0], { hue: 'iris', width: 5.5, show: tan, label: { tex: '\\tan\\theta', prefer: 'e', size: 'sm', priority: 2 } });
      fig.label(s => [1, s.sin * s.cos > 0 ? 1.32 : -1.32], s => `\\tan\\theta\\ ${s.tan === null ? '\\text{undefined}' : '\\text{off the page}'}`, { prefer: 'w', size: 'sm', hue: 'iris', show: s => s.showTan && !tan(s) });

      fig.polygon(s => [O, [s.cos, 0], P(s)], { hue: 'cobalt', fill: 'soft', stroke: 'none', layer: 'fill' });
      fig.arc(O, 0.2, 0, s => s.radians, { stroke: 'ink', width: 2.25, label: { tex: s => angleTex(s, s.theta, false), size: 'sm', priority: 5, show: s => s.theta > 12 } });
      const flat = s => (s.cos >= 0 ? 0 : 180);
      fig.arc(O, 0.34, s => flat(s) * DEG, s => (s.cos >= 0 ? (s.theta > 180 ? s.theta - 360 : s.theta) : s.theta) * DEG, { hue: 'iris', width: 6, show: s => s.showRef && s.quadrant > 0, label: { tex: s => angleTex(s, s.reference, false), size: 'sm', hue: 'iris', priority: 3, show: () => !fig.narrow } });
      fig.segment(O, P, { stroke: 'ink', width: 3.25 });
      /* A segment puts its label on its left side, so the order of the ends keeps both names outside the triangle. */
      const ends = (v, flip) => (flip ? [Math.max(v, 0), Math.min(v, 0)] : [Math.min(v, 0), Math.max(v, 0)]);
      fig.segment(s => [ends(s.cos, s.sin >= 0)[0], 0], s => [ends(s.cos, s.sin >= 0)[1], 0], { hue: 'cobalt', width: 6, key: true, label: { tex: '\\cos\\theta', size: 'sm', priority: 4, show: s => Math.abs(s.cos) > 0.3 } });
      fig.segment(s => [s.cos, ends(s.sin, s.cos >= 0)[0]], s => [s.cos, ends(s.sin, s.cos >= 0)[1]], { hue: 'persimmon', width: 6, key: true, label: { tex: '\\sin\\theta', size: 'sm', priority: 3, show: s => Math.abs(s.sin) > 0.24 } });
      fig.handle({
        at: P,
        to(p, s) {
          const a = mod(Math.atan2(p[1], p[0]) / DEG, 360);
          return { theta: Math.abs(a - s.theta) > 300 && s.theta > 300 ? 360 : a };
        },
        key: 'theta', snap: v => magnet(v, SPECIAL, 2.2, 1), step: 5, hue: 'ink', name: 'Point on the circle',
        valueText: s => `${say(s.theta)} degrees, cosine ${say(s.cos)}, sine ${say(s.sin)}`
      });
    }
  });
  function angleTex(s, deg, both) {
    const turn = `${num(deg, 1)}^\\circ`;
    const rad = near(deg / 15, Math.round(deg / 15), 1e-6) ? piTex(deg * DEG) : num(deg * DEG, both ? 3 : 2);
    const text = s.unit === 'radians' ? rad : turn;
    return both ? `$${text}$` : text;
  }

  /* ---------- A wave unrolled from a circle ---------- */
  const waveAt = (A, B, C, D) => x => A * Math.sin(B * (x - C)) + D;
  function waveTex(A, B, C, D) {
    const inner = minus('x', 0) && near(C, 0, 1e-3) ? `${near(B, 1) ? '' : num(B)}x` : (() => { const t = `x ${C > 0 ? '-' : '+'} ${piTex(Math.abs(C))}`; return near(B, 1) ? `(${t})` : `(${num(B)}(${t}))`; })();
    return `${near(A, 1) ? '' : num(A)}\\sin ${inner}${plus(D)}`;
  }
  W.register({
    id: 'trig.wave',
    title: 'A wave unrolled from a circle',
    tags: ['trigonometry', 'graphs', 'waves', 'trigonometry::trig-graphs-inverse'],
    params: {
      A: { default: 1, min: 0.5, max: 2.5, step: 0.5, label: 'Amplitude A' },
      B: { default: 1, min: 0.5, max: 3, step: 0.5, label: 'Angular frequency B' },
      C: { default: 0, min: -TAU, max: TAU, label: 'Phase shift C' },
      D: { default: 0, min: -1, max: 1, step: 0.5, label: 'Midline D' },
      tA: { default: 2, min: 0.5, max: 2.5, label: 'Target amplitude' }, tB: { default: 2, min: 0.5, max: 3, label: 'Target frequency' },
      tC: { default: PI / 4, min: -TAU, max: TAU, label: 'Target phase shift' }, tD: { default: 0.5, min: -1, max: 1, label: 'Target midline' },
      t: { default: 1, min: 0, max: 4 * PI, label: 'Position of the moving point' },
      showTarget: { default: true, label: 'Show the target wave' },
      showCircle: { default: true, label: 'Show the circle' }
    },
    view: w => (w < 480 ? { x: [-5.3, TAU + 0.45], y: [-3.7, 3.7] } : { x: [-5.6, 4 * PI + 0.4], y: [-3.7, 3.7] }), equal: true, minHeight: 230,
    derive(s) {
      const [f, g] = [waveAt(s.A, s.B, s.C, s.D), waveAt(s.tA, s.tB, s.tC, s.tD)];
      let gap = 0;
      for (let i = 0; i <= 90; i++) gap = Math.max(gap, Math.abs(f(4 * PI * i / 90) - g(4 * PI * i / 90)));
      return { period: TAU / s.B, gap, matched: gap < 0.2, height: f(s.t) };
    },
    controls: [
      { type: 'slider', key: 'B', label: 'Frequency $B$' },
      { type: 'slider', key: 'D', label: 'Midline $D$' },
      { type: 'play', key: 't', label: 'Unroll', loop: true, duration: 12000 }
    ],
    readout: [
      { label: '$y$', value: s => `$${waveTex(s.A, s.B, s.C, s.D)}$`, hue: 'cobalt' },
      { label: 'Period', value: s => { const p = 2 / s.B; return near(p, Math.round(p), 1e-6) ? `$${p === 1 ? '' : Math.round(p)}\\pi$` : `$\\frac{${num(2 * (s.B % 1 ? 2 : 1))}\\pi}{${num(s.B * (s.B % 1 ? 2 : 1))}}$`; } }
    ],
    describe: s => `A sine wave with amplitude ${say(s.A)}, period ${say(s.period)}, phase shift ${say(s.C)}, and midline ${say(s.D)}. A point on a circle of radius ${say(s.A)} has the same height as the wave.${s.showTarget ? (s.matched ? ' The wave covers the target.' : ` The largest gap to the target wave is ${say(s.gap)}.`) : ''}`,
    goals: {
      match: { solution: s => ({ A: s.tA, B: s.tB, C: s.tC, D: s.tD }), prompt: 'Cover the target wave.', check: s => s.matched },
      'period-pi': { solution: { B: 2 }, prompt: 'Give the wave a period of $\\pi$.', goal: { state: 'period', near: PI, tolerance: 0.01 } },
      cosine: { solution: { A: 1, B: 1, C: -PI / 2, D: 0 }, prompt: 'Shift the sine wave until it is the graph of $\\cos x$.', check: s => near(s.A, 1, 0.02) && near(s.B, 1, 0.01) && near(s.D, 0, 0.02) && near(mod(s.C + PI / 2 + PI, TAU), PI, 0.06) },
      'above-axis': { solution: s => (s.A <= 1 ? { D: s.A } : { A: 1, D: 1 }), prompt: 'Raise the wave until it only touches the $x$-axis from above.', check: s => near(s.D - s.A, 0, 0.02) && s.D > 0 }
    },
    build(fig) {
      const HUB = -2.75;
      const end = () => (fig.narrow ? TAU : 4 * PI);
      const f = s => waveAt(s.A, s.B, s.C, s.D);
      const paint = s => (s.matched ? 'jade' : 'persimmon');
      const target = (x, s) => waveAt(s.tA, s.tB, s.tC, s.tD)(x);
      const span = () => [0, end() + 0.3];
      const now = s => (fig.narrow ? mod(s.t, TAU + 1e-6) : s.t);
      fig.custom(ctx => {
        const [x0, x1] = [ctx.px([0, 0]), ctx.px([end() + 0.35, 0])];
        const [top, low] = [ctx.px([0, 3.4])[1], ctx.px([0, -3.4])[1]];
        let grid = '';
        const text = [];
        for (let i = 1; i <= Math.round(end() / (PI / 2)); i++) {
          const x = ctx.px([i * PI / 2, 0])[0];
          grid += `M${x} ${top}V${low}`;
          if (i % 2 === 0) text.push(ctx.el('text', { x, y: x0[1] + 17, 'text-anchor': 'middle', class: 'mf-tick', fill: 'muted', text: `${i === 2 ? '' : i / 2}π` }));
        }
        [-3, -2, -1, 1, 2, 3].forEach(v => {
          const y = ctx.px([0, v])[1];
          grid += `M${x0[0]} ${y}H${x1[0]}`;
          if (v % 2 || !ctx.narrow) text.push(ctx.el('text', { x: x0[0] - 6, y: y + 4.5, 'text-anchor': 'end', class: 'mf-tick', fill: 'muted', text: say(v) }));
        });
        return [ctx.el('path', { d: grid, stroke: 'grid', width: 1.25, opacity: 0.7 }), ctx.el('path', { d: `M${x0[0]} ${x0[1]}H${x1[0]}M${x0[0]} ${top}V${low}`, stroke: 'muted', width: 1.75 }), ...text];
      }, { layer: 'grid', static: true });
      fig.curve(target, { hue: paint, stroke: 'soft', width: 12, domain: span, show: s => s.showTarget, layer: 'back' });
      fig.curve(target, { hue: paint, width: 1.75, dash: '5 6', domain: span, show: s => s.showTarget, layer: 'fill' });
      fig.segment(s => [0, s.D], s => [end() + 0.3, s.D], { hue: 'cobalt', width: 1.75, dash: '3 6', show: s => !near(s.D, 0, 0.02) });
      fig.curve((x, s) => f(s)(x), { hue: 'cobalt', width: 3.5, domain: span, key: true });

      const circle = s => s.showCircle;
      const angle = s => s.B * (now(s) - s.C);
      const Q = s => [HUB + s.A * Math.cos(angle(s)), s.D + s.A * Math.sin(angle(s))];
      const T = s => [now(s), f(s)(now(s))];
      fig.circle(s => [HUB, s.D], s => s.A, { stroke: 'ink', width: 2.25, show: circle });
      fig.segment(s => [HUB, s.D], Q, { stroke: 'ink', width: 3, show: circle });
      fig.segment(Q, T, { stroke: 'ink', width: 1.75, dash: '4 6', show: circle });
      fig.point(Q, { r: 6.5, show: circle });
      fig.point(T, { r: 6.5 });

      /* The first crest to the right of the axis carries the knob for amplitude and phase. */
      const lap = s => Math.ceil((0.45 - s.C - s.period / 4) / s.period);
      const crest = s => s.C + s.period / 4 + lap(s) * s.period;
      const floor = s => Math.max(s.D - s.A - 0.45, -3.45);
      fig.measure(s => [crest(s) + s.period, floor(s)], s => [crest(s), floor(s)], '\\text{period}', { offset: 0, stroke: 'ink', show: s => crest(s) + s.period < end() + 0.2 && s.D - s.A > -3.1 });
      fig.handle({
        at: s => [crest(s), s.D + s.A],
        to(p, s) {
          const raw = p[0] - s.period / 4 - lap(s) * s.period;
          const c = mod(raw + s.period / 2, s.period) - s.period / 2;
          return { A: steps(clamp(p[1] - s.D, 0.5, 2.5), 0.5), C: steps(c, PI / 12) };
        },
        step: [PI / 12, 0.5], hue: 'cobalt', name: 'Crest of the wave', valueText: s => `amplitude ${say(s.A)}, phase shift ${say(s.C)}`
      });
    }
  });

  /* ---------- Squares on the unit triangle ---------- */
  const DIVIDE = {
    one: { label: '1', names: ['\\cos', '\\sin', '1'], by: () => 1 },
    cos: { label: '$\\cos^2\\theta$', names: ['1', '\\tan', '\\sec'], by: s => s.cos * s.cos },
    sin: { label: '$\\sin^2\\theta$', names: ['\\cot', '1', '\\csc'], by: s => s.sin * s.sin }
  };
  const squared = name => (name === '1' ? '1' : `${name}^2\\theta`);
  W.register({
    id: 'trig.identity-squares',
    title: 'Two squares fill the third',
    tags: ['trigonometry', 'identities', 'geometry', 'proof', 'trigonometry::trig-identities'],
    params: {
      angle: { default: 35, min: 5, max: 85, step: 1, label: 'Angle in degrees' },
      divide: { default: 'one', options: Object.keys(DIVIDE), label: 'Divide every area by' }
    },
    view: { x: [-1.3, 1.5], y: [-1.1, 1.52] }, equal: true, maxHeight: 440,
    derive(s) {
      const [c, q] = [Math.cos(s.angle * DEG), Math.sin(s.angle * DEG)];
      const by = DIVIDE[s.divide].by({ cos: c, sin: q });
      return { cos: c, sin: q, first: c * c / by, second: q * q / by, total: 1 / by };
    },
    controls: [{ type: 'segmented', key: 'divide', label: 'Divide every area by', options: Object.keys(DIVIDE).map(value => ({ value, label: DIVIDE[value].label })), animate: null }],
    readout: [
      { label: 'Identity', value: s => { const n = DIVIDE[s.divide].names.map(squared); return `$${n[0]} + ${n[1]} = ${n[2]}$`; } },
      { label: 'Now', value: s => `$${s.first.toFixed(3)} + ${s.second.toFixed(3)} = ${num(s.first + s.second, 3)}$` }
    ],
    describe: s => `A right triangle with angle ${say(s.angle)} degrees and hypotenuse 1 inside a quarter circle. The squares on its legs have areas ${say(s.cos * s.cos, 3)} and ${say(s.sin * s.sin, 3)}, and the square on the hypotenuse has area 1. ${s.divide === 'one' ? '' : `After dividing every area the numbers are ${say(s.first, 3)}, ${say(s.second, 3)}, and ${say(s.total, 3)}.`}`,
    goals: {
      equal: { solution: { angle: 45 }, prompt: 'Make the two smaller squares equal.', goal: { state: 'angle', near: 45, tolerance: 0.6 } },
      quarter: { solution: { angle: 30 }, prompt: 'Find the angle for which $\\sin^2\\theta$ is one quarter.', goal: { state: 'angle', near: 30, tolerance: 0.6 } },
      'secant-four': { solution: { divide: 'cos', angle: 60 }, prompt: 'Divide by $\\cos^2\\theta$ and make $\\sec^2\\theta = 4$.', check: s => s.divide === 'cos' && near(s.angle, 60, 0.6) }
    },
    build(fig) {
      const O = [0, 0];
      const A = s => [s.cos, 0];
      const P = s => [s.cos, s.sin];
      /* The altitude cuts the large square into strips with the areas of the two small squares. */
      const foot = s => [s.cos * s.cos * s.cos, s.cos * s.cos * s.sin];
      const up = (p, s) => [p[0] - s.sin, p[1] + s.cos];
      fig.arc(O, 1, 0, PI / 2, { stroke: 'grid', width: 2.5, layer: 'back' });
      fig.polygon(s => [O, A(s), [s.cos, -s.cos], [0, -s.cos]], { hue: 'cobalt', fill: 'soft', stroke: 'hue', width: 2.5, key: true });
      fig.polygon(s => [A(s), [s.cos + s.sin, 0], [s.cos + s.sin, s.sin], P(s)], { hue: 'persimmon', fill: 'soft', stroke: 'hue', width: 2.5, key: true });
      fig.polygon(s => [O, foot(s), up(foot(s), s), up(O, s)], { hue: 'cobalt', fill: 'soft', stroke: 'hue', width: 2.5, key: true });
      fig.polygon(s => [foot(s), P(s), up(P(s), s), up(foot(s), s)], { hue: 'persimmon', fill: 'soft', stroke: 'hue', width: 2.5, key: true });
      fig.segment(A, foot, { stroke: 'ink', width: 1.75, dash: '4 6' });
      fig.polygon(s => [O, A(s), P(s)], { stroke: 'ink', fill: 'none', width: 3.5 });
      fig.angle(A, O, P, { r: 26, hue: 'ink', label: { tex: '\\theta', priority: 3 } });
      const name = i => s => squared(DIVIDE[s.divide].names[i]);
      fig.label(s => [s.cos / 2, -s.cos / 2], name(0), { prefer: 'c', hue: 'cobalt', show: s => s.cos > 0.34 });
      fig.label(s => [s.cos + s.sin / 2, s.sin / 2], name(1), { prefer: 'c', hue: 'persimmon', show: s => s.sin > 0.34 });
      fig.label(s => { const m = up([foot(s)[0] / 2, foot(s)[1] / 2], { sin: s.sin / 2, cos: s.cos / 2 }); return m; }, name(0), { prefer: 'c', hue: 'cobalt', size: 'sm', show: s => s.cos * s.cos > 0.38, optional: true });
      fig.label(s => { const f = foot(s); return up([(f[0] + s.cos) / 2, (f[1] + s.sin) / 2], { sin: s.sin / 2, cos: s.cos / 2 }); }, name(1), { prefer: 'c', hue: 'persimmon', size: 'sm', show: s => s.sin * s.sin > 0.38, optional: true });
      fig.segment(s => up(O, s), s => up(P(s), s), { stroke: 'none', label: { tex: s => `\\text{area } ${squared(DIVIDE[s.divide].names[2])}`, size: 'sm', priority: 3 } });
      fig.handle({ at: P, to: p => ({ angle: Math.atan2(p[1], Math.max(p[0], 0.001)) / DEG }), key: 'angle', snap: v => magnet(clamp(v, 5, 85), [30, 45, 60], 1.3, 1), step: 5, hue: 'ink', name: 'Point on the quarter circle', valueText: s => `${say(s.angle)} degrees` });
    }
  });

  /* ---------- Law of cosines and the ambiguous case ---------- */
  const SWING = { b: 4.5, angle: 35, base: -0.9, left: -3.9 };
  SWING.top = [SWING.left + SWING.b * Math.cos(SWING.angle * DEG), SWING.base + SWING.b * Math.sin(SWING.angle * DEG)];
  SWING.h = SWING.b * Math.sin(SWING.angle * DEG);
  W.register({
    id: 'trig.cosine-law',
    title: 'Open the angle',
    tags: ['trigonometry', 'geometry', 'triangles', 'trigonometry::law-sines-cosines'],
    params: {
      mode: { default: 'law', options: ['law', 'swing'], label: 'Picture' },
      gamma: { default: 60, min: 10, max: 170, step: 1, label: 'Angle C in degrees' },
      a: { default: 3, min: 1.5, max: 3.5, step: 0.5, label: 'Side a' },
      b: { default: 4, min: 2, max: 4.5, step: 0.5, label: 'Side b' },
      swing: { default: 2.1, min: 1.2, max: 5.2, step: 0.1, label: 'Side a in the ambiguous case' }
    },
    view: { x: [-4.7, 5], y: [-3.75, 3.9] }, equal: true, maxHeight: 440,
    derive(s) {
      const correction = -2 * s.a * s.b * Math.cos(s.gamma * DEG);
      const c2 = s.a * s.a + s.b * s.b + correction;
      const reach = s.swing * s.swing - SWING.h * SWING.h;
      const w = reach < 0 ? null : Math.sqrt(reach);
      const count = w === null && SWING.h - s.swing > 0.02 ? 0 : (w || 0) < 0.32 ? 1 : s.swing < SWING.b - 0.01 ? 2 : 1;
      return { correction, c2, c: Math.sqrt(c2), count, half: count ? (count === 1 && s.swing < SWING.b - 0.01 ? 0 : w) : null };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Picture', hideLabel: true, options: [{ value: 'law', label: 'Law of cosines' }, { value: 'swing', label: 'Two sides, one angle' }], animate: null },
      { type: 'slider', key: 'gamma', label: 'Angle $C$', format: v => `${say(v, 0)}°`, show: s => s.mode === 'law' }
    ],
    readout: [
      { label: '$c^2$', value: s => `$${num(s.a * s.a)} + ${num(s.b * s.b)} ${s.correction < 0 ? '-' : '+'} ${num(Math.abs(s.correction), 1)} = ${num(s.c2, 1)}$`, hue: 'persimmon', show: s => s.mode === 'law' },
      { label: '$c$', value: s => s.c.toFixed(2), show: s => s.mode === 'law' },
      { label: 'Side $a$', value: s => s.swing.toFixed(1), hue: 'cobalt', show: s => s.mode === 'swing' },
      { label: 'Height', value: () => `$b\\sin A = ${num(SWING.h)}$`, show: s => s.mode === 'swing' },
      { label: 'Triangles', value: s => say(s.count), show: s => s.mode === 'swing' }
    ],
    describe: s => (s.mode === 'law'
      ? `Sides a = ${say(s.a)} and b = ${say(s.b)} meet at an angle of ${say(s.gamma)} degrees. The third side is ${say(s.c)}. Its square is ${say(s.a * s.a + s.b * s.b)} ${s.correction < 0 ? 'minus' : 'plus'} ${say(Math.abs(s.correction), 1)}.`
      : `An angle of ${SWING.angle} degrees at A and a side b of ${say(SWING.b)} are fixed. A side of length ${say(s.swing)} swings from the top corner, which is ${say(SWING.h)} above the base. It makes ${s.count === 0 ? 'no triangle' : s.count === 1 ? 'one triangle' : 'two triangles'}.`),
    goals: {
      right: { solution: { mode: 'law', gamma: 90 }, prompt: 'Open the angle until the correction term disappears.', check: s => s.mode === 'law' && near(s.gamma, 90, 0.6) },
      obtuse: { solution: { mode: 'law', a: 3, b: 4, gamma: 120 }, prompt: 'With $a = 3$ and $b = 4$, make $c^2$ exceed $a^2 + b^2$ by 12.', check: s => s.mode === 'law' && near(s.a, 3, 0.01) && near(s.b, 4, 0.01) && near(s.correction, 12, 0.4) },
      two: { solution: { mode: 'swing', swing: 3.5 }, prompt: 'Choose the swinging side so that two triangles fit.', check: s => s.mode === 'swing' && s.count === 2 },
      touch: { solution: () => ({ mode: 'swing', swing: SWING.h }), prompt: 'Make the swinging side just touch the base.', check: s => s.mode === 'swing' && s.count === 1 && s.swing < 3 }
    },
    build(fig) {
      const law = s => s.mode === 'law';
      const swing = s => !law(s);
      const C = [-0.4, -0.2];
      const A = s => [C[0] + s.b, C[1]];
      const B = s => { const q = ray(s.gamma, s.a); return [C[0] + q[0], C[1] + q[1]]; };
      fig.arc(C, s => s.a, 0, PI, { stroke: 'grid', width: 2, dash: '5 6', layer: 'back', show: law });
      fig.polygon(s => [C, A(s), B(s)], { hue: 'cobalt', fill: 'soft', stroke: 'none', layer: 'fill', show: law, key: true });
      fig.segment(C, B, { hue: 'cobalt', width: 4.5, show: law, label: { tex: s => `a = ${num(s.a)}`, size: 'sm' } });
      fig.segment(A, C, { hue: 'cobalt', width: 4.5, show: law, label: { tex: s => `b = ${num(s.b)}`, prefer: 's', size: 'sm' } });
      fig.segment(B, A, { hue: 'persimmon', width: 5, show: law, label: { tex: s => `c = ${num(s.c)}`, size: 'sm' } });
      fig.angle(A, C, B, { hue: 'ink', r: 22, show: law, label: { tex: s => `${Math.round(s.gamma)}^\\circ`, priority: 3 } });

      /* Areas as bars: c squared against the sum of the other two squares. */
      const k = 0.142;
      const [x0, y1, y2, tall] = [-4.45, -2.1, -3.05, 0.62];
      const legs = s => s.a * s.a + s.b * s.b;
      fig.rect([x0, y1 - tall / 2], s => k * s.a * s.a, tall, { hue: 'cobalt', fill: 'soft', stroke: 'hue', width: 2, show: law, optional: true });
      fig.rect(s => [x0 + k * s.a * s.a, y1 - tall / 2], s => k * s.b * s.b, tall, { hue: 'cobalt', fill: 'soft', stroke: 'hue', width: 2, show: law, optional: true });
      fig.rect([x0, y2 - tall / 2], s => k * s.c2, tall, { hue: 'persimmon', fill: 'soft', stroke: 'hue', width: 2, show: law, optional: true });
      fig.label(s => [x0 + k * s.a * s.a / 2, y1], 'a^2', { prefer: 'c', pin: true, size: 'sm', hue: 'cobalt', show: s => law(s) && s.a > 1.8 });
      fig.label(s => [x0 + k * (s.a * s.a + s.b * s.b / 2), y1], 'b^2', { prefer: 'c', pin: true, size: 'sm', hue: 'cobalt', show: law });
      fig.label(s => [x0 + k * Math.min(s.c2, 8) / 2, y2], 'c^2', { prefer: 'c', pin: true, size: 'sm', hue: 'persimmon', show: s => law(s) && s.c2 > 4.5 });
      const lower = s => (s.correction < 0 ? y2 : y1);
      fig.measure(s => [x0 + k * Math.min(legs(s), s.c2), lower(s)], s => [x0 + k * Math.max(legs(s), s.c2), lower(s)], null, { offset: 0, stroke: 'ink', width: 2.25, show: s => law(s) && Math.abs(s.correction) > 1 });
      const change = s => (Math.abs(s.correction) < 0.3 ? '\\text{no correction}' : `-2ab\\cos C = ${num(s.correction, 1)}`);
      fig.label(s => [x0 + k * Math.max(legs(s), s.c2), lower(s)], change, { prefer: 'e', r: 9, size: 'sm', priority: 2, show: s => law(s) && s.correction < 0.3 });
      fig.label(s => [x0 + k * (legs(s) + s.c2) / 2, y1], change, { prefer: 'n', r: 9, size: 'sm', priority: 2, show: s => law(s) && s.correction >= 0.3 });

      /* Two sides and an angle outside them: the free side swings like a pendulum. */
      const T = SWING.top;
      const left = [SWING.left, SWING.base];
      const hit = side => s => [T[0] + side * (s.half || 0), SWING.base];
      fig.segment(left, [4.8, SWING.base], { stroke: 'ink', width: 2.5, show: swing });
      fig.polygon(s => [left, hit(1)(s), T], { hue: 'cobalt', fill: 'soft', stroke: 'none', layer: 'fill', show: s => swing(s) && s.count > 0 });
      fig.polygon(s => [left, hit(-1)(s), T], { hue: 'persimmon', fill: 0.28, stroke: 'none', layer: 'fill', show: s => swing(s) && s.count === 2 });
      fig.arc(T, s => s.swing, -PI, 0, { hue: 'cobalt', width: 2, dash: '5 6', show: swing });
      fig.segment(left, T, { stroke: 'ink', width: 4, show: swing, label: { tex: 'b', prefer: undefined } });
      fig.segment(T, [T[0], SWING.base], { stroke: 'muted', width: 2, dash: '4 6', show: s => swing(s) && Math.abs(s.swing - SWING.h) > 0.03 });
      fig.segment(T, hit(1), { hue: 'cobalt', width: 4.5, show: s => swing(s) && s.count > 0, label: { tex: 'a', prefer: undefined } });
      fig.segment(T, hit(-1), { hue: 'persimmon', width: 4.5, show: s => swing(s) && s.count === 2, label: { tex: 'a', hue: 'persimmon' } });
      [1, -1].forEach(side => fig.point(hit(side), { hue: side > 0 ? 'cobalt' : 'persimmon', r: 7, show: s => swing(s) && s.count > (side > 0 ? 0 : 1) }));
      fig.angle([4, SWING.base], left, T, { hue: 'ink', r: 32, show: swing, label: { tex: `${SWING.angle}^\\circ`, priority: 3 } });
      fig.segment(T, s => [T[0], T[1] - s.swing], { hue: 'cobalt', width: 2, show: swing });

      fig.handle({ at: A, to: p => ({ b: p[0] - C[0] }), key: 'b', snap: 0.5, step: 0.5, axis: 'x', hue: 'ink', name: 'Length of side b', show: law, valueText: s => say(s.b) });
      fig.handle({
        at: B,
        to(p) {
          const a = Math.atan2(Math.max(p[1] - C[1], 0.001), p[0] - C[0]) / DEG;
          return { gamma: magnet(clamp(a, 10, 170), [30, 45, 60, 90, 120, 135, 150], 1.6, 1), a: steps(clamp(Math.hypot(p[0] - C[0], p[1] - C[1]), 1.5, 3.5), 0.5) };
        },
        step: 0.25, hue: 'persimmon', name: 'Open the angle', show: law, valueText: s => `angle ${say(s.gamma)} degrees, side a ${say(s.a)}, side c ${say(s.c)}`
      });
      fig.handle({
        at: s => [T[0], T[1] - s.swing], to: p => ({ swing: T[1] - p[1] }), key: 'swing', snap: v => magnet(v, [SWING.h, SWING.b], 0.09, 0.1), step: 0.1, axis: 'y', hue: 'cobalt', name: 'Length of the swinging side', show: swing,
        valueText: s => `length ${say(s.swing)}, ${s.count} ${s.count === 1 ? 'triangle' : 'triangles'}`
      });
    }
  });

  /* ---------- Adding waves as arrows ---------- */
  W.register({
    id: 'trig.phasor-sum',
    title: 'Add waves as turning arrows',
    tags: ['trigonometry', 'waves', 'vectors', 'complex-numbers', 'trigonometry::trig-graphs-inverse'],
    params: {
      A1: { default: 1.2, min: 0.4, max: 1.2, step: 0.1, label: 'Amplitude of the first wave' },
      A2: { default: 1, min: 0.4, max: 1.2, step: 0.1, label: 'Amplitude of the second wave' },
      phi: { default: 70, min: -180, max: 180, step: 1, label: 'Phase difference in degrees' },
      t: { default: 0.5, min: 0, max: TAU, label: 'Time' }
    },
    view: w => (w < 480 ? { x: [-2.75, 2.75], y: [-4.75, 2.55] } : { x: [-5.5, 7.1], y: [-2.65, 2.65] }), equal: true, maxHeight: 460,
    derive(s) {
      const p = s.phi * DEG;
      const [x, y] = [s.A1 + s.A2 * Math.cos(p), s.A2 * Math.sin(p)];
      return { R: Math.hypot(x, y), lead: Math.hypot(x, y) < 1e-6 ? 0 : Math.atan2(y, x) / DEG };
    },
    controls: [
      { type: 'slider', key: 'phi', label: 'Phase difference', format: v => `${say(v, 0)}°` },
      { type: 'play', key: 't', label: 'Turn', loop: true, duration: 6000 }
    ],
    readout: [
      { label: 'Amplitudes', value: s => `${say(s.A1, 1)} and ${say(s.A2, 1)}` },
      { label: 'Amplitude of the sum', value: s => s.R.toFixed(2) }
    ],
    describe: s => `Two arrows of lengths ${say(s.A1)} and ${say(s.A2)}, placed tip to tail, turn together with a phase difference of ${say(s.phi)} degrees. Their heights draw two waves. The arrow from start to end has length ${say(s.R)}, which is the amplitude of the sum.`,
    goals: {
      cancel: { solution: s => ({ A2: s.A1, phi: 180 }), prompt: 'Make the two waves cancel.', goal: { state: 'R', near: 0, tolerance: 0.06 } },
      align: { solution: { phi: 0 }, prompt: 'Make the sum as tall as possible for these two waves.', check: s => near(s.R, s.A1 + s.A2, 0.004) },
      equal: { solution: s => ({ A2: s.A1, phi: 120 }), prompt: 'Make the sum exactly as tall as each of the two waves.', check: s => near(s.A1, s.A2, 0.03) && near(s.R, s.A1, 0.05) }
    },
    build(fig) {
      const HUB = () => (fig.narrow ? [0, 0] : [-2.9, 0]);
      /* The time axis is a little shorter on a phone. */
      const plot = () => (fig.narrow ? { x: -2.55, y: -3.65, k: 0.42, m: 0.81 } : { x: 0.4, y: 0, k: 1, m: 1 });
      const a1 = s => s.t;
      const a2 = s => s.t + s.phi * DEG;
      const P = s => [HUB()[0] + s.A1 * Math.cos(a1(s)), HUB()[1] + s.A1 * Math.sin(a1(s))];
      const S = s => { const p = P(s); return [p[0] + s.A2 * Math.cos(a2(s)), p[1] + s.A2 * Math.sin(a2(s))]; };
      const one = (x, s) => s.A1 * Math.sin(x);
      const two = (x, s) => s.A2 * Math.sin(x + s.phi * DEG);
      const both = (x, s) => one(x, s) + two(x, s);
      const at = f => (x, s) => { const q = plot(); return [q.x + q.m * x, q.y + q.k * f(x, s)]; };
      fig.custom(ctx => {
        const q = plot();
        const [o, e] = [ctx.px([q.x, q.y]), ctx.px([q.x + q.m * TAU + 0.1, q.y])];
        const up = 2.45 * q.k * ctx.unit;
        return ctx.el('path', { d: `M${o[0]} ${o[1]}H${e[0]}M${o[0]} ${o[1] - up}V${o[1] + up}`, stroke: 'muted', width: 1.75 });
      }, { layer: 'grid', static: true });
      fig.circle(HUB, s => s.R, { stroke: 'grid', width: 2, layer: 'back' });
      fig.parametric(at(one), [0, TAU], { hue: 'cobalt', width: 2.25 });
      fig.parametric(at(two), [0, TAU], { hue: 'persimmon', width: 2.25 });
      fig.parametric(at(both), [0, TAU], { stroke: 'ink', width: 4, key: true });
      const now = f => s => at(f)(s.t, s);
      fig.segment(s => [plot().x + plot().m * s.t, plot().y - 2.45 * plot().k], s => [plot().x + plot().m * s.t, plot().y + 2.45 * plot().k], { stroke: 'muted', width: 1.75, dash: '3 6', layer: 'grid' });
      fig.segment(S, now(both), { stroke: 'ink', width: 1.75, dash: '4 6', show: () => !fig.narrow });
      fig.dots(s => [[one, 'cobalt'], [two, 'persimmon'], [both, 'ink']].map(([f, hue]) => { const q = now(f)(s); return { x: q[0], y: q[1], hue }; }), { r: 6, stroke: 'paper', width: 1.75 });
      fig.vector(HUB, S, { hue: 'ink', width: 5, label: { tex: '\\text{sum}', size: 'sm', priority: 1, optional: true }, labelAt: 0.5, show: s => s.R > 0.08 });
      fig.vector(HUB, P, { hue: 'cobalt', width: 4 });
      fig.vector(P, S, { hue: 'persimmon', width: 4 });
      fig.point(HUB, { r: 5 });
      fig.handle({
        at: P, to(p, s) { const h = HUB(); return { A1: steps((p[0] - h[0]) * Math.cos(a1(s)) + (p[1] - h[1]) * Math.sin(a1(s)), 0.1) }; },
        key: 'A1', step: 0.1, hue: 'cobalt', name: 'First arrow', valueText: s => `length ${say(s.A1)}, sum ${say(s.R)}`
      });
      fig.handle({
        at: S,
        to(p, s) {
          const q = P(s);
          const turn = mod(Math.atan2(p[1] - q[1], p[0] - q[0]) / DEG - s.t / DEG + 180, 360) - 180;
          const phi = magnet(turn, [-180, -120, -90, -60, 0, 60, 90, 120, 180], 4, 1);
          return { A2: steps(clamp(Math.hypot(p[0] - q[0], p[1] - q[1]), 0.4, 1.2), 0.1), phi };
        },
        step: 0.1, hue: 'persimmon', name: 'Second arrow', valueText: s => `length ${say(s.A2)}, phase difference ${say(s.phi)} degrees, sum ${say(s.R)}`
      });
    }
  });

  /* ---------- Sine and cosine of a sum ---------- */
  W.register({
    id: 'trig.sum-angle',
    title: 'Two angles in one rectangle',
    tags: ['trigonometry', 'identities', 'proof', 'geometry', 'trigonometry::trig-identities'],
    params: {
      alpha: { default: 35, min: 10, max: 60, step: 1, label: 'Angle alpha in degrees' },
      beta: { default: 40, min: 10, max: 60, step: 1, label: 'Angle beta in degrees' },
      show: { default: 'sine', options: ['sine', 'cosine'], label: 'Formula' },
      ask: { default: false, label: 'Show question marks in place of the two colored pieces' }
    },
    view: w => (w < 480 ? { x: [-0.32, 1.42], y: [-0.3, 1.14] } : { x: [-0.6, 1.5], y: [-0.24, 1.14] }), equal: true, maxHeight: 440,
    derive(s) {
      const [a, b] = [s.alpha * DEG, s.beta * DEG];
      const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
      return { sum: s.alpha + s.beta, qx: ca * cb, qy: sa * cb, px: ca * cb - sa * sb, py: sa * cb + ca * sb, up: ca * sb, back: sa * sb };
    },
    controls: [{ type: 'segmented', key: 'show', label: 'Formula', hideLabel: true, options: [{ value: 'sine', label: '$\\sin(\\alpha + \\beta)$' }, { value: 'cosine', label: '$\\cos(\\alpha + \\beta)$' }], animate: null }],
    readout: [
      { label: 'Formula', value: s => (s.show === 'sine' ? '$\\sin\\alpha\\cos\\beta + \\cos\\alpha\\sin\\beta$' : '$\\cos\\alpha\\cos\\beta - \\sin\\alpha\\sin\\beta$'), show: s => !s.ask },
      { label: 'Now', value: s => (s.show === 'sine' ? `$${s.qy.toFixed(3)} + ${s.up.toFixed(3)} = ${s.py.toFixed(3)}$` : `$${s.qx.toFixed(3)} - ${s.back.toFixed(3)} = ${num(s.px, 3)}$`) }
    ],
    describe: s => `A segment of length 1 at ${say(s.sum)} degrees, built from the angles ${say(s.alpha)} and ${say(s.beta)}. Its height is ${say(s.qy, 3)} plus ${say(s.up, 3)}, which is ${say(s.py, 3)}. Its width is ${say(s.qx, 3)} minus ${say(s.back, 3)}, which is ${say(s.px, 3)}.`,
    goals: {
      right: { solution: { alpha: 50, beta: 40 }, prompt: 'Make the two angles add up to 90 degrees, so that the width vanishes.', goal: { state: 'sum', near: 90, tolerance: 0.5 } },
      double: { solution: s => (s.alpha <= 45 ? { beta: s.alpha } : { alpha: 30, beta: 30 }), prompt: 'Make the angles equal to see the double-angle formula.', check: s => near(s.alpha, s.beta, 0.5) },
      'seventy-five': { solution: { alpha: 45, beta: 30 }, prompt: 'Build 75 degrees from 45 degrees and 30 degrees.', check: s => near(s.alpha, 45, 0.5) && near(s.beta, 30, 0.5) }
    },
    build(fig) {
      const O = [0, 0];
      const Q = s => [s.qx, s.qy];
      const P = s => [s.px, s.py];
      const K = s => [s.qx, s.py];
      const E = s => [s.qx, 0];
      const sine = s => s.show === 'sine';
      const cosine = s => !sine(s);
      fig.polygon(s => [O, E(s), K(s), [0, s.py]], { fill: 'none', stroke: 'grid', width: 2, layer: 'back' });
      fig.polygon(s => [O, E(s), Q(s)], { hue: 'cobalt', fill: 'soft', stroke: 'none', layer: 'fill', key: true });
      fig.polygon(s => [Q(s), K(s), P(s)], { hue: 'persimmon', fill: 'soft', stroke: 'none', layer: 'fill', key: true });
      fig.segment(O, Q, { stroke: 'ink', width: 2.75, label: { tex: '\\cos\\beta', size: 'sm', priority: 2 }, labelSide: 'right', labelAt: 0.6 });
      fig.segment(Q, P, { stroke: 'ink', width: 2.75, label: { tex: '\\sin\\beta', size: 'sm', priority: 2 }, labelSide: 'right', labelAt: 0.42 });
      fig.segment(O, P, { stroke: 'ink', width: 4.5, label: { tex: '1', prefer: undefined, priority: 2 } });
      fig.angle(O, Q, P, { hue: 'ink', r: 16 });
      fig.angle([1, 0], O, Q, { hue: 'cobalt', r: 46, label: { tex: '\\alpha', priority: 4 } });
      fig.angle(Q, O, P, { hue: 'persimmon', r: 38, label: { tex: '\\beta', priority: 4 } });
      /* The angle alpha returns at Q because its sides are perpendicular to the first pair. */
      fig.angle(K, Q, P, { hue: 'cobalt', r: 34, label: { tex: '\\alpha', priority: 3 } });

      const part = (from, to, hue, tex, prefer, show, labelAt = 0.5) => fig.segment(from, to, { hue, width: 7, show, labelAt, label: { tex: s => (s.ask ? '?' : tex), size: 'sm', prefer, priority: 3, r: 10 } });
      part(E, Q, 'cobalt', '\\sin\\alpha\\cos\\beta', 'e', sine);
      part(Q, K, 'persimmon', '\\cos\\alpha\\sin\\beta', 'e', sine);
      part(E, O, 'cobalt', '\\cos\\alpha\\cos\\beta', 's', cosine, 0.14);
      part(P, K, 'persimmon', '\\sin\\alpha\\sin\\beta', 'n', cosine);
      fig.segment(P, s => [s.px, 0], { stroke: 'ink', width: 2, dash: '5 6' });
      fig.segment(P, s => [s.px, 0], { stroke: 'ink', width: 5, show: sine });
      fig.segment(s => [s.px, 0], O, { stroke: 'ink', width: 5, show: s => cosine(s) && s.px > 0.01, layer: 'front' });

      const wide = show => s => show(s) && !fig.narrow;
      fig.brace(O, s => [0, s.py], '\\sin(\\alpha + \\beta)', { show: wide(sine) });
      fig.brace(s => [s.px, 0], O, '\\cos(\\alpha + \\beta)', { offset: 9, show: s => wide(cosine)(s) && s.px > 0.3 });
      const text = s => `alpha ${say(s.alpha)}, beta ${say(s.beta)}, sum ${say(s.sum)} degrees`;
      const snap = [15, 30, 45, 60];
      fig.handle({ at: Q, to: (p, s) => ({ alpha: clamp(Math.atan2(Math.max(p[1], 0.001), Math.max(p[0], 0.001)) / DEG, 10, Math.min(60, 90 - s.beta)) }), key: 'alpha', snap: v => magnet(v, snap, 1.2, 1), step: 5, hue: 'cobalt', name: 'Angle alpha', valueText: text });
      fig.handle({ at: P, to: (p, s) => ({ beta: clamp(Math.atan2(Math.max(p[1], 0.001), p[0]) / DEG - s.alpha, 10, Math.min(60, 90 - s.alpha)) }), key: 'beta', snap: v => magnet(v, snap, 1.2, 1), step: 5, hue: 'persimmon', name: 'Angle beta', valueText: text });
    }
  });

  /* ---------- Radians: wrap radius lengths around the circle ---------- */
  W.register({
    id: 'trig.radian-wrap',
    title: 'Wrap the radius around the circle',
    tags: ['trigonometry', 'radians', 'circles', 'geometry', 'trigonometry::angle-measure-radians'],
    params: {
      theta: { default: 2.4, min: 0, max: TAU, label: 'Angle in radians' },
      r: { default: 2, min: 1, max: 2.5, step: 0.25, label: 'Radius' },
      showArea: { default: true, label: 'Shade the sector' },
      unit: { default: 'rad', options: ['rad', 'deg'], label: 'Unit of the marked angle' },
      ask: { default: false, label: 'Leave the lengths out of the spoken description' }
    },
    view: { x: [-3.35, 3.35], y: [-3, 3] }, equal: true, maxHeight: 440,
    derive: s => ({ arc: s.r * s.theta, area: s.r * s.r * s.theta / 2, degrees: s.theta / DEG, radii: Math.floor(s.theta + 1e-9) }),
    controls: [
      { type: 'slider', key: 'r', label: 'Radius $r$' },
      { type: 'play', key: 'theta', label: 'Wrap', duration: 7000 }
    ],
    readout: [
      { label: 'Angle', value: s => `$${near(s.theta, TAU, 0.003) ? '2\\pi' : near(s.theta, PI, 0.003) ? '\\pi' : num(s.theta)} = ${num(s.degrees, 1)}^\\circ$` },
      { label: 'Arc', value: s => `$r\\theta = ${num(s.arc)}$`, hue: 'cobalt' },
      { label: 'Sector', value: s => `$\\tfrac{1}{2}r^2\\theta = ${num(s.area)}$`, show: s => s.showArea }
    ],
    describe: s => (s.ask ? `An arc on a circle of radius ${say(s.r)}, marked off in pieces as long as the radius. The angle is ${s.unit === 'deg' ? `${say(s.degrees, 1)} degrees` : `${say(s.theta)} ${near(s.theta, 1) ? 'radian' : 'radians'}`}.` : `An arc on a circle of radius ${say(s.r)}, marked off in pieces as long as the radius. The angle is ${say(s.theta)} radians, or ${say(s.degrees, 1)} degrees. The arc has length ${say(s.arc)} and the sector has area ${say(s.area)}. A full turn takes about 6.28 radius lengths for every circle.`),
    goals: {
      one: { solution: { theta: 1 }, prompt: 'Make the arc exactly as long as the radius.', goal: { state: 'theta', near: 1, tolerance: 0.04 } },
      half: { solution: { theta: PI }, prompt: 'Wrap half the circle.', goal: { state: 'theta', near: PI, tolerance: 0.05 } },
      area: { solution: { theta: 2 }, prompt: 'Make the sector area equal to $r^2$.', goal: { state: 'theta', near: 2, tolerance: 0.04 } },
      full: { solution: { theta: TAU }, prompt: 'Wrap the whole circle and count the radius lengths.', goal: { state: 'theta', between: [6.2, TAU] } }
    },
    build(fig) {
      const O = [0, 0];
      const at = (a, r) => [r * Math.cos(a), r * Math.sin(a)];
      fig.arc(O, s => s.r, 0, s => s.theta, { hue: 'cobalt', close: 'sector', fill: 'soft', stroke: 'none', layer: 'fill', show: s => s.showArea });
      fig.circle(O, s => s.r, { stroke: 'grid', width: 9 });
      range(7, i => fig.arc(O, s => s.r, i, s => clamp(s.theta, i, i + 1), { hue: i % 2 ? 'marigold' : 'cobalt', width: 9, show: s => s.theta > i + 0.002, key: true }));
      range(7, i => fig.segment(s => at(i, s.r - 0.17), s => at(i, s.r + 0.17), { stroke: 'ink', width: 2.25, show: s => s.theta >= i - 0.002 }));
      range(6, i => i + 1).forEach(i => fig.label(s => at(i, s.r + 0.17), String(i), { prefer: i, r: 5, show: s => s.theta >= i - 0.002, priority: 2 }));
      fig.segment(O, s => at(s.theta, s.r), { stroke: 'ink', width: 3 });
      /* The measuring stick: one radius, in the color of the first piece. */
      fig.segment(O, s => [s.r, 0], { hue: 'cobalt', width: 9, label: { tex: 'r', prefer: 's', priority: 3 } });
      fig.angle([1, 0], O, s => at(Math.max(s.theta, 0.001), 1), { hue: 'ink', r: 24, reflex: true, square: false, show: s => s.theta < TAU - 0.02 && s.theta > 0.15, label: { tex: s => (s.unit === 'deg' ? `${num(s.degrees, 1)}^\\circ` : num(s.theta)), priority: 3 } });
      fig.label([0, 0], '2\\pi \\approx 6.28', { prefer: 'n', r: 18, show: s => s.theta > TAU - 0.02 });
      fig.handle({
        at: s => at(s.theta, s.r),
        to(p, s) { const a = mod(Math.atan2(p[1], p[0]), TAU); return { theta: Math.abs(a - s.theta) > PI ? (s.theta > PI ? TAU : 0) : a }; },
        key: 'theta', snap: v => magnet(v, [0, 1, 2, 3, PI, 4, 5, 6, TAU], 0.045, 0.01), step: 0.1, hue: 'ink', name: 'End of the arc', valueText: s => `${say(s.theta)} radians, arc length ${say(s.arc)}`
      });
    }
  });

  /* ---------- Equations as a line across a wave ---------- */
  const WAVES = {
    sin: { f: Math.sin, tex: '\\sin x', period: TAU, base: c => (Math.abs(c) > 1 + 1e-9 ? [] : [Math.asin(clamp(c, -1, 1)), PI - Math.asin(clamp(c, -1, 1))]) },
    cos: { f: Math.cos, tex: '\\cos x', period: TAU, base: c => (Math.abs(c) > 1 + 1e-9 ? [] : [Math.acos(clamp(c, -1, 1)), -Math.acos(clamp(c, -1, 1))]) },
    tan: { f: x => (Math.abs(Math.cos(x)) < 1e-3 ? NaN : Math.tan(x)), tex: '\\tan x', period: PI, base: c => [Math.atan(c)] }
  };
  /* Every solution in [a, b], with the family it belongs to. */
  function solveWave(fn, c, a, b) {
    const { period, base } = WAVES[fn];
    const out = [];
    base(c).forEach((x0, family) => {
      for (let k = Math.ceil((a - x0) / period - 1e-9); x0 + k * period <= b + 1e-9; k++) {
        const x = x0 + k * period;
        if (!out.some(q => near(q.x, x, 1e-6))) out.push({ x, family });
      }
    });
    return out.sort((p, q) => p.x - q.x);
  }
  const HALF_ROOTS = [-Math.sqrt(3) / 2, -Math.SQRT1_2, Math.SQRT1_2, Math.sqrt(3) / 2];
  const levelTex = c => { const i = HALF_ROOTS.findIndex(v => near(v, c, 1e-4)); return i < 0 ? num(c) : ['-\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}'][i]; };
  W.register({
    id: 'trig.equation-lines',
    title: 'A level line across a wave',
    tags: ['trigonometry', 'equations', 'graphs', 'trigonometry::trig-equations'],
    params: {
      fn: { default: 'sin', options: Object.keys(WAVES), label: 'Function' },
      c: { default: -0.5, min: -1.5, max: 1.5, step: 0.05, label: 'Level c' },
      lo: { default: 0, min: 0, max: TAU, label: 'Left end of the interval' },
      hi: { default: TAU, min: PI / 2, max: 4 * PI, label: 'Right end of the interval' },
      only: { default: false, label: 'Draw the wave only inside the interval' }
    },
    view: { x: [-1.3, 4 * PI + 0.5], y: [-2.05, 2.05] }, height: 320,
    derive(s) {
      const list = solveWave(s.fn, s.c, s.lo, Math.max(s.hi, s.lo));
      return { count: list.length, solutions: list.map(q => q.x) };
    },
    controls: [{ type: 'segmented', key: 'fn', label: 'Function', hideLabel: true, options: Object.keys(WAVES).map(value => ({ value, label: `$${WAVES[value].tex}$` })), animate: null }],
    readout: [
      { label: 'Equation', value: s => `$${WAVES[s.fn].tex} = ${levelTex(s.c)}$` },
      { label: 'In the interval', value: s => `${s.count} ${s.count === 1 ? 'solution' : 'solutions'}` },
      {
        label: 'All solutions',
        show: s => !s.only,
        value(s) {
          const base = solveWave(s.fn, s.c, 0, WAVES[s.fn].period - 1e-6);
          if (!base.length) return 'none';
          return `$x = ${base.map(q => `${near(q.x, 0) ? '' : `${piTex(q.x)} + `}${s.fn === 'tan' ? '' : '2'}\\pi k`).join(',\\ ')}$`;
        }
      }
    ],
    describe: s => `The graph of ${s.fn} x and a horizontal line at height ${say(s.c)}. On the interval from ${say(s.lo)} to ${say(s.hi)} they meet ${s.count} ${s.count === 1 ? 'time' : 'times'}${s.count ? `, at x = ${s.solutions.map(x => say(x)).join(', ')}` : ''}. ${s.only ? 'The wave is drawn only on this interval.' : `The pattern repeats every ${s.fn === 'tan' ? 'half turn' : 'full turn'}.`}`,
    goals: {
      none: { solution: s => (s.fn === 'tan' ? { fn: 'sin', c: 1.25 } : { c: s.c < 0 ? -1.25 : 1.25 }), prompt: 'Raise or lower the line until the equation has no solution.', check: s => s.fn !== 'tan' && Math.abs(s.c) > 1.001 },
      four: { solution: s => { const ends = range(24, i => (i + 1) * PI / 6).filter(hi => hi >= PI / 2 && solveWave(s.fn, s.c, s.lo, Math.max(hi, s.lo)).length === 4); return ends.length ? { hi: ends[Math.floor(ends.length / 2)] } : { fn: 'sin', c: 0.5, lo: 0, hi: 4 * PI }; }, prompt: 'Widen the interval until it holds exactly four solutions.', goal: { state: 'count', near: 4, tolerance: 0 } },
      half: { solution: { fn: 'sin', c: 0.5 }, prompt: 'Set up the equation $\\sin x = \\frac{1}{2}$.', check: s => s.fn === 'sin' && near(s.c, 0.5, 0.004) },
      crest: { solution: s => Object.assign({ c: 1 }, s.fn === 'tan' ? { fn: 'sin' } : null), prompt: 'Place the line so that it only touches the wave.', check: s => s.fn !== 'tan' && near(Math.abs(s.c), 1, 0.004) }
    },
    build(fig) {
      const HUES = ['cobalt', 'persimmon'];
      const inside = (s, x) => x >= s.lo - 1e-6 && x <= s.hi + 1e-6;
      const all = s => solveWave(s.fn, s.c, 0, 4 * PI).filter(q => !s.only || inside(s, q.x));
      fig.grid();
      fig.axes({ pi: true, step: [PI, 1] });
      fig.area((x, s) => 2.4, -2.4, s => [s.lo, s.hi], { hue: 'cobalt', fill: 0.09, layer: 'back' });
      fig.curve((x, s) => (s.only && !inside(s, x) ? NaN : WAVES[s.fn].f(x)), { stroke: 'muted', width: 3.25, key: true, samples: 400 });
      fig.line(s => [0, s.c], s => [1, s.c], { stroke: 'ink', width: 2.5 });
      fig.custom(ctx => all(ctx.state).filter(q => inside(ctx.state, q.x)).map(q => { const [a, b] = [ctx.px([q.x, 0]), ctx.px([q.x, ctx.state.c])]; return ctx.el('path', { d: `M${a[0]} ${a[1]}V${b[1]}`, hue: HUES[q.family], stroke: 'hue', width: 2, dash: '4 5' }); }));
      fig.dots(s => all(s).map(q => ({ x: q.x, y: s.c, hue: HUES[q.family], fill: inside(s, q.x) ? 'solid' : 'paper' })), { r: 7, stroke: 'hue', width: 2.75 });
      /* The first two solutions are named, each on the side of the wave that is free. */
      const found = (s, i) => all(s).filter(q => inside(s, q.x))[i];
      const rising = (s, x) => WAVES[s.fn].f(x + 0.05) > WAVES[s.fn].f(x - 0.05);
      const side = i => s => {
        const q = found(s, i);
        const up = !!q && rising(s, q.x);
        if (s.c < 0) return up ? 'se' : 'sw';
        return !up ? 'ne' : s.c >= 0.25 ? 'se' : 'nw';
      };
      [0, 1].forEach(i => aim(fig, s => { const q = found(s, i); return q ? [q.x, s.c] : [NaN, NaN]; }, s => { const q = found(s, i); return q ? piTex(q.x) : ''; }, ['ne', 'nw', 'se', 'sw'], side(i), {
        hue: s => { const q = found(s, i); return HUES[q ? q.family : 0]; }, r: 10, priority: 3
      }));
      /* The distance between two solutions of one family is the period. */
      const pair = s => { const list = all(s).filter(q => q.family === 0); return list.length > 1 ? list : null; };
      const yy = s => (s.c >= 0 ? -1.62 : 1.62);
      fig.measure(s => { const p = pair(s); return p ? [p[1].x, yy(s)] : [0, 0]; }, s => { const p = pair(s); return p ? [p[0].x, yy(s)] : [0, 0]; }, s => (s.fn === 'tan' ? '\\pi' : '2\\pi'), { offset: 0, hue: 'cobalt', show: s => !!pair(s) });
      fig.handle({ at: s => [-0.75, s.c], to: p => ({ c: p[1] }), key: 'c', snap: v => magnet(v, HALF_ROOTS, 0.022, 0.05), step: 0.05, axis: 'y', hue: 'ink', name: 'Height of the line', valueText: s => `${say(s.c)}, ${s.count} solutions in the interval` });
      fig.handle({ at: s => [s.hi, 0], to: p => ({ hi: Math.max(p[0], PI / 2) }), key: 'hi', snap: PI / 6, step: PI / 6, axis: 'x', hue: 'cobalt', name: 'Right end of the interval', valueText: s => `${say(s.hi / PI)} pi, ${s.count} solutions` });
    }
  });


  /* ---------- Plots inside a pixel stage ----------
     World units are pixels with y pointing up. A board maps its own x and y ranges, which may follow the state. */
  const pixelStage = (wide, narrow) => ({ view: w => ({ x: [0, w], y: [0, w < 480 ? Math.min(w * 1.18, narrow) : wide] }), equal: true, pad: 0, minHeight: 100, maxHeight: 900 });
  function board(fig, o) {
    const map = s => {
      const [l, b, r, t] = o.box(fig.width, fig.height, fig.narrow);
      const pad = Object.assign({ l: 14, r: 14, t: 14, b: 14 }, o.pad);
      const [x0, x1] = o.x(s);
      const [y0, y1] = o.y(s);
      const sx = (r - l - pad.l - pad.r) / (x1 - x0);
      const sy = (t - b - pad.t - pad.b) / (y1 - y0);
      return { l, b, r, t, sx, sy, x: [x0, x1], y: [y0, y1], X: x => l + pad.l + (x - x0) * sx, Y: y => b + pad.b + (y - y0) * sy };
    };
    const at = p => s => { const m = map(s); const q = typeof p === 'function' ? p(s) : p; return [m.X(q[0]), m.Y(q[1])]; };
    const inv = (p, s) => { const m = map(s); return [m.x[0] + (p[0] - m.X(m.x[0])) / m.sx, m.y[0] + (p[1] - m.Y(m.y[0])) / m.sy]; };
    /* Grid, axes, and numbers. `xs` and `ys` list the grid values as [value, text]; `at` is where the axes cross. */
    function frame(a) {
      fig.custom(ctx => {
        const s = ctx.state;
        const m = map(s);
        const X = v => ctx.px([m.X(v), 0])[0];
        const Y = v => ctx.px([0, m.Y(v)])[1];
        const [l, t] = ctx.px([m.l, m.t]);
        const [r, b] = ctx.px([m.r, m.b]);
        const inX = q => q > l + 6 && q < r - 6;
        const inY = q => q > t + 6 && q < b - 6;
        const [ox, oy] = a.at(s);
        const [ax, ay] = [X(ox), Y(oy)];
        const xs = a.xs(s).map(v => [X(v[0]), v[1]]).filter(v => inX(v[0]));
        const ys = a.ys(s).map(v => [Y(v[0]), v[1]]).filter(v => inY(v[0]));
        const line = list => list.map(q => `M${q.map(v => v.toFixed(1)).join(' ')}`).join('');
        const strong = xs.map(v => `M${v[0].toFixed(1)} ${t}V${b}`).join('') + ys.filter(v => v[1] !== undefined).map(v => `M${l} ${v[0].toFixed(1)}H${r}`).join('');
        const faint = ys.filter(v => v[1] === undefined).map(v => `M${l} ${v[0].toFixed(1)}H${r}`).join('');
        const nodes = [
          ctx.el('path', { d: strong, stroke: 'grid', width: 1.25, opacity: 0.55 }), faint && ctx.el('path', { d: faint, stroke: 'grid', width: 1, opacity: 0.35 }),
          ctx.el('rect', { x: l + 0.75, y: t + 0.75, width: r - l - 1.5, height: b - t - 1.5, rx: 14, stroke: 'grid' }),
          ctx.el('path', { d: line([[a.zero ? ax : l, ay]]) + `H${r - 6}m-6 -4.5l6 4.5l-6 4.5` + line([[ax, b]]) + `V${t + 6}m-4.5 6l4.5 -6l4.5 6`, stroke: 'muted', width: 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
        ];
        const texts = [];
        let last = -Infinity;
        xs.forEach(([q, text]) => { if (text && Math.abs(q - ax) > 3 && q < r - 18 && q - last > 16) { texts.push([q, ay + 17, 'middle', text]); last = q; } });
        let edge = Infinity;
        ys.slice().sort((p, q) => q[0] - p[0]).forEach(([q, text]) => { if (text && (a.zero || Math.abs(q - ay) > 3) && q > t + 20 && edge - q > 17) { const right = a.split && q > ay; texts.push([right ? ax + 8 : ax - 8, q + 4.5, right ? 'start' : 'end', text]); edge = q; } });
        texts.forEach(v => nodes.push(ctx.el('text', { class: 'mf-tick', x: v[0].toFixed(1), y: v[1].toFixed(1), 'text-anchor': v[2], text: v[3] })));
        ctx.marks = [];
        for (let q = a.zero ? ax : l; q < r; q += 9) ctx.marks.push([q, ay]);
        for (let q = t; q < b; q += 9) ctx.marks.push([ax, q]);
        texts.forEach(v => { const w = v[3].length * 7.4; const from = v[2] === 'end' ? v[0] - w : v[2] === 'start' ? v[0] : v[0] - w / 2; for (let q = from; q <= from + w; q += 7) ctx.marks.push([q, v[1] - 5]); });
        return nodes.filter(Boolean);
      }, { layer: 'grid' });
      if (a.title) fig.label(s => { const m = map(s); return [m.r - 12, m.t - 9]; }, a.title, { text: true, size: 'sm', prefer: 'sw', r: 0, pin: true, priority: 6 });
    }
    return { map, at, inv, frame };
  }

  /* ---------- Floor, ceiling, rounding, and a parking bill ---------- */
  const STEP_KINDS = {
    floor: { label: 'Floor', name: 'floor', f: Math.floor, from: k => k, closed: [true, false], tex: x => `\\lfloor ${x} \\rfloor` },
    ceil: { label: 'Ceiling', name: 'ceiling', f: x => -Math.floor(-x), from: k => k - 1, closed: [false, true], tex: x => `\\lceil ${x} \\rceil` },
    round: { label: 'Round', name: 'nearest whole number', f: x => Math.floor(x + 0.5), from: k => k - 0.5, closed: [true, false], tex: x => `\\operatorname{round}(${x})` },
    bill: { label: 'Parking bill', name: 'bill', f: x => -Math.floor(-x), from: k => k - 1, closed: [false, true], tex: x => `\\lceil ${x} \\rceil` }
  };
  const money = v => (near(v, Math.round(v), 5e-3) ? say(Math.round(v)) : say(v, 2));
  W.register(Object.assign(pixelStage(400, 380), {
    id: 'functions.steps',
    title: 'Functions that jump in steps',
    tags: ['functions', 'floor', 'ceiling', 'rounding', 'piecewise', 'step functions'],
    params: {
      kind: { default: 'floor', options: Object.keys(STEP_KINDS), label: 'Function' },
      x: { default: 1.6, min: -3, max: 5, step: 0.1, label: 'Input x, or hours parked' },
      fee: { default: 3, min: 1, max: 5, step: 0.5, label: 'Fee for each started hour, in USD' }
    },
    derive(s) {
      const bill = s.kind === 'bill';
      const q = Math.round((bill ? Math.max(0, s.x) : s.x) * 1e6) / 1e6;
      const count = STEP_KINDS[s.kind].f(q) + 0;
      const scale = bill ? s.fee : 1;
      return { q, count, scale, out: count * scale, exact: q * scale, shift: count - q };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Function', hideLabel: true, options: Object.keys(STEP_KINDS).map(k => ({ value: k, label: STEP_KINDS[k].label })), animate: null },
      { type: 'slider', key: 'fee', label: 'Fee per started hour', unit: ' USD', show: s => s.kind === 'bill' }
    ],
    readout: [
      { label: 'Value', value: s => `$${STEP_KINDS[s.kind].tex(num(s.q))} = ${num(s.count)}$`, hue: 'cobalt', show: s => s.kind !== 'bill' },
      { label: 'Moved by', value: s => `$${s.shift > 0.005 ? '+' : ''}${num(s.shift)}$`, hue: 'persimmon', show: s => s.kind !== 'bill' },
      { label: 'Hours', value: s => say(s.q), show: s => s.kind === 'bill' },
      { label: 'Bill', value: s => `${say(s.count)} × ${money(s.fee)} = ${money(s.out)} USD`, hue: 'cobalt', show: s => s.kind === 'bill' },
      { label: 'Added by rounding up', value: s => `${money(s.out - s.exact)} USD`, hue: 'persimmon', show: s => s.kind === 'bill' }
    ],
    describe(s) {
      if (s.kind === 'bill') return `A parking bill as a step graph: ${money(s.fee)} USD for each started hour. A stay of ${say(s.q)} hours costs ${say(s.count)} hourly fees, or ${money(s.out)} USD. Each step is open at its left end and closed at its right end, so a stay of exactly ${say(Math.max(1, s.count))} ${Math.max(1, s.count) === 1 ? 'hour' : 'hours'} still costs ${money(Math.max(1, s.count) * s.fee)} USD.`;
      const kind = { floor: 'the floor function, the greatest whole number that is at most x', ceil: 'the ceiling function, the least whole number that is at least x', round: 'rounding to the nearest whole number, with halves rounded up' }[s.kind];
      return `Steps of ${kind}. The input ${say(s.q)} goes to ${say(s.count)}, a move of ${say(s.shift)}. Each step is ${STEP_KINDS[s.kind].closed[0] ? 'closed at its left end and open at its right end' : 'open at its left end and closed at its right end'}. A dashed line shows y = x.`;
    },
    goals: {
      whole: { prompt: 'Find an input that this function leaves unchanged.', check: s => near(s.count, s.q), solution: s => ({ x: Math.round(s.q) }) },
      negative: { prompt: 'Find an input that is not whole and has floor $-2$.', check: s => s.kind === 'floor' && s.count === -2 && !near(s.q, -2), solution: { kind: 'floor', x: -1.6 } },
      bill: { prompt: 'Open the parking bill and find the longest stay that costs four hourly fees.', check: s => s.kind === 'bill' && near(s.q, 4), solution: { kind: 'bill', x: 4 } }
    },
    build(fig) {
      const bill = s => s.kind === 'bill';
      const view = fig.follow(s => (bill(s) ? [-0.75, 5.5, -5.6, 27] : [-3.5, 5.5, -5.4, 6.4]), 'glide');
      const B = board(fig, { box: (w, h) => [0, 0, w, h], x: () => view().slice(0, 2), y: () => view().slice(2) });
      /* Numbers sit left of the axis above zero and right of it below, where no step runs. */
      B.frame({
        at: () => [0, 0], split: true,
        xs: () => range(10, i => [i - 4, String(i - 4).replace('-', '−')]),
        ys: s => (bill(s) ? range(6, i => [5 * i, String(5 * i)]) : range(11, i => [i - 4, String(i - 4).replace('-', '−')]))
      });
      const corner = side => s => { const m = B.map(s); return side ? [m.X(0), m.t - 8] : [m.r - 10, m.Y(0)]; };
      fig.label(corner(0), s => (bill(s) ? '\\text{hours}' : 'x'), { prefer: 'nw', r: 6, priority: 4 });
      fig.label(corner(1), s => (bill(s) ? '\\text{USD}' : 'y'), { prefer: 'se', r: 8, priority: 4 });
      const scale = fig.follow(s => s.scale, 'glide');
      fig.segment(s => B.at([bill(s) ? 0 : view()[0], (bill(s) ? 0 : view()[0]) * scale()])(s), s => B.at([view()[1], view()[1] * scale()])(s), { stroke: 'muted', width: 2, dash: '6 6' });
      /* Treads with a filled dot where the end belongs to the step and an open one where it does not. */
      fig.custom(ctx => {
        const s = ctx.state;
        const kind = STEP_KINDS[s.kind];
        const [x0, x1] = view();
        const low = bill(s) ? 0 : x0;
        const m = B.map(s);
        const spotAt = (x, k) => ctx.px([m.X(x), m.Y(k * scale())]);
        const nodes = [];
        const dots = [];
        ctx.marks = [];
        for (let k = -6; k <= 8; k++) {
          const ends = [kind.from(k), kind.from(k) + 1];
          const a = Math.max(ends[0], low);
          const b = Math.min(ends[1], x1);
          if (b - a < 0.02) continue;
          const [p, q] = [spotAt(a, k), spotAt(b, k)];
          nodes.push(ctx.el('path', { d: `M${p.map(v => v.toFixed(2)).join(' ')}L${q.map(v => v.toFixed(2)).join(' ')}`, hue: 'cobalt', stroke: 'hue', width: k === s.count ? 7 : 4.5, 'stroke-linecap': 'butt' }));
          for (let t = p[0]; t < q[0]; t += 8) ctx.marks.push([t, p[1]]);
          ends.forEach((x, i) => { if (x >= low && x <= x1) dots.push([spotAt(x, k), kind.closed[i]]); });
        }
        if (bill(s)) dots.push([spotAt(0, 0), true]);
        dots.forEach(([p, full]) => nodes.push(ctx.el('circle', { cx: p[0].toFixed(2), cy: p[1].toFixed(2), r: 5.5, hue: 'cobalt', fill: full ? 'solid' : 'paper', stroke: 'hue', width: 2.5 })));
        return nodes;
      });
      const input = s => B.at([s.q, s.q * scale()])(s);
      const track = s => [B.at([s.q, 0])(s)[0], 25];
      const output = s => B.at([s.q, s.count * scale()])(s);
      fig.segment(track, s => (s.count > s.q ? output(s) : input(s)), { stroke: 'ink', width: 1.75, dash: '3 5' });
      fig.vector(input, output, { hue: 'persimmon', width: 4, head: 9, show: s => Math.abs(s.shift) > 0.05 });
      fig.point(input, { hue: 'ink', r: 4.5, show: s => Math.abs(s.shift) > 0.05 });
      fig.point(output, { hue: 'persimmon', r: 6.5, key: true, label: { tex: s => (bill(s) ? `${num(s.out)}\\text{ USD}` : num(s.count)), hue: 'persimmon', prefer: s => (s.shift > 0 && s.q > 0 ? 'n' : 'se'), priority: 3 } });
      fig.handle({
        at: track, to: (p, s) => ({ x: B.inv(p, s)[0] }), key: 'x', snap: 0.1, step: 0.1, axis: 'x', hue: 'ink', name: 'Input', label: { tex: s => (bill(s) ? `${num(s.q)}\\text{ h}` : `x = ${num(s.q)}`), prefer: s => (s.q > 3 || (s.q < 0 && s.q > -2) ? 'w' : 'e') },
        valueText: s => (bill(s) ? `${say(s.q)} hours, ${money(s.out)} USD` : `input ${say(s.q)}, output ${say(s.count)}`)
      });
    }
  }));

  /* ---------- One data set on an ordinary and a logarithmic axis ---------- */
  const TERMS = 8;
  const grouped = v => (Number(v) >= 1000 ? String(v).replace(/\B(?=(\d{3})+$)/g, ' ') : String(v));
  W.register(Object.assign(pixelStage(330, 392), {
    id: 'functions.log-scale',
    title: 'Equal ratios, equal steps',
    tags: ['functions', 'logarithms', 'exponentials', 'log scale', 'precalculus::exponentials-logarithms', 'algebra-advanced::exponents-logarithms'],
    params: {
      kind: { default: 'multiply', options: ['multiply', 'add'], label: 'Change from one value to the next' },
      ratio: { default: 1.5, min: 1.1, max: 4, step: 0.01, label: 'Factor between neighbors' },
      gap: { default: 5, min: 1, max: 20, step: 0.5, label: 'Difference between neighbors' }
    },
    derive(s) {
      const values = range(TERMS, n => (s.kind === 'multiply' ? Math.pow(s.ratio, n) : 1 + s.gap * n));
      return { values, last: values[TERMS - 1], two: s.ratio * s.ratio, jump: Math.log10(s.ratio) };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Each step', options: [{ value: 'multiply', label: 'Multiplies' }, { value: 'add', label: 'Adds' }], animate: 'glide' },
      { type: 'slider', key: 'ratio', label: 'Factor $r$', hue: 'persimmon', show: s => s.kind === 'multiply' },
      { type: 'slider', key: 'gap', label: 'Difference $d$', hue: 'persimmon', show: s => s.kind === 'add' }
    ],
    readout: [
      { label: 'Log step', value: s => `$\\log_{10} ${num(s.ratio)} = ${num(s.jump, 3)}$`, hue: 'persimmon', show: s => s.kind === 'multiply' },
      { label: 'Two steps multiply by', value: s => say(s.two), show: s => s.kind === 'multiply' },
      { label: 'Values', value: s => `${s.values.slice(0, 3).map(v => say(v)).join(', ')}, …`, show: s => s.kind === 'add' },
      { label: 'Last value', value: s => grouped(say(s.last < 1000 ? s.last : Math.round(s.last))), hue: 'cobalt' }
    ],
    describe: s => `Eight values that start at 1, drawn twice: on an ordinary axis and on a logarithmic axis, where each power of ten takes the same height. ${s.kind === 'multiply'
      ? `Each value is ${say(s.ratio)} times the one before. The steps grow on the ordinary axis. On the logarithmic axis every step has the height ${say(s.jump, 3)}, so the points lie on a straight line.`
      : `Each value is ${say(s.gap)} more than the one before. The points lie on a straight line on the ordinary axis. On the logarithmic axis the steps shrink and the line bends.`} The last value is ${say(s.last, s.last < 100 ? 2 : 0)}.`,
    goals: {
      tenfold: { prompt: 'Find the factor for which two steps multiply the value by 10.', check: s => s.kind === 'multiply' && near(s.two, 10, 0.07), solution: { kind: 'multiply', ratio: 3.16 } },
      hundred: { prompt: 'Use equal ratios to bring the last value to 100, give or take 4.', check: s => s.kind === 'multiply' && near(s.last, 100, 4), solution: { kind: 'multiply', ratio: 1.93 } },
      bent: { prompt: 'Change the rule so that the points form a straight line on the ordinary axis.', check: s => s.kind === 'add', solution: { kind: 'add' } }
    },
    build(fig) {
      const heights = fig.follow(s => s.values, 'glide');
      const top = fig.follow(s => Math.log(s.last * 1.12), 'glide');
      const box = side => (w, h, narrow) => (narrow ? (side ? [0, 0, w, h / 2 - 5] : [0, h / 2 + 5, w, h]) : (side ? [w / 2 + 6, 0, w, h] : [0, 0, w / 2 - 6, h]));
      const pad = { l: 80, r: 50, t: 34, b: 28 };
      const plain = board(fig, { box: box(0), pad, x: () => [0, TERMS - 1], y: () => [0, Math.exp(top())] });
      const logs = board(fig, { box: box(1), pad, x: () => [0, TERMS - 1], y: () => [0, 5] });
      const xs = () => range(TERMS, n => [n, String(n)]);
      plain.frame({
        at: () => [-0.35, 0], xs, zero: true, title: 'Ordinary axis',
        ys: s => { const m = plain.map(s); const step = root.MathFig.niceStep(44 / m.sy); return range(12, i => [i * step, step < 1 ? (i * step).toFixed(1) : grouped(Math.round(i * step))]).filter(v => v[0] <= m.y[1]); }
      });
      logs.frame({
        at: () => [-0.35, 0], xs, zero: true, title: 'Logarithmic axis',
        ys: () => [].concat(...range(6, k => [[k, grouped(Math.pow(10, k))]].concat(k < 5 && !fig.narrow ? range(8, i => [k + Math.log10(i + 2)]) : [])))
      });
      const panels = [[plain, v => v], [logs, v => Math.log10(Math.max(v, 1))]];
      panels.forEach(([B, f], side) => {
        const spotAt = n => s => B.at([n, f(heights()[n])])(s);
        /* Runs and rises between neighbors: the rises show the step on each axis. */
        range(TERMS - 1, n => n + 1).forEach(n => {
          const foot = s => B.at([n, f(heights()[n - 1])])(s);
          fig.segment(spotAt(n - 1), foot, { stroke: 'muted', width: 1.75 });
          fig.segment(foot, spotAt(n), { hue: 'persimmon', width: 6 });
        });
        fig.polyline(s => range(TERMS, n => spotAt(n)(s)), { hue: 'cobalt', stroke: 'hue', width: 2.25, dash: '1 6' });
        fig.dots(s => range(TERMS, n => { const p = spotAt(n)(s); return { x: p[0], y: p[1], r: 5.5, hue: 'cobalt' }; }), { key: side === 1 });
        const middle = n => s => B.at([n, (f(heights()[n - 1]) + f(heights()[n])) / 2])(s);
        const named = s => (s.kind === 'multiply' ? `\\times ${num(s.ratio)}` : `+${num(s.gap)}`);
        fig.label(middle(TERMS - 1), named, { hue: 'persimmon', prefer: side ? 'se' : 'e', r: side ? 12 : 9, priority: 3, size: 'sm' });
        fig.label(middle(4), named, { hue: 'persimmon', prefer: 'se', r: 9, optional: true, size: 'sm', show: s => !fig.narrow && spotAt(4)(s)[1] - spotAt(3)(s)[1] > 9 });
      });
      const last = s => logs.at([TERMS - 1, Math.log10(Math.max(heights()[TERMS - 1], 1))])(s);
      const reach = (p, s) => Math.pow(10, logs.inv(p, s)[1]);
      fig.handle({ at: last, to: (p, s) => ({ ratio: Math.pow(reach(p, s), 1 / (TERMS - 1)) }), key: 'ratio', snap: 0.01, step: 0.02, hue: 'cobalt', name: 'Last value', show: s => s.kind === 'multiply', valueText: s => `factor ${say(s.ratio)}, last value ${say(s.last)}` });
      fig.handle({ at: last, to: (p, s) => ({ gap: (reach(p, s) - 1) / (TERMS - 1) }), key: 'gap', snap: 0.5, step: 0.5, hue: 'cobalt', name: 'Last value with equal differences', show: s => s.kind === 'add', valueText: s => `difference ${say(s.gap)}, last value ${say(s.last)}` });
    }
  }));

})(typeof window !== 'undefined' ? window : globalThis);
