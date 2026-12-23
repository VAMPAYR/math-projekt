/* 2D widgets for quantum mechanics and statistical physics: see docs/widget-sdk.md.
   QuantumStatMath holds the pure functions. Quantum figures use units with h-bar = m = 1, thermal figures use k = 1,
   and each description names its model. Random pictures come from a seeded generator, so a seed always gives the same picture. */
(function (root) {
  'use strict';

  const { PI, abs, sin, cos, exp, log, log10, sqrt, cbrt, hypot, floor, ceil, round, pow, atan, atan2, asin, sinh, cosh, tanh, max, min, imul } = Math;
  const TAU = 2 * PI;
  const DEG = PI / 180;
  const clamp = (v, lo, hi) => min(hi, max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = n => Array.from({ length: n }, (_, i) => i);
  const total = list => list.reduce((a, b) => a + b, 0);

  /* ---------- General tools ---------- */
  function rng(seed, stream = 0) {
    let a = (imul(seed | 0, 0x9E3779B1) ^ imul((stream | 0) + 0x7F4A7C15, 0x85EBCA6B)) >>> 0;
    const next = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = imul(t ^ (t >>> 15), t | 1);
      t ^= t + imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next();
    next();
    return next;
  }
  /* A standard normal number from two uniform ones. */
  const gauss = next => sqrt(-2 * log(1 - next())) * cos(TAU * next());
  /* Keeps the last few results of a pure function of numbers and strings. */
  function remember(fn, size = 12) {
    const store = new Map();
    return (...args) => {
      const key = args.join('|');
      if (store.has(key)) return store.get(key);
      const out = fn(...args);
      if (store.size >= size) store.delete(store.keys().next().value);
      store.set(key, out);
      return out;
    };
  }
  function simpson(f, a, b, n = 400) {
    const m = n + (n % 2);
    const h = (b - a) / m;
    let sum = f(a) + f(b);
    for (let i = 1; i < m; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
    return sum * h / 3;
  }
  function bisect(f, a, b) {
    let fa = f(a);
    for (let i = 0; i < 80; i++) {
      const m = (a + b) / 2;
      const fm = f(m);
      if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m;
    }
    return (a + b) / 2;
  }
  /* The error function: a series near zero, a continued fraction for the tail. */
  function erf(x) {
    if (x < 0) return -erf(-x);
    if (x > 6) return 1;
    if (x < 2.4) {
      let term = x;
      let sum = x;
      for (let n = 1; n < 90; n++) { term *= -x * x / n; sum += term / (2 * n + 1); }
      return 2 / sqrt(PI) * sum;
    }
    let tail = 0;
    for (let k = 60; k > 0; k--) tail = k / 2 / (x + tail);
    return 1 - exp(-x * x) / sqrt(PI) / (x + tail);
  }
  const LOG_FACT = [0];
  for (let i = 1; i <= 400; i++) LOG_FACT.push(LOG_FACT[i - 1] + log(i));
  const logChoose = (n, k) => LOG_FACT[n] - LOG_FACT[k] - LOG_FACT[n - k];

  /* ---------- Amplitudes and slits ---------- */
  function interfere(r1, r2, phase) {
    const separate = r1 * r1 + r2 * r2;
    const cross = 2 * r1 * r2 * cos(phase);
    return { separate, cross, together: max(0, separate + cross) };
  }
  const sinc = x => (abs(x) < 1e-9 ? 1 : sin(PI * x) / (PI * x));
  /* Far-field pattern of two slits: u is the sine of the angle, d and a are the spacing and width in wavelengths.
     `sight` is the fringe visibility: 1 when nothing marks the path, 0 when the path is on record. */
  const slitShape = (u, d, a, sight) => pow(sinc(a * u), 2) * (1 + sight * cos(TAU * d * u));
  const SCREEN = 0.5;
  const CELLS = 1000;
  const slitTable = remember((d, a, sight) => {
    const step = 2 * SCREEN / CELLS;
    const cdf = new Float64Array(CELLS + 1);
    let before = slitShape(-SCREEN, d, a, sight);
    for (let i = 1; i <= CELLS; i++) { const now = slitShape(-SCREEN + i * step, d, a, sight); cdf[i] = cdf[i - 1] + (before + now) * step / 2; before = now; }
    const area = cdf[CELLS];
    for (let i = 0; i <= CELLS; i++) cdf[i] /= area;
    return { cdf, area };
  });
  /* The landing place whose cumulative probability is q. */
  function slitLand(table, q) {
    let lo = 0;
    let hi = CELLS;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (table.cdf[m] <= q) lo = m; else hi = m; }
    const gap = table.cdf[hi] - table.cdf[lo];
    return -SCREEN + 2 * SCREEN / CELLS * (lo + (gap > 0 ? (q - table.cdf[lo]) / gap : 0.5));
  }
  /* Chance that a spin one-half prepared along one direction passes a gate along another; angles in degrees. */
  const spinPass = (from, to) => pow(cos((from - to) * DEG / 2), 2);

  /* ---------- Bound states ---------- */
  /* A square well of width L centered at 0, depth V (Infinity for hard walls). State n = 1, 2, ... or null when there is none. */
  const wellCount = (V, L) => (V === Infinity ? Infinity : ceil(L * sqrt(2 * V) / PI - 1e-12));
  function wellState(V, L, n) {
    if (V === Infinity) {
      const q = n * PI / L;
      return { E: q * q / 2, q, kappa: Infinity, outside: 0, psi: x => (abs(x) >= L / 2 ? 0 : sqrt(2 / L) * (n % 2 ? cos(q * x) : sin(q * x))) };
    }
    if (n > wellCount(V, L)) return null;
    const z0 = L * sqrt(2 * V) / 2;
    const z = bisect(v => v + asin(min(1, v / z0)) - n * PI / 2, 0, z0);
    const q = 2 * z / L;
    const kappa = max(1e-9, sqrt(max(0, 2 * V - q * q)));
    const size = 1 / sqrt(L / 2 + 1 / kappa);
    const edge = size * (n % 2 ? cos(z) : sin(z));
    return {
      E: q * q / 2, q, kappa, outside: edge * edge / kappa,
      psi: x => (abs(x) <= L / 2 ? size * (n % 2 ? cos(q * x) : sin(q * x)) : (x < 0 && n % 2 === 0 ? -1 : 1) * edge * exp(-kappa * (abs(x) - L / 2)))
    };
  }
  /* Oscillator states with unit frequency, by the stable upward recurrence. Returns psi_0 to psi_n at x. */
  function hermite(n, x) {
    const out = [pow(PI, -0.25) * exp(-x * x / 2)];
    if (n > 0) out.push(sqrt(2) * x * out[0]);
    for (let k = 1; k < n; k++) out.push(sqrt(2 / (k + 1)) * x * out[k] - sqrt(k / (k + 1)) * out[k - 1]);
    return out;
  }
  const oscState = (n, x) => hermite(n, x)[n];
  /* Probability of finding state n past the classical turning points. */
  const oscOutside = remember(n => 2 * simpson(x => pow(oscState(n, x), 2), sqrt(2 * n + 1), sqrt(2 * n + 1) + 7, 600), 60);
  const poisson = (mean, n) => (mean > 0 ? exp(n * log(mean) - mean - LOG_FACT[n]) : n ? 0 : 1);

  /* The n-th level (from 0) of -psi''/2 + V psi = E psi on [-reach, reach], from the sign count of a tridiagonal matrix.
     Two grids and Richardson's rule remove the error of order h^2. */
  function levelOf(V, n, reach, top) {
    const solve = cells => {
      const h = 2 * reach / cells;
      const diag = range(cells - 1).map(i => 1 / (h * h) + V(-reach + (i + 1) * h));
      const off = 1 / (4 * h * h * h * h);
      const below = E => { let count = 0; let d = 1; for (let i = 0; i < diag.length; i++) { d = diag[i] - E - (i ? off / d : 0); if (d === 0) d = 1e-300; if (d < 0) count += 1; } return count; };
      let lo = 0;
      let hi = top;
      for (let i = 0; i < 46; i++) { const m = (lo + hi) / 2; if (below(m) > n) hi = m; else lo = m; }
      return (lo + hi) / 2;
    };
    const [coarse, fine] = [solve(400), solve(800)];
    return fine + (fine - coarse) / 3;
  }
  /* Potentials c |x|^s with their exact lowest levels, the trial energy of a Gaussian, and the phase integral. */
  const powerWell = (c, s, reach) => {
    const V = x => c * pow(abs(x), s);
    /* The integral of sqrt(1 - u^s) over 0 < u < 1, with 1 - u = w^2 to remove the root at the end. */
    const share = simpson(w => sqrt(max(0, 1 - pow(1 - w * w, s))) * 2 * w, 0, 1, 4000);
    const turn = E => pow(E / c, 1 / s);
    const phase = E => 2 * sqrt(2 * E) * turn(E) * share;
    return {
      V, turn, phase,
      level: remember(n => levelOf(V, n, reach, 40), 40),
      wkb: n => pow(PI * (n + 0.5) / (2 * sqrt(2) * pow(c, -1 / s) * share), 1 / (0.5 + 1 / s))
    };
  };
  const WELLS = { oscillator: powerWell(0.5, 2, 9), quartic: powerWell(1, 4, 4), vee: powerWell(1, 1, 16) };
  WELLS.oscillator.level = n => n + 0.5;
  /* Mean kinetic and potential energy of the trial state exp(-a (x - d)^2 / 2). */
  const TRIAL_V = {
    oscillator: (a, d) => (d * d + 1 / (2 * a)) / 2,
    quartic: (a, d) => pow(d, 4) + 3 * d * d / a + 3 / (4 * a * a),
    vee: (a, d) => sqrt(1 / (PI * a)) * exp(-a * d * d) + d * erf(d * sqrt(a))
  };
  const trial = (kind, a, d = 0) => ({ kinetic: a / 4, potential: TRIAL_V[kind](a, d), energy: a / 4 + TRIAL_V[kind](a, d) });
  const bestTrial = remember(kind => {
    let lo = 0.05;
    let hi = 6;
    for (let i = 0; i < 90; i++) { const [p, q] = [lerp(lo, hi, 1 / 3), lerp(lo, hi, 2 / 3)]; if (trial(kind, p).energy < trial(kind, q).energy) hi = q; else lo = p; }
    return { a: (lo + hi) / 2, energy: trial(kind, (lo + hi) / 2).energy };
  });
  /* Ground state on a grid by repeated solution of (H - E) u = u: values at -reach + i h, normalized. */
  const groundState = remember(kind => {
    const { V, level } = WELLS[kind];
    const reach = 6;
    const cells = 600;
    const h = 2 * reach / cells;
    const E = level(0) - 1e-3;
    const e = -1 / (2 * h * h);
    const diag = range(cells + 1).map(i => 1 / (h * h) + V(-reach + i * h) - E);
    let u = diag.map((_, i) => exp(-pow(-reach + i * h, 2) / 2));
    for (let pass = 0; pass < 6; pass++) {
      const c = [e / diag[0]];
      const d = [u[0] / diag[0]];
      for (let i = 1; i <= cells; i++) { const w = diag[i] - e * c[i - 1]; c.push(e / w); d.push((u[i] - e * d[i - 1]) / w); }
      for (let i = cells - 1; i >= 0; i--) d[i] -= c[i] * d[i + 1];
      const size = sqrt(total(d.map(v => v * v)) * h);
      u = d.map(v => abs(v) / size);
    }
    return x => { const q = (x + reach) / h; const i = floor(q); return i < 0 || i >= cells ? 0 : lerp(u[i], u[i + 1], q - i); };
  });

  /* ---------- Free motion and barriers ---------- */
  /* Spread of a free Gaussian packet that starts with position spread s0. */
  const packetWidth = (t, s0) => s0 * hypot(1, t / (2 * s0 * s0));
  function packet(x, t, s0, k0) {
    const lag = t / (2 * s0 * s0);
    const y = x - k0 * t;
    const grow = 1 + lag * lag;
    const size = pow(TAU * s0 * s0 * grow, -0.25) * exp(-y * y / (4 * s0 * s0 * grow));
    const phase = y * y * lag / (4 * s0 * s0 * grow) - atan(lag) / 2 + k0 * x - k0 * k0 * t / 2;
    return [size * cos(phase), size * sin(phase)];
  }
  /* Density of the momentum of that packet. It never changes in free motion. */
  const packetMomentum = (k, s0, k0) => sqrt(2 / PI) * s0 * exp(-2 * s0 * s0 * pow(k - k0, 2));
  /* cosh(kx) and sinh(kx)/k for k^2 = q of either sign, so energies above and below a barrier share one formula. */
  function even(q, x) { const r = sqrt(abs(q)); return q >= 0 ? cosh(r * x) : cos(r * x); }
  function odd(q, x) { const r = sqrt(abs(q)); return r * abs(x) < 1e-6 ? x : q >= 0 ? sinh(r * x) / r : sin(r * x) / r; }
  /* A wave exp(ikx) of energy E meets a barrier of height V between 0 and L. */
  function barrier(E, V, L) {
    const k = sqrt(2 * E);
    const q = 2 * (V - E);
    const c = even(q, L);
    const s = odd(q, L);
    /* transmitted wave: out * exp(ik(x - L)) */
    const w = s * (q / k - k) / 2;
    const T = 1 / (c * c + w * w);
    const out = [c * T, -w * T];
    const inside = x => { const y = L - x; const [a, b] = [even(q, y), -k * odd(q, y)]; return [out[0] * a - out[1] * b, out[0] * b + out[1] * a]; };
    const back = inside(0);
    back[0] -= 1;
    const psi = x => {
      if (x > L) { const a = k * (x - L); return [out[0] * cos(a) - out[1] * sin(a), out[0] * sin(a) + out[1] * cos(a)]; }
      if (x >= 0) return inside(x);
      const [a, b] = [cos(k * x), sin(k * x)];
      return [a + back[0] * a + back[1] * b, b + back[1] * a - back[0] * b];
    };
    return { T, R: back[0] * back[0] + back[1] * back[1], k, kappa: q > 0 ? sqrt(q) : 0, inner: q < 0 ? sqrt(-q) : 0, psi };
  }

  /* ---------- Two levels ---------- */
  /* H = [[d, g], [g, -d]]. The estimate is second-order perturbation theory in g, which divides by the gap 2|d|. */
  function twoLevel(d, g) {
    const half = hypot(d, g);
    const estimate = d === 0 ? (g ? Infinity : 0) : abs(d) + g * g / (2 * abs(d));
    return { half, gap: 2 * half, estimate, lowerInOne: half ? (1 - d / half) / 2 : 0.5, miss: half ? (estimate - half) / half : 0 };
  }

  /* ---------- Angular momentum. Every argument is doubled, so 1 stands for one half. ---------- */
  const fact = n => exp(LOG_FACT[n]);
  function clebsch(a, m, b, n, J, M) {
    if (m + n !== M || abs(m) > a || abs(n) > b || abs(M) > J || J > a + b || J < abs(a - b) || (a + b + J) % 2) return 0;
    const h = v => v / 2;
    const front = sqrt((J + 1) * fact(h(J + a - b)) * fact(h(J - a + b)) * fact(h(a + b - J)) / fact(h(a + b + J) + 1))
      * sqrt(fact(h(J + M)) * fact(h(J - M)) * fact(h(a - m)) * fact(h(a + m)) * fact(h(b - n)) * fact(h(b + n)));
    let sum = 0;
    for (let k = 0; k <= h(a + b - J); k++) {
      const parts = [k, h(a + b - J) - k, h(a - m) - k, h(b + n) - k, h(J - b + m) + k, h(J - a - n) + k];
      if (parts.some(v => v < 0)) continue;
      sum += (k % 2 ? -1 : 1) / parts.reduce((p, v) => p * fact(v), 1);
    }
    return front * sum;
  }

  /* ---------- Two particles in a box of length 1 ---------- */
  const boxState = (n, x) => sqrt(2) * sin(n * PI * x);
  /* `swap` is +1 for bosons, -1 for fermions, 0 for labeled particles. Values between are only used to animate. */
  function pairDensity(a, b, swap, x, y) {
    const [p, q] = [boxState(a, x) * boxState(b, y), boxState(b, x) * boxState(a, y)];
    if (a === b) return swap < 0 ? (1 + swap) * p * p : p * p;
    const mix = abs(swap);
    return p * p * (1 - mix / 2) + q * q * mix / 2 + swap * p * q;
  }
  /* Mean square distance: the exchange term is minus or plus twice the square of the mixed mean position. */
  function pairDistance(a, b, swap) {
    const square = n => 1 / 3 - 1 / (2 * n * n * PI * PI);
    const mixed = a !== b && (a - b) % 2 ? -8 * a * b / (PI * PI * pow(a * a - b * b, 2)) : 0;
    return sqrt(square(a) + square(b) - 0.5 - 2 * swap * mixed * mixed);
  }
  /* Density of the distance s between the two. */
  const separation = (a, b, swap, s) => (s >= 1 ? 0 : simpson(x => pairDensity(a, b, swap, x, x + s) + pairDensity(a, b, swap, x + s, x), 0, 1 - s, 60));

  /* ---------- Scattering from a sphere of radius 1 ---------- */
  function legendre(l, x) {
    let [a, b] = [1, x];
    if (l === 0) return a;
    for (let n = 1; n < l; n++) [a, b] = [b, ((2 * n + 1) * x * b - n * a) / (n + 1)];
    return b;
  }
  /* Spherical Bessel functions of order 0 to top. `grow` gives the modified functions; both come from the stable downward recurrence. */
  function sphericalJ(top, x, grow) {
    const out = new Array(top + 2).fill(0);
    if (x < 1e-7) { out[0] = 1; return out; }
    let above = 0;
    let here = 1e-30;
    const all = [];
    for (let l = top + 24 + ceil(x); l >= 0; l--) {
      all[l] = here;
      const below = (2 * l + 1) / x * here + (grow ? above : -above);
      above = here;
      here = below;
      if (abs(here) > 1e200) { here /= 1e200; above /= 1e200; for (let k = l; k < all.length; k++) all[k] /= 1e200; }
    }
    const zero = grow ? sinh(x) / x : sin(x) / x;
    const one = grow ? cosh(x) / x - sinh(x) / (x * x) : sin(x) / (x * x) - cos(x) / x;
    const scale = abs(all[0]) > abs(all[1]) ? zero / all[0] : one / all[1];
    for (let l = 0; l <= top + 1; l++) out[l] = all[l] * scale;
    return out;
  }
  function sphericalY(top, x) {
    const out = [-cos(x) / x, -cos(x) / (x * x) - sin(x) / x];
    for (let l = 1; l <= top; l++) out.push((2 * l + 1) / x * out[l] - out[l - 1]);
    return out;
  }
  const slope = (f, l, x, grow) => (l ? f[l - 1] - (l + 1) / x * f[l] : grow ? f[1] : -f[1]);
  const WAVES = 11;
  /* Phase shifts for l = 0 to 10, in (-pi/2, pi/2]. `V` is the height inside the sphere; Infinity makes it hard. 'zero' is a zero-range
     center with scattering length 1, which acts on l = 0 only. */
  const phaseShifts = remember((kind, V, k) => {
    if (kind === 'zero') return range(WAVES).map(l => (l ? 0 : -atan(k)));
    const j = sphericalJ(WAVES, k);
    const y = sphericalY(WAVES, k);
    if (kind === 'hard') return range(WAVES).map(l => atan(j[l] / y[l]));
    const q = k * k - 2 * V;
    const K = sqrt(abs(q));
    const f = sphericalJ(WAVES, K, q < 0);
    return range(WAVES).map(l => {
      if (K < 1e-6) { const D = l; return atan((k * slope(j, l, k) - D * j[l]) / (k * slope(y, l, k) - D * y[l])); }
      const df = K * slope(f, l, K, q < 0);
      return atan((k * slope(j, l, k) * f[l] - j[l] * df) / (k * slope(y, l, k) * f[l] - y[l] * df));
    });
  }, 60);
  const waveShare = (shift, l, k) => 4 * PI * (2 * l + 1) * pow(sin(shift), 2) / (k * k);
  function scatterAmp(shifts, k, angle) {
    const x = cos(angle);
    return shifts.reduce((sum, d, l) => { const p = (2 * l + 1) * sin(d) * legendre(l, x) / k; return [sum[0] + p * cos(d), sum[1] + p * sin(d)]; }, [0, 0]);
  }

  /* ---------- Thermal averages ---------- */
  /* Levels 0, 1, 2, ... in units of the spacing. 'two' keeps two levels, the upper one with g states. */
  function boltzmann(kind, T, g = 1) {
    const w = exp(-1 / T);
    if (kind === 'two') { const Z = 1 + g * w; return { Z, share: n => (n === 0 ? 1 / Z : n === 1 ? g * w / Z : 0), mean: g * w / Z, heat: g * w / (T * T * Z * Z) }; }
    const Z = 1 / (1 - w);
    return { Z, share: n => pow(w, n) / Z, mean: w * Z, heat: w * Z * Z / (T * T) };
  }
  const occupation = { fermi: x => 1 / (exp(x) + 1), bose: x => (x > 0 ? 1 / (exp(x) - 1) : Infinity), classical: x => exp(-x) };
  /* One random occupation number of a mode, from a uniform number u. */
  function occupy(kind, x, u) {
    if (kind === 'fermi') return u < occupation.fermi(x) ? 1 : 0;
    if (kind === 'bose') return floor(-log(1 - u) / x);
    let p = exp(-exp(-x));
    let sum = p;
    let n = 0;
    while (u > sum && n < 400) { n += 1; p *= exp(-x) / n; sum += p; }
    return n;
  }
  /* Speeds of a gas in three dimensions; s = sqrt(kT/m). */
  const speedPdf = (v, s) => (v > 0 ? sqrt(2 / PI) * v * v / (s * s * s) * exp(-v * v / (2 * s * s)) : 0);
  const speedCdf = (v, s) => (v > 0 ? erf(v / (s * sqrt(2))) - sqrt(2 / PI) * v / s * exp(-v * v / (2 * s * s)) : 0);

  /* ---------- Balls that hop between two halves ---------- */
  /* Each step moves one random ball. Returns the number on the left after 0, 1, 2, ... steps, and which ball moved. */
  const HOPS = 600;
  const hopRun = remember((count, left, seed) => {
    const next = rng(seed, 31);
    const side = range(count).map(i => i < left);
    const track = [left];
    const moved = [];
    let now = left;
    for (let i = 0; i < HOPS; i++) { const k = floor(next() * count); now += side[k] ? -1 : 1; side[k] = !side[k]; track.push(now); moved.push(k); }
    return { track, moved };
  });

  /* ---------- Ising model on a square lattice that wraps around, with J = 1 ---------- */
  const isingStore = new Map();
  function isingStart(L, start, seed) {
    const next = rng(seed, 51);
    const spin = new Int8Array(L * L);
    for (let i = 0; i < spin.length; i++) spin[i] = start === 'up' ? 1 : next() < 0.5 ? 1 : -1;
    return { spin, state: imul(seed | 0, 0x9E3779B1) ^ 0x51AB37C5, m: [total(Array.from(spin)) / spin.length] };
  }
  /* The lattice after `sweeps` rounds of the Metropolis rule, with the magnetization after each round. Every round visits the
     spins in the two colors of a chessboard. The same arguments give the same lattice. */
  function ising(L, T, h, start, seed, sweeps) {
    const key = [L, T, h, start, seed].join('|');
    let run = isingStore.get(key);
    if (!run || run.m.length - 1 > sweeps) {
      run = isingStart(L, start, seed);
      if (isingStore.size > 5) isingStore.delete(isingStore.keys().next().value);
      isingStore.set(key, run);
    }
    const { spin, m } = run;
    const n = L * L;
    /* Chance to flip as a 32-bit integer, for each spin and each sum of its four neighbors. */
    const odds = new Float64Array(10);
    for (let k = 0; k < 5; k++) for (let s = 0; s < 2; s++) odds[2 * k + s] = 4294967296 * exp(-2 * (s ? 1 : -1) * (2 * k - 4 + h) / T);
    let a = run.state | 0;
    let sum = round(m[m.length - 1] * n);
    while (m.length - 1 < sweeps) {
      for (let color = 0; color < 2; color++) {
        for (let y = 0; y < L; y++) {
          const row = y * L;
          const up = y ? row - L : n - L;
          const down = y < L - 1 ? row + L : 0;
          for (let x = (y + color) % 2; x < L; x += 2) {
            const s = spin[row + x];
            const near = spin[row + (x ? x - 1 : L - 1)] + spin[row + (x < L - 1 ? x + 1 : 0)] + spin[up + x] + spin[down + x];
            a = (a + 0x6D2B79F5) | 0;
            let t = imul(a ^ (a >>> 15), a | 1);
            t ^= t + imul(t ^ (t >>> 7), t | 61);
            if (((t ^ (t >>> 14)) >>> 0) < odds[near + 4 + (s > 0 ? 1 : 0)]) { spin[row + x] = -s; sum -= 2 * s; }
          }
        }
      }
      m.push(sum / n);
    }
    run.state = a;
    return { spin, m };
  }
  function isingEnergy(spin, L, h) {
    let e = 0;
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const s = spin[y * L + x]; e -= s * (spin[y * L + (x + 1) % L] + spin[((y + 1) % L) * L + x]) + h * s; }
    return e / (L * L);
  }
  const ISING_TC = 2 / log(1 + sqrt(2));
  /* Magnetization of the infinite lattice at zero field. */
  const onsager = T => (T >= ISING_TC ? 0 : pow(1 - pow(sinh(2 / T), -4), 1 / 8));

  /* ---------- Mean field: m = tanh((m + h) / t), with t = kT / zJ and h in units of zJ ---------- */
  const fieldMap = (m, t, h) => tanh((m + h) / t);
  function fieldRoots(t, h) {
    const f = m => m - fieldMap(m, t, h);
    const out = [];
    const n = 801;
    let a = -1;
    let fa = f(a);
    for (let i = 1; i <= n; i++) {
      const b = -1 + 2 * i / n;
      const fb = f(b);
      if (fa === 0) out.push(a);
      else if (fa * fb < 0) out.push(bisect(f, a, b));
      a = b;
      fa = fb;
    }
    return out.map(m => ({ m: abs(m) < 1e-9 ? 0 : m, stable: (1 - m * m) / t < 1 }));
  }
  const fieldFree = (m, t, h) => { const part = p => (p > 0 ? p * log(p) : 0); return -m * m / 2 - h * m + t * (part((1 + m) / 2) + part((1 - m) / 2)); };

  /* ---------- Landau free energies ---------- */
  /* 'field': (T - 5) m^2 + m^4 / 4 - h m, the form a(T - Tc) m^2 / 2 + b m^4 / 4 - h m with a = 2, b = 1, Tc = 5.
     'six': (T - 4) m^2 - m^4 + m^6 / 6, whose three minima tie at T = 5.5. */
  const LANDAU = {
    field: { f: (m, T, h) => (T - 5) * m * m + pow(m, 4) / 4 - h * m, slope: (m, T, h) => 2 * (T - 5) * m + m * m * m - h, bend: (m, T) => 2 * (T - 5) + 3 * m * m },
    six: { f: (m, T) => (T - 4) * m * m - pow(m, 4) + pow(m, 6) / 6, slope: (m, T) => 2 * (T - 4) * m - 4 * m * m * m + pow(m, 5), bend: (m, T) => 2 * (T - 4) - 12 * m * m + 5 * pow(m, 4) }
  };
  /* Minima [{ m, f, lowest }] from low m to high m. */
  function minima(kind, T, h) {
    const { f, slope: g } = LANDAU[kind];
    const out = [];
    const n = 1201;
    const at = i => -3.6 + 7.2 * i / n;
    for (let i = 0; i < n; i++) if (g(at(i), T, h) < 0 && g(at(i + 1), T, h) >= 0) out.push(bisect(m => g(m, T, h), at(i), at(i + 1)));
    const low = min(...out.map(m => f(m, T, h)));
    return out.map(m => ({ m: abs(m) < 1e-9 ? 0 : m, f: f(m, T, h), lowest: f(m, T, h) - low < 1e-9 }));
  }

  /* ---------- Engines: one mole of a monatomic ideal gas with R = 1, so U = 3T/2 and S = 3/2 ln T + ln V ---------- */
  function engine(kind, hot, cold, ratio) {
    const lift = pow(hot / cold, 1.5);
    const carnot = kind === 'carnot';
    const corners = carnot ? [[1, hot], [ratio, hot], [ratio * lift, cold], [lift, cold]] : [[1, hot], [ratio, hot], [ratio, cold], [1, cold]];
    /* Heat taken in on each leg; the work follows from the change of U. */
    const heat = carnot ? [hot * log(ratio), 0, -cold * log(ratio), 0] : [hot * log(ratio), -1.5 * (hot - cold), -cold * log(ratio), 1.5 * (hot - cold)];
    const taken = total(heat.filter(q => q > 0));
    const work = total(heat);
    /* The state after a fraction u of leg i. Isotherms and adiabats run evenly in ln V, legs at fixed volume evenly in T. */
    const leg = (i, u) => {
      const [[V0, T0], [V1, T1]] = [corners[i], corners[(i + 1) % 4]];
      const V = V0 * pow(V1 / V0, u);
      const T = i % 2 === 0 ? T0 : carnot ? T0 * pow(V0 / V, 2 / 3) : lerp(T0, T1, u);
      const q = i % 2 === 0 ? T0 * log(V / V0) : carnot ? 0 : 1.5 * (T - T0);
      return { V, T, P: T / V, S: 1.5 * log(T / cold) + log(V), q };
    };
    const at = clock => {
      const c = clamp(clock, 0, 4);
      const i = min(3, floor(c));
      const now = leg(i, c - i);
      const heatIn = total(heat.slice(0, i)) + now.q;
      const energy = 1.5 * (now.T - hot);
      return Object.assign(now, { stage: i, heatIn, energy, workOut: heatIn - energy });
    };
    return { corners, heat, taken, work, efficiency: taken > 0 ? work / taken : 0, limit: 1 - cold / hot, leg, at };
  }

  /* ---------- Hard discs in a box: exact flight between exact collisions ---------- */
  const GAS = { count: 120, wide: 1.5, tall: 1, r: 0.012, end: 2 };
  const NEVER = Infinity;
  const gasRun = remember((start, seed) => {
    const next = rng(seed, 71);
    const { count: n, wide, tall, r, end } = GAS;
    const cols = 15;
    const p = range(n).map(i => {
      const speed = start === 'one' ? 1 : i % 2 ? sqrt(1.85) : sqrt(0.15);
      const a = TAU * next();
      return { x: wide * ((i % cols) + 0.3 + 0.4 * next()) / cols, y: tall * (floor(i / cols) + 0.3 + 0.4 * next()) / (n / cols), u: speed * cos(a), v: speed * sin(a), t: 0 };
    });
    const paths = p.map(q => [[0, q.x, q.y, q.u, q.v]]);
    const hits = [];
    const plan = p.map(() => null);
    const wallTime = (x, u, size) => (u > 0 ? (size - r - x) / u : u < 0 ? (r - x) / u : NEVER);
    /* Time at which discs a and b touch, or NEVER. */
    const meet = (a, b, now) => {
      const x = b.x + b.u * (now - b.t) - a.x - a.u * (now - a.t);
      const y = b.y + b.v * (now - b.t) - a.y - a.v * (now - a.t);
      const u = b.u - a.u;
      const v = b.v - a.v;
      const c = x * u + y * v;
      if (c >= 0) return NEVER;
      const w = u * u + v * v;
      const inner = c * c - w * (x * x + y * y - 4 * r * r);
      return inner < 0 ? NEVER : now + max(0, (-c - sqrt(inner)) / w);
    };
    const look = (i, now) => {
      const a = p[i];
      const side = now + max(0, wallTime(a.x + a.u * (now - a.t), a.u, wide));
      const roof = now + max(0, wallTime(a.y + a.v * (now - a.t), a.v, tall));
      let t = side < roof ? side : roof;
      let mate = side < roof ? -1 : -2;
      for (let j = 0; j < n; j++) { if (j === i) continue; const q = meet(a, p[j], now); if (q < t) { t = q; mate = j; } }
      plan[i] = { t, with: mate };
    };
    range(n).forEach(i => look(i, 0));
    const move = (i, now) => { const a = p[i]; a.x += a.u * (now - a.t); a.y += a.v * (now - a.t); a.t = now; };
    for (let guard = 0; guard < 20000; guard++) {
      let i = 0;
      for (let k = 1; k < n; k++) if (plan[k].t < plan[i].t) i = k;
      const { t, with: j } = plan[i];
      if (t > end) break;
      move(i, t);
      const touched = [i];
      if (j === -1) p[i].u = -p[i].u;
      else if (j === -2) p[i].v = -p[i].v;
      else {
        move(j, t);
        touched.push(j);
        const [a, b] = [p[i], p[j]];
        const size = hypot(b.x - a.x, b.y - a.y);
        const [e, f] = [(b.x - a.x) / size, (b.y - a.y) / size];
        const push = (b.u - a.u) * e + (b.v - a.v) * f;
        a.u += push * e; a.v += push * f; b.u -= push * e; b.v -= push * f;
        hits.push(t);
      }
      touched.forEach(k => paths[k].push([t, p[k].x, p[k].y, p[k].u, p[k].v]));
      for (let k = 0; k < n; k++) { const mate = plan[k].with; if (k === i || k === j || mate === i || (j >= 0 && mate === j)) look(k, t); }
      /* A disc on a new course may now be the first one another disc meets. */
      touched.forEach(k => { const { t: soon, with: mate } = plan[k]; if (mate >= 0 && soon < plan[mate].t) plan[mate] = { t: soon, with: k }; });
    }
    return { paths, hits };
  }, 6);
  /* Places and velocities [x, y, u, v] at time t. */
  function gasAt(run, t) {
    return run.paths.map(list => {
      let lo = 0;
      let hi = list.length;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (list[m][0] <= t) lo = m; else hi = m; }
      const [t0, x, y, u, v] = list[lo];
      return [x + u * (t - t0), y + v * (t - t0), u, v];
    });
  }
  const SPEED_BINS = 12;
  const SPEED_STEP = 0.2;
  /* Equilibrium share of each speed bin in two dimensions with mean square speed 1; the last bin holds every faster disc. */
  const SPEED_REST = range(SPEED_BINS).map(i => exp(-pow(i * SPEED_STEP, 2)) - (i === SPEED_BINS - 1 ? 0 : exp(-pow((i + 1) * SPEED_STEP, 2))));
  function speedShares(state) {
    const out = new Array(SPEED_BINS).fill(0);
    state.forEach(([, , u, v]) => { out[min(SPEED_BINS - 1, floor(hypot(u, v) / SPEED_STEP))] += 1 / state.length; });
    return out;
  }
  /* H minus its equilibrium value, for speeds sorted into bins: the sum of p ln(p / p_eq). It is never negative. */
  const excessH = shares => shares.reduce((sum, p, i) => sum + (p > 0 ? p * log(p / SPEED_REST[i]) : 0), 0);

  /* ---------- A velocity that forgets ---------- */
  /* Exact steps of dv = -v dt / tau + noise, with resting variance s2. One row per path; every path starts at v0. */
  const STEPS = 200;
  const kicks = remember((seed, count) => { const next = rng(seed, 91); return range(count).map(() => range(STEPS).map(() => gauss(next))); }, 4);
  function forgetful(seed, count, v0, s2, tau, span) {
    const keep = exp(-span / STEPS / tau);
    const jolt = sqrt(s2 * (1 - keep * keep));
    return kicks(seed, count).map(row => { const out = [v0]; row.forEach(z => out.push(out[out.length - 1] * keep + jolt * z)); return out; });
  }

  const QS = {
    rng, gauss, simpson, bisect, erf, logChoose, interfere, slitShape, slitTable, slitLand, SCREEN, spinPass, wellCount, wellState, hermite, oscState, oscOutside, poisson,
    levelOf, WELLS, trial, bestTrial, groundState, packetWidth, packet, packetMomentum, barrier, twoLevel, clebsch, boxState, pairDensity, pairDistance, separation,
    legendre, sphericalJ, sphericalY, phaseShifts, waveShare, scatterAmp, boltzmann, occupation, occupy, speedPdf, speedCdf, hopRun, HOPS, ising, isingEnergy, ISING_TC, onsager,
    fieldMap, fieldRoots, fieldFree, LANDAU, minima, engine, GAS, gasRun, gasAt, speedShares, excessH, SPEED_REST, SPEED_STEP, forgetful, STEPS
  };
  root.QuantumStatMath = QS;

  const W = root.MathWidgets;
  if (!W) return;

  /* ---------- Shared parts of the figures ---------- */
  const get = (v, s) => (typeof v === 'function' ? v(s) : v);
  const num = (v, digits = 2) => root.MathFig.format(v, digits);
  /* Up to `digits` decimals, without trailing zeros. */
  const short = (v, digits = 2) => num(v, (String(Number(Number(v).toFixed(digits))).split('.')[1] || '').length);
  /* Two significant digits, or a power of ten below 0.001, so a small error never reads as zero. */
  const tiny = v => (v !== 0 && abs(v) >= 1e-3 ? num(v, Math.max(0, 1 - floor(Math.log10(abs(v))))) : root.MathFig.format(v));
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
    /* Pixels kept free below a base line near the foot of the plot, for the numbers under it. Set by the calls that write them. */
    let foot = 0;
    const map = (s = fig.state) => {
      const [l, b, r, t] = o.box(fig.width, fig.height, fig.narrow);
      const [xa, xb] = get(o.x, s);
      const [ya, yb] = get(o.y, s);
      let sx = (r - l - pad.l - pad.r) / (xb - xa);
      let sy = (t - b - pad.t - pad.b) / (yb - ya);
      /* `least` lets one side of an equal plot stretch to a readable number of pixels per unit. */
      if (o.equal) { const same = Math.max(Math.min(sx, sy), o.least || 0); sx = Math.min(sx, same); sy = Math.min(sy, same); }
      const x0 = l + pad.l + (r - l - pad.l - pad.r - sx * (xb - xa)) / 2 - xa * sx;
      let y0 = b + pad.b + (t - b - pad.t - pad.b - sy * (yb - ya)) / 2 - ya * sy;
      if (foot && !o.equal && ya <= 0 && yb > 0 && -ya < 0.25 * (yb - ya) && y0 - b < foot) { y0 = b + foot; sy = Math.max(1e-6, (t - pad.t - y0) / yb); }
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
      keepFoot(pixels) { foot = Math.max(foot, pixels); },
      /* Border, grid, axes, and numbers. */
      frame(a = {}) {
        if (a.xAxis !== false && [].concat(a.numbers === undefined ? ['x', 'y'] : a.numbers || []).includes('x')) P.keepFoot(20);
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
        const corner = opts.corner || 'nw';
        return fig.label(s => { const m = map(s); if (corner === 'axis') return [m.X(0) + 14, m.t - 9]; const inset = opts.inset || 12; return [corner.includes('w') ? m.l + inset : m.r - inset, corner.includes('n') ? m.t - 9 : m.b + 9]; }, text,
          { text: true, size: 'sm', prefer: { axis: 'se', nw: 'se', ne: 'sw', sw: 'ne', se: 'nw' }[corner], r: 0, pin: true, priority: 6, room: s => { const m = map(s); return m.r - m.l - 20; }, hue: opts.hue, show: opts.show, halo: true });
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
      /* A heat map in plot coordinates. `limitHeight` moves the plot without a change of state, so the size belongs to the key of the kept map. */
      heat(f, opts) {
        let m = null;
        let kept = [];
        return fig.heat((px, py, s) => {
          if (kept[0] !== s || kept[1] !== fig.width || kept[2] !== fig.height) { m = map(s); kept = [s, fig.width, fig.height]; }
          return f((px - m.X(0)) / m.sx, (py - m.Y(0)) / m.sy, s);
        }, opts);
      },
      polygon: (list, opts) => fig.polygon(s => get(list, s).map(p => at(p)(s)), opts),
      polyline: (list, opts) => fig.polyline(s => get(list, s).map(p => at(p)(s)), opts),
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
      dots: (list, opts) => fig.dots(s => { const m = map(s); return list(s).map(d => Object.assign({}, d, { x: m.X(d.x), y: m.Y(d.y) })); }, opts),
      bars: (list, opts) => fig.bars(s => { const m = map(s); return list(s).map(d => Object.assign({}, d, { x: m.X(d.x), width: (d.width === undefined ? 1 : d.width) * m.sx, y: m.Y(d.y), base: m.Y(d.base || 0) })); }, opts),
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
  /* Numbers 1 to n along the foot of a plot, below its bars or thumbnails. */
  function footNumbers(fig, P, n, spot, show) {
    P.keepFoot(22);
    fig.custom(ctx => range(n).map(i => {
      const m = P.map(ctx.state);
      const [x, y] = ctx.px([m.X(spot(i)), m.b + 9]);
      return ctx.el('text', { class: 'mf-tick', x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': 'middle', text: String(i + 1) });
    }), { layer: 'grid', show });
  }
  /* Numbers along the foot and the left side of a plot: lists of [value, text]. */
  function edgeNumbers(fig, P, o) {
    if (o.x) P.keepFoot(22);
    fig.custom(ctx => {
      const m = P.map(ctx.state);
      const text = ([x, y], anchor, shown) => ctx.el('text', { class: 'mf-tick', x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, text: shown });
      return get(o.x || [], ctx.state).map(([v, t]) => text(ctx.px([m.X(v), m.b + 8]), 'middle', t))
        .concat(get(o.y || [], ctx.state).map(([v, t]) => text(ctx.px([m.l + o.inset, m.Y(v) - 4.5]), 'end', t)));
    }, { layer: 'grid', show: o.show });
  }
  /* A step for the numbers beside a scale from 0 to `top`, small enough for two numbers above 0 where that is possible. */
  const scaleStep = (top, reach) => [2.6, 4, 6].map(parts => root.MathFig.niceStep(top / parts)).find((step, i) => i === 2 || 2 * step < reach * top);
  function piText(v) {
    const q = round(v / (PI / 12));
    if (!q) return '0';
    const g = (a, b) => (b ? g(b, a % b) : abs(a));
    const d = g(q, 12);
    const top = abs(q / d);
    return `${q < 0 ? '−' : ''}${top === 1 ? '' : top}π${12 / d === 1 ? '' : `/${12 / d}`}`;
  }
  /* A lesson can shorten a phone figure until stacked plots get too small. Below this height `low` applies. */
  const isLow = (w, h) => h < 0.78 * w;
  /* Two plots: side by side on a wide page, stacked on a phone. `low` is { side } for side by side, or { share } for another split of the height. */
  const halves = (share, narrowShare = 0.5, low = {}) => {
    const cut = (w, h, narrow) => (!narrow ? [share, 0] : !isLow(w, h) ? [0, narrowShare] : low.side ? [low.side, 0] : [0, low.share || narrowShare]);
    return [
      (w, h, narrow) => { const [x, y] = cut(w, h, narrow); return x ? [0, 0, (w - GAP) * x, h] : [0, (h - GAP) * (1 - y) + GAP, w, h]; },
      (w, h, narrow) => { const [x, y] = cut(w, h, narrow); return x ? [(w - GAP) * x + GAP, 0, w, h] : [0, 0, w, (h - GAP) * (1 - y)]; }
    ];
  };
  const R = String.raw;
  const percent = (v, digits = 0) => `${num(100 * v, digits)}%`;
  const seedParam = { default: 1, min: 1, max: 99999, step: 1, discrete: true, label: 'Sample number' };
  const newSample = (label, extra) => ({ type: 'button', id: 'sample', label, set: s => Object.assign({ seed: s.seed % 99999 + 1 }, extra ? extra(s) : {}), animate: null });
  /* Many small round marks as one path, which stays fast for thousands of them. Points are pixel pairs. */
  const specks = list => list.map(p => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h0`).join('');

  /* ====================================================================================================
     Amplitudes and measurement
     ==================================================================================================== */

  /* ---------- Two paths add as arrows ---------- */
  const secondTip = s => [s.r1 + s.r2 * cos(s.phase * DEG), s.r2 * sin(s.phase * DEG)];
  W.register(Object.assign(stage(350, 400), {
    id: 'quantum.amplitudes',
    title: 'Two paths, two arrows, one chance',
    tags: ['quantum', 'amplitude', 'interference', 'complex numbers', 'landau-quantum-statistical::quantum-states-amplitudes'],
    params: {
      r1: { default: 0.5, min: 0, max: 0.5, step: 0.05, label: 'Length of the first arrow' },
      r2: { default: 0.4, min: 0, max: 0.5, step: 0.05, label: 'Length of the second arrow' },
      phase: { default: 60, min: -180, max: 180, step: 5, label: 'Phase between the arrows in degrees' }
    },
    derive: s => interfere(s.r1, s.r2, s.phase * DEG),
    controls: [
      { type: 'slider', key: 'phase', label: R`Phase $\varphi$`, unit: '°', hue: 'persimmon' },
      { type: 'slider', key: 'r2', label: 'Length of arrow 2', hue: 'persimmon', digits: 2 }
    ],
    readout: [
      { label: 'Add arrows, then square', value: s => num(s.together, 3), hue: 'iris' },
      { label: 'Square, then add', value: s => num(s.separate, 3) }
    ],
    describe: s => `Two paths lead to one detector. Their complex amplitudes are arrows of length ${num(s.r1)} and ${num(s.r2)}, turned ${short(s.phase)} degrees apart. Adding the arrows and squaring the length gives the chance ${num(s.together, 3)}. Squaring each length first would give ${num(s.separate, 3)}. The difference, ${num(s.cross, 3)}, is the interference term. The phase shared by both arrows changes nothing.`,
    goals: {
      dark: { prompt: 'Two open paths, and nothing arrives. Bring the chance to zero.', check: s => s.r1 > 0.1 && s.r2 > 0.1 && s.together < 0.002, solution: s => ({ r2: s.r1, phase: 180 }) },
      sure: { prompt: 'Make the chance as large as it can be: 1.', check: s => s.together > 0.995, solution: { r2: 0.5, phase: 0 } },
      neutral: { prompt: 'Find a phase at which both recipes give the same chance.', check: s => s.r2 > 0.1 && abs(s.cross) < 0.004, solution: s => ({ r2: max(s.r2, 0.4), phase: 90 }) },
      quarter: { prompt: 'Use two arrows of length 0.5 to get the chance of one arrow alone: 0.25.', check: s => s.r1 > 0.49 && s.r2 > 0.49 && abs(s.together - 0.25) < 0.005, solution: { r2: 0.5, phase: 120 } }
    },
    build(fig) {
      const [left, right] = halves(0.52, 0.56, { side: 0.52 });
      const A = plot(fig, { box: left, x: [-0.22, 1.1], y: [-0.6, 0.6], equal: true, pad: { l: 8, r: 8, t: 8, b: 8 } });
      const B = plot(fig, { box: right, x: [-180, 180], y: [-0.16, 1.3], pad: { l: 38, r: 22, t: 14, b: 8 } });
      A.frame({ numbers: false, step: 0.5, xLabel: R`\mathrm{Re}`, yLabel: R`\mathrm{Im}` });
      B.frame({ yAxis: false, step: [90, 0.5], tick: v => `${short(v)}°` });
      edgeNumbers(fig, B, { y: [[0.5, '0.5'], [1, '1']], inset: 32 });
      /* Every place the second arrow can end. */
      fig.circle(A.at(s => [s.r1, 0]), s => s.r2 * A.map(s).sx, { hue: 'persimmon', stroke: 'hue', fill: false, width: 1.75, dash: '2 7', opacity: 0.8 });
      A.vector([0, 0], s => [s.r1, 0], { hue: 'cobalt', width: 5, show: s => s.r1 > 0.02 });
      A.vector(s => [s.r1, 0], secondTip, { hue: 'persimmon', width: 5, show: s => s.r2 > 0.02 });
      A.vector([0, 0], secondTip, { hue: 'iris', width: 6, key: true, show: s => s.together > 0.0004 });
      fig.angle(A.at(s => [s.r1 + 0.3, 0]), A.at(s => [s.r1, 0]), A.at(secondTip), { r: 17, stroke: 'persimmon', label: { tex: R`\varphi`, hue: 'persimmon' }, show: s => abs(s.phase) > 14 && s.r2 > 0.18 });
      A.label(s => [s.r1 / 2, 0], 'a_1', { hue: 'cobalt', prefer: s => (s.phase < 0 ? 'n' : 's'), r: 7, show: s => s.r1 > 0.1 });
      /* At a small scale the arrows leave no room between them: the second name moves to its tip, and the name of the sum to its tail. */
      const small = s => A.map(s).sx < 140;
      const sideways = s => fig.narrow && isLow(fig.width, fig.height);
      A.label(s => { const k = small(s) ? 1 : 0.7; return [s.r1 + k * s.r2 * cos(s.phase * DEG), k * s.r2 * sin(s.phase * DEG)]; }, 'a_2', { hue: 'persimmon', prefer: s => (s.phase + (s.phase < 0 ? 90 : -90)) * DEG, r: s => (small(s) ? 17 : 8), show: s => s.r2 > 0.1 });
      A.label(s => secondTip(s).map(v => (small(s) && !sideways(s) ? 0 : 0.6 * v)), 'a_1 + a_2', { hue: 'iris', prefer: s => ((s.phase < 0) === (small(s) && !sideways(s)) ? 'nw' : 'sw'), r: 8, priority: 0, show: s => s.together > 0.12 && s.r1 > 0.1 });
      A.knob(null, secondTip, null, {
        hue: 'persimmon', step: [0.05, 0.05], name: 'Tip of the second arrow', valueText: s => `length ${num(s.r2)}, phase ${short(s.phase)} degrees`,
        to: ([x, y], s) => {
          const length = min(0.5, round(hypot(x - s.r1, y) / 0.05) * 0.05);
          return length < 0.03 ? { r2: 0 } : { r2: length, phase: round(atan2(y, x - s.r1) / DEG / 5) * 5 };
        }
      });
      B.title('Chance at the detector', { corner: 'ne', show: () => !fig.narrow });
      B.title('Chance', { corner: 'nw', show: () => fig.narrow });
      B.segment(s => [-180, s.separate], s => [180, s.separate], { stroke: 'muted', width: 2.5, dash: '3 7' });
      B.curve((x, s) => interfere(s.r1, s.r2, x * DEG).together, { hue: 'iris', width: 3.5, domain: [-180, 180] });
      B.segment(s => [s.phase, s.separate], s => [s.phase, s.together], { hue: 'rose', width: 5 });
      B.point(s => [s.phase, s.together], { hue: 'iris', r: 7.5 });
      /* The curve can pass on either side of the bar, so its name stands in the top corner, above the highest curve. */
      fig.label(s => { const m = B.map(s); return [m.r - 12, m.t - (fig.narrow ? 9 : 27)]; }, () => { const m = B.map(); return m.r - m.l > 200 ? 'bar: interference' : 'interference'; },
        { text: true, size: 'sm', hue: 'rose', prefer: 'sw', r: 0, pin: true, priority: 5, halo: true, show: s => abs(s.cross) > 0.02 });
    }
  }));

  /* ---------- The double slit, one particle at a time ---------- */
  const MOST = 2000;
  const HIST = 50;
  const landings = remember(seed => { const next = rng(seed, 11); return range(MOST).map(() => [next(), next(), next()]); });
  const slitPeak = remember((d, a) => { let top = 0; for (let i = 0; i <= 400; i++) top = max(top, slitShape(i / 800, d, a, 1)); return top / slitTable(d, a, 1).area; });
  const WAVE = 0.02;
  W.register(Object.assign(stage(440, 402), {
    id: 'quantum.double-slit',
    title: 'One particle at a time through two slits',
    tags: ['quantum', 'interference', 'probability', 'measurement', 'landau-quantum-statistical::quantum-states-amplitudes', 'landau-quantum-statistical::density-matrices'],
    params: {
      n: { default: 40, min: 0, max: MOST, step: 1, discrete: true, label: 'Particles sent' },
      mark: { default: 0, min: 0, max: 1, step: 0.05, label: 'How well the path is on record, from 0 to 1' },
      d: { default: 4, min: 2, max: 10, step: 0.5, label: 'Distance between the slits in wavelengths' },
      a: { default: 1.2, min: 0.5, max: 2, step: 0.1, label: 'Width of each slit in wavelengths' },
      x: { default: 0.2, min: -0.48, max: 0.48, step: 0.005, label: 'Reading place on the screen (sine of the angle)' },
      seed: seedParam
    },
    derive(s) {
      const sight = 1 - s.mark;
      return { sight, sent: floor(s.n + 1e-9), detour: s.d * s.x, spacing: 1 / s.d, level: slitShape(s.x, s.d, s.a, sight) / slitTable(s.d, s.a, sight).area / slitPeak(s.d, s.a) };
    },
    controls: [
      { type: 'play', key: 'n', label: 'Send particles', duration: 16000 },
      { type: 'button', id: 'one', label: 'Send one', set: s => ({ n: min(MOST, s.sent + 1) }), animate: null },
      { type: 'toggle', key: 'mark', values: [0, 1], label: 'Record the path', animate: 'glide' },
      { type: 'slider', key: 'd', label: 'Slit distance $d$', format: v => `${num(v, 1)} λ`, hue: 'cobalt' },
      newSample('New run')
    ],
    readout: [
      { label: 'Sent', value: s => num(s.sent, 0) },
      { label: 'Path difference', value: s => `${num(abs(s.detour))} λ`, hue: 'rose' },
      { label: 'Density here', value: s => num(s.level), hue: 'iris' }
    ],
    describe: s => `${s.sent} particles have passed two slits ${num(s.d, 1)} wavelengths apart, one at a time, in the far-field model. ${s.mark > 0.95 ? 'A record of the path exists, so the chances of the two paths add and the screen shows one broad hump.' : s.mark < 0.05 ? `No record of the path exists, so the amplitudes add. Bright stripes lie ${num(s.spacing, 3)} apart in the sine of the angle.` : `The record of the path is partial, and the stripes keep ${percent(s.sight)} of their contrast.`} At the reading place the two paths differ by ${num(abs(s.detour))} wavelengths, and the density is ${num(s.level)} of the brightest possible value. Each particle lands at one random place. The picture of the slits is not to scale.`,
    goals: {
      dark: { prompt: 'Move the reading place onto a dark stripe.', check: s => s.mark < 0.05 && s.level < 0.01, solution: s => ({ mark: 0, x: 1 / (2 * s.d) }) },
      'first-bright': { prompt: 'Find the bright stripe where one path is exactly one wavelength longer.', check: s => s.mark < 0.05 && abs(abs(s.detour) - 1) < 0.03, solution: s => (s.d < 2.1 ? { mark: 0, d: 4, x: 0.25 } : { mark: 0, x: 1 / s.d }) },
      record: { prompt: 'Record the path and send at least 1000 particles. What happens to the stripes?', check: s => s.mark > 0.95 && s.sent >= 1000, solution: { mark: 1, n: 1500 } },
      closer: { prompt: 'Bring the bright stripes twice as close together, to 0.125.', check: s => s.mark < 0.05 && abs(s.spacing - 0.125) < 0.002, solution: { mark: 0, d: 8 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.36);
      const side = { l: 14, r: 14 };
      const WALL = 0.76;
      /* The wall stays at least 36 pixels below the top edge, so the caption fits above it in a low figure. */
      const roof = () => { const [, b, , t] = topBox(fig.width, fig.height, fig.narrow); return max(1, WALL / (1 - 26 / max(40, t - b - 26))); };
      const A = plot(fig, { box: topBox, x: [-SCREEN, SCREEN], y: () => [0, roof()], pad: Object.assign({ t: 10, b: 16 }, side) });
      const B = plot(fig, { box: lowBox, x: [-SCREEN, SCREEN], y: [-0.16, 1.9], pad: Object.assign({ t: 8, b: 8 }, side) });
      const slit = (s, k) => k * s.d * WAVE / 2;
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ yAxis: false, step: [0.25, 5], tick: v => short(v) });
      B.label([SCREEN, 0], R`\sin\theta`, { prefer: 'sw', r: 5, pin: true });
      /* Waves spread from each slit. The wall hides what lies behind it. */
      A.draw((s, { px, X, Y, m }) => {
        const [y0, y1] = [Y(WALL), Y(-0.2)];
        const gap = 17;
        return [-1, 1].map(k => {
          const [cx] = px(slit(s, k), 0);
          const d = range(ceil((y1 - y0) * 1.9 / gap)).map(i => { const r = gap * (i + 1); return `M${(cx - r).toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 0 ${(cx + r).toFixed(1)} ${y0.toFixed(1)}`; }).join('');
          return { d, hue: k < 0 ? 'cobalt' : 'persimmon', stroke: 'hue', width: 1.5, opacity: 0.26 };
        });
      }, { layer: 'fill', quiet: true });
      A.draw((s, { X, Y }) => {
        const half = s.a * WAVE / 2;
        const y = Y(WALL);
        const stops = [-0.6, slit(s, -1) - half, slit(s, -1) + half, slit(s, 1) - half, slit(s, 1) + half, 0.6].map(X);
        return { d: [0, 2, 4].map(i => `M${stops[i].toFixed(1)} ${y.toFixed(1)}H${max(stops[i], stops[i + 1]).toFixed(1)}`).join(''), stroke: 'ink', width: 7, 'stroke-linecap': 'butt' };
      });
      [-1, 1].forEach(k => A.segment(s => [slit(s, k), WALL], s => [s.x, 0], { hue: k < 0 ? 'cobalt' : 'persimmon', width: 2.75 }));
      [-1, 1].forEach(k => fig.circle(A.at(s => [slit(s, k), WALL]), 9, { hue: k < 0 ? 'cobalt' : 'persimmon', fill: 'solid', stroke: 'paper', width: 2, opacity: s => s.mark, show: s => s.mark > 0.02 }));
      A.title(s => (s.mark > 0.95 ? 'Path on record' : s.mark < 0.05 ? 'No record of the path' : 'Partial record'), { corner: 'nw' });
      /* The landing places: a point keeps its random number, so a new pattern moves every point to its new place. */
      const place = s => slitTable(s.d, s.a, s.sight);
      const shown = s => landings(s.seed).slice(0, s.sent);
      B.draw((s, { px }) => {
        const table = place(s);
        const spots = [[], [], []];
        shown(s).forEach(([q, h, which]) => spots[s.mark > 0.5 ? (which < 0.5 ? 0 : 1) : 2].push(px(slitLand(table, q), 1.18 + 0.62 * h)));
        const width = s.sent > 700 ? 2.6 : s.sent > 200 ? 3.2 : 4.2;
        return spots.map((list, i) => (list.length ? { d: specks(list), hue: ['cobalt', 'persimmon', 'iris'][i], stroke: 'hue', width, opacity: s.sent > 700 ? 0.7 : 0.9 } : null));
      }, { quiet: true });
      B.bars(s => {
        const table = place(s);
        const counts = new Array(HIST).fill(0);
        shown(s).forEach(([q]) => { counts[min(HIST - 1, floor((slitLand(table, q) + SCREEN) * HIST))] += 1; });
        return counts.map((c, i) => ({ x: -SCREEN + (i + 0.5) / HIST, width: 1 / HIST, y: s.sent ? min(1.06, c * HIST / s.sent / slitPeak(s.d, s.a)) : 0 }));
      }, { hue: 'iris', fill: 0.3, gap: 1, round: 1 });
      B.curve((u, s) => (abs(u) > SCREEN ? NaN : slitShape(u, s.d, s.a, s.sight) / place(s).area / slitPeak(s.d, s.a)), { hue: 'iris', width: 3, key: true });
      fig.segment(s => A.at([s.x, 0])(s), s => B.at([s.x, 0])(s), { stroke: 'rose', width: 1.75, dash: '2 6' });
      B.point(s => [s.x, s.level], { hue: 'rose', r: 6 });
      A.knob('x', s => [s.x, 0], p => p[0], { axis: 'x', snap: 0.005, step: 0.01, hue: 'rose', name: 'Reading place on the screen', valueText: s => `path difference ${num(abs(s.detour))} wavelengths, density ${num(s.level)}` });
    }
  }));

  /* ---------- A chain of Stern-Gerlach gates ---------- */
  const ATOMS = 100;
  const beam = remember(seed => { const next = rng(seed, 21); return range(ATOMS).map(() => [next(), next(), next()]); });
  /* Chance to be in the beam after the source and after each gate. Atoms leave the oven without a preferred direction. */
  function gateShares(s) {
    const first = 0.5;
    const second = s.middle ? first * spinPass(s.a1, s.a2) : first;
    return [1, first, second, second * spinPass(s.middle ? s.a2 : s.a1, s.a3)];
  }
  const wrapDeg = v => { const q = ((v + 180) % 360 + 360) % 360 - 180; return q === -180 ? 180 : q; };
  const GATES = ['a1', 'a2', 'a3'];
  W.register(Object.assign(stage(380, 326), {
    id: 'quantum.spin-gates',
    title: 'A chain of spin gates',
    tags: ['quantum', 'spin', 'measurement', 'probability', 'landau-quantum-statistical::quantum-spin', 'landau-quantum-statistical::quantum-observables-uncertainty'],
    params: {
      a1: { default: 0, min: -180, max: 180, step: 15, label: 'Direction of gate 1 in degrees from up' },
      a2: { default: 90, min: -180, max: 180, step: 15, label: 'Direction of gate 2 in degrees from up' },
      a3: { default: 180, min: -180, max: 180, step: 15, label: 'Direction of gate 3 in degrees from up' },
      middle: { default: false, options: [false, true], label: 'Gate 2 is in the beam' },
      seed: seedParam
    },
    derive(s) {
      const shares = gateShares(s);
      const from = s.middle ? s.a2 : s.a1;
      const left = beam(s.seed).map(([p, q, r]) => (p >= 0.5 ? 0 : s.middle && q >= spinPass(s.a1, s.a2) ? 1 : r >= spinPass(from, s.a3) ? 2 : 3));
      return { shares, passed: shares[3], left, counted: left.filter(k => k === 3).length };
    },
    controls: [
      { type: 'toggle', key: 'middle', label: 'Gate 2 in the beam', hue: 'persimmon' },
      { type: 'button', id: 'swap', label: 'Swap gates 2 and 3', set: s => ({ a2: s.a3, a3: s.a2 }), show: s => s.middle },
      newSample('Fire 100 new atoms')
    ],
    readout: [
      { label: 'Chance to pass all', value: s => percent(s.passed, 1), hue: 'iris' },
      { label: 'Atoms counted', value: s => `${s.counted} of 100` }
    ],
    describe: s => `Spin one-half atoms leave an oven with no preferred direction and meet gates that keep only spin along ${num(s.a1, 0)}${s.middle ? `, then ${num(s.a2, 0)},` : ''} and then ${num(s.a3, 0)} degrees from up. ${s.middle ? 'Gate 2 is in the beam.' : 'Gate 2 is out of the beam.'} A gate passes an atom prepared along another direction with the squared cosine of half the angle between them. The chance to pass all gates is ${num(100 * s.passed, 1)} percent, and ${s.counted} of 100 simulated atoms did.`,
    goals: {
      revive: { prompt: 'Gates 1 and 3 point opposite ways, and no atom gets through. Leave both as they are and get some through.', check: s => abs(abs(wrapDeg(s.a1 - s.a3)) - 180) < 1 && s.passed > 0.05, solution: s => ({ a3: wrapDeg(s.a1 + 180), middle: true, a2: wrapDeg(s.a1 + 90) }) },
      order: { prompt: 'Keep gate 2 in the beam, turned 90° from gate 1. Set gate 3 so that a quarter of the atoms pass.', check: s => s.middle && abs(abs(wrapDeg(s.a2 - s.a1)) - 90) < 1 && abs(s.passed - 0.25) < 0.004, solution: s => ({ middle: true, a2: wrapDeg(s.a1 + 90), a3: wrapDeg(s.a1 + 90) }) },
      block: { prompt: 'Put gate 2 in the beam and still stop every atom.', check: s => s.middle && s.passed < 0.001, solution: s => ({ middle: true, a2: wrapDeg(s.a1 + 180) }) },
      agree: { prompt: 'Let every atom that leaves gate 1 pass all the others.', check: s => s.passed > 0.499, solution: s => ({ a2: s.a1, a3: s.a1 }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.5);
      const A = plot(fig, { box: topBox, x: [0, 4], y: [-1, 1], pad: { l: 0, r: 0, t: 26, b: 6 } });
      const B = plot(fig, { box: lowBox, x: [0, 4], y: [0, 1], pad: { l: 0, r: 0, t: 0, b: 0 } });
      const present = [() => true, s => s.middle, () => true];
      const radius = s => { const m = A.map(s); return min(0.33 * m.sx, 0.78 * m.sy, 52); };
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      /* The beam: its width follows the share of atoms left in it. */
      range(4).forEach(i => A.segment([i ? i : 0.36, 0], [i < 3 ? i + 1 : 3.8, 0], { hue: 'iris', width: s => max(1.5, 22 * s.shares[i]), dash: s => (s.shares[i] < 0.002 ? '1 6' : null), opacity: s => (s.shares[i] < 0.002 ? 0.6 : 1) }));
      A.draw((s, { px }) => {
        const [x, y] = px(3.8, 0);
        return { d: `M${x} ${y - 13}a13 13 0 0 1 0 26z`, fill: 'soft', stroke: 'ink', width: 2, hue: 'iris' };
      });
      A.draw((s, { px }) => { const [x, y] = px(0.2, 0); return { d: `M${x - 13} ${y - 13}h20l7 6v14l-7 6h-20z`, fill: 'soft', stroke: 'ink', width: 2, hue: 'iris' }; });
      GATES.forEach((key, i) => {
        const center = A.at([i + 1, 0]);
        const tip = (s, k) => { const [x, y] = center(s); const r = radius(s) * k; return [x + r * sin(s[key] * DEG), y + r * cos(s[key] * DEG)]; };
        fig.circle(center, radius, { fill: 'paper', stroke: 'ink', width: 2.25, show: present[i] });
        fig.circle(center, radius, { fill: false, stroke: 'muted', width: 1.75, dash: '3 6', show: s => !present[i](s) });
        fig.segment(s => tip(s, -0.5), s => tip(s, 0), { hue: 'persimmon', stroke: 'hue', width: 5, opacity: 0.28, show: present[i] });
        fig.vector(s => tip(s, 0), s => tip(s, 0.74), { hue: 'persimmon', width: 5, show: present[i], key: i === 2 });
        A.label(s => [i + 1, radius(s) / A.map(s).sy], `Gate ${i + 1}`, { text: true, size: 'sm', prefer: 'n', r: 4, pin: true, hue: i === 1 ? 'persimmon' : undefined });
        fig.handle({
          key, at: s => tip(s, 1), snap: 15, step: 15, hue: 'persimmon', show: present[i], name: `Direction of gate ${i + 1}`, valueText: s => `${short(s[key])} degrees from up`,
          to: (p, s) => { const c = center(s); return { [key]: atan2(p[0] - c[0], p[1] - c[1]) / DEG }; }
        });
      });
      /* 100 atoms: which are still in the beam after each step. */
      B.draw((s, { px, m }) => {
        const pitch = min((m.r - m.l) / 4 / 11.6, (m.t - m.b - 34) / 10);
        const [on, off] = [[], []];
        range(4).forEach(k => {
          const [cx, cy] = px(k + 0.5, 0.5);
          s.left.forEach((stop, i) => (stop >= k ? on : off).push([cx + (i % 10 - 4.5) * pitch, cy - 11 + (floor(i / 10) - 4.5) * pitch]));
        });
        return [{ d: specks(off), stroke: 'grid', width: pitch * 0.42 }, { d: specks(on), hue: 'iris', stroke: 'hue', width: pitch * 0.74 }];
      }, { quiet: true });
      range(4).forEach(k => fig.label(s => { const m = B.map(s); return [m.X(k + 0.5), m.b + 14]; }, s => { const count = k ? s.left.filter(v => v >= k).length : 100; return fig.width < 310 ? String(count) : `${k ? `after ${k}` : 'leave'}: ${count}`; }, { text: true, size: 'sm', prefer: 'c', pin: true }));
    }
  }));

  /* ====================================================================================================
     Waves in wells and past barriers
     ==================================================================================================== */

  /* ---------- Levels of a square well ---------- */
  const WELL_TOP = 21;
  const wellDepth = s => (s.kind === 'infinite' ? Infinity : s.V);
  const wellMemo = remember((kind, V, L, n) => wellState(kind === 'infinite' ? Infinity : V, L, n), 60);
  const stateOf = (s, n) => wellMemo(s.kind, s.kind === 'infinite' ? 0 : s.V, s.L, n);
  W.register(Object.assign(stage(440, 402), {
    id: 'quantum.well',
    title: 'Only some waves fit in a well',
    tags: ['quantum', 'bound states', 'standing waves', 'energy levels', 'landau-quantum-statistical::quantum-bound-states', 'landau-quantum-statistical::quantum-dynamics'],
    params: {
      kind: { default: 'infinite', options: ['infinite', 'finite'], label: 'Walls' },
      L: { default: 2, min: 1, max: 4, step: 0.1, label: 'Width of the well' },
      V: { default: 12, min: 1, max: 18, step: 0.5, label: 'Depth of the finite well' },
      n: { default: 1, min: 1, max: 6, step: 1, discrete: true, label: 'Level' },
      state: { default: 'one', options: ['one', 'two'], label: 'One level, or an equal superposition with the next' },
      t: { default: 0, min: 0, max: 8, label: 'Time' }
    },
    derive(s) {
      const bound = s.kind === 'infinite' ? Infinity : wellCount(s.V, s.L);
      const fits = s.kind === 'infinite' ? max(1, floor(s.L * sqrt(2 * WELL_TOP) / PI)) : bound;
      const level = min(s.n, fits);
      const own = stateOf(s, level);
      const next = level < fits ? stateOf(s, level + 1) : null;
      const both = s.state === 'two' && !!next;
      return { bound, fits, level, E: own.E, nodes: level - 1, outside: own.outside, ratio: own.E / stateOf(s, 1).E, both, beat: next ? next.E - own.E : 0 };
    },
    controls: [
      { type: 'stepper', key: 'n', label: 'Level $n$', hue: 'cobalt' },
      { type: 'segmented', key: 'kind', label: 'Walls', hideLabel: true, options: [{ value: 'infinite', label: 'Hard walls' }, { value: 'finite', label: 'Finite depth' }], animate: null },
      { type: 'segmented', key: 'state', label: 'State', hideLabel: true, options: [{ value: 'one', label: 'One level' }, { value: 'two', label: 'Add the next' }], animate: null },
      { type: 'play', key: 't', label: 'Run time', duration: 18000 }
    ],
    readout: [
      { label: 'Energy', value: s => num(s.E), hue: 'cobalt', show: s => !s.both },
      { label: 'Compared with $E_1$', value: s => `${num(s.ratio)}×`, show: s => !s.both && s.kind === 'infinite' },
      { label: 'Energy gap', value: s => num(s.beat), hue: 'cobalt', show: s => s.both },
      { label: 'Bound levels', value: s => String(s.bound), show: s => s.kind === 'finite' },
      { label: 'Found outside', value: s => percent(s.outside), hue: 'persimmon', show: s => s.kind === 'finite' && !s.both }
    ],
    describe: s => `A particle in a square well of width ${num(s.L, 1)} with ${s.kind === 'infinite' ? 'walls of infinite height' : `depth ${num(s.V, 1)}, which holds ${s.bound} bound ${s.bound === 1 ? 'level' : 'levels'}`}, in units where h-bar and the mass are 1. ${s.both ? `The state is an equal superposition of levels ${s.level} and ${s.level + 1}. Its density sloshes at the rate set by the energy gap ${num(s.beat)}.` : `Level ${s.level} has energy ${num(s.E)} and ${s.nodes} ${s.nodes === 1 ? 'node' : 'nodes'}. Its wave swings in time while its density stands still.${s.kind === 'finite' ? ` The chance of finding the particle outside the well is ${num(100 * s.outside, 0)} percent.` : ''}`} The time is ${num(s.t)}.`,
    goals: {
      'two-nodes': { prompt: 'Show a level whose wave crosses zero twice inside the well.', check: s => !s.both && s.nodes === 2, solution: s => ({ state: 'one', n: 3, L: max(s.L, 2.4), V: max(s.V, 12) }) },
      quarter: { prompt: 'Between hard walls, change the width until the lowest energy is a quarter of its value at width 2.', check: s => s.kind === 'infinite' && s.level === 1 && abs(s.E - PI * PI / 32) < 0.012, solution: { kind: 'infinite', n: 1, state: 'one', L: 4 } },
      single: { prompt: 'Build a finite well that holds exactly one level.', check: s => s.kind === 'finite' && s.bound === 1, solution: { kind: 'finite', L: 1.2, V: 3 } },
      leak: { prompt: 'Find a level of a finite well with at least 30% of its density outside.', check: s => s.kind === 'finite' && !s.both && s.outside >= 0.3, solution: { kind: 'finite', state: 'one', L: 1, V: 1, n: 1 } },
      slosh: { prompt: 'Make a state whose density moves, and run it.', check: s => s.both && s.t > 0.4, solution: s => ({ state: 'two', kind: 'infinite', L: max(s.L, 2), n: 1, t: 0.85 }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.64);
      const side = { l: 10, r: 10 };
      const X = [-3.2, 3.2];
      const A = plot(fig, { box: topBox, x: X, y: [-1.6, WELL_TOP], pad: Object.assign({ t: 6, b: 6 }, side) });
      const tall = s => 2.7 / s.L + 0.12;
      const B = plot(fig, { box: lowBox, x: X, y: s => [-0.1 * tall(s), tall(s)], pad: Object.assign({ t: 14, b: 4 }, side) });
      const wall = fig.follow(s => (s.kind === 'infinite' ? WELL_TOP + 3 : s.V), 'glide');
      const lift = 2.6;
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, yAxis: false, numbers: false, step: 1 });
      /* The potential: solid ground inside, walls at the sides. */
      A.draw((s, { X: x, Y, m }) => {
        const [a, b] = [x(-s.L / 2), x(s.L / 2)];
        const [low, high] = [Y(0), Y(wall())];
        const [l, r] = [x(m.x[0]) - 4, x(m.x[1]) + 4];
        const foot = Y(m.y[0]) + 4;
        return [
          { d: `M${l} ${high}H${a}V${low}H${b}V${high}H${r}V${foot}H${l}Z`, hue: 'muted', fill: 0.16, stroke: false },
          { d: `M${l} ${high}H${a}V${low}H${b}V${high}H${r}`, stroke: 'ink', width: 3, marks: range(9).map(i => [lerp(a, b, i / 8), low]) }
        ];
      }, { layer: 'fill' });
      const phase = (E, t) => cos(E * t);
      A.draw((s, { px, X: x }) => range(min(s.fits, 9)).map(i => {
        const n = i + 1;
        const state = stateOf(s, n);
        const on = n === s.level || (s.both && n === s.level + 1);
        const y = px(0, state.E)[1];
        const reach = on ? 3.05 : s.L / 2;
        const wave = on ? range(161).map(k => { const q = lerp(-3.05, 3.05, k / 160); return px(q, state.E + lift * state.psi(q) * phase(state.E, s.t) * (s.both ? 0.75 : 1)); }) : [];
        const hue = n === s.level ? 'cobalt' : 'persimmon';
        return [
          { d: `M${x(-reach)} ${y}H${x(reach)}`, hue: on ? hue : 'muted', stroke: on ? 'hue' : 'muted', width: on ? 1.75 : 2, dash: on ? '2 6' : null },
          on ? { d: pathOf(wave), hue, stroke: 'hue', width: 3.5, marks: wave } : null
        ];
      }).flat());
      const density = (q, s) => {
        const a = stateOf(s, s.level).psi(q);
        if (!s.both) return a * a;
        const b = stateOf(s, s.level + 1).psi(q);
        return (a * a + b * b) / 2 + a * b * cos(s.beat * s.t);
      };
      B.area(density, 0, s => [-s.L / 2, s.L / 2], { hue: 'iris', fill: 0.26 });
      B.area(density, 0, s => [-3.2, -s.L / 2], { hue: 'persimmon', fill: 0.4, show: s => s.kind === 'finite' });
      B.area(density, 0, s => [s.L / 2, 3.2], { hue: 'persimmon', fill: 0.4, show: s => s.kind === 'finite' });
      B.curve(density, { hue: 'iris', width: 3.5, key: true, domain: [-3.15, 3.15] });
      [-1, 1].forEach(k => B.segment(s => [k * s.L / 2, 0], s => [k * s.L / 2, 0.86 * tall(s)], { stroke: 'muted', width: 1.75, dash: '2 6' }));
      A.label(s => [-s.L / 2, s.E], s => `n = ${s.level}`, { hue: 'cobalt', prefer: s => (s.E < 3 ? 'nw' : 'w'), r: 7, optional: true });
      B.title(R`Density $|\psi|^2$`, { corner: 'nw', hue: 'iris' });
      A.title(R`Wave $\mathrm{Re}\,\psi$`, { corner: 'nw', hue: 'cobalt' });
      A.knob('L', s => [s.L / 2, 0], p => 2 * p[0], { axis: 'x', snap: 0.1, step: 0.1, hue: 'ink', name: 'Width of the well', valueText: s => `width ${num(s.L, 1)}` });
      A.knob('V', s => [2.75, s.V], p => p[1], { axis: 'y', snap: 0.5, step: 0.5, hue: 'ink', show: s => s.kind === 'finite', name: 'Depth of the well', valueText: s => `depth ${num(s.V, 1)}, ${s.bound} levels` });
    }
  }));

  /* ---------- A free wave packet ---------- */
  W.register(Object.assign(stage(420, 402), {
    id: 'quantum.wavepacket',
    title: 'A sharp packet spreads fast',
    tags: ['quantum', 'uncertainty', 'momentum', 'wave packet', 'landau-quantum-statistical::quantum-observables-uncertainty', 'landau-quantum-statistical::quantum-dynamics'],
    params: {
      s0: { default: 0.8, min: 0.4, max: 2, step: 0.05, label: 'Position spread at time 0' },
      k0: { default: 2, min: 0, max: 3, step: 0.1, label: 'Mean momentum' },
      t: { default: 1.5, min: 0, max: 4, step: 0.05, label: 'Time' }
    },
    derive(s) {
      const dx = packetWidth(s.t, s.s0);
      const dp = 1 / (2 * s.s0);
      return { dx, dp, product: dx * dp, grown: dx / s.s0, center: s.k0 * s.t };
    },
    controls: [
      { type: 'play', key: 't', label: 'Let it fly', duration: 8000 },
      { type: 'slider', key: 's0', label: R`Starting spread $\Delta x_0$`, hue: 'cobalt', digits: 2 }
    ],
    readout: [
      { label: R`$\Delta x$`, value: s => num(s.dx), hue: 'cobalt' },
      { label: R`$\Delta p$`, value: s => num(s.dp), hue: 'persimmon' },
      { label: R`$\Delta x\,\Delta p$`, value: s => R`$${s.product.toFixed(2)} \ge 0.5$` }
    ],
    describe: s => `A free Gaussian packet with mean momentum ${num(s.k0, 1)} at time ${num(s.t)}, in units where h-bar and the mass are 1. It started with position spread ${num(s.s0)} and now has spread ${num(s.dx)} around ${num(s.center, 1)}. Its momentum spread stays ${num(s.dp)}. The product of the spreads is ${num(s.product)}. No state has a product below one half.`,
    goals: {
      bound: { prompt: R`Bring $\Delta x\,\Delta p$ down to its lowest possible value.`, check: s => s.product < 0.5005, solution: { t: 0 } },
      double: { prompt: 'Stop when the packet is twice as wide as at the start.', check: s => abs(s.grown - 2) < 0.03, solution: s => (2 * sqrt(3) * s.s0 * s.s0 <= 4 ? { t: 2 * sqrt(3) * s.s0 * s.s0 } : { s0: 0.8, t: 2 * sqrt(3) * 0.64 }) },
      still: { prompt: 'Make a packet that spreads without traveling, and wait until time 2 or later.', check: s => s.k0 < 0.05 && s.t >= 2, solution: s => ({ k0: 0, t: max(s.t, 2.5) }) },
      sharp: { prompt: R`Make the momentum known to within $\Delta p \le 0.25$. What does the packet look like?`, check: s => s.dp <= 0.2501, solution: { s0: 2 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.6);
      const A = plot(fig, { box: topBox, x: [-5.2, 16], y: s => { const top = 1.24 * pow(TAU * s.s0 * s.s0, -0.25); return [-top, top]; }, pad: { l: 8, r: 8, t: 12, b: 6 } });
      const B = plot(fig, { box: lowBox, x: [-2.2, 5.2], y: s => [-0.24 * sqrt(2 / PI) * s.s0, 1.32 * sqrt(2 / PI) * s.s0], pad: { l: 8, r: 8, t: 12, b: 4 } });
      const size = (x, s) => { const [a, b] = packet(x, s.t, s.s0, s.k0); return hypot(a, b); };
      const start = (x, s) => size(x, { t: 0, s0: s.s0, k0: s.k0 });
      A.frame({ yAxis: false, step: [5, 10], xLabel: 'x' });
      B.frame({ yAxis: false, step: [1, 10], grid: false, xLabel: 'p' });
      A.curve(start, { stroke: 'muted', width: 1.75, dash: '2 6', show: s => s.t > 0.02 });
      A.area(size, (x, s) => -size(x, s), null, { hue: 'cobalt', fill: 0.15 });
      A.curve((x, s) => packet(x, s.t, s.s0, s.k0)[0], { hue: 'cobalt', width: 3, key: true });
      A.title(R`Wave $\mathrm{Re}\,\psi$ inside $\pm|\psi|$`, { corner: 'ne', hue: 'cobalt' });
      B.title(R`Momentum density $|\phi(p)|^2$`, { corner: 'nw', hue: 'persimmon' });
      const momentum = (k, s) => packetMomentum(k, s.s0, s.k0);
      B.area(momentum, 0, null, { hue: 'persimmon', fill: 0.18 });
      B.curve(momentum, { hue: 'persimmon', width: 3.5 });
      /* One spread to each side of the mean. */
      const bar = (P, mid, half, y, hue, tex) => {
        P.segment(s => [mid(s) - half(s), y(s)], s => [mid(s) + half(s), y(s)], { hue, width: 4 });
        [-1, 1].forEach(k => P.point(s => [mid(s) + k * half(s), y(s)], { hue, r: 4.5 }));
        P.label(s => [mid(s) + half(s), y(s)], tex, { hue, prefer: 'e', r: 9, optional: true });
      };
      bar(A, s => s.center, s => s.dx, s => -1.06 * pow(TAU * s.s0 * s.s0, -0.25), 'cobalt', R`\pm\Delta x`);
      bar(B, s => s.k0, s => s.dp, s => sqrt(2 / PI) * s.s0 * exp(-0.5), 'persimmon', R`\pm\Delta p`);
      B.knob('k0', s => [s.k0, 0], p => p[0], { axis: 'x', snap: 0.1, step: 0.1, hue: 'persimmon', name: 'Mean momentum', valueText: s => num(s.k0, 1) });
    }
  }));

  /* ---------- Tunneling ---------- */
  const barrierMemo = remember((E, V, L) => barrier(E, V, L), 6);
  W.register(Object.assign(stage(430, 402), {
    id: 'quantum.tunneling',
    title: 'Through a wall that is too high',
    tags: ['quantum', 'tunneling', 'scattering', 'transmission', 'landau-quantum-methods::wkb-turning-points', 'landau-quantum-statistical::quantum-bound-states'],
    params: {
      E: { default: 2, min: 0.2, max: 8, step: 0.1, label: 'Energy of the particle' },
      V: { default: 4, min: 0.5, max: 7, step: 0.1, label: 'Height of the barrier' },
      L: { default: 1, min: 0.2, max: 3, step: 0.05, label: 'Width of the barrier' },
      phase: { default: 0, min: 0, max: 1, label: 'Time in periods of the wave' }
    },
    derive(s) {
      const b = barrierMemo(s.E, s.V, s.L);
      return { T: b.T, back: b.R, below: s.E < s.V, kappa: b.kappa, leading: exp(-2 * b.kappa * s.L), waves: b.inner * s.L / PI };
    },
    controls: [
      { type: 'play', key: 'phase', label: 'Run the wave', duration: 3600, loop: true },
      { type: 'slider', key: 'E', label: 'Energy $E$', hue: 'cobalt' }
    ],
    readout: [
      { label: 'Gets through', value: s => (s.T < 0.001 ? num(s.T, 5) : num(s.T, 3)), hue: 'cobalt' },
      { label: 'Reflected', value: s => num(s.back, 3) },
      { label: R`$e^{-2\kappa L}$`, value: s => (s.leading < 0.001 ? num(s.leading, 5) : num(s.leading, 3)), hue: 'persimmon', show: s => s.below }
    ],
    describe: s => `A steady stream of particles with energy ${num(s.E, 1)} meets a square barrier of height ${num(s.V, 1)} and width ${num(s.L)}, in units where h-bar and the mass are 1. The chance to get through is ${s.T < 0.001 ? num(s.T, 5) : num(s.T, 3)}, and the chance to be reflected is ${num(s.back, 3)}. ${s.below ? `The energy is below the top. Inside, the wave changes at the rate kappa = ${num(s.kappa)}, and the leading exponential factor is ${s.leading < 0.001 ? num(s.leading, 5) : num(s.leading, 3)}. The true chance also carries a prefactor.` : `The energy is above the top, where a classical particle always passes. ${num(s.waves)} half waves fit in the barrier.`}`,
    goals: {
      thin: { prompt: 'Keep the energy below the top and let at least half of the particles through.', check: s => s.below && s.T >= 0.5, solution: s => ({ V: 4, E: 2, L: 0.3 }) },
      thick: { prompt: 'Keep the energy below the top and stop all but one in a thousand.', check: s => s.below && s.T <= 0.001, solution: { V: 4, E: 2, L: 2.2 } },
      clear: { prompt: 'Find an energy above the top at which every particle passes.', check: s => !s.below && s.T > 0.998, solution: { V: 4, L: 1.5, E: 4 + PI * PI / 4.5 } },
      echo: { prompt: 'Find an energy above the top at which more than 10% are still reflected.', check: s => !s.below && s.E > s.V + 0.05 && s.back > 0.1, solution: { V: 4, L: 1, E: 4.5 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.6);
      const X = [-5.6, 7.2];
      const A = plot(fig, { box: topBox, x: X, y: [-1.6, 10.4], pad: { l: 0, r: 0, t: 6, b: 6 } });
      const B = plot(fig, { box: lowBox, x: [0, 8], y: [-0.2, 1.24], pad: { l: 30, r: 16, t: 12, b: 8 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ step: [2, 1], xLabel: 'E', tick: v => short(v) });
      A.draw((s, { X: x, Y, m }) => {
        const [l, r] = [x(m.x[0]) - 4, x(m.x[1]) + 4];
        const line = `M${l} ${Y(0)}H${x(0)}V${Y(s.V)}H${x(s.L)}V${Y(0)}H${r}`;
        return [{ d: `${line}V${Y(m.y[0]) + 4}H${l}Z`, hue: 'muted', fill: 0.18, stroke: false }, { d: line, stroke: 'ink', width: 3 }];
      }, { layer: 'fill' });
      const scale = 0.72;
      const wave = (q, s) => { const [a, b] = barrierMemo(s.E, s.V, s.L).psi(q); const turn = TAU * s.phase; return s.E + scale * (a * cos(turn) + b * sin(turn)); };
      const size = (q, s) => scale * hypot(...barrierMemo(s.E, s.V, s.L).psi(q));
      A.segment(s => [X[0] - 1, s.E], s => [X[1] + 1, s.E], { hue: 'cobalt', width: 1.75, dash: '2 6' });
      A.area((q, s) => s.E + size(q, s), (q, s) => s.E - size(q, s), null, { hue: 'cobalt', fill: 0.14 });
      A.curve(wave, { hue: 'cobalt', width: 3.25, key: true });
      A.title(() => (fig.width < 260 ? R`Wave $\mathrm{Re}\,\psi$` : R`Wave $\mathrm{Re}\,\psi$, drawn at its energy`), { corner: 'ne', hue: 'cobalt' });
      B.curve((E, s) => (E < 0.02 ? NaN : barrier(E, s.V, s.L).T), { hue: 'cobalt', width: 3.5, domain: [0.02, 8] });
      /* What a classical particle would do. */
      B.polyline(s => [[0, 0], [s.V, 0], [s.V, 1], [8, 1]], { stroke: 'muted', width: 2.25, dash: '3 7' });
      B.label([8, 1], 'classical', { text: true, size: 'sm', prefer: 'nw', r: 4, pin: true });
      B.point(s => [s.E, s.T], { hue: 'cobalt', r: 7.5 });
      B.title('Chance to get through', { corner: 'axis' });
      A.knob('E', s => [-4.6, s.E], p => p[1], { axis: 'y', snap: 0.1, step: 0.1, hue: 'cobalt', name: 'Energy of the particle', valueText: s => `energy ${num(s.E, 1)}, chance ${num(s.T, 3)}` });
      A.knob(null, s => [s.L, s.V], null, { hue: 'ink', step: [0.05, 0.1], name: 'Corner of the barrier', valueText: s => `width ${num(s.L)}, height ${num(s.V, 1)}`, to: ([x, y]) => ({ L: clamp(round(x / 0.05) * 0.05, 0.2, 3), V: clamp(round(y / 0.1) * 0.1, 0.5, 7) }) });
    }
  }));

  /* ---------- The oscillator ladder ---------- */
  const LADDER = 20;
  W.register(Object.assign(stage(440, 402), {
    id: 'quantum.oscillator',
    title: 'The oscillator ladder and its classical limit',
    tags: ['quantum', 'oscillator', 'energy levels', 'classical limit', 'landau-quantum-statistical::quantum-oscillator'],
    params: {
      mode: { default: 'level', options: ['level', 'coherent'], label: 'One level, or a coherent state' },
      n: { default: 1, min: 0, max: LADDER, step: 1, discrete: true, label: 'Level' },
      x0: { default: 2, min: 0, max: 5, step: 0.1, label: 'Starting place of the coherent state' },
      t: { default: 0, min: 0, max: 1, label: 'Time in periods' }
    },
    derive(s) {
      const swing = s.mode === 'coherent';
      const quanta = s.x0 * s.x0 / 2;
      return { swing, energy: swing ? quanta + 0.5 : s.n + 0.5, reach: swing ? s.x0 : sqrt(2 * s.n + 1), outside: swing ? 0 : oscOutside(s.n), spread: swing ? sqrt(quanta) : 0, place: s.x0 * cos(TAU * s.t) };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'State', hideLabel: true, options: [{ value: 'level', label: 'One level' }, { value: 'coherent', label: 'Coherent state' }], animate: null },
      { type: 'slider', key: 'n', label: 'Level $n$', hue: 'cobalt', show: s => !s.swing },
      { type: 'play', key: 't', label: 'Let it swing', duration: 4000, loop: true, show: s => s.swing }
    ],
    readout: [
      { label: R`Energy in $\hbar\omega$`, value: s => num(s.energy, 1), hue: 'cobalt', show: s => !s.swing },
      { label: 'Past the turning points', value: s => percent(s.outside, 1), hue: 'persimmon', show: s => !s.swing },
      { label: R`Mean energy in $\hbar\omega$`, value: s => num(s.energy), hue: 'cobalt', show: s => s.swing },
      { label: 'Energy spread', value: s => num(s.spread), show: s => s.swing }
    ],
    describe: s => `A harmonic oscillator in units where h-bar, the mass, and the frequency are 1. ${s.swing ? `A coherent state released at ${num(s.x0, 1)} swings like a classical particle. After ${num(s.t)} periods its center is at ${num(s.place)}. Its width stays the same. Its mean energy is ${num(s.energy)}, spread over the levels with a Poisson pattern of spread ${num(s.spread)}.` : `Level ${s.n} has energy ${num(s.energy, 1)}, and the levels are one unit apart. A classical particle of this energy turns at plus and minus ${num(s.reach)}. The quantum particle is found past those points with chance ${num(100 * s.outside, 1)} percent. The density has ${s.n} ${s.n === 1 ? 'zero' : 'zeros'}.`}`,
    goals: {
      'three-steps': { prompt: 'Climb exactly three steps up from the lowest level.', check: s => !s.swing && s.n === 3, solution: { mode: 'level', n: 3 } },
      'almost-classical': { prompt: 'Climb until less than 6% of the density lies past the turning points.', check: s => !s.swing && s.outside < 0.06, solution: { mode: 'level', n: 14 } },
      'mean-five': { prompt: R`Release a coherent state with mean energy $5\,\hbar\omega$.`, check: s => s.swing && abs(s.energy - 5) < 0.051, solution: { mode: 'coherent', x0: 3 } },
      'other-side': { prompt: 'Swing a coherent state to the far side of the well.', check: s => s.swing && s.x0 > 0.9 && s.place < -0.9 * s.x0, solution: s => ({ mode: 'coherent', x0: max(s.x0, 2), t: 0.5 }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.6);
      const X = [-7.4, 7.4];
      const side = { l: 8, r: 8 };
      const A = plot(fig, { box: topBox, x: X, y: [-1, 21.6], pad: Object.assign({ t: 8, b: 4 }, side) });
      const B = plot(fig, { box: lowBox, x: X, y: [-0.13, 0.72], pad: Object.assign({ t: 10, b: 4 }, side) });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, yAxis: false, step: [2, 5], tick: v => short(v) });
      A.curve(x => x * x / 2, { stroke: 'ink', width: 3 });
      /* Rungs end at the turning points. For a coherent state their strength shows the weight of each level. */
      A.draw((s, { px }) => range(LADDER + 1).map(n => {
        const x = sqrt(2 * n + 1);
        const on = !s.swing && n === s.n;
        const w = s.swing ? poisson(s.x0 * s.x0 / 2, n) / max(...range(LADDER).map(k => poisson(s.x0 * s.x0 / 2, k))) : 0;
        return { d: pathOf([px(-x, n + 0.5), px(x, n + 0.5)]), hue: on || w > 0.02 ? 'cobalt' : 'muted', stroke: on || w > 0.02 ? 'hue' : 'grid', width: on ? 4.5 : 1.75 + 3.5 * w, opacity: on ? 1 : w > 0.02 ? 0.35 + 0.65 * w : 1 };
      }), { quiet: true });
      A.title('Energy levels', { corner: 'sw' });
      A.point(s => [s.place, s.place * s.place / 2], { hue: 'persimmon', r: 7.5, show: s => s.swing });
      const density = (x, s) => (s.swing ? exp(-pow(x - s.place, 2)) / sqrt(PI) : pow(oscState(s.n, x), 2));
      const slow = (x, s) => { const q = s.reach * s.reach - x * x; return q > 0.002 ? 1 / (PI * sqrt(q)) : NaN; };
      B.area(density, 0, null, { hue: 'cobalt', fill: 0.2 });
      B.area(density, 0, s => [X[0], -s.reach], { hue: 'persimmon', fill: 0.5, show: s => !s.swing });
      B.area(density, 0, s => [s.reach, X[1]], { hue: 'persimmon', fill: 0.5, show: s => !s.swing });
      B.curve(density, { hue: 'cobalt', width: 3, key: true });
      B.curve(slow, { stroke: 'ink', width: 2, dash: '2 6', show: s => !s.swing });
      B.point(s => [s.place, 0], { hue: 'persimmon', r: 7.5, show: s => s.swing });
      B.title(R`Density $|\psi|^2$`, { corner: 'nw', hue: 'cobalt' });
      B.title('dotted: classical', { corner: 'ne', show: s => !s.swing });
      A.knob('n', s => [sqrt(2 * s.n + 1), s.n + 0.5], p => round(p[1] - 0.5), { axis: 'y', step: 1, hue: 'cobalt', show: s => !s.swing, name: 'Level', valueText: s => `level ${s.n}, energy ${num(s.energy, 1)}` });
      A.knob('x0', s => [s.x0, s.x0 * s.x0 / 2], p => p[0], { axis: 'x', snap: 0.1, step: 0.1, hue: 'cobalt', show: s => s.swing && (s.t < 0.004 || s.t > 0.996 || abs(s.place - s.x0) > 1.2), name: 'Starting place', valueText: s => `start at ${num(s.x0, 1)}, mean energy ${num(s.energy)}` });
    }
  }));

  /* ---------- Two coupled levels ---------- */
  W.register(Object.assign(stage(370, 402), {
    id: 'quantum.two-level',
    title: 'Coupled levels never cross',
    tags: ['quantum', 'perturbation theory', 'avoided crossing', 'energy levels', 'landau-advanced-quantum::nondegenerate-perturbation', 'landau-advanced-quantum::degenerate-perturbation'],
    params: {
      d: { default: 1.5, min: -4, max: 4, step: 0.1, label: 'Half the distance between the uncoupled levels' },
      g: { default: 1, min: 0, max: 3, step: 0.1, label: 'Coupling' },
      guess: { default: false, options: [false, true], label: 'Show second-order perturbation theory' }
    },
    derive(s) {
      const q = twoLevel(s.d, s.g);
      return { half: q.half, gap: q.gap, least: 2 * s.g, inOne: q.lowerInOne, miss: min(q.miss, 99) };
    },
    controls: [
      { type: 'slider', key: 'g', label: 'Coupling $g$', hue: 'rose', digits: 1 },
      { type: 'toggle', key: 'guess', label: 'Perturbation estimate', hue: 'persimmon' }
    ],
    readout: [
      { label: 'Gap here', value: s => num(s.gap), hue: 'iris' },
      { label: 'Smallest gap', value: s => num(s.least), hue: 'rose' },
      { label: 'Estimate misses by', value: s => (s.miss > 9.99 ? 'over 999%' : percent(s.miss, 1)), hue: 'persimmon', show: s => s.guess }
    ],
    describe: s => `Two states with energies plus and minus ${num(s.d, 1)} are coupled by ${num(s.g, 1)}, all in one energy unit. The exact levels are plus and minus ${num(s.half)}, the square root of d squared plus g squared, so the gap is ${num(s.gap)}. The smallest gap, at d = 0, is ${num(s.least)}. The lower state is ${num(100 * s.inOne, 0)} percent state 1 and ${num(100 * (1 - s.inOne), 0)} percent state 2.${s.guess ? ` The second-order estimate of the level shift ${s.miss > 9.99 ? 'fails here, because it divides by the distance between the uncoupled levels' : `misses the energy by ${num(100 * s.miss, 1)} percent`}.` : ''}`,
    goals: {
      'gap-four': { prompt: 'Set the coupling so that the smallest gap is 4.', check: s => abs(s.least - 4) < 0.02, solution: { g: 2 } },
      even: { prompt: 'Find the place where each state is an equal blend of 1 and 2.', check: s => s.g > 0.05 && abs(s.inOne - 0.5) < 0.005, solution: s => ({ d: 0, g: max(s.g, 1) }) },
      'good-guess': { prompt: 'Show the estimate. With a coupling of at least 0.5, find a place where it misses by less than 1%.', check: s => s.guess && s.g >= 0.499 && s.miss < 0.01, solution: { guess: true, g: 1, d: 2.5 } },
      'bad-guess': { prompt: 'Show the estimate and find a place where it misses by more than half.', check: s => s.guess && s.miss > 0.5, solution: s => ({ guess: true, d: 0.2, g: max(s.g, 1) }) },
      cross: { prompt: 'Make the two levels really cross.', check: s => s.g < 0.05 && abs(s.d) < 0.05, solution: { g: 0, d: 0 } }
    },
    build(fig) {
      const [left, right] = halves(0.66, 0.65, { share: 0.56 });
      const A = plot(fig, { box: left, x: [-4.3, 4.3], y: [-5.2, 5.2], pad: { l: 8, r: 8, t: 8, b: 8 } });
      const B = plot(fig, { box: right, x: [0, 1], y: [0, 2], pad: { l: 62, r: 14, t: 30, b: 6 } });
      A.frame({ step: 2, xLabel: 'd', yLabel: 'E', tick: (v, k) => (k ? '' : short(v)) });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      A.curve(d => d, { stroke: 'muted', width: 2, dash: '2 7' });
      A.curve(d => -d, { stroke: 'muted', width: 2, dash: '2 7' });
      const near = s => (A.map(s).sy < 14 ? 2 : 12);
      A.label([-4, 4], '2', { prefer: 's', r: near, hue: 'persimmon', priority: 2 });
      A.label([-4, -4], '1', { prefer: 'n', r: near, hue: 'cobalt', priority: 2 });
      /* The gap at the chosen place, and the smallest gap. */
      A.segment(s => [0, -s.g], s => [0, s.g], { hue: 'rose', width: 6, show: s => s.g > 0.02 });
      A.segment(s => [s.d, -s.half], s => [s.d, s.half], { hue: 'iris', width: 2, dash: '2 6' });
      const estimate = k => (d, s) => (abs(d) < 0.03 ? NaN : k * twoLevel(d, s.g).estimate);
      [1, -1].forEach(k => A.curve(estimate(k), { hue: 'persimmon', width: 2.5, dash: '9 6', show: s => s.guess }));
      [1, -1].forEach(k => A.curve((d, s) => k * hypot(d, s.g), { hue: 'iris', width: 4, key: true }));
      [1, -1].forEach(k => A.point(s => [s.d, k * s.half], { hue: 'iris', r: 7 }));
      /* What each exact state is made of. */
      const names = [['Lower', s => s.inOne, 0.55], ['Upper', s => 1 - s.inOne, 1.45]];
      names.forEach(([name, share, y]) => {
        const thick = s => min(0.66, 34 / B.map(s).sy);
        const bar = (from, to, hue) => B.polygon(s => [[from(s), y - thick(s) / 2], [to(s), y - thick(s) / 2], [to(s), y + thick(s) / 2], [from(s), y + thick(s) / 2]], { hue, fill: 'solid', stroke: 'paper', width: 2 });
        bar(() => 0, share, 'cobalt');
        bar(share, () => 1, 'persimmon');
        B.label([0, y], name, { text: true, size: 'sm', prefer: 'w', r: 7, pin: true });
        B.label(s => [share(s) / 2, y], '1', { hue: 'paper', prefer: 'c', pin: true, show: s => share(s) * B.map(s).sx > 26 });
        B.label(s => [(1 + share(s)) / 2, y], '2', { hue: 'paper', prefer: 'c', pin: true, show: s => (1 - share(s)) * B.map(s).sx > 26 });
      });
      B.title('Share of 1 and 2', { corner: 'nw' });
      A.knob('d', s => [s.d, 0], p => p[0], { axis: 'x', snap: 0.1, step: 0.1, hue: 'iris', name: 'Distance between the uncoupled levels', valueText: s => `d ${num(s.d, 1)}, gap ${num(s.gap)}` });
    }
  }));

  /* ---------- Variational bounds ---------- */
  const TRIAL_NAMES = { oscillator: R`$\frac{x^2}{2}$`, quartic: '$x^4$', vee: '$|x|$' };
  const SAY_WELL = { oscillator: 'x squared over 2', quartic: 'x to the fourth', vee: 'the absolute value of x' };
  const E_TOP = 3.3;
  W.register(Object.assign(stage(440, 402), {
    id: 'quantum.variational',
    title: 'Every guess lies above the ground state',
    tags: ['quantum', 'variational principle', 'ground state', 'approximation', 'landau-quantum-methods::variational-bounds'],
    params: {
      kind: { default: 'oscillator', options: Object.keys(TRIAL_NAMES), label: 'Potential' },
      a: { default: 0.5, min: 0.2, max: 5, step: 0.05, label: 'Trial parameter a in exp(-a(x-d)^2/2)' },
      d: { default: 0, min: -1.5, max: 1.5, step: 0.05, label: 'Center of the trial state' }
    },
    derive(s) {
      const q = trial(s.kind, s.a, s.d);
      const truth = WELLS[s.kind].level(0);
      return { energy: q.energy, kinetic: q.kinetic, potential: q.potential, truth, above: q.energy - truth, best: bestTrial(s.kind).energy };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Potential', options: Object.keys(TRIAL_NAMES).map(value => ({ value, label: TRIAL_NAMES[value] })), animate: null },
      { type: 'slider', key: 'a', label: 'Parameter $a$', hue: 'cobalt', digits: 2 }
    ],
    readout: [
      { label: 'Trial energy', value: s => num(s.energy, 3), hue: 'cobalt' },
      { label: 'True ground energy', value: s => num(s.truth, 3), hue: 'rose' },
      { label: 'Too high by', value: s => (s.above < 5e-4 ? '0.000' : num(s.above, 3)) }
    ],
    describe: s => `A Gaussian trial state with a = ${num(s.a)}, centered at ${num(s.d)}, in the potential ${SAY_WELL[s.kind]}, in units where h-bar and the mass are 1. Its kinetic energy is ${num(s.kinetic, 3)} and its potential energy is ${num(s.potential, 3)}, so the trial energy is ${num(s.energy, 3)}. The true ground energy is ${num(s.truth, 3)}. No trial state can go below it.`,
    goals: {
      least: { prompt: 'Find the trial state with the lowest energy.', check: s => s.energy < s.best + 0.0012, solution: s => ({ d: 0, a: bestTrial(s.kind).a }) },
      quartic: { prompt: R`Switch to $x^4$ and find its best Gaussian. Does it reach the true energy?`, check: s => s.kind === 'quartic' && s.energy < s.best + 0.0012, solution: { kind: 'quartic', d: 0, a: 1.8 } },
      shift: { prompt: R`In $x^2/2$, keep $a = 1$ and shift the state until its energy is $1$, twice the true value.`, check: s => s.kind === 'oscillator' && abs(s.a - 1) < 0.026 && abs(s.energy - 1) < 0.012, solution: { kind: 'oscillator', a: 1, d: 1 } },
      squeeze: { prompt: 'Squeeze the state until its kinetic energy is at least four times its potential energy.', check: s => s.kinetic >= 4 * s.potential - 1e-9, solution: { d: 0, a: 4.5 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.52);
      const A = plot(fig, { box: topBox, x: [-3.6, 3.6], y: [-0.35, 4.4], pad: { l: 8, r: 8, t: 8, b: 4 } });
      const B = plot(fig, { box: lowBox, x: [0, 5.2], y: [-0.42, E_TOP], pad: { l: 30, r: 14, t: 10, b: 4 } });
      A.frame({ grid: false, yAxis: false, numbers: false, step: 1 });
      B.frame({ step: 1, xLabel: 'a', tick: v => short(v) });
      const level = s => min(s.energy, 3.1);
      A.curve((x, s) => WELLS[s.kind].V(x), { stroke: 'ink', width: 3 });
      const wide = 1.35;
      A.area((x, s) => s.truth + wide * pow(groundState(s.kind)(x), 2), (x, s) => s.truth, null, { hue: 'rose', fill: 0.14 });
      A.segment(s => [-4, s.truth], s => [4, s.truth], { hue: 'rose', width: 2, dash: '2 6' });
      const bell = (x, s) => level(s) + wide * sqrt(s.a / PI) * exp(-s.a * pow(x - s.d, 2));
      A.area(bell, (x, s) => level(s), null, { hue: 'cobalt', fill: 0.24 });
      A.curve(bell, { hue: 'cobalt', width: 3.5, key: true });
      /* The walls of the parabola cross the corners, so its captions stand inside the well. */
      const inside = s => s.kind === 'oscillator';
      [['Trial density', 'nw', 'cobalt', -1], ['True density', 'ne', 'rose', 1]].forEach(([text, corner, hue, side]) => {
        A.title(text, { corner, hue, show: s => !inside(s) });
        fig.label(s => { const m = A.map(s); return [m.X(0) + 6 * side, m.t - 9]; }, text, { text: true, size: 'sm', prefer: side < 0 ? 'sw' : 'se', r: 0, pin: true, priority: 6, hue, halo: true, show: inside });
      });
      /* No energy is possible in the hatched band. */
      B.polygon(s => [[-1, -1], [6, -1], [6, s.truth], [-1, s.truth]].map(([x, y]) => { const m = B.map(s); return [clamp(x, m.x[0], m.x[1]), max(y, m.y[0])]; }), { hue: 'rose', fill: 0.12, stroke: false });
      B.segment(s => [B.map(s).x[0], s.truth], s => [B.map(s).x[1], s.truth], { hue: 'rose', width: 2.5, dash: '2 6' });
      B.curve((a, s) => (a < 0.05 ? NaN : trial(s.kind, a, s.d).kinetic), { stroke: 'muted', width: 2, dash: '7 6', domain: [0.05, 5.2] });
      B.curve((a, s) => (a < 0.05 ? NaN : trial(s.kind, a, s.d).energy), { hue: 'cobalt', width: 3.5, domain: [0.05, 5.2] });
      B.label([3.2, 0.8], 'dashed: kinetic part', { text: true, size: 'sm', prefer: 'se', r: 5, optional: true });
      B.title('Energy of the trial state', { corner: 'ne' });
      A.knob('d', s => [s.d, level(s)], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'cobalt', name: 'Center of the trial state', valueText: s => `center ${num(s.d)}, energy ${num(s.energy, 3)}` });
      B.knob('a', s => [s.a, min(s.energy, E_TOP - 0.35)], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'cobalt', name: 'Trial parameter a', valueText: s => `a ${num(s.a)}, energy ${num(s.energy, 3)}` });
    }
  }));

  /* ---------- Phase area picks the levels ---------- */
  const TURNS = 160;
  /* The phase integral from the left turning point, at places spread evenly in the angle that parametrizes the swing. */
  const phaseRun = remember((kind, E) => {
    const { V, turn } = WELLS[kind];
    const reach = turn(E);
    const at = i => -PI / 2 + PI * i / TURNS;
    const speed = i => sqrt(max(0, 2 * (E - V(reach * sin(at(i))))));
    const out = [{ x: -reach, p: 0, sum: 0 }];
    for (let i = 1; i <= TURNS; i++) {
      const step = (speed(i - 1) * cos(at(i - 1)) + speed(i) * cos(at(i))) / 2 * reach * PI / TURNS;
      out.push({ x: reach * sin(at(i)), p: speed(i), sum: out[i - 1].sum + step });
    }
    return out;
  }, 40);
  W.register(Object.assign(stage(440, 402), {
    id: 'quantum.wkb',
    title: 'Two waves that must meet',
    tags: ['quantum', 'wkb', 'semiclassical', 'turning points', 'landau-quantum-methods::wkb-turning-points'],
    params: {
      kind: { default: 'oscillator', options: Object.keys(TRIAL_NAMES), label: 'Potential' },
      E: { default: 2, min: 0.2, max: 5, step: 0.01, label: 'Energy' }
    },
    derive(s) {
      const well = WELLS[s.kind];
      const turns = well.phase(s.E) / PI;
      const near = max(0, round(turns - 0.5));
      return { turns, near, rule: well.wkb(near), truth: well.level(near), off: abs(turns - 0.5 - near), reach: well.turn(s.E) };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Potential', options: Object.keys(TRIAL_NAMES).map(value => ({ value, label: TRIAL_NAMES[value] })), animate: null },
      { type: 'slider', key: 'E', label: 'Energy $E$', hue: 'iris', digits: 2 },
      { type: 'button', id: 'nearest', label: 'Go to the nearest level', set: s => ({ E: s.rule }) }
    ],
    readout: [
      { label: R`$\int p\,dx$, one way`, value: s => R`$${s.turns.toFixed(2)}\,\pi$`, hue: 'iris' },
      { label: 'WKB level', value: s => `n = ${s.near}: ${num(s.rule, 3)}` },
      { label: 'True level', value: s => num(s.truth, 3), hue: 'rose' }
    ],
    describe: s => `A particle of energy ${num(s.E)} in the potential ${SAY_WELL[s.kind]}, in units where h-bar and the mass are 1. It turns at plus and minus ${num(s.reach)}. The phase integral of p dx between the turning points is ${num(s.turns)} pi. The leading WKB rule allows n plus one half times pi. ${s.off < 0.02 ? `The rule holds with n = ${s.near}, so the wave from the left and the wave from the right agree.` : 'The rule fails here, so the wave from the left and the wave from the right disagree.'} The WKB level ${s.near} is ${num(s.rule, 3)}, and the true level is ${num(s.truth, 3)}. The waves are drawn with a cap near the turning points, where the approximation breaks down.`,
    goals: {
      lowest: { prompt: 'Tune the energy until the two waves agree and form a single hump.', check: s => s.near === 0 && s.off < 0.015, solution: s => ({ E: WELLS[s.kind].wkb(0) }) },
      third: { prompt: R`Reach the level with $n = 3$ in the well $x^2/2$.`, check: s => s.kind === 'oscillator' && s.near === 3 && s.off < 0.015, solution: { kind: 'oscillator', E: 3.5 } },
      quartic: { prompt: R`Switch to $x^4$ and reach $n = 2$. How close is the WKB level to the true one?`, check: s => s.kind === 'quartic' && s.near === 2 && s.off < 0.015, solution: { kind: 'quartic', E: 4.67 } },
      misfit: { prompt: R`Find an energy where the one-way phase is exactly $3\pi$. Do the waves agree there?`, check: s => abs(s.turns - 3) < 0.02, solution: s => (s.kind === 'quartic' ? { kind: 'oscillator', E: 3 } : { E: s.kind === 'vee' ? pow(9 * PI / (4 * sqrt(2)), 2 / 3) : 3 }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.55);
      const X = [-5.3, 5.3];
      const A = plot(fig, { box: topBox, x: X, y: [-0.5, 6.6], pad: { l: 8, r: 8, t: 10, b: 4 } });
      const B = plot(fig, { box: lowBox, x: X, y: () => [-3.6, fig.narrow ? 4.8 : 3.6], pad: { l: 8, r: 8, t: 8, b: 8 } });
      A.frame({ grid: false, yAxis: false, numbers: false, step: 1 });
      B.frame({ numbers: false, step: 1, grid: false, xLabel: 'x', yLabel: 'p' });
      A.curve((x, s) => WELLS[s.kind].V(x), { stroke: 'ink', width: 3 });
      const run = s => phaseRun(s.kind, round(s.E * 1e4) / 1e4);
      /* Each wave starts at its own turning point with phase pi/4. */
      const wave = (s, from) => {
        const list = run(s);
        const all = list[TURNS].sum;
        return list.map(q => [q.x, s.E + 1.05 * cos((from < 0 ? q.sum : all - q.sum) - PI / 4) / pow(q.p * q.p + 0.35, 0.25)]);
      };
      /* The right wave may join the left one with the opposite sign. */
      const flip = s => (max(0, round(s.turns - 0.5)) % 2 ? -1 : 1);
      A.segment(s => [-s.reach, s.E], s => [s.reach, s.E], { stroke: 'muted', width: 1.75, dash: '2 6' });
      A.draw((s, { px }) => { const pts = wave(s, 1).map(([x, y]) => px(x, s.E + flip(s) * (y - s.E))); return { d: pathOf(pts), hue: 'persimmon', stroke: 'hue', width: 6.5, opacity: 0.55, marks: pts }; });
      A.draw((s, { px }) => ({ d: pathOf(wave(s, -1).map(p => px(...p))), hue: 'cobalt', stroke: 'hue', width: 3 }), { quiet: true, key: true });
      [-1, 1].forEach(k => A.segment(s => [k * s.reach, 0], s => [k * s.reach, s.E], { stroke: 'muted', width: 1.75, dash: '2 6' }));
      /* The walls of the parabola cross the upper corners, so its captions stand below them, outside the well. */
      const steep = s => s.kind !== 'oscillator';
      [['From the left', 'w', 'cobalt', -1], ['From the right', 'e', 'persimmon', 1]].forEach(([text, corner, hue, side]) => {
        A.title(text, { corner: `n${corner}`, hue, show: steep });
        fig.label(s => { const m = A.map(s); return [side < 0 ? m.l + 7 : m.r - 7, m.Y(0) + 7]; }, text, { text: true, size: 'sm', prefer: side < 0 ? 'ne' : 'nw', r: 0, pin: true, priority: 6, hue, halo: true, show: s => !steep(s) });
      });
      /* Closed orbits in the plane of place and momentum. Allowed ones enclose n + 1/2 cells of size 2 pi. */
      const orbit = (kind, E, px) => { const list = phaseRun(kind, round(E * 1e4) / 1e4); return list.map(q => px(q.x, q.p)).concat(list.slice().reverse().map(q => px(q.x, -q.p))); };
      B.draw((s, { px }) => range(9).map(n => WELLS[s.kind].wkb(n)).filter(E => E <= 5.2).map(E => ({ d: pathOf(orbit(s.kind, E, px), true), stroke: 'muted', width: 1.5, dash: '2 6' })), { quiet: true });
      B.draw((s, { px }) => { const pts = orbit(s.kind, s.E, px); return { d: pathOf(pts, true), hue: 'iris', fill: s.off < 0.015 ? 0.42 : 0.18, stroke: 'hue', width: 3.25, marks: pts }; }, { layer: 'fill' });
      B.title(() => (fig.narrow ? 'Phase space' : 'Orbit in phase space'), { corner: 'nw', hue: 'iris' });
      A.knob('E', s => [s.reach, s.E], p => p[1], { axis: 'y', snap: 0.01, step: 0.02, hue: 'iris', name: 'Energy', valueText: s => `energy ${num(s.E)}, phase ${num(s.turns)} pi` });
    }
  }));

  /* ====================================================================================================
     Pairs, mixtures, and spectra
     ==================================================================================================== */

  /* ---------- Adding two angular momenta ---------- */
  /* Doubled values: 3 stands for 3/2. */
  const halfText = v => (v % 2 ? `${v < 0 ? '−' : ''}${abs(v)}/2` : num(v / 2, 0));
  const halfTex = v => (v % 2 ? `${v < 0 ? '-' : ''}\\tfrac{${abs(v)}}{2}` : String(v / 2));
  const ROW_HUES = ['iris', 'cobalt', 'persimmon', 'teal'];
  W.register(Object.assign(stage(380, 402), {
    id: 'quantum.coupling',
    title: 'Two spins, sorted by their total',
    tags: ['quantum', 'spin', 'angular momentum', 'counting', 'landau-advanced-quantum::angular-momentum-coupling'],
    params: {
      a: { default: 2, min: 1, max: 3, step: 1, discrete: true, label: 'Twice the first angular momentum' },
      b: { default: 1, min: 1, max: 3, step: 1, discrete: true, label: 'Twice the second angular momentum' },
      drop: { default: 0, min: 0, max: 3, step: 1, discrete: true, label: 'Steps of the total below its maximum' },
      m2: { default: 1, min: -6, max: 6, step: 1, discrete: true, label: 'Twice the total component along the axis' }
    },
    derive(s) {
      const rows = min(s.a, s.b) + 1;
      const J = s.a + s.b - 2 * min(s.drop, rows - 1);
      const M = clamp(s.m2 - (abs(s.m2 - J) % 2), -J, J);
      const parts = range(s.a + 1).map(i => s.a - 2 * i).filter(m => abs(M - m) <= s.b).map(m => ({ m, n: M - m, c: clebsch(s.a, m, s.b, M - m, J, M) }));
      const j2 = v => v / 2 * (v / 2 + 1);
      return { rows, J, M, parts, states: (s.a + 1) * (s.b + 1), dot: (j2(J) - j2(s.a) - j2(s.b)) / 2 };
    },
    controls: [
      { type: 'stepper', key: 'a', label: 'First $j_1$', format: halfText, hue: 'cobalt' },
      { type: 'stepper', key: 'b', label: 'Second $j_2$', format: halfText, hue: 'persimmon' }
    ],
    readout: [
      { label: 'States', value: s => `${s.a + 1} × ${s.b + 1} = ${range(s.rows).map(r => s.a + s.b - 2 * r + 1).join(' + ')}` },
      { label: 'Chosen', value: s => R`$j = ${halfTex(s.J)},\; m = ${halfTex(s.M)}$` },
      { label: R`$\mathbf{j}_1\!\cdot\mathbf{j}_2$`, value: s => num(s.dot) }
    ],
    describe: s => `Angular momenta ${halfText(s.a)} and ${halfText(s.b)}, in units of h-bar, combine to the totals ${range(s.rows).map(r => halfText(s.a + s.b - 2 * r)).join(', ')}. The ${s.states} product states sort into ladders of ${range(s.rows).map(r => s.a + s.b - 2 * r + 1).join(', ')} states. The chosen state has total ${halfText(s.J)} and component ${halfText(s.M)}. Its weights are ${s.parts.map(p => `${num(100 * p.c * p.c, 0)} percent on components ${halfText(p.m)} and ${halfText(p.n)}`).join('; ')}. The product j1 dot j2 equals ${num(s.dot)} in this ladder.`,
    goals: {
      singlet: { prompt: 'Combine two spins of 1/2 into total 0.', check: s => s.a === 1 && s.b === 1 && s.J === 0, solution: { a: 1, b: 1, drop: 1, m2: 0 } },
      shared: { prompt: R`With two spins of 1/2, choose the state of total 1 that shares $\uparrow\downarrow$ and $\downarrow\uparrow$ equally.`, check: s => s.a === 1 && s.b === 1 && s.J === 2 && s.M === 0, solution: { a: 1, b: 1, drop: 0, m2: 0 } },
      twelve: { prompt: 'Find a pair with exactly 12 states.', check: s => s.states === 12, solution: { a: 2, b: 3 } },
      totals: { prompt: 'Find a pair with exactly three allowed totals.', check: s => s.rows === 3, solution: { a: 2, b: 2 } }
    },
    build(fig) {
      const [left, right] = halves(0.46, 0.54, { side: 0.4 });
      /* In a low figure the plot of pairs is narrow: the axis name needs room beside the dots, and the shares stand only in the size of the circles. */
      const lowPairs = () => fig.narrow && isLow(fig.width, fig.height);
      const reach = s => max(s.a, s.b) / 2 + (lowPairs() ? 0.45 : 0.55);
      const A = plot(fig, { box: left, x: s => [-reach(s), reach(s) + (lowPairs() ? 0.85 : 0)], y: s => [-1, 1].map(k => k * reach(s)), equal: true, pad: { l: 8, r: 8, t: 8, b: 8 } });
      /* In a low figure the ladders fill their narrow plot. */
      const ladders = s => (lowPairs() ? [-(s.a + s.b) / 2 - 2.7, (s.a + s.b) / 2 + 0.6] : [-5.05, 3.5]);
      const B = plot(fig, { box: right, x: ladders, y: s => [4 - max(2.4, s.rows), 4], pad: { l: 8, r: 8, t: 32, b: 8 } });
      A.frame({ step: 1, numbers: false, grid: false, xLabel: 'm_1', yLabel: 'm_2' });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      const hue = s => ROW_HUES[(s.a + s.b - s.J) / 2];
      /* Product states with the same sum lie on one slanted line. */
      A.segment(s => { const m = s.M / 2; const q = reach(s); return m >= 0 ? [m - q, q] : [-q, m + q]; }, s => { const m = s.M / 2; const q = reach(s); return m >= 0 ? [q, m - q] : [m + q, -q]; }, { hue: 'muted', stroke: 'muted', width: 2, dash: '2 6' });
      A.dots(s => range(s.a + 1).flatMap(i => range(s.b + 1).map(k => ({ x: s.a / 2 - i, y: s.b / 2 - k, r: 5, hue: 'ink' }))), {});
      const big = s => min(23, 0.62 * A.map(s).sx);
      A.dots(s => s.parts.map(p => ({ x: p.m / 2, y: p.n / 2, r: big(s) * abs(p.c), hue: hue(s) })), { key: true, opacity: 0.85 });
      range(4).forEach(i => A.label(s => (s.parts[i] ? [s.parts[i].m / 2, s.parts[i].n / 2] : [0, 0]), s => (s.parts[i] ? percent(s.parts[i].c ** 2) : ''), { text: true, size: 'sm', prefer: 'ne', r: s => (s.parts[i] ? big(s) * abs(s.parts[i].c) + 1 : 0), optional: true, show: s => !lowPairs() && !!s.parts[i] && abs(s.parts[i].c) > 0.05 }));
      /* The same states sorted by total: one ladder for each row. */
      B.draw((s, { px, m }) => {
        const w = min(m.sx * 0.88, 40);
        const h = min(m.sy * 0.82, 40);
        return range(s.rows).flatMap(r => {
          const J = s.a + s.b - 2 * r;
          return range(J + 1).map(i => {
            const M = J - 2 * i;
            const [x, y] = px(M / 2, 3.5 - r);
            const on = J === s.J && M === s.M;
            return { d: `M${(x - w / 2 + 5).toFixed(1)} ${(y - h / 2).toFixed(1)}h${(w - 10).toFixed(1)}q5 0 5 5v${(h - 10).toFixed(1)}q0 5 -5 5h${(10 - w).toFixed(1)}q-5 0 -5 -5v${(10 - h).toFixed(1)}q0 -5 5 -5z`, hue: ROW_HUES[r], fill: on ? 'solid' : 0.22, stroke: 'hue', width: 2 };
          });
        });
      }, { quiet: true });
      range(4).forEach(r => B.label(s => [B.map(s).x[0] + 12 / B.map(s).sx, 3.5 - r], s => `j = ${halfTex(s.a + s.b - 2 * r)}`, { size: 'sm', prefer: 'e', r: 0, pin: true, hue: ROW_HUES[r], show: s => r < s.rows }));
      B.title(s => (B.map(s).r - B.map(s).l < 230 ? 'Sorted by total $j$' : 'Sorted by total $j$ and component $m$'), { corner: 'nw' });
      A.title('Pairs', { corner: 'nw' });
      B.knob(null, s => [s.M / 2, 3.5 - (s.a + s.b - s.J) / 2], null, {
        hue: 'ink', step: [1, 1], name: 'Chosen coupled state', valueText: s => `total ${halfText(s.J)}, component ${halfText(s.M)}`,
        to: ([x, y], s) => { const drop = clamp(round(3.5 - y), 0, s.rows - 1); const J = s.a + s.b - 2 * drop; return { drop, m2: J - 2 * clamp(round(J / 2 - x), 0, J) }; }
      });
    }
  }));

  /* ---------- Identical particles in a box ---------- */
  const SWAP = { labelled: 0, bosons: 1, fermions: -1 };
  W.register(Object.assign(stage(360, 402), {
    id: 'quantum.exchange',
    title: 'Identical particles gather or avoid each other',
    tags: ['quantum', 'identical particles', 'bosons', 'fermions', 'pauli principle', 'landau-advanced-quantum::exchange-and-identical-particles', 'landau-quantum-statistical::quantum-statistics'],
    params: {
      kind: { default: 'labelled', options: Object.keys(SWAP), label: 'Kind of pair' },
      a: { default: 1, min: 1, max: 4, step: 1, discrete: true, label: 'First box level' },
      b: { default: 2, min: 1, max: 4, step: 1, discrete: true, label: 'Second box level' },
      x: { default: 0.3, min: 0.02, max: 0.98, step: 0.02, label: 'Place of particle 1' },
      y: { default: 0.66, min: 0.02, max: 0.98, step: 0.02, label: 'Place of particle 2' }
    },
    derive(s) {
      const swap = SWAP[s.kind];
      const exists = !(swap < 0 && s.a === s.b);
      const plain = pairDensity(s.a, s.b, 0, s.x, s.y);
      const here = pairDensity(s.a, s.b, swap, s.x, s.y);
      return { swap, exists, here, plain, apart: exists ? pairDistance(s.a, s.b, swap) : 0, apartPlain: pairDistance(s.a, s.b, 0) };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Pair', hideLabel: true, options: [{ value: 'labelled', label: 'Labeled' }, { value: 'bosons', label: 'Bosons' }, { value: 'fermions', label: 'Fermions' }], animate: null },
      { type: 'stepper', key: 'a', label: 'Level $a$' },
      { type: 'stepper', key: 'b', label: 'Level $b$' }
    ],
    readout: [
      { label: 'Density here', value: s => num(s.here), hue: 'iris' },
      { label: 'Labeled pair', value: s => num(s.plain) },
      { label: 'Typical distance', value: s => (s.exists ? num(s.apart) : 'none'), hue: 'persimmon' }
    ],
    describe: s => `Two particles without interaction in a box of length 1, in levels ${s.a} and ${s.b}. ${s.kind === 'labelled' ? 'They can be told apart: particle 1 is in the first level and particle 2 in the second.' : s.exists ? `They are identical ${s.kind}${s.kind === 'bosons' ? ' without spin' : ' with the same spin'}, so the joint wave ${s.kind === 'bosons' ? 'keeps its sign' : 'changes sign'} when they swap.` : 'Two fermions with the same spin cannot share one level. No such state exists, and the density is zero everywhere.'} At places ${num(s.x)} and ${num(s.y)} the joint density is ${num(s.here)}, against ${num(s.plain)} for labeled particles. ${s.exists ? `The root mean square distance is ${num(s.apart)}, against ${num(s.apartPlain)} for labeled particles.` : ''}`,
    goals: {
      never: { prompt: 'Choose a pair that is never found at one place together.', check: s => s.kind === 'fermions' && s.exists, solution: s => Object.assign({ kind: 'fermions' }, s.a === s.b ? { b: s.a % 4 + 1 } : {}) },
      double: { prompt: 'With bosons in two different levels, find a place where the density is twice that of a labeled pair.', check: s => s.kind === 'bosons' && s.a !== s.b && s.plain > 0.05 && s.here / s.plain > 1.95 && s.here / s.plain < 2.05, solution: { kind: 'bosons', a: 1, b: 2, x: 0.3, y: 0.3 } },
      forbidden: { prompt: 'Try to put two fermions with the same spin into one level.', check: s => !s.exists, solution: s => ({ kind: 'fermions', b: s.a }) },
      plain: { prompt: 'Find a pair of bosons for which exchange changes nothing.', check: s => s.kind === 'bosons' && s.a === s.b, solution: s => ({ kind: 'bosons', b: s.a }) }
    },
    build(fig) {
      const [left, right] = halves(0.54, 0.62, { side: 0.55 });
      const A = plot(fig, { box: left, x: [0, 1], y: [0, 1], equal: true, pad: { l: 30, r: 14, t: 14, b: 26 } });
      const B = plot(fig, { box: right, x: [0, 1], y: [-0.5, 4], pad: { l: 16, r: 22, t: 30, b: 4 } });
      const swap = fig.follow(s => SWAP[s.kind], 'glide');
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, yAxis: false, step: [0.5, 10], tick: v => short(v) });
      A.heat((x, y, s) => (x < 0 || x > 1 || y < 0 || y > 1 ? NaN : pairDensity(s.a, s.b, swap(), x, y)), { hue: 'iris', range: [0, 4.6], live: true, cell: 3, frame: false });
      A.polygon([[0, 0], [1, 0], [1, 1], [0, 1]], { fill: false, stroke: 'ink', width: 2.25 });
      A.segment([0, 0], [1, 1], { stroke: 'ink', width: 1.75, dash: '3 6' });
      A.label([0.5, 0], 'x_1', { prefer: 's', r: 4, pin: true });
      A.label([0, 0.5], 'x_2', { prefer: 'w', r: 4, pin: true });
      A.label(s => [0.5, s.y > 0.5 ? 0.25 : 0.75], 'No such state', { text: true, prefer: 'c', pin: true, halo: true, show: s => !s.exists });
      const curve = (k, look) => B.curve((q, s) => (q < 0 || q > 1 || (k < 0 && s.a === s.b) ? NaN : separation(s.a, s.b, k, q)), look);
      curve(0, { stroke: 'muted', width: 2.25, dash: '3 7' });
      B.area((q, s) => (s.exists ? separation(s.a, s.b, swap(), clamp(q, 0, 1)) : 0), 0, [0, 1], { hue: 'persimmon', fill: 0.2 });
      B.curve((q, s) => (q < 0 || q > 1 || !s.exists ? NaN : separation(s.a, s.b, swap(), q)), { hue: 'persimmon', width: 3.5, key: true });
      B.title(R`Distance $|x_1 - x_2|$`, { corner: 'ne', hue: 'persimmon' });
      B.segment(s => [abs(s.x - s.y), 0], s => [abs(s.x - s.y), s.exists ? separation(s.a, s.b, s.swap, abs(s.x - s.y)) : 0], { hue: 'persimmon', width: 2, dash: '2 6' });
      B.point(s => [abs(s.x - s.y), 0], { hue: 'ink', r: 5.5 });
      A.knob(null, s => [s.x, s.y], null, {
        hue: 'ink', step: [0.02, 0.02], name: 'Places of the two particles', valueText: s => `places ${num(s.x)} and ${num(s.y)}, density ${num(s.here)}`,
        to: ([x, y]) => { const q = [x, y].map(v => clamp(round(v / 0.02) * 0.02, 0.02, 0.98)); return { x: q[0], y: q[1] }; }
      });
    }
  }));

  /* ---------- One spin as a density matrix ---------- */
  const three = (cut, narrowCut, low) => {
    /* A large plot and two small ones: below it on a phone, beside it on a wide page. */
    const [big, rest] = halves(cut, narrowCut, low);
    const part = k => (w, h, narrow) => {
      const [l, b, r, t] = rest(w, h, narrow);
      if (!l) { const c = (l + r - GAP) / 2; return k ? [c + GAP, b, r, t] : [l, b, c, t]; }
      const c = (b + t - GAP) / 2;
      return k ? [l, b, r, c] : [l, c + GAP, r, t];
    };
    return [big, part(0), part(1)];
  };
  W.register(Object.assign(stage(380, 402), {
    id: 'quantum.density-matrix',
    title: 'Certain, uncertain, and mixed',
    tags: ['quantum', 'density matrix', 'decoherence', 'spin', 'landau-quantum-statistical::density-matrices', 'landau-quantum-statistical::quantum-spin'],
    params: {
      x: { default: 0.8, min: -1, max: 1, step: 0.05, label: 'Mean spin along x at the start' },
      z: { default: 0.4, min: -1, max: 1, step: 0.05, label: 'Mean spin along z' },
      t: { default: 0, min: 0, max: 5, step: 0.05, label: 'Time in units of the dephasing time' }
    },
    derive(s) {
      const size = max(1, hypot(s.x, s.z));
      const z = s.z / size;
      const x = s.x / size * exp(-s.t);
      return { rx: x, rz: z, p: (1 + z) / 2, q: x / 2, start: abs(s.x / size / 2), purity: (1 + x * x + z * z) / 2, length: hypot(x, z) };
    },
    controls: [
      { type: 'play', key: 't', label: 'Let it dephase', duration: 6000 },
      { type: 'button', id: 'plus', label: R`State $|{+}\rangle$`, set: { x: 1, z: 0, t: 0 } },
      { type: 'button', id: 'blend', label: R`Mixture of $|0\rangle$ and $|1\rangle$`, set: { x: 0, z: 0, t: 0 } }
    ],
    readout: [
      { label: R`Purity $\mathrm{Tr}\,\rho^2$`, value: s => num(s.purity, 3), hue: 'iris' },
      { label: 'Coherence', value: s => num(s.q, 3), hue: 'persimmon' }
    ],
    describe: s => `The state of one spin one-half, drawn as a point in a slice through the Bloch ball. The density matrix has ${num(s.p, 3)} and ${num(1 - s.p, 3)} on the diagonal and the coherence ${num(s.q, 3)} off the diagonal. The purity is ${num(s.purity, 3)}. ${s.length > 0.995 ? 'The point lies on the rim, so the state is pure.' : s.length < 0.01 ? 'The point lies at the center: the fully mixed state, even odds along every direction.' : 'The point lies inside the rim, so the state is mixed.'} The chance of up along z is ${num(s.p, 2)}, and the chance of plus along x is ${num((1 + s.rx) / 2, 2)}. Dephasing shrinks the coherence by the factor e for each unit of time and leaves the diagonal alone. The time is ${num(s.t)}.`,
    goals: {
      certain: { prompt: 'Make the outcome along z a fair coin, while the outcome along x is certain.', check: s => abs(s.rz) < 0.03 && abs(s.rx) > 0.995, solution: { x: 1, z: 0, t: 0 } },
      mixed: { prompt: 'Make a state that gives even odds along both x and z.', check: s => s.length < 0.02, solution: { x: 0, z: 0 } },
      diagonal: { prompt: R`Build $\rho = \begin{pmatrix} 3/4 & 0 \\ 0 & 1/4 \end{pmatrix}$. What is its purity?`, check: s => abs(s.rz - 0.5) < 0.02 && abs(s.rx) < 0.02, solution: { x: 0, z: 0.5, t: 0 } },
      fade: { prompt: 'Start with a coherence of at least 0.3 and let dephasing shrink it below 5% of its start.', check: s => s.start >= 0.299 && s.t > 0 && abs(s.q) < 0.05 * s.start, solution: { x: 0.8, z: 0.4, t: 3.5 } }
    },
    build(fig) {
      const [left, upper, lower] = three(0.56, 0.62, { side: 0.58 });
      /* In a low figure the ball stands in a narrow plot, so it leaves room for the names on both sides. */
      const span = () => (fig.narrow && isLow(fig.width, fig.height) ? [-1.62, 1.62] : [-1.3, 1.3]);
      const A = plot(fig, { box: left, x: span, y: [-1.3, 1.3], equal: true, pad: { l: 16, r: 16, t: 8, b: 8 } });
      const B = plot(fig, { box: upper, x: [0, 2], y: [0, 2], equal: true, least: 44, pad: { l: 4, r: 4, t: 26, b: 6 } });
      const C = plot(fig, { box: lower, x: [0, 1], y: [0, 2], pad: { l: 14, r: 14, t: 28, b: 8 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      C.frame({ grid: false, xAxis: false, yAxis: false });
      const center = A.at([0, 0]);
      fig.circle(center, s => A.map(s).sx, { hue: 'iris', fill: s => 0.1, stroke: 'ink', width: 2.75 });
      A.segment([-1, 0], [1, 0], { stroke: 'muted', width: 1.5, dash: '2 6' });
      A.segment([0, -1], [0, 1], { stroke: 'muted', width: 1.5, dash: '2 6' });
      [[[0, 1], R`|0\rangle`, 'n'], [[0, -1], R`|1\rangle`, 's'], [[1, 0], R`|{+}\rangle`, 'e'], [[-1, 0], R`|{-}\rangle`, 'w']].forEach(([p, tex, prefer]) => {
        A.point(p, { hue: 'ink', r: 3.5 });
        A.label(p, tex, { prefer, r: 5, pin: true });
      });
      A.title('Rim: pure', { corner: 'nw' });
      A.title('Inside: mixed', { corner: 'sw', show: s => A.map(s).r - A.map(s).l > 230 });
      /* Shadows of the state on both axes: the two mean values. */
      A.segment(s => [s.rx, s.rz], s => [0, s.rz], { hue: 'persimmon', width: 2.5, dash: '2 6' });
      A.segment(s => [s.rx, s.rz], s => [s.rx, 0], { hue: 'cobalt', width: 2.5, dash: '2 6' });
      A.vector([0, 0], s => [s.rx, s.rz], { hue: 'iris', width: 5, key: true, show: s => s.length > 0.03 });
      A.knob(null, s => [s.rx, s.rz], null, {
        hue: 'iris', step: [0.05, 0.05], name: 'State in the Bloch ball', valueText: s => `x ${num(s.rx)}, z ${num(s.rz)}, purity ${num(s.purity)}`,
        to: ([x, y]) => {
          const r = hypot(x, y);
          if (r > 0.94) { const angle = round(atan2(y, x) / DEG / 5) * 5 * DEG; return { x: cos(angle), z: sin(angle), t: 0 }; }
          return { x: round(x / 0.05) * 0.05, z: round(y / 0.05) * 0.05, t: 0 };
        }
      });
      /* The matrix as four tiles. */
      B.title(R`$\rho$`, { corner: 'nw' });
      const cells = [[0, 1, s => s.p, 'cobalt'], [1, 1, s => s.q, 'persimmon'], [0, 0, s => s.q, 'persimmon'], [1, 0, s => 1 - s.p, 'cobalt']];
      cells.forEach(([i, j, v, hue]) => {
        B.polygon([[i + 0.03, j + 0.03], [i + 0.97, j + 0.03], [i + 0.97, j + 0.97], [i + 0.03, j + 0.97]], { hue, fill: s => 0.06 + 0.6 * abs(v(s)), stroke: 'hue', width: 1.75 });
        B.label([i + 0.5, j + 0.5], s => num(v(s)), { text: true, size: 'sm', prefer: 'c', pin: true, halo: true });
      });
      C.title('Chance of up', { corner: 'nw' });
      [[1.45, s => s.p, 'cobalt', 'z'], [0.5, s => (1 + s.rx) / 2, 'persimmon', 'x']].forEach(([y, v, hue, name]) => {
        const box = (from, to) => s => [[from, y - 0.3], [to(s), y - 0.3], [to(s), y + 0.3], [from, y + 0.3]];
        C.polygon(box(0, () => 1), { stroke: 'grid', fill: false, width: 1.75 });
        C.polygon(box(0, v), { hue, fill: 'solid', stroke: false, show: s => v(s) > 0.004 });
        C.label([0.5, y], s => `along ${name}: ${percent(v(s))}`, { text: true, size: 'sm', prefer: 'c', pin: true, halo: true });
      });
    }
  }));

  /* ---------- Scattering, one partial wave at a time ---------- */
  const SAY_TARGET = { hard: 'a hard sphere', well: 'an attractive square well', zero: 'a zero-range center' };
  const LETTERS = ['s', 'p', 'd', 'f', 'g', 'h', 'i'];
  W.register(Object.assign(stage(440, 402), {
    id: 'quantum.partial-waves',
    title: 'Scattering, one wave at a time',
    tags: ['quantum', 'scattering', 'phase shift', 'cross section', 'landau-advanced-quantum::scattering-cross-sections'],
    params: {
      kind: { default: 'hard', options: Object.keys(SAY_TARGET), label: 'Target' },
      k: { default: 1, min: 0.1, max: 5, step: 0.05, label: 'Wave number times radius' },
      depth: { default: 4, min: 0, max: 14, step: 0.05, label: 'Depth of the well' },
      l: { default: 0, min: 0, max: 4, step: 1, discrete: true, label: 'Partial wave' },
      show: { default: 'waves', options: ['waves', 'angle'], label: 'Lower picture' }
    },
    derive(s) {
      const shifts = phaseShifts(s.kind, s.kind === 'well' ? -s.depth : Infinity, s.k);
      const parts = shifts.map((d, l) => waveShare(d, l, s.k) / PI);
      const sigma = total(parts);
      return { shifts, parts, sigma, own: parts[s.l], degrees: shifts[s.l] / DEG, limit: 4 * (2 * s.l + 1) / (s.k * s.k) };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Target', hideLabel: true, options: [{ value: 'hard', label: 'Hard sphere' }, { value: 'well', label: 'Well' }, { value: 'zero', label: 'Zero range' }], animate: null },
      { type: 'slider', key: 'k', label: 'Wave number $ka$', digits: 2, hue: 'ink' },
      { type: 'slider', key: 'depth', label: 'Depth of the well', digits: 2, hue: 'rose', show: s => s.kind === 'well' },
      { type: 'stepper', key: 'l', label: 'Wave $l$', hue: 'cobalt' },
      { type: 'segmented', key: 'show', label: 'Lower picture', hideLabel: true, options: [{ value: 'waves', label: 'By wave' }, { value: 'angle', label: 'By angle' }], animate: null }
    ],
    readout: [
      { label: R`Cross section $\sigma$`, value: s => R`$${s.sigma.toFixed(2)}\,\pi a^2$`, hue: 'persimmon' },
      { label: 'Phase shift', value: s => R`$\delta_{${s.l}} = ${s.degrees.toFixed(0)}^\circ$`, hue: 'cobalt' }
    ],
    describe: s => `A stream of particles with wave number ${num(s.k)} over the radius a scatters from ${SAY_TARGET[s.kind]}${s.kind === 'well' ? ` of depth ${num(s.depth)}` : ''}, in units where h-bar, the mass, and a are 1. ${s.kind === 'zero' ? 'Its scattering length is a, and only the s wave feels it. ' : ''}The total cross section is ${num(s.sigma)} times pi a squared. The partial wave l = ${s.l} has phase shift ${num(s.degrees, 0)} degrees and adds ${num(s.own)}. Its upper limit, reached at 90 degrees, is ${num(s.limit)}. Phase shifts are given between minus 90 and 90 degrees.`,
    goals: {
      point: { prompt: R`Slow the particles until the hard sphere has a cross section of $4\pi a^2$, four times its shadow, to within 3%.`, check: s => s.kind === 'hard' && abs(s.sigma - 4) < 0.12, solution: { kind: 'hard', k: 0.2 } },
      limit: { prompt: 'Tune a well until the s wave scatters as strongly as it can: a shift within 5° of 90°.', check: s => s.kind === 'well' && abs(s.shifts[0]) > 85 * DEG, solution: { kind: 'well', k: 0.5, depth: 1.35, l: 0 } },
      ghost: { prompt: R`Find a well of depth 2 or more that slow particles ($ka \le 1$) hardly notice: $\sigma$ below $0.2\,\pi a^2$.`, check: s => s.kind === 'well' && s.depth >= 2 && s.k <= 1 && s.sigma < 0.2, solution: { kind: 'well', depth: 10, k: 0.4 } },
      'p-wave': { prompt: R`Make the p wave ($l = 1$) carry more than half of the cross section.`, check: s => s.parts[1] > 0.5 * s.sigma, solution: { kind: 'well', depth: 4.5, k: 0.5, l: 1 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.52);
      const A = plot(fig, { box: topBox, x: [0, 10.4], y: [-1.9, 1.9], pad: { l: 14, r: 10, t: 8, b: 4 } });
      /* The scale leaves room for the limit of the strongest wave, unless that limit is far away. */
      const most = s => max(...s.parts);
      const cap = s => { const l = s.parts.indexOf(most(s)); return 4 * (2 * l + 1) / (s.k * s.k); };
      const top = s => 1.32 * max(0.4, most(s), cap(s) < 2.5 * most(s) ? cap(s) : 0);
      const B = plot(fig, { box: lowBox, x: [-0.6, 6.6], y: s => [-0.14 * top(s), top(s)], pad: { l: 40, r: 10, t: 14, b: 6 } });
      const flat = s => scatterMax(s);
      const C = plot(fig, { box: lowBox, x: [0, 180], y: s => [-0.14 * flat(s), 1.25 * flat(s)], pad: { l: 40, r: 14, t: 14, b: 6 } });
      const angleOn = s => s.show === 'angle';
      const wavesOn = s => s.show === 'waves';
      const cross = (deg, s) => { const [a, b] = scatterAmp(s.shifts, s.k, deg * DEG); return a * a + b * b; };
      function scatterMax(s) { let m = 0.05; for (let i = 0; i <= 60; i++) m = max(m, cross(3 * i, s)); return m; }
      /* The numbers stand at the foot, clear of the wave. */
      A.frame({ grid: false, yAxis: false, step: 1, numbers: false });
      edgeNumbers(fig, A, { x: [0, 1, 2, 4, 6, 8].map(v => [v, v ? `${v === 1 ? '' : v}a` : '0']) });
      fig.label(s => { const m = A.map(s); return [m.X(10), m.b + 6]; }, 'r', { prefer: 'n', r: 0, pin: true });
      /* The radial wave u = r R, scaled to height 1 far away, beside the free wave. */
      const free = (r, s) => { const x = s.k * r; return x < 1e-6 ? 0 : x * sphericalJ(s.l + 1, x)[s.l]; };
      const beyond = (r, s) => { const x = s.k * r; const d = s.shifts[s.l]; return x * (cos(d) * sphericalJ(s.l + 1, x)[s.l] - sin(d) * sphericalY(s.l + 1, x)[s.l]); };
      const wave = (r, s) => {
        if (s.kind === 'zero') return r < 0.004 && s.l ? 0 : beyond(max(r, 0.004), s);
        if (r >= 1) return beyond(r, s);
        if (s.kind === 'hard') return 0;
        const K = sqrt(s.k * s.k + 2 * s.depth);
        return beyond(1, s) * r * sphericalJ(s.l + 1, K * r)[s.l] / sphericalJ(s.l + 1, K)[s.l];
      };
      A.polygon(s => { const m = A.map(s); return [[0, m.y[0] + 0.05], [1, m.y[0] + 0.05], [1, m.y[1] - 0.05], [0, m.y[1] - 0.05]]; }, { hue: s => (s.kind === 'hard' ? 'muted' : 'rose'), fill: s => (s.kind === 'hard' ? 0.3 : 0.06 + 0.02 * s.depth), stroke: false, show: s => s.kind !== 'zero' });
      A.curve(free, { stroke: 'muted', width: 2.25, dash: '3 7', domain: [0, 11] });
      A.curve(wave, { hue: 'cobalt', width: 3.5, key: true, domain: [0, 11] });
      A.title(s => `The ${LETTERS[s.l]} wave; dashed: no target`, { corner: 'ne', hue: 'cobalt' });
      B.frame({ grid: false, yAxis: false, xAxis: false, show: wavesOn });
      B.keepFoot(26);
      C.frame({ grid: false, yAxis: false, step: 45, tick: v => `${short(v)}°`, show: angleOn });
      B.segment([-0.6, 0], [6.6, 0], { stroke: 'muted', width: 1.75, show: wavesOn });
      B.bars(s => range(7).map(l => ({ x: l, width: 0.72, y: s.parts[l], hue: l === s.l ? 'cobalt' : 'persimmon' })), { fill: 0.55, show: wavesOn, key: true });
      /* The most each wave can add. */
      B.draw((s, { px, m }) => ({ d: range(7).map(l => { const y = 4 * (2 * l + 1) / (s.k * s.k); if (y > 0.88 * m.y[1]) return ''; const [x0, y0] = px(l - 0.36, 0); const [x1, y1] = px(l + 0.36, y); return `M${x0} ${y0}V${y1}H${x1}V${y0}`; }).join(''), stroke: 'muted', width: 1.75, dash: '3 5' }), { show: wavesOn, quiet: true });
      range(7).forEach(l => B.label([l, 0], LETTERS[l], { text: true, size: 'sm', prefer: 's', r: 4, pin: true, show: wavesOn, hue: undefined }));
      edgeNumbers(fig, B, { y: s => { const step = scaleStep(top(s), 0.88); return range(6).map(i => i * step).filter(v => v < 0.88 * top(s)).map(v => [v, short(v)]); }, inset: 34, show: wavesOn });
      B.title(s => { const limit = cap(s) < 0.88 * top(s) ? '; dashed: limit' : ''; return (fig.width < 310 ? 'By wave' : R`Share of each wave in $\pi a^2$`) + limit; }, { corner: 'ne', hue: 'persimmon', show: wavesOn });
      C.curve(cross, { hue: 'persimmon', width: 3.5, domain: [0, 180], show: angleOn });
      edgeNumbers(fig, C, { y: s => { const step = scaleStep(flat(s), 1.08); return range(6).map(i => i * step).filter(v => v && v < 1.08 * flat(s)).map(v => [v, short(v, 3)]); }, inset: 34, show: angleOn });
      C.title(R`$d\sigma/d\Omega$ in $a^2$ against angle`, { corner: 'ne', hue: 'persimmon', show: angleOn });
    }
  }));

  /* ---------- Spectrum of an observable ---------- */
  const COPIES = 1000;
  const spins = remember(seed => { const next = rng(seed, 41); return range(COPIES).map(() => next()); });
  const threeShare = angle => pow(cos((angle - 45) * DEG), 2);
  W.register(Object.assign(stage(370, 402), {
    id: 'quantum.spectral',
    title: 'What a measurement can return',
    tags: ['quantum', 'measurement', 'eigenvalues', 'expectation', 'landau-quantum-methods::spectral-measurement', 'landau-quantum-statistical::quantum-observables-uncertainty'],
    params: {
      angle: { default: 20, min: -180, max: 180, step: 5, label: 'Direction of the state in degrees' },
      n: { default: 0, min: 0, max: COPIES, step: 1, discrete: true, label: 'Copies measured' },
      last: { default: 0, options: [0, 1, 3], label: 'Last single result' },
      streak: { default: 0, min: 0, max: 99, step: 1, discrete: true, label: 'Single measurements in a row' },
      seed: seedParam
    },
    derive(s) {
      const p = threeShare(s.angle);
      const copies = floor(s.n + 1e-9);
      const hits = spins(s.seed).slice(0, copies).filter(u => u < p).length;
      /* A turn by hand prepares a new state, which ends the row of repeated measurements. */
      const row = s.last && abs(sin((s.angle - (s.last === 3 ? 45 : -45)) * DEG)) < 1e-6 ? s.streak : 0;
      return { p, row, mean: 1 + 2 * p, spread: 2 * sqrt(max(0, p * (1 - p))), copies, hits, sample: copies ? 1 + 2 * hits / copies : null };
    },
    controls: [
      {
        type: 'button', id: 'measure', label: 'Measure this one', animate: null,
        set: s => {
          const p = threeShare(s.angle);
          const got = rng(s.seed, 43)() < p ? 3 : 1;
          const axis = got === 3 ? 45 : -45;
          return { last: got, streak: min(99, s.row + 1), n: 0, seed: s.seed % 99999 + 1, angle: cos((s.angle - axis) * DEG) >= 0 ? axis : got === 3 ? -135 : 135 };
        }
      },
      { type: 'play', key: 'n', label: 'Measure many copies', duration: 9000 }
    ],
    readout: [
      { label: 'Mean value', value: s => num(s.mean), hue: 'iris' },
      { label: 'Mean of the copies', value: s => (s.copies ? num(s.sample) : 'none yet'), show: s => s.copies > 0 },
      { label: 'Last result', value: s => String(s.last), hue: 'rose', show: s => s.row > 0 && !s.copies }
    ],
    describe: s => `The observable with the matrix rows 2, 1 and 1, 2 has the eigenvalues 3 and 1, along 45 and minus 45 degrees. A state with real amplitudes points along ${num(s.angle, 0)} degrees. A measurement returns 3 with chance ${num(s.p, 3)} and 1 with chance ${num(1 - s.p, 3)}, and no other value. The mean value is ${num(s.mean)} with spread ${num(s.spread)}. ${s.copies ? `Among ${s.copies} fresh copies, ${s.hits} gave 3, for a mean of ${num(s.sample)}.` : ''} ${s.row ? `The last single measurement returned ${s.last}, and the state now lies along that eigenvector.` : ''}`,
    goals: {
      certain: { prompt: 'Turn the state so that a measurement is certain to return 3.', check: s => s.p > 0.9999 && s.row === 0, solution: { angle: 45, last: 0, streak: 0, n: 0 } },
      even: { prompt: 'Find a state for which 1 and 3 are equally likely.', check: s => abs(s.p - 0.5) < 0.005, solution: { angle: 0, last: 0, streak: 0, n: 0 } },
      mean: { prompt: 'Find a state whose mean value is 2.5. Can one measurement return 2.5?', check: s => abs(s.mean - 2.5) < 0.01, solution: { angle: 15, last: 0, streak: 0, n: 0 } },
      again: { prompt: 'Measure the same system twice in a row. Does the result change?', check: s => s.row >= 2, solution: { last: 3, streak: 2, angle: 45, n: 0 } }
    },
    build(fig) {
      const [left, right] = halves(0.52, 0.55, { side: 0.5 });
      const A = plot(fig, { box: left, x: [-1.22, 1.22], y: [-1.22, 1.22], equal: true, pad: { l: 8, r: 8, t: 8, b: 8 } });
      const B = plot(fig, { box: right, x: () => [0, fig.narrow && isLow(fig.width, fig.height) ? 4.6 : 4], y: [-0.2, 1.28], pad: { l: 12, r: 12, t: 12, b: 8 } });
      const D = 45 * DEG;
      A.frame({ grid: false, step: 0.5, numbers: false });
      B.frame({ grid: false, yAxis: false, step: 1, tick: v => short(v) });
      fig.circle(A.at([0, 0]), s => A.map(s).sx, { fill: false, stroke: 'muted', width: 1.75 });
      const axis = (a, hue, name) => {
        A.segment([-1.14 * cos(a), -1.14 * sin(a)], [1.14 * cos(a), 1.14 * sin(a)], { hue, width: 2.25, dash: '8 6' });
        A.label([1.14 * cos(a), 1.14 * sin(a)], name, { text: true, hue, prefer: 'e', r: 7, priority: 5 });
      };
      axis(D, 'cobalt', '3');
      axis(-D, 'persimmon', '1');
      const unit = s => [cos(s.angle * DEG), sin(s.angle * DEG)];
      const shadow = a => s => { const c = cos(s.angle * DEG - a); return [c * cos(a), c * sin(a)]; };
      [[D, 'cobalt'], [-D, 'persimmon']].forEach(([a, hue]) => {
        A.segment(unit, shadow(a), { stroke: 'muted', width: 1.75, dash: '2 6' });
        A.segment([0, 0], shadow(a), { hue, width: 6 });
      });
      A.vector([0, 0], unit, { hue: 'iris', width: 5, key: true });
      A.title('State', { corner: 'nw', hue: 'iris' });
      const bars = [[3, s => s.p, 'cobalt', s => s.hits], [1, s => 1 - s.p, 'persimmon', s => s.copies - s.hits]];
      bars.forEach(([v, p, hue, count]) => {
        B.bars(s => [{ x: v, width: 0.62, y: s.copies ? count(s) / s.copies : 0 }], { hue, fill: 0.28 });
        B.segment([v, 0], s => [v, p(s)], { hue, width: 6 });
        B.point(s => [v, p(s)], { hue, r: 6.5 });
        B.label(s => [v, p(s)], s => percent(p(s)), { text: true, size: 'sm', hue, prefer: v === 3 ? 'e' : 'w', r: 9, priority: 3 });
      });
      B.draw((s, { px }) => { const [x, y] = px(s.mean, 0); return { d: `M${x} ${y + 2}l-8 13h16z`, hue: 'iris', fill: 'solid', stroke: false }; });
      B.segment(s => [s.mean, 0], s => [s.mean, 0.34], { hue: 'iris', width: 2, dash: '2 6' });
      B.label(s => [s.mean, 0.34], 'mean', { text: true, size: 'sm', hue: 'iris', prefer: s => (abs(s.mean - 3) < 0.7 ? 'nw' : abs(s.mean - 1) < 0.7 ? 'ne' : 'n'), r: 3, optional: true, show: s => abs(s.mean - 1) > 0.3 && abs(s.mean - 3) > 0.3 });
      B.title(() => (fig.narrow && isLow(fig.width, fig.height) ? 'Results and chances' : 'Possible results and chances'), { corner: 'nw' });
      fig.handle({
        key: 'angle', at: A.at(unit), snap: 5, step: 5, hue: 'iris', name: 'Direction of the state', valueText: s => `${short(s.angle)} degrees, chance of 3 is ${num(s.p)}`,
        to: (p, s) => { const [x, y] = A.inv(p, s); return { angle: atan2(y, x) / DEG }; }
      });
    }
  }));

  /* ====================================================================================================
     Statistical physics
     ==================================================================================================== */

  /* ---------- Boltzmann populations ---------- */
  W.register(Object.assign(stage(400, 402), {
    id: 'stat.boltzmann-ladder',
    title: 'Heat climbs a ladder of levels',
    tags: ['statistical physics', 'boltzmann', 'partition function', 'heat capacity', 'landau-quantum-statistical::statistical-ensembles', 'landau-quantum-statistical::quantum-oscillator'],
    params: {
      kind: { default: 'ladder', options: ['two', 'ladder'], label: 'Levels' },
      T: { default: 0.6, min: 0.05, max: 6, step: 0.05, label: 'Temperature in units of the level spacing' },
      g: { default: 1, min: 1, max: 4, step: 1, discrete: true, label: 'States in the upper level' }
    },
    derive(s) {
      const q = boltzmann(s.kind, s.T, s.g);
      return { Z: q.Z, ground: q.share(0), upper: 1 - q.share(0), first: q.share(1), mean: q.mean, heat: q.heat, weight: exp(-1 / s.T) };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Levels', hideLabel: true, options: [{ value: 'two', label: 'Two levels' }, { value: 'ladder', label: 'Endless ladder' }], animate: null },
      { type: 'slider', key: 'T', label: 'Temperature $kT$', digits: 2, hue: 'persimmon' },
      { type: 'stepper', key: 'g', label: 'States in the upper level', show: s => s.kind === 'two' }
    ],
    readout: [
      { label: 'One step up weighs', value: s => num(s.weight, 3), hue: 'cobalt' },
      { label: 'Mean energy', value: s => num(s.mean) },
      { label: 'Heat capacity $C/k$', value: s => num(s.heat), hue: 'persimmon' }
    ],
    describe: s => `${s.kind === 'two' ? `A system with a ground state and an upper level of ${s.g} ${s.g === 1 ? 'state' : 'states'} one energy unit higher` : 'A system with levels 0, 1, 2 and so on, one energy unit apart'}, in contact with a heat bath at kT = ${num(s.T)}. Each state one unit higher carries the Boltzmann weight ${num(s.weight, 3)}. The partition function is ${num(s.Z, 3)}. The ground state holds ${num(100 * s.ground, 0)} percent. The mean energy above the ground state is ${num(s.mean)}, and the heat capacity is ${num(s.heat)} k.`,
    goals: {
      third: { prompt: 'Set the temperature so that a state one step up is a third as likely as the state below it.', check: s => abs(s.weight - 1 / 3) < 0.012, solution: { T: 0.9 } },
      peak: { prompt: 'Take two levels with one state each. Find the temperature where the heat capacity peaks.', check: s => s.kind === 'two' && s.g === 1 && s.heat > 0.435, solution: { kind: 'two', g: 1, T: 0.4167 } },
      half: { prompt: 'Give the upper of two levels three states. Warm the system until the upper level holds half of the population.', check: s => s.kind === 'two' && s.g === 3 && abs(s.upper - 0.5) < 0.012, solution: { kind: 'two', g: 3, T: 0.91 } },
      classical: { prompt: 'Warm the ladder until its heat capacity is within 1% of the classical value, $k$.', check: s => s.kind === 'ladder' && s.heat > 0.99, solution: { kind: 'ladder', T: 3.5 } }
    },
    build(fig) {
      const [left, right] = halves(0.48, 0.54, { side: 0.5 });
      const steps = 7;
      const A = plot(fig, { box: left, x: [0, 1.04], y: s => (s.kind === 'two' ? [-0.45, 1.5] : [-0.6, steps + 0.5]), pad: { l: 34, r: 10, t: 26, b: 4 } });
      const B = plot(fig, { box: right, x: [0, 6.2], y: [-0.2, 1.46], pad: { l: 36, r: 12, t: 14, b: 4 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ step: [1, 0.5], tick: (v, k) => (k ? num(v, 1) : short(v)), xLabel: 'kT' });
      const levels = s => (s.kind === 'two' ? 2 : steps + 1);
      const share = (s, n) => boltzmann(s.kind, s.T, s.g).share(n);
      A.draw((s, { px }) => range(levels(s)).map(n => ({ d: pathOf([px(0, n), px(1.04, n)]), stroke: 'grid', width: 2.25 })), { quiet: true, layer: 'fill' });
      /* One bar for each state, so a level with several states gets several equal bars. */
      A.draw((s, { px, m }) => {
        const h = min(24, 0.62 * m.sy);
        return range(levels(s)).flatMap(n => {
          const count = s.kind === 'two' && n === 1 ? s.g : 1;
          const one = share(s, n) / count;
          return range(count).map(i => {
            const [x0, y] = px(i * one, n);
            const [x1] = px((i + 1) * one, n);
            return x1 - x0 < 0.6 ? null : { d: `M${x0} ${y - h / 2}H${x1}V${y + h / 2}H${x0}Z`, hue: 'cobalt', fill: 0.62, stroke: count > 1 ? 'paper' : 'hue', width: count > 1 ? 2 : 1.5, marks: [[x0, y], [x1, y]] };
          });
        });
      }, { key: true });
      edgeNumbers(fig, A, { y: s => range(levels(s)).map(n => [n, String(n)]), inset: 24 });
      range(3).forEach(n => A.label(s => [share(s, n), n], s => percent(share(s, n), share(s, n) < 0.1 ? 1 : 0), { text: true, size: 'sm', hue: 'cobalt', prefer: s => (share(s, n) > 0.8 ? 'w' : 'e'), r: 8, optional: n > 0, show: s => n < levels(s) && share(s, n) > 0.002 }));
      A.title('Share of each level', { corner: 'ne' });
      B.curve((T, s) => (T < 0.02 ? 0 : boltzmann(s.kind, T, s.g).heat), { hue: 'persimmon', width: 3.5, domain: [0, 6.2] });
      B.segment([0, 1], [6.4, 1], { stroke: 'muted', width: 1.75, dash: '2 6', show: s => s.kind === 'ladder' });
      B.title('Heat capacity $C/k$', { corner: 'ne', hue: 'persimmon' });
      B.knob('T', s => [s.T, s.heat], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'persimmon', name: 'Temperature', valueText: s => `kT ${num(s.T)}, heat capacity ${num(s.heat)}` });
    }
  }));

  /* ---------- Counting arrangements ---------- */
  const BALLS = [4, 10, 40, 100];
  const slots = remember((count, seed) => {
    /* Every ball has one place in each half. The places lie on a loose grid, so balls never overlap. */
    const next = rng(seed, 33);
    const cols = count <= 4 ? 2 : count <= 10 ? 4 : count <= 40 ? 7 : 10;
    const rows = ceil(count / cols);
    const place = () => {
      const order = range(cols * rows);
      for (let i = order.length - 1; i > 0; i--) { const j = floor(next() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      return range(count).map(i => [(order[i] % cols + 0.5 + 0.3 * (next() - 0.5)) / cols, (floor(order[i] / cols) + 0.5 + 0.3 * (next() - 0.5)) / rows]);
    };
    return { left: place(), right: place() };
  });
  const big = v => (v < 1e6 ? R`$${String(round(v)).replace(/\B(?=(\d{3})+$)/g, R`\,`)}$` : R`$${(v / pow(10, floor(log10(v)))).toFixed(1)}\times 10^{${floor(log10(v))}}$`);
  const firstTime = (count, seed, test) => hopRun(count, count, seed).track.findIndex((k, i) => i > 0 && test(k));
  W.register(Object.assign(stage(400, 402), {
    id: 'stat.microstates',
    title: 'Why gas spreads out',
    tags: ['statistical physics', 'entropy', 'microstates', 'counting', 'landau-quantum-statistical::thermodynamics-entropy', 'landau-quantum-statistical::statistical-ensembles'],
    params: {
      count: { default: 10, options: BALLS, label: 'Balls' },
      steps: { default: 0, min: 0, max: HOPS, step: 1, discrete: true, label: 'Hops so far' },
      seed: seedParam
    },
    derive(s) {
      const run = hopRun(s.count, s.count, s.seed);
      const hops = floor(s.steps + 1e-9);
      const k = run.track[hops];
      const ways = exp(logChoose(s.count, k));
      return { hops, k, ways, entropy: logChoose(s.count, k), most: logChoose(s.count, s.count / 2), oneSide: 2 * pow(2, -s.count), mover: hops ? run.moved[hops - 1] : -1 };
    },
    controls: [
      { type: 'play', key: 'steps', label: 'Let them hop', duration: 20000 },
      { type: 'button', id: 'hop', label: 'One hop', set: s => ({ steps: min(HOPS, s.hops + 1) }), animate: null },
      { type: 'segmented', key: 'count', label: 'Balls', options: BALLS.map(value => ({ value, label: String(value) })), animate: null },
      newSample('New hops')
    ],
    readout: [
      { label: 'Arrangements $W$', value: s => big(s.ways), hue: 'iris' },
      { label: R`Entropy $S/k = \ln W$`, value: s => num(s.entropy) }
    ],
    describe: s => `${s.count} balls sit in two halves of a box. At each step one ball, picked at random, hops to the other half. After ${s.hops} hops ${s.k} balls are on the left and ${s.count - s.k} on the right. ${s.ways < 1.5 ? 'Only 1 arrangement has' : `${num(s.ways, 0)} arrangements have`} this split, so the entropy is ${num(s.entropy)} in units of Boltzmann's constant. The most even split has entropy ${num(s.most)}. The chance to find all balls in one half at a random moment is ${s.oneSide < 0.001 ? `about 10 to the minus ${num(-floor(log10(s.oneSide)), 0)}` : num(s.oneSide, 3)}.`,
    goals: {
      even: { prompt: 'Let the balls hop until both halves hold the same number.', check: s => s.k * 2 === s.count, solution: s => { const at = firstTime(s.count, s.seed, k => 2 * k === s.count); return at > 0 ? { steps: at } : { seed: 1, count: 10, steps: firstTime(10, 1, k => k === 5) }; } },
      back: { prompt: 'With 4 balls, wait until all of them are back on the left.', check: s => s.count === 4 && s.hops > 0 && s.k === 4, solution: s => { const at = firstTime(4, s.seed, k => k === 4); return at > 0 ? { count: 4, steps: at } : { count: 4, seed: 1, steps: firstTime(4, 1, k => k === 4) }; } },
      rare: { prompt: 'Choose a number of balls for which all in one half is rarer than one in a million.', check: s => s.oneSide < 1e-6, solution: { count: 40 } },
      steady: { prompt: 'With 100 balls, hop until the entropy is within 1% of its greatest value.', check: s => s.count === 100 && s.entropy > 0.99 * s.most, solution: s => ({ count: 100, steps: max(1, firstTime(100, s.seed, k => logChoose(100, k) > 0.99 * logChoose(100, 50))) }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.5);
      const A = plot(fig, { box: topBox, x: [0, 2], y: [0, 1], pad: { l: 12, r: 12, t: 30, b: 10 } });
      const B = plot(fig, { box: lowBox, x: s => [-0.7, s.count + 0.7], y: [-0.16, 1.22], pad: { l: 12, r: 12, t: 12, b: 8 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      A.draw((s, { X, Y, m }) => ({ d: `M${X(1)} ${Y(m.y[1])}V${Y(0.64)}M${X(1)} ${Y(0.36)}V${Y(m.y[0])}`, stroke: 'ink', width: 4 }));
      const size = s => ({ 4: 13, 10: 11, 40: 7.5, 100: 5 })[s.count] * (fig.narrow ? 0.9 : 1.15);
      A.draw((s, { px }) => {
        const { track, moved } = hopRun(s.count, s.count, s.seed);
        const side = new Array(s.count).fill(true);
        for (let i = 0; i < s.hops; i++) side[moved[i]] = !side[moved[i]];
        const at = slots(s.count, s.seed);
        const groups = [[], []];
        side.forEach((left, i) => { const [x, y] = (left ? at.left : at.right)[i]; groups[i === s.mover ? 1 : 0].push(px(left ? 0.02 + 0.93 * x : 1.05 + 0.93 * x, y)); });
        return track && groups.map((list, i) => (list.length ? { d: specks(list), hue: i ? 'persimmon' : 'cobalt', stroke: 'hue', width: 2 * size(s) } : null));
      }, { quiet: true, key: true });
      A.title(s => `${s.k} on the left`, { corner: 'nw' });
      A.title(s => `${s.count - s.k} on the right`, { corner: 'ne' });
      B.bars(s => range(s.count + 1).map(k => ({ x: k, width: s.count > 40 ? 1 : 0.8, y: exp(logChoose(s.count, k) - s.most), hue: k === s.k ? 'persimmon' : 'iris' })), { fill: 0.5, gap: 1, round: 1 });
      B.segment(s => [B.map(s).x[0], 0], s => [B.map(s).x[1], 0], { stroke: 'muted', width: 1.75 });
      B.point(s => [s.k, exp(s.entropy - s.most)], { hue: 'persimmon', r: 6.5 });
      edgeNumbers(fig, B, { x: s => [0, s.count / 2, s.count].map(v => [v, String(v)]) });
      B.title(() => (fig.width < 310 ? 'Arrangements $W$' : 'Arrangements for each number on the left'), { corner: 'nw', hue: 'iris' });
    }
  }));

  /* ---------- Fermions, bosons, and the classical limit ---------- */
  const COLUMNS = 20;
  const MODES = 8;
  const chances = remember(seed => { const next = rng(seed, 61); return range(COLUMNS * MODES).map(() => next()); });
  const KIND_HUES = { fermi: 'cobalt', bose: 'persimmon', classical: 'ink' };
  const KIND_NAMES = { fermi: 'fermions', bose: 'bosons', classical: 'classical particles' };
  W.register(Object.assign(stage(430, 402), {
    id: 'stat.fermi-bose',
    title: 'Who may share a state',
    tags: ['statistical physics', 'fermi-dirac', 'bose-einstein', 'occupation', 'landau-quantum-statistical::quantum-statistics', 'landau-quantum-statistical::grand-canonical', 'landau-advanced-kinetics::quantum-occupations'],
    params: {
      kind: { default: 'fermi', options: ['fermi', 'bose', 'classical'], label: 'Particles' },
      mu: { default: 2, min: -2, max: 4, step: 0.05, label: 'Chemical potential' },
      T: { default: 0.5, min: 0.05, max: 2, step: 0.05, label: 'Temperature kT' },
      E: { default: 1.2, min: 0, max: 5, step: 0.05, label: 'Energy of the chosen state' },
      seed: seedParam
    },
    derive(s) {
      /* Bosons need a chemical potential below the lowest level, which lies at 0. */
      const level = s.kind === 'bose' ? min(s.mu, -0.05) : s.mu;
      const x = (s.E - level) / s.T;
      return { level, x, mean: occupation[s.kind](x), classic: occupation.classical(x), capped: s.kind === 'bose' && s.mu > -0.05 };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Particles', hideLabel: true, options: [{ value: 'fermi', label: 'Fermions' }, { value: 'bose', label: 'Bosons' }, { value: 'classical', label: 'Classical' }], animate: null },
      { type: 'slider', key: 'T', label: 'Temperature $kT$', digits: 2, hue: 'rose' },
      newSample('New snapshot')
    ],
    readout: [
      { label: 'Mean number here', value: s => (s.mean > 999 ? 'over 999' : num(s.mean, s.mean < 0.1 ? 4 : 3)), hue: 'persimmon' },
      { label: R`$(E-\mu)/kT$`, value: s => num(s.x) }
    ],
    describe: s => `Mean number of ${KIND_NAMES[s.kind]} in one quantum state, against its energy, for kT = ${num(s.T)} and chemical potential ${num(s.level)}. The lowest level lies at energy 0. ${s.capped ? 'Bosons need a chemical potential below the lowest level, so it is held at minus 0.05. ' : ''}A state at energy ${num(s.E)} holds ${s.mean > 999 ? 'more than 999' : num(s.mean, 3)} on average. The classical formula gives ${s.classic > 999 ? 'more than 999' : num(s.classic, 3)}. The snapshot below draws ${MODES} states at each of ${COLUMNS} energies, and the area of a dot shows the number of particles in that state.`,
    goals: {
      half: { prompt: 'Find the energy at which a fermion state is filled half of the time.', check: s => s.kind === 'fermi' && abs(s.mean - 0.5) < 0.006, solution: s => { const mu = clamp(s.mu, 0, 4); return { kind: 'fermi', mu, E: mu }; } },
      quarter: { prompt: R`Find a fermion state with a mean number of $1/4$. What is $e^{(E-\mu)/kT}$ there?`, check: s => s.kind === 'fermi' && abs(s.mean - 0.25) < 0.008, solution: { kind: 'fermi', mu: 2, T: 0.5, E: 2 + 0.5 * log(3) } },
      agree: { prompt: 'For fermions, find a state where the classical formula is right to within 1%.', check: s => s.kind === 'fermi' && abs(s.classic / s.mean - 1) < 0.01, solution: { kind: 'fermi', mu: 2, T: 0.5, E: 4.6 } },
      cold: { prompt: 'Cool the fermions until the filling drops from 90% to 10% within less than half an energy unit.', check: s => s.kind === 'fermi' && 2 * log(9) * s.T < 0.5, solution: { kind: 'fermi', T: 0.1 } },
      pile: { prompt: 'Pile up more than 10 bosons, on average, in the lowest state.', check: s => s.kind === 'bose' && s.E < 0.001 && s.mean > 10, solution: { kind: 'bose', mu: -0.05, T: 1, E: 0 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.62);
      const X = [-2.2, 5.3];
      const TOP = 2.5;
      const A = plot(fig, { box: topBox, x: X, y: [-0.34, TOP], pad: { l: 8, r: 8, t: 12, b: 4 } });
      const B = plot(fig, { box: lowBox, x: X, y: [0, 1], pad: { l: 8, r: 8, t: 26, b: 6 } });
      A.frame({ step: [1, 1], xLabel: 'E', tick: (v, k) => (k && v < 0 ? '' : short(v)) });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      const law = kind => (E, s) => { const v = occupation[kind]((E - s.level) / s.T); return v > 40 ? NaN : v; };
      ['classical', 'bose', 'fermi'].forEach(kind => A.curve(law(kind), {
        hue: KIND_HUES[kind], stroke: kind === 'classical' ? 'muted' : undefined, domain: s => [kind === 'bose' ? max(0, s.level + 0.001) : 0, 5.3],
        width: s => (s.kind === kind ? 4 : 1.75), dash: s => (s.kind === kind ? null : '3 6'), opacity: s => (s.kind === kind ? 1 : 0.8)
      }));
      const spot = (kind, n) => s => [s.level + s.T * (kind === 'bose' ? log(1 + 1 / n) : -log(n)), n];
      /* The name of the classical curve needs about 72 pixels between the axis and the curve. Lower down there is more room.
         Without that room, one caption names both dashed curves from left to right. */
      const fits = (s, n) => spot('classical', n)(s)[0] * A.map(s).sx > 72;
      const crowded = s => s.kind === 'fermi' && !fits(s, 1.25);
      A.label(spot('bose', 1.55), 'bosons', { text: true, size: 'sm', hue: 'persimmon', prefer: 'e', r: 7, optional: true, show: s => s.kind !== 'bose' && !crowded(s) && spot('bose', 1.55)(s)[0] > 0.1 });
      A.label(s => spot('classical', fits(s, 1.9) ? 1.9 : 1.25)(s), 'classical', { text: true, size: 'sm', prefer: 'w', r: 7, optional: true, show: s => s.kind !== 'classical' && fits(s, 1.25) });
      fig.label(s => { const m = A.map(s); return [m.r - 12, m.t - 27]; }, 'dashed: classical, bosons', { text: true, size: 'sm', prefer: 'sw', r: 0, pin: true, priority: 5, halo: true, show: crowded });
      A.segment(s => [s.level, 0], s => [s.level, 1], { hue: 'iris', width: 1.75, dash: '2 6' });
      A.title(s => (fig.narrow ? { fermi: 'Fermions', bose: 'Bosons', classical: 'Classical' } : { fermi: 'Fermions: one at most', bose: 'Bosons: any number', classical: 'Classical: the thin limit' })[s.kind], { corner: 'ne' });
      /* Left of the knob, between the axis and the curves, which stay above one half there. Near the vertical axis it steps over it. */
      fig.label(s => { const m = A.map(s); const x = m.X(s.level) - 21; return [abs(x - m.X(0)) < 10 ? m.X(0) - 13 : x, m.Y(0) + 14]; }, R`\mu`, { hue: 'iris', prefer: 'c', r: 0, priority: 4 });
      B.draw((s, { px, m }) => {
        const pitch = min(m.sx * 5 / COLUMNS, m.sy / MODES);
        const list = [[], [], [], [], []];
        const empty = [];
        chances(s.seed).forEach((u, i) => {
          const E = (i % COLUMNS + 0.5) * 5 / COLUMNS;
          const n = occupy(s.kind, (E - s.level) / s.T, u);
          const at = px(E, (floor(i / COLUMNS) + 0.5) / MODES);
          if (n) list[min(4, n - 1)].push(at); else empty.push(at);
        });
        return [{ d: specks(empty), stroke: 'grid', width: 3 }].concat(list.map((group, i) => (group.length ? { d: specks(group), hue: KIND_HUES[s.kind], stroke: 'hue', width: min(pitch * 1.15, 0.5 * pitch * sqrt(i + 1) + 1) } : null)));
      }, { quiet: true, key: true });
      B.title('One snapshot', { corner: 'nw' });
      const height = s => min(s.mean, TOP - 0.45);
      A.knob('mu', s => [s.level, 0], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'iris', name: 'Chemical potential', valueText: s => num(s.level) });
      A.knob('E', s => [s.E, height(s)], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'rose', name: 'Energy of the chosen state', valueText: s => `energy ${num(s.E)}, mean number ${num(min(s.mean, 999), 3)}` });
    }
  }));

  /* ---------- Spins on a small lattice ---------- */
  const SIDE = 24;
  const ROUNDS = 400;
  /* A square picture, a small plot next to it, and a wide plot below. On a wide page the two plots stand beside the picture. */
  const beside = (share, cut) => {
    const tall = (w, h, narrow) => narrow && !isLow(w, h);
    const edge = (w, h, narrow) => (tall(w, h, narrow) ? (h - GAP) * share : min(h, (w - GAP) * cut));
    return [
      (w, h, narrow) => { const e = edge(w, h, narrow); return tall(w, h, narrow) ? [0, h - e, e, h] : [0, 0, e, h]; },
      (w, h, narrow) => { const e = edge(w, h, narrow); return tall(w, h, narrow) ? [e + GAP, h - e, w, h] : [e + GAP, (h + GAP) / 2, w, h]; },
      (w, h, narrow) => { const e = edge(w, h, narrow); return tall(w, h, narrow) ? [0, 0, w, h - e - GAP] : [e + GAP, 0, w, (h - GAP) / 2]; }
    ];
  };
  const grain = v => round(v * 1000) / 1000;
  const isingOf = s => ising(SIDE, grain(s.T), grain(s.h), s.start, s.seed, floor(s.sweeps + 1e-9));
  W.register(Object.assign(stage(360, 402), {
    id: 'stat.ising',
    title: 'Neighbors that like to agree',
    tags: ['statistical physics', 'ising', 'phase transition', 'simulation', 'landau-quantum-statistical::phase-transitions', 'landau-advanced-quantum::mean-field-criticality'],
    params: {
      T: { default: 1.8, min: 0.5, max: 5, step: 0.05, label: 'Temperature kT in units of J' },
      h: { default: 0, min: -1, max: 1, step: 0.05, label: 'Field in units of J' },
      sweeps: { default: 12, min: 0, max: ROUNDS, step: 1, discrete: true, label: 'Rounds of flips' },
      start: { default: 'random', options: ['random', 'up'], label: 'Starting pattern' },
      seed: seedParam
    },
    derive(s) {
      const rounds = floor(s.sweeps + 1e-9);
      const { m } = isingOf(s);
      const late = m.slice(floor(rounds / 2), rounds + 1);
      return { rounds, m: m[rounds], size: total(late.map(abs)) / late.length, still: abs(s.h) < 0.001 };
    },
    controls: [
      { type: 'play', key: 'sweeps', label: 'Run', duration: 14000 },
      { type: 'slider', key: 'T', label: 'Temperature $kT/J$', digits: 2, hue: 'rose' },
      { type: 'slider', key: 'h', label: 'Field $h/J$', digits: 2, hue: 'iris' },
      { type: 'segmented', key: 'start', label: 'Start', options: [{ value: 'random', label: 'Random' }, { value: 'up', label: 'All up' }], animate: null },
      newSample('New run')
    ],
    readout: [
      { label: 'Rounds', value: s => num(s.rounds, 0) },
      { label: 'Magnetization $m$', value: s => num(s.m), hue: 'cobalt' },
      { label: R`Average $|m|$`, value: s => num(s.size), hue: 'persimmon' }
    ],
    describe: s => `A square lattice of ${SIDE} by ${SIDE} spins that wraps around at the edges. Solid tiles are spins up. A pair of neighbors has energy minus J when they agree and plus J when they differ. At kT = ${num(s.T)} J and field ${num(s.h)} J, after ${s.rounds} rounds of the Metropolis rule from ${s.start === 'up' ? 'an all-up' : 'a random'} start, the magnetization is ${num(s.m)}. The average size of the magnetization over the second half of the run is ${num(s.size)}. An infinite lattice without a field orders below kT = 2.27 J. A small lattice has no sharp transition, and its curve is rounded.`,
    goals: {
      order: { prompt: 'Without a field, bring the average size of the magnetization above 0.9.', check: s => s.still && s.rounds >= 100 && s.size > 0.9, solution: { T: 1.5, h: 0, start: 'up', sweeps: 200 } },
      melt: { prompt: 'Start with all spins up, without a field, and heat until the average size falls below 0.25.', check: s => s.still && s.start === 'up' && s.rounds >= 100 && s.size < 0.25, solution: { T: 4.5, h: 0, start: 'up', sweeps: 300 } },
      flip: { prompt: 'Start with all spins up and turn the lattice over with a field.', check: s => s.start === 'up' && s.h < 0 && s.m < -0.5, solution: { T: 2.2, h: -0.6, start: 'up', sweeps: 300 } },
      edge: { prompt: 'Go to within 0.05 of the critical temperature of the infinite lattice and run 200 rounds. Look at the sizes of the patches.', check: s => s.still && abs(s.T - ISING_TC) < 0.05 && s.rounds >= 200, solution: { T: 2.27, h: 0, sweeps: 250 } }
    },
    build(fig) {
      const [picture, side, foot] = beside(0.54, 0.56);
      const A = plot(fig, { box: picture, x: [0, SIDE], y: [0, SIDE], equal: true, pad: { l: 10, r: 10, t: 10, b: 10 } });
      const B = plot(fig, { box: side, x: [0, ROUNDS], y: [-1.25, 1.25], pad: { l: 10, r: 10, t: 24, b: 6 } });
      const C = plot(fig, { box: foot, x: [0, 5.2], y: () => [-0.2, fig.narrow && isLow(fig.width, fig.height) ? 1.9 : 1.28], pad: { l: 30, r: 12, t: 12, b: 4 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, yAxis: false, numbers: false, step: 100 });
      /* A number under the temperature knob stays away. */
      C.frame({ step: [1, 1], tick: (v, k, s) => (!k && fig.narrow && abs(v - s.T) * C.map(s).sx < 20 ? '' : short(v)), xLabel: 'kT/J' });
      /* Up spins are filled tiles. Down spins stay pale, so the pattern reads without color. */
      A.draw((s, { X, Y }) => {
        const { spin } = isingOf(s);
        const out = [[], []];
        const w = X(1) - X(0);
        for (let y = 0; y < SIDE; y++) {
          for (let x = 0; x < SIDE;) {
            const up = spin[y * SIDE + x] > 0;
            let end = x + 1;
            while (end < SIDE && spin[y * SIDE + end] > 0 === up) end += 1;
            out[up ? 1 : 0].push(`M${X(x).toFixed(1)} ${Y(y + 1).toFixed(1)}h${((end - x) * w).toFixed(1)}v${(w + 0.4).toFixed(1)}h${(-(end - x) * w).toFixed(1)}z`);
            x = end;
          }
        }
        return [{ d: out[0].join(''), hue: 'persimmon', fill: 0.16, stroke: false }, { d: out[1].join(''), hue: 'cobalt', fill: 'solid', stroke: false }];
      }, { quiet: true, key: true });
      B.draw((s, { px }) => ({ d: pathOf(isingOf(s).m.slice(0, s.rounds + 1).map((m, i) => px(i, m))), hue: 'cobalt', stroke: 'hue', width: 2 }));
      B.point(s => [s.rounds, s.m], { hue: 'cobalt', r: 5 });
      B.title('$m$ over the run', { corner: 'nw', hue: 'cobalt' });
      C.curve(T => (T < 0.3 ? 1 : onsager(T)), { stroke: 'muted', width: 2.5, dash: '3 7', domain: [0.01, 5.2] });
      C.segment(s => [s.T, 0], s => [s.T, s.size], { hue: 'persimmon', width: 2, dash: '2 6' });
      C.point(s => [s.T, s.size], { hue: 'persimmon', r: 7.5, key: true });
      C.title(s => { const m = C.map(s); return m.r - m.l < 262 ? 'Average $|m|$' : 'Average $|m|$; dashed: infinite size'; }, { corner: 'ne', hue: 'persimmon' });
      C.knob('T', s => [s.T, 0], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'rose', name: 'Temperature', valueText: s => `kT ${num(s.T)} J, average size ${num(s.size)}` });
    }
  }));

  /* ---------- Mean field: a guess that must agree with itself ---------- */
  const settle = (m, t, h, n) => { const out = [m]; for (let i = 0; i < n; i++) out.push(fieldMap(out[i], t, h)); return out; };
  W.register(Object.assign(stage(380, 402), {
    id: 'stat.mean-field',
    title: 'A guess that must agree with itself',
    tags: ['statistical physics', 'mean field', 'phase transition', 'self-consistency', 'landau-advanced-quantum::ising-mean-field', 'landau-advanced-quantum::mean-field-criticality', 'landau-quantum-statistical::phase-transitions'],
    params: {
      t: { default: 1.3, min: 0.2, max: 2, step: 0.01, label: 'Temperature kT in units of zJ' },
      h: { default: 0, min: -0.5, max: 0.5, step: 0.01, label: 'Field in units of zJ' },
      guess: { default: 0.8, min: -1, max: 1, step: 0.05, label: 'First guess for the magnetization' }
    },
    derive(s) {
      const roots = fieldRoots(s.t, s.h);
      const path = settle(s.guess, s.t, s.h, 600);
      return { roots, count: roots.length, end: path[600], slope: 1 / s.t };
    },
    controls: [
      { type: 'slider', key: 't', label: 'Temperature $kT/zJ$', digits: 2, hue: 'rose' },
      { type: 'slider', key: 'h', label: 'Field $h/zJ$', digits: 2, hue: 'iris' }
    ],
    readout: [
      { label: 'The guess settles at', value: s => R`$m = ${(abs(s.end) < 5e-4 ? 0 : s.end).toFixed(3)}$`, hue: 'cobalt' },
      { label: 'Solutions', value: s => String(s.count) }
    ],
    describe: s => `Mean-field theory of spins with z neighbors and coupling J. Every spin feels the average m of its neighbors, so m must solve m = tanh((m + h)/t) with t = kT/zJ = ${num(s.t)} and field ${num(s.h)}. There ${s.count === 1 ? 'is 1 solution' : `are ${s.count} solutions`}: ${s.roots.map(r => `${num(r.m, 3)} (${r.stable ? 'stable' : 'unstable'})`).join(', ')}. The first guess ${num(s.guess)} settles at ${num(abs(s.end) < 5e-4 ? 0 : s.end, 3)}. Without a field the theory orders below t = 1. It ignores fluctuations, so it overstates the critical temperature.`,
    goals: {
      three: { prompt: 'Cool the system until the curve and the line meet three times.', check: s => s.count === 3, solution: { t: 0.7, h: 0 } },
      critical: { prompt: 'Without a field, find the temperature where the curve just touches the line at the origin.', check: s => abs(s.h) < 0.001 && abs(s.t - 1) < 0.006, solution: { t: 1, h: 0 } },
      strong: { prompt: 'Without a field, reach a magnetization of 0.9.', check: s => abs(s.h) < 0.001 && abs(abs(s.end) - 0.9) < 0.006, solution: s => ({ t: 0.611, h: 0, guess: abs(s.guess) < 0.1 ? 0.8 : s.guess }) },
      single: { prompt: 'Stay at a temperature of 0.8 or below and use the field to leave only one solution.', check: s => s.t <= 0.801 && s.count === 1, solution: { t: 0.8, h: 0.2 } }
    },
    build(fig) {
      const [left, right] = halves(0.54, 0.58, { side: 0.52 });
      const A = plot(fig, { box: left, x: [-1.18, 1.18], y: [-1.18, 1.18], equal: true, pad: { l: 6, r: 6, t: 6, b: 6 } });
      const beside2 = () => !fig.narrow || isLow(fig.width, fig.height);
      const B = plot(fig, { box: right, x: () => [0, fig.narrow && beside2() ? 2.5 : 2.1], y: () => [-1.3, beside2() ? 1.3 : 1.9], pad: { l: 28, r: 12, t: 12, b: 6 } });
      A.frame({ step: 0.5, tick: v => (abs(v) === 1 ? short(v) : ''), xLabel: 'm' });
      B.frame({ step: [0.5, 1], tick: (v, k) => short(v, k ? 0 : 1), xLabel: s => ((fig.narrow && beside2()) || abs(s.h) > 0.001 ? 't' : 'kT/zJ'), yLabel: 'm' });
      A.curve(m => m, { stroke: 'ink', width: 2.25 });
      A.curve((m, s) => fieldMap(m, s.t, s.h), { hue: 'persimmon', width: 3.75, key: true });
      /* The staircase: read the curve, then use the answer as the next guess. */
      A.draw((s, { px }) => {
        const path = settle(s.guess, s.t, s.h, 40);
        const pts = [px(path[0], 0)];
        path.slice(0, 40).forEach((m, i) => pts.push(px(m, path[i + 1]), px(path[i + 1], path[i + 1])));
        return { d: pathOf(pts), hue: 'cobalt', stroke: 'hue', width: 2.25 };
      }, { quiet: true });
      range(3).forEach(i => {
        const root3 = s => s.roots[i];
        A.point(s => (root3(s) ? [root3(s).m, root3(s).m] : [0, 0]), { hue: 'ink', r: 6, open: s => !!root3(s) && !root3(s).stable, show: s => !!root3(s) });
      });
      /* No state sends the curve through the upper left corner. */
      fig.label(s => { const m = A.map(s); return [m.l + 8, m.t - 8]; }, R`\tanh\frac{m + h}{t}`, { hue: 'persimmon', size: 'sm', prefer: 'se', r: 0, pin: true, priority: 5 });
      /* Every solution at every temperature: m = tanh u belongs to the temperature (m + h) / u. */
      const branch = (s, px) => {
        const parts = [];
        let last = null;
        let end = null;
        for (let i = 0; i <= 600; i++) {
          const q = i / 300 - 1;
          const u = 14 * q * abs(q);
          const m = tanh(u);
          const t = abs(u) < 1e-9 ? (abs(s.h) < 1e-9 ? 1 : Infinity) : (m + s.h) / u;
          if (!(t > 0 && t < 2.4)) { last = null; continue; }
          const kind = (1 - m * m) / t <= 1 + 1e-9 ? 0 : 1;
          if (kind !== last) { parts.push([kind, []]); if (last !== null) parts[parts.length - 1][1].push(px(...end)); last = kind; }
          end = [t, m];
          parts[parts.length - 1][1].push(px(t, m));
        }
        return parts;
      };
      B.draw((s, { px }) => {
        const parts = branch(s, px);
        const line = kind => parts.filter(q => q[0] === kind).map(q => pathOf(q[1])).join('');
        const zero = abs(s.h) < 1e-9;
        return [
          { d: line(1) + (zero ? pathOf([px(0, 0), px(1, 0)]) : ''), stroke: 'muted', width: 2.25, dash: '3 7' },
          { d: line(0) + (zero ? pathOf([px(1, 0), px(2.4, 0)]) : ''), hue: 'cobalt', stroke: 'hue', width: 3.5, marks: [].concat(...parts.map(q => q[1])) }
        ];
      });
      B.segment(s => [s.t, -1.1], s => [s.t, 1.1], { hue: 'rose', width: 1.75, dash: '2 6' });
      B.point(s => [s.t, s.end], { hue: 'cobalt', r: 7 });
      B.title('Dashed: unstable', { corner: 'ne' });
      A.knob('guess', s => [s.guess, 0], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'cobalt', name: 'First guess', valueText: s => `guess ${num(s.guess)}, settles at ${num(abs(s.end) < 5e-4 ? 0 : s.end, 3)}` });
      B.knob('t', s => [s.t, -1.1], p => p[0], { axis: 'x', snap: 0.01, step: 0.02, hue: 'rose', name: 'Temperature', valueText: s => `t ${num(s.t)}, ${s.count} ${s.count === 1 ? 'solution' : 'solutions'}` });
    }
  }));

  /* ---------- Speeds in a gas ---------- */
  W.register(Object.assign(stage(400, 402), {
    id: 'stat.speeds',
    title: 'How fast do molecules move?',
    tags: ['statistical physics', 'maxwell distribution', 'gas', 'probability density', 'landau-quantum-statistical::statistical-ensembles', 'landau-advanced-kinetics::collision-invariants'],
    params: {
      T: { default: 1, min: 0.5, max: 4, step: 0.05, label: 'Temperature' },
      M: { default: 1, min: 1, max: 8, step: 0.1, label: 'Mass of a molecule' },
      v: { default: 2.5, min: 0, max: 8, step: 0.02, label: 'Speed to compare with' }
    },
    derive(s) {
      const c = sqrt(s.T / s.M);
      return { c, faster: 1 - speedCdf(s.v, c), top: sqrt(2) * c, mean: sqrt(8 / PI) * c, rms: sqrt(3) * c, energy: 1.5 * s.T };
    },
    controls: [
      { type: 'slider', key: 'T', label: 'Temperature $kT$', digits: 2, hue: 'persimmon' },
      { type: 'slider', key: 'M', label: 'Mass $m$', digits: 1, hue: 'cobalt' }
    ],
    readout: [
      { label: 'Faster than the mark', value: s => (s.faster < 0.0005 ? 'under 0.05%' : percent(s.faster, s.faster < 0.1 ? 2 : 1)), hue: 'persimmon' },
      { label: 'Mean speed', value: s => num(s.mean) },
      { label: 'Mean kinetic energy', value: s => num(s.energy) }
    ],
    describe: s => `The Maxwell density of speeds in a classical gas in three dimensions, for kT = ${num(s.T)} and molecular mass ${num(s.M, 1)} in matching units. The most likely speed is ${num(s.top)}, the mean speed is ${num(s.mean)}, and the root mean square speed is ${num(s.rms)}. The mean kinetic energy is ${num(s.energy)}, three halves of kT, whatever the mass. A share of ${num(100 * s.faster, 2)} percent moves faster than ${num(s.v)}. The lower plot shows the two factors: room for more directions at high speed, and a Boltzmann weight that falls.`,
    goals: {
      double: { prompt: 'Double every typical speed by changing the temperature only.', check: s => abs(s.M - 1) < 0.05 && abs(s.c - 2) < 0.02, solution: { T: 4, M: 1 } },
      same: { prompt: 'Make the molecules four times as heavy, then bring back the dashed curve.', check: s => abs(s.M - 4) < 0.05 && abs(s.c - 1) < 0.015, solution: { M: 4, T: 4 } },
      rare: { prompt: 'Move the mark so that 1% of the molecules are faster.', check: s => abs(s.faster - 0.01) < 0.0008, solution: s => ({ v: 3.3682 * s.c }) },
      median: { prompt: 'Move the mark so that half of the molecules are faster.', check: s => abs(s.faster - 0.5) < 0.012, solution: s => ({ v: 1.5382 * s.c }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.6);
      const X = [0, 8.2];
      const A = plot(fig, { box: topBox, x: X, y: s => { const top = 0.72 * max(1, 1 / s.c); return [-0.13 * top, top]; }, pad: { l: 14, r: 10, t: 14, b: 4 } });
      const B = plot(fig, { box: lowBox, x: X, y: [-0.18, 1.55], pad: { l: 14, r: 10, t: 12, b: 4 } });
      A.frame({ grid: false, yAxis: false, step: 1, tick: v => short(v), xLabel: 'v' });
      B.frame({ grid: false, yAxis: false, step: 1, numbers: false });
      const pdf = (v, s) => speedPdf(v, s.c);
      A.area(pdf, 0, s => [0, s.v], { hue: 'cobalt', fill: 0.16 });
      A.area(pdf, 0, s => [s.v, 8.4], { hue: 'persimmon', fill: 0.5 });
      A.curve(v => speedPdf(v, 1), { stroke: 'muted', width: 2, dash: '3 7' });
      A.curve(pdf, { hue: 'cobalt', width: 3.5, key: true });
      [['top', 'cobalt', 'most likely'], ['mean', 'ink', 'mean']].forEach(([key, hue, text], i) => {
        A.segment(s => [s[key], 0], s => [s[key], pdf(s[key], s)], { hue, width: 2, dash: '2 6' });
        A.label(s => [s[key], pdf(s[key], s)], text, { text: true, size: 'sm', hue, prefer: i ? 'e' : 'n', r: i ? 9 : 6, optional: true });
      });
      A.title('Share of molecules at each speed', { corner: 'ne' });
      const factor = (v, s) => exp(-v * v / (2 * s.c * s.c));
      /* The curve stops below the title. */
      B.curve(v => 0.05 * v * v, { hue: 'iris', width: 3, domain: [0, 4.6] });
      B.curve(factor, { hue: 'rose', width: 3 });
      B.label([4.6, 0.8], R`4\pi v^2 \text{ (room)}`, { hue: 'iris', prefer: 'e', r: 6, optional: true });
      B.label(s => [s.c * 0.6, factor(s.c * 0.6, s)], R`e^{-mv^2/2kT}`, { hue: 'rose', prefer: 'ne', r: 8, optional: true });
      B.title('Two factors, not to one scale', { corner: 'ne' });
      A.knob('v', s => [s.v, 0], p => p[0], { axis: 'x', snap: 0.02, step: 0.04, hue: 'persimmon', name: 'Speed to compare with', valueText: s => `speed ${num(s.v)}, ${num(100 * s.faster, 1)} percent are faster` });
    }
  }));

  /* ---------- An engine and its limit ---------- */
  const LEGS = {
    carnot: ['Heat flows in, gas expands', 'No heat, gas expands and cools', 'Heat flows out, gas shrinks', 'No heat, gas shrinks and warms'],
    stirling: ['Heat flows in, gas expands', 'Fixed volume, gas cools', 'Heat flows out, gas shrinks', 'Fixed volume, gas warms']
  };
  W.register(Object.assign(stage(380, 402), {
    id: 'stat.engine',
    title: 'Work from heat, and its limit',
    tags: ['thermodynamics', 'entropy', 'heat engine', 'efficiency', 'landau-quantum-statistical::thermodynamics-entropy'],
    params: {
      kind: { default: 'carnot', options: ['carnot', 'stirling'], label: 'Cycle' },
      hot: { default: 3, min: 2, max: 5, step: 0.05, label: 'Temperature of the hot bath' },
      cold: { default: 2, min: 1, max: 4.5, step: 0.05, label: 'Temperature of the cold bath' },
      ratio: { default: 2, min: 1.2, max: 4, step: 0.05, label: 'Expansion on the hot leg' },
      clock: { default: 0.5, min: 0, max: 4, step: 0.02, label: 'Place in the cycle' }
    },
    derive(s) {
      const Tc = min(s.cold, s.hot - 0.25);
      const e = engine(s.kind, s.hot, Tc, s.ratio);
      const now = e.at(s.clock);
      return { Tc, e, now, eff: e.efficiency, limit: e.limit, net: e.work, stage: now.stage };
    },
    controls: [
      { type: 'play', key: 'clock', label: 'Run the cycle', duration: 9000 },
      { type: 'segmented', key: 'kind', label: 'Cycle', hideLabel: true, options: [{ value: 'carnot', label: 'Carnot' }, { value: 'stirling', label: 'Stirling' }], animate: null },
      { type: 'slider', key: 'ratio', label: 'Expansion', format: v => `${num(v)}×`, hue: 'ink' }
    ],
    readout: [
      { label: 'Efficiency', value: s => percent(s.eff, 1), hue: 'iris' },
      { label: 'Limit $1 - T_c/T_h$', value: s => percent(s.limit, 1) },
      { label: 'Heat taken in', value: s => num(s.e.taken), hue: 'rose' },
      { label: 'Net work', value: s => num(s.net), hue: 'iris' }
    ],
    describe: s => `A ${s.kind === 'carnot' ? 'Carnot' : 'Stirling'} cycle run slowly with one mole of a monatomic ideal gas, in units where the gas constant R is 1. The baths are at ${num(s.hot)} and ${num(s.Tc)}. ${s.kind === 'stirling' ? 'It has no regenerator, so the hot bath also pays for warming the gas at fixed volume. ' : ''}One cycle takes in ${num(s.e.taken)} of heat and gives ${num(s.net)} of work, an efficiency of ${num(100 * s.eff, 1)} percent. No engine between these baths can pass ${num(100 * s.limit, 1)} percent. Now, on leg ${s.stage + 1}, the gas has taken in ${num(s.now.heatIn)}, done ${num(s.now.workOut)} of work, and changed its energy by ${num(s.now.energy)}.`,
    goals: {
      half: { prompt: 'Turn at least half of the heat into work.', check: s => s.eff >= 0.4999, solution: { kind: 'carnot', hot: 4, cold: 1.8 } },
      'more-work': { prompt: 'With a Carnot cycle between 3 and 2, double the work per cycle. What happens to the efficiency?', check: s => s.kind === 'carnot' && abs(s.hot - 3) < 0.03 && abs(s.Tc - 2) < 0.03 && s.net > 1.37, solution: { kind: 'carnot', hot: 3, cold: 2, ratio: 4 } },
      'close-stirling': { prompt: 'Bring a Stirling cycle without a regenerator to at least 80% of the limit.', check: s => s.kind === 'stirling' && s.eff >= 0.8 * s.limit, solution: { kind: 'stirling', hot: 3, cold: 2.6, ratio: 4 } },
      loop: { prompt: 'Run one full cycle, back to the start.', check: s => s.clock > 3.99, solution: { clock: 4 } }
    },
    build(fig) {
      const [left, right] = halves(0.5, 0.52);
      const wide = s => max(...s.e.corners.map(c => c[0]));
      const A = plot(fig, { box: left, x: s => [0, 1.12 * wide(s)], y: s => [0, 1.16 * s.hot], pad: { l: 28, r: 12, t: 12, b: 24 } });
      const low = s => 1.5 * log(s.e.corners[s.kind === 'carnot' ? 0 : 3][1] / s.Tc);
      const across = s => (s.kind === 'carnot' ? log(s.ratio) : log(s.ratio) + 1.5 * log(s.hot / s.Tc));
      const B = plot(fig, { box: right, x: s => [-0.16 * across(s), 1.16 * across(s)], y: [0.4, 6.9], pad: { l: 28, r: 12, t: 10, b: 6 } });
      A.frame({ grid: false, numbers: false, step: [1e6, 1e6], xLabel: 'V', yLabel: 'P' });
      B.frame({ grid: false, numbers: false, step: [1e6, 1e6], xAxis: false, yAxis: false });
      B.title(() => (fig.width < 260 ? '$T$ against $S$' : 'Temperature against entropy'), { corner: 'nw' });
      const legs = (s, map) => range(4).map(i => range(25).map(k => map(s.e.leg(i, k / 24))));
      const hues = s => (s.kind === 'carnot' ? ['rose', 'muted', 'teal', 'muted'] : ['rose', 'teal', 'teal', 'rose']);
      const flat = q => [q.V, q.P];
      const shifted = s => q => [q.S - low(s), q.T];
      [[A, () => flat], [B, shifted]].forEach(([P, way]) => {
        P.draw((s, { px }) => ({ d: pathOf(legs(s, way(s)).flat().map(p => px(...p)), true), hue: 'iris', fill: 0.18, stroke: false }), { layer: 'fill', quiet: true });
        P.draw((s, { px }) => legs(s, way(s)).map((list, i) => { const pts = list.map(p => px(...p)); return { d: pathOf(pts), hue: hues(s)[i], stroke: hues(s)[i] === 'muted' ? 'ink' : 'hue', width: i === s.stage ? 5.5 : 3, marks: pts }; }), { key: P === A });
        P.point(s => way(s)(s.now), { hue: 'ink', r: 7 });
      });
      A.label(s => { const q = s.e.leg(0, 0.5); return [q.V, q.P]; }, 'T_h', { hue: 'rose', prefer: 'ne', r: 7, optional: true });
      A.label(s => { const q = s.e.leg(2, 0.5); return [q.V, q.P]; }, 'T_c', { hue: 'teal', prefer: 'sw', r: 7, optional: true });
      A.title(s => LEGS[s.kind][s.stage], { corner: 'ne' });
      B.label(s => [across(s) * (s.kind === 'carnot' ? 0.5 : 0.62), (s.hot + s.Tc) / 2], 'net work', { text: true, size: 'sm', hue: 'iris', prefer: 'c', priority: 0, show: s => (s.hot - s.Tc) * B.map(s).sy > 34 });
      const reach = s => (s.kind === 'carnot' ? [0.2, 0.8] : [1 - 0.5 * log(s.ratio) / across(s), 0.5 * log(s.ratio) / across(s)]);
      B.knob('hot', s => [across(s) * reach(s)[0], s.hot], p => p[1], { axis: 'y', snap: 0.05, step: 0.05, hue: 'rose', name: 'Temperature of the hot bath', valueText: s => `${num(s.hot)}, limit ${num(100 * s.limit, 0)} percent` });
      B.knob('cold', s => [across(s) * reach(s)[1], s.Tc], p => p[1], { axis: 'y', snap: 0.05, step: 0.05, hue: 'teal', name: 'Temperature of the cold bath', valueText: s => `${num(s.Tc)}, limit ${num(100 * s.limit, 0)} percent` });
    }
  }));

  /* ---------- A gas forgets its start ---------- */
  const FRAMES = 80;
  /* The excess of H at evenly spaced times, for one run. */
  const gasTrace = remember((start, seed) => { const run = gasRun(start, seed); return range(FRAMES + 1).map(i => excessH(speedShares(gasAt(run, GAS.end * i / FRAMES)))); }, 6);
  const rises = (list, i) => i > FRAMES / 2 && i > 0 && list[i] - list[i - 1] > 0.01;
  W.register(Object.assign(stage(300, 402), {
    id: 'stat.gas-relax',
    title: 'Collisions erase the start',
    tags: ['kinetic theory', 'boltzmann equation', 'h-theorem', 'equilibrium', 'landau-advanced-kinetics::h-theorem-equilibrium', 'landau-advanced-kinetics::collision-invariants', 'landau-continuum-kinetics::kinetic-relaxation'],
    params: {
      start: { default: 'one', options: ['one', 'two'], label: 'Starting speeds' },
      t: { default: 0, min: 0, max: GAS.end, step: 0.025, label: 'Time' },
      seed: seedParam
    },
    derive(s) {
      const run = gasRun(s.start, s.seed);
      const now = gasAt(run, s.t);
      const shares = speedShares(now);
      return { shares, excess: excessH(shares), hits: run.hits.filter(t => t <= s.t).length, energy: total(now.map(q => q[2] * q[2] + q[3] * q[3])) / now.length, uphill: rises(gasTrace(s.start, s.seed), round(s.t / GAS.end * FRAMES)) };
    },
    controls: [
      { type: 'play', key: 't', label: 'Let them collide', duration: 16000 },
      { type: 'segmented', key: 'start', label: 'Start', options: [{ value: 'one', label: 'One speed' }, { value: 'two', label: 'Fast and slow' }], animate: null },
      newSample('New gas')
    ],
    readout: [
      { label: 'Collisions', value: s => num(s.hits, 0) },
      { label: 'Mean square speed', value: s => num(s.energy) },
      { label: 'Excess of $H$', value: s => num(s.excess), hue: 'iris' }
    ],
    describe: s => `${GAS.count} hard discs of equal mass collide in a flat box with perfect bounces. They started with ${s.start === 'one' ? 'one common speed' : 'half of them fast and half slow'}. At time ${num(s.t)}, after ${s.hits} collisions, the mean square speed is still ${num(s.energy)}, while the speeds have ${s.excess < 0.15 ? 'spread close to' : 'not yet reached'} the equilibrium curve. The excess of H over its equilibrium value is ${num(s.excess)}, from the sorted speeds. For a very large dilute gas H only falls. In a sample this small it also jitters.`,
    goals: {
      relax: { prompt: R`Let the discs collide until the excess of $H$ is below 0.15.`, check: s => s.excess < 0.15, solution: s => { const i = gasTrace(s.start, s.seed).findIndex(v => v < 0.12); return i > 0 ? { t: GAS.end * i / FRAMES } : { seed: 1, start: 'one', t: GAS.end }; } },
      half: { prompt: 'Stop when the discs have made between 110 and 130 collisions, about two for each disc.', check: s => s.hits >= 110 && s.hits <= 130, solution: s => ({ t: gasRun(s.start, s.seed).hits.slice().sort((a, b) => a - b)[119] + 1e-6 }) },
      uphill: { prompt: R`In the second half of the run, find a moment when $H$ has just risen.`, check: s => s.uphill, solution: s => { const find = (a, b) => gasTrace(a, b).findIndex((v, i, list) => rises(list, i)); const i = find(s.start, s.seed); return i > 0 ? { t: GAS.end * i / FRAMES } : { start: 'one', seed: 1, t: GAS.end * find('one', 1) / FRAMES }; } }
    },
    build(fig) {
      const [picture, speeds, trace] = three(0.6, 0.52, { side: 0.56 });
      const A = plot(fig, { box: picture, x: [0, GAS.wide], y: [0, GAS.tall], equal: true, pad: { l: 8, r: 8, t: 8, b: 8 } });
      const B = plot(fig, { box: speeds, x: [0, 2.4], y: [-0.03, 0.62], pad: { l: 10, r: 10, t: 30, b: 4 } });
      const C = plot(fig, { box: trace, x: [0, GAS.end], y: [-0.2, 1.75], pad: { l: 12, r: 12, t: 30, b: 4 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      A.polygon([[0, 0], [GAS.wide, 0], [GAS.wide, GAS.tall], [0, GAS.tall]], { fill: false, stroke: 'ink', width: 2.25 });
      B.frame({ grid: false, yAxis: false, numbers: false, step: 1, xLabel: 'v' });
      C.frame({ grid: false, yAxis: false, numbers: false, step: 1, xLabel: 't' });
      /* Short tails show the velocities. Fast discs are persimmon, slow ones cobalt. */
      A.draw((s, { px, m }) => {
        const now = gasAt(gasRun(s.start, s.seed), s.t);
        const groups = [[], []];
        const tails = [[], []];
        now.forEach(([x, y, u, v]) => {
          const k = hypot(u, v) > 1 ? 1 : 0;
          const a = px(x, y);
          const b = px(x - 0.045 * u, y - 0.045 * v);
          groups[k].push(a);
          tails[k].push(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
        });
        const hue = ['cobalt', 'persimmon'];
        return tails.map((d, i) => ({ d: d.join(''), hue: hue[i], stroke: 'hue', width: 2, opacity: 0.45 })).concat(groups.map((list, i) => (list.length ? { d: specks(list), hue: hue[i], stroke: 'hue', width: max(5, 2 * GAS.r * m.sx) } : null)));
      }, { quiet: true });
      B.bars(s => s.shares.map((p, i) => ({ x: (i + 0.5) * SPEED_STEP, width: SPEED_STEP, y: min(p, 0.6), hue: (i + 0.5) * SPEED_STEP > 1 ? 'persimmon' : 'cobalt' })), { fill: 0.45, gap: 1, round: 1 });
      B.draw((s, { px }) => { const pts = SPEED_REST.map((p, i) => px((i + 0.5) * SPEED_STEP, p)); return { d: pathOf(pts), stroke: 'ink', width: 2.25, dash: '3 6', marks: pts }; });
      B.title('Speeds', { corner: 'nw' });
      C.draw((s, { px }) => {
        const list = gasTrace(s.start, s.seed).map((v, i) => [GAS.end * i / FRAMES, v]);
        const done = list.filter(q => q[0] <= s.t + 1e-9).map(q => px(...q));
        return [done.length > 1 ? { d: pathOf(done), hue: 'iris', stroke: 'hue', width: 3, marks: done } : null];
      }, { key: true });
      C.point(s => [s.t, s.excess], { hue: 'iris', r: 6 });
      C.title('Excess of $H$', { corner: 'nw', hue: 'iris' });
    }
  }));

  /* ---------- A velocity that forgets ---------- */
  const SPAN = 20;
  const TRACKS = 7;
  W.register(Object.assign(stage(420, 402), {
    id: 'stat.relaxation',
    title: 'How long does a push last?',
    tags: ['kinetic theory', 'relaxation', 'fluctuations', 'diffusion', 'landau-advanced-kinetics::fluctuation-response', 'landau-advanced-kinetics::relaxation-and-transport', 'landau-continuum-kinetics::diffusion-from-kinetics'],
    params: {
      tau: { default: 3, min: 0.5, max: 6, step: 0.1, label: 'Relaxation time' },
      spread: { default: 1, min: 0, max: 3, step: 0.1, label: 'Thermal velocity spread' },
      t: { default: 1.5, min: 0, max: SPAN, step: 0.1, label: 'Time since the push' },
      seed: seedParam
    },
    derive(s) {
      const left = exp(-s.t / s.tau);
      const var0 = s.spread * s.spread;
      return { left, mean: 6 * left, band: s.spread * sqrt(1 - left * left), D: var0 * s.tau, part: var0 * s.tau * (1 - left) };
    },
    controls: [
      { type: 'slider', key: 'tau', label: R`Relaxation time $\tau$`, digits: 1, hue: 'cobalt' },
      { type: 'slider', key: 'spread', label: R`Thermal spread $\sigma_v$`, digits: 1, hue: 'persimmon' },
      newSample('New particles')
    ],
    readout: [
      { label: 'Time $t$', value: s => num(s.t, 1) },
      { label: 'Push left', value: s => percent(s.left, 1), hue: 'cobalt' },
      { label: R`$D = \sigma_v^2 \tau$`, value: s => num(s.D), hue: 'persimmon' },
      { label: 'Area so far', value: s => num(s.part) }
    ],
    describe: s => `${TRACKS} particles get the same push at time 0, to velocity 6, and then feel friction and random kicks. The mean velocity falls like e to the minus t over tau with tau = ${num(s.tau, 1)}. After time ${num(s.t, 1)}, ${num(100 * s.left, 1)} percent of the push is left, and the velocities spread by ${num(s.band)} around the mean. At rest the thermal spread is ${num(s.spread, 1)}. For a particle in equilibrium, the same decay governs how its velocity correlates with its own earlier value. The full area under that correlation is the diffusion constant ${num(s.D)}, and the area up to the mark is ${num(s.part)}.`,
    goals: {
      efold: { prompt: R`Move the mark to one relaxation time. How much of the push is left?`, check: s => abs(s.t / s.tau - 1) < 0.02, solution: s => ({ t: s.tau }) },
      eighth: { prompt: 'Set the relaxation time to 4 and find the time when only an eighth of the push is left.', check: s => abs(s.tau - 4) < 0.03 && abs(s.left - 0.125) < 0.004, solution: { tau: 4, t: 4 * log(8) } },
      diffusion: { prompt: R`Reach a diffusion constant of 18 with a thermal spread of 3.`, check: s => abs(s.spread - 3) < 0.03 && abs(s.D - 18) < 0.3, solution: { spread: 3, tau: 2 } },
      area: { prompt: 'Collect at least 95% of the area under the correlation curve.', check: s => s.D > 0.05 && s.part >= 0.95 * s.D, solution: s => ({ spread: max(1, s.spread), t: min(SPAN, 3.2 * s.tau) }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.58);
      const X = [0, SPAN + 0.6];
      const A = plot(fig, { box: topBox, x: X, y: s => [-1.6 - 2.3 * s.spread, 6.6 + 1.1 * s.spread], pad: { l: 14, r: 10, t: 8, b: 6 } });
      const top = s => max(1, s.spread * s.spread);
      const B = plot(fig, { box: lowBox, x: X, y: s => [-0.2 * top(s), 1.3 * top(s)], pad: { l: 14, r: 10, t: 12, b: 4 } });
      A.frame({ grid: false, yAxis: true, numbers: false, step: [5, 100], yLabel: 'v' });
      B.frame({ grid: false, yAxis: false, step: 5, tick: v => short(v), xLabel: 't' });
      const mean = (t, s) => 6 * exp(-t / s.tau);
      const band = (t, s) => s.spread * sqrt(max(0, 1 - exp(-2 * t / s.tau)));
      A.area((t, s) => (t < 0 ? NaN : mean(t, s) + band(t, s)), (t, s) => mean(max(0, t), s) - band(max(0, t), s), [0, SPAN], { hue: 'cobalt', fill: 0.13 });
      A.draw((s, { px }) => forgetful(s.seed, TRACKS, 6, s.spread * s.spread, s.tau, SPAN).map(row => ({ d: pathOf(row.map((v, i) => px(i * SPAN / STEPS, v))), stroke: 'muted', width: 1.25, opacity: 0.75 })), { quiet: true });
      A.curve(mean, { hue: 'cobalt', width: 4, domain: [0, SPAN], key: true });
      A.point(s => [s.t, s.mean], { hue: 'cobalt', r: 7 });
      A.segment(s => [s.t, 0], s => [s.t, s.mean], { hue: 'cobalt', width: 2, dash: '2 6' });
      A.title(() => (fig.width < 300 ? 'Velocities' : R`Velocities; band: mean $\pm$ one spread`), { corner: 'ne', hue: 'cobalt' });
      const memory = (t, s) => (t < 0 ? NaN : s.spread * s.spread * exp(-t / s.tau));
      B.area(memory, 0, s => [0, s.t], { hue: 'persimmon', fill: 0.42 });
      B.curve(memory, { hue: 'persimmon', width: 3.5, domain: [0, SPAN] });
      B.title(R`Velocity correlation $\sigma_v^2 e^{-t/\tau}$`, { corner: 'ne', hue: 'persimmon' });
      B.point(s => [s.t, memory(s.t, s)], { hue: 'persimmon', r: 5.5 });
      A.knob('t', s => [s.t, 0], p => p[0], { axis: 'x', snap: 0.1, step: 0.2, hue: 'ink', name: 'Time since the push', valueText: s => `time ${num(s.t, 1)}, ${num(100 * s.left, 0)} percent left` });
    }
  }));

  /* ---------- Landau free energy and its phase diagram ---------- */
  /* Equilibrium value of the cubic m^3 + 2 (T - 5) m = h on the side of the field. */
  const restingM = (T, h) => {
    const p = 2 * (T - 5);
    const q = abs(h);
    let m = sqrt(max(0, -p)) + cbrt(q);
    for (let i = 0; i < 40 && m > 0; i++) { const d = 3 * m * m + p; if (d <= 1e-9) break; const next = m - (m * m * m + p * m - q) / d; if (abs(next - m) < 1e-9) { m = next; break; } m = next; }
    return (h < 0 ? -1 : 1) * m;
  };
  W.register(Object.assign(stage(430, 402), {
    id: 'stat.phase-diagram',
    title: 'Which valley is deepest?',
    tags: ['statistical physics', 'landau theory', 'phase transition', 'free energy', 'landau-quantum-statistical::phase-transitions', 'landau-advanced-quantum::mean-field-criticality'],
    params: {
      kind: { default: 'field', options: ['field', 'six'], label: 'Free energy' },
      T: { default: 6.4, min: 2, max: 8, step: 0.05, label: 'Temperature' },
      h: { default: 0.6, min: -4, max: 4, step: 0.1, label: 'Field' }
    },
    derive(s) {
      const h = s.kind === 'field' ? s.h : 0;
      const wells = minima(s.kind, s.T, h);
      const low = wells.filter(q => q.lowest);
      return { field: h, wells, low, count: wells.length, tied: low.length, m: low[low.length - 1].m };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Free energy', hideLabel: true, options: [{ value: 'field', label: 'With a field' }, { value: 'six', label: 'With a jump' }], animate: null },
      { type: 'slider', key: 'T', label: 'Temperature $T$', digits: 2, hue: 'rose' }
    ],
    readout: [
      { label: 'Equilibrium $m$', value: s => (s.tied === 3 ? R`$0, \pm ${abs(s.m).toFixed(2)}$` : s.tied === 2 ? R`$\pm ${abs(s.m).toFixed(2)}$` : num(s.m)), hue: 'cobalt' },
      { label: 'Valleys', value: s => String(s.count) },
      { label: 'Field $h$', value: s => num(s.h, 1), hue: 'iris', show: s => s.kind === 'field' }
    ],
    describe: s => `A Landau free energy, ${s.kind === 'field' ? `(T - 5) m squared + m to the fourth over 4 - h m, at temperature ${num(s.T)} and field ${num(s.field, 1)}` : `(T - 4) m squared - m to the fourth + m to the sixth over 6, at temperature ${num(s.T)}`}. It has ${s.count} ${s.count === 1 ? 'minimum' : 'minima'}, at m = ${s.wells.map(q => num(q.m)).join(', ')}. The lowest ${s.tied === 1 ? `one, at ${num(s.m)}, is` : `${s.tied}, which tie, are`} the equilibrium state. ${s.kind === 'field' ? 'The line at zero field below T = 5 is a first-order line. It ends in the critical point at T = 5.' : 'At T = 5.5 the minimum at 0 ties with two others, and the equilibrium value jumps: a first-order transition.'} This is a model near a transition, in arbitrary units.`,
    goals: {
      valleys: { prompt: R`Without a field, cool until the two deepest valleys lie at $m = \pm 2$.`, check: s => s.kind === 'field' && s.tied === 2 && abs(abs(s.m) - 2) < 0.03, solution: { kind: 'field', T: 3, h: 0 } },
      critical: { prompt: 'Go to the critical point, where one flat valley is about to split.', check: s => s.kind === 'field' && abs(s.h) < 0.02 && abs(s.T - 5) < 0.03, solution: { kind: 'field', T: 5, h: 0 } },
      alone: { prompt: 'At a temperature of 4 or below, use the field to remove one of the two valleys.', check: s => s.kind === 'field' && s.T <= 4.001 && s.count === 1, solution: { kind: 'field', T: 4, h: 2 } },
      tie: { prompt: 'Choose the free energy with a jump. Find the temperature where three valleys are equally deep.', check: s => s.kind === 'six' && abs(s.T - 5.5) < 0.012, solution: { kind: 'six', T: 5.5 } }
    },
    build(fig) {
      const [upper, under] = stacked(0.54);
      const [left, right] = halves(0.5, 0.54, { side: 0.5 });
      const topBox = (w, h, narrow) => (narrow ? left(w, h, narrow) : upper(w, h));
      const lowBox = (w, h, narrow) => (narrow ? right(w, h, narrow) : under(w, h));
      const inField = s => s.kind === 'field';
      const inSix = s => s.kind === 'six';
      const A = plot(fig, { box: topBox, x: () => (fig.narrow && isLow(fig.width, fig.height) ? [-5, 5] : [-4.2, 4.2]), y: [-8.5, 9], pad: { l: 8, r: 8, t: 10, b: 6 } });
      const B = plot(fig, { box: lowBox, x: [1.9, 8.1], y: [-4.4, 4.4], pad: { l: 30, r: 12, t: 8, b: 24 } });
      const C = plot(fig, { box: lowBox, x: [1.9, 8.1], y: [-3.3, 3.2], pad: { l: 30, r: 12, t: 8, b: 6 } });
      const f = (m, s) => LANDAU[s.kind].f(m, s.T, s.field);
      A.frame({ grid: false, step: [1, 100], tick: v => short(v), xLabel: 'm', yLabel: 'f' });
      A.curve(f, { hue: 'cobalt', width: 3.75, key: true });
      range(3).forEach(i => {
        const q = s => s.wells[i];
        A.point(s => (q(s) ? [q(s).m, q(s).f] : [0, 0]), { hue: 'cobalt', r: 8, open: s => !!q(s) && !q(s).lowest, show: s => !!q(s) });
      });
      A.title('Free energy', { corner: 'sw', hue: 'cobalt', inset: 6 });
      B.heat((T, h, s) => (!inField(s) || T < 2 || T > 8 || h < -4.2 || h > 4.2 ? NaN : restingM(T, h)), { hue: 'cobalt', hueBelow: 'persimmon', range: [-3.4, 3.4], opacity: 0.6, frame: false });
      B.frame({ grid: false, xAxis: false, yAxis: false, show: inField });
      B.segment([2, 0], [5, 0], { stroke: 'ink', width: 4.5, show: inField });
      B.point([5, 0], { hue: 'ink', r: 6.5, show: inField });
      B.label([5, 0], 'critical point', { text: true, size: 'sm', prefer: 'e', r: 12, optional: true, show: inField });
      B.label([3.6, 2.9], 'm > 0', { prefer: 'c', optional: true, halo: true, show: inField });
      B.label([3.6, -2.9], 'm < 0', { prefer: 'c', optional: true, halo: true, show: inField });
      edgeNumbers(fig, B, { x: [3, 4, 5, 6, 7].map(v => [v, String(v)]), y: [[-2, '−2'], [0, '0'], [2, '2']], inset: 26, show: inField });
      B.label(s => [B.map(s).x[1], B.map(s).y[0]], 'T', { prefer: 'nw', r: 6, pin: true, show: inField });
      B.label(s => [B.map(s).x[0], B.map(s).y[1]], 'h', { prefer: 'se', r: 8, pin: true, show: inField });
      C.frame({ grid: false, yAxis: false, step: [1, 100], tick: v => short(v), xLabel: 'T', show: inSix });
      const outer = T => (T <= 6 ? sqrt(2 + sqrt(max(0, 4 - 2 * (T - 4)))) : NaN);
      const inner = T => (T >= 4 && T <= 6 ? sqrt(max(0, 2 - sqrt(max(0, 4 - 2 * (T - 4))))) : NaN);
      [1, -1].forEach(k => {
        C.curve(T => k * outer(T), { hue: 'cobalt', width: 4, domain: [2, 5.5], show: inSix });
        C.curve(T => k * outer(T), { stroke: 'muted', width: 2, dash: '3 7', domain: [5.5, 6], show: inSix });
        C.curve(T => k * inner(T), { stroke: 'muted', width: 2, dash: '3 7', domain: [4, 6], show: inSix });
      });
      C.segment([5.5, 0], [8, 0], { hue: 'cobalt', width: 4, show: inSix });
      C.segment([5.5, -sqrt(3)], [5.5, sqrt(3)], { hue: 'cobalt', width: 1.75, dash: '2 6', show: inSix });
      range(3).forEach(i => C.point(s => (s.low[i] ? [s.T, s.low[i].m] : [s.T, 0]), { hue: 'cobalt', r: 6.5, show: s => inSix(s) && !!s.low[i] }));
      C.title('Equilibrium $m$ against $T$', { corner: 'ne', hue: 'cobalt', show: inSix });
      B.knob(null, s => [s.T, s.h], null, { hue: 'rose', step: [0.05, 0.1], show: inField, name: 'Temperature and field', valueText: s => `T ${num(s.T)}, field ${num(s.h, 1)}, m ${num(s.m)}`, to: ([x, y]) => ({ T: clamp(round(x / 0.05) * 0.05, 2, 8), h: clamp(round(y / 0.1) * 0.1, -4, 4) }) });
      C.knob('T', s => [s.T, -2.8], p => p[0], { axis: 'x', snap: 0.05, step: 0.05, hue: 'rose', show: inSix, name: 'Temperature', valueText: s => `T ${num(s.T)}, m ${num(s.m)}` });
    }
  }));
})(typeof window !== 'undefined' ? window : globalThis);
