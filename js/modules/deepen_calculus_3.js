/* Deeper practice for calculus-3. */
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
  const mid = (f, a, b, n = 400) => {
    const h = (b - a) / n;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += f(a + (i + 0.5) * h);
    return sum * h;
  };
  const dbl = (f, a, b, lo, hi, n = 400) => mid(x => mid(y => f(x, y), lo(x), hi(x), n), a, b, n);

  window.DeepenContent.add('calculus-3', {
    vectors: {
      freeResponse: [
        F('hard', S`A boat heads due north at $4$ m/s relative to water that flows due east at $3$ m/s. The river lies along an east-west line and is $200$ m wide. How far downstream, in meters, does the boat land?`,
          150, 1e-6, () => 3 * (200 / 4),
          S`Treat the two velocity components separately.`,
          S`Crossing takes $50$ s, and the current carries the boat $150$ m east.`)
      ],
      strategySelect: [
        Y('medium', S`You need the angle between $\vec a = \langle 1, 2, 2 \rangle$ and $\vec b = \langle 2, 1, -2 \rangle$. Which tool is most direct?`,
          S`The dot product formula $\cos\theta = \frac{\vec a \cdot \vec b}{|\vec a|\,|\vec b|}$`,
          [[S`Only the cross product magnitude`, S`$\sin\theta$ alone cannot tell an acute angle from an obtuse one.`],
            [S`Compare the slopes`, S`Vectors in space have no single slope.`],
            [S`Subtract the magnitudes`, S`Both have length $3$, and that says nothing about direction.`]], 2,
          S`Here $\vec a \cdot \vec b = 0$, so the vectors are perpendicular.`)
      ],
      flashCards: [
        K('distinguish', S`What does each product of two vectors return?`, S`The dot product returns a number. The cross product, in three dimensions, returns a vector.`),
        K('apply', S`How do you find the scalar component of $\vec b$ along $\vec a$?`, S`$\frac{\vec a \cdot \vec b}{|\vec a|}$.`),
        K('why', S`Why is $\vec a \times \vec a = \vec 0$?`, S`Its length is the area of the parallelogram spanned by $\vec a$ and $\vec a$. Both sides lie on one line, so that area is zero.`)
      ],
      verificationHabits: [
        H('Symmetry', S`Swapping the factors leaves a dot product unchanged and reverses a cross product.`),
        H('Special value', S`A cross product must have zero dot product with both factors.`),
        H('Dimensions', S`Work, $\vec F \cdot \vec d$, comes out in joules as a number.`),
        H('Order of magnitude', S`$|\vec a + \vec b|$ cannot exceed $|\vec a| + |\vec b|$.`)
      ],
      counterexamples: [
        X(S`If $\vec a \cdot \vec b = \vec a \cdot \vec c$ and $\vec a \ne \vec 0$, then $\vec b = \vec c$.`, S`$\vec a = \langle 1, 0 \rangle$, $\vec b = \langle 0, 1 \rangle$, $\vec c = \langle 0, 2 \rangle$ give both products $0$.`, S`A dot product sees only the component along $\vec a$.`),
        X(S`The cross product is associative.`, S`$(\hat i \times \hat i) \times \hat j = \vec 0$, but $\hat i \times (\hat i \times \hat j) = -\hat j$.`, S`Keep the parentheses.`)
      ]
    },
    'partial-derivatives': {
      exercises: [
        M('medium', S`$T(x, y)$ is the temperature of a plate in degrees, with $x$ and $y$ in meters. What are the units of $\nabla T$?`,
          S`Degrees per meter`,
          [[S`Degrees`, S`A derivative divides by the unit of the variable.`],
            [S`Degrees per square meter`, S`That is the unit of a second derivative.`],
            [S`Meters per degree`, S`The ratio is inverted.`]], 3,
          S`Each component is a partial derivative.`, S`$\partial T/\partial x$ and $\partial T/\partial y$ are both in degrees per meter.`),
        M('hard', S`At $(0,0)$, $f(x,y) = x^2 - y^2$ has which kind of critical point?`,
          S`A saddle`,
          [[S`A local minimum`, S`Along the $y$ axis the values fall below $0$.`],
            [S`A local maximum`, S`Along the $x$ axis the values rise above $0$.`],
            [S`Not a critical point`, S`Both first partials vanish there.`]], 1,
          S`Compute $D = f_{xx}f_{yy} - f_{xy}^2$.`, S`$D = (2)(-2) - 0 = -4 < 0$.`)
      ],
      freeResponse: [
        F('hard', S`A closed rectangular box holds $8\ \text{m}^3$. Its least possible surface area is how many square meters?`,
          24, 1e-4, () => {
            let x = 1, y = 3;
            const area = (a, b) => 2 * (a * b + 8 / a + 8 / b);
            for (let i = 0; i < 20000; i++) {
              const gx = der(a => area(a, y), x), gy = der(b => area(x, b), y);
              x -= 0.01 * gx; y -= 0.01 * gy;
            }
            return area(x, y);
          },
          S`Eliminate $z = 8/(xy)$, then set both partials to zero.`,
          S`$x = y = z = 2$, so the area is $6 \cdot 4 = 24\ \text{m}^2$.`)
      ],
      multiPart: [
        MP('hard', S`A hill has height $h(x, y) = 100 - x^2 - 2y^2$ meters, with $x$ and $y$ in meters. You stand at $(3, 2)$.`, [
          P(S`What is your height?`, 83, 1e-6, () => 100 - 9 - 8, S`$100 - 9 - 8 = 83$ m.`),
          P(S`Find $|\nabla h|$ there, the steepest slope, to 2 decimals.`, 10, 6e-3, () => Math.hypot(der(x => 100 - x * x - 8, 3), der(y => 100 - 9 - 2 * y * y, 2)), S`$\nabla h = \langle -6, -8 \rangle$, of length $10$.`),
          P(S`Find the directional derivative toward the unit vector $\langle -1, 0 \rangle$.`, 6, 1e-6, () => der(t => 100 - (3 - t) ** 2 - 8, 0), S`$\langle -6, -8 \rangle \cdot \langle -1, 0 \rangle = 6$.`),
          P(S`Check: what is the directional derivative along the contour direction $\langle 4/5, -3/5 \rangle$?`, 0, 1e-6, () => der(t => 100 - (3 + 0.8 * t) ** 2 - 2 * (2 - 0.6 * t) ** 2, 0), S`It is perpendicular to the gradient, so height does not change to first order.`)
        ], S`You linked the gradient to steepest ascent and level curves.`)
      ],
      strategySelect: [
        Y('hard', S`The only critical point of $f = x^4 + y^4$ is the origin, and $D = 0$ there. How do you classify it?`,
          S`Compare $f(x,y)$ with $f(0,0)$ directly`,
          [[S`Call it a saddle, because $D$ is not positive`, S`The test finds a saddle only when $D < 0$. A zero value gives no information.`],
            [S`Call it a minimum, because $f_{xx} \ge 0$`, S`The sign of $f_{xx}$ counts only when $D > 0$. For $x^4 - y^4$ the second partials at the origin are the same, and that point is a saddle.`],
            [S`Report that it cannot be classified`, S`The test is silent, but you can still compare values of the function.`]], 0,
          S`$x^4 + y^4 > 0$ away from the origin, so $f(0,0) = 0$ is the minimum.`)
      ],
      flashCards: [
        K('define', S`State the directional derivative for differentiable $f$.`, S`$D_{\vec u}f = \nabla f \cdot \vec u$, with $\vec u$ a unit vector.`),
        K('apply', S`Write the tangent plane to $z = f(x,y)$ at $(a,b)$.`, S`$z = f(a,b) + f_x(a,b)(x - a) + f_y(a,b)(y - b)$.`),
        K('why', S`When do mixed partials agree?`, S`$f_{xy} = f_{yx}$ when both are continuous near the point.`)
      ],
      verificationHabits: [
        H('Dimensions', S`Each partial has the unit of $f$ divided by the unit of its variable.`),
        H('Symmetry', S`If $f(x,y) = f(y,x)$, then $f_x$ and $f_y$ swap under the same exchange.`),
        H('Special value', S`Compare one partial with a difference quotient at a point.`),
        H('Failure condition', S`Before using $\nabla f \cdot \vec u$, check that $f$ is differentiable and $\vec u$ has length $1$.`)
      ],
      counterexamples: [
        X(S`If both partial derivatives exist at a point, $f$ is continuous there.`, S`$f = \frac{xy}{x^2 + y^2}$ with $f(0,0) = 0$ has both partials $0$ at the origin but equals $\frac{1}{2}$ along $y = x$.`, S`Partials probe only the axis directions.`),
        X(S`A function with one critical point that is a local minimum has its global minimum there.`, S`$f = x^2 + y^2(1 - x)^3$ has only the critical point $(0,0)$, a local minimum, yet $f(4, 1) = -11$.`, S`One-variable intuition fails on the whole plane.`)
      ]
    },
    'multiple-integrals': {
      exercises: [
        M('easy', S`What does $\iint_R 1\,dA$ compute?`,
          S`The area of $R$`,
          [[S`The perimeter of $R$`, S`Perimeter is a line integral along the boundary.`],
            [S`Always $1$`, S`Adding area elements gives the total area.`],
            [S`The volume of $R$`, S`$R$ is a flat region. Height $1$ makes the volume number equal its area.`]], 0,
          S`Add up the area elements.`, S`Each $dA$ contributes its own size.`),
        M('medium', S`Which integral equals $\int_0^2 \int_0^{x} f\,dy\,dx$ with the order reversed?`,
          S`$\int_0^2 \int_y^2 f\,dx\,dy$`,
          [[S`$\int_0^x \int_0^2 f\,dx\,dy$`, S`Outer limits must be constants.`],
            [S`$\int_0^2 \int_0^y f\,dx\,dy$`, S`That covers the triangle on the other side of $y = x$.`],
            [S`$\int_0^2 \int_0^2 f\,dx\,dy$`, S`That is the whole square.`]], 2,
          S`Sketch $0 \le y \le x \le 2$.`, S`For fixed $y$, $x$ runs from $y$ to $2$.`),
        M('hard', S`In spherical coordinates, what is the volume element, with $\phi$ measured from the positive $z$ axis?`,
          S`$\rho^2 \sin\phi\,d\rho\,d\phi\,d\theta$`,
          [[S`$d\rho\,d\phi\,d\theta$`, S`Two of these are angles, so the product is not even a volume.`],
            [S`$\rho\,d\rho\,d\phi\,d\theta$`, S`That has units of area.`],
            [S`$\rho^2 \cos\phi\,d\rho\,d\phi\,d\theta$`, S`The circle around the axis has radius $\rho\sin\phi$.`]], 3,
          S`Multiply the three edge lengths of a small box.`, S`The edges are $d\rho$, $\rho\,d\phi$, and $\rho\sin\phi\,d\theta$.`)
      ],
      freeResponse: [
        F('hard', S`A round plate of radius $2$ cm has surface density $\sigma = 3r$ g/cm², with $r$ the distance from the center. Find its mass in grams, to 2 decimals.`,
          50.27, 6e-3, () => mid(a => mid(r => 3 * r * r, 0, 2, 2000), 0, 2 * Math.PI, 8),
          S`Use polar coordinates, and keep the factor $r$ in $dA$.`,
          S`$\int_0^{2\pi}\int_0^2 3r \cdot r\,dr\,d\theta = 16\pi \approx 50.27$ g.`)
      ],
      multiPart: [
        MP('hard', S`Build the integral of $f = y$ over the half disk $x^2 + y^2 \le 4$, $y \ge 0$.`, [
          P(S`What is the area of the region, to 4 decimals?`, 6.2832, 6e-5, () => mid(x => Math.sqrt(4 - x * x), -2, 2, 200000), S`Half of $4\pi$ is $2\pi$.`),
          P(S`Evaluate $\iint y\,dA$ to 4 decimals.`, 5.3333, 6e-5, () => mid(a => mid(r => r * Math.sin(a) * r, 0, 2, 2000), 0, Math.PI, 2000), S`$\int_0^\pi \sin\theta\,d\theta \int_0^2 r^2\,dr = 2 \cdot \frac{8}{3} = \frac{16}{3}$.`),
          P(S`Find the $y$ coordinate of the centroid, to 4 decimals.`, 0.8488, 6e-5, () => (16 / 3) / (2 * Math.PI), S`$\bar y = \frac{16/3}{2\pi} = \frac{8}{3\pi} \approx 0.8488$.`),
          P(S`Check by symmetry: what is $\iint x\,dA$ over the same region?`, 0, 1e-6, () => dbl((x, y) => x, -2, 2, () => 0, x => Math.sqrt(4 - x * x), 200), S`The region is symmetric in $x$ and the integrand is odd.`)
        ], S`You located a centroid and confirmed it with symmetry.`)
      ],
      strategySelect: [
        Y('medium', S`Which coordinates suit the volume under $z = 9 - x^2 - y^2$ and above $z = 0$?`,
          S`Polar (cylindrical) coordinates`,
          [[S`Cartesian coordinates`, S`They work, but the limits contain square roots.`],
            [S`Spherical coordinates`, S`The paraboloid is not a simple surface in spherical form.`],
            [S`A single variable integral of $9 - x^2$`, S`That ignores the $y$ direction.`]], 1,
          S`The base is a disk of radius $3$ and the integrand depends only on $r$.`)
      ],
      flashCards: [
        K('apply', S`How do you find an average value over a region?`, S`Divide $\iint_R f\,dA$ by the area of $R$.`),
        K('why', S`Where does the factor $r$ in $r\,dr\,d\theta$ come from?`, S`A small polar cell has sides $dr$ and $r\,d\theta$.`),
        K('recognize', S`When should you change the order of integration?`, S`When the inner integral has no elementary antiderivative or the region splits awkwardly.`)
      ],
      verificationHabits: [
        H('Sign', S`A nonnegative integrand gives a nonnegative integral.`),
        H('Order of magnitude', S`The value lies between area times the minimum and area times the maximum.`),
        H('Symmetry', S`An odd integrand over a symmetric region integrates to zero.`),
        H('Domain', S`Sketch the region and confirm that the outer limits are constants.`)
      ],
      counterexamples: [
        X(S`The order of an iterated integral can always be swapped.`, S`For $f = \frac{x^2 - y^2}{(x^2 + y^2)^2}$ on the unit square, one order gives $\frac{\pi}{4}$ and the other $-\frac{\pi}{4}$.`, S`Swapping needs an integrable $|f|$, for example a continuous $f$ on a closed bounded region.`),
        X(S`Limits can be swapped by swapping the integral signs.`, S`$\int_0^1\int_0^x dy\,dx$ cannot become $\int_0^x\int_0^1 dx\,dy$, whose result depends on $x$.`, S`Redraw the region and derive new limits.`)
      ]
    }
  });
})();
