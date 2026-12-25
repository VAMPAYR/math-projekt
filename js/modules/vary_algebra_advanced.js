/* Problems of Advanced Algebra that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs algebra-advanced tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};

  /* The forms in which a learner may type two solutions of opposite sign, and a product of two brackets. */
  const plusMinus = k => [`${k}, -${k}`, `-${k}, ${k}`, `${k},-${k}`, `-${k},${k}`];
  const brackets = (p, q) => [`(x+${p})(x+${q})`, `(x+${q})(x+${p})`];
  /* x^2 - x + 1 and its relatives: the other factor when x^3 ± k^3 is divided by x ± k. */
  const quadratic = (k, e) => `x^2${e > 0 ? '-' : '+'}${k === 1 ? '' : k}x+${k * k}`;
  const spaced = text => text.replace(/(?!^)([+-])/g, ' $1 ');

  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

  numbers['algebra-advanced::polynomials-factoring'] = [
    {
      question: 'Factor $x^2 - @s$:',
      first: { k: 5 },
      draw: r => ({ k: r.int(2, 15) }),
      work: v => ({ s: v.k * v.k }),
      accept: v => [`(x-${v.k})(x+${v.k})`, `(x+${v.k})(x-${v.k})`],
      explanation: 'Difference of squares: $(x-@k)(x+@k)$.',
      check: v => [2, 7].every(x => x * x - v.s === (x - v.k) * (x + v.k)),
      slips: [[v => `(x-${v.k})^2`, 'That square has a middle term when you expand it. A difference of squares needs two brackets with opposite signs.']]
    },
    {
      question: 'Factor out the GCF: $@ax^3 + @bx^2$:',
      first: { a: 4, m: 2 },
      draw: r => ({ a: r.int(2, 9), m: r.int(2, 9) }),
      work: v => ({ b: v.a * v.m }),
      accept: v => [`${v.a}x^2(x+${v.m})`],
      explanation: 'GCF = $@ax^2$. $@ax^2(x + @m)$.',
      check: v => [2, 5].every(x => v.a * x ** 3 + v.b * x * x === v.a * x * x * (x + v.m)),
      slips: [[v => `${v.a}(x^3+${v.m}x^2)`, 'You factored out the number only. Both terms also share powers of $x$.']]
    },
    {
      question: 'Factor $x^2 + @bx + @c$:',
      first: { p: 2, q: 3 },
      draw: r => ({ p: r.int(2, 8), q: r.int(3, 9) }),
      work: v => ({ b: v.p + v.q, c: v.p * v.q }),
      when: v => v.q > v.p,
      accept: v => brackets(v.p, v.q),
      explanation: S`$@p \times @q = @c$, $@p + @q = @b$. $(x+@p)(x+@q)$.`,
      check: v => [2, 5].every(x => x * x + v.b * x + v.c === (x + v.p) * (x + v.q)),
      slips: [[v => `(x+1)(x+${v.c})`, 'Those numbers give the right product. Their sum must also equal $@b$.']]
    },
    {
      question: 'Factor $x^3 @s$:',
      first: { k: 3, e: 1 },
      draw: r => ({ k: r.int(2, 6), e: r.sign() }),
      work: (v, w) => ({ s: w.plus(v.e * v.k ** 3), o: v.e > 0 ? '+' : '-', p: w.plus(v.e * v.k), m: w.plus(-v.e * v.k), n: v.k * v.k }),
      accept: v => { const a = v.e > 0 ? '+' : '-'; const b = v.e > 0 ? '-' : '+'; return [`(x${a}${v.k})(x^2${b}${v.k}x+${v.k * v.k})`, `(x^2${b}${v.k}x+${v.k * v.k})(x${a}${v.k})`]; },
      explanation: '$x^3 @o @k^3 = (x @p)(x^2 @mx + @n)$.',
      check: v => [2, 7].every(x => x ** 3 + v.e * v.k ** 3 === (x + v.e * v.k) * (x * x - v.e * v.k * x + v.k * v.k)),
      slips: [[v => `(x${v.e > 0 ? '+' : '-'}${v.k})^3`, 'The cube of a bracket has middle terms when you expand it. Use the factoring pattern for two cubes.']]
    },
    {
      question: 'What is the degree of $@ax^@m + @bx^2 - x + @c$?',
      first: { a: 3, m: 4, b: 2, c: 7 },
      draw: r => ({ a: r.int(2, 9), m: r.int(3, 9), b: r.int(2, 9), c: r.int(1, 12) }),
      work: v => ({ x: v.m }),
      explanation: 'Highest power of $x$ is $@x$.',
      check: v => v.x === Math.max(v.m, 2, 1, 0),
      slips: [[v => v.a, 'That is a coefficient. The degree is the largest exponent on $x$.']]
    },
    {
      question: 'Divide $x^3 @n$ by $x @k$. Quotient:',
      first: { j: 1, e: 1 },
      draw: r => ({ j: r.int(1, 6), e: r.sign() }),
      work: (v, w) => ({ n: w.plus(v.e * v.j ** 3), k: w.plus(v.e * v.j), m: v.j === 1 ? (v.e > 0 ? '- x' : '+ x') : `${w.plus(-v.e * v.j)}x`, s: v.j * v.j, t: v.e > 0 ? 'Sum' : 'Difference' }),
      accept: v => [quadratic(v.j, v.e), spaced(quadratic(v.j, v.e))],
      explanation: '$x^3 @n = (x @k)(x^2 @m + @s)$. @t of cubes.',
      check: v => [2, 7].every(x => x ** 3 + v.e * v.j ** 3 === (x + v.e * v.j) * (x * x - v.e * v.j * x + v.s)),
      slips: [[v => quadratic(v.j, -v.e), 'Multiply your quotient by the divisor. The middle terms do not cancel, so check the sign of the $x$ term.']]
    },
    {
      question: 'How many roots (counting multiplicity) does a degree-@n polynomial have?',
      first: { n: 5 },
      draw: r => ({ n: r.int(3, 12) }),
      work: v => ({ x: v.n }),
      explanation: 'Fundamental theorem of algebra: a degree-$n$ polynomial has exactly $n$ roots (counting multiplicity, including complex). Here that number is $@x$.',
      check: v => v.x === v.n,
      slips: [[v => v.n - 1, 'That is the largest number of turning points. The question asks for roots.']]
    },
    {
      question: 'If $f(x) = x^4 - @f$, find all real roots:',
      first: { k: 1 },
      draw: r => ({ k: r.int(1, 7) }),
      work: v => ({ s: v.k * v.k, f: v.k ** 4 }),
      accept: v => plusMinus(v.k),
      explanation: S`$x^4 - @f = (x^2-@s)(x^2+@s) = (x-@k)(x+@k)(x^2+@s)$. Real roots: $\pm @k$.`,
      check: v => [v.k, -v.k].every(x => x ** 4 - v.f === 0),
      slips: [[v => `${v.k}`, 'There is a second real root. An even power gives the same value for a negative input.']]
    },
    {
      question: 'The remainder when $x^3 + @bx - @c$ is divided by $(x - @a)$:',
      first: { a: 1, b: 2, c: 1 },
      draw: r => ({ a: r.int(1, 4), b: r.int(2, 9), c: r.int(1, 9) }),
      work: v => ({ t: v.a ** 3, m: v.a * v.b, x: v.a ** 3 + v.a * v.b - v.c }),
      explanation: 'Remainder theorem: $f(@a) = @t + @m - @c = @x$.',
      slips: [[v => -v.t - v.m - v.c, 'You used $-@a$. The divisor $x - @a$ is zero when $x = @a$.']]
    },
    {
      question: 'Synthetic division of $x^3 + @ax^2 - @px - @c$ by $(x - @r)$ gives remainder:',
      first: { a: 2, b: 1, c: 2, r: 1 },
      draw: r => ({ a: r.int(2, 6), b: r.int(1, 6), c: r.int(1, 9), r: r.int(1, 3) }),
      work: (v, w) => { const x = v.r ** 3 + v.a * v.r * v.r - v.b * v.r - v.c; return { p: w.lead(v.b), t: v.r ** 3, u: v.a * v.r * v.r, q: v.b * v.r, x, z: x === 0 ? ' No remainder.' : '' }; },
      explanation: '$f(@r) = @t + @u - @q - @c = @x$.@z',
      slips: [[v => -(v.r ** 3) + v.a * v.r * v.r + v.b * v.r - v.c, 'You tested $-@r$. Use the value that makes the divisor zero.']]
    },
    {
      question: S`$x^2 + bx @s = (x @p)(x @q)$ for every $x$. What is $b$?`,
      first: { c: 7, d: -4 },
      draw: r => ({ c: r.sign() * r.int(2, 12), d: r.sign() * r.int(2, 12) }),
      work: (v, w) => ({ p: w.plus(v.c), q: w.plus(v.d), s: w.plus(v.c * v.d), x: v.c + v.d }),
      when: v => v.c !== v.d && v.x !== 0,
      explanation: S`Multiplying out gives two terms with $x$, so $b$ is the sum of the two numbers: $b = @c @q = @x$.`,
      slips: [
        [v => v.c * v.d, 'That is the constant term. The middle term needs the sum.'],
        [v => -v.x, 'The size is right. Check the signs of the two numbers.']
      ]
    },
    {
      question: 'Leading coefficient of $-@ax^3 + @bx^2 + @c$:',
      first: { a: 5, b: 2, c: 1 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 9), c: r.int(1, 9) }),
      work: v => ({ x: -v.a }),
      explanation: 'Leading coefficient is the coefficient of the highest-degree term: $-@a$.',
      check: v => v.x === -v.a,
      slips: [
        [v => v.a, 'Keep the sign. The minus belongs to the coefficient.'],
        [v => 3, 'That is the degree. The question asks for the number in front of the highest power.']
      ]
    },
    {
      question: 'If $f(x) = x^3 - @ax^2 + @bx - @c$, then $f(1) =$?',
      first: { a: 6, b: 11, c: 6 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 12), c: r.int(2, 9) }),
      work: v => { const x = 1 - v.a + v.b - v.c; return { x, z: x === 0 ? ' So $x = 1$ is a root.' : '' }; },
      explanation: '$1 - @a + @b - @c = @x$.@z',
      slips: [[v => -1 - v.a - v.b - v.c, 'You put in $-1$. Replace each $x$ with $1$.']]
    },
    {
      question: S`What is the constant term of $(x @p)(x @q)(x @s)$?`,
      first: { a: 2, b: -5, c: 3 },
      draw: r => ({ a: r.sign() * r.int(1, 9), b: r.sign() * r.int(1, 9), c: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ p: w.plus(v.a), q: w.plus(v.b), s: w.plus(v.c), l: [v.a, v.b, v.c].map(n => (n < 0 ? `(${n})` : String(n))).join(S` \cdot `), x: v.a * v.b * v.c }),
      when: v => new Set([v.a, v.b, v.c]).size === 3,
      explanation: S`Multiply the three numbers: $@l = @x$. Every other product contains an $x$.`,
      slips: [
        [v => -v.x, 'Count the minus signs. An odd number of them gives a negative product.'],
        [v => v.a + v.b + v.c, S`That sum is the coefficient of $x^2$. The constant term is a product.`]
      ]
    },
    {
      question: S`What is the coefficient of $x^2$ in $(x @p)(x^2 @q + @c)$?`,
      first: { a: 3, b: -5, c: 7 },
      draw: r => ({ a: r.sign() * r.int(2, 9), b: r.sign() * r.int(2, 9), c: r.int(1, 12) }),
      work: (v, w) => ({ p: w.plus(v.a), q: `${w.plus(v.b)}x`, m: w.plus(v.b), x: v.a + v.b }),
      when: v => v.x !== 0 && v.a !== v.b,
      hint: S`<p>Two products contribute to $x^2$.</p>`,
      explanation: S`$x^2$ comes from $x$ times $@bx$ and from $@a$ times $x^2$. The coefficient is $@a @m = @x$.`,
      slips: [
        [v => v.b, S`You found only the product of $x$ and $@bx$. The number in the first bracket also multiplies $x^2$.`],
        [v => v.a * v.b, S`That product belongs to the term with $x$.`]
      ]
    },
    {
      question: 'How many turning points can a degree-@n polynomial have at most?',
      first: { n: 4 },
      draw: r => ({ n: r.int(3, 12) }),
      work: v => ({ x: v.n - 1 }),
      explanation: 'At most $@n - 1 = @x$ turning points.',
      slips: [[v => v.n, 'That is the largest number of roots. A polynomial has fewer turning points than that.']]
    },
    {
      question: S`Factor $@ax^2 @m @k$:`,
      first: { p: 3, q: -2, s: 5 },
      draw: r => ({ p: r.int(2, 5), q: r.sign() * r.int(1, 7), s: r.sign() * r.int(1, 7) }),
      work: (v, w) => {
        const b = v.p * v.s + v.q;
        return { a: v.p, b, c: v.q * v.s, i: v.p * v.s, j: v.q, m: `${b < 0 ? '-' : '+'} ${w.lead(Math.abs(b))}x`, k: w.plus(v.q * v.s), f: `(${v.p}x ${w.plus(v.q)})(x ${w.plus(v.s)})`, n: v.p * v.q * v.s };
      },
      when: v => v.b !== 0 && gcd(v.p, v.q) === 1,
      accept: v => [v.f.replace(/ /g, ''), `(x${v.s < 0 ? '-' : '+'}${Math.abs(v.s)})(${v.p}x${v.q < 0 ? '-' : '+'}${Math.abs(v.q)})`],
      explanation: S`The numbers $@i$ and $@j$ have the product $@n$ and the sum $@b$. Split the middle term with them and factor by grouping. The result is $@f$.`,
      check: v => [2, 5].every(x => (v.p * x + v.q) * (x + v.s) === v.a * x * x + v.b * x + v.c),
      slips: [
        [v => `(${v.p}x${v.s < 0 ? '-' : '+'}${Math.abs(v.s)})(x${v.q < 0 ? '-' : '+'}${Math.abs(v.q)})`, 'The first and the last term fit. Multiply out and look at the middle term.'],
        [v => `(${v.p}x${v.q < 0 ? '+' : '-'}${Math.abs(v.q)})(x${v.s < 0 ? '+' : '-'}${Math.abs(v.s)})`, 'The middle term gets the wrong sign. Swap both signs.']
      ]
    },
    {
      question: S`What is the degree of $(x^@a + 1)^@b(x^@c - 2)$?`,
      first: { a: 3, b: 4, c: 2 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 6), c: r.int(2, 9) }),
      work: v => ({ p: v.a * v.b, x: v.a * v.b + v.c }),
      explanation: S`The first factor has the degree $@a \cdot @b = @p$, and the second has the degree @c. The product has the degree $@p + @c = @x$.`,
      slips: [
        [v => v.a + v.b + v.c, 'A power of a bracket multiplies the exponents inside and outside.'],
        [v => v.a * v.b * v.c, 'The degrees of two factors add. They do not multiply.']
      ]
    },
    {
      question: 'Multiplicity of root $x = @r$ in $(x-@r)^@m(x+@s)$:',
      first: { r: 2, m: 3, s: 1 },
      draw: r => ({ r: r.int(2, 9), m: r.int(2, 8), s: r.int(1, 9) }),
      work: v => ({ x: v.m }),
      explanation: 'Exponent on $(x-@r)$: multiplicity $@x$.',
      check: v => v.x === v.m,
      slips: [[v => v.m + 1, 'That is the degree of the whole product. Multiplicity counts only the factor $(x - @r)$.']]
    },
    {
      question: 'Synthetic division of $x^3 - @ax^2 + @px - @c$ by $(x - @r)$: remainder:',
      first: { a: 2, b: 1, c: 3, r: 1 },
      draw: r => ({ a: r.int(2, 6), b: r.int(1, 6), c: r.int(1, 9), r: r.int(1, 3) }),
      work: (v, w) => ({ p: w.lead(v.b), t: v.r ** 3, u: v.a * v.r * v.r, q: v.b * v.r, x: v.r ** 3 - v.a * v.r * v.r + v.b * v.r - v.c }),
      explanation: '$f(@r) = @t - @u + @q - @c = @x$.',
      slips: [[v => -v.c, 'You read the constant term as the remainder. Bring each product down the row until the last column.']]
    },
    {
      question: S`Factor by grouping: $x^3 @m + @bx @k$`,
      first: { a: 4, b: 7 },
      draw: r => ({ a: r.sign() * r.int(2, 9), b: r.int(2, 9) }),
      work: (v, w) => ({ m: `${w.plus(v.a)}x^2`, k: w.plus(v.a * v.b), p: w.plus(v.a) }),
      when: v => v.b !== -v.a,
      accept: v => { const g = `(x${v.a < 0 ? '-' : '+'}${Math.abs(v.a)})`; return [`(x^2+${v.b})${g}`, `${g}(x^2+${v.b})`]; },
      explanation: S`$x^2(x @p) + @b(x @p)$ has the common factor $(x @p)$. The result is $(x^2 + @b)(x @p)$.`,
      check: v => [2, 5].every(x => (x * x + v.b) * (x + v.a) === x ** 3 + v.a * x * x + v.b * x + v.a * v.b),
      slips: [[v => `(x^2${v.a < 0 ? '-' : '+'}${Math.abs(v.a)})(x+${v.b})`, S`You swapped the two numbers. Multiply out and compare the term with $x^2$.`]]
    },
    {
      question: S`$x = @r$ is a zero of $x^2 - @sx + k$. What is $k$?`,
      first: { r: 3, q: 8 },
      draw: r => ({ r: r.int(2, 9), q: r.int(1, 12) }),
      work: v => ({ s: v.r + v.q, t: v.r * v.r, u: (v.r + v.q) * v.r, x: v.r * v.q }),
      when: v => v.r !== v.q,
      hint: S`<p>A zero makes the whole polynomial equal to 0.</p>`,
      explanation: S`Put in $x = @r$: $@t - @u + k = 0$. So $k = @u - @t = @x$.`,
      slips: [
        [v => -v.x, S`Check the sign when you bring the numbers to the other side.`],
        [v => v.q, S`That is the other zero. The constant term is the product of both zeros.`]
      ]
    },
    {
      question: S`A polynomial has the degree @n. The number $@a$ is a zero of multiplicity @i, and $@b$ is a zero of multiplicity @j. How many complex zeros are left, counted with multiplicity?`,
      first: { a: 2, b: -5, i: 3, j: 2, x: 4 },
      draw: r => ({ a: r.int(1, 9), b: r.int(-9, -1), i: r.int(2, 4), j: r.int(2, 4), x: r.int(2, 8) }),
      work: v => ({ n: v.i + v.j + v.x }),
      explanation: S`A polynomial of degree @n has exactly @n complex zeros, counted with multiplicity. So $@n - @i - @j = @x$ are left.`,
      slips: [
        [v => v.n - 2, 'Each zero counts as often as its multiplicity says. You counted each one once.'],
        [v => v.n, 'That is the number of all zeros. Take away the ones you already know.']
      ]
    },
    {
      question: S`Work out $@a^2 - @b^2$ without squaring either number.`,
      first: { b: 47, d: 6 },
      draw: r => ({ b: r.int(12, 95), d: r.int(1, 10) }),
      work: v => ({ a: v.b + v.d, s: 2 * v.b + v.d, x: v.d * (2 * v.b + v.d) }),
      when: v => v.s % 10 === 0 && v.d > 1,
      hint: S`<p>Use $a^2 - b^2 = (a - b)(a + b)$.</p>`,
      explanation: S`$@a^2 - @b^2 = (@a - @b)(@a + @b) = @d \cdot @s = @x$.`,
      slips: [
        [v => v.d * v.d, S`$(a - b)^2$ is something else. Multiply the difference by the sum.`],
        [v => v.s, 'That is the sum. Multiply it by the difference.']
      ]
    },
    {
      question: 'Complex conjugate of $@a + @bi$:',
      first: { a: 3, b: 4 },
      draw: r => ({ a: r.int(1, 9), b: r.int(2, 9) }),
      accept: v => [`${v.a}-${v.b}i`, `${v.a} - ${v.b}i`],
      explanation: 'Conjugate: flip the sign of the imaginary part.',
      check: v => (v.a * v.a + v.b * v.b) > 0 && `${v.a}-${v.b}i`.startsWith(`${v.a}-`),
      slips: [[v => `-${v.a}-${v.b}i`, 'You changed both signs. The real part stays as it is.']]
    },
    {
      question: S`Factor $x^4 - @sx^2 + @p$ into linear factors.`,
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(1, 6), b: r.int(2, 9) }),
      work: v => ({ s: v.a * v.a + v.b * v.b, p: v.a * v.a * v.b * v.b, c: v.a * v.a, d: v.b * v.b }),
      when: v => v.a < v.b,
      accept: v => [`(x-${v.a})(x+${v.a})(x-${v.b})(x+${v.b})`],
      hint: S`<p>Write $u = x^2$ and factor the quadratic in $u$ first.</p>`,
      explanation: S`$x^4 - @sx^2 + @p = (x^2 - @c)(x^2 - @d)$. Both factors are differences of squares, so the result is $(x - @a)(x + @a)(x - @b)(x + @b)$.`,
      check: v => [0, 2, 5].every(x => (x * x - v.c) * (x * x - v.d) === x ** 4 - v.s * x * x + v.p),
      slips: [[v => `(x^2-${v.c})(x^2-${v.d})`, 'That is right so far. Both brackets are differences of squares, so factor them again.']]
    },
    {
      question: '$(@a+@bi)(@a-@bi) =$?',
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }),
      work: v => ({ p: v.a * v.a, q: v.b * v.b, x: v.a * v.a + v.b * v.b }),
      when: v => v.a !== v.b,
      explanation: '$@p + @q = @x$. Product of conjugates: $a^2 + b^2$.',
      slips: [[v => v.p - v.q, 'You subtracted the squares. The last term contains $i^2 = -1$, which changes its sign.']]
    },
    {
      question: S`What is the remainder when $x^3 + @ax^2 - @bx + @c$ is divided by $x + @d$?`,
      first: { a: 4, b: 3, c: 5, d: 2 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 9), c: r.int(1, 12), d: r.int(1, 4) }),
      work: v => ({ p: v.d ** 3, q: v.a * v.d * v.d, s: v.b * v.d, x: -(v.d ** 3) + v.a * v.d * v.d + v.b * v.d + v.c }),
      explanation: S`Put in $x = -@d$, because $x + @d$ is 0 there: $-@p + @q + @s + @c = @x$.`,
      slips: [
        [v => v.p + v.q - v.s + v.c, S`You put in $x = @d$. The divisor $x + @d$ is 0 at $x = -@d$.`],
        [v => v.c, 'The constant term is the remainder only when you divide by $x$.']
      ]
    },
    {
      question: S`A rectangle has the area $x^2 + @bx + @c$, and one side is $x + @p$. How long is the other side when $x = @v$?`,
      first: { p: 3, q: 8, v: 10 },
      draw: r => ({ p: r.int(1, 9), q: r.int(1, 12), v: r.int(2, 20) }),
      work: v => ({ b: v.p + v.q, c: v.p * v.q, x: v.v + v.q }),
      when: v => v.p !== v.q,
      explanation: S`$x^2 + @bx + @c = (x + @p)(x + @q)$, so the other side is $x + @q$. At $x = @v$ it is $@v + @q = @x$.`,
      slips: [
        [v => v.v + v.p, S`That is the side you already know, $x + @p$.`],
        [v => v.v + v.b, S`Factor the area. The number in the other side times @p must give @c.`]
      ]
    },
    {
      question: 'Conjugate pairs: if $@a - @bi$ is root, so is:',
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(1, 9), b: r.int(2, 9) }),
      accept: v => [`${v.a}+${v.b}i`, `${v.a} + ${v.b}i`],
      explanation: 'Complex roots come in conjugate pairs (for real coefficients).',
      check: v => `${v.a}+${v.b}i`.startsWith(`${v.a}+`) && v.b > 0,
      slips: [[v => `-${v.a}+${v.b}i`, 'A conjugate changes the sign of the imaginary part alone. Look at your real part.']]
    },
    {
      question: 'Two numbers add to $@s$ and multiply to $@p$. What is the larger one?',
      first: { a: 5, x: 9 },
      draw: r => ({ a: r.int(-9, 12), x: r.int(2, 15) }),
      work: v => ({ s: v.a + v.x, p: v.a * v.x, q: v.a < 0 ? `(${v.a})` : String(v.a) }),
      when: v => v.a < v.x && v.a !== 0 && v.s !== 0 && v.a !== 1,
      explanation: S`$@x \cdot @q = @p$ and $@x + @q = @s$. The two numbers are $@a$ and $@x$, and the larger one is $@x$.`,
      check: v => v.a + v.x === v.s && v.a * v.x === v.p,
      slips: [
        [v => v.a, 'That is the smaller one of the two.'],
        [v => -v.a, 'Check the signs of both numbers against the sum and the product.']
      ]
    },
    {
      question: S`Divide $@ax^2 @m @k$ by $x - @d$. What is the quotient?`,
      first: { a: 3, q: 5, d: 2 },
      draw: r => ({ a: r.int(2, 6), q: r.sign() * r.int(1, 9), d: r.int(2, 7) }),
      work: (v, w) => { const b = v.q - v.a * v.d; return { b, c: -v.d * v.q, m: `${b < 0 ? '-' : '+'} ${w.lead(Math.abs(b))}x`, k: w.plus(-v.d * v.q), f: `${v.a}x ${w.plus(v.q)}`, e: w.lead(v.q) }; },
      when: v => v.b !== 0,
      accept: v => [v.f.replace(/ /g, '')],
      explanation: S`$@ax \cdot (x - @d)$ takes care of $@ax^2$ and leaves $@ex @k$, which is $@q$ times $(x - @d)$. The quotient is $@f$, with no remainder.`,
      check: v => [3, 11].every(x => (v.a * x + v.q) * (x - v.d) === v.a * x * x + v.b * x + v.c),
      slips: [[v => `${v.a}x${v.b < 0 ? '-' : '+'}${Math.abs(v.b)}`, S`Subtract $@ax \cdot (x - @d)$ in full. It also changes the term with $x$.`]]
    },
    {
      question: S`How many different numbers does the rational root theorem allow as zeros of $x^3 + @ax^2 @m + @c$?`,
      first: { a: 2, b: -5, c: 12 },
      draw: r => ({ a: r.int(2, 9), b: r.sign() * r.int(2, 9), c: r.pick([4, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 30, 36]) }),
      work: (v, w) => { const list = Array.from({ length: v.c }, (_, i) => i + 1).filter(n => v.c % n === 0); return { m: `${w.plus(v.b)}x`, l: list.join(', '), n: list.length, x: 2 * list.length }; },
      explanation: S`The leading coefficient is 1, so every candidate divides @c. The positive divisors are @l. With both signs there are $2 \cdot @n = @x$ candidates.`,
      slips: [
        [v => v.n, 'Each divisor counts with both signs.'],
        [v => 3, 'That is the number of complex zeros. The theorem lists candidates for rational ones.']
      ]
    },
    {
      question: 'Find $k$ so that $x - @r$ is a factor of $x^3 - @ax^2 + kx - @c$.',
      first: { r: 3, a: 2, x: -1 },
      draw: r => ({ r: r.int(2, 4), a: r.int(2, 6), x: r.int(-6, 6) }),
      work: v => ({ c: v.r ** 3 - v.a * v.r * v.r + v.x * v.r, t: v.r ** 3, u: v.a * v.r * v.r }),
      when: v => v.x !== 0 && v.c >= 2,
      hint: '<p>The factor theorem turns this into one equation at $x = @r$.</p>',
      explanation: '$@t - @u + @rk - @c = 0$ gives $k = @x$.',
      slips: [[v => -v.x, 'Check the signs when you move the numbers to the other side of the equation.']]
    }
  ];

  numbers['algebra-advanced::quadratic-equations'] = [
    {
      question: 'Discriminant of $x^2 + @bx + @c = 0$:',
      first: { b: 6, c: 9 },
      draw: r => { const b = r.int(2, 10); return { b, c: r.pick([r.int(1, 12), b % 2 ? r.int(1, 12) : (b / 2) ** 2]) }; },
      work: v => { const x = v.b * v.b - 4 * v.c; return { s: v.b * v.b, f: 4 * v.c, x, z: x === 0 ? `Perfect square: $(x+${v.b / 2})^2 = 0$.` : x < 0 ? 'No real roots.' : 'Two real roots.' }; },
      explanation: '$@s - @f = @x$. @z',
      slips: [[v => v.s + v.f, 'You added the two parts. The formula is $b^2 - 4ac$.']]
    },
    {
      question: 'Solve $x^2 = @s$. List both solutions:',
      first: { k: 7 },
      draw: r => ({ k: r.int(2, 15) }),
      work: v => ({ s: v.k * v.k }),
      accept: v => plusMinus(v.k),
      explanation: S`$x = \pm @k$.`,
      check: v => [v.k, -v.k].every(x => x * x === v.s),
      slips: [[v => `${v.k}`, 'A negative number squared is positive too. List both solutions.']]
    },
    {
      question: 'Vertex of $y = x^2 - @bx + @c$ is at $x =$?',
      first: { x: 3, c: 5 },
      draw: r => ({ x: r.int(2, 9), c: r.int(1, 12) }),
      work: v => ({ b: 2 * v.x }),
      explanation: '$x = -b/2a = @b/2 = @x$.',
      slips: [
        [v => -v.x, 'Watch the sign in $-b/2a$. Here $b$ is negative.'],
        [v => v.b, 'You stopped at $-b$. Divide by $2a$ as well.']
      ]
    },
    {
      question: 'Sum of the roots of $@ax^2 - @bx + @c = 0$:',
      first: { a: 2, x: 5, c: 3 },
      draw: r => ({ a: r.int(2, 6), x: r.int(3, 9), c: r.int(1, 9) }),
      work: v => ({ b: v.a * v.x }),
      when: v => v.b * v.b > 4 * v.a * v.c,
      explanation: 'Vieta: sum $= -b/a = @b/@a = @x$.',
      slips: [
        [v => v.b, 'Divide by the leading coefficient, which is $@a$.'],
        [v => -v.x, 'Check the sign. The formula is $-b/a$, and $b$ is negative here.']
      ]
    },
    {
      question: S`Solve: $@ax^2 = @b$. What is the positive solution?`,
      first: { a: 3, x: 5 },
      draw: r => ({ a: r.int(2, 9), x: r.int(2, 12) }),
      work: v => ({ q: v.x * v.x, b: v.a * v.x * v.x }),
      explanation: S`$x^2 = \frac{@b}{@a} = @q$, so the positive solution is $x = \sqrt{@q} = @x$.`,
      slips: [
        [v => v.q, S`That is $x^2$. Take the square root.`],
        [v => Math.sqrt(v.b), S`Divide by @a before you take the square root.`]
      ]
    },
    {
      question: 'Sum of roots of $x^2 - @bx + @c = 0$:',
      first: { p: 2, q: 5 },
      draw: r => ({ p: r.int(1, 8), q: r.int(2, 9) }),
      work: v => ({ b: v.p + v.q, c: v.p * v.q, x: v.p + v.q }),
      when: v => v.q > v.p && v.b !== v.c,
      explanation: 'By Vieta: sum = $-(-@b)/1 = @x$. (Roots are $@p$ and $@q$.)',
      slips: [
        [v => -v.x, 'Check the sign. The sum is $-b/a$, and $b$ is negative here.'],
        [v => v.c, 'That is the product of the roots. The question asks for their sum.']
      ]
    },
    {
      question: S`What is the greatest whole number $c$ for which $x^2 - @bx + c = 0$ has two different real solutions?`,
      first: { b: 7 },
      draw: r => ({ b: r.int(3, 24) }),
      work: (v, w) => ({ q: v.b * v.b, d: w.round(v.b * v.b / 4, 2), x: Math.ceil(v.b * v.b / 4) - 1 }),
      explanation: S`The discriminant $@q - 4c$ must be positive, so $c \lt \frac{@q}{4}$, which is @d. The greatest whole number below that is @x.`,
      check: v => v.q - 4 * v.x > 0 && v.q - 4 * (v.x + 1) <= 0,
      slips: [
        [v => v.q / 4, 'At that value the discriminant is 0, and there is only one solution.'],
        [v => v.q - 1, S`The discriminant is $b^2 - 4ac$. Divide by 4 as well.`]
      ]
    },
    {
      question: 'The vertex of $y = (x-@h)^2 + @k$ is:',
      first: { h: 3, k: 5 },
      draw: r => ({ h: r.int(2, 9), k: r.int(1, 9) }),
      accept: v => [`(${v.h},${v.k})`, `${v.h}, ${v.k}`, `(${v.h}, ${v.k})`],
      explanation: 'Vertex form $y = (x-h)^2 + k$: vertex $(@h, @k)$.',
      check: v => (v.h - v.h) ** 2 + v.k === v.k,
      slips: [[v => `(-${v.h},${v.k})`, 'The form is $(x-h)^2$. Find the value of $x$ that makes the bracket zero.']]
    },
    {
      question: S`A parabola crosses the $x$-axis at $x = @p$ and $x = @q$. What is the $x$-coordinate of its vertex?`,
      first: { p: -3, q: 9 },
      draw: r => ({ p: r.int(-12, 6), q: r.int(1, 18) }),
      work: v => ({ s: v.p + v.q, l: v.p < 0 ? `${v.q} - ${-v.p}` : `${v.p} + ${v.q}`, x: (v.p + v.q) / 2 }),
      when: v => v.p < v.q && v.p !== 0 && v.s !== 0,
      explanation: S`The vertex lies halfway between the two zeros: $\frac{@l}{2} = @x$.`,
      slips: [
        [v => v.s, 'You added the two numbers. Halfway means half of the sum.'],
        [v => (v.q - v.p) / 2, 'That is the distance from the vertex to each zero. Add the zeros before you halve.']
      ]
    },
    {
      question: 'Solve: $x^2 - @s = 0$:',
      first: { k: 2 },
      draw: r => ({ k: r.int(2, 15) }),
      work: v => ({ s: v.k * v.k }),
      accept: v => plusMinus(v.k),
      explanation: S`$(x-@k)(x+@k) = 0$. $x = \pm @k$.`,
      check: v => [v.k, -v.k].every(x => x * x - v.s === 0),
      slips: [[v => `${v.s}, -${v.s}`, 'Those are values of $x^2$ before the square root. Find the numbers whose square is $@s$.']]
    },
    {
      question: S`One solution of $@ax^2 - @bx + @c = 0$ is $x = @r$. What is the other one?`,
      first: { a: 2, r: 3, q: 1 },
      draw: r => ({ a: r.int(2, 5), r: r.int(2, 6), q: r.int(1, 9) }),
      work: (v, w) => ({ b: v.a * v.r + v.q, c: v.r * v.q, f: w.frac(v.q, v.a), g: w.frac(v.r * v.q, v.a), x: v.q / v.a }),
      when: v => v.q !== v.a * v.r && v.q !== v.a,
      accept: (v, w) => (String(v.x).length <= 5 ? [w.slash(v.q, v.a), String(v.x)] : [w.slash(v.q, v.a)]),
      explanation: S`The two solutions multiply to $\frac{@c}{@a}$. Divide by the known one: $\frac{@c}{@a \cdot @r} = @f$.`,
      check: v => Math.abs(v.a * v.x * v.x - v.b * v.x + v.c) < 1e-9,
      slips: [
        [v => v.c / v.a, S`That is the product of both solutions. Divide it by @r.`],
        [v => v.q, S`Divide by the leading coefficient @a as well.`]
      ]
    },
    {
      question: 'Which number must you add to $x^2 + @bx$ to complete the square $(x+@h)^2$?',
      first: { h: 3 },
      draw: r => ({ h: r.int(2, 12) }),
      work: v => ({ b: 2 * v.h, x: v.h * v.h }),
      explanation: '$(@b/2)^2 = @x$. $x^2 + @bx + @x = (x+@h)^2$.',
      slips: [[v => v.h, 'That is half of the coefficient of $x$. One more step turns it into the number you add.']]
    },
    {
      question: S`For which $k$ does $@ax^2 + @bx + k = 0$ have exactly one real solution?`,
      first: { a: 2, m: 3 },
      draw: r => ({ a: r.int(2, 6), m: r.int(1, 6) }),
      work: v => ({ b: 2 * v.a * v.m, q: 4 * v.a * v.a * v.m * v.m, d: 4 * v.a, x: v.a * v.m * v.m }),
      hint: S`<p>One solution means that the discriminant is 0.</p>`,
      explanation: S`The discriminant must be 0: $@b^2 - 4 \cdot @a \cdot k = 0$. This gives $@dk = @q$ and $k = \frac{@q}{@d} = @x$.`,
      slips: [
        [v => v.q / 4, S`The product $4ac$ contains the leading coefficient @a. Divide by it too.`],
        [v => v.b / v.d, S`Square the middle coefficient first.`]
      ]
    },
    {
      question: S`What is the smallest value of $y = x^2 - @bx @s$?`,
      first: { h: 3, c: 4 },
      draw: r => ({ h: r.int(1, 9), c: r.sign() * r.int(1, 30) }),
      work: (v, w) => ({ b: 2 * v.h, q: v.h * v.h, s: w.plus(v.c), x: v.c - v.h * v.h }),
      when: v => v.x !== 0,
      explanation: S`$y = (x - @h)^2 - @q @s$. The square is never negative, so the smallest value is $-@q @s = @x$.`,
      slips: [
        [v => v.h, S`That is the $x$ at which the smallest value occurs. The question asks for $y$.`],
        [v => v.c, S`That is the value at $x = 0$. The vertex lies elsewhere.`]
      ]
    },
    {
      question: S`A ball is $h(t) = -5t^2 + @bt + @c$ meters high after $t$ seconds. What is its greatest height, in meters?`,
      first: { k: 2, c: 3 },
      draw: r => ({ k: r.int(1, 6), c: r.int(2, 30) }),
      work: v => ({ b: 10 * v.k, p: 5 * v.k * v.k, q: 10 * v.k * v.k, x: 5 * v.k * v.k + v.c }),
      explanation: S`The vertex is at $t = \frac{@b}{2 \cdot 5} = @k$. The height there is $-5 \cdot @k^2 + @b \cdot @k + @c = -@p + @q + @c = @x$ meters.`,
      slips: [
        [v => v.k, 'That is the time of the greatest height, in seconds. Put it into the formula.'],
        [v => v.p, 'The ball does not start on the ground. Add the height at the start.']
      ]
    },
    {
      question: 'Discriminant of $@ax^2 + @bx + @c$:',
      first: { a: 3, b: 2, c: 1 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 9), c: r.int(1, 6) }),
      work: v => { const x = v.b * v.b - 4 * v.a * v.c; return { s: v.b * v.b, f: 4 * v.a * v.c, x, z: x === 0 ? 'One repeated root.' : x < 0 ? 'No real roots.' : 'Two real roots.' }; },
      explanation: '$b^2 - 4ac = @s - @f = @x$. @z',
      slips: [[v => v.s + v.f, 'You added $4ac$. The discriminant subtracts it from $b^2$.']]
    },
    {
      question: S`A shop that sells $n$ lamps a day earns $P(n) = -n^2 + @bn - @c$ dollars. For which $n$ is the profit greatest?`,
      first: { x: 20, c: 150 },
      draw: r => ({ x: r.int(8, 60), c: 10 * r.int(3, 40) }),
      work: v => ({ b: 2 * v.x }),
      when: v => v.x * v.x > v.c,
      explanation: S`The vertex is at $n = \frac{@b}{2 \cdot 1} = @x$.`,
      slips: [
        [v => v.b, S`Divide by $2a$. Here the size of $a$ is 1, so halve the number.`],
        [v => v.x * v.x - v.c, 'That is the greatest profit in dollars. The question asks for the number of lamps.']
      ]
    },
    {
      question: 'You have @P m of fence for a rectangular garden. What is the largest area you can enclose, in square meters?',
      first: { s: 9 },
      draw: r => ({ s: r.int(3, 40) }),
      work: v => ({ P: 4 * v.s, h: 2 * v.s, x: v.s * v.s }),
      explanation: S`If one side is $x$, the other is $@h - x$, and the area is $A = @hx - x^2$. The vertex is at $x = @s$, so the best rectangle is a square with $@s \cdot @s = @x$ square meters.`,
      slips: [
        [v => v.h * v.h, S`Two sides that add to @h share the fence. Each of them is half of that.`],
        [v => v.s, 'That is the side of the best garden. The question asks for its area.']
      ]
    },
    {
      question: S`A parabola $y = a(x @p)^2 @s$ passes through the point $(@m, @n)$. What is $a$?`,
      first: { h: 3, k: 1, d: 2, x: -2 },
      draw: r => ({ h: r.sign() * r.int(1, 6), k: r.sign() * r.int(1, 9), d: r.pick([-3, -2, 2, 3, 4]), x: r.sign() * r.int(2, 5) }),
      work: (v, w) => ({ p: w.plus(-v.h), s: w.plus(v.k), m: v.h + v.d, q: v.d * v.d, n: v.x * v.d * v.d + v.k, t: v.x * v.d * v.d }),
      when: v => v.m !== 0,
      explanation: S`At $x = @m$ the bracket is $@d$, so $@n = a \cdot @q @s$. This gives $@qa = @t$ and $a = @x$.`,
      slips: [
        [v => v.t, S`Divide by the square of the bracket, which is @q.`],
        [v => v.t / v.d, 'Square the bracket before you divide.']
      ]
    },
    {
      question: 'For which $c$ is $x^2 - @bx + c$ the square of a binomial? Enter a fraction or decimal.',
      first: { b: 5 },
      draw: r => ({ b: r.int(3, 19) }),
      work: (v, w) => ({ x: w.round(v.b * v.b / 4, 2), h: w.frac(v.b, 2), f: w.frac(v.b * v.b, 4) }),
      explanation: S`Half of $-@b$ is $-@h$, and its square is $@f = @x$. Then $x^2 - @bx + @f = \left(x - @h\right)^2$.`,
      slips: [
        [(v, w) => w.round(v.b / 2, 2), 'That is half of the coefficient. Square it to get $c$.'],
        [v => v.b * v.b, 'You squared the whole coefficient. Halve it first, then square.']
      ]
    },
    {
      question: 'Vertex of $y = x^2 - @bx + @c$:',
      first: { h: 4, c: 12 },
      draw: r => ({ h: r.int(2, 8), c: r.int(1, 15) }),
      work: v => ({ b: 2 * v.h, s: v.h * v.h, p: 2 * v.h * v.h, y: v.c - v.h * v.h }),
      accept: v => [`(${v.h},${v.y})`, `(${v.h}, ${v.y})`],
      explanation: '$x = -(-@b)/(2) = @h$. $y = @s - @p + @c = @y$.',
      check: v => v.h * v.h - v.b * v.h + v.c === v.y,
      slips: [[v => `(${v.h},${v.c})`, 'The constant term is the height at $x = 0$. Put the vertex value of $x$ into the equation to find $y$.']]
    },
    {
      question: 'The $x$-coordinate of the vertex is $-b/(2a)$. For $y = @ax^2 + @bx + @c$, it is:',
      first: { a: 2, m: 1, c: 1 },
      draw: r => ({ a: r.int(2, 5), m: r.int(1, 6), c: r.int(1, 9) }),
      work: v => ({ b: 2 * v.a * v.m, x: -v.m }),
      explanation: S`$-@b/(2 \cdot @a) = @x$.`,
      slips: [[v => v.m, 'Keep the minus sign from $-b/(2a)$.']]
    },
    {
      question: S`How far apart are the two solutions of $x^2 @m @k = 0$ on the number line?`,
      first: { p: -2, q: 7 },
      draw: r => ({ p: r.int(-9, 6), q: r.int(1, 12) }),
      work: (v, w) => ({ m: `${v.p + v.q > 0 ? '-' : '+'} ${w.lead(Math.abs(v.p + v.q))}x`, k: w.plus(v.p * v.q), l: v.p < 0 ? `+ ${-v.p}` : `- ${v.p}`, x: v.q - v.p }),
      when: v => v.q - v.p >= 2 && v.p !== 0 && v.p + v.q !== 0,
      explanation: S`The solutions are $@p$ and $@q$. The distance is $@q @l = @x$.`,
      check: v => v.x === v.q - v.p,
      slips: [
        [v => Math.abs(v.p + v.q), 'You added the two solutions. A distance is a difference.'],
        [v => v.x * v.x, 'That is the discriminant. Its square root is the distance here.']
      ]
    },
    {
      question: S`The solutions of $x^2 - @sx @k = 0$ are $u$ and $v$. What is $u^2 + v^2$?`,
      first: { p: 2, q: 5 },
      draw: r => ({ p: r.sign() * r.int(1, 7), q: r.int(2, 11) }),
      work: (v, w) => ({ s: v.p + v.q, k: w.plus(v.p * v.q), c: v.p * v.q, d: (v.p + v.q) ** 2, e: w.plus(-2 * v.p * v.q), x: v.p * v.p + v.q * v.q }),
      when: v => v.s > 1 && v.p !== v.q,
      hint: S`<p>Expand $(u + v)^2$.</p>`,
      explanation: S`$u + v = @s$ and $uv = @c$. So $u^2 + v^2 = (u + v)^2 - 2uv = @s^2 @e = @x$.`,
      check: v => v.d - 2 * v.c === v.x,
      slips: [
        [v => v.d, S`$(u + v)^2$ also contains $2uv$. Take it away.`],
        [v => v.d - v.c, S`The product $uv$ enters twice.`]
      ]
    },
    {
      question: S`The line $y = @l$ meets the parabola $y = x^2$ at two points. What is the larger $x$-coordinate?`,
      first: { x: 6, q: 2 },
      draw: r => ({ x: r.int(2, 12), q: r.int(1, 9) }),
      work: (v, w) => { const m = v.x - v.q, b = v.x * v.q; return { m, b, l: `${w.lead(m)}x + ${b}`, n: `${m < 0 ? '+' : '-'} ${w.lead(Math.abs(m))}x - ${b}` }; },
      when: v => v.m !== 0,
      explanation: S`$x^2 = @l$ gives $x^2 @n = 0$, which factors into $(x - @x)(x + @q) = 0$. The larger solution is $x = @x$.`,
      check: v => v.x * v.x === v.m * v.x + v.b,
      slips: [
        [v => -v.q, 'That is the smaller solution.'],
        [v => v.x * v.x, S`That is the $y$-coordinate of the point. The question asks for $x$.`]
      ]
    },
    {
      question: S`Write $@ax^2 + @bx = @cx - @d$ in the form $ax^2 + bx + c = 0$. What is $b$?`,
      first: { a: 3, b: 5, c: 9, d: 2 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 15), c: r.int(2, 15), d: r.int(1, 20) }),
      work: v => ({ x: v.b - v.c }),
      when: v => v.b !== v.c,
      explanation: S`Subtract $@cx$ and add @d on both sides. The terms with $x$ give $b = @b - @c = @x$.`,
      slips: [
        [v => v.b + v.c, 'A term changes its sign when it moves to the other side.'],
        [v => v.b, S`The right side also has a term with $x$. Bring it to the left.`]
      ]
    },
    {
      question: 'Sum of roots times product of roots: for $x^2 - @sx + @t$: $(-b/a)(c/a) =$?',
      first: { p: 2, q: 3 },
      draw: r => ({ p: r.int(1, 6), q: r.int(2, 7) }),
      work: v => ({ s: v.p + v.q, t: v.p * v.q, x: (v.p + v.q) * v.p * v.q }),
      when: v => v.q > v.p,
      explanation: S`Sum $= @s$, product $= @t$. $@s \times @t = @x$.`,
      slips: [[v => v.s + v.t, 'You added the sum and the product. The question asks you to multiply them.']]
    },
    {
      question: S`Solve: $(x @p)^2 = @q$. What is the larger solution?`,
      first: { h: 4, r: 5 },
      draw: r => ({ h: r.sign() * r.int(1, 12), r: r.int(2, 12) }),
      work: (v, w) => ({ p: w.plus(-v.h), q: v.r * v.r, x: v.h + v.r, y: v.h - v.r }),
      when: v => v.x !== 0 && v.y !== 0,
      explanation: S`$x @p = @r$ or $x @p = -@r$. The solutions are $@x$ and $@y$, and the larger one is $@x$.`,
      check: v => (v.x - v.h) ** 2 === v.q && v.x > v.y,
      slips: [
        [v => v.y, 'That is the smaller solution.'],
        [v => v.r - v.h, S`Undo the number in the bracket with the opposite operation.`]
      ]
    },
    {
      question: 'A positive number and its square add to @n. What is the number?',
      first: { x: 8 },
      draw: r => ({ x: r.int(3, 25) }),
      work: v => ({ q: v.x * v.x, n: v.x * v.x + v.x, m: v.x + 1 }),
      hint: S`<p>Write the sentence as an equation, and bring it to the form $= 0$.</p>`,
      explanation: S`$x^2 + x - @n = 0$ factors into $(x - @x)(x + @m) = 0$. The positive solution is @x: $@q + @x = @n$.`,
      check: v => v.x * v.x + v.x === v.n,
      slips: [
        [v => v.m, S`Check the number: with its square it gives more than @n.`],
        [v => v.n / 2, 'The square is not equal to the number, so you cannot halve the sum.']
      ]
    },
    {
      question: 'Product of roots of $x^2 + @bx - @c = 0$:',
      first: { p: 2, q: 5 },
      draw: r => ({ p: r.int(2, 8), q: r.int(4, 12) }),
      work: v => ({ b: v.q - v.p, c: v.p * v.q, x: -v.p * v.q }),
      when: v => v.q - v.p >= 2,
      explanation: 'Vieta: product = $c/a = -@c$, so the answer is $@x$.',
      check: v => v.p * -v.q === v.x && v.p - v.q === -v.b,
      slips: [
        [v => v.c, 'The constant term is negative. Keep its sign in $c/a$.'],
        [v => -v.b, 'That is the sum of the roots. The product is $c/a$.']
      ]
    },
    {
      question: S`Solve: $x - @s\sqrt{x} + @p = 0$. What is the larger solution?`,
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(1, 7), b: r.int(2, 11) }),
      work: v => ({ s: v.a + v.b, p: v.a * v.b, x: v.b * v.b }),
      when: v => v.a < v.b,
      hint: S`<p>Write $u = \sqrt{x}$, so that $x = u^2$.</p>`,
      explanation: S`With $u = \sqrt{x}$ the equation reads $u^2 - @su + @p = 0$, or $(u - @a)(u - @b) = 0$. The larger value is $\sqrt{x} = @b$, so $x = @b^2 = @x$.`,
      slips: [
        [v => v.b, S`That is $\sqrt{x}$. Square it to get $x$.`],
        [v => v.a * v.a, 'That is the smaller solution.']
      ]
    },
    {
      question: S`$x^2 + bx + c = 0$ has the solutions $@p$ and $@q$. What is $b$?`,
      first: { p: -3, q: 8 },
      draw: r => ({ p: r.sign() * r.int(1, 12), q: r.sign() * r.int(1, 12) }),
      work: (v, w) => ({ s: v.p + v.q, l: w.plus(-v.p), m: w.plus(-v.q), x: -v.p - v.q, t: v.q < 0 ? `(${v.q})` : String(v.q) }),
      when: v => v.p < v.q && v.x !== 0,
      explanation: S`$(x @l)(x @m) = 0$ has these solutions. The solutions add to $@p + @t = @s$, and $b$ is the opposite of that sum: $b = @x$.`,
      slips: [
        [v => v.s, S`That is the sum of the solutions. In $x^2 + bx + c$ the coefficient $b$ has the opposite sign.`],
        [v => v.p * v.q, S`That is $c$, the product of the solutions.`]
      ]
    },
    {
      question: S`Solve: $x^2 @m - @c = 0$. What is the positive solution, to two decimals?`,
      first: { b: 3, c: 5 },
      draw: r => ({ b: r.sign() * r.int(2, 9), c: r.int(1, 15) }),
      work: (v, w) => { const d = v.b * v.b + 4 * v.c; return { m: `${w.plus(v.b)}x`, e: v.b * v.b, d, n: v.b < 0 ? `${-v.b}` : `-${v.b}`, y: Math.sqrt(d), x: w.round((-v.b + Math.sqrt(d)) / 2, 2) }; },
      when: v => Math.sqrt(v.d) % 1 !== 0,
      explanation: S`The discriminant is $@e + 4 \cdot @c = @d$, so $x = \frac{@n + \sqrt{@d}}{2} \approx @x$.`,
      slips: [
        [v => (v.b + v.y) / 2, S`The formula starts with $-b$. Change the sign of $b$.`],
        [v => -v.b + v.y, S`The whole numerator is divided by $2a$, which is 2 here.`]
      ]
    },
    {
      question: S`The numbers $1 + 2 + 3 + \ldots + n$ add to @s. What is $n$?`,
      first: { x: 12 },
      draw: r => ({ x: r.int(6, 50) }),
      work: v => ({ s: v.x * (v.x + 1) / 2, d: v.x * (v.x + 1), m: v.x + 1 }),
      hint: S`<p>The sum of the first $n$ whole numbers is $\frac{n(n + 1)}{2}$.</p>`,
      explanation: S`$\frac{n(n + 1)}{2} = @s$ gives $n^2 + n - @d = 0$, or $(n - @x)(n + @m) = 0$. A count is positive, so $n = @x$.`,
      check: v => v.x * (v.x + 1) / 2 === v.s,
      slips: [
        [v => v.m, S`Check it: $\frac{n(n + 1)}{2}$ is too large for that number.`],
        [v => Math.sqrt(v.s), S`You forgot the factor $\frac{1}{2}$ in the formula for the sum.`]
      ]
    },
    {
      question: 'A rectangle is @d cm longer than it is wide, and its area is @A square centimeters. How wide is it, in cm?',
      first: { d: 4, x: 8 },
      draw: r => ({ d: r.int(2, 12), x: r.int(3, 20) }),
      work: v => ({ l: v.x + v.d, A: v.x * (v.x + v.d) }),
      explanation: S`$x(x + @d) = @A$ gives $x^2 + @dx - @A = 0$, or $(x - @x)(x + @l) = 0$. A width is positive, so it is @x cm, and $@x \cdot @l = @A$.`,
      check: v => v.x * (v.x + v.d) === v.A,
      slips: [
        [v => v.l, 'That is the length. The question asks for the width.'],
        [v => (v.A - v.d) / 2, 'An area is a product of the two sides. Multiply width and length.']
      ]
    }
  ];

  numbers['algebra-advanced::exponents-logarithms'] = [
    {
      question: S`$\log_{10}(@v) =$?`,
      first: { x: 2 },
      draw: r => ({ x: r.int(2, 7) }),
      work: v => ({ v: 10 ** v.x }),
      explanation: '$10^@x = @v$.',
      check: v => Math.abs(Math.log10(v.v) - v.x) < 1e-9,
      slips: [[v => v.v / 10, 'You divided by $10$. A logarithm asks which power of $10$ gives the number.']]
    },
    {
      question: S`Simplify $\log_2(@v)$:`,
      first: { x: 5 },
      draw: r => ({ x: r.int(3, 10) }),
      work: v => ({ v: 2 ** v.x }),
      explanation: '$2^{@x} = @v$.',
      check: v => Math.abs(Math.log2(v.v) - v.x) < 1e-9,
      slips: [[v => v.v / 2, 'You halved the number. Ask which power of $2$ gives $@v$.']]
    },
    {
      question: S`Simplify $\log_b(b^@x)$:`,
      first: { x: 7 },
      draw: r => ({ x: r.int(2, 9) }),
      explanation: S`$\log_b(b^x) = x$. So $\log_b(b^@x) = @x$.`,
      check: v => Math.abs(Math.log(3 ** v.x) / Math.log(3) - v.x) < 1e-9
    },
    {
      question: S`If $\log_b(x) = @n$ and $b = @b$, then $x =$?`,
      first: { b: 4, n: 3 },
      draw: r => ({ b: r.int(2, 6), n: r.int(2, 4) }),
      work: v => ({ x: v.b ** v.n }),
      explanation: '$@b^@n = @x$.',
      slips: [[v => v.b * v.n, 'You multiplied the base by the logarithm. A logarithm is an exponent, so raise the base to it.']]
    },
    {
      question: S`$\ln(e^@x) =$?`,
      first: { x: 5 },
      draw: r => ({ x: r.int(2, 9) }),
      explanation: S`$\ln(e^x) = x$. So $\ln(e^@x) = @x$.`,
      check: v => Math.abs(Math.log(Math.exp(v.x)) - v.x) < 1e-9
    },
    {
      question: S`Write $\frac{@b^@m \cdot @b^@n}{@b^@k}$ as one power of @b. What is the exponent?`,
      first: { b: 7, m: 5, n: 4, k: 3 },
      draw: r => ({ b: r.int(2, 9), m: r.int(2, 9), n: r.int(2, 9), k: r.int(2, 9) }),
      work: v => ({ x: v.m + v.n - v.k }),
      when: v => v.x !== 0 && v.m !== v.n,
      explanation: S`Multiplying adds the exponents, and dividing subtracts them: $@m + @n - @k = @x$.`,
      slips: [
        [v => v.m * v.n - v.k, 'For a product of powers, add the exponents. You multiplied them.'],
        [v => v.m + v.n + v.k, 'Dividing by a power subtracts its exponent.']
      ]
    },
    {
      question: S`Solve: $\ln(x) = @n$. $x =$?`,
      first: { n: 3 },
      draw: r => ({ n: r.int(2, 7) }),
      work: (v, w) => ({ y: w.round(Math.exp(v.n), 2) }),
      accept: v => [`e^${v.n}`, v.y.toFixed(2)],
      explanation: S`$x = e^@n \approx @y$.`,
      check: v => Math.abs(Math.log(v.y) - v.n) < 0.01,
      slips: [[(v, w) => w.round(v.n * Math.E, 2), 'You multiplied by $e$. To undo a natural logarithm, raise $e$ to the power.']]
    },
    {
      question: S`Solve: $\log_2(x) + \log_2(@k) = @n$. $x =$?`,
      first: { j: 2, i: 3 },
      draw: r => ({ j: r.int(1, 4), i: r.int(1, 6) }),
      work: v => ({ k: 2 ** v.j, n: v.i + v.j, p: 2 ** (v.i + v.j), x: 2 ** v.i }),
      explanation: S`$\log_2(@kx) = @n$. $@kx = @p$. $x = @x$.`,
      slips: [[v => v.p - v.k, 'You subtracted $@k$. Two added logarithms combine into the logarithm of a product.']]
    },
    {
      question: '$@b^@n =$?',
      first: { b: 2, n: 3 },
      draw: r => ({ b: r.int(2, 9), n: r.int(2, 4) }),
      work: v => ({ f: Array(v.n).fill(v.b).join(S` \times `), x: v.b ** v.n }),
      explanation: '$@f = @x$.',
      slips: [[v => v.b * v.n, 'That multiplies the base by the exponent. The exponent counts how many times the base appears as a factor.']]
    },
    {
      question: 'Solve: $e^{@ax} = e^@r$. $x =$?',
      first: { a: 2, x: 3 },
      draw: r => ({ a: r.int(2, 7), x: r.int(2, 9) }),
      work: v => ({ p: v.a * v.x, r: v.a * v.x > 9 ? `{${v.a * v.x}}` : String(v.a * v.x) }),
      explanation: 'Equal bases: $@ax = @p$. $x = @x$.',
      slips: [[v => v.p - v.a, 'You subtracted $@a$. The exponent $@ax$ is a product, so divide.']]
    },
    {
      question: S`Solve: $\log_@b(x - @c) = @n$. $x =$?`,
      first: { b: 3, c: 1, n: 2 },
      draw: r => ({ b: r.int(2, 5), c: r.int(1, 9), n: r.int(2, 4) }),
      work: v => ({ p: v.b ** v.n, x: v.b ** v.n + v.c }),
      explanation: '$x - @c = @b^@n = @p$. $x = @x$.',
      slips: [
        [v => v.p, 'That is the value of $x - @c$. Add $@c$ to finish.'],
        [v => v.b * v.n + v.c, 'A logarithm is an exponent. Raise $@b$ to the power $@n$.']
      ]
    },
    {
      question: S`$\log_{10}(@v) =$?`,
      first: { x: 3 },
      draw: r => ({ x: r.int(2, 7) }),
      work: v => ({ v: 10 ** v.x }),
      explanation: S`$10^@x = @v$. So $\log_{10}(@v) = @x$.`,
      slips: [[v => v.x + 1, 'You counted all the digits. The exponent on $10$ matches the number of zeros.']]
    },
    {
      question: S`Solve: $@p^x = @q$. Give $x$ as a fraction.`,
      first: { b: 2, m: 2, n: 3 },
      draw: r => { const b = r.pick([2, 3, 5, 10]); return { b, m: r.int(2, b === 2 ? 5 : b === 3 ? 4 : 3), n: r.int(2, b === 2 ? 9 : b === 3 ? 6 : 4) }; },
      work: v => ({ p: v.b ** v.m, q: v.b ** v.n, x: v.n / v.m }),
      when: v => gcd(v.m, v.n) === 1,
      accept: (v, w) => (String(v.x).length <= 6 ? [w.slash(v.n, v.m), String(v.x)] : [w.slash(v.n, v.m)]),
      explanation: S`$@p = @b^@m$ and $@q = @b^@n$, so $@b^{@mx} = @b^@n$. The exponents are equal: $@mx = @n$, and $x = \frac{@n}{@m}$.`,
      slips: [
        [v => v.m / v.n, S`You turned the fraction over. Solve $@mx = @n$ for $x$.`],
        [v => v.q / v.p, 'You divided the numbers. Compare the exponents of the common base.']
      ]
    },
    {
      question: S`Change of base writes $\log_@x(@v)$ as $\ln(@v)$ divided by the natural logarithm of which number?`,
      first: { x: 2, n: 3 },
      draw: r => ({ x: r.int(2, 9), n: r.int(2, 3) }),
      work: v => ({ v: v.x ** v.n }),
      explanation: S`Change of base: $\log_b a = \frac{\ln a}{\ln b}$. Here $b = @x$.`,
      check: v => Math.abs(Math.log(v.v) / Math.log(v.x) - v.n) < 1e-9,
      slips: [[v => v.v, 'That number belongs above the fraction bar. The old base goes below it.']]
    },
    {
      question: S`$e^{\ln(@x)} =$?`,
      first: { x: 5 },
      draw: r => ({ x: r.int(2, 40) }),
      explanation: S`$e$ and $\ln$ are inverses. $e^{\ln @x} = @x$.`,
      check: v => Math.abs(Math.exp(Math.log(v.x)) - v.x) < 1e-9
    },
    {
      question: S`$@b^{\log_{@b} @n + @k} =$?`,
      first: { b: 3, n: 7, k: 2 },
      draw: r => ({ b: r.int(2, 6), n: r.int(3, 20), k: r.int(2, 3) }),
      work: v => ({ p: v.b ** v.k, x: v.n * v.b ** v.k }),
      when: v => v.b !== v.n && v.p !== v.n,
      explanation: S`$@b^{\log_{@b} @n} \cdot @b^{@k}$ has the same value. The first factor is @n and the second is @p, so the answer is $@n \cdot @p = @x$.`,
      slips: [
        [v => v.n + v.k, 'A sum in the exponent becomes a product of two powers.'],
        [v => v.n + v.p, 'The two powers are multiplied.']
      ]
    },
    {
      question: S`$\log_2(@a) + \log_2(@b) =$?`,
      first: { m: 3, n: 2 },
      draw: r => ({ m: r.int(2, 6), n: r.int(2, 5) }),
      work: v => ({ a: 2 ** v.m, b: 2 ** v.n, p: 2 ** (v.m + v.n), x: v.m + v.n }),
      when: v => v.m !== v.n,
      explanation: S`$\log_2(@a) = @m$, $\log_2(@b) = @n$. $@m + @n = @x$. Or: $\log_2(@p) = @x$.`,
      slips: [[v => v.m * v.n, 'You multiplied the two logarithms. The expression adds them.']]
    },
    {
      question: S`$\log_{@b} @m + \log_{@b} @n =$?`,
      first: { i: 0, b: 6, m: 4, n: 9 },
      draw: r => { const [b, m, n] = r.pick([[6, 4, 9], [6, 2, 18], [6, 3, 12], [10, 4, 25], [10, 5, 20], [10, 2, 50], [12, 8, 18], [12, 9, 16], [6, 8, 27], [6, 4, 54], [10, 8, 125], [10, 40, 25], [6, 16, 81], [6, 24, 54], [10, 16, 625], [10, 80, 125], [10, 32, 3125], [6, 32, 243], [15, 9, 25], [15, 27, 125]]); return r.sign() > 0 ? { i: 0, b, m, n } : { i: 0, b, m: n, n: m }; },
      work: v => ({ p: v.m * v.n, x: Math.round(Math.log(v.m * v.n) / Math.log(v.b)) }),
      explanation: S`$\log_{@b} @m + \log_{@b} @n = \log_{@b}(@m \cdot @n) = \log_{@b} @p$. Since $@b^{@x} = @p$, the value is @x.`,
      check: v => v.b ** v.x === v.m * v.n,
      slips: [
        [v => v.p, 'That is the number inside the logarithm. Ask which exponent gives it.'],
        [v => (v.m + v.n) / v.b, 'The sum of two logarithms belongs to a product, and a logarithm is an exponent.']
      ]
    },
    {
      question: S`Growth rate $@r\%$: multiplier is:`,
      first: { r: 5 },
      draw: r => ({ r: r.int(2, 45) }),
      work: (v, w) => ({ d: w.round(v.r / 100, 2), x: w.round(1 + v.r / 100, 2) }),
      explanation: '$1 + @d = @x$.',
      slips: [[v => v.d, 'That is the rate alone. The multiplier keeps the original amount too.']]
    },
    {
      question: 'The amount of a medicine in the blood halves every @h hours. The dose is @d mg. How many mg are left after @t hours?',
      first: { h: 6, k: 3, x: 25 },
      draw: r => ({ h: r.int(2, 12), k: r.int(2, 5), x: 5 * r.int(1, 12) }),
      work: v => ({ d: v.x * 2 ** v.k, t: v.h * v.k, p: 2 ** v.k }),
      when: v => v.d <= 1000,
      explanation: S`The amount halves $\frac{@t}{@h} = @k$ times. What is left is $\frac{@d}{2^@k} = \frac{@d}{@p} = @x$ mg.`,
      slips: [
        [v => v.d / v.k, 'The amount halves again and again. Dividing once by the number of steps is too little.'],
        [v => v.d - v.x, 'That is the amount that has left the blood.']
      ]
    },
    {
      question: S`Solve: $\log_@b(x) = @n$. $x =$?`,
      first: { b: 3, n: 4 },
      draw: r => ({ b: r.int(2, 5), n: r.int(3, 5) }),
      work: v => ({ x: v.b ** v.n }),
      explanation: '$@b^@n = @x$.',
      slips: [[v => v.b * v.n, 'You multiplied the base by the logarithm. Raise the base to that power.']]
    },
    {
      question: 'A step of 1 in pH changes the acid concentration by a factor of 10, and a lower pH means more acid. One liquid has a pH of @a and another has a pH of @b. How many times as high is the acid concentration in the first one?',
      first: { a: 3, d: 4 },
      draw: r => ({ a: r.int(1, 8), d: r.int(2, 6) }),
      work: v => ({ b: v.a + v.d, x: 10 ** v.d }),
      hint: S`<p>Each step of 1 in pH multiplies the concentration by 10.</p>`,
      explanation: S`The pH values differ by $@b - @a = @d$. The factor is $10^@d = @x$.`,
      slips: [
        [v => v.d, 'That is the difference in pH. Each step is a factor of 10.'],
        [v => 10 * v.d, 'Equal steps multiply by 10 each time. Use a power of 10.']
      ]
    },
    {
      question: 'A colony of bacteria doubles every @d minutes. There are @n bacteria now. How many are there after @t minutes?',
      first: { d: 20, n: 50, k: 4 },
      draw: r => ({ d: 5 * r.int(2, 9), n: 10 * r.int(2, 30), k: r.int(2, 6) }),
      work: v => ({ t: v.d * v.k, p: 2 ** v.k, x: v.n * 2 ** v.k }),
      explanation: S`The number doubles $\frac{@t}{@d} = @k$ times. So there are $@n \cdot 2^@k = @n \cdot @p = @x$ bacteria.`,
      slips: [
        [v => v.n * 2 * v.k, S`Doubling @k times is the factor $2^@k$.`],
        [v => v.n * v.k, S`Each step doubles the number, so use a power of 2.`]
      ]
    },
    {
      question: S`What is the smallest whole number $n$ with $@b^n \gt @N$?`,
      first: { b: 3, x: 7, k: 4 },
      draw: r => { const b = r.pick([2, 3, 4, 5, 6]); return { b, x: r.int(3, b === 2 ? 14 : b === 3 ? 8 : 6), k: r.int(1, 9) }; },
      work: v => { const l = v.b ** (v.x - 1), h = v.b ** v.x; const N = Math.round((l + (h - l) * v.k / 10) / 10) * 10; return { l, h, N, m: v.x - 1 }; },
      when: v => v.N > v.l && v.N < v.h && v.N >= 20,
      explanation: S`$@b^{@m} = @l$ is too small, and $@b^{@x} = @h$ is large enough. So $n = @x$.`,
      check: v => v.b ** (v.x - 1) <= v.N && v.b ** v.x > v.N,
      slips: [
        [v => v.m, S`$@b^{@m}$ is still smaller than @N.`],
        [v => Math.floor(v.N / v.b) + 1, S`You divided. The question asks for an exponent.`]
      ]
    },
    {
      question: S`Solve: $@a \cdot @b^x = @c$. $x =$?`,
      first: { a: 5, b: 2, x: 6 },
      draw: r => { const b = r.int(2, 6); return { a: r.int(3, 9), b, x: r.int(2, b === 2 ? 8 : b === 3 ? 5 : 4) }; },
      work: v => ({ p: v.b ** v.x, c: v.a * v.b ** v.x }),
      when: v => v.a !== v.b,
      explanation: S`Divide by @a: $@b^x = @p$. Since $@b^@x = @p$, the solution is $x = @x$.`,
      slips: [
        [v => v.p, S`That is the value of the power. The question asks for its exponent.`],
        [v => v.p / v.b, S`You divided by @b. Ask how often @b is multiplied by itself.`]
      ]
    },
    {
      question: S`Solve: $@b^{@nx - @k} = @b^{x + @m}$. $x =$?`,
      first: { b: 5, n: 3, m: 7, x: 6 },
      draw: r => ({ b: r.int(2, 9), n: r.int(3, 6), m: r.int(1, 12), x: r.int(2, 9) }),
      work: v => ({ k: (v.n - 1) * v.x - v.m, d: v.n - 1, s: (v.n - 1) * v.x }),
      when: v => v.k >= 1,
      explanation: S`The bases are equal, so $@nx - @k = x + @m$. This gives $@dx = @s$ and $x = @x$.`,
      slips: [
        [v => v.s, S`Divide by @d to finish.`],
        [v => v.s / v.n, S`The right side also has an $x$. Subtract it from the left side.`]
      ]
    },
    {
      question: S`When the magnitude of an earthquake is 1 higher, its energy is $10^{1.5}$ times as large. One earthquake has $10^{@e}$ times the energy of another. By how much do their magnitudes differ?`,
      first: { x: 4 },
      draw: r => ({ x: r.int(2, 8) }),
      work: v => ({ e: 1.5 * v.x }),
      hint: S`<p>Each step of 1 adds 1.5 to the exponent.</p>`,
      explanation: S`A difference of $d$ multiplies the energy by $(10^{1.5})^d = 10^{1.5d}$. So $1.5d = @e$, and $d = @e \div 1.5 = @x$.`,
      slips: [
        [v => v.e, 'That is the exponent. Each step of 1 in the magnitude adds 1.5 to it.'],
        [(v, w) => w.round(1.5 * v.e, 2), 'Divide the exponent by 1.5. You multiplied.']
      ]
    },
    {
      question: S`Doubling time: time for exponential to double. If $r = @r\%$, rule of 70 gives:`,
      first: { r: 7 },
      draw: r => ({ r: r.pick([2, 2.5, 4, 5, 7, 10, 14]) }),
      work: (v, w) => ({ x: w.round(70 / v.r, 2) }),
      explanation: '$70/@r = @x$ years.',
      slips: [[(v, w) => w.round(70 * v.r / 100, 2), 'You took a percent of $70$. The rule divides $70$ by the rate.']]
    },
    {
      question: S`Solve: $e^{@ax} = @b$. Round $x$ to two decimals.`,
      first: { a: 2, b: 15 },
      draw: r => ({ a: r.int(2, 6), b: r.int(3, 90) }),
      work: (v, w) => ({ l: w.round(Math.log(v.b), 3), x: w.round(Math.log(v.b) / v.a, 2) }),
      explanation: S`$@ax = \ln @b$, so $x = \frac{\ln @b}{@a} \approx \frac{@l}{@a} \approx @x$.`,
      slips: [
        [v => Math.log(v.b), S`That is $@ax$. Divide by @a.`],
        [v => Math.log(v.b / v.a), S`Take the logarithm of @b first, and divide after that.`]
      ]
    },
    {
      question: S`Compound interest: $A = @p(@g)^{@n} \approx$?`,
      first: { p: 1000, r: 5, n: 10 },
      draw: r => ({ p: r.pick([500, 1000, 2000, 2500, 5000]), r: r.int(3, 9), n: r.int(4, 15) }),
      work: (v, w) => { const x = w.round(v.p * (1 + v.r / 100) ** v.n, 2); return { g: w.round(1 + v.r / 100, 2), x, y: x.toFixed(2) }; },
      accept: v => [v.y, String(Math.round(v.x))],
      explanation: S`$@p(@g)^{@n} \approx @y$.`,
      check: v => Math.abs(v.p * v.g ** v.n - v.x) < 0.01,
      slips: [[(v, w) => w.round(v.p * (1 + v.r * v.n / 100), 2).toFixed(2), 'That adds the same interest every period. Compound interest also earns on the interest already added.']]
    },
    {
      question: S`Tea has a temperature of $@h^\circ$C in a room of $@r^\circ$C. The difference between the two halves every @m minutes. How warm is the tea after @t minutes, in $^\circ$C?`,
      first: { r: 20, y: 15, k: 2, m: 10 },
      draw: r => ({ r: r.int(18, 25), y: r.int(5, 18), k: r.int(1, 3), m: r.int(5, 15) }),
      work: v => ({ d: v.y * 2 ** v.k, h: v.r + v.y * 2 ** v.k, t: v.m * v.k, x: v.r + v.y }),
      when: v => v.h >= 60 && v.h <= 98 && v.k > 1,
      explanation: S`At the start the difference is $@h - @r = @d$ degrees. After @t minutes it has halved @k times: $\frac{@d}{2^@k} = @y$. The tea has $@r + @y = @x$ degrees.`,
      slips: [
        [v => v.y, 'That is the difference to the room. Add the room temperature.'],
        [v => v.h / 2 ** v.k, 'You halved the temperature itself. Only the difference to the room halves.']
      ]
    },
    {
      question: S`Solve: $\ln x + \ln @a = \ln @c$. $x =$?`,
      first: { a: 4, x: 7 },
      draw: r => ({ a: r.int(2, 12), x: r.int(2, 15) }),
      work: v => ({ c: v.a * v.x }),
      when: v => v.a !== v.x,
      explanation: S`$\ln(@ax) = \ln @c$, so $@ax = @c$ and $x = @x$.`,
      slips: [
        [v => v.c - v.a, S`The sum of two logarithms belongs to a product. Divide by @a.`],
        [v => v.c * v.a, S`Solve $@ax = @c$ by dividing.`]
      ]
    },
    {
      question: S`Solve: $(\log_{10} x)^2 - @s\log_{10} x + @p = 0$. What is the larger solution?`,
      first: { m: 1, n: 3 },
      draw: r => ({ m: r.int(1, 5), n: r.int(2, 6) }),
      work: v => ({ s: v.m + v.n, p: v.m * v.n, x: 10 ** v.n }),
      when: v => v.m < v.n,
      hint: S`<p>Write $u = \log_{10} x$ and solve for $u$.</p>`,
      explanation: S`With $u = \log_{10} x$ the equation reads $u^2 - @su + @p = 0$, or $(u - @m)(u - @n) = 0$. The larger value is $\log_{10} x = @n$, so $x = 10^@n = @x$.`,
      slips: [
        [v => v.n, S`That is $\log_{10} x$. The question asks for $x$.`],
        [v => 10 ** v.m, 'That is the smaller solution.']
      ]
    },
    {
      question: S`Solve: $@b^x = @v$. $x =$?`,
      first: { b: 5, x: 3 },
      draw: r => ({ b: r.int(2, 5), x: r.int(2, 5) }),
      work: v => ({ v: v.b ** v.x }),
      explanation: '$@b^@x = @v$.',
      check: v => v.b ** v.x === v.v,
      slips: [[v => v.v / v.b, 'You divided by the base once. Count how many factors of $@b$ give $@v$.']]
    },
    {
      question: S`$\log_2(x) + \log_2(x-@d) = @n$. $x =$?`,
      first: { i: 2, j: 1 },
      draw: r => ({ i: r.int(2, 6), j: r.int(0, 4) }),
      work: v => ({ x: 2 ** v.i, y: 2 ** v.j, d: 2 ** v.i - 2 ** v.j, n: v.i + v.j, p: 2 ** (v.i + v.j) }),
      when: v => v.j < v.i && v.d >= 2,
      explanation: S`$\log_2(x(x-@d)) = @n$. $x^2-@dx=@p$. $x=@x$.`,
      slips: [[v => -v.y, 'That root makes a logarithm take a negative input. Reject it and use the other root.']]
    },
    {
      question: S`A sound level is $L = 10 \log_{10}(I / I_0)$ decibels. One speaker gives @l dB. @w identical speakers give @t times the intensity. What level do they produce, in dB?`,
      first: { l: 60, z: 1 },
      draw: r => ({ l: 5 * r.int(8, 16), z: r.int(1, 3) }),
      work: v => ({ k: 10 ** v.z, g: 10 * v.z, w: ['Ten', 'One hundred', 'One thousand'][v.z - 1], u: ['Ten', '100', '1000'][v.z - 1], t: ['ten', '100', '1000'][v.z - 1], x: v.l + 10 * v.z }),
      hint: '<p>@u times the intensity adds a fixed amount.</p>',
      explanation: S`$10 \log_{10}(@k I / I_0) = @g + @l = @x$ dB. @u times the intensity is far from @t times the level.`,
      slips: [[v => v.l * v.k, 'You multiplied the level by the number of speakers. A factor in intensity adds decibels, so use the logarithm.']]
    }
  ];
})();
