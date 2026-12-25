/* Deeper practice for calculus3. */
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

  /* Numerical checks: difference quotients and midpoint sums. */
  const der = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
  const mid = (f, a, b, n = 4000) => {
    const h = (b - a) / n;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += f(a + (i + 0.5) * h);
    return sum * h;
  };
  const vel = (r, t) => r(t + 1e-5).map((v, i) => (v - r(t - 1e-5)[i]) / 2e-5);
  const acc = (r, t) => r(t + 1e-4).map((v, i) => (v - 2 * r(t)[i] + r(t - 1e-4)[i]) / 1e-8);
  const len = v => Math.hypot(...v);
  /* Line integral of a field F along the path r(t) for t from a to b. */
  const work = (F_, r, a, b, n = 2000) => mid(t => F_(r(t)).reduce((s, f, i) => s + f * vel(r, t)[i], 0), a, b, n);
  const line = (p, q) => t => p.map((v, i) => v + t * (q[i] - v));

  window.DeepenContent.add('calculus3', {
    'vectors-space': {
      freeResponse: [
        F('hard', S`A drone hovers at $(1, 2, 3)$ (meters) below a flat roof that lies in the plane $x + 2y + 2z = 24$. How far is the drone from the roof plane, in meters? Give a fraction or 4 decimals.`,
          [4.3333, '13/3'], 6e-5, () => Math.abs(1 + 4 + 6 - 24) / Math.hypot(1, 2, 2),
          S`Use the normal vector of the plane.`,
          S`$\frac{|1 + 4 + 6 - 24|}{3} = \frac{13}{3} \approx 4.33$ m.`)
      ],
      multiPart: [
        MP('hard', S`Take $A = (1,0,0)$, $B = (0,2,0)$, $C = (0,0,3)$. Build the plane through them.`, [
          P(S`Compute $\vec{AB} \times \vec{AC}$ and give its first component.`, 6, 1e-6, () => 2 * 3 - 0 * 0, S`$\langle -1,2,0 \rangle \times \langle -1,0,3 \rangle = \langle 6, 3, 2 \rangle$.`),
          P(S`Find the area of triangle $ABC$.`, 3.5, 1e-6, () => len([6, 3, 2]) / 2, S`Half of $\sqrt{36 + 9 + 4} = 7$.`),
          P(S`The plane is $6x + 3y + 2z = d$. Find $d$.`, 6, 1e-6, () => 6 * 1, S`Substitute $A$.`),
          P(S`Check: find the distance from the origin to the plane, to 4 decimals.`, 0.8571, 6e-5, () => (1 * 2 * 3 / 6) * 3 / 3.5, S`$6/7$. The tetrahedron volume $1$ equals $\frac{1}{3} \cdot 3.5 \cdot h$, which gives the same height.`)
        ], S`You found a normal, an area, a plane, and confirmed the distance by volume.`)
      ],
      strategySelect: [
        Y('medium', S`Two lines in space are given parametrically. How do you decide whether they are skew?`,
          S`Check that the direction vectors are not parallel and that the equations for a common point have no solution`,
          [[S`Check that the direction vectors are not parallel`, S`Non-parallel lines may still intersect.`],
            [S`Set both lines equal using the same parameter $t$`, S`The lines may reach the common point at different parameter values.`],
            [S`Check that the dot product of directions is $0$`, S`That tests perpendicularity, not whether they meet.`]], 3,
          S`Skew means neither parallel nor intersecting.`)
      ],
      flashCards: [
        K('define', S`Write the equation of a plane from a point and a normal.`, S`$\vec n \cdot (\vec r - \vec r_0) = 0$.`),
        K('apply', S`What does the triple product $\vec a \cdot (\vec b \times \vec c)$ measure?`, S`The signed volume of the parallelepiped. Zero means the vectors are coplanar.`),
        K('distinguish', S`Which data fix a line, and which fix a plane?`, S`A line needs a point and a direction. A plane needs a point and a normal.`)
      ],
      verificationHabits: [
        H('Special value', S`Substitute each given point into your plane or line equation.`),
        H('Symmetry', S`A normal from $\vec b \times \vec c$ must have zero dot product with both.`),
        H('Dimensions', S`A distance divides by the length of the normal.`),
        H('Sign', S`Swapping the order in a cross product flips the normal but not the plane.`)
      ],
      counterexamples: [
        X(S`Two lines that do not intersect are parallel.`, S`The $x$ axis and the line $(0, t, 1)$ never meet and point in different directions.`, S`Parallel is a statement about directions.`),
        X(S`Two planes perpendicular to the same plane are parallel to each other.`, S`The planes $x = 0$ and $y = 0$ are both perpendicular to $z = 0$ and meet in the $z$ axis.`, S`This holds for planes perpendicular to the same line.`)
      ]
    },
    'partial-derivatives': {
      freeResponse: [
        F('hard', S`Two resistors in parallel have combined resistance $R = \frac{R_1 R_2}{R_1 + R_2}$. You measure $R_1 = 30 \pm 0.3$ and $R_2 = 60 \pm 0.6$, in ohms. Use the total differential to estimate the largest error in $R$, in ohms.`,
          0.2, 1e-3, () => der(s => { const a = 30 + 0.3 * s, b = 60 + 0.6 * s; return a * b / (a + b); }, 0),
          S`$|dR| \le |R_{R_1}|\,|dR_1| + |R_{R_2}|\,|dR_2|$, with $R_{R_1} = \frac{R_2^2}{(R_1 + R_2)^2}$.`,
          S`The partials are $\frac{3600}{8100} = \frac49$ and $\frac{900}{8100} = \frac19$. The bound is $\frac49(0.3) + \frac19(0.6) = 0.2$ ohms, which is $1$% of $R = 20$.`)
      ],
      strategySelect: [
        Y('hard', S`You need $\frac{\partial z}{\partial x}$ where $z^3 + xz = 2y$ near a point with $3z^2 + x \ne 0$. What is the best plan?`,
          S`Differentiate the equation implicitly, treating $y$ as constant`,
          [[S`Solve the cubic for $z$ first`, S`It can be done, but the formula is far longer than the derivative.`],
            [S`Treat $z$ as a constant`, S`$z$ depends on $x$.`],
            [S`Differentiate only the $xz$ term`, S`$z^3$ also depends on $x$ through $z$.`]], 0,
          S`$(3z^2 + x)z_x + z = 0$, so $z_x = -\frac{z}{3z^2 + x}$.`)
      ],
      flashCards: [
        K('define', S`State the chain rule for $z = f(x(t), y(t))$.`, S`$\frac{dz}{dt} = f_x x'(t) + f_y y'(t)$.`),
        K('recognize', S`What does $\nabla f$ look like relative to a level curve?`, S`Perpendicular to it, pointing toward larger values.`),
        K('apply', S`How do you estimate a small change $\Delta f$?`, S`$\Delta f \approx f_x\,\Delta x + f_y\,\Delta y$.`)
      ],
      verificationHabits: [
        H('Dimensions', S`Every chain rule term must have the unit of $f$ per unit of the final variable.`),
        H('Special value', S`Compare with a difference quotient at one point.`),
        H('Symmetry', S`Check that equal roles of $x$ and $y$ give matching partials.`),
        H('Failure condition', S`In implicit differentiation, note where the denominator vanishes.`)
      ],
      counterexamples: [
        X(S`Partial derivatives cancel like fractions.`, S`For the constraint $x + y + z = 0$, $\frac{\partial x}{\partial y}\frac{\partial y}{\partial z}\frac{\partial z}{\partial x} = -1$.`, S`Each partial holds a different variable fixed.`),
        X(S`If $\nabla f = \vec 0$ at a point, the point is a local extremum.`, S`$f = xy$ has zero gradient at the origin and takes both signs nearby.`, S`A critical point may be a saddle.`)
      ]
    },
    'multiple-integrals': {
      freeResponse: [
        F('hard', S`Find the volume above the $xy$ plane and inside both the sphere $x^2 + y^2 + z^2 = 4$ and the cylinder $x^2 + y^2 = 1$, to 3 decimals.`,
          5.872, 6e-4, () => mid(r => 2 * Math.PI * r * Math.sqrt(4 - r * r), 0, 1),
          S`Cylindrical coordinates: the height at radius $r$ is $\sqrt{4 - r^2}$.`,
          S`$2\pi\int_0^1 r\sqrt{4 - r^2}\,dr = \frac{2\pi}{3}(8 - 3\sqrt{3}) \approx 5.872$.`)
      ],
      strategySelect: [
        Y('hard', S`You need $\oint_C (-y^3\,dx + x^3\,dy)$ around the unit circle counterclockwise. Which route is shortest?`,
          S`Green's theorem, then polar coordinates`,
          [[S`Declare $0$ because the curve is closed`, S`That holds only for conservative fields, and $Q_x - P_y \ne 0$ here.`],
            [S`Divergence theorem in three dimensions`, S`There is no closed surface in this problem.`],
            [S`Find a potential function`, S`No potential exists since the mixed partials differ.`]], 2,
          S`$Q_x - P_y = 3(x^2 + y^2)$, and $\int_0^{2\pi}\int_0^1 3r^3\,dr\,d\theta = \frac{3\pi}{2}$.`)
      ],
      flashCards: [
        K('define', S`What is the Jacobian factor for spherical coordinates?`, S`$\rho^2\sin\phi$.`),
        K('apply', S`How does Green's theorem compute area?`, S`$A = \oint_C x\,dy$ for a counterclockwise simple closed curve.`),
        K('why', S`Why does a change of variables need $|J|$?`, S`It measures how the map stretches small areas or volumes.`)
      ],
      verificationHabits: [
        H('Order of magnitude', S`Compare with an enclosing box or ball.`),
        H('Symmetry', S`Use symmetry to predict which moments vanish.`),
        H('Dimensions', S`A triple integral of $1$ gives a volume, of density gives a mass.`),
        H('Failure condition', S`Check that the field is smooth everywhere inside before using Green's theorem.`)
      ],
      counterexamples: [
        X(S`Green's theorem applies whenever the curve is closed.`, S`$\vec F = \frac{\langle -y, x \rangle}{x^2 + y^2}$ on the unit circle has $Q_x - P_y = 0$, yet the circulation is $2\pi$.`, S`The field must be smooth on the whole enclosed region.`),
        X(S`In polar coordinates $dA = dr\,d\theta$.`, S`That gives the unit disk area $2\pi$ instead of $\pi$.`, S`Include the factor $r$.`)
      ]
    },
    'vector-functions-motion': {
      exercises: [
        M('easy', S`What is the position $\vec r(t)$ of a particle with constant velocity $\vec v$ starting at $\vec r_0$?`,
          S`$\vec r_0 + t\vec v$`,
          [[S`$t\vec r_0 + \vec v$`, S`At $t = 0$ this gives $\vec v$, not the start point.`],
            [S`$\vec r_0 + \vec v$`, S`Position must change with time.`],
            [S`$\vec r_0 \cdot t\vec v$`, S`A dot product is a number, not a position.`]], 3,
          S`Integrate the velocity and use the initial position.`, S`$\int \vec v\,dt = t\vec v + \vec r_0$.`),
        M('medium', S`A particle moves at constant speed along a curve. What must be true of $\vec a$?`,
          S`It is perpendicular to $\vec v$ at every instant`,
          [[S`It is zero`, S`Turning at constant speed still needs acceleration.`],
            [S`It is parallel to $\vec v$`, S`A parallel component would change the speed.`],
            [S`It points away from the origin`, S`The origin has no special role for a general curve.`]], 1,
          S`Differentiate $\vec v \cdot \vec v$.`, S`$\frac{d}{dt}|\vec v|^2 = 2\vec v \cdot \vec a = 0$.`),
        M('hard', S`A particle moves on a path of curvature $\kappa$ with speed $v$. What is the normal component of acceleration?`,
          S`$\kappa v^2$`,
          [[S`$\kappa v$`, S`Its units are $1/\text{s}$, not $\text{m/s}^2$.`],
            [S`$dv/dt$`, S`That is the tangential component.`],
            [S`$v^2/\kappa$`, S`Larger curvature means a tighter turn and more acceleration.`]], 0,
          S`A circle of radius $R$ has $\kappa = 1/R$.`, S`It reduces to $v^2/R$ on a circle.`)
      ],
      freeResponse: [
        F('easy', S`For $\vec r(t) = \langle 3t, 4t, 2 \rangle$, find the speed.`, 5, 1e-6, () => len(vel(t => [3 * t, 4 * t, 2], 1)),
          S`Differentiate, then take the length.`, S`$\vec v = \langle 3, 4, 0 \rangle$.`),
        F('easy', S`For $\vec r(t) = \langle t, t^2 \rangle$, find the second component of $\vec a(t)$.`, 2, 1e-4, () => acc(t => [t, t * t], 1)[1],
          S`Differentiate twice.`, S`$\frac{d^2}{dt^2}t^2 = 2$.`),
        F('medium', S`For $\vec r(t) = \langle t^2, t^3 \rangle$, find the speed at $t = 1$, to 3 decimals.`, 3.606, 6e-4, () => len(vel(t => [t * t, t ** 3], 1)),
          S`Velocity is $\langle 2t, 3t^2 \rangle$.`, S`$\sqrt{4 + 9} = \sqrt{13} \approx 3.606$.`),
        F('medium', S`Find the length of the helix $\vec r(t) = \langle 3\cos t, 3\sin t, 4t \rangle$ for $0 \le t \le 2\pi$, to 2 decimals.`, 31.42, 6e-3, () => mid(t => len(vel(u => [3 * Math.cos(u), 3 * Math.sin(u), 4 * u], t)), 0, 2 * Math.PI),
          S`The speed is constant.`, S`Speed $5$ over time $2\pi$ gives $10\pi \approx 31.42$.`),
        F('medium', S`A ball is launched at $20$ m/s, $30^\circ$ above level ground. Using $g = 9.81$ m/s², find the time of flight in seconds, to 2 decimals.`, 2.04, 6e-3, () => { let y = 0, v = 20 * Math.sin(Math.PI / 6), t = 0; const h = 1e-5; while (true) { y += v * h - 4.905 * h * h; v -= 9.81 * h; t += h; if (y <= 0) return t; } },
          S`Set the height to zero.`, S`$t = \frac{2 \cdot 10}{9.81} \approx 2.04$ s.`),
        { difficulty: 'medium', question: 'A car drives through a circular bend of radius $50$ m at the constant speed of $15$ m/s. What is the size of its acceleration, in m/s²?', accept: [4.5], placeholder: 'Number', hint: '<p>At constant speed the acceleration points to the center of the circle.</p>', explanation: 'At constant speed the acceleration points to the center and has the size $\\frac{v^2}{R} = \\frac{225}{50} = 4.5$ m/s².' },
        F('hard', S`Find the curvature of $y = x^2$ at the vertex.`, 2, 1e-3, () => { const r = t => [t, t * t]; const v = vel(r, 0), a = acc(r, 0); return Math.abs(v[0] * a[1] - v[1] * a[0]) / len(v) ** 3; },
          S`$\kappa = \frac{|x'y'' - y'x''|}{|v|^3}$.`, S`At $0$: $\frac{2}{1} = 2$.`),
        F('hard', S`For $\vec r(t) = \langle t, t^2 \rangle$, find the tangential component $a_T$ at $t = 1$, to 3 decimals.`, 1.789, 6e-4, () => der(t => len(vel(u => [u, u * u], t)), 1, 1e-3),
          S`$a_T = \frac{\vec v \cdot \vec a}{|\vec v|}$.`, S`$\frac{\langle 1,2 \rangle \cdot \langle 0,2 \rangle}{\sqrt 5} = \frac{4}{\sqrt 5} \approx 1.789$.`),
        F('hard', S`A particle has $\vec a = \langle 0, 6t \rangle$, $\vec v(0) = \langle 2, 0 \rangle$, $\vec r(0) = \langle 0, 1 \rangle$. Find the $y$ coordinate at $t = 2$.`, 9, 1e-6, () => 1 + mid(t => mid(u => 6 * u, 0, t, 200), 0, 2, 2000),
          S`Integrate twice, using both initial conditions.`, S`$v_y = 3t^2$ and $y = t^3 + 1 = 9$.`),
        F('hard', S`A wheel of radius $0.5$ m rolls at $4$ m/s. A rim point follows $\vec r = \langle R(\omega t - \sin\omega t), R(1 - \cos\omega t) \rangle$. What is its speed at the top, in m/s?`, 8, 1e-4, () => len(vel(t => [0.5 * (8 * t - Math.sin(8 * t)), 0.5 * (1 - Math.cos(8 * t))], Math.PI / 8)),
          S`Here $\omega = v/R = 8$, and the top is at $\omega t = \pi$.`, S`The top point moves at twice the center speed.`)
      ],
      multiPart: [
        MP('hard', S`Study $\vec r(t) = \langle 2\cos t, 2\sin t, t \rangle$, in meters and seconds.`, [
          P(S`Find the speed, to 4 decimals.`, 2.2361, 6e-5, () => len(vel(t => [2 * Math.cos(t), 2 * Math.sin(t), t], 1)), S`$\sqrt{4 + 1} = \sqrt 5$.`),
          P(S`Find $|\vec a|$.`, 2, 1e-4, () => len(acc(t => [2 * Math.cos(t), 2 * Math.sin(t), t], 1)), S`$\vec a = \langle -2\cos t, -2\sin t, 0 \rangle$.`),
          P(S`Find the curvature.`, 0.4, 1e-3, () => len(acc(t => [2 * Math.cos(t), 2 * Math.sin(t), t], 1)) / 5, S`Speed is constant, so $|\vec a| = \kappa v^2$ gives $\kappa = 2/5$.`),
          P(S`Check: what is the curvature if the pitch term $t$ is removed?`, 0.5, 1e-3, () => len(acc(t => [2 * Math.cos(t), 2 * Math.sin(t), 0], 1)) / 4, S`A circle of radius $2$ has $\kappa = 1/2$. Climbing straightens the path.`)
        ], S`You measured speed, acceleration, and curvature of a helix.`)
      ],
      strategySelect: [
        Y('hard', S`You know $\vec a(t)$ and $\vec v(0)$, $\vec r(0)$. How do you find the position at time $T$?`,
          S`Integrate twice, applying each initial condition after its integration`,
          [[S`Multiply $\vec a(T)$ by $T^2/2$`, S`That formula needs constant acceleration.`],
            [S`Differentiate $\vec a$ twice`, S`Differentiation goes from position to acceleration, not back.`],
            [S`Integrate once and add $\vec r(0)$`, S`One integration gives velocity.`]], 2,
          S`Each integration introduces a constant vector fixed by the initial data.`)
      ],
      flashCards: [
        K('define', S`Define arc length of a space curve.`, S`$\int_a^b |\vec r'(t)|\,dt$.`),
        K('apply', S`How do you compute curvature from velocity and acceleration?`, S`$\kappa = \frac{|\vec v \times \vec a|}{|\vec v|^3}$.`),
        K('why', S`Why does curvature not depend on how fast you travel the path?`, S`It measures the turn of the unit tangent per unit of length, a property of the shape.`)
      ],
      verificationHabits: [
        H('Dimensions', S`Velocity is length per time, curvature is one over length.`),
        H('Special value', S`Check $\vec r(0)$ and $\vec v(0)$ against the data.`),
        H('Limiting case', S`A straight line must give zero curvature.`),
        H('Order of magnitude', S`Arc length is at least the distance between the endpoints.`)
      ],
      counterexamples: [
        X(S`Zero speed change means zero acceleration.`, S`Uniform circular motion at $v = 3$ m/s on radius $1$ m has $|\vec a| = 9$ m/s².`, S`Velocity includes direction.`),
        X(S`$\left|\int \vec v\,dt\right|$ equals the distance traveled.`, S`Over one full circle the displacement is $\vec 0$, while the distance is the circumference.`, S`Integrate the speed for distance.`)
      ]
    },
    'vector-fields-line-integrals': {
      exercises: [
        M('easy', S`For $\vec F = \nabla f$ and a closed path, what is $\oint \vec F \cdot d\vec r$, when $f$ is smooth on the region of the path?`,
          S`$0$`,
          [[S`$2\pi$`, S`That arises for angle fields that have no single-valued potential.`],
            [S`The length of the path`, S`The integral measures the change in $f$, not length.`],
            [S`$f$ at the start point`, S`Start and end coincide, so the values subtract.`]], 2,
          S`Apply the theorem for gradient fields.`, S`$f(\text{end}) - f(\text{start}) = 0$.`),
        M('medium', S`Which field is conservative on the whole plane?`,
          S`$\langle 2xy, x^2 \rangle$`,
          [[S`$\langle -y, x \rangle$`, S`Here $Q_x - P_y = 2$.`],
            [S`$\langle x y, x y \rangle$`, S`$Q_x = y$ while $P_y = x$.`],
            [S`$\langle y, 0 \rangle$`, S`$Q_x = 0$ while $P_y = 1$.`]], 0,
          S`Compare $Q_x$ with $P_y$.`, S`Both equal $2x$, and $f = x^2 y$ is a potential.`),
        M('hard', S`Reversing the direction of a path changes $\int_C \vec F \cdot d\vec r$ and $\int_C g\,ds$ how?`,
          S`The first changes sign and the second does not`,
          [[S`Both change sign`, S`Arc length $ds$ is positive in either direction.`],
            [S`Neither changes`, S`The displacement $d\vec r$ reverses.`],
            [S`Only the second changes sign`, S`A mass of a wire cannot depend on the direction of travel.`]], 3,
          S`Compare $d\vec r$ with $ds$.`, S`Work depends on orientation; scalar line integrals do not.`)
      ],
      freeResponse: [
        { difficulty: 'medium', question: 'Find the work of $\\vec F = \\langle 2x, 4y \\rangle$ along the segment from $(0,0)$ to $(3,1)$.', accept: [11], placeholder: 'Number', hint: '<p>Describe the segment by a parameter t from 0 to 1.</p>', explanation: 'With $\\vec r = t\\langle 3, 1 \\rangle$ the integrand $\\vec F \\cdot \\vec r\\,\'$ is $(18 + 4)t$. Integrating from 0 to 1 gives $\\frac{18 + 4}{2} = 11$.' },
        F('easy', S`Find the potential difference $f(1,2) - f(0,0)$ for $f = x^2 + 3y$.`, 7, 1e-6, () => work(([x]) => [2 * x, 3], line([0, 0], [1, 2]), 0, 1),
          S`Substitute the endpoints.`, S`$1 + 6 = 7$.`),
        F('medium', S`Compute $\int_C \vec F \cdot d\vec r$ for $\vec F = \langle y, x \rangle$ along $\vec r(t) = \langle t, t^2 \rangle$, $0 \le t \le 2$.`, 8, 1e-5, () => work(([x, y]) => [y, x], t => [t, t * t], 0, 2),
          S`Look for a potential first.`, S`$f = xy$, so the value is $2 \cdot 4 = 8$.`),
        F('medium', S`A wire follows $\vec r = \langle \cos t, \sin t \rangle$, $0 \le t \le \pi$, with density $\lambda = y$ g/cm (lengths in cm). Find its mass in grams.`, 2, 1e-5, () => mid(t => Math.sin(t) * len(vel(u => [Math.cos(u), Math.sin(u)], t)), 0, Math.PI),
          S`Here $ds = dt$.`, S`$\int_0^\pi \sin t\,dt = 2$.`),
        F('medium', S`Compute the circulation of $\vec F = \langle -y, x \rangle$ once counterclockwise around the circle of radius $2$, to 2 decimals.`, 25.13, 6e-3, () => work(([x, y]) => [-y, x], t => [2 * Math.cos(t), 2 * Math.sin(t)], 0, 2 * Math.PI),
          S`Parametrize the circle.`, S`$\int_0^{2\pi} 4\,dt = 8\pi \approx 25.13$.`),
        F('medium', S`Find $\int_C x\,ds$ on the segment from $(0,0)$ to $(3,4)$.`, 7.5, 1e-5, () => mid(t => 3 * t * 5, 0, 1),
          S`$ds = 5\,dt$ for $\vec r = \langle 3t, 4t \rangle$.`, S`$\int_0^1 15t\,dt = 7.5$.`),
        F('hard', S`Compute the work of $\vec F = \langle y^2, x \rangle$ along the straight segment from $(0,0)$ to $(1,1)$, to 4 decimals.`, 0.8333, 6e-5, () => work(([x, y]) => [y * y, x], line([0, 0], [1, 1]), 0, 1),
          S`Check whether the field is conservative.`, S`$\int_0^1 (t^2 + t)\,dt = \frac{5}{6}$. It is not conservative.`),
        F('hard', S`Find the work of $\vec F = \langle y^2, x \rangle$ along the path that goes straight from $(0,0)$ to $(1,0)$ and then straight to $(1,1)$.`, 1, 1e-5, () => work(([x, y]) => [y * y, x], line([0, 0], [1, 0]), 0, 1) + work(([x, y]) => [y * y, x], line([1, 0], [1, 1]), 0, 1),
          S`Add the two legs.`, S`The first leg gives $0$ and the second $\int_0^1 1\,dy = 1$, so the total is $1$. The straight segment gives $\frac56$, so the path matters.`),
        F('hard', S`For $\vec F = \frac{\langle -y, x \rangle}{x^2 + y^2}$, find $\int_C \vec F \cdot d\vec r$ along the upper unit semicircle from $(1,0)$ to $(-1,0)$, to 4 decimals.`, 3.1416, 6e-5, () => work(([x, y]) => [-y / (x * x + y * y), x / (x * x + y * y)], t => [Math.cos(t), Math.sin(t)], 0, Math.PI),
          S`The field measures change of polar angle.`, S`The angle rises by $\pi$. The lower semicircle would give $-\pi$.`),
        F('hard', S`Gravity near the ground does work on a $3$ kg mass moving along any path from height $10$ m to height $4$ m. Using $g = 9.81$, find the work in joules.`, 176.58, 6e-3, () => work(() => [0, -3 * 9.81], line([0, 10], [5, 4]), 0, 1),
          S`Gravity is conservative.`, S`$mg \cdot 6 = 176.58$ J.`)
      ],
      multiPart: [
        MP('hard', S`Let $\vec F = \langle 2x + y, x + 2y \rangle$.`, [
          P(S`Compute $Q_x - P_y$.`, 0, 1e-6, () => 1 - 1, S`Both mixed derivatives equal $1$.`),
          P(S`A potential $f$ has $f(0,0) = 0$. Find $f(1,2)$.`, 7, 1e-5, () => work(([x, y]) => [2 * x + y, x + 2 * y], line([0, 0], [1, 2]), 0, 1), S`$f = x^2 + xy + y^2$.`),
          P(S`Find the work from $(1,2)$ to $(2,2)$.`, 5, 1e-5, () => work(([x, y]) => [2 * x + y, x + 2 * y], line([1, 2], [2, 2]), 0, 1), S`$12 - 7 = 5$.`),
          P(S`Check: compute the work around the closed loop $(1,2)$, $(2,2)$, $(2,3)$, $(1,2)$.`, 0, 1e-5, () => { const G = ([x, y]) => [2 * x + y, x + 2 * y]; return work(G, line([1, 2], [2, 2]), 0, 1) + work(G, line([2, 2], [2, 3]), 0, 1) + work(G, line([2, 3], [1, 2]), 0, 1); }, S`A gradient field does no net work on a closed loop.`)
        ], S`You tested, built a potential, and confirmed path independence.`)
      ],
      strategySelect: [
        Y('medium', S`You need the work of $\vec F = \nabla f$ along a long spiral whose endpoints you know. What should you do?`,
          S`Evaluate $f$ at the endpoints and subtract`,
          [[S`Parametrize the spiral and integrate`, S`It is valid but needless when a potential is given.`],
            [S`Apply Green's theorem`, S`The spiral is not closed.`],
            [S`Multiply $|\vec F|$ by the length`, S`That ignores direction.`]], 1,
          S`The theorem for gradient fields uses only the endpoints.`)
      ],
      flashCards: [
        K('define', S`What is a line integral of a vector field?`, S`$\int_C \vec F \cdot d\vec r = \int_a^b \vec F(\vec r(t)) \cdot \vec r'(t)\,dt$.`),
        K('apply', S`How do you recover a potential from $\langle P, Q \rangle$?`, S`Integrate $P$ in $x$, add an unknown function of $y$, and match its derivative with $Q$.`),
        K('distinguish', S`Circulation and flux: which component does each use?`, S`Circulation uses the tangential component, flux the normal component.`)
      ],
      verificationHabits: [
        H('Sign', S`A force mostly against the motion gives negative work.`),
        H('Dimensions', S`Force times distance gives joules.`),
        H('Failure condition', S`Check the domain for holes before claiming path independence.`),
        H('Special value', S`Differentiate your potential and recover both components.`)
      ],
      counterexamples: [
        X(S`If the path is closed, the work is zero.`, S`$\langle -y, x \rangle$ around the unit circle gives $2\pi$.`, S`This needs a conservative field.`),
        X(S`Zero curl guarantees a potential.`, S`$\frac{\langle -y, x \rangle}{x^2 + y^2}$ has zero curl away from the origin but circulation $2\pi$.`, S`The domain must be simply connected.`)
      ]
    }
  });
})();
