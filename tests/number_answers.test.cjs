// The rules of js/modules/vary_*.js compute an answer from the numbers that they draw. For these courses the answer is
// worked out a second time here, from the numbers that stand in the drawn question and in another way than the rule does it.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadCurriculum } = require('../tools/check_content.cjs');

const context = loadCurriculum();
const engine = context.ProblemEngine;

const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);
const sum = list => list.reduce((a, b) => a + b, 0);
const mean = list => sum(list) / list.length;
const columns = A => A[0].map((_, j) => A.map(row => row[j]));
const mul = (A, B) => A.map(row => columns(B).map(col => dot(row, col)));
const apply = (A, v) => A.map(row => dot(row, v));
const power = (A, n) => Array.from({ length: n - 1 }).reduce(M => mul(M, A), A);
const det = A => (A.length === 1 ? A[0][0] : sum(A[0].map((n, j) => (j % 2 ? -n : n) * det(A.slice(1).map(row => row.filter((_, k) => k !== j))))));
const rank = A => { /* the size of the largest square part whose determinant is not zero */
  const pick = (n, k) => (k === 0 ? [[]] : n < k ? [] : [...pick(n - 1, k), ...pick(n - 1, k - 1).map(s => [...s, n - 1])]);
  for (let k = Math.min(A.length, A[0].length); k > 0; k--) {
    if (pick(A.length, k).some(rows => pick(A[0].length, k).some(cols => Math.abs(det(rows.map(i => cols.map(j => A[i][j])))) > 1e-9))) return k;
  }
  return 0;
};
const solve = (A, b) => A[0].map((_, j) => det(A.map((row, i) => row.map((n, k) => (k === j ? b[i] : n)))) / det(A)); /* Cramer */
const least = (A, b) => solve(mul(columns(A), A), apply(columns(A), b));
const eigen = A => { const t = A[0][0] + A[1][1], root = Math.sqrt(t * t - 4 * det(A)); return [(t - root) / 2, (t + root) / 2]; };
const singular = A => eigen(mul(columns(A), A)).map(Math.sqrt);
const search = (f, lo, hi) => { for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (f(mid) * f(lo) > 0) lo = mid; else hi = mid; } return (lo + hi) / 2; };

/* The numbers of a question in their order, and its matrices. A letter k in a matrix stays a letter. */
const numbers = text => (text.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const matrices = text => [...text.matchAll(/\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}/g)].map(m => m[1].split('\\\\').map(row => row.split('&').map(n => (/^-?[\d.]+$/.test(n) ? Number(n) : n))));
const WORDS = { one: 1, two: 2, three: 3, four: 4, first: 1, second: 2, third: 3, fourth: 4 };
const word = (text, rule) => WORDS[text.match(rule)[1]];
const row = (n, k) => Array.from({ length: k }, (_, i) => n.slice(3 * i, 3 * i + 3));
/* The coefficient in front of a letter: x, -x, or 3x. */
const before = (text, letter) => { const [, sign, size] = text.match(new RegExp(`([-+]?)(\\d*)${letter}`)); return (sign === '-' ? -1 : 1) * Number(size || 1); };

