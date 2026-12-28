/* Deeper practice for precalculus. See docs/contributor-blueprint.md. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  // Numeric free response: literal answer, independent computation, rounding tolerance.
  const num = (difficulty, question, answer, verify, hint, explanation, tolerance) =>
    ({ difficulty, question, accept: [answer], verify, tolerance: tolerance || 0, placeholder: 'Number', hint: `<p>${hint}</p>`, explanation });
  // Free response with a word or an expression as the answer.
  const text = (difficulty, question, accept, placeholder, hint, explanation) =>
    ({ difficulty, question, accept, placeholder, hint: `<p>${hint}</p>`, explanation });
  const signChanges = coefficients => coefficients.filter(c => c !== 0).filter((c, i, all) => i > 0 && c * all[i - 1] < 0).length;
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

  window.DeepenContent.add('precalculus', {
    'functions-domain-range': {
      freeResponse: [
        num('hard', S`A taxi fare is $F(d) = 4 + 2.5d$ for $d$ km, and the distance after $t$ minutes is $d(t) = 0.6t$. Find $t$ when the fare reaches 22.`, 12, () => ((22 - 4) / 2.5) / 0.6,
          'Compose the functions, then solve.', S`$F(d(t)) = 4 + 1.5t = 22$ gives $t = 12$ minutes.`)
      ],
      strategySelect: [
        plan('medium', S`You need the range of $f(x) = x^2 - 6x + 11$.`, 1,
          S`Complete the square and read the smallest value.`, [
            [S`Set the radicand or denominator condition.`, S`There is neither. Those conditions limit a domain.`],
            [S`Evaluate at the ends of the domain.`, S`The domain is all real numbers, which has no ends.`],
            [S`Solve $f(x) = 0$.`, S`This function has no real zeros, and zeros are not the range.`]
          ], S`$(x - 3)^2 + 2 \geq 2$, so the range is $[2, \infty)$.`)
      ],
      flashCards: [
        card('define', S`What are the domain and range of a function?`, S`The domain is the set of allowed inputs. The range is the set of outputs those inputs produce.`),
        card('contrast', S`$(f \circ g)(x)$ and $f(x) g(x)$: how do they differ?`, S`The first feeds $g(x)$ into $f$. The second multiplies two outputs.`),
        card('use', S`Which features of a formula restrict a real domain?`, S`A zero denominator, a negative number under an even root, and a non-positive logarithm argument.`)
      ],
      verificationHabits: [
        habit('Domain', S`Test a point inside each proposed interval and one outside it.`),
        habit('Special value', S`Evaluate at each endpoint and decide whether it belongs.`),
        habit('Failure condition', S`In a composition, check the inner domain and then whether the inner output is allowed by the outer function.`)
      ],
      counterexamples: [
        counter(S`The domain of $(f \circ g)$ can be read from the simplified formula.`, S`With $f(x) = x^2$ and $g(x) = \sqrt{x}$, the composition simplifies to $x$, yet $x = -4$ is not allowed.`, S`The inner function must be defined first.`),
        counter(S`$f(a + b) = f(a) + f(b)$ for every function.`, S`For $f(x) = x^2$, $f(1 + 2) = 9$ while $f(1) + f(2) = 5$.`, S`Function notation is not multiplication and does not distribute.`)
      ]
    },

    'graph-transformations': {
      freeResponse: [
        num('easy', S`The point $(6, -1)$ lies on $y = f(x)$. Which output does $y = 4f(x)$ have at $x = 6$?`, -4, () => 4 * -1, 'The factor 4 multiplies outputs and leaves inputs alone.', S`$4f(6) = 4 \cdot (-1) = -4$.`),
        num('easy', S`An odd function satisfies $f(3) = -7$. What is $f(-3)$?`, 7, () => -(-7), 'An odd graph is unchanged by a half turn about the origin.', S`$f(-x) = -f(x)$ gives $f(-3) = -f(3) = 7$.`),
        num('easy', S`The drug level $c(t)$ of one patient peaks at $t = 5$ hours. A second patient takes the same dose later and has the level $c(t - 1.5)$. At what $t$, in hours, does the second level peak?`, 6.5, () => 5 + 1.5, 'Ask which $t$ makes the input of $c$ equal to 5.', S`$t - 1.5 = 5$ gives $t = 6.5$. The graph moves 1.5 to the right.`),
        num('medium', S`The graph of $f$ crosses the $x$-axis only at $x = 8$. Where does the graph of $y = f(4x)$ cross it?`, 2, () => 8 / 4, 'The input $4x$ must equal 8.', S`$4x = 8$ gives $x = 2$. The factor 4 inside divides every $x$-coordinate by 4.`),
        num('medium', S`A garage charges $C(t)$ dollars for $t$ hours, and 3 hours cost 15 dollars. The new price is $N(t) = 1.2\,C(t) + 2$. What do 3 hours cost now, in dollars?`, 20, () => 1.2 * 15 + 2, 'Scale the old output first, then add.', S`$1.2 \cdot 15 + 2 = 20$. The stretch acts before the shift.`),
        num('medium', S`How many units to the right must the graph of $y = f(3x)$ move to become the graph of $y = f(3x - 12)$?`, 4, () => 12 / 3, 'Factor 3 out of the input.', S`$3x - 12 = 3(x - 4)$, so the shift is 4.`),
        num('medium', S`The graph of $y = x^2$ is raised by 1 and then stretched vertically by a factor of 3. What is the $y$-intercept of the result?`, 3, () => 3 * (0 ** 2 + 1), 'Apply the changes in the stated order.', S`The result is $3(x^2 + 1) = 3x^2 + 3$, which meets the $y$-axis at 3. The other order gives $3x^2 + 1$.`),
        num('hard', S`The graph of $y = \sqrt{x}$ is stretched vertically by a factor of 3, reflected across the $x$-axis, and raised by 12. At which $x$ does the result cross the $x$-axis?`, 16, () => (12 / 3) ** 2, 'Write the formula, then set it equal to 0.', S`$-3\sqrt{x} + 12 = 0$ gives $\sqrt{x} = 4$, so $x = 16$.`),
        num('hard', S`The parabola $y = a(x - 2)^2 + 9$ passes through $(5, -9)$. Find $a$.`, -2, () => (-9 - 9) / (5 - 2) ** 2, 'Substitute the point.', S`$9a + 9 = -9$ gives $a = -2$. The parent parabola is stretched by 2 and reflected.`),
        num('hard', S`The domain of $f$ is $-2 \le x \le 10$. What is the largest $x$ in the domain of $y = f(4 - x)$?`, 6, () => 4 - -2, 'The input $4 - x$ must stay from $-2$ to $10$.', S`$4 - x \ge -2$ gives $x \le 6$, and $4 - x \le 10$ gives $x \ge -6$. The domain is $-6 \le x \le 6$.`),
        num('hard', S`A pulse has shape $y = f(t)$ with its peak at $t = 2$ s and height 5. For $g(t) = 3 f(2t - 6) - 4$, at what time in seconds does the peak of $g$ occur?`, 4, () => (2 + 6) / 2,
          S`Ask which $t$ makes the input of $f$ equal to 2.`, S`$2t - 6 = 2$ gives $t = 4$. The compression and shift act on $t$ through this equation.`)
      ],
      multiPart: [
        {
          difficulty: 'hard',
          question: S`The graph of $f$ has vertex $(1, -2)$ and passes through $(3, 2)$. It is a parabola $f(x) = a(x - 1)^2 - 2$. Let $g(x) = -f(x + 4) + 1$.`,
          parts: [
            part(S`Find $a$.`, 1, () => (2 + 2) / (3 - 1) ** 2, S`$4a - 2 = 2$ gives $a = 1$.`),
            part(S`Give the $x$-coordinate of the vertex of $g$.`, -3, () => 1 - 4, S`Replacing $x$ by $x + 4$ moves the graph 4 to the left.`),
            part(S`Give the $y$-coordinate of the vertex of $g$.`, 3, () => -(-2) + 1, S`Reflect $-2$ to 2, then raise by 1.`),
            part(S`Check by computing $g(-1)$ directly. What is it?`, -1, () => -(1 * (-1 + 4 - 1) ** 2 - 2) + 1, S`$g(-1) = -f(3) + 1 = -2 + 1 = -1$, which matches the point $(3, 2)$ after the moves.`)
          ],
          completionMessage: S`Track one known point through every transformation to test a graph without plotting it.`
        }
      ],
      strategySelect: [
        plan('medium', S`You must decide whether $f(x) = x^5 - 3x$ is even, odd, or neither.`, 3,
          S`Compute $f(-x)$ and compare it with $f(x)$ and $-f(x)$.`, [
            [S`Check only that $f(0) = 0$.`, S`Many functions vanish at 0 without being odd.`],
            [S`Compare $f(1)$ with $f(-1)$ and stop.`, S`One pair can disprove a property but cannot prove it.`],
            [S`Look at the degree alone.`, S`A polynomial with odd degree can contain even terms, such as $x^3 + x^2$.`]
          ], S`$f(-x) = -x^5 + 3x = -f(x)$, so $f$ is odd.`)
      ],
      flashCards: [
        card('define', S`What makes a function even or odd?`, S`Even: $f(-x) = f(x)$. Odd: $f(-x) = -f(x)$. Both require a domain symmetric about 0.`),
        card('use', S`In $y = a f(b(x - h)) + k$ with $b \neq 0$, where does the point $(u, v)$ of $f$ go?`, S`To $\left(\frac{u}{b} + h, av + k\right)$.`),
        card('why', S`Why does $f(x - h)$ move the graph right for $h \gt 0$?`, S`The input $x$ must be $h$ larger to give $f$ the same value as before.`)
      ],
      verificationHabits: [
        habit('Special value', S`Follow one known point through all the changes.`),
        habit('Sign', S`A minus outside reflects across the $x$-axis, and a minus inside reflects across the $y$-axis.`),
        habit('Symmetry', S`An even graph mirrors across the $y$-axis. After a horizontal shift by $h$, the mirror line must be $x = h$.`)
      ],
      counterexamples: [
        counter(S`$f(2x + 6)$ shifts $f(2x)$ left by 6.`, S`For $f(u) = u$, the zero of $2x + 6$ is $x = -3$, so the shift is 3.`, S`Factor out the coefficient first: $f(2(x + 3))$.`),
        counter(S`Every function is either even or odd.`, S`$f(x) = x + 1$ gives $f(-1) = 0$, while $f(1) = 2$ and $-f(1) = -2$.`, S`Both symmetries are special properties. Most functions have neither.`)
      ]
    },

    'exponentials-logarithms': {
      freeResponse: [
        num('medium', S`A culture of 300 cells doubles every 4 hours. How many hours until it holds 4800 cells?`, 16, () => 4 * Math.log2(4800 / 300),
          'Count the doublings first.', S`$\frac{4800}{300} = 16 = 2^4$, so four doublings take 16 hours.`)
      ],
      multiPart: [
        {
          difficulty: 'hard',
          question: S`A drug level follows $A(t) = 80 \cdot \left(\frac{1}{2}\right)^{t/6}$ mg with $t$ in hours.`,
          parts: [
            part(S`How much remains after 18 hours, in mg?`, 10, () => 80 * 0.5 ** (18 / 6), S`Three half-lives: $80 \to 40 \to 20 \to 10$.`),
            part(S`After how many hours does the level equal 5 mg?`, 24, () => 6 * Math.log2(80 / 5), S`$80 / 5 = 2^4$, so four half-lives.`),
            part(S`After how many hours does it fall to 30 mg? Give 3 significant figures.`, 8.49, () => 6 * Math.log(80 / 30) / Math.LN2, S`$t = 6 \cdot \frac{\ln(8/3)}{\ln 2} \approx 8.49$.`, 0.01),
            part(S`Check the limit: what is $A(0)$, in mg?`, 80, () => 80 * 0.5 ** 0, S`The exponent is 0, so $A(0) = 80$, the starting dose. The answer above lies between one and two half-lives, as 30 lies between 40 and 20.`)
          ],
          completionMessage: S`Half-lives give quick brackets, and logarithms fill in between them.`
        }
      ],
      strategySelect: [
        plan('medium', S`An investment grows by 6 percent a year. You need the number of years to double it.`, 0,
          S`Solve $1.06^t = 2$ with logarithms.`, [
            [S`Divide 100 percent by 6 percent.`, S`That assumes simple interest. Compound growth doubles sooner.`],
            [S`Solve $6t = 2$.`, S`Growth multiplies each year, so the model is exponential.`],
            [S`Take $\log_2 1.06$.`, S`That is the reciprocal of the number of years.`]
          ], S`$t = \frac{\ln 2}{\ln 1.06} \approx 11.9$ years.`)
      ],
      flashCards: [
        card('define', S`What is a half-life?`, S`The time for a decaying quantity to fall to half. Under exponential decay it is the same from any starting level.`),
        card('use', S`How do you read an exact exponent from $b^{u} = b^{v}$?`, S`For $b \gt 0$ and $b \neq 1$, the exponential is one-to-one, so $u = v$.`),
        card('why', S`Why do logarithms turn products into sums?`, S`A logarithm is an exponent, and multiplying powers of one base adds exponents.`)
      ],
      verificationHabits: [
        habit('Domain', S`Substitute into the original equation and require positive logarithm arguments.`),
        habit('Order of magnitude', S`Compare with whole numbers of doublings or half-lives.`),
        habit('Limiting case', S`A decay model must give the initial amount at $t = 0$ and approach 0 later.`)
      ],
      counterexamples: [
        counter(S`Losing 50 percent and then gaining 50 percent restores the amount.`, S`$100 \to 50 \to 75$.`, S`Percent changes multiply: $0.5 \cdot 1.5 = 0.75$.`),
        counter(S`Half-life decay removes a substance completely after two half-lives.`, S`80 mg becomes 40 mg and then 20 mg.`, S`Each half-life halves what remains, not the original amount.`)
      ]
    },

    'poly-rational-graphs': {
      exercises: [
        mc('medium', S`Which is the slant asymptote of $f(x) = \frac{x^2 + 3x + 5}{x + 1}$?`, 2, S`$y = x + 2$`, [
          [S`$y = x + 3$`, S`This keeps the numerator's linear coefficient and ignores the division by $x + 1$.`],
          [S`$y = 1$`, S`A horizontal asymptote of 1 needs equal degrees. The numerator is one degree higher.`],
          [S`$y = x + 5$`, S`The constant 5 belongs to the remainder step, not to the quotient.`]
        ], 'Divide the numerator by the denominator.', S`$f(x) = x + 2 + \frac{3}{x + 1}$, and the fraction tends to 0.`),
        mc('hard', S`Which function has a hole at $x = 1$ and a vertical asymptote at $x = -1$?`, 1, S`$\frac{x - 1}{x^2 - 1}$`, [
          [S`$\frac{x + 1}{x^2 - 1}$`, S`The canceled factor is $x + 1$, so the hole is at $-1$.`],
          [S`$\frac{1}{x^2 - 1}$`, S`No factor cancels, so both $\pm 1$ are asymptotes.`],
          [S`$\frac{x^2 - 1}{x - 1}$`, S`The denominator has no factor $x + 1$, so there is no asymptote at $-1$.`]
        ], 'A factor that cancels leaves a hole.', S`$\frac{x - 1}{(x - 1)(x + 1)}$ equals $\frac{1}{x + 1}$ except at $x = 1$.`)
      ],
      freeResponse: [
        num('easy', S`Find the $y$-intercept value of $f(x) = \frac{2x - 6}{x + 3}$.`, -2, () => (2 * 0 - 6) / (0 + 3), 'Set $x = 0$.', S`$f(0) = -\frac{6}{3} = -2$.`),
        num('easy', S`At which $x$ does $f(x) = \frac{2x - 6}{x + 3}$ cross the $x$-axis?`, 3, () => 6 / 2, 'A fraction is 0 when its numerator is 0 and its denominator is not.', S`$2x - 6 = 0$ gives $x = 3$, where $x + 3 \neq 0$.`),
        num('medium', S`What is the $y$-coordinate of the hole in $f(x) = \frac{x^2 - 9}{x - 3}$?`, 6, () => 3 + 3, 'Cancel first, then substitute.', S`For $x \neq 3$, $f(x) = x + 3$, so the hole sits at $(3, 6)$.`),
        num('medium', S`$p(x) = a(x + 2)(x - 1)^2$ passes through $(0, 6)$. Find $a$.`, 3, () => 6 / ((0 + 2) * (0 - 1) ** 2), 'Substitute the point.', S`$2a = 6$ gives $a = 3$.`),
        num('medium', S`A workshop's average cost per chair is $C(n) = \frac{500 + 20n}{n}$. What value does $C$ approach as $n$ grows very large?`, 20, () => Math.round((500 + 20 * 1e9) / 1e9), 'Split the fraction into two terms.', S`$C(n) = \frac{500}{n} + 20$, which approaches 20. The fixed cost is spread ever thinner.`),
        num('hard', S`A box without a lid is cut from a square sheet of side 12 cm by removing squares of side $x$ cm from the corners, so $V(x) = x(12 - 2x)^2$ cubic cm. Which whole number $x$ gives the largest volume?`, 2, () => [1, 2, 3, 4, 5].reduce((best, x) => (x * (12 - 2 * x) ** 2 > best * (12 - 2 * best) ** 2 ? x : best)), 'Decide which values of $x$ leave a real box, then compare volumes.', S`A box exists only for $0 \lt x \lt 6$. For $x = 1, 2, 3, 4, 5$ the volumes are $100, 128, 108, 64, 20$, so $x = 2$. For larger $x$ the formula still gives numbers, but there is no box.`),
        num('hard', S`How many $x$-intercepts does $f(x) = \frac{(x - 2)(x + 5)}{x - 2}$ have?`, 1, () => [2, -5].filter(x => x !== 2).length, 'A value removed from the domain cannot be an intercept.', S`Only $x = -5$. At $x = 2$ there is a hole, at height 7.`),
        num('hard', S`At what $x$ does $f(x) = \frac{2x^2 - 3x + 1}{2x^2 + x}$ cross its horizontal asymptote?`, 0.25, () => 1 / (3 + 1), 'Set the function equal to the asymptote value.', S`The asymptote is $y = 1$. $2x^2 - 3x + 1 = 2x^2 + x$ gives $x = \frac{1}{4}$. A graph may cross a horizontal asymptote.`),
        text('easy', S`What does $f(x) = -x^4$ approach as $x \to \infty$?`, ['-infinity', '-inf', 'negative infinity', 'minus infinity'], 'infinity or -infinity', 'The leading term decides the end behavior.', S`The degree is even and the leading coefficient is negative, so both ends fall to $-\infty$.`),
        { difficulty: 'medium', question: 'A polynomial of degree 3 has the leading coefficient 1 and the zeros $-2$, $3$, and $4$. At which $y$ does its graph cross the $y$-axis?', accept: [24], placeholder: 'Number', hint: '<p>Write the polynomial as a product, and put in $x = 0$.</p>', explanation: '$p(x) = (x + 2)(x - 3)(x - 4)$. At $x = 0$ the value is $2 \\cdot (-3) \\cdot (-4) = 24$.' },
        { difficulty: 'hard', question: 'For large $x$, the graph of $f(x) = \\frac{x^2 + 3x + 7}{x - 2}$ comes close to the line $y = x + k$. What is $k$?', accept: [5], placeholder: 'Number', hint: '<p>Divide the numerator by the denominator and drop the remainder.</p>', explanation: 'Division gives $f(x) = x + 5 + \\frac{17}{x - 2}$, because $2 + 3 = 5$. The fraction goes to 0 for large $x$, so $k = 5$.' },
        num('easy', S`What is the leading coefficient of $-2x^5 + 3x^2 - 1$?`, -2, () => Math.round((-2 * 1e3 ** 5 + 3 * 1e3 ** 2 - 1) / 1e3 ** 5), 'Find the term with the highest power.', S`The leading term is $-2x^5$, so the leading coefficient is $-2$.`),
        num('easy', 'What is the greatest number of real zeros that a polynomial of degree 2 can have?', 2, () => 2, 'Each real zero gives a linear factor.', S`A polynomial of degree $n \geq 1$ has at most $n$ real zeros, because each zero $r$ uses up one factor $x - r$.`),
        text('easy', S`Factor $x^2 + x - 6$ into linear factors.`, ['(x+3)(x-2)', '(x-2)(x+3)'], '(x + a)(x + b)', S`Find two numbers with product $-6$ and sum 1.`, S`$3 \cdot (-2) = -6$ and $3 + (-2) = 1$, so the factors are $(x + 3)(x - 2)$.`),
        num('medium', S`What is the remainder when $x^{100} + 1$ is divided by $x + 1$?`, 2, () => (-1) ** 100 + 1, S`The remainder on division by $x - c$ is the value at $c$.`, S`$(-1)^{100} + 1 = 2$.`),
        num('medium', 'Counted with multiplicity, exactly how many complex roots does a polynomial of degree 3 have?', 3, () => 3, 'Real roots count as complex roots.', S`By the fundamental theorem of algebra, a polynomial of degree $n \geq 1$ has exactly $n$ complex roots, counted with multiplicity.`),
        { difficulty: 'medium', question: 'For how many integers $x$ does the graph of $f(x) = (x + 2)(x - 6)$ lie below the $x$-axis?', accept: [7], placeholder: 'Number', hint: '<p>Between its two zeros, a parabola that opens upward lies below the axis.</p>', explanation: 'The parabola opens upward and has the zeros $-2$ and $6$. It lies below the axis for the integers from $-1$ to $5$, and there are $5 + 1 + 1 = 7$ of them.' },
        text('hard', S`A polynomial with real coefficients has the zero $3 + 2i$. Which other number must be a zero?`, ['3-2i'], 'a + bi', 'Use the conjugate.', S`The coefficients are real, so the conjugate $3 - 2i$ is a zero too.`),
        num('hard', S`What is the smallest positive number that the rational root theorem allows as a zero of $2x^3 + 3x - 1$?`, 0.5, () => Math.min(1 / 1, 1 / 2), 'Divide each factor of the constant by each factor of the leading coefficient.', S`The candidates are $\pm 1$ and $\pm \frac{1}{2}$, so the smallest positive one is $\frac{1}{2}$. It is a candidate only: its value is $\frac{3}{4}$, not 0.`),
        num('hard', S`How many different rational numbers does the rational root theorem allow as zeros of $3x^3 + x - 2$?`, 8, () => new Set([1, 2].flatMap(p => [1, 3].flatMap(q => [p / q, -p / q]))).size, 'List factors of 2 over factors of 3, with both signs.', S`The candidates are $\pm 1, \pm 2, \pm \frac{1}{3}, \pm \frac{2}{3}$.`),
        num('hard', S`By Descartes' rule of signs, how many positive real zeros does $x^3 + x + 1$ have?`, 0, () => signChanges([1, 0, 1, 1]), 'Count the sign changes between nonzero coefficients.', S`The signs are $+, +, +$. There is no sign change, so there is no positive zero.`),
        num('hard', S`Let $f(x) = x^4 - 1$. How many sign changes do the coefficients of $f(-x)$ have?`, 1, () => signChanges([(-1) ** 4, 0, 0, 0, -1]), S`Replace $x$ by $-x$ first. An even power does not change.`, S`$f(-x) = x^4 - 1$ has the signs $+, -$, which is one change. By Descartes' rule, $f$ has exactly one negative zero, $x = -1$.`),
        text('hard', S`What is the quotient of $(2x^3 + 3x - 5) \div (x - 1)$?`, ['2x^2+2x+5'], 'Quotient', S`Write $0x^2$ for the missing term.`, S`$(x - 1)(2x^2 + 2x + 5) = 2x^3 + 3x - 5$, so the remainder is 0.`),
        text('hard', 'The numerator of a rational function has a higher degree than the denominator. Which kind of asymptote can its graph not have?', ['horizontal', 'horizontal asymptote', 'a horizontal asymptote'], 'Kind of asymptote', 'Decide whether the values settle near one number for very large inputs.', S`The values grow without bound as $|x| \to \infty$, so no horizontal line is approached.`)
      ],
      multiPart: [
        {
          difficulty: 'hard',
          question: S`Analyze $R(x) = \frac{3x^2 - 12}{x^2 - x - 6}$.`,
          parts: [
            part(S`At which $x$ is the hole?`, -2, () => [-2, 3].find(x => 3 * x ** 2 - 12 === 0 && x ** 2 - x - 6 === 0), S`$\frac{3(x - 2)(x + 2)}{(x - 3)(x + 2)}$, so $x + 2$ cancels.`),
            part(S`What is the height of the hole?`, 2.4, () => 3 * (-2 - 2) / (-2 - 3), S`$\frac{3(-4)}{-5} = 2.4$.`),
            part(S`At which $x$ is the vertical asymptote?`, 3, () => [-2, 3].find(x => 3 * x ** 2 - 12 !== 0 && x ** 2 - x - 6 === 0), S`The factor $x - 3$ remains in the denominator.`),
            part(S`Find the horizontal asymptote value.`, 3, () => 3 / 1, S`Equal degrees give the ratio of leading coefficients.`),
            part(S`Check with a large input: compute $R(103)$, rounded to 3 significant figures.`, 3.03, () => 3 * (103 - 2) / (103 - 3), S`$R(103) = \frac{3 \cdot 101}{100} = 3.03$, close to 3.`, 0.001)
          ],
          completionMessage: S`Factor first. The canceled factor, the remaining denominator, and the leading terms each tell one part of the graph.`
        }
      ],
      strategySelect: [
        plan('medium', S`You must sketch where $p(x) = (x + 1)^2 (x - 4)$ is positive.`, 0,
          S`Mark the zeros and test the sign between them, noting multiplicity.`, [
            [S`Expand and apply the quadratic formula.`, S`Expanding gives a cubic, which the formula cannot solve, and it hides the known zeros.`],
            [S`Assume the sign changes at every zero.`, S`The sign does not change at a zero of even multiplicity such as $x = -1$.`],
            [S`Plot only $x = 0$.`, S`One value shows the sign on one interval.`]
          ], S`The squared factor is never negative, so $p \gt 0$ only for $x \gt 4$.`)
      ],
      flashCards: [
        card('define', S`What is the multiplicity of a zero?`, S`The number of times its linear factor appears in the factored polynomial.`),
        card('use', S`How do you find a slant asymptote?`, S`When the numerator degree is one more than the denominator degree, divide. The linear quotient is the asymptote.`),
        card('contrast', S`Can a graph cross a vertical asymptote? A horizontal one?`, S`Never a vertical one, since the function is undefined there. It can cross a horizontal one at finite $x$.`)
      ],
      verificationHabits: [
        habit('Domain', S`List excluded values before canceling factors.`),
        habit('Limiting case', S`Test one very large positive and one very large negative input against the end behavior.`),
        habit('Sign', S`Check one point in each interval between zeros and asymptotes.`)
      ],
      counterexamples: [
        counter(S`A zero of the denominator always gives a vertical asymptote.`, S`$\frac{x^2 - 1}{x - 1}$ has a hole at $(1, 2)$ and no asymptote.`, S`Cancel common factors before reading asymptotes.`),
        counter(S`A degree 4 polynomial always has a real zero.`, S`$x^4 + 1 \geq 1$ for every real $x$.`, S`Only odd degree guarantees a real zero.`)
      ]
    },

    'inverse-functions-modeling': {
      exercises: [
        mc('medium', S`What is the inverse of $f(x) = \frac{x + 2}{x - 3}$ for $x \neq 3$?`, 1, S`$f^{-1}(x) = \frac{3x + 2}{x - 1}$`, [
          [S`$f^{-1}(x) = \frac{x - 3}{x + 2}$`, S`This is the reciprocal of $f$, not its inverse.`],
          [S`$f^{-1}(x) = \frac{x - 2}{x + 3}$`, S`Flipping the signs does not undo the function. Solve $y = f(x)$ for $x$.`],
          [S`$f^{-1}(x) = \frac{3x - 2}{x + 1}$`, S`Signs slipped while collecting terms: $xy - x = 3y + 2$.`]
        ], 'Solve $y = \\frac{x+2}{x-3}$ for $x$.', S`$y(x - 3) = x + 2$ gives $x = \frac{3y + 2}{y - 1}$ for $y \neq 1$. The value 1 is never an output of $f$.`),
        mc('hard', S`For $f(x) = (x - 2)^2 + 1$ restricted to $x \leq 2$, what is $f^{-1}(x)$?`, 3, S`$2 - \sqrt{x - 1}$`, [
          [S`$2 + \sqrt{x - 1}$`, S`The plus branch returns values at least 2, which are outside the restricted domain.`],
          [S`$\sqrt{x - 1} - 2$`, S`The shift must be added back as $+2$.`],
          [S`$2 - \sqrt{x} + 1$`, S`Subtract 1 before taking the root.`]
        ], 'The restriction chooses the sign of the root.', S`$x - 2 = -\sqrt{y - 1}$ because $x - 2 \leq 0$.`),
        mc('easy', S`If $f(2) = 9$ and $f$ is one-to-one, which statement follows?`, 0, S`$f^{-1}(9) = 2$`, [
          [S`$f^{-1}(2) = 9$`, S`The inverse swaps input and output, so 9 is the input of $f^{-1}$.`],
          [S`$f^{-1}(9) = \frac{1}{2}$`, S`The inverse function is not the reciprocal.`],
          [S`$f(9) = 2$`, S`This swaps input and output but keeps the name $f$. The swapped pair belongs to $f^{-1}$.`]
        ], 'An inverse undoes the function.', S`The pair $(2, 9)$ on $f$ becomes $(9, 2)$ on $f^{-1}$.`)
      ],
      freeResponse: [
        num('easy', S`For $f(x) = 5x - 8$, find $f^{-1}(12)$.`, 4, () => (12 + 8) / 5, S`Solve $f(x) = 12$.`, S`$5x - 8 = 12$ gives $x = 4$.`),
        num('easy', S`A table gives $f(1) = 7$, $f(4) = 2$, $f(7) = 4$. Find $f^{-1}(4)$.`, 7, () => ({ 7: 1, 2: 4, 4: 7 })[4], 'Look for 4 among the outputs.', S`$f(7) = 4$, so $f^{-1}(4) = 7$.`),
        num('easy', S`Fahrenheit temperature is $F = 1.8C + 32$. Find the Celsius temperature when $F = 77$.`, 25, () => (77 - 32) / 1.8, 'Undo the operations in reverse order.', S`$C = \frac{77 - 32}{1.8} = 25$.`),
        num('medium', S`With the same conversion $F = 1.8C + 32$, at which temperature do both scales show the same number?`, -40, () => 32 / (1 - 1.8), S`Set $F = C$.`, S`$C = 1.8C + 32$ gives $C = -40$. It is the point where the graph of the conversion meets $y = x$.`),
        num('medium', S`For $f(x) = x^3 + 1$, find $f^{-1}(28)$.`, 3, () => Math.cbrt(28 - 1), 'Subtract 1, then take the cube root.', S`$x^3 = 27$, so $x = 3$.`),
        num('medium', S`A ball's height is $h(t) = 45 - 5t^2$ m for $t \geq 0$. At what time in seconds is the height 25 m?`, 2, () => Math.sqrt((45 - 25) / 5), 'The domain picks one root.', S`$5t^2 = 20$ gives $t = 2$. The root $-2$ is outside the domain.`),
        num('medium', S`$f(x) = 2^x$. Find $f^{-1}(32)$.`, 5, () => Math.log2(32), S`The inverse of $2^x$ is $\log_2 x$.`, S`$2^5 = 32$, so $f^{-1}(32) = 5$.`),
        num('hard', S`$f(x) = x^2 + 6x$ is restricted to $x \geq -3$. Find $f^{-1}(16)$.`, 2, () => -3 + Math.sqrt(16 + 9), 'Complete the square.', S`$(x + 3)^2 - 9 = 16$ gives $x + 3 = 5$. The root $x = -8$ is outside the domain.`),
        num('hard', S`$f(x) = x^5 + x$ is increasing, so it has an inverse with no simple formula. Find $f^{-1}(34)$.`, 2, () => [0, 1, 2, 3].find(x => x ** 5 + x === 34), 'Solving for a formula fails here. Search for the input instead.', S`$2^5 + 2 = 34$, so $f^{-1}(34) = 2$. Because $f$ is increasing, no other input works.`),
        num('hard', S`A population is modeled by $P(t) = 200 \cdot 3^{t/5}$ with $t$ in years. When does $P$ reach 5400?`, 15, () => 5 * Math.log(5400 / 200) / Math.log(3), 'Invert the model: isolate the power first.', S`$3^{t/5} = 27 = 3^3$, so $t = 15$.`),
        num('hard', S`A pendulum's period in seconds is $T = 2\sqrt{L}$ with $L$ in meters. Find the length that gives a 3 s period, in meters.`, 2.25, () => (3 / 2) ** 2, 'Undo the factor 2, then the root.', S`$\sqrt{L} = 1.5$, so $L = 2.25$. Doubling the period needs four times the length.`)
      ],
      multiPart: [
        {
          difficulty: 'hard',
          question: S`A rental costs $C(h) = 30 + 12h$ dollars for $h$ hours, with $0 \leq h \leq 10$.`,
          parts: [
            part(S`What is $C^{-1}(90)$, in hours?`, 5, () => (90 - 30) / 12, S`$30 + 12h = 90$.`),
            part(S`$C^{-1}(c) = \frac{c - 30}{m}$. What is $m$?`, 12, () => (90 - 30) / 5, S`Subtract the fee, then divide by the hourly rate.`),
            part(S`What is the largest input $c$ allowed for $C^{-1}$?`, 150, () => 30 + 12 * 10, S`The domain of the inverse is the range of $C$, from 30 to 150.`),
            part(S`Check by composing: compute $C^{-1}(C(7))$.`, 7, () => ((30 + 12 * 7) - 30) / 12, S`$C(7) = 114$ and $\frac{114 - 30}{12} = 7$.`)
          ],
          completionMessage: S`An inverse answers the reverse question, and its domain is the set of outputs the original model can produce.`
        }
      ],
      strategySelect: [
        plan('medium', S`You must show that $g(x) = \frac{x - 1}{2}$ is the inverse of $f(x) = 2x + 1$.`, 2,
          S`Show that $g(f(x)) = x$ and $f(g(x)) = x$.`, [
            [S`Show that $f(x) g(x) = 1$.`, S`That tests whether they are reciprocals.`],
            [S`Check that $g(f(3)) = 3$ and stop.`, S`One value cannot prove an identity.`],
            [S`Check that both graphs are lines.`, S`Many pairs of lines are not inverses of each other.`]
          ], S`Both compositions must return the input on the appropriate domains.`)
      ],
      flashCards: [
        card('define', S`What does one-to-one mean?`, S`Different inputs always give different outputs.`),
        card('use', S`How do the domain and range of $f^{-1}$ relate to those of $f$?`, S`They swap: the domain of $f^{-1}$ is the range of $f$, and the range of $f^{-1}$ is the domain of $f$.`),
        card('contrast', S`$f^{-1}(x)$ and $(f(x))^{-1}$: what is the difference?`, S`The first is the inverse function. The second is the reciprocal $\frac{1}{f(x)}$.`)
      ],
      verificationHabits: [
        habit('Special value', S`Pick $a$, compute $b = f(a)$, and confirm $f^{-1}(b) = a$.`),
        habit('Domain', S`State the restriction on $f$ and the matching domain of $f^{-1}$.`),
        habit('Symmetry', S`The graphs of $f$ and $f^{-1}$ mirror each other across $y = x$.`),
        habit('Dimensions', S`In a model, the inverse swaps units: cost to hours, or meters to seconds.`)
      ],
      counterexamples: [
        counter(S`Every function has an inverse function.`, S`$f(x) = x^2$ gives $f(3) = f(-3) = 9$, so $f^{-1}(9)$ cannot be one value.`, S`The function must be one-to-one, or its domain restricted.`),
        counter(S`If $f(g(x)) = x$ for every allowed $x$, then $g(f(x)) = x$ for every allowed $x$.`, S`Take $g(x) = \sqrt{x}$ and $f(x) = x^2$. $f(g(x)) = x$, but $g(f(-2)) = 2$.`, S`Check both compositions on the correct domains.`)
      ]
    },

    'conic-sections': {
      exercises: [
        mc('medium', S`The equation $x^2 - 6x + y^2 + 4y = 12$ describes a circle. What are its center and radius?`, 0, S`Center $(3, -2)$, radius $5$`, [
          [S`Center $(-3, 2)$, radius $5$`, S`The signs inside $(x - h)^2$ are opposite to the coordinates of the center.`],
          [S`Center $(3, -2)$, radius $\sqrt{12}$`, S`Completing the square adds 9 and 4 to the right side too.`],
          [S`Center $(3, -2)$, radius $25$`, S`The right side is $r^2$, not $r$.`]
        ], 'Complete the square in $x$ and in $y$.', S`$(x - 3)^2 + (y + 2)^2 = 25$.`),
        mc('hard', S`Which equation is the parabola with vertex $(0, 0)$ and focus $(0, 3)$?`, 2, S`$x^2 = 12y$`, [
          [S`$y^2 = 12x$`, S`This opens to the right, with focus $(3, 0)$.`],
          [S`$x^2 = 3y$`, S`The standard form is $x^2 = 4py$ with $p = 3$.`],
          [S`$x^2 = -12y$`, S`This opens downward, away from a focus above the vertex.`]
        ], 'Use $x^2 = 4py$.', S`$p = 3$ gives $x^2 = 12y$.`),
        mc('medium', S`Which conic is $4x^2 + 9y^2 = 36$?`, 3, S`An ellipse with horizontal semi-axis 3`, [
          [S`A circle of radius 6`, S`A circle needs equal coefficients on $x^2$ and $y^2$.`],
          [S`A hyperbola`, S`A hyperbola needs squared terms of opposite sign.`],
          [S`An ellipse with horizontal semi-axis 9`, S`Divide by 36 first: $\frac{x^2}{9} + \frac{y^2}{4} = 1$.`]
        ], 'Divide both sides by 36.', S`$a^2 = 9$ under $x^2$, so the horizontal semi-axis is 3.`)
      ],
      freeResponse: [
        num('easy', S`For $\frac{x^2}{25} + \frac{y^2}{9} = 1$, find the length of the major axis.`, 10, () => 2 * Math.sqrt(25), 'The major axis is twice the larger semi-axis.', S`$a = 5$, so the length is 10.`),
        num('easy', S`For the same ellipse $\frac{x^2}{25} + \frac{y^2}{9} = 1$, find the distance from the center to a focus.`, 4, () => Math.sqrt(25 - 9), S`Use $c^2 = a^2 - b^2$.`, S`$c^2 = 16$, so $c = 4$.`),
        num('easy', S`Find the $y$-coordinate of the focus of $x^2 = 20y$.`, 5, () => 20 / 4, S`Match $x^2 = 4py$.`, S`$4p = 20$ gives $p = 5$.`),
        num('medium', S`For $\frac{x^2}{36} - \frac{y^2}{64} = 1$, find the positive slope of an asymptote as a decimal to 3 significant figures.`, 1.33, () => Math.sqrt(64) / Math.sqrt(36), S`The asymptotes are $y = \pm \frac{b}{a} x$.`, S`$\frac{8}{6} \approx 1.33$.`, 0.005),
        num('medium', S`For $\frac{x^2}{36} - \frac{y^2}{64} = 1$, find the distance from the center to a focus.`, 10, () => Math.sqrt(36 + 64), S`For a hyperbola, $c^2 = a^2 + b^2$.`, S`$c = \sqrt{100} = 10$.`),
        num('medium', S`A circle has center $(1, 2)$ and passes through $(4, 6)$. Find its radius.`, 5, () => Math.hypot(4 - 1, 6 - 2), 'The radius is the distance to the point.', S`$\sqrt{9 + 16} = 5$.`),
        num('medium', S`A satellite dish is a parabola $x^2 = 4py$. It is 4 m wide and 0.5 m deep. How far above the vertex, in meters, is the focus?`, 2, () => 2 ** 2 / (4 * 0.5), S`The rim point is $(2, 0.5)$.`, S`$4 = 4p \cdot 0.5$ gives $p = 2$ m, where the receiver belongs.`),
        num('hard', S`An elliptical arch over a road is 10 m wide and 3 m high at the center. How high is it above a point on the road 4 m from the center, in meters?`, 1.8, () => 3 * Math.sqrt(1 - (4 / 5) ** 2), S`Use $\frac{x^2}{25} + \frac{y^2}{9} = 1$.`, S`$\frac{y^2}{9} = 1 - \frac{16}{25} = \frac{9}{25}$, so $y = 1.8$.`),
        num('hard', S`An orbit is an ellipse with semi-major axis 10 units and focal distance $c = 6$. What is the greatest distance from the focus where the central body sits to a point on the orbit?`, 16, () => 10 + 6, 'The farthest point is at the opposite end of the major axis.', S`The distance is $a + c = 16$. The least distance is $a - c = 4$.`),
        num('hard', S`How many real points satisfy $x^2 + y^2 + 2x - 4y + 5 = 0$?`, 1, () => { const radiusSquared = (-1) ** 2 + 2 ** 2 - 5; return radiusSquared === 0 ? 1 : NaN; }, 'Complete the square before naming the shape.', S`$(x + 1)^2 + (y - 2)^2 = 0$ holds only at $(-1, 2)$. The equation looks like a circle, yet it is a single point.`),
        num('hard', S`Line $y = x + k$ touches the circle $x^2 + y^2 = 8$. Find the positive value of $k$.`, 4, () => Math.sqrt(2 * 8), 'Substitute and require one repeated root.', S`$2x^2 + 2kx + k^2 - 8 = 0$ has discriminant $64 - 4k^2 = 0$, so $k = 4$.`)
      ],
      multiPart: [
        {
          difficulty: 'hard',
          question: S`Consider $9x^2 + 25y^2 - 36x = 189$.`,
          parts: [
            part(S`Complete the square: $9(x - h)^2 + 25y^2 = 225$. What is $h$?`, 2, () => 36 / (2 * 9), S`$9(x^2 - 4x) = 9(x - 2)^2 - 36$, and $189 + 36 = 225$.`),
            part(S`What is the horizontal semi-axis $a$?`, 5, () => Math.sqrt(225 / 9), S`$\frac{(x - 2)^2}{25} + \frac{y^2}{9} = 1$.`),
            part(S`What is the focal distance $c$?`, 4, () => Math.sqrt(25 - 9), S`$c^2 = 25 - 9 = 16$.`),
            part(S`Check: the right end of the major axis has what $x$-coordinate?`, 7, () => 2 + 5, S`$x = h + a = 7$, and $9 \cdot 49 - 36 \cdot 7 = 189$.`)
          ],
          completionMessage: S`Completing the square turns a general second degree equation into a shape you can measure.`
        }
      ],
      strategySelect: [
        plan('medium', S`You must identify the graph of $y^2 - 4y - 8x + 12 = 0$.`, 1,
          S`Complete the square in $y$ and leave $x$ linear.`, [
            [S`Complete the square in both variables.`, S`There is no $x^2$ term to complete.`],
            [S`Solve for $x = 0$ only.`, S`The intercepts do not identify the conic.`],
            [S`Treat it as a circle.`, S`A circle needs both squared terms.`]
          ], S`$(y - 2)^2 = 8(x - 1)$ is a parabola with vertex $(1, 2)$.`)
      ],
      flashCards: [
        card('define', S`Define a parabola by distances.`, S`The set of points in a plane that are equally far from a fixed point, the focus, and a fixed line, the directrix. The focus must not lie on the directrix.`),
        card('define', S`Define an ellipse by distances.`, S`The set of points in a plane whose distances to two foci add to a constant $2a$. The constant must exceed the distance between the foci.`),
        card('use', S`How do the signs of the squared terms identify a conic with no $xy$ term?`, S`Same sign: ellipse or circle. Opposite signs: hyperbola. One squared term: parabola. Degenerate cases must be checked.`)
      ],
      verificationHabits: [
        habit('Special value', S`Substitute a vertex into the original equation.`),
        habit('Symmetry', S`A centered conic must be unchanged when $x - h$ changes sign.`),
        habit('Failure condition', S`After completing the square, check that the right side is positive before naming a circle or ellipse.`),
        habit('Limiting case', S`When the two semi-axes of an ellipse become equal, the foci meet at the center.`)
      ],
      counterexamples: [
        counter(S`Any equation with $x^2 + y^2$ and linear terms is a circle.`, S`$x^2 + y^2 - 2x + 5 = 0$ becomes $(x - 1)^2 + y^2 = -4$, which has no real points.`, S`The completed right side $r^2$ must be positive.`),
        counter(S`In every ellipse the number under $x^2$ is the larger one.`, S`$\frac{x^2}{4} + \frac{y^2}{49} = 1$ is tall, with foci on the $y$-axis.`, S`The larger denominator sets the major axis, whichever variable it sits under.`)
      ]
    },

    'systems-matrices': {
      exercises: [
        mc('medium', S`How many solutions does $2x + 4y = 6$, $x + 2y = 5$ have?`, 1, S`None`, [
          [S`Exactly one`, S`The determinant $2 \cdot 2 - 4 \cdot 1$ is 0, so a unique solution is impossible.`],
          [S`Infinitely many`, S`That needs the second equation to be a multiple of the first, including the constant.`],
          [S`Exactly two`, S`A linear system has zero, one, or infinitely many solutions.`]
        ], 'Halve the first equation and compare.', S`The first becomes $x + 2y = 3$, which contradicts $x + 2y = 5$.`),
        mc('hard', S`Let $A = \begin{pmatrix}1&2\\0&1\end{pmatrix}$ and $B = \begin{pmatrix}0&1\\1&0\end{pmatrix}$. What is $AB$?`, 0, S`$\begin{pmatrix}2&1\\1&0\end{pmatrix}$`, [
          [S`$\begin{pmatrix}0&1\\1&2\end{pmatrix}$`, S`This is $BA$. Matrix order matters.`],
          [S`$\begin{pmatrix}0&2\\0&0\end{pmatrix}$`, S`This multiplies entry by entry. Use row times column.`],
          [S`$\begin{pmatrix}1&3\\1&1\end{pmatrix}$`, S`This adds the matrices.`]
        ], 'Multiply rows of $A$ by columns of $B$.', S`Row one of $A$ gives $(1 \cdot 0 + 2 \cdot 1, 1 \cdot 1 + 2 \cdot 0) = (2, 1)$.`),
        mc('medium', S`A $2 \times 3$ matrix times a $3 \times 4$ matrix has which size?`, 3, S`$2 \times 4$`, [
          [S`$3 \times 3$`, S`The inner sizes match and disappear. The outer sizes remain.`],
          [S`$4 \times 2$`, S`The order of the outer sizes follows the order of the factors.`],
          [S`The product is undefined.`, S`It is defined, since both inner sizes equal 3.`]
        ], 'Match inner sizes, keep outer sizes.', S`Each entry pairs a row of length 3 with a column of length 3.`)
      ],
      freeResponse: [
        num('easy', S`Solve $3x + 2y = 16$, $y = 2$. Find $x$.`, 4, () => (16 - 2 * 2) / 3, 'Substitute the known value.', S`$3x + 4 = 16$ gives $x = 4$.`),
        num('easy', S`The vectors $(4, 1)$ and $(7, 3)$ are two sides of a parallelogram. Its area is the absolute value of the determinant with these vectors as columns. What is the area?`, 5, () => Math.abs(4 * 3 - 7 * 1), S`Use $ad - bc$ on $\begin{pmatrix}4&7\\1&3\end{pmatrix}$.`, S`$|4 \cdot 3 - 7 \cdot 1| = 5$. A determinant of 0 would mean that the two sides lie along one line.`),
        num('easy', S`Find the top left entry of $\begin{pmatrix}2&3\\1&4\end{pmatrix} \begin{pmatrix}5&0\\2&1\end{pmatrix}$.`, 16, () => 2 * 5 + 3 * 2, 'First row times first column.', S`$2 \cdot 5 + 3 \cdot 2 = 16$.`),
        num('medium', S`Solve $2x + 3y = 13$, $4x - y = 5$. Find $y$.`, 3, () => (2 * 5 - 4 * 13) / (2 * -1 - 3 * 4), 'Eliminate $x$ by doubling the first equation.', S`Subtracting the second from twice the first gives $7y = 21$.`),
        num('medium', S`Tickets cost 8 for adults and 5 for children. A group of 20 pays 130. How many adults are there?`, 10, () => (130 - 5 * 20) / (8 - 5), 'Write one equation for people and one for money.', S`$a + c = 20$ and $8a + 5c = 130$ give $3a = 30$.`),
        num('medium', S`For which $k$ does $\begin{pmatrix}2&k\\3&6\end{pmatrix}$ fail to have an inverse?`, 4, () => 2 * 6 / 3, 'The determinant must be 0.', S`$12 - 3k = 0$ gives $k = 4$.`),
        num('medium', S`Find the top left entry of the inverse of $\begin{pmatrix}3&1\\5&2\end{pmatrix}$.`, 2, () => 2 / (3 * 2 - 1 * 5), 'Swap the diagonal entries and divide by the determinant.', S`The determinant is 1, so the top left entry is 2.`),
        num('hard', S`Solve $x + y + z = 6$, $y + z = 5$, $z = 3$. Find $x + 2y + 3z$.`, 14, () => { const z = 3, y = 5 - z, x = 6 - y - z; return x + 2 * y + 3 * z; }, 'Work from the last equation upward.', S`$z = 3$, $y = 2$, $x = 1$, so the value is $1 + 4 + 9 = 14$.`),
        num('hard', S`For which $c$ does $x - 2y = 4$, $3x - 6y = c$ have infinitely many solutions?`, 12, () => 3 * 4, 'The second equation must repeat the first.', S`Three times the first gives $3x - 6y = 12$.`),
        num('hard', S`Two alloys hold 20 percent and 50 percent copper. How many kg of the 50 percent alloy go into 30 kg of a 30 percent mix?`, 10, () => 30 * (0.3 - 0.2) / (0.5 - 0.2), 'Balance total mass and copper mass.', S`$a + b = 30$ and $0.2a + 0.5b = 9$ give $0.3b = 3$.`),
        num('hard', S`A matrix $\begin{pmatrix}0&-1\\1&0\end{pmatrix}$ rotates points by a quarter turn. What is the first coordinate of the image of $(3, 5)$?`, -5, () => 0 * 3 + -1 * 5, 'Multiply the matrix by the column $(3, 5)$.', S`The image is $(-5, 3)$, the point turned $90^\circ$ counterclockwise.`),
        text('medium', 'Substitution and elimination solve a system of two linear equations with algebra. Which method reads the solution from the point where the two lines meet?', ['graphing', 'graphing method', 'the graphing method', 'by graphing', 'graph', 'graphical method'], 'Method', 'Think of each equation as a line in the plane.', 'Graphing shows the solution as the common point of the lines. The reading is only as exact as the drawing, so check it in both equations.')
      ],
      multiPart: [
        {
          difficulty: 'hard',
          question: S`Solve $5x + 2y = 1$, $7x + 3y = 2$ with a matrix inverse.`,
          parts: [
            part(S`Find the determinant of the coefficient matrix.`, 1, () => 5 * 3 - 2 * 7, S`$15 - 14 = 1$.`),
            part(S`The inverse is $\begin{pmatrix}3&-2\\-7&5\end{pmatrix}$. Find $x$.`, -1, () => 3 * 1 - 2 * 2, S`$x = 3 \cdot 1 - 2 \cdot 2 = -1$.`),
            part(S`Find $y$.`, 3, () => -7 * 1 + 5 * 2, S`$y = -7 + 10 = 3$.`),
            part(S`Check in the second equation: compute $7x + 3y$.`, 2, () => 7 * -1 + 3 * 3, S`$-7 + 9 = 2$.`)
          ],
          completionMessage: S`A nonzero determinant gives one inverse and one solution, and substitution confirms it.`
        }
      ],
      strategySelect: [
        plan('medium', S`You must solve $y = 2x - 1$, $3x + 4y = 18$.`, 2,
          S`Substitute $2x - 1$ for $y$ in the second equation.`, [
            [S`Invert the coefficient matrix first.`, S`This works, but one equation is already solved for $y$, so substitution is shorter.`],
            [S`Add the two equations as written.`, S`Adding does not remove either variable here.`],
            [S`Graph and read approximate values.`, S`A graph gives an estimate, and an exact answer is one substitution away.`]
          ], S`$3x + 8x - 4 = 18$ gives $x = 2$ and $y = 3$.`)
      ],
      flashCards: [
        card('define', S`What does it mean for a linear system to be inconsistent?`, S`No set of values satisfies all the equations at once.`),
        card('use', S`Which row operations keep the solution set unchanged?`, S`Swapping rows, multiplying a row by a nonzero number, and adding a multiple of one row to another.`),
        card('contrast', S`Parallel lines and identical lines: how many solutions?`, S`Distinct parallel lines give none. Identical lines give infinitely many.`)
      ],
      verificationHabits: [
        habit('Special value', S`Substitute the solution into every original equation, not one.`),
        habit('Failure condition', S`Compute the determinant before assuming a unique solution.`),
        habit('Dimensions', S`Check that inner matrix sizes match and that each equation adds like units.`),
        habit('Sign', S`In the $2 \times 2$ inverse, only the off diagonal entries change sign.`)
      ],
      counterexamples: [
        counter(S`$AB = BA$ for square matrices of equal size.`, S`With $A = \begin{pmatrix}1&1\\0&1\end{pmatrix}$ and $B = \begin{pmatrix}1&0\\1&1\end{pmatrix}$, the top left entry of $AB$ is 2 and of $BA$ is 1.`, S`Matrix multiplication depends on order.`),
        counter(S`A determinant of 0 means the system has no solution.`, S`$x + y = 2$, $2x + 2y = 4$ has infinitely many solutions.`, S`A zero determinant rules out uniqueness. The constants decide between none and infinitely many.`)
      ]
    }
  });
})();
