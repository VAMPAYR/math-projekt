/* Problems of Calculus 1B: Rules, Applications, and the Integral that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs calculus1 tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};

  const forms = (w, p, q) => {
    const d = String(p / q);
    return [...new Set(d.replace(/^-?\d+\.?/, '').length <= 4 ? [w.slash(p, q), d] : [w.slash(p, q)])];
  };
  const par = n => (n < 0 ? `(${n})` : String(n));

  numbers['calculus1::limits-continuity'] = [
    {
      question: S`$\lim_{x \to @c} (@ax @s) =$?`,
      first: { a: 2, b: 1, c: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.sign() * r.int(1, 12), c: r.sign() * r.int(1, 8) }),
      work: (v, w) => ({ s: w.plus(v.b), l: par(v.c), x: v.a * v.c + v.b }),
      explanation: S`Direct substitution: $@a \cdot @l @s = @x$.`,
      slips: [
        [v => v.c + v.b, S`You left out the factor @a. Multiply it by the number that you put in for $x$.`],
        [v => v.a * v.c, S`You stopped after the product. The constant term belongs to the function too.`]
      ]
    },
    {
      question: S`$\lim_{x \to @c} (x^2 @s) =$?`,
      first: { b: 3, c: 0 },
      draw: r => ({ b: r.sign() * r.int(1, 15), c: r.int(-9, 9) }),
      work: (v, w) => ({ s: w.plus(v.b), l: v.c < 0 ? `(${v.c})` : String(v.c), q: v.c * v.c, x: v.c * v.c + v.b }),
      when: v => v.c !== 0 && v.c !== 2 && v.q !== 2 * v.c + v.b,
      explanation: S`Direct substitution: $@q @s = @x$.`,
      slips: [
        [v => v.q, S`That is only the value of $x^2$. Include the constant term.`],
        [v => 2 * v.c + v.b, S`$x^2$ means $x$ times $x$. You doubled the number.`]
      ]
    },
    {
      question: S`$\lim_{x \to @a} \frac{x^2-@q}{x-@a} =$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 25) }),
      work: v => ({ q: v.a * v.a, x: 2 * v.a }),
      explanation: S`Factor: $\frac{(x-@a)(x+@a)}{x-@a} = x+@a$, which tends to $@a + @a = @x$.`,
      check: v => v.x === v.a + v.a,
      slips: [
        [v => 0, S`The form $0/0$ does not settle the value. Factor the top and cancel first.`],
        [v => v.a, S`After canceling you have $x + @a$. Put @a in for $x$ in that sum.`]
      ]
    },
    {
      question: S`$\lim_{x \to \infty} \frac{@ax^@n + @b}{@cx^@n - x} =$?`,
      first: { a: 5, b: 1, c: 2, n: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 12), c: r.int(2, 9), n: r.int(2, 5) }),
      work: (v, w) => ({ f: w.frac(v.a, v.c), x: v.a / v.c }),
      when: v => v.a !== v.c,
      accept: (v, w) => forms(w, v.a, v.c),
      explanation: S`The degrees are equal, so the limit is the ratio of the leading coefficients, $@f$.`,
      check: v => Math.abs(v.c * v.x - v.a) < 1e-9,
      slips: [
        [v => v.c / v.a, S`You turned the ratio over. The coefficient from the numerator goes on top.`],
        [v => 0, S`A limit of 0 needs a larger degree in the denominator. Compare the two degrees.`]
      ]
    },
    {
      question: S`A table gives $f(@p) = @q$, $f(@r) = @s$, $f(@t) = @u$, $f(@e) = @k$. What value does $\lim_{x \to @c} f(x)$ appear to have?`,
      first: { c: 2, L: 5, m: 2 },
      draw: r => ({ c: r.int(1, 9), L: r.int(3, 30), m: r.sign() * r.int(2, 8) }),
      work: (v, w) => ({ p: w.round(v.c - 0.1, 2), q: w.round(v.L - 0.1 * v.m, 2), r: w.round(v.c - 0.01, 2), s: w.round(v.L - 0.01 * v.m, 2), t: w.round(v.c + 0.01, 2), u: w.round(v.L + 0.01 * v.m, 2), e: w.round(v.c + 0.1, 2), k: w.round(v.L + 0.1 * v.m, 2), x: v.L }),
      when: v => v.c !== v.L,
      explanation: S`From both sides the values close in on $@x$. A table suggests a limit, and a proof needs the formula.`,
      check: v => Math.abs((v.s + v.u) / 2 - v.x) < 1e-9,
      slips: [
        [v => v.c, S`That is the number that $x$ approaches. Read what the values of $f$ close in on.`],
        [v => v.u, S`That is one entry of the table. Ask where the values head as $x$ gets closer to @c.`]
      ]
    },
    {
      question: S`For which $a$ is $\lim_{x \to @c} \frac{x^2 + ax @s}{x - @c}$ a finite number?`,
      first: { c: 3, r: -2 },
      draw: r => ({ c: r.int(2, 7), r: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ s: w.plus(v.c * v.r), q: v.c * v.c, t: w.plus(-v.r), d: v.c - v.r, x: -(v.c + v.r) }),
      when: v => v.r !== v.c && v.r !== -v.c,
      explanation: S`The numerator must be 0 at $x = @c$: $@q + @ca @s = 0$, so $a = @x$. Then $\frac{(x - @c)(x @t)}{x - @c}$ tends to $@d$.`,
      check: v => v.c * v.c + v.x * v.c + v.c * v.r === 0,
      slips: [
        [v => v.c + v.r, S`Check the sign when you solve for $a$. The numerator must be 0 at $x = @c$.`],
        [v => v.d, S`That is the value of the limit. The question asks for $a$.`]
      ]
    },
    {
      question: S`$\lim_{x \to @q} \frac{\sqrt{x} - @a}{x - @q} =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ q: v.a * v.a, d: 2 * v.a, x: 1 / (2 * v.a) }),
      accept: (v, w) => [w.slash(1, v.d), w.round(v.x, 4)],
      explanation: S`Write $x - @q = (\sqrt{x} - @a)(\sqrt{x} + @a)$, cancel, and get $\frac{1}{@a + @a} = \frac{1}{@d}$.`,
      check: v => Math.abs(v.x * v.d - 1) < 1e-9,
      slips: [
        [v => v.d, S`That is the denominator that is left. The limit is 1 divided by it.`],
        [v => 0, S`The form $0/0$ does not settle the value. Factor $x - @q$ as a difference of squares.`]
      ]
    },
    {
      question: S`$\lim_{x \to 0} \frac{\sin @ax}{x} =$?`,
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 25) }),
      work: v => ({ x: v.a }),
      explanation: S`Write it as $@a \cdot \frac{\sin @ax}{@ax}$. The second factor tends to 1, so the limit is $@x$.`,
      check: v => v.x === v.a,
      slips: [
        [v => 1, S`The limit of $\sin u / u$ needs the same $u$ above and below. Here the angle is $@ax$.`],
        [v => 1 / v.a, S`Multiply and divide by @a. Then check where the factor @a ends up.`]
      ]
    },
    {
      question: S`$\lim_{x \to @c} f(x) = @p$ and $\lim_{x \to @c} g(x) = @q$. Find $\lim_{x \to @c} \left(@mf(x) - g(x)^2\right)$.`,
      first: { c: 5, p: 3, q: -2, m: 2 },
      draw: r => ({ c: r.int(1, 9), p: r.sign() * r.int(1, 9), q: r.sign() * r.int(1, 6), m: r.int(2, 5) }),
      work: v => ({ l: par(v.p), k: par(v.q), x: v.m * v.p - v.q * v.q }),
      when: v => v.q !== 2,
      explanation: S`Both limits exist, so the limit laws apply: $@m \cdot @l - @k^2 = @x$.`,
      slips: [
        [v => v.m * v.p + v.q * v.q, S`The square is positive, and the minus sign in front of it stays.`],
        [v => v.m * v.p - 2 * v.q, S`Squaring means the limit of $g$ times itself. You doubled it.`]
      ]
    },
    {
      question: S`$\lim_{x \to @q} (\sqrt{x} + @b) =$?`,
      first: { a: 3, b: 1 },
      draw: r => ({ a: r.int(2, 12), b: r.int(1, 20) }),
      work: v => ({ q: v.a * v.a, x: v.a + v.b }),
      explanation: S`The square root is continuous at @q, so the limit is $@a + @b = @x$.`,
      slips: [
        [v => v.q + v.b, S`Take the square root of @q before you add.`],
        [v => v.a, S`That is the root alone. The function also adds a constant.`]
      ]
    },
    {
      question: S`$\lim_{x \to \infty} \frac{@a + e^{-x}}{@b - e^{-x}} =$?`,
      first: { a: 5, b: 2 },
      draw: r => ({ a: r.int(1, 12), b: r.int(2, 9) }),
      work: (v, w) => ({ f: w.frac(v.a, v.b), x: v.a / v.b }),
      when: v => v.a !== v.b,
      accept: (v, w) => forms(w, v.a, v.b),
      explanation: S`$e^{-x} \to 0$, so the quotient tends to $@f$.`,
      check: v => Math.abs(v.b * v.x - v.a) < 1e-9,
      slips: [
        [v => (v.a + 1) / (v.b - 1), S`You used $e^0 = 1$. Here $x$ grows without bound, so find the limit of $e^{-x}$ there.`],
        [v => v.b / v.a, S`You turned the fraction over.`]
      ]
    },
    {
      question: S`For which $k$ is $f$ continuous, where $f(x) = kx @s$ for $x \le @c$ and $f(x) = x^2 - k$ for $x > @c$?`,
      first: { c: 2, k: 1 },
      draw: r => ({ c: r.int(2, 6), k: r.sign() * r.int(1, 6) }),
      work: (v, w) => { const m = v.c * v.c - v.k * (v.c + 1); return { m, s: w.plus(m), q: v.c * v.c, n: v.c + 1, t: v.k * (v.c + 1), x: v.k }; },
      when: v => v.m !== 0 && Math.abs(v.m) <= 30,
      explanation: S`The one-sided values must agree: $@ck @s = @q - k$. So $@nk = @t$ and $k = @x$.`,
      check: v => v.c * v.x + v.m === v.q - v.x,
      slips: [
        [v => (v.q - v.m) / v.c, S`The second piece also contains $k$. Keep it in the equation.`],
        [v => (v.q - v.m) / (v.c - 1), S`Check the sign of $k$ in the second piece when you collect the terms.`]
      ]
    },
    {
      question: S`$\lim_{x \to \infty} \left(\sqrt{x^2 + @bx} - x\right) =$?`,
      first: { b: 6 },
      draw: r => ({ b: r.int(2, 40) }),
      work: v => ({ x: v.b / 2 }),
      explanation: S`Multiply by the conjugate: $\frac{@bx}{\sqrt{x^2 + @bx} + x}$ tends to $\frac{@b}{2} = @x$.`,
      slips: [
        [v => 0, S`The form $\infty - \infty$ does not settle the value. Multiply by the conjugate.`],
        [v => v.b, S`The root behaves like $x$, so the whole denominator behaves like $2x$.`]
      ]
    },
    {
      question: S`$\lim_{x \to @a} \frac{x^2 - @sx + @p}{x - @a} =$?`,
      first: { a: 5, r: 1 },
      draw: r => ({ a: r.int(2, 9), r: r.int(1, 12) }),
      work: (v, w) => ({ s: v.a + v.r, p: v.a * v.r, l: w.plus(-v.r), x: v.a - v.r }),
      when: v => v.a !== v.r,
      explanation: S`Factor as $(x - @a)(x @l)$ and cancel: the limit is $@a @l = @x$.`,
      slips: [
        [v => 0, S`The form $0/0$ does not settle the value. Factor the numerator and cancel.`],
        [v => v.s, S`Check the sign in the factor that is left before you substitute.`]
      ]
    },
    {
      question: S`$\lim_{x \to @c} \frac{x + @p}{x + @q} =$?`,
      first: { c: 1, q: 2, x: 2 },
      draw: r => ({ c: r.int(1, 6), q: r.int(1, 9), x: r.int(2, 6) }),
      work: v => ({ p: v.x * (v.c + v.q) - v.c, t: v.x * (v.c + v.q), d: v.c + v.q }),
      when: v => v.p !== v.q && v.p <= 50,
      explanation: S`The denominator is not zero at @c, so substitute: $\frac{@t}{@d} = @x$.`,
      slips: [
        [v => v.p / v.q, S`You put 0 in for $x$. The limit is taken at $x = @c$.`],
        [v => v.d / v.t, S`You turned the fraction over.`]
      ]
    },
    {
      question: S`$\lim_{x \to 0} \frac{\tan @ax}{\sin @bx} =$?`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: (v, w) => ({ f: w.frac(v.a, v.b), x: v.a / v.b }),
      when: v => v.a !== v.b,
      accept: (v, w) => forms(w, v.a, v.b),
      explanation: S`Near 0, compare each function with its angle: $\frac{@ax}{@bx} \cdot \frac{\tan @ax / @ax}{\sin @bx / @bx}$ tends to $@f$.`,
      check: v => Math.abs(v.b * v.x - v.a) < 1e-9,
      slips: [
        [v => v.b / v.a, S`You turned the ratio over. The angle from the tangent goes on top.`],
        [v => 1, S`Each function behaves like its own angle, and the two angles differ here.`]
      ]
    },
    {
      question: S`$f(x) = \frac{x^2 - @q}{x - @a}$ for $x \ne @a$ and $f(@a) = k$. Which $k$ makes $f$ continuous at $@a$?`,
      first: { a: 1 },
      draw: r => ({ a: r.int(1, 15) }),
      work: v => ({ q: v.a * v.a, x: 2 * v.a }),
      explanation: S`For $x \ne @a$, $f(x) = x + @a$, which tends to $@a + @a$. So set $k = @x$.`,
      check: v => v.x === 2 * v.a,
      slips: [
        [v => v.a, S`After canceling you have $x + @a$. Put @a in for $x$ in that sum.`],
        [v => 0, S`The form $0/0$ does not give the value. Factor the numerator and cancel.`]
      ]
    },
    {
      question: S`$\lim_{x \to -\infty} \frac{\sqrt{@qx^2 + @b}}{x} =$?`,
      first: { a: 2, b: 1 },
      draw: r => ({ a: r.int(2, 12), b: r.int(1, 25) }),
      work: v => ({ q: v.a * v.a, x: -v.a }),
      explanation: S`$\sqrt{x^2} = |x| = -x$ for negative $x$, so the quotient tends to $-\sqrt{@q} = @x$.`,
      slips: [
        [v => v.a, S`For negative $x$, $\sqrt{x^2}$ equals $-x$. Check the sign of the quotient.`],
        [v => -v.q, S`The coefficient of $x^2$ stands under the root, so take its square root.`]
      ]
    },
    {
      question: S`$\lim_{x \to 0} \frac{\frac{1}{x+@a} - \frac{1}{@a}}{x} =$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 15) }),
      work: (v, w) => ({ q: v.a * v.a, f: w.frac(-1, v.a * v.a), x: -1 / (v.a * v.a) }),
      accept: (v, w) => forms(w, -1, v.q),
      explanation: S`The numerator equals $\frac{-x}{@a(x+@a)}$. Cancel $x$, let $x \to 0$, and get $@f$.`,
      check: v => Math.abs(v.x * v.q + 1) < 1e-9,
      slips: [
        [v => 1 / v.q, S`Subtracting the fractions gives $-x$ on top. Keep that sign.`],
        [v => 0, S`The form $0/0$ does not settle the value. Combine the two fractions first.`]
      ]
    },
    {
      question: S`At which $x$ is $f(x) = \frac{1}{x @s}$ discontinuous?`,
      first: { a: 6 },
      draw: r => ({ a: r.sign() * r.int(1, 30) }),
      work: (v, w) => ({ s: w.plus(-v.a), x: v.a }),
      explanation: S`The function is undefined where the denominator is zero, at $x = @x$.`,
      check: v => v.x - v.a === 0,
      slips: [
        [v => -v.a, S`Set the denominator equal to zero and solve. Watch the sign.`],
        [v => 0, S`The function has a value at 0. Find where the denominator is zero.`]
      ]
    },
    {
      question: S`$\lim_{x \to @a} \frac{x^3 - @c}{x^2 - @q} =$?`,
      first: { a: 1 },
      draw: r => ({ a: r.int(1, 12) }),
      work: (v, w) => ({ c: v.a ** 3, q: v.a * v.a, l: w.lead(v.a), f: w.frac(3 * v.a, 2), x: 3 * v.a / 2 }),
      accept: (v, w) => forms(w, 3 * v.a, 2),
      explanation: S`Cancel $x - @a$. The quotient $\frac{x^2 + @lx + @q}{x + @a}$ tends to $@f$.`,
      check: v => Math.abs((3 * v.q) / (2 * v.a) - v.x) < 1e-9,
      slips: [
        [v => v.a, S`Powers in separate terms do not cancel. Factor the top and the bottom first.`],
        [v => 0, S`The form $0/0$ does not settle the value. Look for a common factor.`]
      ]
    },
    {
      question: S`$f(x) = @ax$ for $x < @c$ and $f(x) = x + @d$ for $x \ge @c$. Find $\lim_{x \to @c^-} f(x)$.`,
      first: { a: 2, c: 3, d: 10 },
      draw: r => ({ a: r.int(2, 9), c: r.int(1, 9), d: r.int(1, 20) }),
      work: v => ({ x: v.a * v.c, y: v.c + v.d }),
      when: v => v.x !== v.y,
      explanation: S`From the left use $@ax$, which tends to $@a \cdot @c = @x$. The value $f(@c) = @y$ does not matter.`,
      slips: [
        [v => v.y, S`That comes from the rule for $x \ge @c$. A limit from the left uses $x$ below @c.`],
        [v => v.a, S`That is the factor in front of $x$. Put @c in for $x$.`]
      ]
    },
    {
      question: S`$x^3 + x - @c = 0$ has a root between consecutive integers $n$ and $n + 1$. Find $n$.`,
      first: { n: 1, c: 3 },
      draw: r => { const n = r.int(1, 6); return { n, c: r.int(n ** 3 + n + 1, (n + 1) ** 3 + n) }; },
      work: v => ({ m: v.n + 1, p: v.n ** 3 + v.n - v.c, q: (v.n + 1) ** 3 + v.n + 1 - v.c, x: v.n }),
      explanation: S`Let $f(x) = x^3 + x - @c$. Then $f(@n) = @p$ and $f(@m) = @q$ change sign, and $f$ is continuous, so the Intermediate Value Theorem gives a root in $(@n, @m)$.`,
      check: v => v.p < 0 && v.q > 0,
      slips: [
        [v => v.m, S`That is the upper end of the interval. The question asks for $n$, the lower end.`],
        [v => v.c, S`That is the constant in the equation. Try whole numbers for $x$ and look for a change of sign.`]
      ]
    },
    {
      question: S`$\lim_{h \to 0} \frac{(@c + h)^2 - @q}{h} =$?`,
      first: { c: 2 },
      draw: r => ({ c: r.int(1, 20) }),
      work: v => ({ q: v.c * v.c, d: 2 * v.c, x: 2 * v.c }),
      when: v => v.c !== 2,
      explanation: S`The numerator is $@dh + h^2$. Divide by $h$ and let $h \to 0$ to get $@x$.`,
      check: v => Math.abs(((v.c + 1e-6) ** 2 - v.q) / 1e-6 - v.x) < 1e-3,
      slips: [
        [v => v.q, S`That is the value of the square at $h = 0$. Expand, subtract, and divide by $h$.`],
        [v => 0, S`The form $0/0$ does not settle the value. Expand the square first.`]
      ]
    },
    {
      question: S`$\lim_{x \to \infty} x \sin\frac{@a}{x} =$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 30) }),
      work: v => ({ x: v.a }),
      explanation: S`Set $t = \frac{1}{x}$: $\frac{\sin @at}{t}$ tends to $@x$.`,
      check: v => v.x === v.a,
      slips: [
        [v => 0, S`The sine goes to 0 while $x$ grows, so the product needs a closer look. Set $t = \frac{1}{x}$.`],
        [v => 1, S`The angle is $@a/x$, so the outside factor does not match it yet.`]
      ]
    }
  ];

  numbers['calculus1::derivatives-rules'] = [
    {
      question: S`$\frac{d}{dx}[x^@n] =$?`,
      first: { n: 5 },
      draw: r => ({ n: r.int(3, 9) }),
      work: v => ({ m: v.n - 1, x: v.n }),
      accept: v => [`${v.n}x^${v.m}`, `${v.n}x${v.m}`],
      explanation: S`Power rule: $@nx^@m$.`,
      check: v => Math.abs(((2 + 1e-6) ** v.n - (2 - 1e-6) ** v.n) / 2e-6 - v.n * 2 ** v.m) < 1e-2,
      slips: [
        [v => `x^${v.m}`, S`The old exponent also comes down as a factor.`],
        [v => `${v.n}x^${v.n}`, S`The exponent goes down by one.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}[@ax^2 + @bx @s] =$?`,
      first: { a: 3, b: 2, c: -7 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12), c: r.sign() * r.int(1, 20) }),
      work: (v, w) => ({ s: w.plus(v.c), d: 2 * v.a, x: 2 * v.a }),
      accept: v => [`${v.d}x+${v.b}`, `${v.d}x + ${v.b}`],
      explanation: S`Differentiate term by term. The constant drops out, and the result is $@dx + @b$.`,
      check: v => [2, 5].every(t => Math.abs((v.a * (t + 1) ** 2 + v.b * (t + 1) - v.a * (t - 1) ** 2 - v.b * (t - 1)) / 2 - (v.d * t + v.b)) < 1e-9),
      slips: [
        [v => `${v.d}x+${v.b}${v.s.replace(' ', '')}`, S`The derivative of a constant is zero.`],
        [v => `${v.a}x+${v.b}`, S`The power 2 comes down and multiplies the coefficient.`]
      ]
    },
    {
      question: S`The normal line to a curve is perpendicular to the tangent line. What is the slope of the normal line to $y = x^2$ at $x = @a$?`,
      first: { a: 3 },
      draw: r => ({ a: r.sign() * r.int(1, 20) }),
      work: (v, w) => ({ t: 2 * v.a, f: w.frac(-1, 2 * v.a), x: -1 / (2 * v.a) }),
      accept: (v, w) => forms(w, -1, 2 * v.a),
      hint: S`<p>Perpendicular lines have slopes with the product $-1$.</p>`,
      explanation: S`The tangent has the slope $2x = @t$. The product of the two slopes is $-1$, so the normal line has the slope $@f$.`,
      check: v => Math.abs(((v.a + 1) ** 2 - (v.a - 1) ** 2) / 2 * v.x + 1) < 1e-9,
      slips: [
        [v => v.t, S`That is the slope of the tangent line. The normal line is perpendicular to it.`],
        [(v, w) => w.slash(1, 2 * v.a), S`The slopes of perpendicular lines have opposite signs.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}[e^{@ax}] =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 20) }),
      work: v => ({ x: v.a }),
      accept: v => [`${v.a}e^(${v.a}x)`, `${v.a}e^{${v.a}x}`, `${v.a}e^${v.a}x`],
      explanation: S`Chain rule: $e^{@ax} \cdot @a = @ae^{@ax}$.`,
      check: v => Math.abs((Math.exp(v.a * 1e-6) - Math.exp(-v.a * 1e-6)) / 2e-6 - v.a) < 1e-4,
      slips: [
        [v => `e^(${v.a}x)`, S`The chain rule also needs the derivative of the exponent.`],
        [v => `${v.a}xe^(${v.a}x-1)`, S`The power rule does not apply when $x$ is in the exponent.`]
      ]
    },
    {
      question: S`$\frac{d}{dx}[\ln(x^2+@a)] =$?`,
      first: { a: 1 },
      draw: r => ({ a: r.int(1, 30) }),
      work: v => ({ x: v.a }),
      accept: v => [`2x/(x^2+${v.a})`, `2x/(x^2 + ${v.a})`],
      explanation: S`Chain rule: $\frac{1}{x^2+@a} \cdot 2x$.`,
      check: v => [2, 3].every(t => Math.abs((Math.log((t + 1e-5) ** 2 + v.a) - Math.log((t - 1e-5) ** 2 + v.a)) / 2e-5 - 2 * t / (t * t + v.a)) < 1e-6),
      slips: [
        [v => `1/(x^2+${v.a})`, S`Multiply by the derivative of the inside of the logarithm.`],
        [v => `2x ln(x^2+${v.a})`, S`The derivative of $\ln u$ is $1/u$ times $u'$, with no logarithm left.`]
      ]
    },
    {
      question: S`If $f(x) = @ax^@n$, find $f'(@c)$.`,
      first: { a: 4, n: 3, c: 2 },
      draw: r => ({ a: r.int(2, 8), n: r.int(2, 4), c: r.int(2, 5) }),
      work: (v, w) => ({ k: v.a * v.n, p: v.n === 2 ? 'x' : `x^${v.n - 1}`, x: v.a * v.n * v.c ** (v.n - 1) }),
      when: v => v.c !== v.n,
      explanation: S`$f'(x) = @k@p$, so $f'(@c) = @x$.`,
      check: v => Math.abs((v.a * (v.c + 1e-5) ** v.n - v.a * (v.c - 1e-5) ** v.n) / 2e-5 - v.x) < 1e-3,
      slips: [
        [v => v.a * v.c ** v.n, S`That is the value of $f$ itself. Differentiate first.`],
        [v => v.a * v.c ** (v.n - 1), S`The exponent also comes down as a factor.`]
      ]
    },
    {
      question: S`If $f(x) = (@ax @s)^@n$, find $f'(@c)$.`,
      first: { a: 2, b: 1, c: 1, n: 3 },
      draw: r => ({ a: r.int(2, 5), b: r.sign() * r.int(1, 7), c: r.int(1, 3), n: r.int(3, 4) }),
      work: (v, w) => { const u = v.a * v.c + v.b, m = v.n - 1, p = u ** m; return { u, m, p, s: w.plus(v.b), k: v.n * v.a, l: par(p), x: v.n * v.a * p }; },
      when: v => v.u !== 0 && Math.abs(v.x) <= 2000 && v.x !== v.u ** v.n,
      explanation: S`Chain rule: $f'(x) = @n(@ax @s)^@m \cdot @a$, so $f'(@c) = @k \cdot @l = @x$.`,
      slips: [
        [v => v.n * v.p, S`Multiply by the derivative of the inside.`],
        [v => v.u ** v.n, S`That is $f(@c)$. Differentiate before you substitute.`]
      ]
    },
    {
      question: S`If $f(x) = x^@n e^x$, find $f'(@c)$ to 2 decimals.`,
      first: { n: 2, c: 1 },
      draw: r => ({ n: r.int(2, 6), c: r.int(1, 2) }),
      work: (v, w) => ({ t: v.n === 2 ? '2x' : `${v.n}x^${v.n - 1}`, k: v.c ** v.n + v.n * v.c ** (v.n - 1), g: v.c === 1 ? 'e' : `e^${v.c}`, x: w.round((v.c ** v.n + v.n * v.c ** (v.n - 1)) * Math.exp(v.c), 2) }),
      explanation: S`Product rule: $f'(x) = (@t + x^@n)e^x$, so $f'(@c) = @k@g \approx @x$.`,
      check: v => Math.abs(v.k * Math.exp(v.c) - v.x) < 0.006,
      slips: [
        [v => v.n * v.c ** (v.n - 1) * Math.exp(v.c), S`You differentiated only the power. Add the power times the derivative of $e^x$.`],
        [v => v.c ** v.n * Math.exp(v.c), S`You differentiated only $e^x$. Add the term with the derivative of the power.`]
      ]
    },
    {
      question: S`If $f(x) = \sqrt{x^2 + @q}$, find $f'(@c)$.`,
      first: { t: [3, 4, 5] },
      draw: r => ({ t: r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [6, 8, 10], [8, 6, 10], [7, 24, 25], [24, 7, 25], [9, 12, 15], [20, 21, 29], [21, 20, 29]]) }),
      work: (v, w) => ({ q: v.t[0] ** 2, c: v.t[1], h: v.t[2], f: w.frac(v.t[1], v.t[2]), x: v.t[1] / v.t[2] }),
      accept: (v, w) => forms(w, v.c, v.h),
      explanation: S`Chain rule: $f'(x) = \frac{x}{\sqrt{x^2 + @q}}$, so $f'(@c) = @f$.`,
      check: v => Math.abs((Math.sqrt((v.c + 1e-5) ** 2 + v.q) - Math.sqrt((v.c - 1e-5) ** 2 + v.q)) / 2e-5 - v.x) < 1e-6,
      slips: [
        [v => 1 / (2 * v.h), S`Multiply by the derivative of the expression under the root.`],
        [v => 2 * v.c / v.h, S`The derivative of a square root has a factor of one half.`]
      ]
    },
    {
      question: S`If $f(x) = \frac{x}{x + @a}$, find $f'(@c)$.`,
      first: { a: 1, c: 1 },
      draw: r => ({ a: r.int(1, 9), c: r.int(1, 8) }),
      work: (v, w) => ({ d: (v.a + v.c) ** 2, f: w.frac(v.a, (v.a + v.c) ** 2), x: v.a / (v.a + v.c) ** 2 }),
      accept: (v, w) => forms(w, v.a, v.d),
      explanation: S`Quotient rule: $f'(x) = \frac{@a}{(x + @a)^2}$, so $f'(@c) = @f$.`,
      check: v => Math.abs(v.x * v.d - v.a) < 1e-9,
      slips: [
        [v => 1 / (v.a + v.c), S`The quotient rule also subtracts $x$ times the derivative of the denominator, and divides by the denominator squared.`],
        [v => -v.a / v.d, S`In the numerator, the derivative of the top times the bottom comes first.`]
      ]
    },
    {
      question: S`At which $x$ is the tangent to $y = x^2 @sx$ horizontal?`,
      first: { b: 5 },
      draw: r => ({ b: r.sign() * r.int(2, 30) }),
      work: (v, w) => ({ s: w.plus(v.b), f: w.frac(-v.b, 2), x: -v.b / 2 }),
      accept: (v, w) => forms(w, -v.b, 2),
      explanation: S`The slope is zero where $2x @s = 0$, so $x = @f$.`,
      check: v => Math.abs(2 * v.x + v.b) < 1e-9,
      slips: [
        [v => v.b / 2, S`Check the sign when you solve $2x @s = 0$.`],
        [v => -v.b, S`The derivative of $x^2$ is $2x$, so you still divide by 2.`]
      ]
    },
    {
      question: S`If $f(x) = \ln(@ax)$, find $f'(@c)$.`,
      first: { a: 3, c: 6 },
      draw: r => ({ a: r.int(2, 12), c: r.int(2, 20) }),
      work: v => ({ x: 1 / v.c }),
      accept: (v, w) => [w.slash(1, v.c), w.round(v.x, 4)],
      explanation: S`$f'(x) = \frac{@a}{@ax} = \frac{1}{x}$, so $f'(@c) = \frac{1}{@c}$.`,
      check: v => Math.abs(v.x * v.c - 1) < 1e-9,
      slips: [
        [v => 1 / (v.a * v.c), S`Multiply by the derivative of $@ax$.`],
        [v => v.a / v.c, S`The whole inside goes into the denominator, with its factor @a.`]
      ]
    },
    {
      question: S`If $f(x) = \cos @ax$, find $f'(\pi/@d)$.`,
      first: { p: [2, 4] },
      draw: r => ({ p: r.pick([[2, 4], [3, 6], [4, 8], [5, 10], [6, 12], [6, 4], [2, 12], [4, 24], [3, 18], [5, 6], [7, 6], [3, 2], [5, 2], [7, 2], [10, 4]]) }),
      work: (v, w) => { const a = v.p[0], d = v.p[1], by = w.gcd(a, d), n = a / by, m = d / by; return { a, d, g: m === 1 ? `${n === 1 ? '' : n}\\pi` : `\\frac{${n === 1 ? '' : n}\\pi}{${m}}`, x: w.round(-a * Math.sin(a * Math.PI / d), 2) }; },
      explanation: S`Chain rule: $f'(x) = -@a\sin @ax$, so $f'(\pi/@d) = -@a\sin(@g) = @x$.`,
      check: v => Math.abs(-v.a * Math.sin(v.a * Math.PI / v.d) - v.x) < 1e-9,
      slips: [
        [v => -Math.sin(v.a * Math.PI / v.d), S`The chain rule also multiplies by @a.`],
        [v => -v.x, S`The derivative of cosine is minus sine.`]
      ]
    },
    {
      question: S`On the circle $x^2 + y^2 = @r$, find $\frac{dy}{dx}$ at $(@p, @q)$.`,
      first: { p: 3, q: 4 },
      draw: r => ({ p: r.sign() * r.int(1, 12), q: r.sign() * r.int(1, 12) }),
      work: (v, w) => ({ r: v.p * v.p + v.q * v.q, f: w.frac(-v.p, v.q), x: -v.p / v.q }),
      when: v => Math.abs(v.p) !== Math.abs(v.q),
      accept: (v, w) => forms(w, -v.p, v.q),
      explanation: S`Differentiate implicitly: $2x + 2y\,y' = 0$, so $y' = -\frac{x}{y}$. At the point this is $@f$.`,
      check: v => Math.abs(v.p + v.q * v.x) < 1e-9,
      slips: [
        [v => -v.q / v.p, S`You turned the fraction over. Solve the differentiated equation for $y'$ again.`],
        [v => v.p / v.q, S`Moving $2x$ to the other side changes its sign.`]
      ]
    },
    {
      question: S`If $f(x) = @a\sqrt{x}$, find $f'(@c)$.`,
      first: { k: 3, x: 1 },
      draw: r => ({ k: r.int(2, 9), x: r.int(1, 7) }),
      work: v => ({ a: 2 * v.k * v.x, c: v.k * v.k, h: v.k * v.x }),
      explanation: S`$f'(x) = \frac{@h}{\sqrt{x}}$, so $f'(@c) = \frac{@h}{@k} = @x$.`,
      slips: [
        [v => v.a * v.k, S`That is $f(@c)$. Differentiate first.`],
        [v => v.a / v.k, S`The derivative of $\sqrt{x}$ has a factor of one half.`]
      ]
    },
    {
      question: S`$h(x) = f(g(x))$ with $g(@c) = @g$, $g'(@c) = @m$, and $f'(@g) = @n$. Find $h'(@c)$.`,
      first: { c: 1, g: 4, m: 3, n: -2 },
      draw: r => ({ c: r.int(1, 6), g: r.int(2, 9), m: r.sign() * r.int(2, 9), n: r.sign() * r.int(2, 9) }),
      work: v => ({ k: par(v.m), l: par(v.n), x: v.m * v.n }),
      when: v => v.g !== v.c && v.m + v.n !== v.x,
      explanation: S`$h'(@c) = f'(g(@c))\,g'(@c) = @l \cdot @k = @x$.`,
      slips: [
        [v => v.m + v.n, S`The chain rule multiplies the two derivatives.`],
        [v => v.n, S`You still need the derivative of the inside function.`]
      ]
    },
    {
      question: S`If $f(x) = e^x + @ax$, find $f'(0)$.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 30) }),
      work: v => ({ x: v.a + 1 }),
      explanation: S`$f'(x) = e^x + @a$, so $f'(0) = 1 + @a = @x$.`,
      slips: [
        [v => v.a, S`The term $e^x$ gives $e^0$, and that equals 1.`],
        [v => 1, S`That is $f(0)$. Differentiate first.`]
      ]
    },
    {
      question: S`If $f(x) = \frac{1}{x}$, find $f'(@c)$.`,
      first: { c: 2 },
      draw: r => ({ c: r.sign() * r.int(2, 15) }),
      work: (v, w) => ({ q: v.c * v.c, f: w.frac(-1, v.c * v.c), x: -1 / (v.c * v.c) }),
      accept: (v, w) => forms(w, -1, v.q),
      explanation: S`$f'(x) = -x^{-2}$, so $f'(@c) = @f$.`,
      check: v => Math.abs(v.x * v.q + 1) < 1e-9,
      slips: [
        [v => 1 / v.q, S`The power rule on $x^{-1}$ brings down a negative exponent.`],
        [v => 1 / v.c, S`That is the value of $f$. Differentiate first.`]
      ]
    },
    {
      question: S`If $f(x) = x^x$ for $x > 0$, find $f'(@c)$ to 2 decimals.`,
      first: { c: 2 },
      draw: r => ({ c: r.pick([1.2, 1.4, 1.5, 1.6, 1.8, 2, 2.2, 2.4, 2.5, 2.8, 3, 3.2, 3.5]) }),
      work: (v, w) => ({ x: w.round(v.c ** v.c * (Math.log(v.c) + 1), 2) }),
      explanation: S`Logarithmic differentiation gives $f'(x) = x^x(\ln x + 1)$, so $f'(@c) = @c^{@c}(\ln @c + 1) \approx @x$.`,
      check: v => Math.abs(((v.c + 1e-6) ** (v.c + 1e-6) - (v.c - 1e-6) ** (v.c - 1e-6)) / 2e-6 - v.x) < 0.006,
      slips: [
        [v => v.c ** v.c, S`The power rule needs a constant exponent. Take the logarithm of both sides first.`],
        [v => v.c ** v.c * Math.log(v.c), S`That is the rule for a constant base. Here the base changes too.`]
      ]
    },
    {
      question: S`If $f(x) = (x^2 + @a)(x - @b)$, find $f'(@c)$.`,
      first: { a: 1, b: 3, c: 2 },
      draw: r => ({ a: r.int(1, 9), b: r.int(1, 7), c: r.sign() * r.int(1, 5) }),
      work: v => { const p = 2 * v.c * (v.c - v.b), q = v.c * v.c + v.a; return { p, q, x: p + q }; },
      when: v => v.c !== v.b && v.x !== 2 * v.c && v.x !== v.q * (v.c - v.b),
      explanation: S`Product rule: $f'(x) = 2x(x - @b) + (x^2 + @a)$, so $f'(@c) = @p + @q = @x$.`,
      slips: [
        [v => 2 * v.c, S`Multiplying the two derivatives is not the product rule. It has two terms.`],
        [v => v.q * (v.c - v.b), S`That is $f(@c)$. Differentiate first.`]
      ]
    },
    {
      question: S`If $f(x) = \arctan @ax$, find $f'(@c)$.`,
      first: { a: 2, t: 1 },
      draw: r => ({ a: r.int(2, 12), t: r.pick([-3, -2, -1, 1, 2, 3]) }),
      work: (v, w) => ({ c: w.slash(v.t, v.a), q: v.a * v.a, d: 1 + v.t * v.t, f: w.frac(v.a, 1 + v.t * v.t), x: v.a / (1 + v.t * v.t) }),
      accept: (v, w) => forms(w, v.a, v.d),
      explanation: S`$f'(x) = \frac{@a}{1 + @qx^2}$, which is $@f$ at $x = @c$.`,
      check: v => Math.abs((Math.atan(v.a * (v.t / v.a + 1e-6)) - Math.atan(v.a * (v.t / v.a - 1e-6))) / 2e-6 - v.x) < 1e-4,
      slips: [
        [v => 1 / v.d, S`Multiply by the derivative of $@ax$.`],
        [v => v.a / (1 + (v.t / v.a) ** 2), S`The square applies to the whole inside, $@ax$.`]
      ]
    },
    {
      question: S`If $f(x) = x^@n$, find $f''(@c)$.`,
      first: { n: 4, c: 1 },
      draw: r => ({ n: r.int(3, 7), c: r.sign() * r.int(1, 3) }),
      work: v => ({ k: v.n * (v.n - 1), p: v.n === 3 ? 'x' : `x^${v.n - 2}`, x: v.n * (v.n - 1) * v.c ** (v.n - 2) }),
      when: v => v.c !== v.n - 1,
      explanation: S`$f''(x) = @k@p$, so $f''(@c) = @x$.`,
      check: v => Math.abs(((v.c + 1e-3) ** v.n - 2 * v.c ** v.n + (v.c - 1e-3) ** v.n) / 1e-6 - v.x) < 1e-2,
      slips: [
        [v => v.n * v.c ** (v.n - 1), S`That is the first derivative. Differentiate once more.`],
        [v => v.c ** v.n, S`That is the value of $f$. Differentiate twice first.`]
      ]
    },
    {
      question: S`$f(x) = x^3 + @lx$ is increasing and $f(@c) = @d$. Find $(f^{-1})'(@d)$.`,
      first: { a: 2, c: 1 },
      draw: r => ({ a: r.int(1, 12), c: r.int(1, 4) }),
      work: (v, w) => ({ l: w.lead(v.a), d: v.c ** 3 + v.a * v.c, m: 3 * v.c * v.c + v.a, x: 1 / (3 * v.c * v.c + v.a) }),
      accept: (v, w) => forms(w, 1, v.m),
      explanation: S`$f'(x) = 3x^2 + @a$, so the inverse rule gives $\frac{1}{f'(@c)} = \frac{1}{@m}$.`,
      check: v => Math.abs(v.x * v.m - 1) < 1e-9,
      slips: [
        [v => v.m, S`That is the slope of $f$. The slope of the inverse is its reciprocal.`],
        [v => 1 / (3 * v.d * v.d + v.a), S`Evaluate the slope of $f$ at the input @c. The number @d is the output.`]
      ]
    },
    {
      question: S`A population is $N(t) = \frac{@K}{1 + @be^{-t}}$. Find the growth rate $N'(0)$. Give a fraction or 2 decimals.`,
      first: { K: 900, b: 8 },
      draw: r => ({ K: 100 * r.int(2, 30), b: r.int(2, 12) }),
      work: (v, w) => ({ p: v.K * v.b, q: (1 + v.b) ** 2, x: w.round(v.K * v.b / (1 + v.b) ** 2, 2) }),
      accept: (v, w) => [v.x, w.slash(v.p, v.q)],
      hint: S`<p>Differentiate $@K(1 + @be^{-t})^{-1}$ with the chain rule.</p>`,
      explanation: S`$N'(t) = \frac{@pe^{-t}}{(1 + @be^{-t})^2}$, so $N'(0) = \frac{@p}{@q} \approx @x$.`,
      check: v => Math.abs((v.K / (1 + v.b * Math.exp(-1e-5)) - v.K / (1 + v.b * Math.exp(1e-5))) / 2e-5 - v.x) < 0.006,
      slips: [
        [v => v.K / (1 + v.b), S`That is $N(0)$, the size at the start. Differentiate first.`],
        [v => -v.p / v.q, S`The chain rule brings two minus signs here. Track both.`]
      ]
    }
  ];

  numbers['calculus1::lhopital-indeterminate-forms'] = [
    {
      question: S`Find $\lim_{x\to0} \dfrac{e^{@ax} - 1}{x}$.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 25) }),
      work: v => ({ x: v.a }),
      explanation: S`Differentiate top and bottom: $@ae^{@ax}/1 \to @a$.`,
      check: v => Math.abs(Math.expm1(v.a * 1e-7) / 1e-7 - v.x) < 1e-3,
      slips: [
        [v => 1, S`The derivative of $e^{@ax}$ carries the factor @a.`],
        [v => 0, S`The form $0/0$ does not settle the value. Differentiate top and bottom separately.`]
      ]
    },
    {
      question: S`Find $\lim_{x\to1} \dfrac{@a\ln x}{x^@n - 1}$.`,
      first: { a: 6, n: 2 },
      draw: r => ({ a: r.int(2, 15), n: r.int(2, 9) }),
      work: (v, w) => ({ d: v.n === 2 ? '2x' : `${v.n}x^${v.n - 1}`, f: w.frac(v.a, v.n), x: v.a / v.n }),
      when: v => v.a !== v.n,
      accept: (v, w) => forms(w, v.a, v.n),
      hint: S`<p>Both parts vanish at 1, so differentiate the top and the bottom.</p>`,
      explanation: S`The form is $0/0$. The derivative ratio is $\dfrac{@a/x}{@d}$, which tends to $@f$ at $x = 1$.`,
      check: v => Math.abs(v.a * Math.log(1 + 1e-7) / ((1 + 1e-7) ** v.n - 1) - v.x) < 1e-4,
      slips: [
        [v => v.a, S`Differentiate the denominator too. The power brings down a factor.`],
        [v => v.n / v.a, S`You turned the quotient over. The derivative of the top stays on top.`]
      ]
    },
    {
      question: S`Find $\lim_{x\to\infty} \dfrac{@ax^2 + @lx}{@cx^2 - @d}$.`,
      first: { a: 3, b: 1, c: 5, d: 2 },
      draw: r => ({ a: r.int(2, 12), b: r.int(1, 9), c: r.int(2, 12), d: r.int(1, 9) }),
      work: (v, w) => ({ l: w.lead(v.b), u: 2 * v.a, t: 2 * v.c, f: w.frac(v.a, v.c), x: v.a / v.c }),
      when: v => v.a !== v.c,
      accept: (v, w) => [w.slash(v.a, v.c), w.round(v.x, 4)],
      hint: S`<p>Apply the rule twice, or divide by $x^2$.</p>`,
      explanation: S`Differentiate top and bottom: $(@ux + @b)/(@tx)$. Once more gives $\frac{@u}{@t}$, so the limit is $@f$.`,
      check: v => Math.abs(v.c * v.x - v.a) < 1e-9,
      slips: [
        [v => v.c / v.a, S`You turned the ratio over. The coefficient from the numerator goes on top.`],
        [v => 0, S`Top and bottom grow at the same rate here, so the quotient does not die out.`]
      ]
    },
    {
      question: S`Find $\lim_{x\to0} \dfrac{1 - \cos @ax}{@bx^2}$.`,
      first: { a: 4, b: 2 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9) }),
      work: (v, w) => ({ q: v.a * v.a, d: 2 * v.b, f: w.frac(v.a * v.a, 2 * v.b), x: v.a * v.a / (2 * v.b) }),
      accept: (v, w) => forms(w, v.q, v.d),
      explanation: S`The first step gives $\dfrac{@a\sin @ax}{@dx}$, still $0/0$. The second gives $\dfrac{@q\cos @ax}{@d}$, which tends to $@f$.`,
      check: v => Math.abs((1 - Math.cos(v.a * 1e-3)) / (v.b * 1e-6) - v.x) < 1e-3,
      slips: [
        [v => v.a / (2 * v.b), S`The chain rule brings down a factor @a at each of the two steps.`],
        [v => v.q / v.b, S`The second derivative of $x^2$ is 2. Keep that 2 in the denominator.`]
      ]
    },
    {
      question: S`Find $\lim_{x\to\infty} x\left(\dfrac{\pi}{2} - \arctan\dfrac{x}{@a}\right)$.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 30) }),
      work: v => ({ q: v.a * v.a, x: v.a }),
      hint: S`<p>Turn the product into a quotient with 1/x in the denominator.</p>`,
      explanation: S`Write it as $\dfrac{\pi/2 - \arctan(x/@a)}{1/x}$. The derivative ratio is $\dfrac{@ax^2}{@q + x^2}$, which tends to $@x$.`,
      check: v => Math.abs(1e5 * (Math.PI / 2 - Math.atan(1e5 / v.a)) - v.x) < 1e-3,
      slips: [
        [v => 1 / v.a, S`Differentiate $\arctan(x/@a)$ again. The inner factor and the square inside both matter.`],
        [v => 0, S`The form $\infty \cdot 0$ does not settle the value. Rewrite it as a quotient.`]
      ]
    },
    {
      question: S`Find $\lim_{x\to\infty} (x^@n+@a)^{@k/\ln x}$, to 4 decimal places.`,
      first: { n: 2, a: 1, k: 1 },
      draw: r => { const p = r.pick([[2, 1], [3, 1], [4, 1], [5, 1], [2, 2], [3, 2], [2, 3]]); return { n: p[0], k: p[1], a: r.int(1, 12) }; },
      work: (v, w) => ({ l: w.lead(v.k), p: v.n * v.k, x: w.round(Math.exp(v.n * v.k), 4) }),
      explanation: S`The form is $\infty^0$. The logarithm is $\dfrac{@l\ln(x^@n+@a)}{\ln x}$, and its derivative ratio $\dfrac{@px^@n}{x^@n+@a}$ tends to $@p$. The limit is $e^{@p} \approx @x$.`,
      check: v => Math.abs(Math.exp(v.p) - v.x) < 1e-4,
      slips: [
        [v => v.p, S`That is the limit of the logarithm. Undo the logarithm at the end.`],
        [v => 1, S`A growing base with an exponent that goes to 0 is indeterminate. Take the logarithm.`]
      ]
    },
    {
      question: S`A deposit of @P USD earns @r% per year, compounded $n$ times. Find the limit of the balance after one year as $n \to \infty$, in dollars to 3 decimal places.`,
      first: { P: 100, r: 5 },
      draw: r => ({ P: 100 * r.int(1, 30), r: r.int(2, 12) }),
      work: (v, w) => ({ d: v.r / 100, x: w.round(v.P * Math.exp(v.r / 100), 3) }),
      hint: S`<p>The model is $@P(1 + @d/n)^n$.</p>`,
      explanation: S`The balance is $@P(1 + @d/n)^n$. Here $n\ln(1 + @d/n)$ has the limit $@d$, so the balance tends to $@Pe^{@d} \approx @x$.`,
      check: v => Math.abs(v.P * Math.exp(1e7 * Math.log1p(v.d / 1e7)) - v.x) < 0.001,
      slips: [
        [v => v.P * (1 + v.d), S`That is compounding once a year. As $n$ grows, the balance tends to an exponential.`],
        [v => v.P, S`The base tends to 1 while the exponent grows. That form is indeterminate, so take the logarithm.`]
      ]
    },
    {
      question: S`A loan of $@P$ USD is repaid in $@n$ equal monthly payments. At monthly rate $r$, each payment is $\dfrac{@P\,r}{1 - (1+r)^{-@n}}$ USD. Find the limit of the payment as $r \to 0^+$.`,
      first: { n: 24, x: 500 },
      draw: r => ({ n: r.pick([12, 24, 36, 48, 60]), x: 25 * r.int(4, 40) }),
      work: v => ({ P: v.n * v.x, k: v.n + 1 }),
      hint: S`<p>Treat $r$ as the variable. The form is $0/0$.</p>`,
      explanation: S`The derivative ratio is $\dfrac{@P}{@n(1+r)^{-@k}}$, which tends to $@x$. Without interest you repay $\frac{@P}{@n} = @x$ each month.`,
      slips: [
        [v => v.P, S`The top and the bottom both tend to 0. Differentiate each with respect to $r$.`],
        [v => v.P / v.k, S`The power brings down the factor $@n$, and the new exponent does not replace it.`]
      ]
    },
    {
      question: S`Find $\lim_{x\to0} \dfrac{\sin @ax - @ax}{x^3}$. Give a fraction or 4 decimals.`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 9) }),
      work: (v, w) => ({ c: v.a ** 3, m: -(v.a ** 3), f: w.frac(-(v.a ** 3), 6), x: -(v.a ** 3) / 6 }),
      accept: (v, w) => [w.slash(v.m, 6), w.round(v.x, 4)],
      hint: S`<p>Apply the rule until the form is no longer 0/0.</p>`,
      explanation: S`After three steps the quotient is $\dfrac{-@c\cos @ax}{6}$, which tends to $@f$.`,
      check: v => Math.abs((Math.sin(v.a * 1e-3) - v.a * 1e-3) / 1e-9 - v.x) < 1e-2,
      slips: [
        [v => -v.a / 6, S`Each of the three derivatives brings down a factor of @a.`],
        [v => -v.x, S`Check the signs. The third derivative of the sine is minus the cosine.`]
      ]
    },
    {
      question: S`Find $\lim_{x\to0^+} \left(\dfrac1x - \dfrac{@a}{e^{@ax} - 1}\right)$.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 24) }),
      work: (v, w) => ({ f: w.frac(v.a, 2), x: v.a / 2 }),
      accept: (v, w) => forms(w, v.a, 2),
      explanation: S`The difference is $\dfrac{e^{@ax} - 1 - @ax}{x(e^{@ax} - 1)}$, of the form $0/0$. After two applications of the rule the ratio is $\dfrac{@a^2 e^{@ax}}{2 \cdot @a e^{@ax} + @a^2 x e^{@ax}}$, which tends to $@f$.`,
      check: v => Math.abs(1e4 - v.a / Math.expm1(v.a * 1e-4) - v.x) < 0.01,
      slips: [
        [v => 0, S`Both terms grow without bound, so $\infty - \infty$ is indeterminate. Combine them into one fraction.`],
        [v => v.a, S`Differentiate the denominator twice with care. It leaves a factor 2.`]
      ]
    },
    {
      question: S`Find the positive constant $k$ with $\lim_{x\to0} \dfrac{e^{kx} - 1 - kx}{x^2} = @L$.`,
      first: { x: 4 },
      draw: r => ({ x: 2 * r.int(2, 15) }),
      work: v => ({ L: v.x * v.x / 2, m: v.x * v.x }),
      explanation: S`Two applications give the limit $k^2/2$. So $k^2 = @m$ and $k = @x$.`,
      check: v => v.x * v.x / 2 === v.L,
      slips: [
        [v => v.L, S`Two derivatives bring down $k$ twice. Set $k^2/2$ equal to the limit.`],
        [v => v.m, S`That is $k^2$. Take the square root.`]
      ]
    },
    {
      question: S`Find $\lim_{x\to\infty} \dfrac{@ae^x + e^{-x}}{@ce^x - e^{-x}}$. Repeating the rule will not finish it.`,
      first: { a: 3, c: 2 },
      draw: r => ({ a: r.int(2, 12), c: r.int(2, 12) }),
      work: (v, w) => ({ f: w.frac(v.a, v.c), x: v.a / v.c }),
      when: v => v.a !== v.c,
      accept: (v, w) => [w.slash(v.a, v.c), w.round(v.x, 4)],
      explanation: S`Two applications return the starting fraction. Dividing by $e^x$ gives $\dfrac{@a + e^{-2x}}{@c - e^{-2x}}$, which tends to $@f$.`,
      check: v => Math.abs(v.c * v.x - v.a) < 1e-9,
      slips: [
        [v => v.c / v.a, S`You turned the ratio over. The coefficient from the numerator goes on top.`],
        [v => 1, S`The terms with $e^x$ dominate, and their coefficients differ.`]
      ]
    }
  ];

  numbers['calculus1::derivative-applications'] = [
    {
      question: S`Find the critical point of $f(x) = x^2 - @bx$. $x =$?`,
      first: { b: 6 },
      draw: r => ({ b: 2 * r.int(2, 30) }),
      work: v => ({ x: v.b / 2 }),
      explanation: S`$f'(x) = 2x - @b = 0 \Rightarrow x = @x$.`,
      check: v => 2 * v.x === v.b,
      slips: [
        [v => v.b, S`The derivative of $x^2$ is $2x$, so you still divide by 2.`],
        [v => 0, S`At $x = 0$ the function is zero. A critical point is where the derivative is zero.`]
      ]
    },
    {
      question: S`At which $x$ does $f(x) = x^3 - @mx @s$ have its local minimum?`,
      first: { x: 2, d: 5 },
      draw: r => ({ x: r.int(2, 12), d: r.sign() * r.int(1, 30) }),
      work: (v, w) => ({ q: v.x * v.x, m: 3 * v.x * v.x, s: w.plus(v.d) }),
      explanation: S`$f'(x) = 3x^2 - @m = 0$ at $x = \pm @x$. The sign of $f'$ goes from minus to plus at $x = @x$.`,
      check: v => 3 * v.x * v.x - v.m === 0 && 6 * v.x > 0,
      slips: [
        [v => -v.x, S`That critical point is the local maximum. Check the sign of $f''$ there.`],
        [v => v.q, S`That is the value of $x^2$. Take the square root.`]
      ]
    },
    {
      question: S`Find the absolute max of $f(x) = -x^2 + @bx$ on $[0, @c]$:`,
      first: { m: 2, c: 5 },
      draw: r => { const m = r.int(2, 9); return { m, c: m + r.int(1, 8) }; },
      work: v => ({ b: 2 * v.m, x: v.m * v.m, e: -v.c * v.c + 2 * v.m * v.c }),
      explanation: S`$f'(x) = -2x + @b = 0 \Rightarrow x = @m$. Then $f(0) = 0$, $f(@m) = @x$, and $f(@c) = @e$. The maximum is $@x$.`,
      check: v => v.x >= v.e && v.x > 0,
      slips: [
        [v => v.m, S`That is where the maximum occurs. Put it into $f$.`],
        [v => v.e, S`That is the value at the right end. Compare it with the value at the critical point.`]
      ]
    },
    {
      question: S`A farmer has @P m of fence for a rectangular pen. If one side is $x$ meters long, the other is $@h - x$, and the area is $A = x(@h - x)$. Which $x$ gives the largest area?`,
      first: { x: 25 },
      draw: r => ({ x: r.int(6, 120) }),
      work: v => ({ P: 4 * v.x, h: 2 * v.x, q: v.x * v.x }),
      explanation: S`$A' = @h - 2x$ is zero at $x = @h / 2 = @x$. The pen is then a square with the area $@x \cdot @x = @q$ m².`,
      slips: [
        [v => v.h, S`At $x = @h$ the area is zero. Differentiate $A$ and set the result to zero.`],
        [v => v.q, S`That is the largest area. The question asks for $x$.`]
      ]
    },
    {
      question: S`A right triangle has legs of @a cm and @b cm. A rectangle fits inside it with two of its sides along the legs. What is the largest area it can have, in square centimeters?`,
      first: { a: 8, b: 6 },
      draw: r => ({ a: 2 * r.int(2, 15), b: 2 * r.int(2, 15) }),
      work: v => ({ h: v.a / 2, k: v.b / 2, x: v.a * v.b / 4 }),
      explanation: S`With width $w$ along the leg of @a cm, the height is $@b(1 - w/@a)$, so $A(w) = @bw(1 - w/@a)$. Then $A'(w) = @b(1 - 2w/@a) = 0$ at $w = @h$, where the height is @k. The area is $@h \cdot @k = @x$.`,
      slips: [
        [v => v.a * v.b / 2, S`That is the area of the whole triangle. The rectangle covers only part of it.`],
        [v => v.h, S`That is one side of the best rectangle. Multiply it by the other side.`]
      ]
    },
    {
      question: S`A drug level is $C(t) = \frac{@at}{t^2 + @q}$ mg/L, $t$ hours after a dose. After how many hours is the level highest?`,
      first: { a: 12, x: 3 },
      draw: r => ({ a: r.int(2, 30), x: r.int(2, 12) }),
      work: v => ({ q: v.x * v.x }),
      when: v => v.a !== 2 * v.x * v.x,
      explanation: S`$C'(t) = \frac{@a(@q - t^2)}{(t^2 + @q)^2}$. It is zero at $t = @x$ hours, where it changes from plus to minus.`,
      check: v => Math.abs(v.a * v.x / (v.x * v.x + v.q) - v.a / (2 * v.x)) < 1e-9 && v.x * v.x === v.q,
      slips: [
        [v => v.q, S`The derivative is zero when $t^2 = @q$. Take the square root.`],
        [v => v.a / (2 * v.x), S`That is the highest level itself. The question asks for the time.`]
      ]
    },
    {
      question: S`A workshop earns a profit of $P(x) = -x^2 + @ax - @b$ dollars when it makes $x$ items. How many items give the largest profit?`,
      first: { x: 20, b: 150 },
      draw: r => { const x = r.int(8, 60); return { x, b: 10 * r.int(1, Math.floor((x * x - 10) / 10)) }; },
      work: v => ({ a: 2 * v.x, y: v.x * v.x - v.b }),
      when: v => v.y > 0 && v.y !== v.x && v.b <= 1500,
      explanation: S`$P'(x) = -2x + @a = 0$ gives $x = @x$. $P'$ changes from plus to minus there.`,
      check: v => -2 * v.x + v.a === 0,
      slips: [
        [v => v.a, S`The derivative of $-x^2$ is $-2x$, so you still divide by 2.`],
        [v => v.y, S`That is the largest profit. The question asks for the number of items.`]
      ]
    },
    {
      question: S`A particle is at position $s(t) = t^2 - @kt + @b$ meters after $t$ seconds. At what time, in seconds, is it at rest?`,
      first: { x: 4, b: 7 },
      draw: r => ({ x: r.int(2, 20), b: r.int(2, 40) }),
      work: v => ({ k: 2 * v.x }),
      when: v => v.b !== v.x,
      explanation: S`The velocity is $s'(t) = 2t - @k$. It is zero at $t = @x$ seconds.`,
      check: v => 2 * v.x - v.k === 0,
      slips: [
        [v => v.k, S`The velocity is $2t - @k$. Set it to zero and divide by 2.`],
        [v => v.b, S`That is the position at the start. At rest means that the velocity is zero.`]
      ]
    },
    {
      question: S`What is the largest value of $f(x) = x\sqrt{@q - x^2}$ for $0 \le x \le @a$?`,
      first: { a: 4 },
      draw: r => ({ a: r.int(3, 24) }),
      work: (v, w) => ({ q: v.a * v.a, h: v.a * v.a / 2, x: v.a * v.a / 2 }),
      explanation: S`$f'(x) = \frac{@q - 2x^2}{\sqrt{@q - x^2}}$ is zero at $x^2 = @h$. There both factors equal $\sqrt{@h}$, so the largest value is $@x$.`,
      check: v => Math.abs((v.a / Math.SQRT2) * Math.sqrt(v.q - v.q / 2) - v.x) < 1e-9,
      slips: [
        [v => Math.round(v.a / Math.SQRT2 * 100) / 100, S`That is the $x$ where the maximum occurs. Put it back into $f$.`],
        [v => 0, S`At both ends the value is 0. The maximum lies between them.`]
      ]
    },
    {
      question: S`Find the $y$-intercept of the tangent line to $y = x^2$ at $x = @a$. Enter the $y$-value.`,
      first: { a: 3 },
      draw: r => ({ a: r.sign() * r.int(3, 20) }),
      work: (v, w) => ({ q: v.a * v.a, m: 2 * v.a, x: -v.a * v.a, k: w.plus(2 * v.a), l: w.plus(-v.a), d: 2 * Math.abs(v.a), e: Math.abs(v.a) }),
      explanation: S`The line is $y = @q @k(x @l)$. At $x = 0$ this gives $y = @q - @d \cdot @e = @x$.`,
      check: v => v.q + v.m * (0 - v.a) === v.x,
      slips: [
        [v => v.q, S`Check the sign. The line starts at the point of contact and runs back to $x = 0$.`],
        [v => v.m, S`That is the slope of the tangent. Write the whole line and set $x$ to zero.`]
      ]
    },
    {
      question: S`A function has the derivative $f'(x) = @ax @s$. At which $x$ can $f$ have a local maximum or minimum?`,
      first: { a: 3, x: 4 },
      draw: r => ({ a: r.int(2, 12), x: r.sign() * r.int(1, 12) }),
      work: (v, w) => ({ b: v.a * v.x, s: w.plus(-v.a * v.x) }),
      explanation: S`$f'(x) = 0$ means $@ax @s = 0$, so $x = @x$. The sign of $f'$ changes there.`,
      check: v => v.a * v.x - v.b === 0,
      slips: [
        [v => -v.x, S`Check the sign when you solve $@ax @s = 0$.`],
        [v => v.b, S`You still need to divide by the coefficient of $x$.`]
      ]
    },
    {
      question: S`A rectangle stands inside a semicircle of radius @r cm, with one side on the diameter. What is the largest area it can have, in square centimeters?`,
      first: { r: 6 },
      draw: r => ({ r: r.int(3, 30) }),
      work: v => ({ q: v.r * v.r, x: v.r * v.r }),
      explanation: S`With half-base $u$, the area is $A(u) = 2u\sqrt{@q - u^2}$. $A'(u) = 0$ at $u^2 = \frac{@q}{2}$, and then $A = @x$.`,
      check: v => Math.abs(2 * (v.r / Math.SQRT2) * Math.sqrt(v.q - v.q / 2) - v.x) < 1e-9,
      slips: [
        [v => v.q / 2, S`The whole base is twice the half-base. Count both halves.`],
        [v => Math.round(Math.PI * v.q / 2 * 100) / 100, S`That is the area of the semicircle. The rectangle covers only part of it.`]
      ]
    },
    {
      question: S`Two positive numbers have the sum @s. What is the smallest value that the sum of their squares can take?`,
      first: { s: 14 },
      draw: r => ({ s: r.int(5, 80) }),
      work: v => ({ h: v.s / 2, x: v.s * v.s / 2 }),
      explanation: S`The sum of the squares is $S(x) = x^2 + (@s - x)^2$, and $S'(x) = 2x - 2(@s - x) = 0$ at $x = @h$. So the smallest value is $2 \cdot @h^2 = @x$.`,
      check: v => { const S1 = t => t * t + (v.s - t) ** 2; return Math.abs(S1(v.h) - v.x) < 1e-9 && S1(v.h + 0.5) > v.x && S1(v.h - 0.5) > v.x; },
      slips: [
        [v => v.h * v.h, S`That is the square of one of the two numbers. Add the square of the other one.`],
        [v => v.s * v.s, S`That is the square of the sum. Square each number first, then add.`]
      ]
    },
    {
      question: S`At a speed of $v$ km/h, a truck costs $C(v) = \frac{v}{@a} + \frac{@b}{v}$ cents per kilometer. Which speed, in km/h, is cheapest?`,
      first: { a: 4, x: 60 },
      draw: r => ({ a: r.pick([4, 5, 8, 10, 20]), x: 20 * r.int(2, 6) }),
      work: v => ({ b: v.x * v.x / v.a, q: v.x * v.x }),
      explanation: S`$C'(v) = \frac{1}{@a} - \frac{@b}{v^2} = 0$ gives $v^2 = @q$, so $v = @x$ km/h.`,
      check: v => Math.abs(1 / v.a - v.b / (v.x * v.x)) < 1e-12,
      slips: [
        [v => v.q, S`That is $v^2$. Take the square root.`],
        [v => 2 * v.x / v.a, S`That is the lowest cost per kilometer. The question asks for the speed.`]
      ]
    },
    {
      question: S`For which number $k$ does $f(x) = x^3 + kx^2$ have a local minimum at $x = @a$?`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 30) }),
      work: (v, w) => ({ c: 3 * v.a * v.a, d: 2 * v.a, f: w.frac(-3 * v.a, 2), x: -3 * v.a / 2 }),
      accept: (v, w) => forms(w, -3 * v.a, 2),
      explanation: S`$f'(x) = 3x^2 + 2kx$, so $f'(@a) = @c + @dk = 0$ and $k = @f$. Then $f''(@a) \gt 0$, so it is a minimum.`,
      check: v => Math.abs(v.c + v.d * v.x) < 1e-9 && 6 * v.a + 2 * v.x > 0,
      slips: [
        [v => -v.x, S`Check the sign when you solve $f'(@a) = 0$.`],
        [v => -3 * v.a, S`The derivative of $kx^2$ is $2kx$. Keep the 2.`]
      ]
    },
    {
      question: S`The function $f(x) = x^2 - @kx + @b$ decreases for all $x$ less than which number?`,
      first: { x: 5, b: 3 },
      draw: r => ({ x: r.int(2, 20), b: r.int(2, 40) }),
      work: v => ({ k: 2 * v.x, m: v.b - v.x * v.x }),
      when: v => v.m !== v.x,
      explanation: S`$f'(x) = 2x - @k$ is negative exactly when $x \lt @x$.`,
      check: v => 2 * v.x - v.k === 0,
      slips: [
        [v => v.k, S`Solve $2x - @k \lt 0$. Divide by 2 at the end.`],
        [v => v.m, S`That is the lowest value of $f$. The question asks where the decrease ends.`]
      ]
    },
    {
      question: S`A farmer has @P m of fence for two equal rectangular pens side by side with one shared wall. How long should the shared wall be, in meters, so that the total area is largest?`,
      first: { x: 20 },
      draw: r => ({ x: r.int(5, 80) }),
      work: v => ({ P: 6 * v.x }),
      explanation: S`With shared length $h$ and total width $W$, the fence is $2W + 3h = @P$. The area is $A(h) = h(@P - 3h)/2$, and $A'(h) = 0$ gives $h = \frac{@P}{6} = @x$ meters.`,
      slips: [
        [v => v.P / 4, S`That suits a single pen. Here three walls have the same length as the shared one.`],
        [v => v.P / 3, S`Three walls of that length would use all the fence and leave no width.`]
      ]
    },
    {
      question: S`A stone falls from a height of @c meters. Its height after $t$ seconds is $h(t) = @c - 5t^2$ meters. What is its speed after @t seconds, in m/s?`,
      first: { t: 3, k: 7 },
      draw: r => ({ t: r.int(2, 7), k: r.int(1, 25) }),
      work: v => ({ c: 5 * (v.t * v.t + v.k), x: 10 * v.t, y: 5 * v.k }),
      when: v => v.y !== v.x,
      explanation: S`The velocity is $h'(t) = -10t$. At $t = @t$ its size is $10 \cdot @t = @x$ m/s.`,
      slips: [
        [v => -v.x, S`The velocity is negative because the stone falls. Speed is the size of the velocity.`],
        [v => v.y, S`That is the height at that time. Differentiate to get the speed.`]
      ]
    },
    {
      question: S`Two positive numbers $x$ and $y$ have $x + y = @s$. Which $y$ makes $xy^2$ as large as possible?`,
      first: { k: 4 },
      draw: r => ({ k: r.int(2, 30) }),
      work: v => ({ s: 3 * v.k, x: 2 * v.k, q: 6 * v.k }),
      explanation: S`Put $x = @s - y$. Then $P(y) = (@s - y)y^2$ and $P'(y) = @qy - 3y^2 = 0$ gives $y = @x$.`,
      check: v => v.q * v.x - 3 * v.x * v.x === 0,
      slips: [
        [v => v.k, S`That is the value of $x$ at the maximum. The question asks for $y$.`],
        [v => v.s / 2, S`The factor $y$ appears twice, so an equal split is not the best one.`]
      ]
    },
    {
      question: S`A function has the second derivative $f''(x) = @ax @s$. At which $x$ does its graph have an inflection point?`,
      first: { a: 2, x: 5 },
      draw: r => ({ a: r.int(2, 12), x: r.sign() * r.int(1, 12) }),
      work: (v, w) => ({ b: v.a * v.x, s: w.plus(-v.a * v.x) }),
      explanation: S`$f''(x) = 0$ means $@ax @s = 0$, so $x = @x$. The sign of $f''$ changes there.`,
      check: v => v.a * v.x - v.b === 0,
      slips: [
        [v => -v.x, S`Check the sign when you solve $@ax @s = 0$.`],
        [v => v.b, S`You still need to divide by the coefficient of $x$.`]
      ]
    },
    {
      question: S`For which number $k$ does $f(x) = x^2 + \frac{k}{x}$ have a critical point at $x = @a$?`,
      first: { a: 2 },
      draw: r => ({ a: r.sign() * r.int(2, 12) }),
      work: v => ({ d: 2 * v.a, q: v.a * v.a, l: par(v.a), x: 2 * v.a ** 3 }),
      explanation: S`$f'(x) = 2x - \frac{k}{x^2}$. At $x = @a$ this gives $@d - \frac{k}{@q} = 0$, so $k = 2 \cdot @l^3 = @x$.`,
      check: v => Math.abs(2 * v.a - v.x / (v.a * v.a)) < 1e-9,
      slips: [
        [v => v.a ** 3, S`The derivative of $x^2$ is $2x$. Keep the 2 in the equation.`],
        [v => v.d, S`The derivative of $k/x$ is $-k/x^2$. The square belongs in the denominator.`]
      ]
    },
    {
      question: S`A differentiable function $f$ on $[@a, @b]$ has critical points only at $x = @c$ and $x = @d$. Its values are $f(@a) = @p$, $f(@c) = @q$, $f(@d) = @r$, and $f(@b) = @e$. What is the absolute maximum value of $f$ on $[@a, @b]$?`,
      first: { a: 0, c: 2, d: 5, b: 6, p: 4, q: 11, r: -1, e: 8 },
      draw: r => { const a = r.int(-4, 2); const c = a + r.int(1, 3); const d = c + r.int(1, 3); return { a, c, d, b: d + r.int(1, 3), p: r.int(-9, 25), q: r.int(-9, 25), r: r.int(-9, 25), e: r.int(-9, 25) }; },
      work: v => { const list = [v.p, v.q, v.r, v.e]; const x = Math.max(...list); return { x, lo: Math.min(...list), at: [v.a, v.c, v.d, v.b][list.indexOf(x)] }; },
      when: v => new Set([v.p, v.q, v.r, v.e]).size === 4 && v.at !== v.x,
      explanation: S`On a closed interval the maximum lies at an endpoint or a critical point. The largest of $@p$, $@q$, $@r$, and $@e$ is $@x$.`,
      check: v => [v.p, v.q, v.r, v.e].every(y => y <= v.x) && [v.p, v.q, v.r, v.e].includes(v.x),
      slips: [
        [v => v.at, S`That is the place where the maximum occurs. Enter the value of $f$ there.`],
        [v => v.lo, S`That is the smallest value in the list. The question asks for the largest one.`]
      ]
    },
    {
      question: S`A beam is cut from a round log of diameter @D cm. Its strength is proportional to $wd^2$, where $w$ is its width and $d$ is its depth, and $w^2 + d^2 = @q$. Which width, in cm, gives the strongest beam? Give 2 decimals.`,
      first: { D: 30 },
      draw: r => ({ D: r.int(10, 90) }),
      work: (v, w) => ({ q: v.D * v.D, x: w.round(v.D / Math.sqrt(3), 2) }),
      explanation: S`The strength is $S(w) = w(@q - w^2)$, and $S'(w) = @q - 3w^2 = 0$ gives $w = \frac{@D}{\sqrt{3}} \approx @x$ cm.`,
      check: v => Math.abs(v.q - 3 * v.x * v.x) < 0.02 * v.D,
      slips: [
        [v => Math.round(v.D * Math.sqrt(2 / 3) * 100) / 100, S`That is the depth of the strongest beam. The question asks for the width.`],
        [v => Math.round(v.D / Math.SQRT2 * 100) / 100, S`That is a square beam. The depth counts twice in the strength, so differentiate $w(@q - w^2)$.`]
      ]
    },
    {
      question: S`A function has the derivative $f'(x) = x^2 @px @s$. What is the smaller critical number of $f$?`,
      first: { m: 2, n: 5 },
      draw: r => ({ m: r.sign() * r.int(1, 9), n: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ p: w.plus(-(v.m + v.n)), s: w.plus(v.m * v.n), l: w.plus(-v.m), k: w.plus(-v.n), big: Math.max(v.m, v.n), x: Math.min(v.m, v.n) }),
      when: v => v.m !== v.n && Math.abs(v.m + v.n) > 1,
      explanation: S`Factor: $f'(x) = (x @l)(x @k)$. The zeros are $@m$ and $@n$, and the smaller one is $@x$.`,
      check: v => v.x * v.x - (v.m + v.n) * v.x + v.m * v.n === 0 && v.x === Math.min(v.m, v.n),
      slips: [
        [v => v.big, S`That is the larger zero of $f'$. The question asks for the smaller one.`],
        [v => -v.big, S`Each factor is $x$ minus a zero. Check the signs of the zeros.`]
      ]
    },
    {
      question: S`At a price of @p dollars a ticket, a train has @a passengers. Each extra dollar of price loses @b passengers. Which ticket price, in dollars, gives the largest income?`,
      first: { p: 20, x: 30, b: 4 },
      draw: r => ({ p: r.int(5, 40), x: r.int(10, 60), b: r.int(2, 9) }),
      work: v => ({ a: v.b * (2 * v.x - v.p), d: v.x - v.p, m: v.b * (2 * v.x - v.p) - v.b * v.p, n: 2 * v.b }),
      when: v => v.x > v.p && v.m > 0,
      explanation: S`With $u$ extra dollars the income is $R(u) = (@p + u)(@a - @bu)$. Then $R'(u) = @m - @nu = 0$ gives $u = @d$, so the price is $@p + @d = @x$ dollars.`,
      check: v => v.m - v.n * v.d === 0 && v.p + v.d === v.x,
      slips: [
        [v => v.d, S`That is the increase in price. Add it to the present price.`],
        [v => 2 * v.x, S`At that price no passengers are left. The best price lies below it.`]
      ]
    },
    {
      question: S`The function $f(x) = x^3 - @mx^2$ decreases for $0 \lt x \lt b$ and increases for $x \gt b$. What is $b$?`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 30) }),
      work: v => ({ m: 3 * v.a, k: 6 * v.a, x: 2 * v.a }),
      explanation: S`$f'(x) = 3x^2 - @kx = 3x(x - @x)$, which is negative between 0 and @x. So $b = @x$.`,
      check: v => 3 * v.x * v.x - v.k * v.x === 0,
      slips: [
        [v => v.a, S`There the slope is most negative. The decrease ends where $f'$ returns to zero.`],
        [v => v.m, S`At $x = @m$ the function returns to 0. It stops decreasing earlier.`]
      ]
    },
    {
      question: S`What is the largest vertical distance between the line $y = @ax$ and the curve $y = x^2$ for $0 \le x \le @a$?`,
      first: { a: 6 },
      draw: r => ({ a: r.int(3, 40) }),
      work: v => ({ h: v.a / 2, q: v.a * v.a, x: v.a * v.a / 4 }),
      explanation: S`The distance is $D(x) = @ax - x^2$, and $D'(x) = @a - 2x = 0$ at $x = @h$. So $D = @a \cdot @h - @h^2 = @x$.`,
      slips: [
        [v => v.h, S`That is the $x$ where the gap is widest. Put it into the difference.`],
        [v => v.q, S`That is the height of both graphs at $x = @a$, where the gap is zero.`]
      ]
    },
    {
      question: S`A particle is at position $s(t) = t^3 - @Bt^2 + @Ct$ meters at time $t \ge 0$ seconds. At what time, in seconds, is its velocity zero for the second time?`,
      first: { a: 1, k: 1 },
      draw: r => ({ a: r.int(1, 7), k: r.int(1, 4) }),
      work: v => { const b = v.a + 2 * v.k; return { b, x: b, B: 3 * (v.a + b) / 2, C: 3 * v.a * b, D: 3 * (v.a + b), m: (v.a + b) / 2 }; },
      explanation: S`$s'(t) = 3t^2 - @Dt + @C = 3(t - @a)(t - @b)$. The second zero is $t = @x$ seconds.`,
      check: v => 3 * v.x * v.x - v.D * v.x + v.C === 0,
      slips: [
        [v => v.a, S`That is the first time. The quadratic has a second root.`],
        [v => v.m, S`At that time the acceleration is zero. The question asks about the velocity.`]
      ]
    },
    {
      question: S`An outbreak has $N(t) = @At^2 - t^3$ cases after $t$ days, for $0 \le t \le @k$. After how many days is the number of cases growing fastest?`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 20) }),
      work: v => ({ A: 3 * v.a, k: 2 * v.a, B: 6 * v.a, x: v.a }),
      explanation: S`The growth rate is $N'(t) = @Bt - 3t^2$. Its derivative $@B - 6t$ is zero at $t = @x$ days.`,
      check: v => v.B - 6 * v.x === 0,
      slips: [
        [v => v.k, S`Then the number of cases is at its peak. Fastest growth means the largest $N'(t)$.`],
        [v => v.A, S`At that time $N(t)$ is zero. Look for the maximum of $N'(t)$.`]
      ]
    },
    {
      question: S`A lifeguard stands $@a$ m from a straight shore. A swimmer is $@b$ m offshore, $@L$ m along the shore. The guard runs at $@u$ m/s and swims at $@s$ m/s. At what distance along the shore from the point nearest the guard should they enter the water? Give meters to 1 decimal.`,
      first: { a: 30, b: 40, L: 60, u: 6, s: 2 },
      draw: r => ({ a: 5 * r.int(3, 10), b: 5 * r.int(4, 12), L: 10 * r.int(4, 10), u: r.int(5, 8), s: r.pick([1.5, 2]) }),
      work: (v, w) => {
        let lo = 0, hi = v.L;
        for (let i = 0; i < 60; i++) {
          const y = (lo + hi) / 2;
          const slope = y / (v.u * Math.sqrt(v.a * v.a + y * y)) - (v.L - y) / (v.s * Math.sqrt(v.b * v.b + (v.L - y) ** 2));
          if (slope < 0) lo = y; else hi = y;
        }
        return { q: v.a * v.a, p: v.b * v.b, x: w.round(lo, 1), line: w.round(v.L * v.a / (v.a + v.b), 1) };
      },
      when: v => v.u > v.s + 1 && Math.abs(v.x - v.line) > 1 && v.L - v.x > 1,
      hint: S`<p>Total time is $\frac{\sqrt{@q + x^2}}{@u} + \frac{\sqrt{@p + (@L - x)^2}}{@s}$. Solve $T'(x) = 0$ numerically.</p>`,
      explanation: S`The total time is $T(x) = \frac{\sqrt{@q + x^2}}{@u} + \frac{\sqrt{@p + (@L - x)^2}}{@s}$. The condition $T'(x) = 0$ reads $\frac{x}{@u\sqrt{@q + x^2}} = \frac{@L - x}{@s\sqrt{@p + (@L - x)^2}}$. A numerical solution gives $x \approx @x$ m.`,
      check: v => { const T = y => Math.hypot(v.a, y) / v.u + Math.hypot(v.b, v.L - y) / v.s; return T(v.x) <= T(v.x - 0.2) && T(v.x) <= T(v.x + 0.2); },
      slips: [
        [v => v.line, S`That is where the straight line to the swimmer meets the shore. Running is faster, so run farther.`],
        [v => v.L, S`That makes the swim as short as possible, and the run gets too long.`]
      ]
    }
  ];

  numbers['calculus1::curve-sketching'] = [
    {
      question: S`Find the local minimum value of $f(x) = 2x^3 @bx^2 @cx$.`,
      first: { p: 1, q: 2 },
      draw: r => ({ p: r.int(-4, 4), q: r.int(-3, 6) }),
      work: (v, w) => ({ b: w.plus(-3 * (v.p + v.q)), c: w.plus(6 * v.p * v.q), m: w.plus(-v.p), n: w.plus(-v.q), x: -(v.q ** 3) + 3 * v.p * v.q * v.q, y: -(v.p ** 3) + 3 * v.q * v.p * v.p }),
      when: v => v.p < v.q && v.p !== 0 && v.q !== 0 && v.p + v.q !== 0 && v.x !== v.q && Math.abs(v.x) <= 300,
      hint: S`<p>$f'(x) = 6(x @m)(x @n)$.</p>`,
      explanation: S`$f'(x) = 6(x @m)(x @n)$ changes from $-$ to $+$ at $x = @q$, and $f(@q) = @x$.`,
      check: v => Math.abs(2 * v.q ** 3 - 3 * (v.p + v.q) * v.q ** 2 + 6 * v.p * v.q * v.q - v.x) < 1e-9,
      slips: [
        [v => v.q, S`That is where the minimum occurs. Enter the value of $f$ there.`],
        [v => v.y, S`That is the local maximum value. Find where $f'$ changes from minus to plus.`]
      ]
    },
    {
      question: S`Find the horizontal asymptote $y = L$ of $f(x) = \dfrac{@ax^2 + @b}{x^2 - @c}$. Enter $L$.`,
      first: { a: 2, b: 1, c: 4 },
      draw: r => ({ a: r.int(2, 15), b: r.int(1, 12), c: r.int(1, 25) }),
      work: (v, w) => ({ x: v.a, z: w.round(-v.b / v.c, 2) }),
      explanation: S`The degrees are equal, so $L$ is the ratio of the leading coefficients: $L = @x$.`,
      check: v => Math.abs((v.a * 1e12 + v.b) / (1e12 - v.c) - v.x) < 1e-6,
      slips: [
        [v => v.z, S`That is the value near $x = 0$. An asymptote describes very large $x$.`],
        [v => 0, S`The degrees are equal here, so compare the leading coefficients.`]
      ]
    },
    {
      question: S`A table shows signs of $f'$: $-$ on $(0,@a)$, $+$ on $(@a,@b)$, $-$ on $(@b,@c)$. $f$ is continuous. At which $x$ is the local maximum?`,
      first: { a: 2, b: 5, c: 8 },
      draw: r => { const a = r.int(1, 8); const b = a + r.int(1, 7); return { a, b, c: b + r.int(1, 7) }; },
      work: v => ({ x: v.b }),
      explanation: S`The change $+ \to -$ occurs at $@x$.`,
      check: v => v.x === v.b,
      slips: [
        [v => v.a, S`There the sign goes from minus to plus, which marks a minimum.`],
        [v => v.c, S`The table ends there, so it shows no change of sign at that point.`]
      ]
    },
    {
      question: S`Find the absolute minimum value of $f(x) = x^3 - @mx$ on $[0, @b]$.`,
      first: { c: 1, b: 2 },
      draw: r => { const c = r.int(1, 6); return { c, b: c + r.int(1, 4) }; },
      work: v => ({ m: 3 * v.c * v.c, x: -2 * v.c ** 3, y: v.b ** 3 - 3 * v.c * v.c * v.b }),
      explanation: S`$f'(x) = 0$ at $x = @c$. The values are $f(0) = 0$, $f(@c) = @x$, and $f(@b) = @y$, so the smallest is $@x$.`,
      check: v => v.x < 0 && v.x < v.y && v.c ** 3 - v.m * v.c === v.x,
      slips: [
        [v => v.c, S`That is where the minimum occurs. The question asks for the value there.`],
        [v => 0, S`That is the value at the left end. Compare it with the value at the critical point.`]
      ]
    },
    {
      question: S`Enter the $x$-coordinate of the inflection point of $f(x) = x e^{-x/@a}$.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 30) }),
      work: v => ({ q: v.a * v.a, x: 2 * v.a }),
      explanation: S`$f''(x) = \frac{(x - @x)e^{-x/@a}}{@q}$, which changes sign at $x = @x$.`,
      check: v => Math.abs((v.x - 2 * v.a)) < 1e-9,
      slips: [
        [v => v.a, S`That is where $f$ has its maximum. An inflection point comes from $f''$.`],
        [v => 2, S`The number in the exponent changes the place. Use the chain rule with the factor $-1/@a$.`]
      ]
    },
    {
      question: S`The line $y = x + b$ is the slant asymptote of $\dfrac{x^2 + @px + @q}{x - @r}$. Enter $b$.`,
      first: { p: 3, q: 5, r: 1 },
      draw: r => ({ p: r.int(2, 12), q: r.int(1, 15), r: r.int(1, 8) }),
      work: v => ({ x: v.p + v.r, t: v.q + v.r * (v.p + v.r), d: v.p - v.r }),
      explanation: S`Polynomial division gives the quotient $x + @x$ with remainder $@t$, so $b = @x$.`,
      check: v => [20, 31].every(z => Math.abs((z * z + v.p * z + v.q) / (z - v.r) - (z + v.x + v.t / (z - v.r))) < 1e-9),
      slips: [
        [v => v.p, S`The division adds a term to the middle coefficient. Carry out the whole division.`],
        [v => v.d, S`Check the sign when you subtract in the division.`]
      ]
    },
    {
      question: S`Find the maximum value of $x^@n e^{-x}$ on $x \ge 0$, to 4 decimal places.`,
      first: { n: 2 },
      draw: r => ({ n: r.int(2, 7) }),
      work: (v, w) => ({ p: v.n === 2 ? 'x' : `x^${v.n - 1}`, c: v.n ** v.n, x: w.round(v.n ** v.n * Math.exp(-v.n), 4) }),
      hint: S`<p>$f'(x) = @p(@n-x)e^{-x}$.</p>`,
      explanation: S`$f'(x) = @p(@n - x)e^{-x}$ is positive before $x = @n$ and negative after it. So the maximum is $f(@n) = @ce^{-@n} \approx @x$.`,
      check: v => Math.abs(v.c * Math.exp(-v.n) - v.x) < 1e-4,
      slips: [
        [v => v.n, S`That is where the maximum occurs. Put it into the function.`],
        [v => v.c, S`Keep the factor $e^{-x}$ when you evaluate.`]
      ]
    },
    {
      question: S`An open-top box with a square base must hold $@V$ cm³. Which base side, in cm, uses the least material?`,
      first: { x: 20 },
      draw: r => ({ x: 2 * r.int(2, 30) }),
      work: (v, w) => ({ V: v.x ** 3 / 2, k: 2 * v.x ** 3, m: 4 * v.x ** 3 / 2, h: v.x / 2, c: w.round(Math.cbrt(v.x ** 3 / 2), 2) }),
      hint: S`<p>The base and four walls give $A(s) = s^2 + @m/s$.</p>`,
      explanation: S`The base and the four walls take $A(s) = s^2 + @m/s$ cm² of material. The derivative $A'(s) = 2s - @m/s^2$ is negative before $s = @x$ and positive after it, so $@x$ gives the global minimum. The height is then $@h$ cm.`,
      check: v => Math.abs(2 * v.x - v.m / v.x ** 2) < 1e-9,
      slips: [
        [v => v.c, S`A cube is best for a closed box. This box has no top, so write $A(s)$ again.`],
        [v => v.h, S`That is the height. The question asks for the base side.`]
      ]
    },
    {
      question: S`Find the point on the line $y = @mx$ closest to $(@a, 0)$. Enter its $x$-coordinate.`,
      first: { m: 2, x: 1 },
      draw: r => ({ m: r.int(2, 7), x: r.int(1, 12) }),
      work: v => ({ q: v.m * v.m, k: 1 + v.m * v.m, a: v.x * (1 + v.m * v.m), y: v.m * v.x }),
      explanation: S`$(x - @a)^2 + @qx^2$ has derivative $2(@kx - @a)$, so $x = @x$.`,
      check: v => v.k * v.x - v.a === 0,
      slips: [
        [v => v.a, S`The point straight above $(@a, 0)$ is farther away than needed. Minimize the squared distance.`],
        [v => v.y, S`That is the $y$-coordinate of the closest point.`]
      ]
    },
    {
      question: S`For which value of $k$ does $f(x) = x^3 + kx^2 + @cx$ have exactly one point with $f'(x) = 0$, with $k \gt 0$?`,
      first: { j: 1 },
      draw: r => ({ j: r.int(1, 12) }),
      work: v => ({ c: 3 * v.j * v.j, m: 9 * v.j * v.j, x: 3 * v.j, d: 36 * v.j * v.j }),
      when: v => v.j !== 1,
      hint: S`<p>$f'(x) = 3x^2 + 2kx + @c$ needs a double root.</p>`,
      explanation: S`The discriminant $4k^2 - @d = 0$ gives $k = @x$. There is no extremum there.`,
      check: v => 4 * v.x * v.x - v.d === 0,
      slips: [
        [v => v.c, S`The discriminant of $f'(x)$ must be zero. Solve that equation for $k$.`],
        [v => v.m, S`That is $k^2$. Take the square root.`]
      ]
    },
    {
      question: S`A rectangle has its base on the $x$-axis and two upper corners on $y = @A - x^2$. Find the largest area.`,
      first: { t: 2 },
      draw: r => ({ t: r.int(1, 10) }),
      work: v => ({ A: 3 * v.t * v.t, x: 4 * v.t ** 3, d: 2 * v.A, k: 2 * v.t ** 3 }),
      hint: S`<p>The area is $2x(@A - x^2)$ on $0 \le x \le \sqrt{@A}$.</p>`,
      explanation: S`With half-base $x$, the area is $A(x) = 2x(@A - x^2)$. $A'(x) = 0$ at $x = @t$, giving $@x$.`,
      check: v => Math.abs(2 * v.t * (v.A - v.t * v.t) - v.x) < 1e-9 && 2 * v.A - 6 * v.t * v.t === 0,
      slips: [
        [v => 2 * v.t ** 3, S`The base reaches from $-x$ to $x$, so its length is $2x$.`],
        [v => v.t, S`That is half of the base. Work out the area.`]
      ]
    }
  ];

  numbers['calculus1::integration-ftc'] = [
    {
      question: S`$\int x^@n\,dx =$? (include +C)`,
      first: { n: 3 },
      draw: r => ({ n: r.int(2, 8) }),
      work: v => ({ m: v.n + 1 }),
      accept: v => [`x^${v.m}/${v.m}+C`, `x^${v.m}/${v.m} + C`, `(1/${v.m})x^${v.m}+C`],
      explanation: S`Raise the exponent by one and divide by the new exponent: $\frac{x^{@m}}{@m} + C$.`,
      check: v => Math.abs(((2 + 1e-6) ** v.m - (2 - 1e-6) ** v.m) / 2e-6 / v.m - 2 ** v.n) < 1e-2,
      slips: [
        [v => `x^${v.m}+C`, S`Divide by the new exponent.`],
        [v => `${v.n}x^${v.n - 1}+C`, S`That differentiates the power. Integrating raises the exponent.`]
      ]
    },
    {
      question: S`$\int @a\,dx =$?`,
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 40) }),
      work: v => ({ d: v.a }),
      accept: v => [`${v.a}x+C`, `${v.a}x + C`],
      explanation: S`The derivative of $@ax$ is $@a$, so the integral is $@ax + C$.`,
      check: v => v.d === v.a,
      slips: [
        [v => `${v.a}+C`, S`The antiderivative of a constant grows with $x$. Which function has this constant as its derivative?`],
        [v => `0`, S`Zero is the derivative of a constant. Here you integrate.`]
      ]
    },
    {
      question: S`$\int_0^@b x^@n\,dx =$?`,
      first: { b: 2, n: 2 },
      draw: r => ({ b: r.int(2, 6), n: r.int(2, 4) }),
      work: (v, w) => ({ m: v.n + 1, f: w.frac(v.b ** (v.n + 1), v.n + 1), x: v.b ** (v.n + 1) / (v.n + 1) }),
      when: v => v.b !== v.m,
      accept: (v, w) => forms(w, v.b ** v.m, v.m),
      explanation: S`$[x^@m/@m]_0^@b = @f$.`,
      check: v => Math.abs(v.x * v.m - v.b ** v.m) < 1e-9,
      slips: [
        [v => v.b ** v.n, S`That is the integrand at the upper limit. Find an antiderivative first.`],
        [v => v.b ** v.m, S`Divide by the new exponent.`]
      ]
    },
    {
      question: S`$\int_0^{@t} @a@f x\,dx =$?`,
      first: { a: 6, k: 0 },
      draw: r => ({ a: r.int(2, 15), k: r.int(0, 3) }),
      work: v => {
        const [f, t, angle, part] = [['\\cos', '\\pi/6', Math.PI / 6, 0.5], ['\\cos', '\\pi/2', Math.PI / 2, 1], ['\\sin', '\\pi/3', Math.PI / 3, 0.5], ['\\sin', '\\pi', Math.PI, 2]][v.k];
        return { f, t, g: v.k < 2 ? `${v.a}\\sin x` : `-${v.a}\\cos x`, y: Math.round(v.a * (v.k < 2 ? Math.cos(angle) : Math.sin(angle)) * 100) / 100, x: v.a * part };
      },
      explanation: S`$[@g]_0^{@t} = @x$.`,
      check: v => { const F = t => (v.f === '\\cos' ? Math.sin(t) : -Math.cos(t)); const top = { '\\pi/6': Math.PI / 6, '\\pi/2': Math.PI / 2, '\\pi/3': Math.PI / 3, '\\pi': Math.PI }[v.t]; return Math.abs(v.a * (F(top) - F(0)) - v.x) < 1e-9; },
      slips: [
        [v => v.y, S`That is the integrand at the upper limit. Find an antiderivative first.`],
        [v => -v.x, S`Check the order and the signs: the value at the upper limit comes first.`]
      ]
    },
    {
      question: S`$\int (@ax^2 + @bx)\,dx =$?`,
      first: { p: 1, q: 1 },
      draw: r => ({ p: r.int(1, 6), q: r.int(1, 9) }),
      work: (v, w) => ({ a: 3 * v.p, b: 2 * v.q, l: w.lead(v.p), m: w.lead(v.q), d: 6 * v.p, e: 2 * v.q }),
      accept: v => [`${v.l}x^3+${v.m}x^2+C`, `${v.l}x^3 + ${v.m}x^2 + C`],
      explanation: S`Integrate each term: $@ax^2$ gives $@lx^3$, and $@bx$ gives $@mx^2$. The result is $@lx^3 + @mx^2 + C$.`,
      check: v => [2, 3].every(z => Math.abs((v.p * ((z + 1e-5) ** 3 - (z - 1e-5) ** 3) + v.q * ((z + 1e-5) ** 2 - (z - 1e-5) ** 2)) / 2e-5 - (v.a * z * z + v.b * z)) < 1e-4),
      slips: [
        [v => `${v.d}x+${v.b}+C`, S`That is the derivative. Integrating raises each exponent.`],
        [v => `${v.a}x^3+${v.b}x^2+C`, S`Divide each coefficient by its new exponent.`]
      ]
    },
    {
      question: S`Area under $f(x) = @h$ from $x = @p$ to $x = @q$ is:`,
      first: { h: 4, p: 0, w: 5 },
      draw: r => ({ h: r.int(2, 15), p: r.int(1, 6), w: r.int(2, 12) }),
      work: v => ({ q: v.p + v.w, x: v.h * v.w }),
      when: v => v.h + v.w !== v.x && v.h * (v.p + v.w) !== v.x,
      explanation: S`Rectangle: $@h \times (@q - @p) = @x$.`,
      slips: [
        [v => v.h + v.w, S`The area of a rectangle is height times width.`],
        [v => v.h * v.q, S`The width runs from $x = @p$ to $x = @q$, not from zero.`]
      ]
    },
    {
      question: S`$\int_0^@b (@a - 2x)\,dx =$?`,
      first: { a: 6, b: 3 },
      draw: r => { const b = r.int(2, 9); return { b, a: 2 * b + r.int(0, 12) }; },
      work: v => ({ q: v.b * v.b, p: v.a * v.b, x: v.a * v.b - v.b * v.b }),
      explanation: S`$[@ax - x^2]_0^@b = @p - @q = @x$.`,
      check: v => v.a * v.b - v.b * v.b === v.x,
      slips: [
        [v => v.p - 2 * v.q, S`The antiderivative of $2x$ is $x^2$. Check that term.`],
        [v => v.a - 2 * v.b, S`That is the integrand at the upper limit. Integrate first.`]
      ]
    },
    {
      question: S`Water flows into a tank at $r(t) = @a - t$ liters per minute. How many liters enter from $t = 0$ to $t = @b$?`,
      first: { a: 6, m: 2 },
      draw: r => ({ a: r.int(5, 30), m: r.int(1, 10) }),
      work: v => ({ b: 2 * v.m, p: 2 * v.a * v.m, q: 2 * v.m * v.m, x: 2 * v.a * v.m - 2 * v.m * v.m }),
      when: v => v.b < v.a,
      explanation: S`$\left[@at - \frac{t^2}{2}\right]_0^{@b} = @p - @q = @x$.`,
      check: v => v.a * v.b - v.b * v.b / 2 === v.x,
      slips: [
        [v => (v.a - v.b) * v.b, S`The rate changes during the time. Integrate it.`],
        [v => v.a - v.b, S`That is the rate at the end. The question asks for the total amount.`]
      ]
    },
    {
      question: S`Let $G(x) = \int_@a^x \frac{t^2}{1 + t^3}\,dt$. Find $G'(@c)$. Give a fraction or 4 decimals.`,
      first: { a: 1, c: 2 },
      draw: r => ({ a: r.int(1, 4), c: r.int(2, 9) }),
      work: (v, w) => ({ q: v.c * v.c, d: 1 + v.c ** 3, f: w.frac(v.c * v.c, 1 + v.c ** 3), x: v.c * v.c / (1 + v.c ** 3) }),
      when: v => v.a < v.c,
      accept: (v, w) => [w.round(v.x, 4), w.slash(v.q, v.d)],
      explanation: S`By the Fundamental Theorem, $G'(x) = \frac{x^2}{1 + x^3}$, so $G'(@c) = @f$.`,
      check: v => Math.abs(v.x * v.d - v.q) < 1e-9,
      slips: [
        [v => v.x - v.a * v.a / (1 + v.a ** 3), S`The lower limit is a constant and adds nothing to the derivative.`],
        [v => v.q, S`Keep the denominator of the integrand.`]
      ]
    },
    {
      question: S`Find $\int_{-@c}^{@c} (x^5 - @bx^3 + @k)\,dx$.`,
      first: { c: 3, b: 4, k: 2 },
      draw: r => ({ c: r.int(2, 9), b: r.int(2, 9), k: r.int(2, 12) }),
      work: v => ({ p: v.c * v.k, x: 2 * v.c * v.k }),
      explanation: S`The odd terms cancel over $[-@c, @c]$, leaving $2 \cdot @p = @x$.`,
      check: v => v.x === 2 * v.c * v.k,
      slips: [
        [v => 0, S`The odd powers cancel, and the constant term does not.`],
        [v => v.p, S`The interval reaches from $-@c$ to $@c$, so its length is twice as large.`]
      ]
    },
    {
      question: S`A particle has velocity $v(t) = t^2 - @q$ m/s for $0 \le t \le @T$. Find the total distance traveled, in meters, to 2 decimals.`,
      first: { c: 2, T: 3 },
      draw: r => { const c = r.int(2, 5); return { c, T: c + r.int(1, 3) }; },
      work: (v, w) => {
        const c = v.c, T = v.T, m = 2 * c ** 3, n = T ** 3 - c ** 3 - 3 * c * c * (T - c), d = T ** 3 - 3 * c * c * T;
        return { q: c * c, k: (m + n) % 3 ? ` \\approx ${w.round((m + n) / 3, 2)}` : '', e: w.frac(m, 3), g: w.frac(n, 3), p: w.frac(m + n, 3), d: w.frac(d, 3), z: w.round(d / 3, 2), h: w.round(n / 3, 2), x: w.round((m + n) / 3, 2) };
      },
      explanation: S`$\int_0^@c (@q - t^2)\,dt + \int_@c^@T (t^2 - @q)\,dt = @e + @g = @p@k$. The integral of $v$ alone gives displacement, $@d$ m.`,
      check: v => Math.abs((2 * v.c ** 3 + v.T ** 3 - v.c ** 3 - 3 * v.c * v.c * (v.T - v.c)) / 3 - v.x) < 0.006,
      slips: [
        [v => v.z, S`That is the displacement. Split at the time where the velocity changes sign.`],
        [v => v.h, S`That is only the distance after the velocity changes sign. Add the first part.`]
      ]
    },
    {
      question: S`Let $H(x) = \int_0^{x^@n} \sqrt{@a + t^3}\,dt$. Find $H'(@c)$ to 2 decimals.`,
      first: { n: 2, a: 1, c: 2 },
      draw: r => ({ n: r.int(2, 3), a: r.int(1, 12), c: r.int(1, 3) }),
      work: (v, w) => { const s = v.a + v.c ** (3 * v.n); return { d: v.n === 2 ? '2x' : '3x^2', m: 3 * v.n, k: v.n * v.c ** (v.n - 1), s, e: Number.isInteger(Math.sqrt(s)) ? '=' : '\\approx', x: w.round(v.n * v.c ** (v.n - 1) * Math.sqrt(s), 2) }; },
      explanation: S`$H'(x) = \sqrt{@a + x^{@m}} \cdot @d$, so $H'(@c) = @k\sqrt{@s} @e @x$.`,
      check: v => Math.abs(v.k * Math.sqrt(v.s) - v.x) < 0.006,
      slips: [
        [v => Math.round(Math.sqrt(v.s) * 100) / 100, S`The upper limit is a function of $x$. Multiply by its derivative.`],
        [v => Math.round(v.k * Math.sqrt(v.a + v.c ** 3) * 100) / 100, S`Put the upper limit into the integrand in place of $t$.`]
      ]
    }
  ];
})();
