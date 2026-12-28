/* Card lessons for the module "landau-math". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-math', topicId, spec);

  /* A still drawing: a ray bends as it enters the slower half. The drawn angles are 40 and 23.7 degrees. */
  const word = (x, y, text) => `<text x="${x}" y="${y}" text-anchor="middle" fill="var(--fig-ink)" stroke="none">${text}</text>`;
  const refraction = {
    html: `<svg viewBox="0 0 320 186" role="img" aria-label="A light ray crosses a vertical boundary, from a half with n1 equal to 1 into a shaded half with n2 equal to 1.6. It makes an angle theta 1 of 40 degrees with the dashed normal before the boundary, and an unknown angle theta 2 after it." style="display:block;width:100%;max-width:440px;height:auto;margin:0 auto" fill="none" stroke="var(--fig-ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" font-size="15" font-weight="600"><path d="M160 4H316V182H160Z" fill="var(--cobalt-soft)" stroke="none"/><path d="M160 4V182"/><path d="M28 95H300" stroke-width="2" stroke-dasharray="3 7"/><path d="M118 95A42 42 0 0 0 127.8 122M212 95A52 52 0 0 0 207.6 74.1" stroke-width="2"/><path d="M76 165.5L160 95L256 53M244 52.1L256 53L248.6 62.4" stroke="var(--cobalt)" stroke-width="4"/>${word(82, 28, 'n₁ = 1')}${word(236, 28, 'n₂ = 1.6')}${word(84, 117, 'θ₁ = 40°')}${word(247, 87, 'θ₂ = ?')}${word(268, 115, 'normal')}</svg>`
  };

  register('complex-phase', {
    objective: S`Describe turning and oscillating motion with one complex exponential, and say when taking the real part is safe.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'quarter',
        title: 'Find the quarter turn',
        body: S`The figure shows three arrows: $z$, $w$, and their product $zw$. Drag the tip of $w$ and watch the product move.`,
        figure: { widget: 'functions.complex-multiply', params: { mode: 'product' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'quarter-turn' }, prompt: S`Choose $w$ so that $zw$ is $z$ turned by a quarter turn, with the same length.` },
        reveal: S`The multiplier is $w = i$, the point one unit straight up. Its length is $1$, so nothing stretches. Its angle is $90^\circ$, so everything turns by $90^\circ$.`
      },
      {
        type: 'idea', id: 'theoretical-minimum',
        title: "What is Landau's Theoretical Minimum?",
        body: S`<p>In the 1930s, physicist Lev Landau defined the <strong>Theoretical Minimum</strong> as the irreducible core of mathematics and physics needed to start independent research in theoretical physics.</p><p>Learning shared tools such as phase, operators, symmetries, variational principles, and limiting-case checks from first principles lets you transfer the same methods across mechanics, fields, quantum theory, and other quantitative domains. This self-study track uses original material to teach that method and does not certify official institute exams.</p>`
      },
      {
        type: 'predict', id: 'twice',
        title: 'Turn twice',
        body: S`Here $w = i$. Imagine applying it two times in a row to any arrow.`,
        question: 'What single multiplier does the same job?',
        figure: { widget: 'functions.complex-multiply', params: { mode: 'product', wx: 0, wy: 1 }, controls: [], readout: true },
        then: { set: { wx: -1, wy: 0 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$-1$, a half turn`, correct: true, feedback: S`Two quarter turns make a half turn, and the half turn is multiplication by $-1$.` },
            { text: S`$2i$, twice the quarter turn`, feedback: S`$2i$ turns once and doubles the length. Doing something twice means multiplying twice, $i \cdot i$.` },
            { text: S`$1$, back to the start`, feedback: S`It takes four quarter turns to return. Two leave the arrow pointing the opposite way.` }
          ]
        },
        reveal: S`So $i^2 = -1$. The rule that defines $i$ is a statement about turning: two quarter turns reverse a direction.`
      },
      {
        type: 'check', id: 'add-angles',
        title: 'Read a product',
        body: S`Lengths multiply and angles add. Take $z$ with length $2$ at $50^\circ$, and $w$ with length $0.5$ at $80^\circ$.`,
        question: S`At what angle, in degrees, does $zw$ point?`,
        answer: {
          kind: 'number', accept: [130], tolerance: 0, unit: 'degrees', verify: () => 50 + 80,
          feedback: {
            4000: S`That multiplies the angles. Angles add; lengths multiply.`,
            30: S`That subtracts the angles, which is what division does.`,
            1: S`$1$ is the length of $zw$. The question asks for its angle.`
          }
        },
        reveal: S`The product has length $2 \times 0.5 = 1$ and angle $50^\circ + 80^\circ = 130^\circ$. A multiplier of length $1$ is a pure rotation.`
      },
      {
        type: 'derive', id: 'circle-motion',
        title: 'What keeps turning?',
        body: S`A point $z(t)$ circles the origin counterclockwise at a steady $\omega$ radians per second. Find the law it obeys.`,
        figure: { widget: 'functions.complex-multiply', params: { mode: 'product', zx: 1.3, zy: 0.8, wx: 0, wy: 1 }, controls: [], readout: false, locked: true, caption: S`With $w = i$, the arrow $zw$ points a quarter turn ahead of $z$. That is the direction of the velocity.` },
        steps: [
          { text: S`The velocity is at a right angle to the position, a quarter turn ahead of it.`, why: S`A velocity along the position would change the distance from the origin.` },
          { text: S`Its size is the radius times $\omega$.`, why: S`In time $dt$ the point sweeps an arc of length $|z|\,\omega\,dt$.` },
          { ask: 'Which multiplication means "quarter turn ahead, then scale by the rate"?', tex: S`\frac{dz}{dt} = i\omega z`, why: S`$i$ turns, and $\omega$ scales.` },
          { tex: S`z(t) = z(0)\, e^{i\omega t}`, why: S`Exponentials are the functions whose rate of change is a constant times themselves. The power series of $e^{i\omega t}$ converges and differentiates term by term.` },
          { tex: S`e^{i\theta} = \cos\theta + i\sin\theta`, why: S`Start at $z(0)=1$. After angle $\theta$ the point on the unit circle has these two coordinates.` }
        ]
      },
      {
        type: 'define', id: 'polar',
        title: 'Polar form',
        term: 'Polar form of a complex number',
        symbol: S`$z = re^{i\theta}$`,
        statement: S`A nonzero complex number is a length $r = |z|$ times a rotation $e^{i\theta} = \cos\theta + i\sin\theta$.`,
        hypotheses: [S`$z \ne 0$. The origin has no angle.`, S`$\theta$ is real and measured in radians.`, S`$\theta$ is fixed only up to whole turns: $\theta$ and $\theta + 2\pi$ name the same point.`]
      },
      {
        type: 'check', id: 'quadrant',
        title: 'Find an angle safely',
        body: S`The slope of the arrow is $y/x$, so many people compute the angle of $x + iy$ as $\arctan(y/x)$.`,
        question: S`What is the angle of $z = -1 + i$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$-45^\circ$`, feedback: S`That is $\arctan(-1)$, the angle of $1 - i$. Both arrows have slope $-1$, and they point in opposite directions.` },
            { text: S`$45^\circ$`, feedback: S`That is the angle of $1 + i$. Here the real part is negative, so the arrow points left.` },
            { text: S`$135^\circ$`, correct: true, feedback: S`The arrow points left and up, so its angle lies between $90^\circ$ and $180^\circ$.` },
            { text: S`$225^\circ$`, feedback: S`That arrow points left and down. Here the imaginary part is positive.` }
          ]
        },
        reveal: S`The arctangent sees only the slope, so it cannot tell $z$ from $-z$. Sketch the arrow first. If $x < 0$, add $180^\circ$ to the arctangent.`
      },
      {
        type: 'discover', id: 'phasors',
        title: 'Add two signals',
        body: S`Two waves of equal height and frequency add. Each wave plots the height of a turning arrow. Change the phase difference.`,
        figure: { widget: 'trig.phasor-sum', params: { A1: 1, A2: 1, phi: 30 }, controls: ['phi'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'equal' }, prompt: 'Make the sum exactly as tall as each wave alone.' },
        reveal: S`At $120^\circ$ the two arrows and their sum form a triangle with three equal sides. The same happens at $-120^\circ$. A third signal, another $120^\circ$ along, points opposite to that sum. The three add to zero, which is how three-phase power balances.`
      },
      {
        type: 'check', id: 'derivatives',
        title: 'Differentiate a phase',
        body: S`Take $z = Ae^{i\omega t}$ with constant $A$ and $\omega$. Calculus turns into multiplication.`,
        question: 'Fill in the factors.',
        answer: {
          kind: 'slots',
          template: S`$\dot z =$ {0} $z$ and $\ddot z =$ {1} $z$.`,
          tiles: [S`$i\omega$`, S`$-\omega^2$`, S`$\omega^2$`, S`$\omega$`],
          solution: [S`$i\omega$`, S`$-\omega^2$`],
          feedback: {
            '0:$\\omega$': S`Without the $i$, the exponential grows instead of turning.`,
            '1:$\\omega^2$': S`The factor is $(i\omega)^2$. Two quarter turns reverse the arrow, so a minus sign appears.`,
            '1:$i\\omega$': S`That is one derivative. Differentiate once more and multiply by $i\omega$ again.`,
            '0:$-\\omega^2$': S`That factor belongs to two derivatives.`
          }
        },
        reveal: S`Velocity leads position by a quarter turn. Acceleration points opposite to position. That is why $\ddot z = -\omega^2 z$ describes an oscillator.`
      },
      {
        type: 'counterexample', id: 'real-square',
        title: 'Square first or project first?',
        claim: S`You may take the real part at any stage of a calculation.`,
        body: S`Let $z = e^{i\pi/4}$. Compare $(\operatorname{Re} z)^2$ with $\operatorname{Re}(z^2)$.`,
        question: S`What is $(\operatorname{Re} z)^2 - \operatorname{Re}(z^2)$?`,
        answer: {
          kind: 'number', accept: [0.5], tolerance: 0.001, verify: () => Math.cos(Math.PI / 4) ** 2 - Math.cos(Math.PI / 2),
          feedback: {
            0: S`$z^2 = e^{i\pi/2} = i$ has real part $0$. The real part of $z$ is about $0.707$, whose square is not $0$.`,
            0.707: S`That is $\operatorname{Re} z$. Square it first.`
          }
        },
        hint: S`Find $z^2$ by doubling the angle.`,
        reveal: S`$(\operatorname{Re} z)^2 = \tfrac12$ while $\operatorname{Re}(z^2) = 0$.`,
        drops: S`The shortcut needs a real linear operation: sums, real multiples, derivatives. Squares and products, such as energy and power, need the real part first.`
      },
      {
        type: 'check', id: 'first-peak',
        title: 'Read a physical signal',
        body: S`A mass moves as $x(t) = \operatorname{Re}\left(X e^{i\omega t}\right)$, with $X = 2e^{-i\pi/3}$ cm and $\omega = \pi\ \mathrm{s^{-1}}$.`,
        question: S`At what time $t$ does $x$ first reach its largest value?`,
        figure: { widget: 'trig.unit-circle', params: { theta: 300, showSigns: false }, controls: [], readout: false, caption: S`At $t = 0$ the phase is $-60^\circ$, the same direction as $300^\circ$.` },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0$ s`, feedback: S`At $t = 0$ the arrow points at $-60^\circ$, and $x = 1$ cm. It still has to turn up to the real axis.` },
            { text: S`$1/3$ s`, correct: true, feedback: S`The arrow turns through $60^\circ$ at $180^\circ$ per second.` },
            { text: S`$2/3$ s`, feedback: S`That turns the arrow by $120^\circ$. It needs only $60^\circ$ to reach the positive real axis.` },
            { text: S`$5/3$ s`, feedback: S`That is $300^\circ$, the clockwise way round. With $\omega > 0$ the factor $e^{i\omega t}$ turns counterclockwise.` }
          ]
        },
        hint: 'The largest real part comes when the turning arrow points along the positive real axis.',
        reveal: S`The total phase $\pi t - \pi/3$ is zero at $t = \tfrac13$ s. There $x = 2$ cm, the amplitude $|X|$.`
      },
      {
        type: 'limits', id: 'checks',
        title: 'Test the exponent',
        body: 'An exponent has no units. Check every phase before you trust it.',
        question: S`Here $t$ is in seconds, $x$ in meters, $\omega$ in $\mathrm{s^{-1}}$, and $k$ in $\mathrm{m^{-1}}$. Which expressions are allowed?`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$e^{i(kx - \omega t)}$`, correct: true, feedback: S`Both terms are pure numbers.` },
            { text: S`$e^{-i\omega t}$`, correct: true, feedback: S`A negative rate turns clockwise. It is a valid phase.` },
            { text: S`$e^{i(x - \omega t)}$`, feedback: S`$x$ carries meters and $\omega t$ carries none.` },
            { text: S`$e^{ik t}$`, feedback: S`$kt$ has units of seconds per meter.` }
          ]
        },
        reveal: S`Only a pure number can be a phase. Each allowed product pairs a rate with its own variable.`,
        tests: [
          { name: 'Zero rate', result: S`$\omega = 0$ freezes the arrow at $z(0)$.` },
          { name: 'Size', result: S`$|e^{i\theta}| = 1$ for real $\theta$. A complex $\theta$ would add growth or decay.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read a complex product as scaling and turning, and find an angle from a sketch.',
          S`Get $e^{i\omega t}$ from the law of steady circular motion, and differentiate it by multiplying.`,
          'Take real parts after linear steps, and before squares or products.'
        ]
      }
    ]
  });

  register('eigenmodes', {
    objective: S`Split coupled oscillations into independent modes, including the case of unequal masses.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'pure',
        title: 'Find a motion that keeps shape',
        body: S`Two equal carts sit between walls, joined by a middle spring. Drag the carts to choose where they start, then let go.`,
        figure: { widget: 'field.coupled-modes', params: { a: 0.8, b: 0.2 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'together' }, prompt: 'Choose a start in which the carts stay in step, with no motion against each other.' },
        reveal: S`Equal displacements never stretch the middle spring. Both carts follow one cosine, and the shape of the motion stays the same for all time. Such a motion is a normal mode.`
      },
      {
        type: 'predict', id: 'opposite',
        title: 'Pull them apart',
        body: S`The lower chart shows the in-step swing over time. Soon the second cart starts on the opposite side, and the carts swing against each other.`,
        question: 'How fast will they swing against each other, compared with now?',
        figure: { widget: 'field.coupled-modes', params: { a: 0.6, b: 0.6, kappa: 0.8 }, controls: [], readout: false },
        then: { set: { b: -0.6 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Faster', correct: true, feedback: S`The middle spring now pulls too, so each cart feels a stronger restoring force.` },
            { text: 'Slower', feedback: S`The middle spring adds to the wall springs here. More restoring force means a quicker swing.` },
            { text: 'The same', feedback: S`That holds only when the middle spring is never stretched. Here it stretches twice as far as each cart moves.` }
          ]
        },
        reveal: S`The waves in the chart moved closer together. Each mode has its own frequency. The middle spring raises the frequency of the opposed mode and leaves the in-step mode alone.`
      },
      {
        type: 'derive', id: 'modes',
        title: 'Turn the springs into a matrix',
        body: S`Use units with mass $1$ and wall springs of stiffness $1$. The middle spring has stiffness $\kappa$.`,
        steps: [
          { tex: S`\ddot{\mathbf x} + K\mathbf x = 0, \quad K = \begin{pmatrix}1+\kappa & -\kappa\\ -\kappa & 1+\kappa\end{pmatrix}`, why: S`Cart 1 feels $-x_1$ from its wall and $-\kappa(x_1 - x_2)$ from the middle.` },
          { ask: 'What form does a motion with one shared time factor take?', tex: S`\mathbf x(t) = \mathbf v \cos\omega t`, why: S`Both carts move in a fixed ratio, set by the constant vector $\mathbf v$.` },
          { tex: S`K\mathbf v = \omega^2 \mathbf v`, why: S`Substitute and cancel $\cos\omega t$. Modes are eigenvectors, and $\omega^2$ is the eigenvalue.` },
          { tex: S`\mathbf v = (1,1):\ \omega^2 = 1, \qquad \mathbf v = (1,-1):\ \omega^2 = 1 + 2\kappa`, why: S`Multiply $K$ into each vector. Swapping the carts leaves the system unchanged, so modes can be chosen even or odd under the swap.` }
        ]
      },
      {
        type: 'check', id: 'kappa-four',
        title: 'Stiffen the middle',
        question: S`With $\kappa = 4$, what is the angular frequency of the opposed mode, in these units?`,
        answer: {
          kind: 'number', accept: [3], tolerance: 0, verify: () => Math.sqrt(1 + 2 * 4),
          feedback: {
            9: S`$9$ is $\omega^2$. The frequency is its square root.`,
            2.236: S`The middle spring stretches by twice the cart displacement, so it enters as $2\kappa$, not $\kappa$.`,
            1: S`That is the in-step mode, which never stretches the middle spring.`
          }
        },
        reveal: S`$\omega^2 = 1 + 2 \cdot 4 = 9$, so $\omega = 3$.`
      },
      {
        type: 'discover', id: 'exchange',
        title: 'Hand over the motion',
        body: S`Only the first cart is displaced. Let it go and watch the motion travel to the second cart.`,
        figure: { widget: 'field.coupled-modes', params: { a: 0.8, b: 0, kappa: 0.2 }, controls: ['t', 'rewind', { type: 'slider', key: 't', label: 'Time' }], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'swap' }, prompt: 'Run until the second cart has all the motion.' },
        reveal: S`The start is half in-step and half opposed. The two modes drift out of step. When they differ by half a cycle, their sum sits entirely on the second cart. Neither mode exchanged any energy with the other.`
      },
      {
        type: 'check', id: 'swap-time',
        title: 'Time the handover',
        body: S`The handover happens when the two modes are half a cycle apart: $(\omega_2 - \omega_1)\,t = \pi$.`,
        question: S`With $\kappa = 0.5$, about when does it first happen, in these time units?`,
        answer: { kind: 'estimate', min: 0, max: 20, step: 0.1, value: 7.6, tolerance: 0.5, verify: () => Math.PI / (Math.sqrt(2) - 1) },
        hint: S`Here $\omega_2 = \sqrt{2}$ and $\omega_1 = 1$.`,
        reveal: S`$t = \pi/(\sqrt2 - 1) \approx 7.6$. A weaker spring brings the frequencies closer, so the handover takes longer.`
      },
      {
        type: 'define', id: 'generalized',
        title: 'Normal modes in general',
        term: 'Normal mode',
        symbol: S`$K\mathbf v = \omega^2 M\mathbf v$`,
        statement: S`For $M\ddot{\mathbf x} + K\mathbf x = 0$, a normal mode is $\mathbf v\cos(\omega t + \phi)$, where $\mathbf v \ne 0$ solves $K\mathbf v = \omega^2 M\mathbf v$. Frequencies come from $\det(K - \omega^2 M) = 0$.`,
        hypotheses: [S`$M$ and $K$ are constant, real, symmetric matrices.`, S`$M$ is positive definite: every motion has positive kinetic energy.`, S`$K$ is positive definite: every displacement stores energy, so $\omega^2 > 0$.`]
      },
      {
        type: 'counterexample', id: 'masses',
        title: 'Make one cart heavier',
        claim: 'Normal modes are always perpendicular to each other.',
        body: S`Take $M = \begin{pmatrix}1&0\\0&2\end{pmatrix}$ and $K = \begin{pmatrix}1&-1\\-1&3\end{pmatrix}$. The mode shapes are $\mathbf u = (2,1)$ with $\omega^2 = \tfrac12$, and $\mathbf w = (1,-1)$ with $\omega^2 = 2$.`,
        question: 'Which product of the two shapes is zero?',
        figure: { widget: 'linear.eigen-2d', params: { a: 1, b: -1, c: -0.5, d: 1.5, theta: 90, showLines: true, showPlot: false }, controls: [], readout: false, caption: S`Here $A = M^{-1}K$. The dashed lines are the mode shapes.` },
        answer: {
          kind: 'choice',
          options: [
            { text: S`Mass-weighted, $\mathbf u^T M\mathbf w$`, correct: true, feedback: S`Each term carries the mass of its cart: $1 \cdot 2 \cdot 1 + 2 \cdot 1 \cdot (-1) = 0$.` },
            { text: S`Plain, $\mathbf u^T\mathbf w$`, feedback: S`That is $2 \cdot 1 + 1 \cdot (-1) = 1$. The two dashed lines in the figure do not meet at a right angle.` },
            { text: 'Both', feedback: S`The plain product is $2 - 1 = 1$. The two products agree up to a factor only when the masses are equal.` }
          ]
        },
        reveal: S`The plain product is $1$, so the shapes are not perpendicular. The mass-weighted product $\mathbf u^T M \mathbf w$ is zero.`,
        drops: S`Only equal masses guarantee perpendicular modes. In general, modes with different frequencies are orthogonal with mass as the weight.`
      },
      {
        type: 'check', id: 'recipe',
        title: 'Solve any such system',
        question: 'Put the method in order.',
        answer: {
          kind: 'order',
          items: [
            S`Write the energies and read off $M$ and $K$.`,
            S`Solve $\det(K - \omega^2 M) = 0$ for the frequencies.`,
            S`For each frequency, solve $(K - \omega^2 M)\mathbf v = 0$ for the shape.`,
            S`Split the initial positions and velocities into these shapes.`,
            'Let each mode oscillate at its own frequency, then add.'
          ],
          feedback: {
            0: 'Start from the physical system. The matrices come first.',
            1: 'A shape equation has a nonzero solution only at the right frequencies. Find those first.',
            2: 'You know the frequencies. Now find which shape goes with each.',
            3: 'Initial data can be split only after you have the shapes.'
          }
        },
        reveal: S`The coupled problem becomes a list of single oscillators, one per mode.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Remove the middle spring',
        body: S`Set $\kappa = 0$ in the two equal carts. Both frequencies equal $1$.`,
        question: 'Which starting shapes are now normal modes?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Every shape', correct: true, feedback: S`With one shared frequency, any combination of the two carts keeps its shape.` },
            { text: S`Only $(1,1)$ and $(1,-1)$`, feedback: S`Those still work, but so does $(1,0)$. Each cart now swings alone at frequency $1$.` },
            { text: 'No shape', feedback: S`Two uncoupled oscillators still oscillate. Look at one cart alone.` }
          ]
        },
        reveal: S`At $\kappa = 0$ the matrix $K$ is the identity. Equal frequencies leave a whole plane of mode shapes, and you choose a convenient basis.`,
        tests: [
          { name: 'Dimensions', result: S`$K$ entries over $M$ entries have units $\mathrm{s^{-2}}$, as $\omega^2$ must.` },
          { name: 'Stiff middle', result: S`As $\kappa$ grows, the opposed mode becomes very fast, and a given energy allows it only a tiny swing. The carts move almost as one.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Read a normal mode as an eigenvector with eigenvalue $\omega^2$.`,
          'Explain energy handover as two modes drifting out of step.',
          S`Set up $K\mathbf v = \omega^2 M\mathbf v$ and use the mass-weighted product.`
        ]
      }
    ]
  });

  register('vector-integral-theorems', {
    objective: S`Turn a statement about what crosses a boundary into a local law, and know when the theorems apply.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'through',
        title: 'Flow that only passes through',
        body: S`Dots mark sources and drains of a steady flow. Move and resize the box. The readout compares what leaves the box with what is made inside.`,
        figure: { widget: 'multi.flux-box', params: {}, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'empty' }, prompt: 'Find a box with flow through its sides but zero net outflow and no source inside.' },
        reveal: S`Flow enters on some sides and leaves on others. The net count is zero because nothing is created inside. Net outflow measures sources, not speed.`
      },
      {
        type: 'predict', id: 'grow',
        title: 'Stretch the box',
        body: S`This box holds one source of strength $2$. Soon it grows, and no other source enters.`,
        question: 'What happens to the net outflow?',
        figure: { widget: 'multi.flux-box', params: { cx: -1.1, cy: 0.1, w: 0.9, h: 0.9 }, controls: [], readout: true },
        then: { set: { w: 1.4, h: 1.4 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays the same', correct: true, feedback: S`Everything the source makes must still cross the boundary.` },
            { text: 'It grows', feedback: S`The sides are longer, but they sit farther from the source, where the flow is weaker.` },
            { text: 'It shrinks', feedback: S`The flow is weaker out there, and it crosses a longer boundary. The two effects cancel exactly.` }
          ]
        },
        reveal: S`The total depends only on the sources inside. That is the whole content of the divergence theorem, drawn in the plane.`
      },
      {
        type: 'derive', id: 'tiny-box',
        title: 'Shrink the box to a point',
        body: S`Take a tiny box with sides $dx, dy, dz$ in a smooth field $\mathbf F$.`,
        steps: [
          { tex: S`\Phi_x \approx \big(F_x(x+dx) - F_x(x)\big)\,dy\,dz`, why: S`Outward means $+x$ on one face and $-x$ on the other.` },
          { ask: 'What does the difference become for small $dx$?', tex: S`\Phi_x \approx \frac{\partial F_x}{\partial x}\,dx\,dy\,dz`, why: S`This is the linear approximation, valid for a differentiable field.` },
          { tex: S`\Phi \approx \left(\partial_x F_x + \partial_y F_y + \partial_z F_z\right) dV`, why: S`The other two pairs of faces work the same way.` },
          { tex: S`\oint_{\partial V}\mathbf F\cdot\mathbf n\,dS = \int_V \nabla\cdot\mathbf F\,dV`, why: S`Stack boxes. Each shared face is counted once outward and once inward, so only the outer boundary survives.` }
        ]
      },
      {
        type: 'check', id: 'continuity',
        title: 'Write the conservation law',
        body: S`Heat, charge, or mass has density $\rho$. Its current $\mathbf J$ points along the flow, with size equal to the amount that crosses a unit area per second. Sources make $s$ per volume and second. In any fixed volume, what accumulates equals what is made minus what flows out.`,
        question: 'Build the local law.',
        answer: {
          kind: 'slots',
          template: S`{0} $+$ {1} $=$ {2}`,
          tiles: [S`$\partial\rho/\partial t$`, S`$\nabla\cdot\mathbf J$`, S`$s$`, S`$\nabla\times\mathbf J$`],
          solution: [S`$\partial\rho/\partial t$`, S`$\nabla\cdot\mathbf J$`, S`$s$`],
          also: [[S`$\nabla\cdot\mathbf J$`, S`$\partial\rho/\partial t$`, S`$s$`]],
          feedback: {
            '1:$\\nabla\\times\\mathbf J$': S`Outflow through a closed boundary is measured by divergence. Curl measures circulation.`,
            '2:$\\partial\\rho/\\partial t$': S`The source rate is what is made. Put it alone on the right.`,
            '2:$\\nabla\\cdot\\mathbf J$': S`Outflow is subtracted from what is made. Moved to the left side, it gets a plus sign.`
          }
        },
        reveal: S`$\frac{d}{dt}\int\rho\,dV = -\oint\mathbf J\cdot\mathbf n\,dS + \int s\,dV$. Apply the theorem to the surface term. The result holds for every volume, so the integrands agree wherever they are continuous. For electric charge, $s = 0$.`
      },
      {
        type: 'discover', id: 'circling',
        title: 'Circles without spin',
        body: S`A paddle wheel tests local rotation. Switch the field and watch it.`,
        figure: { widget: 'lab.vector-field', params: { flow: 'swirl', probe: 'wheel' }, controls: ['flow'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'circling' }, prompt: 'Find a field that circles while the upright wheel stays still.' },
        reveal: S`In the field named Vortex, the flow is faster near the center. The water circles, yet a wheel held anywhere off the center does not spin. Curl measures spin at a point. The shape of the paths does not settle it.`
      },
      {
        type: 'define', id: 'theorems',
        title: 'The two theorems',
        term: 'Divergence and Stokes theorems',
        symbol: S`$\oint_{\partial S}\mathbf F\cdot d\mathbf r = \int_S(\nabla\times\mathbf F)\cdot\mathbf n\,dS$`,
        statement: S`Divergence theorem: the flux of $\mathbf F$ out of a closed surface is the volume integral of its divergence. Stokes, above: the circulation around a rim $\partial S$ is the flux of the curl through any surface $S$ that spans it.`,
        hypotheses: [S`$\mathbf F$ has continuous first derivatives on the whole bounded volume, or on and near the whole surface.`, S`The surface and its rim are piecewise smooth.`, S`For a closed surface, $\mathbf n$ points outward.`, S`For a rim, curl the right hand along the travel. The thumb gives $\mathbf n$.`]
      },
      {
        type: 'counterexample', id: 'wire',
        title: 'A wire through the middle',
        claim: 'Zero curl everywhere the field exists means zero circulation around every loop.',
        body: S`Around a long straight wire carrying current $I$, the magnetic field $\mathbf B$ circles the wire. Its size is $\mu_0 I/2\pi r$, with $\mu_0$ a constant of nature. Its curl is zero for $r > 0$.`,
        question: 'What is the circulation around a circle of radius $r$ about the wire?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\mu_0 I$, the same for every $r$`, correct: true, feedback: S`Field size times circumference: $\frac{\mu_0 I}{2\pi r}\cdot 2\pi r$.` },
            { text: S`$0$, because the curl vanishes`, feedback: S`The field points along the whole circle with the same sense. Nothing cancels.` },
            { text: S`It falls like $1/r$`, feedback: S`The field falls like $1/r$, but the circle grows like $r$.` }
          ]
        },
        reveal: S`The wire pierces every surface that spans the circle, and the field is not defined there.`,
        drops: S`Stokes needs a smooth field on the whole surface. The current is concentrated at the hole, and the circulation reports it.`
      },
      {
        type: 'limits', id: 'checks',
        title: 'Read the sign',
        body: 'Outward counts as positive.',
        figure: { widget: 'multi.flux-box', params: { cx: -0.2, cy: 0.2, w: 0.7, h: 0.6 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'drain' }, prompt: 'Place the box so that more flow enters than leaves.' },
        reveal: S`The box holds the drain, so the total is negative. A negative flux means net inflow. Had the normal pointed inward, the same flow would have counted as positive.`,
        tests: [
          { name: 'Dimensions', result: 'Flux is field times area. Circulation is field times length. Each derivative divides by a length.' },
          { name: 'Orientation', result: 'Reverse the normal and the rim direction together, and both sides of Stokes change sign.' }
        ]
      },
      {
        type: 'check', id: 'cylinder',
        title: 'Heat from a long rod',
        body: S`A long rod of radius $R = 0.5$ m produces heat uniformly at $s = 8\ \mathrm{W/m^3}$. The state is steady.`,
        question: S`What is the outward heat current $J$, in $\mathrm{W/m^2}$, at $1$ m from the axis? Ignore the ends.`,
        answer: {
          kind: 'number', accept: [1], tolerance: 0.001, unit: 'W/m²', verify: () => (8 * Math.PI * 0.25) / (2 * Math.PI * 1),
          feedback: {
            4: S`That treats everything out to $1$ m as producing heat. Only the rod does.`,
            2: S`That is the current at the rod surface. At $1$ m the same power crosses twice the circumference.`,
            6.28: S`That is the power in watts from each meter of rod. Divide it by the area it crosses at $1$ m.`
          }
        },
        hint: 'Use a coaxial cylinder of length $L$. Equate the power made inside with the flux out of the side.',
        reveal: S`$J\,(2\pi r L) = s\,\pi R^2 L$ gives $J = sR^2/2r = 1\ \mathrm{W/m^2}$. Cylindrical symmetry made $J$ constant on the surface.`
      },
      {
        type: 'check', id: 'apply',
        title: 'Before you use a theorem',
        question: 'Put the checks in order.',
        answer: {
          kind: 'order',
          items: [
            'Sketch the region and its boundary.',
            'Check that the field is smooth everywhere inside.',
            'Choose the normal or the direction of travel.',
            'Integrate on whichever side is easier.',
            'Compare units and signs with a simple estimate.'
          ],
          feedback: {
            0: 'You cannot judge smoothness inside a region before you know the region.',
            1: 'A singular point changes the whole plan. Look for it before fixing signs.',
            2: 'The sign of the answer depends on orientation, so fix it before you integrate.',
            3: 'Compute first. The final comparison needs a number to check.'
          }
        },
        reveal: 'The order matters most at step two. A hidden singular point gives a confident, wrong answer.'
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Derive divergence as net outflow per volume.',
          'Turn a balance over any volume into a continuity equation.',
          'Find the singular point that breaks a theorem, and use symmetry when the field is smooth.'
        ]
      }
    ]
  });

  register('tensor-basics', {
    objective: S`Treat a tensor as one physical rule whose table of numbers depends on the axes.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'diagonal',
        title: 'Turn until it is simple',
        body: S`A crystal conducts better in some directions. An electric push along the first axis $e_1$ drives the current $Te_1$, often at an angle to the push. The table $T$ lists the strengths. Turn the measuring axes and watch it.`,
        figure: { widget: 'field.tensor-rotate', params: { a: 6, b: 2, c: 3, angle: 0 }, controls: ['angle'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'principal' }, prompt: 'Turn the axes until the off-diagonal entry vanishes.' },
        reveal: S`In these axes each component of the push drives only its own component of the response. They are the principal axes. The crystal stayed put. Only your description of it changed.`
      },
      {
        type: 'predict', id: 'ninety',
        title: 'Turn by a right angle',
        body: S`Soon the original axes turn by $90^\circ$.`,
        question: S`What happens to the two diagonal entries, $6$ and $3$?`,
        figure: { widget: 'field.tensor-rotate', params: { a: 6, b: 2, c: 3, angle: 0 }, controls: [], readout: true },
        then: { set: { angle: 90 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'They swap places', correct: true, feedback: S`The new first axis is the old second axis.` },
            { text: 'They change sign', feedback: S`A diagonal entry uses the same axis twice, so a reversed axis cannot flip it.` },
            { text: 'They stay where they are', feedback: S`The first axis now points where the second one did, so it reads the other value.` }
          ]
        },
        reveal: S`The diagonal entries swap. The off-diagonal entry changes sign, since one new axis points opposite to an old one.`
      },
      {
        type: 'check', id: 'trace',
        title: 'What survives a turn',
        body: S`The trace, the sum of the diagonal entries, never changed above.`,
        question: S`A table has diagonal entries $5$ and $1$. After turning the axes, one diagonal entry reads $4$. What does the other read?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0, verify: () => 5 + 1 - 4,
          feedback: {
            0: S`The diagonal entries do not each move on their own. Their sum stays $6$.`,
            1: S`Turning can change both entries. Use the sum.`
          }
        },
        reveal: S`$4 + 2 = 6$. The trace and determinant belong to the physical rule, so every observer agrees on them.`
      },
      {
        type: 'derive', id: 'law',
        title: 'Why the table transforms',
        body: S`An electric field $\mathbf E$, the push, drives a current $\mathbf J = \sigma\mathbf E$. The conductivity $\sigma$ is the table called $T$ in the figures. The arrows are physical. Their components depend on the axes.`,
        steps: [
          { tex: S`\mathbf E' = R\mathbf E, \quad \mathbf J' = R\mathbf J`, why: S`A turn of orthonormal axes changes both component lists by one orthogonal matrix $R$, with $R^{-1} = R^T$.` },
          { ask: S`Which table must connect $\mathbf J'$ to $\mathbf E'$?`, tex: S`\mathbf J' = R\,\sigma\,\mathbf E = (R\sigma R^T)\,\mathbf E'`, why: S`Insert $\mathbf E = R^T\mathbf E'$.` },
          { tex: S`\sigma' = R\sigma R^T`, why: S`The relation holds for every $\mathbf E'$, so the tables must agree.` },
          { tex: S`\sigma'_{ij} = R_{ik}R_{jl}\,\sigma_{kl}`, why: S`One copy of $R$ for each index. That is what "rank two" means. Repeated indices are summed.` }
        ]
      },
      {
        type: 'discover', id: 'weakest',
        title: 'Find the weakest direction',
        body: S`The first diagonal entry tells how strongly a push along the first axis drives current along that axis. Look for its smallest value.`,
        figure: { widget: 'field.tensor-rotate', params: { a: 6, b: 2, c: 3, angle: 20 }, controls: ['angle'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'smallest' }, prompt: S`Make $T_{11}$ as small as it can be.` },
        reveal: S`The minimum is $2$, the smaller eigenvalue, and it happens on a principal axis. The largest value, $7$, lies at a right angle to it. Every symmetric table has such a pair of perpendicular axes.`
      },
      {
        type: 'define', id: 'tensor',
        title: 'Second-rank tensor',
        term: 'Cartesian tensor of rank two',
        symbol: S`$T'_{ij} = R_{ik}R_{jl}T_{kl}$`,
        statement: S`A rule that takes two vectors to a number, linear in each, or takes one vector linearly to another. In each set of axes its components obey this law.`,
        hypotheses: [S`Axes are orthonormal and $R$ is a rotation or reflection.`, S`The components come from one physical rule in every frame.`, S`For skewed or curved coordinates, upper and lower indices transform differently.`]
      },
      {
        type: 'counterexample', id: 'squares',
        title: 'Two numbers that are not a vector',
        claim: 'Any list of two numbers, computed in each frame, is a vector.',
        body: S`Define $u_i = (v_i)^2$ in every frame. Take $v = (1,0)$, so $u = (1,0)$. Now turn the axes by $45^\circ$.`,
        question: S`In the new frame, $v' = (0.707, -0.707)$. What is the first component of $u'$?`,
        answer: {
          kind: 'number', accept: [0.5], tolerance: 0.01, verify: () => Math.cos(Math.PI / 4) ** 2,
          feedback: {
            0.707: S`That is $v'_1$. The definition squares it.`,
            1: S`Recompute from the new components, as the definition says.`
          }
        },
        reveal: S`The definition gives $u' = (0.5, 0.5)$. The vector law applied to $(1,0)$ gives $(0.707, -0.707)$. They disagree.`,
        drops: S`Components are a tensor only when every frame's numbers are connected by the transformation law.`
      },
      {
        type: 'check', id: 'crooked',
        title: 'Predict a crooked current',
        body: S`A material has $\sigma = \begin{pmatrix}3&1\\1&3\end{pmatrix}$ S/m. A field of $2$ V/m points along the first axis.`,
        question: 'By what angle, in degrees, does the current miss the field?',
        figure: { widget: 'field.tensor-rotate', params: { a: 3, b: 1, c: 3, angle: 0 }, controls: [], readout: false, locked: true, caption: S`The field points along $e_1$, and $T$ is $\sigma$. The current follows $Te_1$.` },
        answer: { kind: 'estimate', min: 0, max: 90, step: 1, value: 18, tolerance: 3, unit: '°', verify: () => Math.atan2(2, 6) * 180 / Math.PI },
        hint: S`Find both components of $\sigma\mathbf E$.`,
        reveal: S`$\mathbf J = (6, 2)\ \mathrm{A/m^2}$, at $\arctan(1/3) \approx 18^\circ$. Current follows the field only when the field lies on a principal axis, or the material is isotropic.`
      },
      {
        type: 'check', id: 'dual',
        title: 'Stretch one axis',
        body: S`Double a basis vector: $e_1' = 2e_1$. A vector component $v^1$ counts copies of $e_1$. A covector component $\alpha_1$ is its value on $e_1$.`,
        question: 'Fill in the factors.',
        answer: {
          kind: 'slots',
          template: S`<p>$v'^1 =$ {0} $v^1$ and $\alpha'_1 =$ {1} $\alpha_1$</p><p>$\alpha'_1 v'^1 =$ {2} $\alpha_1 v^1$</p>`,
          tiles: [S`$\tfrac12$`, S`$2$`, S`$1$`, S`$4$`],
          solution: [S`$\tfrac12$`, S`$2$`, S`$1$`],
          feedback: {
            '0:$2$': S`A longer basis vector means fewer copies of it make the same arrow.`,
            '1:$\\tfrac12$': S`The covector is evaluated on a vector twice as long, so the value doubles.`,
            '2:$4$': S`Multiply the two factors you found. One halves and the other doubles.`
          }
        },
        reveal: S`The factors cancel. A contraction of one upper and one lower index is the same in every basis.`
      },
      {
        type: 'limits', id: 'invariant',
        title: 'Tables every observer shares',
        question: S`Which tables look the same after every rotation of the plane?`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\begin{pmatrix}1&0\\0&1\end{pmatrix}$`, correct: true, feedback: S`$RIR^T = RR^T = I$.` },
            { text: S`$\begin{pmatrix}0&1\\-1&0\end{pmatrix}$`, correct: true, feedback: S`It is a quarter turn, and plane rotations commute with it.` },
            { text: S`$\begin{pmatrix}1&0\\0&2\end{pmatrix}$`, feedback: S`A turn by $90^\circ$ swaps the two entries.` },
            { text: S`$\begin{pmatrix}1&1\\1&1\end{pmatrix}$`, feedback: S`It has one special direction, $(1,1)$. A rotation moves it.` }
          ]
        },
        reveal: S`A table is invariant when $RTR^T = T$ for every turn. A material with no preferred direction, mirrors included, has $\sigma = \sigma_0 I$. The quarter-turn table passes rotations but changes sign in a mirror. A magnetic field adds such a part to $\sigma$, and no turn of the axes makes that table diagonal.`,
        tests: [
          { name: 'Dimensions', result: 'Every entry carries the units of the response divided by the push.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Derive $\sigma' = R\sigma R^T$ from the demand that one law holds in every frame.`,
          'Use trace, determinant, and principal axes to check a table.',
          'Tell a tensor from a list of numbers by testing how it transforms.'
        ]
      }
    ]
  });

  register('differential-equations', {
    objective: S`Solve damped oscillations from an exponential trial, and judge when data select exactly one solution.`,
    minutes: 10,
    cards: [
      {
        type: 'predict', id: 'more-friction',
        title: 'Add more friction',
        body: S`A mass on a spring is pulled aside and released. Friction grows with its speed. Soon the damping becomes $2.5$ times stronger.`,
        question: 'Will the position settle at zero sooner?',
        figure: { widget: 'field.oscillator-response', params: { mode: 'free', g: 0.8 }, controls: [], readout: false },
        then: { set: { g: 2 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, it takes longer', correct: true, feedback: S`The spring struggles against the drag, and the last part of the return is slow.` },
            { text: 'Yes, it settles sooner', feedback: S`Friction also slows the trip back to zero. The point in the lower chart moved down to a slower decay rate.` },
            { text: 'It makes no difference', feedback: S`The point in the lower chart moved. The decay rate depends on the damping.` }
          ]
        },
        reveal: S`Too little friction lets it swing many times. Too much makes it creep. A best value lies between.`
      },
      {
        type: 'discover', id: 'critical',
        title: 'Tune the door closer',
        body: S`Change the damping and watch how quickly the mass settles. A door closer is tuned the same way.`,
        figure: { widget: 'field.oscillator-response', params: { mode: 'free', g: 0.3 }, controls: ['g'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'critical' }, prompt: 'Choose the damping that brings the mass back fastest without swinging.' },
        reveal: S`The border is where the swinging just stops. Below it the mass overshoots. Above it one slow exponential lingers.`
      },
      {
        type: 'derive', id: 'trial',
        title: 'Try an exponential',
        body: S`Newton's law for a unit mass gives $\ddot x + 2\gamma\dot x + \omega_0^2 x = 0$.`,
        steps: [
          { tex: S`x = e^{\lambda t}`, why: S`A linear equation with constant coefficients maps an exponential to a multiple of itself.` },
          { ask: S`What equation must $\lambda$ satisfy?`, tex: S`\lambda^2 + 2\gamma\lambda + \omega_0^2 = 0`, why: S`Substitute and cancel $e^{\lambda t}$, which is never zero.` },
          { tex: S`\lambda = -\gamma \pm \sqrt{\gamma^2 - \omega_0^2}`, why: S`A negative root argument gives a complex pair: decay at rate $\gamma$ times a turning phase.` },
          { tex: S`\gamma = \omega_0:\quad x = (A + Bt)e^{-\gamma t}`, why: S`The two roots merge, so one exponential is missing. $te^{-\gamma t}$ supplies the second solution, as substitution confirms.` }
        ]
      },
      {
        type: 'check', id: 'slow-rate',
        title: 'Which part lasts?',
        question: S`For $\gamma = 5$ and $\omega_0 = 3$ in $\mathrm{s^{-1}}$, what is the decay rate of the slower exponential, in $\mathrm{s^{-1}}$?`,
        answer: {
          kind: 'number', accept: [1], tolerance: 0, unit: 's⁻¹', verify: () => 5 - Math.sqrt(25 - 9),
          feedback: {
            9: S`That is the faster rate. The slower one survives to late times.`,
            '-1': S`That is $\lambda$, the factor in $e^{\lambda t}$. A decay rate is its size, without the minus sign.`,
            4: S`$4$ is the square root. The roots are $-5 \pm 4$.`,
            5: S`$\gamma$ alone is the decay rate only up to critical damping. Here $\gamma > \omega_0$.`
          }
        },
        reveal: S`$\lambda = -5 \pm 4$ gives $-1$ and $-9$. After a few seconds only $e^{-t}$ remains visible.`
      },
      {
        type: 'check', id: 'initial',
        title: 'Fix both constants',
        body: S`At critical damping, release the mass from rest at $x(0) = x_0$.`,
        question: S`Complete $x(t) = (A + Bt)e^{-\gamma t}$.`,
        figure: { widget: 'field.oscillator-response', params: { mode: 'free', g: 1 }, controls: [], readout: false, locked: true, caption: 'Critical damping. Released from rest, the curve of position starts out level.' },
        answer: {
          kind: 'slots',
          template: S`$A =$ {0} and $B =$ {1}`,
          tiles: [S`$x_0$`, S`$\gamma x_0$`, S`$0$`, S`$-\gamma x_0$`],
          solution: [S`$x_0$`, S`$\gamma x_0$`],
          feedback: {
            '1:$0$': S`With $B = 0$ the velocity at $t=0$ is $-\gamma x_0$. The curve in the figure starts out level.`,
            '1:$x_0$': S`Check the units. $B$ multiplies a time, so it must be a velocity.`,
            '1:$-\\gamma x_0$': S`Differentiate: $\dot x(0) = B - \gamma A$.`,
            '0:$0$': S`$x(0) = A$, and the mass starts at $x_0$.`
          }
        },
        reveal: S`$x(0) = A = x_0$ and $\dot x(0) = B - \gamma A = 0$. A second-order equation needs two pieces of data.`
      },
      {
        type: 'define', id: 'unique',
        title: 'Existence and uniqueness',
        term: 'Linear initial value problem',
        symbol: S`$\ddot x + p(t)\dot x + q(t)x = f(t)$`,
        statement: S`Given $x(t_0)$ and $\dot x(t_0)$, there is exactly one solution on the whole interval around $t_0$.`,
        hypotheses: [S`The equation is linear in $x$ and its derivatives.`, S`$p$, $q$, and $f$ are continuous on the interval.`, S`Both data are given at the same time $t_0$.`]
      },
      {
        type: 'counterexample', id: 'two-ends',
        title: 'Give the data at two times',
        claim: 'Two conditions always select exactly one solution.',
        body: S`Take $\ddot x + x = 0$ and demand $x(0) = 0$ and $x(\pi) = 1$.`,
        question: 'How many solutions are there?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'None', correct: true, feedback: S`$x(0) = 0$ leaves $x = B\sin t$, and every such function vanishes at $t=\pi$.` },
            { text: 'Exactly one', feedback: S`Try it: $x = B\sin t$. What is $x(\pi)$?` },
            { text: 'Infinitely many', feedback: S`That happens for $x(\pi) = 0$. Here the value $1$ cannot be reached.` }
          ]
        },
        reveal: S`The general solution with $x(0) = 0$ is $B\sin t$, which is zero at $t = \pi$ for every $B$.`,
        drops: S`The theorem needs both conditions at one time. Data at two times form a boundary value problem, with its own rules.`
      },
      {
        type: 'discover', id: 'portrait',
        title: 'See the motion in two numbers',
        body: S`Set $v = \dot x$. The state $(x, v)$ then moves by a matrix, with $\dot v = -\omega_0^2x - 2\gamma v$. Drag the point in the chart of trace and determinant, then follow the flow.`,
        figure: { widget: 'field.phase-plane', params: { a: 0, b: 1, c: -1.5, d: -0.6 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'center' }, prompt: 'Make every path a closed loop.' },
        reveal: S`Closed loops need a positive determinant, here $\omega_0^2$, and zero trace. The trace is $-2\gamma$, so friction must vanish. Energy is then conserved, and the state returns. With light friction the paths spiral inward.`
      },
      {
        type: 'check', id: 'resonance',
        title: 'Push at the natural rhythm',
        body: S`A unit mass hangs on a spring of stiffness $k$. A slow push of size $F_0$ moves it by $F_0/k$. Now the push swings back and forth at $\omega = \omega_0 = 1$, with damping $\gamma = 0.1$.`,
        question: S`How many times $F_0/k$ does the steady swing reach on each side?`,
        answer: { kind: 'estimate', min: 0, max: 10, step: 0.5, value: 5, tolerance: 0.6, unit: '×', verify: () => 1 / Math.sqrt((1 - 1) ** 2 + (2 * 0.1 * 1) ** 2) },
        hint: S`At $\omega = \omega_0$ the spring and inertia terms cancel. Only friction balances the push.`,
        reveal: S`Friction alone resists: $2\gamma\omega X = F_0$, so $X/(F_0/k) = \omega_0/2\gamma = 5$. With no friction at all, no steady swing exists, and the motion grows in proportion to $t$.`
      },
      {
        type: 'check', id: 'rlc',
        title: 'The same law in a circuit',
        body: S`In a series circuit the charge $q$ obeys $L\ddot q + R\dot q + q/C = 0$. Here $R$ is the resistance, $L = 1$ H, and $C = 0.01$ F.`,
        question: S`Which resistance $R$, in ohms, gives critical damping?`,
        answer: {
          kind: 'number', accept: [20], tolerance: 0, unit: 'Ω', verify: () => 2 * Math.sqrt(1 / 0.01),
          feedback: {
            10: S`That is $\sqrt{L/C}$. Match $\gamma = R/2L$ with $\omega_0 = 1/\sqrt{LC}$.`,
            400: S`That is $R^2$.`
          }
        },
        reveal: S`$R/2L = 1/\sqrt{LC}$ gives $R = 2\sqrt{L/C} = 20$ Ω. Mechanics and circuits share one equation with different names.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Check the forced response',
        body: S`The steady amplitude is $X = \dfrac{F_0/m}{\sqrt{(\omega_0^2-\omega^2)^2 + (2\gamma\omega)^2}}$.`,
        figure: { widget: 'field.oscillator-response', params: { mode: 'driven', g: 0.15, w: 0.6 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'opposite' }, prompt: S`Drag the blue point to a push frequency $\omega$ with a delay of $165^\circ$ or more.` },
        reveal: S`For a fast push, inertia wins: $X \approx F_0/m\omega^2$, and the delay approaches $180^\circ$. For a slow push, $X$ tends to $F_0/k$, the static stretch, with no delay.`,
        tests: [
          { name: 'Dimensions', result: S`$\gamma$ and $\omega$ carry $\mathrm{s^{-1}}$, so the square root carries $\mathrm{s^{-2}}$ and $X$ is a length.` }
        ]
      },
      {
        type: 'check', id: 'fast-push',
        title: 'Pick what matters',
        body: S`You push an oscillator at a fixed frequency far above its natural one.`,
        question: S`Which change cuts its swing to about half?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`Twice the mass`, correct: true },
            { text: S`Twice the spring stiffness`, feedback: S`The spring sets the swing for a slow push. For a fast push it hardly matters.` },
            { text: S`Twice the damping`, feedback: S`Damping sets the height near resonance. Far above it, the swing is close to $F_0/m\omega^2$.` }
          ]
        },
        reveal: S`For a fast push $X \approx F_0/m\omega^2$. The mass has no time to follow, so only its inertia counts.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Turn a linear oscillator into a quadratic for its rates.',
          'Say when two conditions select one solution and when they cannot.',
          'Check a driven response at slow, fast, and resonant pushes.'
        ]
      }
    ]
  });

  register('fourier-analysis', {
    objective: S`Find Fourier coefficients by projection, and predict how a series behaves at jumps and corners.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'build',
        title: 'Build a square wave by hand',
        say: S`The pale wave jumps between negative one and one. Each of the six bars sets the strength of one sine, from sine x up to sine six x.`,
        sayWhy: S`The useful bars are the odd ones, and their strengths shrink as the frequency rises. Finding them by guessing takes effort, so you want a formula that gives each one directly.`,
        body: S`The pale wave jumps between $-1$ and $1$. Drag the six bars. Each bar sets the strength of one sine, from $\sin x$ to $\sin 6x$.`,
        figure: { widget: 'field.fourier', params: { shape: 'own', own: [1, 0, 0, 0, 0, 0] }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'by-hand' }, prompt: 'Push the error below 0.3.' },
        reveal: S`The useful bars are the odd ones, with strengths that shrink as the frequency rises. Guessing took effort. A formula should find each strength directly.`
      },
      {
        type: 'derive', id: 'project',
        title: 'Pick out one strength',
        say: S`Integration finds the strength of each sine wave in f directly. The steps show it for any two whole number frequencies. They assume that f is a sum of sines, and that you may integrate the series term by term.`,
        body: S`Suppose $f(x) = \sum_n b_n \sin nx$ on $[-\pi, \pi]$, and term-by-term integration is allowed.`,
        steps: [
          { say: S`The product of two different sines is half the difference of two cosines. Each of them completes whole periods, so the integral is zero.`, tex: S`\int_{-\pi}^{\pi}\sin nx\,\sin mx\,dx = 0 \quad (n \ne m)`, why: S`The product is half of $\cos(n-m)x - \cos(n+m)x$, and each completes whole periods.` },
          { say: S`The square of a sine averages one half over a length of two pi, and that gives pi.`, tex: S`\int_{-\pi}^{\pi}\sin^2 mx\,dx = \pi`, why: S`The average of $\sin^2$ is $\tfrac12$, over a length $2\pi$.` },
          { say: S`Every term with another frequency drops out, and the chosen sine leaves pi times its strength.`, ask: S`Multiply the series by $\sin mx$ and integrate. What survives?`, tex: S`\int_{-\pi}^{\pi} f(x)\sin mx\,dx = \pi b_m`, why: S`Every other term integrates to zero.` },
          { say: S`Divide by pi, and you have the strength. This is a projection, the same way you find one component of a vector along perpendicular directions.`, tex: S`b_m = \frac1\pi\int_{-\pi}^{\pi} f(x)\sin mx\,dx`, why: S`This is projection onto one direction, as with perpendicular vectors.` }
        ]
      },
      {
        type: 'check', id: 'arch',
        title: 'Project an arch',
        say: S`Try it on the arch x times the quantity pi minus x, from zero to pi, continued as an odd function. Its first coefficient is two over pi times the integral of the arch times sine x, from zero to pi, and that integral equals four.`,
        sayWhy: S`b one is eight over pi, about two point five five. The arch stands about two point four seven high in the middle, so this one sine already carries most of it.`,
        body: S`Let $f(x) = x(\pi - x)$ on $(0,\pi)$, extended as an odd function. Its first sine coefficient is $\frac{2}{\pi}\int_0^\pi f(x)\sin x\,dx$, and the integral equals $4$.`,
        question: S`What is $b_1$, to two decimals?`,
        answer: {
          kind: 'number', accept: [2.55], tolerance: 0.006, verify: () => 8 / Math.PI,
          feedback: {
            1.27: S`That divides by $\pi$ only. The odd function uses both halves of the interval.`,
            4: S`$4$ is the integral. Multiply by $2/\pi$.`
          }
        },
        reveal: S`$b_1 = 8/\pi \approx 2.55$, and $f(\pi/2) = \pi^2/4 \approx 2.47$. One sine already carries most of the arch.`
      },
      {
        type: 'predict', id: 'gibbs',
        title: 'Add many harmonics',
        say: S`Near each jump of the square wave, the partial sums shoot past the target. The sum is about to grow until it includes harmonics up to twenty nine.`,
        sayWhy: S`It stays about as tall, while getting narrower and sliding toward the jump. At each fixed point away from the jumps the error still shrinks to zero. The largest error over all points does not, so the convergence is not uniform.`,
        body: S`Partial sums of the square wave overshoot just after each jump. Soon the sum includes harmonics up to $29$.`,
        question: 'What happens to the height of the overshoot?',
        figure: { widget: 'field.fourier', params: { shape: 'square', n: 5 }, controls: [], readout: true },
        then: { set: { n: 29 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays about as tall', correct: true, feedback: S`The peak gets narrower and slides toward the jump. It keeps about $9\%$ of the jump height.` },
            { text: 'It shrinks to nothing', feedback: S`The error at any fixed point off the jump shrinks, but the peak moves closer to the jump and survives.` },
            { text: 'It grows without bound', feedback: S`The readout shows a height that settles. The sums stay bounded.` }
          ]
        },
        reveal: S`At each fixed point away from the jumps the error shrinks to zero. The largest error over all points does not. Convergence at points and uniform convergence are different claims.`
      },
      {
        type: 'define', id: 'convergence',
        title: 'What the series converges to',
        say: S`Add the harmonics up to number N, and let N grow. At every point, the sum closes in on the average of the two limits of f, from the left and from the right. This assumes that f has period two pi, and that f and its derivative are piecewise continuous with finite one sided limits. The coefficients must be the ones from the projection integrals.`,
        term: 'Dirichlet convergence theorem',
        symbol: S`$S_N(x) \to \tfrac12\big[f(x^-) + f(x^+)\big]$`,
        statement: S`Let $S_N$ be the sum up to harmonic $N$. At every point it converges to the average of the two one-sided limits of $f$.`,
        hypotheses: [S`$f$ has period $2\pi$.`, S`$f$ and $f'$ are piecewise continuous, with finite one-sided limits.`, S`The coefficients are computed by the projection integrals.`]
      },
      {
        type: 'counterexample', id: 'jump-value',
        title: 'Ask for the value at a jump',
        say: S`You might expect a Fourier series to equal its function at every point.`,
        sayWhy: S`The series gives one point five, although the function is three there. Equality is guaranteed where f is continuous, and changing f at a single point changes no coefficient.`,
        claim: S`A Fourier series equals its function at every point.`,
        body: S`Let $f = 0$ for $-\pi < x < 0$ and $f = 3$ for $0 \le x < \pi$, so that $f(0) = 3$.`,
        question: S`What value does the series take at $x = 0$?`,
        answer: {
          kind: 'number', accept: [1.5], tolerance: 0, verify: () => (0 + 3) / 2,
          feedback: {
            3: S`That is the value of $f$. At a jump the series takes the midpoint.`,
            0: S`That is the limit from the left. Average it with the limit from the right.`
          }
        },
        reveal: S`The series gives $(0 + 3)/2 = 1.5$, while $f(0) = 3$.`,
        drops: S`Equality is sure only where $f$ is continuous. At a jump it needs $f$ to take the midpoint value. Changing $f$ at one point changes no integral, and so no coefficient.`
      },
      {
        type: 'discover', id: 'smooth',
        title: 'Find an easy shape',
        say: S`Compare where each shape jumps, where it only has a corner, and where it is smooth.`,
        sayWhy: S`The triangle wave does it. It has corners but no jumps, so its coefficients fall like one over n squared, while those of the square wave fall only like one over n. Smoother functions need fewer terms.`,
        body: S`Switch the shape and lower the highest harmonic.`,
        figure: { widget: 'field.fourier', params: { shape: 'square', n: 12 }, controls: ['shape', 'n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'smooth' }, prompt: 'Get an error below 0.02 with harmonics up to 6 or fewer.' },
        reveal: S`The triangle has corners but no jumps. Its coefficients fall like $1/n^2$, against $1/n$ for the square. Smoother functions need fewer terms.`
      },
      {
        type: 'check', id: 'decay',
        title: 'Rank the decay',
        say: S`For a periodic signal, each integration by parts gains a factor of one over n in the coefficients. That continues until a jump in the function or a derivative leaves a boundary term.`,
        sayWhy: S`The square wave comes first, then the triangle, then the arches, with rates of one over n, one over n squared, and one over n cubed. A jump is rougher than a corner, and a corner is rougher than a jump in the second derivative.`,
        body: S`All three signals are periodic. Each integration by parts adds a factor $1/n$, until a jump in $f$ or in a derivative leaves a boundary term.`,
        question: 'Order them from the slowest decay of coefficients to the fastest.',
        answer: {
          kind: 'order',
          items: [
            'A square wave, which jumps',
            'A triangle wave, continuous with corners in its slope',
            S`The odd wave of arches $x(\pi - x)$, with continuous slope and a jumping second derivative`
          ],
          feedback: {
            0: 'A jump is the roughest feature here, so it needs the most high frequencies.',
            1: 'A corner is rougher than a jump in the second derivative.'
          }
        },
        reveal: S`The rates are $1/n$, $1/n^2$, and $1/n^3$. The decay rate reports the roughest feature.`
      },
      {
        type: 'check', id: 'energy',
        title: 'Where the energy sits',
        say: S`The average of f squared measures the energy of a signal, and Parseval says it equals the averages of the squared modes added together. The unit square wave has b one equal to four over pi.`,
        sayWhy: S`About eighty one percent. The first harmonic averages half of b one squared, and the whole square wave averages one. The other harmonics share the rest, and they are what sharpen the edges.`,
        body: S`The average of $f^2$ measures the energy of a signal. Parseval says it is the sum of the averages of each mode squared. For the unit square wave, $b_1 = 4/\pi$.`,
        question: 'What share of the signal energy does the first harmonic carry?',
        figure: { widget: 'field.fourier', params: { shape: 'square', n: 1 }, controls: [], readout: false, locked: true, caption: 'The square wave and its first harmonic. The pale bars are the harmonics left out.' },
        answer: { kind: 'estimate', min: 0, max: 100, step: 1, value: 81, tolerance: 4, unit: '%', verify: () => 100 * ((4 / Math.PI) ** 2 / 2) },
        hint: S`The average of $\sin^2$ is $\tfrac12$, and the average of $f^2$ is $1$.`,
        reveal: S`$b_1^2/2 = 8/\pi^2 \approx 81\%$. The remaining harmonics share the rest, and the sharp edges live there.`
      },
      {
        type: 'limits', id: 'frequencies',
        title: 'Frequencies of a repeating signal',
        say: S`A sound repeats every four milliseconds, and each of its modes must repeat in that same time.`,
        sayWhy: S`Two hundred fifty and seven hundred fifty hertz fit, with whole cycles in each period. Symmetry narrows the list too, since an odd signal has only sines, and an even one only cosines and a constant. A longer period packs the frequencies closer, toward the Fourier transform.`,
        body: S`A sound repeats every $4$ ms. Its modes must repeat in the same time.`,
        question: 'Which frequencies can appear in its Fourier series?',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$250$ Hz`, correct: true, feedback: S`One cycle per period, the fundamental.` },
            { text: S`$750$ Hz`, correct: true, feedback: S`Three cycles fit exactly.` },
            { text: S`$125$ Hz`, feedback: S`Only half a cycle fits, so the signal would not repeat after $4$ ms.` },
            { text: S`$600$ Hz`, feedback: S`$2.4$ cycles fit. Modes need a whole number.` }
          ]
        },
        reveal: S`With period $T$, mode $n$ has frequency $n/T$. Here that is $250n$ Hz.`,
        tests: [
          { name: 'Symmetry', result: 'An odd signal has only sines, and an even signal only cosines and a constant.' },
          { name: 'Long period', result: S`As $T$ grows the spacing $1/T$ closes up, and the series turns into the Fourier transform.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        say: S`You can find a coefficient by projecting onto a single mode, and predict both the midpoint value and the lasting overshoot at a jump. The speed at which coefficients fade tells you how smooth the signal is.`,
        points: [
          'Find a coefficient by projecting onto one mode.',
          'Predict the midpoint value and the surviving overshoot at a jump.',
          'Read smoothness from the decay rate of the coefficients.'
        ]
      }
    ]
  });

  register('pde-green-functions', {
    objective: S`Solve a rod problem with modes, and build a response to any load from point responses.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'forget',
        title: 'Let a hot block cool',
        body: S`A rod has a hot block on it and cold ends. Advance the clock and watch the temperature, mode by mode.`,
        figure: { widget: 'field.heat-modes', params: { profile: 'block', ends: 'zero', from: 0.6, to: 1.6, clock: 0.2 }, controls: ['clock'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'one-shape' }, prompt: 'Wait until only bar 1 is left in the lower chart.' },
        reveal: S`Sharp detail disappears first. What survives is one broad sine arch, whatever the starting shape, as long as that shape contains some of it.`
      },
      {
        type: 'derive', id: 'heat',
        title: 'Where the heat equation comes from',
        body: S`Let $u$ be the temperature along a uniform rod with no sources. Let $c$ be the heat stored per length and per degree.`,
        steps: [
          { tex: S`c\,\partial_t u + \partial_x q = 0`, why: S`This is the continuity equation: the rate at which heat is stored plus the outflow of the heat current $q$ is zero.` },
          { ask: 'Which way does heat flow, and how strongly?', tex: S`q = -k\,\partial_x u`, why: S`Fourier's law is a material assumption: heat flows from hot to cold, in proportion to the gradient.` },
          { tex: S`u_t = \kappa u_{xx}, \quad \kappa = k/c`, why: S`For constant $k$ and $c$. Then $\kappa$ has units of length squared per time.` },
          { tex: S`u = e^{-\kappa n^2 t}\sin nx \quad \text{on } (0,\pi)`, why: S`The sine keeps its shape under two derivatives and vanishes at both cold ends.` }
        ]
      },
      {
        type: 'check', id: 'half-life',
        title: 'Time a mode',
        question: S`A rod of length $\pi$ m has cold ends and $\kappa = 2\ \mathrm{m^2/s}$. How many seconds does mode $n = 3$ take to lose half its size? Give three decimals.`,
        answer: {
          kind: 'number', accept: [0.039], tolerance: 0.0006, unit: 's', verify: () => Math.log(2) / (2 * 9),
          feedback: {
            0.116: S`The rate grows with $n^2$, here $9$, not with $n$.`,
            0.056: S`That is $1/18$, the time to fall by the factor $e$. Half takes $\ln 2$ times that.`,
            0.347: S`That is the time for mode $1$. Mode $n$ decays at the rate $\kappa n^2$.`
          }
        },
        reveal: S`$e^{-18t} = \tfrac12$ gives $t = \frac{\ln 2}{18} \approx 0.039$ s.`
      },
      {
        type: 'predict', id: 'insulate',
        title: 'Insulate the ends',
        body: S`Now no heat can leave through the ends. The hot block starts as before.`,
        question: 'What does the temperature look like after a long time?',
        figure: { widget: 'field.heat-modes', params: { profile: 'block', ends: 'insulated', from: 0.6, to: 1.6, clock: 0.1 }, controls: [], readout: true },
        then: { set: { clock: 1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'One flat level equal to the average', correct: true, feedback: S`The total heat is conserved, and it spreads evenly.` },
            { text: 'Zero everywhere', feedback: S`Zero would mean that heat left the rod. Insulated ends let none out.` },
            { text: 'One sine arch that keeps fading', feedback: S`A sine arch has nonzero slope at the ends, so heat would flow out there.` }
          ]
        },
        reveal: S`The boundary condition changed the modes to cosines, including a constant one that never decays. The equation and the initial profile alone do not decide the answer.`
      },
      {
        type: 'define', id: 'problem',
        title: 'A complete field problem',
        term: 'Initial-boundary value problem for heat',
        symbol: S`$u_t = \kappa u_{xx}$`,
        statement: S`The equation, one condition at each end, and the starting profile $u(x,0)$ together select one solution for $t > 0$.`,
        hypotheses: [S`$\kappa > 0$ is constant.`, S`Each end fixes $u$, or fixes the flux $u_x$.`, S`The starting profile is bounded and piecewise continuous.`, S`Time runs forward. The backward problem is unstable.`]
      },
      {
        type: 'discover', id: 'swap',
        title: 'Swap push and reading',
        body: S`A string is held at both ends. One force pushes at $0.3$, and you read the lift at $0.6$. Exchange the two places.`,
        figure: { widget: 'field.green-response', params: { load: 'point', ends: 'fixed', xi: 0.3, x: 0.6 }, controls: ['swap'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'swap' }, prompt: 'Put the push at 0.6 and read at 0.3.' },
        reveal: S`The reading did not change. Write $G(x,\xi)$ for the lift at $x$ from a unit push at $\xi$. Then $G(x,\xi) = G(\xi,x)$. This reciprocity holds because $-d^2/dx^2$ with held ends is self-adjoint, the counterpart of a symmetric matrix.`
      },
      {
        type: 'check', id: 'jump',
        title: 'What a point push does',
        body: S`The Green function solves $-G_{xx} = \delta(x - \xi)$. The delta is one unit of push, all of it at $\xi$.`,
        question: 'Fill in what happens at the push.',
        figure: { widget: 'field.green-response', params: { load: 'point', ends: 'fixed', xi: 0.4, x: 0.75 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'slots',
          template: S`<p>At $\xi$, $G$ is {0}</p><p>and its slope {1}.</p>`,
          tiles: ['continuous', 'drops by 1', 'rises by 1', 'infinite'],
          solution: ['continuous', 'drops by 1'],
          feedback: {
            '0:infinite': S`A string does not break under a finite force. The slope jumps and the height does not.`,
            '1:rises by 1': S`Integrate $-G_{xx} = \delta$ across $\xi$. The minus sign makes the slope decrease.`,
            '1:infinite': S`The slope is finite on both sides of $\xi$. Compare the two straight pieces.`
          }
        },
        reveal: S`Integrating over a tiny interval gives $-[G_x]^{\xi^+}_{\xi^-} = 1$. Away from $\xi$ the string is straight.`
      },
      {
        type: 'check', id: 'two-loads',
        title: 'Superpose two pushes',
        body: S`On $(0,1)$ with held ends, $G = x(1-\xi)$ for $x \le \xi$, and $\xi(1-x)$ for $x \ge \xi$.`,
        question: S`A push of $4$ acts at $0.25$, and a push of $2$ at $0.75$. What is the lift $u$ at $x = 0.5$?`,
        answer: {
          kind: 'number', accept: [0.75], tolerance: 0.001, verify: () => 4 * 0.25 * 0.5 + 2 * 0.5 * 0.25,
          feedback: {
            0.25: S`Weight each response by the size of its push before adding.`,
            1.75: S`For $x = 0.5$ and $\xi = 0.25$, use the branch $\xi(1-x) = 0.125$.`
          }
        },
        reveal: S`Both values of $G$ are $0.125$, so $u = 4(0.125) + 2(0.125) = 0.75$.`
      },
      {
        type: 'discover', id: 'many',
        title: 'Add many pushes',
        body: S`A smooth load is a crowd of small point loads. Increase their number and compare with the smooth answer.`,
        figure: { widget: 'field.green-response', params: { load: 'uniform', ends: 'fixed', n: 3 }, controls: ['n', 'load'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'smooth' }, prompt: 'Use enough point loads to match the smooth load within 1%.' },
        reveal: S`The sum of point responses turns into $u(x) = \int G(x,\xi) f(\xi)\,d\xi$. Linearity is the whole reason this works.`
      },
      {
        type: 'counterexample', id: 'no-steady',
        title: 'Heat with nowhere to go',
        claim: 'Every source profile has a steady temperature.',
        body: S`Insulate both ends and switch on a constant positive heat source: $u_t = u_{xx} + 1$.`,
        question: 'What happens?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'The temperature rises forever', correct: true, feedback: S`All the heat stays in, so the total grows at a constant rate.` },
            { text: 'It settles to a parabola', feedback: S`A steady parabola has a nonzero slope at an end, which would let heat escape.` },
            { text: 'It settles to a constant', feedback: S`A constant profile gives $u_t = 1$, so it keeps changing.` }
          ]
        },
        reveal: S`Integrate over the rod. The end slopes are zero, so $\frac{d}{dt}\int u\,dx = \int 1\,dx$, which is the rod's length.`,
        drops: S`With insulated ends, a steady state needs total source zero. Then it is fixed only up to a constant.`
      },
      {
        type: 'limits', id: 'causal',
        title: 'Tap first, motion after',
        body: S`A mass $m$ rests on a spring. At time $\tau$ a hammer gives it a unit impulse: $m\ddot x + m\omega_0^2 x = \delta(t - \tau)$.`,
        question: 'Which response describes the mass?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\dfrac{\sin\omega_0(t-\tau)}{m\omega_0}$ for $t > \tau$, and $0$ before`, correct: true, feedback: S`It is at rest before the tap. After it, the position starts from $0$ with velocity $1/m$.` },
            { text: S`$\dfrac{\sin\omega_0(t-\tau)}{m\omega_0}$ for all $t$`, feedback: S`This mass swings before the tap. Its velocity also never jumps, so nothing pushed it at $\tau$.` },
            { text: S`$\dfrac{\cos\omega_0(t-\tau)}{m\omega_0}$ for $t > \tau$, and $0$ before`, feedback: S`This position jumps at $\tau$. An impulse changes the velocity at once and leaves the position continuous.` }
          ]
        },
        reveal: S`The impulse sets the velocity to $1/m$. The equation alone also allows motion before $\tau$. The condition of rest before the tap selects the causal response.`,
        tests: [
          { name: 'Units', result: S`An impulse in $\mathrm{N\,s}$ divided by $m\omega_0$ in $\mathrm{kg/s}$ gives meters.` }
        ]
      },
      {
        type: 'check', id: 'scaling',
        title: 'Cook a thicker slab',
        body: S`A slab $2$ cm thick, with both faces held hot, takes $5$ minutes to approach its final temperature at the center.`,
        question: S`About how many minutes does a $6$ cm slab of the same material take?`,
        answer: { kind: 'estimate', min: 0, max: 90, step: 1, value: 45, tolerance: 5, unit: 'min', verify: () => 5 * (6 / 2) ** 2 },
        hint: S`The slowest mode decays at a rate $\kappa(\pi/L)^2$.`,
        reveal: S`Times scale with $L^2$: three times as thick takes nine times as long, about $45$ minutes. Dimensions force it: $L^2/\kappa$ is the only time available.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Derive the heat equation from conservation and a flux law.',
          'Choose modes from the boundary conditions, and read their decay times.',
          'Build a solution from Green functions, and check source balance and causality.'
        ]
      }
    ]
  });

  register('variational-calculus', {
    objective: S`Derive the equation a best path obeys, and check what that equation does not guarantee.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'short',
        title: 'Pull the path tight',
        body: S`The ends of a path are pinned. Drag the five inner corners and watch its length.`,
        figure: { widget: 'field.path-action', params: { mode: 'length' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'shortest' }, prompt: 'Make the path as short as you can.' },
        reveal: S`Each corner sits best halfway between its neighbors. When no single corner can improve, the path is straight. A local condition at every point gives the global shape.`
      },
      {
        type: 'predict', id: 'light',
        title: 'Cross into slow water',
        body: S`Light travels $1.6$ times slower in the shaded half. Its path between the fixed ends takes the least time.`,
        question: 'Compared with the straight line, where does the fastest path spend its length?',
        figure: { widget: 'field.path-action', params: { mode: 'light', bend: [0, 0, 0, 0, 0] }, controls: [], readout: false },
        then: { set: { showBest: true }, animate: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'More in the fast half', correct: true, feedback: S`A longer fast leg buys a shorter slow leg.` },
            { text: 'It is the straight line', feedback: S`The straight line is shortest, but length is not the quantity being minimized.` },
            { text: 'More in the slow half', feedback: S`Every extra meter there costs more time.` }
          ]
        },
        reveal: S`In the units of the figure, the straight line takes $5.81$ and the bent path $5.78$. The path bends at the boundary, and that bend is refraction.`
      },
      {
        type: 'idea', id: 'functional',
        title: 'A number for a whole path',
        body: S`<p>A <strong>functional</strong> turns a function into a number: here $J[y] = \int_a^b L(x, y, y')\,dx$.</p><p>Length, travel time, and action all have this form. To test a candidate, nudge it to $y + \epsilon\eta$ with $\eta = 0$ at pinned ends, and ask whether $J$ changes at first order.</p>`,
        figure: { widget: 'field.path-action', params: { mode: 'ramp' }, controls: ['mode'], readout: true }
      },
      {
        type: 'derive', id: 'euler',
        title: 'Derive the equation of the path',
        body: S`Require zero first-order change for every allowed nudge $\eta$.`,
        steps: [
          { tex: S`\begin{aligned}\frac{dJ}{d\epsilon}\Big|_0 &= \int_a^b \left(L_y\,\eta + L_{y'}\,\eta'\right)dx\\ &= 0\end{aligned}`, why: S`Differentiate under the integral; $L$ and $y$ are smooth.` },
          { ask: S`How can you free $\eta$ from its derivative?`, tex: S`\begin{aligned}\frac{dJ}{d\epsilon}\Big|_0 &= \Big[L_{y'}\eta\Big]_a^b\\ &\quad + \int_a^b\left(L_y - \frac{d}{dx}L_{y'}\right)\eta\,dx\end{aligned}`, why: S`Integrate by parts.` },
          { tex: S`\Big[L_{y'}\eta\Big]_a^b = 0`, why: S`$\eta$ vanishes at the pinned ends.` },
          { tex: S`L_y - \frac{d}{dx}L_{y'} = 0`, why: S`The integral vanishes for every $\eta$. A continuous factor that is nonzero somewhere could be picked out by a small bump there.` }
        ]
      },
      {
        type: 'define', id: 'el',
        title: 'Euler-Lagrange equation',
        term: 'Stationary path',
        symbol: S`$\frac{d}{dx}L_{y'} = L_y$`,
        statement: S`A smooth path with fixed ends is stationary for $J = \int L\,dx$ exactly when it satisfies this equation.`,
        hypotheses: [S`$L$ and $y$ are twice continuously differentiable.`, S`Both endpoint values are fixed.`, S`All smooth nudges with $\eta(a) = \eta(b) = 0$ are allowed.`]
      },
      {
        type: 'check', id: 'snell',
        title: 'Recover a law of optics',
        body: S`For light, $L = n(x)\sqrt{1 + y'^2}$. The number $n$ says how many times slower light travels than in empty space. Nothing depends on $y$, so $L_y = 0$. Then $L_{y'} = n\sin\theta$ keeps one value along the whole path.`,
        question: S`The angles are measured from the dashed normal, and $\theta_1 = 40^\circ$. What is $\theta_2$ in degrees?`,
        figure: refraction,
        answer: {
          kind: 'number', accept: [23.7], tolerance: 0.15, unit: 'degrees', verify: () => Math.asin(Math.sin(40 * Math.PI / 180) / 1.6) * 180 / Math.PI,
          feedback: {
            25: S`That divides the angle by $1.6$. Divide its sine.`,
            64: S`Slow light bends toward the normal, so the angle gets smaller.`
          }
        },
        reveal: S`$\sin\theta_2 = \frac{\sin 40^\circ}{1.6}$, so $\theta_2 \approx 23.7^\circ$. This is Snell's law.`
      },
      {
        type: 'discover', id: 'throw',
        title: 'Throw a ball with action',
        body: S`Now the horizontal axis is time. The action adds up kinetic energy, from speed, minus potential energy, from height. Drag the height at each moment.`,
        figure: { widget: 'field.path-action', params: { mode: 'throw', bend: [0.3, -0.1, 0.5, 0, 0.4] }, controls: ['relax'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'throw' }, prompt: 'Lower the action until it is within 0.1 of the least.' },
        reveal: S`The best history is a parabola. Height lowers the action, because potential energy is subtracted. Climbing raises it, because speed costs kinetic energy. The parabola is the best trade.`
      },
      {
        type: 'check', id: 'newton',
        title: 'Read the equation of motion',
        body: S`A ball of mass $m$ at height $y$ has $L = \tfrac12 m\dot y^2 - mgy$, its kinetic minus its potential energy. The variable is time.`,
        question: 'Fill in the Euler-Lagrange equation.',
        answer: {
          kind: 'slots',
          template: S`$\dfrac{d}{dt}\Big[$ {0} $\Big] =$ {1}`,
          tiles: [S`$m\dot y$`, S`$-mg$`, S`$mgy$`, S`$\tfrac12 m\dot y^2$`],
          solution: [S`$m\dot y$`, S`$-mg$`],
          feedback: {
            '1:$mgy$': S`$L_y$ is a derivative with respect to $y$, so the factor $y$ drops out.`,
            '0:$\\tfrac12 m\\dot y^2$': S`Differentiate the kinetic term with respect to $\dot y$.`
          }
        },
        reveal: S`$m\ddot y = -mg$. The action principle returns Newton's law.`
      },
      {
        type: 'counterexample', id: 'long-way',
        title: 'The long way round',
        claim: 'A path that satisfies the Euler-Lagrange equation is the shortest one.',
        body: S`On a sphere, stationary paths lie on great circles. Two cities are joined by a short arc and by the rest of the same circle.`,
        question: 'What is the long arc?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Stationary, but neither shortest nor longest', correct: true, feedback: S`Small wiggles make it longer, while tilting it around the sphere can shorten it.` },
            { text: 'Not a solution of the equation', feedback: S`Every piece of a great circle satisfies the equation.` },
            { text: 'The longest path between the cities', feedback: S`No path is longest: you can always add wiggles.` }
          ]
        },
        reveal: S`Beyond the opposite point of the start, the long arc can be shortened by a small change of the whole curve.`,
        drops: S`Stationary only means zero first-order change. A minimum needs a second-order or convexity argument.`
      },
      {
        type: 'discover', id: 'race',
        title: 'Race down a slide',
        body: S`A bead starts from rest and slides without friction. Now the functional is the descent time. The straight slide takes $1.43$ s.`,
        figure: { widget: 'field.path-action', params: { mode: 'ramp', bend: [0, 0, 0, 0, 0] }, controls: ['relax', 'clock'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'ramp' }, prompt: 'Shape the slide until its time is within 1% of the least.' },
        reveal: S`The shortest slide is not the fastest. A steep start buys speed early, and that speed serves the rest of the trip. The smooth best curve is an arc of a cycloid.`
      },
      {
        type: 'check', id: 'recipe',
        title: 'A full variational problem',
        question: 'Put the steps in order.',
        answer: {
          kind: 'order',
          items: [
            'State the functional and which paths may compete.',
            'Vary the path and integrate by parts.',
            'Set the boundary term and the interior term to zero.',
            'Solve the equation with the boundary conditions.',
            'Argue separately whether the result is a minimum.'
          ],
          feedback: {
            0: 'The allowed paths decide which nudges exist. Fix them first.',
            1: 'You need the varied expression before you can require it to vanish.',
            2: 'The equation and any natural boundary condition come from setting both terms to zero.',
            3: 'You can test for a minimum only after you have a candidate.'
          }
        },
        reveal: 'A free endpoint adds a condition at the third step. A constraint adds a multiplier at the first.'
      },
      {
        type: 'limits', id: 'edges',
        title: 'Check an action',
        tests: [
          { name: 'Dimensions', result: S`Mechanical action is energy times time, in $\mathrm{J\,s}$. Both terms of $L$ must be energies.` },
          { name: 'No gravity', result: S`With $g = 0$ the stationary history is a straight line: uniform motion.` },
          { name: 'Equal media', result: S`With $n_1 = n_2$, Snell's law leaves the ray unbent.` },
          { name: 'Free end', result: S`If $y(b)$ is free, stationarity also requires $L_{y'}(b) = 0$.` },
          { name: 'Time symmetry', result: S`If $L$ has no explicit $t$, the energy $\dot y L_{\dot y} - L$ is conserved.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Derive the Euler-Lagrange equation and say where each hypothesis enters.',
          'Recover refraction and Newton\'s law from one principle.',
          'Separate a stationary path from a proven minimum.'
        ]
      }
    ]
  });
})();
