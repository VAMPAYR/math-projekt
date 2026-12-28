/* Problems of Calculus 2B: Series, Applications, and Differential Equations that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs calculus2 tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};

  const sgn = (n, t = '') => `${n < 0 ? '-' : '+'} ${t && Math.abs(n) === 1 ? '' : Math.abs(n)}${t}`;
  const par = n => (n < 0 ? `(${n})` : String(n));
  const E = Math.E, PI = Math.PI;

  numbers['calculus2::integration-by-parts'] = [
    {
      question: S`$f$ has a continuous derivative, $f(1) = @a$, and $\int_0^1 f(x)\,dx = @c$. What is $\int_0^1 x f'(x)\,dx$?`,
      first: { a: 7, c: 3 },
      draw: r => ({ a: r.int(-9, 15), c: r.int(1, 12) }),
      work: (v, w) => ({ s: w.plus(-v.c), x: v.a - v.c }),
      when: v => v.a !== 0 && v.x !== 0,
      explanation: S`With $u = x$ and $dv = f'(x)\,dx$ you have $du = dx$ and $v = f(x)$. So $\int_0^1 x f'(x)\,dx = [x f(x)]_0^1 - \int_0^1 f(x)\,dx$. This is $@a @s = @x$.`,
      check: v => v.x === v.a - v.c,
      slips: [
        [v => -v.x, 'You subtracted in the wrong order. The boundary term comes first, and the integral of $f$ is subtracted from it.'],
        [v => v.a, 'That is only the boundary term. Subtract the integral of $f$.']
      ]
    },
    {
      question: S`For $\int x e^{@ax}\,dx$ take $u = x$ and $dv = e^{@ax}\,dx$. What is $v$, with constant $0$?`,
      first: { a: 4 },
      draw: r => ({ a: r.sign() * r.int(2, 9) }),
      work: (v, w) => ({ f: w.frac(1, v.a), x: 1 / v.a }),
      accept: v => { const n = Math.abs(v.a), m = v.a < 0 ? '-' : ''; return [`${m}e^(${v.a}x)/${n}`, `${m}(1/${n})e^(${v.a}x)`]; },
      explanation: S`$v = \int e^{@ax}\,dx = @f e^{@ax}$, because the derivative of the exponent is $@a$.`,
      check: v => Math.abs((Math.exp(v.a * 0.5001) - Math.exp(v.a * 0.4999)) / 0.0002 / v.a - Math.exp(v.a * 0.5)) < 1e-5 * Math.exp(v.a * 0.5),
      slips: [
        [v => `${v.a}e^(${v.a}x)`, 'That is the derivative. To get $v$, integrate $dv$.'],
        [v => `e^(${v.a}x)`, 'The exponent $@ax$ has the derivative $@a$. Divide by it.']
      ]
    },
    {
      question: S`Find $\int_0^1 @ax^2 e^x\,dx$. Give 3 decimals.`,
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 30) }),
      work: (v, w) => ({ x: w.round(v.a * (Math.E - 2), 3) }),
      explanation: S`Two rounds of parts give $\int x^2 e^x\,dx = (x^2 - 2x + 2)e^x + C$. So the value is $@a(e - 2) \approx @x$.`,
      check: v => Math.abs(v.a * (E - 2) - v.x) < 0.0006,
      slips: [
        [v => Math.round(v.a * Math.E * 1000) / 1000, S`That is only the boundary term $uv$. The integral of $v\,du$ still has to be subtracted.`],
        [v => Math.round(v.a * (Math.E - 1) * 1000) / 1000, S`The derivative of $x^2$ is $2x$, so the second integral carries the factor 2.`]
      ]
    },
    {
      question: S`In an integration by parts, $u = f(x)$ and $dv = dx$ give $uv = x f(x)$. If $f(@p) = @a$ and $f(@q) = @b$, what is $\left[x f(x)\right]_{@p}^{@q}$?`,
      first: { p: 2, q: 5, a: 3, b: 4 },
      draw: r => ({ p: r.int(1, 4), q: r.int(5, 9), a: r.int(-6, 9), b: r.int(-6, 9) }),
      work: v => ({ x: v.q * v.b - v.p * v.a, m: par(v.a), n: par(v.b) }),
      when: v => v.a !== 0 && v.b !== 0 && v.x !== 0 && v.x !== v.b - v.a,
      explanation: S`The bracket is the value at the upper limit minus the value at the lower limit: $@q \cdot @n - @p \cdot @m = @x$.`,
      slips: [
        [v => v.b - v.a, S`Those are the values of $f$ alone. Multiply each one by its $x$ first.`],
        [v => -v.x, 'You subtracted in the wrong order. The upper limit comes first.']
      ]
    },
    {
      question: S`Find $\int x e^{@ax}\,dx$.`,
      first: { a: 3 },
      draw: r => ({ a: r.sign() * r.int(2, 9) }),
      work: (v, w) => ({ f: w.frac(1, v.a), g: w.frac(1, v.a * v.a), m: v.a < 0 ? '-' : '', n: Math.abs(v.a) }),
      accept: v => { const n = Math.abs(v.a), q = v.a * v.a, e = `e^(${v.a}x)`; return v.a > 0 ? [`x${e}/${n} - ${e}/${q} + C`, `(x/${n} - 1/${q})${e} + C`, `(${n}x - 1)${e}/${q} + C`] : [`-x${e}/${n} - ${e}/${q} + C`, `(-x/${n} - 1/${q})${e} + C`, `-(${n}x + 1)${e}/${q} + C`]; },
      explanation: S`With $u = x$ and $dv = e^{@ax}\,dx$ you get $v = @f e^{@ax}$. The integral is $uv$ minus the integral of $v$, which gives $@m\frac{x}{@n}e^{@ax} - @g e^{@ax} + C$.`,
      check: v => { const F = x => (x / v.a - 1 / (v.a * v.a)) * Math.exp(v.a * x); return Math.abs((F(0.5001) - F(0.4999)) / 0.0002 - 0.5 * Math.exp(v.a * 0.5)) < 1e-4 * Math.exp(v.a * 0.5); },
      slips: [
        [v => `xe^(${v.a}x)/${v.a} - e^(${v.a}x)/${v.a} + C`, S`The second integral is again of an exponential, so it brings in the factor $@f$ a second time.`],
        [v => `xe^(${v.a}x) - e^(${v.a}x)/${v.a} + C`, S`Here $v$ is not $e^{@ax}$. Divide by the derivative of the exponent.`]
      ]
    },
    {
      question: S`Find $\int_1^{@a} \ln x\,dx$. Give 3 decimals.`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 25) }),
      work: (v, w) => ({ m: v.a - 1, x: w.round(v.a * Math.log(v.a) - v.a + 1, 3) }),
      explanation: S`An antiderivative is $x\ln x - x$. From 1 to @a this gives $@a\ln @a - @m \approx @x$.`,
      slips: [
        [v => Math.round((v.a * Math.log(v.a) - v.a) * 1000) / 1000, S`At the lower limit, $x\ln x - x$ equals $-1$. Subtract that value too.`],
        [v => Math.round(v.a * Math.log(v.a) * 1000) / 1000, S`That is only the term $uv$. Subtract the integral of $v\,du$.`]
      ]
    },
    {
      question: S`Find $\int (x @s)e^x\,dx$. Write the factor in front of $e^x$ as one sum.`,
      first: { a: 5 },
      draw: r => ({ a: r.sign() * r.int(2, 15) }),
      work: (v, w) => ({ s: w.plus(v.a), t: w.plus(v.a - 1) }),
      accept: v => [`(x ${sgn(v.a - 1)})e^x + C`, `xe^x ${sgn(v.a - 1, 'e^x')} + C`],
      explanation: S`With $u = x @s$ and $dv = e^x\,dx$: $(x @s)e^x - \int e^x\,dx = (x @t)e^x + C$.`,
      check: v => { const F = x => (x + v.a - 1) * Math.exp(x); return Math.abs((F(1.0001) - F(0.9999)) / 0.0002 - (1 + v.a) * E) < 1e-4; },
      slips: [
        [v => `(x ${sgn(v.a + 1)})e^x + C`, S`The second integral is subtracted: $uv - \int v\,du$.`],
        [v => `(x ${sgn(v.a)})e^x + C`, S`That is only $uv$. The integral of $v\,du$ still has to be subtracted.`]
      ]
    },
    {
      question: S`Find $\int_1^{@a} x \ln x\,dx$. Give 3 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 15) }),
      work: (v, w) => ({ h: w.frac(v.a * v.a, 2), q: w.frac(v.a * v.a - 1, 4), x: w.round(v.a * v.a / 2 * Math.log(v.a) - (v.a * v.a - 1) / 4, 3) }),
      explanation: S`With $u = \ln x$ and $dv = x\,dx$, an antiderivative is $\frac{x^2}{2}\ln x - \frac{x^2}{4}$. From 1 to @a this gives $@h\ln @a - @q \approx @x$.`,
      slips: [
        [v => Math.round(v.a * v.a / 2 * Math.log(v.a) * 1000) / 1000, S`That is only the term $uv$. Subtract the integral of $v\,du$.`],
        [v => Math.round((v.a * v.a / 2 * Math.log(v.a) - v.a * v.a / 4) * 1000) / 1000, S`The lower limit counts too: at $x = 1$ the antiderivative equals $-\frac{1}{4}$.`]
      ]
    },
    {
      question: S`Find $\int_0^{\pi/2} @ax \cos x\,dx$. Give 3 decimals.`,
      first: { a: 4 },
      draw: r => ({ a: r.int(2, 30) }),
      work: (v, w) => ({ x: w.round(v.a * (Math.PI / 2 - 1), 3) }),
      explanation: S`An antiderivative of $x\cos x$ is $x\sin x + \cos x$. So the value is $@a\left(\frac{\pi}{2} - 1\right) \approx @x$.`,
      slips: [
        [v => Math.round(v.a * PI / 2 * 1000) / 1000, S`That is only the term $uv$. Subtract $\int v\,du$.`],
        [v => Math.round(v.a * (PI / 2 + 1) * 1000) / 1000, S`Check the sign. Here $v = \sin x$, and the integral of $v\,du$ is subtracted.`]
      ]
    },
    {
      question: S`For $\int x \cos(@ax)\,dx$ take $u = x$ and $dv = \cos(@ax)\,dx$. What is $v$, with constant $0$?`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 15) }),
      work: (v, w) => ({ f: w.frac(1, v.a), x: 1 / v.a }),
      accept: v => [`sin(${v.a}x)/${v.a}`, `(1/${v.a})sin(${v.a}x)`],
      explanation: S`$v = \int \cos(@ax)\,dx = @f\sin(@ax)$, because the derivative of $@ax$ is @a.`,
      check: v => Math.abs((Math.sin(v.a * 0.5001) - Math.sin(v.a * 0.4999)) / 0.0002 / v.a - Math.cos(v.a * 0.5)) < 1e-5,
      slips: [
        [v => `-${v.a}sin(${v.a}x)`, 'That is the derivative of $dv$. To get $v$, integrate.'],
        [v => `sin(${v.a}x)`, 'The inside $@ax$ has the derivative @a. Divide by it.']
      ]
    },
    {
      question: S`Find $\int_0^{\pi} @a e^x \sin x\,dx$. Give 2 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ x: w.round(v.a * (Math.exp(Math.PI) + 1) / 2, 2) }),
      explanation: S`Two rounds of parts give $\int e^x \sin x\,dx = \frac{1}{2}e^x(\sin x - \cos x) + C$. So the value is $@a \cdot \frac{e^{\pi} + 1}{2} \approx @x$.`,
      slips: [
        [v => Math.round(v.a * (Math.exp(PI) + 1) * 100) / 100, 'The same integral stands on both sides after two rounds. Add it over, and then divide by 2.'],
        [v => Math.round(v.a * (Math.exp(PI) - 1) / 2 * 100) / 100, S`Check the lower limit: $\cos 0 = 1$, and subtracting a negative value adds it.`]
      ]
    },
    {
      question: S`Let $I_n = \int_0^{\pi/2} \sin^n x\,dx$. Integration by parts gives $I_n = \frac{n-1}{n} I_{n-2}$ for $n \ge 2$. What is $\frac{I_{@n}}{I_{@m}}$?`,
      first: { n: 8 },
      draw: r => ({ n: r.int(5, 20) }),
      work: (v, w) => { const p = (v.n - 1) * (v.n - 3), q = v.n * (v.n - 2); return { m: v.n - 4, k: v.n - 2, a: v.n - 1, b: v.n - 3, f: w.frac(p, q), x: p / q }; },
      accept: (v, w) => [w.slash((v.n - 1) * (v.n - 3), v.n * (v.n - 2))],
      explanation: S`$I_{@n} = \frac{@a}{@n} I_{@k}$ and $I_{@k} = \frac{@b}{@k} I_{@m}$. So the ratio is $\frac{@a}{@n} \cdot \frac{@b}{@k} = @f$.`,
      check: v => Math.abs(v.x - (v.a * v.b) / (v.n * v.k)) < 1e-12,
      slips: [
        [v => (v.n - 1) / v.n, S`That is the step from $I_{@k}$ to $I_{@n}$. One more step comes from $I_{@m}$.`],
        [v => (v.n - 3) / (v.n - 2), S`That is the step from $I_{@m}$ to $I_{@k}$. One more step leads to $I_{@n}$.`]
      ]
    },
    {
      question: S`Find $\int_0^{@a} x e^{-x}\,dx$. Give 4 decimals.`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 7) }),
      work: (v, w) => ({ m: v.a + 1, x: w.round(1 - (v.a + 1) * Math.exp(-v.a), 4) }),
      explanation: S`An antiderivative is $-(x + 1)e^{-x}$. From 0 to @a this gives $1 - @me^{-@a} \approx @x$.`,
      slips: [
        [v => Math.round(-v.a * Math.exp(-v.a) * 1e4) / 1e4, S`That is only the term $uv$. The integral of $v\,du$ is still missing.`],
        [v => Math.round((1 - Math.exp(-v.a)) * 1e4) / 1e4, S`That is the integral of $e^{-x}$ alone. The factor $x$ calls for integration by parts.`]
      ]
    },
    {
      question: S`For an integration by parts you choose $u = @ax @s$. Then $du = k\,dx$. What is $k$?`,
      first: { a: 3, b: 7 },
      draw: r => ({ a: r.sign() * r.int(2, 15), b: r.sign() * r.int(1, 20) }),
      work: (v, w) => ({ s: w.plus(v.b), x: v.a }),
      when: v => v.a !== v.b,
      explanation: S`$du$ is the derivative of $u$ times $dx$. The derivative of $@ax @s$ is $@a$, so $k = @a$.`,
      check: v => v.x === v.a,
      slips: [
        [v => v.b, S`The constant term has the derivative 0. Look at the term with $x$.`],
        [v => v.a + v.b, 'The two numbers do not add here. Differentiate each term of $u$.']
      ]
    },
    {
      question: S`Find $\int_0^1 @a \arctan x\,dx$. Give 3 decimals.`,
      first: { a: 6 },
      draw: r => ({ a: r.int(2, 30) }),
      work: (v, w) => ({ x: w.round(v.a * (Math.PI / 4 - Math.log(2) / 2), 3) }),
      explanation: S`An antiderivative of $\arctan x$ is $x\arctan x - \frac{1}{2}\ln(1 + x^2)$. So the value is $@a\left(\frac{\pi}{4} - \frac{\ln 2}{2}\right) \approx @x$.`,
      slips: [
        [v => Math.round(v.a * PI / 4 * 1000) / 1000, S`That is only the term $uv$. Subtract $\int v\,du = \int_0^1 \frac{@ax}{1 + x^2}\,dx$.`],
        [v => Math.round(v.a * (PI / 4 - Math.log(2)) * 1000) / 1000, S`The integral of $\frac{x}{1 + x^2}$ is $\frac{1}{2}\ln(1 + x^2)$. The factor one half is missing.`]
      ]
    },
    {
      question: S`Find $\int x \sin(@ax)\,dx$.`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 12) }),
      work: v => ({ q: v.a * v.a }),
      accept: v => [`-xcos(${v.a}x)/${v.a} + sin(${v.a}x)/${v.q} + C`, `(sin(${v.a}x) - ${v.a}xcos(${v.a}x))/${v.q} + C`],
      explanation: S`With $u = x$ and $v = -\frac{1}{@a}\cos(@ax)$ the integral is $-\frac{x}{@a}\cos(@ax) + \frac{1}{@q}\sin(@ax) + C$.`,
      check: v => { const F = x => -x * Math.cos(v.a * x) / v.a + Math.sin(v.a * x) / v.q; return Math.abs((F(0.7001) - F(0.6999)) / 0.0002 - 0.7 * Math.sin(v.a * 0.7)) < 1e-5; },
      slips: [
        [v => `xcos(${v.a}x)/${v.a} - sin(${v.a}x)/${v.q} + C`, S`With $dv = \sin(@ax)\,dx$, the function $v$ has a minus sign.`],
        [v => `-xcos(${v.a}x)/${v.a} - sin(${v.a}x)/${v.q} + C`, S`In $uv - \int v\,du$ the two minus signs make the second term positive.`]
      ]
    },
    {
      question: S`$\int (x^2 @s)e^x\,dx = (x^2 + Ax + B)e^x + C$. What is $B$?`,
      first: { a: 5 },
      draw: r => ({ a: r.sign() * r.int(3, 20) }),
      work: v => ({ s: sgn(v.a, 'x'), m: v.a - 2, x: 2 - v.a }),
      explanation: S`The derivative of the right side is $(x^2 + (A + 2)x + A + B)e^x$. So $A + 2 = @a$ and $A + B = 0$. This gives $A = @m$ and $B = @x$.`,
      check: v => v.m + 2 === v.a && v.m + v.x === 0,
      slips: [
        [v => v.m, S`That is $A$. Now use the terms without $x$ to find $B$.`],
        [v => 2, S`That is $B$ for $x^2 e^x$ alone. The term with $x$ adds its own part.`]
      ]
    },
    {
      question: S`In an integration by parts, $\left[uv\right]_a^b = @p$ and $\int_a^b v\,du = @q$. What is $\int_a^b u\,dv$?`,
      first: { p: 12, q: 5 },
      draw: r => ({ p: r.sign() * r.int(2, 30), q: r.sign() * r.int(2, 30) }),
      work: (v, w) => ({ s: w.plus(-v.q), x: v.p - v.q }),
      when: v => v.p !== v.q && v.x !== 0,
      explanation: S`The formula is $\int_a^b u\,dv = \left[uv\right]_a^b - \int_a^b v\,du$. So the value is $@p @s = @x$.`,
      check: v => v.x === v.p - v.q,
      slips: [
        [v => v.p + v.q, 'The formula subtracts the second integral from the boundary term.'],
        [v => v.q - v.p, S`You subtracted in the wrong order. The term $uv$ comes first.`]
      ]
    },
    {
      question: S`A business receives income at the rate of $@at$ dollars per year, where $t$ is the time in years. With a continuous interest rate of @p% per year, the present value of the income of the first @T years is $\int_0^{@T} @at e^{-@r t}\,dt$. Find it in dollars, to 2 decimals.`,
      first: { a: 1000, p: 5, T: 10 },
      draw: r => ({ a: 100 * r.int(1, 20), p: r.int(2, 9), T: r.int(3, 15) }),
      work: (v, w) => { const k = v.p / 100; return { r: k, m: w.round(1 + k * v.T, 2), k: w.round(k * v.T, 2), s: w.round(k * k, 4), x: w.round(v.a * (1 - (1 + k * v.T) * Math.exp(-k * v.T)) / (k * k), 2) }; },
      explanation: S`Integration by parts gives $\frac{@a}{@s}\left(1 - @me^{-@k}\right) \approx @x$ dollars.`,
      check: v => { let s = 0; const h = v.T / 2000; for (let i = 0; i < 2000; i++) { const t = (i + 0.5) * h; s += v.a * t * Math.exp(-v.r * t) * h; } return Math.abs(s - v.x) < 0.05; },
      slips: [
        [v => v.a * v.T * v.T / 2, 'That is the income without any discount. Each part of the income is multiplied by the exponential factor.'],
        [v => Math.round(v.a * (1 - Math.exp(-v.r * v.T)) / v.r * 100) / 100, S`That treats the rate as constant. The rate grows with $t$, so integrate by parts.`]
      ]
    },
    {
      question: S`For $\int x^{@n} \ln x\,dx$ take $u = \ln x$ and $dv = x^{@n}\,dx$. What is $v$, with constant $0$?`,
      first: { n: 4 },
      draw: r => ({ n: r.int(2, 15) }),
      work: v => ({ m: v.n + 1, x: 1 / (v.n + 1) }),
      accept: v => [`x^${v.m}/${v.m}`, `(1/${v.m})x^${v.m}`],
      explanation: S`$v = \int x^{@n}\,dx = \frac{x^{@m}}{@m}$.`,
      check: v => Math.abs(Math.pow(1.0001, v.m) / v.m - Math.pow(0.9999, v.m) / v.m - 0.0002) < 1e-7,
      slips: [
        [v => `${v.n}x^${v.n - 1}`, 'That is the derivative. To get $v$, integrate $dv$.'],
        [v => `x^${v.m}`, 'Raise the power by one, and then divide by the new power.']
      ]
    },
    {
      question: S`Find $\int_0^{\infty} @ax^2 e^{-@bx}\,dx$.`,
      first: { a: 5, b: 3 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 9) }),
      work: (v, w) => ({ c: v.b * v.b * v.b, d: 2 * v.a, f: w.frac(2 * v.a, v.b ** 3), x: 2 * v.a / v.b ** 3 }),
      accept: (v, w) => [w.slash(2 * v.a, v.b ** 3)],
      explanation: S`Two rounds of parts give $\int_0^{\infty} x^2 e^{-@bx}\,dx = \frac{2}{@c}$. So the value is $@a \cdot \frac{2}{@c} = @f$.`,
      slips: [
        [v => v.a / v.b ** 3, S`The derivative of $x^2$ is $2x$. That factor 2 is missing.`],
        [v => 2 * v.a / v.b ** 2, S`Each integration of $e^{-@bx}$ brings in a factor $\frac{1}{@b}$, and there are three of them.`]
      ]
    },
    {
      question: S`Find $\int_0^1 x(1 - x)^{@n}\,dx$.`,
      first: { n: 5 },
      draw: r => ({ n: r.int(3, 20) }),
      work: v => ({ m: v.n + 1, k: v.n + 2, d: (v.n + 1) * (v.n + 2), x: 1 / ((v.n + 1) * (v.n + 2)) }),
      accept: (v, w) => [w.slash(1, v.d)],
      explanation: S`With $u = x$ and $v = -\frac{(1 - x)^{@m}}{@m}$ the boundary term is 0. What remains is $\frac{1}{@m} \cdot \frac{1}{@k} = \frac{1}{@d}$.`,
      slips: [
        [v => 1 / v.m, S`That is the integral of $(1 - x)^{@n}$ alone. The factor $x$ adds one more step.`],
        [v => 1 / (v.m * v.m), S`The second integral has the power @m, so integrating it divides by @k.`]
      ]
    },
    {
      question: S`Find $\int_1^e @a x^2 \ln x\,dx$. Give 3 decimals.`,
      first: { a: 7 },
      draw: r => ({ a: r.int(2, 40) }),
      work: (v, w) => ({ x: w.round(v.a * (2 * E ** 3 + 1) / 9, 3) }),
      explanation: S`With $u = \ln x$ an antiderivative of $x^2\ln x$ is $\frac{x^3\ln x}{3} - \frac{x^3}{9}$. It equals $\frac{2e^3}{9}$ at $e$ and $-\frac{1}{9}$ at 1. So the value is $@a \cdot \frac{2e^3 + 1}{9} \approx @x$.`,
      check: v => { const F = x => x ** 3 * Math.log(x) / 3 - x ** 3 / 9; return Math.abs((F(2.001) - F(1.999)) / 0.002 - 4 * Math.log(2)) < 1e-4 && Math.abs(v.a * (F(E) - F(1)) - v.x) < 0.0006; },
      slips: [
        [v => Math.round(v.a * E ** 3 / 3 * 1000) / 1000, S`That is only the term $uv$. Subtract $\int v\,du$.`],
        [v => Math.round(v.a * 2 * E ** 3 / 9 * 1000) / 1000, S`At the lower limit the antiderivative equals $-\frac{1}{9}$. Subtract that value too.`]
      ]
    },
    {
      question: S`Find $\int \ln(@ax)\,dx$ for $x \gt 0$.`,
      first: { a: 5 },
      draw: r => ({ a: r.int(2, 30) }),
      work: v => ({}),
      accept: v => [`xln(${v.a}x) - x + C`, `x(ln(${v.a}x) - 1) + C`],
      explanation: S`With $u = \ln(@ax)$ you have $du = \frac{1}{x}\,dx$. So the integral is $x\ln(@ax) - \int 1\,dx$, which is $x\ln(@ax) - x + C$.`,
      check: v => { const F = x => x * Math.log(v.a * x) - x; return Math.abs((F(1.0001) - F(0.9999)) / 0.0002 - Math.log(v.a)) < 1e-6; },
      slips: [
        [v => `xln(${v.a}x) - ${v.a}x + C`, S`The derivative of $\ln(@ax)$ is $\frac{1}{x}$. By the chain rule the factor @a cancels.`],
        [v => `1/x + C`, S`That comes from differentiating. Integrate by parts with $dv = dx$.`]
      ]
    },
    {
      question: S`$f$ has a continuous second derivative, $f(0) = @a$, $f(2) = @b$, and $f'(2) = @c$. What is $\int_0^2 x f''(x)\,dx$?`,
      first: { a: 1, b: 7, c: 5 },
      draw: r => ({ a: r.sign() * r.int(1, 9), b: r.int(-9, 15), c: r.int(-6, 12) }),
      work: v => ({ x: 2 * v.c - v.b + v.a, m: par(v.a), n: par(v.b), k: par(v.c) }),
      when: v => v.c !== 0 && v.a !== v.b && v.x !== 0,
      explanation: S`Parts give $[x f'(x)]_0^2 - \int_0^2 f'(x)\,dx = 2f'(2) - (f(2) - f(0))$. This is $2 \cdot @k - (@n - @m) = @x$.`,
      check: v => v.x === 2 * v.c - (v.b - v.a),
      slips: [
        [v => 2 * v.c, S`That is only the boundary term. Subtract the integral of $f'$.`],
        [v => 2 * v.c - v.b - v.a, S`The integral of $f'$ is $f(2) - f(0)$. Subtracting it changes both signs.`]
      ]
    },
    {
      question: S`Find $\int_0^1 @ax e^{2x}\,dx$. Give 3 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 25) }),
      work: (v, w) => ({ x: w.round(v.a * (Math.E * Math.E + 1) / 4, 3) }),
      explanation: S`An antiderivative of $x e^{2x}$ is $\frac{x}{2}e^{2x} - \frac{1}{4}e^{2x}$. So the value is $@a \cdot \frac{e^2 + 1}{4} \approx @x$.`,
      slips: [
        [v => Math.round(v.a * E * E / 2 * 1000) / 1000, S`That is only the term $uv$. Subtract $\int v\,du$.`],
        [v => Math.round(v.a * (E * E - 1) / 4 * 1000) / 1000, S`Check the lower limit: the antiderivative is negative at $x = 0$, and subtracting it adds.`]
      ]
    },
    {
      question: S`A cart rolls with velocity $v(t) = @at^2 e^{-t}$ m/s, with $t$ in seconds. How far does it travel in the first @T seconds? Give the distance in meters to 3 decimals.`,
      first: { a: 5, T: 3 },
      draw: r => ({ a: r.int(3, 12), T: r.int(2, 7) }),
      work: (v, w) => ({ k: v.T * v.T + 2 * v.T + 2, x: w.round(v.a * (2 - (v.T * v.T + 2 * v.T + 2) * Math.exp(-v.T)), 3) }),
      explanation: S`An antiderivative of $t^2 e^{-t}$ is $-(t^2 + 2t + 2)e^{-t}$. From 0 to @T this gives the distance $@a\left(2 - @ke^{-@T}\right) \approx @x$ meters.`,
      slips: [
        [v => Math.round(v.a * v.T * v.T * Math.exp(-v.T) * 1000) / 1000, S`That is the velocity at $t = @T$. The distance is the integral of the velocity.`],
        [v => 2 * v.a, S`That is the distance over all time $t \ge 0$. Stop at $t = @T$.`]
      ]
    },
    {
      question: S`Find $\int_0^1 (@ax + @b)e^x\,dx$. Give 3 decimals.`,
      first: { a: 2, b: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 12) }),
      work: (v, w) => ({ s: w.plus(v.b - v.a), t: w.plus(v.a - v.b), k: w.lead(v.b), x: w.round(v.b * (Math.E - 1) + v.a, 3) }),
      when: v => v.a !== v.b,
      explanation: S`An antiderivative is $(@ax @s)e^x$. From 0 to 1 this gives $@ke @t \approx @x$.`,
      check: v => Math.abs(v.b * (E - 1) + v.a - v.x) < 0.0006,
      slips: [
        [v => Math.round(((v.a + v.b) * E - v.b) * 1000) / 1000, S`That is only the term $uv$. Subtract $\int v\,du$.`],
        [v => Math.round(v.b * (E - 1) * 1000) / 1000, S`The second integral is $@a(e - 1)$. Evaluate it at both limits.`]
      ]
    },
    {
      question: S`Find $\int_1^{@a} (\ln x)^2\,dx$. Give 3 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ d: 2 * v.a, m: 2 * v.a - 2, x: w.round(v.a * Math.log(v.a) ** 2 - 2 * v.a * Math.log(v.a) + 2 * v.a - 2, 3) }),
      explanation: S`Two rounds of parts give the antiderivative $x(\ln x)^2 - 2x\ln x + 2x$. From 1 to @a this gives $@a(\ln @a)^2 - @d\ln @a + @m \approx @x$.`,
      slips: [
        [v => Math.round(v.a * Math.log(v.a) ** 2 * 1000) / 1000, S`That is only the term $uv$. The integral of $v\,du$ is still missing.`],
        [v => Math.round((v.a * Math.log(v.a) ** 2 - 2 * v.a * Math.log(v.a) + 2 * v.a) * 1000) / 1000, S`At $x = 1$ the antiderivative equals 2. Subtract that value.`]
      ]
    },
    {
      question: S`A drug leaves the blood so that its concentration is $c(t) = @ate^{-t/@k}$ mg/L, $t$ in hours. Find the total exposure $\int_0^\infty c(t)\,dt$ in mg·h/L.`,
      first: { a: 5, k: 2 },
      draw: r => ({ a: r.int(2, 15), k: r.int(2, 6) }),
      work: v => ({ q: v.k * v.k, x: v.a * v.k * v.k }),
      explanation: S`$@a\int_0^\infty te^{-t/@k}\,dt = @a \cdot @q = @x$. The boundary term vanishes because the exponential wins.`,
      slips: [
        [v => v.a * v.k, S`Integrating $e^{-t/@k}$ multiplies by @k, and you do it twice.`],
        [v => v.q, 'That is the integral without the factor in front. Multiply by it.']
      ]
    }
  ];

  numbers['calculus2::sequences'] = [
    {
      question: S`Find $a_1$ of the geometric sequence: $?,\ @b,\ @c,\ @d$`,
      first: { x: 2, r: 3 },
      draw: r => ({ x: r.int(2, 9), r: r.int(2, 5) }),
      work: v => ({ b: v.x * v.r, c: v.x * v.r ** 2, d: v.x * v.r ** 3 }),
      when: v => v.x !== v.r,
      explanation: S`$r = @c/@b = @r$. $a_1 = @b/@r = @x$.`,
      slips: [
        [v => 2 * v.b - v.c, 'You used a common difference. Here each term is multiplied by the same number.'],
        [v => v.r, 'That is the common ratio. Divide the first term that is shown by it.']
      ]
    },
    {
      question: S`Sum of first @n terms of $1, 2, 3, \ldots, @n$:`,
      first: { n: 50 },
      draw: r => ({ n: 2 * r.int(5, 100) }),
      work: v => ({ x: v.n * (v.n + 1) / 2 }),
      explanation: S`$S = \frac{@n}{2}(1 + @n) = @x$.`,
      slips: [
        [v => v.n * v.n / 2, 'Use the average of the first and the last term. The first term belongs in it.'],
        [v => v.n * (v.n + 1), 'Each pair is counted twice this way. Divide by 2.']
      ]
    },
    {
      question: S`$\lim_{n \to \infty} \frac{@an + @b}{n + @c} =$?`,
      first: { a: 3, b: 1, c: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 12), c: r.int(2, 12) }),
      work: v => ({ x: v.a }),
      when: v => v.b !== v.a * v.c,
      explanation: S`Divide top and bottom by $n$: $\frac{@a + @b/n}{1 + @c/n} \to @x$.`,
      check: v => v.x === v.a,
      slips: [
        [v => v.b / v.c, S`That is the value at $n = 0$. Look at large $n$.`],
        [v => 0, S`Top and bottom grow at the same rate. Divide both by $n$.`]
      ]
    },
    {
      question: S`The @kth term of the sequence $a_n = @an + @b$ is:`,
      first: { k: 5, a: 2, b: 1 },
      draw: r => ({ k: r.int(4, 20), a: r.int(2, 9), b: r.int(1, 12) }),
      work: v => ({ x: v.a * v.k + v.b }),
      explanation: S`$a_{@k} = @a(@k) + @b = @x$.`,
      slips: [
        [v => v.a + v.b, S`That is $a_1$. Put $n = @k$ into the formula.`],
        [v => v.a * v.k, 'The constant term belongs to every term of the sequence. Add it.']
      ]
    },
    {
      question: S`Sum of infinite geometric series: $@r + 1 + 1/@r + 1/@q + \cdots =$?`,
      first: { r: 3 },
      draw: r => ({ r: r.int(2, 15) }),
      work: (v, w) => ({ q: v.r * v.r, m: v.r - 1, f: w.frac(v.r * v.r, v.r - 1), x: v.r * v.r / (v.r - 1) }),
      accept: (v, w) => { const x = v.r * v.r / (v.r - 1), s = w.slash(v.r * v.r, v.r - 1); return String(x).length <= 6 && String(x) !== s ? [String(x), s] : [s]; },
      explanation: S`$a = @r$ and the ratio is $1/@r$. $S = \frac{a}{1 - 1/@r} = @f$.`,
      check: v => { let s = 0; for (let n = 0; n < 80; n++) s += v.r * v.r ** -n; return Math.abs(s - v.x) < 1e-9; },
      slips: [
        [v => v.r / (v.r - 1), S`The first term is @r. It goes into the numerator of $\frac{a}{1 - r}$.`],
        [v => v.r * v.r / (v.r + 1), S`In $\frac{a}{1 - r}$ the ratio is subtracted from 1.`]
      ]
    },
    {
      question: S`The @kth term of $a_n = n^2$:`,
      first: { k: 10 },
      draw: r => ({ k: r.int(6, 20) }),
      work: v => ({ x: v.k * v.k }),
      explanation: S`$a_{@k} = @k^2 = @x$.`,
      slips: [
        [v => 2 * v.k, S`The square means $@k$ times $@k$.`],
        [v => (v.k - 1) ** 2, S`The first term has $n = 1$, so the @kth term has $n = @k$.`]
      ]
    },
    {
      question: S`First 4 terms of $a_n = @a^n$:`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 12) }),
      work: v => ({ b: v.a ** 2, c: v.a ** 3, d: v.a ** 4 }),
      accept: v => [`${v.a},${v.b},${v.c},${v.d}`, `${v.a}, ${v.b}, ${v.c}, ${v.d}`],
      explanation: S`$a_1 = @a$, $@a^2 = @b$, $@a^3 = @c$, $@a^4 = @d$.`,
      check: v => v.d === v.a ** 4,
      slips: [
        [v => `1,${v.a},${v.b},${v.c}`, S`The first term has $n = 1$. Start the list there.`],
        [v => `${v.a},${2 * v.a},${3 * v.a},${4 * v.a}`, S`The letter $n$ is the exponent. Raise the base to each power.`]
      ]
    },
    {
      question: S`Sum of first 5 terms of $a_n = @a(0.5)^{n-1}$:`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 40) }),
      work: v => ({ x: 31 * v.a / 16 }),
      accept: (v, w) => [String(v.x), w.slash(31 * v.a, 16)],
      explanation: S`$S_5 = @a \cdot \frac{1 - 0.5^5}{1 - 0.5} = @a \cdot \frac{0.96875}{0.5} = @x$.`,
      slips: [
        [v => 2 * v.a, 'That is the sum of all the terms without end. Only five are added.'],
        [v => v.a / 16, 'That is the fifth term alone. Add all five terms.']
      ]
    },
    {
      question: S`In an arithmetic sequence, $a_{@i} = @p$ and $a_{@j} = @q$. What is the common difference?`,
      first: { i: 3, k: 4, d: 5, c: 2 },
      draw: r => ({ i: r.int(2, 6), k: r.int(3, 9), d: r.sign() * r.int(2, 9), c: r.int(-10, 20) }),
      work: v => ({ j: v.i + v.k, p: v.c + (v.i - 1) * v.d, q: v.c + (v.i + v.k - 1) * v.d, x: v.d }),
      explanation: S`From term @i to term @j there are @k steps. So $d = \frac{a_{@j} - a_{@i}}{@k} = @x$.`,
      check: v => v.q - v.p === v.k * v.x,
      slips: [
        [v => v.q - v.p, 'That is the change over all the steps between the two terms. Divide by the number of steps.'],
        [v => (v.q - v.p) / (v.k + 1), S`Count the steps again: from term @i to term @j there are $@j - @i$ of them.`]
      ]
    },
    {
      question: S`The sequence with $a_1 = @c$ and $a_{n+1} = \sqrt{a_n + @b}$ converges. What is its limit?`,
      first: { L: 3, c: 1 },
      draw: r => ({ L: r.int(3, 15), c: r.int(1, 9) }),
      work: v => ({ b: v.L * v.L - v.L, x: v.L, m: v.L - 1 }),
      when: v => v.c !== v.L,
      explanation: S`The limit satisfies $L = \sqrt{L + @b}$, so $L^2 - L - @b = 0$ and $(L - @x)(L + @m) = 0$. The terms are positive, so $L = @x$.`,
      check: v => { let a = v.c; for (let i = 0; i < 100; i++) a = Math.sqrt(a + v.b); return Math.abs(a - v.x) < 1e-9; },
      slips: [
        [v => 1 - v.L, 'That root is negative. The terms are square roots, so the limit cannot be negative.'],
        [v => v.b, S`Set $L = \sqrt{L + @b}$, square both sides, and solve for $L$.`]
      ]
    },
    {
      question: S`In this sequence each term is the sum of the two terms before it: $@a, @b, @c, @d, @e, \ldots$ What is the next term?`,
      first: { a: 2, b: 5 },
      draw: r => ({ a: r.int(1, 12), b: r.int(2, 12) }),
      work: v => ({ c: v.a + v.b, d: v.a + 2 * v.b, e: 2 * v.a + 3 * v.b, x: 3 * v.a + 5 * v.b }),
      explanation: S`The next term is the sum of the last two: $@d + @e = @x$.`,
      slips: [
        [v => 2 * v.e, 'Do not double the last term. Add the last two terms.'],
        [v => 2 * v.e - v.d, 'The differences are not constant here. Add the last two terms.']
      ]
    },
    {
      question: S`Find $\lim_{n \to \infty} \left(1 @s \frac{@m}{n}\right)^n$. Give 3 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.pick([-4, -3, -2.5, -2, -1.5, -0.5, 0.5, 1.5, 2, 2.5, 3, 3.5, 4]) }),
      work: (v, w) => ({ s: v.a < 0 ? '-' : '+', m: Math.abs(v.a), x: w.round(Math.exp(v.a), 3) }),
      explanation: S`$\left(1 + \frac{a}{n}\right)^n$ tends to $e^a$. Here $a = @a$, so the limit is $e^{@a} \approx @x$.`,
      slips: [
        [v => 1, 'The base tends to 1 while the exponent grows, so the result need not be 1.'],
        [v => 2.718, S`That is the limit of $\left(1 + \frac{1}{n}\right)^n$. The number over $n$ changes the exponent of $e$.`]
      ]
    },
    {
      question: S`Find $\lim_{n \to \infty} \left(\sqrt{n^2 + @an} - n\right)$.`,
      first: { a: 6 },
      draw: r => ({ a: r.int(2, 40) }),
      work: v => ({ x: v.a / 2 }),
      accept: (v, w) => [String(v.x), w.slash(v.a, 2)],
      explanation: S`Multiply and divide by $\sqrt{n^2 + @an} + n$. This gives $\frac{@an}{\sqrt{n^2 + @an} + n}$, which tends to $\frac{@a}{2} = @x$.`,
      slips: [
        [v => v.a, S`In the denominator both terms grow like $n$, so their sum grows like $2n$.`],
        [v => 0, 'Two large terms do not cancel here. Multiply by the conjugate.']
      ]
    },
    {
      question: S`Find $\lim_{n \to \infty} \frac{@an^2 + @b}{@cn^2 + @dn}$.`,
      first: { a: 6, b: 5, c: 4, d: 7 },
      draw: r => ({ a: r.int(2, 12), b: r.int(1, 12), c: r.int(2, 9), d: r.int(2, 9) }),
      work: (v, w) => ({ f: w.frac(v.a, v.c), x: v.a / v.c }),
      when: v => v.a !== v.c,
      accept: (v, w) => [w.slash(v.a, v.c)],
      explanation: S`Divide top and bottom by $n^2$. The other terms tend to 0, so the limit is $@f$.`,
      check: v => Math.abs((v.a * 1e14 + v.b) / (v.c * 1e14 + v.d * 1e7) - v.x) < 1e-5,
      slips: [
        [v => v.b / v.d, S`Those are the lower terms. For large $n$ the terms with $n^2$ decide.`],
        [v => v.c / v.a, 'You turned the fraction over. The number from the top stays on top.']
      ]
    },
    {
      question: S`In the arithmetic sequence $@a, @b, @c, \ldots$, which term equals @N? Give its position $n$.`,
      first: { a: 4, d: 7, x: 30 },
      draw: r => ({ a: r.int(1, 20), d: r.int(2, 12), x: r.int(12, 90) }),
      work: v => ({ b: v.a + v.d, c: v.a + 2 * v.d, N: v.a + (v.x - 1) * v.d, m: v.x - 1 }),
      when: v => v.a !== v.d,
      explanation: S`The difference is @d, so $@a + (n - 1) \cdot @d = @N$. This gives $n - 1 = @m$ and $n = @x$.`,
      check: v => v.a + (v.x - 1) * v.d === v.N,
      slips: [
        [v => v.x - 1, 'That is the number of steps from the first term. The first term counts too.'],
        [v => v.N / v.d, 'Subtract the first term before you divide by the difference.']
      ]
    },
    {
      question: S`$a_n = @L @t \frac{@c}{n}$. Find the smallest whole number $N$ such that every term after $a_N$ is closer to @L than @e.`,
      first: { L: 3, c: 2, e: 0.01, s: 1 },
      draw: r => ({ L: r.int(1, 12), c: r.int(2, 15), e: r.pick([0.1, 0.05, 0.02, 0.01, 0.002]), s: r.sign() }),
      work: v => ({ t: v.s > 0 ? '+' : '-', x: Math.round(v.c / v.e) }),
      explanation: S`The distance from @L is $\frac{@c}{n}$. It is smaller than @e when $n \gt \frac{@c}{@e} = @x$. So $N = @x$.`,
      check: v => v.c / (v.x + 1) < v.e && v.c / v.x >= v.e - 1e-12,
      slips: [
        [v => v.x + 1, S`That is the first term that is close enough. Every term after $a_N$ counts, so $N$ can be one less.`],
        [v => v.x - 1, S`Test the term right after your $N$. Its distance from the limit is still not below the bound.`]
      ]
    },
    {
      question: S`A geometric sequence has first term @a and common ratio @r. What is its @kth term?`,
      first: { a: 5, r: 2, k: 6 },
      draw: r => ({ a: r.int(2, 9), r: r.int(2, 3), k: r.int(4, 7) }),
      work: v => ({ m: v.k - 1, x: v.a * v.r ** (v.k - 1) }),
      explanation: S`$a_{@k} = @a \cdot @r^{@m} = @x$.`,
      slips: [
        [v => v.a * v.r ** v.k, 'The first term has no factor of the ratio yet. Count the steps from the first term.'],
        [v => v.a + v.m * v.r, 'You added the ratio. In a geometric sequence you multiply by it.']
      ]
    },
    {
      question: S`The sum of the first $n$ terms of a sequence is $S_n = n^2 + @an$ for every $n \ge 1$. What is the single term $a_{@k}$?`,
      first: { a: 3, k: 10 },
      draw: r => ({ a: r.int(2, 15), k: r.int(5, 30) }),
      work: v => ({ m: v.k - 1, p: v.k * v.k + v.a * v.k, q: (v.k - 1) ** 2 + v.a * (v.k - 1), x: 2 * v.k - 1 + v.a }),
      explanation: S`$a_{@k} = S_{@k} - S_{@m} = @p - @q = @x$.`,
      slips: [
        [v => v.p, S`That is the sum of the first @k terms. Subtract $S_{@m}$.`],
        [v => 2 * v.k + v.a, S`Check the difference of the squares: $@k^2 - @m^2$ is one less than twice @k.`]
      ]
    },
    {
      question: S`Two neighboring terms of a geometric sequence are $@p$ and then $@q$. What is the common ratio?`,
      first: { n: 3, d: 2, k: 4, s: 1 },
      draw: r => ({ n: r.int(1, 7), d: r.int(1, 6), k: r.int(2, 8), s: r.sign() }),
      work: (v, w) => ({ p: v.k * v.d, q: v.s * v.k * v.n, f: w.frac(v.s * v.n, v.d), x: v.s * v.n / v.d }),
      when: v => v.n !== v.d && v.q - v.p !== v.x,
      accept: (v, w) => [w.slash(v.s * v.n, v.d)],
      explanation: S`Divide the later term by the earlier one: $\frac{@q}{@p} = @f$.`,
      check: v => Math.abs(v.p * v.x - v.q) < 1e-9,
      slips: [
        [v => v.q - v.p, 'That is the difference. A ratio is a quotient of two terms.'],
        [v => v.p / v.q, 'You divided the wrong way. Divide the later term by the earlier one.']
      ]
    },
    {
      question: S`Find $\lim_{n \to \infty} @an \sin\left(\frac{@b}{n}\right)$.`,
      first: { a: 3, b: 5 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 9) }),
      work: v => ({ x: v.a * v.b }),
      explanation: S`Write the product as $@a \cdot @b \cdot \frac{\sin(@b/n)}{@b/n}$. The last factor tends to 1, so the limit is $@a \cdot @b = @x$.`,
      slips: [
        [v => v.a, S`The angle is $\frac{@b}{n}$, so the sine behaves like that fraction and keeps the factor @b.`],
        [v => 0, 'One factor shrinks and the other grows. Compare the sine with its angle.']
      ]
    },
    {
      question: S`Let $a_n = @a @t(-1)^n + \frac{1}{n}$. A subsequence takes some of the terms in order. What is the largest limit that a subsequence of $a_n$ can have?`,
      first: { a: 2, b: 5 },
      draw: r => ({ a: r.sign() * r.int(1, 12), b: r.sign() * r.int(2, 9) }),
      work: (v, w) => ({ t: w.plus(v.b), m: Math.abs(v.b), x: v.a + Math.abs(v.b) }),
      explanation: S`The even terms and the odd terms approach $@a + @m$ and $@a - @m$ in one order or the other. The larger limit is $@a + @m = @x$.`,
      check: v => v.x === Math.max(v.a + v.b, v.a - v.b),
      slips: [
        [v => v.a - v.m, S`That is the smallest limit. Choose the terms for which the part with $(-1)^n$ is positive.`],
        [v => v.x + 1, S`The term $\frac{1}{n}$ tends to 0, so it adds nothing to a limit.`]
      ]
    },
    {
      question: S`$a_n = @a \cdot @r^n$ for $n \ge 1$. What is the first $n$ for which $a_n \gt @M$?`,
      first: { a: 5, r: 2, x: 7, f: 14 },
      draw: r => ({ a: r.int(2, 9), r: r.int(2, 3), x: r.int(4, 10), f: r.int(11, 19) }),
      work: v => ({ M: Math.floor(v.a * v.r ** (v.x - 1) * v.f / 10), m: v.x - 1, p: v.a * v.r ** (v.x - 1), q: v.a * v.r ** v.x }),
      explanation: S`$a_{@m} = @p$ is not larger than @M, and $a_{@x} = @q$ is larger. So the first such $n$ is @x.`,
      check: v => v.p <= v.M && v.q > v.M,
      slips: [
        [v => v.x - 1, S`At that $n$ the term has not passed @M yet.`],
        [v => v.x + 1, 'The term before that one already passes the bound.']
      ]
    },
    {
      question: S`The sequence $a_n = \frac{@an}{n + @b}$ rises. What is the smallest number that no term ever passes?`,
      first: { a: 7, b: 3 },
      draw: r => ({ a: r.int(2, 20), b: r.int(2, 12) }),
      work: v => ({ x: v.a }),
      explanation: S`The terms rise toward the limit of $\frac{@an}{n + @b}$, which is @x. So no term passes @x, and every smaller number is passed.`,
      check: v => v.a * 1e9 / (1e9 + v.b) < v.x && v.x - v.a * 1e9 / (1e9 + v.b) < 1e-6,
      slips: [
        [v => v.a / (1 + v.b), 'That is the first term, the smallest one. The terms rise above it.'],
        [v => v.a / v.b, S`Look at large $n$: the fraction $\frac{n}{n + @b}$ tends to 1.`]
      ]
    },
    {
      question: S`A savings account holds @B dollars. At the end of each year the bank adds @p% interest, and then you deposit @D dollars. What is the balance after 3 years, in dollars to 2 decimals?`,
      first: { B: 2000, p: 5, D: 300 },
      draw: r => ({ B: 100 * r.int(5, 50), p: r.int(2, 8), D: 50 * r.int(2, 20) }),
      work: (v, w) => { const g = w.round(1 + v.p / 100, 2); return { g, x: w.round(v.B * g ** 3 + v.D * (g * g + g + 1), 2) }; },
      explanation: S`Each year the balance is multiplied by @g and then @D is added. After 3 years it is $@B \cdot @g^3 + @D(@g^2 + @g + 1) \approx @x$ dollars.`,
      slips: [
        [v => Math.round((v.B * v.g ** 3 + 3 * v.D) * 100) / 100, 'Each deposit also earns interest in the years after you make it.'],
        [v => Math.round(v.B * v.g ** 3 * 100) / 100, 'That leaves out the deposits. Add one each year.']
      ]
    },
    {
      question: S`Find $\lim_{n \to \infty} \left(@a^n + @b^n\right)^{1/n}$.`,
      first: { a: 7, b: 4 },
      draw: r => ({ a: r.int(4, 12), b: r.int(2, 9) }),
      work: v => ({ x: v.a }),
      when: v => v.a - v.b >= 2,
      explanation: S`Write it as $@a\left(1 + \left(\frac{@b}{@a}\right)^n\right)^{1/n}$. The second factor tends to 1, so the limit is @x.`,
      check: v => Math.abs(v.a * (1 + (v.b / v.a) ** 500) ** (1 / 500) - v.x) < 1e-6,
      slips: [
        [v => v.a + v.b, S`The $n$th root does not split over a sum. Factor out the larger power first.`],
        [v => v.b, 'The smaller power matters less and less. Factor out the larger one.']
      ]
    },
    {
      question: S`A patient takes $@D$ mg each day, and $@p$% of the drug present remains a day later. Just after a dose, $a_{n+1} = @qa_n + @D$. What level does $a_n$ approach, in mg to 1 decimal?`,
      first: { D: 100, p: 40 },
      draw: r => ({ D: 10 * r.int(5, 40), p: 5 * r.int(4, 13) }),
      work: (v, w) => ({ q: v.p / 100, r: w.round(1 - v.p / 100, 2), x: w.round(v.D / (1 - v.p / 100), 1) }),
      when: v => v.p !== 50,
      hint: S`<p>A limit $L$ of the recursion satisfies $L = @qL + @D$.</p>`,
      explanation: S`$L = \frac{@D}{@r} \approx @x$. The map shrinks distances by $@q$, so the sequence converges.`,
      slips: [
        [v => v.D * (1 + v.q), 'That is the level just after the second dose. Follow the recursion to its limit.'],
        [v => Math.round(v.D / v.q * 10) / 10, S`Solve $L = @qL + @D$. The terms with $L$ leave $@rL$ on one side.`]
      ]
    }
  ];

  numbers['calculus2::series-convergence'] = [
    {
      question: S`$\sum_{n=0}^{\infty} (\frac{@p}{@q})^n =$?`,
      first: { p: 1, q: 2 },
      draw: r => ({ p: r.int(1, 8), q: r.int(2, 9) }),
      work: (v, w) => ({ g: w.gcd(v.p, v.q), d: v.q - v.p, f: w.frac(v.q, v.q - v.p), x: v.q / (v.q - v.p) }),
      when: v => v.p < v.q && v.g === 1,
      accept: (v, w) => [w.slash(v.q, v.q - v.p)],
      explanation: S`Geometric with ratio $\frac{@p}{@q}$: $\frac{1}{1 - @p/@q} = @f$.`,
      check: v => Math.abs(1 / (1 - v.p / v.q) - v.x) < 1e-9,
      slips: [
        [v => v.p / (v.q - v.p), S`The series starts at $n = 0$, so its first term is 1.`],
        [v => v.q / (v.q + v.p), S`In $\frac{1}{1 - r}$ the ratio is subtracted.`]
      ]
    },
    {
      question: S`Find $\sum_{n=0}^{\infty} \frac{@a^n + @b^n}{@c^n}$.`,
      first: { a: 2, b: 3, c: 5 },
      draw: r => ({ a: r.int(2, 8), b: r.int(2, 8), c: r.int(4, 9) }),
      work: (v, w) => { const d = v.c - v.a, e = v.c - v.b, p = v.c * (d + e), q = d * e; return { d, e, f: w.frac(v.c, d), g: w.frac(v.c, e), h: w.frac(p, q), x: p / q }; },
      when: v => v.a < v.b && v.b < v.c && v.c !== v.a + v.b,
      accept: (v, w) => [w.slash(v.c * (v.d + v.e), v.d * v.e)],
      explanation: S`The series of $\left(\frac{@a}{@c}\right)^n$ has the sum $@f$, and the series of $\left(\frac{@b}{@c}\right)^n$ has the sum $@g$. Together this is $@h$.`,
      check: v => Math.abs(v.c / (v.c - v.a) + v.c / (v.c - v.b) - v.x) < 1e-9,
      slips: [
        [v => v.c / (v.c - v.a - v.b), 'Each power has its own ratio. Split the series into two series.'],
        [v => v.c / (v.c - v.a), 'That is only one of the two series. Add the other one.']
      ]
    },
    {
      question: S`$\sum_{n=1}^{@k} n =$?`,
      first: { k: 4 },
      draw: r => ({ k: r.int(5, 40) }),
      work: v => ({ x: v.k * (v.k + 1) / 2 }),
      explanation: S`The sum of the whole numbers from 1 to @k is $\frac{@k(@k + 1)}{2} = @x$.`,
      slips: [
        [v => v.k, 'That is only the last term. Add all the terms from 1 up to it.'],
        [v => v.k * (v.k + 1), 'Each pair was counted twice. Divide by 2.']
      ]
    },
    {
      question: S`Find $\sum_{n=1}^{\infty} @a\left(\frac{@p}{@q}\right)^n$.`,
      first: { a: 6, p: 1, q: 3 },
      draw: r => ({ a: r.int(2, 12), p: r.int(1, 6), q: r.int(2, 9) }),
      work: (v, w) => ({ g: w.gcd(v.p, v.q), d: v.q - v.p, t: w.frac(v.a * v.p, v.q), f: w.frac(v.a * v.p, v.q - v.p), x: v.a * v.p / (v.q - v.p) }),
      when: v => v.p < v.q && v.g === 1,
      accept: (v, w) => [w.slash(v.a * v.p, v.d)],
      explanation: S`The first term is $@t$ and the ratio is $\frac{@p}{@q}$. So the sum is $\frac{@t}{1 - @p/@q} = @f$.`,
      check: v => Math.abs(v.a * (v.p / v.q) / (1 - v.p / v.q) - v.x) < 1e-9,
      slips: [
        [v => v.a * v.q / v.d, S`The series starts at $n = 1$, so its first term is smaller than the number in front.`],
        [v => v.a * v.p / v.q, 'That is only the first term. Divide it by one minus the ratio.']
      ]
    },
    {
      question: S`$\sum_{n=0}^{@k} @a^n =$?`,
      first: { a: 2, k: 3 },
      draw: r => ({ a: r.int(2, 6), k: r.int(3, 5) }),
      work: v => ({ x: (v.a ** (v.k + 1) - 1) / (v.a - 1), m: v.k + 1, t: v.a ** v.k }),
      explanation: S`This finite geometric sum has @m terms: $\frac{@a^{@m} - 1}{@a - 1} = @x$.`,
      slips: [
        [v => v.x - 1, S`The sum starts at $n = 0$. Include that term, which is 1.`],
        [v => v.t, 'That is only the last term. Add all the terms.']
      ]
    },
    {
      question: S`A geometric series has the first term @a and the sum @S. What is its common ratio?`,
      first: { n: 1, d: 3, k: 2 },
      draw: r => ({ n: r.sign() * r.int(1, 5), d: r.int(2, 6), k: r.int(1, 7) }),
      work: (v, w) => ({ a: v.k * (v.d - v.n), S: v.k * v.d, f: w.frac(v.n, v.d), x: v.n / v.d }),
      when: v => Math.abs(v.n) < v.d && v.a >= 2,
      accept: (v, w) => [w.slash(v.n, v.d)],
      explanation: S`From $\frac{@a}{1 - r} = @S$ you get $1 - r = \frac{@a}{@S}$. So the ratio is $1 - \frac{@a}{@S} = @f$.`,
      check: v => Math.abs(v.a / (1 - v.x) - v.S) < 1e-9,
      slips: [
        [v => v.a / v.S, S`That quotient equals $1 - r$. Solve for $r$.`],
        [v => -v.x, S`Check the sign when you solve $1 - r$ for $r$.`]
      ]
    },
    {
      question: S`For $\sum_{n=1}^{\infty} \frac{1}{n^3}$, the tail after $N$ terms is at most $\frac{1}{2N^2}$. What is the smallest $N$ for which this bound is at most @e?`,
      first: { e: 0.005 },
      draw: r => ({ e: r.pick([0.05, 0.02, 0.01, 0.005, 0.002, 0.001, 0.0005, 0.0002, 0.0001, 0.00005]) }),
      work: v => { const x = Math.ceil(Math.sqrt(1 / (2 * v.e)) - 1e-9); return { x, g: Math.round(0.5 / v.e) }; },
      explanation: S`$\frac{1}{2N^2} \le @e$ means $N^2 \ge @g$. The smallest whole number that works is $N = @x$.`,
      check: v => 1 / (2 * v.x * v.x) <= v.e + 1e-12 && 1 / (2 * (v.x - 1) ** 2) > v.e + 1e-12,
      slips: [
        [v => v.g, S`The bound contains $N^2$. Take a square root.`],
        [v => Math.ceil(Math.sqrt(1 / v.e) - 1e-9), S`Keep the factor 2 in $\frac{1}{2N^2}$.`]
      ]
    },
    {
      question: S`For $|r| \lt 1$ you have $\sum_{n=1}^{\infty} n r^n = \frac{r}{(1 - r)^2}$. Use this to find $\sum_{n=1}^{\infty} \frac{n}{@k^n}$.`,
      first: { k: 4 },
      draw: r => ({ k: r.int(2, 15) }),
      work: (v, w) => ({ m: v.k - 1, f: w.frac(v.k, (v.k - 1) ** 2), x: v.k / (v.k - 1) ** 2 }),
      accept: (v, w) => [w.slash(v.k, v.m * v.m)],
      explanation: S`Here $r = \frac{1}{@k}$. So the sum is $\frac{1/@k}{(1 - 1/@k)^2} = @f$.`,
      check: v => { let s = 0; for (let n = 1; n < 200; n++) s += n / v.k ** n; return Math.abs(s - v.x) < 1e-9; },
      slips: [
        [v => 1 / v.m, 'That is the sum without the factor in the numerator of each term. Use the formula that is given.'],
        [v => v.k * v.k / (v.m * v.m), S`The numerator of the formula is $r$. Here $r = \frac{1}{@k}$.`]
      ]
    },
    {
      question: S`The terms of a series are $a_n = \frac{@an}{@bn + 1}$. Which number do the terms approach?`,
      first: { a: 3, b: 4 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: (v, w) => ({ f: w.frac(v.a, v.b), x: v.a / v.b }),
      accept: (v, w) => [w.slash(v.a, v.b)],
      explanation: S`Divide top and bottom by $n$: the terms approach $@f$. This is not 0, so the series diverges.`,
      check: v => Math.abs(v.a * 1e9 / (v.b * 1e9 + 1) - v.x) < 1e-6,
      slips: [
        [v => 0, S`The top and the bottom grow at the same rate. Divide both by $n$.`],
        [v => v.a / (v.b + 1), 'That is the first term. Look at large values of $n$.']
      ]
    },
    {
      question: S`Find $\sum_{n=1}^{\infty} \frac{@c}{n(n + @k)}$.`,
      first: { c: 1, k: 2 },
      draw: r => ({ c: r.int(1, 12), k: r.int(2, 4) }),
      work: (v, w) => { const h = v.k === 2 ? [3, 2] : v.k === 3 ? [11, 6] : [25, 12]; return { m: w.frac(v.c, v.k), h: w.frac(h[0], h[1]), p: v.c * h[0], q: v.k * h[1], f: w.frac(v.c * h[0], v.k * h[1]), x: v.c * h[0] / (v.k * h[1]) }; },
      accept: (v, w) => [w.slash(v.p, v.q)],
      explanation: S`The term equals $@m\left(\frac{1}{n} - \frac{1}{n + @k}\right)$. The first @k of the fractions $\frac{1}{n}$ survive, with the total $@h$. So the sum is $@m \cdot @h = @f$.`,
      check: v => { let s = 0; for (let n = 1; n <= 200000; n++) s += v.c / (n * (n + v.k)); return Math.abs(s - v.x) < 1e-3; },
      slips: [
        [v => v.x * v.k, S`The partial fractions carry the factor $\frac{1}{@k}$.`],
        [v => v.c / v.k, 'More than one term survives. Write out the first few terms and see which ones cancel.']
      ]
    },
    {
      question: S`The partial sums of a series are $s_N = \frac{@aN}{N + @b}$. What is the sum of the series?`,
      first: { a: 5, b: 2 },
      draw: r => ({ a: r.int(2, 20), b: r.int(2, 12) }),
      work: v => ({ x: v.a }),
      explanation: S`The sum is the limit of $\frac{@aN}{N + @b}$ as $N$ grows, which is @x.`,
      check: v => Math.abs(v.a * 1e9 / (1e9 + v.b) - v.x) < 1e-6,
      slips: [
        [v => v.a / (1 + v.b), 'That is the first partial sum, only the first term. Let $N$ grow without bound.'],
        [v => 0, S`The terms tend to 0. The sum is the limit of the partial sums $s_N$.`]
      ]
    },
    {
      question: S`Write $0.@c@m\ldots$ as a fraction. The last digit repeats forever.`,
      first: { c: 2, d: 7 },
      draw: r => ({ c: r.int(1, 9), d: r.int(1, 8) }),
      work: (v, w) => ({ m: String(v.d).repeat(3), t: `0.0${v.d}`, g: w.frac(v.d, 90), f: w.frac(9 * v.c + v.d, 90), x: (9 * v.c + v.d) / 90 }),
      when: v => v.c !== v.d,
      accept: (v, w) => [w.slash(9 * v.c + v.d, 90)],
      explanation: S`Split the number into $0.@c$ and $0.0@m\ldots$. The second part is a geometric series with first term $@t$ and ratio $\frac{1}{10}$, so its sum is $\frac{@t}{0.9} = @g$. Together they give $\frac{@c}{10} + @g = @f$.`,
      check: v => Math.abs(v.x - Number(`0.${v.c}${String(v.d).repeat(12)}`)) < 1e-9,
      slips: [
        [(v, w) => w.slash(9 * v.c + 10 * v.d, 90), S`The repeating part starts in the second place, so its first term is $@t$.`],
        [(v, w) => w.slash(10 * v.c + v.d, 99), S`In that number both digits repeat. Here the first digit stands alone.`]
      ]
    },
    {
      question: S`You add the first $N$ terms of $\sum_{n=1}^{\infty} \frac{(-1)^{n+1}}{n^2}$. What is the smallest $N$ for which the first term left out is smaller in size than @e?`,
      first: { e: 0.01 },
      draw: r => ({ e: r.pick([0.05, 0.02, 0.01, 0.005, 0.002, 0.001, 0.0005, 0.0002, 0.0001]) }),
      work: v => ({ g: Math.round(1 / v.e), x: Math.floor(Math.sqrt(Math.round(1 / v.e)) + 1e-9) }),
      explanation: S`The first term left out has the size $\frac{1}{(N + 1)^2}$. It is smaller than @e when $(N + 1)^2 \gt @g$. The smallest such $N$ is @x.`,
      check: v => 1 / (v.x + 1) ** 2 < v.e && 1 / v.x ** 2 >= v.e - 1e-12,
      slips: [
        [v => v.x - 1, S`With that $N$ the first term left out, number $N + 1$, is still not small enough.`],
        [v => v.g, S`The terms are $\frac{1}{n^2}$, so a square root enters.`]
      ]
    },
    {
      question: S`What is the smallest whole number $p$ for which $\sum_{n=1}^{\infty} \frac{n^{@k}}{n^p}$ converges?`,
      first: { k: 3 },
      draw: r => ({ k: r.int(2, 20) }),
      work: v => ({ x: v.k + 2 }),
      explanation: S`The term is $\frac{1}{n^{p - @k}}$. It converges when $p - @k \gt 1$. The smallest whole number is $p = @k + 2 = @x$.`,
      slips: [
        [v => v.k + 1, S`At that $p$ the terms are $\frac{1}{n}$, and the harmonic series diverges.`],
        [v => 2, 'The top grows with $n$ too. Subtract its exponent from $p$ before you use the rule for $p$-series.']
      ]
    },
    {
      question: S`The series $\sum_{n=0}^{\infty} \left(\frac{x}{@a}\right)^n$ has the sum @S. What is $x$?`,
      first: { a: 4, S: 3 },
      draw: r => ({ a: r.int(2, 15), S: r.int(3, 9) }),
      work: (v, w) => ({ t: w.frac(v.S - 1, v.S), f: w.frac(v.a * (v.S - 1), v.S), x: v.a * (v.S - 1) / v.S }),
      accept: (v, w) => [w.slash(v.a * (v.S - 1), v.S)],
      explanation: S`$\frac{1}{1 - x/@a} = @S$ gives $\frac{x}{@a} = @t$. So $x = @a \cdot @t = @f$.`,
      check: v => Math.abs(1 / (1 - v.x / v.a) - v.S) < 1e-9,
      slips: [
        [v => (v.S - 1) / v.S, S`That is the ratio $\frac{x}{@a}$. Solve for $x$.`],
        [v => v.a / v.S, S`Solve $1 - \frac{x}{@a} = \frac{1}{@S}$ step by step. The ratio is one minus that fraction.`]
      ]
    },
    {
      question: S`Find the third partial sum $s_3$ of $\sum_{n=1}^{\infty} \frac{@c}{@k^n}$.`,
      first: { c: 3, k: 2 },
      draw: r => ({ c: r.int(2, 12), k: r.int(2, 6) }),
      work: (v, w) => { const p = v.c * (v.k * v.k + v.k + 1), q = v.k ** 3; return { q, m: v.k * v.k, f: w.frac(p, q), p, x: p / q }; },
      accept: (v, w) => [w.slash(v.p, v.q)],
      explanation: S`$s_3 = \frac{@c}{@k} + \frac{@c}{@m} + \frac{@c}{@q} = @f$.`,
      slips: [
        [v => v.c / v.q, 'That is the third term alone. A partial sum adds all terms up to it.'],
        [v => v.c / (v.k - 1), 'That is the sum of the whole series. Stop after three terms.']
      ]
    },
    {
      question: S`Write $0.\overline{@d}$ as a fraction in lowest terms. The bar marks digits that repeat forever.`,
      first: { n: 27 },
      draw: r => ({ n: r.int(1, 98) }),
      work: (v, w) => ({ d: String(v.n).padStart(2, '0'), g: w.gcd(v.n, 99) > 1 ? '= ' + w.frac(v.n, 99) : '', f: w.frac(v.n, 99), x: v.n / 99 }),
      when: v => v.n % 11 !== 0,
      accept: (v, w) => [w.slash(v.n, 99)],
      explanation: S`This is a geometric series with first term $\frac{@n}{100}$ and ratio $\frac{1}{100}$. Its sum is $\frac{@n}{99} @g$.`,
      check: v => Math.abs(v.x * 99 - v.n) < 1e-9,
      slips: [
        [v => v.n / 100, 'That is a finite decimal. The block of digits repeats forever.'],
        [v => v.n / 90, S`A block of two digits repeats, so the ratio is $\frac{1}{100}$.`]
      ]
    },
    {
      question: S`A series has the partial sums $s_{@m} = @p$ and $s_{@k} = @q$. What is the term $a_{@k}$?`,
      first: { m: 7, p: 20, t: 3 },
      draw: r => ({ m: r.int(3, 15), p: r.int(12, 60), t: r.sign() * r.int(2, 11) }),
      work: v => ({ k: v.m + 1, q: v.p + v.t, x: v.t }),
      explanation: S`$a_{@k} = s_{@k} - s_{@m} = @q - @p = @x$.`,
      slips: [
        [v => -v.x, 'You subtracted in the wrong order. Take the earlier sum away from the later one.'],
        [v => v.p + v.q, 'The later partial sum already contains the earlier terms. Subtract.']
      ]
    },
    {
      question: S`A visitor spends @A dollars in a town. Everyone who receives money from this spends @p% of it again in the town, and this goes on without end. What is the total spending in dollars, counting the first amount?`,
      first: { A: 600, p: 80 },
      draw: r => ({ A: 300 * r.int(1, 20), p: r.pick([20, 25, 40, 50, 60, 75, 80, 90]) }),
      work: (v, w) => { const c = v.p / 100; return { c, r: w.round(1 - c, 2), x: Math.round(v.A / (1 - c)) }; },
      explanation: S`The rounds are a geometric series with ratio $@c$: the total is $\frac{@A}{1 - @c} = @x$ dollars.`,
      slips: [
        [v => Math.round(v.x - v.A), 'That leaves out the first amount, the one the visitor spends.'],
        [v => Math.round(v.A * (1 + v.c)), 'That counts only two rounds. The spending goes on without end.']
      ]
    },
    {
      question: S`Find the sum of the first @k terms of the geometric series $@a + @b + @c + \cdots$.`,
      first: { a: 5, r: 2, k: 6 },
      draw: r => ({ a: r.int(2, 9), r: r.int(2, 3), k: r.int(5, 8) }),
      work: v => ({ b: v.a * v.r, c: v.a * v.r * v.r, d: v.r - 1, x: v.a * (v.r ** v.k - 1) / (v.r - 1) }),
      explanation: S`The ratio is @r. The sum is $@a \cdot \frac{@r^{@k} - 1}{@r - 1} = @x$.`,
      slips: [
        [v => v.a * v.r ** (v.k - 1), 'That is only the last term. Add all the terms before it.'],
        [v => v.a * (v.r ** (v.k - 1) - 1) / (v.r - 1), 'Count the terms. One is missing from your sum.']
      ]
    },
    {
      question: S`Find the limit that the root test uses for $\sum \left(\frac{@an + @c}{@bn + @d}\right)^n$.`,
      first: { a: 3, b: 5, c: 1, d: 3 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12), c: r.int(1, 9), d: r.int(1, 9) }),
      work: (v, w) => ({ f: w.frac(v.a, v.b), x: v.a / v.b }),
      when: v => v.a !== v.b && v.c !== v.d,
      accept: (v, w) => [w.slash(v.a, v.b)],
      explanation: S`The $n$th root of the term is $\frac{@an + @c}{@bn + @d}$, which tends to $@f$.`,
      check: v => Math.abs((v.a * 1e9 + v.c) / (v.b * 1e9 + v.d) - v.x) < 1e-6,
      slips: [
        [v => v.c / v.d, S`That comes from the constants. For large $n$ the terms with $n$ decide.`],
        [v => v.b / v.a, 'You turned the fraction over. The number from the top stays on top.']
      ]
    },
    {
      question: S`Suppose $\sum a_n = @A$ and $\sum b_n = @B$. What is $\sum (@ka_n - b_n)$?`,
      first: { A: 7, B: 4, k: 2 },
      draw: r => ({ A: r.int(2, 30), B: r.int(2, 30), k: r.int(2, 6) }),
      work: v => ({ x: v.k * v.A - v.B }),
      explanation: S`Sums and constant factors pass through: $@k \cdot @A - @B = @x$.`,
      slips: [
        [v => v.k * (v.A - v.B), S`Only the series of $a_n$ carries the factor @k.`],
        [v => v.A - v.B, 'The first sum is multiplied by a constant. Include that factor.']
      ]
    },
    {
      question: S`Find $\sum_{n=0}^{\infty} @a\left(-\frac{1}{@b}\right)^n$.`,
      first: { a: 6, b: 2 },
      draw: r => ({ a: r.int(2, 20), b: r.int(2, 9) }),
      work: (v, w) => ({ f: w.frac(v.a * v.b, v.b + 1), x: v.a * v.b / (v.b + 1) }),
      accept: (v, w) => [w.slash(v.a * v.b, v.b + 1)],
      explanation: S`The first term is @a and the ratio is $-\frac{1}{@b}$. So the sum is $\frac{@a}{1 + 1/@b} = @f$.`,
      check: v => Math.abs(v.a / (1 + 1 / v.b) - v.x) < 1e-9,
      slips: [
        [v => v.a * v.b / (v.b - 1), S`The ratio is negative, so $1 - r$ becomes a sum.`],
        [v => v.a / (v.b + 1), S`The ratio has the size $\frac{1}{@b}$, so the denominator is $1 + \frac{1}{@b}$.`]
      ]
    },
    {
      question: S`Find $\sum_{n=@k}^{\infty} \left(\frac{1}{@b}\right)^n$.`,
      first: { b: 2, k: 4 },
      draw: r => ({ b: r.int(3, 5), k: r.int(2, 6) }),
      work: v => ({ p: v.b ** v.k, d: v.b ** (v.k - 1) * (v.b - 1), m: v.b - 1, x: 1 / (v.b ** (v.k - 1) * (v.b - 1)) }),
      accept: (v, w) => [w.slash(1, v.d)],
      explanation: S`The first term is $\frac{1}{@p}$ and the ratio is $\frac{1}{@b}$. So the sum is $\frac{1/@p}{1 - 1/@b} = \frac{1}{@d}$.`,
      check: v => Math.abs((1 / v.p) / (1 - 1 / v.b) - v.x) < 1e-12,
      slips: [
        [v => v.b / v.m, 'That sum starts with the term 1. This series starts later.'],
        [v => 1 / v.p, 'That is the first term alone. Divide it by one minus the ratio.']
      ]
    },
    {
      question: S`Find the limit of the ratio $\frac{a_{n+1}}{a_n}$ for $a_n = \frac{@a^n\,n!}{n^n}$. Give 3 decimals.`,
      first: { a: 2 },
      draw: r => ({ a: r.pick([1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9]) }),
      work: (v, w) => ({ x: w.round(v.a / Math.E, 3), t: v.a < Math.E ? 'below 1, so the series converges' : 'above 1, so the series diverges' }),
      explanation: S`The ratio is $@a\left(\frac{n}{n + 1}\right)^n$, which tends to $\frac{@a}{e} \approx @x$. This is @t.`,
      check: v => Math.abs(v.a * (1e7 / (1e7 + 1)) ** 1e7 - v.x) < 0.001,
      slips: [
        [v => v.a, S`The factor $\left(\frac{n}{n + 1}\right)^n$ does not tend to 1.`],
        [v => Math.round(1000 / E) / 1000, S`The power $@a^n$ adds a factor @a to the ratio.`]
      ]
    },
    {
      question: S`For $a_n = \frac{@an + @b}{@cn^3 + @d}$, find $\lim_{n \to \infty} \frac{a_n}{1/n^2}$.`,
      first: { a: 4, b: 1, c: 2, d: 7 },
      draw: r => ({ a: r.int(2, 12), b: r.int(1, 9), c: r.int(2, 9), d: r.int(1, 12) }),
      work: (v, w) => ({ l: w.lead(v.b), f: w.frac(v.a, v.c), x: v.a / v.c }),
      accept: (v, w) => [w.slash(v.a, v.c)],
      explanation: S`$\frac{a_n}{1/n^2} = \frac{@an^3 + @ln^2}{@cn^3 + @d}$, which tends to $@f$. This limit is positive and $\sum \frac{1}{n^2}$ converges, so $\sum a_n$ converges too.`,
      check: v => Math.abs((v.a * 1e6 + v.b) * 1e12 / (v.c * 1e18 + v.d) - v.x) < 1e-4,
      slips: [
        [v => 0, S`Divide $a_n$ by $\frac{1}{n^2}$. That multiplies the top by $n^2$.`],
        [v => v.b / v.d, S`For large $n$ the highest powers decide.`]
      ]
    },
    {
      question: S`How many terms of $\sum_{n=0}^{\infty} \left(\frac{1}{@b}\right)^n$ must you add, at least, so that the part still missing from the full sum is smaller than $\frac{1}{@m}$?`,
      first: { b: 2, m: 100 },
      draw: r => ({ b: r.int(2, 8), m: r.pick([10, 50, 100, 500, 1000, 5000, 10000]) }),
      work: v => { let N = 1; while (v.b ** (N - 1) * (v.b - 1) <= v.m) N++; return { c: v.b - 1, x: N }; },
      explanation: S`After $N$ terms the missing part is the sum from $n = N$ on, which is $\frac{1}{@b^{N-1} \cdot @c}$. It is smaller than $\frac{1}{@m}$ first when $N = @x$.`,
      check: v => v.b ** (v.x - 1) * v.c > v.m && v.b ** (v.x - 2) * v.c <= v.m,
      slips: [
        [v => v.x - 1, 'With that many terms the missing part is still too large.'],
        [v => v.x + 1, 'One term fewer is already enough. Check the missing part again.']
      ]
    },
    {
      question: S`A ball dropped from $@h$ m rebounds to $\frac{@p}{@q}$ of its previous height each time. Find the total distance it travels, in meters.`,
      first: { h: 2, p: 3, q: 5 },
      draw: r => ({ h: r.int(1, 12), p: r.int(1, 7), q: r.int(2, 8) }),
      work: (v, w) => ({ g: w.gcd(v.p, v.q), x: v.h * (v.q + v.p) / (v.q - v.p), t: w.frac(v.h * v.p, v.q - v.p) }),
      when: v => v.p < v.q && v.g === 1 && (2 * v.h * (v.q + v.p)) % (v.q - v.p) === 0,
      explanation: S`The rebounds add up to $@t$ m in one direction. So the total is $@h + 2 \cdot @t = @x$ m.`,
      check: v => Math.abs(v.h + 2 * v.h * (v.p / v.q) / (1 - v.p / v.q) - v.x) < 1e-9,
      slips: [
        [v => v.h * v.q / (v.q - v.p), 'After the first drop every height is covered twice, up and down.'],
        [v => 2 * v.h * v.q / (v.q - v.p), 'The first drop happens only once.']
      ]
    }
  ];

  numbers['calculus2::choosing-convergence-tests'] = [
    {
      question: S`Find $\sum_{n=0}^\infty @a/@b^n$.`,
      first: { a: 3, b: 4 },
      draw: r => ({ a: r.int(2, 15), b: r.int(2, 9) }),
      work: (v, w) => ({ f: w.frac(v.a * v.b, v.b - 1), x: v.a * v.b / (v.b - 1) }),
      accept: (v, w) => [w.slash(v.a * v.b, v.b - 1)],
      explanation: S`$\frac{@a}{1 - 1/@b} = @f$.`,
      check: v => Math.abs(v.a / (1 - 1 / v.b) - v.x) < 1e-9,
      slips: [
        [v => v.a / (v.b - 1), S`The series starts at $n = 0$. The first term is @a.`],
        [v => v.a * v.b / (v.b + 1), S`In $\frac{a}{1 - r}$ the ratio is subtracted.`]
      ]
    },
    {
      question: S`A series has partial sums $s_N = @L - \dfrac{@b}{N}$ for $N \ge 1$. Enter its @o term $a_@k$, to 4 decimal places.`,
      first: { L: 5, b: 2, k: 4 },
      draw: r => ({ L: r.int(3, 12), b: r.int(1, 9), k: r.int(3, 6) }),
      work: (v, w) => ({ o: ['third', 'fourth', 'fifth', 'sixth'][v.k - 3], m: v.k - 1, x: w.round(v.b / (v.k * (v.k - 1)), 4) }),
      when: v => v.b < v.L,
      explanation: S`$a_@k = s_@k - s_@m = \frac{@b}{@m} - \frac{@b}{@k} \approx @x$. The series converges to @L.`,
      check: v => Math.abs((v.L - v.b / v.k) - (v.L - v.b / v.m) - v.x) < 0.00006,
      slips: [
        [v => Math.round((v.L - v.b / v.k) * 1e4) / 1e4, S`That is the partial sum $s_@k$, the total of the first @k terms.`],
        [v => v.L, 'That is the sum of the whole series. A single term is a difference of two partial sums.']
      ]
    },
    {
      question: S`Enter the ratio test limit for $\sum n^@p/@b^n$, to 4 decimal places.`,
      hint: S`<p>Simplify $a_{n+1}/a_n$.</p>`,
      first: { p: 2, b: 3 },
      draw: r => ({ p: r.int(2, 6), b: r.int(2, 12) }),
      work: (v, w) => ({ x: w.round(1 / v.b, 4) }),
      explanation: S`The ratio is $\left(\frac{n + 1}{n}\right)^@p \cdot \frac{1}{@b}$. The limit is $\frac{1}{@b} \approx @x$, so the series converges.`,
      slips: [
        [v => v.b, S`That is the reciprocal. Divide $a_{n+1}$ by $a_n$.`],
        [v => 1, S`The power of $n$ gives a factor that tends to 1. The exponential part adds its own factor.`]
      ]
    },
    {
      question: S`Enter the root test limit for $\sum \left(\dfrac{@an}{@bn+@c}\right)^n$, to 4 decimal places.`,
      first: { a: 2, b: 3, c: 1 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), c: r.int(1, 9) }),
      work: (v, w) => ({ x: w.round(v.a / v.b, 4) }),
      when: v => v.a !== v.b,
      explanation: S`$\frac{@an}{@bn + @c} \to \frac{@a}{@b} \approx @x$.`,
      slips: [
        [v => Math.round(v.b / v.a * 1e4) / 1e4, 'You turned the fraction over. The number from the top stays on top.'],
        [v => Math.round(v.a / (v.b + v.c) * 1e4) / 1e4, S`That is the value at $n = 1$. Let $n$ grow.`]
      ]
    },
    {
      question: S`Find $\sum_{n=@m}^\infty \left(\dfrac{@c}{n-1} - \dfrac{@c}{n+1}\right)$.`,
      first: { m: 2, c: 1 },
      draw: r => ({ m: r.int(2, 7), c: r.int(1, 12) }),
      work: (v, w) => ({ k: v.m - 1, g: w.frac(v.c, v.m - 1), h: w.frac(v.c, v.m), f: w.frac(v.c * (2 * v.m - 1), v.m * (v.m - 1)), x: v.c * (2 * v.m - 1) / (v.m * (v.m - 1)) }),
      accept: (v, w) => [w.slash(v.c * (2 * v.m - 1), v.m * (v.m - 1))],
      explanation: S`Only the first two positive fractions survive: $@g + @h = @f$.`,
      check: v => Math.abs(v.c / v.k + v.c / v.m - v.x) < 1e-9,
      slips: [
        [v => v.c / v.k, 'Two terms survive at the start, because the two denominators are 2 apart.'],
        [v => 0, 'Most pieces cancel in pairs, but the first ones have no partner.']
      ]
    },
    {
      question: S`Find $L = \lim a_n/(1/n^2)$ for $a_n = \dfrac{@an+@b}{n^3+@c}$.`,
      first: { a: 3, b: 1, c: 5 },
      draw: r => ({ a: r.int(2, 15), b: r.int(1, 9), c: r.int(2, 12) }),
      work: (v, w) => ({ l: w.lead(v.b), x: v.a }),
      explanation: S`$\frac{a_n}{1/n^2} = \frac{@an^3 + @ln^2}{n^3 + @c}$, which tends to $@x$. This limit is positive and $\sum \frac{1}{n^2}$ converges, so $\sum a_n$ converges too.`,
      check: v => Math.abs((v.a * 1e6 + v.b) * 1e12 / (1e18 + v.c) - v.x) < 1e-4,
      slips: [
        [v => 0, S`Dividing by $\frac{1}{n^2}$ multiplies the top by $n^2$.`],
        [v => v.b / v.c, S`That comes from the constants. For large $n$ the highest powers decide.`]
      ]
    },
    {
      question: S`For $\sum (-1)^{n+1}/n^@p$, find $s_@k$ to 4 decimal places.`,
      first: { p: 2, k: 4 },
      draw: r => ({ p: r.int(2, 4), k: r.int(3, 7) }),
      work: (v, w) => { let s = 0, l = ''; for (let n = 1; n <= v.k; n++) { s += (n % 2 ? 1 : -1) / n ** v.p; l += n === 1 ? '1' : ` ${n % 2 ? '+' : '-'} \\frac{1}{${n ** v.p}}`; } return { l, m: (v.k + 1) ** v.p, x: w.round(s, 4) }; },
      hint: S`<p>Add the first @k terms. The signs alternate.</p>`,
      explanation: S`$s_@k = @l \approx @x$. The sum of the whole series differs from this by less than the next term, $1/@m$.`,
      check: v => { let s = 0; for (let n = v.k; n >= 1; n--) s += (-1) ** (n + 1) * n ** -v.p; return Math.abs(s - v.x) < 0.00006; },
      slips: [
        [v => { let s = 0; for (let n = 1; n <= v.k; n++) s += 1 / n ** v.p; return Math.round(s * 1e4) / 1e4; }, 'The signs alternate. Subtract every second term.'],
        [v => { let s = 0; for (let n = 1; n < v.k; n++) s += (n % 2 ? 1 : -1) / n ** v.p; return Math.round(s * 1e4) / 1e4; }, 'You stopped one term early.']
      ]
    },
    {
      question: S`Use the alternating series bound for $\sum_{n=1}^{\infty} \frac{(-1)^{n+1}}{n}$. What is the smallest $N$ for which it guarantees $|R_N| \le @e$?`,
      first: { e: 0.001 },
      draw: r => ({ e: r.pick([0.1, 0.05, 0.04, 0.02, 0.01, 0.005, 0.004, 0.002, 0.001, 0.0005, 0.0002, 0.0001]) }),
      work: v => ({ g: Math.round(1 / v.e), x: Math.round(1 / v.e) - 1 }),
      explanation: S`The bound is the first term left out: $|R_N| \le \frac{1}{N+1}$. The condition $\frac{1}{N+1} \le @e$ gives $N + 1 \ge @g$, so $N = @x$.`,
      check: v => 1 / (v.x + 1) <= v.e + 1e-12 && 1 / v.x > v.e,
      slips: [
        [v => v.g, S`The first omitted term has the number $N + 1$. Solve for $N$.`],
        [v => v.g + 1, S`Solve $\frac{1}{N+1}$ for $N$ again. One is subtracted, not added.`]
      ]
    },
    {
      question: S`Using $R_N \le \int_N^\infty x^{-2}dx$, find the smallest $N$ guaranteeing a tail at most $@e$ for $\sum 1/n^2$.`,
      first: { e: 0.01 },
      draw: r => ({ e: r.pick([0.2, 0.1, 0.05, 0.04, 0.025, 0.02, 0.01, 0.008, 0.005, 0.004, 0.002, 0.001]) }),
      work: v => ({ x: Math.round(1 / v.e) }),
      hint: S`<p>The integral equals $1/N$.</p>`,
      explanation: S`The integral is $1/N$. From $1/N \le @e$ you get $N = @x$.`,
      check: v => 1 / v.x <= v.e + 1e-12 && 1 / (v.x - 1) > v.e,
      slips: [
        [v => Math.ceil(Math.sqrt(1 / v.e) - 1e-9), S`The integral of $x^{-2}$ gives $\frac{1}{N}$, with $N$ to the first power.`],
        [v => v.x - 1, S`At that $N$ the bound $\frac{1}{N}$ is still too large.`]
      ]
    },
    {
      question: S`Find the tail $\sum_{n=@k}^\infty (1/@b)^n$, to 5 decimal places.`,
      first: { k: 5, b: 3 },
      draw: r => ({ k: r.int(3, 7), b: r.int(2, 6) }),
      work: (v, w) => ({ d: v.b ** (v.k - 1) * (v.b - 1), x: w.round(1 / (v.b ** (v.k - 1) * (v.b - 1)), 5) }),
      when: v => v.d <= 2000,
      explanation: S`$(1/@b)^@k \cdot \frac{1}{1 - 1/@b} = 1/@d \approx @x$.`,
      check: v => Math.abs((1 / v.b) ** v.k / (1 - 1 / v.b) - v.x) < 0.000006,
      slips: [
        [v => Math.round(1e5 / v.b ** v.k) / 1e5, 'That is the first term of the tail alone. Add the terms after it.'],
        [v => Math.round(1e5 * v.b / (v.b - 1)) / 1e5, S`That sum starts at $n = 0$. The tail starts later.`]
      ]
    }
  ];

  numbers['calculus2::power-series'] = [
    {
      question: S`Find the radius of convergence of $\sum n^@p (x@s)^n/@r^n$.`,
      first: { p: 2, c: 4, r: 7 },
      draw: r => ({ p: r.int(2, 5), c: r.sign() * r.int(1, 9), r: r.int(2, 15) }),
      work: v => ({ s: (v.c < 0 ? '-' : '+') + Math.abs(v.c), x: v.r }),
      explanation: S`The ratio tends to $|x@s|/@r$, so $R = @r$. The factor $n^@p$ does not change the radius.`,
      check: v => v.x === v.r,
      slips: [
        [v => Math.abs(v.c), 'That number comes from the center of the series. The radius comes from the limit of the ratio.'],
        [v => 1 / v.r, S`Solve the condition that the ratio is below 1 for the distance from the center.`]
      ]
    },
    {
      question: S`A power series centered at $@c$ converges at $x = @a$ and diverges at $x = @b$. Enter its radius of convergence.`,
      first: { c: 6, R: 5, s: 1 },
      draw: r => ({ c: r.int(-9, 15), R: r.int(2, 12), s: r.sign() }),
      work: v => ({ a: v.c - v.s * v.R, b: v.c + v.s * v.R, x: v.R }),
      when: v => v.c !== 1,
      explanation: S`Convergence at distance $@R$ gives $R \ge @R$. Divergence at distance $@R$ gives $R \le @R$.`,
      check: v => Math.abs(v.a - v.c) === v.x && Math.abs(v.b - v.c) === v.x,
      slips: [
        [v => 2 * v.R, 'That is the distance between the two points. Measure each point from the center.'],
        [v => Math.abs(v.c), 'That comes from the center alone. The radius is a distance from the center to a point.']
      ]
    },
    {
      question: S`Find the radius of convergence of $\sum_{n=0}^{\infty} \frac{x^{2n}}{@b^n}$.`,
      first: { R: 2 },
      draw: r => ({ R: r.int(2, 15) }),
      work: v => ({ b: v.R * v.R, x: v.R }),
      hint: S`<p>The common ratio is $x^2$ divided by a number.</p>`,
      explanation: S`The series is geometric with ratio $\frac{x^2}{@b}$. It converges when $x^2 \lt @b$, so the radius is $@x$.`,
      check: v => v.x * v.x === v.b,
      slips: [
        [v => v.b, S`That bounds $x^2$. Take the square root.`],
        [v => 1 / v.R, S`Solve $\frac{x^2}{@b} \lt 1$ for $x$.`]
      ]
    },
    {
      question: S`Enter the coefficient of $x^@k$ in the series of $1/(1-x)^@m$.`,
      first: { k: 3, m: 2 },
      draw: r => ({ k: r.int(2, 9), m: r.int(2, 3) }),
      work: v => ({ x: v.m === 2 ? v.k + 1 : (v.k + 1) * (v.k + 2) / 2, d: v.m === 2 ? 'once' : 'twice and divide by 2', t: v.m === 2 ? `n + 1` : `(n + 1)(n + 2)/2` }),
      hint: S`<p>Differentiate the geometric series @d.</p>`,
      explanation: S`Differentiate the geometric series @d. The coefficient of $x^n$ is $@t$, so for $n = @k$ it is @x.`,
      check: v => { let c = Array(v.k + 1).fill(1); for (let i = 1; i < v.m; i++) c = c.map((_, n) => c.slice(0, n + 1).reduce((a, b) => a + b, 0)); return c[v.k] === v.x; },
      slips: [
        [v => 1, S`That is the coefficient in $\frac{1}{1-x}$. The higher power in the denominator changes it.`],
        [v => (v.m === 2 ? v.k : v.k * (v.k - 1) / 2), S`After you differentiate, the power $x^@k$ comes from a term of higher degree.`]
      ]
    },
    {
      question: S`Enter the coefficient of $x^@k$ in the series of $e^{@ax^2}$, to 4 decimal places.`,
      first: { c: -1, k: 6 },
      draw: r => ({ c: r.pick([-4, -3, -2, -1, 2, 3, 4]), k: r.pick([4, 6, 8]) }),
      work: (v, w) => { const m = v.k / 2, f = [1, 1, 2, 6, 24][m]; return { a: w.lead(v.c), m, f, p: v.c ** m, x: w.round(v.c ** m / f, 4) }; },
      hint: S`<p>Substitute $@ax^2$ into $e^u$.</p>`,
      explanation: S`The term with $u^@m$ is $\frac{(@ax^2)^@m}{@m!}$. Its coefficient is $\frac{@p}{@f} \approx @x$.`,
      slips: [
        [v => v.p, 'Each term of the exponential series is divided by a factorial.'],
        [v => Math.round(1e4 * v.c ** v.k / [1, 1, 2, 6, 24, 120, 720, 5040, 40320][v.k]) / 1e4, S`With $u$ replaced by a multiple of $x^2$, the power $x^@k$ comes from $u^@m$.`]
      ]
    },
    {
      question: S`Use three terms of $\ln(1+x)$ to estimate $\ln @t$, to 4 decimal places.`,
      first: { t: 1.5 },
      draw: r => ({ t: r.pick([0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9]) }),
      work: (v, w) => { const h = w.round(v.t - 1, 1); return { h, m: h < 0 ? `(${h})` : String(h), y: w.round(Math.log(v.t), 4), x: w.round(h - h * h / 2 + h ** 3 / 3, 4) }; },
      hint: S`<p>$x = @h$.</p>`,
      explanation: S`$@h - \frac{@m^2}{2} + \frac{@m^3}{3} \approx @x$. The true value is about $@y$.`,
      check: v => Math.abs(v.h - v.h ** 2 / 2 + v.h ** 3 / 3 - v.x) < 0.00006,
      slips: [
        [v => Math.round((v.h - v.h * v.h / 2) * 1e4) / 1e4, 'That uses two terms. The question asks for three.'],
        [v => Math.round((v.h + v.h * v.h / 2 + v.h ** 3 / 3) * 1e4) / 1e4, S`In the series of $\ln(1+x)$ the square term has a minus sign.`]
      ]
    },
    {
      question: S`Recognize the function and find $\sum_{n=0}^\infty \dfrac{(-1)^n (@g)^{2n}}{(2n)!}$. Give 3 decimals.`,
      first: { i: 0 },
      draw: r => ({ i: r.int(0, 7) }),
      work: (v, w) => { const g = ['\\pi/3', '2\\pi/3', '\\pi', '\\pi/2', '\\pi/6', '3\\pi/4', '5\\pi/6', '\\pi/4'][v.i], a = [60, 120, 180, 90, 30, 135, 150, 45][v.i] * Math.PI / 180, x = w.round(Math.cos(a), 3); return { g, a, x, s: Math.abs(Math.cos(a) - x) < 1e-9 ? '=' : '\\approx' }; },
      explanation: S`It is the cosine series at $x = @g$, so the sum is $\cos(@g) @s @x$.`,
      check: v => Math.abs(Math.cos(v.a) - v.x) < 0.0006,
      slips: [
        [v => Math.round(Math.sin(v.a) * 1e3) / 1e3, 'That is the sine. This series has only even powers, so it belongs to another function.'],
        [v => 1, 'That is only the first term. Recognize the whole series.']
      ]
    },
    {
      question: S`Evaluate the Lagrange bound $e^{@h}(@h)^@m/@m!$ for $P_@k$ of $e^x$ at $x = @h$, to 4 decimal places.`,
      first: { h: 0.5, k: 3 },
      draw: r => ({ h: r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.2, 1.5]), k: r.int(2, 4) }),
      work: (v, w) => { const m = v.k + 1, f = [1, 1, 2, 6, 24, 120][m]; let p = 0, t = 1; for (let n = 0; n <= v.k; n++) { p += t; t *= v.h / (n + 1); } return { m, f, E: w.round(Math.exp(v.h), 4), x: w.round(Math.exp(v.h) * v.h ** m / f, 4), y: w.round(Math.exp(v.h) - p, 4) }; },
      when: v => v.y >= 0.0005,
      explanation: S`Here $e^{@h} \approx @E$, so the bound is $\frac{@E \cdot @h^@m}{@f} \approx @x$. The actual error is about $@y$.`,
      check: v => Math.abs(Math.exp(v.h) * v.h ** v.m / v.f - v.x) < 0.00006,
      slips: [
        [v => Math.round(1e4 * v.h ** v.m / v.f) / 1e4, S`The factor $e^{@h}$ bounds the derivative. Keep it.`],
        [v => Math.round(1e4 * Math.exp(v.h) * v.h ** v.k / [1, 1, 2, 6, 24][v.k]) / 1e4, S`The bound uses the first term left out, with the power @m.`]
      ]
    },
    {
      question: S`Every derivative of $\cos x$ is at most $1$ in size. Using $|R_n(@X)| \le @X^{n+1}/(n+1)!$ for the series at $0$, find the smallest $n$ that guarantees an error at most $@e$ at $x = @X$.`,
      first: { X: 2, e: 0.01 },
      draw: r => ({ X: r.int(2, 4), e: r.pick([0.1, 0.05, 0.01, 0.005, 0.001, 0.0005, 0.0001]) }),
      work: (v, w) => { let n = 0, b = v.X, y = 0; while (b > v.e) { y = b; n++; b *= v.X / (n + 1); } return { x: n, m: n - 1, y: w.round(y, 5), z: w.round(b, 5) }; },
      hint: S`<p>Compute the bound for one $n$ after another until it is small enough.</p>`,
      explanation: S`The bound is about $@y$ at $n = @m$ and about $@z$ at $n = @x$.`,
      check: v => { const f = n => { let b = 1; for (let i = 1; i <= n + 1; i++) b *= v.X / i; return b; }; return f(v.x) <= v.e && f(v.m) > v.e; },
      slips: [
        [v => v.x - 1, S`At that $n$ the bound is still too large.`],
        [v => v.x + 1, S`A smaller $n$ already meets the limit.`]
      ]
    },
    {
      question: S`Estimate $\int_0^@u \sin(x^@k)\,dx$ with the first two nonzero terms of the series, to 4 decimal places.`,
      first: { b: 1, k: 2 },
      draw: r => ({ b: r.pick([0.7, 0.8, 0.9, 1.1, 1.2, 1.3, 1.4]), k: r.int(2, 4) }),
      work: (v, w) => { const m = v.k + 1, q = 3 * v.k + 1; return { u: v.b === 1 ? '1' : '{' + v.b + '}', m, q, t: 3 * v.k, d: 6 * q, x: w.round(v.b ** m / m - v.b ** q / (6 * q), 4) }; },
      when: v => v.x > 0.003 && v.b ** v.q / v.d >= 0.002 && v.b ** (5 * v.k + 1) / (120 * (5 * v.k + 1)) < 0.04,
      hint: S`<p>Substitute $x^@k$ into the sine series before you integrate.</p>`,
      explanation: S`$\int_0^{@b} \left(x^@k - \frac{x^{@t}}{6}\right)dx = \frac{@b^{@m}}{@m} - \frac{@b^{@q}}{@d} \approx @x$. The terms alternate and shrink, so the error is smaller than the next term.`,
      check: v => Math.abs(v.b ** v.m / v.m - v.b ** v.q / v.d - v.x) < 0.00006,
      slips: [
        [v => Math.round(1e4 * v.b ** v.m / v.m) / 1e4, 'That is one term. The question asks for two nonzero terms.'],
        [v => Math.round(1e4 * (v.b ** v.m / v.m - v.b ** v.q / v.q)) / 1e4, S`The second term of the sine series is $-\frac{u^3}{6}$. Keep the 6.`]
      ]
    },
    {
      question: S`Find $\lim_{x \to 0} \dfrac{e^{@ax} - 1 @s x - @t x^2}{x^3}$ from the series.`,
      first: { a: 2 },
      draw: r => ({ a: r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8]) }),
      work: (v, w) => ({ s: v.a > 0 ? '- ' + v.a : '+ ' + (-v.a), t: w.frac(v.a * v.a, 2), f: w.frac(v.a ** 3, 6), x: v.a ** 3 / 6 }),
      accept: (v, w) => [w.slash(v.a ** 3, 6)],
      explanation: S`The terms of $e^{@ax}$ up to the square cancel. The first term left is $\frac{(@ax)^3}{6}$, so the limit is $@f$.`,
      check: v => Math.abs((Math.expm1(v.a * 1e-3) - v.a * 1e-3 - v.a * v.a / 2 * 1e-6) / 1e-9 - v.x) < 0.02 * Math.abs(v.x),
      slips: [
        [v => v.a ** 3, S`The cube term of $e^u$ is divided by $3!$.`],
        [v => v.a ** 3 / 3, S`The factorial is $3! = 6$.`]
      ]
    }
  ];

  numbers['calculus2::applications-integrals'] = [
    {
      question: S`Compute $\int_0^@b @ax\,dx$.`,
      first: { a: 3, b: 2 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 9) }),
      work: v => ({ x: v.a * v.b * v.b / 2 }),
      explanation: S`$[@ax^2/2]_0^@b = @x$.`,
      check: v => v.x === v.a * v.b * v.b / 2,
      slips: [
        [v => v.a * v.b * v.b, S`The antiderivative of $@ax$ contains $\frac{x^2}{2}$.`],
        [v => v.a * v.b, 'That is the value of the integrand at the upper limit. Integrate first.']
      ]
    },
    {
      question: S`Average value of $f(x)=@c$ on any interval is:`,
      first: { c: 4 },
      draw: r => ({ c: r.int(2, 99) }),
      work: v => ({ x: v.c }),
      explanation: S`A constant function has an average value equal to the constant, here @x.`,
      check: v => v.x === v.c,
      slips: [
        [v => 1, 'The length of the interval cancels, and the value of the function remains.']
      ]
    },
    {
      question: S`Find the area between $y = @a - x^2$ and the $x$-axis. Give a fraction or 3 decimals.`,
      first: { k: 2 },
      draw: r => ({ k: r.int(2, 12) }),
      work: (v, w) => ({ a: v.k * v.k, f: w.frac(4 * v.k ** 3, 3), x: w.round(4 * v.k ** 3 / 3, 3) }),
      accept: (v, w) => (v.k % 3 === 0 ? [String(v.x)] : [String(v.x), w.slash(4 * v.k ** 3, 3)]),
      hint: S`<p>Where does the parabola cross the axis?</p>`,
      explanation: S`The curve meets the axis at $x = -@k$ and $x = @k$. So the area is $\int_{-@k}^{@k} (@a - x^2)\,dx = @f$.`,
      check: v => Math.abs(2 * (v.a * v.k - v.k ** 3 / 3) - v.x) < 0.0006,
      slips: [
        [v => Math.round(2 * v.k ** 3 / 3 * 1000) / 1000, S`That is only the part on one side of the $y$-axis.`],
        [v => 2 * v.k * v.a, 'That is the area of the rectangle around the region. Integrate the height of the curve.']
      ]
    },
    {
      question: S`Find the average value of $f(x) = @ax @s$ on $[@p, @q]$.`,
      first: { a: 2, b: 1, p: 1, q: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.sign() * r.int(1, 12), p: r.int(1, 5), q: r.int(7, 11) }),
      work: (v, w) => { const L = v.q - v.p, I = v.a * (v.q * v.q - v.p * v.p) / 2 + v.b * L; return { s: w.plus(v.b), L, I, x: I / L }; },
      accept: v => [String(v.x)],
      explanation: S`The integral is $@I$ and the length is $@L$. So the average is $\frac{@I}{@L} = @x$.`,
      slips: [
        [v => v.I, 'That is the integral. Divide it by the length of the interval.'],
        [v => v.a * (v.p + v.q) + 2 * v.b, 'You added the two end values. Their mean needs a division by 2.']
      ]
    },
    {
      question: S`Find the area enclosed by $y = x^2$ and $y = @l.`,
      first: { p: -1, d: 3 },
      draw: r => ({ p: -r.int(1, 8), d: r.pick([3, 6, 9, 12, 15]) }),
      work: (v, w) => { const q = v.p + v.d, s = v.p + q, t = -v.p * q; return { q, s, t, k: `${w.lead(s)}x ${w.plus(t)}`, l: `${w.lead(s)}x ${w.plus(t)}$`, f: w.frac(v.d ** 3, 6), x: v.d ** 3 / 6 }; },
      when: v => v.q > 1 && v.s !== 0,
      hint: S`<p>Solve $x^2 = @k$ for the limits.</p>`,
      explanation: S`The curves meet at $x = @p$ and $x = @q$. So the area is $\int_{@p}^{@q} (@k - x^2)\,dx = @f$.`,
      check: v => Math.abs((v.s * (v.q ** 2 - v.p ** 2) / 2 + v.t * v.d - (v.q ** 3 - v.p ** 3) / 3) - v.x) < 1e-9,
      slips: [
        [v => v.s * (v.q * v.q - v.p * v.p) / 2 + v.t * v.d, 'That is the area under the line. Subtract the area under the parabola.'],
        [v => -v.x, 'The sign is wrong. Take the upper curve minus the lower curve.']
      ]
    },
    {
      question: S`The region under $y = @a\sqrt{x}$, $0 \le x \le @b$, is revolved about the $x$-axis. Find the volume to 2 decimals.`,
      first: { n: 1, b: 4 },
      draw: r => ({ n: r.int(1, 5), b: r.int(2, 9) }),
      work: (v, w) => ({ a: w.lead(v.n), c: v.n * v.n, e: w.lead(v.n * v.n), h: w.frac(v.n * v.n * v.b * v.b, 2), x: w.round(Math.PI * v.n * v.n * v.b * v.b / 2, 2) }),
      explanation: S`Disks give $\pi\int_0^{@b} @ex\,dx = @h\pi \approx @x$.`,
      check: v => Math.abs(Math.PI * v.c * v.b * v.b / 2 - v.x) < 0.006,
      slips: [
        [v => Math.round(100 * PI * v.n * (2 / 3) * v.b ** 1.5) / 100, S`A disk has the area $\pi y^2$. Square the radius.`],
        [v => Math.round(100 * v.c * v.b * v.b / 2) / 100, S`The factor $\pi$ is missing.`]
      ]
    },
    {
      question: S`Find the length of the curve $y = \frac{2}{3}x^{3/2}$ from $x = 0$ to $x = @b$. Give a fraction or 3 decimals.`,
      first: { b: 3 },
      draw: r => ({ b: r.int(2, 40) }),
      work: (v, w) => ({ m: v.b + 1, x: w.round(2 / 3 * ((v.b + 1) ** 1.5 - 1), 3) }),
      accept: (v, w) => { const k = Math.round(Math.sqrt(v.m)); return k * k === v.m && (k ** 3 - 1) % 3 !== 0 ? [String(v.x), w.slash(2 * (k ** 3 - 1), 3)] : [String(v.x)]; },
      explanation: S`Here $y' = \sqrt{x}$. So the length is $\int_0^{@b} \sqrt{1 + x}\,dx = \frac{2}{3}(@m^{3/2} - 1) \approx @x$.`,
      check: v => Math.abs(2 / 3 * (v.m ** 1.5 - 1) - v.x) < 0.0006,
      slips: [
        [v => Math.round(1000 * 2 / 3 * v.b ** 1.5) / 1000, S`That is the value of $y$ at the end. The length integrates $\sqrt{1 + (y')^2}$.`],
        [v => Math.round(1000 * 2 / 3 * v.m ** 1.5) / 1000, S`Subtract the value of the antiderivative at $x = 0$.`]
      ]
    },
    {
      question: S`A rod on $0 \le x \le @L$ m has density $\lambda(x) = @a + x^2$ kg/m. Find its mass in kg. Give a fraction or 3 decimals.`,
      first: { L: 2, a: 3 },
      draw: r => ({ L: r.int(2, 8), a: r.int(1, 12) }),
      work: (v, w) => { const p = 3 * v.a * v.L + v.L ** 3; return { p, k: w.lead(v.a), c: v.L ** 3, f: w.frac(p, 3), x: w.round(p / 3, 3) }; },
      accept: (v, w) => (v.p % 3 === 0 ? [String(v.x)] : [String(v.x), w.slash(v.p, 3)]),
      explanation: S`$\left[@kx + \frac{x^3}{3}\right]_0^{@L} = @f$ kg.`,
      check: v => Math.abs(v.a * v.L + v.L ** 3 / 3 - v.x) < 0.0006,
      slips: [
        [v => (v.a + v.L * v.L) * v.L, 'The density changes along the rod. Integrate it instead of using the value at the end.'],
        [v => v.a + v.L * v.L, 'That is the density at the end of the rod. The mass is the integral of the density.']
      ]
    },
    {
      question: S`The region between $y = @ax$ and $y = x^2$ turns around the $x$-axis. Find the volume to 2 decimals.`,
      first: { a: 2 },
      draw: r => ({ a: r.pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]) }),
      work: (v, w) => ({ x: w.round(2 * Math.PI * v.a ** 5 / 15, 2) }),
      explanation: S`The curves meet at $x = 0$ and $x = @a$. The volume is $\pi\int_0^{@a} \left((@ax)^2 - x^4\right)dx = \frac{2\pi \cdot @a^5}{15} \approx @x$.`,
      check: v => Math.abs(Math.PI * (v.a * v.a * v.a ** 3 / 3 - v.a ** 5 / 5) - v.x) < 0.006,
      slips: [
        [v => Math.round(100 * PI * v.a ** 5 / 30) / 100, 'Square each radius first, and then subtract.'],
        [v => Math.round(100 * PI * v.a ** 5 / 3) / 100, 'That is the solid from the line alone. Remove the inner solid.']
      ]
    },
    {
      question: S`A cylindrical tank of radius $@r$ m and height $@h$ m is full of water. Find the work to pump it out over the top, in kJ to 1 decimal. Use $\rho = 1000$ kg/m³ and $g = 9.81$ m/s².`,
      first: { r: 1, h: 3 },
      draw: r => ({ r: r.int(1, 5), h: r.int(2, 9) }),
      work: (v, w) => ({ k: w.round(v.r * v.r * v.h * v.h / 2, 1), x: w.round(9.81 * Math.PI * v.r * v.r * v.h * v.h / 2, 1) }),
      hint: S`<p>A layer at height $y$ is lifted $@h - y$.</p>`,
      explanation: S`$W = \rho g \pi \cdot @r^2 \int_0^{@h} (@h - y)\,dy = @k\pi\rho g$ J, which is about $@x$ kJ.`,
      check: v => Math.abs(1000 * 9.81 * Math.PI * v.k / 1000 - v.x) < 0.06,
      slips: [
        [v => Math.round(10 * 9.81 * PI * v.r * v.r * v.h * v.h) / 10, 'That lifts all the water the full height. Each layer travels its own distance.'],
        [v => Math.round(1000 * 9.81 * PI * v.k), 'The question asks for kilojoules.']
      ]
    },
    {
      question: S`The region under $y = @a\sin x$, $0 \le x \le \pi$, turns around the $y$-axis. Find the volume to 2 decimals.`,
      first: { a: 3 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ d: 2 * v.a, x: w.round(2 * Math.PI * Math.PI * v.a, 2) }),
      explanation: S`Shells give $2\pi\int_0^{\pi} x \cdot @a\sin x\,dx = @d\pi^2 \approx @x$.`,
      check: v => Math.abs(v.d * Math.PI ** 2 - v.x) < 0.006,
      slips: [
        [v => Math.round(100 * PI * PI * v.a * v.a / 2) / 100, S`That turns around the $x$-axis. For the $y$-axis use shells.`],
        [v => Math.round(100 * 4 * PI * v.a) / 100, S`A shell has the radius $x$. The integrand contains $x \sin x$.`]
      ]
    },
    {
      question: S`Find the area between $y = @a\sin x$ and $y = @a\cos x$ for $0 \le x \le \pi/2$, to 3 decimals.`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ d: 2 * v.a, x: w.round(2 * v.a * (Math.SQRT2 - 1), 3) }),
      explanation: S`The curves cross at $\pi/4$, and both pieces have the same area. The total is $@d(\sqrt{2} - 1) \approx @x$.`,
      check: v => Math.abs(v.d * (Math.SQRT2 - 1) - v.x) < 0.0006,
      slips: [
        [v => 0, S`The curves cross at $\pi/4$. Split the integral there and keep each area positive.`],
        [v => Math.round(1000 * v.a * (Math.SQRT2 - 1)) / 1000, 'That is one of the two pieces.']
      ]
    }
  ];

  numbers['calculus2::parametric-polar'] = [
    {
      question: S`Convert polar $(@r,@t)$ to rectangular coordinates.`,
      first: { r: 2, i: 0 },
      draw: r => ({ r: r.int(2, 20), i: r.int(0, 3) }),
      work: v => { const t = ['\\pi/2', '\\pi', '3\\pi/2', '2\\pi'][v.i], c = [0, -1, 0, 1][v.i], s = [1, 0, -1, 0][v.i]; return { t, m: v.r * c, n: v.r * s, x: v.r * c }; },
      accept: v => [`(${v.m},${v.n})`, `(${v.m}, ${v.n})`],
      explanation: S`$x = @r\cos(@t) = @m$ and $y = @r\sin(@t) = @n$.`,
      check: v => Math.abs(v.m * v.m + v.n * v.n - v.r * v.r) < 1e-9,
      slips: [
        [v => `(${v.n},${v.m})`, S`You swapped the coordinates. The first one uses the cosine.`]
      ]
    },
    {
      question: S`For $x=@at$, $y=@bt^2$, find $dy/dx$.`,
      first: { a: 4, c: 1 },
      draw: r => ({ a: r.int(2, 9), c: r.int(1, 7) }),
      work: (v, w) => { const g = w.gcd(2 * v.c, v.a), n = 2 * v.c / g, d = v.a / g; return { b: w.lead(v.c), n, d, f: (d === 1 ? (n === 1 ? 't' : n + 't') : '\\frac{' + (n === 1 ? '' : n) + 't}{' + d + '}'), x: v.c }; },
      accept: v => { const top = v.n === 1 ? 't' : v.n + 't'; return v.d === 1 ? [top] : [top + '/' + v.d, '(' + v.n + '/' + v.d + ')t']; },
      explanation: S`$dy/dx = \frac{dy/dt}{dx/dt}$, and here $dx/dt = @a$. This gives $@f$.`,
      check: v => Math.abs(2 * v.c * 1.7 / v.a - v.n * 1.7 / v.d) < 1e-9,
      slips: [
        [v => `${v.a}/(${2 * v.c}t)`, S`That is $dx/dy$. Put $dy/dt$ on top.`],
        [v => `${2 * v.c}t`, S`That is $dy/dt$. Divide it by $dx/dt = @a$.`]
      ]
    },
    {
      question: S`For $x = @at @s$, $y = @ct @u$, find $\frac{dy}{dx}$.`,
      first: { a: 2, b: 1, m: 3, d: -4 },
      draw: r => ({ a: r.int(2, 6), b: r.sign() * r.int(1, 9), m: r.sign() * r.int(2, 9), d: r.sign() * r.int(1, 9) }),
      work: (v, w) => ({ s: w.plus(v.b), u: w.plus(v.d), c: v.a * v.m, x: v.m }),
      explanation: S`$\frac{dy}{dx} = \frac{@c}{@a} = @x$: the path is a line.`,
      slips: [
        [v => 1 / v.m, S`That is $\frac{dx}{dy}$. Put the derivative of $y$ on top.`],
        [v => v.c - v.a, 'Divide the two time derivatives.']
      ]
    },
    {
      question: S`Find the rectangular $x$-coordinate of the polar point $(@r, @t)$.`,
      first: { k: 2, i: 0 },
      draw: r => ({ k: r.int(1, 12), i: r.int(0, 4) }),
      work: v => { const t = ['\\pi/3', '2\\pi/3', '\\pi', '4\\pi/3', '5\\pi/3'][v.i], c = [0.5, -0.5, -1, -0.5, 0.5][v.i]; return { r: 2 * v.k, t, c, x: 2 * v.k * c }; },
      explanation: S`$x = r\cos\theta = @r \cdot \cos(@t) = @x$.`,
      check: v => v.x === v.r * v.c,
      slips: [
        [v => Math.round(v.r * Math.sin([1, 2, 3, 4, 5][v.i] * PI / 3) * 1000) / 1000, S`That is the $y$-coordinate. The $x$-coordinate uses the cosine.`],
        [v => v.r, S`That is the distance from the origin. Multiply it by $\cos\theta$.`]
      ]
    },
    {
      question: S`For $x = e^{@at}$ and $y = e^{-@bt}$, find $\frac{dy}{dx}$ at $t = 0$.`,
      first: { a: 2, b: 3 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 12) }),
      work: (v, w) => ({ f: w.frac(-v.b, v.a), x: -v.b / v.a }),
      when: v => v.a !== v.b,
      accept: (v, w) => [w.slash(-v.b, v.a)],
      explanation: S`At $t = 0$ you have $\frac{dx}{dt} = @a$ and $\frac{dy}{dt} = -@b$. So the slope is $@f$.`,
      check: v => Math.abs((Math.exp(-v.b * 1e-5) - Math.exp(v.b * 1e-5)) / (Math.exp(v.a * 1e-5) - Math.exp(-v.a * 1e-5)) - v.x) < 1e-6,
      slips: [
        [v => v.b / v.a, S`The exponent of $y$ is negative, so $y$ decreases.`],
        [v => -v.a / v.b, S`That is $\frac{dx}{dy}$. Divide $\frac{dy}{dt}$ by $\frac{dx}{dt}$.`]
      ]
    },
    {
      question: S`Find the area inside the cardioid $r = @a(1 + \cos\theta)$. Give 2 decimals.`,
      first: { a: 2 },
      draw: r => ({ a: r.int(2, 20) }),
      work: (v, w) => ({ q: v.a * v.a, f: w.frac(3 * v.a * v.a, 2), x: w.round(3 * Math.PI * v.a * v.a / 2, 2) }),
      explanation: S`$\frac{1}{2}\int_0^{2\pi} @q(1 + \cos\theta)^2\,d\theta = @f\pi \approx @x$.`,
      check: v => Math.abs(1.5 * Math.PI * v.q - v.x) < 0.006,
      slips: [
        [v => Math.round(100 * PI * v.q) / 100, S`The square $(1 + \cos\theta)^2$ also contains $\cos^2\theta$, which adds area.`],
        [v => Math.round(100 * 3 * PI * v.q) / 100, S`The area formula has the factor $\frac{1}{2}$.`]
      ]
    },
    {
      question: S`Find the length of $x = @at^2$, $y = @ct^3$ for $0 \le t \le @b$, to 4 decimals.`,
      first: { k: 1, b: 1 },
      draw: r => ({ k: r.int(1, 6), b: r.int(1, 4) }),
      work: (v, w) => ({ u: v.b === 1 ? '1\\,' : v.b, e: 6 * v.k, a: 3 * v.k, c: 2 * v.k, d: 2 * v.k, m: 1 + v.b * v.b, x: w.round(2 * v.k * ((1 + v.b * v.b) ** 1.5 - 1), 4) }),
      hint: S`<p>Integrate $\sqrt{(x')^2 + (y')^2}$.</p>`,
      explanation: S`The length is $\int_0^{@u} @et\sqrt{1 + t^2}\,dt = @d(@m^{3/2} - 1) \approx @x$.`,
      check: v => { let s = 0; const h = v.b / 2000; for (let i = 0; i < 2000; i++) { const t = (i + 0.5) * h; s += Math.hypot(2 * v.a * t, 3 * v.c * t * t) * h; } return Math.abs(s - v.x) < 0.001; },
      slips: [
        [v => Math.round(1e4 * Math.hypot(v.a * v.b * v.b, v.c * v.b ** 3)) / 1e4, 'That is the straight distance between the ends. The path is curved.'],
        [v => Math.round(1e4 * v.d * v.m ** 1.5) / 1e4, S`Subtract the value of the antiderivative at $t = 0$.`]
      ]
    },
    {
      question: S`For $x = t^2$, $y = t^3$, find $\frac{d^2y}{dx^2}$ at $t = @k$.`,
      first: { k: 1 },
      draw: r => ({ k: r.int(1, 12) }),
      work: (v, w) => ({ d: 2 * v.k, f: w.frac(3, 4 * v.k), x: 3 / (4 * v.k) }),
      accept: (v, w) => [w.slash(3, 4 * v.k)],
      explanation: S`$\frac{dy}{dx} = \frac{3t}{2}$. Its derivative with respect to $t$ is $\frac{3}{2}$, and $\frac{dx}{dt} = @d$ here. So the value is $\frac{3/2}{@d} = @f$.`,
      check: v => Math.abs((1.5 * (v.k + 1e-4) - 1.5 * (v.k - 1e-4)) / ((v.k + 1e-4) ** 2 - (v.k - 1e-4) ** 2) - v.x) < 1e-6,
      slips: [
        [v => 3 * v.k / 2, S`That is $\frac{dy}{dx}$. Differentiate once more.`],
        [v => 3 / 2, S`Divide the $t$-derivative of $\frac{dy}{dx}$ by $\frac{dx}{dt}$.`]
      ]
    },
    {
      question: S`Find the area of one petal of $r = @a\sin @n\theta$, to 4 decimals.`,
      first: { a: 2, n: 2 },
      draw: r => ({ a: r.int(2, 9), n: r.int(2, 6) }),
      work: (v, w) => ({ q: v.a * v.a, f: v.a * v.a === 4 * v.n ? '' : w.frac(v.a * v.a, 4 * v.n), x: w.round(Math.PI * v.a * v.a / (4 * v.n), 4) }),
      explanation: S`One petal runs from 0 to $\pi/@n$. So the area is $\frac{1}{2}\int_0^{\pi/@n} @q\sin^2 @n\theta\,d\theta = @f\pi \approx @x$.`,
      check: v => Math.abs(Math.PI * v.q / (4 * v.n) - v.x) < 0.00006,
      slips: [
        [v => Math.round(1e4 * PI * v.q * (v.n % 2 ? 1 : 2) / 4) / 1e4, 'That is the area of all the petals together.'],
        [v => Math.round(1e4 * PI * v.q / (2 * v.n)) / 1e4, S`The area formula has the factor $\frac{1}{2}$.`]
      ]
    },
    {
      question: S`A wheel of radius @r rolls along the x-axis. A point on its rim draws the cycloid $x = @r(t - \sin t)$, $y = @r(1 - \cos t)$. Find the area under one arch, $0 \le t \le 2\pi$, to 2 decimals.`,
      first: { r: 2 },
      draw: r => ({ r: r.int(2, 20) }),
      work: (v, w) => ({ q: v.r * v.r, c: 3 * v.r * v.r, x: w.round(3 * Math.PI * v.r * v.r, 2) }),
      explanation: S`$\int_0^{2\pi} @q(1 - \cos t)^2\,dt = @c\pi \approx @x$.`,
      check: v => Math.abs(3 * Math.PI * v.q - v.x) < 0.006,
      slips: [
        [v => Math.round(100 * PI * v.q) / 100, 'That is the area of the wheel. Integrate under the arch.'],
        [v => Math.round(100 * 2 * PI * v.q) / 100, S`The square $(1 - \cos t)^2$ also contains $\cos^2 t$, which adds area.`]
      ]
    },
    {
      question: S`Find the length of one arch of the cycloid $x = @r(t - \sin t)$, $y = @r(1 - \cos t)$, $0 \le t \le 2\pi$.`,
      first: { r: 3 },
      draw: r => ({ r: r.int(2, 40) }),
      work: v => ({ d: 2 * v.r, x: 8 * v.r }),
      explanation: S`The speed is $@d\sin\frac{t}{2}$, and $\int_0^{2\pi} \sin\frac{t}{2}\,dt = 4$. So the length is $@d \cdot 4 = @x$.`,
      slips: [
        [v => Math.round(1000 * 2 * PI * v.r) / 1000, 'That is the width of the arch along the ground. The curve is longer.'],
        [v => 4 * v.r, S`Evaluate $\cos\frac{t}{2}$ at both ends. The two values have opposite signs.`]
      ]
    },
    {
      question: S`A projectile follows $x = @at$, $y = @bt - 5t^2$ (meters, seconds). Find the slope of the path at $t = @k$. Give a fraction or 4 decimals.`,
      first: { a: 30, b: 40, k: 6 },
      draw: r => ({ a: 5 * r.int(2, 12), b: 5 * r.int(4, 12), k: r.int(1, 12) }),
      work: (v, w) => ({ d: 10 * v.k, n: v.b - 10 * v.k, f: w.frac(v.b - 10 * v.k, v.a), x: w.round((v.b - 10 * v.k) / v.a, 4), t: v.b - 10 * v.k < 0 ? 'descending' : 'rising' }),
      when: v => v.n !== 0 && v.k * 5 <= v.b,
      accept: (v, w) => [String(v.x), w.slash(v.n, v.a)],
      explanation: S`The slope is $\frac{@b - @d}{@a} = @f$. The projectile is @t.`,
      check: v => Math.abs((v.b - 10 * v.k) / v.a - v.x) < 0.00006,
      slips: [
        [v => v.n, S`That is $y'(t)$. Divide it by $x'(t)$.`],
        [v => Math.round(1e4 * (v.b * v.k - 5 * v.k * v.k) / (v.a * v.k)) / 1e4, S`The slope uses the derivatives of $x$ and $y$, not their values.`]
      ]
    }
  ];

  numbers['calculus2::first-order-differential-equations'] = [
    {
      question: S`Solve $dy/dx=@ax$ with $y(0)=@c$.`,
      first: { k: 1, c: 5 },
      draw: r => ({ k: r.int(1, 8), c: r.int(1, 20) }),
      work: (v, w) => ({ a: 2 * v.k, m: w.lead(v.k), x: v.k }),
      accept: v => [`${v.k === 1 ? '' : v.k}x^2 + ${v.c}`],
      explanation: S`Integrate to get $y = @mx^2 + C$. Since $y(0) = @c$, $C = @c$.`,
      check: v => Math.abs((v.k * 1.0001 ** 2 - v.k * 0.9999 ** 2) / 0.0002 - v.a) < 1e-5,
      slips: [
        [v => `${v.a}x^2 + ${v.c}`, S`The antiderivative of $x$ is $\frac{x^2}{2}$. Keep the one half.`],
        [v => `${v.k === 1 ? '' : v.k}x^2`, S`Use the value at $x = 0$ to find the constant.`]
      ]
    },
    {
      question: S`For $dy/dx=@ky$ and $y(0)=@c$, what is $y(x)$?`,
      first: { k: 0.5, c: 8 },
      draw: r => ({ k: r.pick([-3, -2, -0.5, -0.2, 0.2, 0.3, 0.4, 0.5, 2, 3, 4]), c: r.int(2, 20) }),
      work: v => ({ x: v.c }),
      accept: v => [`${v.c}e^(${v.k}x)`, `${v.c}e^{${v.k}x}`],
      explanation: S`Every solution of $y' = @ky$ has the form $y = Ce^{@kx}$. The initial value gives $C = @c$.`,
      check: v => Math.abs(v.c * (Math.exp(v.k * 0.0001) - Math.exp(-v.k * 0.0001)) / 0.0002 - v.k * v.c) < 1e-4,
      slips: [
        [v => `e^(${v.k}x) + ${v.c}`, 'The constant multiplies the exponential.'],
        [v => `${v.c}e^x`, S`The rate constant belongs in the exponent.`]
      ]
    },
    {
      question: S`Solve $y' = @a$, $y(0) = @b$, and give $y(@k)$.`,
      first: { a: 4, b: 1, k: 2 },
      draw: r => ({ a: r.int(2, 12), b: r.int(1, 15), k: r.int(2, 9) }),
      work: v => ({ x: v.a * v.k + v.b }),
      hint: S`<p>Integrate a constant rate.</p>`,
      explanation: S`$y = @ax + @b$, so $y(@k) = @x$.`,
      check: v => v.x === v.a * v.k + v.b,
      slips: [
        [v => v.a * v.k, 'Add the initial value.'],
        [v => v.a + v.b, 'Multiply the rate by the value of $x$ that is asked.']
      ]
    },
    {
      question: S`A sample decays by $N' = -@kN$ with $N(0) = @n$ g. Find $N(@t)$ in grams, to 2 decimals.`,
      first: { k: 0.2, n: 50, t: 5 },
      draw: r => ({ k: r.pick([0.1, 0.2, 0.3, 0.4, 0.5]), n: 10 * r.int(2, 30), t: r.int(2, 8) }),
      work: (v, w) => ({ e: w.round(v.k * v.t, 1), x: w.round(v.n * Math.exp(-v.k * v.t), 2) }),
      explanation: S`$@ne^{-@e} \approx @x$ g.`,
      check: v => Math.abs(v.n * Math.exp(-v.k * v.t) - v.x) < 0.006,
      slips: [
        [v => Math.round(100 * v.n * Math.exp(v.k * v.t)) / 100, 'The sample decays, so the exponent is negative.'],
        [v => Math.round(100 * v.n * (1 - v.k) ** v.t) / 100, S`The rate is continuous. Use the exponential with base $e$.`]
      ]
    },
    {
      question: S`Solve $y' = @axy$, $y(0) = @c$, and give $y(1)$ to 3 decimals.`,
      first: { a: 2, c: 1 },
      draw: r => ({ a: r.int(2, 6), c: r.int(2, 9) }),
      work: (v, w) => ({ e: w.lead(v.a / 2), h: v.a / 2, x: w.round(v.c * Math.exp(v.a / 2), 3) }),
      hint: S`<p>Separate: $dy/y = @ax\,dx$.</p>`,
      explanation: S`Separating gives $\ln|y| = @ex^2 + K$. So $y = @c \cdot e^{@ex^2}$ and $y(1) \approx @x$.`,
      check: v => Math.abs(v.c * Math.exp(v.h) - v.x) < 0.0006,
      slips: [
        [v => Math.round(1000 * v.c * Math.exp(v.a)) / 1000, S`The integral of $@ax$ contains $\frac{x^2}{2}$.`],
        [v => Math.round(1000 * (Math.exp(v.a / 2) + v.c - 1)) / 1000, 'The constant from separating multiplies the exponential.']
      ]
    },
    {
      question: S`A drink at $@h^\circ$C sits in a $@r^\circ$C room with $T' = -@k(T - @r)$, $t$ in minutes. Find $T(@t)$ to 1 decimal.`,
      first: { h: 90, r: 20, k: 0.1, t: 10 },
      draw: r => ({ h: r.int(60, 95), r: r.int(15, 28), k: r.pick([0.05, 0.1, 0.2]), t: r.int(4, 20) }),
      work: (v, w) => ({ d: v.h - v.r, e: w.round(v.k * v.t, 2), x: w.round(v.r + (v.h - v.r) * Math.exp(-v.k * v.t), 1) }),
      hint: S`<p>Solve for the difference $T - @r$.</p>`,
      explanation: S`$@r + @de^{-@e} \approx @x^\circ$C.`,
      check: v => Math.abs(v.r + v.d * Math.exp(-v.k * v.t) - v.x) < 0.06,
      slips: [
        [v => Math.round(10 * v.h * Math.exp(-v.k * v.t)) / 10, 'Only the difference from the room temperature decays.'],
        [v => Math.round(10 * (v.r + v.h * Math.exp(-v.k * v.t))) / 10, 'The difference starts at the drink temperature minus the room temperature.']
      ]
    },
    {
      question: S`For $y' + @ay = @b$, $y(0) = @c$, what value does $y$ approach?`,
      first: { a: 2, m: 3, c: 0 },
      draw: r => ({ a: r.int(2, 9), m: r.int(2, 20), c: r.int(0, 30) }),
      work: v => ({ b: v.a * v.m, x: v.m }),
      when: v => v.c !== v.m,
      hint: S`<p>Find the constant solution.</p>`,
      explanation: S`A constant solution has $y' = 0$. So $@ay = @b$, which gives the constant @x. The solution tends to this value.`,
      check: v => v.a * v.x === v.b,
      slips: [
        [v => v.b, S`Set $y' = 0$ and then solve for $y$. There is still a factor in front of $y$.`],
        [v => v.c, S`That is the starting value. Ask what happens after a long time.`]
      ]
    },
    {
      question: S`Take two Euler steps of size $0.5$ for $y' = x + @ay$, $y(0) = @c$. Give the estimate of $y(1)$.`,
      first: { k: 1, c: 1 },
      draw: r => ({ k: r.pick([1, 2, 4]), c: r.int(1, 9) }),
      work: (v, w) => { const u = v.c * (1 + 0.5 * v.k), s = 0.5 + v.k * u; return { a: w.lead(v.k), u, s, x: w.round(u + 0.5 * s, 3) }; },
      hint: S`<p>Update $y$ with the slope at the start of each step.</p>`,
      explanation: S`After the first step the estimate is @u. The slope there is @s. So $@u + 0.5 \cdot @s = @x$.`,
      check: v => { let x = 0, y = v.c; for (let i = 0; i < 2; i++) { y += 0.5 * (x + v.k * y); x += 0.5; } return Math.abs(y - v.x) < 0.001; },
      slips: [
        [v => v.c * (1 + 0.5 * v.k), 'That is after one step. Take the second step.'],
        [v => v.c * (1 + 0.5 * v.k) * (1 + 0.5 * v.k), S`The second slope includes the new value of $x$ too.`]
      ]
    },
    {
      question: S`Solve $y' + \frac{y}{x} = x$ with $y(1) = @c$ for $x > 0$. Give $y(@k)$ to 4 decimals.`,
      first: { c: 1, k: 2 },
      draw: r => ({ c: r.int(1, 12), k: r.int(2, 6) }),
      work: (v, w) => { const p = v.k ** 3 + 3 * v.c - 1; return { q: 3 * v.c - 1, f: w.frac(p, 3 * v.k), x: w.round(p / (3 * v.k), 4) }; },
      accept: (v, w) => [String(v.x), w.slash(v.k ** 3 + v.q, 3 * v.k)],
      hint: S`<p>The integrating factor is $x$.</p>`,
      explanation: S`$(xy)' = x^2$, so $y = \frac{x^2}{3} + \frac{@q}{3x}$ and $y(@k) = @f$.`,
      check: v => Math.abs(v.k * v.k / 3 + v.q / (3 * v.k) - v.x) < 0.00006,
      slips: [
        [v => Math.round(1e4 * (v.k * v.k / 3 + v.c - 1 / 3)) / 1e4, S`After you divide by $x$, the constant is divided by $x$ too.`],
        [v => Math.round(1e4 * v.k * v.k / 3) / 1e4, S`Use the value at $x = 1$ to find the constant.`]
      ]
    },
    {
      question: S`A $@V$ L tank holds $@s$ kg of salt. Brine with $@c$ kg/L flows in at $@q$ L/min, and the mixed solution flows out at the same rate. Find the salt after $@t$ min, in kg to 2 decimals.`,
      first: { V: 100, s: 10, c: 0.2, q: 5, t: 20 },
      draw: r => ({ V: 100 * r.int(1, 5), s: r.int(2, 30), c: r.pick([0.1, 0.2, 0.3, 0.4, 0.5]), q: r.int(2, 10), t: 5 * r.int(2, 12) }),
      work: (v, w) => { const L = w.round(v.c * v.V, 1), k = w.frac(v.q, v.V), e = w.round(v.q * v.t / v.V, 3); return { L, k, e, d: w.round(v.s - L, 1), m: (v.s > L ? '+ ' : '- ') + (Math.abs(w.round(v.s - L, 1)) === 1 ? '' : Math.abs(w.round(v.s - L, 1))), i: w.round(v.c * v.q, 2), x: w.round(L + (v.s - L) * Math.exp(-v.q * v.t / v.V), 2) }; },
      when: v => v.d !== 0 && v.e >= 0.1,
      hint: S`<p>Rate of change is salt in minus salt out.</p>`,
      explanation: S`Each minute $@i$ kg flows in, and $@k$ of the salt flows out. So $s' = @i - @ks$, with the solution $s = @L @me^{-kt}$ for $k = @k$. This gives $s(@t) \approx @x$.`,
      check: v => Math.abs(v.L + (v.s - v.L) * Math.exp(-v.q * v.t / v.V) - v.x) < 0.006,
      slips: [
        [v => Math.round(100 * (v.s + v.c * v.q * v.t)) / 100, 'Salt also leaves the tank with the solution that flows out.'],
        [v => v.L, 'That is the amount after a very long time. The question asks about one moment.']
      ]
    },
    {
      question: S`A logistic population has $P' = @rP(1 - P/@K)$ and $P(0) = @a$. At what time, in years to 2 decimals, does $P$ reach $@h$?`,
      first: { r: 0.5, K: 1000, m: 10 },
      draw: r => ({ r: r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8]), K: r.pick([200, 400, 800, 1000, 2000, 5000]), m: r.pick([4, 5, 8, 10, 20, 40]) }),
      work: (v, w) => ({ a: v.K / v.m, h: v.K / 2, n: v.m - 1, x: w.round(Math.log(v.m - 1) / v.r, 2) }),
      hint: S`<p>Time is $\int \frac{dP}{P'}$.</p>`,
      explanation: S`The solution is $P = \frac{@K}{1 + @ne^{-@rt}}$. It equals $@h$ when $@ne^{-@rt} = 1$, so $t = \frac{\ln @n}{@r} \approx @x$ years.`,
      check: v => Math.abs(v.K / (1 + v.n * Math.exp(-v.r * v.x)) - v.h) < v.K * 0.002,
      slips: [
        [v => Math.round(100 * Math.log(v.m / 2) / v.r) / 100, 'That is exponential growth. The logistic factor slows the growth down.'],
        [v => Math.round(100 * Math.log(v.m - 1)) / 100, 'Divide the logarithm by the growth rate.']
      ]
    },
    {
      question: S`A $@m$ kg object falls with drag $@kv$ newtons, so $@mv' = @mg - @kv$ with $g = 9.81$ m/s². Find the terminal speed in m/s.`,
      first: { m: 2, k: 0.5 },
      draw: r => ({ m: r.int(2, 20), k: r.pick([1.5, 2, 2.5, 3, 4, 5, 6, 8]) }),
      work: (v, w) => ({ x: w.round(9.81 * v.m / v.k, 2) }),
      when: v => v.x >= 5 && v.x <= 90,
      hint: S`<p>At terminal speed the acceleration is zero.</p>`,
      explanation: S`$@kv = @mg$, so $v \approx @x$ m/s.`,
      check: v => Math.abs(9.81 * v.m / v.k - v.x) < 0.006,
      slips: [
        [v => Math.round(100 * v.m / v.k) / 100, S`The weight is $mg$. Include $g$.`],
        [v => Math.round(100 * 9.81 / v.k) / 100, 'The mass stays in the weight term.']
      ]
    }
  ];
})();
