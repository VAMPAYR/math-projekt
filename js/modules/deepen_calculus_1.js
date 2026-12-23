/* Deeper practice for calculus-1. */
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

  /* Numerical checks that do not use the closed forms. */
  const der = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

  window.DeepenContent.add('calculus-1', {
    'limits-continuity': {
      freeResponse: [
        F('hard', S`A lens with focal length $f = 10$ cm images an object at distance $u$ cm at distance $v(u) = \frac{10u}{u - 10}$. What value does $v$ approach, in cm, as the object moves very far away?`,
          10, 1e-3, () => (10 * 1e7) / (1e7 - 10),
          S`Divide numerator and denominator by $u$.`,
          S`$v = \frac{10}{1 - 10/u} \to 10$. A distant object images at the focal length.`)
      ],
      strategySelect: [
        Y('medium', S`You need $\lim_{x \to 0} \frac{\sqrt{9 + x} - 3}{x}$. Substitution gives $\frac{0}{0}$. Which first step works without any derivative?`,
          S`Multiply by the conjugate $\sqrt{9 + x} + 3$`,
          [[S`Cancel $x$ against the $x$ inside the root`, S`A term under a square root is not a factor of the numerator, so nothing cancels yet.`],
            [S`Conclude that the limit does not exist`, S`The form $\frac{0}{0}$ says only that substitution gives no verdict.`],
            [S`Replace $\sqrt{9 + x}$ by $3 + \sqrt{x}$`, S`A square root does not split over a sum.`]], 2,
          S`The conjugate turns the numerator into $x$, which then cancels and leaves $\frac{1}{\sqrt{9 + x} + 3} \to \frac{1}{6}$.`)
      ],
      flashCards: [
        K('apply', S`A function has a hole at $x = a$. What single change can make it continuous there?`, S`If $\lim_{x \to a} f(x)$ exists and is finite, define $f(a)$ to equal that limit.`),
        K('distinguish', S`Jump, removable, and infinite discontinuities: how do the one-sided limits tell them apart?`, S`Removable: both sides agree and are finite. Jump: both finite and different. Infinite: at least one side is unbounded.`),
        K('why', S`Why can a table of values suggest a wrong limit?`, S`A table samples only chosen points. A function such as $\sin(\pi/x)$ is $0$ at every $x = 1/n$ and still has no limit at $0$.`)
      ],
      verificationHabits: [
        H('Domain', S`Note where the formula is undefined before simplifying. Cancelling a factor changes the domain, though not the limit.`),
        H('Special value', S`Evaluate at a point close to the target, on both sides, and compare with your limit.`),
        H('Limiting case', S`For limits at infinity, keep only the fastest growing term in each part and check that you get the same value.`),
        H('Failure condition', S`Before quoting a limit law, confirm that each separate limit exists and that no denominator tends to zero.`)
      ],
      counterexamples: [
        X(S`If $\lim_{x \to 0} f(x)g(x)$ exists, then both $f$ and $g$ have limits at $0$.`,
          S`Take $f(x) = x$ and $g(x) = \sin(1/x)$. The product tends to $0$, yet $g$ has no limit at $0$.`,
          S`The product law runs in one direction: existing factor limits give the product limit.`),
        X(S`A function that takes opposite signs at $a$ and $b$ has a zero between them.`,
          S`$f(x) = 1/x$ has $f(-1) = -1$ and $f(1) = 1$ but is never $0$.`,
          S`The Intermediate Value Theorem needs continuity on all of $[a,b]$.`)
      ]
    },
    derivatives: {
      exercises: [
        M('medium', S`$s(t)$ is the distance in metres after $t$ seconds. What are the units of $s''(t)$?`,
          S`$\text{m/s}^2$`,
          [[S`$\text{m/s}$`, S`That is the unit of $s'$. Each derivative divides by one more unit of time.`],
            [S`$\text{m}^2/\text{s}^2$`, S`The second derivative is not the square of the first derivative.`],
            [S`$\text{m} \cdot \text{s}^2$`, S`Differentiation divides by the unit of the variable. It does not multiply.`]], 1,
          S`Each derivative with respect to time divides by seconds once.`, S`Velocity is in m/s and its rate of change is in $\text{m/s}^2$.`),
        M('hard', S`$f(x) = x|x|$. What is $f'(0)$?`,
          S`$0$`,
          [[S`It does not exist, because $|x|$ has a corner`, S`A factor with a corner can be smoothed by the other factor. Check the difference quotient: it equals $|h|$.`],
            [S`$1$`, S`That is the slope of $|x|$ to the right of $0$. The extra factor $x$ makes the difference quotient $|h|$, which tends to $0$.`],
            [S`$2$`, S`$2|x|$ is the derivative, and it equals $0$ at $x = 0$.`]], 3,
          S`Use the limit definition at $0$. The product rule does not apply to $|x|$ there.`, S`$\frac{f(h) - f(0)}{h} = |h| \to 0$, so $f'(0) = 0$.`)
      ],
      freeResponse: [
        F('hard', S`A balloon is a sphere of radius $r$. At $r = 5$ cm the volume grows at $100\ \text{cm}^3$/s. How fast does the radius grow, in cm/s, to 3 decimals?`,
          0.318, 6e-4, () => 100 / der(r => (4 / 3) * Math.PI * r ** 3, 5),
          S`Differentiate $V = \frac{4}{3}\pi r^3$ with respect to time.`,
          S`$\frac{dV}{dt} = 4\pi r^2 \frac{dr}{dt}$, so $\frac{dr}{dt} = \frac{100}{100\pi} \approx 0.318$.`)
      ],
      multiPart: [
        MP('hard', S`Find the derivative of $f(x) = \sqrt{x}$ from the limit definition and test it two ways.`, [
          P(S`Simplify $\frac{f(9 + h) - f(9)}{h}$ and evaluate it at $h = 0.25$, to 4 decimals.`, 0.1655, 6e-5, () => (Math.sqrt(9.25) - 3) / 0.25,
            S`The quotient equals $\frac{1}{\sqrt{9 + h} + 3}$, about $0.1655$.`),
          P(S`Let $h \to 0$. What is $f'(9)$, to 4 decimals?`, [0.1667, '1/6'], 6e-5, () => der(Math.sqrt, 9),
            S`$\frac{1}{\sqrt{9} + 3} = \frac{1}{6}$.`),
          P(S`Use the tangent line at $9$ to estimate $\sqrt{9.6}$.`, 3.1, 1e-6, () => 3 + 0.6 * (1 / (2 * Math.sqrt(9))),
            S`$3 + \frac{0.6}{6} = 3.1$.`),
          P(S`Check: by how much does the estimate exceed the true value? Give 4 decimals.`, 0.0016, 6e-5, () => 3.1 - Math.sqrt(9.6),
            S`$\sqrt{9.6} \approx 3.0984$, so the excess is about $0.0016$. The graph is concave down, so the tangent lies above it.`)
        ], S`You derived $\frac{1}{2\sqrt{x}}$ from first principles and judged the error of its tangent line.`)
      ],
      strategySelect: [
        Y('medium', S`You must differentiate $y = x^{\sin x}$ for $x > 0$. Which method applies?`,
          S`Take logarithms, then differentiate implicitly`,
          [[S`Power rule: $\sin x \cdot x^{\sin x - 1}$`, S`The power rule needs a constant exponent.`],
            [S`Exponential rule: $x^{\sin x} \ln x$`, S`The exponential rule needs a constant base and still needs the chain rule.`],
            [S`Product rule on $x$ and $\sin x$`, S`$x^{\sin x}$ is not a product.`]], 0,
          S`$\ln y = \sin x \ln x$ turns the exponent into a product that the product rule handles.`)
      ],
      flashCards: [
        K('distinguish', S`Differentiable and continuous: which implies which?`, S`Differentiable at $a$ implies continuous at $a$. The converse fails, as $|x|$ shows at $0$.`),
        K('apply', S`How do you estimate $f(a + h)$ from $f(a)$ and $f'(a)$?`, S`$f(a + h) \approx f(a) + f'(a)h$. The error shrinks faster than $h$.`),
        K('recognize', S`Name three ways a derivative can fail to exist at a point of the domain.`, S`A corner, a vertical tangent, or oscillation that never settles to a slope. A discontinuity also rules it out.`)
      ],
      verificationHabits: [
        H('Dimensions', S`The unit of $f'$ is the unit of $f$ divided by the unit of $x$. Check this in applied problems.`),
        H('Sign', S`Where the graph falls, your derivative cannot be positive.`),
        H('Special value', S`Compare your formula at one point with a difference quotient using a small $h$.`)
      ],
      counterexamples: [
        X(S`The derivative of a product is the product of the derivatives.`,
          S`With $f(x) = g(x) = x$, $(fg)' = 2x$ but $f'g' = 1$.`,
          S`The product rule has two terms: $f'g + fg'$.`),
        X(S`If $f$ is differentiable everywhere, then $f'$ is continuous.`,
          S`$f(x) = x^2 \sin(1/x)$ with $f(0) = 0$ has $f'(0) = 0$, while $f'(x) = 2x\sin(1/x) - \cos(1/x)$ keeps oscillating near $0$.`,
          S`Continuity of the derivative is an extra hypothesis.`)
      ]
    },
    'derivative-applications': {
      exercises: [
        M('easy', S`$f$ is continuous and $f'$ changes from negative to positive at $c$. What must $f(c)$ be?`,
          S`A local minimum`,
          [[S`A local maximum`, S`Falling and then rising makes a valley, so this reverses the direction.`],
            [S`An inflection point`, S`An inflection is a change in concavity, which concerns $f''$.`],
            [S`The absolute minimum`, S`A sign change at one point gives only local information.`]], 2,
          S`Sketch the slopes on each side of $c$.`, S`The function falls before $c$ and rises after it.`),
        M('medium', S`On $[0, 3]$, where does $f(x) = x^3 - 3x$ take its largest value?`,
          S`At $x = 3$`,
          [[S`At $x = 1$`, S`$x = 1$ is a local minimum with $f(1) = -2$.`],
            [S`At $x = 0$`, S`$f(0) = 0$, which is smaller than $f(3) = 18$.`],
            [S`At $x = -1$`, S`$-1$ is a critical point outside the interval.`]], 1,
          S`Compare the values at the critical points inside the interval and at both ends.`, S`$f(0) = 0$, $f(1) = -2$, $f(3) = 18$.`),
        M('hard', S`$f(x) = x^4$ has $f''(0) = 0$. What happens at $0$?`,
          S`A minimum, shown by the sign change of $f'$`,
          [[S`An inflection point, since $f''(0) = 0$`, S`Concavity must change sign. Here $f'' = 12x^2$ stays nonnegative.`],
            [S`Neither, since the second derivative test fails`, S`A silent test says nothing. Another test still decides.`],
            [S`A maximum`, S`$x^4$ is never below $f(0) = 0$.`]], 0,
          S`When $f''(c) = 0$, go back to the sign of $f'$.`, S`$f' = 4x^3$ changes from negative to positive.`)
      ],
      freeResponse: [
        F('hard', S`A closed cylindrical can holds $500\ \text{cm}^3$. Which radius, in cm to 2 decimals, uses the least material?`,
          4.30, 6e-3, () => {
            const area = r => 2 * Math.PI * r * r + 1000 / r;
            let a = 1, b = 10;
            for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (der(area, m) < 0) a = m; else b = m; }
            return a;
          },
          S`Write the surface area as a function of $r$ alone.`,
          S`$A = 2\pi r^2 + \frac{1000}{r}$, so $A' = 0$ gives $r^3 = \frac{250}{\pi}$ and $r \approx 4.30$. The height then equals $2r$.`)
      ],
      strategySelect: [
        Y('hard', S`You want the least value of $f(x) = x + \frac{4}{x}$ on $(0, \infty)$. Which argument is complete?`,
          S`Find the single critical point and show that $f'$ changes from negative to positive there`,
          [[S`Compare values at the two endpoints and the critical point`, S`An open, unbounded interval has no endpoint values to compare.`],
            [S`Quote the Extreme Value Theorem`, S`That theorem needs a closed, bounded interval.`],
            [S`Solve $f(x) = 0$`, S`Zeros of $f$ say nothing about its lowest point.`]], 3,
          S`$f' = 1 - \frac{4}{x^2}$ is negative before $2$ and positive after it, so $f(2) = 4$ is the global minimum.`)
      ],
      flashCards: [
        K('recognize', S`What makes $c$ a critical point of $f$?`, S`$c$ is in the domain and either $f'(c) = 0$ or $f'(c)$ does not exist.`),
        K('apply', S`State the steps of a related rates problem.`, S`Name the variables, write an equation that holds for all times, differentiate with respect to time, then substitute the instant.`),
        K('why', S`Why does the Mean Value Theorem give "positive derivative implies increasing"?`, S`For $a < b$, $f(b) - f(a) = f'(c)(b - a)$ for some $c$ between, and both factors are positive.`)
      ],
      verificationHabits: [
        H('Domain', S`Discard critical points that violate the constraints, such as negative lengths.`),
        H('Limiting case', S`Study the objective as the variable approaches the ends of its domain. An interior best value must beat what happens there.`),
        H('Dimensions', S`An optimal length must come out in units of length. A volume raised to the power $1/3$ does.`)
      ],
      counterexamples: [
        X(S`If $f'(c) = 0$, then $f$ has a local maximum or minimum at $c$.`,
          S`$f(x) = x^3$ has $f'(0) = 0$ and keeps increasing through $0$.`,
          S`The derivative must change sign.`),
        X(S`A function with $f'(x) < 0$ at every point of its domain is decreasing on the whole domain.`,
          S`$f(x) = 1/x$ has $f' < 0$, yet $f(-1) = -1 < f(1) = 1$.`,
          S`The monotonicity test needs an interval. This domain has two pieces.`)
      ]
    }
  });
})();
