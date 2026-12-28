/* Deeper practice for calculus2. */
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

  /* Numerical checks: Simpson quadrature, partial sums, and Runge-Kutta steps. */
  const quad = (f, a, b, n = 2000) => {
    const h = (b - a) / n;
    let sum = f(a) + f(b);
    for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
    return sum * h / 3;
  };
  const series = (term, from, to) => {
    let sum = 0;
    for (let n = from; n <= to; n++) sum += term(n);
    return sum;
  };
  const rk4 = (f, y0, t1, n = 2000) => {
    let y = y0, t = 0;
    const h = t1 / n;
    for (let i = 0; i < n; i++, t += h) {
      const a = f(t, y), b = f(t + h / 2, y + h * a / 2), c = f(t + h / 2, y + h * b / 2), d = f(t + h, y + h * c);
      y += h * (a + 2 * b + 2 * c + d) / 6;
    }
    return y;
  };
  const der = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

  window.DeepenContent.add('calculus2', {
    'integration-by-parts': {
      freeResponse: [
        F('hard', S`A drug leaves the blood so that its concentration is $c(t) = 5te^{-t/2}$ mg/L, $t$ in hours. Find the total exposure $\int_0^\infty c(t)\,dt$ in mg·h/L.`,
          20, 1e-5, () => quad(t => 5 * t * Math.exp(-t / 2), 0, 60, 6000),
          S`Integrate by parts with $u = t$.`,
          S`$5\int_0^\infty te^{-t/2}\,dt = 5 \cdot 4 = 20$. The boundary term vanishes because the exponential wins.`)
      ],
      multiPart: [
        MP('hard', S`Let $I_n = \int_0^1 x^n e^{x}\,dx$. Build a reduction formula.`, [
          P(S`Find $I_0$ to 4 decimals.`, 1.7183, 6e-5, () => quad(Math.exp, 0, 1), S`$I_0 = e - 1 \approx 1.7183$.`),
          P(S`Integration by parts gives $I_n = e - n I_{n-1}$. Find $I_1$.`, 1, 1e-6, () => quad(x => x * Math.exp(x), 0, 1), S`$I_1 = e - I_0 = 1$.`),
          P(S`Find $I_3$ to 4 decimals.`, 0.5634, 6e-5, () => quad(x => x ** 3 * Math.exp(x), 0, 1), S`$I_2 = e - 2$, so $I_3 = e - 3(e - 2) = 6 - 2e \approx 0.5634$.`),
          P(S`Check the trend: what is $\lim_{n \to \infty} I_n$?`, 0, 1e-6, () => quad(x => x ** 4000 * Math.exp(x), 0, 1, 40000) < 1e-3 ? 0 : 1, S`$0 < I_n < \frac{e}{n + 1}$, so $I_n \to 0$. A recursion that drifts from $0$ has lost accuracy.`)
        ], S`You derived a recursion and tested it against its limit.`)
      ],
      strategySelect: [
        Y('medium', S`For $\int x^3 e^{x^2}\,dx$, which plan is shortest?`,
          S`Substitute $w = x^2$, then integrate $we^w$ by parts`,
          [[S`Parts with $u = x^3$ and $dv = e^{x^2}\,dx$`, S`$dv$ has no elementary antiderivative.`],
            [S`Parts with $u = e^{x^2}$ three times`, S`The powers grow at each step and never terminate.`],
            [S`Partial fractions`, S`The integrand is not a rational function.`]], 3,
          S`$x^3\,dx = \frac{1}{2}w\,dw$, giving $\frac{1}{2}(w - 1)e^w$.`)
      ],
      flashCards: [
        K('define', S`State the parts formula and its source.`, S`$\int u\,dv = uv - \int v\,du$. It is the product rule, integrated.`),
        K('apply', S`How do you integrate $\ln x$ by parts?`, S`Take $u = \ln x$ and $dv = dx$, giving $x\ln x - x + C$.`),
        K('recognize', S`When does the original integral reappear?`, S`With products such as $e^x\cos x$. Apply parts twice and solve the equation for the integral.`)
      ],
      verificationHabits: [
        H('Special value', S`Differentiate the result and compare with the integrand at one point.`),
        H('Sign', S`A positive integrand over $a < b$ must give a positive value.`),
        H('Order of magnitude', S`Bound the integrand and multiply by the interval length.`)
      ],
      counterexamples: [
        X(S`Any choice of $u$ makes integration by parts simpler.`,
          S`For $\int xe^x\,dx$, taking $u = e^x$ gives $\frac{x^2}{2}e^x - \int \frac{x^2}{2}e^x\,dx$, which is harder.`,
          S`Choose $u$ so that $du$ is simpler and $v$ stays manageable.`),
        X(S`The boundary term $uv$ always vanishes at infinity.`,
          S`With $u = 1 - 1/x$ and $v = x$, the product $uv = x - 1$ grows without bound.`,
          S`Evaluate each boundary limit.`)
      ]
    },
    sequences: {
      freeResponse: [
        F('hard', S`A patient takes $100$ mg each day, and $40$% of the drug present remains a day later. Just after a dose, $a_{n+1} = 0.4a_n + 100$. What level does $a_n$ approach, in mg to 1 decimal?`,
          166.7, 0.06, () => { let a = 100; for (let i = 0; i < 200; i++) a = 0.4 * a + 100; return a; },
          S`A limit $L$ of the recursion satisfies $L = 0.4L + 100$.`,
          S`$L = \frac{100}{0.6} \approx 166.7$. The map shrinks distances by $0.4$, so the sequence converges.`)
      ],
      multiPart: [
        MP('hard', S`Study $a_1 = 1$, $a_{n+1} = \sqrt{2 + a_n}$.`, [
          P(S`Find $a_3$ to 4 decimals.`, 1.9319, 6e-5, () => Math.sqrt(2 + Math.sqrt(3)), S`$a_2 = \sqrt{3}$ and $a_3 = \sqrt{2 + \sqrt{3}} \approx 1.9319$.`),
          P(S`The sequence is increasing and bounded by $2$. What equation does the limit solve? Give its positive root.`, 2, 1e-6, () => { let a = 1; for (let i = 0; i < 100; i++) a = Math.sqrt(2 + a); return a; }, S`$L^2 = L + 2$ has roots $2$ and $-1$; terms are positive, so $L = 2$.`),
          P(S`Check the speed: estimate $\frac{2 - a_{n+1}}{2 - a_n}$ for large $n$.`, 0.25, 6e-3, () => { let a = 1; for (let i = 0; i < 6; i++) a = Math.sqrt(2 + a); return (2 - Math.sqrt(2 + a)) / (2 - a); }, S`The slope of $\sqrt{2 + x}$ at $2$ is $\frac{1}{4}$.`)
        ], S`You proved what the limit must be and how fast the terms approach it.`)
      ],
      strategySelect: [
        Y('medium', S`Which tool finds $\lim_{n \to \infty} \frac{\sin n}{n}$?`,
          S`The squeeze theorem with $-\frac{1}{n}$ and $\frac{1}{n}$`,
          [[S`The quotient of limits`, S`$\sin n$ has no limit, so the quotient law does not apply.`],
            [S`L'Hôpital's rule`, S`The form is not $\frac{0}{0}$ or $\frac{\infty}{\infty}$.`],
            [S`Declare divergence because $\sin n$ oscillates`, S`Bounded oscillation divided by $n$ dies out.`]], 1,
          S`$\left|\frac{\sin n}{n}\right| \le \frac{1}{n} \to 0$.`)
      ],
      flashCards: [
        K('define', S`What does $a_n \to L$ mean?`, S`For every $\varepsilon > 0$, all terms from some index on lie within $\varepsilon$ of $L$.`),
        K('why', S`Why does a bounded monotone sequence converge?`, S`Completeness of the real numbers: the terms approach the least upper bound, or greatest lower bound.`),
        K('apply', S`Order $\ln n$, $n^3$, $2^n$, $n!$ by growth.`, S`$\ln n$, then $n^3$, then $2^n$, then $n!$.`)
      ],
      verificationHabits: [
        H('Special value', S`Compute terms at $n = 10, 100, 1000$ and watch the trend.`),
        H('Failure condition', S`Prove a recursive limit exists before solving $L = f(L)$.`),
        H('Domain', S`Reject fixed points that the terms can never approach, such as negative values.`)
      ],
      counterexamples: [
        X(S`Every bounded sequence converges.`, S`$a_n = (-1)^n$ stays in $[-1, 1]$ and keeps jumping.`, S`Add monotonicity.`),
        X(S`If $a_{n+1} - a_n \to 0$, then $a_n$ converges.`, S`$a_n = \sqrt{n}$ has differences tending to $0$ and grows without bound.`, S`Small steps can add up to any distance.`)
      ]
    },
    'series-convergence': {
      freeResponse: [
        F('hard', S`A ball dropped from $2$ m rebounds to $\frac{3}{5}$ of its previous height each time. Find the total distance it travels, in meters.`,
          8, 1e-6, () => 2 + series(n => 2 * 2 * 0.6 ** n, 1, 200),
          S`Every height after the drop is covered twice.`,
          S`$2 + 2 \cdot \frac{1.2}{1 - 0.6} = 8$ m.`)
      ],
      strategySelect: [
        Y('hard', S`Which test settles $\sum_{n=2}^\infty \frac{1}{n\ln n}$?`,
          S`Integral test`,
          [[S`Ratio test`, S`The ratio tends to $1$, so the test is silent.`],
            [S`Comparison with $\sum 1/n^2$`, S`These terms are larger than $1/n^2$, and that direction proves nothing.`],
            [S`Divergence test`, S`The terms tend to $0$, so it gives no verdict.`]], 2,
          S`$\frac{1}{x\ln x}$ is positive, continuous, and decreasing for $x \ge 2$. Its integral $\int_2^b \frac{dx}{x\ln x} = \ln\ln b - \ln\ln 2$ grows without bound, so the series diverges.`)
      ],
      flashCards: [
        K('distinguish', S`Absolute and conditional convergence: what is the difference?`, S`Absolute: $\sum |a_n|$ converges. Conditional: $\sum a_n$ converges but $\sum |a_n|$ does not.`),
        K('apply', S`What are the hypotheses of the alternating series test?`, S`Signs alternate, the sizes eventually decrease, and they tend to $0$.`),
        K('why', S`Why is the ratio test silent for every $p$-series?`, S`The ratio $\left(\frac{n}{n+1}\right)^p$ tends to $1$ for every $p$.`)
      ],
      verificationHabits: [
        H('Failure condition', S`Check that the terms tend to $0$ before any other test.`),
        H('Domain', S`Confirm the sign condition: comparison and integral tests need nonnegative terms. The integral test also needs a continuous, decreasing function.`),
        H('Order of magnitude', S`Compare partial sums at two large cutoffs. Slow divergence can look settled, so treat this as a hint and use a test for proof.`),
        H('Special value', S`For a geometric series, the first one or two terms should already be close when $|r|$ is small.`)
      ],
      counterexamples: [
        X(S`Rearranging a convergent series never changes its sum.`,
          S`$1 - \frac{1}{2} + \frac{1}{3} - \cdots = \ln 2$, but taking one positive then two negative terms gives $\frac{1}{2}\ln 2$.`,
          S`Rearrangement is safe under absolute convergence.`),
        X(S`If $\sum a_n$ converges, then $\sum a_n^2$ converges.`,
          S`$a_n = \frac{(-1)^n}{\sqrt{n}}$ gives a convergent series, while $a_n^2 = \frac{1}{n}$ diverges.`,
          S`The claim holds for nonnegative terms.`)
      ]
    },
    'applications-integrals': {
      exercises: [
        M('easy', S`The region under $y = f(x) \ge 0$ on $[a,b]$ is revolved about the $x$-axis. What is its volume?`,
          S`$\int_a^b \pi [f(x)]^2\,dx$`,
          [[S`$\int_a^b f(x)\,dx$`, S`That is the area of the region, not a volume.`],
            [S`$\int_a^b 2\pi f(x)\,dx$`, S`A circumference times $dx$ gives no disk. Each slice has area $\pi r^2$.`],
            [S`$\pi\left[\int_a^b f(x)\,dx\right]^2$`, S`Square the radius of each slice before adding, not after.`]], 1,
          S`Each slice is a disk of radius $f(x)$.`, S`Add disk volumes $\pi r^2\,dx$.`),
        M('medium', S`The region under $y = f(x) \ge 0$ on $[a,b]$, with $a \ge 0$, is revolved about the $y$-axis. Which shell integral gives the volume?`,
          S`$\int_a^b 2\pi x f(x)\,dx$`,
          [[S`$\int_a^b \pi [f(x)]^2\,dx$`, S`That is revolution about the $x$-axis.`],
            [S`$\int_a^b 2\pi f(x)\,dx$`, S`The shell radius $x$ is missing.`],
            [S`$\int_a^b \pi x^2 f(x)\,dx$`, S`A thin shell has area $2\pi x \cdot f$, not $\pi x^2 f$.`]], 3,
          S`Unroll a thin shell into a slab.`, S`Circumference $2\pi x$ times height $f(x)$ times thickness $dx$.`),
        M('hard', S`A cone-shaped tank full of water is pumped out over its top. What changes from layer to layer and belongs inside the work integral?`,
          S`Both the weight of the layer and its lifting distance`,
          [[S`Only the total weight of water`, S`Different layers travel different distances.`],
            [S`Only the depth of the tank`, S`The depth is fixed. Each layer has its own lift.`],
            [S`The average pressure on the wall`, S`Pressure on walls does no lifting work.`]], 0,
          S`Think of one thin layer.`, S`Work is $\int \rho g\,A(y)\,(H - y)\,dy$.`)
      ],
      freeResponse: [
        F('easy', S`Find the area between $y = 4 - x^2$ and the $x$-axis. Give a fraction or 3 decimals.`, [10.667, '32/3'], 6e-4, () => quad(x => 4 - x * x, -2, 2),
          S`Where does the parabola cross the axis?`, S`$\int_{-2}^{2} (4 - x^2)\,dx = \frac{32}{3}$.`),
        F('easy', S`Find the average value of $f(x) = 2x + 1$ on $[1, 5]$.`, 7, 1e-6, () => quad(x => 2 * x + 1, 1, 5) / 4,
          S`Divide the integral by the length.`, S`$\frac{28}{4} = 7$, the value at the midpoint because $f$ is linear.`),
        F('medium', S`Find the area enclosed by $y = x^2$ and $y = x + 2$.`, 4.5, 1e-6, () => quad(x => x + 2 - x * x, -1, 2),
          S`Solve $x^2 = x + 2$ for the limits.`, S`$\int_{-1}^{2} (x + 2 - x^2)\,dx = \frac{9}{2}$.`),
        F('medium', S`The region under $y = \sqrt{x}$, $0 \le x \le 4$, is revolved about the $x$-axis. Find the volume to 2 decimals.`, 25.13, 6e-3, () => quad(x => Math.PI * x, 0, 4),
          S`Use disks.`, S`$\pi\int_0^4 x\,dx = 8\pi \approx 25.13$.`),
        F('medium', S`Find the length of the curve $y = \frac{2}{3}x^{3/2}$ from $x = 0$ to $x = 3$. Give a fraction or 3 decimals.`, [4.667, '14/3'], 6e-4, () => quad(x => Math.hypot(1, Math.sqrt(x)), 0, 3),
          S`Here $y' = \sqrt{x}$.`, S`$\int_0^3 \sqrt{1 + x}\,dx = \frac{2}{3}(8 - 1) = \frac{14}{3}$.`),
        F('medium', S`A rod on $0 \le x \le 2$ m has density $\lambda(x) = 3 + x^2$ kg/m. Find its mass in kg. Give a fraction or 3 decimals.`, [8.667, '26/3'], 6e-4, () => quad(x => 3 + x * x, 0, 2),
          S`Mass is the integral of linear density.`, S`$\left[3x + \frac{x^3}{3}\right]_0^2 = \frac{26}{3}$ kg.`),
        { difficulty: 'hard', question: 'The region between $y = 2x$ and $y = x^2$ turns around the $x$-axis. Find the volume to 2 decimals.', accept: [13.4], tolerance: 0.006, placeholder: 'Number', hint: '<p>Use washers: outer radius and inner radius, each squared.</p>', explanation: 'The curves meet at $x = 0$ and $x = 2$. The volume is $\\pi\\int_0^{2} \\left((2x)^2 - x^4\\right)dx = \\frac{2\\pi \\cdot 2^5}{15} \\approx 13.4$.' },
        F('hard', S`A cylindrical tank of radius $1$ m and height $3$ m is full of water. Find the work to pump it out over the top, in kJ to 1 decimal. Use $\rho = 1000$ kg/m³ and $g = 9.81$ m/s².`, 138.7, 0.06, () => quad(y => 1000 * 9.81 * Math.PI * (3 - y), 0, 3) / 1000,
          S`A layer at height $y$ is lifted $3 - y$.`, S`$W = \rho g \pi \int_0^3 (3 - y)\,dy = 4.5\pi\rho g \approx 138.7$ kJ.`),
        { difficulty: 'hard', question: 'The region under $y = 3\\sin x$, $0 \\le x \\le \\pi$, turns around the $y$-axis. Find the volume to 2 decimals.', accept: [59.22], tolerance: 0.006, placeholder: 'Number', hint: '<p>Shells avoid solving for x as a function of y.</p>', explanation: 'Shells give $2\\pi\\int_0^{\\pi} x \\cdot 3\\sin x\\,dx = 6\\pi^2 \\approx 59.22$.' },
        { difficulty: 'hard', question: 'Find the area between $y = 2\\sin x$ and $y = 2\\cos x$ for $0 \\le x \\le \\pi/2$, to 3 decimals.', accept: [1.657], tolerance: 0.0006, placeholder: 'Number', hint: '<p>The curves cross. Which one is on top on each side?</p>', explanation: 'The curves cross at $\\pi/4$, and both pieces have the same area. The total is $4(\\sqrt{2} - 1) \\approx 1.657$.' }
      ],
      multiPart: [
        MP('hard', S`Derive the volume of a cone of height $6$ and base radius $2$ by slicing. Put the tip at the origin and the axis along $x$.`, [
          P(S`What is the radius of the slice at $x = 3$?`, 1, 1e-6, () => 2 * 3 / 6, S`$r(x) = x/3$ by similar triangles.`),
          P(S`Find the cross-section area at $x = 3$, to 4 decimals.`, 3.1416, 6e-5, () => Math.PI * (3 / 3) ** 2, S`$A = \pi r^2 = \pi$.`),
          P(S`Integrate the area from $0$ to $6$, to 2 decimals.`, 25.13, 6e-3, () => quad(x => Math.PI * (x / 3) ** 2, 0, 6), S`$\frac{\pi}{9} \cdot \frac{216}{3} = 8\pi \approx 25.13$.`),
          P(S`Check: the volume divided by that of the enclosing cylinder is what number? Give a fraction or 4 decimals.`, [0.3333, '1/3'], 6e-5, () => quad(x => Math.PI * (x / 3) ** 2, 0, 6) / (Math.PI * 4 * 6), S`A cone is one third of its cylinder.`)
        ], S`You built the cone formula from slices.`)
      ],
      strategySelect: [
        Y('medium', S`The region bounded by $x = y - y^2$ and the $y$-axis is revolved about the $x$-axis. Which method is simplest?`,
          S`Shells with horizontal strips`,
          [[S`Disks in $x$`, S`You would need to solve for two branches $y(x)$.`],
            [S`Washers in $y$`, S`Washers about the $x$-axis slice perpendicular to it, in $x$.`],
            [S`Arc length`, S`Arc length measures a curve, not a volume.`]], 2,
          S`A strip at height $y$ gives a shell of radius $y$ and length $y - y^2$.`)
      ],
      flashCards: [
        K('apply', S`How do you set up an area between curves?`, S`Find the crossings, then integrate top minus bottom on each piece.`),
        K('distinguish', S`Disk and washer: when do you need a washer?`, S`When the region does not reach the axis, so each slice has a hole.`),
        K('why', S`Why does arc length contain $\sqrt{1 + (f')^2}$?`, S`A short piece is a hypotenuse with legs $dx$ and $f'(x)\,dx$.`)
      ],
      verificationHabits: [
        H('Dimensions', S`Area integrals give squared units, volumes cubed units, arc length plain length.`),
        H('Order of magnitude', S`Compare with an enclosing box or cylinder.`),
        H('Sign', S`Areas and volumes are never negative. A negative value usually means top and bottom were swapped.`),
        H('Special value', S`Test the formula on a shape you know, such as a cylinder.`)
      ],
      counterexamples: [
        X(S`The washer integrand is $\pi (R - r)^2$.`, S`For $R = 2$ and $r = 1$ the ring has area $4\pi - \pi = 3\pi$, not $\pi$.`, S`Square each radius before subtracting.`),
        X(S`A solid with finite volume has finite surface area.`, S`Revolve $y = 1/x$, $x \ge 1$: the volume is $\pi$, while the surface area exceeds $2\pi\int_1^b \frac{dx}{x}$ and diverges.`, S`Volume and area converge under different conditions.`)
      ]
    },
    'parametric-polar': {
      exercises: [
        M('easy', S`Which curve do $x = 3\cos t$, $y = 3\sin t$ trace for $0 \le t \le 2\pi$?`,
          S`The circle of radius $3$ centered at the origin`,
          [[S`A line segment from $(3, 0)$ to $(0, 3)$`, S`The point moves along a curve: $x^2 + y^2$ stays $9$.`],
            [S`The circle of radius $9$`, S`$x^2 + y^2 = 9$ gives radius $3$.`],
            [S`A parabola`, S`Squaring and adding gives a circle equation.`]], 3,
          S`Compute $x^2 + y^2$.`, S`$x^2 + y^2 = 9$ and $t$ covers one full turn.`),
        M('medium', S`Which polar equation describes the vertical line $x = 2$?`,
          S`$r = 2\sec\theta$`,
          [[S`$r = 2$`, S`That is a circle of radius $2$.`],
            [S`$\theta = 2$`, S`That fixes the direction, so it is a line through the origin.`],
            [S`$r = 2\csc\theta$`, S`Since $y = r\sin\theta$, this is the horizontal line $y = 2$.`]], 0,
          S`Write $x$ in polar form.`, S`$r\cos\theta = 2$.`),
        M('hard', S`Where does $x = t^2$, $y = t^3 - 3t$ have a vertical tangent?`,
          S`At $(0, 0)$`,
          [[S`At $(1, -2)$`, S`There $\frac{dy}{dt} = 0$, so the tangent is horizontal.`],
            [S`At $(3, 0)$`, S`The curve crosses itself there with two finite slopes.`],
            [S`Nowhere`, S`$\frac{dx}{dt} = 0$ at $t = 0$ while $\frac{dy}{dt} \ne 0$.`]], 1,
          S`Vertical tangents need $x'(t) = 0$ and $y'(t) \ne 0$.`, S`At $t = 0$: $x' = 0$, $y' = -3$.`)
      ],
      freeResponse: [
        F('easy', S`For $x = 2t + 1$, $y = 6t - 4$, find $\frac{dy}{dx}$.`, 3, 1e-6, () => der(t => 6 * t - 4, 1) / der(t => 2 * t + 1, 1),
          S`Divide the two time derivatives.`, S`$\frac{6}{2} = 3$: the path is a line.`),
        F('easy', S`Find the rectangular $x$-coordinate of the polar point $(4, \pi/3)$.`, 2, 1e-6, () => 4 * Math.cos(Math.PI / 3),
          S`$x = r\cos\theta$.`, S`$4 \cdot \frac{1}{2} = 2$.`),
        { difficulty: 'medium', question: 'For $x = e^{2t}$ and $y = e^{-3t}$, find $\\frac{dy}{dx}$ at $t = 0$.', accept: ['-3/2'], placeholder: 'e.g. 7/9', hint: '<p>Divide the two time derivatives.</p>', explanation: 'At $t = 0$ you have $\\frac{dx}{dt} = 2$ and $\\frac{dy}{dt} = -3$. So the slope is $-\\frac{3}{2}$.' },
        { difficulty: 'medium', question: 'Find the area inside the cardioid $r = 2(1 + \\cos\\theta)$. Give 2 decimals.', accept: [18.85], tolerance: 0.006, placeholder: 'Number', hint: '<p>Use one half of the integral of r squared over a full turn.</p>', explanation: '$\\frac{1}{2}\\int_0^{2\\pi} 4(1 + \\cos\\theta)^2\\,d\\theta = 6\\pi \\approx 18.85$.' },
        F('medium', S`Find the length of $x = 3t^2$, $y = 2t^3$ for $0 \le t \le 1$, to 4 decimals.`, 3.6569, 6e-5, () => quad(t => Math.hypot(6 * t, 6 * t * t), 0, 1),
          S`Integrate $\sqrt{(x')^2 + (y')^2}$.`, S`$\int_0^1 6t\sqrt{1 + t^2}\,dt = 2(2^{3/2} - 1) \approx 3.6569$.`),
        F('medium', S`For $x = t^2$, $y = t^3$, find $\frac{d^2y}{dx^2}$ at $t = 1$.`, 0.75, 1e-4, () => (1.5 * 1.0001 - 1.5 * 0.9999) / (1.0001 ** 2 - 0.9999 ** 2),
          S`Differentiate $\frac{dy}{dx}$ with respect to $t$, then divide by $x'(t)$.`, S`$\frac{dy}{dx} = \frac{3t}{2}$, so $\frac{d^2y}{dx^2} = \frac{3/2}{2t} = \frac{3}{4}$.`),
        F('hard', S`Find the area of one petal of $r = 2\sin 2\theta$, to 4 decimals.`, 1.5708, 6e-5, () => quad(a => 0.5 * (2 * Math.sin(2 * a)) ** 2, 0, Math.PI / 2),
          S`One petal runs between consecutive zeros of $r$.`, S`$\int_0^{\pi/2} 2\sin^2 2\theta\,d\theta = \frac{\pi}{2} \approx 1.5708$.`),
        { difficulty: 'hard', question: 'A wheel of radius 2 rolls along the x-axis. A point on its rim draws the cycloid $x = 2(t - \\sin t)$, $y = 2(1 - \\cos t)$. Find the area under one arch, $0 \\le t \\le 2\\pi$, to 2 decimals.', accept: [37.7], tolerance: 0.006, placeholder: 'Number', hint: '<p>Integrate y times the derivative of x.</p>', explanation: '$\\int_0^{2\\pi} 4(1 - \\cos t)^2\\,dt = 12\\pi \\approx 37.7$.' },
        { difficulty: 'hard', question: 'Find the length of one arch of the cycloid $x = 3(t - \\sin t)$, $y = 3(1 - \\cos t)$, $0 \\le t \\le 2\\pi$.', accept: [24], placeholder: 'Number', hint: '<p>Use a half-angle identity under the square root.</p>', explanation: 'The speed is $6\\sin\\frac{t}{2}$, and $\\int_0^{2\\pi} \\sin\\frac{t}{2}\\,dt = 4$. So the length is $6 \\cdot 4 = 24$.' },
        F('hard', S`A projectile follows $x = 30t$, $y = 40t - 5t^2$ (meters, seconds). Find the slope of the path at $t = 6$. Give a fraction or 4 decimals.`, [-0.6667, '-2/3'], 6e-5, () => der(t => 40 * t - 5 * t * t, 6) / der(t => 30 * t, 6),
          S`Slope is $y'(t)/x'(t)$.`, S`$\frac{40 - 60}{30} = -\frac{2}{3}$: it is descending.`)
      ],
      multiPart: [
        MP('hard', S`Analyze the spiral $r = e^{\theta}$ for $0 \le \theta \le \pi$.`, [
          P(S`Find $r$ at $\theta = \pi$, to 2 decimals.`, 23.14, 6e-3, () => Math.exp(Math.PI), S`$e^{\pi} \approx 23.14$.`),
          P(S`Find the arc length, using $\sqrt{r^2 + (r')^2}$, to 2 decimals.`, 31.31, 6e-3, () => quad(a => Math.hypot(Math.exp(a), Math.exp(a)), 0, Math.PI), S`$\sqrt{2}(e^{\pi} - 1) \approx 31.31$.`),
          P(S`Find the area swept, to 1 decimal.`, 133.6, 0.06, () => quad(a => 0.5 * Math.exp(2 * a), 0, Math.PI), S`$\frac{1}{4}(e^{2\pi} - 1) \approx 133.6$.`),
          P(S`Check the angle: at every point, what is the angle in degrees between the radius and the tangent?`, 45, 1e-4, () => Math.atan2(1, 1) * 180 / Math.PI, S`$\tan\psi = r/r' = 1$, so $\psi = 45^\circ$.`)
        ], S`You measured length, area, and the constant angle of a logarithmic spiral.`)
      ],
      strategySelect: [
        Y('hard', S`You need all intersection points of $r = \cos\theta$ and $r = \sin\theta$. What is the complete method?`,
          S`Solve $\cos\theta = \sin\theta$ and also test the origin separately`,
          [[S`Solve $\cos\theta = \sin\theta$ only`, S`The curves pass through the origin at different values of $\theta$.`],
            [S`Set both equations to $0$`, S`That finds only the origin.`],
            [S`Compare the areas`, S`Areas do not locate points.`]], 3,
          S`The circles meet at $\theta = \pi/4$ and at the origin, which each reaches at its own angle.`)
      ],
      flashCards: [
        K('apply', S`How do you convert $(x, y)$ to polar coordinates?`, S`$r = \sqrt{x^2 + y^2}$, and $\theta$ chosen in the correct quadrant.`),
        K('why', S`Why is one point described by many polar pairs?`, S`Adding $2\pi$ to $\theta$ repeats it, and $(-r, \theta + \pi)$ names the same point.`),
        K('recognize', S`What do $x'(t) = 0$ and $y'(t) = 0$ at the same instant signal?`, S`The slope formula is silent. The curve may have a cusp; examine the limit of $y'/x'$.`)
      ],
      verificationHabits: [
        H('Symmetry', S`Use symmetry of a polar curve to check that equal petals have equal area.`),
        H('Domain', S`Confirm the parameter range traces the curve exactly once.`),
        H('Order of magnitude', S`A length is at least the straight distance between the endpoints.`),
        H('Special value', S`Plot the points at a few parameter values.`)
      ],
      counterexamples: [
        X(S`$\frac{d^2y}{dx^2} = \frac{y''(t)}{x''(t)}$.`, S`For $x = t^2$, $y = t^3$ at $t = 1$ this gives $3$, while the true value is $\frac{3}{4}$.`, S`Differentiate the slope in $t$ and divide by $x'(t)$.`),
        X(S`The polar area of a curve over $0$ to $2\pi$ is the enclosed area.`, S`$r = \cos\theta$ traces its circle twice, so the integral gives $\frac{\pi}{2}$ instead of $\frac{\pi}{4}$.`, S`Integrate over one tracing.`)
      ]
    },
    'first-order-differential-equations': {
      exercises: [
        M('easy', S`Which of these equations is linear in $y$?`,
          S`$y' + x^2 y = \sin x$`,
          [[S`$y' = y^2$`, S`$y^2$ makes it nonlinear.`],
            [S`$y y' = x$`, S`The product $y y'$ is nonlinear.`],
            [S`$y' = \sin y$`, S`$\sin y$ is a nonlinear function of $y$.`]], 2,
          S`Linear means $y$ and $y'$ appear only to the first power, never multiplied together or inside another function.`, S`Coefficients may depend on $x$ in any way.`),
        M('medium', S`What are the equilibrium solutions of $y' = y(3 - y)$?`,
          S`$y = 0$ and $y = 3$`,
          [[S`$y = 3$ only`, S`$y = 0$ also makes the right side vanish.`],
            [S`$y = 1.5$`, S`That is where the growth is fastest, not zero.`],
            [S`$x = 0$ and $x = 3$`, S`Equilibria are constant values of $y$.`]], 0,
          S`Set the right side to zero.`, S`A constant solution has $y' = 0$.`),
        M('hard', S`How many solutions does $y' = 3y^{2/3}$, $y(0) = 0$, have?`,
          S`Infinitely many`,
          [[S`Exactly one, $y = 0$`, S`$y = x^3$ also satisfies the equation and the condition.`],
            [S`Exactly two`, S`A solution may stay at zero until any time $c$ and then follow $(x - c)^3$.`],
            [S`None`, S`$y = 0$ is a solution.`]], 3,
          S`Does $3y^{2/3}$ have a bounded derivative near $0$?`, S`Uniqueness fails because the right side is not Lipschitz at $y = 0$.`)
      ],
      freeResponse: [
        F('easy', S`Solve $y' = 4$, $y(0) = 1$, and give $y(2)$.`, 9, 1e-6, () => rk4(() => 4, 1, 2),
          S`Integrate a constant rate.`, S`$y = 4x + 1$, so $y(2) = 9$.`),
        F('easy', S`A sample decays by $N' = -0.2N$ with $N(0) = 50$ g. Find $N(5)$ in grams, to 2 decimals.`, 18.39, 6e-3, () => rk4((t, y) => -0.2 * y, 50, 5),
          S`The solution is exponential.`, S`$50e^{-1} \approx 18.39$ g.`),
        F('medium', S`Solve $y' = 2xy$, $y(0) = 1$, and give $y(1)$ to 3 decimals.`, 2.718, 6e-4, () => rk4((t, y) => 2 * t * y, 1, 1),
          S`Separate: $dy/y = 2x\,dx$.`, S`$y = e^{x^2}$, so $y(1) = e$.`),
        F('medium', S`A drink at $90^\circ$C sits in a $20^\circ$C room with $T' = -0.1(T - 20)$, $t$ in minutes. Find $T(10)$ to 1 decimal.`, 45.8, 0.06, () => rk4((t, y) => -0.1 * (y - 20), 90, 10),
          S`Solve for the difference $T - 20$.`, S`$20 + 70e^{-1} \approx 45.8^\circ$C.`),
        F('medium', S`For $y' + 2y = 6$, $y(0) = 0$, what value does $y$ approach?`, 3, 1e-6, () => rk4((t, y) => 6 - 2 * y, 0, 20),
          S`Find the constant solution.`, S`$y = 3(1 - e^{-2x}) \to 3$.`),
        F('medium', S`Take two Euler steps of size $0.5$ for $y' = x + y$, $y(0) = 1$. Give the estimate of $y(1)$.`, 2.5, 1e-6, () => { let x = 0, y = 1; for (let i = 0; i < 2; i++) { y += 0.5 * (x + y); x += 0.5; } return y; },
          S`Update $y$ with the slope at the start of each step.`, S`First $y = 1.5$, then $1.5 + 0.5(2) = 2.5$.`),
        F('hard', S`Solve $y' + \frac{y}{x} = x$ with $y(1) = 1$ for $x > 0$. Give $y(2)$ to 4 decimals.`, 1.6667, 6e-5, () => rk4((t, y) => (t + 1) - y / (t + 1), 1, 1),
          S`The integrating factor is $x$.`, S`$(xy)' = x^2$, so $y = \frac{x^2}{3} + \frac{2}{3x}$ and $y(2) = \frac{5}{3}$.`),
        F('hard', S`A $100$ L tank holds $10$ kg of salt. Brine with $0.2$ kg/L flows in at $5$ L/min, and the mixed solution flows out at the same rate. Find the salt after $20$ min, in kg to 2 decimals.`, 16.32, 6e-3, () => rk4((t, s) => 0.2 * 5 - (5 / 100) * s, 10, 20),
          S`Rate of change is salt in minus salt out.`, S`$s' = 1 - 0.05s$, so $s = 20 - 10e^{-0.05t}$ and $s(20) = 20 - 10/e \approx 16.32$.`),
        F('hard', S`A logistic population has $P' = 0.5P(1 - P/1000)$ and $P(0) = 100$. At what time, in years to 2 decimals, does $P$ reach $500$?`, 4.39, 6e-3, () => quad(P => 1 / (0.5 * P * (1 - P / 1000)), 100, 500),
          S`Time is $\int \frac{dP}{P'}$.`, S`$t = 2\ln 9 \approx 4.39$ years.`),
        F('hard', S`A $2$ kg object falls with drag $0.5v$ newtons, so $2v' = 2g - 0.5v$ with $g = 9.81$ m/s². Find the terminal speed in m/s.`, 39.24, 6e-3, () => rk4((t, v) => 9.81 - 0.25 * v, 0, 80),
          S`At terminal speed the acceleration is zero.`, S`$0.5v = 2g$, so $v = 39.24$ m/s.`)
      ],
      multiPart: [
        MP('hard', S`A capacitor charges through a resistor: $RC\,V' + V = 12$ with $RC = 3$ s and $V(0) = 0$, in volts.`, [
          P(S`What is the steady voltage?`, 12, 1e-6, () => rk4((t, v) => (12 - v) / 3, 0, 80), S`Set $V' = 0$.`),
          P(S`Find $V(3)$ to 2 decimals.`, 7.59, 6e-3, () => rk4((t, v) => (12 - v) / 3, 0, 3), S`$12(1 - e^{-1}) \approx 7.59$ V.`),
          P(S`When does $V$ reach $11.4$ V? Give seconds to 2 decimals.`, 8.99, 6e-3, () => quad(v => 3 / (12 - v), 0, 11.4, 4000), S`$e^{-t/3} = 0.05$, so $t = 3\ln 20 \approx 8.99$ s.`),
          P(S`Check: what is the initial slope $V'(0)$ in V/s?`, 4, 1e-6, () => (12 - 0) / 3, S`$12/3 = 4$ V/s, the steady value divided by the time constant.`)
        ], S`You read the steady state, the time constant, and the rise time from one equation.`)
      ],
      strategySelect: [
        Y('hard', S`Which method solves $\frac{dy}{dx} = \frac{x^2 + y^2}{xy}$ for $x, y > 0$?`,
          S`Substitute $v = y/x$, which makes it separable`,
          [[S`Separate variables immediately`, S`The sum $x^2 + y^2$ does not factor into a function of $x$ times a function of $y$.`],
            [S`Integrating factor for a linear equation`, S`The equation is nonlinear in $y$.`],
            [S`Integrate both sides in $x$`, S`The right side depends on the unknown $y$.`]], 1,
          S`The right side is $\frac{1}{v} + v$, so $x v' = \frac{1}{v}$.`)
      ],
      flashCards: [
        K('define', S`What is an initial value problem?`, S`A differential equation together with the value of the solution at one point.`),
        K('apply', S`How do you check a proposed solution?`, S`Substitute it and its derivative into the equation, then check the initial value.`),
        K('distinguish', S`For $y' = f(y)$ with equilibrium $y^*$, how does $f'(y^*)$ separate stable from unstable?`, S`Negative slope: nearby solutions return. Positive slope: they move away. Zero: the test is silent.`)
      ],
      verificationHabits: [
        H('Limiting case', S`Compare the long-time value with the equilibrium of the equation.`),
        H('Sign', S`At $t = 0$ the sign of $y'$ must match the right side.`),
        H('Dimensions', S`Each term of the equation must carry the unit of $y$ per unit of time.`),
        H('Special value', S`Substitute $t = 0$ and recover the initial condition.`)
      ],
      counterexamples: [
        X(S`Every initial value problem has a solution for all time.`, S`$y' = y^2$, $y(0) = 1$ gives $y = \frac{1}{1 - t}$, which blows up at $t = 1$.`, S`Existence theorems are local.`),
        X(S`Dividing by $g(y)$ when separating loses nothing.`, S`For $y' = y^2$, division by $y^2$ discards the solution $y = 0$.`, S`Check the zeros of $g$ separately.`)
      ]
    }
  });
})();
