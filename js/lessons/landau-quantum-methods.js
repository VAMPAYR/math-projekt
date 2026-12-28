/* Card lessons for the module "landau-quantum-methods". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-quantum-methods', topicId, spec);

  register('spectral-measurement', {
    objective: S`Predict outcomes and averages from eigenvectors, and say what a formula for an observable still needs.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'twice',
        title: 'Measure, then measure again',
        body: S`This observable is the matrix with rows $(2, 1)$ and $(1, 2)$. Press the button twice on the same system, and watch the state.`,
        figure: { widget: 'quantum.spectral', params: { angle: 20 }, controls: ['measure'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'again' }, prompt: 'Measure the same system twice in a row.' },
        reveal: S`The first result is $3$ or $1$. The state then lies along that eigenvector, so an immediate repeat gives the same number. This is the ideal projective measurement model.`
      },
      {
        type: 'predict', id: 'many',
        title: 'A thousand fresh copies',
        body: S`Prepare $1000$ systems in the state of the purple arrow and measure each once. The chance of $3$ is $0.75$. Then repeat the whole run.`,
        question: 'What happens to the number of 3s from run to run?',
        figure: { widget: 'quantum.spectral', params: { angle: 15 }, controls: [], readout: false },
        then: { set: { n: 1000 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Near 750, a little different each time', correct: true, feedback: S`The usual distance from $750$ is about $14$.` },
            { text: 'Exactly 750 each time', feedback: S`Each copy gives $3$ or $1$ by chance, so the count scatters around $750$.` },
            { text: 'All 1000 copies agree', feedback: S`Systems prepared alike share the same chances. Their single results still differ.` }
          ]
        },
        reveal: S`The scatter is $\sqrt{1000 \cdot 0.75 \cdot 0.25} \approx 14$. The mean of a run is close to $3(0.75) + 1(0.25) = 2.5$, although no single copy gives $2.5$.`
      },
      {
        type: 'idea', id: 'born',
        title: 'Project onto eigenvectors',
        body: S`Write the normalized state as $|\psi\rangle = \sum_j c_j|a_j\rangle$, using orthonormal eigenvectors. Outcome $a_j$ has probability $|c_j|^2$. In the figure, each colored length on a dashed axis is one $c_j$.`,
        figure: { widget: 'quantum.spectral', params: { angle: 15 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'mean',
        title: 'Find an average',
        body: S`For the same matrix, $|\psi\rangle$ has amplitude $\tfrac12$ along the eigenvalue-$3$ vector and $\tfrac{\sqrt3}{2}$ along the eigenvalue-$1$ vector.`,
        question: S`What is the mean result?`,
        answer: {
          kind: 'number', accept: [1.5], tolerance: 0.001, verify: () => 3 * 0.25 + 1 * 0.75,
          feedback: {
            2.37: S`That weights by amplitudes. Square them first.`,
            2: S`The two outcomes are not equally likely: $\tfrac14$ and $\tfrac34$.`,
            2.5: S`That swaps the two chances. The outcome $3$ has amplitude $\tfrac12$, so its chance is $\tfrac14$.`,
            0.75: S`That is one term. Add the other outcome's share.`
          }
        },
        reveal: S`$3\cdot\tfrac14 + 1\cdot\tfrac34 = 1.5$. It lies between $1$ and $3$, as every mean must. No single measurement returns it.`
      },
      {
        type: 'derive', id: 'sandwich',
        title: 'One formula for the mean',
        body: S`Show that the weighted average is $\langle\psi|A|\psi\rangle$.`,
        steps: [
          { tex: S`A|\psi\rangle = \sum_j c_j a_j |a_j\rangle`, why: S`$A$ is linear, and $A|a_j\rangle = a_j|a_j\rangle$.` },
          { ask: S`What does orthonormality do to $\langle\psi|a_j\rangle$?`, tex: S`\langle\psi|a_j\rangle = c_j^*`, why: S`Only the matching term of $\langle\psi|$ survives.` },
          { tex: S`\langle\psi|A|\psi\rangle = \sum_j a_j |c_j|^2`, why: S`Combine the two lines.` }
        ]
      },
      {
        type: 'check', id: 'degenerate',
        title: 'A repeated eigenvalue',
        body: S`$A = \mathrm{diag}(5, 5, 2)$ and $|\psi\rangle = (0.6,\ 0.48,\ 0.64)^T$.`,
        question: S`What is the probability of the result $5$?`,
        answer: {
          kind: 'number', accept: [0.5904], tolerance: 0.001, verify: () => 0.36 + 0.48 * 0.48,
          feedback: {
            0.36: S`That keeps one eigenvector. Two vectors share the eigenvalue $5$.`,
            1.1664: S`That is $(0.6 + 0.48)^2$. Square each amplitude, then add.`,
            0.4096: S`That is the chance of the result $2$.`
          }
        },
        reveal: S`$0.6^2 + 0.48^2 = 0.5904$. For a repeated eigenvalue, add the squares across its whole eigenspace.`
      },
      {
        type: 'define', id: 'rule',
        title: 'The measurement rule',
        term: 'Born rule, finite dimensions',
        symbol: S`$P(a) = \sum_{a_j = a} |\langle a_j|\psi\rangle|^2$`,
        statement: S`A measurement of $A$ returns an eigenvalue $a$, with probability given by the squared length of the projection of $\psi$ onto its eigenspace.`,
        hypotheses: [S`$A$ is a finite Hermitian matrix.`, S`The eigenvectors are orthonormal.`, S`$\psi$ is normalized.`, S`The measurement is ideal and projective.`]
      },
      {
        type: 'discover', id: 'certain',
        title: 'Remove the chance',
        body: S`Turn the state arrow by dragging it.`,
        figure: { widget: 'quantum.spectral', params: { angle: 20 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'certain' }, prompt: S`Make the result $3$ certain.` },
        reveal: S`Only an eigenvector gives a certain outcome. Then the spread is zero.`
      },
      {
        type: 'check', id: 'recipe',
        title: 'Predict a measurement',
        question: 'Put the calculation in order.',
        answer: {
          kind: 'order',
          items: [
            'Find the eigenvalues and orthonormal eigenvectors.',
            'Project the normalized state onto each eigenspace.',
            'Square the lengths to get probabilities.',
            'Weight each eigenvalue by its probability and add.'
          ],
          feedback: {
            0: 'You need the eigenvectors before you can project onto them.',
            1: 'Amplitudes come before probabilities.',
            2: 'The mean uses the squared lengths as weights.'
          }
        },
        reveal: S`A check: the probabilities must add to $1$. If they do not, the state was not normalized or an eigenvector is missing.`
      },
      {
        type: 'counterexample', id: 'domain',
        title: 'A formula is not enough',
        claim: S`The formula $p = -i\,\dfrac{d}{dx}$ alone makes a Hermitian observable on $[0,1]$.`,
        body: S`Take $\hbar = 1$, $\varphi(x) = 1$, and $\psi(x) = x$. Then $\langle\varphi|p\psi\rangle = -i$.`,
        question: S`What is $\langle p\varphi|\psi\rangle$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0$`, correct: true, feedback: S`$p\varphi = 0$, so the two sides differ.` },
            { text: S`$-i$`, feedback: S`That would need $p\varphi \ne 0$, but the derivative of $1$ is zero.` },
            { text: S`$i$`, feedback: S`The derivative of $\varphi = 1$ is zero, so the product vanishes.` }
          ]
        },
        reveal: S`Integration by parts leaves a boundary term $-i\,[\varphi^*\psi]_0^1 = -i$. The domain, including boundary conditions, must remove it. Self-adjointness needs more still than this symmetry.`,
        drops: S`The claim drops the domain of the operator.`
      },
      {
        type: 'limits', id: 'phase',
        title: 'What a global phase changes',
        body: S`Multiply the whole state by $e^{i\theta}$.`,
        question: 'Which quantities stay the same?',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Each outcome probability', correct: true, feedback: S`$|e^{i\theta}c_j|^2 = |c_j|^2$.` },
            { text: 'The mean value', correct: true, feedback: S`It is built from the probabilities.` },
            { text: S`The amplitude $c_1$`, feedback: S`It picks up the factor $e^{i\theta}$.` }
          ]
        },
        reveal: S`States that differ by a global phase make the same predictions.`,
        tests: [
          { name: 'Sum', result: S`$\sum_j |c_j|^2 = 1$.` },
          { name: 'Range', result: S`The mean lies between the smallest and largest eigenvalue.` }
        ]
      },
      {
        type: 'check', id: 'springs',
        title: 'Same algebra, other meaning',
        body: S`Two equal masses on springs move as $0.6$ of mode 1 plus $0.8$ of mode 2, in normalized mode vectors.`,
        question: 'What does a snapshot of the motion show?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Both modes at once, added', correct: true, feedback: S`Here the coefficients are amplitudes of motion.` },
            { text: 'One mode, chosen at random', feedback: S`That is the quantum rule. Classical masses do not pick one mode.` },
            { text: 'One mode with chance 0.6', feedback: S`Classical amplitudes are no probabilities at all.` }
          ]
        },
        reveal: S`Eigenvectors split both problems. The interpretation of the coefficients belongs to the physics, not to the linear algebra.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read outcomes from eigenvalues and chances from projections.',
          S`Find means as $\sum a_j |c_j|^2$, even when eigenvalues repeat.`,
          'Ask for the domain before calling a differential formula an observable.'
        ]
      }
    ]
  });

  register('central-potential-hydrogen', {
    objective: S`Separate a central problem into angular and radial parts and use the hydrogenic energy scale.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'shells',
        title: 'Find a hollow shell',
        body: S`Each dot is one place a measurement of position might find the electron. It is never found on a nodal sphere (yellow) or a nodal cone (teal, flat at the start). Change $n$ and $l$.`,
        figure: { widget: 'lab.orbitals', params: { n: 2, l: 1, m: 0, cut: true, nodes: true }, controls: ['n', 'l'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'sphere' }, prompt: 'Find a state with one nodal sphere and no nodal cone.' },
        reveal: S`At $l = 0$ the cloud looks the same from every direction. One sphere of zero density splits the $n = 2$ cloud into two regions.`
      },
      {
        type: 'predict', id: 'more',
        title: 'Raise the level',
        body: S`This state has $n = 2$, $l = 0$, with one nodal sphere. Now $n$ becomes $3$ while $l$ stays $0$.`,
        question: 'How many nodal spheres will there be?',
        figure: { widget: 'lab.orbitals', params: { n: 2, l: 0, m: 0, cut: true, nodes: true }, controls: [], readout: false },
        then: { set: { n: 3 } },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Two', correct: true, feedback: S`The count is $n - l - 1 = 2$.` },
            { text: 'Still one', feedback: S`Each step in $n$ at fixed $l$ adds one radial node.` },
            { text: 'Three', feedback: S`The lowest state $n = 1$ has none, so $n = 3$ has two.` }
          ]
        },
        reveal: S`A radial wave with more nodes wiggles more and lies higher in energy.`
      },
      {
        type: 'idea', id: 'turning',
        title: 'The turning term returns',
        body: S`Separate $\psi = R(r)\,Y_{lm}(\theta,\phi)$ and set $u = rR$. The radial wave obeys a one-dimensional equation in the effective potential $V(r) + \dfrac{\hbar^2 l(l+1)}{2\mu r^2}$. The second term is the cost of turning. The classical orbit in the figure has one of the same form.`,
        figure: { widget: 'mech.effective-potential', params: { kind: 'planet', extra: 0.3 }, controls: [], readout: false }
      },
      {
        type: 'derive', id: 'radial',
        title: 'Reduce to one variable',
        body: S`Start from $-\dfrac{\hbar^2}{2\mu}\nabla^2\psi + V(r)\psi = E\psi$ for a spinless particle.`,
        steps: [
          { tex: S`\psi = R(r)\,Y_{lm}(\theta,\phi)`, why: S`A central potential is rotationally symmetric, so the angles separate.` },
          { text: S`The angular part of $\nabla^2$ gives $-l(l+1)/r^2$ on $Y_{lm}$.`, why: S`$Y_{lm}$ is an eigenfunction of the angular operator.` },
          { ask: S`Which substitution removes the first derivative?`, tex: S`u = rR`, why: S`Then $\frac1r\,u'' = R'' + \frac{2}{r}R'$.` },
          { tex: S`-\frac{\hbar^2}{2\mu}u'' + \left[V + \frac{\hbar^2 l(l+1)}{2\mu r^2}\right]u = Eu`, why: S`Multiply by $r$. Require $u(0) = 0$ and a normalizable $u$.` }
        ]
      },
      {
        type: 'check', id: 'helium',
        title: 'Change the nucleus',
        body: S`For a one-electron ion, $E_n = -13.6\,Z^2/n^2$ eV. A helium ion has $Z = 2$.`,
        question: S`What is $E_2$, in eV?`,
        answer: {
          kind: 'number', accept: [-13.6], tolerance: 0.05, unit: 'eV', verify: () => -13.6 * 4 / 4,
          feedback: {
            '-3.4': S`That is hydrogen. Multiply by $Z^2 = 4$.`,
            '-6.8': S`The energy scales with $Z^2$, not $Z$.`,
            '-54.4': S`That is $n = 1$. Divide by $n^2 = 4$.`
          }
        },
        reveal: S`$-13.6 \times 4/4 = -13.6$ eV. The value of $13.6$ eV ignores small reduced-mass differences between nuclei.`
      },
      {
        type: 'discover', id: 'loose',
        title: 'A loosely bound electron',
        body: S`The energy is measured from a free electron at rest, so a bound state is negative.`,
        figure: { widget: 'lab.orbitals', params: { n: 2, l: 1, m: 0 }, controls: ['n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'weak' }, prompt: 'Find a state that needs less than 1 eV to free the electron.' },
        reveal: S`At $n = 4$ the binding is $13.6/16 = 0.85$ eV. The cloud is also much wider: the mean distance grows roughly like $n^2$.`
      },
      {
        type: 'define', id: 'states',
        title: 'Hydrogenic states',
        term: 'Hydrogenic bound state',
        symbol: S`$\psi_{nlm} = R_{nl}(r)\,Y_{lm}$`,
        statement: S`The energy is $E_n \approx -13.6\,Z^2/n^2$ eV, with $n = 1, 2, \ldots$, $l = 0,\ldots,n-1$ and $m = -l,\ldots,l$.`,
        hypotheses: [S`One electron around a point nucleus of charge $+Ze$.`, S`Nonrelativistic motion, with no spin effects.`, S`No external fields.`]
      },
      {
        type: 'check', id: 'counts',
        title: 'Read the labels',
        question: S`Fill in the facts for $n = 4$, $l = 1$ in hydrogen.`,
        answer: {
          kind: 'slots',
          template: S`It has {0} nodal spheres, {1} values of $m$, and energy {2} eV.`,
          tiles: [S`$2$`, S`$3$`, S`$-0.85$`, S`$4$`, S`$-3.4$`],
          solution: [S`$2$`, S`$3$`, S`$-0.85$`],
          feedback: {
            '0:$3$': S`The count is $n - l - 1$. Subtract both $l = 1$ and $1$ from $4$.`,
            '1:$4$': S`The values run from $-l$ to $l$, giving $2l+1$.`,
            '2:$-3.4$': S`That is the energy of $n = 2$.`
          }
        },
        reveal: S`$4 - 1 - 1 = 2$ spheres, $3$ values of $m$, and $-13.6/16 = -0.85$ eV. The energy does not depend on $l$ in this approximation.`
      },
      {
        type: 'check', id: 'red',
        title: 'A visible line',
        body: S`A hydrogen atom drops from $n = 3$ to $n = 2$ and emits one photon. Neglect recoil.`,
        question: 'Estimate the photon energy in eV.',
        answer: { kind: 'estimate', min: 0, max: 8, step: 0.05, value: 1.9, tolerance: 0.15, unit: 'eV', verify: () => 13.6 * (1 / 4 - 1 / 9) },
        hint: S`$13.6/4 = 3.4$ and $13.6/9 \approx 1.5$.`,
        reveal: S`$3.4 - 1.51 = 1.89$ eV. That is red light, the line that colors many nebulae.`
      },
      {
        type: 'counterexample', id: 'radius',
        title: 'Where is the radius likely?',
        claim: S`The radial probability density is $|R(r)|^2$.`,
        body: S`For hydrogen's ground state $R \propto e^{-r/a}$. But a thin shell of radius $r$ has volume $4\pi r^2 dr$.`,
        question: S`At what $r/a$ is $r^2|R|^2$ largest?`,
        answer: {
          kind: 'number', accept: [1], tolerance: 0, verify: () => 2 / 2, // r^p e^(-qr) peaks at p/q, here p = q = 2
          feedback: {
            0: S`That is where $|R|^2$ is largest. Include the shell volume $r^2$.`,
            2: S`That is the peak of $r^2R$. Square $R$ as well: maximize $r^2e^{-2r/a}$.`,
            1.5: S`That is the mean of $r/a$. The question asks for the peak.`
          }
        },
        reveal: S`$|R|^2$ peaks at $r = 0$, yet the radial density $|u|^2$ peaks at $r = a$. Shell volume changes the answer.`,
        drops: S`The claim drops the volume factor $r^2$ in spherical coordinates.`
      },
      {
        type: 'limits', id: 'bound',
        title: 'Why the energy is negative',
        question: S`Far from the nucleus, $V$ and the turning term vanish. A normalizable state must decay there. What is its energy?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`Negative`, correct: true, feedback: S`With $E < 0$ the far solution is $e^{-\kappa r}$.` },
            { text: S`Positive`, feedback: S`With $E > 0$ the wave oscillates at large $r$ and is not normalizable.` },
            { text: S`Zero exactly`, feedback: S`The discrete Coulomb levels lie below zero, approaching it only as $n$ grows.` }
          ]
        },
        reveal: S`The decay rate is $\kappa = \sqrt{-2\mu E}/\hbar$.`,
        tests: [
          { name: 'Units', result: S`$\hbar^2/(\mu r^2)$ is an energy.` },
          { name: 'Fine detail', result: S`Spin, relativity, and nuclear size give small extra shifts.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Separate angles and radius, then solve for $u = rR$.`,
          S`Use $-13.6\,Z^2/n^2$ eV and count nodes and states.`,
          S`Read radial probability from $|u|^2 dr$, including the shell volume.`
        ]
      }
    ]
  });

  register('variational-bounds', {
    objective: S`Bound a ground energy from above with a trial state, and say what the bound does not tell you.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'least',
        title: 'Lower the energy',
        body: S`A trial wave is a bell curve with width set by $a$. Units have $\hbar = m = 1$. Change $a$ and watch its energy.`,
        figure: { widget: 'quantum.variational', params: { kind: 'oscillator', a: 0.5, d: 0 }, controls: ['a'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'least' }, prompt: 'Find the lowest trial energy.' },
        reveal: S`The minimum is $0.5$ at $a = 1$. It touches the true ground energy and never goes below. A narrow bell costs kinetic energy, and a wide one costs potential energy.`
      },
      {
        type: 'predict', id: 'shift',
        title: 'Move the bell aside',
        body: S`Now the trial state has the best width, $a = 1$. Slide its center from $0$ to $1$ in the well $x^2/2$.`,
        question: 'What happens to the trial energy?',
        figure: { widget: 'quantum.variational', params: { kind: 'oscillator', a: 1, d: 0 }, controls: [], readout: false },
        then: { set: { d: 1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Rises to 1', correct: true, feedback: S`The potential adds $d^2/2 = 0.5$.` },
            { text: 'Falls below 0.5', feedback: S`No trial state can go below the ground energy $0.5$.` },
            { text: 'Stays at 0.5', feedback: S`The bell now sits where the potential is higher.` }
          ]
        },
        reveal: S`$E(d) = \tfrac12 + d^2/2$. A poor trial still bounds the ground energy, only loosely.`
      },
      {
        type: 'idea', id: 'bound',
        title: 'Every trial is an upper bound',
        body: S`For a normalized trial state $\psi$, the average energy $\langle\psi|H|\psi\rangle$ is at least the ground energy $E_0$. So choose a family with a parameter and minimize. The best value of the family is your best bound.`,
        figure: { widget: 'quantum.variational', params: { kind: 'vee', a: 1 }, controls: ['a'], readout: true }
      },
      {
        type: 'derive', id: 'proof',
        title: 'Why it cannot go lower',
        body: S`Assume $H$ has a complete set of eigenstates $\phi_n$ with $E_n \ge E_0$.`,
        steps: [
          { tex: S`\psi = \sum_n c_n\phi_n,\quad \sum_n |c_n|^2 = 1`, why: S`Expand the normalized trial state.` },
          { ask: S`What is the energy in terms of $c_n$?`, tex: S`\langle H\rangle = \sum_n |c_n|^2 E_n`, why: S`Eigenstates are orthonormal.` },
          { tex: S`\langle H\rangle \ge E_0\sum_n |c_n|^2 = E_0`, why: S`Each $E_n$ is at least $E_0$. Equality needs all weight on the ground level.` }
        ]
      },
      {
        type: 'check', id: 'narrow',
        title: 'Squeeze the bell',
        body: S`For $H = (p^2 + x^2)/2$, this family gives $E(a) = (a + 1/a)/4$.`,
        question: S`What is $E(4)$?`,
        answer: {
          kind: 'number', accept: [1.0625], tolerance: 0.001, verify: () => (4 + 1 / 4) / 4,
          feedback: {
            1: S`That is the kinetic part $a/4$ alone. Add $1/(4a)$.`,
            4.25: S`Divide the sum by $4$.`
          }
        },
        reveal: S`$(4 + 0.25)/4 = 1.0625$, more than twice $E_0 = 0.5$.`
      },
      {
        type: 'define', id: 'statement',
        title: 'The variational principle',
        term: 'Rayleigh-Ritz bound',
        symbol: S`$E_0 \le \langle\psi|H|\psi\rangle$`,
        statement: S`For every normalized state of finite energy, the average energy is at least the ground energy $E_0$, the bottom of the spectrum of $H$.`,
        hypotheses: [S`$H$ is self-adjoint and bounded below.`, S`$\psi$ is normalized.`, S`$\psi$ meets the boundary conditions, and its average energy is finite.`]
      },
      {
        type: 'check', id: 'optimum',
        title: 'Find the optimum by hand',
        body: S`Now the potential is $x^4$. The same bells have kinetic energy $a/4$ and potential energy $3/(4a^2)$, so $E(a) = a/4 + 3/(4a^2)$.`,
        question: S`At what $a > 0$ is $E$ smallest? Give two decimals.`,
        answer: {
          kind: 'number', accept: [1.82], tolerance: 0.006, verify: () => Math.cbrt(6),
          feedback: {
            1.44: S`The derivative of $1/a^2$ is $-2/a^3$. Keep the $2$, and $a^3 = 6$ follows.`,
            6: S`That is $a^3$. Take the cube root.`
          }
        },
        reveal: S`$\tfrac14 = \tfrac{3}{2a^3}$ gives $a^3 = 6$, so $a \approx 1.82$ and $E \approx 0.681$.`
      },
      {
        type: 'discover', id: 'quartic',
        title: 'Test your optimum',
        body: S`Switch the potential to $x^4$ and set the width you computed. Is the best bell the true ground state?`,
        figure: { widget: 'quantum.variational', params: { kind: 'oscillator', a: 1 }, controls: ['kind', 'a'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'quartic' }, prompt: S`Find the best Gaussian for $x^4$.` },
        reveal: S`The best bound is about $0.681$, while the true energy is about $0.668$. No Gaussian is the exact ground state here, so a gap of $2\%$ remains.`
      },
      {
        type: 'counterexample', id: 'norm',
        title: 'Forget to normalize',
        claim: S`$\langle\psi|H|\psi\rangle$ is never below $E_0$, for any $\psi$.`,
        body: S`Multiply the exact oscillator ground state, with $E_0 = 0.5$, by $\tfrac12$.`,
        question: S`What is $\langle\psi|H|\psi\rangle$ now?`,
        answer: {
          kind: 'number', accept: [0.125], tolerance: 0.001, verify: () => 0.25 * 0.5,
          feedback: {
            0.25: S`The factor appears twice, once in each copy of $\psi$.`,
            0.5: S`That divides by $\langle\psi|\psi\rangle$, which the claim left out.`
          }
        },
        reveal: S`The value $0.125$ lies below $E_0$. Dividing by $\langle\psi|\psi\rangle = 0.25$ restores $0.5$.`,
        drops: S`Normalization. The claim needs the ratio, the Rayleigh quotient.`
      },
      {
        type: 'check', id: 'box',
        title: 'A trial in a box',
        body: S`A particle moves in $[0,1]$ between hard walls, with $\hbar = m = 1$. Try $\psi = x(1-x)$. Then $\tfrac12\int\psi'^2 = 1/6$ and $\int\psi^2 = 1/30$.`,
        question: 'What upper bound does this trial give?',
        answer: {
          kind: 'number', accept: [5], tolerance: 0, verify: () => (1 / 6) / (1 / 30),
          feedback: {
            0.2: S`Divide the energy integral by the norm, not the reverse.`,
            '1/6': S`That is the energy integral alone. Divide it by $\int\psi^2 = 1/30$.`,
            0.167: S`That is the energy integral alone. Divide it by $\int\psi^2 = 1/30$.`,
            10: S`The factor $\tfrac12$ is already in $1/6$.`
          }
        },
        reveal: S`The bound is $5$, against the exact $\pi^2/2 \approx 4.93$. The trial vanishes at both walls, as it must.`
      },
      {
        type: 'limits', id: 'excited',
        title: 'Bound the next level',
        body: S`In $x^2/2$ the levels are $0.5, 1.5, 2.5, \ldots$ You use a normalized trial state that is odd in $x$, so it is orthogonal to the even ground state.`,
        question: S`What is the most you can say about its average energy?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`It is at least $1.5$`, correct: true, feedback: S`The state has no weight on the ground level.` },
            { text: S`It is at least $0.5$`, feedback: S`That is true of every state. Orthogonality removes the lowest level and gives more.` },
            { text: 'Nothing, the rule needs the ground state', feedback: S`The same expansion works, with the ground coefficient zero.` }
          ]
        },
        reveal: S`All weight lies on levels from $E_1$ up, so $\langle H\rangle \ge E_1$. An odd trial state bounds the first excited level from above.`,
        tests: [
          { name: 'Direction', result: S`A lower value is a tighter upper bound.` },
          { name: 'Error', result: S`The bound alone does not say how far above $E_0$ you are.` }
        ]
      },
      {
        type: 'check', id: 'recipe',
        title: 'Run the method',
        question: 'Put the method in order.',
        answer: {
          kind: 'order',
          items: [
            'Choose a family that meets the boundary conditions.',
            'Normalize each member of the family.',
            S`Compute $\langle H\rangle$ as a function of the parameter.`,
            'Minimize over the parameter.',
            'Report the minimum as an upper bound.'
          ],
          feedback: {
            0: 'Start with states that are allowed at all.',
            1: 'The inequality assumes a normalized state.',
            2: 'You need the function before you can minimize it.',
            3: 'Minimize before reporting.'
          }
        },
        reveal: S`A larger family that contains the old one can only tighten the bound.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Bound a ground energy from above by minimizing over a family.',
          'Check normalization and boundary conditions before trusting a number.',
          'Read the bound as a ceiling, with an unknown error.'
        ]
      }
    ]
  });

  register('wkb-turning-points', {
    objective: S`Estimate levels from the phase between turning points and tunneling from the decay under a barrier.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'agree',
        title: 'Make two waves agree',
        body: S`One wave starts at the left turning point, one at the right. Units have $\hbar = m = 1$. Move the energy.`,
        figure: { widget: 'quantum.wkb', params: { kind: 'oscillator', E: 2 }, controls: ['E'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'lowest' }, prompt: 'Tune until the waves agree and form one hump.' },
        reveal: S`Only special energies let the two waves join into one. Those are the allowed levels. Here the lowest is $E = 0.5$.`
      },
      {
        type: 'idea', id: 'phase',
        title: 'Phase adds up along the way',
        body: S`Where $E > V$, the local momentum is $p = \sqrt{2m(E-V)}$, and the wave's phase grows as $\int p\,dx/\hbar$. Turning points have $p = 0$. A level needs a total phase of $(n + \tfrac12)\pi$.`,
        figure: { widget: 'quantum.wkb', params: { kind: 'oscillator', E: 2.5 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'level-number',
        title: 'Name the level',
        body: S`In the oscillator, $\int p\,dx = \pi E/\omega$. Use $\omega = 1$ and $E = 4.5$.`,
        question: S`Which quantum number $n$ does this energy have?`,
        answer: {
          kind: 'number', accept: [4], tolerance: 0, verify: () => 4.5 - 0.5,
          feedback: {
            4.5: S`Subtract the half: $\pi E = (n + \tfrac12)\pi$.`,
            5: S`Count from $n = 0$: $n = E - \tfrac12$.`
          }
        },
        reveal: S`$\pi E = \pi(n+\tfrac12)$ gives $n = 4$. For the oscillator this leading rule happens to be exact.`
      },
      {
        type: 'derive', id: 'half',
        title: 'Where the half comes from',
        body: S`Match the waves from two smooth, simple turning points $x_1 < x_2$.`,
        steps: [
          { tex: S`\psi_L \propto p^{-1/2}\cos\!\left(\frac1\hbar\int_{x_1}^{x}p\,dx - \frac\pi4\right)`, why: S`Matching at a smooth turning point shifts the phase by $\pi/4$.` },
          { tex: S`\psi_R \propto p^{-1/2}\cos\!\left(\frac1\hbar\int_{x}^{x_2}p\,dx - \frac\pi4\right)`, why: S`The same argument from the right.` },
          { ask: 'What makes the two the same wave up to sign?', tex: S`\frac1\hbar\int_{x_1}^{x_2}p\,dx - \frac\pi2 = n\pi`, why: S`The two phases must add to a multiple of $\pi$.` },
          { tex: S`\int_{x_1}^{x_2}p\,dx = \pi\hbar\left(n + \tfrac12\right)`, why: S`Rearrange. The count starts at $n = 0$.` }
        ]
      },
      {
        type: 'discover', id: 'quartic',
        title: 'Try a steeper well',
        body: S`The same rule now runs in the potential $x^4$.`,
        figure: { widget: 'quantum.wkb', params: { kind: 'quartic', E: 2 }, controls: ['E', 'nearest'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'quartic' }, prompt: S`Reach the level with $n = 2$.` },
        reveal: S`Compare the two levels in the readout. They differ slightly, because the rule is an approximation that improves as the level rises.`
      },
      {
        type: 'define', id: 'rule',
        title: 'The WKB rule',
        term: 'Semiclassical quantization',
        symbol: S`$\oint p\,dx \approx 2\pi\hbar\left(n + \tfrac12\right)$`,
        statement: S`For a one-dimensional well, allowed energies satisfy this rule, with $n = 0, 1, 2, \ldots$ and the integral taken there and back.`,
        hypotheses: [S`There are two smooth, simple turning points.`, S`The local wavelength changes slowly between them.`, S`The answer is approximate, best for large $n$.`]
      },
      {
        type: 'counterexample', id: 'wall',
        title: 'Hard walls',
        claim: S`The $n + \tfrac12$ rule works for any confining potential.`,
        body: S`In a box the energy is $k^2/2$. The exact phase is $kL = (n+1)\pi$, and the half rule puts $(n+\tfrac12)\pi$ in its place. The figure calls $n = 0$ level $1$.`,
        question: S`At $n = 0$, what is the rule's energy divided by the exact one?`,
        figure: { widget: 'quantum.well', params: { kind: 'infinite', L: 2, n: 1 }, controls: [], readout: false },
        answer: {
          kind: 'number', accept: [0.25], tolerance: 0.001, verify: () => (0.5 / 1) ** 2,
          feedback: {
            0.5: S`Square the ratio: the energy goes as the square of the phase.`,
            4: S`That is exact over rule. Invert it.`
          }
        },
        reveal: S`The rule gives a quarter of the true ground energy. At a hard wall the wave must vanish, so the phase is $(n+1)\pi$.`,
        drops: S`Smooth turning points. A hard wall changes the boundary phase.`
      },
      {
        type: 'predict', id: 'width',
        title: 'Double a barrier',
        body: S`A particle with $E = 2$ meets a barrier of height $4$ and width $1$. It is below the top.`,
        question: S`Make the width $2$. Roughly how does the transmission, the chance to get through, change?`,
        figure: { widget: 'quantum.tunneling', params: { E: 2, V: 4, L: 1 }, controls: [], readout: false },
        then: { set: { L: 2 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'About 50 times smaller', correct: true, feedback: S`It goes from about $0.07$ to about $0.0013$.` },
            { text: 'About half', feedback: S`The width sits in an exponent, $e^{-2\kappa L}$.` },
            { text: 'About 4 times smaller', feedback: S`With $\kappa = 2$, one extra unit of width costs a factor near $e^{-4}$.` }
          ]
        },
        reveal: S`Each extra unit of width multiplies the factor by about $e^{-2\kappa} = e^{-4}$. The exact value also includes a prefactor.`
      },
      {
        type: 'check', id: 'factor',
        title: 'Compute a suppression',
        body: S`In units $\hbar = m = 1$, take $V - E = 4.5$ and width $L = 1$, with $\kappa = \sqrt{2(V-E)}$.`,
        question: S`What is the leading factor $e^{-2\kappa L}$? Give two significant figures.`,
        answer: {
          kind: 'number', accept: [0.0025], tolerance: 0.0001, verify: () => Math.exp(-2 * Math.sqrt(9)),
          feedback: {
            0.05: S`The exponent is $-2\kappa L$, with the factor $2$.`,
            0.0144: S`The root holds $2(V-E) = 9$, so $\kappa = 3$. Keep the $2$.`
          }
        },
        reveal: S`$\kappa = 3$ and $e^{-6} \approx 0.0025$.`
      },
      {
        type: 'discover', id: 'block',
        title: 'Stop almost everything',
        body: S`Drag the corner of the barrier to change its width and height, and keep the energy below the top.`,
        figure: { widget: 'quantum.tunneling', params: { E: 2, V: 4, L: 0.8 }, controls: ['E'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'thick' }, prompt: 'Let through less than one particle in a thousand.' },
        reveal: S`A wide or tall barrier suppresses transmission strongly. Decay under the barrier adds up as $\int\kappa\,dx$.`
      },
      {
        type: 'check', id: 'which',
        title: 'Read a region',
        question: 'Complete the two cases.',
        answer: {
          kind: 'slots',
          template: S`Where $E > V$ the wave {0}. Where $E < V$ it {1}, at rate {2}.`,
          tiles: ['oscillates', 'decays', S`$\sqrt{2m(V-E)}/\hbar$`, S`$\sqrt{2m(E-V)}/\hbar$`],
          solution: ['oscillates', 'decays', S`$\sqrt{2m(V-E)}/\hbar$`],
          feedback: {
            '0:decays': S`With positive kinetic energy the wave swings.`,
            '1:oscillates': S`Below the barrier the kinetic energy would be negative.`,
            '2:$\\sqrt{2m(E-V)}/\\hbar$': S`That is the wave number where $E > V$.`
          }
        },
        reveal: S`The same square root changes from a wave number to a decay rate at a turning point.`
      },
      {
        type: 'limits', id: 'trust',
        title: 'Where to trust WKB',
        question: 'Where is the approximation reliable?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Far from turning points, smooth slow potential', correct: true, feedback: S`There the wavelength changes little across one wavelength.` },
            { text: 'Right at a turning point', feedback: S`The momentum vanishes and $p^{-1/2}$ blows up.` },
            { text: 'At a sharp step', feedback: S`The potential changes within a wavelength.` }
          ]
        },
        reveal: S`Near a turning point, solve the equation exactly and match.`,
        tests: [
          { name: 'Thin barrier', result: S`The exponent alone can badly miss. Match the waves.` },
          { name: 'Units', result: S`$\kappa L$ is a pure number.` }
        ]
      },
      {
        type: 'check', id: 'microscope',
        title: 'A scanning microscope',
        body: S`An electron tunnels across a vacuum gap with $\kappa = 1\times10^{10}\ \mathrm{m^{-1}}$. The current follows $e^{-2\kappa L}$.`,
        question: S`The gap grows by $0.1$ nm. What fraction of the current remains?`,
        answer: {
          kind: 'number', accept: [0.135], tolerance: 0.002, verify: () => Math.exp(-2 * 1e10 * 1e-10),
          feedback: {
            0.368: S`The exponent is $-2\kappa\,\Delta L = -2$.`,
            7.39: S`A wider gap lowers the current, so the exponent is negative.`
          }
        },
        reveal: S`$e^{-2} \approx 0.135$. This steep sensitivity lets the microscope resolve atomic heights.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Estimate levels by setting the phase between turning points to $(n+\tfrac12)\pi$.`,
          'Spot the cases where hard walls or sharp steps break the rule.',
          S`Estimate tunneling suppression from $e^{-2\int\kappa\,dx}$.`
        ]
      }
    ]
  });

})();
