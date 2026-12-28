/* Deeper practice for landau-math. */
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
  const times = (A, B) => A.map(row => B[0].map((_, j) => row.reduce((sum, v, k) => sum + v * B[k][j], 0)));
  const power = (A, n) => { let out = A; for (let i = 1; i < n; i++) out = times(out, A); return out; };
  const deg = Math.PI / 180;

  window.DeepenContent.add('landau-math', {
    'complex-phase': {
      exercises: [
        M('easy', S`Which number equals $1/i$?`, [S`$i$`, S`$-i$`, S`$1$`, S`$-1$`], 1,
          S`Which number multiplies $i$ to give $1$?`, S`$i(-i) = 1$, so $1/i = -i$. Division by $i$ turns a quarter turn clockwise.`,
          [S`$i \cdot i = -1$, so $i$ is not the inverse of $i$.`, S`$1 \cdot i = i$. Dividing by $i$ still rotates the number.`, S`$(-1)i = -i$, which is not $1$.`]),
        M('medium', S`Which list gives all three solutions of $z^3 = 8i$?`,
          [S`$2e^{i\pi/6},\ 2e^{i\pi/2},\ 2e^{5i\pi/6}$`, S`$2e^{i\pi/2},\ 2e^{7i\pi/6},\ 2e^{11i\pi/6}$`, S`$2e^{i\pi/6},\ 2e^{5i\pi/6},\ 2e^{3i\pi/2}$`, S`$8e^{i\pi/6},\ 8e^{5i\pi/6},\ 8e^{3i\pi/2}$`], 2,
          S`Write $8i = 8e^{i(\pi/2 + 2\pi m)}$ before taking the cube root.`, S`The modulus is $8^{1/3} = 2$ and the angles are $\pi/6 + 2\pi m/3$.`,
          [S`The roots must be spaced by $2\pi/3$. This list uses steps of $\pi/3$.`, S`These roots cube to $-8i$. You used the argument of $-8i$.`, S`The modulus also takes a cube root: $2$, not $8$.`]),
        M('medium', S`Which set of points satisfies $|z - 1| = |z + 1|$?`,
          [S`The imaginary axis`, S`The real axis`, S`The unit circle`, S`The single point $z = 0$`], 0,
          S`Read $|z - a|$ as a distance.`, S`The points equidistant from $1$ and $-1$ form the perpendicular bisector, $\operatorname{Re} z = 0$.`,
          [S`A real $z = 2$ has distances $1$ and $3$.`, S`$z = 1$ lies on the unit circle and has distances $0$ and $2$.`, S`$z = 0$ works, and so does every $z = iy$.`]),
        M('hard', S`A voltage is $v = \operatorname{Re}(Ve^{i\omega t})$ and a current is $i(t) = \operatorname{Re}(Ie^{i\omega t})$ with complex amplitudes $V, I$. What is the time-averaged power over one period?`,
          [S`$\operatorname{Re}(V)\operatorname{Re}(I)$`, S`$\frac{1}{2}\operatorname{Re}(VI)$`, S`$\frac{1}{2}\operatorname{Re}(VI^*)$`, S`$\operatorname{Re}(VI^*)$`], 2,
          S`Write each real signal as half a sum of a term and its conjugate, then average.`, S`Only the terms without $e^{\pm 2i\omega t}$ survive, giving $\frac{1}{2}\operatorname{Re}(VI^*)$. The relative phase sets the power.`,
          [S`This is the instantaneous product at $t = 0$, not an average.`, S`$VI$ carries the phase sum. A common time shift would then change the average, which cannot happen.`, S`The average of $\cos^2$ is $1/2$. This result omits that factor.`])
      ],
      freeResponse: [
        F('easy', S`Two voltages of equal frequency have amplitude $5$ V each. The second leads the first by $60^\circ$. Enter the amplitude of their sum in volts, to 3 decimals.`, 8.660, 0.0006,
          () => Math.hypot(5 + 5 * Math.cos(60 * deg), 5 * Math.sin(60 * deg)),
          S`Add the phasors $5$ and $5e^{i\pi/3}$.`, S`$|5 + 5e^{i\pi/3}| = 10\cos 30^\circ = 5\sqrt3 \approx 8.660$ V.`),
        F('easy', S`Enter the argument of $(2+i)(3+i)$ in degrees.`, 45, 0.01,
          () => (Math.atan2(1, 2) + Math.atan2(1, 3)) / deg,
          S`Multiply first, or add the two angles.`, S`The product is $5 + 5i$, so the angle is $45^\circ$. This also shows $\arctan\frac12 + \arctan\frac13 = \frac{\pi}{4}$.`),
        F('medium', S`Enter the imaginary part of $(1+i)^{10}$.`, 32, 1e-6,
          () => { let re = 1, im = 0; for (let n = 0; n < 10; n++) [re, im] = [re - im, re + im]; return im; },
          S`Use modulus $\sqrt2$ and angle $45^\circ$.`, S`$(\sqrt2)^{10} = 32$ and $10 \times 45^\circ = 450^\circ$, which points along $+i$.`),
        F('medium', S`A $100\ \Omega$ resistor and a $10\ \mu\mathrm{F}$ capacitor are in series across a source of amplitude $10$ V and $\omega = 1000\ \mathrm{s}^{-1}$. Use $Z = R + 1/(i\omega C)$. Enter the current amplitude in mA, to 1 decimal.`, 70.7, 0.06,
          () => 1000 * 10 / Math.hypot(100, 1 / (1000 * 10e-6)),
          S`Find $|Z|$, then divide the voltage amplitude by it.`, S`$Z = 100 - 100i\ \Omega$, so $|Z| = 100\sqrt2\ \Omega$ and $|I| = 10/|Z| \approx 70.7$ mA.`),
        F('hard', S`Six slits send waves of unit amplitude to a screen. Neighboring waves differ in phase by $20^\circ$. Enter the amplitude $\left|\sum_{k=0}^{5} e^{ik\cdot 20^\circ}\right|$ to 3 decimals.`, 4.987, 0.0006,
          () => { let re = 0, im = 0; for (let k = 0; k < 6; k++) { re += Math.cos(20 * k * deg); im += Math.sin(20 * k * deg); } return Math.hypot(re, im); },
          S`Sum the geometric series and factor a half angle from numerator and denominator.`, S`The sum has modulus $\sin 60^\circ / \sin 10^\circ \approx 4.987$. It stays below $6$ because the phasors do not align.`),
        F('hard', S`Let $z = e^{3\pi i/4}$. Enter the imaginary part of the principal logarithm $\operatorname{Log}(z \cdot z)$ in degrees, with $-180^\circ < \arg \le 180^\circ$.`, -90, 0.01,
          () => { const re = Math.cos(135 * deg), im = Math.sin(135 * deg); return Math.atan2(2 * re * im, re * re - im * im) / deg; },
          S`Compute the product first, then take its principal angle.`, S`$z^2 = e^{3\pi i/2} = -i$, whose principal angle is $-90^\circ$. Adding the two logarithms would give $270^\circ$, which differs by a full turn.`)
      ],
      multiPart: chain('hard', S`Two coherent waves have complex amplitudes $A$ and $Ae^{i\phi}$, with $A > 0$. Their sum is $z = A(1 + e^{i\phi})$.`, [
        Q(S`Take $A = 1$ and $\phi = 60^\circ$. Enter $|z|^2$.`, 3, 1e-6, () => (1 + Math.cos(60 * deg)) ** 2 + Math.sin(60 * deg) ** 2,
          S`$|z|^2 = 2 + 2\cos\phi = 3$.`),
        Q(S`Factor $z = 2A\cos(\phi/2)e^{i\phi/2}$. For $\phi = 100^\circ$, enter the phase of $z$ in degrees.`, 50, 0.01,
          () => Math.atan2(Math.sin(100 * deg), 1 + Math.cos(100 * deg)) / deg, S`The cosine is positive, so the phase is $\phi/2 = 50^\circ$.`),
        Q(S`Take $A = 2$ and $\phi = 60^\circ$. Enter the time average of $[\operatorname{Re}(ze^{i\omega t})]^2$ over one period.`, 6, 1e-6,
          () => simpson(t => (2 * Math.cos(t) + 2 * Math.cos(t + 60 * deg)) ** 2, 0, 2 * Math.PI) / (2 * Math.PI),
          S`The average is $|z|^2/2 = 12/2 = 6$.`),
        Q(S`Check energy bookkeeping: average $|z|^2/A^2$ over all phases $0 \le \phi < 2\pi$. Enter the number.`, 2, 1e-6,
          () => simpson(p => 2 + 2 * Math.cos(p), 0, 2 * Math.PI) / (2 * Math.PI),
          S`The average is $2$, the sum of the two separate intensities. Interference moves intensity between phases and creates none.`)
      ], S`You built an interference law and checked that its average matches two independent sources.`),
      strategySelect: pick('medium', S`You need $\int_0^\infty e^{-2t}\cos 3t\,dt$ and want one short calculation.`,
        [S`Integrate by parts twice and solve for the integral`, S`Integrate $e^{(-2+3i)t}$ and take the real part`, S`Replace $\cos 3t$ by its Taylor series`, S`Factor the integral into $\int e^{-2t}dt \int \cos 3t\,dt$`], 1,
        S`$\int_0^\infty e^{(-2+3i)t}dt = 1/(2-3i) = (2+3i)/13$, so the answer is $2/13$. The sine integral comes free as $3/13$.`,
        [S`This works, but it needs two integrations and more sign handling.`, S`Each term gives a finite integral, but the resulting series $\frac12\sum(-\frac94)^k$ diverges.`, S`An integral of a product is not the product of integrals.`]),
      flashCards: cards(
        [S`What is the complex conjugate of $z = a + bi$, and what is $zz^*$?`, S`$z^* = a - bi$ and $zz^* = a^2 + b^2 = |z|^2$.`],
        [S`Why does taking the real part after solving work only for linear equations with real coefficients?`, S`Linearity and real coefficients keep real and imaginary parts from mixing. A square such as $z^2$ mixes them.`],
        [S`How do you divide by a complex number?`, S`Multiply numerator and denominator by the conjugate of the denominator, or divide moduli and subtract angles.`]),
      verificationHabits: habits(
        ['Special value', S`Set the phase to $0$ and to $\pi$. Phasors should add and cancel.`],
        ['Order of magnitude', S`Check $\big||z_1| - |z_2|\big| \le |z_1 + z_2| \le |z_1| + |z_2|$.`],
        ['Domain', S`State the branch of the argument before you add or compare logarithms.`]),
      counterexamples: counter(
        [S`$|z_1 + z_2| = |z_1| + |z_2|$ for all complex numbers.`, S`Take $z_1 = 1$ and $z_2 = i$: the left side is $\sqrt2 \approx 1.414$ and the right side is $2$.`, S`Equality needs the two phases to agree.`],
        [S`$\sqrt{z_1 z_2} = \sqrt{z_1}\sqrt{z_2}$ with principal square roots.`, S`Take $z_1 = z_2 = -1$: the left side is $\sqrt1 = 1$ and the right side is $i \cdot i = -1$.`, S`The principal root has a branch cut, so product rules need a condition on the angles.`])
    },

    'eigenmodes': {
      exercises: [
        M('easy', S`Which statement describes the real eigenvectors of a $90^\circ$ rotation of the plane?`,
          [S`Every vector is one`, S`Only the axis vectors are`, S`There are none`, S`Only the zero vector, with eigenvalue $1$`], 2,
          S`Can a rotated nonzero vector stay on its own line?`, S`The rotation moves every nonzero vector off its line. Its eigenvalues are $\pm i$.`,
          [S`A rotation by $90^\circ$ changes every direction.`, S`It sends the $x$ axis to the $y$ axis, so axis vectors do not keep their lines.`, S`The zero vector is excluded from the definition of an eigenvector.`]),
        M('medium', S`An invertible $3 \times 3$ matrix $A$ has eigenvalues $1, 2, 3$. What are the eigenvalues of $A^{-1} + I$?`,
          [S`$2,\ \frac32,\ \frac43$`, S`$\frac12,\ \frac13,\ \frac14$`, S`$1,\ \frac12,\ \frac13$`, S`$2,\ 3,\ 4$`], 0,
          S`Apply $A^{-1} + I$ to an eigenvector of $A$.`, S`If $Av = \lambda v$, then $(A^{-1} + I)v = (1/\lambda + 1)v$.`,
          [S`This inverts $A + I$. The order of operations matters.`, S`These belong to $A^{-1}$. The identity adds $1$ to each.`, S`These belong to $A + I$, without the inverse.`]),
        M('medium', S`Let $x_n$ hold the deviations of two populations from their equilibrium in year $n$, with $x_{n+1} = Ax_n$. The eigenvalues of $A$ are $-1.1$ and $0.5$. What happens for a generic start?`,
          [S`It decays because $-1.1 < 1$`, S`It grows without sign change`, S`It oscillates with fixed size`, S`Its dominant part grows and alternates in sign`], 3,
          S`Raise each eigenvalue to the power $n$.`, S`The term $(-1.1)^n$ dominates. Its size grows and its sign alternates.`,
          [S`Discrete stability tests $|\lambda| < 1$, and $1.1 > 1$.`, S`The negative sign flips the dominant mode at each step.`, S`Fixed size needs $|\lambda| = 1$.`]),
        M('hard', S`Let $A = \begin{pmatrix}5&1&0\\0&5&0\\0&0&5\end{pmatrix}$. What is the dimension of the eigenspace for $\lambda = 5$?`,
          [S`$1$`, S`$2$`, S`$3$`, S`$0$`], 1,
          S`Count the independent solutions of $(A - 5I)v = 0$.`, S`$(A - 5I)v = 0$ only forces $v_2 = 0$, leaving two free components. $A$ is not diagonalizable.`,
          [S`Two components remain free, not one.`, S`Dimension $3$ would require $A = 5I$. The off-diagonal $1$ prevents that.`, S`A root of the characteristic polynomial always has at least one eigenvector.`])
      ],
      freeResponse: [
        F('easy', S`Enter the larger eigenvalue of $\begin{pmatrix}4&1\\2&3\end{pmatrix}$.`, 5, 1e-6,
          () => (7 + Math.sqrt(49 - 4 * 10)) / 2,
          S`Use trace $7$ and determinant $10$.`, S`$\lambda^2 - 7\lambda + 10 = 0$ gives $\lambda = 5$ and $2$.`),
        F('easy', S`$P$ projects the plane orthogonally onto the line through $(1,2)$. Enter the trace of $P$.`, 1, 1e-6,
          () => (1 * 1 + 2 * 2) / 5,
          S`Which eigenvalues can a projection have?`, S`Vectors on the line have eigenvalue $1$ and normal vectors have $0$, so the trace is $1$.`),
        F('medium', S`A machine moves between states each day. The update is $p_{n+1} = \begin{pmatrix}0.9&0.5\\0.1&0.5\end{pmatrix}p_n$. Enter the long-run probability of state 1, to 3 decimals.`, 0.833, 0.0006,
          () => { let p = [0, 1]; for (let n = 0; n < 200; n++) p = [0.9 * p[0] + 0.5 * p[1], 0.1 * p[0] + 0.5 * p[1]]; return p[0]; },
          S`Find the eigenvector with eigenvalue $1$ and make its entries sum to $1$.`, S`$0.1p_1 = 0.5p_2$ and $p_1 + p_2 = 1$ give $p_1 = 5/6 \approx 0.833$.`),
        F('medium', S`Two $1$ kg masses each connect to a wall by a $9$ N/m spring and to each other by a $4$ N/m spring. Enter the higher normal-mode angular frequency in rad/s, to 3 decimals.`, 4.123, 0.0006,
          () => { let v = [1, 0]; for (let n = 0; n < 200; n++) { const w = [13 * v[0] - 4 * v[1], -4 * v[0] + 13 * v[1]]; const len = Math.hypot(...w); v = w.map(x => x / len); } return Math.sqrt(v[0] * (13 * v[0] - 4 * v[1]) + v[1] * (-4 * v[0] + 13 * v[1])); },
          S`In the higher mode the masses move in opposite directions.`, S`The antisymmetric mode has $\omega^2 = (9 + 2\cdot 4)/1 = 17$, so $\omega \approx 4.123$ rad/s.`),
        F('hard', S`Let $A = \begin{pmatrix}2&1\\1&2\end{pmatrix}$. Enter the upper-left entry of $A^{10}$.`, 29525, 1e-3,
          () => power([[2, 1], [1, 2]], 10)[0][0],
          S`Split $(1,0)^T$ into the two eigenvectors.`, S`Half of $(1,0)^T$ grows by $3^{10}$ and half by $1^{10}$, giving $(59049 + 1)/2 = 29525$.`),
        F('hard', S`Let $J = \begin{pmatrix}2&1\\0&2\end{pmatrix}$. Enter the upper-right entry of $J^{10}$.`, 5120, 1e-3,
          () => power([[2, 1], [0, 2]], 10)[0][1],
          S`$J$ has only one eigenvector direction. Write $J = 2I + N$ with $N^2 = 0$.`, S`$J^{10} = 2^{10}I + 10\cdot 2^9 N$, so the entry is $5120$. Diagonalization is unavailable here.`)
      ],
      multiPart: chain('hard', S`A dimensionless energy surface is $E(x) = x^TAx$ with $A = \begin{pmatrix}6&2\\2&3\end{pmatrix}$. Find its extreme values on the unit circle.`, [
        Q(S`Enter the larger eigenvalue of $A$.`, 7, 1e-6, () => bisect(l => (6 - l) * (3 - l) - 4, 5, 10), S`$\lambda^2 - 9\lambda + 14 = 0$, so $\lambda = 7$ or $2$.`),
        Q(S`Enter the minimum of $E$ on the unit circle.`, 2, 1e-4,
          () => { let low = Infinity; for (let k = 0; k < 4000; k++) { const t = k * Math.PI / 4000, c = Math.cos(t), s = Math.sin(t); low = Math.min(low, 6 * c * c + 4 * c * s + 3 * s * s); } return low; },
          S`For a symmetric matrix the minimum equals the smallest eigenvalue, $2$.`),
        Q(S`Enter the angle in degrees, between $0^\circ$ and $90^\circ$, of the maximizing direction from the $x$ axis, to 2 decimals.`, 26.57, 0.006,
          () => 0.5 * Math.atan2(2 * 2, 6 - 3) / deg, S`$(A - 7I)v = 0$ gives $v = (2,1)$, at $\arctan(1/2) \approx 26.57^\circ$.`),
        Q(S`Check: enter the product of your two eigenvalues and compare it with $\det A$.`, 14, 1e-6, () => 6 * 3 - 2 * 2, S`$7 \times 2 = 14 = 6\cdot 3 - 2^2$.`)
      ], S`Eigenvalues gave the extremes and eigenvectors gave the directions, with the determinant as an independent check.`),
      strategySelect: pick('medium', S`You need $A^{50}v$ for a diagonalizable $2 \times 2$ matrix $A$ with known eigenpairs.`,
        [S`Multiply by $A$ fifty times`, S`Expand $v$ in the eigenvectors and scale each part by $\lambda^{50}$`, S`Raise each entry of $A$ to the power $50$`, S`Multiply $v$ by $(\operatorname{tr}A)^{50}$`], 1,
        S`Each eigen-component evolves alone, so two coefficients and two powers finish the problem.`,
        [S`This is correct but costs fifty matrix products and accumulates rounding.`, S`Matrix powers mix entries through row-column products.`, S`The trace is the sum of eigenvalues, not a common scale factor.`]),
      flashCards: cards(
        [S`What is an eigenspace?`, S`The set of all $v$ with $Av = \lambda v$, including zero. It is the null space of $A - \lambda I$.`],
        [S`Why are normal modes eigenvectors?`, S`In a mode every coordinate shares one time factor. The equation of motion then reduces to $Kv = \omega^2 Mv$.`],
        [S`How do trace and determinant check eigenvalues?`, S`The eigenvalues, counted with multiplicity, sum to the trace and multiply to the determinant.`]),
      verificationHabits: habits(
        ['Conservation', S`Check the sum against the trace and the product against the determinant.`],
        ['Special value', S`Substitute each eigenvector into $Av = \lambda v$ and compare both components.`],
        ['Symmetry', S`For a real symmetric matrix, expect real eigenvalues and orthogonal eigenvectors.`],
        ['Failure condition', S`For a repeated root, count eigenvectors before you diagonalize.`]),
      counterexamples: counter(
        [S`Eigenvectors with distinct eigenvalues are orthogonal.`, S`$\begin{pmatrix}1&1\\0&2\end{pmatrix}$ has eigenvectors $(1,0)$ and $(1,1)$, with dot product $1$.`, S`Orthogonality needs a symmetric, Hermitian, or more generally normal matrix.`],
        [S`A matrix whose eigenvalues are all zero is the zero matrix.`, S`$N = \begin{pmatrix}0&1\\0&0\end{pmatrix}$ has both eigenvalues $0$ and sends $(0,1)$ to $(1,0)$.`, S`The conclusion holds when the matrix is diagonalizable.`])
    },

    'vector-integral-theorems': {
      exercises: [
        M('easy', S`A constant vector field passes through any closed smooth surface. What is the net outward flux?`,
          [S`It equals the field size times the surface area`, S`It equals the field size times the volume`, S`Zero`, S`It depends on the surface shape`], 2,
          S`What is the divergence of a constant field?`, S`The divergence is zero, so the divergence theorem gives zero net flux. What enters also leaves.`,
          [S`That would need the field to point along the outward normal everywhere.`, S`Flux density times volume has the wrong units.`, S`Every closed surface gives the same value because the divergence vanishes.`]),
        M('medium', S`Two smooth oriented surfaces share the same boundary curve and orientation. $F$ is smooth on all of space. How do the fluxes of $\nabla \times F$ compare?`,
          [S`They differ by the enclosed volume`, S`The larger surface has the larger flux`, S`They are equal`, S`They are always zero`], 2,
          S`Apply Stokes' theorem to each surface.`, S`Both equal the circulation of $F$ around the shared boundary.`,
          [S`Volume does not enter, since $\nabla\cdot(\nabla\times F) = 0$.`, S`Area alone does not control this flux.`, S`They vanish only when the boundary circulation vanishes.`]),
        M('medium', S`Which condition guarantees that a smooth field $F$ on an open region $D$ is a gradient?`,
          [S`$\nabla\times F = 0$ and $D$ is simply connected`, S`$\nabla\times F = 0$ on any $D$`, S`$\nabla\cdot F = 0$ and $D$ is simply connected`, S`$F$ has constant length`], 0,
          S`Think of a region with a line removed.`, S`On a simply connected region every loop bounds a surface inside $D$, so zero curl forces zero circulation.`,
          [S`A hole allows loops with nonzero circulation, as for the vortex field.`, S`Zero divergence concerns flux, not path independence.`, S`A rotating field of constant length can have nonzero curl.`]),
        M('hard', S`The electric field $E$ has SI unit V/m. What is the SI unit of the flux $\iint E\cdot n\,dS$?`,
          [S`V/m$^3$`, S`V m`, S`V/m`, S`V m$^2$`], 1,
          S`Multiply the field unit by the unit of area.`, S`$(\mathrm{V/m})(\mathrm{m}^2) = \mathrm{V\,m}$. The volume integral of $\nabla\cdot E$ gives the same unit.`,
          [S`This divides by area instead of multiplying.`, S`This forgets the surface element.`, S`The field already carries one inverse meter.`])
      ],
      freeResponse: [
        F('easy', S`Enter $\int_C F\cdot dr$ for $F = (y, x)$ along the straight path from $(0,0)$ to $(2,3)$.`, 6, 1e-6,
          () => simpson(t => (3 * t) * 2 + (2 * t) * 3, 0, 1),
          S`Look for a potential.`, S`$F = \nabla(xy)$, so the integral is $2\cdot 3 - 0 = 6$.`),
        F('easy', S`For $F = (-y^2, xy, 0)$, enter the $z$ component of $\nabla\times F$ at $(1,2,0)$.`, 6, 1e-4,
          () => { const h = 1e-5; const fy = (x, y) => x * y, fx = (x, y) => -y * y; return (fy(1 + h, 2) - fy(1 - h, 2)) / (2 * h) - (fx(1, 2 + h) - fx(1, 2 - h)) / (2 * h); },
          S`Compute $\partial_x F_y - \partial_y F_x$.`, S`$y - (-2y) = 3y = 6$.`),
        F('medium', S`Enter the counterclockwise circulation of $F = (-y^3, x^3)$ around the unit circle, to 3 decimals.`, 4.712, 0.0006,
          () => simpson(t => Math.sin(t) ** 4 + Math.cos(t) ** 4, 0, 2 * Math.PI),
          S`Use Green's theorem and polar coordinates.`, S`$\iint 3(x^2+y^2)\,dA = 3\cdot 2\pi\cdot\tfrac14 = \tfrac{3\pi}{2} \approx 4.712$.`),
        F('medium', S`Enter the outward flux of $F = (x^3, y^3, z^3)$ through the unit sphere, to 3 decimals.`, 7.540, 0.0006,
          () => simpson(th => simpson(ph => { const s = Math.sin(th); return ((s * Math.cos(ph)) ** 4 + (s * Math.sin(ph)) ** 4 + Math.cos(th) ** 4) * s; }, 0, 2 * Math.PI, 80), 0, Math.PI, 200),
          S`Integrate the divergence over the ball in spherical coordinates.`, S`$\iiint 3r^2\,dV = 12\pi\int_0^1 r^4 dr = \tfrac{12\pi}{5} \approx 7.540$.`),
        F('hard', S`Enter the upward flux of $F = (x, y, z+1)$ through the open hemisphere $x^2+y^2+z^2 = 1$, $z \ge 0$, to 3 decimals.`, 9.425, 0.0006,
          () => 2 * Math.PI * simpson(th => (1 + Math.cos(th)) * Math.sin(th), 0, Math.PI / 2),
          S`The surface is not closed. Add the base disk, then subtract its flux.`, S`The closed flux is $3\cdot\tfrac{2\pi}{3} = 2\pi$. The base, with normal $-z$, contributes $-\pi$. The curved part is $2\pi - (-\pi) = 3\pi \approx 9.425$.`),
        F('hard', S`Let $F = (-y, x)/(x^2+y^2)$. Enter its counterclockwise circulation around the square with corners $(\pm2, \pm2)$, to 3 decimals.`, 6.283, 0.0006,
          () => 4 * simpson(y => 2 / (4 + y * y), -2, 2),
          S`The curl vanishes away from the origin, and the origin lies inside the square.`, S`Deform the square to a circle around the origin. The circulation is $2\pi \approx 6.283$, although the curl is zero wherever $F$ is defined.`)
      ],
      multiPart: chain('hard', S`A dimensionless field is $F = \mathbf r$ for $r \le 1$ and $F = \mathbf r/r^3$ for $r > 1$, like the field of a uniformly charged ball.`, [
        Q(S`Enter $\nabla\cdot F$ inside the ball.`, 3, 1e-6, () => 1 + 1 + 1, S`Each of $x, y, z$ contributes $1$.`),
        Q(S`Enter the outward flux through the sphere $r = 0.5$, to 3 decimals.`, 1.571, 0.0006, () => 3 * simpson(r => 4 * Math.PI * r * r, 0, 0.5),
          S`$3 \times \tfrac43\pi(0.5)^3 = \pi/2$.`),
        Q(S`Enter the outward flux through the sphere $r = 2$, to 3 decimals.`, 12.566, 0.0006, () => 2 * Math.PI * simpson(th => (2 / 8) * 4 * Math.sin(th), 0, Math.PI),
          S`$|F| = 1/4$ and the area is $16\pi$, so the flux is $4\pi$.`),
        Q(S`Check the outside: the flux through any sphere with $r > 1$ is constant, so $\nabla\cdot F$ outside must equal what number?`, 0, 1e-4,
          () => { const h = 1e-4; const comp = (i, p) => p[i] / Math.hypot(...p) ** 3; let total = 0; for (let i = 0; i < 3; i++) { const a = [1.2, 0.7, 1.1], b = a.slice(); a[i] += h; b[i] -= h; total += (comp(i, a) - comp(i, b)) / (2 * h); } return total; },
          S`No new flux appears in a shell outside the ball, so the divergence is $0$ there.`)
      ], S`You matched a local statement, the divergence, with a global one, the flux, inside and outside the source.`),
      strategySelect: pick('medium', S`You must integrate $F = (2xy + z, x^2, x)$ along a long helical path between two known points.`,
        [S`Parametrize the helix and integrate term by term`, S`Apply the divergence theorem`, S`Check the curl, find a potential, and subtract its end values`, S`Replace the path by zero length because the field is smooth`], 2,
        S`The curl vanishes on all of space, and $\phi = x^2y + xz$ is a potential. Only the endpoints matter.`,
        [S`This works, but it hides the path independence and invites arithmetic errors.`, S`The divergence theorem concerns closed surfaces, not a path integral.`, S`Smoothness does not make a line integral vanish.`]),
      flashCards: cards(
        [S`State Stokes' theorem and its orientation rule.`, S`$\oint_{\partial S} F\cdot dr = \iint_S (\nabla\times F)\cdot n\,dS$. The boundary direction and $n$ follow the right-hand rule.`],
        [S`Why can a curl-free field have nonzero circulation?`, S`The loop may surround a point where the field is undefined, so no surface inside the domain spans it.`],
        [S`How do you compute flux through an open surface with the divergence theorem?`, S`Add a simple cap, apply the theorem to the closed surface, then subtract the flux through the cap with its outward normal.`]),
      verificationHabits: habits(
        ['Sign', S`Fix the normal or the travel direction first. Reversing it flips the sign.`],
        ['Domain', S`Confirm the field is smooth everywhere inside the surface or loop you use.`],
        ['Dimensions', S`Flux carries field units times area. Circulation carries field units times length.`],
        ['Symmetry', S`Ask whether contributions from mirror-image patches cancel.`]),
      counterexamples: counter(
        [S`A field with zero curl wherever it is defined has zero circulation around every loop.`, S`$F = (-y, x)/(x^2+y^2)$ has zero curl away from the origin and circulation $2\pi$ around the unit circle.`, S`The domain must be simply connected.`],
        [S`A field with zero divergence wherever it is defined has zero flux through every closed surface.`, S`$F = \mathbf r/r^3$ has zero divergence for $r > 0$ and flux $4\pi$ through the unit sphere.`, S`The field must be smooth throughout the enclosed volume.`])
    },

    'tensor-basics': {
      exercises: [
        M('easy', S`Which expression obeys the index rules of Einstein notation?`,
          [S`$y_i = A_{ij}x^j$`, S`$y_i = A_{ij}x_j$`, S`$y^i = A_{ij}x^j$`, S`$y_k = A_{ij}x^j$`], 0,
          S`A summed index appears once up and once down. Free indices match on both sides.`, S`$j$ is summed up and down, and $i$ is free and low on both sides.`,
          [S`Both summed $j$ indices are lower. A metric is needed to contract them.`, S`The free index $i$ is up on the left and down on the right.`, S`The free index changes from $i$ to $k$.`]),
        M('medium', S`A metric has components $g_{ij} = \begin{pmatrix}2&1\\1&1\end{pmatrix}$. What is $g^{ij}$?`,
          [S`$\begin{pmatrix}1/2&1\\1&1\end{pmatrix}$`, S`$\begin{pmatrix}1&-1\\-1&2\end{pmatrix}$`, S`$\begin{pmatrix}2&1\\1&1\end{pmatrix}$`, S`$\begin{pmatrix}1&1\\1&2\end{pmatrix}$`], 1,
          S`Solve $g^{ik}g_{kj} = \delta^i_j$.`, S`The determinant is $1$, so the inverse swaps the diagonal and negates the off-diagonal entries.`,
          [S`Entrywise reciprocals do not invert a matrix.`, S`Components with upper indices form the inverse matrix, which differs here.`, S`The off-diagonal signs must flip.`]),
        M('medium', S`You change the coordinate unit from meters to centimeters, so $x' = 100x$. How do the components $\partial f/\partial x$ of a gradient change?`,
          [S`They multiply by $100$`, S`They stay the same`, S`They multiply by $1/100$`, S`They multiply by $10^4$`], 2,
          S`Use the chain rule.`, S`$\partial f/\partial x' = (1/100)\,\partial f/\partial x$. A gradient is a covector: change per unit of coordinate.`,
          [S`Displacement components do this. Gradient components transform inversely.`, S`The numbers must change so that $df = (\partial_i f)dx^i$ stays fixed.`, S`A square factor belongs to a rank-two tensor, with the other direction.`]),
        M('hard', S`In curvilinear coordinates, which array fails to transform as a tensor in general?`,
          [S`$\partial f/\partial x^i$ for a scalar $f$`, S`$g_{ij}v^j$`, S`$v^iw^j$ for vectors $v, w$`, S`$\partial v^i/\partial x^j$ for a vector field $v$`], 3,
          S`Differentiate the transformation law of $v^i$.`, S`The derivative also hits the position-dependent Jacobian. Connection terms repair this in the covariant derivative.`,
          [S`The chain rule gives exactly the covector law.`, S`Lowering an index with the metric produces a covector.`, S`A product of vectors has one Jacobian per index, as a tensor requires.`])
      ],
      freeResponse: [
        F('easy', S`A covector has components $(2,-1,3)$ and a vector has $(1,4,2)$ in dual bases. Enter $\omega_i v^i$.`, 4, 1e-6,
          () => [2, -1, 3].reduce((sum, w, i) => sum + w * [1, 4, 2][i], 0),
          S`Sum the products of matching components.`, S`$2 - 4 + 6 = 4$, in any pair of dual bases.`),
        F('easy', S`A mixed tensor has $T^i{}_j = \begin{pmatrix}1&2\\3&4\end{pmatrix}$. Enter the contraction $T^i{}_i$.`, 5, 1e-6,
          () => [[1, 2], [3, 4]].reduce((sum, row, i) => sum + row[i], 0),
          S`Set the two indices equal and sum.`, S`The trace $1 + 4 = 5$ does not depend on the basis.`),
        F('medium', S`In plane polar coordinates $g = \operatorname{diag}(1, r^2)$. A particle at $r = 4$ m has $v^r = 3$ m/s and $v^\theta = 0.5$ rad/s. Enter its speed in m/s, to 3 decimals.`, 3.606, 0.0006,
          () => Math.hypot(3, 4 * 0.5),
          S`Compute $\sqrt{g_{ij}v^iv^j}$.`, S`$\sqrt{3^2 + 4^2(0.5)^2} = \sqrt{13} \approx 3.606$ m/s.`),
        F('medium', S`In polar coordinates a particle has $r = 4$ m and $v^\theta = 0.5$ rad/s. Enter the covariant component $v_\theta = g_{\theta j}v^j$ in m$^2$/s.`, 8, 1e-6,
          () => 4 ** 2 * 0.5,
          S`The metric is diagonal.`, S`$v_\theta = r^2 v^\theta = 16 \times 0.5 = 8$. It equals angular momentum per unit mass.`),
        F('hard', S`In four dimensions, how many independent components does a symmetric tensor $S_{ij} = S_{ji}$ have?`, 10, 1e-6,
          () => { let n = 0; for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) n++; return n; },
          S`Count the diagonal entries and the entries above it.`, S`$4 + 6 = 10$. The metric of spacetime has exactly this count.`),
        F('hard', S`Let $S^{ij} = \begin{pmatrix}1&2\\2&5\end{pmatrix}$ and $A_{ij} = \begin{pmatrix}0&7\\-7&0\end{pmatrix}$. Enter $S^{ij}A_{ij}$.`, 0, 1e-6,
          () => [[1, 2], [2, 5]].reduce((sum, row, i) => sum + row.reduce((s, v, j) => s + v * [[0, 7], [-7, 0]][i][j], 0), 0),
          S`Compare the $(1,2)$ and $(2,1)$ terms before you compute.`, S`A symmetric tensor contracted with an antisymmetric one gives zero, because the terms cancel in pairs.`)
      ],
      multiPart: chain('hard', S`A skewed basis of the Euclidean plane is $e_1 = (1,0)$, $e_2 = (1,1)$. A vector has components $v^1 = 1$, $v^2 = 2$.`, [
        Q(S`Enter $g_{22} = e_2\cdot e_2$.`, 2, 1e-6, () => 1 * 1 + 1 * 1, S`$g_{11} = 1$, $g_{12} = 1$, $g_{22} = 2$.`),
        Q(S`Enter $v_1 = g_{1j}v^j$.`, 3, 1e-6, () => 1 * 1 + 1 * 2, S`$v_1 = 1 + 2 = 3$.`),
        Q(S`Enter $v_2 = g_{2j}v^j$.`, 5, 1e-6, () => 1 * 1 + 2 * 2, S`$v_2 = 1 + 4 = 5$.`),
        Q(S`Enter $v_iv^i$ and compare it with the Cartesian squared length.`, 13, 1e-6, () => (1 + 2 * 1) ** 2 + (2 * 1) ** 2,
          S`$3\cdot 1 + 5\cdot 2 = 13$. In Cartesian form $v = (3,2)$, with squared length $13$.`)
      ], S`Lowering an index with the metric reproduced the ordinary length in a skewed basis.`),
      strategySelect: pick('medium', S`A material law gives $J^i = \sigma^{i}{}_{j}E^j$ for every applied field $E$. $J$ and $E$ are vectors. You want to know whether $\sigma$ is a tensor.`,
        [S`Check that $\sigma$ is a square array`, S`Use the quotient rule: transform $J$ and $E$ and read off the law for $\sigma$`, S`Check that $\sigma$ is symmetric`, S`Check that all entries are dimensionless`], 1,
        S`Because the relation holds for every $E$, transforming both vectors forces $\sigma' = P^{-1}\sigma P$, the mixed tensor law.`,
        [S`Any array can be square. The transformation law is what matters.`, S`Symmetry is a separate property and a mixed tensor need not have it.`, S`Tensors can carry physical units.`]),
      flashCards: cards(
        [S`What is the metric tensor?`, S`A symmetric bilinear map that gives inner products: $g_{ij} = e_i\cdot e_j$ in a Euclidean basis.`],
        [S`Why does a contraction of one upper and one lower index give a basis-independent result?`, S`The two indices pick up inverse transformation matrices, which cancel.`],
        [S`How do you raise an index?`, S`Contract with the inverse metric: $v^i = g^{ij}v_j$.`]),
      verificationHabits: habits(
        ['Dimensions', S`In polar coordinates, $v^r$ and $v^\theta$ carry different units. The metric fixes this in $g_{ij}v^iv^j$.`],
        ['Symmetry', S`Before summing, check whether a symmetric and an antisymmetric factor meet.`],
        ['Special value', S`Test formulas in an orthonormal basis, where $g_{ij} = \delta_{ij}$.`],
        ['Conservation', S`Recompute a scalar in a second basis. It must not change.`]),
      counterexamples: counter(
        [S`$\sum_i v^iw^i$ is the same in every basis.`, S`Take $v = w = e_1$, giving $1$. Double the basis vectors: each component becomes $1/2$ and the sum becomes $1/4$.`, S`The metric must supply the lower index.`],
        [S`Every square array of numbers is the component matrix of one tensor.`, S`The array $\delta_{ij}$, declared identical in every basis, fails the bilinear form law under $x' = 2x$, which demands $\delta_{ij}/4$.`, S`A tensor is defined by its transformation law together with its components.`])
    }
  });

  window.DeepenContent.add('landau-math', {
    'differential-equations': {
      exercises: [
        M('easy', S`Which equation is linear in the unknown $y(t)$?`,
          [S`$y'' + \sin y = 0$`, S`$y'' + t^2y = \sin t$`, S`$yy' = 1$`, S`$y' = y^2$`], 1,
          S`Linearity concerns $y$ and its derivatives, not $t$.`, S`The unknown appears to first power, with coefficients that depend only on $t$.`,
          [S`$\sin y$ is not linear in $y$.`, S`The product $yy'$ is nonlinear.`, S`The square of $y$ is nonlinear.`]),
        M('medium', S`For $m\ddot x + b\dot x + kx = 0$ with positive constants, which condition gives critical damping?`,
          [S`$b^2 = 4mk$`, S`$b = 0$`, S`$b^2 = mk$`, S`$b = 2k/m$`], 0,
          S`Set the discriminant of $m\lambda^2 + b\lambda + k$ to zero.`, S`A double root $\lambda = -b/2m$ marks the border between oscillation and overdamped decay.`,
          [S`Zero damping gives undamped oscillation.`, S`This drops the factor $4$ in the discriminant.`, S`$2k/m$ does not have the units of $b$.`]),
        M('medium', S`The problem $y' = 3y^{2/3}$, $y(0) = 0$ has how many solutions for $t \ge 0$?`,
          [S`Exactly one, $y = 0$`, S`Exactly one, $y = t^3$`, S`Infinitely many`, S`None`], 2,
          S`Try waiting at zero until a time $a$, then leaving.`, S`$y = \max(0, t-a)^3$ solves it for every $a \ge 0$. The right side is not Lipschitz at $y = 0$.`,
          [S`$y = 0$ works, but $t^3$ also works.`, S`$y = t^3$ works, but so does the zero function.`, S`Both $0$ and $t^3$ satisfy the equation and the initial value.`]),
        M('hard', S`A circuit obeys $L\,di/dt + Ri = 0$. Which combination is its time constant?`,
          [S`$R/L$`, S`$LR$`, S`$1/(LR)$`, S`$L/R$`], 3,
          S`A henry is an ohm times a second.`, S`$i \propto e^{-Rt/L}$, so the time constant is $L/R$, with units of seconds.`,
          [S`$R/L$ has units of inverse seconds. It is the decay rate.`, S`$LR$ has units of ohm squared seconds.`, S`This inverse has no unit of time.`])
      ],
      freeResponse: [
        F('easy', S`A quantity obeys $y' = -0.2y$, with $t$ in seconds. Enter its half-life in seconds, to 3 decimals.`, 3.466, 0.0006,
          () => bisect(t => rk4((_, y) => [-0.2 * y[0]], [1], 0, t, 400)[0] - 0.5, 1, 6),
          S`Solve $e^{-0.2t} = 1/2$.`, S`$t = \frac{\ln 2}{0.2} \approx 3.466$ s.`),
        F('easy', S`Solve $\ddot x - x = 0$ with $x(0) = 1$, $\dot x(0) = 0$. Enter $x(1)$ to 3 decimals.`, 1.543, 0.0006,
          () => rk4((_, y) => [y[1], y[0]], [1, 0], 0, 1)[0],
          S`The minus sign gives exponentials, not oscillations.`, S`$x = \cosh t$, so $x(1) \approx 1.543$.`),
        F('medium', S`A damped oscillator has $m = 1$ kg, $b = 2$ kg/s, $k = 26$ N/m. Enter its damped angular frequency in rad/s.`, 5, 1e-4,
          () => { const x = t => rk4((_, y) => [y[1], -2 * y[1] - 26 * y[0]], [1, 0], 0, t, 600)[0]; const first = bisect(x, 0.1, 0.6); const second = bisect(x, 0.7, 1.2); return Math.PI / (second - first); },
          S`Find the imaginary part of the roots of $\lambda^2 + 2\lambda + 26 = 0$.`, S`$\lambda = -1 \pm 5i$, so $\omega_d = 5$ rad/s, slightly below $\sqrt{26}$.`),
        F('medium', S`For $y' = y(1-y)$ with $y(0) = 0.1$ (dimensionless time), enter the time at which $y = 0.5$, to 3 decimals.`, 2.197, 0.0006,
          () => simpson(y => 1 / (y * (1 - y)), 0.1, 0.5),
          S`Separate variables and use partial fractions.`, S`$t = \left[\ln\frac{y}{1-y}\right]_{0.1}^{0.5} = \ln 9 \approx 2.197$.`),
        F('hard', S`Solve $\ddot x + 4x = \cos 2t$ with $x(0) = \dot x(0) = 0$. Enter $x(10)$ to 3 decimals.`, 2.282, 0.0006,
          () => rk4((t, y) => [y[1], Math.cos(2 * t) - 4 * y[0]], [0, 0], 0, 10, 4000)[0],
          S`The drive matches the natural frequency. Try $Ct\sin 2t$.`, S`$x = \tfrac{t}{4}\sin 2t$, so $x(10) = 2.5\sin 20 \approx 2.282$. The amplitude grows with time.`),
        F('hard', S`Solve $y' = y^2$ with $y(0) = 0.5$. At what finite time does the solution cease to exist?`, 2, 1e-6,
          () => simpson(u => 1, 0, 1 / 0.5),
          S`Separate variables and watch the denominator.`, S`$y = 1/(2 - t)$, which diverges at $t = 2$. A linear equation with constant coefficients never does this.`)
      ],
      multiPart: chain('hard', S`A $2$ kg object falls from rest with drag $-bv$, $b = 4$ kg/s. Take $g = 9.81$ m/s$^2$ and down as positive, so $m\dot v = mg - bv$.`, [
        Q(S`Enter the terminal speed in m/s, to 3 decimals.`, 4.905, 0.0006, () => bisect(v => 2 * 9.81 - 4 * v, 0, 20), S`Set $\dot v = 0$: $v_\infty = mg/b$.`),
        Q(S`Enter the time constant in seconds.`, 0.5, 1e-6, () => bisect(t => rk4((_, v) => [9.81 - 2 * v[0]], [0], 0, t, 400)[0] - 4.905 * (1 - Math.exp(-1)), 0.1, 2), S`$\tau = m/b$.`),
        Q(S`Enter $v$ at $t = 1$ s in m/s, to 3 decimals.`, 4.241, 0.0006, () => rk4((_, v) => [9.81 - 2 * v[0]], [0], 0, 1)[0], S`$v = v_\infty(1 - e^{-t/\tau}) = 4.905(1 - e^{-2}) \approx 4.241$.`),
        Q(S`Check the early limit: enter $v(0.01)/(g \times 0.01)$ to 2 decimals.`, 0.99, 0.006, () => rk4((_, v) => [9.81 - 2 * v[0]], [0], 0, 0.01)[0] / 0.0981, S`Before drag builds up, $v \approx gt$. The ratio is $0.990$.`)
      ], S`You solved a first-order model and confirmed both its short-time and long-time limits.`),
      strategySelect: pick('medium', S`You must solve $y' + 2ty = t$ with a given $y(0)$.`,
        [S`Use the characteristic equation $\lambda + 2t = 0$`, S`Multiply by the integrating factor $e^{t^2}$`, S`Treat $2t$ as a constant and use $e^{-2t^2}$`, S`Differentiate until the equation has constant coefficients`], 1,
        S`Then $(e^{t^2}y)' = te^{t^2}$, which integrates at once to $y = \tfrac12 + Ce^{-t^2}$.`,
        [S`Characteristic roots require constant coefficients.`, S`The exponent must be $\int 2t\,dt = t^2$, with the sign that completes a product derivative.`, S`Differentiation raises the order and keeps the variable coefficient.`]),
      flashCards: cards(
        [S`What is the general solution structure of a linear nonhomogeneous equation?`, S`One particular solution plus the general solution of the homogeneous equation.`],
        [S`Why does resonance produce a factor of $t$?`, S`The trial function already solves the homogeneous equation, so it cannot produce the forcing.`],
        [S`How do you check a solution of an initial-value problem?`, S`Substitute it into the equation and then test every initial condition.`]),
      verificationHabits: habits(
        ['Dimensions', S`Every exponent must be dimensionless. A time constant carries seconds.`],
        ['Limiting case', S`Compare the short-time behavior with a Taylor step and the long-time behavior with the steady state.`],
        ['Special value', S`Set $t = 0$ and recover the initial data.`],
        ['Failure condition', S`Ask whether the right side is smooth enough for uniqueness and whether the solution stays finite.`]),
      counterexamples: counter(
        [S`A smooth differential equation has solutions for all time.`, S`$y' = y^2$, $y(0) = 1$ gives $y = 1/(1-t)$, which diverges at $t = 1$.`, S`Global existence needs a growth bound on the right side.`],
        [S`The sum of two solutions of a differential equation is a solution.`, S`$y' + y = 1$ has the solution $y = 1$. The sum $y = 2$ gives $y' + y = 2$.`, S`Superposition needs a linear and homogeneous equation.`])
    },

    'fourier-analysis': {
      exercises: [
        M('easy', S`A real function on $[-\pi,\pi]$ is even. Which Fourier coefficients must vanish?`,
          [S`All $a_n$`, S`All $b_n$`, S`Only $a_0$`, S`Only odd $n$`], 1,
          S`Multiply an even function by $\sin nx$.`, S`The product is odd, so each $b_n$ integrates to zero.`,
          [S`Cosines are even and carry the even function.`, S`$a_0$ is the average, which an even function can have.`, S`Parity in $x$ says nothing about parity of $n$.`]),
        M('medium', S`How fast do the Fourier coefficients of the triangle wave $f(x) = |x|$ on $[-\pi,\pi]$ decay?`,
          [S`Like $1/n$`, S`Like $e^{-n}$`, S`Like $1/n^2$`, S`They do not decay`], 2,
          S`The periodic function is continuous and its derivative jumps.`, S`A corner in a continuous periodic function gives $1/n^2$ decay.`,
          [S`$1/n$ signals a jump in the function itself.`, S`Exponential decay needs an analytic periodic function.`, S`Coefficients of an integrable function tend to zero.`]),
        M('medium', S`What is $g(x) = \cos\big(2(x - \pi/2)\big)$ in the standard basis?`,
          [S`$\cos 2x$`, S`$\sin 2x$`, S`$-\sin 2x$`, S`$-\cos 2x$`], 3,
          S`A shift changes the phase by $n$ times the shift.`, S`$\cos(2x - \pi) = -\cos 2x$.`,
          [S`The phase shift for $n = 2$ is $\pi$, not $2\pi$.`, S`This would need a phase shift of $\pi/2$.`, S`This needs a phase shift of $+\pi/2$, but $-2\cdot\pi/2 = -\pi$.`]),
        M('hard', S`Partial sums of a square wave overshoot near each jump. What happens as the number of terms grows?`,
          [S`The overshoot narrows but keeps about the same height`, S`The overshoot height tends to zero`, S`The overshoot grows without bound`, S`The series diverges at the jump`], 0,
          S`Distinguish convergence at each fixed point from convergence of the maximum error.`, S`The peak stays near $9\%$ of the jump while moving toward it. Convergence is pointwise, not uniform.`,
          [S`Each fixed point converges, but the moving peak keeps its height.`, S`The partial sums stay bounded.`, S`At the jump the series converges to the midpoint.`])
      ],
      freeResponse: [
        F('easy', S`For the square wave $f(x) = \operatorname{sign}x$ on $(-\pi,\pi)$, enter $b_1$ to 3 decimals.`, 1.273, 0.0006,
          () => 2 * simpson(x => Math.sin(x), 0, Math.PI) / Math.PI,
          S`The integrand $f(x)\sin x$ is even.`, S`$b_1 = \frac{2}{\pi}\int_0^\pi \sin x\,dx = 4/\pi \approx 1.273$.`),
        F('easy', S`Enter the constant mean term $a_0/2$ of $f(x) = \cos^2 x$.`, 0.5, 1e-6,
          () => simpson(x => Math.cos(x) ** 2, -Math.PI, Math.PI) / (2 * Math.PI),
          S`Use a double-angle identity.`, S`$\cos^2 x = \tfrac12 + \tfrac12\cos 2x$.`),
        F('medium', S`For $f(x) = 3\cos x + 4\sin 2x$, enter $\frac1\pi\int_{-\pi}^{\pi}f^2\,dx$.`, 25, 1e-6,
          () => simpson(x => (3 * Math.cos(x) + 4 * Math.sin(2 * x)) ** 2, -Math.PI, Math.PI) / Math.PI,
          S`Use Parseval: distinct modes do not mix.`, S`$3^2 + 4^2 = 25$.`),
        F('medium', S`For the periodic extension of $f(x) = x$ on $(-\pi,\pi)$, enter $b_3$ to 3 decimals.`, 0.667, 0.0006,
          () => simpson(x => x * Math.sin(3 * x), -Math.PI, Math.PI) / Math.PI,
          S`Integrate by parts and keep the sign of $\cos 3\pi$.`, S`$b_n = 2(-1)^{n+1}/n$, so $b_3 = 2/3$.`),
        F('hard', S`Apply Parseval to the square wave to find $\sum_{k=0}^{\infty} (2k+1)^{-2}$. Enter it to 3 decimals.`, 1.234, 0.0006,
          () => { let sum = 0; const N = 100000; for (let k = 0; k < N; k++) sum += 1 / (2 * k + 1) ** 2; return sum + 1 / (4 * N); },
          S`The coefficients are $b_n = 4/(\pi n)$ for odd $n$, and $\frac1\pi\int f^2 = 2$.`, S`$\frac{16}{\pi^2}\sum (2k+1)^{-2} = 2$, so the sum is $\pi^2/8 \approx 1.234$.`),
        F('hard', S`Let $f(x) = e^x$ on $(-\pi,\pi)$, extended with period $2\pi$. To what value does its Fourier series converge at $x = \pi$? Enter it to 2 decimals.`, 11.59, 0.006,
          () => (Math.exp(Math.PI) + Math.exp(-Math.PI)) / 2,
          S`The periodic extension jumps at $x = \pi$.`, S`The series takes the midpoint $(e^\pi + e^{-\pi})/2 = \cosh\pi \approx 11.59$, not $e^\pi$.`)
      ],
      multiPart: chain('hard', S`Expand $f(x) = x^2$ on $[-\pi,\pi]$ in a Fourier series and use it to sum two numerical series.`, [
        Q(S`Enter $a_0$ to 3 decimals.`, 6.580, 0.0006, () => simpson(x => x * x, -Math.PI, Math.PI) / Math.PI, S`$a_0 = 2\pi^2/3$.`),
        Q(S`Enter $a_1$.`, -4, 1e-6, () => simpson(x => x * x * Math.cos(x), -Math.PI, Math.PI) / Math.PI, S`In general $a_n = 4(-1)^n/n^2$.`),
        Q(S`Set $x = \pi$ and solve for $\sum_{n\ge1} n^{-2}$. Enter it to 3 decimals.`, 1.645, 0.0006,
          () => { let sum = 0; const N = 100000; for (let n = 1; n <= N; n++) sum += 1 / (n * n); return sum + 1 / (N + 0.5); },
          S`$\pi^2 = \pi^2/3 + 4\sum n^{-2}$, so the sum is $\pi^2/6$.`),
        Q(S`Check at $x = 0$: enter $\sum_{n\ge1} (-1)^{n+1}/n^2$ to 3 decimals.`, 0.822, 0.0006,
          () => { let sum = 0; for (let n = 1; n <= 100000; n++) sum += (n % 2 ? 1 : -1) / (n * n); return sum; },
          S`$0 = \pi^2/3 - 4\sum(-1)^{n+1}/n^2$ gives $\pi^2/12$, half the previous sum.`)
      ], S`One expansion, evaluated at two points, gave two classical sums.`),
      strategySelect: pick('medium', S`You need the coefficient of $\sin 5x$ in $\sin 2x\cos 3x$.`,
        [S`Integrate by parts four times`, S`Use the product-to-sum identity`, S`Expand both factors in Taylor series`, S`Multiply the two coefficients of the factors and assign frequency $6$`], 1,
        S`$\sin 2x\cos 3x = \tfrac12\sin 5x - \tfrac12\sin x$, so the coefficient is $\tfrac12$.`,
        [S`It reaches the answer with far more work.`, S`Power series hide the frequencies.`, S`A product of modes produces the sum and difference frequencies, not the product.`]),
      flashCards: cards(
        [S`State Parseval's identity in the $a_0/2$ convention.`, S`$\frac1\pi\int_{-\pi}^{\pi}f^2\,dx = \frac{a_0^2}{2} + \sum_{n\ge1}(a_n^2 + b_n^2)$.`],
        [S`Why does smoothness make coefficients decay fast?`, S`Each integration by parts of a smooth periodic function adds a factor $1/n$.`],
        [S`How do you pick a sine or cosine expansion on $[0,L]$?`, S`Extend oddly for zero end values and evenly for zero end slopes.`]),
      verificationHabits: habits(
        ['Symmetry', S`Test parity first. Half of the coefficients may vanish.`],
        ['Special value', S`Evaluate the series at a point where you know $f$, using the midpoint at jumps.`],
        ['Order of magnitude', S`Match the decay rate to the smoothness: jump $1/n$, corner $1/n^2$.`],
        ['Normalization', S`State whether the constant term is $a_0$ or $a_0/2$.`]),
      counterexamples: counter(
        [S`You may always differentiate a convergent Fourier series term by term.`, S`$x = \sum 2(-1)^{n+1}\sin nx/n$ on $(-\pi,\pi)$. The derivative series $\sum 2(-1)^{n+1}\cos nx$ has terms of size $2$ and diverges.`, S`The differentiated series needs its own convergence, which fails here because of the jump.`],
        [S`If partial sums converge at every point, their maxima converge to the maximum of $f$.`, S`For the square wave with values $\pm1$, the partial sums peak near $1.18$ however many terms you take.`, S`Pointwise convergence does not imply uniform convergence.`])
    },

    'pde-green-functions': {
      exercises: [
        M('easy', S`Both ends of a rod are held at fixed temperatures. What type of boundary condition is this?`,
          [S`Neumann`, S`Dirichlet`, S`Initial`, S`Periodic`], 1,
          S`Does the condition fix the value or the slope?`, S`Prescribing the value of the field on the boundary is a Dirichlet condition.`,
          [S`Neumann conditions fix the normal derivative, such as the heat flux.`, S`An initial condition holds at one time across the whole rod.`, S`Periodic conditions match the two ends to each other.`]),
        M('medium', S`For $-u'' = f$ on $(0,1)$ with zero end values, which property does $G(x,\xi)$ have?`,
          [S`$G(x,\xi) = G(x - \xi, 0)$`, S`$G(x,\xi) = -G(\xi,x)$`, S`$G(x,\xi) = G(\xi,x)$`, S`$G$ is constant in $x$`], 2,
          S`Swap the source and the observation point in the formula.`, S`The operator with these conditions is self-adjoint, so response and source may be exchanged.`,
          [S`The walls break translation invariance.`, S`Positive sources give positive response both ways, with no sign change.`, S`$G$ is piecewise linear and vanishes at both ends.`]),
        M('medium', S`A rod's length doubles, with the same diffusivity and end conditions. What happens to the decay time of the slowest heat mode?`,
          [S`It doubles`, S`It halves`, S`It stays the same`, S`It quadruples`], 3,
          S`The time is $L^2/(\kappa\pi^2)$.`, S`Diffusion times scale with length squared.`,
          [S`Linear scaling belongs to waves traveling at fixed speed.`, S`A longer rod relaxes more slowly.`, S`The mode wavelength depends on $L$, and so does its rate.`]),
        M('hard', S`Why is it unstable to solve the heat equation backward in time?`,
          [S`Tiny errors in high modes grow like $e^{\kappa k^2 t}$`, S`The equation stops being linear`, S`Boundary conditions cease to apply`, S`The diffusivity becomes imaginary`], 0,
          S`Reverse the sign of $t$ in the mode factor.`, S`A short-wavelength error of any small size grows without a uniform bound, so the data do not control the answer.`,
          [S`Time reversal keeps the equation linear.`, S`The same boundary conditions apply.`, S`The sign of time changes. The material constant does not.`])
      ],
      freeResponse: [
        F('easy', S`A $1$ m rod with zero end temperatures has $\kappa = 1.0\times10^{-4}$ m$^2$/s. Enter the decay time of its slowest mode in seconds, to 3 significant figures.`, 1010, 5,
          () => { const k = bisect(q => Math.sin(q), 3, 3.3); return 1 / (1e-4 * k * k); },
          S`The mode $\sin(\pi x/L)$ decays as $e^{-\kappa\pi^2t/L^2}$.`, S`$\tau = L^2/(\kappa\pi^2) \approx 1010$ s.`),
        F('easy', S`A string of length $0.5$ m is fixed at both ends and carries waves at $200$ m/s. Enter its fundamental frequency in Hz.`, 200, 1e-6,
          () => 200 / (2 * 0.5),
          S`Half a wavelength fits in the length.`, S`$f_1 = c/(2L) = 200$ Hz.`),
        F('medium', S`Solve $-u'' = 1$ on $(0,1)$ with $u(0) = u(1) = 0$. Enter $u(0.25)$ as a decimal, to 5 places.`, 0.09375, 0.000006,
          () => simpson(s => s * 0.75, 0, 0.25, 100) + simpson(s => 0.25 * (1 - s), 0.25, 1, 100),
          S`Integrate the source against the Green function, or solve directly.`, S`$u = x(1-x)/2$, so $u(0.25) = 0.09375$.`),
        F('medium', S`Solve $u_t = u_{xx}$ on $(0,\pi)$ with zero ends and $u(x,0) = \sin x + \sin 3x$. Enter $u(\pi/2, 0.5)$ to 3 decimals.`, 0.595, 0.0006,
          () => { const n = 60, dx = Math.PI / n, steps = 800, dt = 0.5 / steps; let u = Array.from({ length: n + 1 }, (_, i) => Math.sin(i * dx) + Math.sin(3 * i * dx)); for (let s = 0; s < steps; s++) { const v = u.slice(); for (let i = 1; i < n; i++) v[i] = u[i] + dt / (dx * dx) * (u[i + 1] - 2 * u[i] + u[i - 1]); u = v; } return u[n / 2]; },
          S`Each sine decays at its own rate, $n^2$.`, S`$e^{-0.5}\cdot 1 + e^{-4.5}\cdot(-1) \approx 0.6065 - 0.0111 \approx 0.595$.`),
        F('hard', S`On the whole line with $\kappa = 1$, a unit heat pulse starts at $x = 0$. Enter the temperature at $x = 0$ when $t = 0.25$, to 3 decimals.`, 0.564, 0.0006,
          () => simpson(k => Math.exp(-0.25 * k * k), -20, 20, 2000) / (2 * Math.PI),
          S`Use the heat kernel $e^{-x^2/4t}/\sqrt{4\pi t}$.`, S`At the origin it equals $1/\sqrt{4\pi\cdot 0.25} = 1/\sqrt\pi \approx 0.564$.`),
        F('hard', S`Solve $-u'' = \cos\pi x$ on $(0,1)$ with $u'(0) = u'(1) = 0$ and zero mean value. Enter $u(0)$ to 3 decimals.`, 0.101, 0.0006,
          () => { const slope = x => -simpson(s => Math.cos(Math.PI * s), 0, x, 100); const shape = x => simpson(slope, 0, x, 100); return -simpson(shape, 0, 1, 100); },
          S`The source integrates to zero, so solutions exist. The mean condition fixes the constant.`, S`$u = \cos(\pi x)/\pi^2$, so $u(0) = 1/\pi^2 \approx 0.101$.`)
      ],
      multiPart: chain('hard', S`Build the Green function for $-u'' = f$ on $(0,1)$ with $u(0) = 0$ and an insulated right end, $u'(1) = 0$.`, [
        Q(S`Solve $-G_{xx} = \delta(x-\xi)$. Enter $G(0.3, 0.7)$.`, 0.3, 1e-4, () => { let sum = 0; for (let n = 0; n < 100000; n++) { const k = (n + 0.5) * Math.PI; sum += 2 * Math.sin(0.3 * k) * Math.sin(0.7 * k) / (k * k); } return sum; }, S`$G$ rises with slope $1$ up to the source and then stays flat: $G = \min(x,\xi)$.`),
        Q(S`Enter the jump $G_x(\xi^+) - G_x(\xi^-)$.`, -1, 1e-6, () => { const h = 1e-6, G = x => Math.min(x, 0.4); return (G(0.4 + 2 * h) - G(0.4 + h)) / h - (G(0.4 - h) - G(0.4 - 2 * h)) / h; }, S`Integrating across the delta gives a jump of $-1$.`),
        Q(S`For $f = 1$, enter $u(1) = \int_0^1 G(1,\xi)\,d\xi$.`, 0.5, 1e-6, () => simpson(s => Math.min(1, s), 0, 1), S`$u = x - x^2/2$, so $u(1) = 1/2$.`),
        Q(S`Check conservation: all heat leaves at $x = 0$. Enter $u'(0)$ for $f = 1$.`, 1, 1e-4, () => simpson(s => Math.min(1e-5, s), 0, 1, 200000) / 1e-5, S`$u'(0) = 1$, the total source $\int_0^1 f\,dx$.`)
      ], S`You built a mixed-boundary Green function and checked it against a flux balance.`),
      strategySelect: pick('medium', S`A rod obeys $u_t = u_{xx}$ with $u(0,t) = 20$ and $u(1,t) = 80$, starting from a given profile.`,
        [S`Expand $u$ directly in $\sin n\pi x$ with decaying factors`, S`Subtract the steady state $20 + 60x$, then expand the remainder in sines`, S`Use cosine modes because the ends are not zero`, S`Ignore the boundary values and use the line heat kernel`], 1,
        S`The remainder has zero end values and obeys the same equation, so sine modes apply.`,
        [S`Every such term vanishes at the ends and decays to zero, which contradicts the data.`, S`Cosine modes belong to zero-slope ends.`, S`The line kernel knows nothing about the two ends.`]),
      flashCards: cards(
        [S`What is the heat kernel on the line?`, S`$K(x,t) = e^{-x^2/4\kappa t}/\sqrt{4\pi\kappa t}$, the response to a unit point pulse.`],
        [S`Why does the Neumann problem $-u'' = f$ require $\int f = 0$?`, S`Integrating the equation gives $u'(0) - u'(1) = \int f$, and both slopes are zero.`],
        [S`How do you solve a problem with a general source once you know $G$?`, S`Superpose: $u(x) = \int G(x,\xi)f(\xi)\,d\xi$.`]),
      verificationHabits: habits(
        ['Dimensions', S`$\kappa t$ has units of length squared.`],
        ['Limiting case', S`As $t \to 0$ recover the initial profile. As $t \to \infty$ recover the steady state.`],
        ['Conservation', S`Integrate the equation and balance sources against boundary fluxes.`],
        ['Sign', S`A positive source with cold walls must give a positive temperature.`]),
      counterexamples: counter(
        [S`The heat equation and an initial profile determine the solution.`, S`Start from $u = 1$ on $(0,1)$. With insulated ends $u$ stays $1$. With zero-temperature ends the midpoint decays to $0$.`, S`Boundary conditions are part of the problem.`],
        [S`All modes of a rod decay at the same rate.`, S`On $(0,\pi)$ with $\kappa = 1$, $\sin x$ decays as $e^{-t}$ and $\sin 10x$ as $e^{-100t}$.`, S`The rate grows with the square of the wave number.`])
    },

    'variational-calculus': {
      exercises: [
        M('easy', S`Which is the Euler-Lagrange equation for $J = \int L(x,y,y')\,dx$?`,
          [S`$\frac{d}{dx}L_{y'} - L_y = 0$`, S`$L_y + L_{y'} = 0$`, S`$\frac{d}{dx}L_y - L_{y'} = 0$`, S`$L_y = 0$ always`], 0,
          S`Integrate the variation term containing $\eta'$ by parts.`, S`Integration by parts moves the derivative onto $L_{y'}$ and leaves the coefficient of $\eta$.`,
          [S`The second term lacks the total derivative.`, S`This swaps the roles of $y$ and $y'$.`, S`This holds only when $L$ does not depend on $y'$.`]),
        M('medium', S`$L = L(y, y')$ has no explicit $x$. Which quantity is constant along stationary curves?`,
          [S`$L_{y'}$`, S`$L - y'L_{y'}$`, S`$L_y$`, S`$L + y'L_{y'}$`], 1,
          S`Differentiate the candidate and use the Euler-Lagrange equation.`, S`This first integral is the Beltrami identity, the analogue of energy conservation.`,
          [S`$L_{y'}$ is constant when $L$ has no explicit $y$.`, S`$L_y$ generally varies.`, S`The sign is wrong: its derivative does not cancel.`]),
        M('medium', S`$L = L(x, y')$ has no explicit $y$. What follows along a stationary curve?`,
          [S`$y'$ is zero`, S`$L$ is constant`, S`$L_{y'}$ is constant`, S`$y$ is constant`], 2,
          S`Set $L_y = 0$ in the Euler-Lagrange equation.`, S`$\frac{d}{dx}L_{y'} = 0$, which gives a conserved momentum.`,
          [S`$y'$ need not vanish. Straight lines with nonzero slope satisfy this.`, S`$L$ may depend on $x$.`, S`$y$ may change.`]),
        M('hard', S`For $J = \int_0^1 (y'^2 - 40y^2)\,dx$ with $y(0) = y(1) = 0$, what is $y = 0$?`,
          [S`A global minimum`, S`A global maximum`, S`Not stationary`, S`Stationary but not a minimum`], 3,
          S`Try $y = \sin\pi x$.`, S`$J[0] = 0$, while $J[\sin\pi x] = (\pi^2 - 40)/2 < 0$. Faster oscillations make $J$ positive.`,
          [S`A trial function gives a negative value.`, S`Rapid oscillations give large positive values.`, S`$y = 0$ satisfies $y'' + 40y = 0$.`])
      ],
      freeResponse: [
        F('easy', S`Evaluate $J = \int_0^1 (y')^2\,dx$ for $y = x^2$. Enter it to 3 decimals.`, 1.333, 0.0006,
          () => simpson(x => (2 * x) ** 2, 0, 1),
          S`Here $y' = 2x$.`, S`$\int_0^1 4x^2\,dx = 4/3$, larger than the straight line's value $1$.`),
        F('easy', S`Enter the minimum of $J = \int_0^3\sqrt{1+y'^2}\,dx$ with $y(0) = 0$ and $y(3) = 4$.`, 5, 1e-6,
          () => simpson(() => Math.hypot(1, 4 / 3), 0, 3),
          S`$J$ is arc length.`, S`The straight segment has length $\sqrt{3^2+4^2} = 5$.`),
        F('medium', S`Find the stationary curve of $\int_0^1 (y'^2 + y^2)\,dx$ with $y(0) = 0$, $y(1) = 1$. Enter $y(0.5)$ to 3 decimals.`, 0.443, 0.0006,
          () => { const shoot = s => rk4((_, y) => [y[1], y[0]], [0, s], 0, 1, 400)[0]; const slope = 1 / shoot(1); return rk4((_, y) => [y[1], y[0]], [0, slope], 0, 0.5, 400)[0]; },
          S`The Euler-Lagrange equation is $y'' = y$.`, S`$y = \sinh x/\sinh 1$, so $y(0.5) \approx 0.443$.`),
        F('medium', S`Let $J = \int_0^1 (y'^2 + y^2)\,dx$ with $y(0) = 0$ and $y(1) = 1$. Enter the minimum value of $J$ to 3 decimals.`, 1.313, 0.0006,
          () => { const s = 1 / rk4((_, y) => [y[1], y[0]], [0, 1], 0, 1, 400)[0]; return rk4((_, y) => [y[1], y[0], y[1] * y[1] + y[0] * y[0]], [0, s, 0], 0, 1, 1000)[2]; },
          S`Integrate $y'^2$ by parts and use $y'' = y$.`, S`$J = [yy']_0^1 = y'(1) = \coth 1 \approx 1.313$.`),
        F('hard', S`Minimize $\int_0^1 y'^2\,dx$ with $y(0) = y(1) = 0$ and $\int_0^1 y\,dx = 1$. Enter the minimum value.`, 12, 1e-6,
          () => { const base = x => x * (1 - x); const scale = 1 / simpson(base, 0, 1); return scale * scale * simpson(x => (1 - 2 * x) ** 2, 0, 1); },
          S`A Lagrange multiplier gives a constant $y''$.`, S`$y = 6x(1-x)$, and $\int_0^1 36(1-2x)^2\,dx = 12$.`),
        F('hard', S`Among piecewise smooth paths with $y(0) = y(1) = 0$, enter the infimum of $J = \int_0^1 (y'^2 - 1)^2\,dx$.`, 0, 1e-9,
          () => { const slopes = [1, -1, 1, -1]; return slopes.reduce((sum, s) => sum + (s * s - 1) ** 2 / slopes.length, 0); },
          S`Can the slope be $+1$ or $-1$ everywhere and still return to zero?`, S`A zigzag with slopes $\pm1$ gives $J = 0$. The smooth stationary path $y = 0$ gives $J = 1$, so solving Euler-Lagrange alone misses the minimum.`)
      ],
      multiPart: chain('hard', S`A bead slides without friction from rest at $(0,0)$ to a point $1$ m across and $1$ m down. Take $g = 9.81$ m/s$^2$. Compare a straight wire with the cycloid $x = a(\theta - \sin\theta)$, $y = a(1 - \cos\theta)$, $y$ measured downward.`, [
        Q(S`Enter the travel time on the straight wire in seconds, to 3 decimals.`, 0.639, 0.0006,
          () => simpson(u => Math.hypot(2 * u, 2 * u) / Math.sqrt(2 * 9.81 * u * u), 1e-9, 1),
          S`Acceleration is $g/\sqrt2$ along a length $\sqrt2$, so $t = \sqrt{4/g} \approx 0.639$ s.`),
        Q(S`For the cycloid through $(1,1)$, solve $\theta - \sin\theta = 1 - \cos\theta$ with $\theta > 0$. Enter $\theta$ to 3 decimals.`, 2.412, 0.0006,
          () => bisect(t => t - Math.sin(t) - 1 + Math.cos(t), 1, 3), S`Root finding gives $\theta \approx 2.412$.`),
        Q(S`Enter the radius $a$ in meters, to 3 decimals.`, 0.573, 0.0006,
          () => 1 / (1 - Math.cos(bisect(t => t - Math.sin(t) - 1 + Math.cos(t), 1, 3))), S`$a = 1/(1 - \cos\theta) \approx 0.573$ m.`),
        Q(S`Enter the cycloid travel time $t = \theta\sqrt{a/g}$ in seconds, to 3 decimals.`, 0.583, 0.0006,
          () => { const end = bisect(t => t - Math.sin(t) - 1 + Math.cos(t), 1, 3); const a = 1 / (1 - Math.cos(end)); return simpson(th => { const dx = a * (1 - Math.cos(th)), dy = a * Math.sin(th); const y = a * (1 - Math.cos(th)); return th === 0 ? Math.sqrt(a / 9.81) : Math.hypot(dx, dy) / Math.sqrt(2 * 9.81 * y); }, 0, end); },
          S`The time is about $0.583$ s, shorter than the straight wire although the path is longer.`)
      ], S`The fastest path trades extra length for early speed.`),
      strategySelect: pick('medium', S`You seek the curve $y(x) > 0$ that makes the surface of revolution $\int 2\pi y\sqrt{1+y'^2}\,dx$ stationary.`,
        [S`Expand the full Euler-Lagrange equation at once`, S`Use the Beltrami identity, since $x$ does not appear`, S`Set $L_{y'}$ constant`, S`Set $y' = 0$`], 1,
        S`Then $y/\sqrt{1+y'^2} = c$, a first-order equation solved by a catenary.`,
        [S`This works, but leaves a second-order equation to reduce by hand.`, S`$L_{y'}$ is constant only when $y$ is absent.`, S`A cylinder does not fit general end radii and is not stationary here.`]),
      flashCards: cards(
        [S`What is a natural boundary condition?`, S`A condition such as $L_{y'} = 0$ that stationarity imposes at a free endpoint.`],
        [S`Why does a fixed integral constraint introduce a multiplier?`, S`Stationarity is required only along variations that keep the constraint, so the two first variations must be proportional.`],
        [S`How do you test whether a stationary path can be a minimum?`, S`Look for a trial variation that lowers $J$, or study the sign of the second variation.`]),
      verificationHabits: habits(
        ['Special value', S`Substitute the curve into both end conditions and any constraint.`],
        ['Order of magnitude', S`Compare $J$ with its value on a simple trial path. A minimum cannot exceed it.`],
        ['Failure condition', S`Ask whether corners or oscillating paths lower $J$ below the smooth candidate.`],
        ['Dimensions', S`Both terms in $L$ must carry the same units.`]),
      counterexamples: counter(
        [S`A stationary path minimizes the functional.`, S`For $\int_0^1(y'^2 - 40y^2)\,dx$ with zero ends, $y = 0$ is stationary with $J = 0$, but $y = \sin\pi x$ gives $J \approx -15.1$.`, S`Minimality needs a second-order or convexity argument.`],
        [S`Every functional bounded below attains its minimum on smooth paths.`, S`$\int_0^1(y'^2-1)^2\,dx$ with zero ends has infimum $0$, which needs corners with slopes $\pm1$.`, S`Existence depends on the class of admissible paths.`])
    }
  });
})();
