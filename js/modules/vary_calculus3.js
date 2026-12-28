/* Problems of Calculus 3B: Vector Calculus that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs calculus3 tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};

  const P = n => (n < 0 ? `(${n})` : String(n));
  const V = a => [`<${a.join(',')}>`, `<${a.join(', ')}>`, `(${a.join(',')})`];
  const square = n => n >= 0 && Math.sqrt(n) % 1 === 0;
  const mono = (k, s) => (k === 1 ? s : k === -1 ? `-${s}` : `${k}${s}`);
  const power = (s, n) => (n === 1 ? s : `${s}^${n}`);
  const fr = (p, q, w) => {
    const s = w.slash(p, q), d = p / q;
    return s.includes('/') && Math.abs(d * 1e4 - Math.round(d * 1e4)) < 1e-9 ? [s, String(Number(d.toFixed(4)))] : [s];
  };
  const PI = (p, q, w) => {
    const s = w.slash(p, q);
    if (!s.includes('/')) return [`${s}pi`, `${s}*pi`];
    const [n, d] = s.split('/');
    return [`${n}pi/${d}`, `(${n}/${d})pi`];
  };
  const terms = (list, letters) => list.map((k, i) => {
    const sign = k < 0 ? '-' : (i ? '+' : '');
    return `${sign}${Math.abs(k) === 1 ? '' : Math.abs(k)}${letters[i]}`;
  }).join(' ').replace(/ ([+-])/g, ' $1 ');
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(...a);
  const TRIPLES = [[1, 2, 2], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9]];
  const FRAMES = [[[1, 2, 2], [2, 1, -2], 3], [[1, 2, 2], [2, -2, 1], 3], [[2, 3, 6], [3, -6, 2], 7], [[2, 3, 6], [6, 2, -3], 7], [[2, 6, 9], [6, 7, -6], 11]];
  const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const turn = (list, p) => PERMS[p].map(i => list[i]);
  const PYTH = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];

  numbers['calculus3::vectors-space'] = [
    {
      question: S`$|\langle @a, @b, @c \rangle| =$?`,
      first: { a: 0, b: 3, c: 4 },
      draw: r => {
        const t = r.pick([[0, 3, 4], [0, 6, 8], [0, 5, 12], [0, 8, 15], [1, 2, 2], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [3, 4, 12], [2, 4, 4], [6, 6, 7]]);
        const u = t[0] ? turn(t, r.int(0, 5)) : (r.int(0, 1) ? [0, t[2], t[1]] : t);
        return { a: u[0], b: u[1], c: u[2] };
      },
      work: v => ({ d: v.a * v.a, e: v.b * v.b, f: v.c * v.c, g: v.a * v.a + v.b * v.b + v.c * v.c, x: len([v.a, v.b, v.c]) }),
      explanation: S`$\sqrt{@d + @e + @f} = @x$.`,
      slips: [
        [v => v.a + v.b + v.c, 'You added the components. Square each one, add the squares, and take the square root.'],
        [v => v.g, 'That is the sum of the squares. The length is its square root.']
      ]
    },
    {
      question: S`$\langle @a,@b \rangle + \langle @c,@d \rangle =$?`,
      first: { a: 1, b: 2, c: 3, d: 4 },
      draw: r => ({ a: r.sign() * r.int(1, 9), b: r.sign() * r.int(1, 9), c: r.sign() * r.int(1, 9), d: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ e: w.plus(v.c), f: w.plus(v.d), g: v.a + v.c, h: v.b + v.d }),
      accept: v => V([v.g, v.h]),
      explanation: S`Add the components in order: $\langle @a @e, @b @f \rangle = \langle @g, @h \rangle$.`,
      check: v => v.g === v.a + v.c && v.h === v.b + v.d,
      slips: [
        [v => `<${v.a - v.c},${v.b - v.d}>`, 'You subtracted the second vector. The sign between the vectors is a plus.'],
        [v => `<${v.a + v.b},${v.c + v.d}>`, 'You added inside each vector. Add first components to first components and second to second.']
      ]
    },
    {
      question: S`$\langle @a,@b,@c \rangle \cdot \langle @d,@e,@f \rangle =$?`,
      first: { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6 },
      draw: r => ({ a: r.sign() * r.int(1, 7), b: r.int(1, 7), c: r.sign() * r.int(1, 7), d: r.int(1, 7), e: r.sign() * r.int(1, 7), f: r.int(1, 7) }),
      work: (v, w) => { const g = v.a * v.d, h = v.b * v.e, i = v.c * v.f; return { g, h: w.plus(h), i: w.plus(i), x: g + h + i }; },
      when: v => v.x !== 0,
      explanation: S`Multiply matching components and add: $@g @h @i = @x$.`,
      slips: [
        [v => (v.a + v.b + v.c) * (v.d + v.e + v.f), 'You added inside each vector before you multiplied. Multiply matching components first.'],
        [v => v.a + v.b + v.c + v.d + v.e + v.f, 'A dot product multiplies matching components and then adds the products.']
      ]
    },
    {
      question: S`Find the unit vector in the direction of $\langle @a, @b \rangle$:`,
      first: { a: 3, b: 4 },
      draw: r => { const t = r.pick([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [8, 15], [15, 8], [7, 24], [24, 7], [9, 12], [12, 9]]); return { a: r.sign() * t[0], b: r.sign() * t[1] }; },
      work: (v, w) => { const c = Math.hypot(v.a, v.b); return { c, p: w.frac(v.a, c), q: w.frac(v.b, c) }; },
      accept: (v, w) => { const a = w.slash(v.a, v.c), b = w.slash(v.b, v.c); const list = V([a, b]); if ([5, 10, 25].includes(v.c)) list.push(`<${v.a / v.c},${v.b / v.c}>`); return list; },
      explanation: S`$|\langle @a, @b \rangle| = @c$. Divide each component by @c: $\langle @p, @q \rangle$.`,
      check: v => Math.abs(v.a * v.a + v.b * v.b - v.c * v.c) < 1e-9,
      slips: [
        [v => `<${v.a},${v.b}>`, 'That vector does not have length 1 yet. Divide it by its length.'],
        [(v, w) => `<${w.slash(v.a, Math.abs(v.a) + Math.abs(v.b))},${w.slash(v.b, Math.abs(v.a) + Math.abs(v.b))}>`, 'You added the sizes of the components to get the length. Use the square root of the sum of the squares.']
      ]
    },
    {
      question: S`A triangle has the corners $A(@a, @b, @c)$, $B(@d, @e, @f)$, and $C(@g, @h, @i)$. What is the cosine of its angle at $A$? Give a fraction.`,
      first: { a: 1, b: 1, c: 1, m: 0, n: 3, p: 0, q: 0, s: 1, t: 1 },
      draw: r => ({ a: r.int(1, 4), b: r.int(1, 4), c: r.int(1, 4), m: r.int(0, 4), n: r.int(0, 5), p: r.int(0, 2), q: r.int(0, 2), s: r.sign(), t: r.sign() }),
      work: (v, w) => {
        const u = turn(TRIPLES[v.m], v.p).map((x, i) => (i === 0 ? v.s * x : x));
        const z = turn(TRIPLES[v.n % 5], v.q + 3).map((x, i) => (i === 1 ? v.t * x : x));
        const k = Math.round(len(u)), l = Math.round(len(z)), j = dot(u, z);
        return { u1: u, z1: z, d: v.a + u[0], e: v.b + u[1], f: v.c + u[2], g: v.a + z[0], h: v.b + z[1], i: v.c + z[2], k, l, j, o: u.join(', '), r: z.join(', '), K: k * l, F: w.frac(j, k * l) };
      },
      when: v => v.j !== 0 && Math.abs(v.j) < v.K,
      accept: (v, w) => fr(v.j, v.K, w),
      explanation: S`$\vec{AB} = \langle @o \rangle$ has length @k, and $\vec{AC} = \langle @r \rangle$ has length @l. So $\cos A = \frac{\vec{AB} \cdot \vec{AC}}{|\vec{AB}||\vec{AC}|}$, which is $\frac{@j}{@k \cdot @l} = @F$.`,
      check: v => Math.abs(dot(v.u1, v.z1) / (len(v.u1) * len(v.z1)) - v.j / v.K) < 1e-9,
      slips: [
        [v => v.j, 'That is the dot product of the two edge vectors. Divide it by both lengths.'],
        [(v, w) => w.slash(-v.j, v.K), 'Check the sign. Both edge vectors must start at A, so subtract A from B and from C.']
      ]
    },
    {
      question: S`Three forces act on a hook, in newtons: $\langle @a, @b \rangle$, $\langle @c, @d \rangle$, and $\langle @e, @f \rangle$. What is the $x$-component of their sum, in newtons?`,
      first: { a: 12, b: 5, c: -7, d: 9, e: 4, f: -3 },
      draw: r => ({ a: r.sign() * r.int(2, 15), b: r.sign() * r.int(2, 15), c: r.sign() * r.int(2, 15), d: r.sign() * r.int(2, 15), e: r.sign() * r.int(2, 15), f: r.sign() * r.int(2, 15) }),
      work: (v, w) => ({ g: w.plus(v.c), h: w.plus(v.e), x: v.a + v.c + v.e }),
      when: v => Math.abs(v.x) > 1 && v.x !== v.b + v.d + v.f,
      explanation: S`Add the first components: $@a @g @h = @x$ newtons.`,
      slips: [
        [v => v.b + v.d + v.f, S`That is the $y$-component. Add the first number of each force.`],
        [v => Math.abs(v.a) + Math.abs(v.c) + Math.abs(v.e), 'A minus sign means that the force pulls the other way. Keep the signs when you add.']
      ]
    },
    {
      question: S`A drone flies the leg $\langle @a, @b, @c \rangle$ and then the leg $\langle @d, @e, @f \rangle$, both in meters. How far is it from its starting point, in meters?`,
      first: { m: 0, p: 0, k: 10, a: 4, b: 15, c: 6 },
      draw: r => ({ m: r.int(0, 4), p: r.int(0, 5), k: r.int(3, 20), a: r.int(-20, 40), b: r.int(-20, 40), c: r.int(2, 30) }),
      work: (v, w) => { const s = turn(TRIPLES[v.m], v.p).map(x => x * v.k); const d = s[0] - v.a, e = s[1] - v.b, f = s[2] - v.c; return { d, e, f, g: s[0], h: s[1], i: s[2], q: s[0] ** 2, j: s[1] ** 2, l: s[2] ** 2, x: Math.round(len(s)) }; },
      when: v => v.a !== 0 && v.b !== 0 && v.d !== 0 && v.e !== 0 && v.f !== 0,
      explanation: S`The total displacement is $\langle @g, @h, @i \rangle$. Its length is $\sqrt{@q + @j + @l} = @x$ meters.`,
      slips: [
        [(v, w) => w.round(Math.hypot(v.a, v.b, v.c) + Math.hypot(v.d, v.e, v.f), 2), 'That is the length of the whole flight path. Add the two vectors first, then take the length of the sum.'],
        [v => v.g + v.h + v.i, 'You added the components of the total. Take the square root of the sum of their squares.']
      ]
    },
    {
      question: S`$\langle @a, 0, @b \rangle \cdot \langle @c, @d, @e \rangle =$?`,
      first: { a: 3, b: -2, c: 4, d: 7, e: 5 },
      draw: r => ({ a: r.sign() * r.int(2, 9), b: r.sign() * r.int(2, 9), c: r.int(2, 9), d: r.sign() * r.int(2, 9), e: r.int(2, 9) }),
      work: (v, w) => ({ p: v.a * v.c, q: w.plus(v.b * v.e), x: v.a * v.c + v.b * v.e }),
      when: v => v.x !== 0 && v.x + v.d !== 0,
      explanation: S`The middle product is 0 because one factor is 0. The other two give $@p @q = @x$.`,
      slips: [
        [v => v.x + v.d, 'The middle component of the second vector is multiplied by 0, so it adds nothing.'],
        [v => v.a * v.c - v.b * v.e, 'A dot product adds all the products. Check the sign of the last one.']
      ]
    },
    {
      question: S`For which positive $k$ does the vector $\langle @a, @b, k \rangle$ have length @l?`,
      first: { a: 2, b: 3, x: 6, l: 7 },
      draw: r => { const t = r.pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 4, 4, 6], [4, 6, 12, 14], [2, 10, 11, 15]]); const u = turn(t.slice(0, 3), r.int(0, 5)); return { a: r.sign() * u[0], b: r.sign() * u[1], x: u[2], l: t[3] }; },
      work: v => ({ q: v.x * v.x, m: v.a * v.a + v.b * v.b, n: v.l * v.l }),
      explanation: S`The square of the length gives $@m + k^2 = @n$, so $k^2 = @q$ and $k = \sqrt{@q} = @x$.`,
      check: v => Math.abs(len([v.a, v.b, v.x]) - v.l) < 1e-9,
      slips: [
        [v => v.q, S`That is $k^2$. Take the square root.`],
        [v => v.l - Math.abs(v.a) - Math.abs(v.b), 'You added the sizes of the components to get the length. Square each component, then add.']
      ]
    },
    {
      question: S`A plane flies with the velocity $\langle @a, 0 \rangle$ km/h through the air. Over the ground it moves with $\langle @b, @c \rangle$ km/h. The wind makes the difference. What is the speed of the wind, in km/h?`,
      first: { a: 260, d: -24, c: 32 },
      draw: r => { const t = r.pick([[24, 32], [32, 24], [30, 40], [40, 30], [16, 30], [20, 21], [15, 36], [36, 15], [27, 36], [12, 35], [48, 20], [45, 28]]); return { a: 10 * r.int(20, 50), d: r.sign() * t[0], c: r.sign() * t[1] }; },
      work: v => ({ b: v.a + v.d, p: v.d * v.d, q: v.c * v.c, x: Math.hypot(v.d, v.c) }),
      explanation: S`The wind is the ground velocity minus the velocity through the air, $\langle @d, @c \rangle$. Its speed is $\sqrt{@p + @q} = @x$ km/h.`,
      slips: [
        [(v, w) => w.round(Math.abs(Math.hypot(v.b, v.c) - v.a), 2), 'You subtracted the two speeds. The velocities have different directions, so subtract the vectors first, then take the length.'],
        [v => Math.abs(v.d) + Math.abs(v.c), 'You added the sizes of the components. Take the square root of the sum of their squares.']
      ]
    },
    {
      question: S`Two sides of a triangle start at the same corner and are $\vec u = \langle @a, @b, @c \rangle$ and $\vec v = \langle @d, @e, @f \rangle$. What is the area of the triangle?`,
      first: { a: 1, b: 2, c: 2, d: 2, e: 1, f: -2 },
      draw: r => ({ a: r.int(1, 4), b: r.sign() * r.int(1, 4), c: r.sign() * r.int(1, 4), d: r.sign() * r.int(1, 4), e: r.int(1, 5), f: r.sign() * r.int(1, 5) }),
      work: (v, w) => { const n = cross([v.a, v.b, v.c], [v.d, v.e, v.f]), l = len(n); return { p: n[0], q: n[1], s: n[2], l, o: dot([v.a, v.b, v.c], [v.d, v.e, v.f]), F: w.frac(l, 2) }; },
      when: v => square(v.p * v.p + v.q * v.q + v.s * v.s) && v.l > 0,
      accept: (v, w) => fr(v.l, 2, w),
      explanation: S`$\vec u \times \vec v = \langle @p, @q, @s \rangle$ has length @l. The triangle is half of the parallelogram, so its area is half of @l, which is $@F$.`,
      check: v => Math.abs(len(cross([v.a, v.b, v.c], [v.d, v.e, v.f])) - v.l) < 1e-9,
      slips: [
        [v => v.l, 'That is the area of the parallelogram. The triangle is half of it.'],
        [(v, w) => w.round(len([v.a, v.b, v.c]) * len([v.d, v.e, v.f]) / 2, 2), 'Half the product of the side lengths fits only a right angle. Use the length of the cross product.']
      ]
    },
    {
      question: S`A line goes through $A(@a, @b, @c)$ in the direction $\langle @d, @e, @f \rangle$. How far is the point $P(@g, @h, @i)$ from the line?`,
      first: { m: 0, p: 0, s: 1, k: 2, t: 1, a: 1, b: 1, c: 1 },
      draw: r => ({ m: r.int(0, 4), p: r.int(0, 5), s: r.sign(), k: r.int(1, 3), t: r.sign() * r.int(1, 2), a: r.int(1, 4), b: r.int(1, 4), c: r.int(1, 4) }),
      work: (v, w) => {
        const [D, N, L] = FRAMES[v.m];
        const d = turn(D, v.p).map((x, i) => (i === 2 ? v.s * x : x)), n = turn(N, v.p).map((x, i) => (i === 2 ? v.s * x : x)).map(x => x * v.k);
        const g = [v.a + v.t * d[0] + n[0], v.b + v.t * d[1] + n[1], v.c + v.t * d[2] + n[2]];
        return { d: d[0], e: d[1], f: d[2], g: g[0], h: g[1], i: g[2], o: [g[0] - v.a, g[1] - v.b, g[2] - v.c].join(', '), q: n.join(', '), L, x: v.k * L };
      },
      when: v => Math.abs(v.t) !== v.k,
      explanation: S`$\vec{AP} = \langle @o \rangle$. Its part along the line is $@t$ times the direction vector. The part across the line is $\langle @q \rangle$, and its length is $@k \cdot @L = @x$.`,
      check: v => { const d = [v.d, v.e, v.f], u = [v.g - v.a, v.h - v.b, v.i - v.c]; return Math.abs(len(cross(u, d)) / len(d) - v.x) < 1e-9; },
      slips: [
        [(v, w) => w.round(Math.hypot(v.g - v.a, v.h - v.b, v.i - v.c), 2), 'That is the distance from P to the point A. Only the part that is perpendicular to the line counts.'],
        [v => Math.abs(v.t) * v.L, 'That is the length of the part along the line. Subtract that part from the vector AP and measure what is left.']
      ]
    },
    {
      question: S`$\vec u = \langle @a, @b \rangle$ and $\vec v = \langle @c, @d \rangle$. What is the second component of $@p\vec u - @q\vec v$?`,
      first: { a: 2, b: 7, c: 4, d: 3, p: 3, q: 2 },
      draw: r => ({ a: r.sign() * r.int(1, 9), b: r.sign() * r.int(1, 9), c: r.sign() * r.int(1, 9), d: r.sign() * r.int(1, 9), p: r.int(2, 5), q: r.int(2, 5) }),
      work: v => ({ x: v.p * v.b - v.q * v.d, e: P(v.b), f: P(v.d) }),
      explanation: S`The second component is $@p \cdot @e - @q \cdot @f = @x$.`,
      slips: [
        [v => v.p * v.b + v.q * v.d, 'The vectors are subtracted. Check the sign of the second product.'],
        [v => v.p * v.a - v.q * v.c, 'That is the first component. Use the second number of each vector.']
      ]
    },
    {
      question: S`A constant force $\vec F = \langle @a, @b, @c \rangle$ N moves an object straight from $A(@d, @e, @f)$ to $B(@g, @h, @i)$, in meters. How much work does the force do, in joules?`,
      first: { a: 4, b: 3, c: 2, d: 1, e: 1, f: 1, k: 5, l: 2, m: 3 },
      draw: r => ({ a: r.sign() * r.int(2, 12), b: r.sign() * r.int(2, 12), c: r.int(2, 12), d: r.int(1, 6), e: r.int(1, 6), f: r.int(1, 6), k: r.sign() * r.int(1, 8), l: r.sign() * r.int(1, 8), m: r.int(1, 8) }),
      work: (v, w) => ({ g: v.d + v.k, h: v.e + v.l, i: v.f + v.m, x: v.a * v.k + v.b * v.l + v.c * v.m, o: [v.k, v.l, v.m].join(', ') }),
      when: v => v.x !== 0 && v.a * v.g + v.b * v.h + v.c * v.i !== v.x,
      explanation: S`The displacement is $\vec{AB} = \langle @o \rangle$. The work is $\vec F \cdot \vec{AB} = @x$ J.`,
      check: v => v.x === v.a * (v.g - v.d) + v.b * (v.h - v.e) + v.c * (v.i - v.f),
      slips: [
        [v => v.a * v.g + v.b * v.h + v.c * v.i, 'You used the end point as the displacement. Subtract the start point from the end point.'],
        [v => -v.x, 'The displacement runs from A to B, so subtract the coordinates of A from those of B.']
      ]
    },
    {
      question: S`Three edges of a tetrahedron start at one corner: $\langle @a, @b, @c \rangle$, $\langle @d, @e, @f \rangle$, and $\langle @g, @h, @i \rangle$. What is the volume of the tetrahedron?`,
      first: { a: 2, b: 1, c: 1, d: 1, e: 3, f: 1, g: 1, h: 1, i: 4 },
      draw: r => ({ a: r.int(1, 4), b: r.sign() * r.int(1, 3), c: r.int(1, 3), d: r.int(1, 3), e: r.int(1, 4), f: r.sign() * r.int(1, 3), g: r.sign() * r.int(1, 3), h: r.int(1, 3), i: r.int(1, 4) }),
      work: (v, w) => { const n = cross([v.d, v.e, v.f], [v.g, v.h, v.i]); const t = dot([v.a, v.b, v.c], n); return { n: n.join(', '), t, m: Math.abs(t), F: w.frac(Math.abs(t), 6) }; },
      when: v => v.m >= 3 && v.m <= 80,
      accept: (v, w) => fr(v.m, 6, w),
      explanation: S`The cross product of the last two edges is $\langle @n \rangle$, and its dot product with the first edge is $@t$. The volume is one sixth of the size of this number: $\frac{@m}{6} = @F$.`,
      check: v => Math.abs(Math.abs(dot([v.a, v.b, v.c], cross([v.d, v.e, v.f], [v.g, v.h, v.i]))) - v.m) < 1e-9,
      slips: [
        [v => v.m, 'That is the volume of the slanted box with these edges. The tetrahedron is one sixth of it.'],
        [(v, w) => w.slash(v.m, 2), 'One half belongs to the area of a triangle. A tetrahedron is one sixth of the box.']
      ]
    },
    {
      question: S`$A = (@a, @b)$ and $B = (@c, @d)$. What is the vector from $B$ back to $A$?`,
      first: { a: 2, b: 5, c: 7, d: 1 },
      draw: r => ({ a: r.sign() * r.int(1, 9), b: r.sign() * r.int(1, 9), c: r.sign() * r.int(1, 9), d: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ e: w.plus(-v.c), f: w.plus(-v.d), g: v.a - v.c, h: v.b - v.d }),
      when: v => v.g !== 0 && v.h !== 0,
      accept: v => V([v.g, v.h]),
      explanation: S`The vector ends at $A$, so it is $A - B = \langle @a @e, @b @f \rangle = \langle @g, @h \rangle$.`,
      check: v => v.g === v.a - v.c && v.h === v.b - v.d,
      slips: [
        [v => `<${v.c - v.a},${v.d - v.b}>`, 'That is the vector from A to B. The question asks for the way back.'],
        [v => `<${v.a + v.c},${v.b + v.d}>`, 'A vector between two points is a difference of their coordinates, not a sum.']
      ]
    },
    {
      question: S`What is the length of $@k\langle @a, @b \rangle$?`,
      first: { k: -3, a: 3, b: 4 },
      draw: r => { const t = r.pick([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [8, 15], [15, 8]]); return { k: r.pick([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5]), a: t[0], b: r.sign() * t[1] }; },
      work: v => { const c = Math.hypot(v.a, v.b); return { c, m: Math.abs(v.k), x: Math.abs(v.k) * c }; },
      explanation: S`$\langle @a, @b \rangle$ has length @c, so the answer is $@m \cdot @c = @x$.`,
      slips: [
        [v => -v.x, 'A length is never negative. Multiply the length of the vector by the size of the number in front.'],
        [v => v.m * (Math.abs(v.a) + Math.abs(v.b)), 'You added the sizes of the components. The length is the square root of the sum of their squares.']
      ]
    },
    {
      question: S`What is the $z$-component of $\langle @a, @b, @c \rangle \times \langle @d, @e, @f \rangle$?`,
      first: { a: 3, b: 1, c: 2, d: 4, e: 5, f: 6 },
      draw: r => ({ a: r.sign() * r.int(1, 8), b: r.sign() * r.int(1, 8), c: r.int(1, 8), d: r.sign() * r.int(1, 8), e: r.sign() * r.int(1, 8), f: r.int(1, 8) }),
      work: v => ({ g: P(v.a), h: P(v.e), i: P(v.b), j: P(v.d), x: v.a * v.e - v.b * v.d }),
      when: v => v.x !== 0,
      explanation: S`The $z$-component is $@g \cdot @h - @i \cdot @j = @x$.`,
      slips: [
        [v => -v.x, 'You subtracted in the reverse order. Start with the first component of the first vector.'],
        [v => v.a * v.e + v.b * v.d, 'In a cross product the two products are subtracted, not added.']
      ]
    },
    {
      question: S`What is the angle between $\langle @a, 0 \rangle$ and $\langle @b, @c \rangle$, in degrees?`,
      first: { a: 3, n: 4, i: 0, s: 1 },
      draw: r => ({ a: r.int(2, 9), n: r.int(2, 9), i: r.int(0, 5), s: r.sign() }),
      work: v => {
        const [p, q, c, x] = [['1', '1', '\\frac{\\sqrt2}{2}', 45], ['-1', '1', '-\\frac{\\sqrt2}{2}', 135], ['1', 'r', '\\frac{1}{2}', 60], ['-1', 'r', '-\\frac{1}{2}', 120], ['r', '1', '\\frac{\\sqrt3}{2}', 30], ['-r', '1', '-\\frac{\\sqrt3}{2}', 150]][v.i];
        const part = (k, sign) => { const text = k.includes('r') ? `${v.n}\\sqrt3` : String(v.n); return (k.startsWith('-') ? -1 : 1) * sign < 0 ? `-${text}` : text; };
        const m = v.i < 2 ? `${v.n}\\sqrt2` : String(2 * v.n);
        return { b: part(p, 1), c: part(q, v.s), d: part(p, 1), m, t: c, x };
      },
      explanation: S`$\cos\theta = \frac{\vec u \cdot \vec v}{|\vec u|\,|\vec v|} = \frac{@a \cdot (@d)}{@a \cdot @m} = @t$. So $\theta = @x^\circ$.`,
      check: v => Math.abs(Math.cos(v.x * Math.PI / 180) - [Math.SQRT1_2, -Math.SQRT1_2, 0.5, -0.5, Math.sqrt(3) / 2, -Math.sqrt(3) / 2][v.i]) < 1e-9,
      slips: [
        [v => 180 - v.x, 'Check the sign of the dot product. A positive one belongs to an angle below 90 degrees, a negative one to an angle above it.'],
        [v => Math.abs(90 - v.x), 'That is the angle with the vertical axis. The first vector points along the horizontal axis.']
      ]
    },
    {
      question: S`Take each normal with the coefficients as written. What is the cosine of the angle between the normals of the planes $@p = @d$ and $@q = @e$? Give a fraction.`,
      first: { a: 2, b: -1, c: 2, f: 2, g: 3, h: 6, d: 5, e: 1 },
      draw: r => {
        const one = turn(r.pick([[1, 2, 2], [2, 3, 6]]), r.int(0, 5)), two = turn(r.pick([[1, 2, 2], [2, 3, 6], [1, 4, 8]]), r.int(0, 5));
        return { a: one[0], b: r.sign() * one[1], c: r.sign() * one[2], f: two[0], g: r.sign() * two[1], h: r.sign() * two[2], d: r.int(1, 12), e: r.int(1, 12) };
      },
      work: (v, w) => { const m = [v.a, v.b, v.c], n = [v.f, v.g, v.h], k = Math.round(len(m)), l = Math.round(len(n)), j = dot(m, n); return { p: terms(m, ['x', 'y', 'z']), q: terms(n, ['x', 'y', 'z']), m: m.join(', '), n: n.join(', '), k, l, j, K: k * l, F: w.frac(j, k * l) }; },
      when: v => v.j !== 0 && Math.abs(v.j) < v.K,
      accept: (v, w) => fr(v.j, v.K, w),
      explanation: S`The normals are $\langle @m \rangle$ and $\langle @n \rangle$, with lengths @k and @l. So $\cos\theta = \frac{@j}{@k \cdot @l} = @F$.`,
      check: v => Math.abs(dot([v.a, v.b, v.c], [v.f, v.g, v.h]) / (len([v.a, v.b, v.c]) * len([v.f, v.g, v.h])) - v.j / v.K) < 1e-9,
      slips: [
        [v => v.j, 'That is the dot product of the normals. Divide it by both lengths.'],
        [(v, w) => w.slash(-v.j, v.K), 'Check the signs of the coefficients in the dot product.']
      ]
    },
    {
      question: S`A force $\vec F = \langle @p, @q \rangle$ N pulls a cart on a ramp that points in the direction $\langle @a, @b \rangle$. How large is the part of the force along the ramp, in newtons?`,
      first: { p: 50, q: 25, a: 4, b: 3 },
      draw: r => { const t = r.pick([[4, 3], [3, 4], [8, 6], [6, 8]]); return { p: r.int(10, 90), q: r.int(5, 60), a: t[0], b: t[1] }; },
      work: (v, w) => { const c = Math.hypot(v.a, v.b), n = v.p * v.a + v.q * v.b; return { c, n, x: w.round(n / c, 3) }; },
      explanation: S`Divide the dot product with the direction by the length of the direction: $\frac{@p \cdot @a + @q \cdot @b}{@c} = \frac{@n}{@c} = @x$ N.`,
      check: v => Math.abs(v.x * v.c - v.p * v.a - v.q * v.b) < 1e-6,
      slips: [
        [v => v.n, 'You have the dot product with the direction. Divide by the length of the direction vector.'],
        [(v, w) => w.round(Math.hypot(v.p, v.q), 2), 'That is the size of the whole force. Only the part along the ramp counts.']
      ]
    },
    {
      question: S`A straight rope is stretched between two hooks at $(@a, @b, @c)$ and $(@d, @e, @f)$, in meters. What is the height ($z$-coordinate) of its middle point, in meters?`,
      first: { a: 1, b: 2, c: 3, d: 5, e: 6, f: 7 },
      draw: r => ({ a: r.int(1, 9), b: r.int(1, 9), c: r.int(2, 9), d: r.int(1, 9), e: r.int(1, 9), f: r.int(2, 12) }),
      work: v => ({ x: (v.c + v.f) / 2 }),
      when: v => v.c !== v.f,
      explanation: S`The height of the middle point is the average of the two heights: $\frac{@c + @f}{2} = @x$ meters.`,
      slips: [
        [v => v.c + v.f, 'That is the sum of the two heights. The middle point takes their average.'],
        [v => Math.abs(v.f - v.c) / 2, 'That is half of the height difference. Take the average of the two heights.']
      ]
    },
    {
      question: S`Two lines are $\vec r_1(s) = \langle @a @m, @b @n \rangle$ and $\vec r_2(t) = \langle @e @o, @f @q \rangle$. Find the value of $t$ at the point where they cross.`,
      first: { s: 1, x: 2, c: 2, d: -1, g: 1, h: 1, a: 1, b: 3 },
      draw: r => ({ s: r.sign() * r.int(1, 3), x: r.sign() * r.int(1, 4), c: r.sign() * r.int(1, 4), d: r.sign() * r.int(1, 4), g: r.sign() * r.int(1, 4), h: r.sign() * r.int(1, 4), a: r.sign() * r.int(1, 7), b: r.sign() * r.int(1, 7) }),
      work: v => {
        const e = v.a + v.s * v.c - v.x * v.g, f = v.b + v.s * v.d - v.x * v.h;
        const par = (k, letter) => `${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}${letter}`;
        return { e, f, m: par(v.c, 's'), n: par(v.d, 's'), o: par(v.g, 't'), q: par(v.h, 't'), i: v.a + v.s * v.c, j: v.b + v.s * v.d };
      },
      when: v => v.c * v.h - v.d * v.g !== 0 && v.e !== 0 && v.f !== 0 && v.s !== v.x,
      explanation: S`Solve $@a @m = @e @o$ together with $@b @n = @f @q$. This gives $s = @s$ and $t = @x$, and both lines pass through $(@i, @j)$.`,
      check: v => v.a + v.s * v.c === v.e + v.x * v.g && v.b + v.s * v.d === v.f + v.x * v.h,
      slips: [
        [v => v.s, S`That is the value of $s$. The question asks for $t$ on the second line.`],
        [v => -v.x, 'Check your signs. Put your value into both equations.']
      ]
    },
    {
      question: S`A wrench turns a bolt at the origin. The force $\vec F = \langle @p, @q \rangle$ N acts at $\vec r = \langle @a, @b \rangle$ m. What is the $z$-component of the torque $\vec r \times \vec F$, in N·m?`,
      first: { p: 10, q: 40, a: 0.3, b: 0.2 },
      draw: r => ({ p: r.sign() * r.int(2, 12) * 5, q: r.sign() * r.int(2, 12) * 5, a: r.int(1, 6) / 10, b: r.int(1, 6) / 10 }),
      work: (v, w) => ({ x: w.round(v.a * v.q - v.b * v.p, 3), e: P(v.q), f: P(v.p) }),
      when: v => v.x !== 0,
      explanation: S`The $z$-component is $r_x F_y - r_y F_x$, which is $@a \cdot @e - @b \cdot @f = @x$ N·m.`,
      slips: [
        [v => -v.x, S`You computed $\vec F \times \vec r$. The order matters in a cross product.`],
        [(v, w) => w.round(v.a * v.p + v.b * v.q, 3), 'That is the dot product. Torque uses the cross product.']
      ]
    },
    {
      question: S`How far is the plane $\frac{x}{@a} + \frac{y}{@b} + \frac{z}{@c} = 1$ from the origin? Give 3 decimals.`,
      first: { a: 2, b: 3, c: 4 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), c: r.int(2, 9) }),
      work: (v, w) => { const n = Math.hypot(1 / v.a, 1 / v.b, 1 / v.c); return { n: w.round(n, 5), x: w.round(1 / n, 3) }; },
      explanation: S`The normal is $\langle \frac{1}{@a}, \frac{1}{@b}, \frac{1}{@c} \rangle$, with length about @n. The distance is 1 divided by this length, so it is $\approx @x$.`,
      check: v => Math.abs(1 / Math.hypot(1 / v.a, 1 / v.b, 1 / v.c) - v.x) < 0.0006,
      slips: [
        [(v, w) => w.round(1 / (1 / v.a + 1 / v.b + 1 / v.c), 3), 'The length of the normal needs the squares of its components under a square root.'],
        [(v, w) => w.round(Math.hypot(v.a, v.b, v.c), 3), 'The numbers under x, y, and z are intercepts. The normal holds their reciprocals.']
      ]
    },
    {
      question: S`Suppose $\vec u \cdot \vec w = @m$ and $\vec v \cdot \vec w = @n$. What is $(@p\vec u @s \vec v) \cdot \vec w$?`,
      first: { m: 4, n: -3, p: 2, q: 5 },
      draw: r => ({ m: r.sign() * r.int(2, 9), n: r.sign() * r.int(2, 9), p: r.int(2, 6), q: r.sign() * r.int(2, 6) }),
      work: (v, w) => ({ s: w.plus(v.q), x: v.p * v.m + v.q * v.n, e: P(v.m), f: P(v.n), g: w.plus(v.q * v.n), h: v.p * v.m }),
      when: v => v.x !== 0 && v.p + v.q !== 1,
      explanation: S`Multiply each term by $\vec w$: $@p \cdot @e @s \cdot @f = @h @g = @x$.`,
      slips: [
        [v => v.m + v.n, 'The numbers in front of the vectors also multiply each dot product.'],
        [v => (v.p + v.q) * (v.m + v.n), 'Each number in front belongs to one vector only. Treat the two terms separately.']
      ]
    },
    {
      question: S`Two vectors have $|\vec u| = @a$, $|\vec v| = @b$, and $\vec u \cdot \vec v = @d$. What is $|\vec u \times \vec v|$?`,
      first: { a: 5, b: 2, d: 6, x: 8 },
      draw: r => { const t = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]); const m = r.int(1, 3), n = r.int(2, 6), flip = r.int(0, 1); return { a: flip ? n : t[2] * m, b: flip ? t[2] * m : n, d: r.sign() * t[0] * m * n, x: t[1] * m * n }; },
      work: v => ({ k: v.a * v.b, p: (v.a * v.b) ** 2, q: v.d * v.d, z: v.x * v.x }),
      explanation: S`$|\vec u \times \vec v|^2 = |\vec u|^2|\vec v|^2 - (\vec u \cdot \vec v)^2$, which is $@p - @q = @z$. So the length is $\sqrt{@z} = @x$.`,
      check: v => v.x * v.x + v.d * v.d === v.a * v.a * v.b * v.b,
      slips: [
        [v => v.k - Math.abs(v.d), 'Subtract the squares first and take the square root at the end.'],
        [v => v.k, 'The product of the lengths applies when the vectors are perpendicular, whereas here the dot product is nonzero.']
      ]
    },
    {
      question: S`The vectors $\langle @a, @b \rangle$ and $\langle @b, k \rangle$ are perpendicular. What is $k$?`,
      first: { a: 4, b: 3 },
      draw: r => ({ a: r.sign() * r.int(2, 15), b: r.int(2, 9) }),
      work: v => ({ n: -v.a * v.b, x: -v.a }),
      when: v => Math.abs(v.a) !== v.b,
      explanation: S`The dot product is $@a \cdot @b + @bk = 0$, so $@bk = @n$ and $k = @x$.`,
      check: v => v.a * v.b + v.b * v.x === 0,
      slips: [
        [v => v.a, 'Check the sign. The two products must cancel each other.'],
        [v => -v.a * v.b, 'That is the value of the whole second product. Divide by the number in front of k.']
      ]
    },
    {
      question: S`A lamp weighing @W N hangs in the middle of two cables. Each cable rises from the lamp along the direction $\langle \pm @a, @b \rangle$, the second number pointing up. What is the pull in each cable, in newtons?`,
      first: { W: 60, a: 4, b: 3 },
      draw: r => { const t = r.pick([[4, 3], [3, 4], [12, 5], [8, 15], [15, 8], [24, 7]]); return { W: 2 * t[1] * r.int(2, 12), a: t[0], b: t[1] }; },
      work: v => { const c = Math.hypot(v.a, v.b); return { c, h: v.W / 2, x: (v.W * c) / (2 * v.b) }; },
      when: v => v.W <= 400,
      explanation: S`The unit vector of a cable has the vertical part $\frac{@b}{@c}$. So $2T \cdot \frac{@b}{@c} = @W$, and $T = \frac{@W \cdot @c}{2 \cdot @b} = @x$ N.`,
      check: v => Math.abs(2 * v.x * (v.b / v.c) - v.W) < 1e-9,
      slips: [
        [v => v.h, 'Half of the weight is only the vertical part of the pull. The cable is slanted, so the whole pull is larger.'],
        [v => 2 * v.x, 'Two cables share the weight. Count the vertical part of both.']
      ]
    },
    {
      question: S`A particle has the velocity $\langle @a, @b \rangle$ m/s. What is its speed, in m/s?`,
      first: { a: -6, b: 8 },
      draw: r => { const t = r.pick([[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6], [8, 15], [15, 8], [7, 24], [20, 21], [9, 40]]); return { a: r.sign() * t[0], b: r.sign() * t[1] }; },
      work: v => ({ s: v.a * v.a + v.b * v.b, x: Math.hypot(v.a, v.b), p: v.a * v.a, q: v.b * v.b }),
      explanation: S`The speed is $\sqrt{@p + @q} = @x$ m/s.`,
      slips: [
        [v => Math.abs(v.a) + Math.abs(v.b), 'The components point in different directions, so they do not add. Use the square root of the sum of squares.'],
        [v => v.s, 'That is the square of the speed. Take the square root.']
      ]
    },
    {
      question: S`$\vec u = \langle @p, @q \rangle$ and $\vec v = \langle @a, @b \rangle$. How long is the part of $\vec u$ that is perpendicular to $\vec v$?`,
      first: { a: 3, b: 4, m: 2, n: 1 },
      draw: r => { const t = r.pick([[3, 4], [4, 3], [6, 8], [5, 12], [12, 5], [8, 15]]); return { a: t[0], b: t[1], m: r.sign() * r.int(1, 2), n: r.sign() * r.int(1, 3) }; },
      work: (v, w) => { const c = Math.hypot(v.a, v.b); const g = v.a > 5 && v.a % 2 === 0 && v.b % 2 === 0 ? 2 : 1; const a = v.a / g, b = v.b / g; return { c, g, p: v.m * v.a - v.n * v.b, q: v.m * v.b + v.n * v.a, i: v.m * v.a, j: v.m * v.b, k: -v.n * v.b, l: v.n * v.a, x: Math.abs(v.n) * c }; },
      when: v => v.p !== 0 && v.q !== 0 && Math.abs(v.m) !== Math.abs(v.n),
      explanation: S`The part of $\vec u$ along $\vec v$ is $\frac{\vec u \cdot \vec v}{|\vec v|^2}\vec v = \langle @i, @j \rangle$. What is left is $\langle @k, @l \rangle$, and its length is @x.`,
      check: v => Math.abs(Math.abs(v.p * v.b - v.q * v.a) / v.c - v.x) < 1e-9,
      slips: [
        [v => Math.abs(v.m) * v.c, 'That is the length of the part along v. Subtract that part from u and measure the rest.'],
        [(v, w) => w.round(Math.hypot(v.p, v.q), 2), 'That is the length of all of u. Remove the part that points along v first.']
      ]
    },
    {
      question: S`A boat starts at $(@p, @q)$, in km, and moves with the velocity $\langle @a, @b \rangle$ km/h. What is its $x$-coordinate after @t hours?`,
      first: { p: 2, q: 5, a: 12, b: 9, t: 3 },
      draw: r => ({ p: r.int(1, 20), q: r.int(1, 20), a: r.int(3, 18), b: r.int(3, 18), t: r.int(2, 6) }),
      work: v => ({ x: v.p + v.a * v.t }),
      when: v => v.a !== v.b,
      explanation: S`The $x$-coordinate is $@p + @a \cdot @t = @x$ km.`,
      slips: [
        [v => v.p + v.a, 'That is the position after one hour. Multiply the velocity by the time first.'],
        [v => v.q + v.b * v.t, S`That is the $y$-coordinate. Use the first numbers of the start point and the velocity.`]
      ]
    },
    {
      question: S`A line is $\vec P + t\vec v$ with $\vec P = \langle @a, @b, @c \rangle$ and $\vec v = \langle @d, @e, @f \rangle$. For which $t$ is its point closest to the origin?`,
      first: { m: 0, p: 0, s: 1, k: 2, x: 1 },
      draw: r => ({ m: r.int(0, 4), p: r.int(0, 5), s: r.sign(), k: r.sign() * r.int(1, 3), x: r.sign() * r.int(1, 4) }),
      work: v => {
        const [D, N] = FRAMES[v.m];
        const d = turn(D, v.p).map((z, i) => (i === 2 ? v.s * z : z)), n = turn(N, v.p).map((z, i) => (i === 2 ? v.s * z : z));
        const P0 = d.map((z, i) => v.k * n[i] - v.x * z);
        const o = dot(P0, d), l = dot(d, d);
        return { a: P0[0], b: P0[1], c: P0[2], d: d[0], e: d[1], f: d[2], o, l, i: -o };
      },
      explanation: S`Set $(\vec P + t\vec v) \cdot \vec v = 0$. Here $\vec P \cdot \vec v = @o$ and $\vec v \cdot \vec v = @l$, so $t = \frac{@i}{@l} = @x$.`,
      check: v => v.x * (v.d * v.d + v.e * v.e + v.f * v.f) + v.a * v.d + v.b * v.e + v.c * v.f === 0,
      slips: [
        [v => -v.x, 'Check the sign. The dot product of the point with the direction must become zero.'],
        [v => v.i, 'You still have to divide by the dot product of the direction with itself.']
      ]
    },
    {
      question: S`Two vectors have $|\vec u| = @a$ and $|\vec v| = @b$. What is $(\vec u + \vec v) \cdot (\vec u - \vec v)$?`,
      first: { a: 7, b: 4 },
      draw: r => ({ a: r.int(2, 14), b: r.int(2, 14) }),
      work: v => ({ p: v.a * v.a, q: v.b * v.b, x: v.a * v.a - v.b * v.b }),
      when: v => v.a !== v.b,
      explanation: S`The product equals $|\vec u|^2 - |\vec v|^2$, which is $@p - @q = @x$.`,
      slips: [
        [v => (v.a - v.b) ** 2, 'Square each length first, then subtract.'],
        [v => v.a * v.a + v.b * v.b, S`The second term is $-\vec v \cdot \vec v$. Check its sign.`]
      ]
    },
    {
      question: S`The direction from a solar panel to the sun is $\vec s = \langle @a, @b, @c \rangle$, and the panel has the normal $\vec n = \langle @d, @e, @f \rangle$. What is the cosine of the angle between them? Give 3 decimals.`,
      first: { a: 1, b: 2, c: 2, d: 1, e: 1, f: 3 },
      draw: r => ({ a: r.sign() * r.int(1, 5), b: r.sign() * r.int(1, 5), c: r.int(1, 7), d: r.sign() * r.int(1, 4), e: r.sign() * r.int(1, 4), f: r.int(2, 8) }),
      work: (v, w) => { const s = [v.a, v.b, v.c], n = [v.d, v.e, v.f], j = dot(s, n); return { j, g: dot(s, s), h: dot(n, n), x: w.round(j / (len(s) * len(n)), 3) }; },
      when: v => v.x > 0.05 && v.x < 0.995,
      explanation: S`$\vec s \cdot \vec n = @j$, and the lengths are $\sqrt{@g}$ and $\sqrt{@h}$. So $\cos\theta = \frac{@j}{\sqrt{@g}\sqrt{@h}} \approx @x$.`,
      check: v => Math.abs(dot([v.a, v.b, v.c], [v.d, v.e, v.f]) / (len([v.a, v.b, v.c]) * len([v.d, v.e, v.f])) - v.x) < 0.0006,
      slips: [
        [v => v.j, 'That is the dot product. Divide it by the two lengths.'],
        [(v, w) => w.round((Math.acos(v.x) * 180) / Math.PI, 1), 'That looks like the angle in degrees. The question asks for its cosine.']
      ]
    },
    {
      question: S`For which $k$ is $\langle @a, k, @c \rangle$ perpendicular to $\langle @d, @e, @f \rangle$?`,
      first: { a: 2, c: 4, d: 5, e: 3, f: 2, x: -6 },
      draw: r => ({ a: r.sign() * r.int(1, 7), c: r.int(1, 7), d: r.sign() * r.int(1, 7), e: r.sign() * r.int(2, 6), x: r.sign() * r.int(1, 9) }),
      work: (v, w) => { const f = -(v.a * v.d + v.x * v.e) / v.c; const s = v.a * v.d + v.c * f; return { f, s, g: w.plus(s), t: -s }; },
      when: v => Number.isInteger(v.f) && v.f !== 0 && Math.abs(v.f) <= 12,
      explanation: S`The dot product is $@ek @g = 0$, so $@ek = @t$ and $k = @x$.`,
      check: v => v.a * v.d + v.x * v.e + v.c * v.f === 0,
      slips: [
        [v => -v.x, 'Check the sign when you move the number to the other side.'],
        [v => v.t, 'That is the value of the whole term with k. Divide by the number in front of k.']
      ]
    },
    {
      question: S`For which $k$ do $\langle @a, @b, @c \rangle$, $\langle @d, @e, @f \rangle$, and $\langle @g, @h, k \rangle$ lie in one plane?`,
      first: { a: 1, b: 2, c: 3, d: 2, e: 1, f: 1, m: 1, n: 2 },
      draw: r => ({ a: r.int(1, 4), b: r.sign() * r.int(1, 4), c: r.sign() * r.int(1, 4), d: r.sign() * r.int(1, 4), e: r.int(1, 4), f: r.sign() * r.int(1, 4), m: r.sign() * r.int(1, 2), n: r.sign() * r.int(1, 3) }),
      work: v => ({ g: v.m * v.a + v.n * v.d, h: v.m * v.b + v.n * v.e, x: v.m * v.c + v.n * v.f, i: v.m, j: v.n, y: P(v.m), z: P(v.n), o: P(v.c), q: P(v.f) }),
      when: v => v.a * v.e - v.b * v.d !== 0 && v.g !== 0 && v.h !== 0,
      explanation: S`The third vector must be a combination of the first two. The first two components show that it is $@i$ times the first plus $@j$ times the second, so $k = @y \cdot @o + @z \cdot @q = @x$.`,
      check: v => dot([v.g, v.h, v.x], cross([v.a, v.b, v.c], [v.d, v.e, v.f])) === 0,
      slips: [
        [v => -v.x, 'Check your signs. Put your value into the triple product and see whether it gives zero.'],
        [v => v.c + v.f, 'The third vector need not be the plain sum of the first two. Set the triple product to zero.']
      ]
    },
    {
      question: S`A line goes through $A(@a, @b)$ and $B(@c, @d)$. Its points are $A + t(B - A)$. What is the $y$-coordinate of the point with $t = @t$?`,
      first: { a: 1, b: 2, c: 4, d: 7, t: 3 },
      draw: r => ({ a: r.int(-6, 9), b: r.sign() * r.int(1, 9), c: r.int(-6, 9), d: r.sign() * r.int(1, 9), t: r.pick([-3, -2, -1, 2, 3, 4, 5]) }),
      work: (v, w) => ({ x: v.b + v.t * (v.d - v.b), e: v.d - v.b, f: P(v.d - v.b), g: P(v.t) }),
      when: v => v.a !== v.c && v.b !== v.d,
      explanation: S`The change in $y$ from $A$ to $B$ is $@e$. So $y = @b + @g \cdot @f = @x$.`,
      slips: [
        [v => v.b + v.t * v.d, 'The direction of the line is the difference B minus A, not the point B.'],
        [v => v.a + v.t * (v.c - v.a), S`That is the $x$-coordinate. Use the second numbers of the points.`]
      ]
    },
    {
      question: S`A parallelogram has the sides $AB$ and $AC$, with $A(@a, @b)$, $B(@c, @d)$, and $C(@e, @f)$. What is its area?`,
      first: { a: 1, b: 1, c: 5, d: 2, e: 2, f: 6 },
      draw: r => ({ a: r.int(-4, 5), b: r.int(-4, 5), c: r.int(-4, 9), d: r.int(-4, 9), e: r.int(-4, 9), f: r.int(-4, 9) }),
      work: v => { const g = v.c - v.a, h = v.d - v.b, i = v.e - v.a, j = v.f - v.b, n = g * j - h * i; return { g, h, i, j, n, x: Math.abs(n), k: P(g), l: P(j), m: P(h), o: P(i) }; },
      when: v => v.x >= 4 && v.g * v.h * v.i * v.j !== 0 && v.g * v.i + v.h * v.j !== 0,
      explanation: S`$\vec{AB} = \langle @g, @h \rangle$ and $\vec{AC} = \langle @i, @j \rangle$. The area is the size of $@k \cdot @l - @m \cdot @o = @n$, so it is @x.`,
      check: v => Math.abs((v.c - v.a) * (v.f - v.b) - (v.d - v.b) * (v.e - v.a)) === v.x,
      slips: [
        [v => v.x / 2, 'That is the area of the triangle. The parallelogram is twice as large.'],
        [(v, w) => w.round(Math.hypot(v.g, v.h) * Math.hypot(v.i, v.j), 2), 'The product of the side lengths gives the area only for a right angle. Use the determinant.']
      ]
    },
    {
      question: S`A drone hovers at $(@a, @b, @c)$ (meters) below a flat roof that lies in the plane $@p = @D$. How far is the drone from the roof plane, in meters? Give a fraction or 4 decimals.`,
      first: { a: 1, b: 2, c: 3, m: 1, n: 2, o: 2, D: 24 },
      draw: r => { const t = r.pick([[1, 2, 2], [2, 1, 2], [2, 2, 1], [2, 3, 6], [3, 6, 2], [6, 2, 3], [1, 4, 8]]); const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 5); return { a, b, c, m: t[0], n: t[1], o: t[2], D: t[0] * a + t[1] * b + t[2] * c + r.int(4, 30) }; },
      work: (v, w) => { const s = v.m * v.a + v.n * v.b + v.o * v.c, L = Math.round(Math.hypot(v.m, v.n, v.o)), g = v.D - s; return { p: terms([v.m, v.n, v.o], ['x', 'y', 'z']), s, L, g, x: w.round(g / L, 4), r: g % L === 0 ? '=' : '\\approx', i: v.m * v.a, j: v.n * v.b, k: v.o * v.c }; },
      accept: (v, w) => [v.x, w.slash(v.g, v.L)],
      explanation: S`The point gives $@i + @j + @k = @s$ on the left side. The normal has length @L, so the distance is $\frac{|@s - @D|}{@L} = \frac{@g}{@L} @r @x$ m.`,
      check: v => Math.abs(v.x - v.g / v.L) < 6e-5,
      slips: [
        [v => v.g, 'Divide by the length of the normal vector to turn this difference into a distance.'],
        [(v, w) => w.round(v.s / v.L, 4), 'The constant on the right side of the plane belongs in the numerator. Subtract it before you divide.']
      ]
    }
  ];

  numbers['calculus3::partial-derivatives'] = [
    {
      question: S`If $f(x,y) = @cx^@n + @by$, find $f_x$:`,
      first: { a: 1, n: 2, b: 3 },
      draw: r => ({ a: r.int(1, 9), n: r.int(2, 7), b: r.int(2, 12) }),
      work: (v, w) => ({ c: w.lead(v.a), m: v.a * v.n, d: mono(v.a * v.n, power('x', v.n - 1)) }),
      accept: v => (v.a * v.n === 1 ? ['x'] : [v.d, `${v.m}*${power('x', v.n - 1)}`]),
      explanation: S`Treat $y$ as a constant. The term $@by$ has the derivative 0, so $f_x = @d$.`,
      check: v => [2, 3].every(x => Math.abs((v.a * ((x + 1e-5) ** v.n - (x - 1e-5) ** v.n)) / 2e-5 - v.m * x ** (v.n - 1)) < 1e-2 * v.m * x ** (v.n - 1)),
      slips: [
        [v => `${v.d}+${v.b}`, 'The term with y alone is a constant when you differentiate in x, so its derivative is 0.'],
        [v => mono(v.a, power('x', v.n - 1)), 'Bring the exponent down as a factor before you lower it by one.']
      ]
    },
    {
      question: S`If $f(x,y) = @axy$, find $f_y$:`,
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 40) }),
      work: v => ({ d: `${v.a}x` }),
      accept: v => [v.d, `${v.a}*x`],
      explanation: S`Treat $x$ as a constant: $f_y = @d$.`,
      check: v => v.d === `${v.a}x`,
      slips: [
        [v => `${v.a}y`, S`That is $f_x$. Differentiate in $y$ and hold $x$ constant.`],
        [v => v.a, 'The other variable stays in the result as a constant factor.']
      ]
    },
    {
      question: S`If $f(x,y) = @cxy^@n$, find $f_y$:`,
      first: { a: 1, n: 2 },
      draw: r => ({ a: r.int(1, 9), n: r.int(2, 7) }),
      work: (v, w) => ({ c: w.lead(v.a), m: v.a * v.n, d: `${mono(v.a * v.n, 'x')}${power('y', v.n - 1)}` }),
      accept: v => [v.d, `${v.m}*x*${power('y', v.n - 1)}`],
      explanation: S`Treat $x$ as a constant and use the power rule in $y$: $f_y = @d$.`,
      check: v => Math.abs((v.a * 2 * ((3 + 1e-5) ** v.n - (3 - 1e-5) ** v.n)) / 2e-5 - v.m * 2 * 3 ** (v.n - 1)) < 1e-3 * v.m * 3 ** (v.n - 1),
      slips: [
        [v => `${v.c}${power('y', v.n)}`, S`That is $f_x$. Differentiate in $y$ and hold $x$ constant.`],
        [v => `${v.c}x${power('y', v.n - 1)}`, 'Bring the exponent down as a factor before you lower it by one.']
      ]
    },
    {
      question: S`In which direction does $f(x,y) = @cx^2 + @ey^2$ decrease fastest at $(@p,@q)$? Write a unit vector.`,
      first: { a: 1, b: 2, i: 0, s: 1, t: 1 },
      draw: r => ({ a: r.int(1, 4), b: r.int(1, 4), i: r.int(0, 3), s: r.sign(), t: r.sign() }),
      work: (v, w) => { const [m, n, l] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [8, 15, 17]][v.i]; const p = v.s * m * v.b, q = v.t * n * v.a; return { c: w.lead(v.a), e: w.lead(v.b), p, q, g: 2 * v.a * p, h: 2 * v.b * q, l: 2 * v.a * v.b * l, m: -v.s * m, n: -v.t * n, k: l, i: w.frac(-v.s * m, l), j: w.frac(-v.t * n, l) }; },
      when: v => v.a !== v.b,
      accept: (v, w) => { const list = V([w.slash(v.m, v.k), w.slash(v.n, v.k)]); if (v.k === 5) list.push(`<${v.m / 5},${v.n / 5}>`); return list; },
      explanation: S`The gradient at the point is $\langle @g, @h \rangle$, with the length @l. The function falls fastest in the opposite direction. Divide by the length: $\langle @i, @j \rangle$.`,
      check: v => Math.abs(Math.hypot(v.g, v.h) - v.l) < 1e-9 && Math.abs(v.g / v.l + v.m / v.k) < 1e-9 && Math.abs(v.h / v.l + v.n / v.k) < 1e-9,
      slips: [
        [(v, w) => `<${w.slash(-v.m, v.k)},${w.slash(-v.n, v.k)}>`, 'That is the direction in which the function grows fastest. Turn it around.'],
        [v => `<${-v.g},${-v.h}>`, 'That vector has the right direction, but its length is not 1. Divide it by its length.']
      ]
    },
    {
      question: S`For $f(x,y) = @ax^2 - @by^2$, what is the discriminant $D = f_{xx}f_{yy} - f_{xy}^2$ at $(0,0)$?`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }),
      work: v => ({ p: 2 * v.a, q: -2 * v.b, x: -4 * v.a * v.b }),
      explanation: S`$f_{xx} = @p$, $f_{yy} = @q$, and $f_{xy} = 0$. So $D = @p \cdot (@q) = @x$.`,
      slips: [
        [v => -v.x, S`Check the sign of $f_{yy}$. The second term of $f$ is subtracted.`],
        [v => -v.a * v.b, 'Differentiating a square twice leaves a factor of 2 in each second derivative.']
      ]
    },
    {
      question: S`For $f(x,y) = @ax^2y$, what is $f_x(@p, @q)$?`,
      first: { a: 3, p: 2, q: 5 },
      draw: r => ({ a: r.int(2, 6), p: r.sign() * r.int(2, 5), q: r.int(2, 7) }),
      work: v => ({ x: 2 * v.a * v.p * v.q, e: P(v.p), c: 2 * v.a }),
      explanation: S`$f_x = @cxy$, so $f_x(@p, @q) = @c \cdot @e \cdot @q = @x$.`,
      slips: [
        [v => v.a * v.p * v.p, S`That is $f_y$. Differentiate in $x$ and hold $y$ constant.`],
        [v => v.a * v.p * v.p * v.q, 'That is the value of f at the point. Differentiate in x first.']
      ]
    },
    {
      question: S`For $f(x,y) = \frac{x}{y}$, what is $f_y(@p, @q)$?`,
      first: { p: 3, q: 2 },
      draw: r => ({ p: r.sign() * r.int(1, 12), q: r.int(2, 6) }),
      work: (v, w) => ({ s: v.q * v.q, F: w.frac(-v.p, v.q * v.q), e: P(v.p) }),
      accept: (v, w) => fr(-v.p, v.s, w),
      explanation: S`$f_y = -\frac{x}{y^2}$, so $f_y(@p, @q) = -\frac{@e}{@s} = @F$.`,
      check: v => Math.abs((v.p / (v.q + 1e-5) - v.p / (v.q - 1e-5)) / 2e-5 - -v.p / v.s) < 1e-4,
      slips: [
        [(v, w) => w.slash(1, v.q), S`That is $f_x$. Differentiate in $y$, the variable in the denominator.`],
        [(v, w) => w.slash(v.p, v.s), S`The derivative of $\frac{1}{y}$ has a minus sign.`]
      ]
    },
    {
      question: S`For $f(x,y) = @ax + @by + xy$, what is $f_x(@p, @q)$?`,
      first: { a: 4, b: 7, p: 2, q: 3 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12), p: r.int(1, 9), q: r.int(1, 9) }),
      work: v => ({ x: v.a + v.q }),
      when: v => v.a + v.q !== v.b + v.p,
      explanation: S`$f_x = @a + y$, so at the point $f_x = @a + @q = @x$.`,
      slips: [
        [v => v.b + v.p, S`That is $f_y$. Differentiate in $x$ instead.`],
        [v => v.a, 'The product term also depends on x. Differentiate it too.']
      ]
    },
    {
      question: S`For $f(x,y) = \sqrt{x^2 + y^2}$, what is $f_x(@p, @q)$? Give a fraction.`,
      first: { p: 3, q: 4 },
      draw: r => { const t = r.pick(PYTH), k = r.int(1, 3); return { p: r.sign() * t[0] * k, q: r.sign() * t[1] * k }; },
      work: (v, w) => { const c = Math.hypot(v.p, v.q); return { c, F: w.frac(v.p, c) }; },
      accept: (v, w) => fr(v.p, v.c, w),
      explanation: S`$f_x = \frac{x}{\sqrt{x^2 + y^2}}$. At the point the root is @c, so $f_x = \frac{@p}{@c} = @F$.`,
      check: v => Math.abs((Math.hypot(v.p + 1e-5, v.q) - Math.hypot(v.p - 1e-5, v.q)) / 2e-5 - v.p / v.c) < 1e-6,
      slips: [
        [(v, w) => w.slash(v.q, v.c), S`That is $f_y$. The top holds the variable you differentiate in.`],
        [(v, w) => w.slash(v.p, 2 * v.c), 'The inner derivative is 2x. It cancels the 2 from the square root.']
      ]
    },
    {
      question: S`For $f(x,y) = (@ax + @by)^2$, what is $f_y(@p, @q)$?`,
      first: { a: 2, b: 3, p: 4, q: 1 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 6), p: r.sign() * r.int(1, 5), q: r.int(1, 5) }),
      work: v => ({ s: v.a * v.p + v.b * v.q, e: P(v.a * v.p + v.b * v.q), x: 2 * v.b * (v.a * v.p + v.b * v.q) }),
      when: v => v.s !== 0 && v.a !== v.b,
      explanation: S`By the chain rule $f_y = 2(@ax + @by) \cdot @b$. The inside equals $@s$ at the point, so $f_y = 2 \cdot @e \cdot @b = @x$.`,
      slips: [
        [v => 2 * v.s, S`The inside also has a derivative in $y$. Multiply by it.`],
        [v => 2 * v.a * v.s, S`That is $f_x$. The derivative of the inside in $y$ is the number in front of $y$.`]
      ]
    },
    {
      question: S`What is the gradient of $f(x,y) = @cxy^2$ at $(@p, @q)$?`,
      first: { a: 2, p: 3, q: 2 },
      draw: r => ({ a: r.int(1, 5), p: r.sign() * r.int(1, 5), q: r.sign() * r.int(2, 5) }),
      work: (v, w) => ({ c: w.lead(v.a), g: v.a * v.q * v.q, h: 2 * v.a * v.p * v.q, m: `${mono(v.a, 'y^2')}`, n: `${mono(2 * v.a, 'xy')}` }),
      accept: v => V([v.g, v.h]),
      explanation: S`$\nabla f = \langle @m, @n \rangle$. At the point this is $\langle @g, @h \rangle$.`,
      check: v => v.g === v.a * v.q * v.q && v.h === 2 * v.a * v.p * v.q,
      slips: [
        [v => `<${v.h},${v.g}>`, 'The components are in the wrong order. The derivative in x comes first.'],
        [v => v.a * v.p * v.q * v.q, 'That is the value of f. The gradient is a vector of the two partial derivatives.']
      ]
    },
    {
      question: S`For $f(x,y) = x^2 + @by$, find the directional derivative at $P(@p, @q)$ toward $Q(@s, @t)$.`,
      first: { p: 1, q: 2, b: 3, i: 0, k: 1, m: 1, n: 1 },
      draw: r => ({ p: r.sign() * r.int(1, 5), q: r.int(-4, 5), b: r.int(2, 9), i: r.int(0, 3), k: r.int(1, 2), m: r.sign(), n: r.sign() }),
      work: (v, w) => { const t = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]][v.i]; const dx = v.m * t[0] * v.k, dy = v.n * t[1] * v.k, L = t[2] * v.k, N = 2 * v.p * dx + v.b * dy; return { s: v.p + dx, t: v.q + dy, dx, dy, u: dx, w: dy, L, N, g: 2 * v.p, e: P(dx), f: P(dy), h: P(2 * v.p), F: w.frac(N, L) }; },
      when: v => v.N !== 0,
      accept: (v, w) => fr(v.N, v.L, w),
      explanation: S`$\nabla f = \langle @g, @b \rangle$ at $P$. The unit vector is $\langle @u, @w \rangle$ divided by @L. The value is $\frac{@h \cdot @e + @b \cdot @f}{@L} = @F$.`,
      check: v => Math.abs((2 * v.p * v.dx + v.b * v.dy) / Math.hypot(v.dx, v.dy) - v.N / v.L) < 1e-9,
      slips: [
        [v => v.N, 'The direction must have length 1. Divide by the length of the vector from P to Q.'],
        [(v, w) => w.round(Math.hypot(2 * v.p, v.b), 2), 'That is the length of the gradient, the largest rate at P. Take the dot product with the unit vector toward Q.']
      ]
    },
    {
      question: S`A gas has the pressure $P = \frac{@kT}{V}$ in consistent units. What is the rate $\frac{\partial P}{\partial V}$ at $T = @t$ and $V = @V$?`,
      first: { k: 8, t: 300, V: 10 },
      draw: r => ({ k: r.pick([2, 4, 5, 8]), t: 100 * r.int(1, 6), V: r.pick([2, 4, 5, 10, 20]) }),
      work: (v, w) => ({ g: v.k * v.t, s: v.V * v.V, x: w.round(-(v.k * v.t) / (v.V * v.V), 4) }),
      explanation: S`$\frac{\partial P}{\partial V} = -\frac{@kT}{V^2}$, which gives $-\frac{@g}{@s} = @x$.`,
      check: v => Math.abs(v.x + (v.k * v.t) / v.V ** 2) < 1e-3,
      slips: [
        [v => -v.x, 'The pressure falls when the volume grows, so the rate has a minus sign.'],
        [(v, w) => w.round(v.k / v.V, 3), 'That is the rate with respect to the temperature. Differentiate with respect to the volume.']
      ]
    },
    {
      question: S`A hill has the height $h(x,y) = @H - @bx^2 - @cy^2$. How steep is the steepest path at $(@p, @q)$, measured as the largest rate of change of $h$?`,
      first: { H: 500, b: 3, c: 2, p: 1, q: 2 },
      draw: r => {
        const t = r.pick([[6, 8], [8, 6], [12, 16], [16, 12], [10, 24], [24, 10], [18, 24], [24, 18], [30, 16], [16, 30]]);
        const g = t[0] / 2, h = t[1] / 2;
        const b = r.pick([1, 2, 3, 4, 5, 6].filter(d => g % d === 0)), c = r.pick([1, 2, 3, 4, 5, 6].filter(d => h % d === 0));
        return { H: 100 * r.int(5, 12), b, c, p: g / b, q: h / c };
      },
      work: v => ({ g: -2 * v.b * v.p, h: -2 * v.c * v.q, x: Math.hypot(2 * v.b * v.p, 2 * v.c * v.q), i: (2 * v.b * v.p) ** 2, j: (2 * v.c * v.q) ** 2 }),
      when: v => v.b > 1 && v.c > 1,
      explanation: S`$\nabla h = \langle @g, @h \rangle$ at the point. Its length is $\sqrt{@i + @j} = @x$.`,
      check: v => Math.abs(Math.hypot(v.g, v.h) - v.x) < 1e-9,
      slips: [
        [v => Math.abs(v.g) + Math.abs(v.h), 'The two partial derivatives are components of one vector. Take its length.'],
        [v => v.H - v.b * v.p * v.p - v.c * v.q * v.q, 'That is the height at the point. The question asks for the steepness.']
      ]
    },
    {
      question: S`For $f(x,y) = \ln(x^2 + y^2)$, what is $f_x(@p, @q)$?`,
      first: { p: 1, q: 2 },
      draw: r => ({ p: r.sign() * r.int(1, 6), q: r.sign() * r.int(1, 6) }),
      work: (v, w) => ({ s: v.p * v.p + v.q * v.q, g: 2 * v.p, F: w.frac(2 * v.p, v.p * v.p + v.q * v.q) }),
      accept: (v, w) => fr(v.g, v.s, w),
      explanation: S`$f_x = \frac{2x}{x^2 + y^2}$, so $f_x(@p, @q) = \frac{@g}{@s} = @F$.`,
      check: v => Math.abs((Math.log((v.p + 1e-5) ** 2 + v.q ** 2) - Math.log((v.p - 1e-5) ** 2 + v.q ** 2)) / 2e-5 - v.g / v.s) < 1e-6,
      slips: [
        [(v, w) => w.slash(1, v.s), 'Multiply by the derivative of the inside of the logarithm.'],
        [(v, w) => w.slash(2 * v.q, v.s), S`That is $f_y$. Differentiate in $x$.`]
      ]
    },
    {
      question: S`$f(x,y) = x^3 - @bx + @cy^2$ has a critical point with $x \gt 0$. What is $D = f_{xx}f_{yy} - f_{xy}^2$ there?`,
      first: { s: 2, a: 1 },
      draw: r => ({ s: r.int(1, 10), a: r.int(1, 6) }),
      work: (v, w) => ({ b: 3 * v.s * v.s, c: w.lead(v.a), m: 6 * v.s, n: 2 * v.a, x: 12 * v.s * v.a, t: v.s * v.s }),
      explanation: S`$f_x = 3x^2 - @b = 0$ and $f_y = 0$ give $x = @s$ and $y = 0$. There $f_{xx} = @m$, $f_{yy} = @n$, and $f_{xy} = 0$, so $D = @m \cdot @n = @x$.`,
      slips: [
        [v => v.m, S`That is $f_{xx}$. The discriminant also uses $f_{yy}$.`],
        [v => -v.x, 'That belongs to the critical point with negative x. The question asks for the positive one.']
      ]
    },
    {
      question: S`What is the least value of $f(x,y) = x^2 + xy + y^2 - @ax$?`,
      first: { a: 6 },
      draw: r => ({ a: 3 * r.int(1, 20) }),
      work: v => ({ i: (2 * v.a) / 3, j: -v.a / 3, x: -(v.a * v.a) / 3, k: v.a }),
      explanation: S`$f_x = 2x + y - @a = 0$ and $f_y = x + 2y = 0$ give $x = @i$ and $y = @j$. The value of $f$ there is $@x$.`,
      check: v => Math.abs(v.i * v.i + v.i * v.j + v.j * v.j - v.a * v.i - v.x) < 1e-9 && 2 * v.i + v.j === v.a && v.i + 2 * v.j === 0,
      slips: [
        [v => -v.x, 'Check the sign. The term with a minus sign is larger than the other terms at that point.'],
        [v => v.i, 'That is the x-coordinate of the lowest point. Put the point into f to get the value.']
      ]
    },
    {
      question: S`A table gives $f(@p, @q) = @a$ and $f(@s, @q) = @b$. Use these two values to estimate $f_x(@p, @q)$.`,
      first: { p: 2, q: 5, h: 0.5, a: 14, x: 6 },
      draw: r => ({ p: r.int(1, 9), q: r.int(1, 9), h: r.pick([0.1, 0.2, 0.5, 2]), a: r.int(10, 40), x: r.sign() * r.int(2, 12) }),
      work: (v, w) => ({ s: w.round(v.p + v.h, 2), b: w.round(v.a + v.x * v.h, 2), d: w.round(v.x * v.h, 2), l: P(w.round(v.a, 2)) }),
      explanation: S`The change in $f$ is $@b - @a = @d$, over a change of @h in $x$. So $f_x \approx \frac{@d}{@h} = @x$.`,
      check: v => Math.abs((v.b - v.a) / v.h - v.x) < 1e-9,
      slips: [
        [v => v.d, 'That is the change in f. Divide it by the change in x.'],
        [v => -v.x, 'Subtract the value at the first point from the value at the second point.']
      ]
    },
    {
      question: S`For $f(x,y,z) = xyz$, what is the length of the gradient at $(@a, @b, @c)$?`,
      first: { m: 0, k: 1, s: 1, t: 1, p: 0 },
      draw: r => ({ m: r.int(0, 4), k: r.int(1, 2), s: r.sign(), t: r.sign(), p: r.int(0, 5) }),
      work: v => {
        const [point, L] = [[[2, 1, 1], 3], [[3, 2, 1], 7], [[8, 2, 1], 18], [[7, 7, 4], 63], [[9, 3, 2], 33]][v.m];
        const q = turn(point, v.p).map((z, i) => v.k * (i === 0 ? v.s * z : i === 1 ? v.t * z : z));
        const g = [q[1] * q[2], q[0] * q[2], q[0] * q[1]];
        return { a: q[0], b: q[1], c: q[2], g: g.join(', '), e: g[0] ** 2, f: g[1] ** 2, h: g[2] ** 2, x: v.k * v.k * L, y: Math.abs(g[0]) + Math.abs(g[1]) + Math.abs(g[2]), z: q[0] * q[1] * q[2] };
      },
      explanation: S`$\nabla f = \langle yz, xz, xy \rangle = \langle @g \rangle$. Its length is $\sqrt{@e + @f + @h} = @x$.`,
      check: v => Math.abs(Math.hypot(v.b * v.c, v.a * v.c, v.a * v.b) - v.x) < 1e-9,
      slips: [
        [v => v.y, 'Find the length by squaring each component, adding the squares, and taking the square root.'],
        [v => v.z, 'That is the value of f at the point. Take the length of the gradient.']
      ]
    },
    {
      question: S`For $f(x,y) = y\sin(@ax)$, what is $f_x(0, @b)$?`,
      first: { a: 3, b: 4 },
      draw: r => ({ a: r.int(2, 9), b: r.sign() * r.int(2, 12) }),
      work: v => ({ x: v.a * v.b, e: P(v.b) }),
      when: v => v.a !== v.b,
      explanation: S`$f_x = @ay\cos(@ax)$. Since $\cos 0 = 1$, $f_x(0, @b) = @a \cdot @e = @x$.`,
      slips: [
        [v => v.b, 'Differentiating the sine also gives the factor from the inside.'],
        [v => 0, 'The derivative of the sine is the cosine, and the cosine of 0 is not 0.']
      ]
    },
    {
      question: S`For $f(x,y) = x^@my^@n$, what is $f_{xy}(@p, @q)$?`,
      first: { m: 3, n: 2, p: 2, q: 3 },
      draw: r => ({ m: r.int(2, 4), n: r.int(2, 3), p: r.sign() * r.int(2, 3), q: r.sign() * r.int(2, 3) }),
      work: v => ({ k: v.m * v.n, i: v.m - 1, j: v.n - 1, x: v.m * v.n * v.p ** (v.m - 1) * v.q ** (v.n - 1), e: v.p ** (v.m - 1), f: v.q ** (v.n - 1), g: P(v.p ** (v.m - 1)), h: P(v.q ** (v.n - 1)), u: v.m === 2 ? 'x' : `x^${v.m - 1}`, z: v.n === 2 ? 'y' : `y^${v.n - 1}` }),
      when: v => v.q !== v.n,
      explanation: S`$f_{xy} = @k@u@z$, which at the point is $@k \cdot @g \cdot @h = @x$.`,
      check: v => v.x === v.k * v.p ** v.i * v.q ** v.j,
      slips: [
        [v => v.m * v.p ** (v.m - 1) * v.q ** v.n, S`That is $f_x$. Differentiate that result once more, in $y$.`],
        [v => v.e * v.f, 'Each differentiation brings an exponent down as a factor. Both factors belong in the result.']
      ]
    },
    {
      question: S`A shop's cost in dollars is $C(x,y) = @F + @ax + @by$ for $x$ chairs and $y$ tables. By how much does the cost rise when the shop makes @n more tables and the same number of chairs?`,
      first: { F: 500, a: 40, b: 90, n: 3 },
      draw: r => ({ F: 100 * r.int(2, 9), a: 5 * r.int(4, 12), b: 5 * r.int(13, 30), n: r.int(2, 8) }),
      work: v => ({ x: v.n * v.b }),
      explanation: S`Each table adds $\frac{\partial C}{\partial y} = @b$ dollars, so @n more tables add $@n \cdot @b = @x$ dollars.`,
      slips: [
        [v => v.b, 'That is the cost of one table. The question asks about several more tables.'],
        [v => v.F + v.n * v.b, 'The fixed cost does not change when more tables are made, so it is not part of the rise.']
      ]
    },
    {
      question: S`$f(x,y) = x^2 @ixy + y^2 - @bx$ has one critical point. What is its $y$-coordinate?`,
      first: { a: 3, x: 3 },
      draw: r => ({ a: r.pick([-6, -4, -3, -1, 1, 3, 4, 6]), x: r.sign() * r.int(1, 8) }),
      work: (v, w) => ({ b: (v.x * (v.a * v.a - 4)) / v.a, i: v.a === 1 ? '+ ' : v.a === -1 ? '- ' : w.plus(v.a), j: v.a === 1 ? 'x' : v.a === -1 ? '-x' : `${v.a}x`, m: (-2 * v.x) / v.a }),
      when: v => Number.isInteger(v.b) && v.b > 0 && v.b <= 90 && Number.isInteger(v.m),
      explanation: S`$f_x = 2x @iy - @b = 0$ and $f_y = @j + 2y = 0$. Solving both gives $x = @m$ and $y = @x$.`,
      check: v => Math.abs(2 * v.m + v.a * v.x - v.b) < 1e-9 && Math.abs(v.a * v.m + 2 * v.x) < 1e-9,
      slips: [
        [v => v.m, S`That is the $x$-coordinate. Put it back to find $y$.`],
        [v => -v.x, 'Check your signs. Put the point into both partial derivatives.']
      ]
    },
    {
      question: S`At a point the gradient of $f$ is $\langle @a, @b \rangle$. What is the rate of change of $f$ there in the negative $y$ direction?`,
      first: { a: 7, b: -3 },
      draw: r => ({ a: r.sign() * r.int(2, 12), b: r.sign() * r.int(2, 12) }),
      work: v => ({ x: -v.b, e: P(v.b) }),
      when: v => Math.abs(v.a) !== Math.abs(v.b),
      explanation: S`The direction is $\langle 0, -1 \rangle$. The dot product with the gradient is $(-1) \cdot @e = @x$.`,
      slips: [
        [v => v.b, 'That is the rate in the positive y direction. Going the other way changes the sign.'],
        [v => -v.a, 'That is the rate along the x axis. The direction here is along y.']
      ]
    },
    {
      question: S`A can has radius @r cm and height @h cm. The radius grows by @a cm and the height shrinks by @b cm. Use the total differential of $V = \pi r^2 h$ to estimate the change in volume in cm³, to 1 decimal. A decrease is negative.`,
      first: { r: 5, h: 12, a: 0.2, b: 0.3 },
      draw: r => ({ r: r.int(3, 9), h: r.int(8, 20), a: r.int(1, 3) / 10, b: r.int(1, 4) / 10 }),
      work: (v, w) => { const i = w.round(2 * v.r * v.h * v.a, 3), j = w.round(v.r * v.r * v.b, 3), k = w.round(i - j, 3); return { i, j, k, x: w.round(Math.PI * k, 1) }; },
      when: v => Math.abs(v.k) >= 1,
      explanation: S`$dV = 2\pi rh\,dr + \pi r^2\,dh$ with $dh = -@b$. This gives $\pi(@i - @j) \approx @x$ cm³.`,
      check: v => Math.abs(Math.PI * (2 * v.r * v.h * v.a - v.r * v.r * v.b) - v.x) <= 0.0501,
      slips: [
        [(v, w) => w.round(Math.PI * (v.i + v.j), 1), 'The height shrinks, so its change is negative.'],
        [(v, w) => w.round(Math.PI * ((v.r + v.a) ** 2 * (v.h - v.b) - v.r * v.r * v.h), 1), 'That is the exact change. The question asks for the estimate from the two partial derivatives.']
      ]
    },
    {
      question: S`For $f(x,y) = (x @a)(y @b)$, what is $f_x(@p, @q)$?`,
      first: { m: 3, n: -2, p: 4, q: 7 },
      draw: r => ({ m: r.sign() * r.int(1, 9), n: r.sign() * r.int(1, 9), p: r.int(1, 9), q: r.int(1, 9) }),
      work: (v, w) => ({ a: w.plus(v.m), b: w.plus(v.n), x: v.q + v.n }),
      when: v => v.x !== 0 && v.p + v.m !== v.x && v.p + v.m !== 0,
      explanation: S`$f_x = y @b$, so at the point $f_x = @q @b = @x$.`,
      slips: [
        [v => v.p + v.m, S`That is $f_y$. When you differentiate in $x$, the factor with $y$ stays.`],
        [v => (v.p + v.m) * (v.q + v.n), 'That is the value of f at the point. Differentiate in x first.']
      ]
    },
    {
      question: S`At a point the gradient of $f$ is $\langle @p, @q \rangle$. The value of $f$ does not change to first order in the direction $\langle 1, m \rangle$. What is $m$?`,
      first: { p: 3, q: 4 },
      draw: r => ({ p: r.sign() * r.int(2, 12), q: r.sign() * r.int(2, 12) }),
      work: (v, w) => ({ F: w.frac(-v.p, v.q), e: P(v.q) }),
      when: v => Math.abs(v.p) !== Math.abs(v.q),
      accept: (v, w) => fr(-v.p, v.q, w),
      explanation: S`The rate is zero when the dot product is zero: $@p + @e m = 0$. So $m = @F$.`,
      check: v => Math.abs(v.p + v.q * (-v.p / v.q)) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.p, v.q), 'Check the sign. The two terms of the dot product must cancel.'],
        [(v, w) => w.slash(v.q, v.p), S`That is the slope of the gradient direction. You need a direction perpendicular to it.`]
      ]
    },
    {
      question: S`For $f(x,y) = x^@n + @ay$, what is $f_x(@p, @q)$?`,
      first: { n: 3, a: 5, p: 2, q: 4 },
      draw: r => ({ n: r.int(2, 4), a: r.int(2, 9), p: r.sign() * r.int(2, 6), q: r.int(1, 9) }),
      work: v => ({ x: v.n * v.p ** (v.n - 1), m: v.n - 1, e: P(v.p), g: v.n === 2 ? '' : `^{${v.n - 1}}`, h: v.n === 2 ? 'x' : `x^${v.n - 1}` }),
      explanation: S`$f_x = @n@h$, so $f_x(@p, @q) = @n \cdot @e@g = @x$.`,
      check: v => v.x === v.n * v.p ** v.m,
      slips: [
        [v => v.p ** v.n + v.a * v.q, 'That is the value of f at the point. Differentiate in x first.'],
        [v => v.x + v.a, 'The term with y has no x in it, so its derivative in x is 0.']
      ]
    },
    {
      question: S`The tangent plane to $z = x^2 + y^2$ at $(@a, @b)$ meets the $z$-axis at which value of $z$?`,
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.sign() * r.int(1, 8), b: r.sign() * r.int(1, 8) }),
      work: (v, w) => ({ h: v.a * v.a + v.b * v.b, g: w.plus(2 * v.a), k: w.plus(2 * v.b), i: 2 * v.a, j: 2 * v.b, x: -(v.a * v.a + v.b * v.b), e: P(v.a), f: P(v.b) }),
      explanation: S`The plane is $z = @h @g(x - @e) @k(y - @f)$. On the $z$-axis both $x$ and $y$ are zero, and the plane has the height $@x$ there.`,
      check: v => v.h + v.i * (0 - v.a) + v.j * (0 - v.b) === v.x,
      slips: [
        [v => v.h, 'That is the height of the point of tangency. Follow the plane to where x and y are zero.'],
        [v => -2 * v.h, 'The plane starts at the height of the point. Add that height to the changes.']
      ]
    },
    {
      question: S`A workshop's output is $P(x,y) = @kxy^2$ units. At $x = @a$ and $y = @b$, use the partial derivative to estimate the extra output from one more unit of $x$.`,
      first: { k: 3, a: 5, b: 4 },
      draw: r => ({ k: r.int(2, 6), a: r.int(3, 12), b: r.int(3, 9) }),
      work: v => ({ x: v.k * v.b * v.b }),
      when: v => v.a * 2 !== v.b,
      explanation: S`$P_x = @ky^2$, so the estimate is $@k \cdot @b^2 = @x$ units.`,
      slips: [
        [v => 2 * v.k * v.a * v.b, 'That is the effect of one more unit of y. Differentiate in x.'],
        [v => v.k * v.a * v.b * v.b, 'That is the whole output. Only the change from one more unit is asked.']
      ]
    },
    {
      question: S`$u(x,t) = e^{-kt}\sin(@ax)$ solves $u_t = u_{xx}$. What is $k$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 20) }),
      work: v => ({ x: v.a * v.a }),
      explanation: S`$u_t = -ku$ and $u_{xx} = -@xu$. Equal sides need $k = @a^2 = @x$.`,
      slips: [
        [v => v.a, 'Differentiating the sine twice brings out the inner factor twice.'],
        [v => -v.x, 'Both sides carry a minus sign. Compare them again.']
      ]
    },
    {
      question: S`For $f(x,y) = x^@my^@n$, what is $f_{yy}(@p, @q)$?`,
      first: { m: 2, n: 4, p: 3, q: 2 },
      draw: r => ({ m: r.int(2, 3), n: r.int(3, 4), p: r.sign() * r.int(2, 4), q: r.sign() * r.int(2, 3) }),
      work: v => ({ k: v.n * (v.n - 1), e: v.p ** v.m, f: v.q ** (v.n - 2), x: v.n * (v.n - 1) * v.p ** v.m * v.q ** (v.n - 2), g: P(v.p ** v.m), h: P(v.q ** (v.n - 2)), u: v.n === 3 ? 'y' : 'y^2' }),
      explanation: S`$f_{yy} = @kx^@m@u$, which at the point is $@k \cdot @g \cdot @h = @x$.`,
      check: v => v.x === v.k * v.p ** v.m * v.q ** (v.n - 2),
      slips: [
        [v => v.n * v.p ** v.m * v.q ** (v.n - 1), S`That is $f_y$. Differentiate in $y$ once more.`],
        [v => v.m * (v.m - 1) * v.p ** (v.m - 2) * v.q ** v.n, S`That is $f_{xx}$. Differentiate in $y$ instead.`]
      ]
    },
    {
      question: S`$f(x,y) = xy(@a - x - y)$ has a critical point with $x$ and $y$ positive. What is its $x$-coordinate?`,
      first: { a: 12 },
      draw: r => ({ a: r.int(2, 60) }),
      work: (v, w) => ({ F: w.frac(v.a, 3) }),
      accept: (v, w) => [w.slash(v.a, 3)],
      explanation: S`With $x, y \gt 0$ the two equations are $@a - 2x - y = 0$ and $@a - x - 2y = 0$. They give $x = y = @F$.`,
      check: v => Math.abs(v.a - 3 * (v.a / 3)) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.a, 2), 'That solves one equation with y set to zero. Both coordinates must be positive.'],
        [v => v.a, 'At that point y is zero. Both coordinates must be positive.']
      ]
    },
    {
      question: S`Two resistors in parallel have combined resistance $R = \frac{R_1 R_2}{R_1 + R_2}$. You measure $R_1 = @r \pm @a$ and $R_2 = @s \pm @b$, in ohms. Use the total differential to estimate the largest error in $R$, in ohms.`,
      first: { r: 30, i: 3, j: 6 },
      draw: r => ({ r: r.pick([10, 20, 30, 40, 50, 60, 100]), i: r.int(1, 9), j: r.int(1, 18) }),
      work: (v, w) => ({ s: 2 * v.r, a: v.i / 10, b: v.j / 10, x: w.round((4 * v.i + v.j) / 90, 4), m: (v.r * v.r * 4), n: (v.r * v.r), o: (9 * v.r * v.r) }),
      when: v => (4 * v.i + v.j) % 9 === 0,
      hint: S`<p>$|dR| \le |R_{R_1}|\,|dR_1| + |R_{R_2}|\,|dR_2|$, with $R_{R_1} = \frac{R_2^2}{(R_1 + R_2)^2}$.</p>`,
      explanation: S`The partial derivative in $R_1$ is $\frac{R_2^2}{(R_1 + R_2)^2} = \frac{@m}{@o} = \frac{4}{9}$. The one in $R_2$ is $\frac{R_1^2}{(R_1 + R_2)^2} = \frac{@n}{@o} = \frac{1}{9}$. The bound is $\frac{4}{9} \cdot @a + \frac{1}{9} \cdot @b = @x$ ohms.`,
      check: v => Math.abs((4 * v.a + v.b) / 9 - v.x) < 1e-9,
      slips: [
        [(v, w) => w.round(v.a + v.b, 3), 'Weight each resistance error by the magnitude of its partial derivative before adding.'],
        [(v, w) => w.round((v.a + 4 * v.b) / 9, 4), 'The partial derivative in one resistance has the other resistance squared on top.']
      ]
    }
  ];

  numbers['calculus3::multivariable-chain-rule'] = [
    {
      question: S`$z=x^2+y^2$, $x=@at$, $y=@bt$. Find $dz/dt$ at $t=@c$.`,
      first: { a: 3, b: 4, c: 1 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), c: r.int(1, 5) }),
      work: v => { const s = v.a * v.a + v.b * v.b; return { s, x: 2 * s * v.c }; },
      when: v => v.c !== 2,
      explanation: S`Along the path $z = @st^2$, so $dz/dt = 2 \cdot @s \cdot t$. At $t = @c$ this is $2 \cdot @s \cdot @c = @x$.`,
      check: v => v.x === 2 * (v.a * v.a + v.b * v.b) * v.c,
      slips: [
        [v => v.s * v.c * v.c, S`That is the value of $z$. The question asks how fast $z$ changes.`],
        [v => 2 * v.c * (v.a + v.b), S`Each partial derivative of $z$ must be multiplied by the rate of its own variable.`]
      ]
    },
    {
      question: S`Find $dy/dx$ at $(@p,@q)$ for $x^2+@ay^2=@c$. Give a decimal to 3 places.`,
      first: { p: 2, q: 1, a: 3 },
      draw: r => ({ p: r.int(1, 7), q: r.int(1, 5), a: r.int(2, 7) }),
      work: (v, w) => ({ c: v.p * v.p + v.a * v.q * v.q, m: 2 * v.p, n: 2 * v.a * v.q, x: w.round(-v.p / (v.a * v.q), 3) }),
      explanation: S`$F_x = 2x = @m$ and $F_y = 2 \cdot @ay = @n$ at the point. So $dy/dx = -\frac{@m}{@n} \approx @x$.`,
      check: v => Math.abs(v.x + v.p / (v.a * v.q)) < 6e-4,
      slips: [
        [v => -v.x, S`Check the sign. The slope is $-F_x$ divided by $F_y$.`],
        [(v, w) => w.round(-v.p / v.q, 3), S`The number in front of $y^2$ belongs in $F_y$.`]
      ]
    },
    {
      question: S`You press down on a cylinder of clay. Its volume stays constant. When $r=@r$ cm and $h=@h$ cm, the radius grows at $@k$ cm/s. Find $h'$ in cm/s, to 3 decimals.`,
      first: { r: 3, h: 10, k: 0.1 },
      draw: r => ({ r: r.int(2, 9), h: r.int(4, 30), k: r.int(1, 5) / 10 }),
      work: (v, w) => ({ x: w.round((-2 * v.h * v.k) / v.r, 3) }),
      when: v => v.h !== v.r,
      explanation: S`$0 = V' = 2\pi rh\,r' + \pi r^2h'$, so $h' = -\frac{2h\,r'}{r}$, which is $-\frac{2 \cdot @h \cdot @k}{@r} \approx @x$. The height shrinks.`,
      check: v => Math.abs(v.x + (2 * v.h * v.k) / v.r) < 6e-4,
      slips: [
        [v => -v.x, 'The volume stays the same while the radius grows, so the height has to shrink.'],
        [(v, w) => w.round((-v.h * v.k) / v.r, 3), 'The radius is squared in the volume. Its derivative brings down a factor of 2.']
      ]
    },
    {
      question: S`Find the directional derivative of $f=x^2y$ at $(@p,@q)$ toward the point $(@s,@t)$. Give a decimal to 1 place.`,
      first: { p: 1, q: 2, i: 0, k: 1, m: 1, n: 1 },
      draw: r => ({ p: r.sign() * r.int(1, 4), q: r.sign() * r.int(1, 5), i: r.int(0, 3), k: r.int(1, 2), m: r.sign(), n: r.sign() }),
      work: (v, w) => { const t = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]][v.i]; const dx = v.m * t[0] * v.k, dy = v.n * t[1] * v.k, L = t[2] * v.k, g = 2 * v.p * v.q, h = v.p * v.p, N = g * dx + h * dy; return { s: v.p + dx, t: v.q + dy, dx, dy, L, g, h, N, u: w.round(dx / L, 2), w: w.round(dy / L, 2), e: P(w.round(dx / L, 2)), f: P(w.round(dy / L, 2)), y: P(g), x: w.round(N / L, 1) }; },
      when: v => v.N !== 0,
      explanation: S`$\nabla f = \langle @g, @h \rangle$ and the unit vector is $\langle @u, @w \rangle$. The value is $@y \cdot @e + @h \cdot @f = @x$.`,
      check: v => Math.abs((2 * v.p * v.q * v.dx + v.p * v.p * v.dy) / Math.hypot(v.dx, v.dy) - v.x) < 1e-6,
      slips: [
        [v => v.N, 'The direction must have length 1. Divide by the distance to the target point.'],
        [(v, w) => w.round(Math.hypot(v.g, v.h), 1), 'That is the length of the gradient, the largest rate at the point. Use the unit vector toward the target.']
      ]
    },
    {
      question: S`A rectangle's length is $@l$ m and grows at $@a$ m/s. Its width is $@w$ m and shrinks at $@b$ m/s. How fast is the area changing in square meters per second?`,
      first: { l: 8, a: 2, w: 5, b: 1 },
      draw: r => ({ l: r.int(4, 20), a: r.int(1, 6), w: r.int(2, 15), b: r.int(1, 4) }),
      work: v => ({ x: v.w * v.a - v.l * v.b }),
      when: v => v.x !== 0 && v.l > v.w,
      explanation: S`$A' = L'W + LW'$. The width shrinks, so $A' = @a \cdot @w - @l \cdot @b = @x$ square meters per second.`,
      check: v => v.x === v.a * v.w - v.l * v.b,
      slips: [
        [v => v.w * v.a + v.l * v.b, 'A shrinking width has a negative rate.'],
        [v => -v.a * v.b, 'By the product rule, multiply each side length by the rate of change of the other side and add.']
      ]
    },
    {
      question: S`$z=e^{x}y$ with $x=st$ and $y=s+@kt$. Find $\partial z/\partial t$ at $(s,t)=(@c,0)$.`,
      first: { a: 1, c: 2 },
      draw: r => ({ a: r.int(1, 8), c: r.int(2, 9) }),
      work: (v, w) => ({ k: w.lead(v.a), q: v.c * v.c, x: v.c * v.c + v.a }),
      when: v => v.a !== v.c,
      explanation: S`At the point $x = 0$ and $y = @c$. So $z_t = e^{x}y \cdot s + e^{x} \cdot @a$, which is $@c \cdot @c + @a = @x$.`,
      check: v => Math.abs((Math.exp(v.c * 1e-5) * (v.c + v.a * 1e-5) - Math.exp(-v.c * 1e-5) * (v.c - v.a * 1e-5)) / 2e-5 - v.x) < 1e-3,
      slips: [
        [v => v.q, S`You followed only the route through $x$. $y$ also depends on $t$.`],
        [v => v.a, S`You followed only the route through $y$. $x$ also depends on $t$.`]
      ]
    },
    {
      question: S`A table gives at $P=(@a,@b)$: $f_x=@c$, $f_y=@d$. A path has $x(1)=@a$, $y(1)=@b$, $x'(1)=@e$, $y'(1)=@g$. Find $\frac{d}{dt}f$ at $t=1$.`,
      first: { a: 2, b: 5, c: 3, d: -2, e: 4, g: 1 },
      draw: r => ({ a: r.int(1, 8), b: r.int(1, 8), c: r.sign() * r.int(2, 9), d: r.sign() * r.int(2, 9), e: r.int(2, 9), g: r.sign() * r.int(1, 6) }),
      work: v => ({ h: P(v.c), i: P(v.d), j: P(v.g), x: v.c * v.e + v.d * v.g }),
      when: v => v.x !== 0 && v.c * v.g + v.d * v.e !== v.x && v.c * v.a + v.d * v.b !== v.x,
      explanation: S`Multiply each partial derivative by the rate of its variable: $@h \cdot @e + @i \cdot @j = @x$.`,
      slips: [
        [v => v.c * v.g + v.d * v.e, S`Match each partial derivative with the rate of the same variable.`],
        [v => v.c * v.a + v.d * v.b, 'You used the coordinates of the point. The rates of the path are the factors.']
      ]
    },
    {
      question: S`Gas obeys $PV=@kT$ (in consistent units). At $T=@t$ and $V=@V$, $T$ rises at $@a$ per second and $V$ rises at $@b$ per second. Find $dP/dt$.`,
      first: { k: 8, t: 300, V: 2, a: 3, b: 0.01 },
      draw: r => ({ k: r.pick([2, 4, 5, 8]), t: 100 * r.int(2, 6), V: r.pick([2, 4, 5]), a: r.int(2, 9), b: r.int(1, 4) / 100 }),
      work: (v, w) => ({ g: w.round(v.k / v.V, 4), h: w.round((v.k * v.t) / (v.V * v.V), 4), x: w.round((v.k / v.V) * v.a - ((v.k * v.t) / (v.V * v.V)) * v.b, 4), n: w.round(-(v.k * v.t) / (v.V * v.V), 4) }),
      when: v => v.x !== 0,
      explanation: S`$P_T = \frac{@k}{V} = @g$ and $P_V = -\frac{@kT}{V^2} = @n$. So $dP/dt = @g \cdot @a - @h \cdot @b = @x$.`,
      check: v => Math.abs((v.k * (v.t + v.a * 1e-4)) / (v.V + v.b * 1e-4) / 2e-4 - (v.k * (v.t - v.a * 1e-4)) / (v.V - v.b * 1e-4) / 2e-4 - v.x) < 1e-3,
      slips: [
        [(v, w) => w.round(v.g * v.a, 4), 'The volume changes too. Add the term with the rate of the volume.'],
        [(v, w) => w.round(v.g * v.a + v.h * v.b, 4), 'The pressure falls when the volume grows, so that term is negative.']
      ]
    },
    {
      question: S`Find $\partial z/\partial x$ at $(@p,@q,@s)$ for the surface $x^3+y^3+z^3+@kxyz=@c$, where $z$ depends on $x$ and $y$.`,
      first: { p: 1, q: 1, s: 1, a: 1 },
      draw: r => ({ p: r.sign() * r.int(1, 2), q: r.sign() * r.int(1, 2), s: r.int(1, 2), a: r.int(1, 4) }),
      work: (v, w) => { const m = 3 * v.p * v.p + v.a * v.q * v.s, n = 3 * v.s * v.s + v.a * v.p * v.q; return { k: w.lead(v.a), c: v.p ** 3 + v.q ** 3 + v.s ** 3 + v.a * v.p * v.q * v.s, m, n, F: n ? w.frac(-m, n) : '0' }; },
      when: v => v.n !== 0 && v.m !== 0 && v.c > 0,
      accept: (v, w) => fr(-v.m, v.n, w),
      explanation: S`$F_x = 3x^2 + @kyz$ and $F_z = 3z^2 + @kxy$. At the point they are $@m$ and $@n$, so $\partial z/\partial x = -F_x/F_z = @F$.`,
      check: v => Math.abs(-(3 * v.p * v.p + v.a * v.q * v.s) / (3 * v.s * v.s + v.a * v.p * v.q) + v.m / v.n) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.m, v.n), 'Check the sign. The derivative of z is the negative quotient of the two partial derivatives.'],
        [(v, w) => w.slash(-v.n, v.m), 'The quotient is upside down. The partial derivative in z belongs in the denominator.']
      ]
    },
    {
      question: S`For $f=x^2+@by^2$ at $(@p,@q)$, find the smallest directional derivative, to 2 decimals.`,
      first: { b: 4, p: 2, q: 1 },
      draw: r => ({ b: r.int(2, 9), p: r.sign() * r.int(1, 6), q: r.sign() * r.int(1, 4) }),
      work: (v, w) => { const g = 2 * v.p, h = 2 * v.b * v.q, s = g * g + h * h; return { g, h, s, x: w.round(-Math.sqrt(s), 2) }; },
      explanation: S`$\nabla f = \langle @g, @h \rangle$, so the smallest value is the negative of its length: $-\sqrt{@s} \approx @x$.`,
      check: v => Math.abs(v.x + Math.hypot(2 * v.p, 2 * v.b * v.q)) < 0.0051,
      slips: [
        [v => -v.x, 'That is the largest rate, along the gradient. The smallest one points the opposite way.'],
        [v => -(Math.abs(v.g) + Math.abs(v.h)), 'The length of the gradient needs the squares of its components under a square root.']
      ]
    },
    {
      question: S`At a point of the plane, $f_x = @a$ and $f_y = @b$. In polar coordinates $x = r\cos\theta$ and $y = r\sin\theta$, and at this point $\cos\theta = @c$ and $\sin\theta = @s$. What is $\frac{\partial f}{\partial r}$ there?`,
      first: { a: 3, b: 7, i: 0 },
      draw: r => ({ a: r.sign() * r.int(2, 9), b: r.int(2, 9), i: r.int(0, 5) }),
      work: (v, w) => { const [c, s] = [[0.6, 0.8], [0.8, 0.6], [-0.6, 0.8], [0.8, -0.6], [0.28, 0.96], [0.96, 0.28]][v.i]; return { c, s, e: P(c), g: P(s), x: w.round(v.a * c + v.b * s, 4) }; },
      when: v => v.x !== 0 && v.a !== v.b,
      explanation: S`The chain rule gives $\frac{\partial f}{\partial r} = f_x\frac{\partial x}{\partial r} + f_y\frac{\partial y}{\partial r} = f_x\cos\theta + f_y\sin\theta$. This is $@a \cdot @e + @b \cdot @g = @x$.`,
      slips: [
        [(v, w) => w.round(v.a * v.s + v.b * v.c, 4), S`Pair $f_x$ with the change of $x$, which is $\cos\theta$.`],
        [v => v.a + v.b, S`Each partial derivative has a factor of its own, $\cos\theta$ or $\sin\theta$.`]
      ]
    }
  ];

  numbers['calculus3::multiple-integrals'] = [
    {
      question: S`$\int_0^@a \int_0^@b @c\,dy\,dx =$?`,
      first: { a: 1, b: 1, c: 1 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 8), c: r.int(2, 9) }),
      work: v => ({ x: v.a * v.b * v.c }),
      explanation: S`The integrand is constant, so the value is the constant times the area: $@c \cdot @a \cdot @b = @x$.`,
      slips: [
        [v => v.a * v.b, 'That is the area of the region. Multiply it by the constant under the integral.'],
        [v => v.c * (v.a + v.b), 'The area of a rectangle is the product of its sides, not their sum.']
      ]
    },
    {
      question: S`$\int_0^@a \int_0^@b xy\,dy\,dx =$?`,
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 8) }),
      work: (v, w) => ({ p: v.a * v.a, q: v.b * v.b, F: w.frac(v.a * v.a * v.b * v.b, 4), G: w.frac(v.b * v.b, 2), H: w.frac(v.a * v.a, 2) }),
      accept: (v, w) => fr(v.p * v.q, 4, w),
      explanation: S`The integrand splits, so the value is $\int_0^@a x\,dx \cdot \int_0^@b y\,dy$, which is $@H \cdot @G = @F$.`,
      check: v => Math.abs((v.a * v.a / 2) * (v.b * v.b / 2) - v.p * v.q / 4) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.a * v.b * v.b, 2), S`You integrated in $y$ only. Integrate the result in $x$ as well.`],
        [v => v.a * v.a * v.b * v.b, 'Each integral of a first power carries a factor of one half.']
      ]
    },
    {
      question: S`Area of a disk of radius @a using polar: $\int_0^{2\pi} \int_0^@a r\,dr\,d\theta =$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(3, 9) }),
      work: v => ({ s: v.a * v.a, h: v.a * v.a / 2 }),
      accept: (v, w) => PI(v.s, 1, w),
      explanation: S`$\int_0^@a r\,dr = @h$. The angle contributes $2\pi$, so the area is $2\pi \cdot @h$, which is $\pi \cdot @a^2$.`,
      check: v => Math.abs(2 * Math.PI * v.h - Math.PI * v.s) < 1e-9,
      slips: [
        [v => `${2 * v.a}pi`, 'That is the length of the circle. The area comes from integrating r first.'],
        [v => `${v.a * v.a / 2}pi`, 'The angle runs over a whole turn, which contributes two times pi.']
      ]
    },
    {
      question: S`Find the volume given in spherical coordinates by $0 \le \rho \le @a$, $0 \le \phi \le \pi/3$, and all $\theta$. Answer as a multiple of $\pi$.`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 18) }),
      work: (v, w) => ({ t: v.a ** 3, F: w.frac(v.a ** 3, 3) }),
      accept: (v, w) => PI(v.t, 3, w),
      explanation: S`The integral is $2\pi \cdot \int_0^{\pi/3}\sin\phi\,d\phi \cdot \int_0^{@a} \rho^2\,d\rho$. The angle integral is one half, so the volume is $\pi \cdot \frac{@a^3}{3}$.`,
      check: v => Math.abs(2 * Math.PI * (1 - Math.cos(Math.PI / 3)) * v.a ** 3 / 3 - Math.PI * v.t / 3) < 1e-6,
      slips: [
        [(v, w) => PI(4 * v.t, 3, w)[0], 'That is the whole ball. The angle from the vertical axis stops early here.'],
        [(v, w) => PI(v.t, 6, w)[0], 'The angle around the axis goes through a full turn, which gives two times pi.']
      ]
    },
    {
      question: S`What is the average distance from the center over all points of a solid ball of radius @a?`,
      first: { a: 8 },
      draw: r => ({ a: r.int(2, 30) }),
      work: (v, w) => ({ F: w.frac(3 * v.a, 4) }),
      accept: (v, w) => fr(3 * v.a, 4, w),
      when: v => v.a !== 4,
      explanation: S`In spherical coordinates the integral of the distance is $4\pi\int_0^{@a} \rho \cdot \rho^2\,d\rho = \pi \cdot @a^4$. The volume is $\frac{4}{3}\pi \cdot @a^3$. The quotient is $\frac{3}{4} \cdot @a = @F$.`,
      check: v => { let s = 0; for (let i = 0; i < 1000; i++) { const p = (i + 0.5) * v.a / 1000; s += p ** 3 * v.a / 1000; } return Math.abs(s / (v.a ** 3 / 3) - 0.75 * v.a) < 1e-3; },
      slips: [
        [(v, w) => w.slash(v.a, 2), 'More of the volume lies far from the center. Weight each distance with the volume at that distance.'],
        [(v, w) => w.slash(2 * v.a, 3), 'That is the average for a flat disk. A ball has the volume element with the square of the distance.']
      ]
    },
    {
      question: S`$\int_0^@a \int_0^@b x\,dy\,dx =$?`,
      first: { a: 4, b: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }),
      work: (v, w) => ({ F: w.frac(v.a * v.a * v.b, 2) }),
      accept: (v, w) => fr(v.a * v.a * v.b, 2, w),
      explanation: S`The inner integral is $@bx$. Then $\int_0^@a @bx\,dx = @F$.`,
      check: v => Math.abs(v.b * v.a * v.a / 2 - v.a * v.a * v.b / 2) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.a * v.b * v.b, 2), S`You integrated $x$ in the wrong variable. The inner integral is in $y$.`],
        [v => v.a * v.a * v.b, 'The integral of a first power carries a factor of one half.']
      ]
    },
    {
      question: S`Integrate $x^@my^@n$ over the unit square $[0,1] \times [0,1]$. Give a fraction.`,
      first: { m: 2, n: 3 },
      draw: r => ({ m: r.int(2, 9), n: r.int(2, 9) }),
      work: v => ({ i: v.m + 1, j: v.n + 1, d: (v.m + 1) * (v.n + 1) }),
      accept: (v, w) => fr(1, v.d, w),
      explanation: S`The integral splits into one integral in $x$ and one in $y$, so it is $\frac{1}{@i} \cdot \frac{1}{@j} = \frac{1}{@d}$.`,
      check: v => Math.abs(1 / v.d - 1 / ((v.m + 1) * (v.n + 1))) < 1e-12,
      slips: [
        [(v, w) => w.slash(1, v.m * v.n), 'Integrating a power raises the exponent by one before you divide.'],
        [(v, w) => w.slash(v.i + v.j, v.d), 'Multiply the values of the two separate integrals.']
      ]
    },
    {
      question: S`Use a double integral to find the area between $y = x^2$ and $y = @ax$. Give a fraction or a whole number.`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ t: v.a ** 3, F: w.frac(v.a ** 3, 6) }),
      accept: (v, w) => fr(v.t, 6, w),
      hint: S`<p>Find where the curves meet, then integrate the height 1 between them.</p>`,
      explanation: S`The curves meet at $x = 0$ and $x = @a$. The area is $\int_0^{@a} (@ax - x^2)\,dx = @F$.`,
      check: v => Math.abs(v.a * v.a * v.a / 2 - v.a ** 3 / 3 - v.t / 6) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.t, 2), 'That is the area under the line alone. Subtract the area under the parabola.'],
        [(v, w) => w.slash(v.t, 3), 'That is the area under the parabola alone. The region lies between the line and the parabola.']
      ]
    },
    {
      question: S`$\int_0^@a \int_0^@b y\,dy\,dx =$?`,
      first: { a: 2, b: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }),
      work: (v, w) => ({ h: w.frac(v.b * v.b, 2), F: w.frac(v.a * v.b * v.b, 2) }),
      when: v => v.a !== v.b,
      accept: (v, w) => fr(v.a * v.b * v.b, 2, w),
      explanation: S`The inner integral is $@h$. It does not depend on $x$, so the value is $@a \cdot @h = @F$.`,
      check: v => Math.abs(v.a * v.b * v.b / 2 - v.a * (v.b * v.b / 2)) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.a * v.a * v.b, 2), S`You integrated in the wrong variable. The integrand is $y$ and the inner integral is in $y$.`],
        [v => v.a * v.b * v.b, 'The integral of a first power carries a factor of one half.']
      ]
    },
    {
      question: S`Integrate $xy$ over the quarter disk $x^2 + y^2 \le @s$ with $x \ge 0$ and $y \ge 0$.`,
      first: { a: 2, s: 4 },
      draw: r => ({ a: r.int(2, 12) }),
      work: (v, w) => ({ s: v.a * v.a, t: v.a ** 4, F: w.frac(v.a ** 4, 8) }),
      accept: (v, w) => fr(v.t, 8, w),
      explanation: S`In polar coordinates the integral is $\int_0^{\pi/2}\cos\theta\sin\theta\,d\theta \cdot \int_0^{@a} r^3\,dr$. The angle integral is one half, so the value is $\frac{@a^4}{8} = @F$.`,
      check: v => Math.abs(0.5 * v.a ** 4 / 4 - v.t / 8) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.a ** 3, 6), 'The area element in polar coordinates has an extra factor of r.'],
        [(v, w) => w.slash(v.t, 4), 'The integral in the angle is not 1. Work it out for the quarter turn.']
      ]
    },
    {
      question: S`Find the volume between the surfaces $z = x^2 + y^2$ and $z = @b - x^2 - y^2$. Answer as a multiple of $\pi$.`,
      first: { a: 2, b: 8 },
      draw: r => ({ a: r.int(2, 9) }),
      work: v => ({ b: 2 * v.a * v.a, s: v.a * v.a, t: v.a ** 4 }),
      accept: (v, w) => PI(v.t, 1, w),
      explanation: S`They meet where $r^2 = @s$. The volume is $2\pi\int_0^@a (@b - 2r^2)\,r\,dr$, which is $\pi \cdot @t$.`,
      check: v => Math.abs(2 * Math.PI * (v.b * v.a * v.a / 2 - v.a ** 4 / 2) - Math.PI * v.t) < 1e-6,
      slips: [
        [(v, w) => PI(3 * v.t, 2, w)[0], 'You used the upper surface alone. Subtract the lower surface from it.'],
        [(v, w) => PI(v.t, 2, w)[0], 'The integral runs over the whole turn of the angle, which gives two times pi.']
      ]
    },
    {
      question: S`A field is the rectangle $0 \le x \le @a$, $0 \le y \le @b$, in km. Rain leaves a depth of $@c + @kx$ millimeters. What is the average depth over the field, in millimeters?`,
      first: { a: 4, b: 3, c: 10, k: 2 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 7), c: r.int(5, 25), k: r.int(2, 5) }),
      work: (v, w) => ({ h: v.k * v.a, x: w.round(v.c + v.k * v.a / 2, 2), m: w.round(v.k * v.a / 2, 2) }),
      explanation: S`The depth does not depend on $y$, and the average of $x$ is half of @a. So the average is $@c + @m = @x$ millimeters.`,
      check: v => Math.abs((v.c * v.a * v.b + v.k * v.a * v.a * v.b / 2) / (v.a * v.b) - v.x) < 1e-9,
      slips: [
        [v => v.c + v.h, 'That is the depth at the far edge. The average lies between the depths at both edges.'],
        [v => v.x * v.a * v.b, 'That is the whole integral. Divide it by the area of the field.']
      ]
    },
    {
      question: S`Integrate $y$ over the region $0 \le x \le @a$, $0 \le y \le @kx$.`,
      first: { a: 3, k: 2 },
      draw: r => ({ a: r.int(2, 8), k: r.int(2, 5) }),
      work: (v, w) => ({ s: v.k * v.k, F: w.frac(v.k * v.k * v.a ** 3, 6), G: w.frac(v.k * v.k, 2) }),
      accept: (v, w) => fr(v.s * v.a ** 3, 6, w),
      explanation: S`The inner integral is $@Gx^2$. Then $\int_0^@a @Gx^2\,dx = @F$.`,
      check: v => Math.abs(v.s / 2 * v.a ** 3 / 3 - v.s * v.a ** 3 / 6) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.k * v.a * v.a, 2), 'That is the area of the region. The integrand y has to be integrated too.'],
        [(v, w) => w.slash(v.s * v.a ** 3, 2), 'The second integration raises the power of x and divides by the new exponent.']
      ]
    },
    {
      question: S`A random point has a constant density on the rectangle $0 \le x \le @a$, $0 \le y \le @b$, and density 0 elsewhere. What is the value of the density on the rectangle?`,
      first: { a: 4, b: 5 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: v => ({ d: v.a * v.b }),
      accept: (v, w) => fr(1, v.d, w),
      hint: S`<p>The integral of the density over the region must equal 1.</p>`,
      explanation: S`The integral of the constant $c$ over the rectangle is $c \cdot @d$. It must equal 1, so $c = \frac{1}{@d}$.`,
      check: v => Math.abs((1 / v.d) * v.a * v.b - 1) < 1e-12,
      slips: [
        [v => v.d, 'That is the area of the rectangle. The density times the area must give the total probability 1.'],
        [(v, w) => w.slash(1, v.a + v.b), 'The area is the product of the side lengths, not their sum.']
      ]
    },
    {
      question: S`Find the area inside the curve $r = @a\cos\theta$. Answer as a multiple of $\pi$.`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ s: v.a * v.a, F: w.frac(v.a * v.a, 4) }),
      accept: (v, w) => PI(v.s, 4, w),
      explanation: S`The curve is traced once for $-\pi/2 \le \theta \le \pi/2$. It is a circle of diameter @a, so the area is $\pi \cdot \frac{@s}{4}$.`,
      check: v => Math.abs(Math.PI * v.s / 4 - Math.PI * (v.a / 2) ** 2) < 1e-9,
      slips: [
        [v => `${v.a * v.a}pi`, 'The number in front of the cosine is the diameter of the circle, not its radius.'],
        [(v, w) => PI(v.s, 2, w)[0], S`The curve is traced once over half a turn of $\theta$. A full turn counts the circle twice.`]
      ]
    },
    {
      question: S`Find the triple integral of $x$ over the box $0 \le x \le @a$, $0 \le y \le @b$, $0 \le z \le @c$.`,
      first: { a: 4, b: 2, c: 3 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 7), c: r.int(2, 7) }),
      work: (v, w) => ({ s: v.a * v.a, F: w.frac(v.a * v.a * v.b * v.c, 2), m: w.frac(v.a * v.a, 2) }),
      accept: (v, w) => fr(v.a * v.a * v.b * v.c, 2, w),
      explanation: S`The integral of $x$ is $@m$. The other two integrals give @b and @c, so the value is $@m \cdot @b \cdot @c = @F$.`,
      check: v => Math.abs(v.s / 2 * v.b * v.c - v.a * v.a * v.b * v.c / 2) < 1e-9,
      slips: [
        [v => v.a * v.b * v.c, 'That is the volume of the box. The integrand x changes the value.'],
        [v => v.a * v.a * v.b * v.c, 'The integral of a first power carries a factor of one half.']
      ]
    },
    {
      question: S`Change the order of integration, then evaluate $\int_0^{@a}\int_y^{@a} e^{x^2}\,dx\,dy$ to 3 decimals.`,
      first: { a: 1.2 },
      draw: r => ({ a: r.int(5, 15) / 10 }),
      when: v => v.a !== 1,
      work: (v, w) => ({ s: w.round(v.a * v.a, 2), x: w.round((Math.exp(v.a * v.a) - 1) / 2, 3) }),
      explanation: S`The region is $0 \le y \le x \le @a$, so the integral becomes $\int_0^{@a} x e^{x^2}\,dx$. It equals $\frac{e^{@s} - 1}{2} \approx @x$.`,
      check: v => Math.abs((Math.exp(v.a * v.a) - 1) / 2 - v.x) < 0.0006,
      slips: [
        [(v, w) => w.round(Math.exp(v.a * v.a) - 1, 3), 'The substitution for the square brings out a factor of one half.'],
        [(v, w) => w.round(Math.exp(v.a * v.a) / 2, 3), 'The lower limit also contributes. Subtract its value.']
      ]
    },
    {
      question: S`What is the value of the inner integral $\int_0^@a (x + y)\,dy$ at $x = @p$?`,
      first: { a: 4, p: 3 },
      draw: r => ({ a: r.int(2, 10), p: r.int(2, 9) }),
      work: (v, w) => ({ i: v.p * v.a, h: w.frac(v.a * v.a, 2), F: w.frac(2 * v.p * v.a + v.a * v.a, 2) }),
      accept: (v, w) => fr(2 * v.p * v.a + v.a * v.a, 2, w),
      explanation: S`The integral is $xy + \frac{y^2}{2}$ from 0 to @a. At $x = @p$ this is $@i + @h = @F$.`,
      check: v => Math.abs(v.p * v.a + v.a * v.a / 2 - (2 * v.p * v.a + v.a * v.a) / 2) < 1e-9,
      slips: [
        [v => v.p * v.a + v.a * v.a, 'The integral of y carries a factor of one half.'],
        [v => v.p + v.a, 'You put the upper limit into the integrand. Integrate first.']
      ]
    },
    {
      question: S`A plate covers $0 \le x \le @a$, $0 \le y \le @b$ in meters and has the constant density @d kg/m². What is its moment of inertia about the $y$-axis, in kg·m²?`,
      first: { a: 3, b: 2, d: 5 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 8), d: r.int(2, 9) }),
      work: (v, w) => ({ t: v.a ** 3, F: w.frac(v.d * v.a ** 3 * v.b, 3) }),
      when: v => v.a !== v.b,
      accept: (v, w) => fr(v.d * v.t * v.b, 3, w),
      explanation: S`The distance to the $y$-axis is $x$, so $I = \int_0^@a\int_0^@b @dx^2\,dy\,dx = \frac{@d \cdot @b \cdot @t}{3} = @F$.`,
      check: v => Math.abs(v.d * v.b * v.a ** 3 / 3 - v.d * v.t * v.b / 3) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.d * v.a * v.b ** 3, 3), S`That is the moment about the $x$-axis. The distance to the $y$-axis is $x$.`],
        [(v, w) => w.slash(v.d * v.a * v.a * v.b, 2), 'A moment of inertia uses the square of the distance to the axis.']
      ]
    },
    {
      question: S`A region $R$ is split into two parts, $R_1$ and $R_2$. Suppose $\iint_R f\,dA = @a$ and $\iint_{R_1} f\,dA = @b$. What is $\iint_{R_2} @cf\,dA$?`,
      first: { b: 7, d: 5, c: 3 },
      draw: r => ({ b: r.int(2, 20), d: r.sign() * r.int(2, 12), c: r.int(2, 6) }),
      work: (v, w) => ({ a: v.b + v.d, e: P(v.d), x: v.c * v.d }),
      when: v => v.a > 0 && v.a !== v.c * v.d,
      explanation: S`The part $R_2$ holds the rest of the integral of $f$, which is $@a - @b = @d$. The constant factor moves in front: $@c \cdot @e = @x$.`,
      slips: [
        [v => v.d, 'That is the integral of $f$ over the second part. The factor in front of $f$ is still missing.'],
        [v => v.c * v.a - v.b, 'The factor also multiplies the integral over the first part.']
      ]
    },
    {
      question: S`What is the average height of the hemisphere $z = \sqrt{@s - x^2 - y^2}$ over its disk?`,
      first: { a: 3, s: 9 },
      draw: r => ({ a: r.int(2, 25) }),
      work: (v, w) => ({ s: v.a * v.a, F: w.frac(2 * v.a, 3) }),
      accept: (v, w) => fr(2 * v.a, 3, w),
      explanation: S`The volume under the hemisphere is $\frac{2}{3}\pi \cdot @a^3$, and the disk has area $\pi \cdot @a^2$. Their quotient is $\frac{2 \cdot @a}{3} = @F$.`,
      check: v => Math.abs((2 * Math.PI * v.a ** 3 / 3) / (Math.PI * v.a * v.a) - 2 * v.a / 3) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.a, 2), 'Divide the volume under the hemisphere by the area of its circular base to get the average height.'],
        [v => v.a, 'That is the largest height, at the center. The average is smaller.']
      ]
    },
    {
      question: S`$\int_@a^@b \int_@c^@d \int_@g^@h 1\,dz\,dy\,dx =$?`,
      first: { a: 1, b: 3, c: 2, d: 5, g: 1, h: 5 },
      draw: r => { const a = r.int(1, 6), c = r.int(1, 6), g = r.int(1, 6); return { a, b: r.int(a + 2, 9), c, d: r.int(c + 2, 9), g, h: r.int(g + 2, 9) }; },
      work: v => ({ i: v.b - v.a, j: v.d - v.c, k: v.h - v.g, x: (v.b - v.a) * (v.d - v.c) * (v.h - v.g) }),
      when: v => v.b * v.d * v.h !== v.x,
      explanation: S`The integral is the volume of the box, the product of its three side lengths: $@i \cdot @j \cdot @k = @x$.`,
      slips: [
        [v => v.b * v.d * v.h, 'Each side length is the upper limit minus the lower limit.'],
        [v => v.i + v.j + v.k, 'The volume is the product of the three side lengths, not their sum.']
      ]
    },
    {
      question: S`A thin plate with the same density everywhere fills the region $0 \le x \le @a$, $0 \le y \le x^2$. What is the $y$-coordinate of its center of mass?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ s: v.a * v.a, F: w.frac(3 * v.a * v.a, 10), A: w.frac(v.a ** 3, 3), M: w.frac(v.a ** 5, 10) }),
      accept: (v, w) => fr(3 * v.s, 10, w),
      explanation: S`The area is $@A$. The integral of $y$ is $\int_0^{@a} \frac{x^4}{2}\,dx = @M$. Their quotient is $@F$.`,
      check: v => Math.abs((v.a ** 5 / 10) / (v.a ** 3 / 3) - 3 * v.a * v.a / 10) < 1e-9,
      slips: [
        [(v, w) => w.slash(3 * v.a, 4), S`That is the $x$-coordinate. Integrate $y$ over the region and divide by the area.`],
        [(v, w) => w.slash(v.a ** 5, 10), 'That is the integral of $y$ over the region. Divide it by the area.']
      ]
    },
    {
      question: S`Integrate the constant @c over the triangle with vertices $(0,0)$, $(@a,0)$, and $(0,@b)$.`,
      first: { a: 4, b: 3, c: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), c: r.int(2, 9) }),
      work: (v, w) => ({ A: w.frac(v.a * v.b, 2), F: w.frac(v.a * v.b * v.c, 2) }),
      accept: (v, w) => fr(v.a * v.b * v.c, 2, w),
      explanation: S`The triangle has area $@A$. So the integral is $@c \cdot @A = @F$.`,
      check: v => Math.abs(v.c * v.a * v.b / 2 - v.a * v.b * v.c / 2) < 1e-9,
      slips: [
        [v => v.a * v.b * v.c, 'That uses the area of a rectangle. A triangle covers half of it.'],
        [(v, w) => w.slash(v.a * v.b, 2), 'That is the area of the triangle. Multiply it by the constant.']
      ]
    },
    {
      question: S`Integrate $e^{-(x^2 + y^2)}$ over the disk of radius @a centered at the origin. Give 3 decimals.`,
      first: { a: 1.5 },
      draw: r => ({ a: r.int(5, 20) / 10 }),
      when: v => v.a !== 1,
      work: (v, w) => ({ s: w.round(v.a * v.a, 2), x: w.round(Math.PI * (1 - Math.exp(-v.a * v.a)), 3) }),
      explanation: S`In polar coordinates the integral is $2\pi\int_0^{@a} r e^{-r^2}\,dr$, which is $\pi(1 - e^{-@s}) \approx @x$.`,
      check: v => Math.abs(Math.PI * (1 - Math.exp(-v.a * v.a)) - v.x) < 0.0006,
      slips: [
        [(v, w) => w.round(1 - Math.exp(-v.a * v.a), 3), 'The angle contributes two times pi, and the radial integral contributes one half.'],
        [(v, w) => w.round(2 * Math.PI * (1 - Math.exp(-v.a * v.a)), 3), 'The substitution for the square brings out a factor of one half.']
      ]
    },
    {
      question: S`A triangular plate $0 \le y \le x \le @a$ (in meters) has the density $@ky$ kg/m². What is its mass in kilograms?`,
      first: { a: 3, k: 2 },
      draw: r => ({ a: r.int(2, 9), k: r.int(2, 9) }),
      work: (v, w) => ({ t: v.a ** 3, F: w.frac(v.k * v.a ** 3, 6), h: v.k === 2 ? 'x^2' : `${w.frac(v.k, 2)}x^2` }),
      accept: (v, w) => fr(v.k * v.t, 6, w),
      explanation: S`The inner integral is $\int_0^x @ky\,dy = @h$. Then $\int_0^@a @h\,dx = @F$ kg.`,
      check: v => Math.abs(v.k / 2 * v.a ** 3 / 3 - v.k * v.t / 6) < 1e-9,
      slips: [
        [(v, w) => w.slash(v.k * v.t, 3), 'The integral of y carries a factor of one half.'],
        [(v, w) => w.slash(v.k * v.a * v.a, 2), 'That is one integral. Integrate the result once more over x.']
      ]
    },
    {
      question: S`A cone is $0 \le r \le @a$, $0 \le z \le @h(1 - r/@a)$ in cylindrical coordinates. What is its volume, as a multiple of $\pi$?`,
      first: { a: 3, h: 4 },
      draw: r => ({ a: r.int(2, 9), h: r.int(2, 15) }),
      work: (v, w) => ({ s: v.a * v.a, F: w.frac(v.a * v.a * v.h, 3) }),
      accept: (v, w) => PI(v.s * v.h, 3, w),
      explanation: S`The volume is $2\pi\int_0^@a @h(1 - r/@a)\,r\,dr$. This gives $\pi \cdot \frac{@s \cdot @h}{3}$.`,
      check: v => Math.abs(2 * Math.PI * v.h * (v.a * v.a / 2 - v.a * v.a / 3) - Math.PI * v.s * v.h / 3) < 1e-6,
      slips: [
        [v => `${v.a * v.a * v.h}pi`, 'That is the cylinder with the same base and height. The top of the cone slopes down.'],
        [(v, w) => PI(v.a * v.h, 1, w)[0], 'The volume element in cylindrical coordinates has an extra factor of r.']
      ]
    },
    {
      question: S`Find the area of the region $0 \le x \le @a$, $0 \le y \le \sqrt{x}$.`,
      first: { s: 3, a: 9 },
      draw: r => ({ s: r.int(2, 12) }),
      work: (v, w) => ({ a: v.s * v.s, t: v.s ** 3, F: w.frac(2 * v.s ** 3, 3) }),
      accept: (v, w) => fr(2 * v.t, 3, w),
      explanation: S`The area is $\int_0^{@a} \sqrt{x}\,dx = \frac{2}{3}x^{3/2}$ at $x = @a$, which is $\frac{2 \cdot @t}{3} = @F$.`,
      check: v => Math.abs(2 / 3 * v.a ** 1.5 - 2 * v.t / 3) < 1e-9,
      slips: [
        [v => v.t, 'That is the area of the rectangle around the region. Integrate the square root.'],
        [(v, w) => w.slash(v.a * v.a, 2), 'Integrate the square root of x, not x itself.']
      ]
    },
    {
      question: S`A ball with a hollow core has the constant density @d between the radii @a and @b. What is its mass, the integral of the density over the solid, as a multiple of $\pi$?`,
      first: { d: 3, a: 1, b: 2 },
      draw: r => { const a = r.int(1, 5); return { d: r.int(2, 9), a, b: a + r.int(1, 4) }; },
      work: (v, w) => ({ i: v.a ** 3, j: v.b ** 3, k: v.b ** 3 - v.a ** 3, F: w.frac(4 * v.d * (v.b ** 3 - v.a ** 3), 3) }),
      accept: (v, w) => PI(4 * v.d * v.k, 3, w),
      explanation: S`The volume between the radii is $\frac{4}{3}\pi(@j - @i)$. Times the density @d, the mass is $\pi \cdot @F$.`,
      check: v => Math.abs(v.d * 4 / 3 * Math.PI * (v.b ** 3 - v.a ** 3) - 4 * v.d * v.k / 3 * Math.PI) < 1e-6,
      slips: [
        [(v, w) => PI(4 * v.d * v.j, 3, w)[0], 'That is the mass of a full ball. Take away the hollow core.'],
        [(v, w) => PI(4 * v.d * (v.b - v.a) ** 3, 3, w)[0], 'Cube each radius first and subtract afterward.']
      ]
    },
    {
      question: S`Find the volume above the $xy$ plane and inside both the sphere $x^2 + y^2 + z^2 = @s$ and the cylinder $x^2 + y^2 = @t$, to 3 decimals.`,
      first: { a: 1, b: 2 },
      draw: r => { const a = r.int(1, 5); return { a, b: a + r.int(1, 4) }; },
      work: (v, w) => { const s = v.b * v.b, t = v.a * v.a, d = s - t; return { s, t, d, x: w.round(2 * Math.PI / 3 * (v.b ** 3 - d ** 1.5), 3), u: v.b ** 3 }; },
      hint: S`<p>Cylindrical coordinates: the height at radius $r$ is $\sqrt{@s - r^2}$.</p>`,
      explanation: S`The volume is $2\pi$ times the integral of $r\sqrt{@s - r^2}$ from $r = 0$ to $r = @a$. It is $\frac{2\pi}{3}(@u - @d^{3/2}) \approx @x$.`,
      check: v => Math.abs(2 * Math.PI / 3 * (v.b ** 3 - (v.b * v.b - v.a * v.a) ** 1.5) - v.x) < 0.0006,
      slips: [
        [(v, w) => w.round(2 * v.x, 3), S`You counted both halves of the solid. Only the part above the $xy$ plane is asked.`],
        [(v, w) => w.round(Math.PI * v.t * v.b, 3), 'The height is not the same everywhere over the disk. The sphere forms a curved top.']
      ]
    }
  ];

  numbers['calculus3::vector-functions-motion'] = [
    {
      question: S`Find speed for $\vec v=\langle@a,@b\rangle$.`,
      first: { a: 5, b: 12 },
      draw: r => { const t = r.pick([[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 15], [15, 8], [7, 24], [20, 21], [9, 40], [9, 12], [10, 24]]); return { a: t[0], b: t[1] }; },
      work: v => ({ p: v.a * v.a, q: v.b * v.b, x: Math.hypot(v.a, v.b) }),
      explanation: S`$\sqrt{@p + @q} = @x$.`,
      slips: [
        [v => v.a + v.b, 'Speed is the length of the velocity vector, found by taking the square root of the sum of the squared components.'],
        [v => v.p + v.q, 'That is the square of the speed. Take the square root.']
      ]
    },
    {
      question: S`For $\vec r(t)=\langle @ct^@n,t\rangle$, find the first component of $\vec v(t)$.`,
      first: { a: 1, n: 3 },
      draw: r => ({ a: r.int(1, 9), n: r.int(3, 7) }),
      work: (v, w) => ({ c: w.lead(v.a), m: v.a * v.n, d: `${v.a * v.n}t^${v.n - 1}` }),
      accept: v => [v.d, `${v.m}*t^${v.n - 1}`],
      explanation: S`Differentiate the first component $@ct^@n$ to get $@d$.`,
      check: v => Math.abs((v.a * ((2 + 1e-5) ** v.n - (2 - 1e-5) ** v.n)) / 2e-5 - v.m * 2 ** (v.n - 1)) < 1e-2 * v.m,
      slips: [
        [v => `${v.c}t^${v.n - 1}`, 'Bring the exponent down as a factor before you lower it by one.'],
        [v => `${v.c}t^${v.n}`, 'That is the position. The velocity is its derivative.']
      ]
    },
    {
      question: S`For $\vec r(t) = \langle @at, @bt, @c \rangle$, find the speed.`,
      first: { a: 3, b: 4, c: 2 },
      draw: r => { const t = r.pick([[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 15], [15, 8], [7, 24], [9, 12]]); return { a: t[0], b: t[1], c: r.int(2, 9) }; },
      work: v => ({ p: v.a * v.a, q: v.b * v.b, x: Math.hypot(v.a, v.b) }),
      explanation: S`$\vec v = \langle @a, @b, 0 \rangle$, so the speed is $\sqrt{@p + @q} = @x$.`,
      slips: [
        [v => v.a + v.b, 'The speed is the length of the velocity, so square the components before you add.'],
        [(v, w) => w.round(Math.hypot(v.a, v.b, v.c), 2), 'The third component is constant, so its derivative is 0.']
      ]
    },
    {
      question: S`For $\vec r(t) = \langle t, @ct^2 \rangle$, find the second component of $\vec a(t)$.`,
      first: { a: 1 },
      draw: r => ({ a: r.int(2, 30) }),
      work: (v, w) => ({ c: w.lead(v.a), x: 2 * v.a }),
      explanation: S`The second derivative of $@ct^2$ is @x.`,
      check: v => Math.abs((v.a * ((1 + 1e-4) ** 2 - 2 + (1 - 1e-4) ** 2)) / 1e-8 - v.x) < 1e-2,
      slips: [
        [v => v.a, 'Differentiating a square brings out a factor of 2.'],
        [v => `${2 * v.a}t`, 'That is the velocity. The acceleration needs one more derivative.']
      ]
    },
    {
      question: S`For $\vec r(t) = \langle @ct^2, @dt^3 \rangle$, find the speed at $t = @s$, to 3 decimals.`,
      first: { a: 1, b: 1, s: 1 },
      draw: r => ({ a: r.int(1, 5), b: r.int(1, 4), s: r.int(1, 3) }),
      work: (v, w) => { const i = 2 * v.a * v.s, j = 3 * v.b * v.s * v.s, k = i * i + j * j; return { c: w.lead(v.a), d: w.lead(v.b), e: mono(2 * v.a, 't'), f: mono(3 * v.b, 't^2'), i, j, k, x: w.round(Math.sqrt(k), 3) }; },
      hint: S`<p>Differentiate each component, then take the length at the given time.</p>`,
      explanation: S`$\vec v = \langle @e, @f \rangle$, which is $\langle @i, @j \rangle$ at $t = @s$. The speed is $\sqrt{@k} \approx @x$.`,
      check: v => Math.abs(Math.hypot(2 * v.a * v.s, 3 * v.b * v.s * v.s) - v.x) < 0.0006,
      slips: [
        [v => v.i + v.j, 'The speed is the length of the velocity vector: square each component, add, and take the square root.'],
        [(v, w) => w.round(Math.hypot(v.a * v.s ** 2, v.b * v.s ** 3), 3), 'That is the distance from the origin. Differentiate the position first.']
      ]
    },
    {
      question: S`Find the length of the helix $\vec r(t) = \langle @a\cos t, @a\sin t, @bt \rangle$ for $0 \le t \le 2\pi$, to 2 decimals.`,
      first: { a: 3, b: 4 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 12) }),
      work: (v, w) => { const k = v.a * v.a + v.b * v.b, c = Math.sqrt(k); return { k, c: square(k) ? String(c) : `\\sqrt{${k}}`, x: w.round(2 * Math.PI * c, 2) }; },
      explanation: S`The speed is $@c$ all the time, so the length is $2\pi \cdot @c \approx @x$.`,
      check: v => Math.abs(2 * Math.PI * Math.hypot(v.a, v.b) - v.x) < 0.0051,
      slips: [
        [(v, w) => w.round(2 * Math.PI * v.a, 2), 'That is the length of the circle below the helix. The climb adds to the speed.'],
        [(v, w) => w.round(2 * Math.PI * (v.a + v.b), 2), 'The speed is the square root of the sum of the squared components.']
      ]
    },
    {
      question: S`A ball is launched at $@u$ m/s, $@d^\circ$ above level ground. Using $g = 9.81$ m/s², find the time of flight in seconds, to 2 decimals.`,
      first: { u: 20, d: 30 },
      draw: r => ({ u: r.int(8, 45), d: r.pick([30, 45, 60]) }),
      work: (v, w) => { const y = v.u * Math.sin((v.d * Math.PI) / 180); return { y: w.round(y, 3), x: w.round((2 * y) / 9.81, 2), r: v.d === 30 ? '=' : '\\approx' }; },
      explanation: S`The vertical speed at launch is $@u\sin @d^\circ @r @y$ m/s. So $t = \frac{2 \cdot @y}{9.81} \approx @x$ s.`,
      check: v => Math.abs((2 * v.u * Math.sin((v.d * Math.PI) / 180)) / 9.81 - v.x) < 0.0051,
      slips: [
        [(v, w) => w.round((v.u * Math.sin((v.d * Math.PI) / 180)) / 9.81, 2), 'That is the time to the highest point. The ball still has to come down.'],
        [(v, w) => w.round((2 * v.u) / 9.81, 2), 'Only the vertical part of the launch speed decides the time of flight.']
      ]
    },
    {
      question: S`A car drives through a circular bend of radius $@r$ m at the constant speed of $@s$ m/s. What is the size of its acceleration, in m/s²?`,
      first: { r: 50, s: 15 },
      draw: r => ({ r: r.pick([20, 25, 40, 50, 80, 100, 125, 200]), s: r.int(6, 35) }),
      work: (v, w) => ({ q: v.s * v.s, x: w.round((v.s * v.s) / v.r, 4) }),
      when: v => v.x <= 15,
      explanation: S`At constant speed the acceleration points to the center and has the size $\frac{v^2}{R} = \frac{@q}{@r} = @x$ m/s².`,
      slips: [
        [(v, w) => w.round(v.s / v.r, 4), 'The speed is squared in the formula for the acceleration toward the center.'],
        [(v, w) => w.round(v.r / v.s, 4), 'The radius belongs in the denominator, under the square of the speed.']
      ]
    },
    {
      question: S`Find the curvature of $y = @cx^2$ at the vertex.`,
      first: { a: 1 },
      draw: r => ({ a: r.int(2, 25) }),
      work: (v, w) => ({ c: w.lead(v.a), x: 2 * v.a }),
      hint: S`<p>$\kappa = \frac{|x'y'' - y'x''|}{|v|^3}$.</p>`,
      explanation: S`At the vertex the slope is 0, so the curvature equals the size of $y''$, which is @x.`,
      check: v => Math.abs((2 * v.a) / (1 + 0) ** 1.5 - v.x) < 1e-9,
      slips: [
        [v => v.a, 'Differentiating the square twice brings out a factor of 2.'],
        [(v, w) => w.slash(1, 2 * v.a), 'That is the radius of the circle that fits the curve. The curvature is its reciprocal.']
      ]
    },
    {
      question: S`For $\vec r(t) = \langle t, @ct^2 \rangle$, find the tangential component $a_T$ at $t = @s$, to 3 decimals.`,
      first: { a: 1, s: 1 },
      draw: r => ({ a: r.int(1, 5), s: r.int(1, 4) }),
      work: (v, w) => { const i = 2 * v.a * v.s, j = 2 * v.a, n = i * j, m = 1 + i * i; return { c: w.lead(v.a), i, j, n, m, x: w.round(n / Math.sqrt(m), 3) }; },
      hint: S`<p>$a_T = \frac{\vec v \cdot \vec a}{|\vec v|}$.</p>`,
      explanation: S`At $t = @s$ the velocity is $\langle 1, @i \rangle$ and the acceleration is $\langle 0, @j \rangle$. So $a_T = \frac{\vec v \cdot \vec a}{|\vec v|} = \frac{@n}{\sqrt{@m}} \approx @x$.`,
      check: v => Math.abs(v.n / Math.sqrt(v.m) - v.x) < 0.0006,
      slips: [
        [v => v.j, 'That is the size of the whole acceleration. Keep only the part along the velocity.'],
        [(v, w) => w.round(v.j / Math.sqrt(v.m), 3), 'That is the normal component. The tangential one uses the dot product of velocity and acceleration.']
      ]
    },
    {
      question: S`A particle has $\vec a = \langle 0, @kt \rangle$, $\vec v(0) = \langle @u, 0 \rangle$, $\vec r(0) = \langle 0, @c \rangle$. Find the $y$ coordinate at $t = @s$.`,
      first: { m: 1, u: 2, c: 1, s: 2 },
      draw: r => ({ m: r.int(1, 4), u: r.int(2, 9), c: r.int(1, 9), s: r.int(2, 4) }),
      work: v => ({ k: 6 * v.m, t: 3 * v.m, h: mono(3 * v.m, 't^2'), p: mono(v.m, 't^3'), x: v.m * v.s ** 3 + v.c }),
      when: v => v.s !== 3,
      explanation: S`$v_y = @h$ and $y = @p + @c$, so at $t = @s$ the value is @x.`,
      check: v => v.x === v.m * v.s ** 3 + v.c,
      slips: [
        [v => v.x - v.c, 'The starting position adds to the result of the second integration.'],
        [v => v.t * v.s * v.s, 'That is the vertical velocity. Integrate once more.']
      ]
    },
    {
      question: S`A wheel of radius $@r$ m rolls at $@s$ m/s. A rim point follows $\vec r = \langle R(\omega t - \sin\omega t), R(1 - \cos\omega t) \rangle$. What is its speed at the top, in m/s?`,
      first: { r: 0.5, q: 8 },
      draw: r => ({ r: r.pick([0.2, 0.3, 0.4, 0.5, 0.6]), q: r.int(4, 30) }),
      work: (v, w) => ({ s: w.round(v.r * v.q, 2), x: w.round(2 * v.r * v.q, 2) }),
      when: v => v.s >= 2 && v.x !== v.q,
      hint: S`<p>Here $\omega = v/R = @q$, and the top is at $\omega t = \pi$.</p>`,
      explanation: S`The velocity is $R\omega\langle 1 - \cos\omega t, \sin\omega t \rangle$, and $R\omega = @s$. At the top $\cos\omega t = -1$ and $\sin\omega t = 0$, so the speed is $@s \cdot 2 = @x$ m/s.`,
      slips: [
        [v => v.s, 'That is the speed of the center. Add the speed from the rotation at the top.'],
        [v => v.q, 'That is the angular speed. The question asks for a speed in meters per second.']
      ]
    }
  ];

  numbers['calculus3::vector-fields-line-integrals'] = [
    {
      question: S`Compute $\langle@a,@b\rangle\cdot\langle@c,@d\rangle$.`,
      first: { a: 2, b: 5, c: 4, d: 1 },
      draw: r => ({ a: r.int(2, 9), b: r.sign() * r.int(1, 9), c: r.sign() * r.int(1, 9), d: r.int(1, 9) }),
      work: (v, w) => ({ e: P(v.b), f: P(v.c), x: v.a * v.c + v.b * v.d }),
      when: v => v.x !== 0,
      explanation: S`$@a \cdot @f + @e \cdot @d = @x$.`,
      slips: [
        [v => (v.a + v.b) * (v.c + v.d), 'You added inside each vector first. Multiply matching components, then add.'],
        [v => v.a * v.d + v.b * v.c, 'Multiply the first components with each other and the second components with each other.']
      ]
    },
    {
      question: S`For $\vec F=\langle@a,0\rangle$ and displacement $\langle@b,@c\rangle$, compute work.`,
      first: { a: 3, b: 2, c: 4 },
      draw: r => ({ a: r.int(2, 12), b: r.sign() * r.int(2, 12), c: r.int(2, 12) }),
      work: v => ({ x: v.a * v.b }),
      when: v => v.b !== v.c,
      explanation: S`Work is $\vec F\cdot\Delta\vec r=\langle@a,0\rangle\cdot\langle@b,@c\rangle=@x$.`,
      check: v => v.x === v.a * v.b,
      slips: [
        [v => v.a * v.c, 'The force points along the first axis. Pair it with the first component of the displacement.'],
        [(v, w) => w.round(v.a * Math.hypot(v.b, v.c), 2), 'Only the part of the displacement along the force does work.']
      ]
    },
    {
      question: S`Find the work of $\vec F = \langle @mx, @ny \rangle$ along the segment from $(0,0)$ to $(@c,@d)$.`,
      first: { a: 2, b: 4, c: 3, d: 1 },
      draw: r => ({ a: r.int(1, 6), b: r.int(1, 6), c: r.sign() * r.int(1, 6), d: r.int(1, 6) }),
      work: (v, w) => ({ m: w.lead(v.a), n: w.lead(v.b), p: v.a * v.c * v.c, q: v.b * v.d * v.d, s: v.a * v.c * v.c + v.b * v.d * v.d, x: (v.a * v.c * v.c + v.b * v.d * v.d) / 2 }),
      when: v => v.a + v.b > 2 && v.s > 2,
      hint: S`<p>Describe the segment by a parameter t from 0 to 1.</p>`,
      explanation: S`With $\vec r = t\langle @c, @d \rangle$ the integrand $\vec F \cdot \vec r\,'$ is $(@p + @q)t$. Integrating from 0 to 1 gives $\frac{@p + @q}{2} = @x$.`,
      check: v => Math.abs(v.x - (v.a * v.c ** 2 / 2 + v.b * v.d ** 2 / 2)) < 1e-9,
      slips: [
        [v => v.s, S`The force grows along the way. Integrate $t$ from 0 to 1, which gives one half.`],
        [v => v.a * v.c + v.b * v.d, 'Pair the force at each point with the direction of the path, then integrate.']
      ]
    },
    {
      question: S`Find the potential difference $f(@p,@q) - f(0,0)$ for $f = x^2 + @by$.`,
      first: { p: 1, q: 2, b: 3 },
      draw: r => ({ p: r.sign() * r.int(1, 9), q: r.int(1, 9), b: r.int(2, 9) }),
      work: v => ({ s: v.p * v.p, t: v.b * v.q, x: v.p * v.p + v.b * v.q }),
      explanation: S`$@s + @t = @x$.`,
      check: v => v.x === v.p * v.p + v.b * v.q,
      slips: [
        [v => v.p + v.b * v.q, 'The first term of f is squared. Square the x-coordinate.'],
        [v => v.p * v.p + v.q, 'The second term has a number in front of y. Use it.']
      ]
    },
    {
      question: S`Compute $\int_C \vec F \cdot d\vec r$ for $\vec F = \langle @cy, @cx \rangle$ along $\vec r(t) = \langle t, t^2 \rangle$, $0 \le t \le @s$.`,
      first: { a: 1, s: 2 },
      draw: r => ({ a: r.int(1, 5), s: r.int(2, 5) }),
      work: (v, w) => ({ c: w.lead(v.a), q: v.s * v.s, x: v.a * v.s ** 3 }),
      explanation: S`$f = @cxy$ is a potential, and the path ends at $(@s, @q)$. So the value is $@a \cdot @s \cdot @q = @x$.`,
      check: v => v.x === v.a * v.s * v.q,
      slips: [
        [(v, w) => w.slash(v.a * v.s ** 3, 3), 'You used only the first component of the field. The second term of the dot product counts too.'],
        [v => v.a * v.s * v.s, 'The path ends at a point whose second coordinate is the square of the first.']
      ]
    },
    {
      question: S`A wire follows $\vec r = \langle @c\cos t, @c\sin t \rangle$, $0 \le t \le \pi$, with density $\lambda = @dy$ g/cm (lengths in cm). Find its mass in grams.`,
      first: { a: 1, k: 1 },
      draw: r => ({ a: r.int(2, 8), k: r.int(2, 6) }),
      work: (v, w) => ({ c: w.lead(v.a), d: w.lead(v.k), m: v.k * v.a * v.a, x: 2 * v.k * v.a * v.a }),
      hint: S`<p>Find $ds$ from the speed of the path first.</p>`,
      explanation: S`Here $ds = @a\,dt$ and $\lambda = @k \cdot @a\sin t$. So the mass is $@m\int_0^\pi \sin t\,dt = @x$.`,
      check: v => v.x === 2 * v.k * v.a * v.a,
      slips: [
        [v => 2 * v.k * v.a, 'The arc length element also carries the radius.'],
        [v => `${v.k * v.a * v.a}pi`, 'The density changes along the wire. Integrate the sine over the half circle.']
      ]
    },
    {
      question: S`Compute the circulation of $\vec F = \langle -@cy, @cx \rangle$ once counterclockwise around the circle of radius $@r$, to 2 decimals.`,
      first: { a: 1, r: 2 },
      draw: r => ({ a: r.int(1, 6), r: r.int(2, 7) }),
      work: (v, w) => ({ c: w.lead(v.a), m: v.a * v.r * v.r, n: 2 * v.a * v.r * v.r, x: w.round(2 * Math.PI * v.a * v.r * v.r, 2) }),
      when: v => v.r !== 2,
      explanation: S`On the circle $\vec F \cdot d\vec r = @m\,dt$. So the circulation is $@m \cdot 2\pi = @n\pi \approx @x$.`,
      check: v => Math.abs(2 * Math.PI * v.a * v.r * v.r - v.x) < 0.0051,
      slips: [
        [(v, w) => w.round(2 * Math.PI * v.a * v.r, 2), 'The size of the field grows with the radius, and so does the path. Both bring in the radius.'],
        [(v, w) => w.round(Math.PI * v.a * v.r * v.r, 2), 'The curl of this field has two equal terms. Count both of them.']
      ]
    },
    {
      question: S`Find $\int_C x\,ds$ on the segment from $(0,0)$ to $(@a,@b)$.`,
      first: { a: 3, b: 4 },
      draw: r => { const t = r.pick([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [8, 15], [15, 8], [9, 12], [7, 24]]); return { a: t[0], b: t[1] }; },
      work: (v, w) => { const c = Math.hypot(v.a, v.b); return { c, h: w.round(v.a / 2, 2), x: w.round((v.a * c) / 2, 2) }; },
      hint: S`<p>Parametrize the segment and find the length element.</p>`,
      explanation: S`$ds = @c\,dt$ and the average of $x$ is @h. So the value is $@h \cdot @c = @x$.`,
      check: v => Math.abs(v.a * v.c / 2 - v.x) < 1e-9,
      slips: [
        [v => v.a * v.c, 'x grows from 0 along the segment, so it does not keep its final value.'],
        [(v, w) => w.round((v.a * v.a) / 2, 2), 'This integral is along the arc length, not along the x axis.']
      ]
    },
    {
      question: S`Compute the work of $\vec F = \langle y^2, x \rangle$ along the straight segment from $(0,0)$ to $(@a,@b)$, to 4 decimals.`,
      first: { a: 1, b: 1 },
      draw: r => ({ a: r.int(1, 6), b: r.int(1, 6) }),
      work: (v, w) => { const x = w.round((v.a * v.b * v.b) / 3 + (v.a * v.b) / 2, 4); return { x, F: w.frac(2 * v.a * v.b * v.b + 3 * v.a * v.b, 6), r: (2 * v.a * v.b * v.b + 3 * v.a * v.b) % 6 === 0 ? '' : ` \\approx ${x}`, p: mono(v.a * v.b * v.b, 't^2'), q: mono(v.a * v.b, 't') }; },
      when: v => v.a * v.b > 1,
      explanation: S`With $\vec r = t\langle @a, @b \rangle$ the integrand is $@p + @q$ for $t$ from 0 to 1. The work is $@F@r$.`,
      check: v => Math.abs((v.a * v.b * v.b) / 3 + (v.a * v.b) / 2 - v.x) < 6e-5,
      slips: [
        [v => v.a * v.b, 'That is the value along two straight legs. This path is a single slanted segment.'],
        [v => v.a * v.b * v.b + v.a * v.b, 'Integrate the powers of $t$ before you put in the limits.']
      ]
    },
    {
      question: S`Find the work of $\vec F = \langle y^2, x \rangle$ along the path that goes straight from $(0,0)$ to $(@a,0)$ and then straight to $(@a,@b)$.`,
      first: { a: 1, b: 1 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: v => ({ x: v.a * v.b }),
      explanation: S`On the first leg $y = 0$, so it gives 0. On the second leg $x = @a$, and the work is $@a \cdot @b = @x$.`,
      slips: [
        [v => v.a * v.b * v.b + v.a * v.b, 'Along the first leg the height is zero, so that leg adds nothing.'],
        [(v, w) => w.round((v.a * v.b * v.b) / 3 + (v.a * v.b) / 2, 4), 'That is the value along the slanted segment. Follow the two legs.']
      ]
    },
    {
      question: S`For $\vec F = \frac{@c\langle -y, x \rangle}{x^2 + y^2}$, find $\int_C \vec F \cdot d\vec r$ along the upper unit semicircle from $(1,0)$ to $(-1,0)$, to 4 decimals.`,
      first: { a: 1 },
      draw: r => ({ a: r.int(2, 25) }),
      work: (v, w) => ({ c: w.lead(v.a), x: w.round(v.a * Math.PI, 4), t: mono(v.a, '\\pi') }),
      explanation: S`On this path $\vec F \cdot d\vec r = @c\,d\theta$, and the polar angle $\theta$ rises by $\pi$. The value is $@t \approx @x$.`,
      check: v => Math.abs(v.a * Math.PI - v.x) < 6e-5,
      slips: [
        [(v, w) => w.round(2 * v.a * Math.PI, 4), 'The path is only half of the circle.'],
        [(v, w) => w.round(-v.a * Math.PI, 4), 'Check the direction. From the right end over the top, the polar angle increases.']
      ]
    },
    {
      question: S`Gravity near the ground does work on a $@m$ kg mass moving along any path from height $@a$ m to height $@b$ m. Using $g = 9.81$, find the work in joules.`,
      first: { m: 3, a: 10, b: 4 },
      draw: r => { const b = r.int(1, 15); return { m: r.int(2, 25), a: b + r.int(2, 20), b }; },
      work: (v, w) => ({ d: v.a - v.b, x: w.round(9.81 * v.m * (v.a - v.b), 2) }),
      explanation: S`Only the change of height counts: $@m \cdot 9.81 \cdot @d = @x$ J.`,
      slips: [
        [(v, w) => w.round(9.81 * v.m * v.a, 2), 'Use the drop in height, not the starting height.'],
        [v => v.m * v.d, 'The force is the weight, which includes the factor g.']
      ]
    }
  ];

  numbers['calculus3::surface-integrals-flux'] = [
    {
      question: S`A flat roof makes a $60^\circ$ angle with the horizontal. Its shadow straight down covers $@s$ m² of floor. Find the area of the roof in m².`,
      first: { s: 20 },
      draw: r => ({ s: r.int(8, 150) }),
      work: v => ({ x: 2 * v.s }),
      explanation: S`$dS=\frac{dA}{\cos60^\circ}=2\,dA$, so the area is $2 \cdot @s = @x$ m².`,
      slips: [
        [(v, w) => w.round(v.s / 2, 1), 'The sloped roof is larger than its shadow, so divide by the cosine.'],
        [(v, w) => w.round(v.s / Math.sin(Math.PI / 3), 2), 'The tilt is measured from the horizontal, so the cosine of the angle applies.']
      ]
    },
    {
      question: S`Find the flux of $\mathbf F=\langle0,0,@c\rangle$ upward through the disk $x^2+y^2\le @s$ in the plane $z=0$. Give 1 decimal.`,
      first: { c: 4, a: 3 },
      draw: r => ({ c: r.int(2, 12), a: r.int(2, 9) }),
      work: (v, w) => ({ s: v.a * v.a, n: v.c * v.a * v.a, x: w.round(Math.PI * v.c * v.a * v.a, 1) }),
      explanation: S`The normal is $\mathbf k$, so the flux is $@c \cdot @s\pi = @n\pi \approx @x$.`,
      check: v => Math.abs(Math.PI * v.c * v.s - v.x) < 0.051,
      slips: [
        [(v, w) => w.round(2 * Math.PI * v.c * v.a, 1), 'Flux through a disk uses its area, not the length of its rim.'],
        [(v, w) => w.round(Math.PI * v.c * v.s * v.s, 1), 'The number on the right of the inequality is the square of the radius.']
      ]
    },
    {
      question: S`Find the surface area of the cone $z=\sqrt{x^2+y^2}$ with $z\le @h$, to 2 decimals.`,
      first: { h: 2 },
      draw: r => ({ h: r.int(2, 30) }),
      work: (v, w) => ({ s: v.h * v.h, x: w.round(Math.SQRT2 * Math.PI * v.h * v.h, 2) }),
      hint: S`<p>The slopes satisfy $g_x^2 + g_y^2 = 1$.</p>`,
      explanation: S`$dS=\sqrt2\,dA$ over a disk of radius @h, so the area is $@s\pi\sqrt2 \approx @x$.`,
      check: v => Math.abs(Math.SQRT2 * Math.PI * v.h * v.h - v.x) < 0.0051,
      slips: [
        [(v, w) => w.round(Math.PI * v.h * v.h, 2), 'That is the area of the disk below the cone. The slant makes the surface larger.'],
        [(v, w) => w.round(2 * Math.SQRT2 * Math.PI * v.h, 2), 'Integrate over the whole disk, not along its rim.']
      ]
    },
    {
      question: S`A thin hemisphere $x^2+y^2+z^2=@s$, $z\ge0$, has surface density $@cz$ in kg/m². Find its mass in kg, to 2 decimals.`,
      first: { a: 2, k: 1 },
      draw: r => ({ a: r.int(2, 7), k: r.int(1, 6) }),
      work: (v, w) => ({ s: v.a * v.a, c: w.lead(v.k), n: v.k * v.a ** 3, x: w.round(Math.PI * v.k * v.a ** 3, 2) }),
      explanation: S`With $z = @a\cos\phi$ and $dS = @s\sin\phi\,d\phi\,d\theta$, the mass is $@n\pi \approx @x$.`,
      check: v => Math.abs(Math.PI * v.k * v.a ** 3 - v.x) < 0.0051,
      slips: [
        [(v, w) => w.round(2 * Math.PI * v.k * v.s, 2), 'The density changes with the height. Put z into the integral.'],
        [(v, w) => w.round(2 * Math.PI * v.n, 2), 'The product of sine and cosine integrates to one half.']
      ]
    },
    {
      question: S`Water flows with $\mathbf F=\langle@u,0,0\rangle$ m/s. Find the volume per second through a $@s$ m² flat net whose normal makes $60^\circ$ with the flow.`,
      first: { u: 3, s: 2 },
      draw: r => ({ u: r.int(2, 15), s: r.int(2, 20) }),
      work: (v, w) => ({ x: w.round((v.u * v.s) / 2, 1) }),
      explanation: S`$@u \cdot @s\cos60^\circ = @x$ m³/s.`,
      check: v => Math.abs(v.u * v.s * Math.cos(Math.PI / 3) - v.x) < 1e-9,
      slips: [
        [v => v.u * v.s, 'The net is tilted. Only the part of the flow along its normal crosses.'],
        [(v, w) => w.round(v.u * v.s * Math.sin(Math.PI / 3), 2), 'The angle is given to the normal, so use its cosine.']
      ]
    },
    {
      question: S`Find the outward flux of $\mathbf F=\langle @cx,0,0\rangle$ through the side wall of $x^2+y^2=@s$, $0\le z\le @h$. Give 2 decimals.`,
      first: { k: 1, a: 2, h: 5 },
      draw: r => ({ k: r.int(1, 5), a: r.int(2, 6), h: r.int(2, 9) }),
      work: (v, w) => ({ c: w.lead(v.k), s: v.a * v.a, m: v.k * v.a, n: v.k * v.a * v.a * v.h, x: w.round(Math.PI * v.k * v.a * v.a * v.h, 2) }),
      explanation: S`With $x=@a\cos\theta$, $\mathbf F\cdot\mathbf n=@m\cos^2\theta$ and $dS=@a\,d\theta\,dz$. The flux is $@n\pi\approx @x$.`,
      check: v => Math.abs(Math.PI * v.k * v.s * v.h - v.x) < 0.0051,
      slips: [
        [(v, w) => w.round(2 * Math.PI * v.n, 2), 'F times n changes around the wall. Its average is half of its largest value.'],
        [(v, w) => w.round(Math.PI * v.m * v.h, 2), 'The area element on the wall brings in the radius once more.']
      ]
    },
    {
      question: S`Outward flux of $\mathbf F=\langle0,0,@cz\rangle$ through the six faces of the cube $[0,@a]^3$: find the total.`,
      first: { k: 1, a: 2 },
      draw: r => ({ k: r.int(1, 7), a: r.int(2, 9) }),
      work: (v, w) => ({ c: w.lead(v.k), t: v.k * v.a, s: v.a * v.a, x: v.k * v.a ** 3 }),
      explanation: S`Only the top face contributes: the value $@t$ times the area $@s$ is $@x$.`,
      check: v => v.x === v.t * v.s,
      slips: [
        [v => v.k * v.a * v.a, 'On the top face the field depends on the height of that face.'],
        [v => 3 * v.x, 'The field has only one component, so only one pair of faces can carry flux.']
      ]
    },
    {
      question: S`Find the upward flux of $\mathbf F=\langle x,y,z\rangle$ through $z=@h-x^2-y^2$ with $z\ge0$. Give 1 decimal.`,
      first: { h: 4 },
      draw: r => ({ h: r.int(2, 20) }),
      work: (v, w) => ({ n: w.round(1.5 * v.h * v.h, 1), x: w.round(1.5 * Math.PI * v.h * v.h, 1) }),
      explanation: S`$\mathbf F\cdot\langle2x,2y,1\rangle=r^2+@h$. The integral is $2\pi\int_0^{\sqrt{@h}}(r^2+@h)r\,dr=@n\pi\approx @x$.`,
      check: v => Math.abs(2 * Math.PI * (v.h * v.h / 4 + v.h * v.h / 2) - v.x) < 0.051,
      slips: [
        [(v, w) => w.round(Math.PI * v.h * v.h, 1), 'The dot product has a term with the radius squared as well as the constant.'],
        [(v, w) => w.round(0.5 * Math.PI * v.h * v.h, 1), 'The constant term of the dot product is missing from your integral.']
      ]
    },
    {
      question: S`A sphere of radius $@a$ has its center at the origin. What is the area of the part of its surface between the heights $z = 0$ and $z = @h$? Give 1 decimal.`,
      first: { a: 3, h: 2 },
      draw: r => { const a = r.int(3, 12); return { a, h: r.int(1, a - 1) }; },
      work: (v, w) => ({ n: 2 * v.a * v.h, x: w.round(2 * Math.PI * v.a * v.h, 1) }),
      explanation: S`With $z = @a\cos\phi$ the area element is $@a^2\sin\phi\,d\phi\,d\theta = @a\,dz\,d\theta$ in size. So the area is $2\pi \cdot @a \cdot @h = @n\pi \approx @x$.`,
      check: v => Math.abs(2 * Math.PI * v.a * v.h - v.x) < 0.051,
      slips: [
        [(v, w) => w.round(2 * Math.PI * v.a * v.a, 1), 'That is the whole hemisphere. The band stops at the given height.'],
        [(v, w) => w.round(Math.PI * (v.a * v.a - v.h * v.h), 1), 'That is a flat disk. The area of the curved band depends on its height.']
      ]
    },
    {
      question: S`A point source gives $\mathbf F=\mathbf r/|\mathbf r|^3$. Find the flux upward through the disk $x^2+y^2\le @s$ at height $z=@h$. Give 2 decimals.`,
      first: { a: 1, h: 1 },
      draw: r => ({ a: r.int(1, 5), h: r.int(1, 5) }),
      work: (v, w) => ({ n: w.lead(v.h), s: v.a * v.a, q: v.h * v.h, t: v.a * v.a + v.h * v.h, x: w.round(2 * Math.PI * (1 - v.h / Math.hypot(v.a, v.h)), 2) }),
      hint: S`<p>On the disk $\mathbf{F} \cdot \mathbf{k} = @h/(r^2 + @q)^{3/2}$.</p>`,
      explanation: S`$2\pi\int_0^{@a}\frac{@nr}{(r^2+@q)^{3/2}}dr=2\pi\left(1-\frac{@h}{\sqrt{@t}}\right)\approx @x$.`,
      check: v => Math.abs(2 * Math.PI * (1 - v.h / Math.hypot(v.a, v.h)) - v.x) < 0.0051,
      slips: [
        [(v, w) => w.round((Math.PI * v.s) / v.q, 2), 'The field is not the same all over the disk. Integrate it over the disk.'],
        [(v, w) => w.round((2 * Math.PI * v.h) / Math.hypot(v.a, v.h), 2), 'That is only the part from the outer limit. Evaluate the antiderivative at both limits and subtract.']
      ]
    },
    {
      question: S`A surface is $\mathbf r(u,v)=\langle u, v, @cuv\rangle$. Find $|\mathbf r_u\times\mathbf r_v|$ at $(u,v)=(@p,@q)$.`,
      first: { k: 1, p: 2, q: 2 },
      draw: r => {
        const t = r.pick([[2, 2], [4, 8], [8, 4], [6, 18], [18, 6], [12, 12], [10, 50], [50, 10], [18, 30], [30, 18]]);
        const k = r.pick([1, 2, 3, 4, 6].filter(d => t[0] % d === 0 && t[1] % d === 0));
        return { k, p: r.sign() * t[0] / k, q: r.sign() * t[1] / k };
      },
      work: (v, w) => { const m = v.k * v.q, n = v.k * v.p; return { c: w.lead(v.k), m, n, i: -m, j: -n, s: 1 + m * m + n * n, x: Math.round(Math.sqrt(1 + m * m + n * n)) }; },
      explanation: S`$\mathbf r_u=\langle1,0,@m\rangle$ and $\mathbf r_v=\langle0,1,@n\rangle$. The cross product is $\langle @i, @j, 1\rangle$, and its length is $\sqrt{@s} = @x$.`,
      check: v => Math.abs(Math.hypot(v.k * v.q, v.k * v.p, 1) - v.x) < 1e-9,
      slips: [
        [v => v.s, 'That is the square of the length. Take the square root.'],
        [v => Math.abs(v.m) + Math.abs(v.n) + 1, 'Find the length by squaring each component, adding the squares, and taking the square root.']
      ]
    },
    {
      question: S`A heat flux is $\mathbf q=\langle0,0,-@c\rangle$ W/m². Find the power in watts flowing downward through a sloped roof that covers $@s$ m² of floor.`,
      first: { c: 200, s: 12 },
      draw: r => ({ c: 10 * r.int(5, 50), s: r.int(5, 60) }),
      work: v => ({ x: v.c * v.s }),
      explanation: S`The slope does not matter: the flux times the shadow area is $@c \cdot @s = @x$ W.`,
      slips: [
        [v => v.x / 2, 'A sloped roof catches as much of a vertical flux as the floor below it.'],
        [v => 2 * v.x, 'Because the roof is tilted relative to the vertical flux, multiply the flux by its horizontal projection onto the floor.']
      ]
    }
  ];

  numbers['calculus3::stokes-divergence-theorems'] = [
    {
      question: S`A simple closed curve is traced counterclockwise. The circulation of $\langle -@cy,@cx\rangle$ around it is $@m$. Find the area it encloses.`,
      first: { k: 1, x: 7 },
      draw: r => ({ k: r.int(1, 5), x: r.int(2, 40) }),
      work: (v, w) => ({ c: w.lead(v.k), m: 2 * v.k * v.x, t: 2 * v.k }),
      hint: S`<p>Apply Green’s theorem to convert the circulation to an area integral.</p>`,
      explanation: S`$Q_x-P_y=@t$, so the circulation is @t times the area. The area is $\frac{@m}{@t} = @x$.`,
      slips: [
        [v => v.m, 'The curl of this field is not 1. Divide the circulation by it.'],
        [v => v.m * v.t, 'You multiplied by the curl. The circulation is the curl times the area, so divide to find the area.']
      ]
    },
    {
      question: S`Find the outward flux of $\langle @cx,@cy,@cz\rangle$ through the surface of the cube $[0,@a]^3$.`,
      first: { k: 1, a: 2 },
      draw: r => ({ k: r.int(1, 6), a: r.int(2, 8) }),
      work: (v, w) => ({ c: w.lead(v.k), d: 3 * v.k, t: v.a ** 3, x: 3 * v.k * v.a ** 3 }),
      when: v => v.a !== 3,
      hint: S`<p>Use the divergence theorem.</p>`,
      explanation: S`The divergence is @d and the volume is $@t$, so the flux is $@d \cdot @t = @x$.`,
      slips: [
        [v => v.k * v.t, 'Each of the three components adds to the divergence.'],
        [v => 3 * v.k * v.a * v.a, 'The divergence theorem uses the volume of the cube, not the area of a face.']
      ]
    },
    {
      question: S`Find $\oint (@py)\,dx+(@qx)\,dy$ counterclockwise around a region of area $@s$.`,
      first: { p: 3, q: 7, s: 5 },
      draw: r => ({ p: r.int(2, 12), q: r.int(2, 15), s: r.int(2, 20) }),
      work: v => ({ d: v.q - v.p, x: (v.q - v.p) * v.s, e: P(v.q - v.p) }),
      when: v => v.p !== v.q,
      explanation: S`The integrand $Q_x - P_y$ is $@q - @p = @d$. So the value is $@e \cdot @s = @x$.`,
      slips: [
        [v => -v.x, 'You subtracted in the wrong order. Start with the derivative of the coefficient of dy in x.'],
        [v => (v.p + v.q) * v.s, 'Green’s theorem takes the difference of the two partial derivatives.']
      ]
    },
    {
      question: S`Find the circulation of the vortex field $\left\langle\frac{-@cy}{x^2+y^2},\frac{@cx}{x^2+y^2}\right\rangle$ counterclockwise around the circle of radius $@r$ centered at the origin, to 2 decimals.`,
      first: { k: 1, r: 5 },
      draw: r => ({ k: r.int(1, 12), r: r.int(2, 12) }),
      work: (v, w) => ({ c: w.lead(v.k), t: 2 * v.k, x: w.round(2 * Math.PI * v.k, 2) }),
      explanation: S`On this circle the field points along the path and has the size $\frac{@k}{@r}$. The path has the length $2\pi \cdot @r$. The product is $@t\pi \approx @x$, and the radius cancels.`,
      check: v => Math.abs(2 * Math.PI * v.k - v.x) < 0.0051,
      slips: [
        [v => 0, 'The field is not defined at the origin, which lies inside the circle. Parametrize the circle instead.'],
        [(v, w) => w.round(2 * Math.PI * v.k * v.r, 2), 'The field gets weaker as the circle grows. Put the radius into the field and the path.']
      ]
    },
    {
      question: S`Find the outward flux of $\langle @cx^3,@cy^3,@cz^3\rangle$ through the unit sphere, to 2 decimals.`,
      first: { k: 1 },
      draw: r => ({ k: r.int(2, 30) }),
      work: (v, w) => ({ c: w.lead(v.k), d: 3 * v.k, n: 12 * v.k, x: w.round((12 * Math.PI * v.k) / 5, 2) }),
      hint: S`<p>Integrate the divergence in spherical coordinates.</p>`,
      explanation: S`The divergence $@dr^2$ integrates over the ball to $\frac{@n\pi}{5} \approx @x$.`,
      check: v => Math.abs(3 * v.k * 4 * Math.PI / 5 - v.x) < 0.0051,
      slips: [
        [(v, w) => w.round(4 * Math.PI * v.k, 2), 'The divergence is not constant inside the ball. Integrate it over the radius.'],
        [(v, w) => w.round((4 * Math.PI * v.k) / 5, 2), 'Each of the three components adds to the divergence.']
      ]
    },
    {
      question: S`$\nabla\times\mathbf F=\langle0,0,@c\rangle$. Find the circulation around a triangle in the plane $z=1$ with vertices $(0,0,1),(@a,0,1),(0,@b,1)$, counterclockwise from above.`,
      first: { c: 3, a: 4, b: 2 },
      draw: r => ({ c: r.int(2, 9), a: r.int(2, 9), b: r.int(2, 9) }),
      work: (v, w) => ({ A: w.round((v.a * v.b) / 2, 1), x: w.round((v.c * v.a * v.b) / 2, 1) }),
      hint: S`<p>Take the flux of the curl through the flat triangle.</p>`,
      explanation: S`The curl component times the area of the triangle is $@c \cdot @A = @x$.`,
      slips: [
        [v => v.c * v.a * v.b, 'That uses the area of a rectangle. The triangle covers half of it.'],
        [v => v.A, 'That is the area of the triangle. Multiply it by the component of the curl.']
      ]
    },
    {
      question: S`Find the upward flux of $\langle x,y,z+@c\rangle$ through the paraboloid $z=@h-x^2-y^2$, $z\ge0$, to 2 decimals.`,
      first: { c: 2, h: 1 },
      draw: r => ({ c: r.int(2, 9), h: r.int(1, 6) }),
      work: (v, w) => ({ i: w.round(1.5 * v.h * v.h, 1), j: v.c * v.h, n: w.round(1.5 * v.h * v.h + v.c * v.h, 1), x: w.round(Math.PI * (1.5 * v.h * v.h + v.c * v.h), 2) }),
      explanation: S`The divergence is 3, and the solid below the paraboloid has the volume $\frac{\pi \cdot @h^2}{2}$. So the closed flux is $@i\pi$. The lid $z=0$ with $\mathbf n=-\mathbf k$ gives $-@j\pi$. The curved flux is $@i\pi+@j\pi = @n\pi\approx @x$.`,
      check: v => Math.abs(Math.PI * (1.5 * v.h * v.h + v.c * v.h) - v.x) < 0.0051,
      slips: [
        [(v, w) => w.round(Math.PI * v.i, 2), 'That is the flux through the closed surface. Remove the flux through the flat lid.'],
        [(v, w) => w.round(Math.PI * (v.i - v.j), 2), 'The outward normal of the lid points down, so its flux is negative. Subtracting it adds.']
      ]
    },
    {
      question: S`A field has $\nabla\cdot\mathbf F=0$ between two spheres. The outward flux through the inner sphere is $@a$. Find the outward flux through the outer sphere.`,
      first: { a: 11 },
      draw: r => ({ a: r.int(2, 90) }),
      work: v => ({ x: v.a }),
      explanation: S`The shell has zero total outflow, so the outer flux equals the inner flux, which is @x.`,
      check: v => v.x === v.a,
      slips: [
        [v => 0, 'The net flux out of the shell is zero, so the outward flux through the outer sphere equals the outward flux through the inner sphere.'],
        [v => -v.a, 'Both fluxes are measured outward from the center, so they have the same sign.']
      ]
    },
    {
      question: S`Find the flux of $@c\mathbf r/|\mathbf r|^3$ outward through the surface of the cube $[-@a,@a]^3$, to 2 decimals.`,
      first: { k: 1, a: 1 },
      draw: r => ({ k: r.int(2, 12), a: r.int(1, 6) }),
      work: (v, w) => ({ c: w.lead(v.k), n: 4 * v.k, x: w.round(4 * Math.PI * v.k, 2) }),
      explanation: S`A small sphere around the origin has flux $@n\pi$, and the region between has zero divergence. So the cube also gives $@n\pi\approx @x$.`,
      check: v => Math.abs(4 * Math.PI * v.k - v.x) < 0.0051,
      slips: [
        [v => 0, 'The field is not defined at the center of the cube, so the divergence theorem does not apply to the whole cube.'],
        [(v, w) => w.round(2 * Math.PI * v.k, 2), 'The surface surrounds the source completely. The flux through a whole sphere carries the factor four times pi.']
      ]
    },
    {
      question: S`Let $\mathbf F=@c\langle z,x,y\rangle$ and $C$ the boundary of the triangle with vertices $(@a,0,0),(0,@a,0),(0,0,@a)$, counterclockwise seen from the side of $(@a,@a,@a)$. Find the circulation.`,
      first: { k: 1, a: 1 },
      draw: r => ({ k: r.int(1, 6), a: r.int(2, 8) }),
      work: (v, w) => ({ c: w.lead(v.k), d: v.k, s: v.a * v.a, x: w.round(1.5 * v.k * v.a * v.a, 1), j: w.round((v.a * v.a) / 2, 1) }),
      hint: S`<p>Use Stokes on the flat triangle.</p>`,
      explanation: S`The curl is $\langle @d,@d,@d\rangle$. On each of the three coordinate planes the triangle projects to the area $@j$, so the flux of the curl is $3 \cdot @d \cdot @j = @x$.`,
      check: v => Math.abs(3 * v.k * v.a * v.a / 2 - v.x) < 1e-9,
      slips: [
        [v => v.k * v.j, 'All three components of the curl carry flux through this slanted triangle.'],
        [v => 2 * v.x, 'The triangle is half of a parallelogram. Check the area that you used.']
      ]
    },
    {
      question: S`Use $\frac12\oint x\,dy-y\,dx$ to find the area enclosed by $x=@a\cos t$, $y=@b\sin t$, to 2 decimals.`,
      first: { a: 2, b: 5 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: (v, w) => ({ n: v.a * v.b, x: w.round(Math.PI * v.a * v.b, 2) }),
      when: v => v.a !== v.b,
      explanation: S`The integrand equals $@n$, so half of its integral over a turn is $@n\pi \approx @x$.`,
      check: v => Math.abs(Math.PI * v.a * v.b - v.x) < 0.0051,
      slips: [
        [(v, w) => w.round(2 * Math.PI * v.n, 2), 'The formula has a factor of one half in front of the integral.'],
        [(v, w) => w.round(Math.PI * (v.a + v.b), 2), 'The two semi-axes multiply each other in the area of an ellipse.']
      ]
    }
  ];
})();
