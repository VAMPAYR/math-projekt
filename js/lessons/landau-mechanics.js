/* Card lessons for the module "landau-mechanics". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-mechanics', topicId, spec);

  register('mechanics-models-newton', {
    objective: S`Choose a body, a frame, and a force model, then solve Newton's law and test the answer.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'edge',
        title: 'Tip the ramp',
        body: S`Drag the top of the ramp upward. Stop just before the block starts to slip. Do not pull on it.`,
        figure: { widget: 'mech.forces', controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'edge' }, prompt: 'Raise the slope until the block is just about to slip.' },
        reveal: S`The block rests, so the forces add to zero. Friction supplies what rest needs, up to a limit $\mu_s N$. Here $N$ is the push of the ramp on the block, and $\mu_s$ is the friction coefficient of the two surfaces. With $\mu_s = 0.5$ the block slips near $26.6^\circ$, where $\tan\theta = 0.5$ for the slope angle $\theta$.`
      },
      {
        type: 'predict', id: 'heavier',
        title: 'Load the block',
        body: S`This block rests on a $25^\circ$ slope. Now its mass grows from $2$ kg to $3$ kg.`,
        question: 'What happens?',
        figure: { widget: 'mech.forces', params: { angle: 25 }, controls: [], readout: false, locked: true },
        then: { set: { mass: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It rests, just as safely', correct: true, feedback: S`The downhill pull and the friction limit both grow in proportion to the mass.` },
            { text: 'It rests, but closer to slipping', feedback: S`More weight pulls it downhill, but the friction limit rises by the same factor. The share in use stays the same.` },
            { text: 'It slides, being heavier', feedback: S`A heavier block pulls harder downhill, but it also presses harder, which raises the friction limit by the same factor.` }
          ]
        },
        reveal: S`On a slope of angle $\theta$, the downhill pull is $mg\sin\theta$ and the friction limit is $\mu_s mg\cos\theta$. Both carry one factor of $m$, so it cancels.`
      },
      {
        type: 'idea', id: 'model',
        title: 'Name the model first',
        body: S`Pick one body: the block. List only the forces on it: weight, the normal push of the ramp, and friction. Assume a point mass, a rigid ramp, and no air drag. The friction law is an experimental rule, good for many dry surfaces, and it can fail.`,
        figure: { widget: 'mech.forces', params: { angle: 25 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'check', id: 'components',
        title: 'Split the weight',
        body: S`Take axes along and across the slope. The angle of the slope is $\theta$, and the block stays on the surface.`,
        question: 'Fill in the two forces.',
        figure: { widget: 'mech.forces', params: { angle: 25 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'slots',
          template: S`Downhill part of the weight: {0}. Normal force: {1}.`,
          tiles: [S`$mg\sin\theta$`, S`$mg\cos\theta$`, S`$mg\tan\theta$`, S`$mg$`],
          solution: [S`$mg\sin\theta$`, S`$mg\cos\theta$`],
          feedback: {
            '0:$mg\\cos\\theta$': S`On a flat floor, $\theta = 0$, this would drag the block sideways at full weight. Use the part that vanishes there.`,
            '1:$mg$': S`Only the part of the weight that presses into the slope is balanced by the ramp.`,
            '1:$mg\\sin\\theta$': S`On a flat floor this gives no normal force at all, and the block would sink.`,
            '0:$mg\\tan\\theta$': S`At $90^\circ$ this grows without limit, but the downhill part can never exceed the weight.`
          }
        },
        reveal: S`Across the slope nothing accelerates, so $N = mg\cos\theta$. Along it the weight pulls with $mg\sin\theta$.`
      },
      {
        type: 'check', id: 'static-friction',
        title: 'How much friction?',
        body: S`A $4$ kg block rests on a $20^\circ$ slope. Use $g = 9.81\ \mathrm{m/s^2}$ and $\mu_s = 0.5$.`,
        question: 'How large is the friction force, in newtons?',
        answer: {
          kind: 'number', accept: [13.42], tolerance: 0.05, unit: 'N', verify: () => 4 * 9.81 * Math.sin(20 * Math.PI / 180),
          feedback: {
            18.44: S`That is the limit $\mu_s N$, the most friction can give. A resting block uses only what it needs.`,
            36.87: S`That is the normal force. Friction acts along the slope.`,
            39.24: S`That is the whole weight. Only its downhill part needs balancing.`
          }
        },
        hint: 'The block rests, so friction cancels the downhill part of the weight.',
        reveal: S`$f = mg\sin 20^\circ = 39.24 \times 0.342 \approx 13.4$ N. The limit is $\mu_s mg\cos 20^\circ = 18.4$ N, so the block does rest.`
      },
      {
        type: 'discover', id: 'assist',
        title: 'Hold it without friction',
        body: S`At $35^\circ$ this block slides. Drag the point on the block to pull it up the slope, until it rests with no need for friction.`,
        figure: { widget: 'mech.forces', params: { angle: 35 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'relieve' }, prompt: S`Keep the slope at $35^\circ$ or more. Bring friction down to $0.3$ N or less.` },
        reveal: S`The pull now balances $mg\sin 35^\circ = 11.3$ N by itself. Static friction has no size of its own: it supplies what is left over. Pull harder and it turns around to point downhill.`
      },
      {
        type: 'check', id: 'partner',
        title: 'Find the partner force',
        body: S`Newton's third law: forces come in pairs on two different bodies, equal and opposite. The ramp is at rest on the ground.`,
        question: S`Which force is the partner of the block's weight?`,
        figure: { widget: 'mech.forces', params: { angle: 25 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'The block pulling the Earth upward', correct: true, feedback: S`The Earth pulls the block, so the block pulls the Earth. Same kind of force, swapped bodies.` },
            { text: 'The normal force on the block', feedback: S`Both forces act on the block, so they cannot be a pair. On a slope they are not even opposite.` },
            { text: 'Friction on the block', feedback: S`Friction comes from the ramp and acts on the block. The weight comes from the Earth.` }
          ]
        },
        reveal: S`A pair never acts on one body. That is why it never cancels inside a force diagram of one object.`
      },
      {
        type: 'discover', id: 'slide',
        title: 'Make it accelerate',
        body: S`Now friction on a moving block is $\mu_k N$ with $\mu_k = 0.35$. Tip the ramp until the block speeds up at $2\ \mathrm{m/s^2}$.`,
        figure: { widget: 'mech.forces', params: { angle: 25 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'two' }, prompt: S`Set an acceleration of $2\ \mathrm{m/s^2}$ down the slope.` },
        reveal: S`Once the block slides, $ma = mg\sin\theta - \mu_k mg\cos\theta$. The answer is close to $30.5^\circ$, and it does not depend on the mass.`
      },
      {
        type: 'define', id: 'second-law',
        title: 'The second law',
        term: "Newton's second law",
        symbol: S`$\sum \mathbf F = m\mathbf a$`,
        statement: S`The net force on a body equals its mass times the acceleration of its center of mass.`,
        hypotheses: [S`The frame is inertial: a body with no forces on it keeps a constant velocity.`, S`The mass of the chosen body stays constant.`, S`The sum contains every force that other bodies exert on this body, and nothing else.`, S`Speeds are far below the speed of light.`]
      },
      {
        type: 'counterexample', id: 'leak',
        title: 'A leaking cart',
        claim: S`Force equals the rate of change of $mv$ for any cart, whatever its mass does.`,
        body: S`A frictionless cart rolls at $3$ m/s. Sand falls out through a hole in its floor, so its mass drops. No horizontal force acts on the cart or the sand.`,
        question: 'What happens to the speed of the cart?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays at 3 m/s', correct: true, feedback: S`Each grain leaves with the cart's velocity and takes its momentum with it. Nothing pushes the cart.` },
            { text: 'It grows as the mass falls', feedback: S`That keeps $mv$ constant for the cart alone, and forgets the momentum that the sand carries away.` },
            { text: 'It falls, as momentum drains away', feedback: S`The sand takes momentum in proportion to its mass, so the momentum per kilogram stays the same.` }
          ]
        },
        reveal: S`The cart's $mv$ changes while no force acts on it. The claim fails.`,
        drops: S`The law $\mathbf F = m\mathbf a$ assumes the same matter all along. For leaking or filling bodies, count the momentum that crosses the boundary.`
      },
      {
        type: 'derive', id: 'sliding-law',
        title: 'Where the sliding law comes from',
        steps: [
          { text: S`Choose the block. Axes: $x$ down the slope, $y$ out of it.`, why: S`One motion then lies along one axis.` },
          { tex: S`N - mg\cos\theta = 0`, why: S`Second law across the slope, where the block does not accelerate.` },
          { ask: 'What is the friction force on a sliding block?', tex: S`f = \mu_k N = \mu_k mg\cos\theta`, why: S`The friction rule, an empirical law. It opposes the slide.` },
          { tex: S`ma = mg\sin\theta - f`, why: S`Second law along the slope, downhill positive.` },
          { tex: S`a = g(\sin\theta - \mu_k\cos\theta)`, why: S`Divide by $m$.` }
        ]
      },
      {
        type: 'limits', id: 'tests',
        title: 'Test the formula',
        body: S`$a = g(\sin\theta - \mu_k\cos\theta)$ describes a block sliding downhill.`,
        question: 'Which statements about it are correct?',
        answer: {
          kind: 'multi',
          options: [
            { text: S`At $\theta = 90^\circ$ it gives $a = g$.`, correct: true, feedback: S`A vertical ramp does not push on the block, so friction vanishes and the block falls freely.` },
            { text: S`With $\mu_k = 0$ it gives $g\sin\theta$.`, correct: true, feedback: S`This is the frictionless incline.` },
            { text: S`A heavier block gets a larger $a$.`, feedback: S`No mass appears. Both forces carry one factor of $m$.` },
            { text: S`A resting block on a flat floor accelerates backward.`, feedback: S`At $\theta = 0$ the formula gives $-\mu_k g$. It assumes downhill sliding, so it does not apply to a block at rest.` }
          ]
        },
        reveal: S`A formula holds only where its assumptions hold. Check the direction of sliding before you use this one.`,
        tests: [
          { name: 'Units', result: S`$\sin\theta$, $\cos\theta$, and $\mu_k$ are pure numbers, so $a$ has the units of $g$.` }
        ]
      },
      {
        type: 'check', id: 'truck',
        title: 'Brake without a slide',
        body: S`A crate stands on the flat bed of a truck, with $\mu_s = 0.4$ between them. The truck brakes on a level road. Use $g = 9.81\ \mathrm{m/s^2}$.`,
        question: S`What is the greatest braking, in $\mathrm{m/s^2}$, that does not make the crate slide?`,
        answer: {
          kind: 'number', accept: [3.92], tolerance: 0.02, unit: 'm/s²', verify: () => 0.4 * 9.81,
          feedback: {
            9.81: S`That needs a friction force as large as the weight. Here friction reaches only $0.4$ of it.`,
            0.4: S`That is $\mu_s$, a pure number. Multiply by $g$ to get an acceleration.`,
            24.5: S`That divides by $\mu_s$. A rougher bed must allow harder braking.`
          }
        },
        hint: 'Only one horizontal force acts on the crate.',
        reveal: S`Friction alone slows the crate, so $ma = f \le \mu_s mg$ and $a \le \mu_s g = 3.92\ \mathrm{m/s^2}$. The mass cancels again. Harder braking needs straps.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Name the body, list the forces on it, and state the assumptions.',
          S`Use friction as what rest needs, up to $\mu_s N$, then $\mu_k N$ once sliding.`,
          'Test a result with units, limits, and the conditions behind it.'
        ]
      }
    ]
  });

  register('mechanics-work-energy', {
    objective: S`Use work and energy to find speeds and turning points, and say when a potential exists.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'early-late',
        title: 'Push early or late?',
        body: S`A $2$ kg cart starts at $1$ m/s. It gets $6$ N over the early meters. Next run, the same force graph is mirrored, so the push comes late.`,
        question: 'How do the two final speeds compare?',
        figure: { widget: 'mech.work-area', params: { f: [6, 6, 0, 0, 0], x: 4 }, controls: [], readout: false, locked: true },
        then: { set: { f: [0, 0, 0, 6, 6] }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'They are equal', correct: true, feedback: S`Both force graphs enclose the same area, so both do the same work.` },
            { text: 'Early push ends faster', feedback: S`An early push gets the cart there sooner. The final speed depends on the work, and the areas match.` },
            { text: 'Late push ends faster', feedback: S`The times differ between the runs. Work counts distance, not time, and the areas match.` }
          ]
        },
        reveal: S`The area under force against position is the work. Each graph encloses $9$ J, so each cart ends with $1 + 9 = 10$ J of kinetic energy.`
      },
      {
        type: 'idea', id: 'theorem',
        title: 'Area becomes motion',
        body: S`The work $W = \int F\,dx$ is the signed area under the force graph. Force along the motion counts as positive. Newton's law turns it into speed: the net work equals the change in $\tfrac12 mv^2$, the kinetic energy.`,
        figure: { widget: 'mech.work-area', params: { x: 3 }, controls: ['clock'], readout: true }
      },
      {
        type: 'discover', id: 'even',
        title: 'Push, pull, break even',
        body: S`Drag the force points so the cart is pushed and pulled, then drag the cart to the end. It must arrive with its starting speed.`,
        figure: { widget: 'mech.work-area', controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'even' }, prompt: 'Use at least 2 N each way, and finish with the starting speed.' },
        reveal: S`Negative force below the axis counts as negative area. When the areas cancel, the net work is zero and the speed returns to its start.`
      },
      {
        type: 'check', id: 'final-speed',
        title: 'Find the final speed',
        body: S`A $2$ kg cart moves at $1$ m/s. The net force then does $+8$ J of work on it.`,
        question: 'What is its new speed, in m/s?',
        answer: {
          kind: 'number', accept: [3], tolerance: 0.01, unit: 'm/s', verify: () => Math.sqrt(2 * (0.5 * 2 * 1 + 8) / 2),
          feedback: {
            2.83: S`That ignores the kinetic energy the cart already had, $1$ J.`,
            9: S`$9$ J is the final kinetic energy. Solve $\tfrac12 mv^2 = 9$ J for $v$.`,
            3.83: S`Speeds do not add the way energies do. Add energies first, then take the root.`,
            4: S`That is work divided by mass. Solve $\tfrac12 mv^2 = 9$ J for $v$.`
          }
        },
        reveal: S`$K = 1 + 8 = 9$ J, and $\tfrac12(2)v^2 = 9$ gives $v = 3$ m/s.`
      },
      {
        type: 'discover', id: 'cross',
        title: 'Climb the barrier',
        body: S`A ball starts from rest on the side of the left valley. The dashed level line marks its total energy $E$. Drag the knob at the right end of this line up, until the ball can just reach the other valley.`,
        figure: { widget: 'mech.potential-well', controls: ['t', 'rewind'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'cross' }, prompt: 'Give the ball just enough energy to cross.' },
        reveal: S`The height of the curve is the potential energy $U$. The ball can be only where $U \le E$, because kinetic energy $E - U$ cannot be negative. The barrier is $3$ J.`
      },
      {
        type: 'check', id: 'turning',
        title: 'At the turnaround',
        body: S`The ball turns around where the energy line meets the curve, away from the flat points.`,
        question: 'What is true there?',
        figure: { widget: 'mech.potential-well', params: { push: 0.5 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'No kinetic energy, but a force remains', correct: true, feedback: S`$E = U$, so it stops for an instant. The slope of $U$ is not zero, so the force sends it back.` },
            { text: 'No kinetic energy and no force', feedback: S`Zero force needs a flat curve. At an ordinary turning point the curve is steep.` },
            { text: 'No potential energy', feedback: S`The potential energy is at its largest there, equal to the total.` }
          ]
        },
        reveal: S`The force is $F = -dU/dx$, the downhill direction of the curve.`
      },
      {
        type: 'define', id: 'potential',
        title: 'Potential energy',
        term: 'Conservative force in one dimension',
        symbol: S`$F(x) = -\dfrac{dU}{dx}$`,
        statement: S`A force with a potential $U$ does work $U(x_1) - U(x_2)$ from $x_1$ to $x_2$. Then $\tfrac12 mv^2 + U$ stays constant.`,
        hypotheses: [S`The force depends only on position, not on velocity or time.`, S`It is continuous on the interval.`, S`It is the only force that does work.`, S`$U$ is fixed only up to an added constant.`]
      },
      {
        type: 'counterexample', id: 'friction',
        title: 'Out and back',
        claim: S`Every force has a potential, so a round trip does zero work.`,
        body: S`A box slides $2$ m east on a floor and then $2$ m back. Friction has size $3$ N and always opposes the motion.`,
        question: 'How much work does friction do in the whole trip, in joules?',
        answer: {
          kind: 'number', accept: [-12], tolerance: 0, unit: 'J', verify: () => -3 * 2 - 3 * 2,
          feedback: {
            0: S`The displacement is zero, but friction reverses with the box. It opposes both legs.`,
            '-6': S`That counts only one leg.`,
            12: S`Friction points against the motion, so its work is negative.`
          }
        },
        reveal: S`Friction does $-12$ J on a closed path, so no function $U$ can describe it.`,
        drops: S`Friction depends on the direction of motion, not on position alone. The missing $12$ J became internal energy, mostly heat.`
      },
      {
        type: 'derive', id: 'conserve',
        title: 'Why the sum is constant',
        steps: [
          { tex: S`K = \tfrac12 mv^2`, why: S`Definition, with constant mass.` },
          { tex: S`\dfrac{dK}{dt} = mv\,\dfrac{dv}{dt} = Fv`, why: S`Chain rule, then the second law.` },
          { ask: 'How does $U(x(t))$ change in time?', tex: S`\dfrac{dU}{dt} = U'(x)\,v = -Fv`, why: S`Chain rule, then $F = -U'$.` },
          { tex: S`\dfrac{d}{dt}(K + U) = 0`, why: S`Add the two lines. The sum does not change.` }
        ]
      },
      {
        type: 'limits', id: 'zero-level',
        title: 'Move the zero',
        body: S`Add $5$ J to the potential everywhere.`,
        question: 'What changes in the motion?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Nothing that can be measured', correct: true, feedback: S`The force is the slope, and a constant has none. Total energy also rises by $5$ J.` },
            { text: 'The force grows everywhere', feedback: S`The force is $-dU/dx$. A constant drops out of the derivative.` },
            { text: 'The ball moves faster', feedback: S`Speed comes from $E - U$. Both rise by $5$ J, so their difference is unchanged.` }
          ]
        },
        reveal: S`Only differences of potential energy have physical meaning.`,
        tests: [
          { name: 'Units', result: S`A newton times a meter is a joule, the unit of $\tfrac12 mv^2$.` }
        ]
      },
      {
        type: 'check', id: 'bob-speed',
        title: 'A swinging bob',
        body: S`A $1$ m pendulum is released from $60^\circ$. No drag. Use $g = 9.81\ \mathrm{m/s^2}$.`,
        question: 'Estimate its speed at the lowest point, in m/s.',
        figure: { widget: 'mech.pendulum', params: { amp: 60 }, controls: [], readout: false, locked: true },
        answer: { kind: 'estimate', min: 0, max: 8, step: 0.1, value: 3.1, tolerance: 0.3, unit: 'm/s', verify: () => Math.sqrt(2 * 9.81 * (1 - Math.cos(Math.PI / 3))) },
        hint: S`The bob drops by $1 - \cos 60^\circ$ meters.`,
        reveal: S`The drop is $0.5$ m, so $v = \sqrt{2gh} = \sqrt{9.81} \approx 3.1$ m/s. The tension does no work: it is at right angles to the motion.`
      },
      {
        type: 'check', id: 'escape',
        title: 'Break a bond',
        body: S`This valley levels off at zero on the right, like the energy of two atoms against their distance. Raise the energy line until the ball never comes back.`,
        figure: { widget: 'mech.potential-well', params: { shape: 'pair', x: 1.8 }, controls: ['t', 'rewind'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'escape' }, prompt: 'Give the ball enough energy to leave for good.' },
        reveal: S`With $E \ge 0$ the line no longer meets the curve on the right, so nothing turns the ball around. With $E < 0$ it is bound. From rest at the bottom, freedom costs the whole depth, $5$ J. A bond between two atoms works the same way, with a depth of a few electronvolts, near $10^{-18}$ J.`
      },
      {
        type: 'check', id: 'left-over',
        title: 'Spend the energy',
        body: S`A valley is $5$ J deep and levels off at zero. A $2$ kg ball leaves the bottom with $9$ J of kinetic energy.`,
        question: S`How fast is it far away, in m/s?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0, unit: 'm/s', verify: () => Math.sqrt(2 * (9 - 5) / 2),
          feedback: {
            3: S`You used all $9$ J. The climb out of the valley costs $5$ J.`,
            4: S`That is the energy left over, in joules. Now use $\tfrac12 mv^2$.`
          }
        },
        reveal: S`After the climb $9 - 5 = 4$ J remain. Then $\tfrac12 \cdot 2 \cdot v^2 = 4$ gives $v = 2$ m/s.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read work as signed area under a force graph.',
          S`Find turning points where $E = U$, and the force as the downhill slope.`,
          'Spot forces with no potential by their round-trip work.'
        ]
      }
    ]
  });

  register('mechanics-oscillations', {
    objective: S`Turn the curvature of a potential into a frequency, and say when the small-swing model fails.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'reach',
        title: 'Set the swing size',
        body: S`Move the ball, or the energy line, so that it turns around $1.5$ m from the center.`,
        figure: { widget: 'mech.potential-well', params: { shape: 'spring', x: -0.8 }, controls: ['t', 'rewind'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'reach' }, prompt: 'Make the far turning point 1.5 m.' },
        reveal: S`With no friction, the far turning point mirrors the near one. The size of the swing, the amplitude, is set by the energy.`
      },
      {
        type: 'predict', id: 'twice-as-far',
        title: 'Start twice as far out',
        body: S`A $1$ kg ball in a spring valley starts at $x = -0.7$ m. It returns there after $\pi$ seconds. Now start it at $-1.4$ m.`,
        question: S`Where is it $\pi$ seconds after release?`,
        figure: { widget: 'mech.potential-well', params: { shape: 'spring', x: -0.7 }, controls: [], readout: false, locked: true },
        then: { set: { x: -1.4, t: 3.14159 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Back at its start again', correct: true, feedback: S`It travels twice as far and, being pushed twice as hard, twice as fast.` },
            { text: 'At the middle of the valley', feedback: S`That would mean a longer period. The force grows in proportion to distance, which makes up the extra path.` },
            { text: 'At the far side', feedback: S`That is half a period. The period does not grow or shrink here.` }
          ]
        },
        reveal: S`For a spring valley the period does not depend on the size of the swing. Among valleys with equal left and right sides, only the parabola has this property.`
      },
      {
        type: 'derive', id: 'linearize',
        title: 'Zoom in on a valley floor',
        body: S`Take a minimum at $x_0$ with $U''(x_0) > 0$. Write $\xi = x - x_0$ and keep $\xi$ small.`,
        figure: { widget: 'mech.potential-well', params: { x: -1.15 }, controls: [], readout: false, locked: true },
        steps: [
          { tex: S`U \approx U(x_0) + \tfrac12 U''(x_0)\,\xi^2`, why: S`Taylor expansion. The first-order term vanishes because $U'(x_0) = 0$.` },
          { ask: 'What force does this give?', tex: S`F \approx -U''(x_0)\,\xi`, why: S`Force is $-dU/dx$.` },
          { tex: S`m\ddot\xi = -U''(x_0)\,\xi`, why: S`Second law.` },
          { tex: S`\omega = \sqrt{U''(x_0)/m}`, why: S`Compare with $\ddot\xi + \omega^2\xi = 0$.` }
        ]
      },
      {
        type: 'check', id: 'double-well',
        title: 'Small swings at the bottom',
        body: S`A $1$ kg ball moves in $U(x) = 3(x^2 - 1)^2$ joules, with $x$ in meters.`,
        question: S`What is $\omega$ for small swings about $x = 1$, in rad/s?`,
        answer: {
          kind: 'number', accept: [4.9], tolerance: 0.05, unit: 'rad/s', verify: () => Math.sqrt(36 - 12),
          feedback: {
            24: S`That is $U''(1) = \omega^2 m$. Take the square root after dividing by $m$.`,
            3.46: S`That uses $12$ for the curvature. Differentiate twice: $U'' = 36x^2 - 12$.`,
            0: S`The value of $U$ at the minimum is zero. The frequency comes from its curvature.`
          }
        },
        hint: S`Compute $U''(x)$ and set $x = 1$.`,
        reveal: S`$U'' = 36x^2 - 12 = 24\ \mathrm{N/m}$, so $\omega = \sqrt{24} \approx 4.9$ rad/s.`
      },
      {
        type: 'define', id: 'small',
        title: 'Small oscillations',
        term: 'Linear oscillator near equilibrium',
        symbol: S`$\ddot\xi + \omega^2\xi = 0$`,
        statement: S`Near a stable equilibrium the motion is $\xi = A\cos(\omega t + \phi)$ with $\omega^2 = U''(x_0)/m$. The initial position and velocity set $A$ and $\phi$.`,
        hypotheses: [S`$U$ is smooth near $x_0$.`, S`$U'(x_0) = 0$ and $U''(x_0) > 0$.`, S`Displacements stay small.`, S`There is no friction or driving force.`]
      },
      {
        type: 'check', id: 'units',
        title: 'What the units allow',
        body: S`A spring of stiffness $k$, in N/m, moves a mass $m$. The swing has an amplitude $A$, in meters.`,
        question: 'Fill in the units.',
        answer: {
          kind: 'slots',
          template: S`$k$ is also in {0}, so $k/m$ is in {1}.`,
          tiles: [S`$\mathrm{kg/s^2}$`, S`$\mathrm{1/s^2}$`, S`$\mathrm{kg\,m/s^2}$`, S`$\mathrm{1/s}$`],
          solution: [S`$\mathrm{kg/s^2}$`, S`$\mathrm{1/s^2}$`],
          feedback: {
            '0:$\\mathrm{kg\\,m/s^2}$': S`That is one newton. The stiffness is in newtons per meter.`,
            '0:$\\mathrm{1/s^2}$': S`A newton contains a kilogram, and dividing by a meter does not remove it.`,
            '1:$\\mathrm{1/s}$': S`That is the unit of $\omega$. The square root is still to come.`
          }
        },
        reveal: S`So $\sqrt{k/m}$ is in $1/\mathrm{s}$, a rate. The amplitude is in meters, and $k$ and $m$ hold no meter that could cancel it. Units alone forbid a period that depends on $A$.`
      },
      {
        type: 'counterexample', id: 'flat-bottom',
        title: 'A very flat valley',
        claim: S`Every stable minimum gives the same period for every small swing.`,
        body: S`The valley $U = x^4$ has a minimum at $0$, but $U''(0) = 0$. The force is $-4x^3$. Release a ball from rest, then again from twice the distance.`,
        question: 'How does the period change?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It halves', correct: true, feedback: S`The distance is $2$ times as large and the pull $2^3 = 8$ times. Time squared goes as distance over acceleration, $2/8$.` },
            { text: 'It falls to a quarter', feedback: S`That is the change of $T^2$, distance over acceleration, $2/8$. Take the root.` },
            { text: 'It stays the same', feedback: S`That belongs to a parabola, where the pull grows in step with the distance. Here it grows faster.` },
            { text: 'It doubles', feedback: S`The path is longer, but the pull grows much more than the path does.` }
          ]
        },
        reveal: S`At matching points of the two swings, the distance is doubled and the acceleration is $8$ times larger, so every stretch takes half the time. The period goes as $1/A$, even for a tiny amplitude $A$.`,
        drops: S`The dropped hypothesis is $U''(x_0) > 0$. Without the quadratic term the next term rules.`
      },
      {
        type: 'discover', id: 'resonance',
        title: 'Push at the right rate',
        body: S`A damped spring cart gets a periodic push. Drag the point along the power curve.`,
        figure: { widget: 'mech.damped-driven', controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'feed' }, prompt: 'Find the push rate that feeds energy fastest.' },
        reveal: S`The best rate is the natural frequency, $2$ rad/s, with $k = 4$ N/m and $m = 1$ kg. This is resonance.`
      },
      {
        type: 'check', id: 'phase',
        title: 'Why this rate works',
        body: S`Power from a push is force times velocity. At resonance the motion is steady.`,
        question: 'How is the push timed there?',
        figure: { widget: 'mech.damped-driven', params: { w: 2 }, controls: ['t'], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'In step with the velocity', correct: true, feedback: S`Then $Fv \ge 0$ at all times, so energy only flows in.` },
            { text: 'In step with the position', feedback: S`Then the push is a quarter period out of step with the velocity, and it adds and removes equal amounts.` },
            { text: 'Against the velocity', feedback: S`That takes energy out of the cart.` }
          ]
        },
        reveal: S`At resonance the position lags the push by a quarter period. The velocity runs a quarter period ahead of the position, so it is in step with the push.`
      },
      {
        type: 'limits', id: 'big-swing',
        title: 'A swing that is not small',
        question: S`Released from $90^\circ$, how much longer is the period than for small swings?`,
        figure: { widget: 'mech.pendulum', params: { amp: 90 }, controls: ['t'], readout: false },
        answer: {
          kind: 'estimate', min: 0, max: 60, step: 1, value: 18, tolerance: 6, unit: '%',
          verify: () => { let a = 1, b = Math.cos(Math.PI / 4); for (let i = 0; i < 6; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return 100 * (1 / a - 1); }
        },
        reveal: S`About $18\%$. Because $\sin\theta < \theta$, a wide swing is pulled back more weakly than the small-angle rule says, so it takes longer.`,
        tests: [{ name: 'Small angle', result: S`At $10^\circ$ it is only $0.2\%$ longer.` }]
      },
      {
        type: 'check', id: 'floating',
        title: 'A floating cylinder',
        body: S`A $0.5$ kg cylinder floats upright in water. Its cross-section is $S = 50\ \mathrm{cm^2}$. Push it down a little and the extra buoyancy pushes back. Let go, and it bobs up and down.`,
        question: S`How long does one full bob take, in seconds?`,
        answer: {
          kind: 'number', accept: [0.63], tolerance: 0.02, unit: 's', verify: () => 2 * Math.PI / Math.sqrt(1000 * 9.81 * 0.005 / 0.5),
          feedback: {
            9.9: S`That is $\omega$ in rad/s. The period is $2\pi/\omega$.`,
            0.1: S`That is $1/\omega$. A full cycle is $2\pi$ radians.`,
            0.063: S`Check the area. One square meter holds $10^4\ \mathrm{cm^2}$, so $S = 0.005\ \mathrm{m^2}$.`
          }
        },
        hint: S`Water has the density $\rho = 1000\ \mathrm{kg/m^3}$, and $g = 9.81\ \mathrm{m/s^2}$. Pushed down by $\xi$, the cylinder gets the extra buoyancy $\rho g S\,\xi$.`,
        reveal: S`$k = \rho g S = 49\ \mathrm{N/m}$, $\omega = \sqrt{49/0.5} \approx 9.9$ rad/s, $T = 2\pi/\omega \approx 0.63$ s. Water drag and water carried along are ignored.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Turn curvature $U''$ and mass into $\omega$.`,
          'Say why a parabola has a period that ignores amplitude, and when others do not.',
          'Read resonance as a push in step with the velocity.'
        ]
      }
    ]
  });

  register('mechanics-symmetry-orbits', {
    objective: S`Use conserved momentum and angular momentum to shrink a mechanics problem to one variable.`,
    minutes: 10,
    cards: [
      {
        type: 'predict', id: 'stick',
        title: 'Two carts that stick',
        body: S`A $2$ kg cart at $2$ m/s hits a resting $1$ kg cart. They stick together.`,
        question: 'How fast do they leave?',
        figure: { widget: 'mech.collision', params: { m2: 1, u1: 2, u2: 0, e: 0, ahead: false }, controls: [], readout: false, locked: true },
        then: { set: { t: 2.6 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$4/3$ m/s`, correct: true, feedback: S`Momentum $4$ kg m/s is now shared by $3$ kg.` },
            { text: S`$2$ m/s, unchanged`, feedback: S`The same speed with more mass would mean more momentum from nowhere.` },
            { text: S`$1.63$ m/s`, feedback: S`That keeps kinetic energy, $4$ J, the same. Sticking turns part of it into heat.` }
          ]
        },
        reveal: S`The carts push on each other equally and oppositely, so their total momentum does not change.`
      },
      {
        type: 'discover', id: 'stop',
        title: 'Stop the first cart',
        body: S`In the graph, time runs upward. Change the bounce and the second mass until the first cart stops dead after the hit.`,
        figure: { widget: 'mech.collision', params: { m2: 1, u1: 2, u2: 0 }, controls: ['e', 'm2'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'stop' }, prompt: 'Make the first cart come to rest.' },
        reveal: S`The first cart stops when $e\,m_2 = 2$ kg, where $e$ is the share of closing speed that returns. Momentum always passes over intact. Kinetic energy survives only if $e = 1$.`
      },
      {
        type: 'check', id: 'cars',
        title: 'What became of the energy?',
        body: S`A $1200$ kg car at $10$ m/s locks onto a resting $800$ kg car. No outside force acts during the crash.`,
        question: 'How much kinetic energy disappears, in kJ?',
        answer: {
          kind: 'number', accept: [24], tolerance: 0.1, unit: 'kJ', verify: () => (0.5 * 1200 * 100 - 0.5 * 2000 * 6 ** 2) / 1000,
          feedback: {
            36: S`That is the kinetic energy left. Subtract it from the $60$ kJ you had.`,
            60: S`That is the energy before the crash.`,
            6: S`$6$ m/s is the shared speed. Now find the energy it carries.`,
            0: S`Kinetic energy is not conserved when bodies stick. Only momentum is.`
          }
        },
        hint: 'Find the shared speed from momentum first.',
        reveal: S`$1200 \times 10 = 2000v$ gives $v = 6$ m/s. Kinetic energy falls from $60$ kJ to $36$ kJ.`
      },
      {
        type: 'discover', id: 'circle',
        title: 'Aim for a circle',
        body: S`A planet starts $1$ AU from a fixed Sun. Drag the tip of its velocity arrow.`,
        figure: { widget: 'mech.kepler', controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'circle' }, prompt: 'Give the planet a push that makes a circular orbit.' },
        reveal: S`The push must be straight across, near $29.8$ km/s. Gravity then only turns the velocity, never stretches it.`
      },
      {
        type: 'derive', id: 'areas',
        title: 'A force toward one point',
        body: S`A central force points along the line to the center.`,
        figure: { widget: 'mech.kepler', params: { vx: 6, vy: 32 }, controls: ['clock'], readout: true },
        steps: [
          { tex: S`\mathbf L = \mathbf r \times m\mathbf v`, why: S`Definition of angular momentum about the center.` },
          { tex: S`\dfrac{d\mathbf L}{dt} = \mathbf r \times \mathbf F`, why: S`Product rule; $\mathbf v \times m\mathbf v = 0$.` },
          { ask: S`What is $\mathbf r \times \mathbf F$ for a central force?`, tex: S`\mathbf r \times \mathbf F = 0`, why: S`Parallel vectors have zero cross product. So $\mathbf L$ is constant.` },
          { tex: S`\dfrac{dA}{dt} = \dfrac{L}{2m}`, why: S`In time $dt$ the line to the center sweeps a thin triangle of area $\tfrac12 |\mathbf r \times \mathbf v|\,dt$.` }
        ]
      },
      {
        type: 'check', id: 'near-far',
        title: 'Fast when close',
        body: S`At its farthest point, $1.8$ AU from the star, this planet moves at $15.7$ km/s. Its nearest point is at $0.6$ AU.`,
        question: 'How fast is it at its nearest point, in km/s?',
        figure: { widget: 'lab.orbit', params: { e: 0.5 }, controls: ['run'], readout: false },
        answer: {
          kind: 'number', accept: [47.1], tolerance: 0.1, unit: 'km/s', verify: () => 15.7 * 1.8 / 0.6,
          feedback: {
            5.23: S`You shrank the speed. Closer means faster, so the product $rv$ is what stays.`,
            141.3: S`That scales with the square of the distance. Angular momentum gives $r v$, not $r^2 v$.`
          }
        },
        hint: S`At both ends the velocity is at right angles to the line from the star.`,
        reveal: S`At both turning points $L = mrv$, so $1.8 \times 15.7 = 0.6\,v$ and $v = 47.1$ km/s.`
      },
      {
        type: 'define', id: 'conserved',
        title: 'What stays the same',
        term: 'Conserved momenta',
        symbol: S`$\begin{aligned} \mathbf P &= \textstyle\sum m\mathbf v \\ \mathbf L &= \textstyle\sum \mathbf r \times m\mathbf v \end{aligned}$`,
        statement: S`Total momentum is constant when external forces add to zero. Total angular momentum about a point is constant when external torques about it add to zero.`,
        hypotheses: [S`The frame is inertial.`, S`Internal forces come in equal and opposite pairs along the line joining the bodies.`, S`The point for $\mathbf L$ stays fixed, or is the center of mass.`]
      },
      {
        type: 'counterexample', id: 'wrong-origin',
        title: 'Measure from the rim',
        claim: S`A planet on a circle keeps the same angular momentum about any fixed point.`,
        body: S`A planet of mass $m$ circles at speed $v$ and radius $R$. Measure $L$ about the fixed point $P$ on the circle. At $P$, $L = 0$.`,
        question: S`What is $L$ when the planet is opposite $P$, in units of $mRv$?`,
        figure: {
          html: '<svg viewBox="0 12 320 136" role="img" aria-label="A circle with its center marked and a radius R drawn. The point P sits on the left of the circle. The planet is at the right, opposite P, and its velocity v points straight up." style="display:block;width:100%;max-width:440px;height:auto;margin:0 auto" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" font-size="15" font-weight="600"><circle cx="150" cy="80" r="62"/><path d="M150 80L194 124" stroke-width="1.75" stroke-dasharray="4 5"/><circle cx="150" cy="80" r="4.5" fill="currentColor" stroke="none"/><circle cx="88" cy="80" r="5.5" fill="currentColor" stroke="none"/><circle cx="212" cy="80" r="9" fill="currentColor" stroke="none"/><path d="M212 80V26M206 36L212 26L218 36"/><g fill="currentColor" stroke="none"><text x="72" y="85" text-anchor="middle">P</text><text x="160" y="110" text-anchor="middle">R</text><text x="140" y="70" text-anchor="middle">center</text><text x="228" y="85" text-anchor="start">planet</text><text x="228" y="38" text-anchor="start">v</text></g></svg>'
        },
        answer: {
          kind: 'number', accept: [2], tolerance: 0, unit: 'mRv', verify: () => { const [r, v] = [[2, 0], [0, 1]]; return r[0] * v[1] - r[1] * v[0]; },
          feedback: {
            1: S`$R$ is the distance from the circle's center. From $P$ the planet is a diameter away.`,
            0: S`At the opposite side the velocity is at right angles to the line from $P$, so $L$ is not zero.`
          }
        },
        reveal: S`From $P$ the distance is $2R$ and the velocity is square to it, so $L = 2mRv$. It was $0$ before.`,
        drops: S`The force points to the center, not to $P$. So the torque about $P$ is not zero.`
      },
      {
        type: 'discover', id: 'radius',
        title: 'Only the distance matters',
        body: S`Constant angular momentum leaves one unknown, the distance $r$. The solid curve adds the two dashed ones, the energy of turning and the energy of gravity. Drag the knob of the red energy line down.`,
        figure: { widget: 'mech.effective-potential', controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'circle' }, prompt: 'Lower the energy until the distance never changes.' },
        reveal: S`The curve is called the effective potential. At its bottom no energy is left for motion in $r$, so the orbit is a circle.`
      },
      {
        type: 'check', id: 'slot-ueff',
        title: 'Build the effective potential',
        body: S`Gravity gives the potential $U(r)$. The angular momentum $\ell = mr^2\dot\theta$ stays constant, so it can replace $\dot\theta$. The energy is then $E = \tfrac12 m\dot r^2 + U_{\rm eff}(r)$, with the effective potential $U_{\rm eff}$.`,
        question: 'Fill in the two terms.',
        answer: {
          kind: 'slots',
          template: S`$E = \tfrac12 m\dot r^2 + U(r) +$ {0}, and at a circle {1}.`,
          tiles: [S`$\ell^2/(2mr^2)$`, S`$\ell^2/(2mr)$`, S`$U_{\rm eff}'(r) = 0$`, S`$U_{\rm eff}(r) = 0$`],
          solution: [S`$\ell^2/(2mr^2)$`, S`$U_{\rm eff}'(r) = 0$`],
          feedback: {
            '0:$\\ell^2/(2mr)$': S`Turning kinetic energy is $\tfrac12 m(r\dot\theta)^2$. Replace $\dot\theta$ by $\ell/(mr^2)$ and count the powers of $r$.`,
            '1:$U_{\\rm eff}(r) = 0$': S`The zero of potential is arbitrary. A circle needs the radius at rest, where the slope vanishes.`
          }
        },
        reveal: S`$\tfrac12 m r^2\dot\theta^2 = \ell^2/(2mr^2)$, and a circle sits where the effective force vanishes.`
      },
      {
        type: 'limits', id: 'falls',
        title: 'Why it does not fall in',
        question: S`For gravity and $\ell \ne 0$, why can the planet not reach $r = 0$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\ell^2/(2mr^2)$ outgrows $-GMm/r$`, correct: true, feedback: S`As $r$ shrinks, $1/r^2$ rises faster than $1/r$, so the barrier wins.` },
            { text: 'Gravity becomes repulsive nearby', feedback: S`Gravity stays attractive. The turning energy is what rises.` },
            { text: 'Kinetic energy becomes negative', feedback: S`Kinetic energy never can. The radial part simply reaches zero and reverses.` }
          ]
        },
        reveal: S`The radial motion reverses where $U_{\rm eff} = E$. With $\ell = 0$ the barrier is gone and the planet falls straight in. Point masses are assumed: a real planet would hit the Sun's surface.`,
        tests: [
          { name: 'Units', result: S`$\ell$ is in $\mathrm{kg\,m^2/s}$, so $\ell^2/(mr^2)$ is in $\mathrm{kg\,m^2/s^2}$, a joule.` }
        ]
      },
      {
        type: 'check', id: 'string',
        title: 'Pull the string in',
        body: S`A puck circles on a frictionless table, held by a string through a small hole. You pull the string slowly until the puck circles at half the radius.`,
        question: 'What happens to the speed of the puck?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It doubles', correct: true, feedback: S`The string pulls toward the hole, so $L = mrv$ stays. Half the radius needs twice the speed.` },
            { text: 'It quadruples', feedback: S`That is the turning rate $v/r$: the speed doubles and the radius halves.` },
            { text: 'It stays the same', feedback: S`While the radius shrinks, the puck moves partly along the string. The pull then does work on it.` }
          ]
        },
        reveal: S`The kinetic energy grows fourfold. Your hand supplied it by pulling the string through the hole.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Get collision speeds from momentum, and count the energy lost.',
          'Say which point makes angular momentum constant, and use equal areas.',
          'Read orbits from the effective potential.'
        ]
      }
    ]
  });

  register('mechanics-lagrange', {
    objective: S`Choose coordinates, write one scalar function, and derive the equations of motion from it.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'least',
        title: 'Bend the path',
        body: S`A ball is thrown up and caught $1.2$ s later. Drag the two points of its height graph. Watch the number called action.`,
        figure: { widget: 'mech.action-paths', controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'least' }, prompt: 'Make the action as small as you can.' },
        reveal: S`The smallest action comes from the parabola that gravity really produces. Every bend adds to it.`
      },
      {
        type: 'idea', id: 'action',
        title: 'One number per path',
        body: S`The Lagrangian is $L = T - U$, kinetic minus potential energy. The action adds it up over time: $S = \int L\,dt$. The path nature takes makes $S$ stationary: a small wiggle with fixed ends changes $S$ only at second order.`,
        figure: { widget: 'mech.action-paths', params: { a: 0, b: 0 }, controls: ['clock'], readout: true }
      },
      {
        type: 'check', id: 'compute-l',
        title: 'Evaluate it once',
        body: S`A $1$ kg ball moves at $3$ m/s at height $0.5$ m. Take $U = mgy$ with $g = 9.81\ \mathrm{m/s^2}$.`,
        question: 'What is its Lagrangian, in joules?',
        answer: {
          kind: 'number', accept: [-0.405], tolerance: 0.01, unit: 'J', verify: () => 0.5 * 9 - 9.81 * 0.5,
          feedback: {
            9.405: S`That adds the energies. That sum is the total energy, and $L$ subtracts $U$.`,
            0.405: S`The order is kinetic minus potential.`
          }
        },
        reveal: S`$T = 4.5$ J and $U = 4.905$ J, so $L = -0.405$ J. A Lagrangian may be negative, and its value depends on where $U$ is zero.`
      },
      {
        type: 'counterexample', id: 'not-minimum',
        title: 'Is it always smallest?',
        claim: S`The real motion has the smallest action of all nearby paths.`,
        body: S`Now the ball hangs on a spring and the motion lasts $2.2$ s. Drag the points of the path.`,
        figure: { widget: 'mech.action-paths', params: { mode: 'spring', dur: 2.2, a: 0, b: 0 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'below' }, prompt: 'Find a path with less action than the real motion.' },
        reveal: S`A bent path beats the real one here. The real path is still stationary, a saddle point.`,
        drops: S`A minimum is promised only over short enough times, here up to half a swing, $1.57$ s. Stationary is the general rule.`
      },
      {
        type: 'define', id: 'el',
        title: 'Lagrange\'s equations',
        term: 'Euler-Lagrange equation',
        symbol: S`$\dfrac{d}{dt}\dfrac{\partial L}{\partial \dot q} - \dfrac{\partial L}{\partial q} = 0$`,
        statement: S`A path $q(t)$ makes the action stationary exactly when it satisfies this equation, one for each coordinate $q$.`,
        hypotheses: [S`$L(q, \dot q, t)$ is smooth.`, S`The path is varied with both end values fixed.`, S`Coordinates are independent, after constraints are built in.`, S`Forces not in $U$, such as friction, need extra terms.`]
      },
      {
        type: 'derive', id: 'variation',
        title: 'Where the equation comes from',
        steps: [
          { tex: S`\delta S = \int \left(\dfrac{\partial L}{\partial q}\,\delta q + \dfrac{\partial L}{\partial \dot q}\,\delta\dot q\right) dt`, why: S`Expand $L$ to first order in a small wiggle $\delta q(t)$.` },
          { ask: 'How can we move the dot off $\\delta \\dot q$?', tex: S`\int \dfrac{\partial L}{\partial \dot q}\,\delta\dot q\,dt = -\int \dfrac{d}{dt}\dfrac{\partial L}{\partial \dot q}\,\delta q\,dt`, why: S`Integrate by parts. The end term vanishes because $\delta q = 0$ there.` },
          { tex: S`\delta S = \int \left(\dfrac{\partial L}{\partial q} - \dfrac{d}{dt}\dfrac{\partial L}{\partial \dot q}\right)\delta q\,dt`, why: S`Collect the two terms.` },
          { tex: S`\dfrac{d}{dt}\dfrac{\partial L}{\partial \dot q} = \dfrac{\partial L}{\partial q}`, why: S`$\delta S = 0$ for every wiggle, so the bracket is zero at every time.` }
        ]
      },
      {
        type: 'check', id: 'pendulum-slots',
        title: 'Do the pendulum',
        body: S`A bob of mass $m$ on a string of length $\ell$ hangs at the angle $\theta$ from straight down: $L = \tfrac12 m\ell^2\dot\theta^2 - mg\ell(1 - \cos\theta)$.`,
        question: 'Fill in the two derivatives.',
        figure: { widget: 'mech.pendulum', params: { amp: 40 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'slots',
          template: S`$\partial L/\partial\dot\theta =$ {0} and $\partial L/\partial\theta =$ {1}.`,
          tiles: [S`$m\ell^2\dot\theta$`, S`$-mg\ell\sin\theta$`, S`$mg\ell\sin\theta$`, S`$m\ell\dot\theta$`],
          solution: [S`$m\ell^2\dot\theta$`, S`$-mg\ell\sin\theta$`],
          feedback: {
            '1:$mg\\ell\\sin\\theta$': S`$L$ carries $-U$. Differentiate $-mg\ell(1 - \cos\theta)$ and keep the sign.`,
            '0:$m\\ell\\dot\\theta$': S`The speed is $\ell\dot\theta$, and it is squared, so $\ell$ appears twice.`
          }
        },
        reveal: S`Lagrange gives $m\ell^2\ddot\theta = -mg\ell\sin\theta$. The tension never appeared, because the coordinate $\theta$ already obeys the constraint.`
      },
      {
        type: 'check', id: 'cyclic',
        title: 'Spot the constant',
        body: S`A puck of mass $m$ slides on a frictionless table. Its string runs through a hole to a hanging mass $M$. The puck is at distance $r$ and angle $\theta$ around the hole: $L = \tfrac12 (m + M)\dot r^2 + \tfrac12 m r^2\dot\theta^2 - Mgr$.`,
        question: 'Which quantity stays constant?',
        figure: { widget: 'mech.effective-potential', params: { kind: 'string' }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$mr^2\dot\theta$`, correct: true, feedback: S`$\theta$ is absent from $L$, so its momentum cannot change.` },
            { text: S`$(m + M)\dot r$`, feedback: S`$r$ appears in $L$, through the weight and the turning term, so this momentum changes.` },
            { text: S`$\dot\theta$`, feedback: S`$\dot\theta$ grows when the puck comes closer. It is $r^2\dot\theta$ that holds still.` }
          ]
        },
        reveal: S`A coordinate missing from $L$ is called cyclic. Its conjugate momentum is conserved.`
      },
      {
        type: 'check', id: 'atwood',
        title: 'Two masses on a pulley',
        body: S`Masses $3$ kg and $1$ kg hang from a light string over a light, frictionless pulley. With $x$ the drop of the heavy one, $L = \tfrac12 (4)\dot x^2 + (2)g x$.`,
        question: S`What is $\ddot x$, in $\mathrm{m/s^2}$, with $g = 9.81$?`,
        answer: {
          kind: 'number', accept: [4.9], tolerance: 0.02, unit: 'm/s²', verify: () => 9.81 * (3 - 1) / (3 + 1),
          feedback: {
            9.81: S`That is free fall. The light mass must be lifted and both must be accelerated.`,
            6.54: S`That divides the driving weight by $3$ kg. Both masses move, so divide by $4$ kg.`,
            19.62: S`That is the driving force over mass $1$ kg. Divide by the total inertia, $4$ kg.`
          }
        },
        reveal: S`$\tfrac{d}{dt}(4\dot x) = 2g$, so $\ddot x = g/2 \approx 4.9\ \mathrm{m/s^2}$.`
      },
      {
        type: 'limits', id: 'atwood-limits',
        title: 'Test the pulley answer',
        body: S`For any two masses, let $x$ be the drop of $m_1$. Then $\ddot x = g(m_1 - m_2)/(m_1 + m_2)$.`,
        question: 'Which statements are correct?',
        answer: {
          kind: 'multi',
          options: [
            { text: S`Equal masses give $\ddot x = 0$.`, correct: true, feedback: S`Neither side wins, so the speed stays constant.` },
            { text: S`$m_2 = 0$ gives $\ddot x = g$.`, correct: true, feedback: S`A single mass falls freely.` },
            { text: S`Doubling both masses doubles $\ddot x$.`, feedback: S`Both top and bottom double, so the ratio is unchanged.` },
            { text: S`$m_2 > m_1$ gives a negative $\ddot x$.`, correct: true, feedback: S`Negative $\ddot x$ means that $m_1$ accelerates upward, as it must when it is the lighter one.` }
          ]
        },
        reveal: S`All limits match what a pulley must do. The model ignores the pulley's mass and friction.`,
        tests: [
          { name: 'Units', result: S`A ratio of masses times $g$ is an acceleration.` }
        ]
      },
      {
        type: 'discover', id: 'ramp',
        title: 'Another number to make least',
        body: S`Every ramp gives one number: the time a bead needs from start to end. Bend your ramp to make that time as small as you can.`,
        figure: { widget: 'mech.brachistochrone', controls: ['clock', 'rewind'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'near' }, prompt: S`Come within $1\%$ of the fastest ramp.` },
        reveal: S`The time $\int ds/v$ is an integral along a path, like the action. Lagrange's equation, with $x$ in place of $t$, picks the best curve, a cycloid. Near the best curve the time is flat: a small bend changes it only at second order. That is why a rough shape already comes this close.`
      },
      {
        type: 'check', id: 'straight-ramp',
        title: 'Beat the shortest path',
        body: S`A straight ramp is the shortest path from start to end. A bead still loses the race on it.`,
        question: S`Why does it take longer?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`It gains its speed later`, correct: true },
            { text: S`Gravity does less work on it`, feedback: S`Both ramps drop by the same height, so gravity does the same work.` },
            { text: S`It is slower at the end`, feedback: S`The drop is the same, so without friction the final speed is the same.` }
          ]
        },
        reveal: S`The best ramp starts steep. The bead is fast early, and that saves more time than the longer path costs.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Say what action is, and why stationary need not mean smallest.',
          S`Derive motion from $L = T - U$ in any coordinates.`,
          'Find conserved momenta from coordinates that are absent.'
        ]
      }
    ]
  });

  register('mechanics-hamilton', {
    objective: S`Trade velocity for momentum, follow states in phase space, and know when energy and area are kept.`,
    minutes: 10,
    cards: [
      {
        type: 'predict', id: 'flow',
        title: 'Where does the state go?',
        say: S`A pendulum swings forward through its lowest point. Its angle q is zero and its momentum p is one point two. Where will the marked point be a moment later?`,
        sayWhy: S`The angle will be larger and the momentum slightly smaller, since the pendulum moves forward while gravity starts to pull it back. One point holds the whole state, and the motion is a path through this plane.`,
        body: S`A pendulum passes the bottom moving forward: angle $q = 0$, momentum $p = 1.2$.`,
        question: 'Where is the state a moment later?',
        figure: { widget: 'lab.phase-space', params: { q0: 0, p0: 1.2 }, controls: [], readout: false, locked: true },
        then: { set: { t: 0.6 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`Larger $q$, slightly smaller $p$`, correct: true, feedback: S`Momentum carries $q$ forward. Gravity starts to pull back, so $p$ drops.` },
            { text: S`Same $q$, smaller $p$`, feedback: S`A positive momentum means the angle is already growing.` },
            { text: S`Larger $q$, larger $p$`, feedback: S`Past the bottom, gravity opposes the motion, so momentum cannot grow.` }
          ]
        },
        reveal: S`A point $(q, p)$ holds the whole state. The motion is a path through this plane.`
      },
      {
        type: 'idea', id: 'phase',
        title: 'States as points',
        say: S`The plane of position and momentum is called phase space. The height of the surface is the energy of each state, and this energy function is the Hamiltonian, H. Here it is p squared over two plus one minus cosine q, in units where mass, length, and gravity are all one. Press run, and watch the state move along a line of equal height.`,
        body: S`The plane of position and momentum is phase space. The height of the surface is the energy, the Hamiltonian $H(q,p) = p^2/2 + 1 - \cos q$, in units with $m = \ell = g = 1$. Motion follows lines of equal height.`,
        figure: { widget: 'lab.phase-space', params: { q0: 1.4, p0: 0.6 }, controls: ['run'], readout: true }
      },
      {
        type: 'discover', id: 'over',
        title: 'Over the top',
        say: S`Drag the state across the surface. Give the pendulum enough energy to go all the way around.`,
        sayWhy: S`The energy has to be more than two, which is twice the weight times the length in these units. Above that level the momentum never drops to zero, so the pendulum keeps going around.`,
        body: S`Drag the state on the surface. Give the pendulum enough energy to go all the way around.`,
        figure: { widget: 'lab.phase-space', controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'over' }, prompt: 'Make the pendulum go over the top.' },
        reveal: S`Going over the top takes more than energy $2$, which is twice the weight times the length in these units. Above that level the momentum never reaches zero.`
      },
      {
        type: 'derive', id: 'legendre',
        title: 'From Lagrangian to Hamiltonian',
        say: S`To get a Hamiltonian, start from a Lagrangian L and trade the velocity q dot for a momentum.`,
        steps: [
          { say: S`Define the momentum conjugate to q as the partial derivative of L with respect to q dot.`, tex: S`p = \dfrac{\partial L}{\partial \dot q}`, why: S`Define the momentum conjugate to $q$.` },
          { say: S`Then take p times q dot, minus L. This is the Legendre transform, and you solve for q dot in terms of p, so that H depends on q and p.`, tex: S`H(q,p) = p\dot q - L`, why: S`The Legendre transform. Solve for $\dot q$ in terms of $p$ first.` },
          { say: S`In a small change of H, the terms with a change of q dot cancel, by the definition of p. If L has no explicit time, what remains is q dot times d p, minus the q derivative of L, times d q.`, ask: 'What is left after the $d\\dot q$ terms cancel?', tex: S`dH = \dot q\,dp - \dfrac{\partial L}{\partial q}\,dq`, why: S`The terms with $d\dot q$ cancel by the definition of $p$. Here $L$ has no explicit time.` },
          { say: S`Matching coefficients, q dot is the partial derivative of H with respect to p. Lagrange's equation says that p dot equals that same q derivative of L. Therefore p dot is minus the partial derivative of H with respect to q.`, tex: S`\dot q = \dfrac{\partial H}{\partial p}, \quad \dot p = -\dfrac{\partial H}{\partial q}`, why: S`Compare coefficients, and use Lagrange's equation $\dot p = \partial L/\partial q$.` }
        ]
      },
      {
        type: 'check', id: 'vertical',
        title: 'A falling stone',
        say: S`Try these equations on a stone that moves straight up and down, with y pointing upward. Its Hamiltonian is p squared over two m, plus m g y. What are the rates of change of y and of p?`,
        sayWhy: S`The rate of y is p over m, and the rate of p is negative m g. These two first order equations replace Newton's single equation of second order.`,
        body: S`A stone moves vertically: $H = p^2/(2m) + mgy$, with $y$ upward.`,
        question: 'Fill in Hamilton\'s equations.',
        answer: {
          kind: 'slots',
          template: S`$\dot y =$ {0} and $\dot p =$ {1}.`,
          tiles: [S`$p/m$`, S`$-mg$`, S`$mg$`, S`$mp$`],
          solution: [S`$p/m$`, S`$-mg$`],
          feedback: {
            '1:$mg$': S`Hamilton's second equation carries a minus sign: $\dot p = -\partial H/\partial y$.`,
            '0:$mp$': S`Differentiate $p^2/(2m)$ with respect to $p$.`
          }
        },
        reveal: S`Two first-order equations replace $m\ddot y = -mg$.`
      },
      {
        type: 'define', id: 'canon',
        title: 'Hamilton\'s equations',
        say: S`In a Hamiltonian system, every state moves as Hamilton's two equations say. Along the motion, H changes only through its own explicit dependence on time. This needs a smooth H and an invertible relation between momentum and velocity. All forces must be inside H, with no friction.`,
        term: 'Hamiltonian system',
        symbol: S`$\dot q = \dfrac{\partial H}{\partial p},\ \ \dot p = -\dfrac{\partial H}{\partial q}$`,
        statement: S`Each state $(q, p)$ moves at the velocity given by these equations. The energy changes at the rate $\dfrac{dH}{dt} = \dfrac{\partial H}{\partial t}$.`,
        hypotheses: [S`$H(q,p,t)$ is smooth.`, S`The momentum-velocity map can be inverted.`, S`All forces are in $H$. There is no friction.`]
      },
      {
        type: 'counterexample', id: 'friction',
        title: 'Let friction in',
        say: S`Does the energy along a trajectory always stay the same? Add some friction, then move time forward until the pendulum comes to rest.`,
        sayWhy: S`It does not. The energy drains away, and the point spirals down to the bottom. Friction is a force outside H, and no function H of q and p produces this motion through Hamilton's equations.`,
        claim: S`Energy along a trajectory always stays the same.`,
        body: S`Add friction, then move time forward.`,
        figure: { widget: 'lab.phase-space', controls: ['friction', 'time'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'rest' }, prompt: 'Bring the pendulum to rest.' },
        reveal: S`The point spirals to the bottom as energy leaves. No function $H(q, p)$ gives this motion through Hamilton's equations.`,
        drops: S`Friction is a force outside $H$, so Hamilton's equations no longer hold as written.`
      },
      {
        type: 'check', id: 'time-dependent',
        title: 'A shortening string',
        say: S`While a pendulum swings, someone slowly pulls its string up through the support. There is no friction. Does H stay constant?`,
        sayWhy: S`It does not stay constant. The changing length makes H depend on time, and the hand that pulls the string does work.`,
        body: S`A pendulum's string is slowly pulled up through its support while it swings. There is no friction.`,
        question: 'Is $H$ constant?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'No: $H$ depends on time', correct: true, feedback: S`The hand pulling the string does work, and $\partial H/\partial t \ne 0$.`, say: S`The hand pulling the string does work, and H depends explicitly on time.` },
            { text: 'Yes: there is no friction', feedback: S`Friction is one way to lose conservation. An outside agent changing a parameter is another.` },
            { text: 'Yes: Hamilton\'s equations apply', feedback: S`They do, and they give $dH/dt = \partial H/\partial t$, which is not zero here.`, say: S`They do apply, and they say that H changes as fast as its explicit time dependence, which is not zero here.` }
          ]
        },
        reveal: S`Only an $H$ without explicit time is conserved.`
      },
      {
        type: 'discover', id: 'liouville',
        title: 'Keep every bit of area',
        say: S`Instead of one pendulum, follow a whole crowd of them, which fills a patch of phase space. Set the drag so that the patch keeps its area, then let go.`,
        sayWhy: S`Zero drag does it. The patch stretches and folds as it moves, and the constancy of its area is Liouville's theorem for Hamiltonian flows.`,
        body: S`A crowd of pendulums fills a patch of phase space. Set drag so the patch area stays the same, then let go.`,
        figure: { widget: 'mech.phase-flow', controls: ['t', 'drag', 'rewind'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'keep' }, prompt: 'Run for 3 seconds keeping the full area.' },
        reveal: S`The patch stretches and folds, yet keeps its area. This is Liouville's theorem, for Hamiltonian flows.`
      },
      {
        type: 'check', id: 'area-units',
        title: 'The unit of that area',
        say: S`An area in phase space is a position times a momentum, here meters times kilogram meters per second. Which unit does that make, and which quantity is measured in it?`,
        sayWhy: S`It makes joule seconds, the unit of action. An angle has no unit, so an angle times its momentum gives the same. Quantum mechanics counts about one state for each area of size h, Planck's constant.`,
        body: S`An area in phase space is a position times a momentum.`,
        question: 'Fill in the gaps.',
        answer: {
          kind: 'slots',
          template: S`$\mathrm{m} \times \mathrm{kg\,m/s}$ equals {0}, the unit of {1}.`,
          tiles: [S`$\mathrm{J\,s}$`, 'action', S`$\mathrm{J/s}$`, 'energy'],
          solution: [S`$\mathrm{J\,s}$`, 'action'],
          feedback: {
            '0:$\\mathrm{J/s}$': S`$1\ \mathrm J = 1\ \mathrm{kg\,m^2/s^2}$. To reach $\mathrm{kg\,m^2/s}$, multiply by a second.`,
            '1:energy': 'Energy is in joules. One factor of time is left over.'
          }
        },
        reveal: S`$\mathrm{kg\,m^2/s} = \mathrm{J\,s}$, as for the action $\int L\,dt$. An angle has no unit, so an angle times its momentum gives the same. Quantum mechanics counts about one state for each area $h$, Planck's constant.`
      },
      {
        type: 'predict', id: 'shrink',
        title: 'Now add drag',
        say: S`Drag adds negative gamma p to the rate of change of p, and the area of the patch then falls as e to the negative gamma t. Gamma is zero point two five per second. What percent of the area is left after four seconds?`,
        sayWhy: S`About thirty-seven percent is left, because gamma times t is one, and that leaves one over e. The rate negative gamma is the divergence of the flow, which measures how fast a patch grows or shrinks.`,
        body: S`Drag adds $-\gamma p$ to $\dot p$. The area of the patch then falls as $e^{-\gamma t}$. Here $\gamma = 0.25$ per second.`,
        question: S`What percent of the area is left after $4$ s?`,
        figure: { widget: 'mech.phase-flow', params: { drag: 0.25 }, controls: [], readout: true, locked: true },
        then: { set: { t: 4 }, animate: 'glide' },
        answer: {
          kind: 'estimate', min: 0, max: 100, step: 1, value: 37, tolerance: 5, unit: '%', verify: () => 100 * Math.exp(-0.25 * 4)
        },
        reveal: S`$\gamma t = 1$, so $e^{-1} \approx 37\%$ is left. The rate $-\gamma$ is the divergence of the flow, $\partial\dot q/\partial q + \partial\dot p/\partial p$.`
      },
      {
        type: 'check', id: 'canonical-momentum',
        title: 'A charge in a magnetic field',
        say: S`A charge e moves in a magnetic field with vector potential A. Its Lagrangian is one half m v squared, plus e times the dot product of v and A. What is the canonical momentum, the derivative of L with respect to the velocity?`,
        sayWhy: S`The canonical momentum is m v plus e A, because both terms of L depend on the velocity. So it can differ from m v, and the two agree when A is zero.`,
        body: S`For a charge $e$ in a magnetic field with vector potential $\mathbf A$, the Lagrangian is $\tfrac12 mv^2 + e\,\mathbf v \cdot \mathbf A$.`,
        question: S`What is the canonical momentum $\partial L/\partial\mathbf v$, the one conjugate to the position?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$m\mathbf v + e\mathbf A$`, correct: true, feedback: S`Differentiate $L$ by $\mathbf v$: both terms depend on it.` },
            { text: S`$m\mathbf v$`, feedback: S`That is the mechanical momentum. $L$ has a second velocity term.` },
            { text: S`$e\mathbf A$`, feedback: S`The kinetic term $\tfrac12 mv^2$ also gives a part.`, say: S`The kinetic term, one half m v squared, contributes a part too.` }
          ]
        },
        reveal: S`Canonical momentum follows from $L$, and it can differ from $m\mathbf v$. With $\mathbf A = 0$ the two agree, as they must.`
      },
      {
        type: 'check', id: 'beam',
        title: 'Squeeze a beam',
        say: S`A waist is where a beam is narrowest, and there its patch of sideways positions and momenta is an upright ellipse. Without friction, magnetic lenses carry a particle beam from one waist to a second waist half as wide. What happens to the spread of the sideways momenta?`,
        sayWhy: S`The spread doubles. The ellipse keeps its area, which goes as width times spread, so half the width needs twice the spread. A tighter waist therefore makes the beam fan out faster. Shrinking the patch itself takes a cooling force like drag.`,
        body: S`A waist is a place where a beam is narrowest. Magnetic lenses carry a particle beam from one waist to a second waist half as wide. At a waist, the patch of sideways positions and momenta is an upright ellipse. No friction acts.`,
        question: 'What happens to the spread of the sideways momenta?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It doubles', correct: true, feedback: S`The area of the ellipse goes as width times spread, and it is kept. Half the width needs twice the spread.` },
            { text: 'It stays the same', feedback: S`Then the patch would lose half its area. Forces that come from an $H$ cannot do that.` },
            { text: 'It halves too', feedback: S`That would leave a quarter of the area. Only a force like drag can shrink the patch.` }
          ]
        },
        reveal: S`A lens trades width for spread, so a beam fans out faster after a tighter waist. An accelerator that needs a smaller patch must cool the beam with a force like drag.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        say: S`You can build H from a Lagrangian and follow the motion as a path in phase space. Before you call the energy constant, check for explicit time in H and for friction.`,
        points: [
          S`Get $H$ from $L$, and write $\dot q$ and $\dot p$.`,
          'Read motion as paths in phase space.',
          'Say when energy and phase-space area are conserved.'
        ]
      }
    ]
  });

  register('mechanics-normal-modes', {
    objective: S`Break coupled motion into independent modes and use their frequencies to predict energy exchange.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'mirror',
        title: 'Make them mirror',
        body: S`Two equal pendulums share a spring. Drag the bobs, then let go. Make them swing as mirror images of each other.`,
        figure: { widget: 'mech.coupled-modes', params: { ahead: false }, controls: ['t', 'rewind'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'against' }, prompt: 'Make the bobs mirror each other at all times.' },
        reveal: S`Opposite starts of equal size keep opposite positions for all time. A motion that keeps its shape is a normal mode.`
      },
      {
        type: 'predict', id: 'one-pulled',
        title: 'Pull only one',
        body: S`Now the first bob starts $20$ cm to one side, and the second hangs at rest.`,
        question: 'Where is the energy about five seconds later?',
        figure: { widget: 'mech.coupled-modes', params: { a: 20, b: 0, ahead: false }, controls: [], readout: false, locked: true },
        then: { set: { t: 5.4 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Nearly all in the second bob', correct: true, feedback: S`On every swing the spring pushes the second bob along its motion, so the bob keeps gaining.` },
            { text: 'Shared equally for good', feedback: S`Equal shares come only in passing. Without friction the exchange does not settle.` },
            { text: 'Still mostly in the first bob', feedback: S`The spring passes only a part of the energy per swing, but the parts add up.` }
          ]
        },
        reveal: S`The energy crosses almost completely in $5.4$ s, and then it comes back. The next cards explain that time.`
      },
      {
        type: 'discover', id: 'together',
        title: 'Leave the spring alone',
        body: S`One motion never uses the spring. Drag the bobs, then let go. Watch the purple band in the chart, the share of the energy in the spring.`,
        figure: { widget: 'mech.coupled-modes', params: { ahead: false }, controls: ['t', 'rewind'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'together' }, prompt: 'Start both bobs so that the spring never stretches.' },
        reveal: S`Equal starts make equal swings, so the spring keeps its length. Each bob also keeps its own energy. This is the second normal mode.`
      },
      {
        type: 'idea', id: 'two-modes',
        title: 'Two modes in one start',
        body: S`In step, the spring stays idle. Mirrored, it pushes back, so that mode is faster. The start $(20, 0)$ cm is a sum of both: $(10, 10)$ and $(10, -10)$. They drift out of step, and the motion crosses over.`,
        figure: { widget: 'mech.coupled-modes', params: { a: 20, b: 0 }, controls: ['t', 'rewind'], readout: false }
      },
      {
        type: 'derive', id: 'sum-difference',
        title: 'Add and subtract',
        body: S`Bobs of mass $m$ hang on strings of length $\ell$, joined by a spring of stiffness $k$. They sit $x_1$ and $x_2$ to the side. For small swings, $m\ddot x_1 = -\tfrac{mg}{\ell}x_1 - k(x_1 - x_2)$, and the same with the labels swapped.`,
        steps: [
          { tex: S`s = x_1 + x_2, \quad d = x_1 - x_2`, why: S`The system looks the same when the bobs swap, so try even and odd combinations.` },
          { ask: 'What does adding the two equations give?', tex: S`\ddot s = -\dfrac{g}{\ell}s`, why: S`The spring forces cancel.` },
          { tex: S`\ddot d = -\left(\dfrac{g}{\ell} + \dfrac{2k}{m}\right)d`, why: S`Subtracting doubles the spring force.` },
          { tex: S`\omega_+^2 = \dfrac{g}{\ell}, \quad \omega_-^2 = \dfrac{g}{\ell} + \dfrac{2k}{m}`, why: S`Each equation is a single oscillator: $\omega_+$ for bobs in step, $\omega_-$ for mirrored bobs.` }
        ]
      },
      {
        type: 'check', id: 'opposed-omega',
        title: 'The faster mode',
        body: S`Take $m = 1$ kg, $\ell = 1$ m, $k = 2$ N/m, and $g = 9.81\ \mathrm{m/s^2}$.`,
        question: S`What is $\omega_-$, the frequency of the mirrored mode, in rad/s?`,
        answer: {
          kind: 'number', accept: [3.72], tolerance: 0.02, unit: 'rad/s', verify: () => Math.sqrt(9.81 / 1 + 2 * 2 / 1),
          feedback: {
            13.81: S`That is $\omega_-^2$. Take the square root.`,
            3.44: S`That counts the spring force once. Each bob moves, so the stretch is twice one displacement.`,
            3.13: S`That is the in-step mode, which never stretches the spring.`
          }
        },
        reveal: S`$\omega_- = \sqrt{9.81 + 4} \approx 3.72$ rad/s, against $\omega_+ = 3.13$ rad/s for the in-step mode.`
      },
      {
        type: 'define', id: 'normal-mode',
        title: 'Modes in general',
        term: 'Normal modes of small motion',
        symbol: S`$K\mathbf a = \omega^2 M\mathbf a$`,
        statement: S`For $M\ddot{\mathbf q} + K\mathbf q = 0$, a mode $\mathbf q = \mathbf a\cos(\omega t + \phi)$ keeps a fixed shape $\mathbf a$. Frequencies solve $\det(K - \omega^2 M) = 0$.`,
        hypotheses: [S`Displacements from a stable equilibrium are small.`, S`$M$ is symmetric and positive definite.`, S`$K$ is symmetric and constant.`, S`Friction and driving forces are absent.`]
      },
      {
        type: 'check', id: 'matrix',
        title: 'Fill the stiffness matrix',
        body: S`Each entry of $K$ is a second derivative of $U = \tfrac{mg}{2\ell}(x_1^2 + x_2^2) + \tfrac12 k(x_1 - x_2)^2$ at rest.`,
        question: 'Fill in the entries.',
        answer: {
          kind: 'slots',
          template: S`Diagonal of $K$: {0}. Off diagonal: {1}.`,
          tiles: [S`$mg/\ell + k$`, S`$-k$`, S`$+k$`, S`$mg/\ell$`],
          solution: [S`$mg/\ell + k$`, S`$-k$`],
          feedback: {
            '1:$+k$': S`Expand $(x_1 - x_2)^2$. The cross term is negative.`,
            '0:$mg/\\ell$': S`The spring also acts on a bob that moves alone, adding $k$.`
          }
        },
        reveal: S`The off-diagonal entries couple the two coordinates. With $k = 0$ the equations separate.`
      },
      {
        type: 'counterexample', id: 'unequal',
        title: 'Break the symmetry',
        claim: S`Pulling one bob aside always passes nearly all the energy to the other.`,
        body: S`Shorten the second string until the first bob always keeps more than half of the energy.`,
        figure: { widget: 'mech.coupled-modes', params: { a: 20, b: 0, k: 1.5 }, controls: ['len'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'keep' }, prompt: 'Keep most of the energy in the first bob.' },
        reveal: S`Unequal pendulums have modes that lean toward one bob, so the energy never fully crosses.`,
        drops: S`The claim needs equal pendulums. Only then does a start with one bob mix both modes in equal parts.`
      },
      {
        type: 'predict', id: 'handover-time',
        title: 'A weaker spring',
        body: S`The energy has crossed when the faster mode gains half a cycle: $t = \pi/(\omega_- - \omega_+)$. Keep $m = 1$ kg and $\ell = 1$ m, but take $k = 0.5$ N/m.`,
        question: 'How many seconds does that take?',
        figure: { widget: 'mech.coupled-modes', params: { a: 20, b: 0, k: 0.5, ahead: false }, controls: [], readout: false, locked: true },
        then: { set: { t: 20.2 }, animate: 'glide' },
        answer: { kind: 'estimate', min: 0, max: 40, step: 1, value: 20, tolerance: 2, unit: 's', verify: () => Math.PI / (Math.sqrt(9.81 + 2 * 0.5) - Math.sqrt(9.81)) },
        reveal: S`$\omega_- = \sqrt{9.81 + 1} \approx 3.288$ and $\omega_+ = 3.132$ rad/s, so $t \approx 20$ s. With $k = 2$ N/m it took $5.4$ s. A weaker spring brings the frequencies closer, and the wait grows.`
      },
      {
        type: 'limits', id: 'no-spring',
        title: 'Take the spring away',
        body: S`Let $k$ shrink toward zero.`,
        question: 'What happens to the handover time?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It grows without limit', correct: true, feedback: S`The two frequencies merge, so $\pi/(\omega_- - \omega_+)$ diverges. Uncoupled bobs never exchange.` },
            { text: 'It shrinks to zero', feedback: S`A weak coupling acts slowly, so the exchange takes longer.` },
            { text: 'It stays fixed', feedback: S`The time depends on the frequency difference, which depends on $k$.` }
          ]
        },
        reveal: S`With $k = 0$ both frequencies are $\sqrt{g/\ell}$, and each bob swings alone.`,
        tests: [
          { name: 'Units', result: S`$k/m$ is in $(\mathrm{N/m})/\mathrm{kg} = 1/\mathrm{s^2}$, the same as $g/\ell$.` }
        ]
      },
      {
        type: 'check', id: 'molecule',
        title: 'A linear molecule',
        body: S`Model carbon dioxide along its axis as three masses and two springs, with no walls.`,
        question: S`How many modes along that line have $\omega = 0$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'One: the whole molecule drifting', correct: true, feedback: S`A uniform shift stretches no spring, so nothing pulls it back.` },
            { text: 'None', feedback: S`Move all three masses by the same amount. No spring stretches.` },
            { text: 'Three', feedback: S`The other two motions stretch springs, so they oscillate.` }
          ]
        },
        reveal: S`A zero frequency marks a free motion. The other two modes are the stretching vibrations.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Find mode frequencies from $\det(K - \omega^2 M) = 0$ or symmetry.`,
          'Explain energy handover as two modes drifting apart.',
          'Spot zero modes and the need for symmetry in full exchange.'
        ]
      }
    ]
  });

  register('mechanics-rigid-bodies', {
    objective: S`Use the inertia tensor and torque to explain spin, wobble, and precession.`,
    minutes: 10,
    cards: [
      {
        type: 'predict', id: 'race',
        title: 'Three shapes, one ramp',
        body: S`A solid ball, a hollow ball, and a thin-walled tube have equal mass and radius. All start together and roll without slipping.`,
        question: 'Which reaches the bottom first?',
        figure: { widget: 'lab.inertia', params: { mode: 'roll' }, controls: [], readout: false, locked: true },
        then: { set: { t: 1.7 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'The solid ball', correct: true, feedback: S`Its mass sits closest to the axis, so it needs the least energy to spin.` },
            { text: 'The tube', feedback: S`The tube's mass is farthest from the axis, so more of its energy goes into spinning.` },
            { text: 'All three together', feedback: S`Equal mass and radius are not enough. Where the mass sits also matters.` }
          ]
        },
        reveal: S`Gravity gives each the same energy per meter of drop. Mass far from the axis spends more on turning, less on moving.`
      },
      {
        type: 'idea', id: 'inertia',
        title: 'Mass times distance squared',
        body: S`A mass at distance $r$ from the axle moves at $\omega r$. Added up, $K = \tfrac12 I\omega^2$, with the moment of inertia $I = \sum m r^2$. The same mass farther out gives a larger $I$. The height along the axle does not matter.`,
        figure: { widget: 'lab.inertia', controls: ['spin'], readout: false }
      },
      {
        type: 'check', id: 'two-balls',
        title: 'Count one axle',
        body: S`Two $3$ kg balls sit on light rods, each $0.4$ m from the spin axle.`,
        question: S`What is $I$, in $\mathrm{kg\,m^2}$?`,
        answer: {
          kind: 'number', accept: [0.96], tolerance: 0.001, unit: 'kg·m²', verify: () => 2 * 3 * 0.4 ** 2,
          feedback: {
            2.4: S`That multiplies by the distance once. Kinetic energy depends on speed squared.`,
            0.48: S`That counts one ball.`
          }
        },
        reveal: S`$I = 2 \times 3 \times 0.4^2 = 0.96\ \mathrm{kg\,m^2}$.`
      },
      {
        type: 'discover', id: 'align',
        title: 'Straighten L',
        body: S`The balls sit above and below center. Drag a ball until the angular momentum $\mathbf L$ points along the axle.`,
        figure: { widget: 'lab.inertia', controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'line' }, prompt: S`Make $\mathbf L$ lie along the axle.` },
        reveal: S`$\mathbf L$ and $\boldsymbol\omega$ point the same way only for special axes, called principal axes.`
      },
      {
        type: 'check', id: 'tilt',
        title: 'How far off?',
        body: S`Two $1$ kg balls at $(x, z) = (1, 0.5)$ m and $(-1, -0.5)$ m turn about the $z$ axle. With $\omega = 1$, $\mathbf L = (-1, 0, 2)$.`,
        question: S`What angle does $\mathbf L$ make with the axle, in degrees?`,
        answer: {
          kind: 'number', accept: [26.6], tolerance: 0.5, unit: 'degrees', verify: () => Math.atan(0.5) * 180 / Math.PI,
          feedback: {
            63.4: S`That is the angle from the horizontal. The axle is vertical.`,
            0: S`$\mathbf L$ has a sideways part, $-1$, so it is not along the axle.`
          }
        },
        hint: S`Use the sideways part and the upward part.`,
        reveal: S`$\tan\alpha = 1/2$, so $\alpha \approx 26.6^\circ$. The bearings must supply a turning torque.`
      },
      {
        type: 'derive', id: 'tensor',
        title: 'Why $L$ can tilt',
        steps: [
          { tex: S`\mathbf v = \boldsymbol\omega \times \mathbf r`, why: S`Every point of a rigid body turning about a fixed point moves this way.` },
          { tex: S`\mathbf L = \sum \mathbf r \times m\mathbf v`, why: S`Definition of angular momentum.` },
          { ask: 'Expand the double cross product.', tex: S`\mathbf L = \sum m\left(r^2\boldsymbol\omega - (\mathbf r \cdot \boldsymbol\omega)\mathbf r\right)`, why: S`The identity $\mathbf a \times (\mathbf b \times \mathbf c) = \mathbf b(\mathbf a\cdot\mathbf c) - \mathbf c(\mathbf a\cdot\mathbf b)$.` },
          { tex: S`\mathbf L = I\boldsymbol\omega`, why: S`The result is linear in $\boldsymbol\omega$, so a $3 \times 3$ matrix, the inertia tensor, does it.` }
        ]
      },
      {
        type: 'define', id: 'principal',
        title: 'Principal axes',
        term: 'Principal axis of inertia',
        symbol: S`$I\mathbf n = I_n\mathbf n$`,
        statement: S`A principal axis is an eigenvector of the inertia tensor. Spinning about it gives $\mathbf L = I_n\boldsymbol\omega$, parallel to $\boldsymbol\omega$.`,
        hypotheses: [S`The body is rigid.`, S`$I$ is taken about a fixed point or the center of mass.`, S`The axes meet at that point.`]
      },
      {
        type: 'counterexample', id: 'balance',
        title: 'Balance the wheel',
        claim: S`$\mathbf L$ lies along the axle only if every mass sits level with the center.`,
        body: S`The yellow pair stays tilted. Drag a ball of the teal pair.`,
        figure: { widget: 'lab.inertia', params: { second: true }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'balance' }, prompt: S`Bring $\mathbf L$ back to the axle with the teal pair.` },
        reveal: S`The sideways part of $\mathbf L$ is $-\omega\sum m x z$. The teal pair makes this sum zero, so the axle is now a principal axis of the whole body.`,
        drops: S`No mass has to be level. Only the sum $\sum m x z$ must vanish. A garage does this when it adds small weights to a car wheel.`
      },
      {
        type: 'predict', id: 'gyro',
        title: 'Let the wheel go',
        body: S`A fast-spinning wheel has one end of its axle on a post. You let go of the other end.`,
        question: 'What does the axle do?',
        figure: { widget: 'lab.gyroscope', controls: [], readout: false, locked: true },
        then: { set: { t: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Circles sideways, nodding a little', correct: true, feedback: S`Gravity's torque is horizontal, so it swings $\mathbf L$ around the post.` },
            { text: 'Falls to the table', feedback: S`A wheel without spin would. The torque here turns the large spin momentum sideways.` },
            { text: 'Stays exactly where it was', feedback: S`A torque acts, so $\mathbf L$ must change, in direction.` }
          ]
        },
        reveal: S`$\boldsymbol\tau = d\mathbf L/dt$. A torque at right angles to $\mathbf L$ turns it without changing its size much.`
      },
      {
        type: 'check', id: 'precession',
        title: 'The slow turn',
        body: S`The slow circling of the axle is called precession. The wheel has mass $m$ and spin momentum $I\omega$. Its axle is level, and gravity acts at distance $d$ from the post.`,
        question: S`Fill in the precession rate $\Omega$, in radians per second.`,
        answer: {
          kind: 'slots',
          template: S`$\Omega =$ {0} $/$ {1}.`,
          tiles: [S`$mgd$`, S`$I\omega$`, S`$mg$`, S`$I\omega^2$`],
          solution: [S`$mgd$`, S`$I\omega$`],
          feedback: {
            '0:$mg$': S`A force is not a torque. Multiply by the lever arm.`,
            '1:$I\\omega^2$': S`That has units of energy. Momentum is $I\omega$.`
          }
        },
        reveal: S`The tip of $\mathbf L$ moves at rate $\tau = mgd$ around a circle of radius $L = I\omega$, so $\Omega = mgd/(I\omega)$. This needs $\Omega \ll \omega$.`
      },
      {
        type: 'limits', id: 'faster',
        title: 'Spin it faster',
        body: S`Keep the same wheel, and double its spin.`,
        question: 'What happens to the precession rate?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It halves', correct: true, feedback: S`The same torque now turns twice as much momentum.` },
            { text: 'It doubles', feedback: S`More spin makes the axle harder to turn, not easier.` },
            { text: 'It stays the same', feedback: S`The torque stays the same, but $\mathbf L$ is twice as long.` }
          ]
        },
        reveal: S`$\Omega = mgd/(I\omega)$ falls as $1/\omega$.`,
        tests: [
          { name: 'Units', result: S`$\mathrm{N\,m}$ divided by $\mathrm{kg\,m^2/s}$ gives $\mathrm{s^{-1}}$.` },
          { name: 'No spin', result: S`As $\omega$ goes to $0$ the formula fails, and the wheel just falls.` }
        ]
      },
      {
        type: 'check', id: 'rod',
        title: 'Move the axis',
        body: S`A uniform $2$ kg rod, $1$ m long, has $I = ML^2/12$ about its center. Now spin it about one end.`,
        question: S`What is $I$ about the end, in $\mathrm{kg\,m^2}$?`,
        answer: {
          kind: 'number', accept: [0.667], tolerance: 0.005, unit: 'kg·m²', verify: () => 2 / 12 + 2 * 0.5 ** 2,
          feedback: {
            0.167: S`That is the value about the center. Add $Md^2$ for the shift.`,
            2.167: S`The shift is $d = 0.5$ m, half the length.`
          }
        },
        hint: S`Add up $r^2\,dm$ from the end of the rod. Or use the parallel axis rule: a shift of the axis by $d$ from the center of mass adds $Md^2$.`,
        reveal: S`The parallel axis rule, $I = I_{CM} + Md^2$, gives $\tfrac16 + \tfrac12 = \tfrac23\ \mathrm{kg\,m^2}$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Compute $I = \sum m r^2$, and shift it with $Md^2$.`,
          S`Explain why $\mathbf L$ can tilt away from $\boldsymbol\omega$.`,
          'Predict precession from torque and spin.'
        ]
      }
    ]
  });

  register('mechanics-noninertial-frames', {
    objective: S`Translate motion into accelerating and rotating frames and name every apparent force.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'catch',
        title: 'Throw to a moving catcher',
        body: S`A puck slides freely across a turning table. A catcher rides opposite. Drag the launch velocity so the puck reaches them.`,
        figure: { widget: 'mech.rotating-frame', controls: ['clock', 'rewind'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'catch' }, prompt: 'Aim so the puck arrives in the catcher\'s hands.' },
        reveal: S`From the floor the puck goes straight. The catcher moves while it travels, so you aim where they will be. To the rider, the path bends.`
      },
      {
        type: 'idea', id: 'two-views',
        title: 'Two views, one motion',
        body: S`In an inertial frame a free puck moves straight. The rider measures a bend and explains it by adding apparent forces. No object exerts them. They come from the rider's turning axes.`,
        figure: { widget: 'mech.rotating-frame', params: { clock: 0.7 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'predict', id: 'reverse',
        title: 'Turn the other way',
        body: S`The table turns counterclockwise. The rider sees the puck veer right of its motion. Now the table turns clockwise.`,
        question: 'Which way does the rider see it veer?',
        figure: { widget: 'mech.rotating-frame', params: { clock: 0.7 }, controls: [], readout: false, locked: true },
        then: { set: { w: -0.8 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Left of its motion', correct: true, feedback: S`Reversing $\boldsymbol\omega$ reverses $-2m\,\boldsymbol\omega \times \mathbf v_{\rm rel}$.` },
            { text: 'Right, as before', feedback: S`The sideways force has the sign of the turning rate built into it.` },
            { text: 'Not at all', feedback: S`The table still turns, so the rider's axes still rotate.` }
          ]
        },
        reveal: S`The sideways apparent force is the Coriolis force. It depends on the velocity measured by the rider.`
      },
      {
        type: 'define', id: 'apparent',
        title: 'The apparent forces',
        term: 'Apparent forces in a moving frame',
        symbol: S`$\begin{aligned} & m\mathbf a_{\rm rel} = \mathbf F - m\mathbf a_O \\ & \quad - 2m\boldsymbol\omega \times \mathbf v_{\rm rel} \\ & \quad - m\dot{\boldsymbol\omega} \times \mathbf r \\ & \quad - m\boldsymbol\omega \times (\boldsymbol\omega \times \mathbf r) \end{aligned}$`,
        statement: S`The moving frame measures $\mathbf r$, $\mathbf v_{\rm rel}$, and $\mathbf a_{\rm rel}$ from its origin $O$. After $\mathbf F$ come the translation, Coriolis, Euler, and centrifugal terms.`,
        hypotheses: [S`The frame moves rigidly: origin acceleration $\mathbf a_O$ and turning rate $\boldsymbol\omega$.`, S`Speeds are far below the speed of light.`, S`$\mathbf F$ holds only real interactions.`]
      },
      {
        type: 'derive', id: 'operator',
        title: 'Where the terms come from',
        body: S`A vector $\mathbf A$ changes in the fixed frame as it does in the turning frame, plus the turning itself.`,
        steps: [
          { tex: S`\left(\dfrac{d\mathbf A}{dt}\right)_{\rm in} = \left(\dfrac{d\mathbf A}{dt}\right)_{\rm rel} + \boldsymbol\omega \times \mathbf A`, why: S`The turning basis vectors change at the rate $\boldsymbol\omega \times \mathbf e$.` },
          { tex: S`\mathbf v_{\rm in} = \mathbf v_{\rm rel} + \boldsymbol\omega \times \mathbf r`, why: S`Apply the rule to the position, with a fixed origin.` },
          { ask: 'Apply the rule again to the velocity.', tex: S`\mathbf a_{\rm in} = \mathbf a_{\rm rel} + 2\boldsymbol\omega \times \mathbf v_{\rm rel} + \dot{\boldsymbol\omega} \times \mathbf r + \boldsymbol\omega \times (\boldsymbol\omega \times \mathbf r)`, why: S`The product rule gives the $\dot{\boldsymbol\omega}$ term. One $\boldsymbol\omega\times\mathbf v_{\rm rel}$ comes from each velocity term.` },
          { tex: S`m\mathbf a_{\rm rel} = \mathbf F - m\,(\text{the other three terms})`, why: S`Newton's law holds for $\mathbf a_{\rm in}$. Move everything else to the force side.` }
        ]
      },
      {
        type: 'check', id: 'slots',
        title: 'Name the two main terms',
        body: S`A frame turns at constant $\boldsymbol\omega$ about a fixed origin.`,
        question: 'Fill in the law of motion.',
        answer: {
          kind: 'slots',
          template: S`$m\mathbf a_{\rm rel} = \mathbf F$ {0} {1}.`,
          tiles: [S`$-\,2m\boldsymbol\omega\times\mathbf v_{\rm rel}$`, S`$-\,m\boldsymbol\omega\times(\boldsymbol\omega\times\mathbf r)$`, S`$+\,2m\boldsymbol\omega\times\mathbf v_{\rm rel}$`, S`$-\,m\dot{\boldsymbol\omega}\times\mathbf r$`],
          solution: [S`$-\,2m\boldsymbol\omega\times\mathbf v_{\rm rel}$`, S`$-\,m\boldsymbol\omega\times(\boldsymbol\omega\times\mathbf r)$`],
          also: [[S`$-\,m\boldsymbol\omega\times(\boldsymbol\omega\times\mathbf r)$`, S`$-\,2m\boldsymbol\omega\times\mathbf v_{\rm rel}$`]],
          feedback: {
            '0:$+\\,2m\\boldsymbol\\omega\\times\\mathbf v_{\\rm rel}$': S`The Coriolis term moves to the force side with a minus sign.`,
            '1:$+\\,2m\\boldsymbol\\omega\\times\\mathbf v_{\\rm rel}$': S`The Coriolis term moves to the force side with a minus sign.`,
            '0:$-\\,m\\dot{\\boldsymbol\\omega}\\times\\mathbf r$': S`With constant $\boldsymbol\omega$, $\dot{\boldsymbol\omega} = 0$.`,
            '1:$-\\,m\\dot{\\boldsymbol\\omega}\\times\\mathbf r$': S`With constant $\boldsymbol\omega$, $\dot{\boldsymbol\omega} = 0$.`
          }
        },
        reveal: S`The centrifugal force points away from the axis. The Coriolis force is at right angles to the velocity that the rider measures.`
      },
      {
        type: 'check', id: 'earth',
        title: 'A car at the North Pole',
        body: S`The Earth turns at $\omega = 7.29 \times 10^{-5}$ rad/s. A car drives at $30$ m/s at the North Pole, where $\boldsymbol\omega$ is vertical.`,
        question: S`What is the Coriolis acceleration, in $\mathrm{m/s^2}$?`,
        answer: {
          kind: 'number', accept: [0.0044], tolerance: 0.0001, unit: 'm/s²', verify: () => 2 * 7.29e-5 * 30,
          feedback: {
            0.0022: S`The Coriolis term carries a factor of $2$.`
          }
        },
        reveal: S`$2\omega v = 2 \times 7.29\times10^{-5} \times 30 \approx 0.0044\ \mathrm{m/s^2}$. It is small, but it adds up over long times, as in weather.`
      },
      {
        type: 'discover', id: 'circle',
        title: 'Make a circle from nothing',
        body: S`Let the rider see the puck go around in a circle while no force acts on it.`,
        figure: { widget: 'mech.rotating-frame', controls: ['clock', 'rewind'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'circle' }, prompt: 'Drag the launch velocity so the rider sees a circle.' },
        reveal: S`A puck at rest on the floor circles for the rider. Here the Coriolis force points inward and is twice the outward centrifugal force.`
      },
      {
        type: 'counterexample', id: 'let-go',
        title: 'Let go at rest',
        claim: S`A body at rest with no force on it stays at rest, in every frame.`,
        body: S`Aim first. Then let the puck slide, and watch it from the table.`,
        figure: { widget: 'mech.rotating-frame', controls: ['clock', 'rewind'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'rest' }, prompt: 'Launch the puck so that it starts at rest for the rider.' },
        reveal: S`From the floor the puck starts with the speed of the table below it, $\omega r = 1.28$ m/s, and goes straight. The rider sees it drift outward and then curve. The centrifugal term starts the drift, and the Coriolis term bends it.`,
        drops: S`The claim needs an inertial frame. This frame turns, so a free body does not keep its velocity in it.`
      },
      {
        type: 'check', id: 'still',
        title: 'Sit on the carousel',
        body: S`A child sits still on a carousel, $2.5$ m from the axis. The carousel turns at $0.8$ rad/s.`,
        question: S`How large is the acceleration that the seat must give the child, in $\mathrm{m/s^2}$?`,
        answer: {
          kind: 'number', accept: [1.6], tolerance: 0.01, unit: 'm/s²', verify: () => 0.8 ** 2 * 2.5,
          feedback: {
            0: S`Rest on the carousel is motion in a circle for the ground. That needs an acceleration.`,
            2: S`That is the speed $\omega r$, in m/s. The acceleration is $\omega^2 r$.`
          }
        },
        reveal: S`$\omega^2 r = 0.64 \times 2.5 = 1.6\ \mathrm{m/s^2}$, inward. For the rider, the push of the seat balances the outward centrifugal force. The Coriolis force is absent, because $\mathbf v_{\rm rel} = 0$.`
      },
      {
        type: 'limits', id: 'checks',
        title: 'Test each term',
        body: S`Think about special cases of the law of motion.`,
        question: 'Which statements are correct?',
        answer: {
          kind: 'multi',
          options: [
            { text: 'On the axis, the centrifugal force vanishes.', correct: true, feedback: S`Its size is $m\omega^2$ times the distance from the axis.` },
            { text: 'At rest in the frame, Coriolis force vanishes.', correct: true, feedback: S`It is proportional to $\mathbf v_{\rm rel}$.` },
            { text: 'Coriolis force does no work in the frame.', correct: true, feedback: S`It is always at right angles to $\mathbf v_{\rm rel}$.` },
            { text: 'A train at constant velocity needs a centrifugal force.', feedback: S`With no rotation and no acceleration, the frame is inertial.` }
          ]
        },
        reveal: S`Each term has its own trigger: origin acceleration, turning, or motion within the turning frame.`,
        tests: [
          { name: 'Units', result: S`$\omega^2 r$ and $\omega v$ are both accelerations.` }
        ]
      },
      {
        type: 'check', id: 'elevator',
        title: 'Weigh yourself in an elevator',
        body: S`A $60$ kg person stands on a scale in an elevator that accelerates upward at $2\ \mathrm{m/s^2}$. Use $g = 9.81$.`,
        question: 'What force does the scale read, in newtons?',
        answer: {
          kind: 'number', accept: [709], tolerance: 1, unit: 'N', verify: () => 60 * (9.81 + 2),
          feedback: {
            589: S`That is the weight at rest. In the elevator's frame, add the apparent force $-m\mathbf a_O$, which points down.`,
            469: S`That is for downward acceleration. Upward $\mathbf a_O$ gives an apparent force downward, which the scale must also hold.`
          }
        },
        reveal: S`In the elevator frame, $N - mg - ma_O = 0$, so $N = 60 \times 11.81 \approx 709$ N.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Say which frame is inertial and why a rider sees bent paths.',
          'Use the centrifugal, Coriolis, translation, and Euler terms with their signs.',
          'Check any claim with a term-by-term special case.'
        ]
      }
    ]
  });

})();
