/* MotionKit: named springs, numeric tweens, one shared frame loop, and the reduced-motion policy.
   All times are in milliseconds. See docs/widget-sdk.md section 1.
   Element animation uses vendor/motion.min.js when it is present. Numeric tweens always use the closed-form
   spring below, so a retargeted drag keeps its velocity and tests can step time exactly. */
(function (root) {
  'use strict';

  const springs = Object.freeze({
    snap: Object.freeze({ stiffness: 620, damping: 38, mass: 1 }),
    pop: Object.freeze({ stiffness: 380, damping: 19, mass: 1 }),
    glide: Object.freeze({ stiffness: 150, damping: 23, mass: 1 }),
    settle: Object.freeze({ stiffness: 90, damping: 19, mass: 1 })
  });
  const SVG = 'http://www.w3.org/2000/svg';
  const doc = typeof document !== 'undefined' ? document : null;
  const hasFrames = typeof requestAnimationFrame === 'function' && !!doc;
  const noop = () => {};

  function config(spring) {
    if (spring && typeof spring === 'object') return Object.assign({ mass: 1 }, spring);
    return springs[spring] || springs.glide;
  }

  /* Displacement and velocity of a damped spring after t seconds, released at x0 with velocity v0. */
  function solve(spring, x0, v0, t) {
    const { stiffness: k, damping: c, mass: m = 1 } = config(spring);
    const w0 = Math.sqrt(k / m);
    const z = c / (2 * Math.sqrt(k * m));
    if (Math.abs(z - 1) < 1e-4) {
      const e = Math.exp(-w0 * t);
      const b = v0 + w0 * x0;
      return { x: e * (x0 + b * t), v: e * (b - w0 * (x0 + b * t)) };
    }
    if (z < 1) {
      const wd = w0 * Math.sqrt(1 - z * z);
      const e = Math.exp(-z * w0 * t);
      const b = (v0 + z * w0 * x0) / wd;
      const cos = Math.cos(wd * t);
      const sin = Math.sin(wd * t);
      const x = e * (x0 * cos + b * sin);
      return { x, v: -z * w0 * x + e * wd * (b * cos - x0 * sin) };
    }
    const s = w0 * Math.sqrt(z * z - 1);
    const r1 = -z * w0 + s;
    const r2 = -z * w0 - s;
    const a = (v0 - r2 * x0) / (r1 - r2);
    const b = x0 - a;
    return { x: a * Math.exp(r1 * t) + b * Math.exp(r2 * t), v: a * r1 * Math.exp(r1 * t) + b * r2 * Math.exp(r2 * t) };
  }

  /* ---------- Reduced motion ---------- */
  let forced = null;
  const query = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reduced = () => (forced === null ? !!(query && query.matches) : forced);
  const setReduced = value => { forced = value === null || value === undefined ? null : !!value; };

  /* ---------- Clock: requestAnimationFrame in a page, stepped by hand in tests ---------- */
  const tweens = new Set();
  let queue = [];
  let raf = 0;
  let manual = null;

  function step(dt) {
    tweens.forEach(t => t.step(dt));
    const run = queue;
    queue = [];
    run.forEach(job => { if (job.fn) job.fn(dt); });
  }
  let last = 0;
  function loop(now) {
    raf = 0;
    const dt = last ? Math.min(64, Math.max(0, now - last)) : 16;
    last = now;
    step(dt);
    if (tweens.size || queue.length) wake();
    else last = 0;
  }
  function wake() {
    if (!manual && !raf && hasFrames) raf = requestAnimationFrame(loop);
  }

  /* Runs fn once in the next frame, after every tween has advanced. Returns a cancel function. */
  function frame(fn) {
    const job = { fn };
    queue.push(job);
    wake();
    return () => { job.fn = null; };
  }

  /* setTimeout that follows the test clock. Returns a cancel function. */
  function after(ms, fn) {
    if (manual) {
      const timer = { at: manual.time + ms, fn };
      manual.timers.push(timer);
      return () => { timer.fn = null; };
    }
    const id = setTimeout(fn, ms);
    return () => clearTimeout(id);
  }

  function useTestClock() {
    if (manual) return manual.api;
    const state = { time: 0, timers: [] };
    state.api = {
      now: () => state.time,
      pending: () => tweens.size + queue.filter(job => job.fn).length + state.timers.filter(t => t.fn).length,
      advance(ms, dt = 1000 / 60) {
        let left = ms;
        while (left > 1e-9) {
          const d = Math.min(dt, left);
          left -= d;
          state.time += d;
          step(d);
          const due = state.timers.filter(t => t.at <= state.time + 1e-9);
          state.timers = state.timers.filter(t => t.at > state.time + 1e-9);
          due.forEach(t => { if (t.fn) t.fn(); });
        }
        return state.time;
      },
      restore() { manual = null; wake(); }
    };
    manual = state;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    return state.api;
  }

  /* ---------- Numeric tweens ---------- */
  function tween(from, to, options = {}) {
    const scalar = typeof to === 'number';
    const start = scalar ? { v: Number(from) } : Object.assign({}, from);
    const end = scalar ? { v: to } : Object.assign({}, to);
    const keys = Object.keys(end).filter(k => Number.isFinite(end[k]));
    keys.forEach(k => { if (!Number.isFinite(start[k])) start[k] = end[k]; });
    const speed = options.velocity || 0;
    const v0 = {};
    keys.forEach(k => { v0[k] = typeof speed === 'number' ? speed : speed[k] || 0; });
    const cfg = config(options.spring);
    const ease = options.ease || (x => x);
    const value = Object.assign({}, scalar ? {} : start);
    const velocity = Object.assign({}, v0);
    keys.forEach(k => { value[k] = start[k]; });
    const read = object => (scalar ? object.v : Object.assign({}, object));
    let resolve = noop;
    const handle = {
      done: false,
      finished: typeof Promise === 'function' ? new Promise(r => { resolve = r; }) : null,
      value: () => read(value),
      velocity: () => read(velocity),
      stop() { close(); },
      finish() { if (!handle.done) land(); }
    };
    let time = -(options.delay || 0);

    function close() {
      if (handle.done) return;
      handle.done = true;
      tweens.delete(job);
      resolve();
    }
    function land() {
      keys.forEach(k => { value[k] = end[k]; velocity[k] = 0; });
      if (options.onUpdate) options.onUpdate(read(value));
      close();
      if (options.onComplete) options.onComplete(read(value));
    }
    const job = {
      step(dt) {
        time += dt;
        if (time < 0) return;
        let rest = true;
        if (options.duration) {
          const p = Math.min(1, time / options.duration);
          keys.forEach(k => { value[k] = start[k] + (end[k] - start[k]) * ease(p); });
          rest = p >= 1;
        } else {
          keys.forEach(k => {
            const span = Math.max(Math.abs(end[k] - start[k]), Math.abs(v0[k]) * 0.05, 1e-9);
            const s = solve(cfg, start[k] - end[k], v0[k], time / 1000);
            value[k] = end[k] + s.x;
            velocity[k] = s.v;
            if (Math.abs(s.x) > span * 0.0015 || Math.abs(s.v) > span * 0.03) rest = false;
          });
          if (time > 6000) rest = true;
        }
        if (rest) land();
        else if (options.onUpdate) options.onUpdate(read(value));
      }
    };
    if (reduced() || !keys.length) land();
    else { tweens.add(job); wake(); }
    return handle;
  }

  /* ---------- Element animation ---------- */
  const REST = { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotate: 0, opacity: 1 };
  const listOf = (key, v) => (Array.isArray(v) ? v : [REST[key] === undefined ? v : REST[key], v]);

  function paint(el, values) {
    if (!el || !el.style) return;
    const move = [];
    Object.keys(values).forEach(key => {
      const v = values[key];
      if (key === 'x') move.push(`translateX(${v}px)`);
      else if (key === 'y') move.push(`translateY(${v}px)`);
      else if (key === 'rotate') move.push(`rotate(${v}deg)`);
      else if (key === 'scale' || key === 'scaleX' || key === 'scaleY') move.push(`${key}(${v})`);
      else el.style[key] = String(v);
    });
    if (move.length) {
      const still = Object.keys(values).every(key => !(key in REST) || key === 'opacity' || values[key] === REST[key]);
      el.style.transform = still ? '' : move.join(' ');
    }
  }
  function finalState(keyframes) {
    const out = {};
    Object.keys(keyframes).forEach(key => {
      const list = listOf(key, keyframes[key]);
      out[key] = list[list.length - 1];
    });
    return out;
  }

  function animate(el, keyframes, options = {}) {
    if (reduced() || !el) {
      paint(el, finalState(keyframes));
      return { stop: noop, finished: Promise.resolve() };
    }
    const cfg = config(options.spring);
    const long = Object.keys(keyframes).some(key => Array.isArray(keyframes[key]) && keyframes[key].length > 2);
    if (root.Motion && root.Motion.animate && !manual) {
      const timing = long || options.duration
        ? { duration: (options.duration || 420) / 1000, ease: options.ease || 'easeOut' }
        : { type: 'spring', stiffness: cfg.stiffness, damping: cfg.damping, mass: cfg.mass };
      const controls = root.Motion.animate(el, keyframes, Object.assign(timing, { delay: (options.delay || 0) / 1000 }));
      return { stop: () => controls.stop(), finished: Promise.resolve(controls.finished || controls).then(noop, noop) };
    }
    const lists = {};
    Object.keys(keyframes).forEach(key => { lists[key] = listOf(key, keyframes[key]); });
    const at = p => {
      const out = {};
      Object.keys(lists).forEach(key => {
        const list = lists[key];
        if (list.some(v => typeof v !== 'number')) { out[key] = list[p < 1 ? 0 : list.length - 1]; return; }
        const s = p * (list.length - 1);
        const i = Math.min(list.length - 2, Math.max(0, Math.floor(s)));
        out[key] = list.length < 2 ? list[0] : list[i] + (list[i + 1] - list[i]) * (s - i);
      });
      return out;
    };
    paint(el, at(0));
    const run = tween(0, 1, {
      spring: cfg,
      duration: long || options.duration ? options.duration || 420 : 0,
      ease: x => 1 - (1 - x) * (1 - x),
      delay: options.delay,
      onUpdate: p => paint(el, p === 1 ? finalState(keyframes) : at(p))
    });
    return { stop: run.stop, finished: run.finished };
  }

  function stagger(els, keyframes, options = {}) {
    const gap = options.gap === undefined ? 45 : options.gap;
    const runs = Array.from(els || []).map((el, i) =>
      animate(el, keyframes, Object.assign({}, options, { delay: (options.delay || 0) + i * gap })));
    return { stop: () => runs.forEach(r => r.stop()), finished: Promise.all(runs.map(r => r.finished)).then(noop) };
  }

  /* ---------- Burst: small rotating polyhedra ---------- */
  const SOLIDS = [
    { v: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], f: [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]], r: 1.15 },
    { v: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]],
      f: [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [0, 3, 7, 4], [1, 2, 6, 5]], r: 1 },
    { v: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]],
      f: [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]], r: 1.1 }
  ];
  const LIGHT = [-0.42, -0.76, 0.5];

  function turn(p, axis, angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const d = (1 - c) * (p[0] * axis[0] + p[1] * axis[1] + p[2] * axis[2]);
    return [
      p[0] * c + (axis[1] * p[2] - axis[2] * p[1]) * s + axis[0] * d,
      p[1] * c + (axis[2] * p[0] - axis[0] * p[2]) * s + axis[1] * d,
      p[2] * c + (axis[0] * p[1] - axis[1] * p[0]) * s + axis[2] * d
    ];
  }

  /* Visible faces of a solid as screen polygons with a tone: 0 lit, 1 middle, 2 shade. */
  function project(kind, axis, angle, size, x, y) {
    const solid = SOLIDS[kind % SOLIDS.length];
    const norm = Math.hypot(...solid.v[0]);
    const v = solid.v.map(p => turn(p.map(q => (q / norm) * solid.r), axis, angle));
    const faces = [];
    solid.f.forEach(face => {
      const mid = [0, 1, 2].map(i => face.reduce((sum, k) => sum + v[k][i], 0) / face.length);
      const len = Math.hypot(...mid) || 1;
      if (mid[2] <= 0.02) return;
      const lit = (mid[0] * LIGHT[0] + mid[1] * LIGHT[1] + mid[2] * LIGHT[2]) / len;
      faces.push({
        tone: lit > 0.62 ? 0 : lit > 0.12 ? 1 : 2,
        points: face.map(k => `${(x + v[k][0] * size).toFixed(1)},${(y + v[k][1] * size).toFixed(1)}`).join(' ')
      });
    });
    return faces;
  }
  const tone = (hue, t) => (t === 0 ? `var(--${hue})` : t === 2 ? `var(--${hue}-edge)` : `color-mix(in oklab, var(--${hue}) 50%, var(--${hue}-edge))`);

  function burst(el, options = {}) {
    const done = { stop: noop, finished: Promise.resolve() };
    if (reduced() || !doc || !doc.body || !el || !el.getBoundingClientRect || manual) return done;
    const box = el.getBoundingClientRect();
    const cx = options.x === undefined ? box.left + box.width / 2 : options.x;
    const cy = options.y === undefined ? box.top + box.height / 2 : options.y;
    const lead = options.hue || 'marigold';
    const hues = [lead, 'marigold', lead, 'cobalt', 'iris', 'persimmon', 'teal'];
    const count = options.count || 14;
    const reach = options.reach || Math.min(1, 0.62 + Math.max(box.width, 120) / 900);
    const svg = doc.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'mk-burst');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('style', 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;overflow:visible');
    const bits = [];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / count - 0.5) * Math.PI * 1.7 + (Math.random() - 0.5) * 0.24;
      const speed = (330 + Math.random() * 300) * reach;
      const axis = [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5];
      const len = Math.hypot(...axis) || 1;
      const g = doc.createElementNS(SVG, 'g');
      svg.appendChild(g);
      bits.push({
        g, kind: i % 3, hue: hues[i % hues.length], axis: axis.map(q => q / len), polys: [],
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 90, spin: 3 + Math.random() * 6, phase: Math.random() * 6,
        size: 7 + Math.random() * 7, born: Math.random() * 60
      });
    }
    doc.body.appendChild(svg);
    const life = 1150;
    const run = tween(0, life, {
      duration: life,
      onUpdate(t) {
        bits.forEach(b => {
          const s = Math.max(0, t - b.born) / 1000;
          const drag = (1 - Math.exp(-2.1 * s)) / 2.1;
          const x = cx + b.vx * drag;
          const y = cy + b.vy * drag + 420 * s * s;
          const grow = Math.min(1, s / 0.12) * Math.min(1, Math.max(0, (life - t) / 320));
          const faces = project(b.kind, b.axis, b.phase + b.spin * s, b.size * grow, x, y);
          while (b.polys.length < faces.length) {
            const poly = doc.createElementNS(SVG, 'polygon');
            poly.setAttribute('stroke-width', '0.8');
            poly.setAttribute('stroke-linejoin', 'round');
            b.g.appendChild(poly);
            b.polys.push(poly);
          }
          b.polys.forEach((poly, k) => {
            const face = faces[k];
            poly.setAttribute('points', face ? face.points : '');
            if (!face) return;
            const paintColor = tone(b.hue, face.tone);
            poly.style.fill = paintColor;
            poly.style.stroke = paintColor;
          });
        });
      },
      onComplete: () => svg.remove()
    });
    return { stop() { run.stop(); svg.remove(); }, finished: run.finished };
  }

  const api = { springs, config, solve, reduced, setReduced, animate, tween, stagger, burst, frame, after, useTestClock, projectSolid: project };
  if (!hasFrames) api.testClock = useTestClock();
  root.MotionKit = api;
})(typeof window !== 'undefined' ? window : globalThis);