const WAYS = {
  'linear-algebra::vectors-span-independence': [
    ([a, b, c, d, k, m]) => k * b + m * d,
    ([a, b, c]) => search(k => a * k - b * c, -100, 101),
    ([p, q, , , m]) => solve([[1, m], [0, 1]], [p, q])[0],
    ([p, q, c, d, e, f]) => solve([[c, e], [d, f]], [p, q])[0],
    ([a, b, c, d, r, w]) => solve([[a, c], [b, d]], [r, w])[1],
    ([, a, , , , b, s, q]) => search(k => det([[1, a, 0], [0, 1, b], [s, q, k]]), -90, 91),
    n => rank(row(n, 4)),
    ([n]) => n,
    ([p, q, , , c, d, , e]) => { const [a, b] = solve([[1, d], [0, 1]], [p, q]); return a * c + b * e; },
    ([, , , , , q]) => -q,
    ([a, b]) => search(k => a * b - k * k, 0, 100),
    n => { const [a, q, r] = n.slice(-3); return least([[1, 0], [1, 1], [1, 2]], [a, q, r])[1]; }
  ],
  'linear-algebra::linear-maps-matrices': [
    (n, [A]) => apply(A, n.slice(-2))[0],
    ([a, b, c, d, k, m]) => apply([[a, c], [b, d]], [k, m])[1],
    ([, n]) => n,
    ([i, j], [A, B]) => mul(A, B)[i - 1][j - 1],
    ([f, , g, , n, m]) => f * n + g * m,
    ([, , a, , , , c]) => mul([[a, c]], [[-1], [1]])[0][0],
    (n, [N]) => power(N, n.at(-1))[0][1],
    ([t, r]) => r * Math.cos((90 - t) * Math.PI / 180),
    ([f, s, t, a, b]) => apply(power([[0, f], [s, t]], 2), [a, b])[1],
    (n, [A, B]) => mul(A, B)[0][0] - mul(B, A)[0][0],
    ([, , a, , , , c, , p, q]) => dot(solve([[2, 1], [1, 1]], [p, q]), [a, c]),
    n => n[0] * n[5]
  ],
  'linear-algebra::solving-linear-systems': [
    ([s, d]) => solve([[1, 1], [1, -1]], [s, d])[0],
    ([a, c, b, d]) => solve([[1, a], [0, b]], [c, d])[0],
    (n, [A]) => rank(A),
    ([p, , , q, , , s]) => solve([[1, 1, 1], [1, 2, 3], [1, 4, 9]], [p, q, s])[2],
    ([a, b, p, c, d, q]) => solve([[a, b], [c, d]], [p, q])[1],
    ([b, , m]) => search(k => det([[1, b], [m, k]]), -200, 201),
    ([, n, r]) => n - r,
    ([p, q, d, c]) => solve([[1, 1, 0], [0, 1, 1], [0, 0, 1]], [p, q, c])[0],
    ([p, , , q, e, f, g]) => { const [m, n] = solve([[1, 1], [1, 2]], [e, f]); assert.equal(m + 4 * n, g); return m * p + n * q; },
    (n, [[a, b, [p, q]]]) => search(k => det([a, b, [p, q, k]]), -400, 401),
    ([, , p, , q, , s]) => solve([[1, 1, 1], [4, 2, 1], [9, 3, 1]], [p, q, s])[0],
    ([p, , , u, , , t]) => p + (u - p) * t
  ],
  'linear-algebra::subspaces-rank-nullity': [
    ([, n, r]) => n - r,
    ([y], [[[a, b]]]) => search(k => a * k + b * y, -300, 301),
    ([n]) => n - 1,
    (n, [A]) => rank(A),
    (n, [A]) => { const [s, t] = n.slice(-2); return -dot(A[0].slice(2), [s, t]); },
    ([n, m]) => n - m,
    (n, m, text) => -before(text, 'g') * n.at(-1),
    (n, [[[a, c], [b]]]) => search(k => det([[a, c], [b, k]]), -200, 201),
    ([n], m, text) => n - word(text, /has (\w+) independent/),
    ([, , p, q, , , b, , , e]) => -(p * b + q * e),
    ([n], m, text) => { const k = word(text, /its (\w+) derivative/); return Array.from({ length: n + 1 }, (_, i) => i).filter(i => i >= k).length; },
    ([n, , a, b]) => rank(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? a : b))))
  ],
  'linear-algebra::determinants-volume': [
    (n, [A]) => det(columns(A)),
    ([a, b, c, d]) => Math.sqrt((a * a + b * b) * (c * c + d * d) - (a * c + b * d) ** 2),
    ([, , d]) => -d,
    ([n, , d, k]) => det(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? k : 0)))) * d,
    (n, [A]) => det(columns(A)),
    ([d, a]) => Math.sqrt(d * d) * a,
    (n, [[[, b], [c, d]]]) => search(k => det([[k, b], [c, d]]), -200, 201),
    ([a, b]) => a * a / b,
    (n, [A]) => det(columns(A)),
    n => Math.abs(det(columns(row(n, 3)))),
    n => { const [r, t] = n.slice(-2), [c, s] = [Math.cos(t), Math.sin(t)]; return Math.round(det([[c, -r * s], [s, r * c]]) * 1e9) / 1e9; },
    ([n, , d]) => (n % 2 ? -d : d)
  ],
  'linear-algebra::orthogonality-least-squares': [
    ([a, c, d]) => search(k => dot([a, k], [c, d]), -300, 301),
    n => Math.hypot(...n),
    ([a, b], m, text) => Math.abs(/\$x\$-axis/.test(text) ? b : a),
    n => least(n.slice(3, 6).map(a => [a]), n.slice(0, 3))[0],
    ([, p, , q, , s]) => least([[1, 0], [1, 1], [1, 2]], [p, q, s])[1],
    ([, p, , q, , s]) => dot(least([[1, 1], [1, 2], [1, 3]], [p, q, s]), [1, 4]),
    ([, , , a, b, c]) => least([[1], [2], [3]], [a, b, c])[0],
    ([p, q, a, b]) => least([[p], [q]], [a, b])[0],
    n => dot(n, n) - 3 * mean(n) ** 2,
    ([a, b, c]) => { const [s] = least([[1, 0], [1, 0], [0, 1]], [a, b, c]); return s; },
    n => { const [u, v] = row(n, 2); return v[0] - least(u.map(a => [a]), v)[0] * u[0]; },
    ([a, b]) => -(a + b)
  ],
  'linear-algebra::eigenvalues-diagonalization': [
    (n, [A]) => eigen(A)[1],
    n => search(m => m + n[3] - n[2], -100, 101),
    n => n.slice(-3).reduce((a, b) => a * b, 1),
    ([p, q], [A]) => dot(apply(A, [p, q]), [p, q]) / dot([p, q], [p, q]),
    (n, [[[a], [c, d]]]) => search(k => det([[a - n.at(-1), k], [c, d - n.at(-1)]]), -500, 501),
    ([a, b, n]) => eigen(power([[a, 0], [0, b]], n))[1],
    ([l, e]) => Math.floor(Math.log(e) / Math.log(l) + 1e-12) + 1,
    (n, [A]) => apply(power(A, 400), [1, 0])[0],
    ([n, a, b], [A]) => apply(power(A, n), [a, b])[0],
    (n, [A]) => { const p = power(A, 60); return p[0][0] / p[1][0]; },
    (n, [J]) => power(J, n.at(-1))[0][1],
    (n, [[[d]]]) => search(a => eigen([[d, a], [a, d]])[1] - n.at(-1), 0, 50)
  ],
  'linear-algebra::symmetric-matrices-svd': [
    ([a, b]) => Math.sqrt(Math.max(a * a, b * b)),
    ([p, q], [M]) => dot([p, q], apply(M, [p, q])),
    (n, m, text) => before(text, 'xy') / 2,
    (n, [M]) => Math.max(...Array.from({ length: 20000 }, (_, i) => { const u = [Math.cos(i * Math.PI / 20000), Math.sin(i * Math.PI / 20000)]; return dot(u, apply(M, u)); })),
    (n, [M]) => eigen(M)[0],
    n => rank(n.map((a, i) => n.map((_, j) => (i === j ? a : 0)))),
    (n, [M]) => singular(M)[1],
    n => { const points = [0, 1, 2].map(i => n.slice(2 * i, 2 * i + 2)), c = columns(points); return eigen(c.map(a => c.map(b => dot(a, b) / 2)))[1]; },
    (n, [M]) => { const s = singular(M); return s[0] * s[1]; },
    n => dot(n.slice(-2), n.slice(-2)),
    (n, [M]) => { const G = mul(columns(M), M); return G[0][0] + G[1][1]; },
    (n, [[[a], [, b]]]) => search(c => eigen([[a, c], [c, b]])[0], 0, 100)
  ]
};

