/* MathFig: a small reactive SVG layer for 2D figures. See docs/widget-sdk.md section 2.
   Coordinates given by authors are world units. Pixel work happens at the real width of the container,
   so text and strokes keep their size on a phone. Colors come from css/tokens.css through CSS variables. */
(function (root) {
  'use strict';

  const SVG = 'http://www.w3.org/2000/svg';
  const HUES = ['cobalt', 'persimmon', 'iris', 'teal', 'rose', 'jade', 'marigold'];
  const PAINTS = {
    none: 'none', ink: 'var(--fig-ink)', paper: 'var(--fig-bg)', muted: 'var(--fig-axis)', grid: 'var(--fig-grid-strong)',
    hue: 'var(--hue)', edge: 'var(--hue-edge)', soft: 'var(--hue-soft)'
  };
  HUES.forEach(name => { PAINTS[name] = `var(--${name})`; });

  const TAU = Math.PI * 2;
  const motion = () => root.MotionKit;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const finite = p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]);
  const n2 = v => String(Math.round(v * 100) / 100);
  const pathOf = (points, close) => (points.length ? `M${points.map(p => `${n2(p[0])} ${n2(p[1])}`).join('L')}${close ? 'Z' : ''}` : '');

  /* ---------- Headless nodes: enough DOM for tests and validation in Node ---------- */
  class HeadlessNode {
    constructor(tag) {
      this.tagName = tag;
      this.attributes = {};
      this.children = [];
      this.parentNode = null;
      this.listeners = {};
      this.isConnected = true;
      this.html = '';
      this.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } };
      const names = new Set();
      this.classList = {
        add: (...c) => c.forEach(x => names.add(x)), remove: (...c) => c.forEach(x => names.delete(x)),
        contains: c => names.has(c),
        toggle: (c, on) => { const want = on === undefined ? !names.has(c) : on; if (want) names.add(c); else names.delete(c); return want; }
      };
    }
    set className(v) { String(v).split(/\s+/).filter(Boolean).forEach(c => this.classList.add(c)); }
    get textContent() { return this.html.replace(/<[^>]*>/g, '') + this.children.map(c => c.textContent).join(''); }
    set textContent(v) { this.children = []; this.html = String(v); }
    get innerHTML() { return this.html; }
    set innerHTML(v) { this.children = []; this.html = String(v); }
    get firstChild() { return this.children[0] || null; }
    get offsetWidth() { return Math.round(this.textContent.length * 8.5); }
    get offsetHeight() { return 20; }
    get clientWidth() { return 0; }
    get scrollWidth() { return 0; }
    setAttribute(k, v) { this.attributes[k] = String(v); if (k === 'class') this.className = v; }
    getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; }
    removeAttribute(k) { delete this.attributes[k]; }
    appendChild(c) { c.remove(); c.parentNode = this; this.children.push(c); return c; }
    append(...c) { c.forEach(x => this.appendChild(x)); }
    replaceChildren(...c) { this.children.forEach(x => { x.parentNode = null; }); this.children = []; this.html = ''; this.append(...c); }
    remove() { if (this.parentNode) { this.parentNode.children = this.parentNode.children.filter(c => c !== this); this.parentNode = null; } }
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
    removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn); }
    dispatch(type, event) { (this.listeners[type] || []).forEach(fn => fn(Object.assign({ type, target: this, currentTarget: this, preventDefault() {}, stopPropagation() {} }, event))); }
    getBoundingClientRect() { return { left: 0, top: 0, width: this.offsetWidth, height: this.offsetHeight, right: 0, bottom: 0 }; }
    focus() {}
    blur() {}
    click() { this.dispatch('click', {}); }
  }
  const hasDom = typeof document !== 'undefined' && typeof document.createElementNS === 'function' && !!document.body;
  const html = (tag, cls) => { const el = hasDom ? document.createElement(tag) : new HeadlessNode(tag); if (cls) el.className = cls; return el; };
  const svg = (tag, attrs) => {
    const el = hasDom ? document.createElementNS(SVG, tag) : new HeadlessNode(tag);
    if (attrs) Object.keys(attrs).forEach(k => el.setAttribute(k, attrs[k]));
    return el;
  };

  /* ---------- Text ---------- */
  const texCache = new Map();
  const escapeHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function plain(text) {
    return String(text).replace(/\\(?:text|mathrm|mathbf|vec|hat|bar|overline|operatorname)\{([^{}]*)\}/g, '$1')
      .replace(/\\(?:left|right|,|;|!|quad)/g, ' ').replace(/\\([a-zA-Z]+)/g, '$1').replace(/[${}\\]/g, '').replace(/\s+/g, ' ').trim();
  }
  function tex(source) {
    const key = String(source);
    const hit = texCache.get(key);
    if (hit !== undefined) return hit;
    let out;
    if (root.katex && root.katex.renderToString) {
      try { out = root.katex.renderToString(root.MathTex ? root.MathTex.stack(key) : key, { throwOnError: false, strict: 'ignore' }); } catch (error) { out = escapeHtml(key); }
      if (texCache.size > 900) texCache.delete(texCache.keys().next().value);
      texCache.set(key, out);
    } else out = `<span class="mf-raw">${escapeHtml(plain(key))}</span>`;
    return out;
  }
  /* Prose with TeX between dollar signs. */
  const rich = text => String(text).split(/(\$[^$]+\$)/).map(part =>
    (part.length > 2 && part[0] === '$' && part[part.length - 1] === '$' ? tex(part.slice(1, -1)) : escapeHtml(part))).join('');

  /* Numbers with a true minus sign and no negative zero. */
  function format(value, digits) {
    if (typeof value !== 'number') return String(value);
    if (Number.isNaN(value)) return '–';
    if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
    let text;
    if (digits !== undefined) text = value.toFixed(digits);
    else if (value !== 0 && (Math.abs(value) >= 1e7 || Math.abs(value) < 1e-3)) {
      const [m, e] = value.toExponential(2).split('e');
      const sup = String(Number(e)).split('').map(c => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])).join('');
      return `${m.replace('-', '−')} × 10${sup}`;
    } else text = String(Math.round(value * 100) / 100);
    if (Number(text) === 0) text = text.replace('-', '');
    return text.replace('-', '−');
  }

  /* ---------- Coordinates ---------- */
  function niceStep(raw) {
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }

  /* Fits a world view into a pixel frame. With equal units the view grows on one axis; it never crops. */
  function fit(view, options) {
    const o = Object.assign({ width: 600, equal: false, minHeight: 220, maxHeight: 440 }, options);
    const pad = Object.assign({ l: 14, r: 14, t: 14, b: 14 }, typeof o.pad === 'number' ? { l: o.pad, r: o.pad, t: o.pad, b: o.pad } : o.pad);
    const W = Math.max(120, o.width);
    const [xa, xb] = view.x;
    const [ya, yb] = view.y;
    const iw = Math.max(40, W - pad.l - pad.r);
    const natural = iw * (yb - ya) / (xb - xa) + pad.t + pad.b;
    let H;
    if (o.equal) H = clamp(natural, Math.min(o.minHeight, o.height || o.minHeight), Math.min(o.height || o.maxHeight, Math.max(o.minHeight, W * 1.2)));
    else H = o.height ? Math.min(o.height, Math.max(240, W * 0.9)) : clamp(W * 0.62, Math.max(o.minHeight, 240), Math.min(o.maxHeight, 380));
    if (o.cap) H = Math.min(H, Math.max(160, o.cap));
    H = Math.round(H);
    const ih = Math.max(40, H - pad.t - pad.b);
    let sx = iw / (xb - xa);
    let sy = ih / (yb - ya);
    if (o.equal) sx = sy = Math.min(sx, sy);
    const ox = pad.l + (iw - sx * (xb - xa)) / 2 - xa * sx;
    const oy = pad.t + (ih - sy * (yb - ya)) / 2 + yb * sy;
    const X = x => ox + x * sx;
    const Y = y => oy - y * sy;
    const edge = o.edge || {};
    const plot = { x0: edge.l ? X(xa) : 0, x1: edge.r ? X(xb) : W, y0: edge.t ? Y(yb) : 0, y1: edge.b ? Y(ya) : H };
    return {
      width: W, height: H, sx, sy, X, Y, plot, view, pad,
      px: p => [X(p[0]), Y(p[1])],
      world: p => [(p[0] - ox) / sx, (oy - p[1]) / sy],
      bounds: { x: [(plot.x0 - ox) / sx, (plot.x1 - ox) / sx], y: [(oy - plot.y1) / sy, (oy - plot.y0) / sy] }
    };
  }

  /* ---------- Curve sampling: polylines in pixels, broken at gaps and poles ---------- */
  function sampleCurve(f, a, b, T) {
    const span = T.X(b) - T.X(a);
    const n = clamp(Math.ceil(Math.abs(span) / 2.5), 16, 700);
    const H = T.height;
    const safe = x => { const y = Number(f(x)); return Number.isFinite(y) ? y : NaN; };
    const at = (x, y) => [T.X(x), clamp(T.Y(y), -3 * H, 4 * H)];
    const runs = [];
    let run = [];
    const cut = () => { if (run.length > 1) runs.push(run); run = []; };
    let x0 = a;
    let y0 = safe(a);
    if (!Number.isNaN(y0)) run.push(at(x0, y0));
    for (let i = 1; i <= n; i++) {
      const x1 = a + (b - a) * i / n;
      const y1 = safe(x1);
      const bad0 = Number.isNaN(y0);
      const bad1 = Number.isNaN(y1);
      if (bad0 !== bad1) {
        let good = bad0 ? x1 : x0;
        let bad = bad0 ? x0 : x1;
        for (let k = 0; k < 18; k++) {
          const m = (good + bad) / 2;
          if (Number.isNaN(safe(m))) bad = m; else good = m;
        }
        if (bad1) { run.push(at(good, safe(good))); cut(); } else run.push(at(good, safe(good)));
      } else if (!bad0 && Math.abs(T.Y(y1) - T.Y(y0)) > 12) {
        /* Steep or broken? Halving closes the gap of a continuous curve and leaves a jump as it is. */
        let l = x0;
        let r = x1;
        let yl = y0;
        let yr = y1;
        for (let k = 0; k < 24; k++) {
          const m = (l + r) / 2;
          const ym = safe(m);
          if (Number.isNaN(ym)) break;
          if (Math.abs(ym - yl) > Math.abs(yr - ym)) { r = m; yr = ym; } else { l = m; yl = ym; }
        }
        if (Math.abs(T.Y(yr) - T.Y(yl)) > 4) { run.push(at(l, yl)); cut(); run.push(at(r, yr)); }
      }
      if (!bad1) run.push(at(x1, y1));
      x0 = x1;
      y0 = y1;
    }
    cut();
    return runs;
  }

  /* Marching squares. With `closed`, the area outside the frame counts as outside, so regions close on the frame. */
  function isoline(value, T, options) {
    const { closed = false, cell = 7, refine = true } = options || {};
    const { x0, x1, y0, y1 } = T.plot;
    const nx = Math.max(4, Math.round((x1 - x0) / cell));
    const ny = Math.max(4, Math.round((y1 - y0) / cell));
    const ring = closed ? 1 : 0;
    const cols = nx + 1 + 2 * ring;
    const rows = ny + 1 + 2 * ring;
    const xs = Array.from({ length: cols }, (_, i) => x0 + (x1 - x0) * clamp(i - ring, 0, nx) / nx);
    const ys = Array.from({ length: rows }, (_, j) => y0 + (y1 - y0) * clamp(j - ring, 0, ny) / ny);
    const probe = (px, py) => {
      const w = T.world([px, py]);
      const q = value(w[0], w[1]);
      if (typeof q === 'boolean') return q ? 1 : -1;
      return Number.isFinite(q) ? q : closed ? -1 : NaN;
    };
    const v = new Float64Array(cols * rows);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const outside = closed && (i === 0 || j === 0 || i === cols - 1 || j === rows - 1);
        v[j * cols + i] = outside ? -1 : probe(xs[i], ys[j]);
      }
    }
    const points = new Map();
    const crossing = (i, j, di, dj) => {
      const id = 2 * (j * cols + i) + dj;
      if (points.has(id)) return id;
      let a = [xs[i], ys[j]];
      let b = [xs[i + di], ys[j + dj]];
      let va = v[j * cols + i];
      const vb = v[(j + dj) * cols + i + di];
      if (refine && (a[0] !== b[0] || a[1] !== b[1])) {
        for (let k = 0; k < 6; k++) {
          const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          const vm = probe(m[0], m[1]);
          if ((vm > 0) === (va > 0)) { a = m; va = vm; } else b = m;
        }
        points.set(id, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      } else {
        const t = va === vb ? 0.5 : clamp(va / (va - vb), 0, 1);
        points.set(id, [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
      }
      return id;
    };
    const links = new Map();
    const link = (p, q) => {
      if (!links.has(p)) links.set(p, []);
      if (!links.has(q)) links.set(q, []);
      links.get(p).push(q);
      links.get(q).push(p);
    };
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const corner = [v[j * cols + i], v[j * cols + i + 1], v[(j + 1) * cols + i + 1], v[(j + 1) * cols + i]];
        if (corner.some(Number.isNaN)) continue;
        const [a, b, c, d] = corner.map(q => q > 0);
        if (a === b && b === c && c === d) continue;
        const e = [];
        if (a !== b) e.push(crossing(i, j, 1, 0));
        if (b !== c) e.push(crossing(i + 1, j, 0, 1));
        if (c !== d) e.push(crossing(i, j + 1, 1, 0));
        if (d !== a) e.push(crossing(i, j, 0, 1));
        if (e.length === 2) link(e[0], e[1]);
        else { link(e[0], e[a ? 3 : 1]); link(e[2], e[a ? 1 : 3]); }
      }
    }
    const paths = [];
    const seen = new Set();
    const walk = start => {
      const out = [start];
      seen.add(start);
      let here = start;
      for (;;) {
        const next = links.get(here).find(q => !seen.has(q));
        if (next === undefined) break;
        seen.add(next);
        out.push(next);
        here = next;
      }
      const loop = out.length > 2 && links.get(here).includes(start);
      paths.push({ points: out.map(id => points.get(id)), closed: loop });
    };
    links.forEach((near, id) => { if (near.length === 1 && !seen.has(id)) walk(id); });
    links.forEach((near, id) => { if (!seen.has(id)) walk(id); });
    return paths;
  }

  /* ---------- Label placement: a pure function ---------- */
  const COMPASS = ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'];
  const overlap = (a, b, gap = 0) =>
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + gap) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + gap);

  function candidates(item, env) {
    const { w, h, x, y } = item;
    const r = item.r === undefined ? 9 : item.r;
    const m = env.margin === undefined ? 4 : env.margin;
    const list = [];
    const add = (cx, cy, base) => {
      const left = cx - w / 2;
      const top = cy - h / 2;
      const nx = clamp(left, m, Math.max(m, env.width - m - w));
      const ny = clamp(top, m, Math.max(m, env.height - m - h));
      const push = Math.abs(nx - left) + Math.abs(ny - top);
      list.push({ x: nx, y: ny, w, h, base: base + (push ? 3 + push * 0.6 : 0) });
    };
    const prefer = item.prefer === undefined ? 'ne' : item.prefer;
    if (prefer === 'c') {
      add(x, y, 0);
      if (!item.pin) [[0, -1], [0, 1], [1, 0], [-1, 0]].forEach(d => add(x + d[0] * w * 0.7, y + d[1] * h * 0.9, 9));
      return list;
    }
    const home = typeof prefer === 'number' ? prefer : Math.max(0, COMPASS.indexOf(prefer)) * Math.PI / 4;
    [r, r + 13].forEach((radius, ring) => {
      for (let k = 0; k < 8; k++) {
        const a = home + k * Math.PI / 4;
        const ux = Math.cos(a);
        const uy = -Math.sin(a);
        const turnCost = Math.min(k, 8 - k) * 2.4;
        /* An edge or corner of the box touches the circle of this radius; the choice varies smoothly with the angle. */
        add(x + ux * radius + clamp(ux * 1.4143, -1, 1) * w / 2, y + uy * radius + clamp(uy * 1.4143, -1, 1) * h / 2, turnCost + ring * 5);
        if (item.pin) return;
      }
    });
    return list;
  }

  /* items: { w, h, x, y, r, prefer, priority, pin, prev }. env: { width, height, margin, knobs, boxes, density }.
     Returns { x, y, w, h, index, hidden } for each item. `prev` is the index chosen last time; it wins near-ties. */
  function solveLabels(items, env) {
    const knobs = (env.knobs || []).map(k => ({ x: k.x - k.r, y: k.y - k.r, w: 2 * k.r, h: 2 * k.r }));
    const boxes = env.boxes || [];
    const sets = items.map(item => {
      const list = candidates(item, env);
      list.forEach((c, i) => {
        const area = c.w * c.h || 1;
        knobs.forEach(k => { const o = overlap(c, k); if (o > 0) c.base += 40 + 160 * o / area; });
        boxes.forEach(b => { const o = overlap(c, b); if (o > 0) c.base += 14 + 60 * o / area; });
        if (env.density && !item.ignoreStrokes) c.base += Math.min(20, env.density(c.x, c.y, c.w, c.h) * 1.3);
        if (item.prev === i) c.base -= 7;
      });
      return list;
    });
    const order = items.map((_, i) => i).sort((a, b) => (items[b].priority || 0) - (items[a].priority || 0) || a - b);
    const pick = new Array(items.length).fill(-1);
    for (let pass = 0; pass < 4; pass++) {
      let moved = false;
      order.forEach((i, rank) => {
        let best = -1;
        let bestCost = Infinity;
        sets[i].forEach((c, k) => {
          let cost = c.base;
          order.forEach((j, other) => {
            if (j === i || pick[j] < 0 || (pass === 0 && other > rank)) return;
            const d = sets[j][pick[j]];
            const o = overlap(c, d, 2);
            if (o > 0) cost += 60 + 240 * o / Math.min(c.w * c.h || 1, d.w * d.h || 1);
          });
          if (cost < bestCost - 1e-9) { bestCost = cost; best = k; }
        });
        if (best !== pick[i]) { pick[i] = best; moved = true; }
      });
      if (!moved) break;
    }
    const placed = items.map((item, i) => {
      const c = sets[i][pick[i]];
      return { x: c.x, y: c.y, w: c.w, h: c.h, index: pick[i], hidden: false };
    });
    order.forEach((i, rank) => {
      if (items[i].pin) return;
      const p = placed[i];
      const hit = order.slice(0, rank).some(j => !placed[j].hidden && overlap(p, placed[j]) > 2)
        || order.slice(rank + 1).some(j => items[j].pin && overlap(p, placed[j]) > 2)
        || knobs.some(k => overlap(p, k) > 0.4 * Math.min(p.w * p.h, k.w * k.h));
      if (hit) p.hidden = true;
    });
    return placed;
  }

  /* Coarse occupancy counts of stroke samples, so the solver can ask how busy a box is. */
  function densityGrid(samples, width, height) {
    const size = 8;
    const cols = Math.ceil(width / size) + 1;
    const rows = Math.ceil(height / size) + 1;
    const cells = new Uint8Array(cols * rows);
    samples.forEach(list => list.forEach(p => {
      const i = Math.floor(p[0] / size);
      const j = Math.floor(p[1] / size);
      if (i >= 0 && j >= 0 && i < cols && j < rows) cells[j * cols + i] = 1;
    }));
    return (x, y, w, h) => {
      let sum = 0;
      for (let j = Math.max(0, Math.floor((y + 3) / size)); j <= Math.min(rows - 1, Math.floor((y + h - 3) / size)); j++) {
        for (let i = Math.max(0, Math.floor((x + 1) / size)); i <= Math.min(cols - 1, Math.floor((x + w - 1) / size)); i++) sum += cells[j * cols + i];
      }
      return sum;
    };
  }
  function trace(points, gap = 7) {
    const out = [];
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      const n = Math.min(200, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap)) || 1;
      for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
    }
    if (points.length) out.push(points[points.length - 1]);
    return out;
  }

  /* ---------- Shared page observers ---------- */
  const themed = new Set();
  if (hasDom && typeof MutationObserver === 'function') {
    new MutationObserver(() => themed.forEach(fn => fn())).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  const fonted = new Set();
  if (hasDom && document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', () => fonted.forEach(fn => fn()));
  }

  let serial = 0;

  /* Animates numbers, and arrays of numbers with a fixed length. */
  const springy = (a, b) => (typeof a === 'number' && typeof b === 'number' && Number.isFinite(a) && Number.isFinite(b))
    || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.length > 0 && a.concat(b).every(Number.isFinite));
  const same = (a, b) => a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => same(v, b[i])));
  function morph(from, to, options, write) {
    const list = Array.isArray(to);
    return motion().tween(list ? Object.assign({}, from) : from, list ? Object.assign({}, to) : to,
      Object.assign({}, options, { onUpdate: v => write(list ? to.map((_, i) => v[i]) : v) }));
  }

  /* ---------- Figure ---------- */
  function create(container, options = {}) {
    const id = `mf${++serial}`;
    const view0 = options.view || { x: [-5, 5], y: [-3, 3] };
    const target = Object.assign({}, options.state);
    const live = Object.assign({}, options.state);
    const limits = options.limits || {};
    const discrete = new Set(options.discrete || []);
    const running = new Map();
    const listeners = {};
    const prims = [];
    const labels = [];
    const knobs = [];
    const followers = [];
    const cleanup = [];
    const cache = { live: null, target: null, text: null };
    let T;
    let axesSpec = null;
    let steps = null;
    let frameJob = null;
    let force = true;
    let started = false;
    let destroyed = false;
    let locked = !!options.locked;
    let changed = null;
    let dragging = 0;
    let quiet = null;
    let hasFocusable = false;

    const rootEl = html('div', 'mf');
    const stage = html('div', 'mf-stage');
    const canvasLayer = html('div', 'mf-canvases');
    const svgEl = svg('svg', { class: 'mf-svg', role: 'img', focusable: 'false' });
    const labelLayer = html('div', 'mf-labels');
    const knobLayer = html('div', 'mf-knobs');
    labelLayer.setAttribute('aria-hidden', 'true');
    if (options.hue) rootEl.setAttribute('data-hue', options.hue);
    if (locked) rootEl.classList.add('mf-locked');
    const defs = svg('defs');
    const clip = svg('clipPath', { id: `${id}-clip` });
    const clipRect = svg('rect');
    clip.appendChild(clipRect);
    const hatch = svg('pattern', { id: `${id}-hatch`, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    hatch.appendChild(svg('line', { x1: 0, y1: 0, x2: 0, y2: 7, stroke: 'var(--fig-ink)', 'stroke-width': 2, 'stroke-opacity': 0.4 }));
    defs.append(clip, hatch);
    svgEl.appendChild(defs);
    const layers = {};
    ['back', 'grid', 'fill', 'main', 'front', 'top'].forEach(name => {
      layers[name] = svg('g', { class: `mf-layer mf-layer-${name}` });
      svgEl.appendChild(layers[name]);
    });
    stage.append(canvasLayer, svgEl, labelLayer, knobLayer);
    rootEl.appendChild(stage);
    if (container && container.appendChild) container.appendChild(rootEl);

    /* ----- State ----- */
    const expand = raw => {
      const out = Object.assign({}, raw);
      if (options.derive) Object.assign(out, options.derive(out) || {});
      return out;
    };
    const stale = () => { cache.live = cache.target = cache.text = null; };
    const liveState = () => cache.live || (cache.live = running.size ? expand(live) : targetState());
    const targetState = () => cache.target || (cache.target = expand(target));
    /* Text reads snapped values at their destination, so a readout never shows the frames of a snap. */
    const textState = () => {
      if (cache.text) return cache.text;
      const snapping = [...running].filter(([, r]) => r.snap);
      if (!snapping.length) return (cache.text = liveState());
      const mix = Object.assign({}, live);
      snapping.forEach(([key]) => { mix[key] = target[key]; });
      return (cache.text = expand(mix));
    };
    const emit = (type, ...args) => (listeners[type] || []).slice().forEach(fn => fn(...args));

    function invalidate(all) {
      if (all) force = true;
      if (!frameJob && !destroyed) frameJob = motion().frame(() => { frameJob = null; render(); });
    }
    function limit(key, value) {
      const range = limits[key];
      return range && typeof value === 'number' ? clamp(value, range[0], range[1]) : value;
    }
    function set(patch, o = {}) {
      if (destroyed) return fig;
      const next = typeof patch === 'function' ? patch(targetState()) : patch;
      const spring = o.animate === true ? 'glide' : o.animate || null;
      Object.keys(next || {}).forEach(key => {
        const value = limit(key, next[key]);
        if (value === undefined) return;
        const run = running.get(key);
        if (same(target[key], value) && (run || same(live[key], value))) {
          if (run && !spring) { run.tween.stop(); running.delete(key); live[key] = value; stale(); invalidate(); }
          return;
        }
        target[key] = value;
        const velocity = run ? run.tween.velocity() : 0;
        if (run) { run.tween.stop(); running.delete(key); }
        if (spring && !discrete.has(key) && springy(live[key], value)) {
          const entry = { snap: spring === 'snap' };
          running.set(key, entry);
          const write = v => { live[key] = v; stale(); invalidate(); };
          entry.tween = morph(live[key], value, {
            spring, velocity, duration: o.duration, ease: o.ease,
            onComplete: () => { if (running.get(key) === entry) running.delete(key); live[key] = target[key]; stale(); invalidate(); }
          }, write);
          if (entry.tween.done) { running.delete(key); live[key] = value; }
        } else live[key] = value;
        changed = { source: o.source || (changed && changed.source) || 'program', silent: !!o.silent };
      });
      if (changed) { stale(); invalidate(); }
      return fig;
    }
    function follow(fn, spring) {
      const f = { fn, spring: spring || 'glide', goal: fn(targetState(), fig) };
      f.value = f.goal;
      followers.push(f);
      const read = () => f.value;
      read.goal = () => f.goal;
      return read;
    }
    function advanceFollowers() {
      followers.forEach(f => {
        const goal = f.fn(targetState(), fig);
        if (same(goal, f.goal)) return;
        const velocity = f.tween && !f.tween.done ? f.tween.velocity() : 0;
        if (f.tween) f.tween.stop();
        f.goal = goal;
        if (!started || !springy(f.value, goal)) { f.value = goal; return; }
        f.tween = morph(f.value, goal, { spring: f.spring, velocity }, v => { f.value = v; invalidate(); });
      });
    }

    /* ----- Layout ----- */
    function axisSteps(t) {
      const spec = axesSpec || {};
      const given = Array.isArray(spec.step) ? spec.step : [spec.step, spec.step];
      const auto = (axis, scale, gap) => {
        let s = given[axis];
        if (axis === 0 && spec.pi && !s) s = Math.PI / 2;
        if (!s) return niceStep(gap / scale);
        for (let k = 0; s * scale < (axis ? 20 : 26) && k < 8; k++) s *= 2;
        return s;
      };
      return [auto(0, t.sx, 46), auto(1, t.sy, 36)];
    }
    const tickText = (v, axis, step) => {
      const spec = axesSpec || {};
      if (spec.tick) return String(spec.tick(v, axis === 0 ? 'x' : 'y'));
      if ((spec.pi === true && axis === 0) || spec.pi === 'both' || (spec.pi === 'y' && axis === 1)) {
        const q = Math.round(v / (Math.PI / 12));
        if (!q) return '0';
        const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
        const d = g(q, 12);
        const top = Math.abs(q / d);
        return `${q < 0 ? '−' : ''}${top === 1 ? '' : top}π${12 / d === 1 ? '' : `/${12 / d}`}`;
      }
      const digits = Math.max(0, Math.min(6, -Math.floor(Math.log10(step) + 1e-9)));
      return format(v, Math.abs(step * Math.pow(10, digits) - Math.round(step * Math.pow(10, digits))) > 1e-6 ? digits + 1 : digits);
    };
    let cap = 0;
    function layout(width) {
      const w = width || stage.clientWidth || (container && container.clientWidth) || options.width || 600;
      let view = typeof view0 === 'function' ? view0(w, options.state || {}) : view0;
      const base = {
        width: w, equal: options.equal, minHeight: options.minHeight || 220, maxHeight: options.maxHeight || 440, pad: options.pad,
        height: typeof options.height === 'function' ? options.height(w, options.state || {}) : options.height, cap
      };
      /* A view as wide as the stage is laid out in pixels. A limit shortens it, and its panes share what is left. */
      const pixels = view.x[0] === 0 && view.y[0] === 0 && Math.abs(view.x[1] - w) < 1;
      if (cap && pixels) view = { x: view.x, y: [0, Math.min(view.y[1], Math.max(160, cap))] };
      let t = fit(view, base);
      /* Panes stacked for a phone become too small in a short space. Side by side they keep their size. */
      let flat = false;
      if (cap && !pixels && w < 480 && typeof view0 === 'function' && t.height > w * 0.8) {
        const wide = view0(640, options.state || {});
        const ratio = v => (v.y[1] - v.y[0]) / (v.x[1] - v.x[0]);
        if (ratio(wide) < ratio(view) * 0.6) { view = wide; flat = true; base.minHeight = 160; t = fit(view, base); }
      }
      if (axesSpec && axesSpec.numbers !== false) {
        const ax = t.X(clamp(0, view.x[0], view.x[1]));
        const ay = t.Y(clamp(0, view.y[0], view.y[1]));
        const pad = Object.assign({}, t.pad);
        const edge = {};
        const st = axisSteps(t);
        if (ay > t.height - 24) { pad.b = Math.max(pad.b, 28); edge.b = true; }
        if (ax < 32) {
          const widest = Math.max(...[view.y[0], view.y[1]].map(v => tickText(Math.round(v / st[1]) * st[1], 1, st[1]).length));
          pad.l = Math.max(pad.l, 12 + widest * 7.6);
          edge.l = true;
        }
        if (edge.b || edge.l) t = fit(view, Object.assign(base, { pad, edge }));
      }
      T = t;
      steps = axisSteps(T);
      fig.width = T.width;
      fig.height = T.height;
      fig.narrow = T.width < 480 && !flat;
      fig.unit = T.sx;
      fig.bounds = T.bounds;
      stage.style.height = `${T.height}px`;
      svgEl.setAttribute('width', T.width);
      svgEl.setAttribute('height', T.height);
      const p = T.plot;
      Object.entries({ x: p.x0, y: p.y0, width: p.x1 - p.x0, height: p.y1 - p.y0 }).forEach(([k, v]) => clipRect.setAttribute(k, n2(v)));
      force = true;
    }

    /* ----- Values ----- */
    const val = (v, s) => (typeof v === 'function' ? v(s, fig) : v);
    /* Points, vectors, and knobs carry `at`. Arrays have a native `at`, so exclude them. */
    const anchored = v => !!v && !Array.isArray(v) && typeof v.at === 'function';
    const pt = (p, s) => {
      if (anchored(p)) return p.at(s);
      const q = val(p, s);
      if (anchored(q)) return q.at(s);
      return Array.isArray(q) ? [Number(val(q[0], s)), Number(val(q[1], s))] : [NaN, NaN];
    };
    const pts = (list, s) => (val(list, s) || []).map(p => pt(p, s));
    const PX = p => T.px(p);
    const moves = (v, depth = 0) => typeof v === 'function' || (!!v && typeof v === 'object' && depth < 4
      && (anchored(v) || Object.keys(v).some(k => moves(v[k], depth + 1))));
    function put(el, name, value) {
      const memo = el.mfMemo || (el.mfMemo = {});
      if (memo[name] === value) return;
      memo[name] = value;
      if (value === null || value === undefined || value === false) el.removeAttribute(name);
      else el.setAttribute(name, value);
    }
    const color = name => PAINTS[name] || 'var(--hue)';

    /* Maps shared options to paint attributes. `d` holds the defaults of the primitive. */
    function dress(el, o, s, d = {}) {
      const hue = val(o.hue, s) || d.hue;
      put(el, 'data-hue', hue || null);
      const fillOpt = o.fill === undefined ? d.fill : val(o.fill, s);
      let fill = 'none';
      let alpha = null;
      if (fillOpt === true) { fill = PAINTS.hue; alpha = 'var(--fig-fill-alpha)'; }
      else if (typeof fillOpt === 'number') { fill = PAINTS.hue; alpha = fillOpt; }
      else if (fillOpt === 'solid') fill = PAINTS.hue;
      else if (fillOpt === 'hatch') fill = `url(#${id}-hatch)`;
      else if (fillOpt) fill = color(fillOpt);
      put(el, 'fill', fill);
      put(el, 'fill-opacity', alpha);
      const strokeOpt = o.stroke === undefined ? (d.stroke || (fillOpt ? 'ink' : hue ? 'hue' : 'ink')) : val(o.stroke, s);
      put(el, 'stroke', strokeOpt === false ? 'none' : color(strokeOpt));
      const width = o.width === undefined ? d.width || 2 : val(o.width, s);
      put(el, 'stroke-width', n2(width));
      const dash = val(o.dash, s);
      put(el, 'stroke-dasharray', dash ? (dash === true ? `${n2(width * 2.6)} ${n2(width * 2.6)}` : String(dash)) : null);
      const opacity = val(o.opacity, s);
      put(el, 'opacity', opacity === undefined || opacity === 1 ? null : Math.round(opacity * 1000) / 1000);
    }

    /* ----- Primitives ----- */
    function add(spec) {
      const o = spec.options || {};
      const el = spec.el || svg(spec.tag || 'path');
      const p = {
        el, update: spec.update, options: o, visible: true, marks: null, boxes: null, anchor: null, first: true,
        dynamic: spec.dynamic !== false, press: null, vis: o.show === undefined ? null : o.show, failed: false,
        filled: !!(o.fill || spec.filled)
      };
      el.classList.add('mf-el');
      if (spec.clip) el.setAttribute('clip-path', `url(#${id}-clip)`);
      if (spec.framed && o.frame !== false) stage.classList.add('mf-framed');
      if (!spec.detached) (layers[o.layer || spec.layer || 'main'] || layers.main).appendChild(el);
      const api = {
        el,
        at: spec.at,
        show(value = true) { p.vis = value; p.first = true; invalidate(); return api; },
        pulse() { pulse(el); return api; },
        drawOn(spring) { return drawOn(p, spring); },
        remove() { el.remove(); prims.splice(prims.indexOf(p), 1); labels.slice().forEach(l => { if (l.owner === p) dropLabel(l); }); invalidate(); },
        onPress(fn, opts = {}) { pressable(p, fn, opts); return api; }
      };
      p.api = api;
      prims.push(p);
      if (o.label !== undefined && spec.anchored !== false) {
        const rich0 = o.label && typeof o.label === 'object' && !Array.isArray(o.label) ? o.label : { tex: o.label };
        attach(p, rich0.tex, Object.assign({ hue: o.labelHue || (o.hue === 'muted' ? undefined : o.hue) }, rich0));
      }
      if (started) invalidate();
      return api;
    }
    function pulse(el) {
      if (motion().reduced() || !el.classList) return;
      el.classList.remove('mf-pulse');
      if (el.getBoundingClientRect) el.getBoundingClientRect();
      el.classList.add('mf-pulse');
      const stop = motion().after(700, () => el.classList.remove('mf-pulse'));
      cleanup.push(stop);
    }
    function drawOn(p, spring) {
      const el = p.el;
      const plainPath = el.tagName === 'path' && !p.options.dash && !p.options.fill;
      if (!plainPath) return motion().animate(el, { opacity: [0, 1] }, { spring: spring || 'glide' });
      el.setAttribute('pathLength', '1');
      const paintAt = v => { el.style.strokeDasharray = '1 1'; el.style.strokeDashoffset = String(1 - v); };
      if (!motion().reduced()) paintAt(0);
      const run = motion().tween(0, 1, {
        spring: spring || 'glide', onUpdate: paintAt,
        onComplete: () => { el.removeAttribute('pathLength'); el.style.strokeDasharray = ''; el.style.strokeDashoffset = ''; }
      });
      cleanup.push(run.stop);
      return run;
    }
    function pressable(p, fn, opts) {
      const el = p.el;
      p.press = opts;
      hasFocusable = true;
      svgEl.setAttribute('role', 'group');
      el.classList.add('mf-press');
      el.setAttribute('role', opts.role || 'button');
      el.setAttribute('tabindex', locked ? '-1' : '0');
      const fire = event => {
        if (locked) return;
        if (event.preventDefault) event.preventDefault();
        used();
        fn(targetState(), fig);
      };
      el.addEventListener('click', fire);
      el.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') fire(event); });
      p.dynamic = true;
    }
    function refresh(p, s, all) {
      const visible = p.vis === null ? true : !!val(p.vis, s);
      if (visible !== p.visible || p.first) {
        p.visible = visible;
        p.el.classList.toggle('mf-off', !visible);
        put(p.el, 'aria-hidden', visible ? null : 'true');
      }
      if (p.press && (visible || p.first)) {
        const name = val(p.press.label, textState());
        if (name) put(p.el, 'aria-label', plain(name));
        if (p.press.pressed) put(p.el, p.press.role === 'switch' || p.press.role === 'checkbox' ? 'aria-checked' : 'aria-pressed', String(!!val(p.press.pressed, s)));
        put(p.el, 'tabindex', visible && !locked ? '0' : '-1');
      }
      if (!visible && !p.first) return;
      if (!all && !p.dynamic && !p.first) return;
      p.first = false;
      p.update(s, p);
    }

    /* A list of elements reused between frames: bars, dots. */
    function pool(tag, layer, o, update) {
      const g = svg('g');
      const nodes = [];
      return add({
        el: g, options: o, layer, filled: true,
        update(s, p) {
          let used = 0;
          p.marks = [];
          update(s, p, () => {
            if (!nodes[used]) { nodes[used] = svg(tag, { class: 'mf-el' }); g.appendChild(nodes[used]); }
            const el = nodes[used++];
            put(el, 'display', null);
            return el;
          });
          for (let i = used; i < nodes.length; i++) put(nodes[i], 'display', 'none');
          const opacity = val(o.opacity, s);
          put(g, 'opacity', opacity === undefined || opacity === 1 ? null : n2(opacity));
        }
      });
    }

    const straight = (o, resolve, extra = {}) => add(Object.assign({
      options: o, dynamic: true,
      update(s, p) {
        const ends = resolve(s).map(PX);
        const ok = ends.every(finite);
        put(p.el, 'd', ok ? pathOf(ends) : '');
        dress(p.el, o, s, { width: 2.5, stroke: o.hue ? 'hue' : 'ink' });
        p.marks = ok ? trace(ends.map(e => [clamp(e[0], -50, T.width + 50), clamp(e[1], -50, T.height + 50)])) : null;
        if (ok) p.anchor = sideAnchor(ends[0], ends[1], o);
      }
    }, extra));
    function sideAnchor(a, b, o) {
      const t = o.labelAt === undefined ? 0.5 : o.labelAt;
      const angle = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) + (o.labelSide === 'right' ? -1 : 1) * Math.PI / 2;
      return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), r: 7, prefer: angle };
    }
    /* The part of the infinite line through p and q inside the plot, from parameter `from` on. */
    function through(p, q, from) {
      const d = [q[0] - p[0], q[1] - p[1]];
      if (!Math.hypot(d[0], d[1])) return [[NaN, NaN], [NaN, NaN]];
      let lo = from;
      let hi = Infinity;
      const { x, y } = T.bounds;
      [[p[0], d[0], x], [p[1], d[1], y]].forEach(([o, v, r]) => {
        if (Math.abs(v) < 1e-12) { if (o < r[0] || o > r[1]) hi = -Infinity; return; }
        const a = (r[0] - o) / v;
        const b = (r[1] - o) / v;
        lo = Math.max(lo, Math.min(a, b));
        hi = Math.min(hi, Math.max(a, b));
      });
      return lo < hi ? [lo, hi].map(k => [p[0] + d[0] * k, p[1] + d[1] * k]) : [[NaN, NaN], [NaN, NaN]];
    }
    const centerOf = points => {
      let a = 0;
      let x = 0;
      let y = 0;
      points.forEach((p, i) => {
        const q = points[(i + 1) % points.length];
        const c = p[0] * q[1] - q[0] * p[1];
        a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c;
      });
      if (Math.abs(a) < 1e-6) return points.reduce((m, p) => [m[0] + p[0] / points.length, m[1] + p[1] / points.length], [0, 0]);
      return [x / (3 * a), y / (3 * a)];
    };
    const shape = (o, resolve, closed) => add({
      options: o,
      update(s, p) {
        const list = resolve(s).map(PX);
        const ok = list.length > 1 && list.every(finite);
        put(p.el, 'd', ok ? pathOf(list, closed) : '');
        dress(p.el, o, s, { width: closed ? 2 : 2.5, stroke: closed ? undefined : o.hue ? 'hue' : 'ink' });
        p.marks = ok ? trace(closed ? list.concat([list[0]]) : list) : null;
        if (ok) { const c = closed ? centerOf(list) : list[Math.floor(list.length / 2)]; p.anchor = { x: c[0], y: c[1], r: closed ? 0 : 7, prefer: closed ? 'c' : 'ne' }; }
      }
    });

    function arrow(from, to, width, size) {
      const dx = to[0] - from[0];
      const dy = to[1] - from[1];
      const len = Math.hypot(dx, dy);
      if (!(len > 0.5)) return null;
      const head = Math.min(size, len * 0.62);
      const u = [dx / len, dy / len];
      const base = [to[0] - u[0] * head, to[1] - u[1] * head];
      const half = head * 0.46;
      return {
        shaft: [from, [base[0] + u[0] * head * 0.2, base[1] + u[1] * head * 0.2]],
        head: [to, [base[0] - u[1] * half, base[1] + u[0] * half], [base[0] + u[1] * half, base[1] - u[0] * half]]
      };
    }
    function arcPath(c, rx, ry, a0, a1, rotate = 0) {
      const sweep = a1 - a0;
      const n = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI * 0.75)));
      const at = a => {
        const x = Math.cos(a) * rx;
        const y = Math.sin(a) * ry;
        return [c[0] + x * Math.cos(rotate) - y * Math.sin(rotate), c[1] - (x * Math.sin(rotate) + y * Math.cos(rotate))];
      };
      let d = `M${at(a0).map(n2).join(' ')}`;
      for (let i = 1; i <= n; i++) d += `A${n2(rx)} ${n2(ry)} ${n2(-rotate * 180 / Math.PI)} 0 ${sweep > 0 ? 0 : 1} ${at(a0 + sweep * i / n).map(n2).join(' ')}`;
      const count = Math.max(1, Math.ceil(Math.abs(sweep) * Math.max(rx, ry) / 8));
      const marks = Array.from({ length: count + 1 }, (_, i) => at(a0 + sweep * i / count));
      return { d, marks, at };
    }

    const draw = {
      grid(o = {}) {
        return add({
          options: Object.assign({ stroke: 'grid' }, o), layer: 'grid', dynamic: moves(o), clip: true, framed: !o.dots,
          update(s, p) {
            const given = val(o.step, s);
            const st = Array.isArray(given) ? given : given ? [given, given] : steps;
            const { x, y } = T.bounds;
            const { x0, x1, y0, y1 } = T.plot;
            let d = '';
            const xs = [];
            const ys = [];
            for (let i = Math.ceil(x[0] / st[0] - 1e-9); i * st[0] <= x[1] + 1e-9 && xs.length < 400; i++) xs.push(T.X(i * st[0]));
            for (let j = Math.ceil(y[0] / st[1] - 1e-9); j * st[1] <= y[1] + 1e-9 && ys.length < 400; j++) ys.push(T.Y(j * st[1]));
            if (o.dots) ys.forEach(b => xs.forEach(a => { d += `M${n2(a)} ${n2(b)}h0`; }));
            else {
              xs.forEach(a => { d += `M${n2(a)} ${n2(y0)}V${n2(y1)}`; });
              ys.forEach(b => { d += `M${n2(x0)} ${n2(b)}H${n2(x1)}`; });
            }
            put(p.el, 'd', d);
            put(p.el, 'fill', 'none');
            put(p.el, 'stroke', o.dots ? 'var(--fig-grid-strong)' : 'var(--fig-grid)');
            put(p.el, 'stroke-width', o.dots ? 3.5 : 1.25);
            put(p.el, 'opacity', val(o.opacity, s));
          }
        });
      },

      axes(o = {}) {
        axesSpec = o;
        layout(T.width);
        const g = svg('g', { class: 'mf-axes' });
        const line = svg('path', { fill: 'none', stroke: 'var(--fig-axis)', 'stroke-width': 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        const texts = [];
        g.appendChild(line);
        const axis = add({
          el: g, options: o, layer: 'grid', dynamic: false, anchored: false,
          update(s, p) {
            const { x0, x1, y0, y1 } = T.plot;
            const ax = clamp(T.X(clamp(0, T.view.x[0], T.view.x[1])), x0, x1);
            const ay = clamp(T.Y(clamp(0, T.view.y[0], T.view.y[1])), y0, y1);
            const hasX = o.x !== false;
            const hasY = o.y !== false;
            const right = x1 - 5;
            const top = y0 + 5;
            let d = '';
            if (hasX) d += `M${n2(x0)} ${n2(ay)}H${n2(right)}M${n2(right - 6)} ${n2(ay - 4.5)}L${n2(right)} ${n2(ay)}L${n2(right - 6)} ${n2(ay + 4.5)}`;
            if (hasY) d += `M${n2(ax)} ${n2(y1)}V${n2(top)}M${n2(ax - 4.5)} ${n2(top + 6)}L${n2(ax)} ${n2(top)}L${n2(ax + 4.5)} ${n2(top + 6)}`;
            const list = [];
            const numbers = o.numbers !== false;
            const corner = hasX && hasY && ax > x0 + 2 && ay < y1 - 2;
            if (hasX) {
              for (let i = Math.ceil(T.bounds.x[0] / steps[0] - 1e-9); i * steps[0] <= T.bounds.x[1] + 1e-9; i++) {
                const v = i * steps[0];
                const at = T.X(v);
                if (at > right - 9 || at < x0 - 1) continue;
                if (Math.abs(at - ax) > 1 || !hasY) d += `M${n2(at)} ${n2(ay - 3.5)}v7`;
                if (numbers && !(i === 0 && corner) && at > 8) list.push([tickText(v, 0, steps[0]), at, ay + 17, 'middle']);
              }
            }
            if (hasY) {
              for (let j = Math.ceil(T.bounds.y[0] / steps[1] - 1e-9); j * steps[1] <= T.bounds.y[1] + 1e-9; j++) {
                const v = j * steps[1];
                const at = T.Y(v);
                if (at < top + 9 || at > y1 + 1) continue;
                if (Math.abs(at - ay) > 1 || !hasX) d += `M${n2(ax - 3.5)} ${n2(at)}h7`;
                if (numbers && !(j === 0 && hasX && (corner || ay >= y1 - 2)) && at < T.height - 6) list.push([tickText(v, 1, steps[1]), ax - 8, at + 4.5, 'end']);
              }
            }
            put(line, 'd', d);
            /* Drop numbers that would touch: keep every k-th on the x axis. */
            const widest = Math.max(0, ...list.filter(t => t[3] === 'middle').map(t => t[0].length)) * 7.4 + 8;
            const every = Math.max(1, Math.ceil(widest / (steps[0] * T.sx)));
            const kept = list.filter(t => t[3] !== 'middle' || every === 1 || Math.round((T.world([t[1], 0])[0]) / steps[0]) % every === 0);
            kept.forEach((t, i) => {
              if (!texts[i]) { texts[i] = svg('text', { class: 'mf-tick' }); g.appendChild(texts[i]); }
              const el = texts[i];
              if (el.mfText !== t[0]) { el.textContent = t[0]; el.mfText = t[0]; }
              put(el, 'x', n2(t[1])); put(el, 'y', n2(t[2])); put(el, 'text-anchor', t[3]); put(el, 'display', null);
            });
            for (let i = kept.length; i < texts.length; i++) put(texts[i], 'display', 'none');
            p.boxes = kept.map(t => { const w = t[0].length * 7.2; return { x: t[3] === 'end' ? t[1] - w : t[1] - w / 2, y: t[2] - 11, w, h: 14 }; });
            p.marks = trace([[x0, ay], [right, ay]], 9).concat(hasY ? trace([[ax, y1], [ax, top]], 9) : []);
            p.ends = { x: [right, ay], y: [ax, top] };
          }
        });
        const owner = prims[prims.length - 1];
        if (o.xLabel) attach({ get anchor() { return owner.ends && { x: owner.ends.x[0], y: owner.ends.x[1], r: 6, prefer: 'nw' }; }, visible: true }, o.xLabel, { priority: 5, axis: true });
        if (o.yLabel) attach({ get anchor() { return owner.ends && { x: owner.ends.y[0], y: owner.ends.y[1], r: 8, prefer: 'se' }; }, visible: true }, o.yLabel, { priority: 5, axis: true });
        return axis;
      },

      curve(f, o = {}) {
        return add({
          options: o, clip: true,
          update(s, p) {
            const range = val(o.domain, s) || T.bounds.x;
            const a = Math.max(T.bounds.x[0], val(range[0], s));
            const b = Math.min(T.bounds.x[1], val(range[1], s));
            const runs = b > a ? sampleCurve(x => f(x, s), a, b, T) : [];
            put(p.el, 'd', runs.map(r => pathOf(r)).join(''));
            dress(p.el, o, s, { width: 3, stroke: 'hue' });
            p.marks = [].concat(...runs.map(r => trace(r)));
            const at = val(o.labelAt, s);
            const lx = at === undefined ? lerp(a, b, 0.82) : at;
            const ly = f(lx, s);
            const q = PX([lx, ly]);
            p.anchor = finite(q) && q[1] > -4 && q[1] < T.height + 4 ? { x: q[0], y: q[1], r: 8, prefer: 'ne' } : null;
          }
        });
      },

      parametric(f, range, o = {}) {
        return add({
          options: o, clip: o.clip !== false,
          update(s, p) {
            const r = val(range, s);
            const [a, b] = [val(r[0], s), val(r[1], s)];
            const n = o.samples || 240;
            const runs = [];
            let run = [];
            for (let i = 0; i <= n; i++) {
              const q = f(lerp(a, b, i / n), s);
              if (finite(q)) run.push(PX(q));
              else { if (run.length > 1) runs.push(run); run = []; }
            }
            if (run.length > 1) runs.push(run);
            put(p.el, 'd', runs.map(q => pathOf(q, o.closed)).join(''));
            dress(p.el, o, s, { width: 3, stroke: o.fill ? 'ink' : 'hue' });
            p.marks = [].concat(...runs.map(q => trace(q)));
            const at = val(o.labelAt, s);
            const q = f(at === undefined ? lerp(a, b, 0.8) : at, s);
            p.anchor = finite(q) ? { x: PX(q)[0], y: PX(q)[1], r: 8, prefer: 'ne' } : null;
          }
        });
      },

      area(f, g, range, o = {}) {
        const low = typeof g === 'function' ? g : () => g || 0;
        const el = svg('g');
        const parts = [svg('path'), svg('path')];
        el.append(...parts);
        return add({
          el, options: o, layer: 'fill', clip: true, filled: true,
          update(s, p) {
            const r = val(range, s) || T.bounds.x;
            let [a, b] = [val(r[0], s), val(r[1], s)];
            if (a > b) [a, b] = [b, a];
            a = Math.max(a, T.bounds.x[0]);
            b = Math.min(b, T.bounds.x[1]);
            const n = clamp(Math.ceil((b - a) * T.sx / 2.5), 2, 600);
            const sides = [[], []];
            let sum = [0, 0, 0];
            if (b > a) {
              for (let i = 0; i <= n; i++) {
                const x = lerp(a, b, i / n);
                const y1 = Number(f(x, s));
                const y0 = Number(low(x, s));
                if (!Number.isFinite(y1) || !Number.isFinite(y0)) continue;
                sides[0].push([x, o.hueBelow ? Math.max(y1, y0) : y1, y0]);
                sides[1].push([x, Math.min(y1, y0), y0]);
                const w = Math.abs(y1 - y0);
                sum = [sum[0] + w, sum[1] + w * x, sum[2] + w * (y1 + y0) / 2];
              }
            }
            parts.forEach((part, k) => {
              const side = k === 0 || o.hueBelow ? sides[k] : [];
              const yy = v => clamp(T.Y(v), -2 * T.height, 3 * T.height);
              const up = side.map(q => [T.X(q[0]), yy(q[1])]);
              const down = side.map(q => [T.X(q[0]), yy(q[2])]).reverse();
              put(part, 'd', side.length > 1 ? pathOf(up.concat(down), true) : '');
              dress(part, Object.assign({}, o, k ? { hue: o.hueBelow } : {}, { opacity: undefined }), s, { fill: true, stroke: 'none' });
            });
            put(el, 'opacity', val(o.opacity, s));
            p.anchor = sum[0] > 0 ? { x: T.X(sum[1] / sum[0]), y: T.Y(sum[2] / sum[0]), r: 0, prefer: 'c' } : null;
          }
        });
      },

      segment: (p, q, o = {}) => straight(o, s => [pt(p, s), pt(q, s)]),
      line: (p, q, o = {}) => straight(o, s => through(pt(p, s), pt(q, s), -Infinity)),
      ray: (p, q, o = {}) => straight(o, s => through(pt(p, s), pt(q, s), 0)),
      polyline: (points, o = {}) => shape(o, s => pts(points, s), false),
      polygon: (points, o = {}) => shape(o, s => pts(points, s), true),

      rect(p, w, h, o = {}) {
        return add({
          tag: 'rect', options: o,
          update(s, prim) {
            const c = pt(p, s);
            const ww = val(w, s);
            const hh = val(h, s);
            const x = o.center ? c[0] - ww / 2 : c[0];
            const y = o.center ? c[1] - hh / 2 : c[1];
            const a = PX([Math.min(x, x + ww), Math.max(y, y + hh)]);
            const pw = Math.abs(ww) * T.sx;
            const ph = Math.abs(hh) * T.sy;
            const ok = finite(a) && Number.isFinite(pw + ph);
            put(prim.el, 'x', n2(ok ? a[0] : 0)); put(prim.el, 'y', n2(ok ? a[1] : 0));
            put(prim.el, 'width', n2(ok ? pw : 0)); put(prim.el, 'height', n2(ok ? ph : 0));
            put(prim.el, 'rx', n2(Math.min(o.round === undefined ? 2 : val(o.round, s), pw / 2, ph / 2) || 0));
            dress(prim.el, o, s, {});
            prim.marks = ok ? trace([a, [a[0] + pw, a[1]], [a[0] + pw, a[1] + ph], [a[0], a[1] + ph], a]) : null;
            prim.anchor = { x: a[0] + pw / 2, y: a[1] + ph / 2, r: 0, prefer: 'c' };
          }
        });
      },

      circle: (c, r, o = {}) => draw.ellipse(c, r, r, o),
      ellipse(c, rx, ry, o = {}) {
        return add({
          options: o,
          update(s, p) {
            const q = PX(pt(c, s));
            const a = Math.max(0, val(rx, s) * T.sx) || 0;
            const b = Math.max(0, val(ry, s) * T.sy) || 0;
            const turn = val(o.rotate, s) || 0;
            const ok = finite(q);
            dress(p.el, o, s, {});
            if (!ok || !a || !b) { put(p.el, 'd', ''); p.marks = p.anchor = null; return; }
            const path = arcPath(q, a, b, 0, TAU, turn);
            put(p.el, 'd', `${path.d}Z`);
            p.marks = path.marks;
            if (o.labelAt === undefined) p.anchor = { x: q[0], y: q[1], r: 0, prefer: 'c' };
            else { const la = val(o.labelAt, s); const e = path.at(la); p.anchor = { x: e[0], y: e[1], r: 7, prefer: la }; }
          }
        });
      },
      arc(c, r, from, to, o = {}) {
        return add({
          options: o,
          update(s, p) {
            const q = PX(pt(c, s));
            const rr = val(r, s) * (o.px ? 1 : T.sx);
            const [a0, a1] = [val(from, s), val(to, s)];
            if (!finite(q) || !(rr >= 0) || !Number.isFinite(a0 + a1)) { put(p.el, 'd', ''); p.marks = p.anchor = null; return; }
            const path = arcPath(q, rr, o.px || options.equal ? rr : rr * T.sy / T.sx, a0, a1);
            const close = o.close === 'sector' ? `L${n2(q[0])} ${n2(q[1])}Z` : o.close === 'chord' ? 'Z' : '';
            put(p.el, 'd', path.d + close);
            dress(p.el, o, s, { width: 2.5, stroke: o.fill ? 'ink' : o.hue ? 'hue' : 'ink' });
            p.marks = path.marks;
            const mid = (a0 + a1) / 2;
            const e = path.at(mid);
            p.anchor = { x: e[0], y: e[1], r: 7, prefer: mid };
          }
        });
      },

      angle(a, v, b, o = {}) {
        return add({
          options: o,
          update(s, p) {
            const [pa, pv, pb] = [a, v, b].map(q => PX(pt(q, s)));
            const da = Math.hypot(pa[0] - pv[0], pa[1] - pv[1]);
            const db = Math.hypot(pb[0] - pv[0], pb[1] - pv[1]);
            if (!(da > 3) || !(db > 3)) { put(p.el, 'd', ''); p.anchor = p.marks = null; return; }
            const a0 = Math.atan2(pv[1] - pa[1], pa[0] - pv[0]);
            let sweep = Math.atan2(pv[1] - pb[1], pb[0] - pv[0]) - a0;
            sweep = ((sweep % TAU) + TAU) % TAU;
            if (!o.reflex && sweep > Math.PI + 1e-9) sweep -= TAU;
            const r = Math.min(o.r || 26, 0.55 * Math.min(da, db));
            const right = o.square !== false && Math.abs(Math.abs(sweep) - Math.PI / 2) < 0.005;
            if (right) {
              const k = r * 0.68;
              const u = [Math.cos(a0) * k, -Math.sin(a0) * k];
              const w = [Math.cos(a0 + sweep) * k, -Math.sin(a0 + sweep) * k];
              put(p.el, 'd', pathOf([pv, [pv[0] + u[0], pv[1] + u[1]], [pv[0] + u[0] + w[0], pv[1] + u[1] + w[1]], [pv[0] + w[0], pv[1] + w[1]]], true));
            } else put(p.el, 'd', `${arcPath(pv, r, r, a0, a0 + sweep).d}L${n2(pv[0])} ${n2(pv[1])}Z`);
            dress(p.el, o, s, { fill: true, stroke: 'hue', width: 2 });
            const mid = a0 + sweep / 2;
            p.anchor = { x: pv[0] + Math.cos(mid) * r, y: pv[1] - Math.sin(mid) * r, r: Math.abs(sweep) < 0.7 ? 9 : 4, prefer: mid };
          }
        });
      },

      vector(from, to, o = {}) {
        const g = svg('g');
        const shaft = svg('path', { 'stroke-linecap': 'round' });
        const head = svg('path', { 'stroke-linejoin': 'round' });
        g.append(shaft, head);
        return add({
          el: g, options: o,
          at: s => pt(to, s || liveState()),
          update(s, p) {
            const [a, b] = [PX(pt(from, s)), PX(pt(to, s))];
            const width = o.width === undefined ? 3.5 : val(o.width, s);
            const shapeOf = finite(a) && finite(b) ? arrow(a, b, width, o.head || 8 + width * 2) : null;
            const look = Object.assign({}, o, { fill: undefined, opacity: undefined });
            put(shaft, 'd', shapeOf ? pathOf(shapeOf.shaft) : '');
            put(head, 'd', shapeOf ? pathOf(shapeOf.head, true) : '');
            dress(shaft, look, s, { width: 3.5, stroke: 'hue' });
            dress(head, Object.assign({}, look, { width: 1.5, dash: null, fill: o.stroke || (o.hue === 'ink' ? 'ink' : 'solid') }), s, { stroke: 'hue' });
            put(g, 'opacity', val(o.opacity, s));
            p.marks = shapeOf ? trace([a, b]) : null;
            if (!shapeOf) { p.anchor = null; return; }
            const angle = Math.atan2(a[1] - b[1], b[0] - a[0]);
            p.anchor = o.labelAt === undefined ? { x: b[0], y: b[1], r: 8, prefer: angle } : sideAnchor(a, b, Object.assign({}, o, { labelAt: val(o.labelAt, s) }));
          }
        });
      },

      field(f, o = {}) {
        const g = svg('g');
        const parts = [0.4, 0.6, 0.8, 1].map(alpha => { const el = svg('path', { opacity: alpha, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); g.appendChild(el); return el; });
        return add({
          el: g, options: o, layer: 'fill', clip: true, framed: true, dynamic: f.length > 2 || moves(o),
          update(s) {
            const gap = val(o.spacing, s) || (fig.narrow ? 32 : 38);
            const { x0, x1, y0, y1 } = T.plot;
            const nx = Math.max(2, Math.round((x1 - x0) / gap));
            const ny = Math.max(2, Math.round((y1 - y0) / gap));
            const list = [];
            for (let j = 0; j < ny; j++) {
              for (let i = 0; i < nx; i++) {
                const c = [lerp(x0, x1, (i + 0.5) / nx), lerp(y0, y1, (j + 0.5) / ny)];
                const w = T.world(c);
                const v = f(w[0], w[1], s);
                if (!finite(v)) continue;
                const e = [v[0] * T.sx, -v[1] * T.sy];
                const size = Math.hypot(e[0], e[1]);
                if (size > 1e-9) list.push([c, [e[0] / size, e[1] / size], Math.hypot(v[0], v[1])]);
              }
            }
            const sorted = list.map(q => q[2]).sort((a, b) => a - b);
            const max = val(o.max, s) || sorted[Math.floor(sorted.length * 0.92)] || 1;
            const d = parts.map(() => '');
            list.forEach(([c, u, m]) => {
              const k = Math.min(1, m / max);
              const len = gap * 0.78 * (o.normalize ? 1 : Math.max(0.16, Math.sqrt(k)));
              const a = arrow([c[0] - u[0] * len / 2, c[1] - u[1] * len / 2], [c[0] + u[0] * len / 2, c[1] + u[1] * len / 2], 2, 7);
              if (a) d[Math.min(3, Math.floor(k * 4))] += pathOf(a.shaft) + pathOf(a.head, true);
            });
            parts.forEach((el, i) => { put(el, 'd', d[i]); put(el, 'data-hue', val(o.hue, s) || null); put(el, 'stroke', PAINTS.hue); put(el, 'fill', PAINTS.hue); put(el, 'stroke-width', o.width || 1.75); });
            put(g, 'opacity', val(o.opacity, s));
          }
        });
      },

      point(p, o = {}) {
        return add({
          tag: 'circle', options: o, layer: 'front', filled: true,
          at: s => pt(p, s || liveState()),
          update(s, prim) {
            const q = PX(pt(p, s));
            const r = o.r === undefined ? 6 : val(o.r, s);
            const ok = finite(q);
            put(prim.el, 'cx', n2(ok ? q[0] : -99)); put(prim.el, 'cy', n2(ok ? q[1] : -99)); put(prim.el, 'r', n2(Math.max(0, r)));
            const open = val(o.open, s);
            dress(prim.el, o, s, open ? { fill: 'paper', stroke: 'hue', width: 2.5 } : { fill: o.hue ? 'solid' : 'ink', stroke: 'paper', width: 2 });
            prim.anchor = ok ? { x: q[0], y: q[1], r: r + 4, prefer: 'ne' } : null;
            prim.boxes = ok ? [{ x: q[0] - r, y: q[1] - r, w: 2 * r, h: 2 * r }] : null;
          }
        });
      },

      dots(list, o = {}) {
        return pool('circle', 'front', o, (s, p, take) => {
          (val(list, s) || []).forEach((d, i) => {
            const item = Array.isArray(d) ? { x: d[0], y: d[1], r: d[2], hue: d[3] } : d;
            const r = item.r === undefined ? (o.r === undefined ? 5 : val(o.r, s)) : item.r;
            const q = PX([item.x, item.y]);
            if (!finite(q) || !(r > 0.05)) return;
            const el = take();
            put(el, 'cx', n2(q[0])); put(el, 'cy', n2(q[1])); put(el, 'r', n2(r));
            dress(el, Object.assign({}, o, item, { opacity: item.opacity }), s, { fill: 'solid', stroke: 'none', width: 1.5 });
            if (i % 3 === 0) p.marks.push(q);
          });
        });
      },

      /* Rectangles given by center, size, and turn: { x, y, w, h, turn, hue, fill, opacity }. For area models and dissections. */
      tiles(list, o = {}) {
        return pool('path', 'main', o, (s, p, take) => {
          (val(list, s) || []).forEach(item => {
            const w = item.w === undefined ? 1 : item.w;
            const h = item.h === undefined ? w : item.h;
            if (!(w > 1e-6) || !(h > 1e-6) || !Number.isFinite(item.x + item.y + w + h)) return;
            const c = Math.cos(item.turn || 0);
            const q = Math.sin(item.turn || 0);
            const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(k => [k[0] * w / 2, k[1] * h / 2]).map(k => PX([item.x + k[0] * c - k[1] * q, item.y + k[0] * q + k[1] * c]));
            const el = take();
            put(el, 'd', pathOf(corners, true));
            dress(el, Object.assign({}, o, item, { width: item.line === undefined ? o.width : item.line }), s, { fill: 'solid', stroke: 'ink', width: 1.75 });
            p.marks.push(...trace(corners.concat([corners[0]]), 16));
          });
        });
      },

      bars(list, o = {}) {
        return pool('path', 'fill', o, (s, p, take) => {
          const base = val(o.base, s) || 0;
          const gap = o.gap === undefined ? 3 : o.gap;
          const start = val(o.from, s) || 0;
          const step = val(o.step, s) || 1;
          p.values = [];
          (val(list, s) || []).forEach((d, i) => {
            const item = d && typeof d === 'object' ? d : { y: d };
            const x = item.x === undefined ? start + i * step : item.x;
            const w = item.width === undefined ? (o.barWidth === undefined ? step : val(o.barWidth, s)) : item.width;
            const y0 = item.base === undefined ? base : item.base;
            const y1 = o.stack ? y0 + item.y : item.y;
            const left = T.X(x - w / 2) + gap / 2;
            const right = T.X(x + w / 2) - gap / 2;
            const [a, b] = [T.Y(y0), T.Y(y1)];
            if (!Number.isFinite(left + right + a + b)) return;
            const el = take();
            const r = Math.min(o.round === undefined ? 5 : o.round, Math.max(0, right - left) / 2, Math.abs(b - a));
            const k = b < a ? 1 : -1;
            put(el, 'd', `M${n2(left)} ${n2(a)}V${n2(b + k * r)}Q${n2(left)} ${n2(b)} ${n2(left + r)} ${n2(b)}H${n2(right - r)}Q${n2(right)} ${n2(b)} ${n2(right)} ${n2(b + k * r)}V${n2(a)}Z`);
            dress(el, Object.assign({}, o, item, { width: o.width, opacity: item.opacity }), s, { fill: 'solid', stroke: 'none' });
            p.marks.push([left, b], [(left + right) / 2, b], [right, b]);
          });
        });
      },

      measure(p, q, label, o = {}) {
        return add({
          options: Object.assign({ label }, o),
          update(s, prim) {
            const [a, b] = [PX(pt(p, s)), PX(pt(q, s))];
            const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
            if (!(len > 2)) { put(prim.el, 'd', ''); prim.anchor = prim.marks = null; return; }
            const off = o.offset === undefined ? 14 : val(o.offset, s);
            const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
            const n = [u[1], -u[0]];
            const A = [a[0] + n[0] * off, a[1] + n[1] * off];
            const B = [b[0] + n[0] * off, b[1] + n[1] * off];
            const tick = c => pathOf([[c[0] - n[0] * 5, c[1] - n[1] * 5], [c[0] + n[0] * 5, c[1] + n[1] * 5]]);
            put(prim.el, 'd', pathOf([A, B]) + tick(A) + tick(B));
            dress(prim.el, o, s, { width: 1.75, stroke: o.hue ? 'hue' : 'muted' });
            prim.marks = trace([A, B]);
            const side = off < 0 ? -1 : 1;
            prim.anchor = { x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2, r: 6, prefer: Math.atan2(-n[1] * side, n[0] * side) };
          }
        });
      },
      brace(p, q, label, o = {}) {
        return add({
          options: Object.assign({ label }, o),
          update(s, prim) {
            const [a, b] = [PX(pt(p, s)), PX(pt(q, s))];
            const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
            if (!(len > 6)) { put(prim.el, 'd', ''); prim.anchor = prim.marks = null; return; }
            const off = o.offset === undefined ? 7 : val(o.offset, s);
            const side = off < 0 ? -1 : 1;
            const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
            const n = [u[1] * side, -u[0] * side];
            const k = Math.min(7, len / 4);
            const at = (x, y) => `${n2(a[0] + u[0] * x + n[0] * (Math.abs(off) + y))} ${n2(a[1] + u[1] * x + n[1] * (Math.abs(off) + y))}`;
            const m = len / 2;
            put(prim.el, 'd', `M${at(0, 0)}Q${at(0, k)} ${at(k, k)}L${at(m - k, k)}Q${at(m, k)} ${at(m, 2 * k)}Q${at(m, k)} ${at(m + k, k)}L${at(len - k, k)}Q${at(len, k)} ${at(len, 0)}`);
            dress(prim.el, o, s, { width: 2, stroke: o.hue ? 'hue' : 'ink' });
            const tip = [a[0] + u[0] * m + n[0] * (Math.abs(off) + 2 * k), a[1] + u[1] * m + n[1] * (Math.abs(off) + 2 * k)];
            const flat = [0, len].map(x => [a[0] + u[0] * x + n[0] * (Math.abs(off) + k), a[1] + u[1] * x + n[1] * (Math.abs(off) + k)]);
            prim.marks = trace(flat);
            prim.anchor = { x: tip[0], y: tip[1], r: 6, prefer: Math.atan2(-n[1], n[0]) };
          }
        });
      },

      region(test, o = {}) {
        return add({
          options: o, layer: 'fill', clip: true, filled: true, dynamic: test.length > 2 || moves(o) || !!o.live,
          update(s, p) {
            const loops = isoline((x, y) => test(x, y, s), T, { closed: true, cell: o.cell || 6 });
            put(p.el, 'd', loops.filter(l => l.points.length > 2).map(l => pathOf(l.points, true)).join(''));
            put(p.el, 'fill-rule', 'evenodd');
            dress(p.el, o, s, { fill: true, stroke: 'none', width: 2 });
            const big = loops.slice().sort((a, b) => b.points.length - a.points.length)[0];
            if (big) { const c = centerOf(big.points); p.anchor = { x: c[0], y: c[1], r: 0, prefer: 'c' }; } else p.anchor = null;
          }
        });
      },
      contour(f, levels, o = {}) {
        const g = svg('g');
        const paths = [];
        return add({
          el: g, options: o, layer: 'fill', clip: true, dynamic: f.length > 2 || moves(o) || typeof levels === 'function' || !!o.live,
          update(s, p) {
            const list = [].concat(val(levels, s));
            p.marks = [];
            list.forEach((level, i) => {
              if (!paths[i]) { paths[i] = svg('path', { 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }); g.appendChild(paths[i]); }
              const lines = isoline((x, y) => f(x, y, s) - level, T, { cell: o.cell || 8, refine: false });
              put(paths[i], 'display', null);
              put(paths[i], 'd', lines.map(l => pathOf(l.points, l.closed)).join(''));
              dress(paths[i], Object.assign({}, o, { opacity: undefined, fill: undefined }), s, { width: 2, stroke: 'hue' });
              lines.forEach(l => { p.marks.push(...l.points); });
            });
            for (let i = list.length; i < paths.length; i++) put(paths[i], 'display', 'none');
            put(g, 'opacity', val(o.opacity, s));
          }
        });
      },

      heat(f, o = {}) {
        const canvas = html('canvas', 'mf-heat');
        canvasLayer.appendChild(canvas);
        const state = { palette: null };
        const repaint = () => { state.palette = null; prim.first = true; invalidate(); };
        themed.add(repaint);
        cleanup.push(() => themed.delete(repaint));
        const api = add({
          el: canvas, options: o, detached: true, framed: true, dynamic: f.length > 2 || moves(o) || !!o.live,
          update(s) {
            const { x0, x1, y0, y1 } = T.plot;
            const cell = o.cell || 4;
            const nx = Math.max(2, Math.round((x1 - x0) / cell));
            const ny = Math.max(2, Math.round((y1 - y0) / cell));
            const values = new Float64Array(nx * ny);
            let lo = Infinity;
            let hi = -Infinity;
            for (let j = 0; j < ny; j++) {
              for (let i = 0; i < nx; i++) {
                const w = T.world([lerp(x0, x1, (i + 0.5) / nx), lerp(y0, y1, (j + 0.5) / ny)]);
                const v = Number(f(w[0], w[1], s));
                values[j * nx + i] = v;
                if (Number.isFinite(v)) { if (v < lo) lo = v; if (v > hi) hi = v; }
              }
            }
            const range = val(o.range, s);
            if (range) [lo, hi] = range;
            else if (o.hueBelow) { hi = Math.max(Math.abs(lo), Math.abs(hi)); lo = -hi; }
            Object.assign(canvas.style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
            put(canvas, 'data-hue', val(o.hue, s) || null);
            const opacity = val(o.opacity, s);
            canvas.style.opacity = opacity === undefined ? '' : String(opacity);
            if (!canvas.getContext) return;
            canvas.width = nx;
            canvas.height = ny;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            const palette = state.palette || (state.palette = heatPalette(ctx, canvas, o));
            const image = ctx.createImageData(nx, ny);
            const span = hi - lo || 1;
            for (let k = 0; k < values.length; k++) {
              const v = values[k];
              if (!Number.isFinite(v)) continue;
              const c = palette[Math.round(clamp((v - lo) / span, 0, 1) * 255)];
              image.data[4 * k] = c[0]; image.data[4 * k + 1] = c[1]; image.data[4 * k + 2] = c[2]; image.data[4 * k + 3] = 255;
            }
            ctx.putImageData(image, 0, 0);
          }
        });
        const prim = prims[prims.length - 1];
        return api;
      },

      label(p, text, o = {}) {
        const owner = {
          visible: true, dynamic: true, vis: null, first: true, options: o, el: svg('g'), marks: null, boxes: null, anchor: null,
          update(s, me) {
            const q = PX(pt(p, s));
            const inside = finite(q) && q[0] > -2 && q[1] > -2 && q[0] < T.width + 2 && q[1] < T.height + 2;
            me.anchor = inside ? { x: q[0], y: q[1], r: o.r === undefined ? 9 : o.r, prefer: o.prefer || 'ne' } : null;
          }
        };
        if (o.show !== undefined) owner.vis = o.show;
        prims.push(owner);
        const item = attach(owner, text, Object.assign({}, o, { show: undefined }));
        if (started) invalidate();
        const api = {
          el: item.el, at: s => pt(p, s || liveState()),
          show(value = true) { owner.vis = value; owner.first = true; invalidate(); return api; },
          pulse() { pulse(item.inner); return api; },
          drawOn(spring) { return motion().animate(item.inner, { opacity: [0, 1], scale: [0.7, 1] }, { spring: spring || 'pop' }); },
          remove() { dropLabel(item); prims.splice(prims.indexOf(owner), 1); invalidate(); }
        };
        return api;
      },

      custom(drawFn, o = {}) {
        const g = svg('g');
        const ctx = {
          fig, group: g, memo: {}, px: p => PX(p), len: v => v * T.sx, color: name => color(name),
          el(tag, attrs = {}, children) {
            const node = svg(tag);
            const look = {};
            let styled = false;
            Object.keys(attrs).forEach(k => {
              if (['hue', 'fill', 'stroke', 'width', 'dash'].includes(k) && !(k === 'width' && ['rect', 'image', 'svg', 'pattern', 'foreignObject'].includes(tag))) { look[k] = attrs[k]; styled = true; }
              else if (k !== 'text' && attrs[k] !== undefined && attrs[k] !== null) node.setAttribute(k, attrs[k]);
            });
            if (tag === 'text') { node.setAttribute('fill', color(look.fill || 'ink')); if (look.hue) node.setAttribute('data-hue', look.hue); }
            else if (styled || tag !== 'g') dress(node, look, ctx.state, {});
            if (attrs.opacity !== undefined) node.setAttribute('opacity', attrs.opacity);
            if (attrs.text !== undefined) node.textContent = attrs.text;
            if (children) node.append(...[].concat(children));
            return node;
          }
        };
        return add({
          el: g, options: o, layer: 'main', dynamic: !o.static,
          update(s, p) {
            Object.assign(ctx, { state: s, width: T.width, height: T.height, unit: T.sx, narrow: fig.narrow });
            const out = drawFn(ctx);
            if (out) g.replaceChildren(...[].concat(out).filter(Boolean));
            p.marks = ctx.marks || null;
          }
        });
      }
    };

    function heatPalette(ctx, el, o) {
      const styles = getComputedStyle(el);
      const read = name => {
        ctx.fillStyle = styles.getPropertyValue(name).trim();
        const c = String(ctx.fillStyle);
        if (c[0] === '#') return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
        return (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
      };
      const paper = read('--fig-bg');
      const high = read('--hue');
      const low = o.hueBelow ? read(`--${o.hueBelow}`) : null;
      const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
      return Array.from({ length: 256 }, (_, i) => {
        const t = i / 255;
        if (!low) return mix(paper, high, t);
        return t < 0.5 ? mix(low, paper, t * 2) : mix(paper, high, t * 2 - 1);
      });
    }

    /* ----- Labels ----- */
    function attach(owner, text, o) {
      const el = html('div', 'mf-label');
      const inner = html('span', 'mf-label-in');
      el.appendChild(inner);
      if (o.chip) el.classList.add('mf-chip');
      if (o.size) el.classList.add(`mf-label-${o.size}`);
      if (o.text) el.classList.add('mf-label-text');
      labelLayer.appendChild(el);
      const item = { owner, text, o, el, inner, w: 0, h: 0, shown: null, index: undefined, place: null, shift: [0, 0], off: null };
      labels.push(item);
      return item;
    }
    function dropLabel(item) {
      item.el.remove();
      if (item.tween) item.tween.stop();
      labels.splice(labels.indexOf(item), 1);
    }
    function moveLabel(item) {
      item.el.style.transform = `translate(${n2(item.place.x + item.shift[0])}px, ${n2(item.place.y + item.shift[1])}px)`;
    }
    function placeLabels(s) {
      if (!labels.length) return;
      const words = textState();
      const fresh = [];
      labels.forEach(item => {
        const source = val(item.text, words);
        const text = source === null || source === undefined || source === '' ? '' : String(source);
        put(item.el, 'data-hue', val(item.o.hue, s) || null);
        /* A caption wraps inside the pane it names. */
        if (item.o.room !== undefined) {
          const room = Math.max(60, Math.round(val(item.o.room, s) || 0));
          if (room !== item.room) { item.room = room; item.w = 0; item.el.style.maxWidth = `${room}px`; item.el.style.whiteSpace = 'normal'; }
        }
        if (text !== item.shown) {
          item.shown = text;
          item.inner.innerHTML = item.o.text ? rich(text) : text ? tex(text) : '';
          fresh.push(item);
        } else if (!item.w && text) fresh.push(item);
      });
      fresh.forEach(item => { item.w = item.el.offsetWidth; item.h = item.el.offsetHeight; });
      const active = labels.filter(item => item.shown && item.owner.visible && item.owner.anchor && (item.o.show === undefined || val(item.o.show, s)));
      const samples = [];
      const boxes = [];
      prims.forEach(p => {
        if (!p.visible) return;
        if (p.marks) samples.push(p.marks);
        if (p.boxes) boxes.push(...p.boxes);
      });
      const items = active.map(item => {
        const a = item.owner.anchor;
        const chosen = val(item.o.prefer, s);
        const prefer = chosen === undefined || chosen === null ? a.prefer : chosen;
        const centered = prefer === 'c';
        const bare = item.o.halo === undefined ? centered : !item.o.halo;
        if (bare !== item.bare) { item.bare = bare; item.el.classList.toggle('mf-bare', bare); }
        return {
          w: item.w, h: item.h, x: a.x, y: a.y, r: item.o.r === undefined ? a.r : val(item.o.r, s), prefer,
          priority: item.o.priority === undefined ? 1 : val(item.o.priority, s), pin: item.o.pin, prev: item.index, ignoreStrokes: centered
        };
      });
      const solved = solveLabels(items, {
        width: T.width, height: T.height, boxes,
        knobs: knobs.filter(k => k.visible).map(k => ({ x: k.pos[0], y: k.pos[1], r: 14 })),
        density: densityGrid(samples, T.width, T.height)
      });
      const keep = new Set();
      active.forEach((item, i) => {
        const next = solved[i];
        const before = item.place;
        const jumped = before && !before.hidden && item.index !== undefined && next.index !== item.index && !next.hidden;
        if (jumped && started && !motion().reduced()) {
          item.shift = [before.x + item.shift[0] - next.x, before.y + item.shift[1] - next.y];
          if (item.tween) item.tween.stop();
          item.tween = motion().tween({ x: item.shift[0], y: item.shift[1] }, { x: 0, y: 0 }, {
            spring: 'snap', onUpdate: v => { item.shift = [v.x, v.y]; if (item.place) moveLabel(item); }
          });
        }
        item.place = next;
        item.index = next.index;
        moveLabel(item);
        if (!next.hidden) keep.add(item);
      });
      labels.forEach(item => {
        const off = !keep.has(item);
        if (off !== item.off) { item.off = off; item.el.classList.toggle('mf-off', off); }
        if (off && !active.includes(item)) { item.place = null; item.index = undefined; }
      });
    }

    /* ----- Knobs ----- */
    function used() { rootEl.classList.add('mf-used'); }
    draw.handle = function handle(o = {}) {
      const el = html('div', 'mf-knob');
      el.setAttribute('role', 'slider');
      el.setAttribute('tabindex', locked ? '-1' : '0');
      if (o.hue && typeof o.hue === 'string') el.setAttribute('data-hue', o.hue);
      if (o.axis) el.setAttribute('data-axis', o.axis);
      knobLayer.appendChild(el);
      const part = (v, s) => (typeof v === 'string' ? s[v] : Number(val(v, s)) || 0);
      const at = s0 => { const s = s0 || liveState(); return o.at ? pt(o.at, s) : [part(o.x, s), part(o.y, s)]; };
      const knob = { el, pos: [0, 0], visible: true, o, at };
      knobs.push(knob);
      const keys = [o.key, typeof o.x === 'string' ? o.x : null, typeof o.y === 'string' ? o.y : null].filter(Boolean);

      const roundTo = (v, step) => (step ? Number((Math.round(v / step) * step).toPrecision(12)) : v);
      function patchFor(world, source) {
        const s = targetState();
        const now = at(s);
        let q = [o.axis === 'y' ? now[0] : world[0], o.axis === 'x' ? now[1] : world[1]];
        const low = T.world([12, T.height - 12]);
        const high = T.world([T.width - 12, 12]);
        q = [clamp(q[0], low[0], high[0]), clamp(q[1], low[1], high[1])];
        if (o.constrain) q = o.constrain(q, s) || q;
        const snap = o.key ? null : o.snap;
        if (typeof snap === 'function') q = snap(q, s) || q;
        else if (Array.isArray(snap)) q = [roundTo(q[0], snap[0]), roundTo(q[1], snap[1])];
        else if (snap) q = [roundTo(q[0], snap), roundTo(q[1], snap)];
        let patch;
        if (o.to) patch = Object.assign({}, o.to(q, s));
        else {
          patch = {};
          if (typeof o.x === 'string') patch[o.x] = q[0];
          if (typeof o.y === 'string') patch[o.y] = q[1];
        }
        if (o.key && o.snap && source === 'pointer' && Number.isFinite(patch[o.key])) patch[o.key] = typeof o.snap === 'function' ? o.snap(patch[o.key], s) : roundTo(patch[o.key], o.snap);
        return patch;
      }
      const commit = (patch, animate) => {
        set(patch, { animate, source: 'learner' });
        if (o.onDrag) o.onDrag(targetState(), fig);
      };

      function begin(event) {
        if (locked || (event.button !== undefined && event.button > 0)) return;
        /* Hit areas of close knobs overlap; the nearest center wins. */
        const box = stage.getBoundingClientRect();
        const at0 = [event.clientX - box.left, event.clientY - box.top];
        const near = knobs.filter(k => k.visible).sort((a, b) =>
          Math.hypot(a.pos[0] - at0[0], a.pos[1] - at0[1]) - Math.hypot(b.pos[0] - at0[0], b.pos[1] - at0[1]))[0];
        (near || knob).grab(event, at0);
      }
      knob.grab = (event, start) => {
        if (knob.drag) return;
        if (event.preventDefault) event.preventDefault();
        const grip = [start[0] - knob.pos[0], start[1] - knob.pos[1]];
        dragging += 1;
        used();
        el.classList.add('mf-grab');
        if (el.focus) el.focus({ preventScroll: true });
        try { if (el.setPointerCapture) el.setPointerCapture(event.pointerId); } catch (error) { /* synthetic pointer */ }
        const move = e => {
          if (e.pointerId !== event.pointerId) return;
          const box = stage.getBoundingClientRect();
          commit(patchFor(T.world([e.clientX - box.left - grip[0], e.clientY - box.top - grip[1]]), 'pointer'), o.snap ? 'snap' : null);
        };
        const end = e => {
          if (e && e.pointerId !== undefined && e.pointerId !== event.pointerId) return;
          ['pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'].forEach((t, i) => el.removeEventListener(t, i ? end : move));
          knob.drag = null;
          dragging -= 1;
          el.classList.remove('mf-grab');
          if (o.release && !destroyed) commit(o.release(targetState(), fig) || {}, 'snap');
          release('learner');
        };
        el.addEventListener('pointermove', move);
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => el.addEventListener(t, end));
        knob.drag = end;
      };
      el.addEventListener('pointerdown', begin);
      el.addEventListener('keydown', event => {
        const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
        if (!dir || locked) return;
        event.preventDefault();
        event.stopPropagation();
        used();
        const times = event.shiftKey ? 10 : 1;
        if (o.key) {
          const range = limits[o.key];
          const step = o.step || (typeof o.snap === 'number' ? o.snap : 0) || (range ? (range[1] - range[0]) / 50 : 0.1);
          commit({ [o.key]: Number((targetState()[o.key] + (dir[0] + dir[1]) * step * times).toPrecision(12)) }, 'snap');
          return;
        }
        const pair = Array.isArray(o.step) ? o.step : o.step ? [o.step, o.step] : Array.isArray(o.snap) ? o.snap : typeof o.snap === 'number' ? [o.snap, o.snap]
          : [niceStep(9 / T.sx), niceStep(9 / T.sy)];
        const now = at(targetState());
        commit(patchFor([now[0] + dir[0] * pair[0] * times, now[1] + dir[1] * pair[1] * times], 'key'), 'snap');
      });

      const owner = {
        el, options: o, dynamic: true, vis: o.show === undefined ? null : o.show, visible: true, first: true, marks: null, boxes: null, anchor: null,
        update(s, p) {
          const q = PX(at(s));
          if (!finite(q)) return;
          knob.pos = q;
          el.style.transform = `translate(${n2(q[0])}px, ${n2(q[1])}px)`;
          p.anchor = { x: q[0], y: q[1], r: 20, prefer: 'ne' };
          if (typeof o.hue === 'function') put(el, 'data-hue', o.hue(s, fig) || null);
          const now = targetState();
          const main = keys[0];
          const value = main !== undefined && Number.isFinite(now[main]) ? now[main] : at(now)[o.axis === 'y' ? 1 : 0];
          put(el, 'aria-valuenow', String(Number(Number(value).toPrecision(6))));
          const range = limits[main];
          put(el, 'aria-valuemin', range ? String(range[0]) : null);
          put(el, 'aria-valuemax', range ? String(range[1]) : null);
          put(el, 'aria-valuetext', plain(o.valueText ? o.valueText(now) : o.key ? format(value) : `${o.axis === 'y' ? '' : `x ${format(at(now)[0])}`}${o.axis ? '' : ', '}${o.axis === 'x' ? '' : `y ${format(at(now)[1])}`}`));
          if (locked !== p.locked) { p.locked = locked; el.setAttribute('tabindex', locked ? '-1' : '0'); if (locked) el.setAttribute('aria-disabled', 'true'); else el.removeAttribute('aria-disabled'); }
        }
      };
      prims.push(owner);
      knob.owner = owner;
      const name = o.name || (typeof o.label === 'string' ? plain(o.label) : '');
      el.setAttribute('aria-label', name ? (o.name ? name : `Drag ${name}`) : 'Draggable point');
      if (o.label) {
        const spec = typeof o.label === 'object' ? o.label : { tex: o.label };
        attach(owner, spec.tex, Object.assign({ hue: o.hue, priority: 3 }, spec));
      }
      if (started) invalidate();
      const api = {
        el, at,
        show(value = true) { owner.vis = value; owner.first = true; invalidate(); return api; },
        pulse() { pulse(el); return api; },
        drawOn(spring) { return motion().animate(el, { opacity: [0, 1] }, { spring }); },
        remove() { el.remove(); knobs.splice(knobs.indexOf(knob), 1); prims.splice(prims.indexOf(owner), 1); labels.slice().forEach(l => { if (l.owner === owner) dropLabel(l); }); invalidate(); }
      };
      return api;
    };

    /* ----- Frame ----- */
    function release(source) {
      if (destroyed) return;
      emit('release', targetState(), { source });
      settleNow(source);
    }
    function settleNow(source) {
      if (quiet) { quiet(); quiet = null; }
      describe();
      emit('settle', targetState(), { source });
    }
    /* Settles after 250 ms without a change, once nothing is dragged or moving. */
    function waitForRest(source) {
      if (quiet) quiet();
      quiet = motion().after(250, () => {
        quiet = null;
        if (dragging || running.size) waitForRest(source); else settleNow(source);
      });
    }
    function describe() {
      const text = val(options.describe, targetState());
      if (text) svgEl.setAttribute('aria-label', plain(text));
    }
    function render() {
      if (destroyed) return;
      if (frameJob) { frameJob(); frameJob = null; }
      advanceFollowers();
      const s = liveState();
      const all = force;
      force = false;
      prims.slice().forEach(p => {
        try { refresh(p, s, all); } catch (error) {
          if (!started) throw error;
          if (!p.failed) { p.failed = true; if (root.console) root.console.error('MathFig: a primitive failed to draw.', error); }
        }
      });
      knobs.forEach(k => { k.visible = k.owner.visible; });
      placeLabels(s);
      const first = !started;
      started = true;
      emit('render', textState());
      if (first) describe();
      if (changed) {
        const info = changed;
        changed = null;
        emit('change', targetState(), info);
        waitForRest(info.source);
      }
    }

    /* ----- Audit ----- */
    function audit() {
      const issues = [];
      const shown = labels.filter(l => l.place && !l.off && l.shown);
      const name = l => plain(l.shown) || 'label';
      shown.forEach((a, i) => {
        shown.slice(i + 1).forEach(b => {
          if (overlap(a.place, b.place) > 2) issues.push({ type: 'overlap', message: `Labels "${name(a)}" and "${name(b)}" overlap.` });
        });
        const p = a.place;
        if (p.x < -1 || p.y < -1 || p.x + p.w > T.width + 1 || p.y + p.h > T.height + 1) issues.push({ type: 'clip', message: `Label "${name(a)}" leaves the frame.` });
        knobs.filter(k => k.visible).forEach(k => {
          if (overlap(p, { x: k.pos[0] - 11, y: k.pos[1] - 11, w: 22, h: 22 }) > 24) issues.push({ type: 'knob', message: `Label "${name(a)}" covers a knob.` });
        });
      });
      labels.filter(l => l.shown && l.owner.visible && l.owner.anchor && l.off && !l.o.optional && (l.o.priority === undefined || val(l.o.priority, fig.state) > 0) && l.place && l.place.hidden)
        .forEach(l => issues.push({ type: 'hidden', message: `Label "${name(l)}" has no free position.` }));
      knobs.filter(k => k.visible).forEach(k => {
        if (!finite(k.pos) || k.pos[0] < 4 || k.pos[1] < 4 || k.pos[0] > T.width - 4 || k.pos[1] > T.height - 4) issues.push({ type: 'knob-frame', message: `Knob "${k.el.getAttribute('aria-label')}" is outside the frame.` });
      });
      return issues;
    }

    const fig = Object.assign({}, draw, {
      root: rootEl, stage, svg: svgEl, id,
      set, follow, audit, format,
      on(type, fn) {
        (listeners[type] = listeners[type] || []).push(fn);
        return () => { listeners[type] = listeners[type].filter(f => f !== fn); };
      },
      px: p => T.px(p),
      world: p => T.world(p),
      len: pixels => pixels / T.sx,
      invalidate: () => invalidate(true),
      render,
      release,
      used,
      lock(value = true) {
        locked = !!value;
        rootEl.classList.toggle('mf-locked', locked);
        if (locked) knobs.forEach(k => { if (k.drag) k.drag(); });
        invalidate(true);
        return fig;
      },
      /* The elements that carry the idea: marked `key: true`, else filled shapes and knobs. */
      keyElements() {
        const marked = prims.filter(p => p.visible && p.options && p.options.key && p.el);
        const pick = marked.length ? marked : prims.filter(p => p.visible && p.el && (p.filled || knobs.some(k => k.el === p.el)) && !p.options.optional).slice(-6);
        return pick.map(p => p.el);
      },
      onDestroy(fn) { cleanup.push(fn); },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        knobs.forEach(k => { if (k.drag) k.drag(); });
        if (frameJob) frameJob();
        if (quiet) quiet();
        running.forEach(r => r.tween && r.tween.stop());
        followers.forEach(f => f.tween && f.tween.stop());
        labels.forEach(l => l.tween && l.tween.stop());
        cleanup.splice(0).forEach(fn => { try { fn(); } catch (error) { if (root.console) root.console.error(error); } });
        Object.keys(listeners).forEach(k => { listeners[k] = []; });
        rootEl.remove();
      }
    });
    Object.defineProperties(fig, {
      state: { get: liveState }, target: { get: targetState }, textState: { get: textState }, locked: { get: () => locked }, pressable: { get: () => hasFocusable }
    });

    layout();
    if (hasDom && typeof ResizeObserver === 'function') {
      let width = 0;
      const observer = new ResizeObserver(entries => {
        const w = Math.round(entries[entries.length - 1].contentRect.width);
        if (!w || w === width) return;
        width = w;
        if (Math.abs(w - T.width) < 0.5) return;
        motion().frame(() => { if (!destroyed) { layout(w); render(); emit('resize', w); } });
      });
      observer.observe(stage);
      cleanup.push(() => observer.disconnect());
    }
    /* The page may be short of room. The scale shrinks and the width stays, so a square view shows more to its sides. */
    fig.limitHeight = px => { cap = px || 0; layout(T.width); render(); return fig; };
    const remeasure = () => { labels.forEach(l => { l.w = 0; }); invalidate(true); };
    fonted.add(remeasure);
    cleanup.push(() => fonted.delete(remeasure));
    /* A figure used without MathWidgets draws itself in the next frame. */
    invalidate(true);
    return fig;
  }

  root.MathFig = {
    create, fit, format, niceStep, sampleCurve, isoline, solveLabels, densityGrid, tex, rich, plain, hues: HUES.slice(),
    dom: { html, svg, headless: !hasDom, HeadlessNode }
  };
})(typeof window !== 'undefined' ? window : globalThis);
