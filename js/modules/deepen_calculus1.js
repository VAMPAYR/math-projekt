/* Deeper practice for calculus1. */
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

  window.DeepenContent.add('calculus1', {
    'limits-continuity': {
      freeResponse: [
        F('hard', S`A regular polygon with $n$ sides inscribed in a circle of radius $1$ has area $\frac{n}{2}\sin\frac{2\pi}{n}$. What does the area approach as $n \to \infty$, to 4 decimals?`,
          3.1416, 6e-5, () => (1e6 / 2) * Math.sin(2 * Math.PI / 1e6),
          S`Set $t = \frac{2\pi}{n}$ and use $\frac{\sin t}{t} \to 1$.`,
          S`The area equals $\pi \cdot \frac{\sin t}{t} \to \pi$, the area of the circle.`)
      ],
      strategySelect: [
        Y('medium', S`You must show that $\cos x = x$ has a solution in $[0, 1]$. Which tool applies?`,
          S`Intermediate Value Theorem for $g(x) = \cos x - x$`,
          [[S`Solve for $x$ algebraically`, S`A solution exists, but no algebraic steps isolate $x$ in this equation.`],
            [S`L'Hôpital's rule`, S`L'Hôpital evaluates indeterminate limits. It does not locate roots.`],
            [S`Extreme Value Theorem for $\cos x$`, S`That theorem gives a largest and smallest value, not a crossing.`]], 1,
          S`$g(0) = 1 > 0$, $g(1) = \cos 1 - 1 < 0$, and $g$ is continuous.`)
      ],
      flashCards: [
        K('define', S`State the Squeeze Theorem.`, S`If $g(x) \le f(x) \le h(x)$ near $a$ and $g$ and $h$ both tend to $L$, then $f$ tends to $L$.`),
        K('apply', S`What rewrite handles $\infty - \infty$ with square roots?`, S`Multiply and divide by the conjugate, then divide by the highest power of $x$.`),
        K('why', S`Why may you cancel $x - a$ inside a limit as $x \to a$?`, S`The limit uses only $x \ne a$, so the factor is nonzero wherever it matters.`)
      ],
      verificationHabits: [
        H('Domain', S`Check which side of the point the function is defined on before claiming a two-sided limit.`),
        H('Sign', S`For infinite limits, test the sign of each factor just left and just right.`),
        H('Special value', S`Plug in a value very close to the target and compare.`),
        H('Failure condition', S`Before using L'Hôpital's rule, confirm the form is $\frac{0}{0}$ or $\frac{\infty}{\infty}$. Afterwards, confirm that the derivative quotient has a limit. If it has none, the rule says nothing.`)
      ],
      counterexamples: [
        X(S`If $\lim_{x \to a} f(x)$ exists, it equals $f(a)$.`,
          S`Let $f(x) = x$ for $x \ne 2$ and $f(2) = 7$. The limit at $2$ is $2$.`,
          S`Equality is the definition of continuity, an extra property.`),
        X(S`A continuous function on $(0, 1)$ is bounded.`,
          S`$f(x) = 1/x$ is continuous on $(0, 1)$ and exceeds every number near $0$.`,
          S`Boundedness needs a closed, bounded interval.`)
      ]
    },
    'derivatives-rules': {
      freeResponse: [
        F('hard', S`A population is $N(t) = \frac{900}{1 + 8e^{-t}}$. Find the growth rate $N'(0)$. Give a fraction or 2 decimals.`,
          [88.89, '800/9'], 6e-3, () => (900 / (1 + 8 * Math.exp(-1e-5)) - 900 / (1 + 8 * Math.exp(1e-5))) / 2e-5,
          S`Differentiate $900(1 + 8e^{-t})^{-1}$ with the chain rule.`,
          S`$N' = \frac{7200e^{-t}}{(1 + 8e^{-t})^2}$, so $N'(0) = \frac{7200}{81} \approx 88.89$.`)
      ],
      strategySelect: [
        Y('medium', S`Which approach differentiates $y = \ln\sqrt{\frac{x + 1}{x - 1}}$ with the least work?`,
          S`Expand with log laws into $\frac{1}{2}[\ln(x + 1) - \ln(x - 1)]$ first`,
          [[S`Apply the chain rule three times to the expression as written`, S`It works, but it carries a quotient and a root that the log laws remove.`],
            [S`Differentiate inside the logarithm only`, S`That drops the outer factor $1/u$.`],
            [S`Rewrite as $\frac{\ln(x + 1)}{\ln(x - 1)}$`, S`The logarithm of a quotient is a difference of logarithms, not a quotient.`]], 3,
          S`For $x > 1$ the expanded form gives $y' = -\frac{1}{x^2 - 1}$ in one line.`)
      ],
      flashCards: [
        K('distinguish', S`Differentiate $x^3$ and $3^x$. What is different?`, S`$3x^2$ and $3^x \ln 3$. The power rule needs a variable base, the exponential rule a variable exponent.`),
        K('apply', S`How does implicit differentiation treat $y^2$?`, S`As a function of $x$: its derivative is $2y\,\frac{dy}{dx}$.`),
        K('recognize', S`Which rule applies first to $f(g(x))\,h(x)$?`, S`The product rule, because the last operation is multiplication. The chain rule then handles $f(g(x))$.`)
      ],
      verificationHabits: [
        H('Special value', S`Compare your derivative at one point with $\frac{f(x + h) - f(x - h)}{2h}$ for small $h$.`),
        H('Sign', S`A decreasing factor or region should give a negative derivative.`),
        H('Symmetry', S`The derivative of an even function is odd, and of an odd function is even.`),
        H('Domain', S`State where the derivative formula holds. $\sqrt{x}$ has no finite slope at $0$.`)
      ],
      counterexamples: [
        X(S`$(f(g(x)))' = f'(g'(x))$.`,
          S`With $f(u) = u^2$ and $g(x) = x^2$ the true derivative is $4x^3$, but $f'(g'(x)) = 4x$.`,
          S`The outer derivative is evaluated at $g(x)$ and then multiplied by $g'(x)$.`),
        X(S`If $f'(x) = g'(x)$ wherever both are defined, then $f - g$ is one constant.`,
          S`On $x \ne 0$, take $f(x) = x/|x|$ and $g(x) = 0$. Both derivatives vanish, but $f - g$ is $-1$ or $1$.`,
          S`The constant conclusion needs an interval.`)
      ]
    },
    'derivative-applications': {
      freeResponse: [
        F('hard', S`A lifeguard stands $30$ m from a straight shore. A swimmer is $40$ m offshore, $60$ m along the shore. The guard runs at $6$ m/s and swims at $2$ m/s. At what distance along the shore from the point nearest the guard should they enter the water? Give metres to 1 decimal.`,
          48.2, 0.06, () => {
            const time = x => Math.hypot(30, x) / 6 + Math.hypot(40, 60 - x) / 2;
            let a = 0, b = 60;
            for (let i = 0; i < 200; i++) {
              const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3;
              if (time(m1) < time(m2)) b = m2; else a = m1;
            }
            return a;
          },
          S`Total time is $\frac{\sqrt{900 + x^2}}{6} + \frac{\sqrt{1600 + (60 - x)^2}}{2}$. Solve $T'(x) = 0$ numerically.`,
          S`$T'(x) = 0$ gives $\frac{\sin\theta_1}{6} = \frac{\sin\theta_2}{2}$, the law of refraction. Numerically $x \approx 48.2$ m.`)
      ],
      strategySelect: [
        Y('hard', S`You want $\lim_{x \to \infty} \frac{x + \sin x}{x}$. What is the sound method?`,
          S`Divide by $x$ and squeeze $\frac{\sin x}{x}$`,
          [[S`L'Hôpital's rule, concluding the limit does not exist because $1 + \cos x$ oscillates`, S`L'Hôpital concludes nothing when the derivative quotient has no limit.`],
            [S`Substitute $x = \infty$`, S`Infinity is not a number you can substitute.`],
            [S`Drop $x$ and keep $\sin x$`, S`$x$ is the dominant term in the numerator.`]], 0,
          S`$\frac{x + \sin x}{x} = 1 + \frac{\sin x}{x} \to 1$.`)
      ],
      flashCards: [
        K('distinguish', S`Local maximum and absolute maximum: what is the difference?`, S`Local means largest among nearby inputs. Absolute means largest on the whole domain.`),
        K('apply', S`How do you find inflection points?`, S`Find where $f''$ is zero or undefined, then keep the points where concavity changes and $f$ is defined.`),
        K('why', S`Why must an optimization answer name its feasible interval?`, S`The best value may sit at an end of the interval, where the derivative need not vanish.`)
      ],
      verificationHabits: [
        H('Domain', S`Keep only critical points inside the feasible interval.`),
        H('Limiting case', S`Test the objective at the ends. An interior maximum must beat both.`),
        H('Dimensions', S`Check that lengths, areas, and times come out in the right units.`)
      ],
      counterexamples: [
        X(S`If $f''(c) = 0$, then $c$ is an inflection point.`,
          S`$f(x) = x^4$ has $f''(0) = 0$ but is concave up on both sides.`,
          S`$f''$ must change sign.`),
        X(S`A function has a largest value on every closed interval.`,
          S`On $[0, 1]$ let $f(x) = x$ for $x < 1$ and $f(1) = 0$. The values approach $1$ but never reach it.`,
          S`The Extreme Value Theorem needs continuity.`)
      ]
    },
    'integration-ftc': {
      freeResponse: [
        F('easy', S`Water flows into a tank at $r(t) = 6 - t$ litres per minute. How many litres enter from $t = 0$ to $t = 4$?`,
          16, 1e-6, () => quad(t => 6 - t, 0, 4),
          S`Integrate the rate over the time interval.`,
          S`$\left[6t - \frac{t^2}{2}\right]_0^4 = 24 - 8 = 16$.`),
        F('medium', S`Let $G(x) = \int_1^x \frac{t^2}{1 + t^3}\,dt$. Find $G'(2)$. Give a fraction or 4 decimals.`,
          [0.4444, '4/9'], 6e-5, () => (quad(t => t * t / (1 + t ** 3), 1, 2 + 1e-4) - quad(t => t * t / (1 + t ** 3), 1, 2 - 1e-4)) / 2e-4,
          S`You do not need to find $G$.`,
          S`By the Fundamental Theorem, $G'(x) = \frac{x^2}{1 + x^3}$, so $G'(2) = \frac{4}{9}$.`),
        F('medium', S`Find $\int_{-3}^{3} (x^5 - 4x^3 + 2)\,dx$.`,
          12, 1e-6, () => quad(x => x ** 5 - 4 * x ** 3 + 2, -3, 3),
          S`Which terms are odd functions?`,
          S`The odd terms cancel over $[-3, 3]$, leaving $2 \cdot 6 = 12$.`),
        F('hard', S`A particle has velocity $v(t) = t^2 - 4$ m/s for $0 \le t \le 3$. Find the total distance travelled, in metres, to 2 decimals.`,
          7.67, 6e-3, () => quad(t => Math.abs(t * t - 4), 0, 2) + quad(t => Math.abs(t * t - 4), 2, 3),
          S`Split at the time where the velocity changes sign.`,
          S`$\int_0^2 (4 - t^2)\,dt + \int_2^3 (t^2 - 4)\,dt = \frac{16}{3} + \frac{7}{3} = \frac{23}{3}$. The integral of $v$ alone gives displacement, $-3$ m.`),
        F('hard', S`Let $H(x) = \int_0^{x^2} \sqrt{1 + t^3}\,dt$. Find $H'(2)$ to 2 decimals.`,
          32.25, 6e-3, () => {
            const H = x => quad(t => Math.sqrt(1 + t ** 3), 0, x * x);
            return (H(2.0001) - H(1.9999)) / 0.0002;
          },
          S`The upper limit is a function of $x$, so the chain rule applies.`,
          S`$H'(x) = \sqrt{1 + x^6} \cdot 2x$, so $H'(2) = 4\sqrt{65} \approx 32.25$.`)
      ],
      multiPart: [
        MP('hard', S`A spring stretched $x$ metres pulls back with force $F(x) = 200x$ newtons. Build the work done in stretching it.`, [
          P(S`Estimate the work from $0$ to $0.4$ m with 4 equal right-endpoint rectangles, in joules.`, 20, 1e-6, () => [0.1, 0.2, 0.3, 0.4].reduce((s, x) => s + 200 * x * 0.1, 0),
            S`$200(0.1 + 0.2 + 0.3 + 0.4)(0.1) = 20$ J.`),
          P(S`Now evaluate the exact integral $\int_0^{0.4} 200x\,dx$.`, 16, 1e-6, () => quad(x => 200 * x, 0, 0.4),
            S`$100x^2$ from $0$ to $0.4$ gives $16$ J. Right endpoints overestimate an increasing force.`),
          P(S`How much more work does it take to stretch from $0.4$ m to $0.8$ m?`, 48, 1e-6, () => quad(x => 200 * x, 0.4, 0.8),
            S`$100(0.64 - 0.16) = 48$ J.`),
          P(S`Check: the average force on $[0, 0.4]$ times the distance. What is the average force in newtons?`, 40, 1e-6, () => quad(x => 200 * x, 0, 0.4) / 0.4,
            S`$16 / 0.4 = 40$ N, halfway between $0$ and $80$ N, and $\text{N} \cdot \text{m} = \text{J}$.`)
        ], S`You built work as an accumulation and checked it with an average and with units.`)
      ],
      strategySelect: [
        Y('hard', S`A student writes $\int_{-1}^{1} x^{-2}\,dx = \left[-\frac{1}{x}\right]_{-1}^{1} = -2$. What should they do?`,
          S`Split at $0$ and treat each side as an improper integral`,
          [[S`Accept $-2$, since the antiderivative is correct`, S`A positive integrand cannot give a negative integral.`],
            [S`Take the absolute value and report $2$`, S`The integral diverges, so no finite value is correct.`],
            [S`Use symmetry to get $0$`, S`Symmetry gives cancellation for odd functions, and $x^{-2}$ is even.`]], 2,
          S`The integrand is unbounded at $0$, so the Fundamental Theorem does not apply across it. Both halves diverge.`)
      ],
      flashCards: [
        K('distinguish', S`What do $\int_a^b v\,dt$ and $\int_a^b |v|\,dt$ measure for a velocity $v$?`, S`The first is displacement. The second is distance travelled.`),
        K('apply', S`Differentiate $\int_{g(x)}^{h(x)} f(t)\,dt$ for continuous $f$.`, S`$f(h(x))h'(x) - f(g(x))g'(x)$.`),
        K('recognize', S`What shortcut applies to integrals over $[-a, a]$?`, S`Odd integrands give $0$. Even integrands give twice the integral over $[0, a]$, provided the integral exists.`)
      ],
      verificationHabits: [
        H('Sign', S`A nonnegative integrand over $a < b$ gives a nonnegative integral.`),
        H('Order of magnitude', S`The value lies between $(b - a)\min f$ and $(b - a)\max f$.`),
        H('Failure condition', S`Look for points where the integrand is unbounded before using an antiderivative.`),
        H('Dimensions', S`The result carries the unit of $f$ times the unit of $x$.`)
      ],
      counterexamples: [
        X(S`Every continuous function has an antiderivative you can write with elementary functions.`,
          S`$e^{-x^2}$ has the antiderivative $\int_0^x e^{-t^2}\,dt$, but no elementary formula for it exists.`,
          S`The theorem guarantees existence, not a closed form.`),
        X(S`If $\int_a^b f(x)\,dx = 0$, then $f$ is zero on $[a,b]$.`,
          S`$\int_{-1}^{1} x\,dx = 0$ while $f(x) = x$ is not zero.`,
          S`Signed areas cancel. The conclusion holds for continuous $f$ that never goes negative.`)
      ]
    }
  });
})();
