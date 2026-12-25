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
      question: 'Number of complex roots of $x^@n + @c = 0$:',
      first: { n: 5, c: 1 },
      draw: r => ({ n: r.pick([3, 5, 7, 9]), c: r.int(1, 9) }),
      work: v => ({ x: v.n, m: v.n - 1 }),
      explanation: 'Degree $@n$: exactly $@x$ roots (counting multiplicity). One root is real and negative, and the other $@m$ are not real.',
      check: v => v.x === v.n && v.m + 1 === v.n,
      slips: [[v => 1, 'You counted the real roots. Every real number is also a complex number, and there are further roots that are not real.']]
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
      question: 'Degree of $@ax^@m - x^@k + @c$:',
      first: { a: 7, m: 5, k: 3, c: 2 },
      draw: r => ({ a: r.int(2, 9), m: r.int(4, 9), k: r.int(2, 8), c: r.int(1, 9) }),
      work: v => ({ x: v.m }),
      when: v => v.k < v.m,
      explanation: 'Highest exponent: $@x$.',
      check: v => v.x === Math.max(v.m, v.k, 0),
      slips: [[v => v.m + v.k, 'You added the exponents. The degree is the largest one alone.']]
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
      question: S`Long division: $(x^3 @n) \div (x @k)$ quotient:`,
      first: { j: 1, e: 1 },
      draw: r => ({ j: r.int(1, 6), e: r.sign() }),
      work: (v, w) => ({ n: w.plus(v.e * v.j ** 3), k: w.plus(v.e * v.j), m: v.j === 1 ? (v.e > 0 ? '- x' : '+ x') : `${w.plus(-v.e * v.j)}x`, s: v.j * v.j, t: v.e > 0 ? 'Sum' : 'Difference' }),
      accept: v => [quadratic(v.j, v.e), spaced(quadratic(v.j, v.e))],
      explanation: '$x^3 @n = (x @k)(x^2 @m + @s)$. @t of cubes.',
      check: v => [2, 7].every(x => x ** 3 + v.e * v.j ** 3 === (x + v.e * v.j) * (x * x - v.e * v.j * x + v.s)),
      slips: [[v => `x^2+${v.s}`, 'The $x$ term is missing. Write the dividend with every power of $x$, then divide one step at a time.']]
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
      question: 'Complex conjugate of $@a + @bi$:',
      first: { a: 3, b: 4 },
      draw: r => ({ a: r.int(1, 9), b: r.int(2, 9) }),
      accept: v => [`${v.a}-${v.b}i`, `${v.a} - ${v.b}i`],
      explanation: 'Conjugate: flip the sign of the imaginary part.',
      check: v => (v.a * v.a + v.b * v.b) > 0 && `${v.a}-${v.b}i`.startsWith(`${v.a}-`),
      slips: [[v => `-${v.a}-${v.b}i`, 'You changed both signs. The real part stays as it is.']]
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
      question: 'Conjugate pairs: if $@a - @bi$ is root, so is:',
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(1, 9), b: r.int(2, 9) }),
      accept: v => [`${v.a}+${v.b}i`, `${v.a} + ${v.b}i`],
      explanation: 'Complex roots come in conjugate pairs (for real coefficients).',
      check: v => `${v.a}+${v.b}i`.startsWith(`${v.a}+`) && v.b > 0,
      slips: [[v => `-${v.a}+${v.b}i`, 'A conjugate changes the sign of the imaginary part alone. Look at your real part.']]
    },
    {
      question: 'Rational Root Theorem: possible roots of $@ax^3 + x - @c$: factors of @c over factors of:',
      first: { a: 2, c: 6 },
      draw: r => ({ a: r.int(2, 11), c: r.int(3, 20) }),
      work: v => ({ x: v.a }),
      when: v => v.a !== v.c,
      explanation: S`Possible: $\pm p/q$ where $p | @c, q | @a$, so the second number is $@x$.`,
      check: v => v.x === v.a,
      slips: [[v => v.c, 'That is the constant term, which gives the numerators. The denominators come from another coefficient.']]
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
      question: 'Solve: $x^2 = @s$:',
      first: { k: 4 },
      draw: r => ({ k: r.int(2, 15) }),
      work: v => ({ s: v.k * v.k }),
      accept: v => plusMinus(v.k),
      explanation: S`$x = \pm @k$.`,
      check: v => [v.k, -v.k].every(x => x * x === v.s),
      slips: [[(v, w) => `${w.round(v.s / 2, 1)}, -${w.round(v.s / 2, 1)}`, 'You halved $@s$. To undo a square, take a square root.']]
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
      question: 'The vertex of $y = (x-@h)^2 + @k$ is:',
      first: { h: 3, k: 5 },
      draw: r => ({ h: r.int(2, 9), k: r.int(1, 9) }),
      accept: v => [`(${v.h},${v.k})`, `${v.h}, ${v.k}`, `(${v.h}, ${v.k})`],
      explanation: 'Vertex form $y = (x-h)^2 + k$: vertex $(@h, @k)$.',
      check: v => (v.h - v.h) ** 2 + v.k === v.k,
      slips: [[v => `(-${v.h},${v.k})`, 'The form is $(x-h)^2$. Find the value of $x$ that makes the bracket zero.']]
    },
    {
      question: 'Axis of symmetry for $y = x^2 - @bx + @c$: $x =$?',
      first: { x: 3, c: 5 },
      draw: r => ({ x: r.int(2, 12), c: r.int(1, 12) }),
      work: v => ({ b: 2 * v.x }),
      explanation: '$x = -b/(2a) = @b/2 = @x$.',
      slips: [
        [v => -v.x, 'Watch the sign in $-b/(2a)$. Here $b$ is negative.'],
        [v => v.b, 'You stopped at $-b$. Divide by $2a$ as well.']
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
      question: 'Which number must you add to $x^2 + @bx$ to complete the square $(x+@h)^2$?',
      first: { h: 3 },
      draw: r => ({ h: r.int(2, 12) }),
      work: v => ({ b: 2 * v.h, x: v.h * v.h }),
      explanation: '$(@b/2)^2 = @x$. $x^2 + @bx + @x = (x+@h)^2$.',
      slips: [[v => v.h, 'That is half of the coefficient of $x$. One more step turns it into the number you add.']]
    },
    {
      question: 'Sum of roots of $x^2 - @bx + @c = 0$:',
      first: { p: 2, q: 3 },
      draw: r => ({ p: r.int(1, 7), q: r.int(2, 8) }),
      work: v => ({ b: v.p + v.q, c: v.p * v.q, x: v.p + v.q }),
      when: v => v.q > v.p && v.b !== v.c,
      explanation: 'Vieta: sum of roots = $-b/a = @x$, and $@p + @q = @x$.',
      slips: [[v => v.c, 'That is the product of the roots. The sum comes from the coefficient of $x$.']]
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
      question: 'Roots of $x^2 - @s = 0$:',
      first: { k: 1 },
      draw: r => ({ k: r.int(1, 12) }),
      work: v => ({ s: v.k * v.k }),
      accept: v => plusMinus(v.k),
      explanation: S`$(x-@k)(x+@k) = 0$. $x = \pm @k$.`,
      check: v => [v.k, -v.k].every(x => x * x - v.s === 0),
      slips: [[v => `${v.k}`, 'One root is missing. A second number has the same square.']]
    },
    {
      question: 'Vertex form $y = @a(x-@h)^2 + @k$: vertex is:',
      first: { a: 2, h: 3, k: 1 },
      draw: r => ({ a: r.int(2, 6), h: r.int(2, 9), k: r.int(1, 9) }),
      accept: v => [`(${v.h},${v.k})`, `(${v.h}, ${v.k})`],
      explanation: 'Vertex: $(h, k) = (@h, @k)$.',
      check: v => v.a * (v.h - v.h) ** 2 + v.k === v.k,
      slips: [[v => `(-${v.h},${v.k})`, 'The form is $(x-h)^2$. Find the value of $x$ that makes the bracket zero.']]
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
      question: 'Sum of roots times product of roots: for $x^2 - @sx + @t$: $(-b/a)(c/a) =$?',
      first: { p: 2, q: 3 },
      draw: r => ({ p: r.int(1, 6), q: r.int(2, 7) }),
      work: v => ({ s: v.p + v.q, t: v.p * v.q, x: (v.p + v.q) * v.p * v.q }),
      when: v => v.q > v.p,
      explanation: S`Sum $= @s$, product $= @t$. $@s \times @t = @x$.`,
      slips: [[v => v.s + v.t, 'You added the sum and the product. The question asks you to multiply them.']]
    },
    {
      question: 'Zeros of $x^2 - @s$:',
      first: { k: 3 },
      draw: r => ({ k: r.int(2, 15) }),
      work: v => ({ s: v.k * v.k }),
      accept: v => [`${v.k}, -${v.k}`, `${v.k} and -${v.k}`, `-${v.k}, ${v.k}`],
      explanation: S`$(x-@k)(x+@k) = 0$. $x = \pm @k$.`,
      check: v => [v.k, -v.k].every(x => x * x - v.s === 0),
      slips: [[v => `${v.k}`, 'A second number has the same square. Find both zeros.']]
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
      question: S`Arithmetic series: $S_n = n(a_1 + a_n)/2$. For $a_1=@a, a_{@n}=@l, n=@n$:`,
      first: { a: 1, n: 50, d: 2 },
      draw: r => ({ a: r.int(1, 9), n: r.pick([20, 30, 40, 50, 60, 80, 100]), d: r.int(1, 4) }),
      work: v => { const l = v.a + (v.n - 1) * v.d; return { l, s: v.a + l, x: v.n * (v.a + l) / 2 }; },
      explanation: '$@n(@s)/2 = @x$.',
      slips: [[v => v.n * v.s, 'You left out the division by two. Each pair of end terms covers two terms of the series.']]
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
      question: S`$\ln(e^@x) =$?`,
      first: { x: 3 },
      draw: r => ({ x: r.int(2, 9) }),
      explanation: S`$\ln$ and $e$ are inverses: $\ln(e^@x) = @x$.`,
      check: v => Math.abs(Math.log(Math.exp(v.x)) - v.x) < 1e-9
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
      question: S`Growth rate $@r\%$: multiplier is:`,
      first: { r: 5 },
      draw: r => ({ r: r.int(2, 45) }),
      work: (v, w) => ({ d: w.round(v.r / 100, 2), x: w.round(1 + v.r / 100, 2) }),
      explanation: '$1 + @d = @x$.',
      slips: [[v => v.d, 'That is the rate alone. The multiplier keeps the original amount too.']]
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
      question: S`$\log(@v) =$?`,
      first: { x: 3 },
      draw: r => ({ x: r.int(2, 7) }),
      work: v => ({ v: 10 ** v.x }),
      explanation: '$10^@x = @v$.',
      check: v => Math.abs(Math.log10(v.v) - v.x) < 1e-9,
      slips: [[v => v.v / 10, 'You divided by $10$. With no base written, $\\log$ asks for a power of $10$.']]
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
