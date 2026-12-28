/* Core calculus topics: linear approximation, related rates, indeterminate limits, curve sketching,
   numerical and improper integrals, convergence tests, and power series.
   See docs/contributor-blueprint.md. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;
  const add = window.DeepenContent.addTopic;

  /* Composite Simpson sum, used to check integral answers independently. */
  const simpson = (f, a, b, n = 2000) => {
    const h = (b - a) / n;
    let sum = f(a) + f(b);
    for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
    return sum * h / 3;
  };
  /* Zero of a function that changes sign on [a, b]. */
  const bisect = (f, a, b) => {
    for (let i = 0; i < 60; i++) {
      const m = (a + b) / 2;
      if (f(a) * f(m) <= 0) b = m; else a = m;
    }
    return (a + b) / 2;
  };

  /* Compact builders. Each returns the same record shape the other topics use. */
  const wrongs = (correctIndex, list) => {
    const out = {};
    let next = 0;
    for (let i = 0; i <= list.length; i++) if (i !== correctIndex) out[i] = list[next++];
    return out;
  };
  const num = (difficulty, question, answer, tolerance, verify, hint, explanation) =>
    ({ difficulty, question, accept: [answer], tolerance, verify, placeholder: 'Number', hint: `<p>${hint}</p>`, explanation });
  const mc = (difficulty, question, options, correctIndex, hint, correctExplanation, wrong) =>
    ({ difficulty, question, options, correctIndex, hint: `<p>${hint}</p>`, correctExplanation, wrongExplanations: wrongs(correctIndex, wrong) });
  const pick = (difficulty, scenario, options, correctIndex, explanation, wrong) =>
    ({ difficulty, scenario, options, correctIndex, explanation, wrongExplanations: wrongs(correctIndex, wrong) });
  const part = (question, answer, tolerance, verify, explanation) =>
    ({ question, accept: [answer], tolerance, verify, placeholder: 'Number', explanation });
  const multi = (difficulty, question, parts, completionMessage) => ({ difficulty, question, parts, completionMessage });
  const card = (type, front, back) => ({ type, front, back });
  const habit = (check, detail) => ({ check, detail });
  const counter = (claim, breaks, lesson) => ({ claim, breaks, lesson });
  const term = (name, symbol, definition) => ({ term: name, symbol, definition });
  const recap = (name, definition) => ({ term: name, definition });
  const ref = (moduleId, topicId, note) => ({ moduleId, topicId, note });
  const step = (title, content, why) => ({ title, content, why });
  const example = (title, problem, steps) => ({ title, problem, steps });
  const given = text => ({ given: text });
  const blank = (prompt, answer, explanation, wrongHint) => ({ prompt, accept: [answer], explanation, wrongHint });
  const faded = (difficulty, problem, steps, completionMessage) => ({ difficulty, problem, steps, completionMessage });
  const builder = (difficulty, question, lines, explanation) =>
    ({ difficulty, question, steps: lines.map(content => ({ content })), explanation });
  const match = (instruction, pairs) => ({ difficulty: 'medium', instruction, pairs: pairs.map(([left, right]) => ({ left, right })) });
  const html = text => ({ html: text });
  const hook = (title, text) => html(`<div class="callout callout-puzzle"><h4>${title}</h4><p>${text}</p></div>`);
  const why = (purpose, title, body) => html(`<p><strong>Purpose.</strong> ${purpose}</p><div class="why-box"><div class="why-box-header" onclick="MathEngine.toggleWhyBox(this)">${title}</div><div class="why-box-body"><p>${body}</p></div></div>`);
  const stuck = (title, items) => html(`<div class="callout callout-tip"><h4>${title}</h4><ol>${items.map(i => `<li>${i}</li>`).join('')}</ol></div>`);
  const study = (title, intro, task, method, limit, fails) => ({ title, intro, cards: [
    { title: 'Core Task', content: task }, { title: 'Method', content: method },
    { title: 'Contrasting / Limiting Case', content: limit }, { title: 'When This Method Fails', content: fails }] });
  const walk = (title, intro, sections) => ({ title, intro, sections: sections.map(([t, content]) => ({ title: t, content })) });
  const next = (question, targetModuleId, targetTopicId, label) => ({ question, targetModuleId, targetTopicId, label });

  add('calculus-1', {
    id: 'linearization-differentials',
    title: 'Linear Approximation, Inverses & Newton\'s Method',
    description: 'Use the tangent line to estimate values, bound the error, differentiate inverse functions, and solve equations.',
    intuitionLab: false,
    foundationRefs: [ref('calculus-1', 'derivatives', 'Supplies the derivative rules and the tangent slope used here.'), ref('calculus-1', 'limits-continuity', 'Explains what it means for an error to vanish.')],
    prereqRecap: [recap('Tangent line', 'The line through $(a, f(a))$ with slope $f\'(a)$.'), recap('Derivative', 'The limit of $(f(a+h) - f(a))/h$ as $h \\to 0$, when it exists.'), recap('Inverse function', 'A function $f^{-1}$ that undoes $f$: $f^{-1}(f(x)) = x$.')],
    hook: hook('Puzzle: a square root without a calculator', S`You need $\sqrt{26}$ and you have only paper. You know $\sqrt{25} = 5$. The curve $y = \sqrt{x}$ is almost straight near $25$. Follow the straight line for one unit and you get $5.1$. The true value is $5.0990\ldots$ How did one derivative buy three correct digits, and how could you have known that in advance?`),
    whyExists: why('A derivative is more than a slope at a point. It gives the linear function that stays closest to the curve nearby.', 'Why replace a curve with a line?', 'Lines are easy to evaluate, invert, and solve. Calculators, physics approximations, and error analysis all lean on this trade: accept a small, controlled error and gain a problem you can finish.'),
    concept: html(S`
<h4>The tangent line is the best line</h4>
<p>Fix a point $a$ where $f$ is differentiable. The <strong>linearization</strong> is $L(x) = f(a) + f'(a)(x - a)$. Every line through $(a, f(a))$ has an error that shrinks to $0$ as $x \to a$. The tangent does better: its error shrinks even when you divide it by $x - a$, because</p>
<p>$$\frac{f(x) - L(x)}{x - a} = \frac{f(x) - f(a)}{x - a} - f'(a) \to 0.$$</p>
<p>A line with any other slope $m$ leaves $f'(a) - m$ behind in that quotient.</p>
<p>For $f(x) = \sqrt{x}$ at $a = 25$ we have $f(25) = 5$ and $f'(25) = 1/10$, so $\sqrt{26} \approx 5 + 1/10 = 5.1$.</p>
<h4>How large is the error?</h4>
<p>If $f''$ exists on the interval between $a$ and $x$ (and $f'$ is continuous up to its ends), then for some $c$ strictly between them</p>
<p>$$f(x) - L(x) = \frac{f''(c)}{2}(x - a)^2.$$</p>
<p>You rarely know $c$. You only need a bound $|f''| \le M$ on the interval, which gives $|f(x) - L(x)| \le \tfrac{M}{2}(x-a)^2$. For the root above, $|f''(t)| = \tfrac14 t^{-3/2} \le 1/500$ on $[25, 26]$, so the error is at most $0.001$. Since $f'' \lt 0$, the curve bends below the line and $5.1$ is too high. Halving $x - a$ divides the error bound by four.</p>
<h4>Differentials</h4>
<p>Write $dx$ for a chosen change in input and define $dy = f'(x)\,dx$. Then $dy$ is the change along the tangent, while $\Delta y = f(x + dx) - f(x)$ is the change along the curve. A square of side $10$ cm measured to within $0.1$ cm has area uncertainty about $dA = 2s\,ds = 2$ cm². The exact extra area is $2.01$ cm²; the missing $0.01$ is the tiny corner square.</p>
<h4>Slopes of inverse functions</h4>
<p>Reflect a graph across $y = x$. A tangent with slope $m$ becomes a tangent with slope $1/m$, because rise and run trade places. Precisely: if $f$ is continuous and strictly monotonic on an interval, differentiable at $a$ inside it, and $f'(a) \ne 0$, then with $b = f(a)$</p>
<p>$$\left(f^{-1}\right)'(b) = \frac{1}{f'(a)}.$$</p>
<p>The chain rule shows why the value must be this: differentiate $f(f^{-1}(y)) = y$. Applied to $e^x$, it gives $(\ln y)' = 1/y$ for $y \gt 0$. Applied to $\sin x$ on $(-\pi/2, \pi/2)$, it gives $(\arcsin y)' = 1/\sqrt{1 - y^2}$ for $|y| \lt 1$.</p>
<h4>Newton's method</h4>
<p>To solve $f(x) = 0$, start at a guess $x_0$, replace $f$ by its linearization there, and solve the line instead: $0 = f(x_n) + f'(x_n)(x - x_n)$. This gives</p>
<p>$$x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}.$$</p>
<p>For $x^2 - 2 = 0$ from $x_0 = 1.5$: $x_1 = 1.416667$, $x_2 = 1.414216$. If $f''$ is continuous, the root $r$ has $f'(r) \ne 0$, and $x_0$ is close enough to $r$, the errors are roughly squared at each step. Far from a root there is no promise: the method can cycle, run away, or stop at $f'(x_n) = 0$.</p>`),
    definition: S`The linearization of $f$ at $a$ is $L(x) = f(a) + f'(a)(x-a)$, the first-order approximation to $f$ near $a$.`,
    formalDefinitions: [
      term('Linearization', S`$L(x) = f(a) + f'(a)(x-a)$`, S`Requires $f$ differentiable at $a$. Then $(f(x) - L(x))/(x-a) \to 0$ as $x \to a$.`),
      term('Linear error bound', S`$|f(x) - L(x)| \le \frac{M}{2}(x-a)^2$`, S`Requires $f'$ continuous on the closed interval between $a$ and $x$, $f''$ defined inside it, and $|f''| \le M$ there.`),
      term('Differential', S`$dy = f'(x)\,dx$`, S`Requires $f$ differentiable at $x$. Here $dx$ is any chosen input change and $dy$ is the matching change along the tangent line.`),
      term('Derivative of an inverse', S`$(f^{-1})'(b) = 1/f'(f^{-1}(b))$`, S`Requires $f$ continuous and strictly monotonic on an interval, differentiable at the interior point $a = f^{-1}(b)$, with $f'(a) \ne 0$.`),
      term('Newton iteration', S`$x_{n+1} = x_n - f(x_n)/f'(x_n)$`, S`Each step needs $f$ differentiable at $x_n$ and $f'(x_n) \ne 0$. Convergence is guaranteed only under extra conditions, such as $f''$ continuous, a root with $f'(r) \ne 0$, and a start close enough to it.`)
    ],
    examples: [
      example('A cube root with an error guarantee', S`Estimate $\sqrt[3]{8.12}$ and bound the error.`, [
        step('Choose the base point', S`Take $f(x) = x^{1/3}$ and $a = 8$, so $f(a) = 2$.`, 'The base point must be close to the target and easy to compute exactly.'),
        step('Differentiate', S`$f'(x) = \tfrac13 x^{-2/3}$, so $f'(8) = \tfrac{1}{12}$.`, 'The slope converts an input change into an output change.'),
        step('Apply the line', S`$L(8.12) = 2 + \tfrac{0.12}{12} = 2.01$.`, 'Near 8 the curve and tangent nearly agree.'),
        step('Bound the error', S`$|f''(t)| = \tfrac29 t^{-5/3} \le \tfrac29 \cdot \tfrac{1}{32} = \tfrac{1}{144}$ on $[8, 8.12]$, so the error is at most $\tfrac12 \cdot \tfrac{1}{144} \cdot 0.12^2 = 0.00005$.`, 'The second derivative measures bending, and bending is what the line misses.')
      ]),
      example('Slope of an inverse you cannot write down', S`Let $f(x) = x^3 + x$. Find $(f^{-1})'(10)$.`, [
        step('Check invertibility', S`$f'(x) = 3x^2 + 1 \gt 0$, so $f$ is strictly increasing.`, 'A strictly increasing continuous function has an inverse on its range.'),
        step('Find the matching input', S`$f(2) = 10$, so $f^{-1}(10) = 2$.`, 'The formula needs the point on the original graph, not the number 10 itself.'),
        step('Take the reciprocal slope', S`$(f^{-1})'(10) = 1/f'(2) = 1/13$.`, 'Reflection across $y = x$ swaps rise and run.')
      ]),
      example('Newton step for a cubic', S`Do two Newton steps for $x^3 - x - 1 = 0$ from $x_0 = 1.5$.`, [
        step('Write the update', S`$x_{n+1} = x_n - \dfrac{x_n^3 - x_n - 1}{3x_n^2 - 1}$.`, 'The update is the zero of the tangent line at the current guess.'),
        step('First step', S`$x_1 = 1.5 - 0.875/5.75 \approx 1.34783$.`, 'The tangent at 1.5 crosses the axis closer to the root.'),
        step('Second step', S`$x_2 = 1.34783 - 0.10068/4.44991 \approx 1.32520$.`, 'The root is 1.32472, so the error fell from 0.023 to 0.0005.')
      ])
    ],
    abstraction: html(S`<p>Differentiability means $f(a + h) = f(a) + f'(a)h + o(h)$: a linear part plus a part that is small compared with $h$. That sentence survives in many dimensions, where the number $f'(a)$ becomes a matrix.</p>`),
    stuckGuide: stuck('Linear approximation strategy', ['Name the function and a nearby point where you know it exactly.', S`Compute $f(a)$ and $f'(a)$, then write $L(x)$ before plugging in.`, S`For error, bound $|f''|$ on the whole interval, not only at $a$.`, S`For an inverse slope, first solve $f(a) = b$.`, 'For Newton, check the sign and size of each new value of $f$.']),
    selfStudyGuide: study('Working with tangent lines', 'Practice the estimate and the guarantee together.',
      S`Estimate a value, state whether the estimate is high or low, and bound the error.`,
      S`Pick $a$, compute $f(a)$ and $f'(a)$, evaluate $L$, then use the sign and size of $f''$.`,
      S`If $f'' = 0$ everywhere, $f$ is a line and the error is exactly zero. If $f''$ is huge near $a$, a very small step is all you can trust.`,
      S`A corner has no tangent line. A vertical tangent has no finite slope. Newton stalls when $f'(x_n) = 0$.`),
    universityWalkthrough: walk('From estimate to algorithm', 'One idea produces error analysis and root finding.', [
      ['Core Argument', S`The mean value theorem controls $f - L$. Set $g(t) = f(t) - L(t) - K(t-a)^2$ with $K$ chosen so that $g(x) = 0$. Then $g(a) = g(x) = 0$, so $g'$ vanishes at some point between. Since $g'(a) = 0$ too, $g''(c) = 0$ for some $c$, which says $K = f''(c)/2$.`],
      ['Worked Transfer Chain', S`A pendulum model uses $\sin\theta \approx \theta$. This is $L$ at $0$. Because $|\sin''| \le 1$, the error is at most $\theta^2/2$. Symmetry gives a sharper bound, $|\theta|^3/6$, which at $\theta = 0.1$ rad is under $0.0002$.`],
      ['Check and Extend', S`Subtract the root $r$ from the Newton update and use the error formula. You get $e_{n+1} = \frac{f''(c)}{2f'(x_n)} e_n^2$, the reason the number of correct digits roughly doubles.`]
    ]),
    cliffhanger: next('A tangent line tells you which way the curve is heading. How do you use that to find the highest point of a profit curve or the cheapest can?', 'calculus-1', 'derivative-applications', 'Continue to Applications'),
    fadedExamples: [
      faded('easy', S`Estimate $\ln(1.04)$ with a linearization at $a = 1$.`, [
        given(S`Take $f(x) = \ln x$. Then $f(1) = 0$ and $f'(x) = 1/x$.`),
        blank(S`Enter $f'(1)$.`, 1, S`$f'(1) = 1$.`, 'Substitute 1 into $1/x$.'),
        blank(S`Enter $L(1.04)$.`, 0.04, S`$L(x) = x - 1$, so $L(1.04) = 0.04$. The true value is $0.03922$.`, 'Multiply the slope by the step 0.04 and add $f(1)$.')
      ], 'You replaced a logarithm with a subtraction near 1.'),
      faded('medium', S`Let $f(x) = x^5 + 2x$. Find $(f^{-1})'(3)$.`, [
        given(S`$f'(x) = 5x^4 + 2 \gt 0$, so $f$ has an inverse.`),
        blank(S`Which input $a$ gives $f(a) = 3$?`, 1, S`$1 + 2 = 3$.`, 'Try small integers.'),
        blank(S`Enter $f'(a)$.`, 7, S`$5 + 2 = 7$.`, 'Substitute your value of $a$ into $5x^4 + 2$.'),
        blank(S`Enter $(f^{-1})'(3)$ as a fraction.`, '1/7', S`The inverse slope is the reciprocal, $1/7$.`, 'Take the reciprocal.')
      ], 'You found the slope of an inverse without finding the inverse.')
    ],
    stepBuilder: [builder('medium', S`Derive the derivative of $\arctan y$.`, [
      S`Set $x = \arctan y$, so $\tan x = y$ with $-\pi/2 \lt x \lt \pi/2$.`,
      S`The tangent is strictly increasing on that interval and $\sec^2 x \ne 0$.`,
      S`So $\dfrac{dx}{dy} = \dfrac{1}{\sec^2 x}$.`,
      S`Use $\sec^2 x = 1 + \tan^2 x = 1 + y^2$.`,
      S`Conclude $(\arctan y)' = \dfrac{1}{1 + y^2}$.`
    ], 'Differentiate the forward function, take the reciprocal, then rewrite in the inverse variable.')],
    matching: [match('Match each task to its formula:', [
      [S`Estimate $f(x)$ near $a$`, S`$f(a) + f'(a)(x-a)$`],
      ['Estimate the change in output', S`$dy = f'(x)\,dx$`],
      ['Slope of the inverse', S`$1/f'(a)$`],
      [S`Improve a root guess`, S`$x_n - f(x_n)/f'(x_n)$`]
    ])],
    freeResponse: [
      num('easy', S`Use the linearization of $\sqrt{x}$ at $a = 49$ to estimate $\sqrt{50}$. Give 4 decimal places.`, 7.0714, 0.00005, () => 7 + 1 / 14, S`The slope at $49$ is $1/(2 \cdot 7)$.`, S`$L(50) = 7 + \tfrac{1}{14} \approx 7.0714$.`),
      num('easy', S`For $y = x^3$ at $x = 4$ with $dx = 0.05$, enter the differential $dy$.`, 2.4, 0.001, () => 3 * 4 ** 2 * 0.05, S`$dy = 3x^2\,dx$.`, S`$dy = 48 \cdot 0.05 = 2.4$.`),
      num('easy', S`A function has $f(3) = 8$ and $f'(3) = -2$. Estimate $f(3.1)$.`, 7.8, 0.001, () => 8 + (-2) * 0.1, S`Start at $8$ and move along the slope for $0.1$.`, S`$8 - 2(0.1) = 7.8$.`),
      num('medium', S`A sphere has radius $5$ cm with a measuring uncertainty of $0.02$ cm. Use a differential to estimate the uncertainty in volume, in cm³, to 2 decimal places.`, 6.28, 0.005, () => 4 * Math.PI * 25 * 0.02, S`$V = \tfrac43 \pi r^3$, so $dV = 4\pi r^2\,dr$.`, S`$dV = 4\pi (25)(0.02) = 2\pi \approx 6.28$ cm³. It equals surface area times thickness.`),
      num('medium', S`A table gives $g(2) = 5$ and $g'(2) = 4$, where $g$ is increasing and differentiable. Find $(g^{-1})'(5)$.`, 0.25, 0.0001, () => 1 / 4, S`Which point of $g$ has output $5$?`, S`$g^{-1}(5) = 2$, so the slope is $1/g'(2) = 0.25$.`),
      num('medium', S`Run one Newton step for $x^2 - 10 = 0$ from $x_0 = 3$. Give 4 decimal places.`, 3.1667, 0.00005, () => 3 - (9 - 10) / 6, S`$f(3) = -1$ and $f'(3) = 6$.`, S`$x_1 = 3 + 1/6 \approx 3.1667$.`),
      num('medium', S`Find the largest value of the bound $\tfrac{M}{2}(x-a)^2$ for the error in $e^x \approx 1 + x$ on $[0, 0.2]$, using $M = e^{0.2}$. Give 4 decimal places.`, 0.0244, 0.00005, () => Math.exp(0.2) * 0.04 / 2, S`$f'' = e^x$ is largest at the right end.`, S`$\tfrac12 e^{0.2}(0.2)^2 \approx 0.0244$. The actual error is $0.0214$, inside the bound.`),
      num('medium', S`Find the slope of $\arcsin y$ at $y = 0.6$.`, 1.25, 0.001, () => 1 / Math.sqrt(1 - 0.36), S`Use $1/\sqrt{1-y^2}$.`, S`$1/\sqrt{0.64} = 1.25$.`),
      num('hard', S`A student estimates $\sin(31^\circ)$ as $\sin 30^\circ + (\cos 30^\circ)(1) \approx 1.366$. A sine cannot exceed $1$. Enter the corrected linear estimate to 4 decimal places.`, 0.5151, 0.00005, () => 0.5 + Math.cos(Math.PI / 6) * Math.PI / 180, 'The derivative formula for sine assumes radians.', S`The step must be $\pi/180$ radians: $0.5 + \tfrac{\sqrt3}{2}\cdot\tfrac{\pi}{180} \approx 0.5151$.`),
      num('hard', S`A clock pendulum has period $T = 2\pi\sqrt{\ell/g}$. Its length grows by $0.4\%$. By about what percent does $T$ grow?`, 0.2, 0.001, () => 0.5 * 0.4, S`Compute $dT/T$.`, S`Since $T$ is proportional to $\ell^{1/2}$, $dT/T = \tfrac12\, d\ell/\ell = 0.2\%$.`),
      num('hard', S`Money in an account doubles when $(1.06)^n = 2$. Solve $f(n) = n\ln 1.06 - \ln 2 = 0$ with one Newton step from $n_0 = 10$. Give 3 decimal places.`, 11.896, 0.0005, () => 10 - (10 * Math.log(1.06) - Math.log(2)) / Math.log(1.06), S`What does Newton do when $f$ is already a line?`, S`$f$ is linear, so one step lands on the exact root $\ln 2/\ln 1.06 \approx 11.896$.`),
      num('hard', S`For $f(x) = x^3 - 2x + 2$, start Newton's method at $x_0 = 0$. Enter $x_2$.`, 0, 0.0001, () => { const n = x => x - (x ** 3 - 2 * x + 2) / (3 * x * x - 2); return n(n(0)); }, S`Compute $x_1$ first, then apply the same rule again.`, S`$x_1 = 1$ and $x_2 = 0$. The guesses cycle forever, although the function has a real root near $-1.77$.`)
    ],
    exercises: [
      mc('easy', S`Which is the linearization of $f(x) = e^{2x}$ at $0$?`, [S`$1 + x$`, S`$1 + 2x$`, S`$2x$`, S`$e^{2x} + 2e^{2x}x$`], 1, S`Compute $f(0)$ and $f'(0)$.`, S`$f(0) = 1$ and $f'(0) = 2$.`, ['This drops the chain-rule factor 2.', S`This drops the value $f(0) = 1$.`, S`The slope and value must be taken at $0$, giving constants.`]),
      mc('easy', S`A function is concave up near $a$. Near $a$, its tangent line estimate is usually`, ['too high', 'too low', 'exact', 'too high on one side and too low on the other'], 1, 'Picture a bowl and a line touching it.', S`With $f'' \gt 0$ the error $f - L = \tfrac12 f''(c)(x-a)^2$ is positive, so $L$ lies below.`, ['That is the concave down case.', 'Exactness needs a straight graph.', 'Switching sides happens at an inflection point.']),
      mc('medium', S`You halve the distance $x - a$. The error bound $\tfrac{M}{2}(x-a)^2$ becomes`, ['half as large', 'twice as large', 'one quarter as large', 'one eighth as large'], 2, 'The distance is squared.', S`$(h/2)^2 = h^2/4$.`, ['That would be an error proportional to the distance.', 'The error shrinks when you move closer.', 'One eighth belongs to a cubic error.']),
      mc('medium', S`Does the inverse-derivative formula apply to $f(x) = x^3$ at $b = 0$?`, [S`Yes, the slope is $0$`, S`Yes, the slope is $1$`, S`No, because $f$ has no inverse`, S`No, because $f'(0) = 0$; the inverse has a vertical tangent`], 3, S`Check every hypothesis, including $f'(a) \ne 0$.`, S`$x^3$ is invertible, yet $f'(0) = 0$. The inverse $\sqrt[3]{y}$ is not differentiable at $0$.`, ['Reciprocating a zero slope does not give zero.', S`The slope of $f$ at $0$ is $0$, not $1$.`, S`$x^3$ is strictly increasing, so it has an inverse.`]),
      mc('hard', S`Newton's method is applied to $f(x) = \sqrt[3]{x}$ from $x_0 = 0.1$. What happens?`, ['The guesses converge quadratically', 'The first step lands on the root', 'The guesses move away from the root and alternate in sign', 'The guesses converge slowly from one side'], 2, S`Simplify $x - f(x)/f'(x)$.`, S`$x_{n+1} = x_n - 3x_n = -2x_n$. Each step doubles the distance. The derivative is unbounded at the root, so the usual guarantee does not apply.`, ['Quadratic convergence needs a differentiable function at the root.', S`$\sqrt[3]{x}$ is not a line.`, S`The factor is $-2$, so the distance grows.`]),
      mc('hard', S`Error check: a student writes $(f^{-1})'(b) = 1/f'(b)$. For $f(x) = 2x^3$ and $b = 2$, what are the student value and the correct value?`, [S`$1/24$ and $1/6$`, S`$1/6$ and $1/24$`, S`$1/24$ and $24$`, S`$1/6$ and $6$`], 0, S`Solve $2a^3 = 2$.`, S`The student computes $1/f'(2) = 1/24$. The correct input is $a = 1$, giving $1/f'(1) = 1/6$.`, ['These two values are swapped.', 'The correct value is a reciprocal of a slope at the input, not the slope at 2.', S`The inverse slope at $b$ is $1/f'(a)$, not $f'(a)$.`])
    ],
    multiPart: [
      multi('hard', S`Estimate $\sqrt{101}$ and certify the answer. Use $f(x) = \sqrt{x}$ at $a = 100$.`, [
        part(S`Enter $L(101)$.`, 10.05, 0.0001, () => 10 + 1 / 20, S`$10 + 1/20 = 10.05$.`),
        part(S`Enter the bound $\tfrac{M}{2}(x-a)^2$ with $M = |f''(100)|$, in decimal form.`, 0.000125, 0.000001, () => 0.25 * 100 ** -1.5 / 2, S`$M = \tfrac14 \cdot 100^{-3/2} = 0.00025$, so the bound is $0.000125$. $|f''|$ is largest at $100$.`),
        part(S`Because $f'' \lt 0$, the true value is below $L$. Enter the lower end of the guaranteed interval, to 6 decimal places.`, 10.049875, 0.0000005, () => 10.05 - 0.000125, S`$10.05 - 0.000125 = 10.049875$.`),
        part(S`Check by an independent route: enter $10.049875^2$ to 3 decimal places.`, 101, 0.001, () => 10.049875 ** 2, S`The square is $100.99999$, just under $101$, as a lower bound should be.`)
      ], 'One line and one second derivative pinned the root inside an interval of width 0.000125.'),
      multi('hard', S`Find where $\cos x = x$. Set $f(x) = \cos x - x$ and work in radians.`, [
        part(S`Enter $f'(x)$ at $x = 1$, to 4 decimal places.`, -1.8415, 0.00005, () => -Math.sin(1) - 1, S`$f'(x) = -\sin x - 1$.`),
        part(S`Take $x_0 = 1$. Enter $x_1$ to 4 decimal places.`, 0.7504, 0.00005, () => 1 - (Math.cos(1) - 1) / (-Math.sin(1) - 1), S`$x_1 = 1 - (-0.4597)/(-1.8415) \approx 0.7504$.`),
        part(S`Enter $x_2$ to 4 decimal places.`, 0.7391, 0.00005, () => { const n = x => x - (Math.cos(x) - x) / (-Math.sin(x) - 1); return n(n(1)); }, S`$x_2 \approx 0.7391$.`),
        part(S`Check: enter $\cos(0.7391)$ to 3 decimal places.`, 0.739, 0.0005, () => Math.cos(0.7391), S`The output matches the input to 3 places.`)
      ], 'Two tangent lines solved an equation that algebra cannot solve exactly.')
    ],
    strategySelect: [
      pick('medium', S`You must estimate $(1.002)^{50}$ by hand. Which setup is most direct?`, [S`Linearize $f(x) = x^{50}$ at $x = 0$`, S`Apply Newton's method to $x^{50} = 0$`, S`Linearize $f(x) = (1+x)^{50}$ at $x = 0$`, S`Use the inverse derivative of $\ln$`], 2, S`$L(x) = 1 + 50x$ gives $1.1$. The true value is $1.105$, so the bending term matters a little.`, [S`The point $0$ is far from $1.002$ and gives the estimate $0$.`, 'There is no equation to solve here.', 'No inverse slope is requested.']),
      pick('hard', S`You need a root of $f(x) = x^3 - 3x + 1$ and your first guess is $x_0 = 1$. What should you do first?`, [S`Apply the Newton formula at $1$ anyway`, S`Notice $f'(1) = 0$ and choose a different start using a sign change`, S`Conclude that $f$ has no root`, S`Linearize at $1$ and solve $L(x) = 0$`], 1, S`The tangent at $1$ is horizontal. Since $f(0) = 1$ and $f(1) = -1$, start between them, for example at $0.5$.`, [S`The formula divides by $f'(1) = 0$.`, S`The sign change on $[0, 1]$ guarantees a root.`, S`$L(x) = -1$ is constant and never zero.`])
    ],
    flashCards: [
      card('define', 'What is the linearization of $f$ at $a$?', S`$L(x) = f(a) + f'(a)(x-a)$, for $f$ differentiable at $a$.`),
      card('how', 'How do you know whether a tangent estimate is high or low?', S`Check $f''$ on the interval. Positive means the estimate is low; negative means it is high.`),
      card('how', 'What is the slope of $f^{-1}$ at $b$?', S`$1/f'(a)$ where $f(a) = b$, provided $f'(a) \ne 0$ and $f$ is strictly monotonic and continuous nearby.`),
      card('why', 'Why does Newton\'s method use the tangent line?', S`The tangent is the best linear stand-in near $x_n$, and a linear equation is solved in one line.`),
      card('why', 'When can Newton\'s method fail?', S`A zero derivative, a start far from the root, a cycle, or a root where $f$ is not differentiable.`)
    ],
    verificationHabits: [
      habit('Sign', S`Use the concavity to predict whether the estimate is too high or too low, then compare.`),
      habit('Order of magnitude', S`The correction $f'(a)(x-a)$ should be small beside the scale of the problem. If it is not, the base point is too far.`),
      habit('Dimensions', S`$dV = 4\pi r^2\,dr$ has units of area times length, which is volume.`),
      habit('Special value', S`At $x = a$ the linearization must return $f(a)$ exactly.`)
    ],
    counterexamples: [
      counter('Every continuous function has a good linear approximation at every point.', S`$f(x) = |x|$ at $0$: a line $mx$ leaves the quotient error $1 - m$ on the right and $-1 - m$ on the left. No $m$ makes both zero.`, 'Differentiability is required, and continuity alone does not give it.'),
      counter('Newton\'s method always converges when a root exists.', S`$x^3 - 2x + 2$ has a real root near $-1.77$, yet the start $x_0 = 0$ gives $1, 0, 1, 0, \ldots$`, 'Convergence needs a start close enough to the root.')
    ]
  }, { after: 'derivatives' });

  add('calculus-1', {
    id: 'related-rates',
    title: 'Related Rates',
    description: 'Link quantities with an equation, differentiate in time, and solve for the unknown rate.',
    intuitionLab: false,
    foundationRefs: [ref('calculus-1', 'derivatives', 'The chain rule is the whole engine of related rates.'), ref('calculus-1', 'derivative-applications', 'Practice reading a derivative as a rate of change.')],
    prereqRecap: [recap('Chain rule', 'If $y = f(u)$ and $u = g(t)$, then $dy/dt = f\'(u)\\,du/dt$.'), recap('Rate of change', 'A derivative with respect to time, with units of quantity per time.'), recap('Similar triangles', 'Triangles with equal angles have proportional sides.')],
    hook: hook('Puzzle: the ladder that speeds up', S`A 5 m ladder leans on a wall. You pull its foot away at a steady $0.5$ m/s. Does the top slide down at a steady speed too? It does not. Near the floor the top moves far faster than your hand. The geometry that ties the two motions together also tells you exactly how much faster.`),
    whyExists: why('Real quantities change together. When one equation links them, it also links their rates.', 'Why differentiate the equation itself?', 'You often know how fast one thing changes and want another. Solving for each quantity as a function of time can be hard or impossible. Differentiating the relation skips that step.'),
    concept: html(S`
<h4>One equation, two clocks</h4>
<p>Suppose $x$ and $y$ both depend on time and satisfy an equation at every instant. Two sides that are equal at every time have equal derivatives. That is the only reason we may differentiate both sides. An equation that holds at a single instant gives no such right.</p>
<h4>The routine</h4>
<p><strong>1. Draw and name.</strong> Give a letter to every quantity that changes. Keep numbers only for quantities that stay fixed.</p>
<p><strong>2. Write what you know and want</strong> as derivatives, with signs. A length that shrinks has a negative rate.</p>
<p><strong>3. Relate</strong> the variables with geometry or a physical law that holds throughout the motion.</p>
<p><strong>4. Differentiate</strong> both sides with respect to $t$. Every changing letter earns a chain-rule factor.</p>
<p><strong>5. Substitute</strong> the values of the instant, then solve.</p>
<h4>The ladder</h4>
<p>Let $x$ be the distance from the wall to the foot and $y$ the height of the top. The fixed length gives $x^2 + y^2 = 25$. Differentiating, $2x\,x' + 2y\,y' = 0$, so</p>
<p>$$y' = -\frac{x}{y}\,x'.$$</p>
<p>When $x = 3$ we have $y = 4$, and with $x' = 0.5$ the top moves at $y' = -0.375$ m/s. The minus sign says it moves down. When $x = 4.8$, $y = 1.4$ and $y' \approx -1.71$ m/s. The factor $x/y$ grows without bound as $y \to 0$. A real ladder leaves the wall before then, so the model stops being true.</p>
<h4>Why substitute last</h4>
<p>If you put $x = 3$ into $x^2 + y^2 = 25$ before differentiating, you turn a changing quantity into a constant. Its derivative becomes $0$ and the rate you know disappears.</p>
<h4>Cones and shadows</h4>
<p>Water fills a cone, point down, of height $6$ m and top radius $3$ m. The volume of water $V = \tfrac13 \pi r^2 h$ has two changing letters. Similar triangles give $r = h/2$, so $V = \pi h^3/12$ and $V' = \tfrac{\pi}{4} h^2 h'$. The factor $\tfrac{\pi}{4}h^2 = \pi r^2$ is the area of the water surface. That is a useful check: volume rate equals surface area times the speed of the surface. If water enters at $2$ m³/min when $h = 4$, then $h' = 2/(4\pi) \approx 0.159$ m/min.</p>
<h4>Angles</h4>
<p>Derivatives of trigonometric functions assume radians. If $\tan\theta = y/100$, then $\sec^2\theta\,\theta' = y'/100$, and $\theta'$ comes out in radians per unit time.</p>
<h4>Check before you finish</h4>
<p>Read your answer back as a sentence: "When the depth is 4 m, the water rises at about 0.16 m per minute." The sentence needs an instant, a direction, and units. If the sign disagrees with the story, look for a rate entered with the wrong sign. If the units disagree, a chain-rule factor is probably missing. Also ask what happens later. A tank that widens upward must fill more slowly as time passes, and your formula should show it.</p>`),
    definition: S`A related-rates problem asks for one time derivative given others, using an equation that links the quantities for all times in an interval.`,
    formalDefinitions: [
      term('Differentiating a relation', S`$\frac{d}{dt}F(x(t), y(t)) = 0$`, S`If $F(x(t), y(t)) = 0$ for every $t$ in an open interval and the left side is differentiable in $t$, its derivative is $0$ on that interval. An equation that holds at one instant gives no such conclusion.`),
      term('Chain rule in time', S`$\frac{d}{dt}f(x(t)) = f'(x(t))\,x'(t)$`, S`Requires $x$ differentiable at $t$ and $f$ differentiable at $x(t)$.`),
      term('Signed rate', S`$x' \lt 0$`, S`A negative rate means the named quantity is decreasing. The sign depends on how you defined the variable.`),
      term('Instantaneous substitution', S`$t = t_0$`, S`Values that hold only at one instant may be substituted only after differentiating. Constants of the motion may be substituted at any time.`)
    ],
    examples: [
      example('A spreading circle', S`A circular ripple has radius growing at $3$ cm/s. How fast does its area grow when $r = 10$ cm?`, [
        step('Relate', S`$A = \pi r^2$ holds at every instant.`, 'The ripple stays circular.'),
        step('Differentiate', S`$A' = 2\pi r\,r'$.`, 'Both $A$ and $r$ depend on time.'),
        step('Substitute', S`$A' = 2\pi(10)(3) = 60\pi \approx 188.5$ cm²/s.`, 'This is circumference times outward speed.')
      ]),
      example('A walking shadow', S`A lamp is $6$ m high. A person $1.8$ m tall walks away from its base at $1.4$ m/s. How fast does the shadow lengthen?`, [
        step('Name', S`Let $x$ be the distance from the lamp and $s$ the shadow length.`, 'Both change with time.'),
        step('Relate', S`Similar triangles: $\dfrac{6}{x+s} = \dfrac{1.8}{s}$, so $4.2s = 1.8x$.`, 'The light ray forms both triangles.'),
        step('Differentiate', S`$s' = \tfrac{1.8}{4.2}x' = \tfrac37(1.4) = 0.6$ m/s.`, 'The relation is linear, so the rate is the same at every distance.')
      ]),
      example('A rising balloon watched from the side', S`A balloon rises at $5$ m/s, watched from $100$ m away on level ground. How fast is the viewing angle changing when the height is $100$ m?`, [
        step('Relate', S`$\tan\theta = h/100$.`, 'The ground distance stays fixed, so it appears as a number.'),
        step('Differentiate', S`$\sec^2\theta\,\theta' = h'/100$.`, 'The angle and height both change.'),
        step('Substitute', S`At $h = 100$, $\sec^2\theta = 2$, so $\theta' = 5/200 = 0.025$ rad/s.`, 'The answer is in radians per second.')
      ])
    ],
    abstraction: html(S`<p>A relation $F(x, y) = 0$ is a curve, and the motion is a point traveling on it. The differentiated equation says the velocity $(x', y')$ is tangent to the curve. Later, multivariable calculus writes this as a dot product with the gradient.</p>`),
    stuckGuide: stuck('Related rates strategy', ['List changing quantities as letters and fixed ones as numbers.', 'Write the given rate and the wanted rate with units and signs.', 'Find one equation true at all times; use similar triangles to remove extra variables.', 'Differentiate before substituting the instant.', 'Check the sign and the units of the answer.']),
    selfStudyGuide: study('Rates that travel together', 'Set up slowly; the calculus is short.',
      'Turn a description of motion into one equation and differentiate it.',
      'Draw, name, relate, differentiate, substitute, interpret.',
      S`In the ladder, $x \to 0$ makes $y' \to 0$, while $y \to 0$ makes $|y'|$ unbounded. Extreme positions test your formula.`,
      'If the equation holds only at one instant, or a quantity jumps or is not differentiable (a bounce, a collision), differentiating it is not allowed.'),
    universityWalkthrough: walk('Implicit differentiation in motion', 'The same step appears in mechanics and economics.', [
      ['Core Argument', S`If $F(x(t), y(t))$ is constant, its derivative vanishes. For $x^2 + y^2 = L^2$ this gives $x x' + y y' = 0$. Plot the foot distance and the top height as one point $(x, y)$. It moves on a circle of radius $L$, and its velocity $(x', y')$ is perpendicular to its position.`],
      ['Worked Transfer Chain', S`A gas at fixed temperature obeys $PV = C$. Then $P'V + PV' = 0$, so $P'/P = -V'/V$. Shrinking volume by $2\%$ per second raises pressure by about $2\%$ per second.`],
      ['Check and Extend', S`Differentiate $x^2 + y^2 = 25$ twice: $x'^2 + x x'' + y'^2 + y y'' = 0$. This links accelerations, the input to Newton's laws.`]
    ]),
    cliffhanger: next('You can now move between a quantity and its rate. What if you only know the rate, and want to recover how much has piled up?', 'calculus-2', 'integration-fundamentals', 'Continue to Integration'),
    fadedExamples: [
      faded('easy', S`A square's side grows at $2$ cm/s. How fast does its area grow when the side is $7$ cm?`, [
        given(S`$A = s^2$, so $A' = 2s\,s'$.`),
        blank(S`Enter $s'$ in cm/s.`, 2, S`The side grows at $2$ cm/s.`, 'Read the given rate.'),
        blank(S`Enter $A'$ in cm²/s.`, 28, S`$A' = 2(7)(2) = 28$.`, 'Substitute $s = 7$ and the rate.')
      ], 'You linked an area rate to a length rate.'),
      faded('medium', S`A $13$ m ladder slides with its foot moving away at $1$ m/s. Find the rate of the top when the foot is $5$ m out.`, [
        given(S`$x^2 + y^2 = 169$, so $x x' + y y' = 0$.`),
        blank(S`Enter the height $y$ at that instant.`, 12, S`$\sqrt{169 - 25} = 12$.`, 'Use the Pythagorean relation.'),
        blank(S`Enter $y'$ as a fraction (negative means downward).`, '-5/12', S`$y' = -x x'/y = -5/12$ m/s.`, 'Solve $5(1) + 12y\' = 0$.')
      ], 'You found a downward rate with the correct sign.')
    ],
    stepBuilder: [builder('medium', S`Order the solution: a cone of water drains, and you want the rate at which the depth falls.`, [
      'Name the depth $h$, surface radius $r$, and volume $V$, all functions of time.',
      'Use similar triangles to write $r$ in terms of $h$.',
      'Write $V$ as a function of $h$ alone.',
      'Differentiate both sides with respect to $t$.',
      'Insert the depth at the instant and the drain rate $V\' \\lt 0$.',
      'Solve for $h\'$ and confirm that it is negative.'
    ], 'Reduce to one variable, differentiate, then substitute.')],
    matching: [match('Match each situation to its governing relation:', [
      ['Sliding ladder', S`$x^2 + y^2 = L^2$`],
      ['Person and lamp shadow', 'Similar triangles'],
      ['Inflating spherical balloon', S`$V = \tfrac43 \pi r^3$`],
      ['Camera tracking a rocket', S`$\tan\theta = h/d$`]
    ])],
    freeResponse: [
      num('easy', S`A sphere's radius grows at $0.5$ cm/s. Enter $dV/dt$ in cm³/s when $r = 4$ cm, to 1 decimal place.`, 100.5, 0.05, () => 4 * Math.PI * 16 * 0.5, S`$V' = 4\pi r^2 r'$.`, S`$4\pi(16)(0.5) = 32\pi \approx 100.5$.`),
      num('easy', S`Two quantities satisfy $y = 3x^2$. If $x = 2$ and $dx/dt = 5$, find $dy/dt$.`, 60, 0.001, () => 6 * 2 * 5, S`Apply the chain rule.`, S`$y' = 6x\,x' = 60$.`),
      num('easy', S`A cube's volume grows at $24$ cm³/s. How fast is the side growing, in cm/s, when the side is $2$ cm?`, 2, 0.001, () => 24 / (3 * 2 ** 2), S`$V' = 3s^2 s'$.`, S`$24 = 12 s'$, so $s' = 2$.`),
      num('medium', S`Car A drives east from a crossing at $60$ km/h and car B drives north at $80$ km/h. Both leave together. How fast is the distance between them growing, in km/h?`, 100, 0.001, () => Math.hypot(60, 80), S`Use $D^2 = x^2 + y^2$, or notice the shape never changes.`, S`$D = \sqrt{x^2+y^2} = 100t$, so $D' = 100$.`),
      num('medium', S`Water enters a cylindrical tank of radius $2$ m at $3$ m³/min. How fast does the level rise, in m/min, to 3 decimal places?`, 0.239, 0.0005, () => 3 / (Math.PI * 4), S`$V = \pi (2)^2 h$.`, S`$h' = 3/(4\pi) \approx 0.239$.`),
      num('medium', S`A conical funnel (point down) is $12$ cm high with top radius $4$ cm. The liquid level falls at $0.5$ cm/s when the depth is $6$ cm. How fast does liquid leave, as a positive rate in cm³/s, to 2 decimal places?`, 6.28, 0.005, () => { const V = h => Math.PI * (h / 3) ** 2 * h / 3; return 0.5 * (V(6.001) - V(5.999)) / 0.002; }, S`Similar triangles give $r = h/3$.`, S`$V = \pi h^3/27$, so $V' = \pi h^2 h'/9$. At $h = 6$ its size is $\pi(36)(0.5)/9 = 2\pi \approx 6.28$. Check: the surface area $4\pi$ times $0.5$ gives the same number.`),
      { difficulty: 'medium', question: 'A circular oil spill has an area of $400\\pi$ m² at noon, and the area grows at $80\\pi$ m²/h. How fast is the radius growing at noon, in m/h?', accept: [2], placeholder: 'Number', hint: '<p>First recover the radius from the area.</p>', explanation: '$A = \\pi r^2$, so $\\frac{dA}{dt} = 2\\pi r\\frac{dr}{dt}$. At noon $r = 20$, which gives $80\\pi = 40\\pi\\frac{dr}{dt}$. So $\\frac{dr}{dt} = \\frac{80}{40} = 2$.' },
      num('medium', S`A kite stays $30$ m high and drifts horizontally at $4$ m/s. The string is straight. How fast is string paying out when $50$ m is out? Answer in m/s.`, 3.2, 0.001, () => (Math.sqrt(2500 - 900) * 4) / 50, S`$L^2 = x^2 + 900$.`, S`$x = 40$, and $L L' = x x'$ gives $L' = 40(4)/50 = 3.2$.`),
      num('hard', S`A rocket rises vertically, watched from $3$ km away. When its height is $4$ km the distance to the observer grows at $800$ m/s. Find its speed in m/s.`, 1000, 0.001, () => (800 * 5) / 4, S`$z^2 = 9 + h^2$, with $z$ and $h$ in km.`, S`$z = 5$, and $z z' = h h'$ gives $h' = 5(800)/4 = 1000$.`),
      num('hard', S`A spherical raindrop gains volume at a rate equal to $0.2$ mm/s times its surface area. Enter $dr/dt$ in mm/s.`, 0.2, 0.001, () => (0.2 * 4 * Math.PI) / (4 * Math.PI), S`Write $V' = 4\pi r^2 r'$ and compare with the area $4\pi r^2$.`, S`The area cancels: $r' = 0.2$ for any size.`),
      num('hard', S`Gas at constant temperature obeys $PV = C$. When $V = 2$ L and $P = 150$ kPa, the volume shrinks at $0.1$ L/s. Enter $dP/dt$ in kPa/s.`, 7.5, 0.001, () => (-150 * -0.1) / 2, S`Differentiate the product.`, S`$P'(2) + 150(-0.1) = 0$, so $P' = 7.5$.`),
      num('hard', S`A lighthouse lamp $500$ m from a straight shore turns at $0.4$ rad/s. How fast does the spot move along the shore, in m/s, when it is $500$ m from the closest point?`, 400, 0.001, () => 500 * 2 * 0.4, S`$x = 500\tan\theta$.`, S`$x' = 500\sec^2\theta\,\theta'$. At $45^\circ$, $\sec^2\theta = 2$, so $x' = 400$.`)
    ],
    exercises: [
      mc('easy', S`$x$ and $y$ depend on $t$ with $xy = 12$. Which equation follows?`, [S`$x'y' = 0$`, S`$x'y + xy' = 0$`, S`$x' + y' = 0$`, S`$xy' = 0$`], 1, 'Use the product rule.', S`The derivative of the constant $12$ is $0$, and the product rule gives the left side.`, ['The derivative of a product is not the product of derivatives.', 'That comes from a constant sum.', 'This treats $x$ as a constant.']),
      mc('easy', S`A tank empties. With $V$ the water volume, the sign of $dV/dt$ is`, ['negative', 'positive', 'zero', 'the same as the sign of the tank radius'], 0, 'Is the named quantity growing or shrinking?', 'A shrinking quantity has a negative rate.', ['Positive would mean the tank fills.', 'Zero would mean the level stays still.', 'A radius is a length and does not set the sign of a flow.']),
      mc('medium', S`Error check: for the ladder $x^2 + y^2 = 25$, a student sets $x = 3$ first and writes $9 + y^2 = 25$, then differentiates to get $2y y' = 0$. What went wrong?`, [S`The derivative of $9$ should be $6$`, S`$y$ should be $3$`, 'The Pythagorean relation is wrong', S`$x$ was frozen before differentiating, so the term $2x x'$ was lost`], 3, 'Which quantities change in time?', S`$x = 3$ holds for one instant only.`, ['A constant has derivative 0.', S`When $x = 3$, $y = 4$.`, 'The relation holds for the whole motion.']),
      mc('medium', S`Air is pumped into a sphere at a constant volume rate. As the balloon grows, the radius grows`, ['at a constant rate', 'faster and faster', 'more and more slowly', 'first faster, then slower'], 2, S`Solve $V' = 4\pi r^2 r'$ for $r'$.`, S`$r' = V'/(4\pi r^2)$ falls as $r$ rises.`, ['Constant radius growth needs a flow proportional to area.', S`$r^2$ sits in the denominator.`, 'The formula decreases for every positive radius.']),
      mc('hard', S`Does the equation $y' = -\frac{x}{y}x'$ for the sliding ladder describe the instant the ladder hits the floor?`, [S`Yes: the speed is $0$`, S`No: $y = 0$ makes the formula undefined, and the real ladder stops fitting the model before then`, S`Yes: the speed is $x'$`, S`Yes: the speed is infinite, as measured in experiments`], 1, S`What is $y$ at the floor?`, S`The formula requires $y \ne 0$. The assumption that the top stays on the wall breaks first.`, ['The quotient grows as y shrinks.', S`The formula does not reduce to $x'$ there.`, 'No physical ladder reaches infinite speed; the model fails.']),
      mc('hard', S`A square's diagonal grows at a constant rate $k$. Its area grows at rate`, [S`$2sk$`, S`$k^2$`, S`$2dk$`, S`$dk$, where $d$ is the diagonal`], 3, S`Write the area as $d^2/2$.`, S`$A = d^2/2$, so $A' = d\,d' = dk$.`, ['That uses the side rate as if it were the diagonal rate.', S`Area rate depends on the current size, not only on $k$.`, S`That differentiates $d^2$ and forgets the factor $1/2$.`])
    ],
    multiPart: [
      multi('hard', S`A trough is $4$ m long. Its cross-section is an isosceles triangle, point down, with height $1$ m and top width $1$ m. Water enters at $0.2$ m³/min.`, [
        part(S`At depth $h$ the water width is $h$. Enter the volume in m³ when $h = 0.5$.`, 0.5, 0.001, () => 0.5 * 0.5 * 0.5 * 4, S`$V = \tfrac12 h \cdot h \cdot 4 = 2h^2$.`),
        part(S`Enter $dh/dt$ in m/min at $h = 0.5$.`, 0.1, 0.001, () => 0.2 / (4 * 0.5), S`$V' = 4h h'$, so $h' = 0.2/2 = 0.1$.`),
        part(S`Enter $dh/dt$ when the trough is full to the top.`, 0.05, 0.001, () => 0.2 / (4 * 1), S`At $h = 1$, $h' = 0.05$.`),
        part(S`Check: enter the water surface area at $h = 0.5$ times your first rate, in m³/min.`, 0.2, 0.001, () => (4 * 0.5) * 0.1, S`Surface area times surface speed returns the inflow $0.2$.`)
      ], 'The level rises more slowly as the water surface widens.'),
      multi('hard', S`A ship A is $30$ km north of a buoy sailing south at $15$ km/h. A ship B is at the buoy sailing east at $20$ km/h. Let $t$ be hours from now.`, [
        part(S`Enter the distance between the ships now, in km.`, 30, 0.001, () => Math.hypot(0, 30), 'B is at the buoy and A is 30 km north.'),
        part(S`Enter the rate of change of the distance now, in km/h.`, -15, 0.001, () => (0 * 20 + 30 * -15) / 30, S`$D D' = x x' + y y' = 0 + 30(-15)$.`),
        part(S`Enter the rate after $t = 1$ hour, in km/h.`, 7, 0.001, () => (20 * 20 + 15 * -15) / 25, S`$x = 20$, $y = 15$, $D = 25$, so $D' = (400 - 225)/25 = 7$.`),
        part(S`Check the turning point: at what $t$ in hours is $D' = 0$?`, 0.72, 0.001, () => (30 * 15) / (20 ** 2 + 15 ** 2), S`$400t = 15(30 - 15t)$ gives $t = 450/625 = 0.72$.`)
      ], 'The sign change from negative to positive marks the closest approach.')
    ],
    strategySelect: [
      pick('medium', S`Water fills a cone. You know $V'$ and want $h'$. Which move comes before differentiating?`, ['Substitute the current depth into the volume formula', 'Use similar triangles to eliminate the radius', 'Solve for time as a function of volume', S`Treat $r$ as constant`], 1, S`With $r$ written through $h$, one rate appears.`, ['That freezes a changing quantity.', 'Time never needs to be solved for.', 'The surface radius grows as the cone fills.']),
      pick('hard', S`Two cars drive on perpendicular roads and pass the crossing at different times. You want the rate at which their distance changes at one instant. Which plan works?`, ['Add the two speeds', 'Subtract the two speeds', 'Use the distance at that instant and differentiate that number', 'Write both positions relative to the crossing, relate the distance by Pythagoras, then differentiate'], 3, 'The rate depends on where each car is, so the geometry must enter.', ['Speeds add only when the cars move in opposite directions along one line.', 'Speeds subtract only for motion along one line in the same direction.', 'The derivative of a fixed number is zero.'])
    ],
    flashCards: [
      card('define', 'What makes it legal to differentiate an equation with respect to time?', 'It holds for every time in an interval, so both sides are the same function of time.'),
      card('how', 'What are the steps of a related-rates problem?', 'Draw and name, list rates, relate, differentiate, substitute, interpret.'),
      card('why', 'Why substitute the instant only after differentiating?', 'Substituting first turns variables into constants and deletes their rates.'),
      card('how', 'How do you handle a cone with two changing lengths?', 'Use similar triangles to express one length through the other.'),
      card('why', 'Why must angle rates be in radians?', S`The formulas $(\sin\theta)' = \cos\theta$ and $(\tan\theta)' = \sec^2\theta$ assume radians.`)
    ],
    verificationHabits: [
      habit('Dimensions', 'The answer must be the wanted quantity per unit time.'),
      habit('Sign', 'Ask whether the quantity should grow or shrink at that instant.'),
      habit('Limiting case', 'Test the formula in an extreme position, such as a nearly upright or nearly flat ladder.'),
      habit('Special value', 'For filling problems, volume rate should equal surface area times surface speed.')
    ],
    counterexamples: [
      counter('A steady rate for one quantity gives a steady rate for any linked quantity.', S`Ladder of length $5$ with $x' = 0.5$: $|y'| = 0.375$ at $x = 3$ and $0.667$ at $x = 4$.`, 'Rates are linked by factors that depend on the current position.'),
      counter('The distance between two objects changes at the sum of their speeds.', S`Ships moving at right angles at $15$ and $20$ km/h can have a distance rate of $7$ km/h, or $0$ at closest approach.`, 'Speeds add only for motion in opposite directions along one line.')
    ]
  });

  add('calculus1', {
    id: 'lhopital-indeterminate-forms',
    title: 'L\'Hôpital\'s Rule & Indeterminate Forms',
    description: 'Resolve limits that substitution cannot, check every hypothesis, and recognize when the rule fails.',
    intuitionLab: false,
    foundationRefs: [ref('calculus1', 'limits-continuity', 'Supplies limit laws and the meaning of an indeterminate form.'), ref('calculus1', 'derivatives-rules', 'Every application of the rule differentiates two functions.')],
    prereqRecap: [recap('Limit', 'The value a function approaches as the input approaches a target.'), recap('Indeterminate form', 'A limit shape such as $0/0$ that does not decide the answer by itself.'), recap('Derivative rules', 'Product, quotient, and chain rules.')],
    hook: hook('Puzzle: what is zero divided by zero?', S`Both $\sin 3x$ and $x$ vanish at $0$. So do $x^2$ and $x$, and also $x$ and $x^3$. The three ratios head to $3$, to $0$, and to infinity. The symbol $0/0$ cannot be a number. Something else decides the limit. What?`),
    whyExists: why('Near a shared zero, the race between numerator and denominator is decided by how fast each moves. Derivatives measure that speed.', 'Why not always use algebra?', 'Factoring works for polynomials. It does not help with exponentials, logarithms, or trigonometric mixtures, where nothing cancels.'),
    concept: html(S`
<h4>Why slopes decide</h4>
<p>Suppose $f(a) = g(a) = 0$, both are differentiable at $a$, and $g'(a) \ne 0$. Near $a$, $f(x) \approx f'(a)(x-a)$ and $g(x) \approx g'(a)(x-a)$. The common factor cancels, so the ratio approaches $f'(a)/g'(a)$. For $\sin 3x / x$ at $0$ this gives $3/1 = 3$.</p>
<h4>The rule, with its conditions</h4>
<p>L'Hôpital's rule covers more cases. Check these four points:</p>
<p><strong>1.</strong> $f$ and $g$ are differentiable on an open interval around $a$, except possibly at $a$.<br><strong>2.</strong> $g'(x) \ne 0$ there.<br><strong>3.</strong> Either $f, g \to 0$, or $|g| \to \infty$.<br><strong>4.</strong> $\lim f'(x)/g'(x)$ exists, or is $\pm\infty$.</p>
<p>Then $\lim f/g$ equals that same value. It also works for one-sided limits and for $x \to \pm\infty$. The proof uses a mean value theorem for two functions: a ratio of changes equals a ratio of derivatives at some point in between.</p>
<p>Differentiate top and bottom <em>separately</em>. This is not the quotient rule.</p>
<h4>Other forms need rewriting</h4>
<p>The rule applies only to quotients.</p>
<p><strong>$0 \cdot \infty$:</strong> write one factor as a reciprocal. $x \ln x = \dfrac{\ln x}{1/x}$. Derivatives give $\dfrac{1/x}{-1/x^2} = -x \to 0$.</p>
<p><strong>$\infty - \infty$:</strong> combine into one fraction. $\dfrac1x - \dfrac1{\sin x} = \dfrac{\sin x - x}{x \sin x}$, which tends to $0$.</p>
<p><strong>$1^\infty$, $0^0$, $\infty^0$:</strong> take the logarithm, find its limit $L$, then answer $e^L$. For $(1 + 2/x)^x$, the logarithm is $\dfrac{\ln(1+2/x)}{1/x} \to 2$, so the limit is $e^2$.</p>
<h4>Repeating, and when to stop</h4>
<p>If $f'/g'$ is again indeterminate and satisfies the conditions, apply the rule again. Stop as soon as the form is determinate. For $\lim_{x\to0} (x+1)/(x+2)$ the answer is $1/2$ by substitution. Using the rule would give the wrong value $1$.</p>
<h4>Two ways the rule lets you down</h4>
<p><strong>No conclusion.</strong> For $(x + \sin x)/x$ as $x \to \infty$, the derivative ratio $1 + \cos x$ has no limit. Condition 4 fails. The original limit is still $1$.</p>
<p><strong>Loops.</strong> For $\sqrt{x^2+1}/x$ as $x \to \infty$, one step gives $x/\sqrt{x^2+1}$, and a second step returns the start. Divide by $x$ instead: the limit is $1$.</p>
<h4>A faster check</h4>
<p>Series near $0$, such as $\sin x \approx x - x^3/6$ and $e^x \approx 1 + x + x^2/2$, often show the answer at a glance and confirm your work.</p>
<h4>A habit worth keeping</h4>
<p>Write the form beside the limit before every step, such as $0/0$. The label forces you to check the hypothesis again. It also tells you when to stop: the moment the label becomes an ordinary number, substitute and finish. A table of values near the point is a useful second witness. For $\sin 3x / x$, the inputs $0.1$ and $0.01$ give $2.955$ and $2.9996$, which agrees with the limit $3$.</p>`),
    definition: S`L'Hôpital's rule replaces the limit of an indeterminate quotient $f/g$ of type $0/0$ or $\infty/\infty$ with the limit of $f'/g'$, when that second limit exists and the hypotheses hold.`,
    formalDefinitions: [
      term('L\'Hôpital, type 0/0', S`$\lim \frac{f}{g} = \lim \frac{f'}{g'}$`, S`$f, g$ differentiable near $a$ (not necessarily at $a$), $g' \ne 0$ near $a$, $f, g \to 0$, and $\lim f'/g'$ exists or is $\pm\infty$.`),
      term('L\'Hôpital, infinite denominator', S`$|g(x)| \to \infty$`, S`Same differentiability, $g' \ne 0$ near $a$, $|g| \to \infty$, and $\lim f'/g'$ exists or is $\pm\infty$. Then $f/g$ has the same limit.`),
      term('Indeterminate forms', S`$0/0,\ \infty/\infty,\ 0\cdot\infty,\ \infty-\infty,\ 0^0,\ 1^\infty,\ \infty^0$`, 'Shapes whose limit depends on the particular functions. They name a problem, not a value.'),
      term('Exponential rewriting', S`$f^g = e^{g \ln f}$`, S`Requires $f(x) \gt 0$ near $a$. If $g \ln f \to L$, continuity of the exponential gives $f^g \to e^L$.`)
    ],
    examples: [
      example('Twice in a row', S`Find $\lim_{x\to0} \dfrac{e^x - 1 - x}{x^2}$.`, [
        step('Check the form', S`At $0$ the top and bottom are both $0$.`, 'The rule needs an indeterminate quotient.'),
        step('Differentiate each', S`$\dfrac{e^x - 1}{2x}$, still $0/0$.`, 'Each function is smooth and the new denominator is nonzero away from 0.'),
        step('Differentiate again', S`$\dfrac{e^x}{2} \to \dfrac12$.`, 'This limit exists, which justifies both earlier steps.')
      ]),
      example('A growth race', S`Find $\lim_{x\to\infty} \dfrac{\ln x}{\sqrt{x}}$.`, [
        step('Check the form', S`Both tend to infinity.`, 'The denominator is unbounded.'),
        step('Differentiate', S`$\dfrac{1/x}{1/(2\sqrt{x})} = \dfrac{2}{\sqrt{x}}$.`, 'Simplify before doing anything else.'),
        step('Conclude', S`$2/\sqrt{x} \to 0$.`, 'Logarithms grow more slowly than any positive power.')
      ]),
      example('A power of the form 1 to infinity', S`Find $\lim_{x\to0} (\cos x)^{1/x^2}$.`, [
        step('Take logarithms', S`$\ln y = \dfrac{\ln \cos x}{x^2}$, a $0/0$ form.`, 'The logarithm turns the exponent into a factor.'),
        step('Apply the rule', S`$\dfrac{-\tan x}{2x} \to -\dfrac12$.`, S`$\tan x / x \to 1$.`),
        step('Undo the logarithm', S`$y \to e^{-1/2}$.`, 'The exponential is continuous.')
      ])
    ],
    abstraction: html(S`<p>The rule compares orders of vanishing. If $f$ behaves like $c(x-a)^m$ and $g$ like $d(x-a)^n$, the ratio is controlled by $m - n$. Repeated differentiation counts down these orders.</p>`),
    stuckGuide: stuck('Limit strategy', ['Substitute first. If you get a number, you are done.', 'Name the form. Only quotients of type $0/0$ or infinity over infinity fit the rule.', 'Rewrite products, differences, and powers as quotients.', 'Simplify between applications.', 'If the derivatives oscillate or loop, switch to algebra, bounds, or series.']),
    selfStudyGuide: study('Limits with a checklist', 'State the form before you differentiate.',
      'Classify the form, verify the hypotheses, and find the limit.',
      'Substitute, rewrite as a quotient, differentiate separately, simplify, repeat only if still indeterminate.',
      S`$x^n/e^x \to 0$ for every fixed $n$, while $x^n \ln x \to 0$ as $x \to 0^+$ for every $n \gt 0$. Exponentials beat powers, powers beat logarithms.`,
      'Determinate forms, a derivative ratio with no limit, and endless loops.'),
    universityWalkthrough: walk('Why the rule is true', 'A mean value theorem carries the argument.', [
      ['Core Argument', S`Cauchy's mean value theorem: if $f, g$ are continuous on $[a,x]$, differentiable inside, and $g' \ne 0$, then $\frac{f(x)-f(a)}{g(x)-g(a)} = \frac{f'(c)}{g'(c)}$ for some $c$ between. With $f(a) = g(a) = 0$ the left side is $f(x)/g(x)$, and $c \to a$ as $x \to a$.`],
      ['Worked Transfer Chain', S`A falling object with linear drag has speed $v = \frac{g}{k}(1 - e^{-kt})$. As drag $k \to 0$, this is $0/0$ in $k$. Differentiating in $k$ gives $g t e^{-kt}/1 \to gt$, free fall.`],
      ['Check and Extend', S`The converse fails: $f/g$ may have a limit when $f'/g'$ does not. Treat a missing limit of $f'/g'$ as no information.`]
    ]),
    cliffhanger: next('You can now tell how functions behave at trouble spots. How do you assemble that with slope and concavity into a whole picture?', 'calculus1', 'derivative-applications', 'Continue to Derivative Applications'),
    fadedExamples: [
      faded('easy', S`Find $\lim_{x\to0} \dfrac{\sin 5x}{2x}$.`, [
        given(S`Both parts vanish at $0$, so the rule applies.`),
        blank(S`Enter the derivative of the numerator at $0$.`, 5, S`$5\cos 0 = 5$.`, 'Use the chain rule.'),
        blank(S`Enter the limit.`, '5/2', S`$5/2$.`, 'Divide by the derivative of the denominator.')
      ], 'You compared two slopes at a shared zero.'),
      faded('medium', S`Find $\lim_{x\to\infty} x\,(e^{1/x} - 1)$.`, [
        given(S`Rewrite as $\dfrac{e^{t} - 1}{t}$ with $t = 1/x \to 0^+$.`),
        blank(S`Enter the derivative of $e^t - 1$ at $t = 0$.`, 1, S`$e^0 = 1$.`, 'Differentiate the exponential.'),
        blank(S`Enter the limit.`, 1, 'The ratio of derivatives is 1.', 'The denominator has derivative 1.')
      ], 'A substitution turned a product into a clean quotient.')
    ],
    stepBuilder: [builder('medium', S`Order the solution of $\lim_{x\to0^+} x^x$.`, [
      S`Recognize the form $0^0$.`,
      S`Write $x^x = e^{x \ln x}$, valid for $x \gt 0$.`,
      S`Write $x\ln x = \ln x / (1/x)$.`,
      S`Differentiate: $(1/x)/(-1/x^2) = -x \to 0$.`,
      S`Apply continuity of the exponential: the limit is $e^0 = 1$.`
    ], 'Take a logarithm, make a quotient, then exponentiate.')],
    matching: [match('Match each form to its first move:', [
      [S`$0\cdot\infty$`, 'Move one factor into a denominator'],
      [S`$\infty - \infty$`, 'Combine into one fraction'],
      [S`$1^\infty$`, 'Take a logarithm'],
      [S`$0/0$`, 'Differentiate top and bottom separately']
    ])],
    freeResponse: [
      num('easy', S`Find $\lim_{x\to0} \dfrac{e^{3x} - 1}{x}$.`, 3, 0.001, () => Math.expm1(3e-6) / 1e-6, 'Differentiate each part.', S`$3e^{3x}/1 \to 3$.`),
      { difficulty: 'easy', question: 'Find $\\lim_{x\\to1} \\dfrac{6\\ln x}{x^2 - 1}$.', accept: ['3'], placeholder: 'Number', hint: '<p>Both parts vanish at 1, so differentiate the top and the bottom.</p>', explanation: 'The form is $0/0$. The derivative ratio is $\\dfrac{6/x}{2x}$, which tends to $3$ at $x = 1$.' },
      num('easy', S`Find $\lim_{x\to\infty} \dfrac{3x^2 + x}{5x^2 - 2}$.`, 0.6, 0.001, () => (3e14 + 1e7) / (5e14 - 2), 'Apply the rule twice, or divide by $x^2$.', S`$(6x+1)/(10x) \to 6/10 = 0.6$.`),
      { difficulty: 'medium', question: 'Find $\\lim_{x\\to0} \\dfrac{1 - \\cos 4x}{2x^2}$.', accept: ['4'], placeholder: 'Number', hint: '<p>The rule may have to be applied twice.</p>', explanation: 'The first step gives $\\dfrac{4\\sin 4x}{4x}$, still $0/0$. The second gives $\\dfrac{16\\cos 4x}{4}$, which tends to $4$.' },
      { difficulty: 'medium', question: 'Find $\\lim_{x\\to\\infty} x\\left(\\dfrac{\\pi}{2} - \\arctan\\dfrac{x}{3}\\right)$.', accept: [3], placeholder: 'Number', hint: '<p>Turn the product into a quotient with 1/x in the denominator.</p>', explanation: 'Write it as $\\dfrac{\\pi/2 - \\arctan(x/3)}{1/x}$. The derivative ratio is $\\dfrac{3x^2}{9 + x^2}$, which tends to $3$.' },
      num('medium', S`Find $\lim_{x\to\infty} (x^2+1)^{1/\ln x}$, to 4 decimal places.`, 7.3891, 0.00005, () => Math.exp(Math.log(1e24 + 1) / Math.log(1e12)), 'Name the form, then take a logarithm.', S`The form is $\infty^0$. The logarithm is $\dfrac{\ln(x^2+1)}{\ln x}$, and its derivative ratio $\dfrac{2x^2}{x^2+1}$ tends to $2$. The limit is $e^2 \approx 7.3891$.`),
      num('medium', S`A deposit of 100 USD earns 5% per year, compounded $n$ times. Find the limit of the balance after one year as $n \to \infty$, in dollars to 3 decimal places.`, 105.127, 0.0005, () => 100 * Math.exp(1e7 * Math.log1p(0.05 / 1e7)), S`The model is $100(1 + 0.05/n)^n$.`, S`$\ln(\text{factor}) \to 0.05$, so the balance tends to $100e^{0.05} \approx 105.127$.`),
      num('medium', S`A loan of $12000$ USD is repaid in $24$ equal monthly payments. At monthly rate $r$, each payment is $\dfrac{12000\,r}{1 - (1+r)^{-24}}$ USD. Find the limit of the payment as $r \to 0^+$.`, 500, 0.001, () => 12000 * 1e-9 / -Math.expm1(-24 * Math.log1p(1e-9)), S`Treat $r$ as the variable. The form is $0/0$.`, S`The derivative ratio is $\dfrac{12000}{24(1+r)^{-25}} \to 500$. Without interest you repay $12000/24$ each month.`),
      { difficulty: 'hard', question: 'Find $\\lim_{x\\to0} \\dfrac{\\sin 2x - 2x}{x^3}$. Give a fraction or 4 decimals.', accept: ['-4/3', -1.3333], tolerance: 0.00006, placeholder: 'Number', hint: '<p>Apply the rule until the form is no longer 0/0.</p>', explanation: 'After three steps the quotient is $\\dfrac{-8\\cos 2x}{6}$, which tends to $-\\frac{4}{3}$.' },
      { difficulty: 'hard', question: 'Find $\\lim_{x\\to0^+} \\left(\\dfrac1x - \\dfrac{3}{e^{3x} - 1}\\right)$.', accept: ['3/2', '1.5'], placeholder: 'Number', hint: '<p>Combine the fractions first.</p>', explanation: 'The difference is $\\dfrac{e^{3x} - 1 - 3x}{x(e^{3x} - 1)}$, of the form $0/0$. After two applications of the rule the ratio is $\\dfrac{3^2 e^{3x}}{2 \\cdot 3 e^{3x} + 3^2 x e^{3x}}$, which tends to $\\frac{3}{2}$.' },
      num('hard', S`Find the positive constant $k$ with $\lim_{x\to0} \dfrac{e^{kx} - 1 - kx}{x^2} = 8$.`, 4, 0.001, () => Math.sqrt(2 * 8), S`Apply the rule twice with $k$ in place.`, S`The limit is $k^2/2$, so $k = 4$.`),
      num('hard', S`Find $\lim_{x\to\infty} \dfrac{3e^x + e^{-x}}{2e^x - e^{-x}}$. Repeating the rule will not finish it.`, 1.5, 0.001, () => (3 * Math.exp(20) + Math.exp(-20)) / (2 * Math.exp(20) - Math.exp(-20)), S`Divide top and bottom by $e^x$.`, S`Two applications return the starting fraction. Dividing by $e^x$ gives $\dfrac{3 + e^{-2x}}{2 - e^{-2x}} \to 1.5$.`)
    ],
    exercises: [
      mc('easy', S`Which limit is a $0/0$ form at $x = 2$?`, [S`$\dfrac{x + 2}{x - 2}$`, S`$\dfrac{x - 2}{x + 2}$`, S`$\dfrac{x^2 - 4}{x - 2}$`, S`$\dfrac{x^2 + 4}{x^2 - 4}$`], 2, 'Substitute 2 into both parts.', 'Top and bottom both vanish.', ['The top is 4, so this is not $0/0$.', 'This is 0 over 4, which equals 0.', 'The top is 8 while the bottom vanishes.']),
      mc('easy', S`Which is the correct use of the rule on $f/g$?`, [S`$\left(\dfrac{f}{g}\right)'$`, S`$f'/g'$`, S`$f'g - fg'$`, S`$g'/f'$`], 1, 'The two derivatives are taken separately.', S`The rule compares $f'$ with $g'$.`, ['That is the quotient rule.', 'That is only the numerator of the quotient rule.', 'This inverts the ratio.']),
      mc('medium', S`Error check: $\lim_{x\to0} \dfrac{x^2 + 1}{x + 1} = \lim_{x\to0} \dfrac{2x}{1} = 0$. What is wrong?`, ['The form is not indeterminate; the limit is 1', 'The derivative of the top is wrong', 'The rule needs two applications', S`The denominator derivative should be $x$`], 0, 'Substitute first.', S`Substitution gives $1/1 = 1$, so the hypotheses fail.`, [S`$(x^2+1)' = 2x$ is right.`, 'No application is allowed.', S`$(x+1)' = 1$ is right.`]),
      mc('medium', S`Does the rule decide $\lim_{x\to\infty} \dfrac{x + \cos x}{x}$?`, ['Yes, the limit does not exist', 'Yes, the limit is 2', 'Yes, the limit is 0', S`No, because $f'/g'$ oscillates; another method gives 1`], 3, 'Look at condition 4.', S`$1 - \sin x$ has no limit, so the rule says nothing. Splitting the fraction gives $1$.`, ['A missing limit of the derivative ratio does not transfer to the original.', 'No step produces 2.', 'No step produces 0.']),
      mc('hard', S`Which statement about $1^\infty$ is true?`, ['The limit is always 1', 'The limit depends on how fast the base approaches 1 and the exponent grows', 'The limit is always infinite', 'The limit never exists'], 1, S`Compare $(1+1/x)^x$ with $(1+1/x^2)^x$.`, S`The first tends to $e$ and the second to $1$.`, ['The base only approaches 1.', S`$(1 + 1/x^2)^x$ stays bounded.`, S`$(1+1/x)^x \to e$ exists.`]),
      mc('hard', S`Which limit of $\sqrt{x^2+1}/x$ as $x \to -\infty$ is correct, and how is it found?`, [S`$1$, by applying the rule once`, S`$0$, because the denominator grows`, S`$-1$, by dividing by $|x| = -x$`, 'The rule loops, so the limit does not exist'], 2, S`$\sqrt{x^2} = |x|$.`, S`$\sqrt{x^2+1} = -x\sqrt{1 + 1/x^2}$ for $x \lt 0$, so the ratio tends to $-1$.`, ['One step only returns another indeterminate shape, and the sign is negative.', 'The numerator grows at the same rate.', 'A loop means the method fails, not the limit.'])
    ],
    multiPart: [
      multi('hard', S`Analyze $y = (1 + 3x)^{1/x}$ as $x \to 0^+$.`, [
        part(S`Enter the limit of $\ln(1+3x)$.`, 0, 0.001, () => Math.log(1), S`$\ln 1 = 0$, so $\ln y$ is $0/0$.`),
        part(S`Enter the limit of $\ln y$.`, 3, 0.001, () => Math.log1p(3e-7) / 1e-7, S`$\dfrac{3/(1+3x)}{1} \to 3$.`),
        part(S`Enter the limit of $y$ to 3 decimal places.`, 20.086, 0.0005, () => Math.exp(3), S`$e^3 \approx 20.086$.`),
        part(S`Check: enter $(1.003)^{1000}$ to 1 decimal place.`, 20, 0.05, () => 1.003 ** 1000, S`It is $19.996$, close to the limit.`)
      ], 'Logarithm, quotient, rule, exponential: the standard chain for powers.'),
      multi('hard', S`Compare a logarithm, a power, and an exponential for large $x$.`, [
        part(S`Find $\lim_{x\to\infty} \ln x / x$.`, 0, 0.001, () => Math.log(1e9) / 1e9, S`$(1/x)/1 \to 0$.`),
        part(S`Find $\lim_{x\to\infty} x^2/e^x$.`, 0, 0.001, () => 2500 * Math.exp(-50), 'Two applications give $2/e^x$.'),
        part(S`How many applications does $x^5/e^x$ need before the numerator is a constant?`, 5, 0.001, () => { let power = 5, uses = 0; while (power > 0) { power--; uses++; } return uses; }, 'Each application lowers the power by one.'),
        part(S`Check the size: at $x = 50$ the ratio $x^5/e^x$ is about $6 \times 10^{-m}$. Enter $m$.`, 14, 0.001, () => -Math.floor(Math.log10(50 ** 5 / Math.exp(50))), S`$50^5 \approx 3.1 \times 10^8$ and $e^{50} \approx 5.2 \times 10^{21}$, so the ratio is about $6 \times 10^{-14}$.`)
      ], 'Exponentials outgrow every power, and powers outgrow logarithms.')
    ],
    strategySelect: [
      pick('medium', S`You face $\lim_{x\to\infty} \left(\sqrt{x^2+4x} - x\right)$. What is the best first move?`, ['Differentiate both terms separately', 'Substitute infinity and report 0', 'Apply the rule to the difference directly', 'Multiply by the conjugate'], 3, S`The conjugate gives $4x/(\sqrt{x^2+4x}+x) \to 2$.`, ['The rule needs a quotient, and a difference is not one.', S`$\infty - \infty$ is not $0$.`, 'The rule does not apply to differences.']),
      pick('hard', S`You face $\lim_{x\to0} \dfrac{x^2 \sin(1/x)}{\sin x}$. Which method works?`, ['Apply the rule once', S`Write it as $\dfrac{x}{\sin x}\cdot x\sin(1/x)$ and squeeze`, 'Apply the rule twice', 'Substitute zero'], 1, S`The first factor tends to $1$ and the second is squeezed to $0$.`, [S`The derivative ratio contains $\cos(1/x)$, which has no limit.`, 'After one step the top has no limit, so the new quotient is not a form the rule covers.', S`$\sin(1/0)$ is undefined.`])
    ],
    flashCards: [
      card('define', 'State the hypotheses of L\'Hôpital\'s rule.', S`Differentiable near $a$, $g' \ne 0$ there, a $0/0$ or $|g|\to\infty$ form, and $\lim f'/g'$ exists or is infinite.`),
      card('how', S`How do you treat $0\cdot\infty$?`, 'Turn one factor into a reciprocal to make a quotient.'),
      card('how', S`How do you treat $1^\infty$?`, 'Take the logarithm, find its limit, then exponentiate.'),
      card('why', 'Why can the rule fail to help?', 'The derivative ratio may oscillate or cycle back to the start. That gives no information about the original.'),
      card('why', 'Why must you check the form first?', 'On a determinate quotient the derivative ratio has no reason to match.')
    ],
    verificationHabits: [
      habit('Domain', S`State the side of approach when a logarithm or root requires $x \gt 0$.`),
      habit('Failure condition', 'Confirm the form before each application, not only the first.'),
      habit('Special value', 'Evaluate at a nearby number to see whether the answer is plausible.'),
      habit('Limiting case', S`Compare with a series: $\sin x \approx x - x^3/6$.`)
    ],
    counterexamples: [
      counter(S`If $\lim f'/g'$ does not exist, then $\lim f/g$ does not exist.`, S`$(x+\sin x)/x \to 1$, yet the derivative ratio $1 + \cos x$ oscillates between $0$ and $2$.`, 'The rule runs in one direction only.'),
      counter(S`$0^0$ always equals $1$ in a limit.`, S`$x^{k/\ln x} = e^k$ for every $x \gt 0$, $x \ne 1$. As $x \to 0^+$ this is a $0^0$ form with limit $e^k$, any positive number you like.`, 'An indeterminate form carries no value of its own.')
    ]
  }, { after: 'derivatives-rules' });

  add('calculus1', {
    id: 'curve-sketching',
    title: 'Curve Sketching & Optimization',
    description: 'Combine sign charts, extrema tests, concavity, and asymptotes to draw graphs and find best values.',
    intuitionLab: false,
    foundationRefs: [ref('calculus1', 'derivative-applications', 'Introduces critical points and the Mean Value Theorem.'), ref('calculus1', 'lhopital-indeterminate-forms', 'Settles the limits that fix asymptotes.')],
    prereqRecap: [recap('Critical point', S`A point $c$ in the domain where $f'(c) = 0$ or $f'(c)$ does not exist.`), recap('Sign of the derivative', S`On an interval, $f' \gt 0$ means increasing and $f' \lt 0$ means decreasing.`), recap('Limit at infinity', 'The value a function approaches as the input grows without bound.')],
    hook: hook('Puzzle: draw it without a plotter', S`Sketch $y = x/(x^2+1)$. Plotting points at $x = 0, 10, 20$ would miss the peak and the valley. A few facts find them: where the slope changes sign, where the bend flips, and what happens far away. Which facts are enough to fix the shape?`),
    whyExists: why('A graph is a summary of behavior. Calculus finds the features that plotting a few points can miss.', 'Why learn this when software draws graphs?', 'Software picks a window. It can hide a second peak or invent a vertical line. Optimization also needs a proof that a point is the best, and a picture cannot supply one.'),
    concept: html(S`
<h4>Three points are not enough</h4>
<p>Take $f(x) = x^3 - 6x^2 + 9x + 1$. At $x = 0, 2, 4$ it equals $1, 3, 5$, so those three points lie on the line $y = x + 1$. The curve does not follow that line: $f(1) = 5$ and $f(3) = 1$. It climbs to a peak, drops to a valley, and climbs again between your samples. The derivative tells you where to look.</p>
<h4>A routine that works</h4>
<p>Work in this order: domain; intercepts and symmetry; asymptotes; sign of $f'$; sign of $f''$; key points; sketch.</p>
<h4>Sign charts</h4>
<p>A derivative can change sign only where it is zero, undefined, or across a gap in the domain (assume $f'$ continuous elsewhere). Mark those points on a line, test one value in each interval, and record the sign. For the cubic above, $f'(x) = 3(x-1)(x-3)$, giving $+$, $-$, $+$. So $f$ rises to $x = 1$, falls to $x = 3$, then rises.</p>
<h4>Extrema tests, with conditions</h4>
<p><strong>First derivative test.</strong> Let $f$ be continuous at $c$ and differentiable near $c$, except possibly at $c$. If $f'$ goes from $+$ to $-$, then $f(c)$ is a local maximum. From $-$ to $+$, a local minimum. No sign change, no extremum.</p>
<p><strong>Second derivative test.</strong> Let $f'(c) = 0$ and let $f''(c)$ exist. If $f''(c) \gt 0$, local minimum; if $f''(c) \lt 0$, local maximum. If $f''(c) = 0$, the test is silent: $x^4$, $-x^4$, and $x^3$ give three different outcomes.</p>
<h4>Concavity and inflection</h4>
<p>If $f'' \gt 0$ on an interval, $f'$ increases and the graph bends upward. If $f'' \lt 0$, it bends downward. An <strong>inflection point</strong> is a point where $f$ is continuous and the concavity changes. A zero of $f''$ is only a candidate.</p>
<h4>Asymptotes</h4>
<p>A <strong>vertical</strong> asymptote $x = a$ occurs when a one-sided limit at $a$ is infinite. A zero denominator is not enough, since a factor may cancel. A <strong>horizontal</strong> asymptote $y = L$ occurs when $f(x) \to L$ as $x \to \infty$ or $-\infty$; check both ends. A <strong>slant</strong> asymptote $y = mx + b$ occurs when $f(x) - (mx+b) \to 0$. A graph may cross a horizontal or slant asymptote.</p>
<h4>Best values</h4>
<p><strong>Closed interval.</strong> If $f$ is continuous on $[a,b]$, the Extreme Value Theorem promises a maximum and a minimum. Compare $f$ at the critical points and both endpoints.</p>
<p><strong>Open or unbounded interval.</strong> A best value may not exist. Study the limits at the ends. If $f$ is continuous on an interval and has one critical point $c$, with $f' \lt 0$ before it and $f' \gt 0$ after it, then $f(c)$ is the global minimum, since $f$ only falls toward $c$ and only rises after it. The maximum case is the mirror image.</p>
<h4>From words to a function</h4>
<p>Name the quantity to optimize, use the constraint to leave one variable, and write down that variable's allowed range before differentiating. For a can of volume $1000$ cm³, the area is $A(r) = 2\pi r^2 + 2000/r$ on $r \gt 0$. It blows up at both ends, and $A'(r) = 0$ only at $r^3 = 500/\pi$. That point is the global minimum.</p>`),
    definition: S`Curve sketching is the reconstruction of a graph from its domain, limits, and the signs of $f'$ and $f''$.`,
    formalDefinitions: [
      term('Local and absolute extrema', S`$f(c) \ge f(x)$`, S`A local maximum satisfies this for all $x$ in the domain near $c$; an absolute maximum for all $x$ in the domain. Minima reverse the inequality.`),
      term('First derivative test', S`$f' : + \to -$`, S`Requires $f$ continuous at $c$ and differentiable near $c$ except possibly at $c$. Then $+ \to -$ gives a local maximum and $- \to +$ a local minimum.`),
      term('Second derivative test', S`$f'(c)=0,\ f''(c) \ne 0$`, S`Requires $f'(c) = 0$ and existence of $f''(c)$. Positive gives a local minimum, negative a local maximum, zero is inconclusive.`),
      term('Extreme Value Theorem', S`$f$ on $[a,b]$`, S`A function continuous on a closed bounded interval attains both an absolute maximum and an absolute minimum.`),
      term('Asymptotes', S`$x = a,\ y = L,\ y = mx+b$`, S`Vertical: a one-sided limit is infinite. Horizontal: $f \to L$ at an infinite end. Slant: $f(x) - mx - b \to 0$ at an infinite end.`)
    ],
    examples: [
      example('A rational function, start to finish', S`Sketch $f(x) = \dfrac{x}{x^2+1}$.`, [
        step('Domain and symmetry', 'Defined for all real numbers, and odd.', 'The denominator never vanishes, and symmetry halves the work.'),
        step('Ends', S`$f \to 0$ at both ends, so $y = 0$ is a horizontal asymptote.`, 'The denominator has higher degree.'),
        step('Slope', S`$f'(x) = \dfrac{1 - x^2}{(x^2+1)^2}$: negative, positive, negative across $-1$ and $1$.`, 'Only the numerator can change sign.'),
        step('Key points', S`Minimum $(-1, -\tfrac12)$, maximum $(1, \tfrac12)$, inflections at $x = 0, \pm\sqrt3$.`, S`$f''(x) = 2x(x^2-3)/(x^2+1)^3$ changes sign at each.`)
      ]),
      example('The open box', S`Squares of side $x$ are cut from the corners of a $30$ cm square sheet, and the sides are folded up. Maximize the volume.`, [
        step('Model', S`$V(x) = x(30 - 2x)^2$ on $0 \le x \le 15$.`, 'The sides must have nonnegative length.'),
        step('Differentiate', S`$V'(x) = (30-2x)(30-6x)$.`, 'Zeros are 5 and 15.'),
        step('Compare', S`$V(0) = 0$, $V(5) = 2000$, $V(15) = 0$.`, 'A continuous function on a closed interval has its maximum among these.')
      ]),
      example('No maximum at all', S`Find the extrema of $g(x) = x + 4/x$ on $x \gt 0$.`, [
        step('Ends', S`$g \to \infty$ as $x \to 0^+$ and as $x \to \infty$.`, 'The interval is open, so test the ends by limits.'),
        step('Critical point', S`$g'(x) = 1 - 4/x^2 = 0$ at $x = 2$.`, 'The other root is outside the domain.'),
        step('Conclude', S`$g(2) = 4$ is the absolute minimum. There is no maximum.`, 'The function falls then rises.')
      ])
    ],
    abstraction: html(S`<p>Optimization asks two separate questions: does a best value exist, and where can it be? Compactness answers the first; vanishing or missing derivatives answer the second. The same split organizes multivariable optimization.</p>`),
    stuckGuide: stuck('Sketching strategy', ['Write the domain before any derivative.', 'Factor the derivatives so signs are easy to read.', 'Put zeros and undefined points on the same sign chart.', 'Check limits at every end and gap.', 'For word problems, state the range of the variable and test the ends.']),
    selfStudyGuide: study('From derivatives to a picture', 'Each feature of the graph needs a reason.',
      'Produce a sketch or a best value with a justification.',
      'Domain, limits, sign of the first and second derivative, key points, then draw.',
      S`If $f'$ has a double zero the graph flattens and continues, as in $x^3$. On an open interval a bounded function can have no maximum, as $x$ on $(0,1)$.`,
      'Jumps, corners, and endpoints can hold extrema where no derivative vanishes.'),
    universityWalkthrough: walk('Proving a point is best', 'Separate existence from location.', [
      ['Core Argument', S`The Mean Value Theorem turns derivative signs into monotonicity: if $f' \gt 0$ on an interval and $x_1 \lt x_2$, then $f(x_2) - f(x_1) = f'(c)(x_2 - x_1) \gt 0$.`],
      ['Worked Transfer Chain', S`A company sells $q$ units at price $p = 50 - q/10$ with cost $200 + 10q$. Profit $P = -q^2/10 + 40q - 200$ peaks where $P' = 0$, at $q = 200$, with $P'' \lt 0$.`],
      ['Check and Extend', S`Note $P' = 0$ says marginal revenue equals marginal cost. The calculus statement and the economic rule are the same equation.`]
    ]),
    cliffhanger: next('Derivatives describe the shape of a graph. What measures the area underneath it?', 'calculus1', 'integration-ftc', 'Continue to Integration'),
    fadedExamples: [
      faded('easy', S`Find the local extrema of $f(x) = x^3 - 12x$.`, [
        given(S`$f'(x) = 3x^2 - 12 = 3(x-2)(x+2)$.`),
        blank(S`Enter the $x$ of the local maximum.`, -2, S`$f'$ changes from $+$ to $-$ at $-2$.`, 'Check the sign left and right of each zero.'),
        blank(S`Enter the local maximum value.`, 16, S`$f(-2) = -8 + 24 = 16$.`, 'Substitute into $f$.')
      ], 'A sign chart found the peak.'),
      faded('medium', S`A farmer fences a rectangle against a wall with $120$ m of fence on three sides. Maximize the area.`, [
        given(S`Let $x$ be each side leaving the wall. Then $A = x(120 - 2x)$ on $0 \le x \le 60$.`),
        blank(S`Enter the critical $x$.`, 30, S`$A' = 120 - 4x = 0$.`, 'Differentiate.'),
        blank(S`Enter the maximum area in m².`, 1800, S`$30 \cdot 60 = 1800$, larger than both end values $0$.`, 'Evaluate $A$ at your point.')
      ], 'You compared the critical point with the endpoints.')
    ],
    stepBuilder: [builder('medium', 'Order the routine for sketching a rational function.', [
      'Find the domain and note excluded points.',
      'Find intercepts and symmetry.',
      'Take limits at excluded points and at infinity to find asymptotes.',
      S`Make a sign chart for $f'$ and name extrema.`,
      S`Make a sign chart for $f''$ and name inflections.`,
      'Plot key points and draw a curve that respects every chart.'
    ], 'Global facts first, then local shape.')],
    matching: [match('Match each sign pattern to the graph shape:', [
      [S`$f' \gt 0,\ f'' \gt 0$`, 'Rising and getting steeper'],
      [S`$f' \gt 0,\ f'' \lt 0$`, 'Rising and leveling off'],
      [S`$f' \lt 0,\ f'' \gt 0$`, 'Falling and leveling off'],
      [S`$f' \lt 0,\ f'' \lt 0$`, 'Falling and getting steeper']
    ])],
    freeResponse: [
      num('easy', S`Find the local minimum value of $f(x) = 2x^3 - 9x^2 + 12x$.`, 4, 0.001, () => { const c = bisect(x => 6 * x * x - 18 * x + 12, 1.5, 3); return 2 * c ** 3 - 9 * c * c + 12 * c; }, S`$f'(x) = 6(x-1)(x-2)$.`, S`The sign of $f'$ goes from $-$ to $+$ at $2$, and $f(2) = 4$.`),
      num('easy', S`Find the horizontal asymptote $y = L$ of $f(x) = \dfrac{2x^2 + 1}{x^2 - 4}$. Enter $L$.`, 2, 0.001, () => (2e12 + 1) / (1e12 - 4), 'Compare leading terms.', S`$L = 2$.`),
      num('easy', S`A table shows signs of $f'$: $-$ on $(0,2)$, $+$ on $(2,5)$, $-$ on $(5,8)$. $f$ is continuous. At which $x$ is the local maximum?`, 5, 0.001, () => [[0, 2, -1], [2, 5, 1], [5, 8, -1]].find((piece, i, all) => piece[2] > 0 && all[i + 1] && all[i + 1][2] < 0)[1], 'Look for plus changing to minus.', S`The change $+ \to -$ occurs at $5$.`),
      num('medium', S`Find the absolute minimum value of $f(x) = x^3 - 3x$ on $[0, 2]$.`, -2, 0.001, () => Math.min(0, 1 - 3, 8 - 6), 'Compare critical points and endpoints.', S`$f(0) = 0$, $f(1) = -2$, $f(2) = 2$.`),
      { difficulty: 'medium', question: 'Enter the $x$-coordinate of the inflection point of $f(x) = x e^{-x/3}$.', accept: [6], placeholder: 'Number', hint: '<p>An inflection point is where the second derivative changes sign.</p>', explanation: '$f\'\'(x) = \\frac{(x - 6)e^{-x/3}}{9}$, which changes sign at $x = 6$.' },
      num('medium', S`The line $y = x + b$ is the slant asymptote of $\dfrac{x^2 + 3x + 5}{x - 1}$. Enter $b$.`, 4, 0.001, () => 3 + 1, 'Use polynomial division.', S`The quotient is $x + 4$ with remainder $9$.`),
      num('medium', S`A derivative is $f'(x) = (x-1)^2(x-4)$. How many local extrema does $f$ have?`, 1, 0.001, () => [1, 4].filter(c => Math.sign((c - 0.1 - 1) ** 2 * (c - 0.1 - 4)) !== Math.sign((c + 0.1 - 1) ** 2 * (c + 0.1 - 4))).length, 'Does the sign change at each zero?', S`Only $x = 4$ has a sign change. At $x = 1$ the factor is squared.`),
      num('medium', S`Find the maximum value of $x^2 e^{-x}$ on $x \ge 0$, to 4 decimal places.`, 0.5413, 0.00005, () => 4 * Math.exp(-2), S`$f'(x) = x(2-x)e^{-x}$.`, S`The function rises to $x = 2$ and then falls, so the maximum is $4e^{-2}$.`),
      num('hard', S`An open-top box with a square base must hold $4000$ cm³. Which base side, in cm, uses the least material?`, 20, 0.001, () => bisect(s => 2 * s - 16000 / s ** 2, 1, 100), S`The base and four walls give $A(s) = s^2 + 16000/s$.`, S`$A'(s) = 2s - 16000/s^2$ is negative before $s = 20$ and positive after it, so $20$ gives the global minimum. The height is then $10$ cm.`),
      num('hard', S`Find the point on the line $y = 2x$ closest to $(5, 0)$. Enter its $x$-coordinate.`, 1, 0.001, () => 5 / (1 + 4), 'Minimize the squared distance.', S`$(x-5)^2 + 4x^2$ has derivative $10x - 10$, so $x = 1$.`),
      num('hard', S`For which value of $k$ does $f(x) = x^3 + kx^2 + 3x$ have exactly one point with $f'(x) = 0$, with $k \gt 0$?`, 3, 0.001, () => Math.sqrt(9), S`$f'(x) = 3x^2 + 2kx + 3$ needs a double root.`, S`The discriminant $4k^2 - 36 = 0$ gives $k = 3$. There is no extremum there.`),
      num('hard', S`A rectangle has its base on the $x$-axis and two upper corners on $y = 12 - x^2$. Find the largest area.`, 32, 0.001, () => 2 * 2 * (12 - 4), S`The area is $2x(12 - x^2)$ on $0 \le x \le \sqrt{12}$.`, S`$A' = 24 - 6x^2 = 0$ at $x = 2$, giving $32$.`)
    ],
    exercises: [
      mc('easy', S`If $f'(c) = 0$ and $f''(c) = 5$, then $f$ has at $c$`, ['a local maximum', 'an inflection point', 'no information', 'a local minimum'], 3, 'Positive means bending up.', 'The second derivative test applies.', ['Maximum needs a negative value.', S`Inflection needs a change in the sign of $f''$.`, 'The test is silent only when the second derivative is zero.']),
      mc('easy', S`Where can $f(x) = |x - 2|$ have its minimum?`, [S`Where $f' = 0$`, S`At $x = 2$, where $f'$ does not exist`, 'Nowhere', S`At $x = 0$`], 1, 'Picture the V shape.', 'Critical points include points without a derivative.', [S`$f'$ is never zero.`, 'The function reaches 0.', S`$f(0) = 2$ is not the smallest value.`]),
      mc('medium', S`Error check: "$f''(0) = 0$ for $f(x) = x^4$, so $0$ is an inflection point." What is wrong?`, [S`$f''(0)$ is not 0`, S`$f$ is not continuous`, S`$f''$ does not change sign at $0$`, S`Inflection requires $f'(0) \ne 0$`], 2, S`Check $f''(x) = 12x^2$ on both sides.`, 'The concavity stays upward, and 0 is a minimum.', [S`$12 \cdot 0 = 0$.`, 'Polynomials are continuous.', S`$x^3$ has $f'(0) = 0$ and an inflection at 0.`]),
      mc('medium', S`Which graph fact does $f(x) = \dfrac{x^2 - 1}{x - 1}$ have at $x = 1$?`, ['A removable hole', 'A vertical asymptote', 'A local maximum', 'A horizontal asymptote'], 0, 'Factor the numerator.', S`The ratio equals $x + 1$ for $x \ne 1$, with limit $2$.`, ['The limit is finite, so no asymptote.', 'The graph is a line near there.', 'Horizontal asymptotes concern infinite inputs.']),
      mc('hard', S`$f$ is continuous on $(0, \infty)$ with exactly one critical point, a local minimum. Then`, ['it might not be the absolute minimum', 'it is the absolute minimum', 'there is also an absolute maximum', S`$f$ must tend to infinity at both ends`], 1, 'Could the graph turn down again without a second critical point?', 'Turning down again would need another critical point.', ['A second turn would create another critical point.', 'No maximum need exist.', S`$f$ could level off at a finite value.`]),
      mc('hard', S`The graph of $f'$ is a line rising through $(2, 0)$. Which describes $f$?`, ['Local maximum at 2, concave down', 'Inflection at 2', 'Local minimum at 2, concave up', 'Increasing everywhere'], 2, S`Read the sign of $f'$ and its slope.`, S`$f'$ goes from negative to positive, and $f'' \gt 0$.`, ['The sign order is reversed.', S`Inflection needs an extremum of $f'$.`, S`$f' \lt 0$ left of 2.`])
    ],
    multiPart: [
      multi('hard', S`Analyze $f(x) = x^4 - 4x^3$.`, [
        part(S`Enter the $x$ of the only local extremum.`, 3, 0.001, () => 12 / 4, S`$f'(x) = 4x^2(x-3)$ changes sign only at $3$.`),
        part(S`Enter the minimum value.`, -27, 0.001, () => 81 - 108, S`$f(3) = -27$.`),
        part(S`How many inflection points are there?`, 2, 0.001, () => [0, 2].filter(c => ((c - 0.1) * (c - 2.1)) * ((c + 0.1) * (c - 1.9)) < 0).length, S`$f''(x) = 12x(x-2)$ changes sign at $0$ and $2$.`),
        part(S`Enter $f$ at the right inflection point.`, -16, 0.001, () => 16 - 32, S`$f(2) = -16$.`),
        part(S`Check: enter the positive $x$-intercept.`, 4, 0.001, () => bisect(x => x ** 4 - 4 * x ** 3, 3, 5), S`$x^3(x-4) = 0$. It lies beyond the minimum, as the rise after $3$ requires.`)
      ], 'The graph falls to a flat spot at 0, keeps falling to its minimum at 3, then climbs.'),
      multi('hard', S`A poster has $384$ cm² of printed area, with $3$ cm side margins and $4$ cm top and bottom margins. Let $x$ be the printed width.`, [
        part(S`Enter the total area in cm² when $x = 24$.`, 720, 0.001, () => (24 + 6) * (384 / 24 + 8), S`$30 \times 24 = 720$.`),
        part(S`Enter the printed width that minimizes total area, in cm to 2 decimal places.`, 16.97, 0.005, () => Math.sqrt((6 * 384) / 8), S`$A = 384 + 8x + 2304/x + 48$, so $x^2 = 288$.`),
        part(S`Enter the minimum total area in cm², to 1 decimal place.`, 703.5, 0.05, () => 432 + 2 * Math.sqrt(8 * 2304), S`$A = 432 + 2\sqrt{8 \cdot 2304} \approx 703.5$.`),
        part(S`Check: enter the ratio of total width to total height at the optimum.`, 0.75, 0.001, () => (Math.sqrt(288) + 6) / (384 / Math.sqrt(288) + 8), S`The ratio is $6/8 = 0.75$, matching the margin ratio.`)
      ], 'The best poster copies the proportions of its margins.')
    ],
    strategySelect: [
      pick('medium', S`You want the absolute maximum of a continuous function on $[-1, 4]$. Which plan is complete?`, ['Apply only the second derivative test', S`Solve $f(x) = 0$`, 'Compare values at critical points and both endpoints', 'Take the largest critical point'], 2, 'The Extreme Value Theorem promises the maximum is in that list.', ['That test is local and skips endpoints.', 'Zeros of f are intercepts.', 'The largest input need not give the largest output.']),
      pick('hard', S`You minimize $A(r)$ on $r \gt 0$ and find one critical point. What finishes the argument?`, [S`Show $A'$ changes from negative to positive there`, S`Evaluate $A(0)$`, 'State that one critical point is always a minimum', S`Check that $A''(r) = 0$`], 0, 'With one critical point, a sign change settles the global question.', [S`$0$ is outside the domain.`, 'A lone critical point can be a maximum or a flat step.', 'A zero second derivative gives no conclusion.'])
    ],
    flashCards: [
      card('define', 'What is a critical point?', S`A domain point where $f' = 0$ or $f'$ does not exist.`),
      card('how', 'How do you confirm an inflection point?', S`Show that concavity changes across a point where $f$ is continuous.`),
      card('how', 'How do you find a slant asymptote of a rational function?', 'Divide the polynomials when the top degree exceeds the bottom degree by one.'),
      card('why', 'Why check endpoints?', S`An extremum can sit at an endpoint where $f' \ne 0$.`),
      card('why', 'When may a maximum fail to exist?', 'On open or unbounded intervals, or for discontinuous functions.')
    ],
    verificationHabits: [
      habit('Symmetry', 'An odd or even function must give a matching sketch.'),
      habit('Sign', 'Check that the slope chart agrees with the order of the key values.'),
      habit('Domain', 'Reject critical points that the problem does not allow.'),
      habit('Limiting case', 'Test the ends of the variable range in word problems.')
    ],
    counterexamples: [
      counter(S`$f'(c) = 0$ implies $c$ is an extremum.`, S`$f(x) = x^3$ has $f'(0) = 0$ but increases on both sides.`, 'A sign change of the derivative is required.'),
      counter('A graph never crosses its horizontal asymptote.', S`$x/(x^2+1)$ has asymptote $y = 0$ and passes through $(0,0)$.`, 'Asymptotes describe only the far ends.')
    ]
  }, { after: 'derivative-applications' });

  add('calculus-2', {
    id: 'numerical-integration',
    title: 'Numerical Integration & Error Bounds',
    description: 'Approximate integrals with rectangles, trapezoids, and parabolas, and state how far off you can be.',
    intuitionLab: false,
    foundationRefs: [ref('calculus-2', 'integration-fundamentals', 'Defines the integral as a limit of sums.'), ref('calculus-2', 'integration-techniques', 'Shows the exact methods that some integrals resist.')],
    prereqRecap: [recap('Definite integral', 'The limit of Riemann sums; signed area under a graph.'), recap('Concavity', S`$f'' \gt 0$ bends a graph upward.`), recap('Bound', 'A number that a quantity is guaranteed not to exceed.')],
    hook: hook('Puzzle: an area with no formula', S`The bell curve $e^{-x^2}$ has no elementary antiderivative. Yet statisticians quote its areas to many digits. You can too, using a handful of function values. The harder question is this: how do you know how many of those digits to trust?`),
    whyExists: why('Many integrals cannot be done exactly, and many functions exist only as measurements. Sums of sampled values handle both.', 'Why care about error bounds?', 'A number without an error bound is a guess. A bound tells you how much work is enough and lets another person rely on your result.'),
    concept: html(S`
<h4>One strip, four guesses</h4>
<p>Find the area under $y = 1/x$ from $1$ to $1.5$. The strip is $0.5$ wide. Its left height $1$ gives $0.5$, which is too much. Its right height $0.6667$ gives $0.3333$, too little. The average of the two heights gives $0.4167$. The height $0.8$ at the middle gives $0.4$. The true area is $\ln 1.5 \approx 0.4055$. Every rule below repeats one of these guesses on many strips, or blends them.</p>
<h4>Five rules on one grid</h4>
<p>Cut $[a,b]$ into $n$ equal pieces of width $h = (b-a)/n$, with grid points $x_i = a + ih$ and values $y_i = f(x_i)$.</p>
<p><strong>Left and right:</strong> $L_n = h(y_0 + \cdots + y_{n-1})$ and $R_n = h(y_1 + \cdots + y_n)$.</p>
<p><strong>Midpoint:</strong> $M_n = h \sum f(x_{i-1} + h/2)$.</p>
<p><strong>Trapezoid:</strong> join neighboring points by chords, $T_n = \tfrac{h}{2}(y_0 + 2y_1 + \cdots + 2y_{n-1} + y_n)$. It equals the average of $L_n$ and $R_n$.</p>
<p><strong>Simpson:</strong> fit a parabola over each pair of pieces, so $n$ must be even: $S_n = \tfrac{h}{3}(y_0 + 4y_1 + 2y_2 + 4y_3 + \cdots + 4y_{n-1} + y_n)$.</p>
<h4>A worked comparison</h4>
<p>Take $\int_1^2 dx/x = \ln 2 \approx 0.693147$ with $n = 4$:</p>
<p>$$L_4 = 0.759524,\ R_4 = 0.634524,\ T_4 = 0.697024,\ M_4 = 0.691220,\ S_4 = 0.693254.$$</p>
<p>The same five sample points (or four midpoints) give errors from $0.066$ down to $0.0001$. The difference lies in what each rule assumes about the shape between samples.</p>
<h4>Which way is the error?</h4>
<p>If $f$ increases, $L_n$ is low and $R_n$ is high. If $f$ is concave up, chords lie above the graph, so $T_n$ is high. The midpoint rectangle has the same area as the trapezoid cut by the tangent at the midpoint, which lies below the graph, so $M_n$ is low. Then $M_n \le I \le T_n$.</p>
<h4>Error bounds</h4>
<p>Let $I$ be the exact value and let $K_1, K_2, K_4$ bound $|f'|, |f''|, |f^{(4)}|$ on all of $[a,b]$, with those derivatives continuous.</p>
<p>$$|I - L_n| \le \frac{K_1 (b-a)^2}{2n},\quad |I - M_n| \le \frac{K_2 (b-a)^3}{24 n^2},$$</p>
<p>$$|I - T_n| \le \frac{K_2 (b-a)^3}{12 n^2},\quad |I - S_n| \le \frac{K_4 (b-a)^5}{180 n^4}.$$</p>
<p>The right rule shares the left bound.</p>
<h4>Order</h4>
<p>The power of $n$ is the <strong>order</strong>. Doubling $n$ cuts the bound by about $2$ for left and right, by $4$ for midpoint and trapezoid, and by $16$ for Simpson. Simpson is exact for every cubic, because $f^{(4)} = 0$.</p>
<p>Simpson also comes free from two other rules: $S_{2n} = (2M_n + T_n)/3$. The midpoint error is about half the trapezoid error with the opposite sign, so this weighted average cancels the leading parts.</p>
<h4>A warning</h4>
<p>The bounds need smooth $f$. For $\sqrt{x}$ on $[0,1]$, derivatives blow up at $0$, the bounds say nothing, and convergence is slower than the advertised order.</p>
<h4>Reading your result</h4>
<p>Report an estimate together with what you know about its error. "About 0.6933, within 0.0006" is useful; a long string of digits without a bound is not. When you only have data, you cannot bound a derivative. Compare two rules, or compare a coarse grid with a finer one, and keep only the digits on which they agree. Treat that agreement as evidence, not as a guarantee.</p>`),
    definition: S`A numerical integration rule approximates $\int_a^b f$ by a weighted sum of sampled values of $f$.`,
    formalDefinitions: [
      term('Trapezoid rule', S`$T_n = \frac{h}{2}\left(y_0 + 2\sum_{i=1}^{n-1} y_i + y_n\right)$`, S`Equal spacing $h = (b-a)/n$. Error at most $K_2(b-a)^3/(12n^2)$ when $f''$ is continuous with $|f''| \le K_2$.`),
      term('Midpoint rule', S`$M_n = h\sum f(\bar{x}_i)$`, S`$\bar{x}_i$ is the midpoint of piece $i$. Error at most $K_2(b-a)^3/(24n^2)$ under the same hypothesis.`),
      term('Simpson\'s rule', S`$S_n$, $n$ even`, S`Weights $1,4,2,\ldots,4,1$ times $h/3$. Error at most $K_4(b-a)^5/(180n^4)$ when $f^{(4)}$ is continuous with $|f^{(4)}| \le K_4$.`),
      term('Order of a rule', S`error $\le C/n^p$`, S`The exponent $p$, for smooth enough integrands: 1 for endpoint rules, 2 for midpoint and trapezoid, 4 for Simpson.`)
    ],
    examples: [
      example('Choosing n in advance', S`How large must $n$ be for $T_n$ to approximate $\int_1^2 dx/x$ within $10^{-4}$?`, [
        step('Bound the second derivative', S`$f'' = 2/x^3 \le 2$ on $[1,2]$.`, 'The largest value on the whole interval is required.'),
        step('Set the inequality', S`$\dfrac{2(1)^3}{12 n^2} \le 10^{-4}$.`, 'This guarantees the true error is small enough.'),
        step('Solve and round up', S`$n^2 \ge 1666.7$, so $n = 41$.`, 'Rounding down would break the guarantee.')
      ]),
      example('Data without a formula', S`Speeds in m/s at times $0, 2, 4, 6, 8$ s are $0, 6, 10, 12, 13$. Estimate the distance.`, [
        step('Identify the grid', S`$h = 2$ and $n = 4$, which is even.`, 'Simpson needs equal spacing and an even number of pieces.'),
        step('Trapezoid', S`$T_4 = 1(0 + 12 + 20 + 24 + 13) = 69$ m.`, 'This assumes straight lines between readings.'),
        step('Simpson', S`$S_4 = \tfrac23(0 + 24 + 20 + 48 + 13) = 70$ m.`, 'No error bound is available without knowing derivatives, so the gap of 1 m is only a hint of accuracy.')
      ])
    ],
    abstraction: html(S`<p>Every rule is a weighted average of samples. Choosing weights that are exact for polynomials up to a given degree is the idea behind Gaussian quadrature, which also chooses the sample points.</p>`),
    stuckGuide: stuck('Numerical integration strategy', [S`Write $h$ and list the grid points.`, 'Make a table of values before adding.', 'Check the weights: their sum times the front factor must equal b - a.', 'For a bound, maximize the needed derivative on the whole interval.', 'Round n upward, and to an even number for Simpson.']),
    selfStudyGuide: study('Sampling an area', 'Compute, then judge the computation.',
      'Approximate an integral and state a guaranteed or estimated error.',
      'Build the table, apply the weights, bound the derivative, and report.',
      S`For a line, $T_n$ and $M_n$ are exact. For a cubic, $S_n$ is exact while $T_n$ is not.`,
      'Unbounded derivatives, jumps, oscillation faster than the grid, and noisy data.'),
    universityWalkthrough: walk('Why orders differ', 'Local errors add up.', [
      ['Core Argument', S`On one piece of width $h$, the trapezoid error is about $-h^3 f''/12$. There are $n = (b-a)/h$ pieces, so the total is of size $h^2$. One power of $h$ is lost in the sum.`],
      ['Worked Transfer Chain', S`A survey measures river depth every few meters. Trapezoid sums give the cross-section area, and multiplying by flow speed gives discharge in m³/s.`],
      ['Check and Extend', S`Compare $T_n$ and $T_{2n}$. For smooth $f$ the error of $T_{2n}$ is about $(T_{2n} - T_n)/3$, an estimate that needs no derivative.`]
    ]),
    cliffhanger: next('Every rule here assumed a finite interval and a bounded function. What if the interval runs to infinity?', 'calculus-2', 'improper-integrals', 'Continue to Improper Integrals'),
    fadedExamples: [
      faded('easy', S`Find $T_2$ for $\int_0^4 x^2\,dx$.`, [
        given(S`$h = 2$ with grid $0, 2, 4$.`),
        blank(S`Enter $y_1 = f(2)$.`, 4, S`$2^2 = 4$.`, 'Square the middle point.'),
        blank(S`Enter $T_2$.`, 24, S`$1 \cdot (0 + 8 + 16) = 24$. The exact value $64/3$ is lower, as concavity predicts.`, 'Weights are 1, 2, 1 times $h/2$.')
      ], 'You applied chords and predicted the sign of the error.'),
      faded('medium', S`Find $S_2$ for the same integral.`, [
        given(S`$S_2 = \tfrac{h}{3}(y_0 + 4y_1 + y_2)$ with $h = 2$.`),
        blank(S`Enter $y_0 + 4y_1 + y_2$.`, 32, S`$0 + 16 + 16 = 32$.`, 'Apply weights 1, 4, 1.'),
        blank(S`Enter $S_2$ as a fraction.`, '64/3', S`$\tfrac23 \cdot 32 = 64/3$, exact for a quadratic.`, 'Multiply by $2/3$.')
      ], 'Parabolas reproduce quadratics exactly.')
    ],
    stepBuilder: [builder('medium', 'Order the steps that guarantee a Simpson estimate.', [
      'Differentiate f four times.',
      'Find a bound K for the fourth derivative on the whole interval.',
      S`Set $K(b-a)^5/(180n^4)$ at most the tolerance.`,
      'Solve for n and round up to an even integer.',
      'Compute the weighted sum and report it with the tolerance.'
    ], 'Decide the accuracy before computing the sum.')],
    matching: [match('Match each rule to its error order:', [
      ['Left rule', S`$1/n$`], ['Trapezoid rule', S`$1/n^2$, bound with 12`], ['Midpoint rule', S`$1/n^2$, bound with 24`], ['Simpson rule', S`$1/n^4$`]
    ])],
    freeResponse: [
      num('easy', S`Find $L_4$ for $\int_0^2 x^2\,dx$.`, 1.75, 0.001, () => [0, 0.5, 1, 1.5].reduce((s, x) => s + 0.5 * x * x, 0), 'Use the left end of each piece.', S`$0.5(0 + 0.25 + 1 + 2.25) = 1.75$.`),
      num('easy', S`Find $R_4$ for $\int_0^2 x^2\,dx$.`, 3.75, 0.001, () => [0.5, 1, 1.5, 2].reduce((s, x) => s + 0.5 * x * x, 0), 'Use the right end of each piece.', S`$0.5(0.25 + 1 + 2.25 + 4) = 3.75$.`),
      num('easy', S`Find $M_4$ for $\int_0^2 x^2\,dx$.`, 2.625, 0.001, () => [0.25, 0.75, 1.25, 1.75].reduce((s, x) => s + 0.5 * x * x, 0), 'Sample the middle of each piece.', S`$0.5(5.25) = 2.625$, just under $8/3$.`),
      num('medium', S`A meter reads a power of $2, 4, 5, 3$ kW at times $0, 1, 3, 6$ hours. The times are not evenly spaced. Join the readings with straight lines and enter the energy used, in kWh.`, 24, 0.001, () => { const t = [0, 1, 3, 6], p = [2, 4, 5, 3]; return p.slice(1).reduce((s, y, i) => s + (t[i + 1] - t[i]) * (p[i] + y) / 2, 0); }, 'Treat each gap as its own trapezoid.', S`$3 + 9 + 12 = 24$. The formula for $T_n$ assumes equal spacing, so it does not apply here.`),
      { difficulty: 'medium', question: 'Given $M_5 = 10.4$ and $T_5 = 11$, find $S_{10}$.', accept: [10.6], tolerance: 0.001, placeholder: 'Number', hint: '<p>Combine the two estimates with unequal weights.</p>', explanation: '$S_{10} = \\frac{2 \\cdot 10.4 + 11}{3} = 10.6$.' },
      { difficulty: 'medium', question: 'Find $T_2$ for $\\int_0^{1.2} e^{x^2}\\,dx$, to 4 decimal places.', accept: [2.4262], tolerance: 0.00005, placeholder: 'Number', hint: '<p>The trapezoid rule uses both ends of each piece.</p>', explanation: 'The points are 0, 0.6, and 1.2. The estimate is $0.3(1 + 2e^{0.36} + e^{1.44}) \\approx 2.4262$.' },
      num('medium', S`A trapezoid estimate with $n = 10$ has error about $0.012$. Predict the error with $n = 30$, to 5 decimal places.`, 0.00133, 0.000005, () => 0.012 / 9, 'The order is 2.', S`Tripling $n$ divides the error by $9$.`),
      num('hard', S`Find the smallest even $n$ for which the bound guarantees $|I - S_n| \le 10^{-4}$ for $\int_1^2 dx/x$.`, 8, 0.001, () => { let n = 2; while (24 / (180 * n ** 4) > 1e-4) n += 2; return n; }, S`$f^{(4)} = 24/x^5 \le 24$.`, S`$24/(180 n^4) \le 10^{-4}$ needs $n^4 \ge 1333$, so $n \ge 6.04$ and the even choice is $8$.`),
      num('hard', S`Find the smallest $n$ for which the bound guarantees $|I - M_n| \le 0.001$ for $\int_0^2 \cos x\,dx$, using $K_2 = 1$.`, 19, 0.001, () => Math.ceil(Math.sqrt(8 / (24 * 0.001))), S`The interval length is $2$.`, S`$8/(24n^2) \le 0.001$ gives $n^2 \ge 333.3$, so $n = 19$.`),
      num('hard', S`Simpson's rule with $n = 2$ is applied to $\int_0^2 x^4\,dx$. Enter the absolute error to 4 decimal places.`, 0.2667, 0.00005, () => Math.abs((1 / 3) * (0 + 4 + 16) - 32 / 5), 'Compute both the estimate and the exact value.', S`$S_2 = 20/3$ and the exact value is $32/5$; the difference is $4/15$.`),
      num('hard', S`For Simpson's rule with $n = 2$ on $\int_0^2 x^4\,dx$, evaluate the error bound $K_4(b-a)^5/(180n^4)$ to 4 decimal places.`, 0.2667, 0.00005, () => (24 * 32) / (180 * 16), S`$f^{(4)} = 24$.`, S`The bound is $4/15$. The actual error equals it, because $f^{(4)}$ is constant.`),
      num('hard', S`A function has $|f'| \le 3$ on $[0,4]$. Find the smallest $n$ guaranteeing $|I - L_n| \le 0.05$.`, 480, 0.001, () => (3 * 16) / (2 * 0.05), S`Use the $1/n$ bound.`, S`$48/(2n) \le 0.05$ gives $n \ge 480$. Low order is expensive.`)
    ],
    exercises: [
      mc('easy', S`Simpson's rule requires`, ['an odd number of pieces', 'exactly two pieces', S`an even number of equal pieces`, 'a polynomial integrand'], 2, 'Parabolas cover pieces in pairs.', 'Each parabola spans two pieces.', ['An odd count leaves one piece unpaired.', 'Any even count works.', 'It approximates any function.']),
      mc('easy', S`If $f$ is increasing, the left rule`, ['overestimates', 'underestimates', 'is exact', 'can go either way'], 1, 'The left end is the smallest value on each piece.', 'Every rectangle sits under the graph.', ['That describes the right rule.', 'Exactness needs a constant function.', 'Monotonicity fixes the direction.']),
      mc('medium', S`For a concave down $f$, which ordering holds?`, [S`$T_n \le I \le M_n$`, S`$M_n \le I \le T_n$`, S`$L_n \le I \le R_n$`, S`$I \le T_n \le M_n$`], 0, 'Chords lie below a concave down graph.', 'The trapezoid rule is low and the midpoint rule is high.', ['That is the concave up order.', 'This depends on monotonicity, not concavity.', S`$T_n$ cannot exceed $I$ here.`]),
      mc('medium', S`Doubling $n$ in Simpson's rule changes the error bound by the factor`, [S`$1/2$`, S`$1/4$`, S`$1/8$`, S`$1/16$`], 3, S`The bound has $n^4$.`, S`$1/2^4 = 1/16$.`, ['That is first order.', 'That is second order.', 'No rule here has third order.']),
      mc('hard', S`Does the Simpson error bound apply to $\int_0^1 \sqrt{x}\,dx$?`, [S`Yes, with $K_4 = 1$`, S`Yes, since $f$ is continuous`, S`No, because $\sqrt{x}$ cannot be sampled at $0$`, S`No, $f^{(4)}$ is unbounded near $0$`], 3, 'Check the hypothesis near the left end.', 'The rule can still be computed, but the bound gives nothing.', [S`No finite $K_4$ exists.`, 'Continuity alone is not enough.', S`$\sqrt{0} = 0$ is fine.`]),
      mc('hard', S`Error check: a student computes $S_4 = \tfrac{h}{3}(y_0 + 2y_1 + 4y_2 + 2y_3 + y_4)$. What is wrong?`, ['The factor should be $h/2$', 'The weights 4 and 2 are swapped', 'The end weights should be 2', 'Nothing is wrong'], 1, 'Each odd-indexed point sits in the middle of one parabola.', S`The pattern is $1,4,2,4,1$.`, [S`$h/2$ belongs to the trapezoid rule.`, 'End weights are 1.', S`These weights add to $10$, so $f = 1$ would give $10h/3$ instead of $4h$.`])
    ],
    multiPart: [
      multi('hard', S`Estimate $\pi$ from $\pi = \int_0^1 \dfrac{4}{1+x^2}\,dx$.`, [
        part(S`Enter $T_2$.`, 3.1, 0.0001, () => 0.25 * (4 + 2 * 3.2 + 2), S`$0.25(4 + 6.4 + 2) = 3.1$.`),
        part(S`Enter $M_2$ to 5 decimal places.`, 3.16235, 0.000005, () => 0.5 * (4 / 1.0625 + 4 / 1.5625), S`Sample at $0.25$ and $0.75$.`),
        part(S`Enter $S_4 = (2M_2 + T_2)/3$ to 5 decimal places.`, 3.14157, 0.000005, () => (2 * 0.5 * (4 / 1.0625 + 4 / 1.5625) + 3.1) / 3, S`$S_4 \approx 3.14157$.`),
        part(S`Check against $\pi$: enter the absolute error of $S_4$ to 6 decimal places.`, 0.000024, 0.0000005, () => Math.abs((2 * 0.5 * (4 / 1.0625 + 4 / 1.5625) + 3.1) / 3 - Math.PI), S`Four pieces already give four correct decimals.`)
      ], 'Two weak estimates combined into a strong one.'),
      multi('hard', S`A river is $20$ m wide. Depths every $5$ m are $0, 3, 4, 2, 0$ m. The water moves at $0.8$ m/s on average.`, [
        part(S`Enter the trapezoid area in m².`, 45, 0.001, () => 2.5 * (0 + 6 + 8 + 4 + 0), S`$2.5(18) = 45$.`),
        part(S`Enter the Simpson area in m², to 2 decimal places.`, 46.67, 0.005, () => (5 / 3) * (0 + 12 + 8 + 8 + 0), S`$\tfrac53(28) \approx 46.67$.`),
        part(S`Enter the discharge in m³/s from the Simpson area, to 1 decimal place.`, 37.3, 0.05, () => 0.8 * (5 / 3) * 28, S`Area times speed gives m³/s.`),
        part(S`Check: enter the left rule area. It equals $T_4$ here.`, 45, 0.001, () => 5 * (0 + 3 + 4 + 2), S`The endpoint depths are both zero, so $L_4 = R_4 = T_4$.`)
      ], 'Measurements became a flow rate, with two estimates that show the uncertainty of the method.')
    ],
    strategySelect: [
      pick('medium', S`You have readings of a function at equally spaced points, with 6 pieces, and expect it to be smooth. Which rule is the best first choice?`, ['Left rectangles', 'Simpson', 'Midpoint with the same data', 'Exact antiderivative'], 1, 'Simpson has the highest order and needs an even count.', ['Endpoint rectangles are only first order.', 'Midpoints of the pieces were not measured.', 'No formula is given.']),
      pick('hard', S`You must guarantee 6 decimal places for $\int_0^1 e^{-x^2}dx$. What do you do first?`, ['Compute with n = 10 and trust all digits', 'Integrate by parts', 'Bound the fourth derivative on the interval and solve for n', 'Use the left rule because it is simplest'], 2, 'The tolerance decides n before any sum.', ['A single run shows no error.', 'No elementary antiderivative exists.', 'Its first-order error would need close to a million pieces.'])
    ],
    flashCards: [
      card('define', 'What is the trapezoid rule?', S`$T_n = \tfrac h2(y_0 + 2y_1 + \cdots + 2y_{n-1} + y_n)$.`),
      card('define', 'What are the Simpson weights?', S`$1,4,2,4,\ldots,2,4,1$ times $h/3$, with $n$ even.`),
      card('how', 'How do you choose n for a tolerance?', 'Put the error bound at or below the tolerance, solve, and round up.'),
      card('why', 'Why is Simpson exact for cubics?', S`Its bound uses $f^{(4)}$, which is zero.`),
      card('why', 'When do the error bounds fail?', 'When the required derivative is unbounded or does not exist on the interval.')
    ],
    verificationHabits: [
      habit('Sign', 'Use monotonicity or concavity to predict high or low.'),
      habit('Special value', 'Test your weights on f = 1; the result must be b - a.'),
      habit('Order of magnitude', 'The estimate must lie between (b - a) times the smallest and largest values.'),
      habit('Failure condition', 'Confirm the derivative in the bound stays finite on the whole interval.')
    ],
    counterexamples: [
      counter('If two successive estimates agree, the answer is right.', S`For $f(x) = \sin^2(\pi x)$ on $[0,4]$, $T_2$ and $T_4$ both sample only zeros and give $0$. The integral is $2$.`, 'Sampling can miss oscillation. A derivative bound protects you.'),
      counter('A higher order rule always beats a lower one for the same n.', S`For the step function equal to $0$ on $[0, 0.6]$ and $1$ after, on $[0,1]$ with $n = 2$: $S_2 = 1/6$ with error $0.233$, while $M_2 = 0.5$ has error $0.1$.`, 'Order statements assume smooth integrands.')
    ]
  }, { after: 'integration-techniques' });

  add('calculus-2', {
    id: 'improper-integrals',
    title: 'Improper Integrals',
    description: 'Give meaning to integrals over infinite intervals or past blow-ups, and test whether they converge.',
    intuitionLab: false,
    foundationRefs: [ref('calculus-2', 'integration-techniques', 'Supplies antiderivatives for the limit computations.'), ref('calculus-2', 'numerical-integration', 'Handles finite pieces that have no formula.')],
    prereqRecap: [recap('Fundamental Theorem', S`If $f$ is continuous on $[a,b]$ and $F' = f$, then $\int_a^b f = F(b) - F(a)$.`), recap('Limit at infinity', 'The value approached as the input grows without bound.'), recap('p-power', S`$x^{-p}$ decays faster for larger $p$.`)],
    hook: hook('Puzzle: an endless tail with finite area', S`The region under $1/x^2$ from $1$ onward never ends, yet its area is exactly $1$. The region under $1/x$, which also shrinks to zero, has infinite area. Both curves fade away. What separates them?`),
    whyExists: why('Probability, physics, and series all integrate over unbounded ranges. A limit gives these integrals a precise meaning.', 'Why not just plug in infinity?', 'Infinity is not a number. The Fundamental Theorem needs a closed interval and a bounded continuous function. You integrate on a safe piece and then take a limit.'),
    concept: html(S`
<h4>Watch two areas grow</h4>
<p>Start at $x = 1$ and stop at $10$, $100$, then $1000$. Under $1/x^2$ the area is $0.9$, $0.99$, $0.999$. It closes in on $1$. Under $1/x$ the area is $2.30$, $4.61$, $6.91$. Each step adds another $2.30$, and there is no ceiling. Stopping at a finite point and then taking a limit is the whole method.</p>
<h4>Type 1: infinite intervals</h4>
<p>Define $\int_a^\infty f = \lim_{t\to\infty} \int_a^t f$. If the limit is a finite number, the integral <strong>converges</strong>; otherwise it <strong>diverges</strong>. For $1/x^2$, $\int_1^t x^{-2} = 1 - 1/t \to 1$. For $1/x$, $\ln t \to \infty$.</p>
<p>Over the whole line, split at any point $c$ and require <em>both</em> halves to converge.</p>
<h4>Type 2: blow-ups</h4>
<p>If $f$ is unbounded near $a$, define $\int_a^b f = \lim_{t\to a^+}\int_t^b f$. A blow-up inside the interval splits the integral there, and both parts must converge. Check for this before using any antiderivative.</p>
<h4>The two benchmarks</h4>
<p>$$\int_1^\infty \frac{dx}{x^p} \text{ converges exactly when } p \gt 1, \qquad \int_0^1 \frac{dx}{x^p} \text{ converges exactly when } p \lt 1.$$</p>
<p>The first equals $1/(p-1)$ and the second $1/(1-p)$. The case $p = 1$ diverges at both ends.</p>
<h4>Comparison</h4>
<p>Let $f$ and $g$ be continuous with $0 \le f \le g$ on $[a, \infty)$. If $\int g$ converges, so does $\int f$. If $\int f$ diverges, so does $\int g$. The reason: $\int_a^t f$ only increases with $t$ and, in the first case, stays below a ceiling. The other two directions say nothing.</p>
<p>For example, $0 \le e^{-x^2} \le e^{-x}$ on $[1,\infty)$, so the bell-curve tail converges, though no elementary antiderivative exists.</p>
<p><strong>Limit comparison.</strong> If $f$ and $g$ are continuous and positive and $f/g \to L$ with $0 \lt L \lt \infty$, the two tails behave alike. So $\int_1^\infty \frac{3x}{x^3+5}dx$ converges like $\int 1/x^2$.</p>
<p>If $f$ changes sign and $\int |f|$ converges, then $\int f$ converges. This is <strong>absolute convergence</strong>.</p>
<h4>The principal value trap</h4>
<p>Is $\int_{-1}^{1} dx/x$ equal to $0$? The areas look as if they cancel. Each side is infinite: $\int_t^1 dx/x = -\ln t \to \infty$. The integral diverges. Cutting a symmetric gap $(-t, t)$ does give $0$, called the <strong>principal value</strong>. A gap $(-t, 2t)$ gives $-\ln 2$. The answer depends on how you cut, so no single value exists.</p>
<p>The same happens with $\int_{-\infty}^\infty x\,dx$: symmetric limits give $0$, yet each half diverges.</p>
<h4>A second trap</h4>
<p>$\int_{-1}^{1} x^{-2}dx$ computed blindly gives $-1/x$ evaluated to $-2$, a negative area for a positive function. The blow-up at $0$ makes the integral diverge.</p>
<h4>How to work one</h4>
<p>First mark every trouble point on a number line: each infinite end and each place where the function is unbounded. Cut the interval so that each piece has only one of them. Then handle each piece with a limit or a comparison. If even one piece diverges, stop: the whole integral diverges, whatever the other pieces do. Only when every piece converges may you add the values.</p>`),
    definition: S`An improper integral is a limit of ordinary integrals taken toward an infinite end or a point of unboundedness; it converges when every such limit is finite.`,
    formalDefinitions: [
      term('Infinite interval', S`$\int_a^\infty f = \lim_{t\to\infty}\int_a^t f$`, S`Requires $f$ integrable on every $[a,t]$. Converges when the limit is finite.`),
      term('Unbounded integrand', S`$\int_a^b f = \lim_{t\to a^+}\int_t^b f$`, S`Requires $f$ integrable on every $[t,b]$ with $a \lt t$, and unbounded near $a$. Mirror this at a right end.`),
      term('Split rule', S`$\int_{-\infty}^\infty f = \int_{-\infty}^c f + \int_c^\infty f$`, 'Both pieces must converge independently. The same applies at an interior blow-up.'),
      term('Comparison test', S`$0 \le f \le g$`, S`Continuity on $[a,\infty)$ assumed. Convergence of $\int g$ forces that of $\int f$; divergence of $\int f$ forces that of $\int g$.`),
      term('Principal value', S`$\lim_{t\to0^+}\left(\int_{-1}^{-t} + \int_t^1\right)$`, 'A symmetric limit. It can exist when the integral diverges, so it is a different quantity.')
    ],
    examples: [
      example('An integral with a finite blow-up', S`Evaluate $\int_0^4 \dfrac{dx}{\sqrt{x}}$.`, [
        step('Find the trouble', S`$1/\sqrt{x}$ is unbounded at $0$.`, 'The Fundamental Theorem does not apply directly.'),
        step('Take a limit', S`$\int_t^4 x^{-1/2} = 4 - 2\sqrt{t}$.`, 'On each safe interval the function is continuous.'),
        step('Conclude', S`As $t \to 0^+$ the value tends to $4$.`, 'The limit is finite, so the integral converges.')
      ]),
      example('Both ends at once', S`Evaluate $\int_{-\infty}^{\infty} \dfrac{dx}{1+x^2}$.`, [
        step('Split', 'Use c = 0.', 'Two infinite ends need two separate limits.'),
        step('Right half', S`$\arctan t \to \pi/2$.`, 'An antiderivative is arctan.'),
        step('Left half and sum', S`It also gives $\pi/2$, so the total is $\pi$.`, 'Both halves converge, so adding is legal.')
      ]),
      example('Deciding without evaluating', S`Does $\int_1^\infty \dfrac{2 + \sin x}{x}\,dx$ converge?`, [
        step('Bound below', S`$2 + \sin x \ge 1$, so the integrand is at least $1/x$.`, 'A divergent smaller function is what proves divergence.'),
        step('Apply comparison', S`$\int 1/x$ diverges, so this diverges.`, S`Both functions are nonnegative.`)
      ])
    ],
    abstraction: html(S`<p>For nonnegative functions, convergence means the accumulated area stays bounded. The same monotone reasoning drives the integral test for series.</p>`),
    stuckGuide: stuck('Improper integral strategy', ['List every trouble point: infinite ends and places where the function blows up.', 'Split so each piece has one trouble point.', 'Write each piece as a limit.', 'If no antiderivative is easy, compare with a p-power or exponential.', 'One divergent piece makes the whole integral diverge.']),
    selfStudyGuide: study('Finite or infinite?', 'Name the trouble point before computing.',
      'Decide convergence and compute the value when possible.',
      'Locate trouble, split, take limits, or compare.',
      S`The threshold $p = 1$ diverges at both $0$ and $\infty$. A factor $\ln x$ matters exactly there: $\int_2^\infty \frac{dx}{x(\ln x)^2}$ converges.`,
      'Comparison needs nonnegative functions and a correct direction of inequality.'),
    universityWalkthrough: walk('Limits and ceilings', 'Monotonicity proves convergence without formulas.', [
      ['Core Argument', S`If $f \ge 0$, then $F(t) = \int_a^t f$ is nondecreasing. A nondecreasing function with an upper bound has a finite limit.`],
      ['Worked Transfer Chain', S`A radioactive source emits at rate $r_0 e^{-\lambda t}$. The total number of emissions over all future time is $r_0/\lambda$, a finite count from an infinite duration.`],
      ['Check and Extend', S`$\Gamma(n+1) = \int_0^\infty x^n e^{-x}dx = n!$ for integers $n \ge 0$, shown by integration by parts and induction.`]
    ]),
    cliffhanger: next('A sum of infinitely many terms can also be finite. Which functions can be rebuilt as endless polynomials?', 'calculus-2', 'taylor-series', 'Continue to Taylor Series'),
    fadedExamples: [
      faded('easy', S`Evaluate $\int_1^\infty x^{-4}\,dx$.`, [
        given(S`$\int_1^t x^{-4} = \tfrac13(1 - t^{-3})$.`),
        blank(S`Enter $\lim_{t\to\infty} t^{-3}$.`, 0, 'The power decays.', 'Think of a huge t.'),
        blank(S`Enter the value of the integral.`, '1/3', S`$\tfrac13(1-0)$.`, 'Substitute the limit.')
      ], 'You replaced infinity with a limit.'),
      faded('medium', S`Evaluate $\int_0^\infty 3e^{-3x}\,dx$.`, [
        given(S`$\int_0^t 3e^{-3x} = 1 - e^{-3t}$.`),
        blank(S`Enter the limit as $t \to \infty$.`, 1, 'The exponential term vanishes.', 'e to a large negative power.')
      ], 'This density has total probability 1.')
    ],
    stepBuilder: [builder('medium', S`Order the analysis of $\int_0^\infty \dfrac{dx}{\sqrt{x}(1+x)}$.`, [
      'Note two trouble points: 0 and infinity.',
      'Split at x = 1.',
      S`Near $0$ compare with $x^{-1/2}$, which converges.`,
      S`At infinity compare with $x^{-3/2}$, which converges.`,
      'Conclude the integral converges.'
    ], 'One trouble point per piece.')],
    matching: [match('Match each integral to its behavior:', [
      [S`$\int_1^\infty x^{-2}$`, 'Converges to 1'], [S`$\int_0^1 x^{-1/2}$`, 'Converges to 2'], [S`$\int_1^\infty x^{-1}$`, 'Diverges logarithmically'], [S`$\int_0^1 x^{-2}$`, 'Diverges like $1/t$']
    ])],
    freeResponse: [
      num('easy', S`Evaluate $\int_1^\infty x^{-3}\,dx$.`, 0.5, 0.001, () => 1 / (3 - 1), S`Use $1/(p-1)$.`, S`$\tfrac12$.`),
      { difficulty: 'easy', question: 'Evaluate $\\int_{-\\infty}^{\\infty} e^{-|x|/3}\\,dx$.', accept: [6], placeholder: 'Number', hint: '<p>The graph is symmetric, so one side is enough.</p>', explanation: 'The integrand is even, and one side is $\\int_0^\\infty e^{-x/3}\\,dx = 3$. The value is $2 \\cdot 3 = 6$.' },
      { difficulty: 'easy', question: 'Evaluate $\\int_0^{27} 2x^{-1/3}\\,dx$.', accept: [27], tolerance: 0.001, placeholder: 'Number', hint: '<p>The integrand grows without bound at zero, so use a limit there.</p>', explanation: 'An antiderivative is $3x^{2/3}$, and it tends to zero at 0. At 27 this is $3 \\cdot 9 = 27$.' },
      { difficulty: 'medium', question: 'Evaluate $\\int_0^\\infty 12xe^{-2x}\\,dx$.', accept: ['3'], placeholder: 'e.g. 7/3', hint: '<p>Use parts, then let the upper limit grow.</p>', explanation: 'Use parts with $u = x$. The term $-\\frac{x}{2}e^{-2x}$ is zero at 0 and tends to zero at infinity. So $\\int_0^\\infty xe^{-2x}\\,dx = \\frac{1}{2}\\int_0^\\infty e^{-2x}\\,dx = \\frac{1}{4}$, and the value is $12 \\cdot \\frac{1}{4} = 3$.' },
      { difficulty: 'medium', question: 'Evaluate $\\int_0^{3} \\ln x\\,dx$. Give the answer to 4 decimals.', accept: [0.2958], tolerance: 0.00005, placeholder: 'Number', hint: '<p>The logarithm has no value at zero, so start at a small number and take a limit.</p>', explanation: 'An antiderivative is $x\\ln x - x$, and it tends to zero as $x \\to 0^+$. The value is $3\\ln 3 - 3 \\approx 0.2958$.' },
      num('medium', S`A drug enters the blood at $12e^{-0.3t}$ mg/h for all $t \ge 0$. Find the total amount in mg.`, 40, 0.001, () => 12 / 0.3, 'Integrate the rate from 0 to infinity.', S`$12/0.3 = 40$ mg.`),
      num('medium', S`Evaluate $\int_2^\infty \dfrac{dx}{x(\ln x)^2}$, to 4 decimal places.`, 1.4427, 0.00005, () => 1 / Math.log(2), S`Substitute $u = \ln x$.`, S`$\int_{\ln 2}^\infty u^{-2} = 1/\ln 2 \approx 1.4427$.`),
      num('hard', S`Evaluate $\int_3^\infty \dfrac{2\,dx}{x^2 - 1}$, to 4 decimal places.`, 0.6931, 0.00005, () => -Math.log((3 - 1) / (3 + 1)), 'Use partial fractions and keep the two logarithms together.', S`$\ln\frac{x-1}{x+1}$ rises from $\ln\tfrac12$ to $0$, giving $\ln 2$.`),
      { difficulty: 'hard', question: 'Find the smallest whole number $p$ for which $\\int_1^\\infty \\dfrac{x^3}{x^p + 2}\\,dx$ converges.', accept: [5], placeholder: 'Number', hint: '<p>Compare the integrand with a pure power of x for large x.</p>', explanation: 'For large $x$ the integrand behaves like $\\frac{1}{x^{p - 3}}$. It converges when $p - 3 \\gt 1$, so the smallest whole number is $3 + 2 = 5$.' },
      num('hard', S`Lifting a 1 kg mass from Earth's surface to infinity takes $mgR$ joules, with $g = 9.81$ m/s² and $R = 6.371 \times 10^6$ m. It comes from $\int_R^\infty mgR^2/r^2\,dr$. Enter the energy in MJ, to 1 decimal place.`, 62.5, 0.05, () => (9.81 * 6371000) / 1e6, 'The integral of $1/r^{2}$ from R is $1/R$.', S`$mgR = 62.5$ MJ.`),
      num('hard', S`A lifetime has density $0.25e^{-0.25t}$ per year. Find the mean $\int_0^\infty t \cdot 0.25e^{-0.25t}\,dt$ in years.`, 4, 0.001, () => 1 / 0.25, 'Use the result for x e to the minus x.', S`Substitute $x = 0.25t$; the mean is $4 \cdot 1 = 4$.`),
      { difficulty: 'hard', question: 'Cut an uneven gap around $0$ and find $\\lim_{t\\to0^+}\\left(\\int_{-1}^{-3t}\\frac{dx}{x} + \\int_{t}^1\\frac{dx}{x}\\right)$, to 4 decimal places.', accept: [1.0986], tolerance: 0.00005, placeholder: 'Number', hint: '<p>Compute each logarithm before the limit.</p>', explanation: 'Before the limit the sum is $(\\ln 3t - \\ln t)$, which is $\\ln 3 \\approx 1.0986$. A different pair of cuts gives a different number.' }
    ],
    exercises: [
      mc('easy', S`Which integral is improper?`, [S`$\int_0^1 \sqrt{x}\,dx$`, S`$\int_1^2 \frac{dx}{x}$`, S`$\int_0^{1} \frac{dx}{1+x}$`, S`$\int_0^1 \frac{dx}{\sqrt{1-x}}$`], 3, 'Look for an unbounded point or infinite end.', 'It blows up at 1.', ['This function is bounded.', 'No trouble on [1,2].', 'The denominator is never zero there.']),
      mc('easy', S`$\int_1^\infty x^{-p}dx$ converges exactly when`, [S`$p \ge 1$`, S`$p \gt 1$`, S`$p \lt 1$`, S`$p \gt 0$`], 1, S`Test $p = 1$.`, S`At $p = 1$ the logarithm grows without bound.`, [S`$p = 1$ diverges.`, 'That is the rule at 0.', 'Decay to zero is not enough.']),
      mc('medium', S`Error check: $\int_{-1}^{1} x^{-2}dx = [-1/x]_{-1}^{1} = -2$. What is wrong?`, ['The integrand blows up at 0, and the integral diverges', 'The antiderivative is wrong', 'The limits were swapped', 'The answer should be 2'], 0, 'A positive function cannot give negative area.', 'The Fundamental Theorem needs continuity on the whole interval.', [S`$-1/x$ is a correct antiderivative.`, 'The limits are in order.', 'No finite value exists.']),
      mc('medium', S`$0 \le f \le g$ on $[1,\infty)$ and $\int g$ diverges. Then $\int f$`, ['diverges', 'converges', S`equals $\int g$`, 'may converge or diverge'], 3, 'Which direction does comparison allow?', S`Take $g = 1/x$ with $f = 1/x^2$ or $f = 1/(2x)$.`, ['A smaller function can converge.', 'A smaller function can still diverge.', 'Nothing forces equality.']),
      mc('hard', S`What is true of $\int_{-\infty}^{\infty} x\,dx$?`, ['It equals 0 by symmetry', S`It equals $\infty - \infty = 0$`, 'It diverges, although symmetric limits give 0', 'It converges absolutely'], 2, 'Each half is taken separately.', 'Both halves are infinite.', ['Symmetry applies only to convergent integrals.', 'Infinity minus infinity is not a number.', S`$\int |x|$ is infinite.`]),
      mc('hard', S`Which argument shows $\int_1^\infty \frac{\cos x}{x^2}dx$ converges?`, ['Comparison of $\\cos x / x^{2}$ itself below $1/x^{2}$', S`$|\cos x|/x^2 \le 1/x^2$, so it converges absolutely`, 'The integrand tends to 0', 'Its antiderivative is bounded at infinity by inspection'], 1, 'Comparison needs nonnegative functions.', 'Absolute convergence implies convergence.', [S`$\cos x / x^2$ takes negative values, so that test does not apply.`, S`$1/x$ also tends to 0.`, 'No elementary antiderivative is available.'])
    ],
    multiPart: [
      multi('hard', S`Rotate $y = 1/x$ for $x \ge 1$ about the $x$-axis.`, [
        part(S`Enter the volume $\int_1^\infty \pi x^{-2}dx$, to 4 decimal places.`, 3.1416, 0.00005, () => Math.PI * simpson(u => 1, 0, 1), S`The integral of $x^{-2}$ is 1.`),
        part(S`Enter the volume up to $x = 100$, to 4 decimal places.`, 3.1102, 0.00005, () => Math.PI * (1 - 1 / 100), S`$\pi(1 - 0.01)$.`),
        part(S`The surface area is at least $2\pi \int_1^t dx/x$. Enter this bound at $t = 100$, to 2 decimal places.`, 28.94, 0.005, () => 2 * Math.PI * Math.log(100), S`$2\pi\ln 100 \approx 28.94$.`),
        part(S`Check: the bound at $t = 10^6$, to 2 decimal places.`, 86.81, 0.005, () => 2 * Math.PI * Math.log(1e6), S`It grows without limit while the volume stays below $\pi$.`)
      ], 'A finite volume can have an infinite surface.'),
      multi('hard', S`Study $\int_0^\infty x^2 e^{-x}\,dx$.`, [
        part(S`Enter $\lim_{t\to\infty} t^2 e^{-t}$.`, 0, 0.001, () => 2500 * Math.exp(-50), 'Exponentials beat powers.'),
        part(S`By parts, the integral equals $k\int_0^\infty x e^{-x}dx$. Enter $k$.`, 2, 0.001, () => simpson(x => x * x * Math.exp(-x), 0, 50) / simpson(x => x * Math.exp(-x), 0, 50), S`$\int x^2e^{-x} = -x^2e^{-x} + 2\int xe^{-x}$.`),
        part(S`Enter the value.`, 2, 0.001, () => simpson(x => x * x * Math.exp(-x), 0, 50), S`The inner integral is $1$.`),
        part(S`Check the pattern: enter $\int_0^\infty x^3 e^{-x}dx$.`, 6, 0.001, () => simpson(x => x ** 3 * Math.exp(-x), 0, 60), S`$3! = 6$.`)
      ], 'Factorials appear as areas.')
    ],
    strategySelect: [
      pick('medium', S`You must decide whether $\int_1^\infty \frac{dx}{x^3 + \ln x}$ converges. Which method is fastest?`, ['Find an antiderivative', 'Use partial fractions', 'Compare with $1/x^{3}$', 'Apply the principal value'], 2, S`$\ln x \ge 0$, so the integrand is at most $x^{-3}$.`, ['None is elementary here.', 'The denominator is not a polynomial.', 'Principal values do not apply to tails.']),
      pick('hard', S`You meet $\int_0^3 \frac{dx}{(x-1)^{2/3}}$. What do you do first?`, ['Apply the Fundamental Theorem from 0 to 3 without comment', 'Declare divergence because the function is unbounded', 'Replace it by a principal value', 'Split at x = 1 and take a limit on each side'], 3, S`The exponent $2/3$ is below 1, so each side converges.`, ['The blow-up must be addressed, even if the number happens to match.', 'Unbounded integrals can converge.', 'Each side converges, so no special value is needed.'])
    ],
    flashCards: [
      card('define', 'What does it mean for an improper integral to converge?', 'Every limit that defines it exists and is finite.'),
      card('how', S`How do you treat $\int_{-\infty}^{\infty}$?`, 'Split at any point and require both halves to converge.'),
      card('define', 'State the two p-integral rules.', S`$\int_1^\infty x^{-p}$ converges for $p \gt 1$; $\int_0^1 x^{-p}$ for $p \lt 1$.`),
      card('why', 'Why is a principal value not the integral?', 'It depends on cutting symmetrically; other cuts give other numbers.'),
      card('how', 'How does limit comparison work?', S`If positive $f/g$ tends to a finite positive number, both integrals converge or both diverge.`)
    ],
    verificationHabits: [
      habit('Domain', 'Scan the whole interval for zero denominators and logarithm singularities.'),
      habit('Sign', 'A positive integrand cannot give a negative value.'),
      habit('Failure condition', 'Before comparing, confirm both functions are nonnegative.'),
      habit('Order of magnitude', 'Compare the value with a simple bounding integral.')
    ],
    counterexamples: [
      counter(S`If $f(x) \to 0$, then $\int_1^\infty f$ converges.`, S`$1/x \to 0$ but $\int_1^t dx/x = \ln t \to \infty$.`, 'The rate of decay matters.'),
      counter(S`A symmetric cancellation gives $\int_{-1}^1 dx/x = 0$.`, S`Cutting $(-t, 2t)$ instead gives $-\ln 2$.`, 'Each side must converge on its own.')
    ]
  }, { after: 'numerical-integration' });

  add('calculus2', {
    id: 'choosing-convergence-tests',
    title: 'Choosing a Convergence Test',
    description: 'Read what the terms resemble, pick a test that applies, separate absolute from conditional convergence, and bound the remainder.',
    intuitionLab: false,
    foundationRefs: [ref('calculus2', 'series-convergence', 'States the individual tests this lesson chooses among.'), ref('calculus2', 'sequences', 'Supplies limits of terms.')],
    prereqRecap: [recap('Partial sum', S`$s_N$ is the sum of the first terms through index $N$.`), recap('Convergence', 'A series converges when its partial sums approach a finite number.'), recap('Benchmarks', S`Geometric series converge for $|r| \lt 1$; $p$-series for $p \gt 1$.`)],
    hook: hook('Puzzle: five series, five different keys', S`Look at $\sum \frac{n}{2n+1}$, $\sum \frac{1}{n^2+n}$, $\sum \frac{3^n}{n!}$, $\sum \frac{(-1)^n}{\sqrt n}$, and $\sum \frac{1}{n \ln n}$. One test does not fit all. In a few seconds an expert picks a different one for each. What are they looking at?`),
    whyExists: why('A test can be valid and still useless. Choosing well saves work and avoids inconclusive results.', 'Why does the shape of the term matter?', 'Each test compares your series with something understood. The term shows which comparison will succeed: a geometric rate, a power of n, or an integral.'),
    concept: html(S`
<h4>Why a table cannot decide</h4>
<p>Add the first $10$, $100$, and $1000$ terms. For $\sum 1/n^2$ you get $1.550$, $1.635$, $1.644$: the sums settle. For $\sum 1/n$ you get $2.93$, $5.19$, $7.49$: each step adds about $2.3$, forever. Now try $\sum_{n \ge 2} \frac{1}{n \ln n}$. Up to $n = 1000000$ the sum is only $3.42$ and looks finished, yet it grows past every number. Partial sums suggest an answer. A test proves one by comparing your terms with something whose behavior is known.</p>
<h4>A decision path</h4>
<p>Ask these questions in order and stop at the first that settles the matter.</p>
<p><strong>1. Do the terms go to zero?</strong> If $a_n \not\to 0$, the series diverges. $\sum \frac{n}{2n+1}$ fails here since terms approach $1/2$. A limit of zero proves nothing.</p>
<p><strong>2. Is it a known shape?</strong> Geometric, $p$-series, or telescoping. $\frac{1}{n(n+1)} = \frac1n - \frac1{n+1}$, so the partial sum is $1 - \frac{1}{N+1} \to 1$.</p>
<p><strong>3. Does it look like a power of $n$?</strong> Keep the leading terms and use limit comparison (positive terms). $\frac{2n+3}{n^3 - n + 1}$ behaves like $2/n^2$, so it converges.</p>
<p><strong>4. Factorials or exponentials?</strong> Use the ratio test: a limit of $|a_{n+1}/a_n|$ below $1$ gives convergence, and above $1$ divergence. For $3^n/n!$ the ratio is $3/(n+1) \to 0$. <strong>Entire $n$th powers?</strong> Use the root test.</p>
<p><strong>5. Is there an easy antiderivative?</strong> The integral test needs $f$ positive, continuous, and decreasing from some point on. For $\frac{1}{n \ln n}$, $\int \frac{dx}{x\ln x} = \ln(\ln x)$ grows without bound, so the series diverges.</p>
<p><strong>6. Do the signs alternate?</strong> If $b_n \ge 0$ decreases to $0$, then $\sum (-1)^n b_n$ converges.</p>
<h4>What the ratio test cannot see</h4>
<p>Every power of $n$ gives ratio limit $1$. The ratio test is silent on $p$-series and rational terms. When you get $1$, switch to comparison.</p>
<h4>Absolute or conditional</h4>
<p>First test $\sum |a_n|$. If it converges, $\sum a_n$ converges too, <strong>absolutely</strong>. If $\sum |a_n|$ diverges but $\sum a_n$ converges, the convergence is <strong>conditional</strong>. $\sum (-1)^n/\sqrt n$ is conditional. The difference matters: reordering an absolutely convergent series keeps its sum, while a conditionally convergent series can be reordered to reach any real number.</p>
<h4>How close is a partial sum?</h4>
<p>Write $R_N$ for the tail after term $N$.</p>
<p><strong>Alternating:</strong> under the test's hypotheses, $|R_N| \le b_{N+1}$, and the tail has the sign of its first term.</p>
<p><strong>Integral:</strong> if $f$ is positive, continuous, decreasing for $x \ge N$, then $\int_{N+1}^\infty f \le R_N \le \int_N^\infty f$.</p>
<p><strong>Geometric:</strong> for $|r| \lt 1$, the tail of $\sum r^n$ after $N$ is $r^{N+1}/(1-r)$.</p>
<p>For $\sum 1/n^3$, ten terms leave a tail of at most $\int_{10}^\infty x^{-3} = 0.005$.</p>
<h4>State your reason</h4>
<p>A complete answer has three parts: the test, proof that its hypotheses hold, and the conclusion. "The terms behave like $2/n^2$, both series have positive terms, and the limit of their ratio is 1, so the series converges by limit comparison." Saying only "p-series" leaves out the step that connects your series to the benchmark. The first few terms never decide convergence. Only the tail matters.</p>`),
    definition: S`Test selection matches the dominant behavior of $a_n$ to a test whose hypotheses hold and whose conclusion is decisive.`,
    formalDefinitions: [
      term('Term test', S`$a_n \not\to 0$`, S`If the terms do not tend to zero, $\sum a_n$ diverges. The converse fails.`),
      term('Limit comparison', S`$\lim a_n/b_n = L$`, S`Requires $a_n, b_n \gt 0$ eventually and $0 \lt L \lt \infty$. Then both series converge or both diverge.`),
      term('Absolute and conditional convergence', S`$\sum |a_n|$`, S`Absolute when $\sum |a_n|$ converges. Conditional when $\sum a_n$ converges and $\sum |a_n|$ diverges.`),
      term('Alternating series test', S`$\sum (-1)^n b_n$`, S`Requires $b_n \ge 0$, eventually decreasing, $b_n \to 0$. Then the series converges and, once decreasing, $|R_N| \le b_{N+1}$.`),
      term('Integral remainder', S`$\int_{N+1}^\infty f \le R_N \le \int_N^\infty f$`, S`Requires $f(n) = a_n$ with $f$ positive, continuous, decreasing on $[N,\infty)$, and a convergent integral.`)
    ],
    examples: [
      example('Look past the clutter', S`Test $\sum_{n=1}^\infty \dfrac{\sqrt{n}+4}{n^2+1}$.`, [
        step('Term size', S`The terms behave like $n^{1/2}/n^2 = n^{-3/2}$.`, 'Leading terms control the tail.'),
        step('Limit comparison', S`$a_n / n^{-3/2} \to 1$.`, 'Both sequences are positive and the limit is finite and nonzero.'),
        step('Conclude', S`$p = 3/2 \gt 1$, so the series converges.`, 'The p-series decides it.')
      ]),
      example('Classify the convergence', S`Classify $\sum_{n=2}^\infty \dfrac{(-1)^n}{n \ln n}$.`, [
        step('Absolute values', S`$\sum \frac{1}{n\ln n}$ diverges by the integral test.`, S`$\ln(\ln x)$ is unbounded.`),
        step('Original series', S`$b_n = \frac{1}{n\ln n}$ decreases to $0$.`, 'The alternating test applies.'),
        step('Verdict', 'Conditionally convergent.', 'It converges, but not absolutely.')
      ]),
      example('Enough terms', S`How many terms of $\sum (-1)^{n+1}/n^2$ guarantee an error at most $0.001$?`, [
        step('Check hypotheses', S`$b_n = 1/n^2$ decreases to $0$.`, 'Only then does the simple bound hold.'),
        step('Bound', S`$|R_N| \le 1/(N+1)^2 \le 0.001$.`, 'The first omitted term caps the error.'),
        step('Solve', S`$N+1 \ge 31.6$, so $N = 31$.`, 'Round up.')
      ])
    ],
    abstraction: html(S`<p>All these tests measure how fast terms shrink. Geometric decay is the fast scale, powers are slower, and logarithmic factors are finer still. A test is inconclusive when it cannot resolve the scale in front of it.</p>`),
    stuckGuide: stuck('Choosing a test', ['Check the limit of the terms first.', 'Simplify the term to its leading behavior.', 'Factorials or constant powers: ratio. Whole term to the n: root.', 'Alternating signs: test absolute values, then the alternating test.', 'If a test returns 1 or nothing, change tools.']),
    selfStudyGuide: study('Matching terms to tests', 'Say what the terms resemble before naming a test.',
      'Choose a test, verify its hypotheses, and conclude.',
      'Term test, known shapes, dominant behavior, ratio or root, integral, alternating.',
      S`$\sum 1/n$ diverges while $\sum 1/n^{1.001}$ converges. $\sum 1/(n\ln^2 n)$ converges although each factor is slow.`,
      'Comparison tests need positive terms; the ratio test fails on rational terms.'),
    universityWalkthrough: walk('Why absolute convergence matters', 'Order of summation is a hypothesis.', [
      ['Core Argument', S`If $\sum |a_n|$ converges, then $0 \le a_n + |a_n| \le 2|a_n|$, so $\sum (a_n + |a_n|)$ converges by comparison. Subtracting $\sum |a_n|$ gives $\sum a_n$.`],
      ['Worked Transfer Chain', S`The alternating harmonic series sums to $\ln 2$. Taking two positive terms for each negative one gives $\tfrac32 \ln 2$: same terms, new order, new sum.`],
      ['Check and Extend', S`Conditional convergence means the positive terms alone and the negative terms alone each diverge. That supply is what lets you steer the sum.`]
    ]),
    cliffhanger: next('Put a variable in the terms and each value of x gives its own series. For which x does it converge?', 'calculus2', 'power-series', 'Continue to Power Series'),
    fadedExamples: [
      faded('easy', S`Apply the ratio test to $\sum n/4^n$.`, [
        given(S`$\dfrac{a_{n+1}}{a_n} = \dfrac{n+1}{4n}$.`),
        blank(S`Enter the limit of the ratio.`, '1/4', S`$\tfrac{n+1}{n} \to 1$.`, 'Divide by n.'),
        blank(S`Does it converge? Enter yes or no.`, 'yes', S`The limit is below $1$.`, 'Compare with 1.')
      ], 'Exponential decay beats the factor n.'),
      faded('medium', S`Bound the tail of $\sum 1/n^2$ after $20$ terms.`, [
        given(S`$R_{20} \le \int_{20}^\infty x^{-2}dx$.`),
        blank(S`Enter the upper bound.`, 0.05, S`$1/20 = 0.05$.`, 'The integral is $1/N$.'),
        blank(S`Enter the lower bound to 4 decimal places.`, 0.0476, S`$1/21 \approx 0.0476$.`, 'Start the integral at N + 1.')
      ], 'The tail is trapped in a narrow band.')
    ],
    stepBuilder: [builder('medium', S`Order the classification of $\sum (-1)^n n/(n^2+1)$.`, [
      'Check that the terms tend to zero.',
      S`Test $\sum n/(n^2+1)$ by limit comparison with $1/n$: it diverges.`,
      S`Show $x/(x^2+1)$ decreases for $x \gt 1$.`,
      'Apply the alternating series test.',
      'Conclude conditional convergence.'
    ], 'Absolute values first, then the signed series.')],
    matching: [match('Match each term to the test that settles it fastest:', [
      [S`$5^n/n!$`, 'Ratio test'], [S`$(n/(2n+1))^n$`, 'Root test'], [S`$(3n+1)/(n^3+2)$`, 'Limit comparison'], [S`$n/(n+7)$`, 'Term test']
    ])],
    freeResponse: [
      num('easy', S`Find $\sum_{n=0}^\infty 3/4^n$.`, 4, 0.001, () => 3 / (1 - 1 / 4), 'This is geometric.', S`$3/(1 - 1/4) = 4$.`),
      num('easy', S`A series has partial sums $s_N = 5 - \dfrac{2}{N}$ for $N \ge 1$. Enter its fourth term $a_4$, to 4 decimal places.`, 0.1667, 0.00005, () => (5 - 2 / 4) - (5 - 2 / 3), 'A term is the difference of two neighboring partial sums.', S`$a_4 = s_4 - s_3 = 4.5 - 4.3333 = 0.1667$. The series converges to $5$.`),
      num('easy', S`Enter the ratio test limit for $\sum n^2/3^n$, to 4 decimal places.`, 0.3333, 0.00005, () => ((1e8 + 1) / 1e8) ** 2 / 3, S`Simplify $a_{n+1}/a_n$.`, S`The limit is $1/3$, so it converges.`),
      num('medium', S`Enter the root test limit for $\sum \left(\dfrac{2n}{3n+1}\right)^n$, to 4 decimal places.`, 0.6667, 0.00005, () => 2e7 / (3e7 + 1), 'The nth root removes the power.', S`$2n/(3n+1) \to 2/3$.`),
      num('medium', S`Find $\sum_{n=2}^\infty \left(\dfrac{1}{n-1} - \dfrac{1}{n+1}\right)$.`, 1.5, 0.001, () => 1 + 1 / 2 - 1 / 1e7 - 1 / (1e7 + 1), 'Write several terms and see what survives.', S`Only $1 + \tfrac12$ remains.`),
      num('medium', S`Find $L = \lim a_n/(1/n^2)$ for $a_n = \dfrac{3n+1}{n^3+5}$.`, 3, 0.001, () => ((3e6 + 1) * 1e12) / (1e18 + 5), 'Multiply out.', S`$L = 3$, so the series converges with $\sum 1/n^2$.`),
      num('medium', S`For $\sum (-1)^{n+1}/n^2$, find $s_4$ to 4 decimal places.`, 0.7986, 0.00005, () => 1 - 1 / 4 + 1 / 9 - 1 / 16, 'Add four terms.', S`$s_4 \approx 0.7986$, within $1/25 = 0.04$ of the sum.`),
      { difficulty: 'hard', question: 'Use the alternating series bound for $\\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1}}{n}$. What is the smallest $N$ for which it guarantees $|R_N| \\le 0.001$?', accept: [999], placeholder: 'Number', hint: '<p>The first term that you leave out bounds the error.</p>', explanation: 'The bound is the first term left out: $|R_N| \\le \\frac{1}{N+1}$. The condition $\\frac{1}{N+1} \\le 0.001$ gives $N + 1 \\ge 1000$, so $N = 999$.' },
      num('hard', S`Using $R_N \le \int_N^\infty x^{-2}dx$, find the smallest $N$ guaranteeing a tail at most $0.01$ for $\sum 1/n^2$.`, 100, 0.001, () => Math.round(1 / 0.01), 'The integral equals $1/N$.', S`$1/N \le 0.01$.`),
      num('hard', S`Find the tail $\sum_{n=5}^\infty (1/3)^n$, to 5 decimal places.`, 0.00617, 0.000005, () => (1 / 3) ** 5 / (1 - 1 / 3), 'Factor out the first term.', S`$(1/3)^5 \cdot \tfrac32 = 1/162$.`),
      num('hard', S`The series $\sum_{n=1}^\infty \dfrac{\sqrt{n+1} - \sqrt{n}}{n^p}$ converges exactly when $p \gt p_0$. Enter $p_0$.`, 0.5, 0.001, () => { const gap = n => 1 / (Math.sqrt(n + 1) + Math.sqrt(n)); return 1 - Math.log2(gap(1e8) / gap(2e8)); }, 'Multiply by the conjugate to see how fast the top shrinks.', S`The top equals $\dfrac{1}{\sqrt{n+1} + \sqrt{n}}$, which behaves like $\tfrac12 n^{-1/2}$. The terms behave like $\tfrac12 n^{-(p + 1/2)}$, so you need $p + \tfrac12 \gt 1$.`),
      num('hard', S`Enter the ratio test limit for $\sum n!/n^n$, to 4 decimal places.`, 0.3679, 0.00005, () => Math.exp(-1e7 * Math.log1p(1e-7)), S`The ratio is $(n/(n+1))^n$.`, S`It tends to $1/e \approx 0.3679$, so the series converges.`)
    ],
    exercises: [
      mc('easy', S`Which settles $\sum \dfrac{n+1}{3n+2}$ fastest?`, ['Ratio test', 'Term test', 'Integral test', 'Alternating series test'], 1, 'Find the limit of the terms.', S`Terms tend to $1/3$, so it diverges.`, [S`The ratio limit is 1.`, 'Integration is unnecessary work.', 'The terms do not alternate.']),
      mc('easy', S`The ratio test on $\sum 1/n^5$`, ['shows convergence', 'shows divergence', 'shows conditional convergence', 'is inconclusive'], 3, 'Compute the limit of the ratio.', 'The limit is 1.', ['The series converges, but not by this test.', 'It converges.', 'The terms are positive.']),
      mc('medium', S`$\sum (-1)^n/n^{2}$ is`, ['absolutely convergent', 'conditionally convergent', 'divergent', 'convergent only if rearranged'], 0, 'Test the absolute values.', S`$\sum 1/n^2$ converges.`, ['Conditional needs the absolute series to diverge.', 'Absolute convergence rules this out.', 'No rearrangement is needed.']),
      mc('medium', S`Error check: "$1/(n^2) \le 1/n$ and $\sum 1/n$ diverges, so $\sum 1/n^2$ diverges." What is wrong?`, ['The inequality is false', 'The terms are not positive', 'A bound above by a divergent series says nothing', 'Comparison needs equality'], 2, 'Recall the two legal directions.', 'Divergence needs a bound from below.', ['The inequality is true.', 'They are positive.', 'Inequalities are allowed.']),
      mc('hard', S`Does the alternating series test apply to $b_n = \dfrac{2 + (-1)^n}{n}$ in $\sum (-1)^n b_n$?`, [S`Yes, since $b_n \to 0$`, S`Yes, since $b_n \gt 0$`, S`No, since $b_n$ does not tend to $0$`, S`No, $b_n$ is not eventually decreasing`], 3, 'Write consecutive terms.', S`The values jump between $3/n$ and $1/n$. In fact the series is $\sum (2(-1)^n + 1)/n$, which diverges.`, ['A limit of zero is one of two conditions.', 'Positivity is not enough.', 'They do tend to zero.']),
      mc('hard', S`Which is true of $\sum \dfrac{1}{n (\ln n)^2}$ from $n = 2$?`, ['Converges by the integral test', 'Diverges because terms exceed $1/n^{2}$', 'Ratio test proves convergence', 'Diverges like the harmonic series'], 0, S`Substitute $u = \ln x$.`, S`$\int du/u^2$ converges.`, ['Being larger than a convergent series proves nothing.', 'The ratio limit is 1.', 'The logarithm squared is enough to converge.'])
    ],
    multiPart: [
      multi('hard', S`Study $\sum_{n=1}^\infty (-1)^{n+1}/\sqrt{n}$.`, [
        part(S`Enter $p$ for the series of absolute values.`, 0.5, 0.001, () => 1 / 2, S`$1/\sqrt n = n^{-1/2}$, so that series diverges.`),
        part(S`Enter $\lim b_n$.`, 0, 0.001, () => 1 / Math.sqrt(1e8), 'The terms decay.'),
        part(S`Enter the bound $b_{N+1}$ for $N = 99$.`, 0.1, 0.001, () => 1 / Math.sqrt(100), S`$1/\sqrt{100}$.`),
        part(S`Check the cost: enter the smallest $N$ with bound at most $0.01$.`, 9999, 0.001, () => Math.round((1 / 0.01) ** 2) - 1, S`$N + 1 \ge 10000$.`)
      ], 'Conditional convergence, and very slow.'),
      multi('hard', S`Estimate $S = \sum 1/n^4$ with five terms.`, [
        part(S`Enter $s_5$ to 5 decimal places.`, 1.08035, 0.000005, () => [1, 2, 3, 4, 5].reduce((s, n) => s + n ** -4, 0), 'Add five terms.'),
        part(S`Enter the lower tail bound $\int_6^\infty x^{-4}dx$ to 5 decimal places.`, 0.00154, 0.000005, () => 1 / (3 * 6 ** 3), S`$1/(3 \cdot 216)$.`),
        part(S`Enter the upper tail bound $\int_5^\infty x^{-4}dx$ to 5 decimal places.`, 0.00267, 0.000005, () => 1 / (3 * 5 ** 3), S`$1/375$.`),
        part(S`Check: the known value is $\pi^4/90$. Enter it to 5 decimal places.`, 1.08232, 0.000005, () => Math.PI ** 4 / 90, S`It lies between $1.08190$ and $1.08302$.`)
      ], 'A partial sum plus tail bounds gives a certified interval.')
    ],
    strategySelect: [
      pick('medium', S`Which test should you try for $\sum \dfrac{2^n n!}{(2n)!}$?`, ['Ratio test', 'Integral test', 'Term test only', 'p-series comparison'], 0, 'Factorials cancel in ratios.', ['A factorial has no convenient integral here.', 'The terms tend to zero, so it decides nothing.', 'The decay is far faster than any power.']),
      pick('hard', S`For $\sum \sin(1/n)$, which plan works?`, ['Ratio test', 'Term test', 'Limit comparison with $1/n$', 'Alternating series test'], 2, S`$\sin(1/n)/(1/n) \to 1$.`, [S`The ratio limit is 1.`, 'The terms tend to zero.', 'All terms are positive.'])
    ],
    flashCards: [
      card('define', 'What is conditional convergence?', S`$\sum a_n$ converges while $\sum |a_n|$ diverges.`),
      card('how', 'What test fits factorials?', 'The ratio test.'),
      card('how', 'What test fits rational terms?', 'Limit comparison with the leading power.'),
      card('why', 'Why is a zero limit of terms not enough?', 'The harmonic series has terms tending to zero and still diverges.'),
      card('define', 'State the alternating remainder bound.', S`$|R_N| \le b_{N+1}$ when $b_n$ decreases to $0$.`)
    ],
    verificationHabits: [
      habit('Failure condition', 'Confirm positivity before comparing and monotonicity before using the alternating or integral tests.'),
      habit('Special value', 'Compute a few partial sums and see whether they behave as predicted.'),
      habit('Order of magnitude', 'Compare the decay of the term with $1/n$.'),
      habit('Limiting case', S`For terms like $1/n^p$, your method must change its verdict as $p$ crosses $1$.`)
    ],
    counterexamples: [
      counter('A convergent series stays the same sum in any order.', S`The alternating harmonic series gives $\ln 2$, but two positives per negative give $\tfrac32\ln 2$.`, 'Order independence requires absolute convergence.'),
      counter(S`If $a_n \to 0$ with alternating signs, the series converges.`, S`In $1 - 1 + \tfrac12 - \tfrac14 + \tfrac13 - \tfrac19 + \cdots$ the terms tend to zero and the signs alternate. The positive terms sum to infinity and the negative ones to a finite number, so the series diverges.`, 'The magnitudes must decrease.')
    ]
  }, { after: 'series-convergence' });

  add('calculus2', {
    id: 'power-series',
    title: 'Power Series & Taylor Remainders',
    description: 'Find where a power series converges, differentiate and integrate it term by term, build new series, and control the error.',
    intuitionLab: false,
    foundationRefs: [ref('calculus2', 'choosing-convergence-tests', 'Supplies the ratio test and endpoint tests.'), ref('calculus-2', 'taylor-series', 'Introduces Taylor coefficients and the standard series.')],
    prereqRecap: [recap('Geometric series', S`$\sum_{n\ge0} r^n = 1/(1-r)$ for $|r| \lt 1$.`), recap('Ratio test', S`$\lim |a_{n+1}/a_n| \lt 1$ gives absolute convergence.`), recap('Taylor coefficient', S`$f^{(n)}(a)/n!$.`)],
    hook: hook('Puzzle: a formula that stops working', S`The sum $1 + x + x^2 + \cdots$ equals $1/(1-x)$ at $x = 0.5$. At $x = 2$ the right side is $-1$ while the left side runs off to infinity. The formula on the right still makes sense there. Why does the series give up, and where exactly?`),
    whyExists: why('Power series turn difficult functions into endless polynomials that you can add, differentiate, and integrate.', 'Why track the interval?', 'A power series is only meaningful where it converges. Outside that set the algebra produces nonsense, so the interval is part of the answer.'),
    concept: html(S`
<h4>Radius</h4>
<p>A power series centered at $c$ is $\sum a_n (x-c)^n$. There is a number $R$ with $0 \le R \le \infty$, the <strong>radius</strong>, such that the series converges absolutely when $|x-c| \lt R$ and diverges when $|x-c| \gt R$. Usually the ratio or root test finds $R$. For $\sum \frac{(x-2)^n}{n\,3^n}$ the ratio tends to $|x-2|/3$, so $R = 3$.</p>
<h4>Endpoints</h4>
<p>At $|x-c| = R$ anything can happen, so test each end separately. At $x = 5$ the series is $\sum 1/n$, which diverges. At $x = -1$ it is $\sum (-1)^n/n$, which converges. The interval is $[-1, 5)$.</p>
<h4>Term-by-term calculus</h4>
<p>Inside $|x-c| \lt R$, the sum $f$ is differentiable, and</p>
<p>$$f'(x) = \sum n a_n (x-c)^{n-1}, \qquad \int f = C + \sum \frac{a_n}{n+1}(x-c)^{n+1}.$$</p>
<p>Both new series have the same radius. Endpoint behavior can change. These moves are special to power series; general series of functions need extra conditions. If the integrated series converges at an endpoint and the function is continuous there, the equality extends to it (Abel's theorem).</p>
<h4>New series from known ones</h4>
<p><strong>Substitute:</strong> $\frac{1}{1+x^2} = \sum (-1)^n x^{2n}$ for $|x| \lt 1$. <strong>Integrate:</strong> $\arctan x = x - \frac{x^3}{3} + \frac{x^5}{5} - \cdots$, also valid at $x = \pm 1$. At $x = 1$ this gives $\pi/4$. <strong>Differentiate:</strong> $\frac{1}{(1-x)^2} = \sum (n+1)x^n$. <strong>Multiply:</strong> $x e^x = \sum x^{n+1}/n!$.</p>
<p>A power series representation at a center is unique, so any legal route gives the Taylor series.</p>
<h4>The Taylor remainder</h4>
<p>Let $P_n$ be the degree $n$ Taylor polynomial at $a$. If $f^{(n+1)}$ exists on the interval between $a$ and $x$ (with $f^{(n)}$ continuous up to the ends), then for some $z$ between</p>
<p>$$f(x) - P_n(x) = \frac{f^{(n+1)}(z)}{(n+1)!}(x-a)^{n+1}.$$</p>
<p>If $|f^{(n+1)}| \le M$ there, the error is at most $M|x-a|^{n+1}/(n+1)!$. The Taylor series equals $f(x)$ exactly when this remainder tends to $0$. For $e^x$, $\sin x$, and $\cos x$ it does at every $x$. For $e^{-1/x^2}$ (with value $0$ at $0$) it does not: all Taylor coefficients are zero.</p>
<h4>Using it</h4>
<p>To compute $\int_0^{0.5} e^{-x^2}dx$, integrate $1 - x^2 + x^4/2 - \cdots$ and get $0.5 - 0.04167 + 0.00313 = 0.46146$. The terms alternate and decrease, so the error is below the next term, $0.00019$.</p>
<h4>Choosing the center</h4>
<p>A series is most accurate near its center, where powers of $x - c$ are small. To estimate $\sqrt{26}$, center at $25$, not at $0$, where the square root has no Taylor series at all. The distance from the center also controls how many terms you need: at $x = 0.1$ a sine estimate needs two terms for six correct places, while at $x = 3$ it needs many more. Pick a center where you know the derivatives exactly.</p>`),
    definition: S`A power series $\sum a_n(x-c)^n$ defines a function on its interval of convergence, the set of $x$ where it converges.`,
    formalDefinitions: [
      term('Radius of convergence', S`$R \in [0, \infty]$`, S`The series converges absolutely for $|x-c| \lt R$ and diverges for $|x-c| \gt R$. The endpoints are not decided by $R$.`),
      term('Ratio formula', S`$R = \lim |a_n/a_{n+1}|$`, S`Valid when $a_n \ne 0$ eventually and this limit exists in $[0,\infty]$. With missing powers, apply the ratio test to the whole terms.`),
      term('Term-by-term calculus', S`$f' = \sum n a_n (x-c)^{n-1}$`, S`For $|x-c| \lt R$ with $R \gt 0$, $f$ may be differentiated and integrated term by term, with the same radius.`),
      term('Lagrange remainder', S`$R_n = \frac{f^{(n+1)}(z)}{(n+1)!}(x-a)^{n+1}$`, S`Requires $f^{(n)}$ continuous on the closed interval between $a$ and $x$ and $f^{(n+1)}$ defined inside it.`)
    ],
    examples: [
      example('Interval of convergence', S`Find the interval for $\sum \dfrac{x^n}{\sqrt{n}\,2^n}$, $n \ge 1$.`, [
        step('Ratio', S`$|a_{n+1}x^{n+1}/(a_n x^n)| \to |x|/2$, so $R = 2$.`, S`The factor $\sqrt{n/(n+1)}$ tends to 1.`),
        step('Right end', S`$x = 2$ gives $\sum 1/\sqrt n$, divergent.`, 'A p-series with p below 1.'),
        step('Left end', S`$x = -2$ gives $\sum (-1)^n/\sqrt n$, convergent. The interval is $[-2, 2)$.`, 'The alternating test applies.')
      ]),
      example('Summing a numerical series', S`Find $\sum_{n=1}^\infty n/2^n$.`, [
        step('Start from geometric', S`$\sum x^n = 1/(1-x)$.`, 'Differentiation will produce the factor n.'),
        step('Differentiate and multiply by x', S`$\sum n x^n = x/(1-x)^2$ for $|x| \lt 1$.`, 'Term-by-term calculus is legal inside the radius.'),
        step('Substitute', S`At $x = 1/2$ the sum is $2$.`, 'The point is inside the interval.')
      ]),
      example('Guaranteed accuracy', S`Which degree approximates $e$ within $0.001$ using the series at $0$?`, [
        step('Bound', S`$|R_n(1)| \le 3/(n+1)!$ since $e^z \le 3$ on $[0,1]$.`, 'A crude bound on the derivative is enough.'),
        step('Solve', S`$(n+1)! \ge 3000$, and $7! = 5040$, so $n = 6$.`, 'Choose the smallest n that satisfies it.')
      ])
    ],
    abstraction: html(S`<p>In the complex plane, the radius is the distance from the center to the nearest singularity. That explains why $1/(1+x^2)$, smooth on the real line, has radius 1: it blows up at $x = \pm i$.</p>`),
    stuckGuide: stuck('Power series strategy', ['Find the center first.', 'Use the ratio test on the full term, including the power of x.', 'Test both endpoints one at a time.', 'For a new function, look for a geometric, exponential, or trigonometric series to modify.', 'For error, use the alternating bound if it applies, otherwise Lagrange.']),
    selfStudyGuide: study('Endless polynomials with limits', 'State the interval with every series.',
      'Find intervals, build series, and bound errors.',
      'Ratio test, endpoint tests, algebra on known series, remainder bound.',
      S`$\sum n! x^n$ converges only at $0$; $\sum x^n/n!$ converges everywhere. Most cases lie between.`,
      'Outside the radius the series is meaningless, and a Taylor series can converge to the wrong function.'),
    universityWalkthrough: walk('From series to solutions', 'Coefficients can be unknowns.', [
      ['Core Argument', S`To solve $y' = y$ with $y(0) = 1$, set $y = \sum a_n x^n$. Matching powers gives $(n+1)a_{n+1} = a_n$, so $a_n = 1/n!$.`],
      ['Worked Transfer Chain', S`Relativistic kinetic energy $mc^2(1/\sqrt{1-\beta^2} - 1)$ expands as $mc^2(\beta^2/2 + 3\beta^4/8 + \cdots)$ for $|\beta| \lt 1$. The first term is $mv^2/2$.`],
      ['Check and Extend', S`Differentiate the sine series and compare with cosine: the radius and the identity both survive.`]
    ]),
    cliffhanger: next('Series rebuild functions from local data. Integrals measure whole shapes: how do you find volumes and arc lengths?', 'calculus2', 'applications-integrals', 'Continue to Applications of Integrals'),
    fadedExamples: [
      faded('easy', S`Find the radius of $\sum x^n/5^n$.`, [
        given(S`This is geometric with ratio $x/5$.`),
        blank(S`Enter $R$.`, 5, S`$|x/5| \lt 1$.`, 'Solve the inequality.'),
        blank(S`Enter the sum at $x = 1$ as a fraction.`, '5/4', S`$1/(1 - 1/5)$.`, 'Use the geometric formula.')
      ], 'The interval is (-5, 5).'),
      faded('medium', S`Build a series for $\ln(1+x)$.`, [
        given(S`$\dfrac{1}{1+x} = 1 - x + x^2 - \cdots$ for $|x| \lt 1$.`),
        blank(S`Integrate. Enter the coefficient of $x^3$.`, '1/3', S`$\int x^2 = x^3/3$, with a plus sign.`, 'Integrate the x squared term.'),
        blank(S`Enter the constant term.`, 0, S`$\ln 1 = 0$.`, 'Evaluate at x = 0.')
      ], 'Integration turned a geometric series into a logarithm.')
    ],
    stepBuilder: [builder('medium', S`Order the construction of a series for $\arctan x$.`, [
      S`Start with $1/(1-u) = \sum u^n$.`,
      S`Substitute $u = -x^2$, valid for $|x| \lt 1$.`,
      'Integrate term by term from 0.',
      S`Use $\arctan 0 = 0$ to fix the constant.`,
      'Test the endpoints, where the alternating series converges.'
    ], 'Substitute, integrate, then check the edges.')],
    matching: [match('Match each function to its series:', [
      [S`$1/(1-x)$`, S`$\sum x^n$`], [S`$e^x$`, S`$\sum x^n/n!$`], [S`$\cos x$`, S`$\sum (-1)^n x^{2n}/(2n)!$`], [S`$\ln(1+x)$`, S`$\sum (-1)^{n+1} x^n/n$`]
    ])],
    freeResponse: [
      num('easy', S`Find the radius of convergence of $\sum n^2 (x+4)^n/7^n$.`, 7, 0.001, () => 7 * (1e8 / (1e8 + 1)) ** 2, 'Apply the ratio test.', S`The ratio tends to $|x+4|/7$, so $R = 7$. The factor $n^2$ does not change the radius.`),
      num('easy', S`A power series centered at $6$ converges at $x = 1$ and diverges at $x = 11$. Enter its radius of convergence.`, 5, 0.001, () => { const atLeast = Math.abs(1 - 6), atMost = Math.abs(11 - 6); return atLeast === atMost ? atLeast : NaN; }, 'Measure both points from the center.', S`Convergence at distance $5$ gives $R \ge 5$. Divergence at distance $5$ gives $R \le 5$.`),
      num('easy', S`Find the radius of convergence of $\sum n!\,x^n$.`, 0, 0.001, () => 1 / (1e8 + 1), S`The ratio is $(n+1)|x|$.`, S`It diverges for every $x \ne 0$, so $R = 0$.`),
      { difficulty: 'medium', question: 'Find the radius of convergence of $\\sum_{n=0}^{\\infty} \\frac{x^{2n}}{4^n}$.', accept: [2], placeholder: 'Number', hint: '<p>The common ratio is $x^2$ divided by a number.</p>', explanation: 'The series is geometric with ratio $\\frac{x^2}{4}$. It converges when $x^2 \\lt 4$, so the radius is $2$.' },
      num('medium', S`Enter the coefficient of $x^3$ in the series of $1/(1-x)^2$.`, 4, 0.001, () => 3 + 1, 'Differentiate the geometric series.', S`The coefficient of $x^n$ is $n+1$.`),
      num('medium', S`Enter the coefficient of $x^6$ in the series of $e^{-x^2}$, to 4 decimal places.`, -0.1667, 0.00005, () => -1 / (1 * 2 * 3), S`Substitute $-x^2$ into $e^u$.`, S`$(-x^2)^3/3! = -x^6/6$.`),
      num('medium', S`Use three terms of $\ln(1+x)$ to estimate $\ln 1.5$, to 4 decimal places.`, 0.4167, 0.00005, () => 0.5 - 0.5 ** 2 / 2 + 0.5 ** 3 / 3, S`$x = 0.5$.`, S`$0.5 - 0.125 + 0.0417 = 0.4167$; the true value is $0.4055$.`),
      { difficulty: 'medium', question: 'Recognize the function and find $\\sum_{n=0}^\\infty \\dfrac{(-1)^n (\\pi/3)^{2n}}{(2n)!}$. Give 3 decimals.', accept: [0.5], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Which standard series has only even powers and alternating signs?</p>', explanation: 'It is the cosine series at $x = \\pi/3$, so the sum is $\\cos(\\pi/3) = 0.5$.' },
      num('hard', S`Evaluate the Lagrange bound $e^{0.5}(0.5)^4/4!$ for $P_3$ of $e^x$ at $x = 0.5$, to 4 decimal places.`, 0.0043, 0.00005, () => (Math.exp(0.5) * 0.5 ** 4) / 24, 'The largest derivative is at the right end.', S`About $0.0043$. The actual error is $0.0029$.`),
      num('hard', S`Every derivative of $\cos x$ is at most $1$ in size. Using $|R_n(2)| \le 2^{n+1}/(n+1)!$ for the series at $0$, find the smallest $n$ that guarantees an error at most $0.01$ at $x = 2$.`, 7, 0.001, () => { let n = 0, bound = 2; while (bound > 0.01) { n++; bound *= 2 / (n + 1); } return n; }, S`Compute the bound for $n = 5, 6, 7$.`, S`The bound is $0.0254$ at $n = 6$ and $0.0063$ at $n = 7$.`),
      num('hard', S`Estimate $\int_0^1 \sin(x^2)\,dx$ with the first two nonzero terms of the series, to 4 decimal places.`, 0.3095, 0.00005, () => simpson(x => x * x - x ** 6 / 6, 0, 1), S`Substitute $x^2$ into the sine series before you integrate.`, S`$\int_0^1 (x^2 - x^6/6)\,dx = \tfrac13 - \tfrac{1}{42} \approx 0.3095$. The terms alternate and shrink, so the error is below $\tfrac{1}{1320} \approx 0.0008$.`),
      { difficulty: 'hard', question: 'Find $\\lim_{x \\to 0} \\dfrac{e^{2x} - 1 - 2 x - 2 x^2}{x^3}$ from the series.', accept: ['4/3'], placeholder: 'e.g. 7/5', hint: '<p>Expand the exponential up to the cube.</p>', explanation: 'The terms of $e^{2x}$ up to the square cancel. The first term left is $\\frac{(2x)^3}{6}$, so the limit is $\\frac{4}{3}$.' }
    ],
    exercises: [
      mc('easy', S`The interval of convergence of $\sum x^n$ is`, [S`$[-1, 1]$`, S`$[-1, 1)$`, S`$(-1, 1)$`, 'all real x'], 2, 'Test both ends.', S`At $\pm 1$ the terms do not tend to zero.`, ['Both ends diverge.', 'The left end also diverges.', S`It diverges for $|x| \ge 1$.`]),
      mc('easy', S`Inside the radius, the derivative of a power series`, ['has the same radius', 'has a smaller radius', 'always has radius 1', 'may not exist'], 0, 'Differentiation keeps the radius.', 'The factor n does not change the exponential rate.', ['The radius does not shrink.', 'The radius depends on the coefficients.', 'It exists inside the radius.']),
      mc('medium', S`A power series centered at $0$ converges at $x = 3$. It must converge absolutely at`, [S`$x = 4$`, S`$x = -2$`, S`$x = -3$`, S`every $x$`], 1, S`The radius is at least $3$.`, S`$|-2| \lt 3 \le R$.`, ['Points farther out are not covered.', 'At the same distance, absolute convergence is not promised.', 'R could be exactly 3.']),
      mc('medium', S`Error check: a student writes $\dfrac{1}{1-3x} = \sum 3x^n$ for $|x| \lt 1$. The correct statement is`, [S`$\sum 3x^n$, $|x| \lt 1/3$`, S`$\sum (x/3)^n$, $|x| \lt 3$`, S`$\sum 3^n x$, $|x| \lt 1/3$`, S`$\sum (3x)^n$, $|x| \lt 1/3$`], 3, 'Substitute the whole expression.', S`$u = 3x$ with $|u| \lt 1$.`, ['Only x is raised, so the 3 is not.', 'That is $1/(1 - x/3)$.', 'The exponent belongs to x too.']),
      mc('hard', S`A function has derivatives of all orders at $0$. Its Taylor series`, ['always equals the function', 'always diverges away from 0', 'has radius at least 1', 'may converge to a different function'], 3, S`Recall $e^{-1/x^2}$.`, 'Equality needs the remainder to vanish.', [S`$e^{-1/x^2}$ is a counterexample.`, 'Many converge everywhere.', 'The radius can be 0.']),
      mc('hard', S`The radius of the series of $1/(4+x^2)$ about $0$ is`, ['4', '2', S`$\infty$, since the function never blows up on the real line`, '1'], 1, S`Write $\tfrac14 \cdot 1/(1 + x^2/4)$.`, S`$x^2/4 \lt 1$.`, [S`The condition is $x^2 \lt 4$. Take the square root to bound $|x|$.`, 'Complex zeros of the denominator limit the radius.', 'Rescaling changes the radius from 1.'])
    ],
    multiPart: [
      multi('hard', S`Compute $\arctan$ by series.`, [
        part(S`Enter the coefficient of $x^5$ in $\arctan x$.`, 0.2, 0.001, () => 1 / 5, S`$x - x^3/3 + x^5/5$.`),
        part(S`Estimate $\arctan 0.5$ with three terms, to 4 decimal places.`, 0.4646, 0.00005, () => 0.5 - 0.5 ** 3 / 3 + 0.5 ** 5 / 5, S`$0.5 - 0.04167 + 0.00625$.`),
        part(S`Enter the next-term error bound, to 4 decimal places.`, 0.0011, 0.00005, () => 0.5 ** 7 / 7, S`$0.5^7/7$.`),
        part(S`Check: enter $\arctan 0.5$ in radians, to 4 decimal places.`, 0.4636, 0.00005, () => Math.atan(0.5), S`The estimate is off by about $0.0009$, within the bound.`)
      ], 'A geometric series produced an inverse tangent with a certified error.'),
      multi('hard', S`Analyze $\sum_{n\ge1} (x+1)^n/n^2$.`, [
        part(S`Enter the center.`, -1, 0.001, () => -1, S`$x + 1 = x - (-1)$.`),
        part(S`Enter $R$.`, 1, 0.001, () => (1e7 + 1) ** 2 / 1e14, S`$n^2/(n+1)^2 \to 1$.`),
        part(S`Enter the right endpoint.`, 0, 0.001, () => -1 + 1, S`It converges there as $\sum 1/n^2$.`),
        part(S`Check the left endpoint: enter $s_2$ of the series at $x = -2$.`, -0.75, 0.001, () => -1 + 1 / 4, S`The series converges absolutely, so the interval is $[-2, 0]$.`)
      ], 'Both endpoints belong to the interval.')
    ],
    strategySelect: [
      pick('medium', S`You need a series for $x^2 \sin(x^3)$. What is most efficient?`, ['Differentiate the product repeatedly at 0', 'Use the ratio test first', 'Integrate the cosine series of x²', 'Substitute x³ into the sine series and multiply by x²'], 3, 'Reuse a known series.', ['That works but takes many derivatives.', 'The ratio test finds radii, not series.', 'That builds a different function.']),
      pick('hard', S`You must bound the error of $\cos 0.3 \approx 1 - 0.3^2/2$. Which tool is simplest?`, ['Integral remainder for positive series', 'Alternating series bound, the next term', 'Ratio test', 'Numerical integration'], 1, 'The terms alternate and decrease.', ['The series is not positive.', 'It gives no error size.', 'No integral is being approximated.'])
    ],
    flashCards: [
      card('define', 'What is the radius of convergence?', S`The $R$ with absolute convergence for $|x-c| \lt R$ and divergence for $|x-c| \gt R$.`),
      card('how', 'How do you find the interval?', 'Find R, then test both endpoints.'),
      card('how', 'Name four ways to build a series from a known one.', 'Substitute, multiply, differentiate, integrate.'),
      card('why', 'When does a Taylor series equal its function?', 'When the remainder tends to zero.'),
      card('define', 'State the Lagrange error bound.', S`$|R_n| \le M|x-a|^{n+1}/(n+1)!$ with $|f^{(n+1)}| \le M$ between $a$ and $x$.`)
    ],
    verificationHabits: [
      habit('Special value', 'Set x equal to the center: only the constant term survives.'),
      habit('Domain', 'Reject values outside the interval before substituting.'),
      habit('Symmetry', 'Even functions have only even powers; odd functions only odd powers.'),
      habit('Limiting case', 'The first terms must match the small-x behavior.')
    ],
    counterexamples: [
      counter('A series and its derivative converge on the same interval, endpoints included.', S`$\sum x^n/n$ converges at $x = -1$. Its derivative $\sum x^{n-1}$ does not.`, 'The radius is preserved; endpoints are not.'),
      counter('A smooth function equals its Taylor series near the center.', S`$f(x) = e^{-1/x^2}$, $f(0) = 0$, has a zero Taylor series but $f(x) \gt 0$ for $x \ne 0$.`, 'The remainder must tend to zero.')
    ]
  }, { after: 'choosing-convergence-tests' });

})();
