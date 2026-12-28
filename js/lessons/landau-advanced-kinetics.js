/* Card lessons for the module "landau-advanced-kinetics". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-advanced-kinetics', topicId, spec);

  /* Static line drawings. They take the text color, so both themes work. */
  const draw = (label, inner, caption, h = 140) => ({ html: S`<svg viewBox="0 0 320 ${h}" role="img" aria-label="${label}" style="display:block;width:100%;max-width:340px;height:auto;margin:0 auto" fill="none" stroke="currentColor" stroke-width="2" font-size="15">${inner}</svg>`, caption });
  const say = (x, y, text) => S`<text x="${x}" y="${y}" fill="currentColor" stroke="none" text-anchor="middle">${text}</text>`;
  const dot = (x, y, r = 8) => S`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
  const arrow = (x1, y1, x2, y2) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const tip = d => `${(x2 - 9 * Math.cos(a + d)).toFixed(1)} ${(y2 - 9 * Math.sin(a + d)).toFixed(1)}`;
    return S`<path d="M${x1} ${y1}L${x2} ${y2}M${tip(0.5)}L${x2} ${y2}L${tip(-0.5)}"/>`;
  };

  /* A curve y(x) sampled between two pixel positions. */
  const curve = (y, a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y(x).toFixed(1)}`; }).join('');
  const bell = (x, mid, width) => Math.exp(-((x - mid) ** 2) / (2 * width * width));

  register('collision-invariants', {
    objective: S`Show which averages collisions cannot change, and what can still change them.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'stop',
        title: 'Stop a cart dead',
        body: S`A $2$ kg cart hits a resting cart on a smooth track. Tune the second mass and the bounce.`,
        figure: { widget: 'mech.collision', params: { m2: 1, u1: 2, u2: 0, e: 0.6 }, controls: ['m2', 'e'] },
        answer: { kind: 'manipulate', goal: { all: [{ named: 'stop' }, { state: 'lost', near: 0, tolerance: 0.01 }] }, solution: { m2: 2, e: 1 }, prompt: 'Make the first cart stop completely, with no energy lost to heat.' },
        reveal: S`Equal masses with a full bounce swap velocities. All momentum and all kinetic energy pass to the second cart.`
      },
      {
        type: 'predict', id: 'stick',
        title: 'Now let them stick',
        body: S`The same equal carts now lose all their bounce, so they move on together.`,
        question: 'What share of the kinetic energy becomes heat?',
        figure: { widget: 'mech.collision', params: { m2: 2, u1: 2, u2: 0, e: 1, t: 3 }, controls: [], readout: false },
        then: { set: { e: 0 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Half of it', correct: true, feedback: S`The momentum stays at $4$ kg m/s, so both carts move at $1$ m/s. That leaves $2$ J of the $4$ J.` },
            { text: 'None of it', feedback: S`That needs a full bounce. Work out the speed from the momentum, then the energy.` },
            { text: 'All of it', feedback: S`Then both carts would stand still, and the momentum of $4$ kg m/s would be gone.` }
          ]
        },
        reveal: S`Momentum survives any internal force. Kinetic energy survives only an <strong>elastic</strong> collision, one with full bounce.`
      },
      {
        type: 'check', id: 'outcome',
        title: 'Which outcome can happen?',
        body: S`Two equal molecules collide elastically. Before, their velocities are $(400, 0)$ and $(0, 300)$ m/s.`,
        question: 'Which pair of velocities is possible afterward?',
        figure: draw('One molecule moves right and another moves up, toward the same point.', arrow(40, 32, 144, 32) + dot(40, 32) + arrow(160, 96, 160, 42) + dot(160, 92) + say(92, 20, '400 m/s') + say(212, 80, '300 m/s'), undefined, 106),
        answer: {
          kind: 'choice',
          options: [
            { text: S`$(200, 400)$ and $(200, -100)$`, correct: true, feedback: S`The sum is $(400, 300)$ and the squares add to $250{,}000$, as before.` },
            { text: S`$(200, 150)$ and $(200, 150)$`, feedback: S`Momentum matches, yet the energy of the relative motion is gone, half of the total. These molecules would have stuck.` },
            { text: S`$(500, 0)$ and $(-100, 300)$`, feedback: S`The momentum is right. The squared speeds add to $350{,}000$, which is too much.` },
            { text: S`$(400, 0)$ and $(0, -300)$`, feedback: S`Energy matches, but the vertical momentum flipped from $+300$ to $-300$.` }
          ]
        },
        reveal: S`Many outcomes are allowed. The total velocity and the relative speed stay fixed, while the relative direction can turn.`
      },
      {
        type: 'idea', id: 'invariant',
        title: 'What survives every collision',
        body: S`Label the velocities $\mathbf v, \mathbf v_1$ before and $\mathbf v', \mathbf v_1'$ after. A <strong>collision invariant</strong> $\psi$ has $\psi + \psi_1 = \psi' + \psi_1'$. Examples are $1$, $m\mathbf v$, and $\tfrac12 m v^2$.`,
        figure: draw('Two particles meet and leave with new velocities.', arrow(36, 30, 126, 66) + arrow(36, 110, 126, 74) + dot(138, 70, 7) + arrow(150, 66, 265, 40.5) + arrow(150, 74, 214.5, 99.5) + say(80, 36, 'v') + say(80, 112, 'v₁') + say(214, 38, 'v′') + say(196, 114, 'v₁′') + say(62, 134, 'before') + say(248, 134, 'after'))
      },
      {
        type: 'discover', id: 'gas',
        title: 'Watch a gas collide',
        body: S`Hard discs collide with perfect bounces. Keep an eye on the mean square speed.`,
        figure: { widget: 'stat.gas-relax', params: { start: 'one' }, controls: ['t', { type: 'slider', key: 't', label: 'Time' }] },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: 'Stop after between 110 and 130 collisions.' },
        reveal: S`Each disc has changed its speed about twice. The mean square speed did not move, because each collision keeps the sum of the two squares.`
      },
      {
        type: 'derive', id: 'vanish',
        title: 'Why collisions add nothing',
        body: S`Let $f\,d^3x\,d^3v$ count particles, and $C[f]$ be the collision gain minus loss. Here $f' = f(\mathbf v')$ and $B \ge 0$ weighs each encounter.`,
        figure: draw('Collisions bring particles into the velocity v and take others out of it.', S`<circle cx="160" cy="40" r="20" fill="currentColor" fill-opacity="0.12"/>` + arrow(40, 40, 132, 40) + arrow(188, 40, 280, 40) + say(160, 45, 'v') + say(82, 26, 'gain') + say(238, 26, 'loss') + say(82, 66, "f′ f₁′") + say(238, 66, 'f f₁'), undefined, 80),
        steps: [
          { tex: S`\int \psi\, C[f]\, d^3v = \int \psi\, B\,(f' f_1' - f f_1)`, why: S`The integral runs over $\mathbf v$, $\mathbf v_1$, and the outgoing direction.` },
          { tex: S`= \tfrac12\int (\psi + \psi_1)\, B\,(f' f_1' - f f_1)`, why: S`Swapping the names of two identical particles leaves the integral unchanged.` },
          { tex: S`= \tfrac14\int (\psi + \psi_1 - \psi' - \psi_1')\, B\,(f' f_1' - f f_1)`, why: S`Swapping before and after reverses the sign of the bracket with $f$. The measure and $B$ are unchanged.` },
          { ask: 'What is the first bracket for a collision invariant?', tex: S`\int \psi\, C[f]\, d^3v = 0`, why: S`The bracket vanishes in every collision.` }
        ]
      },
      {
        type: 'check', id: 'laws',
        title: 'Match moment to law',
        body: S`Multiply the kinetic equation for $f$ by $\psi$ and integrate over velocity.`,
        question: 'Which balance law does each choice give?',
        answer: {
          kind: 'slots',
          template: S`$\psi = 1$ gives {0}, $\psi = m\mathbf v$ gives {1}, and $\psi = \tfrac12 m v^2$ gives {2}`,
          tiles: ['number', 'momentum', 'kinetic energy', 'entropy'],
          solution: ['number', 'momentum', 'kinetic energy'],
          feedback: {
            '0:entropy': S`Entropy involves $\ln f$, which depends on the gas itself. The weight $1$ counts particles.`,
            '2:entropy': S`$\tfrac12 m v^2$ is the energy of motion of one particle.`
          }
        },
        reveal: S`These are the starting points of fluid equations.`
      },
      {
        type: 'check', id: 'which',
        title: 'Test some candidates',
        body: S`Take identical particles in elastic collisions.`,
        question: S`Which choices of $\psi$ give a zero collision integral for every $f$?`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$7$, a constant`, correct: true, feedback: S`Two particles go in and two come out.` },
            { text: S`$m v_y$`, correct: true, feedback: S`Each component of momentum is conserved.` },
            { text: S`$v^2$`, correct: true, feedback: S`It is kinetic energy up to a constant factor.` },
            { text: S`Speed $|\mathbf v|$`, feedback: S`Speeds $3$ and $4$ can become $0$ and $5$. The sum of squares holds, the sum of speeds does not.` },
            { text: S`$v_x^2$`, feedback: S`A collision can turn motion from the $x$ direction into the $y$ direction.` }
          ]
        },
        reveal: S`Only combinations of number, momentum, and energy survive every collision.`
      },
      {
        type: 'define', id: 'statement',
        title: 'The collision theorem',
        term: 'Vanishing collision moments',
        symbol: S`$\int \psi\, C[f]\, d^3v = 0$`,
        statement: S`Collisions alone cannot change the local density of particles, momentum, or kinetic energy.`,
        hypotheses: ['One species in a dilute classical gas.', 'Binary, elastic collisions that happen at one place.', 'Molecular chaos: incoming partners are uncorrelated.', S`$\psi$ is a collision invariant, and the integrals converge.`]
      },
      {
        type: 'counterexample', id: 'field',
        title: 'Switch on a field',
        claim: 'Since collisions conserve momentum, the momentum of the gas cannot change.',
        body: S`Ions with $n = 10^{15}\ \mathrm{m^{-3}}$ and charge $1.6\times10^{-19}$ C sit in a field of $1000$ V/m.`,
        question: S`How fast does the momentum density change, in N/m³?`,
        figure: draw('Charged particles all pushed the same way by a uniform field.', [30, 70, 110].map(y => arrow(20, y, 280, y)).join('') + [[90, 50], [180, 90], [230, 48], [130, 92]].map(p => dot(p[0], p[1])).join('') + say(160, 132, 'field E')),
        answer: {
          kind: 'number', accept: [0.16], tolerance: 0.002, unit: 'N/m³', verify: () => 1e15 * 1.6e-19 * 1000,
          feedback: {
            0: S`Collisions add nothing, but the field pushes every ion between collisions.`,
            1000: S`That is the field. The force per volume is $nqE$.`
          }
        },
        reveal: S`The force density is $nqE = 0.16$ N/m³. The momentum comes from the field.`,
        drops: 'Only the absence of external forces fails. Collisions still conserve momentum.'
      },
      {
        type: 'limits', id: 'grains',
        title: 'Use sticky grains',
        body: S`Sand grains lose some bounce in every hit.`,
        question: 'Which collision moments still vanish?',
        figure: { widget: 'mech.collision', params: { m2: 2, u1: 2, u2: -1, e: 0.5, t: 0 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Number and momentum only', correct: true, feedback: S`Grains survive the hit and push each other equally. Kinetic energy turns into heat.` },
            { text: 'Number, momentum, and energy', feedback: S`Each hit removes kinetic energy, so that moment is negative.` },
            { text: 'Number only', feedback: S`The two grains still push each other with equal and opposite forces.` }
          ]
        },
        reveal: S`A granular gas cools. Its number and momentum balances keep the same form.`,
        tests: [{ name: 'Units', result: S`The moment of $C$ with $\psi = 1$ is particles per volume per second.` }]
      },
      {
        type: 'check', id: 'continuity',
        title: 'Zero is not constant',
        body: S`With $\psi = 1$ the gas obeys $\partial_t n + \nabla\cdot\mathbf j = 0$. The flux $j_x$ grows from $2.0$ to $2.6 \times 10^{20}\ \mathrm{m^{-2}s^{-1}}$ over $0.5$ m.`,
        question: S`What is $\partial_t n$, in units of $10^{20}\ \mathrm{m^{-3}s^{-1}}$?`,
        figure: draw('A slab with a small flux entering and a larger flux leaving.', S`<rect x="110" y="25" width="100" height="80"/>` + arrow(40, 65, 105, 65) + arrow(215, 65, 310, 65) + say(65, 45, '2.0') + say(270, 45, '2.6') + say(160, 125, '0.5 m')),
        answer: {
          kind: 'number', accept: [-1.2], tolerance: 0.01, verify: () => -(2.6 - 2.0) / 0.5,
          feedback: {
            1.2: S`More leaves than enters, so the density falls.`,
            '-0.6': S`Divide the difference by the length of the slab, $0.5$ m.`,
            0: S`Collisions do not create particles, yet particles can stream away.`
          }
        },
        reveal: S`$\partial_t n \approx -0.6/0.5 = -1.2$ in these units. Streaming moves what collisions keep.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Test whether an outcome conserves momentum and energy.',
          S`Explain why invariants give $\int\psi\,C[f]\,d^3v = 0$.`,
          'Separate collisions from streaming and external forces.'
        ]
      }
    ]
  });

  register('h-theorem-equilibrium', {
    objective: S`Use the H theorem to say where collisions drive a gas, and under which assumptions.`,
    minutes: 10,
    cards: [
      {
        type: 'predict', id: 'settle',
        title: 'One speed for all',
        body: S`All $120$ discs start with the same speed and bounce without loss. The dashed curve shows the spread of speeds they settle to.`,
        question: 'How many collisions does each disc need to come close to it?',
        figure: { widget: 'stat.gas-relax', params: { start: 'one', t: 0 }, controls: [], readout: false },
        then: { set: { t: 0.8 }, animate: 'glide' },
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: 'A few', correct: true, feedback: S`The gas made $235$ collisions, and each one involves two discs. That is about $4$ per disc.` },
            { text: 'About a hundred', feedback: S`One hit can change a speed by a large factor. A few hits per disc are enough.` },
            { text: 'Many thousands', feedback: S`Each hit reshuffles two speeds at once, so the start is lost quickly.` }
          ]
        },
        reveal: S`Collisions reach the final spread of speeds within a few encounters per particle.`
      },
      {
        type: 'discover', id: 'forget',
        title: 'Start fast and slow',
        body: S`Now half the discs start fast and half slow, with the same mean square speed. The excess of $H$ measures how far the bars are from the dashed curve.`,
        figure: { widget: 'stat.gas-relax', params: { start: 'two' }, controls: ['t'] },
        answer: { kind: 'manipulate', goal: { named: 'relax' }, prompt: S`Run until the excess of $H$ is below $0.15$.` },
        reveal: S`The bars settle to the same curve as before. Collisions keep number, momentum, and energy, and these fix the curve. The gas forgets every other detail of its start.`
      },
      {
        type: 'idea', id: 'h',
        title: 'One number that falls',
        body: S`Define $H = \int f \ln(f/f_*)\,d^3v$ per unit volume, with a fixed reference $f_*$ that makes the logarithm a pure number. Boltzmann's theorem says collisions cannot raise $H$.`,
        figure: { widget: 'stat.gas-relax', params: { start: 'one', t: 2 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'discover', id: 'uphill',
        title: 'Catch it going up',
        body: S`The theorem concerns a very large dilute gas. This box holds only $120$ discs.`,
        figure: { widget: 'stat.gas-relax', params: { start: 'one' }, controls: ['t', { type: 'slider', key: 't', label: 'Time' }] },
        answer: { kind: 'manipulate', goal: { named: 'uphill' }, prompt: S`In the second half of the run, stop where $H$ has just risen.` },
        reveal: S`A small sample jitters. The theorem describes the smooth density $f$, and fluctuations around it shrink as the number of particles grows.`
      },
      {
        type: 'derive', id: 'proof',
        title: 'Why H cannot rise',
        body: S`Write $X = f' f_1'$ for the pair after a collision and $Y = f f_1$ for the pair before.`,
        steps: [
          { tex: S`\frac{dH}{dt} = \int C[f]\,\ln\frac{f}{f_*}\,d^3v`, why: S`The gas is uniform and unforced, and $\int C\,d^3v = 0$ removes the other term.` },
          { tex: S`\frac{dH}{dt} = \tfrac14\int B\,(X - Y)\ln\frac{Y}{X}`, why: S`Use the same swaps as for collision invariants, with $\psi = \ln(f/f_*)$.` },
          { ask: 'What sign has $(X - Y) \\ln(X/Y)$?', tex: S`(X - Y)\ln\frac{X}{Y} \ge 0`, why: S`The logarithm increases, so both factors have the same sign.` },
          { tex: S`\frac{dH}{dt} = -\tfrac14\int B\,(X-Y)\ln\frac{X}{Y} \le 0`, why: S`$B$ is never negative.` }
        ]
      },
      {
        type: 'check', id: 'term',
        title: 'Weigh one encounter',
        body: S`In one group of encounters, $X = 1$ and $Y = 3$ in matching units.`,
        question: S`What is $(X - Y)\ln(X/Y)$?`,
        figure: draw('The product against the ratio X over Y. It touches zero at X equals Y and is positive elsewhere.', S`<path d="M20 86H312M20 6V86M95 80V92"/><path d="${curve(x => 86 - 17 * ((x - 20) / 75 - 1) * Math.log((x - 20) / 75), 23, 310)}" stroke-width="3"/>` + say(95, 106, 'X = Y') + say(286, 106, 'X/Y') + say(150, 26, '(X − Y) ln(X/Y)'), undefined, 112),
        answer: {
          kind: 'number', accept: [2.197], tolerance: 0.01, verify: () => (1 - 3) * Math.log(1 / 3),
          feedback: {
            '-2.197': S`Both factors are negative, so their product is positive.`,
            1.099: S`That is $\ln 3$. Multiply by the difference, $2$ in size.`
          }
        },
        reveal: S`$(-2)(-\ln 3) \approx 2.197$. With $X = 3$ and $Y = 1$ the product is the same. Any imbalance lowers $H$.`
      },
      {
        type: 'check', id: 'maxwell',
        title: 'When does H stop?',
        body: S`$H$ stops falling when $X = Y$ in every collision. Then $\ln f + \ln f_1$ is conserved, so $\ln f$ is built from invariants.`,
        question: 'Fill in the form of the equilibrium.',
        answer: {
          kind: 'slots',
          template: S`$\ln f = a + \mathbf b \cdot$ {0} $+ c$ {1}, with $c$ {2}.`,
          tiles: [S`$\mathbf v$`, S`$v^2$`, S`$< 0$`, S`$> 0$`],
          solution: [S`$\mathbf v$`, S`$v^2$`, S`$< 0$`],
          feedback: {
            '2:$> 0$': S`Then $f$ would grow without bound at high speed, and the particle number would diverge.`
          }
        },
        reveal: S`Completing the square gives a Gaussian around a drift velocity $\mathbf u$: the Maxwell distribution.`
      },
      {
        type: 'define', id: 'theorem',
        title: 'The H theorem',
        term: 'H theorem',
        symbol: S`$\dfrac{dH}{dt} \le 0$`,
        statement: S`Equality holds only for $f = n\left(\dfrac{m}{2\pi k_BT}\right)^{3/2} e^{-m|\mathbf v - \mathbf u|^2/2k_BT}$, when the collisions connect all velocities.`,
        hypotheses: ['The gas is uniform, closed, and classical.', 'Only elastic binary collisions act.', 'Incoming partners are uncorrelated (molecular chaos).', S`$B \ge 0$ with forward and reverse symmetry.`]
      },
      {
        type: 'discover', id: 'heavy',
        title: 'Heavier molecules',
        body: S`This is the equilibrium curve of speeds in three dimensions. The figure writes $kT$ for $k_BT$. Change the mass and the temperature.`,
        figure: { widget: 'stat.speeds', params: { T: 1, M: 1 }, controls: ['T', 'M'] },
        answer: { kind: 'manipulate', goal: { named: 'same' }, prompt: S`Set $m = 4$, then bring the curve back onto the dashed one.` },
        reveal: S`The curve depends on $k_BT/m$ alone. Four times the mass needs four times the temperature.`
      },
      {
        type: 'check', id: 'nitrogen',
        title: 'Speed of nitrogen',
        body: S`The most common speed is $\sqrt{2k_BT/m}$. Take $T = 300$ K, $m = 4.65 \times 10^{-26}$ kg, and $k_B = 1.38 \times 10^{-23}$ J/K.`,
        question: 'What is it, in m/s?',
        answer: {
          kind: 'number', accept: [422], tolerance: 3, unit: 'm/s', verify: () => Math.sqrt(2 * 1.38e-23 * 300 / 4.65e-26),
          feedback: {
            298: S`The factor $2$ is missing under the root.`,
            517: S`That is $\sqrt{3k_BT/m}$, the root mean square speed.`
          }
        },
        reveal: S`About $422$ m/s, somewhat faster than sound in air. That is the expected order, since sound travels by molecular motion.`
      },
      {
        type: 'counterexample', id: 'wall',
        title: 'Touch a cold wall',
        claim: 'The entropy of a gas never decreases.',
        body: S`A gas stays in equilibrium while a wall slowly cools it from $400$ K to $300$ K at fixed volume. The molecules are point particles.`,
        question: S`What is the change of entropy per molecule, in units of $k_B$?`,
        figure: draw('A box of gas with heat leaving through its right wall.', S`<rect x="40" y="25" width="180" height="90"/><path d="M220 25V115" stroke-width="7"/>` + [[70, 50], [110, 90], [150, 45], [180, 85]].map(p => dot(p[0], p[1], 5)).join('') + arrow(228, 70, 290, 70) + say(270, 55, 'heat') + say(225, 135, 'cold wall')),
        answer: {
          kind: 'number', accept: [-0.43], tolerance: 0.01, verify: () => 1.5 * Math.log(300 / 400),
          feedback: {
            0.43: S`Cooling narrows the velocity distribution, so entropy falls.`,
            '-0.29': S`The heat capacity per molecule is $\tfrac32 k_B$, not $1\,k_B$.`,
            '-0.375': S`That divides the heat by one temperature. The temperature changes, so integrate $dQ/T$.`
          }
        },
        hint: S`$dS = \tfrac32 k_B\, dT/T$.`,
        reveal: S`$\tfrac32 \ln(3/4) \approx -0.43$. The wall and the outside gain at least as much.`,
        drops: 'Only isolation fails. The H theorem speaks of a closed gas with collisions alone.'
      },
      {
        type: 'limits', id: 'reverse',
        title: 'Play the film backward',
        body: S`Each collision can run backward. Reverse every velocity in a relaxed gas: it retraces its path, and $H$ climbs back.`,
        question: 'Why does this not disprove the theorem?',
        figure: { widget: 'stat.gas-relax', params: { start: 'two', t: 2 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Reversed partners are correlated, breaking the assumption', correct: true, feedback: S`The reversed state is finely arranged. Molecular chaos does not describe it.` },
            { text: 'Collisions cannot run backward', feedback: S`Elastic collisions run equally well both ways.` },
            { text: 'Energy is lost on the way', feedback: S`The discs bounce perfectly. Energy stays fixed.` }
          ]
        },
        reveal: S`The inequality belongs to a statistical assumption about incoming pairs, together with the mechanics.`,
        tests: [{ name: 'Sign', result: S`Entropy is $S = -k_B H$ plus a constant, so here it cannot fall.` }]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Predict the final speed curve from the conserved totals.',
          S`Show that $dH/dt \le 0$ by the sign of $(X-Y)\ln(X/Y)$.`,
          'Name the assumptions that make the arrow of time appear.'
        ]
      }
    ]
  });

  register('relaxation-and-transport', {
    objective: S`Use one relaxation time to predict how a disturbance fades and how particles spread.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'push',
        title: 'Let a push fade',
        body: S`Every particle gets the same push. Friction and random kicks then act, with relaxation time $\tau = 3$. Drag the time mark along the axis.`,
        figure: { widget: 'stat.relaxation', params: { tau: 3, t: 1 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'efold' }, prompt: 'Set the time mark to exactly one relaxation time.' },
        reveal: S`After one relaxation time $\tau$, a share $e^{-1} \approx 37\%$ of the average push remains. The random spread does not fade with it.`
      },
      {
        type: 'predict', id: 'longer',
        title: 'Less frequent collisions',
        body: S`The mark stays at $t = 3$. The relaxation time changes from $3$ to $6$.`,
        question: 'How much of the push is left at the mark?',
        figure: { widget: 'stat.relaxation', params: { tau: 3, t: 3 }, controls: [], readout: false },
        then: { set: { tau: 6 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'About 61%', correct: true, feedback: S`$e^{-3/6} = e^{-0.5} \approx 0.61$.` },
            { text: 'About 74%, twice as much', feedback: S`Doubling $\tau$ halves the exponent. It does not double what is left.` },
            { text: 'About 14%', feedback: S`That is $e^{-2}$. A longer $\tau$ means slower fading.` }
          ]
        },
        reveal: S`A long relaxation time means the gas holds on to its history longer.`
      },
      {
        type: 'idea', id: 'bgk',
        title: 'One time for all collisions',
        body: S`The <strong>relaxation-time model</strong> replaces the collision term by $-(f - f_M)/\tau$. Here $f_M$ is the Maxwell distribution with the same local density, mean velocity, and energy as $f$.`,
        figure: draw('A curve with two bumps relaxes toward one bell curve.', S`<path d="M20 120H300"/><path d="${curve(x => 120 - 88 * (bell(x, 110, 16) + bell(x, 210, 16)), 24, 296, 100)}" stroke-width="3"/><path d="${curve(x => 120 - 88 * 2 * 16 / Math.hypot(50, 16) * bell(x, 160, Math.hypot(50, 16)), 24, 296)}" stroke-width="3" stroke-dasharray="6 5"/>` + say(84, 40, 'f') + say(160, 54, 'target'), 'Both curves have the same area and the same mean energy.')
      },
      {
        type: 'check', id: 'excess',
        title: 'Fade an excess',
        body: S`In a uniform gas, $f - f_M$ starts at $0.80$ in some units. Take $\tau = 2$ ns.`,
        question: S`What is left after $6$ ns?`,
        answer: {
          kind: 'number', accept: [0.0398], tolerance: 0.001, verify: () => 0.8 * Math.exp(-6 / 2),
          feedback: {
            0.05: S`That is $e^{-3}$. Multiply by the starting value $0.80$.`,
            0.267: S`That divides by $3$. The decay is exponential.`,
            0.108: S`The exponent is $-t/\tau = -3$.`
          }
        },
        reveal: S`$0.80\,e^{-3} \approx 0.040$.`
      },
      {
        type: 'derive', id: 'solve',
        title: 'Solve the model',
        body: S`Take a uniform gas with no force: $\partial_t f = -(f - f_M)/\tau$.`,
        figure: draw('An excess that decays smoothly toward zero.', S`<path d="M30 120H300M30 15V120"/><path d="M30 25C90 90 140 114 300 118" stroke-width="3"/>` + say(70, 30, 'excess') + say(290, 138, 'time')),
        steps: [
          { tex: S`\int \psi\,(f - f_M)\,d^3v = 0`, why: S`$f_M$ was chosen to match number, momentum, and energy.` },
          { tex: S`\partial_t \int \psi f\, d^3v = 0`, why: S`So those moments stay fixed, and therefore $f_M$ is constant.` },
          { ask: 'What equation does g = f − f_M obey?', tex: S`\partial_t g = -g/\tau`, why: S`The target does not change in time.` },
          { tex: S`f(t) = f_M + [f(0) - f_M]\,e^{-t/\tau}`, why: S`This is a weighted average of $f(0)$ and $f_M$, so it stays nonnegative.` }
        ]
      },
      {
        type: 'define', id: 'model',
        title: 'The model and its range',
        term: 'BGK relaxation model',
        symbol: S`$C = -\dfrac{f - f_M}{\tau}$`,
        statement: S`Collisions are modeled as a steady pull toward a local Maxwell distribution. It is an approximation to the true collision term.`,
        hypotheses: [S`$\tau > 0$, here independent of particle velocity.`, S`$f_M$ has the same density, momentum, and energy as $f$.`, 'The gas is dilute and classical.']
      },
      {
        type: 'counterexample', id: 'target',
        title: 'Pick the wrong target',
        claim: 'Relaxing toward any Maxwell distribution conserves energy.',
        body: S`A uniform gas at $600$ K relaxes toward a fixed Maxwellian at $300$ K. Both have the same density, and neither drifts.`,
        question: S`What is the gas temperature after one $\tau$, in kelvin?`,
        figure: draw('A wide velocity curve moves toward a narrower one.', S`<path d="M20 120H300"/><path d="${curve(x => 120 - 98 / Math.SQRT2 * bell(x, 160, 32 * Math.SQRT2), 24, 296)}" stroke-width="3"/><path d="${curve(x => 120 - 98 * bell(x, 160, 32), 24, 296)}" stroke-width="3" stroke-dasharray="6 5"/>` + say(72, 84, '600 K') + say(216, 40, '300 K')),
        answer: {
          kind: 'number', accept: [410], tolerance: 3, unit: 'K', verify: () => 300 + 300 * Math.exp(-1),
          feedback: {
            300: S`That is the target, reached only after many $\tau$.`,
            190: S`Only the difference from the target fades: $300 + 300/e$.`,
            221: S`That is $600/e$. The temperature tends to $300$ K, not to zero.`
          }
        },
        hint: S`Mean energy is linear in $f$.`,
        reveal: S`$T = 300 + 300\,e^{-1} \approx 410$ K. Energy left the gas, so this target describes a reservoir.`,
        drops: 'Only the matching of moments fails.'
      },
      {
        type: 'check', id: 'knudsen',
        title: 'Is the gas a fluid?',
        body: S`At $1$ Pa, air molecules travel about $\ell = 7$ mm between collisions. A vacuum gap has gradients over $L = 5$ mm.`,
        question: S`What does the Knudsen number $\mathrm{Kn} = \ell/L$ tell you?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'About 1.4: ordinary fluid equations fail', correct: true, feedback: S`A molecule often crosses the whole gradient without a collision.` },
            { text: 'About 0.7: ordinary fluid equations hold', feedback: S`That is $L/\ell$, and even $0.7$ would not be small.` },
            { text: 'About 1.4: fluid equations improve', feedback: S`A large number means few collisions on the scale of interest.` }
          ]
        },
        reveal: S`Fluid equations need $\mathrm{Kn} \ll 1$, plus their other assumptions. Here you need a kinetic description.`
      },
      {
        type: 'discover', id: 'spread',
        title: 'Tune the spreading',
        body: S`How fast particles spread is set by $D = \sigma_v^2\tau$. Here $\sigma_v$ is the thermal velocity spread.`,
        figure: { widget: 'stat.relaxation', params: { tau: 4, spread: 1, t: 6 }, controls: ['spread', 'tau'] },
        answer: { kind: 'manipulate', goal: { named: 'diffusion' }, prompt: S`With $\sigma_v = 3$, reach $D = 18$.` },
        reveal: S`You need $\tau = 2$. $D$ is the area under the velocity correlation $\sigma_v^2 e^{-t/\tau}$.`
      },
      {
        type: 'check', id: 'two-regimes',
        title: 'Short and long times',
        body: S`For this correlation model, $\langle \Delta x^2\rangle = 2\sigma_v^2\tau\,[t - \tau(1 - e^{-t/\tau})]$ in one direction.`,
        question: 'Fill in the two limits.',
        answer: {
          kind: 'slots',
          template: S`For $t \ll \tau$ it is {0}. For $t \gg \tau$ it is {1}.`,
          tiles: [S`$\sigma_v^2 t^2$`, S`$2Dt$`, S`$Dt^2$`, S`$\sigma_v^2 t$`],
          solution: [S`$\sigma_v^2 t^2$`, S`$2Dt$`],
          feedback: {
            '0:$2Dt$': S`Before any collision, particles fly straight. Distance grows like $t$, so its square like $t^2$.`,
            '1:$\\sigma_v^2 t$': S`Check units: that is m²/s, not m².`
          }
        },
        hint: S`Expand $e^{-x} \approx 1 - x + x^2/2$ for small $x$.`,
        reveal: S`Straight flight first, then a random walk.`
      },
      {
        type: 'check', id: 'air',
        title: 'Diffusion in air',
        body: S`For one velocity component in air, take $\sigma_v = 290$ m/s and $\tau = 2 \times 10^{-10}$ s.`,
        question: S`What is $D$, in units of $10^{-5}$ m²/s?`,
        answer: {
          kind: 'number', accept: [1.68], tolerance: 0.05, verify: () => 290 ** 2 * 2e-10 / 1e-5,
          feedback: {
            0.0058: S`That is $\sigma_v\tau$. Square the speed.`,
            3.36: S`$D = \sigma_v^2\tau$. The factor $2$ belongs to $\langle\Delta x^2\rangle = 2Dt$.`
          }
        },
        reveal: S`$D \approx 1.7 \times 10^{-5}$ m²/s. Measured gas diffusion in air is of this order.`
      },
      {
        type: 'limits', id: 'perfume',
        title: 'Wait for a smell',
        body: S`Take $D = 1.7 \times 10^{-5}$ m²/s and still air. A smell must spread $3$ m.`,
        question: S`About how many hours does $L^2 = 2Dt$ give?`,
        figure: draw('A bottle of perfume and a person three meters away.', S`<path d="M38 100V70H45V55H55V70H62V100Z"/><circle cx="270" cy="55" r="12"/><path d="M270 67V100M255 80H285"/><path d="M50 118H270M50 112v12M270 112v12"/>` + say(160, 136, '3 m')),
        answer: { kind: 'estimate', min: 0, max: 150, step: 1, value: 74, tolerance: 12, unit: 'hours', verify: () => 9 / (2 * 1.7e-5) / 3600 },
        reveal: S`About $74$ hours. Real rooms are much faster, because air currents carry the molecules. The model leaves that out.`,
        tests: [{ name: 'Units', result: S`$\sigma_v^2\tau$ is in m²/s.` }]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Predict exponential relaxation toward a matching Maxwellian.`,
          S`Use the Knudsen number to judge a fluid description.`,
          S`Get $D = \sigma_v^2\tau$ and tell straight flight from diffusion.`
        ]
      }
    ]
  });

  register('fluctuation-response', {
    objective: S`Predict how a system answers a small push from how much it jitters at rest.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'jitter',
        title: 'Balls that keep hopping',
        body: S`One random ball at a time hops to the other half of a box. Run the hops.`,
        figure: { widget: 'stat.microstates', params: { count: 100, steps: 0 }, controls: ['steps'] },
        answer: { kind: 'manipulate', goal: { named: 'steady' }, prompt: 'Hop until the split is close to as even as it gets.' },
        reveal: S`Once near even, the count keeps wobbling. That restless wobble is a <strong>fluctuation</strong>, and it carries information about how the system answers a push.`
      },
      {
        type: 'predict', id: 'more',
        title: 'Collect many more',
        body: S`Fair random trials run one by one. The graph follows the share of successes after $60$ trials. Now run $5000$.`,
        question: 'How much smaller is the typical miss from one half?',
        figure: { widget: 'prob.large-numbers', params: { p: 0.5, n: 60 }, controls: [], readout: false },
        then: { set: { n: 5000 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'About 9 times', correct: true, feedback: S`The typical miss falls as $1/\sqrt N$, and $\sqrt{5000/60} \approx 9$.` },
            { text: 'About 80 times', feedback: S`That is the ratio of the trial numbers. The miss falls like its square root.` },
            { text: 'Not at all', feedback: S`The surplus count wanders further, but the share settles.` }
          ]
        },
        reveal: S`Relative fluctuations shrink with size. That is why a glass of water has a sharp temperature and pressure.`
      },
      {
        type: 'idea', id: 'ensemble',
        title: 'Push and average',
        body: S`Hold the temperature $T$ fixed. A small field $h$ couples to a quantity $A$: the energy becomes $H_0 - hA$. Each state has weight $e^{-\beta (H_0 - hA)}$, with $\beta = 1/k_BT$. Angle brackets mean the weighted average.`,
        figure: draw('A field tilts the balance between two states, up and down.', S`<path d="M70 104H150M200 56H280" stroke-width="3"/>` + arrow(110, 96, 110, 66) + arrow(240, 16, 240, 46) + arrow(26, 110, 26, 40) + say(26, 130, 'h') + say(110, 126, 'lower energy') + say(240, 78, 'higher energy'))
      },
      {
        type: 'check', id: 'spin',
        title: 'One spin in a field',
        body: S`A spin takes $s = \pm 1$ with energy $-hs$. Take $\beta h = 0.5$.`,
        question: S`What is the mean $\langle s\rangle$?`,
        answer: {
          kind: 'number', accept: [0.462], tolerance: 0.003, verify: () => Math.tanh(0.5),
          feedback: {
            0.5: S`That is $\beta h$, a good guess only for tiny fields. Average the two Boltzmann weights.`,
            0.731: S`That is the chance of $+1$. Subtract the chance of $-1$.`,
            1.649: S`That is one weight, $e^{0.5}$. Divide by the sum of both weights.`
          }
        },
        hint: S`$\langle s\rangle = (e^{0.5} - e^{-0.5})/(e^{0.5} + e^{-0.5})$.`,
        reveal: S`$\langle s\rangle = \tanh 0.5 \approx 0.462$.`
      },
      {
        type: 'derive', id: 'identity',
        title: 'Response from jitter',
        body: S`Let $Z(h) = \sum_s e^{-\beta [H_0(s) - hA(s)]}$, a sum over all states $s$.`,
        figure: draw('A curve of the mean against the field, with its slope marked.', S`<path d="M30 70H300M160 10V130"/><path d="${curve(x => 70 - 45 * Math.tanh((x - 160) / 50), 30, 300)}" stroke-width="3"/><path d="M105 119.5L215 20.5" stroke-dasharray="5 4"/>` + say(290, 88, 'h') + say(134, 22, 'mean') + say(240, 17, 'slope')),
        steps: [
          { tex: S`\frac{\partial \ln Z}{\partial h} = \beta \langle A\rangle`, why: S`Differentiating each weight brings down $\beta A$. Then divide by $Z$.` },
          { tex: S`\frac{\partial \langle A\rangle}{\partial h} = \frac{1}{\beta}\frac{\partial^2 \ln Z}{\partial h^2}`, why: S`Differentiate once more.` },
          { ask: 'The derivative hits both a sum and Z. What combination appears?', tex: S`\chi = \beta\left(\langle A^2\rangle - \langle A\rangle^2\right)`, why: S`The quotient rule gives the mean square minus the squared mean.` },
          { tex: S`\chi = \beta\,\mathrm{Var}(A) \ge 0`, why: S`A variance is never negative. Here $\chi = \partial\langle A\rangle/\partial h$.` }
        ]
      },
      {
        type: 'check', id: 'biased',
        title: 'Response of a biased spin',
        body: S`A spin $s = \pm1$ already has $\langle s\rangle = 0.6$, at $\beta = 4\ \mathrm{J^{-1}}$.`,
        question: S`What is $\chi = \partial\langle s\rangle/\partial h$, in $\mathrm{J^{-1}}$?`,
        answer: {
          kind: 'number', accept: [2.56], tolerance: 0.01, verify: () => 4 * (1 - 0.6 ** 2),
          feedback: {
            4: S`That uses $\langle s^2\rangle = 1$ alone. Subtract $\langle s\rangle^2$.`,
            0.64: S`That is the variance. Multiply by $\beta$.`,
            1.6: S`Subtract the square of the mean, $0.36$, not the mean.`
          }
        },
        reveal: S`$\mathrm{Var}(s) = 1 - 0.36 = 0.64$, so $\chi = 2.56\ \mathrm{J^{-1}}$. A spin that is already aligned responds less.`
      },
      {
        type: 'discover', id: 'heat',
        title: 'The same rule for heat',
        body: S`For energy, the rule reads $C = \mathrm{Var}(E)/k_BT^2$. A two-level system shows its heat capacity $C$.`,
        figure: { widget: 'stat.boltzmann-ladder', params: { kind: 'two', g: 1, T: 1.5 }, controls: ['T'] },
        answer: { kind: 'manipulate', goal: { named: 'peak' }, prompt: 'Find the temperature where the heat capacity peaks.' },
        reveal: S`When very cold, the system sits in the ground state and its energy hardly varies. When very hot, $T^2$ in the denominator wins. The peak lies near $k_BT = 0.42$ gaps.`
      },
      {
        type: 'define', id: 'theorem',
        title: 'The static relation',
        term: 'Fluctuation-response relation',
        symbol: S`$\chi = \beta\,\mathrm{Var}(A)$`,
        statement: S`The equilibrium response of $\langle A\rangle$ to its field equals $\beta$ times the equilibrium variance of $A$.`,
        hypotheses: ['Canonical equilibrium at fixed positive temperature.', 'Classical states, or quantities that commute with the energy.', S`The field couples as $-hA$.`, S`$Z(h)$ is finite and can be differentiated.`]
      },
      {
        type: 'check', id: 'together',
        title: 'Spins that move together',
        body: S`$100$ spins each have variance $1$. Every pair has covariance $0.05$.`,
        question: S`How many times as strongly does the total respond as $100$ independent spins would?`,
        figure: draw('Arrows in a row, mostly pointing the same way.', [30, 62, 94, 126, 158, 190, 222, 254, 286].map((x, i) => (i === 3 || i === 7 ? arrow(x, 40, x, 100) : arrow(x, 100, x, 40))).join('')),
        answer: {
          kind: 'number', accept: [5.95], tolerance: 0.05, verify: () => (100 + 100 * 99 * 0.05) / 100,
          feedback: {
            1.05: S`Each spin has $99$ partners. All those covariances add.`,
            595: S`That is the variance of the total. Compare it with $100$.`,
            1: S`The covariances are not zero, so they add to the variance.`
          }
        },
        reveal: S`$\mathrm{Var} = 100 + 100 \times 99 \times 0.05 = 595$, about six times the independent value. Small correlations add up.`
      },
      {
        type: 'counterexample', id: 'quantum',
        title: 'A quantum spin',
        claim: S`$\chi = \beta\,\mathrm{Var}(A)$ holds for every observable.`,
        body: S`A spin has energy $-\Delta\sigma_z$, with $\beta\Delta = 5$. Push with $-h\sigma_x$. At rest $\mathrm{Var}(\sigma_x) = 1$, and the true response is $\tanh(\beta\Delta)/\Delta$.`,
        question: S`The claimed value is how many times the true one?`,
        answer: {
          kind: 'number', accept: [5], tolerance: 0.02, verify: () => 5 / Math.tanh(5),
          feedback: {
            1: S`Compare $\beta$ with $\tanh(\beta\Delta)/\Delta \approx 1/\Delta$.`,
            0.2: S`That is true over claimed. The question asks for claimed over true.`
          }
        },
        reveal: S`$\beta / (\tanh 5/\Delta) = \beta\Delta/\tanh 5 \approx 5$.`,
        drops: S`$\sigma_x$ does not commute with the energy. Quantum response then needs a different correlation, named after Kubo.`
      },
      {
        type: 'check', id: 'trap',
        title: 'Weigh a trap by its jitter',
        body: S`A bead held by light obeys $\mathrm{Var}(x) = k_BT/\kappa$. It jitters with a standard deviation of $10$ nm. Take $k_BT = 4.1 \times 10^{-21}$ J.`,
        question: S`What is the stiffness $\kappa$, in $10^{-5}$ N/m?`,
        figure: draw('A bead held in a narrow beam of light.', S`<path d="M110 15L160 70L110 125M210 15L160 70L210 125" stroke-dasharray="5 4"/>` + dot(160, 70, 16) + S`<path d="M118 70H136M184 70H202M124 64L118 70L124 76M196 64L202 70L196 76"/>`),
        answer: {
          kind: 'number', accept: [4.1], tolerance: 0.05, verify: () => 4.1e-21 / (10e-9) ** 2 / 1e-5,
          feedback: {
            0.41: S`Check the powers of ten. The variance is $(10^{-8}\ \mathrm{m})^2 = 10^{-16}$ m².`,
            41: S`Check the powers of ten. The variance is $(10^{-8}\ \mathrm{m})^2 = 10^{-16}$ m².`,
            2.05: S`No extra half here: $\tfrac12\kappa\,\mathrm{Var}(x) = \tfrac12 k_BT$.`
          }
        },
        reveal: S`$\kappa = 4.1\times10^{-21}/10^{-16} = 4.1 \times 10^{-5}$ N/m. Watching the jitter measures the spring, with no push at all.`
      },
      {
        type: 'limits', id: 'frozen',
        title: 'A spin that cannot move',
        body: S`A very strong field holds $s = +1$ almost always.`,
        question: 'How does a small extra field change the mean?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Hardly at all', correct: true, feedback: S`With no fluctuations, the variance and the response are both near zero.` },
            { text: 'Very strongly', feedback: S`The mean is already at its ceiling of $1$.` },
            { text: S`By exactly $\beta$ per unit field`, feedback: S`That is the value at $\langle s\rangle = 0$, where the spin fluctuates most.` }
          ]
        },
        reveal: S`Response needs freedom to fluctuate.`,
        tests: [
          { name: 'Units', result: S`$\beta\,\mathrm{Var}(A)$ has units of $A^2$ per energy, as $\partial A/\partial h$ must.` },
          { name: 'Static only', result: S`A time-dependent push needs correlations in time.` }
        ]
      },
      {
        type: 'check', id: 'recipe',
        title: 'Predict a push without pushing',
        question: 'Put the measurement in order.',
        answer: {
          kind: 'order',
          items: [
            'Let the system reach equilibrium at a fixed temperature.',
            S`Record $A$ many times with no field.`,
            'Compute the mean and then the variance.',
            S`Multiply by $\beta = 1/k_BT$ to get $\chi$.`,
            S`Predict the shift $\chi h$ for a small field $h$.`
          ],
          feedback: {
            0: 'The relation holds in equilibrium. Reach it first.',
            1: 'A variance needs samples before anything else.',
            2: 'The variance comes from the recorded values.',
            3: 'You need the susceptibility before you can predict a shift.'
          }
        },
        reveal: S`The shift $\chi h$ is a first-order prediction, good for small $h$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Derive $\chi = \beta\,\mathrm{Var}(A)$ from the partition sum.`,
          'Include covariances when parts move together.',
          'Say when the classical form fails for quantum observables.'
        ]
      }
    ]
  });

  register('quantum-occupations', {
    objective: S`Compute how many particles a state holds on average, for fermions and bosons.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'heat',
        title: 'Heat a box of fermions',
        body: S`Each point is a state of motion. Its bead size is the mean number of particles there. Raise the temperature.`,
        figure: { widget: 'lab.occupation', params: { kind: 'fermion', N: 14, T: 0 }, controls: ['temperature'] },
        answer: { kind: 'manipulate', goal: { named: 'blur' }, prompt: 'Heat until the red bead, the lowest state, holds fewer than one particle on average.' },
        reveal: S`Cold fermions fill the lowest states, two spins each. Heat moves some probability from inside the filled region to states just outside.`
      },
      {
        type: 'predict', id: 'bosons',
        title: 'Swap in bosons',
        body: S`The box and the low temperature stay. The $50$ fermions are replaced by $50$ bosons.`,
        question: 'Where do the particles sit on average?',
        figure: { widget: 'lab.occupation', params: { kind: 'fermion', N: 50, T: 0.5 }, controls: [], readout: false },
        then: { set: { kind: 'boson' }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Mostly in the lowest state', correct: true, feedback: S`No rule limits the number of bosons in one state.` },
            { text: 'In the same filled ball', feedback: S`That ball comes from the limit of one fermion per state and spin.` },
            { text: 'Spread evenly over all states', feedback: S`At low temperature, high energies are rarely occupied.` }
          ]
        },
        reveal: S`The count rule for one state changes the whole picture.`
      },
      {
        type: 'idea', id: 'modes',
        title: 'One state at a time',
        body: S`Treat each state, or <strong>mode</strong>, as independent, in contact with a reservoir at temperature $T$ and chemical potential $\mu$. A fermion mode holds $0$ or $1$. A boson mode holds $0, 1, 2, \ldots$`,
        figure: draw('One state exchanging particles and energy with a large reservoir.', S`<rect x="30" y="20" width="110" height="100"/><rect x="220" y="55" width="70" height="30"/><path d="M145 60H212M205 55L212 60L205 65M215 82H148M155 77L148 82L155 87"/>` + say(85, 75, 'reservoir') + say(255, 75, 'mode') + say(180, 45, 'particles'))
      },
      {
        type: 'derive', id: 'sums',
        title: 'Two sums, two formulas',
        body: S`Holding $n$ particles of energy $\epsilon$ has weight $e^{-nx}$, with $x = (\epsilon - \mu)/k_BT$.`,
        figure: draw('A step of filled states, with one state above the edge.', S`<path d="M30 120H300M30 120V15"/><path d="${curve(x => 120 - 85 / (Math.exp((x - 175) / 9) + 1), 30, 296, 90)}" stroke-width="3"/><path d="M245 120V60" stroke-dasharray="4 5"/>` + say(175, 136, 'μ') + say(245, 136, 'state') + say(75, 27, 'filling')),
        steps: [
          { tex: S`\bar n = \frac{\sum_n n\, e^{-nx}}{\sum_n e^{-nx}}`, why: S`The mean over the allowed values of $n$.` },
          { tex: S`\bar n_F = \frac{e^{-x}}{1 + e^{-x}} = \frac{1}{e^{x} + 1}`, why: S`For fermions $n$ is $0$ or $1$.` },
          { ask: 'Bosons allow every n. When does the series converge?', tex: S`\sum_{n=0}^{\infty} e^{-nx} = \frac{1}{1 - e^{-x}}, \quad x > 0`, why: S`A geometric series needs a ratio below $1$. So $\mu < \epsilon$.` },
          { tex: S`\bar n_B = \frac{1}{e^{x} - 1}`, why: S`Differentiate the logarithm of the sum with respect to $-x$.` }
        ]
      },
      {
        type: 'discover', id: 'quarter',
        title: 'Find a quarter filling',
        body: S`The solid curve shows the mean number in a fermion state against its energy. Drag the pink point along it.`,
        figure: { widget: 'stat.fermi-bose', params: { kind: 'fermi', mu: 2, T: 0.5, E: 1.2 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'quarter' }, prompt: S`Find a state with a mean number of $1/4$.` },
        reveal: S`There $e^{x} = 3$. The state lies above $\mu$ by $k_BT \ln 3$.`
      },
      {
        type: 'check', id: 'soft',
        title: 'A crowded boson mode',
        body: S`A boson mode has $x = (\epsilon - \mu)/k_BT = 0.1$.`,
        question: 'What is its mean occupation?',
        figure: draw('One energy level crowded with many dots.', S`<path d="M60 52H260" stroke-width="3"/>` + [94, 116, 138, 160, 182, 204, 226].map(x => dot(x, 38, 9)).join('') + [127, 149, 171, 193].map(x => dot(x, 18, 9)).join('') + say(160, 78, 'one mode, any number'), undefined, 90),
        answer: {
          kind: 'number', accept: [9.51], tolerance: 0.05, verify: () => 1 / (Math.exp(0.1) - 1),
          feedback: {
            0.475: S`That is the fermion formula with $+1$.`,
            0.905: S`That is the classical factor $e^{-0.1}$.`,
            10: S`$1/x$ is a good approximation, but keep the exponential here.`
          }
        },
        reveal: S`$1/(e^{0.1}-1) \approx 9.5$. As $x \to 0$ the number grows like $1/x$.`
      },
      {
        type: 'check', id: 'metal',
        title: 'An electron in a metal',
        body: S`At room temperature $k_BT = 0.026$ eV. One state, with its spin fixed, lies $0.10$ eV above $\mu$.`,
        question: 'What percentage of the time is it filled?',
        answer: {
          kind: 'number', accept: [2.1], tolerance: 0.15, unit: '%', verify: () => 100 / (Math.exp(0.1 / 0.026) + 1),
          feedback: {
            0.021: S`That is the fraction. Give it as a percentage.`,
            97.9: S`That is the chance it is empty. Above $\mu$ a state is rarely filled.`
          }
        },
        reveal: S`$x = 3.85$, so $\bar n = 1/(e^{3.85}+1) \approx 0.021$.`
      },
      {
        type: 'define', id: 'formulas',
        title: 'The occupation laws',
        term: 'Mean occupation of a mode',
        symbol: S`$\bar n = \dfrac{1}{e^{(\epsilon-\mu)/k_BT} \pm 1}$`,
        statement: S`Use $+1$ for fermions and $-1$ for bosons. It is an average over many equilibrium observations.`,
        hypotheses: ['Grand canonical equilibrium at positive temperature.', 'Independent, noninteracting modes.', S`For bosons, $\mu < \epsilon$.`, 'A condensed ground state is treated separately.']
      },
      {
        type: 'counterexample', id: 'classical',
        title: 'Trust the classical factor?',
        claim: S`The classical factor $e^{-x}$ estimates the occupation of any state.`,
        body: S`Take a fermion state at the chemical potential, $x = 0$.`,
        question: 'The classical value is how many times the true one?',
        answer: {
          kind: 'number', accept: [2], tolerance: 0, verify: () => 1 / (1 / (Math.exp(0) + 1)),
          feedback: {
            0.5: S`That is the fermion occupation itself. Divide $e^0 = 1$ by it.`,
            1: S`The fermion value at $x=0$ is $1/2$, not $1$.`
          }
        },
        reveal: S`The true value is $1/2$, while the classical factor gives $1$.`,
        drops: S`The classical form needs $e^{x} \gg 1$. Then the $\pm 1$ barely matters.`
      },
      {
        type: 'check', id: 'radio',
        title: 'Photons in a radio mode',
        body: S`Photons have $\mu = 0$. A mode at $100$ MHz has $hf = 6.6 \times 10^{-26}$ J. At $300$ K, $k_BT = 4.14 \times 10^{-21}$ J.`,
        question: 'About how many thousand photons does it hold on average?',
        figure: draw('A radio antenna sending out waves.', S`<path d="M80 125L100 45L120 125M90 85H110"/><circle cx="100" cy="40" r="5" fill="currentColor"/><path d="M125 20Q145 40 125 60M145 8Q180 40 145 72M165 0Q215 40 165 82"/>` + say(240, 75, '100 MHz')),
        answer: {
          kind: 'number', accept: [62.7], tolerance: 1, unit: 'thousand', verify: () => 1 / (Math.exp(6.6e-26 / 4.14e-21) - 1) / 1000,
          feedback: {
            62700: S`Give the answer in thousands.`,
            1: S`The exponent $x$ is tiny, so $\bar n \approx k_BT/hf$ is huge.`
          }
        },
        reveal: S`$x \approx 1.6 \times 10^{-5}$, so $\bar n \approx 1/x \approx 63{,}000$. So many quanta make radio behave like a classical wave.`
      },
      {
        type: 'limits', id: 'cold',
        title: 'Cool to zero',
        body: S`Let $T \to 0$ for independent fermions.`,
        question: 'What does the occupation curve become?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`A step: $1$ below $\mu$, $0$ above`, correct: true, feedback: S`$x$ goes to $-\infty$ below and $+\infty$ above.` },
            { text: S`$1/2$ for every state`, feedback: S`That is the value only at $\epsilon = \mu$.` },
            { text: S`Zero for every state`, feedback: S`The particles cannot vanish. They fill the lowest states.` }
          ]
        },
        reveal: S`At temperature $T$ the edge is blurred over a few $k_BT$. That width shrinks to zero with $T$.`,
        tests: [
          { name: 'Rare states', result: S`For $e^{x} \gg 1$ both formulas approach $e^{-x}$.` },
          { name: 'Collisions', result: S`A fermion also needs an empty final state, a factor $1 - f$.` }
        ]
      },
      {
        type: 'check', id: 'sort',
        title: 'Which sign, which limit?',
        question: 'Complete the summary.',
        answer: {
          kind: 'slots',
          template: S`Fermions have {0} in the denominator. Bosons have {1}. At the same $x > 0$, the {2} mode holds more.`,
          tiles: [S`$+1$`, S`$-1$`, 'boson', 'fermion'],
          solution: [S`$+1$`, S`$-1$`, 'boson'],
          feedback: {
            '0:$-1$': S`With $-1$ the number could exceed one, which a fermion state forbids.`,
            '2:fermion': S`A smaller denominator gives a larger number.`
          }
        },
        reveal: S`The single sign carries the difference.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Get both occupation laws from a sum over allowed counts.',
          'Compute a filling and state its conditions.',
          S`Say when $e^{-x}$ is a safe shortcut.`
        ]
      }
    ]
  });

})();
