/* Deeper practice for intermediate-algebra. See docs/contributor-blueprint.md. */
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

  window.DeepenContent.add('intermediate-algebra', {
    'polynomials-exponents': {
      freeResponse: [
        num('hard', S`A sheet of film is $2^{-4}$ mm thick. You fold it in half 10 times, so each fold doubles the thickness. How thick is the stack, in mm?`, 64, () => 2 ** -4 * 2 ** 10,
          'Ten doublings multiply the thickness by $2^{10}$. Add the exponents.', S`$2^{-4} \cdot 2^{10} = 2^{6} = 64$ mm. Doubling is repeated multiplication, so the fold count goes into the exponent.`)
      ],
      strategySelect: [
        plan('medium', S`You need the coefficient of $x^2$ in $(x^2 + 3x - 2)(2x^2 - x + 4)$, and no other coefficient.`, 2,
          S`Collect only the pairs of terms whose degrees add to 2.`, [
            [S`Expand all nine products, then read off the $x^2$ term.`, S`This works, but six of the nine products never reach the answer and add chances for sign slips.`],
            [S`Multiply the two $x^2$ terms together.`, S`$x^2 \cdot 2x^2 = 2x^4$. Degrees add under multiplication, so that pair has degree 4.`],
            [S`Add the $x^2$ coefficients of the two factors.`, S`Adding $1 + 2$ treats the product like a sum. The constant of one factor also meets the $x^2$ term of the other.`]
          ], S`The pairs are $x^2 \cdot 4$, $3x \cdot (-x)$, and $(-2) \cdot 2x^2$, giving $4 - 3 - 4 = -3$.`)
      ],
      flashCards: [
        card('define', S`What is the degree of a polynomial in one variable?`, S`The largest exponent whose coefficient is not zero. A nonzero constant has degree 0.`),
        card('why', S`Why does $a^{-n}$ mean $\frac{1}{a^n}$ for $a \neq 0$?`, S`The rule $a^m \cdot a^n = a^{m+n}$ must keep working: $a^n \cdot a^{-n} = a^0 = 1$, so $a^{-n}$ is the reciprocal of $a^n$.`),
        card('contrast', S`$(x^3)^4$ or $x^3 \cdot x^4$?`, S`A power of a power multiplies exponents, $x^{12}$. A product of powers adds them, $x^7$.`)
      ],
      verificationHabits: [
        habit('Special value', S`Put $x = 2$ into the start and the result. Unequal values prove a mistake. Avoid 0 and 1, which hide many errors.`),
        habit('Order of magnitude', S`Before writing a large power, estimate with $2^{10} \approx 10^3$.`),
        habit('Domain', S`A negative or zero exponent requires a nonzero base. State that restriction.`),
        habit('Sign', S`Check whether a minus sign sits inside the parentheses: $(-3)^2 = 9$ and $-3^2 = -9$.`)
      ],
      counterexamples: [
        counter(S`$(a + b)^2 = a^2 + b^2$ for all numbers.`, S`With $a = 3$ and $b = 4$ the left side is 49 and the right side is 25.`, S`A power distributes over products, not over sums. The missing term is $2ab = 24$.`),
        counter(S`The sum of two degree 3 polynomials has degree 3.`, S`$(x^3 + 2x) + (-x^3 + 5) = 2x + 5$, which has degree 1.`, S`Leading terms can cancel. The sum has degree at most 3.`)
      ]
    },

    'factoring': {
      freeResponse: [
        num('medium', S`Without a calculator, evaluate $997^2 - 3^2$.`, 994000, () => 997 ** 2 - 9,
          'A difference of squares turns this into one easy multiplication.', S`$997^2 - 3^2 = (997 - 3)(997 + 3) = 994 \cdot 1000 = 994000$. Factoring is a tool for mental arithmetic too.`)
      ],
      strategySelect: [
        plan('medium', S`You must factor $x^4 + 4x^2 - 45$ over the integers.`, 1,
          S`Treat $x^2$ as a single quantity $u$ and factor $u^2 + 4u - 45$.`, [
            [S`Apply the difference of squares to $x^4 - 45$ and keep $4x^2$ aside.`, S`A factorization must be a product of the whole expression. Splitting one term off leaves a sum.`],
            [S`Take the common factor $x^2$ out of all three terms.`, S`The constant $-45$ has no factor of $x$.`],
            [S`Apply the sum of cubes pattern.`, S`The exponents are 4, 2, and 0. No pair of terms is a pair of cubes.`]
          ], S`$u^2 + 4u - 45 = (u + 9)(u - 5)$, so the result is $(x^2 + 9)(x^2 - 5)$.`)
      ],
      flashCards: [
        card('define', S`What does it mean to factor a polynomial completely over the integers?`, S`Write it as a product in which no factor splits further into lower-degree factors with integer coefficients, apart from constant factors.`),
        card('use', S`What is the first step in any factoring problem?`, S`Take out the greatest common factor. Smaller numbers make every later pattern easier to see.`),
        card('contrast', S`$a^2 - b^2$ and $a^2 + b^2$: which one factors over the real numbers?`, S`$a^2 - b^2 = (a - b)(a + b)$. The sum $a^2 + b^2$ has no linear factors with real coefficients.`)
      ],
      verificationHabits: [
        habit('Special value', S`Substitute $x = 2$ into the original and into your factors. The two numbers must agree.`),
        habit('Sign', S`The product of the constants must reproduce the last term, including its sign.`),
        habit('Failure condition', S`For $x^2 + bx + c$ with integers, check whether $b^2 - 4c$ is a perfect square. If it is not, no integer factorization exists.`)
      ],
      counterexamples: [
        counter(S`Every quadratic with integer coefficients factors over the integers.`, S`$x^2 + x + 1$ needs two integers with product 1 and sum 1. The only choices give sums of 2 and $-2$.`, S`A discriminant that is not a perfect square blocks integer factors. Here it equals $-3$.`),
        counter(S`A sum of two even powers never factors.`, S`$x^6 + 64 = (x^2 + 4)(x^4 - 4x^2 + 16)$.`, S`The sixth power is also a cube. Read the exponents in more than one way.`)
      ]
    },

    'quadratic-equations': {
      freeResponse: [
        num('hard', S`A rectangular vegetable bed is 6 m by 4 m. A gravel path of uniform width surrounds it, and the path alone covers 24 square meters. Find the width of the path in meters.`, 1, () => (-20 + Math.sqrt(400 + 4 * 4 * 24)) / 8,
          S`With width $w$, the outer rectangle measures $(6 + 2w)$ by $(4 + 2w)$.`, S`$(6 + 2w)(4 + 2w) - 24 = 24$ gives $4w^2 + 20w - 24 = 0$, so $w^2 + 5w - 6 = 0$ and $w = 1$ or $w = -6$. A width is positive, so $w = 1$ m.`)
      ],
      strategySelect: [
        plan('easy', S`You must solve $(x - 7)^2 = 20$ exactly.`, 3,
          S`Take both square roots and then add 7.`, [
            [S`Expand, move 20 across, and factor over the integers.`, S`Expanding gives $x^2 - 14x + 29$, which has no integer factorization.`],
            [S`Take the positive square root only.`, S`Two numbers square to 20. Dropping the negative one loses a solution.`],
            [S`Divide both sides by $x - 7$.`, S`That leaves $x - 7 = \frac{20}{x - 7}$, which is no simpler.`]
          ], S`The equation is already a completed square: $x = 7 \pm 2\sqrt{5}$.`)
      ],
      flashCards: [
        card('define', S`State the quadratic formula and its hypothesis.`, S`For $ax^2 + bx + c = 0$ with $a \neq 0$: $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$. The roots are real exactly when $b^2 - 4ac \geq 0$, for real coefficients.`),
        card('use', S`What are the sum and product of the roots of $ax^2 + bx + c = 0$?`, S`Sum $-\frac{b}{a}$, product $\frac{c}{a}$. Use them to check a pair of roots in seconds.`),
        card('why', S`Why does the zero product step require one side to be 0?`, S`A product equal to 0 forces a factor to be 0. A product equal to 6 does not force either factor to any particular value.`)
      ],
      verificationHabits: [
        habit('Special value', S`Substitute each root into the original equation, not into your rearranged one.`),
        habit('Sign', S`The roots must add to $-\frac{b}{a}$ and multiply to $\frac{c}{a}$.`),
        habit('Domain', S`In a length, time, or count problem, reject roots that have no meaning there, and say why.`),
        habit('Limiting case', S`Set one given quantity to 0 and predict the answer. A border with area 0 must have width 0.`)
      ],
      counterexamples: [
        counter(S`If $(x - 2)(x - 5) = 4$, then $x - 2 = 4$ or $x - 5 = 4$.`, S`$x = 1$ gives $(-1)(-4) = 4$, yet neither factor equals 4. The rule also suggests $x = 9$, where the product is $7 \cdot 4 = 28$.`, S`The zero product property needs 0 on one side. Expand and subtract 4 to get $x^2 - 7x + 6 = 0$, with roots 1 and 6.`),
        counter(S`Every quadratic equation has two different real solutions.`, S`$x^2 - 6x + 9 = 0$ has only $x = 3$, and $x^2 + 4 = 0$ has no real solution.`, S`The discriminant $b^2 - 4ac$ must be positive for two distinct real roots.`)
      ]
    },

    'rational-expressions': {
      exercises: [
        mc('medium', S`Which expression equals $\frac{x - 5}{5 - x}$ for $x \neq 5$?`, 0, S`$-1$`, [
          [S`$1$`, S`The numerator and denominator are opposites, not equal. $5 - x = -(x - 5)$.`],
          [S`$0$`, S`Cancelling a factor leaves a quotient of 1 times the sign, never 0.`],
          [S`It cannot be simplified.`, S`Factoring $-1$ out of the denominator exposes the common factor.`]
        ], 'Factor $-1$ out of the denominator.', S`$\frac{x - 5}{-(x - 5)} = -1$ whenever $x \neq 5$.`),
        mc('hard', S`Simplify $\frac{1}{x} - \frac{1}{x + 1}$ for $x \neq 0, -1$.`, 2, S`$\frac{1}{x(x + 1)}$`, [
          [S`$\frac{0}{x - x - 1}$`, S`Subtracting numerators and denominators separately is not how fractions subtract.`],
          [S`$\frac{-1}{x(x + 1)}$`, S`The numerator is $(x + 1) - x = 1$. The order of subtraction was reversed.`],
          [S`$\frac{2x + 1}{x(x + 1)}$`, S`This adds the fractions. The second numerator must be subtracted.`]
        ], 'Use the common denominator $x(x + 1)$.', S`$\frac{(x + 1) - x}{x(x + 1)} = \frac{1}{x(x + 1)}$.`)
      ],
      freeResponse: [
        num('easy', S`Evaluate $\frac{x^2 - 16}{x - 4}$ at $x = 10$. Simplify first.`, 14, () => (10 ** 2 - 16) / (10 - 4),
          'Factor the numerator as a difference of squares.', S`$\frac{(x - 4)(x + 4)}{x - 4} = x + 4$, so the value is $14$.`),
        num('easy', S`Solve $\frac{3}{x} + \frac{1}{4} = 1$.`, 4, () => 3 / (1 - 1 / 4),
          S`Isolate $\frac{3}{x}$ first.`, S`$\frac{3}{x} = \frac{3}{4}$, so $x = 4$. The value is allowed because $4 \neq 0$.`),
        num('medium', S`Two pumps together fill a tank in 4 hours. The first pump alone needs 6 hours. How many hours does the second pump need alone?`, 12, () => 1 / (1 / 4 - 1 / 6),
          'Subtract the known rate from the joint rate.', S`$\frac{1}{4} - \frac{1}{6} = \frac{1}{12}$ tank per hour, so the second pump needs 12 hours.`),
        num('medium', S`Two resistors of 12 ohms and 4 ohms are in parallel, so $\frac{1}{R} = \frac{1}{12} + \frac{1}{4}$. Find $R$ in ohms.`, 3, () => 1 / (1 / 12 + 1 / 4),
          'Add the two fractions, then take the reciprocal.', S`$\frac{1}{R} = \frac{4}{12} = \frac{1}{3}$, so $R = 3$ ohms. It is smaller than either resistor, as a parallel pair must be.`),
        num('medium', S`A cyclist rides 30 km out at 15 km/h and returns along the same road at 10 km/h. Find the average speed for the whole trip in km/h.`, 12, () => 60 / (30 / 15 + 30 / 10),
          'Average speed is total distance over total time.', S`Times are 2 h and 3 h, so the average is $\frac{60}{5} = 12$ km/h. Averaging 15 and 10 gives 12.5 and ignores that more time is spent at the slower speed.`),
        num('medium', S`How many real solutions does $\frac{x^2 - 25}{x - 5} = 10$ have?`, 0, () => [5].filter(x => x - 5 !== 0).length,
          'Simplify, solve, then test the candidate in the original equation.', S`Simplifying gives $x + 5 = 10$, so the only candidate is $x = 5$. It makes the original denominator 0, so there is no solution.`),
        num('hard', S`Solve $\frac{x}{x - 3} - \frac{2}{x + 3} = \frac{18}{x^2 - 9}$. Give the only valid solution.`, -4, () => [3, -4].find(x => x !== 3 && x !== -3),
          'Multiply by $(x - 3)(x + 3)$ and remember the excluded values.', S`$x(x + 3) - 2(x - 3) = 18$ gives $x^2 + x - 12 = 0$, so $x = 3$ or $x = -4$. The value 3 is excluded, leaving $x = -4$.`),
        num('hard', S`A boat moves at 12 km/h in still water. It travels 35 km downstream in the same time it takes to travel 25 km upstream. Find the speed of the current in km/h.`, 2, () => 12 * (35 - 25) / (35 + 25),
          S`With current $c$, the speeds are $12 + c$ and $12 - c$.`, S`$\frac{35}{12 + c} = \frac{25}{12 - c}$ gives $420 - 35c = 300 + 25c$, so $c = 2$. Check: $\frac{35}{14} = \frac{25}{10} = 2.5$ hours.`),
        num('hard', S`As $x$ grows without bound, $\frac{4x + 1}{2x - 3}$ approaches which number? Check your idea with $x = 1000$.`, 2, () => 4 / 2,
          'For large $x$, the constants barely matter.', S`Divide top and bottom by $x$: $\frac{4 + 1/x}{2 - 3/x}$ approaches $\frac{4}{2} = 2$. At $x = 1000$ the value is about 2.0035.`)
      ],
      multiPart: [
        {
          difficulty: 'hard',
          question: S`A printer alone finishes a job in $t$ hours. A newer printer alone finishes it in $t - 5$ hours. Together they finish in 6 hours.`,
          parts: [
            part(S`The combined rate is $\frac{1}{t} + \frac{1}{t - 5} = \frac{1}{6}$. Clearing denominators gives $t^2 - bt + 30 = 0$. What is $b$?`, 17, () => 2 * 6 + 5, S`$6(t - 5) + 6t = t(t - 5)$ gives $t^2 - 17t + 30 = 0$.`),
            part(S`The quadratic has two roots. What is the smaller one?`, 2, () => (17 - Math.sqrt(17 ** 2 - 120)) / 2, S`$t^2 - 17t + 30 = (t - 2)(t - 15)$.`),
            part(S`Only one root makes both times positive. How many hours does the older printer need alone?`, 15, () => (17 + Math.sqrt(17 ** 2 - 120)) / 2, S`$t = 2$ would give the newer printer $-3$ hours, so $t = 15$.`),
            part(S`Check by an independent route: what fraction of the job do the two complete in 6 hours?`, 1, () => 6 / 15 + 6 / 10, S`$\frac{6}{15} + \frac{6}{10} = 0.4 + 0.6 = 1$.`)
          ],
          completionMessage: S`Rates add, times do not. The rejected root shows why every solution must be read back into the story.`
        }
      ],
      strategySelect: [
        plan('medium', S`You must solve $\frac{5}{x + 2} = \frac{3}{x - 4}$.`, 1,
          S`Note $x \neq -2, 4$, then cross-multiply.`, [
            [S`Set the two numerators equal.`, S`Numerators match only when denominators match. Here they differ.`],
            [S`Add the denominators and the numerators.`, S`This is not a valid operation on an equation between fractions.`],
            [S`Cancel $x$ from both denominators.`, S`$x$ is a term, not a factor, so it cannot cancel.`]
          ], S`$5(x - 4) = 3(x + 2)$ gives $x = 13$, which is not excluded.`)
      ],
      flashCards: [
        card('define', S`What is an extraneous solution?`, S`A value produced by the solving steps that does not satisfy the original equation, often because it makes a denominator 0.`),
        card('contrast', S`Cancelling a factor and cancelling a term: which is allowed?`, S`Only common factors of the whole numerator and denominator cancel. In $\frac{x + 3}{3}$ the 3 is a term and stays.`),
        card('use', S`How do you combine rates of two workers?`, S`Add the fraction of the job each finishes per unit time, then take the reciprocal to get the joint time.`)
      ],
      verificationHabits: [
        habit('Domain', S`List the values that make any original denominator 0 before you simplify.`),
        habit('Special value', S`Test the simplified form at one allowed number and compare with the original.`),
        habit('Order of magnitude', S`In a shared-work problem, the joint time must be shorter than either time alone.`),
        habit('Dimensions', S`Rates carry units of job per hour. Add rates to rates, never rates to hours.`)
      ],
      counterexamples: [
        counter(S`$\frac{x + 6}{x + 2}$ simplifies to 3.`, S`At $x = 2$ the fraction is $\frac{8}{4} = 2$.`, S`The $x$ terms are not factors. Only a factor of the whole numerator and denominator cancels.`),
        counter(S`$\frac{x^2 - 1}{x - 1}$ and $x + 1$ are the same function.`, S`At $x = 1$ the first is $\frac{0}{0}$, which is undefined, while the second equals 2.`, S`Equality holds only on the common domain, $x \neq 1$.`)
      ]
    }
  });
})();
