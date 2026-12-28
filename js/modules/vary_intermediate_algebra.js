/* Problems of Intermediate Algebra that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs intermediate-algebra tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};
  const whole = Number.isInteger;
  /* The sign and coefficient in front of a middle term: "+ 5", "- ". */
  const mid = (n, w) => (n < 0 ? `- ${w.lead(-n)}` : `+ ${w.lead(n)}`);
  const at = (test, points = [2, 5, 11]) => points.every(test);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  /* The accepted forms of a power of x, and of a product of two factors in both orders. */
  const power = n => (n === 1 ? ['x', 'x^1'] : [n > 9 ? `x^{${n}}` : `x^${n}`, `x^${n}`, `x${n}`].filter((t, i, a) => a.indexOf(t) === i));
  const both = (f, g) => [f + g, g + f];
  const tex = n => (n > 9 || n < 0 ? `{${n}}` : String(n));
  const run = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const ROOT_NAMES = { 2: 'square', 3: 'cube', 4: 'fourth', 5: 'fifth', 6: 'sixth' };
  /* [base, root, index of the root, power] for a fractional exponent with a whole value. */
  const FRACTIONAL = [[8, 2, 3, 2], [27, 3, 3, 2], [64, 4, 3, 2], [125, 5, 3, 2], [216, 6, 3, 2], [16, 2, 4, 3], [81, 3, 4, 3], [32, 2, 5, 3], [32, 2, 5, 2], [243, 3, 5, 2], [4, 2, 2, 3], [9, 3, 2, 3], [16, 4, 2, 3], [25, 5, 2, 3]];
  const fractional = i => { const [n, r, q, p] = FRACTIONAL[i]; return { n, r, q, p, v: r ** p, x: r ** p }; };

  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

  numbers['intermediate-algebra::polynomials-exponents'] = [
    {
      question: S`Simplify: $x^@a \cdot x^@b =$?`,
      first: { a: 4, b: 3 },
      draw: r => ({ a: r.int(2, 7), b: r.int(2, 7) }),
      work: v => ({ s: v.a + v.b }),
      when: v => v.a * v.b !== v.s,
      accept: v => power(v.s),
      explanation: '$x^{@a+@b} = x^{@s}$.',
      slips: [[v => `x^${v.a * v.b}`, 'You multiplied the exponents. A product of powers with one base adds them.']],
      check: v => near(2 ** v.a * 2 ** v.b, 2 ** v.s)
    },
    {
      question: 'Expand: $(x+@a)(x-@a) =$?',
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 12) }),
      work: v => ({ s: v.a * v.a }),
      accept: v => [`x^2-${v.s}`, `x^2 - ${v.s}`],
      explanation: 'Difference of squares: $x^2 - @s$.',
      slips: [[v => `x^2+${v.s}`, 'The last term is $@a$ times $-@a$. Check its sign.']],
      check: v => at(x => (x + v.a) * (x - v.a) === x * x - v.s)
    },
    {
      question: 'Simplify: $(@ax^@b)^@c =$?',
      first: { a: 3, b: 2, c: 3 },
      draw: r => ({ a: r.int(2, 5), b: r.int(2, 4), c: r.int(2, 3) }),
      work: v => ({ k: v.a ** v.c, e: v.b * v.c }),
      accept: v => [`${v.k}x^${v.e}`, `${v.k}x${v.e}`],
      explanation: S`$@a^@c \cdot (x^@b)^@c = @kx^{@e}$.`,
      slips: [[v => `${v.a}x^${v.e}`, 'The outer exponent applies to the number $@a$ as well as to the power of $x$.']],
      check: v => at(x => (v.a * x ** v.b) ** v.c === v.k * x ** v.e, [2, 3])
    },
    {
      question: 'Simplify: $(x^@a)^@b =$?',
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(2, 7), b: r.int(2, 6) }),
      work: v => ({ p: v.a * v.b }),
      when: v => v.p !== v.a + v.b,
      accept: v => power(v.p),
      explanation: S`$(x^@a)^@b = x^{@a \cdot @b} = x^{@p}$.`,
      slips: [[v => `x^${v.a + v.b}`, 'You added the exponents. A power of a power multiplies them.']],
      check: v => near((2 ** v.a) ** v.b, 2 ** v.p)
    },
    {
      question: S`$\frac{x^@A}{x^@b} =$?`,
      first: { a: 5, b: 2 },
      draw: r => ({ b: r.int(2, 6), k: r.int(2, 7) }),
      work: v => ('k' in v ? { a: v.b + v.k, A: tex(v.b + v.k) } : { k: v.a - v.b, A: tex(v.a) }),
      accept: v => power(v.k),
      explanation: '$x^{@a-@b} = x^{@k}$.',
      slips: [[v => `x^${v.a + v.b}`, 'You added the exponents. A quotient subtracts the bottom exponent from the top one.']],
      check: v => near(2 ** v.a / 2 ** v.b, 2 ** v.k)
    },
    {
      question: S`Simplify: $\frac{x^{-@a}}{x^@b} =$?`,
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 6) }),
      work: v => ({ s: v.a + v.b }),
      when: v => v.a !== v.b,
      accept: v => [`x^{-${v.s}}`, `1/x^${v.s}`, `x^-${v.s}`],
      explanation: '$x^{-@a-@b} = x^{-@s} = 1/x^{@s}$.',
      slips: [[v => `x^${v.b - v.a}`, 'The top exponent is negative. Subtract $@b$ from $-@a$ with its sign.']],
      check: v => near(2 ** -v.a / 2 ** v.b, 1 / 2 ** v.s)
    },
    {
      question: 'Simplify: $(x^{1/2})^@A =$?',
      first: { k: 3 },
      draw: r => ({ k: r.int(2, 9) }),
      work: v => ({ a: 2 * v.k, A: tex(2 * v.k) }),
      accept: v => power(v.k),
      explanation: '$(x^{1/2})^{@a} = x^{@a/2} = x^{@k}$.',
      slips: [[v => `x^${v.a}`, 'The exponent $1/2$ still counts. Multiply it by $@a$.']],
      check: v => near(Math.sqrt(3) ** v.a, 3 ** v.k)
    },
    {
      question: 'Simplify: $(@ax^@b)^2 =$?',
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 7) }),
      work: v => ({ k: v.a * v.a, e: 2 * v.b }),
      accept: v => [`${v.k}x^${v.e > 9 ? `{${v.e}}` : v.e}`, `${v.k}x^${v.e}`, `${v.k}x${v.e}`].filter((t, i, a) => a.indexOf(t) === i),
      explanation: S`$@a^2 \cdot (x^@b)^2 = @kx^{@e}$.`,
      slips: [[v => `${v.a}x^${v.e}`, 'Square the number $@a$ too. The outer exponent applies to every factor.']],
      check: v => at(x => (v.a * x ** v.b) ** 2 === v.k * x ** v.e, [2, 3])
    },
    {
      question: S`Simplify: $\frac{x^@A \cdot x^{-@b}}{x^@c} =$?`,
      first: { a: 5, b: 2, c: 2 },
      draw: r => ({ b: r.int(2, 5), c: r.int(2, 5), k: r.int(2, 6) }),
      work: v => ('k' in v ? { a: v.b + v.c + v.k, A: tex(v.b + v.c + v.k) } : { k: v.a - v.b - v.c, A: tex(v.a) }),
      accept: v => power(v.k),
      explanation: '$x^{@a-@b-@c} = x^{@k}$.',
      slips: [[v => `x^${v.a + v.b - v.c}`, 'The factor $x^{-@b}$ lowers the exponent. Add $-@b$ with its sign.']],
      check: v => near(2 ** v.a * 2 ** -v.b / 2 ** v.c, 2 ** v.k)
    },
    {
      question: 'Negative exponent: $@b^{-@n} =$?',
      first: { b: 5, n: 2 },
      draw: r => { const [b, n] = r.pick([[2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [11, 2], [12, 2], [2, 3], [3, 3], [4, 3], [5, 3], [2, 4], [3, 4], [2, 5], [10, 3]]); return { b, n }; },
      work: v => ({ d: v.b ** v.n }),
      accept: v => [`1/${v.d}`, ...(whole(10000 / v.d) ? [String(1 / v.d)] : [])],
      explanation: '$@b^{-@n} = 1/@b^@n = 1/@d$.',
      slips: [[v => -v.d, 'A negative exponent gives a reciprocal. It does not make the value negative.']],
      check: v => near(v.b ** -v.n, 1 / v.d)
    },
    {
      question: '$(xy)^@n =$?',
      first: { n: 3 },
      draw: r => ({ n: r.int(2, 9) }),
      accept: v => [`x^${v.n}y^${v.n}`, `x${v.n}y${v.n}`],
      explanation: 'Power of a product: $(xy)^@n = x^@n y^@n$.',
      slips: [[v => `xy^${v.n}`, 'The exponent belongs to both factors in the bracket.']],
      check: v => near((2 * 3) ** v.n, 2 ** v.n * 3 ** v.n)
    },
    {
      question: 'Scientific notation: $@n =$?',
      first: { d: 45, e: 3 },
      draw: r => ({ d: r.int(1, 9) * 10 + r.int(1, 9), e: r.int(2, 6) }),
      work: v => ({ n: v.d * 10 ** (v.e - 1), m: v.d / 10 }),
      accept: v => [`${v.m} x 10^${v.e}`, `${v.m}e${v.e}`, `${v.m}*10^${v.e}`],
      explanation: S`$@n = @m \times 10^@e$.`,
      slips: [[v => `${v.d} x 10^${v.e - 1}`, 'The value is right. In scientific notation the first factor lies between $1$ and $10$.']],
      check: v => near(v.m * 10 ** v.e, v.n)
    },
    {
      question: 'Fractional exponent: $@n^{@p/@q} =$?',
      first: { i: 1 },
      draw: r => ({ i: r.int(0, FRACTIONAL.length - 1) }),
      work: v => fractional(v.i),
      explanation: '$@n^{1/@q} = @r$. $@r^@p = @v$.',
      slips: [[v => v.n * v.p / v.q, 'You multiplied $@n$ by the exponent. Take the root with index $@q$ first, then raise it to the power $@p$.']]
    },
    {
      question: '$@b^@n =$?',
      first: { b: 2, n: 4 },
      draw: r => { const [b, n] = r.pick([[2, 4], [2, 5], [2, 6], [2, 7], [3, 3], [3, 4], [3, 5], [4, 3], [4, 4], [5, 3], [5, 4], [6, 3], [7, 3]]); return { b, n }; },
      work: v => ({ x: v.b ** v.n, l: Array(v.n).fill(v.b).join(S` \times `) }),
      explanation: '$@l = @x$.',
      slips: [[v => v.b * v.n, 'You multiplied $@b$ by $@n$. The exponent counts how often $@b$ appears as a factor.']]
    },
    {
      question: '$(x/y)^@n =$?',
      first: { n: 2 },
      draw: r => ({ n: r.int(2, 9) }),
      accept: v => [`x^${v.n}/y^${v.n}`],
      explanation: '$(x/y)^@n = x^@n/y^@n$.',
      slips: [[v => `x^${v.n}/y`, 'The exponent belongs to the bottom as well as to the top.']],
      check: v => near((2 / 3) ** v.n, 2 ** v.n / 3 ** v.n)
    },
    {
      question: '$(-@a)^@n =$?',
      first: { a: 2, n: 3 },
      draw: r => { const [a, n] = r.pick([[2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [10, 3], [2, 5], [3, 5], [2, 7]]); return { a, n }; },
      work: v => ({ x: -(v.a ** v.n), l: Array(v.n).fill(`(-${v.a})`).join('') }),
      explanation: '$@l = @x$. Odd power of negative is negative.',
      slips: [[v => -v.x, 'Count the negative factors. An odd number of them gives a negative product.']]
    },
    {
      question: S`$\left(\frac{@a}{@b}\right)^{-@n} =$?`,
      first: { a: 3, b: 2, n: 2 },
      draw: r => { const [a, b] = r.pick([[3, 2], [2, 3], [4, 3], [3, 4], [5, 2], [2, 5], [5, 3], [3, 5], [5, 4], [4, 5], [7, 3], [6, 5]]); return { a, b, n: a < 4 && b < 4 ? r.int(2, 3) : 2 }; },
      work: v => ({ p: v.b ** v.n, q: v.a ** v.n }),
      accept: v => [`${v.p}/${v.q}`],
      explanation: S`$\left(\frac{@b}{@a}\right)^@n = @p/@q$.`,
      slips: [[v => `${v.q}/${v.p}`, 'The negative exponent flips the fraction. Take the reciprocal before you raise it to the power.']],
      check: v => near((v.a / v.b) ** -v.n, v.p / v.q)
    },
    {
      question: '$(@b^@m)^@n =$?',
      first: { b: 3, m: 2, n: 3 },
      draw: r => { const [b, m, n] = r.pick([[2, 2, 2], [2, 2, 3], [2, 3, 2], [2, 2, 4], [2, 3, 3], [2, 4, 2], [3, 2, 2], [3, 2, 3], [3, 3, 2], [4, 2, 2], [5, 2, 2], [10, 2, 3], [6, 2, 2]]); return { b, m, n }; },
      work: v => ({ k: v.m * v.n, x: v.b ** (v.m * v.n) }),
      explanation: S`$@b^{@m \cdot @n} = @b^{@k} = @x$.`,
      slips: [[v => v.b ** (v.m + v.n), 'You added the exponents. A power of a power multiplies them.']]
    },
    {
      question: S`$\left(\frac{x^@a}{y}\right)^@n =$?`,
      first: { a: 2, n: 3 },
      draw: r => ({ a: r.int(2, 4), n: r.int(2, 5) }),
      work: v => ({ p: v.a * v.n }),
      accept: v => [`x^${v.p > 9 ? `{${v.p}}` : v.p}/y^${v.n}`, `x^${v.p}/y^${v.n}`],
      explanation: '$x^{@p}/y^{@n}$.',
      slips: [[v => `x^${v.p}/y`, 'The exponent $@n$ applies to $y$ as well.']],
      check: v => near((2 ** v.a / 3) ** v.n, 2 ** v.p / 3 ** v.n)
    },
    {
      question: '$@a^{-1} =$? Enter a fraction.',
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 15) }),
      accept: v => [`1/${v.a}`],
      explanation: '$@a^{-1} = 1/@a$.',
      slips: [[v => -v.a, 'A negative exponent means the reciprocal. The sign of the value stays positive.']],
      check: v => near(v.a ** -1, 1 / v.a)
    },
    {
      question: S`Rationalize: $\frac{1}{\sqrt{@a}} =$?`,
      first: { a: 5 },
      draw: r => ({ a: r.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19]) }),
      accept: v => [`sqrt(${v.a})/${v.a}`, `\\sqrt{${v.a}}/${v.a}`],
      explanation: S`$\frac{1}{\sqrt{@a}} \cdot \frac{\sqrt{@a}}{\sqrt{@a}} = \frac{\sqrt{@a}}{@a}$.`,
      slips: [[v => `sqrt(${v.a})`, 'The bottom does not vanish. The product of the two roots in the bottom stays there.']],
      check: v => near(1 / Math.sqrt(v.a), Math.sqrt(v.a) / v.a)
    },
    {
      question: S`Simplify $(@ax^2 @p @q) - (@dx^2 @s @t)$. What is the coefficient of $x$?`,
      first: { a: 3, b: 5, c: -2, d: 1, e: -4, f: 7 },
      draw: r => ({ a: r.int(3, 9), b: r.sign() * r.int(2, 9), c: r.sign() * r.int(1, 9), d: r.int(1, 8), e: r.sign() * r.int(2, 9), f: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ d: w.lead(v.d), p: `${w.plus(v.b)}x`, q: w.plus(v.c), s: `${w.plus(v.e)}x`, t: w.plus(v.f), g: v.e < 0 ? `(${v.e})` : String(v.e), x: v.b - v.e }),
      when: v => v.x !== 0 && Math.abs(v.x) !== 1,
      explanation: S`Subtract the coefficients of $x$: $@b - @g = @x$.`,
      slips: [
        [v => v.b + v.e, 'The minus sign in front of the bracket also changes the sign of this term.'],
        [v => v.c - v.f, 'Those are the numbers without $x$. Look at the terms with $x$.']
      ]
    },
    {
      question: S`$\sqrt[3]{-@n} =$?`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 10) }),
      work: v => ({ n: v.a ** 3, x: -v.a }),
      explanation: '$(@x)^3 = -@n$.',
      check: v => v.x ** 3 === -v.n,
      slips: [[v => v.a, 'A cube root keeps the sign of the number under it. Cube your value and compare.']]
    },
    {
      question: '$(@b^@m)(@b^@n) =$?',
      first: { b: 2, m: 3, n: 4 },
      draw: r => { const b = r.pick([2, 2, 3]); return { b, m: r.int(2, b === 2 ? 5 : 3), n: r.int(2, b === 2 ? 5 : 3) }; },
      work: v => ({ s: v.m + v.n, x: v.b ** (v.m + v.n) }),
      when: v => v.s !== v.m * v.n,
      explanation: '$@b^{@m+@n} = @b^{@s} = @x$.',
      slips: [[v => v.b ** (v.m * v.n), 'You multiplied the exponents. A product of powers with one base adds them.']]
    },
    {
      question: S`Expand $(@ax @p)(@cx @q)$. What is the coefficient of $x$?`,
      first: { a: 2, b: 3, c: 4, d: -5 },
      draw: r => ({ a: r.int(2, 6), b: r.sign() * r.int(1, 8), c: r.int(2, 6), d: r.sign() * r.int(1, 8) }),
      work: (v, w) => ({ p: w.plus(v.b), q: w.plus(v.d), i: v.a * v.d, j: w.plus(v.b * v.c), x: v.a * v.d + v.b * v.c }),
      when: v => v.x !== 0,
      explanation: S`The two products with $x$ are $@ax$ times $@d$ and $@b$ times $@cx$. The coefficient is $@i @j = @x$.`,
      slips: [
        [v => v.i, 'That is only one of the two products with $x$. The other one comes from the first number and the second $x$.'],
        [v => v.b + v.d, 'The numbers in front of $x$ count as well. Multiply before you add.']
      ]
    },
    {
      question: '$@n^{1/@q} =$?',
      first: { a: 2, q: 4 },
      draw: r => { const [a, q] = r.pick([[2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [2, 4], [3, 4], [4, 4], [5, 4], [2, 5], [3, 5], [2, 6], [10, 4]]); return { a, q }; },
      work: v => ({ n: v.a ** v.q, x: v.a }),
      explanation: '$@a^@q = @n$. $@n^{1/@q} = @a$.',
      slips: [[v => v.n / v.q, 'You divided $@n$ by $@q$. The exponent $1/@q$ asks for a root.']]
    },
    {
      question: S`Conjugate: the conjugate of $@a + \sqrt{@b}$ is:`,
      first: { a: 3, b: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.pick([2, 3, 5, 6, 7, 10, 11, 13]) }),
      accept: v => [`${v.a}-sqrt(${v.b})`, `${v.a} - \\sqrt{${v.b}}`],
      explanation: 'Conjugate surd: flip the sign of the radical.',
      slips: [[v => `-${v.a}+sqrt(${v.b})`, 'The first term keeps its sign. Only the sign before the radical changes.']],
      check: v => near((v.a + Math.sqrt(v.b)) * (v.a - Math.sqrt(v.b)), v.a * v.a - v.b)
    },
    {
      question: S`$(x + @a)^2 - (x - @a)^2 = kx$ for every $x$. What is $k$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 25) }),
      work: v => ({ d: 2 * v.a, x: 4 * v.a }),
      explanation: S`The squares have the middle terms $@dx$ and $-@dx$, and everything else cancels. So $k = @d + @d = @x$.`,
      check: v => [1, 4].every(x => (x + v.a) ** 2 - (x - v.a) ** 2 === v.x * x),
      slips: [
        [v => v.d, 'That is the middle term of one square. The second square adds the same amount again.'],
        [v => 0, S`The two squares differ in their middle terms. Expand both of them.`]
      ]
    },
    {
      question: S`Nested radical: $\sqrt{@s + 2\sqrt{@p}} = \sqrt{a} + \sqrt{b}$ with whole numbers $a \gt b$. What is $a$?`,
      first: { x: 2, b: 1 },
      draw: r => ({ x: r.int(2, 12), b: r.int(1, 8) }),
      work: v => ({ s: v.x + v.b, p: v.x * v.b }),
      when: v => v.x > v.b && !Number.isInteger(Math.sqrt(v.x * v.b)),
      explanation: S`Square the right side: $a + b + 2\sqrt{ab}$. So $a + b = @s$ and $ab = @p$, which gives $a = @x$ and $b = @b$.`,
      slips: [
        [v => v.b, 'That is the smaller number. The question asks for the larger one.'],
        [v => v.s, 'That is the sum of the two numbers. Their product must also equal $@p$.']
      ]
    },
    {
      question: S`A sheet of film is $2^{-@a}$ mm thick. You fold it in half @n times, so each fold doubles the thickness. How thick is the stack, in mm?`,
      first: { a: 4, n: 10 },
      draw: r => ({ a: r.int(3, 6), k: r.int(3, 8) }),
      work: v => ('k' in v ? { n: v.a + v.k, x: 2 ** v.k } : { k: v.n - v.a, x: 2 ** (v.n - v.a) }),
      hint: '<p>The @n doublings multiply the thickness by $2^{@n}$. Add the exponents.</p>',
      explanation: S`$2^{-@a} \cdot 2^{@n} = 2^{@k} = @x$ mm. Doubling is repeated multiplication, so the fold count goes into the exponent.`,
      slips: [[v => 2 ** v.n, 'That is the factor from the folds. Multiply it by the thickness of one sheet, $2^{-@a}$ mm.']]
    }
  ];


  numbers['intermediate-algebra::radicals-rational-exponents'] = [
    {
      question: S`Evaluate $@n^{@p/@q}$.`,
      first: { i: 3 },
      draw: r => ({ i: r.int(0, FRACTIONAL.length - 1) }),
      work: v => ({ ...fractional(v.i), m: ROOT_NAMES[FRACTIONAL[v.i][2]] }),
      hint: '<p>Root first.</p>',
      explanation: 'The @m root is $@r$, and $@r^@p = @v$.',
      slips: [[v => v.n * v.p / v.q, 'You multiplied $@n$ by the exponent. Take the @m root first, then raise it to the power $@p$.']]
    },
    {
      question: S`Write $\sqrt{@n} = k\sqrt@t$. Enter $k$.`,
      first: { x: 6, s: 5 },
      draw: r => ({ x: r.int(2, 9), s: r.pick([2, 3, 5, 6, 7, 10, 11]) }),
      work: v => ({ n: v.x * v.x * v.s, q: v.x * v.x, t: tex(v.s) }),
      hint: '<p>Find the largest square factor.</p>',
      explanation: S`$@n = @q \cdot @s$.`,
      slips: [[v => v.q, 'That is the square factor. It leaves the radical as its square root.']],
      check: v => near(Math.sqrt(v.n), v.x * Math.sqrt(v.s))
    },
    {
      question: S`Evaluate $\sqrt[@n]{-@m}$.`,
      first: { a: 2, n: 5 },
      draw: r => { const [a, n] = r.pick([[2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [2, 5], [3, 5], [4, 5], [2, 7], [10, 3], [10, 5]]); return { a, n }; },
      work: v => ({ m: v.a ** v.n, x: -v.a }),
      hint: '<p>Odd roots keep the sign.</p>',
      explanation: '$(@x)^@n = -@m$.',
      slips: [[v => v.a, 'The index is odd, so a negative number under the radical gives a negative root.']],
      check: v => v.x ** v.n === -v.m
    },
    {
      question: S`Solve $\sqrt{@ax + @b} = @c$.`,
      first: { a: 2, b: 3, c: 5 },
      draw: r => ({ a: r.int(2, 6), c: r.int(3, 10), x: r.int(2, 20) }),
      work: v => ('x' in v ? { b: v.c * v.c - v.a * v.x, s: v.c * v.c } : { x: (v.c * v.c - v.b) / v.a, s: v.c * v.c }),
      when: v => v.b >= 1 && v.b <= 30,
      hint: '<p>Square both sides.</p>',
      explanation: '$@ax + @b = @s$, so $x = @x$.',
      slips: [[v => (v.c - v.b) / v.a, 'The right side stayed as it was. Square both sides before you solve.']],
      check: v => near(Math.sqrt(v.a * v.x + v.b), v.c)
    },
    {
      question: S`Evaluate $@n^{-@p/@q}$.`,
      first: { i: 0 },
      draw: r => ({ i: r.int(0, 7) }),
      work: v => {
        const [n, a, q, p] = [[32, 2, 5, 2], [8, 2, 3, 2], [16, 2, 4, 3], [32, 2, 5, 3], [125, 5, 3, 2], [64, 4, 3, 2], [25, 5, 2, 3], [1000, 10, 3, 2]][v.i];
        return { n, a, q, p, d: a ** p, x: 1 / a ** p, m: ROOT_NAMES[q] };
      },
      hint: '<p>The negative sign means reciprocal.</p>',
      explanation: S`The @m root of $@n$ is $@a$, so the value is $\frac{1}{@a^@p} = \frac{1}{@d}$.`,
      slips: [
        [v => -v.d, 'The negative exponent gives a reciprocal. The value stays positive.'],
        [v => v.d, 'You have the value for a positive exponent. The negative sign asks for its reciprocal.']
      ],
      check: v => near(Math.pow(v.n, -v.p / v.q), v.x)
    },
    {
      question: S`Write $\frac{@n}{\sqrt@t} = k\sqrt@t$. Enter $k$.`,
      first: { x: 3, s: 5 },
      draw: r => ({ x: r.int(2, 9), s: r.pick([2, 3, 5, 6, 7, 10, 11]) }),
      work: v => ({ n: v.x * v.s, t: tex(v.s) }),
      hint: '<p>Clear the denominator.</p>',
      explanation: S`Multiply top and bottom by $\sqrt@t$: $\frac{@n\sqrt@t}{@s} = @x\sqrt@t$.`,
      slips: [[v => v.n, 'The bottom becomes $@s$ after you multiply. Divide the top by it.']],
      check: v => near(v.n / Math.sqrt(v.s), v.x * Math.sqrt(v.s))
    },
    {
      question: S`Write $\sqrt{@e\sqrt{x}} = x^p$ for $x \gt 0$. Enter $p$.`,
      first: { m: 1 },
      draw: r => ({ m: r.int(1, 9) }),
      work: v => ({ e: v.m === 1 ? 'x' : `x^${v.m}`, t: 2 * v.m + 1, x: (2 * v.m + 1) / 4 }),
      hint: '<p>Work from the inside out.</p>',
      explanation: S`Inside, $@e \cdot x^{1/2} = x^{@t/2}$. The outer root halves the exponent: $p = \frac{@t}{4}$.`,
      slips: [[v => v.t / 2, 'That is the exponent under the outer root. The outer square root halves it.']],
      check: v => near(Math.sqrt(3 ** v.m * Math.sqrt(3)), 3 ** v.x)
    },
    {
      question: 'A screen is $@a$ units by $@b$ units. Enter the length of its diagonal.',
      first: { i: 0, k: 3 },
      draw: r => ({ i: r.int(0, 3), k: r.int(1, 6) }),
      work: v => { const [a, b, c] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]][v.i]; return { a: a * v.k, b: b * v.k, x: c * v.k, s: (c * v.k) ** 2 }; },
      when: v => v.b <= 72,
      hint: '<p>Add the squares, then take one root.</p>',
      explanation: S`$\sqrt{@s} = @x$.`,
      slips: [[v => v.a + v.b, 'You added the two sides. Add their squares, then take the square root.']],
      check: v => v.a * v.a + v.b * v.b === v.x * v.x
    },
    {
      question: S`Planet periods in years follow $T = a^{3/2}$, with $a$ in units of the Earth to Sun distance. Enter $T$ for $a = @a$.`,
      first: { k: 2 },
      draw: r => ({ k: r.int(2, 10) }),
      work: v => ({ a: v.k * v.k, x: v.k ** 3 }),
      hint: '<p>Take the square root, then cube.</p>',
      explanation: '$@a^{3/2} = @k^3 = @x$.',
      slips: [[v => v.a * 1.5, 'You multiplied $@a$ by $3/2$. An exponent $3/2$ asks for a square root and then a cube.']]
    },
    {
      question: S`Solve $x^{@p/@q} = @c$ for $x \gt 0$.`,
      first: { i: 12 },
      draw: r => ({ i: r.int(0, FRACTIONAL.length - 1) }),
      work: v => { const [n, a, q, p] = FRACTIONAL[v.i]; return { p, q, a, x: n, c: a ** p }; },
      hint: '<p>Use the reciprocal exponent.</p>',
      explanation: S`Raise both sides to the power $\frac{@q}{@p}$: $x = @a^@q$.`,
      slips: [[v => v.c * v.p / v.q, 'You multiplied $@c$ by the exponent. Raise both sides to the reciprocal power instead.']],
      check: v => near(Math.pow(v.x, v.p / v.q), v.c)
    },
    {
      question: S`Solve $\sqrt{@ax + @b} = x - @c$. Enter the solution.`,
      first: { a: 3, c: 2 },
      draw: r => ({ a: r.int(2, 9), c: r.int(2, 8) }),
      work: v => ({ b: v.c * v.c, s: v.a + 2 * v.c, x: v.a + 2 * v.c }),
      hint: '<p>Check both candidates.</p>',
      explanation: '$x^2 - @sx = 0$ gives $0$ or $@s$. At $0$ the right side is negative.',
      slips: [[() => 0, 'Put $0$ into the first equation. The right side is negative there, and a square root is never negative.']],
      check: v => near(Math.sqrt(v.a * v.x + v.b), v.x - v.c)
    },
    {
      question: S`Write $\frac{@n}{\sqrt@q + @t}$ without a radical in the denominator, then enter its value to 3 decimal places.`,
      first: { s: 7, t: 1, k: 1 },
      draw: r => ({ s: r.pick([2, 3, 5, 6, 7, 10, 11, 13]), t: r.int(1, 3), k: r.int(1, 4) }),
      work: (v, w) => ({
        q: tex(v.s), d: v.s - v.t * v.t, n: v.k * (v.s - v.t * v.t), g: w.lead(v.k),
        l: v.k === 1 ? `\\sqrt${tex(v.s)} - ${v.t}` : `${v.k}(\\sqrt${tex(v.s)} - ${v.t})`,
        x: w.round(v.k * (Math.sqrt(v.s) - v.t), 3)
      }),
      when: v => v.d >= 2 && v.n <= 30,
      hint: '<p>Use the conjugate.</p>',
      explanation: S`Multiplying by $\sqrt@q - @t$ gives $\frac{@n(\sqrt@q - @t)}{@d} = @l \approx @x$.`,
      slips: [[(v, w) => w.round(v.n * (Math.sqrt(v.s) - v.t), 3), 'You multiplied the top by the conjugate. The bottom becomes $@d$, so divide by it.']],
      check: v => Math.abs(v.n / (Math.sqrt(v.s) + v.t) - v.x) <= 0.0005
    }
  ];

  numbers['intermediate-algebra::functions-intro'] = [
    {
      question: 'For $f(x) = @c - @bx + x^2$, enter $f(-@a)$.',
      first: { c: 2, b: 4, a: 3 },
      draw: r => ({ c: r.int(1, 9), b: r.int(2, 7), a: r.int(2, 6) }),
      work: v => ({ p: v.a * v.b, q: v.a * v.a, x: v.c + v.a * v.b + v.a * v.a }),
      hint: '<p>Use parentheses around $-@a$.</p>',
      explanation: '$@c + @p + @q = @x$.',
      slips: [[v => v.c - v.p + v.q, 'The term $-@bx$ with $x = -@a$ is positive. Two negative factors give a positive product.']]
    },
    {
      question: 'For $f(x) = @mx - @c$ and $a = @a$, enter $f(a + @h)$.',
      first: { m: 3, c: 5, a: 4, h: 1 },
      draw: r => ({ m: r.int(2, 7), c: r.int(1, 9), a: r.int(2, 9), h: r.int(1, 4) }),
      work: v => ({ s: v.a + v.h, x: v.m * (v.a + v.h) - v.c }),
      when: v => v.x > 0,
      hint: '<p>Find a + @h first.</p>',
      explanation: '$f(@s) = @x$.',
      slips: [[v => v.m * v.a - v.c + v.h, 'You added $@h$ to $f(@a)$. Add it to the input before you use the rule.']],
      check: v => v.m * (v.a + v.h) - v.c === v.x
    },
    {
      question: S`Enter the largest $x$ in the domain of $\sqrt{@c - @bx}$.`,
      first: { b: 3, x: 5 },
      draw: r => ({ b: r.int(2, 8), x: r.int(2, 12) }),
      work: v => ({ c: v.b * v.x }),
      hint: '<p>The radicand cannot be negative.</p>',
      explanation: S`$@c - @bx \ge 0$ gives $x \le @x$.`,
      slips: [[v => v.c, 'That is the constant under the radical. Set the whole radicand at least $0$ and solve for $x$.']],
      check: v => v.c - v.b * v.x === 0
    },
    {
      question: S`Two values of $x$ are excluded from the domain of $\frac{x + @p}{(x - @q)(2x + @r)}$. Enter the negative one.`,
      first: { p: 1, q: 2, r: 9 },
      draw: r => ({ p: r.int(1, 9), q: r.int(2, 9), r: 2 * r.int(1, 8) + 1 }),
      work: v => ({ x: -v.r / 2 }),
      hint: '<p>When is the denominator zero?</p>',
      explanation: S`The denominator is zero at $x = @q$ and at $x = -\frac{@r}{2}$. The zero of the numerator is allowed.`,
      slips: [[v => -v.p, 'That value makes the numerator zero. The excluded values make the denominator zero.']],
      check: v => (v.x - v.q) * (2 * v.x + v.r) === 0 && v.x < 0
    },
    {
      question: 'A linear function has $f(-@g) = @a$ and $f(@h) = @b$. Enter $f(0)$.',
      first: { g: 1, h: 3, m: -2, x: 8 },
      draw: r => ({ g: r.int(1, 3), h: r.int(1, 5), m: r.sign() * r.int(2, 5), x: r.int(1, 20) }),
      work: (v, w) => ({
        a: v.x - v.m * v.g, b: v.x + v.m * v.h, s: w.plus(v.g * v.m),
        t: ['One step', 'Two steps', 'Three steps'][v.g - 1]
      }),
      when: v => v.a >= 1 && v.b >= 1,
      hint: '<p>Find the slope first.</p>',
      explanation: S`The slope is $\frac{@b - @a}{@h - (-@g)} = @m$. @t right from $-@g$ gives $@a @s = @x$.`,
      slips: [[v => v.a, 'That is $f(-@g)$. Move from that input to $0$ with the slope.']],
      check: v => v.x - v.m * v.g === v.a && v.x + v.m * v.h === v.b
    },
    {
      question: 'For $f(x) = @mx + @c$, solve $f(x) = @d$.',
      first: { m: 3, c: 5, x: 12 },
      draw: r => ({ m: r.int(2, 8), c: r.int(1, 12), x: r.int(3, 15) }),
      work: v => ({ p: v.m * v.x, d: v.m * v.x + v.c }),
      hint: '<p>Set the rule equal to @d.</p>',
      explanation: '$@mx = @p$.',
      slips: [[v => v.m * v.d + v.c, 'You put $@d$ in for $x$. Here $@d$ is the output, so set the rule equal to it.']],
      check: v => v.m * v.x + v.c === v.d
    },
    {
      question: 'A garage charges $@f$ dollars for the first hour and $@r$ dollars for each further full hour. A bill is $@t$ dollars. For how many hours was the car parked?',
      first: { f: 4, u: 2.5, x: 8 },
      draw: r => ({ f: r.int(3, 8), u: r.pick([1.5, 2, 2.5, 3, 3.5]), x: r.int(3, 12) }),
      work: v => {
        const money = n => (whole(n) ? String(n) : n.toFixed(2));
        return { r: money(v.u), t: money(v.f + v.u * (v.x - 1)), p: money(v.u * (v.x - 1)), k: v.x - 1 };
      },
      hint: '<p>Remove the first hour, then count it again at the end.</p>',
      explanation: '$@p$ dollars pays for $@k$ further hours, so the total is $@x$ hours.',
      slips: [[v => v.k, 'Those are the further hours. The first hour was parked too.']],
      check: v => near(v.f + v.u * (v.x - 1), Number(v.t))
    },
    {
      question: 'A table lists $g(1) = @a$, $g(2) = @b$, $g(3) = @c$, $g(4) = @d$. Enter $g(g(1))$.',
      first: { a: 4, b: 7, c: 9, d: 2 },
      draw: r => ({ a: r.int(2, 4), b: r.int(1, 9), c: r.int(1, 9), d: r.int(1, 9) }),
      work: v => ({ x: [v.b, v.c, v.d][v.a - 2] }),
      when: v => new Set([v.a, v.b, v.c, v.d]).size === 4 && v.x !== v.a,
      hint: '<p>Work from the inside.</p>',
      explanation: '$g(1) = @a$ and $g(@a) = @x$.',
      slips: [[v => v.a, 'That is $g(1)$. Use it as the input of $g$ once more.']],
      check: v => [v.a, v.b, v.c, v.d][v.a - 1] === v.x
    },
    {
      question: 'Height is $h(t) = -5t^2 + @bt$ meters. Enter $h(@t)$.',
      first: { k: 4, t: 3 },
      draw: r => ({ k: r.int(3, 9), t: r.int(2, 6) }),
      work: v => ({ b: 5 * v.k, p: 5 * v.t * v.t, q: 5 * v.k * v.t, x: 5 * v.k * v.t - 5 * v.t * v.t }),
      when: v => v.t < v.k,
      hint: '<p>Square before multiplying.</p>',
      explanation: '$-@p + @q = @x$.',
      slips: [[v => v.p + v.q, 'The first term is negative. Square $@t$, multiply by $5$, and keep the minus sign.']]
    },
    {
      question: 'For $f(x) = x^2$, enter the average rate of change from $x = @a$ to $x = @b$.',
      first: { a: 1, b: 4 },
      draw: r => { const a = r.int(1, 8); return { a, b: a + r.int(2, 6) }; },
      work: v => ({ d: v.b * v.b - v.a * v.a, n: v.b - v.a, x: v.a + v.b }),
      hint: '<p>Divide the change in f by the change in x.</p>',
      explanation: S`$\frac{@d}{@n} = @x$.`,
      slips: [[v => v.d, 'That is the change in $f$. Divide it by the change in $x$.']]
    },
    {
      question: S`$p(x) = @mx + @k$ for $x \lt -1$, $p(x) = @c$ for $-1 \le x \le 2$, and $p(x) = x^2 - @d$ for $x \gt 2$. Enter $p(-@u) + p(-1) + p(@t)$.`,
      first: { m: 2, k: 1, c: 5, d: 3, u: 3, t: 4 },
      draw: r => ({ m: r.int(2, 5), k: r.int(1, 9), c: r.int(2, 9), d: r.int(1, 8), u: r.int(2, 6), t: r.int(3, 7) }),
      work: v => {
        const a = v.k - v.m * v.u, b = v.t * v.t - v.d;
        return { a, b, x: a + v.c + b };
      },
      when: v => v.a !== 0 && v.b > 0,
      hint: '<p>Choose the rule for each input.</p>',
      explanation: '$@a + @c + @b = @x$.',
      slips: [[v => v.c + v.b + v.u * v.u - v.d, 'The input $-@u$ lies below $-1$, so it uses the first rule, the line.']],
      check: v => {
        const p = x => (x < -1 ? v.m * x + v.k : x <= 2 ? v.c : x * x - v.d);
        return p(-v.u) + p(-1) + p(v.t) === v.x;
      }
    },
    {
      question: S`The model $V(t) = @a - @bt$ gives liters after $t$ minutes. Enter the largest sensible $t$, to 2 decimal places.`,
      first: { a: 500, b: 12 },
      draw: r => ({ a: 50 * r.int(4, 18), b: r.pick([6, 7, 9, 11, 12, 13, 14, 15, 18]) }),
      work: (v, w) => ({ x: w.round(v.a / v.b, 2) }),
      when: v => !whole(v.a / v.b),
      hint: '<p>Volume cannot be negative.</p>',
      explanation: S`The tank is empty when $@bt = @a$.`,
      slips: [[v => v.a, 'That is the volume at the start. Find the time at which the volume reaches $0$.']],
      check: v => Math.abs(v.a / v.b - v.x) <= 0.005
    }
  ];

  /* x^2 - a^2 written as two factors. */
  const squares = (first, order, explanation) => ({
    question: 'Factor: $x^2 - @s =$?',
    first: { a: first },
    draw: r => ({ a: r.int(2, 15) }),
    work: v => ({ s: v.a * v.a }),
    accept: v => (order > 0 ? both(`(x+${v.a})`, `(x-${v.a})`) : both(`(x-${v.a})`, `(x+${v.a})`)),
    explanation,
    slips: [[v => `(x-${v.a})^2`, 'A square of a difference has a middle term. A difference of squares needs one factor with a plus and one with a minus.']],
    check: v => at(x => (x + v.a) * (x - v.a) === x * x - v.s)
  });
  /* x^2 + (p+q)x + pq with two positive numbers. */
  const trinomial = (first, extra) => ({
    question: 'Factor: $x^2 + @sx + @t =$?',
    first,
    draw: r => ({ p: r.int(2, 8), q: r.int(3, 9) }),
    work: v => ({ s: v.p + v.q, t: v.p * v.q }),
    when: v => v.p < v.q,
    accept: v => both(`(x+${v.p})`, `(x+${v.q})`),
    slips: [[v => `(x-${v.p})(x-${v.q})`, 'Your pair gives the right product, and its sum is negative. Both signs in the factors are plus here.']],
    check: v => at(x => (x + v.p) * (x + v.q) === x * x + v.s * x + v.t),
    ...extra
  });
  /* x^3 + a^3 or x^3 - a^3. */
  const cubes = (first, sign, explanation) => ({
    question: sign > 0 ? 'Factor: $x^3 + @c =$?' : 'Factor: $x^3 - @c =$?',
    first: { a: first },
    draw: r => ({ a: r.int(2, 10) }),
    work: v => ({ c: v.a ** 3, s: v.a * v.a }),
    accept: v => (sign > 0 ? both(`(x+${v.a})`, `(x^2-${v.a}x+${v.s})`) : both(`(x-${v.a})`, `(x^2+${v.a}x+${v.s})`)),
    explanation,
    slips: [[v => (sign > 0 ? `(x+${v.a})^3` : `(x-${v.a})^3`), 'A cube of a bracket has middle terms. Use one linear factor and one quadratic factor.']],
    check: v => at(x => (x + sign * v.a) * (x * x - sign * v.a * x + v.s) === x ** 3 + sign * v.c)
  });

  numbers['intermediate-algebra::factoring'] = [
    squares(7, 1, '$x^2 - @a^2 = (x+@a)(x-@a)$.'),
    trinomial({ p: 3, q: 4 }, {
      hint: '<p>Find $p+q=@s$ and $pq=@t$.</p>',
      explanation: S`$@p+@q=@s$ and $@p \times @q=@t$. $(x+@p)(x+@q)$.`
    }),
    {
      question: 'What is the GCF of $@ax^@my^@n$ and $@bx^@ky^@l$?',
      first: { g: 6, c: 2, d: 3, m: 3, n: 2, k: 2, l: 4 },
      draw: r => ({ g: r.int(2, 9), c: r.int(2, 5), d: r.int(2, 5), m: r.int(2, 5), n: r.int(2, 5), k: r.int(2, 5), l: r.int(2, 5) }),
      work: (v, w) => ({ a: v.g * v.c, b: v.g * v.d, i: Math.min(v.m, v.k), j: Math.min(v.n, v.l), h: w.gcd(v.c, v.d) }),
      when: v => v.h === 1 && (v.m !== v.k || v.n !== v.l),
      accept: v => [`${v.g}x^${v.i}y^${v.j}`, `${v.g}x${v.i}y${v.j}`],
      explanation: S`$\gcd(@a,@b)=@g$, $\min(@m,@k)=@i$ for $x$, $\min(@n,@l)=@j$ for $y$. GCF = $@gx^@iy^@j$.`,
      slips: [[v => `${v.g}x^${Math.max(v.m, v.k)}y^${Math.max(v.n, v.l)}`, 'You took the larger exponents. A common factor can use only the smaller exponent of each letter.']],
      check: v => v.a % v.g === 0 && v.b % v.g === 0
    },
    {
      question: S`Factor: $@sx^2 - @t$`,
      first: { a: 2, b: 5 },
      draw: r => ({ a: r.int(2, 6), b: r.int(1, 12) }),
      work: v => ({ s: v.a * v.a, t: v.b * v.b }),
      when: v => gcd(v.a, v.b) === 1,
      accept: v => [`(${v.a}x-${v.b})(${v.a}x+${v.b})`],
      explanation: S`$@sx^2 = (@ax)^2$ and $@t = @b^2$. A difference of two squares gives $(@ax - @b)(@ax + @b)$.`,
      check: v => [2, 5].every(x => (v.a * x - v.b) * (v.a * x + v.b) === v.s * x * x - v.t),
      slips: [
        [v => `(${v.a}x-${v.b})(${v.a}x-${v.b})`, 'The two middle terms must cancel. One bracket needs a plus sign.'],
        [v => `(${v.s}x-${v.b})(x+${v.b})`, S`Multiply out and look at the middle term. Both brackets start with the same term.`]
      ]
    },
    trinomial({ p: 2, q: 3 }, { explanation: 'Find two numbers that multiply to @t and add to @s: @p and @q.' }),
    {
      question: 'Factor completely: $x^3 @mx^2 - @tx =$?',
      first: { p: 3, q: 2 },
      draw: r => ({ p: r.int(2, 8), q: r.int(2, 8) }),
      work: (v, w) => ({ m: mid(v.q - v.p, w), t: v.p * v.q }),
      when: v => v.p !== v.q,
      accept: v => [`x(x-${v.p})(x+${v.q})`, `x(x+${v.q})(x-${v.p})`],
      explanation: '$x(x^2 @mx - @t) = x(x-@p)(x+@q)$.',
      slips: [[v => `(x-${v.p})(x+${v.q})`, 'The common factor $x$ is missing from your answer. Keep it in front of the two brackets.']],
      check: v => at(x => x * (x - v.p) * (x + v.q) === x ** 3 + (v.q - v.p) * x * x - v.t * x)
    },
    cubes(2, 1, 'Sum of cubes: $a^3 + b^3 = (a+b)(a^2 - ab + b^2)$.'),
    {
      question: 'GCF of $@ax^3 + @bx^2 - @cx$:',
      first: { g: 6, i: 1, j: 2, k: 3 },
      draw: r => ({ g: r.int(2, 9), i: r.int(1, 3), j: r.int(2, 5), k: r.int(2, 5) }),
      work: (v, w) => ({ a: v.g * v.i, b: v.g * v.j, c: v.g * v.k, l: w.lead(v.i), h: w.gcd(w.gcd(v.i, v.j), v.k) }),
      when: v => v.h === 1,
      accept: v => [`${v.g}x`],
      explanation: '$@gx(@lx^2 + @jx - @k)$. GCF is $@gx$.',
      slips: [[v => `${v.g}`, 'The number is only part of it. Each term also holds a power of $x$.']],
      check: v => at(x => v.g * x * (v.i * x * x + v.j * x - v.k) === v.a * x ** 3 + v.b * x * x - v.c * x)
    },
    {
      question: S`Factor: $x(x @p) @m(x @p)$`,
      first: { a: 3, b: 5 },
      draw: r => ({ a: r.sign() * r.int(2, 8), b: r.sign() * r.int(2, 8) }),
      work: (v, w) => ({ p: w.plus(v.a), m: w.plus(v.b), k: w.plus(v.b) }),
      when: v => Math.abs(v.a) !== Math.abs(v.b),
      accept: v => { const f = n => `(x${n < 0 ? '-' : '+'}${Math.abs(n)})`; return [f(v.a) + f(v.b), f(v.b) + f(v.a)]; },
      explanation: S`The bracket $(x @p)$ is a common factor. Take it out, and $x @k$ is left: $(x @p)(x @k)$.`,
      check: v => [2, 5].every(x => x * (x + v.a) + v.b * (x + v.a) === (x + v.a) * (x + v.b)),
      slips: [[v => { const f = n => `(x${n < 0 ? '-' : '+'}${Math.abs(n)})`; return `${f(v.a)}(x${-v.b < 0 ? '-' : '+'}${Math.abs(v.b)})`; }, 'The number in front of the second bracket keeps its sign.']]
    },
    {
      question: S`$x + @p$ is a factor of $x^2 + @bx + k$. What is $k$?`,
      first: { p: 4, q: 9 },
      draw: r => ({ p: r.int(2, 9), q: r.int(2, 12) }),
      work: v => ({ b: v.p + v.q, x: v.p * v.q }),
      when: v => v.p !== v.q,
      explanation: S`The other factor is $x + @q$, because $@p + @q = @b$. So $k = @p \cdot @q = @x$.`,
      slips: [
        [v => v.q, 'That is the number in the other bracket. Multiply both numbers.'],
        [v => v.p * v.b, 'The two numbers in the brackets add to the middle coefficient. Find the second one first.']
      ]
    },
    {
      question: 'Factor out GCF: $@ax + @b =$?',
      first: { g: 5, c: 2, d: 3 },
      draw: r => ({ g: r.int(2, 9), c: r.int(2, 7), d: r.int(1, 9) }),
      work: (v, w) => ({ a: v.g * v.c, b: v.g * v.d, h: w.gcd(v.c, v.d) }),
      when: v => v.h === 1,
      accept: v => [`${v.g}(${v.c}x+${v.d})`, `${v.g}(${v.c}x + ${v.d})`],
      explanation: 'GCF = @g. $@g(@cx + @d)$.',
      slips: [[v => `${v.g}(${v.c}x+${v.b})`, 'The second term has to be divided by $@g$ too.']],
      check: v => at(x => v.g * (v.c * x + v.d) === v.a * x + v.b)
    },
    {
      question: 'Factor: $x^2 @mx - @t =$?',
      first: { p: 4, q: 3 },
      draw: r => ({ p: r.int(2, 9), q: r.int(2, 9) }),
      work: (v, w) => ({ m: mid(v.q - v.p, w), t: v.p * v.q, o: -v.p, s: v.q - v.p }),
      when: v => v.p !== v.q,
      accept: v => both(`(x-${v.p})`, `(x+${v.q})`),
      explanation: S`Numbers: $@o \times @q = -@t$, $@o + @q = @s$.`,
      slips: [[v => `(x+${v.p})(x-${v.q})`, 'The product fits, and the middle term has the opposite sign. Swap the two signs.']],
      check: v => at(x => (x - v.p) * (x + v.q) === x * x + v.s * x - v.t)
    },
    {
      question: 'Factor completely: $x^4 - @c =$?',
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 10) }),
      work: v => ({ s: v.a * v.a, c: v.a ** 4 }),
      accept: v => [`(x-${v.a})(x+${v.a})(x^2+${v.s})`, `(x+${v.a})(x-${v.a})(x^2+${v.s})`, `(x^2+${v.s})(x-${v.a})(x+${v.a})`, `(x^2+${v.s})(x+${v.a})(x-${v.a})`],
      explanation: 'Difference of squares twice: $(x^2-@s)(x^2+@s) = (x-@a)(x+@a)(x^2+@s)$.',
      slips: [
        [v => `(x^2-${v.s})(x^2+${v.s})`, 'The first bracket is again a difference of squares. Factor it once more.'],
        [v => `(x-${v.a})^4`, 'A power of one bracket has middle terms. Treat $x^4$ as the square of $x^2$.']
      ],
      check: v => at(x => (x - v.a) * (x + v.a) * (x * x + v.s) === x ** 4 - v.c)
    },
    {
      question: 'Factor using grouping: $x^3 + @ax^2 + @bx + @c =$?',
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }),
      work: v => ({ c: v.a * v.b }),
      when: v => v.a !== v.b,
      accept: v => both(`(x^2+${v.b})`, `(x+${v.a})`),
      explanation: '$x^2(x+@a) + @b(x+@a) = (x^2+@b)(x+@a)$.',
      slips: [[v => `(x^2+${v.a})(x+${v.b})`, 'The two numbers changed places. The bracket that both groups share is $x+@a$.']],
      check: v => at(x => (x * x + v.b) * (x + v.a) === x ** 3 + v.a * x * x + v.b * x + v.c)
    },
    {
      question: S`Factor: $x^2 @mxy @ky^2$`,
      first: { p: 2, q: 5 },
      draw: r => ({ p: r.sign() * r.int(2, 9), q: r.sign() * r.int(2, 9) }),
      work: (v, w) => { const s = v.p + v.q; return { s, t: v.p * v.q, m: `${s < 0 ? '-' : '+'} ${w.lead(Math.abs(s))}`, k: w.plus(v.p * v.q), i: w.plus(v.p), j: w.plus(v.q) }; },
      when: v => v.p < v.q && v.s !== 0,
      accept: v => { const f = n => `(x${n < 0 ? '-' : '+'}${Math.abs(n)}y)`; return [f(v.p) + f(v.q), f(v.q) + f(v.p)]; },
      explanation: S`The numbers $@p$ and $@q$ have the product $@t$ and the sum $@s$. The result is $(x @iy)(x @jy)$.`,
      check: v => [[2, 3], [5, 1]].every(([x, y]) => (x + v.p * y) * (x + v.q * y) === x * x + v.s * x * y + v.t * y * y),
      slips: [[v => { const f = n => `(x${n < 0 ? '-' : '+'}${Math.abs(n)}y)`; return f(-v.p) + f(-v.q); }, S`The product fits, and the sum has the wrong sign. Swap both signs.`]]
    },
    cubes(3, -1, 'Difference of cubes: $a^3 - b^3 = (a-b)(a^2+ab+b^2)$.'),
    {
      question: 'Factor: $@ax^2 + @bx + @c =$?',
      first: { a: 2, p: 1, q: 3 },
      draw: r => ({ a: r.pick([2, 3, 5]), p: r.int(1, 7), q: r.int(2, 7) }),
      work: (v, w) => ({ b: v.a * v.q + v.p, c: v.p * v.q, t: v.a * v.p * v.q, n: v.a * v.q, h: w.gcd(v.a, v.p) }),
      when: v => v.h === 1 && v.p !== v.q,
      accept: v => both(`(${v.a}x+${v.p})`, `(x+${v.q})`),
      explanation: S`AC method: $@a \times @c = @t$. Pair: $@p, @n$. $(@ax+@p)(x+@q)$.`,
      slips: [[v => `(${v.a}x+${v.q})(x+${v.p})`, 'Expand your brackets and compare the middle term. The two constants belong in the other brackets.']],
      check: v => at(x => (v.a * x + v.p) * (x + v.q) === v.a * x * x + v.b * x + v.c)
    },
    cubes(4, 1, 'Sum of cubes with $b = @a$: $(x+@a)(x^2-@ax+@s)$.'),
    {
      question: 'Perfect square trinomial: $x^2 + @bx + @s =$?',
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 15) }),
      work: v => ({ b: 2 * v.a, s: v.a * v.a }),
      accept: v => [`(x+${v.a})^2`],
      explanation: '$(x + @a)^2$.',
      slips: [[v => `(x+${v.b})^2`, 'The number in the bracket is half of the middle coefficient $@b$.']],
      check: v => at(x => (x + v.a) ** 2 === x * x + v.b * x + v.s)
    },
    {
      question: 'Factor completely: $@kx^3 - @cx =$?',
      first: { k: 3, a: 2 },
      draw: r => ({ k: r.int(2, 7), a: r.int(2, 6) }),
      work: v => ({ s: v.a * v.a, c: v.k * v.a * v.a }),
      accept: v => [`${v.k}x(x-${v.a})(x+${v.a})`, `${v.k}x(x+${v.a})(x-${v.a})`],
      explanation: '$@kx(x^2 - @s) = @kx(x-@a)(x+@a)$.',
      slips: [[v => `x(x-${v.a})(x+${v.a})`, 'The number $@k$ is a common factor too. Keep it in front.']],
      check: v => at(x => v.k * x * (x - v.a) * (x + v.a) === v.k * x ** 3 - v.c * x)
    },
    {
      question: S`For which positive number $k$ is $x^2 + kx + @s$ the square of a bracket?`,
      first: { a: 7 },
      draw: r => ({ a: r.int(3, 15) }),
      work: v => ({ s: v.a * v.a, x: 2 * v.a }),
      explanation: S`$@s = @a^2$, so the bracket is $(x + @a)$. Its square has the middle term $2 \cdot @a \cdot x$, so $k = 2 \cdot @a = @x$.`,
      slips: [
        [v => v.a, 'That is the number in the bracket. The middle term contains it twice.'],
        [v => v.s / 2, S`You halved @s. Take its square root to find the number in the bracket.`]
      ]
    },
    {
      question: 'Completing the square turns $x^2 + @bx$ into $(x+@a)^2$. Which number is added?',
      first: { a: 4 },
      draw: r => ({ a: r.int(3, 15) }),
      work: v => ({ b: 2 * v.a, x: v.a * v.a }),
      explanation: '$(@b/2)^2 = @x$.',
      slips: [[v => v.a, 'That is the number inside the bracket. The number you add is its square.']]
    },
    {
      question: S`Factor out the greatest common factor: $@ax^2y + @bxy^2$`,
      first: { g: 4, p: 2, q: 3 },
      draw: r => ({ g: r.int(2, 9), p: r.int(1, 6), q: r.int(1, 6) }),
      work: (v, w) => ({ a: v.g * v.p, b: v.g * v.q, i: w.lead(v.p), j: w.lead(v.q) }),
      when: v => v.p !== v.q && gcd(v.p, v.q) === 1 && v.g !== 7,
      accept: v => { const n = k => (k === 1 ? '' : k); return [`${v.g}xy(${n(v.p)}x+${n(v.q)}y)`]; },
      explanation: S`Both terms contain @g, $x$, and $y$. Taking out $@gxy$ leaves $@ix$ and $@jy$, so the result is $@gxy(@ix + @jy)$.`,
      check: v => [[2, 3], [5, 1]].every(([x, y]) => v.g * x * y * (v.p * x + v.q * y) === v.a * x * x * y + v.b * x * y * y),
      slips: [[v => `${v.g}(${v.p === 1 ? '' : v.p}x^2y+${v.q === 1 ? '' : v.q}xy^2)`, 'Both terms still share letters. Take out one $x$ and one $y$ as well.']]
    },
    {
      question: S`Factor: $(x @p)^2 - @s$`,
      first: { a: 1, b: 5 },
      draw: r => ({ a: r.sign() * r.int(1, 7), b: r.int(2, 9) }),
      work: (v, w) => ({ p: w.plus(v.a), s: v.b * v.b, i: w.plus(v.a - v.b), j: w.plus(v.a + v.b) }),
      when: v => Math.abs(v.a) !== v.b,
      accept: v => { const f = n => `(x${n < 0 ? '-' : '+'}${Math.abs(n)})`; return [f(v.a - v.b) + f(v.a + v.b), f(v.a + v.b) + f(v.a - v.b)]; },
      explanation: S`$@s = @b^2$, so this is a difference of two squares: $(x @p - @b)(x @p + @b)$. Put the numbers together to get $(x @i)(x @j)$.`,
      check: v => [2, 5].every(x => (x + v.a) ** 2 - v.s === (x + v.a - v.b) * (x + v.a + v.b)),
      slips: [[v => `(x-${v.b})(x+${v.b})`, 'You left out the number inside the bracket. The first square belongs to the whole bracket.']]
    },
    {
      question: S`$@cx^3 + @d = (@px + @q)(@sx^2 + bx + @t)$ for every $x$. What is $b$?`,
      first: { p: 2, q: 3 },
      draw: r => ({ p: r.int(2, 5), q: r.int(1, 6) }),
      work: v => ({ c: v.p ** 3, d: v.q ** 3, s: v.p * v.p, t: v.q * v.q, x: -v.p * v.q, k: v.p * v.q }),
      when: v => gcd(v.p, v.q) === 1,
      hint: S`<p>Multiply out. The two terms with $x^2$ must cancel.</p>`,
      explanation: S`The terms with $x^2$ are $@px \cdot bx$ and $@q \cdot @sx^2$. They cancel only if $b = -@q \cdot @p = @x$.`,
      check: v => [1, 2, 3].every(x => v.c * x ** 3 + v.d === (v.p * x + v.q) * (v.s * x * x + v.x * x + v.t)),
      slips: [
        [v => v.k, 'With a positive number the terms with $x^2$ add. They have to cancel.'],
        [v => -2 * v.k, 'That is the middle term of a square of a bracket. Here the product counts once.']
      ]
    },
    {
      question: S`A rectangle has the area $@ax^2 + @bx + @c$, and one side is $@px + @q$. What is the other side?`,
      first: { p: 2, q: 5, s: 3, t: 2 },
      draw: r => ({ p: r.int(2, 4), q: r.int(1, 7), s: r.int(2, 5), t: r.int(1, 7) }),
      work: v => ({ a: v.p * v.s, b: v.p * v.t + v.q * v.s, c: v.q * v.t, i: v.p * v.t, j: v.q * v.s }),
      when: v => gcd(v.p, v.q) === 1 && gcd(v.s, v.t) === 1 && !(v.p === v.s && v.q === v.t) && !(v.s === 5 && v.t === 9),
      accept: v => [`${v.s}x+${v.t}`],
      explanation: S`The first terms give $@px \cdot @sx = @ax^2$, and the last terms give $@q \cdot @t = @c$. The middle terms fit as well: $@i + @j = @b$. The other side is $@sx + @t$.`,
      check: v => [2, 5].every(x => (v.p * x + v.q) * (v.s * x + v.t) === v.a * x * x + v.b * x + v.c),
      slips: [[v => `${v.a - v.p}x+${v.c - v.q}`, 'You subtracted the side. An area is a product, so divide.']]
    },
    {
      question: S`Work out $@a \cdot @b + @a \cdot @c$ by factoring.`,
      first: { a: 37, b: 64 },
      draw: r => ({ a: r.int(12, 98), b: r.int(11, 89) }),
      work: v => ({ c: 100 - v.b, x: 100 * v.a }),
      when: v => v.b !== 50 && v.b % 10 !== 0 && v.a % 10 !== 0,
      explanation: S`Take out the common factor: $@a \cdot (@b + @c) = @a \cdot 100 = @x$.`,
      slips: [
        [v => v.a * v.a * 100, 'The common factor stands in front of the bracket only once.'],
        [v => 2 * v.a * 100, 'Taking out the common factor does not double it.']
      ]
    },
    {
      question: S`Factor completely: $@kx^2 @m @n$`,
      first: { k: 3, p: 2, q: 4 },
      draw: r => ({ k: r.int(2, 6), p: r.sign() * r.int(1, 7), q: r.sign() * r.int(1, 7) }),
      work: (v, w) => { const s = v.k * (v.p + v.q), t = v.k * v.p * v.q; return { s, t, m: `${s < 0 ? '-' : '+'} ${Math.abs(s)}x`, n: w.plus(t), e: `${v.p + v.q < 0 ? '-' : '+'} ${w.lead(Math.abs(v.p + v.q))}x`, f: w.plus(v.p * v.q), i: w.plus(v.p), j: w.plus(v.q) }; },
      when: v => v.p < v.q && v.s !== 0,
      accept: v => { const f = n => `(x${n < 0 ? '-' : '+'}${Math.abs(n)})`; return [`${v.k}${f(v.p)}${f(v.q)}`, `${v.k}${f(v.q)}${f(v.p)}`]; },
      explanation: S`Take out @k first: $@k(x^2 @e @f)$. The bracket factors as well, so the result is $@k(x @i)(x @j)$.`,
      check: v => [2, 5].every(x => v.k * (x + v.p) * (x + v.q) === v.k * x * x + v.s * x + v.t),
      slips: [[v => { const f = n => `(x${n < 0 ? '-' : '+'}${Math.abs(n)})`; return f(v.p) + f(v.q); }, 'The common factor is missing. It still belongs in front of the brackets.']]
    },
    {
      question: 'GCF of $@ax^@m$ and $@bx^@n$:',
      first: { g: 3, c: 2, d: 3, m: 3, n: 2 },
      draw: r => ({ g: r.int(2, 9), c: r.int(2, 5), d: r.int(2, 5), m: r.int(2, 6), n: r.int(2, 6) }),
      work: (v, w) => ({ a: v.g * v.c, b: v.g * v.d, i: Math.min(v.m, v.n), h: w.gcd(v.c, v.d) }),
      when: v => v.h === 1 && v.m !== v.n,
      accept: v => [`${v.g}x^${v.i}`, `${v.g}x${v.i}`],
      explanation: S`$\gcd(@a,@b) = @g$. $\min(x^@m, x^@n) = x^@i$. GCF = $@gx^@i$.`,
      slips: [[v => `${v.g}x^${Math.max(v.m, v.n)}`, 'The higher power does not divide both terms. Take the smaller exponent.']],
      check: v => v.a % v.g === 0 && v.b % v.g === 0
    },
    {
      question: 'Complete the square on $@ax^2 + @bx + @c$:',
      first: { a: 2, h: 2, c: 3 },
      draw: r => ({ a: r.int(2, 5), h: r.int(2, 5), c: r.int(1, 12) }),
      work: (v, w) => ({ b: 2 * v.a * v.h, i: 2 * v.h, s: v.h * v.h, t: v.a * v.h * v.h, k: v.c - v.a * v.h * v.h, m: w.plus(v.c - v.a * v.h * v.h) }),
      when: v => v.k !== 0,
      accept: (v, w) => [`${v.a}(x+${v.h})^2${w.plus(v.k).replace(' ', '')}`, `${v.a}(x+${v.h})^2 ${w.plus(v.k)}`],
      explanation: '$@a(x^2+@ix) + @c = @a(x^2+@ix+@s) + @c - @t = @a(x+@h)^2 @m$.',
      slips: [[v => `${v.a}(x+${v.h})^2+${v.c}`, 'The $@s$ you added inside the bracket is multiplied by $@a$. Subtract that product outside.']],
      check: v => at(x => v.a * (x + v.h) ** 2 + v.k === v.a * x * x + v.b * x + v.c)
    },
    {
      question: 'Without a calculator, evaluate $@a^2 - @d^2$.',
      first: { n: 1000, d: 3 },
      draw: r => ({ n: r.pick([100, 200, 500, 1000]), d: r.int(2, 9) }),
      work: v => ({ a: v.n - v.d, l: v.n - 2 * v.d, x: (v.n - 2 * v.d) * v.n }),
      hint: '<p>A difference of squares turns this into one easy multiplication.</p>',
      explanation: S`$@a^2 - @d^2 = (@a - @d)(@a + @d) = @l \cdot @n = @x$. Factoring is a tool for mental arithmetic too.`,
      slips: [[v => (v.a - v.d) ** 2, 'You squared the difference. A difference of squares is the difference times the sum.']]
    }
  ];

  /* Two solutions in the forms of the author. */
  const pair = (a, b) => [`${a}, ${b}`, `${b}, ${a}`, `${a},${b}`, `${b},${a}`];

  numbers['intermediate-algebra::quadratic-equations'] = [
    {
      question: 'Solve: $x^2 = @s$. Both solutions? Write as "a, b":',
      first: { a: 6 },
      draw: r => ({ a: r.int(2, 15) }),
      work: v => ({ s: v.a * v.a }),
      accept: v => pair(v.a, -v.a),
      explanation: S`$x = \pm @a$.`,
      slips: [[v => String(v.a), 'A negative number also has a positive square. Give both solutions.']],
      check: v => v.a * v.a === v.s && (-v.a) * (-v.a) === v.s
    },
    {
      question: 'What is the discriminant of $@ax^2 + @bx - @c = 0$?',
      first: { a: 2, b: 3, c: 5 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 9), c: r.int(1, 8) }),
      work: v => ({ q: v.b * v.b, p: 4 * v.a * v.c, x: v.b * v.b + 4 * v.a * v.c }),
      explanation: S`$\Delta = @q - 4(@a)(-@c) = @q + @p = @x$.`,
      slips: [[v => v.q - v.p, 'The constant is $-@c$. Put it into $b^2 - 4ac$ with its sign.']]
    },
    {
      question: 'Solve $x^2 @mx - @t = 0$ by factoring. Solutions? Write as "a, b":',
      first: { p: 5, q: 1 },
      draw: r => ({ p: r.int(2, 9), q: r.int(1, 9) }),
      work: (v, w) => ({ m: mid(v.q - v.p, w), t: v.p * v.q, f: v.q }),
      when: v => v.p !== v.q,
      accept: v => pair(v.p, -v.q),
      explanation: '$(x-@p)(x+@q) = 0$. $x = @p$ or $x = -@q$.',
      slips: [[v => `${-v.p}, ${v.q}`, 'These are the constants in the brackets. A solution makes its bracket equal to zero, so each sign flips.']],
      check: v => [v.p, -v.q].every(x => x * x + (v.q - v.p) * x - v.t === 0)
    },
    {
      question: 'Solve $x^2 = @ax$. Give the nonzero solution.',
      first: { a: 7 },
      draw: r => ({ a: r.int(2, 15) }),
      work: v => ({ x: v.a }),
      explanation: '$x^2 - @ax = x(x - @a) = 0$, so $x = 0$ or $x = @x$.',
      slips: [[v => -v.a, 'Move $@ax$ to the left and factor. The second factor is zero at a positive value.']],
      check: v => v.x * v.x === v.a * v.x && v.x !== 0
    },
    {
      question: 'What is the larger solution of $(x - @a)(x + @b) = 0$?',
      first: { a: 4, b: 9 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: v => ({ x: v.a }),
      explanation: 'The factors vanish at $x = @a$ and $x = -@b$.',
      slips: [[v => v.b, 'The factor $x + @b$ is zero at a negative value. Set each factor equal to zero.']],
      check: v => (v.x - v.a) * (v.x + v.b) === 0 && v.x > -v.b
    },
    {
      question: S`Solve $\frac{@p}{x} + \frac{@q}{x+1} = 1$, then enter the sum of its real solutions.`,
      first: { p: 2, q: 3 },
      draw: r => ({ p: r.int(2, 9), q: r.int(2, 9) }),
      work: v => {
        const x = v.p + v.q - 1, h = x / 2, m = h * h + v.p;
        return { x, h, m };
      },
      when: v => v.x % 2 === 0 && v.x >= 4 && !whole(Math.sqrt(v.m)),
      hint: '<p>Record the forbidden denominator values, clear denominators, and use the quadratic formula.</p>',
      explanation: S`The domain excludes $x=0$ and $x=-1$. Multiplying by $x(x+1)$ gives $@p(x+1)+@qx=x(x+1)$, so $x^2-@xx-@p=0$. The quadratic formula gives $x=@h\pm\sqrt{@m}$. Both roots are allowed, and their sum is $@x$.`,
      solution: S`For $x\neq0,-1$, clear denominators: $@p(x+1)+@qx=x(x+1)$. Rearrange to $x^2-@xx-@p=0$, then solve to obtain $x=@h\pm\sqrt{@m}$. Neither root is $0$ or $-1$, so both satisfy the original equation. Their sum is $@x$.`,
      slips: [[v => v.p + v.q, 'On the right side, $x(x+1)$ also holds an $x$ term. Move it over before you read the sum.']],
      check: v => [v.h + Math.sqrt(v.m), v.h - Math.sqrt(v.m)].every(t => near(v.p / t + v.q / (t + 1), 1)) && 2 * v.h === v.x
    },
    {
      question: 'Solve $x^2 @mx - @t = 0$. Give the positive solution.',
      first: { x: 3, q: 5 },
      draw: r => ({ x: r.int(2, 9), q: r.int(2, 11) }),
      work: (v, w) => ({ m: mid(v.q - v.x, w), t: v.q * v.x }),
      when: v => v.q !== v.x,
      explanation: '$(x + @q)(x - @x) = 0$, so the positive solution is @x.',
      slips: [[v => v.q, 'The factor with $@q$ is $x + @q$, which vanishes at a negative value. Use the other factor.']],
      check: v => v.x * v.x + (v.q - v.x) * v.x - v.t === 0 && v.x > 0
    },
    {
      question: 'Solve $@ax^2 - @bx + @r = 0$. Give the larger solution.',
      first: { a: 2, r: 3 },
      draw: r => ({ a: r.int(2, 5), r: r.int(2, 9) }),
      work: v => ({ b: v.a * v.r + 1, x: v.r }),
      explanation: S`$(@ax - 1)(x - @r) = 0$, so $x = \frac{1}{@a}$ or $x = @x$.`,
      slips: [[v => 1 / v.a, 'That is the smaller solution. Compare it with the zero of the other factor.']],
      check: v => v.a * v.x * v.x - v.b * v.x + v.r === 0 && v.x > 1 / v.a
    },
    {
      question: 'What is the positive solution of $x^2 - @s = 0$?',
      first: { x: 9 },
      draw: r => ({ x: r.int(2, 15) }),
      work: v => ({ s: v.x * v.x }),
      explanation: S`$x^2 = @s$ gives $x = \pm @x$.`,
      slips: [[v => v.s / 2, 'You halved $@s$. Undo the square with a square root.']],
      check: v => v.x * v.x === v.s && v.x > 0
    },
    {
      question: 'For which positive $b$ does $x^2 + bx + @c = 0$ have exactly one solution?',
      first: { k: 5 },
      draw: r => ({ k: r.int(2, 14) }),
      work: v => ({ c: v.k * v.k, f: 4 * v.k * v.k, x: 2 * v.k }),
      explanation: 'The discriminant $b^2 - @f$ is 0 when $b = @x$.',
      slips: [[v => v.k, 'That is the number in the repeated bracket. The coefficient $b$ is twice as large.']],
      check: v => v.x * v.x - 4 * v.c === 0
    },
    {
      question: 'What is the sum of the solutions of $x^2 - @sx + @t = 0$?',
      first: { p: 2, q: 9 },
      draw: r => ({ p: r.int(2, 7), q: r.int(3, 12) }),
      work: v => ({ s: v.p + v.q, t: v.p * v.q }),
      when: v => v.p < v.q,
      accept: v => [String(v.s)],
      explanation: S`The sum is $-\frac{b}{a} = @s$. The solutions are @p and @q.`,
      slips: [[v => -v.s, 'The sum is $-b/a$. Here $b$ is negative.']],
      check: v => [v.p, v.q].every(x => x * x - v.s * x + v.t === 0)
    },
    {
      question: 'In $@ax^2 - @bx + @c = 0$, what is the value of $b$?',
      first: { a: 5, b: 3, c: 1 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), c: r.int(1, 9) }),
      work: v => ({ x: -v.b }),
      when: v => v.a !== v.b,
      explanation: 'Compare with $ax^2 + bx + c = 0$. The sign belongs to the coefficient.',
      slips: [[v => v.b, 'The sign in front of the term is part of $b$.']],
      check: v => v.x === -v.b
    },
    {
      question: 'Two pumps fill a pool together in @t hours. Alone, the slower pump needs @d hours more than the faster one. How many hours does the faster pump need alone?',
      first: { m: 1, n: 2, k: 2 },
      draw: r => { const [m, n] = r.pick([[1, 2], [1, 3], [1, 4], [2, 3], [1, 5], [3, 4], [2, 5]]); return { m, n, k: r.int(1, 4) }; },
      work: (v, w) => { const s = v.m + v.n, x = v.k * v.m * s, y = v.k * v.n * s, t = v.k * v.m * v.n, d = y - x; return { x, y, t, d, e: d - 2 * t, p: t * d, c: t * d / x, l: d === 2 * t ? '' : `${d - 2 * t < 0 ? '-' : '+'} ${w.lead(Math.abs(d - 2 * t))}x ` }; },
      when: v => v.t >= 2 && v.y <= 60,
      explanation: S`If the faster pump needs $x$ hours, then $\frac{1}{x} + \frac{1}{x + @d} = \frac{1}{@t}$. Multiply by all three denominators and order the terms: $x^2 @l- @p = 0$, or $(x - @x)(x + @c) = 0$. A time is positive, so it is @x hours.`,
      check: v => Math.abs(1 / v.x + 1 / (v.x + v.d) - 1 / v.t) < 1e-9 && v.c - v.x === v.e,
      slips: [
        [v => v.y, 'That is the slower pump.'],
        [v => 2 * v.t, 'That is right for two equal pumps. These two need different times.']
      ]
    },
    {
      question: 'What is the product of the solutions of $@ax^2 + @bx - @c = 0$?',
      first: { a: 2, b: 5, k: 6 },
      draw: r => ({ a: r.int(2, 5), b: r.int(1, 9), k: r.int(2, 9) }),
      work: (v, w) => ({ c: v.a * v.k, x: -v.k, h: w.gcd(v.a, v.b) }),
      when: v => v.b > 1,
      explanation: S`The product is $\frac{c}{a} = @x$.`,
      slips: [[v => v.k, 'The constant term is $-@c$. Keep its sign in $c/a$.']],
      check: v => v.x === -v.c / v.a
    },
    {
      question: 'Solve $x^2 - @bx + @c = 0$ by completing the square. What is $(x - @h)^2$ equal to?',
      first: { h: 3, c: 2 },
      draw: r => ({ h: r.int(2, 9), c: r.int(2, 30) }),
      work: v => ({ b: 2 * v.h, s: v.h * v.h, x: v.h * v.h - v.c }),
      when: v => v.x >= 2,
      explanation: '$x^2 - @bx = -@c$, and adding @s gives $(x - @h)^2 = @x$.',
      slips: [[v => v.s + v.c, 'The constant $@c$ changes its sign when it moves to the right side.']],
      check: v => near((v.h + Math.sqrt(v.x)) ** 2 - v.b * (v.h + Math.sqrt(v.x)) + v.c, 0)
    },
    {
      question: S`A square's area grows by @a square units when each side grows by @d units. What was the side length?`,
      first: { x: 6, d: 3 },
      draw: r => ({ x: r.int(3, 15), d: r.int(2, 6) }),
      work: v => ({ a: 2 * v.d * v.x + v.d * v.d, m: 2 * v.d, s: v.d * v.d }),
      explanation: '$(s + @d)^2 - s^2 = @a$ gives $@ms + @s = @a$, so $s = @x$. The squared terms cancel.',
      slips: [[v => v.x + v.d, 'That is the side after the growth. The question asks for the side before it.']],
      check: v => (v.x + v.d) ** 2 - v.x ** 2 === v.a
    },
    {
      question: 'What is the vertex $x$-coordinate of $y = (x - @x)^2 + @k$?',
      first: { x: 8, k: 1 },
      draw: r => ({ x: r.int(2, 12), k: r.int(1, 12) }),
      explanation: 'The square is smallest when $x = @x$.',
      slips: [
        [v => -v.x, 'The bracket $x - @x$ is zero at a positive value of $x$.'],
        [v => v.k, 'That is the smallest value of $y$. The question asks for the $x$ where it occurs.']
      ],
      check: v => (v.x - v.x) ** 2 + v.k === v.k
    },
    {
      question: 'Two consecutive positive integers have product @p. What is the smaller one?',
      first: { x: 12 },
      draw: r => ({ x: r.int(5, 25) }),
      work: v => ({ p: v.x * (v.x + 1), m: v.x + 1 }),
      explanation: '$n(n + 1) = @p$ gives $(n - @x)(n + @m) = 0$, so $n = @x$.',
      slips: [[v => v.m, 'That is the larger of the two integers.']],
      check: v => v.x * (v.x + 1) === v.p
    },
    {
      question: 'Solve $(x + @a)^2 = 0$.',
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 15) }),
      work: v => ({ x: -v.a }),
      explanation: 'The only repeated root is $x = @x$.',
      slips: [[v => v.a, 'Set the bracket $x + @a$ equal to zero and check the sign.']],
      check: v => (v.x + v.a) ** 2 === 0
    },
    {
      question: S`What number completes the square: $x^2 + @bx + \text{?}$`,
      first: { h: 7 },
      draw: r => ({ h: r.int(2, 15) }),
      work: v => ({ b: 2 * v.h, x: v.h * v.h }),
      explanation: 'Half of @b is @h, and $@h^2 = @x$.',
      slips: [[v => v.h, 'That is half of the middle coefficient. One more step: square it.']]
    },
    {
      question: 'The equation $x^2 + kx - @c = 0$ has a root $x = @r$. Find $k$.',
      first: { r: 3, m: 8 },
      draw: r => ({ r: r.int(2, 9), m: r.int(2, 12) }),
      work: v => ({ c: v.r * v.m, q: v.r * v.r, x: v.m - v.r }),
      when: v => v.x >= 2 || v.x <= -2,
      explanation: '$@q + @rk - @c = 0$ gives $k = @x$.',
      slips: [[v => -v.x, 'Check the sign when you isolate the $k$ term.']],
      check: v => v.r * v.r + v.x * v.r - v.c === 0
    },
    {
      question: 'What is the discriminant of $x^2 - @bx + @c = 0$?',
      first: { b: 3, c: 1 },
      draw: r => ({ b: r.int(3, 11), c: r.int(1, 12) }),
      work: v => ({ x: v.b * v.b - 4 * v.c }),
      when: v => v.x > 0,
      explanation: '$(-@b)^2 - 4(1)(@c) = @x$.',
      slips: [[v => -v.b * v.b - 4 * v.c, 'The square of $-@b$ is positive. Keep the bracket around it.']]
    },
    {
      question: S`A ball's height is $h(t) = -16t^2 + @bt$ feet. After how many seconds does it return to the ground?`,
      first: { x: 4 },
      draw: r => ({ x: r.int(2, 9) }),
      work: v => ({ b: 16 * v.x }),
      explanation: '$-16t(t - @x) = 0$, so it lands at $t = @x$. The root $t = 0$ is the launch.',
      slips: [[v => v.x / 2, 'That is the time at the top of the flight. The ground is where the height is zero.']],
      check: v => -16 * v.x * v.x + v.b * v.x === 0 && v.x > 0
    },
    {
      question: 'Solve $@ax^2 = @c$. Give the negative solution.',
      first: { a: 3, k: 5 },
      draw: r => ({ a: r.int(2, 7), k: r.int(2, 10) }),
      work: v => ({ s: v.k * v.k, c: v.a * v.k * v.k, x: -v.k }),
      explanation: '$x^2 = @s$, so the negative solution is $@x$.',
      slips: [
        [v => v.k, 'The question asks for the negative solution.'],
        [v => -v.s, 'That is the value of $x^2$ with a minus sign. Take the square root.']
      ],
      check: v => v.a * v.x * v.x === v.c && v.x < 0
    },
    {
      question: 'A rectangle has perimeter @r and area @a. What is its longer side?',
      first: { p: 5, x: 8 },
      draw: r => ({ p: r.int(2, 9), x: r.int(4, 15) }),
      work: v => ({ h: v.p + v.x, r: 2 * (v.p + v.x), a: v.p * v.x }),
      when: v => v.x > v.p,
      explanation: 'The sides add to @h, so $x(@h - x) = @a$ gives $x^2 - @hx + @a = 0$. The sides are @p and @x.',
      slips: [[v => v.p, 'That is the shorter side.']],
      check: v => 2 * (v.p + v.x) === v.r && v.p * v.x === v.a && v.x > v.p
    },
    {
      question: 'A rectangular vegetable bed is @l m by @b m. A gravel path of uniform width surrounds it, and the path alone covers @a square meters. Find the width of the path in meters.',
      first: { l: 6, b: 4, x: 1 },
      draw: r => ({ b: r.int(2, 8), l: r.int(3, 12), x: r.int(1, 4) }),
      work: v => {
        const h = (v.l + v.b) / 2, a = (v.l + 2 * v.x) * (v.b + 2 * v.x) - v.l * v.b;
        return { a, p: v.l * v.b, s: 2 * (v.l + v.b), h, q: a / 4, m: -(v.x + h) };
      },
      when: v => v.l > v.b && (v.l + v.b) % 2 === 0,
      hint: '<p>With width $w$, the outer rectangle measures $(@l + 2w)$ by $(@b + 2w)$.</p>',
      explanation: '$(@l + 2w)(@b + 2w) - @p = @a$ gives $4w^2 + @sw - @a = 0$, so $w^2 + @hw - @q = 0$ with roots $@x$ and $@m$. A width is positive, so $w = @x$ m.',
      slips: [[v => v.a / (2 * (v.l + v.b)), 'The path also covers four corner squares. Subtract the area of the bed from the area of the outer rectangle.']],
      check: v => (v.l + 2 * v.x) * (v.b + 2 * v.x) - v.l * v.b === v.a
    }
  ];

  numbers['intermediate-algebra::rational-expressions'] = [
    {
      question: S`Simplify: $\frac{@ax^2}{@bx} =$?`,
      first: { k: 2, b: 3 },
      draw: r => ({ k: r.int(2, 9), b: r.int(2, 8) }),
      work: v => ({ a: v.k * v.b }),
      accept: v => [`${v.k}x`],
      explanation: '$@ax^2 / @bx = @kx$.',
      slips: [[v => `${v.k}x^2`, 'Cancel one factor of $x$ with the one below.']],
      check: v => at(x => v.a * x * x / (v.b * x) === v.k * x)
    },
    {
      question: S`$\frac{@a}{x} + \frac{@b}{x} =$?`,
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }),
      work: v => ({ s: v.a + v.b }),
      accept: v => [`${v.s}/x`],
      explanation: S`Same denominator: $\frac{@s}{x}$.`,
      slips: [[v => `${v.s}/(2x)`, 'The denominators are equal already, so keep one of them. Only the numerators add.']],
      check: v => near(v.a / 7 + v.b / 7, v.s / 7)
    },
    {
      question: S`Simplify: $\frac{x^2 - @s}{x + @a} =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 14) }),
      work: v => ({ s: v.a * v.a }),
      accept: v => [`x-${v.a}`, `x - ${v.a}`],
      explanation: S`$\frac{(x+@a)(x-@a)}{x+@a} = x - @a$.`,
      slips: [[v => `x+${v.a}`, 'Factor the top into two brackets. The one that matches the bottom cancels, and the other one stays.']],
      check: v => at(x => (x * x - v.s) / (x + v.a) === x - v.a)
    },
    {
      question: S`Simplify: $\frac{@gx^2 + @px}{x + @a} =$? (for $x \neq -@a$)`,
      first: { k: 1, a: 5 },
      draw: r => ({ k: r.int(2, 6), a: r.int(2, 9) }),
      work: (v, w) => ({ g: w.lead(v.k), p: v.k * v.a, o: w.lead(v.k) }),
      accept: v => [`${v.k === 1 ? '' : v.k}x`],
      explanation: S`$\frac{@gx(x + @a)}{x + @a} = @ox$.`,
      slips: [[v => `${v.k === 1 ? '' : v.k}x+${v.p}`, 'Factor the top before you cancel. A single term cannot cancel against part of a sum.']],
      check: v => at(x => (v.k * x * x + v.p * x) / (x + v.a) === v.k * x)
    },
    {
      question: S`Multiply: $\frac{@a}{x} \cdot \frac{x^2}{@b} =$? (for $x \neq 0$)`,
      first: { a: 3, d: 2 },
      draw: r => ({ a: r.int(2, 9), d: r.int(2, 9) }),
      work: v => ({ b: v.a * v.d }),
      accept: v => [`x/${v.d}`],
      explanation: S`$\frac{@ax^2}{@bx} = \frac{x}{@d}$.`,
      slips: [[v => `${v.d}x`, 'The larger number stands below. After you cancel, the factor that is left stays in the bottom.']],
      check: v => near(v.a / 7 * 49 / v.b, 7 / v.d)
    },
    {
      question: S`Divide: $\frac{@a}{x} \div \frac{@b}{x^2} =$? (for $x \neq 0$)`,
      first: { b: 2, k: 2 },
      draw: r => ({ b: r.int(2, 7), k: r.int(2, 9) }),
      work: v => ({ a: v.b * v.k }),
      accept: v => [`${v.k}x`],
      explanation: S`Multiply by the reciprocal: $\frac{@a}{x} \cdot \frac{x^2}{@b} = @kx$.`,
      slips: [[v => `${v.a * v.b}/x^3`, 'You multiplied by the second fraction as it stands. Flip it first, then multiply.']],
      check: v => near((v.a / 7) / (v.b / 49), v.k * 7)
    },
    {
      question: S`Evaluate $\frac{x^2 - @s}{x - @a}$ at $x = @t$. Simplify first.`,
      first: { a: 4, t: 10 },
      draw: r => ({ a: r.int(2, 9), t: r.int(10, 30) }),
      work: v => ({ s: v.a * v.a, x: v.t + v.a }),
      hint: '<p>Factor the numerator as a difference of squares.</p>',
      explanation: S`$\frac{(x - @a)(x + @a)}{x - @a} = x + @a$, so the value is $@x$.`,
      slips: [[v => v.t - v.a, 'The factor that cancels is $x - @a$. The factor that stays has a plus sign.']],
      check: v => (v.t * v.t - v.s) / (v.t - v.a) === v.x
    },
    {
      question: S`Solve $\frac{@a}{x} + \frac{1}{@n} = 1$.`,
      first: { n: 4, k: 1 },
      draw: r => ({ n: r.int(2, 9), k: r.int(1, 6) }),
      work: (v, w) => ({ a: v.k * (v.n - 1), x: v.k * v.n, p: v.n - 1 }),
      when: v => v.a >= 2,
      hint: S`<p>Isolate $\frac{@a}{x}$ first.</p>`,
      explanation: S`$\frac{@a}{x} = \frac{@p}{@n}$, so $x = @x$. The value is allowed because $@x \neq 0$.`,
      slips: [[v => v.a, 'Subtract the fraction from $1$ before you solve for $x$.']],
      check: v => near(v.a / v.x + 1 / v.n, 1)
    },
    {
      question: 'Two pumps together fill a tank in @t hours. The first pump alone needs @a hours. How many hours does the second pump need alone?',
      first: { i: 2, j: 0 },
      draw: r => ({ i: r.int(0, 9), j: r.int(0, 1) }),
      work: v => {
        const [t, p, q] = [[2, 3, 6], [3, 4, 12], [4, 6, 12], [6, 10, 15], [4, 5, 20], [6, 9, 18], [8, 12, 24], [12, 20, 30], [5, 6, 30], [6, 8, 24]][v.i];
        return { t, a: v.j ? q : p, x: v.j ? p : q };
      },
      hint: '<p>Subtract the known rate from the joint rate.</p>',
      explanation: S`$\frac{1}{@t} - \frac{1}{@a} = \frac{1}{@x}$ tank per hour, so the second pump needs @x hours.`,
      slips: [[v => v.a - v.t, 'Hours do not subtract here. Subtract the rates, in tanks per hour.']],
      check: v => near(1 / v.a + 1 / v.x, 1 / v.t)
    },
    {
      question: S`Two resistors of @a ohms and @b ohms are in parallel, so $\frac{1}{R} = \frac{1}{@a} + \frac{1}{@b}$. Find $R$ in ohms.`,
      first: { i: 1, k: 1 },
      draw: r => ({ i: r.int(0, 3), k: r.int(1, 6) }),
      work: v => {
        const [a, b, x] = [[6, 3, 2], [12, 4, 3], [20, 5, 4], [15, 10, 6]][v.i];
        return { a: a * v.k, b: b * v.k, x: x * v.k, s: a * v.k + b * v.k, p: a * b * v.k * v.k };
      },
      hint: '<p>Add the two fractions, then take the reciprocal.</p>',
      explanation: S`$\frac{1}{R} = \frac{@s}{@p} = \frac{1}{@x}$, so $R = @x$ ohms. It is smaller than either resistor, as a parallel pair must be.`,
      slips: [[v => v.s, 'You added the resistances. In parallel you add the reciprocals, then take the reciprocal of the sum.']],
      check: v => near(1 / v.a + 1 / v.b, 1 / v.x)
    },
    {
      question: 'A cyclist rides @d km out at @a km/h and returns along the same road at @b km/h. Find the average speed for the whole trip in km/h.',
      first: { i: 0, j: 0, k: 1 },
      draw: r => ({ i: r.int(0, 6), j: r.int(0, 1), k: r.int(1, 3) }),
      work: (v, w) => {
        const [p, q, x, l] = [[15, 10, 12, 30], [12, 6, 8, 12], [30, 20, 24, 60], [24, 12, 16, 24], [20, 12, 15, 60], [18, 9, 12, 18], [28, 21, 24, 84]][v.i];
        const a = v.j ? q : p, b = v.j ? p : q, d = l * v.k;
        return { a, b, x, d, m: d / a, n: d / b, s: 2 * d, t: d / a + d / b, g: w.round((p + q) / 2, 1) };
      },
      when: v => v.d <= 90,
      hint: '<p>Average speed is total distance over total time.</p>',
      explanation: S`Times are @m h and @n h, so the average is $\frac{@s}{@t} = @x$ km/h. Averaging @a and @b gives @g and ignores that more time is spent at the slower speed.`,
      slips: [[v => (v.a + v.b) / 2, 'You averaged the two speeds. The slower part takes longer, so divide the total distance by the total time.']],
      check: v => near(2 * v.d / (v.d / v.a + v.d / v.b), v.x)
    },
    {
      question: S`Solve $\frac{x}{x - @a} - \frac{@b}{x + @a} = \frac{@c}{x^2 - @s}$. Give the only valid solution.`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 9) }),
      work: (v, w) => {
        const x = v.b - 2 * v.a, k = v.a - v.b;
        return { c: 2 * v.a * v.a, s: v.a * v.a, x, m: mid(k, w), t: w.plus(v.a * x) };
      },
      when: v => v.x !== 0 && v.a !== v.b && v.b !== 3 * v.a && v.b !== v.a,
      hint: '<p>Multiply by $(x - @a)(x + @a)$ and remember the excluded values.</p>',
      explanation: S`$x(x + @a) - @b(x - @a) = @c$ gives $x^2 @mx @t = 0$ with roots $@a$ and $@x$. The value @a is excluded, leaving $x = @x$.`,
      slips: [[v => v.a, 'That value makes a denominator zero, so it is excluded. Use the other root.']],
      check: v => near(v.x / (v.x - v.a) - v.b / (v.x + v.a), v.c / (v.x * v.x - v.s))
    },
    {
      question: 'A boat moves at @s km/h in still water. It travels @d km downstream in the same time it takes to travel @e km upstream. Find the speed of the current in km/h.',
      first: { s: 12, x: 2, k: 2.5 },
      draw: r => ({ s: r.int(8, 20), x: r.int(1, 5), k: r.pick([1.5, 2, 2.5, 3]) }),
      work: (v, w) => {
        const d = v.k * (v.s + v.x), e = v.k * (v.s - v.x);
        return { d, e, f: v.s + v.x, g: v.s - v.x, p: w.round(d * v.s, 2), q: w.round(e * v.s, 2) };
      },
      when: v => whole(v.d) && whole(v.e),
      hint: '<p>With current $c$, the speeds are $@s + c$ and $@s - c$.</p>',
      explanation: S`$\frac{@d}{@s + c} = \frac{@e}{@s - c}$ gives $@p - @dc = @q + @ec$, so $c = @x$. Check: $\frac{@d}{@f} = \frac{@e}{@g} = @k$ hours.`,
      slips: [[v => v.s + v.x, 'That is the speed downstream. The current is the part above the speed in still water.']],
      check: v => near(v.d / (v.s + v.x), v.e / (v.s - v.x))
    },
    {
      question: S`As $x$ grows without bound, $\frac{@ax + @b}{@dx - @c}$ approaches which number? Check your idea with $x = 1000$.`,
      first: { m: 2, d: 2, b: 1, c: 3 },
      draw: r => ({ m: r.int(2, 9), d: r.int(2, 5), b: r.int(1, 9), c: r.int(1, 9) }),
      work: (v, w) => ({ a: v.m * v.d, x: v.m, y: w.round((v.m * v.d * 1000 + v.b) / (v.d * 1000 - v.c), 4) }),
      hint: '<p>For large $x$, the constants barely matter.</p>',
      explanation: S`Divide top and bottom by $x$: $\frac{@a + @b/x}{@d - @c/x}$ approaches $\frac{@a}{@d} = @x$. At $x = 1000$ the value is about @y.`,
      slips: [[v => -v.b / v.c, 'That is the value at $x = 0$. For large $x$, compare the terms that hold $x$.']],
      check: v => Math.abs((v.a * 1e9 + v.b) / (v.d * 1e9 - v.c) - v.x) < 1e-6
    },
    {
      question: S`For what value of $x$ is $\frac{x+@a}{x-@x}$ undefined?`,
      first: { a: 1, x: 5 },
      draw: r => ({ a: r.int(1, 9), x: r.int(2, 14) }),
      explanation: S`$x - @x = 0 \Rightarrow x = @x$.`,
      slips: [
        [v => -v.a, 'That value makes the top zero, so the fraction equals zero there. Look at the bottom.'],
        [v => -v.x, 'Check the sign. Your value has to turn $x - @x$ into zero.']
      ]
    }
  ];

  numbers['intermediate-algebra::inequalities-sign-charts'] = [
    {
      question: S`How many integers satisfy $@l \lt @c - @kx \le @r$?`,
      first: { k: 2, c: 1, a: 3, b: 3 },
      draw: r => ({ k: r.int(2, 4), c: r.int(1, 5), a: r.int(1, 6), b: r.int(2, 6) }),
      work: v => ({ l: v.c - v.k * v.b, r: v.c + v.k * v.a, o: -v.a, x: v.a + v.b }),
      when: v => v.l < 0,
      hint: '<p>What does dividing by a negative number do to each sign?</p>',
      explanation: S`Subtract $@c$ and divide by $-@k$, reversing both signs: $@o \le x \lt @b$.`,
      slips: [[v => v.x + 1, 'One end of the interval is strict. Do not count that integer.']],
      check: v => run(-60, 60).filter(t => v.l < v.c - v.k * t && v.c - v.k * t <= v.r).length === v.x
    },
    {
      question: 'How many integers satisfy $|x - @c| \\lt @r$?',
      first: { c: 5, r: 3 },
      draw: r => ({ c: r.int(2, 12), r: r.int(2, 9) }),
      work: v => ({ l: v.c - v.r, u: v.c + v.r, x: 2 * v.r - 1 }),
      hint: '<p>Within @r of @c.</p>',
      explanation: 'The set is $(@l, @u)$.',
      slips: [[v => 2 * v.r + 1, 'The inequality is strict, so the two endpoints do not count.']],
      check: v => run(-60, 60).filter(t => Math.abs(t - v.c) < v.r).length === v.x
    },
    {
      question: S`A part must satisfy $|d - @c| \le @t$ with $d$ in mm. Enter the largest allowed $d$.`,
      first: { c: 25, t: 0.05 },
      draw: r => ({ c: r.pick([8, 10, 12, 15, 20, 25, 30, 40, 50, 75]), t: r.pick([0.02, 0.03, 0.05, 0.1, 0.2, 0.25, 0.4]) }),
      work: (v, w) => ({ x: w.round(v.c + v.t, 3) }),
      hint: '<p>Center plus radius.</p>',
      explanation: S`$d \le @x$.`,
      slips: [[(v, w) => w.round(v.c - v.t, 3), 'That is the smallest allowed value. The largest one lies above the center.']],
      check: v => near(v.x - v.c, v.t)
    },
    {
      question: S`Enter the length of the solution interval of $x^2 @mx - @t \lt 0$.`,
      first: { p: 5, q: 3 },
      draw: r => ({ p: r.int(2, 9), q: r.int(2, 9) }),
      work: (v, w) => ({ m: mid(v.p - v.q, w), t: v.p * v.q, o: -v.p, x: v.p + v.q }),
      when: v => v.p !== v.q,
      hint: '<p>Factor first.</p>',
      explanation: S`$(x + @p)(x - @q) \lt 0$ on $(@o, @q)$.`,
      slips: [[v => Math.abs(v.p - v.q), 'The roots have opposite signs. The distance between them is larger than their difference in size.']],
      check: v => [-v.p, v.q].every(x => x * x + (v.p - v.q) * x - v.t === 0) && v.q + v.p === v.x
    },
    {
      question: S`How many integers satisfy $x^2 \le @s$?`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 15) }),
      work: v => ({ s: v.a * v.a, o: -v.a, x: 2 * v.a + 1 }),
      hint: '<p>Include negative integers and zero.</p>',
      explanation: 'The set is $[@o, @a]$.',
      slips: [[v => v.a, 'Negative integers and zero satisfy it too.']],
      check: v => run(-40, 40).filter(t => t * t <= v.s).length === v.x
    },
    {
      question: S`How many integers satisfy $\frac{@a - x}{x + @b} \ge 0$?`,
      first: { a: 5, b: 2 },
      draw: r => ({ a: r.int(2, 7), b: r.int(2, 4) }),
      work: v => ({ o: -v.b, x: v.a + v.b, l: run(1 - v.b, v.a).join(', ') }),
      when: v => v.x <= 10,
      hint: '<p>The numerator is positive on the left of its zero.</p>',
      explanation: 'The set is $(@o, @a]$, which holds $@l$.',
      slips: [[v => v.x + 1, 'One end makes the denominator zero. That integer does not count.']],
      check: v => run(-40, 40).filter(t => t !== -v.b && (v.a - t) / (t + v.b) >= 0).length === v.x
    },
    {
      question: S`Enter the smallest positive integer satisfying $\frac{x + @a}{x - @b} \gt 0$.`,
      first: { a: 1, b: 4 },
      draw: r => ({ a: r.int(1, 9), b: r.int(2, 14) }),
      work: v => ({ o: -v.a, x: v.b + 1 }),
      hint: '<p>Find the critical values.</p>',
      explanation: S`The set is $x \lt @o$ or $x \gt @b$.`,
      slips: [[v => v.b, 'At $x = @b$ the denominator is zero. Take the next integer.']],
      check: v => run(1, 40).find(t => t !== v.b && (t + v.a) / (t - v.b) > 0) === v.x
    },
    {
      question: S`How many integers satisfy $\frac{@k}{x + @a} \ge @m$?`,
      first: { a: 1, m: 2, x: 5 },
      draw: r => ({ a: r.int(1, 4), m: r.int(2, 5), x: r.int(3, 8) }),
      work: v => {
        const top = v.x - v.a;
        return { k: v.m * v.x, q: v.m * v.x - v.m * v.a, o: -v.a, t: top, l: run(1 - v.a, top).join(', ') };
      },
      when: v => v.t >= 1,
      hint: '<p>Move @m to the left and combine.</p>',
      explanation: S`$\frac{@k}{x+@a} - @m = \frac{@q - @mx}{x + @a} \ge 0$ on $(@o, @t]$, which holds $@l$.`,
      slips: [[v => v.x + 1, 'The value that makes the denominator zero is not part of the set.']],
      check: v => run(-60, 60).filter(t => t !== -v.a && v.k / (t + v.a) >= v.m).length === v.x
    },
    {
      question: S`The solution of $|@b - @kx| \gt @c$ has two pieces. Enter the right endpoint of the left-hand piece.`,
      first: { b: 5, k: 2, t: 2 },
      draw: r => ({ b: r.int(1, 9), k: r.int(2, 4), t: r.int(1, 6) }),
      work: v => ({ c: v.b + v.k * v.t, x: -v.t, r: (2 * v.b + v.k * v.t) / v.k }),
      when: v => whole(v.r),
      hint: '<p>Split into two cases and watch the division by $-@k$.</p>',
      explanation: S`$@b - @kx \gt @c$ gives $x \lt @x$, and $@b - @kx \lt -@c$ gives $x \gt @r$.`,
      slips: [[v => v.r, 'That is the left endpoint of the right-hand piece. Solve the case with the positive bound.']],
      check: v => v.b - v.k * v.x === v.c
    },
    {
      question: S`How many integers from $-@n$ to $@n$ satisfy $(x + @a)(x - @b)^2 \le 0$?`,
      first: { n: 6, a: 2, b: 3 },
      draw: r => ({ n: r.int(5, 9), a: r.int(2, 4), b: r.int(2, 5) }),
      work: v => ({ o: -v.a, x: v.n - v.a + 2, l: run(-v.n, -v.a).join(', ') }),
      when: v => v.n - v.a <= 5,
      hint: '<p>Test x = @b on its own.</p>',
      explanation: S`The set is $x \le @o$ together with the single point $@b$. The integers are $@l$, and $@b$.`,
      slips: [[v => v.x - 1, 'The square is zero at $x = @b$, so that integer satisfies the inequality too.']],
      check: v => run(-v.n, v.n).filter(t => (t + v.a) * (t - v.b) ** 2 <= 0).length === v.x
    },
    {
      question: S`For which largest integer $k$ does $x^2 - @bx + k \lt 0$ have at least one real solution?`,
      first: { h: 3 },
      draw: r => ({ h: r.int(2, 12) }),
      work: v => ({ b: 2 * v.h, s: v.h * v.h, x: v.h * v.h - 1 }),
      hint: '<p>Complete the square.</p>',
      explanation: S`The minimum of $x^2 - @bx + k$ is $k - @s$ at $x = @h$, so we need $k \lt @s$.`,
      slips: [[v => v.s, 'At that value the minimum is exactly $0$, and the inequality is strict. Take the next integer below.']],
      check: v => v.h * v.h - v.b * v.h + v.x < 0 && v.h * v.h - v.b * v.h + v.x + 1 === 0
    }
  ];
})();
