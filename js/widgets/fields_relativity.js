/* 2D widgets for electromagnetism, media, continuum, and relativity: see docs/widget-sdk.md.
   PhysicsMath holds the pure functions, with their units and signs. Figures are pixel stages with one to three plots,
   built the same way as in waves_fields.js. */
(function (root) {
  'use strict';

  const { PI, abs, sin, cos, exp, sqrt, hypot, floor, ceil, round, pow, atan2 } = Math;
  const TAU = 2 * PI;
  const DEG = PI / 180;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = n => Array.from({ length: n }, (_, i) => i);
  const sum = list => list.reduce((a, b) => a + b, 0);

  /* ---------- Point charges in space, seen in the plane that holds them ----------
     Charges in nC, lengths in m. Field in V/m, potential in V with zero far away. */
  const COULOMB = 8.988;
  function pointField(charges, x, y) {
    const e = [0, 0];
    charges.forEach(c => {
      const [dx, dy] = [x - c.x, y - c.y];
      const r = hypot(dx, dy);
      const g = COULOMB * c.q / (r * r * r);
      e[0] += g * dx;
      e[1] += g * dy;
    });
    return e;
  }
  const pointPotential = (charges, x, y) => sum(charges.map(c => COULOMB * c.q / hypot(x - c.x, y - c.y)));
  /* Follows the field direction from [x, y] until a charge, a rest point, or `far` from the origin. `way` is -1 to walk backward. */
  function fieldLine(charges, x, y, way, far) {
    const out = [[x, y]];
    const dir = (u, v) => { const e = pointField(charges, u, v); const len = hypot(e[0], e[1]); return len > 1e-4 ? [way * e[0] / len, way * e[1] / len] : null; };
    for (let i = 0; i < 900; i++) {
      const near = Math.min(...charges.map(c => hypot(x - c.x, y - c.y)));
      const h = clamp(0.16 * near, 0.014, 0.14);
      const a = dir(x, y);
      const b = a && dir(x + a[0] * h / 2, y + a[1] * h / 2);
      if (!b) break;
      x += b[0] * h;
      y += b[1] * h;
      out.push([x, y]);
      if (hypot(x, y) > far || charges.some(c => c.q * way < 0 && hypot(x - c.x, y - c.y) < 0.07)) break;
    }
    return out;
  }
  /* Lines leave the stronger sign at even angles, `per` of them for each nC. Each list runs along the field. */
  function fieldLines(charges, per, far) {
    const live = charges.filter(c => c.q);
    const way = sum(live.map(c => c.q)) >= 0 ? 1 : -1;
    return [].concat(...live.filter(c => c.q * way > 0).map(c => {
      const n = round(per * abs(c.q));
      return range(n).map(i => { const a = TAU * (i + 0.5) / n; const line = fieldLine(live, c.x + 0.06 * cos(a), c.y + 0.06 * sin(a), way, far); return way > 0 ? line : line.reverse(); });
    }));
  }

  /* Lines of equal potential, each a list of points. Every line is found on a ray from a charge and walked at right angles to the field,
     with one Newton step back to its level at each point. Lines end `far` from the origin. */
  function levelLines(charges, levels, far) {
    const live = charges.filter(c => c.q);
    const height = p => pointPotential(live, p[0], p[1]);
    const settle = (p, level) => { const e = pointField(live, p[0], p[1]); const k = (height(p) - level) / Math.max(1e-6, e[0] * e[0] + e[1] * e[1]); return [p[0] + k * e[0], p[1] + k * e[1]]; };
    const walk = (start, level, way) => {
      const out = [start];
      let p = start;
      for (let i = 0; i < 500; i++) {
        const h = clamp(0.16 * Math.min(...live.map(c => hypot(p[0] - c.x, p[1] - c.y))), 0.02, 0.14);
        const e = pointField(live, p[0], p[1]);
        const len = hypot(e[0], e[1]);
        if (len < 0.2) break;
        p = settle([p[0] - way * h * e[1] / len, p[1] + way * h * e[0] / len], level);
        if (i > 4 && hypot(p[0] - start[0], p[1] - start[1]) < 1.2 * h) return { points: out.concat([start]), closed: true };
        out.push(p);
        if (!(hypot(p[0], p[1]) < far)) break;
      }
      return { points: out, closed: false };
    };
    return [].concat(...levels.map(level => {
      const found = [];
      live.forEach(c => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => {
        const at = r => [c.x + r * i, c.y + r * j];
        for (let r = 0.08; r < far; r *= 1.15) {
          let [lo, hi] = [r, 1.15 * r];
          if ((height(at(lo)) - level) * (height(at(hi)) - level) > 0) continue;
          for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; if ((height(at(lo)) - level) * (height(at(mid)) - level) > 0) lo = mid; else hi = mid; }
          const start = at(lo);
          if (hypot(start[0], start[1]) > far || found.some(line => line.some(p => hypot(p[0] - start[0], p[1] - start[1]) < 0.1))) continue;
          const one = walk(start, level, 1);
          found.push(one.closed ? one.points : walk(start, level, -1).points.slice(1).reverse().concat(one.points));
        }
      }));
      return found;
    }));
  }

  /* ---------- Loops around line sources ----------
     A straight charged line through the page has field q / (2 pi eps0 r) outward; a straight wire has field mu0 I / (2 pi r) around it.
     Both give the same bookkeeping: a piece of loop collects q (or I) times the share of a full turn that it covers, seen from the line. */
  const turnShare = (p, q, c) => {
    const [a, b] = [[p[0] - c.x, p[1] - c.y], [q[0] - c.x, q[1] - c.y]];
    return atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / TAU;
  };
  /* `points` run counterclockwise and do not repeat the first one. `density` is the amount per share of the loop's length. */
  function walkLoop(points, sources) {
    const n = points.length;
    const next = i => points[(i + 1) % n];
    const steps = points.map((p, i) => hypot(next(i)[0] - p[0], next(i)[1] - p[1]));
    const length = sum(steps);
    const got = points.map((p, i) => sum(sources.map(c => c.q * turnShare(p, next(i), c))));
    const share = [0];
    const total = [0];
    steps.forEach((d, i) => { share.push(share[i] + d / length); total.push(total[i] + got[i]); });
    /* Adding 0 turns a rounded -0 into 0. */
    const turns = sources.map(c => round(sum(points.map((p, i) => turnShare(p, next(i), c)))) + 0);
    const gap = Math.min(...sources.map(c => Math.min(...points.map((p, i) => {
      const q = next(i);
      const t = clamp(((c.x - p[0]) * (q[0] - p[0]) + (c.y - p[1]) * (q[1] - p[1])) / (steps[i] * steps[i]), 0, 1);
      return hypot(c.x - lerp(p[0], q[0], t), c.y - lerp(p[1], q[1], t));
    }))));
    return { points, length, share, total, density: got.map((v, i) => v * length / steps[i]), turns, gap };
  }
  const blob = (cx, cy, r, dent, n = 180) => range(n).map(i => { const a = TAU * i / n; const q = r * (1 + dent * (0.26 * cos(3 * a) + 0.13 * sin(2 * a))); return [cx + q * cos(a), cy + q * sin(a)]; });
  function box(x0, y0, x1, y1, n = 240) {
    const corners = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const lens = corners.map((p, i) => { const q = corners[(i + 1) % 4]; return hypot(q[0] - p[0], q[1] - p[1]); });
    const whole = sum(lens);
    return [].concat(...corners.map((p, i) => { const q = corners[(i + 1) % 4]; const m = Math.max(1, round(n * lens[i] / whole)); return range(m).map(j => [lerp(p[0], q[0], j / m), lerp(p[1], q[1], j / m)]); }));
  }
  /* Field of straight wires. Currents in A, positive out of the page; lengths in cm; field in microtesla. */
  function wireField(wires, x, y) {
    const b = [0, 0];
    wires.forEach(w => { const [dx, dy] = [x - w.x, y - w.y]; const g = 20 * w.q / (dx * dx + dy * dy); b[0] -= g * dy; b[1] += g * dx; });
    return b;
  }

  /* ---------- Induction ----------
     Flux counts positive toward the reader, and a positive voltage drives current counterclockwise. T, m, s, V. */
  const FIELD_WIDTH = 2;
  const TRACK = 2.4;
  function loopFlux(s, t) {
    if (s.mode === 'change') return (s.B + s.rate * t) * s.w * s.h;
    const x = loopPlace(s, t);
    return s.B * s.h * Math.max(0, Math.min(x + s.w / 2, FIELD_WIDTH / 2) - Math.max(x - s.w / 2, -FIELD_WIDTH / 2));
  }
  const loopPlace = (s, t) => (s.mode === 'change' ? 0 : Math.min(TRACK, -TRACK + s.v * t));
  function loopVoltage(s, t) {
    if (s.mode === 'change') return -s.rate * s.w * s.h;
    const x = loopPlace(s, t);
    if (x >= TRACK) return 0;
    const inside = q => q > -FIELD_WIDTH / 2 && q <= FIELD_WIDTH / 2;
    return -s.B * s.h * s.v * ((inside(x + s.w / 2) ? 1 : 0) - (inside(x - s.w / 2) ? 1 : 0));
  }

  const PM = { COULOMB, pointField, pointPotential, fieldLine, fieldLines, levelLines, turnShare, walkLoop, blob, box, wireField, loopFlux, loopPlace, loopVoltage, FIELD_WIDTH, TRACK };
  root.PhysicsMath = PM;

  const W = root.MathWidgets;
  if (!W) return;

  /* ---------- Shared parts of the figures ---------- */
  const get = (v, s) => (typeof v === 'function' ? v(s) : v);
  const num = (v, digits = 2) => root.MathFig.format(v, digits);
  /* Up to `digits` decimals, without trailing zeros. */
  const short = (v, digits = 2) => num(v, (String(Number(Number(v).toFixed(digits))).split('.')[1] || '').length);
  const stick = (v, targets, reach) => { const hit = targets.find(t => abs(v - t) < reach); return hit === undefined ? v : hit; };
  const pathOf = (points, close) => (points.length ? `M${points.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}${close ? 'Z' : ''}` : '');

  /* World units are pixels with y pointing up, so a widget can place several plots with boxes [left, bottom, right, top]. */
  const stage = (wide, narrow = 400) => ({
    view: w => ({ x: [0, w], y: [0, w < 480 ? Math.min(w * 1.18, narrow) : wide] }), equal: true, pad: 0, minHeight: 100, maxHeight: 900
  });
  const GAP = 12;
  const stacked = share => [
    (w, h) => [0, (h - GAP) * (1 - share) + GAP, w, h],
    (w, h) => [0, 0, w, (h - GAP) * (1 - share)]
  ];

  let serial = 0;
  function plot(fig, o) {
    const pad = Object.assign({ l: 12, r: 14, t: 12, b: 12 }, o.pad);
    const map = (s = fig.state) => {
      const [l, b, r, t] = o.box(fig.width, fig.height, fig.narrow);
      const [xa, xb] = get(o.x, s);
      const [ya, yb] = get(o.y, s);
      let sx = (r - l - pad.l - pad.r) / (xb - xa);
      let sy = (t - b - pad.t - pad.b) / (yb - ya);
      if (o.equal) sx = sy = Math.min(sx, sy);
      const x0 = l + pad.l + (r - l - pad.l - pad.r - sx * (xb - xa)) / 2 - xa * sx;
      const y0 = b + pad.b + (t - b - pad.t - pad.b - sy * (yb - ya)) / 2 - ya * sy;
      return { l, b, r, t, sx, sy, X: x => x0 + x * sx, Y: y => y0 + y * sy, x: [(l - x0) / sx, (r - x0) / sx], y: [(b - y0) / sy, (t - y0) / sy] };
    };
    const at = p => s => { const m = map(s); const q = get(p, s); return [m.X(q[0]), m.Y(q[1])]; };
    const inv = (p, s) => { const m = map(s); return [(p[0] - m.X(0)) / m.sx, (p[1] - m.Y(0)) / m.sy]; };
    /* Draws paths clipped to the plot. `make` returns { d, ...paint } or a list of them. */
    function draw(make, opts = {}) {
      const id = `${fig.id}-w${++serial}`;
      return fig.custom(ctx => {
        const m = map(ctx.state);
        const X = x => ctx.px([m.X(x), 0])[0];
        const Y = y => ctx.px([0, m.Y(y)])[1];
        const list = [].concat(make(ctx.state, { m, X, Y, px: (x, y) => [X(x), Y(y)], ctx })).filter(q => q && q.d);
        ctx.marks = opts.quiet ? null : [].concat(...list.map(q => q.marks || []));
        const [x0, y0] = ctx.px([m.l, m.t]);
        const [x1, y1] = ctx.px([m.r, m.b]);
        const window = ctx.el('clipPath', { id }, [ctx.el('rect', { x: x0, y: y0, width: Math.max(0, x1 - x0), height: Math.max(0, y1 - y0), rx: 14 })]);
        return [window].concat(list.map(q => {
          const look = Object.assign({ 'clip-path': `url(#${id})`, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, q);
          delete look.marks;
          Object.keys(look).forEach(k => { if (look[k] === undefined) delete look[k]; });
          return ctx.el('path', look);
        }));
      }, { layer: opts.layer || 'main', show: opts.show, key: opts.key });
    }

    const P = {
      map, at, inv, draw,
      /* Border, grid, axes, and numbers. */
      frame(a = {}) {
        fig.custom(ctx => {
          const m = map(ctx.state);
          const [x0, y0] = ctx.px([m.l, m.t]);
          const [x1, y1] = ctx.px([m.r, m.b]);
          const X = x => ctx.px([m.X(x), 0])[0];
          const Y = y => ctx.px([0, m.Y(y)])[1];
          const step = (given, scale, gap) => { let q = given || root.MathFig.niceStep(gap / scale); while (q * scale < (gap > 44 ? 26 : 19)) q *= 2; return q; };
          const given = [].concat(get(a.step, ctx.state));
          const st = [step(given[0], m.sx, 48), step(given[1], m.sy, 42)];
          const ticks = k => { const out = []; const r = k ? m.y : m.x; for (let i = ceil(r[0] / st[k]); i * st[k] <= r[1] && out.length < 80; i++) out.push(i * st[k]); return out; };
          const xs = ticks(0);
          const ys = ticks(1);
          const nodes = [];
          if (a.grid !== false) nodes.push(ctx.el('path', { d: xs.map(x => `M${X(x).toFixed(2)} ${y0}V${y1}`).concat(ys.map(y => `M${x0} ${Y(y).toFixed(2)}H${x1}`)).join(''), stroke: 'grid', width: 1.25, opacity: 0.55 }));
          nodes.push(ctx.el('rect', { x: x0 + 0.75, y: y0 + 0.75, width: x1 - x0 - 1.5, height: y1 - y0 - 1.5, rx: 14, stroke: 'grid' }));
          const ax = clamp(X(0), x0, x1);
          const ay = clamp(Y(0), y0, y1);
          const hasX = a.xAxis !== false && ay > y0 + 1 && ay < y1 - 1;
          const hasY = a.yAxis !== false && ax > x0 + 1 && ax < x1 - 1;
          const right = x1 - 6;
          const top = y0 + 6;
          let d = '';
          if (hasX) d += `M${x0} ${ay}H${right}M${right - 6} ${ay - 4.5}L${right} ${ay}L${right - 6} ${ay + 4.5}`;
          if (hasY) d += `M${ax} ${y1}V${top}M${ax - 4.5} ${top + 6}L${ax} ${top}L${ax + 4.5} ${top + 6}`;
          const digits = q => { const e = Math.max(0, -floor(Math.log10(q) + 1e-9)); return abs(q * pow(10, e) - round(q * pow(10, e))) > 1e-6 ? e + 1 : e; };
          const show = (v, k) => (a.tick ? a.tick(v, k, ctx.state) : a.pi && k === 0 ? piText(v) : num(v, digits(st[k])));
          const shown = [].concat(a.numbers === undefined ? ['x', 'y'] : a.numbers || []);
          const texts = [];
          if (hasX) {
            let last = -Infinity;
            xs.forEach(x => {
              const q = X(x);
              if (q > right - 10 || q < x0 + 9 || (hasY && abs(q - ax) < 2)) return;
              d += `M${q.toFixed(2)} ${ay - 3.5}v7`;
              const text = shown.includes('x') ? show(x, 0) : '';
              const wide = text.length * 7.4;
              if (!text || q - wide / 2 < Math.max(last + 6, x0 + 4) || q + wide / 2 > right - 4) return;
              last = q + wide / 2;
              texts.push([q, ay + 17 < y1 - 2 ? ay + 17 : ay - 9, 'middle', text]);
            });
          }
          if (hasY) {
            ys.forEach(y => {
              const q = Y(y);
              if (q < top + 9 || q > y1 - 7 || (hasX && abs(q - ay) < 2)) return;
              d += `M${ax - 3.5} ${q.toFixed(2)}h7`;
              const text = shown.includes('y') ? show(y, 1) : '';
              const left = ax - 9 - text.length * 7 > x0 + 1;
              if (text) texts.push([left ? ax - 8 : ax + 8, q + 4.5, left ? 'end' : 'start', text]);
            });
          }
          nodes.push(ctx.el('path', { d, stroke: 'muted', width: 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
          texts.forEach(t => nodes.push(ctx.el('text', { class: 'mf-tick', x: t[0].toFixed(1), y: t[1].toFixed(1), 'text-anchor': t[2], text: t[3] })));
          ctx.marks = [];
          if (hasX) for (let q = x0; q < right; q += 9) ctx.marks.push([q, ay]);
          if (hasY) for (let q = top; q < y1; q += 9) ctx.marks.push([ax, q]);
          texts.forEach(t => { const w = t[3].length * 7; const l = t[2] === 'end' ? t[0] - w : t[2] === 'start' ? t[0] : t[0] - w / 2; for (let q = l; q <= l + w; q += 7) ctx.marks.push([q, t[1] - 4], [q, t[1] - 10]); });
          return nodes;
        }, { layer: 'grid', show: a.show });
        const ends = k => s => { const m = map(s); return k ? [clamp(m.X(0), m.l, m.r), m.t - 8] : [m.r - 8, clamp(m.Y(0), m.b, m.t)]; };
        if (a.xLabel) fig.label(ends(0), a.xLabel, { prefer: 'nw', r: 6, priority: 4, show: a.show });
        if (a.yLabel) fig.label(ends(1), a.yLabel, { prefer: 'se', r: 8, priority: 4, show: a.show });
        if (a.title) P.title(a.title, { hue: a.hue, show: a.show, corner: a.corner });
        return P;
      },
      /* A caption in a corner of the plot, or beside the vertical axis. */
      title(text, opts = {}) {
        const corner = s => get(opts.corner, s) || 'nw';
        return fig.label(s => { const m = map(s); const c = corner(s); return [c.includes('w') ? m.l + 12 : m.r - 12, c.includes('n') ? m.t - 9 : m.b + 9]; }, text,
          { text: true, size: 'sm', prefer: s => ({ nw: 'se', ne: 'sw', sw: 'ne', se: 'nw' }[corner(s)]), r: 0, pin: true, priority: 6, room: s => { const m = map(s); return m.r - m.l - 20; }, hue: opts.hue, show: opts.show, halo: true });
      },
      curve(f, opts = {}) {
        return draw((s, { m, X, Y }) => {
          const dom = get(opts.domain, s) || m.x;
          const a = Math.max(m.x[0], dom[0]);
          const b = Math.min(m.x[1], dom[1]);
          const runs = b > a ? root.MathFig.sampleCurve(x => f(x, s), a, b, { X, Y, height: fig.height }) : [];
          return { d: runs.map(r => pathOf(r)).join(''), hue: get(opts.hue, s), stroke: opts.stroke, width: get(opts.width, s) || 3.25, dash: get(opts.dash, s), opacity: get(opts.opacity, s), marks: [].concat(...runs).filter((_, i) => i % 3 === 0) };
        }, opts);
      },
      area(f, g, limits, opts = {}) {
        const low = typeof g === 'function' ? g : () => g || 0;
        return draw((s, { m, X, Y }) => {
          const [p, q] = get(limits, s) || m.x;
          const a = Math.max(Math.min(p, q), m.x[0]);
          const b = Math.min(Math.max(p, q), m.x[1]);
          if (!(b > a)) return null;
          const n = clamp(ceil((b - a) * m.sx / 2.5), 2, 500);
          const parts = [[], []];
          for (let i = 0; i <= n; i++) {
            const x = lerp(a, b, i / n);
            const y1 = f(x, s);
            const y0 = low(x, s);
            if (!Number.isFinite(y0 + y1)) continue;
            parts[0].push([x, opts.hueBelow ? Math.max(y1, y0) : y1, y0]);
            parts[1].push([x, Math.min(y1, y0), y0]);
          }
          const yy = y => clamp(Y(y), -2 * fig.height, 3 * fig.height);
          const shape = list => (list.length > 1 ? pathOf(list.map(k => [X(k[0]), yy(k[1])]).concat(list.map(k => [X(k[0]), yy(k[2])]).reverse()), true) : '');
          const paint = { stroke: false, fill: opts.fill === undefined ? true : get(opts.fill, s), opacity: get(opts.opacity, s) };
          return [Object.assign({ d: shape(parts[0]), hue: get(opts.hue, s) }, paint), opts.hueBelow ? Object.assign({ d: shape(parts[1]), hue: opts.hueBelow }, paint) : null];
        }, Object.assign({ layer: 'fill' }, opts));
      },
      segment: (p, q, opts) => fig.segment(at(p), at(q), opts),
      vector: (p, q, opts) => fig.vector(at(p), at(q), opts),
      point: (p, opts) => fig.point(at(p), opts),
      /* `either: [side, otherSide, test]` places the label by state, since `prefer` takes a fixed side. */
      label(p, tex, opts = {}) {
        if (!opts.either) return fig.label(at(p), tex, opts);
        const [side, other, test] = opts.either;
        const rest = Object.assign({}, opts);
        delete rest.either;
        const shown = s => (opts.show === undefined ? true : !!get(opts.show, s));
        fig.label(at(p), tex, Object.assign({}, rest, { prefer: side, show: s => !!test(s) && shown(s) }));
        return fig.label(at(p), tex, Object.assign({}, rest, { prefer: other, show: s => !test(s) && shown(s) }));
      },
      /* A knob for one parameter. `spot` gives its position; `read` turns plot coordinates into a value.
         A knob with its own `to` receives plot coordinates and moves in both directions, so it carries no key. */
      knob(key, spot, read, opts = {}) {
        /* A hidden knob waits inside its plot, so it never widens the page. */
        let scale = [1, 1];
        const place = s => { const m = map(s); scale = [m.sx, m.sy]; return opts.show && !opts.show(s) ? [(m.l + m.r) / 2, (m.b + m.t) / 2] : at(spot)(s); };
        if (opts.to) {
          /* Without a key, an arrow press moves the knob by `step` in stage pixels. The getter turns plot units into pixels at the present scale. */
          const step = [].concat(opts.step, opts.step).slice(0, 2);
          const free = Object.assign({}, opts, { at: place, to: (p, s) => opts.to(inv(p, s), s) });
          Object.defineProperty(free, 'step', { get: () => step.map((v, i) => v * scale[i]) });
          return fig.handle(free);
        }
        return fig.handle(Object.assign({ key, at: place, to: (p, s) => ({ [key]: read(inv(p, s), s) }) }, opts));
      }
    };
    return P;
  }
  /* Numbers along the foot and the left side of a plot: lists of [value, text]. */
  function edgeNumbers(fig, P, o) {
    fig.custom(ctx => {
      const m = P.map(ctx.state);
      const text = ([x, y], anchor, shown) => ctx.el('text', { class: 'mf-tick', x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, text: shown });
      return get(o.x || [], ctx.state).map(([v, t]) => text(ctx.px([m.X(v), m.b + 8]), 'middle', t))
        .concat(get(o.y || [], ctx.state).map(([v, t]) => text(ctx.px([m.l + o.inset, m.Y(v) - 4.5]), 'end', t)));
    }, { layer: 'grid', show: o.show });
  }
  /* Side by side when wide, stacked on a phone. */
  const halves = (share, narrowShare = 0.5) => [
    (w, h, narrow) => (narrow ? [0, (h - GAP) * (1 - narrowShare) + GAP, w, h] : [0, 0, (w - GAP) * share, h]),
    (w, h, narrow) => (narrow ? [0, 0, w, (h - GAP) * (1 - narrowShare)] : [(w - GAP) * share + GAP, 0, w, h])
  ];
  const signed = (v, digits = 2) => (v > 0 ? `+${short(v, digits)}` : short(v, digits));
  const signHue = v => (v > 0 ? 'persimmon' : v < 0 ? 'cobalt' : 'muted');
  const tenth = v => round(v * 10) / 10;
  /* Path of an arrow from p to q in SVG pixels, with an open head. */
  function arrowPath(p, q, head = 6) {
    const len = hypot(q[0] - p[0], q[1] - p[1]);
    if (!(len > 0.5)) return '';
    const [ux, uy] = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
    const k = Math.min(head, 0.7 * len);
    const wing = w => `${(q[0] - k * ux - w * 0.62 * k * uy).toFixed(1)} ${(q[1] - k * uy + w * 0.62 * k * ux).toFixed(1)}`;
    return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}M${wing(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}L${wing(-1)}`;
  }

  /* ====================================================================================================
     Electric and magnetic fields
     ==================================================================================================== */

  /* ---------- Two charges and a probe ---------- */
  const pair = s => [{ x: s.x1, y: s.y1, q: s.q1 }, { x: s.x2, y: s.y2, q: s.q2 }];
  const between = (s, t) => ({ px: tenth(lerp(s.x1, s.x2, t)), py: tenth(lerp(s.y1, s.y2, t)) });
  W.register(Object.assign(stage(400, 384), {
    id: 'field.charges',
    title: 'Two charges push on a probe',
    tags: ['electrostatics', 'field lines', 'potential', 'superposition', 'landau-fields-relativity::electrostatic-fields', 'landau-fields-relativity::field-language'],
    params: {
      q1: { default: 2, min: -3, max: 3, step: 1, discrete: true, label: 'First charge in nC' },
      q2: { default: -1, min: -3, max: 3, step: 1, discrete: true, label: 'Second charge in nC' },
      x1: { default: -1.3, min: -2.6, max: 2.6, step: 0.1, label: 'First charge, horizontal place in m' }, y1: { default: 0.2, min: -2, max: 2, step: 0.1, label: 'First charge, vertical place in m' },
      x2: { default: 1.1, min: -2.6, max: 2.6, step: 0.1, label: 'Second charge, horizontal place in m' }, y2: { default: -0.4, min: -2, max: 2, step: 0.1, label: 'Second charge, vertical place in m' },
      px: { default: 0.1, min: -2.6, max: 2.6, step: 0.1, label: 'Probe, horizontal place in m' }, py: { default: 0.9, min: -2, max: 2, step: 0.1, label: 'Probe, vertical place in m' },
      showLines: { default: true, label: 'Show field lines' },
      showLevels: { default: true, label: 'Show lines of equal potential' }
    },
    derive(s) {
      const list = pair(s);
      const clear = Math.min(...list.filter(c => c.q).map(c => hypot(s.px - c.x, s.py - c.y)), 9) > 0.12;
      const parts = list.map(c => (clear && c.q ? pointField([c], s.px, s.py) : [0, 0]));
      const total = [parts[0][0] + parts[1][0], parts[0][1] + parts[1][1]];
      const both = hypot(...parts[0]) + hypot(...parts[1]);
      const strength = hypot(...total);
      return { clear, parts, total, strength, potential: clear ? pointPotential(list.filter(c => c.q), s.px, s.py) : 0, left: both ? strength / both : 1, net: s.q1 + s.q2 };
    },
    controls: [
      { type: 'stepper', key: 'q1', label: 'Charge $q_1$', format: v => `${signed(v)} nC` },
      { type: 'stepper', key: 'q2', label: 'Charge $q_2$', format: v => `${signed(v)} nC` },
      { type: 'toggle', key: 'showLevels', label: 'Equal potential', hue: 'teal' }
    ],
    readout: [
      { label: 'Field at the probe', value: s => (s.clear ? `${num(s.strength, 1)} V/m` : 'undefined at a charge'), hue: 'iris' },
      { label: 'Potential', value: s => (s.clear ? `${num(s.potential, 1)} V` : 'undefined'), hue: 'teal' }
    ],
    describe: s => `A flat slice through two point charges in space, ${signed(s.q1)} nanocoulombs at (${num(s.x1, 1)}, ${num(s.y1, 1)}) meters and ${signed(s.q2)} nanocoulombs at (${num(s.x2, 1)}, ${num(s.y2, 1)}) meters. ${s.clear ? `At the probe (${num(s.px, 1)}, ${num(s.py, 1)}) the first charge gives a field of ${num(hypot(...s.parts[0]), 1)} and the second ${num(hypot(...s.parts[1]), 1)} volts per meter. Added as arrows they make ${num(s.strength, 1)} volts per meter. The potential there is ${num(s.potential, 1)} volts, with zero far away.` : 'The probe sits on a charge, where the field is not defined.'}`,
    goals: {
      null: { prompt: 'Find a place where the two pushes cancel. Change the charges if you need to.', check: s => s.clear && s.q1 !== 0 && s.q2 !== 0 && s.left < 0.04, solution: s => { const q = s.q1 || 2; const wide = hypot(s.x2 - s.x1, s.y2 - s.y1) > 0.8; const at = wide ? s : { x1: -1, y1: 0, x2: 1, y2: 0 }; return Object.assign({ q1: q, q2: q, px: (at.x1 + at.x2) / 2, py: (at.y1 + at.y2) / 2 }, wide ? {} : at); } },
      'zero-volt': { prompt: 'Find a place where the potential is zero but the field is not.', check: s => s.clear && abs(s.potential) < 0.8 && s.strength > 3, solution: s => { const q = s.q1 || 2; const wide = hypot(s.x2 - s.x1, s.y2 - s.y1) > 0.8; const at = wide ? s : { x1: -1, y1: 0, x2: 1, y2: 0 }; return Object.assign({ q1: q, q2: -q, px: (at.x1 + at.x2) / 2, py: (at.y1 + at.y2) / 2 }, wide ? {} : at); } },
      balanced: { prompt: 'Choose the charges so that every line that leaves one ends on the other.', check: s => s.net === 0 && s.q1 !== 0, solution: s => { const q = s.q1 || 2; return { q1: q, q2: -q }; } }
    },
    build(fig) {
      const A = plot(fig, { box: (w, h) => [0, 0, w, h], x: [-2.9, 2.9], y: [-2.3, 2.3], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      A.frame({ xAxis: false, yAxis: false, step: 1 });
      const store = { key: '', lines: null, levels: null };
      const traced = s => {
        const key = [s.q1, s.q2, s.x1, s.y1, s.x2, s.y2].join('|');
        if (store.key !== key) Object.assign(store, { key, lines: fieldLines(pair(s), 8, 9), levels: levelLines(pair(s), [-32, -16, -8, -4, -2, 2, 4, 8, 16, 32], 6) });
        return store;
      };
      A.draw((s, { px }) => ({ d: traced(s).levels.map(line => pathOf(line.map(q => px(...q)))).join(''), hue: 'teal', stroke: 'hue', width: 1.75, opacity: 0.7, dash: '1 5' }), { layer: 'fill', quiet: true, show: s => s.showLevels });
      A.draw((s, { m, px }) => {
        const inside = q => q[0] > m.x[0] && q[0] < m.x[1] && q[1] > m.y[0] && q[1] < m.y[1];
        let heads = '';
        const d = traced(s).lines.map(line => {
          const seen = line.map((q, i) => i).filter(i => inside(line[i]));
          if (seen.length < 6) return '';
          /* The head sits near the middle of the visible part, by length. */
          let run = 0;
          const marks = seen.map((i, k) => { if (k) run += hypot(line[i][0] - line[seen[k - 1]][0], line[i][1] - line[seen[k - 1]][1]); return run; });
          const mid = seen[marks.findIndex(v => v >= 0.46 * run)];
          if (mid && run > 0.7) { const [a, b] = [px(...line[mid - 1]), px(...line[mid])]; heads += arrowPath(a, b, 0).replace(/M[^M]*$/, ''); const len = hypot(b[0] - a[0], b[1] - a[1]) || 1; const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; const w = k => `${(b[0] - 7 * u[0] - k * 4.2 * u[1]).toFixed(1)} ${(b[1] - 7 * u[1] + k * 4.2 * u[0]).toFixed(1)}`; heads += `M${w(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${w(-1)}`; }
          return pathOf(line.filter(q => abs(q[0]) < 6 && abs(q[1]) < 5).map(q => px(...q)));
        }).join('');
        return [{ d, stroke: 'muted', width: 1.75, opacity: 0.7 }, { d: heads, stroke: 'muted', width: 2.25 }];
      }, { layer: 'fill', quiet: true, show: s => s.showLines });
      /* The three arrows share one scale, so the first two add up to the third. */
      const probe = s => A.at([s.px, s.py])(s);
      const scale = s => Math.min(9, 80 / Math.max(1e-9, s.strength, hypot(...s.parts[0]), hypot(...s.parts[1])));
      const reach = (s, v) => { const p = probe(s); const k = scale(s); return [p[0] + k * v[0], p[1] + k * v[1]]; };
      const strong = (s, v) => s.clear && hypot(...v) * scale(s) > 4;
      fig.vector(probe, s => reach(s, s.parts[0]), { hue: s => signHue(s.q1), width: 3, show: s => strong(s, s.parts[0]) });
      fig.vector(s => reach(s, s.parts[0]), s => reach(s, s.total), { hue: s => signHue(s.q2), width: 3, show: s => strong(s, s.parts[1]) });
      fig.vector(probe, s => reach(s, s.total), { hue: 'iris', width: 5, key: true, show: s => strong(s, s.total), label: { tex: '\\mathbf{E}', priority: 5 } });
      [['1', 'First charge'], ['2', 'Second charge']].forEach(([i, name]) => A.knob(null, s => [s[`x${i}`], s[`y${i}`]], null, {
        hue: s => signHue(s[`q${i}`]), step: 0.1, name, label: { tex: s => `q_${i} = ${signed(s[`q${i}`]).replace('−', '-')}`, prefer: s => { const d = s[`x${i}`] - s[`x${3 - i}`]; return abs(d) > 1.6 ? 's' : d < 0 ? 'sw' : 'se'; }, priority: 6 }, valueText: s => `${signed(s[`q${i}`])} nanocoulombs at ${num(s[`x${i}`], 1)}, ${num(s[`y${i}`], 1)}`,
        to: p => ({ [`x${i}`]: clamp(tenth(p[0]), -2.6, 2.6), [`y${i}`]: clamp(tenth(p[1]), -2, 2) })
      }));
      A.knob(null, s => [s.px, s.py], null, { hue: 'ink', step: 0.1, name: 'Probe', valueText: s => `at ${num(s.px, 1)}, ${num(s.py, 1)}, field ${num(s.strength, 1)} volts per meter`, to: p => ({ px: clamp(tenth(p[0]), -2.6, 2.6), py: clamp(tenth(p[1]), -2, 2) }) });
    }
  }));

  /* ---------- A loop adds up what crosses it ---------- */
  /* Shared picture: the plane with the loop on the left, the loop unrolled into a graph on the right.
     `arrow(s, x, y)` is the field, `size` the strength that draws a long arrow, `count` the number of arrows. */
  function loopPicture(fig, A, B, o) {
    const at = (s, u) => { const { points, share } = s.path; let i = share.findIndex(v => v >= u - 1e-9); if (i < 1) i = 1; const t = clamp((u - share[i - 1]) / (share[i] - share[i - 1]), 0, 1); const [p, q] = [points[i - 1], points[i % points.length]]; return { at: [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], value: s.path.density[i - 1] }; };
    const tone = s => (s.touching ? 'rose' : 'ink');
    A.draw((s, { px }) => ({ d: pathOf(s.path.points.map(p => px(...p)), true), hue: 'iris', fill: 0.1, stroke: false }), { layer: 'fill' });
    A.draw((s, { px }) => {
      const pts = s.path.points.map(p => px(...p));
      const list = [{ d: pathOf(pts, true), hue: tone(s) === 'rose' ? 'rose' : undefined, stroke: tone(s) === 'rose' ? 'hue' : 'ink', width: 2.75, marks: pts }];
      if (o.travel) (s.arrange === 'coil' ? [0.15, 0.4] : [0.15, 0.65]).forEach(u => { const i = floor(u * pts.length); const [a, b] = [pts[i], pts[i + 1]]; const len = hypot(b[0] - a[0], b[1] - a[1]); const v = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; const w = k => `${(b[0] - 9 * v[0] - k * 6 * v[1]).toFixed(1)} ${(b[1] - 9 * v[1] + k * 6 * v[0]).toFixed(1)}`; list.push({ d: `M${w(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${w(-1)}`, stroke: 'ink', width: 3 }); });
      return list;
    }, { key: true });
    A.draw((s, { px }) => {
      if (s.touching) return null;
      const parts = ['', ''];
      const marks = [];
      const n = o.count;
      range(n).forEach(i => {
        const u = (i + 0.5) / n;
        if (u > s.walk) return;
        const spot = at(s, u);
        const f = o.arrow(s, ...spot.at);
        const size = hypot(...f);
        if (!(size > 0)) return;
        const len = 30 * Math.tanh(size / o.size) / size;
        const p = px(...spot.at);
        const tip = [p[0] + len * f[0], p[1] - len * f[1]];
        parts[spot.value >= 0 ? 0 : 1] += arrowPath(p, tip, 7);
        [0.35, 0.7, 1].forEach(k => marks.push([lerp(p[0], tip[0], k), lerp(p[1], tip[1], k)]));
      });
      return [{ d: parts[0], hue: 'persimmon', stroke: 'hue', width: 2.5, marks }, { d: parts[1], hue: 'cobalt', stroke: 'hue', width: 2.5, marks }];
    });
    /* Steps between the points of the loop, so the drawn area is exactly the amount collected. */
    const area = (s, sign, X, Y) => {
      const { share, density } = s.path;
      let d = '';
      density.forEach((v, i) => { if (v * sign <= 0 || share[i] >= s.walk) return; const [a, b] = [X(share[i]), X(Math.min(share[i + 1], s.walk)) + 0.35]; d += `M${a.toFixed(2)} ${Y(0).toFixed(2)}V${Y(v).toFixed(2)}H${b.toFixed(2)}V${Y(0).toFixed(2)}Z`; });
      return d;
    };
    B.draw((s, { X, Y }) => (s.touching ? null : [{ d: area(s, 1, X, Y), hue: 'persimmon', fill: 0.26, stroke: false }, { d: area(s, -1, X, Y), hue: 'cobalt', fill: 0.26, stroke: false }]), { layer: 'fill', quiet: true });
    B.draw((s, { px }) => {
      if (s.touching) return null;
      const { share, density } = s.path;
      const pts = density.map((v, i) => px((share[i] + share[i + 1]) / 2, v));
      return { d: pathOf(pts), stroke: 'ink', width: 2.75, marks: pts };
    });
    /* The walk starts at the open ring, which is the left end of the graph. */
    A.point(s => at(s, 0).at, { hue: 'ink', r: 5, open: true });
    B.point([0, 0], { hue: 'ink', r: 5, open: true });
    const walking = s => s.walk < 0.999 && !s.touching;
    A.point(s => at(s, s.walk).at, { hue: 'iris', r: 7, show: walking });
    B.segment(s => [s.walk, B.map(s).y[0]], s => [s.walk, B.map(s).y[1]], { stroke: 'ink', width: 1.75, dash: '2 6', show: walking });
  }
  /* Vertical range of the unrolled graph. A line close to the loop makes a spike, which may leave the plot. */
  const spread = s => { const [lo, hi] = [Math.min(...s.path.density), Math.max(...s.path.density)]; const cap = 7 * Math.max(1, s.out + s.back); return [clamp(Math.min(1.25 * lo, -0.3 * Math.max(hi, -lo)), -cap, -0.2), clamp(Math.max(1.6 * hi, -0.5 * lo), 0.4, cap)]; };
  const collected = path => ({ out: sum(path.density.map((v, i) => Math.max(0, v) * (path.share[i + 1] - path.share[i]))), back: sum(path.density.map((v, i) => Math.max(0, -v) * (path.share[i + 1] - path.share[i]))) });

  /* ---------- Gauss's law ---------- */
  const LINES = [[2, 'first'], [-1, 'second'], [1, 'third']];
  const lineCharges = s => LINES.map((l, i) => ({ x: s[`x${i + 1}`], y: s[`y${i + 1}`], q: s[`q${i + 1}`] }));
  const ROOM = [[-0.35, 0.05], [0.35, -0.05], [0, 0.4]];
  const APART = [[-2.4, 1.6], [2.4, 1.6], [2.4, -1.6]];
  const sortLines = inside => Object.assign({}, ...range(3).map(i => { const [x, y] = (inside.includes(i) ? ROOM : APART)[i]; return { [`x${i + 1}`]: x, [`y${i + 1}`]: y }; }));
  /* The first group of lines whose charges add up to `total`. */
  const groupOf = (s, total) => [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]].find(g => sum(g.map(i => s[`q${i + 1}`])) === total) || [0];
  W.register(Object.assign(stage(372, 404), {
    id: 'field.gauss-2d',
    title: 'The flux counts the charge inside',
    tags: ['electrostatics', 'gauss law', 'flux', 'landau-fields-relativity::electrostatic-fields'],
    params: Object.assign({
      dent: { default: 0, min: 0, max: 1, step: 0.05, label: 'How far the loop is dented' },
      walk: { default: 1, min: 0, max: 1, label: 'Part of the loop walked' }
    }, ...LINES.map(([q, name], i) => ({
      [`q${i + 1}`]: { default: q, min: -3, max: 3, step: 1, discrete: true, label: `Charge of the ${name} line` },
      [`x${i + 1}`]: { default: [0.4, 2.1, -1.7][i], min: -2.8, max: 2.8, step: 0.1, label: `${name[0].toUpperCase()}${name.slice(1)} line, horizontal place` },
      [`y${i + 1}`]: { default: [0.4, -1, -0.8][i], min: -2, max: 2, step: 0.1, label: `${name[0].toUpperCase()}${name.slice(1)} line, vertical place` }
    }))),
    derive(s) {
      const path = walkLoop(blob(0, 0, 1.25, s.dent), lineCharges(s));
      const net = sum(lineCharges(s).map((c, i) => c.q * path.turns[i]));
      return Object.assign({ path, net, count: sum(path.turns), touching: path.gap < 0.035 }, collected(path));
    },
    controls: [
      { type: 'slider', key: 'dent', label: 'Dent the loop' },
      { type: 'play', key: 'walk', label: 'Walk the loop', duration: 6000 }
    ],
    readout: [
      { label: 'Flux out', value: s => (s.touching ? 'undefined' : num(s.out)), hue: 'persimmon' },
      { label: 'Flux in', value: s => (s.touching ? 'undefined' : num(s.back)), hue: 'cobalt' },
      { label: 'Net flux', value: s => (s.touching ? 'a line is on the loop' : `$${short(s.net).replace('−', '-')}\\,\\lambda_0/\\varepsilon_0$`) }
    ],
    describe: s => `Three straight charged lines run through the page, with charges ${lineCharges(s).map(c => signed(c.q)).join(', ')} per unit length. ${s.touching ? 'One line sits on the closed loop, so the flux is not defined.' : `The loop encloses ${s.count} of them. Per unit depth, ${num(s.out)} units of flux leave and ${num(s.back)} enter, so the net flux is ${num(s.net)}, equal to the charge inside in units of lambda zero over epsilon zero.`}`,
    goals: {
      three: { prompt: 'Drag the charges until the net flux is 3.', check: s => !s.touching && s.net === 3, solution: s => sortLines(groupOf(s, 3)) },
      cancel: { prompt: 'Keep at least one charge inside and make the net flux zero.', check: s => !s.touching && s.net === 0 && s.count > 0, solution: s => sortLines(groupOf(s, 0)) },
      empty: { prompt: 'Move every charge outside. Is the field on the loop zero too?', check: s => !s.touching && s.count === 0, solution: sortLines([]) }
    },
    build(fig) {
      const [left, right] = halves(0.6, 0.6);
      const A = plot(fig, { box: left, x: [-3, 3], y: [-2.2, 2.2], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const yr = fig.follow(s => (s.touching ? [-1, 3] : spread(s)), 'glide');
      const B = plot(fig, { box: right, x: [0, 1], y: () => yr(), pad: { l: 16, r: 16, t: 26, b: 8 } });
      A.frame({ xAxis: false, yAxis: false, step: 1 });
      B.frame({ yAxis: false, numbers: false, step: [0.25, 1] });
      B.title('Outward field', { corner: 'nw' });
      loopPicture(fig, A, B, { size: 0.3, count: 30, arrow: (s, x, y) => lineCharges(s).reduce((e, c) => { const [dx, dy] = [x - c.x, y - c.y]; const g = c.q / (TAU * (dx * dx + dy * dy)); return [e[0] + g * dx, e[1] + g * dy]; }, [0, 0]) });
      LINES.forEach(([, name], i) => A.knob(null, s => [s[`x${i + 1}`], s[`y${i + 1}`]], null, {
        hue: s => signHue(s[`q${i + 1}`]), step: 0.1, name: `${name[0].toUpperCase()}${name.slice(1)} charged line`, label: { tex: s => signed(s[`q${i + 1}`]).replace('−', '-'), prefer: s => (s.path.turns[i] ? PI / 2 : atan2(s[`y${i + 1}`], s[`x${i + 1}`])), priority: 5 },
        valueText: s => `charge ${signed(s[`q${i + 1}`])}, ${s.path.turns[i] ? 'inside' : 'outside'} the loop`,
        to: p => ({ [`x${i + 1}`]: clamp(tenth(p[0]), -2.8, 2.8), [`y${i + 1}`]: clamp(tenth(p[1]), -2, 2) })
      }));
    }
  }));

  /* ---------- Ampere's law ---------- */
  const COIL = range(9).map(i => (i - 4) / 2);
  const wires = s => (s.arrange === 'one' ? [{ x: 0, y: 0, q: s.I1 }] : s.arrange === 'two' ? [{ x: -1.2, y: 0, q: s.I1 }, { x: 1.2, y: 0, q: s.I2 }]
    : COIL.map(x => ({ x, y: 0.85, q: s.I1 })).concat(COIL.map(x => ({ x, y: -0.85, q: -s.I1 }))));
  const ampereLoop = s => (s.arrange === 'coil' ? box(s.cx - s.r, 0, s.cx + s.r, 1.7) : blob(s.cx, s.cy, s.r, 0));
  W.register(Object.assign(stage(372, 404), {
    id: 'field.current-field',
    title: 'The loop counts the current through it',
    tags: ['magnetism', 'ampere law', 'circulation', 'solenoid', 'landau-fields-relativity::magnetic-induction', 'landau-fields-relativity::maxwell-waves'],
    params: {
      arrange: { default: 'one', options: ['one', 'two', 'coil'], label: 'Wires' },
      I1: { default: 3, min: 1, max: 5, step: 1, discrete: true, label: 'Current in the first wire, or in the coil, in A' },
      I2: { default: -2, min: -5, max: 5, step: 1, discrete: true, label: 'Current in the second wire in A' },
      cx: { default: 0.6, min: -2.2, max: 2.2, step: 0.1, label: 'Center of the loop, horizontal, in cm' },
      cy: { default: 0.3, min: -1.4, max: 1.4, step: 0.1, label: 'Center of the loop, vertical, in cm' },
      r: { default: 1.2, min: 0.4, max: 2.1, step: 0.1, label: 'Radius or half-width of the loop in cm' },
      walk: { default: 1, min: 0, max: 1, label: 'Part of the loop walked' }
    },
    derive(s) {
      const list = wires(s);
      const path = walkLoop(ampereLoop(s), list);
      const through = sum(list.map((w, i) => w.q * path.turns[i]));
      return Object.assign({ path, through, count: sum(path.turns), touching: path.gap < 0.035, circulation: 0.4 * PI * through }, collected(path));
    },
    controls: [
      { type: 'segmented', key: 'arrange', label: 'Wires', hideLabel: true, options: [{ value: 'one', label: 'One wire' }, { value: 'two', label: 'Two wires' }, { value: 'coil', label: 'Coil' }], animate: null },
      { type: 'stepper', key: 'I2', label: 'Second current', format: v => `${signed(v)} A`, show: s => s.arrange === 'two' },
      { type: 'play', key: 'walk', label: 'Walk the loop', duration: 6000 }
    ],
    readout: [
      { label: 'Current through the loop', value: s => (s.touching ? 'a wire is on the loop' : `${short(s.through)} A`), hue: 'iris' },
      { label: '$\\oint \\mathbf{B}\\cdot d\\boldsymbol{\\ell}$', value: s => (s.touching ? 'undefined' : `${num(s.circulation)} µT·m`) },
      { label: 'Field inside the coil', value: s => `${num(hypot(...wireField(wires(s), 0, 0)), 0)} µT`, show: s => s.arrange === 'coil' }
    ],
    describe: s => `${{ one: `A long straight wire carries ${short(s.I1)} amperes out of the page.`, two: `Two long straight wires carry ${signed(s.I1)} and ${signed(s.I2)} amperes, with plus meaning out of the page.`, coil: `A cut through a long coil: nine wires on top carry ${short(s.I1)} amperes out of the page and nine below carry it back in.` }[s.arrange]} ${s.touching ? 'A wire sits on the loop, so the circulation is not defined.' : `A closed ${s.arrange === 'coil' ? 'rectangle' : 'circle'} walked counterclockwise encloses ${s.count} ${s.count === 1 ? 'wire' : 'wires'} and a total of ${short(s.through)} amperes. The field along the path adds up to ${num(s.circulation)} microtesla meters, which is mu zero times that current.`}`,
    goals: {
      nothing: { prompt: 'Move the loop off the wire. The field stays, but what happens to the total?', check: s => !s.touching && s.arrange !== 'coil' && s.count === 0, solution: { arrange: 'one', cx: 1.7, cy: 0, r: 1 } },
      cancel: { prompt: 'Catch both wires and get a total of zero.', check: s => !s.touching && s.arrange === 'two' && s.count === 2 && s.through === 0, solution: s => ({ arrange: 'two', I2: -s.I1, cx: 0, cy: 0, r: 1.9 }) },
      five: { prompt: 'Catch exactly five wires of the coil.', check: s => !s.touching && s.arrange === 'coil' && s.count === 5, solution: { arrange: 'coil', cx: 0, r: 1.2 } }
    },
    build(fig) {
      const [left, right] = halves(0.6, 0.6);
      const A = plot(fig, { box: left, x: [-2.8, 2.8], y: [-2.05, 2.05], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const yr = fig.follow(s => (s.touching ? [-2, 6] : spread(s)), 'glide');
      const B = plot(fig, { box: right, x: [0, 1], y: () => yr(), pad: { l: 16, r: 16, t: 26, b: 8 } });
      A.frame({ xAxis: false, yAxis: false, step: 1 });
      B.frame({ yAxis: false, numbers: false, step: [0.25, 1000] });
      B.title('Field along the walk', { corner: 'nw' });
      /* Faint arrows show the direction of the field everywhere. */
      A.draw((s, { m, px }) => {
        const gap = 32;
        const [nx, ny] = [floor((m.r - m.l) / gap), floor((m.t - m.b) / gap)];
        const parts = ['', '', ''];
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
          const [x, y] = [lerp(m.x[0], m.x[1], (i + 0.5) / nx), lerp(m.y[0], m.y[1], (j + 0.5) / ny)];
          const f = wireField(wires(s), x, y);
          const len = hypot(...f);
          if (len < 0.5) continue;
          const c = px(x, y);
          const u = [7 * f[0] / len, -7 * f[1] / len];
          parts[len < 15 ? 0 : len < 60 ? 1 : 2] += arrowPath([c[0] - u[0], c[1] - u[1]], [c[0] + u[0], c[1] + u[1]], 5);
        }
        return parts.map((d, i) => ({ d, stroke: 'muted', width: 1.6, opacity: [0.25, 0.45, 0.7][i] }));
      }, { layer: 'back', quiet: true });
      loopPicture(fig, A, B, { size: 70, count: 20, travel: true, arrow: (s, x, y) => wireField(wires(s), x, y) });
      /* A dot is the tip of an arrow toward the reader; a cross is its tail. */
      A.draw((s, { px }) => {
        const r = s.arrange === 'coil' ? (fig.narrow ? 7.5 : 9) : 13;
        const disc = (list, hue) => (list.length ? [
          { d: list.map(w => { const [x, y] = px(w.x, w.y); return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; }).join(''), hue, fill: 'paper', stroke: 'hue', width: 2.75, marks: list.map(w => px(w.x, w.y)) },
          { d: list.map(w => { const [x, y] = px(w.x, w.y); const k = 0.45 * r; return w.q > 0 ? `M${x} ${y}h0.01` : `M${x - k} ${y - k}l${2 * k} ${2 * k}m0 ${-2 * k}l${-2 * k} ${2 * k}`; }).join(''), hue, stroke: 'hue', width: list[0].q > 0 ? 0.62 * r : 2.75 }
        ] : []);
        const list = wires(s);
        return disc(list.filter(w => w.q > 0), 'persimmon').concat(disc(list.filter(w => w.q < 0), 'cobalt'), disc(list.filter(w => !w.q), 'muted'));
      });
      A.label([0, 0], s => `${s.I1}\\,\\mathrm{A}`, { hue: 'persimmon', prefer: 's', r: 15, priority: 6, show: s => s.arrange === 'one' });
      A.label([-1.2, 0], s => `${s.I1}\\,\\mathrm{A}`, { hue: 'persimmon', prefer: 's', r: 15, priority: 6, show: s => s.arrange === 'two' });
      A.label([1.2, 0], s => `${s.I2}\\,\\mathrm{A}`, { hue: s => signHue(s.I2), prefer: 's', r: 15, priority: 6, show: s => s.arrange === 'two' });
      A.knob(null, s => (s.arrange === 'coil' ? [s.cx, 1.7] : [s.cx, s.cy]), null, {
        hue: 'iris', step: 0.1, name: 'Move the loop', valueText: s => `center ${num(s.cx, 1)}, ${num(s.arrange === 'coil' ? 0.85 : s.cy, 1)}, ${short(s.through)} amperes inside`,
        to: (p, s) => Object.assign({ cx: clamp(tenth(p[0]), -2.2, 2.2) }, s.arrange === 'coil' ? {} : { cy: clamp(tenth(p[1]), -1.4, 1.4) })
      });
      /* The size knob stays on the side of the loop with more room. */
      const side = s => (s.cx > 0.2 ? -1 : 1);
      A.knob('r', s => [s.cx + side(s) * s.r, s.arrange === 'coil' ? 0.4 : s.cy], (p, s) => side(s) * (p[0] - s.cx), { axis: 'x', step: 0.1, snap: 0.1, hue: 'ink', name: 'Size of the loop', valueText: s => `${num(s.r, 1)} centimeters` });
    }
  }));

  /* ---------- A loop crosses a field ---------- */
  const RUN = 6;
  /* A card may set the field to zero; then a solution has to switch it on. */
  const someField = s => (s.B ? {} : { B: 1 });
  const turnWord = v => (abs(v) < 1e-9 ? 'none' : v > 0 ? 'counterclockwise' : 'clockwise');
  W.register(Object.assign(stage(440, 404), {
    id: 'field.induction',
    title: 'Changing flux drives a current',
    tags: ['magnetism', 'induction', 'faraday law', 'lenz', 'landau-fields-relativity::magnetic-induction', 'landau-fields-relativity::maxwell-waves'],
    params: {
      mode: { default: 'move', options: ['move', 'change'], label: 'What changes the flux' },
      B: { default: 1, min: -2, max: 2, step: 0.5, label: 'Field toward the reader in T, at the start' },
      v: { default: 1, min: 1, max: 4, step: 0.5, label: 'Speed of the loop in m/s' },
      rate: { default: 0.5, min: -2, max: 2, step: 0.5, label: 'Change of the field in T/s' },
      w: { default: 1, min: 0.5, max: 2, step: 0.5, label: 'Width of the loop in m' },
      h: { default: 1, min: 0.5, max: 1, step: 0.5, label: 'Height of the loop in m' },
      t: { default: 1.2, min: 0, max: RUN, step: 0.05, label: 'Time in s' }
    },
    derive(s) {
      const emf = loopVoltage(s, s.t);
      return { place: loopPlace(s, s.t), field: s.mode === 'change' ? s.B + s.rate * s.t : s.B, flux: loopFlux(s, s.t), emf, turn: turnWord(emf), most: abs(s.B) * s.h * Math.min(s.w, FIELD_WIDTH) };
    },
    controls: [
      { type: 'play', key: 't', label: 'Run', duration: 9000 },
      { type: 'segmented', key: 'mode', label: 'Cause', hideLabel: true, options: [{ value: 'move', label: 'Move the loop' }, { value: 'change', label: 'Change the field' }], animate: null },
      { type: 'slider', key: 'v', label: 'Speed', unit: 'm/s', show: s => s.mode === 'move' },
      { type: 'slider', key: 'rate', label: 'Change of $B$', unit: 'T/s', show: s => s.mode === 'change' }
    ],
    readout: [
      { label: 'Flux', value: s => `${num(s.flux)} Wb`, hue: 'cobalt' },
      { label: 'Voltage', value: s => `${num(s.emf)} V`, hue: 'persimmon' },
      { label: 'Current', value: s => s.turn, hue: 'persimmon' }
    ],
    describe: s => `A wire loop ${num(s.w, 1)} meters wide and ${num(s.h, 1)} meters high ${s.mode === 'move' ? `moves right at ${num(s.v, 1)} meters per second through a region with a field of ${num(s.B, 1)} tesla` : `rests in a field that starts at ${num(s.B, 1)} tesla and changes by ${num(s.rate, 1)} tesla each second`}. Positive means toward the reader. At ${num(s.t)} seconds the flux is ${num(s.flux)} webers and the voltage around the loop is ${num(s.emf)} volts, minus the rate of change of the flux. The induced current is ${s.turn === 'none' ? 'zero' : s.turn}.`,
    goals: {
      quiet: { prompt: 'Stop the moving loop where the flux is largest. What is the voltage there?', check: s => s.mode === 'move' && s.most > 0 && abs(s.flux) > 0.999 * s.most && abs(s.emf) < 1e-9, solution: s => Object.assign({ mode: 'move', t: TRACK / s.v }, someField(s)) },
      return: { prompt: 'Stop the moving loop where the current runs counterclockwise.', check: s => s.mode === 'move' && s.emf > 1e-9, solution: s => Object.assign({ mode: 'move', t: (TRACK + (s.B < 0 ? -1 : 1) * FIELD_WIDTH / 2) / s.v }, someField(s)) },
      tall: { prompt: 'Make the voltage pulse of the moving loop at least three times as tall as at 1 m/s.', check: s => s.mode === 'move' && s.v >= 3 && abs(s.emf) > 1e-9, solution: s => Object.assign({ mode: 'move', v: 3, t: (TRACK - FIELD_WIDTH / 2) / 3 }, someField(s)) },
      'minus-two': { prompt: 'Hold the loop still and induce exactly $-2$ volts.', check: s => s.mode === 'change' && abs(s.emf + 2) < 0.01, solution: s => (s.w * s.h >= 1 ? { mode: 'change', rate: 2 / (s.w * s.h) } : { mode: 'change', w: 2, h: 1, rate: 1 }) }
    },
    build(fig) {
      const cut = [0.44, 0.27];
      const tier = i => (w, h) => { const free = h - 2 * GAP; const tops = [h, h - cut[0] * free - GAP, h - (cut[0] + cut[1]) * free - 2 * GAP]; return [0, i === 2 ? 0 : tops[i] - cut[i] * free, w, tops[i]]; };
      const A = plot(fig, { box: tier(0), x: [-3.1, 3.1], y: [-0.85, 0.85], equal: true, pad: { l: 4, r: 4, t: 6, b: 6 } });
      const fluxTop = fig.follow(s => { const list = range(101).map(i => loopFlux(s, RUN * i / 100)); return [Math.min(-0.35, 1.12 * Math.min(...list)), Math.max(0.35, 1.12 * Math.max(...list))].map((v, i, a) => (i ? Math.max(v, -0.3 * a[0]) : Math.min(v, -0.3 * a[1]))); }, 'glide');
      const voltTop = fig.follow(s => 1.15 * Math.max(0.6, ...range(101).map(i => abs(loopVoltage(s, RUN * i / 100)))), 'glide');
      const F = plot(fig, { box: tier(1), x: [0, RUN], y: () => fluxTop(), pad: { l: 40, r: 12, t: 24, b: 6 } });
      const E = plot(fig, { box: tier(2), x: [0, RUN], y: () => [-voltTop(), voltTop()], pad: { l: 40, r: 12, t: 24, b: 21 } });
      A.frame({ xAxis: false, yAxis: false, grid: false });
      /* The field: dots point at the reader, crosses point away. Larger marks mean a stronger field. */
      A.draw((s, { px, X, Y, m }) => {
        const [a, b] = s.mode === 'change' ? m.x : [-FIELD_WIDTH / 2, FIELD_WIDTH / 2];
        const hue = 'teal';
        const size = clamp(abs(s.field) / 2, 0, 3);
        const list = [{ d: `M${X(a)} ${Y(m.y[1])}H${X(b)}V${Y(m.y[0])}H${X(a)}Z`, hue, fill: 0.06 + 0.1 * Math.min(1, size), stroke: false }];
        if (abs(s.field) < 0.02) return list;
        const gap = 0.4;
        let d = '';
        const k = 1.6 + 2.2 * Math.min(1.6, size);
        for (let i = ceil((a + 0.12) / gap - 0.5); (i + 0.5) * gap < b - 0.1; i++) for (let j = -2; j < 2; j++) {
          const [x, y] = px((i + 0.5) * gap, (j + 0.5) * gap);
          d += s.field > 0 ? `M${x.toFixed(1)} ${y.toFixed(1)}h0.01` : `M${(x - k).toFixed(1)} ${(y - k).toFixed(1)}l${2 * k} ${2 * k}m0 ${-2 * k}l${-2 * k} ${2 * k}`;
        }
        list.push({ d, hue, stroke: 'hue', width: s.field > 0 ? 2 * k : 1.75, opacity: 0.75 });
        return list;
      }, { layer: 'back', quiet: true });
      const corner = (s, i, j) => [s.place + i * s.w / 2, j * s.h / 2];
      A.draw((s, { px }) => { const pts = [[1, -1], [1, 1], [-1, 1], [-1, -1]].map(c => px(...corner(s, ...c))); return [{ d: pathOf(pts, true), stroke: 'paper', width: 11 }, { d: pathOf(pts, true), stroke: 'ink', width: 6, marks: pts }]; }, { key: true });
      /* Arrowheads beside the wire show the current. */
      A.draw((s, { px }) => {
        if (s.turn === 'none') return null;
        const way = s.emf > 0 ? 1 : -1;
        const d = [[1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1], [0, -1, 1, 0]].map(([i, j, dx, dy]) => { const c = px(...corner(s, i, j)); const u = [way * dx * 9, -way * dy * 9]; return `M${c[0] - u[0] - u[1]} ${c[1] - u[1] + u[0]}L${c[0] + u[0]} ${c[1] + u[1]}L${c[0] - u[0] + u[1]} ${c[1] - u[1] - u[0]}`; }).join('');
        return { d, hue: 'persimmon', stroke: 'hue', width: 4.5 };
      }, { quiet: true });
      /* The force on the loop always opposes the motion. */
      A.vector(s => corner(s, -1, 0), s => [corner(s, -1, 0)[0] - 0.62, 0], { hue: 'iris', width: 4, show: s => s.mode === 'move' && s.turn !== 'none', label: { text: true, tex: 'drag', size: 'sm', prefer: 'n', priority: 4 } });

      F.frame({ step: () => [1, root.MathFig.niceStep((fluxTop()[1] - fluxTop()[0]) / 4.5)], numbers: 'y' });
      E.frame({ step: () => [1, root.MathFig.niceStep(voltTop() / 2.2)], numbers: 'y', tick: v => (abs(v) > voltTop() ? '' : short(v)) });
      edgeNumbers(fig, E, { x: () => range(RUN - 1).map(i => [i + 1, `${i + 1} s`]) });
      /* A rising flux ends in the right corner, so its caption stands beside the axis. */
      const rises = s => s.mode === 'change' && s.rate > 0;
      F.title('Flux in Wb', { corner: 'ne', hue: 'cobalt', show: s => !rises(s) });
      fig.label(s => { const m = F.map(s); return [m.X(0) + 12, m.t - 9]; }, 'Flux in Wb', { text: true, size: 'sm', prefer: 'se', r: 0, pin: true, priority: 6, hue: 'cobalt', show: rises });
      E.title('Voltage in V', { corner: 'ne', hue: 'persimmon' });
      F.curve((t, s) => (t < 0 || t > RUN ? NaN : loopFlux(s, t)), { hue: 'cobalt', width: 3.25 });
      /* The voltage jumps when an edge of the loop meets an edge of the field. */
      E.draw((s, { px }) => {
        const edges = s.mode === 'change' ? [] : [-1, 1].flatMap(a => [-1, 1].map(b => (TRACK + a * FIELD_WIDTH / 2 + b * s.w / 2) / s.v)).filter(t => t > 0 && t < RUN).sort((a, b) => a - b);
        const stops = [0].concat(edges, RUN);
        const pts = stops.slice(1).flatMap((b, i) => { const v = loopVoltage(s, (stops[i] + b) / 2); return [px(stops[i], v), px(b, v)]; });
        const area = pts.length ? [px(0, 0)].concat(pts, [px(RUN, 0)]) : [];
        return [{ d: pathOf(area, true), hue: 'persimmon', fill: 0.16, stroke: false }, { d: pathOf(pts), hue: 'persimmon', stroke: 'hue', width: 3.25, marks: pts }];
      });
      [F, E].forEach((P, i) => {
        const span = () => (i ? [-voltTop(), voltTop()] : fluxTop());
        P.segment(s => [s.t, span()[0]], s => [s.t, span()[1]], { stroke: 'ink', width: 1.75, dash: '2 6' });
        P.point(s => [s.t, i ? s.emf : s.flux], { hue: i ? 'persimmon' : 'cobalt', r: 6.5 });
      });
      A.knob('t', s => [s.place, 0], (p, s) => clamp((p[0] + TRACK) / s.v, 0, RUN), { axis: 'x', step: 0.05, hue: 'ink', show: s => s.mode === 'move', name: 'Slide the loop', valueText: s => `time ${num(s.t)} seconds, flux ${num(s.flux)}, voltage ${num(s.emf)}` });
      F.knob('t', s => [s.t, s.flux], p => p[0], { axis: 'x', step: 0.05, hue: 'cobalt', show: s => s.mode === 'change', name: 'Time', valueText: s => `time ${num(s.t)} seconds, flux ${num(s.flux)}, voltage ${num(s.emf)}` });
    }
  }));

  /* ====================================================================================================
     Matter, waves in matter, and scale
     ==================================================================================================== */

  /* ---------- Fields inside matter ---------- */
  /* Layers lie between charged plates, with the field along the normal from left to right. D, P in units of eps0 E0, E in units of E0. */
  function layers(s) {
    const [D1, D2] = [s.D, s.D + s.sheet];
    const [E1, E2] = [D1 / s.e1, D2 / s.e2];
    return { D1, D2, E1, E2, P1: D1 - E1, P2: D2 - E2, bound: (D1 - E1) - (D2 - E2), volts: E1 * s.cut + E2 * (1 - s.cut), empty: D1 * s.cut + D2 * (1 - s.cut) };
  }
  /* A crystal with principal values a along x and b along y. */
  function crystal(s) {
    const E = [s.E0 * cos(s.turn * DEG), s.E0 * sin(s.turn * DEG)];
    const Dc = [s.a * E[0], s.b * E[1]];
    const apart = atan2(E[0] * Dc[1] - E[1] * Dc[0], E[0] * Dc[0] + E[1] * Dc[1]) / DEG;
    return { E, Dc, apart, widest: Math.asin(abs(s.a - s.b) / (s.a + s.b)) / DEG, energy: (E[0] * Dc[0] + E[1] * Dc[1]) / 2 };
  }
  Object.assign(PM, { layers, crystal });
  const nearTurn = (s, list) => list.flatMap(q => [q - 360, q, q + 360]).filter(q => abs(q) <= 180).sort((p, q) => abs(p - s.turn) - abs(q - s.turn))[0];
  const evenStep = (v, step) => round(v / step) * step;
  W.register(Object.assign(stage(410, 404), {
    id: 'field.dielectric',
    title: 'Matter answers a field',
    tags: ['dielectric', 'polarization', 'permittivity', 'tensors', 'landau-fields-relativity::fields-in-matter', 'landau-advanced-fields::advanced-anisotropic-dielectrics'],
    params: {
      look: { default: 'layers', options: ['layers', 'crystal'], label: 'Two layers, or one crystal' },
      e1: { default: 1, min: 1, max: 8, step: 0.5, label: 'Relative permittivity of the left layer' },
      e2: { default: 3, min: 1, max: 8, step: 0.5, label: 'Relative permittivity of the right layer' },
      cut: { default: 0.5, min: 0.2, max: 0.8, step: 0.05, label: 'Place of the boundary' },
      D: { default: 3, min: 1, max: 10, step: 0.5, label: 'Free charge on the left plate, per area' },
      sheet: { default: 0, min: 0, max: 8, step: 0.5, label: 'Free charge on the boundary, per area' },
      a: { default: 3, min: 1, max: 6, step: 0.5, label: 'Principal permittivity along the horizontal axis' },
      b: { default: 1.5, min: 1, max: 6, step: 0.5, label: 'Principal permittivity along the vertical axis' },
      E0: { default: 1, min: 0.5, max: 10, step: 0.5, label: 'Field strength in the crystal' },
      turn: { default: 25, min: -180, max: 180, step: 1, label: 'Direction of the field in the crystal, in degrees' }
    },
    derive: s => Object.assign(layers(s), crystal(s)),
    controls: [
      { type: 'segmented', key: 'look', label: 'Material', hideLabel: true, options: [{ value: 'layers', label: 'Two layers' }, { value: 'crystal', label: 'Crystal' }], animate: null },
      { type: 'slider', key: 'e1', label: 'Left $\\varepsilon_1$', show: s => s.look === 'layers' },
      { type: 'slider', key: 'e2', label: 'Right $\\varepsilon_2$', show: s => s.look === 'layers' },
      { type: 'slider', key: 'turn', label: 'Turn the field', unit: '°', show: s => s.look === 'crystal' }
    ],
    readout: [
      { label: '$E_1,\\ E_2$', value: s => `${num(s.E1)}, ${num(s.E2)}`, hue: 'cobalt', show: s => s.look === 'layers' },
      { label: 'Bound charge at the boundary', value: s => signed(s.bound), show: s => s.look === 'layers' },
      { label: 'Voltage against empty plates', value: s => `${num(100 * s.volts / s.empty, 0)}%`, show: s => s.look === 'layers' },
      { label: '$\\mathbf{E}$', value: s => `(${num(s.E[0])}, ${num(s.E[1])})`, hue: 'cobalt', show: s => s.look === 'crystal' },
      { label: '$\\mathbf{D}/\\varepsilon_0$', value: s => `(${num(s.Dc[0])}, ${num(s.Dc[1])})`, hue: 'iris', show: s => s.look === 'crystal' },
      { label: 'Angle between them', value: s => `${num(abs(s.apart), 1)}°`, show: s => s.look === 'crystal' }
    ],
    describe: s => (s.look === 'layers'
      ? `Two layers with relative permittivities ${num(s.e1, 1)} and ${num(s.e2, 1)} between charged plates, positive on the left. The field is ${num(s.E1)} in the left layer and ${num(s.E2)} in the right one. The displacement D over epsilon zero is ${num(s.D1)}${s.sheet ? ` on the left and ${num(s.D2)} on the right, because the boundary carries free charge ${num(s.sheet)}` : ' in both'}. The gap between D and E is the polarization, ${num(s.P1)} and ${num(s.P2)}. Bound charge of ${signed(s.bound)} gathers at the boundary.`
      : `A crystal with principal permittivities ${num(s.a, 1)} along the horizontal axis and ${num(s.b, 1)} along the vertical axis. The field E points at ${num(s.turn, 0)} degrees with components ${num(s.E[0])} and ${num(s.E[1])}. The displacement D over epsilon zero has components ${num(s.Dc[0])} and ${num(s.Dc[1])}, ${num(abs(s.apart), 1)} degrees away from E.`),
    goals: {
      half: { prompt: 'Make the field in the right layer half as strong as in the left layer.', check: s => s.look === 'layers' && abs(s.E2 / s.E1 - 0.5) < 0.02, solution: s => { const e1 = s.e1 * 2 * (s.D + s.sheet) / s.D <= 8 ? s.e1 : 1; return { look: 'layers', e1, e2: evenStep(2 * e1 * (s.D + s.sheet) / s.D, 0.5) }; } },
      plain: { prompt: 'Fill both layers with matter and leave no bound charge at the boundary.', check: s => s.look === 'layers' && s.e1 > 1.2 && s.e2 > 1.2 && abs(s.bound) < 0.02, solution: s => { const e = Math.max(1.5, s.e2); return { look: 'layers', e1: e, e2: e }; } },
      volts: { prompt: 'Bring the voltage between the plates below half of its value without matter.', check: s => s.look === 'layers' && s.volts < 0.5 * s.empty, solution: s => ({ look: 'layers', cut: Math.min(s.cut, 0.35), e2: Math.max(5, s.e2) }) },
      along: { prompt: 'Turn the field until $\\mathbf{D}$ points the same way as $\\mathbf{E}$.', check: s => s.look === 'crystal' && s.a !== s.b && abs(s.apart) < 0.4, solution: s => ({ look: 'crystal', turn: nearTurn(s, [0, 90, 180, 270]) }) },
      apart: { prompt: 'Turn the field until $\\mathbf{D}$ points as far away from it as it can.', check: s => s.look === 'crystal' && s.a !== s.b && abs(s.apart) > 0.996 * s.widest, solution: s => { const q = round(atan2(sqrt(s.a), sqrt(s.b)) / DEG); return { look: 'crystal', turn: nearTurn(s, [q, 180 - q, 180 + q, -q]) }; } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.52);
      const flat = s => s.look === 'layers';
      const solid = s => s.look === 'crystal';
      const A = plot(fig, { box: topBox, x: [0, 1], y: [-1, 1], pad: { l: 26, r: 26, t: 8, b: 8 } });
      const high = fig.follow(s => 1.34 * Math.max(s.D1, s.D2, s.E1, s.E2), 'glide');
      const B = plot(fig, { box: lowBox, x: [0, 1], y: () => [-0.12 * high(), high()], pad: { l: 26, r: 26, t: 8, b: 4 } });
      const full = s => Math.max(s.D1, s.D2, 1);
      A.frame({ xAxis: false, yAxis: false, grid: false, show: flat });
      A.draw((s, { X, Y, px }) => {
        const part = (x0, x1, e, hue) => ({ d: `M${X(x0)} ${Y(1)}H${X(x1)}V${Y(-1)}H${X(x0)}Z`, hue, fill: 0.05 * (e - 1) * (e > 1 ? 1 : 0) + (e > 1 ? 0.06 : 0), stroke: false });
        /* Pairs of charges stretch along the field. Their pull apart grows with P. */
        const rows = fig.narrow ? 4 : 5;
        const pairs = [];
        const ends = { plus: '', minus: '', body: '' };
        [[0, s.cut, s.P1, s.e1], [s.cut, 1, s.P2, s.e2]].forEach(([x0, x1, P, e]) => {
          if (e < 1.01) return;
          const wide = X(x1) - X(x0);
          const n = Math.max(1, floor(wide / 40));
          const pull = 1.5 + 9.5 * P / full(s);
          range(n).forEach(i => range(rows).forEach(j => {
            const [x, y] = [X(x0) + wide * (i + 0.5) / n, px(0, 1 - 2 * (j + 0.5) / rows)[1]];
            ends.body += `M${(x - pull).toFixed(1)} ${y.toFixed(1)}H${(x + pull).toFixed(1)}`;
            ends.minus += `M${(x - pull).toFixed(1)} ${y.toFixed(1)}h0.01`;
            ends.plus += `M${(x + pull).toFixed(1)} ${y.toFixed(1)}h0.01`;
          }));
        });
        pairs.push({ d: ends.body, stroke: 'grid', width: 11 }, { d: ends.minus, hue: 'cobalt', stroke: 'hue', width: 7 }, { d: ends.plus, hue: 'persimmon', stroke: 'hue', width: 7 });
        return [part(0, s.cut, s.e1, 'teal'), part(s.cut, 1, s.e2, 'teal')].concat(pairs);
      }, { layer: 'fill', quiet: true, show: flat });
      /* Field arrows between the rows: their length is the strength of E. */
      A.draw((s, { X, px }) => {
        const rows = fig.narrow ? 3 : 4;
        let d = '';
        [[0, s.cut, s.E1], [s.cut, 1, s.E2]].forEach(([x0, x1, E]) => {
          const wide = X(x1) - X(x0);
          const len = Math.min(wide - 14, 0.9 * wide * E / full(s));
          range(rows).forEach(j => { const y = px(0, 1 - 2 * (j + 1) / (rows + 1))[1]; const m = X(x0) + wide / 2; d += arrowPath([m - len / 2, y], [m + len / 2, y], 8); });
        });
        return { d, hue: 'cobalt', stroke: 'hue', width: 3 };
      }, { quiet: true, show: flat });
      /* Plates with their free charge, and the bound charge at the boundary. */
      A.draw((s, { X, Y }) => {
        const [y0, y1] = [Y(0.94), Y(-0.94)];
        const signs = (x, plus, n) => range(n).map(i => { const y = lerp(y0, y1, (i + 0.5) / n); return `M${x - 4.5} ${y}h9${plus ? `M${x} ${y - 4.5}v9` : ''}`; }).join('');
        const bound = round(7 * abs(s.bound) / full(s));
        const free = round(7 * s.sheet / full(s));
        const x = X(s.cut);
        return [
          { d: `M${X(0) - 11} ${y0}V${y1}`, hue: 'persimmon', stroke: 'hue', width: 15 }, { d: `M${X(1) + 11} ${y0}V${y1}`, hue: 'cobalt', stroke: 'hue', width: 15 },
          { d: signs(X(0) - 11, true, 6), stroke: 'paper', width: 2 }, { d: signs(X(1) + 11, false, 6), stroke: 'paper', width: 2 },
          { d: `M${x} ${Y(1)}V${Y(-1)}`, stroke: 'ink', width: 1.75, dash: s.e1 === s.e2 && !s.sheet ? '2 6' : undefined },
          { d: bound ? signs(x + (s.sheet ? 8 : 0), s.bound > 0, bound) : '', hue: s.bound > 0 ? 'persimmon' : 'cobalt', stroke: 'hue', width: 2.75 },
          { d: free ? signs(x - 8, true, free) : '', stroke: 'ink', width: 2.75 }
        ];
      }, { quiet: true, show: flat });
      A.knob('cut', s => [s.cut, -1], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'teal', show: flat, name: 'Boundary between the layers', valueText: s => `at ${num(s.cut)} of the gap` });

      /* D runs straight through; E drops. The gap between the two lines is P. */
      B.frame({ xAxis: false, yAxis: false, step: () => [0.25, root.MathFig.niceStep(high() / 4)], show: flat });
      B.segment([0, 0], [1, 0], { stroke: 'muted', width: 1.75, show: flat });
      B.draw((s, { px }) => {
        const top = [px(0, s.E1), px(s.cut, s.E1), px(s.cut, s.E2), px(1, s.E2)];
        const disp = [px(0, s.D1), px(s.cut, s.D1), px(s.cut, s.D2), px(1, s.D2)];
        return [
          { d: pathOf([px(0, 0)].concat(top, [px(1, 0)]), true), hue: 'cobalt', fill: 0.16, stroke: false },
          { d: pathOf(disp.concat(top.slice().reverse()), true), hue: 'persimmon', fill: 0.14, stroke: false },
          { d: pathOf(disp), hue: 'iris', stroke: 'hue', width: 3.5, marks: disp }, { d: pathOf(top), hue: 'cobalt', stroke: 'hue', width: 3.5, marks: top }
        ];
      }, { show: flat, key: true });
      B.label(s => [0.04, s.D1], 'D/\\varepsilon_0', { hue: 'iris', prefer: 'ne', r: 5, priority: 5, show: flat });
      B.label(s => [s.cut + 0.5 * (1 - s.cut), s.E2 / 2], 'E', { hue: 'cobalt', prefer: 'c', priority: 4, show: s => flat(s) && s.E2 > 0.22 * high() });
      B.label(s => [s.cut + 0.5 * (1 - s.cut), s.E2], 'E', { hue: 'cobalt', prefer: 'n', r: 3, priority: 4, show: s => flat(s) && s.E2 <= 0.22 * high() });
      B.label(s => [s.cut + (s.E2 > 0.22 * high() ? 0.5 : 0.2) * (1 - s.cut), (s.D2 + s.E2) / 2], 'P/\\varepsilon_0', { hue: 'persimmon', prefer: 'c', priority: 3, show: s => flat(s) && s.P2 > 0.25 * high() });

      const size = fig.follow(s => 1.12 * s.E0 * Math.max(s.a, s.b), 'glide');
      const C = plot(fig, { box: (w, h) => [0, 0, w, h], x: () => [-size(), size()], y: () => [-0.72 * size(), 0.72 * size()], equal: true, pad: { l: 6, r: 6, t: 6, b: 6 } });
      C.frame({ xAxis: false, yAxis: false, grid: false, show: solid });
      C.draw((s, { px, m }) => {
        /* Lattice lines are closer along the axis that responds more. */
        let d = '';
        const [gx, gy] = [58 / sqrt(s.a), 58 / sqrt(s.b)];
        const [cx, cy] = px(0, 0);
        const [x0, y1] = px(m.x[0], m.y[0]);
        const [x1, y0] = px(m.x[1], m.y[1]);
        for (let i = ceil((x0 - cx) / gx); cx + i * gx < x1; i++) for (let j = ceil((y0 - cy) / gy); cy + j * gy < y1; j++) d += `M${(cx + i * gx).toFixed(1)} ${(cy + j * gy).toFixed(1)}h0.01`;
        const ring = (a, b) => pathOf(range(97).map(i => px(s.E0 * a * cos(TAU * i / 96), s.E0 * b * sin(TAU * i / 96))), true);
        return [{ d, stroke: 'grid', width: 5 }, { d: ring(s.a, s.b), hue: 'iris', fill: 0.08, stroke: 'hue', width: 1.75, dash: '2 6' }, { d: ring(1, 1), hue: 'cobalt', stroke: 'hue', width: 1.75, dash: '2 6' }];
      }, { layer: 'fill', quiet: true, show: solid });
      C.segment(() => [-1.1 * size(), 0], () => [1.1 * size(), 0], { stroke: 'muted', width: 1.75, show: solid });
      C.segment(() => [0, -1.2 * size()], () => [0, 1.2 * size()], { stroke: 'muted', width: 1.75, show: solid });
      C.label(() => [-0.98 * size(), 0], s => `\\varepsilon_a = ${short(s.a)}`, { prefer: 'ne', r: 5, pin: true, show: solid });
      C.label(() => [0, -0.7 * size()], s => `\\varepsilon_b = ${short(s.b)}`, { prefer: 'ne', r: 5, pin: true, show: solid });
      C.draw((s, { px }) => ({ d: `${pathOf([px(s.Dc[0], 0), px(...s.Dc), px(0, s.Dc[1])])}`, hue: 'iris', stroke: 'hue', width: 1.75, dash: '2 6' }), { quiet: true, show: solid });
      C.vector([0, 0], s => s.Dc, { hue: 'iris', width: 5, key: true, show: solid, label: { tex: '\\mathbf{D}/\\varepsilon_0', priority: 5 } });
      C.vector([0, 0], s => s.E, { hue: 'cobalt', width: 5, show: solid });
      C.knob('turn', s => s.E, (p, s) => stick(round(atan2(p[1], p[0]) / DEG), [-180, -90, 0, 90, 180], 2), { step: 1, hue: 'cobalt', show: solid, name: 'Turn the field', label: { tex: '\\mathbf{E}', prefer: 's' }, valueText: s => `${num(s.turn, 0)} degrees, D is ${num(abs(s.apart), 1)} degrees away` });
    }
  }));

  /* ---------- Crests and packets ---------- */
  /* Angular frequency, its slope, and its curvature against wave number k. Lengths and times share units in which light has speed 1. */
  const RELATIONS = {
    light: { label: 'Light', say: 'light in empty space, omega equals k', tex: '\\omega = k', w: k => k, v: () => 1, c: () => 0 },
    mass: { label: 'With mass', say: 'a field with mass, omega squared equals k squared plus m squared', tex: '\\omega^2 = k^2 + m^2', w: (k, m) => hypot(k, m), v: (k, m) => k / hypot(k, m), c: (k, m) => m * m / pow(hypot(k, m), 3) },
    water: { label: 'Deep water', say: 'waves on deep water, omega squared proportional to k', tex: '\\omega = 2\\sqrt{k}', w: k => 2 * sqrt(k), v: k => 1 / sqrt(k), c: k => -0.5 * pow(k, -1.5) },
    matter: { label: 'Free particle', say: 'the wave of a free slow particle, omega proportional to k squared', tex: '\\omega = 0.3\\,k^2', w: k => 0.3 * k * k, v: k => 0.6 * k, c: () => 0.6 }
  };
  const PACKET_TIME = 10;
  /* Modes [k, omega, weight] of a packet whose squared height starts with standard deviation `sigma`. */
  function packetModes(rel, m, k0, sigma, n = 56) {
    const spread = 1 / (sqrt(2) * sigma);
    const list = range(n).map(i => { const k = k0 + spread * lerp(-3.3, 3.3, i / (n - 1)); return [k, k > 0 ? RELATIONS[rel].w(k, m) : 0, k > 0 ? exp(-pow((k - k0) / spread, 2) / 2) : 0]; });
    const all = sum(list.map(q => q[2]));
    return list.map(q => [q[0], q[1], q[2] / all]);
  }
  function packetAt(modes, x, t) {
    let [re, im] = [0, 0];
    for (const [k, w, a] of modes) { const q = k * x - w * t; re += a * cos(q); im += a * sin(q); }
    return [re, im];
  }
  const packetGrowth = (curvature, sigma, t) => sqrt(1 + pow(curvature * t / (2 * sigma * sigma), 2));
  Object.assign(PM, { RELATIONS, packetModes, packetAt, packetGrowth });
  W.register(Object.assign(stage(410, 404), {
    id: 'field.dispersion',
    title: 'Crests and packet move at different speeds',
    tags: ['waves', 'dispersion', 'group velocity', 'wave packet', 'landau-fields-relativity::classical-field-action'],
    params: {
      rel: { default: 'mass', options: Object.keys(RELATIONS), label: 'Kind of wave' },
      k: { default: 2.4, min: 1.6, max: 4, step: 0.1, label: 'Wave number at the center' },
      m: { default: 3, min: 0, max: 5, step: 0.5, label: 'Mass term m' },
      sigma: { default: 1.6, min: 1.2, max: 3, step: 0.1, label: 'Starting width of the packet' },
      t: { default: 3, min: 0, max: PACKET_TIME, label: 'Time' }
    },
    derive(s) {
      const r = RELATIONS[s.rel];
      const omega = r.w(s.k, s.m);
      const phase = omega / s.k;
      const group = r.v(s.k, s.m);
      return { omega, phase, group, crest: phase * s.t, center: group * s.t, growth: packetGrowth(r.c(s.k, s.m), s.sigma, s.t) };
    },
    controls: [
      { type: 'play', key: 't', label: 'Send the packet', duration: 9000 },
      { type: 'segmented', key: 'rel', label: 'Kind of wave', hideLabel: true, options: Object.keys(RELATIONS).map(value => ({ value, label: RELATIONS[value].label })), animate: null },
      { type: 'slider', key: 'sigma', label: 'Starting width' }
    ],
    readout: [
      { label: 'Crest speed $\\omega/k$', value: s => num(s.phase), hue: 'persimmon' },
      { label: 'Packet speed $d\\omega/dk$', value: s => num(s.group), hue: 'iris' },
      { label: 'Width', value: s => `${num(s.growth)} × start` }
    ],
    describe: s => `A wave packet for ${RELATIONS[s.rel].say}${s.rel === 'mass' ? `, with m equal to ${num(s.m, 1)}` : ''}. Its central wave number is ${num(s.k, 1)} and its angular frequency ${num(s.omega)}. Crests move at omega over k, ${num(s.phase)}. The packet moves at the slope of the curve, ${num(s.group)}. After time ${num(s.t, 1)} a crest has gone ${num(s.crest, 1)} and the packet ${num(s.center, 1)}, and the packet is ${num(s.growth)} times as wide as at the start.`,
    goals: {
      together: { prompt: 'Find a wave whose crests and packet stay together.', check: s => abs(s.phase - s.group) < 0.01, solution: { rel: 'light' } },
      half: { prompt: 'Find a wave whose crests run twice as fast as its packet.', check: s => abs(s.phase / s.group - 2) < 0.03, solution: { rel: 'water' } },
      five: { prompt: 'Take $\\omega^2 = k^2 + 9$ and slide to $\\omega = 5$.', check: s => s.rel === 'mass' && s.m === 3 && abs(s.omega - 5) < 0.03, solution: s => Object.assign({ rel: 'mass', k: 4 }, s.m === 3 ? {} : { m: 3 }) },
      wide: { prompt: 'Make a packet spread to twice its starting width.', check: s => s.growth >= 2, solution: { rel: 'matter', sigma: 1.2, t: PACKET_TIME } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.52);
      const A = plot(fig, { box: topBox, x: [-5.5, 25], y: [-2.35, 1.3], pad: { l: 0, r: 0, t: 10, b: 6 } });
      const tall = fig.follow(s => 1.12 * RELATIONS[s.rel].w(4.3, s.m), 'glide');
      const B = plot(fig, { box: lowBox, x: [0, 4.6], y: () => [0, tall()], pad: { l: 30, r: 14, t: 14, b: 24 } });
      const store = { key: '', modes: null };
      const modes = s => { const key = [s.rel, s.m, s.k, s.sigma].join('|'); if (store.key !== key) Object.assign(store, { key, modes: packetModes(s.rel, s.m, s.k, s.sigma) }); return store.modes; };
      A.frame({ xAxis: false, yAxis: false, grid: false });
      A.draw((s, { px, m }) => {
        const n = clamp(round(m.sx * 31 / 2), 150, 420);
        const pts = range(n + 1).map(i => { const x = lerp(-5.6, 25.2, i / n); const [re, im] = packetAt(modes(s), x, s.t); return [x, re, hypot(re, im)]; });
        const wave = pts.map(p => px(p[0], p[1]));
        return [
          { d: pathOf(pts.map(p => px(p[0], p[2])).concat(pts.slice().reverse().map(p => px(p[0], -p[2]))), true), hue: 'iris', fill: 0.16, stroke: false },
          { d: pathOf(wave), hue: 'cobalt', stroke: 'hue', width: 2.75, marks: wave.filter((_, i) => i % 3 === 0) }
        ];
      }, { key: true });
      /* Two lanes compare how far a crest and the packet have come. */
      const lane = [-1.42, -2.0];
      A.segment([0, -1.12], [0, -2.25], { stroke: 'muted', width: 1.75, dash: '2 6' });
      [['crest', 'persimmon', 'crest'], ['center', 'iris', 'packet']].forEach(([key, hue, text], i) => {
        A.vector([0, lane[i]], s => [s[key], lane[i]], { hue, width: 4, show: s => s[key] > 0.35 });
        A.label([-0.4, lane[i]], text, { text: true, size: 'sm', hue, prefer: 'w', r: 2, pin: true, priority: 4 });
      });
      A.segment(s => [s.crest, 1], s => [s.crest, lane[0]], { hue: 'persimmon', width: 1.75, dash: '2 6' });
      A.segment(s => [s.center, 1], s => [s.center, lane[1]], { hue: 'iris', width: 1.75, dash: '2 6' });
      A.point(s => [s.crest, packetAt(modes(s), s.crest, s.t)[0]], { hue: 'persimmon', r: 6.5 });

      B.frame({ step: () => [1, root.MathFig.niceStep(tall() / 4)], xLabel: 'k', yLabel: '\\omega' });
      B.curve((k, s) => (k < 0.02 ? NaN : RELATIONS[s.rel].w(k, s.m)), { hue: 'cobalt', width: 3.5 });
      /* Crest speed is the slope of the chord from the origin; packet speed is the slope of the tangent. */
      B.segment([0, 0], s => [s.k, s.omega], { hue: 'persimmon', width: 3 });
      B.segment(s => [s.k - 0.95, s.omega - 0.95 * s.group], s => [s.k + 0.95, s.omega + 0.95 * s.group], { hue: 'iris', width: 4 });
      B.label(() => [4.5, 0.05 * tall()], s => RELATIONS[s.rel].tex, { prefer: 'nw', r: 6, pin: true, priority: 4 });
      B.knob('k', s => [s.k, s.omega], p => p[0], { axis: 'x', snap: 0.1, step: 0.1, hue: 'cobalt', name: 'Central wave number', valueText: s => `k ${num(s.k, 1)}, omega ${num(s.omega)}` });
    }
  }));

  /* ---------- One resonance ---------- */
  /* chi = wp^2 / (w0^2 - w^2 - i g w) for fields that vary as exp(-i w t). A passive medium then has Im chi > 0 at w > 0. */
  function lorentz(w0, wp, g, w) {
    const [re, im] = [w0 * w0 - w * w, -g * w];
    const d = re * re + im * im;
    return [wp * wp * re / d, -wp * wp * im / d];
  }
  /* Principal square root: for Im > 0 both parts are positive. */
  const root2 = ([a, b]) => { const r = hypot(a, b); return [sqrt((r + a) / 2), (b < 0 ? -1 : 1) * sqrt(Math.max(0, (r - a) / 2))]; };
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  /* A unit wave arrives from the left and meets the medium at z = 0. Lengths are in units with c = 1. */
  function slabWave(index, w, z, t) {
    const back = cdiv([1 - index[0], -index[1]], [1 + index[0], index[1]]);
    const through = cdiv([2, 0], [1 + index[0], index[1]]);
    if (z <= 0) return cos(w * (z - t)) + back[0] * cos(w * (z + t)) + back[1] * sin(w * (z + t));
    const size = exp(-index[1] * w * z);
    return size * (through[0] * cos(w * (index[0] * z - t)) - through[1] * sin(w * (index[0] * z - t)));
  }
  const throughSize = index => hypot(...cdiv([2, 0], [1 + index[0], index[1]]));
  Object.assign(PM, { lorentz, root2, slabWave, throughSize });
  W.register(Object.assign(stage(410, 404), {
    id: 'field.lorentz-line',
    title: 'Light near a resonance',
    tags: ['dispersion', 'absorption', 'resonance', 'refractive index', 'landau-advanced-fields::advanced-dispersion-lorentz'],
    params: {
      w0: { default: 2, min: 1, max: 4, step: 0.5, label: 'Natural frequency in rad/s' },
      wp: { default: 1, min: 0.5, max: 4, step: 0.5, label: 'Oscillator strength in rad/s' },
      g: { default: 0.4, min: 0.1, max: 2, step: 0.1, label: 'Damping rate in 1/s' },
      w: { default: 1.4, min: 0.2, max: 5, step: 0.05, label: 'Frequency of the light in rad/s' },
      beat: { default: 0, min: 0, max: 1, label: 'Part of one period' }
    },
    derive(s) {
      const [re, im] = lorentz(s.w0, s.wp, s.g, s.w);
      const index = root2([1 + re, im]);
      const share = pow(s.g * s.w, 2) / (pow(s.w0 * s.w0 - s.w * s.w, 2) + pow(s.g * s.w, 2));
      return { re, im, index, n: index[0], share, still: pow(s.wp / s.w0, 2), depth: 1 / (index[1] * s.w), top: s.wp * s.wp / (s.g * s.w0) };
    },
    controls: [
      { type: 'play', key: 'beat', label: 'Shine', duration: 2600, loop: true },
      { type: 'slider', key: 'w', label: 'Light $\\omega$', hue: 'cobalt' },
      { type: 'slider', key: 'g', label: 'Damping $\\gamma$' }
    ],
    readout: [
      { label: '$\\mathrm{Re}\\,\\chi$', value: s => num(s.re), hue: 'cobalt' },
      { label: '$\\mathrm{Im}\\,\\chi$', value: s => num(s.im), hue: 'persimmon' },
      { label: 'Index $n$', value: s => num(s.n) },
      { label: 'Absorbed power', value: s => `${num(100 * s.share, s.share < 0.0995 ? 1 : 0)}% of peak`, hue: 'persimmon' }
    ],
    describe: s => `Light of angular frequency ${num(s.w)} enters a medium whose bound charges swing at ${num(s.w0, 1)} with damping ${num(s.g, 1)}. The in-phase part of the response, the real part of chi, is ${num(s.re)}. The part that absorbs, the imaginary part, is ${num(s.im)}; it is positive because fields are written with e to the minus i omega t. The refractive index is ${num(s.n)}, and the wave fades by the factor e every ${num(s.depth, 1)} length units. The absorbed power is ${num(100 * s.share, 1)} percent of its peak.`,
    goals: {
      absorb: { prompt: 'Tune the light until the medium absorbs as much as it can.', check: s => s.share > 0.995, solution: s => ({ w: s.w0 }) },
      half: { prompt: 'Tune the light to half of the peak absorption.', check: s => abs(s.share - 0.5) < 0.07, solution: s => { const q = sqrt(s.w0 * s.w0 + s.g * s.g / 4); return { w: s.w < s.w0 ? q - s.g / 2 : q + s.g / 2 }; } },
      against: { prompt: 'Find a frequency at which the charges swing against the field, so $\\mathrm{Re}\\,\\chi < 0$.', check: s => s.re < -0.02 * s.wp * s.wp, solution: s => ({ w: Math.min(5, evenStep(sqrt(s.w0 * s.w0 + s.g * s.w0), 0.05)) }) },
      clear: { prompt: 'Find light that is slowed down but absorbed at less than 1% of the peak.', check: s => s.re > 0 && s.share < 0.01, solution: s => ({ w: Math.max(0.2, evenStep(0.25 * s.w0, 0.05)), g: Math.min(s.g, evenStep(0.3 * s.w0, 0.1)) }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.44);
      const A = plot(fig, { box: topBox, x: [-9, 13], y: [-1.95, 1.95], pad: { l: 0, r: 0, t: 6, b: 6 } });
      const ends = fig.follow(s => [-0.62 * s.top, Math.max(1.3 * s.top, 1.35 * s.still)], 'glide');
      const B = plot(fig, { box: lowBox, x: [0, 5.2], y: () => ends(), pad: { l: 30, r: 14, t: 10, b: 10 } });
      A.frame({ xAxis: false, yAxis: false, grid: false });
      A.draw((s, { X, Y, m }) => ({ d: `M${X(0)} ${Y(m.y[1])}H${X(m.x[1])}V${Y(m.y[0])}H${X(0)}Z`, hue: 'persimmon', fill: 0.07 + 0.2 * sqrt(s.share), stroke: false }), { layer: 'back', quiet: true });
      A.segment([0, -1.95], [0, 1.95], { stroke: 'ink', width: 2 });
      A.segment([-9, 0], [13, 0], { stroke: 'muted', width: 1.5, dash: '2 6' });
      A.draw((s, { px }) => {
        const size = throughSize(s.index);
        const edge = k => range(41).map(i => { const z = 13 * i / 40; return px(z, k * size * exp(-s.index[1] * s.w * z)); });
        const wave = range(321).map(i => { const z = lerp(-9, 13, i / 320); return px(z, slabWave(s.index, s.w, z, TAU * s.beat / s.w)); });
        return [{ d: pathOf(edge(1)) + pathOf(edge(-1)), hue: 'persimmon', stroke: 'hue', width: 1.75, dash: '2 6' }, { d: pathOf(wave), hue: 'cobalt', stroke: 'hue', width: 3, marks: wave.filter((_, i) => i % 3 === 0) }];
      }, { key: true });
      A.title('empty space', { corner: 'nw' });
      A.title('medium', { corner: 'ne' });
      B.frame({ step: () => [1, root.MathFig.niceStep((ends()[1] - ends()[0]) / 4)], numbers: 'y', xLabel: '\\omega' });
      edgeNumbers(fig, B, { x: () => range(5).map(i => [i + 1, String(i + 1)]) });
      B.segment(s => [s.w0, 0], s => [s.w0, ends()[1]], { stroke: 'muted', width: 1.75, dash: '2 6' });
      B.area((w, s) => (w < 0 ? NaN : lorentz(s.w0, s.wp, s.g, w)[1]), 0, null, { hue: 'persimmon', fill: 0.16 });
      B.curve((w, s) => (w < 0 ? NaN : lorentz(s.w0, s.wp, s.g, w)[1]), { hue: 'persimmon', width: 3.25 });
      B.curve((w, s) => (w < 0 ? NaN : lorentz(s.w0, s.wp, s.g, w)[0]), { hue: 'cobalt', width: 3.25 });
      B.label(s => [s.w0, lorentz(s.w0, s.wp, s.g, s.w0)[1]], '\\mathrm{Im}\\,\\chi', { hue: 'persimmon', prefer: 'ne', r: 7, priority: 5 });
      B.label(s => { const w = sqrt(Math.max(0.04, s.w0 * s.w0 + s.g * s.w0)); return [w, lorentz(s.w0, s.wp, s.g, w)[0]]; }, '\\mathrm{Re}\\,\\chi', { hue: 'cobalt', prefer: 's', r: 12, priority: 5 });
      B.segment(s => [s.w, s.re], s => [s.w, s.im], { stroke: 'ink', width: 1.75, dash: '2 6' });
      B.point(s => [s.w, s.im], { hue: 'persimmon', r: 6.5 });
      B.knob('w', s => [s.w, s.re], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'cobalt', name: 'Frequency of the light', valueText: s => `frequency ${num(s.w)}, real part ${num(s.re)}, imaginary part ${num(s.im)}` });
    }
  }));

  /* ---------- A coupling that depends on the scale ---------- */
  /* mu dg/dmu = b g^2 with g(mu0) = g0, and L = ln(mu / mu0). The value is not a number at and beyond the formal pole. */
  function running(g0, b, L) {
    const rest = 1 - b * g0 * L;
    return rest > 1e-9 ? g0 / rest : NaN;
  }
  PM.running = running;
  const REACH = [-3, 9];
  /* A fixed cloud: distance from the center and angle of each charge. The golden angle spreads the points evenly. */
  const CLOUD = range(46).map(i => [0.2 + 1.02 * pow((i + 0.6) / 46, 0.72), 2.39996 * i]);
  W.register(Object.assign(stage(380, 404), {
    id: 'field.running-coupling',
    title: 'The strength depends on how closely you look',
    tags: ['renormalization', 'running coupling', 'scale', 'screening', 'landau-advanced-fields::advanced-running-couplings', 'landau-fields-relativity::qed-introduction'],
    params: {
      g0: { default: 0.2, min: 0.05, max: 0.5, step: 0.01, label: 'Coupling at the reference scale' },
      b: { default: 1, min: -2, max: 2, step: 0.5, label: 'Coefficient b' },
      L: { default: 2, min: REACH[0], max: REACH[1], step: 0.1, label: 'Logarithm of the scale over the reference scale' },
      view: { default: 'g', options: ['g', 'inverse'], label: 'Quantity on the graph' }
    },
    derive(s) {
      const g = running(s.g0, s.b, s.L);
      const kind = s.b > 0 ? 'grows' : s.b < 0 ? 'fades' : 'flat';
      return { g, beyond: !Number.isFinite(g), pole: s.b ? 1 / (s.b * s.g0) : Infinity, kind, inverse: 1 / s.g0 - s.b * s.L, trust: Number.isFinite(g) && g < 1 };
    },
    controls: [
      { type: 'slider', key: 'L', label: '$\\ln(\\mu/\\mu_0)$', digits: 1, hue: 'cobalt' },
      { type: 'slider', key: 'b', label: 'Coefficient $b$' },
      { type: 'segmented', key: 'view', label: 'Graph', hideLabel: true, options: [{ value: 'g', label: '$g$' }, { value: 'inverse', label: '$1/g$' }], animate: null }
    ],
    readout: [
      { label: '$g(\\mu)$', value: s => (s.beyond ? 'past the pole' : num(s.g, 3)), hue: 'cobalt' },
      { label: 'At shorter distance', value: s => ({ grows: 'stronger', fades: 'weaker', flat: 'the same' }[s.kind]) },
      { label: 'Formula', value: s => (s.trust ? 'small coupling, usable' : 'not reliable here'), hue: 'rose', show: s => !s.trust }
    ],
    describe: s => `A model coupling with value ${num(s.g0, 3)} at the reference scale and coefficient b equal to ${num(s.b, 1)}. At a scale e to the ${num(s.L, 1)} times larger ${s.beyond ? 'the formula has passed its formal pole and says nothing' : `it is ${num(s.g, 3)}`}. Toward shorter distances the coupling ${{ grows: 'grows, as when a cloud of opposite charge hides part of the center', fades: 'fades, as when the charge itself is spread over a cloud', flat: 'stays the same' }[s.kind]}.${s.b ? ` One over g is a straight line and reaches zero where the logarithm is ${num(s.pole, 1)}.` : ''}`,
    goals: {
      double: { prompt: 'Raise the scale until the coupling has doubled.', check: s => !s.beyond && s.L > 0 && abs(s.g / s.g0 - 2) < 0.09, solution: s => { const b = s.b > 0 && 1 / (2 * s.b * s.g0) <= REACH[1] ? s.b : 1; const g0 = 1 / (2 * b * s.g0) <= REACH[1] ? s.g0 : 0.1; return { b, g0, L: 1 / (2 * b * g0) }; } },
      fade: { prompt: 'Change the sign of $b$ and raise the scale until the coupling has dropped by half.', check: s => s.b < 0 && !s.beyond && s.g <= 0.5 * s.g0 + 1e-9, solution: s => { const g0 = Math.max(s.g0, 0.1); const b = 1 / g0 <= REACH[1] ? -1 : -2; return { b, g0, L: Math.min(REACH[1], ceil(10 / (-b * g0)) / 10) }; } },
      flat: { prompt: 'Make the coupling the same at every scale.', check: s => s.b === 0, solution: { b: 0 } },
      break: { prompt: 'Raise the scale until $g$ passes 1, where a small-coupling formula stops being trustworthy.', check: s => s.b > 0 && s.L > 0 && !s.trust, solution: s => { const g0 = Math.max(0.2, s.g0); const b = s.b > 0.9 ? s.b : 1; return { g0, b, L: Math.min(REACH[1], ceil(10 * (1 / g0 - 1) / b + 0.5) / 10) }; } }
    },
    build(fig) {
      const [left, right] = halves(0.42, 0.44);
      const A = plot(fig, { box: left, x: [-1.42, 1.42], y: [-1.42, 1.42], equal: true, pad: { l: 4, r: 4, t: 28, b: 4 } });
      const isG = s => s.view === 'g';
      const tall = fig.follow(s => (isG(s) ? 1.25 : 1.15 * Math.max(1 / s.g0 - s.b * REACH[0], 1 / s.g0 - s.b * REACH[1])), 'glide');
      const B = plot(fig, { box: right, x: REACH, y: s => [isG(s) ? 0 : -0.12 * tall(), tall()], pad: { l: 14, r: 14, t: 14, b: 24 } });
      A.frame({ xAxis: false, yAxis: false, grid: false });
      /* A schematic, with distance on a logarithmic scale. The probe takes in the charge inside its ring, so the ring shrinks as the scale rises. */
      const ring = s => lerp(1.3, 0.2, (s.L - REACH[0]) / (REACH[1] - REACH[0]));
      A.draw((s, { px, m }) => {
        const mark = (list, plus) => list.map(([x, y]) => `M${(x - 4).toFixed(1)} ${y.toFixed(1)}h8${plus ? `M${x.toFixed(1)} ${(y - 4).toFixed(1)}v8` : ''}`).join('');
        const spots = CLOUD.slice(0, round(CLOUD.length * Math.min(1, 0.35 + 0.325 * abs(s.b)))).map(([r, a]) => ({ r, p: px(r * cos(a), r * sin(a)) }));
        const hue = s.b > 0 ? 'cobalt' : 'persimmon';
        const [c, r] = [px(0, 0), ring(s) * m.sx];
        const circle = q => `M${c[0] - q} ${c[1]}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0Z`;
        const [seen, rest] = [spots.filter(q => q.r <= ring(s)), spots.filter(q => q.r > ring(s))];
        const core = s.b > 0 ? 15 : s.b < 0 ? 7 : 12;
        return [
          { d: circle(r), hue: 'iris', fill: 0.14, stroke: 'hue', width: 3.5, marks: range(24).map(i => [c[0] + r * cos(TAU * i / 24), c[1] + r * sin(TAU * i / 24)]) },
          { d: s.b ? mark(rest.map(q => q.p), s.b < 0) : '', hue, stroke: 'hue', width: 2.5, opacity: 0.35 }, { d: s.b ? mark(seen.map(q => q.p), s.b < 0) : '', hue, stroke: 'hue', width: 2.75 },
          { d: circle(core), hue: 'persimmon', fill: 'solid', stroke: 'ink', width: 2 }, { d: `M${c[0] - core * 0.5} ${c[1]}h${core}M${c[0]} ${c[1] - core * 0.5}v${core}`, stroke: 'paper', width: 2.5 }
        ];
      }, { quiet: true });
      A.title(s => (s.b > 0 ? 'hidden by opposite charge' : s.b < 0 ? 'charge spread in the cloud' : 'no cloud'), { corner: 'nw' });
      /* Past the shaded line the small-coupling formula says nothing reliable. */
      const limit = s => (s.b ? (1 / s.g0 - 1) / s.b : Infinity);
      B.draw((s, { X, Y, m }) => { const a = limit(s); if (!Number.isFinite(a)) return null; const [x0, x1] = s.b > 0 ? [Math.max(a, m.x[0]), m.x[1]] : [m.x[0], Math.min(a, m.x[1])]; return x1 > x0 ? { d: `M${X(x0)} ${Y(m.y[0])}H${X(x1)}V${Y(m.y[1])}H${X(x0)}Z`, hue: 'rose', fill: 0.13, stroke: false } : null; }, { layer: 'back', quiet: true });
      B.frame({ step: s => [3, isG(s) ? 0.5 : root.MathFig.niceStep(tall() / 4)], numbers: ['x', 'y'], xLabel: '\\ln(\\mu/\\mu_0)' });
      B.segment(s => [s.pole, 0], s => [s.pole, 0.84 * tall()], { hue: 'rose', width: 2, dash: '2 6', show: s => Number.isFinite(s.pole) });
      B.curve((L, s) => { if (!isG(s)) return 1 / s.g0 - s.b * L; const g = running(s.g0, s.b, L); return g < 1.6 ? g : NaN; }, { hue: 'cobalt', width: 3.75, key: true });
      B.title('$g$ against scale', { corner: 'ne', show: isG });
      B.title('$1/g$ against scale', { corner: 'ne', show: s => !isG(s) });
      B.point(s => [0, 1 / s.g0], { hue: 'ink', r: 6, show: s => !isG(s) });
      B.knob('g0', s => [0, s.g0], p => p[1], { axis: 'y', snap: 0.01, step: 0.01, hue: 'ink', show: isG, name: 'Coupling at the reference scale', label: { tex: 'g_0', prefer: 'ne' }, valueText: s => num(s.g0) });
      B.knob('L', s => [s.L, isG(s) ? (s.beyond || s.g > 1.2 ? 1.2 : s.g) : s.inverse], p => p[0], { axis: 'x', snap: 0.1, step: 0.1, hue: 'cobalt', name: 'Scale of the probe', valueText: s => `logarithm ${num(s.L, 1)}, coupling ${s.beyond ? 'undefined' : num(s.g, 3)}` });
    }
  }));

  /* ====================================================================================================
     Continuous media
     ==================================================================================================== */

  /* ---------- Plane flow ---------- */
  /* A slender channel of width H(x), 1 m at the ends and 1/ratio at the throat. Speeds are averages over a section. */
  const THROAT = 1.7;
  const RHO = 1000;
  const channelWidth = (ratio, x) => (abs(x) >= THROAT ? 1 : 1 - (1 - 1 / ratio) * pow(cos(PI * x / (2 * THROAT)), 2));
  const channelSpeed = (ratio, v1, x) => v1 / channelWidth(ratio, x);
  /* Pressure against the entrance in kPa, for steady flow without friction at one height. */
  const channelPressure = (ratio, v1, x) => RHO * (v1 * v1 - pow(channelSpeed(ratio, v1, x), 2)) / 2000;
  /* A whirl with a core of radius 1 m that turns like a solid at 1 rad/s, and with speed 1/r outside it. */
  const whirlSpeed = r => (r <= 1 ? r : 1 / r);
  const whirlSpin = r => (r < 1 ? 2 : 0);
  /* Area shared by the core and a disk of radius q whose center is r away. */
  function sharedArea(r, q) {
    if (r >= 1 + q) return 0;
    if (r <= abs(1 - q)) return PI * pow(Math.min(1, q), 2);
    const a = Math.acos(clamp((r * r + 1 - q * q) / (2 * r), -1, 1));
    const b = Math.acos(clamp((r * r + q * q - 1) / (2 * r * q), -1, 1));
    return a - sin(2 * a) / 2 + q * q * (b - sin(2 * b) / 2);
  }
  /* Circulation in m^2/s around that disk: the vorticity 2 rad/s times the shared area. */
  const whirlCirculation = (r, q) => 2 * sharedArea(r, q);
  Object.assign(PM, { channelWidth, channelSpeed, channelPressure, whirlSpeed, whirlSpin, sharedArea, whirlCirculation });
  /* p + rho v^2 / 2 in kPa: any constant above 25 keeps the pressure positive here. */
  const TOTAL = 30;
  const wheelAt = s => { const a = s.th * DEG + whirlSpeed(s.r) / Math.max(s.r, 0.05) * s.t; return [s.r * cos(a), s.r * sin(a)]; };
  W.register(Object.assign(stage(410, 404), {
    id: 'field.flow',
    title: 'Follow the water',
    tags: ['fluids', 'continuity', 'bernoulli', 'vorticity', 'circulation', 'landau-continuum-kinetics::ideal-fluids', 'landau-continuum-kinetics::continuum-tensors'],
    params: {
      look: { default: 'channel', options: ['channel', 'whirl'], label: 'Kind of flow' },
      ratio: { default: 1.5, min: 1, max: 3.5, step: 0.25, label: 'Entrance width over throat width' },
      v1: { default: 2, min: 1, max: 2, step: 0.5, label: 'Speed at the entrance in m/s' },
      r: { default: 0.5, min: 0, max: 2.4, step: 0.05, label: 'Distance of the wheel from the center in m' },
      th: { default: 20, min: -180, max: 180, step: 1, label: 'Starting direction of the wheel in degrees' },
      size: { default: 0.5, min: 0.2, max: 1.6, step: 0.1, label: 'Radius of the loop in m' },
      t: { default: 0, min: 0, max: 6, label: 'Time in s' }
    },
    derive(s) {
      const v2 = s.v1 * s.ratio;
      return { v2, drop: channelPressure(s.ratio, s.v1, 0), speed: whirlSpeed(s.r), spin: whirlSpin(s.r) / 2, turn: whirlCirculation(s.r, s.size), wheel: wheelAt(s) };
    },
    controls: [
      { type: 'play', id: 'flow', key: 't', label: 'Let it flow', duration: 7000, loop: true, show: s => s.look === 'channel' },
      { type: 'play', id: 'spin', key: 't', label: 'Let it turn', duration: 7000, show: s => s.look === 'whirl' },
      { type: 'segmented', key: 'look', label: 'Flow', hideLabel: true, options: [{ value: 'channel', label: 'Channel' }, { value: 'whirl', label: 'Whirl' }], animate: null },
      { type: 'slider', key: 'v1', label: 'Entrance speed', unit: 'm/s', show: s => s.look === 'channel' },
      { type: 'slider', key: 'size', label: 'Loop radius', unit: 'm', hue: 'iris', show: s => s.look === 'whirl' }
    ],
    readout: [
      { label: 'Speed, entrance to throat', value: s => `${num(s.v1, 1)} to ${num(s.v2, 1)} m/s`, hue: 'cobalt', show: s => s.look === 'channel' },
      { label: 'Pressure change', value: s => `${num(s.drop, 1)} kPa`, hue: 'teal', show: s => s.look === 'channel' },
      { label: 'Speed', value: s => `${num(s.speed)} m/s`, hue: 'cobalt', show: s => s.look === 'whirl' },
      { label: 'Wheel spins at', value: s => `${short(s.spin)} rad/s`, hue: 'persimmon', show: s => s.look === 'whirl' },
      { label: 'Circulation', value: s => `${num(s.turn)} m²/s`, hue: 'iris', show: s => s.look === 'whirl' }
    ],
    describe: s => (s.look === 'channel'
      ? `Water flows through a channel whose throat is ${num(s.ratio)} times narrower than its entrance. The same volume passes every section each second, so the average speed rises from ${num(s.v1, 1)} to ${num(s.v2, 1)} meters per second. Without friction, the pressure at the throat differs from the entrance by ${num(s.drop, 1)} kilopascals. Each dyed piece holds the same area.`
      : `A whirl turns like a solid inside a core of radius 1 meter and more slowly with distance outside it. A small paddle wheel ${num(s.r)} meters from the center moves at ${num(s.speed)} meters per second and ${s.spin ? `spins at ${short(s.spin)} radian per second, half of the vorticity` : 'does not spin, because the vorticity is zero there'}. A loop of radius ${num(s.size, 1)} around it has circulation ${num(s.turn)}, equal to the vorticity 2 times the core area inside the loop.`),
    goals: {
      triple: { prompt: 'Drag the wall of the channel until the water runs three times as fast at the throat.', check: s => s.look === 'channel' && abs(s.ratio - 3) < 0.01, solution: { look: 'channel', ratio: 3 } },
      six: { prompt: 'Let the water enter at 2 m/s and make the pressure drop by 6 kPa.', check: s => s.look === 'channel' && s.v1 === 2 && abs(s.drop + 6) < 0.05, solution: { look: 'channel', v1: 2, ratio: 2 } },
      still: { prompt: 'In the whirl, find a place where the wheel goes around without spinning and the loop has no circulation.', check: s => s.look === 'whirl' && s.turn < 1e-9, solution: { look: 'whirl', r: 1.8, size: 0.5 } },
      all: { prompt: 'Make the loop hold all the circulation of the whirl.', check: s => s.look === 'whirl' && s.turn > TAU - 1e-6, solution: { look: 'whirl', r: 0.3, size: 1.5 } }
    },
    build(fig) {
      const pipe = s => s.look === 'channel';
      const whirl = s => s.look === 'whirl';
      const [topBox, lowBox] = stacked(0.52);
      const A = plot(fig, { box: topBox, x: [-2.8, 2.8], y: [-0.62, 0.62], pad: { l: 0, r: 0, t: 8, b: 8 } });
      const B = plot(fig, { box: lowBox, x: [-2.8, 2.8], y: [0, 38], pad: { l: 0, r: 0, t: 8, b: 8 } });
      const xs = range(141).map(i => -2.85 + 5.7 * i / 140);
      A.frame({ xAxis: false, yAxis: false, grid: false, show: pipe });
      /* The area passed since the entrance places the edges of the dyed pieces. */
      const store = { ratio: 0, area: null };
      const edgeAt = (s, a) => {
        if (store.ratio !== s.ratio) { let run = 0; Object.assign(store, { ratio: s.ratio, area: xs.map((x, i) => { if (i) run += (xs[i] - xs[i - 1]) * (channelWidth(s.ratio, x) + channelWidth(s.ratio, xs[i - 1])) / 2; return run; }) }); }
        const { area } = store;
        if (a <= 0) return xs[0];
        const i = area.findIndex(v => v >= a);
        return i < 1 ? xs[xs.length - 1] : lerp(xs[i - 1], xs[i], (a - area[i - 1]) / (area[i] - area[i - 1]));
      };
      A.draw((s, { px }) => {
        const strip = (x0, x1, f = 1) => { const list = range(19).map(i => lerp(x0, x1, i / 18)); return pathOf(list.map(x => px(x, f * channelWidth(s.ratio, x) / 2)).concat(list.slice().reverse().map(x => px(x, -f * channelWidth(s.ratio, x) / 2))), true); };
        const wall = k => pathOf([px(-2.85, k * 0.7)].concat(xs.map(x => px(x, k * channelWidth(s.ratio, x) / 2)), [px(2.85, k * 0.7)]), true);
        /* Half a square meter each, so the pattern repeats after the 6 s of the player at every speed offered. */
        const piece = 0.5;
        const shift = (s.v1 * s.t) % (2 * piece);
        let dye = '';
        for (let a = shift - 2 * piece; a < 5.8; a += 2 * piece) { const [x0, x1] = [edgeAt(s, a), edgeAt(s, a + piece)]; if (x1 - x0 > 0.005) dye += strip(x0, x1); }
        const threads = [-0.7, -0.35, 0, 0.35, 0.7].map(f => pathOf(xs.map(x => px(x, f * channelWidth(s.ratio, x) / 2)))).join('');
        return [{ d: strip(-2.85, -THROAT) + strip(-THROAT, THROAT) + strip(THROAT, 2.85), hue: 'teal', fill: 0.12, stroke: false }, { d: dye, hue: 'teal', fill: 0.34, stroke: false }, { d: threads, hue: 'teal', stroke: 'hue', width: 1.5, opacity: 0.7 }, { d: wall(1) + wall(-1), hue: 'ink', stroke: 'ink', width: 2.5, fill: 0.2 }];
      }, { layer: 'fill', quiet: true, show: pipe });
      A.draw((s, { px }) => ({ d: [-2.25, 0, 2.25].map(x => { const c = px(x, 0); const len = 7 * channelSpeed(s.ratio, s.v1, x) * (fig.narrow ? 1 : 1.5); return arrowPath([c[0] - len / 2, c[1]], [c[0] + len / 2, c[1]], 10); }).join(''), hue: 'cobalt', stroke: 'hue', width: 4.5 }), { quiet: true, show: pipe });
      A.knob('ratio', s => [0, -channelWidth(s.ratio, 0) / 2], p => 1 / clamp(2 * abs(p[1]), 1 / 3.5, 1), { axis: 'y', step: 0.25, snap: 0.25, hue: 'ink', show: pipe, name: 'Wall at the throat', valueText: s => `throat ${num(s.ratio)} times narrower, speed ${num(s.v2, 1)} meters per second` });

      /* Pressure and motion share a constant total. */
      B.frame({ xAxis: false, yAxis: false, step: [1, 10], show: pipe });
      const pressure = (x, s) => TOTAL - RHO * pow(channelSpeed(s.ratio, s.v1, x), 2) / 2000;
      B.area(pressure, 0, null, { hue: 'teal', fill: 0.2, show: pipe });
      B.area(() => TOTAL, pressure, null, { hue: 'cobalt', fill: 0.26, show: pipe });
      B.curve(pressure, { hue: 'teal', width: 3.25, show: pipe });
      B.curve(() => TOTAL, { hue: 'ink', width: 2.5, show: pipe });
      B.label([-2.7, 14], 'pressure $p$', { text: true, size: 'sm', hue: 'teal', prefer: 'e', r: 0, pin: true, show: pipe });
      B.label([-2.7, TOTAL], '$p + \\tfrac12\\rho v^2$ stays the same', { text: true, size: 'sm', prefer: 'ne', r: 4, pin: true, show: pipe });
      B.label(s => [0, (TOTAL + pressure(0, s)) / 2], '\\tfrac12\\rho v^2', { hue: 'cobalt', prefer: 'c', priority: 4, show: s => pipe(s) && s.v2 >= 5 });

      const [left, right] = [stacked(0.68)[0], stacked(0.68)[1]];
      const C = plot(fig, { box: left, x: [-2.6, 2.6], y: [-2.1, 2.1], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const D = plot(fig, { box: right, x: [0, 2.7], y: [0, 1.3], pad: { l: 26, r: 14, t: 8, b: 20 } });
      C.frame({ xAxis: false, yAxis: false, step: 1, show: whirl });
      const ringPath = (c, q, px, m) => { const [x, y] = px(...c); const k = q * m.sx; return `M${x - k} ${y}a${k} ${k} 0 1 0 ${2 * k} 0a${k} ${k} 0 1 0 ${-2 * k} 0Z`; };
      C.draw((s, { px, m }) => {
        const specks = [0.25, 0.6, 1, 1.4, 1.85, 2.35, 2.9, 3.5, 4.1, 4.7].flatMap((q, j) => range(3 + 2 * j).map(i => {
          const rate = whirlSpeed(q) / q;
          const a = TAU * i / (3 + 2 * j) + 0.7 * j + rate * s.t;
          return pathOf(range(7).map(k => { const w = a - 0.42 * rate * k / 6; return px(q * cos(w), q * sin(w)); }));
        })).join('');
        return [{ d: ringPath([0, 0], 1, px, m), hue: 'persimmon', fill: 0.15, stroke: 'hue', width: 1.75, dash: '2 6' }, { d: specks, hue: 'cobalt', stroke: 'hue', width: 3, opacity: 0.6 }];
      }, { layer: 'fill', quiet: true, show: whirl });
      C.label([0, -1], 'core', { text: true, size: 'sm', hue: 'persimmon', prefer: 's', r: 4, show: whirl, optional: true });
      C.draw((s, { px, m }) => ({ d: ringPath(s.wheel, s.size, px, m), hue: 'iris', fill: 0.14, stroke: 'hue', width: 3.25, marks: range(20).map(i => px(s.wheel[0] + s.size * cos(TAU * i / 20), s.wheel[1] + s.size * sin(TAU * i / 20))) }), { show: whirl, key: true });
      /* The paddles turn at half the vorticity. */
      C.draw((s, { px }) => {
        const c = px(...s.wheel);
        const arm = k => { const a = s.spin * s.t + k * PI / 2 + PI / 4; return [c[0] + 24 * cos(a), c[1] - 24 * sin(a)]; };
        return [{ d: range(4).map(k => `M${c[0]} ${c[1]}L${arm(k).join(' ')}`).join(''), hue: 'persimmon', stroke: 'hue', width: 5.5 }, { d: `M${arm(0).join(' ')}h0.01`, stroke: 'ink', width: 9 }];
      }, { show: whirl, quiet: true });
      C.knob(null, s => s.wheel, null, {
        hue: 'ink', step: 0.1, show: whirl, name: 'Paddle wheel', valueText: s => `${num(s.r)} meters from the center, spin ${short(s.spin)}, circulation ${num(s.turn)}`,
        to: (p, s) => { const r = clamp(round(hypot(...p) * 20) / 20, 0, 2.4); let th = atan2(p[1], p[0]) / DEG - whirlSpeed(r) / Math.max(r, 0.05) * s.t / DEG; th -= 360 * round(th / 360); return { r, th: clamp(round(th), -180, 180) }; }
      });
      D.draw((s, { X, Y, m }) => ({ d: `M${X(0)} ${Y(m.y[0])}H${X(1)}V${Y(m.y[1])}H${X(0)}Z`, hue: 'persimmon', fill: 0.12, stroke: false }), { layer: 'back', quiet: true, show: whirl });
      D.frame({ step: [1, 0.5], tick: (v, k) => (k ? short(v) : `${short(v)} m`), show: whirl });
      D.curve(r => (r < 0 ? NaN : whirlSpeed(r)), { hue: 'cobalt', width: 3.25, show: whirl });
      D.title('Speed against distance', { corner: 'ne', hue: 'cobalt', show: whirl });
      D.segment(s => [s.r, 0], s => [s.r, s.speed], { stroke: 'ink', width: 1.75, dash: '2 6', show: whirl });
      D.point(s => [s.r, s.speed], { hue: 'cobalt', r: 6.5, show: whirl });
    }
  }));

  /* ---------- Stress on a cut ---------- */
  /* Plane stress in MPa with tension positive. The kept piece has outward normal n at angle q.
     The shear is positive when it turns the kept piece clockwise, so the point on the circle turns the same way as the cut, twice as fast. */
  function cutStress(sx, sy, txy, q) {
    const n = [cos(q), sin(q)];
    const pull = [sx * n[0] + txy * n[1], txy * n[0] + sy * n[1]];
    return { pull, normal: pull[0] * n[0] + pull[1] * n[1], shear: pull[0] * n[1] - pull[1] * n[0] };
  }
  const mohr = (sx, sy, txy) => ({ center: (sx + sy) / 2, radius: hypot((sx - sy) / 2, txy), axis: atan2(2 * txy, sx - sy) / 2 });
  Object.assign(PM, { cutStress, mohr });
  const LOADS = { pull: { sx: 10, sy: 0, txy: 0 }, shear: { sx: 0, sy: 0, txy: 5 }, squeeze: { sx: -6, sy: -6, txy: 0 }, mixed: { sx: 8, sy: 2, txy: 4 } };
  const cutNear = (s, q) => range(5).map(i => q + 180 * (i - 2)).filter(v => abs(v) <= 180).sort((a, b) => abs(a - s.th) - abs(b - s.th))[0];
  W.register(Object.assign(stage(372, 404), {
    id: 'field.stress-2d',
    title: 'Turn the cut and watch the stress',
    tags: ['stress', 'mohr circle', 'tensors', 'elasticity', 'landau-continuum-kinetics::continuum-tensors', 'landau-continuum-kinetics::elasticity'],
    params: {
      sx: { default: 8, min: -10, max: 10, step: 1, label: 'Normal stress on vertical faces in MPa' },
      sy: { default: 2, min: -10, max: 10, step: 1, label: 'Normal stress on horizontal faces in MPa' },
      txy: { default: 4, min: -10, max: 10, step: 1, label: 'Shear stress in MPa' },
      th: { default: 0, min: -180, max: 180, step: 1, label: 'Direction of the normal of the cut in degrees' }
    },
    derive(s) {
      const c = mohr(s.sx, s.sy, s.txy);
      return Object.assign(cutStress(s.sx, s.sy, s.txy, s.th * DEG), c, { size: Math.max(1, abs(s.sx), abs(s.sy), abs(s.txy)), first: c.center + c.radius, second: c.center - c.radius });
    },
    controls: [
      { type: 'slider', key: 'th', label: 'Turn the cut', unit: '°' },
      { type: 'button', id: 'mixed', label: 'Mixed', set: LOADS.mixed },
      { type: 'button', id: 'pull', label: 'Pull', set: LOADS.pull },
      { type: 'button', id: 'shear', label: 'Shear', set: LOADS.shear },
      { type: 'button', id: 'squeeze', label: 'Squeeze', set: LOADS.squeeze }
    ],
    readout: [
      { label: 'Normal stress', value: s => `${num(s.normal, 1)} MPa`, hue: 'cobalt' },
      { label: 'Shear stress', value: s => `${num(s.shear, 1)} MPa`, hue: 'persimmon' },
      { label: 'Principal stresses', value: s => `${num(s.first, 1)}, ${num(s.second, 1)}` }
    ],
    describe: s => `A piece of material under plane stress: ${short(s.sx)} megapascals across vertical faces, ${short(s.sy)} across horizontal faces, and shear ${short(s.txy)}. Pulling is positive. A cut whose outward normal points at ${num(s.th, 0)} degrees carries a normal stress of ${num(s.normal, 1)} and a shear stress of ${num(s.shear, 1)}, where positive shear turns the kept piece clockwise. All cuts together form a circle with center ${num(s.center, 1)} and radius ${num(s.radius, 1)}, and the point on it turns twice as far as the cut.`,
    goals: {
      principal: { prompt: 'Turn the cut until it carries no shear.', check: s => s.radius > 0.5 && abs(s.shear) < 0.02 * s.radius, solution: s => { const c = mohr(s.sx, s.sy, s.txy); return c.radius > 0.5 ? { th: cutNear(s, round(c.axis / DEG)) } : Object.assign({}, LOADS.pull, { th: 0 }); } },
      greatest: { prompt: 'Turn the cut until the shear is as large as it can be.', check: s => s.radius > 0.5 && abs(s.shear) > 0.998 * s.radius, solution: s => { const c = mohr(s.sx, s.sy, s.txy); return c.radius > 0.5 ? { th: cutNear(s, round(c.axis / DEG + 45)) } : Object.assign({}, LOADS.pull, { th: 45 }); } },
      free: { prompt: 'Find a load and a cut with no force on it at all.', check: s => s.radius > 0.5 && hypot(s.normal, s.shear) < 0.02 * s.radius, solution: Object.assign({}, LOADS.pull, { th: 90 }) },
      dot: { prompt: 'Choose a load for which no cut carries shear.', check: s => s.radius < 0.01, solution: LOADS.squeeze }
    },
    build(fig) {
      const [left, right] = halves(0.5, 0.45);
      const A = plot(fig, { box: left, x: [-1.85, 1.85], y: [-1.68, 1.68], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const lo = fig.follow(s => Math.min(-0.2 * s.radius - 1, s.second - 0.3 * s.radius - 1.2), 'glide');
      const hi = fig.follow(s => Math.max(0.2 * s.radius + 1, s.first + 0.3 * s.radius + 1.2), 'glide');
      const tall = fig.follow(s => 1.25 * s.radius + 1, 'glide');
      const B = plot(fig, { box: right, x: () => [lo(), hi()], y: () => [-tall(), tall()], equal: true, pad: { l: 8, r: 8, t: 8, b: 8 } });
      A.frame({ xAxis: false, yAxis: false, grid: false });
      const half = 0.92;
      A.draw((s, { px, m }) => {
        const n = [cos(s.th * DEG), sin(s.th * DEG)];
        const box4 = [[-half, -half], [half, -half], [half, half], [-half, half]];
        /* Clip the square to the kept side, where n points away. */
        const keep = [];
        const cutPts = [];
        box4.forEach((p, i) => {
          const q = box4[(i + 1) % 4];
          const [dp, dq] = [p[0] * n[0] + p[1] * n[1], q[0] * n[0] + q[1] * n[1]];
          if (dp <= 1e-9) keep.push(p);
          if ((dp < -1e-9 && dq > 1e-9) || (dp > 1e-9 && dq < -1e-9)) { const u = dp / (dp - dq); const c = [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; keep.push(c); cutPts.push(c); } else if (abs(dp) <= 1e-9) cutPts.push(p);
        });
        return [
          { d: pathOf(box4.map(p => px(...p)), true), stroke: 'muted', width: 1.75, dash: '2 6' },
          { d: pathOf(keep.map(p => px(...p)), true), hue: 'teal', fill: 0.22, stroke: 'hue', width: 2 },
          { d: cutPts.length > 1 ? pathOf(cutPts.slice(0, 2).map(p => px(...p))) : '', stroke: 'ink', width: 4 }
        ];
      }, { quiet: true });
      /* The load on the four sides. Pull points out; push points in. */
      A.draw((s, { px }) => {
        const k = 0.42 / s.size;
        let d = '';
        [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([i, j]) => {
          const v = i ? s.sx : s.sy;
          if (v) { const len = Math.max(0.2, abs(v) * k); const [a, b] = [1.17, 1.17 + len]; const ends = v > 0 ? [a, b] : [b, a]; [-0.55, 0.55].forEach(w => { d += arrowPath(px(i * ends[0] + j * w, j * ends[0] + i * w), px(i * ends[1] + j * w, j * ends[1] + i * w), 9); }); }
          if (s.txy) { const len = Math.max(0.2, 1.4 * abs(s.txy) * k) * Math.sign(s.txy); const [cx, cy] = [i * 1.05, j * 1.05]; const u = [j * len, i * len]; d += arrowPath(px(cx - u[0], cy - u[1]), px(cx + u[0], cy + u[1]), 9); }
        });
        return { d, stroke: 'muted', width: 3 };
      }, { quiet: true });
      /* The force per area on the cut, split along and across it. */
      const k = s => 0.95 / Math.max(1, s.radius + abs(s.center));
      const normalAt = s => [cos(s.th * DEG), sin(s.th * DEG)];
      const tip = (s, a, b) => { const n = normalAt(s); return [k(s) * (a * n[0] + b * n[1]), k(s) * (a * n[1] - b * n[0])]; };
      A.vector([0, 0], s => tip(s, s.normal, 0), { hue: 'cobalt', width: 4.5, show: s => abs(s.normal) * k(s) > 0.06 });
      A.vector(s => tip(s, s.normal, 0), s => tip(s, s.normal, s.shear), { hue: 'persimmon', width: 4.5, show: s => abs(s.shear) * k(s) > 0.06 });
      A.vector([0, 0], s => tip(s, s.normal, s.shear), { hue: 'iris', width: 2.5, show: s => abs(s.shear) * k(s) > 0.06 && abs(s.normal) * k(s) > 0.06 });
      A.segment([0, 0], s => normalAt(s).map(v => 1.42 * v), { stroke: 'ink', width: 1.75, dash: '2 6' });
      A.knob('th', s => normalAt(s).map(v => 1.42 * v), p => round(atan2(p[1], p[0]) / DEG), { step: 1, hue: 'ink', name: 'Normal of the cut', valueText: s => `${num(s.th, 0)} degrees, normal stress ${num(s.normal, 1)}, shear ${num(s.shear, 1)}` });

      B.frame({ xLabel: '\\sigma', yLabel: '\\tau', step: () => root.MathFig.niceStep((hi() - lo()) / 5), numbers: false });
      edgeNumbers(fig, B, { x: s => { const m = B.map(s); const q = root.MathFig.niceStep((m.x[1] - m.x[0]) / 5); return range(41).map(i => (i - 20) * q).filter(v => m.X(v) > m.l + 12 && m.X(v) < m.r - 12).map(v => [v, short(v)]); } });
      B.draw((s, { px, m }) => { const c = px(s.center, 0); const r = Math.max(1.5, s.radius * m.sx); return { d: `M${c[0] - r} ${c[1]}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, hue: 'teal', fill: 0.1, stroke: 'hue', width: 3.25, marks: range(24).map(i => [c[0] + r * cos(TAU * i / 24), c[1] + r * sin(TAU * i / 24)]) }; });
      B.segment(s => [s.center, 0], s => [s.normal, s.shear], { stroke: 'ink', width: 2, show: s => s.radius > 0.01 });
      B.segment(s => [0, s.shear], s => [s.normal, s.shear], { hue: 'cobalt', width: 3, show: s => abs(s.shear) > 0.05 * s.radius });
      B.segment(s => [s.normal, 0], s => [s.normal, s.shear], { hue: 'persimmon', width: 3 });
      [['first', 'e'], ['second', 'w']].forEach(([key, side]) => B.point(s => [s[key], 0], { hue: 'teal', r: 5, show: s => s.radius > 0.01, label: { tex: s => short(s[key], 1).replace('−', '-'), prefer: side === 'e' ? 'ne' : 'nw', priority: 3, optional: true } }));
      B.point(s => [s.center, 0], { hue: 'iris', r: 8, show: s => s.radius <= 0.01 });
      B.knob('th', s => [s.normal, s.shear], (p, s) => { const q = (atan2(p[1], p[0] - s.center) + 2 * s.axis) / 2 / DEG; return cutNear(s, round(q)); }, { step: 1, hue: 'iris', show: s => s.radius > 0.01, name: 'Point on the circle', valueText: s => `normal stress ${num(s.normal, 1)}, shear ${num(s.shear, 1)}` });
    }
  }));

  /* ====================================================================================================
     Relativity
     ==================================================================================================== */

  /* ---------- Two frames, one interval ---------- */
  /* Units with c = 1. The moving frame has speed `beta` along +x, and both frames share the origin event. */
  const gamma = beta => 1 / sqrt(1 - beta * beta);
  const boost = (beta, t, x) => { const g = gamma(beta); return [g * (t - beta * x), g * (x - beta * t)]; };
  const interval = (t, x) => t * t - x * x;
  Object.assign(PM, { gamma, boost, interval });
  const HALF = v => round(2 * v) / 2;
  W.register(Object.assign(stage(420, 390), {
    id: 'relativity.spacetime',
    title: 'Two observers, one interval',
    tags: ['relativity', 'spacetime', 'interval', 'simultaneity', 'lorentz transformation', 'landau-fields-relativity::intervals-events', 'landau-fields-relativity::four-vectors'],
    params: {
      x: { default: 2, min: -5, max: 5, step: 0.5, label: 'Place of the event in light-seconds' },
      t: { default: 4, min: -1, max: 6, step: 0.5, label: 'Time of the event in seconds' },
      beta: { default: 0.3, min: -0.9, max: 0.9, step: 0.05, label: 'Speed of the moving observer over c' }
    },
    derive(s) {
      const [tp, xp] = boost(s.beta, s.t, s.x);
      const s2 = interval(s.t, s.x);
      return { tp, xp, s2, kind: s.t === 0 && s.x === 0 ? 'origin' : abs(s2) < 1e-9 ? 'light' : s2 > 0 ? 'time' : 'space' };
    },
    controls: [{ type: 'slider', key: 'beta', label: 'Speed of the observer $\\beta$', hue: 'iris' }],
    readout: [
      { label: 'Your $t,\\ x$', value: s => `${num(s.t, 1)} s, ${num(s.x, 1)} ls` },
      { label: "Moving $t',\\ x'$", value: s => `${num(s.tp)} s, ${num(s.xp)} ls`, hue: 'iris' },
      { label: '$s^2 = t^2 - x^2$', value: s => `${num(s.s2)} for both`, hue: 'teal' }
    ],
    describe: s => `A spacetime diagram with time upward in seconds and place across in light-seconds, so light moves along the diagonals. The event has time ${num(s.t, 1)} and place ${num(s.x, 1)}. An observer moving at ${num(s.beta)} times the speed of light gives it time ${num(s.tp)} and place ${num(s.xp)}. Both find the interval squared t squared minus x squared equal to ${num(s.s2)}. ${{ origin: 'It coincides with the starting event.', light: 'Only light can link it to the starting event.', time: 'A slower-than-light traveler can link the two events, so every observer agrees on their order.', space: 'No signal can link the two events, and observers may disagree on their order.' }[s.kind]}`,
    goals: {
      same: { prompt: 'Find an observer for whom the event happens at the same place as the start.', check: s => s.t > 0 && s.x !== 0 && abs(s.xp) < 0.03, solution: { t: 4, x: 2, beta: 0.5 } },
      together: { prompt: 'Drag the event outside the light lines. Find an observer for whom it happens at the same time as the start.', check: s => s.t !== 0 && abs(s.tp) < 0.03 && s.x !== 0, solution: { t: 2, x: 4, beta: 0.5 } },
      reversed: { prompt: 'Find an event that you see after the start and the moving observer sees before it.', check: s => s.t > 0 && s.tp < -0.05, solution: { t: 2, x: 4, beta: 0.8 } },
      sixteen: { prompt: 'Put the event somewhere off the time axis with $s^2 = 16$.', check: s => s.x !== 0 && abs(s.s2 - 16) < 1e-9, solution: { t: 5, x: 3 } }
    },
    build(fig) {
      const P = plot(fig, { box: (w, h) => [0, 0, w, h], x: [-4.6, 4.6], y: [-1.7, 7], equal: true, pad: { l: 6, r: 6, t: 6, b: 6 } });
      P.draw((s, { px }) => ({ d: `${pathOf([px(-12, 12), px(0, 0), px(12, 12)], true)}${pathOf([px(-12, -12), px(0, 0), px(12, -12)], true)}`, hue: 'marigold', fill: 0.13, stroke: false }), { layer: 'back', quiet: true });
      P.frame({ step: 1, xLabel: 'x', yLabel: 't', numbers: false });
      P.segment([-12, -12], [12, 12], { hue: 'marigold', width: 3 });
      P.segment([12, -12], [-12, 12], { hue: 'marigold', width: 3 });
      P.label([-3.6, 3.6], 'light', { text: true, size: 'sm', hue: 'marigold', prefer: 'sw', r: 5, optional: true });
      /* Lines of equal time and equal place for the moving observer. */
      P.draw((s, { px }) => {
        const g = gamma(s.beta);
        const back = (tp, xp) => px(g * (xp + s.beta * tp), g * (tp + s.beta * xp));
        return { d: range(25).map(i => i - 12).filter(i => i).map(i => pathOf([back(i, -30), back(i, 30)]) + pathOf([back(-30, i), back(30, i)])).join(''), hue: 'iris', stroke: 'hue', width: 1.4, opacity: 0.26 };
      }, { layer: 'back', quiet: true });
      P.segment(s => [-9 * s.beta, -9], s => [12 * s.beta, 12], { hue: 'iris', width: 3 });
      P.segment(s => [-12, -12 * s.beta], s => [12, 12 * s.beta], { hue: 'iris', width: 3 });
      /* Every event on this curve has the same interval from the start. */
      P.draw((s, { px }) => {
        if (s.kind === 'origin' || s.kind === 'light') return null;
        const a = sqrt(abs(s.s2));
        const way = Math.sign(s.kind === 'time' ? s.t : s.x);
        const pts = range(81).map(i => { const q = lerp(-3, 3, i / 80); return s.kind === 'time' ? px(a * Math.sinh(q), way * a * Math.cosh(q)) : px(way * a * Math.cosh(q), a * Math.sinh(q)); });
        return { d: pathOf(pts), hue: 'teal', stroke: 'hue', width: 2.75, dash: '2 6', marks: pts };
      }, { quiet: true });
      /* Read the moving coordinates along lines parallel to the moving axes. */
      const onTime = s => { const g = gamma(s.beta); return [g * s.beta * s.tp, g * s.tp]; };
      const onPlace = s => { const g = gamma(s.beta); return [g * s.xp, g * s.beta * s.xp]; };
      P.segment(s => [s.x, s.t], onTime, { hue: 'iris', width: 2.5, dash: '6 5' });
      P.segment(s => [s.x, s.t], onPlace, { hue: 'iris', width: 2.5, dash: '6 5' });
      const inView = f => s => { const m = P.map(s); const q = f(s); return q[0] > m.x[0] && q[0] < m.x[1] && q[1] > m.y[0] && q[1] < m.y[1]; };
      P.point(onTime, { hue: 'iris', r: 5.5, show: inView(onTime), label: { tex: s => `t' = ${num(s.tp, 1).replace('−', '-')}`, prefer: 'nw', priority: 5, optional: true } });
      P.point(onPlace, { hue: 'iris', r: 5.5, show: inView(onPlace), label: { tex: s => `x' = ${num(s.xp, 1).replace('−', '-')}`, prefer: 's', priority: 5, optional: true } });
      P.point([0, 0], { hue: 'ink', r: 6 });
      P.knob('beta', s => { const y = Math.min(6.2, 4.1 / Math.max(0.01, abs(s.beta))); return [y * s.beta, y]; }, p => (p[1] > 0.3 ? clamp(p[0] / p[1], -0.9, 0.9) : (p[0] > 0 ? 0.9 : -0.9)), { step: 0.05, snap: 0.05, hue: 'iris', name: 'Path of the moving observer', label: { tex: "t'", prefer: 'e' }, valueText: s => `speed ${num(s.beta)} of light` });
      P.knob(null, s => [s.x, s.t], null, { hue: 'ink', step: 0.5, name: 'Event', valueText: s => `time ${num(s.t, 1)}, place ${num(s.x, 1)}, interval squared ${num(s.s2)}`, to: p => ({ x: clamp(HALF(p[0]), -5, 5), t: clamp(HALF(p[1]), -1, 6) }) });
    }
  }));

  /* ---------- Light clocks ---------- */
  /* Lengths in light-seconds, times in seconds, c = 1. A mirror gap of 1 gives the resting clock one tick per second. */
  const zigzag = u => { const q = ((u % 2) + 2) % 2; return q <= 1 ? q : 2 - q; };
  const roundTripUp = beta => 2 * gamma(beta);
  const roundTripAlong = (beta, len) => len / (1 - beta) + len / (1 + beta);
  /* Place of a pulse on the arm along the motion, measured from the corner of the moving clock. */
  function alongPulse(beta, len, t) {
    const [out, whole] = [len / (1 - beta), roundTripAlong(beta, len)];
    const q = t % whole;
    return q <= out ? q * (1 - beta) : (whole - q) * (1 + beta);
  }
  Object.assign(PM, { zigzag, roundTripUp, roundTripAlong, alongPulse });
  const SPAN = 5;
  W.register(Object.assign(stage(430, 410), {
    id: 'relativity.clocks',
    title: 'A moving clock ticks slowly',
    tags: ['relativity', 'time dilation', 'length contraction', 'light clock', 'proper time', 'landau-fields-relativity::intervals-events', 'landau-fields-relativity::relativistic-energy'],
    params: {
      beta: { default: 0.5, min: 0, max: 0.9, step: 0.01, label: 'Speed of the clock over c' },
      t: { default: SPAN, min: 0, max: SPAN, label: 'Time on the resting clock in seconds' },
      side: { default: false, label: 'Show the arm along the motion' },
      len: { default: 1, min: 0.3, max: 1.2, step: 0.01, label: 'Measured length of the arm along the motion' }
    },
    derive(s) {
      const g = gamma(s.beta);
      return { g, own: s.t / g, up: roundTripUp(s.beta), along: roundTripAlong(s.beta, s.len), late: roundTripAlong(s.beta, s.len) - roundTripUp(s.beta) };
    },
    controls: [
      { type: 'play', key: 't', label: 'Run the clocks', duration: 8000 },
      { type: 'slider', key: 'beta', label: 'Speed $\\beta = v/c$', hue: 'iris' },
      { type: 'toggle', key: 'side', label: 'Add an arm along the motion', hue: 'persimmon' },
      { type: 'slider', key: 'len', label: 'Length of that arm', hue: 'persimmon', show: s => s.side }
    ],
    readout: [
      { label: 'Clock at rest', value: s => `${num(s.t)} s`, hue: 'cobalt' },
      { label: 'Moving clock', value: s => `${num(s.own)} s`, hue: 'iris' },
      { label: '$\\gamma$', value: s => num(s.g, 3), show: s => !s.side },
      { label: 'Round trip, up', value: s => `${num(s.up)} s`, hue: 'iris', show: s => s.side },
      { label: 'Round trip, along', value: s => `${num(s.along)} s`, hue: 'persimmon', show: s => s.side }
    ],
    describe: s => `Two clocks bounce light between mirrors one light-second apart. One rests and one moves at ${num(s.beta)} times the speed of light. After ${num(s.t)} seconds on the resting clock, the moving clock shows ${num(s.own)} seconds, because its light follows a longer slanted path at the same speed. The factor gamma is ${num(s.g, 3)}.${s.side ? ` A second arm along the motion has measured length ${num(s.len)}. Light needs ${num(s.along)} seconds for a round trip along it and ${num(s.up)} seconds for the round trip across.` : ''}`,
    goals: {
      four: { prompt: 'Make the moving clock show 4 seconds when the resting clock shows 5.', check: s => abs(s.t - 5) < 0.02 && abs(s.own - 4) < 0.03, solution: { t: 5, beta: 0.6 } },
      two: { prompt: 'Find the speed at which the moving clock runs at half the rate.', check: s => abs(s.g - 2) < 0.05, solution: { beta: 0.87 } },
      sync: { prompt: 'Add the arm along the motion at a speed of at least 0.5. Change its length until both pulses return together.', check: s => s.side && s.beta >= 0.5 && abs(s.late) < 0.04, solution: s => { const beta = s.beta >= 0.5 && s.beta <= 0.8 ? s.beta : 0.6; return { side: true, beta, len: round(100 / gamma(beta)) / 100 }; } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.56);
      const A = plot(fig, { box: topBox, x: [-0.35, 5.6], y: [-0.28, 2.62], equal: true, pad: { l: 4, r: 4, t: 6, b: 6 } });
      const B = plot(fig, { box: lowBox, x: [0, 1], y: [0, 2.6], pad: { l: 26, r: 14, t: 10, b: 22 } });
      const LIFT = 1.5;
      A.frame({ xAxis: false, yAxis: false, grid: false });
      const mirrors = (x, y, px, half = 0.24) => pathOf([px(x - half, y), px(x + half, y)]) + pathOf([px(x - half, y + 1), px(x + half, y + 1)]);
      A.draw((s, { px }) => {
        const x = s.beta * s.t;
        const turns = range(floor(s.t / s.g) + 1).map(i => [s.beta * i * s.g, i % 2]).concat([[x, zigzag(s.t / s.g)]]);
        const list = [
          { d: pathOf([px(0, LIFT), px(0, LIFT + Math.min(1, s.t))]), hue: 'cobalt', stroke: 'hue', width: 2.5, opacity: 0.6 },
          { d: mirrors(0, LIFT, px), stroke: 'ink', width: 5 },
          { d: s.t >= s.g ? pathOf([px(0, 0), px(s.beta * s.g, 0), px(s.beta * s.g, 1)], true) : '', hue: 'iris', fill: 0.16, stroke: false },
          { d: pathOf(turns.map(p => px(...p))), hue: 'iris', stroke: 'hue', width: 3, marks: turns.map(p => px(...p)) },
          { d: s.t >= s.g && s.beta > 0.05 ? pathOf([px(0, 0), px(s.beta * s.g, 0), px(s.beta * s.g, 1)]) : '', hue: 'iris', stroke: 'hue', width: 1.75, dash: '2 6' },
          { d: mirrors(x, 0, px, s.side ? 0.16 : 0.24), stroke: 'ink', width: 5 }
        ];
        if (s.side) list.push({ d: pathOf([px(x, -0.14), px(x + s.len, -0.14)]), stroke: 'muted', width: 2 }, { d: pathOf([px(x, -0.26), px(x, -0.02)]) + pathOf([px(x + s.len, -0.26), px(x + s.len, -0.02)]), stroke: 'ink', width: 5 });
        return list;
      }, { key: true });
      /* The first slanted leg has length gamma, because light takes gamma seconds to cross. */
      A.label(s => [s.beta * s.g / 2, 0.5], '\\gamma', { hue: 'iris', prefer: 'nw', r: 5, priority: 4, optional: true, show: s => s.t >= s.g && s.beta > 0.3 && s.beta < 0.82 });
      A.point(s => [0, LIFT + zigzag(s.t)], { hue: 'cobalt', r: 8 });
      A.point(s => [s.beta * s.t, zigzag(s.t / s.g)], { hue: 'iris', r: 8 });
      A.point(s => [s.beta * s.t + alongPulse(s.beta, s.len, s.t), -0.14], { hue: 'persimmon', r: 7, show: s => s.side });
      /* Whole ticks so far. */
      const tally = (y, value, hue) => A.draw((s, { px }) => { const n = floor(value(s) + 1e-6); return [{ d: range(5).map(i => { const [a, b] = px(0.62 + 0.36 * i, y); return `M${a} ${b}h0.01`; }).join(''), stroke: 'grid', width: 13 }, { d: range(n).map(i => { const [a, b] = px(0.62 + 0.36 * i, y); return `M${a} ${b}h0.01`; }).join(''), hue, stroke: 'hue', width: 13 }]; }, { quiet: true });
      tally(LIFT + 0.74, s => s.t, 'cobalt');
      tally(LIFT + 0.26, s => s.own, 'iris');
      A.label([2.42, LIFT + 0.74], 'ticks at rest', { text: true, size: 'sm', hue: 'cobalt', prefer: 'e', r: 0, pin: true });
      A.label([2.42, LIFT + 0.26], 'ticks in motion', { text: true, size: 'sm', hue: 'iris', prefer: 'e', r: 0, pin: true });
      B.frame({ step: [0.25, 1], xLabel: '\\beta', yLabel: '\\gamma' });
      B.segment([0, 1], [1, 1], { stroke: 'muted', width: 1.75, dash: '2 6' });
      B.curve(b => (b < 0 || b >= 0.96 ? NaN : gamma(b)), { hue: 'iris', width: 3.5 });
      B.knob('beta', s => [s.beta, s.g], p => p[0], { axis: 'x', step: 0.01, snap: 0.01, hue: 'iris', name: 'Speed of the moving clock', valueText: s => `beta ${num(s.beta)}, gamma ${num(s.g, 3)}` });
    }
  }));

  /* ---------- Orbits around a black hole ---------- */
  /* Schwarzschild space with r in GM/c^2, L in GM/c per unit mass, and proper time in GM/c^3. The horizon is r = 2.
     Radial motion: (dr/dtau)^2 / 2 + orbitEnergy(r) is constant. The last term is absent in Newton's theory. */
  const orbitEnergy = (r, L) => -1 / r + L * L / (2 * r * r) - L * L / (r * r * r);
  const newtonEnergy = (r, L) => -1 / r + L * L / (2 * r * r);
  /* For light, 1/b^2 has to exceed this height for the ray to pass. The top is 1/27, at r = 3. */
  const lightBarrier = r => (1 - 2 / r) / (r * r);
  /* Radius of the stable (+1) or unstable (-1) circle; NaN when L is below sqrt(12). */
  const circleRadius = (L, way = 1) => { const d = L * L - 12; return d < -1e-9 ? NaN : (L * L + way * L * sqrt(Math.max(0, d))) / 2; };
  /* Solves u'' = k - u + 3 u^2 for u = 1/r against the angle, one Runge-Kutta step at a time. */
  function bendStep(u, v, k, h) {
    const f = q => k - q + 3 * q * q;
    const [a1, b1] = [v, f(u)];
    const [a2, b2] = [v + h * b1 / 2, f(u + h * a1 / 2)];
    const [a3, b3] = [v + h * b2 / 2, f(u + h * a2 / 2)];
    const [a4, b4] = [v + h * b3, f(u + h * a3)];
    return [u + h * (a1 + 2 * a2 + 2 * a3 + a4) / 6, v + h * (b1 + 2 * b2 + 2 * b3 + b4) / 6];
  }
  /* A body released at r0 with no radial speed. Points are [angle, r, proper time]. */
  function orbitPath(L, r0, turns = 4, far = 60) {
    const h = 0.02;
    let [u, v, tau, end] = [1 / r0, 0, 0, 'bound'];
    const points = [[0, r0, 0]];
    for (let i = 1; i * h <= TAU * turns; i++) {
      const before = 1 / (u * u * L);
      [u, v] = bendStep(u, v, 1 / (L * L), h);
      if (u >= 0.5) { end = 'captured'; points.push([i * h, 2, tau]); break; }
      if (u <= 1 / far) { end = 'escaped'; break; }
      tau += h * (before + 1 / (u * u * L)) / 2;
      points.push([i * h, 1 / u, tau]);
    }
    return { points, end };
  }
  /* Light from far away with impact parameter b in GM/c^2. `bend` is the total deflection in radians. */
  function lightPath(b) {
    const h = 0.01;
    let [u, v] = [0, 1 / b];
    const points = [];
    for (let i = 1; i < 4000; i++) {
      const last = u;
      [u, v] = bendStep(u, v, 0, h);
      if (u >= 0.5) { points.push([i * h, 2]); return { points, captured: true, bend: NaN }; }
      if (u <= 0) return { points, captured: false, bend: (i - 1 + last / (last - u)) * h - PI };
      points.push([i * h, 1 / u]);
    }
    return { points, captured: true, bend: NaN };
  }
  Object.assign(PM, { orbitEnergy, newtonEnergy, lightBarrier, circleRadius, orbitPath, lightPath });
  const { log2 } = Math;
  const VIEW = 20;
  W.register(Object.assign(stage(430, 420), {
    id: 'relativity.orbits',
    title: 'Falling around a black hole',
    tags: ['relativity', 'gravity', 'schwarzschild', 'orbits', 'light deflection', 'landau-gravity::gravity-schwarzschild', 'landau-gravity::gravity-geodesics'],
    params: {
      what: { default: 'body', options: ['body', 'light'], label: 'What moves' },
      L: { default: 4, min: 3, max: 4.6, step: 0.01, label: 'Angular momentum per mass in GM/c' },
      r0: { default: 24, min: 3.5, max: 30, step: 0.1, label: 'Starting distance in GM/c²' },
      b: { default: 9, min: 3, max: 18, step: 0.1, label: 'Aim of the light beside the center in GM/c²' },
      run: { default: 0.4, min: 0, max: 1, label: 'Part of the motion shown' }
    },
    derive: (() => {
      const kept = { body: {}, light: {} };
      const keep = (slot, key, make) => { if (kept[slot].key !== key) kept[slot] = { key, value: make() }; return kept[slot].value; };
      return s => {
        if (s.what === 'light') {
          const path = keep('light', String(s.b), () => {
            const ray = lightPath(s.b);
            const seen = ray.points.filter(p => p[1] < 62);
            let run = 0;
            const track = seen.map(([a, r], i) => { const q = [-r * cos(a), r * sin(a)]; if (i) { const [c, d] = seen[i - 1]; run += hypot(q[0] + d * cos(c), q[1] - d * sin(c)); } return [q[0], q[1], r, run]; });
            return { track, end: ray.captured ? 'captured' : 'passed', bend: ray.bend };
          });
          return Object.assign({ circle: NaN, start: 1 / (s.b * s.b) }, path);
        }
        const path = keep('body', `${s.L}|${s.r0}`, () => { const o = orbitPath(s.L, s.r0); return { track: o.points.map(([a, r, tau]) => [r * cos(a), r * sin(a), r, tau]), end: o.end, bend: NaN }; });
        return Object.assign({ circle: circleRadius(s.L), start: orbitEnergy(s.r0, s.L) }, path);
      };
    })(),
    controls: [
      { type: 'play', key: 'run', label: 'Let it move', duration: 9000 },
      { type: 'segmented', key: 'what', label: 'What moves', hideLabel: true, options: [{ value: 'body', label: 'A body' }, { value: 'light', label: 'Light' }], animate: null },
      { type: 'slider', key: 'L', label: 'Angular momentum $L$', show: s => s.what === 'body' },
      { type: 'slider', key: 'b', label: 'Aim beside the center $b$', digits: 1, show: s => s.what === 'light' }
    ],
    readout: [
      { label: 'Start', value: s => `${num(s.r0, 1)} GM/c²`, hue: 'cobalt', show: s => s.what === 'body' },
      { label: 'Stable circle', value: s => (Number.isFinite(s.circle) ? `at ${num(s.circle, 1)} GM/c²` : 'none'), show: s => s.what === 'body' },
      { label: 'Light turns by', value: s => (s.end === 'captured' ? 'swallowed' : `${num(s.bend / DEG, 1)}°`), hue: 'cobalt', show: s => s.what === 'light' },
      { label: 'Weak-field rule $4GM/bc^2$', value: s => `${num(4 / s.b / DEG, 1)}°`, show: s => s.what === 'light' },
      { label: 'Fate', value: s => ({ bound: 'keeps orbiting', captured: 'falls in', escaped: 'escapes', passed: 'passes by' }[s.end]), hue: 'rose', show: s => s.what === 'body' }
    ],
    describe: s => (s.what === 'body'
      ? `A body starts ${num(s.r0, 1)} units of G M over c squared from a black hole with no radial speed and angular momentum ${num(s.L)} in units of G M over c. It ${{ bound: 'keeps orbiting, and its orbit turns a little each time around instead of closing', captured: 'crosses the horizon at 2 units', escaped: 'escapes' }[s.end]}. ${Number.isFinite(s.circle) ? `A stable circular orbit exists at ${num(s.circle, 1)}.` : 'No stable circular orbit exists for so little angular momentum.'} The smallest stable circle for any body is at 6.`
      : `A ray of light aimed ${num(s.b, 1)} units of G M over c squared beside the center of a black hole ${s.end === 'captured' ? 'is swallowed, because it is aimed closer than the square root of 27, about 5.2' : `turns by ${num(s.bend / DEG, 1)} degrees. The weak-field rule gives ${num(4 / s.b / DEG, 1)} degrees`}.`),
    goals: {
      circle: { prompt: 'Drag the start until the body runs in a circle.', check: s => s.what === 'body' && Number.isFinite(s.circle) && s.circle > 7 && abs(s.r0 / s.circle - 1) < 0.03, solution: s => { const L = s.L >= 3.6 ? s.L : 4; return { what: 'body', L, r0: round(10 * circleRadius(L)) / 10 }; } },
      edge: { prompt: 'Find the smallest circle that still holds. Lower $L$ while the curve keeps a valley, and start the body in it.', check: s => s.what === 'body' && s.circle < 6.5 && s.end === 'bound' && abs(s.r0 / s.circle - 1) < 0.05, solution: { what: 'body', L: 3.47, r0: 6.4 } },
      fall: { prompt: 'Start farther out than 15 and make the body fall in anyway.', check: s => s.what === 'body' && s.r0 >= 15 && s.end === 'captured', solution: { what: 'body', L: 3.5, r0: 24 } },
      corner: { prompt: 'Aim the light so that it turns by a right angle.', check: s => s.what === 'light' && abs(s.bend / DEG - 90) < 3, solution: { what: 'light', b: 6.2 } }
    },
    build(fig) {
      const body = s => s.what === 'body';
      const light = s => s.what === 'light';
      const [topBox, lowBox] = stacked(0.6);
      const wide = fig.follow(s => (light(s) ? VIEW : clamp(1.12 * Math.max(...s.track.map(p => p[2])), 9, 34)), 'glide');
      const LEGEND = 20;
      const A = plot(fig, { box: (w, h) => { const [l, b, r, t] = topBox(w, h); return [l, b + LEGEND, r, t]; }, x: () => [-wide(), wide()], y: () => [-0.96 * wide(), 0.96 * wide()], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const roof = fig.follow(s => { if (light(s)) return Math.max(0.043, 1.08 * s.start); const top = circleRadius(s.L, -1); return Math.max(0.022, 1.25 * s.start, Number.isFinite(top) ? Math.min(0.05, 1.25 * orbitEnergy(top, s.L)) : 0); }, 'glide');
      const cellar = fig.follow(s => (light(s) ? -0.012 : Math.min(-0.078, 1.2 * s.start)), 'glide');
      const B = plot(fig, { box: lowBox, x: [log2(2), 5.12], y: () => [cellar(), roof()], pad: { l: 14, r: 14, t: 26, b: 20 } });
      A.frame({ xAxis: false, yAxis: false, grid: false });
      const ring = (r, px, m) => { const [x, y] = px(0, 0); const k = r * m.sx; return `M${x - k} ${y}a${k} ${k} 0 1 0 ${2 * k} 0a${k} ${k} 0 1 0 ${-2 * k} 0Z`; };
      A.draw((s, { px, m }) => [{ d: ring(body(s) ? 6 : 3, px, m), stroke: 'muted', width: 2, dash: '2 6' }, { d: ring(2, px, m), hue: 'muted', stroke: 'ink', width: 2.5, fill: 'solid' }], { layer: 'fill', quiet: true });
      const upTo = s => { const list = s.track; const goal = s.run * list[list.length - 1][3]; const i = list.findIndex(p => p[3] >= goal); return i < 1 ? 1 : i; };
      const spot = s => { const list = s.track; const i = Math.min(upTo(s), list.length - 1); const goal = s.run * list[list.length - 1][3]; const [p, q] = [list[i - 1], list[i]]; const u = q[3] > p[3] ? clamp((goal - p[3]) / (q[3] - p[3]), 0, 1) : 1; return p.map((v, k) => lerp(v, q[k], u)); };
      /* Newton's orbit from the same start closes on itself. */
      A.draw((s, { px }) => { const k = 1 / (s.L * s.L); const pts = range(181).map(i => PI * (i / 90 - 1)).map(a => [k + (1 / s.r0 - k) * cos(a), a]).filter(([u]) => u > 1 / 90).map(([u, a]) => px(cos(a) / u, sin(a) / u)); return { d: pathOf(pts), stroke: 'muted', width: 2, dash: '7 6' }; }, { layer: 'fill', quiet: true, show: body });
      A.segment(s => [-60, s.b], s => [60, s.b], { stroke: 'muted', width: 2, dash: '7 6', show: light });
      A.draw((s, { px }) => {
        const list = s.track;
        const i = upTo(s);
        const here = spot(s);
        const thin = part => part.filter((_, k) => k % 2 === 0 || k === part.length - 1).map(p => px(p[0], p[1]));
        const done = thin(list.slice(0, i)).concat([px(here[0], here[1])]);
        return [{ d: pathOf(thin(list)), hue: 'cobalt', stroke: 'hue', width: 1.75, opacity: 0.45 }, { d: pathOf(done), hue: 'cobalt', stroke: 'hue', width: 3.25, marks: done.filter((_, k) => k % 6 === 0) }];
      }, { key: true });
      A.point(s => spot(s).slice(0, 2), { hue: 'persimmon', r: 7.5 });
      fig.label(s => { const m = A.map(s); return [m.l + 4, m.b - 4]; }, s => (body(s) ? 'dashed: Newton, dotted: $r = 6$' : 'dashed: straight on, dotted: $r = 3$'), { text: true, size: 'sm', prefer: 'se', r: 0, pin: true, priority: 6, room: s => { const m = A.map(s); return m.r - m.l - 8; } });
      A.knob('b', s => [-0.82 * wide(), s.b], p => abs(p[1]), { axis: 'y', step: 0.1, snap: 0.1, hue: 'cobalt', show: light, name: 'Aim of the light', valueText: s => `${num(s.b, 1)} beside the center, ${s.end === 'captured' ? 'swallowed' : `turned by ${num(s.bend / DEG, 1)} degrees`}` });

      /* Distance is on a scale of doublings, so the inner and outer parts both show. */
      B.frame({ xAxis: false, yAxis: false, grid: false });
      B.segment([1, 0], [5.12, 0], { stroke: 'muted', width: 1.75 });
      edgeNumbers(fig, B, { x: () => [2, 4, 8, 16, 32].map(v => [log2(v), String(v)]) });
      B.draw((s, { X, Y, m }) => ({ d: [2, 3, 4, 5].map(q => `M${X(q)} ${Y(m.y[1])}V${Y(m.y[0])}`).join(''), stroke: 'grid', width: 1.25 }), { layer: 'back', quiet: true });
      B.curve((q, s) => newtonEnergy(pow(2, q), s.L), { hue: 'muted', width: 2, dash: '7 6', show: body });
      B.curve((q, s) => (body(s) ? orbitEnergy(pow(2, q), s.L) : lightBarrier(pow(2, q))), { hue: 'teal', width: 3.5, key: true });
      /* The energy line covers the distances the motion reaches. */
      B.segment(s => [log2(Math.max(2, Math.min(...s.track.map(p => p[2])))), s.start], s => [Math.min(5.12, log2(Math.max(...s.track.map(p => p[2])))), s.start], { hue: 'cobalt', width: 3 });
      B.point(s => [Math.min(5.12, log2(Math.max(2, spot(s)[2]))), s.start], { hue: 'persimmon', r: 7 });
      B.title(s => (body(s) ? 'Energy against distance' : 'Barrier against distance'), { corner: 'ne' });
      B.knob(null, s => [log2(s.r0), s.start], null, { axis: 'x', step: 0.04, hue: 'cobalt', show: body, name: 'Starting distance', valueText: s => `${num(s.r0, 1)}, ${{ bound: 'keeps orbiting', captured: 'falls in', escaped: 'escapes' }[s.end]}`, to: p => ({ r0: clamp(round(10 * pow(2, p[0])) / 10, 3.5, 30) }) });
    }
  }));

})(typeof window !== 'undefined' ? window : globalThis);
