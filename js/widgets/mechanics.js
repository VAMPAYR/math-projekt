/* 2D widgets for classical mechanics: see docs/widget-sdk.md.
   MechMath holds the physics as pure functions in SI units, unless a comment names others.
   Every figure uses the same colors: the body is cobalt, kinetic energy and velocity persimmon,
   potential energy teal, forces iris, and energy lost as heat rose. */
(function (root) {
  'use strict';

  const { PI, abs, sin, cos, tan, sinh, cosh, exp, sqrt, cbrt, hypot, floor, ceil, round, pow, atan, atan2, acos, min, max, sign } = Math;
  const TAU = 2 * PI;
  const DEG = PI / 180;
  const G = 9.81;
  const clamp = (v, lo, hi) => min(hi, max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = n => Array.from({ length: n }, (_, i) => i);

  /* ---------- General numerics ---------- */
  function simpson(f, a, b, n = 400) {
    const m = n + (n % 2);
    const h = (b - a) / m;
    let sum = f(a) + f(b);
    for (let i = 1; i < m; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
    return sum * h / 3;
  }
  function bisect(f, a, b, steps = 60) {
    let fa = f(a);
    for (let i = 0; i < steps; i++) {
      const m = (a + b) / 2;
      const fm = f(m);
      if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m;
    }
    return (a + b) / 2;
  }
  /* The place of the largest value of a function with one peak. */
  function peakOf(f, a, b, steps = 50) {
    const g = (sqrt(5) - 1) / 2;
    for (let i = 0; i < steps; i++) {
      const p = b - g * (b - a);
      const q = a + g * (b - a);
      if (f(p) > f(q)) b = q; else a = p;
    }
    return (a + b) / 2;
  }
  /* One classical Runge-Kutta step for y' = f(t, y). Used where a force depends on velocity. */
  function rk4(f, t, y, h) {
    const move = (k, c) => y.map((v, i) => v + c * k[i]);
    const k1 = f(t, y);
    const k2 = f(t + h / 2, move(k1, h / 2));
    const k3 = f(t + h / 2, move(k2, h / 2));
    const k4 = f(t + h, move(k3, h));
    return y.map((v, i) => v + h * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6);
  }
  /* One fourth-order symplectic step for q'' = acc(q): three position-Verlet steps of chosen lengths.
     Its energy error stays bounded, so a long run neither gains nor loses energy. */
  const Y1 = 1 / (2 - cbrt(2));
  const YOSHIDA = [Y1, 1 - 2 * Y1, Y1];
  function symplectic(acc, q, v, h) {
    for (let i = 0; i < 3; i++) {
      const k = YOSHIDA[i] * h;
      const half = q + v * k / 2;
      v += acc(half) * k;
      q = half + v * k / 2;
    }
    return [q, v];
  }
  /* A motion stored at equal times, and its state at any time between two of them. */
  function readAt(run, t) {
    const last = run.rows.length - 1;
    if (last < 1) return run.rows[0].slice();
    const q = clamp(t / run.h, 0, last);
    const i = min(floor(q), last - 1);
    return run.rows[i].map((v, k) => lerp(v, run.rows[i + 1][k], q - i));
  }
  /* Keeps the latest results, so a motion is computed when a setting changes and not in every frame. */
  function memo(make, size = 16) {
    const store = new Map();
    return (...args) => {
      const key = args.join('|');
      const hit = store.has(key);
      const value = hit ? store.get(key) : make(...args);
      store.delete(key);
      store.set(key, value);
      if (store.size > size) store.delete(store.keys().next().value);
      return value;
    };
  }

  /* ---------- A body in a potential, mass 1 kg ---------- */
  const WELLS = {
    spring: { label: 'One valley', say: 'one valley, the potential of a spring', U: x => 2 * x * x, F: x => -4 * x, x: [-2.15, 2.15], y: [-1, 8.4], ride: [-1.95, 1.95], still: [0], step: [1, 2] },
    double: { label: 'Two valleys', say: 'two valleys with a barrier of 3 joules between them', U: x => 3 * pow(x * x - 1, 2), F: x => -12 * x * (x * x - 1), x: [-2.15, 2.15], y: [-1, 8.4], ride: [-1.58, 1.58], still: [-1, 0, 1], step: [1, 2] },
    pair: { label: 'Way out', say: 'a valley that levels off at zero on the right', U: x => { const z = exp(-1.2 * (x - 1.2)); return 5 * (z * z - 2 * z); }, F: x => { const z = exp(-1.2 * (x - 1.2)); return 12 * (z * z - z); }, x: [-0.2, 6.2], y: [-5.9, 3.5], ride: [0.62, 5.6], still: [1.2], step: [1, 2] }
  };
  const BARRIER = 3;
  /* Where a body with energy E, now at x, has to turn around. An open side gives an infinite value. */
  function turningPoints(U, E, x, lo = -40, hi = 40) {
    const side = dir => {
      const step = 0.01 * dir;
      if (U(x) >= E - 1e-12 && U(x + step) > E) return x;
      for (let q = x; q > lo && q < hi; q += step) if (U(q + step) > E) return bisect(p => U(p) - E, q, q + step);
      return dir * Infinity;
    };
    return [side(-1), side(1)];
  }
  const WELL_TIME = 10;
  const wellRun = memo((shape, x, v) => {
    const h = 0.005;
    const rows = [[x, v]];
    for (let i = 0; i < WELL_TIME / h; i++) { [x, v] = symplectic(WELLS[shape].F, x, v, h); rows.push([x, v]); }
    return { h, rows };
  });

  /* ---------- A block on a slope ---------- */
  /* Forces along the slope are positive downhill, except friction and the pull, which are positive uphill. */
  function blockForces({ angle, mass, mus, muk, pull }) {
    const weight = mass * G;
    const normal = weight * cos(angle * DEG);
    const along = weight * sin(angle * DEG);
    const need = along - pull;
    const limit = mus * normal;
    const slips = abs(need) > limit + 1e-9;
    const friction = slips ? sign(need) * muk * normal : need;
    return { weight, normal, along, need, limit, slips, friction, net: need - friction, acc: (need - friction) / mass };
  }

  /* ---------- A ball in the air ---------- */
  /* Air drag grows with the square of the speed. A falling ball levels off at 12 m/s. */
  const LIGHT = G / 144;
  const flight = memo((v, angle, air) => {
    const k = air ? LIGHT : 0;
    const f = (t, [, , vx, vy]) => { const c = k * hypot(vx, vy); return [vx, vy, -c * vx, -G - c * vy]; };
    const h = 0.005;
    let y = [0, 0, v * cos(angle * DEG), v * sin(angle * DEG)];
    const rows = [y];
    for (let i = 0; i < 2000; i++) { y = rk4(f, 0, y, h); rows.push(y); if (y[1] <= 0) break; }
    const [p, q] = rows.slice(-2);
    const share = q[1] < 0 ? p[1] / (p[1] - q[1]) : 1;
    return { h, rows, time: h * (rows.length - 2 + share), range: lerp(p[0], q[0], share), top: max(...rows.map(r => r[1])) };
  }, 200);
  const bestAngle = memo((v, air) => peakOf(a => flight(v, a, air).range, 10, 80, 24), 60);
  /* The launch angle that lands at a distance, below or above the best angle. NaN when it is out of reach. */
  function aim(target, v, air, high) {
    const best = bestAngle(v, air);
    if (flight(v, best, air).range < target) return NaN;
    return bisect(a => flight(v, a, air).range - target, best, high ? 90 : 0, 30);
  }

  /* ---------- Work under a force graph: straight pieces between values at 0, 1, 2, 3, 4 m ---------- */
  const TRACK = 4;
  const CART = 2;
  const forceAt = (f, x) => { const i = clamp(floor(x), 0, TRACK - 1); return lerp(f[i], f[i + 1], clamp(x - i, 0, 1)); };
  function workTo(f, x) {
    let sum = 0;
    for (let i = 0; i < TRACK; i++) {
      const w = clamp(x - i, 0, 1);
      sum += w * (f[i] + lerp(f[i], f[i + 1], w)) / 2;
    }
    return sum;
  }
  /* The farthest place the cart reaches. It turns back where its kinetic energy is used up. */
  function reachOf(f, k0) {
    for (let i = 0; i < 400; i++) {
      const [a, b] = [i / 100, (i + 1) / 100];
      if (k0 + workTo(f, b) < -1e-9) return k0 + workTo(f, a) > 1e-9 ? bisect(x => k0 + workTo(f, x), a, b) : a;
    }
    return TRACK;
  }
  const cartRun = memo((f, v0) => {
    const list = f.split(',').map(Number);
    const h = 0.01;
    let [x, v] = [0, v0];
    const rows = [[x, v]];
    for (let i = 0; i < 1200; i++) {
      [x, v] = symplectic(q => forceAt(list, q) / CART, x, v, h);
      rows.push([clamp(x, 0, TRACK), v]);
      if (x >= TRACK || (x <= 0 && v <= 0)) break;
    }
    return { h, rows, time: h * (rows.length - 1) };
  });

  /* ---------- A pendulum of length 1 m whose string may catch on a peg below the pivot ---------- */
  /* The bob is released at rest at the angle -amp. After it passes the bottom it swings on what is left of the string. */
  const SWING_TIME = 8;
  const swingRun = memo((amp, peg) => {
    const h = 0.004;
    let [q, v, long] = [-amp * DEG, 0, true];
    const len = () => (long ? 1 : 1 - peg);
    const step = (a, b, k) => symplectic(p => -G / len() * sin(p), a, b, k);
    const rows = [[q, v, 1]];
    for (let i = 0; i < SWING_TIME / h; i++) {
      let [a, b] = step(q, v, h);
      if (peg > 0 && (long ? a > 0 : a < 0)) {
        /* The speed of the bob stays the same while the string catches or lets go, so its angular speed jumps. */
        const part = bisect(k => step(q, v, k)[0], 0, h, 40);
        const mid = step(q, v, part);
        const before = len();
        long = !long;
        [a, b] = step(0, mid[1] * before / len(), h - part);
      }
      [q, v] = [a, b];
      rows.push([q, v, len()]);
    }
    return { h, rows };
  });
  function swingAt(amp, peg, t) {
    const run = swingRun(amp, peg);
    const i = clamp(round(t / run.h), 0, run.rows.length - 1);
    const [q, v, len] = run.rows[i];
    const speed = v * len;
    const height = q > 0 ? (1 - peg === 0 ? 0 : (1 - peg) * (1 - cos(q))) : 1 - cos(q);
    /* Tension in units of the weight. */
    return { q, len, speed, height, pull: cos(q) + speed * speed / (G * len) };
  }

  /* ---------- A pushed mass on a spring with a damper: 1 kg, 4 N/m, push of 1 N ---------- */
  const STIFF = 4;
  const PUSH_TIME = 30;
  /* Rows hold position, velocity, work done by the push, and heat made in the damper. */
  const pushedRun = memo((w, c) => {
    const h = 0.01;
    const f = (t, [x, v]) => { const F = cos(w * t); return [v, F - c * v - STIFF * x, F * v, c * v * v]; };
    let y = [0, 0, 0, 0];
    const rows = [y];
    for (let i = 0; i < PUSH_TIME / h; i++) { y = rk4(f, i * h, y, h); rows.push(y); }
    return { h, rows };
  });
  /* Mean power that the push delivers after the start-up motion has faded, in watts. */
  const meanPower = (w, c) => c * w * w / (2 * (pow(STIFF - w * w, 2) + c * c * w * w));
  const steadyPush = (w, c) => ({ amp: 1 / hypot(STIFF - w * w, c * w), lag: atan2(c * w, STIFF - w * w) });

  /* ---------- Two pendulums joined by a spring, small swings, bobs of 1 kg ---------- */
  /* The first string is 1 m long. x1'' = -g x1 - k (x1 - x2) and x2'' = -(g / len) x2 - k (x2 - x1). */
  const pairModes = memo((len, k) => {
    const [a, d] = [G + k, G / len + k];
    const mean = (a + d) / 2;
    const gap = hypot((a - d) / 2, k);
    const turn = atan2(-2 * k, a - d) / 2;
    return { fast: sqrt(mean + gap), slow: sqrt(mean - gap), axis: [cos(turn), sin(turn)] };
  });
  /* Places in meters, velocities, and energies in joules at time t after both bobs are let go at x1 = a and x2 = b. */
  function pairAt(a, b, len, k, t) {
    const { fast, slow, axis: [c, s] } = pairModes(len, k);
    const p = a * c + b * s;
    const q = b * c - a * s;
    const [P, Q] = [p * cos(fast * t), q * cos(slow * t)];
    const [dP, dQ] = [-p * fast * sin(fast * t), -q * slow * sin(slow * t)];
    const x1 = c * P - s * Q;
    const x2 = s * P + c * Q;
    const v1 = c * dP - s * dQ;
    const v2 = s * dP + c * dQ;
    return { x1, x2, v1, v2, e1: (v1 * v1 + G * x1 * x1) / 2, e2: (v2 * v2 + G / len * x2 * x2) / 2, es: k * (x1 - x2) * (x1 - x2) / 2 };
  }
  const PAIR_TIME = 24;
  /* The largest shares of the energy that the second bob and the spring ever hold, and the time of the first. */
  const pairPeaks = memo((a, b, len, k) => {
    let [most, when, strain] = [0, 0, 0];
    for (let i = 0; i <= 2400; i++) {
      const t = PAIR_TIME * i / 2400;
      const { e1, e2, es } = pairAt(a, b, len, k, t);
      const all = e1 + e2 + es || 1;
      if (e2 / all > most + 1e-9) { most = e2 / all; when = t; }
      strain = max(strain, es / all);
    }
    return { most, when, strain };
  });

  /* ---------- The action of a bent path, mass 1 kg ---------- */
  /* The true path plus a sin(pi t / T) + b sin(2 pi t / T), so the ends stay fixed. */
  const RATE = 2;
  const FALLS = {
    throw: { label: 'Thrown ball', pull: () => -G, U: y => G * y, path: (t, T) => G * t * (T - t) / 2, speed: (t, T) => G * (T / 2 - t), rate: 0 },
    spring: { label: 'Ball on a spring', pull: y => -RATE * RATE * y, U: y => RATE * RATE * y * y / 2, path: t => cos(RATE * t), speed: t => -RATE * sin(RATE * t), rate: RATE }
  };
  const bent = (mode, a, b, T, t) => FALLS[mode].path(t, T) + a * sin(PI * t / T) + b * sin(TAU * t / T);
  const bentSpeed = (mode, a, b, T, t) => FALLS[mode].speed(t, T) + a * PI / T * cos(PI * t / T) + b * TAU / T * cos(TAU * t / T);
  const lagrangian = (mode, a, b, T, t) => pow(bentSpeed(mode, a, b, T, t), 2) / 2 - FALLS[mode].U(bent(mode, a, b, T, t));
  const action = (mode, a, b, T) => simpson(t => lagrangian(mode, a, b, T, t), 0, T, 200);
  /* Both laws are quadratic, so the action above its value on the true path is A a^2 + B b^2. */
  const bowl = (mode, T) => [1, 2].map(n => T / 4 * (pow(n * PI / T, 2) - pow(FALLS[mode].rate, 2)));

  /* ---------- Orbits around the Sun: AU and years inside, km/s and MJ/kg outside ---------- */
  const GM = 4 * PI * PI;
  const KMS = 4.740470;
  const SUN = GM * KMS * KMS;
  const stumpff = z => {
    if (z > 1e-3) { const q = sqrt(z); return [(1 - cos(q)) / z, (q - sin(q)) / (q * z)]; }
    if (z < -1e-3) { const q = sqrt(-z); return [(cosh(q) - 1) / -z, (sinh(q) - q) / (q * -z)]; }
    return [1 / 2 - z / 24 + z * z / 720, 1 / 6 - z / 120 + z * z / 5040];
  };
  /* The orbit that leaves (1, 0) with a velocity in km/s. `at(w)` gives time, place, and velocity for the universal anomaly w,
     which covers ellipses, parabolas, and hyperbolas with one formula. */
  const orbit = memo((vx, vy) => {
    const v = [vx / KMS, vy / KMS];
    const mu = sqrt(GM);
    const energy = (v[0] * v[0] + v[1] * v[1]) / 2 - GM;
    const spin = v[1];
    const alpha = -2 * energy / GM;
    const e = sqrt(max(0, 1 + 2 * energy * spin * spin / (GM * GM)));
    const time = w => { const [c, s] = stumpff(alpha * w * w); return (v[0] / mu * w * w * c + (1 - alpha) * w * w * w * s + w) / mu; };
    function at(w) {
      const [c, s] = stumpff(alpha * w * w);
      const t = time(w);
      const f = 1 - w * w * c;
      const g = t - w * w * w * s / mu;
      const x = f + g * v[0];
      const y = g * v[1];
      const r = hypot(x, y);
      const df = mu / r * w * (alpha * w * w * s - 1);
      const dg = 1 - w * w * c / r;
      return { t, x, y, r, vx: (df + dg * v[0]) * KMS, vy: dg * v[1] * KMS };
    }
    const bound = energy < -1e-9;
    const period = bound ? TAU / mu * pow(alpha, -1.5) : Infinity;
    /* Time grows steadily with w, so halving always finds the moment asked for. */
    function when(t) {
      if (t <= 0) return 0;
      let hi = 1;
      while (time(hi) < t) hi *= 2;
      return bisect(w => time(w) - t, 0, hi, 60);
    }
    const near = spin * spin / (GM * (1 + e));
    return { energy: energy * KMS * KMS, spin, e, bound, period, near, far: bound ? spin * spin / (GM * (1 - e)) : Infinity, at, when, span: bound ? period : time(bisect(w => at(w).r - 4.2, 0.02, 12, 60)) };
  }, 40);

  /* ---------- Distance from a center as motion in one dimension ---------- */
  /* `spin` is the angular momentum as a multiple of a reference value. `far` is the energy step that extra = 1 stands for. */
  const PUCK = { m: 0.5, M: 0.5 };
  const PUCK_L = sqrt(PUCK.m * PUCK.M * G * pow(0.5, 3));
  const CENTERS = {
    planet: {
      label: 'Planet', unit: 'MJ/kg', long: 'megajoules per kilogram', dist: 'AU', time: 'years', digits: 0, r: [0, 3.2], y: [-760, 430], step: [1, 200], span: 3,
      pull: r => -SUN / r, spinning: (r, k) => SUN * k * k / (2 * r * r), home: k => k * k, far: k => 1.25 * SUN / (2 * k * k),
      acc: (r, k) => GM * (k * k / (r * r * r) - 1 / (r * r)), turn: k => 2 * PI * k, inertia: KMS * KMS
    },
    string: {
      label: 'Puck on a string', unit: 'J', long: 'joules', dist: 'm', time: 'seconds', digits: 2, r: [0, 1.32], y: [-2, 9.6], step: [0.5, 2], span: 7,
      pull: r => PUCK.M * G * r, spinning: (r, k) => pow(k * PUCK_L, 2) / (2 * PUCK.m * r * r), home: k => 0.5 * pow(k, 2 / 3), far: k => 1.5 * PUCK.M * G * 0.5 * pow(k, 2 / 3),
      acc: (r, k) => (pow(k * PUCK_L, 2) / (PUCK.m * r * r * r) - PUCK.M * G) / (PUCK.m + PUCK.M), turn: k => k * PUCK_L / PUCK.m, inertia: PUCK.m + PUCK.M
    }
  };
  const effective = (kind, r, k) => CENTERS[kind].pull(r) + CENTERS[kind].spinning(r, k);
  /* Nearest and farthest distance at an energy above the lowest one. */
  const between = memo((kind, k, extra) => {
    const c = CENTERS[kind];
    const home = c.home(k);
    const E = effective(kind, home, k) + extra * c.far(k);
    if (extra <= 0) return { E, near: home, far: home };
    const f = r => effective(kind, r, k) - E;
    const near = bisect(f, 0.02 * home, home, 70);
    if (kind === 'planet' && E >= 0) return { E, near, far: Infinity };
    let hi = 2 * home;
    while (f(hi) < 0) hi *= 2;
    return { E, near, far: bisect(f, home, hi, 70) };
  }, 60);
  /* Rows hold distance, its rate of change, and the angle turned. The motion starts at the nearest point. */
  const radialRun = memo((kind, k, extra) => {
    const c = CENTERS[kind];
    const n = 6000;
    const h = c.span / n;
    const turn = c.turn(k);
    const f = (t, [r, v]) => [v, c.acc(r, k), turn / (r * r)];
    let y = [between(kind, k, extra).near, 0, 0];
    const rows = [y];
    for (let i = 0; i < n; i++) { y = rk4(f, 0, y, h); if ((i + 1) % 5 === 0) rows.push(y); }
    return { h: 5 * h, rows };
  });

  /* ---------- A puck without friction above a turntable ---------- */
  const DISK = 2;
  const SPOT = 1.6;
  const turnBy = ([x, y], a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
  /* Place, velocity, and the two apparent accelerations as someone riding the table measures them. */
  function riding(w, u, v, t) {
    const ground = [-SPOT + u * t, v * t];
    const place = turnBy(ground, -w * t);
    const speed = turnBy([u + w * ground[1], v - w * ground[0]], -w * t);
    return { ground, place, speed, coriolis: [2 * w * speed[1], -2 * w * speed[0]], outward: [w * w * place[0], w * w * place[1]] };
  }
  /* The time until the puck slides off the table, at most 8 seconds. */
  function slideTime(u, v) {
    const a = u * u + v * v;
    if (a < 1e-9) return 8;
    const b = -SPOT * u;
    return min(8, (-b + sqrt(b * b - a * (SPOT * SPOT - DISK * DISK))) / a);
  }
  /* The smallest distance to the catcher, who rides at the opposite point of the table. */
  const nearCatch = memo((w, u, v) => {
    const T = slideTime(u, v);
    let best = Infinity;
    for (let i = 0; i <= 600; i++) { const p = riding(w, u, v, T * i / 600).place; best = min(best, hypot(p[0] - SPOT, p[1])); }
    return best;
  });
  /* A throw at a given speed that meets the catcher. */
  function leadThrow(w, speed) {
    const T = bisect(t => 2 * SPOT * cos(w * t / 2) - speed * t, 0, abs(w) > 1e-9 ? min(8, PI / abs(w)) : 8);
    const goal = [SPOT * cos(w * T), SPOT * sin(w * T)];
    return [(goal[0] + SPOT) / T, goal[1] / T];
  }

  /* ---------- Two carts on one line ---------- */
  /* Velocities after a collision that keeps momentum and returns the share e of the closing speed. */
  function collide(m1, m2, u1, u2, e) {
    const V = (m1 * u1 + m2 * u2) / (m1 + m2);
    const w = e * (u1 - u2) / (m1 + m2);
    return { V, v1: V - m2 * w, v2: V + m1 * w };
  }

  /* ---------- Rolling ---------- */
  /* Moment of inertia divided by m R^2. The block slides without friction, so nothing in it turns. */
  const ROLLERS = { block: { beta: 0, label: 'block' }, ball: { beta: 0.4, label: 'ball' }, disk: { beta: 0.5, label: 'disk' }, ring: { beta: 1, label: 'ring' } };
  const RAMP = { long: 3, angle: 15 };
  const rampAcc = beta => G * sin(RAMP.angle * DEG) / (1 + beta);
  const rampTime = beta => sqrt(2 * RAMP.long / rampAcc(beta));
  const WHEEL = 0.3;
  const TURNS = 1.5;
  /* A mark on the rim of a wheel whose hub moves at 1 m/s. `spin` is the rim speed divided by the hub speed. */
  function rimMark(spin, travel) {
    const a = spin * travel / WHEEL;
    return { a, x: travel - WHEEL * sin(a), y: WHEEL * (1 - cos(a)), vx: 1 - spin * cos(a), vy: spin * sin(a) };
  }

  /* ---------- A crowd of pendulums as a patch of states ---------- */
  const FLOW = { time: 4, corners: 200, most: 2400, h: 0.02, wide: 0.6, high: 1.4 };
  const shoelace = list => list.reduce((sum, p, i) => { const q = list[(i + 1) % list.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  /* One RK4 step of a'' = -G sin a - drag a' for a point [a, w, ...rest]. */
  function swingStep(p, h, drag) {
    const [a, w] = p;
    const f = (x, v) => -G * sin(x) - drag * v;
    const k1 = f(a, w);
    const w2 = w + h * k1 / 2;
    const k2 = f(a + h * w / 2, w2);
    const w3 = w + h * k2 / 2;
    const k3 = f(a + h * w2 / 2, w3);
    const w4 = w + h * k3;
    const k4 = f(a + h * w3, w4);
    return [a + h * (w + 2 * w2 + 2 * w3 + w4) / 6, w + h * (k1 + 2 * k2 + 2 * k3 + k4) / 6, p[2]];
  }
  /* The outline of the patch at any time. Flow stretches the outline most near the upright position, so new points
     join wherever two neighbors drift apart. Each one runs from its own start, which keeps the outline exact. */
  const flowRun = memo((cx, cy, drag) => {
    const { h, corners } = FLOW;
    const begin = u => [cx + FLOW.wide * cos(TAU * u), cy + FLOW.high * sin(TAU * u), u];
    const far = (p, q) => hypot(p[0] - q[0], (p[1] - q[1]) / 2) > 0.12;
    const rows = [range(corners).map(i => begin(i / corners))];
    function grow() {
      const n = rows.length;
      const next = rows[n - 1].map(p => swingStep(p, h, drag));
      const out = [];
      next.forEach((p, i) => {
        const last = i === next.length - 1;
        const q = last ? next[0] : next[i + 1];
        out.push(p);
        const end = last ? 1 : q[2];
        if (!far(p, q) || end - p[2] < 1e-13 || next.length + out.length - i > FLOW.most) return;
        let fresh = begin((p[2] + end) / 2);
        for (let k = 0; k < n; k++) fresh = swingStep(fresh, h, drag);
        out.push(fresh);
      });
      rows.push(out);
    }
    return t => {
      const u = clamp(t / h, 0, round(FLOW.time / h));
      const i = floor(u + 1e-9);
      while (rows.length < i + 1) grow();
      return u - i < 1e-6 ? rows[i] : rows[i].map(p => swingStep(p, (u - i) * h, drag));
    };
  }, 6);
  /* Nine pendulums of the crowd: the one in the middle and eight around it. */
  const flowCrowd = memo((cx, cy, drag) => {
    let list = [[cx, cy]].concat(range(8).map(i => [cx + 0.65 * FLOW.wide * cos(TAU * i / 8), cy + 0.65 * FLOW.high * sin(TAU * i / 8)]));
    return range(round(FLOW.time / FLOW.h) + 1).map(() => { const now = list; list = list.map(p => swingStep(p, FLOW.h, drag)); return now; });
  }, 6);
  function crowdAt(cx, cy, drag, t) {
    const rows = flowCrowd(cx, cy, drag);
    const u = clamp(t / FLOW.h, 0, rows.length - 1);
    const i = floor(u);
    return rows[i].map(p => swingStep(p, (u - i) * FLOW.h, drag));
  }
  /* The smallest energy in the patch, compared with a pendulum that just stands on its head. */
  const leastLift = (cx, cy) => min(...range(120).map(i => { const a = cx + FLOW.wide * cos(TAU * i / 120); const w = cy + FLOW.high * sin(TAU * i / 120); return w * w / 2 - G * cos(a) - G; }));

  /* ---------- Ramps from (0, 0) to 4 m across and 2 m down; depth counts downward ---------- */
  const DROP = [4, 2];
  const CYCLOID = (() => { const turn = bisect(p => (p - sin(p)) / (1 - cos(p)) - DROP[0] / DROP[1], 0.5, TAU - 0.5); return { turn, r: DROP[1] / (1 - cos(turn)) }; })();
  const cycloidTime = CYCLOID.turn * sqrt(CYCLOID.r / G);
  const straightTime = hypot(...DROP) * sqrt(2 / (G * DROP[1]));
  /* The learner's ramp is a parabola through the start, the middle point (mx, my), and the end. */
  const rampPoint = (mx, my, s) => { const [cx, cy] = [2 * mx - DROP[0] / 2, 2 * my - DROP[1] / 2]; return [2 * s * (1 - s) * cx + s * s * DROP[0], 2 * s * (1 - s) * cy + s * s * DROP[1]]; };
  const rampRun = memo((mx, my) => {
    const [cx, cy] = [2 * mx - DROP[0] / 2, 2 * my - DROP[1] / 2];
    const n = 600;
    let t = 0;
    const rows = [[0, 0]];
    /* s = u^2 removes the infinite slope of time at the start. */
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const s = u * u;
      const [, y] = rampPoint(mx, my, s);
      const speed = hypot(2 * (1 - 2 * s) * cx + 2 * s * DROP[0], 2 * (1 - 2 * s) * cy + 2 * s * DROP[1]);
      t += speed / sqrt(2 * G * y) * 2 * u / n;
      rows.push([t, pow((i + 1) / n, 2)]);
    }
    return { time: t, rows };
  }, 40);
  function rampAt(mx, my, t) {
    const { rows, time } = rampRun(mx, my);
    if (t >= time) return DROP;
    let [a, b] = [0, rows.length - 1];
    while (b - a > 1) { const m = (a + b) >> 1; if (rows[m][0] <= t) a = m; else b = m; }
    return rampPoint(mx, my, lerp(rows[a][1], rows[b][1], (t - rows[a][0]) / (rows[b][0] - rows[a][0])));
  }
  const cycloidAt = t => { const p = min(CYCLOID.turn, t * sqrt(G / CYCLOID.r)); return [CYCLOID.r * (p - sin(p)), CYCLOID.r * (1 - cos(p))]; };
  const straightAt = t => { const k = min(1, pow(t / straightTime, 2)); return [k * DROP[0], k * DROP[1]]; };
  /* Two bowls 4 m wide. Heights count upward from the lowest point. */
  const BOWL_R = DROP[0] / TAU;
  const angleOf = v => atan2(v, sqrt(max(0, 1 - v * v)));
  const turnTo = x => bisect(p => BOWL_R * (p + sin(p)) - abs(x), 0, PI, 50);
  const BOWLS = { arc: x => 2 - sqrt(max(0, 4 - x * x)), cycloid: x => BOWL_R * (1 - cos(turnTo(x))) };
  const bowlRun = memo(x => {
    const n = 1600;
    let y = [angleOf(x / 2), 0];
    const rows = [y];
    for (let i = 0; i < n; i++) { y = symplectic(a => -G / 2 * sin(a), y[0], y[1], 2 / n); rows.push(y); }
    return { h: 2 / n, rows };
  }, 40);
  const bowlTime = memo((kind, x) => {
    if (kind === 'cycloid') return PI / 2 * sqrt(4 * BOWL_R / G);
    const { rows, h } = bowlRun(x);
    const i = rows.findIndex(r => r[0] * x <= 0);
    return h * (i - 1 + rows[i - 1][0] / (rows[i - 1][0] - rows[i][0]));
  }, 80);
  /* Place of a bead across the bowl at time t after it is let go at x. It stops at the lowest point. */
  function beadAt(kind, x, t) {
    if (t >= bowlTime(kind, x)) return 0;
    if (kind === 'arc') return 2 * sin(readAt(bowlRun(x), t)[0]);
    const p = 2 * angleOf(sin(turnTo(x) / 2) * cos(t * sqrt(G / (4 * BOWL_R))));
    return sign(x) * BOWL_R * (p + sin(p));
  }

  /* ---------- Repulsion that falls off as 1/r^2: U = PUSH / r, mass 1 kg ---------- */
  const PUSH = 2;
  const BEAM = 3;
  const turnedBy = (E, b) => 2 * atan2(PUSH, 2 * E * abs(b));
  /* Place and velocity at time t; t = 0 is the closest approach. The particle arrives from the left at height b. */
  function passAt(E, b, t) {
    const a = PUSH / (2 * E);
    const side = b < 0 ? -1 : 1;
    const e = hypot(1, b / a);
    const root2 = sqrt(e * e - 1);
    const rate = sqrt(PUSH / (a * a * a));
    const goal = abs(rate * t);
    let hi = 1;
    while (e * sinh(hi) + hi < goal) hi *= 2;
    const H = sign(t) * bisect(q => e * sinh(q) + q - goal, 0, hi, 60);
    const r = a * (e * cosh(H) + 1);
    const dH = rate / (e * cosh(H) + 1);
    const [X, Y, dX, dY] = [a * (e + cosh(H)), a * root2 * sinh(H), a * sinh(H) * dH, a * root2 * cosh(H) * dH];
    const axis = atan2(abs(b), a) - PI;
    const [c, s] = [cos(axis), sin(axis)];
    return { x: X * c - Y * s, y: -side * (X * s + Y * c), vx: dX * c - dY * s, vy: -side * (dX * s + dY * c), r, U: PUSH / r };
  }
  const passSpan = E => 5.6 / sqrt(2 * E);
  /* The whole path, long enough to leave a wide picture on both sides. */
  const passTrack = memo((E, b) => range(241).map(i => { const p = passAt(E, b, 2.2 * passSpan(E) * (i / 120 - 1)); return [p.x, p.y]; }), 200);

  /* ---------- New coordinates for an oscillator with mass 1 kg and stiffness 1 N/m ---------- */
  const PATCH = 0.5;
  const SWAPS = {
    stretch: { label: 'Stretch', to: (q, p, c) => [2 * q, c * p], bracket: (q, p, c) => 2 * c, unit: 'J·s' },
    bend: { label: 'Bend', to: (q, p) => [q, p + q * q / 2], bracket: () => 1, unit: 'J·s' },
    action: { label: 'Action', turns: true, to: (q, p) => [atan2(q, p), (q * q + p * p) / 2], bracket: () => 1, unit: 'J·s' },
    radius: { label: 'Radius', turns: true, to: (q, p) => [atan2(q, p), hypot(q, p)], bracket: (q, p) => 1 / hypot(q, p), unit: '√(J·s)' }
  };
  /* The patch must not cover the origin, where the angle has no value. */
  function patchAt(q, p) { const r = hypot(q, p); return r >= 0.7 ? [q, p] : r < 1e-9 ? [0.7, 0] : [0.7 * q / r, 0.7 * p / r]; }
  const moved = ([q, p], t) => [q * cos(t) + p * sin(t), p * cos(t) - q * sin(t)];
  /* Outlines of the patch in both planes after time t. Angles run on without a jump inside one outline. */
  const swap = memo((map, c, q0, p0, t) => {
    const [q, p] = moved(patchAt(q0, p0), t);
    const from = range(180).map(i => [q + PATCH * cos(TAU * i / 180), p + PATCH * sin(TAU * i / 180)]);
    const center = SWAPS[map].to(q, p, c);
    const near = v => (SWAPS[map].turns ? v - TAU * round((v - center[0]) / TAU) : v);
    const image = from.map(u => { const k = SWAPS[map].to(u[0], u[1], c); return [near(k[0]), k[1]]; });
    return { q, p, from, image, center, area: abs(shoelace(from)), areaTo: abs(shoelace(image)), bracket: SWAPS[map].bracket(q, p, c) };
  }, 24);

  const MM = {
    G, simpson, bisect, rk4, symplectic, readAt, WELLS, turningPoints, wellRun, blockForces, flight, bestAngle, aim, forceAt, workTo, reachOf, cartRun,
    swingRun, swingAt, pushedRun, meanPower, steadyPush, pairModes, pairAt, pairPeaks, bent, action, bowl, SUN, KMS, orbit,
    CENTERS, effective, between, radialRun, riding, slideTime, nearCatch, leadThrow, collide,
    ROLLERS, RAMP, rampAcc, rampTime, rimMark, WHEEL, FLOW, swingStep, flowRun, crowdAt, shoelace, leastLift, DROP, cycloidTime, straightTime, rampPoint, rampRun, rampAt,
    cycloidAt, BOWLS, bowlTime, beadAt, turnedBy, passAt, PUSH, SWAPS, swap
  };
  root.MechMath = MM;

  const W = root.MathWidgets;
  if (!W) return;

  /* ---------- Shared parts of the figures ---------- */
  const get = (v, s) => (typeof v === 'function' ? v(s) : v);
  const num = (v, digits = 2) => root.MathFig.format(v, digits);
  /* Up to `digits` decimals, without trailing zeros. */
  const short = (v, digits = 2) => num(v, (String(Number(Number(v).toFixed(digits))).split('.')[1] || '').length);
  const to = (v, step) => Number((round(v / step) * step).toFixed(6));
  const pathOf = (points, close) => (points.length ? `M${points.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}${close ? 'Z' : ''}` : '');
  const ring = ([x, y], r) => `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

  /* World units are pixels with y pointing up, so a widget can place several plots with boxes [left, bottom, right, top]. */
  const stage = (wide, narrow = 400) => ({
    view: w => ({ x: [0, w], y: [0, w < 480 ? min(w * 1.18, narrow) : wide] }), equal: true, pad: 0, minHeight: 100, maxHeight: 900
  });
  const GAP = 12;
  /* Boxes stacked from top to bottom with the given shares of the height. */
  const rows = (...shares) => shares.map((share, i) => (w, h) => {
    const free = h - GAP * (shares.length - 1);
    const before = shares.slice(0, i).reduce((a, b) => a + b, 0);
    const top = h - before * free - i * GAP;
    return [0, max(0, top - share * free), w, top];
  });
  /* The left and the right part of another box. */
  const split = (box, share = 0.5) => [0, 1].map(k => (w, h, narrow) => {
    const [l, b, r, t] = box(w, h, narrow);
    const cut = l + get(share, narrow) * (r - l - GAP);
    return k ? [cut + GAP, b, r, t] : [l, b, cut, t];
  });

  let serial = 0;
  function plot(fig, o) {
    const map = (s = fig.state) => {
      const pad = Object.assign({ l: 12, r: 14, t: 12, b: 12 }, get(o.pad, fig.narrow));
      const [l, b, r, t] = o.box(fig.width, fig.height, fig.narrow);
      const [xa, xb] = get(o.x, s);
      const [ya, yb] = get(o.y, s);
      let sx = (r - l - pad.l - pad.r) / (xb - xa);
      let sy = (t - b - pad.t - pad.b) / (yb - ya);
      if (o.equal) sx = sy = min(sx, sy);
      const x0 = l + pad.l + (r - l - pad.l - pad.r - sx * (xb - xa)) / 2 - xa * sx;
      const y0 = b + pad.b + (t - b - pad.t - pad.b - sy * (yb - ya)) * (o.sink ? 0 : 0.5) - ya * sy;
      return { l, b, r, t, sx, sy, X: x => x0 + x * sx, Y: y => y0 + y * sy, x: [(l - x0) / sx, (r - x0) / sx], y: [(b - y0) / sy, (t - y0) / sy] };
    };
    const at = p => s => { const m = map(s); const q = get(p, s); return [m.X(q[0]), m.Y(q[1])]; };
    const inv = (p, s) => { const m = map(s); return [(p[0] - m.X(0)) / m.sx, (p[1] - m.Y(0)) / m.sy]; };
    /* Draws paths clipped to the plot. `make` returns { d, ...paint } or a list of them; `marks` keep labels away. */
    function draw(make, opts = {}) {
      const id = `${fig.id}-m${++serial}`;
      return fig.custom(ctx => {
        const m = map(ctx.state);
        const X = x => ctx.px([m.X(x), 0])[0];
        const Y = y => ctx.px([0, m.Y(y)])[1];
        const list = [].concat(make(ctx.state, { m, X, Y, px: (x, y) => [X(x), Y(y)], ctx })).filter(q => q && q.d);
        ctx.marks = opts.quiet ? null : [].concat(...list.map(q => q.marks || []));
        const [x0, y0] = ctx.px([m.l, m.t]);
        const [x1, y1] = ctx.px([m.r, m.b]);
        const window = ctx.el('clipPath', { id }, [ctx.el('rect', { x: x0, y: y0, width: max(0, x1 - x0), height: max(0, y1 - y0), rx: 14 })]);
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
      /* Border, grid, axes, and numbers. `room` keeps the vertical axis below a title. `drop` is the depth of the numbers under the axis. */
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
          nodes.push(ctx.el('rect', { x: x0 + 0.75, y: y0 + 0.75, width: max(0, x1 - x0 - 1.5), height: max(0, y1 - y0 - 1.5), rx: 14, stroke: 'grid' }));
          const ax = clamp(X(0), x0, x1);
          const ay = clamp(Y(0), y0, y1);
          const hasX = a.xAxis !== false && ay > y0 + 1 && ay < y1 - 1;
          const hasY = a.yAxis !== false && ax > x0 + 1 && ax < x1 - 1;
          const right = x1 - 6;
          const top = y0 + (a.room || 6);
          const drop = a.drop || 17;
          let d = '';
          if (hasX) d += `M${x0} ${ay}H${right}M${right - 6} ${ay - 4.5}L${right} ${ay}L${right - 6} ${ay + 4.5}`;
          if (hasY) d += `M${ax} ${y1}V${top}M${ax - 4.5} ${top + 6}L${ax} ${top}L${ax + 4.5} ${top + 6}`;
          const digits = q => { const e = max(0, -floor(Math.log10(q) + 1e-9)); return abs(q * pow(10, e) - round(q * pow(10, e))) > 1e-6 ? e + 1 : e; };
          const show = (v, k) => (a.tick ? a.tick(v, k, ctx.state) : num(v, digits(st[k])));
          const shown = [].concat(a.numbers === undefined ? ['x', 'y'] : get(a.numbers, ctx.state) || []);
          const texts = [];
          if (hasX) {
            let last = -Infinity;
            xs.forEach(x => {
              const q = X(x);
              if (q > right - 10 || q < x0 + 9 || (hasY && abs(q - ax) < 2)) return;
              d += `M${q.toFixed(2)} ${ay - 3.5}v7`;
              const text = shown.includes('x') ? show(x, 0) : '';
              const wide = text.length * 7.4;
              if (!text || q - wide / 2 < max(last + 6, x0 + 4) || q + wide / 2 > right - (a.xLabel ? 34 : 4)) return;
              last = q + wide / 2;
              texts.push([q, ay + drop < y1 - 2 ? ay + drop : ay - 9, 'middle', text]);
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
        if (a.xLabel) fig.label(ends(0), a.xLabel, { prefer: a.xSide || 'nw', r: 6, priority: 4, show: a.show });
        if (a.yLabel) fig.label(ends(1), a.yLabel, { prefer: 'se', r: 8, priority: 4, show: a.show });
        if (a.title) P.title(a.title, { hue: a.hue, show: a.show, corner: a.corner });
        return P;
      },
      /* A caption in a corner of the plot, or beside the vertical axis. */
      title(text, opts = {}) {
        const corner = opts.corner || 'nw';
        return fig.label(s => { const m = map(s); if (corner === 'axis') return [m.X(0) + 14, m.t - 9]; return [corner.includes('w') ? m.l + 12 : m.r - 12, corner.includes('n') ? m.t - 9 : m.b + 9]; }, text,
          { text: true, size: 'sm', prefer: { axis: 'se', nw: 'se', ne: 'sw', sw: 'ne', se: 'nw' }[corner], r: 0, pin: true, priority: 6, room: s => { const m = map(s); return m.r - m.l - 20; }, hue: opts.hue, show: opts.show, halo: true });
      },
      curve(f, opts = {}) {
        return draw((s, { m, X, Y }) => {
          const dom = get(opts.domain, s) || m.x;
          const a = max(m.x[0], dom[0]);
          const b = min(m.x[1], dom[1]);
          const runs = b > a ? root.MathFig.sampleCurve(x => f(x, s), a, b, { X, Y, height: fig.height }) : [];
          return { d: runs.map(r => pathOf(r)).join(''), hue: get(opts.hue, s), stroke: opts.stroke, width: get(opts.width, s) || 3.25, dash: get(opts.dash, s), opacity: get(opts.opacity, s), marks: [].concat(...runs).filter((_, i) => i % 3 === 0) };
        }, opts);
      },
      area(f, g, limits, opts = {}) {
        const low = typeof g === 'function' ? g : () => g || 0;
        return draw((s, { m, X, Y }) => {
          const [p, q] = get(limits, s) || m.x;
          const a = max(min(p, q), m.x[0]);
          const b = min(max(p, q), m.x[1]);
          if (!(b > a)) return null;
          const n = clamp(ceil((b - a) * m.sx / 2.5), 2, 500);
          const parts = [[], []];
          for (let i = 0; i <= n; i++) {
            const x = lerp(a, b, i / n);
            const y1 = f(x, s);
            const y0 = low(x, s);
            if (!Number.isFinite(y0 + y1)) continue;
            parts[0].push([x, opts.hueBelow ? max(y1, y0) : y1, y0]);
            parts[1].push([x, min(y1, y0), y0]);
          }
          const yy = y => clamp(Y(y), -2 * fig.height, 3 * fig.height);
          const shape = list => (list.length > 1 ? pathOf(list.map(k => [X(k[0]), yy(k[1])]).concat(list.map(k => [X(k[0]), yy(k[2])]).reverse()), true) : '');
          const paint = { stroke: false, fill: opts.fill === undefined ? true : get(opts.fill, s), opacity: get(opts.opacity, s) };
          return [Object.assign({ d: shape(parts[0]), hue: get(opts.hue, s) }, paint), opts.hueBelow ? Object.assign({ d: shape(parts[1]), hue: opts.hueBelow }, paint) : null];
        }, Object.assign({ layer: 'fill' }, opts));
      },
      segment: (p, q, opts) => fig.segment(at(p), at(q), opts),
      vector: (p, q, opts) => fig.vector(at(p), at(q), opts),
      /* An arrow from a point in the plot. `size(s)` gives its two components in pixels. */
      arrow: (p, size, opts) => fig.vector(at(p), s => { const a = at(p)(s); const d = size(s); return [a[0] + d[0], a[1] + d[1]]; }, opts),
      point: (p, opts) => fig.point(at(p), opts),
      label: (p, tex, opts) => fig.label(at(p), tex, opts),
      dots: (list, opts) => fig.dots(s => { const m = map(s); return list(s).map(d => Object.assign({}, d, { x: m.X(d.x), y: m.Y(d.y) })); }, opts),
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

  /* ---------- Drawing bodies, in screen pixels ---------- */
  /* A coil between two points. */
  function coilTo([x0, y0], [x1, y1], size = 7, turns = 8) {
    const long = hypot(x1 - x0, y1 - y0) || 1;
    const [u, v] = [(x1 - x0) / long, (y1 - y0) / long];
    const at = (along, side) => [x0 + along * u - side * v, y0 + along * v + side * u];
    const lead = 0.1 * long;
    const n = 2 * turns;
    return pathOf([at(0, 0), at(lead, 0)].concat(range(n).map(i => at(lead + (long - 2 * lead) * (i + 0.5) / n, i % 2 ? size : -size)), [at(long - lead, 0), at(long, 0)]));
  }
  const coil = (x0, x1, y, size, turns) => coilTo([x0, y], [x1, y], size, turns);
  /* A floor line with short strokes below it. */
  function floorPaint(x0, x1, y) {
    const marks = range(max(1, ceil((x1 - x0) / 9))).map(i => [x0 + 9 * i, y]);
    return [{ d: range(max(1, floor((x1 - x0) / 12))).map(i => `M${(x0 + 12 * i + 7).toFixed(1)} ${y}l-5 7`).join(''), stroke: 'muted', width: 1.5, opacity: 0.7 }, { d: `M${x0} ${y}H${x1}`, stroke: 'ink', width: 2.75, marks }];
  }
  /* A cart of the given width and height that stands on the level y. */
  function cartPaint(x, y, wide, high, hue) {
    const r = 5;
    const body = `M${x - wide / 2} ${y - 2 * r + 1}v${-high + 4}q0 -4 4 -4h${wide - 8}q4 0 4 4v${high - 4}Z`;
    const wheels = [-0.28, 0.28].map(k => ring([x + k * wide, y - r], r)).join('');
    return [{ d: body, hue, fill: 'solid', stroke: 'ink', width: 2 }, { d: wheels, fill: 'ink', stroke: 'paper', width: 1.5 }];
  }
  /* Numbers along the foot of a plot: a list of [value, text]. */
  function footText(fig, P, list, show) {
    fig.custom(ctx => {
      const m = P.map(ctx.state);
      return list(ctx.state).map(([v, text]) => { const [x, y] = ctx.px([m.X(v), m.b + 7]); return ctx.el('text', { class: 'mf-tick', x: clamp(x, 14, ctx.width - 9 - 3.7 * text.length).toFixed(1), y: y.toFixed(1), 'text-anchor': 'middle', text }); });
    }, { layer: 'grid', show });
  }
  /* The time marker of a history plot, which can also be dragged. */
  function timeKnob(P, key, low, opts = {}) {
    return P.knob(key, s => [s[key], get(low, s)], p => p[0], Object.assign({ axis: 'x', hue: 'ink', name: 'Time', valueText: s => `${num(s[key])} seconds` }, opts));
  }
  const rewind = (key = 't') => ({ type: 'button', id: 'rewind', label: 'Back to start', set: { [key]: 0 }, animate: null, show: s => s[key] > 0 });

  /* ====================================================================================================
     Energy and forces
     ==================================================================================================== */

  /* ---------- A ball in an energy valley ---------- */
  const wellStart = s => { const w = WELLS[s.shape]; const x = clamp(s.x, w.ride[0], w.ride[1]); return { x, E: min(w.U(x) + s.push, w.y[1] - 0.6) }; };
  W.register(Object.assign(stage(430, 404), {
    id: 'mech.potential-well',
    title: 'A ball in an energy valley',
    tags: ['mechanics', 'energy', 'potential', 'turning points', 'phase portrait', 'landau-mechanics::mechanics-work-energy'],
    params: {
      shape: { default: 'double', options: Object.keys(WELLS), label: 'Shape of the potential energy' },
      x: { default: -1.25, min: -1.95, max: 5.6, step: 0.05, label: 'Start in meters' },
      push: { default: 0, min: 0, max: 9, step: 0.1, label: 'Kinetic energy at the start in joules' },
      t: { default: 0, min: 0, max: WELL_TIME, label: 'Time in seconds' }
    },
    derive(s) {
      const w = WELLS[s.shape];
      const start = wellStart(s);
      const v0 = sqrt(max(0, 2 * (start.E - w.U(start.x))));
      const [now, v] = s.t > 0 ? readAt(wellRun(s.shape, start.x, v0), s.t) : [start.x, v0];
      const [left, right] = turningPoints(w.U, start.E, start.x);
      const U = min(w.U(now), start.E);
      return { start: start.x, E: start.E, now, v, U, K: start.E - U, force: w.F(now), left, right };
    },
    controls: [
      { type: 'segmented', key: 'shape', label: 'Shape', hideLabel: true, options: Object.keys(WELLS).map(value => ({ value, label: WELLS[value].label })), animate: null },
      { type: 'play', key: 't', label: 'Let go', duration: 11000 },
      rewind()
    ],
    readout: [
      { label: 'Energy', value: s => `${num(s.E)} J` },
      { label: 'Kinetic', value: s => `${num(s.K)} J`, hue: 'persimmon' },
      { label: 'Potential', value: s => `${num(s.U)} J`, hue: 'teal' }
    ],
    describe: s => `A ball of 1 kilogram moves along x without friction. Its potential energy has ${WELLS[s.shape].say}. The total energy is ${num(s.E)} joules. At time ${num(s.t, 1)} seconds the ball is at x = ${num(s.now)} meters with ${num(s.K)} joules of kinetic and ${num(s.U)} joules of potential energy. The force on it is ${num(s.force, 1)} newtons. ${Number.isFinite(s.left) && Number.isFinite(s.right) ? `It turns around at ${num(s.left)} and ${num(s.right)} meters.` : 'It never turns back on the open side.'}`,
    goals: {
      cross: { prompt: 'Give the ball just enough energy to reach the other valley.', check: s => s.shape === 'double' && s.E > BARRIER && s.E < BARRIER + 0.7, solution: s => { const x = s.shape === 'double' && WELLS.double.U(s.start) < 2.9 ? s.start : -1.25; return { shape: 'double', x, push: BARRIER + 0.3 - WELLS.double.U(x), t: 0 }; } },
      rest: { prompt: 'Place the ball where it stays at rest.', check: s => s.push < 0.01 && abs(s.force) < 0.2 && abs(s.v) < 0.02, solution: s => ({ x: WELLS[s.shape].still.slice().sort((a, b) => abs(a - s.start) - abs(b - s.start))[0], push: 0, t: 0 }) },
      reach: { prompt: 'In the single valley, make the ball turn around 1.5 meters from the center.', check: s => s.shape === 'spring' && abs(s.right - 1.5) < 0.03, solution: { shape: 'spring', x: -1.5, push: 0, t: 0 } },
      escape: { prompt: 'In the valley with a way out, give the ball enough energy to leave for good.', check: s => s.shape === 'pair' && s.E >= 0, solution: s => { const x = s.shape === 'pair' ? s.start : 1.8; return { shape: 'pair', x, push: max(0, 0.4 - WELLS.pair.U(x)), t: 0 }; } }
    },
    build(fig) {
      const [topBox, lowBox] = rows(0.6, 0.4);
      const X = fig.follow(s => WELLS[s.shape].x, 'glide');
      const Yr = fig.follow(s => WELLS[s.shape].y, 'glide');
      const A = plot(fig, { box: topBox, x: () => X(), y: () => Yr(), pad: { l: 8, r: 8, t: 8, b: 6 } });
      const B = plot(fig, { box: lowBox, x: () => X(), y: [-4.6, 4.6], pad: { l: 8, r: 8, t: 6, b: 6 } });
      const U = (x, s) => WELLS[s.shape].U(x);
      A.frame({ yAxis: false, numbers: false, step: s => WELLS[s.shape].step });
      A.area(U, (x, s) => WELLS[s.shape].y[0] - 1, null, { hue: 'teal', fill: 0.14 });
      A.curve(U, { hue: 'teal', width: 3.5 });
      /* The two valleys with walls leave room above the middle. The one with a way out leaves it on the right. */
      A.title('Potential energy', { corner: 'axis', hue: 'teal', show: s => s.shape !== 'pair' });
      A.title('Potential energy', { corner: 'ne', hue: 'teal', show: s => s.shape === 'pair' });
      B.frame({ xLabel: 'x\\ (\\mathrm{m})', step: [1, 2], numbers: 'x' });
      B.title('Velocity (m/s)', { corner: 'ne', hue: 'persimmon' });

      /* The energy line is solid where the ball can be and dashed where it cannot. */
      const span = s => [max(s.left, X()[0] - 1), min(s.right, X()[1] + 1)];
      A.draw((s, { m, X: x, Y }) => { const [a, b] = span(s); return [{ d: `M${x(m.x[0])} ${Y(s.E)}H${x(m.x[1])}`, stroke: 'ink', width: 1.75, dash: '2 6' }, { d: b - a > 1e-3 ? `M${x(a)} ${Y(s.E)}H${x(b)}` : '', stroke: 'ink', width: 3 }]; });
      ['left', 'right'].forEach(side => {
        const open = s => Number.isFinite(s[side]) && s.right - s.left > 0.02;
        fig.segment(s => A.at([open(s) ? s[side] : s.now, s.E])(s), s => B.at([open(s) ? s[side] : s.now, 0])(s), { stroke: 'muted', width: 1.75, dash: '2 6', show: open });
        B.point(s => [open(s) ? s[side] : s.now, 0], { r: 5, show: open });
      });
      /* At the ball the energy line splits into potential energy below the curve and kinetic energy above it. */
      A.segment(s => [s.now, 0], s => [s.now, s.U], { hue: 'teal', width: 6, opacity: 0.85 });
      A.segment(s => [s.now, s.U], s => [s.now, s.E], { hue: 'persimmon', width: 6 });
      A.label(s => [s.now, (s.U + s.E) / 2], 'K', { hue: 'persimmon', prefer: 'e', r: 8, show: s => s.K * A.map(s).sy > 22, optional: true, priority: 3 });
      A.label(s => [s.now, s.U / 2], 'U', { hue: 'teal', prefer: 'e', r: 8, show: s => abs(s.U) * A.map(s).sy > 26, optional: true, priority: 2 });
      A.arrow(s => [s.now, s.U], s => [clamp(7 * s.force, -78, 78), 0], { hue: 'iris', show: s => abs(s.force) > 0.8 });
      A.label(s => [s.now + clamp(7 * s.force, -78, 78) / A.map(s).sx, s.U], 'F', { hue: 'iris', prefer: s => (s.force > 0 ? 'ne' : 'nw'), r: 6, show: s => abs(s.force) > 0.8, optional: true, priority: 2 });

      /* Every energy has its own loop in the plane of position and velocity. */
      B.draw((s, { m, px }) => {
        const w = WELLS[s.shape];
        const levels = s.shape === 'pair' ? [-4, -2.5, -1, 0, 1.5] : [0.6, 1.8, 3, 4.8, 7];
        const loop = (E, a, b) => {
          const parts = [[]];
          const n = 200;
          const room = x => E - w.U(x);
          for (let i = 0; i <= n; i++) {
            const x = lerp(a, b, i / n);
            const last = lerp(a, b, (i - 1) / n);
            if (i && (room(x) > 0) !== (room(last) > 0)) { parts[parts.length - 1].push([bisect(room, last, x, 40), 0]); if (room(x) <= 0) parts.push([]); }
            if (room(x) > 0) parts[parts.length - 1].push([x, sqrt(2 * room(x))]);
          }
          return parts.filter(p => p.length > 1).map(p => pathOf(p.map(q => px(q[0], q[1]))) + pathOf(p.map(q => px(q[0], -q[1])))).join('');
        };
        const [a, b] = span(s);
        return [{ d: levels.map(E => loop(E, m.x[0], m.x[1])).join(''), stroke: 'muted', width: 1.5, opacity: 0.45 }, { d: b - a > 1e-3 ? loop(s.E, a - 1e-6, b + 1e-6) : '', hue: 'cobalt', stroke: 'hue', width: 3.5 }];
      }, { key: true });
      B.segment(s => [s.now, 0], s => [s.now, s.v], { hue: 'persimmon', width: 4 });
      B.point(s => [s.now, s.v], { hue: 'cobalt', r: 7 });

      A.point(s => [s.now, s.U], { hue: 'cobalt', r: 11, show: s => s.t > 0 });
      A.knob('push', s => [lerp(X()[0], X()[1], 0.955), s.E], (p, s) => clamp(p[1], WELLS[s.shape].U(s.start), WELLS[s.shape].y[1] - 0.6) - WELLS[s.shape].U(s.start), { axis: 'y', snap: 0.05, step: 0.2, hue: 'ink', show: s => s.t === 0, name: 'Total energy', valueText: s => `${num(s.E)} joules` });
      A.knob('x', s => [s.start, WELLS[s.shape].U(s.start)], (p, s) => clamp(p[0], ...WELLS[s.shape].ride), { axis: 'x', snap: 0.05, step: 0.05, hue: 'cobalt', show: s => s.t === 0, name: 'Start of the ball', valueText: s => `x ${num(s.start)} meters, potential energy ${num(s.U)} joules` });
    }
  }));

  /* ---------- Forces on a block on a slope ---------- */
  const SLOPE = 3.2;
  const SEAT = 1.75;
  const slopeDir = s => [cos(s.angle * DEG), sin(s.angle * DEG)];
  W.register(Object.assign(stage(400, 404), {
    id: 'mech.forces',
    title: 'Will the block slide?',
    tags: ['mechanics', 'forces', 'friction', 'newton', 'equilibrium', 'landau-mechanics::mechanics-models-newton'],
    params: {
      angle: { default: 15, min: 0, max: 50, step: 0.5, label: 'Slope in degrees' },
      pull: { default: 0, min: -26, max: 26, step: 0.5, label: 'Pull up the slope in newtons' },
      mass: { default: 2, min: 1, max: 3, step: 0.5, label: 'Mass in kilograms' },
      mus: { default: 0.5, min: 0.1, max: 0.9, step: 0.05, label: 'Static friction coefficient' },
      muk: { default: 0.35, min: 0, max: 0.8, step: 0.05, label: 'Sliding friction coefficient' },
      parts: { default: false, label: 'Split the weight into two parts' },
      t: { default: 0, min: 0, max: 3, label: 'Time in seconds' }
    },
    derive(s) {
      const f = blockForces(s);
      const place = clamp(SEAT - f.acc * s.t * s.t / 2, 0.35, SLOPE - 0.32);
      const moving = f.slips && s.t > 0 && place > 0.351 && place < SLOPE - 0.321;
      return Object.assign(f, { place, moving, use: f.limit > 0 ? abs(f.need) / f.limit : Infinity });
    },
    controls: [
      { type: 'play', key: 't', label: 'Let go', duration: 3000 },
      { type: 'toggle', key: 'parts', label: 'Split the weight' },
      rewind()
    ],
    readout: [
      { label: 'Friction', value: s => `${num(abs(s.friction), 1)} N`, hue: 'rose' },
      { label: 'Net force', value: s => `${num(abs(s.net), 1)} N`, hue: 'persimmon' },
      { label: 'Acceleration', value: s => `${num(abs(s.acc))} m/s²`, hue: 'persimmon' }
    ],
    describe: s => `A block of ${short(s.mass)} kilograms on a slope of ${short(s.angle)} degrees${abs(s.pull) > 0.01 ? `, pulled ${s.pull > 0 ? 'up' : 'down'} the slope with ${short(abs(s.pull))} newtons` : ''}. Its weight is ${num(s.weight, 1)} newtons and the slope pushes back with ${num(s.normal, 1)} newtons. To stay at rest it needs ${num(abs(s.need), 1)} newtons of friction, and static friction can supply at most ${num(s.limit, 1)}. ${s.slips ? `The block slides ${s.need > 0 ? 'down' : 'up'} with an acceleration of ${num(abs(s.acc))} meters per second squared.` : 'The block stays at rest and the forces add to zero.'}`,
    goals: {
      edge: { prompt: 'Without pulling, raise the slope until the block is just about to slip.', check: s => abs(s.pull) < 0.01 && !s.slips && s.use > 0.955, solution: s => ({ pull: 0, angle: floor(2 * atan(s.mus) / DEG) / 2, t: 0 }) },
      relieve: { prompt: 'Make the slope at least 35° and pull so that the block rests with no friction at all.', check: s => s.angle >= 35 && abs(s.friction) < 0.3, solution: s => { const angle = max(35, s.angle); return { angle, pull: to(s.weight * sin(angle * DEG), 0.1), t: 0 }; } },
      two: { prompt: 'Let the block slide down with an acceleration of 2 m/s².', check: s => s.need > 0 && abs(s.acc - 2) < 0.1, solution: s => { const angle = to(bisect(a => G * (sin(a * DEG) - s.muk * cos(a * DEG)) - 2, 0, 50), 0.5); return { pull: 0, angle, t: 0 }; } }
    },
    build(fig) {
      const scene = (w, h, narrow) => (narrow ? [0, 0.36 * h + GAP / 2, w, h] : [0, 0, 0.64 * w - GAP / 2, h]);
      const chain = (w, h, narrow) => (narrow ? [0, 0, 0.5 * w - GAP / 2, 0.36 * h - GAP / 2] : [0.64 * w + GAP / 2, 0.42 * h + GAP / 2, w, h]);
      const grip = (w, h, narrow) => (narrow ? [0.5 * w + GAP / 2, 0, w, 0.36 * h - GAP / 2] : [0.64 * w + GAP / 2, 0, w, 0.42 * h - GAP / 2]);
      const A = plot(fig, { box: scene, x: [-0.12, 3.45], y: [-0.56, 2.54], equal: true, sink: true, pad: { l: 8, r: 8, t: 8, b: 12 } });
      const C = plot(fig, { box: chain, x: s => [-0.62 * s.weight, 0.62 * s.weight], y: s => [-1.12 * s.weight, 0.12 * s.weight], equal: true, pad: { l: 6, r: 6, t: 26, b: 8 } });
      const Q = plot(fig, { box: grip, x: [0, 1], y: [0, 1], pad: { l: 14, r: 14, t: 30, b: 12 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      C.frame({ grid: false, xAxis: false, yAxis: false });
      Q.frame({ grid: false, xAxis: false, yAxis: false });
      const HALF = 0.27;
      const normalDir = s => { const u = slopeDir(s); return [-u[1], u[0]]; };
      const mix = (p, a, u, b, n) => [p[0] + a * u[0] + b * n[0], p[1] + a * u[1] + b * n[1]];
      const center = s => mix([0, 0], s.place, slopeDir(s), HALF, normalDir(s));
      A.draw((s, { px }) => {
        const u = slopeDir(s);
        const n = normalDir(s);
        const tip = [SLOPE * u[0], SLOPE * u[1]];
        const [a, b, c] = [px(0, 0), px(tip[0], 0), px(...tip)];
        const corner = (p, q) => px(...mix(center(s), p * HALF * 1.25, u, q * HALF, n));
        const line = range(40).map(i => px(tip[0] * i / 39, tip[1] * i / 39));
        return [
          { d: pathOf([a, b, c], true), hue: 'ink', fill: 0.07, stroke: false },
          { d: pathOf([a, b]), stroke: 'muted', width: 2 },
          { d: pathOf([a, c]), stroke: 'ink', width: 3, marks: line },
          { d: pathOf([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], true), hue: 'cobalt', fill: 'solid', stroke: 'ink', width: 2, marks: [corner(-1, 1), corner(1, 1), corner(-1, 0), corner(1, 0)] }
        ];
      }, { key: true });
      fig.angle(A.at([1, 0]), A.at([0, 0]), A.at(slopeDir), { r: 40, hue: 'ink', fill: 0.1, square: false });
      A.label(s => [cos(s.angle * DEG / 2), sin(s.angle * DEG / 2)], s => `${short(s.angle)}°`, { text: true, size: 'sm', prefer: 'c', show: s => s.angle >= 14 });

      /* One newton is the same length for every arrow. */
      const unit = s => 0.042 * min(1, 2 / s.mass);
      const from = (s, a, b) => mix(center(s), a, slopeDir(s), b, normalDir(s));
      const strong = v => s => abs(v(s)) > 0.4;
      const arrow = (start, tip, opts) => A.vector(start, tip, opts);
      arrow(center, s => { const c = center(s); return [c[0], c[1] - s.weight * unit(s)]; }, { hue: 'iris', label: { tex: 'mg', prefer: 'e' } });
      arrow(center, s => from(s, 0, s.normal * unit(s)), { hue: 'teal', label: { tex: 'N', prefer: 'n' } });
      arrow(s => from(s, sign(s.friction) * HALF * 1.25, -HALF + 0.07), s => from(s, sign(s.friction) * HALF * 1.25 + s.friction * unit(s), -HALF + 0.07), { hue: 'rose', label: { tex: 'f', prefer: 'se' }, show: strong(s => s.friction) });
      arrow(center, s => from(s, s.pull * unit(s), 0), { hue: 'cobalt', label: { tex: 'P', prefer: 'nw', r: 18 }, show: strong(s => s.pull) });
      arrow(s => from(s, -sign(s.net) * HALF * 1.25, 0.6 * HALF), s => from(s, -sign(s.net) * HALF * 1.25 - s.net * unit(s), 0.6 * HALF), { hue: 'persimmon', width: 5, label: { tex: 'F', prefer: 'nw', priority: 2 }, show: strong(s => s.net) });
      /* The weight as one part along the slope and one part into it. */
      const alongTip = s => from(s, -s.along * unit(s), 0);
      A.vector(center, alongTip, { hue: 'iris', width: 2.5, dash: '4 5', show: s => s.parts && s.along > 1, label: { tex: 'mg\\sin\\theta', prefer: 'nw', priority: 2, optional: true, show: () => !fig.narrow } });
      A.vector(alongTip, s => { const c = center(s); return [c[0], c[1] - s.weight * unit(s)]; }, { hue: 'iris', width: 2.5, dash: '4 5', show: s => s.parts && s.along > 1, labelAt: 0.5, labelSide: 'right', label: { tex: 'mg\\cos\\theta', priority: 1, optional: true, show: () => !fig.narrow } });
      /* A phone has no room for names beside the dashed arrows. */
      A.title(s => `Along ${num(s.along, 1)} N, into the slope ${num(s.normal, 1)} N`, { corner: 'se', hue: 'iris', show: s => fig.narrow && s.parts && s.angle >= 14 });

      /* The same arrows laid tip to tail. The gap that remains is the net force. */
      const steps = s => {
        const u = slopeDir(s);
        const n = normalDir(s);
        const a = [0, 0];
        const b = [0, -s.weight];
        const c = mix(b, 0, u, s.normal, n);
        const d = mix(c, s.friction, u, 0, n);
        return [a, b, c, d, mix(d, s.pull, u, 0, n)];
      };
      [['iris', 0], ['teal', 1], ['rose', 2], ['cobalt', 3]].forEach(([hue, i]) => C.vector(s => steps(s)[i], s => steps(s)[i + 1], { hue, width: 3, head: 11, show: s => { const p = steps(s); return hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) > 0.35; } }));
      C.vector([0, 0], s => steps(s)[4], { hue: 'persimmon', width: 4, head: 13, show: strong(s => s.net) });
      C.point([0, 0], { r: 4.5 });
      C.title(s => (s.slips ? 'Gap: net force' : 'Closed: no net force'), { corner: 'nw', hue: s => (s.slips ? 'persimmon' : undefined) });

      /* What rest needs against what static friction can give. */
      const wide = s => 1 / (1.12 * max(s.limit, abs(s.need), 0.55 * s.weight));
      /* On a phone the two bars move to the ends, so the name of the lower one fits between them. */
      const lanes = s => { const { sy } = Q.map(s); const tight = sy < 60; return { h: tight ? 7 : min(17, 0.15 * sy), need: tight ? 1 : 0.62, limit: tight ? 0 : 0.1 }; };
      Q.draw((s, { X, Y }) => {
        const { h, need, limit } = lanes(s);
        const bar = (y, v) => { const w = max(3, X(v * wide(s)) - X(0)); return `M${X(0)} ${Y(y) - h / 2}h${w}v${h}h${-w}Z`; };
        const over = s.slips;
        return [
          { d: bar(need, abs(s.need)), hue: over ? 'persimmon' : 'rose', fill: 'solid', stroke: 'ink', width: 1.75 },
          { d: bar(limit, s.limit), hue: 'rose', fill: 0.2, stroke: 'ink', width: 1.75 },
          { d: `M${X(s.limit * wide(s))} ${Y(limit) + h / 2}V${Y(need) - h / 2 - 3}`, stroke: 'ink', width: 2, dash: '2 5' }
        ];
      }, { quiet: true });
      Q.title(s => `Needed ${num(abs(s.need), 1)} N`, { corner: 'nw', hue: s => (s.slips ? 'persimmon' : 'rose') });
      Q.label(s => { const { h, limit } = lanes(s); return [0, limit + (h / 2 + 10) / Q.map(s).sy]; }, s => `Limit ${num(s.limit, 1)} N`, { text: true, size: 'sm', prefer: 'e', r: 1, pin: true });

      A.knob('angle', s => { const u = slopeDir(s); return [SLOPE * u[0], SLOPE * u[1]]; }, p => atan2(max(0, p[1]), max(0.01, p[0])) / DEG, { snap: 0.5, step: 1, hue: 'ink', name: 'Slope', valueText: s => `${short(s.angle)} degrees` });
      A.knob('pull', s => from(s, s.pull * unit(s), 0), (p, s) => { const u = slopeDir(s); const c = center(s); return ((p[0] - c[0]) * u[0] + (p[1] - c[1]) * u[1]) / unit(s); }, { snap: 0.5, step: 0.5, hue: 'cobalt', show: s => s.t === 0, name: 'Pull along the slope', valueText: s => `${short(s.pull)} newtons` });
    }
  }));

  /* ---------- A thrown ball ---------- */
  const REACH = 0.3;
  const TICK = 0.2;
  W.register(Object.assign(stage(440, 404), {
    id: 'mech.projectile',
    title: 'Two motions at once',
    tags: ['mechanics', 'projectile', 'velocity', 'components', 'drag', 'landau-mechanics::mechanics-models-newton'],
    params: {
      v: { default: 9, min: 3, max: 11, step: 0.1, label: 'Launch speed in meters per second' },
      angle: { default: 25, min: 0, max: 90, step: 1, label: 'Launch angle in degrees' },
      air: { default: false, label: 'Air drag' },
      target: { default: 7.5, min: 3, max: 11, step: 0.5, label: 'Distance of the basket in meters' },
      clock: { default: 0, min: 0, max: 1, label: 'Share of the flight completed' }
    },
    derive(s) {
      const run = flight(s.v, s.angle, s.air);
      const time = s.clock * run.time;
      const [x, y, vx, vy] = readAt(run, time);
      return { flight: run.time, range: run.range, top: run.top, time, x, y: max(0, y), vx, vy, speed: hypot(vx, vy), miss: run.range - s.target };
    },
    controls: [
      { type: 'play', key: 'clock', label: 'Throw', duration: 3000 },
      { type: 'toggle', key: 'air', label: 'Air drag', animate: null },
      rewind('clock')
    ],
    readout: [
      { label: 'Lands at', value: s => `${num(s.range)} m`, hue: 'cobalt' },
      { label: 'Time in the air', value: s => `${num(s.flight)} s` },
      { label: 'Speed now', value: s => `${num(s.speed, 1)} m/s`, hue: 'persimmon', show: s => s.clock > 0 }
    ],
    describe: s => `A ball leaves the ground at ${num(s.v, 1)} meters per second and ${num(s.angle, 0)} degrees, ${s.air ? 'with air drag that grows with the square of its speed' : 'without air drag'}. It rises to ${num(s.top)} meters and lands ${num(s.range)} meters away after ${num(s.flight)} seconds. The basket stands at ${short(s.target)} meters. At ${num(s.time)} seconds its velocity is ${num(s.vx, 1)} across and ${num(s.vy, 1)} upward.`,
    goals: {
      hit: { prompt: 'Throw the ball into the basket.', check: s => abs(s.miss) < REACH, solution: s => landing(s, false) },
      lob: { prompt: 'Find a second way in: hit the basket with a launch angle above 50°.', check: s => abs(s.miss) < REACH && s.angle > 50, solution: s => landing(s, true) },
      farthest: { prompt: 'Keep your speed and find the angle that throws the ball farthest.', check: s => s.v > 5.9 && s.range > 0.9985 * flight(s.v, bestAngle(s.v, s.air), s.air).range, solution: s => { const v = max(6, s.v); return { v, angle: round(bestAngle(v, s.air)) }; } }
    },
    build(fig) {
      const [topBox, lowBox] = rows(0.6, 0.4);
      const A = plot(fig, { box: topBox, x: [-0.6, 13], y: [0, 6.7], equal: true, sink: true, pad: { l: 8, r: 8, t: 10, b: 22 } });
      const B = plot(fig, { box: lowBox, x: [0, 2.35], y: [-12, 12], pad: { l: 34, r: 12, t: 10, b: 10 } });
      const SCALE = 0.28;
      A.frame({ step: [2, 2], numbers: 'x', yAxis: false });
      const run = s => flight(s.v, s.angle, s.air);
      const trail = (r, until) => { const n = floor(until / r.h); const list = r.rows.slice(0, n + 1); list.push(readAt(r, until)); return list.filter((_, i) => i % 3 === 0 || i === list.length - 1); };
      A.draw((s, { px }) => {
        const r = run(s);
        const path = q => pathOf(trail(q, q.time).map(p => px(p[0], max(0, p[1]))));
        const marks = trail(r, r.time).map(p => px(p[0], p[1]));
        return [
          s.air ? { d: path(flight(s.v, s.angle, false)), stroke: 'muted', width: 2, dash: '2 6' } : null,
          { d: path(r), hue: 'cobalt', stroke: 'hue', width: s.clock > 0 ? 2 : 3.25, dash: s.clock > 0 ? '3 6' : undefined, marks },
          s.clock > 0 ? { d: pathOf(trail(r, s.time).map(p => px(p[0], max(0, p[1])))), hue: 'cobalt', stroke: 'hue', width: 3.5 } : null
        ];
      }, { key: true });
      /* Snapshots at equal times, and their shadows on the ground and on a wall. */
      const shots = s => { const r = run(s); const until = s.clock > 0 ? s.time : r.time; return range(floor(until / TICK + 1e-9) + 1).map(i => readAt(r, i * TICK)); };
      A.dots(s => shots(s).map(p => ({ x: p[0], y: max(0, p[1]), r: 3.5, hue: 'cobalt' })));
      A.dots(s => shots(s).map(p => ({ x: p[0], y: 0, r: 4, hue: 'persimmon' })));
      A.dots(s => shots(s).map(p => ({ x: -0.35, y: max(0, p[1]), r: 4, hue: 'teal' })));
      /* The basket. */
      A.draw((s, { px, m }) => { const [x, y] = px(s.target, 0); const w = REACH * m.sx; const hit = abs(s.miss) < REACH; return { d: `M${x - w - 3} ${y - 15}L${x - w + 1} ${y - 1}H${x + w - 1}L${x + w + 3} ${y - 15}`, hue: 'jade', fill: hit ? 'solid' : 0.25, stroke: 'ink', width: 2.25, marks: [[x - w, y - 8], [x, y - 8], [x + w, y - 8]] }; });

      const here = s => [s.x, s.y];
      A.vector(here, s => [s.x + SCALE * s.vx, s.y], { hue: 'persimmon', width: 3, show: s => s.clock > 0 && abs(s.vx) > 0.5 });
      A.vector(here, s => [s.x, s.y + SCALE * s.vy], { hue: 'teal', width: 3, show: s => s.clock > 0 && abs(s.vy) > 0.5 });
      A.point(here, { hue: 'cobalt', r: 8, show: s => s.clock > 0 });
      const tip = s => [SCALE * s.v * cos(s.angle * DEG), SCALE * s.v * sin(s.angle * DEG)];
      A.vector([0, 0], tip, { hue: 'ink', width: 3, show: s => s.clock === 0 });
      A.label(tip, s => `$${num(s.v, 1)}$ m/s, $${num(s.angle, 0)}°$`, { text: true, size: 'sm', prefer: s => (s.angle > 65 ? 'e' : 'nw'), r: 17, show: s => s.clock === 0, priority: 3 });

      B.frame({ xLabel: 't\\ (\\mathrm{s})', step: [0.5, 5] });
      B.title('Velocity (m/s)', { corner: 'ne' });
      const history = k => (s, { px }) => ({ d: pathOf(trail(run(s), run(s).time).map((p, i, list) => px(run(s).time * i / (list.length - 1), p[k]))), hue: k === 2 ? 'persimmon' : 'teal', stroke: 'hue', width: 3.25, marks: trail(run(s), run(s).time).map((p, i, list) => px(run(s).time * i / (list.length - 1), p[k])) });
      B.draw(history(2));
      B.draw(history(3));
      const early = s => 0.5 * s.flight;
      B.label(s => [early(s), readAt(run(s), early(s))[2]], 'across', { text: true, size: 'sm', hue: 'persimmon', prefer: s => (s.angle < 45 ? 'n' : 's'), r: 5, optional: true, priority: 2 });
      B.label(s => [0.85 * s.flight, readAt(run(s), 0.85 * s.flight)[3]], 'up', { text: true, size: 'sm', hue: 'teal', prefer: 'e', r: 9, optional: true, priority: 2 });
      B.segment(s => [s.time, -11.5], s => [s.time, 11.5], { stroke: 'ink', width: 1.75, dash: '2 6', show: s => s.clock > 0 });
      B.point(s => [s.time, s.vx], { hue: 'persimmon', r: 6, show: s => s.clock > 0 });
      B.point(s => [s.time, s.vy], { hue: 'teal', r: 6, show: s => s.clock > 0 });
      A.knob(null, tip, null, {
        hue: 'cobalt', step: 0.16, show: s => s.clock === 0, name: 'Launch velocity', valueText: s => `${num(s.v, 1)} meters per second at ${num(s.angle, 0)} degrees`,
        to: p => ({ v: clamp(to(hypot(p[0], max(0, p[1])) / SCALE, 0.1), 3, 11), angle: clamp(round(atan2(max(0, p[1]), max(1e-6, p[0])) / DEG), 0, 90) })
      });
    }
  }));
  /* A launch that lands in the basket, changing as little as possible. */
  function landing(s, high) {
    for (const air of s.air ? [true, false] : [false]) {
      for (let v = s.v; v <= 11 + 1e-9; v = min(v + 0.5, v < 11 ? 11 : 12)) {
        const angle = aim(s.target, v, air, high);
        if (Number.isFinite(angle) && abs(flight(v, round(angle), air).range - s.target) < 0.9 * REACH && (!high || round(angle) > 50)) return { v: to(v, 0.1), angle: round(angle), air };
      }
    }
    return {};
  }

  /* ---------- Work is the area under a force graph ---------- */
  const joined = f => f.join(',');
  W.register(Object.assign(stage(470, 404), {
    id: 'mech.work-area',
    title: 'Area becomes motion',
    tags: ['mechanics', 'work', 'kinetic energy', 'area', 'integral', 'landau-mechanics::mechanics-work-energy'],
    params: {
      f: { default: [4, 4, 1, 1, 0], label: 'Force at 0, 1, 2, 3, and 4 meters in newtons' },
      v0: { default: 1, min: 0, max: 4, step: 0.5, label: 'Starting speed in meters per second' },
      x: { default: 1.5, min: 0, max: TRACK, step: 0.1, label: 'Place of the cart in meters' },
      clock: { default: 0, min: 0, max: 1, label: 'Share of the run completed' }
    },
    derive(s) {
      const k0 = CART * s.v0 * s.v0 / 2;
      const reach = reachOf(s.f, k0);
      const run = s.clock > 0 ? cartRun(joined(s.f), s.v0) : null;
      const time = run ? s.clock * run.time : 0;
      const [here, v] = run ? readAt(run, time) : [min(s.x, reach), 0];
      const work = workTo(s.f, here);
      const K = max(0, k0 + work);
      return { here, reach, work, K, k0, time, way: run && v < 0 ? -1 : 1, speed: sqrt(2 * K / CART), force: forceAt(s.f, here), total: workTo(s.f, TRACK) };
    },
    controls: [
      { type: 'play', key: 'clock', label: 'Run', duration: 5000 },
      { type: 'button', id: 'level', label: 'Level the force', set: s => ({ f: range(5).map(() => to(s.total / TRACK, 0.01)), clock: 0 }) },
      { type: 'slider', key: 'v0', label: 'Starting speed', unit: ' m/s', digits: 1 },
      rewind('clock')
    ],
    readout: [
      { label: 'Work so far', value: s => `${num(s.work)} J`, hue: 'iris' },
      { label: 'Kinetic energy', value: s => `${num(s.K)} J`, hue: 'persimmon' },
      { label: 'Speed', value: s => `${num(s.speed)} m/s` }
    ],
    describe: s => `A cart of 2 kilograms starts at ${num(s.v0, 1)} meters per second. A force along its track takes the values ${s.f.map(v => num(v, 1)).join(', ')} newtons at 0, 1, 2, 3, and 4 meters. At ${num(s.here)} meters the force has done ${num(s.work)} joules of work, so the kinetic energy is ${num(s.K)} joules and the speed is ${num(s.speed)} meters per second.${s.reach < TRACK - 0.01 ? ` The cart runs out of kinetic energy at ${num(s.reach)} meters and turns back.` : ''} There is no friction.`,
    goals: {
      twelve: { prompt: 'Shape the force so that it does 12 J of work over the four meters. Take the cart to the end.', check: s => s.here > 3.94 && abs(s.total - 12) < 0.3, solution: { f: [3, 3, 3, 3, 3], x: 4, clock: 0 } },
      even: { prompt: 'Push and pull by at least 2 N, yet let the cart reach the end with the speed it had at the start.', check: s => s.here > 3.94 && abs(s.total) < 0.26 && max(...s.f) >= 2 && min(...s.f) <= -2, solution: { f: [4, 2, 0, -2, -4], x: 4, clock: 0 } },
      stop: { prompt: 'Start at 2 m/s or faster and stop the cart right at the end of the track.', check: s => s.v0 >= 2 && s.here > 3.9 && s.K < 0.3, solution: s => { const v0 = max(2, s.v0); const f = -v0 * v0 / TRACK; return { v0, f: range(5).map(() => f), x: 4, clock: 0 }; } }
    },
    build(fig) {
      const [topBox, midBox, lowBox] = rows(0.25, 0.46, 0.29);
      const pad = { l: 36, r: 58 };
      const x = [0, TRACK];
      const WIDE = () => (fig.narrow ? 44 : 52);
      const A = plot(fig, { box: topBox, x, y: [0, 1], pad: Object.assign({ t: 6, b: 16 }, pad) });
      const B = plot(fig, { box: midBox, x, y: [-6.6, 6.6], pad: Object.assign({ t: 36, b: 6 }, pad) });
      const high = fig.follow(s => { let m = 4; for (let i = 0; i <= 40; i++) m = max(m, s.k0 + workTo(s.f, i / 10)); return m; }, 'glide');
      const C = plot(fig, { box: lowBox, x, y: () => [0, 1.18 * high()], pad: Object.assign({ t: 24, b: 14 }, pad) });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ step: [1, 2], drop: 26, room: 26 });
      B.label(s => [TRACK + 34 / B.map(s).sx, (s.f[4] > 1 ? -17 : 14) / B.map(s).sy], 'x\\ (\\mathrm{m})', { prefer: 'c', r: 0, priority: 5 });
      B.title('Force (N)', { corner: 'nw', hue: 'iris' });
      C.frame({ step: s => [1, high() > 24 ? 20 : high() > 12 ? 10 : high() > 6 ? 5 : 2], numbers: 'y', room: 24 });
      C.title('Kinetic energy (J)', { corner: 'nw', hue: 'persimmon' });
      A.draw((s, { px, X, m, ctx }) => {
        const [, y] = px(0, 0);
        const [left] = ctx.px([m.l, 0]);
        const [right] = ctx.px([m.r, 0]);
        return floorPaint(left, right, y).concat(cartPaint(X(s.here), y, WIDE(), fig.narrow ? 26 : 30, 'cobalt'));
      }, { key: true });
      const deck = s => (fig.narrow ? 22 : 25) / A.map(s).sy;
      /* The force pulls at the front of the cart, or pushes from behind where the strip ends. */
      const pull = s => {
        const m = A.map(s);
        const way = sign(s.force);
        const size = (fig.narrow ? 9 : 14) * abs(s.force);
        const edge = WIDE() / 2;
        const free = way * (way > 0 ? m.r - m.X(s.here) : m.l - m.X(s.here)) > edge + size + 20;
        const tail = way * (free ? edge : -edge - size - 2);
        return { free, way, size, tail: s.here + tail / m.sx, tip: s.here + (tail + way * size) / m.sx };
      };
      const felt = s => abs(s.force) > 0.4;
      A.arrow(s => [pull(s).tail, deck(s)], s => [pull(s).way * pull(s).size, 0], { hue: 'iris', width: 3.5, show: felt });
      A.label(s => [pull(s).free ? pull(s).tip : pull(s).tail, deck(s)], 'F', { hue: 'iris', r: 7, prefer: s => ((s.force > 0) === pull(s).free ? 'e' : 'w'), show: felt, optional: true });
      /* Near an end of the strip the arrow starts earlier, so that its tip and its name stay in view. */
      const pace = s => (fig.narrow ? 12 : 17) * s.speed;
      const lead = s => { const m = A.map(s); const room = pace(s) + 24; return [s.here + (clamp(m.X(s.here), s.way < 0 ? m.l + room : m.l, s.way < 0 ? m.r : m.r - room) - m.X(s.here)) / m.sx, (fig.narrow ? 50 : 58) / m.sy]; };
      A.arrow(lead, s => [s.way * pace(s), 0], { hue: 'persimmon', width: 3.5, show: s => s.speed > 0.2 && A.map(s).sy > (fig.narrow ? 42 : 50), label: { tex: 'v', prefer: 'e', optional: true } });

      B.area((q, s) => forceAt(s.f, q), 0, s => [0, s.here], { hue: 'persimmon', hueBelow: 'rose', fill: 0.34 });
      B.curve((q, s) => (q < 0 || q > TRACK ? NaN : forceAt(s.f, q)), { hue: 'iris', width: 3.5, domain: x });
      fig.segment(s => A.at([s.here, 0])(s), s => C.at([s.here, 0])(s), { stroke: 'ink', width: 1.75, dash: '2 6' });
      C.curve((q, s) => (q < 0 || q > s.reach ? NaN : s.k0 + workTo(s.f, q)), { hue: 'persimmon', width: 2, dash: '3 6', domain: x });
      C.curve((q, s) => (q < 0 || q > s.here ? NaN : s.k0 + workTo(s.f, q)), { hue: 'persimmon', width: 3.5, domain: x });
      C.segment(s => [s.here, 0], s => [s.here, s.K], { hue: 'persimmon', width: 7 });
      C.point(s => [s.here, s.K], { hue: 'persimmon', r: 6.5 });
      A.knob('x', s => [s.here, deck(s)], p => p[0], { axis: 'x', snap: 0.05, step: 0.1, hue: 'cobalt', show: s => s.clock === 0, name: 'Place of the cart', valueText: s => `${num(s.here)} meters, kinetic energy ${num(s.K)} joules` });
      range(5).forEach(i => B.knob(null, s => [i, s.f[i]], null, {
        axis: 'y', step: [1, 0.5], hue: 'iris', show: s => s.clock === 0, name: `Force at ${i} meters`, valueText: s => `${num(s.f[i], 1)} newtons`,
        to: (p, s) => ({ f: s.f.map((v, j) => (j === i ? clamp(to(p[1], 0.5), -6, 6) : v)) })
      }));
    }
  }));

  /* ---------- A pendulum trades height for speed ---------- */
  W.register(Object.assign(stage(440, 404), {
    id: 'mech.pendulum',
    title: 'Height into speed and back',
    tags: ['mechanics', 'pendulum', 'energy', 'tension', 'conservation', 'landau-mechanics::mechanics-oscillations'],
    params: {
      amp: { default: 45, min: 10, max: 90, step: 1, label: 'Release angle in degrees' },
      peg: { default: 0, min: 0, max: 0.7, step: 0.01, label: 'Depth of a peg below the pivot in meters' },
      mass: { default: 1, min: 0.5, max: 3, step: 0.5, label: 'Mass of the bob in kilograms' },
      t: { default: 0, min: 0, max: SWING_TIME, label: 'Time in seconds' }
    },
    derive(s) {
      /* A peg above this depth lets the bob reach its release height with a tight string. */
      const depth = min(s.peg, cos(s.amp * DEG));
      const drop = 1 - cos(s.amp * DEG);
      const now = swingAt(s.amp, depth, s.t);
      const mg = s.mass * G;
      const E = mg * drop;
      const U = min(E, mg * now.height);
      return { depth, drop, q: now.q, len: now.len, height: now.height, speed: now.speed, E, U, K: E - U, weight: mg, tension: mg * now.pull, low: 3 - 2 * cos(s.amp * DEG), far: acos(clamp(1 - drop / (1 - depth), -1, 1)) / DEG };
    },
    controls: [
      { type: 'play', key: 't', label: 'Release', duration: 9000 },
      rewind()
    ],
    readout: [
      { label: 'Kinetic', value: s => `${num(s.K)} J`, hue: 'persimmon' },
      { label: 'Potential', value: s => `${num(s.U)} J`, hue: 'teal' },
      { label: 'Tension', value: s => `${num(s.tension, 1)} N`, hue: 'iris' }
    ],
    describe: s => `A bob of ${short(s.mass)} kilograms on a string of 1 meter is released at ${num(s.amp, 0)} degrees, ${num(s.drop)} meters above its lowest point.${s.depth > 0.005 ? ` On the other side the string catches on a peg ${num(s.depth)} meters below the pivot, and the bob swings out to ${num(s.far, 0)} degrees at the same height.` : ''} At ${num(s.t)} seconds it is ${num(s.height)} meters above the lowest point, with ${num(s.K)} joules of kinetic and ${num(s.U)} joules of potential energy. The string pulls with ${num(s.tension, 1)} newtons and the weight is ${num(s.weight, 1)} newtons. Air drag is left out.`,
    goals: {
      double: { prompt: 'Choose the release angle so that the string pulls with exactly twice the weight at the lowest point.', check: s => abs(s.low - 2) < 0.035, solution: { amp: 60, t: 0 } },
      halves: { prompt: 'Stop the swing at a moment when half of the energy is kinetic.', check: s => s.t > 0 && abs(s.K - s.U) < 0.17 * s.E, solution: s => ({ t: to(bisect(t => swingAt(s.amp, s.depth, t).height - s.drop / 2, 0, 0.45), 0.01) }) },
      level: { prompt: 'Place the peg so that the bob swings out until the short string is level.', check: s => s.depth > 0.04 && s.far > 86, solution: s => { const amp = clamp(s.amp, 48, 86); return { amp, peg: floor(100 * cos(amp * DEG)) / 100, t: 0 }; } }
    },
    build(fig) {
      const [topBox, lowBox] = rows(0.58, 0.42);
      const A = plot(fig, { box: topBox, x: [-1.12, 1.62], y: [-1.22, 0.1], equal: true, pad: { l: 8, r: 8, t: 10, b: 4 } });
      const B = plot(fig, { box: lowBox, x: () => [0, SWING_TIME * (fig.narrow ? 1.17 : 1.1)], y: s => [0, 3.1 * s.weight], pad: { l: 34, r: 14, t: 28, b: 22 } });
      const bob = s => (s.q <= 0 || s.depth === 0 ? [sin(s.q), -cos(s.q)] : [(1 - s.depth) * sin(s.q), -s.depth - (1 - s.depth) * cos(s.q)]);
      const COL = [1.36, 1.54];
      A.frame({ grid: false, xAxis: false, yAxis: false });
      A.draw((s, { px, X, Y, m }) => {
        const arc = (r, y, a, b) => range(41).map(i => { const q = lerp(a, b, i / 40); return px(r * sin(q), y - r * cos(q)); });
        const left = arc(1, 0, -s.amp * DEG, 0);
        const right = arc(1 - s.depth, -s.depth, 0, s.far * DEG);
        const top = -1 + s.drop;
        return [
          { d: pathOf(left) + pathOf(right), stroke: 'muted', width: 1.75, dash: '2 6' },
          { d: `M${X(-1.08)} ${Y(top)}H${X(COL[1])}`, stroke: 'ink', width: 1.75, dash: '2 6' },
          { d: `M${X(bob(s)[0])} ${Y(-1 + s.height)}H${X(COL[0])}`, hue: 'teal', stroke: 'hue', width: 1.75, dash: '2 6' },
          { d: `M${X(-0.16)} ${Y(0)}H${X(0.16)}`, stroke: 'ink', width: 4, marks: [[X(0), Y(0)]] }
        ];
      });
      /* The column has the height of the bob in it: what is missing up to the release level has become speed. */
      const block = (from, up, hue) => A.draw((s, { X, Y }) => { const [a, b] = [Y(from(s)), Y(up(s))]; return a - b > 0.6 ? { d: `M${X(COL[0])} ${a}V${b}H${X(COL[1])}V${a}Z`, hue, fill: 'solid', stroke: 'ink', width: 1.75, marks: range(6).map(i => [X(COL[0]), lerp(a, b, i / 5)]) } : null; });
      block(() => -1, s => -1 + s.U / s.weight, 'teal');
      block(s => -1 + s.U / s.weight, s => -1 + s.drop, 'persimmon');
      A.label([(COL[0] + COL[1]) / 2, -1], 'energy', { text: true, size: 'sm', prefer: 's', r: 5, pin: true });
      const FORCE = 0.33;
      A.segment([0, 0], s => (s.q > 0 && s.depth > 0 ? [0, -s.depth] : bob(s)), { stroke: 'ink', width: 3 });
      A.segment(s => [0, -s.depth], bob, { stroke: 'ink', width: 3, show: s => s.q > 0 && s.depth > 0 });
      A.vector(bob, s => { const b = bob(s); return [b[0], b[1] - FORCE]; }, { hue: 'iris', label: { tex: 'mg', prefer: 'e', optional: true } });
      A.vector(bob, s => { const b = bob(s); const k = FORCE * s.tension / s.weight; return [b[0] - k * sin(s.q), b[1] + k * cos(s.q)]; }, { hue: 'iris', width: 4.5, label: { tex: 'T', prefer: s => (s.q > 0 ? 'ne' : 'nw'), optional: true } });
      A.point(bob, { hue: 'cobalt', r: 12, key: true });
      A.point(s => [0, -s.depth], { r: 5, show: s => s.t > 0 && s.depth > 0.005 });

      B.frame({ xLabel: 't\\ (\\mathrm{s})', step: s => [2, 10 * max(1, round(s.weight / 10))] });
      B.title('Tension (N), dotted: weight', { corner: 'ne', hue: 'iris' });
      B.segment(s => [0, s.weight], s => [SWING_TIME, s.weight], { stroke: 'muted', width: 2, dash: '2 6' });
      B.draw((s, { px }) => {
        const run = swingRun(s.amp, s.depth);
        const pts = [];
        for (let i = 0; i < run.rows.length; i += 5) { const [q, v, len] = run.rows[i]; pts.push(px(i * run.h, s.weight * (cos(q) + v * v * len / G))); }
        const cut = ceil(s.t / (5 * run.h));
        return [{ d: pathOf(pts), hue: 'iris', stroke: 'hue', width: s.t > 0 ? 1.75 : 3, opacity: s.t > 0 ? 0.55 : 1, marks: pts.filter((_, i) => i % 3 === 0) }, { d: s.t > 0 ? pathOf(pts.slice(0, cut)) : '', hue: 'iris', stroke: 'hue', width: 3.5 }];
      });
      B.point(s => [s.t, s.tension], { hue: 'iris', r: 6.5 });
      timeKnob(B, 't', 0, { step: 0.05, show: s => s.t > 0 });
      A.knob('amp', s => [-sin(s.amp * DEG), -cos(s.amp * DEG)], p => clamp(atan2(-p[0], -p[1]) / DEG, 10, 90), { snap: 1, step: 1, hue: 'cobalt', show: s => s.t === 0, name: 'Release angle', valueText: s => `${num(s.amp, 0)} degrees` });
      A.knob('peg', s => [0, -s.depth], p => clamp(-p[1], 0, 0.7), { axis: 'y', snap: 0.01, step: 0.02, hue: 'ink', show: s => s.t === 0, name: 'Peg', valueText: s => `${num(s.depth)} meters below the pivot` });
    }
  }));

  /* ---------- A push feeds a swing ---------- */
  const PEAK = c => 1 / (2 * c);
  W.register(Object.assign(stage(430, 404), {
    id: 'mech.damped-driven',
    title: 'When does a push feed the swing?',
    tags: ['mechanics', 'oscillator', 'resonance', 'damping', 'power', 'landau-mechanics::mechanics-oscillations'],
    params: {
      w: { default: 1.2, min: 0.4, max: 4, step: 0.05, label: 'Push frequency in radians per second' },
      c: { default: 0.5, min: 0.2, max: 2, step: 0.1, label: 'Damping in newton seconds per meter' },
      t: { default: 0, min: 0, max: PUSH_TIME, label: 'Time in seconds' }
    },
    derive(s) {
      const run = pushedRun(s.w, s.c);
      const [x, v, work, heat] = readAt(run, s.t);
      const turn = TAU / s.w;
      const back = readAt(run, max(0, s.t - turn));
      const { amp, lag } = steadyPush(s.w, s.c);
      const power = meanPower(s.w, s.c);
      return { x, v, push: cos(s.w * s.t), turn, work, heat, stored: (v * v + STIFF * x * x) / 2, given: s.t >= turn ? work - back[2] : power * turn, burnt: s.t >= turn ? heat - back[3] : power * turn, amp, lag, power, share: power / PEAK(s.c) };
    },
    controls: [
      { type: 'play', key: 't', label: 'Push', duration: 24000 },
      { type: 'slider', key: 'c', label: 'Damping $c$', unit: ' N·s/m', digits: 1 },
      rewind()
    ],
    readout: [
      { label: 'Work per swing', value: s => `${num(s.given)} J`, hue: 'iris' },
      { label: 'Heat per swing', value: s => `${num(s.burnt)} J`, hue: 'rose' },
      { label: 'Mean power', value: s => `${num(s.power)} W`, hue: 'persimmon' }
    ],
    describe: s => `A cart of 1 kilogram on a spring of 4 newtons per meter, with a damper of ${num(s.c, 1)} newton seconds per meter. A push of up to 1 newton swings at ${num(s.w)} radians per second. The cart's own frequency is 2. At ${num(s.t, 1)} seconds the cart is at ${num(s.x)} meters and the push is ${num(s.push)} newtons. ${s.t >= s.turn ? 'During the last swing' : 'Once the motion is steady,'} the push gives ${num(s.given)} joules and the damper turns ${num(s.burnt)} joules into heat per swing. The steady mean power is ${num(s.power)} watts, ${num(100 * s.share, 0)} percent of the most this damping allows.`,
    goals: {
      feed: { prompt: 'Find the push frequency that feeds in energy fastest.', check: s => s.share > 0.985, solution: { w: 2 } },
      half: { prompt: 'Find a push frequency that feeds in half of the greatest power.', check: s => abs(s.share - 0.5) < 0.055, solution: s => ({ w: to((s.c + sqrt(s.c * s.c + 4 * STIFF)) / 2, 0.05) }) },
      balance: { prompt: 'Run the clock until the work given in one swing leaves again as heat.', check: s => s.t >= s.turn && abs(s.given - s.burnt) < 0.05 * s.given, solution: s => ({ c: max(s.w < 0.7 ? 1.2 : 0.4, s.c), t: PUSH_TIME }) }
    },
    build(fig) {
      const [topBox, lowBox] = rows(0.36, 0.64);
      const [loopBox, curveBox] = split(lowBox);
      const A = plot(fig, { box: topBox, x: [-3.3, 3.3], y: [0, 1.6], pad: { l: 4, r: 4, t: 6, b: 16 } });
      const wide = fig.follow(s => 1.25 * max(0.35, s.amp), 'glide');
      const L = plot(fig, { box: loopBox, x: () => [-wide(), wide()], y: [-1.35, 1.35], pad: { l: 8, r: 8, t: 30, b: 10 } });
      const high = fig.follow(s => PEAK(s.c), 'glide');
      const R = plot(fig, { box: curveBox, x: [0, 4.2], y: () => [0, 1.1 * high()], pad: { l: 34, r: 12, t: 30, b: 26 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      A.draw((s, { px, X, m, ctx }) => {
        const [, y] = px(0, 0);
        const [, top] = px(0, 1.15);
        const [left] = ctx.px([m.l, 0]);
        const [right] = ctx.px([m.r, 0]);
        const wall = X(-3);
        const size = fig.narrow ? 40 : 52;
        const tall = fig.narrow ? 36 : 44;
        const edge = X(s.x) - size / 2;
        const [ys, yd] = [y - 10 - 0.72 * tall, y - 10 - 0.18 * tall];
        const mid = lerp(wall, X(0) - size / 2, 0.5);
        return floorPaint(left, right, y).concat([
          { d: `M${wall} ${y}V${top - 8}`, stroke: 'ink', width: 4 },
          { d: `M${X(0)} ${y - 4}V${top - 8}`, stroke: 'muted', width: 1.75, dash: '2 6' },
          { d: coil(wall, edge, ys, 6, 9), hue: 'teal', stroke: 'hue', width: 2.25 },
          { d: `M${wall} ${yd}H${mid - 14}M${mid + 16} ${yd - 6}H${mid - 14}V${yd + 6}H${mid + 16}M${mid + clamp((edge - (X(0) - size / 2)) * 0.12, -9, 9)} ${yd - 5}v10m0 -5H${edge}`, hue: 'rose', stroke: 'hue', width: 2.25 }
        ], cartPaint(X(s.x), y, size, tall, 'cobalt'));
      }, { key: true });
      const level = k => s => [s.x, (10 + k * (fig.narrow ? 36 : 44)) / A.map(s).sy];
      A.arrow(s => [s.x + sign(s.push) * (fig.narrow ? 20 : 26) / A.map(s).sx, level(0.5)(s)[1]], s => [(fig.narrow ? 50 : 78) * s.push, 0], { hue: 'iris', width: 4.5, show: s => abs(s.push) > 0.06, label: { tex: 'F', prefer: 'n', optional: true } });
      A.arrow(level(1.28), s => [(fig.narrow ? 30 : 46) * s.v, 0], { hue: 'persimmon', width: 3.5, show: s => abs(s.v) > 0.08, label: { tex: 'v', prefer: s => (s.v > 0 ? 'e' : 'w'), optional: true } });

      /* In one swing the point circles an area, and that area is the work of the push. */
      L.frame({ numbers: false, xLabel: 'x', grid: false, room: 26 });
      L.title('Push against place', { corner: 'nw', hue: 'iris' });
      L.draw((s, { px }) => {
        const shape = range(121).map(i => { const a = TAU * i / 120; return px(s.amp * cos(a - s.lag), cos(a)); });
        const run = pushedRun(s.w, s.c);
        const from = max(0, s.t - s.turn);
        const n = 140;
        const trail = s.t > 0 ? range(n + 1).map(i => { const q = lerp(from, s.t, i / n); return px(readAt(run, q)[0], cos(s.w * q)); }) : [];
        return [{ d: pathOf(shape, true), hue: 'iris', fill: s.t > 0 ? 0.1 : 0.22, stroke: 'hue', width: s.t > 0 ? 1.5 : 3, dash: s.t > 0 ? '3 5' : undefined }, { d: pathOf(trail), hue: 'iris', stroke: 'hue', width: 3.5 }];
      });
      L.point(s => [s.x, s.push], { hue: 'cobalt', r: 6.5, show: s => s.t > 0 });
      L.label([0, 0], s => `${num(s.power * s.turn)} J`, { text: true, size: 'sm', hue: 'iris', prefer: 'c', show: s => s.t === 0 && s.amp * sin(s.lag) / wide() > 0.42, halo: true, optional: true });

      R.frame({ xLabel: '\\omega', step: s => [1, high() > 1.6 ? 1 : high() > 0.7 ? 0.5 : 0.1], room: 26 });
      R.title('Mean power (W)', { corner: 'nw', hue: 'persimmon' });
      R.segment([2, 0], () => [2, 1.02 * high()], { stroke: 'muted', width: 1.75, dash: '2 6' });
      R.area((w, s) => (w < 0 ? 0 : meanPower(w, s.c)), 0, [0, 4.4], { hue: 'persimmon', fill: 0.14 });
      R.curve((w, s) => (w < 0 ? NaN : meanPower(w, s.c)), { hue: 'persimmon', width: 3.5 });
      R.knob('w', s => [s.w, s.power], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'persimmon', name: 'Push frequency', valueText: s => `${num(s.w)} radians per second, mean power ${num(s.power)} watts` });
    }
  }));

  /* ---------- Two pendulums pass their energy across ---------- */
  const joules = (v, digits = 0) => `${num(1000 * v, digits)} mJ`;
  W.register(Object.assign(stage(440, 404), {
    id: 'mech.coupled-modes',
    title: 'Two pendulums share one spring',
    tags: ['mechanics', 'normal modes', 'coupled oscillators', 'energy', 'beats', 'landau-mechanics::mechanics-normal-modes'],
    params: {
      a: { default: 20, min: -25, max: 25, step: 1, label: 'Start of the first bob in centimeters' },
      b: { default: 5, min: -25, max: 25, step: 1, label: 'Start of the second bob in centimeters' },
      len: { default: 1, min: 0.6, max: 1.3, step: 0.05, label: 'Length of the second string in meters' },
      k: { default: 2, min: 0.5, max: 6, step: 0.5, label: 'Stiffness of the spring in newtons per meter' },
      ahead: { default: true, label: 'Draw the energy of the whole run, also of the time to come' },
      t: { default: 0, min: 0, max: PAIR_TIME, label: 'Time in seconds' }
    },
    derive(s) {
      const now = pairAt(s.a / 100, s.b / 100, s.len, s.k, s.t);
      const all = now.e1 + now.e2 + now.es;
      const { fast, slow } = pairModes(s.len, s.k);
      const peaks = pairPeaks(s.a / 100, s.b / 100, s.len, s.k);
      return Object.assign(now, { all, share: all > 0 ? now.e2 / all : 0, fast, slow, most: peaks.most, strain: peaks.strain });
    },
    controls: [
      { type: 'play', key: 't', label: 'Let go', duration: 24000 },
      { type: 'slider', key: 'len', label: 'Second string', unit: ' m', digits: 2 },
      { type: 'slider', key: 'k', label: 'Spring $k$', unit: ' N/m', digits: 1 },
      rewind()
    ],
    readout: [
      { label: 'First', value: s => joules(s.e1), hue: 'cobalt' },
      { label: 'Spring', value: s => joules(s.es), hue: 'iris' },
      { label: 'Second', value: s => joules(s.e2), hue: 'persimmon' }
    ],
    describe: s => `Two bobs of 1 kilogram hang on strings of 1 meter and ${num(s.len)} meters. A spring of ${num(s.k, 1)} newtons per meter joins them. They start ${num(s.a, 0)} and ${num(s.b, 0)} centimeters from rest. At ${num(s.t, 1)} seconds they sit at ${num(100 * s.x1, 0)} and ${num(100 * s.x2, 0)} centimeters. The first bob holds ${joules(s.e1)}, the spring ${joules(s.es)}, and the second bob ${joules(s.e2)}, which stands for millijoules. The total stays at ${joules(s.all)}. The model holds for small swings without drag.`,
    goals: {
      together: { prompt: 'Start both bobs so that the spring never stretches.', check: s => abs(s.a) >= 5 && s.strain < 0.001, solution: s => { const v = abs(s.a) < 5 ? 15 : s.a; return { len: 1, a: v, b: v, t: 0 }; } },
      against: { prompt: 'Start both bobs so that they always mirror each other.', check: s => abs(s.a) >= 5 && s.a === -s.b && abs(s.len - 1) < 0.01, solution: s => { const v = abs(s.a) < 5 ? 15 : s.a; return { len: 1, a: v, b: -v, t: 0 }; } },
      handover: { prompt: 'Pull only the first bob aside. Run the clock until the second bob holds nearly all of the energy.', check: s => s.b === 0 && abs(s.a) >= 5 && s.share > 0.9, solution: s => { const a = abs(s.a) < 5 ? 20 : s.a; return { len: 1, a, b: 0, t: pairPeaks(a / 100, 0, 1, s.k).when }; } },
      keep: { prompt: 'Pull only the first bob aside. Choose the second string so that the first bob always keeps more than half of the energy.', check: s => s.b === 0 && abs(s.a) >= 5 && s.most + s.strain < 0.5, solution: s => ({ len: 0.6, k: min(1.5, s.k), a: abs(s.a) < 5 ? 20 : s.a, b: 0, t: 0 }) }
    },
    build(fig) {
      const [topBox, lowBox] = rows(0.56, 0.44);
      const A = plot(fig, { box: topBox, x: [-1.02, 1.02], y: [-1.42, 0.06], equal: true, pad: { l: 6, r: 6, t: 10, b: 6 } });
      const B = plot(fig, { box: lowBox, x: [0, PAIR_TIME], y: [0, 1], pad: { l: 12, r: 12, t: 32, b: 24 } });
      const HANG = [-0.42, 0.42];
      const length = (s, i) => (i ? s.len : 1);
      const bob = i => s => { const x = i ? s.x2 : s.x1; const l = length(s, i); return [HANG[i] + x, -sqrt(l * l - x * x)]; };
      A.frame({ grid: false, xAxis: false, yAxis: false });
      A.draw((s, { px, X, Y }) => {
        const [p, q] = [px(...bob(0)(s)), px(...bob(1)(s))];
        const tick = i => `M${X(HANG[i])} ${Y(0)}V${Y(-length(s, i) - 0.16)}`;
        return [
          { d: tick(0) + tick(1), stroke: 'muted', width: 1.75, dash: '2 6' },
          { d: `M${X(-0.85)} ${Y(0)}H${X(0.85)}`, stroke: 'ink', width: 5 },
          { d: [0, 1].map(i => pathOf([px(HANG[i], 0), i ? q : p])).join(''), stroke: 'ink', width: 2.75 },
          { d: coilTo(p, q, 6, 10), hue: 'iris', stroke: 'hue', width: clamp(1.4 + 0.45 * s.k, 1.5, 4) }
        ];
      }, { key: true });
      const still = s => s.t === 0;
      A.point(bob(0), { hue: 'cobalt', r: 12, show: s => s.t > 0 });
      A.point(bob(1), { hue: 'persimmon', r: 12, show: s => s.t > 0 });

      /* Three bands that always fill the same height: the energy moves and none is lost. */
      B.frame({ grid: false, xAxis: false, yAxis: false });
      const bands = memo((a, b, len, k) => range(481).map(i => { const e = pairAt(a / 100, b / 100, len, k, PAIR_TIME * i / 480); const all = e.e1 + e.e2 + e.es || 1; return [e.e1 / all, (e.e1 + e.es) / all]; }));
      B.draw((s, { px, m }) => {
        if (s.all < 1e-12) return null;
        let list = bands(s.a, s.b, s.len, s.k).map((e, i) => [PAIR_TIME * i / 480, e]);
        if (!s.ahead) {
          /* Only the past, closed by a narrow column that shows the present shares. */
          const now = [s.e1 / s.all, (s.e1 + s.es) / s.all];
          list = list.filter(q => q[0] < s.t).concat([[s.t, now], [s.t + 7 / m.sx, now]]);
        }
        const line = f => list.map(([t, e]) => px(t, f(e)));
        const band = (low, high, hue) => ({ d: pathOf(line(low).concat(line(high).reverse()), true), hue, fill: 'solid', stroke: false });
        return [band(() => 0, e => e[0], 'cobalt'), band(e => e[0], e => e[1], 'iris'), band(e => e[1], () => 1, 'persimmon')];
      }, { layer: 'fill', quiet: true });
      B.draw((s, { px }) => (s.t > 0 && s.ahead ? { d: pathOf([px(s.t, 0), px(s.t, 1)]), stroke: 'paper', width: 4 } : null), { quiet: true });
      B.title('Energy over time: first bob, spring, second bob', { corner: 'nw', show: () => !fig.narrow });
      B.title('Who holds the energy?', { corner: 'nw', show: () => fig.narrow });
      footText(fig, B, () => [0, 6, 12, 18, 24].map(v => [v, v === 24 ? '24 s' : String(v)]));
      B.knob('t', s => [s.t, 0.5], p => p[0], { axis: 'x', step: 0.2, hue: 'ink', show: s => s.t > 0, name: 'Time', valueText: s => `${num(s.t, 1)} seconds, second bob holds ${num(100 * s.share, 0)} percent` });
      ['a', 'b'].forEach((key, i) => A.knob(key, bob(i), p => 100 * (p[0] - HANG[i]), { axis: 'x', snap: 1, step: 1, hue: i ? 'persimmon' : 'cobalt', show: still, name: `Start of the ${i ? 'second' : 'first'} bob`, valueText: s => `${num(s[key], 0)} centimeters` }));
    }
  }));

  /* ---------- The action of a path ---------- */
  W.register(Object.assign(stage(440, 404), {
    id: 'mech.action-paths',
    title: 'Which motion does nature choose?',
    tags: ['mechanics', 'action', 'lagrangian', 'variational', 'landau-mechanics::mechanics-lagrange'],
    params: {
      mode: { default: 'throw', options: Object.keys(FALLS), label: 'Moving body' },
      a: { default: 0.7, min: -1.2, max: 1.2, step: 0.05, label: 'Bend in the middle in meters' },
      b: { default: -0.25, min: -0.8, max: 0.8, step: 0.05, label: 'Bend in the first quarter in meters' },
      dur: { default: 1, min: 0.6, max: 2.4, step: 0.02, label: 'Length of the spring motion in seconds' },
      clock: { default: 0, min: 0, max: 1, label: 'Share of the motion completed' }
    },
    derive(s) {
      const T = s.mode === 'throw' ? 1.2 : s.dur;
      const [A, B] = bowl(s.mode, T);
      const least = action(s.mode, 0, 0, T);
      const extra = A * s.a * s.a + B * s.b * s.b;
      const time = s.clock * T;
      return { T, middle: A, quarter: B, real: least, extra, S: least + extra, time, y: bent(s.mode, s.a, s.b, T, time), yReal: bent(s.mode, 0, 0, T, time) };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Body', hideLabel: true, options: Object.keys(FALLS).map(value => ({ value, label: FALLS[value].label })), animate: null },
      { type: 'play', key: 'clock', label: 'Move', duration: 3000 },
      { type: 'slider', key: 'dur', label: 'Duration', unit: ' s', digits: 2, show: s => s.mode === 'spring' },
      rewind('clock')
    ],
    readout: [
      { label: 'Your action', value: s => `${num(s.S)} J·s`, hue: 'cobalt' },
      { label: 'Real motion', value: s => `${num(s.real)} J·s` },
      { label: 'Difference', value: s => `${s.extra > 0.005 ? '+' : ''}${num(s.extra)} J·s`, hue: 'iris' }
    ],
    describe: s => `${s.mode === 'throw' ? 'A ball of 1 kilogram is thrown up and caught after 1.2 seconds' : `A ball of 1 kilogram on a spring of 4 newtons per meter moves for ${num(s.T)} seconds`}. Height is drawn against time, with both ends fixed. Your path bends ${num(s.a)} meters from the real motion in the middle and has ${num(s.b)} meters of sideways bend. Its action is ${num(s.S)} joule seconds, and the real motion has ${num(s.real)}. Bending the middle ${s.middle > 0.01 ? 'raises' : s.middle < -0.01 ? 'lowers' : 'hardly changes'} the action. Arrows show the extra force a hand would need to keep the ball on your path.`,
    goals: {
      least: { prompt: 'Bend the path of the thrown ball until its action is as small as it can be.', check: s => s.mode === 'throw' && s.extra < 0.025, solution: { mode: 'throw', a: 0, b: 0 } },
      below: { prompt: 'With the spring, find a path whose action is lower than that of the real motion.', check: s => s.mode === 'spring' && s.extra < -0.05, solution: { mode: 'spring', dur: 2.2, a: 0.8, b: 0 } },
      flat: { prompt: 'With the spring, choose the duration at which bending the middle does not change the action.', check: s => s.mode === 'spring' && abs(s.middle) < 0.045, solution: { mode: 'spring', dur: 1.58 } }
    },
    build(fig) {
      const [topBox, lowBox] = rows(0.58, 0.42);
      const [areaBox, bowlBox] = split(lowBox, 0.52);
      const frameOf = s => (s.mode === 'throw' ? [-0.45, 3.1] : [-2.15, 2.15]);
      const Yr = fig.follow(frameOf, 'glide');
      const Tr = fig.follow(s => s.T, 'glide');
      const A = plot(fig, { box: topBox, x: () => [-0.13 * Tr(), 1.2 * Tr()], y: () => Yr(), pad: { l: 8, r: 10, t: 12, b: 10 } });
      /* Both lower panes stretch with their graph, which stays under the title for every path. */
      const density = (q, s) => (q < 0 || q > s.T ? NaN : lagrangian(s.mode, s.a, s.b, s.T, q));
      const over = (a, s) => s.middle * a * a + s.quarter * s.b * s.b;
      const ends = (base, list) => [min(-base[0], 1.04 * min(...list)), max(base[1], 1.04 * max(...list))];
      const Lr = fig.follow(s => ends(s.mode === 'throw' ? [34, 34] : [4, 4], range(41).map(i => lagrangian(s.mode, s.a, s.b, s.T, s.T * i / 40))), 'glide');
      const Sr = fig.follow(s => ends([2.6, 4], [over(0, s), over(1.25, s)]), 'glide');
      const L = plot(fig, { box: areaBox, x: () => [0, Tr()], y: () => Lr(), pad: { l: 10, r: 10, t: 32, b: 8 } });
      const S = plot(fig, { box: bowlBox, x: [-1.35, 1.35], y: () => Sr(), pad: { l: 8, r: 8, t: 32, b: 8 } });
      const path = (q, s) => bent(s.mode, s.a, s.b, s.T, q);
      const real = (q, s) => bent(s.mode, 0, 0, s.T, q);
      const inside = f => (q, s) => (q < -1e-9 || q > s.T + 1e-9 ? NaN : f(q, s));
      A.frame({ yAxis: false, numbers: 'x', step: [0.5, 1], xLabel: 't\\ (\\mathrm{s})' });
      A.title('Height over time', { corner: 'ne' });
      A.curve(inside(real), { hue: 'muted', width: 7, opacity: 0.4 });
      A.curve(inside(path), { hue: 'cobalt', width: 4, key: true });
      /* What a hand would have to add to gravity or to the spring. On the real motion nothing is missing. */
      const hand = (s, q) => { const w = n => pow(n * PI / s.T, 2) - pow(FALLS[s.mode].rate, 2); return -w(1) * s.a * sin(PI * q / s.T) - w(2) * s.b * sin(TAU * q / s.T); };
      [1, 2, 3, 4, 5, 6, 7].forEach(i => {
        const q = s => s.T * i / 8;
        A.arrow(s => [q(s), path(q(s), s)], s => [0, clamp((s.mode === 'throw' ? 6 : 9) * hand(s, q(s)), -70, 70)], { hue: 'iris', width: 2.75, show: s => abs(hand(s, q(s))) > 0.9 });
      });
      [0, 1].forEach(k => A.point(s => [k * s.T, path(k * s.T, s)], { r: 7 }));
      /* The ball itself moves on a vertical rail beside the graph. */
      const RAIL = s => -0.075 * s.T;
      A.draw((s, { X, Y, m }) => ({ d: `M${X(RAIL(s))} ${Y(m.y[0])}V${Y(m.y[1])}`, stroke: 'muted', width: 3, opacity: 0.6, marks: range(9).map(i => [X(RAIL(s)), Y(lerp(m.y[0], m.y[1], i / 8))]) }));
      A.segment(s => [RAIL(s), s.y], s => [s.time, s.y], { hue: 'cobalt', width: 1.75, dash: '2 6', show: s => s.clock > 0 });
      A.point(s => [RAIL(s), s.yReal], { hue: 'muted', r: 8, open: true, show: s => s.clock > 0 && abs(s.y - s.yReal) > 0.05 });
      A.point(s => [RAIL(s), s.y], { hue: 'cobalt', r: 10 });
      A.point(s => [s.time, s.y], { hue: 'cobalt', r: 7, show: s => s.clock > 0 });

      L.frame({ yAxis: false, numbers: false, grid: false });
      L.title('Kinetic − potential', { corner: 'nw' });
      L.area(density, 0, s => [0, s.clock > 0 ? s.time : s.T], { hue: 'persimmon', hueBelow: 'teal', fill: 0.45 });
      L.curve(density, { stroke: 'ink', width: 2.25 });

      S.frame({ numbers: false, grid: false, room: 26 });
      S.title('Action', { corner: 'nw', hue: 'iris' });
      S.curve(over, { hue: 'iris', width: 3.25, domain: [-1.25, 1.25] });
      S.segment([-1.25, 0], [1.25, 0], { stroke: 'muted', width: 2, dash: '2 6' });
      S.point([0, 0], { hue: 'muted', r: 6 });
      S.point(s => [s.a, over(s.a, s)], { hue: 'cobalt', r: 7.5 });

      const free = s => s.clock === 0;
      const mid = s => [s.T / 2, path(s.T / 2, s)];
      A.knob('a', mid, (p, s) => p[1] - real(s.T / 2, s), { axis: 'y', snap: 0.05, step: 0.05, hue: 'cobalt', show: free, name: 'Middle of the path', valueText: s => `bent ${num(s.a)} meters, action ${num(s.S)}` });
      A.knob('b', s => [s.T / 4, path(s.T / 4, s)], (p, s) => p[1] - real(s.T / 4, s) - s.a * sin(PI / 4), { axis: 'y', snap: 0.05, step: 0.05, hue: 'cobalt', show: free, name: 'First quarter of the path', valueText: s => `bent ${num(s.b)} meters, action ${num(s.S)}` });
    }
  }));

  /* ====================================================================================================
     Orbits, frames, and collisions
     ==================================================================================================== */

  /* ---------- An orbit from one push ---------- */
  const PARTS = 12;
  /* Points of equal-time wedges. A free orbit is cut at the end of its span. */
  const wedges = memo((vx, vy) => {
    const o = orbit(vx, vy);
    const cuts = range(PARTS + 1).map(i => (o.bound && i === PARTS ? TAU / sqrt(-2 * o.energy / SUN) : o.when(o.span * i / PARTS)));
    return range(PARTS).map(i => range(25).map(j => { const p = o.at(lerp(cuts[i], cuts[i + 1], j / 24)); return [p.x, p.y]; }));
  }, 40);
  const planetAt = memo((vx, vy, clock) => { const o = orbit(vx, vy); return o.at(o.when(clock * o.span)); }, 4);
  W.register(Object.assign(stage(430, 404), {
    id: 'mech.kepler',
    title: 'One push decides the orbit',
    tags: ['mechanics', 'orbits', 'gravity', 'kepler', 'angular momentum', 'landau-mechanics::mechanics-symmetry-orbits'],
    params: {
      vx: { default: 6, min: -25, max: 25, step: 0.5, label: 'Starting speed away from the Sun in km/s' },
      vy: { default: 32, min: 12, max: 46, step: 0.5, label: 'Starting speed across in km/s' },
      clock: { default: 0, min: 0, max: 1, label: 'Share of the period completed' }
    },
    derive(s) {
      const o = orbit(s.vx, s.vy);
      const p = planetAt(s.vx, s.vy, s.clock);
      const speed = hypot(p.vx, p.vy);
      return { e: o.e, near: o.near, far: o.far, period: o.period, bound: o.bound, x: p.x, y: p.y, r: p.r, speed, ux: p.vx, uy: p.vy, K: speed * speed / 2, U: -SUN / p.r, E: o.energy, wedge: o.spin * o.span / PARTS / 2, time: s.clock * o.span };
    },
    controls: [
      { type: 'play', key: 'clock', label: 'Orbit', duration: 9000 },
      rewind('clock')
    ],
    readout: [
      { label: 'Speed', value: s => `${num(s.speed, 1)} km/s`, hue: 'persimmon' },
      { label: 'Distance', value: s => `${num(s.r)} AU` },
      { label: 'Period', value: s => (s.bound ? `${num(s.period)} years` : 'never returns') },
      { label: 'Each wedge', value: s => `${num(s.wedge, 3)} AU²`, hue: 'cobalt' }
    ],
    describe: s => `A planet starts 1 astronomical unit from the Sun at ${num(hypot(s.vx, s.vy), 1)} kilometers per second. ${s.bound ? `Its orbit is an ellipse with eccentricity ${num(s.e)}. The distance runs from ${num(s.near)} to ${num(s.far)} astronomical units and one round takes ${num(s.period)} years.` : `Its path has eccentricity ${num(s.e)} and never returns.`} Now it is ${num(s.r)} units from the Sun and moves at ${num(s.speed, 1)} kilometers per second. The line from the Sun sweeps ${num(s.wedge, 3)} square units in each of the twelve equal time steps. The Sun is held fixed and other planets are left out.`,
    goals: {
      circle: { prompt: 'Give the planet a push that makes its orbit a circle.', check: s => s.e < 0.03, solution: { vx: 0, vy: 30, clock: 0 } },
      double: { prompt: 'Make the orbit reach exactly twice the starting distance from the Sun, 2 AU.', check: s => s.bound && abs(s.far - 2) < 0.07, solution: { vx: 0, vy: 34.4, clock: 0 } },
      escape: { prompt: 'Push so hard that the planet never comes back.', check: s => !s.bound, solution: { vx: 0, vy: 43, clock: 0 } },
      fastest: { prompt: 'Stop the planet where it moves fastest.', check: s => s.clock > 0 && s.bound && s.e > 0.1 && s.r < 1.04 * s.near, solution: s => { const go = s.e > 0.1 && s.bound ? { vx: s.vx, vy: s.vy } : { vx: 0, vy: 25 }; return Object.assign(go, { clock: nearestShare(go.vx, go.vy) }); } }
    },
    build(fig) {
      const [topBox, lowBox] = rows(0.77, 0.23);
      /* The view widens once the planet moves, so the knob keeps a steady scale while it is dragged. */
      const zoom = fig.follow(s => (s.clock === 0 ? 1 : s.bound ? clamp(s.far / 2.15, 1, 5) : 2.4), 'glide');
      const A = plot(fig, { box: topBox, x: () => [-2.35 * zoom(), 1.6 * zoom()], y: () => [-1.66 * zoom(), 1.66 * zoom()], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const low = fig.follow(s => -1.06 * SUN / clamp(s.near, 0.25, 1), 'glide');
      const B = plot(fig, { box: lowBox, x: () => [low(), 0.2 * -low()], y: [0, 1], pad: { l: 12, r: 12, t: 28, b: 8 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      A.draw((s, { px }) => wedges(s.vx, s.vy).map((list, i) => {
        const now = s.clock > 0 && i === min(PARTS - 1, floor(s.clock * PARTS));
        const first = s.clock > 0 && i === 0;
        return { d: pathOf([px(0, 0)].concat(list.map(p => px(...p))), true), hue: 'cobalt', fill: now || first ? 0.5 : i % 2 ? 0.07 : 0.2, stroke: false };
      }), { layer: 'fill', quiet: true });
      A.draw((s, { px }) => { const pts = [].concat(...wedges(s.vx, s.vy)).map(p => px(...p)); return { d: pathOf(pts, s.bound), hue: 'cobalt', stroke: 'hue', width: 3.25, marks: pts.filter((_, i) => i % 3 === 0) }; }, { key: true });
      A.point([0, 0], { hue: 'marigold', r: 13, stroke: 'ink' });
      A.label([0, 0], 'Sun', { text: true, size: 'sm', prefer: 'sw', r: 15, optional: true });
      const here = s => [s.x, s.y];
      const PER = 0.021;
      A.vector(here, s => [s.x + PER * zoom() * s.ux, s.y + PER * zoom() * s.uy], { hue: 'persimmon', show: s => s.clock > 0 });
      A.point(here, { hue: 'cobalt', r: 9.5, show: s => s.clock > 0 });
      A.vector([1, 0], s => [1 + PER * s.vx, PER * s.vy], { hue: 'persimmon', show: s => s.clock === 0 });
      A.point([1, 0], { hue: 'cobalt', r: 9.5, show: s => s.clock === 0 });
      A.label([1, 0], '1 AU', { text: true, size: 'sm', prefer: 'se', r: 12, optional: true, show: s => s.clock === 0 });

      /* Potential energy runs left from zero; kinetic energy brings back a part of it. The end never moves. */
      B.frame({ grid: false, xAxis: false, yAxis: false });
      B.title(s => (s.E < 0 ? 'Energy: bound, below zero' : 'Energy: free, above zero'), { corner: 'nw' });
      B.draw((s, { X, Y, m }) => {
        const high = 0.36 * m.sy;
        const bar = (a, b, y, hue) => { const [p, q] = [max(X(m.x[0]) - 4, X(min(a, b))), X(max(a, b))]; return { d: `M${p} ${Y(y) - high / 2}H${q}V${Y(y) + high / 2}H${p}Z`, hue, fill: 'solid', stroke: 'ink', width: 1.75 }; };
        return [bar(s.U, 0, 0.76, 'teal'), bar(s.U, s.E, 0.26, 'persimmon'), { d: `M${X(0)} ${Y(1.04)}V${Y(-0.02)}`, stroke: 'muted', width: 2, dash: '2 5' }, { d: `M${X(s.E)} ${Y(0.54)}V${Y(-0.08)}`, stroke: 'ink', width: 3.5 }];
      }, { quiet: true });
      B.label(s => [max(s.U, low()) / 2, 0.76], 'potential', { text: true, size: 'sm', hue: 'paper', prefer: 'c', pin: true });
      B.label(s => [(max(s.U, low()) + s.E) / 2, 0.26], 'kinetic', { text: true, size: 'sm', hue: 'paper', prefer: 'c', pin: true, show: s => (s.E - max(s.U, low())) * B.map(s).sx > 56 });
      A.knob(null, s => [1 + PER * s.vx, PER * s.vy], null, {
        hue: 'persimmon', step: 0.5 * PER, show: s => s.clock === 0, name: 'Starting velocity', valueText: s => `${num(s.vx, 1)} away and ${num(s.vy, 1)} across, in kilometers per second`,
        to: p => ({ vx: clamp(to((p[0] - 1) / PER, 0.5), -25, 25), vy: clamp(to(p[1] / PER, 0.5), 12, 46) })
      });
    }
  }));
  function nearestShare(vx, vy) {
    const o = orbit(vx, vy);
    let best = 0;
    let least = Infinity;
    for (let i = 1; i <= 400; i++) { const p = o.at(o.when(o.span * i / 400)); if (p.r < least) { least = p.r; best = i / 400; } }
    return best;
  }

  /* ---------- Distance as a motion in one dimension ---------- */
  W.register(Object.assign(stage(400, 404), {
    id: 'mech.effective-potential',
    title: 'Why the planet does not fall in',
    tags: ['mechanics', 'effective potential', 'orbits', 'angular momentum', 'central force', 'landau-mechanics::mechanics-symmetry-orbits'],
    params: {
      kind: { default: 'planet', options: Object.keys(CENTERS), label: 'Central pull' },
      spin: { default: 1, min: 0.8, max: 1.3, step: 0.05, label: 'Angular momentum, compared with a circle at the reference distance' },
      extra: { default: 0.3, min: 0, max: 1, step: 0.02, label: 'Energy above the lowest possible' },
      clock: { default: 0, min: 0, max: 1, label: 'Share of the run completed' }
    },
    derive(s) {
      const c = CENTERS[s.kind];
      const { E, near, far } = between(s.kind, s.spin, s.extra);
      const [r, v, angle] = readAt(radialRun(s.kind, s.spin, s.extra), s.clock * c.span);
      return { E, near, far, r, angle, home: c.home(s.spin), low: effective(s.kind, c.home(s.spin), s.spin), Veff: effective(s.kind, r, s.spin), radial: c.inertia * v * v / 2, turning: c.spinning(r, s.spin), ratio: far / near, time: s.clock * c.span };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Pull', hideLabel: true, options: Object.keys(CENTERS).map(value => ({ value, label: CENTERS[value].label })), animate: null },
      { type: 'play', key: 'clock', label: 'Run', duration: 12000 },
      { type: 'slider', key: 'spin', label: 'Angular momentum $L$', digits: 2, unit: '×' },
      rewind('clock')
    ],
    readout: [
      { label: 'Nearest', value: s => `${num(s.near)} ${CENTERS[s.kind].dist}` },
      { label: 'Farthest', value: s => (Number.isFinite(s.far) ? `${num(s.far)} ${CENTERS[s.kind].dist}` : 'no limit') },
      { label: 'Energy', value: s => `${num(s.E, CENTERS[s.kind].digits)} ${CENTERS[s.kind].unit}` }
    ],
    describe: s => { const c = CENTERS[s.kind]; const d = s.kind === 'planet' ? 'astronomical units' : 'meters'; return `${s.kind === 'planet' ? 'A planet moves around the Sun.' : 'A puck of half a kilogram circles on a table without friction. Its string runs through a hole to a hanging weight of half a kilogram.'} The effective potential adds the pull toward the center and the energy that the turning needs. It is lowest at ${num(s.home)} ${d}. The energy is ${num(s.E, c.digits)} ${c.long}. ${s.extra < 0.004 ? 'The distance never changes, so the orbit is a circle.' : Number.isFinite(s.far) ? `The distance moves between ${num(s.near)} and ${num(s.far)} ${d}.` : `The body comes no closer than ${num(s.near)} ${d} and then leaves for good.`} Now the distance is ${num(s.r)} ${d}.`; },
    goals: {
      circle: { prompt: 'Lower the energy until the distance from the center never changes.', check: s => s.extra < 0.004, solution: { extra: 0, clock: 0 } },
      triple: { prompt: 'Make the farthest distance three times the nearest.', check: s => abs(s.ratio - 3) < 0.13, solution: s => ({ extra: to(bisect(x => { const b = between(s.kind, s.spin, x); return min(99, b.far / b.near) - 3; }, 0.001, 0.79), 0.005), clock: 0 }) },
      leave: { prompt: 'Give the planet enough energy to leave the Sun for good.', check: s => s.kind === 'planet' && s.E >= 0, solution: { kind: 'planet', extra: 0.84, clock: 0 } }
    },
    build(fig) {
      const upper = (w, h, narrow) => (narrow ? [0, 0.52 * h + GAP / 2, w, h] : [0, 0, 0.55 * w - GAP / 2, h]);
      const lower = (w, h, narrow) => (narrow ? [0, 0, w, 0.52 * h - GAP / 2] : [0.55 * w + GAP / 2, 0, w, h]);
      const is = s => CENTERS[s.kind];
      const Xr = fig.follow(s => is(s).r, 'glide');
      const Yr = fig.follow(s => is(s).y, 'glide');
      const A = plot(fig, { box: upper, x: () => Xr(), y: () => Yr(), pad: { l: 10, r: 10, t: 12, b: 8 } });
      const reach = fig.follow(s => (s.kind === 'planet' ? clamp(1.12 * (Number.isFinite(s.far) ? s.far : 3), 1.15, 3.9) : clamp(1.12 * s.far, 0.45, 1.6)), 'glide');
      const B = plot(fig, { box: lower, x: () => [-reach(), reach()], y: () => [-reach(), reach()], equal: true, pad: { l: 8, r: 8, t: 8, b: 8 } });
      const total = (r, s) => (r > 0.01 ? effective(s.kind, r, s.spin) : NaN);
      A.frame({ grid: false, xLabel: 'r', numbers: 'x', step: s => is(s).step });
      A.title(s => `Energy (${is(s).unit})`, { corner: 'se', show: s => s.kind === 'planet' });
      A.title(s => `Energy (${is(s).unit})`, { corner: 'ne', show: s => s.kind !== 'planet' });
      A.curve((r, s) => (r > 0.01 ? is(s).pull(r) : NaN), { hue: 'teal', width: 2.25, dash: '3 6' });
      A.curve((r, s) => (r > 0.01 ? is(s).spinning(r, s.spin) : NaN), { hue: 'iris', width: 2.25, dash: '3 6' });
      A.curve(total, { stroke: 'ink', width: 3.5, key: true });
      A.label(s => (s.kind === 'planet' ? [2.35, is(s).spinning(2.35, s.spin)] : [1.05, is(s).spinning(1.05, s.spin)]), 'turning', { text: true, size: 'sm', hue: 'iris', prefer: 'n', r: 6, optional: true, priority: 2 });
      A.label(s => (s.kind === 'planet' ? [1.62, is(s).pull(1.62)] : [0.62, is(s).pull(0.62)]), s => (s.kind === 'planet' ? 'gravity' : 'hanging weight'), { text: true, size: 'sm', hue: 'teal', prefer: 'se', r: 7, optional: true, priority: 2 });
      const right = s => (Number.isFinite(s.far) ? s.far : 9);
      A.draw((s, { X, Y, m }) => [{ d: `M${X(max(0, m.x[0]))} ${Y(s.E)}H${X(m.x[1])}`, stroke: 'ink', width: 1.5, dash: '2 6' }, { d: s.extra > 0.002 ? `M${X(s.near)} ${Y(s.E)}H${X(right(s))}` : '', hue: 'persimmon', stroke: 'hue', width: 3 }]);
      const shown = s => s.r < Xr()[1];
      A.segment(s => [s.r, s.Veff], s => [s.r, s.E], { hue: 'persimmon', width: 6, show: shown });
      A.point(s => [s.r, min(s.Veff, s.E)], { hue: 'cobalt', r: 9.5, show: shown });
      A.knob('extra', s => [0.93 * Xr()[1], s.E], (p, s) => (p[1] - s.low) / is(s).far(s.spin), { axis: 'y', snap: 0.01, step: 0.02, hue: 'persimmon', show: s => s.clock === 0, name: 'Energy', valueText: s => `${num(s.E, is(s).digits)} ${is(s).long}, distance from ${num(s.near)} to ${Number.isFinite(s.far) ? num(s.far) : 'no limit'}` });

      /* The same distance in the plane: the body stays inside the ring of allowed distances. */
      B.frame({ grid: false, xAxis: false, yAxis: false });
      const round2 = (px, r) => { const [x, y] = px(0, 0); const q = abs(px(r, 0)[0] - x); return ring([x, y], Number(q.toFixed(2))); };
      B.draw((s, { px, m }) => { const far = min(right(s), 4 * m.x[1]); return [{ d: s.extra > 0.002 ? round2(px, far) + round2(px, s.near) : '', hue: 'persimmon', fill: 0.13, stroke: false, 'fill-rule': 'evenodd' }, { d: round2(px, s.near) + (Number.isFinite(s.far) ? round2(px, s.far) : ''), hue: 'persimmon', stroke: 'hue', width: 1.75, dash: '3 6' }]; }, { layer: 'fill', quiet: true });
      const spot = (s, r, a) => [r * cos(a), r * sin(a)];
      B.draw((s, { px }) => {
        const run = radialRun(s.kind, s.spin, s.extra);
        const until = s.clock > 0 ? s.clock * is(s).span : (s.kind === 'planet' ? is(s).span : 0.6 * is(s).span);
        const n = min(run.rows.length - 1, floor(until / run.h));
        const pts = run.rows.slice(0, n + 1).filter((_, i) => i % 2 === 0 || i === n).map(q => px(...spot(s, q[0], q[2])));
        const last = readAt(run, until);
        return { d: pathOf(pts.concat([px(...spot(s, last[0], last[2]))])), hue: 'cobalt', stroke: 'hue', width: s.clock > 0 ? 3 : 2, opacity: s.clock > 0 ? 1 : 0.55, marks: pts.filter((_, i) => i % 8 === 0) };
      });
      const body = s => spot(s, s.r, s.angle);
      const seen = s => s.r < 1.08 * reach();
      B.segment([0, 0], body, { stroke: 'ink', width: 2, show: seen });
      B.point([0, 0], { hue: s => (s.kind === 'planet' ? 'marigold' : 'ink'), stroke: 'ink', r: s => (s.kind === 'planet' ? 11 : 6) });
      B.point(body, { hue: 'cobalt', r: 9.5, show: seen });
    }
  }));

  /* ---------- One slide seen from the floor and from the turntable ---------- */
  W.register(Object.assign(stage(400, 410), {
    id: 'mech.rotating-frame',
    title: 'Straight for one, curved for the other',
    tags: ['mechanics', 'rotating frame', 'coriolis', 'centrifugal', 'inertial frame', 'landau-mechanics::mechanics-noninertial-frames'],
    params: {
      w: { default: 0.8, min: -1.5, max: 1.5, step: 0.05, label: 'Turning rate of the table in radians per second' },
      u: { default: 1.6, min: -3, max: 3, step: 0.05, label: 'Launch velocity across in meters per second' },
      v: { default: 0, min: -3, max: 3, step: 0.05, label: 'Launch velocity upward in meters per second' },
      clock: { default: 0, min: 0, max: 1, label: 'Share of the slide completed' }
    },
    derive(s) {
      const T = slideTime(s.u, s.v);
      const time = s.clock * T;
      const p = riding(s.w, s.u, s.v, time);
      return { T, time, ground: p.ground, place: p.place, ride: p.speed, coriolis: p.coriolis, outward: p.outward, speed: hypot(s.u, s.v), rideSpeed: hypot(...p.speed), cor: hypot(...p.coriolis), cen: hypot(...p.outward), miss: nearCatch(s.w, s.u, s.v) };
    },
    controls: [
      { type: 'play', key: 'clock', label: 'Slide', duration: 4500 },
      { type: 'slider', key: 'w', label: 'Table turns at', unit: ' rad/s', digits: 2 },
      rewind('clock')
    ],
    readout: [
      { label: 'Coriolis', value: s => `${num(s.cor)} m/s²`, hue: 'iris' },
      { label: 'Centrifugal', value: s => `${num(s.cen)} m/s²`, hue: 'teal' },
      { label: 'Speed on the table', value: s => `${num(s.rideSpeed)} m/s`, hue: 'persimmon' }
    ],
    describe: s => `A puck slides without friction over a turntable of radius 2 meters that turns at ${num(s.w)} radians per second. Seen from the floor it moves in a straight line at ${num(s.speed)} meters per second. At ${num(s.time)} seconds it is at (${num(s.ground[0])}, ${num(s.ground[1])}) for the floor and at (${num(s.place[0])}, ${num(s.place[1])}) for someone riding the table. The rider sees a speed of ${num(s.rideSpeed)} meters per second and needs a Coriolis acceleration of ${num(s.cor)} and a centrifugal acceleration of ${num(s.cen)} to explain the curve. No real force acts along the table. The puck passes the catcher at a distance of ${num(s.miss)} meters.`,
    goals: {
      catch: { prompt: 'The catcher rides on the far side of the turning table. Aim so that the puck arrives in their hands.', check: s => abs(s.w) > 0.25 && s.speed > 0.3 && s.miss < 0.17, solution: s => { const w = abs(s.w) > 0.25 ? s.w : 0.8; const [u, v] = leadThrow(w, clamp(s.speed, 1.4, 2.8)); return { w, u, v, clock: 0 }; } },
      circle: { prompt: 'No force acts, yet the rider sees the puck go around in a circle. Find the launch that does it.', check: s => abs(s.w) > 0.25 && s.speed < 0.04, solution: s => ({ w: abs(s.w) > 0.25 ? s.w : 0.8, u: 0, v: 0, clock: 0 }) },
      rest: { prompt: 'Let the puck go so that it rests for the rider at the start.', check: s => abs(s.w) > 0.25 && hypot(s.u, s.v + SPOT * s.w) < 0.06, solution: s => { const w = abs(s.w) > 0.25 ? s.w : 0.8; return { w, u: 0, v: to(-SPOT * w, 0.05), clock: 0 }; } }
    },
    build(fig) {
      const half = k => (w, h, narrow) => (narrow ? (k ? [0, 0, w, h / 2 - GAP / 2] : [0, h / 2 + GAP / 2, w, h]) : (k ? [w / 2 + GAP / 2, 0, w, h] : [0, 0, w / 2 - GAP / 2, h]));
      const span = { x: [-2.1, 2.1], y: [-2.1, 2.1], equal: true, pad: narrow => (narrow ? { l: 6, r: 6, t: 6, b: 6 } : { l: 6, r: 6, t: 26, b: 6 }) };
      const A = plot(fig, Object.assign({ box: half(0) }, span));
      const B = plot(fig, Object.assign({ box: half(1) }, span));
      const PER = 0.42;
      const list = (s, f) => range(121).map(i => f(riding(s.w, s.u, s.v, s.T * i / 120)));
      const done = s => floor(120 * s.clock);
      const table = (P, turned) => P.draw((s, { px, m }) => {
        const a = turned ? s.w * s.time : 0;
        const spokes = range(4).map(i => { const q = a + PI * i / 4; return pathOf([px(DISK * cos(q), DISK * sin(q)), px(-DISK * cos(q), -DISK * sin(q))]); }).join('');
        return [{ d: ring(px(0, 0), Number((DISK * m.sx).toFixed(2))), hue: 'teal', fill: 0.12, stroke: 'ink', width: 2.25 }, { d: spokes, hue: 'teal', stroke: 'hue', width: 1.5, opacity: 0.45 }];
      }, { layer: 'fill', quiet: true });
      [A, B].forEach((P, k) => { P.frame({ grid: false, xAxis: false, yAxis: false }); table(P, !k); });
      A.title('From the floor', { corner: 'nw' });
      B.title('Riding the table', { corner: 'nw' });
      const trail = (P, f, fresh) => P.draw((s, { px }) => {
        const pts = list(s, p => f(p, s)).map(p => px(...p));
        return [{ d: pathOf(pts), hue: 'cobalt', stroke: 'hue', width: 2, dash: '3 6', opacity: 0.8, marks: pts.filter((_, i) => i % 5 === 0) }, { d: s.clock > 0 ? pathOf(pts.slice(0, done(s) + 1).concat([px(...f(riding(s.w, s.u, s.v, s.time), s))])) : '', hue: 'cobalt', stroke: 'hue', width: 4 }];
      }, { key: fresh });
      trail(A, p => p.ground);
      trail(B, p => p.place, true);
      const catcher = s => turnBy([SPOT, 0], s.w * s.time);
      const grab = { hue: 'jade', r: 10, stroke: 'ink' };
      A.point(catcher, grab);
      B.point([SPOT, 0], grab);
      /* The word stands beside the disk when there is room, and otherwise inside it, clear of the rim. */
      A.label(() => (fig.narrow ? [DISK, 0] : [SPOT - 0.5, -0.44]), 'catcher', { text: true, size: 'sm', prefer: () => (fig.narrow ? 'e' : 'c'), r: () => (fig.narrow ? 7 : 0), optional: true, show: s => s.clock === 0 });
      B.arrow(s => s.place, s => s.coriolis.map(v => 13 * v), { hue: 'iris', width: 3, show: s => s.cor > 0.25 });
      B.arrow(s => s.place, s => s.outward.map(v => 13 * v), { hue: 'teal', width: 3, show: s => s.cen > 0.25 });
      B.vector(s => s.place, s => [s.place[0] + PER * s.ride[0], s.place[1] + PER * s.ride[1]], { hue: 'persimmon', width: 3, show: s => s.rideSpeed > 0.1 });
      A.vector(s => s.ground, s => [s.ground[0] + PER * s.u, s.ground[1] + PER * s.v], { hue: 'persimmon', width: 3, show: s => s.speed > 0.1 });
      A.point(s => s.ground, { hue: 'cobalt', r: 8.5 });
      B.point(s => s.place, { hue: 'cobalt', r: 8.5 });
      A.knob(null, s => [-SPOT + PER * s.u, PER * s.v], null, {
        hue: 'persimmon', step: 0.1 * PER, show: s => s.clock === 0, name: 'Launch velocity', valueText: s => `${num(s.u)} across and ${num(s.v)} upward, in meters per second`,
        to: (p, s) => {
          const v = [(p[0] + SPOT) / PER, p[1] / PER];
          const home = [0, -SPOT * s.w].find(q => hypot(v[0], v[1] - q) < 0.09);
          if (home !== undefined) return { u: 0, v: to(home, 0.05) };
          const size = hypot(...v);
          const k = size > 3 ? 3 / size : 1;
          return { u: to(v[0] * k, 0.05), v: to(v[1] * k, 0.05) };
        }
      });
    }
  }));

  /* ---------- Two carts meet ---------- */
  const FIRST = 2;
  const HIT_TIME = 4;
  const HITS = [-2.4, 1.5];
  const BUMP = 0.8;
  const speeds = (s, shift) => [s.u1 - shift, s.u2 - shift, s.v1 - shift, s.v2 - shift];
  W.register(Object.assign(stage(460, 408), {
    id: 'mech.collision',
    title: 'What survives a collision?',
    tags: ['mechanics', 'collision', 'momentum', 'center of mass', 'energy', 'landau-mechanics::mechanics-symmetry-orbits'],
    params: {
      m2: { default: 1, min: 0.5, max: 6, step: 0.5, label: 'Mass of the second cart in kilograms' },
      u1: { default: 2, min: 0, max: 3, step: 0.1, label: 'Velocity of the first cart in meters per second' },
      u2: { default: -0.5, min: -3, max: 1, step: 0.1, label: 'Velocity of the second cart in meters per second' },
      e: { default: 0.6, min: 0, max: 1, step: 0.05, label: 'Bounce: share of the closing speed that returns' },
      view: { default: 'track', options: ['track', 'center'], label: 'Point of view' },
      ahead: { default: true, label: 'Show the outcome before the carts meet' },
      t: { default: 0, min: 0, max: HIT_TIME, label: 'Time in seconds' }
    },
    derive(s) {
      const { V, v1, v2 } = collide(FIRST, s.m2, s.u1, s.u2, s.e);
      const close = s.u1 - s.u2;
      const when = close > 0.05 ? (HITS[1] - HITS[0] - BUMP) / close : Infinity;
      const before = (FIRST * s.u1 * s.u1 + s.m2 * s.u2 * s.u2) / 2;
      const after = (FIRST * v1 * v1 + s.m2 * v2 * v2) / 2;
      return { V, v1, v2, when, before, after, heat: max(0, before - after), lost: before > 1e-9 ? 1 - after / before : 0, momentum: FIRST * s.u1 + s.m2 * s.u2, told: s.ahead ? s.t === 0 || s.t > when : s.t > when, shift: s.view === 'center' ? V : 0 };
    },
    controls: [
      { type: 'play', key: 't', label: 'Run', duration: 5000 },
      { type: 'segmented', key: 'view', label: 'Point of view', hideLabel: true, options: [{ value: 'track', label: 'Track' }, { value: 'center', label: 'Center of mass' }], animate: null },
      { type: 'slider', key: 'e', label: 'Bounce $e$', digits: 2 },
      { type: 'slider', key: 'm2', label: 'Second mass', unit: ' kg', digits: 1, hue: 'persimmon' },
      rewind()
    ],
    readout: [
      { label: 'After: first', value: s => (s.ahead || s.told ? `${num(s.v1 - s.shift)} m/s` : '?'), hue: 'cobalt' },
      { label: 'Second', value: s => (s.ahead || s.told ? `${num(s.v2 - s.shift)} m/s` : '?'), hue: 'persimmon' },
      { label: 'Heat', value: s => (s.ahead || s.told ? `${num(s.heat)} J` : '?'), hue: 'rose' }
    ],
    describe: s => `A cart of 2 kilograms moves at ${num(s.u1, 1)} and a cart of ${num(s.m2, 1)} kilograms at ${num(s.u2, 1)} meters per second on a track without friction. ${!Number.isFinite(s.when) ? 'They never meet.' : `They meet after ${num(s.when)} seconds${s.ahead || s.told ? ` and leave at ${num(s.v1)} and ${num(s.v2)} meters per second` : ''}.`} The total momentum stays at ${num(s.momentum)} kilogram meters per second, and the center of mass keeps moving at ${num(s.V)}. ${s.ahead || s.told ? `Of ${num(s.before)} joules of kinetic energy, ${num(s.heat)} joules become heat and sound.` : `The kinetic energy is ${num(s.before)} joules.`} The view is ${s.view === 'center' ? 'from the center of mass, where the total momentum is zero' : 'from the track'}.`,
    goals: {
      stop: { prompt: 'Let the first cart hit a resting second cart and stop dead.', check: s => abs(s.u2) < 0.01 && s.u1 >= 0.5 && abs(s.v1) < 0.05, solution: s => ({ m2: 2, u1: max(1, s.u1), u2: 0, e: 1, t: 0 }) },
      rebound: { prompt: 'Make the first cart bounce back from a resting second cart.', check: s => abs(s.u2) < 0.01 && s.u1 >= 0.5 && s.v1 < -0.15, solution: s => ({ m2: 5, u1: max(1, s.u1), u2: 0, e: 1, t: 0 }) },
      half: { prompt: 'Hit a resting cart so that exactly half of the kinetic energy becomes heat.', check: s => abs(s.u2) < 0.01 && s.u1 >= 0.5 && abs(s.lost - 0.5) < 0.02, solution: s => ({ m2: 2, u1: max(1, s.u1), u2: 0, e: 0, t: 0 }) },
      all: { prompt: 'Turn all of the kinetic energy into heat.', check: s => s.before > 0.5 && s.lost > 0.985, solution: s => { const u1 = clamp(s.u1, 1, 1.5 * s.m2); return { u1, u2: -FIRST * u1 / s.m2, e: 0, t: 0 }; } }
    },
    build(fig) {
      const [topBox, midBox, lowBox] = fig.narrow ? rows(0.29, 0.39, 0.32) : rows(0.25, 0.43, 0.32);
      const [pushBox, heatBox] = split(lowBox);
      const X = [-3.9, 3.9];
      const A = plot(fig, { box: topBox, x: X, y: [0, 1], pad: { l: 4, r: 4, t: 6, b: 14 } });
      const B = plot(fig, { box: midBox, x: X, y: [0, HIT_TIME], pad: { l: 4, r: 4, t: 30, b: 8 } });
      const place = (s, i, t) => HITS[i] + (i ? s.u2 : s.u1) * min(t, s.when) + (t > s.when ? (i ? s.v2 : s.v1) * (t - s.when) : 0);
      const seen = (s, i, t) => place(s, i, t) - s.shift * t;
      const middle = (s, t) => (FIRST * HITS[0] + s.m2 * HITS[1]) / (FIRST + s.m2) + (s.V - s.shift) * t;
      const tall = (m, s) => ((fig.narrow ? 15 : 18) * sqrt(m) + 4) * clamp(A.map(s).sy / 62, 0.55, 1);
      const wide = s => BUMP * A.map(s).sx;
      A.frame({ grid: false, xAxis: false, yAxis: false });
      A.draw((s, { px, X: x, m, ctx }) => {
        const [, y] = px(0, 0);
        const [left] = ctx.px([m.l, 0]);
        const [right] = ctx.px([m.r, 0]);
        return floorPaint(left, right, y).concat(cartPaint(x(seen(s, 0, s.t)), y, wide(s) - 2, tall(FIRST, s), 'cobalt'), cartPaint(x(seen(s, 1, s.t)), y, wide(s) - 2, tall(s.m2, s), 'persimmon'));
      }, { key: true });
      const speedNow = (s, i) => (s.t > s.when ? (i ? s.v2 : s.v1) : i ? s.u2 : s.u1) - s.shift;
      const PER = fig.narrow ? 14 : 24;
      const roof = (s, i) => (10 + tall(i ? s.m2 : FIRST, s) + clamp(A.map(s).sy / 5, 8, 13)) / A.map(s).sy;
      [0, 1].forEach(i => A.arrow(s => [seen(s, i, s.t), roof(s, i)], s => [PER * speedNow(s, i), 0], { hue: i ? 'persimmon' : 'cobalt', width: 3.5, show: s => abs(speedNow(s, i)) > 0.06 }));
      A.label(s => [seen(s, 0, s.t), (10 + tall(FIRST, s) / 2) / A.map(s).sy], '2 kg', { text: true, size: 'sm', hue: 'paper', prefer: 'c', pin: true, show: s => abs(seen(s, 0, s.t)) < 3.5 && !fig.narrow });
      A.label(s => [seen(s, 1, s.t), (10 + tall(s.m2, s) / 2) / A.map(s).sy], s => `${short(s.m2)} kg`, { text: true, size: 'sm', hue: 'paper', prefer: 'c', pin: true, show: s => abs(seen(s, 1, s.t)) < 3.5 && s.m2 >= 1 && !fig.narrow });

      /* Time runs upward. Each cart draws a bent line, and their center of mass draws a straight one. */
      B.frame({ step: [1, 1], numbers: false, xAxis: false, yAxis: false });
      B.title('Time runs upward', { corner: 'nw' });
      B.draw((s, { px }) => {
        /* Without a look ahead, the lines end at the present time. */
        const end = s.ahead ? HIT_TIME : max(s.t, 0.02);
        const line = i => pathOf([0, min(s.when, end), end].map(t => px(seen(s, i, t) + (i ? -1 : 1) * BUMP / 2, t)));
        const marks = i => range(17).map(k => { const t = end * k / 16; return px(seen(s, i, t) + (i ? -1 : 1) * BUMP / 2, t); });
        return [{ d: pathOf([px(middle(s, 0), 0), px(middle(s, end), end)]), stroke: 'ink', width: 2.25, dash: '3 6', marks: range(17).map(k => px(middle(s, end * k / 16), end * k / 16)) }, { d: line(0), hue: 'cobalt', stroke: 'hue', width: 3.5, marks: marks(0) }, { d: line(1), hue: 'persimmon', stroke: 'hue', width: 3.5, marks: marks(1) }];
      });
      B.segment(s => [X[0], s.t], s => [X[1], s.t], { stroke: 'muted', width: 1.75, dash: '2 6', show: s => s.t > 0 });
      [0, 1].forEach(i => B.point(s => [seen(s, i, s.t) + (i ? -1 : 1) * BUMP / 2, s.t], { hue: i ? 'persimmon' : 'cobalt', r: 6, show: s => (s.t > 0 || !s.ahead) && abs(seen(s, i, s.t)) < 4.2 }));
      B.title('Dashed: center of mass', { corner: 'ne' });

      /* Momentum as arrows laid tip to tail: both rows end at the same place. */
      const C = plot(fig, { box: pushBox, x: s => { const list = [0, FIRST * (s.u1 - s.shift), s.momentum - (FIRST + s.m2) * s.shift, FIRST * (s.v1 - s.shift)]; const [lo, hi] = [min(...list), max(...list)]; const room = max(1.5, hi - lo); return [lo - 0.12 * room, lo + 1.12 * room]; }, y: [0, 1], pad: { l: 10, r: 10, t: 30, b: 10 } });
      C.frame({ grid: false, xAxis: false, yAxis: false });
      C.title('Momentum', { corner: 'nw' });
      const total = s => s.momentum - (FIRST + s.m2) * s.shift;
      [[0.78, s => FIRST * (s.u1 - s.shift)], [0.22, s => FIRST * (s.v1 - s.shift)]].forEach(([y, first], k) => {
        const seenRow = s => k === 0 || s.told;
        C.vector([0, y + 0.09], s => [first(s), y + 0.09], { hue: 'cobalt', width: 4, head: 11, show: s => seenRow(s) && abs(first(s)) > 0.03 });
        C.vector(s => [first(s), y - 0.09], s => [total(s), y - 0.09], { hue: 'persimmon', width: 4, head: 11, show: s => seenRow(s) && abs(total(s) - first(s)) > 0.03 });
      });
      C.segment(s => [total(s), 0], s => [total(s), 1.02], { stroke: 'ink', width: 2, dash: '2 5' });
      C.segment([0, 0], [0, 1.02], { stroke: 'muted', width: 1.5 });

      const D = plot(fig, { box: heatBox, x: [0, 1], y: [0, 1], pad: { l: 12, r: 12, t: 30, b: 10 } });
      D.frame({ grid: false, xAxis: false, yAxis: false });
      D.title('Kinetic energy', { corner: 'nw' });
      D.draw((s, { X: x, Y, m }) => {
        const energy = (a, b) => [FIRST * a * a / 2, s.m2 * b * b / 2];
        const [u1, u2, v1, v2] = speeds(s, s.shift);
        const start = energy(u1, u2);
        const end = energy(v1, v2);
        const all = start[0] + start[1];
        if (all < 1e-9) return null;
        const high = 0.32 * m.sy;
        const bar = (y, parts) => { let at = 0; return parts.map(([v, hue, fill]) => { const [p, q] = [x(at / all), x((at + v) / all)]; at += v; return q - p > 0.7 ? { d: `M${p} ${Y(y) - high / 2}H${q}V${Y(y) + high / 2}H${p}Z`, hue, fill, stroke: 'ink', width: 1.75 } : null; }); };
        return bar(0.78, [[start[0], 'cobalt', 'solid'], [start[1], 'persimmon', 'solid']]).concat(s.told ? bar(0.22, [[end[0], 'cobalt', 'solid'], [end[1], 'persimmon', 'solid'], [max(0, all - end[0] - end[1]), 'rose', 0.25]]) : []);
      }, { quiet: true });
      D.label(s => { const [u1, u2] = speeds(s, s.shift); const all = (FIRST * u1 * u1 + s.m2 * u2 * u2) / 2; return [1 - min(1, all > 0 ? s.heat / all : 0), 0.22]; }, 'heat', { text: true, size: 'sm', hue: 'rose', prefer: 'e', r: 5, pin: true, show: s => { const [u1, u2] = speeds(s, s.shift); const all = (FIRST * u1 * u1 + s.m2 * u2 * u2) / 2; return s.told && all > 0 && s.heat / all * D.map(s).sx > 40; } });
      const aim1 = i => s => [seen(s, i, 0) + PER * speedNow(s, i) / A.map(s).sx, roof(s, i)];
      ['u1', 'u2'].forEach((key, i) => A.knob(key, aim1(i), (p, s) => (p[0] - seen(s, i, 0)) * A.map(s).sx / PER, { axis: 'x', snap: 0.1, step: 0.1, hue: i ? 'persimmon' : 'cobalt', show: s => s.t === 0 && s.view === 'track', name: `Velocity of the ${i ? 'second' : 'first'} cart`, valueText: s => `${num(s[key], 1)} meters per second` }));
    }
  }));

  /* ====================================================================================================
     Rolling, flows of states, fastest ramps, scattering, and new coordinates
     ==================================================================================================== */

  /* ---------- A wheel that grips, and a race of rollers ---------- */
  const TRIP = TURNS * TAU * WHEEL;
  const LANES = ['own', 'block', 'ball', 'disk', 'ring'];
  const LANE_HUE = { own: 'cobalt', block: 'muted', ball: 'jade', disk: 'marigold', ring: 'rose' };
  const slopeUnit = [cos(RAMP.angle * DEG), -sin(RAMP.angle * DEG)];
  const FALL = G * RAMP.long * sin(RAMP.angle * DEG);
  /* A roller in screen pixels, turned by the angle a. */
  function rollerPaint(kind, [x, y], r, a, hub, hue) {
    const spot = (k, turn) => [x + k * r * cos(a + turn), y + k * r * sin(a + turn)];
    const line = (k, turn) => pathOf([spot(k, turn), spot(k, turn + PI)]);
    const rim = ring([x, y], Number(r.toFixed(2)));
    if (kind === 'ring') return [{ d: rim, hue, stroke: 'hue', width: 5 }, { d: pathOf([spot(0.8, 0), spot(1.2, 0)]), stroke: 'ink', width: 3 }];
    if (kind === 'disk') return [{ d: rim, hue, fill: 'solid', stroke: 'ink', width: 1.75 }, { d: line(1, 0) + line(1, PI / 2), stroke: 'ink', width: 1.5 }];
    if (kind === 'ball') return [{ d: rim, hue, fill: 'solid', stroke: 'ink', width: 1.75 }, { d: `M${spot(1, 0.4).join(' ')}Q${x} ${y} ${spot(1, PI - 0.4).join(' ')}`, stroke: 'paper', width: 2 }];
    return [{ d: rim, hue, fill: 0.18, stroke: 'hue', width: 2.5 }, { d: line(1, 0), stroke: 'ink', width: 1.5 }, { d: ring(spot(hub, 0), 4) + ring(spot(hub, PI), 4), fill: 'ink', stroke: false }];
  }
  W.register(Object.assign(stage(430, 408), {
    id: 'mech.rolling',
    title: 'The point that stands still',
    tags: ['mechanics', 'rolling', 'rigid body', 'moment of inertia', 'cycloid', 'constraint', 'landau-analytical-mechanics::constraints-rolling', 'landau-mechanics::mechanics-rigid-bodies'],
    params: {
      mode: { default: 'wheel', options: ['wheel', 'race'], label: 'Scene' },
      spin: { default: 0.6, min: 0, max: 2, step: 0.05, label: 'Rim speed divided by hub speed' },
      hub: { default: 0.9, min: 0, max: 1, step: 0.01, label: 'Distance of the weights from the axle as a share of the radius' },
      clock: { default: 0, min: 0, max: 1, label: 'Share of the run completed' }
    },
    derive(s) {
      const mark = rimMark(s.spin, s.clock * TRIP);
      const beta = s.hub * s.hub;
      const time = s.clock * (s.mode === 'wheel' ? TRIP : rampTime(1));
      const way = b => min(RAMP.long, rampAcc(b) * time * time / 2);
      const down = way(beta) / RAMP.long;
      return { mark, travel: s.clock * TRIP, markSpeed: hypot(mark.vx, mark.vy), slip: 1 - s.spin, beta, time, own: way(beta), finish: rampTime(beta), forward: FALL * down / (1 + beta), turning: FALL * down * beta / (1 + beta), left: FALL * (1 - down) };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Scene', hideLabel: true, options: [{ value: 'wheel', label: 'One wheel' }, { value: 'race', label: 'Race' }], animate: null },
      { type: 'play', key: 'clock', label: 'Roll', duration: 5000 },
      { type: 'slider', key: 'spin', label: 'Rim speed', unit: ' m/s', digits: 2, show: s => s.mode === 'wheel' },
      { type: 'slider', key: 'hub', label: 'Weights at', unit: ' R', digits: 2, show: s => s.mode === 'race' },
      rewind('clock')
    ],
    readout: [
      { label: 'Hub', value: () => '1.00 m/s', show: s => s.mode === 'wheel' },
      { label: 'Contact point', value: s => `${num(s.slip)} m/s`, hue: 'rose', show: s => s.mode === 'wheel' },
      { label: 'Mark', value: s => `${num(s.markSpeed)} m/s`, hue: 'marigold', show: s => s.mode === 'wheel' },
      { label: 'Your time', value: s => `${num(s.finish)} s`, hue: 'cobalt', show: s => s.mode === 'race' },
      { label: 'Ball', value: () => `${num(rampTime(0.4))} s`, hue: 'jade', show: s => s.mode === 'race' },
      { label: 'Disk', value: () => `${num(rampTime(0.5))} s`, hue: 'marigold', show: s => s.mode === 'race' }
    ],
    describe: s => (s.mode === 'wheel'
      ? `A wheel of radius 0.3 meters moves right. Its hub moves at 1 meter per second and its rim turns at ${num(s.spin)} meters per second. The point that touches the ground moves at ${num(s.slip)} meters per second, so the wheel ${abs(s.slip) < 0.03 ? 'grips and rolls' : s.slip > 0 ? 'skids forward' : 'spins on the spot too fast'}. The top moves at ${num(1 + s.spin)} meters per second. The mark on the rim moves at ${num(s.markSpeed)} meters per second after ${num(s.time)} seconds.`
      : `Five bodies of 1 kilogram start together on a ramp 3 meters long that is tilted by 15 degrees. The block slides without friction and the others roll without slipping. Your roller carries its mass at ${num(s.hub)} of its radius and needs ${num(s.finish)} seconds. The block needs ${num(rampTime(0))}, the ball ${num(rampTime(0.4))}, the disk ${num(rampTime(0.5))}, and the ring ${num(rampTime(1))} seconds. Now your roller has gone ${num(s.own)} meters. It holds ${num(s.left)} joules of height, ${num(s.forward)} of forward motion, and ${num(s.turning)} of spinning.`),
    goals: {
      grip: { prompt: 'Set the rim speed so that the wheel rolls without skidding.', check: s => s.mode === 'wheel' && abs(s.slip) < 0.03, solution: { mode: 'wheel', spin: 1 } },
      top: { prompt: 'Let the wheel roll. Stop when the mark moves twice as fast as the hub.', check: s => s.mode === 'wheel' && abs(s.slip) < 0.03 && s.markSpeed > 1.96, solution: { mode: 'wheel', spin: 1, clock: 1 / (2 * TURNS) } },
      between: { prompt: 'In the race, place the weights so that your roller beats the disk and loses to the ball.', check: s => s.mode === 'race' && s.beta > 0.415 && s.beta < 0.485, solution: { mode: 'race', hub: 0.67, clock: 0 } },
      slide: { prompt: 'In the race, make your roller as fast as the block that slides without friction.', check: s => s.mode === 'race' && s.beta < 0.0125, solution: { mode: 'race', hub: 0.05, clock: 0 } }
    },
    build(fig) {
      const wheel = s => s.mode === 'wheel';
      const race = s => s.mode === 'race';
      const [closeBox, pathBox] = rows(0.6, 0.4);
      const [rampBox, barBox] = rows(0.76, 0.24);
      const PER = 0.2;

      /* Close up: the camera follows the hub, and the ground runs past below. */
      const A = plot(fig, { box: closeBox, x: [-0.42, 0.72], y: [-0.07, 0.66], equal: true, pad: { l: 8, r: 8, t: 26, b: 6 } });
      A.frame({ grid: false, xAxis: false, yAxis: false, show: wheel });
      A.title('Riding along with the hub', { corner: 'nw', show: wheel });
      A.draw((s, { px, X, Y, m }) => {
        const r = Number((WHEEL * m.sx).toFixed(2));
        const hub = px(0, WHEEL);
        const ground = Y(0);
        const gap = 0.1;
        const shift = s.travel % gap;
        const strokes = range(ceil((m.x[1] - m.x[0]) / gap) + 2).map(i => `M${(X((ceil(m.x[0] / gap) + i) * gap - shift)).toFixed(1)} ${ground}l-6 9`).join('');
        const spokes = range(3).map(i => { const a = s.mark.a + PI / 2 + PI * i / 3; return pathOf([[hub[0] + r * cos(a), hub[1] + r * sin(a)], [hub[0] - r * cos(a), hub[1] - r * sin(a)]]); }).join('');
        return [{ d: strokes, stroke: 'muted', width: 1.5 }, { d: `M${X(m.x[0])} ${ground}H${X(m.x[1])}`, stroke: 'ink', width: 2.75 }, { d: ring(hub, r), hue: 'cobalt', fill: 0.14, stroke: 'hue', width: 5 }, { d: spokes, hue: 'cobalt', stroke: 'hue', width: 1.75, opacity: 0.7 }];
      }, { show: wheel });
      const mark = s => [s.mark.x - s.travel, s.mark.y];
      A.vector([0, WHEEL], [PER, WHEEL], { hue: 'persimmon', width: 3.5, show: wheel });
      A.vector([0, 2 * WHEEL], s => [PER * (1 + s.spin), 2 * WHEEL], { hue: 'persimmon', width: 3.5, show: wheel });
      A.vector([0, 0], s => [PER * s.slip, 0], { hue: 'rose', width: 4.5, show: s => wheel(s) && abs(s.slip) > 0.04 });
      A.vector(mark, s => { const q = mark(s); return [q[0] + PER * s.mark.vx, q[1] + PER * s.mark.vy]; }, { hue: 'marigold', width: 3.5, show: s => wheel(s) && s.clock > 0 && s.markSpeed > 0.08 });
      A.point([0, WHEEL], { r: 5, show: wheel });
      A.point(mark, { hue: 'marigold', r: 7.5, stroke: 'ink', show: wheel });
      A.point([0, 0], { hue: s => (abs(s.slip) < 0.03 ? 'jade' : 'rose'), r: 6, show: s => wheel(s) && s.clock > 0 });

      const B = plot(fig, { box: pathBox, x: [-0.36, TRIP + 0.36], y: [-0.06, 0.64], equal: true, sink: true, pad: { l: 6, r: 6, t: 26, b: 14 } });
      B.frame({ grid: false, xAxis: false, yAxis: false, show: wheel });
      B.title('Path of the mark, seen from the ground', { corner: 'nw', show: wheel });
      B.draw((s, { px, m, ctx }) => {
        const [left] = ctx.px([m.l, 0]);
        const [right] = ctx.px([m.r, 0]);
        const pts = range(181).map(i => { const q = rimMark(s.spin, TRIP * i / 180); return px(q.x, q.y); });
        const r = Number((WHEEL * m.sx).toFixed(2));
        return floorPaint(left, right, px(0, 0)[1]).concat({ d: ring(px(s.travel, WHEEL), r), hue: 'cobalt', fill: 0.14, stroke: 'hue', width: 2.5 }, { d: pathOf(pts), hue: 'marigold', stroke: 'hue', width: 2, dash: '3 6' }, { d: s.clock > 0 ? pathOf(pts.slice(0, floor(180 * s.clock) + 1).concat([px(s.mark.x, s.mark.y)])) : '', hue: 'marigold', stroke: 'hue', width: 4 });
      }, { show: wheel });
      B.point(s => [s.mark.x, s.mark.y], { hue: 'marigold', r: 6, stroke: 'ink', show: wheel });

      /* The race: one lane for each body. An open circle shows where it will be when the first one arrives. */
      const R = 0.16;
      const STEP = 0.55;
      const C = plot(fig, { box: rampBox, x: [-0.72, 3.12], y: [-4 * STEP - 0.86, 0.42], equal: true, pad: { l: 8, r: 8, t: 8, b: 8 } });
      C.frame({ grid: false, xAxis: false, yAxis: false, show: race });
      const beta = (s, kind) => (kind === 'own' ? s.beta : ROLLERS[kind].beta);
      const along = (i, d, lift = 0) => [d * slopeUnit[0] - lift * slopeUnit[1], -STEP * i + d * slopeUnit[1] + lift * slopeUnit[0]];
      C.draw((s, { px, m }) => [].concat(...LANES.map((kind, i) => {
        const b = beta(s, kind);
        const d = min(RAMP.long, rampAcc(b) * s.time * s.time / 2);
        const hue = LANE_HUE[kind];
        const r = R * m.sx;
        const track = { d: pathOf([px(...along(i, -0.1)), px(...along(i, RAMP.long + 0.05))]), stroke: 'ink', width: 2 };
        const ghost = { d: s.clock === 0 ? ring(px(...along(i, RAMP.long / (1 + b), R)), Number((0.8 * r).toFixed(2))) : '', hue, stroke: 'hue', width: 1.75, dash: '3 4' };
        const p = px(...along(i, d, R));
        const body = kind === 'block' ? [{ d: pathOf([[-1, 0], [1, 0], [1, 1.7], [-1, 1.7]].map(([u, v]) => px(...along(i, d + u * R, v * R))), true), hue, fill: 'solid', stroke: 'ink', width: 1.75 }] : rollerPaint(kind, p, r - 1, d / R, s.hub, hue);
        return [track, ghost].concat(body);
      })), { show: race });
      LANES.forEach((kind, i) => C.label(() => [-0.24, -STEP * i + 0.06], kind === 'own' ? 'yours' : ROLLERS[kind].label, { text: true, size: 'sm', prefer: 'w', r: 0, pin: true, hue: kind === 'own' ? 'cobalt' : undefined, show: race }));

      const D = plot(fig, { box: barBox, x: [0, 1], y: [0, 1], pad: { l: 12, r: 12, t: 28, b: 8 } });
      D.frame({ grid: false, xAxis: false, yAxis: false, show: race });
      D.title(s => (s.clock > 0 && s.own < RAMP.long ? 'Your energy now' : 'Your energy at the bottom: 7.62 J'), { corner: 'nw', show: race });
      const energy = s => { const list = s.clock > 0 ? [s.forward, s.turning, s.left] : [FALL / (1 + s.beta), FALL * s.beta / (1 + s.beta), 0]; return list.map(v => v / FALL); };
      D.draw((s, { X, Y, m }) => {
        const high = 0.8 * m.sy;
        let at = 0;
        return energy(s).map((v, i) => { const [p, q] = [X(at), X(at + v)]; at += v; return q - p > 0.7 ? { d: `M${p} ${Y(0.5) - high / 2}H${q}V${Y(0.5) + high / 2}H${p}Z`, hue: ['persimmon', 'marigold', 'teal'][i], fill: 'solid', stroke: 'ink', width: 1.75 } : null; });
      }, { quiet: true, show: race });
      ['forward', 'spin', 'height'].forEach((text, i) => D.label(s => { const e = energy(s); return [e.slice(0, i).reduce((a, b) => a + b, 0) + e[i] / 2, 0.5]; }, text, { text: true, size: 'sm', hue: 'paper', prefer: 'c', pin: true, show: s => race(s) && energy(s)[i] * D.map(s).sx > 64 }));

      A.knob('spin', s => [PER * (1 + s.spin), 2 * WHEEL], p => p[0] / PER - 1, { axis: 'x', snap: 0.05, step: 0.05, hue: 'persimmon', show: s => wheel(s) && s.clock === 0, name: 'Velocity of the top of the wheel', valueText: s => `rim speed ${num(s.spin)} meters per second, contact point moves at ${num(s.slip)}` });
    }
  }));

  /* ---------- A crowd of pendulums ---------- */
  const TOPPLE = 2 * sqrt(G);
  const flowStart = PI * FLOW.wide * FLOW.high;
  W.register(Object.assign(stage(400, 408), {
    id: 'mech.phase-flow',
    title: 'A crowd that never gets denser',
    tags: ['mechanics', 'phase space', 'liouville', 'hamiltonian', 'pendulum', 'landau-mechanics::mechanics-hamilton'],
    params: {
      cx: { default: 1.2, min: -2.6, max: 2.6, step: 0.1, label: 'Middle of the crowd: angle in radians' },
      cy: { default: 0, min: -8.5, max: 8.5, step: 0.25, label: 'Middle of the crowd: turning rate in radians per second' },
      drag: { default: 0.2, min: 0, max: 0.8, step: 0.05, label: 'Drag per second' },
      t: { default: 0, min: 0, max: FLOW.time, label: 'Time in seconds' }
    },
    derive(s) {
      const area = s.t > 0 ? abs(shoelace(flowRun(s.cx, s.cy, s.drag)(s.t))) : flowStart;
      return { area, share: area / flowStart, lift: leastLift(s.cx, s.cy) };
    },
    controls: [
      { type: 'play', key: 't', label: 'Let go', duration: 8000 },
      { type: 'slider', key: 'drag', label: 'Drag', unit: ' /s', digits: 2 },
      rewind()
    ],
    readout: [
      { label: 'Area at the start', value: () => `${num(flowStart)} J·s` },
      { label: 'Area now', value: s => `${num(s.area)} J·s`, hue: 'cobalt' }
    ],
    describe: s => `A crowd of pendulums, each with a bob of 1 kilogram on a rod of 1 meter, starts with angles near ${num(s.cx, 1)} radians and momenta near ${num(s.cy)} kilogram meters squared per second. In the plane of angle and momentum the crowd fills a patch. After ${num(s.t, 1)} seconds the patch has an area of ${num(s.area)} joule seconds, which is ${num(100 * s.share, 0)} percent of its first area. ${s.drag < 0.001 ? 'Without drag the area stays the same while the shape stretches and folds.' : `Drag of ${num(s.drag)} per second shrinks the area.`} ${s.lift > 0 ? 'Every pendulum of the crowd swings over the top.' : 'Some pendulums of the crowd cannot swing over the top.'}`,
    goals: {
      keep: { prompt: 'Let the crowd swing for 3 seconds and keep the full area of its patch.', check: s => s.t >= 3 && s.drag < 0.001, solution: { drag: 0, t: 3.2 } },
      half: { prompt: 'Use drag to shrink the patch to half of its area.', check: s => s.t > 0 && abs(s.share - 0.5) < 0.02, solution: { drag: 0.4, t: Math.log(2) / 0.4 } },
      whirl: { prompt: 'Place the crowd so that every pendulum in it swings over the top, without drag.', check: s => s.drag < 0.001 && s.lift > 0, solution: { cx: 0, cy: 8.25, drag: 0, t: 0 } }
    },
    build(fig) {
      const fanBox = (w, h, narrow) => (narrow ? [0, 0.66 * h + GAP / 2, w, h] : [0, 0, 0.36 * w - GAP / 2, h]);
      const flowBox = (w, h, narrow) => (narrow ? [0, 0, w, 0.66 * h - GAP / 2] : [0.36 * w + GAP / 2, 0, w, h]);
      const A = plot(fig, { box: fanBox, x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, pad: { l: 6, r: 6, t: 6, b: 6 } });
      const B = plot(fig, { box: flowBox, x: [-PI, PI], y: [-10, 10], pad: { l: 0, r: 0, t: 26, b: 20 } });
      const crowd = s => crowdAt(s.cx, s.cy, s.drag, s.t);
      const outline = s => (s.t > 0 ? flowRun(s.cx, s.cy, s.drag)(s.t) : flowRun(s.cx, s.cy, s.drag)(0));
      const wrap = a => a - TAU * round(a / TAU);
      A.frame({ grid: false, xAxis: false, yAxis: false });
      A.draw((s, { px, m }) => [
        { d: ring(px(0, 0), Number(m.sx.toFixed(2))), stroke: 'muted', width: 1.5, dash: '2 6' },
        { d: crowd(s).map(([a]) => pathOf([px(0, 0), px(sin(a), -cos(a))])).join(''), stroke: 'muted', width: 2 },
        { d: crowd(s).slice(1).map(([a]) => ring(px(sin(a), -cos(a)), 5.5)).join(''), hue: 'cobalt', fill: 'solid', stroke: 'paper', width: 1.5 },
        { d: ring(px(sin(crowd(s)[0][0]), -cos(crowd(s)[0][0])), 8), hue: 'persimmon', fill: 'solid', stroke: 'ink', width: 1.75 }
      ]);
      A.point([0, 0], { r: 5 });
      A.title('The crowd', { corner: 'nw' });

      B.frame({ step: [PI / 2, 5], numbers: false, room: 28 });
      footText(fig, B, () => [[-PI / 2, '−π/2'], [PI / 2, 'π/2']]);
      B.title(() => (fig.narrow ? 'Momentum over angle' : 'Every state: momentum over angle'), { corner: 'nw' });
      /* Between the two dashed arcs a pendulum swings back; outside them it goes over the top. */
      B.draw((s, { px }) => [-1, 1].map(k => ({ d: pathOf(range(61).map(i => { const a = lerp(-PI, PI, i / 60); return px(a, k * TOPPLE * cos(a / 2)); })), stroke: 'muted', width: 1.75, dash: '3 6' })), { quiet: true });
      const copies = (s, list, make) => {
        const all = list.map(p => p[0]);
        const [lo, hi] = [min(...all), max(...all)];
        const out = [];
        for (let k = ceil((-PI - hi) / TAU); k <= floor((PI - lo) / TAU); k++) out.push(make(k * TAU));
        return out.join('');
      };
      B.draw((s, { px }) => (s.t > 0 ? { d: copies(s, flowRun(s.cx, s.cy, s.drag)(0), d => pathOf(flowRun(s.cx, s.cy, s.drag)(0).map(p => px(p[0] + d, p[1])), true)), stroke: 'muted', width: 1.75, dash: '2 5' } : null), { quiet: true });
      B.draw((s, { px }) => { const list = outline(s); return { d: copies(s, list, d => pathOf(list.map(p => px(p[0] + d, p[1])), true)), hue: 'cobalt', fill: 0.4, stroke: 'hue', width: 2.25 }; }, { key: true });
      B.draw((s, { px }) => [
        { d: crowd(s).slice(1).map(([a, w]) => ring(px(wrap(a), w), 3.5)).join(''), hue: 'cobalt', fill: 'solid', stroke: 'paper', width: 1.25 },
        { d: s.t > 0 ? ring(px(wrap(crowd(s)[0][0]), crowd(s)[0][1]), 6) : '', hue: 'persimmon', fill: 'solid', stroke: 'ink', width: 1.5 }
      ], { quiet: true });
      B.knob(null, s => [s.cx, s.cy], null, {
        hue: 'persimmon', step: [0.1, 0.25], show: s => s.t === 0, name: 'Middle of the crowd', valueText: s => `angle ${num(s.cx, 1)} radians, momentum ${num(s.cy)}`,
        to: p => ({ cx: clamp(to(p[0], 0.1), -2.6, 2.6), cy: clamp(to(p[1], 0.25), -8.5, 8.5) })
      });
    }
  }));

  /* ---------- The fastest ramp ---------- */
  W.register(Object.assign(stage(430, 404), {
    id: 'mech.brachistochrone',
    title: 'Is the shortest ramp the fastest?',
    tags: ['mechanics', 'brachistochrone', 'cycloid', 'variational', 'tautochrone', 'landau-mechanics::mechanics-lagrange'],
    params: {
      mode: { default: 'race', options: ['race', 'arc', 'cycloid'], label: 'Track' },
      mx: { default: 2.2, min: 1, max: 3, step: 0.05, label: 'Middle of your ramp: meters across' },
      my: { default: 0.8, min: 0.6, max: 2.4, step: 0.05, label: 'Middle of your ramp: meters down' },
      left: { default: -1.8, min: -1.9, max: -0.2, step: 0.05, label: 'Start of the left bead in meters' },
      right: { default: 0.8, min: 0.2, max: 1.9, step: 0.05, label: 'Start of the right bead in meters' },
      best: { default: false, label: 'Show the fastest ramp' },
      clock: { default: 0, min: 0, max: 1, label: 'Share of the run completed' }
    },
    derive(s) {
      const race = s.mode === 'race';
      const own = rampRun(s.mx, s.my).time;
      const times = race ? [own, straightTime] : [bowlTime(s.mode, s.left), bowlTime(s.mode, s.right)];
      const slow = max(...times);
      return { race, own, first: times[0], second: times[1], slow, t: s.clock * slow, late: 100 * (own / cycloidTime - 1) };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Track', hideLabel: true, options: [{ value: 'race', label: 'Ramps' }, { value: 'arc', label: 'Round bowl' }, { value: 'cycloid', label: 'Cycloid' }], animate: null },
      { type: 'play', key: 'clock', label: 'Let go', duration: 4000 },
      { type: 'toggle', key: 'best', label: 'Show the fastest ramp', show: s => s.race },
      rewind('clock')
    ],
    readout: [
      { label: 'Yours', value: s => `${num(s.first, 3)} s`, hue: 'cobalt', show: s => s.race },
      { label: 'Straight', value: s => `${num(s.second, 3)} s`, show: s => s.race },
      { label: 'Behind the fastest', value: s => `${num(s.late, 1)}%`, hue: 'jade', show: s => s.race },
      { label: 'Left bead', value: s => `${num(s.first, 3)} s`, hue: 'cobalt', show: s => !s.race },
      { label: 'Right bead', value: s => `${num(s.second, 3)} s`, hue: 'persimmon', show: s => !s.race }
    ],
    describe: s => (s.race
      ? `Beads slide without friction from one start to an end 4 meters across and 2 meters down. The straight ramp takes ${num(straightTime, 3)} seconds. Your ramp passes ${num(s.my)} meters below the start at ${num(s.mx)} meters across and takes ${num(s.own, 3)} seconds. The fastest ramp, a cycloid, takes ${num(cycloidTime, 3)} seconds, so yours is ${num(s.late, 1)} percent behind.`
      : `Two beads slide without friction in a bowl 4 meters wide. The bowl is ${s.mode === 'arc' ? 'a half circle' : 'a cycloid'}. The left bead starts ${num(-s.left)} meters from the middle and needs ${num(s.first, 3)} seconds to the lowest point. The right bead starts ${num(s.right)} meters from the middle and needs ${num(s.second, 3)} seconds.`),
    goals: {
      beat: { prompt: 'Bend your ramp until its bead beats the straight ramp by at least a tenth of a second.', check: s => s.race && s.own < straightTime - 0.1, solution: { mode: 'race', mx: 1.6, my: 1.4, clock: 0 } },
      near: { prompt: 'Find a ramp that is less than 1% behind the fastest possible one.', check: s => s.race && s.late < 1, solution: { mode: 'race', mx: 1.2, my: 1.55, clock: 0 } },
      tie: { prompt: 'Start two beads at clearly different heights and let them reach the bottom together.', check: s => !s.race && abs(s.first - s.second) < 0.002 && abs(-s.left - s.right) > 0.45, solution: s => ({ mode: 'cycloid', left: -1.8, right: 0.8, clock: 0 }) }
    },
    build(fig) {
      const [topBox, lowBox] = rows(0.68, 0.32);
      const race = s => s.race;
      const bowl = s => !s.race;
      const A = plot(fig, { box: topBox, x: s => (s.mode === 'race' ? [-0.2, 4.2] : [-2.15, 2.15]), y: s => (s.mode === 'race' ? [-2.72, 0.2] : [-0.2, 2.15]), equal: true, pad: { l: 10, r: 10, t: 12, b: 10 } });
      A.frame({ step: [1, 1], numbers: false, xAxis: false, yAxis: false });
      const flip = ([x, y]) => [x, -y];
      const trace = (px, f, n = 90) => range(n + 1).map(i => px(...flip(f(i / n))));
      A.draw((s, { px }) => {
        const own = trace(px, k => rampPoint(s.mx, s.my, k));
        return [
          { d: pathOf([px(0, 0), px(4, -2)]), stroke: 'muted', width: 3.5, marks: range(21).map(i => px(4 * i / 20, -i / 10)) },
          s.best ? { d: pathOf(trace(px, k => cycloidAt(k * cycloidTime))), hue: 'jade', stroke: 'hue', width: 3, dash: '4 6' } : null,
          { d: pathOf(own), hue: 'cobalt', stroke: 'hue', width: 4.5, marks: own.filter((_, i) => i % 3 === 0) }
        ];
      }, { show: race, key: true });
      [[0, 0], [4, -2]].forEach(p => A.point(p, { r: 7, show: race }));
      A.point(s => flip(straightAt(s.t)), { hue: 'paper', stroke: 'ink', r: 9, show: race });
      A.point(s => flip(cycloidAt(s.t)), { hue: 'jade', stroke: 'ink', r: 9, show: s => s.race && s.best });
      A.point(s => flip(rampAt(s.mx, s.my, s.t)), { hue: 'cobalt', r: 10, show: race });

      const height = (s, x) => (s.mode === 'race' ? 0 : BOWLS[s.mode](x));
      const wall = memo(kind => range(121).map(i => { const x = -2 * cos(PI * i / 120); return [x, BOWLS[kind](x)]; }), 2);
      A.draw((s, { px }) => { const pts = s.race ? [] : wall(s.mode).map(p => px(...p)); return { d: pathOf(pts), stroke: 'ink', width: 4, marks: pts.filter((_, i) => i % 3 === 0) }; }, { show: bowl });
      const bead = key => s => { const x = s.race ? 0 : beadAt(s.mode, s[key], s.t); return [x, height(s, x)]; };
      A.point([0, 0], { r: 5, show: bowl });
      A.point(bead('left'), { hue: 'cobalt', r: 10, show: s => !s.race && s.clock > 0 });
      A.point(bead('right'), { hue: 'persimmon', r: 10, show: s => !s.race && s.clock > 0 });

      /* Time bars. The pale part shows the whole time, and the solid part grows with the clock. */
      const B = plot(fig, { box: lowBox, x: s => [0, 1.04 * max(s.race ? 1.6 : 0.9, s.slow)], y: [0, 1], pad: { l: 12, r: 12, t: 30, b: 10 } });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      B.title(s => (s.race ? 'Time to the end' : 'Time to the bottom'), { corner: 'nw' });
      B.title('Fastest possible', { corner: 'ne', hue: 'jade', show: race });
      B.draw((s, { X, Y, m }) => {
        const high = 0.38 * m.sy;
        const bar = (y, time, hue) => [[time, 0.3], [s.clock > 0 ? min(s.t, time) : time, 'solid']].map(([v, fill]) => ({ d: v > 0.004 ? `M${X(0)} ${Y(y) - high / 2}H${X(v)}V${Y(y) + high / 2}H${X(0)}Z` : '', hue, fill, stroke: 'ink', width: 1.75 }));
        return bar(0.76, s.first, 'cobalt').concat(bar(0.24, s.second, s.race ? 'muted' : 'persimmon'), s.race ? { d: `M${X(cycloidTime)} ${Y(1.04)}V${Y(-0.04)}`, hue: 'jade', stroke: 'hue', width: 3.5 } : null);
      }, { quiet: true });
      [[0.76, s => (s.race ? 'yours' : 'left')], [0.24, s => (s.race ? 'straight' : 'right')]].forEach(([y, text]) => B.label([0, y], text, { text: true, size: 'sm', hue: 'paper', halo: false, prefer: 'e', r: 7, pin: true, show: s => s.clock === 0 || s.t * B.map(s).sx > 80 }));

      A.knob(null, s => (s.race ? [s.mx, -s.my] : [0, 0]), null, {
        hue: 'cobalt', step: 0.05, show: s => s.race && s.clock === 0, name: 'Middle of your ramp', valueText: s => `${num(s.mx)} meters across and ${num(s.my)} meters down, ${num(s.own, 3)} seconds`,
        to: p => ({ mx: clamp(to(p[0], 0.05), 1, 3), my: clamp(to(-p[1], 0.05), 0.6, 2.4) })
      });
      ['left', 'right'].forEach((key, i) => A.knob(key, s => [s[key], height(s, s[key])], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: i ? 'persimmon' : 'cobalt', show: s => !s.race && s.clock === 0, name: `Start of the ${key} bead`, valueText: s => `${num(abs(s[key]))} meters from the middle, ${num(i ? s.second : s.first, 3)} seconds` }));
    }
  }));

  /* ---------- Scattering ---------- */
  const BEAMS = range(17).map(i => BEAM * (i - 8) / 8);
  W.register(Object.assign(stage(460, 408), {
    id: 'mech.scattering',
    title: 'How hard is the near miss?',
    tags: ['mechanics', 'scattering', 'cross section', 'impact parameter', 'central force', 'landau-analytical-mechanics::central-force-scattering'],
    params: {
      b: { default: 1.8, min: 0, max: 2.8, step: 0.05, label: 'Impact parameter in meters' },
      E: { default: 2, min: 0.6, max: 4, step: 0.05, label: 'Energy in joules' },
      clock: { default: 0, min: 0, max: 1, label: 'Share of the flight completed' }
    },
    derive(s) {
      const now = passAt(s.E, s.b, passSpan(s.E) * (2 * s.clock - 1));
      const half = PUSH / (2 * s.E);
      return Object.assign(now, { K: s.E - now.U, turn: turnedBy(s.E, s.b) / DEG, half, share: pow(half / BEAM, 2), near: half * (1 + hypot(1, s.b / half)) });
    },
    controls: [
      { type: 'play', key: 'clock', label: 'Shoot', duration: 5000 },
      { type: 'slider', key: 'E', label: 'Energy', unit: ' J', digits: 2 },
      rewind('clock')
    ],
    readout: [
      { label: 'Turned by', value: s => `${num(s.turn, 0)}°`, hue: 'cobalt' },
      { label: 'Kinetic', value: s => `${num(s.K)} J`, hue: 'persimmon' },
      { label: 'Potential', value: s => `${num(s.U)} J`, hue: 'teal' },
      { label: 'Thrown back', value: s => `${num(100 * s.share, 1)}% of the beam`, hue: 'jade' }
    ],
    describe: s => `A particle of 1 kilogram and ${num(s.E)} joules flies past a fixed center that repels it with a force of 2 newtons at 1 meter, falling with the square of the distance. Without the force it would miss the center by ${num(s.b)} meters. The force turns it by ${num(s.turn, 0)} degrees, and it comes no closer than ${num(s.near)} meters. Now it is ${num(s.r)} meters away with ${num(s.K)} joules of kinetic and ${num(s.U)} joules of potential energy. Every particle that is aimed within ${num(s.half)} meters of the center turns by more than 90 degrees. That is ${num(100 * s.share, 1)} percent of a beam with a radius of 3 meters, or a cross section of ${num(PI * s.half * s.half)} square meters.`,
    goals: {
      right: { prompt: 'Aim so that the particle leaves at a right angle to its first direction.', check: s => abs(s.turn - 90) < 3, solution: s => ({ b: s.half, clock: 0 }) },
      back: { prompt: 'Aim so that the particle turns by at least 150 degrees.', check: s => s.turn >= 150, solution: { b: 0, clock: 0 } },
      ninth: { prompt: 'Choose the energy at which one ninth of the beam, 11.1%, is thrown back.', check: s => abs(s.share - 1 / 9) < 0.009, solution: { E: 1, clock: 0 } }
    },
    build(fig) {
      const [topBox, lowBox] = rows(0.64, 0.36);
      const [curveBox, faceBox] = split(lowBox, narrow => (narrow ? 0.52 : 0.6));
      const A = plot(fig, { box: topBox, x: [-4.7, 3.9], y: [-3.15, 3.45], equal: true, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const B = plot(fig, { box: curveBox, x: () => [fig.narrow ? -1.1 : -0.45, 3.1], y: [-30, 194], pad: { l: 8, r: 6, t: 28, b: 4 } });
      const C = plot(fig, { box: faceBox, x: [-3.1, 3.1], y: [-3.1, 3.1], equal: true, pad: { l: 6, r: 6, t: 28, b: 6 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      A.draw((s, { px }) => BEAMS.map(b => ({ d: pathOf(passTrack(s.E, b).map(p => px(...p))), hue: abs(b) < s.half ? 'jade' : undefined, stroke: abs(b) < s.half ? 'hue' : 'muted', width: 1.5, opacity: 0.55 })), { layer: 'fill', quiet: true });
      A.draw((s, { px, m }) => { const pts = passTrack(s.E, s.b).map(p => px(...p)); return [{ d: pathOf([px(m.x[0], s.b), px(m.x[1], s.b)]), stroke: 'muted', width: 1.75, dash: '2 6' }, { d: pathOf([px(m.x[0], 0), px(m.x[1], 0)]), stroke: 'muted', width: 1.25 }, { d: pathOf(pts), hue: 'cobalt', stroke: 'hue', width: 3.75, marks: pts.filter((_, i) => i % 3 === 0) }]; }, { key: true });
      const here = s => [s.x, s.y];
      const push = s => { const size = min(70, 34 * PUSH / (s.r * s.r)); return [size * s.x / s.r, size * s.y / s.r]; };
      const running = s => s.clock > 0;
      A.arrow(here, push, { hue: 'iris', width: 3.25, show: s => running(s) && PUSH / (s.r * s.r) > 0.2 });
      A.arrow(here, s => [25 * s.vx, 25 * s.vy], { hue: 'persimmon', width: 3.25, show: s => running(s) && hypot(s.vx, s.vy) > 0.3 });
      A.point([0, 0], { hue: 'iris', r: 10, stroke: 'ink' });
      A.point(here, { hue: 'cobalt', r: 9, show: running });
      A.segment([-4.25, 0], s => [-4.25, s.b], { hue: 'cobalt', width: 2.5, show: s => s.clock === 0 && s.b > 0.5 });
      A.label(s => [-4.25, s.b / 2], 'b', { hue: 'cobalt', prefer: 'e', r: 7, show: s => s.clock === 0 && s.b > 0.9, optional: true });

      B.frame({ step: [1, 90], grid: false, room: 28, tick: (v, k) => (k ? (v > 0 ? `${v}°` : '') : v > 0 ? num(v, 0) : '') });
      B.title('Turn for each aim', { corner: 'nw' });
      B.curve((b, s) => (b < 0 ? NaN : turnedBy(s.E, b) / DEG), { hue: 'cobalt', width: 3.25 });
      B.segment([0, 90], s => [s.half, 90], { hue: 'jade', width: 2, dash: '2 5' });
      B.segment(s => [s.half, 90], s => [s.half, 0], { hue: 'jade', width: 2, dash: '2 5' });
      B.point(s => [s.b, s.turn], { hue: 'cobalt', r: 7.5 });

      /* The beam as the target sees it: whoever is aimed inside the green disk comes back. */
      C.frame({ grid: false, xAxis: false, yAxis: false });
      C.title(() => (fig.narrow ? 'Seen from afar' : 'Beam seen from behind'), { corner: 'nw' });
      C.draw((s, { px, m }) => [
        { d: ring(px(0, 0), Number((BEAM * m.sx).toFixed(2))), fill: 'grid', opacity: 0.5, stroke: 'muted', width: 1.75 },
        { d: ring(px(0, 0), Number((min(BEAM, s.half) * m.sx).toFixed(2))), hue: 'jade', fill: 0.45, stroke: 'hue', width: 2.25 },
        { d: s.b > 0.02 ? ring(px(0, 0), Number((s.b * m.sx).toFixed(2))) : '', hue: 'cobalt', stroke: 'hue', width: 2, dash: '3 5' }
      ], { quiet: true });
      C.point(s => [0, s.b], { hue: 'cobalt', r: 6 });
      A.knob('b', s => [-4.25, s.b], p => p[1], { axis: 'y', snap: 0.05, step: 0.05, hue: 'cobalt', show: s => s.clock === 0, name: 'Impact parameter', valueText: s => `${num(s.b)} meters, turns by ${num(s.turn, 0)} degrees` });
    }
  }));

  /* ---------- New coordinates that keep the area, and some that do not ---------- */
  const SWAP_VIEW = { stretch: [[-3.9, 3.9], [-3, 3]], bend: [[-2.6, 2.6], [-2.2, 3.4]], action: [[-PI, PI], [-0.45, 2.95]], radius: [[-PI, PI], [-0.45, 2.95]] };
  const SWAP_SAY = {
    stretch: s => `Q = 2q, P = ${short(s.c)}p`,
    bend: () => 'Q = q, P = p + q²/2',
    action: () => 'Q = angle, P = r²/2',
    radius: () => 'Q = angle, P = r'
  };
  const evenRadius = bisect(r => { const k = swap('radius', 1, r, 0, 0); return k.areaTo / k.area - 1; }, 0.8, 1.3, 40);
  W.register(Object.assign(stage(380, 408), {
    id: 'mech.canonical-map',
    title: 'New coordinates, same area?',
    tags: ['mechanics', 'canonical transformation', 'phase space', 'action angle', 'poisson bracket', 'landau-analytical-mechanics::canonical-transformations', 'landau-analytical-mechanics::hamilton-jacobi-actions'],
    params: {
      map: { default: 'stretch', options: Object.keys(SWAPS), label: 'New coordinates' },
      c: { default: 1, min: 0.2, max: 1.5, step: 0.05, label: 'Factor for the momentum' },
      q: { default: 1.1, min: -1.3, max: 1.3, step: 0.1, label: 'Middle of the patch: position' },
      p: { default: 0.7, min: -1.3, max: 1.3, step: 0.1, label: 'Middle of the patch: momentum' },
      t: { default: 0, min: 0, max: TAU, label: 'Time in seconds' }
    },
    derive(s) {
      const k = swap(s.map, s.c, s.q, s.p, s.t);
      return { now: [k.q, k.p], center: k.center, area: k.area, areaTo: k.areaTo, ratio: k.areaTo / k.area, bracket: k.bracket, r: hypot(k.q, k.p) };
    },
    controls: [
      { type: 'segmented', key: 'map', label: 'New coordinates', hideLabel: true, options: Object.keys(SWAPS).map(value => ({ value, label: SWAPS[value].label })), animate: null },
      { type: 'play', key: 't', label: 'Swing', duration: 7000 },
      { type: 'slider', key: 'c', label: 'Factor $c$ in $P = cp$', digits: 2, show: s => s.map === 'stretch' },
      rewind()
    ],
    readout: [
      { label: 'Area before', value: s => `${num(s.area)} J·s`, hue: 'cobalt' },
      { label: 'After', value: s => `${num(s.areaTo)} ${SWAPS[s.map].unit}`, hue: 'persimmon' },
      { label: 'Bracket of $Q$ and $P$', value: s => num(s.bracket) }
    ],
    describe: s => `An oscillator with a mass of 1 kilogram on a spring of 1 newton per meter has position q and momentum p. A patch of states around q = ${num(s.now[0])} and p = ${num(s.now[1])} has an area of ${num(s.area)} joule seconds. The new coordinates are ${SWAP_SAY[s.map](s)}. In them the patch sits around Q = ${num(s.center[0])} and P = ${num(s.center[1])} and has an area of ${num(s.areaTo)}. The bracket of Q and P is ${num(s.bracket)} at the middle of the patch. ${s.map === 'action' || s.map === 'radius' ? 'The circle of the motion becomes a level straight line.' : 'The motion stays a closed curve.'} ${abs(s.bracket - 1) < 0.02 ? 'A bracket of 1 keeps every small area.' : 'A bracket other than 1 changes the area.'}`,
    goals: {
      repair: { prompt: 'Stretching doubles the position. Choose the factor for the momentum that keeps the area.', check: s => s.map === 'stretch' && abs(s.ratio - 1) < 0.03, solution: { map: 'stretch', c: 0.5 } },
      straight: { prompt: 'Find coordinates that keep the area and turn the circle of the motion into a straight line.', check: s => s.map === 'action', solution: { map: 'action' } },
      lucky: { prompt: 'The radius map changes areas. Place the patch at the one distance where its area happens to stay the same.', check: s => s.map === 'radius' && abs(s.ratio - 1) < 0.035, solution: { map: 'radius', q: evenRadius, p: 0, t: 0 } }
    },
    build(fig) {
      const half = k => (w, h, narrow) => (narrow ? (k ? [0, 0, w, h / 2 - GAP / 2] : [0, h / 2 + GAP / 2, w, h]) : (k ? [w / 2 + GAP / 2, 0, w, h] : [0, 0, w / 2 - GAP / 2, h]));
      const pad = { l: 6, r: 6, t: 28, b: 6 };
      const X = fig.follow(s => SWAP_VIEW[s.map][0], 'glide');
      const Y = fig.follow(s => SWAP_VIEW[s.map][1], 'glide');
      const A = plot(fig, { box: half(0), x: [-1.95, 1.95], y: [-1.95, 1.95], equal: true, pad });
      const B = plot(fig, { box: half(1), x: () => X(), y: () => Y(), pad });
      A.frame({ step: [1, 1], numbers: false, xLabel: 'q', yLabel: 'p', room: 28 });
      A.title('Position and momentum', { corner: 'nw', hue: 'cobalt' });
      B.frame({ step: [1, 1], numbers: false, xLabel: 'Q', yLabel: 'P', room: 28 });
      B.title(s => SWAP_SAY[s.map](s), { corner: 'nw', hue: 'persimmon' });
      const full = s => range(121).map(i => { const a = TAU * i / 120; return [s.r * sin(a - PI), s.r * cos(a - PI)]; });
      A.draw((s, { px }) => { const pts = full(s).map(p => px(...p)); return { d: pathOf(pts), hue: 'cobalt', stroke: 'hue', width: 2, dash: '3 6', marks: pts.filter((_, i) => i % 4 === 0) }; });
      B.draw((s, { px }) => {
        const turns = SWAPS[s.map].turns;
        const pts = (turns ? [[-4, s.center[1]], [4, s.center[1]]] : full(s).map(p => SWAPS[s.map].to(p[0], p[1], s.c))).map(p => px(...p));
        return { d: pathOf(pts), hue: 'persimmon', stroke: 'hue', width: 2, dash: '3 6', marks: turns ? range(24).map(i => px(-PI + TAU * i / 23, s.center[1])) : pts.filter((_, i) => i % 4 === 0) };
      });
      A.draw((s, { px }) => ({ d: pathOf(swap(s.map, s.c, s.q, s.p, s.t).from.map(p => px(...p)), true), hue: 'cobalt', fill: 0.4, stroke: 'hue', width: 2.5 }), { key: true });
      /* An angle that leaves on one side comes back on the other. */
      B.draw((s, { px }) => { const { image } = swap(s.map, s.c, s.q, s.p, s.t); return { d: (SWAPS[s.map].turns ? [-TAU, 0, TAU] : [0]).map(d => pathOf(image.map(p => px(p[0] + d, p[1])), true)).join(''), hue: 'persimmon', fill: 0.4, stroke: 'hue', width: 2.5 }; }, { key: true });
      A.point(s => s.now, { hue: 'cobalt', r: 6.5, show: s => s.t > 0 });
      B.point(s => s.center, { hue: 'persimmon', r: 6.5 });
      A.knob(null, s => s.now, null, {
        hue: 'cobalt', step: 0.1, show: s => s.t === 0, name: 'Middle of the patch', valueText: s => `q = ${num(s.now[0])}, p = ${num(s.now[1])}, new area ${num(s.areaTo)}`,
        to: v => { const u = patchAt(clamp(to(v[0], 0.1), -1.3, 1.3), clamp(to(v[1], 0.1), -1.3, 1.3)); return { q: u[0], p: u[1] }; }
      });
    }
  }));
})(typeof window !== 'undefined' ? window : globalThis);
