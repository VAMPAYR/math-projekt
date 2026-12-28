/* Deeper practice for landau-math-methods. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  // Item builders. `wrong` lists explanations for the incorrect options in option order.
  const others = (correct, wrong) => {
    const map = {};
    let next = 0;
    for (let i = 0; i <= wrong.length; i++) if (i !== correct) map[i] = wrong[next++];
    return map;
  };
  const F = (difficulty, question, answer, tolerance, verify, hint, explanation) =>
    ({ difficulty, question, accept: [answer], tolerance, verify, placeholder: 'Number', hint: `<p>${hint}</p>`, explanation });
  const M = (difficulty, question, options, correctIndex, hint, correctExplanation, wrong) =>
    ({ difficulty, question, options, correctIndex, hint: `<p>${hint}</p>`, correctExplanation, wrongExplanations: others(correctIndex, wrong) });
  const Q = (question, answer, tolerance, verify, explanation) =>
    ({ question, accept: [answer], tolerance, verify, placeholder: 'Number', explanation });
  const chain = (difficulty, question, parts, completionMessage) => [{ difficulty, question, parts, completionMessage }];
  const pick = (difficulty, scenario, options, correctIndex, explanation, wrong) =>
    [{ difficulty, scenario, options, correctIndex, explanation, wrongExplanations: others(correctIndex, wrong) }];
  const cards = (define, why, how) => [
    { type: 'define', front: define[0], back: define[1] },
    { type: 'why', front: why[0], back: why[1] },
    { type: 'how', front: how[0], back: how[1] }
  ];
  const habits = (...rows) => rows.map(([check, detail]) => ({ check, detail }));
  const counter = (...rows) => rows.map(([claim, breaks, lesson]) => ({ claim, breaks, lesson }));

  // Numerical tools used by the answer checks.
  const simpson = (f, a, b, n = 400) => {
    const h = (b - a) / n;
    let total = f(a) + f(b);
    for (let i = 1; i < n; i++) total += f(a + i * h) * (i % 2 ? 4 : 2);
    return total * h / 3;
  };
  const bisect = (f, a, b) => {
    for (let i = 0; i < 100; i++) {
      const mid = (a + b) / 2;
      if (f(a) * f(mid) <= 0) b = mid; else a = mid;
    }
    return (a + b) / 2;
  };
  const rk4 = (rate, state, t0, t1, n = 2000) => {
    const h = (t1 - t0) / n;
    const step = (y, k, c) => y.map((v, i) => v + c * k[i]);
    let y = state.slice();
    for (let j = 0; j < n; j++) {
      const t = t0 + j * h;
      const k1 = rate(t, y);
      const k2 = rate(t + h / 2, step(y, k1, h / 2));
      const k3 = rate(t + h / 2, step(y, k2, h / 2));
      const k4 = rate(t + h, step(y, k3, h));
      y = y.map((v, i) => v + h * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6);
    }
    return y;
  };
  // Complex numbers as [re, im] pairs, and a counterclockwise circle integral.
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const inv = a => [a[0] / (a[0] * a[0] + a[1] * a[1]), -a[1] / (a[0] * a[0] + a[1] * a[1])];
  const cexp = a => [Math.exp(a[0]) * Math.cos(a[1]), Math.exp(a[0]) * Math.sin(a[1])];
  const loop = (f, center, radius, n = 2000) => {
    let re = 0, im = 0;
    for (let k = 0; k < n; k++) {
      const t = 2 * Math.PI * k / n;
      const z = [center[0] + radius * Math.cos(t), center[1] + radius * Math.sin(t)];
      const term = mul(f(z), [-radius * Math.sin(t), radius * Math.cos(t)]);
      re += term[0] * 2 * Math.PI / n;
      im += term[1] * 2 * Math.PI / n;
    }
    return [re, im];
  };
  // Residue from a small circle: (1 / 2 pi i) times the loop integral.
  const residue = (f, center, radius) => {
    const [re, im] = loop(f, center, radius);
    return [im / (2 * Math.PI), -re / (2 * Math.PI)];
  };
  // Integral over the whole real line through x = tan t.
  const line = (f, n = 2000) => simpson(t => f(Math.tan(t)) / Math.cos(t) ** 2, -Math.PI / 2 + 1e-4, Math.PI / 2 - 1e-4, n);
  const besselJ0 = x => simpson(t => Math.cos(x * Math.sin(t)), 0, Math.PI, 2000) / Math.PI;
  const legendre = (l, x) => {
    let a = 1, b = x;
    if (l === 0) return 1;
    for (let n = 1; n < l; n++) [a, b] = [b, ((2 * n + 1) * x * b - n * a) / (n + 1)];
    return b;
  };
  const ellipticK = k => simpson(t => 1 / Math.sqrt(1 - (k * Math.sin(t)) ** 2), 0, Math.PI / 2);
  // Time for a unit-frequency pendulum to swing from rest at theta0 to the bottom.
  const quarterSwing = theta0 => {
    const swing = t => rk4((_, y) => [y[1], -Math.sin(y[0])], [theta0, 0], 0, t, 800)[0];
    return bisect(swing, 0.5, 3);
  };
  const G = 9.81;
  const deg = Math.PI / 180;

  window.DeepenContent.add('landau-math-methods', {
    'analytic-functions': {
      exercises: [
        M('easy', S`Which function is entire, that is, analytic on the whole complex plane?`,
          [S`$1/z$`, S`$e^{z}$`, S`$\overline z$`, S`$\operatorname{Log}z$`], 1,
          S`Look for singularities, cuts, and dependence on $\overline z$.`, S`The exponential series converges for every complex $z$.`,
          [S`It has a pole at $z = 0$.`, S`It fails the Cauchy-Riemann equations everywhere.`, S`It has a branch point at $0$ and a cut.`]),
        M('medium', S`$f$ is analytic on a disk and $|f|$ is constant there. What follows?`,
          [S`$f$ is a rotation $e^{i\alpha}z$`, S`Nothing beyond analyticity`, S`$f$ is constant`, S`$f$ is zero`], 2,
          S`Differentiate $u^2 + v^2 = c$ and apply Cauchy-Riemann.`, S`The two derivative equations force $u_x = u_y = 0$ when $c > 0$, and $c = 0$ gives $f = 0$, also constant.`,
          [S`A rotation has modulus $|z|$, which varies on a disk.`, S`Analytic functions are rigid, and this condition has a strong consequence.`, S`Any constant of the right modulus works.`]),
        M('medium', S`What does the map $w = z^2$ do to the angle between two rays that start at $z = 0$?`,
          [S`Preserves it`, S`Halves it`, S`Reverses its sign`, S`Doubles it`], 3,
          S`Write $z = re^{i\theta}$.`, S`The argument doubles. Angle preservation holds only where $f'(z) \ne 0$, and $f'(0) = 0$.`,
          [S`Conformality fails at a zero of the derivative.`, S`The square root halves angles. The square doubles them.`, S`Analytic maps keep orientation.`]),
        M('hard', S`What kind of singularity does $(\sin z)/z$ have at $z = 0$?`,
          [S`Removable`, S`Simple pole`, S`Essential`, S`Branch point`], 0,
          S`Divide the Taylor series of $\sin z$ by $z$.`, S`The series $1 - z^2/6 + \cdots$ has no negative powers, so setting the value to $1$ gives an analytic function.`,
          [S`A pole needs the function to grow without bound, but it tends to $1$.`, S`An essential singularity has infinitely many negative powers.`, S`The function is single valued around $0$.`])
      ],
      freeResponse: [
        F('easy', S`For $f(z) = z^3$, enter $|f'(1+i)|$.`, 6, 1e-4,
          () => { const h = 1e-5, cube = z => mul(z, mul(z, z)); const a = cube([1 + h, 1]), b = cube([1 - h, 1]); return Math.hypot(a[0] - b[0], a[1] - b[1]) / (2 * h); },
          S`Use $f' = 3z^2$.`, S`$|3(1+i)^2| = 3|1+i|^2 = 6$.`),
        F('easy', S`The function $u = x^3 + kxy^2$ is harmonic on the plane. Enter $k$.`, -3, 1e-4,
          () => bisect(k => { const u = (x, y) => x ** 3 + k * x * y * y, h = 1e-3; return (u(1 + h, 2) + u(1 - h, 2) + u(1, 2 + h) + u(1, 2 - h) - 4 * u(1, 2)) / (h * h); }, -10, 2),
          S`Set $u_{xx} + u_{yy} = 0$.`, S`$6x + 2kx = 0$ gives $k = -3$, the real part of $z^3$.`),
        F('medium', S`Let $u = x^2 - y^2$ and choose its harmonic conjugate $v$ with $v(0,0) = 0$. Enter $v(2,3)$.`, 12, 1e-6,
          () => { const h = 1e-5, u = (x, y) => x * x - y * y; return simpson(x => -(u(x, h) - u(x, -h)) / (2 * h), 0, 2) + simpson(y => (u(2 + h, y) - u(2 - h, y)) / (2 * h), 0, 3); },
          S`Integrate $v_x = -u_y$ and $v_y = u_x$ along two segments.`, S`$v = 2xy$, so $v(2,3) = 12$.`),
        F('medium', S`A plane ideal flow has complex potential $w(z) = 2z^2$ in m$^2$/s, with $z$ in meters. Enter the speed $|w'(z)|$ in m/s at $(1,1)$, to 3 decimals.`, 5.657, 0.0006,
          () => { const h = 1e-5, phi = (x, y) => 2 * (x * x - y * y); return Math.hypot((phi(1 + h, 1) - phi(1 - h, 1)) / (2 * h), (phi(1, 1 + h) - phi(1, 1 - h)) / (2 * h)); },
          S`The speed is the modulus of the derivative.`, S`$|4z| = 4\sqrt2 \approx 5.657$ m/s.`),
        F('hard', S`Compute $\oint \overline z\,dz$ counterclockwise around the unit circle. Enter the imaginary part to 3 decimals.`, 6.283, 0.0006,
          () => loop(z => [z[0], -z[1]], [0, 0], 1)[1],
          S`Cauchy's theorem needs analyticity. Parametrize instead.`, S`With $z = e^{it}$, the integrand is $e^{-it}ie^{it} = i$, so the integral is $2\pi i$.`),
        F('hard', S`Enter the radius of convergence of the Taylor series of $1/(1+z^2)$ about $z = 1$, to 3 decimals.`, 1.414, 0.0006,
          () => { const c = [0.5, -0.5]; for (let n = 2; n <= 44; n++) c.push(-(2 * c[n - 1] + c[n - 2]) / 2); return Math.abs(c[40] / c[44]) ** 0.25; },
          S`Find the nearest singularity in the complex plane.`, S`The poles are at $\pm i$, at distance $\sqrt2 \approx 1.414$ from $1$. The real function is smooth everywhere, yet the series stops there.`)
      ],
      multiPart: chain('hard', S`Start from $u(x,y) = e^x\cos y$ and build the analytic function that has $u$ as its real part.`, [
        Q(S`Enter $u_{xx} + u_{yy}$.`, 0, 1e-4, () => { const u = (x, y) => Math.exp(x) * Math.cos(y), h = 1e-4; return (u(0.3 + h, 0.7) + u(0.3 - h, 0.7) + u(0.3, 0.7 + h) + u(0.3, 0.7 - h) - 4 * u(0.3, 0.7)) / (h * h); }, S`$e^x\cos y - e^x\cos y = 0$, so $u$ is harmonic.`),
        Q(S`Take $v(0,0) = 0$. Enter $v(0, \pi/2)$.`, 1, 1e-6, () => simpson(y => Math.cos(y), 0, Math.PI / 2), S`$v_y = u_x = e^x\cos y$, so $v = e^x\sin y$.`),
        Q(S`Now $f = u + iv = e^z$. Enter the real part of $f'(i\pi)$.`, -1, 1e-4, () => { const h = 1e-6; return (Math.exp(h) * Math.cos(Math.PI) - Math.exp(-h) * Math.cos(Math.PI)) / (2 * h); }, S`$f'(i\pi) = e^{i\pi} = -1$.`),
        Q(S`Check the mean value property: enter the average of $u$ over the circle of radius $1$ about the origin.`, 1, 1e-6, () => simpson(t => Math.exp(Math.cos(t)) * Math.cos(Math.sin(t)), 0, 2 * Math.PI) / (2 * Math.PI), S`A harmonic function averages to its center value, $u(0,0) = 1$.`)
      ], S`You rebuilt an analytic function from its real part and tested it with the mean value property.`),
      strategySelect: pick('medium', S`You know a harmonic $u(x,y)$ on a disk and want the derivative of the analytic $f = u + iv$ without finding $v$ first.`,
        [S`Use $f' = u_x - iu_y$`, S`Use $f' = u_x + u_y$`, S`Use $f' = u_{xx} + u_{yy}$`, S`Differentiate $u$ along $y$ only`], 0,
        S`$f' = u_x + iv_x$ and Cauchy-Riemann gives $v_x = -u_y$.`,
        [S`This adds two real numbers and loses the imaginary part.`, S`The Laplacian of $u$ is zero and carries no information about $f'$.`, S`One real derivative gives only the imaginary part of $f'$, up to sign.`]),
      flashCards: cards(
        [S`What is a harmonic function in the plane?`, S`A twice continuously differentiable $u$ with $u_{xx} + u_{yy} = 0$.`],
        [S`Why are the real and imaginary parts of an analytic function harmonic?`, S`Differentiate the Cauchy-Riemann equations once more and use equality of mixed partials.`],
        [S`How do you find a harmonic conjugate?`, S`Integrate $v_y = u_x$, then fix the free function of $x$ with $v_x = -u_y$.`]),
      verificationHabits: habits(
        ['Domain', S`State the open set. Differentiability at one point says little.`],
        ['Special value', S`Evaluate $f$ on the real axis and compare with the known real function.`],
        ['Failure condition', S`Locate the nearest singularity before you trust a power series.`],
        ['Symmetry', S`If $f$ is real on the real axis, expect $f(\overline z) = \overline{f(z)}$ on a symmetric domain.`]),
      counterexamples: counter(
        [S`If the Cauchy-Riemann equations hold at a point, $f$ is differentiable there.`, S`$f = \sqrt{|xy|}$ has all four partial derivatives zero at $0$. Along $z = t(1+i)$ with $t > 0$, the quotient is $1/(1+i)$, not $0$.`, S`The partial derivatives must also be continuous, or $f$ must be real differentiable.`],
        [S`A function complex differentiable at a point is analytic there.`, S`$f = |z|^2$ has derivative $0$ at the origin and no derivative at any other point.`, S`Analyticity requires differentiability on a whole neighborhood.`])
    },

    'residues-and-contours': {
      exercises: [
        M('easy', S`Which singularities contribute to $\oint_C f\,dz$ in the residue theorem?`,
          [S`All singularities of $f$`, S`Only those strictly inside $C$`, S`Only simple poles`, S`Those outside $C$, with positive sign`], 1,
          S`Shrink the contour around what it encloses.`, S`The contour deforms to small circles around the enclosed singularities only.`,
          [S`Points outside do not affect the contour deformation.`, S`Poles of any order and essential singularities contribute.`, S`Outside singularities enter only through a separate residue at infinity.`]),
        M('medium', S`What is the order of the pole of $(1-\cos z)/z^4$ at $z = 0$?`,
          [S`$4$`, S`$3$`, S`$2$`, S`$1$`], 2,
          S`Expand the numerator first.`, S`$1 - \cos z = z^2/2 - \cdots$, so the quotient starts at $1/(2z^2)$.`,
          [S`The numerator has a zero that cancels part of the denominator.`, S`The numerator vanishes to order two, not one.`, S`Only two powers of $z$ cancel.`]),
        M('medium', S`For $\int_{-\infty}^\infty e^{ikx}f(x)\,dx$ with $k < 0$ and $f$ a decaying rational function, where do you close the contour?`,
          [S`Upper half-plane`, S`Either half-plane`, S`A full circle`, S`Lower half-plane`], 3,
          S`Check the size of $e^{ik(iy)}$.`, S`$|e^{ikz}| = e^{-ky}$ decays for $y < 0$ when $k < 0$. The lower contour runs clockwise, which adds a minus sign.`,
          [S`There $e^{-ky}$ grows exponentially.`, S`The exponential decays in only one half.`, S`The real line plus one semicircle makes the closed contour.`]),
        M('hard', S`What is the residue of $e^{1/z}$ at $z = 0$?`,
          [S`$1$`, S`$0$`, S`$e$`, S`It does not exist`], 0,
          S`Read the coefficient of $1/z$ in the series.`, S`$e^{1/z} = 1 + 1/z + 1/(2z^2) + \cdots$, so the coefficient is $1$, even though the singularity is essential.`,
          [S`The series has a nonzero $1/z$ term.`, S`This evaluates $e^{1/z}$ at $z = 1$.`, S`Every isolated singularity has a Laurent series and therefore a residue.`])
      ],
      freeResponse: [
        F('easy', S`Enter the residue of $e^z/z^2$ at $z = 0$.`, 1, 1e-6,
          () => residue(z => mul(cexp(z), inv(mul(z, z))), [0, 0], 1)[0],
          S`Find the coefficient of $1/z$.`, S`$e^z/z^2 = 1/z^2 + 1/z + \cdots$.`),
        F('easy', S`Enter the residue of $z/(z^2+1)$ at $z = i$.`, 0.5, 1e-6,
          () => residue(z => { const zz = mul(z, z); return mul(z, inv([zz[0] + 1, zz[1]])); }, [0, 1], 0.5)[0],
          S`For a simple pole use $p(z_0)/q'(z_0)$.`, S`$i/(2i) = 1/2$.`),
        F('medium', S`Evaluate $\int_{-\infty}^{\infty}\frac{dx}{x^4+1}$ to 3 decimals.`, 2.221, 0.0006,
          () => line(x => 1 / (x ** 4 + 1)),
          S`Two poles lie in the upper half-plane, at $e^{i\pi/4}$ and $e^{3i\pi/4}$.`, S`The residues sum to $-i/(2\sqrt2)$, so the integral is $\pi/\sqrt2 \approx 2.221$.`),
        F('medium', S`Evaluate $\int_0^{2\pi}\frac{d\theta}{2+\cos\theta}$ to 3 decimals.`, 3.628, 0.0006,
          () => simpson(t => 1 / (2 + Math.cos(t)), 0, 2 * Math.PI),
          S`Put $z = e^{i\theta}$ and integrate around the unit circle.`, S`The one inner pole is $z = \sqrt3 - 2$, giving $2\pi/\sqrt3 \approx 3.628$.`),
        F('hard', S`Evaluate $\int_{-\infty}^{\infty}\frac{\cos 2x}{x^2+1}\,dx$ to 3 decimals.`, 0.425, 0.0006,
          () => 2 * simpson(x => Math.cos(2 * x) / (x * x + 1), 0, 100 * Math.PI, 40000),
          S`Integrate $e^{2iz}/(z^2+1)$. Using $\cos 2z$ directly grows on both arcs.`, S`Closing upward gives $2\pi i\, e^{-2}/(2i) = \pi e^{-2} \approx 0.425$.`),
        F('hard', S`Evaluate $\int_{-\infty}^{\infty}\frac{\sin x}{x}\,dx$ to 3 decimals.`, 3.142, 0.0006,
          () => { const L = 100 * Math.PI; return 2 * (simpson(x => x === 0 ? 1 : Math.sin(x) / x, 0, L, 20000) + 1 / L); },
          S`The pole of $e^{iz}/z$ sits on the path. Indent around it.`, S`A small semicircle around $0$ contributes half a residue, so the integral equals $\pi$.`)
      ],
      multiPart: chain('hard', S`Evaluate $I = \int_{-\infty}^\infty \frac{dx}{(x^2+4)(x^2+9)}$ by closing in the upper half-plane.`, [
        Q(S`The residue at $z = 2i$ is $bi$ with $b$ real. Enter $b$.`, -0.05, 1e-5, () => residue(z => { const zz = mul(z, z); return inv(mul([zz[0] + 4, zz[1]], [zz[0] + 9, zz[1]])); }, [0, 2], 0.4)[1], S`$1/(4i\cdot 5) = -i/20$.`),
        Q(S`The residue at $z = 3i$ is $ci$. Enter $c$ to 4 decimals.`, 0.0333, 0.00006, () => residue(z => { const zz = mul(z, z); return inv(mul([zz[0] + 4, zz[1]], [zz[0] + 9, zz[1]])); }, [0, 3], 0.4)[1], S`$1/((-9+4)\cdot 6i) = i/30$.`),
        Q(S`Enter $I$ to 4 decimals.`, 0.1047, 0.00006, () => line(x => 1 / ((x * x + 4) * (x * x + 9))), S`$2\pi i(-i/20 + i/30) = \pi/30 \approx 0.1047$.`),
        Q(S`Check the arc: on radius $R$, the integral over the semicircle is at most of order $R^{-p}$. Enter $p$.`, 3, 0.02, () => { const size = R => Math.PI * R / ((R * R - 4) * (R * R - 9)); return -Math.log(size(2000) / size(1000)) / Math.log(2); }, S`The integrand is of order $R^{-4}$ and the arc length of order $R$, so $p = 3$.`)
      ], S`Two residues and one arc estimate gave the real integral.`),
      strategySelect: pick('medium', S`You need $\oint_{|z|=1} z^4 e^{1/z}\,dz$.`,
        [S`Apply the simple pole limit $\lim z f(z)$`, S`Expand $e^{1/z}$ and read the coefficient of $1/z$`, S`Use Cauchy's theorem and answer $0$`, S`Differentiate $z^4$ four times`], 1,
        S`The term $z^4\cdot z^{-5}/5!$ gives the residue $1/120$, so the integral is $2\pi i/120$.`,
        [S`The singularity is essential, so that limit does not exist.`, S`The function is not analytic at $0$, inside the contour.`, S`Derivative formulas apply to finite order poles with an analytic numerator.`]),
      flashCards: cards(
        [S`How do you find the residue at a pole of order $m$?`, S`$\frac{1}{(m-1)!}\lim_{z\to z_0}\frac{d^{m-1}}{dz^{m-1}}\big[(z-z_0)^mf(z)\big]$.`],
        [S`Why does a pole on the contour need extra care?`, S`The integral does not converge as written. A principal value or an indentation must be chosen.`],
        [S`How do you turn a trigonometric integral over a period into a contour integral?`, S`Set $z = e^{i\theta}$, $\cos\theta = (z + 1/z)/2$, and $d\theta = dz/(iz)$.`]),
      verificationHabits: habits(
        ['Sign', S`Check orientation. A clockwise contour adds a minus sign.`],
        ['Domain', S`List which singularities lie inside, using their moduli.`],
        ['Special value', S`A real integrand must give a real answer, and a positive one a positive answer.`],
        ['Failure condition', S`Bound the closing arc before you drop it.`]),
      counterexamples: counter(
        [S`A loop around a singularity always gives a nonzero integral.`, S`$\oint_{|z|=1} dz/z^2 = 0$, although $0$ is a pole inside the loop.`, S`Only the coefficient of $1/(z-z_0)$ counts.`],
        [S`The residue equals $\lim_{z\to z_0}(z-z_0)f(z)$ at every pole.`, S`For $f = 1/z^2 + 1/z$ the product $zf = 1/z + 1$ diverges, while the residue is $1$.`, S`The limit formula holds for simple poles.`])
    },

    'laplace-response': {
      exercises: [
        M('easy', S`What is the Laplace transform of the constant function $1$ for $\operatorname{Re}s > 0$?`,
          [S`$1$`, S`$1/s$`, S`$s$`, S`$1/s^2$`], 1,
          S`Integrate $e^{-st}$ from $0$ to $\infty$.`, S`$\int_0^\infty e^{-st}dt = 1/s$.`,
          [S`$1$ is the transform of a delta function at $t = 0$.`, S`$s$ corresponds to a derivative of the delta.`, S`$1/s^2$ is the transform of $t$.`]),
        M('medium', S`Which operation in time gives the product $F(s)G(s)$?`,
          [S`$f(t)g(t)$`, S`$f(t) + g(t)$`, S`$\int_0^t f(\tau)g(t-\tau)\,d\tau$`, S`$f(g(t))$`], 2,
          S`Think of a linear system driven by $g$ with impulse response $f$.`, S`The convolution transforms to the product.`,
          [S`A pointwise product transforms to a contour convolution in $s$.`, S`A sum transforms to $F + G$.`, S`Composition has no simple transform rule.`]),
        M('medium', S`A causal system has transform poles at $s = -1 \pm 5i$. How does its free response behave?`,
          [S`Grows while oscillating`, S`Decays without oscillating`, S`Oscillates at constant amplitude`, S`Decays while oscillating`], 3,
          S`Read the real and imaginary parts separately.`, S`The real part $-1$ gives decay $e^{-t}$ and the imaginary part gives angular frequency $5$.`,
          [S`Growth needs a positive real part.`, S`A nonzero imaginary part gives oscillation.`, S`Constant amplitude needs poles on the imaginary axis.`]),
        M('hard', S`Let $u_a(t)$ switch from $0$ to $1$ at $t = a > 0$. What is the transform of $u_a(t)f(t-a)$?`,
          [S`$e^{-as}F(s)$`, S`$F(s-a)$`, S`$e^{as}F(s)$`, S`$F(s)/a$`], 0,
          S`Change variable to $\tau = t - a$.`, S`$\int_a^\infty e^{-st}f(t-a)\,dt = e^{-as}F(s)$.`,
          [S`A shift in $s$ comes from multiplying by $e^{at}$ in time.`, S`A positive exponent would advance the signal before $t = 0$.`, S`Division by $a$ comes from no time shift.`])
      ],
      freeResponse: [
        F('easy', S`Let $f(t) = te^{-2t}$. Enter $F(1)$ to 3 decimals.`, 0.111, 0.0006,
          () => simpson(t => t * Math.exp(-3 * t), 0, 30, 3000),
          S`Shift the transform of $t$.`, S`$F(s) = 1/(s+2)^2$, so $F(1) = 1/9$.`),
        F('easy', S`Solve $y'' + 3y' + 2y = 0$ with $y(0) = 1$, $y'(0) = 0$. Enter $y(1)$ to 3 decimals.`, 0.600, 0.0006,
          () => rk4((_, y) => [y[1], -3 * y[1] - 2 * y[0]], [1, 0], 0, 1)[0],
          S`$Y = (s+3)/((s+1)(s+2))$.`, S`$y = 2e^{-t} - e^{-2t}$, so $y(1) \approx 0.600$.`),
        F('medium', S`A response has $F(s) = \frac{10}{s(s^2+2s+5)}$. Enter $\lim_{t\to\infty}f(t)$.`, 2, 1e-4,
          () => rk4((_, y) => [y[1], y[2], -5 * y[1] - 2 * y[2]], [0, 0, 10], 0, 20, 4000)[0],
          S`Check the poles of $sF(s)$, then use the final value theorem.`, S`The other poles are $-1 \pm 2i$, so $f \to \lim sF = 10/5 = 2$.`),
        F('medium', S`For $F(s) = \frac{3s+1}{s^2+4}$, enter the initial value $f(0^+)$.`, 3, 1e-6,
          () => { const S0 = 1e8; return S0 * (3 * S0 + 1) / (S0 * S0 + 4); },
          S`Use $\lim_{s\to\infty}sF(s)$.`, S`$f = 3\cos 2t + \tfrac12\sin 2t$, so $f(0) = 3$.`),
        F('hard', S`Solve $y' + y = \delta(t-1)$ with $y(0) = 0$. Enter $y(2)$ to 3 decimals.`, 0.368, 0.0006,
          () => { const pulse = t => Math.abs(t - 1) < 0.01 ? 50 * (1 + Math.cos(Math.PI * (t - 1) / 0.01)) : 0; return rk4((t, y) => [pulse(t) - y[0]], [0], 0, 2, 20000)[0]; },
          S`The impulse makes $y$ jump by $1$ at $t = 1$.`, S`$Y = e^{-s}/(s+1)$, so $y = e^{-(t-1)}$ for $t > 1$ and $y(2) = e^{-1} \approx 0.368$.`),
        F('hard', S`For $F(s) = 1/(s^2+1)$, the limit of $sF(s)$ as $s \to 0$ is $0$. Enter the actual value of $f(t)$ at $t = 5\pi/2$.`, 1, 1e-6,
          () => rk4((_, y) => [y[1], -y[0]], [0, 1], 0, 5 * Math.PI / 2, 4000)[0],
          S`Invert the transform. Check the poles before using a limit theorem.`, S`$f = \sin t$ equals $1$ there. The poles $\pm i$ lie on the axis, so no final value exists.`)
      ],
      multiPart: chain('hard', S`A series circuit has $L = 2$ H and $R = 4\ \Omega$. At $t = 0$ a $12$ V source switches on, with zero initial current. Then $I(s) = \frac{12}{s(2s+4)}$.`, [
        Q(S`Enter the residue of $I(s)$ at $s = 0$, in amperes.`, 3, 1e-6, () => residue(s => mul([12, 0], inv(mul(s, [2 * s[0] + 4, 2 * s[1]]))), [0, 0], 0.5)[0], S`$12/4 = 3$ A, the steady current.`),
        Q(S`Enter the residue of $I(s)$ at $s = -2$.`, -3, 1e-6, () => residue(s => mul([12, 0], inv(mul(s, [2 * s[0] + 4, 2 * s[1]]))), [-2, 0], 0.5)[0], S`$12/((-2)\cdot 2) = -3$ A.`),
        Q(S`Enter $i(0.5\ \mathrm{s})$ in amperes, to 3 decimals.`, 1.896, 0.0006, () => rk4((_, i) => [(12 - 4 * i[0]) / 2], [0], 0, 0.5)[0], S`$i = 3(1 - e^{-2t})$, so $i(0.5) \approx 1.896$ A.`),
        Q(S`Check the start: enter $di/dt$ at $0^+$ in A/s.`, 6, 1e-3, () => rk4((_, i) => [(12 - 4 * i[0]) / 2], [0], 0, 1e-6, 1)[0] / 1e-6, S`With no current, the whole $12$ V falls across the inductor: $12/2 = 6$ A/s.`)
      ], S`The poles gave the steady state and the transient, and circuit physics confirmed the start.`),
      strategySelect: pick('medium', S`A system is at rest and receives a force that equals $1$ for $0 < t < 2$ and $0$ afterward.`,
        [S`Treat the force as $1$ for all time`, S`Write it as $1 - u_2(t)$ and use the time-shift rule`, S`Apply the final value theorem first`, S`Multiply the transforms of the two time intervals`], 1,
        S`One step response, subtracted from itself after a delay of $2$, solves the whole problem.`,
        [S`The response after $t = 2$ would be wrong.`, S`A limit gives no time history.`, S`The force is a sum of switched terms, not a convolution of them.`]),
      flashCards: cards(
        [S`What is a transfer function?`, S`The ratio of output transform to input transform for a linear time-invariant system at rest.`],
        [S`Why does the transform of a derivative contain $f(0)$?`, S`Integration by parts leaves a boundary term at $t = 0$.`],
        [S`How do you invert a rational transform?`, S`Split it into partial fractions, or sum the residues of $e^{st}F(s)$.`]),
      verificationHabits: habits(
        ['Special value', S`Test $t = 0$ against $\lim sF(s)$ as $s \to \infty$.`],
        ['Failure condition', S`Before the final value theorem, confirm every pole of $sF$ has negative real part.`],
        ['Dimensions', S`$s$ has units of inverse time, and $F$ carries the units of $f$ times time.`],
        ['Limiting case', S`Remove the damping or the forcing and compare with the known response.`]),
      counterexamples: counter(
        [S`$\lim_{s\to0}sF(s)$ always gives the long-time value of $f$.`, S`$f = e^{t}$ has $sF = s/(s-1) \to 0$, yet $f \to \infty$.`, S`The theorem needs all poles of $sF$ in the left half-plane.`],
        [S`The transform of a product is the product of the transforms.`, S`Take $f = g = 1$: the product transforms to $1/s$, while $F G = 1/s^2$.`, S`Products of transforms correspond to convolution.`])
    },

    'asymptotic-methods': {
      exercises: [
        M('easy', S`What does $f = o(g)$ as $x \to \infty$ mean?`,
          [S`$f/g \to 1$`, S`$f/g \to 0$`, S`$f/g$ stays bounded`, S`$f - g \to 0$`], 1,
          S`Little-o means negligible.`, S`$f$ becomes negligible compared with $g$.`,
          [S`That is $f \sim g$.`, S`A bounded ratio is $f = O(g)$.`, S`A difference condition does not compare sizes.`]),
        M('medium', S`The exponent in $\int_0^1 e^{-\lambda x}h(x)\,dx$ peaks at the endpoint $x = 0$ with $h(0) \ne 0$. How does the integral scale as $\lambda \to \infty$?`,
          [S`$\lambda^{-1/2}$`, S`$e^{-\lambda}$`, S`$\lambda^{-1}$`, S`$\lambda^{-2}$`], 2,
          S`Over what width does the exponential stay order one?`, S`The contributing width is $1/\lambda$ and the integral tends to $h(0)/\lambda$.`,
          [S`That power belongs to an interior quadratic maximum.`, S`The value at $x = 0$ is $1$, so no exponential suppression occurs.`, S`This would need $h(0) = 0$ with a linear zero.`]),
        M('medium', S`Stirling's formula satisfies $n!/S_n \to 1$, with $S_n = \sqrt{2\pi n}(n/e)^n$. What happens to the difference $n! - S_n$?`,
          [S`It tends to $0$`, S`It stays bounded`, S`It tends to $1$`, S`It grows without bound`], 3,
          S`The relative error is about $1/(12n)$.`, S`The absolute error is about $n!/(12n)$, which grows rapidly.`,
          [S`Relative accuracy does not force absolute accuracy.`, S`A factorial divided by $12n$ is unbounded.`, S`The limit $1$ belongs to the ratio.`]),
        M('hard', S`For a divergent asymptotic series at a fixed large $\lambda$, how should you truncate?`,
          [S`Near the smallest term`, S`As late as possible`, S`After the first negative term`, S`At term number $\lambda^2$`], 0,
          S`Terms shrink and then grow.`, S`The error is comparable to the first omitted term, which is smallest near the turning point.`,
          [S`Later terms grow, so more terms worsen the result.`, S`The sign of a term does not set the best order.`, S`For factorial growth the turning point is near $\lambda$.`])
      ],
      freeResponse: [
        F('easy', S`Enter the percent error of $\sqrt{2\pi n}(n/e)^n$ as an estimate of $10!$, to 2 decimals.`, 0.83, 0.006,
          () => { let f = 1; for (let n = 2; n <= 10; n++) f *= n; return 100 * (f - Math.sqrt(20 * Math.PI) * (10 / Math.E) ** 10) / f; },
          S`$10! = 3628800$.`, S`The estimate is about $3598696$, low by $0.83\%$, close to $1/(12n)$.`),
        F('easy', S`Enter the leading estimate of $\int_{-\infty}^{\infty}e^{-50x^2}\cos x\,dx$ to 3 decimals.`, 0.251, 0.0006,
          () => simpson(x => Math.exp(-50 * x * x), -2, 2, 2000),
          S`Only the neighborhood of $x = 0$ matters.`, S`$\cos 0\cdot\sqrt{\pi/50} \approx 0.251$. The exact value is about $0.249$.`),
        F('medium', S`Evaluate $\int_{-\infty}^{\infty}x^2e^{-100(x-1)^2}\,dx$ to 4 decimals.`, 0.1781, 0.00006,
          () => simpson(x => x * x * Math.exp(-100 * (x - 1) ** 2), 0, 2, 2000),
          S`Set $x = 1 + t$. Keep both the leading term and the $t^2$ correction.`, S`$\sqrt{\pi/100}\,(1 + 1/200) \approx 0.1781$.`),
        F('medium', S`In $\sum_{n\ge0}(-1)^n n!/\lambda^{n+1}$ with $\lambda = 10$, enter the size of the smallest term in units of $10^{-5}$, to 2 decimals.`, 3.63, 0.006,
          () => { let term = 0.1, small = term; for (let n = 1; n < 30; n++) { term *= n / 10; small = Math.min(small, term); } return small * 1e5; },
          S`The ratio of successive terms is $n/\lambda$.`, S`Terms $n = 9$ and $n = 10$ tie at $10!/10^{11} \approx 3.63\times10^{-5}$.`),
        F('hard', S`Enter the leading large-$\lambda$ estimate of $\int_0^\infty \sqrt{x}\,e^{-\lambda x}\cos x\,dx$ at $\lambda = 100$, multiplied by $1000$, to 3 decimals.`, 0.886, 0.0006,
          () => 1000 * simpson(u => 2 * u * u * Math.exp(-100 * u * u), 0, 1, 4000),
          S`The weight vanishes at the endpoint, so the power is not $1/\lambda$.`, S`$\int_0^\infty\sqrt x e^{-\lambda x}dx = \sqrt\pi/(2\lambda^{3/2})$, giving $0.886$.`),
        F('hard', S`Use $J_0(x) \approx \sqrt{2/(\pi x)}\cos(x - \pi/4)$ to estimate $J_0(50)$ to 3 decimals.`, 0.056, 0.0006,
          () => besselJ0(50),
          S`Reduce the angle in radians.`, S`The amplitude is $0.1128$ and the cosine is about $0.497$, giving $0.056$. Keeping the phase matters as much as the amplitude.`)
      ],
      multiPart: chain('hard', S`Apply Laplace's method to $n! = \int_0^\infty e^{\phi(t)}\,dt$ with $\phi(t) = n\ln t - t$ and $n = 20$.`, [
        Q(S`Enter the location $t_*$ of the maximum of $\phi$.`, 20, 1e-6, () => bisect(t => 20 / t - 1, 1, 100), S`$\phi' = n/t - 1 = 0$ gives $t_* = n$.`),
        Q(S`Enter $\phi''(t_*)$.`, -0.05, 1e-6, () => { const h = 1e-2, p = t => 20 * Math.log(t) - t; return (p(20 + h) - 2 * p(20) + p(20 - h)) / (h * h); }, S`$\phi'' = -n/t^2 = -1/20$.`),
        Q(S`Enter the Laplace estimate of $\ln 20!$ to 3 decimals.`, 42.331, 0.0006, () => 20 * Math.log(20) - 20 + Math.log(simpson(x => Math.exp(-0.05 * x * x / 2), -60, 60, 2000)), S`$\phi(20) + \tfrac12\ln(2\pi\cdot 20) \approx 42.331$.`),
        Q(S`Check the error: enter $\ln 20!$ minus your estimate, to 4 decimals.`, 0.0042, 0.00006, () => { let total = 0; for (let n = 2; n <= 20; n++) total += Math.log(n); return total - (20 * Math.log(20) - 20 + 0.5 * Math.log(40 * Math.PI)); }, S`The gap is close to $1/(12\cdot 20) \approx 0.0042$, the next term in Stirling's series.`)
      ], S`A maximum, a curvature, and a Gaussian gave a factorial to within half a percent.`),
      strategySelect: pick('medium', S`You want several terms of $\int_0^\infty e^{-\lambda x}g(x)\,dx$ for large $\lambda$, with $g$ smooth near $0$ and bounded.`,
        [S`Expand $g$ about $x = 0$ and integrate term by term as an asymptotic series`, S`Expand $g$ about its maximum`, S`Use stationary phase`, S`Replace the integral by $g(\infty)/\lambda$`], 0,
        S`This is Watson's lemma: the endpoint controls every power of $1/\lambda$.`,
        [S`The exponential weight concentrates at $x = 0$, not at the maximum of $g$.`, S`Stationary phase treats oscillatory exponents.`, S`Large $x$ is exponentially suppressed.`]),
      flashCards: cards(
        [S`What is Watson's lemma used for?`, S`The large-$\lambda$ series of $\int_0^\infty e^{-\lambda x}g(x)\,dx$ from the behavior of $g$ near $0$.`],
        [S`Why does Laplace's method produce a Gaussian?`, S`Near a smooth interior maximum the exponent is quadratic to leading order.`],
        [S`How do you find the width of the region that dominates?`, S`Find where the exponent has dropped by about one from its maximum.`]),
      verificationHabits: habits(
        ['Order of magnitude', S`Estimate height times width before computing.`],
        ['Limiting case', S`The relative error should shrink as $\lambda$ grows.`],
        ['Failure condition', S`Check for a maximum at an endpoint, a vanishing weight, or several equal peaks.`],
        ['Dimensions', S`In a physical integral, $\lambda x^2$ must be dimensionless.`]),
      counterexamples: counter(
        [S`If $f \sim g$, then $f - g \to 0$.`, S`$f = x^2 + x$ and $g = x^2$ have ratio tending to $1$ and difference $x$.`, S`Asymptotic equivalence is a relative statement.`],
        [S`Adding more terms of an asymptotic series always improves the estimate.`, S`In $\sum(-1)^n n!/10^{n+1}$ the term at $n = 25$ has size about $0.155$, larger than the whole sum of about $0.09$.`, S`At fixed $\lambda$ the series may diverge.`])
    }
  });

  window.DeepenContent.add('landau-math-methods', {
    'gamma-bessel': {
      exercises: [
        M('easy', S`What is $\Gamma(1)$?`, [S`$1$`, S`$0$`, S`$\sqrt\pi$`, S`Undefined`], 0,
          S`Integrate $e^{-t}$ from $0$ to $\infty$.`, S`$\int_0^\infty e^{-t}dt = 1$, matching $0! = 1$.`,
          [S`This takes $0!$ to be $0$. The argument is shifted: $\Gamma(n+1) = n!$, so $\Gamma(1) = 0! = 1$.`, S`That is $\Gamma(1/2)$.`, S`The integral converges at $x = 1$.`]),
        M('medium', S`What is $J_1(0)$, given $J_\nu(x) \approx (x/2)^\nu/\Gamma(\nu+1)$ for small $x$?`, [S`$1$`, S`$1/2$`, S`$0$`, S`Divergent`], 2,
          S`Set $\nu = 1$.`, S`$J_1(x) \approx x/2$, which vanishes at the origin.`,
          [S`Only $J_0$ equals $1$ at the origin.`, S`$1/2$ is the slope of $J_1$ at $0$.`, S`The divergent solution is $Y_1$.`]),
        M('medium', S`How does the envelope of $J_0(x)$ behave for large $x$?`, [S`Like $1/x$`, S`Like $x^{-1/2}$`, S`Like $e^{-x}$`, S`It stays constant`], 1,
          S`Think of energy spreading over a growing circle.`, S`A cylindrical wave has intensity $\propto 1/r$, so its amplitude falls as $r^{-1/2}$.`,
          [S`That is the amplitude law for spherical waves in three dimensions.`, S`Exponential decay belongs to the modified function $K_0$.`, S`The wave spreads, so its amplitude falls.`]),
        M('hard', S`Why does the continuation of $\Gamma(x)$ have a pole at $x = 0$?`, [S`The integral $\int e^{-t}dt$ vanishes`, S`$\Gamma(x) = \Gamma(x+1)/x$ and $\Gamma(1) = 1 \ne 0$`, S`Factorials are undefined for integers`, S`$\Gamma$ is periodic`], 1,
          S`Solve the recursion for $\Gamma(x)$.`, S`The numerator tends to $1$ while the denominator tends to $0$.`,
          [S`That integral equals $1$.`, S`Factorials of nonnegative integers are defined.`, S`$\Gamma$ is not periodic.`])
      ],
      freeResponse: [
        F('easy', S`Evaluate $\int_0^\infty x^3e^{-2x}\,dx$.`, 0.375, 1e-6,
          () => simpson(x => x ** 3 * Math.exp(-2 * x), 0, 30, 4000),
          S`Substitute $t = 2x$.`, S`$\Gamma(4)/2^4 = 6/16 = 0.375$.`),
        F('easy', S`Evaluate $\int_0^\infty x^4e^{-x^2}\,dx$ to 3 decimals.`, 0.665, 0.0006,
          () => simpson(x => x ** 4 * Math.exp(-x * x), 0, 8, 2000),
          S`Substitute $t = x^2$.`, S`$\tfrac12\Gamma(5/2) = 3\sqrt\pi/8 \approx 0.665$.`),
        F('medium', S`Using analytic continuation, enter $\Gamma(-1/2)$ to 3 decimals.`, -3.545, 0.0006,
          () => simpson(u => 2 * Math.exp(-u * u), 0, 8, 2000) / -0.5,
          S`The integral diverges here. Use $\Gamma(x+1) = x\Gamma(x)$ backward.`, S`$\Gamma(-1/2) = \Gamma(1/2)/(-1/2) = -2\sqrt\pi \approx -3.545$.`),
        F('medium', S`A circular drum of radius $0.15$ m has wave speed $100$ m/s. With $j_{0,1} \approx 2.4048$, enter its fundamental frequency in Hz, to 1 decimal.`, 255.2, 0.06,
          () => bisect(besselJ0, 2, 3) * 100 / (2 * Math.PI * 0.15),
          S`Use $k = j_{0,1}/R$ and $f = ck/2\pi$.`, S`$f = 2.4048\times100/(2\pi\times0.15) \approx 255.2$ Hz.`),
        F('hard', S`The first two zeros of $J_0$ are about $2.4048$ and $5.5201$. Enter the ratio of the second axisymmetric drum frequency to the first, to 3 decimals.`, 2.295, 0.0006,
          () => bisect(besselJ0, 5, 6) / bisect(besselJ0, 2, 3),
          S`Frequencies are proportional to the zeros.`, S`$5.5201/2.4048 \approx 2.295$. It is not an integer, so a drum is not harmonic like a string.`),
        F('hard', S`The volume of the unit ball in $n$ dimensions is $\pi^{n/2}/\Gamma(n/2+1)$. Enter it for $n = 5$, to 3 decimals.`, 5.264, 0.0006,
          () => simpson(x => Math.PI ** 2 / 2 * (1 - x * x) ** 2, -1, 1),
          S`You need $\Gamma(7/2) = 15\sqrt\pi/8$.`, S`$8\pi^2/15 \approx 5.264$.`)
      ],
      multiPart: chain('hard', S`Use the series $J_0(x) = \sum_{m\ge0}\frac{(-1)^m}{(m!)^2}(x/2)^{2m}$.`, [
        Q(S`Enter the coefficient of $x^2$.`, -0.25, 1e-4, () => (besselJ0(0.001) - 1) / 1e-6, S`The $m = 1$ term is $-x^2/4$.`),
        Q(S`Enter the coefficient of $x^4$ as a decimal.`, 0.015625, 1e-5, () => (besselJ0(0.2) - 1 + 0.2 ** 2 / 4 + 0.2 ** 6 / 2304) / 0.2 ** 4, S`$1/(4\cdot16) = 1/64$.`),
        Q(S`Add the first three terms at $x = 1$. Enter the value to 4 decimals.`, 0.7656, 0.00006, () => { let term = 1, sum = 1; for (let m = 1; m < 3; m++) { term *= -0.25 / (m * m); sum += term; } return sum; }, S`$1 - 1/4 + 1/64 = 0.765625$.`),
        Q(S`Check the error: enter your sum minus $J_0(1) \approx 0.765198$, times $1000$, to 3 decimals.`, 0.427, 0.0006, () => 1000 * (0.765625 - besselJ0(1)), S`The error is about $0.427\times10^{-3}$, just below the next term $1/2304 \approx 0.434\times10^{-3}$, as an alternating series with shrinking terms predicts.`)
      ], S`Three terms give $J_0(1)$ with an error below $5\times10^{-4}$.`),
      strategySelect: pick('medium', S`You meet $\int_0^\infty t^{3/2}e^{-t}\,dt$ in a velocity average.`,
        [S`Integrate by parts until the power is zero`, S`Recognize $\Gamma(5/2)$ and apply the recursion down to $\Gamma(1/2)$`, S`Treat it as $(3/2)!$ computed by multiplying $3/2$ by $1/2$`, S`Expand $e^{-t}$ in a power series`], 1,
        S`$\Gamma(5/2) = \tfrac32\cdot\tfrac12\sqrt\pi = 3\sqrt\pi/4$.`,
        [S`A half-integer power never reaches zero by repeated differentiation.`, S`This drops the factor $\Gamma(1/2) = \sqrt\pi$.`, S`The term-by-term integrals diverge.`]),
      flashCards: cards(
        [S`What is the reflection formula for $\Gamma$?`, S`$\Gamma(x)\Gamma(1-x) = \pi/\sin\pi x$ for non-integer $x$.`],
        [S`Why do Bessel functions appear in circular geometry?`, S`Separating the Laplacian in polar coordinates gives Bessel's equation for the radial factor.`],
        [S`How do you choose between $J_\nu$ and $Y_\nu$?`, S`Keep only $J_\nu$ when the domain includes the origin and the field must be finite.`]),
      verificationHabits: habits(
        ['Special value', S`Test against $\Gamma(1) = 1$, $\Gamma(1/2) = \sqrt\pi$, and $J_0(0) = 1$.`],
        ['Domain', S`Check whether you use the integral or its analytic continuation.`],
        ['Dimensions', S`A Bessel argument $kr$ must be dimensionless.`],
        ['Order of magnitude', S`Zeros of $J_0$ lie about $\pi$ apart at large argument.`]),
      counterexamples: counter(
        [S`The rule $f(x+1) = xf(x)$ with $f(1) = 1$ determines the Gamma function.`, S`$f(x) = \Gamma(x)(1 + 0.1\sin 2\pi x)$ obeys both, yet $f(1.25) = 1.1\,\Gamma(1.25)$.`, S`Uniqueness needs an extra condition, such as log-convexity for $x > 0$.`],
        [S`Every solution of Bessel's equation of order zero is bounded near the origin.`, S`$Y_0(x) \approx (2/\pi)\ln x$ plus a constant, which tends to $-\infty$ as $x \to 0$.`, S`The origin is a singular point, and regularity is an added condition.`])
    },

    'legendre-boundary-modes': {
      exercises: [
        M('easy', S`How does $P_\ell(-x)$ relate to $P_\ell(x)$?`, [S`It is equal`, S`It equals $(-1)^\ell P_\ell(x)$`, S`It equals $-P_\ell(x)$`, S`There is no relation`], 1,
          S`Check $P_1$ and $P_2$.`, S`The polynomials alternate between even and odd with $\ell$.`,
          [S`$P_1 = x$ changes sign.`, S`$P_2$ is even.`, S`The differential equation is symmetric under $x \to -x$.`]),
        M('medium', S`How many zeros does $P_\ell$ have in $(-1,1)$?`, [S`$\ell - 1$`, S`$2\ell$`, S`$\ell$`, S`$\ell + 1$`], 2,
          S`Test $\ell = 1$ and $\ell = 2$.`, S`All $\ell$ roots are real, simple, and inside the interval.`,
          [S`$P_1 = x$ has one zero, not none.`, S`A degree $\ell$ polynomial has at most $\ell$ zeros.`, S`This exceeds the degree.`]),
        M('medium', S`Outside a sphere with no charge at infinity, which radial factor goes with $P_\ell$?`, [S`$r^\ell$`, S`$r^{-\ell}$`, S`$\ln r$`, S`$r^{-(\ell+1)}$`], 3,
          S`The radial equation has two power solutions.`, S`The solution that decays at infinity is $r^{-(\ell+1)}$.`,
          [S`This grows at infinity and belongs to the interior.`, S`This power does not solve the radial Laplace equation for $\ell \ge 1$.`, S`A logarithm belongs to two dimensions.`]),
        M('hard', S`Why do we discard the second solution $Q_\ell(\cos\theta)$ for a full sphere?`, [S`It is singular at the poles`, S`It is not a solution of the equation`, S`It is orthogonal to nothing`, S`It is always zero`], 0,
          S`Look at $Q_0 = \tfrac12\ln\frac{1+x}{1-x}$.`, S`$Q_\ell$ diverges logarithmically at $x = \pm1$, which are the poles of the sphere.`,
          [S`It solves the same second-order equation.`, S`Orthogonality is not the reason. Regularity is.`, S`$Q_\ell$ is a nonzero independent solution.`])
      ],
      freeResponse: [
        F('easy', S`Enter $P_3(0.5)$ for $P_3 = (5x^3 - 3x)/2$.`, -0.4375, 1e-6,
          () => legendre(3, 0.5), S`Substitute, or use the recursion.`, S`$(0.625 - 1.5)/2 = -0.4375$.`),
        F('easy', S`Enter $\int_{-1}^1 P_3^2\,dx$ to 4 decimals.`, 0.2857, 0.00006,
          () => simpson(x => legendre(3, x) ** 2, -1, 1), S`Use $2/(2\ell+1)$.`, S`$2/7 \approx 0.2857$.`),
        F('medium', S`Enter the coefficient of $P_1$ in the Legendre expansion of $x^3$.`, 0.6, 1e-6,
          () => 1.5 * simpson(x => x ** 3 * x, -1, 1), S`$a_\ell = \frac{2\ell+1}{2}\int_{-1}^1 x^3P_\ell\,dx$.`, S`$\tfrac32\cdot\tfrac25 = \tfrac35$.`),
        F('medium', S`A sphere has surface potential $90\cos^2\theta$ volts and no charge inside. Enter the potential at its center in volts.`, 30, 1e-6,
          () => simpson(th => 90 * Math.cos(th) ** 2 * Math.sin(th), 0, Math.PI) / 2,
          S`Only the $\ell = 0$ term survives at $r = 0$.`, S`The center value is the surface average, $30$ V.`),
        F('hard', S`A sphere of radius $R$ with no charge inside has surface potential $90\cos^2\theta$ volts. Enter the potential in volts at $r = R/2$ on the axis $\theta = 0$.`, 45, 1e-4,
          () => { let total = 0; for (let l = 0; l <= 4; l++) { const a = (2 * l + 1) / 2 * simpson(x => 90 * x * x * legendre(l, x), -1, 1); total += a * 0.5 ** l; } return total; },
          S`Write $90x^2 = 30P_0 + 60P_2$ and attach $(r/R)^\ell$.`, S`$30 + 60\times\tfrac14 = 45$ V.`),
        F('hard', S`Let $g(x) = 1$ for $x > 0$ and $-1$ for $x < 0$. Enter the coefficient of $P_1$.`, 1.5, 1e-6,
          () => 1.5 * 2 * simpson(x => x, 0, 1),
          S`The function jumps, so it is not a finite polynomial. Integrate on each side.`, S`$a_1 = \tfrac32\cdot 2\int_0^1 x\,dx = \tfrac32$.`)
      ],
      multiPart: chain('hard', S`A sphere of radius $R = 0.1$ m has surface potential $10\cos\theta$ volts, with no charge elsewhere and zero potential at infinity.`, [
        Q(S`Enter the potential in volts at $r = 2R$, $\theta = 0$.`, 2.5, 1e-3, () => simpson(p => (4 - 1) / Math.pow(4 + 1 - 4 * Math.cos(p), 1.5) * 10 * Math.cos(p) * Math.sin(p), 0, Math.PI, 2000) / 2, S`Outside, $V = 10(R/r)^2\cos\theta$.`),
        Q(S`Enter the potential at $r = R/2$, $\theta = 0$.`, 5, 1e-3, () => simpson(p => (1 - 0.25) / Math.pow(1.25 - Math.cos(p), 1.5) * 10 * Math.cos(p) * Math.sin(p), 0, Math.PI, 2000) / 2, S`Inside, $V = 10(r/R)\cos\theta$.`),
        Q(S`Enter the jump $\partial_rV_{in} - \partial_rV_{out}$ at $r = R$, $\theta = 0$, in V/m.`, 300, 1e-2, () => { const h = 1e-7, R = 0.1; const inside = r => 10 * r / R, outside = r => 10 * (R / r) ** 2; return (inside(R) - inside(R - h)) / h - (outside(R + h) - outside(R)) / h; }, S`$10/R - (-20/R) = 30/R = 300$ V/m. This jump equals $\sigma/\varepsilon_0$.`),
        Q(S`Check the far field: enter $V(4R,0)/V(2R,0)$.`, 0.25, 1e-3, () => { const V = s => simpson(p => (s * s - 1) / Math.pow(s * s + 1 - 2 * s * Math.cos(p), 1.5) * Math.cos(p) * Math.sin(p), 0, Math.PI, 2000); return V(4) / V(2); }, S`A dipole potential falls as $r^{-2}$.`)
      ], S`One mode fixed the inside, the outside, and the surface charge.`),
      strategySelect: pick('medium', S`You need the Legendre expansion of $x^4$.`,
        [S`Compute $a_\ell$ for every $\ell$ up to infinity`, S`Use parity and degree: solve for $P_0, P_2, P_4$ only`, S`Use a Fourier sine series`, S`Set $x^4 = P_4$`], 1,
        S`An even quartic lies in the span of three even polynomials, so three coefficients finish it.`,
        [S`All coefficients above degree $4$ and all odd ones vanish.`, S`A sine series uses a different basis.`, S`$P_4$ has leading coefficient $35/8$ and lower terms.`]),
      flashCards: cards(
        [S`What is the generating function of the Legendre polynomials?`, S`$(1 - 2xt + t^2)^{-1/2} = \sum_{\ell\ge0}P_\ell(x)t^\ell$ for $|x| \le 1$, $|t| < 1$.`],
        [S`Why does orthogonality give each coefficient separately?`, S`Multiplying by $P_m$ and integrating removes every term except $\ell = m$.`],
        [S`How do you choose radial factors in a spherical shell?`, S`Keep both $r^\ell$ and $r^{-(\ell+1)}$ and fix them with the two boundary conditions.`]),
      verificationHabits: habits(
        ['Special value', S`Set $\theta = 0$, where every $P_\ell = 1$.`],
        ['Symmetry', S`Even boundary data use even $\ell$ only.`],
        ['Limiting case', S`Far from the sphere the lowest nonzero multipole dominates.`],
        ['Normalization', S`Remember $\int P_\ell^2 = 2/(2\ell+1)$, not $1$.`]),
      counterexamples: counter(
        [S`Legendre polynomials are orthonormal on $[-1,1]$.`, S`$\int_{-1}^1 P_1^2\,dx = 2/3$, not $1$.`, S`They are orthogonal with norm $2/(2\ell+1)$.`],
        [S`A Legendre series converges to the assigned value of $f$ at every point.`, S`Let $f = 1$ for $x \ge 0$ and $-1$ for $x < 0$. All even coefficients vanish, so every partial sum is odd and equals $0$ at $x = 0$, while $f(0) = 1$.`, S`At a jump the series takes the midpoint.`])
    },

    'elliptic-hypergeometric': {
      exercises: [
        M('easy', S`How does $K(k)$ vary as $k$ increases from $0$ toward $1$?`, [S`It decreases`, S`It stays $\pi/2$`, S`It increases without bound`, S`It tends to $1$`], 2,
          S`The integrand grows with $k$.`, S`The denominator shrinks, and $K$ diverges logarithmically at $k = 1$.`,
          [S`A smaller denominator makes the integrand larger.`, S`That holds only at $k = 0$.`, S`$K$ starts above $1$ and rises.`]),
        M('medium', S`What kind of function of $z$ is $\,{}_2F_1(-2,b;c;z)$?`, [S`A polynomial of degree at most $2$`, S`A rational function with a pole at $1$`, S`A logarithm`, S`A divergent series`], 0,
          S`Compute $(-2)_n$ for $n = 3$.`, S`$(-2)_3 = (-2)(-1)(0) = 0$, so all later terms vanish.`,
          [S`The series ends, so no pole can appear.`, S`A logarithm arises for $a = b = 1$, $c = 2$.`, S`A finite sum converges everywhere.`]),
        M('medium', S`What is the value of $E(k) = \int_0^{\pi/2}\sqrt{1-k^2\sin^2\theta}\,d\theta$ at $k = 1$?`, [S`$0$`, S`$1$`, S`$\pi/2$`, S`Divergent`], 1,
          S`The integrand becomes $\cos\theta$.`, S`$\int_0^{\pi/2}\cos\theta\,d\theta = 1$.`,
          [S`The integrand is positive on the interval.`, S`That is the value at $k = 0$.`, S`$K$ diverges at $k = 1$, but $E$ stays finite.`]),
        M('hard', S`For small amplitude $\theta_0$, which expression gives the pendulum period with its first correction?`, [S`$T_0(1 - \theta_0^2/16)$`, S`$T_0(1 + \theta_0^2/16)$`, S`$T_0(1 + \theta_0/4)$`, S`$T_0(1 + \theta_0^2/4)$`], 1,
          S`Use $K(k) \approx \frac\pi2(1 + k^2/4)$ with $k = \sin(\theta_0/2)$.`, S`$k^2 \approx \theta_0^2/4$, so the factor is $1 + \theta_0^2/16$.`,
          [S`A wider swing has weaker restoring force than the linear model, so the period grows.`, S`The period cannot depend on the sign of $\theta_0$, so no linear term appears.`, S`This forgets that $k \approx \theta_0/2$.`])
      ],
      freeResponse: [
        F('easy', S`Enter $K(0.5)$, with modulus $k = 0.5$, to 3 decimals.`, 1.686, 0.0006,
          () => { let a = 1, b = Math.sqrt(0.75); for (let i = 0; i < 8; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return Math.PI / (2 * a); },
          S`Use a table or the series in $k^2$.`, S`$K(0.5) \approx 1.686$.`),
        F('easy', S`Enter the rising factorial $(1/2)_3$.`, 1.875, 1e-6,
          () => [0, 1, 2].reduce((product, n) => product * (0.5 + n), 1),
          S`Multiply three factors that step by $1$.`, S`$\tfrac12\cdot\tfrac32\cdot\tfrac52 = 1.875$.`),
        F('medium', S`A pendulum is released from $90^\circ$. Enter $T/T_0 = 2K(\sin 45^\circ)/\pi$ to 2 decimals.`, 1.18, 0.006,
          () => quarterSwing(Math.PI / 2) / (Math.PI / 2),
          S`$K(1/\sqrt2) \approx 1.8541$.`, S`$2\times1.8541/\pi \approx 1.18$. The period is $18\%$ longer than the small-angle value.`),
        F('medium', S`Enter $\,{}_2F_1(1,1;2;0.5)$ to 3 decimals.`, 1.386, 0.0006,
          () => { let sum = 0; for (let n = 0; n < 60; n++) sum += 0.5 ** n / (n + 1); return sum; },
          S`The series equals $-\ln(1-z)/z$.`, S`$2\ln 2 \approx 1.386$.`),
        F('hard', S`Enter the value of $\,{}_2F_1(1,1;2;z)$, continued analytically, at $z = -3$, to 3 decimals.`, 0.462, 0.0006,
          () => simpson(t => 1 / (1 + 3 * t), 0, 1),
          S`The series diverges here. Use the closed form that agrees with it for $|z| < 1$.`, S`$-\frac{\ln(1-z)}{z} = \frac{\ln 4}{3} \approx 0.462$.`),
        F('hard', S`An ellipse has semi-axes $2$ and $1$. Its perimeter is $8E(k)$ with $k^2 = 3/4$. Enter the perimeter to 2 decimals.`, 9.69, 0.006,
          () => simpson(t => Math.hypot(2 * Math.sin(t), Math.cos(t)), 0, 2 * Math.PI, 2000),
          S`$E(\sqrt3/2) \approx 1.2111$.`, S`$8\times1.2111 \approx 9.69$.`)
      ],
      multiPart: chain('hard', S`A pendulum of length $1$ m swings with amplitude $60^\circ$. Take $g = 9.81$ m/s$^2$.`, [
        Q(S`Enter the small-angle period $T_0$ in seconds, to 3 decimals.`, 2.006, 0.0006, () => 2 * Math.PI * Math.sqrt(1 / G), S`$T_0 = 2\pi\sqrt{L/g}$.`),
        Q(S`Enter the modulus $k = \sin(\theta_0/2)$.`, 0.5, 1e-6, () => Math.sqrt((1 - Math.cos(60 * deg)) / 2), S`$k = \sin 30^\circ$.`),
        Q(S`Enter the exact period $T = 4\sqrt{L/g}\,K(k)$ to 3 decimals, with $K(0.5) \approx 1.68575$.`, 2.153, 0.0006, () => 4 * quarterSwing(60 * deg) / Math.sqrt(G), S`$T \approx 2.153$ s.`),
        Q(S`Check the series $T_0(1 + k^2/4)$: enter its percent error relative to $T$, to 1 decimal.`, 1.0, 0.06, () => { const T = 4 * ellipticK(0.5) / Math.sqrt(G), approx = 2 * Math.PI / Math.sqrt(G) * (1 + 0.25 / 4); return 100 * (T - approx) / T; }, S`The series gives $2.131$ s, about $1.0\%$ low.`)
      ], S`The elliptic integral fixed the exact period and measured the error of the common approximation.`),
      strategySelect: pick('medium', S`You must evaluate $\int_0^{\pi/2}\frac{d\theta}{\sqrt{4 - \sin^2\theta}}$ with a table of $K(k)$ by modulus.`,
        [S`Read $K(1/4)$`, S`Factor out $4$ and read $\tfrac12K(1/2)$`, S`Read $K(2)$`, S`Antidifferentiate with elementary functions`], 1,
        S`$\sqrt{4 - \sin^2\theta} = 2\sqrt{1 - (1/2)^2\sin^2\theta}$.`,
        [S`$1/4$ is the parameter $m = k^2$, not the modulus.`, S`The integrand must first be put in the standard form with a leading $1$.`, S`This integral has no elementary antiderivative.`]),
      flashCards: cards(
        [S`Define the complete elliptic integral of the second kind.`, S`$E(k) = \int_0^{\pi/2}\sqrt{1-k^2\sin^2\theta}\,d\theta$.`],
        [S`Why does the pendulum period diverge as the amplitude approaches $180^\circ$?`, S`Then $k \to 1$. The motion lingers near the unstable top.`],
        [S`How do you find the radius of convergence of a hypergeometric series?`, S`Apply the ratio test: the term ratio tends to $z$, so the radius is $1$ unless the series terminates.`]),
      verificationHabits: habits(
        ['Normalization', S`Confirm whether a table lists the modulus $k$ or the parameter $m = k^2$.`],
        ['Limiting case', S`At $k = 0$ both $K$ and $E$ equal $\pi/2$.`],
        ['Order of magnitude', S`An ellipse perimeter lies between $4\sqrt{a^2+b^2}$ and $2\pi a$ for $a \ge b$.`],
        ['Domain', S`Check $|z| < 1$ before you sum the series.`]),
      counterexamples: counter(
        [S`The hypergeometric series defines the function for every $z$.`, S`For $a = b = 1$, $c = 2$ and $z = 2$ the terms $2^n/(n+1)$ grow without bound.`, S`Outside the unit disk you need analytic continuation and a branch choice.`],
        [S`A pendulum's period does not depend on its amplitude.`, S`At $90^\circ$ amplitude the period is about $1.18$ times the small-angle value.`, S`Isochronism holds for the linearized equation.`])
    }
  });
})();
