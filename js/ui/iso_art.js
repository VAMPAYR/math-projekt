/* IsoArt: a procedural isometric illustration kit that shares the logo's projection.
   World axes: x runs down-right, y runs down-left, z runs up. The viewer looks along (-1, -1, -1).
   Every part is shaded with a nine-step ramp (classes s0 to s8) whose colors css/base.css mixes from
   the hue tokens, so one SVG string works in both themes. In each scene the marigold part is the idea. */
const IsoArt = (() => {
  'use strict';

  const U = 20;                       // pixels per world unit
  const COS = Math.cos(Math.PI / 6);
  const SPAN = Math.sqrt(1.5);        // projected radius of a unit sphere
  const EPS = 1e-6;
  let uid = 0;

  const rd = n => { const v = Math.round(n * 10) / 10; return v === 0 ? 0 : v; };
  const proj = p => [(p[0] - p[1]) * COS, (p[0] + p[1]) / 2 - p[2]];
  const px = q => `${rd(q[0] * U)} ${rd(q[1] * U)}`;
  const at = p => px(proj(p));
  const poly = pts => `M${pts.map(at).join('L')}Z`;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => add(a, b, -1);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  /* Ground point given in screen terms: h units to the right, v units down. */
  const ground = (h, v, z = 0) => [v + h / (2 * COS), v - h / (2 * COS), z];

  /* Shade by facing: up is lightest, the left face is the hue, the right face is darkest. */
  function tone(n) {
    const w = unit(n).map(v => Math.max(0, v) ** 2);
    return Math.round(8 * (w[1] / 2 + w[2]) / ((w[0] + w[1] + w[2]) || 1));
  }
  /* Continuous version of the ramp for curved parts: 0 is the right face, 1 is the lit top. */
  function shade(k) {
    const v = Math.max(0, Math.min(1, k));
    const low = v < 0.5;
    return `class="${low ? 'qa' : 'qb'}" style="--k:${Math.round((low ? 2 * v : 2 * v - 1) * 100)}%"`;
  }
  function normal(pts) {
    const n = [0, 0, 0];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      n[0] += (p[1] - q[1]) * (p[2] + q[2]);
      n[1] += (p[2] - q[2]) * (p[0] + q[0]);
      n[2] += (p[0] - q[0]) * (p[1] + q[1]);
    });
    return n;
  }
  function bounds(pts) {
    const b = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
    pts.forEach(p => p.forEach((v, i) => { b[2 * i] = Math.min(b[2 * i], v); b[2 * i + 1] = Math.max(b[2 * i + 1], v); }));
    return b;
  }
  function screen(b) {
    return [(b[0] - b[3]) * COS, (b[1] - b[2]) * COS, (b[0] + b[2]) / 2 - b[5], (b[1] + b[3]) / 2 - b[4]];
  }
  function smooth(pts, closed) {
    const q = pts.map(p => (p.length === 3 ? proj(p) : p));
    const n = q.length;
    const get = i => (closed ? q[(i + n) % n] : q[Math.max(0, Math.min(n - 1, i))]);
    let d = `M${px(q[0])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [a, b, c, e] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
      d += `C${px([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${px([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${px(c)}`;
    }
    return closed ? `${d}Z` : d;
  }
  function hull(points) {
    const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = list => list.reduce((h, q) => {
      while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
      h.push(q);
      return h;
    }, []);
    return half(p).slice(0, -1).concat(half(p.reverse()).slice(0, -1));
  }
  function ringPoints(c, u, v, r, n = 24, from = 0, to = 2 * Math.PI) {
    const full = Math.abs(to - from - 2 * Math.PI) < EPS;
    return range(full ? n : n + 1, i => {
      const t = from + (to - from) * i / n;
      return add(add(c, u, r * Math.cos(t)), v, r * Math.sin(t));
    });
  }
  function frame(axis) {
    const n = unit(axis);
    const u = unit(cross(Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], n));
    return [u, cross(n, u)];
  }

  /* ---------- Painter's order ---------- */
  function behind(a, b) {
    if (a.layer !== b.layer) return a.layer < b.layer ? 1 : -1;
    const [p, q] = [a.view, b.view];
    if (p[1] <= q[0] + EPS || q[1] <= p[0] + EPS || p[3] <= q[2] + EPS || q[3] <= p[2] + EPS) return 0;
    for (let i = 0; i < 6; i += 2) {
      if (a.box[i + 1] <= b.box[i] + EPS) return 1;
      if (b.box[i + 1] <= a.box[i] + EPS) return -1;
    }
    const depth = m => m.box.reduce((s, v) => s + v, 0);
    return depth(a) <= depth(b) ? 1 : -1;
  }
  function order(items) {
    const after = items.map(() => []);
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const c = behind(items[i], items[j]);
        if (c > 0) after[j].push(i);
        else if (c < 0) after[i].push(j);
      }
    }
    const state = new Uint8Array(items.length);
    const out = [];
    const visit = i => {
      if (state[i]) return;
      state[i] = 1;
      after[i].forEach(visit);
      out.push(items[i]);
    };
    items.forEach((_, i) => visit(i));
    return out;
  }

  /* ---------- Scene ---------- */
  class Scene {
    constructor(hue = 'cobalt') { this.hue = hue; this.items = []; this.shades = []; this.floor = ''; }

    put(svg, box, o = {}) {
      this.items.push({ svg, box, view: screen(box), layer: o.layer || 0, hue: o.hue || this.hue, cls: o.cls || '' });
      return this;
    }
    markup() {
      if (this.shades.length) {
        const id = `iso-g${++uid}`;
        const clip = this.floor ? `<clipPath id="${id}"><path d="${this.floor}"/></clipPath>` : '';
        this.put(`${clip}<g class="shade"${clip ? ` clip-path="url(#${id})"` : ''}><path d="${this.shades.join('')}"/></g>`, [0, 0, 0, 0, 0, 0], { layer: -1 });
        this.shades = [];
      }
      let html = '';
      let open = '';
      order(this.items).forEach(item => {
        const key = `${item.hue}|${item.cls}`;
        if (key !== open) {
          html += `${open ? '</g>' : ''}<g data-hue="${item.hue}"${item.cls ? ` class="${item.cls}"` : ''}>`;
          open = key;
        }
        html += item.svg;
      });
      return html + (open ? '</g>' : '');
    }
    /* A group sorts its own parts and moves as one; class "idea" is what lifts on hover. */
    group(cls, draw, o = {}) {
      const inner = new Scene(o.hue || this.hue);
      draw(inner);
      const box = bounds(inner.items.flatMap(({ box: b }) => [[b[0], b[2], b[4]], [b[1], b[3], b[5]]]));
      return this.put(`<g class="${cls}">${inner.markup()}</g>`, box, { layer: o.layer });
    }
    idea(draw, o) { return this.group('idea', draw, { hue: 'marigold', ...o }); }

    /* Convex or height-sorted faces given counterclockwise from outside. */
    faces(list, o = {}) {
      const svg = list.filter(f => dot(normal(f), [1, 1, 1]) > EPS)
        .map(f => `<path class="s${tone(normal(f))}" d="${poly(f)}"/>`).join('');
      return this.put(svg + (o.extra || ''), o.box || bounds(list.flat()), o);
    }
    box(x, y, z, w, d, h, o = {}) {
      const [X, Y, Z] = [x + w, y + d, z + h];
      let extra = '';
      if (o.cells) {
        const [nx, ny, nz] = o.cells;
        const seam = [];
        for (let i = 1; i < nx; i++) { const a = x + w * i / nx; seam.push([[a, y, Z], [a, Y, Z], [a, Y, z]]); }
        for (let i = 1; i < ny; i++) { const a = y + d * i / ny; seam.push([[x, a, Z], [X, a, Z], [X, a, z]]); }
        for (let i = 1; i < nz; i++) { const a = z + h * i / nz; seam.push([[x, Y, a], [X, Y, a], [X, y, a]]); }
        extra = `<path class="seam" d="${seam.map(l => `M${l.map(at).join('L')}`).join('')}"/>`;
      } else if (!o.flat && !o.cls && Math.min(w, d, h) > 0.2) {
        extra = `<path class="glint" d="M${[[x, Y, Z], [X, Y, Z], [X, y, Z]].map(at).join('L')}"/>`;
      }
      if (o.shadow) this.shadow([[x, y], [X, y], [X, Y], [x, Y]], h, z);
      return this.faces([
        [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]],
        [[x, Y, z], [x, Y, Z], [X, Y, Z], [X, Y, z]],
        [[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]]
      ], { ...o, extra: extra + (o.extra || ''), box: [x, X, y, Y, z, Z] });
    }
    /* Vertical prism over a counterclockwise ground polygon. */
    prism(pts, z0, z1, o = {}) {
      const side = pts.map((p, i) => {
        const q = pts[(i + 1) % pts.length];
        return [[...p, z0], [...q, z0], [...q, z1], [...p, z1]];
      });
      if (o.shadow) this.shadow(pts, z1 - z0, z0);
      return this.faces([pts.map(p => [...p, z1]), ...side], o);
    }
    shadow(pts, h, z = 0) {
      const k = Math.min(h, 3.4);
      const all = pts.concat(pts.map(p => [p[0] + 0.2 * k, p[1] - 0.42 * k])).map(p => proj([...p, z]));
      this.shades.push(`M${hull(all).map(px).join('L')}Z`);
      return this;
    }
    gradient(stops, attrs) {
      const id = `iso-g${++uid}`;
      return { id, def: `<linearGradient id="${id}" ${attrs}>${stops.map(([p, s]) => `<stop offset="${p}" class="c${s}"/>`).join('')}</linearGradient>` };
    }
    cylinder(x, y, z, r, h, o = {}) {
      const top = proj([x, y, z + h]);
      const [cx, cy, rx, ry, len] = [top[0] * U, top[1] * U, r * SPAN * U, r * SPAN * U / Math.sqrt(3), h * U].map(rd);
      const g = this.gradient([[0, 4], [0.3, 5], [0.62, 2], [1, 0]], 'x1="0" x2="1" y1="0" y2="0"');
      if (o.shadow) this.shadow(ringPoints([x, y, 0], [1, 0, 0], [0, 1, 0], r, 12).map(p => p.slice(0, 2)), h, z);
      const cap = o.cap === undefined ? 8 : o.cap;
      return this.put(`${g.def}<path fill="url(#${g.id})" d="M${rd(cx - rx)} ${cy}v${len}a${rx} ${ry} 0 0 0 ${rd(2 * rx)} 0v${rd(-len)}Z"/>`
        + `<ellipse class="s${cap}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`, [x - r, x + r, y - r, y + r, z, z + h], o);
    }
    cone(x, y, z, r, h, o = {}) {
      const c = proj([x, y, z]);
      const [rx, ry] = [r * SPAN, r * SPAN / Math.sqrt(3)];
      const tip = [c[0], c[1] - h];
      const down = h < 0;
      const t = Math.asin(Math.max(-1, Math.min(1, -ry / h)));
      const [a, b] = [[c[0] - rx * Math.cos(t), c[1] + ry * Math.sin(t)], [c[0] + rx * Math.cos(t), c[1] + ry * Math.sin(t)]];
      const g = this.gradient([[0, 5], [0.38, 6], [0.66, 2], [1, 0]], 'x1="0" x2="1" y1="0" y2="0"');
      if (o.shadow) this.shadow(ringPoints([x, y, 0], [1, 0, 0], [0, 1, 0], r, 12).map(p => p.slice(0, 2)), h * 0.6, z);
      const arc = `A${rd(rx * U)} ${rd(ry * U)} 0 ${down ? 0 : 1} 0 ${px(b)}`;
      const body = `${g.def}<path fill="url(#${g.id})" d="M${px(tip)}L${px(a)}${arc}Z"/>`;
      const lid = down ? `<ellipse class="s${o.cap === undefined ? 8 : o.cap}" cx="${rd(c[0] * U)}" cy="${rd(c[1] * U)}" rx="${rd(rx * U)}" ry="${rd(ry * U)}"/>` : '';
      return this.put(body + lid, [x - r, x + r, y - r, y + r, Math.min(z, z + h), Math.max(z, z + h)], o);
    }
    sphere(x, y, z, r, o = {}) {
      const c = proj([x, y, z]);
      const id = `iso-g${++uid}`;
      if (o.shadow) {
        this.shades.push(smooth(ringPoints([x + 0.2 * (z - r), y - 0.42 * (z - r), o.floor || 0], [1, 0, 0], [0, 1, 0], r, 12), true));
      }
      return this.put(`<radialGradient id="${id}" cx=".5" cy=".5" r=".62" fx=".34" fy=".26"><stop offset="0" class="c8"/><stop offset=".3" class="c7"/><stop offset=".62" class="c4"/><stop offset="1" class="c0"/></radialGradient>`
        + `<circle fill="url(#${id})" cx="${rd(c[0] * U)}" cy="${rd(c[1] * U)}" r="${rd(r * SPAN * U)}"/>`,
      [x - r, x + r, y - r, y + r, z - r, z + r], o);
    }
    /* A solid of revolution section between two circles on any axis: rods, pencils, wheels, tilted tops. */
    barrel(a, b, ra, rb, o = {}) {
      const axis = sub(b, a);
      const [u, v] = frame(axis);
      const n = o.sides || 24;
      const [low, high] = [ringPoints(a, u, v, ra, n), ringPoints(b, u, v, rb, n)];
      const box = bounds([...low, ...high]);
      if (o.sides) {
        const faces = range(n, i => [low[i], low[(i + 1) % n], high[(i + 1) % n], high[i]]);
        return this.faces([...faces, high, low.slice().reverse()], { ...o, box });
      }
      const [p, q] = [proj(a), proj(b)];
      const d = unit([q[0] - p[0], q[1] - p[1], 0]);
      const w = Math.max(ra, rb) * SPAN;
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const s = d[1] > 0 || (d[1] === 0 && d[0] < 0) ? 1 : -1;   // the lit side stays on the left of the page
      const [e, f] = [[m[0] + d[1] * w * -s, m[1] + d[0] * w * s], [m[0] + d[1] * w * s, m[1] - d[0] * w * s]];
      const g = this.gradient([[0, 5], [0.35, 6], [0.65, 2], [1, 0]],
        `gradientUnits="userSpaceOnUse" x1="${rd(e[0] * U)}" y1="${rd(e[1] * U)}" x2="${rd(f[0] * U)}" y2="${rd(f[1] * U)}"`);
      const near = dot(axis, [1, 1, 1]) > 0 ? high : low;
      const facing = near === high ? axis : sub(a, b);
      const cap = (near === high ? rb : ra) > 0.02 ? `<path class="s${tone(facing)}" d="${smooth(near, true)}"/>` : '';
      return this.put(`${g.def}<path fill="url(#${g.id})" d="M${hull([...low, ...high].map(proj)).map(px).join('L')}Z"/>${cap}`, box, o);
    }
    line(pts, o = {}) {
      const d = o.curve ? smooth(pts, o.closed) : `M${pts.map(at).join('L')}${o.closed ? 'Z' : ''}`;
      return this.put(`<path class="${o.ink ? 'ink' : 'line'}${o.dash ? ' dash' : ''}" stroke-width="${o.w || 1.6}" d="${d}"/>`, o.box || bounds(pts), o);
    }
    /* A round rod along any path, lit from the upper left. */
    tube(pts, o = {}) {
      const d = o.straight ? `M${pts.map(at).join('L')}` : smooth(pts, o.closed);
      const w = (o.w || 0.18) * U;
      return this.put(`<path class="tube c0" stroke-width="${rd(w)}" d="${d}"/><path class="tube c5" stroke-width="${rd(w * 0.62)}" transform="translate(${rd(-w * 0.13)} ${rd(-w * 0.13)})" d="${d}"/>`, o.box || bounds(pts), o);
    }
    arrow(a, b, o = {}) {
      const w = o.w || 0.16;
      const n = unit(sub(b, a));
      const head = o.head || w * 3.4;
      const neck = add(b, n, -head);
      const [p, q] = [proj(neck), proj(b)];
      const d = unit([q[0] - p[0], q[1] - p[1], 0]);
      const side = k => [p[0] - d[1] * k, p[1] + d[0] * k];
      const lit = d[0] - d[1] * 0.4 >= 0 ? -1 : 1;
      this.tube([a, neck], { ...o, w, straight: true, box: bounds([a, b]) });
      const tail = [p[0] + d[0] * head * -0.08, p[1] + d[1] * head * -0.08];
      return this.put(`<path class="s0" d="M${[side(-w * 1.5 * lit), q, tail].map(px).join('L')}Z"/><path class="s6" d="M${[side(w * 1.5 * lit), q, tail].map(px).join('L')}Z"/>`,
        bounds([neck, b].flatMap(c => [add(c, [0.02, 0.02, 0.02]), c])), o);
    }
    /* A band of width y1 - y0 that follows z = f(x). */
    ribbon(f, [x0, x1], y0, y1, o = {}) {
      const n = o.n || 28;
      const th = o.th || 0.14;
      const p = range(n + 1, i => { const x = x0 + (x1 - x0) * i / n; return [x, f(x)]; });
      let svg = '';
      for (let i = 0; i < n; i++) {
        const [[a, za], [b, zb]] = [p[i], p[i + 1]];
        const up = [-(zb - za), 0, b - a];
        const lit = dot(up, [1, 1, 1]) > 0;
        const e = unit(up);
        const cap = `<path ${shade(lit ? 0.9 - 0.75 * Math.max(0, e[0]) + 0.1 * Math.min(0, e[0]) : 0.08)} d="${poly([[a, y0, za], [b, y0, zb], [b, y1, zb], [a, y1, za]])}"/>`;
        const rim = `<path class="s4" d="${poly([[a, y1, za], [b, y1, zb], [b, y1, zb - th], [a, y1, za - th]])}"/>`;
        svg += lit ? rim + cap : cap + rim;
      }
      const [xe, ze] = p[n];
      svg += `<path class="s1" d="${poly([[xe, y0, ze], [xe, y1, ze], [xe, y1, ze - th], [xe, y0, ze - th]])}"/>`;
      const zs = p.map(q => q[1]);
      return this.put(svg, [x0, x1, y0, y1, Math.min(...zs) - th, Math.max(...zs)], o);
    }
    /* The region under z = f(x), given thickness from y0 to y1. */
    profile(f, [x0, x1], y0, y1, o = {}) {
      const n = o.n || 24;
      const p = range(n + 1, i => { const x = x0 + (x1 - x0) * i / n; return [x, f(x)]; });
      let svg = '';
      for (let i = 0; i < n; i++) {
        const [[a, za], [b, zb]] = [p[i], p[i + 1]];
        const up = [za - zb, 0, b - a];
        if (dot(up, [1, 1, 1]) > 0) svg += `<path ${shade(0.95 - 0.95 * Math.max(0, unit(up)[0]))} d="${poly([[a, y0, za], [b, y0, zb], [b, y1, zb], [a, y1, za]])}"/>`;
      }
      const z0 = o.z || 0;
      svg += `<path class="s4" d="${poly([[x0, y1, z0], ...p.map(([x, z]) => [x, y1, z]), [x1, y1, z0]])}"/>`;
      if (p[n][1] > z0) svg += `<path class="s1" d="${poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, p[n][1]], [x1, y0, p[n][1]]])}"/>`;
      return this.put(svg + (o.extra || ''), [x0, x1, y0, y1, z0, Math.max(...p.map(q => q[1]))], o);
    }
    /* A surface z = f(x, y). `skirt` closes the two visible sides; `paths` run over the surface in depth order. */
    terrain(f, [x0, x1], [y0, y1], o = {}) {
      const n = o.n || 14;
      const cell = [];
      const [dx, dy] = [(x1 - x0) / n, (y1 - y0) / n];
      let [lo, hi] = [Infinity, -Infinity];
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          const [a, b, c, d] = [[x0 + i * dx, y0 + j * dy], [x0 + (i + 1) * dx, y0 + j * dy], [x0 + (i + 1) * dx, y0 + (j + 1) * dy], [x0 + i * dx, y0 + (j + 1) * dy]]
            .map(([x, y]) => [x, y, f(x, y)]);
          const m = normal([a, b, c, d]);
          [lo, hi] = [Math.min(lo, a[2], c[2]), Math.max(hi, a[2], c[2])];
          /* Terrain light favors slope contrast over the box ramp, so gentle hills stay readable. */
          const e = unit(m);
          const lit = dot(m, [1, 1, 1]) > 0 ? 0.52 + 0.85 * (0.62 * e[1] - 0.5 * e[0]) + 0.4 * (e[2] - 0.6) : 0;
          cell.push({ key: a[0] + a[1], svg: `<path ${shade(lit)} d="${poly([a, b, c, d])}"/>` });
        }
      }
      (o.paths || []).forEach(({ pts, w = 0.16, dash }) => {
        for (let i = 0; i < pts.length - 1; i++) {
          const [p, q] = [pts[i], pts[i + 1]].map(([x, y]) => [x, y, f(x, y) + w * 0.4]);
          const d = `M${at(p)}L${at(q)}`;
          if (dash && i % 2) continue;
          cell.push({ key: Math.max(p[0] + p[1], q[0] + q[1]) + dx * 0.6, svg: `<g data-hue="marigold"><path class="tube c4" stroke-width="${rd(w * U)}" d="${d}"/></g>` });
        }
      });
      cell.sort((a, b) => a.key - b.key);
      let svg = cell.map(c => c.svg).join('');
      if (o.skirt !== undefined) {
        const s = o.skirt;
        svg += `<path class="s4" d="${poly([[x0, y1, s], ...range(n + 1, i => [x0 + i * dx, y1, f(x0 + i * dx, y1)]), [x1, y1, s]])}"/>`;
        svg += `<path class="s1" d="${poly([[x1, y0, s], ...range(n + 1, i => [x1, y0 + i * dy, f(x1, y0 + i * dy)]), [x1, y1, s]])}"/>`;
        lo = s;
      }
      return this.put(`<g class="${o.mesh ? 'mesh' : ''}">${svg}</g>`, [x0, x1, y0, y1, lo, hi], o);
    }
    /* Text on a plane: 'top' reads along x, 'left' on a y-facing wall, 'right' on an x-facing wall. */
    text(plane, x, y, z, str, size, o = {}) {
      const m = { top: [COS, 0.5, -COS, 0.5], left: [COS, 0.5, 0, 1], right: [COS, -0.5, 0, 1] }[plane].map(v => Math.round(v * 1000) / 1000);
      const p = proj([x, y, z]);
      return this.put(`<text class="glyph" text-anchor="middle" font-size="${rd(size * U)}" transform="matrix(${m.join(' ')} ${rd(p[0] * U)} ${rd(p[1] * U)})" dy=".34em">${str}</text>`,
        [x, x + 0.01, y, y + 0.01, z, z + 0.01], { layer: 1, ...o });
    }
    grid(x0, x1, y0, y1, step, z = 0) {
      let d = '';
      for (let x = x0; x <= x1 + EPS; x += step) d += `M${at([x, y0, z])}L${at([x, y1, z])}`;
      for (let y = y0; y <= y1 + EPS; y += step) d += `M${at([x0, y, z])}L${at([x1, y, z])}`;
      return this.put(`<path class="grid" d="${d}"/>`, [x0, x1, y0, y1, z, z], { layer: -2 });
    }
    /* The slab every scene stands on. */
    base(w = 3, d = w, o = {}) {
      const c = 0.45;
      const pts = [[-w + c, -d], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c], [-w, -d + c]];
      this.floor = poly(pts.map(p => [...p, 0]));
      return this.prism(pts, -0.36, 0, { cls: 'soft', layer: -3, ...o });
    }
    /* Edge lines and tinted faces for something the eye should pass through. */
    glass(x, y, z, w, d, h, o = {}) {
      const [X, Y, Z] = [x + w, y + d, z + h];
      this.put(`<path class="edge back" d="M${[[x, Y, z], [x, y, z], [X, y, z]].map(at).join('L')}M${at([x, y, z])}L${at([x, y, Z])}"/>`, [x, x, y, y, z, z], { layer: o.back === undefined ? -1 : o.back, hue: o.hue });
      return this.put(`<path class="pane p1" d="${poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]])}"/><path class="pane p2" d="${poly([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]])}"/><path class="pane p3" d="${poly([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]])}"/>`
        + `<path class="edge" d="${poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]])}M${[[x, Y, Z], [x, Y, z], [X, Y, z], [X, y, z], [X, y, Z]].map(at).join('L')}M${at([X, Y, Z])}L${at([X, Y, z])}"/>`, [x, X, y, Y, z, Z], { layer: 1, ...o });
    }
    raw(svg, box, o) { return this.put(svg, box, o); }

    svg(view, o = {}) {
      const [x, y, w, h] = view.map(v => rd(v * U));
      const size = o.size ? ` width="${o.size}" height="${Math.round(o.size * h / w)}"` : '';
      const label = o.title ? ` role="img" aria-label="${o.title}"` : ' aria-hidden="true" focusable="false"';
      return `<svg class="iso${o.animate ? ' iso-live' : ''}${o.cls ? ` ${o.cls}` : ''}" viewBox="${x} ${y} ${w} ${h}"${size}${label} data-hue="${this.hue}">${this.markup()}</svg>`;
    }
  }

  /* ============================================================
     MODULE ILLUSTRATIONS
     ============================================================ */
  const TAU = 2 * Math.PI;
  const gauss = (r2, s) => Math.exp(-r2 / (2 * s * s));

  const MODULES = {
    /* 123 in base ten: one hundred, two tens, three ones. */
    foundations: { hue: 'cobalt', alt: 'Base-ten blocks showing 123', draw(s) {
      const u = 0.4;
      s.base();
      s.box(-2.3, -2.5, 0, 10 * u, u, 10 * u, { cells: [10, 1, 10], shadow: true });
      s.box(-2.3, -1.15, 0, 10 * u, u, u, { cells: [10, 1, 1], shadow: true });
      s.box(-2.3, -0.2, 0, 10 * u, u, u, { cells: [10, 1, 1], shadow: true });
      s.box(-1.9, 1.35, 0, 0.62, 0.62, 0.62, { shadow: true });
      s.box(-0.6, 1.35, 0, 0.62, 0.62, 0.62, { shadow: true });
      s.shadow([[0.7, 1.35], [1.32, 1.35], [1.32, 1.97], [0.7, 1.97]], 0.4);
      s.idea(g => g.box(0.7, 1.35, 0.7, 0.62, 0.62, 0.62));
    } },

    /* One solid, three honest shadows: a circle, a square, and a triangle. */
    'mathematical-meaning': { hue: 'cobalt', alt: 'One solid that casts a circle, a square, and a triangle', draw(s) {
      const [r, z, c, e] = [0.98, 0.72, 0.3, 2.62];
      const h = 2 * r;
      const none = [0, 0, 0, 0, 0, 0];
      const cast = d => s.raw(`<path class="cast" d="${d}"/>`, none, { layer: -1 });
      s.base(2.8);
      s.box(-2.8, -2.8, 0, 0.18, 5.6, 3.15, { cls: 'soft', layer: -2, flat: true });
      s.box(-2.62, -2.8, 0, 5.42, 0.18, 3.15, { cls: 'soft', layer: -2, flat: true });
      cast(smooth(ringPoints([c, c, 0.01], [1, 0, 0], [0, 1, 0], r), true));
      cast(poly([[c - r, -e, z], [c + r, -e, z], [c + r, -e, z + h], [c - r, -e, z + h]]));
      cast(poly([[-e, c - r, z], [-e, c + r, z], [-e, c, z + h]]));
      s.idea(g => {
        const n = 48;
        const p = range(n, i => [c + r * Math.cos(TAU * i / n), c + r * Math.sin(TAU * i / n)]);
        const faces = p.map((a, i) => { const b = p[(i + 1) % n]; return [[...a, z], [...b, z], [b[0], c, z + h], [a[0], c, z + h]]; });
        faces.sort((a, b) => (a[0][0] + a[0][1]) - (b[0][0] + b[0][1]));
        g.faces(faces);
      });
    } },

    /* x + 1 = 4 on a balance. */
    'beginning-algebra': { hue: 'cobalt', alt: 'A balance with an unknown and one unit against four units', draw(s) {
      const pan = [ground(-2.75, 0.1), ground(2.75, 0.1)];
      s.base();
      s.cylinder(0, 0, 0, 1.0, 0.24, { shadow: true });
      s.cone(0, 0, 0.24, 0.62, 2.1);
      s.sphere(0, 0, 2.42, 0.2);
      const b = pan.map(p => [p[0], p[1], 1.85]);
      s.barrel(b[0], b[1], 0.12, 0.12, { layer: 0, box: [-0.1, 0.1, -0.1, 0.1, 1.7, 2] });
      pan.forEach(([x, y]) => {
        s.shadow(ringPoints([x, y, 0], [1, 0, 0], [0, 1, 0], 0.95, 14).map(p => p.slice(0, 2)), 0.6);
        s.cylinder(x, y, 1.7, 0.16, 0.46);
        s.cylinder(x, y, 2.14, 1.06, 0.14);
      });
      const [[lx, ly], [rx, ry]] = pan;
      s.idea(g => { g.box(lx - 0.75, ly - 0.6, 2.3, 1.05, 1.05, 1.05); g.text('left', lx - 0.22, ly + 0.45, 2.82, 'x', 0.95); });
      s.box(lx + 0.4, ly - 0.02, 2.28, 0.44, 0.44, 0.44);
      [[-0.6, -0.62], [0.06, -0.62], [-0.6, 0.06], [0.06, 0.06]].forEach(([a, c]) => s.box(rx + a, ry + c, 2.28, 0.44, 0.44, 0.44));
    } },

    /* The 3, 4, 5 triangle with 9, 16, and 25 tiles on its sides. */
    geometry: { hue: 'cobalt', alt: 'A 3-4-5 triangle with squares built on its sides', draw(s) {
      const k = 0.52;
      const o = [-0.95, -0.72];
      const p = (x, y) => [o[0] + x * k, o[1] + y * k];
      s.base();
      s.box(...p(0, -4), 0, 4 * k, 4 * k, 0.5, { cells: [4, 4, 1], shadow: true });
      s.box(...p(-3, 0), 0, 3 * k, 3 * k, 0.5, { cells: [3, 3, 1], shadow: true });
      const big = [p(4, 0), p(7, 4), p(3, 7), p(0, 3)];
      const seam = range(4, i => {
        const t = (i + 1) / 5;
        const mix = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.5];
        return `M${at(mix(big[0], big[1]))}L${at(mix(big[3], big[2]))}M${at(mix(big[0], big[3]))}L${at(mix(big[1], big[2]))}`;
      }).join('');
      s.prism(big, 0, 0.5, { extra: `<path class="seam" d="${seam}"/>`, shadow: true });
      s.idea(g => g.prism([p(0, 0), p(4, 0), p(0, 3)], 0.02, 0.86), { layer: 1 });
    } },

    /* Completing the square: x squared, four strips, and the missing two-by-two corner. */
    'intermediate-algebra': { hue: 'cobalt', alt: 'Algebra tiles completing a square', draw(s) {
      const [a, w, h] = [2.7, 0.68, 0.62];
      const [x, y] = [-2.45, -2.45];
      s.base();
      s.box(x, y, 0, a, a, h, { shadow: true });
      s.text('top', x + a / 2, y + a / 2, h, 'x²', 1.5);
      [0, 1].forEach(i => {
        s.box(x + a + 0.12 + i * (w + 0.08), y, 0, w, a, h, { shadow: true });
        s.box(x, y + a + 0.12 + i * (w + 0.08), 0, a, w, h);
      });
      const c = [x + a + 0.12, y + a + 0.12];
      const e = 2 * w + 0.08;
      s.line([[c[0], c[1], 0.01], [c[0] + e, c[1], 0.01], [c[0] + e, c[1] + e, 0.01], [c[0], c[1] + e, 0.01]], { closed: true, dash: true, layer: -1 });
      s.idea(g => g.box(c[0], c[1], 1.25, e, e, h, { cells: [2, 2, 1] }), { layer: 1 });
    } },

    /* Each tower doubles the one before it; the marigold half is the new growth. */
    'algebra-advanced': { hue: 'cobalt', alt: 'Towers that double in height', draw(s) {
      s.base(1.8, 3.1);
      const u = 0.25;
      range(5, i => {
        const y = 1.86 - i * 1.16;
        s.box(-0.46, y, 0, 0.92, 0.92, u * 2 ** Math.min(i, 3), { shadow: true, cells: [1, 1, 2 ** Math.min(i, 3)] });
      });
      s.idea(g => g.box(-0.46, 1.86 - 4 * 1.16, u * 8 + 0.2, 0.92, 0.92, u * 8, { cells: [1, 1, 8] }));
    } },

    /* A function as a machine: inputs drop in, one output leaves. */
    precalculus: { hue: 'cobalt', alt: 'A function machine turning inputs into one output', draw(s) {
      s.base();
      s.box(-1.75, -1.35, 0, 2.7, 2.7, 2.25, { shadow: true });
      s.text('left', -0.4, 1.35, 1.12, 'f(x)', 1.05);
      s.cylinder(-0.4, 0, 2.25, 0.5, 0.3);
      s.cone(-0.4, 0, 3.35, 1.02, -1.5, { cap: 1 });
      s.sphere(-0.4, 0, 4.15, 0.34, { hue: 'stone' });
      s.sphere(-0.4, 0, 5.15, 0.34, { hue: 'stone' });
      s.raw(`<path class="void" d="${poly([[0.96, -0.62, 0.42], [0.96, 0.62, 0.42], [0.96, 0.62, 1.55], [0.96, -0.62, 1.55]])}"/>`, [0.95, 0.96, -0.6, 0.6, 0.4, 1.5], { layer: 1 });
      s.box(0.96, -0.72, 0.16, 1.85, 1.44, 0.2, { layer: 1 });
      s.idea(g => g.box(1.45, -0.42, 0.4, 0.84, 0.84, 0.84), { layer: 2 });
    } },

    /* The height of a turning point, unrolled into a sine wave. */
    trigonometry: { hue: 'cobalt', alt: 'A turning radius unrolled into a sine wave', draw(s) {
      const c = [-1.85, 0.5, 1.95];
      const r = 1.12;
      const t = 0.95;
      s.base(3.2, 2.2);
      s.shadow([[-3, 0.2], [-0.5, 0.2], [-0.5, 0.7], [-3, 0.7]], 0.4);
      s.shadow([[-0.1, 0], [3, 0], [3, 0.9], [-0.1, 0.9]], 0.4);
      s.box(-1.95, 0.05, 0, 0.4, 0.4, 0.9);
      s.barrel(add(c, [0, -0.32, 0]), c, r, r);
      s.line([add(c, [-r, 0.01, 0]), add(c, [r, 0.01, 0])], { ink: true, w: 1, layer: 1 });
      s.line([add(c, [0, 0.01, -r]), add(c, [0, 0.01, r])], { ink: true, w: 1, layer: 1 });
      const tip = add(c, [r * Math.cos(t), 0.06, r * Math.sin(t)]);
      s.ribbon(x => c[2] + r * Math.sin(t + (x - 0.1) * 2.3), [0.1, 3.05], 0.05, 0.95, { n: 40, th: 0.16 });
      s.line([tip, [0.1, 0.51, tip[2]]], { ink: true, dash: true, w: 1.2, layer: 1 });
      s.idea(g => { g.tube([add(c, [0, 0.06, 0]), tip], { w: 0.2, straight: true }); g.sphere(...tip, 0.23); g.sphere(c[0], c[1] + 0.06, c[2], 0.12); }, { layer: 2 });
    } },

    /* Both sides approach a height that the function itself skips. */
    'calculus-1': { hue: 'persimmon', alt: 'Two ramps approaching the same height across a gap', draw(s) {
      const f = x => 1.85 - 1.0 * Math.sin(x * 0.55);
      s.base(3.1, 1.9);
      s.shadow([[-2.9, -0.85], [-0.5, -0.85], [-0.5, 0.85], [-2.9, 0.85]], 1.2);
      s.shadow([[0.5, -0.85], [2.9, -0.85], [2.9, 0.85], [0.5, 0.85]], 2.2);
      s.profile(f, [-2.9, -0.5], -0.85, 0.85);
      s.profile(f, [0.5, 2.9], -0.85, 0.85);
      s.line([[-0.5, 0.85, f(0) + 0.06], [0.5, 0.85, f(0) + 0.06]], { dash: true, ink: true, w: 1.2, layer: 1 });
      s.idea(g => g.profile(x => f(x) + 1.35, [-0.42, 0.42], -0.85, 0.85, { z: f(0) + 0.72, n: 4 }), { layer: 1 });
    } },

    /* The tangent touches one point and shares its slope. */
    calculus1: { hue: 'persimmon', alt: 'A tangent plank resting on a hill', draw(s) {
      const f = x => 0.45 + 2.6 * gauss((x + 0.5) ** 2, 1.3);
      const x0 = 1.28;
      const m = (f(x0 + 1e-4) - f(x0 - 1e-4)) / 2e-4;
      s.base(3.1, 1.9);
      s.shadow([[-2.9, -0.95], [2.9, -0.95], [2.9, 0.95], [-2.9, 0.95]], 1.1);
      s.profile(f, [-2.9, 2.9], -0.95, 0.95, { n: 34 });
      s.idea(g => g.ribbon(x => f(x0) + m * (x - x0) + 0.2, [x0 - 1.4, x0 + 1.4], -0.5, 0.5, { n: 1, th: 0.2 }), { layer: 1 });
      s.idea(g => g.sphere(x0, 0, f(x0) + 0.42, 0.26), { layer: 2 });
    } },

    /* Area as a sum of slices; one slice is out for inspection. */
    'calculus-2': { hue: 'persimmon', alt: 'Slices of area under a curve, one lifted out', draw(s) {
      const f = x => 1.75 - 0.3 * x + 0.55 * Math.sin(1.25 * x + 2.6);
      const w = 0.7;
      s.base(3.1, 1.9);
      range(8, i => {
        const a = -2.85 + i * (w + 0.02);
        const h = f(a + w / 2);
        if (i === 4) {
          s.line([[a, 0.8, 0.02], [a + w, 0.8, 0.02], [a + w, -0.8, 0.02]], { dash: true, layer: -1 });
          s.idea(g => g.box(a + 0.02, -0.8, 1.7, w - 0.04, 1.6, h));
        } else s.box(a, -0.8, 0, w, 1.6, h, { shadow: true });
      });
    } },

    /* One half, one quarter, one eighth: infinitely many pieces fill a finite square. */
    calculus2: { hue: 'persimmon', alt: 'Halves of halves filling a square', draw(s) {
      s.base();
      let [x, y, w, d] = [-2.6, -2.6, 5.2, 5.2];
      const g0 = 0.07;
      range(7, i => {
        const across = i % 2 === 1;
        const [pw, pd] = across ? [w / 2, d] : [w, d / 2];
        const h = 2.3 * 0.72 ** i;
        s.box(x + g0, y + g0, 0, pw - 2 * g0, pd - 2 * g0, h, { flat: i > 4, shadow: i < 3 });
        if (across) { x += pw; w -= pw; } else { y += pd; d -= pd; }
      });
      s.idea(g => g.box(x + 0.04, y + 0.04, 0.9, w - 0.08, d - 0.08, 0.42));
    } },

    /* A linear map shears the grid; the marigold vector only stretches. */
    'linear-algebra': { hue: 'persimmon', alt: 'A sheared grid with an eigenvector that keeps its direction', draw(s) {
      const [a, z, t] = [1.7, 1.25, 0.42];
      const M = (x, y) => [1.22 * x - 0.5 * y, 0.95 * y];
      const lift = (x, y) => [...M(x, y), z + t];
      s.base();
      s.grid(-a, a, -a, a, a / 2);
      s.line([[-a, -a, 0], [a, -a, 0], [a, a, 0], [-a, a, 0]], { closed: true, w: 2, layer: -1 });
      s.shadow([M(-a, -a), M(a, -a), M(a, a), M(-a, a)], 0.5);
      const seam = range(3, i => {
        const k = -a + a * (i + 1) / 2;
        return `M${at(lift(k, -a))}L${at(lift(k, a))}M${at(lift(-a, k))}L${at(lift(a, k))}`;
      }).join('');
      s.prism([M(-a, -a), M(a, -a), M(a, a), M(-a, a)], z, z + t, { extra: `<path class="seam" d="${seam}"/>` });
      const o = [0, 0, z + t + 0.1];
      s.arrow(o, [...M(0, 1.45), o[2]], { hue: 'stone', w: 0.18, layer: 1 });
      s.idea(g => { g.arrow(o, [...M(1.5, 0), o[2]], { w: 0.22 }); g.sphere(...o, 0.2, { layer: 1 }); }, { layer: 2 });
    } },

    /* A path in space and the velocity along it. */
    'calculus-3': { hue: 'persimmon', alt: 'A helix with its velocity arrow', draw(s) {
      const r = 1.55;
      const p = t => [r * Math.cos(t), r * Math.sin(t), 0.35 + t * 0.29];
      s.base();
      s.grid(-2.4, 2.4, -2.4, 2.4, 0.8);
      s.arrow([0, 0, 0], [2.85, 0, 0], { hue: 'stone', w: 0.11, layer: -1 });
      s.arrow([0, 0, 0], [0, 2.85, 0], { hue: 'stone', w: 0.11, layer: -1 });
      s.arrow([0, 0, 0], [0, 0, 5.1], { hue: 'stone', w: 0.11, box: [-0.05, 0.05, -0.05, 0.05, 0, 5.1] });
      const end = 4.35 * Math.PI;
      const cut = range(5, i => 0.75 * Math.PI + (i - 1) * Math.PI).concat(end);
      cut.reduce((a, b) => {
        const from = Math.max(0, a);
        const mid = p((from + b) / 2);
        const front = mid[0] + mid[1] > 0;
        s.tube(range(15, i => p(from + (b - from) * i / 14)), { w: 0.26, box: front ? [0.1, 2, 0.1, 2, mid[2], mid[2]] : [-2, -0.1, -2, -0.1, mid[2], mid[2]] });
        return b;
      });
      const v = [-r * Math.sin(end), r * Math.cos(end), 0.29];
      s.idea(g => { g.arrow(p(end), add(p(end), unit(v), 2.1), { w: 0.2 }); g.sphere(...p(end), 0.26); }, { layer: 1 });
    } },

    /* A function of two variables and the steepest way up. */
    calculus3: { hue: 'persimmon', alt: 'A hilly surface with a path of steepest ascent', draw(s) {
      const f = (x, y) => 0.75 + 2.35 * gauss((x + 0.9) ** 2 + (y + 0.8) ** 2, 0.95) + 1.15 * gauss((x - 1.35) ** 2 + (y - 0.5) ** 2, 0.7);
      const path = [[-0.75, 2.5]];
      for (let i = 0; i < 60; i++) {
        const [x, y] = path[path.length - 1];
        const g = [f(x + 1e-3, y) - f(x - 1e-3, y), f(x, y + 1e-3) - f(x, y - 1e-3)];
        const l = Math.hypot(...g);
        if (l < 1e-6) break;
        path.push([x + 0.1 * g[0] / l, y + 0.1 * g[1] / l]);
        if (Math.hypot(x + 0.9, y + 0.8) < 0.12) break;
      }
      s.base();
      s.terrain(f, [-2.6, 2.6], [-2.6, 2.6], { n: 16, skirt: 0, paths: [{ pts: path, w: 0.2 }] });
      s.idea(g => g.sphere(-0.9, -0.8, f(-0.9, -0.8) + 0.3, 0.28), { layer: 1 });
    } },

    /* A bell shape built from counted outcomes. */
    'probability-statistics': { hue: 'persimmon', alt: 'A bell-shaped distribution built from blocks', draw(s) {
      s.base();
      const n = 7;
      const w = 0.72;
      range(n, i => range(n, j => {
        const [a, b] = [i - 3, j - 3];
        const h = 0.14 + 3.7 * gauss(a * a + b * b, 1.35);
        const [x, y] = [-n * w / 2 + i * w, -n * w / 2 + j * w];
        if (a || b) s.box(x + 0.02, y + 0.02, 0, w - 0.04, w - 0.04, h, { flat: h < 0.5 });
        else s.idea(g => g.box(x + 0.02, y + 0.02, 0, w - 0.04, w - 0.04, h));
      }));
    } },

    /* An answer sheet, a pencil, and one considered mark. */
    'gre-quant': { hue: 'rose', alt: 'An answer sheet and a pencil', draw(s) {
      s.base();
      s.box(-2.2, -2.55, 0, 4.4, 5.1, 0.16, { hue: 'stone', shadow: true, flat: true });
      const chosen = [1, 3, 0, 2];
      range(5, row => {
        const y = -1.95 + row * 0.98;
        s.line([[-1.85, y, 0.17], [-1.45, y, 0.17]], { w: 3, layer: 1 });
        range(5, col => {
          const x = -0.85 + col * 0.68;
          if (chosen[row] === col) s.cylinder(x, y, 0.16, 0.24, 0.12, { layer: 1 });
          else s.line(ringPoints([x, y, 0.17], [1, 0, 0], [0, 1, 0], 0.22, 12), { closed: true, curve: true, w: 1.4, layer: 1 });
        });
      });
      const tip = [-0.85 + 2 * 0.68, -1.95 + 4 * 0.98, 0.2];
      const dir = unit([0.55, -0.85, 1.55]);
      const on = k => add(tip, dir, k);
      s.shadow([[tip[0], tip[1] - 0.1], [tip[0] + 1.1, tip[1] - 1.6], [tip[0] + 1.3, tip[1] - 1.45], [tip[0] + 0.1, tip[1]]], 0.1, 0.16);
      s.cylinder(tip[0], tip[1], 0.16, 0.24, 0.1, { hue: 'marigold', layer: 1 });
      s.idea(g => {
        g.barrel(on(0.12), on(0.3), 0.02, 0.08, { hue: 'ink', layer: 0 });
        g.barrel(on(0.3), on(0.85), 0.08, 0.3, { hue: 'stone', layer: 1 });
        g.barrel(on(0.85), on(3.5), 0.3, 0.3, { sides: 6, layer: 2 });
        g.barrel(on(3.5), on(3.75), 0.31, 0.31, { hue: 'stone', layer: 3 });
        g.barrel(on(3.75), on(4.15), 0.3, 0.3, { hue: 'rose', layer: 4 });
      }, { layer: 2 });
    } },

    /* Three pure waves in front; their sum behind them starts to look square. */
    'landau-math': { hue: 'iris', alt: 'Pure waves adding up to a nearly square wave', draw(s) {
      const k = TAU / 4.2;
      const part = n => x => Math.sin(n * k * (x + 2.9)) / n;
      s.base(3.2, 2.9);
      [[1, -0.85, 1.2], [3, 0.75, 0.75], [5, 2.15, 0.45]].forEach(([n, y, z]) => {
        s.shadow([[-2.9, y - 0.4], [2.9, y - 0.4], [2.9, y + 0.4], [-2.9, y + 0.4]], 0.2);
        s.ribbon(x => z + 0.8 * part(n)(x), [-2.9, 2.9], y - 0.42, y + 0.42, { n: 46, th: 0.13 });
      });
      s.idea(g => g.ribbon(x => 2.35 + 0.8 * (part(1)(x) + part(3)(x) + part(5)(x)), [-2.9, 2.9], -2.75, -1.95, { n: 60, th: 0.16 }));
    } },

    /* The modulus of a function with two poles, and a contour around one of them. */
    'landau-math-methods': { hue: 'iris', alt: 'A complex modulus surface with two poles and a contour', draw(s) {
      const poles = [[-1.25, -0.75], [1.05, 0.55]];
      const f = (x, y) => Math.min(3.9, 0.3 + 0.62 / Math.max(0.05, Math.hypot(x - poles[0][0], y - poles[0][1])) + 0.42 / Math.max(0.05, Math.hypot(x - poles[1][0], y - poles[1][1])));
      s.base();
      s.terrain(f, [-2.65, 2.65], [-2.65, 2.65], { n: 26, skirt: 0, paths: [{ pts: range(41, i => [poles[1][0] + 1.08 * Math.cos(TAU * i / 40), poles[1][1] + 1.08 * Math.sin(TAU * i / 40)]), w: 0.2 }] });
      const q = [poles[1][0] + 1.08 * Math.cos(1.15), poles[1][1] + 1.08 * Math.sin(1.15)];
      s.idea(g => g.sphere(q[0], q[1], f(...q) + 0.2, 0.24), { layer: 1 });
    } },

    /* A pendulum caught at several instants. */
    'landau-mechanics': { hue: 'iris', alt: 'A pendulum shown at several moments of its swing', draw(s) {
      const top = 4.75;
      const len = 3.55;
      const bob = a => { const [x, y] = ground(len * Math.sin(a) * SPAN * 0.82, 0); return [x, y, top - len * Math.cos(a)]; };
      const post = [ground(-3.3, 0), ground(3.3, 0)];
      s.base();
      post.forEach(p => { s.cylinder(p[0], p[1], 0, 0.42, 0.18, { shadow: true }); s.cylinder(p[0], p[1], 0.18, 0.14, top - 0.18); });
      s.barrel([post[0][0], post[0][1], top], [post[1][0], post[1][1], top], 0.15, 0.15, { box: [-0.1, 0.1, -0.1, 0.1, top, top] });
      [-0.72, -0.4, 0, 0.4].forEach((a, i) => {
        s.line([[0, 0, top - 0.1], bob(a)], { w: 1.2, cls: `ghost g${i}`, layer: 1 });
        s.sphere(...bob(a), 0.42, { cls: `ghost g${i}`, layer: 1 });
      });
      s.line(range(19, i => bob(-0.72 + 1.44 * i / 18)).map(p => [p[0], p[1], p[2] - 0.62]), { curve: true, dash: true, layer: 1 });
      s.group('swing', g => {
        g.line([[0, 0, top - 0.1], bob(0.72)], { w: 1.8, ink: true });
        g.sphere(...bob(0.72), 0.5, { hue: 'marigold', layer: 1 });
      }, { layer: 2 });
      s.sphere(0, 0, top, 0.2, { layer: 3 });
    } },

    /* A worldline through an event stays inside the light cone. */
    'landau-fields-relativity': { hue: 'iris', alt: 'A light cone with a worldline through its vertex', draw(s) {
      const [z, h, r] = [2.65, 2.35, 1.62];
      s.base();
      const cone = (dir, layer) => {
        const c = proj([0, 0, z + dir * h]);
        const [rx, ry] = [r * SPAN, r * SPAN / Math.sqrt(3)];
        const t = Math.asin(ry / h);
        const e = [rx * Math.cos(t), -dir * ry * Math.sin(t) * -1];
        const [a, b] = [[c[0] - e[0], c[1] + e[1]], [c[0] + e[0], c[1] + e[1]]];
        const v = proj([0, 0, z]);
        const rim = `<ellipse class="edge" cx="${rd(c[0] * U)}" cy="${rd(c[1] * U)}" rx="${rd(rx * U)}" ry="${rd(ry * U)}"/>`;
        const side = `<path class="pane p${dir > 0 ? 2 : 3}" d="M${px(v)}L${px(a)}A${rd(rx * U)} ${rd(ry * U)} 0 ${dir > 0 ? 0 : 1} 0 ${px(b)}Z"/><path class="edge" d="M${px(a)}L${px(v)}L${px(b)}"/>`;
        const gen = range(5, i => { const u = Math.PI * (0.2 + 0.15 * i); return `M${px(v)}L${px([c[0] + rx * Math.cos(u), c[1] + ry * Math.sin(u)])}`; }).join('');
        s.raw(`${dir > 0 ? `<ellipse class="pane p1" cx="${rd(c[0] * U)}" cy="${rd(c[1] * U)}" rx="${rd(rx * U)}" ry="${rd(ry * U)}"/>` : ''}${rim}`, [0, 0, 0, 0, 0, 0], { layer: layer - 1 });
        s.raw(`${side}<path class="edge back" d="${gen}"/>`, [0, 0, 0, 0, 0, 0], { layer: layer + 1 });
      };
      const w = t => [0.62 * Math.sin(t * 1.15) - 0.05 * t, -0.42 * Math.sin(t * 1.15), z + t];
      s.shadow(ringPoints([0, 0, 0], [1, 0, 0], [0, 1, 0], r, 16).map(p => p.slice(0, 2)), 0.3);
      cone(-1, 0);
      s.tube(range(13, i => w(-2.35 + 2.35 * i / 12)), { hue: 'marigold', w: 0.2, layer: 0 });
      s.raw(`<path class="pane p1" d="${poly([[-2.5, -2.5, z], [2.5, -2.5, z], [2.5, 2.5, z], [-2.5, 2.5, z]])}"/><path class="edge" d="${poly([[-2.5, -2.5, z], [2.5, -2.5, z], [2.5, 2.5, z], [-2.5, 2.5, z]])}"/>`, [0, 0, 0, 0, 0, 0], { layer: 2 });
      cone(1, 4);
      s.tube(range(13, i => w(2.35 * i / 12)), { hue: 'marigold', w: 0.2, layer: 4 });
      s.idea(g => { g.sphere(0, 0, z, 0.27); g.arrow(w(2.2), w(2.95), { w: 0.2 }); }, { layer: 6 });
    } },

    /* A qubit state on the Bloch sphere. */
    'landau-quantum-statistical': { hue: 'iris', alt: 'A quantum state drawn on the Bloch sphere', draw(s) {
      const c = [0, 0, 2.75];
      const r = 1.95;
      const sc = proj(c);
      const id = `iso-g${++uid}`;
      s.base();
      s.shadow(ringPoints([0, 0, 0], [1, 0, 0], [0, 1, 0], 1.3, 16).map(p => p.slice(0, 2)), 0.3);
      s.cylinder(0, 0, 0, 0.7, 0.3);
      s.raw(`<radialGradient id="${id}" cx=".5" cy=".5" r=".55" fx=".36" fy=".3"><stop offset="0" class="c8" stop-opacity=".25"/><stop offset=".7" class="c5" stop-opacity=".34"/><stop offset="1" class="c2" stop-opacity=".62"/></radialGradient><circle fill="url(#${id})" cx="${rd(sc[0] * U)}" cy="${rd(sc[1] * U)}" r="${rd(r * SPAN * U)}"/>`, [-2, 2, -2, 2, 0.8, 4.7], { layer: 1 });
      const eq = (a, b, back) => s.line(ringPoints(c, [1, 0, 0], [0, 1, 0], r, 18, a, b), { curve: true, dash: back, w: back ? 1.3 : 2, layer: back ? 1 : 4 });
      eq(-Math.PI / 4, 3 * Math.PI / 4, false);
      eq(3 * Math.PI / 4, 7 * Math.PI / 4, true);
      const mu = unit([1, -1, 0]);
      s.line(ringPoints(c, mu, [0, 0, 1], r, 30), { curve: true, closed: true, w: 1.2, layer: 2, dash: true });
      s.line([add(c, [0, 0, -r * 0.82]), add(c, [0, 0, r * 0.82])], { ink: true, dash: true, w: 1.3, layer: 2 });
      s.sphere(...add(c, [0, 0, r * 0.82]), 0.15, { layer: 2 });
      s.sphere(...add(c, [0, 0, -r * 0.82]), 0.15, { layer: 2 });
      s.idea(g => { g.arrow(c, add(c, unit([0.75, -0.55, 0.75]), r * 1.02), { w: 0.2 }); g.sphere(...c, 0.17); }, { layer: 3 });
    } },

    /* Potential flow around a cylinder; every line solves the same stream function. */
    'landau-continuum-kinetics': { hue: 'iris', alt: 'Streamlines parting around a cylinder', draw(s) {
      const a = 0.95;
      const y = (x, psi) => {
        let v = psi;
        for (let i = 0; i < 60; i++) v = 0.5 * v + 0.5 * psi / Math.max(0.05, 1 - a * a / Math.max(a * a * 1.0001, x * x + v * v));
        return Math.sign(psi) * Math.max(Math.abs(v), Math.sqrt(Math.max(0, a * a * 1.02 - x * x)));
      };
      s.base(3.1, 2.7);
      s.box(-2.85, -2.45, 0, 5.7, 4.9, 0.34, { cls: 'fluid', flat: true, layer: -2 });
      s.shadow(ringPoints([0, 0, 0], [1, 0, 0], [0, 1, 0], a, 14).map(p => p.slice(0, 2)), 1.5, 0.35);
      const psi = [-2.05, -1.55, -1.05, -0.5, 0.5, 1.05, 1.55, 2.05];
      const line = (v, o) => s.tube(range(37, i => { const x = -2.8 + 5.6 * i / 36; return [x, y(x, v), 0.38]; }), { w: 0.11, layer: v < 0 ? -1 : 2, ...o });
      psi.filter(v => v !== 1.05).forEach(v => line(v));
      s.cylinder(0, 0, 0.34, a, 1.75);
      line(1.05, { hue: 'marigold', w: 0.18 });
      s.idea(g => g.sphere(0.35, y(0.35, 1.05), 0.62, 0.27), { layer: 3 });
    } },

    /* Two charges exchange a field quantum. */
    'landau-advanced-fields': { hue: 'iris', alt: 'Two particle paths exchanging a wave', draw(s) {
      const z = 1.05;
      const g3 = (h, v) => ground(h, v, z);
      const [A, B] = [g3(-1.45, 0), g3(1.45, 0)];
      const legs = [[g3(-3.7, 1.75), A], [A, g3(-3.7, -1.75)], [g3(3.7, 1.75), B], [B, g3(3.7, -1.75)]];
      s.base();
      const flat = p => [p[0], p[1], 0.01];
      s.raw(`<path class="shade-line" d="${legs.map(l => `M${l.map(p => at(flat(p))).join('L')}`).join('')}"/>`, [0, 0, 0, 0, 0, 0], { layer: -1 });
      legs.forEach(([p, q]) => {
        const m = [0, 1, 2].map(i => (p[i] + q[i]) / 2);
        const d = unit(sub(q, p));
        s.tube([p, q], { w: 0.24, straight: true });
        s.arrow(add(m, d, -0.25), add(m, d, 0.36), { w: 0.24, head: 0.6, layer: 1 });
      });
      s.idea(g => {
        const n = 60;
        g.tube(range(n + 1, i => { const t = i / n; const p = add(A, sub(B, A), t); return [p[0], p[1], z + 0.42 * Math.sin(t * 5 * TAU / 1) * Math.min(1, 6 * t, 6 * (1 - t))]; }), { w: 0.2 });
      }, { layer: 2 });
      [A, B].forEach(p => s.sphere(...p, 0.32, { layer: 3 }));
    } },

    /* Spins on a lattice; most agree, one is about to flip. */
    'landau-advanced-quantum': { hue: 'iris', alt: 'A lattice of up and down spins', draw(s) {
      const down = new Set(['0,3', '0,4', '1,4', '3,0', '4,0', '4,1']);
      s.base();
      s.grid(-2.2, 2.2, -2.2, 2.2, 1.1);
      const spin = (g, x, y, up, hue) => {
        g.cylinder(x, y, 0, 0.3, 0.1, { hue });
        if (up) { g.cylinder(x, y, 0.1, 0.11, 0.62, { hue }); g.cone(x, y, 0.72, 0.3, 0.72, { hue }); }
        else { g.cone(x, y, 0.82, 0.3, -0.72, { hue }); g.cylinder(x, y, 0.82, 0.11, 0.6, { hue }); }
      };
      range(5, i => range(5, j => {
        const [x, y] = [-2.2 + i * 1.1, -2.2 + j * 1.1];
        if (i === 4 && j === 4) return;
        spin(s, x, y, !down.has(`${i},${j}`), down.has(`${i},${j}`) ? 'stone' : undefined);
      }));
      s.idea(g => { spin(g, 2.2, 2.2, true, 'marigold'); g.line(ringPoints([2.2, 2.2, 0.62], [1, 0, 0], [0, 1, 0], 0.62, 18, -0.75, 2.4), { curve: true, w: 2.4, layer: 1 }); }, { layer: 1 });
    } },

    /* Mass shapes the geometry; the orbit follows the shape. */
    'landau-gravity': { hue: 'iris', alt: 'A star curving a grid while a planet orbits', draw(s) {
      const f = (x, y) => 2.75 - 1.62 / Math.sqrt(0.55 + 1.1 * (x * x + y * y));
      const r = 1.65;
      s.base(3, 3);
      s.terrain(f, [-3, 3], [-3, 3], { n: 18, mesh: true, paths: [{ pts: range(49, i => [r * Math.cos(TAU * i / 48), r * Math.sin(TAU * i / 48)]), w: 0.1 }] });
      s.idea(g => g.sphere(0, 0, f(0, 0) + 0.58, 0.58), { layer: 1 });
      const t = 0.35;
      s.sphere(r * Math.cos(t), r * Math.sin(t), f(r, 0) + 0.2, 0.24, { layer: 2, hue: 'stone' });
    } },

    /* A tilted top: spin about its axis, precession about the vertical. */
    'landau-analytical-mechanics': { hue: 'iris', alt: 'A spinning top with its precession circle', draw(s) {
      const axis = unit([0.42, -0.5, 1.55]);
      const o = [-0.25, 0.3, 0.42];
      const on = k => add(o, axis, k);
      s.base();
      s.shadow(ringPoints([0.5, -0.5, 0], [1, 0, 0], [0, 1, 0], 1.25, 16).map(p => p.slice(0, 2)), 0.5);
      s.cylinder(o[0], o[1], 0, 0.62, 0.36);
      s.line([[o[0], o[1], 0.4], [o[0], o[1], 5.3]], { ink: true, dash: true, w: 1.2, box: [-1.9, -1.8, -1.9, -1.8, 0, 5] });
      s.barrel(on(0), on(1.25), 0.05, 0.62, {});
      s.barrel(on(1.25), on(1.85), 1.75, 1.75, { layer: 1 });
      s.line(ringPoints(on(1.86), ...frame(axis), 1.3), { closed: true, curve: true, layer: 2 });
      s.barrel(on(1.85), on(2.5), 0.62, 0.2, { layer: 2 });
      s.barrel(on(2.5), on(3.95), 0.16, 0.16, { layer: 2 });
      const tip = on(4.05);
      const rr = Math.hypot(tip[0] - o[0], tip[1] - o[1]);
      const ring = ringPoints([o[0], o[1], tip[2]], [1, 0, 0], [0, 1, 0], rr, 24, -0.55, 4.6);
      s.line(ring, { curve: true, w: 2.2, hue: 'marigold', layer: 3 });
      s.idea(g => { g.arrow(ring[ring.length - 2], add(ring[ring.length - 1], sub(ring[ring.length - 1], ring[ring.length - 2]), 0.9), { w: 0.14, head: 0.5 }); g.sphere(...tip, 0.27); }, { layer: 4 });
    } },

    /* A wave meets a barrier: most reflects, a little gets through. */
    'landau-quantum-methods': { hue: 'iris', alt: 'A wave tunneling through a barrier', draw(s) {
      const [k, q] = [4.6, 1.25];
      const edge = 0.62;
      const amp = Math.exp(-q * 2 * edge);
      const z = 1.7;
      s.base(3.2, 1.9);
      s.shadow([[-3, -0.55], [3, -0.55], [3, 0.55], [-3, 0.55]], 0.5);
      s.ribbon(x => z + 1.02 * Math.cos(k * (x + edge)), [-3, -edge], -0.55, 0.55, { n: 40, th: 0.15 });
      s.ribbon(x => z + 1.02 * Math.exp(-q * (x + edge)), [-edge, edge], -0.55, 0.55, { n: 12, th: 0.15 });
      s.glass(-edge, -1.35, 0, 2 * edge, 2.7, 3.5, { layer: 1 });
      s.idea(g => g.ribbon(x => z + 1.02 * amp * Math.cos(k * (x - edge)), [edge, 3], -0.55, 0.55, { n: 34, th: 0.15 }), { layer: 2 });
    } },

    /* A gas spreading out; one molecule's path is marked. */
    'landau-advanced-kinetics': { hue: 'iris', alt: 'Molecules spreading through a box', draw(s) {
      const [w, d, h] = [5.2, 3.3, 3.1];
      s.base(3.1, 2.2);
      const left = [[-2.1, -1.0, 0.5], [-2.1, 0.2, 1.2], [-1.9, 1.1, 0.45], [-1.2, -0.6, 1.5], [-1.3, 0.75, 2.2], [-1.0, 0.1, 0.5], [-2.0, -0.6, 2.4], [-0.4, 1.05, 1.1], [-0.5, -1.0, 2.5], [-0.3, -0.2, 1.7]];
      const right = [[0.9, -0.9, 0.7], [1.2, 0.95, 2.35], [2.1, -0.2, 2.1], [1.9, 1.05, 0.55]];
      left.concat(right).forEach(([x, y, z]) => { s.shadow(ringPoints([x, y, 0], [1, 0, 0], [0, 1, 0], 0.22, 8).map(p => p.slice(0, 2)), 0.05); s.sphere(x, y, z, 0.27); });
      const path = [[-1.6, 0.9, 1.45], [-0.9, 0.55, 2.35], [-0.3, 0.75, 0.75], [0.45, 0.2, 1.85], [0.75, 0.7, 1.05], [1.5, 0.35, 1.5]];
      s.line(path, { hue: 'marigold', w: 2.2, layer: 1 });
      s.idea(g => g.sphere(...path[5], 0.32), { layer: 1 });
      s.glass(-w / 2, -d / 2, 0, w, d, h, { layer: 2 });
    } },

    /* Implied volatility over strike and maturity, with one price path crossing it. */
    'quant-stochastic': { hue: 'teal', alt: 'A volatility surface with a price path running across it', draw(s) {
      const f = (x, y) => {
        const t = (y + 2.6) / 5.2;                // short maturity at the front, where the smile is steepest
        return 0.55 + 0.6 * (1 - t) + (0.09 + 0.3 * t * t) * (x + 0.25) ** 2 - 0.13 * x;
      };
      let seed = 11;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
      let x = 0.1;
      const path = range(27, i => { x = Math.max(-1.6, Math.min(1.6, x + rnd() * 0.72)); return [x, -2.6 + 5.2 * i / 26]; });
      s.base();
      s.terrain(f, [-2.6, 2.6], [-2.6, 2.6], { n: 16, skirt: 0, mesh: true, paths: [{ pts: path, w: 0.18 }] });
      const e = path[26];
      s.idea(g => g.sphere(e[0], e[1], f(...e) + 0.28, 0.27), { layer: 1 });
    } },

    /* Walk-forward validation: train on the past, leave a gap, test on what comes next. */
    'quant-ml-risk': { hue: 'teal', alt: 'Training windows followed by later test windows', draw(s) {
      s.base(3.1, 2.7);
      const h = 0.62;
      range(5, i => {
        const y = 1.6 - i * 0.96;
        const train = 1.0 + i * 0.86;
        s.box(-2.8, y, 0, 5.6, 0.7, 0.1, { hue: 'stone', flat: true, layer: -1 });
        s.box(-2.8, y, 0.1, train, 0.7, h, { shadow: true });
        const draw = g => g.box(-2.8 + train + 0.26, y, 0.1, 0.78, 0.7, h + 0.55, {});
        if (i === 4) s.idea(draw); else s.group('', draw, { hue: 'marigold' });
      });
    } }
  };

  /* Any module without its own scene: the logo's box, opening. */
  const OPEN_BOX = { hue: 'cobalt', alt: 'An open box with solids rising out of it', draw(s) {
    s.base();
    s.box(-1.35, -1.35, 0, 2.7, 2.7, 2.1, { shadow: true });
    s.raw(`<path class="void" d="${poly([[-1.05, -1.05, 2.1], [1.05, -1.05, 2.1], [1.05, 1.05, 2.1], [-1.05, 1.05, 2.1]])}"/>`, [-1, 1, -1, 1, 2.1, 2.11]);
    s.sphere(-0.45, 0.35, 2.75, 0.36, { hue: 'stone', layer: 1 });
    s.box(0.1, -0.5, 2.55, 0.6, 0.6, 0.6, { layer: 1 });
    s.idea(g => g.box(-1.35, -1.35, 3.75, 2.7, 2.7, 0.3), { layer: 2 });
  } };

  /* ============================================================
     CATEGORY SCENES
     ============================================================ */
  const CATEGORIES = {
    'core-math': { hue: 'cobalt', alt: 'Solids, blocks, and a balance of shapes', draw(s) {
      s.base(4.4, 2.2);
      range(4, i => s.box(-4 + i * 0.86, -1.7, 0, 0.8, 0.8, 0.8 * (i + 1), { cells: [1, 1, i + 1], shadow: true }));
      s.cone(0.75, -0.75, 0, 0.95, 2.7, { shadow: true });
      s.sphere(2.7, -0.8, 1.0, 1.0, { shadow: true });
      s.prism([[-3.4, 0.35], [-1.3, 0.35], [-3.4, 1.75]], 0, 0.9, { shadow: true });
      s.cylinder(0.4, 1.15, 0, 0.62, 1.05, { shadow: true });
      s.box(2.1, 0.7, 0, 1.15, 1.15, 0.95, { shadow: true });
      s.idea(g => g.box(2.1, 0.7, 1.25, 1.15, 1.15, 0.26));
    } },
    'calculus-prob': { hue: 'persimmon', alt: 'A curve, its slices, and a bell of blocks', draw(s) {
      const f = x => 0.7 + 1.5 * gauss((x + 2.3) ** 2, 0.95) + 0.2 * Math.sin(x);
      s.base(4.4, 2.2);
      s.shadow([[-4.1, -1.8], [-0.4, -1.8], [-0.4, -0.3], [-4.1, -0.3]], 1);
      s.profile(f, [-4.1, -0.4], -1.8, -0.4, { n: 26 });
      const x0 = -1.5;
      const m = (f(x0 + 1e-4) - f(x0 - 1e-4)) / 2e-4;
      s.idea(g => g.ribbon(x => f(x0) + m * (x - x0) + 0.17, [x0 - 0.95, x0 + 0.95], -1.45, -0.75, { n: 1, th: 0.17 }), { layer: 1 });
      range(9, i => { const h = 0.2 + 2.6 * gauss((i - 4) ** 2, 1.7); s.box(0.2 + i * 0.44, -1.6, 0, 0.42, 0.9, h, { shadow: true, flat: true }); });
      range(7, i => { const a = -3.9 + i * 0.62; s.box(a, 0.5, 0, 0.6, 1.1, 0.35 + 0.2 * i, { flat: true, shadow: true }); });
      s.box(1.6, 0.4, 0, 1.15, 1.15, 1.15, { shadow: true, extra: [[1.95, 0.75, 1.16], [2.4, 1.2, 1.16]].map(p => { const q = proj(p); return `<ellipse class="void" cx="${rd(q[0] * U)}" cy="${rd(q[1] * U)}" rx="2.8" ry="1.7"/>`; }).join('') });
    } },
    physics: { hue: 'iris', alt: 'A curved sheet with an orbit, a pendulum, and a spinning top', draw(s) {
      const c = [-1.7, -0.1];
      const f = (x, y) => 1.75 - 1.05 / Math.sqrt(0.6 + 1.7 * ((x - c[0]) ** 2 + (y - c[1]) ** 2));
      s.base(4.4, 2.2);
      s.terrain(f, [-4.1, 0.7], [-2.1, 1.9], { n: 16, mesh: true, paths: [{ pts: range(41, i => [c[0] + 1.25 * Math.cos(TAU * i / 40), c[1] + 1.25 * Math.sin(TAU * i / 40)]), w: 0.08 }] });
      s.idea(g => g.sphere(c[0], c[1], f(...c) + 0.55, 0.5), { layer: 1 });
      s.sphere(c[0] + 1.18, c[1] + 0.42, f(c[0] + 1.25, c[1]) + 0.18, 0.2, { hue: 'stone', layer: 2 });
      const axis = unit([0.3, -0.35, 1.5]);
      const on = k => add([2.6, 0.2, 0.05], axis, k);
      s.shadow(ringPoints([2.9, 0, 0], [1, 0, 0], [0, 1, 0], 0.9, 14).map(p => p.slice(0, 2)), 0.3);
      s.barrel(on(0), on(0.95), 0.04, 0.42, { layer: 1 });
      s.barrel(on(0.95), on(1.35), 1.2, 1.2, { layer: 2 });
      s.barrel(on(1.35), on(1.8), 0.4, 0.14, { layer: 3 });
      s.barrel(on(1.8), on(2.7), 0.12, 0.12, { layer: 3 });
      s.sphere(...on(2.8), 0.2, { layer: 4 });
    } },
    'quant-finance': { hue: 'teal', alt: 'Columns of outcomes under a moving price path', draw(s) {
      s.base(2.2, 4.4);
      const h = [0.8, 1.15, 0.95, 1.45, 1.2, 1.7, 1.5, 2.0];
      const y = i => 3.2 - i * 1.02;
      h.forEach((v, i) => s.box(-1.75, y(i), 0, 0.8, 0.8, v, { shadow: true }));
      h.forEach((v, i) => s.box(0.55, y(i), 0, 0.8, 0.8, 0.22 + 0.85 * gauss((i - 3.5) ** 2, 1.6), { shadow: true }));
      const p = h.map((v, i) => [-1.35, y(i) + 0.4, v + 0.7]);
      s.idea(g => { g.tube(p.slice(0, 7), { w: 0.2, straight: true }); g.arrow(p[6], add(p[7], [0, -0.25, 0.2]), { w: 0.2 }); p.slice(0, 7).forEach(q => g.sphere(...q, 0.17, { layer: 1 })); }, { layer: 1 });
    } },
    'test-prep': { hue: 'rose', alt: 'An answer sheet, a pencil, and a clock', draw(s) {
      s.base(4.4, 2.2);
      s.box(-4, -1.8, 0, 4.4, 3.6, 0.16, { hue: 'stone', flat: true, shadow: true });
      range(4, r => {
        const y = -1.3 + r * 0.86;
        s.line([[-3.7, y, 0.17], [-3.2, y, 0.17]], { w: 3, layer: 1 });
        range(5, c => {
          const x = -2.6 + c * 0.62;
          if (c === [2, 0, 3, 1][r]) s.cylinder(x, y, 0.16, 0.22, 0.1, { layer: 1 });
          else s.line(ringPoints([x, y, 0.17], [1, 0, 0], [0, 1, 0], 0.2, 12), { closed: true, curve: true, w: 1.3, layer: 1 });
        });
      });
      const c = [2.6, 0, 1.75];
      s.shadow([[1.6, -0.3], [3.6, -0.3], [3.6, 0.3], [1.6, 0.3]], 0.8);
      s.box(2.1, -0.35, 0, 1.0, 0.7, 0.4, { layer: 2 });
      s.barrel(add(c, [0, -0.4, 0]), add(c, [0, 0.25, 0]), 1.3, 1.3, { layer: 2 });
      s.raw(`<path class="s8" d="${smooth(ringPoints(add(c, [0, 0.26, 0]), [1, 0, 0], [0, 0, 1], 1.06), true)}"/>`, [1.5, 3.7, 0.26, 0.27, 0.6, 2.9], { layer: 3 });
      s.line([add(c, [0, 0.28, 0]), add(c, [0, 0.28, 0.78])], { ink: true, w: 3, layer: 4 });
      s.idea(g => { g.tube([add(c, [0, 0.3, 0]), add(c, [0.55, 0.3, 0.3])], { w: 0.17, straight: true }); g.sphere(...add(c, [0, 0.3, 0]), 0.13); }, { layer: 5 });
      const end = [-1.9, 1.55, 0.36];
      const dir = unit([1, 0.02, 0]);
      const on = k => add(end, dir, k);
      s.barrel(on(0), on(0.18), 0.02, 0.07, { hue: 'ink', layer: 6 });
      s.barrel(on(0.18), on(0.62), 0.07, 0.22, { hue: 'stone', layer: 7 });
      s.barrel(on(0.62), on(3.1), 0.22, 0.22, { hue: 'marigold', layer: 8 });
      s.barrel(on(3.1), on(3.4), 0.22, 0.22, { layer: 9 });
    } }
  };

  /* ============================================================
     BADGES
     ============================================================ */
  const hexagon = (r, turn = 0) => range(6, i => [r * Math.cos(turn + TAU * i / 6), r * Math.sin(turn + TAU * i / 6)]);
  const plinth = s => {
    s.floor = poly(hexagon(1.95, Math.PI / 12).map(p => [...p, 0]));
    return s.prism(hexagon(1.95, Math.PI / 12), -0.4, 0, { cls: 'soft', layer: -3 });
  };
  const octahedron = (g, x, y, z, r, h) => {
    const m = [[x + r, y, z], [x, y + r, z], [x - r, y, z], [x, y - r, z]];
    g.faces(m.flatMap((p, i) => { const q = m[(i + 1) % 4]; return [[p, q, [x, y, z + h]], [q, p, [x, y, z - h]]]; }));
  };
  const BADGES = {
    first: { hue: 'cobalt', draw(s) { s.box(-0.8, -0.8, 0, 1.6, 1.6, 1.45, { shadow: true }); s.idea(g => g.box(-0.8, -0.8, 1.95, 1.6, 1.6, 0.28)); } },
    run: { hue: 'persimmon', draw(s) { [0, 1, 2].forEach(i => s.box(-1.35 + i * 0.95, -0.4, 0, 0.8, 0.8, 0.55 + i * 0.6, { shadow: true })); s.idea(g => g.sphere(0.95, 0, 2.25, 0.36)); } },
    days: { hue: 'teal', draw(s) { range(7, i => { const a = -0.5 + i * TAU / 7; const o = i < 6 ? {} : { hue: 'marigold' }; s.cylinder(1.12 * Math.cos(a), 1.12 * Math.sin(a), 0, 0.36, 0.45 + 0.17 * i, { ...o, shadow: true }); }); } },
    solved: { hue: 'cobalt', draw(s) { s.box(-1.1, -1.1, 0, 2.2, 2.2, 0.55, { cells: [3, 3, 1], shadow: true }); s.box(-1.1, -1.1, 0.55, 1.47, 1.47, 0.55, { cells: [2, 2, 1] }); s.idea(g => g.box(-1.1, -1.1, 1.25, 0.73, 0.73, 0.73)); } },
    level: { hue: 'iris', draw(s) { s.cylinder(0, 0, 0, 1.25, 0.45, { shadow: true }); s.cylinder(0, 0, 0.45, 0.9, 0.5); s.cylinder(0, 0, 0.95, 0.55, 0.55); s.idea(g => octahedron(g, 0, 0, 2.45, 0.52, 0.72)); } },
    mastery: { hue: 'jade', draw(s) { s.shadow(hexagon(0.7), 0.5); octahedron(s, -0.15, -0.15, 1.55, 1.1, 1.5); s.idea(g => octahedron(g, 0.85, 0.75, 0.75, 0.5, 0.72), { layer: 1 }); } },
    accuracy: { hue: 'rose', draw(s) { s.cylinder(0, 0, 0, 1.5, 0.3, { shadow: true }); s.cylinder(0, 0, 0.3, 1.0, 0.14, { hue: 'stone' }); s.cylinder(0, 0, 0.44, 0.55, 0.14); s.idea(g => { g.barrel([0, 0, 0.58], [0.35, -0.4, 2.0], 0.06, 0.1, { layer: 0 }); octahedron(g, 0.42, -0.48, 2.3, 0.32, 0.42); }, { layer: 1 }); } },
    speed: { hue: 'teal', draw(s) { const c = [0, 0, 1.25]; s.shadow([[-0.9, -0.3], [0.9, -0.3], [0.9, 0.3], [-0.9, 0.3]], 0.6); s.box(-0.25, -0.3, 2.35, 0.5, 0.42, 0.4); s.barrel(add(c, [0, -0.35, 0]), add(c, [0, 0.3, 0]), 1.15, 1.15); s.raw(`<path class="s8" d="${smooth(ringPoints(add(c, [0, 0.31, 0]), [1, 0, 0], [0, 0, 1], 0.92), true)}"/>`, [-1, 1, 0.31, 0.32, 0.2, 2.2]); s.idea(g => g.tube([add(c, [0, 0.36, 0]), add(c, [0.5, 0.36, 0.5])], { w: 0.2, straight: true }), { layer: 1 }); } },
    challenge: { hue: 'persimmon', draw(s) { s.cone(-0.3, -0.3, 0, 1.25, 2.2, { shadow: true }); s.cone(0.85, 0.75, 0, 0.7, 1.15, { shadow: true }); s.idea(g => { g.line([[-0.3, -0.3, 2.1], [-0.3, -0.3, 3.3]], { ink: true, w: 2 }); g.faces([[[-0.3, -0.3, 3.3], [-0.3, -0.3, 2.65], [0.6, -0.3, 2.97]].reverse()], { layer: 1 }); g.raw(`<path class="s6" d="${poly([[-0.3, -0.3, 3.35], [-0.3, -0.3, 2.65], [0.65, -0.3, 3.0]])}"/>`, [0, 1, 0, 1, 2, 3], { layer: 1 }); }, { layer: 1 }); } },
    daily: { hue: 'marigold', draw(s) { s.sphere(0, 0, 1.5, 0.78, { shadow: true }); range(8, i => { const a = i * TAU / 8; const [h, v] = [Math.cos(a), Math.sin(a)]; const c = proj([0, 0, 1.5]); const p = k => [c[0] + h * k, c[1] + v * k]; s.raw(`<path class="tube c4" stroke-width="5" d="M${px(p(1.35))}L${px(p(1.72))}"/>`, [0, 0, 0, 0, 1, 1], { layer: 1 }); }); } },
    method: { hue: 'iris', draw(s) { s.cylinder(0, 0, 0, 0.5, 0.22, { shadow: true }); s.cylinder(0, 0, 0.22, 0.13, 2.75); s.box(-0.1, -0.08, 1.25, 1.35, 0.2, 0.5, { layer: 1 }); s.idea(g => g.prism([[-0.1, 0.1], [0.1, 0.1], [0.1, 1.2], [0, 1.45], [-0.1, 1.2]], 2.05, 2.6), { layer: 2 }); } },
    recovery: { hue: 'jade', draw(s) { s.cylinder(0, 0, 0, 0.85, 0.75, { hue: 'persimmon', shadow: true, cap: 1 }); s.tube([[0, 0, 0.7], [0.06, -0.06, 1.3], [0, 0, 1.95]], { w: 0.17 }); const leaf = (h, v, k) => { const o = proj([0, 0, 1.7]); const p = (a, b) => px([o[0] + a * k, o[1] - b]); return `<path class="s5" d="M${p(0, 0)}Q${p(0.35 * h, 0.85 * v)} ${p(1.15 * h, 0.8 * v)}Q${p(1.0 * h, 0.05 * v)} ${p(0, 0)}Z"/>`; }; s.raw(leaf(1, 1, 1), [0, 0, 0, 0, 1, 1], { layer: 1 }); s.raw(leaf(1, 0.8, -0.85), [0, 0, 0, 0, 1, 1], { layer: 1 }); s.idea(g => g.sphere(0, 0, 2.35, 0.3), { layer: 2 }); } },
    calibration: { hue: 'cobalt', draw(s) { s.cylinder(0, 0, 0, 0.8, 0.28, { shadow: true }); s.cone(0, 0, 0.28, 0.42, 1.05); const [a, b] = [ground(-1.45, 0, 1.36), ground(1.45, 0, 1.36)]; s.barrel(a, b, 0.09, 0.09, { layer: 1 }); s.box(a[0] - 0.32, a[1] - 0.32, 1.46, 0.64, 0.64, 0.64, { layer: 1 }); s.idea(g => g.sphere(b[0], b[1], 1.86, 0.38), { layer: 1 }); } },
    bridge: { hue: 'cobalt', draw(s) { s.box(-1.55, -0.55, 0, 0.7, 1.1, 1.0, { shadow: true }); s.box(0.85, -0.55, 0, 0.7, 1.1, 1.0, { shadow: true }); s.idea(g => g.ribbon(x => 1.12 + 0.75 * (1 - (x / 1.55) ** 2), [-1.55, 1.55], -0.55, 0.55, { n: 18, th: 0.24 }), { layer: 1 }); } }
  };

  /* ---------- Public API ---------- */
  function render(set, id, view, o, fallback) {
    const spec = (Object.prototype.hasOwnProperty.call(set, id) && set[id]) || fallback;
    const s = new Scene(spec === fallback && o.hue ? o.hue : spec.hue);
    if (o.before) o.before(s);
    spec.draw(s);
    return s.svg(view, { ...o, title: o.label ? (o.label === true ? spec.alt : o.label) : '' });
  }
  const module = (id, o = {}) => render(MODULES, id, [-5.9, -6.05, 11.8, 9.75], o, OPEN_BOX);
  const category = (id, o = {}) => render(CATEGORIES, id, [-6.4, -4.7, 12.8, 8.6], o, CATEGORIES['core-math']);
  const badge = (id, o = {}) => render(BADGES, id, [-2.55, -3.45, 5.1, 5.1], { ...o, before: plinth }, BADGES.first);

  /* A stepping stone for the course map. The slab height carries the state: raised, open, or pressed. */
  function platform({ state = 'open', hue = 'cobalt', label = '', size } = {}) {
    const s = new Scene(hue);
    const h = { current: 0.95, open: 0.6, done: 0.24 }[state] || 0.6;
    const w = 1.5;
    const c = 0.3;
    const pts = k => [[-k + c, -k], [k - c, -k], [k, -k + c], [k, k - c], [k - c, k], [-k + c, k], [-k, k - c], [-k, -k + c]];
    s.prism(pts(w + 0.16), -0.24, 0, { cls: 'soft', layer: -1 });
    const tint = state === 'open' ? 'stone' : hue;
    s.prism(pts(w), 0, h, { hue: tint });
    const inner = pts(w - 0.22).map(p => [...p, h]);
    s.put(`<path class="inset" d="${poly(inner)}"/>`, [0, 0, 0, 0, h, h], { hue: tint, layer: 1 });
    if (state === 'done') s.put(`<path class="tick" d="M${[ground(-0.62, 0.02, h), ground(-0.16, 0.34, h), ground(0.72, -0.3, h)].map(at).join('L')}"/>`, [0, 0, 0, 0, h, h], { layer: 2 });
    else if (label && state !== 'current') s.put(`<text class="glyph num" text-anchor="middle" font-size="${rd(1.35 * U)}" transform="matrix(.866 .5 -.866 .5 0 ${rd(-h * U)})" dy=".35em">${label}</text>`, [0, 0, 0, 0, h, h], { layer: 2, hue: tint });
    return s.svg([-3.1, -2.75, 6.2, 4.95], { size, cls: `platform is-${state}` });
  }

  /* One small cube per day: active, frozen, paused, today, or empty. */
  function day(state = 'empty', size = 40) {
    const hue = { active: 'marigold', frozen: 'teal', paused: 'stone', today: 'marigold', empty: 'stone' }[state] || 'stone';
    const s = new Scene(hue);
    if (state === 'active') s.box(-0.8, -0.8, 0, 1.6, 1.6, 1.6);
    else if (state === 'frozen') { s.glass(-0.8, -0.8, 0, 1.6, 1.6, 1.6, {}); s.box(-0.45, -0.45, 0, 0.9, 0.9, 0.9); }
    else s.box(-0.8, -0.8, 0, 1.6, 1.6, state === 'paused' ? 0.8 : 0.3, { flat: true });
    return s.svg([-1.7, -2.5, 3.4, 3.6], { size, cls: `day is-${state}` });
  }

  return {
    module, category, badge, platform, day, Scene,
    ids: { modules: Object.keys(MODULES), categories: Object.keys(CATEGORIES), badges: Object.keys(BADGES) },
    hue: id => (MODULES[id] || CATEGORIES[id] || {}).hue || 'cobalt',
    alt: id => (MODULES[id] || CATEGORIES[id] || {}).alt || ''
  };
})();
if (typeof window !== 'undefined') window.IsoArt = IsoArt;
