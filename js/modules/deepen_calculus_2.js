/* Deeper practice for calculus-2. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  /* Compact item builders. */
  const F = (difficulty, question, accept, tolerance, verify, hint, explanation) =>
    ({ difficulty, question, accept: [].concat(accept), tolerance, verify, placeholder: 'Number', hint: `<p>${hint}</p>`, explanation });
  const place = (right, wrongs, at) => {
    const options = wrongs.map(w => w[0]);
    options.splice(at, 0, right);
    const wrongExplanations = {};
    wrongs.forEach((w, i) => { wrongExplanations[i < at ? i : i + 1] = w[1]; });
    return { options, correctIndex: at, wrongExplanations };
  };
  const M = (difficulty, question, right, wrongs, at, hint, correctExplanation) =>
    Object.assign({ difficulty, question, hint: `<p>${hint}</p>`, correctExplanation }, place(right, wrongs, at));
  const Y = (difficulty, scenario, right, wrongs, at, explanation) =>
    Object.assign({ difficulty, scenario, explanation }, place(right, wrongs, at));
  const P = (question, accept, tolerance, verify, explanation) =>
    ({ question, accept: [].concat(accept), tolerance, verify, placeholder: 'Number', explanation });
  const MP = (difficulty, question, parts, completionMessage) => ({ difficulty, question, parts, completionMessage });
  const K = (type, front, back) => ({ type, front, back });
  const H = (check, detail) => ({ check, detail });
  const X = (claim, breaks, lesson) => ({ claim, breaks, lesson });

  /* Simpson's rule, used to check integrals without an antiderivative. */
  const quad = (f, a, b, n = 2000) => {
    const h = (b - a) / n;
    let sum = f(a) + f(b);
    for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
    return sum * h / 3;
  };

  window.DeepenContent.add('calculus-2', {
    'integration-fundamentals': {
      freeResponse: [
        F('hard', S`A battery charger delivers current $I(t) = 2e^{-t/3}$ amperes, $t$ in hours. How much charge, in ampere-hours to 2 decimals, flows in the first $6$ hours?`,
          5.19, 6e-3, () => quad(t => 2 * Math.exp(-t / 3), 0, 6),
          S`Charge is the integral of current over time.`,
          S`$\left[-6e^{-t/3}\right]_0^6 = 6(1 - e^{-2}) \approx 5.19$.`)
      ],
      strategySelect: [
        Y('medium', S`You need $\int_{-2}^{2} \sqrt{4 - x^2}\,dx$ quickly and exactly. What is the best route?`,
          S`Recognize the area of a half disk of radius $2$`,
          [[S`Power rule on $(4 - x^2)^{1/2}$`, S`The power rule needs the derivative of the inside as a factor, which is missing.`],
            [S`Integrate $2 - x$ instead`, S`A square root does not split over a difference.`],
            [S`Use odd symmetry to get $0$`, S`The integrand is even and nonnegative.`]], 0,
          S`The graph is the upper half circle, so the area is $\frac{1}{2}\pi \cdot 2^2 = 2\pi$.`)
      ],
      flashCards: [
        K('define', S`What is a Riemann sum?`, S`$\sum f(x_i^*)\,\Delta x_i$: heights sampled in each subinterval times widths.`),
        K('apply', S`How do you find the average value of $f$ on $[a,b]$?`, S`Divide $\int_a^b f(x)\,dx$ by $b - a$.`),
        K('why', S`Why does an indefinite integral carry $+C$?`, S`Constants have derivative zero, and on an interval any two antiderivatives differ by a constant.`)
      ],
      verificationHabits: [
        H('Sign', S`Compare the sign of the answer with where the graph sits relative to the axis.`),
        H('Order of magnitude', S`Bound the integral by rectangles: width times smallest and largest height.`),
        H('Dimensions', S`Rate times time gives an amount. Check the unit of the result.`),
        H('Special value', S`Differentiate an antiderivative and compare with the integrand at one point.`)
      ],
      counterexamples: [
        X(S`The integral of a product is the product of the integrals.`,
          S`$\int_0^1 x \cdot x\,dx = \frac{1}{3}$, but $\left(\int_0^1 x\,dx\right)^2 = \frac{1}{4}$.`,
          S`Linearity covers sums and constant multiples only.`),
        X(S`Every bounded function on $[0,1]$ is Riemann integrable.`,
          S`Let $f$ be $1$ at rationals and $0$ at irrationals. Upper sums are $1$ and lower sums are $0$.`,
          S`Integrability needs more than boundedness, for example continuity.`)
      ]
    },
    'integration-techniques': {
      exercises: [
        M('easy', S`Which substitution fits $\int \frac{\ln x}{x}\,dx$?`,
          S`$u = \ln x$`,
          [[S`$u = x$`, S`That renames the variable and changes nothing.`],
            [S`$u = 1/x$`, S`Then $du = -x^{-2}\,dx$, which does not appear.`],
            [S`$u = x \ln x$`, S`Its derivative $\ln x + 1$ is not a factor of the integrand.`]], 1,
          S`Look for a function whose derivative is also present.`, S`$du = dx/x$ turns the integral into $\int u\,du$.`),
        M('medium', S`What is the correct partial fraction form of $\frac{5x}{(x - 1)^2 (x^2 + 1)}$?`,
          S`$\frac{A}{x - 1} + \frac{B}{(x - 1)^2} + \frac{Cx + D}{x^2 + 1}$`,
          [[S`$\frac{A}{(x - 1)^2} + \frac{B}{x^2 + 1}$`, S`A repeated factor needs every power, and a quadratic factor needs a linear numerator.`],
            [S`$\frac{A}{x - 1} + \frac{B}{x - 1} + \frac{C}{x^2 + 1}$`, S`The repeated factor needs a squared denominator, not a second copy.`],
            [S`$\frac{A}{x - 1} + \frac{B}{(x - 1)^2} + \frac{C}{x^2 + 1}$`, S`Over an irreducible quadratic the numerator is $Cx + D$.`]], 3,
          S`Count unknowns: they should match the degree of the denominator, $4$.`, S`Both rules apply: all powers of the repeated factor and a linear numerator over the quadratic.`),
        M('hard', S`Which substitution removes the root in $\int \frac{dx}{(x^2 + 9)^{3/2}}$?`,
          S`$x = 3\tan\theta$`,
          [[S`$x = 3\sin\theta$`, S`That suits $\sqrt{9 - x^2}$, since $9 + 9\sin^2\theta$ does not simplify.`],
            [S`$x = 3\sec\theta$`, S`That suits $\sqrt{x^2 - 9}$.`],
            [S`$u = x^2 + 9$`, S`There is no factor of $x$ to supply $du$.`]], 2,
          S`Which identity simplifies $1 + \tan^2\theta$?`, S`$x^2 + 9 = 9\sec^2\theta$, so the power becomes $27\sec^3\theta$.`)
      ],
      freeResponse: [
        F('hard', S`Evaluate $\int_0^4 e^{\sqrt{x}}\,dx$ to 2 decimals. Substitute first, then integrate by parts.`,
          16.78, 6e-3, () => quad(u => 2 * u * Math.exp(u), 0, 2),
          S`Let $u = \sqrt{x}$, so $dx = 2u\,du$.`,
          S`$\int_0^2 2ue^u\,du = 2e^u(u - 1)\Big|_0^2 = 2e^2 + 2 \approx 16.78$.`)
      ],
      multiPart: [
        MP('hard', S`Integrate $f(x) = \frac{1}{x^2 + 3x + 2}$ from $0$ to $\infty$ in stages.`, [
          P(S`Write $f = \frac{A}{x + 1} + \frac{B}{x + 2}$. Find $A$.`, 1, 1e-6, () => { const x = -1 + 1e-9; return (x + 1) / (x * x + 3 * x + 2); },
            S`Cover the factor $x + 1$ and evaluate at $x = -1$: $A = 1$, and $B = -1$.`),
          P(S`Find $\int_0^{3} f(x)\,dx$ to 4 decimals.`, 0.4700, 6e-5, () => quad(x => 1 / (x * x + 3 * x + 2), 0, 3),
            S`$\ln\frac{x + 1}{x + 2}$ from $0$ to $3$ is $\ln\frac{4}{5} - \ln\frac{1}{2} = \ln 1.6 \approx 0.4700$.`),
          P(S`Find the improper integral $\int_0^\infty f(x)\,dx$ to 4 decimals.`, 0.6931, 6e-5, () => quad(t => 1 / (t * t + 3 * t * (1 - t) + 2 * (1 - t) ** 2), 0, 1),
            S`The logarithm tends to $\ln 1 = 0$, so the value is $0 - \ln\frac{1}{2} = \ln 2 \approx 0.6931$.`),
          P(S`Check by comparison: what is $\int_1^\infty \frac{dx}{x^2}$, which bounds the tail?`, 1, 1e-6, () => quad(u => 1, 0, 1),
            S`It equals $1$. Since $f(x) < 1/x^2$, the tail of your integral must converge.`)
        ], S`You combined partial fractions, a limit, and a comparison check.`)
      ],
      strategySelect: [
        Y('hard', S`Which integral resists every elementary technique?`,
          S`$\int e^{x^2}\,dx$`,
          [[S`$\int x e^{x^2}\,dx$`, S`Substituting $u = x^2$ solves this one.`],
            [S`$\int x^2 e^{x}\,dx$`, S`Two integrations by parts solve this one.`],
            [S`$\int e^{x}\sin x\,dx$`, S`Parts twice and solving for the integral works.`]], 2,
          S`No elementary antiderivative of $e^{x^2}$ exists. Use a series or numerical methods.`)
      ],
      flashCards: [
        K('recognize', S`Which pattern signals substitution?`, S`A composite function multiplied by the derivative of its inside, up to a constant.`),
        K('apply', S`Which identity integrates $\sin^2 x$?`, S`$\sin^2 x = \frac{1 - \cos 2x}{2}$.`),
        K('why', S`Why do polynomial divisions come before partial fractions?`, S`The decomposition applies to proper fractions, where the numerator has lower degree than the denominator.`)
      ],
      verificationHabits: [
        H('Special value', S`Differentiate your antiderivative and test it at one convenient $x$.`),
        H('Domain', S`Logarithms from partial fractions need absolute values when arguments can be negative.`),
        H('Sign', S`For a positive integrand your antiderivative must increase.`),
        H('Failure condition', S`After substituting in a definite integral, change the limits or return to $x$.`)
      ],
      counterexamples: [
        X(S`$\int \frac{dx}{x^2 + 1} = \ln(x^2 + 1) + C$.`,
          S`The derivative of $\ln(x^2 + 1)$ is $\frac{2x}{x^2 + 1}$, which is $0$ at $x = 0$ while the integrand is $1$.`,
          S`The logarithm rule needs the derivative of the denominator in the numerator.`),
        X(S`If $\lim_{x \to \infty} f(x) = 0$, then $\int_1^\infty f(x)\,dx$ converges.`,
          S`$\int_1^b \frac{dx}{x} = \ln b$ grows without bound.`,
          S`The integrand must also decay fast enough.`)
      ]
    },
    'taylor-series': {
      exercises: [
        M('easy', S`What is the coefficient of $x^3$ in the Maclaurin series of $e^{2x}$?`,
          S`$\frac{4}{3}$`,
          [[S`$\frac{1}{6}$`, S`That is the coefficient for $e^x$. Replace $x$ by $2x$.`],
            [S`$\frac{1}{3}$`, S`Here $(2x)^3 = 8x^3$, not $2x^3$.`],
            [S`$8$`, S`Divide by $3! = 6$.`]], 2,
          S`Substitute $2x$ into the series of $e^u$.`, S`$\frac{(2x)^3}{3!} = \frac{8}{6}x^3$.`),
        M('medium', S`What is the interval of convergence of $\sum_{n=1}^\infty \frac{x^n}{n}$?`,
          S`$[-1, 1)$`,
          [[S`$(-1, 1)$`, S`At $x = -1$ the series alternates with terms tending to $0$, so it converges.`],
            [S`$[-1, 1]$`, S`At $x = 1$ it is the harmonic series, which diverges.`],
            [S`$(-\infty, \infty)$`, S`For $|x| > 1$ the terms grow.`]], 0,
          S`Find the radius, then test each endpoint.`, S`The radius is $1$; only the left endpoint converges.`),
        M('hard', S`Why can the Maclaurin series of $f(x) = e^{-1/x^2}$, with $f(0) = 0$, not represent $f$?`,
          S`All its derivatives at $0$ vanish, so the series is zero while $f$ is not`,
          [[S`$f$ has no derivatives at $0$`, S`It has derivatives of every order there, all equal to $0$.`],
            [S`The series diverges`, S`The zero series converges everywhere.`],
            [S`$f$ is discontinuous at $0$`, S`$f(x) \to 0 = f(0)$.`]], 3,
          S`Compute what the coefficients must be.`, S`Convergence of a Taylor series does not force it to equal the function.`)
      ],
      freeResponse: [
        { difficulty: 'hard', question: 'Use the series to find $\\lim_{x \\to 0} \\frac{2x - \\sin(2x)}{x^3}$.', accept: ['4/3'], placeholder: 'e.g. 7/3', hint: '<p>Expand the sine through its cubic term.</p>', explanation: 'The linear terms cancel, and the cubic term of the sine leaves $\\frac{(2x)^3}{3!}$. The limit is $\\frac{2^3}{6} = \\frac{4}{3}$.' }
      ],
      strategySelect: [
        Y('medium', S`You want the series of $\frac{x}{1 + x^2}$. What is the quickest route?`,
          S`Put $-x^2$ into the geometric series and multiply by $x$`,
          [[S`Differentiate repeatedly at $0$`, S`It works, but the quotient derivatives grow long quickly.`],
            [S`Multiply the series of $x$ and of $x^2$`, S`Division by $1 + x^2$ is not multiplication by $x^2$.`],
            [S`Use the exponential series`, S`No exponential appears.`]], 1,
          S`$x\sum (-x^2)^n = x - x^3 + x^5 - \cdots$ for $|x| < 1$.`)
      ],
      flashCards: [
        K('define', S`Give the coefficient of $(x - a)^n$ in a Taylor series.`, S`$\frac{f^{(n)}(a)}{n!}$.`),
        K('apply', S`How do you bound the error of a convergent alternating series with decreasing terms?`, S`The error is at most the size of the first omitted term.`),
        K('distinguish', S`Radius and interval of convergence: what is the difference?`, S`The radius is a distance from the center. The interval also records which endpoints converge.`)
      ],
      verificationHabits: [
        H('Special value', S`Set $x$ to the center: the series must return $f(a)$.`),
        H('Symmetry', S`Even functions have only even powers, odd functions only odd powers.`),
        H('Order of magnitude', S`The first omitted term estimates the error near the center.`),
        H('Domain', S`State the values of $x$ for which the expansion holds.`)
      ],
      counterexamples: [
        X(S`If the terms of a series tend to $0$, the series converges.`,
          S`$\sum 1/n$ has terms tending to $0$ and diverges.`,
          S`Vanishing terms are necessary, not sufficient.`),
        X(S`A function smooth on all of $\mathbb{R}$ has a Maclaurin series that converges everywhere.`,
          S`$\frac{1}{1 + x^2}$ is smooth everywhere, but its series has radius $1$.`,
          S`The radius is limited by the singularities at $x = \pm i$ in the complex plane.`)
      ]
    }
  });
})();
