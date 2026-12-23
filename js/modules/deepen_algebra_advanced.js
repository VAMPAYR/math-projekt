/* Deeper practice for algebra-advanced. See docs/contributor-blueprint.md. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  // Numeric free response: literal answer, independent computation, rounding tolerance.
  const num = (difficulty, question, answer, verify, hint, explanation, tolerance) =>
    ({ difficulty, question, accept: [answer], verify, tolerance: tolerance || 0, placeholder: 'Number', hint: `<p>${hint}</p>`, explanation });
  const part = (question, answer, verify, explanation, tolerance) =>
    ({ question, accept: [answer], verify, tolerance: tolerance || 0, placeholder: 'Number', explanation });
  // Multiple choice: `wrong` is a list of [option, slip]; the right option lands at index `at`.
  const choice = (at, right, wrong) => {
    const options = wrong.map(w => w[0]);
    options.splice(at, 0, right);
    const wrongExplanations = {};
    wrong.forEach((w, i) => { wrongExplanations[i < at ? i : i + 1] = w[1]; });
    return { options, correctIndex: at, wrongExplanations };
  };
  const mc = (difficulty, question, at, right, wrong, hint, correctExplanation) =>
    Object.assign({ difficulty, question, hint: `<p>${hint}</p>`, correctExplanation }, choice(at, right, wrong));
  const plan = (difficulty, scenario, at, right, wrong, explanation) =>
    Object.assign({ difficulty, scenario, explanation }, choice(at, right, wrong));
  const card = (type, front, back) => ({ type, front, back });
  const habit = (check, detail) => ({ check, detail });
  const counter = (claim, breaks, lesson) => ({ claim, breaks, lesson });

  window.DeepenContent.add('algebra-advanced', {
    'polynomials-factoring': {
      exercises: [
        mc('medium', S`When $P(x) = x^3 - 5x^2 + 2x + 9$ is divided by $x - 2$, what is the remainder?`, 3, S`$1$`, [
          [S`$41$`, S`The term $-5x^2$ was added. It contributes $-20$ at $x = 2$.`],
          [S`$9$`, S`The constant term is the value at $x = 0$, not at $x = 2$.`],
          [S`$-23$`, S`This evaluates $P(-2)$. Dividing by $x - 2$ calls for $P(2)$.`]
        ], 'The remainder theorem says the remainder is $P(2)$.', S`$P(2) = 8 - 20 + 4 + 9 = 1$. The remainder is not 0, so $x - 2$ is not a factor.`),
        mc('hard', S`A cubic with leading coefficient 1 has roots $-1$, $2$, and $3$. Which is it?`, 1, S`$x^3 - 4x^2 + x + 6$`, [
          [S`$x^3 + 4x^2 + x - 6$`, S`These are the factors for roots $1$, $-2$, $-3$. A root $r$ gives the factor $x - r$.`],
          [S`$x^3 - 4x^2 + x - 6$`, S`The constant is $(1)(-2)(-3) = 6$, with a plus sign.`],
          [S`$x^3 - 6x^2 + 11x - 6$`, S`This has roots 1, 2, and 3. The first root is $-1$.`]
        ], 'Multiply $(x + 1)(x - 2)(x - 3)$.', S`$(x + 1)(x^2 - 5x + 6) = x^3 - 4x^2 + x + 6$.`)
      ],
      freeResponse: [
        num('hard', S`Find $k$ so that $x - 3$ is a factor of $x^3 - 2x^2 + kx - 6$.`, -1, () => -(3 ** 3 - 2 * 3 ** 2 - 6) / 3,
          'The factor theorem turns this into one equation at $x = 3$.', S`$27 - 18 + 3k - 6 = 0$ gives $k = -1$.`)
      ],
      strategySelect: [
        plan('medium', S`You know $x = 4$ is a root of $x^3 - 3x^2 - 6x + 8$ and want the other roots.`, 0,
          S`Divide by $x - 4$ and factor the quadratic quotient.`, [
            [S`Group the first two and last two terms.`, S`$x^2(x - 3) - 2(3x - 4)$ shares no binomial factor.`],
            [S`Use the quadratic formula on the cubic.`, S`The formula applies only to degree 2.`],
            [S`Divide every coefficient by 4.`, S`A root is not a common factor of the coefficients.`]
          ], S`The quotient is $x^2 + x - 2 = (x + 2)(x - 1)$, so the other roots are $-2$ and $1$.`)
      ],
      flashCards: [
        card('define', S`State the factor theorem.`, S`For a polynomial $P$, $x - r$ is a factor exactly when $P(r) = 0$.`),
        card('use', S`Which rational numbers can be roots of a polynomial with integer coefficients?`, S`A root $\frac{p}{q}$ in lowest terms needs $p$ to divide the constant term and $q$ to divide the leading coefficient.`),
        card('why', S`Why can a degree $n$ polynomial have at most $n$ distinct roots?`, S`Each root contributes its own linear factor, and degrees add under multiplication.`)
      ],
      verificationHabits: [
        habit('Special value', S`Compare the original and the factored form at $x = 2$.`),
        habit('Sign', S`The product of the constants in all factors must equal the constant term.`),
        habit('Failure condition', S`If no rational candidate is a root, the cubic has no linear factor over the rationals.`)
      ],
      counterexamples: [
        counter(S`A polynomial with all positive coefficients has no real root.`, S`$x^3 + 2x^2 + x + 2 = (x + 2)(x^2 + 1)$ vanishes at $x = -2$.`, S`Positive coefficients only rule out positive roots and zero.`),
        counter(S`If $P(1) = 0$ then $x + 1$ is a factor.`, S`$P(x) = x - 1$ has $P(1) = 0$, yet $x + 1$ does not divide it, since $P(-1) = -2$.`, S`The root $r$ pairs with the factor $x - r$. Watch the sign.`)
      ]
    },

    'quadratic-equations': {
      multiPart: [
        {
          difficulty: 'hard',
          question: S`A theater sells 200 tickets at 12 USD each. Each 1 USD rise in price loses 10 buyers. Let $n$ be the number of 1 USD rises.`,
          parts: [
            part(S`Revenue is $R(n) = (12 + n)(200 - 10n) = -10n^2 + bn + 2400$. What is $b$?`, 80, () => 200 - 12 * 10, S`$200n - 120n = 80n$.`),
            part(S`Which $n$ gives the largest revenue?`, 4, () => -80 / (2 * -10), S`The vertex sits at $n = -\frac{b}{2a} = 4$.`),
            part(S`What is the largest revenue in USD?`, 2560, () => (12 + 4) * (200 - 40), S`At a price of 16 USD, 160 tickets sell.`),
            part(S`Check with symmetry: the revenue at $n = 3$ and at $n = 5$ should match. What is it?`, 2550, () => (12 + 3) * (200 - 30), S`$15 \cdot 170 = 17 \cdot 150 = 2550$, which is 10 below the maximum.`)
          ],
          completionMessage: S`A parabola is symmetric about its vertex, so two equal values on either side confirm the location of the peak.`
        }
      ],
      strategySelect: [
        plan('medium', S`You need the minimum value of $2x^2 - 12x + 23$.`, 2,
          S`Complete the square and read off the constant.`, [
            [S`Solve $2x^2 - 12x + 23 = 0$.`, S`The roots are not real, and roots are not the minimum value in any case.`],
            [S`Substitute $x = 0$.`, S`That gives the vertical intercept, 23.`],
            [S`Compute the discriminant.`, S`The discriminant counts real roots. It is not the smallest value.`]
          ], S`$2(x - 3)^2 + 5$ has minimum 5 at $x = 3$.`)
      ],
      flashCards: [
        card('define', S`What is the vertex form of a quadratic?`, S`$a(x - h)^2 + k$ with $a \neq 0$. The vertex is $(h, k)$.`),
        card('use', S`A quadratic has two real roots $r_1$ and $r_2$. Where is its axis of symmetry?`, S`At their average, $x = \frac{r_1 + r_2}{2}$.`),
        card('contrast', S`Root, vertex, and intercept: what does each answer?`, S`A root is where the value is 0. The vertex is the extreme value. The vertical intercept is the value at $x = 0$.`)
      ],
      verificationHabits: [
        habit('Sign', S`If $a \gt 0$ the vertex is a minimum, and if $a \lt 0$ it is a maximum.`),
        habit('Symmetry', S`Values at equal distances from the axis must agree.`),
        habit('Special value', S`Substitute $x = 0$ into both forms and confirm they give the same constant.`)
      ],
      counterexamples: [
        counter(S`A positive constant term means a quadratic has no positive roots.`, S`$x^2 - 5x + 6 = 0$ has roots 2 and 3.`, S`A positive product $\frac{c}{a}$ means the real roots share a sign. The sum $-\frac{b}{a}$ decides which sign.`),
        counter(S`Dividing both sides of $x^2 = 7x$ by $x$ keeps all solutions.`, S`Division gives $x = 7$ and loses $x = 0$.`, S`Never divide by an expression that can be 0. Factor $x(x - 7) = 0$ instead.`)
      ]
    },

    'exponents-logarithms': {
      exercises: [
        mc('medium', S`Which value of $x$ solves $9^x = 27$?`, 2, S`$x = \frac{3}{2}$`, [
          [S`$x = 3$`, S`This treats 27 as $9 \cdot 3$ and reads off the 3. In fact $9^3 = 729$.`],
          [S`$x = \frac{2}{3}$`, S`The ratio is inverted: $2x = 3$.`],
          [S`$x = 18$`, S`Exponents do not solve by subtracting the bases.`]
        ], 'Write both sides as powers of 3.', S`$3^{2x} = 3^3$, so $x = \frac{3}{2}$.`),
        mc('hard', S`Which expression equals $\log_2 40 - \log_2 5$?`, 0, S`$3$`, [
          [S`$\log_2 35$`, S`A difference of logs is the log of a quotient, not of a difference.`],
          [S`$8$`, S`The quotient 8 is the argument. Its base 2 logarithm is 3.`],
          [S`$\frac{\log_2 40}{\log_2 5}$`, S`This quotient is the change of base formula for $\log_5 40$.`]
        ], 'Combine using the quotient law.', S`$\log_2 \frac{40}{5} = \log_2 8 = 3$.`)
      ],
      freeResponse: [
        num('hard', S`A sound level is $L = 10 \log_{10}(I / I_0)$ decibels. One speaker gives 60 dB. Ten identical speakers give ten times the intensity. What level do they produce, in dB?`, 70, () => 60 + 10 * Math.log10(10),
          'Ten times the intensity adds a fixed amount.', S`$10 \log_{10}(10 I / I_0) = 10 + 60 = 70$ dB. Ten times the intensity is far from ten times the level.`)
      ],
      strategySelect: [
        plan('medium', S`You must solve $3^{x} = 5^{x - 1}$.`, 1,
          S`Take a logarithm of both sides and collect the terms in $x$.`, [
            [S`Set the exponents equal.`, S`Exponents match only when the bases match.`],
            [S`Divide the bases to get $\left(\frac{3}{5}\right)^x = -1$.`, S`The right side becomes $5^{-1}$, a positive number.`],
            [S`Rewrite 5 as a power of 3 with a whole exponent.`, S`No whole power of 3 equals 5.`]
          ], S`$x \ln 3 = (x - 1) \ln 5$ gives $x = \frac{\ln 5}{\ln 5 - \ln 3}$.`)
      ],
      flashCards: [
        card('define', S`What does $\log_b y = x$ mean?`, S`$b^x = y$, with $b \gt 0$, $b \neq 1$, and $y \gt 0$.`),
        card('use', S`How do you find how long a quantity with growth factor $b$ per period takes to multiply by $k$?`, S`Solve $b^t = k$, so $t = \frac{\ln k}{\ln b}$ periods.`),
        card('contrast', S`$\log(x + y)$ and $\log x + \log y$: are they equal?`, S`Not in general. $\log x + \log y = \log(xy)$.`)
      ],
      verificationHabits: [
        habit('Domain', S`Every logarithm argument in the original equation must be positive at your answer.`),
        habit('Order of magnitude', S`Bracket the answer between whole powers: $2^6 \lt 100 \lt 2^7$.`),
        habit('Special value', S`Test $\log_b 1 = 0$ and $\log_b b = 1$ against any rule you are unsure of.`)
      ],
      counterexamples: [
        counter(S`$\log_b(x^2) = 2 \log_b x$ for every nonzero $x$.`, S`At $x = -10$ the left side is $\log_{10} 100 = 2$, but $\log_{10}(-10)$ is undefined.`, S`The power law needs $x \gt 0$. For nonzero $x$, use $2 \log_b |x|$.`),
        counter(S`Exponential growth always beats a larger starting amount within 10 periods.`, S`$2^{10} = 1024$ is still below a constant 5000.`, S`Eventual dominance says nothing about a fixed time. Compare values.`)
      ]
    }
  });
})();
