/* Card lessons for the module "landau-quantum-statistical". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-quantum-statistical', topicId, spec);

  register('quantum-states-amplitudes', {
    objective: S`Predict outcome chances by adding amplitudes first and squaring afterwards.`,
    minutes: 8,
    cards: [
      {
        type: 'discover', id: 'dark',
        title: 'Open two paths, get nothing',
        body: S`Two paths reach one detector. Each path has an arrow, its amplitude. The chance is the squared length of the purple sum. Change the red arrow until nothing arrives.`,
        figure: { widget: 'quantum.amplitudes', params: { r1: 0.5, r2: 0.4, phase: 60 }, controls: ['phase', 'r2'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'dark' }, prompt: 'Bring the chance at the detector to zero, with both paths open.' },
        reveal: S`Arrows of equal length pointing opposite ways add to nothing. Each path alone would give a chance of $0.25$. Together they give $0$.`
      },
      {
        type: 'predict', id: 'record',
        title: 'Put the path on record',
        body: S`Particles crossed two slits one at a time and built up stripes. Now a marker records which slit each one used.`,
        question: 'What will a new screen look like?',
        figure: { widget: 'quantum.double-slit', params: { n: 1500, mark: 0 }, controls: [], readout: false },
        then: { set: { mark: 1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'One broad hump, without stripes', correct: true, feedback: S`With the path on record, the two chances add, and nothing is left that could cancel.` },
            { text: 'The same stripes', feedback: S`Stripes come from adding the two amplitudes. A record of the path removes the term that made them.` },
            { text: 'Two narrow bright lines', feedback: S`Each slit is narrow enough to spread its wave widely, so the two broad patterns overlap.` }
          ]
        },
        reveal: S`When a detector records which slit the particle used and that record is discarded, the interference term vanishes and the screen shows the sum of the two single-slit probabilities.`
      },
      {
        type: 'idea', id: 'rule',
        title: 'Add first, square second',
        body: S`With no record of the path, add the complex amplitudes $a_1$ and $a_2$, then square the length: $P = |a_1 + a_2|^2$. With a perfect record, $P = |a_1|^2 + |a_2|^2$. Turn the phase and compare.`,
        figure: { widget: 'quantum.amplitudes', params: { r1: 0.5, r2: 0.5, phase: 0 }, controls: ['phase'], readout: true }
      },
      {
        type: 'derive', id: 'cross-term',
        title: 'Where the stripes come from',
        body: S`Write $a$ and $b$ for the two complex amplitudes, and expand $|a+b|^2$.`,
        steps: [
          { tex: S`|a+b|^2 = (a+b)^*(a+b)`, why: S`The squared length of a complex number is its conjugate times itself.` },
          { tex: S`= |a|^2 + |b|^2 + a^*b + b^*a`, why: 'Multiply out the four products.' },
          { ask: 'How are the last two terms related?', tex: S`a^*b + b^*a = 2\,\mathrm{Re}(a^*b)`, why: 'Each is the conjugate of the other.' },
          { tex: S`P = |a|^2 + |b|^2 + 2|a||b|\cos\varphi`, why: S`$\varphi$ is the phase of $b$ measured from $a$. The last term is the interference.` }
        ]
      },
      {
        type: 'check', id: 'right-angle',
        title: 'Arrows at a right angle',
        body: S`Two paths with no record have amplitudes of length $0.3$ and $0.4$. The second arrow is turned $90^\circ$ from the first.`,
        question: 'What is the chance at the detector?',
        answer: {
          kind: 'number', accept: [0.25], tolerance: 0.001, verify: () => 0.3 ** 2 + 0.4 ** 2,
          feedback: {
            0.49: S`That adds the lengths, which needs arrows pointing the same way. These are at a right angle.`,
            0.5: S`That is the length of the summed arrow. The chance is its square.`,
            0.7: S`That adds the two lengths and does not square. Add the arrows as arrows, then square.`
          }
        },
        hint: 'Arrows at a right angle are the legs of a right triangle.',
        reveal: S`The summed arrow has length $0.5$, so $P = 0.25$. At $90^\circ$ the cross term vanishes, and the answer matches $0.09 + 0.16$.`
      },
      {
        type: 'check', id: 'stripe',
        title: 'Find a dark stripe',
        body: S`Each extra wavelength of path turns an arrow through one full turn. Drag the pink mark along the screen.`,
        figure: { widget: 'quantum.double-slit', params: { n: 1500, mark: 0, x: 0.03 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'dark' }, prompt: 'Stop on a dark stripe, where the arrows of the two paths cancel.' },
        reveal: S`The paths differ by half a wavelength, or by one and a half. Then $\varphi = 180^\circ$, and the cross term $-2|a||b|$ removes everything.`
      },
      {
        type: 'limits', id: 'checks',
        title: 'Test the formula',
        question: S`Which statements about $P = |a|^2 + |b|^2 + 2|a||b|\cos\varphi$ are right?`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$b = 0$ gives the one-path chance`, correct: true, feedback: S`With one path there is nothing to interfere with.` },
            { text: 'Swapping the two paths changes nothing', correct: true, feedback: S`The angle becomes $-\varphi$, and the cosine stays the same.` },
            { text: 'Turning both arrows together changes nothing', correct: true, feedback: S`Only the angle between them enters.` },
            { text: S`$P$ never exceeds $|a|^2 + |b|^2$`, feedback: S`With arrows in line, $a = b = 0.5$ gives $1$, twice the plain sum $0.5$.` }
          ]
        },
        reveal: S`Interference moves chance around. Across all outcomes of a complete experiment, the chances still add to $1$.`,
        tests: [{ name: 'Dark', result: S`$|a| = |b|$ and $\varphi = 180^\circ$ give $P = 0$.` }]
      },
      {
        type: 'check', id: 'speakers',
        title: 'Hear the same rule',
        body: S`Two loudspeakers play the same tone in step. At a point the same distance from both, each alone gives intensity $I$. Intensity is proportional to the square of the wave's amplitude.`,
        question: 'What intensity do you get with both on?',
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: S`$I$`, feedback: S`A second source in step raises the pressure amplitude at this point.` },
            { text: S`$2I$`, feedback: S`That adds intensities, which fits two unrelated noises. These waves add first.` },
            { text: S`$4I$`, correct: true, feedback: S`The amplitudes double, so the square is four times as large.` }
          ]
        },
        reveal: S`Other places, where the waves arrive half a period apart, become quieter. The extra energy here is missing there. The quantum rule shares this arithmetic, applied to amplitudes of chance.`
      },
      {
        type: 'define', id: 'born',
        title: 'The state and its rule',
        term: 'Born rule for a pure state',
        symbol: S`$P(n) = |c_n|^2$`,
        statement: S`A pure state is a vector $|\psi\rangle = \sum_n c_n |n\rangle$. An ideal measurement in the basis $|n\rangle$ gives outcome $n$ with chance $|c_n|^2$.`,
        hypotheses: [S`The basis states $|n\rangle$ are orthonormal.`, S`The state is normalized: $\sum_n |c_n|^2 = 1$.`, 'The apparatus tells exactly these outcomes apart.']
      },
      {
        type: 'check', id: 'normalize',
        title: 'Normalize, then predict',
        body: S`A state is $A(3|0\rangle + 4i|1\rangle)$ with $A > 0$ chosen to normalize it.`,
        question: 'Fill in the two chances.',
        answer: {
          kind: 'slots',
          template: S`$P(0) =$ {0} $P(1) =$ {1}`,
          tiles: [S`$9/25$`, S`$16/25$`, S`$3/7$`, S`$4/7$`, S`$-16/25$`],
          solution: [S`$9/25$`, S`$16/25$`],
          feedback: {
            '0:$3/7$': S`That divides the amplitude by the sum of amplitudes. Square first: $9$ out of $9 + 16$.`,
            '1:$4/7$': S`Chances come from squared lengths, and they divide by $9 + 16$.`,
            '1:$-16/25$': S`A chance uses $|4i|^2 = 16$. Squared length is never negative.`
          }
        },
        reveal: S`$|A|^2 (9 + 16) = 1$ gives $A = 1/5$. The factor $i$ changes the arrow's direction and leaves its length.`
      },
      {
        type: 'counterexample', id: 'same-odds',
        title: 'Same odds, different state',
        claim: 'Two states with the same chances in one basis are the same state.',
        body: S`Take $|\chi\rangle = (|0\rangle - |1\rangle)/\sqrt2$ and $|{+}\rangle = (|0\rangle + |1\rangle)/\sqrt2$. Both give $0$ and $1$ with even odds.`,
        question: S`A measurement asks for outcome $|{+}\rangle$. What is its chance for $|\chi\rangle$?`,
        answer: {
          kind: 'number', accept: [0], tolerance: 0, verify: () => (0.5 - 0.5) ** 2,
          feedback: {
            0.5: S`That squares each term separately. Add the two products $\tfrac12$ and $-\tfrac12$ first.`,
            1: S`That is the chance for $|{+}\rangle$ itself. The minus sign in $|\chi\rangle$ matters.`
          }
        },
        hint: S`The amplitude is $\langle +|\chi\rangle$: multiply matching components and add.`,
        reveal: S`The amplitude is $\tfrac12 - \tfrac12 = 0$, while $|{+}\rangle$ gives this outcome every time. The relative sign is part of the state.`,
        drops: 'One basis records lengths only. The relative phase shows up in another basis.'
      },
      {
        type: 'check', id: 'density',
        title: 'From density to chance',
        body: S`For a particle on $0 < x < L$, suppose $|\psi(x)|^2 = 2x/L^2$. It is a chance per unit length, with total area $1$.`,
        question: 'What percentage chance lies in the right half?',
        answer: {
          kind: 'estimate', min: 0, max: 100, step: 5, value: 75, tolerance: 5, unit: '%', verify: () => 100 * (1 - 0.5 ** 2)
        },
        hint: 'Sketch the density. It is a straight line rising from zero.',
        reveal: S`$\int_{L/2}^{L} 2x/L^2\,dx = 1 - \tfrac14 = \tfrac34$. A density must be integrated over an interval before it is a chance.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Add amplitudes when nothing records the path, and add chances when a record exists.',
          S`Normalize a state and read chances as $|c_n|^2$ in the measured basis.`,
          'Tell that a relative phase can change outcomes, while a common phase cannot.'
        ]
      }
    ]
  });

  register('quantum-observables-uncertainty', {
    objective: S`Compute the mean and spread of an observable, and use the bound that links position and momentum spreads.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'squeeze',
        title: 'Squeeze the position',
        body: S`The upper chart shows a particle's wave, and the lower its momentum density. Soon the wave will start much narrower in position.`,
        question: 'What happens to the momentum density?',
        figure: { widget: 'quantum.wavepacket', params: { s0: 1.6, t: 0, k0: 2 }, controls: [], readout: false },
        then: { set: { s0: 0.4 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It gets wider', correct: true, feedback: S`A short wave packet needs many wavelengths, and each wavelength is a different momentum.` },
            { text: 'It gets narrower too', feedback: S`A narrow packet is built from a broad mix of wavelengths. The lower chart spread out.` },
            { text: 'Its width stays the same', feedback: S`Position and momentum descriptions come from one wave, so changing its shape changes both.` }
          ]
        },
        reveal: S`The momentum wave is the Fourier transform of the position wave. Narrow in one means wide in the other.`
      },
      {
        type: 'discover', id: 'sharp-p',
        title: 'Make the momentum sharp',
        body: S`Units here set $\hbar = 1$. The blue bar marks the spread $\Delta x$ of position, and the red bar marks the spread $\Delta p$ of momentum. Change the starting spread and watch both bars.`,
        figure: { widget: 'quantum.wavepacket', params: { s0: 0.8, t: 0 }, controls: ['s0'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'sharp' }, prompt: S`Make $\Delta p$ at most $0.25$.` },
        reveal: S`A spread $\Delta p = 0.25$ needs $\Delta x = 2$. At time zero this Gaussian keeps $\Delta x\,\Delta p = \tfrac12$.`
      },
      {
        type: 'idea', id: 'ensemble',
        title: 'Spread over many trials',
        body: S`Prepare the same state many times. Measure position in some runs and momentum in others. $\Delta x$ and $\Delta p$ are the standard deviations of those two lists of results. No single run shows a spread.`,
        figure: { widget: 'quantum.wavepacket', params: { s0: 1, t: 0 }, controls: ['s0'], readout: true }
      },
      {
        type: 'discover', id: 'mean',
        title: 'Aim for a mean',
        body: S`This observable only ever gives $1$ or $3$. The direction of the state sets how often each one comes. Drag the arrow.`,
        figure: { widget: 'quantum.spectral', params: { angle: 45, n: 0 }, controls: ['n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'mean' }, prompt: S`Find a state whose mean value is $2.5$.` },
        reveal: S`The result is $3$ with chance $\tfrac34$ and $1$ with chance $\tfrac14$, so the mean is $\tfrac34\cdot3 + \tfrac14\cdot1 = 2.5$. No single run returns $2.5$.`
      },
      {
        type: 'check', id: 'variance',
        title: 'Mean and variance',
        body: S`Repeated runs give the value $0$ with probability $3/4$ and $4$ with probability $1/4$.`,
        question: 'What is the variance?',
        answer: {
          kind: 'number', accept: [3], tolerance: 0, verify: () => 0.25 * 16 - (0.25 * 4) ** 2,
          feedback: {
            4: S`That is the mean of the squares. Subtract the square of the mean.`,
            1: S`That is the mean. The variance measures the scatter around it.`,
            1.73: S`That is the standard deviation. The variance is its square.`
          }
        },
        reveal: S`The mean is $1$, the mean square is $4$, so the variance is $4 - 1 = 3$. The standard deviation is $\sqrt3 \approx 1.73$.`
      },
      {
        type: 'define', id: 'observable',
        title: 'Observable, mean, spread',
        term: 'Statistics of an observable',
        symbol: S`$\langle A\rangle = \langle\psi|A|\psi\rangle$`,
        statement: S`The variance is $(\Delta A)^2 = \langle A^2\rangle - \langle A\rangle^2$. In a finite-dimensional system, each single result is an eigenvalue of $A$.`,
        hypotheses: [S`$A$ is self-adjoint, so its eigenvalues are real.`, S`$|\psi\rangle$ is normalized.`, S`$A|\psi\rangle$ exists and has finite length.`]
      },
      {
        type: 'check', id: 'spin-spread',
        title: 'Sharp here, spread there',
        body: S`A spin is prepared as $|0\rangle$, up along $z$. Measured along $z$, the observable $\sigma_z$ gives $+1$ every time. Measured along $x$, $\sigma_x$ gives $+1$ or $-1$ with even odds.`,
        question: 'Fill in the two spreads.',
        answer: {
          kind: 'slots',
          template: S`$\Delta\sigma_z =$ {0} and $\Delta\sigma_x =$ {1}`,
          tiles: [S`$0$`, S`$1$`, S`$1/2$`, S`$\sqrt2$`],
          solution: [S`$0$`, S`$1$`],
          feedback: {
            '0:$1$': S`$|0\rangle$ is an eigenstate of $\sigma_z$, so every run gives $+1$.`,
            '1:$0$': S`The mean of $\sigma_x$ is $0$, but each run gives $+1$ or $-1$.`,
            '1:$1/2$': S`$1/2$ is the chance of each sign. The results $\pm 1$ sit one unit from their mean.`
          }
        },
        reveal: S`An eigenstate has zero spread for its own observable. In the $x$ basis this state is an even mix of amplitudes.`
      },
      {
        type: 'derive', id: 'robertson',
        title: 'Where the bound comes from',
        body: S`Let $A, B$ be self-adjoint and $\psi$ normalized, inside the domains needed. Put $a = (A - \langle A\rangle)\psi$ and $b = (B - \langle B\rangle)\psi$.`,
        steps: [
          { tex: S`\|a\| = \Delta A, \quad \|b\| = \Delta B`, why: 'This restates the definition of variance.' },
          { tex: S`\Delta A\,\Delta B \ge |\langle a|b\rangle|`, why: 'Cauchy-Schwarz: a dot product is at most the product of the lengths.' },
          { tex: S`|\langle a|b\rangle| \ge |\mathrm{Im}\,\langle a|b\rangle|`, why: 'A complex number is at least as long as its imaginary part.' },
          { ask: 'Which operator measures the difference between the two orders?', tex: S`\mathrm{Im}\,\langle a|b\rangle = \tfrac{1}{2i}\langle [A,B]\rangle`, why: S`Subtract $\langle b|a\rangle$, the conjugate, and the constant shifts cancel.` },
          { tex: S`\Delta x\,\Delta p \ge \hbar/2`, why: S`Position and momentum have $[x,p] = i\hbar$.` }
        ]
      },
      {
        type: 'counterexample', id: 'gaussian',
        title: 'Always at the minimum?',
        claim: S`A Gaussian packet always has $\Delta x\,\Delta p = \hbar/2$.`,
        body: S`This free packet starts at the minimum. Let it fly.`,
        figure: { widget: 'quantum.wavepacket', params: { s0: 0.8, t: 0 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { state: 'product', between: [1, 10] }, prompt: S`Raise $\Delta x\,\Delta p$ to at least $1$.`, solution: { t: 3 } },
        reveal: S`The momentum spread stays fixed while the packet widens. The bound is an inequality, and equality holds only for special states.`,
        drops: 'Equality needs a minimum-uncertainty shape. This packet has it only at the starting time.'
      },
      {
        type: 'check', id: 'electron',
        title: 'An electron in an atom',
        body: S`An electron has $\Delta x = 0.10$ nm. Use $\hbar = 1.055\times10^{-34}$ J s and $m = 9.11\times10^{-31}$ kg.`,
        question: S`What is the smallest possible $\Delta v$, in km/s?`,
        answer: {
          kind: 'number', accept: [579], tolerance: 6, unit: 'km/s', verify: () => 1.055e-34 / (2 * 0.1e-9) / 9.11e-31 / 1000,
          feedback: {
            1158: S`That uses $\hbar/\Delta x$. The bound is $\hbar/2$ over $\Delta x$.`,
            3638: S`That uses $h$ in place of $\hbar$. Here $h = 2\pi\hbar$.`
          }
        },
        hint: S`Find $\Delta p$ first, then divide by the mass.`,
        reveal: S`$\Delta v \ge \hbar/(2m\Delta x) \approx 5.8\times10^5$ m/s. The typical speed in a hydrogen atom, $2.2\times10^6$ m/s, lies above this floor.`
      },
      {
        type: 'limits', id: 'grain',
        title: 'Do the same to dust',
        body: S`Now locate a grain of $1$ microgram to the same $0.10$ nm.`,
        question: S`How does its smallest $\Delta v$ compare with the electron's?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`About $10^{21}$ times smaller`, correct: true, feedback: S`The floor for $\Delta p$ is the same. The grain's mass is about $10^{21}$ times larger, and $\Delta v = \Delta p/m$.` },
            { text: 'The same, since the bound is the same', feedback: S`The bound on $\Delta p$ is the same. To get a speed, divide by the mass.` },
            { text: S`About $10^{21}$ times larger`, feedback: S`At equal momentum the heavier body moves more slowly.` }
          ]
        },
        reveal: S`$10^{-9}$ kg over $9.11\times10^{-31}$ kg is about $10^{21}$. The floor is $5\times10^{-16}$ m/s, which no experiment on dust would notice.`,
        tests: [{ name: 'Units', result: S`$\hbar/\Delta x$ is in $\mathrm{J\,s/m} = \mathrm{kg\,m/s}$, a momentum.` }]
      },
      {
        type: 'check', id: 'compatible',
        title: 'Which pairs can be sharp?',
        question: 'Which pairs can both be as sharp as you like in one and the same state?',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\sigma_z$ of one spin and $\sigma_x$ of another`, correct: true, feedback: S`Operators on different particles commute, so a product state is sharp in both.` },
            { text: S`$x$ and $p_y$ of one particle`, correct: true, feedback: S`They commute. A packet can be narrow along $x$ and close to a plane wave along $y$.` },
            { text: S`$\sigma_z$ and $\sigma_x$ of one spin`, feedback: S`Making one spread zero pushes the other to $1$, as the state $|0\rangle$ showed.` },
            { text: S`$x$ and $p_x$ of one particle`, feedback: S`Their product of spreads is at least $\hbar/2$.` }
          ]
        },
        reveal: S`Commuting observables can be sharp together. If the commutator is not zero, the bound uses its mean in the given state, so look at that state.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Compute a mean and a variance from outcomes and probabilities.',
          'Read spreads as statistics over many identically prepared runs.',
          S`Use $\Delta x\,\Delta p \ge \hbar/2$ as a floor, and say when a state reaches it.`
        ]
      }
    ]
  });

  register('quantum-dynamics', {
    objective: S`Predict how a quantum state changes in time from its energies.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'still',
        title: 'Make the density move',
        body: S`A particle sits between hard walls in one energy level. Find a state whose density moves, then run it.`,
        figure: { widget: 'quantum.well', params: { L: 2, n: 1, state: 'one', t: 0 }, controls: ['state', 't'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'slosh' }, prompt: 'Make the density slosh and let time run.' },
        reveal: S`One level alone keeps its density fixed. Adding the next level makes the density swing from side to side.`
      },
      {
        type: 'idea', id: 'phases',
        title: 'Each energy turns its own arrow',
        body: S`An energy eigenstate only picks up the phase $e^{-iEt/\hbar}$, which its density cannot see. In a sum of two, the arrows turn at different rates. Their angle changes, so the cross term changes.`,
        figure: { widget: 'quantum.well', params: { L: 2, n: 1, state: 'two', t: 0 }, controls: ['t'], readout: false }
      },
      {
        type: 'predict', id: 'wider',
        title: 'Take a wider box',
        body: S`This sum of the two lowest levels sloshes at a rate set by the energy gap below. Next comes the same sum in a box twice as wide.`,
        question: 'What happens to the energy gap?',
        figure: { widget: 'quantum.well', params: { L: 1.5, n: 1, state: 'two', t: 0 }, controls: [], readout: true },
        then: { set: { L: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It drops to a quarter', correct: true, feedback: S`Waves twice as long carry half the momentum, and energy goes as momentum squared.` },
            { text: 'It halves', feedback: S`That treats the energies as $1/L$. The gap went from $6.58$ to $1.64$.` },
            { text: 'It stays the same', feedback: S`A wider box holds longer waves with less momentum, so the energies and the gap fall.` }
          ]
        },
        reveal: S`The relative phase turns at the rate $\Delta E/\hbar$. A quarter of the gap means a swing that takes four times as long.`
      },
      {
        type: 'check', id: 'mirror',
        title: 'Stop at the mirror image',
        body: S`In this box the gap is $1.64$, with $\hbar = 1$. The density starts on the right. Run time, then pause.`,
        figure: { widget: 'quantum.well', params: { L: 3, n: 1, state: 'two', t: 0 }, controls: ['t', { type: 'slider', key: 't', label: 'Time' }], readout: true },
        answer: {
          kind: 'manipulate', goal: { all: [{ state: 'beat', near: 1.645, tolerance: 0.02 }, { state: 't', between: [1.55, 2.3] }] },
          prompt: 'Stop when the density is the mirror image of its start.', solution: { t: 1.9 }
        },
        reveal: S`Half a turn of the relative phase does it: $\Delta E\,t/\hbar = \pi$, so $t = \pi/1.64 \approx 1.9$. A full period is $2\pi\hbar/\Delta E = h/\Delta E$.`
      },
      {
        type: 'define', id: 'schrodinger',
        title: 'The law of evolution',
        term: 'Schrödinger evolution',
        symbol: S`$i\hbar\,\partial_t|\psi\rangle = H|\psi\rangle$`,
        statement: S`Then $|\psi(t)\rangle = e^{-iHt/\hbar}|\psi(0)\rangle$, and the length of the state vector never changes.`,
        hypotheses: ['The system is closed and nothing measures it in between.', S`$H$ is self-adjoint.`, S`$H$ does not depend on time, for the exponential form.`]
      },
      {
        type: 'derive', id: 'solve',
        title: 'Solve it level by level',
        body: S`Let $H|n\rangle = E_n|n\rangle$, with the states $|n\rangle$ forming a basis.`,
        steps: [
          { tex: S`|\psi(t)\rangle = \sum_n c_n(t)\,|n\rangle`, why: 'Any state can be expanded in a basis.' },
          { tex: S`i\hbar\,\dot c_n = E_n c_n`, why: S`Put the sum into the equation and compare the coefficient of each $|n\rangle$.` },
          { ask: 'Which function has a rate proportional to itself?', tex: S`c_n(t) = c_n(0)\,e^{-iE_nt/\hbar}`, why: 'An exponential with an imaginary exponent solves it.' },
          { tex: S`|c_n(t)|^2 = |c_n(0)|^2`, why: 'A phase has length one, so chances of energy results stay fixed.' }
        ]
      },
      {
        type: 'check', id: 'recipe',
        title: 'Build the recipe',
        question: 'Order the steps that predict a later measurement.',
        answer: {
          kind: 'order',
          items: ['Expand the initial state in energy eigenstates', S`Multiply each coefficient by $e^{-iE_nt/\hbar}$`, 'Add the terms that lead to the same result', 'Take the squared length of each total'],
          feedback: {
            0: S`The phases belong to energy states, so expand first.`,
            1: 'Each component needs its phase before you add.',
            2: S`Squaring before adding loses the cross term, which is what moves.`
          }
        },
        reveal: S`Expand, turn, add, square. This recipe needs a fixed $H$ and no measurement along the way.`
      },
      {
        type: 'check', id: 'helix',
        title: 'Twist a free wave',
        body: S`A free particle has $\psi = e^{ikx}$ and energy $\hbar^2k^2/2m$. Although this plane wave is unnormalizable, its spatial phase oscillates with wavenumber $k$.`,
        figure: { widget: 'lab.wavefunction-helix', params: { kind: 'wave', k: 1.5 }, controls: ['momentum'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: 'Give the wave four times its energy.' },
        reveal: S`Energy grows as $k^2$, so four times the energy means twice the $k$. The twist repeats in half the distance.`
      },
      {
        type: 'check', id: 'shift',
        title: 'Move the zero of energy',
        body: S`Add the same constant $V_0$ to every energy of a system.`,
        question: 'What happens to the predicted chances?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'No chance changes, at any time', correct: true, feedback: S`All terms gain one common phase, which cancels in every squared length.` },
            { text: 'The sloshing speeds up', feedback: S`The rate depends on $(E_2 + V_0) - (E_1 + V_0) = E_2 - E_1$.` },
            { text: 'The chances grow with time', feedback: S`A real shift adds only a phase of length one.` }
          ]
        },
        reveal: S`Interference depends on energy differences alone. The zero of energy is a choice.`
      },
      {
        type: 'counterexample', id: 'leaky',
        title: 'Is total chance always kept?',
        claim: 'Schrödinger evolution never changes the total probability.',
        body: S`A model of decay uses a level with $H = E - i\hbar\gamma/2$, where $\gamma = 0.5$ per second. This $H$ is not self-adjoint.`,
        question: S`Starting from chance $1$, what is the chance left after $2$ s?`,
        answer: {
          kind: 'number', accept: [0.368], tolerance: 0.003, verify: () => Math.exp(-0.5 * 2),
          feedback: {
            0.607: S`That is the size of the amplitude. Square it to get the chance.`,
            1: S`The imaginary part of $H$ turns into a real, shrinking factor.`,
            0: S`An exponential decay never reaches zero in finite time.`
          }
        },
        hint: S`The amplitude gains $e^{-iEt/\hbar}\,e^{-\gamma t/2}$.`,
        reveal: S`The chance is $e^{-\gamma t} = e^{-1}$. The missing chance went into a part of the world that this model leaves out.`,
        drops: S`Norm conservation needs a self-adjoint $H$, meaning the whole closed system is described.`
      },
      {
        type: 'check', id: 'mri',
        title: 'Listen to a proton',
        body: S`In a field of $1.5$ T the two spin levels of a proton lie $2.64\times10^{-7}$ eV apart. An equal superposition points sideways and turns. Use $h = 4.14\times10^{-15}$ eV s.`,
        question: 'How often does the arrow go round?',
        figure: { widget: 'lab.bloch', params: { ux: 1, uy: 0, uz: 0, basis: 'x' }, controls: ['precess'], readout: false },
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: S`$10$ million times a second`, feedback: S`That divides $\Delta E/h$ by $2\pi$. The constant $h$ already belongs to full turns.` },
            { text: S`$64$ million times a second`, correct: true, feedback: S`One turn takes $h/\Delta E$, so the rate is $\Delta E/h$.` },
            { text: S`$400$ million times a second`, feedback: S`That is $\Delta E/\hbar$, in radians per second. One turn has $2\pi$ radians.` }
          ]
        },
        reveal: S`$\frac{2.64\times10^{-7}}{4.14\times10^{-15}} \approx 6.4\times10^7$ per second. An MRI scanner with this field listens near $64$ MHz.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Attach $e^{-iE_nt/\hbar}$ to each energy component and then square.`,
          S`Read the oscillation rate of a superposition as $\Delta E/\hbar$.`,
          'Say why norm is kept in a closed system and can drop in a decay model.'
        ]
      }
    ]
  });

  register('quantum-bound-states', {
    objective: S`Derive the energy levels between hard walls from the waves that fit, and say what soft walls change.`,
    minutes: 8,
    cards: [
      {
        type: 'discover', id: 'nodes',
        title: 'Climb to a new shape',
        body: S`A particle moves between two hard walls. The blue curve is its wave. Step through the levels and count the zero crossings.`,
        figure: { widget: 'quantum.well', params: { L: 2, n: 1, state: 'one' }, controls: ['n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'two-nodes' }, prompt: 'Show a wave that crosses zero twice inside the walls.' },
        reveal: S`Level $3$ has two crossings. Each step up adds one crossing and raises the energy.`
      },
      {
        type: 'idea', id: 'fit',
        title: 'Only some waves fit',
        body: S`Hard walls force $\psi = 0$ at both ends. So a whole number of half wavelengths must span the width: $L = n\lambda/2$. A wave of any other length misses the second wall.`,
        figure: { widget: 'quantum.well', params: { L: 2, n: 2, state: 'one' }, controls: ['n'], readout: false }
      },
      {
        type: 'discover', id: 'quarter',
        title: 'Give the wave more room',
        body: S`Drag the wall to change the width. Energies are in units with $\hbar = m = 1$.`,
        figure: { widget: 'quantum.well', params: { L: 2, n: 1, state: 'one' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'quarter' }, prompt: S`Bring the lowest energy from $1.23$ down to a quarter of that.` },
        reveal: S`You doubled the width. A wave twice as long has half the momentum, and energy goes as momentum squared.`
      },
      {
        type: 'derive', id: 'energies',
        title: 'From wavelength to energy',
        body: S`The particle has mass $m$, moves along $0 < x < L$, and has no potential energy inside.`,
        steps: [
          { tex: S`\lambda_n = 2L/n`, why: 'This is the fitting condition.' },
          { tex: S`|p| = h/\lambda_n = n\pi\hbar/L`, why: S`The de Broglie relation, with $h = 2\pi\hbar$. The standing wave mixes both directions.` },
          { ask: 'How does energy follow from momentum inside the well?', tex: S`E_n = \frac{p^2}{2m} = \frac{n^2\pi^2\hbar^2}{2mL^2}`, why: 'Inside, all energy is kinetic.' },
          { tex: S`\psi_n = \sqrt{2/L}\,\sin(n\pi x/L)`, why: S`The factor makes $\int_0^L |\psi_n|^2 dx = 1$.` }
        ]
      },
      {
        type: 'define', id: 'box',
        title: 'The hard-wall spectrum',
        term: 'Infinite square well',
        symbol: S`$E_n = n^2 E_1$`,
        statement: S`The levels are $E_n = n^2\pi^2\hbar^2/(2mL^2)$ with $n = 1, 2, 3, \ldots$`,
        hypotheses: ['The walls are impenetrable.', 'The potential is zero between them.', 'The motion is nonrelativistic and along one line.']
      },
      {
        type: 'check', id: 'gap',
        title: 'Read the ladder',
        question: S`In units of $E_1$, how large is the gap from level $3$ to level $4$?`,
        answer: {
          kind: 'number', accept: [7], tolerance: 0, verify: () => 4 ** 2 - 3 ** 2,
          feedback: {
            1: S`That is the difference of the level numbers. Energies grow as $n^2$.`,
            16: S`That is $E_4$ itself. Subtract $E_3$.`,
            5: S`That is the gap from $2$ to $3$.`
          }
        },
        reveal: S`$16 - 9 = 7$. The gaps $3, 5, 7$ widen as you climb.`
      },
      {
        type: 'check', id: 'nanometre',
        title: 'An electron in a nanometer',
        body: S`Use $h = 6.626\times10^{-34}$ J s, $m = 9.109\times10^{-31}$ kg, and $1$ eV $= 1.602\times10^{-19}$ J. Then $E_1 = h^2/(8mL^2)$.`,
        question: S`What is $E_1$ for $L = 1.0$ nm, in eV?`,
        answer: {
          kind: 'number', accept: [0.376], tolerance: 0.004, unit: 'eV', verify: () => (6.626e-34) ** 2 / (8 * 9.109e-31 * 1e-18) / 1.602e-19,
          feedback: {
            1.5: S`That is $E_2$. The ground level has $n = 1$.`,
            0.00953: S`That puts $\hbar$ where the formula has $h$. It loses a factor of $4\pi^2$.`
          }
        },
        reveal: S`About $0.38$ eV. Visible photons carry $1.7$ to $3.1$ eV, so squeezing electrons into a few nanometers shifts the colors that a tiny crystal absorbs.`
      },
      {
        type: 'predict', id: 'lower',
        title: 'Lower the walls',
        body: S`Hard walls hold this wave at zero outside. Next, the same well gets walls of finite height.`,
        question: S`What happens to the energy of level $3$?`,
        figure: { widget: 'quantum.well', params: { L: 2, V: 12, n: 3, state: 'one' }, controls: [], readout: true },
        then: { set: { kind: 'finite' }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It drops', correct: true, feedback: S`The wave now reaches a little way into the walls. More room means a longer wavelength.` },
            { text: 'It rises', feedback: S`Softer walls squeeze the wave less, so its wavelength grows and its momentum falls.` },
            { text: 'It stays the same', feedback: S`The wave no longer has to vanish at the wall, so its wavelength changes. The energy fell from $11.10$ to $7.29$.` }
          ]
        },
        reveal: S`Inside a finite wall the wave dies away without a sharp stop. Every level that remains lies lower than between hard walls.`
      },
      {
        type: 'counterexample', id: 'soft',
        title: 'Does the wave stop at the wall?',
        claim: 'A bound particle is never found outside its well.',
        body: S`These walls have height $12$. Raise the level and watch the readout.`,
        figure: { widget: 'quantum.well', params: { L: 2, V: 12, n: 2, kind: 'finite', state: 'one' }, controls: ['n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'leak' }, prompt: 'Find a level with at least 30% of its chance outside.' },
        reveal: S`The top level spreads well past the walls, although its energy, $11.8$, is below their height. A classical particle could never go there.`,
        drops: S`The claim needs infinitely high walls. Finite walls let the wave decay into them.`
      },
      {
        type: 'check', id: 'single',
        title: 'Leave one level',
        body: S`A finite well holds only so many levels. Drag its corner to change the width, or the mark on the right to change the height.`,
        figure: { widget: 'quantum.well', params: { L: 2, V: 12, n: 1, kind: 'finite', state: 'one' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'single' }, prompt: 'Build a well that holds exactly one level.', solution: { V: 1 } },
        reveal: S`The number of levels is $L\sqrt{2mV}/(\pi\hbar)$, rounded up. A symmetric well on a line keeps at least one, however shallow it is.`
      },
      {
        type: 'check', id: 'string',
        title: 'Compare with a string',
        body: S`A guitar string also fits half wavelengths between fixed ends. Its frequencies are $f_n = nv/2L$, where $v$ is the wave speed on the string.`,
        question: 'Why do box energies grow faster than string frequencies?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`Energy is $\hbar^2k^2/2m$, but $f$ is proportional to $k$`, correct: true, feedback: S`Both pick the same $k = n\pi/L$. The two laws turn $k$ into a rate differently.` },
            { text: 'The string allows different wavelengths', feedback: S`Both ends are fixed in both problems, so both allow $\lambda = 2L/n$.` },
            { text: 'Box walls are closer together', feedback: S`The growth with $n$ does not depend on the size of $L$.` }
          ]
        },
        reveal: S`The boundary conditions fix the shapes. The wave equation fixes how shape sets frequency.`
      },
      {
        type: 'limits', id: 'scaling',
        title: 'Scale without numbers',
        body: S`Keep $\hbar$ fixed. The level number is $n$, the width $L$, the mass $m$.`,
        question: 'Fill in the powers.',
        answer: {
          kind: 'slots',
          template: S`In $E \propto n^a L^b m^c$: $a =$ {0}, $b =$ {1}, $c =$ {2}.`,
          tiles: [S`$2$`, S`$-2$`, S`$-1$`, S`$1$`],
          solution: [S`$2$`, S`$-2$`, S`$-1$`],
          feedback: {
            '0:$1$': S`Momentum grows as $n$, and energy as momentum squared.`,
            '1:$-1$': S`Momentum goes as $1/L$, so energy goes as $1/L^2$.`,
            '2:$1$': S`A heavier particle moves slower at the same momentum.`
          }
        },
        reveal: S`$E \propto n^2 L^{-2} m^{-1}$. A nucleus-sized box, $10^5$ times smaller than an atom, raises the scale enormously even for a heavy proton.`,
        tests: [{ name: 'High levels', result: S`$(E_{n+1} - E_n)/E_n = (2n+1)/n^2$ goes to zero, so the steps blur into a classical range.` }]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find the allowed waves from the boundary conditions.',
          S`Derive $E_n = n^2 E_1$ and scale it with $L$ and $m$.`,
          'Say how finite walls let the wave reach outside.'
        ]
      }
    ]
  });

  register('quantum-spin', {
    objective: S`Compute spin measurement chances in different bases, and tell a product state from an entangled one.`,
    minutes: 10,
    cards: [
      {
        type: 'predict', id: 'between',
        title: 'Insert a sideways gate',
        body: S`A gate passes only atoms that it finds with spin along its arrow. Gates $1$ and $3$ both point up, and half of all atoms pass both. A sideways gate is about to go between them.`,
        question: 'What share of all atoms will now get through?',
        figure: { widget: 'quantum.spin-gates', params: { a1: 0, a2: 90, a3: 0, middle: false }, controls: [], readout: true },
        then: { set: { middle: true } },
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: 'One eighth', correct: true, feedback: S`Half pass gate 1, half of those pass gate 2, and half of those pass gate 3.` },
            { text: 'One quarter', feedback: S`That stops at gate 2. A sideways atom still has only an even chance at gate 3.` },
            { text: 'One half, as before', feedback: S`The sideways gate prepares a new state, and that state passes gate 3 half the time.` }
          ]
        },
        reveal: S`$\tfrac12\cdot\tfrac12\cdot\tfrac12 = \tfrac18$. Measuring along $x$ undid the certainty along $z$.`
      },
      {
        type: 'discover', id: 'revive',
        title: 'Nothing gets through',
        body: S`Now gates $1$ and $3$ point opposite ways, and no atom passes both. Leave those two as they are.`,
        figure: { widget: 'quantum.spin-gates', params: { a1: 0, a2: 90, a3: 180, middle: false }, controls: ['middle'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'revive' }, prompt: 'Change one thing to get some atoms past all the gates.' },
        reveal: S`One more gate, and $12.5$ percent get through. An atom that passes gate 2 leaves it with a sideways spin, whatever gate 1 did. Gate 3 then finds it down half of the time.`
      },
      {
        type: 'define', id: 'spinor',
        title: 'Two complex numbers',
        term: 'Spin one-half state',
        symbol: S`$|\psi\rangle = a|0\rangle + b|1\rangle$`,
        statement: S`$|0\rangle$ and $|1\rangle$ are up and down along $z$. The $z$ chances are $|a|^2$ and $|b|^2$, and $|{\pm}\rangle = (|0\rangle \pm |1\rangle)/\sqrt2$.`,
        hypotheses: [S`The state is normalized: $|a|^2 + |b|^2 = 1$.`, 'Only the spin is described, with position ignored.', 'Each measurement is ideal and the state afterwards matches the result.']
      },
      {
        type: 'check', id: 'minus',
        title: 'Write spin down x',
        question: S`Build $|{-}\rangle$, the state that always gives the lower result along $x$.`,
        answer: {
          kind: 'slots',
          template: S`$|{-}\rangle = (|0\rangle$ {0} $|1\rangle)/$ {1}`,
          tiles: [S`$-$`, S`$+$`, S`$\sqrt2$`, S`$2$`],
          solution: [S`$-$`, S`$\sqrt2$`],
          feedback: {
            '0:$+$': S`That is $|{+}\rangle$. The two states must be orthogonal.`,
            '1:$2$': S`Then the chances add to $\tfrac12$. The norm uses the square root.`
          }
        },
        reveal: S`Both $x$ states give even odds along $z$. Their relative sign separates them.`
      },
      {
        type: 'discover', id: 'to-y',
        title: 'Turn the arrow to y',
        body: S`This ball holds every spin state. Now the blue arrow points along $+x$. The yellow share of the measured axis is the chance of $+$. Make a measurement along $y$ certain to give $+$.`,
        figure: { widget: 'lab.bloch', params: { ux: 1, uy: 0, uz: 0, basis: 'z' }, controls: ['gate-s', 'basis'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'sure' }, prompt: S`Get a $+$ result every time along $y$.` },
        reveal: S`The S gate is a quarter turn about $z$, taking $+x$ to $+y$. In amplitudes it multiplies $b$ by $i$.`
      },
      {
        type: 'derive', id: 'half-angle-proof',
        title: 'Where the half angle comes from',
        body: S`Take a direction at angle $\theta$ from $z$, toward $x$. Spin along it is $\sigma_\theta = \cos\theta\,\sigma_z + \sin\theta\,\sigma_x$, in units of $\hbar/2$. Look for the state $a|0\rangle + b|1\rangle$ that always gives $+1$.`,
        steps: [
          { tex: S`a\cos\theta + b\sin\theta = a`, why: S`A certain result means an eigenvector: $\sigma_\theta|\psi\rangle = |\psi\rangle$. This is its first row.` },
          { tex: S`\frac{b}{a} = \frac{1 - \cos\theta}{\sin\theta} = \tan\frac{\theta}{2}`, why: 'Solve for the ratio, then use the double-angle formulas.' },
          { tex: S`a = \cos\frac{\theta}{2}, \quad b = \sin\frac{\theta}{2}`, why: S`Normalize: $a^2 + b^2 = 1$.` },
          { ask: 'What is the chance of up along z in this state?', tex: S`P = |a|^2 = \cos^2\frac{\theta}{2}`, why: 'The Born rule. Only the angle between the two directions enters, so the result holds for any pair of directions.' }
        ]
      },
      {
        type: 'check', id: 'tilted',
        title: 'Tilt the last gate',
        body: S`Gate $1$ points up and passes half of the atoms. Drag the arrow of gate $3$. The chance to pass all counts every atom, also those that gate $1$ stops.`,
        figure: { widget: 'quantum.spin-gates', params: { a1: 0, a2: 90, a3: 180, middle: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { state: 'passed', near: 0.375, tolerance: 0.004 }, prompt: S`Let gate $3$ pass three quarters of the atoms that leave gate $1$.`, solution: { a3: 60 } },
        reveal: S`At $60^\circ$ the chance is $\cos^2 30^\circ = \tfrac34$. Of all atoms, $\tfrac12\cdot\tfrac34 = \tfrac38$ get through, which is $37.5$ percent.`
      },
      {
        type: 'limits', id: 'half-angle',
        title: 'Test the half angle',
        question: S`Which statements about the chance $\cos^2(\theta/2)$ are right?`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\theta = 0$: certain`, correct: true, feedback: S`Same direction, same state.` },
            { text: S`$\theta = 180^\circ$: never`, correct: true, feedback: S`Opposite spin states are orthogonal.` },
            { text: S`The chances at $\theta$ and $180^\circ - \theta$ add to $1$`, correct: true, feedback: S`Two opposite gates sort every atom one way or the other, and $\cos^2 + \sin^2 = 1$.` },
            { text: S`$\theta = 90^\circ$: never`, feedback: S`The formula gives $\tfrac12$. Perpendicular directions in space are not orthogonal spin states.` }
          ]
        },
        reveal: S`Orthogonal states are opposite on the ball, $180^\circ$ apart.`,
        tests: [{ name: 'Full turn', result: S`$\theta = 360^\circ$ gives chance $1$. The amplitude changes sign, which no measurement of one spin can see.` }]
      },
      {
        type: 'check', id: 'light',
        title: 'Compare with polarized light',
        body: S`For light, a polarizer passes $\cos^2$ of the full angle from the last one. Unpolarized light meets polarizers at $0^\circ$, $30^\circ$, and $60^\circ$. The first passes half.`,
        question: 'What fraction of the light gets through all three?',
        answer: {
          kind: 'number', accept: [0.281], tolerance: 0.003, verify: () => 0.5 * Math.cos(Math.PI / 6) ** 2 * Math.cos(Math.PI / 6) ** 2,
          feedback: {
            0.125: S`That is the result without the middle polarizer, $\tfrac12\cos^2 60^\circ$.`,
            0.5625: S`That leaves out the half that the first polarizer stops.`,
            0.435: S`That halves the angles, which is the rule for spin one-half. Light uses the full angle.`,
            0.375: S`That stops after the second polarizer. The third one also passes $\tfrac34$.`
          }
        },
        reveal: S`$\tfrac12\cdot\tfrac34\cdot\tfrac34 = \tfrac{9}{32} \approx 0.28$. Without the middle one only $\tfrac18$ gets through. An added filter lets more light pass, as the added gate did for spin.`
      },
      {
        type: 'define', id: 'singlet',
        title: 'Two spins at once',
        term: 'The singlet state',
        symbol: S`$(|01\rangle - |10\rangle)/\sqrt2$`,
        statement: S`Measured along one common axis, the two results are always opposite, and each alone is $+$ or $-$ with even odds.`,
        hypotheses: ['Both spins are measured along the same axis.', 'The pair is in exactly this state.']
      },
      {
        type: 'counterexample', id: 'product',
        title: 'Two separate arrows?',
        claim: S`Every pair of spins is described by one state for each spin.`,
        body: S`Try separate states $|{+}\rangle$ for the first and $|{-}\rangle$ for the second. They give opposite results along $x$ every time.`,
        question: S`What is their chance of opposite results along $z$?`,
        answer: {
          kind: 'number', accept: [0.5], tolerance: 0.001, verify: () => 0.5 * 0.5 + 0.5 * 0.5,
          feedback: {
            1: S`That is the singlet. Here each spin is separately even along $z$, and independent.`,
            0.25: S`That counts one order. Up then down and down then up both count.`
          }
        },
        hint: 'Each spin alone is a fair coin along $z$, and they are independent.',
        reveal: S`The product gives opposite results only half the time, while the singlet gives them always. No pair of separate states reproduces it.`,
        drops: 'Only product states split into one state per spin. The singlet is entangled.'
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Follow a chain of spin measurements, preparing a new state at each gate.',
          S`Use $\cos^2(\theta/2)$ and write states in the $x$ basis.`,
          'Tell a product of two states from the singlet by what both predict.'
        ]
      }
    ]
  });

  register('thermodynamics-entropy', {
    objective: S`Track heat, work, and entropy, and derive the limit on any heat engine.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'spread',
        title: 'Let the balls hop',
        body: S`Ten balls start on the left. At each hop, one ball picked at random changes sides. Run until the halves match.`,
        figure: { widget: 'stat.microstates', params: { count: 10, steps: 0 }, controls: ['hop', 'steps'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'even' }, prompt: 'Reach five balls on each side.' },
        reveal: S`No force drives balls to the right. Mixed configurations vastly outnumber the single configuration with all balls on one side.`
      },
      {
        type: 'check', id: 'count',
        title: 'Count the ways',
        body: S`Now take $4$ labeled balls. A split says only how many are on each side. An arrangement says which balls.`,
        question: 'How many arrangements have two balls on each side?',
        answer: {
          kind: 'number', accept: [6], tolerance: 0, verify: () => (4 * 3) / (2 * 1),
          feedback: {
            16: S`That counts all arrangements of every split.`,
            4: S`That is the count with one ball alone on a side.`,
            12: S`That counts the pair in both orders. The same two balls on the left are one arrangement.`,
            2: S`That counts the balls per side. Count which balls they are.`
          }
        },
        reveal: S`Pick the two left balls: $12/2 = 6$ ways. Only $1$ way puts all four on the left.`
      },
      {
        type: 'idea', id: 'entropy',
        title: 'Entropy counts arrangements',
        body: S`All arrangements are equally likely here, so nearly even splits win by sheer number. Boltzmann's entropy is $S = k\ln W$, where $W$ counts the arrangements and $k$ is Boltzmann's constant.`,
        figure: { widget: 'stat.microstates', params: { count: 40, steps: 120 }, controls: ['steps'], readout: true }
      },
      {
        type: 'discover', id: 'rare',
        title: 'Make return hopeless',
        body: S`Choose how many balls the box holds.`,
        figure: { widget: 'stat.microstates', params: { count: 10, steps: 0 }, controls: ['count'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'rare' }, prompt: 'Make "all balls in one half" rarer than one in a million.' },
        reveal: S`The chance is $2\cdot 2^{-N}$. With $40$ balls it is near $2\times10^{-12}$. A mole has about $6\times10^{23}$ particles, so a return is never seen.`
      },
      {
        type: 'define', id: 'laws',
        title: 'Two laws, two signs',
        term: 'First and second law',
        symbol: S`$\Delta U = Q - W$`,
        statement: S`$Q$ is heat into the system and $W$ is work done by it. On a reversible step $dS = \delta Q/T$. The total entropy of an isolated system never decreases.`,
        hypotheses: ['The system starts and ends in equilibrium states.', 'No particles cross its boundary.', 'Temperatures are absolute, in kelvin.']
      },
      {
        type: 'check', id: 'sign',
        title: 'Keep the books',
        question: S`A gas takes in $500$ J of heat and does $650$ J of work. What is $\Delta U$?`,
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: S`$-150$ J`, correct: true, feedback: S`More energy left as work than came in as heat.` },
            { text: S`$150$ J`, feedback: S`That reverses the subtraction. $\Delta U = Q - W$.` },
            { text: S`$1150$ J`, feedback: S`Work done by the gas takes energy out of it, so subtract it.` }
          ]
        },
        reveal: S`$\Delta U = 500 - 650 = -150$ J. An ideal gas would cool, because its energy depends on temperature alone.`
      },
      {
        type: 'discover', id: 'lap',
        title: 'Drive one lap',
        body: S`A gas works between a hot and a cold bath. Its state moves around the loop, and the shaded area is the net work.`,
        figure: { widget: 'stat.engine', params: { kind: 'carnot', hot: 4, cold: 2.5, clock: 0 }, controls: ['clock'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'loop' }, prompt: 'Run one full cycle, back to the start.' },
        reveal: S`The gas is back in its first state, so its energy and its entropy are what they were. Only the two baths have changed.`
      },
      {
        type: 'derive', id: 'carnot',
        title: 'The engine limit',
        body: S`An engine runs in a cycle. It takes $Q_h$ from a hot bath at $T_h$, gives $Q_c$ to a cold bath at $T_c$, and does work $W$.`,
        steps: [
          { tex: S`W = Q_h - Q_c`, why: S`First law. After a full cycle $U$ is back to its start.` },
          { tex: S`\Delta S_{\mathrm{total}} = \frac{Q_c}{T_c} - \frac{Q_h}{T_h}`, why: 'The engine returns to its state, so only the baths change.' },
          { tex: S`\frac{Q_c}{Q_h} \ge \frac{T_c}{T_h}`, why: 'Second law: total entropy cannot fall.' },
          { ask: 'What is the largest share of the heat that can become work?', tex: S`\frac{W}{Q_h} \le 1 - \frac{T_c}{T_h}`, why: 'Put the last bound into the first line. Equality needs a reversible cycle.' }
        ]
      },
      {
        type: 'discover', id: 'half',
        title: 'Reach half efficiency',
        body: S`This ideal engine reaches the limit. Drag the two temperature lines in the chart against entropy.`,
        figure: { widget: 'stat.engine', params: { kind: 'carnot', hot: 3, cold: 2, clock: 0 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: 'Turn at least half of the heat into work.' },
        reveal: S`The cold temperature must be at most half the hot one. Only the ratio matters.`
      },
      {
        type: 'check', id: 'work',
        title: 'Size a power plant',
        body: S`A turbine runs between steam at $T_h = 500$ K and cooling water at $T_c = 300$ K.`,
        question: S`What is the most work it can get from $1000$ J of heat, in joules?`,
        answer: {
          kind: 'number', accept: [400], tolerance: 0, unit: 'J', verify: () => 1000 * (1 - 300 / 500),
          feedback: {
            600: S`That is the heat that must go to the cold bath.`,
            1000: S`That would need a cold bath at absolute zero.`,
            200: S`The temperature difference is not a number of joules. Divide it by $T_h$.`
          }
        },
        reveal: S`$1 - 300/500 = 0.4$. Real plants fall below this because they are not reversible.`
      },
      {
        type: 'limits', id: 'engine-limits',
        title: 'Test the engine limit',
        question: S`Which statements about $1 - T_c/T_h$ are right?`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$T_c = T_h$ gives no work`, correct: true, feedback: S`One bath alone cannot drive a cycle that yields work.` },
            { text: S`It approaches $1$ as $T_c \to 0$`, correct: true, feedback: S`The colder the cold bath, the less heat it must receive.` },
            { text: 'Doubling both temperatures leaves it unchanged', correct: true, feedback: S`Only the ratio enters.` },
            { text: 'Celsius temperatures give the same value', feedback: S`$500$ K and $300$ K are $227$ and $27$ degrees Celsius. Their ratio is $0.12$, where the true one is $0.6$.` }
          ]
        },
        reveal: S`The definition $dS = \delta Q/T$ fixes the zero of the scale, so the ratio needs absolute temperatures.`,
        tests: [{ name: 'Units', result: S`$T_c/T_h$ is a pure number, as an efficiency must be.` }]
      },
      {
        type: 'counterexample', id: 'free',
        title: 'Heat over temperature?',
        claim: S`The entropy change always equals $\int \delta Q/T$ of the actual process.`,
        body: S`One mole of ideal gas doubles its volume into vacuum, inside insulated walls. No heat and no work cross. Use $R = 8.314$ J/(mol K).`,
        question: S`A slow doubling at constant temperature ends in the same state. What is the entropy change, in J/K?`,
        answer: {
          kind: 'number', accept: [5.76], tolerance: 0.03, unit: 'J/K', verify: () => 8.314 * Math.log(2),
          feedback: {
            0: S`That follows the claim: $Q = 0$. Entropy is a state function, and the gas ends in a new state.`,
            8.31: S`The factor $\ln 2$ is missing. $\Delta S = nR\ln(V_2/V_1)$.`
          }
        },
        hint: S`Take a reversible path at the same temperature: $\Delta S = nR\ln(V_2/V_1)$.`,
        reveal: S`$\Delta S = R\ln 2 \approx 5.76$ J/K with $Q = 0$. It matches $k\ln 2^{N}$: each molecule gained twice the room.`,
        drops: S`$dS = \delta Q/T$ needs a reversible step. Free expansion is irreversible.`
      },
      {
        type: 'check', id: 'flow',
        title: 'Heat flows one way',
        body: S`$100$ J leaves a large bath at $400$ K and enters a large bath at $300$ K.`,
        question: 'Fill in the entropy changes, in J/K.',
        answer: {
          kind: 'slots',
          template: S`Hot bath {0}, cold bath {1}, total {2}.`,
          tiles: [S`$-0.250$`, S`$+0.333$`, S`$+0.083$`, S`$+0.250$`, S`$0$`],
          solution: [S`$-0.250$`, S`$+0.333$`, S`$+0.083$`],
          feedback: {
            '0:$+0.250$': S`Heat leaves the hot bath, so its entropy falls.`,
            '2:$0$': S`Energy is balanced, but the same joules count for more at lower temperature.`
          }
        },
        reveal: S`The total rises by $1/12$ J/K. The reverse flow would lower it, so it does not happen by itself.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Count arrangements and read entropy as $k\ln W$.`,
          S`Use $\Delta U = Q - W$ with signs, and choose a reversible path for $\Delta S$.`,
          S`Derive the limit $1 - T_c/T_h$ from the two laws.`
        ]
      }
    ]
  });

  register('statistical-ensembles', {
    objective: S`Turn energy levels into thermal probabilities with the partition function, and read averages from it.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'warm',
        title: 'Warm a ladder',
        body: S`Levels sit one energy unit apart. The bars show the chance of finding a system in each of them at a low temperature.`,
        question: 'What happens to the bars when the temperature rises tenfold?',
        figure: { widget: 'stat.boltzmann-ladder', params: { kind: 'ladder', T: 0.3 }, controls: [], readout: false },
        then: { set: { T: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'They spread up the ladder', correct: true, feedback: S`Higher levels gain weight, but each stays below the one under it.` },
            { text: 'The longest bar moves upward', feedback: S`A higher single level never outweighs a lower one at positive temperature.` },
            { text: 'All bars become equal', feedback: S`Endlessly many equal bars could not add to $1$. The ladder keeps a downward slope.` }
          ]
        },
        reveal: S`Warming spreads probability upward. The lowest single state stays the most likely.`
      },
      {
        type: 'discover', id: 'third',
        title: 'Set the odds',
        body: S`A state one step up weighs less than the one below. Choose the temperature.`,
        figure: { widget: 'stat.boltzmann-ladder', params: { kind: 'ladder', T: 0.3 }, controls: ['T'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'third' }, prompt: 'Make each step up a third as likely.' },
        reveal: S`The ratio is $e^{-\Delta/kT} = \tfrac13$, so $kT = \Delta/\ln 3 \approx 0.91\,\Delta$.`
      },
      {
        type: 'derive', id: 'factor',
        title: 'Where the factor comes from',
        body: S`A small system shares the energy $E$ with a bath so large that its temperature $T$ stays fixed. State $i$ of the system takes $E_i$ and leaves $E - E_i$ to the bath.`,
        steps: [
          { tex: S`p_i \propto W_B(E - E_i)`, why: S`The two together are isolated, so all joint arrangements are equally likely. $W_B$ counts those of the bath.` },
          { tex: S`W_B = e^{S_B/k}`, why: S`Boltzmann's entropy, $S = k\ln W$, solved for $W$.` },
          { tex: S`S_B(E - E_i) \approx S_B(E) - \frac{E_i}{T}`, why: S`$1/T$ is the rate at which entropy grows with energy. Further terms vanish as the bath grows.` },
          { ask: 'Which part still depends on the state i?', tex: S`p_i \propto e^{-E_i/kT}`, why: S`The factor $e^{S_B(E)/k}$ is common to all states and drops out after normalizing.` }
        ]
      },
      {
        type: 'define', id: 'canonical',
        title: 'The Boltzmann rule',
        term: 'Canonical ensemble',
        symbol: S`$p_i = e^{-E_i/kT}/Z$`,
        statement: S`The partition function $Z = \sum_i e^{-E_i/kT}$ sums over every state, and makes the probabilities add to $1$.`,
        hypotheses: [S`The system is in equilibrium with a much larger bath at $T > 0$.`, 'Energy can pass between them, but particles cannot.', 'The sum converges.']
      },
      {
        type: 'check', id: 'two-up',
        title: 'Count states, not levels',
        body: S`One ground state has energy $0$. Two states share energy $\Delta = kT\ln 4$.`,
        question: 'What is the chance of being in the upper level?',
        answer: {
          kind: 'number', accept: [0.3333], tolerance: 0.004, verify: () => (2 / 4) / (1 + 2 / 4),
          feedback: {
            0.2: S`That counts one upper state. There are two, each with weight $\tfrac14$.`,
            0.5: S`That is the upper weight before dividing by $Z$.`,
            0.167: S`That is the chance of one of the two upper states.`
          }
        },
        reveal: S`$Z = 1 + 2\cdot\tfrac14 = \tfrac32$, and $\tfrac12/\tfrac32 = \tfrac13$.`
      },
      {
        type: 'counterexample', id: 'ground',
        title: 'Does the lowest level always win?',
        claim: 'The lowest energy level is always the most likely one.',
        body: S`This system has one ground state and three upper states at one energy. Warm it.`,
        figure: { widget: 'stat.boltzmann-ladder', params: { kind: 'two', g: 3, T: 0.6 }, controls: ['T'], readout: false },
        answer: { kind: 'manipulate', goal: { state: 'upper', between: [0.6, 0.76] }, prompt: 'Give the upper level at least 60% of the chance.', solution: { T: 2 } },
        reveal: S`At $kT = \Delta/\ln 3$ the three upper weights of $\tfrac13$ add up to the ground weight $1$. Above that temperature the upper level wins.`,
        drops: 'The claim is true for single states. A level with several states can win by number.'
      },
      {
        type: 'limits', id: 'hot',
        title: 'Heat it far beyond the gap',
        body: S`Keep one ground state and three upper states. Let $kT$ become much larger than the gap.`,
        question: 'Which percentage does the upper level approach?',
        answer: {
          kind: 'estimate', min: 0, max: 100, step: 5, value: 75, tolerance: 5, unit: '%', verify: () => 100 * 3 / 4
        },
        reveal: S`All four states approach equal chances, so the upper level takes $3/4$. Each single upper state still stays below the ground state.`,
        tests: [{ name: 'Units', result: S`$E/kT$ is a pure number: both are energies.` }]
      },
      {
        type: 'derive', id: 'mean',
        title: 'Read the energy from Z',
        body: S`Write $\beta = 1/kT$ and keep the energy levels fixed.`,
        steps: [
          { tex: S`Z = \sum_i e^{-\beta E_i}`, why: 'Definition.' },
          { tex: S`\frac{\partial Z}{\partial\beta} = -\sum_i E_i e^{-\beta E_i}`, why: 'Differentiate each term.' },
          { ask: 'What do you divide by to get probabilities?', tex: S`-\frac{\partial \ln Z}{\partial\beta} = \sum_i E_i p_i = U`, why: S`Dividing by $Z$ turns weights into $p_i$.` },
          { tex: S`\frac{\partial^2 \ln Z}{\partial\beta^2} = \langle E^2\rangle - U^2 \ge 0`, why: S`One more derivative gives the variance of the energy. Since $d\beta = -dT/kT^2$, the heat capacity is $C = dU/dT = \mathrm{Var}(E)/kT^2$.` }
        ]
      },
      {
        type: 'discover', id: 'peak',
        title: 'Catch the largest fluctuation',
        body: S`Here are two levels with one state each. The curve plots $\mathrm{Var}(E)/(kT)^2$, which is the heat capacity over $k$. Drag along it.`,
        figure: { widget: 'stat.boltzmann-ladder', params: { kind: 'two', g: 1, T: 1.8 }, controls: ['T'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'peak' }, prompt: 'Find the temperature where the heat capacity peaks.' },
        reveal: S`The peak lies near $kT = 0.42\,\Delta$. Colder, the system rarely climbs. Hotter, the two levels are almost evenly filled, and more heat changes little.`
      },
      {
        type: 'check', id: 'limits',
        title: 'Raise every level',
        body: S`Add the same energy $c$ to every level of a system. Its temperature stays the same.`,
        question: 'Which statements hold?',
        answer: {
          kind: 'multi',
          options: [
            { text: S`Every $p_i$ stays the same`, correct: true, feedback: S`The factor $e^{-c/kT}$ cancels between the weight and $Z$.` },
            { text: S`The mean energy $U$ grows by $c$`, correct: true, feedback: S`Each energy grows by $c$ and the chances do not change.` },
            { text: 'The heat capacity stays the same', correct: true, feedback: S`It measures the variance of the energy, which a shift leaves alone.` },
            { text: S`$Z$ stays the same`, feedback: S`$Z$ gains the factor $e^{-c/kT}$.` }
          ]
        },
        reveal: S`Only energy differences decide the chances. $Z$ depends on where you put the zero, and so does the free energy $F = -kT\ln Z$, which grows by $c$.`
      },
      {
        type: 'check', id: 'air',
        title: 'Why air thins with height',
        body: S`In still air at one temperature, the chance of height $h$ carries $e^{-mgh/kT}$. For nitrogen at $288$ K, $kT/mg \approx 8.7$ km.`,
        question: 'At what height is the density half that at the ground?',
        answer: {
          kind: 'estimate', min: 0, max: 20, step: 0.5, value: 6, tolerance: 1, unit: 'km', verify: () => 8.7 * Math.log(2)
        },
        hint: S`Solve $e^{-h/8.7} = \tfrac12$.`,
        reveal: S`$h = 8.7\ln 2 \approx 6$ km. The real atmosphere cools with height, so this is a model of the trend.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Weigh each state by its Boltzmann factor and divide by the sum.',
          S`Get the mean energy from $\ln Z$.`,
          'Count degenerate states separately when comparing levels.'
        ]
      }
    ]
  });

  register('quantum-statistics', {
    objective: S`Count states of identical particles and predict how fermions and bosons fill them.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'sphere',
        title: 'Widen the filled ball',
        body: S`Each dot is a state of motion in a box. Cold fermions, such as electrons, fill the lowest ones, two per dot. The purple ball holds them. Its radius starts at $1.19$ steps.`,
        figure: { widget: 'lab.occupation', params: { kind: 'fermion', N: 14, T: 0 }, controls: ['number'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'double' }, prompt: 'Add particles until the ball is twice as wide as at the start.' },
        reveal: S`About $8$ times as many particles. The number of states in a ball grows with the cube of its radius.`
      },
      {
        type: 'idea', id: 'swap',
        title: 'Swapping identical particles',
        body: S`Electrons carry no name tags. Swapping two must leave every prediction the same. A boson state is unchanged by the swap. A fermion state changes sign. A sign has no effect on chances, but it limits which states exist.`
      },
      {
        type: 'derive', id: 'pauli',
        title: 'Why fermions exclude',
        body: S`Two fermions can be in one-particle states $a$ and $b$. Write the first particle's coordinates as $1$, the second's as $2$.`,
        steps: [
          { tex: S`\Psi(1,2) = a(1)\,b(2) - b(1)\,a(2)`, why: 'This combination changes sign when 1 and 2 swap.' },
          { ask: 'What happens if both use the same state?', tex: S`b = a \;\Rightarrow\; \Psi = 0`, why: 'The two terms cancel exactly.' },
          { text: S`No state with two identical fermions in one complete one-particle state exists.`, why: S`The zero function cannot be normalized. "Complete" includes spin.` }
        ]
      },
      {
        type: 'discover', id: 'avoid',
        title: 'Look at the diagonal',
        body: S`Two particles sit in levels $1$ and $2$ of a box. The map shows how likely the pair is at places $x_1$ and $x_2$. On the diagonal both are at one place.`,
        figure: { widget: 'quantum.exchange', params: { kind: 'labelled', a: 1, b: 2 }, controls: ['kind'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'never' }, prompt: 'Choose a pair that is never found at one place together.' },
        reveal: S`For fermions with equal spins, $\Psi(x, x) = a(x)b(x) - b(x)a(x) = 0$. They keep apart without any force between them. Bosons gather on the diagonal.`
      },
      {
        type: 'check', id: 'count',
        title: 'Three ways of counting',
        body: S`Two particles, three one-particle states. Count the joint states for each kind.`,
        question: 'Fill in the counts.',
        answer: {
          kind: 'slots',
          template: S`Distinguishable {0}, bosons {1}, fermions {2}.`,
          tiles: ['9', '6', '3', '8', '4'],
          solution: ['9', '6', '3'],
          feedback: {
            '1:3': S`Bosons may also share: add the three doubled states to the three pairs.`,
            '2:6': 'Fermions cannot share, so drop the three doubled states.',
            '0:6': S`With labels, "1 in $a$, 2 in $b$" differs from the reverse.`
          }
        },
        reveal: S`$3\times3 = 9$ labeled. Bosons: $3$ pairs plus $3$ doubles. Fermions: the $3$ pairs only.`
      },
      {
        type: 'discover', id: 'half',
        title: 'Find the half-filled state',
        body: S`The solid curve shows the mean number of fermions in a state of energy $E$. Drag the pink point along it.`,
        figure: { widget: 'stat.fermi-bose', params: { kind: 'fermi', mu: 2, T: 0.5, E: 1.2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: 'Find where the state is filled half of the time.' },
        reveal: S`At $E = \mu$ the filling is exactly one half, at any temperature above zero.`
      },
      {
        type: 'define', id: 'occupations',
        title: 'The two filling laws',
        term: 'Quantum occupation numbers',
        symbol: S`$\bar n = 1/(e^{(\epsilon-\mu)/kT} \pm 1)$`,
        statement: S`A state of energy $\epsilon$ holds $\bar n$ particles on average. Fermions take the plus sign and bosons the minus sign. $\mu$ is the chemical potential, which sets how many particles there are.`,
        hypotheses: ['The particles do not interact.', S`The gas exchanges energy and particles with a reservoir at $T > 0$.`, S`For bosons, every level lies above $\mu$.`]
      },
      {
        type: 'check', id: 'number',
        title: 'Two units above',
        question: S`A fermion state has $\epsilon - \mu = 2kT$. What is its mean occupation?`,
        answer: {
          kind: 'number', accept: [0.119], tolerance: 0.002, verify: () => 1 / (Math.exp(2) + 1),
          feedback: {
            0.157: S`That has $-1$ in the denominator, the boson law.`,
            0.135: S`That is $e^{-2}$, the classical estimate. Keep the $+1$.`,
            0.881: S`That is the filling at $2kT$ below $\mu$.`
          }
        },
        reveal: S`$1/(e^2+1) \approx 0.119$. The classical value $0.135$ is already close.`
      },
      {
        type: 'predict', id: 'cool',
        title: 'Cool the bosons',
        body: S`A hundred bosons share the states of a box while warm. The red bead is the lowest state. The temperature will drop sharply.`,
        question: 'Where will most of them end up?',
        figure: { widget: 'lab.occupation', params: { kind: 'boson', N: 100, T: 6 }, controls: [], readout: false },
        then: { set: { T: 0.5 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Crowded into the lowest state', correct: true, feedback: S`Nothing limits how many bosons share a state, and cold favors the lowest one.` },
            { text: 'One or two in each low state', feedback: S`That is the fermion pattern. Bosons have no exclusion rule.` },
            { text: 'Spread as before', feedback: S`The weight of an excited state depends on $E/kT$, which grew twelvefold.` }
          ]
        },
        reveal: S`This is Bose-Einstein condensation of free particles in a finite box. A sharp transition needs very many particles.`
      },
      {
        type: 'counterexample', id: 'energy',
        title: 'One particle per energy?',
        claim: 'Two fermions can never have the same energy.',
        body: S`An energy level has $3$ different spatial states. Electrons have two spin states.`,
        question: 'How many electrons can have this energy at once?',
        answer: {
          kind: 'number', accept: [6], tolerance: 0, verify: () => 3 * 2,
          feedback: {
            1: S`Exclusion applies to complete states, and six of them share this energy.`,
            3: S`Each spatial state holds two electrons with opposite spin states.`
          }
        },
        reveal: S`Six electrons, each in its own complete state, all with one energy.`,
        drops: 'Pauli exclusion forbids a shared complete state, which is stricter than a shared energy.'
      },
      {
        type: 'limits', id: 'classical',
        title: 'Where the difference fades',
        body: S`Far above $\mu$, occupations are tiny and both quantum laws approach $e^{-(E-\mu)/kT}$.`,
        figure: { widget: 'stat.fermi-bose', params: { kind: 'fermi', mu: 2, T: 0.5, E: 2.5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'agree' }, prompt: 'Find a fermion state where the classical formula is within 1%.' },
        reveal: S`The error is $e^{-(E-\mu)/kT}$. It drops below $1\%$ once $E - \mu > kT\ln 100 \approx 4.6\,kT$.`,
        tests: [{ name: 'Dilute', result: 'When every occupation is far below one, sharing hardly matters.' }]
      },
      {
        type: 'check', id: 'metal',
        title: 'Electrons in a metal',
        body: S`In a metal at room temperature, $\mu$ is a few eV while $kT$ is $0.025$ eV.`,
        question: 'Why do most electrons not absorb heat?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'States within reach of their energy are full', correct: true, feedback: S`Only electrons within a few $kT$ of $\mu$ have empty states nearby.` },
            { text: 'Electrons cannot gain energy', feedback: S`Those near $\mu$ can and do. The limit is which states are empty.` },
            { text: 'They are all in the lowest state', feedback: S`Exclusion forces them into different states up to $\mu$.` }
          ]
        },
        reveal: S`Only a fraction of order $kT/\mu$, one percent or less, can take part. So the heat capacity of the electrons is small and grows in proportion to $T$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Count joint states for labeled particles, bosons, and fermions.',
          'Read the Fermi and Bose filling laws and their classical limit.',
          'Apply exclusion to complete states, including spin.'
        ]
      }
    ]
  });

  register('quantum-oscillator', {
    objective: S`Derive the evenly spaced oscillator levels and connect them with classical swinging.`,
    minutes: 10,
    cards: [
      {
        type: 'predict', id: 'high',
        title: 'Climb high',
        body: S`The lower chart shows where a particle in a spring potential is found, here in its lowest level. You will jump to level $14$.`,
        question: 'Where will it be found most often?',
        figure: { widget: 'quantum.oscillator', params: { mode: 'level', n: 0 }, controls: [], readout: false },
        then: { set: { n: 14 } },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Near the two turning points', correct: true, feedback: S`A swinging mass moves slowest at the ends, so it spends most time there.` },
            { text: 'At the center', feedback: S`The center is where a classical swinger moves fastest, so it spends least time there.` },
            { text: 'Evenly across the well', feedback: S`A classical swinger does not spend equal time everywhere.` }
          ]
        },
        reveal: S`At high levels the ripples average to the classical curve, shown dotted.`
      },
      {
        type: 'idea', id: 'ladder',
        title: 'Equal steps',
        body: S`The levels are $E_n = \hbar\omega(n + \tfrac12)$. Each step costs the same $\hbar\omega$, and even the lowest level keeps $\tfrac12\hbar\omega$. A spread in both position and momentum forbids rest at the bottom.`,
        figure: { widget: 'quantum.oscillator', params: { mode: 'level', n: 1 }, controls: ['n'], readout: true }
      },
      {
        type: 'define', id: 'ladder-ops',
        title: 'Ladder operators',
        term: 'Lowering operator',
        symbol: S`$a = \sqrt{\frac{m\omega}{2\hbar}}\,x + \frac{ip}{\sqrt{2m\hbar\omega}}$`,
        statement: S`Its partner $a^\dagger$ has the opposite sign on $p$. Then $[a, a^\dagger] = 1$ and $H = \hbar\omega(a^\dagger a + \tfrac12)$.`,
        hypotheses: [S`$m > 0$ and $\omega > 0$.`, S`$V = m\omega^2x^2/2$ at all $x$.`, S`$[x,p] = i\hbar$, acting on normalizable states.`]
      },
      {
        type: 'derive', id: 'spectrum',
        title: 'Why the steps are equal',
        body: S`Let $N = a^\dagger a$ and let $|n\rangle$ be a normalized state with $N|n\rangle = n|n\rangle$.`,
        steps: [
          { tex: S`n = \|a|n\rangle\|^2 \ge 0`, why: S`$n = \langle n|a^\dagger a|n\rangle$ is a squared length.` },
          { tex: S`N\,a|n\rangle = (n-1)\,a|n\rangle`, why: S`Use $[a,a^\dagger] = 1$ to move $a$ through $N$.` },
          { ask: 'Lowering cannot go on for ever. What stops it?', tex: S`a|0\rangle = 0`, why: 'A negative value would break the first line, so some step must give the zero vector.' },
          { tex: S`E_n = \hbar\omega\,(n + \tfrac12), \quad n = 0, 1, 2, \ldots`, why: S`So $n$ is a whole number, and $a^\dagger$ climbs back up.` }
        ]
      },
      {
        type: 'check', id: 'ops',
        title: 'Step down, step up',
        body: S`The lengths come from the norm: $\|a|n\rangle\|^2 = n$.`,
        question: 'Fill in the factors.',
        answer: {
          kind: 'slots',
          template: S`$a|n\rangle =$ {0} $|n-1\rangle$ and $a^\dagger|n\rangle =$ {1} $|n+1\rangle$.`,
          tiles: [S`$\sqrt{n}$`, S`$\sqrt{n+1}$`, S`$n$`, S`$n+1$`],
          solution: [S`$\sqrt{n}$`, S`$\sqrt{n+1}$`],
          feedback: {
            '0:$n$': S`The squared length is $n$, so the length is its square root.`,
            '1:$\\sqrt{n}$': S`$\|a^\dagger|n\rangle\|^2 = \langle n|a a^\dagger|n\rangle = n + 1$.`
          }
        },
        reveal: S`Evaluating the first factor at $n = 0$ gives $a|0\rangle = 0$.`
      },
      {
        type: 'check', id: 'molecule',
        title: 'A vibrating molecule',
        body: S`A molecular bond vibrates at $f = 8.66\times10^{13}$ Hz. Use $h = 4.136\times10^{-15}$ eV s.`,
        question: 'What is the lowest vibrational energy, in eV?',
        answer: {
          kind: 'number', accept: [0.179], tolerance: 0.002, unit: 'eV', verify: () => 0.5 * 4.136e-15 * 8.66e13,
          feedback: {
            0.358: S`That is the spacing $hf$. The lowest level is half of it.`,
            0: S`A quantum oscillator cannot sit at rest at the bottom.`
          }
        },
        reveal: S`$\tfrac12 hf \approx 0.18$ eV. The spacing $0.36$ eV is much larger than $kT \approx 0.025$ eV at room temperature, so nearly all such molecules are in the lowest level.`
      },
      {
        type: 'discover', id: 'swing',
        title: 'Make it swing',
        body: S`A single energy eigenstate has a time-independent probability density. A coherent state is a superposition of eigenstates whose wave packet oscillates in time. Run the animation and pause it.`,
        figure: { widget: 'quantum.oscillator', params: { mode: 'coherent', x0: 2, t: 0 }, controls: ['t', { type: 'slider', key: 't', label: 'Time' }], readout: false },
        answer: { kind: 'manipulate', goal: { state: 't', between: [0.42, 0.58] }, prompt: 'Stop the packet on the far side.', solution: { t: 0.5 } },
        reveal: S`The center follows $x_0\cos\omega t$, just like a classical mass, and the width stays fixed.`
      },
      {
        type: 'counterexample', id: 'walls',
        title: 'Equal steps everywhere?',
        claim: 'Every potential that traps a particle has equally spaced levels.',
        body: S`A box with hard walls has $E_n = n^2E_1$.`,
        question: S`What is $(E_3 - E_2)/(E_2 - E_1)$ for the box?`,
        answer: {
          kind: 'number', accept: [1.667], tolerance: 0.005, verify: () => (9 - 4) / (4 - 1),
          feedback: {
            1: S`That is the oscillator. The box levels are $1, 4, 9$.`,
            0.6: S`You divided the lower gap by the upper one.`
          }
        },
        reveal: S`The gaps are $3E_1$ and $5E_1$, a ratio of $5/3$. Equal steps come from the quadratic shape of the oscillator's potential, and most other shapes lack them.`,
        drops: S`The box drops $V \propto x^2$. Near a smooth minimum with positive curvature, the lowest steps are still nearly equal.`
      },
      {
        type: 'limits', id: 'classical',
        title: 'Warm it to the classical value',
        body: S`Classical physics gives an oscillator the heat capacity $k$ at every temperature. Here the unit of energy is the step $\hbar\omega$.`,
        figure: { widget: 'stat.boltzmann-ladder', params: { kind: 'ladder', T: 0.4 }, controls: ['T'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'classical' }, prompt: S`Bring $C/k$ to within $1\%$ of $1$.` },
        reveal: S`It takes $kT$ of about $3\,\hbar\omega$. Much colder than one step, the oscillator cannot climb, and its heat capacity dies away.`,
        tests: [{ name: 'Units', result: S`$\hbar\omega$ and $kT$ are both energies, so their ratio is a pure number.` }]
      },
      {
        type: 'check', id: 'thermal',
        title: 'Check both ends',
        body: S`At temperature $T$ the mean energy is $U = \hbar\omega\left[\tfrac12 + 1/(e^{\hbar\omega/kT} - 1)\right]$. For small $x$, $e^x \approx 1 + x$.`,
        question: 'Which limits are right?',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$T \to 0$: $U \to \hbar\omega/2$`, correct: true, feedback: S`The exponential grows huge and only the ground energy remains.` },
            { text: S`$kT \gg \hbar\omega$: $U \approx kT$`, correct: true, feedback: S`This is the classical result for one oscillator.` },
            { text: S`$T \to 0$: $U \to 0$`, feedback: S`The ground level itself has energy $\hbar\omega/2$.` },
            { text: S`$kT \gg \hbar\omega$: $U \approx \hbar\omega$`, feedback: S`The energy keeps growing with $T$, since ever higher levels are reached.` }
          ]
        },
        reveal: S`For $kT \gg \hbar\omega$ the bracket is close to $kT/\hbar\omega$, and $\hbar$ cancels. Quantum steps matter once $kT$ falls to about $\hbar\omega$.`
      },
      {
        type: 'check', id: 'pendulum',
        title: 'Why pendulums look smooth',
        body: S`A $0.1$ kg bob swings with $\omega = 3$ rad/s and amplitude $0.1$ m. Its energy is $\tfrac12 m\omega^2A^2 = 4.5\times10^{-3}$ J. Use $\hbar = 1.05\times10^{-34}$ J s.`,
        question: S`Which level $n$ has about this energy?`,
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: S`$10^{10}$`, feedback: S`Divide the energy by $\hbar\omega \approx 3\times10^{-34}$ J.` },
            { text: S`$10^{31}$`, correct: true, feedback: S`$4.5\times10^{-3}/3.2\times10^{-34} \approx 1.4\times10^{31}$.` },
            { text: S`$10^{-31}$`, feedback: S`That is the quantum divided by the energy, upside down.` }
          ]
        },
        reveal: S`One step more or less changes the energy by a part in $10^{31}$. No instrument resolves that, so the energy looks continuous.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Derive $E_n = \hbar\omega(n+\tfrac12)$ with ladder operators.`,
          'Connect high levels and coherent states with classical swinging.',
          'Say when a potential is close enough to a parabola.'
        ]
      }
    ]
  });

  register('density-matrices', {
    objective: S`Describe mixed and reduced states with a density matrix, and tell them apart from superpositions.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'center',
        title: 'Find total ignorance',
        body: S`The point marks a spin's state. The bars show the chance of up along two axes. Drag the point.`,
        figure: { widget: 'quantum.density-matrix', params: { x: 0.8, z: 0.4 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { state: 'length', between: [0, 0.08] }, prompt: 'Make both chances as close to even as you can.', solution: { x: 0, z: 0 } },
        reveal: S`At the center every measurement along this slice is a fair coin. No single state vector does that: a pure state is certain along its own direction.`
      },
      {
        type: 'predict', id: 'dephase',
        title: 'Lose the phase',
        body: S`The state starts as $|{+}\rangle$, certain along $x$. Noise will scramble the relative phase while the $z$ chances stay.`,
        question: S`What will the chance of up along $x$ become?`,
        figure: { widget: 'quantum.density-matrix', params: { x: 1, z: 0, t: 0 }, controls: [], readout: false },
        then: { set: { t: 5 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Even odds', correct: true, feedback: S`The off-diagonal entries die away, and they carry the $x$ information.` },
            { text: 'Still certain', feedback: S`Certainty along $x$ needs a fixed phase between $|0\rangle$ and $|1\rangle$.` },
            { text: 'Never up', feedback: S`That is $|{-}\rangle$, a state with a definite opposite phase. Noise has no preferred phase.` }
          ]
        },
        reveal: S`The point moved to the center. The diagonal stayed $\tfrac12, \tfrac12$ all along.`
      },
      {
        type: 'idea', id: 'coherence',
        title: 'Read the matrix',
        body: S`In the $z$ basis the diagonal gives the $z$ chances. The off-diagonal entries, the coherences, carry phase information. A superposition has them. A mixture of $|0\rangle$ and $|1\rangle$ does not.`,
        figure: { widget: 'quantum.density-matrix', params: { x: 1, z: 0 }, controls: ['plus', 'blend'], readout: true }
      },
      {
        type: 'define', id: 'rho',
        title: 'The density matrix',
        term: 'Density operator',
        symbol: S`$\rho = \sum_i p_i\,|\psi_i\rangle\langle\psi_i|$`,
        statement: S`It gives chances by $P = \mathrm{Tr}(\rho\,\Pi)$, where $\Pi$ projects on the outcome, and means by $\langle A\rangle = \mathrm{Tr}(\rho A)$.`,
        hypotheses: [S`Each $|\psi_i\rangle$ is normalized.`, S`The weights $p_i \ge 0$ add to $1$.`]
      },
      {
        type: 'check', id: 'entries',
        title: 'Two states, two matrices',
        body: S`Both states give even odds along $z$, so both have $\tfrac12, \tfrac12$ on the diagonal. Write the off-diagonal entries in the $z$ basis.`,
        question: 'Fill in the coherences.',
        answer: {
          kind: 'slots',
          template: S`For $|{+}\rangle$ they are {0}. For the half-half mixture they are {1}.`,
          tiles: [S`$1/2$`, S`$0$`, S`$1$`, S`$1/4$`],
          solution: [S`$1/2$`, S`$0$`],
          feedback: {
            '0:$1$': S`The entry is the product of the amplitudes, $\tfrac{1}{\sqrt2}\cdot\tfrac{1}{\sqrt2}$.`,
            '0:$0$': S`Then $|{+}\rangle$ would equal the mixture, yet it is certain along $x$.`,
            '1:$1/2$': S`Average the two matrices for $|0\rangle$ and $|1\rangle$. Both are diagonal.`
          }
        },
        reveal: S`$\rho_+$ has all four entries $\tfrac12$. The mixture is $I/2$.`
      },
      {
        type: 'check', id: 'purity',
        title: 'Measure the purity',
        body: S`Take $\rho = \begin{pmatrix} 0.6 & 0.2 \\ 0.2 & 0.4 \end{pmatrix}$.`,
        question: S`What is $\mathrm{Tr}(\rho^2)$?`,
        answer: {
          kind: 'number', accept: [0.6], tolerance: 0.001, verify: () => 0.6 ** 2 + 0.4 ** 2 + 2 * 0.2 ** 2,
          feedback: {
            0.52: S`That squares only the diagonal. $\rho^2$ also collects $0.2^2$ twice.`,
            1: S`$\mathrm{Tr}\,\rho = 1$. Square the matrix before taking the trace.`
          }
        },
        hint: S`For a real symmetric matrix, add the squares of all four entries.`,
        reveal: S`$0.36 + 0.16 + 0.04 + 0.04 = 0.6 < 1$, so this is mixed. Purity $1$ means pure.`
      },
      {
        type: 'discover', id: 'ball',
        title: 'Purity on the ball',
        body: S`For one spin, an arrow of length $r$ inside the ball has purity $(1 + r^2)/2$. Shorten the arrow.`,
        figure: { widget: 'lab.bloch', params: { ux: 1, uy: 0, uz: 0, len: 1 }, controls: ['length'], readout: false },
        answer: { kind: 'manipulate', goal: { state: 'purity', near: 0.68, tolerance: 0.008 }, prompt: 'Give this state a purity of 0.68.', solution: { len: 0.6 } },
        reveal: S`$(1 + 0.36)/2 = 0.68$. The surface is pure and the center is fully mixed.`
      },
      {
        type: 'discover', id: 'fade',
        title: 'Watch the coherence fade',
        body: S`Time is in units of the dephasing time $\tau$. The coherence falls as $e^{-t/\tau}$.`,
        figure: { widget: 'quantum.density-matrix', params: { x: 0.8, z: 0.4, t: 0 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'fade' }, prompt: 'Cut the coherence below 5% of its start.' },
        reveal: S`You need $t > \tau\ln 20 \approx 3\,\tau$. The diagonal entries did not move.`
      },
      {
        type: 'derive', id: 'trace-out',
        title: 'Look at one half of a pair',
        body: S`Take the singlet $|\Psi\rangle = (|01\rangle - |10\rangle)/\sqrt2$ and measure only the first spin.`,
        steps: [
          { tex: S`\rho_{AB} = |\Psi\rangle\langle\Psi|`, why: 'The pair is in a pure state.' },
          { tex: S`\rho_A = \mathrm{Tr}_B\,\rho_{AB}`, why: 'Summing over every outcome of B keeps exactly what A can show.' },
          { ask: 'Which cross terms survive, given that the B states are orthogonal?', tex: S`\rho_A = \tfrac12|0\rangle\langle0| + \tfrac12|1\rangle\langle1|`, why: S`Cross terms carry $\langle 1|0\rangle = 0$.` },
          { tex: S`\mathrm{Tr}\,\rho_A^2 = \tfrac12`, why: 'The two-particle state is pure, while subsystem A is maximally mixed.' }
        ]
      },
      {
        type: 'counterexample', id: 'recipe',
        title: 'One mixture, one recipe?',
        claim: 'A mixed state tells you which pure states were prepared.',
        body: S`Recipe one: $|0\rangle$ or $|1\rangle$ by a coin toss. Recipe two: $|{+}\rangle$ or $|{-}\rangle$ by a coin toss.`,
        question: S`In recipe two, what is the chance of $|0\rangle$ along $z$?`,
        answer: {
          kind: 'number', accept: [0.5], tolerance: 0.001, verify: () => 0.5 * 0.5 + 0.5 * 0.5,
          feedback: {
            0.25: S`That counts one branch. Both $|{+}\rangle$ and $|{-}\rangle$ contribute $\tfrac14$.`,
            1: S`Neither $|{+}\rangle$ nor $|{-}\rangle$ is certain along $z$.`
          }
        },
        reveal: S`Both recipes give $\rho = I/2$, so no measurement on the spin can tell them apart.`,
        drops: 'The density matrix holds all predictions for the spin, and many recipes lead to one matrix.'
      },
      {
        type: 'limits', id: 'valid',
        title: 'Which can be a state?',
        question: 'Which matrices are density matrices?',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\mathrm{diag}(1, 0)$`, correct: true, feedback: S`The pure state $|0\rangle$.` },
            { text: S`$\mathrm{diag}(0.7, 0.3)$`, correct: true, feedback: S`Nonnegative entries with trace $1$.` },
            { text: S`$\mathrm{diag}(1.2, -0.2)$`, feedback: S`Trace is $1$, but a chance of $-0.2$ is impossible. $\rho$ must be positive.` },
            { text: S`$\mathrm{diag}(1, 1)$`, feedback: S`Its trace is $2$, so the chances would add to $2$.` }
          ]
        },
        reveal: S`A density matrix is self-adjoint, positive semidefinite, and has trace $1$.`,
        tests: [{ name: 'Basis', result: 'Trace and purity stay the same in every orthonormal basis.' }]
      },
      {
        type: 'check', id: 'stripes',
        title: 'Read purity from stripes',
        body: S`A particle takes each slit with chance $\tfrac12$. A faint record of the path has cut the contrast of the stripes to $80\%$, and the coherence from $\tfrac12$ to $0.4$.`,
        question: 'What is the purity of the path state?',
        figure: { widget: 'quantum.double-slit', params: { n: 1500, mark: 0.2 }, controls: [], readout: false },
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: S`$0.50$`, feedback: S`That squares only the diagonal. Add the two entries of $0.4$, squared.` },
            { text: S`$0.82$`, correct: true, feedback: S`$2\cdot0.5^2 + 2\cdot0.4^2 = 0.5 + 0.32$.` },
            { text: S`$0.90$`, feedback: S`That uses the contrast itself, $(1 + 0.8)/2$. Purity needs its square.` }
          ]
        },
        reveal: S`$\mathrm{Tr}(\rho^2) = 0.82$. Full contrast would give $1$, a pure state. A perfect record gives $\tfrac12$ and no stripes.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Compute chances with $\mathrm{Tr}(\rho\,\Pi)$ and purity with $\mathrm{Tr}(\rho^2)$.`,
          'Tell a superposition from a mixture by its coherences, and choose a measurement that shows them.',
          'Trace out a partner and explain why a part of a pure pair can be mixed.'
        ]
      }
    ]
  });

  register('grand-canonical', {
    objective: S`Predict occupations and number fluctuations when particles can move in and out.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'raise',
        title: 'Raise the chemical potential',
        body: S`Fermion states exchange particles with a reservoir. The solid curve shows each state's mean filling. The reservoir's $\mu$ is about to rise from $1$ to $3.5$.`,
        question: 'What happens to the step in the solid curve?',
        figure: { widget: 'stat.fermi-bose', params: { kind: 'fermi', mu: 1, T: 0.3, E: 2 }, controls: [], readout: false },
        then: { set: { mu: 3.5 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It slides to higher energy', correct: true, feedback: S`States up to about $\mu$ fill, so more particles enter.` },
            { text: 'It grows taller than one', feedback: S`A fermion state holds at most one particle.` },
            { text: 'It gets wider', feedback: S`The width is set by $kT$, which stayed fixed.` }
          ]
        },
        reveal: S`A higher $\mu$ draws particles in from the reservoir.`
      },
      {
        type: 'idea', id: 'weights',
        title: 'The number flickers',
        body: S`Particles come and go, so each snapshot finds other states filled. A microstate with energy $E$ and $N$ particles weighs $e^{-(E - \mu N)/kT}$. The sum of all weights is the grand partition function $\Xi$.`,
        figure: { widget: 'stat.fermi-bose', params: { kind: 'fermi', mu: 2, T: 0.5, E: 2 }, controls: ['sample'], readout: false }
      },
      {
        type: 'check', id: 'xi',
        title: 'Sum one mode',
        body: S`A single mode has energy $\epsilon$. Set $x = e^{-(\epsilon-\mu)/kT}$, with $x < 1$ for bosons. A fermion mode holds $0$ or $1$ particle, a boson mode any number.`,
        question: 'Fill in the sums.',
        answer: {
          kind: 'slots',
          template: S`Fermion $\Xi =$ {0}, boson $\Xi =$ {1}.`,
          tiles: [S`$1 + x$`, S`$1/(1-x)$`, S`$1/(1+x)$`, S`$x$`],
          solution: [S`$1 + x$`, S`$1/(1-x)$`],
          feedback: {
            '0:$x$': 'The empty state also counts, with weight one.',
            '1:$1/(1+x)$': S`The sum is $1 + x + x^2 + \ldots$, with all plus signs.`
          }
        },
        reveal: S`The geometric series needs $x < 1$, which means $\mu < \epsilon$.`
      },
      {
        type: 'define', id: 'grand',
        title: 'Grand canonical ensemble',
        term: 'Grand partition function',
        symbol: S`$\Xi = \sum e^{-(E - \mu N)/kT}$`,
        statement: S`The grand potential is $\Omega = -kT\ln\Xi$. The sum runs over every particle number and every state.`,
        hypotheses: ['A large reservoir exchanges energy and particles with the system.', S`$T$, $V$ and $\mu$ are held fixed.`, 'The sum converges.']
      },
      {
        type: 'derive', id: 'mean-n',
        title: 'Read the number from Ξ',
        body: S`Hold $T$ and $V$ fixed, so the energy levels do not move. Write $\beta = 1/kT$.`,
        steps: [
          { tex: S`\frac{\partial\,\Xi}{\partial\mu} = \beta \sum N e^{-\beta(E-\mu N)}`, why: S`Each term gains a factor $\beta N$.` },
          { ask: 'Divide by the sum of weights. What appears?', tex: S`\frac{1}{\beta}\frac{\partial \ln\Xi}{\partial\mu} = \langle N\rangle`, why: 'Weights divided by the sum are probabilities.' },
          { tex: S`\frac{\partial\langle N\rangle}{\partial\mu} = \beta\,\mathrm{Var}(N) \ge 0`, why: 'Differentiate again. A variance cannot be negative.' }
        ]
      },
      {
        type: 'discover', id: 'quarter',
        title: 'Find a quarter full',
        body: S`Drag the point on the fermion curve.`,
        figure: { widget: 'stat.fermi-bose', params: { kind: 'fermi', mu: 2, T: 0.5, E: 1 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'quarter' }, prompt: 'Find a state with mean occupation 0.25.' },
        reveal: S`There $e^{(E-\mu)/kT} = 3$: the empty state weighs three times as much as the filled one. So $E - \mu = kT\ln 3 \approx 1.1\,kT$.`
      },
      {
        type: 'check', id: 'variance',
        title: 'How much does it flicker?',
        body: S`A fermion mode has mean occupation $0.2$. Its result is always $0$ or $1$.`,
        question: 'What is the variance of its occupation?',
        answer: {
          kind: 'number', accept: [0.16], tolerance: 0.001, verify: () => 0.2 * (1 - 0.2),
          feedback: {
            0.2: S`That is the mean of $n^2 = n$. Subtract the mean squared.`,
            0.04: S`That is the mean squared alone.`
          }
        },
        reveal: S`$\mathrm{Var} = \bar n(1-\bar n)$, zero for a surely empty or full mode.`
      },
      {
        type: 'counterexample', id: 'bosons',
        title: 'Are fluctuations always small?',
        claim: 'The variance of a mode never exceeds its mean.',
        body: S`A boson mode has mean $\bar n = 10$, and $\mathrm{Var}(n) = \bar n(1 + \bar n)$.`,
        question: 'What is its variance?',
        answer: {
          kind: 'number', accept: [110], tolerance: 0, verify: () => 10 * 11,
          feedback: {
            10: S`That is the classical or dilute value. The boson factor is $1 + \bar n$.`,
            100: S`That is $\bar n^2$. Add $\bar n$.`
          }
        },
        reveal: S`The spread is about $10.5$, as large as the mean. Bosons bunch.`,
        drops: 'The claim holds for fermion and dilute modes. Crowded boson modes break it.'
      },
      {
        type: 'discover', id: 'pile',
        title: 'Pile up bosons',
        body: S`Boson states need $\mu$ below the lowest level, at $E = 0$. Drag the two points.`,
        figure: { widget: 'stat.fermi-bose', params: { kind: 'bose', mu: -1, T: 1, E: 0.5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'pile' }, prompt: 'Put more than 10 bosons on average in the lowest state.' },
        reveal: S`As $\mu$ rises toward the lowest level, the denominator $e^{(E-\mu)/kT} - 1$ approaches zero.`
      },
      {
        type: 'limits', id: 'large',
        title: 'Why gas counts look fixed',
        body: S`In a dilute gas $\mathrm{Var}(N) \approx \langle N\rangle$.`,
        question: S`A room has $\langle N\rangle = 10^{26}$ molecules. What is the relative spread $\Delta N/\langle N\rangle$?`,
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: S`$10^{-13}$`, correct: true, feedback: S`$\Delta N = 10^{13}$, and dividing by $10^{26}$ gives $10^{-13}$.` },
            { text: S`$10^{-26}$`, feedback: S`That divides the number $1$ by $N$. The spread grows as $\sqrt N$.` },
            { text: S`$1$`, feedback: S`Independent particles average out: the relative spread is $1/\sqrt N$.` }
          ]
        },
        reveal: S`A fixed number and a fixed $\mu$ then give the same averages. They can differ for small systems and near phase transitions.`,
        tests: [{ name: 'Units', result: S`$\mu$ is an energy, so $\mu N$ can be subtracted from $E$.` }]
      },
      {
        type: 'check', id: 'sites',
        title: 'Gas on a surface',
        body: S`A surface site holds no gas atom or one, with energy $\epsilon$. The gas sets $\mu$. Suppose $\epsilon - \mu = -kT\ln 3$.`,
        question: 'What fraction of sites is occupied?',
        answer: {
          kind: 'number', accept: [0.75], tolerance: 0.001, verify: () => 1 / (Math.exp(-Math.log(3)) + 1),
          feedback: {
            0.25: S`The sign is reversed. A site below $\mu$ is more than half full.`,
            3: S`That is the weight of the filled state. Divide by $1 + 3$.`
          }
        },
        reveal: S`Weights $1$ and $3$ give $3/4$. This is the fermion law, because a site holds at most one.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Weigh states with $e^{-(E-\mu N)/kT}$ and sum them into $\Xi$.`,
          S`Get $\langle N\rangle$ and its variance from derivatives of $\ln\Xi$.`,
          'Say when number fluctuations matter.'
        ]
      }
    ]
  });

  register('phase-transitions', {
    objective: S`Follow an order parameter through a transition in a mean-field model, and say why a sharp transition needs a huge system.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'melt',
        title: 'Melt the magnet',
        body: S`Each tile is a spin, $+1$ for up or $-1$ for down, that prefers to agree with its neighbors. Their mean is the magnetization $m$. All start up. Heat them and run at least $100$ rounds.`,
        figure: { widget: 'stat.ising', params: { T: 1.5, h: 0, start: 'up', sweeps: 0 }, controls: ['T', 'sweeps'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'melt' }, prompt: S`Destroy the order: bring the average $|m|$ below $0.25$.` },
        reveal: S`Heat favors the many disordered patterns. For an infinite square lattice the order vanishes above $kT \approx 2.27\,J$.`
      },
      {
        type: 'discover', id: 'split',
        title: 'Cool a symmetric magnet',
        body: S`The system rests at the lowest point of the free energy $f(m)$.`,
        figure: { widget: 'stat.phase-diagram', params: { kind: 'field', h: 0, T: 7 }, controls: ['T'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'valleys' }, prompt: S`Cool until two valleys sit at $m = \pm 2$.` },
        reveal: S`One valley split into two mirror images. The laws treat up and down alike, but the system must sit in one of them.`
      },
      {
        type: 'derive', id: 'valleys',
        title: 'Where the valleys sit',
        body: S`Take $f = (T - 5)m^2 + m^4/4$, a Landau model in chosen units.`,
        steps: [
          { tex: S`f'(m) = 2(T-5)\,m + m^3`, why: 'Equilibrium makes the free energy stationary.' },
          { ask: 'Which values of m make this vanish?', tex: S`m = 0 \quad\text{or}\quad m^2 = 2(5 - T)`, why: 'Factor out m.' },
          { tex: S`f''(0) = 2(T-5) < 0 \text{ for } T < 5`, why: S`Below $T = 5$ the middle is a maximum.` },
          { tex: S`m = \pm\sqrt{2(5-T)}`, why: S`The order grows continuously from zero at $T_c = 5$.` }
        ]
      },
      {
        type: 'predict', id: 'push',
        title: 'Reverse the field',
        body: S`At $T = 3$ a field $h = 1$ tilts the valleys and holds $m$ near $+2$. The field is about to slide to $-1$.`,
        question: 'How does the lowest point move?',
        figure: { widget: 'stat.phase-diagram', params: { kind: 'field', h: 1, T: 3 }, controls: [], readout: false },
        then: { set: { h: -1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It jumps to the other valley', correct: true, feedback: S`At $h = 0$ the two valleys are equally deep. Past that, the other one is deeper.` },
            { text: 'It slides smoothly through zero', feedback: S`That happens above $T = 5$, with one valley. Here $m = 0$ is the hill between two.` },
            { text: S`It stays near $+2$`, feedback: S`That valley is still there, but it is no longer the deepest. The filled point marks the lowest one.` }
          ]
        },
        reveal: S`Crossing the line $h = 0$ below $T_c$ makes $m$ jump: a first-order transition. A real magnet can linger in the shallower valley for a while, which is called hysteresis.`
      },
      {
        type: 'define', id: 'transition',
        title: 'What makes it sharp',
        term: 'Phase transition',
        symbol: S`$F/N$ as $N \to \infty$`,
        statement: S`A transition is a point where the free energy per particle, in the limit, stops being analytic.`,
        hypotheses: [S`$N$ and $V$ grow together at fixed density.`, S`$T > 0$.`, S`The limit of $F/N$ exists, as it does for spins that act on near neighbors.`]
      },
      {
        type: 'counterexample', id: 'finite',
        title: 'A steep curve is enough?',
        claim: 'A finite system can have a true phase transition.',
        body: S`A lattice of finitely many spins has a partition function that is a finite sum of positive exponentials.`,
        question: S`What follows for its free energy at $T > 0$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'It is analytic, so nothing is perfectly sharp', correct: true, feedback: S`A finite sum of smooth positive terms has a smooth logarithm.` },
            { text: S`It jumps at $T_c$`, feedback: S`Each term changes smoothly with $T$, and the sum stays positive.` },
            { text: 'It is undefined at zero field', feedback: S`The sum is well defined at every field.` }
          ]
        },
        reveal: S`Large finite systems show very sharp crossovers. A true singularity appears only in the limit.`,
        drops: 'The claim drops the thermodynamic limit.'
      },
      {
        type: 'discover', id: 'jump',
        title: 'Find a jump',
        body: S`Another free energy can keep three valleys at once. Change the temperature.`,
        figure: { widget: 'stat.phase-diagram', params: { kind: 'six', T: 7 }, controls: ['T'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'tie' }, prompt: 'Make all three valleys equally deep.' },
        reveal: S`At $T = 5.5$ the lowest point can jump from $m = 0$ to $m \approx \pm1.73$. The order appears all at once: a first-order transition.`
      },
      {
        type: 'check', id: 'settle',
        title: 'A guess that agrees with itself',
        body: S`In mean-field theory each spin feels only the average $m$ of its $z$ neighbors. So $m$ must equal $\tanh(m/t)$, with $t = kT/zJ$.`,
        figure: { widget: 'stat.mean-field', params: { t: 1.3, h: 0, guess: 0.8 }, controls: ['t'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'three' }, prompt: 'Cool until the curve meets the straight line three times.' },
        reveal: S`For small $m$, $\tanh(m/t) \approx m/t$. Once $t < 1$ the curve leaves the origin steeper than the line, so $kT_c = zJ$. The reference view writes $J$ for the whole sum $zJ$.`
      },
      {
        type: 'limits', id: 'mf-limits',
        title: 'How good is mean field?',
        body: S`On a square lattice each spin has $z = 4$ neighbors, so mean field gives $kT_c = 4J$. The exact result is $2.269\,J$.`,
        question: 'By what percentage of the exact value is mean field too high?',
        answer: {
          kind: 'estimate', min: 0, max: 100, step: 1, value: 76, tolerance: 8, unit: '%', verify: () => 100 * (4 - 2.269) / 2.269
        },
        reveal: S`About $76\%$. Mean field ignores fluctuations, which matter most with few neighbors.`,
        tests: [{ name: 'High T', result: S`For $t > 1$, $m = 0$ is the only solution, as it should be.` }]
      },
      {
        type: 'check', id: 'order',
        title: 'Order the limits',
        body: S`To pick the "up" phase below $T_c$, use a tiny field $h > 0$.`,
        question: 'Order the steps.',
        answer: {
          kind: 'order',
          items: [S`Add a small field $h > 0$`, S`Let $N \to \infty$ at fixed $h$`, S`Let $h \to 0$`, S`Read off a nonzero $m$`],
          feedback: {
            1: S`Take $N$ large while the field still breaks the symmetry.`,
            2: S`Removing $h$ first leaves a finite symmetric system, with $\langle m\rangle = 0$.`
          }
        },
        reveal: S`With $h \to 0$ first, up and down cancel. With $N \to \infty$ first, the system stays in one valley.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find the stable states of a Landau free energy.',
          'Tell continuous from jumping transitions.',
          S`Explain why sharpness needs $N \to \infty$, and where mean field fails.`
        ]
      }
    ]
  });

})();