for (const course of [...new Set(Object.keys(WAYS).map(key => key.split('::')[0]))]) {
  test(`the answers of ${course} are right when they are worked out from the drawn question alone`, () => {
    const faults = [];
    for (const [key, ways] of Object.entries(WAYS).filter(([key]) => key.startsWith(`${course}::`))) {
      const topic = context.MATH_MODULES.find(m => m.id === course).topics.find(t => t.id === key.split('::')[1]);
      const written = topic.freeResponse.map(prob => context.MathNumbers[key].find(rule => engine.withNumbers(rule.question, engine.completeRule(rule, rule.first)) === prob.question));
      assert.equal(ways.length, written.length, key);
      written.forEach((rule, i) => {
        if (!rule) { assert.equal(ways[i], null, `${key} ${i} keeps its numbers`); return; }
        for (let draw = 0; draw < 60; draw++) {
          const v = draw ? engine.rollNumbers(rule, `second way ${draw}`) : engine.completeRule(rule, rule.first);
          const question = engine.withNumbers(rule.question, v);
          const answer = ways[i](numbers(question.replace(/_\{?[\dn][^=,$]*?\}?(?=[-+=,)$])/g, '')), matrices(question), question);
          if (Math.abs(answer - v.x) <= Math.max(topic.freeResponse[i].tolerance || 0, 1e-6) + 1e-6) continue;
          faults.push(`${key} ${i}: ${question} The rule says ${v.x}, and the second way gives ${answer}.`);
          break;
        }
      });
    }
    assert.deepEqual(faults, []);
  });
}
