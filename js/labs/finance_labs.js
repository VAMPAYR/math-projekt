/* 3D labs for quantitative finance: an option price over price and time, a surface of volatility, descent on a loss surface,
   and the risk of a mix of assets. See docs/widget-sdk.md section 4. Every lab is a model with made-up numbers.
   Models are plain functions, exported on _math for the tests. */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const R = String.raw;

  /* ---------- Vectors ---------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => { const n = norm(a); return n > 0 ? scale(a, 1 / n) : [0, 0, 1]; };
  const apply = (M, v) => M.map(row => dot(row, v));
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const round = (x, step) => Number((Math.round(x / step) * step).toFixed(6));
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  /* ---------- Numbers in text ---------- */
  const digits = (x, d = 2) => (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d);
  const tidy = (x, d = 2) => digits(x, d).replace('-', '\u2212');
  const percent = (x, d = 0) => `${tidy(100 * x, d)}%`;
  function memo(f, size = 40) {
    const cache = new Map();
    return (...args) => {
      const key = args.join('|');
      if (!cache.has(key)) { if (cache.size >= size) cache.clear(); cache.set(key, f(...args)); }
      return cache.get(key);
    };
  }
  /* A small repeatable generator, so the same seed always gives the same cloud. */
  function random(seed) {
    let a = seed;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /* ---------- A knob that rides on a surface z = f(x, y) ---------- */
  /* Walks along at(t) from near to far and returns the first point where gap changes sign. A line of sight that misses
     the surface gives its closest approach, so a knob stops at the visible edge and stays under the pointer. */
  function firstMeeting(at, gap, near, far, n = 160) {
    const value = t => gap(at(t));
    const step = (far - near) / n;
    let a = near;
    let ga = value(a);
    let best = [Math.abs(ga), a];
    for (let i = 1; i <= n; i++) {
      let b = near + step * i;
      const gb = value(b);
      if (ga > 0 !== gb > 0) {
        for (let k = 0; k < 50; k++) { const m = (a + b) / 2; if (value(m) > 0 === ga > 0) a = m; else b = m; }
        return at((a + b) / 2);
      }
      if (Math.abs(gb) < best[0]) best = [Math.abs(gb), b];
      a = b;
      ga = gb;
    }
    let [lo, hi] = [Math.max(near, best[1] - step), Math.min(far, best[1] + step)];
    for (let k = 0; k < 40; k++) { const [p, q] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3]; if (Math.abs(value(p)) < Math.abs(value(q))) hi = q; else lo = p; }
    return at((lo + hi) / 2);
  }
  /* The point of z = f(x, y) on the line of sight from `eye` through `target`, or null when the line misses the whole box. */
  function hitSurface(eye, target, f, [x0, x1], [y0, y1]) {
    const dir = unit(sub(target, eye));
    let near = 0;
    let far = Infinity;
    [[eye[0], dir[0], x0, x1], [eye[1], dir[1], y0, y1]].forEach(([o, d, lo, hi]) => {
      if (Math.abs(d) < 1e-12) { if (o < lo || o > hi) far = -1; return; }
      const [a, b] = [(lo - o) / d, (hi - o) / d];
      near = Math.max(near, Math.min(a, b));
      far = Math.min(far, Math.max(a, b));
    });
    if (!(far > near) || !Number.isFinite(far)) return null;
    return firstMeeting(t => add(eye, scale(dir, t)), p => p[2] - f(p[0], p[1]), near, far);
  }
  function rideSurface(kit, lab, o) {
    const at = s => { const [x, y] = o.xy(s); return [x, y, o.f(x, y, s)]; };
    return kit.handle(Object.assign({}, o, {
      at,
      plane: s => ({ point: at(s), normal: [0, 0, 1] }),
      to(p, s, via) {
        const q = via === 'keys' ? p : hitSurface(lab.eye, p, (x, y) => o.f(x, y, s), o.x, o.y);
        return q ? o.move([clamp(q[0], ...o.x), clamp(q[1], ...o.y)], s) : {};
      }
    }));
  }

  /* A standing sheet between the floor and the curve top(u, s), with its two sides and its foot. A strip fills it correctly for
     every curve; a polygon of the kit has to be convex. */
  function sheet(kit, top, o) {
    kit.parametric((u, v, s) => { const p = top(u, s); return [p[0], p[1], v * (Math.abs(p[2]) < 0.002 ? 0.002 : p[2])]; }, Object.assign({ u: [0, 1], v: [0, 1], segments: [100, 1], tone: 'bright', shadow: false, occlude: false }, o));
    if (o.sides !== false) kit.polyline(s => { const [a, b] = [top(0, s), top(1, s)]; return [a, [a[0], a[1], 0], [b[0], b[1], 0], b]; }, { hue: o.hue, tone: 'edge', width: 2.2, show: o.show });
  }

  /* ================= An option over price and time =================
     The Black-Scholes value V(S, tau) of a European option with strike 100, where tau is the time to the end.
     Delta = dV/dS, Gamma = d2V/dS2, and Theta = -dV/dtau, the change per year as time passes. */
  const STRIKE = 100;
  const SPOT = [50, 150];
  const LIFE = [0, 2];
  const bell = x => Math.exp(-x * x / 2) / Math.sqrt(TAU);
  /* The share of a normal law below x. */
  function below(x) {
    const z = Math.abs(x) / Math.SQRT2;
    let tail;
    if (z > 26) tail = 0;
    else if (z < 2.2) {
      let term = z;
      let sum = z;
      for (let n = 1; n < 80; n++) { term *= -z * z / n; sum += term / (2 * n + 1); }
      tail = 0.5 - sum / Math.sqrt(Math.PI);
    } else {
      let rest = 0;
      for (let k = 60; k > 0; k--) rest = k / 2 / (z + rest);
      tail = Math.exp(-z * z) / Math.sqrt(Math.PI) / (z + rest) / 2;
    }
    return x < 0 ? tail : 1 - tail;
  }
  function option(kind, S, tau, vol, r) {
    const side = kind === 'put' ? -1 : 1;
    const bond = STRIKE * Math.exp(-r * tau);
    const spread = vol * Math.sqrt(tau);
    if (!(spread > 1e-9)) {
      const inside = side * (S - bond) > 0;
      const share = Math.abs(S - bond) < 1e-9 ? 0.5 : inside ? 1 : 0;
      return { price: Math.max(0, side * (S - bond)), delta: side * share, gamma: 0, theta: -side * share * r * bond };
    }
    const d1 = (Math.log(S / STRIKE) + (r + vol * vol / 2) * tau) / spread;
    const d2 = d1 - spread;
    return {
      price: side * (S * below(side * d1) - bond * below(side * d2)), delta: side * below(side * d1), gamma: bell(d1) / (S * spread),
      theta: -S * bell(d1) * vol / (2 * Math.sqrt(tau)) - side * r * bond * below(side * d2)
    };
  }
  /* The heights 0 to TALL stand for these ranges. Values outside a range are cut off at its ends. */
  const TALL = 2.1;
  const SHOWN = {
    price: { name: 'value', tex: 'V', ends: () => [0, 60] },
    delta: { name: 'slope Delta', tex: R`\Delta`, ends: s => (s.kind === 'put' ? [-1, 0] : [0, 1]) },
    gamma: { name: 'bend Gamma', tex: R`\Gamma`, ends: () => [0, 0.06] },
    theta: { name: 'time decay Theta', tex: R`\Theta`, ends: () => [-30, 10] }
  };
  const wideX = S => (S - 100) / 20;                     /* 50 to 150 becomes -2.5 to 2.5 */
  const spotAt = x => 100 + 20 * x;
  const deepY = tau => 2 * (tau - 1);                    /* 0 to 2 years becomes -2 to 2, so the end of the option lies in front */
  const lifeAt = y => 1 + y / 2;
  const BOX = { x: [-2.5, 2.5], y: [-2, 2] };
  /* Close to the end, Gamma and Theta have no smooth limit. Their surfaces start a little before it. */
  const soon = (show, tau) => (show === 'price' ? tau : Math.max(tau, 0.015));
  function heightOf(s, S, tau, show = s.show) {
    const [lo, hi] = SHOWN[show].ends(s);
    const v = option(s.kind, S, soon(show, tau), s.vol, s.rate)[show];
    return TALL * clamp((v - lo) / (hi - lo), 0, 1);
  }
  const usualOption = { kind: 'call', vol: 0.25, rate: 0.04 };
  const optionSurface = {
    id: 'lab.option-surface',
    kind: '3d',
    title: 'An option over price and time',
    tags: ['finance', 'options', 'black-scholes', 'delta', 'gamma', 'theta', 'quant-stochastic::ito-diffusion-black-scholes', 'quant-stochastic::binomial-risk-neutral-pricing'],
    params: {
      spot: { default: 112, min: 50, max: 150, step: 1, label: 'Share price' },
      tau: { default: 1.1, min: 0, max: 2, step: 0.01, label: 'Years to the end' },
      cut: { default: 'price', options: ['price', 'time'], label: 'Direction of the slice' },
      show: { default: 'price', options: Object.keys(SHOWN), label: 'Height of the surface' },
      kind: { default: 'call', options: ['call', 'put'], label: 'Option' },
      vol: { default: 0.25, min: 0.1, max: 0.6, step: 0.01, label: 'Volatility' },
      rate: { default: 0.04, min: 0, max: 0.1, step: 0.01, label: 'Yearly interest rate' }
    },
    derive(s) {
      const v = option(s.kind, s.spot, s.tau, s.vol, s.rate);
      return { price: v.price, delta: v.delta, gamma: v.gamma, theta: v.theta, z: heightOf(s, s.spot, s.tau), now: Math.max(0, (s.kind === 'put' ? -1 : 1) * (s.spot - STRIKE)) };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Option', hideLabel: true, options: [{ value: 'call', label: 'Call' }, { value: 'put', label: 'Put' }], animate: null },
      { type: 'segmented', key: 'cut', label: 'Slice along', options: [{ value: 'price', label: 'Price' }, { value: 'time', label: 'Time' }], animate: null },
      { type: 'segmented', key: 'show', label: 'Height', options: [{ value: 'price', label: '$V$' }, { value: 'delta', label: R`$\Delta$` }, { value: 'gamma', label: R`$\Gamma$` }, { value: 'theta', label: R`$\Theta$` }], animate: null },
      { type: 'play', key: 'tau', id: 'pass', label: 'Let time pass', from: 2, to: 0, duration: 7000 },
      { type: 'slider', key: 'vol', label: R`Volatility $\sigma$`, format: v => tidy(v), animate: null }
    ],
    readout: [
      { label: 'Value $V$', hue: 'cobalt', value: s => tidy(s.price) },
      { label: R`$\Delta$, per 1 of price`, hue: 'persimmon', value: s => tidy(s.delta, 3) },
      { label: R`$\Gamma$, bend`, value: s => tidy(s.gamma, 4) },
      { label: R`$\Theta$, per year`, hue: 'teal', value: s => tidy(s.theta, 1) }
    ],
    describe: s => `A surface over the share price, from left to right, and the time to the end, from front to back. Its height is the ${SHOWN[s.show].name} of a European ${s.kind} with strike 100 in the Black-Scholes model, with volatility ${tidy(s.vol)} and interest rate ${percent(s.rate)}. The front edge is the end of the option${s.show === 'price' ? ', where the value is the payoff with its corner at the strike' : ''}. The knob stands at price ${tidy(s.spot, 0)} with ${tidy(s.tau)} years to go. There the value is ${tidy(s.price)}. ${s.cut === 'price' ? `The slice along the price has slope Delta ${tidy(s.delta, 3)} and bend Gamma ${tidy(s.gamma, 4)}.` : `The slice along time falls toward the front at the rate Theta ${tidy(s.theta, 1)} per year.`} The model assumes one constant volatility and no jumps. Real prices keep neither rule exactly.`,
    goals: {
      half: { prompt: R`Stand on the call at least half a year before the end, where one more unit of price adds one half: $\Delta=0.5$.`, check: s => s.kind === 'call' && s.tau >= 0.5 && Math.abs(s.delta - 0.5) < 0.015, solution: s => { const q = Object.assign({}, s, s.tau >= 0.5 ? {} : { tau: 1 }); const spot = Math.round(STRIKE * Math.exp(-(q.rate + q.vol * q.vol / 2) * q.tau)); return spot >= 50 && Math.abs(option('call', spot, q.tau, q.vol, q.rate).delta - 0.5) < 0.014 ? { kind: 'call', tau: q.tau, spot } : Object.assign({}, usualOption, { tau: 1, spot: 93 }); } },
      bend: { prompt: R`Find the place where the surface bends the most: a $\Gamma$ above $0.06$.`, check: s => s.gamma > 0.06, solution: { spot: 100, tau: 0.04, vol: 0.2 } },
      decay: { prompt: R`Find a place where waiting costs more than 25 per year: $\Theta<-25$.`, check: s => s.theta < -25, solution: { spot: 100, tau: 0.04, vol: 0.4 } },
      gain: { prompt: R`Find a European put that gains value while time passes: $\Theta>1$.`, check: s => s.kind === 'put' && s.theta > 1, solution: { kind: 'put', spot: 55, tau: 1, vol: 0.2, rate: 0.04 } }
    },
    camera: { position: [-3.4, -7, 3.9], narrow: [-4.8, -5.4, 5], fov: 26, target: [0, 0, 0.8], frame: [[-2.9, -2.4, -0.2], [2.9, -2.4, -0.2], [2.9, 2.1, 0], [-2.7, 2.1, 0], [-2.5, 2, 1.6], [2.5, 2, 2.2], [2.5, -2, 2.1]], presets: { side: null, front: { label: 'End', name: 'Face the end of the option', from: [0, -1, 0.12] }, across: { label: 'Time', name: 'Look along the price axis', from: [1, 0, 0.15] } } },
    floor: { z: 0, step: 1, reach: 5, range: 3 },
    build({ kit, lab }) {
      const deps = ['kind', 'show', 'vol', 'rate'];
      const f = (x, y, s) => heightOf(s, spotAt(x), clamp(lifeAt(y), 0, 2));
      /* Rows crowd toward the end, where the surface changes fast. The part in front of the slice is thin glass, so the cut face shows. */
      kit.parametric((u, v, s) => { const tau = 2 * v * v; const S = mix(...SPOT, u); return [wideX(S), deepY(tau), heightOf(s, S, tau)]; }, { u: [0, 1], v: [0, 1], segments: [120, 48], hue: 'cobalt', opacity: 0.92, deps, clip: s => (s.cut === 'price' ? { normal: [0, 1, 0], offset: deepY(s.tau) } : { normal: [1, 0, 0], offset: wideX(s.spot) }) });
      kit.parametric((u, v, s) => { const tau = 2 * v * v; const S = mix(...SPOT, u); return [wideX(S), deepY(tau), heightOf(s, S, tau)]; }, { u: [0, 1], v: [0, 1], segments: [120, 48], hue: 'cobalt', opacity: 0.16, shadow: false, occlude: false, deps, clip: s => (s.cut === 'price' ? { normal: [0, -1, 0], offset: -deepY(s.tau) } : { normal: [-1, 0, 0], offset: -wideX(s.spot) }) });
      const along = (s, tau, n = 100) => range(n + 1, i => { const S = mix(...SPOT, i / n); return [wideX(S), deepY(tau), heightOf(s, S, tau) + 0.008]; });
      const back = (s, S, n = 80) => range(n + 1, i => { const tau = 2 * (i / n) ** 2; return [wideX(S), deepY(tau), heightOf(s, S, tau) + 0.008]; });
      range(4, i => 0.5 * (i + 1)).forEach(tau => kit.polyline(s => along(s, tau), { hue: 'cobalt', tone: 'edge', width: 1.1, deps }));
      range(9, i => 60 + 10 * i).forEach(S => kit.polyline(s => back(s, S), { hue: 'cobalt', tone: 'edge', width: 1.1, deps }));
      kit.polyline(s => along(s, 0), { hue: 'ink', width: 3.4, deps });
      /* The slice through the knob, and its tangent when the height is the value. */
      const [byPrice, byTime] = [s => s.cut === 'price', s => s.cut === 'time'];
      sheet(kit, (u, s) => { const S = mix(...SPOT, u); return [wideX(S), deepY(s.tau), heightOf(s, S, s.tau)]; }, { hue: 'persimmon', opacity: 0.6, show: byPrice });
      kit.polyline(s => along(s, s.tau), { hue: 'persimmon', width: 4, show: byPrice, key: true });
      sheet(kit, (u, s) => [wideX(s.spot), deepY(2 * u * u), heightOf(s, s.spot, 2 * u * u)], { hue: 'teal', opacity: 0.6, show: byTime });
      kit.polyline(s => back(s, s.spot), { hue: 'teal', width: 4, show: byTime, key: true });
      const lift = TALL / 60;
      const touch = s => { const [dx, dy] = byPrice(s) ? [1, 0] : [0, 1]; const slope = byPrice(s) ? s.delta * lift * 20 : clamp(-s.theta, -400, 400) * lift / 2; const k = 1.15 / Math.hypot(1, slope); return [-1, 1].map(q => [wideX(s.spot) + q * k * dx - 0.03 * dy, deepY(s.tau) + q * k * dy - 0.03 * dx, s.z + q * k * slope]); };
      kit.segments(s => [touch(s)], { hue: 'ink', width: 3.6, show: s => s.show === 'price' && s.tau > 0.01 });
      /* The caption stands on the side where the surface falls away from it. */
      [['call', 'nw'], ['put', 'ne']].forEach(([kind, prefer]) => kit.label(s => touch(s)[1], s => (byPrice(s) ? R`\text{slope }\Delta` : R`\text{slope }{-\Theta}`), { hue: 'ink', small: true, prefer, gap: 9, priority: 3, show: s => s.kind === kind && s.show === 'price' && s.tau > 0.01, occlude: false }));
      kit.segments(s => [[[wideX(s.spot), deepY(s.tau), 0], [wideX(s.spot), deepY(s.tau), s.z]]], { hue: 'ink', width: 1.8, dash: [0.08, 0.06] });
      /* Scales on the floor. */
      kit.polyline([[-2.5, -2, 0], [2.5, -2, 0], [2.5, 2, 0], [-2.5, 2, 0]], { closed: true, hue: 'muted', width: 1.6 });
      [50, 100, 150].forEach(S => kit.label([wideX(S), -2.12, 0], S === 100 ? 'K=100' : String(S), { hue: 'muted', small: true, prefer: S === 100 ? 'se' : 's', gap: S === 100 ? 8 : 5, priority: 1, occlude: false }));
      kit.label([-1.25, -2.12, 0], 'S', { hue: 'ink', prefer: 's', gap: 6, priority: 2, occlude: false });
      [1, 2].forEach(tau => kit.label([-2.6, deepY(tau), 0], tau === 1 ? R`\tau=1` : '2', { hue: 'muted', small: true, prefer: 'w', gap: 5, priority: 1, occlude: false }));
      rideSurface(kit, lab, {
        f, x: BOX.x, y: BOX.y, xy: s => [wideX(s.spot), deepY(s.tau)],
        move: ([x, y]) => ({ spot: clamp(Math.round(spotAt(x)), 50, 150), tau: clamp(round(lifeAt(y), 0.01), 0, 2) }),
        step: 0.1, hue: 'marigold', label: 'Price and time', value: s => `price ${tidy(s.spot, 0)}, ${tidy(s.tau)} years to the end, value ${tidy(s.price)}`
      });
      return {};
    },
    view: { x: [-3.1, 3.1], y: [-2.55, 2.75] },
    fallback(fig) {
      const inside = (x, y) => Math.abs(x) <= 2.5 && Math.abs(y) <= 2;
      const f = (x, y, s) => (inside(x, y) ? heightOf(s, spotAt(x), clamp(lifeAt(y), 0, 2)) : NaN);
      fig.heat((x, y, s) => (inside(x, y) ? f(x, y, s) / TALL : NaN), { hue: 'cobalt', opacity: 0.5, range: [0, 1] });
      fig.contour(f, range(9, i => TALL * (i + 1) / 10), { hue: 'cobalt', width: 1.2, opacity: 0.7 });
      fig.polygon([[-2.5, -2], [2.5, -2], [2.5, 2], [-2.5, 2]], { hue: 'muted', fill: false, stroke: 'muted', width: 1.6 });
      /* The slice, turned into the page: its height above the line of the slice. */
      const [byPrice, byTime] = [s => s.cut === 'price', s => s.cut === 'time'];
      fig.polygon(s => { const y = deepY(s.tau); return [[-2.5, y]].concat(range(81, i => { const x = mix(-2.5, 2.5, i / 80); return [x, y + 0.42 * f(x, y, s)]; }), [[2.5, y]]); }, { hue: 'persimmon', fill: 0.4, stroke: 'hue', width: 2.4, show: byPrice });
      fig.polygon(s => { const x = wideX(s.spot); return [[x, -2]].concat(range(81, i => { const y = mix(-2, 2, (i / 80) ** 2); return [x + 0.42 * f(x, y, s), y]; }), [[x, 2]]); }, { hue: 'teal', fill: 0.4, stroke: 'hue', width: 2.4, show: byTime });
      [50, 100, 150].forEach(S => fig.label([wideX(S), -2], S === 100 ? 'S=100' : String(S), { hue: 'muted', size: 'sm', prefer: 's', r: 6 }));
      [0, 1, 2].forEach(tau => fig.label([-2.5, deepY(tau)], tau === 1 ? R`\tau=1` : String(tau), { hue: 'muted', size: 'sm', prefer: 'w', r: 6 }));
      fig.handle({ at: s => [wideX(s.spot), deepY(s.tau)], to: q => ({ spot: clamp(Math.round(spotAt(q[0])), 50, 150), tau: clamp(round(lifeAt(q[1]), 0.01), 0, 2) }), step: 0.1, hue: 'marigold', name: 'Price and time', valueText: s => `price ${tidy(s.spot, 0)}, ${tidy(s.tau)} years, value ${tidy(s.price)}` });
    }
  };

  /* ================= A surface of implied volatility =================
     k = ln(K / F) is the log-strike and T the maturity in years. Total variance is w = vol^2 T. The surface uses
     w = (theta / 2) (1 + rho phi k + sqrt((phi k + rho)^2 + 1 - rho^2)), with theta = T vol(T)^2 at the money and phi = eta / sqrt(theta).
     Prices without free money need two rules. Across maturities, w must not fall as T grows. Within one maturity, the implied
     density of ln(S / F) must not be negative, which holds when g(k) >= 0. */
  const LOGK = [-0.5, 0.5];
  const TERM = [0.15, 2];
  const levelAt = (s, T) => s.long + (s.short - s.long) * Math.exp(-2 * T);
  function smile(s, k, T) {
    const theta = T * levelAt(s, T) ** 2;
    const phi = s.bend / Math.sqrt(theta);
    const u = phi * k + s.skew;
    const root2 = Math.sqrt(u * u + 1 - s.skew * s.skew);
    const w = theta / 2 * (1 + s.skew * phi * k + root2);
    const w1 = theta * phi / 2 * (s.skew + u / root2);
    const w2 = theta * phi * phi / 2 * (1 - s.skew * s.skew) / root2 ** 3;
    const g = (1 - k * w1 / (2 * w)) ** 2 - w1 * w1 / 4 * (1 / w + 0.25) + w2 / 2;
    const d2 = -k / Math.sqrt(w) - Math.sqrt(w) / 2;
    return { w, w1, w2, vol: Math.sqrt(w / T), g, density: g / Math.sqrt(TAU * w) * Math.exp(-d2 * d2 / 2) };
  }
  /* The rate of change of total variance with maturity at a fixed log-strike. */
  const termSlope = (s, k, T) => (smile(s, k, T + 1e-4).w - smile(s, k, T - 1e-4).w) / 2e-4;
  /* Where the two rules fail on a grid: the largest breaches and the spread of the volatility. */
  const audit = memo((short, long, skew, bend) => {
    const s = { short, long, skew, bend };
    let [density, term, lo, hi] = [Infinity, Infinity, Infinity, 0];
    range(29, j => mix(...TERM, j / 28)).forEach(T => range(61, i => mix(...LOGK, i / 60)).forEach(k => {
      const q = smile(s, k, T);
      density = Math.min(density, q.g);
      term = Math.min(term, termSlope(s, k, T));
      lo = Math.min(lo, q.vol);
      hi = Math.max(hi, q.vol);
    }));
    return { density, term, lo, hi };
  });
  const auditOf = s => audit(round(s.short, 0.001), round(s.long, 0.001), round(s.skew, 0.001), round(s.bend, 0.001));
  const TOP_VOL = 0.8;
  const volZ = v => TALL * Math.min(v, 1.1 * TOP_VOL) / TOP_VOL;
  const strikeX = k => 5 * k;
  const termY = T => -2 + 4 * (T - TERM[0]) / (TERM[1] - TERM[0]);
  const termAt = y => mix(...TERM, (y + 2) / 4);
  const WALL_Y = 2.35;
  const densityRise = 0.42;
  /* The drawn density. A very tall peak is scaled down as a whole, so it keeps its shape. */
  const peakOf = memo((skew, bend, short, long, T) => Math.max(...range(201, i => smile({ skew, bend, short, long }, mix(...LOGK, i / 200), T).density)));
  const densityAt = (s, k) => smile(s, k, s.T).density * Math.min(1, 4.4 / peakOf(s.skew, s.bend, s.short, s.long, s.T));
  const volSurface = {
    id: 'lab.vol-surface',
    kind: '3d',
    title: 'The volatility that prices imply',
    tags: ['finance', 'options', 'implied volatility', 'smile', 'term structure', 'arbitrage', 'quant-stochastic::ito-diffusion-black-scholes', 'quant-ml-risk::model-uncertainty-regime-shifts'],
    params: {
      skew: { default: -0.5, min: -0.9, max: 0.9, step: 0.05, label: 'Lean of the smile' },
      bend: { default: 0.9, min: 0, max: 3, step: 0.05, label: 'Bend of the smile' },
      short: { default: 0.2, min: 0.1, max: 0.6, step: 0.01, label: 'Volatility for short maturities' },
      long: { default: 0.26, min: 0.1, max: 0.6, step: 0.01, label: 'Volatility for long maturities' },
      T: { default: 0.6, min: 0.15, max: 2, step: 0.01, label: 'Maturity of the slice' }
    },
    derive(s) {
      const a = auditOf(s);
      return { center: levelAt(s, s.T), left: smile(s, -0.4, s.T).vol, right: smile(s, 0.4, s.T).vol, spread: a.hi - a.lo, badSmile: a.density < -1e-3, badSlice: range(101, i => smile(s, mix(...LOGK, i / 100), s.T).g).some(g => g < -1e-3), badTerm: a.term < -1e-4 };
    },
    controls: [
      { type: 'slider', key: 'bend', label: R`Bend $\eta$`, format: v => tidy(v), animate: null },
      { type: 'slider', key: 'skew', label: R`Lean $\rho$`, format: v => tidy(v), animate: null },
      { type: 'slider', key: 'short', label: 'Short volatility', format: v => tidy(v), animate: null },
      { type: 'slider', key: 'long', label: 'Long volatility', format: v => tidy(v), animate: null }
    ],
    readout: [
      { label: 'At the money', hue: 'marigold', value: s => percent(s.center, 1) },
      { label: 'Implied density', value: s => (s.badSlice ? 'negative' : s.badSmile ? 'negative elsewhere' : 'fine') },
      { label: 'Across maturities', value: s => (s.badTerm ? 'broken' : 'fine') }
    ],
    describe: s => `A surface of implied volatility: the volatility that the Black-Scholes formula needs to give each option price. The log-strike runs from left to right and the maturity from front to back. With one constant volatility the surface would be a flat plate. Here the slice at maturity ${tidy(s.T)} years has ${percent(s.left, 1)} for low strikes, ${percent(s.center, 1)} at the money, and ${percent(s.right, 1)} for high strikes. The back wall shows the law of the final price that this slice implies. ${s.badSmile ? 'Somewhere on the surface that density is negative, so these prices contradict each other: a mix of options would cost less than nothing and never lose.' : 'Its density is nowhere negative.'} ${s.badTerm ? 'In the marked region the total variance falls as the maturity grows, which is an arbitrage too.' : 'The total variance grows with maturity everywhere.'} The surface is a made-up example and no market data.`,
    goals: {
      flat: { prompt: 'Make the plate that Black-Scholes assumes: the same volatility for every strike and maturity.', check: s => s.spread < 0.006, solution: s => ({ bend: 0, short: s.long }) },
      even: { prompt: 'Make a smile that rises the same way on both sides.', check: s => Math.abs(s.skew) < 0.01 && s.bend > 0.45, solution: s => ({ skew: 0, bend: s.bend > 0.45 ? s.bend : 1 }) },
      negative: { prompt: 'Bend the smile until the implied density turns negative.', check: s => s.badSmile, solution: { bend: 3, skew: -0.7 } },
      falling: { prompt: 'Let volatility fall with maturity so fast that the total variance shrinks.', check: s => s.badTerm, solution: { short: 0.6, long: 0.1 } }
    },
    camera: { position: [3.6, -7, 3.7], narrow: [5, -5.4, 5.2], fov: 26, target: [0, 0.1, 0.8], frame: [[-2.9, -2.4, -0.2], [2.9, -2.4, -0.2], [2.9, 2.3, 0], [-2.7, 2.3, 0], [-2.5, 2.3, 1.7], [2.5, 2.3, 1.7], [-2.5, -2, 1.9]], presets: { side: null, front: { label: 'Smile', name: 'Face the smile', from: [0, -1, 0.12] }, across: { label: 'Term', name: 'Look along the strikes', from: [1, 0, 0.15] } } },
    floor: { z: 0, step: 1, reach: 5, range: 3 },
    build({ kit, lab }) {
      const deps = ['skew', 'bend', 'short', 'long'];
      const f = (x, y, s) => volZ(smile(s, x / 5, termAt(y)).vol);
      const BOX_Y = [-2, 2];
      kit.surface(f, { x: [-2.5, 2.5], y: BOX_Y, segments: 60, hue: 'cobalt', opacity: 0.9, isolines: 10, deps });
      const across = (s, T, n = 80) => range(n + 1, i => { const x = mix(-2.5, 2.5, i / n); return [x, termY(T), f(x, termY(T), s) + 0.008]; });
      [0.5, 1, 1.5].forEach(T => kit.polyline(s => across(s, T), { hue: 'cobalt', tone: 'edge', width: 1.1, deps }));
      /* Regions that break a rule carry a net of lines, so color is not the only sign. */
      const breaks = (x, y, s) => { const [k, T] = [x / 5, termAt(y)]; return smile(s, k, T).g < 0 || termSlope(s, k, T) < 0; };
      const broken = s => s.badSmile || s.badTerm;
      kit.segments(s => {
        const out = [];
        const join = (p, q) => { if (breaks(...p, s) && breaks(...q, s)) out.push([p, q].map(([x, y]) => [x, y, f(x, y, s) + 0.03])); };
        const [X, Y] = [i => mix(-2.5, 2.5, i / 100), j => mix(-2, 2, j / 80)];
        range(26, i => range(80, j => join([X(4 * i), Y(j)], [X(4 * i), Y(j + 1)])));
        range(21, j => range(100, i => join([X(i), Y(4 * j)], [X(i + 1), Y(4 * j)])));
        return out;
      }, { hue: 'rose', width: 2, deps, show: broken });
      /* The slice, and on the back wall the law of the final price that it implies. */
      sheet(kit, (u, s) => { const x = mix(-2.5, 2.5, u); return [x, termY(s.T), f(x, termY(s.T), s)]; }, { hue: 'marigold', opacity: 0.35 });
      kit.polyline(s => across(s, s.T), { hue: 'marigold', width: 4.4, key: true });
      const wall = (u, s) => { const k = mix(...LOGK, u); return [strikeX(k), WALL_Y, densityRise * Math.max(-1.2, densityAt(s, k))]; };
      const ridge = s => range(161, i => wall(i / 160, s));
      const part = sign => (u, s) => { const q = wall(u, s); return [q[0], q[1], sign > 0 ? Math.max(0, q[2]) : Math.min(0, q[2])]; };
      sheet(kit, part(1), { hue: 'teal', tone: 'pure', opacity: 0.3, segments: [160, 1], sides: false });
      sheet(kit, part(-1), { hue: 'rose', tone: 'pure', opacity: 0.7, segments: [160, 1], sides: false, show: s => s.badSlice });
      kit.polyline([[-2.5, WALL_Y, 0], [2.5, WALL_Y, 0]], { hue: 'teal', width: 1.6 });
      kit.polyline(ridge, { hue: 'teal', width: 2.6 });
      kit.label(s => ridge(s).reduce((best, p) => (p[2] > best[2] ? p : best)), R`\text{implied density}`, { hue: 'teal', small: true, prefer: 'n', gap: 6, priority: 2, occlude: false });
      kit.polyline([[-2.5, -2, 0], [2.5, -2, 0], [2.5, 2, 0], [-2.5, 2, 0]], { closed: true, hue: 'muted', width: 1.6 });
      kit.label([-2.2, -2.12, 0], R`\text{low } K`, { hue: 'muted', small: true, prefer: 's', gap: 5, priority: 1, occlude: false });
      kit.label([0, -2.12, 0], 'K=F', { hue: 'muted', small: true, prefer: 'sw', gap: 8, priority: 2, occlude: false });
      kit.label([2.2, -2.12, 0], R`\text{high } K`, { hue: 'muted', small: true, prefer: 's', gap: 5, priority: 1, occlude: false });
      kit.label([2.6, termY(1.6), 0], 'T', { hue: 'ink', prefer: 'e', gap: 5, priority: 1, occlude: false });
      kit.segments(s => [[[2.5, termY(s.T), 0], [2.5, termY(s.T), f(2.5, termY(s.T), s)]]], { hue: 'marigold', width: 3 });
      kit.handle({
        line: { from: [2.5, 0, 0], along: [0, 1, 0], range: [-2, 2] }, at: s => [2.5, termY(s.T), 0], to: p => ({ T: clamp(round(termAt(p[1]), 0.01), ...TERM) }),
        step: 0.2, hue: 'marigold', label: 'Maturity of the slice', value: s => `${tidy(s.T)} years, ${percent(s.center, 1)} at the money`
      });
      return {};
    },
    view: { x: [-3.1, 3.1], y: [-3.1, 3.2] },
    fallback(fig) {
      /* Above: smiles for several maturities. Below: the implied density of the chosen one. */
      const at = v => 2.6 * Math.min(v, 1.05 * TOP_VOL) / TOP_VOL - 0.2;
      const ROW = -1.8;
      fig.segment([-2.5, -0.2], [2.5, -0.2], { stroke: 'muted', width: 1.6 });
      fig.segment([-2.5, ROW], [2.5, ROW], { stroke: 'muted', width: 1.6 });
      fig.segment([0, -0.2], [0, 2.5], { stroke: 'grid', width: 1.6 });
      const line = (s, T) => range(81, i => { const k = mix(...LOGK, i / 80); return [strikeX(k), at(smile(s, k, T).vol)]; });
      [0.2, 0.5, 1, 2].forEach(T => fig.polyline(s => line(s, T), { hue: 'cobalt', width: 1.6, opacity: 0.6 }));
      fig.polyline(s => line(s, s.T), { hue: 'marigold', width: 4 });
      const bars = (s, sign) => [[-2.5, ROW]].concat(range(121, i => { const k = mix(...LOGK, i / 120); const p = densityAt(s, k); return [strikeX(k), ROW + 0.2 * (sign > 0 ? Math.max(0, p) : clamp(p, -1.2, 0))]; }), [[2.5, ROW]]);
      fig.polygon(s => bars(s, 1), { hue: 'teal', fill: 0.3, stroke: 'hue', width: 2 });
      fig.polygon(s => bars(s, -1), { hue: 'rose', fill: 0.7, stroke: 'hue', width: 2, show: s => s.badSlice });
      fig.label([-2.5, 3.1], s => (s.badTerm ? 'Total variance shrinks with maturity' : 'Volatility against strike'), { text: true, size: 'sm', prefer: 'se', r: 0, pin: true, priority: 5 });
      fig.label([-2.5, -0.35], s => (s.badSlice ? 'Implied density, partly negative' : 'Implied density'), { text: true, size: 'sm', hue: 'teal', prefer: 'se', r: 0, pin: true, priority: 5 });
      const track = T => -2.3 + 4.6 * (T - TERM[0]) / (TERM[1] - TERM[0]);
      fig.segment([-2.3, -2.75], [2.3, -2.75], { stroke: 'muted', width: 3 });
      fig.label([-2.3, -2.75], 'T', { prefer: 'w', r: 14 });
      fig.handle({ key: 'T', at: s => [track(s.T), -2.75], to: q => ({ T: clamp(TERM[0] + (q[0] + 2.3) / 4.6 * (TERM[1] - TERM[0]), ...TERM) }), snap: 0.05, step: 0.05, axis: 'x', hue: 'marigold', name: 'Maturity of the slice', valueText: s => `${tidy(s.T)} years` });
    }
  };

  /* ================= Descent on a loss surface =================
     Each step moves by v, with v <- beta v - eta grad f. With beta = 0 this is plain gradient descent. On a quadratic with
     curvatures a1 <= a2 plain descent settles when eta < 2 / a2, and the walk slows down as a2 / a1 grows. */
  const SIDE = 2;
  const wellShape = x => 0.22 * (x * x - 1.69) ** 2 + 0.22 * x + 0.3;
  const wellSlope = x => 0.88 * x * (x * x - 1.69) + 0.22;
  const HILLS = {
    bowl: { name: 'round bowl', f: (x, y) => 0.5 * (x * x + y * y), grad: (x, y) => [x, y], stiff: 1 },
    valley: { name: 'narrow valley', f: (x, y) => 0.05 * x * x + y * y, grad: (x, y) => [0.1 * x, 2 * y], stiff: 2 },
    wells: { name: 'surface with two basins', f: (x, y) => wellShape(x) + 0.4 * y * y, grad: (x, y) => [wellSlope(x), 0.8 * y], stiff: 3 }
  };
  const zeroOf = (f, a, b) => { let [lo, hi] = [a, b]; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (f(m) > 0 === f(a) > 0) lo = m; else hi = m; } return (lo + hi) / 2; };
  const DEEP = zeroOf(wellSlope, -1.8, -0.9);
  const HIGH = zeroOf(wellSlope, 0.9, 1.6);
  const RIDGE = zeroOf(wellSlope, -0.5, 0.8);
  const lowest = shape => (shape === 'wells' ? [DEEP, 0] : [0, 0]);
  const STEPS = 60;
  /* The walk stops when it leaves the drawn square. */
  const descend = memo((shape, x0, y0, eta, beta, count) => {
    const path = [[x0, y0]];
    let v = [0, 0];
    let lost = false;
    for (let i = 0; i < count && !lost; i++) {
      const [x, y] = path[i];
      const g = HILLS[shape].grad(x, y);
      v = [beta * v[0] - eta * g[0], beta * v[1] - eta * g[1]];
      path.push([x + v[0], y + v[1]]);
      lost = Math.max(Math.abs(x + v[0]), Math.abs(y + v[1])) > SIDE;
    }
    return { path, lost };
  }, 400);
  const lossRise = 0.5;
  const walkOf = s => descend(s.shape, round(s.x0, 0.001), round(s.y0, 0.001), round(s.eta, 0.001), round(s.beta, 0.001), Math.round(s.count));
  const lossSurface = {
    id: 'lab.loss-landscape',
    kind: '3d',
    title: 'Downhill, one step at a time',
    tags: ['finance', 'optimization', 'gradient descent', 'momentum', 'convexity', 'machine learning', 'quant-stochastic::applied-convex-optimization', 'quant-ml-risk::financial-ml-leakage-overfitting'],
    params: {
      shape: { default: 'valley', options: Object.keys(HILLS), label: 'Loss surface' },
      eta: { default: 0.6, min: 0.05, max: 2.2, step: 0.05, label: 'Step size' },
      beta: { default: 0, min: 0, max: 0.9, step: 0.05, label: 'Momentum' },
      count: { default: 12, min: 0, max: STEPS, step: 1, discrete: true, label: 'Steps taken' },
      x0: { default: 1.7, min: -1.8, max: 1.8, step: 0.05, label: 'Start, x' },
      y0: { default: 1.2, min: -1.8, max: 1.8, step: 0.05, label: 'Start, y' }
    },
    derive(s) {
      const { path, lost } = walkOf(s);
      const here = path[path.length - 1];
      const goal = lowest(s.shape);
      return { path, lost, here, loss: HILLS[s.shape].f(...here), first: HILLS[s.shape].f(s.x0, s.y0), away: Math.hypot(here[0] - goal[0], here[1] - goal[1]), head: Math.hypot(s.x0 - goal[0], s.y0 - goal[1]), taken: path.length - 1 };
    },
    controls: [
      { type: 'segmented', key: 'shape', label: 'Surface', hideLabel: true, options: [{ value: 'bowl', label: 'Bowl' }, { value: 'valley', label: 'Valley' }, { value: 'wells', label: 'Two basins' }], animate: null },
      { type: 'play', key: 'count', id: 'walk', label: 'Walk', from: 0, to: STEPS, duration: 6000 },
      { type: 'slider', key: 'eta', label: R`Step size $\eta$`, format: v => tidy(v), animate: null },
      { type: 'slider', key: 'beta', label: R`Momentum $\beta$`, format: v => tidy(v), animate: null },
      { type: 'slider', key: 'count', label: 'Steps', format: v => tidy(v, 0), animate: null }
    ],
    readout: [
      { label: 'Loss now', hue: 'persimmon', value: s => (s.lost ? 'off the map' : tidy(s.loss, 3)) },
      { label: 'Distance to the lowest point', value: s => (s.lost ? 'growing' : tidy(s.away)) },
      { label: 'Steps', value: s => String(s.taken) }
    ],
    describe: s => `A ${HILLS[s.shape].name} that stands for a loss with two parameters. Low places are good fits. The walk starts at ${tidy(s.x0, 1)}, ${tidy(s.y0, 1)} and each step follows the downhill slope with step size ${tidy(s.eta)}${s.beta > 0.004 ? ` and keeps ${percent(s.beta)} of the step before` : ''}. After ${s.taken} ${s.taken === 1 ? 'step' : 'steps'} ${s.lost ? 'it has left the picture: the steps are too long, and each one lands higher.' : `the loss is ${tidy(s.loss, 3)}, and the distance to the lowest point is ${tidy(s.away)}.`} ${s.shape === 'wells' ? 'This surface is not convex: the start decides which basin a small step finds.' : s.shape === 'valley' ? 'The valley is 20 times stiffer across than along, so a step that is safe across is slow along.' : 'The bowl is convex and equally stiff in every direction.'}`,
    goals: {
      quick: { prompt: 'In the valley, start far out and come within $0.1$ of the lowest point in at most 20 steps.', check: s => s.shape === 'valley' && Math.abs(s.x0) > 1.2 && s.count <= 20 && !s.lost && s.away < 0.1, solution: s => ({ shape: 'valley', eta: 0.8, beta: 0.5, count: 20, x0: Math.abs(s.x0) > 1.2 ? s.x0 : 1.7 }) },
      apart: { prompt: 'In the valley, make the steps so long that the walk climbs out.', check: s => s.shape === 'valley' && s.lost, solution: s => ({ shape: 'valley', eta: 1.3, beta: 0, count: 60, y0: Math.abs(s.y0) > 0.3 ? s.y0 : 1.2 }) },
      trap: { prompt: 'With two basins, settle in the higher one.', check: s => s.shape === 'wells' && s.count >= 15 && !s.lost && Math.hypot(s.here[0] - HIGH, s.here[1]) < 0.12, solution: { shape: 'wells', x0: 1.7, y0: 1.2, eta: 0.3, beta: 0, count: 40 } },
      over: { prompt: 'With two basins, start on the side of the higher one and still reach the lowest point.', check: s => s.shape === 'wells' && s.x0 > 1 && s.count >= 15 && !s.lost && s.away < 0.15, solution: { shape: 'wells', x0: 1.7, y0: 1.2, eta: 0.45, beta: 0.8, count: 60 } }
    },
    camera: { position: [6.2, -3.7, 5.6], fov: 26, target: [0, 0, 0.7], frame: [[-2.1, -2.1, -0.1], [2.1, -2.1, -0.1], [2.1, 2.1, 0], [-2.1, 2.1, 0], [2, 2, 2.1], [-2, 2, 2.1], [2, -2, 2.1], [-2, -2, 2.1]] },
    floor: { z: -0.02, step: 1, reach: 4.4, range: 3 },
    build({ kit, lab }) {
      const f = (x, y, s) => lossRise * HILLS[s.shape].f(x, y);
      const box = [-SIDE, SIDE];
      kit.surface(f, { x: box, y: box, segments: 72, hue: 'cobalt', opacity: 0.9, isolines: 12, deps: ['shape'] });
      /* On the surface between two places, so the path never cuts through a slope. */
      const lay = (s, a, b, n = 10) => range(n + 1, i => { const [x, y] = [clamp(mix(a[0], b[0], i / n), -2, 2), clamp(mix(a[1], b[1], i / n), -2, 2)]; return [x, y, f(x, y, s) + 0.03]; });
      const pairs = s => s.path.slice(1).map((q, i) => [s.path[i], q]);
      const dep = ['path', 'shape'];
      kit.segments(s => pairs(s).flatMap(([a, b]) => { const list = lay(s, a, b); return list.slice(1).map((q, i) => [list[i], q]); }), { hue: 'persimmon', width: 3.4, deps: dep, key: true });
      kit.points(s => s.path.slice(1).filter(([x, y]) => Math.max(Math.abs(x), Math.abs(y)) <= SIDE).map(([x, y]) => [x, y, f(x, y, s) + 0.04]), { hue: 'persimmon', size: 1, deps: dep });
      /* The lowest point, and the higher basin. */
      const flag = (at, show) => kit.segments(s => { const [x, y] = at(s); return [[[x, y, f(x, y, s)], [x, y, f(x, y, s) + 0.5]]]; }, { hue: 'teal', width: 3, show });
      flag(s => lowest(s.shape));
      kit.label(s => { const [x, y] = lowest(s.shape); return [x, y, f(x, y, s) + 0.5]; }, R`\text{lowest}`, { hue: 'teal', small: true, prefer: 'n', gap: 5, priority: 3, occlude: false });
      kit.sphere({ center: s => { const [x, y] = s.here.map(v => clamp(v, -2, 2)); return [x, y, f(x, y, s) + 0.1]; }, radius: 0.1, hue: 'persimmon', show: s => s.taken > 0 });
      rideSurface(kit, lab, {
        f, x: [-1.8, 1.8], y: [-1.8, 1.8], xy: s => [s.x0, s.y0], move: ([x, y]) => ({ x0: round(x, 0.05), y0: round(y, 0.05) }),
        step: 0.1, hue: 'marigold', label: 'Start of the walk', value: s => `start ${tidy(s.x0, 1)}, ${tidy(s.y0, 1)}, distance now ${tidy(s.away)}`
      });
      return {};
    },
    view: { x: [-2.5, 2.5], y: [-2.1, 2.1] },
    fallback(fig) {
      const f = (x, y, s) => (Math.max(Math.abs(x), Math.abs(y)) <= SIDE ? HILLS[s.shape].f(x, y) : NaN);
      fig.heat(f, { hue: 'cobalt', opacity: 0.45, range: [0, 4] });
      fig.contour(f, [0.05, 0.15, 0.3, 0.5, 0.75, 1.05, 1.4, 1.9, 2.5, 3.2], { hue: 'cobalt', width: 1.2, opacity: 0.7 });
      fig.polygon([[-2, -2], [2, -2], [2, 2], [-2, 2]], { fill: false, stroke: 'muted', width: 1.6 });
      const kept = s => s.path.map(q => q.map(v => clamp(v, -2.05, 2.05)));
      fig.polyline(kept, { hue: 'persimmon', width: 2.6, show: s => s.taken > 0 });
      fig.dots(s => kept(s).slice(1).map(([x, y]) => ({ x, y, r: 4, hue: 'persimmon' })));
      fig.point(s => lowest(s.shape), { hue: 'teal', r: 7, open: true });
      fig.label(s => lowest(s.shape), 'lowest', { text: true, size: 'sm', hue: 'teal', prefer: 's', r: 12, priority: 3 });
      fig.handle({ at: s => [s.x0, s.y0], to: q => ({ x0: clamp(round(q[0], 0.05), -1.8, 1.8), y0: clamp(round(q[1], 0.05), -1.8, 1.8) }), step: 0.1, hue: 'marigold', name: 'Start of the walk', valueText: s => `${tidy(s.x0, 1)}, ${tidy(s.y0, 1)}` });
    }
  };

  /* ================= The shape of risk =================
     Returns of three assets have covariance S. The mix with weights w has variance w' S w. The ellipsoid of all points S^(1/2) u with
     |u| = c reaches the distance c sqrt(w' S w) in the direction of a unit vector w, so a plane across w touches it there. */
  /* Eigenvalues, largest first, and unit eigenvectors of a symmetric 3 x 3 matrix, by plane rotations. */
  function eigen3(M) {
    const A = M.map(row => row.slice());
    const V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let sweep = 0; sweep < 40; sweep++) {
      if (Math.abs(A[0][1]) + Math.abs(A[0][2]) + Math.abs(A[1][2]) < 1e-15) break;
      [[0, 1], [0, 2], [1, 2]].forEach(([p, q]) => {
        if (Math.abs(A[p][q]) < 1e-300) return;
        const h = (A[q][q] - A[p][p]) / (2 * A[p][q]);
        const t = (h < 0 ? -1 : 1) / (Math.abs(h) + Math.sqrt(h * h + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        range(3, k => { const [a, b] = [A[k][p], A[k][q]]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; });
        range(3, k => { const [a, b] = [A[p][k], A[q][k]]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; });
        range(3, k => { const [a, b] = [V[k][p], V[k][q]]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; });
      });
    }
    return range(3, i => ({ value: Math.max(0, A[i][i]), dir: unit([V[0][i], V[1][i], V[2][i]]) })).sort((a, b) => b.value - a.value);
  }
  /* One shared cause moves all three assets. `shared` is the part of the variance of A that it explains. */
  const PULL = [1, 0.9, 0.8];
  function covariance(shared, volC, against) {
    const vols = [1, 0.8, volC];
    const pull = [PULL[0], PULL[1], against ? -PULL[2] : PULL[2]];
    return range(3, i => range(3, j => vols[i] * vols[j] * (i === j ? 1 : shared * pull[i] * pull[j])));
  }
  const facts = memo((shared, volC, against) => {
    const S = covariance(shared, volC, against);
    const axes = eigen3(S);
    /* The symmetric root of S. */
    const root2 = range(3, i => range(3, j => axes.reduce((sum, a) => sum + Math.sqrt(a.value) * a.dir[i] * a.dir[j], 0)));
    return { S, axes, root2, share: axes[0].value / axes.reduce((sum, a) => sum + a.value, 0) };
  });
  const DRAWS = 420;
  /* Normal draws with sample mean 0 and sample covariance 1, so the cloud and the formulas agree. */
  const draws = memo(seed => {
    const next = random(1000 + seed);
    const normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(TAU * next());
    const columns = range(3, () => range(DRAWS, normal));
    const inner = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0) / DRAWS;
    columns.forEach((column, k) => {
      const m = column.reduce((sum, v) => sum + v, 0) / DRAWS;
      column.forEach((v, i) => { column[i] = v - m; });
      for (let j = 0; j < k; j++) { const c = inner(column, columns[j]); columns[j].forEach((v, i) => { column[i] -= c * v; }); }
      const size = Math.sqrt(inner(column, column));
      column.forEach((v, i) => { column[i] = v / size; });
    });
    return range(DRAWS, i => columns.map(column => column[i]));
  });
  const WORLD = 0.58;                                     /* length on the picture of one unit of return */
  const REACH = 2;                                        /* the ellipsoid lies two spreads from the center in every direction */
  const BALL = 2.25;                                      /* the knob for the mix rides on this sphere */
  const riskOf = (S, w) => Math.sqrt(Math.max(0, dot(w, apply(S, w))));
  const angleTo = (a, b) => Math.acos(clamp(Math.abs(dot(unit(a), unit(b))), 0, 1)) / DEG;
  const EVEN = unit([1, 1, 1]);
  const startMix = unit([0.45, 0.8, 0.4]);
  const aimAt = v => { const [wa, wb, wc] = unit(v); return { wa, wb, wc }; };
  /* Parallel projection for the 2D figure. */
  const flat = (() => {
    const [cy, sy, cl, sl] = [Math.cos(-30 * DEG), Math.sin(-30 * DEG), Math.cos(22 * DEG), Math.sin(22 * DEG)];
    const right = [cy, -sy, 0];
    const up = [sy * sl, cy * sl, cl];
    const toward = [-sy * cl, -cy * cl, sl];
    const project = p => [dot(p, right), dot(p, up)];
    const lift = q => add(scale(right, q[0]), scale(up, q[1]));
    /* The point of a sphere about the origin at page point q, on the same half as v. */
    project.onSphere = (q, r, v) => { const d = Math.hypot(q[0], q[1]); return d >= r ? scale(unit(lift(q)), r) : add(lift(q), scale(toward, Math.sqrt(r * r - d * d) * (dot(v, toward) < 0 ? -1 : 1))); };
    /* Outline of the shadow of the ellipsoid: the support points for all directions in the page. */
    project.outline = (S, r, n = 72) => range(n, i => { const a = TAU * i / n; const d = add(scale(right, Math.cos(a)), scale(up, Math.sin(a))); return project(scale(apply(S, d), r / Math.max(1e-9, riskOf(S, d)))); });
    return project;
  })();
  const NAMES = ['A', 'B', 'C'];
  const covarianceLab = {
    id: 'lab.covariance',
    kind: '3d',
    title: 'Risk has a shape',
    tags: ['finance', 'covariance', 'principal components', 'portfolio', 'diversification', 'eigenvectors', 'quant-ml-risk::factor-models-risk-decomposition', 'quant-stochastic::applied-convex-optimization'],
    params: {
      wa: { default: startMix[0], min: -1, max: 1, label: 'Weight of A' }, wb: { default: startMix[1], min: -1, max: 1, label: 'Weight of B' }, wc: { default: startMix[2], min: -1, max: 1, label: 'Weight of C' },
      shared: { default: 0.6, min: 0, max: 0.95, step: 0.05, label: 'Part of the variance with one shared cause' },
      volC: { default: 0.6, min: 0.2, max: 1.2, step: 0.05, label: 'Risk of asset C' },
      against: { default: false, label: 'C moves against the others' },
      axes: { default: true, label: 'Show the main directions' },
      seed: { default: 1, min: 1, max: 99999, step: 1, discrete: true, label: 'Sample number' }
    },
    derive(s) {
      const k = facts(round(s.shared, 0.001), round(s.volC, 0.001), s.against);
      const w = unit([s.wa, s.wb, s.wc]);
      const risk = riskOf(k.S, w);
      return { w, risk, S: k.S, root2: k.root2, main: k.axes, share: k.share, most: Math.sqrt(k.axes[0].value), least: Math.sqrt(k.axes[2].value), touch: scale(apply(k.S, w), REACH / Math.max(1e-9, risk)), off: angleTo(w, EVEN) };
    },
    controls: [
      { type: 'slider', key: 'shared', label: 'Shared cause', format: v => percent(v), animate: null },
      { type: 'slider', key: 'volC', label: 'Risk of C', format: v => tidy(v), animate: null },
      { type: 'toggle', key: 'against', label: 'C moves against A and B', animate: null },
      { type: 'toggle', key: 'axes', label: 'Main directions', hue: 'teal' },
      { type: 'button', id: 'sample', label: 'New sample', set: s => ({ seed: s.seed % 99999 + 1 }), animate: null }
    ],
    readout: [
      { label: 'Risk of this mix', hue: 'persimmon', value: s => tidy(s.risk) },
      { label: 'Least and most', value: s => `${tidy(s.least)} to ${tidy(s.most)}` },
      { label: 'Weights $(A, B, C)$', value: s => `(${s.w.map(v => tidy(v)).join(', ')})` },
      { label: 'First direction holds', hue: 'teal', value: s => percent(s.share) }
    ],
    describe: s => `A cloud of ${DRAWS} simulated days. Each axis is the return of one asset. The ellipsoid lies two standard deviations from the center in every direction. The arrow is a mix with weights ${s.w.map((v, i) => `${tidy(v)} of ${NAMES[i]}`).join(', ')}, scaled to length 1. A negative weight is a short position. The plane across the arrow touches the ellipsoid at a distance of two times the risk of the mix, which is ${tidy(s.risk)}. Risks run from ${tidy(s.least)} to ${tidy(s.most)}, along the shortest and the longest main direction. The longest one holds ${percent(s.share)} of the total variance. In this model the covariance is known. In practice it is an estimate, and the calmest mix found in a sample looks calmer than it is.`,
    goals: {
      most: { prompt: 'Turn the arrow to the mix with the greatest risk.', check: s => s.risk > 0.997 * s.most && s.most > s.least + 0.05, solution: s => aimAt(s.main[0].dir) },
      least: { prompt: 'Turn the arrow to the mix with the least risk.', check: s => s.risk < s.least + 0.015 && s.most > s.least + 0.05, solution: s => aimAt(s.main[2].dir) },
      even: { prompt: 'Hold equal amounts of all three assets.', check: s => s.off < 4 && dot(s.w, EVEN) > 0, solution: aimAt(EVEN) },
      one: { prompt: 'Strengthen the shared cause until one direction holds more than 80% of the variance.', check: s => s.share > 0.8, solution: { shared: 0.95 } }
    },
    camera: { position: [5.4, -5.6, 3.2], fov: 26, target: [0, 0, 0], fit: 2.8 },
    floor: { z: -2.3, step: 1, reach: 4.8, range: 3.4 },
    build({ kit }) {
      const w = v => scale(v, WORLD);
      const shape = ['S', 'seed'];
      kit.points(s => draws(s.seed).map(z => w(apply(s.root2, z))), { hue: 'cobalt', size: 0.42, deps: shape });
      kit.sphere({ radius: 1, matrix: s => s.root2.map(row => scale(row, REACH * WORLD)), hue: 'iris', opacity: 0.2 });
      NAMES.forEach((name, i) => {
        const e = [0, 0, 0];
        e[i] = 1;
        kit.segments([[scale(e, -2.1), scale(e, 2.1)]], { hue: 'muted', width: 1.5 });
        kit.label(scale(e, 2.15), name, { hue: 'muted', prefer: ['e', 'n', 'n'][i], gap: 7, priority: 2, occlude: false });
      });
      /* Half axes of the ellipsoid. */
      [0, 1, 2].forEach(k => kit.segments(s => { const d = scale(s.main[k].dir, REACH * WORLD * Math.sqrt(s.main[k].value)); return [[scale(d, -1), d]]; }, { hue: 'teal', width: 5 - k, show: s => s.axes }));
      kit.plane({ point: s => scale(s.w, REACH * WORLD * s.risk), normal: s => s.w, size: 1.8, hue: 'persimmon', opacity: 0.22 });
      kit.points(s => [w(s.touch)], { hue: 'persimmon', size: 1.3 });
      kit.segments(s => [[scale(s.w, REACH * WORLD * s.risk), scale(s.w, BALL)]], { hue: 'persimmon', width: 2, dash: [0.08, 0.06] });
      kit.arrow({ to: s => scale(s.w, REACH * WORLD * s.risk), hue: 'persimmon', width: 1.3, key: true });
      kit.handle({ sphere: { center: [0, 0, 0], radius: BALL }, at: s => scale(s.w, BALL), to: p => aimAt(p), hue: 'persimmon', label: 'Direction of the mix', value: s => `${s.w.map((v, i) => `${NAMES[i]} ${tidy(v)}`).join(', ')}, risk ${tidy(s.risk)}` });
      return {};
    },
    view: { x: [-3, 3], y: [-2.6, 2.6] },
    fallback(fig) {
      const p = (v, k = WORLD) => flat(scale(v, k));
      fig.dots(s => draws(s.seed).slice(0, 220).map(z => { const [x, y] = p(apply(s.root2, z)); return { x, y, r: 2.2, hue: 'cobalt', opacity: 0.6 }; }));
      fig.polygon(s => flat.outline(s.S, REACH * WORLD), { hue: 'iris', fill: 0.14, stroke: 'hue', width: 2 });
      NAMES.forEach((name, i) => { const e = [0, 0, 0]; e[i] = 1; fig.segment(p(e, -2.3), p(e, 2.3), { stroke: 'muted', width: 1.4 }); fig.label(p(e, 2.3), name, { hue: 'muted', prefer: ['e', 'ne', 'n'][i], r: 8, priority: 2 }); });
      [0, 1, 2].forEach(k => fig.segment(s => p(s.main[k].dir, -REACH * WORLD * Math.sqrt(s.main[k].value)), s => p(s.main[k].dir, REACH * WORLD * Math.sqrt(s.main[k].value)), { hue: 'teal', stroke: 'hue', width: 4 - k * 0.8, show: s => s.axes }));
      fig.segment(s => p(s.w, REACH * WORLD * s.risk), s => p(s.w, BALL), { hue: 'persimmon', stroke: 'hue', width: 2, dash: '3 6' });
      fig.vector([0, 0], s => p(s.w, REACH * WORLD * s.risk), { hue: 'persimmon' });
      fig.point(s => p(s.touch), { hue: 'persimmon', r: 5, open: true });
      fig.handle({ at: s => p(s.w, BALL), to: (q, s) => aimAt(flat.onSphere(q, BALL, s.w)), step: 0.12, hue: 'persimmon', name: 'Direction of the mix', valueText: s => `${s.w.map((v, i) => `${NAMES[i]} ${tidy(v)}`).join(', ')}, risk ${tidy(s.risk)}` });
    }
  };

  const _math = { option, below, heightOf, SHOWN, STRIKE, smile, termSlope, auditOf, levelAt, LOGK, TERM, HILLS, descend, lowest, DEEP, HIGH, RIDGE, eigen3, covariance, facts, draws, DRAWS, riskOf, hitSurface, spotAt, lifeAt, wideX, deepY, flat, REACH, WORLD };

  const definitions = [optionSurface, volSurface, lossSurface, covarianceLab];
  if (root.MathWidgets && root.MathWidgets.register) definitions.forEach(d => root.MathWidgets.register(d));

  root.FinanceLabs = { definitions, _math };
})(typeof window !== 'undefined' ? window : globalThis);
