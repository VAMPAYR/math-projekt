/* Brand: the projection mark, its 3D intro, and Lid the companion.
   One cube, one projection. World axes match js/ui/iso_art.js: x right, y toward the viewer's left, z up.
   A yaw of 45 degrees and a pitch of 35.264 degrees turn the cube's outline into a regular hexagon. */
const Brand = (() => {
  'use strict';

  const DEG = Math.PI / 180;
  const ISO = { yaw: 45, pitch: Math.atan(Math.SQRT1_2) / DEG };
  const SCALE = Math.sqrt(1.5);        // makes a projected unit edge one unit long in the isometric pose
  const LIFT = 0.22;                   // how far the lid rises above the body, in edges
  const [LEG, BAR] = [0.31, 0.33];     // stroke widths of the M, measured on the cube's faces
  const reduced = () => {
    if (typeof MotionKit !== 'undefined' && MotionKit.reduced) return MotionKit.reduced();
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  };
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rd = n => { const v = Math.round(n * 100) / 100; return v === 0 ? 0 : v; };

  /* Orthographic projection of a point after turning the cube. */
  function project([x, y, z], yaw, pitch) {
    const [cy, sy, cp, sp] = [Math.cos(yaw * DEG), Math.sin(yaw * DEG), Math.cos(pitch * DEG), Math.sin(pitch * DEG)];
    return [SCALE * (x * cy - y * sy), SCALE * ((x * sy + y * cy) * sp - z * cp)];
  }
  const d = (pts, k = 1) => `M${pts.map(p => `${rd(p[0] * k)} ${rd(p[1] * k)}`).join('L')}Z`;
  const area = pts => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);

  /* ---------- Mark ---------- */
  /* Half of the M is painted on each visible face: one leg and one bar. */
  const HALF = [[0, 1], [0, 0], [1, 0], [1, BAR], [LEG, BAR], [LEG, 1]];
  const onLeft = ([u, v]) => [u - 0.5, 0.5, 0.5 - v];
  const onRight = ([u, v]) => [0.5, u - 0.5, 0.5 - v];
  const SQUARE = [[0, 0], [1, 0], [1, 1], [0, 1]];

  function markShapes(yaw = ISO.yaw, pitch = ISO.pitch, lift = LIFT) {
    const see = pts => pts.map(p => project(p, yaw, pitch));
    const lid = see([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, y]) => [x, y, 0.5 + lift]));
    return {
      left: see(SQUARE.map(onLeft)), right: see(SQUARE.map(onRight)),
      m1: see(HALF.map(onLeft)), m2: see(HALF.map(onRight)), lid
    };
  }
  function markPaths(shapes, k) {
    const open = pts => (Math.abs(area(pts)) > 0.004 ? d(pts, k) : '');
    return `<path class="mark-face" d="${open(shapes.left)}${open(shapes.right)}"/>`
      + `<path class="mark-m" d="${open(shapes.m1)}${open(shapes.m2)}"/><path class="mark-lid" d="${open(shapes.lid)}"/>`;
  }
  const VIEW = '-98 -132 196 242';

  function mark({ size = 40, mono = false, title = '', cls = '' } = {}) {
    const label = title ? `role="img" aria-label="${esc(title)}"` : 'aria-hidden="true" focusable="false"';
    return `<svg class="mark${mono ? ' mark-mono' : ''}${cls ? ` ${cls}` : ''}" viewBox="${VIEW}" width="${rd(size * 196 / 242)}" height="${size}" ${label}>${markPaths(markShapes(), 100)}</svg>`;
  }
  function wordmark({ size = 36, mono = false } = {}) {
    return `<span class="wordmark">${mark({ size, mono })}<span class="wordmark-text">Math Projekt</span></span>`;
  }

  /* The intro is the logo's argument: a square seen face-on turns until its outline is a hexagon, then the lid lifts. */
  function intro(container, { size = 160, onDone } = {}) {
    container.innerHTML = mark({ size, title: 'Math Projekt', cls: 'mark-intro' });
    const svg = container.querySelector('svg');
    const draw = (turn, lift) => { svg.innerHTML = markPaths(markShapes(ISO.yaw * turn, ISO.pitch * turn, LIFT * lift), 100); };
    let frame = 0;
    let stopped = false;
    const finished = new Promise(resolve => {
      const end = () => { draw(1, 1); if (onDone) onDone(); resolve(); };
      if (reduced() || typeof requestAnimationFrame !== 'function') { end(); return; }
      let start = null;
      const ease = t => 1 - (1 - t) ** 4;
      const spring = t => 1 - Math.exp(-6.5 * t) * Math.cos(11 * t);
      const tick = now => {
        if (stopped) { resolve(); return; }
        if (start === null) start = now;
        const t = (now - start) / 1000;
        const turn = ease(Math.max(0, Math.min(1, (t - 0.25) / 1.15)));
        const lift = t < 1.1 ? 0 : spring(t - 1.1);
        draw(turn, lift);
        if (t > 2.1) end(); else frame = requestAnimationFrame(tick);
      };
      draw(0, 0);
      frame = requestAnimationFrame(tick);
    });
    return { finished, destroy() { stopped = true; if (frame) cancelAnimationFrame(frame); container.innerHTML = ''; } };
  }

  /* ============================================================
     LID: the same cube with a face
     ============================================================ */
  const REST = {
    yaw: 24, pitch: 17, roll: 0, hop: 0, squash: 0, lift: 0.05, tilt: 0,
    gx: 0, gy: 0, open: 1, happy: 0, mw: 9, mk: 6, mo: 0, pop: 0, spin: 0
  };
  const POSES = {
    idle: {},
    thinking: { yaw: 31, roll: -7, pitch: 13, gx: 0.75, gy: -0.85, mw: 5, mk: -1, lift: 0.07, tilt: 7 },
    correct: { yaw: 20, pitch: 21, tilt: 66, lift: 0.04, mw: 13, mk: 9, mo: 1, pop: 1, happy: 0 },
    retry: { yaw: 14, roll: 4, pitch: 21, gx: -0.05, gy: 0.12, open: 0.86, mw: 8, mk: 4.5, lift: 0.05 },
    celebrate: { yaw: 24, pitch: 22, tilt: 78, mw: 14, mk: 10, mo: 1, happy: 1, pop: 1 },
    sleep: { yaw: 24, roll: 5, pitch: 14, open: 0, mw: 4, mk: 1.5, lift: 0, gy: 0.4 }
  };
  const BOX = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  const FACES = [[4, 5, 6, 7], [3, 2, 6, 7], [2, 1, 5, 6], [1, 0, 4, 5], [0, 3, 7, 4], [3, 0, 1, 2]];

  /* Front-facing sides of a box whose corners are already projected. */
  function sides(corners, k) {
    return FACES.map(f => f.map(i => corners[i])).map((pts, i) => {
      const a = area(pts);
      return { i, d: d(pts, k), visible: (i === 0 ? a : -a) > 0.0005 };
    });
  }
  function solid(s, kind, dx, rise, hue, turn) {
    const size = 0.17;
    const base = [dx, 0, 0.42 + rise];
    const c = Math.cos(turn);
    const n = Math.sin(turn);
    const at = p => project([base[0] + (p[0] * c - p[1] * n) * size, base[1] + (p[0] * n + p[1] * c) * size, base[2] + p[2] * size], s.yaw, s.pitch);
    if (kind === 'ball') {
      const q = at([0, 0, 0]);
      return `<g data-hue="${hue}"><circle class="s4" cx="${rd(q[0] * 100)}" cy="${rd(q[1] * 100)}" r="${rd(size * 118)}"/><circle class="s7" cx="${rd(q[0] * 100 - 6)}" cy="${rd(q[1] * 100 - 7)}" r="${rd(size * 42)}"/></g>`;
    }
    const v = kind === 'gem' ? [[1.2, 0, 0], [0, 1.2, 0], [-1.2, 0, 0], [0, -1.2, 0], [0, 0, 1.6], [0, 0, -1.6]] : BOX;
    const faces = kind === 'gem'
      ? [0, 1, 2, 3].flatMap(i => [[i, (i + 1) % 4, 4], [(i + 1) % 4, i, 5]])
      : [[4, 5, 6, 7], [2, 3, 7, 6], [1, 2, 6, 5], [0, 1, 5, 4], [3, 0, 4, 7]];
    const html = faces.map(f => {
      const pts = f.map(i => at(v[i]));
      if (area(pts) <= 0.0002) return '';
      const m = f.map(i => v[i]).reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0]);
      const lx = m[0] * c - m[1] * n;
      const tone = m[2] > 0 && kind !== 'gem' ? 8 : Math.max(0, Math.min(8, Math.round(4 - 1.6 * lx + (kind === 'gem' ? m[2] : 0))));
      return `<path class="s${tone}" d="${d(pts, 100)}"/>`;
    }).join('');
    return `<g data-hue="${hue}">${html}</g>`;
  }

  /* Pure drawing: a pose state in, SVG markup out. */
  function figure(s, solids = 1) {
    const k = 100;
    const see = p => project(p, s.yaw, s.pitch);
    const body = sides(BOX.map(p => see(p.map(v => v / 2))), k);
    const rim = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
    const hole = rim.map(([x, y]) => see([x * 0.84, y * 0.84, 0.5]));
    /* The lid turns about its back edge, then lifts. */
    const [w, t] = [0.53, 0.15];
    const a = s.tilt * DEG;
    const cover = BOX.map(([x, y, z]) => {
      const [ry, rz] = [(y + 1) * w, (z + 1) / 2 * t];
      return see([x * w, -w + ry * Math.cos(a) - rz * Math.sin(a), 0.5 + s.lift + ry * Math.sin(a) + rz * Math.cos(a)]);
    });
    const lid = sides(cover, k);
    const tone = { 0: 'lid-top', 1: 'lid-left', 2: 'lid-right', 3: 'lid-left', 4: 'lid-right', 5: 'lid-under' };

    /* The face is drawn flat and mapped onto the front plane. */
    const [cy, sy, cp, sp] = [Math.cos(s.yaw * DEG), Math.sin(s.yaw * DEG), Math.cos(s.pitch * DEG), Math.sin(s.pitch * DEG)];
    const m = [SCALE * cy, SCALE * sy * sp, 0, SCALE * cp, -50 * SCALE * sy, 50 * SCALE * cy * sp].map(rd);
    const eye = side => {
      const x = side * 17 + s.gx * 7;
      const y = -5 + s.gy * 6;
      if (s.happy > 0.5) return `<path class="lid-lash" d="M${rd(x - 8)} ${rd(y + 4)}Q${rd(x)} ${rd(y - 11)} ${rd(x + 8)} ${rd(y + 4)}"/>`;
      if (s.open < 0.16) return `<path class="lid-lash" d="M${rd(x - 8)} ${rd(y + 2)}Q${rd(x)} ${rd(y + 8)} ${rd(x + 8)} ${rd(y + 2)}"/>`;
      const ry = 12.5 * Math.min(1.08, s.open);
      const pr = Math.min(6.4, ry * 0.86);
      return `<ellipse class="lid-eye" cx="${rd(x)}" cy="${rd(y)}" rx="9.6" ry="${rd(ry)}"/>`
        + `<circle class="lid-pupil" cx="${rd(x + s.gx * 3)}" cy="${rd(y + s.gy * 4 * s.open)}" r="${rd(pr)}"/>`
        + `<circle class="lid-eye" cx="${rd(x + s.gx * 3 - 2.2)}" cy="${rd(y + s.gy * 4 * s.open - 2.6)}" r="${rd(pr * 0.3)}"/>`;
    };
    const [mx, my] = [s.gx * 6, 19 + s.gy * 4];
    const mouth = s.mo > 0.15
      ? `<path class="lid-mouth-open" d="M${rd(mx - s.mw)} ${rd(my - 1)}Q${rd(mx)} ${rd(my + 2)} ${rd(mx + s.mw)} ${rd(my - 1)}Q${rd(mx + s.mw * 0.7)} ${rd(my + (s.mk + 4) * s.mo)} ${rd(mx)} ${rd(my + (s.mk + 4) * s.mo)}Q${rd(mx - s.mw * 0.7)} ${rd(my + (s.mk + 4) * s.mo)} ${rd(mx - s.mw)} ${rd(my - 1)}Z"/>`
      : `<path class="lid-lash" d="M${rd(mx - s.mw)} ${rd(my)}Q${rd(mx)} ${rd(my + s.mk)} ${rd(mx + s.mw)} ${rd(my)}"/>`;

    const pops = s.pop > 0.02
      ? [['cube', 0, 1, 'cobalt'], ['ball', -0.3, 0.78, 'persimmon'], ['gem', 0.32, 0.86, 'iris']].slice(0, solids)
        .map(([kind, dx, h, hue], i) => solid(s, kind, dx * s.pop, s.pop * h * 0.92, hue, s.spin + i)).join('')
      : '';
    const lidHtml = `<g>${lid.filter(f => f.visible).map(f => `<path class="${tone[f.i]}" d="${f.d}"/>`).join('')}</g>`;
    const base = `translate(0 ${rd(66 - s.hop)}) rotate(${rd(s.roll)}) scale(${rd(1 + s.squash * 0.5)} ${rd(1 - s.squash)}) translate(0 -66)`;
    const away = Math.min(1, Math.max(0, s.hop) / 60);
    return `<ellipse class="lid-shadow" cx="0" cy="72" rx="${rd(70 - 22 * away)}" ry="${rd(13 - 5 * away)}"/>`
      + `<g transform="${base}">`
      + (s.tilt > 88 ? lidHtml : '')
      + `<path class="lid-side" d="${body[0].d}"/><path class="lid-inside" d="${d(hole, k)}"/>`
      + (s.tilt > 25 && s.tilt <= 88 ? lidHtml : '')
      + pops
      + `<path class="lid-front" d="${body[1].d}"/>${body[2].visible ? `<path class="lid-side" d="${body[2].d}"/>` : ''}${body[4].visible ? `<path class="lid-side" d="${body[4].d}"/>` : ''}`
      + `<g transform="matrix(${m.join(' ')})">${eye(-1)}${eye(1)}${mouth}</g>`
      + (s.tilt <= 25 ? lidHtml : '')
      + '</g>';
  }
  const LID_VIEW = '-104 -178 208 268';
  function lidSvg(pose = 'idle', { size = 96, title = '' } = {}) {
    const s = { ...REST, ...(POSES[pose] || {}) };
    const label = title ? `role="img" aria-label="${esc(title)}"` : 'aria-hidden="true" focusable="false"';
    return `<svg class="iso lid is-${pose}" viewBox="${LID_VIEW}" width="${rd(size * 208 / 268)}" height="${size}" ${label}>${figure(s, pose === 'celebrate' ? 3 : 1)}</svg>`;
  }

  function companion(container, { pose = 'idle', size = 120, follow = true } = {}) {
    const host = document.createElement('div');
    host.className = 'lid-host';
    host.innerHTML = `${lidSvg(pose, { size })}<p class="lid-say" role="status" hidden></p>`;
    container.appendChild(host);
    const svg = host.querySelector('svg');
    const bubble = host.querySelector('.lid-say');

    const now = { ...REST, ...(POSES[pose] || {}) };
    const goal = { ...now };
    const speed = Object.fromEntries(Object.keys(now).map(key => [key, 0]));
    const timers = new Set();
    const spring = { gx: [260, 26], gy: [260, 26], open: [900, 52], tilt: [190, 15], lift: [260, 15], hop: [240, 17], squash: [320, 16], pop: [120, 13], happy: [900, 60], default: [150, 17] };
    let name = pose;
    let solids = pose === 'celebrate' ? 3 : 1;
    let look = null;
    let frame = 0;
    let last = 0;
    let alive = true;

    const paint = () => { svg.innerHTML = figure(now, solids); };
    const later = (ms, fn) => {
      const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms);
      timers.add(id);
    };
    function step(time) {
      frame = 0;
      if (!alive) return;
      const dt = Math.min(0.034, last ? (time - last) / 1000 : 0.016);
      last = time;
      let moving = false;
      for (const key of Object.keys(now)) {
        const [stiff, damp] = spring[key] || spring.default;
        for (let i = 0; i < 2; i++) {
          speed[key] += (stiff * (goal[key] - now[key]) - damp * speed[key]) * dt / 2;
          now[key] += speed[key] * dt / 2;
        }
        const unit = Math.abs(goal[key]) > 4 || Math.abs(now[key]) > 4 ? 0.05 : 0.003;
        if (Math.abs(goal[key] - now[key]) > unit || Math.abs(speed[key]) > unit * 6) moving = true;
        else { now[key] = goal[key]; speed[key] = 0; }
      }
      paint();
      if (moving) frame = requestAnimationFrame(step); else last = 0;
    }
    function run() {
      if (reduced()) { Object.assign(now, goal); paint(); return; }
      if (!frame) { last = 0; frame = requestAnimationFrame(step); }
    }
    function aim() {
      Object.assign(goal, REST, POSES[name]);
      if (look && name !== 'sleep' && name !== 'thinking') {
        goal.gx = look[0];
        goal.gy = look[1];
        goal.yaw += look[0] * 13;
        goal.pitch = Math.max(9, goal.pitch - look[1] * 6);
      }
    }
    function blink() {
      later(2600 + Math.random() * 3600, () => {
        if (!reduced() && now.open > 0.5 && name !== 'celebrate') {
          goal.open = 0.05;
          run();
          later(110, () => { goal.open = (POSES[name].open === undefined ? 1 : POSES[name].open); run(); });
        }
        blink();
      });
    }
    const hop = v => { speed.hop += v; speed.squash -= v / 900; run(); };

    function setPose(next) {
      if (!alive || !POSES[next]) return;
      timers.forEach(clearTimeout);
      timers.clear();
      name = next;
      svg.setAttribute('class', `iso lid is-${next}`);
      solids = next === 'celebrate' ? 3 : 1;
      aim();
      if (reduced()) { run(); return; }
      if (next === 'correct') {
        goal.tilt = 0;
        goal.pop = 0;
        goal.squash = 0.12;
        run();
        later(110, () => { aim(); goal.spin = now.spin + 2.4; hop(560); });
        later(1900, () => { goal.pop = 0; goal.tilt = 0; goal.mo = 0; run(); });
      } else if (next === 'celebrate') {
        goal.spin = now.spin + 5;
        [0, 420, 840].forEach((ms, i) => later(ms, () => hop(620 - i * 130)));
        later(3200, () => { goal.pop = 0; goal.tilt = 0; goal.happy = 0; goal.mo = 0; run(); });
      } else if (next === 'retry') {
        speed.pitch += 60;            // one slow nod
      }
      run();
      blink();
    }
    function lookAt(x, y) {
      const box = svg.getBoundingClientRect();
      const [dx, dy] = [x - (box.left + box.width / 2), y - (box.top + box.height * 0.6)];
      const far = Math.max(220, Math.hypot(dx, dy));
      look = [dx / far, dy / far];
      aim();
      if (name === 'correct' || name === 'celebrate') return;
      run();
    }
    const onMove = e => { if (e.pointerType !== 'touch') lookAt(e.clientX, e.clientY); };
    if (follow && typeof window !== 'undefined' && window.addEventListener) window.addEventListener('pointermove', onMove, { passive: true });
    if (pose === 'correct' || pose === 'celebrate') setPose(pose); else { paint(); blink(); }

    return {
      el: host,
      setPose,
      lookAt,
      say(text) { bubble.textContent = text || ''; bubble.hidden = !text; },
      destroy() {
        alive = false;
        timers.forEach(clearTimeout);
        if (frame) cancelAnimationFrame(frame);
        if (typeof window !== 'undefined' && window.removeEventListener) window.removeEventListener('pointermove', onMove);
        host.remove();
      }
    };
  }

  /* Icons live in the sprite at the top of index.html. */
  const icon = (id, cls = '') => `<svg class="icon${cls ? ` ${cls}` : ''}" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;

  return { mark, wordmark, intro, companion, lidSvg, icon, project, markShapes, ISO, poses: Object.keys(POSES) };
})();
if (typeof window !== 'undefined') window.Brand = Brand;
