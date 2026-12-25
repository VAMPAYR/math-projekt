/* Problems of Calculus 3A: Vectors, Partials, and Multiple Integrals that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs calculus-3 tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};

  const par = n => (n < 0 ? `(${n})` : String(n));
  const term = (n, s = '') => (n === 0 ? '' : ` ${n < 0 ? '-' : '+'} ${s && Math.abs(n) === 1 ? '' : Math.abs(n)}${s}`);
  const head = (n, s) => (Math.abs(n) === 1 ? (n < 0 ? '-' : '') : String(n)) + s;
  const plane = (a, b, c) => head(a, 'x') + term(b, 'y') + term(c, 'z');
  const vecs = (...a) => [`<${a.join(',')}>`, `<${a.join(', ')}>`, `(${a.join(',')})`];
  const pts = (...a) => [`(${a.join(',')})`, `(${a.join(', ')})`, `<${a.join(',')}>`];
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const pis = (p, q = 1) => { const g = gcd(p, q), n = p / g, d = q / g, k = n === 1 ? '' : n; return d === 1 ? [`${k}pi`] : [`${k}pi/${d}`, `(${n}/${d})pi`]; };
  const piTex = (p, q = 1) => { const g = gcd(p, q), n = p / g, d = q / g, k = n === 1 ? '' : n; return d === 1 ? `${k}\\pi` : `\\frac{${k}\\pi}{${d}}`; };
  const pow = (s, e) => (e === 0 ? '' : e === 1 ? s : `${s}^${e}`);
  const mono = (c, i, j) => { const rest = pow('x', i) + pow('y', j); return (rest && Math.abs(c) === 1 ? (c < 0 ? '-' : '') : String(c)) + rest; };
  const TRIP = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
  const QUAD = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11]];
  const turn = (q, i) => [q[i % 3], q[(i + 1) % 3], q[(i + 2) % 3]];
  const lim = n => (n >= 0 && n <= 9 ? String(n) : `{${n}}`);
  const PAIRS = (() => {
    const out = [], set = [-2, -1, 1, 2, 3];
    for (const a of [1, 2, 3]) for (const b of set) for (const c of [-1, 0, 1, 2]) for (const d of set) for (const e of [-1, 0, 1, 2]) for (const f of set) {
      const n = [b * f - c * e, c * d - a * f, a * e - b * d], s = n[0] * n[0] + n[1] * n[1] + n[2] * n[2];
      if (n.every(k => k !== 0) && Number.isInteger(Math.sqrt(s))) out.push([a, b, c, d, e, f]);
    }
    return out;
  })();

  numbers['calculus-3::vectors'] = [
    {
      question: S`$\|\langle @a, @b \rangle\| =$?`,
      first: { i: 0, s: 1, t: 1, k: 0 },
      draw: r => ({ i: r.int(0, TRIP.length - 1), s: r.sign(), t: r.sign(), k: r.int(0, 1) }),
      work: v => ({ a: v.s * TRIP[v.i][v.k], b: v.t * TRIP[v.i][1 - v.k], p: TRIP[v.i][v.k] ** 2, q: TRIP[v.i][1 - v.k] ** 2, x: TRIP[v.i][2] }),
      explanation: S`$\sqrt{@p + @q} = @x$.`,
      slips: [
        [v => Math.abs(v.a) + Math.abs(v.b), 'You added the sizes of the components. Square them, add, and take the square root.'],
        [v => v.p + v.q, 'That is the sum of the squares. Take its square root.']
      ]
    },
    {
      question: S`$\langle @a, @b \rangle \cdot \langle @c, @d \rangle =$?`,
      first: { a: 2, b: 3, c: 1, d: -1 },
      draw: r => ({ a: r.sign() * r.int(2, 9), b: r.sign() * r.int(2, 9), c: r.sign() * r.int(1, 7), d: r.sign() * r.int(1, 7) }),
      work: (v, w) => ({ C: par(v.c), D: par(v.d), t: term(v.b, `(${v.d})`), p: v.a * v.c, q: w.plus(v.b * v.d), x: v.a * v.c + v.b * v.d }),
      when: v => (v.a - v.b) * (v.c - v.d) !== 0,
      explanation: S`$@a(@c)@t = @p @q = @x$.`,
      slips: [
        [v => v.a * v.c - v.b * v.d, 'Check the sign of the second product. The dot product adds the two products, each with its own sign.'],
        [v => v.a * v.d + v.b * v.c, 'You multiplied across the components. Pair the first with the first and the second with the second.']
      ]
    },
    {
      question: S`$\langle @a,@b \rangle + \langle @c,@d \rangle =$?`,
      first: { a: 1, b: 2, c: 3, d: 4 },
      draw: r => ({ a: r.sign() * r.int(1, 9), b: r.int(1, 12), c: r.int(1, 12), d: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ e: v.a + v.c, f: v.b + v.d, s: w.plus(v.c), t: w.plus(v.d), x: `<${v.a + v.c},${v.b + v.d}>` }),
      accept: v => vecs(v.e, v.f),
      explanation: S`Add componentwise: $\langle @a @s, @b @t \rangle = \langle @e, @f \rangle$.`,
      check: v => v.e === v.a + v.c && v.f === v.b + v.d,
      slips: [
        [v => `<${v.a - v.c},${v.b - v.d}>`, 'You subtracted the second vector. Add the matching components.'],
        [v => v.a * v.c + v.b * v.d, 'That is the dot product, a single number. A sum of two vectors is again a vector.']
      ]
    },
    {
      question: S`What is the distance between the points $(@a, @b, @c)$ and $(@d, @e, @f)$?`,
      first: { i: 0, k: 0, s: 1, t: 1, u: 1, a: 1, b: 2, c: 3 },
      draw: r => ({ i: r.int(0, QUAD.length - 1), k: r.int(0, 2), s: r.sign(), t: r.sign(), u: r.sign(), a: r.int(-6, 6), b: r.int(-6, 6), c: r.int(-6, 6) }),
      work: v => { const q = turn(QUAD[v.i], v.k), g = v.s * q[0], h = v.t * q[1], j = v.u * q[2]; return { d: v.a + g, e: v.b + h, f: v.c + j, g, h, j, p: g * g, q: h * h, m: j * j, n: g * g + h * h + j * j, x: QUAD[v.i][3] }; },
      explanation: S`The differences of the coordinates are $@g$, $@h$, and $@j$. The distance is $\sqrt{@p + @q + @m} = \sqrt{@n} = @x$.`,
      check: v => (v.d - v.a) ** 2 + (v.e - v.b) ** 2 + (v.f - v.c) ** 2 === v.x * v.x,
      slips: [
        [v => Math.abs(v.g) + Math.abs(v.h) + Math.abs(v.j), 'You added the sizes of the three differences. Square each one, add the squares, and take the square root.'],
        [v => v.n, 'That is the square of the distance. Take the square root.']
      ]
    },
    {
      question: S`Find $\langle @a, @b, @c \rangle \times \langle @d, @e, @f \rangle$. Write it as &lt;a,b,c&gt;.`,
      first: { a: 2, b: 1, c: 3, d: 1, e: 4, f: -2 },
      draw: r => ({ a: r.sign() * r.int(1, 4), b: r.sign() * r.int(1, 4), c: r.sign() * r.int(1, 4), d: r.sign() * r.int(1, 4), e: r.sign() * r.int(1, 4), f: r.sign() * r.int(1, 4) }),
      work: v => { const p = v.b * v.f - v.c * v.e, q = v.c * v.d - v.a * v.f, m = v.a * v.e - v.b * v.d; return { p, q, m, A: par(v.a), B: par(v.b), C: par(v.c), D: par(v.d), E: par(v.e), F: par(v.f), x: `<${p},${q},${m}>` }; },
      accept: v => vecs(v.p, v.q, v.m),
      when: v => v.q !== 0 && v.p !== 0,
      explanation: S`First component: $@B \cdot @F - @C \cdot @E = @p$. Second: $@C \cdot @D - @A \cdot @F = @q$. Third: $@A \cdot @E - @B \cdot @D = @m$. The product is $\langle @p, @q, @m \rangle$.`,
      check: v => v.a * v.p + v.b * v.q + v.c * v.m === 0 && v.d * v.p + v.e * v.q + v.f * v.m === 0,
      slips: [
        [v => `<${v.p},${-v.q},${v.m}>`, 'Check the middle component. It is $a_3 b_1 - a_1 b_3$, in that order.'],
        [v => `<${-v.p},${-v.q},${-v.m}>`, 'You computed the product in the other order. Swapping the two vectors changes every sign.']
      ]
    },
    {
      question: S`$@k\langle @a, @b \rangle =$?`,
      first: { k: 2, a: 1, b: 3 },
      draw: r => ({ k: r.int(2, 9), a: r.sign() * r.int(1, 9), b: r.sign() * r.int(2, 9) }),
      work: v => ({ e: v.k * v.a, f: v.k * v.b, x: `<${v.k * v.a},${v.k * v.b}>` }),
      accept: v => vecs(v.e, v.f),
      explanation: S`Scalar multiplication: $@k\langle @a, @b \rangle = \langle @e, @f \rangle$.`,
      check: v => v.e === v.k * v.a && v.f === v.k * v.b,
      slips: [
        [v => `<${v.e},${v.b}>`, 'You multiplied only the first component. The number in front multiplies every component.'],
        [v => `<${v.a + v.k},${v.b + v.k}>`, 'You added the number. A number in front of a vector multiplies each component.']
      ]
    },
    {
      question: S`For which number $k$ are $\langle @a, k \rangle$ and $\langle @b, @c \rangle$ perpendicular?`,
      first: { b: 3, c: 2, m: 3 },
      draw: r => ({ b: r.sign() * r.int(2, 6), c: r.sign() * r.int(2, 6), m: r.sign() * r.int(1, 3) }),
      work: v => { const a = v.c * v.m; return { a, B: par(v.b), p: a * v.b, t: term(v.c, 'k'), x: -v.b * v.m }; },
      when: v => Math.abs(v.b) !== Math.abs(v.c),
      explanation: S`The dot product must be 0: $@a \cdot @B = @p$, so $@p@t = 0$ and $k = @x$.`,
      check: v => v.a * v.b + v.x * v.c === 0,
      slips: [
        [v => -v.x, 'Check the sign. The two products must add to 0.'],
        [v => (v.a * v.c) / v.b, 'That value makes the vectors parallel. For perpendicular vectors the dot product is 0.']
      ]
    },
    {
      question: S`Unit vector in direction of $\langle @a, @b \rangle$:`,
      first: { i: 0, s: 1, t: 1, k: 0 },
      draw: r => ({ i: r.pick([0, 1, 2, 4]), s: r.sign(), t: r.sign(), k: r.int(0, 1) }),
      work: (v, w) => { const a = v.s * TRIP[v.i][v.k], b = v.t * TRIP[v.i][1 - v.k], c = TRIP[v.i][2]; return { a, b, c, p: a * a, q: b * b, f: w.frac(a, c), g: w.frac(b, c), x: `<${w.slash(a, c)},${w.slash(b, c)}>` }; },
      accept: (v, w) => { const out = vecs(w.slash(v.a, v.c), w.slash(v.b, v.c)); return v.c === 5 || v.c === 10 ? [...out, `<${v.a / v.c},${v.b / v.c}>`] : out; },
      explanation: S`$|\vec{v}| = \sqrt{@p + @q} = @c$. $\hat{v} = \langle @f, @g \rangle$.`,
      check: v => v.p + v.q === v.c * v.c,
      slips: [
        [v => `<${v.a},${v.b}>`, 'That is the given vector, and its length is not 1. Divide each component by the length.'],
        [(v, w) => `<${w.slash(v.b, v.c)},${w.slash(v.a, v.c)}>`, 'The components changed places. Divide each component by the length and keep the order.']
      ]
    },
    {
      question: S`What is the vector from the point $A(@a, @b, @c)$ to the point $B(@d, @e, @f)$? Write it as &lt;a,b,c&gt;.`,
      first: { a: 1, b: 4, c: -2, d: 6, e: 1, f: 3 },
      draw: r => ({ a: r.int(-8, 8), b: r.int(-8, 8), c: r.int(-8, 8), d: r.int(-8, 8), e: r.int(-8, 8), f: r.int(-8, 8) }),
      work: v => ({ p: v.d - v.a, q: v.e - v.b, m: v.f - v.c, s: term(-v.a), t: term(-v.b), u: term(-v.c), x: `<${v.d - v.a},${v.e - v.b},${v.f - v.c}>` }),
      accept: v => vecs(v.p, v.q, v.m),
      when: v => v.p !== 0 && v.q !== 0 && v.m !== 0 && (v.a !== 0 || v.b !== 0 || v.c !== 0),
      explanation: S`Subtract the coordinates of $A$ from those of $B$: $\langle @d@s, @e@t, @f@u \rangle = \langle @p, @q, @m \rangle$.`,
      check: v => v.a + v.p === v.d && v.b + v.q === v.e && v.c + v.m === v.f,
      slips: [
        [v => `<${-v.p},${-v.q},${-v.m}>`, 'That vector points from $B$ to $A$. Subtract the start from the end.'],
        [v => `<${v.a + v.d},${v.b + v.e},${v.c + v.f}>`, 'You added the points. Subtract the coordinates of $A$ from those of $B$.']
      ]
    },
    {
      question: S`Projection of $\langle @a, @b \rangle$ onto $\langle @c, 0 \rangle$:`,
      first: { a: 3, b: 4, c: 1 },
      draw: r => ({ a: r.sign() * r.int(2, 9), b: r.sign() * r.int(1, 9), c: r.int(1, 9) }),
      work: v => ({ x: `<${v.a},0>` }),
      accept: v => vecs(v.a, 0),
      when: v => v.a !== v.b,
      explanation: S`The vector $\langle @c, 0 \rangle$ points along the $x$-axis, so the projection keeps the first component: $\langle @a, 0 \rangle$.`,
      check: v => (v.a * v.c) / (v.c * v.c) * v.c === v.a,
      slips: [
        [v => `<0,${v.b}>`, 'That is the part along the vertical axis. Project onto the direction of the second vector.'],
        [v => v.a, 'That is a single number. The projection is a vector, so give both components.']
      ]
    },
    {
      question: S`Parametric line through $(@a,@b,@c)$ in direction $\langle @d,@e,@f \rangle$: $z(t) =$?`,
      first: { a: 1, b: 2, c: 3, d: 1, e: 0, f: -1 },
      draw: r => ({ a: r.int(1, 9), b: r.int(1, 9), c: r.sign() * r.int(1, 9), d: r.sign() * r.int(1, 6), e: r.int(-5, 5), f: r.sign() * r.int(1, 6) }),
      work: v => ({ x: `${v.c}${term(v.f, 't')}`, g: term(v.f, 't') }),
      accept: v => [v.x, `${head(v.f, 't')}${term(v.c)}`],
      when: v => v.a !== v.c || v.d !== v.f,
      explanation: S`Start at the third coordinate and add the third component of the direction times $t$: $z = @c@g$.`,
      check: v => Function('t', `return ${v.x.replace(/(\d)t/g, '$1*t')}`)(3) === v.c + 3 * v.f,
      slips: [
        [v => `${v.a}${term(v.d, 't')}`, 'That is $x(t)$. For $z(t)$, use the third coordinate and the third component.'],
        [v => `${v.f}${term(v.c, 't')}`, 'The point and the direction changed roles. The direction component multiplies $t$.']
      ]
    },
    {
      question: S`For which number $k$ is $\langle @c, k \rangle$ parallel to $\langle @a, @b \rangle$?`,
      first: { a: 2, b: 5, m: 3 },
      draw: r => ({ a: r.sign() * r.int(2, 6), b: r.sign() * r.int(2, 7), m: r.sign() * r.int(2, 5) }),
      work: v => ({ c: v.a * v.m, A: par(v.a), B: par(v.b), x: v.b * v.m }),
      when: v => v.x !== v.b + v.c - v.a,
      explanation: S`Parallel vectors are multiples: $@c = @m \cdot @A$, so $k = @m \cdot @B = @x$.`,
      slips: [
        [v => (-v.a * v.c) / v.b, 'That value makes the vectors perpendicular. Parallel vectors are multiples of each other.'],
        [v => v.b + v.c - v.a, 'You added the same amount to both components. Parallel vectors share a factor.']
      ]
    },
    {
      question: S`Equation of plane with normal $\langle @a,@b,@c \rangle$ through $(0,0,0)$:`,
      first: { a: 1, b: 2, c: 3 },
      draw: r => ({ a: r.int(1, 7), b: r.sign() * r.int(1, 7), c: r.sign() * r.int(1, 7) }),
      work: v => ({ L: plane(v.a, v.b, v.c), P: head(v.a, '(x - 0)') + term(v.b, '(y - 0)') + term(v.c, '(z - 0)'), x: `${plane(v.a, v.b, v.c)}=0`.replace(/ /g, '') }),
      accept: v => [v.x],
      explanation: S`The plane passes through the origin, so each component of the normal is the coefficient of one variable, and $@L = 0$.`,
      check: v => v.x === `${v.L}=0`.replace(/ /g, ''),
      slips: [
        [v => `<${v.a},${v.b},${v.c}>`, 'That is the normal vector. Write an equation in which each component multiplies one variable.'],
        [v => v.L.replace(/ /g, ''), 'That is only an expression. A plane needs an equation, so say what it equals.']
      ]
    },
    {
      question: S`A parallelepiped is a box with slanted sides. Its three edges from one corner are $\vec{a} = \langle @a, @b, @c \rangle$, $\vec{b} = \langle @d, @e, @f \rangle$, and $\vec{c} = \langle @g, @h, @i \rangle$. What is its volume?`,
      first: { a: 1, b: 2, c: 1, d: 0, e: 3, f: 1, g: 2, h: 1, i: 4 },
      draw: r => ({ a: r.int(1, 3), b: r.int(0, 3), c: r.int(0, 2), d: r.int(0, 2), e: r.int(1, 3), f: r.int(0, 3), g: r.int(0, 3), h: r.int(0, 2), i: r.int(1, 4) }),
      work: v => { const p = v.e * v.i - v.f * v.h, q = v.f * v.g - v.d * v.i, m = v.d * v.h - v.e * v.g, n = v.a * p + v.b * q + v.c * m; return { p, q, m, n, P: par(p), Q: par(q), M: par(m), x: Math.abs(n) }; },
      when: v => v.x > 1 && v.x <= 80 && v.b * v.c * v.p * v.q * v.m !== 0 && [v.b, v.c, v.d, v.f, v.g, v.h].filter(k => k === 0).length <= 2,
      explanation: S`$\vec{b} \times \vec{c} = \langle @p, @q, @m \rangle$. Then $\vec{a} \cdot (\vec{b} \times \vec{c}) = @a \cdot @P + @b \cdot @Q + @c \cdot @M = @n$, so the volume is $|@n| = @x$.`,
      check: v => v.x === Math.abs(v.a * (v.e * v.i - v.f * v.h) - v.b * (v.d * v.i - v.f * v.g) + v.c * (v.d * v.h - v.e * v.g)),
      slips: [
        [v => v.x / 6, 'That is the volume of the tetrahedron with these edges. The box with slanted sides is six times as large.']
      ]
    },
    {
      question: S`What is the cosine of the angle between $\langle @a, @b, @c \rangle$ and $\langle @d, @e, @f \rangle$? Answer with a fraction.`,
      first: { i: 0, j: 1, k: 0, l: 0, s: 1, t: 1 },
      draw: r => ({ i: r.int(0, 3), j: r.int(0, 3), k: r.int(0, 2), l: r.int(0, 2), s: r.sign(), t: r.sign() }),
      work: (v, w) => { const p = turn(QUAD[v.i], v.k), q = turn(QUAD[v.j], v.l); const a = p[0], b = p[1], c = v.s * p[2], d = q[0], e = v.t * q[1], f = q[2], m = QUAD[v.i][3], n = QUAD[v.j][3], o = a * d + b * e + c * f; return { a, b, c, d, e, f, m, n, o, g: w.frac(o, m * n), x: o / (m * n) }; },
      accept: (v, w) => [w.slash(v.o, v.m * v.n)],
      when: v => v.o !== 0 && Math.abs(v.o) < v.m * v.n,
      explanation: S`The dot product is $@o$, and the lengths are $@m$ and $@n$. So $\cos\theta = \frac{@o}{@m \cdot @n} = @g$.`,
      check: v => v.a * v.d + v.b * v.e + v.c * v.f === v.o && v.a ** 2 + v.b ** 2 + v.c ** 2 === v.m ** 2 && v.d ** 2 + v.e ** 2 + v.f ** 2 === v.n ** 2,
      slips: [
        [v => v.o, 'That is the dot product. Divide it by both lengths.'],
        [(v, w) => w.slash(v.o, v.m * v.m * v.n * v.n), 'You divided by the squared lengths. Take the square roots first.']
      ]
    },
    {
      question: S`Area of parallelogram formed by $\vec{a} = \langle @p,0,0 \rangle$ and $\vec{b} = \langle @s,@q,0 \rangle$:`,
      first: { p: 1, s: 0, q: 2 },
      draw: r => ({ p: r.int(2, 12), s: r.int(0, 9), q: r.int(2, 12) }),
      work: v => ({ x: v.p * v.q }),
      when: v => v.x !== v.p + v.q,
      explanation: S`$\vec{a} \times \vec{b} = \langle 0,0,@x \rangle$, so the area is $|\vec{a} \times \vec{b}| = @p \cdot @q = @x$.`,
      slips: [
        [v => v.x / 2, 'That is the triangle with these two sides. The parallelogram holds two such triangles.'],
        [v => v.p + v.q, 'You added two lengths. Take the length of the cross product.']
      ]
    },
    {
      question: S`Let $\vec{a} = \langle @a, @b, @c \rangle$ and $\vec{b} = \langle @d, @e, @f \rangle$. What is $@p\vec{a} + @q\vec{b}$? Write it as &lt;a,b,c&gt;.`,
      first: { a: 1, b: -2, c: 3, d: 4, e: 1, f: -1, p: 2, q: 3 },
      draw: r => ({ a: r.sign() * r.int(1, 5), b: r.sign() * r.int(1, 5), c: r.sign() * r.int(1, 5), d: r.sign() * r.int(1, 5), e: r.sign() * r.int(1, 5), f: r.sign() * r.int(1, 5), p: r.int(2, 5), q: r.int(2, 5) }),
      work: v => { const m = v.p * v.a + v.q * v.d, n = v.p * v.b + v.q * v.e, o = v.p * v.c + v.q * v.f; return { m, n, o, A: v.p * v.a, B: v.p * v.b, C: v.p * v.c, D: v.q * v.d, E: v.q * v.e, F: v.q * v.f, x: `<${m},${n},${o}>` }; },
      accept: v => vecs(v.m, v.n, v.o),
      explanation: S`$@p\vec{a} = \langle @A, @B, @C \rangle$ and $@q\vec{b} = \langle @D, @E, @F \rangle$. Their sum is $\langle @m, @n, @o \rangle$.`,
      check: v => v.m === v.A + v.D && v.n === v.B + v.E && v.o === v.C + v.F,
      slips: [
        [v => `<${v.a + v.d},${v.b + v.e},${v.c + v.f}>`, 'You added the vectors without their factors. Multiply each vector first.'],
        [v => `<${v.A - v.D},${v.B - v.E},${v.C - v.F}>`, 'You subtracted the second multiple. Add the matching components.']
      ]
    },
    {
      question: S`$\langle @a,@b,@c \rangle \cdot \langle @d,@e,@f \rangle =$?`,
      first: { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6 },
      draw: r => ({ a: r.int(1, 7), b: r.sign() * r.int(2, 7), c: r.int(1, 7), d: r.int(1, 7), e: r.int(1, 7), f: r.sign() * r.int(2, 7) }),
      work: (v, w) => ({ t: term(v.b, `(${v.e})`), u: term(v.c, `(${v.f})`), p: v.a * v.d, q: w.plus(v.b * v.e), s: w.plus(v.c * v.f), x: v.a * v.d + v.b * v.e + v.c * v.f }),
      explanation: S`$@a(@d)@t@u = @p @q @s = @x$.`,
      slips: [
        [v => v.a + v.b + v.c + v.d + v.e + v.f, 'You added the components. Multiply matching components first, then add the three products.'],
        [v => v.a * v.d + v.b * v.e, 'You stopped after two products. These vectors have three components.']
      ]
    },
    {
      question: S`What is the vector of length @l in the direction of $\langle @a, @b \rangle$? Write it as &lt;a,b&gt;.`,
      first: { i: 0, s: 1, t: 1, k: 3 },
      draw: r => ({ i: r.pick([0, 1, 2, 4]), s: r.sign(), t: r.sign(), k: r.int(2, 6) }),
      work: v => { const a = v.s * TRIP[v.i][0], b = v.t * TRIP[v.i][1], c = TRIP[v.i][2]; return { a, b, c, l: c * v.k, p: a * v.k, q: b * v.k, x: `<${a * v.k},${b * v.k}>` }; },
      accept: v => vecs(v.p, v.q),
      explanation: S`The given vector has length @c, and $\frac{@l}{@c} = @k$. So the answer is $@k\langle @a, @b \rangle = \langle @p, @q \rangle$.`,
      check: v => v.p ** 2 + v.q ** 2 === v.l ** 2,
      slips: [
        [v => `<${v.l * v.a},${v.l * v.b}>`, 'You multiplied the given vector by the new length. Divide it by its own length first.'],
        [(v, w) => `<${w.slash(v.a, v.c)},${w.slash(v.b, v.c)}>`, 'That vector has length 1. Stretch it to the length that the question asks for.']
      ]
    },
    {
      question: S`How far is the point $(@a, @b, @c)$ from the plane $@L = @d$?`,
      first: { i: 0, k: 0, s: 1, t: -1, a: 3, b: 1, c: 2, m: 4, u: 1 },
      draw: r => ({ i: r.int(0, 1), k: r.int(0, 2), s: r.sign(), t: r.sign(), a: r.int(-5, 6), b: r.int(-5, 6), c: r.int(-5, 6), m: r.int(1, 6), u: r.sign() }),
      work: v => { const n = turn(QUAD[v.i], v.k), e = n[0], f = v.s * n[1], g = v.t * n[2], h = QUAD[v.i][3], o = e * v.a + f * v.b + g * v.c, d = o - v.u * v.m * h; return { L: plane(e, f, g), e, f, g, h, o, d, q: term(-d), y: v.u * v.m * h, x: v.m }; },
      when: v => v.d !== 0 && v.o !== 0 && Math.abs(v.o) !== v.m * v.h,
      explanation: S`At the point, the left side equals $@o$. The normal vector has length $@h$. The distance is $\frac{|@o@q|}{@h} = @x$.`,
      check: v => Math.abs(v.e * v.a + v.f * v.b + v.g * v.c - v.d) === v.x * v.h,
      slips: [
        [v => v.x * v.h, 'That is the difference between the two sides. Divide it by the length of the normal vector.'],
        [v => Math.abs(v.o) / v.h, 'You left out the number on the right side. Subtract it before you divide.']
      ]
    },
    {
      question: S`Magnitude of $\langle @a, @b, @c \rangle$:`,
      first: { i: 2, n: 5 },
      draw: r => ({ i: r.int(0, 2), n: r.sign() * r.int(3, 40) }),
      work: v => ({ a: v.i === 0 ? v.n : 0, b: v.i === 1 ? v.n : 0, c: v.i === 2 ? v.n : 0, s: v.n * v.n, x: Math.abs(v.n) }),
      explanation: S`$\sqrt{@s} = @x$, because only one component is not zero.`,
      slips: [
        [v => v.s, 'That is the sum of the squares. Take its square root.']
      ]
    },
    {
      question: S`The plane through $(@p, @q, @s)$ with normal vector $\langle @a, @b, @c \rangle$ has the equation $@L = d$. What is $d$?`,
      first: { p: 2, q: -1, s: 3, a: 4, b: 2, c: -1 },
      draw: r => ({ p: r.sign() * r.int(1, 7), q: r.sign() * r.int(1, 7), s: r.sign() * r.int(1, 7), a: r.sign() * r.int(1, 6), b: r.sign() * r.int(1, 6), c: r.sign() * r.int(1, 6) }),
      work: v => ({ L: plane(v.a, v.b, v.c), P: par(v.p), Q: par(v.q), R: par(v.s), A: par(v.a), B: par(v.b), C: par(v.c), x: v.a * v.p + v.b * v.q + v.c * v.s }),
      when: v => v.x !== 0 && v.x !== v.p + v.q + v.s,
      explanation: S`Put the point into the left side: $d = @A \cdot @P + @B \cdot @Q + @C \cdot @R = @x$.`,
      slips: [
        [v => -v.x, 'Check the sign. Put the coordinates of the point straight into the left side.'],
        [v => v.p + v.q + v.s, 'You added the coordinates of the point. Multiply each one by its coefficient first.']
      ]
    },
    {
      question: S`What is the midpoint of the segment from $(@a, @b, @c)$ to $(@d, @e, @f)$? Write it as (a,b,c).`,
      first: { m: 3, n: 1, o: 4, i: 2, j: -3, k: 1 },
      draw: r => ({ m: r.int(-6, 8), n: r.int(-6, 8), o: r.int(-6, 8), i: r.sign() * r.int(1, 5), j: r.sign() * r.int(1, 5), k: r.sign() * r.int(1, 5) }),
      work: v => ({ a: v.m - v.i, b: v.n - v.j, c: v.o - v.k, d: v.m + v.i, e: v.n + v.j, f: v.o + v.k, s: term(v.m + v.i), t: term(v.n + v.j), u: term(v.o + v.k), x: `(${v.m},${v.n},${v.o})` }),
      accept: v => pts(v.m, v.n, v.o),
      when: v => v.m !== v.i || v.n !== v.j || v.o !== v.k,
      explanation: S`Take the average of each coordinate: $\frac{@a@s}{2} = @m$, $\frac{@b@t}{2} = @n$, and $\frac{@c@u}{2} = @o$. The midpoint is $(@m, @n, @o)$.`,
      check: v => v.a + v.d === 2 * v.m && v.b + v.e === 2 * v.n && v.c + v.f === 2 * v.o,
      slips: [
        [v => `(${v.i},${v.j},${v.k})`, 'You halved the difference of the points. Add the coordinates, then halve.'],
        [v => `(${2 * v.m},${2 * v.n},${2 * v.o})`, 'That is the sum of the coordinates. Divide each one by 2.']
      ]
    },
    {
      question: S`What is the area of the triangle with the corners $(@a, @b)$, $(@c, @d)$, and $(@e, @f)$?`,
      first: { a: 1, b: 2, p: 4, q: 1, s: 2, t: 5 },
      draw: r => ({ a: r.int(-4, 5), b: r.int(-4, 5), p: r.sign() * r.int(1, 7), q: r.sign() * r.int(1, 7), s: r.sign() * r.int(1, 7), t: r.sign() * r.int(1, 7) }),
      work: v => { const n = v.p * v.t - v.q * v.s; return { c: v.a + v.p, d: v.b + v.q, e: v.a + v.s, f: v.b + v.t, n, P: par(v.p), Q: par(v.q), S: par(v.s), T: par(v.t), x: Math.abs(n) / 2 }; },
      when: v => (v.n !== 0) && Math.abs(v.p * v.s + v.q * v.t) !== Math.abs(v.n),
      explanation: S`Two edge vectors from the first corner are $\langle @p, @q \rangle$ and $\langle @s, @t \rangle$. The cross product gives $@P \cdot @T - @Q \cdot @S = @n$, and the area is $\frac{|@n|}{2} = @x$.`,
      check: v => Math.abs((v.c - v.a) * (v.f - v.b) - (v.d - v.b) * (v.e - v.a)) === 2 * v.x,
      slips: [
        [v => 2 * v.x, 'That is the area of the parallelogram. The triangle is half of it.'],
        [v => Math.abs(v.p * v.s + v.q * v.t) / 2, 'You used the dot product. The area comes from the cross product of the two edge vectors.']
      ]
    },
    {
      question: S`A line is given by $\vec{r}(t) = \langle @a, @b, @c \rangle + t\langle @d, @e, @f \rangle$. At which value of $t$ does it meet the plane $z = 0$?`,
      first: { a: 2, b: 5, d: 1, e: 3, f: -2, x: 4 },
      draw: r => ({ a: r.int(-8, 8), b: r.int(-8, 8), d: r.sign() * r.int(1, 5), e: r.sign() * r.int(1, 5), f: r.sign() * r.int(2, 6), x: r.sign() * r.int(2, 9) }),
      work: v => ({ c: -v.f * v.x, t: term(v.f, 't') }),
      explanation: S`The third coordinate is $z(t) = @c@t$. It is 0 when $t = @x$.`,
      check: v => v.c + v.f * v.x === 0,
      slips: [
        [v => -v.x, 'Check the sign. Solve $z(t) = 0$ for $t$.'],
        [v => v.c, 'That is the height at $t = 0$. Find the value of $t$ at which the height is 0.']
      ]
    },
    {
      question: S`Two vectors have $|\vec{a}| = @m$, $|\vec{b}| = @k$, and $\vec{a} \cdot \vec{b} = @d$. What is the angle between them, in degrees?`,
      first: { i: 0, m: 4, n: 5 },
      draw: r => ({ i: r.int(0, 3), m: r.int(2, 10), n: r.int(2, 9) }),
      work: v => { const x = [60, 120, 45, 135][v.i], s = v.i === 1 || v.i === 3 ? -1 : 1, root = v.i >= 2; return { x, d: root ? s * v.m * v.n : s * v.m * v.n / 2, k: root ? `${v.n}\\sqrt{2}` : String(v.n), c: (s < 0 ? '-' : '') + (root ? '\\frac{\\sqrt{2}}{2}' : '\\frac{1}{2}') }; },
      when: v => Number.isInteger(v.d),
      explanation: S`$\cos\theta = \frac{@d}{@m \cdot @k} = @c$, so the angle is $@x^\circ$.`,
      check: v => Math.abs(v.m * v.n * (v.i >= 2 ? Math.SQRT2 : 1) * Math.cos(v.x * Math.PI / 180) - v.d) < 1e-9,
      slips: [
        [v => 180 - v.x, 'Check the sign of the dot product. It decides whether the angle is smaller or larger than a right angle.'],
        [(v, w) => w.round(Math.cos(v.x * Math.PI / 180), 4), 'That is the cosine of the angle. Turn it into an angle.']
      ]
    },
    {
      question: S`Two forces of @a N and @b N pull on the same point at a right angle. What is the size of their sum, in newtons?`,
      first: { i: 0, k: 3 },
      draw: r => ({ i: r.int(0, TRIP.length - 1), k: r.int(1, 6) }),
      work: v => ({ a: TRIP[v.i][0] * v.k, b: TRIP[v.i][1] * v.k, p: (TRIP[v.i][0] * v.k) ** 2, q: (TRIP[v.i][1] * v.k) ** 2, x: TRIP[v.i][2] * v.k }),
      explanation: S`The forces are perpendicular, so the size of the sum is $\sqrt{@p + @q} = @x$ N.`,
      slips: [
        [v => v.a + v.b, 'Sizes add like this only when the forces point the same way. These two are perpendicular.'],
        [v => v.p + v.q, 'That is the square of the size. Take the square root.']
      ]
    },
    {
      question: S`What is the vector projection of $\vec{a} = \langle @a, @b \rangle$ onto $\vec{b} = \langle @c, @d \rangle$? Write it as &lt;a,b&gt;.`,
      first: { c: 2, d: 1, k: 3, m: 1 },
      draw: r => ({ c: r.sign() * r.int(1, 4), d: r.sign() * r.int(1, 4), k: r.sign() * r.int(2, 4), m: r.sign() * r.int(1, 3) }),
      work: v => { const a = v.k * v.c - v.m * v.d, b = v.k * v.d + v.m * v.c, n = v.c * v.c + v.d * v.d; return { a, b, n, o: a * v.c + b * v.d, p: v.k * v.c, q: v.k * v.d, x: `<${v.k * v.c},${v.k * v.d}>` }; },
      accept: v => vecs(v.p, v.q),
      when: v => v.a !== 0 && v.b !== 0,
      explanation: S`$\frac{\vec{a} \cdot \vec{b}}{\vec{b} \cdot \vec{b}} = \frac{@o}{@n} = @k$, so the projection is $@k\vec{b} = \langle @p, @q \rangle$.`,
      check: v => (v.a - v.p) * v.c + (v.b - v.q) * v.d === 0,
      slips: [
        [v => v.k, 'That is the factor in front of $\\vec{b}$. Multiply $\\vec{b}$ by it.'],
        [v => `<${v.o * v.c},${v.o * v.d}>`, 'You multiplied by the dot product alone. Divide it by $\\vec{b} \\cdot \\vec{b}$ first.']
      ]
    },
    {
      question: S`Let $\vec{a} = \langle @a, @b \rangle$ and $\vec{b} = \langle @c, @d \rangle$. What is $@p\vec{a} - @q\vec{b}$? Write it as &lt;a,b&gt;.`,
      first: { a: 3, b: 1, c: -1, d: 2, p: 2, q: 3 },
      draw: r => ({ a: r.sign() * r.int(1, 7), b: r.sign() * r.int(1, 7), c: r.sign() * r.int(1, 7), d: r.sign() * r.int(1, 7), p: r.int(2, 5), q: r.int(2, 5) }),
      work: v => { const m = v.p * v.a - v.q * v.c, n = v.p * v.b - v.q * v.d; return { m, n, A: v.p * v.a, B: v.p * v.b, C: v.q * v.c, D: v.q * v.d, x: `<${m},${n}>` }; },
      accept: v => vecs(v.m, v.n),
      when: v => v.m !== 0 || v.n !== 0,
      explanation: S`$@p\vec{a} = \langle @A, @B \rangle$ and $@q\vec{b} = \langle @C, @D \rangle$. Subtract the second from the first to get $\langle @m, @n \rangle$.`,
      check: v => v.m === v.A - v.C && v.n === v.B - v.D,
      slips: [
        [v => `<${v.A + v.C},${v.B + v.D}>`, 'You added the second multiple. The minus sign applies to each of its components.'],
        [v => `<${-v.m},${-v.n}>`, 'You subtracted in the other order.']
      ]
    },
    {
      question: S`At which value of $t$ does the line $x = @p@i$, $y = @q@j$, $z = @s@k$ meet the plane $@L = @d$?`,
      first: { p: 1, q: 2, s: 3, e: 2, f: 1, g: 1, a: 1, b: 2, c: 1, t: 2 },
      draw: r => ({ p: r.int(1, 5), q: r.int(1, 5), s: r.int(1, 5), e: r.sign() * r.int(1, 3), f: r.sign() * r.int(1, 3), g: r.sign() * r.int(1, 3), a: r.int(1, 3), b: r.sign() * r.int(1, 3), c: r.sign() * r.int(1, 3), t: r.sign() * r.int(1, 5) }),
      work: v => { const o = v.a * v.p + v.b * v.q + v.c * v.s, n = v.a * v.e + v.b * v.f + v.c * v.g; return { i: term(v.e, 't'), j: term(v.f, 't'), k: term(v.g, 't'), L: plane(v.a, v.b, v.c), o, n, m: term(n, 't'), d: o + n * v.t, x: v.t }; },
      when: v => v.n !== 0 && v.o !== 0 && v.d !== 0,
      explanation: S`Substituting the line into the left side gives $@o@m$. Set $@o@m = @d$ and solve: $t = @x$.`,
      check: v => v.a * (v.p + v.e * v.x) + v.b * (v.q + v.f * v.x) + v.c * (v.s + v.g * v.x) === v.d,
      slips: [
        [v => (v.d + v.o) / v.n, 'Check the sign when you move the constant to the other side.'],
        [v => v.d / v.n, 'You left out the starting point of the line. Substitute the full expressions for $x$, $y$, and $z$.']
      ]
    },
    {
      question: S`A force of @F N acts at the end of a wrench that is @r m long. The angle between the wrench and the force is $@a^\circ$. What is the size of the torque, in newton meters?`,
      first: { r: 0.3, F: 80, a: 30 },
      draw: r => ({ r: r.pick([0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6]), F: 20 * r.int(2, 12), a: r.pick([30, 90, 150]) }),
      work: (v, w) => ({ s: v.a === 90 ? 1 : 0.5, x: w.round(v.r * v.F * (v.a === 90 ? 1 : 0.5), 3) }),
      explanation: S`$|\vec{\tau}| = rF\sin\theta = @r \cdot @F \cdot @s = @x$ newton meters.`,
      slips: [
        [(v, w) => w.round(v.a === 90 ? v.r * v.F / 2 : v.r * v.F, 3), 'Check the sine factor. Find the sine of this angle and multiply by it.'],
        [(v, w) => w.round(v.r * v.F * Math.abs(Math.cos(v.a * Math.PI / 180)), 2), 'You used the cosine. The torque uses the sine of the angle.']
      ]
    },
    {
      question: S`A force of @F N points at $60^\circ$ above the positive $x$-axis. What is its $x$-component, in newtons?`,
      first: { F: 50 },
      draw: r => ({ F: 2 * r.int(4, 150) }),
      work: v => ({ x: v.F / 2 }),
      explanation: S`The $x$-component is $@F \cdot \cos 60^\circ = @x$ N.`,
      slips: [
        [(v, w) => w.round(v.F * Math.sqrt(3) / 2, 2), 'That is the vertical component. The $x$-component uses the cosine.'],
        [v => v.F, 'That is the full size of the force. Multiply it by the cosine of the angle.']
      ]
    },
    {
      question: S`Two vectors have $|\vec{a}| = @m$, $|\vec{b}| = @n$, and $\vec{a} \cdot \vec{b} = @d$. What is $|\vec{a} + \vec{b}|$?`,
      first: { m: 3, n: 5, x: 7 },
      draw: r => ({ m: r.int(2, 9), n: r.int(2, 9), x: r.int(2, 15) }),
      work: v => ({ d: (v.x * v.x - v.m * v.m - v.n * v.n) / 2, p: v.m * v.m, q: v.n * v.n, s: v.x * v.x, t: term(v.x * v.x - v.m * v.m - v.n * v.n) }),
      when: v => Number.isInteger(v.d) && v.d !== 0 && v.x < v.m + v.n && v.x > Math.abs(v.m - v.n),
      explanation: S`$|\vec{a} + \vec{b}|^2 = |\vec{a}|^2 + 2\,\vec{a} \cdot \vec{b} + |\vec{b}|^2$. This is $@p + @q@t = @s$, so $|\vec{a} + \vec{b}| = \sqrt{@s} = @x$.`,
      slips: [
        [v => v.m + v.n, 'Lengths add like this only for vectors with the same direction. Square $|\\vec{a} + \\vec{b}|$ first.'],
        [v => v.s, 'That is the square of the length. Take the square root.']
      ]
    },
    {
      question: S`A force of @F N moves a box @d m. The angle between the force and the motion is $60^\circ$. How much work does the force do, in joules?`,
      first: { F: 40, d: 6 },
      draw: r => ({ F: 2 * r.int(5, 80), d: r.int(2, 25) }),
      work: v => ({ x: v.F * v.d / 2 }),
      explanation: S`$W = Fd\cos 60^\circ = @F \cdot @d \cdot 0.5 = @x$ J.`,
      slips: [
        [v => v.F * v.d, 'You left out the cosine of the angle.'],
        [(v, w) => w.round(v.F * v.d * Math.sqrt(3) / 2, 2), 'You used the sine. Work uses the cosine of the angle.']
      ]
    },
    {
      question: S`What is the area of the parallelogram formed by $\vec{a} = \langle @a, @b, @c \rangle$ and $\vec{b} = \langle @d, @e, @f \rangle$?`,
      first: { i: 0 },
      draw: r => ({ i: r.int(0, PAIRS.length - 1) }),
      work: v => { const [a, b, c, d, e, f] = PAIRS[v.i], p = b * f - c * e, q = c * d - a * f, m = a * e - b * d, s = p * p + q * q + m * m; return { a, b, c, d, e, f, p, q, m, s, x: Math.sqrt(s) }; },
      explanation: S`$\vec{a} \times \vec{b} = \langle @p, @q, @m \rangle$. Its length is $\sqrt{@s} = @x$, and that is the area.`,
      check: v => v.p * v.p + v.q * v.q + v.m * v.m === v.x * v.x,
      slips: [
        [v => v.x / 2, 'That is the area of the triangle with these sides. The parallelogram is twice as large.'],
        [v => v.s, 'That is the square of the length. Take the square root.']
      ]
    },
    {
      question: S`What is the scalar projection of $\vec{a} = \langle @a, @b, @c \rangle$ onto $\vec{b} = \langle @d, @e, @f \rangle$, that is, the component of $\vec{a}$ along $\vec{b}$?`,
      first: { a: 3, b: 1, c: 2, i: 0, k: 0, s: 1 },
      draw: r => ({ a: r.sign() * r.int(1, 7), b: r.sign() * r.int(1, 7), c: r.sign() * r.int(1, 7), i: r.int(0, 1), k: r.int(0, 2), s: r.sign() }),
      work: (v, w) => { const n = turn(QUAD[v.i], v.k), d = n[0], e = v.s * n[1], f = n[2], h = QUAD[v.i][3], o = v.a * d + v.b * e + v.c * f; return { d, e, f, h, o, g: w.frac(o, h), x: o / h }; },
      accept: (v, w) => [w.slash(v.o, v.h)],
      when: v => v.o !== 0,
      explanation: S`$\vec{a} \cdot \vec{b} = @o$ and $|\vec{b}| = @h$. The component is $\frac{@o}{@h} = @g$.`,
      check: v => v.a * v.d + v.b * v.e + v.c * v.f === v.o && v.d ** 2 + v.e ** 2 + v.f ** 2 === v.h ** 2,
      slips: [
        [v => v.o, 'That is the dot product. Divide it by the length of $\\vec{b}$.'],
        [(v, w) => w.slash(v.o, v.h * v.h), 'You divided by the squared length. The scalar projection uses the length itself.']
      ]
    },
    {
      question: S`Let $\vec{a} = \langle @a, @b \rangle$, $\vec{b} = \langle @c, @d \rangle$, and $\vec{c} = \langle @e, @f \rangle$. The numbers $s$ and $t$ satisfy $\vec{c} = s\vec{a} + t\vec{b}$. What is $s$?`,
      first: { a: 2, b: 1, c: 1, d: 3, x: 3, t: 2 },
      draw: r => ({ a: r.sign() * r.int(1, 4), b: r.sign() * r.int(1, 4), c: r.sign() * r.int(1, 4), d: r.sign() * r.int(1, 4), x: r.sign() * r.int(1, 5), t: r.sign() * r.int(1, 5) }),
      work: v => { const e = v.x * v.a + v.t * v.c, f = v.x * v.b + v.t * v.d, D = v.a * v.d - v.b * v.c; return { e, f, D, E: par(e), F: par(f), C: par(v.c), G: par(v.d), n: e * v.d - f * v.c, p: term(v.c, 't'), q: term(v.d, 't'), m: head(v.a, 's'), o: head(v.b, 's') }; },
      when: v => v.D !== 0 && v.x !== v.t && v.e !== 0 && v.f !== 0,
      explanation: S`The components give $@m@p = @e$ and $@o@q = @f$. Eliminate $t$: $s = \frac{@E \cdot @G - @F \cdot @C}{@D} = @x$.`,
      check: v => v.x * v.a + v.t * v.c === v.e && v.x * v.b + v.t * v.d === v.f,
      slips: [
        [v => v.t, 'That is $t$, the factor of $\\vec{b}$. The question asks for the factor of $\\vec{a}$.'],
        [v => v.e / v.a, 'You used only the first component and dropped $\\vec{b}$. Solve both component equations together.']
      ]
    },
    {
      question: S`The point $(@p, @q, z)$ lies on the plane $@L = @d$. What is $z$?`,
      first: { p: 2, q: 3, a: 1, b: 2, c: 4, x: 2 },
      draw: r => ({ p: r.sign() * r.int(1, 7), q: r.sign() * r.int(1, 7), a: r.int(1, 6), b: r.sign() * r.int(1, 6), c: r.sign() * r.int(2, 6), x: r.sign() * r.int(1, 8) }),
      work: v => { const o = v.a * v.p + v.b * v.q; return { L: plane(v.a, v.b, v.c), o, m: term(v.c, 'z'), d: o + v.c * v.x }; },
      when: v => v.o !== 0 && v.d !== 0,
      explanation: S`Substituting the point gives $@o@m = @d$, so $z = @x$.`,
      check: v => v.a * v.p + v.b * v.q + v.c * v.x === v.d,
      slips: [
        [v => v.d - v.o, 'That is the value of the whole $z$ term. Divide by the number in front of $z$.'],
        [v => (v.d + v.o) / v.c, 'Check the sign when you move the constant to the other side.']
      ]
    },
    {
      question: S`How far apart are the parallel planes $@L = @d$ and $@L = @e$?`,
      first: { i: 0, k: 0, s: 1, t: 1, d: 2, m: 4, u: 1 },
      draw: r => ({ i: r.int(0, 1), k: r.int(0, 2), s: r.sign(), t: r.sign(), d: r.sign() * r.int(1, 15), m: r.int(1, 6), u: r.sign() }),
      work: v => { const n = turn(QUAD[v.i], v.k), a = n[0], b = v.s * n[1], c = v.t * n[2], h = QUAD[v.i][3], e = v.d + v.u * v.m * h; return { L: plane(a, b, c), a, b, c, h, e, q: term(-v.d), g: v.m * h, x: v.m }; },
      when: v => Math.abs(v.e + v.d) !== Math.abs(v.e - v.d),
      explanation: S`The normal vector has length @h. The distance is $\frac{|@e@q|}{@h} = @x$.`,
      check: v => v.a ** 2 + v.b ** 2 + v.c ** 2 === v.h ** 2 && Math.abs(v.e - v.d) === v.x * v.h,
      slips: [
        [v => v.g, 'That is the difference of the right sides. Divide it by the length of the normal vector.'],
        [v => Math.abs(v.e + v.d) / v.h, 'Subtract the right sides before you divide.']
      ]
    },
    {
      question: S`A boat heads due north at $@a$ m/s relative to water that flows due east at $@b$ m/s. The river lies along an east-west line and is $@d$ m wide. How far downstream, in meters, does the boat land?`,
      first: { a: 4, b: 3, t: 50 },
      draw: r => ({ a: r.int(2, 8), b: r.int(1, 6), t: 5 * r.int(4, 20) }),
      work: v => ({ d: v.a * v.t, x: v.b * v.t }),
      when: v => v.a !== v.b,
      explanation: S`Crossing takes $\frac{@d}{@a} = @t$ s, and the current carries the boat $@b \cdot @t = @x$ m east.`,
      slips: [
        [v => v.d, 'That is the width of the river. Find the crossing time, then use the speed of the current.'],
        [v => (v.d * v.a) / v.b, 'The two speeds changed places. The boat crosses with its northward speed.']
      ]
    }
  ];

  numbers['calculus-3::limits-several-variables'] = [
    {
      question: S`Evaluate $\lim_{(x,y)\to(@p,@q)} (x^2+@kxy)$.`,
      first: { p: 2, q: -1, k: 3 },
      draw: r => ({ p: r.sign() * r.int(1, 6), q: r.sign() * r.int(1, 6), k: r.int(2, 6) }),
      work: (v, w) => ({ s: v.p * v.p, t: w.plus(v.k * v.p * v.q), x: v.p * v.p + v.k * v.p * v.q }),
      when: v => v.p !== 2,
      explanation: S`A polynomial is continuous, so substitute: $@s @t = @x$.`,
      slips: [
        [v => v.p * v.p - v.k * v.p * v.q, 'Check the sign of the product term.'],
        [v => 2 * v.p + v.k * v.p * v.q, 'The first term is the square of $x$. Square the value that $x$ approaches.']
      ]
    },
    {
      question: S`Find the limit of $\frac{@cxy}{x^2+y^2}$ along the line $y=@mx$ toward the origin. Give a decimal.`,
      first: { k: 1, m: 3 },
      draw: r => ({ k: r.int(1, 9), m: r.sign() * r.pick([2, 3, 7]) }),
      work: (v, w) => ({ c: w.lead(v.k), n: v.k * v.m, d: 1 + v.m * v.m, x: w.round(v.k * v.m / (1 + v.m * v.m), 4) }),
      hint: S`<p>Substitute $y = @mx$ and cancel.</p>`,
      explanation: S`On the line the quotient is $\frac{@n}{@d} = @x$.`,
      slips: [
        [(v, w) => w.round(v.k / 2, 4), 'That is the value along the line $y = x$. Substitute the line in this question.'],
        [(v, w) => w.round(v.n / (1 + v.m), 4), 'Square the whole expression for $y$ in the denominator, with its coefficient.']
      ]
    },
    {
      question: S`Evaluate $\lim_{(x,y)\to(0,0)}\frac{\sin(@a(x^2+y^2))}{@b(x^2+y^2)}$.`,
      first: { a: 6, b: 2 },
      draw: r => ({ a: r.int(2, 15), b: r.int(2, 12) }),
      work: (v, w) => ({ f: w.frac(v.a, v.b), x: v.a / v.b }),
      accept: (v, w) => [w.slash(v.a, v.b)],
      when: v => v.a !== v.b,
      explanation: S`Let $u = @a(x^2+y^2)$. The quotient is $\frac{@a}{@b} \cdot \frac{\sin u}{u}$, and $\frac{\sin u}{u} \to 1$. The limit is $@f$.`,
      check: v => Math.abs(Math.sin(v.a * 1e-8) / (v.b * 1e-8) - v.x) < 1e-6,
      slips: [
        [v => 1, 'The standard limit needs the same expression inside the sine and in the denominator. Adjust the factor first.'],
        [(v, w) => w.slash(v.b, v.a), 'The fraction is upside down. The factor inside the sine goes on top.']
      ]
    },
    {
      question: S`Evaluate $\lim_{(x,y)\to(@a,@a)}\frac{x^2-y^2}{x-y}$, taken over points with $x \ne y$.`,
      first: { a: 1 },
      draw: r => ({ a: r.sign() * r.int(1, 30) }),
      work: (v, w) => ({ s: w.plus(v.a), x: 2 * v.a }),
      explanation: S`Off the line $x=y$ the quotient equals $x+y$, which tends to $@a @s = @x$.`,
      slips: [
        [v => 0, 'Both parts of the quotient tend to 0, so this form decides nothing. Factor the numerator first.'],
        [v => v.a, 'That is the value of one variable. The simplified quotient is a sum of both.']
      ]
    },
    {
      question: S`A plate has temperature $T=@c+\frac{@kx^2}{x^2+y^2}$ away from the origin, in degrees Celsius. A probe slides to the origin along $y=@ax$. What value in degrees does it approach?`,
      first: { c: 20, m: 1, j: 3 },
      draw: r => ({ c: r.int(5, 40), m: r.int(1, 3), j: r.int(1, 6) }),
      work: (v, w) => ({ a: w.lead(v.m), s: 1 + v.m * v.m, k: v.j * (1 + v.m * v.m), x: v.c + v.j }),
      hint: S`<p>Substitute y = @ax.</p>`,
      explanation: S`On $y=@ax$ the fraction is $\frac{1}{@s}$, so $T \to @c + \frac{@k}{@s} = @x$. Most other lines give a different value, so no single temperature can be assigned at the origin.`,
      slips: [
        [v => v.c + v.k, 'That is the value along the $x$-axis. Put the equation of this line into the fraction.'],
        [v => v.c, 'The fraction does not vanish on this line. Substitute the equation of the line and cancel $x^2$.']
      ]
    },
    {
      question: S`For the plate $T=@c+\frac{@kx^2}{x^2+y^2}$, find the difference between the largest and smallest limiting values along straight lines into the origin.`,
      first: { c: 20, k: 6 },
      draw: r => ({ c: r.int(5, 40), k: r.int(2, 30) }),
      work: v => ({ h: v.c + v.k, x: v.k }),
      explanation: S`On the line at angle $\theta$ the value is $@c+@k\cos^2\theta$, which ranges from $@c$ to $@h$. The difference is $@h - @c = @x$.`,
      slips: [
        [v => v.h, 'That is the largest value. Subtract the smallest one from it.'],
        [v => v.k / 2, 'That is half of the range. Compare the values along the two axes.']
      ]
    },
    {
      question: S`Let $f=@ax+@by+@kx^2$. Its tangent plane at the origin is $L=@ax+@by$. Compute $\frac{f-L}{r}$ at $(@p,@q)$.`,
      first: { a: 3, b: 4, n: 1, i: 0 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), n: r.int(1, 9), i: r.int(0, 3) }),
      work: (v, w) => { const t = [[0.03, 0.04, 0.05], [0.04, 0.03, 0.05], [0.06, 0.08, 0.1], [0.08, 0.06, 0.1]][v.i], e = w.round(v.n * t[0] * t[0], 4); return { p: t[0], q: t[1], d: t[2], k: w.lead(v.n), e, x: w.round(e / t[2], 4) }; },
      explanation: S`The error is $@e$ and $r=@d$, so the ratio is $\frac{@e}{@d} = @x$. It shrinks with $r$.`,
      slips: [
        [v => v.e, 'That is the error alone. Divide it by the distance $r$.'],
        [(v, w) => w.round(v.e / (v.p + v.q), 4), 'You added the coordinates to get $r$. The distance from the origin is $\\sqrt{x^2 + y^2}$.']
      ]
    },
    {
      question: S`What value does $\frac{@kxy^2}{x^2+y^4}$ approach as $(x,y)\to(0,0)$ along the curve $x = @my^2$? Answer with a fraction or a whole number.`,
      first: { k: 2, m: 3 },
      draw: r => ({ k: r.int(2, 7), m: r.sign() * r.int(2, 7) }),
      work: (v, w) => ({ n: v.k * v.m, d: v.m * v.m + 1, f: w.frac(v.k * v.m, v.m * v.m + 1), x: v.k * v.m / (v.m * v.m + 1) }),
      accept: (v, w) => [w.slash(v.n, v.d)],
      explanation: S`On the curve the numerator is $@ny^4$ and the denominator is $@dy^4$. The limit is $@f$.`,
      check: v => { const y = 0.01, t = v.m * y * y; return Math.abs(v.k * t * y * y / (t * t + y ** 4) - v.x) < 1e-9; },
      slips: [
        [v => 0, 'On this curve the top and the bottom both carry $y^4$, so it cancels and a number remains.'],
        [(v, w) => w.slash(v.n, v.m + 1), 'Square the whole expression for $x$ in the denominator, with its coefficient.']
      ]
    },
    {
      question: S`The function $f=\frac{@cx^2y}{x^2+y^2}$ with $f(0,0)=0$. Compute the directional derivative at the origin along the unit vector $@u$. Give 3 decimals.`,
      first: { i: 0, k: 1 },
      draw: r => ({ i: r.int(0, 4), k: r.int(1, 8) }),
      work: (v, w) => {
        const list = [
          ['\\frac{1}{\\sqrt2}', '\\frac{1}{\\sqrt2}', Math.SQRT1_2, Math.SQRT1_2],
          ['\\frac35', '\\frac45', 0.6, 0.8],
          ['\\frac45', '\\frac35', 0.8, 0.6],
          ['\\frac12', '\\frac{\\sqrt3}{2}', 0.5, Math.sqrt(3) / 2],
          ['\\frac{\\sqrt3}{2}', '\\frac12', Math.sqrt(3) / 2, 0.5]
        ][v.i];
        return { c: w.lead(v.k), p: list[0], q: list[1], m: list[2], n: list[3], u: `\\left(${list[0]},${list[1]}\\right)`, x: w.round(v.k * list[2] * list[2] * list[3], 3) };
      },
      explanation: S`$f(tu_1,tu_2)=@ct\,u_1^2u_2$, so the derivative is $@k \cdot \left(@p\right)^2 \cdot @q \approx @x$. Both partials are $0$, so $\nabla f\cdot\mathbf u=0$ disagrees. The function is not differentiable.`,
      check: v => Math.abs(v.k * v.m * v.m * v.n - v.x) < 0.0006,
      slips: [
        [v => 0, 'The gradient formula fails here because $f$ is not differentiable at the origin. Use the limit definition.'],
        [(v, w) => w.round(v.k * v.m * v.n, 3), 'Check the powers of the two components. The numerator holds $x^2 y$.']
      ]
    },
    {
      question: S`Which value at the origin makes $f(x,y) = \frac{1-\cos(@a\sqrt{x^2+y^2})}{x^2+y^2}$ continuous there?`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 25) }),
      work: v => ({ s: v.a * v.a, x: v.a * v.a / 2 }),
      explanation: S`Let $r = \sqrt{x^2+y^2}$. For small $r$, $1 - \cos(@ar) \approx \frac{(@ar)^2}{2}$, so the quotient tends to $\frac{@s}{2} = @x$.`,
      check: v => Math.abs((1 - Math.cos(v.a * 1e-4)) / 1e-8 - v.x) < 1e-3 * v.x,
      slips: [
        [v => v.a / 2, 'The number inside the cosine gets squared too. Compare $1 - \\cos u$ with $u^2$ for $u = @ar$.'],
        [v => v.s, 'For small $u$, $1 - \\cos u$ behaves like half of $u^2$.']
      ]
    },
    {
      question: S`Use the tangent plane of $f=\sqrt{x^2+y^2}$ at $(@a,@b)$ to estimate $f(@p,@q)$.`,
      first: { i: 0, d: 0.02, e: -0.01 },
      draw: r => ({ i: r.int(0, 3), d: r.sign() * r.int(1, 5) / 100, e: r.sign() * r.int(1, 5) / 100 }),
      work: (v, w) => { const a = [3, 4, 6, 8][v.i], b = [4, 3, 8, 6][v.i], c = v.i < 2 ? 5 : 10, s = a / c, t = b / c; return { a, b, c, s, t, m: `\\frac{${a}}{${c}}`, n: `\\frac{${b}}{${c}}`, p: w.round(a + v.d, 2), q: w.round(b + v.e, 2), x: w.round(c + s * v.d + t * v.e, 4) }; },
      when: v => v.d !== v.e,
      hint: S`<p>The slopes are $@m$ and $@n$.</p>`,
      explanation: S`$L=@c+@s(@d)+@t(@e) = @x$. Away from the origin the partials are continuous, so the estimate is justified.`,
      slips: [
        [(v, w) => w.round(v.c + v.d + v.e, 4), 'Multiply each change by its partial derivative before you add.'],
        [(v, w) => w.round(v.c + v.t * v.d + v.s * v.e, 4), 'The two slopes changed places. The slope in $x$ is $x$ divided by the distance.']
      ]
    },
    {
      question: S`Which exponent makes the two terms of the denominator in $\frac{x^@my}{x^@a+y^@b}$ balance along $y=x^k$? Enter $k$.`,
      first: { x: 3, b: 2 },
      draw: r => ({ x: r.int(2, 7), b: r.pick([2, 4, 6]) }),
      work: v => { const n = v.b * v.x, j = v.b * v.x - v.x, e = k => (k < 10 ? String(k) : `{${k}}`); return { n, j, a: e(n), m: e(j) }; },
      explanation: S`$x^@a$ and $y^@b=x^{@bk}$ match when $@bk = @n$, so $k = @x$. On $y=x^{@x}$ the value is $\frac{1}{2}$, while on $y=0$ it is $0$.`,
      check: v => v.b * v.x === v.n && v.j + v.x === v.n,
      slips: [
        [v => v.n, 'That is the exponent of $x$ that is already there. Find the $k$ that turns the $y$ term into the same power.'],
        [v => v.n * v.b, 'Along $y = x^k$ the term $y^{@b}$ is $x^{@bk}$. Set the two exponents of $x$ equal.']
      ]
    }
  ];

  numbers['calculus-3::partial-derivatives'] = [
    {
      question: S`If $f(x,y) = @px^2 + @qy^2$, what is $f_x$?`,
      first: { a: 1, b: 1 },
      draw: r => ({ a: r.int(1, 12), b: r.int(1, 12) }),
      work: (v, w) => ({ p: w.lead(v.a), q: w.lead(v.b), c: 2 * v.a, x: `${2 * v.a}x` }),
      accept: v => [v.x, `${v.c}*x`],
      explanation: S`$\partial/\partial x[@px^2] = @cx$, $\partial/\partial x[@qy^2] = 0$.`,
      check: v => v.c === 2 * v.a,
      slips: [
        [v => `${v.c}x+${2 * v.b}y`, 'You differentiated the $y$ term as well. With respect to $x$, that term is a constant.'],
        [v => `${v.a}*x`, 'Bring the exponent down as a factor when you differentiate.']
      ]
    },
    {
      question: S`If $f(x,y) = @axy$, what is $f_y$?`,
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 40) }),
      work: v => ({ x: `${v.a}x` }),
      accept: v => [v.x, `${v.a}*x`],
      explanation: S`Treat $x$ as constant: $f_y = @ax$.`,
      check: v => v.x === `${v.a}x`,
      slips: [
        [v => `${v.a}y`, 'That is $f_x$. For $f_y$, hold $x$ constant.'],
        [v => v.a, 'The factor $x$ stays. It is a constant that multiplies $y$.']
      ]
    },
    {
      question: S`$\nabla f$ for $f(x,y) = @p@q @s$:`,
      first: { a: 3, b: -2, c: 1 },
      draw: r => ({ a: r.sign() * r.int(1, 9), b: r.sign() * r.int(1, 9), c: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ p: head(v.a, 'x'), q: term(v.b, 'y'), s: w.plus(v.c), x: `<${v.a},${v.b}>` }),
      accept: v => [...vecs(v.a, v.b), `${v.a},${v.b}`],
      explanation: S`$f_x = @a$, $f_y = @b$. $\nabla f = \langle @a, @b \rangle$.`,
      check: v => v.x === `<${v.a},${v.b}>`,
      slips: [
        [v => `<${v.b},${v.a}>`, 'The first component is the derivative with respect to $x$, and the second is the one with respect to $y$.'],
        [v => `<${v.a},${v.b},${v.c}>`, 'The constant has derivative 0, and $f$ has only two variables.']
      ]
    },
    {
      question: S`Find $f_{xy}$ for $f(x,y) = @px^@my^@n$:`,
      first: { k: 1, m: 2, n: 3 },
      draw: r => ({ k: r.int(1, 6), m: r.int(2, 5), n: r.int(2, 5) }),
      work: (v, w) => ({ p: w.lead(v.k), g: mono(v.k * v.m, v.m - 1, v.n), x: mono(v.k * v.m * v.n, v.m - 1, v.n - 1) }),
      accept: v => [v.x],
      explanation: S`$f_x = @g$. $f_{xy} = \partial/\partial y[@g] = @x$.`,
      check: v => { const h = 1e-4, f = (x, y) => v.k * x ** v.m * y ** v.n, got = (f(1 + h, 1 + h) - f(1 + h, 1 - h) - f(1 - h, 1 + h) + f(1 - h, 1 - h)) / (4 * h * h); return Math.abs(got - v.k * v.m * v.n) < 1e-3; },
      slips: [
        [v => mono(v.k * v.m * (v.m - 1), v.m - 2, v.n), 'That is $f_{xx}$. Differentiate once in $x$ and then once in $y$.'],
        [v => v.g, 'That is $f_x$. One more derivative, with respect to $y$, is left.']
      ]
    },
    {
      question: S`$\frac{\partial}{\partial x}(@ax + @by) =$?`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(2, 30), b: r.int(2, 30) }),
      work: v => ({ x: v.a }),
      when: v => v.a !== v.b,
      explanation: S`Treat $y$ as constant. $\frac{\partial}{\partial x}(@ax) = @a$.`,
      check: v => v.x === v.a,
      slips: [
        [v => v.b, 'That is the derivative with respect to $y$.'],
        [v => v.a + v.b, 'The $y$ term is a constant here, so its derivative is 0.']
      ]
    },
    {
      question: S`$\frac{\partial}{\partial y}(x^@my^@n) =$?`,
      first: { m: 2, n: 3 },
      draw: r => ({ m: r.int(2, 7), n: r.int(2, 7) }),
      work: v => ({ x: mono(v.n, v.m, v.n - 1), h: pow('y', v.n - 1) }),
      accept: v => [v.x],
      explanation: S`Hold $x$ constant, differentiate $y^@n$: $x^@m \cdot @n@h = @x$.`,
      check: v => Math.abs((2 ** v.m * ((1 + 1e-6) ** v.n - (1 - 1e-6) ** v.n)) / 2e-6 - v.n * 2 ** v.m) < 1e-3,
      slips: [
        [v => mono(v.m, v.m - 1, v.n), 'That is the derivative with respect to $x$. Hold $x$ constant instead.'],
        [v => mono(v.n, 0, v.n - 1), 'The factor with $x$ stays as a constant multiplier. Do not drop it.']
      ]
    },
    {
      question: S`If $f(x,y) = \frac{@ax}{y}$, what is $f_x$?`,
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 30) }),
      accept: v => [`${v.a}/y`, `${v.a}y^(-1)`],
      explanation: S`Here $\frac{1}{y}$ is a constant factor. The derivative of $@ax$ is @a, so $f_x = \frac{@a}{y}$.`,
      check: v => Math.abs((v.a * 1.001 / 2 - v.a * 0.999 / 2) / 0.002 - v.a / 2) < 1e-9,
      slips: [
        [v => String(v.a), S`The factor $\frac{1}{y}$ is a constant, so it stays.`],
        [v => `-${v.a}x/y^2`, S`That is $f_y$. Differentiate in $x$ and hold $y$ constant.`]
      ]
    },
    {
      question: S`$\frac{\partial^2}{\partial x^2}(@px^@my + @qxy^2) =$?`,
      first: { a: 1, b: 1, m: 3 },
      draw: r => ({ a: r.int(1, 6), b: r.int(1, 9), m: r.int(3, 6) }),
      work: (v, w) => ({ p: w.lead(v.a), q: w.lead(v.b), g: `${mono(v.a * v.m, v.m - 1, 1)} + ${mono(v.b, 0, 2)}`, x: mono(v.a * v.m * (v.m - 1), v.m - 2, 1) }),
      accept: v => [v.x],
      explanation: S`$\frac{\partial}{\partial x}$ gives $@g$. Then $\frac{\partial^2}{\partial x^2}$ gives $@x$.`,
      check: v => { const h = 1e-4, f = x => v.a * x ** v.m * 2 + v.b * x * 4; return Math.abs((f(1 + h) - 2 * f(1) + f(1 - h)) / (h * h) - 2 * v.a * v.m * (v.m - 1)) < 1e-2; },
      slips: [
        [v => v.g.replace(/ /g, ''), 'That is the first derivative. Differentiate with respect to $x$ once more.'],
        [v => `${v.x}+${mono(v.b, 0, 2)}`, 'The first derivative of the second term has no $x$ left, so it vanishes in the second derivative.']
      ]
    },
    {
      question: S`If $f(x,y) = @ax^2 + @by$, what is $f_y$?`,
      first: { a: 4, b: 7 },
      draw: r => ({ a: r.int(2, 15), b: r.int(2, 40) }),
      work: v => ({ x: v.b }),
      explanation: S`The term $@ax^2$ is a constant when $x$ is held fixed, and the derivative of $@by$ with respect to $y$ is @b.`,
      check: v => v.x === v.b,
      slips: [
        [v => `${2 * v.a}x+${v.b}`, 'The $x^2$ term does not contain $y$, so its derivative with respect to $y$ is 0.'],
        [v => `${2 * v.a}x`, 'That is $f_x$. Differentiate with respect to $y$.']
      ]
    },
    {
      question: S`Find $f_{xy}$ for $f(x,y) = @px^@my + @qxy^@n$:`,
      first: { a: 1, b: 1, m: 2, n: 3 },
      draw: r => ({ a: r.int(1, 5), b: r.int(1, 5), m: r.int(2, 5), n: r.int(2, 5) }),
      work: (v, w) => ({ p: w.lead(v.a), q: w.lead(v.b), g: `${mono(v.a * v.m, v.m - 1, 1)} + ${mono(v.b, 0, v.n)}`, s: mono(v.a * v.m, v.m - 1, 0), t: mono(v.b * v.n, 0, v.n - 1) }),
      x: v => `${v.s}+${v.t}`,
      accept: v => [`${v.s}+${v.t}`, `${v.s} + ${v.t}`],
      explanation: S`$f_x = @g$. $f_{xy} = @s + @t$.`,
      check: v => { const h = 1e-4, f = (x, y) => v.a * x ** v.m * y + v.b * x * y ** v.n, got = (f(1 + h, 1 + h) - f(1 + h, 1 - h) - f(1 - h, 1 + h) + f(1 - h, 1 - h)) / (4 * h * h); return Math.abs(got - v.a * v.m - v.b * v.n) < 1e-3; },
      slips: [
        [v => v.g.replace(/ /g, ''), 'That is $f_x$. Differentiate it once with respect to $y$.'],
        [v => v.s, 'The second term also contains both variables, so it adds to $f_{xy}$.']
      ]
    },
    {
      question: S`Gradient of $f(x,y) = @mx^2 + @ny^2$ at $(@p, @q)$:`,
      first: { a: 1, b: 1, p: 1, q: 1 },
      draw: r => ({ a: r.int(1, 6), b: r.int(1, 6), p: r.sign() * r.int(1, 6), q: r.sign() * r.int(1, 6) }),
      work: (v, w) => ({ m: w.lead(v.a), n: w.lead(v.b), c: 2 * v.a, d: 2 * v.b, e: 2 * v.a * v.p, f: 2 * v.b * v.q, x: `<${2 * v.a * v.p},${2 * v.b * v.q}>` }),
      accept: v => vecs(v.e, v.f),
      when: v => v.p !== 1 || v.q !== 1,
      explanation: S`$\nabla f = \langle @cx, @dy \rangle$. At $(@p, @q)$ this is $\langle @e, @f \rangle$.`,
      check: v => v.e === 2 * v.a * v.p && v.f === 2 * v.b * v.q,
      slips: [
        [v => `<${v.c},${v.d}>`, 'Put the coordinates of the point into the derivatives.'],
        [v => v.a * v.p * v.p + v.b * v.q * v.q, 'That is the value of $f$. The gradient is a vector of partial derivatives.']
      ]
    },
    {
      question: S`Directional derivative of $f = @cxy$ at $(@p,@q)$ in direction $\langle 1,1 \rangle$:`,
      first: { k: 1, p: 1, q: 1 },
      draw: r => ({ k: r.int(1, 5), p: r.int(-6, 9), q: r.int(-6, 9) }),
      work: (v, w) => { const n = v.k * (v.p + v.q) / 2, pre = n === 1 ? '' : n === -1 ? '-' : n; return { c: w.lead(v.k), a: v.k * v.q, b: v.k * v.p, s: v.k * (v.p + v.q), h: n, t: `${pre}\\sqrt{2}`, x: `${pre}sqrt(2)` }; },
      accept: (v, w) => [v.x, String(w.round(v.h * Math.SQRT2, 2))],
      when: v => Number.isInteger(v.h) && v.h !== 0 && v.p !== 0 && v.q !== 0,
      explanation: S`$\nabla f = \langle @cy, @cx \rangle = \langle @a, @b \rangle$ at the point. The unit vector is $\langle \frac{1}{\sqrt{2}}, \frac{1}{\sqrt{2}} \rangle$, so $D_u f = \frac{@s}{\sqrt{2}} = @t$.`,
      check: v => Math.abs((v.a + v.b) / Math.SQRT2 - v.h * Math.SQRT2) < 1e-9,
      slips: [
        [v => v.s, 'You used the direction vector as it is. Its length is not 1, so divide by the length first.'],
        [v => v.h, 'You divided by the squared length. Divide by the length itself.']
      ]
    },
    {
      question: S`Critical point of $f(x,y) = x^2 + y^2@s$: $(x,y) =$?`,
      first: { a: 1 },
      draw: r => ({ a: r.sign() * r.int(1, 30) }),
      work: (v, w) => ({ s: term(-2 * v.a, 'x'), t: w.plus(-2 * v.a), x: `(${v.a},0)` }),
      accept: v => [v.x, `(${v.a}, 0)`],
      explanation: S`$f_x = 2x @t = 0$ gives $x = @a$. $f_y = 2y = 0$ gives $y = 0$.`,
      check: v => 2 * v.a - 2 * v.a === 0 && v.x === `(${v.a},0)`,
      slips: [
        [v => `(${-v.a},0)`, 'Check the sign. Solve $f_x = 0$ for $x$.'],
        [v => `(${2 * v.a},0)`, 'The derivative of $x^2$ is $2x$, so one more division is left.']
      ]
    },
    {
      question: S`The Laplacian of $f$ is the sum $f_{xx} + f_{yy}$. What is it for $f(x,y) = @p@q$?`,
      first: { a: 3, b: 5 },
      draw: r => ({ a: r.sign() * r.int(2, 9), b: r.sign() * r.int(2, 9) }),
      work: (v, w) => ({ p: head(v.a, 'x^2'), q: term(v.b, 'y^2'), c: 2 * v.a, d: 2 * v.b, s: w.plus(2 * v.b), x: 2 * (v.a + v.b) }),
      when: v => v.x !== 0,
      explanation: S`$f_{xx} = @c$ and $f_{yy} = @d$, so the sum is $@c @s = @x$.`,
      slips: [
        [v => v.a + v.b, 'Each second derivative of a square term brings a factor of 2.'],
        [v => v.c, 'That is $f_{xx}$ alone. Add $f_{yy}$.']
      ]
    },
    {
      question: S`Let $f(x,y) = x^@my^@n$. What is $f_{xx}(@p, @q)$?`,
      first: { m: 3, n: 2, p: 2, q: 3 },
      draw: r => ({ m: r.int(3, 4), n: r.int(2, 3), p: r.sign() * r.int(2, 3), q: r.sign() * r.int(2, 3) }),
      work: v => ({ c: v.m * (v.m - 1), g: mono(v.m * (v.m - 1), v.m - 2, v.n), x: v.m * (v.m - 1) * v.p ** (v.m - 2) * v.q ** v.n }),
      when: v => v.p !== v.m - 1,
      explanation: S`$f_{xx} = @g$. At $(@p, @q)$ this equals $@x$.`,
      check: v => v.x === v.m * (v.m - 1) * v.p ** (v.m - 2) * v.q ** v.n,
      slips: [
        [v => v.m * v.p ** (v.m - 1) * v.q ** v.n, 'That is $f_x$ at the point. Differentiate with respect to $x$ once more.'],
        [v => v.c * v.p ** (v.m - 2), 'The factor with $y$ stays. Multiply by its value at the point.']
      ]
    },
    {
      question: S`$\frac{\partial}{\partial x}(@pxy^@n + z) =$?`,
      first: { a: 1, n: 2 },
      draw: r => ({ a: r.int(1, 12), n: r.int(2, 6) }),
      work: (v, w) => ({ p: w.lead(v.a), x: mono(v.a, 0, v.n) }),
      accept: v => [v.x],
      explanation: S`Hold $y$ and $z$ constant: $@x$.`,
      check: v => v.x === mono(v.a, 0, v.n),
      slips: [
        [v => `${v.x}+1`, 'The variable $z$ is a constant here, so its derivative is 0.'],
        [v => mono(v.a * v.n, 1, v.n - 1), 'That is the derivative with respect to $y$.']
      ]
    },
    {
      question: S`Let $f(x,y) = x^2y + @cy^3$. What is $f_{yy}(@p, @q)$?`,
      first: { a: 2, p: 1, q: 3 },
      draw: r => ({ a: r.int(1, 7), p: r.sign() * r.int(1, 6), q: r.sign() * r.int(1, 6) }),
      work: (v, w) => ({ c: w.lead(v.a), d: 6 * v.a, x: 6 * v.a * v.q }),
      when: v => v.p * v.p + 3 * v.a * v.q * v.q !== v.x,
      explanation: S`$f_y = x^2 + 3 \cdot @a y^2$, so $f_{yy} = @dy$. At $y = @q$ this is $@x$.`,
      check: v => v.x === 6 * v.a * v.q,
      slips: [
        [v => v.p * v.p + 3 * v.a * v.q * v.q, 'That is $f_y$ at the point. Differentiate with respect to $y$ once more.'],
        [v => 2 * v.q, 'That is $f_{xx}$. Differentiate twice with respect to $y$.']
      ]
    },
    {
      question: S`$\frac{\partial}{\partial y}(@ax + @by^@n) =$?`,
      first: { a: 3, b: 5, n: 2 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 9), n: r.int(2, 5) }),
      work: v => ({ x: mono(v.b * v.n, 0, v.n - 1) }),
      accept: v => [v.x],
      explanation: S`Hold $x$ constant: $@x$.`,
      check: v => v.x === mono(v.b * v.n, 0, v.n - 1),
      slips: [
        [v => `${v.a}+${v.x}`, 'The $x$ term is a constant here, so it has derivative 0.'],
        [v => v.a, 'That is the derivative with respect to $x$. Differentiate with respect to $y$.']
      ]
    },
    {
      question: S`Let $f(x,y) = @px^2 + kxy + @qy^2$ and $D = f_{xx}f_{yy} - (f_{xy})^2$. For which positive number $k$ is $D = 0$?`,
      first: { g: 1, m: 2, n: 3 },
      draw: r => ({ g: r.int(1, 3), m: r.int(1, 5), n: r.int(1, 5) }),
      work: (v, w) => { const a = v.g * v.m * v.m, b = v.g * v.n * v.n; return { a, b, p: w.lead(a), q: w.lead(b), c: 2 * a, d: 2 * b, e: 4 * a * b, x: 2 * v.g * v.m * v.n }; },
      when: v => v.a > 1 || v.b > 1,
      hint: S`<p>Write the three second derivatives, then solve D = 0.</p>`,
      explanation: S`$f_{xx} = @c$, $f_{yy} = @d$, and $f_{xy} = k$. So $D = @e - k^2 = 0$, and the positive solution is $k = @x$.`,
      check: v => 4 * v.a * v.b === v.x * v.x,
      slips: [
        [v => v.e, 'That is $k^2$. Take the positive square root.'],
        [v => v.x / 2, 'The second derivatives of the square terms each carry a factor of 2.']
      ]
    },
    {
      question: S`$\frac{\partial}{\partial x}(@ax^@m y) =$?`,
      first: { a: 5, m: 2 },
      draw: r => ({ a: r.int(2, 12), m: r.int(2, 6) }),
      work: v => ({ x: mono(v.a * v.m, v.m - 1, 1) }),
      accept: v => [v.x],
      explanation: S`Hold $y$ constant: $@x$.`,
      check: v => v.x === mono(v.a * v.m, v.m - 1, 1),
      slips: [
        [v => mono(v.a, v.m, 0), 'That is the derivative with respect to $y$.'],
        [v => mono(v.a * v.m, v.m - 1, 0), 'The factor $y$ stays, because it is a constant multiplier.']
      ]
    },
    {
      question: S`Find $D = f_{xx}f_{yy} - (f_{xy})^2$ for $f(x,y) = @p@q@s$.`,
      first: { a: 2, b: 3, c: 4 },
      draw: r => ({ a: r.sign() * r.int(1, 6), b: r.sign() * r.int(1, 8), c: r.sign() * r.int(1, 6) }),
      work: v => ({ p: head(v.a, 'x^2'), q: term(v.b, 'xy'), s: term(v.c, 'y^2'), m: 2 * v.a, n: 2 * v.c, N: par(2 * v.c), B: par(v.b), x: 4 * v.a * v.c - v.b * v.b }),
      when: v => 3 * v.a * v.c + 2 * v.b * v.b !== 0,
      explanation: S`$f_{xx} = @m$, $f_{yy} = @n$, and $f_{xy} = @b$. So $D = @m \cdot @N - @B^2 = @x$.`,
      check: v => v.x === 4 * v.a * v.c - v.b * v.b,
      slips: [
        [v => 4 * v.a * v.c + v.b * v.b, 'Subtract the square of $f_{xy}$. A square is never negative.'],
        [v => v.a * v.c - v.b * v.b, 'Both $f_{xx}$ and $f_{yy}$ carry a factor of 2 from the square terms.']
      ]
    },
    {
      question: S`At a point, $\nabla f = \langle @g, @h \rangle$. What is the directional derivative of $f$ there in the direction of the unit vector $\langle @u, @w \rangle$?`,
      first: { i: 2, j: 1, k: 0, s: 1 },
      draw: r => ({ i: r.sign() * r.int(1, 6), j: r.sign() * r.int(1, 6), k: r.int(0, 3), s: r.sign() }),
      work: v => { const [a, b, c] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13]][v.k], n = v.s * b; return { g: c * v.i, h: c * v.j, a, n, c, u: `\\frac{${a}}{${c}}`, w: `${v.s < 0 ? '-' : ''}\\frac{${b}}{${c}}`, G: par(c * v.i), H: par(c * v.j), x: a * v.i + n * v.j }; },
      when: v => v.i !== v.j,
      explanation: S`$D_u f = @G \cdot @u + @H \cdot \left(@w\right) = @x$.`,
      check: v => v.g * v.a + v.h * v.n === v.x * v.c,
      slips: [
        [v => v.g + v.h, 'You added the components of the gradient. Multiply each one by the matching component of the unit vector first.'],
        [v => (v.g * v.n + v.h * v.a) / v.c, 'You multiplied across the components. Pair the first with the first and the second with the second.']
      ]
    },
    {
      question: S`What is the largest rate of change of $f(x,y) = @cx^2 + @by$ at the point $(@p, @q)$?`,
      first: { a: 1, i: 0, s: 1, q: 2 },
      draw: r => ({ a: r.int(1, 4), i: r.int(0, 6), s: r.sign(), q: r.int(-9, 9) }),
      work: (v, w) => { const [m, n, h] = [[8, 6, 10], [6, 8, 10], [12, 5, 13], [8, 15, 17], [24, 7, 25], [12, 9, 15], [24, 10, 26]][v.i]; return { c: w.lead(v.a), b: n, m: v.s * m, p: v.s * m / (2 * v.a), d: 2 * v.a, M: m, n, e: m * m, f: n * n, x: h }; },
      when: v => Number.isInteger(v.p),
      explanation: S`$\nabla f = \langle @dx, @b \rangle$, which is $\langle @m, @b \rangle$ at the point. Its length is $\sqrt{@e + @f} = @x$.`,
      check: v => (2 * v.a * v.p) ** 2 + v.b ** 2 === v.x ** 2,
      slips: [
        [v => v.M + v.n, 'You added the sizes of the components. Take the length of the gradient vector.'],
        [v => v.e + v.f, 'That is the square of the length. Take the square root.']
      ]
    },
    {
      question: S`The function $f(x,y) = x^2 + y^2@s@t$ has one critical point. What is its $x$-coordinate?`,
      first: { x: 3, k: 5 },
      draw: r => ({ x: r.sign() * r.int(1, 12), k: r.sign() * r.int(1, 12) }),
      work: (v, w) => ({ s: term(-2 * v.x, 'x'), t: term(-2 * v.k, 'y'), m: w.plus(-2 * v.x) }),
      explanation: S`$f_x = 2x @m = 0$ gives $x = @x$.`,
      check: v => 2 * v.x - 2 * v.x === 0,
      slips: [
        [v => 2 * v.x, 'The derivative of $x^2$ is $2x$, so divide by 2 to finish.'],
        [v => -v.x, 'Check the sign. Solve $f_x = 0$ for $x$.']
      ]
    },
    {
      question: S`The function $f(x,y) = x^2 + xy + y^2@s@t$ has one critical point. What is its $x$-coordinate?`,
      first: { x: 3, k: 1 },
      draw: r => ({ x: r.sign() * r.int(1, 9), k: r.sign() * r.int(1, 9) }),
      work: v => { const p = 2 * v.x + v.k, q = v.x + 2 * v.k; return { p, q, s: term(-p, 'x'), t: term(-q, 'y') }; },
      when: v => v.p !== 0 && v.q !== 0 && v.x !== v.k,
      explanation: S`$f_x = 0$ gives $2x + y = @p$, and $f_y = 0$ gives $x + 2y = @q$. Solving the pair gives $x = @x$ and $y = @k$.`,
      check: v => 2 * v.x + v.k === v.p && v.x + 2 * v.k === v.q,
      slips: [
        [v => v.k, 'That is the $y$-coordinate. The question asks for $x$.'],
        [v => v.p / 2, 'The term $xy$ also contributes to $f_x$. Solve the two equations together.']
      ]
    },
    {
      question: S`At a point, $f_x = @a$ and $f_y = @b$. If $dx = @h$ and $dy = @k$, what is the total differential $df$?`,
      first: { a: 4, b: 3, h: 0.2, k: 0.1 },
      draw: r => ({ a: r.sign() * r.int(2, 9), b: r.sign() * r.int(2, 9), h: r.sign() * r.int(1, 5) / 10, k: r.sign() * r.int(1, 5) / 10 }),
      work: (v, w) => ({ H: par(v.h), K: par(v.k), A: par(v.a), B: par(v.b), x: w.round(v.a * v.h + v.b * v.k, 3) }),
      when: v => (v.x !== 0) && Math.abs((v.a + v.b) * (v.h + v.k) - v.x) > 0.001 && Math.abs(v.a * v.k + v.b * v.h - v.x) > 0.001,
      explanation: S`$df = f_x\,dx + f_y\,dy = @A \cdot @H + @B \cdot @K = @x$.`,
      slips: [
        [(v, w) => w.round((v.a + v.b) * (v.h + v.k), 3), 'Multiply each partial derivative by its own change before you add.'],
        [(v, w) => w.round(v.a * v.k + v.b * v.h, 3), 'Pair $f_x$ with $dx$ and $f_y$ with $dy$.']
      ]
    },
    {
      question: S`A temperature is $T(x,y) = @a - @bx - @cy$, in degrees Celsius. By how many degrees does $T$ change when $x$ grows by 1 and $y$ stays fixed? Write a drop as a negative number.`,
      first: { a: 30, b: 2, c: 5 },
      draw: r => ({ a: r.int(15, 60), b: r.int(2, 9), c: r.int(2, 9) }),
      work: v => ({ x: -v.b }),
      explanation: S`Only the term $-@bx$ changes, so the change equals $T_x = @x$ degrees.`,
      check: v => (v.a - v.b * 3 - v.c * 2) - (v.a - v.b * 2 - v.c * 2) === v.x,
      slips: [
        [v => v.b, 'The temperature falls when $x$ grows, so the change is negative.'],
        [v => -(v.b + v.c), 'Only $x$ grows here. The $y$ term stays the same.']
      ]
    },
    {
      question: S`At a point, $f_x = @a$ and $f_y = @b$. What is the slope $\frac{dy}{dx}$ of the level curve of $f$ through that point?`,
      first: { a: 3, b: 4 },
      draw: r => ({ a: r.sign() * r.int(2, 12), b: r.sign() * r.int(2, 12) }),
      work: (v, w) => ({ f: w.frac(-v.a, v.b), B: par(v.b), t: term(v.b, '\\,dy'), x: -v.a / v.b }),
      accept: (v, w) => [w.slash(-v.a, v.b)],
      when: v => Math.abs(v.a) !== Math.abs(v.b),
      explanation: S`Along the curve $f$ stays constant, so $@a\,dx@t = 0$. Then $\frac{dy}{dx} = @f$.`,
      check: v => Math.abs(v.a + v.b * v.x) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.a, v.b), 'Check the sign. Set $f_x\\,dx + f_y\\,dy = 0$ and solve for the ratio.'],
        [(v, w) => w.slash(-v.b, v.a), 'The fraction is upside down. The slope has the derivative with respect to $y$ in the denominator.']
      ]
    },
    {
      question: S`At the point $(@a, @b)$ a function has $f = @m$, $f_x = @p$, and $f_y = @q$. Use the tangent plane to estimate $f(@c, @d)$.`,
      first: { a: 2, b: 3, m: 10, p: 4, q: -1, h: 0.1, k: -0.1 },
      draw: r => ({ a: r.int(1, 6), b: r.int(1, 6), m: r.int(5, 40), p: r.sign() * r.int(2, 9), q: r.sign() * r.int(2, 9), h: r.sign() * r.int(1, 3) / 10, k: r.sign() * r.int(1, 3) / 10 }),
      work: (v, w) => ({ c: w.round(v.a + v.h, 1), d: w.round(v.b + v.k, 1), P: par(v.p), Q: par(v.q), H: par(v.h), K: par(v.k), x: w.round(v.m + v.p * v.h + v.q * v.k, 3) }),
      explanation: S`The changes are $dx = @h$ and $dy = @k$. The estimate is $@m + @P \cdot @H + @Q \cdot @K = @x$.`,
      slips: [
        [(v, w) => w.round(v.p * v.h + v.q * v.k, 3), 'That is only the change. Add the value at the starting point.'],
        [v => v.m + v.p + v.q, 'Multiply each partial derivative by the change in its variable.']
      ]
    },
    {
      question: S`The point $(@p, @q)$ lies on the curve $x^2@cxy + y^2 = @d$. What is $\frac{dy}{dx}$ there?`,
      first: { a: 2, p: 1, q: 3 },
      draw: r => ({ a: r.int(2, 5) * r.sign(), p: r.sign() * r.int(1, 5), q: r.sign() * r.int(1, 5) }),
      work: (v, w) => { const m = 2 * v.p + v.a * v.q, n = v.a * v.p + 2 * v.q; return { c: term(v.a), d: v.p * v.p + v.a * v.p * v.q + v.q * v.q, m, n, f: w.frac(-m, n), x: -m / n }; },
      accept: (v, w) => [w.slash(-v.m, v.n)],
      when: v => v.m !== 0 && v.n !== 0 && Math.abs(v.m) !== Math.abs(v.n),
      explanation: S`With $F = x^2@cxy + y^2$, the partial derivatives at the point are $F_x = @m$ and $F_y = @n$. So $\frac{dy}{dx} = -\frac{F_x}{F_y} = @f$.`,
      check: v => Math.abs(2 * v.p + v.a * v.q + (v.a * v.p + 2 * v.q) * v.x) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.m, v.n), 'A minus sign belongs in the formula: the slope is $-F_x / F_y$.'],
        [(v, w) => w.slash(-v.n, v.m), 'The fraction is upside down. $F_y$ belongs in the denominator.']
      ]
    },
    {
      question: S`Use the tangent plane of $f(x,y) = x^2y$ at $(@p, @q)$ to estimate $f(@c, @d)$.`,
      first: { p: 2, q: 3, h: 0.1, k: -0.1 },
      draw: r => ({ p: r.int(2, 5), q: r.int(2, 6), h: r.sign() * r.pick([0.1, 0.2]), k: r.sign() * r.pick([0.1, 0.2]) }),
      work: (v, w) => { const m = v.p * v.p * v.q, a = 2 * v.p * v.q, b = v.p * v.p; return { c: w.round(v.p + v.h, 1), d: w.round(v.q + v.k, 1), m, a, b, H: par(v.h), K: par(v.k), x: w.round(m + a * v.h + b * v.k, 3) }; },
      explanation: S`At the point, $f = @m$, $f_x = @a$, and $f_y = @b$. The estimate is $@m + @a \cdot @H + @b \cdot @K = @x$.`,
      slips: [
        [(v, w) => w.round((v.p + v.h) ** 2 * (v.q + v.k), 4), 'That is the exact value of $f$. The tangent plane keeps only the linear terms.'],
        [v => v.m, 'That is the value at the starting point. Add the two linear changes.']
      ]
    },
    {
      question: S`A factory has the output $Q = @a\sqrt{LK}$, where $L$ is labor and $K$ is capital. The marginal product of labor is $\frac{\partial Q}{\partial L}$. What is it when $L = @l$ and $K = @k$?`,
      first: { a: 6, m: 2, n: 3 },
      draw: r => ({ a: r.int(2, 20), m: r.int(2, 8), n: r.int(2, 8) }),
      work: (v, w) => ({ l: v.m * v.m, k: v.n * v.n, s: v.a * v.n, t: 2 * v.m, f: w.frac(v.a * v.n, 2 * v.m), x: v.a * v.n / (2 * v.m) }),
      accept: (v, w) => [w.slash(v.s, v.t)],
      when: v => v.m !== v.n,
      explanation: S`$\frac{\partial Q}{\partial L} = \frac{@a}{2}\sqrt{\frac{K}{L}}$. At the point this is $\frac{@s}{@t} = @f$.`,
      check: v => { const h = 1e-6; return Math.abs((v.a * Math.sqrt((v.l + h) * v.k) - v.a * Math.sqrt((v.l - h) * v.k)) / (2 * h) - v.x) < 1e-4; },
      slips: [
        [(v, w) => w.slash(v.s, v.m), 'The derivative of a square root brings a factor of one half.'],
        [v => v.a * v.m * v.n, 'That is the output itself. Differentiate with respect to $L$ first.']
      ]
    },
    {
      question: S`What is the least value of $f(x,y) = x^2 + y^2@s@t @u$?`,
      first: { a: 2, b: 3, c: 20 },
      draw: r => ({ a: r.sign() * r.int(1, 7), b: r.sign() * r.int(1, 7), c: r.int(5, 99) }),
      work: (v, w) => ({ s: term(-2 * v.a, 'x'), t: term(-2 * v.b, 'y'), u: w.plus(v.c), g: w.plus(-v.a), h: w.plus(-v.b), j: w.plus(v.c - v.a * v.a - v.b * v.b), p: v.a * v.a, q: v.b * v.b, x: v.c - v.a * v.a - v.b * v.b }),
      when: v => v.x !== 0,
      explanation: S`Completing the squares gives $f(x,y) = (x @g)^2 + (y @h)^2 @j$. The squares are never negative, and both are zero at $(@a, @b)$. So the least value is $@x$.`,
      check: v => v.a * v.a + v.b * v.b - 2 * v.a * v.a - 2 * v.b * v.b + v.c === v.x,
      slips: [
        [v => v.c, 'That is the value at the origin. Find the critical point first.'],
        [v => v.c + v.p + v.q, 'Check the signs at the critical point. The linear terms there are twice as large as the squares, with the opposite sign.']
      ]
    },
    {
      question: S`For which number $k$ does $f(x,y) = @px^3 + kxy^2$ satisfy $f_{xx} + f_{yy} = 0$ at every point?`,
      first: { a: 2 },
      draw: r => ({ a: r.sign() * r.int(1, 15) }),
      work: v => ({ p: v.a === 1 ? '' : v.a === -1 ? '-' : String(v.a), c: 6 * v.a, x: -3 * v.a }),
      explanation: S`$f_{xx} = @cx$ and $f_{yy} = 2kx$, so the sum is $(@c + 2k)x$. It is zero for every $x$ when $k = @x$.`,
      check: v => 6 * v.a + 2 * v.x === 0,
      slips: [
        [v => -v.x, 'The two second derivatives must cancel. Check the sign.'],
        [v => 2 * v.x, 'The second derivative of $kxy^2$ with respect to $y$ is $2kx$. Include its factor 2.']
      ]
    },
    {
      question: S`A closed rectangular box holds $@v\ \text{m}^3$. Its least possible surface area is how many square meters?`,
      first: { s: 2 },
      draw: r => ({ s: r.int(2, 20) }),
      work: v => ({ v: v.s ** 3, w: 2 * v.s ** 3, q: v.s * v.s, x: 6 * v.s * v.s }),
      hint: S`<p>Eliminate $z = @v/(xy)$, then set both partials to zero.</p>`,
      explanation: S`With $z = @v/(xy)$ the area is $2xy + \frac{@w}{x} + \frac{@w}{y}$. Both partials are zero when $x^2y = @v$ and $xy^2 = @v$, so $x = y$ and $x^3 = @v$. This gives $x = y = z = @s$, and the area is $6 \cdot @q = @x\ \text{m}^2$.`,
      slips: [
        [v => 3 * v.q, 'You counted three faces. A closed box has six, in three pairs.'],
        [v => v.s, 'That is the best edge length. The question asks for the surface area.']
      ]
    }
  ];

  numbers['calculus-3::constrained-optimization'] = [
    {
      question: S`Find the maximum of $f=@ax-@by$ on the rectangle $0\le x\le@p$, $0\le y\le@q$.`,
      first: { a: 3, b: 2, p: 2, q: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), p: r.int(1, 9), q: r.int(1, 9) }),
      work: v => ({ x: v.a * v.p }),
      explanation: S`$\nabla f=\langle@a,-@b\rangle$ is never zero, and $f$ has constant slope along each edge. So the maximum is at a corner: $f(@p,0)=@x$.`,
      check: v => v.x === v.a * v.p,
      slips: [
        [v => v.a * v.p - v.b * v.q, 'That is $f$ at the corner $(@p, @q)$. The $y$ term lowers $f$, so choose the smallest $y$.'],
        [v => 0, 'That is the value at the origin. Find the corner that makes $f$ largest.']
      ]
    },
    {
      question: S`A differentiable function on a closed square has one interior critical point, with value $@a$. The critical points along its edges have values $@b$, $@c$, and $@d$. The corners have values $@e$, $@f$, $@g$, and $@h$. Find the maximum minus the minimum.`,
      first: { a: 3, b: 7, c: -1, d: 4, e: 2, f: 5, g: -6, h: 0 },
      draw: r => ({ a: r.int(-9, 12), b: r.int(-9, 12), c: r.int(-9, 12), d: r.int(-9, 12), e: r.int(-9, 12), f: r.int(-9, 12), g: r.int(-9, 12), h: r.int(-9, 12) }),
      work: (v, w) => { const all = [v.a, v.b, v.c, v.d, v.e, v.f, v.g, v.h], M = Math.max(...all), m = Math.min(...all); return { M, m, n: w.plus(-m), y: Math.max(v.e, v.f, v.g, v.h) - Math.min(v.e, v.f, v.g, v.h), x: M - m }; },
      when: v => v.m !== 0 && v.x > v.y,
      explanation: S`The largest candidate is $@M$ and the smallest is $@m$. The difference is $@M @n = @x$.`,
      slips: [
        [v => v.M, 'That is the maximum alone. Subtract the minimum from it.'],
        [v => v.y, 'Use every candidate. The edge points and the interior point count as well as the corners.']
      ]
    },
    {
      question: S`Find the maximum of $f=xy$ on $x^2+@dy^2=@c$.`,
      first: { k: 2, m: 2 },
      draw: r => ({ k: r.int(2, 6), m: r.int(2, 9) }),
      work: (v, w) => ({ d: v.k * v.k, c: 2 * v.m * v.m, e: 2 * v.k * v.k, h: v.m * v.m, f: w.frac(v.m * v.m, v.k), x: v.m * v.m / v.k }),
      accept: (v, w) => [w.slash(v.h, v.k)],
      explanation: S`$y=2\lambda x$ and $x=@e\lambda y$ give $x^2=@dy^2=@h$, so $xy = @f$.`,
      check: v => Math.abs(v.m * (v.m / v.k) - v.x) < 1e-9 && v.m * v.m + v.d * (v.m / v.k) ** 2 - v.c < 1e-9,
      slips: [
        [v => v.h, 'That is $x^2$ at the best point. Find $y$ too, and then form the product.'],
        [(v, w) => w.slash(-v.h, v.k), 'That is the minimum. Choose signs of $x$ and $y$ that make the product positive.']
      ]
    },
    {
      question: S`A rectangle has one side along a river and uses $@L$ m of fence for the other three sides. What is the largest area in square meters?`,
      first: { s: 25 },
      draw: r => ({ s: r.int(5, 100) }),
      work: v => ({ L: 4 * v.s, h: 2 * v.s, x: 2 * v.s * v.s }),
      hint: S`<p>Model: area = x(@L - 2x) on [0, @h].</p>`,
      explanation: S`With two sides $x$ and one side $@L - 2x$, the best is $x = @s$. The area is then $@s \cdot @h = @x$.`,
      slips: [
        [v => v.L * v.L / 16, 'That splits the fence into four sides. The river side needs no fence.'],
        [(v, w) => w.round(v.L * v.L / 9, 2), 'You made all three sides equal. Set the derivative of the area to zero to find the best shape.']
      ]
    },
    {
      question: S`Find the minimum of $f=x^2+y^2-@by$ on the disk $x^2+y^2\le @q$.`,
      first: { k: 2, R: 3 },
      draw: r => ({ k: r.int(1, 8), R: r.int(2, 12) }),
      work: v => ({ b: 2 * v.k, q: v.R * v.R, z: v.R * v.R - 2 * v.k * v.R, x: -v.k * v.k }),
      when: v => v.k < v.R,
      hint: S`<p>Solve grad f = 0 first.</p>`,
      explanation: S`The critical point $(0,@k)$ lies in the disk, with the value $@k^2 - @b \cdot @k = @x$. On the circle $f = @q - @by$, and its least value there is $@q - @b \cdot @R = @z$. The smaller of the two is $@x$.`,
      slips: [
        [v => v.z, 'That is the value at the top of the circle. Look for a point inside the disk where the gradient is zero.'],
        [v => v.k, 'That is the $y$ of the critical point. Put the point into $f$.']
      ]
    },
    {
      question: S`Find the maximum of $f=x^2+y^2-@by$ on $x^2+y^2\le @q$.`,
      first: { k: 2, R: 3 },
      draw: r => ({ k: r.int(1, 8), R: r.int(2, 12) }),
      work: v => ({ b: 2 * v.k, q: v.R * v.R, n: -v.k * v.k, x: v.R * v.R + 2 * v.k * v.R }),
      when: v => v.k < v.R,
      hint: S`<p>On the boundary replace $x^2 + y^2$ by @q.</p>`,
      explanation: S`The critical point $(0,@k)$ inside the disk has the value $@n$. On the circle $f = @q - @by$, which is largest at $y = -@R$: $@q + @b \cdot @R = @x$. The larger of the two is $@x$.`,
      slips: [
        [v => v.q - v.b * v.R, 'That is the value at the top of the circle. The term with $y$ is largest when $y$ is negative.'],
        [v => v.n, 'That is the minimum, inside the disk. The maximum lies on the boundary.']
      ]
    },
    {
      question: S`Maximize $f=xy$ on the triangle with $x\ge0$, $y\ge0$, $x+@ay\le @c$.`,
      first: { a: 2, s: 2 },
      draw: r => ({ a: r.int(2, 6), s: r.int(1, 9) }),
      work: v => ({ c: 2 * v.a * v.s, h: v.a * v.s, x: v.a * v.s * v.s }),
      hint: S`<p>The only critical point of xy is (0,0), so look along the edges.</p>`,
      explanation: S`The slanted edge gives $(@c - @ay)y$, which is largest at $y = @s$. The value is $@h \cdot @s = @x$.`,
      slips: [
        [v => v.c * v.c / 4, 'That treats the slanted edge as $x + y = @c$. Use the slanted edge of this triangle.'],
        [v => 0, 'That is the value on the axes. Look along the slanted edge.']
      ]
    },
    {
      question: S`A closed cylinder holds $V=@v\pi$ cubic centimeters. Find the radius in cm that minimizes its surface area.`,
      first: { x: 3 },
      draw: r => ({ x: r.int(1, 12) }),
      work: v => ({ v: 2 * v.x ** 3, w: 4 * v.x ** 3, c: v.x ** 3, h: 2 * v.x }),
      explanation: S`$S=2\pi r^2+\frac{@w\pi}{r}$, so $S'=0$ gives $r^3=@c$ and $r = @x$. The height is $@h$, equal to the diameter.`,
      check: v => Math.abs(4 * Math.PI * v.x - v.w * Math.PI / v.x ** 2) < 1e-6,
      slips: [
        [v => v.h, 'That is the height of the best can. The question asks for the radius.'],
        [(v, w) => w.round(v.x * Math.cbrt(2), 2), 'You made the height equal to the radius. Set the derivative of the surface area to zero.']
      ]
    },
    {
      question: S`For $f=x+y$ on $x^2+y^2=c$ with $c > 0$, find $dM/dc$ at $c=@c$, where $M$ is the maximum.`,
      first: { s: 1 },
      draw: r => ({ s: r.int(1, 15) }),
      work: (v, w) => ({ c: 2 * v.s * v.s, d: 4 * v.s * v.s, f: w.frac(1, 2 * v.s), x: 1 / (2 * v.s) }),
      accept: (v, w) => [w.slash(1, 2 * v.s)],
      explanation: S`$M=\sqrt{2c}$, so $M'=\frac{1}{\sqrt{2c}}$. At $c = @c$ this is $\frac{1}{\sqrt{@d}} = @f$. It equals $\lambda=\frac{1}{2x}$ at $x=@s$.`,
      check: v => Math.abs((Math.sqrt(2 * v.c + 2e-6) - Math.sqrt(2 * v.c - 2e-6)) / 2e-6 - v.x) < 1e-5,
      slips: [
        [v => 2 * v.s, 'That is the maximum $M$. Differentiate $M(c)$ before you put in the value of $c$.'],
        [(v, w) => w.slash(1, v.s), 'The chain rule and the square root each give a factor. Check both.']
      ]
    },
    {
      question: S`Utility is $U=xy$ with budget $@px+@qy=@m$. Find the multiplier $\lambda$ at the best choice.`,
      first: { p: 2, q: 5, x: 5 },
      draw: r => ({ p: r.int(2, 7), q: r.int(2, 7), x: r.int(2, 12) }),
      work: v => ({ e: 2 * v.p * v.q, m: 2 * v.p * v.q * v.x, y: v.p * v.x }),
      when: v => v.p !== v.q,
      explanation: S`$y=@p\lambda$ and $x=@q\lambda$, so $@e\lambda=@m$ and $\lambda = @x$. Each extra unit of budget adds about @x units of utility.`,
      check: v => v.e * v.x === v.m,
      slips: [
        [v => v.y, 'That is the amount $y$. The equations give $y$ as the price of $x$ times $\\lambda$.'],
        [v => v.p * v.q * v.x * v.x, 'That is the utility itself. The multiplier is the rate at which it grows with the budget.']
      ]
    },
    {
      question: S`Find the distance from the origin to the surface $z^2=xy+@c$. Enter the minimum distance.`,
      first: { x: 2 },
      draw: r => ({ x: r.int(2, 25) }),
      work: v => ({ c: v.x * v.x }),
      explanation: S`Minimize $x^2+y^2+xy+@c$. The form $x^2+xy+y^2$ is never negative, so the smallest squared distance is $@c$ at $x=y=0$, and the distance is $\sqrt{@c} = @x$.`,
      slips: [
        [v => v.c, 'That is the smallest squared distance. Take the square root.'],
        [v => 0, 'The origin does not lie on this surface, so the distance is positive.']
      ]
    },
    {
      question: S`Find the maximum of $@L$ on the sphere $x^2+y^2+z^2=@q$.`,
      first: { i: 0, k: 0, s: 1, t: 1, R: 3 },
      draw: r => ({ i: r.int(0, 2), k: r.int(0, 2), s: r.sign(), t: r.sign(), R: r.int(2, 12) }),
      work: v => { const n = turn(QUAD[v.i], v.k), a = n[0], b = v.s * n[1], c = v.t * n[2], h = QUAD[v.i][3]; return { L: plane(a, b, c).replace(/ /g, ''), a, b, c, h, q: v.R * v.R, x: v.R * h }; },
      when: v => v.a + v.b + v.c !== v.h && v.R !== v.h,
      explanation: S`$\nabla f=\lambda\nabla g$ puts the point along $\langle @a,@b,@c \rangle$, a vector of length @h. Scaled to the radius @R, it gives the value $@R \cdot @h = @x$.`,
      check: v => v.a ** 2 + v.b ** 2 + v.c ** 2 === v.h ** 2 && v.x === v.R * v.h,
      slips: [
        [v => v.R * (v.a + v.b + v.c), 'You put the radius into each coordinate, and that point is not on the sphere. The best point is parallel to the coefficient vector.'],
        [v => v.h * v.h, 'That is the value at the point given by the coefficients. Scale that point onto the sphere.']
      ]
    }
  ];

  numbers['calculus-3::multiple-integrals'] = [
    {
      question: S`$\int_0^@U \int_0^@W 1\,dy\,dx =$? (area of @t)`,
      first: { a: 1, b: 1 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: v => ({ U: lim(v.a), W: lim(v.b), t: v.a === v.b ? (v.a === 1 ? 'unit square' : 'a square') : 'a rectangle', x: v.a * v.b }),
      when: v => v.x !== v.a + v.b,
      check: v => v.x === v.a * v.b,
      explanation: S`The inner integral is @b, and $\int_0^{@a} @b\,dx = @x$.`,
      slips: [
        [v => v.a + v.b, 'You added the two side lengths. The outer integral multiplies the inner result by the width.'],
        [v => v.b, 'That is the inner integral. Integrate it over $x$ too.']
      ]
    },
    {
      question: S`$\int_0^@U \int_0^@W x\,dy\,dx =$?`,
      first: { a: 2, b: 1 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }),
      work: (v, w) => ({ U: lim(v.a), W: lim(v.b), g: head(v.b, 'x'), f: w.frac(v.a * v.a * v.b, 2), x: v.a * v.a * v.b / 2 }),
      accept: (v, w) => [w.slash(v.a * v.a * v.b, 2)],
      check: v => Math.abs(v.a * v.a * v.b / 2 - v.x) < 1e-9,
      when: v => v.a !== v.b,
      explanation: S`Inner: $\int_0^{@b} x\,dy = @g$. Outer: $\int_0^{@a} @g\,dx = @f$.`,
      slips: [
        [(v, w) => w.slash(v.a * v.b * v.b, 2), 'In the inner integral $x$ is a constant, because the variable there is $y$.'],
        [v => v.a * v.a * v.b, 'The antiderivative of $x$ has a factor of one half. Include it.']
      ]
    },
    {
      question: S`$\int_0^@U \int_0^x @ky\,dy\,dx =$?`,
      first: { a: 1, n: 1 },
      draw: r => ({ a: r.int(2, 9), n: r.int(1, 8) }),
      work: (v, w) => ({ U: lim(v.a), k: w.lead(v.n), h: v.n === 2 ? 'x^2' : v.n % 2 === 0 ? `${v.n / 2}x^2` : `\\frac{${w.lead(v.n)}x^2}{2}`, f: w.frac(v.n * v.a ** 3, 6), x: v.n * v.a ** 3 / 6 }),
      accept: (v, w) => [w.slash(v.n * v.a ** 3, 6)],
      when: v => v.a !== 3,
      explanation: S`Inner: $\int_0^x @ky\,dy = @h$. Outer: $\int_0^{@a} @h\,dx = @f$.`,
      check: v => Math.abs(v.n * v.a ** 3 / 6 - v.x) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.n * v.a * v.a, 2), 'That is the inner result at the right end of the region. Integrate it over $x$ as well.'],
        [(v, w) => w.slash(v.n * v.a ** 3, 2), 'Check the antiderivative of $x^2$. It divides by the new exponent.']
      ]
    },
    {
      question: S`Let $R$ be the rectangle $0 \le x \le @a$, $0 \le y \le @b$. What is $\iint_R @c\,dA$?`,
      first: { a: 4, b: 3, c: 5 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12), c: r.int(2, 9) }),
      work: v => ({ m: v.a * v.b, x: v.a * v.b * v.c }),
      when: v => v.a * v.b !== v.a + v.b,
      explanation: S`The integral is the constant times the area: $@c \cdot @m = @x$.`,
      slips: [
        [v => v.m, 'That is the area of $R$. Multiply it by the constant.'],
        [v => v.c * (v.a + v.b), 'The area of a rectangle is the product of its sides.']
      ]
    },
    {
      question: S`$\int_0^@U \int_0^@W xy\,dx\,dy =$?`,
      first: { a: 1, b: 2 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 7) }),
      work: (v, w) => ({ U: lim(v.a), W: lim(v.b), s: v.b * v.b, g: v.b * v.b % 2 ? `\\frac{${v.b * v.b}y}{2}` : head(v.b * v.b / 2, 'y'), f: w.frac(v.a * v.a * v.b * v.b, 4), x: v.a * v.a * v.b * v.b / 4 }),
      accept: (v, w) => [w.slash(v.a * v.a * v.b * v.b, 4)],
      check: v => Math.abs((v.a * v.a / 2) * (v.b * v.b / 2) - v.x) < 1e-9,
      when: v => v.a * v.b !== 4,
      explanation: S`The inner integral is $\int_0^{@b} xy\,dx = @g$. Then $\int_0^{@a} @g\,dy = @f$.`,
      slips: [
        [(v, w) => w.slash(v.a * v.a * v.b * v.b, 2), 'Each of the two integrations brings a factor of one half.'],
        [v => v.a * v.b, 'That is the area of the rectangle. The integrand $xy$ still has to be integrated.']
      ]
    },
    {
      question: S`For a region $R$, $\iint_R f\,dA = @a$ and $\iint_R g\,dA = @b$. What is $\iint_R (@cf - @dg)\,dA$?`,
      first: { a: 7, b: 4, c: 3, d: 2 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12), c: r.int(2, 6), d: r.int(2, 6) }),
      work: v => ({ p: v.c * v.a, q: v.d * v.b, x: v.c * v.a - v.d * v.b }),
      when: v => v.x !== 0 && v.a !== v.b,
      explanation: S`The integral of a sum is the sum of the integrals, and constant factors move in front. So the value is $@c \cdot @a - @d \cdot @b = @p - @q = @x$.`,
      slips: [
        [v => v.p + v.q, S`Check the sign in front of $g$.`],
        [v => v.a - v.b, S`The factors @c and @d also multiply the integrals.`]
      ]
    },
    {
      question: S`$\int_0^@U \int_0^x @c\,dy\,dx =$?`,
      first: { a: 1, c: 2 },
      draw: r => ({ a: r.int(3, 12), c: r.int(2, 12) }),
      work: (v, w) => ({ U: lim(v.a), f: w.frac(v.c * v.a * v.a, 2), x: v.c * v.a * v.a / 2 }),
      accept: (v, w) => [w.slash(v.c * v.a * v.a, 2)],
      check: v => Math.abs(v.c * v.a * v.a / 2 - v.x) < 1e-9,
      explanation: S`The inner integral is $@cx$, and $\int_0^{@a} @cx\,dx = @f$.`,
      slips: [
        [v => v.c * v.a * v.a, 'That is the integral over a square. The inner limit $x$ cuts the region down to a triangle.'],
        [v => v.c * v.a, 'That is the inner result at the right end. Integrate $@cx$ over $x$ too.']
      ]
    },
    {
      question: S`$\int_0^@U \int_0^@W (x + y)\,dx\,dy =$?`,
      first: { a: 1, b: 1 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }),
      work: (v, w) => ({ U: lim(v.a), W: lim(v.b), g: w.frac(v.b * v.b, 2), h: head(v.b, 'y'), f: w.frac(v.a * v.b * (v.a + v.b), 2), x: v.a * v.b * (v.a + v.b) / 2 }),
      accept: (v, w) => [w.slash(v.a * v.b * (v.a + v.b), 2)],
      check: v => Math.abs((v.a * v.a * v.b + v.a * v.b * v.b) / 2 - v.x) < 1e-9,
      explanation: S`The inner integral is $@g + @h$. Then $\int_0^{@a} \left(@g + @h\right)\,dy = @f$.`,
      slips: [
        [v => v.a * v.b * (v.a + v.b), 'Each antiderivative of a first power has a factor of one half.'],
        [(v, w) => w.slash(v.a * v.a + v.b * v.b, 2), 'You integrated each term over one variable only. Each term is also integrated across the other side.']
      ]
    },
    {
      question: S`Use polar coordinates to find the area of the ring $@s \le x^2 + y^2 \le @t$. Write your answer with pi.`,
      first: { a: 2, d: 3 },
      draw: r => ({ a: r.int(2, 9), d: r.int(1, 8) }),
      work: v => { const b = v.a + v.d; return { b, s: v.a * v.a, t: b * b, n: b * b - v.a * v.a, x: `${b * b - v.a * v.a}pi` }; },
      accept: v => pis(v.n),
      explanation: S`The radius runs from @a to @b. So the area is $\int_0^{2\pi}\int_{@a}^{@b} r\,dr\,d\theta = @n\pi$.`,
      check: v => v.b * v.b - v.a * v.a === v.n,
      slips: [
        [v => pis((v.b - v.a) ** 2)[0], 'You squared the difference of the radii. Subtract the area of the inner disk from the area of the outer disk.'],
        [v => pis(v.n, 2)[0], 'The angle runs over a full turn. Check the factor after the radial integral.']
      ]
    },
    {
      question: S`The triangle $R$ is given by $0 \le y \le x \le @a$. What is $\iint_R (x + y)\,dA$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 15) }),
      work: (v, w) => ({ f: w.frac(v.a ** 3, 2), x: v.a ** 3 / 2 }),
      accept: (v, w) => [w.slash(v.a ** 3, 2)],
      check: v => Math.abs(3 * v.a ** 3 / 6 - v.x) < 1e-9,
      explanation: S`The inner integral from 0 to $x$ is $x^2 + \frac{x^2}{2} = \frac{3x^2}{2}$. Then $\int_0^{@a} \frac{3x^2}{2}\,dx = @f$.`,
      slips: [
        [v => v.a ** 3, 'That is the integral over the whole square. The condition $y \\le x$ keeps only a triangle.'],
        [(v, w) => w.slash(v.a ** 3, 3), 'You integrated only the term $x$. The term $y$ counts as well.']
      ]
    },
    {
      question: S`The region is $0 \le x \le @a$, $0 \le y \le @kx$. To change the order to $dx\,dy$, the outer integral runs over $y$ from 0 to which number?`,
      first: { a: 3, k: 2 },
      draw: r => ({ a: r.int(2, 12), k: r.int(2, 9) }),
      work: v => ({ x: v.a * v.k }),
      when: v => v.a !== v.k,
      explanation: S`The top edge $y = @kx$ is highest at $x = @a$, so $y$ runs from 0 to $@k \cdot @a = @x$.`,
      slips: [
        [v => v.a, 'That is the largest $x$. The outer integral now runs over $y$.'],
        [v => v.k, 'That is the slope of the top edge. Find the height of the edge at the largest $x$.']
      ]
    },
    {
      question: S`Let $R$ be the rectangle $0 \le x \le @a$, $0 \le y \le @b$. What is $\iint_R (@px + @qy)\,dA$?`,
      first: { a: 2, b: 3, p: 3, q: 2 },
      draw: r => ({ a: r.int(1, 6), b: r.int(1, 6), p: r.int(2, 6), q: r.int(2, 6) }),
      work: v => ({ m: v.a * v.b, s: v.p * v.a + v.q * v.b, u: v.p * v.a * v.a * v.b / 2, t: v.q * v.a * v.b * v.b / 2, x: v.a * v.b * (v.p * v.a + v.q * v.b) / 2 }),
      when: v => v.p * v.a * v.a + v.q * v.b * v.b !== 2 * v.x,
      explanation: S`The term $@px$ gives $\frac{@p \cdot @a^2 \cdot @b}{2} = @u$, and $@qy$ gives $\frac{@q \cdot @a \cdot @b^2}{2} = @t$. The sum is $@u + @t = @x$.`,
      check: v => Math.abs(v.p * v.a ** 2 * v.b / 2 + v.q * v.a * v.b ** 2 / 2 - v.x) < 1e-9,
      slips: [
        [v => v.m * v.s, 'Each antiderivative of a first power has a factor of one half.'],
        [v => (v.p * v.a * v.a + v.q * v.b * v.b) / 2, 'You integrated each term over one variable only. Each term is also integrated across the other side.']
      ]
    },
    {
      question: S`Let $x = @p$ and $y = @q$. What is the absolute value of the Jacobian determinant $\frac{\partial(x,y)}{\partial(u,v)}$?`,
      first: { a: 2, b: 1, c: 1, d: 3 },
      draw: r => ({ a: r.sign() * r.int(1, 7), b: r.sign() * r.int(1, 7), c: r.sign() * r.int(1, 7), d: r.sign() * r.int(1, 7) }),
      work: v => { const n = v.a * v.d - v.b * v.c; return { p: head(v.a, 'u') + term(v.b, 'v'), q: head(v.c, 'u') + term(v.d, 'v'), n, A: par(v.a), B: par(v.b), C: par(v.c), D: par(v.d), x: Math.abs(n) }; },
      when: v => v.n !== 0,
      explanation: S`The determinant is $@A \cdot @D - @B \cdot @C = @n$, and its absolute value is $|@n| = @x$.`,
      check: v => v.x === Math.abs(v.a * v.d - v.b * v.c),
      slips: [
        [v => Math.abs(v.a * v.d + v.b * v.c), 'Subtract the second product from the first in the determinant.'],
        [v => -v.x, 'The question asks for the absolute value, which is never negative.']
      ]
    },
    {
      question: S`Volume of solid under $z = @c - x^2 - y^2$ above $xy$-plane:`,
      first: { R: 2 },
      draw: r => ({ R: r.int(2, 11) }),
      work: (v, w) => { const c = v.R * v.R; return { c, t: piTex(c * c, 2), x: w.round(Math.PI * c * c / 2, 2) }; },
      accept: (v, w) => [...pis(v.c * v.c, 2), String(v.x)],
      explanation: S`Use polar coordinates: $\int_0^{2\pi}\int_0^{@R} (@c-r^2)r\,dr\,d\theta = @t \approx @x$.`,
      check: v => Math.abs(2 * Math.PI * (v.c * v.R ** 2 / 2 - v.R ** 4 / 4) - v.x) < 0.01,
      slips: [
        [v => pis(4 * v.R ** 3, 3)[0], 'You left out the factor $r$ in $dA = r\\,dr\\,d\\theta$.'],
        [(v, w) => w.slash(v.c * v.c, 4), 'That is the radial integral alone. The angle gives a factor of $2\\pi$.']
      ]
    },
    {
      question: S`$\int_0^{@a} \int_0^{@b} 2x\,dy\,dx =$?`,
      first: { a: 3, b: 4 },
      draw: r => ({ a: r.int(3, 10), b: r.int(2, 9) }),
      work: v => ({ d: 2 * v.b, x: v.a * v.a * v.b }),
      explanation: S`The inner integral is $2x \cdot @b = @dx$. Its antiderivative is $@bx^2$, so the value is $@b \cdot @a^2 = @x$.`,
      slips: [
        [v => 2 * v.a * v.b, 'That is twice the area. The integrand $2x$ changes with $x$, so integrate it.'],
        [v => v.a * v.a * v.b / 2, 'The antiderivative of $2x$ is $x^2$, with no one half.']
      ]
    },
    {
      question: S`The box $B$ is $0 \le x \le @a$, $0 \le y \le @b$, $0 \le z \le @c$. What is $\iiint_B z\,dV$?`,
      first: { a: 2, b: 3, c: 4 },
      draw: r => ({ a: r.int(2, 7), b: r.int(2, 7), c: r.int(3, 8) }),
      work: (v, w) => ({ s: v.c * v.c, m: v.a * v.b, f: w.frac(v.c * v.c, 2), x: v.a * v.b * v.c * v.c / 2 }),
      explanation: S`The integral over $z$ is $\frac{@s}{2}$. Multiply by the area of the base: $@m \cdot @f = @x$.`,
      check: v => Math.abs(v.m * v.s / 2 - v.x) < 1e-9,
      slips: [
        [v => v.m * v.c, 'That is the volume of the box. The integrand $z$ still has to be integrated.'],
        [v => v.m * v.s, 'The antiderivative of $z$ has a factor of one half.']
      ]
    },
    {
      question: S`The solid cylinder $E$ is given by $x^2 + y^2 \le @s$ and $0 \le z \le @h$. Use cylindrical coordinates to find $\iiint_E z\,dV$. Write your answer with pi.`,
      first: { a: 3, h: 4 },
      draw: r => ({ a: r.pick([3, 4, 5, 6, 7]), h: r.int(3, 9) }),
      work: v => ({ s: v.a * v.a, n: v.a * v.a * v.h * v.h, t: piTex(v.a * v.a * v.h * v.h, 2), x: pis(v.a * v.a * v.h * v.h, 2)[0] }),
      accept: v => pis(v.n, 2),
      explanation: S`$\int_0^{2\pi}\int_0^{@a}\int_0^{@h} zr\,dz\,dr\,d\theta = @t$.`,
      check: v => Math.abs(2 * (v.a * v.a / 2) * (v.h * v.h / 2) - v.n / 2) < 1e-9,
      slips: [
        [v => pis(v.s * v.h)[0], 'That is the volume of the cylinder. The integrand $z$ still has to be integrated.'],
        [v => pis(v.a * v.h * v.h)[0], 'You left out the factor $r$ in $dV = r\\,dr\\,d\\theta\\,dz$.']
      ]
    },
    {
      question: S`The region $R$ lies between the curves $y = x^2$ and $y = @l$. Find its area, $\iint_R 1\,dA$.`,
      first: { p: -1, d: 3 },
      draw: r => ({ p: r.int(-5, 3), d: r.int(1, 8) }),
      work: (v, w) => { const q = v.p + v.d, m = v.p + q, n = -v.p * q; return { q, m, n, l: head(m, 'x') + term(n), f: w.frac(v.d ** 3, 6), x: v.d ** 3 / 6 }; },
      accept: (v, w) => [w.slash(v.d ** 3, 6)],
      when: v => v.m !== 0 && v.n !== 0 && v.q !== 1,
      explanation: S`The curves meet where $x^2 = @l$, at $x = @p$ and $x = @q$. Then $\iint_R 1\,dA = \int_{@p}^{@q} (@l - x^2)\,dx = @f$.`,
      check: v => Math.abs((v.m * (v.q ** 2 - v.p ** 2)) / 2 + v.n * (v.q - v.p) - (v.q ** 3 - v.p ** 3) / 3 - v.x) < 1e-9,
      slips: [
        [v => v.d, 'That is the width of the region in $x$. Integrate the height, line minus parabola, over this interval.'],
        [(v, w) => w.slash(-(v.d ** 3), 6), 'An area cannot be negative. Subtract the parabola from the line.']
      ]
    },
    {
      question: S`Let $D$ be the disk $x^2 + y^2 \le @s$. What is $\iint_D (x^2 + y^2)\,dA$? Write your answer with pi.`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 13) }),
      work: v => ({ s: v.a * v.a, t: piTex(v.a ** 4, 2), x: pis(v.a ** 4, 2)[0] }),
      accept: v => pis(v.a ** 4, 2),
      explanation: S`In polar coordinates the integral is $\int_0^{2\pi}\int_0^{@a} r^3\,dr\,d\theta = @t$.`,
      check: v => Math.abs(2 * v.a ** 4 / 4 - v.a ** 4 / 2) < 1e-9,
      slips: [
        [v => pis(v.a ** 4)[0], 'That is the largest value times the area. The integrand is smaller inside the disk.'],
        [v => pis(2 * v.a ** 3, 3)[0], 'You left out the factor $r$ in $dA = r\\,dr\\,d\\theta$.']
      ]
    },
    {
      question: S`What is the area of the region $\frac{x^2}{@s} + \frac{y^2}{@t} \le 1$? Write your answer with pi.`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: v => ({ s: v.a * v.a, t: v.b * v.b, n: v.a * v.b, x: `${v.a * v.b}pi` }),
      accept: v => pis(v.n),
      when: v => v.a !== v.b,
      explanation: S`Set $x = @au$ and $y = @bv$. The region becomes the unit disk, and the Jacobian is $@a \cdot @b = @n$. The area is $@n\pi$.`,
      check: v => v.n * v.n === v.s * v.t,
      slips: [
        [v => pis(v.s * v.t)[0], 'The numbers under $x^2$ and $y^2$ are the squares of the half axes. Take their square roots.'],
        [v => 4 * v.n, 'That is the area of the rectangle around the region. The ellipse fills only part of it.']
      ]
    },
    {
      question: S`Work out the inner integral $\int_0^{@a} 2xy\,dy$. Write the result as an expression in $x$.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 30) }),
      work: v => ({ s: v.a * v.a, x: `${v.a * v.a}x` }),
      accept: v => [v.x, `${v.s}*x`],
      explanation: S`With $x$ constant, the antiderivative is $xy^2$. From 0 to @a this gives $@sx$.`,
      check: v => v.s === v.a * v.a,
      slips: [
        [v => `${2 * v.a}x`, 'You replaced $y$ without integrating it. The antiderivative of $y$ is $\\frac{y^2}{2}$.'],
        [v => `${2 * v.s}x`, 'Integrating $y$ brings a factor of one half, which cancels the 2.']
      ]
    },
    {
      question: S`Use spherical coordinates to find the volume of a ball of radius @a. Write your answer with pi.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 13) }),
      work: v => ({ t: piTex(4 * v.a ** 3, 3), x: pis(4 * v.a ** 3, 3)[0] }),
      accept: v => pis(4 * v.a ** 3, 3),
      when: v => v.a !== 3,
      explanation: S`$\int_0^{2\pi}\int_0^{\pi}\int_0^{@a} \rho^2 \sin\phi\,d\rho\,d\phi\,d\theta = @t$.`,
      check: v => Math.abs(2 * 2 * v.a ** 3 / 3 - 4 * v.a ** 3 / 3) < 1e-9,
      slips: [
        [v => pis(4 * v.a * v.a)[0], 'That is the surface area of the sphere. Integrate over the radius as well.'],
        [v => pis(2 * v.a ** 3, 3)[0], 'Check the integral of $\\sin\\phi$ from 0 to $\\pi$.']
      ]
    },
    {
      question: S`A thin plate with even density fills the triangle with corners $(0,0)$, $(@a,0)$, and $(0,@b)$. What is the $x$-coordinate of its center of mass?`,
      first: { a: 6, b: 4 },
      draw: r => ({ a: r.int(2, 30), b: r.int(2, 20) }),
      work: (v, w) => ({ n: w.frac(v.a * v.a * v.b, 6), m: w.frac(v.a * v.b, 2), f: v.a % 3 === 0 ? `\\frac{${v.a}}{3} = ${v.a / 3}` : w.frac(v.a, 3), x: v.a / 3 }),
      accept: (v, w) => [w.slash(v.a, 3)],
      when: v => v.a !== v.b,
      explanation: S`The area is $@m$. The slanted side is $y = @b\left(1 - \frac{x}{@a}\right)$, so $\iint x\,dA = \int_0^{@a} x \cdot @b\left(1 - \frac{x}{@a}\right)dx = @n$. Dividing by the area gives $@f$.`,
      check: v => Math.abs((v.a * v.a * v.b / 6) / (v.a * v.b / 2) - v.x) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.a, 2), 'That is the middle of the base. The triangle holds more area near $x = 0$, so the center lies closer to that side.'],
        [(v, w) => w.slash(v.b, 3), 'That is the $y$-coordinate. The question asks for $x$.']
      ]
    },
    {
      question: S`Find the average value of $f(x,y) = xy^2$ on the rectangle $0 \leq x \leq @a$, $0 \leq y \leq @b$.`,
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }),
      work: (v, w) => ({ p: w.frac(v.a * v.a, 2), q: w.frac(v.b ** 3, 3), t: w.frac(v.a * v.a * v.b ** 3, 6), m: v.a * v.b, f: w.frac(v.a * v.b * v.b, 6), x: v.a * v.b * v.b / 6 }),
      accept: (v, w) => [w.slash(v.a * v.b * v.b, 6)],
      explanation: S`The integral is $\int_0^{@a} x\,dx \cdot \int_0^{@b} y^2\,dy = @p \cdot @q = @t$. Divide by the area @m to get the average, $@f$.`,
      check: v => Math.abs((v.a * v.a / 2) * (v.b ** 3 / 3) / (v.a * v.b) - v.x) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.a * v.a * v.b ** 3, 6), 'That is the integral itself. Divide it by the area of the rectangle.'],
        [(v, w) => w.slash(v.a * v.b * v.b, 8), 'That is the value of $f$ at the center. The average is the integral divided by the area.']
      ]
    },
    {
      question: S`The region $R$ is given by $0 \le y \le x \le @a$. What is $\iint_R 1\,dA$?`,
      first: { a: 5 },
      draw: r => ({ a: r.int(3, 40) }),
      work: (v, w) => ({ f: w.frac(v.a * v.a, 2), x: v.a * v.a / 2 }),
      accept: (v, w) => [w.slash(v.a * v.a, 2)],
      check: v => Math.abs(v.a * v.a / 2 - v.x) < 1e-9,
      explanation: S`The integral is $\int_0^{@a} x\,dx = @f$.`,
      slips: [
        [v => v.a * v.a, 'That is the area of the whole square. The condition $y \\le x$ keeps half of it.'],
        [v => v.a, 'That is the height of the region at its right end. Integrate the height over $x$.']
      ]
    },
    {
      question: S`The integral of $e^{-(x^2+y^2)}$ over the whole plane equals $\pi$. What is $\iint_{\mathbb{R}^2} e^{-@a(x^2+y^2)}\,dA$, to 4 decimals?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ x: w.round(Math.PI / v.a, 4) }),
      explanation: S`In polar coordinates, with $u = @ar^2$, the integral is $\frac{\pi}{@a} \approx @x$.`,
      check: v => Math.abs(Math.PI / v.a - v.x) < 0.00006,
      slips: [
        [(v, w) => w.round(Math.PI, 4), 'That is the value for the exponent $-r^2$. Substitute $u = @ar^2$ in polar coordinates.'],
        [(v, w) => w.round(Math.PI * v.a, 4), 'Check the substitution: $du = 2 \\cdot @a r\\,dr$, so the number goes into the denominator.']
      ]
    },
    {
      question: S`What is the average value of $f(x,y) = x + y$ on the rectangle $0 \le x \le @a$, $0 \le y \le @b$?`,
      first: { a: 4, b: 6 },
      draw: r => ({ a: r.int(2, 30), b: r.int(2, 30) }),
      work: (v, w) => ({ m: v.a * v.b, f: w.frac(v.a + v.b, 2), x: (v.a + v.b) / 2 }),
      accept: (v, w) => [w.slash(v.a + v.b, 2)],
      explanation: S`On this rectangle the average of $x$ is $\frac{@a}{2}$ and the average of $y$ is $\frac{@b}{2}$. The average of a sum is the sum of the averages: $\frac{@a}{2} + \frac{@b}{2} = @f$.`,
      slips: [
        [(v, w) => w.slash(v.m * (v.a + v.b), 2), 'That is the integral. Divide it by the area of the rectangle.'],
        [v => v.a + v.b, 'That is the largest value of $f$ on the rectangle. The average is smaller.']
      ]
    },
    {
      question: S`The plane $\frac{x}{@a} + \frac{y}{@b} + \frac{z}{@c} = 1$ and the three coordinate planes bound a solid in the first octant, where $x, y, z \ge 0$. What is its volume?`,
      first: { a: 2, b: 3, c: 4 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), c: r.int(2, 9) }),
      work: (v, w) => ({ m: v.a * v.b * v.c, f: w.frac(v.a * v.b * v.c, 6), x: v.a * v.b * v.c / 6 }),
      accept: (v, w) => [w.slash(v.m, 6)],
      explanation: S`The solid is a pyramid on a right triangle with legs @a and @b, and its height is @c. The volume is $\frac{1}{3} \cdot \frac{@a \cdot @b}{2} \cdot @c = @f$.`,
      check: v => Math.abs(v.a * v.b * v.c / 6 - v.x) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.m, 2), 'That is a prism on the same base. The height falls to zero at the far edge of the base.'],
        [v => v.m, 'That is the volume of the box with these three edges.']
      ]
    },
    {
      question: S`A plate covers $0 \le x \le @a$, $0 \le y \le @b$, with lengths in cm. Its density at $(x,y)$ is $@kx$ g/cm². What is its mass in grams?`,
      first: { a: 4, b: 2, k: 3 },
      draw: r => ({ a: r.int(3, 10), b: r.int(2, 9), k: r.int(2, 7) }),
      work: v => ({ s: v.a * v.a, x: v.k * v.a * v.a * v.b / 2 }),
      explanation: S`The mass is $\int_0^{@a}\int_0^{@b} @kx\,dy\,dx = \frac{@k \cdot @s \cdot @b}{2} = @x$ g.`,
      check: v => Math.abs(v.k * v.s * v.b / 2 - v.x) < 1e-9,
      slips: [
        [v => v.k * v.s * v.b, 'The antiderivative of $x$ has a factor of one half.'],
        [v => v.k * v.a * v.b, 'You multiplied the area by @k. The density grows with $x$, so integrate it.']
      ]
    },
    {
      question: S`A round plate of radius $@R$ cm has surface density $\sigma = @kr$ g/cm², with $r$ the distance from the center. Find its mass in grams, to 2 decimals.`,
      first: { R: 2, k: 3 },
      draw: r => ({ R: r.int(2, 7), k: r.int(2, 9) }),
      work: (v, w) => ({ t: piTex(2 * v.k * v.R ** 3, 3), x: w.round(2 * Math.PI * v.k * v.R ** 3 / 3, 2) }),
      explanation: S`$\int_0^{2\pi}\int_0^{@R} @kr \cdot r\,dr\,d\theta = @t \approx @x$ g.`,
      check: v => Math.abs(2 * Math.PI * v.k * v.R ** 3 / 3 - v.x) < 0.006,
      slips: [
        [(v, w) => w.round(Math.PI * v.k * v.R * v.R, 2), 'You left out the factor $r$ in $dA = r\\,dr\\,d\\theta$.'],
        [(v, w) => w.round(v.k * v.R ** 3 / 3, 2), 'That is the radial integral alone. The angle gives a factor of $2\\pi$.']
      ]
    }
  ];
})();
