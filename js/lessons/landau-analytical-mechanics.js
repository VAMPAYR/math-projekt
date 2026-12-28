/* Card lessons for the module "landau-analytical-mechanics". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-analytical-mechanics', topicId, spec);

  /* Still drawings. They take the text color, so both themes work. */
  const still = (label, height, inner) => ({ html: `<svg viewBox="0 0 320 ${height}" role="img" aria-label="${label}" style="display:block;width:100%;max-width:440px;height:auto;margin:0 auto" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" font-size="15" font-weight="600">${inner}</svg>` });
  const word = (x, y, text) => `<text x="${x}" y="${y}" fill="currentColor" stroke="none" text-anchor="middle">${text}</text>`;

  register('constraints-rolling', {
    objective: S`Use the rolling condition to reduce a model, and say when friction can no longer enforce it.`,
    minutes: 8,
    cards: [
      {
        type: 'discover', id: 'grip',
        title: 'Stop the skid',
        body: S`The hub moves at $1$ m/s. Set the rim speed until the contact point stops sliding over the ground.`,
        figure: { widget: 'mech.rolling', params: { spin: 0.6 }, controls: ['spin'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'grip' }, prompt: 'Make the contact point rest.' },
        reveal: S`The rim must turn exactly as fast as the hub travels, $R\omega = v$. The two motions then cancel at the bottom.`
      },
      {
        type: 'idea', id: 'velocities',
        title: 'Two motions add up',
        body: S`Each point moves with the hub and also circles it. Press Roll and follow the marked point on the rim.`,
        figure: { widget: 'mech.rolling', params: { spin: 1 }, controls: ['clock'], readout: true }
      },
      {
        type: 'check', id: 'top-speed',
        title: 'Speed at the top',
        body: S`A bicycle rolls without slipping. Its hub moves forward at $5$ m/s.`,
        question: S`How fast is the top of the tire moving over the road, in m/s?`,
        answer: {
          kind: 'number', accept: [10], tolerance: 0, unit: 'm/s', verify: () => 2 * 5,
          feedback: {
            5: S`That is the hub speed. At the top, the circling motion adds another $5$ m/s forward.`,
            0: S`That is the contact point, where the circling motion points backward and cancels.`
          }
        },
        reveal: S`At the top, hub motion and circling motion point the same way, so $5 + 5 = 10$ m/s.`
      },
      {
        type: 'derive', id: 'constraint',
        title: 'A speed rule becomes a position rule',
        body: S`Let $x$ be the hub position and $\phi$ the turning angle, both positive for motion to the right.`,
        steps: [
          { tex: S`v_{\text{contact}} = \dot x - R\dot\phi`, why: S`The bottom point has the hub velocity minus the circling speed $R\dot\phi$.` },
          { ask: 'What does no slipping on a fixed track require?', tex: S`\dot x = R\dot\phi`, why: S`The contact point has the same velocity as the track, which is zero.` },
          { tex: S`x = R\phi + C`, why: S`Both sides are time derivatives and $R$ is constant, so integrate once.` },
          { text: S`One coordinate, $x$ or $\phi$, now fixes the other.`, why: S`A relation among coordinates removes one of them. $C$ comes from the starting position.` }
        ]
      },
      {
        type: 'define', id: 'holonomic',
        title: 'Holonomic constraint',
        term: 'Holonomic constraint',
        symbol: S`$f(q_1,\ldots,q_n,t)=0$`,
        statement: S`A holonomic constraint is a relation among the coordinates and time. A regular one removes one independent coordinate.`,
        hypotheses: [
          S`The relation involves coordinates and time, with no velocities left over.`,
          S`A velocity rule counts only if it integrates to such a relation.`,
          S`Regular means the derivatives of $f$ with respect to the coordinates are not all zero.`
        ]
      },
      {
        type: 'check', id: 'three-turns',
        title: 'Count the distance',
        body: S`A wheel of radius $0.3$ m rolls without slipping through exactly $3$ turns.`,
        question: 'About how far does the hub travel, in meters?',
        figure: { widget: 'mech.rolling', params: { spin: 1 }, controls: [], readout: false, locked: true },
        answer: { kind: 'estimate', min: 0, max: 12, step: 0.1, value: 5.7, tolerance: 0.4, unit: 'm', verify: () => 3 * 2 * Math.PI * 0.3 },
        hint: S`Three turns is an angle of $6\pi$ radians.`,
        reveal: S`$x = R\phi = 0.3 \times 6\pi \approx 5.7$ m. The units work because radians are pure numbers.`
      },
      {
        type: 'predict', id: 'race',
        title: 'Let three bodies go',
        body: S`Same mass, same radius, same ramp: a solid ball, a hollow ball, and a tube with a wide hole.`,
        question: 'Which reaches the bottom first?',
        figure: { widget: 'lab.inertia', params: { mode: 'roll', hole: 0.9, slope: 12, t: 0 }, controls: [], readout: false },
        then: { set: { t: 1.66 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'The solid ball', correct: true, feedback: S`Its mass sits closest to the axis, so spinning takes the smallest share of the energy.` },
            { text: 'The hollow ball', feedback: S`Its mass sits in the outer shell, so more energy goes into spin than for the solid ball.` },
            { text: 'The tube', feedback: S`Nearly all its mass circles far from the axis, so it needs the most spin energy.` },
            { text: 'All three together', feedback: S`That holds for frictionless sliding. Rolling also has to pay for rotation, and the shapes pay differently.` }
          ]
        },
        reveal: S`Gravity gives each the same energy per kilogram. The share spent on spinning is what separates them.`
      },
      {
        type: 'derive', id: 'energy',
        title: 'Where the energy goes',
        body: S`A body of mass $M$, radius $R$, and moment $I$ about its center starts from rest and rolls a distance $s$ down a fixed incline of angle $\alpha$. Write $\beta = I/(MR^2)$.`,
        steps: [
          { tex: S`T = \tfrac12 Mv^2 + \tfrac12 I\omega^2`, why: S`Kinetic energy is center motion plus rotation about the center.` },
          { ask: 'Use the constraint to remove the spin rate.', tex: S`T = \tfrac12 M v^2 (1+\beta)`, why: S`Rolling gives $\omega = v/R$.` },
          { tex: S`\tfrac12 M v^2(1+\beta) = Mg\,s\sin\alpha`, why: S`Static friction on a fixed track does no work, so energy is conserved.` },
          { tex: S`a = \frac{g\sin\alpha}{1+\beta}`, why: S`Differentiate in time, with $\dot s = v$.` }
        ]
      },
      {
        type: 'discover', id: 'tie',
        title: 'Make the tube tie',
        body: S`A tube with inner radius $hR$ has $\beta = \tfrac12(1+h^2)$. A hollow ball has $\beta = \tfrac23$. Change the hole.`,
        figure: { widget: 'lab.inertia', params: { mode: 'roll', hole: 0.9, slope: 12 }, controls: ['hole'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'tie' }, prompt: 'Give the tube the same time as the hollow ball.' },
        reveal: S`Equal $\beta$ gives equal acceleration: $\tfrac12(1+h^2) = \tfrac23$, so $h = 1/\sqrt3 \approx 0.58$. Mass and radius never entered.`
      },
      {
        type: 'check', id: 'energies',
        title: 'Fill in the kinetic energy',
        body: S`Both bodies roll with speed $v$. A thin hoop has $\beta = 1$. A solid ball has $\beta = \tfrac25$.`,
        question: 'Place the coefficients.',
        figure: still('A thin hoop and a solid ball of equal size roll to the right on level ground, both with speed v.', 128, '<path d="M14 98H306"/><circle cx="82" cy="62" r="33" stroke-width="5"/><circle cx="222" cy="62" r="35" fill="currentColor" fill-opacity="0.22"/><path d="M82 62H140M131 56L140 62L131 68M222 62H280M271 56L280 62L271 68"/>' + word(150, 67, 'v') + word(290, 67, 'v') + word(82, 119, 'hoop') + word(222, 119, 'solid ball')),
        answer: {
          kind: 'slots',
          template: S`Hoop: $T =$ {0} $Mv^2$. Solid ball: $T =$ {1} $Mv^2$.`,
          tiles: [S`$1$`, S`$\frac{7}{10}$`, S`$\frac12$`, S`$\frac25$`],
          solution: [S`$1$`, S`$\frac{7}{10}$`],
          feedback: {
            '0:$\\frac12$': S`That is translation alone. The hoop spins too, with the same amount of energy.`,
            '1:$\\frac25$': S`That is $\beta$ itself. The energy is $\tfrac12(1+\beta)Mv^2$.`,
            '1:$\\frac12$': S`That is translation alone. A rolling ball has rotational energy as well.`,
            '0:$\\frac{7}{10}$': S`That belongs to the solid ball. The hoop carries its mass farther out.`
          }
        },
        reveal: S`$T = \tfrac12(1+\beta)Mv^2$. This gives $Mv^2$ for the hoop and $\tfrac{7}{10}Mv^2$ for the ball.`
      },
      {
        type: 'counterexample', id: 'steep',
        claim: 'A wheel on a fixed incline always rolls without slipping.',
        title: 'Steepen the ramp',
        body: S`Rolling needs friction $f = Mg\sin\alpha\,\beta/(1+\beta)$, and friction is at most $\mu Mg\cos\alpha$. Take a disk, $\beta = \tfrac12$, with $\mu = 0.2$.`,
        figure: still('A disk rolls down a slope of angle alpha. Its weight Mg points straight down, and the friction f at the contact point pushes up the slope.', 156, '<path d="M40 35L290 140H40Z"/><path d="M250 140A40 40 0 0 1 253.1 124.5" stroke-width="2"/><circle cx="155.8" cy="53.3" r="26.5"/><circle cx="155.8" cy="53.3" r="3.5" fill="currentColor" stroke="none"/><path d="M155.8 53.3V118M149.8 109L155.8 118L161.8 109M142.3 85.6L99 67.4M104.9 76.6L99 67.4L109.6 65.5"/>' + word(238, 134, 'α') + word(178, 118, 'Mg') + word(108, 94, 'f')),
        question: 'What is the steepest slope, in degrees, on which the disk can still roll?',
        answer: {
          kind: 'number', accept: [31], tolerance: 0.5, unit: 'degrees', verify: () => Math.atan(0.2 * 1.5 / 0.5) * 180 / Math.PI,
          feedback: {
            11.3: S`That is $\arctan\mu$, where a block starts to slide. A disk needs only a third of that friction.`,
            0.6: S`$0.6$ is $\tan\alpha$. Take the inverse tangent to get the angle.`,
            21.8: S`That is the limit for a hoop, $\beta = 1$. For a disk the ratio $(1+\beta)/\beta$ is $3$.`
          }
        },
        hint: S`Set the needed friction equal to the limit and solve for $\tan\alpha$.`,
        reveal: S`$\tan\alpha \le \mu(1+\beta)/\beta = 0.6$, so $\alpha \le 31^\circ$. Steeper than that, the disk slides and $x = R\phi$ fails.`,
        drops: 'The no-slip assumption needs enough static friction. Without it, x and φ are independent again.'
      },
      {
        type: 'limits', id: 'no-rim',
        title: 'Move all mass to the axle',
        body: S`Test $a = g\sin\alpha/(1+\beta)$ in an extreme case. Let the whole mass sit on the axle, so $\beta = 0$.`,
        question: 'What does the formula give?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$g\sin\alpha$, like a frictionless block`, correct: true, feedback: S`Spinning costs nothing when $I = 0$.` },
            { text: S`$g$, free fall`, feedback: S`The incline still holds the body up, so only $g\sin\alpha$ acts along it.` },
            { text: S`Zero, it cannot move`, feedback: S`A small $\beta$ lowers the spin cost and speeds the body up.` }
          ]
        },
        reveal: S`With no moment of inertia about the center, rolling costs no extra energy. The body and a frictionless block then share $a = g\sin\alpha$.`,
        tests: [
          { name: 'Flat track', result: S`$\alpha = 0$ gives $a = 0$: nothing drives it.` },
          { name: 'Units', result: S`$\beta$ is a pure number, so $a$ keeps the units of $g$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Turn no slipping into $x = R\phi + C$, and use it to remove a coordinate.`,
          S`Write rolling energy as $\tfrac12(1+\beta)Mv^2$ and get the acceleration.`,
          'Check afterward that friction can supply the force the constraint needs.'
        ]
      }
    ]
  });

  register('euler-rigid-body', {
    objective: S`Predict the spin of a rigid body from its principal moments, including why one axis will not hold.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'lopsided',
        title: 'Lift one ball',
        body: S`Two balls on light rods turn about a vertical axle. Now the ball on the right moves up and its partner moves down.`,
        question: S`Where will the angular momentum $\mathbf L$ point?`,
        figure: { widget: 'lab.inertia', params: { ax: 1, az: 0 }, controls: [], readout: false },
        then: { set: { az: 0.7 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'At right angles to the rods', correct: true, feedback: S`Each ball contributes $\mathbf r \times m\mathbf v$, which is perpendicular to its rod.` },
            { text: 'Still straight along the axle', feedback: S`That holds when the balls sit level with the center. Tilting the rods tilts $\mathbf L$.` },
            { text: 'Along the rods', feedback: S`$\mathbf r \times m\mathbf v$ is never parallel to $\mathbf r$. Look at where the arrow settles.` }
          ]
        },
        reveal: S`Angular momentum need not point along the spin $\boldsymbol\omega$. Here the bearings must push to keep $\mathbf L$ turning with the rods.`
      },
      {
        type: 'discover', id: 'throw',
        title: 'Throw the book',
        body: S`This book spins freely after the throw. Try all three axes and watch for one that turns the book over.`,
        figure: { widget: 'lab.rigid-body', params: { axis: 'short', t: 0 }, controls: ['axis', 'throw'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'flip' }, prompt: 'Find a spin that turns the book over.' },
        reveal: S`The long and short axes hold. The middle one flips again and again, although no torque acts. The next cards explain why.`
      },
      {
        type: 'discover', id: 'kept',
        title: 'Find a parallel direction',
        body: S`Read the matrix $A$ as an inertia tensor. Then the blue arrow $\mathbf v$ is the spin $\boldsymbol\omega$, and the red arrow $A\mathbf v$ is $\mathbf L$. Turn $\mathbf v$.`,
        figure: { widget: 'linear.eigen-2d', params: { a: 2, b: 1, c: 1, d: 2, theta: 12, showPlot: false }, controls: ['theta'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'align' }, prompt: S`Make $\mathbf L$ parallel to $\boldsymbol\omega$.` },
        reveal: S`Two perpendicular directions work. They are the principal axes of this tensor. Along each one $\mathbf L = I\boldsymbol\omega$, with one number $I$ for that axis.`
      },
      {
        type: 'define', id: 'principal',
        title: 'Principal axes',
        term: 'Principal axes and moments',
        symbol: S`$L_i = I_i\,\omega_i$`,
        statement: S`Body axes in which the inertia tensor is diagonal. The three numbers $I_1, I_2, I_3$ are the principal moments.`,
        hypotheses: [
          'The body is rigid, so the moments stay constant.',
          'The origin is the center of mass or a point held fixed.',
          'The axes are fixed in the body and turn with it.'
        ],
        figure: { widget: 'linear.eigen-2d', params: { a: 2, b: 1, c: 1, d: 2, theta: 45, showLines: true, showPlot: false }, controls: [], readout: false, caption: 'The long lines through the center are the principal directions.' }
      },
      {
        type: 'derive', id: 'euler',
        title: 'Differentiate in a turning frame',
        body: S`Torque changes $\mathbf L$ as seen from the room. The components $L_i = I_i\omega_i$ are written along axes that turn.`,
        steps: [
          { tex: S`\boldsymbol\tau = \left(\frac{d\mathbf L}{dt}\right)_{\text{room}}`, why: 'This is the rotational form of Newton\'s second law.' },
          { ask: 'What extra term appears because the axes turn?', tex: S`\left(\frac{d\mathbf L}{dt}\right)_{\text{room}} = \left(\frac{d\mathbf L}{dt}\right)_{\text{body}} + \boldsymbol\omega\times\mathbf L`, why: S`Each body axis moves with velocity $\boldsymbol\omega \times \mathbf e_i$.` },
          { tex: S`(\boldsymbol\omega\times\mathbf L)_1 = (I_3 - I_2)\,\omega_2\omega_3`, why: S`Put $L_2 = I_2\omega_2$ and $L_3 = I_3\omega_3$ into the cross product.` },
          { tex: S`I_1\dot\omega_1 + (I_3 - I_2)\,\omega_2\omega_3 = \tau_1`, why: S`The other two equations follow by cycling $1 \to 2 \to 3 \to 1$.` }
        ]
      },
      {
        type: 'check', id: 'third',
        title: 'Cycle the indices',
        question: 'Fill in the third Euler equation.',
        answer: {
          kind: 'slots',
          template: S`$I_3\dot\omega_3 +$ {0} {1} $= \tau_3$`,
          tiles: [S`$(I_2 - I_1)$`, S`$\omega_1\omega_2$`, S`$(I_1 - I_2)$`, S`$\omega_3\omega_1$`],
          solution: [S`$(I_2 - I_1)$`, S`$\omega_1\omega_2$`],
          also: [[S`$\omega_1\omega_2$`, S`$(I_2 - I_1)$`]],
          feedback: {
            '0:$(I_1 - I_2)$': S`The order is cyclic. Equation $1$ has $I_3 - I_2$, so equation $3$ has $I_2 - I_1$.`,
            '1:$\\omega_3\\omega_1$': S`The third equation couples the two other components, $\omega_1$ and $\omega_2$.`
          }
        },
        reveal: S`Each equation couples the other two components, through the difference of their two moments.`
      },
      {
        type: 'derive', id: 'middle',
        title: 'Why the middle axis flips',
        body: S`Spin mostly about axis $2$ with no torque, so $\omega_1$ and $\omega_3$ are tiny and $\omega_2$ is nearly constant. Order: $I_1 < I_2 < I_3$.`,
        steps: [
          { tex: S`\dot\omega_1 = \frac{I_2 - I_3}{I_1}\,\omega_2\,\omega_3`, why: 'First Euler equation with no torque.' },
          { tex: S`\dot\omega_3 = \frac{I_1 - I_2}{I_3}\,\omega_2\,\omega_1`, why: 'Third equation, same condition.' },
          { ask: 'Differentiate the first and remove the other small component.', tex: S`\ddot\omega_1 = \frac{(I_2 - I_3)(I_1 - I_2)}{I_1 I_3}\,\omega_2^2\,\omega_1`, why: S`$\omega_2$ changes only by a product of two tiny numbers, so hold it fixed.` },
          { text: S`Both brackets are negative, so the factor is positive, and $\omega_1$ grows exponentially while it stays small.`, why: S`For axis $1$ or $3$ the factor is negative, and the wobble only oscillates.` }
        ]
      },
      {
        type: 'counterexample', id: 'constant',
        claim: S`With no torque, the angular velocity $\boldsymbol\omega$ stays constant.`,
        title: 'Spin between two axes',
        body: S`Take $I_1, I_2, I_3 = 1, 2, 3$ $\mathrm{kg\,m^2}$ with no torque, and at this instant $\omega = (1, 0, 1)$ rad/s.`,
        question: S`What is $\dot\omega_2$, in $\mathrm{rad/s^2}$?`,
        answer: {
          kind: 'number', accept: [1], tolerance: 0, unit: 'rad/s²', verify: () => (3 - 1) * 1 * 1 / 2,
          feedback: {
            0: S`The second component starts at zero, but its rate does not. Use the second Euler equation.`,
            '-1': S`Check the order: $I_2\dot\omega_2 + (I_1 - I_3)\,\omega_3\omega_1 = 0$.`,
            2: S`That is $I_2\dot\omega_2$. Divide by $I_2 = 2$.`
          }
        },
        reveal: S`$\dot\omega_2 = (I_3 - I_1)\,\omega_3\omega_1 / I_2 = 1$. So $\boldsymbol\omega$ changes although no torque acts. The room sees the same rate, since $\boldsymbol\omega\times\boldsymbol\omega = 0$.`,
        drops: S`Constant $\boldsymbol\omega$ needs equal moments, or a spin exactly along a principal axis.`
      },
      {
        type: 'check', id: 'rate',
        title: 'A symmetric top',
        body: S`Let $I_1 = I_2 = I = 4$, $I_3 = 7$ $\mathrm{kg\,m^2}$, no torque, and $\omega_3 = \Omega = 8$ rad/s. Then $\dot\omega_1 = -\alpha\omega_2$ and $\dot\omega_2 = \alpha\omega_1$.`,
        question: S`What is $\alpha = (I_3 - I)\,\Omega / I$, in rad/s?`,
        figure: { widget: 'trig.unit-circle', params: { theta: 40, showSigns: false }, controls: [], readout: false, locked: true, caption: S`$(\omega_1, \omega_2)$ turns in a circle in the body.` },
        answer: {
          kind: 'number', accept: [6], tolerance: 0, unit: 'rad/s', verify: () => (7 - 4) * 8 / 4,
          feedback: {
            14: S`That is $I_3\Omega/I$. Subtract $I$ first.`,
            '-6': S`The difference is $I_3 - I = 3$, which is positive.`,
            24: S`Divide by $I = 4$.`
          }
        },
        reveal: S`$\alpha = 3 \times 8 / 4 = 6$ rad/s. The two transverse components rotate at this rate, as seen from the body.`
      },
      {
        type: 'discover', id: 'turned',
        title: 'Turn the transverse spin',
        body: S`Start with $(\omega_1, \omega_2) = (1, 0)$ and $\alpha = 3$ rad/s. Drag the point to where it sits after $\pi/2$ seconds.`,
        figure: { widget: 'trig.unit-circle', params: { theta: 0, showSigns: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { state: 'theta', near: 270, tolerance: 4 }, solution: { theta: 270 }, prompt: S`Set the angle $\alpha t$.` },
        hint: S`The angle turned is $\alpha t$, counted counterclockwise.`,
        reveal: S`$\alpha t = 3\pi/2$, or $270^\circ$, so $(\omega_1, \omega_2) = (0, -1)$. The size stays $1$, so the rotational energy stays fixed.`
      },
      {
        type: 'limits', id: 'sphere',
        title: 'Make all moments equal',
        body: S`Now $I_1 = I_2 = I_3 = 3$. Here the blue arrow $\mathbf v$ stands for $\boldsymbol\omega$, and the red arrow $A\mathbf v$ for $\mathbf L$.`,
        question: S`Which directions of $\boldsymbol\omega$ are principal?`,
        figure: { widget: 'linear.eigen-2d', params: { a: 3, b: 0, c: 0, d: 3, theta: 25, showPlot: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Every direction', correct: true, feedback: S`$\mathbf L = 3\boldsymbol\omega$ everywhere, so the cross product vanishes.` },
            { text: 'Only the two coordinate axes', feedback: S`The arrow $\mathbf v$ at $25^\circ$ is on neither axis, and $A\mathbf v$ lies on the same line.` },
            { text: 'No direction', feedback: S`$A\mathbf v$ never leaves the line of $\mathbf v$.` }
          ]
        },
        reveal: S`The terms $(I_3 - I_2)\omega_2\omega_3$ vanish, and each equation becomes $I\dot\omega_i = \tau_i$. That is the familiar law for a fixed axis.`,
        tests: [
          { name: 'Units', result: S`$I\omega^2$ is $\mathrm{kg\,m^2/s^2}$, a torque.` },
          { name: 'Zero spin', result: S`$\boldsymbol\omega = 0$ leaves $I_i\dot\omega_i = \tau_i$: a torque starts the spin.` }
        ]
      },
      {
        type: 'check', id: 'satellite',
        title: 'Spin a satellite',
        body: S`A spacecraft has principal moments $5$, $8$ and $12$ $\mathrm{kg\,m^2}$. No torque acts.`,
        question: 'About which axes does a small wobble stay small?',
        answer: {
          kind: 'multi',
          options: [
            { text: S`The axis with $5$`, correct: true, feedback: S`The smallest moment: the growth factor is negative.` },
            { text: S`The axis with $8$`, feedback: S`This is the middle moment, where a wobble grows.` },
            { text: S`The axis with $12$`, correct: true, feedback: S`The largest moment: the factor is negative here too.` }
          ]
        },
        reveal: S`Both extreme axes are stable in an ideal rigid body. A real craft that loses energy inside drifts toward the largest moment, which this model leaves out.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Tell when $\mathbf L$ and $\boldsymbol\omega$ part ways, using principal axes.`,
          S`Write Euler's equations from the turning-frame derivative.`,
          'Predict which axis of a free body holds, and which one flips.'
        ]
      }
    ]
  });

  register('canonical-transformations', {
    objective: S`Test whether a change of phase-space coordinates keeps Hamiltonian structure, and build one from a generating function.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'repair',
        title: 'Keep the area',
        body: S`The first patch holds states $(q,p)$. New coordinates use $Q = 2q$ and $P = cp$. Choose $c$ so the patch keeps its area.`,
        figure: { widget: 'mech.canonical-map', params: { map: 'stretch', c: 1 }, controls: ['c'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'repair' }, prompt: 'Restore the original area.' },
        reveal: S`The width doubles, so the height must halve: $c = \tfrac12$. The area of a patch in the $(q,p)$ plane has units of action, J s.`
      },
      {
        type: 'predict', id: 'bend',
        title: 'Bend the plane',
        body: S`The second plane still shows the stretch you just made. Now use $Q = q$ and $P = p + q^2/2$ instead, which bends the patch.`,
        question: 'How does the area of the bent patch compare with the original?',
        figure: { widget: 'mech.canonical-map', params: { map: 'stretch', c: 0.5 }, controls: [], readout: false },
        then: { set: { map: 'bend' }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays the same', correct: true, feedback: S`Each vertical strip only slides up, so no strip changes length or width.` },
            { text: 'It grows', feedback: S`Bending changes the outline. It does not lengthen any vertical strip.` },
            { text: 'It shrinks', feedback: S`A shift in $p$ by a function of $q$ moves strips without squeezing them.` }
          ]
        },
        reveal: S`Shape and area are different things. A shear keeps area, however curved the result looks.`
      },
      {
        type: 'idea', id: 'bracket',
        title: 'The local area factor',
        body: S`The Poisson bracket $\{Q,P\} = Q_qP_p - Q_pP_q$ is the factor by which a tiny patch changes its area. A minus sign would mean a mirror flip. Subscripts mean partial derivatives.`,
        figure: { widget: 'mech.canonical-map', params: { map: 'bend' }, controls: ['t'], readout: true }
      },
      {
        type: 'define', id: 'canonical',
        title: 'Canonical map',
        term: 'Canonical transformation in one degree of freedom',
        symbol: S`$\{Q,P\}_{q,p} = 1$`,
        statement: S`A smooth invertible map $(q,p)\mapsto(Q,P)$ with $\{Q,P\}=1$. It keeps the form of Hamilton's equations.`,
        hypotheses: [
          S`One degree of freedom. More of them need every bracket $\{Q_i,P_j\}$, $\{Q_i,Q_j\}$, $\{P_i,P_j\}$.`,
          'The map is differentiable and has an inverse on its domain.',
          S`The bracket equals $1$ at every point of that domain.`
        ]
      },
      {
        type: 'check', id: 'cube',
        title: 'Find the partner',
        body: S`Take $Q = q^3/3$ on the region $q > 0$. You need a momentum that keeps the bracket equal to $1$.`,
        question: 'Choose the new momentum.',
        answer: {
          kind: 'slots',
          template: S`$P =$ {0}`,
          tiles: [S`$p/q^2$`, S`$pq^2$`, S`$p/q$`, S`$p/(3q^2)$`],
          solution: [S`$p/q^2$`],
          feedback: {
            '0:$pq^2$': S`Then $\{Q,P\} = q^2 \cdot q^2 = q^4$. The area factor must be $1$.`,
            '0:$p/q$': S`Then $\{Q,P\} = q^2/q = q$, which changes from place to place.`,
            '0:$p/(3q^2)$': S`Then $\{Q,P\} = 1/3$. The derivative of $q^3/3$ is $q^2$, with no factor $3$.`
          }
        },
        reveal: S`$Q_q = q^2$ and $P_p = 1/q^2$, so their product is $1$. $P$ scales momentum down by the same factor that $Q$ stretches position.`
      },
      {
        type: 'counterexample', id: 'lucky',
        claim: 'If one patch keeps its area, the map is canonical.',
        title: 'Find a lucky spot',
        body: S`The radius map sends a state to its angle and its distance $r$. Drag the patch to where its area stays the same.`,
        figure: { widget: 'mech.canonical-map', params: { map: 'radius', q: 1.1, p: 0.7 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'lucky' }, prompt: 'Make the new area equal the old one.' },
        reveal: S`The bracket is $1/r$, so it equals $1$ only where $r = 1$. Everywhere else the map stretches or shrinks areas.`,
        drops: S`The bracket must equal $1$ everywhere. One good patch proves nothing.`
      },
      {
        type: 'derive', id: 'generate',
        title: 'Build maps from one function',
        body: S`Pick a function $F_2(q,P)$ of the old position and new momentum, with $\partial^2F_2/\partial q\,\partial P \ne 0$.`,
        steps: [
          { tex: S`p = \frac{\partial F_2}{\partial q}, \qquad Q = \frac{\partial F_2}{\partial P}`, why: 'This is the definition of the transformation that $F_2$ generates.' },
          { ask: 'Differentiate each rule once more. What do the two results share?', tex: S`\left.\frac{\partial p}{\partial P}\right|_q = F_{qP} = \left.\frac{\partial Q}{\partial q}\right|_P`, why: 'Mixed partial derivatives are equal for a smooth function.' },
          { text: S`Solve $p = \partial F_2/\partial q$ for $P(q,p)$, so that $\partial P/\partial p = 1/F_{qP}$.`, why: S`Inversion is possible because $F_{qP} \ne 0$.` },
          { tex: S`\{Q,P\} = \left.\frac{\partial Q}{\partial q}\right|_P \frac{\partial P}{\partial p} = F_{qP}\cdot\frac{1}{F_{qP}} = 1`, why: 'The part of $Q$ that depends on $P$ drops out of the bracket.' }
        ]
      },
      {
        type: 'check', id: 'two-q-p',
        title: 'Read a generator',
        body: S`Apply the rules $p = \partial F_2/\partial q$ and $Q = \partial F_2/\partial P$.`,
        question: S`Which map does $F_2 = 2qP$ generate?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$Q = 2q,\ P = p/2$`, correct: true, feedback: S`$p = 2P$ and $Q = 2q$.` },
            { text: S`$Q = 2q,\ P = 2p$`, feedback: S`$p = \partial F_2/\partial q = 2P$, so $P = p/2$.` },
            { text: S`$Q = q/2,\ P = 2p$`, feedback: S`$Q = \partial F_2/\partial P = 2q$.` }
          ]
        },
        reveal: S`This is the stretch from the first card with $c = \tfrac12$. The generator keeps the area automatically.`
      },
      {
        type: 'check', id: 'moving',
        title: 'Change frames with time',
        body: S`If $F_2$ depends on time, the new Hamiltonian is $K = H + \partial F_2/\partial t$. Take $F_2 = (q - ut)P$ and $H = p^2/2$, with mass $1$.`,
        question: S`With $u = 3$ and $P = 4$ (SI units), what is $K$ in joules?`,
        answer: {
          kind: 'number', accept: [-4], tolerance: 0, unit: 'J', verify: () => 4 * 4 / 2 - 3 * 4,
          feedback: {
            8: S`That is $H$ alone. A moving coordinate adds $\partial F_2/\partial t = -uP$.`,
            20: S`The sign: $\partial F_2/\partial t = -uP$.`
          }
        },
        reveal: S`$p = P$ and $Q = q - ut$. So $K = P^2/2 - uP = 8 - 12 = -4$ J. The value changes because the coordinates move.`
      },
      {
        type: 'predict', id: 'flow',
        title: 'Time itself moves states',
        body: S`A crowd of pendulums with no drag. The patch in the plane of angle and momentum will move and stretch.`,
        question: 'What happens to its area after three seconds?',
        figure: { widget: 'mech.phase-flow', params: { drag: 0 }, controls: [], readout: false },
        then: { set: { t: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Unchanged', correct: true, feedback: S`Hamiltonian motion maps states canonically, so areas stay fixed.` },
            { text: 'Larger, since it stretches', feedback: S`Stretching in one direction comes with thinning in the other.` },
            { text: 'Smaller, since it folds', feedback: S`Folding overlaps nothing in exact Hamiltonian motion. Two states never merge.` }
          ]
        },
        reveal: S`This is Liouville's theorem. The map from initial states to states at time $t$ is canonical.`
      },
      {
        type: 'discover', id: 'drag',
        title: 'Add friction',
        body: S`Drag adds a force that Hamilton's equations here do not contain. Choose drag and time to halve the patch area.`,
        figure: { widget: 'mech.phase-flow', params: { drag: 0.2 }, controls: ['t', 'drag'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: 'Halve the area.' },
        reveal: S`The area falls as $e^{-\gamma t}$ for drag rate $\gamma$, so it halves when $\gamma t = \ln 2$. This flow is not canonical.`
      },
      {
        type: 'discover', id: 'straighten',
        title: 'Straighten the circle',
        body: S`An oscillator draws circles. Choose coordinates that keep area and turn the circle into a straight line.`,
        figure: { widget: 'mech.canonical-map', params: { map: 'stretch', c: 0.5 }, controls: ['map'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'straight' }, prompt: 'Find the map that does both.' },
        reveal: S`The action map uses the angle as $Q$ and $(q^2+p^2)/2$ as $P$. Then $P$ stays fixed while $Q$ advances steadily. The next lesson builds on this.`
      },
      {
        type: 'limits', id: 'pair-units',
        title: 'Check the units of a pair',
        body: S`An angle is a pure number. Suppose it serves as the new coordinate $Q$ of a canonical map.`,
        question: S`What units must its partner $P$ carry?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'J s, like an action', correct: true, feedback: S`$\{Q,P\} = 1$ makes $QP$ carry the units of $qp$: meters times kg m/s, which is J s.` },
            { text: 'kg m/s, like a momentum', feedback: S`That fits a position in meters. Here $Q$ has no units, so $P$ must make up for the meters.` },
            { text: 'No units, like the angle', feedback: S`Then $QP$ would be a pure number, while $qp$ carries J s.` }
          ]
        },
        reveal: S`The partner of an angle is an action. For a rotating body it is the angular momentum, which also carries J s.`,
        tests: [
          { name: 'Trade places', result: S`$Q = p$, $P = -q$ gives $\{Q,P\} = 1$, so the two roles can swap.` },
          { name: 'Double both', result: S`$Q = 2q$, $P = 2p$ gives $\{Q,P\} = 4$. That map is not canonical.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Test a coordinate change with $\{Q,P\} = 1$ and check its domain.`,
          S`Read a map from $F_2$, adding $\partial F_2/\partial t$ when it moves.`,
          'Say why Hamiltonian time evolution keeps phase-space area, and why drag does not.',
          S`Test a new pair by its units: $QP$ carries J s.`
        ]
      }
    ]
  });

  register('hamilton-jacobi-actions', {
    objective: S`Read a motion from a single action function, and describe a periodic orbit with an action variable and a steady angle.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'double-energy',
        title: 'Give an oscillator more energy',
        body: S`A mass on a spring traces a closed curve in the plane of position $q$ and momentum $p$. Now its energy doubles.`,
        question: 'What happens to the area inside the curve?',
        figure: { widget: 'lab.phase-space', params: { system: 'spring', q0: 1, p0: 0 }, controls: [], readout: false },
        then: { set: { q0: 1.4142135623730951 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It doubles', correct: true, feedback: S`Each radius grows by $\sqrt2$, and area grows by the square of that.` },
            { text: 'It grows fourfold', feedback: S`Fourfold area needs radii twice as large. Energy goes as radius squared, so the radii grow by $\sqrt2$.` },
            { text: S`It grows by $\sqrt2$`, feedback: S`That is how one radius grows. Area uses two of them.` },
            { text: 'It stays the same', feedback: S`A larger swing reaches farther in both position and momentum.` }
          ]
        },
        reveal: S`Area and energy rise together. For a given spring the ratio of the two is fixed.`
      },
      {
        type: 'define', id: 'action',
        title: 'Name the area',
        term: 'Action variable',
        symbol: S`$J = \frac{1}{2\pi}\oint p\,dq$`,
        statement: S`The area inside a closed orbit divided by $2\pi$, taken once around in the direction of motion. Units are J s.`,
        hypotheses: ['One degree of freedom.', 'The motion is periodic and the orbit closes.', 'The Hamiltonian does not depend on time.'],
        figure: { widget: 'lab.phase-space', params: { system: 'spring', q0: 1.4, p0: 0 }, controls: [], readout: false }
      },
      {
        type: 'check', id: 'oscillator-j',
        title: 'Compute an action',
        body: S`A harmonic oscillator has $J = E/\omega$. Here $m = 1$ kg, $k = 4$ N/m, and $E = 0.5$ J.`,
        question: S`What is $J$, in J s?`,
        answer: {
          kind: 'number', accept: [0.25], tolerance: 0.001, unit: 'J s', verify: () => 0.5 / Math.sqrt(4 / 1),
          feedback: {
            0.125: S`That divides by $k$. The frequency is $\omega = \sqrt{k/m} = 2$ rad/s.`,
            1: S`That multiplies by $\omega$. Divide by it.`,
            1.571: S`That is the area inside the orbit. Divide the area by $2\pi$.`
          }
        },
        reveal: S`$\omega = 2$ rad/s, so $J = 0.5/2 = 0.25$ J s. The area is $2\pi J$.`
      },
      {
        type: 'discover', id: 'angle',
        title: 'Turn the orbit into a line',
        body: S`With $m = k = 1$, this map sends each state to its angle $\theta$ and to $J = (q^2+p^2)/2$. Swing the patch half way around its circle.`,
        figure: { widget: 'mech.canonical-map', params: { map: 'action', q: 0, p: 1.2, t: 0 }, controls: ['t', { type: 'slider', key: 't', label: 'Time' }], readout: false },
        answer: { kind: 'manipulate', goal: { state: 't', near: 3.14, tolerance: 0.35 }, solution: { t: 3.14159 }, prompt: 'Stop the patch about half way around.' },
        hint: S`Press the button again to stop. Half a turn takes $\pi \approx 3.1$ seconds here.`,
        reveal: S`$J$ stays put and $\theta$ advances at the steady rate $\omega = \partial H/\partial J$. Every periodic orbit of one degree of freedom can be described this way, away from fixed points and separatrices.`
      },
      {
        type: 'discover', id: 'least',
        title: 'Find the action of the real path',
        body: S`A ball is thrown up and returns. Bend the trial path until its action, $\int (K - U)\,dt$, is smallest.`,
        figure: { widget: 'mech.action-paths', params: { mode: 'throw' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'least' }, prompt: 'Make the action as small as it can be.' },
        reveal: S`The least value belongs to the real parabola. Its action, seen as a function of where and when the path ends, is the principal function $S(q,t)$.`
      },
      {
        type: 'derive', id: 'hj',
        title: 'What the action must obey',
        body: S`Let $S(q,t)$ be the action of the real path from a fixed start to position $q$ at time $t$.`,
        steps: [
          { tex: S`dS = p\,dq - H\,dt`, why: 'Move the end point of a real path. The change in action comes only from the end.' },
          { ask: 'Read the two partial derivatives from this line.', tex: S`\frac{\partial S}{\partial q} = p, \qquad \frac{\partial S}{\partial t} = -H`, why: S`$dS$ is the sum of the partial derivatives times $dq$ and $dt$.` },
          { tex: S`\frac{\partial S}{\partial t} + H\!\left(q, \frac{\partial S}{\partial q}, t\right) = 0`, why: S`Replace $p$ inside $H$ by $\partial S/\partial q$.` },
          { text: S`A solution with a free constant $\alpha$ gives the motion: $\partial S/\partial \alpha$ stays constant.`, why: S`Use $S$ as a generating function. The new Hamiltonian $H + \partial S/\partial t$ is zero, so the new coordinate $\partial S/\partial\alpha$ does not move.` }
        ]
      },
      {
        type: 'check', id: 'free-particle',
        title: 'Differentiate a solution',
        body: S`For a free particle, $S = p_0q - p_0^2t/(2m)$, with a constant $p_0$.`,
        question: 'Fill in the derivatives.',
        answer: {
          kind: 'slots',
          template: S`$\partial S/\partial q =$ {0}, $\partial S/\partial p_0 =$ {1}`,
          tiles: [S`$p_0$`, S`$q - p_0t/m$`, S`$-p_0^2/(2m)$`, S`$q + p_0t/m$`],
          solution: [S`$p_0$`, S`$q - p_0t/m$`],
          feedback: {
            '0:$-p_0^2/(2m)$': S`That is $\partial S/\partial t$, the negative of the energy.`,
            '1:$q + p_0t/m$': S`Differentiating $-p_0^2t/(2m)$ gives $-p_0t/m$.`,
            '1:$p_0$': S`The derivative in $p_0$ brings down $q$ and also differentiates $p_0^2$.`
          }
        },
        reveal: S`Setting $\partial S/\partial p_0 = \beta$, a constant, gives $q = \beta + p_0 t/m$: uniform motion.`
      },
      {
        type: 'check', id: 'where',
        title: 'Follow the particle',
        body: S`The free particle keeps $\partial S/\partial p_0 = q - p_0t/m$ at a constant value $\beta$. Use $m = 0.5$ kg, $p_0 = 3$ kg m/s, and $\beta = 2$ m.`,
        question: S`Where is the particle at $t = 4$ s, in meters?`,
        answer: {
          kind: 'number', accept: [26], tolerance: 0, unit: 'm', verify: () => 2 + 3 * 4 / 0.5,
          feedback: {
            14: S`The speed is $p_0/m = 6$ m/s, not $p_0$.`,
            24: S`Add the starting constant $\beta = 2$ m.`,
            '-22': S`$\beta = q - p_0t/m$, so $q = \beta + p_0t/m$.`
          }
        },
        reveal: S`$q = 2 + 6 \cdot 4 = 26$ m. The two constants $\beta$ and $p_0$ come from the initial conditions.`
      },
      {
        type: 'counterexample', id: 'pendulum',
        claim: 'The frequency of a periodic motion is the same at every energy.',
        title: 'Swing wide',
        body: S`The simple formula gives one period for every width. Find a release angle where that fails by at least a factor of two.`,
        figure: { widget: 'field.pendulum-period', params: { amp: 60 }, controls: ['amp'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'double' }, prompt: 'At least double the period.' },
        reveal: S`A pendulum is not harmonic: its frequency $\partial H/\partial J$ falls as the swing grows. The simple formula holds for small swings only.`,
        drops: 'One frequency for every energy needs a harmonic well or another special shape. Small swings of a pendulum come close.'
      },
      {
        type: 'limits', id: 'bottom',
        title: 'Shrink the orbit',
        body: S`Let the energy of an oscillator fall to zero.`,
        question: S`What happens to its action $J$ and its angle $\theta$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$J \to 0$ and the angle loses meaning`, correct: true, feedback: 'At a single point there is no direction to measure an angle from.' },
            { text: S`$J \to 0$ and the angle becomes zero`, feedback: 'Any angle could be approached, depending on the direction of approach.' },
            { text: S`$J$ stays fixed and the angle stops`, feedback: S`$J = E/\omega$, so it falls with the energy.` }
          ]
        },
        reveal: S`The angle chart is singular at the fixed point. The $(q,p)$ coordinates remain perfectly good there.`,
        tests: [
          { name: 'Units', result: S`$E/\omega$ is $\mathrm{J/s^{-1}}$, that is J s, like $p\,dq$.` },
          { name: 'Quantum', result: 'A classical action is not automatically quantized. That needs added quantum rules.' }
        ]
      },
      {
        type: 'check', id: 'method',
        title: 'Run the method',
        question: 'Put the Hamilton-Jacobi method in order.',
        answer: {
          kind: 'order',
          items: [
            S`Write $H(q,p,t)$.`,
            S`Replace $p$ by $\partial S/\partial q$ and write the equation.`,
            S`Solve it for $S$ with a constant $\alpha$.`,
            S`Set $\partial S/\partial\alpha = \beta$ and solve for $q(t)$.`,
            S`Fix $\alpha$ and $\beta$ from the initial conditions.`
          ],
          feedback: {
            0: 'The equation is built from the Hamiltonian, so write that first.',
            1: S`You need the equation before you can solve for $S$.`,
            2: S`$\partial S/\partial\alpha$ requires the solution with its constant.`,
            3: 'Initial data are applied to the general solution, at the end.'
          }
        },
        reveal: 'One function carries the whole family of trajectories. A single solution may cover only part of the space, up to where trajectories cross.'
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Get $J = \frac{1}{2\pi}\oint p\,dq$ from the area of an orbit.`,
          S`Check that $\partial S/\partial t + H = 0$ and read $q(t)$ from $\partial S/\partial\alpha$.`,
          'Say why the period of a pendulum depends on its energy while that of an oscillator does not.'
        ]
      }
    ]
  });

  register('central-force-scattering', {
    objective: S`Connect the aim of one particle to its deflection, and the aim of a beam to a cross section.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'corner',
        title: 'Turn it through a corner',
        body: S`A fixed center repels a particle, which has the potential energy $V = \kappa/r$ at distance $r$. Drag the blue point on the left until the particle leaves at right angles to its start.`,
        figure: { widget: 'mech.scattering', params: { b: 1.8, E: 2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'right' }, prompt: 'Aim for a right-angle turn.' },
        reveal: S`The sideways offset without the force is the impact parameter $b$. Here $\kappa = 2$ J m and $E = 2$ J, and $b = 0.5$ m turns the path by $90^\circ$.`
      },
      {
        type: 'predict', id: 'faster',
        title: 'Shoot harder',
        body: S`The aim stays at $b = 1$ m. The energy rises from $1$ J to $3$ J.`,
        question: 'What happens to the turning angle?',
        figure: { widget: 'mech.scattering', params: { b: 1, E: 1 }, controls: [], readout: false },
        then: { set: { E: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It gets smaller', correct: true, feedback: S`A faster particle spends less time in the force, so its momentum changes less.` },
            { text: 'It gets larger', feedback: S`A faster particle passes quickly. The push has less time to act on a bigger momentum.` },
            { text: 'It stays the same', feedback: S`The aim is the same, but the speed differs, and so does the deflection.` }
          ]
        },
        reveal: S`At fixed $b$, a more energetic particle is harder to turn.`
      },
      {
        type: 'idea', id: 'conserve',
        title: 'Two numbers stay fixed',
        body: S`A central force has no torque about the center, so the angular momentum $L = \mu v b$ is constant. Here $\mu$ is the mass of the particle, and $v$ is its speed far away. Energy is constant too. Press Shoot and watch.`,
        figure: { widget: 'mech.scattering', params: { b: 1, E: 2 }, controls: ['clock'], readout: true }
      },
      {
        type: 'check', id: 'momentum',
        title: 'Two bodies, one relative motion',
        body: S`Two $2$ kg bodies approach with relative speed $3$ m/s and impact parameter $0.5$ m. Use the reduced mass $\mu = m_1m_2/(m_1+m_2)$.`,
        question: S`What is $L$, in $\mathrm{kg\,m^2/s}$?`,
        answer: {
          kind: 'number', accept: [1.5], tolerance: 0, unit: 'kg m²/s', verify: () => (2 * 2 / (2 + 2)) * 3 * 0.5,
          feedback: {
            3: S`That uses one full mass. The reduced mass is $1$ kg.`,
            6: S`That uses the total mass. Use $\mu = 1$ kg.`
          }
        },
        reveal: S`$\mu = 1$ kg, so $L = 1 \cdot 3 \cdot 0.5 = 1.5\ \mathrm{kg\,m^2/s}$.`
      },
      {
        type: 'derive', id: 'angle',
        title: 'Where the angle comes from',
        body: S`Let $\chi$ be the deflection angle. The speed far away is $v$ before and after.`,
        steps: [
          { tex: S`\Delta p = 2\mu v \sin\frac{\chi}{2}`, why: 'The momentum keeps its size and turns by χ.' },
          { ask: S`Which direction does the momentum change point, and how large is the push along it?`, tex: S`\Delta p = \int \frac{\kappa}{r^2}\cos\varphi\,dt`, why: S`By symmetry the change points along the axis of the path. $\varphi$ is measured from it.` },
          { tex: S`dt = \frac{r^2\,d\varphi}{vb}`, why: S`Angular momentum gives $\mu r^2\dot\varphi = \mu v b$.` },
          { tex: S`\Delta p = \frac{\kappa}{vb}\int_{-(\pi-\chi)/2}^{(\pi-\chi)/2}\cos\varphi\,d\varphi = \frac{2\kappa}{vb}\cos\frac{\chi}{2}`, why: 'The factors of r cancel, which is special to the inverse-square force.' },
          { tex: S`\tan\frac{\chi}{2} = \frac{\kappa}{\mu v^2 b} = \frac{\kappa}{2Eb}`, why: S`Set the two forms of $\Delta p$ equal and use $E = \mu v^2/2$.` }
        ]
      },
      {
        type: 'check', id: 'estimate-angle',
        title: 'Predict a deflection',
        body: S`Take $\kappa = 2$ J m, $E = 1$ J, and $b = 2$ m.`,
        question: S`About what is $\chi$, in degrees?`,
        answer: { kind: 'estimate', min: 0, max: 180, step: 1, value: 53, tolerance: 6, unit: '°', verify: () => 2 * Math.atan(2 / (2 * 1 * 2)) * 180 / Math.PI },
        hint: S`Find $\tan(\chi/2)$ first.`,
        reveal: S`$\tan(\chi/2) = 0.5$, so $\chi = 2 \times 26.6^\circ \approx 53^\circ$.`
      },
      {
        type: 'define', id: 'cross',
        title: 'Count a whole beam',
        term: 'Differential cross section',
        symbol: S`$\dfrac{d\sigma}{d\Omega} = \dfrac{b}{\sin\chi}\left|\dfrac{db}{d\chi}\right|$`,
        statement: S`Area of the incoming beam that scatters into a small solid angle, per unit solid angle.`,
        hypotheses: ['The beam is uniform and much wider than the region that matters.', 'The force is central, so the pattern is symmetric around the beam.', S`Each angle comes from one value of $b$.`]
      },
      {
        type: 'discover', id: 'ninth',
        title: 'Throw back one ninth',
        body: S`A beam of particles has radius $3$ m. Those aimed inside the small green disk turn past $90^\circ$. Change the energy until that disk holds one ninth of the beam.`,
        figure: { widget: 'mech.scattering', params: { b: 1.5, E: 2 }, controls: ['E'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'ninth' }, prompt: 'Throw back one ninth of the beam.' },
        reveal: S`One ninth of the area needs a disk of one third the radius, $1$ m. With $\kappa = 2$ J m that is $E = 1$ J.`
      },
      {
        type: 'check', id: 'back-area',
        title: 'Area that bounces back',
        body: S`Take $\kappa = 2$ J m and $E = 2$ J. Particles turn by more than $90^\circ$ when $b < \kappa/(2E)$.`,
        question: S`What is the cross section for turning by more than $90^\circ$, in $\mathrm{m^2}$?`,
        figure: { widget: 'mech.scattering', params: { b: 0.5, E: 2 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'number', accept: [0.785], tolerance: 0.005, unit: 'm²', verify: () => Math.PI * (2 / (2 * 2)) ** 2,
          feedback: {
            0.5: S`That is the radius. The cross section is the area of the disk.`,
            3.14: S`The radius is $\kappa/(2E) = 0.5$ m, not $1$ m.`
          }
        },
        reveal: S`$\sigma = \pi (0.5)^2 \approx 0.785\ \mathrm{m^2}$.`
      },
      {
        type: 'derive', id: 'rutherford',
        title: 'The Rutherford formula',
        body: S`Turn the aim of one particle into a count for a whole beam. Start from $\tan(\chi/2) = \kappa/(2Eb)$.`,
        steps: [
          { tex: S`b(\chi) = \frac{\kappa}{2E}\cot\frac{\chi}{2}`, why: 'Invert the deflection formula.' },
          { tex: S`\left|\frac{db}{d\chi}\right| = \frac{\kappa}{4E\sin^2(\chi/2)}`, why: S`Differentiate the cotangent.` },
          { ask: 'Insert both into the definition.', tex: S`\frac{d\sigma}{d\Omega} = \frac{\kappa^2}{16E^2\sin^4(\chi/2)}`, why: S`Use $\sin\chi = 2\sin(\chi/2)\cos(\chi/2)$.` }
        ]
      },
      {
        type: 'check', id: 'closest',
        title: 'Aim straight at a nucleus',
        body: S`An alpha particle with $E = 5$ MeV flies straight at a gold nucleus, so $b = 0$. For this pair $\kappa = 228$ MeV fm, with $1$ fm $= 10^{-15}$ m. Treat the nucleus as fixed.`,
        question: 'How close does it get to the center, in fm?',
        answer: {
          kind: 'number', accept: [45.6], tolerance: 0.1, unit: 'fm', verify: () => 228 / 5,
          feedback: {
            1140: S`That multiplies, and the units come out wrong. Set the whole energy equal to $\kappa/r$.`,
            22.8: S`That is $\kappa/(2E)$, the aim for a right-angle turn. Head on, the particle stops where $\kappa/r = E$.`
          }
        },
        hint: 'At the nearest point the particle stands still for an instant. All its energy is potential.',
        reveal: S`$r = \kappa/E = 228/5 = 45.6$ fm. The gold nucleus has a radius near $7$ fm, so the particle turns back well outside it.`
      },
      {
        type: 'counterexample', id: 'infinite',
        claim: 'A total cross section is always a finite area.',
        title: 'Count the tiny deflections',
        body: S`For $\kappa/r$, the area that turns by more than $\chi_0$ is $\pi\,(\kappa/2E)^2\cot^2(\chi_0/2)$.`,
        question: S`What happens to this area as $\chi_0$, the smallest turn you count, goes to zero?`,
        figure: { widget: 'mech.scattering', params: { b: 2.8, E: 2 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It grows without bound', correct: true, feedback: S`$\cot(\chi_0/2) \approx 2/\chi_0$, so the area grows as $1/\chi_0^2$.` },
            { text: S`It settles at $\pi(\kappa/2E)^2$`, feedback: S`That is the area for turns past $90^\circ$. Smaller angles keep adding more.` },
            { text: 'It falls to zero', feedback: S`A smaller $\chi_0$ counts more particles, so the area grows.` }
          ]
        },
        reveal: S`Every particle turns a little, however far away it passes. A detector cannot resolve the smallest angles, so it reports a finite area for turns past its own $\chi_0$.`,
        drops: 'In classical mechanics, a finite total cross section needs a force that ends at some distance.'
      },
      {
        type: 'limits', id: 'back-limit',
        title: 'Check the units and ends',
        body: S`Test $\tan(\chi/2) = \kappa/(2Eb)$.`,
        question: S`What units must $\kappa/E$ carry for the right side to be a pure number?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'Meters', correct: true, feedback: S`$\kappa$ is J m and $E$ is J, so the ratio is a length that cancels $b$.` },
            { text: 'Joules', feedback: S`$\kappa$ carries J m and $E$ carries J, so joules cancel.` },
            { text: 'No units', feedback: S`Then dividing by $b$ would leave inverse meters.` }
          ]
        },
        reveal: S`The single length $\kappa/(2E)$ sets the scale of the whole pattern.`,
        tests: [
          { name: 'Head on', result: S`$b \to 0$ gives $\chi \to \pi$: the particle comes straight back.` },
          { name: 'Far miss', result: S`$b \to \infty$ gives $\chi \to 0$.` },
          { name: 'Attraction', result: S`$\kappa < 0$ makes $\chi$ negative: the path turns toward the center by the same angle.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Use $L$ and $E$ to get $\tan(\chi/2) = \kappa/(2Eb)$.`,
          'Turn an impact-parameter area into a cross section, with its units.',
          'Say why the ideal long-range total cross section diverges.'
        ]
      }
    ]
  });

})();
