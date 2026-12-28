/* Problems of Calculus 2A: Integration Techniques and Taylor Series that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs calculus-2 tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};

  numbers['calculus-2::integration-fundamentals'] = [
    {
      question: S`$\int @a\,dx =$? (include + C)`,
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 25) }),
      accept: v => [`${v.a}x+C`, `${v.a}x + C`],
      explanation: S`$\int @a\,dx = @ax + C$, because the derivative of $@ax$ is @a.`,
      check: v => (v.a * 3 - v.a * 1) / 2 === v.a,
      slips: [
        [v => `${v.a}+C`, 'You kept the number as it is. Ask which function has this number as its derivative.'],
        [v => `x+C`, 'The constant factor stays in front of the variable.']
      ]
    },
    {
      question: S`$\int_0^@b @ax\,dx =$?`,
      first: { a: 2, b: 1 },
      draw: r => ({ a: 2 * r.int(1, 6), b: r.int(3, 6) }),
      work: (v, w) => ({ h: v.a / 2, k: w.lead(v.a / 2), q: v.b * v.b, x: v.a * v.b * v.b / 2 }),
      explanation: S`$\left[@kx^2\right]_0^{@b} = @h \cdot @q = @x$.`,
      slips: [
        [v => v.a * v.q, 'You raised the exponent but did not divide by the new exponent.'],
        [v => v.a * v.b, 'That is the integrand at the upper limit. Find an antiderivative first.']
      ]
    },
    {
      question: S`$\int x^@n\,dx =$? (include + C)`,
      first: { n: 4 },
      draw: r => ({ n: r.int(2, 8) }),
      work: v => ({ m: v.n + 1 }),
      accept: v => [`x^${v.m}/${v.m}+C`, `(1/${v.m})x^${v.m}+C`],
      explanation: S`Raise the exponent by one and divide by the new exponent: $\frac{x^{@m}}{@m} + C$.`,
      check: v => Math.abs(v.m * Math.pow(1.3, v.m - 1) / v.m - Math.pow(1.3, v.n)) < 1e-9,
      slips: [
        [v => `x^${v.m}+C`, 'Differentiate your result and an extra factor appears. Divide by the new exponent.'],
        [v => `${v.n}x^${v.n - 1}+C`, 'That is the derivative. Integration raises the exponent.']
      ]
    },
    {
      question: S`$\int_1^{e^@n} \frac{@a}{x}\,dx =$?`,
      first: { n: 2, a: 5 },
      draw: r => ({ n: r.int(2, 6), a: r.int(2, 9) }),
      work: v => ({ x: v.a * v.n }),
      explanation: S`$\left[@a\ln x\right]_1^{e^@n} = @a \cdot @n = @x$, because $\ln 1$ is zero.`,
      slips: [
        [v => v.n, 'That is the logarithm of the upper limit. The constant factor of the integrand still multiplies it.'],
        [v => v.a, 'Work out the logarithm of the upper limit. It is the exponent of $e$, and it multiplies the constant.']
      ]
    },
    {
      question: S`$\int_0^{\pi/2} (@a\cos x + @b\sin x)\,dx =$?`,
      first: { a: 3, b: 5 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: v => ({ x: v.a + v.b }),
      explanation: S`$\left[@a\sin x - @b\cos x\right]_0^{\pi/2} = @a + @b = @x$.`,
      slips: [
        [v => v.a - v.b, S`The antiderivative of $\sin x$ is $-\cos x$. Check the signs at both limits for that term.`],
        [v => v.a, 'You lost one of the two terms. At the lower limit the cosine is not zero.']
      ]
    },
    {
      question: S`$\int_0^{@b} \sqrt{x}\,dx =$?`,
      first: { k: 2, b: 4 },
      draw: r => { const k = r.int(2, 9); return { k, b: k * k }; },
      work: (v, w) => ({ c: v.k ** 3, f: w.frac(2 * v.k ** 3, 3), x: 2 * v.k ** 3 / 3 }),
      accept: (v, w) => [w.slash(2 * v.k ** 3, 3)],
      explanation: S`Write $\sqrt{x}$ as $x^{1/2}$. An antiderivative is $\frac{2}{3}x^{3/2}$, and at @b it equals $\frac{2}{3} \cdot @c = @f$.`,
      check: v => Math.abs(v.x - 2 / 3 * Math.pow(v.b, 1.5)) < 1e-9,
      slips: [
        [(v, w) => w.slash(3 * v.k ** 3, 2), 'You multiplied by the new exponent. Divide by it, which turns the fraction over.'],
        [v => v.k, 'That is the integrand at the upper limit. Find an antiderivative first.']
      ]
    },
    {
      question: S`$\int (@px + @b)\,dx =$? (include + C)`,
      first: { a: 3, b: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 15) }),
      work: v => ({ p: 2 * v.a }),
      accept: v => [`${v.a}x^2+${v.b}x+C`],
      explanation: S`$\int @px\,dx = @ax^2$ and $\int @b\,dx = @bx$, so the result is $@ax^2 + @bx + C$.`,
      check: v => [0.7, 2].every(t => Math.abs((v.a * (t + 1e-4) ** 2 + v.b * (t + 1e-4) - v.a * (t - 1e-4) ** 2 - v.b * (t - 1e-4)) / 2e-4 - (v.p * t + v.b)) < 1e-6),
      slips: [
        [v => `${v.p}x^2+${v.b}x+C`, 'The power rule divides by the new exponent. Look again at the first term.'],
        [v => `${v.a}x^2+${v.b}+C`, 'The constant term gets a factor of $x$ when you integrate it.']
      ]
    },
    {
      question: S`$\int \cos(@ax)\,dx =$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 15) }),
      accept: v => [`sin(${v.a}x)/${v.a}+C`, `(1/${v.a})sin(${v.a}x)+C`],
      explanation: S`Let $u = @ax$, so $du = @a\,dx$. The result is $\frac{1}{@a}\sin(@ax) + C$.`,
      check: v => Math.abs(v.a * Math.cos(v.a * 0.4) / v.a - Math.cos(v.a * 0.4)) < 1e-9,
      slips: [
        [v => `sin(${v.a}x)+C`, 'The derivative of your answer has an extra factor from the chain rule. Divide it out.'],
        [v => `${v.a}sin(${v.a}x)+C`, 'You multiplied by the inner derivative. Integration divides by it.']
      ]
    },
    {
      question: S`$\int \frac{1}{x+@a}\,dx =$?`,
      first: { a: 1 },
      draw: r => ({ a: r.int(1, 20) }),
      accept: v => [`ln|x+${v.a}|+C`, `ln(x+${v.a})+C`],
      explanation: S`Let $u = x + @a$, so $du = dx$. Then $\int \frac{du}{u} = \ln|u| + C$, which is $\ln|x+@a| + C$.`,
      check: v => Math.abs((Math.log(2 + v.a + 1e-5) - Math.log(2 + v.a - 1e-5)) / 2e-5 - 1 / (2 + v.a)) < 1e-6,
      slips: [
        [v => `ln|x|+C`, 'The logarithm takes the whole denominator as its input.'],
        [v => `-1/(x+${v.a})^2+C`, 'That is the derivative of the integrand. Ask which function has the integrand as its derivative.']
      ]
    },
    {
      question: S`$\int \frac{x}{(x^2+@a)^2}\,dx =$?`,
      first: { a: 1 },
      draw: r => ({ a: r.int(1, 20) }),
      accept: v => [`-1/(2(x^2+${v.a}))+C`, `-1/(2x^2+${2 * v.a})+C`],
      explanation: S`Let $u = x^2+@a$, so $x\,dx = \frac{1}{2}\,du$. The integral becomes $\frac{1}{2}\int u^{-2}\,du = -\frac{1}{2u} + C$. Put $u$ back: $-\frac{1}{2(x^2+@a)} + C$.`,
      check: v => Math.abs((-1 / (2 * ((1 + 1e-5) ** 2 + v.a)) + 1 / (2 * ((1 - 1e-5) ** 2 + v.a))) / 2e-5 - 1 / (1 + v.a) ** 2) < 1e-6,
      slips: [
        [v => `-1/(x^2+${v.a})+C`, S`With $u$ as the inside of the square, $x\,dx$ is only half of $du$. Keep that factor.`],
        [v => `1/(2(x^2+${v.a}))+C`, S`Check the sign. Integrating $u^{-2}$ brings a minus sign.`]
      ]
    },
    {
      question: S`$\int @cx^@n\,dx =$?`,
      first: { n: 3, k: 1 },
      draw: r => ({ n: r.int(2, 6), k: r.int(2, 5) }),
      work: (v, w) => ({ m: v.n + 1, c: v.k * (v.n + 1), l: w.lead(v.k) }),
      accept: (v, w) => [`${w.lead(v.k)}x^${v.m}+C`],
      explanation: S`$@c \cdot \frac{x^{@m}}{@m} + C = @lx^{@m} + C$.`,
      check: v => v.c / v.m === v.k,
      slips: [
        [v => `${v.c}x^${v.m}+C`, 'You raised the exponent. Now divide by the new exponent as well.'],
        [v => `${v.c * v.n}x^${v.n - 1}+C`, 'That is the derivative. Integration raises the exponent.']
      ]
    },
    {
      question: S`$\int \sin(@ax)\,dx =$? (include + C)`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 15) }),
      accept: v => [`-cos(${v.a}x)/${v.a}+C`, `-(1/${v.a})cos(${v.a}x)+C`],
      explanation: S`Let $u = @ax$, so $du = @a\,dx$. The result is $-\frac{1}{@a}\cos(@ax) + C$.`,
      check: v => Math.abs((-Math.cos(v.a * (0.4 + 1e-5)) + Math.cos(v.a * (0.4 - 1e-5))) / v.a / 2e-5 - Math.sin(v.a * 0.4)) < 1e-6,
      slips: [
        [v => `cos(${v.a}x)/${v.a}+C`, 'Check the sign by differentiating. The derivative of the cosine is negative sine.'],
        [v => `-${v.a}cos(${v.a}x)+C`, 'You multiplied by the inner derivative. Integration divides by it.']
      ]
    },
    {
      question: S`$\int @a\sin(x)\,dx =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 20) }),
      accept: v => [`-${v.a}cos(x)+C`, `-${v.a}cosx+C`],
      explanation: S`The constant stays in front, and $\int \sin x\,dx = -\cos x + C$. The result is $-@a\cos x + C$.`,
      check: v => Math.abs((-v.a * Math.cos(1 + 1e-5) + v.a * Math.cos(1 - 1e-5)) / 2e-5 - v.a * Math.sin(1)) < 1e-6,
      slips: [
        [v => `${v.a}cos(x)+C`, 'Differentiate your answer. The sign comes out wrong, because the derivative of cosine is negative sine.'],
        [v => `-cos(x)+C`, 'The constant factor in front of the sine stays in the answer.']
      ]
    },
    {
      question: S`$\int \frac{e^x}{@a+e^x}\,dx =$?`,
      first: { a: 1 },
      draw: r => ({ a: r.int(1, 20) }),
      accept: v => [`ln(${v.a}+e^x)+C`, `ln|${v.a}+e^x|+C`],
      explanation: S`Let $u = @a + e^x$, so $du = e^x\,dx$. The result is $\ln|u| + C$, which is $\ln(@a + e^x) + C$.`,
      check: v => Math.abs((Math.log(v.a + Math.exp(1 + 1e-5)) - Math.log(v.a + Math.exp(1 - 1e-5))) / 2e-5 - Math.E / (v.a + Math.E)) < 1e-6,
      slips: [
        [v => `e^x*ln(${v.a}+e^x)+C`, S`The factor $e^x$ is part of $du$. It does not stay outside the logarithm.`],
        [v => `ln(e^x)+C`, 'The logarithm takes the whole denominator as its input.']
      ]
    },
    {
      question: S`Let $G(x) = \int_@a^{x^2} (t + @b)\,dt$. What is $G'(@c)$?`,
      first: { a: 1, b: 3, c: 2 },
      draw: r => ({ a: r.int(0, 6), b: r.int(1, 9), c: r.int(2, 6) }),
      work: v => ({ q: v.c * v.c, d: 2 * v.c, x: (v.c * v.c + v.b) * 2 * v.c }),
      explanation: S`$G'(x) = (x^2 + @b) \cdot 2x$, so $G'(@c) = (@q + @b) \cdot @d = @x$.`,
      slips: [
        [v => v.q + v.b, S`You left out the derivative of the upper limit $x^2$.`],
        [v => v.c + v.b, S`The upper limit is $x^2$. Put it into the integrand, and then multiply by its derivative.`]
      ]
    },
    {
      question: S`$\int @ae^x\,dx =$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 25) }),
      accept: v => [`${v.a}e^x+C`, `${v.a}e^x + C`],
      explanation: S`The constant stays in front, and the antiderivative of $e^x$ is $e^x$. The result is $@ae^x + C$.`,
      check: v => Math.abs((v.a * Math.exp(1 + 1e-5) - v.a * Math.exp(1 - 1e-5)) / 2e-5 - v.a * Math.E) < 1e-5,
      slips: [
        [v => `e^x+C`, 'The constant factor in front stays in the answer.'],
        [v => `e^(${v.a}x)+C`, 'The constant stays in front as a factor. It does not move into the exponent.']
      ]
    },
    {
      question: S`What is $\int_0^{@a} |x - @b|\,dx$?`,
      first: { b: 2, d: 3 },
      draw: r => ({ b: r.int(1, 8), d: r.int(1, 8) }),
      work: (v, w) => ({ a: v.b + v.d, p: v.b * v.b, q: v.d * v.d, f: w.frac(v.b * v.b + v.d * v.d, 2), x: (v.b * v.b + v.d * v.d) / 2 }),
      accept: (v, w) => [...new Set([w.slash(v.p + v.q, 2), String(v.x)])],
      explanation: S`The inside changes sign at $x = @b$. The graph makes two triangles with the areas $\frac{@p}{2}$ and $\frac{@q}{2}$, so the integral is $\frac{@p + @q}{2} = @f$.`,
      check: v => { let s = 0; for (let i = 0; i < 1000; i++) s += Math.abs((i + 0.5) * v.a / 1000 - v.b) * v.a / 1000; return Math.abs(s - v.x) < 1e-3; },
      slips: [
        [(v, w) => w.slash(v.a * v.a - 2 * v.a * v.b, 2), S`You used $x - @b$ as the integrand on the whole interval. Split the interval where the inside changes sign.`],
        [v => v.p + v.q, 'Each triangle has half of base times height.']
      ]
    },
    {
      question: S`$\int (x+@a)^@n\,dx$ by substitution: let $u =$?`,
      first: { a: 1, n: 3 },
      draw: r => ({ a: r.int(1, 15), n: r.int(2, 9) }),
      accept: v => [`x+${v.a}`, `${v.a}+x`],
      explanation: S`Take the inside of the power: $u = x + @a$, so $du = dx$ and a plain power of $u$ remains.`,
      check: v => v.a > 0,
      slips: [
        [v => `(x+${v.a})^${v.n}`, S`That includes the exponent. Choose $u$ so that a plain power of $u$ remains.`],
        [v => `x`, S`With $u = x$ nothing changes. Take the whole inside of the bracket.`]
      ]
    },
    {
      question: S`Suppose $\int_@a^{@b} f(x)\,dx = @F$ and $\int_@a^{@b} g(x)\,dx = @G$. What is $\int_@a^{@b} (@pf(x) - @qg(x) + 1)\,dx$?`,
      first: { a: 1, L: 4, F: 5, G: 2, p: 3, q: 2 },
      draw: r => ({ a: r.int(0, 3), L: r.int(2, 6), F: r.int(2, 9), G: r.int(1, 9), p: r.int(2, 5), q: r.int(2, 5) }),
      work: v => ({ b: v.a + v.L, x: v.p * v.F - v.q * v.G + v.L }),
      explanation: S`Split the integral. The integral of 1 is the length of the interval, so the value is $@p \cdot @F - @q \cdot @G + @L = @x$.`,
      check: v => v.x === v.p * v.F - v.q * v.G + (v.b - v.a),
      slips: [
        [v => v.p * v.F - v.q * v.G + 1, 'The integral of the constant 1 is the length of the interval.'],
        [v => v.p * v.F - v.q * v.G, S`The term $+1$ also has an integral over the interval.`]
      ]
    },
    {
      question: S`$\int \frac{@a}{x^2}\,dx =$? (include + C)`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 25) }),
      accept: v => [`-${v.a}/x+C`, `-${v.a}x^(-1)+C`],
      explanation: S`Write the integrand as $@ax^{-2}$. The power rule gives $-\frac{@a}{x} + C$.`,
      check: v => Math.abs((-v.a / (2 + 1e-5) + v.a / (2 - 1e-5)) / 2e-5 - v.a / 4) < 1e-6,
      slips: [
        [v => `${v.a}/x+C`, 'Check the sign. You divide by the new exponent, which is negative.'],
        [v => `${v.a}ln(x^2)+C`, S`A logarithm belongs to $\frac{1}{x}$. Here use the power rule with a negative exponent.`]
      ]
    },
    {
      question: S`$\int_0^{@a} x\sqrt{@s - x^2}\,dx =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 12) }),
      work: (v, w) => ({ s: v.a * v.a, c: v.a ** 3, f: w.frac(v.a ** 3, 3), x: v.a ** 3 / 3 }),
      accept: (v, w) => [w.slash(v.a ** 3, 3)],
      explanation: S`Let $u = @s - x^2$, so $x\,dx = -\frac{1}{2}\,du$. The limits become @s and 0, and the integral is $\frac{1}{2}\int_0^{@s} u^{1/2}\,du$. Its value is $\frac{1}{3} \cdot @c = @f$.`,
      slips: [
        [(v, w) => w.slash(2 * v.c, 3), S`The substitution brings a factor of one half, because $du = -2x\,dx$.`],
        [(v, w) => w.slash(-v.c, 3), S`Write the new limits in the same order as the old ones. Swapping them then removes the minus sign of $du$.`]
      ]
    },
    {
      question: S`A function has $F'(x) = 2x + @a$ and $F(0) = @b$. What is $F(@c)$?`,
      first: { a: 3, b: 4, c: 5 },
      draw: r => ({ a: r.int(1, 9), b: r.int(1, 20), c: r.int(2, 9) }),
      work: (v, w) => ({ l: w.lead(v.a), q: v.c * v.c, p: v.a * v.c, x: v.c * v.c + v.a * v.c + v.b }),
      explanation: S`$F(x) = x^2 + @lx + C$, and $F(0) = @b$ gives $C = @b$. So $F(@c) = @q + @p + @b = @x$.`,
      slips: [
        [v => v.q + v.p, S`The value $F(0)$ fixes the constant. Add it.`],
        [v => 2 * v.c + v.a, S`That is $F'(@c)$. Find an antiderivative first.`]
      ]
    },
    {
      question: S`$\int_1^{@b} \frac{x + @a}{\sqrt{x}}\,dx =$?`,
      first: { k: 2, a: 3 },
      draw: r => ({ k: r.int(2, 6), a: r.int(1, 9) }),
      work: (v, w) => ({ b: v.k * v.k, c: v.k ** 3, t: 2 * v.a, l: w.lead(v.a), f: w.frac(2 * (v.k ** 3 - 1) + 6 * v.a * (v.k - 1), 3), x: (2 * (v.k ** 3 - 1) + 6 * v.a * (v.k - 1)) / 3 }),
      accept: (v, w) => [w.slash(2 * (v.c - 1) + 6 * v.a * (v.k - 1), 3)],
      explanation: S`The integrand is $x^{1/2} + @lx^{-1/2}$. An antiderivative is $\frac{2}{3}x^{3/2} + @tx^{1/2}$. The value is $\left(\frac{2}{3} \cdot @c + @t \cdot @k\right) - \left(\frac{2}{3} + @t\right) = @f$.`,
      slips: [
        [(v, w) => w.slash(2 * v.c + 6 * v.a * v.k, 3), 'That is the value at the upper limit. Subtract the value at the lower limit, which is not zero.'],
        [(v, w) => w.slash(4 * (v.c - 1) + 3 * v.a * (v.k - 1), 6), S`The antiderivative of $x^{-1/2}$ is $2x^{1/2}$. Check that factor.`]
      ]
    },
    {
      question: S`Water flows into a tank at a rate of $@a + @bt$ liters per minute, where $t$ is the time in minutes. How many liters flow in during the first @T minutes?`,
      first: { a: 5, h: 2, T: 6 },
      draw: r => ({ a: r.int(2, 20), h: r.int(1, 4), T: r.int(2, 10) }),
      work: v => ({ b: 2 * v.h, q: v.T * v.T, x: v.a * v.T + v.h * v.T * v.T }),
      explanation: S`$\int_0^{@T} (@a + @bt)\,dt = @a \cdot @T + @h \cdot @q = @x$ liters.`,
      slips: [
        [v => (v.a + v.b * v.T) * v.T, 'That uses the final rate for the whole time. The rate grows, so integrate it.'],
        [v => v.a + v.b * v.T, 'That is the rate at the end, in liters per minute. Integrate the rate to get an amount.']
      ]
    },
    {
      question: S`For which positive number $k$ is $\int_0^k (2x + @a)\,dx = @N$?`,
      first: { a: 3, k: 4 },
      draw: r => ({ a: r.int(1, 12), k: r.int(2, 12) }),
      work: (v, w) => ({ N: v.k * (v.k + v.a), l: w.lead(v.a), s: v.k + v.a, x: v.k }),
      explanation: S`The integral is $k^2 + @lk$. The equation $k^2 + @lk = @N$ has the roots $k = @k$ and $k = -@s$, so the positive one is @x.`,
      check: v => v.x * v.x + v.a * v.x === v.N,
      slips: [
        [v => -v.s, 'That is the other root of the equation. The question asks for the positive one.'],
        [v => (v.N - v.a) / 2, S`That solves $2k + @a = @N$. Integrate first, then solve.`]
      ]
    },
    {
      question: S`$\int_0^{\pi/@a} \sin(@ax)\,dx =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 15) }),
      work: (v, w) => ({ f: w.frac(2, v.a), x: 2 / v.a }),
      accept: (v, w) => [w.slash(2, v.a)],
      explanation: S`An antiderivative is $-\frac{1}{@a}\cos(@ax)$. At the upper limit the cosine is $-1$, and at the lower limit it is 1, so the value is $\frac{1}{@a} \cdot 2 = @f$.`,
      slips: [
        [v => 2, 'The inner factor matters. The antiderivative has to divide by it.'],
        [v => 0, S`$\cos \pi = -1$, so the values at the two limits do not cancel.`]
      ]
    },
    {
      question: S`A battery charger delivers current $I(t) = @ae^{-t/@k}$ amperes, $t$ in hours. How much charge, in ampere-hours to 2 decimals, flows in the first $@T$ hours?`,
      first: { a: 2, k: 3, m: 2 },
      draw: r => ({ a: r.int(2, 9), k: r.int(2, 8), m: r.int(1, 3) }),
      work: (v, w) => ({ T: v.k * v.m, c: v.a * v.k, x: w.round(v.a * v.k * (1 - Math.exp(-v.m)), 2) }),
      explanation: S`$\left[-@ce^{-t/@k}\right]_0^{@T} = @c(1 - e^{-@m}) \approx @x$.`,
      check: v => Math.abs(v.x - v.a * v.k * (1 - Math.exp(-v.T / v.k))) <= 0.0051,
      slips: [
        [(v, w) => w.round(v.a * (1 - Math.exp(-v.m)), 2), S`Integrating $e^{-t/@k}$ brings the factor $-@k$. You left it out.`],
        [(v, w) => w.round(v.c * Math.exp(-v.m), 2), S`That is the charge that would flow after the first @T hours. The lower limit also counts, because $e^0 = 1$.`]
      ]
    }
  ];

  numbers['calculus-2::integration-techniques'] = [
    {
      question: S`$\int e^{@ax}\,dx =$? (include + C)`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 15) }),
      accept: v => [`e^(${v.a}x)/${v.a} + C`, `(1/${v.a})e^(${v.a}x) + C`],
      explanation: S`Let $u = @ax$, so $du = @a\,dx$. The result is $\frac{1}{@a}e^{@ax} + C$.`,
      check: v => Math.abs((Math.exp(v.a * (0.2 + 1e-6)) - Math.exp(v.a * (0.2 - 1e-6))) / v.a / 2e-6 - Math.exp(v.a * 0.2)) < 1e-4,
      slips: [
        [v => `e^(${v.a}x)+C`, 'Differentiate your answer. The chain rule adds a factor that you have to divide out.'],
        [v => `${v.a}e^(${v.a}x)+C`, 'You multiplied by the inner derivative. Integration divides by it.']
      ]
    },
    {
      question: S`$\int \cos(@ax)\,dx =$? (include + C)`,
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 15) }),
      accept: v => [`sin(${v.a}x)/${v.a} + C`, `(1/${v.a})sin(${v.a}x) + C`],
      explanation: S`Let $u = @ax$, so $du = @a\,dx$. The result is $\frac{1}{@a}\sin(@ax) + C$.`,
      check: v => Math.abs((Math.sin(v.a * (0.2 + 1e-6)) - Math.sin(v.a * (0.2 - 1e-6))) / v.a / 2e-6 - Math.cos(v.a * 0.2)) < 1e-4,
      slips: [
        [v => `sin(${v.a}x)+C`, 'The chain rule adds a factor when you differentiate your answer. Divide it out.'],
        [v => `-sin(${v.a}x)/${v.a}+C`, 'Check the sign. The derivative of sine is positive cosine.']
      ]
    },
    {
      question: S`$\int \frac{2x}{x^2 + @a}\,dx =$? (include + C)`,
      first: { a: 1 },
      draw: r => ({ a: r.int(1, 20) }),
      accept: v => [`ln(x^2+${v.a}) + C`, `ln|x^2+${v.a}| + C`],
      explanation: S`Let $u = x^2 + @a$, so $du = 2x\,dx$. The result is $\ln(x^2 + @a) + C$.`,
      check: v => Math.abs((Math.log((1 + 1e-6) ** 2 + v.a) - Math.log((1 - 1e-6) ** 2 + v.a)) / 2e-6 - 2 / (1 + v.a)) < 1e-6,
      slips: [
        [v => `ln(x^2+${v.a})/2+C`, 'The numerator is exactly the derivative of the denominator, so no extra factor is needed.'],
        [v => `-1/(x^2+${v.a})+C`, S`The integral of $\frac{1}{u}$ is a logarithm. The power rule does not work for that exponent.`]
      ]
    },
    {
      question: S`$\int_0^@b @cx^@n\,dx =$?`,
      first: { b: 1, n: 3, k: 1 },
      draw: r => ({ b: r.int(2, 3), n: r.int(2, 4), k: r.int(1, 3) }),
      work: (v, w) => ({ m: v.n + 1, c: v.k * (v.n + 1), l: w.lead(v.k), x: v.k * v.b ** (v.n + 1) }),
      when: v => v.n + 1 !== v.b,
      explanation: S`$\left[@lx^{@m}\right]_0^@b = @x$, because the antiderivative is zero at 0.`,
      check: v => v.x === v.c / (v.n + 1) * v.b ** (v.n + 1),
      slips: [
        [v => v.c * v.b ** v.n, 'That is the integrand at the upper limit. Find an antiderivative first.'],
        [v => v.c * v.b ** (v.n + 1), 'You raised the exponent. Divide by the new exponent too.']
      ]
    },
    {
      question: S`$\int_0^{\pi/2} @a\sin^@n x\cos x\,dx =$?`,
      first: { a: 7, n: 3 },
      draw: r => ({ a: r.int(2, 12), n: r.int(2, 8) }),
      work: (v, w) => ({ m: v.n + 1, f: w.frac(v.a, v.n + 1), x: v.a / (v.n + 1) }),
      accept: (v, w) => [w.slash(v.a, v.m)],
      explanation: S`Let $u = \sin x$. The limits become 0 and 1, so the value is $@a \cdot \frac{1}{@m} = @f$.`,
      slips: [
        [v => v.a, 'The power rule divides by the new exponent.'],
        [(v, w) => w.slash(v.a, v.n), 'Divide by the new exponent, which is one more than the old one.']
      ]
    },
    {
      question: S`In $\int_0^@b 2x(x^2 + @a)^@n\,dx$ you substitute $u = x^2 + @a$. What is the new upper limit?`,
      first: { a: 3, b: 4, n: 5 },
      draw: r => ({ a: r.int(1, 15), b: r.int(2, 9), n: r.int(2, 7) }),
      work: v => ({ x: v.b * v.b + v.a }),
      explanation: S`The new limit is the value of $u$ at $x = @b$: $u = @b^2 + @a = @x$.`,
      slips: [
        [v => v.b, S`That is the upper limit for $x$. Turn it into a value of $u$.`],
        [v => v.a, S`That is the new lower limit. Put the upper value of $x$ into $u$.`]
      ]
    },
    {
      question: S`$\int_0^{@c} 2xe^{x^2}\,dx =$? Give the answer to 2 decimals.`,
      first: { c: 1.2 },
      draw: r => ({ c: r.pick([0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 2]) }),
      work: (v, w) => ({ q: w.round(v.c * v.c, 2), x: w.round(Math.exp(v.c * v.c) - 1, 2) }),
      explanation: S`Let $u = x^2$. The integral becomes $\int e^u\,du$ from 0 to @q, so it is $e^{@q} - 1 \approx @x$.`,
      check: v => Math.abs(v.x - (Math.exp(v.c * v.c) - 1)) <= 0.0051,
      slips: [
        [(v, w) => w.round(Math.exp(v.c * v.c), 2), S`At the lower limit the exponential equals 1. Subtract it.`],
        [(v, w) => w.round(Math.exp(v.c) - 1, 2), S`The upper limit for $u$ is the square of the upper limit for $x$.`]
      ]
    },
    {
      question: S`$\int_0^1 (x + @a)^2\,dx =$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(1, 12) }),
      work: (v, w) => ({ c: (v.a + 1) ** 3, d: v.a ** 3, f: w.frac((v.a + 1) ** 3 - v.a ** 3, 3), x: ((v.a + 1) ** 3 - v.a ** 3) / 3 }),
      accept: (v, w) => [w.slash(v.c - v.d, 3)],
      explanation: S`An antiderivative is $\frac{(x + @a)^3}{3}$. The value is $\frac{@c - @d}{3} = @f$.`,
      slips: [
        [(v, w) => w.slash(v.c, 3), 'Subtract the value at the lower limit. It is not zero here.'],
        [v => 2 * v.a + 1, 'You put the limits into the integrand. Find an antiderivative first.']
      ]
    },
    {
      question: S`$\int_0^{@a} \sqrt{@s - x^2}\,dx =$? Give the answer to 2 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 15) }),
      work: (v, w) => ({ s: v.a * v.a, x: w.round(Math.PI * v.a * v.a / 4, 2) }),
      explanation: S`The curve $y = \sqrt{@s - x^2}$ is a quarter circle of radius @a in this range. The area is $\frac{\pi \cdot @s}{4} \approx @x$.`,
      slips: [
        [(v, w) => w.round(Math.PI * v.s / 2, 2), 'That is half of a disk. From 0 to the radius the region is a quarter.'],
        [v => v.s, S`That is the area of a square with side @a. The region is a quarter of a disk.`]
      ]
    },
    {
      question: S`In $\frac{@lx @s}{(x - @a)(x - @b)} = \frac{A}{x - @a} + \frac{B}{x - @b}$, what is $A$?`,
      first: { a: 2, b: 5, A: 3, B: 2 },
      draw: r => ({ a: r.int(1, 7), b: r.int(1, 7), A: r.sign() * r.int(1, 6), B: r.sign() * r.int(1, 6) }),
      work: (v, w) => { const p = v.A + v.B, q = -(v.A * v.b + v.B * v.a), d = v.a - v.b; return { p, q, l: w.lead(p), s: w.plus(q), m: p * v.a + q, d: d < 0 ? `(${d})` : String(d), x: v.A }; },
      when: v => v.a !== v.b && v.p !== 0 && v.q !== 0 && v.A !== v.B,
      explanation: S`Multiply by the denominator: $@lx @s = A(x - @b) + B(x - @a)$. At $x = @a$ the second term is zero, so $@m = A \cdot @d$ and $A = @x$.`,
      check: v => Math.abs((v.p * 10 + v.q) / ((10 - v.a) * (10 - v.b)) - (v.x / (10 - v.a) + v.B / (10 - v.b))) < 1e-9,
      slips: [
        [v => v.B, S`That is $B$. For $A$, use the value of $x$ that removes the $B$ term.`],
        [v => -v.x, S`Check the sign of the difference that multiplies $A$.`]
      ]
    },
    {
      question: S`$\int_0^{\pi/@a} x\sin(@ax)\,dx =$? Give the answer to 4 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 12) }),
      work: (v, w) => ({ s: v.a * v.a, x: w.round(Math.PI / (v.a * v.a), 4) }),
      explanation: S`With $u = x$ and $dv = \sin(@ax)\,dx$, the integral is $\left[-\frac{x}{@a}\cos(@ax)\right]_0^{\pi/@a} + \frac{1}{@a}\int_0^{\pi/@a} \cos(@ax)\,dx$. The last integral is zero, so the value is $\frac{\pi}{@s} \approx @x$.`,
      check: v => Math.abs(v.x - Math.PI / (v.a * v.a)) <= 0.00005,
      slips: [
        [(v, w) => w.round(Math.PI / v.a, 4), S`The antiderivative of $\sin(@ax)$ has the factor $-\frac{1}{@a}$. Keep that fraction.`],
        [(v, w) => w.round(-Math.PI / v.s, 4), S`Check the signs. The antiderivative of sine has a minus, and $\cos \pi = -1$.`]
      ]
    },
    {
      question: S`$\int \frac{dx}{x^2 + @px + @q} =$? (include + C)`,
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(1, 6), b: r.int(2, 7) }),
      work: v => ({ p: 2 * v.a, q: v.a * v.a + v.b * v.b, s: v.b * v.b }),
      accept: v => [`arctan((x+${v.a})/${v.b})/${v.b}+C`, `(1/${v.b})arctan((x+${v.a})/${v.b})+C`],
      explanation: S`Complete the square: $x^2 + @px + @q = (x + @a)^2 + @s$. With $u = x + @a$, the result is $\frac{1}{@b}\arctan\frac{x + @a}{@b} + C$.`,
      check: v => { const F = x => Math.atan((x + v.a) / v.b) / v.b; return Math.abs((F(1 + 1e-6) - F(1 - 1e-6)) / 2e-6 - 1 / (1 + v.p + v.q)) < 1e-6; },
      slips: [
        [v => `arctan((x+${v.a})/${v.b})+C`, S`The formula for $\frac{1}{u^2 + k^2}$ has the factor $\frac{1}{k}$ in front.`],
        [v => `ln(x^2+${v.p}x+${v.q})+C`, 'A logarithm needs the derivative of the denominator on top. Complete the square.']
      ]
    },
    {
      question: S`$\int_1^{e^@a} \frac{\ln x}{x}\,dx =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(3, 9) }),
      work: (v, w) => ({ s: v.a * v.a, f: w.frac(v.a * v.a, 2), x: v.a * v.a / 2 }),
      accept: (v, w) => [...new Set([w.slash(v.s, 2), String(v.x)])],
      explanation: S`Let $u = \ln x$, so $du = \frac{dx}{x}$. The limits become 0 and @a, and $\int u\,du$ gives $\frac{@a^2}{2} = @f$.`,
      slips: [
        [v => v.s, 'The power rule divides by the new exponent.'],
        [v => v.a, S`That is the new upper limit for $u$. Now integrate $u$.`]
      ]
    },
    {
      question: S`$\int \sec^2(@ax)\,dx =$? (include + C)`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 8) }),
      accept: v => [`tan(${v.a}x)/${v.a}+C`, `(1/${v.a})tan(${v.a}x)+C`],
      explanation: S`The derivative of $\tan x$ is $\sec^2 x$. With $u = @ax$ the result is $\frac{1}{@a}\tan(@ax) + C$.`,
      check: v => Math.abs((Math.tan(v.a * (0.1 + 1e-7)) - Math.tan(v.a * (0.1 - 1e-7))) / v.a / 2e-7 - 1 / Math.cos(v.a * 0.1) ** 2) < 1e-4,
      slips: [
        [v => `tan(${v.a}x)+C`, 'The chain rule adds a factor when you differentiate your answer. Divide it out.'],
        [v => `${v.a}tan(${v.a}x)+C`, 'You multiplied by the inner derivative. Integration divides by it.']
      ]
    },
    {
      question: S`$\int_0^{@a} \frac{dx}{@s + x^2} =$? Give the answer to 4 decimals.`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 12) }),
      work: (v, w) => ({ s: v.a * v.a, t: 4 * v.a, x: w.round(Math.PI / (4 * v.a), 4) }),
      explanation: S`An antiderivative is $\frac{1}{@a}\arctan\frac{x}{@a}$. At the upper limit $\arctan 1 = \frac{\pi}{4}$, so the value is $\frac{\pi}{@t} \approx @x$.`,
      check: v => Math.abs(v.x - Math.atan(1) / v.a) <= 0.00005,
      slips: [
        [(v, w) => w.round(Math.PI / 4, 4), S`The antiderivative has the factor $\frac{1}{@a}$ in front.`],
        [(v, w) => w.round(Math.PI / (4 * v.s), 4), S`The factor in front uses the square root of @s, not @s itself.`]
      ]
    },
    {
      question: S`$\int_{@b}^{@c} \frac{dx}{x^2 - @s} =$? Give the answer to 4 decimals.`,
      first: { a: 2, g: 1, h: 3 },
      draw: r => ({ a: r.int(1, 5), g: r.int(1, 4), h: r.int(1, 5) }),
      work: (v, w) => { const b = v.a + v.g, c = b + v.h; return { b, c, s: v.a * v.a, t: 2 * v.a, m: c - v.a, n: c + v.a, o: b - v.a, p: b + v.a, x: w.round(Math.log(((c - v.a) * (b + v.a)) / ((c + v.a) * (b - v.a))) / (2 * v.a), 4) }; },
      explanation: S`Partial fractions give the antiderivative $\frac{1}{@t}\ln\frac{x - @a}{x + @a}$. The value is $\frac{1}{@t}\left(\ln\frac{@m}{@n} - \ln\frac{@o}{@p}\right) \approx @x$.`,
      check: v => { let s = 0; const n = 2000, h = (v.c - v.b) / n; for (let i = 0; i < n; i++) { const t = v.b + (i + 0.5) * h; s += h / (t * t - v.s); } return Math.abs(s - v.x) < 1e-4; },
      slips: [
        [(v, w) => w.round(Math.log((v.m * v.p) / (v.n * v.o)), 4), S`The partial fractions have the factor $\frac{1}{@t}$. Keep it.`],
        [(v, w) => w.round(Math.log(v.m / v.n) / v.t, 4), 'You used only the upper limit. Subtract the value at the lower limit.']
      ]
    },
    {
      question: S`$\int_0^{\pi/2} \sin^{@m} x\cos^3 x\,dx =$?`,
      first: { m: 2 },
      draw: r => ({ m: r.int(2, 12) }),
      work: (v, w) => ({ n: v.m + 2, p: v.m + 1, q: v.m + 3, f: w.frac(2, (v.m + 1) * (v.m + 3)), x: 2 / ((v.m + 1) * (v.m + 3)) }),
      accept: (v, w) => [w.slash(2, v.p * v.q)],
      explanation: S`Write $\cos^2 x = 1 - \sin^2 x$ and let $u = \sin x$. The integrand becomes $u^{@m} - u^{@n}$ on the interval from 0 to 1. Its value is $\frac{1}{@p} - \frac{1}{@q} = @f$.`,
      slips: [
        [(v, w) => w.slash(1, v.p), S`Two factors of cosine are left over. Write them as $1 - \sin^2 x$.`],
        [(v, w) => w.slash(v.p + v.q, v.p * v.q), S`The identity has a minus sign: $\cos^2 x = 1 - \sin^2 x$.`]
      ]
    },
    {
      question: S`$\int_0^1 \frac{dx}{x + @a} =$? Give the answer to 4 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ b: v.a + 1, x: w.round(Math.log((v.a + 1) / v.a), 4) }),
      explanation: S`An antiderivative is $\ln(x + @a)$, so the value is $\ln @b - \ln @a \approx @x$.`,
      check: v => Math.abs(v.x - Math.log(v.b / v.a)) <= 0.00005,
      slips: [
        [(v, w) => w.round(Math.log(v.b), 4), 'Subtract the value at the lower limit. It is not zero.'],
        [(v, w) => w.round(1 / v.b - 1 / v.a, 4), 'That is the change of the integrand. Find its antiderivative first.']
      ]
    },
    {
      question: S`$\int_0^1 xe^{@ax}\,dx =$? Give the answer to 3 decimals.`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 7) }),
      work: (v, w) => ({ s: v.a * v.a, x: w.round(((v.a - 1) * Math.exp(v.a) + 1) / (v.a * v.a), 3) }),
      explanation: S`Parts gives the antiderivative $\frac{x}{@a}e^{@ax} - \frac{1}{@s}e^{@ax}$. The value is $\frac{(@a - 1)e^{@a} + 1}{@s} \approx @x$.`,
      check: v => { let s = 0; for (let i = 0; i < 4000; i++) { const t = (i + 0.5) / 4000; s += t * Math.exp(v.a * t) / 4000; } return Math.abs(s - v.x) < 0.001; },
      slips: [
        [(v, w) => w.round(Math.exp(v.a) / v.a, 3), S`That is only the product $uv$. Subtract the integral of $v\,du$.`],
        [(v, w) => w.round((v.a - 1) * Math.exp(v.a) / v.s, 3), 'At the lower limit the exponential equals 1, so that end gives a term too.']
      ]
    },
    {
      question: S`$\int_0^{\pi} @a\sin^2 x\,dx =$? Give the answer to 2 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ x: w.round(v.a * Math.PI / 2, 2) }),
      explanation: S`Use $\sin^2 x = \frac{1 - \cos 2x}{2}$. The cosine term integrates to zero here, so the value is $\frac{@a \cdot \pi}{2} \approx @x$.`,
      check: v => Math.abs(v.x - v.a * Math.PI / 2) <= 0.0051,
      slips: [
        [(v, w) => w.round(v.a * Math.PI, 2), 'The identity has a factor of one half. Keep it.'],
        [v => 0, S`The squared sine is never negative, so the area under it is more than zero.`]
      ]
    },
    {
      question: S`$\int_0^{@c} \frac{x + @a}{x + @b}\,dx =$? Give the answer to 3 decimals.`,
      first: { a: 5, b: 2, c: 4 },
      draw: r => ({ a: r.int(1, 9), b: r.int(2, 7), c: r.int(2, 9) }),
      work: (v, w) => { const d = v.a - v.b; return { s: d > 0 ? '+' : '-', e: Math.abs(d), l: w.lead(Math.abs(d)), n: v.c + v.b, x: w.round(v.c + d * Math.log((v.c + v.b) / v.b), 3) }; },
      when: v => v.a !== v.b,
      explanation: S`Divide: $\frac{x + @a}{x + @b} = 1 @s \frac{@e}{x + @b}$. Integrating gives $@c @s @l\ln\frac{@n}{@b} \approx @x$.`,
      check: v => { let s = 0; const n = 2000, h = v.c / n; for (let i = 0; i < n; i++) { const t = (i + 0.5) * h; s += h * (t + v.a) / (t + v.b); } return Math.abs(s - v.x) < 0.001; },
      slips: [
        [v => v.c, 'You integrated only the constant from the division. Integrate the remainder term too.'],
        [(v, w) => w.round(v.c + v.a * Math.log(v.n / v.b), 3), S`The division leaves $@a - @b$ on top of the remainder. Subtract the two constants.`]
      ]
    },
    {
      question: S`$\int_0^{@b} \frac{2x}{x^2 + @a}\,dx =$? Give the answer to 3 decimals.`,
      first: { a: 5, b: 3 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 7) }),
      work: (v, w) => ({ m: v.b * v.b + v.a, x: w.round(Math.log((v.b * v.b + v.a) / v.a), 3) }),
      explanation: S`An antiderivative is $\ln(x^2 + @a)$, so the value is $\ln @m - \ln @a \approx @x$.`,
      check: v => Math.abs(v.x - Math.log(v.m / v.a)) <= 0.0006,
      slips: [
        [(v, w) => w.round(Math.log(v.m), 3), 'Subtract the value at the lower limit. It is not zero.'],
        [(v, w) => w.round(Math.log((v.b + v.a) / v.a), 3), 'Square the upper limit before you add the constant.']
      ]
    },
    {
      question: S`$\int_0^{@s} \frac{dx}{1 + \sqrt{x}} =$? Give the answer to 3 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 14) }),
      work: (v, w) => ({ s: v.a * v.a, m: v.a + 1, x: w.round(2 * (v.a - Math.log(v.a + 1)), 3) }),
      explanation: S`Let $u = \sqrt{x}$, so $dx = 2u\,du$. The integral is $\int_0^{@a} \frac{2u}{1 + u}\,du$, and its value is $2(@a - \ln @m) \approx @x$.`,
      check: v => Math.abs(v.x - 2 * (v.a - Math.log(v.a + 1))) <= 0.0006,
      slips: [
        [(v, w) => w.round(v.a - Math.log(v.m), 3), S`The factor 2 from $dx = 2u\,du$ multiplies the whole result.`],
        [v => 2 * v.a, S`The quotient $\frac{u}{1 + u}$ has a remainder after division. Integrate that term too.`]
      ]
    },
    {
      question: S`$\int (x + @a)^@n\,dx =$? (include + C)`,
      first: { a: 4, n: 5 },
      draw: r => ({ a: r.int(1, 12), n: r.int(2, 8) }),
      work: v => ({ m: v.n + 1 }),
      accept: v => [`(x+${v.a})^${v.m}/${v.m}+C`, `(1/${v.m})(x+${v.a})^${v.m}+C`],
      explanation: S`Let $u = x + @a$, so $du = dx$. The result is $\frac{(x + @a)^{@m}}{@m} + C$.`,
      check: v => Math.abs((Math.pow(0.5 + 1e-6 + v.a, v.m) - Math.pow(0.5 - 1e-6 + v.a, v.m)) / v.m / 2e-6 / Math.pow(0.5 + v.a, v.n) - 1) < 1e-5,
      slips: [
        [v => `(x+${v.a})^${v.m}+C`, 'You raised the exponent. Divide by the new exponent too.'],
        [v => `${v.n}(x+${v.a})^${v.n - 1}+C`, 'That is the derivative. Integration raises the exponent.']
      ]
    },
    {
      question: S`$\int_0^{@b} x\sqrt{x^2 + @s}\,dx =$?`,
      first: { k: 0 },
      draw: r => ({ k: r.int(0, 9) }),
      work: (v, w) => { const [a, b, c] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17]][v.k]; return { a, b, c, s: a * a, t: c * c, m: c ** 3, d: a ** 3, f: w.frac(c ** 3 - a ** 3, 3), x: (c ** 3 - a ** 3) / 3 }; },
      accept: (v, w) => [w.slash(v.m - v.d, 3)],
      explanation: S`Let $u = x^2 + @s$. The limits become @s and @t, and the integral is $\frac{1}{2}\int_{@s}^{@t} u^{1/2}\,du$. Its value is $\frac{@m - @d}{3} = @f$.`,
      slips: [
        [(v, w) => w.slash(v.m, 3), 'The lower limit does not give zero here. Subtract its value.'],
        [(v, w) => w.slash(2 * (v.m - v.d), 3), S`Since $du = 2x\,dx$, a factor of one half comes with the substitution.`]
      ]
    },
    {
      question: S`$\int_0^{\pi/@t} @b\cos(@ax)\,dx =$?`,
      first: { a: 3, b: 6 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 15) }),
      work: (v, w) => ({ t: 2 * v.a, f: w.frac(v.b, v.a), x: v.b / v.a }),
      accept: (v, w) => [w.slash(v.b, v.a)],
      explanation: S`An antiderivative is $\frac{@b}{@a}\sin(@ax)$. At the upper limit the sine is 1, and at 0 it is zero, so the value is $@b \cdot \frac{1}{@a} = @f$.`,
      slips: [
        [v => v.b, 'Divide by the inner factor when you integrate.'],
        [v => v.a * v.b, 'The inner factor divides the result. You multiplied by it.']
      ]
    },
    {
      question: S`$\int_1^{e} x^@n\ln x\,dx =$? Give the answer to 2 decimals.`,
      first: { n: 2 },
      draw: r => ({ n: r.int(2, 7) }),
      work: (v, w) => ({ m: v.n + 1, s: (v.n + 1) ** 2, x: w.round((v.n * Math.exp(v.n + 1) + 1) / (v.n + 1) ** 2, 2) }),
      explanation: S`With $u = \ln x$ and $dv = x^@n\,dx$, the value is $\frac{e^{@m}}{@m} - \frac{e^{@m} - 1}{@s} \approx @x$.`,
      check: v => { let s = 0; const n = 4000, h = (Math.E - 1) / n; for (let i = 0; i < n; i++) { const t = 1 + (i + 0.5) * h; s += h * t ** v.n * Math.log(t); } return Math.abs(s - v.x) < 0.006; },
      slips: [
        [(v, w) => w.round(Math.exp(v.m) / v.m, 2), S`That is only the product $uv$. Subtract the integral of $v\,du$.`],
        [(v, w) => w.round(1 / v.m, 2), S`The integral of $v\,du$ is an integral of a power, so it divides by the exponent once more.`]
      ]
    },
    {
      question: S`$\int_0^{\ln @a} @be^x\,dx =$?`,
      first: { a: 5, b: 3 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 9) }),
      work: v => ({ x: v.b * (v.a - 1) }),
      explanation: S`An antiderivative is $@be^x$. At the limits it gives $@b \cdot @a - @b = @x$.`,
      slips: [
        [v => v.a * v.b, S`At $x = 0$ the exponential is 1, so the lower limit is not zero.`],
        [v => v.a - 1, 'The constant factor stays in front of the integral.']
      ]
    },
    {
      question: S`$\int_0^{\pi/4} @a\tan x\sec^2 x\,dx =$?`,
      first: { a: 5 },
      draw: r => ({ a: r.int(3, 25) }),
      work: (v, w) => ({ f: w.frac(v.a, 2), x: v.a / 2 }),
      accept: (v, w) => [...new Set([w.slash(v.a, 2), String(v.x)])],
      explanation: S`Let $u = \tan x$, which goes from 0 to 1. The integral of $@au$ is $\frac{@a}{2}u^2$, so the value is $@a \cdot \frac{1}{2} = @f$.`,
      slips: [
        [v => v.a, 'The power rule divides by the new exponent.'],
        [(v, w) => w.round(v.a * Math.PI ** 2 / 32, 2), S`Change the limits with the substitution. Put each limit for $x$ into $\tan x$.`]
      ]
    },
    {
      question: S`$\int_0^1 \frac{2x + @a}{x^2 + @lx + @b}\,dx =$? Give the answer to 4 decimals.`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(1, 9), b: r.int(2, 9) }),
      work: (v, w) => ({ l: w.lead(v.a), m: 1 + v.a + v.b, x: w.round(Math.log((1 + v.a + v.b) / v.b), 4) }),
      explanation: S`The numerator is the derivative of the denominator, so an antiderivative is $\ln(x^2 + @lx + @b)$. The value is $\ln @m - \ln @b \approx @x$.`,
      check: v => Math.abs(v.x - Math.log(v.m / v.b)) <= 0.00005,
      slips: [
        [(v, w) => w.round(Math.log(v.m), 4), 'Subtract the value at the lower limit. It is not zero.'],
        [(v, w) => w.round(v.m / v.b, 4), 'That is the quotient of the two values of the denominator. Take its logarithm.']
      ]
    },
    {
      question: S`In $\frac{@px @s}{(x - @a)^2} = \frac{A}{x - @a} + \frac{B}{(x - @a)^2}$, what is $B$?`,
      first: { p: 3, a: 2, x: 5 },
      draw: r => ({ p: r.int(2, 7), a: r.int(1, 6), x: r.sign() * r.int(1, 12) }),
      work: (v, w) => { const q = v.x - v.p * v.a; return { q, s: w.plus(q) }; },
      when: v => v.q !== 0 && v.x !== v.p,
      explanation: S`Multiply by $(x - @a)^2$: $@px @s = A(x - @a) + B$. At $x = @a$ the first term is zero, so $B = @p \cdot @a @s = @x$.`,
      check: v => Math.abs((v.p * 10 + v.q) - (v.p * (10 - v.a) + v.x)) < 1e-9,
      slips: [
        [v => v.p, S`That is $A$. For $B$, put $x = @a$ into the numerator.`],
        [v => v.q, S`The term $A(x - @a)$ also holds a constant. Use the value of $x$ that removes it.`]
      ]
    },
    {
      question: S`$\int_0^1 \frac{x}{(x^2 + @a)^2}\,dx =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 12) }),
      work: (v, w) => ({ b: v.a + 1, f: w.frac(1, 2 * v.a * (v.a + 1)), x: 1 / (2 * v.a * (v.a + 1)) }),
      accept: (v, w) => [w.slash(1, 2 * v.a * v.b)],
      explanation: S`Let $u = x^2 + @a$, which goes from @a to @b. The integral is $\frac{1}{2}\int_{@a}^{@b} u^{-2}\,du$. Its value is $\frac{1}{2}\left(\frac{1}{@a} - \frac{1}{@b}\right) = @f$.`,
      slips: [
        [(v, w) => w.slash(1, v.a * v.b), S`Since $du = 2x\,dx$, a factor of one half belongs in front.`],
        [(v, w) => w.slash(v.a + v.b, 2 * v.a * v.b), S`You added the values at the two limits. Subtract the value of $-\frac{1}{u}$ at the lower limit from its value at the upper limit.`]
      ]
    },
    {
      question: S`$\int_0^{\ln @a} \frac{e^x}{(1 + e^x)^2}\,dx =$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 15) }),
      work: (v, w) => ({ m: v.a + 1, f: w.frac(v.a - 1, 2 * (v.a + 1)), x: (v.a - 1) / (2 * (v.a + 1)) }),
      accept: (v, w) => [w.slash(v.a - 1, 2 * v.m)],
      explanation: S`Let $u = 1 + e^x$, which goes from 2 to @m. The integral of $u^{-2}$ is $-\frac{1}{u}$, so the value is $\frac{1}{2} - \frac{1}{@m} = @f$.`,
      slips: [
        [(v, w) => w.slash(-1, v.m), S`Subtract the value at the lower limit too. There $u = 2$.`],
        [(v, w) => w.slash(v.a, v.m), S`At $x = 0$ the value of $u$ is 2, because $e^0 = 1$.`]
      ]
    },
    {
      question: S`Evaluate $\int_0^@b @le^{\sqrt{x}}\,dx$ to 2 decimals. Substitute first, then integrate by parts.`,
      first: { a: 1, k: 2 },
      draw: r => ({ a: r.int(1, 6), k: r.int(2, 3) }),
      work: (v, w) => ({ l: w.lead(v.a), b: v.k * v.k, d: 2 * v.a, m: v.k - 1, x: w.round(2 * v.a * (Math.exp(v.k) * (v.k - 1) + 1), 2) }),
      hint: S`<p>Let $u = \sqrt{x}$, so $dx = 2u\,du$.</p>`,
      explanation: S`The integral becomes $\int_0^@k @due^u\,du$. Parts gives $@de^u(u - 1)$, and between 0 and @k this is $@d(@m \cdot e^@k + 1) \approx @x$.`,
      check: v => { let s = 0; const n = 4000, h = v.k / n; for (let i = 0; i < n; i++) { const u = (i + 0.5) * h; s += h * v.d * u * Math.exp(u); } return Math.abs(s - v.x) < 0.01; },
      slips: [
        [(v, w) => w.round(v.a * (Math.exp(v.k) - 1), 2), S`The substitution changes $dx$ as well. Use $dx = 2u\,du$.`],
        [(v, w) => w.round(v.d * v.k * Math.exp(v.k), 2), 'That is only the first term of integration by parts. Subtract the remaining integral.']
      ]
    }
  ];

  numbers['calculus-2::numerical-integration'] = [
    {
      question: S`Find $L_4$ for $\int_0^@b @lx^2\,dx$.`,
      first: { b: 2, c: 1 },
      draw: r => ({ b: r.pick([2, 6, 8]), c: r.int(1, 6) }),
      work: (v, w) => { const h = v.b / 4, k = v.c * h * h; return { l: w.lead(v.c), h, p: k, q: 4 * k, r: 9 * k, x: 14 * v.c * h ** 3 }; },
      explanation: S`Each piece has width @h. The heights at the left ends are 0, @p, @q, and @r, so the sum is $@h(0 + @p + @q + @r) = @x$.`,
      slips: [
        [v => 30 * v.c * v.h ** 3, 'You used the right ends. The left sum starts at the first point and stops one piece early.'],
        [v => v.p + v.q + v.r, 'Multiply the sum of the heights by the width of one piece.']
      ]
    },
    {
      question: S`Find $R_4$ for $\int_0^@b @lx^2\,dx$.`,
      first: { b: 2, c: 1 },
      draw: r => ({ b: r.pick([2, 6, 8]), c: r.int(1, 6) }),
      work: (v, w) => { const h = v.b / 4, k = v.c * h * h; return { l: w.lead(v.c), h, p: k, q: 4 * k, r: 9 * k, t: 16 * k, x: 30 * v.c * h ** 3 }; },
      explanation: S`Each piece has width @h. The heights at the right ends are @p, @q, @r, and @t, so the sum is $@h(@p + @q + @r + @t) = @x$.`,
      slips: [
        [v => 14 * v.c * v.h ** 3, 'You used the left ends. The right sum starts one piece in and includes the last point.'],
        [v => v.p + v.q + v.r + v.t, 'Multiply the sum of the heights by the width of one piece.']
      ]
    },
    {
      question: S`Find $M_4$ for $\int_0^@b @lx^2\,dx$.`,
      first: { b: 2, c: 1 },
      draw: r => ({ b: r.pick([2, 6, 8]), c: r.int(1, 6) }),
      work: (v, w) => { const h = v.b / 4, k = v.c * h * h / 4; return { l: w.lead(v.c), h, i: h / 2, j: 3 * h / 2, m: 5 * h / 2, n: 7 * h / 2, p: k, q: 9 * k, r: 25 * k, t: 49 * k, x: 21 * v.c * h ** 3 }; },
      explanation: S`Each piece has width @h, and the midpoints are @i, @j, @m, and @n. The heights there are @p, @q, @r, and @t, so the sum is $@h(@p + @q + @r + @t) = @x$.`,
      slips: [
        [v => 22 * v.c * v.h ** 3, 'That averages the two ends of each piece. The midpoint rule takes the height at the middle.'],
        [v => v.p + v.q + v.r + v.t, 'Multiply the sum of the heights by the width of one piece.']
      ]
    },
    {
      question: S`A meter reads a power of $@a, @b, @c, @d$ kW at times $0, @p, @q, @r$ hours. The times are not evenly spaced. Join the readings with straight lines and enter the energy used, in kWh.`,
      first: { a: 2, b: 4, c: 5, d: 3, i: 1, j: 2, k: 3 },
      draw: r => ({ a: r.int(1, 9), b: r.int(1, 9), c: r.int(1, 9), d: r.int(1, 9), i: r.int(1, 3), j: r.int(1, 3), k: r.int(1, 4) }),
      work: v => { const u = v.i * (v.a + v.b) / 2, m = v.j * (v.b + v.c) / 2, t = v.k * (v.c + v.d) / 2; return { p: v.i, q: v.i + v.j, r: v.i + v.j + v.k, u, m, t, x: u + m + t }; },
      when: v => !(v.i === v.j && v.j === v.k) && Math.abs(v.r / 3 * (v.a / 2 + v.b + v.c + v.d / 2) - v.x) > 0.3 && v.i * v.a + v.j * v.b + v.k * v.c !== v.x && Math.abs(v.r / 3 * (v.a / 2 + v.b + v.c + v.d / 2) - (v.i * v.a + v.j * v.b + v.k * v.c)) > 0.3,
      explanation: S`Each gap is one trapezoid, its width times the mean of its two readings: $@i \cdot \frac{@a + @b}{2} + @j \cdot \frac{@b + @c}{2} + @k \cdot \frac{@c + @d}{2} = @x$ kWh. The formula for $T_n$ needs equal spacing.`,
      check: v => Math.abs(v.x - (v.p * (v.a + v.b) + (v.q - v.p) * (v.b + v.c) + (v.r - v.q) * (v.c + v.d)) / 2) < 1e-9,
      slips: [
        [(v, w) => w.round(v.r / 3 * (v.a / 2 + v.b + v.c + v.d / 2), 3), 'The gaps differ, so one common width does not fit. Treat each gap as its own trapezoid.'],
        [v => v.i * v.a + v.j * v.b + v.k * v.c, 'That holds each reading until the next one. Join neighboring readings with straight lines.']
      ]
    },
    {
      question: S`Given $M_@n = @m$ and $T_@n = @t$, find $S_{@k}$.`,
      first: { n: 5, s: 106, d: -2 },
      draw: r => ({ n: r.int(2, 9), s: r.int(30, 250), d: r.sign() * r.int(1, 6) }),
      work: (v, w) => ({ k: 2 * v.n, x: w.round(v.s / 10, 1), m: w.round((v.s + v.d) / 10, 1), t: w.round((v.s - 2 * v.d) / 10, 1) }),
      explanation: S`$S_{@k} = \frac{2 \cdot @m + @t}{3} = @x$.`,
      slips: [
        [(v, w) => w.round((v.m + v.t) / 2, 3), 'The two estimates do not count equally. The midpoint estimate has the larger weight.'],
        [(v, w) => w.round((v.m + 2 * v.t) / 3, 3), 'You doubled the trapezoid estimate. The weight 2 belongs to the midpoint estimate.']
      ]
    },
    {
      question: S`Find $T_2$ for $\int_0^{@b} e^{x^2}\,dx$, to 4 decimal places.`,
      first: { b: 1.2 },
      draw: r => ({ b: r.pick([0.4, 0.6, 0.8, 1.2, 1.4, 1.6, 1.8, 2]) }),
      work: (v, w) => ({ h: w.round(v.b / 4, 2), c: w.round(v.b / 2, 2), p: w.round(v.b * v.b / 4, 2), q: w.round(v.b * v.b, 2), u: v.b === 2 ? 'e' : `e^{${w.round(v.b * v.b / 4, 2)}}`, x: w.round(v.b / 4 * (1 + 2 * Math.exp(v.b * v.b / 4) + Math.exp(v.b * v.b)), 4) }),
      explanation: S`The points are 0, @c, and @b. The estimate is $@h(1 + 2@u + e^{@q}) \approx @x$.`,
      check: v => Math.abs(v.x - v.b / 4 * (1 + 2 * Math.exp(v.b * v.b / 4) + Math.exp(v.b * v.b))) <= 0.00006,
      slips: [
        [(v, w) => w.round(v.b / 2 * (1 + 2 * Math.exp(v.b * v.b / 4) + Math.exp(v.b * v.b)), 4), 'The factor in front is half of the width of one piece, and you used the whole width.'],
        [(v, w) => w.round(v.b / 2 * (Math.exp(v.b * v.b / 16) + Math.exp(9 * v.b * v.b / 16)), 4), 'Those are the midpoints. The trapezoid rule uses the ends of each piece.']
      ]
    },
    {
      question: S`A trapezoid estimate with $n = @n$ has error about $@e$. Predict the error with $n = @m$, to 5 decimal places.`,
      first: { n: 10, j: 12, k: 3 },
      draw: r => ({ n: r.int(4, 20), j: r.int(5, 80), k: r.int(2, 5) }),
      work: (v, w) => ({ e: w.round(v.j / 1000, 3), m: v.n * v.k, s: v.k * v.k, x: w.round(v.j / 1000 / (v.k * v.k), 5) }),
      hint: S`<p>The order is 2.</p>`,
      explanation: S`The value of $n$ grows by the factor @k, and the error falls like $1/n^2$. So the new error is $\frac{@e}{@s} \approx @x$.`,
      slips: [
        [(v, w) => w.round(v.e / v.k, 5), S`The trapezoid error falls like $1/n^2$, so the ratio of the two values of $n$ is squared.`],
        [(v, w) => w.round(v.e / v.k ** 4, 5), S`That is the rate for Simpson's rule. The trapezoid rule has order 2.`]
      ]
    },
    {
      question: S`Find the smallest even $n$ for which the bound guarantees $|I - S_n| \le 10^{-@p}$ for $\int_1^@b @ldx/x$.`,
      first: { p: 4, b: 2, c: 1 },
      draw: r => ({ p: r.int(3, 6), b: r.int(2, 3), c: r.int(1, 6) }),
      work: (v, w) => { const k = 24 * v.c, d = (v.b - 1) ** 5, need = k * d * 10 ** v.p / 180, root = need ** 0.25; let n = 2; while (n < root) n += 2; return { l: w.lead(v.c), k, d, t: Math.ceil(need - 1e-9), r: w.round(root, 2), root, x: n }; },
      when: v => v.x >= 4 && Math.abs(v.root - Math.round(v.root)) > 0.001,
      hint: S`<p>$f^{(4)} = @k/x^5 \le @k$.</p>`,
      explanation: S`The fourth derivative $\frac{@k}{x^5}$ is at most @k here, and $(b - a)^5 = @d$. The bound $\frac{@k \cdot @d}{180n^4} \le 10^{-@p}$ needs $n^4$ to be at least about @t. The fourth root is about @r, and the first even number above it is @x.`,
      check: v => v.k * v.d / (180 * v.x ** 4) <= 10 ** -v.p && v.k * v.d / (180 * (v.x - 2) ** 4) > 10 ** -v.p,
      slips: [
        [v => v.x - 2, 'With that many pieces the bound is still larger than the allowed error.'],
        [v => { let n = 2; while (n ** 4 < v.k * v.d * 10 ** v.p) n += 2; return n; }, 'The bound has 180 in its denominator. Include it before you solve.']
      ]
    },
    {
      question: S`Find the smallest $n$ for which the bound guarantees $|I - M_n| \le @t$ for $\int_0^@b @l\cos x\,dx$, using $K_2 = @c$.`,
      first: { t: 0.001, b: 2, c: 1 },
      draw: r => ({ t: r.pick([0.01, 0.005, 0.001, 0.0005, 0.0001]), b: r.int(2, 4), c: r.int(1, 5) }),
      work: (v, w) => { const d = v.b ** 3, need = v.c * d / (24 * v.t); return { l: w.lead(v.c), d, s: w.round(need, 1), root: Math.sqrt(need), x: Math.ceil(Math.sqrt(need)) }; },
      when: v => Math.abs(v.root - Math.round(v.root)) > 0.01,
      hint: S`<p>The interval length is $@b$.</p>`,
      explanation: S`The bound $\frac{@c \cdot @d}{24n^2} \le @t$ needs $n^2$ to be at least about @s. The smallest whole number that works is @x.`,
      check: v => v.c * v.d / (24 * v.x ** 2) <= v.t && v.c * v.d / (24 * (v.x - 1) ** 2) > v.t,
      slips: [
        [v => v.x - 1, 'With that many pieces the bound is still larger than the allowed error.'],
        [v => Math.ceil(Math.sqrt(v.c * v.d / (12 * v.t))), 'That uses the constant of the trapezoid rule. The midpoint bound has 24 below.']
      ]
    },
    {
      question: S`Simpson's rule with $n = 2$ is applied to $\int_0^@b @lx^4\,dx$. Enter the absolute error to 4 decimal places.`,
      first: { b: 2, c: 1 },
      draw: r => ({ b: r.int(2, 4), c: r.int(1, 8) }),
      work: (v, w) => { const d = v.c * v.b ** 5; return { l: w.lead(v.c), n: v.c * (v.b / 2) ** 4, t: v.c * v.b ** 4, s: w.frac(5 * d, 24), e: w.frac(d, 5), f: w.frac(d, 120), d, x: w.round(d / 120, 4) }; },
      explanation: S`The values at the start, the middle, and the end are 0, @n, and @t, so $S_2 = \frac{@b}{6}(0 + 4 \cdot @n + @t) = @s$. The exact value is $@e$. The difference is $@f \approx @x$.`,
      check: v => Math.abs(v.x - Math.abs(v.b / 6 * (4 * v.c * (v.b / 2) ** 4 + v.c * v.b ** 4) - v.c * v.b ** 5 / 5)) <= 0.00006,
      slips: [
        [(v, w) => w.round(v.d / 5, 4), 'That is the exact integral. The error is its distance from the estimate.'],
        [(v, w) => w.round(5 * v.d / 24, 4), S`That is Simpson's estimate. The error is its distance from the exact value.`]
      ]
    },
    {
      question: S`For Simpson's rule with $n = @n$ on $\int_0^@b @lx^4\,dx$, evaluate the error bound $K_4(b-a)^5/(180n^4)$ to 4 decimal places.`,
      first: { n: 2, b: 2, c: 1 },
      draw: r => ({ n: r.pick([2, 4]), b: r.int(2, 4), c: r.int(1, 8) }),
      work: (v, w) => ({ l: w.lead(v.c), k: 24 * v.c, d: v.b ** 5, m: v.n ** 4, x: w.round(24 * v.c * v.b ** 5 / (180 * v.n ** 4), 4) }),
      hint: S`<p>$f^{(4)} = @k$.</p>`,
      explanation: S`The bound is $\frac{@k \cdot @d}{180 \cdot @m} \approx @x$. The actual error equals it, because $f^{(4)}$ is constant.`,
      check: v => Math.abs(v.x - v.k * v.d / (180 * v.m)) <= 0.00006,
      slips: [
        [(v, w) => w.round(v.k * v.d / (180 * v.n), 4), S`The bound divides by the fourth power of $n$.`],
        [(v, w) => w.round(v.d / (180 * v.m), 4), S`$K_4$ is the largest size of the fourth derivative. Put it into the formula.`]
      ]
    },
    {
      question: S`A function has $|f'| \le @k$ on $[0,@b]$. Find the smallest $n$ guaranteeing $|I - L_n| \le @t$.`,
      first: { k: 3, b: 4, q: 20 },
      draw: r => ({ k: r.int(2, 9), b: r.int(2, 6), q: r.pick([10, 20, 50, 100]) }),
      work: (v, w) => ({ t: w.round(1 / v.q, 2), m: v.k * v.b * v.b, x: v.k * v.b * v.b * v.q / 2 }),
      hint: S`<p>Use the $1/n$ bound.</p>`,
      explanation: S`The bound is $\frac{@m}{2n}$. It is at most @t when $n \ge \frac{@m}{2 \cdot @t} = @x$.`,
      slips: [
        [v => v.k * v.b * v.q / 2, 'The interval length enters the bound squared.'],
        [v => v.m * v.q, 'The bound has a 2 in its denominator. Include it before you solve.']
      ]
    }
  ];

  numbers['calculus-2::improper-integrals'] = [
    {
      question: S`Evaluate $\int_@k^\infty @lx^{-@p}\,dx$.`,
      first: { k: 1, c: 1, p: 3 },
      draw: r => ({ k: r.int(1, 3), c: r.int(1, 8), p: r.int(2, 4) }),
      work: (v, w) => { const m = v.p - 1, q = v.k ** m; return { l: w.lead(v.c), m, q, g: v.c === m ? '' : w.frac(v.c, m), f: w.frac(v.c, m * q), x: v.c / (m * q) }; },
      accept: (v, w) => [w.slash(v.c, v.m * v.q)],
      hint: S`<p>Find an antiderivative, then let the upper limit grow.</p>`,
      explanation: S`An antiderivative is $-@gx^{-@m}$, which tends to zero at infinity. The value is $\frac{@c}{@m \cdot @q} = @f$.`,
      slips: [
        [(v, w) => w.slash(v.c, (v.p + 1) * v.k ** (v.p + 1)), S`Add one to the exponent $-@p$. You moved it the other way.`],
        [(v, w) => w.slash(-v.c, v.m * v.q), 'Check the sign. The value at the lower limit is subtracted.']
      ]
    },
    {
      question: S`Evaluate $\int_{-\infty}^{\infty} e^{-|x|/@a}\,dx$.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 25) }),
      work: v => ({ x: 2 * v.a }),
      explanation: S`The integrand is even, and one side is $\int_0^\infty e^{-x/@a}\,dx = @a$. The value is $2 \cdot @a = @x$.`,
      slips: [
        [v => v.a, 'That is one side only. The other side has the same area.'],
        [(v, w) => w.slash(2, v.a), S`The antiderivative of $e^{-x/@a}$ has the factor $-@a$ in front.`]
      ]
    },
    {
      question: S`Evaluate $\int_0^{@b} @lx^{-1/3}\,dx$.`,
      first: { k: 3, c: 2 },
      draw: r => ({ k: r.int(2, 6), c: r.int(1, 5) }),
      work: (v, w) => ({ b: v.k ** 3, l: w.lead(v.c), s: v.k * v.k, d: w.frac(3 * v.c, 2), e: v.c === 1 ? '' : v.c, x: 3 * v.c * v.k * v.k / 2 }),
      explanation: S`An antiderivative is $@dx^{2/3}$, and it tends to zero at 0. At @b this is $@d \cdot @s = @x$.`,
      slips: [
        [v => v.c * v.s, S`Divide by the new exponent $\frac{2}{3}$, which means multiplying by $\frac{3}{2}$.`],
        [(v, w) => w.slash(v.c, v.k), 'That is the integrand at the upper limit. Find an antiderivative first.']
      ]
    },
    {
      question: S`Evaluate $\int_0^\infty @bxe^{-@ax}\,dx$.`,
      first: { a: 2, b: 12 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 30) }),
      work: (v, w) => ({ s: v.a * v.a, f: w.frac(v.b, v.a * v.a), x: v.b / (v.a * v.a) }),
      accept: (v, w) => [w.slash(v.b, v.s)],
      explanation: S`Use parts with $u = x$. The term $-\frac{x}{@a}e^{-@ax}$ is zero at 0 and tends to zero at infinity. So $\int_0^\infty xe^{-@ax}\,dx = \frac{1}{@a}\int_0^\infty e^{-@ax}\,dx = \frac{1}{@s}$, and the value is $@b \cdot \frac{1}{@s} = @f$.`,
      slips: [
        [(v, w) => w.slash(v.b, v.a), 'After parts an exponential is left to integrate, and that divides by the rate once more.'],
        [v => v.b * v.s, 'Integrating a decaying exponential divides by its rate. You multiplied.']
      ]
    },
    {
      question: S`Evaluate $\int_0^{@a} \ln x\,dx$. Give the answer to 4 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ x: w.round(v.a * Math.log(v.a) - v.a, 4) }),
      explanation: S`An antiderivative is $x\ln x - x$, and it tends to zero as $x \to 0^+$. The value is $@a\ln @a - @a \approx @x$.`,
      check: v => Math.abs(v.x - (v.a * Math.log(v.a) - v.a)) <= 0.00006,
      slips: [
        [(v, w) => w.round(v.a * Math.log(v.a), 4), S`The antiderivative of $\ln x$ has a second term, $-x$. Keep it.`],
        [(v, w) => w.round(Math.log(v.a), 4), 'That is the integrand at the upper limit. Find an antiderivative first.']
      ]
    },
    {
      question: S`A drug enters the blood at $@ae^{-@kt}$ mg/h for all $t \ge 0$. Find the total amount in mg.`,
      first: { k: 0.3, x: 40 },
      draw: r => ({ k: r.pick([0.1, 0.2, 0.3, 0.4, 0.5]), x: r.int(12, 90) }),
      work: (v, w) => ({ a: w.round(v.x * v.k, 1) }),
      hint: S`<p>Integrate the rate from 0 to infinity.</p>`,
      explanation: S`$\int_0^\infty @ae^{-@kt}\,dt = \frac{@a}{@k} = @x$ mg.`,
      slips: [
        [(v, w) => w.round(v.a * v.k, 2), 'Integrating the exponential divides by the rate constant. You multiplied.'],
        [v => v.a, 'That is the rate at the start, in mg per hour. Integrate the rate over all time.']
      ]
    },
    {
      question: S`Evaluate $\int_@a^\infty \dfrac{@ldx}{x(\ln x)^2}$, to 4 decimal places.`,
      first: { a: 2, c: 1 },
      draw: r => ({ a: r.int(2, 9), c: r.int(1, 7) }),
      work: (v, w) => ({ l: w.lead(v.c), x: w.round(v.c / Math.log(v.a), 4) }),
      explanation: S`Let $u = \ln x$. The integral becomes $\int_{\ln @a}^\infty @lu^{-2}\,du = \frac{@c}{\ln @a} \approx @x$.`,
      check: v => Math.abs(v.x - v.c / Math.log(v.a)) <= 0.00006,
      slips: [
        [(v, w) => w.round(v.c / Math.log(v.a) ** 2, 4), S`Raising $u^{-2}$ by one gives $u^{-1}$, so the square goes away.`],
        [(v, w) => w.round(v.c / v.a, 4), S`After the substitution $u = \ln x$ the lower limit becomes $\ln @a$.`]
      ]
    },
    {
      question: S`Evaluate $\int_@a^\infty \dfrac{@t\,dx}{x^2 - @s}$, to 4 decimal places.`,
      first: { k: 1, a: 3 },
      draw: r => ({ k: r.int(1, 4), a: r.int(2, 9) }),
      work: (v, w) => ({ t: 2 * v.k, s: v.k * v.k, m: v.a - v.k, n: v.a + v.k, g: w.frac(v.a + v.k, v.a - v.k), x: w.round(Math.log((v.a + v.k) / (v.a - v.k)), 4) }),
      when: v => v.a > v.k,
      explanation: S`The antiderivative $\ln\frac{x - @k}{x + @k}$ tends to zero at infinity. Subtracting its value at @a leaves $\ln @g \approx @x$.`,
      check: v => Math.abs(v.x - Math.log(v.n / v.m)) <= 0.00006,
      slips: [
        [(v, w) => w.round(-Math.log(v.n / v.m), 4), 'Subtract the lower value from the value at infinity. The sign then turns around.'],
        [(v, w) => w.round(Math.log(v.n / v.m) / v.t, 4), S`Partial fractions give the factor $\frac{1}{@t}$, and it cancels the number on top.`]
      ]
    },
    {
      question: S`Find the smallest whole number $p$ for which $\int_1^\infty \dfrac{x^@k}{x^p + @b}\,dx$ converges.`,
      first: { k: 3, b: 2 },
      draw: r => ({ k: r.int(2, 9), b: r.int(1, 12) }),
      work: v => ({ x: v.k + 2 }),
      explanation: S`For large $x$ the integrand behaves like $\frac{1}{x^{p - @k}}$. It converges when $p - @k \gt 1$, so the smallest whole number is $@k + 2 = @x$.`,
      slips: [
        [v => v.k + 1, S`At that value the integrand behaves like $\frac{1}{x}$, and that integral diverges.`],
        [v => v.k, 'The bottom must grow faster than the top by more than one power.']
      ]
    },
    {
      question: S`Lifting a @m kg mass from Earth's surface to infinity takes $mgR$ joules, with $g = 9.81$ m/s² and $R = 6.371 \times 10^6$ m. It comes from $\int_R^\infty mgR^2/r^2\,dr$. Enter the energy in MJ, to 1 decimal place.`,
      first: { m: 1 },
      draw: r => ({ m: r.int(2, 400) }),
      work: (v, w) => ({ x: w.round(v.m * 9.81 * 6.371, 1) }),
      hint: S`<p>The integral of $1/r^{2}$ from R is $1/R$.</p>`,
      explanation: S`The energy is $mgR$ joules. In MJ that is $@m \cdot 9.81 \cdot 6.371 \approx @x$.`,
      check: v => Math.abs(v.x - v.m * 9.81 * 6371000 / 1e6) <= 0.06,
      slips: [
        [(v, w) => w.round(v.m * 6.371, 1), S`The energy is $mgR$. Include the factor $g$.`],
        [(v, w) => w.round(v.x * 1000, 0), 'That is the energy in kilojoules. A megajoule is a million joules.']
      ]
    },
    {
      question: S`A lifetime has density $@ke^{-@kt}$ per year. Find the mean $\int_0^\infty t \cdot @ke^{-@kt}\,dt$ in years.`,
      first: { k: 0.25 },
      draw: r => ({ k: r.pick([0.02, 0.04, 0.05, 0.1, 0.125, 0.2, 0.25, 0.4, 0.5, 0.8]) }),
      work: (v, w) => ({ x: w.round(1 / v.k, 2) }),
      explanation: S`Substitute $u = @kt$. The mean becomes $\frac{1}{@k}\int_0^\infty ue^{-u}\,du$. Integration by parts shows that this last integral is 1, so the mean is $\frac{1}{@k} = @x$ years.`,
      slips: [
        [v => v.k, 'That is the rate. The mean time is its reciprocal.'],
        [(v, w) => w.round(1 / (v.k * v.k), 2), 'The density already holds the rate as a factor. Keep it in the integral.']
      ]
    },
    {
      question: S`Cut an uneven gap around $0$ and find $\lim_{t\to0^+}\left(\int_{-1}^{-@kt}\frac{@ldx}{x} + \int_{t}^1\frac{@ldx}{x}\right)$, to 4 decimal places.`,
      first: { k: 3, c: 1 },
      draw: r => ({ k: r.int(2, 9), c: r.int(1, 5) }),
      work: (v, w) => ({ l: w.lead(v.c), x: w.round(v.c * Math.log(v.k), 4) }),
      explanation: S`Before the limit the sum is $@l(\ln @kt - \ln t)$, which is $@l\ln @k \approx @x$. A different pair of cuts gives a different number.`,
      check: v => Math.abs(v.x - v.c * (Math.log(v.k * 1e-6) - Math.log(1e-6))) <= 0.00006,
      slips: [
        [v => 0, 'A symmetric gap would give zero. Here the two cuts have different sizes.'],
        [v => -v.x, S`Check the order. The left piece gives $@l\ln @kt$, and the right piece subtracts $@l\ln t$.`]
      ]
    }
  ];

  numbers['calculus-2::taylor-series'] = [
    {
      question: S`Use $1 + x + \frac{x^2}{2}$, the first three terms of the series of $e^x$, to estimate $e^{@h}$.`,
      first: { h: 0.4 },
      draw: r => ({ h: r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.2, 1.4, 1.6]) }),
      work: (v, w) => ({ q: w.round(v.h * v.h / 2, 3), x: w.round(1 + v.h + v.h * v.h / 2, 3) }),
      explanation: S`$1 + @h + \frac{@h^2}{2} = 1 + @h + @q = @x$.`,
      slips: [
        [(v, w) => w.round(1 + v.h, 3), 'That stops after the linear term. Add the square term.'],
        [(v, w) => w.round(1 + v.h + v.h * v.h, 3), S`The square term is divided by $2!$.`]
      ]
    },
    {
      question: S`The polynomial $x - \frac{x^3}{6}$ estimates $\sin x$ at $x = @h$. The error is at most the size of the first term of the series that is left out. Find this bound to 5 decimals.`,
      first: { h: 0.5 },
      draw: r => ({ h: r.pick([0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8, 2]) }),
      work: (v, w) => ({ x: w.round(v.h ** 5 / 120, 5) }),
      explanation: S`The first term left out is $\frac{x^5}{5!}$. The bound is $\frac{@h^5}{120} \approx @x$.`,
      check: v => Math.abs(v.x - v.h ** 5 / 120) <= 0.000006,
      slips: [
        [(v, w) => w.round(v.h ** 5 / 5, 5), S`The denominator is $5!$, the product of the whole numbers up to 5.`],
        [(v, w) => w.round(v.h ** 3 / 6, 5), 'That term is already part of the estimate. Take the next one.']
      ]
    },
    {
      question: S`What is the coefficient of $x^2$ in the Maclaurin series of $e^{@ax}$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(3, 16) }),
      work: (v, w) => ({ f: w.frac(v.a * v.a, 2), x: v.a * v.a / 2 }),
      accept: (v, w) => [...new Set([w.slash(v.a * v.a, 2), String(v.x)])],
      explanation: S`The term is $\frac{(@ax)^2}{2!}$, so the coefficient is $\frac{@a^2}{2} = @f$.`,
      slips: [
        [v => v.a * v.a, S`The square term of the series is divided by $2!$.`],
        [v => v.a, S`That is the coefficient of $x$. Take the next term.`]
      ]
    },
    {
      question: S`What is the coefficient of $x^3$ in the Maclaurin series of $\sin(@ax)$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 12) }),
      work: (v, w) => ({ f: w.frac(-(v.a ** 3), 6), x: -(v.a ** 3) / 6 }),
      accept: (v, w) => [w.slash(-(v.a ** 3), 6)],
      explanation: S`The cubic term is $-\frac{(@ax)^3}{3!}$, so the coefficient is $-\frac{@a^3}{6} = @f$.`,
      slips: [
        [(v, w) => w.slash(v.a ** 3, 6), 'The cubic term of the sine series is negative.'],
        [v => -(v.a ** 3), S`The cubic term is divided by $3!$.`]
      ]
    },
    {
      question: S`A function has $f(0) = @p$ and $f'(0) = @q$. Estimate $f(@h)$ with its Taylor polynomial of degree 1 at 0.`,
      first: { p: 2, q: 3, h: 0.2 },
      draw: r => ({ p: r.int(1, 15), q: r.sign() * r.int(2, 8), h: r.pick([0.1, 0.2, 0.3, 0.4, 0.5]) }),
      work: (v, w) => ({ s: w.plus(v.q), x: w.round(v.p + v.q * v.h, 2) }),
      explanation: S`$f(x) \approx f(0) + f'(0)x$, so the estimate is $@p @s \cdot @h = @x$.`,
      slips: [
        [v => v.p + v.q, 'The slope must be multiplied by the step away from 0.'],
        [v => v.p, S`That is $f(0)$. Add the linear term.`]
      ]
    },
    {
      question: S`What is the coefficient of $x^4$ in the Maclaurin series of $e^{@ax^2}$?`,
      first: { a: 3 },
      draw: r => ({ a: r.pick([-9, -8, -7, -6, -5, -4, -3, -2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) }),
      work: (v, w) => ({ z: v.a < 0 ? `(${v.a})` : v.a, f: w.frac(v.a * v.a, 2), x: v.a * v.a / 2 }),
      accept: (v, w) => [...new Set([w.slash(v.a * v.a, 2), String(v.x)])],
      explanation: S`Put $u = @ax^2$ into $1 + u + \frac{u^2}{2}$. The $x^4$ term comes from $\frac{u^2}{2}$, so the coefficient is $\frac{@z^2}{2} = @f$.`,
      slips: [
        [v => v.a * v.a, S`The term with $u^2$ in the series is divided by $2!$.`],
        [v => v.a, S`That is the coefficient of $x^2$. The fourth power comes from the next term.`]
      ]
    },
    {
      question: S`Use the first two nonzero terms of the series of $e^{-x^2}$ to estimate $\int_0^{@h} e^{-x^2}\,dx$. Give 4 decimals.`,
      first: { h: 0.5 },
      draw: r => ({ h: r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]) }),
      work: (v, w) => ({ x: w.round(v.h - v.h ** 3 / 3, 4) }),
      explanation: S`The first two terms are $1 - x^2$. Integrating them gives $@h - \frac{@h^3}{3} \approx @x$.`,
      check: v => Math.abs(v.x - (v.h - v.h ** 3 / 3)) <= 0.00006,
      slips: [
        [(v, w) => w.round(v.h - v.h ** 3, 4), S`Integrating $x^2$ gives $\frac{x^3}{3}$. Divide by the new exponent.`],
        [v => v.h, 'That keeps only the constant term. Include the next term.']
      ]
    },
    {
      question: S`What is the coefficient of $x^@n$ in the Maclaurin series of $\frac{1}{1 @sx}$?`,
      first: { a: 2, n: 3 },
      draw: r => ({ a: r.sign() * r.int(2, 5), n: r.int(2, 5) }),
      work: (v, w) => ({ s: w.plus(-v.a), z: v.a < 0 ? `(${v.a})` : v.a, x: v.a ** v.n }),
      when: v => v.a * v.n !== v.x,
      explanation: S`Use $\frac{1}{1 - u} = 1 + u + u^2 + \cdots$ with $u = @ax$. The coefficient is $@z^@n = @x$.`,
      slips: [
        [v => v.a * v.n, S`The term is $u^n$, so the number is raised to a power. You multiplied.`],
        [v => -v.x, S`Check the sign. Find $u$ in $\frac{1}{1 - u}$, and raise all of it, with its sign, to the power.`]
      ]
    },
    {
      question: S`A function has $f(0) = @p$, $f'(0) = @q$, and $f''(0) = @r$. What is the value at $x = @h$ of its Taylor polynomial of degree 2 at 0?`,
      first: { p: 1, q: 3, j: 2, h: 2 },
      draw: r => ({ p: r.int(1, 9), q: r.sign() * r.int(2, 6), j: r.sign() * r.int(2, 5), h: r.pick([0.5, 2, 3, 4]) }),
      work: (v, w) => ({ r: 2 * v.j, s: w.plus(v.q), t: w.plus(v.j), x: w.round(v.p + v.q * v.h + v.j * v.h * v.h, 2) }),
      explanation: S`The polynomial is $f(0) + f'(0)x + \frac{f''(0)}{2}x^2$. At $x = @h$ it is $@p @s \cdot @h @t \cdot @h^2 = @x$.`,
      slips: [
        [(v, w) => w.round(v.p + v.q * v.h + v.r * v.h * v.h, 2), S`The second derivative is divided by $2!$ in the square term.`],
        [(v, w) => w.round(v.p + v.q * v.h, 2), 'That is the polynomial of degree 1. Add the square term.']
      ]
    },
    {
      question: S`Use the series to find $\lim_{x \to 0} \frac{e^{@ax} - 1 @sx}{x^2}$.`,
      first: { a: 3 },
      draw: r => ({ a: r.pick([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]) }),
      work: (v, w) => ({ z: v.a < 0 ? `(${v.a})` : v.a, s: w.plus(-v.a), f: w.frac(v.a * v.a, 2), x: v.a * v.a / 2 }),
      accept: (v, w) => [...new Set([w.slash(v.a * v.a, 2), String(v.x)])],
      explanation: S`The first two terms of the series cancel with the other two terms of the top. The next one is $\frac{(@ax)^2}{2}$, so the limit is $\frac{@z^2}{2} = @f$.`,
      slips: [
        [v => v.a * v.a, S`The square term of the series has the factor $\frac{1}{2!}$.`],
        [v => 0, 'Putting in zero gives zero over zero, which decides nothing. Expand the exponential first.']
      ]
    },
    {
      question: S`What is the coefficient of $x^2$ in the Maclaurin series of $\sqrt{1 + @ax}$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 16) }),
      work: (v, w) => ({ f: w.frac(-v.a * v.a, 8), x: -v.a * v.a / 8 }),
      accept: (v, w) => [w.slash(-v.a * v.a, 8)],
      explanation: S`The series of $\sqrt{1 + u}$ is $1 + \frac{u}{2} - \frac{u^2}{8} + \cdots$. With $u = @ax$ the coefficient is $-\frac{@a^2}{8} = @f$.`,
      slips: [
        [(v, w) => w.slash(v.a * v.a, 8), S`Check the sign. The factor $\frac{1}{2} - 1$ in the binomial coefficient is negative.`],
        [(v, w) => w.slash(v.a, 2), S`That is the coefficient of $x$. Take the next term.`]
      ]
    },
    {
      question: S`A function is given by $f(x) = \sum_{n=0}^{\infty} c_nx^n$ near 0, and $c_3 = @c$. What is $f'''(0)$?`,
      first: { c: 5 },
      draw: r => ({ c: r.sign() * r.int(2, 20) }),
      work: v => ({ z: v.c < 0 ? `(${v.c})` : v.c, x: 6 * v.c }),
      explanation: S`The Taylor coefficient is $c_3 = \frac{f'''(0)}{3!}$. So $f'''(0) = 6 \cdot @z = @x$.`,
      slips: [
        [v => v.c, S`The coefficient is the derivative divided by $3!$. Undo that division.`],
        [v => 3 * v.c, S`Use $3!$, the product of 3, 2, and 1.`]
      ]
    },
    {
      question: S`Use series to find $\lim_{x \to 0} \frac{1 - \cos(@ax)}{x\sin(@bx)}$.`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 8) }),
      work: (v, w) => ({ s: v.a * v.a, f: w.frac(v.a * v.a, 2 * v.b), x: v.a * v.a / (2 * v.b) }),
      accept: (v, w) => [w.slash(v.s, 2 * v.b)],
      explanation: S`The top begins with $\frac{@s}{2}x^2$, and the bottom begins with $@bx^2$. The limit is $\frac{@s}{2 \cdot @b} = @f$.`,
      slips: [
        [(v, w) => w.slash(v.s, v.b), S`The square term of the cosine series has $2!$ below it.`],
        [(v, w) => w.slash(v.a, 2 * v.b), 'Square the whole inside of the cosine, with its number.']
      ]
    },
    {
      question: S`A function satisfies $|f'''(x)| \le @M$ for $0 \le x \le @h$. Its Taylor polynomial of degree 2 at 0 is used at $x = @h$. What is the largest error that the remainder formula allows? Give 4 decimals.`,
      first: { M: 6, h: 0.5 },
      draw: r => ({ M: r.int(2, 15), h: r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.8, 2]) }),
      work: (v, w) => ({ x: w.round(v.M * v.h ** 3 / 6, 4) }),
      explanation: S`The bound is the largest third derivative times $\frac{h^3}{3!}$. That is $\frac{@M \cdot @h^3}{6} \approx @x$.`,
      check: v => Math.abs(v.x - v.M * v.h ** 3 / 6) <= 0.00006,
      slips: [
        [(v, w) => w.round(v.M * v.h ** 2 / 2, 4), 'For degree 2 the remainder uses the third power and the third factorial.'],
        [(v, w) => w.round(v.M * v.h ** 3 / 3, 4), S`The denominator is $3!$.`]
      ]
    },
    {
      question: S`Find the radius of convergence of $\sum_{n=0}^{\infty} \frac{(x @s)^n}{@a^n}$.`,
      first: { c: 2, a: 3 },
      draw: r => ({ c: r.sign() * r.int(1, 9), a: r.int(2, 9) }),
      work: (v, w) => ({ s: w.plus(-v.c), x: v.a }),
      explanation: S`The series is geometric with ratio $\frac{x @s}{@a}$. It converges when $|x @s| \lt @a$, so the radius is @x.`,
      check: v => v.x === v.a,
      slips: [
        [(v, w) => w.slash(1, v.a), 'Set the size of the ratio below 1 and solve for the distance from the center.'],
        [v => v.c + v.a, 'That is one end of the interval. The radius is the distance from the center to an end.']
      ]
    },
    {
      question: S`Use $1 - \frac{x^2}{2}$ to estimate $\cos(@h)$, with the angle in radians.`,
      first: { h: 0.2 },
      draw: r => ({ h: r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.2]) }),
      work: (v, w) => ({ q: w.round(v.h * v.h / 2, 3), x: w.round(1 - v.h * v.h / 2, 3) }),
      explanation: S`$1 - \frac{@h^2}{2} = 1 - @q = @x$.`,
      slips: [
        [(v, w) => w.round(1 - v.h * v.h, 3), S`The square term is divided by $2!$.`],
        [(v, w) => w.round(1 + v.h * v.h / 2, 3), 'The square term of the cosine series is subtracted.']
      ]
    },
    {
      question: S`The series $1 - \frac{x^2}{2!} + \frac{x^4}{4!} - \cdots$ for $\cos x$ is used at $x = @h$. What is the smallest number of nonzero terms to keep so that the size of the first term left out is below $@e$?`,
      first: { h: 1, e: 0.001 },
      draw: r => ({ h: r.pick([0.5, 1, 1.5, 2, 2.5, 3]), e: r.pick([0.1, 0.01, 0.001, 0.0001]) }),
      work: v => { const size = k => { let t = 1; for (let i = 1; i <= 2 * k; i++) t *= v.h / i; return t; }; let n = 1; while (size(n) >= v.e) n++; return { x: n, m: 2 * n, p: 2 * n - 2, near: Math.abs(size(n) / v.e - 1) < 0.02 || Math.abs(size(n - 1) / v.e - 1) < 0.02 }; },
      when: v => v.x >= 3 && !v.near,
      explanation: S`After @x terms the first one left out is $\frac{@h^{@m}}{@m!}$, and it is below @e. The one before it, $\frac{@h^{@p}}{@p!}$, is not. So the answer is @x.`,
      check: v => { const t = k => { let s = 1; for (let i = 1; i <= 2 * k; i++) s *= v.h / i; return s; }; return t(v.x) < v.e && t(v.x - 1) >= v.e; },
      slips: [
        [v => v.x - 1, 'With that many terms the first one left out is still too large.'],
        [v => v.m, 'That is the exponent of the first term left out. Count the terms that come before it.']
      ]
    },
    {
      question: S`A function has $f(@c) = @p$, $f'(@c) = @q$, and $f''(@c) = @r$. Estimate $f(@d)$ with its Taylor polynomial of degree 2 at @c.`,
      first: { c: 1, p: 4, q: 2, j: 3, h: 0.1 },
      draw: r => ({ c: r.int(1, 6), p: r.int(1, 12), q: r.sign() * r.int(2, 8), j: r.sign() * r.int(2, 5), h: r.pick([0.1, 0.2, 0.5]) }),
      work: (v, w) => ({ r: 2 * v.j, d: w.round(v.c + v.h, 1), s: w.plus(v.q), t: w.plus(v.j), x: w.round(v.p + v.q * v.h + v.j * v.h * v.h, 4) }),
      when: v => Math.abs(v.q * v.d + v.j * v.d * v.d - v.q * v.h - v.j * v.h * v.h) > 0.5,
      explanation: S`The step is $@d - @c = @h$. The estimate is $f(@c) + f'(@c) \cdot @h + \frac{f''(@c)}{2} \cdot @h^2$, which is $@p @s \cdot @h @t \cdot @h^2 = @x$.`,
      slips: [
        [(v, w) => w.round(v.p + v.q * v.h + v.r * v.h * v.h, 4), S`The second derivative is divided by $2!$ in the square term.`],
        [(v, w) => w.round(v.p + v.q * v.d + v.j * v.d * v.d, 4), 'Use the distance from the center as the step. You used the whole input.']
      ]
    },
    {
      question: S`Find $\sum_{n=0}^{\infty} \frac{@a^n}{n!}$ to 3 decimals.`,
      first: { a: 1.5 },
      draw: r => ({ a: r.pick([0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.4, 1.5, 1.6, 2, 2.5, 3]) }),
      work: (v, w) => ({ x: w.round(Math.exp(v.a), 3) }),
      explanation: S`This is the series of $e^x$ at $x = @a$. The sum is $e^{@a} \approx @x$.`,
      check: v => Math.abs(v.x - Math.exp(v.a)) <= 0.0006,
      slips: [
        [v => 1 + v.a, 'Those are only the first two terms. The series goes on without end.'],
        [(v, w) => w.round(Math.exp(v.a) - 1, 3), S`The sum starts at $n = 0$, so the first term belongs to it.`]
      ]
    },
    {
      question: S`What is the coefficient of $x^2$ in the Maclaurin series of $e^{@ax}\cos(@bx)$?`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 8) }),
      work: (v, w) => ({ s: v.a * v.a, t: v.b * v.b, f: w.frac(v.a * v.a - v.b * v.b, 2), x: (v.a * v.a - v.b * v.b) / 2 }),
      when: v => v.a !== v.b,
      accept: (v, w) => [...new Set([w.slash(v.s - v.t, 2), String(v.x)])],
      explanation: S`Multiply $1 + @ax + \frac{@s}{2}x^2$ by $1 - \frac{@t}{2}x^2$. The square terms give $\frac{@s - @t}{2} = @f$.`,
      check: v => { const h = 0.001, F = t => Math.exp(v.a * t) * Math.cos(v.b * t); return Math.abs((F(h) - 2 + F(-h)) / (2 * h * h) - v.x) < 0.05; },
      slips: [
        [(v, w) => w.slash(v.s + v.t, 2), 'The square term of the cosine series is subtracted.'],
        [(v, w) => w.slash(v.s, 2), S`The cosine factor gives a square term too.`]
      ]
    },
    {
      question: S`What is the coefficient of $x^{@n}$ in the Maclaurin series of $\ln(1 + x)$? Give a fraction with its sign.`,
      first: { n: 4 },
      draw: r => ({ n: r.int(3, 16) }),
      work: (v, w) => { const s = v.n % 2 ? 1 : -1; return { s, f: w.frac(s, v.n), x: s / v.n }; },
      accept: (v, w) => [w.slash(v.s, v.n)],
      explanation: S`The series is $x - \frac{x^2}{2} + \frac{x^3}{3} - \cdots$, and the signs alternate. The coefficient of $x^{@n}$ is $@f$.`,
      check: v => Math.abs(v.x - (-1) ** (v.n + 1) / v.n) < 1e-12,
      slips: [
        [(v, w) => w.slash(-v.s, v.n), 'Check the sign. Odd powers have a plus sign and even powers have a minus sign.'],
        [(v, w) => { let f = 1; for (let i = 2; i <= v.n; i++) f *= i; return w.slash(v.s, f); }, 'The logarithm series divides by the power itself, without a factorial.']
      ]
    },
    {
      question: S`Find $@a\sum_{n=0}^{\infty} \frac{(-1)^n}{(2n+1)!}\left(\frac{\pi}{@d}\right)^{2n+1}$.`,
      first: { a: 4, d: 6 },
      draw: r => ({ a: r.int(2, 20), d: r.pick([2, 6]) }),
      work: (v, w) => ({ f: v.d === 2 ? v.a : w.frac(v.a, 2), x: v.d === 2 ? v.a : v.a / 2 }),
      accept: (v, w) => [...new Set([w.slash(v.a, v.d === 2 ? 1 : 2), String(v.x)])],
      explanation: S`The sum is the sine series at $\frac{\pi}{@d}$. So the value is $@a\sin\frac{\pi}{@d} = @f$.`,
      check: v => { let s = 0, t = Math.PI / v.d; for (let n = 0; n < 12; n++) { s += t; t *= -((Math.PI / v.d) ** 2) / ((2 * n + 2) * (2 * n + 3)); } return Math.abs(v.a * s - v.x) < 1e-9; },
      slips: [
        [(v, w) => w.round(v.a * Math.PI / v.d, 4), 'That is only the first term. Name the function that has the whole series.'],
        [(v, w) => w.round(v.a * Math.cos(Math.PI / v.d), 4), 'The odd powers with odd factorials belong to the sine.']
      ]
    },
    {
      question: S`Use $x - \frac{x^3}{6}$ to estimate $\sin(@h)$, with the angle in radians. Give 4 decimals.`,
      first: { h: 0.3 },
      draw: r => ({ h: r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2]) }),
      work: (v, w) => ({ x: w.round(v.h - v.h ** 3 / 6, 4) }),
      explanation: S`$@h - \frac{@h^3}{6} \approx @x$.`,
      check: v => Math.abs(v.x - (v.h - v.h ** 3 / 6)) <= 0.00006,
      slips: [
        [v => v.h, 'That stops after the first term. Subtract the cubic term.'],
        [(v, w) => w.round(v.h - v.h ** 3 / 3, 4), S`The cubic term is divided by $3!$.`]
      ]
    },
    {
      question: S`What is the right end of the interval of convergence of $\sum_{n=1}^{\infty} \frac{n(x @s)^n}{@R^n}$?`,
      first: { c: 2, R: 3 },
      draw: r => ({ c: r.sign() * r.int(1, 9), R: r.int(2, 9) }),
      work: (v, w) => ({ s: w.plus(-v.c), x: v.c + v.R }),
      explanation: S`The ratio of neighboring terms tends to $\frac{|x @s|}{@R}$. The radius is $@R$ around the center $@c$, so the right end is $@c + @R = @x$.`,
      slips: [
        [v => v.R, 'That is the radius. Measure it from the center of the series.'],
        [v => v.c - v.R, 'That is the left end of the interval.']
      ]
    },
    {
      question: S`Let $f(x) = @a + @bx + @cx^2 + @dx^3$. What is $f''(0)$?`,
      first: { a: 1, b: 2, c: 5, d: 3 },
      draw: r => ({ a: r.int(1, 9), b: r.int(2, 9), c: r.int(2, 12), d: r.int(2, 9) }),
      work: v => ({ x: 2 * v.c }),
      when: v => v.c !== 3 * v.d,
      explanation: S`Only the square term is left after two derivatives at 0, so $f''(0) = 2 \cdot @c = @x$.`,
      slips: [
        [v => v.c, S`The coefficient equals $\frac{f''(0)}{2!}$. Undo the division.`],
        [v => 6 * v.d, S`That is the third derivative at 0. Differentiate only twice.`]
      ]
    },
    {
      question: S`The coefficient of $x^2$ in the Maclaurin series of $e^{ax}$ is $@K$. Find the positive number $a$.`,
      first: { a: 4 },
      draw: r => ({ a: r.int(3, 20) }),
      work: (v, w) => ({ s: v.a * v.a, K: w.frac(v.a * v.a, 2), x: v.a }),
      explanation: S`The coefficient is $\frac{a^2}{2}$. So $a^2 = @s$, and the positive root is $a = @x$.`,
      check: v => v.x * v.x === v.s,
      slips: [
        [v => v.s, S`That is $a^2$. Take the square root.`],
        [(v, w) => w.slash(v.s, 2), S`That is the coefficient itself. Set $\frac{a^2}{2}$ equal to it and solve.`]
      ]
    },
    {
      question: S`Use the first two terms of the binomial series, $1 + nx$, to estimate $(@b)^{@n}$.`,
      first: { j: 2, n: 5 },
      draw: r => ({ j: r.pick([-3, -2, -1, 1, 2, 3, 4, 5]), n: r.int(3, 12) }),
      work: (v, w) => { const h = w.round(v.j / 100, 2); return { h, b: w.round(1 + h, 2), t: w.plus(h), s: w.plus(w.round(v.n * h, 2)), x: w.round(1 + v.n * h, 2) }; },
      explanation: S`Write $@b = 1 @t$. Then $1 + nx$ is $1 @s = @x$.`,
      slips: [
        [v => v.b, S`The linear term has the factor $n$, the exponent.`],
        [(v, w) => w.round(v.n * v.h, 2), 'Include the first term of the series.']
      ]
    },
    {
      question: S`What is the coefficient of $x^2$ in the binomial series of $(1 + x)^{@p/@q}$? Give a fraction.`,
      first: { k: 0 },
      draw: r => ({ k: r.int(0, 13) }),
      work: (v, w) => { const [p, q] = [[1, 2], [1, 3], [2, 3], [3, 2], [1, 4], [3, 4], [5, 2], [-1, 2], [-1, 3], [4, 3], [5, 3], [1, 5], [-2, 3], [-3, 2]][v.k]; return { p, q, u: w.frac(p, q), m: w.frac(p - q, q), f: w.frac(p * (p - q), 2 * q * q), x: p * (p - q) / (2 * q * q) }; },
      accept: (v, w) => [w.slash(v.p * (v.p - v.q), 2 * v.q * v.q)],
      explanation: S`The coefficient is $\frac{r(r - 1)}{2!}$ with $r = @u$. It is $\frac{1}{2} \cdot \left(@u\right) \cdot \left(@m\right) = @f$.`,
      slips: [
        [(v, w) => w.slash(v.p * (v.p - v.q), v.q * v.q), S`Divide by $2!$.`],
        [(v, w) => w.slash(v.p * v.p, 2 * v.q * v.q), S`The second factor is $r - 1$, one less than the first.`]
      ]
    },
    {
      question: S`Near $x = @c$, a function is $f(x) = @a + @b(x - @c) + @d(x - @c)^2 + \cdots$. What is $f'(@c)$?`,
      first: { a: 3, b: 5, c: 2, d: 7 },
      draw: r => ({ a: r.int(1, 12), b: r.int(2, 15), c: r.int(1, 9), d: r.int(2, 9) }),
      work: v => ({ x: v.b }),
      when: v => v.a !== v.b && v.d !== v.b,
      explanation: S`At $x = @c$ only the linear term has a derivative that is not zero. So $f'(@c) = @x$.`,
      check: v => v.x === v.b,
      slips: [
        [v => v.a, S`That is $f(@c)$. The derivative picks out the next coefficient.`],
        [v => v.d, S`That coefficient belongs to the second derivative.`]
      ]
    },
    {
      question: S`Let $f(x) = x^2e^{@ax}$. Use its Maclaurin series to find $f^{(4)}(0)$.`,
      first: { a: 2 },
      draw: r => ({ a: r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]) }),
      work: v => ({ s: v.a * v.a, x: 12 * v.a * v.a }),
      explanation: S`The $x^4$ term is $x^2 \cdot \frac{(@ax)^2}{2}$, with coefficient $\frac{@s}{2}$. Multiply it by $4!$ to get $12 \cdot @s = @x$.`,
      slips: [
        [(v, w) => w.slash(v.s, 2), S`That is the coefficient of $x^4$. Multiply by $4!$ to get the derivative.`],
        [v => 24 * v.s, S`The square term of the exponential series has $2!$ below it.`]
      ]
    },
    {
      question: S`What is the coefficient of $x^4$ in the Maclaurin series of $\cos(@ax)$?`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 9) }),
      work: (v, w) => ({ f: w.frac(v.a ** 4, 24), x: v.a ** 4 / 24 }),
      accept: (v, w) => [w.slash(v.a ** 4, 24)],
      explanation: S`The term is $\frac{(@ax)^4}{4!}$, so the coefficient is $\frac{@a^4}{24} = @f$.`,
      slips: [
        [(v, w) => w.slash(-(v.a ** 4), 24), 'The fourth power term of the cosine series is positive.'],
        [(v, w) => w.slash(v.a ** 4, 4), S`The denominator is $4!$.`]
      ]
    },
    {
      question: S`Use $x - \frac{x^3}{3} + \frac{x^5}{5}$ to estimate $\arctan(@h)$. Give 4 decimals.`,
      first: { h: 0.5 },
      draw: r => ({ h: r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]) }),
      work: (v, w) => ({ x: w.round(v.h - v.h ** 3 / 3 + v.h ** 5 / 5, 4) }),
      explanation: S`$@h - \frac{@h^3}{3} + \frac{@h^5}{5} \approx @x$.`,
      check: v => Math.abs(v.x - (v.h - v.h ** 3 / 3 + v.h ** 5 / 5)) <= 0.00006,
      slips: [
        [(v, w) => w.round(v.h - v.h ** 3 / 3, 4), 'Add the fifth power term as well.'],
        [(v, w) => w.round(v.h - v.h ** 3 / 6 + v.h ** 5 / 120, 4), 'Those are the factorials of the sine series. This series divides by the power itself.']
      ]
    },
    {
      question: S`Use $x - \frac{x^2}{2}$, the start of the series of $\ln(1 + x)$, to estimate $\ln(@b)$.`,
      first: { h: 0.2 },
      draw: r => ({ h: r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, -0.1, -0.2, -0.3]) }),
      work: (v, w) => ({ b: w.round(1 + v.h, 1), q: w.round(v.h * v.h / 2, 3), x: w.round(v.h - v.h * v.h / 2, 3) }),
      explanation: S`Here $x = @h$, because @b equals $1 + x$. Then $x - \frac{x^2}{2}$ is $@h - @q = @x$.`,
      check: v => Math.abs(v.x - (v.h - v.h * v.h / 2)) < 1e-9,
      slips: [
        [(v, w) => w.round(v.h + v.h * v.h / 2, 3), 'The square term of this series is subtracted.'],
        [(v, w) => w.round(v.h - v.h * v.h, 3), 'The square term is divided by 2.']
      ]
    },
    {
      question: S`Use the series to find $\lim_{x \to 0} \frac{\ln(1 + @ax) - @ax}{x^2}$.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 14) }),
      work: (v, w) => ({ f: w.frac(-v.a * v.a, 2), x: -v.a * v.a / 2 }),
      accept: (v, w) => [...new Set([w.slash(-v.a * v.a, 2), String(v.x)])],
      explanation: S`The linear term of the logarithm cancels, and the next term is $-\frac{(@ax)^2}{2}$. The limit is $-\frac{@a^2}{2} = @f$.`,
      slips: [
        [(v, w) => w.slash(v.a * v.a, 2), 'The square term of the logarithm series is negative.'],
        [v => -v.a * v.a, 'The square term of the logarithm series is divided by 2.']
      ]
    },
    {
      question: S`Use the series to find $\lim_{x \to 0} \frac{@ax - \sin(@ax)}{x^3}$.`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 9) }),
      work: (v, w) => ({ f: w.frac(v.a ** 3, 6), x: v.a ** 3 / 6 }),
      accept: (v, w) => [w.slash(v.a ** 3, 6)],
      explanation: S`The linear terms cancel, and the cubic term of the sine leaves $\frac{(@ax)^3}{3!}$. The limit is $\frac{@a^3}{6} = @f$.`,
      slips: [
        [(v, w) => w.slash(-(v.a ** 3), 6), 'The sine is subtracted, so the sign of its cubic term changes.'],
        [v => v.a ** 3, S`The cubic term is divided by $3!$.`]
      ]
    }
  ];
})();
