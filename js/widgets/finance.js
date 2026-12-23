/* 2D widgets for the two quantitative finance courses: see docs/widget-sdk.md.
   FinanceMath holds the pure functions. Every figure is a model with made-up numbers, and each description says so.
   Random pictures come from a seeded generator, so a seed always gives the same picture. */
(function (root) {
  'use strict';

  const { PI, abs, cos, exp, log, log10, sqrt, floor, ceil, round, pow, max, min, imul, hypot } = Math;
  const TAU = 2 * PI;
  const clamp = (v, lo, hi) => min(hi, max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = n => Array.from({ length: n }, (_, i) => i);
  const total = list => { let sum = 0; for (let i = 0; i < list.length; i++) sum += list[i]; return sum; };
  const mean = list => total(list) / list.length;
  /* The nearest multiple of a step, free of rounding dust. */
  const tidy = (v, step) => Number((round(v / step) * step).toFixed(6));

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
  /* The normal law: density, share below x, and the point with a given share below it. */
  const normalPdf = x => exp(-x * x / 2) / sqrt(TAU);
  function normalCdf(x) {
    const z = abs(x) / Math.SQRT2;
    let tail;                              /* the share beyond |x| on one side */
    if (z > 26) tail = 0;
    else if (z < 2.2) {
      let term = z;
      let sum = z;
      for (let n = 1; n < 80; n++) { term *= -z * z / n; sum += term / (2 * n + 1); }
      tail = 0.5 - sum / sqrt(PI);
    } else {
      let rest = 0;
      for (let k = 60; k > 0; k--) rest = k / 2 / (z + rest);
      tail = exp(-z * z) / sqrt(PI) / (z + rest) / 2;
    }
    return x < 0 ? tail : 1 - tail;
  }
  const normalInv = remember(p => (p <= 0 ? -Infinity : p >= 1 ? Infinity : p > 0.5 ? -bisect(x => normalCdf(x) - (1 - p), -40, 0) : bisect(x => normalCdf(x) - p, -40, 0)), 60);
  /* A list moved and scaled to mean 0 and mean square 1. */
  function standard(list) {
    const m = mean(list);
    const s = sqrt(mean(list.map(v => (v - m) * (v - m)))) || 1;
    return list.map(v => (v - m) / s);
  }

  /* ---------- Options ---------- */
  const payoff = (kind, S, K) => (kind === 'put' ? max(K - S, 0) : max(S - K, 0));
  /* Black-Scholes values for one European option without dividends. theta is the change of value per year as time passes. */
  function blackScholes(kind, S, K, tau, vol, r) {
    const put = kind === 'put';
    const bond = K * exp(-r * tau);
    const spread = vol * sqrt(tau);
    if (!(spread > 1e-9) || !(S > 0)) {
      const inside = put ? S < bond : S > bond;
      const at = abs(S - bond) < 1e-9 ? 0.5 : inside ? 1 : 0;
      return { price: put ? max(bond - S, 0) : max(S - bond, 0), delta: put ? -at : at, gamma: 0, theta: inside ? (put ? r * bond : -r * bond) : 0, d1: S > bond ? 40 : -40, d2: S > bond ? 40 : -40 };
    }
    const d1 = (log(S / K) + (r + vol * vol / 2) * tau) / spread;
    const d2 = d1 - spread;
    const side = put ? -1 : 1;
    const bell = normalPdf(d1);
    return {
      price: side * (S * normalCdf(side * d1) - bond * normalCdf(side * d2)),
      delta: side * normalCdf(side * d1), gamma: bell / (S * spread),
      theta: -S * bell * vol / (2 * sqrt(tau)) - side * r * bond * normalCdf(side * d2), d1, d2
    };
  }
  /* A recombining tree. up, down, and growth are factors for one step. value[i][j] belongs to step i after j rises, and
     hold[i][j] is the portfolio { shares, bond } that copies the option over the next step. */
  function tree(kind, S, K, up, down, growth, steps) {
    const q = (growth - down) / (up - down);
    const price = range(steps + 1).map(i => range(i + 1).map(j => S * pow(up, j) * pow(down, i - j)));
    const value = [];
    const hold = [];
    value[steps] = price[steps].map(s => payoff(kind, s, K));
    for (let i = steps - 1; i >= 0; i--) {
      value[i] = [];
      hold[i] = [];
      for (let j = 0; j <= i; j++) {
        const [low, high] = [value[i + 1][j], value[i + 1][j + 1]];
        value[i][j] = (q * high + (1 - q) * low) / growth;
        hold[i][j] = { shares: (high - low) / ((up - down) * price[i][j]), bond: (up * low - down * high) / ((up - down) * growth) };
      }
    }
    return { q, price, value, hold };
  }
  /* The tree whose steps match the volatility of a continuous model. */
  function treePrice(kind, S, K, tau, vol, r, steps) {
    const h = tau / steps;
    const up = exp(vol * sqrt(h));
    return tree(kind, S, K, up, 1 / up, exp(r * h), steps).value[0][0];
  }
  /* Two payoffs at the end: `chance` weights the rise. */
  function expected(kind, S, K, up, down, steps, chance) {
    let sum = 0;
    let ways = 1;
    for (let j = 0; j <= steps; j++) {
      sum += ways * pow(chance, j) * pow(1 - chance, steps - j) * payoff(kind, S * pow(up, j) * pow(down, steps - j), K);
      ways = ways * (steps - j) / (j + 1);
    }
    return sum;
  }

  /* ---------- Paths ---------- */
  /* Running sums of independent normal steps, scaled so that the sum after time 1 has variance 1. One row per path. */
  const brownian = remember((seed, count, steps) => range(count).map(k => {
    const next = rng(seed, 200 + k);
    const row = new Float64Array(steps + 1);
    const h = 1 / sqrt(steps);
    for (let i = 1; i <= steps; i++) row[i] = row[i - 1] + h * gauss(next);
    return row;
  }), 8);
  const LEVELS = 12;
  /* The place after a share t of the way, for a random path or for a smooth curve that has a slope everywhere. */
  const wander = remember((kind, seed) => {
    const n = pow(2, LEVELS);
    if (kind === 'smooth') { const row = new Float64Array(n + 1); for (let i = 0; i <= n; i++) { const t = i / n; row[i] = 0.9 * Math.sin(5.2 * t) + 0.45 * Math.sin(11 * t); } return row; }
    return brownian(seed, 1, n)[0];
  });
  /* Sums over 2^level equal steps: the sizes of the steps, their squares, and the running sum of squares. */
  function variation(path, level) {
    const jump = (path.length - 1) / pow(2, level);
    let size = 0;
    const squares = [0];
    for (let i = jump; i < path.length; i += jump) { const d = path[i] - path[i - jump]; size += abs(d); squares.push(squares[squares.length - 1] + d * d); }
    return { size, square: squares[squares.length - 1], squares };
  }

  /* ---------- Simulation ---------- */
  /* A payoff g(Z) of one standard normal number. `aid` is the discounted final share price, whose mean is known. */
  const SIM = { S: 100, K: 100, r: 0.05, vol: 0.2, T: 1 };
  const simShare = z => SIM.S * exp(-SIM.vol * SIM.vol * SIM.T / 2 + SIM.vol * sqrt(SIM.T) * z);
  const SIMS = {
    call: { g: z => max(simShare(z) - SIM.K * exp(-SIM.r * SIM.T), 0), kink: (log(SIM.K * exp(-SIM.r * SIM.T) / SIM.S) + SIM.vol * SIM.vol * SIM.T / 2) / (SIM.vol * sqrt(SIM.T)) },
    square: { g: z => z * z, kink: 0 }
  };
  /* Exact mean and spread of one draw, the correlation of g(Z) with g(-Z), and its correlation with the share price. */
  const simFacts = remember(kind => {
    const { g, kink } = SIMS[kind];
    const cuts = [-9, -abs(kink), abs(kink), 9].filter((v, i, all) => i === 0 || v > all[i - 1] + 1e-9);
    const over = f => cuts.slice(1).reduce((sum, b, i) => sum + simpson(z => f(z) * normalPdf(z), cuts[i], b, 1600), 0);
    const exact = over(g);
    const variance = over(z => pow(g(z) - exact, 2));
    const pair = over(z => (g(z) - exact) * (g(-z) - exact)) / variance;
    const aidVar = over(z => pow(simShare(z) - SIM.S, 2));
    const joint = over(z => (g(z) - exact) * (simShare(z) - SIM.S));
    return { exact, sd: sqrt(variance), pair, aid: joint / sqrt(variance * aidVar), slope: joint / aidVar };
  });
  /* The standard error after n evaluations is sd * factor / sqrt(n). */
  const simFactor = (kind, method) => { const f = simFacts(kind); return method === 'antithetic' ? sqrt(1 + f.pair) : method === 'control' ? sqrt(max(0, 1 - f.aid * f.aid)) : 1; };
  const DRAWS = 10000;
  /* Running averages of one simulation: entry i is the estimate after 2(i + 1) evaluations. */
  const simRun = remember((kind, method, seed, run) => {
    const next = rng(seed, 400 + run);
    const { g } = SIMS[kind];
    const { slope: c } = simFacts(kind);
    const out = new Float64Array(DRAWS / 2);
    let sum = 0;
    for (let i = 0; i < out.length; i++) {
      const z = gauss(next);
      const w = method === 'antithetic' ? -z : gauss(next);
      sum += g(z) + g(w);
      if (method === 'control') sum -= c * (simShare(z) + simShare(w) - 2 * SIM.S);
      out[i] = sum / (2 * (i + 1));
    }
    return out;
  }, 60);

  /* ---------- Bets ---------- */
  /* Mean growth of log wealth per bet, for a stake f that wins b per unit with chance p and is lost otherwise. */
  const growth = (f, p, b) => (f >= 1 ? -Infinity : p * log(1 + f * b) + (1 - p) * log(1 - f));
  const bestStake = (p, b) => max(0, p - (1 - p) / b);
  /* The stake above the best one at which growth returns to zero. */
  const breakStake = (p, b) => { const f = bestStake(p, b); return f > 0 ? bisect(x => growth(x, p, b), f, 1 - 1e-12) : 0; };
  const BETS = 200;
  const luck = remember((seed, count) => range(count).map(k => { const next = rng(seed, 600 + k); return range(BETS).map(() => next()); }));
  /* Log10 of wealth after 0, 1, 2, ... bets for each player. */
  const wealth = remember((seed, count, f, p, b) => luck(seed, count).map(row => {
    const [up, down] = [log10(1 + f * b), log10(1 - f)];
    const out = [0];
    row.forEach(u => out.push(out[out.length - 1] + (u < p ? up : down)));
    return out;
  }), 6);

  /* ---------- Drawdowns ---------- */
  const YEAR = 52;
  const WEEKS = 260;
  /* Weekly returns whose mean and spread give the stated yearly Sharpe ratio exactly. `bunch` moves the same returns into a new
     order: 0 leaves them mixed, 1 puts good and bad weeks into long runs. No return is changed. */
  const weekly = remember((sharpe, vol, bunch, seed) => {
    const next = rng(seed, 700);
    const z = standard(range(WEEKS).map(() => gauss(next)));
    const own = z.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
    const rank = [];
    own.forEach(([, i], k) => { rank[i] = k / (WEEKS - 1); });
    const wish = rank.map((v, i) => [(1 - bunch) * v + bunch * (0.5 + 0.5 * cos(TAU * (i + 0.5) / (WEEKS / 2))), i]).sort((a, b) => a[0] - b[0]);
    const out = new Array(WEEKS);
    wish.forEach(([, slot], k) => { out[slot] = sharpe * vol / YEAR + vol / sqrt(YEAR) * own[k][0]; });
    return out;
  }, 24);
  /* Wealth from 100, its running peak, and the share lost since the peak. */
  function equity(returns) {
    const value = [100];
    const peak = [100];
    const loss = [0];
    returns.forEach(r => { const v = value[value.length - 1] * (1 + r); value.push(v); peak.push(max(peak[peak.length - 1], v)); loss.push(1 - v / peak[peak.length - 1]); });
    let trough = 0;
    loss.forEach((d, i) => { if (d > loss[trough]) trough = i; });
    let top = trough;
    while (top > 0 && value[top] < peak[trough]) top -= 1;
    return { value, peak, loss, worst: loss[trough], trough, top, end: value[value.length - 1] };
  }
  const regain = d => d / (1 - d);

  /* ---------- Mixes of assets ---------- */
  /* Risk and mean of w in A, 1 - w in B, all scaled by 1 - c, and a share c in a third asset that moves independently. */
  const MEANS = { a: 0.04, b: 0.08, c: 0.06 };
  const RISK_C = 0.18;
  function mix(w, c, riskA, riskB, corr) {
    const [a, b] = [(1 - c) * w, (1 - c) * (1 - w)];
    const variance = a * a * riskA * riskA + b * b * riskB * riskB + 2 * a * b * corr * riskA * riskB + c * c * RISK_C * RISK_C;
    return { risk: sqrt(max(0, variance)), mean: a * MEANS.a + b * MEANS.b + c * MEANS.c };
  }
  /* The share of A with the least risk in a mix of A and B, between 0 and 1. */
  function calmest(riskA, riskB, corr) {
    const spread = riskA * riskA + riskB * riskB - 2 * corr * riskA * riskB;
    return spread < 1e-12 ? 1 : clamp((riskB * riskB - corr * riskA * riskB) / spread, 0, 1);
  }

  /* ---------- One common factor ---------- */
  const DOTS = 72;
  /* Factor returns and own returns with sample mean 0, sample spread 1, and sample correlation 0, so the picture and the formulas agree. */
  const factorDraw = remember(seed => {
    const next = rng(seed, 800);
    const f = standard(range(DOTS).map(() => gauss(next)));
    const raw = standard(range(DOTS).map(() => gauss(next)));
    const shared = mean(raw.map((v, i) => v * f[i]));
    return { f, e: standard(raw.map((v, i) => v - shared * f[i])) };
  });

  /* ---------- Order book. Prices in ticks from the mid price; one tick is one basis point of a price of 100. ---------- */
  const RUNGS = 18;
  const book = remember((depth, seed) => { const next = rng(seed, 900); return range(2).map(() => range(RUNGS).map(k => round(depth * (k + 1) * (0.75 + 0.5 * next()) / 10) * 10)); });
  /* An order of `size` shares takes the best prices first. */
  function fill(levels, half, size) {
    let left = size;
    let cost = 0;
    let used = 0;
    const taken = levels.map((q, k) => { const t = min(q, max(0, left)); left -= t; cost += t * (half + k); if (t > 0) used = k + 1; return t; });
    return { taken, used, average: size > 0 ? cost / (size - max(0, left)) : half, last: used ? half + used - 1 : half, unfilled: max(0, left) };
  }

  /* ---------- Trading over time ---------- */
  const tradeCost = (horizon, order, impact, vol, aversion) => ({ hurry: impact * order / horizon, wait: aversion * vol * vol * horizon });
  const bestHorizon = (order, impact, vol, aversion) => sqrt(impact * order / (aversion * vol * vol));

  /* ---------- Splits of a time series ---------- */
  const ROWS = 100;
  const BLOCK = 10;
  /* Row t carries a label that reads prices from t to t + h. Status of every row: 'check', 'train', 'leak', 'purged', or 'embargo'.
     A training row leaks when its label shares a price with the label of a validation row. */
  const splitRows = remember((kind, start, h, embargo, purge, seed) => {
    const held = new Array(ROWS).fill(false);
    if (kind === 'random') { const next = rng(seed, 950); let left = BLOCK; while (left) { const i = floor(next() * ROWS); if (!held[i]) { held[i] = true; left -= 1; } } } else for (let i = start; i < start + BLOCK; i++) held[i] = true;
    const meets = i => { for (let j = max(0, i - h); j <= min(ROWS - 1, i + h); j++) if (held[j]) return true; return false; };
    /* The embargo removes e rows after the end t + h of a validation label. */
    const waits = i => { for (let j = max(0, i - h - embargo); j < i - h; j++) if (held[j]) return true; return false; };
    const status = held.map((v, i) => (v ? 'check' : meets(i) ? (purge ? 'purged' : 'leak') : waits(i) ? 'embargo' : 'train'));
    const count = name => status.filter(v => v === name).length;
    return { status, train: count('train') + count('leak'), leak: count('leak'), purged: count('purged'), embargo: count('embargo') };
  }, 40);

  /* ---------- Many strategies ---------- */
  /* Mean of the largest of m independent standard normal numbers. */
  const expectedMax = remember(m => (m <= 1 ? 0 : simpson(x => x * m * normalPdf(x) * pow(normalCdf(x), m - 1), -9, 9, 1800)), 400);
  const falseAlarm = (m, alpha = 0.05) => 1 - pow(1 - alpha, m);
  /* The bar for a one-sided test at 5%, and the bar that keeps the whole search at 5%. */
  const bar = (m, alpha = 0.05) => -normalInv(alpha / m);
  /* Weekly noise of strategy k in years 0 to 2T: a backtest and an equally long live period. The Sharpe ratios are yearly. */
  const trial = remember((seed, k, years, skill) => {
    const next = rng(seed, 1000 + k);
    const n = years * YEAR;
    const line = new Float64Array(2 * n + 1);
    const part = [[0, 0], [0, 0]];
    for (let i = 0; i < 2 * n; i++) { const r = skill / YEAR + gauss(next) / sqrt(YEAR); line[i + 1] = line[i] + r; const q = part[i < n ? 0 : 1]; q[0] += r; q[1] += r * r; }
    const ratio = ([a, b]) => { const m = a / n; return m / sqrt(b / n - m * m) * sqrt(YEAR); };
    return { line, back: ratio(part[0]), live: ratio(part[1]) };
  }, 900);
  /* The best backtest among the first m strategies, for every m up to the number tried. */
  function leaders(seed, trials, years, skill) {
    const out = [];
    for (let k = 0; k < trials; k++) out.push(k && trial(seed, out[k - 1], years, skill).back >= trial(seed, k, years, skill).back ? out[k - 1] : k);
    return out;
  }

  /* ---------- Hidden states ---------- */
  const DAYS = 240;
  /* A calm and a stormy state. Each day the state stays with chance `stay`. The filter sees only the returns up to each day. */
  const regimes = remember((stay, calm, storm, seed) => {
    const next = rng(seed, 1300);
    const truth = [];
    const returns = [];
    let now = 0;
    for (let i = 0; i < DAYS; i++) {
      const u = next();
      const z = gauss(next);
      if (i && u > stay) now = 1 - now;
      truth.push(now);
      returns.push((now ? storm : calm) * z);
    }
    let ahead = 0.5;
    const chance = [];
    const forecast = [];
    returns.forEach(r => {
      forecast.push(sqrt(ahead * storm * storm + (1 - ahead) * calm * calm));
      const bell = s => exp(-r * r / (2 * s * s)) / s;
      const [a, b] = [ahead * bell(storm), (1 - ahead) * bell(calm)];
      const p = a + b > 0 ? a / (a + b) : 1;
      chance.push(p);
      ahead = stay * p + (1 - stay) * (1 - p);
    });
    const wrong = chance.filter((p, i) => (p > 0.5 ? 1 : 0) !== truth[i]).length / DAYS;
    return { truth, returns, chance, forecast, wrong };
  }, 40);

  /* ---------- Series with memory ---------- */
  const LENGTH = 400;
  const shocks = remember((seed, stream) => { const next = rng(seed, 1500 + stream); return range(LENGTH).map(() => gauss(next)); }, 40);
  /* X_t = phi X_(t-1) + shock, started from its lasting law, or from zero when there is none. */
  const memory = remember((phi, seed, stream) => {
    const e = shocks(seed, stream);
    const out = [abs(phi) < 1 ? e[0] / sqrt(1 - phi * phi) : e[0]];
    for (let i = 1; i < LENGTH; i++) out.push(phi * out[i - 1] + e[i]);
    return out;
  }, 24);
  const changes = list => list.slice(1).map((v, i) => v - list[i]);
  function correlogram(list, lags) {
    const m = mean(list);
    const d = list.map(v => v - m);
    const base = total(d.map(v => v * v));
    return range(lags + 1).map(k => { let sum = 0; for (let i = k; i < d.length; i++) sum += d[i] * d[i - k]; return sum / base; });
  }
  /* Least squares of y on x: slope, start, share of variance explained, and the t value that assumes independent errors. */
  function regress(x, y) {
    const [mx, my] = [mean(x), mean(y)];
    const sxx = total(x.map(v => (v - mx) * (v - mx)));
    const syy = total(y.map(v => (v - my) * (v - my)));
    const sxy = total(x.map((v, i) => (v - mx) * (y[i] - my)));
    const slope = sxy / sxx;
    const left = max(0, syy - slope * sxy);
    return { slope, start: my - slope * mx, fit: 1 - left / syy, t: slope / sqrt(left / (x.length - 2) / sxx) };
  }

  /* ---------- Likelihood of waiting times ---------- */
  const waits = remember(seed => { const next = rng(seed, 1700); return range(200).map(() => -log(1 - next())); });
  /* Log-likelihood of a rate for n waits with a known sum, minus its largest value. */
  const likelihood = (rate, n, sum) => n * log(rate * sum / n) - rate * sum + n;
  const score = (rate, n, sum) => n / rate - sum;

  /* ---------- One-dimensional valleys ---------- */
  const HILLS = {
    bowl: { f: x => x * x / 2 + 0.5, slope: x => x },
    wavy: { f: x => 0.08 * pow(x, 4) - 0.7 * x * x + 0.25 * x + 2.2, slope: x => 0.32 * x * x * x - 1.4 * x + 0.25 }
  };
  const EDGE = 3;
  /* Places after 0, 1, 2, ... steps of size `step` down the slope. The walk stops when it leaves [-3, 3]. */
  function walkDown(shape, start, step, count) {
    const out = [start];
    for (let i = 0; i < count && abs(out[i]) <= EDGE; i++) out.push(out[i] - step * HILLS[shape].slope(out[i]));
    return out;
  }
  /* The lowest point of a shape on [wall, 3], and the slope there when the wall holds it back: the price of the wall. */
  const walled = remember((shape, wall) => {
    const { f, slope } = HILLS[shape];
    let best = wall;
    for (let i = 0; i <= 1200; i++) { const x = wall + (EDGE - wall) * i / 1200; if (f(x) < f(best)) best = x; }
    const gap = (EDGE - wall) / 1200;
    if (best > wall + gap / 2 && slope(best - gap) * slope(best + gap) < 0) best = bisect(slope, best - gap, best + gap);
    const held = best <= wall + 1e-9 && slope(wall) > 0;
    return { best, value: f(best), held, price: held ? slope(wall) : 0 };
  }, 60);
  /* How far the chord from a to b clears the graph: the smallest gap between them, negative when the chord dips below. */
  function chordGap(shape, a, b) {
    const { f } = HILLS[shape];
    let least = Infinity;
    for (let i = 1; i < 60; i++) { const t = i / 60; least = min(least, lerp(f(a), f(b), t) - f(lerp(a, b, t))); }
    return least;
  }

  const FM = {
    rng, gauss, simpson, bisect, normalPdf, normalCdf, normalInv, standard, payoff, blackScholes, tree, treePrice, expected, brownian, wander, variation, LEVELS,
    SIM, SIMS, simShare, simFacts, simFactor, simRun, DRAWS, growth, bestStake, breakStake, wealth, BETS, weekly, equity, regain, YEAR, WEEKS, MEANS, RISK_C, mix, calmest,
    factorDraw, DOTS, book, fill, RUNGS, tradeCost, bestHorizon, splitRows, ROWS, BLOCK, expectedMax, falseAlarm, bar, trial, leaders, regimes, DAYS,
    memory, changes, correlogram, regress, LENGTH, waits, likelihood, score, HILLS, walkDown, walled, chordGap
  };
  root.FinanceMath = FM;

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
      /* Border, grid, axes, and numbers. `head` keeps pixels free above the vertical axis for a title, and `start` keeps pixels free on the left for numbers. */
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
          const top = y0 + 6 + (a.head || 0);
          let d = '';
          if (hasX) d += `M${x0 + (a.start || 0)} ${ay}H${right}M${right - 6} ${ay - 4.5}L${right} ${ay}L${right - 6} ${ay + 4.5}`;
          if (hasY) d += `M${ax} ${y1}V${top}M${ax - 4.5} ${top + 6}L${ax} ${top}L${ax + 4.5} ${top + 6}`;
          const digits = q => { const e = Math.max(0, -floor(Math.log10(q) + 1e-9)); return abs(q * pow(10, e) - round(q * pow(10, e))) > 1e-6 ? e + 1 : e; };
          const show = (v, k) => (a.tick ? a.tick(v, k, ctx.state) : a.pi && k === 0 ? piText(v) : num(v, digits(st[k])));
          const shown = [].concat(a.numbers === undefined ? ['x', 'y'] : a.numbers || []);
          const texts = [];
          if (hasX) {
            let last = -Infinity;
            xs.forEach(x => {
              const q = X(x);
              if (q > right - 10 || q < x0 + 9 + (a.start || 0) || (hasY && abs(q - ax) < 2)) return;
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
      /* A caption in a corner of the plot, beside the vertical axis, or at the top above the place `at`. */
      title(text, opts = {}) {
        const corner = opts.corner || 'nw';
        return fig.label(s => { const m = map(s); if (opts.at) return [m.X(opts.at(s)), m.t - 9]; if (corner === 'axis') return [m.X(0) + 14, m.t - 9]; const inset = opts.inset || 12; return [corner.includes('w') ? m.l + inset : m.r - inset, corner.includes('n') ? m.t - 9 : m.b + 9 + (opts.lift || 0)]; }, text,
          { text: true, size: 'sm', prefer: opts.at ? 's' : { axis: 'se', nw: 'se', ne: 'sw', sw: 'ne', se: 'nw' }[corner], r: 0, pin: true, priority: 6, room: s => { const m = map(s); return m.r - m.l - 20; }, hue: opts.hue, show: opts.show, halo: true });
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
  /* Numbers along the foot and the left side of a plot: lists of [value, text]. `head` skips the numbers that would touch a title above them. */
  function edgeNumbers(fig, P, o) {
    if (o.x) P.keepFoot(22);
    fig.custom(ctx => {
      const m = P.map(ctx.state);
      const text = ([x, y], anchor, shown) => ctx.el('text', { class: 'mf-tick', x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, text: shown });
      return get(o.x || [], ctx.state).map(([v, t]) => text(ctx.px([m.X(v), m.b + 8]), 'middle', t))
        .concat(get(o.y || [], ctx.state).filter(([v]) => m.t - m.Y(v) >= (get(o.head, ctx.state) || 0)).map(([v, t]) => text(ctx.px([m.l + o.inset, m.Y(v) - 4.5]), 'end', t)));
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
     Options
     ==================================================================================================== */

  /* ---------- A payoff built from parts ---------- */
  const PAY = { S: 100, vol: 0.2, T: 1 };
  const payAt = (s, x) => s.shares * x + s.calls * payoff('call', x, s.strike) + s.puts * payoff('put', x, s.strike) + s.bonds * s.strike;
  const payCosts = s => [PAY.S, blackScholes('call', PAY.S, s.strike, PAY.T, PAY.vol, s.rate).price, blackScholes('put', PAY.S, s.strike, PAY.T, PAY.vol, s.rate).price, s.strike * exp(-s.rate * PAY.T)];
  const LEGS = [['shares', 'share', 'shares', (s, x) => x], ['calls', 'call', 'calls', (s, x) => payoff('call', x, s.strike)], ['puts', 'put', 'puts', (s, x) => payoff('put', x, s.strike)], ['bonds', 'bond', 'bonds', s => s.strike]];
  const PAY_X = [40, 160];
  const signed = v => (v > 0 ? `+${num(v, 0)}` : num(v, 0));
  const holding = s => LEGS.filter(([key]) => abs(s[key]) > 1e-9).map(([key, one, many]) => `${short(s[key])} ${abs(s[key]) === 1 ? one : many}`).join(', ') || 'nothing';
  const slopesOf = s => [s.shares - s.puts, s.shares + s.calls];
  W.register(Object.assign(stage(380, 330), {
    id: 'fin.payoff',
    title: 'A payoff built from parts',
    tags: ['finance', 'options', 'payoff', 'put-call parity', 'replication', 'quant-stochastic::binomial-risk-neutral-pricing'],
    params: {
      shares: { default: 0, min: -2, max: 2, step: 1, label: 'Shares' },
      calls: { default: 1, min: -2, max: 2, step: 1, label: 'Calls' },
      puts: { default: 0, min: -2, max: 2, step: 1, label: 'Puts' },
      bonds: { default: 0, min: -2, max: 2, step: 1, label: 'Bonds that pay the strike' },
      strike: { default: 100, min: 80, max: 120, step: 5, label: 'Strike' },
      rate: { default: 0.05, min: 0, max: 0.1, step: 0.01, label: 'Yearly interest rate' },
      end: { default: 130, min: 40, max: 160, step: 1, label: 'Share price at the end' },
      showProfit: { default: false, label: 'Subtract the cost' }
    },
    derive(s) {
      const costs = payCosts(s);
      const cost = LEGS.reduce((sum, [key], i) => sum + s[key] * costs[i], 0);
      const pays = payAt(s, s.end);
      return { pays, cost, later: cost * exp(s.rate * PAY.T), profit: pays - cost * exp(s.rate * PAY.T), callCost: costs[1], putCost: costs[2] };
    },
    controls: [
      { type: 'stepper', key: 'shares', label: 'Shares', format: signed },
      { type: 'stepper', key: 'calls', label: 'Calls', format: signed },
      { type: 'stepper', key: 'puts', label: 'Puts', format: signed },
      { type: 'stepper', key: 'bonds', label: 'Bonds paying $K$', format: signed },
      { type: 'slider', key: 'strike', label: 'Strike $K$' },
      { type: 'toggle', key: 'showProfit', label: 'Subtract the cost', hue: 'persimmon' }
    ],
    readout: [
      { label: 'Pays at the end', value: s => num(s.pays, 0), hue: 'cobalt' },
      { label: 'Cost today', value: s => num(s.cost) },
      { label: 'Profit at the end', value: s => num(s.profit), hue: 'persimmon', show: s => s.showProfit }
    ],
    describe: s => `The value at the end of a position that holds ${holding(s)}, against the final share price. Options have strike ${num(s.strike, 0)}, and one bond pays ${num(s.strike, 0)} at the end. If the share ends at ${num(s.end, 0)}, the position pays ${num(s.pays, 0)}. It costs ${num(s.cost)} today, for a share at 100, one year, a volatility of 20% and an interest rate of ${percent(s.rate)} in the Black-Scholes model. ${s.showProfit ? `The second line subtracts the cost with interest, so the profit there is ${num(s.profit)}. ` : ''}A share plus a put pays the same as a call plus a bond, whatever the share does.`,
    goals: {
      protect: { prompt: 'Hold one share. Add one part so that the end value never falls below the strike.', check: s => s.shares === 1 && s.calls === 0 && s.puts === 1 && s.bonds === 0, solution: { shares: 1, calls: 0, puts: 1, bonds: 0 } },
      rebuild: { prompt: R`Build the payoff $\max(S_T, K)$ without a share and without a put.`, check: s => s.shares === 0 && s.puts === 0 && s.calls === 1 && s.bonds === 1, solution: { shares: 0, calls: 1, puts: 0, bonds: 1 } },
      flat: { prompt: 'Hold one share, and add options until the end value no longer depends on the share.', check: s => s.shares === 1 && slopesOf(s).every(v => v === 0), solution: { shares: 1, calls: -1, puts: 1 } },
      either: { prompt: 'Hold no share, and gain from a large move in either direction.', check: s => { const [low, high] = slopesOf(s); return s.shares === 0 && low < 0 && high > 0; }, solution: { shares: 0, calls: 1, puts: 1 } }
    },
    build(fig) {
      /* The value axis grows and shrinks with the position. */
      const reach = s => {
        const at = [PAY_X[0], s.strike, PAY_X[1]].map(x => payAt(s, x));
        const all = s.showProfit ? at.concat(at.map(v => v - s.later)) : at;
        const [lo, hi] = [min(-22, ...all), max(64, ...all)];
        return [lo - 0.08 * (hi - lo), hi + 0.16 * (hi - lo)];
      };
      const P = plot(fig, { box: (w, h) => [0, 0, w, h], x: PAY_X, y: reach, pad: { l: 40, r: 18, t: 12, b: 8 } });
      const step = s => { const [lo, hi] = reach(s); return root.MathFig.niceStep((hi - lo) / 5); };
      P.frame({ yAxis: false, step: s => [20, step(s)], xLabel: 'S_T' });
      edgeNumbers(fig, P, { y: s => { const [lo, hi] = P.map(s).y; const st = step(s); const out = []; for (let v = ceil(lo / st) * st; v < hi - 0.4 * st; v += st) if (abs(v) > 1e-9) out.push([v, num(v, 0)]); return out; }, inset: 36, head: 34 });
      P.area((x, s) => payAt(s, x) - s.later, 0, PAY_X, { hue: 'teal', hueBelow: 'persimmon', fill: 0.16, show: s => s.showProfit });
      P.segment(s => [s.strike, 0], s => [s.strike, P.map(s).y[1]], { stroke: 'muted', width: 1.5, dash: '2 6' });
      P.label(s => [s.strike, P.map(s).y[1]], 'K', { prefer: 'se', r: 8, priority: 3 });
      const parts = s => LEGS.filter(([key]) => abs(s[key]) > 0.01).length;
      LEGS.forEach(([key, one,, f], i) => {
        const shown = s => parts(s) > 1 && abs(s[key]) > 0.01;
        P.curve((x, s) => s[key] * f(s, x), { stroke: 'muted', width: 2, dash: '7 6', domain: PAY_X, show: shown });
        P.label(s => { const x = [150, 146, 50, 62][i]; return [x, s[key] * f(s, x)]; }, one, { text: true, size: 'sm', hue: 'muted', prefer: ['nw', 'n', 'n', 'n'][i], r: 7, optional: true, priority: 0.5, show: shown });
      });
      P.curve((x, s) => payAt(s, x) - s.later, { hue: 'persimmon', width: 3, domain: PAY_X, show: s => s.showProfit });
      P.curve((x, s) => payAt(s, x), { hue: 'cobalt', width: 4.5, domain: PAY_X, key: true });
      P.title(s => (s.showProfit ? 'Payoff and profit' : 'Payoff at the end'), { corner: 'nw' });
      P.knob('end', s => [s.end, s.pays], p => p[0], { axis: 'x', snap: 1, step: 5, hue: 'cobalt', name: 'Share price at the end', valueText: s => `share ${num(s.end, 0)}, position pays ${num(s.pays, 0)}` });
    }
  }));

  /* ---------- A tree that prices by copying ---------- */
  const TREE_S = 100;
  W.register(Object.assign(stage(430, 402), {
    id: 'fin.binomial-tree',
    title: 'One price, whatever you believe',
    tags: ['finance', 'options', 'binomial tree', 'risk-neutral', 'arbitrage', 'replication', 'quant-stochastic::binomial-risk-neutral-pricing'],
    params: {
      up: { default: 1.2, min: 1.02, max: 1.5, step: 0.01, label: 'Growth factor after a rise' },
      down: { default: 0.8, min: 0.5, max: 1.1, step: 0.01, label: 'Growth factor after a fall' },
      growth: { default: 1.05, min: 0.9, max: 1.3, step: 0.01, label: 'Growth factor of the bond' },
      strike: { default: 100, min: 60, max: 140, step: 5, label: 'Strike' },
      kind: { default: 'call', options: ['call', 'put'], label: 'Option' },
      steps: { default: 1, min: 1, max: 3, step: 1, discrete: true, label: 'Steps' },
      belief: { default: 0.5, min: 0.05, max: 0.95, step: 0.05, label: 'Your chance of a rise' },
      ahead: { default: true, label: 'Show option values before the end of the tree' }
    },
    derive(s) {
      const top = max(s.up, s.down + 0.02);
      const t = tree(s.kind, TREE_S, s.strike, top, s.down, s.growth, s.steps);
      const fair = s.growth > s.down + 1e-9 && s.growth < top - 1e-9;
      return { top, t, q: t.q, fair, price: t.value[0][0], shares: t.hold[0][0].shares, bond: t.hold[0][0].bond, believed: expected(s.kind, TREE_S, s.strike, top, s.down, s.steps, s.belief) / pow(s.growth, s.steps) };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Option', hideLabel: true, options: [{ value: 'call', label: 'Call' }, { value: 'put', label: 'Put' }], animate: null },
      { type: 'stepper', key: 'steps', label: 'Steps' },
      { type: 'slider', key: 'strike', label: 'Strike $K$' },
      { type: 'slider', key: 'belief', label: 'Your own chance $p$ of a rise', digits: 2, hue: 'iris' }
    ],
    readout: [
      { label: 'Fair price', value: s => (s.fair ? num(s.price) : 'none'), hue: 'cobalt', show: s => s.ahead },
      { label: R`Shares $\Delta$ to hold`, value: s => (s.fair ? num(s.shares, 3) : 'none'), show: s => s.ahead },
      { label: 'Bond to hold', value: s => (s.fair ? num(s.bond) : 'none'), show: s => s.ahead },
      { label: 'Discounted mean with your $p$', value: s => num(s.believed), hue: 'iris', show: s => s.ahead }
    ],
    describe: s => `A share at 100 that is multiplied by ${num(s.top)} or by ${num(s.down)} in each of ${s.steps} ${s.steps === 1 ? 'step' : 'steps'}, while a bond grows by the factor ${num(s.growth)}. ${!s.ahead ? `The option values are shown at the end only: ${s.t.value[s.steps].slice().reverse().map(v => num(v)).join(', ')}, from the highest share price to the lowest.` : s.fair ? `The bond factor lies between the two, so the market has no free money. It splits the gap with weight q equal to ${num(s.q, 3)}. A ${s.kind} with strike ${num(s.strike, 0)} costs ${num(s.price)}, because ${num(s.shares, 3)} shares and ${num(s.bond)} in the bond copy it over the first step. Your own chance ${num(s.belief)} of a rise does not enter this price.` : `The bond factor does not lie between the two, so q would be ${num(s.q, 3)}, which is no probability. ${s.growth >= s.top ? 'Sell the share short and buy the bond' : 'Borrow at the bond rate and buy the share'}: this never loses. No fair price exists in such a market.`}`,
    goals: {
      even: { prompt: 'Move the bond until the pricing weight $q$ is one half.', check: s => abs(s.q - 0.5) < 0.004, solution: s => { const mid = tidy((s.top + s.down) / 2, 0.01); return abs((mid - s.down) / (s.top - s.down) - 0.5) < 0.004 && mid >= 0.9 && mid <= 1.3 ? { growth: mid } : { up: 1.2, down: 0.8, growth: 1 }; } },
      broken: { prompt: 'Break the market: let the bond beat the share in both outcomes.', check: s => s.growth >= s.top - 1e-9, solution: s => (s.top <= 1.28 ? { growth: tidy(s.top + 0.02, 0.01) } : { up: max(1.2, tidy(s.down + 0.02, 0.01)), growth: 1.25 }) },
      hope: { prompt: 'Raise your own chance of a rise to at least 0.9, and watch the fair price.', check: s => s.belief > 0.895, solution: { belief: 0.9 } },
      whole: { prompt: 'With one step, find a strike for which exactly one share copies the call.', check: s => s.fair && s.kind === 'call' && s.steps === 1 && abs(s.shares - 1) < 1e-6, solution: { kind: 'call', steps: 1, up: 1.2, down: 0.8, growth: 1.05, strike: 80 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.68);
      const A = plot(fig, { box: topBox, x: s => [0, s.steps], y: s => [-max(0.62, s.steps / 2), max(0.62, s.steps / 2)], pad: { l: 42, r: 42, t: 25, b: 25 } });
      const B = plot(fig, { box: lowBox, x: [0.46, 1.54], y: [0, 1], pad: { l: 14, r: 14, t: 6, b: 6 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      const spot = (i, j) => [i, j - i / 2];
      A.draw((s, { px }) => {
        const [rise, fall] = [[], []];
        range(s.steps).forEach(i => range(i + 1).forEach(j => { rise.push(pathOf([px(...spot(i, j)), px(...spot(i + 1, j + 1))])); fall.push(pathOf([px(...spot(i, j)), px(...spot(i + 1, j))])); }));
        const dash = s.fair ? undefined : '3 7';
        return [{ d: rise.join(''), hue: 'cobalt', stroke: 'hue', width: 3, dash }, { d: fall.join(''), stroke: 'muted', width: 3, dash }];
      }, { quiet: true, layer: 'fill' });
      const box = { w: 66, h: 40 };
      fig.custom(ctx => {
        const s = ctx.state;
        const m = A.map(s);
        const tall = min(box.h, (m.t - m.b - 10) / (s.steps + 1) - 4);
        return range(s.steps + 1).flatMap(i => range(i + 1).flatMap(j => {
          const [u, v] = spot(i, j);
          const [x, y] = ctx.px([m.X(u), m.Y(v)]);
          const text = (dy, shown, style) => ctx.el('text', { class: 'mf-tick', x: x.toFixed(1), y: (y + dy).toFixed(1), 'text-anchor': 'middle', text: shown, style });
          const first = i === 0;
          return [
            ctx.el('rect', { x: x - box.w / 2, y: y - tall / 2, width: box.w, height: tall, rx: 9, hue: 'cobalt', fill: 'paper', stroke: first && s.fair ? 'hue' : 'grid', 'stroke-width': first && s.fair ? 2.5 : 1.75 }),
            text(-3.5, num(s.t.price[i][j], s.t.price[i][j] % 1 ? 1 : 0)),
            text(12.5, !s.ahead && i < s.steps ? '?' : s.fair ? num(s.t.value[i][j]) : 'no price', `fill:var(--${s.fair ? 'cobalt' : 'ink-3'});font-weight:700`)
          ];
        }));
      }, { layer: 'main', key: true });
      const half = s => { const m = A.map(s); return (m.r - m.l) * (s.steps === 1 ? 0.62 : 0.5); };
      fig.label(s => { const m = A.map(s); return [m.l + 12, m.t - 9]; }, s => (s.fair ? 'Share price, option below' : s.growth >= s.top ? 'Free money: short the share, buy the bond' : 'Free money: borrow, buy the share'), { text: true, size: 'sm', prefer: 'se', r: 0, pin: true, priority: 6, room: half, hue: s => (s.fair ? 'ink' : 'persimmon'), halo: true });
      /* The strip: the share has two outcomes, the bond has one. The bond cuts the gap between them into q and 1 - q. */
      const [ROW, HIGH] = [0.27, 0.76];
      B.segment(s => [s.down, ROW], s => [clamp(s.growth, s.down, s.top), ROW], { hue: 'cobalt', stroke: 'hue', width: 9 });
      B.segment(s => [clamp(s.growth, s.down, s.top), ROW], s => [s.top, ROW], { stroke: 'muted', width: 9, opacity: 0.45 });
      B.segment(s => [s.growth, ROW], s => [s.growth, HIGH], { hue: 'persimmon', stroke: 'hue', width: 2, dash: '2 5' });
      const wide = (a, b) => s => (b(s) - a(s)) * B.map(s).sx;
      const [D, G, U] = [s => s.down, s => s.growth, s => s.top];
      B.label(s => [(s.down + s.growth) / 2, ROW], s => `q=${num(s.q)}`, { hue: 'cobalt', size: 'sm', prefer: 'n', r: 9, priority: 4, optional: true, show: s => s.ahead && s.fair && wide(D, G)(s) > 78 });
      B.label(s => [(s.growth + s.top) / 2, ROW], s => `${num(1 - s.q)}`, { hue: 'muted', size: 'sm', prefer: 'n', r: 9, priority: 1, optional: true, show: s => s.ahead && s.fair && wide(G, U)(s) > 78 });
      B.label(s => [s.growth, HIGH], s => `R=${num(s.growth)}`, { hue: 'persimmon', prefer: s => (s.growth > 1.2 ? 'w' : 'e'), r: 18, priority: 5, size: 'sm' });
      B.label(s => [s.down, ROW], s => `d=${num(s.down)}`, { prefer: s => (s.down < 0.66 ? 'n' : 'w'), r: 18, priority: 5, size: 'sm' });
      B.label(s => [s.top, ROW], s => `u=${num(s.top)}`, { prefer: s => (s.top > 1.34 ? 'n' : 'e'), r: 18, priority: 5, size: 'sm' });
      B.knob('down', s => [s.down, ROW], p => p[0], { axis: 'x', snap: 0.01, step: 0.01, hue: 'ink', name: 'Factor after a fall', valueText: s => num(s.down) });
      B.knob('up', s => [s.top, ROW], p => p[0], { axis: 'x', snap: 0.01, step: 0.01, hue: 'ink', name: 'Factor after a rise', valueText: s => num(s.top) });
      B.knob('growth', s => [s.growth, HIGH], p => p[0], { axis: 'x', snap: 0.01, step: 0.01, hue: 'persimmon', name: 'Growth factor of the bond', valueText: s => (s.ahead ? `${num(s.growth)}, weight q ${num(s.q)}` : num(s.growth)) });
    }
  }));

  /* ---------- Paths and their fan ---------- */
  const SPAN = 10;
  const SLICES = 160;
  const goes = s => brownian(s.seed, s.count, SLICES);
  /* Mean, median, and the point with a share q of paths below it, at time t. */
  function fan(s, t) {
    if (s.kind === 'brownian') return { mean: s.drift * t, median: s.drift * t, at: z => s.drift * t + s.vol * sqrt(t) * z };
    const mid = 100 * exp((s.drift - s.vol * s.vol / 2) * t);
    return { mean: 100 * exp(s.drift * t), median: mid, at: z => mid * exp(s.vol * sqrt(t) * z) };
  }
  const placeOf = (s, row, i) => { const t = SPAN * i / SLICES; const w = sqrt(SPAN) * row[i]; return s.kind === 'brownian' ? s.drift * t + s.vol * w : 100 * exp((s.drift - s.vol * s.vol / 2) * t + s.vol * w); };
  const beside2 = (wide, narrow) => [(w, h, n) => [0, 0, (w - GAP) * (n ? narrow : wide), h], (w, h, n) => [(w - GAP) * (n ? narrow : wide) + GAP, 0, w, h]];
  W.register(Object.assign(stage(380, 320), {
    id: 'fin.paths',
    title: 'Many paths, one fan',
    tags: ['finance', 'brownian motion', 'geometric brownian motion', 'simulation', 'median and mean', 'quant-stochastic::ito-diffusion-black-scholes'],
    params: {
      kind: { default: 'geometric', options: ['geometric', 'brownian'], label: 'Process' },
      drift: { default: 0.08, min: -0.1, max: 0.2, step: 0.01, label: 'Drift per year' },
      vol: { default: 0.2, min: 0.05, max: 0.6, step: 0.01, label: 'Volatility' },
      t: { default: 5, min: 0, max: SPAN, step: 0.25, label: 'Time in years' },
      count: { default: 40, min: 5, max: 80, step: 1, discrete: true, label: 'Number of paths' },
      seed: seedParam
    },
    derive(s) {
      const f = fan(s, s.t);
      const start = s.kind === 'brownian' ? 0 : 100;
      const lean = s.kind === 'brownian' ? s.drift : s.drift - s.vol * s.vol / 2;
      return { start, lean, mean: f.mean, median: f.median, low: f.at(-1.2816), high: f.at(1.2816), spread: s.vol * sqrt(s.t), below: s.t > 0 ? normalCdf(-lean * sqrt(s.t) / s.vol) : 0 };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Process', hideLabel: true, options: [{ value: 'geometric', label: 'Geometric' }, { value: 'brownian', label: 'Plain Brownian' }], animate: null },
      { type: 'slider', key: 'drift', label: R`Drift $\mu$`, digits: 2, hue: 'persimmon' },
      { type: 'slider', key: 'vol', label: R`Volatility $\sigma$`, digits: 2 },
      newSample('New run')
    ],
    readout: [
      { label: 'Mean', value: s => num(s.mean, s.kind === 'brownian' ? 2 : 0), hue: 'persimmon' },
      { label: 'Median', value: s => num(s.median, s.kind === 'brownian' ? 2 : 0), hue: 'cobalt' },
      { label: 'Chance to be below the start', value: s => percent(s.below) }
    ],
    describe: s => `${s.count} random paths over ${SPAN} years. ${s.kind === 'brownian' ? `Plain Brownian motion with drift ${num(s.drift)} and volatility ${num(s.vol)}, started at 0. The spread grows like the square root of time and is ${num(s.spread)}` : `Geometric Brownian motion started at 100 with drift ${num(s.drift)} and volatility ${num(s.vol)}. Its logarithm drifts by ${num(s.lean, 3)} per year, which is the drift minus half the squared volatility. The mean is ${num(s.mean, 0)} and the median is ${num(s.median, 0)}`} after ${num(s.t)} years. The middle 80 percent of all paths lie between ${num(s.low, s.kind === 'brownian' ? 2 : 0)} and ${num(s.high, s.kind === 'brownian' ? 2 : 0)}. The chance to be below the start is ${percent(s.below)}. This is a model of chance and no forecast.`,
    goals: {
      drag: { prompt: 'Geometric paths, positive drift: choose the volatility for which the median path goes nowhere.', check: s => s.kind === 'geometric' && s.drift > 0.005 && abs(s.lean) < 0.0025, solution: s => { const vol = tidy(sqrt(2 * s.drift), 0.01); return s.drift > 0.005 && abs(s.drift - vol * vol / 2) < 0.0025 && vol <= 0.6 ? { kind: 'geometric', vol } : { kind: 'geometric', drift: 0.08, vol: 0.4 }; } },
      triple: { prompt: 'Plain Brownian paths: go to the time at which the spread is three times the spread after one year.', check: s => s.kind === 'brownian' && abs(s.t - 9) < 0.13, solution: { kind: 'brownian', t: 9 } },
      split: { prompt: 'Geometric paths: make the mean pass 180 after 10 years while more than half of the paths end below 100.', check: s => s.kind === 'geometric' && s.t > 9.9 && s.mean > 180 && s.below > 0.5, solution: { kind: 'geometric', drift: 0.08, vol: 0.5, t: 10 } }
    },
    build(fig) {
      const [mainBox, sideBox] = beside2(0.74, 0.7);
      const heights = s => {
        if (s.kind === 'brownian') { const far = 2.1 * s.vol * sqrt(SPAN); return [min(0, s.drift * SPAN) - far, max(0, s.drift * SPAN) + far]; }
        const end = fan(s, SPAN);
        return [0, 1.12 * max(150, end.mean, end.at(1.45))];
      };
      const pads = { t: 26, b: 6 };
      const A = plot(fig, { box: mainBox, x: [0, SPAN], y: heights, pad: Object.assign({ l: 38, r: 22 }, pads) });
      const B = plot(fig, { box: sideBox, x: [0, 1.12], y: heights, pad: Object.assign({ l: 8, r: 8 }, pads) });
      const ticks = s => { const [lo, hi] = A.map(s).y; const st = root.MathFig.niceStep((hi - lo) / 5); const out = []; for (let v = ceil(lo / st) * st; v < hi - 0.45 * st; v += st) out.push([v, short(v)]); return out; };
      edgeNumbers(fig, A, { x: s => [0, 5, 10].filter(v => abs(v - s.t) * A.map(s).sx > 24).map(v => [v, v === 10 ? '10 y' : String(v)]), y: ticks, inset: 32 });
      B.keepFoot(22);
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      const at = (s, i) => fan(s, SPAN * i / SLICES);
      A.draw((s, { px }) => ({ d: pathOf(range(SLICES + 1).map(i => px(SPAN * i / SLICES, at(s, i).at(1.2816))).concat(range(SLICES + 1).reverse().map(i => px(SPAN * i / SLICES, at(s, i).at(-1.2816)))), true), hue: 'cobalt', fill: 0.15, stroke: false }), { quiet: true, layer: 'fill' });
      A.draw((s, { px }) => ({ d: goes(s).map(row => pathOf(range(SLICES + 1).map(i => px(SPAN * i / SLICES, placeOf(s, row, i))))).join(''), stroke: 'muted', width: 1, opacity: 0.5 }), { quiet: true });
      A.segment(s => [0, s.start], s => [SPAN, s.start], { stroke: 'ink', width: 1.5, dash: '2 6' });
      A.curve((t, s) => fan(s, t).mean, { hue: 'persimmon', width: 3, dash: '9 6', domain: [0, SPAN] });
      A.curve((t, s) => fan(s, t).median, { hue: 'cobalt', width: 3.75, domain: [0, SPAN], key: true });
      A.segment(s => [s.t, A.map(s).y[0]], s => { const m = A.map(s); return [s.t, m.y[1] - 30 / m.sy]; }, { stroke: 'ink', width: 1.5, dash: '4 5' });
      A.title(() => (A.map().r < 260 ? 'Middle 80% shaded' : 'Shaded: the middle 80% of all paths'), { corner: 'nw', hue: 'cobalt' });
      /* The law at the chosen time, drawn sideways, with a mark for every path. */
      const density = (s, y) => {
        const w = s.vol * sqrt(s.t);
        if (s.kind === 'brownian') return exp(-pow((y - s.median) / w, 2) / 2);
        if (y <= 0) return 0;
        const bell = v => exp(-pow(log(v / s.median) / w, 2) / 2) / v;
        return bell(y) / bell(s.median * exp(-w * w));
      };
      B.draw((s, { px, m }) => {
        if (s.t < 0.03) return { d: pathOf([px(0, s.start), px(1, s.start)]), hue: 'cobalt', stroke: 'hue', width: 3 };
        const rows = range(141).map(i => lerp(m.y[0], m.y[1], i / 140));
        return { d: pathOf([px(0, m.y[0])].concat(rows.map(y => px(density(s, y), y)), [px(0, m.y[1])]), true), hue: 'cobalt', stroke: 'hue', width: 2.5, fill: 0.2 };
      }, { quiet: true });
      B.draw((s, { px }) => ({ d: goes(s).map(row => { const [x, y] = px(0, placeOf(s, row, round(s.t / SPAN * SLICES))); return `M${x.toFixed(1)} ${y.toFixed(1)}h9`; }).join(''), stroke: 'muted', width: 1.5 }), { quiet: true });
      B.segment(s => [0, s.start], s => [1.2, s.start], { stroke: 'ink', width: 1.5, dash: '2 6' });
      B.segment(s => [0, s.mean], s => [1.05, s.mean], { hue: 'persimmon', stroke: 'hue', width: 3, dash: '9 6' });
      B.segment(s => [0, s.median], s => [1.05, s.median], { hue: 'cobalt', stroke: 'hue', width: 3 });
      B.title(s => `${short(s.t)} years`, { corner: 'ne' });
      A.knob('t', s => [s.t, s.median], p => p[0], { axis: 'x', snap: 0.25, step: 0.25, hue: 'cobalt', name: 'Time', valueText: s => `${num(s.t)} years, median ${num(s.median, s.kind === 'brownian' ? 2 : 0)}` });
    }
  }));

  /* ---------- A path has no length, but its squares add up ---------- */
  /* Without a look ahead, the limit of the squares appears after this many halvings: 512 steps. */
  const FINE = 9;
  W.register(Object.assign(stage(420, 402), {
    id: 'fin.quadratic-variation',
    title: 'Steps grow in number, squares settle',
    tags: ['finance', 'brownian motion', 'quadratic variation', 'ito calculus', 'quant-stochastic::ito-diffusion-black-scholes'],
    params: {
      level: { default: 4, min: 0, max: LEVELS, step: 1, discrete: true, label: 'Halvings of the time step' },
      kind: { default: 'brownian', options: ['brownian', 'smooth'], label: 'Path' },
      vol: { default: 1, min: 0.5, max: 1.5, step: 0.1, label: 'Volatility' },
      ahead: { default: true, label: 'Show where the squares settle before the path is fine' },
      seed: seedParam
    },
    derive(s) {
      const v = variation(wander(s.kind, s.seed), s.level);
      const k = s.kind === 'brownian' ? s.vol : 1;
      return { steps: pow(2, s.level), scale: k, size: v.size * k, square: v.square * k * k, squares: v.squares, aim: s.kind === 'brownian' ? s.vol * s.vol : 0, told: s.ahead || s.level >= FINE };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Path', hideLabel: true, options: [{ value: 'brownian', label: 'Brownian' }, { value: 'smooth', label: 'Smooth' }], animate: null },
      { type: 'stepper', key: 'level', label: 'Halvings' },
      { type: 'slider', key: 'vol', label: R`Volatility $\sigma$`, digits: 1, show: s => s.kind === 'brownian' },
      newSample('New run')
    ],
    readout: [
      { label: 'Steps', value: s => num(s.steps, 0) },
      { label: 'Sum of sizes', value: s => num(s.size), hue: 'persimmon' },
      { label: 'Sum of squares', value: s => num(s.square, 3), hue: 'cobalt' }
    ],
    describe: s => `${s.kind === 'brownian' ? `A Brownian path with volatility ${num(s.vol)}` : 'A smooth curve'} over one unit of time, sampled in ${s.steps} equal steps. The sizes of the steps add up to ${num(s.size)}, and their squares add up to ${num(s.square, 3)}. ${s.kind === 'brownian' ? `With finer steps the first sum grows without limit, because the path has no finite length. ${s.told ? `The second settles near ${num(s.aim)}, which is the squared volatility times the elapsed time.` : 'Refine the path to see what the second sum does.'}` : 'With finer steps the first sum settles at the total rise and fall of the curve, and the sum of squares shrinks to zero. That is why ordinary calculus can ignore it.'}`,
    goals: {
      long: { prompt: 'Refine a Brownian path until the sizes of its steps add up to more than 15.', check: s => s.kind === 'brownian' && s.size > 15, solution: { kind: 'brownian', level: 12, vol: 1 } },
      settle: { prompt: R`Refine a Brownian path at least to 512 steps, and find a sum of squares within 5% of $\sigma^2$.`, check: s => s.kind === 'brownian' && s.steps >= 512 && abs(s.square / s.aim - 1) < 0.05, solution: s => { const ok = seed => [9, 10, 11, 12].find(level => abs(variation(wander('brownian', seed), level).square - 1) < 0.049); const seed = ok(s.seed) ? s.seed : range(40).map(i => i + 1).find(ok); return { kind: 'brownian', seed, level: ok(seed) }; } },
      vanish: { prompt: 'Take the smooth curve, and refine until its sum of squares falls below 0.01.', check: s => s.kind === 'smooth' && s.square < 0.01, solution: { kind: 'smooth', level: 12 } }
    },
    build(fig) {
      const low = 0.52;
      const topBox = (w, h) => [0, (h - GAP) * low + GAP, w, h];
      const leftBox = (w, h) => [0, 0, (w - GAP) / 2, (h - GAP) * low];
      const rightBox = (w, h) => [(w + GAP) / 2, 0, w, (h - GAP) * low];
      const tops = remember((kind, seed) => { const p = wander(kind, seed); let [a, b] = [0, 0]; for (let i = 0; i < p.length; i++) { a = min(a, p[i]); b = max(b, p[i]); } return [a, b]; });
      const A = plot(fig, { box: topBox, x: [0, 1], y: s => tops(s.kind, s.seed).map((v, i) => s.scale * v + (i ? 0.25 : -0.15)), pad: { l: 14, r: 14, t: 28, b: 10 } });
      const B = plot(fig, { box: leftBox, x: [0, 1.16], y: s => [0, s.ahead || s.kind === 'smooth' ? max(1.45 * s.aim, 0.6, min(s.square, 2.4 * s.aim)) : max(3.3, 1.15 * s.square)], pad: { l: 32, r: 12, t: 30, b: 8 } });
      const C = plot(fig, { box: rightBox, x: [-0.7, LEVELS + 0.7], y: s => [0, 1.02 * max(3, s.scale * variation(wander(s.kind, s.seed), LEVELS).size)], pad: { l: 10, r: 17, t: 30, b: 8 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ step: [1, 0.5], numbers: ['y'], tick: v => short(v), xLabel: 't', head: 24 });
      C.frame({ grid: false, xAxis: false, yAxis: false });
      const fine = remember((kind, seed) => { const p = wander(kind, seed); return range(1025).map(i => p[4 * i]); });
      A.draw((s, { px }) => ({ d: pathOf(fine(s.kind, s.seed).map((v, i) => px(i / 1024, s.scale * v))), stroke: 'muted', width: 1, opacity: 0.55 }), { quiet: true });
      A.draw((s, { px }) => {
        const p = wander(s.kind, s.seed);
        /* Above 1024 steps the extra points fall inside one pixel. */
        const n = min(1024, s.steps);
        const points = range(n + 1).map(i => px(i / n, s.scale * p[i * (p.length - 1) / n]));
        return [{ d: pathOf(points), hue: 'persimmon', stroke: 'hue', width: s.steps > 256 ? 1.5 : 2.75 }, n <= 32 ? { d: specks(points), hue: 'persimmon', stroke: 'hue', width: 8 } : null];
      }, { quiet: true, key: true });
      A.title(s => (s.steps === 1 ? 'One step' : `${num(s.steps, 0)} steps`), { corner: 'nw', hue: 'persimmon' });
      B.segment([0, 0], s => [1, s.aim], { stroke: 'muted', width: 2.5, dash: '3 7', show: s => s.kind === 'brownian' && s.told });
      B.draw((s, { px }) => { const n = s.steps; const every = max(1, n / 1024); const out = [px(0, 0)]; for (let i = every; i <= n; i += every) { if (n <= 64) out.push(px(i / n, s.scale * s.scale * s.squares[i - 1])); out.push(px(i / n, s.scale * s.scale * s.squares[i])); } return { d: pathOf(out), hue: 'cobalt', stroke: 'hue', width: 3.25 }; }, { key: true });
      B.title('Squares, added up', { corner: 'nw', hue: 'cobalt' });
      C.bars(s => range(LEVELS + 1).map(k => ({ x: k, width: 0.86, y: s.scale * variation(wander(s.kind, s.seed), k).size, hue: 'persimmon', fill: k === s.level ? 'solid' : 0.24 })), { gap: 1.5, round: 3 });
      C.title('Sizes, added up', { corner: 'nw', hue: 'persimmon' });
      edgeNumbers(fig, C, { x: s => { const m = C.map(s); return [0, 4, 8, 12].filter(k => abs(k - s.level) * m.sx > 24 || s.size * m.sy > 18).map(k => [k, num(pow(2, k), 0)]); } });
      C.knob('level', s => [s.level, max(s.size, 0)], p => round(p[0]), { axis: 'x', snap: 1, step: 1, hue: 'persimmon', name: 'Halvings of the time step', valueText: s => `${s.steps} steps` });
    }
  }));

  /* ---------- The Black-Scholes curve ---------- */
  const SPOTS = [50, 150];
  W.register(Object.assign(stage(430, 402), {
    id: 'fin.bs-curve',
    title: 'The value of an option before its end',
    tags: ['finance', 'options', 'black-scholes', 'delta', 'time value', 'quant-stochastic::ito-diffusion-black-scholes'],
    params: {
      kind: { default: 'call', options: ['call', 'put'], label: 'Option' },
      spot: { default: 110, min: 50, max: 150, step: 1, label: 'Share price now' },
      tau: { default: 1, min: 0, max: 2, step: 0.01, label: 'Years to the end' },
      vol: { default: 0.2, min: 0.05, max: 0.6, step: 0.01, label: 'Volatility' },
      strike: { default: 100, min: 80, max: 120, step: 5, label: 'Strike' },
      rate: { default: 0.05, min: 0, max: 0.1, step: 0.01, label: 'Yearly interest rate' }
    },
    derive(s) {
      const v = blackScholes(s.kind, s.spot, s.strike, s.tau, s.vol, s.rate);
      const now = payoff(s.kind, s.spot, s.strike);
      return { price: v.price, delta: v.delta, gamma: v.gamma, theta: v.theta, now, extra: v.price - now };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Option', hideLabel: true, options: [{ value: 'call', label: 'Call' }, { value: 'put', label: 'Put' }], animate: null },
      { type: 'play', key: 'tau', id: 'pass', label: 'Let time pass', from: 2, to: 0, duration: 7000 },
      { type: 'slider', key: 'tau', label: R`Years to the end $\tau$`, digits: 2 },
      { type: 'slider', key: 'vol', label: R`Volatility $\sigma$`, digits: 2, hue: 'persimmon' }
    ],
    readout: [
      { label: 'Value', value: s => num(s.price), hue: 'cobalt' },
      { label: R`Slope $\Delta$`, value: s => num(s.delta, 3), hue: 'persimmon' },
      { label: 'Value above the payoff now', value: s => num(s.extra) }
    ],
    describe: s => `The Black-Scholes value of a European ${s.kind} with strike ${num(s.strike, 0)} against the share price, ${num(s.tau)} years before its end, with volatility ${num(s.vol)} and interest rate ${percent(s.rate)}. At a share price of ${num(s.spot, 0)} the option is worth ${num(s.price)}. Its payoff right now would be ${num(s.now, 0)}, so time adds ${num(s.extra)}. The curve has slope ${num(s.delta, 3)} there. That is the number of shares that copies the option for a moment. In this model the volatility is constant and the price never jumps. As time runs out, the curve falls onto the broken line of the payoff.`,
    goals: {
      half: { prompt: 'Find a share price at which the call behaves like half a share.', check: s => s.kind === 'call' && s.tau > 0.02 && abs(s.delta - 0.5) < 0.012, solution: s => { const at = q => clamp(round(q.strike * exp(-(q.rate + q.vol * q.vol / 2) * q.tau)), 50, 150); const now = Object.assign({}, s, { kind: 'call' }); const spot = at(now); return s.tau > 0.1 && abs(blackScholes('call', spot, s.strike, s.tau, s.vol, s.rate).delta - 0.5) < 0.012 ? { kind: 'call', spot } : { kind: 'call', strike: 100, tau: 1, vol: 0.2, rate: 0.05, spot: 93 }; } },
      expire: { prompt: 'Let time run out, and watch the curve fall onto the payoff.', check: s => s.tau < 0.015, solution: { tau: 0 } },
      share: { prompt: 'Find a call that moves almost like the share: a slope above 0.98 with at least half a year to go.', check: s => s.kind === 'call' && s.tau >= 0.5 && s.delta > 0.98, solution: { kind: 'call', strike: 80, tau: 1, vol: 0.2, spot: 145 } },
      under: { prompt: 'Find a European put that is worth at least 1 less than its payoff right now.', check: s => s.kind === 'put' && s.extra < -1, solution: { kind: 'put', strike: 100, tau: 1, vol: 0.2, rate: 0.05, spot: 60 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.64);
      const A = plot(fig, { box: topBox, x: SPOTS, y: [-6, 66], pad: { l: 34, r: 14, t: 12, b: 6 } });
      const B = plot(fig, { box: lowBox, x: SPOTS, y: s => (s.kind === 'put' ? [-1.12, 0.3] : [-0.12, 1.3]), pad: { l: 34, r: 14, t: 10, b: 6 } });
      A.frame({ yAxis: false, step: [25, 20], numbers: [], xLabel: 'S' });
      B.frame({ yAxis: false, step: [25, 0.5], numbers: [] });
      edgeNumbers(fig, A, { y: [[20, '20'], [40, '40'], [60, '60']], inset: 28, head: s => (s.kind === 'call' ? 34 : 0) });
      edgeNumbers(fig, B, { x: [75, 100, 125].map(v => [v, String(v)]), y: s => (s.kind === 'put' ? [[-0.5, num(-0.5, 1)], [-1, num(-1, 0)]] : [[0.5, '0.5'], [1, '1']]), inset: 30, head: 34 });
      const value = (x, s) => blackScholes(s.kind, x, s.strike, s.tau, s.vol, s.rate).price;
      A.area(value, (x, s) => payoff(s.kind, x, s.strike), SPOTS, { hue: 'cobalt', hueBelow: 'rose', fill: 0.2 });
      A.curve((x, s) => payoff(s.kind, x, s.strike), { stroke: 'ink', width: 2.25, dash: '3 6' });
      A.curve(value, { hue: 'cobalt', width: 4, key: true });
      A.segment(s => [s.spot - 24, s.price - 24 * s.delta], s => [s.spot + 24, s.price + 24 * s.delta], { hue: 'persimmon', stroke: 'hue', width: 2.75 });
      A.title('Value now; dotted: payoff', { corner: 'nw', hue: 'cobalt', show: s => s.kind === 'call' });
      A.title('Value now; dotted: payoff', { corner: 'ne', hue: 'cobalt', show: s => s.kind === 'put' });
      B.curve((x, s) => blackScholes(s.kind, x, s.strike, s.tau, s.vol, s.rate).delta, { hue: 'persimmon', width: 3.5 });
      B.segment(s => [s.spot, 0], s => [s.spot, s.delta], { hue: 'persimmon', stroke: 'hue', width: 1.75, dash: '2 5' });
      B.point(s => [s.spot, s.delta], { hue: 'persimmon', r: 6.5 });
      B.title(R`Slope $\Delta$ of the curve above`, { corner: 'nw', hue: 'persimmon' });
      A.knob('spot', s => [s.spot, min(s.price, 62)], p => p[0], { axis: 'x', snap: 1, step: 1, hue: 'cobalt', name: 'Share price', valueText: s => `share ${num(s.spot, 0)}, option ${num(s.price)}, slope ${num(s.delta)}` });
    }
  }));

  /* ====================================================================================================
     Simulation, inference, and series
     ==================================================================================================== */

  /* ---------- Monte Carlo error ---------- */
  const METHODS = ['plain', 'antithetic', 'control'];
  const METHOD_HUES = { plain: 'ink', antithetic: 'cobalt', control: 'persimmon' };
  const METHOD_NAMES = { plain: 'independent draws', antithetic: 'antithetic pairs', control: 'a control variate' };
  const evenly = v => 2 * round(v / 2);
  W.register(Object.assign(stage(430, 402), {
    id: 'fin.monte-carlo',
    title: 'Error against effort',
    tags: ['finance', 'monte carlo', 'standard error', 'variance reduction', 'antithetic', 'control variate', 'quant-stochastic::monte-carlo-variance-reduction'],
    params: {
      payoff: { default: 'call', options: ['call', 'square'], label: 'Payoff' },
      method: { default: 'plain', options: METHODS, label: 'Method' },
      n: { default: 100, min: 10, max: DRAWS, step: 2, discrete: true, label: 'Number of draws' },
      ahead: { default: true, label: 'Draw the error of the other methods too' },
      seed: seedParam
    },
    derive(s) {
      const f = simFacts(s.payoff);
      const k = simFactor(s.payoff, s.method);
      return { exact: f.exact, error: f.sd * k / sqrt(s.n), plainError: f.sd / sqrt(s.n), saving: 1 / max(1e-9, k * k), estimate: simRun(s.payoff, s.method, s.seed, 0)[clamp(floor(s.n / 2), 1, DRAWS / 2) - 1] };
    },
    controls: [
      { type: 'segmented', key: 'method', label: 'Method', hideLabel: true, options: [{ value: 'plain', label: 'Independent' }, { value: 'antithetic', label: 'Antithetic' }, { value: 'control', label: 'Control' }], animate: null },
      { type: 'segmented', key: 'payoff', label: 'Payoff', options: [{ value: 'call', label: 'Call' }, { value: 'square', label: '$Z^2$' }], animate: null },
      { type: 'button', id: 'four', label: '4 times the draws', set: s => ({ n: min(DRAWS, 4 * s.n) }), animate: null },
      newSample('New run')
    ],
    readout: [
      { label: 'Draws', value: s => num(s.n, 0) },
      { label: 'Estimate', value: s => num(s.estimate, 3), hue: 'cobalt' },
      { label: 'Exact', value: s => num(s.exact, 3) },
      { label: 'Standard error', value: s => tiny(s.error), hue: 'persimmon' }
    ],
    describe: s => `A simulated mean against the number of draws on a logarithmic axis, for ${s.payoff === 'call' ? 'the discounted payoff of a call with strike 100, one year, volatility 20% and rate 5%' : 'the square of a standard normal number'}. The method uses ${METHOD_NAMES[s.method]}. After ${s.n} draws the estimate is ${num(s.estimate, 3)}, the exact value is ${num(s.exact, 3)}, and the standard error is ${tiny(s.error)}. Independent draws would give ${tiny(s.plainError)}. The error falls like one over the square root of the number of draws for every method, so half the error costs four times the draws. ${s.method === 'antithetic' && s.payoff === 'square' ? 'Here the pairs Z and minus Z give the same payoff twice, so half of the work is wasted.' : ''}`,
    goals: {
      quarter: { prompt: 'With independent draws, bring the standard error to a quarter of its value at 100 draws.', check: s => s.method === 'plain' && abs(s.n - 1600) <= 90, solution: { method: 'plain', n: 1600 } },
      smart: { prompt: 'Price the call with a standard error below 0.15, using at most 2000 draws.', check: s => s.payoff === 'call' && s.n <= 2000 && s.error < 0.15, solution: { payoff: 'call', method: 'control', n: 2000 } },
      waste: { prompt: 'Find a case in which antithetic pairs make the error larger.', check: s => s.method === 'antithetic' && s.error > 1.01 * s.plainError, solution: { payoff: 'square', method: 'antithetic' } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.56);
      const X = [0.94, 4.04];
      const A = plot(fig, { box: topBox, x: X, y: s => { const f = simFacts(s.payoff); return [f.exact - 0.72 * f.sd, f.exact + 0.9 * f.sd]; }, pad: { l: 40, r: 18, t: 10, b: 10 } });
      const lows = s => { const f = simFacts(s.payoff); const k = min(...METHODS.map(m => simFactor(s.payoff, m))); return [log10(f.sd * k / 100) - 0.4, log10(f.sd * max(...METHODS.map(m => simFactor(s.payoff, m))) / sqrt(10)) + 0.42]; };
      const B = plot(fig, { box: lowBox, x: X, y: lows, pad: { l: 40, r: 18, t: 12, b: 6 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      const checks = Array.from(new Set(range(91).map(i => evenly(pow(10, 1 + 3 * i / 90)))));
      const line = (P, s, ps, run) => pathOf(checks.map(n => ps.px(log10(n), simRun(s.payoff, s.method, s.seed, run)[n / 2 - 1])));
      A.draw((s, ps) => {
        const f = simFacts(s.payoff);
        const e = n => 1.96 * f.sd * simFactor(s.payoff, s.method) / sqrt(n);
        const xs = range(61).map(i => 1 + 3 * i / 60);
        return { d: pathOf(xs.map(x => ps.px(x, f.exact + e(pow(10, x)))).concat(xs.slice().reverse().map(x => ps.px(x, f.exact - e(pow(10, x))))), true), hue: METHOD_HUES[s.method], fill: 0.16, stroke: false };
      }, { quiet: true, layer: 'fill' });
      A.segment(s => [X[0], s.exact], s => [X[1], s.exact], { stroke: 'ink', width: 1.75, dash: '2 6' });
      A.draw((s, ps) => ({ d: range(6).map(i => line(A, s, ps, i + 1)).join(''), stroke: 'muted', width: 1.25, opacity: 0.6 }), { quiet: true });
      A.draw((s, ps) => ({ d: line(A, s, ps, 0), hue: METHOD_HUES[s.method], stroke: s.method === 'plain' ? 'ink' : 'hue', width: 3 }), { quiet: true, key: true });
      A.point(s => [log10(s.n), s.estimate], { hue: METHOD_HUES.antithetic, r: 6.5 });
      edgeNumbers(fig, A, { y: s => { const f = simFacts(s.payoff); const st = s.payoff === 'call' ? 5 : 0.5; return range(5).map(i => (floor(f.exact / st) - 1 + i) * st).filter(v => v > f.exact - 0.66 * f.sd && v < f.exact + 0.75 * f.sd).map(v => [v, short(v)]); }, inset: 34 });
      A.title(() => (fig.width < 400 ? 'Seven runs; band: 95%' : 'Seven runs of the simulation; 95% stay in the band'), { corner: 'ne' });
      METHODS.forEach(m => {
        const at = (s, x) => log10(simFacts(s.payoff).sd * simFactor(s.payoff, m)) - x / 2;
        B.segment(s => [1, at(s, 1)], s => [4, at(s, 4)], { hue: METHOD_HUES[m], stroke: m === 'plain' ? 'ink' : 'hue', width: s => (s.method === m ? 4 : 1.75), dash: s => (s.method === m ? null : '6 6'), show: s => s.ahead || s.method === m });
      });
      B.title(R`Standard error, slope $-\frac12$`, { corner: 'ne' });
      edgeNumbers(fig, B, { x: [1, 2, 3, 4].map(k => [k === 4 ? 3.9 : k === 1 ? 1.03 : k, ['10', '100', '1000', '10 000'][k - 1]]), y: s => { const [lo, hi] = B.map(s).y; return [-2, -1, 0, 1].filter(k => k > lo + 0.12 && k < hi - 0.15).map(k => [k, ['0.01', '0.1', '1', '10'][k + 2]]); }, inset: 34 });
      B.knob('n', s => [log10(s.n), log10(s.error)], null, { to: p => ({ n: clamp(evenly(pow(10, clamp(p[0], 1, 4))), 10, DRAWS) }), step: [0.1, 0.1], hue: 'rose', name: 'Number of draws', valueText: s => `${s.n} draws, standard error ${tiny(s.error)}` });
    }
  }));

  /* ---------- A likelihood that sharpens ---------- */
  const RATES = [0, 3.2];
  const dataOf = (s, n = s.n) => waits(s.seed).slice(0, n);
  W.register(Object.assign(stage(420, 402), {
    id: 'fin.likelihood',
    title: 'More data, sharper peak',
    tags: ['finance', 'statistics', 'maximum likelihood', 'fisher information', 'score', 'quant-stochastic::statistical-inference-rigor'],
    params: {
      n: { default: 10, min: 4, max: 200, step: 1, discrete: true, label: 'Number of waiting times' },
      rate: { default: 1.8, min: 0.1, max: 3.1, step: 0.02, label: 'Rate to test' },
      seed: seedParam
    },
    derive(s) {
      const sum = total(dataOf(s));
      const best = s.n / sum;
      return { sum, best, level: likelihood(s.rate, s.n, sum), score: score(s.rate, s.n, sum), info: s.n / (best * best), error: best / sqrt(s.n) };
    },
    controls: [
      { type: 'slider', key: 'n', label: 'Waits $n$', digits: 0 },
      { type: 'slider', key: 'rate', label: R`Rate $\lambda$`, digits: 2, hue: 'persimmon' },
      newSample('New sample')
    ],
    readout: [
      { label: R`Best rate $\hat\lambda = 1/\bar x$`, value: s => num(s.best), hue: 'cobalt' },
      { label: 'Score here', value: s => num(s.score, 1), hue: 'persimmon' },
      { label: 'Information', value: s => num(s.info, 1) },
      { label: 'Standard error', value: s => num(s.error, 3) }
    ],
    describe: s => `${s.n} waiting times with sum ${num(s.sum)} are drawn from an exponential law with rate 1. Below them is the log-likelihood of every rate, measured from its peak. The peak lies at ${num(s.best)}, one over the average wait. At the tested rate ${num(s.rate)} the log-likelihood is ${num(-s.level)} below the peak, and its slope, the score, is ${num(s.score, 1)}. The curvature at the peak is the information, ${num(s.info, 1)}, so the standard error is ${num(s.error, 3)}. It shrinks like one over the square root of the number of waits.`,
    goals: {
      peak: { prompt: 'Find the rate at which the score is zero.', check: s => abs(s.rate - s.best) < 0.02, solution: s => (s.best <= 3.1 ? { rate: tidy(s.best, 0.02) } : { seed: 1, n: 10, rate: tidy(10 / total(waits(1).slice(0, 10)), 0.02) }) },
      sharp: { prompt: 'Collect enough waits for a standard error below 0.1.', check: s => s.error < 0.1, solution: { n: 200 } },
      doubt: { prompt: 'With at least 100 waits, find a rate that lies 2 or more below the peak of the log-likelihood.', check: s => s.n >= 100 && s.level < -2, solution: { n: 200, rate: 1.8 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.34);
      const A = plot(fig, { box: topBox, x: [0, 4.6], y: [-0.2, 1.75], pad: { l: 12, r: 12, t: 10, b: 6 } });
      const B = plot(fig, { box: lowBox, x: RATES, y: [-6.2, 1.5], pad: { l: 32, r: 16, t: 8, b: 8 } });
      A.frame({ grid: false, yAxis: false, step: 1, numbers: ['x'], xLabel: 'x' });
      B.frame({ yAxis: false, step: [1, 2], numbers: [], start: 32 });
      A.area((x, s) => s.rate * exp(-s.rate * x), 0, [0, 4.6], { hue: 'persimmon', fill: 0.14 });
      A.curve((x, s) => s.rate * exp(-s.rate * x), { hue: 'persimmon', width: 2.75, domain: [0, 4.6] });
      A.draw((s, { px }) => ({ d: specks(dataOf(s).filter(x => x < 4.6).map(x => px(x, 0.075))), hue: 'cobalt', stroke: 'hue', width: s.n > 60 ? 7 : 10, opacity: s.n > 60 ? 0.5 : 0.75 }), { quiet: true, layer: 'front' });
      A.title(s => (fig.width < 400 ? `${s.n} waits; curve: tested rate` : `${s.n} waits, and the density for the rate under test`), { corner: 'ne' });
      edgeNumbers(fig, B, { x: [1, 2, 3].map(v => [v, String(v)]), y: [0, -2, -4, -6].map(v => [v, num(v, 0)]), inset: 26 });
      /* Two standard errors on each side of the peak. */
      B.draw((s, { X, Y, m }) => ({ d: `M${X(max(0, s.best - 2 * s.error))} ${Y(m.y[1])}H${X(s.best + 2 * s.error)}V${Y(m.y[0])}H${X(max(0, s.best - 2 * s.error))}Z`, hue: 'cobalt', fill: 0.12, stroke: false }), { quiet: true, layer: 'fill' });
      B.segment(s => [s.best, B.map(s).y[0]], s => [s.best, 0], { hue: 'cobalt', stroke: 'hue', width: 1.75, dash: '2 6', show: s => s.best < 3.2 });
      B.curve((x, s) => (x > 0.004 ? likelihood(x, s.n, s.sum) : NaN), { hue: 'cobalt', width: 4, domain: RATES, key: true });
      const seen = s => max(s.level, -5.6);
      const half = s => { const m = B.map(s); return 46 / hypot(m.sx, s.score * m.sy); };
      B.segment(s => [s.rate - half(s), s.level - half(s) * s.score], s => [s.rate + half(s), s.level + half(s) * s.score], { hue: 'persimmon', stroke: 'hue', width: 3, show: s => s.level > -5.6 });
      B.title(() => (fig.width < 400 ? R`$\ell(\lambda)$ from its peak` : R`Log-likelihood $\ell(\lambda)$ from its peak; band: two standard errors`), { corner: 'ne', hue: 'cobalt' });
      B.knob('rate', s => [s.rate, seen(s)], p => p[0], { axis: 'x', snap: 0.02, step: 0.02, hue: 'persimmon', name: 'Rate to test', valueText: s => `rate ${num(s.rate)}, score ${num(s.score, 1)}` });
    }
  }));

  /* ---------- Memory in a series, and a false match ---------- */
  const LAGS = 24;
  const seriesOf = (s, stream) => { const list = memory(tidy(s.phi, 0.01), s.seed, stream); return s.diff ? changes(list) : list; };
  const pairOf = s => regress(seriesOf(s, 0), seriesOf(s, 1));
  const falseSeed = s => [s.seed].concat(range(200).map(i => i + 1)).find(seed => regress(memory(1, seed, 0), memory(1, seed, 1)).fit > 0.6);
  W.register(Object.assign(stage(430, 402), {
    id: 'fin.autocorrelation',
    title: 'How long does a shock last?',
    tags: ['finance', 'time series', 'autoregressive process', 'random walk', 'spurious regression', 'stationarity', 'quant-stochastic::time-series-stationarity'],
    params: {
      view: { default: 'memory', options: ['memory', 'pair'], label: 'View' },
      phi: { default: 0.8, min: -0.9, max: 1, step: 0.05, label: 'Memory of the series' },
      diff: { default: false, label: 'Look at the changes' },
      seed: seedParam
    },
    derive(s) {
      const x = seriesOf(s, 0);
      const phi = tidy(s.phi, 0.01);
      const pair = s.view === 'pair' ? pairOf(s) : { fit: 0, t: 0, slope: 0, start: 0 };
      return { first: correlogram(x, 1)[1], lasting: phi < 1 ? 1 / sqrt(1 - phi * phi) : 0, unit: phi >= 1, fit: pair.fit, t: pair.t, slope: pair.slope, begin: pair.start };
    },
    controls: [
      { type: 'segmented', key: 'view', label: 'View', hideLabel: true, options: [{ value: 'memory', label: 'One series' }, { value: 'pair', label: 'Two unrelated series' }], animate: null },
      { type: 'slider', key: 'phi', label: R`Memory $\phi$`, digits: 2, animate: null },
      { type: 'toggle', key: 'diff', label: 'Take differences', hue: 'persimmon' },
      newSample('New run')
    ],
    readout: [
      { label: 'Correlation one step apart', value: s => num(s.first), hue: 'cobalt', show: s => s.view === 'memory' },
      { label: 'Lasting spread', value: s => (s.unit ? 'none, it grows' : num(s.lasting)), show: s => s.view === 'memory' },
      { label: '$R^2$', value: s => num(s.fit), hue: 'persimmon', show: s => s.view === 'pair' },
      { label: 'Naive $t$ value', value: s => num(s.t, 1), show: s => s.view === 'pair' }
    ],
    describe: s => `${s.view === 'memory' ? 'One series' : 'Two series that share no cause'} of ${LENGTH} steps. Each value is ${num(s.phi)} times the one before, plus a fresh shock of spread 1.${s.diff ? ' The figure shows the changes from step to step.' : ''} ${s.view === 'memory' ? `The correlation of neighbors is ${num(s.first)}. ${s.unit ? 'With memory 1 the series is a random walk: a shock never fades, the variance grows with time, and the series is not stationary.' : `The correlation fades by the factor ${num(s.phi)} per step, and the spread settles at ${num(s.lasting)}.`}` : `A straight-line fit of one on the other has R squared ${num(s.fit)} and a naive t value of ${num(s.t, 1)}. ${s.unit && !s.diff ? 'Two random walks often look related by accident. Their differences show no link.' : 'The usual t value is only fair when the errors are independent.'}`}`,
    goals: {
      white: { prompt: 'Remove the memory, so that one step tells nothing about the next.', check: s => s.view === 'memory' && !s.diff && abs(s.phi) < 0.01, solution: { view: 'memory', phi: 0, diff: false } },
      walk: { prompt: 'Find the memory at which the series has no lasting spread.', check: s => s.unit && !s.diff, solution: { phi: 1, diff: false } },
      match: { prompt: 'Two unrelated random walks: find a run with $R^2$ above 0.6.', check: s => s.view === 'pair' && s.unit && !s.diff && s.fit > 0.6, solution: s => ({ view: 'pair', phi: 1, diff: false, seed: falseSeed(s) }) },
      cure: { prompt: 'Two unrelated random walks: make the false link disappear without a new run.', check: s => s.view === 'pair' && s.unit && s.diff && s.fit < 0.06, solution: { view: 'pair', phi: 1, diff: true } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.44);
      const one = s => s.view === 'memory';
      const two = s => s.view === 'pair';
      const span = list => { let far = 0; list.forEach(v => { far = max(far, abs(v)); }); return max(3, far); };
      const reach = s => { const far = max(span(seriesOf(s, 0)), two(s) ? span(seriesOf(s, 1)) : 0); return [-1.06 * far, 1.42 * far]; };
      const A = plot(fig, { box: topBox, x: [0, LENGTH], y: reach, pad: { l: 12, r: 12, t: 8, b: 8 } });
      const B = plot(fig, { box: lowBox, x: [-0.4, LAGS + 0.9], y: [-1.12, 1.35], pad: { l: 34, r: 12, t: 10, b: 8 } });
      A.frame({ grid: false, yAxis: false, numbers: false, step: 100 });
      const line = (P, s, stream) => ({ px }) => pathOf(seriesOf(s, stream).map((v, i) => px(i, v)));
      A.draw((s, ps) => (two(s) ? { d: line(A, s, 1)(ps), hue: 'persimmon', stroke: 'hue', width: 1.75 } : null), { quiet: true });
      A.draw((s, ps) => ({ d: line(A, s, 0)(ps), hue: 'cobalt', stroke: 'hue', width: 1.75 }), { quiet: true });
      A.title(s => (s.diff ? 'Changes from step to step' : two(s) ? 'Two series with separate shocks' : s.unit ? 'A random walk' : 'The series over time'), { corner: 'nw' });
      B.frame({ grid: false, yAxis: false, numbers: false, step: LAGS + 2, show: one, start: 33 });
      B.draw((s, { X, Y }) => {
        if (!one(s)) return null;
        const e = 1.96 / sqrt(LENGTH);
        return { d: `M${X(-0.4)} ${Y(e)}H${X(LAGS + 0.9)}V${Y(-e)}H${X(-0.4)}Z`, stroke: 'muted', width: 1.25, dash: '3 5', fill: 0.12 };
      }, { quiet: true, layer: 'fill' });
      B.bars(s => (one(s) ? correlogram(seriesOf(s, 0), LAGS).map((v, k) => ({ x: k, y: v, width: 0.62, hue: 'cobalt', fill: 0.75 })) : []), { gap: 0, round: 2 });
      B.dots(s => (one(s) && !s.diff ? range(LAGS + 1).map(k => ({ x: k, y: pow(tidy(s.phi, 0.01), k), r: 3.4, hue: 'persimmon' })) : []));
      edgeNumbers(fig, B, { y: [[1, '1'], [0, '0'], [-1, num(-1, 0)]], inset: 27, show: one });
      /* With a long memory the dots stay near the top, so the caption moves to the foot. */
      const lasting = s => !s.diff && s.phi > 0.9;
      const caption = s => (s.diff ? 'Correlation at each distance' : fig.width < 400 ? R`Correlation; dots: $\phi^k$` : R`Correlation at each distance; dots: the rule $\phi^k$`);
      B.title(caption, { corner: 'ne', hue: 'cobalt', show: s => one(s) && !lasting(s) });
      B.title(caption, { corner: 'se', hue: 'cobalt', show: s => one(s) && lasting(s) });
      B.knob('phi', s => [1, s.phi], p => p[1], { axis: 'y', snap: 0.05, step: 0.05, hue: 'persimmon', name: 'Memory', valueText: s => `memory ${num(s.phi)}`, show: s => one(s) && !s.diff });
      /* The scatter of one series on the other. */
      const C = plot(fig, { box: lowBox, x: s => { const far = span(seriesOf(s, 0)); return [-far, far]; }, y: s => { const far = span(seriesOf(s, 1)); return [-far, 1.35 * far]; }, pad: { l: 14, r: 14, t: 10, b: 10 } });
      C.frame({ grid: false, xAxis: false, yAxis: false, show: two });
      C.draw((s, { px }) => { if (!two(s)) return null; const y = seriesOf(s, 1); return { d: specks(seriesOf(s, 0).map((v, i) => px(v, y[i]))), stroke: 'muted', width: 5, opacity: 0.6 }; }, { quiet: true });
      C.curve((x, s) => s.begin + s.slope * x, { hue: 'persimmon', width: 4, show: two, key: true });
      C.title(s => `One against the other: $R^2 = ${num(s.fit)}$`, { corner: 'nw', hue: 'persimmon', show: two });
    }
  }));

  /* ---------- Convex or not ---------- */
  const spotX = [-EDGE, EDGE];
  const walkOf = s => walkDown(s.shape, s.start, s.step, s.count);
  W.register(Object.assign(stage(380, 340), {
    id: 'fin.convex',
    title: 'Chords, steps, and walls',
    tags: ['finance', 'optimization', 'convexity', 'gradient descent', 'constraint', 'dual price', 'quant-stochastic::applied-convex-optimization'],
    params: {
      mode: { default: 'chord', options: ['chord', 'descent', 'wall'], label: 'View' },
      shape: { default: 'bowl', options: ['bowl', 'wavy'], label: 'Function' },
      left: { default: -2.4, min: -3, max: 3, step: 0.1, label: 'Left end of the chord' },
      right: { default: 1.6, min: -3, max: 3, step: 0.1, label: 'Right end of the chord' },
      start: { default: 2.6, min: -2.9, max: 2.9, step: 0.1, label: 'Start of the walk' },
      step: { default: 0.3, min: 0.05, max: 2.5, step: 0.05, label: 'Step size' },
      count: { default: 0, min: 0, max: 20, step: 1, discrete: true, label: 'Steps taken' },
      wall: { default: 1, min: -2.8, max: 2.8, step: 0.1, label: 'Place of the wall' }
    },
    derive(s) {
      const path = walkOf(s);
      const w = walled(s.shape, tidy(s.wall, 0.01));
      return { gap: abs(s.left - s.right) < 0.05 ? 0 : chordGap(s.shape, s.left, s.right), path, here: path[path.length - 1], lost: abs(path[path.length - 1]) > EDGE, climbs: path.length > 1 && path.every((x, i) => i === 0 || HILLS[s.shape].f(x) > HILLS[s.shape].f(path[i - 1]) + 1e-9), best: w.best, least: w.value, price: w.price, held: w.held };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'View', hideLabel: true, options: [{ value: 'chord', label: 'Chord' }, { value: 'descent', label: 'Descent' }, { value: 'wall', label: 'Wall' }], animate: null },
      { type: 'segmented', key: 'shape', label: 'Function', options: [{ value: 'bowl', label: 'Bowl' }, { value: 'wavy', label: 'Two valleys' }], animate: null },
      { type: 'slider', key: 'step', label: R`Step size $\eta$`, digits: 2, hue: 'persimmon', show: s => s.mode === 'descent' },
      { type: 'button', id: 'go', label: 'One step', set: s => ({ count: min(20, s.count + 1) }), animate: null, show: s => s.mode === 'descent' },
      { type: 'button', id: 'back', label: 'Back to the start', set: { count: 0 }, animate: null, show: s => s.mode === 'descent' }
    ],
    readout: [
      { label: 'Smallest gap under the chord', value: s => num(s.gap), hue: 'persimmon', show: s => s.mode === 'chord' },
      { label: 'Steps', value: s => num(s.count, 0), show: s => s.mode === 'descent' },
      { label: 'Now at', value: s => (s.lost ? 'outside' : num(s.here)), hue: 'persimmon', show: s => s.mode === 'descent' },
      { label: 'Least value allowed', value: s => num(s.least), hue: 'cobalt', show: s => s.mode === 'wall' },
      { label: R`Price $\lambda$ of the wall`, value: s => num(s.price), hue: 'persimmon', show: s => s.mode === 'wall' }
    ],
    describe: s => `${s.shape === 'bowl' ? 'A convex bowl with its lowest point at 0.' : 'A curve with two valleys, the deeper one on the left.'} ${s.mode === 'chord' ? `A chord joins the points at ${num(s.left)} and ${num(s.right)}. ${s.gap < -0.005 ? `It dips ${num(-s.gap)} below the graph, so the function is not convex.` : 'It stays on or above the graph.'}` : s.mode === 'descent' ? `Gradient descent starts at ${num(s.start)} with step size ${num(s.step)}. After ${s.count} steps it is ${s.lost ? 'outside the picture: the steps are too long and the walk diverges' : `at ${num(s.here)}, where the slope is ${num(HILLS[s.shape].slope(s.here))}`}.` : `A wall forbids every x below ${num(s.wall)}. The lowest allowed point is ${num(s.best)} with value ${num(s.least)}. ${s.held ? `The wall holds it back. Its price is ${num(s.price)}: moving the wall left by a small amount lowers the least value by that rate.` : 'The wall does not touch it, so its price is zero.'}`}`,
    goals: {
      below: { prompt: 'Find a function and a chord that dips below the graph.', check: s => s.mode === 'chord' && s.gap < -0.05, solution: { mode: 'chord', shape: 'wavy', left: -2, right: 2 } },
      once: { prompt: 'In the bowl, choose the step size that reaches the lowest point in a single step.', check: s => s.mode === 'descent' && s.shape === 'bowl' && s.count === 1 && abs(s.start) > 0.5 && abs(s.here) < 0.02, solution: s => Object.assign({ mode: 'descent', shape: 'bowl', step: 1, count: 1 }, abs(s.start) > 0.5 ? {} : { start: 2 }) },
      diverge: { prompt: 'In the bowl, make every step land farther away than the one before.', check: s => s.mode === 'descent' && s.shape === 'bowl' && s.count >= 2 && s.path.length > 2 && s.path.every((x, i, all) => i === 0 || abs(x) > abs(all[i - 1]) + 1e-6), solution: { mode: 'descent', shape: 'bowl', start: 1.2, step: 2.2, count: 4 } },
      trap: { prompt: 'With two valleys, choose a start from which descent settles in the shallower one.', check: s => s.mode === 'descent' && s.shape === 'wavy' && s.count >= 10 && !s.lost && s.here > 1 && abs(HILLS.wavy.slope(s.here)) < 0.05, solution: { mode: 'descent', shape: 'wavy', start: 2.6, step: 0.2, count: 20 } },
      free: { prompt: 'Move the wall until its price is zero.', check: s => s.mode === 'wall' && s.price < 1e-9, solution: { mode: 'wall', shape: 'bowl', wall: -1 } }
    },
    build(fig) {
      const P = plot(fig, { box: (w, h) => [0, 0, w, h], x: [-3.15, 3.15], y: [-0.75, 6], pad: { l: 12, r: 12, t: 12, b: 6 } });
      P.frame({ step: [1, 2], numbers: ['x'], yAxis: false, xLabel: 'x' });
      const f = (x, s) => HILLS[s.shape].f(x);
      const [chord, descent, wall] = ['chord', 'descent', 'wall'].map(mode => s => s.mode === mode);
      P.draw((s, { X, Y, m }) => (wall(s) ? { d: `M${X(m.x[0])} ${Y(m.y[1])}H${X(s.wall)}V${Y(m.y[0])}H${X(m.x[0])}Z`, fill: 'hatch', hue: 'muted', stroke: false } : null), { quiet: true, layer: 'fill' });
      P.area((x, s) => lerp(f(s.left, s), f(s.right, s), (x - s.left) / (s.right - s.left || 1)), f, s => [s.left, s.right], { hue: 'teal', hueBelow: 'rose', fill: 0.3, show: s => chord(s) && abs(s.left - s.right) > 0.05 });
      P.curve(f, { hue: 'cobalt', width: 4, domain: spotX, key: true });
      P.segment(s => [s.left, f(s.left, s)], s => [s.right, f(s.right, s)], { hue: 'persimmon', stroke: 'hue', width: 3.25, show: chord });
      P.segment(s => [s.wall, P.map(s).y[0]], s => { const m = P.map(s); return [s.wall, m.y[1] - 32 / m.sy]; }, { stroke: 'ink', width: 3, show: wall });
      const tilt = (x, k, reach) => s => { const m = P.map(s); const h = reach / hypot(m.sx, k(s) * m.sy); return [-1, 1].map(side => [x(s) + side * h, f(x(s), s) + side * h * k(s)]); };
      const touch = tilt(s => s.best, s => (s.held ? s.price : 0), 62);
      P.segment(s => touch(s)[0], s => touch(s)[1], { hue: 'persimmon', stroke: 'hue', width: 3.25, show: wall });
      P.point(s => [s.best, s.least], { hue: 'persimmon', r: 7.5, show: wall });
      /* The price hangs at the top of the wall, on the side where the graph is low. */
      P.label(s => { const m = P.map(s); return [s.wall, m.y[1] - 46 / m.sy]; }, s => R`\lambda=${num(s.price)}`, { hue: 'persimmon', prefer: s => (s.wall < 0 ? 'e' : 'w'), r: 10, priority: 4, show: wall });
      /* Each step follows the tangent line down to its next place. */
      const kept = s => s.path.filter(x => abs(x) <= 3.15);
      P.draw((s, { px }) => {
        if (!descent(s) || s.path.length < 2) return null;
        const hops = s.path.slice(1).map((x, i) => pathOf([px(s.path[i], f(s.path[i], s)), px(clamp(x, -3.6, 3.6), f(clamp(x, -3.6, 3.6), s))])).join('');
        return [{ d: hops, hue: 'persimmon', stroke: 'hue', width: 2.25, opacity: 0.85 }, { d: specks(kept(s).slice(1).map(x => px(x, f(x, s)))), hue: 'persimmon', stroke: 'hue', width: 10 }];
      }, { quiet: true });
      P.title(s => ({ chord: s.gap < -0.005 ? 'The chord dips below: not convex' : 'The chord stays above', descent: s.lost ? 'Too long a step: the walk leaves' : s.climbs ? 'Every step lands higher' : 'Each step follows the slope', wall: s.held ? 'The wall holds the minimum back' : 'The wall is free' })[s.mode], { corner: 'nw' });
      const [A, B] = [s => [s.left, f(s.left, s)], s => [s.right, f(s.right, s)]];
      P.knob('left', A, p => p[0], { axis: 'x', snap: 0.1, step: 0.1, hue: 'persimmon', name: 'Left end of the chord', valueText: s => num(s.left, 1), show: chord });
      P.knob('right', B, p => p[0], { axis: 'x', snap: 0.1, step: 0.1, hue: 'persimmon', name: 'Right end of the chord', valueText: s => num(s.right, 1), show: chord });
      P.knob('start', s => [s.start, f(s.start, s)], p => p[0], { axis: 'x', snap: 0.1, step: 0.1, hue: 'ink', name: 'Start of the walk', valueText: s => num(s.start, 1), show: descent });
      P.knob('wall', s => [s.wall, 0], p => p[0], { axis: 'x', snap: 0.1, step: 0.1, hue: 'ink', name: 'Wall', valueText: s => `${num(s.wall, 1)}, price ${num(s.price)}`, show: wall });
    }
  }));

  /* ====================================================================================================
     Risk, portfolios, trading, and validation
     ==================================================================================================== */

  /* ---------- How much to stake ---------- */
  const PLAYERS = 14;
  W.register(Object.assign(stage(430, 402), {
    id: 'fin.kelly',
    title: 'How much of your wealth to stake',
    tags: ['finance', 'kelly criterion', 'growth rate', 'ruin', 'compounding', 'quant-ml-risk::kelly-sharpe-drawdowns', 'quant-ml-risk::model-uncertainty-regime-shifts'],
    params: {
      p: { default: 0.6, min: 0.3, max: 0.9, step: 0.01, label: 'Chance to win' },
      b: { default: 1, min: 0.5, max: 3, step: 0.1, label: 'Gain per unit staked when you win' },
      f: { default: 0.5, min: 0, max: 0.98, step: 0.01, label: 'Fraction of wealth staked' },
      ahead: { default: true, label: 'Draw the growth of every stake, also of larger ones' },
      seed: seedParam
    },
    derive(s) {
      const best = bestStake(s.p, s.b);
      return { best, rate: growth(s.f, s.p, s.b), top: growth(best, s.p, s.b), edge: s.p * s.b - (1 - s.p), even: breakStake(s.p, s.b) };
    },
    controls: [
      { type: 'slider', key: 'f', label: 'Fraction staked $f$', digits: 2 },
      { type: 'slider', key: 'p', label: 'Chance to win $p$', digits: 2, hue: 'persimmon' },
      { type: 'slider', key: 'b', label: 'Gain per unit $b$', digits: 1, hue: 'persimmon' },
      newSample('New run')
    ],
    readout: [
      { label: 'Growth per bet $g(f)$', value: s => `${num(100 * s.rate, abs(s.rate) < 0.1 ? 2 : 0)}%`, hue: 'cobalt' },
      { label: 'Best fraction $f^*$', value: s => num(s.best), hue: 'persimmon', show: s => s.ahead },
      { label: 'Mean profit per unit staked', value: s => num(s.edge) }
    ],
    describe: s => `A bet that wins ${num(s.b, 1)} per unit staked with chance ${num(s.p)} and loses the stake otherwise. The mean profit per unit is ${num(s.edge)}. Every bet stakes the fraction ${num(s.f)} of current wealth. The growth of log wealth per bet is ${num(s.rate, 4)}. ${!s.ahead ? 'The curve shows the growth of every smaller stake.' : s.best > 0 ? `It is greatest at the fraction ${num(s.best)}, and it falls below zero past ${num(s.even)}, even though the mean profit is positive.` : 'No fraction gives positive growth, so the best stake is nothing.'} Below, ${PLAYERS} simulated players make ${BETS} bets each. In this model the odds are known exactly. Odds estimated from data are uncertain, which makes staking too much easy.`,
    goals: {
      peak: { prompt: 'Stake the fraction with the greatest growth.', check: s => s.best > 0.02 && abs(s.f - s.best) < (s.ahead ? 0.006 : 0.021), solution: s => (s.best > 0.02 ? { f: tidy(s.best, 0.01) } : { p: 0.6, b: 1, f: 0.2 }) },
      zero: { prompt: 'Stake too much: find the fraction above the best one at which growth has fallen back to zero.', check: s => s.best > 0.02 && s.f > 1.3 * s.best && abs(s.f - s.even) < 0.008, solution: s => (s.best > 0.02 && s.even < 0.98 ? { f: tidy(s.even, 0.01) } : { p: 0.6, b: 1, f: 0.39 }) },
      half: { prompt: 'Stake half of the best fraction. How much of the greatest growth remains?', check: s => s.best > 0.05 && abs(s.f - s.best / 2) < 0.006, solution: s => (s.best > 0.05 ? { f: tidy(s.best / 2, 0.01) } : { p: 0.6, b: 1, f: 0.1 }) },
      never: { prompt: 'Find odds for which the best stake is nothing.', check: s => s.best < 1e-9, solution: { p: 0.45, b: 1 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.54);
      const heights = s => { const t = max(s.top, 0.012); return [-1.9 * t - 0.012, 3 * t]; };
      const A = plot(fig, { box: topBox, x: [0, 1], y: heights, pad: { l: 42, r: 14, t: 10, b: 8 } });
      const B = plot(fig, { box: lowBox, x: [0, BETS], y: [-5.2, 4.4], pad: { l: 54, r: 14, t: 10, b: 22 } });
      A.frame({ yAxis: false, step: [0.2, 0], numbers: [], grid: false, xLabel: 'f', start: 41 });
      B.frame({ grid: false, yAxis: false, step: 50, numbers: [], start: 52 });
      edgeNumbers(fig, A, { x: [0.2, 0.4, 0.6, 0.8].map(v => [v, num(v, 1)]), y: s => { const [lo, hi] = A.map(s).y; const st = root.MathFig.niceStep(hi / 1.6); return [-2, -1, 0, 1].map(k => k * st).filter(v => v > lo + 0.2 * st && v < 0.92 * hi).map(v => [v, `${short(100 * v)}%`]); }, inset: 36 });
      const g = (x, s) => growth(x, s.p, s.b);
      /* Without a look ahead, the curve ends at the present stake. */
      const reach = s => [0, s.ahead ? 0.995 : s.f];
      A.area(g, 0, reach, { hue: 'cobalt', hueBelow: 'persimmon', fill: 0.2 });
      A.segment(s => [s.best, 0], s => [s.best, s.top], { stroke: 'ink', width: 2, dash: '2 6', show: s => s.ahead && s.best > 0.01 });
      A.curve(g, { hue: 'cobalt', width: 4, domain: reach, key: true });
      A.label(s => [s.best, s.top], 'f^*', { hue: 'ink', prefer: 'n', r: 14, priority: 3, show: s => s.ahead && s.best > 0.01 });
      A.title('Growth per bet', { corner: 'ne', hue: 'cobalt' });
      const spot = s => { const [lo] = heights(s); return max(s.rate, lo * 0.94); };
      A.knob('f', s => [s.f, spot(s)], p => p[0], { axis: 'x', snap: 0.01, step: 0.01, hue: 'cobalt', name: 'Fraction staked', valueText: s => `fraction ${num(s.f)}, growth ${num(100 * s.rate)} percent per bet` });
      edgeNumbers(fig, B, { x: () => [0, 50, 100, 150, 200].slice(0, 4).map(v => [v, v === 0 ? '0 bets' : String(v)]).slice(1).concat([[194, '200']]), y: [[3, '×1000'], [0, '×1'], [-3, '÷1000']], inset: 49 });
      /* A path that leaves the scale stops at the edge and starts again where it returns. */
      const inside = (row, px) => { const runs = [[]]; row.forEach((v, i) => { if (v > -5.2 && v < 4.4) runs[runs.length - 1].push(px(i, v)); else if (runs[runs.length - 1].length) runs.push([]); }); return runs.map(run => pathOf(run)).join(''); };
      B.draw((s, { px }) => ({ d: wealth(s.seed, PLAYERS, tidy(s.f, 0.0001), s.p, s.b).map(row => inside(row, px)).join(''), stroke: 'muted', width: 1.25, opacity: 0.6 }), { quiet: true });
      B.segment([0, 0], s => [BETS, clamp(BETS * s.rate / Math.LN10, -9, 9)], { hue: s => (s.rate < 0 ? 'persimmon' : 'cobalt'), stroke: 'hue', width: 4, show: s => abs(BETS * s.rate / Math.LN10) < 4.3 });
      B.draw((s, { px }) => { const end = BETS * s.rate / Math.LN10; if (abs(end) < 4.3) return null; const k = 4.4 / abs(end); return { d: pathOf([px(0, 0), px(BETS * k, 4.4 * Math.sign(end))]), hue: end < 0 ? 'persimmon' : 'cobalt', stroke: 'hue', width: 4 }; }, { quiet: true });
      /* The caption keeps clear of the growth line, which ends high for a gain and low for a loss. */
      const players = () => (fig.width < 400 ? 'Wealth of 14 players' : 'Wealth of 14 players over 200 bets, and the growth line');
      B.title(players, { corner: 'se', lift: 14, show: s => s.rate >= 0 });
      B.title(players, { corner: 'ne', show: s => s.rate < 0 });
    }
  }));

  /* ---------- One Sharpe ratio, many kinds of pain ---------- */
  const curveOf = (s, bunch = s.bunch) => equity(weekly(tidy(s.sharpe, 0.001), tidy(s.vol, 0.001), tidy(bunch, 0.001), s.seed));
  W.register(Object.assign(stage(430, 402), {
    id: 'fin.drawdown',
    title: 'Same Sharpe ratio, different pain',
    tags: ['finance', 'drawdown', 'sharpe ratio', 'autocorrelation', 'risk', 'quant-ml-risk::kelly-sharpe-drawdowns'],
    params: {
      bunch: { default: 0, min: 0, max: 1, step: 0.05, label: 'How much bad weeks bunch together' },
      sharpe: { default: 1, min: 0, max: 2.5, step: 0.1, label: 'Yearly Sharpe ratio' },
      vol: { default: 0.15, min: 0.05, max: 0.4, step: 0.01, label: 'Yearly volatility' },
      week: { default: 130, min: 0, max: WEEKS, step: 1, discrete: true, label: 'Week' },
      seed: seedParam
    },
    derive(s) {
      const e = curveOf(s);
      return { worst: e.worst, trough: e.trough, crest: e.top, end: e.end, now: e.value[s.week], under: e.loss[s.week], need: regain(e.worst), mixed: curveOf(s, 0).worst };
    },
    controls: [
      { type: 'slider', key: 'bunch', label: 'Bunch the bad weeks', digits: 2, hue: 'persimmon' },
      { type: 'slider', key: 'sharpe', label: 'Sharpe ratio', digits: 1 },
      { type: 'slider', key: 'vol', label: 'Volatility', digits: 2 },
      newSample('New run')
    ],
    readout: [
      { label: 'Final value', value: s => num(s.end, 0), hue: 'cobalt' },
      { label: 'Deepest drawdown', value: s => percent(s.worst, 1), hue: 'persimmon' },
      { label: 'Gain needed to recover', value: s => percent(s.need, 1) }
    ],
    describe: s => `Five years of simulated weekly returns with a yearly Sharpe ratio of exactly ${num(s.sharpe, 1)}, at a zero risk-free rate, and a volatility of ${percent(s.vol)}. A start of 100 ends at ${num(s.end, 0)}. Bunching changes only the order of the same weeks, so the Sharpe ratio and the final value stay the same. The deepest drawdown is ${percent(s.worst, 1)}, against ${percent(s.mixed, 1)} for the mixed order. To get back to the old peak from there takes a gain of ${percent(s.need, 1)}. In week ${s.week} the value is ${num(s.now, 0)}, which is ${percent(s.under, 1)} below the last peak.`,
    goals: {
      deeper: { prompt: 'Keep the Sharpe ratio and the volatility, and make the deepest drawdown at least twice as deep as in the mixed order.', check: s => s.worst >= 2 * s.mixed && s.mixed > 0, solution: s => (curveOf(s, 1).worst >= 2 * s.mixed ? { bunch: 1 } : { bunch: 1, sharpe: 1, vol: 0.15, seed: 1 }) },
      double: { prompt: 'Find a drawdown that takes a gain of at least 100% to recover.', check: s => s.need >= 1, solution: { bunch: 1, sharpe: 0.5, vol: 0.4 } },
      calm: { prompt: 'Keep a Sharpe ratio of at least 1, and hold the deepest drawdown below 6%.', check: s => s.sharpe > 0.99 && s.worst < 0.06, solution: s => (curveOf(Object.assign({}, s, { vol: 0.05, bunch: 0, sharpe: max(1, s.sharpe) })).worst < 0.06 ? { vol: 0.05, bunch: 0, sharpe: max(1, s.sharpe) } : { vol: 0.05, bunch: 0, sharpe: 2.5, seed: 1 }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.58);
      const heights = s => { const [e, m] = [curveOf(s), curveOf(s, 0)]; const [lo, hi] = [min(...e.value, ...m.value), max(...e.value, ...m.value)]; return [lo - 0.06 * (hi - lo), hi + 0.2 * (hi - lo)]; };
      const deep = s => max(0.14, 1.25 * s.worst);
      const A = plot(fig, { box: topBox, x: [0, WEEKS], y: heights, pad: { l: 48, r: 14, t: 10, b: 8 } });
      const B = plot(fig, { box: lowBox, x: [0, WEEKS], y: s => [-deep(s), 0.3 * deep(s)], pad: { l: 48, r: 14, t: 8, b: 6 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, yAxis: false, numbers: false, step: YEAR });
      edgeNumbers(fig, A, { y: s => { const [lo, hi] = A.map(s).y; const st = root.MathFig.niceStep((hi - lo) / 4); const out = []; for (let v = ceil((lo + 0.1 * st) / st) * st; v < hi - 0.5 * st; v += st) out.push([v, num(v, 0)]); return out; }, inset: 42, head: 34 });
      edgeNumbers(fig, B, { y: s => { const st = root.MathFig.niceStep(deep(s) / 2.6); return [1, 2, 3].map(k => -k * st).filter(v => v > -0.93 * deep(s) && v > -0.995).map(v => [v, `${num(100 * v, 0)}%`]); }, inset: 42 });
      const path = (list, ps, sign = 1) => pathOf(list.map((v, i) => ps.px(i, sign * v)));
      A.draw((s, ps) => (s.bunch > 0.001 ? { d: path(curveOf(s, 0).value, ps), stroke: 'muted', width: 1.75, opacity: 0.7 } : null), { quiet: true });
      A.draw((s, ps) => { const e = curveOf(s); return { d: pathOf(e.peak.map((v, i) => ps.px(i, v)).concat(e.value.map((v, i) => ps.px(i, v)).reverse()), true), hue: 'persimmon', fill: 0.22, stroke: false }; }, { quiet: true, layer: 'fill' });
      A.draw((s, ps) => ({ d: path(curveOf(s).peak, ps), stroke: 'ink', width: 1.75, dash: '2 5' }), { quiet: true });
      A.draw((s, ps) => ({ d: path(curveOf(s).value, ps), hue: 'cobalt', stroke: 'hue', width: 3 }), { quiet: true, key: true });
      A.title(s => (s.bunch > 0.001 ? (fig.width < 400 ? 'Value; gray: mixed order' : 'Value; gray: the same weeks in mixed order') : 'Value; dotted: highest so far'), { corner: 'nw', hue: 'cobalt' });
      B.draw((s, ps) => ({ d: pathOf([ps.px(0, 0)].concat(curveOf(s).loss.map((v, i) => ps.px(i, -v)), [ps.px(WEEKS, 0)]), true), hue: 'persimmon', stroke: 'hue', width: 2, fill: 0.3 }), { quiet: true });
      B.point(s => [s.trough, -s.worst], { hue: 'persimmon', r: 6 });
      B.title(() => (fig.width < 400 ? 'Share lost since the peak' : 'Share lost since the last peak'), { corner: 'nw', hue: 'persimmon' });
      B.segment(s => [s.week, 0], s => [s.week, -s.under], { stroke: 'ink', width: 2 });
      A.knob('week', s => [s.week, s.now], p => round(p[0]), { axis: 'x', snap: 1, step: 4, hue: 'cobalt', name: 'Week', valueText: s => `week ${s.week}, value ${num(s.now, 0)}, ${percent(s.under, 1)} below the peak` });
    }
  }));

  /* ---------- Mixing assets ---------- */
  const mixOf = (s, w = s.weight, c = s.third) => mix(w, c, s.riskA, s.riskB, s.corr);
  W.register(Object.assign(stage(390, 340), {
    id: 'fin.frontier',
    title: 'A mix can be calmer than its parts',
    tags: ['finance', 'portfolio', 'diversification', 'efficient frontier', 'correlation', 'minimum variance', 'quant-stochastic::applied-convex-optimization', 'quant-ml-risk::factor-models-risk-decomposition'],
    params: {
      corr: { default: 0.2, min: -1, max: 1, step: 0.05, label: 'Correlation of A and B' },
      weight: { default: 0.4, min: 0, max: 1, step: 0.01, label: 'Share of A within the mix of A and B' },
      third: { default: 0, min: 0, max: 1, step: 0.05, label: 'Share of the third asset' },
      riskA: { default: 0.1, min: 0.05, max: 0.25, step: 0.01, label: 'Risk of A' },
      riskB: { default: 0.2, min: 0.05, max: 0.25, step: 0.01, label: 'Risk of B' },
      ahead: { default: true, label: 'Mark the calmest mix' }
    },
    derive(s) {
      const now = mixOf(s);
      const best = calmest(s.riskA, s.riskB, s.corr);
      return { risk: now.risk, mean: now.mean, best, least: mixOf(s, best, 0).risk, safest: min(s.riskA, s.riskB) };
    },
    controls: [
      { type: 'slider', key: 'corr', label: R`Correlation $\rho$`, digits: 2 },
      { type: 'slider', key: 'weight', label: 'Share of A', digits: 2, hue: 'persimmon' },
      { type: 'slider', key: 'third', label: 'Share of a third asset C', digits: 2, hue: 'teal' }
    ],
    readout: [
      { label: 'Risk of the mix', value: s => percent(s.risk, 1), hue: 'persimmon' },
      { label: 'Mean return', value: s => percent(s.mean, 1) },
      { label: 'Least risk with A and B', value: s => percent(s.least, 1), hue: 'cobalt', show: s => s.ahead }
    ],
    describe: s => `Risk to the right, mean return upward. Asset A has risk ${percent(s.riskA)} and mean ${percent(MEANS.a)}. Asset B has risk ${percent(s.riskB)} and mean ${percent(MEANS.b)}. Their correlation is ${num(s.corr)}. A mix with ${percent(s.weight)} of A${s.third > 0.004 ? ` among the two, plus ${percent(s.third)} of an unrelated asset C,` : ''} has mean ${percent(s.mean, 1)} and risk ${percent(s.risk, 1)}. ${s.ahead ? `The calmest mix of A and B holds ${percent(s.best)} of A and has risk ${percent(s.least, 1)}. ` : ''}In this model all means, risks, and correlations are known. In practice they are estimates, and means are the least certain.`,
    goals: {
      least: { prompt: 'Find the mix of A and B with the least risk.', check: s => s.third < 0.004 && s.best > 0.02 && s.best < 0.98 && abs(s.weight - s.best) < 0.012, solution: s => (s.best > 0.02 && s.best < 0.98 ? { third: 0, weight: tidy(s.best, 0.01) } : { third: 0, riskA: 0.1, riskB: 0.2, corr: 0.2, weight: tidy(calmest(0.1, 0.2, 0.2), 0.01) }) },
      free: { prompt: 'Two assets that move exactly opposite: find the mix without any risk.', check: s => s.third < 0.004 && s.corr < -0.99 && s.risk < 0.003, solution: s => ({ third: 0, corr: -1, weight: tidy(s.riskB / (s.riskA + s.riskB), 0.01) }) },
      useless: { prompt: 'Raise the correlation until no mix of A and B is calmer than the safer asset alone.', check: s => s.least > s.safest - 1e-6, solution: { corr: 1 } },
      three: { prompt: 'Add the third asset, and get below the least risk that A and B can reach.', check: s => s.third > 0.02 && s.risk < s.least - 0.001, solution: s => { for (const third of [0.3, 0.2, 0.4, 0.1]) if (mixOf(s, s.best, third).risk < s.least - 0.0015) return { third, weight: tidy(s.best, 0.01) }; return { corr: 0.2, riskA: 0.1, riskB: 0.2, third: 0.3, weight: 0.84 }; } }
    },
    build(fig) {
      const P = plot(fig, { box: (w, h) => [0, 0, w, h], x: [0, 0.27], y: [0.032, 0.088], pad: { l: 40, r: 14, t: 12, b: 26 } });
      P.frame({ grid: false, xAxis: false, yAxis: false });
      edgeNumbers(fig, P, { x: [0.05, 0.1, 0.15, 0.2, 0.25].map(v => [v, percent(v)]), y: [0.04, 0.06, 0.08].map(v => [v, percent(v)]), inset: 36 });
      P.draw((s, { px, m }) => ({ d: pathOf([px(0, m.y[1] - 28 / m.sy), px(0, m.y[0])]), stroke: 'grid', width: 1.75 }), { quiet: true, layer: 'fill' });
      const grid = range(61).map(i => i / 60);
      const line = (s, corr, ps) => pathOf(grid.map(w => { const q = mix(w, 0, s.riskA, s.riskB, corr); return ps.px(q.risk, q.mean); }));
      P.draw((s, ps) => ({ d: line(s, -1, ps) + line(s, 1, ps), stroke: 'muted', width: 1.75, dash: '3 6' }), { quiet: true });
      /* Every long-only mix with C, as one shaded set: the union of the curves from each mix of A and B to C. */
      P.draw((s, ps) => (s.third > 0.004 ? { d: range(41).map(i => pathOf(range(31).map(k => { const q = mixOf(s, i / 40, k / 30); return ps.px(q.risk, q.mean); }))).join(''), hue: 'teal', stroke: 'hue', width: 1.5, opacity: 0.35 } : null), { quiet: true, layer: 'fill' });
      P.draw((s, ps) => ({ d: line(s, s.corr, ps), hue: 'cobalt', stroke: 'hue', width: 4 }), { key: true });
      P.draw((s, ps) => (s.third > 0.004 ? { d: pathOf(range(31).map(k => { const q = mixOf(s, s.weight, k / 30); return ps.px(q.risk, q.mean); })), hue: 'teal', stroke: 'hue', width: 3 } : null));
      P.point(s => [s.least, mixOf(s, s.best, 0).mean], { hue: 'cobalt', r: 6.5, open: true, show: s => s.ahead });
      const name = (at, text, prefer, show) => { P.point(at, { hue: text === 'C' ? 'teal' : 'ink', r: 7, show }); P.label(at, text, { prefer, r: 13, priority: 4, show, hue: text === 'C' ? 'teal' : 'ink' }); };
      name(s => [s.riskA, MEANS.a], 'A', 'e');
      name(s => [s.riskB, MEANS.b], 'B', 'e');
      name([RISK_C, MEANS.c], 'C', 'e', s => s.third > 0.004);
      P.label(s => { const q = mix(0.45 * s.riskB / (s.riskA + s.riskB), 0, s.riskA, s.riskB, -1); return [q.risk, q.mean]; }, R`\rho=-1`, { hue: 'muted', size: 'sm', prefer: 'nw', r: 9, optional: true, priority: 0.5, show: s => s.corr > -0.6 });
      P.label(s => { const q = mix(0.5, 0, s.riskA, s.riskB, 1); return [q.risk, q.mean]; }, R`\rho=1`, { hue: 'muted', size: 'sm', prefer: 'se', r: 9, optional: true, priority: 0.5, show: s => s.corr < 0.6 && s.third < 0.004 });
      P.title('Mean return against risk', { corner: 'nw' });
      const near = (p, s) => { const m = P.map(s); let [best, far] = [s.weight, Infinity]; for (let i = 0; i <= 200; i++) { const q = mixOf(s, i / 200); const d = pow((q.risk - p[0]) * m.sx, 2) + pow((q.mean - p[1]) * m.sy, 2); if (d < far) { far = d; best = i / 200; } } return best; };
      P.knob('weight', s => [s.risk, s.mean], near, { snap: 0.01, step: 0.01, hue: 'persimmon', name: 'Share of A', valueText: s => `share ${num(s.weight)}, risk ${percent(s.risk, 1)}` });
    }
  }));

  /* ---------- A return split into a market part and an own part ---------- */
  W.register(Object.assign(stage(350, 402), {
    id: 'fin.factor-fit',
    title: 'Market risk and own risk meet at a right angle',
    tags: ['finance', 'factor model', 'beta', 'regression', 'hedging', 'variance decomposition', 'quant-ml-risk::factor-models-risk-decomposition'],
    params: {
      beta: { default: 1, min: 0, max: 1.5, step: 0.05, label: 'Beta of the holding' },
      market: { default: 4, min: 1, max: 6, step: 0.5, label: 'Monthly risk of the market in percent' },
      noise: { default: 3, min: 0, max: 6, step: 0.1, label: 'Monthly residual risk in percent' },
      hedge: { default: 0, min: 0, max: 1.5, step: 0.05, label: 'Units of the market sold short' },
      seed: seedParam
    },
    derive(s) {
      const net = s.beta - s.hedge;
      const shared = pow(net * s.market, 2);
      const own = s.noise * s.noise;
      return { net, shared, own, risk: sqrt(shared + own), fit: shared + own > 1e-9 ? shared / (shared + own) : 0 };
    },
    controls: [
      { type: 'slider', key: 'hedge', label: 'Short $h$', digits: 2, hue: 'persimmon' },
      { type: 'slider', key: 'noise', label: R`Own risk $\sigma_\varepsilon$`, unit: '%', digits: 1, hue: 'teal' },
      newSample('New months')
    ],
    readout: [
      { label: R`Beta left $\beta_p$`, value: s => num(s.net), hue: 'persimmon' },
      { label: R`Total risk $\sigma_p$`, value: s => `${num(s.risk, 1)}%` },
      { label: 'Share from the market $R^2$', value: s => percent(s.fit) }
    ],
    describe: s => `${DOTS} simulated months. The market return runs to the right and the return of the position upward. The holding has beta ${num(s.beta)}, and ${num(s.hedge)} units of the market are sold short, which leaves beta ${num(s.net)}. The market part of the risk is ${num(abs(s.net) * s.market, 1)} percent, the own part is ${num(s.noise, 1)} percent. The two parts are uncorrelated in this model, so they add like the sides of a right triangle: the total is ${num(s.risk, 1)} percent, and the market explains ${percent(s.fit)} of the variance. A hedge can only remove the market side.`,
    goals: {
      neutral: { prompt: 'Sell the market short until the position no longer follows it. Which risk remains?', check: s => s.beta > 0.4 && abs(s.net) < 0.01, solution: s => (s.beta > 0.4 ? { hedge: s.beta } : { beta: 1, hedge: 1 }) },
      half: { prompt: 'Without a hedge, make the market explain half of the variance.', check: s => abs(s.hedge) < 0.01 && abs(s.fit - 0.5) < 0.02, solution: s => (s.beta * s.market > 0.9 && s.beta * s.market < 6 ? { hedge: 0, noise: tidy(s.beta * s.market, 0.1) } : { hedge: 0, beta: 1, market: 4, noise: 4 }) },
      index: { prompt: 'Without a hedge, make the market explain at least 95% of the variance.', check: s => abs(s.hedge) < 0.01 && s.fit > 0.95, solution: s => (s.beta * s.market > 1 ? { hedge: 0, noise: tidy(0.2 * s.beta * s.market, 0.1) } : { hedge: 0, beta: 1, market: 4, noise: 0.8 }) }
    },
    build(fig) {
      const [left, right] = halves(0.52, 0.54, { side: 0.52 });
      const A = plot(fig, { box: left, x: [-14, 14], y: [-16, 20], pad: { l: 10, r: 10, t: 10, b: 8 } });
      /* The scale leaves room for every hedge, so it stays still while the knob moves. */
      const base = s => max(2, s.beta * s.market);
      const B = plot(fig, { box: right, x: s => [min(-0.2 * base(s), (s.beta - 1.5) * s.market), base(s)], y: s => [0, max(2.4, s.noise)], equal: true, pad: { l: 26, r: 40, t: 46, b: 32 } });
      A.frame({ step: [10, 10], tick: v => `${num(v, 0)}%`, xLabel: 'F_m', head: 22 });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      const at = (s, i) => { const d = factorDraw(s.seed); return [d.f[i] * s.market, s.net * d.f[i] * s.market + s.noise * d.e[i]]; };
      A.draw((s, { px }) => ({ d: range(DOTS).map(i => { const [x, y] = at(s, i); return pathOf([px(x, y), px(x, s.net * x)]); }).join(''), hue: 'teal', stroke: 'hue', width: 1.5, opacity: 0.55 }), { quiet: true, layer: 'fill' });
      A.curve((x, s) => s.beta * x, { stroke: 'muted', width: 2, dash: '3 6', show: s => abs(s.hedge) > 0.01 });
      A.draw((s, { px }) => ({ d: specks(range(DOTS).map(i => px(...at(s, i)))), stroke: 'ink', width: 5.5, opacity: 0.75 }), { quiet: true });
      A.curve((x, s) => s.net * x, { hue: 'persimmon', width: 3.75 });
      A.title(() => { const m = A.map(); return m.r - m.l < 290 ? 'Position and market' : 'Return of the position against the market'; }, { corner: 'nw' });
      const corner = s => [s.net * s.market, 0];
      const peak = s => [s.net * s.market, s.noise];
      B.polygon(s => [[0, 0], corner(s), peak(s)], { hue: 'cobalt', fill: 0.14, stroke: false });
      B.segment([0, 0], corner, { hue: 'persimmon', stroke: 'hue', width: 5 });
      B.segment(corner, peak, { hue: 'teal', stroke: 'hue', width: 5 });
      B.segment([0, 0], peak, { hue: 'cobalt', stroke: 'hue', width: 4, key: true });
      B.segment(s => [0, 0], s => [s.beta * s.market, 0], { stroke: 'muted', width: 2, dash: '3 5', show: s => s.hedge > 0.01 });
      B.label(s => [s.net * s.market / 2, 0], R`\beta_p\sigma_m`, { hue: 'persimmon', size: 'sm', prefer: 's', r: 8, priority: 3, show: s => abs(s.net * s.market) > 1.2 });
      B.label(s => [s.net * s.market, s.noise / 2], R`\sigma_\varepsilon`, { hue: 'teal', size: 'sm', prefer: s => (s.net < -0.01 ? 'w' : 'e'), r: 9, priority: 3, show: s => s.noise > 0.9 });
      B.label(s => [s.net * s.market / 2, s.noise / 2], R`\sigma_p`, { hue: 'cobalt', size: 'sm', prefer: s => (s.net < -0.01 ? 'ne' : 'nw'), r: 8, priority: 4, show: s => abs(s.net * s.market) > 1.2 });
      B.title('Risk as a triangle', { corner: 'nw', hue: 'cobalt' });
      B.knob('hedge', peak, (p, s) => s.beta - p[0] / s.market, { axis: 'x', snap: 0.05, step: 0.05, hue: 'persimmon', name: 'Market sold short', valueText: s => `${num(s.hedge)} short, beta left ${num(s.net)}` });
    }
  }));

  /* ---------- An order walks through the book ---------- */
  const ladder = s => book(tidy(s.depth, 10), s.seed)[s.side === 'buy' ? 1 : 0];
  const TICKS = [-20.5, 20.5];
  const quote = ticks => num(100 + ticks / 100);
  W.register(Object.assign(stage(430, 402), {
    id: 'fin.order-book',
    title: 'An order walks through the book',
    tags: ['finance', 'order book', 'spread', 'market impact', 'slippage', 'liquidity', 'quant-ml-risk::microstructure-execution-impact'],
    params: {
      side: { default: 'buy', options: ['buy', 'sell'], label: 'Order' },
      size: { default: 1200, min: 0, max: 5000, step: 50, discrete: true, label: 'Shares in the order' },
      spread: { default: 4, min: 2, max: 10, step: 2, discrete: true, label: 'Spread in basis points' },
      depth: { default: 100, min: 60, max: 200, step: 10, label: 'Shares added per price step' },
      ahead: { default: true, label: 'Draw the cost of every order size, also of larger ones' },
      seed: seedParam
    },
    derive(s) {
      const f = fill(ladder(s), s.spread / 2, s.size);
      const sign = s.side === 'buy' ? 1 : -1;
      return { taken: f.taken, used: f.used, cost: f.average, last: f.last, sign, half: s.spread / 2, paid: 100 + sign * f.average / 100, touch: ladder(s)[0] };
    },
    controls: [
      { type: 'segmented', key: 'side', label: 'Order', hideLabel: true, options: [{ value: 'buy', label: 'Buy' }, { value: 'sell', label: 'Sell' }], animate: null },
      { type: 'slider', key: 'size', label: 'Shares', digits: 0, animate: null },
      { type: 'slider', key: 'spread', label: 'Spread', unit: ' bp', digits: 0, animate: null },
      newSample('New book')
    ],
    readout: [
      { label: 'Average price', value: s => num(s.paid, 3) },
      { label: 'Cost against the mid price', value: s => `${num(s.cost, 1)} bp` },
      { label: 'Price steps used', value: s => num(s.used, 0) }
    ],
    describe: s => `A simulated order book around a mid price of 100. The best bid is ${quote(-s.half)} and the best offer is ${quote(s.half)}, so the spread is ${s.spread} basis points. More shares wait at worse prices. An order to ${s.side} ${num(s.size, 0)} shares at once takes the best prices first, uses ${s.used} price ${s.used === 1 ? 'step' : 'steps'}, and trades at ${num(s.paid, 3)} on average. That is ${num(s.cost, 1)} basis points worse than the mid price, of which ${num(s.half, 0)} are half the spread. ${s.ahead ? 'In this book the rest grows about like the square root of the order size.' : 'The lower curve shows the cost of every smaller order.'}`,
    goals: {
      touch: { prompt: 'Send the largest order that pays no more than half the spread per share.', check: s => s.size > 0 && s.size <= s.touch && s.size > s.touch - 50, solution: s => ({ size: 50 * floor(s.touch / 50) }) },
      ten: { prompt: 'Set the book so that a tiny order, bought and sold again, loses 10 basis points.', check: s => s.spread === 10 && s.used <= 1, solution: { spread: 10, size: 50 } },
      triple: { prompt: 'Find an order size at which each share costs at least three times half the spread.', check: s => s.cost >= 3 * s.half, solution: { spread: 2, size: 5000 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.56);
      const tall = s => max(...book(tidy(s.depth, 10), s.seed).flat().slice(0, 2 * RUNGS));
      const A = plot(fig, { box: topBox, x: TICKS, y: s => [0, 1.28 * tall(s)], pad: { l: 10, r: 10, t: 14, b: 6 } });
      const B = plot(fig, { box: lowBox, x: [0, 5200], y: s => [0, 1.32 * max(8, fill(ladder(s), s.half, 5000).average)], pad: { l: 32, r: 14, t: 10, b: 6 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ yAxis: false, step: [1000, 5], numbers: [] });
      edgeNumbers(fig, A, { x: () => (fig.width < 400 ? [-10, 0, 10] : [-20, -10, 0, 10, 20].slice(1, 4)).map(v => [v, num(100 + v / 100)]) });
      const place = (s, side, k) => (side ? 1 : -1) * (s.half + k);
      const bars = (s, used) => [0, 1].flatMap(side => book(tidy(s.depth, 10), s.seed)[side].map((q, k) => ({ x: place(s, side, k), y: used ? (side === (s.sign > 0 ? 1 : 0) ? s.taken[k] : 0) : q, width: 0.84, side })).filter(d => d.y > 0 && abs(d.x) < TICKS[1]));
      A.bars(s => bars(s, false).map(d => Object.assign(d, { hue: d.side ? 'persimmon' : 'cobalt', fill: 0.24 })), { gap: 1, round: 2 });
      A.bars(s => bars(s, true).map(d => Object.assign(d, { hue: d.side ? 'persimmon' : 'cobalt', fill: 'solid' })), { gap: 1, round: 2, key: true });
      A.segment([0, 0], s => [0, 0.9 * tall(s)], { stroke: 'ink', width: 1.75, dash: '2 5' });
      A.label(s => [0, 0.9 * tall(s)], 'mid', { text: true, size: 'sm', prefer: 'n', r: 5, priority: 3 });
      A.segment(s => [s.sign * s.cost, 0], s => [s.sign * s.cost, 0.62 * tall(s)], { hue: s => (s.sign > 0 ? 'persimmon' : 'cobalt'), stroke: 'hue', width: 3, show: s => s.size > 0 });
      A.label(s => [s.sign * s.cost, 0.62 * tall(s)], 'average', { text: true, size: 'sm', hue: s => (s.sign > 0 ? 'persimmon' : 'cobalt'), prefer: s => (s.sign > 0 ? 'ne' : 'nw'), r: 6, priority: 3, show: s => s.size > 0 });
      A.title('Buyers wait', { corner: 'nw', hue: 'cobalt' });
      A.title('Sellers wait', { corner: 'ne', hue: 'persimmon' });
      const cost = (q, s) => fill(ladder(s), s.half, q).average;
      B.segment(s => [0, s.half], s => [5200, s.half], { stroke: 'muted', width: 1.75, dash: '3 6' });
      /* Depth that grows evenly with the distance gives a square-root law: Q = depth x^2 / 2, and the average lies near 2x / 3, less one step. */
      B.curve((q, s) => s.half + 2 / 3 * sqrt(2 * max(q, 0) / s.depth) - 1, { stroke: 'ink', width: 2, dash: '2 7', domain: s => [1.2 * s.depth, 5200], show: s => s.ahead });
      B.curve((q, s) => cost(max(q, 1), s), { hue: s => (s.sign > 0 ? 'persimmon' : 'cobalt'), width: 4, domain: s => [0, s.ahead ? 5000 : s.size] });
      B.title(s => (fig.width < 400 ? 'Cost per share in bp' : `Cost per share in basis points${s.ahead ? '; dotted: a square-root law' : ''}`), { corner: 'nw' });
      edgeNumbers(fig, B, { x: [1000, 2000, 3000, 4000, 5000].map(v => [v, String(v)]), y: s => { const [, hi] = B.map(s).y; return [5, 10, 15, 20].filter(v => v < hi).map(v => [v, String(v)]); }, inset: 26, head: 34 });
      B.knob('size', s => [s.size, s.cost], p => p[0], { axis: 'x', snap: 50, step: 100, hue: 'ink', name: 'Shares in the order', valueText: s => `${num(s.size, 0)} shares, cost ${num(s.cost, 1)} basis points` });
    }
  }));

  /* ---------- Fast or slow ---------- */
  W.register(Object.assign(stage(420, 402), {
    id: 'fin.execution',
    title: 'Trade fast or trade slowly',
    tags: ['finance', 'execution', 'market impact', 'timing risk', 'optimization', 'quant-ml-risk::microstructure-execution-impact'],
    params: {
      horizon: { default: 1.5, min: 1, max: 10, step: 0.1, label: 'Hours to trade' },
      order: { default: 8, min: 2, max: 16, step: 0.5, label: 'Order size in thousand shares' },
      vol: { default: 1, min: 0.5, max: 2, step: 0.05, label: 'Volatility' },
      aversion: { default: 0.5, min: 0.1, max: 2, step: 0.05, label: 'Aversion to risk' },
      impact: { default: 1, min: 0.5, max: 2, step: 0.1, label: 'Impact constant' },
      ahead: { default: true, label: 'Draw the cost of every horizon and mark the best one' }
    },
    derive(s) {
      const { hurry, wait } = tradeCost(s.horizon, s.order, s.impact, s.vol, s.aversion);
      const best = bestHorizon(s.order, s.impact, s.vol, s.aversion);
      return { hurry, wait, cost: hurry + wait, best, least: 2 * sqrt(s.impact * s.order * s.aversion) * s.vol, pace: s.order / s.horizon };
    },
    controls: [
      { type: 'slider', key: 'horizon', label: R`Hours to trade $\tau$`, digits: 1 },
      { type: 'slider', key: 'order', label: 'Order size $Q$', digits: 1 },
      { type: 'slider', key: 'vol', label: R`Volatility $\sigma$`, digits: 2, hue: 'teal' }
    ],
    readout: [
      { label: 'Impact', value: s => num(s.hurry), hue: 'persimmon' },
      { label: 'Timing risk', value: s => num(s.wait), hue: 'teal' },
      { label: 'Total $J$', value: s => num(s.cost) }
    ],
    describe: s => `An order of ${num(s.order, 1)} thousand shares is traded evenly over ${num(s.horizon, 1)} hours, at ${num(s.pace)} thousand per hour. The shaded rectangle has the order as its area, whatever its width. Impact is ${num(s.hurry)}, in proportion to the pace. Timing risk is ${num(s.wait)}, in proportion to the hours. Their sum is ${num(s.cost)}. ${s.ahead ? `The sum is least, ${num(s.least)}, at ${num(s.best, 1)} hours, where the two parts are equal.` : 'The lower curves show the costs of every shorter horizon.'} This is a simple model of cost: gamma Q over tau plus lambda sigma squared tau.`,
    goals: {
      best: { prompt: 'Find the horizon with the least total cost.', check: s => abs(s.horizon - s.best) < (s.ahead ? 0.06 : 0.31), solution: s => (s.best >= 1 && s.best <= 10 ? { horizon: tidy(s.best, 0.1) } : { order: 8, vol: 1, aversion: 0.5, impact: 1, horizon: 4 }) },
      nervous: { prompt: 'Raise the volatility until the best horizon is 2 hours.', check: s => s.vol > 1.05 && abs(s.best - 2) < 0.06, solution: s => { const vol = tidy(sqrt(s.impact * s.order / (4 * s.aversion)), 0.05); return vol > 1.05 && vol <= 2 && abs(bestHorizon(s.order, s.impact, vol, s.aversion) - 2) < 0.06 ? { vol } : { order: 8, aversion: 0.5, impact: 1, vol: 2 }; } },
      patient: { prompt: 'Change only the order size, and move the best horizon to 5 hours or more.', check: s => abs(s.vol - 1) < 0.01 && abs(s.aversion - 0.5) < 0.01 && abs(s.impact - 1) < 0.01 && s.best >= 5, solution: { vol: 1, aversion: 0.5, impact: 1, order: 14 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.5);
      const X = [0, 10.6];
      const A = plot(fig, { box: topBox, x: X, y: s => [0, 1.18 * max(4, s.order)], pad: { l: 36, r: 12, t: 12, b: 6 } });
      const B = plot(fig, { box: lowBox, x: X, y: s => [0, max(2.3 * s.least, 1.12 * s.cost)], pad: { l: 36, r: 12, t: 12, b: 6 } });
      A.frame({ yAxis: false, grid: false, step: [2, 5], numbers: ['x'] });
      B.frame({ yAxis: false, grid: false, step: [2, 5], numbers: ['x'] });
      const rect = (t, s) => [[0, 0], [t, 0], [t, s.order / t], [0, s.order / t]];
      A.polygon(s => rect(clamp(s.best, 0.3, 40), s), { fill: false, stroke: 'ink', width: 2, dash: '3 6', show: s => s.ahead && s.best > 1 && s.best < 10.4 });
      A.curve((t, s) => (t > 0.2 ? s.order / t : NaN), { stroke: 'muted', width: 1.75, dash: '2 6', domain: [0.7, 10.6] });
      A.polygon(s => rect(s.horizon, s), { hue: 'cobalt', fill: 0.22, stroke: 'hue', width: 3, key: true });
      A.label(s => [s.horizon / 2, s.pace / 2], s => `Q=${short(s.order, 1)}`, { hue: 'cobalt', prefer: 'c', priority: 4, optional: true, show: s => { const m = A.map(s); return s.horizon * m.sx > 76 && s.pace * m.sy > 34; } });
      A.title(() => (fig.width < 400 ? 'Pace; area = order' : 'Shares per hour; the area is always the order'), { corner: 'ne', hue: 'cobalt' });
      const parts = (t, s) => tradeCost(t, s.order, s.impact, s.vol, s.aversion);
      /* Without a look ahead, the curves end at the present horizon. */
      const reach = s => [0, s.ahead ? 10.6 : s.horizon];
      B.curve((t, s) => (t > 0.1 ? parts(t, s).hurry : NaN), { hue: 'persimmon', width: 2.5, dash: '8 6', domain: reach });
      B.curve((t, s) => parts(t, s).wait, { hue: 'teal', width: 2.5, dash: '3 6', domain: reach });
      B.curve((t, s) => (t > 0.1 ? parts(t, s).hurry + parts(t, s).wait : NaN), { stroke: 'ink', width: 4, domain: reach });
      B.label(s => [9.6, parts(9.6, s).hurry], 'impact', { text: true, size: 'sm', hue: 'persimmon', prefer: 'n', r: 8, optional: true, priority: 2, show: s => s.ahead });
      B.label(s => { const x = min(8.2, 0.8 * B.map(s).y[1] / (s.aversion * s.vol * s.vol)); return [x, parts(x, s).wait]; }, 'risk', { text: true, size: 'sm', hue: 'teal', prefer: 'se', r: 8, optional: true, priority: 2, show: s => s.ahead });
      B.point(s => [s.best, s.least], { stroke: 'ink', r: 7, open: true, show: s => s.ahead && s.best > 0.5 && s.best < 10.4 });
      /* The total bends up on both sides of its least value, so the caption stands above the valley when that lies to the left. */
      const early = s => s.best < 3.2;
      B.title(R`Total cost $J(\tau)$`, { corner: 'ne', show: s => !early(s) });
      B.title(R`Total cost $J(\tau)$`, { at: s => clamp(1.85 * s.best, 1.7, 5), show: early });
      B.point(s => [s.horizon, s.cost], { hue: 'cobalt', r: 7.5 });
      A.knob('horizon', s => [s.horizon, s.pace], p => p[0], { axis: 'x', snap: 0.1, step: 0.1, hue: 'cobalt', name: 'Hours to trade', valueText: s => `${num(s.horizon, 1)} hours, cost ${num(s.cost)}` });
    }
  }));

  /* ---------- Labels that reach into the test block ---------- */
  const splitOf = s => splitRows(s.split, round(s.start), round(s.reach), round(s.embargo), s.purge, s.seed);
  const LOOKS = { train: { hue: 'cobalt', fill: 0.55 }, check: { hue: 'marigold', fill: 'solid' }, leak: { hue: 'rose', fill: 'solid' }, purged: { hue: 'muted', fill: 'paper', stroke: 'muted' }, embargo: { hue: 'muted', fill: 'hatch', stroke: 'muted' } };
  W.register(Object.assign(stage(360, 340), {
    id: 'fin.purged-split',
    title: 'Labels that see the test',
    tags: ['finance', 'machine learning', 'cross-validation', 'leakage', 'purging', 'embargo', 'quant-ml-risk::financial-ml-leakage-overfitting'],
    params: {
      split: { default: 'block', options: ['block', 'random'], label: 'Validation rows' },
      start: { default: 40, min: 0, max: ROWS - BLOCK, step: 1, discrete: true, label: 'First validation row' },
      reach: { default: 5, min: 1, max: 10, step: 1, discrete: true, label: 'Days each label looks ahead' },
      purge: { default: false, label: 'Purge overlapping rows' },
      embargo: { default: 0, min: 0, max: 8, step: 1, discrete: true, label: 'Embargo in rows' },
      seed: seedParam
    },
    derive(s) { const r = splitOf(s); return { train: r.train, leak: r.leak, purged: r.purged, held: r.embargo, leakShare: r.train ? r.leak / r.train : 0 }; },
    controls: [
      { type: 'segmented', key: 'split', label: 'Validation rows', options: [{ value: 'block', label: 'One block' }, { value: 'random', label: 'Random' }], animate: null },
      { type: 'toggle', key: 'purge', label: 'Purge', hue: 'cobalt' },
      { type: 'stepper', key: 'reach', label: 'Label length $h$' },
      { type: 'stepper', key: 'embargo', label: 'Embargo $e$' },
      Object.assign(newSample('New draw'), { show: s => s.split === 'random' })
    ],
    readout: [
      { label: 'Training rows', value: s => num(s.train, 0), hue: 'cobalt' },
      { label: 'Of these, leaking', value: s => num(s.leak, 0), hue: 'rose' },
      { label: 'Purged', value: s => num(s.purged, 0) },
      { label: 'Embargoed', value: s => num(s.held, 0) }
    ],
    describe: s => `${ROWS} daily rows. The label of each row reads prices over the next ${s.reach} days, so every row is drawn as a bar of that length. ${s.split === 'block' ? `Rows ${s.start} to ${s.start + BLOCK - 1} are held out for validation.` : `${BLOCK} randomly chosen rows are held out for validation.`} ${s.train} rows remain for training, and ${s.leak} of them have labels that share prices with a validation label. ${s.purge ? `Purging removed ${s.purged} rows.` : 'Without purging these rows stay, and the model can see part of the answers.'} The embargo removed ${s.held} more rows after the validation labels.`,
    goals: {
      clean: { prompt: 'One block: remove every training row whose label overlaps the validation labels.', check: s => s.split === 'block' && s.leak === 0, solution: { split: 'block', purge: true } },
      count: { prompt: 'Labels of 5 days, purged: choose the embargo that leaves 78 training rows.', check: s => s.split === 'block' && s.purge && s.reach === 5 && s.train === 78, solution: { split: 'block', start: 40, purge: true, reach: 5, embargo: 2 } },
      edge: { prompt: 'With purging on, place the block where only one side loses rows.', check: s => s.split === 'block' && s.purge && s.purged === s.reach, solution: { split: 'block', purge: true, start: 90 } },
      scatter: { prompt: 'Use random validation rows, and find a label length for which more than 4 of 5 training rows leak.', check: s => s.split === 'random' && !s.purge && s.leakShare > 0.8, solution: s => { const ok = seed => splitRows('random', s.start, 10, 0, false, seed).leak > 0.8 * splitRows('random', s.start, 10, 0, false, seed).train; return { split: 'random', purge: false, reach: 10, embargo: 0, seed: ok(s.seed) ? s.seed : range(99).map(i => i + 1).find(ok) }; } }
    },
    build(fig) {
      const [topBox, lowBox] = [(w, h) => [0, 78 + GAP, w, h], w => [0, 0, w, 78]];
      const X = s => [-1, ROWS + s.reach];
      const A = plot(fig, { box: topBox, x: X, y: s => [0, s.reach + 1], pad: { l: 8, r: 8, t: 30, b: 10 } });
      const B = plot(fig, { box: lowBox, x: X, y: [0, 1], pad: { l: 8, r: 8, t: 8, b: 6 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      const one = s => s.split === 'block';
      A.draw((s, { X: x, Y: y, m }) => (one(s) ? { d: `M${x(s.start)} ${y(m.y[1])}H${x(s.start + BLOCK - 1 + s.reach)}V${y(m.y[0])}H${x(s.start)}Z`, hue: 'marigold', fill: 0.16, stroke: false } : null), { quiet: true, layer: 'fill' });
      /* Rows take turns on h + 1 lanes, so the bars of one lane never touch. */
      A.draw((s, { X: x, Y: y }) => {
        const lanes = s.reach + 1;
        const h = max(3, 0.66 * (y(0) - y(1)));
        return Object.keys(LOOKS).map(name => ({
          d: splitOf(s).status.map((v, t) => { if (v !== name) return ''; const [a, b, c] = [x(t), x(t + s.reach), y(lanes - 0.5 - t % lanes)]; const r = min(h / 2, (b - a) / 2, 4); return `M${(a + r).toFixed(1)} ${(c - h / 2).toFixed(1)}H${(b - r).toFixed(1)}q${r} 0 ${r} ${r}v${(h - 2 * r).toFixed(1)}q0 ${r} ${-r} ${r}H${(a + r).toFixed(1)}q${-r} 0 ${-r} ${-r}v${(-(h - 2 * r)).toFixed(1)}q0 ${-r} ${r} ${-r}Z`; }).join(''),
          hue: LOOKS[name].hue, fill: LOOKS[name].fill, stroke: LOOKS[name].stroke || 'hue', width: name === 'purged' || name === 'embargo' ? 1 : 1.25, dash: name === 'purged' ? '2 2' : undefined
        }));
      }, { quiet: true, key: true });
      A.title(() => (fig.width < 400 ? 'Each bar: the days of one label' : 'Each bar spans the days that one label reads'), { corner: 'nw' });
      /* One square per row. A leaking row also stands out by its height. */
      B.draw((s, { X: x, Y: y }) => {
        const w = x(1) - x(0);
        return Object.keys(LOOKS).map(name => ({
          d: splitOf(s).status.map((v, t) => { if (v !== name) return ''; const [lo, hi] = [0.5, name === 'leak' ? 0.98 : 0.86]; return `M${(x(t - 0.5) + 0.15 * w).toFixed(1)} ${y(lo).toFixed(1)}h${(0.7 * w).toFixed(1)}V${y(hi).toFixed(1)}h${(-0.7 * w).toFixed(1)}Z`; }).join(''),
          hue: LOOKS[name].hue, fill: LOOKS[name].fill, stroke: LOOKS[name].stroke || false, width: 0.75
        }));
      }, { quiet: true });
      edgeNumbers(fig, B, { x: s => [0, 20, 40, 60, 80, 99].filter(v => !one(s) || abs(v - s.start - 4.5) * B.map(s).sx > 30).map(v => [v, String(v)]) });
      B.knob('start', s => [s.start + (BLOCK - 1) / 2, 0.26], p => round(p[0] - (BLOCK - 1) / 2), { axis: 'x', snap: 1, step: 1, hue: 'marigold', name: 'Validation block', valueText: s => `rows ${s.start} to ${s.start + BLOCK - 1}`, show: one });
    }
  }));

  /* ---------- The best of many tries ---------- */
  const triesOf = s => leaders(s.seed, s.trials, s.years, tidy(s.skill, 0.1));
  W.register(Object.assign(stage(430, 402), {
    id: 'fin.overfit',
    title: 'The best of many tries',
    tags: ['finance', 'backtest', 'overfitting', 'multiple testing', 'sharpe ratio', 'selection bias', 'quant-ml-risk::financial-ml-leakage-overfitting', 'quant-stochastic::statistical-inference-rigor'],
    params: {
      trials: { default: 5, min: 1, max: 200, step: 1, discrete: true, label: 'Strategies tried' },
      years: { default: 3, min: 1, max: 10, step: 1, discrete: true, label: 'Years of backtest' },
      skill: { default: 0, min: 0, max: 1.5, step: 0.1, label: 'True Sharpe ratio of every strategy' },
      /* The first picture is a typical run: its best backtest grows about like the average. */
      seed: Object.assign({}, seedParam, { default: 18 })
    },
    derive(s) {
      const order = triesOf(s);
      const pick = order[order.length - 1];
      const t = trial(s.seed, pick, s.years, tidy(s.skill, 0.1));
      return { pick, back: t.back, live: t.live, hope: s.skill + expectedMax(s.trials) / sqrt(s.years), alarm: falseAlarm(s.trials), single: bar(1) / sqrt(s.years), strict: bar(s.trials) / sqrt(s.years) };
    },
    controls: [
      { type: 'slider', key: 'trials', label: 'Tries $M$', digits: 0, animate: null },
      { type: 'stepper', key: 'years', label: 'Years of backtest' },
      newSample('New run')
    ],
    readout: [
      { label: 'Best backtest Sharpe', value: s => num(s.back), hue: 'persimmon' },
      { label: 'The same one, live', value: s => num(s.live), hue: 'cobalt' },
      { label: 'Chance of a false alarm', value: s => (s.alarm > 0.995 ? 'over 99%' : percent(s.alarm)) }
    ],
    describe: s => `${s.trials} simulated strategies, each with a true yearly Sharpe ratio of ${num(s.skill, 1)}, are tested on ${s.years} ${s.years === 1 ? 'year' : 'years'} of data. The best backtest has a Sharpe ratio of ${num(s.back)}. The same strategy then runs for ${s.years} more ${s.years === 1 ? 'year' : 'years'} and gets ${num(s.live)}. Picking the best of ${s.trials} gives ${num(s.hope)} on average, by luck alone${s.skill > 0.04 ? ' on top of the true skill' : ''}. With a test at the 5 percent level for each strategy without skill, the chance that at least one passes is ${percent(s.alarm)}. One test needs a Sharpe ratio above ${num(s.single)}. A search of this size needs ${num(s.strict)}.`,
    goals: {
      coin: { prompt: 'How many skill-free strategies make a false alarm about as likely as 64%?', check: s => abs(s.alarm - 0.6415) < 0.013, solution: { trials: 20 } },
      mirage: { prompt: 'Without any skill, find a best backtest with a Sharpe ratio above 1.5 that earns less than 0.5 live.', check: s => s.skill < 0.04 && s.back > 1.5 && s.live < 0.5, solution: s => { const ok = seed => { const all = leaders(seed, 200, 3, 0); const t = trial(seed, all[199], 3, 0); return t.back > 1.5 && t.live < 0.5; }; return { skill: 0, years: 3, trials: 200, seed: ok(s.seed) ? s.seed : [1, 2, 3, 4, 5, 6, 7, 8, 9].find(ok) }; } },
      longer: { prompt: 'Try 100 strategies or more, and choose backtests long enough to keep the average luck below a Sharpe ratio of 1.', check: s => s.trials >= 100 && s.skill < 0.04 && s.hope < 1, solution: { trials: 100, skill: 0, years: 10 } }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.55);
      const POINTS = 56;
      const drawn = s => range(min(s.trials, 90));
      const row = (s, k) => { const { line } = trial(s.seed, k, s.years, tidy(s.skill, 0.1)); return range(2 * POINTS + 1).map(i => line[round(i * (line.length - 1) / (2 * POINTS))]); };
      const heights = s => { const far = 2.7 * sqrt(s.years); const lift = 2 * s.years * s.skill; /* The titles need the top three tenths, so the highest point of the winner stays below them. */ const peak = max(...row(s, s.pick)); return [-far, max(1.3 * far + lift, (peak + 0.32 * far) / 0.68)]; };
      const A = plot(fig, { box: topBox, x: [0, 2], y: heights, pad: { l: 10, r: 10, t: 8, b: 8 } });
      const most = s => max(1.35 * bar(200) / sqrt(s.years) + s.skill, s.back * 1.15);
      const B = plot(fig, { box: lowBox, x: [-0.07, log10(200) + 0.05], y: s => [min(-0.35 / sqrt(s.years), s.back - 0.3), most(s)], pad: { l: 36, r: 12, t: 8, b: 8 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      A.draw((s, { X, Y, m }) => ({ d: `M${X(1)} ${Y(m.y[1])}H${X(m.x[1])}V${Y(m.y[0])}H${X(1)}Z`, hue: 'cobalt', fill: 0.1, stroke: false }), { quiet: true, layer: 'fill' });
      A.segment(s => [A.map(s).x[0], 0], s => [A.map(s).x[1], 0], { stroke: 'muted', width: 1.75 });
      A.draw((s, { px }) => ({ d: drawn(s).filter(k => k !== s.pick).map(k => pathOf(row(s, k).slice(0, POINTS + 1).map((v, i) => px(i / POINTS, v)))).join(''), stroke: 'muted', width: 1.1, opacity: 0.5 }), { quiet: true });
      A.draw((s, { px }) => {
        const all = row(s, s.pick).map((v, i) => px(i / POINTS, v));
        return [{ d: pathOf(all.slice(0, POINTS + 1)), hue: 'persimmon', stroke: 'hue', width: 3.5 }, { d: pathOf(all.slice(POINTS)), hue: 'cobalt', stroke: 'hue', width: 3.5 }];
      }, { quiet: true, key: true });
      A.segment(s => [1, A.map(s).y[0]], s => [1, A.map(s).y[1]], { stroke: 'ink', width: 2 });
      A.title(s => (s.trials === 1 ? 'Backtest of 1' : `Backtests of ${s.trials}`), { corner: 'nw', hue: 'persimmon' });
      A.title('The winner, live', { corner: 'ne', hue: 'cobalt' });
      const grid = range(81).map(i => log10(200) * i / 80);
      B.segment(s => [0, s.single], s => [log10(200), s.single], { stroke: 'muted', width: 2, dash: '3 6' });
      B.draw((s, { px }) => { const marks = grid.map(x => px(x, bar(pow(10, x)) / sqrt(s.years))); return { d: pathOf(marks), stroke: 'ink', width: 2.5, dash: '9 6', marks }; });
      B.draw((s, { px }) => { const marks = range(200).map(i => px(log10(i + 1), s.skill + expectedMax(i + 1) / sqrt(s.years))); return { d: pathOf(marks), hue: 'cobalt', stroke: 'hue', width: 3.5, marks }; });
      B.draw((s, { px }) => {
        const out = [];
        let last = null;
        triesOf(s).forEach((k, i) => { const v = trial(s.seed, k, s.years, tidy(s.skill, 0.1)).back; if (last !== null && v !== last) out.push(px(log10(i + 1), last)); out.push(px(log10(i + 1), v)); last = v; });
        return { d: pathOf(out), hue: 'persimmon', stroke: 'hue', width: 3 };
      }, { quiet: true });
      const roomy = () => fig.height > 300;
      B.label(s => [log10(46), bar(46) / sqrt(s.years)], 'bar for the whole search', { text: true, size: 'sm', prefer: 'nw', r: 6, priority: 2, optional: true, show: roomy });
      B.label(s => [0.02, s.single], 'bar for one test', { text: true, size: 'sm', hue: 'muted', prefer: 'ne', r: 4, priority: 1, optional: true, show: s => s.trials > 24 && roomy() && fig.width > 480 });
      B.label(s => [log10(110), s.skill + expectedMax(110) / sqrt(s.years)], 'average luck', { text: true, size: 'sm', hue: 'cobalt', prefer: 's', r: 36, priority: 2, optional: true, show: roomy });
      edgeNumbers(fig, B, { x: [1, 10, 100].map(v => [log10(v) + (v === 1 ? 0.03 : 0), String(v)]), y: s => { const [lo, hi] = B.map(s).y; const st = root.MathFig.niceStep((hi - lo) / 5); const out = []; for (let v = ceil((lo + 0.3 * st) / st) * st; v < hi - 0.5 * st; v += st) out.push([v, short(v)]); return out; }, inset: 31, head: 34 });
      B.title(() => (fig.width < 400 ? 'Best Sharpe ratio' : 'Best Sharpe ratio against the number of tries'), { corner: 'nw', hue: 'persimmon' });
      B.knob('trials', s => [log10(s.trials), s.back], null, { to: p => ({ trials: clamp(round(pow(10, p[0])), 1, 200) }), step: [0.1, 0.1], hue: 'persimmon', name: 'Strategies tried', valueText: s => `${s.trials} tried, best Sharpe ratio ${num(s.back)}` });
    }
  }));

  /* ---------- A hidden state ---------- */
  const hiddenOf = s => regimes(tidy(s.stay, 0.001), tidy(s.calm, 0.01), tidy(s.storm, 0.01), s.seed);
  const dayWhere = (s, ok) => { const { chance } = hiddenOf(s); const near = range(DAYS).filter(i => ok(chance[i])).sort((a, b) => abs(a - s.day) - abs(b - s.day)); return near.length ? { day: near[0] } : null; };
  const usual = { stay: 0.97, calm: 1, storm: 2.5, seed: 1 };
  W.register(Object.assign(stage(420, 402), {
    id: 'fin.regimes',
    title: 'Calm or storm: what the returns reveal',
    tags: ['finance', 'regimes', 'hidden markov model', 'filter', 'model averaging', 'volatility', 'quant-ml-risk::model-uncertainty-regime-shifts'],
    params: {
      day: { default: 60, min: 0, max: DAYS - 1, step: 1, discrete: true, label: 'Day' },
      storm: { default: 2.5, min: 0.5, max: 5, step: 0.1, label: 'Volatility in the storm' },
      calm: { default: 1, min: 0.5, max: 2, step: 0.1, label: 'Volatility in the calm' },
      stay: { default: 0.97, min: 0.8, max: 0.995, step: 0.005, label: 'Chance to stay in a state for one more day' },
      truth: { default: false, label: 'Show the true state' },
      seed: seedParam
    },
    derive(s) {
      const h = hiddenOf(s);
      const day = round(s.day);
      const p = h.chance[day];
      const ahead = s.stay * p + (1 - s.stay) * (1 - p);
      return { chance: p, ahead, forecast: sqrt(ahead * s.storm * s.storm + (1 - ahead) * s.calm * s.calm), wrong: h.wrong, state: h.truth[day], move: h.returns[day] };
    },
    controls: [
      { type: 'slider', key: 'day', label: 'Day', digits: 0, animate: null },
      { type: 'slider', key: 'storm', label: 'Storm volatility in %', digits: 1, hue: 'persimmon', animate: null },
      { type: 'toggle', key: 'truth', label: 'Show the true state', hue: 'persimmon' },
      newSample('New run')
    ],
    readout: [
      { label: 'Chance of storm today', value: s => percent(s.chance), hue: 'persimmon' },
      { label: 'Averaged forecast for tomorrow', value: s => `${num(s.forecast)}%`, hue: 'cobalt' },
      { label: 'Days called wrong', value: s => percent(s.wrong), show: s => s.truth }
    ],
    describe: s => `${DAYS} simulated daily returns from a market with two hidden states. The daily volatility is ${num(s.calm, 1)} percent in the calm and ${num(s.storm, 1)} percent in the storm, and a state lasts for another day with chance ${num(s.stay, 3)}. A filter that knows these numbers and sees only the returns up to day ${s.day} gives the storm a chance of ${percent(s.chance)}. Averaging both models with these weights gives a volatility forecast of ${num(s.forecast)} percent for the next day. ${s.truth ? `The true state on that day is ${s.state ? 'storm' : 'calm'}, and the filter calls ${percent(s.wrong)} of all days wrong.` : 'The true state is hidden.'} The filter always needs some days to notice a change.`,
    goals: {
      sure: { prompt: 'Find a day on which the filter is at least 95% sure of a storm.', check: s => s.storm > s.calm + 0.05 && s.chance >= 0.95, solution: s => { const q = Object.assign({}, s, { storm: max(s.storm, s.calm + 1.5) }); const hit = dayWhere(q, p => p >= 0.95); return hit ? Object.assign({ storm: tidy(q.storm, 0.1) }, hit) : Object.assign({}, usual, dayWhere(Object.assign({}, s, usual), p => p >= 0.95)); } },
      torn: { prompt: 'Find a day on which the filter cannot decide: between 40% and 60%.', check: s => abs(s.storm - s.calm) > 0.05 && s.chance >= 0.4 && s.chance <= 0.6, solution: s => { const mid = p => p >= 0.4 && p <= 0.6; const hit = abs(s.storm - s.calm) > 0.05 && dayWhere(s, mid); return hit || Object.assign({}, usual, dayWhere(Object.assign({}, s, usual), mid)); } },
      blind: { prompt: 'Choose the storm volatility for which the returns reveal nothing about the state.', check: s => abs(s.storm - s.calm) < 0.01, solution: s => ({ storm: s.calm }) }
    },
    build(fig) {
      const [topBox, lowBox] = stacked(0.5);
      const X = [-3, DAYS + 2];
      const tall = s => { let far = 0; hiddenOf(s).returns.forEach(v => { far = max(far, abs(v)); }); return max(far, 2.1 * max(s.storm, s.calm)); };
      const A = plot(fig, { box: topBox, x: X, y: s => [-1.08 * tall(s), 1.5 * tall(s)], pad: { l: 48, r: 10, t: 8, b: 8 } });
      const B = plot(fig, { box: lowBox, x: X, y: [-0.06, 1.36], pad: { l: 48, r: 10, t: 8, b: 8 } });
      A.frame({ grid: false, xAxis: false, yAxis: false });
      B.frame({ grid: false, xAxis: false, yAxis: false });
      const bands = (s, { X: x, Y: y, m }) => { if (!s.truth) return null; const { truth } = hiddenOf(s); let d = ''; for (let i = 0; i < DAYS; i++) { if (!truth[i] || (i && truth[i - 1])) continue; let e = i; while (e < DAYS && truth[e]) e += 1; d += `M${x(i - 0.5)} ${y(m.y[1])}H${x(e - 0.5)}V${y(m.y[0])}H${x(i - 0.5)}Z`; } return d ? { d, hue: 'persimmon', fill: 0.18, stroke: false } : null; };
      [A, B].forEach(P => P.draw(bands, { quiet: true, layer: 'fill' }));
      A.draw((s, { px }) => { const { forecast } = hiddenOf(s); return { d: pathOf(forecast.map((v, i) => px(i, 2 * v)).concat(forecast.map((v, i) => px(i, -2 * v)).reverse()), true), hue: 'cobalt', stroke: 'hue', width: 2, fill: 0.14 }; }, { quiet: true, layer: 'fill' });
      A.draw((s, { px }) => ({ d: hiddenOf(s).returns.map((v, i) => { const [x, y] = px(i, v); return `M${x.toFixed(1)} ${px(i, 0)[1].toFixed(1)}V${y.toFixed(1)}`; }).join(''), stroke: 'ink', width: max(1, 0.55 * A.map(s).sx) }), { quiet: true });
      edgeNumbers(fig, A, { y: s => { const st = root.MathFig.niceStep(tall(s) / 1.6); return [-st, 0, st].map(v => [v, `${short(v)}%`]); }, inset: 43, head: 34 });
      A.title(() => (fig.width < 400 ? 'Returns; band: 2 forecasts' : 'Returns; band: two times the averaged forecast'), { corner: 'nw', hue: 'cobalt' });
      B.segment([0, 0.5], [DAYS + 2, 0.5], { stroke: 'muted', width: 1.5, dash: '2 6' });
      B.draw((s, { px }) => ({ d: pathOf([px(0, 0)].concat(hiddenOf(s).chance.map((p, i) => px(i, p)), [px(DAYS - 1, 0)]), true), hue: 'persimmon', stroke: false, fill: 0.2 }), { quiet: true, layer: 'fill' });
      B.draw((s, { px }) => ({ d: pathOf(hiddenOf(s).chance.map((p, i) => px(i, p))), hue: 'persimmon', stroke: 'hue', width: 2.75 }), { quiet: true, key: true });
      edgeNumbers(fig, B, { y: [[0, '0%'], [0.5, '50%'], [1, '100%']], inset: 43, head: 34 });
      B.title(() => (fig.width < 400 ? 'Chance of storm' : 'Chance of storm, from the returns so far'), { corner: 'nw', hue: 'persimmon' });
      A.segment(s => [s.day, A.map(s).y[0]], s => [s.day, 1.05 * tall(s)], { stroke: 'ink', width: 1.5, dash: '3 5' });
      B.knob('day', s => [s.day, s.chance], p => round(p[0]), { axis: 'x', snap: 1, step: 1, hue: 'persimmon', name: 'Day', valueText: s => `day ${s.day}, chance of storm ${percent(s.chance)}` });
    }
  }));
})(typeof window !== 'undefined' ? window : globalThis);
