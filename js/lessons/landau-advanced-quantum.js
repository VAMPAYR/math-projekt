/* Card lessons for the module "landau-advanced-quantum". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-advanced-quantum', topicId, spec);

  register('nondegenerate-perturbation', {
    objective: S`Estimate how a weak coupling moves an isolated energy level, and say when the estimate fails.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'push',
        title: 'Couple two levels',
        body: S`Two states have their own energies, $d$ and $-d$, here with $d = 1.5$ in one energy unit. A coupling $g$ lets them mix. Raise it and watch both levels.`,
        figure: { widget: 'quantum.two-level', params: { d: 1.5, g: 0 }, controls: ['g'], readout: true },
        answer: { kind: 'manipulate', goal: { all: [{ state: 'gap', near: 5, tolerance: 0.05 }, { state: 'd', near: 1.5, tolerance: 0.01 }] }, solution: { d: 1.5, g: 2 }, prompt: S`Keep $d = 1.5$ and set the coupling so the gap here, between the two small dots, is $5$.` },
        reveal: S`The upper level rises and the lower one falls. The exact levels are $\pm\sqrt{d^2 + g^2}$. At $d = 1.5$ and $g = 2$ they sit at $\pm 2.5$.`
      },
      {
        type: 'predict', id: 'double',
        title: 'Double a weak coupling',
        body: S`Now the levels are farther apart, $d = 2$, and the coupling is weak, $g = 0.4$. Each level has moved only a little.`,
        question: S`You double $g$. How much farther has each level moved from its start?`,
        figure: { widget: 'quantum.two-level', params: { d: 2, g: 0.4 }, controls: [], readout: false },
        then: { set: { g: 0.8 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'About four times as far', correct: true, feedback: S`The shift goes from about $0.04$ to about $0.15$.` },
            { text: 'About twice as far', feedback: S`That is a shift proportional to $g$. Compute $\sqrt{4.16} - 2$ and $\sqrt{4.64} - 2$.` },
            { text: 'No farther than before', feedback: S`The coupling has no diagonal entries, yet the levels still move. $\sqrt{d^2 + g^2}$ grows with $g$.` }
          ]
        },
        reveal: S`For $g$ much smaller than $d$, the shift is close to $g^2/(2d)$. A shift that starts with the square of the coupling is a second-order effect.`
      },
      {
        type: 'idea', id: 'series',
        title: 'Expand in the coupling',
        body: S`Write $H = H_0 + \lambda V$. $H_0$ is solved, $V$ is the disturbance, and $\lambda$ counts its powers. For an isolated level $n$:<br>$E_n \approx E_n^{(0)} + \lambda V_{nn} + \lambda^2 \sum_{m \ne n} \dfrac{|V_{mn}|^2}{E_n^{(0)} - E_m^{(0)}}$, with $V_{mn} = \langle m|V|n\rangle$. The dashed red curves show this estimate.`,
        figure: { widget: 'quantum.two-level', params: { d: 2, g: 1, guess: true }, controls: ['g'], readout: true }
      },
      {
        type: 'check', id: 'two-orders',
        title: 'Use both orders',
        body: S`$H_0$ has levels $1$ meV and $6$ meV. Take $\lambda = 1$ and $V = \begin{pmatrix}0.5 & 1\\ 1 & -0.3\end{pmatrix}$ meV.`,
        question: S`What is the lower energy through second order, in meV?`,
        answer: {
          kind: 'number', accept: [1.3], tolerance: 0.005, unit: 'meV', verify: () => 1 + 0.5 + (1 * 1) / (1 - 6),
          feedback: {
            1.5: S`That stops at first order. Add the coupling term $|V_{21}|^2/(E_1 - E_2)$.`,
            1.7: S`The denominator is this level minus the other one, $1 - 6$. It is negative.`,
            0.8: S`That leaves out the first-order term, the diagonal entry $V_{11} = 0.5$.`
          }
        },
        reveal: S`$1 + 0.5 + \dfrac{1^2}{1 - 6} = 1.3$ meV. The entry $-0.3$ belongs to the other level.`
      },
      {
        type: 'derive', id: 'derivation',
        title: 'Where the terms come from',
        body: S`Solve $(H_0 + \lambda V)|\psi\rangle = E|\psi\rangle$ with $|\psi\rangle = |n\rangle + \lambda|\psi_1\rangle + \dots$ and $\langle n|\psi_1\rangle = 0$.`,
        steps: [
          { tex: S`(H_0 - E_n^{(0)})|\psi_1\rangle = (E_n^{(1)} - V)|n\rangle`, why: S`Collect the terms with one power of $\lambda$. The equation holds order by order.` },
          { ask: S`What survives if you multiply from the left by $\langle n|$?`, tex: S`E_n^{(1)} = \langle n|V|n\rangle`, why: S`$H_0$ is Hermitian, so $\langle n|(H_0 - E_n^{(0)})$ is zero.` },
          { tex: S`\langle m|\psi_1\rangle = \frac{V_{mn}}{E_n^{(0)} - E_m^{(0)}}`, why: S`Multiply by another state $\langle m|$. The level is isolated, so the difference is not zero.` },
          { tex: S`E_n^{(2)} = \langle n|V|\psi_1\rangle = \sum_{m \ne n}\frac{|V_{mn}|^2}{E_n^{(0)} - E_m^{(0)}}`, why: S`Collect the $\lambda^2$ terms, project on $\langle n|$ again, and insert $\psi_1$.` }
        ]
      },
      {
        type: 'check', id: 'repel',
        title: 'Which way do they move?',
        body: S`Two states have unperturbed energies $\pm d$ with $d > 0$. Their coupling $g$ is weak, and $V$ has no diagonal entries.`,
        question: 'Complete the sentence.',
        answer: {
          kind: 'slots',
          template: S`The lower level moves {0} and the upper level moves {1}, each by about {2}.`,
          tiles: ['down', 'up', S`$g^2/(2d)$`, S`$g/(2d)$`],
          solution: ['down', 'up', S`$g^2/(2d)$`],
          feedback: {
            '0:up': S`For the lower level the denominator is $-2d$, so its shift is negative.`,
            '1:down': S`For the upper level the denominator is $+2d$, so its shift is positive.`,
            '2:$g/(2d)$': S`That has no units of energy. The second-order term is coupling squared over a gap.`
          }
        },
        reveal: S`Levels that couple push each other apart. The smaller the gap $2d$, the harder they push.`
      },
      {
        type: 'define', id: 'statement',
        title: 'The second-order formula',
        term: 'Nondegenerate perturbation theory',
        symbol: S`$E_n^{(2)} = \sum_{m\ne n} \dfrac{|V_{mn}|^2}{E_n^{(0)} - E_m^{(0)}}$`,
        statement: S`For $H = H_0 + \lambda V$, the level is approximately $E_n^{(0)} + \lambda V_{nn} + \lambda^2 E_n^{(2)}$. The error starts at order $\lambda^3$.`,
        hypotheses: [S`$H_0$ and $V$ are Hermitian, and the eigenstates of $H_0$ are known.`, S`Level $n$ is isolated and nondegenerate.`, S`Each coupling $|\lambda V_{mn}|$ is small compared with the gap $|E_n^{(0)} - E_m^{(0)}|$.`, S`In infinite dimensions, the operators and sums also need to be well defined.`]
      },
      {
        type: 'counterexample', id: 'strong',
        title: 'Keep the gap, break smallness',
        claim: 'A level that is not degenerate is enough to trust the formula.',
        body: S`Here $d = 0.2$ and $g = 1.5$. The uncoupled levels differ by $0.4$. The exact upper level is $\sqrt{d^2 + g^2} \approx 1.51$.`,
        question: S`What does $d + g^2/(2d)$ predict?`,
        answer: {
          kind: 'number', accept: [5.825], tolerance: 0.03, verify: () => 0.2 + 1.5 * 1.5 / (2 * 0.2),
          feedback: {
            1.51: S`That is the exact level. Insert $d$ and $g$ into the second-order expression.`,
            0.425: S`That multiplies by $d$. The whole product $2d = 0.4$ divides $g^2 = 2.25$.`,
            5.625: S`That is the shift alone. Add the starting energy $d = 0.2$.`
          }
        },
        reveal: S`The estimate is $5.83$, almost four times the true value. The coupling is larger than the gap, so higher orders are not small.`,
        drops: S`The smallness condition. A nonzero gap alone does not make the series useful.`
      },
      {
        type: 'limits', id: 'where',
        title: 'Find where it works',
        body: S`Keep $g = 1$. Drag the dot along the $d$ axis.`,
        figure: { widget: 'quantum.two-level', params: { d: 0.6, g: 1, guess: true }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { all: [{ state: 'g', near: 1, tolerance: 0.05 }, { state: 'miss', between: [0, 0.01] }] }, solution: { d: 2.5 }, prompt: 'Make the estimate miss by less than 1%.' },
        reveal: S`The estimate improves as $g/d$ shrinks. Its first neglected term is of order $g^4/d^3$.`,
        tests: [
          { name: 'Units', result: S`Energy squared over energy is an energy.` },
          { name: 'No coupling', result: S`At $g = 0$ every correction vanishes.` },
          { name: 'Huge gap', result: S`A very distant state moves level $n$ very little.` }
        ]
      },
      {
        type: 'check', id: 'force',
        title: 'Push a trapped ion',
        body: S`An ion oscillates in a harmonic trap. A weak constant electric field pushes it with force $F$. This adds $V = -Fx$.`,
        question: 'What is the first-order shift of the ground energy?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`Zero`, correct: true, feedback: S`The ground density is even, so $\langle x\rangle = 0$.` },
            { text: S`$-F\sqrt{\hbar/(2m\omega)}$`, feedback: S`That takes the width of the ground state for its mean position. The mean $\langle x\rangle$ is zero.` },
            { text: S`$-F^2/(2m\omega^2)$`, feedback: S`That is the second-order shift. It contains two powers of $F$.` }
          ]
        },
        reveal: S`The first order vanishes by symmetry. Second order gives $-F^2/(2m\omega^2)$, which here matches the exact answer: completing the square shifts the whole parabola down.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Find a first-order shift as the average of $V$ in the unperturbed state.`,
          'Add the second order, with the correct sign of each energy difference.',
          'Compare each coupling with its gap before trusting the result.'
        ]
      }
    ]
  });

  register('degenerate-perturbation', {
    objective: S`Split a degenerate level by diagonalizing the perturbation inside it, and explain an avoided crossing.`,
    minutes: 8,
    cards: [
      {
        type: 'predict', id: 'switch-on',
        title: 'Two equal levels meet',
        body: S`The two uncoupled states have the same energy, $d = 0$, and no coupling. Now you switch on a coupling $g = 1.5$.`,
        question: 'What happens to the two levels?',
        figure: { widget: 'quantum.two-level', params: { d: 0, g: 0 }, controls: [], readout: false },
        then: { set: { g: 1.5 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'One rises and one falls', correct: true, feedback: S`They separate to $+1.5$ and $-1.5$.` },
            { text: 'Both rise together', feedback: S`The two shifts must add to the trace of $V$, which is zero here.` },
            { text: 'Neither moves at first order', feedback: S`The diagonal entries of $V$ vanish, yet the coupling between equal levels acts at first order.` }
          ]
        },
        reveal: S`The shift is $\pm g$, linear in the coupling. Far from degeneracy it was only of order $g^2$.`
      },
      {
        type: 'discover', id: 'blend',
        title: 'Look inside a level',
        body: S`The bars show how much of states $1$ and $2$ each exact level contains. Drag the dot along the $d$ axis.`,
        figure: { widget: 'quantum.two-level', params: { d: 2.5, g: 0.5 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'even' }, solution: { d: 0 }, prompt: 'Find where each level is an equal blend of 1 and 2.' },
        reveal: S`The blend is equal at $d = 0$ for every nonzero coupling, however weak. The old states $1$ and $2$ are the wrong starting point there. The right ones are $(|1\rangle \pm |2\rangle)/\sqrt2$.`
      },
      {
        type: 'idea', id: 'restrict',
        title: 'Diagonalize the small block',
        body: S`Let several states share energy $E_0$. Form the matrix $W_{ij} = \langle i|V|j\rangle$ among those states only. Its eigenvalues are the first-order coefficients, and its eigenvectors are the combinations that each level starts from.`,
        figure: { widget: 'quantum.two-level', params: { d: 0, g: 1 }, controls: ['g'], readout: true }
      },
      {
        type: 'check', id: 'branches',
        title: 'Split a level',
        body: S`Two states share energy $10$ meV. Take $\lambda = 1$ and $W = \begin{pmatrix}1 & 3\\ 3 & 1\end{pmatrix}$ meV.`,
        question: 'How far apart are the two levels at first order, in meV?',
        answer: {
          kind: 'number', accept: [6], tolerance: 0, unit: 'meV', verify: () => (10 + 1 + 3) - (10 + 1 - 3),
          feedback: {
            3: S`That is the coupling. One level moves up by it and the other down.`,
            4: S`That is the upper eigenvalue $1 + 3$. Subtract the lower one, $1 - 3$.`,
            14: S`That is the upper energy. The question asks for the separation.`
          }
        },
        reveal: S`The eigenvalues of $W$ are $4$ and $-2$, so the energies are $14$ and $8$ meV. The equal diagonal entries move both levels together.`
      },
      {
        type: 'derive', id: 'why-w',
        title: 'Why this matrix appears',
        body: S`The starting state is now unknown: $|\psi_0\rangle = \sum_j c_j |j\rangle$ inside the degenerate set.`,
        steps: [
          { tex: S`(H_0 - E_0)|\psi_1\rangle = (E_1 - V)|\psi_0\rangle`, why: S`These are the terms with one power of $\lambda$.` },
          { ask: S`What does the left side become under $\langle i|$, a state of energy $E_0$?`, tex: S`0 = \langle i|(E_1 - V)|\psi_0\rangle`, why: S`$H_0$ is Hermitian and $\langle i|H_0 = E_0\langle i|$.` },
          { tex: S`\sum_j W_{ij}c_j = E_1 c_i`, why: S`The states $|j\rangle$ are orthonormal. This is an eigenvalue problem for $W$.` }
        ]
      },
      {
        type: 'check', id: 'method',
        title: 'Work in the right order',
        question: 'Some levels lie close together and others far away. Put the method in order.',
        answer: {
          kind: 'order',
          items: [
            'Find all states with equal or nearly equal energy.',
            'Write the coupling matrix among those states.',
            'Diagonalize that small matrix.',
            'Add weak couplings to distant states using the nondegenerate formula.'
          ],
          feedback: {
            0: 'Choose the set of states first. The matrix depends on it.',
            1: 'You need the matrix before you can diagonalize it.',
            2: 'Solve the close states exactly before treating the far ones.'
          }
        },
        reveal: S`Close levels need an exact small calculation. Only the distant ones can be treated as small corrections.`
      },
      {
        type: 'define', id: 'statement',
        title: 'First order with degeneracy',
        term: 'Degenerate perturbation theory',
        symbol: S`$\det(W - E^{(1)} I) = 0$`,
        statement: S`The first-order energy coefficients of a degenerate level are the eigenvalues of $W$, the matrix of $V$ inside its eigenspace.`,
        hypotheses: [S`$H_0$ and $V$ are Hermitian.`, S`The states $|i\rangle$ form an orthonormal basis of one eigenspace of $H_0$, of finite size.`, S`The coupling is small compared with the gap to every level outside that space.`]
      },
      {
        type: 'counterexample', id: 'diagonal',
        title: 'Reading off the diagonal',
        claim: S`Each basis state gets its own first-order shift $\langle i|V|i\rangle$.`,
        body: S`Take a degenerate pair with $W = \begin{pmatrix}1 & 2\\ 2 & 1\end{pmatrix}$. The claim gives the shift $1$ twice.`,
        question: 'What are the true first-order shifts?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$3$ and $-1$`, correct: true, feedback: S`They are the eigenvalues $1 \pm 2$.` },
            { text: S`$1$ and $1$`, feedback: S`That ignores the coupling $2$ between states of equal energy.` },
            { text: S`$3$ and $1$`, feedback: S`The two eigenvalues must add to the trace, which is $2$.` }
          ]
        },
        reveal: S`The level splits by $4$. The claim is right only when the basis already makes $W$ diagonal.`,
        drops: S`The claim drops the need for $W_{ij} = 0$ when $i \ne j$.`
      },
      {
        type: 'discover', id: 'cross',
        title: 'Force a crossing',
        body: S`Levels that avoid each other can cross only under a special condition. Find it with the slider and the dot.`,
        figure: { widget: 'quantum.two-level', params: { d: 1.5, g: 1 }, controls: ['g'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'cross' }, prompt: 'Make the two levels really cross.' },
        reveal: S`The gap is $2\sqrt{d^2+g^2}$, so it closes only when both $d$ and $g$ vanish. A symmetry can force $g = 0$, and then the levels may cross.`
      },
      {
        type: 'check', id: 'gap',
        title: 'Read a spectrum',
        body: S`Two levels have uncoupled energies $\pm 4$ meV and a coupling of $3$ meV.`,
        question: 'What is the gap between the exact levels, in meV?',
        answer: {
          kind: 'number', accept: [10], tolerance: 0, unit: 'meV', verify: () => 2 * Math.hypot(4, 3),
          feedback: {
            8: S`That is the uncoupled distance. The coupling pushes the levels farther apart.`,
            6: S`That is the smallest gap, reached only at $d = 0$.`,
            5: S`That is one level, $\sqrt{4^2 + 3^2}$. The gap spans from $-5$ to $+5$.`,
            14: S`Energies add in squares here, $\sqrt{d^2 + g^2}$, before doubling.`
          }
        },
        reveal: S`$2\sqrt{16 + 9} = 10$ meV. Perturbation theory in $g/d = 0.75$ would be doubtful, but the two-state answer is exact.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Two equal resonators',
        body: S`Two identical circuits oscillate at the same frequency. A very weak link now joins them.`,
        question: 'In which motions does each circuit keep its share of the motion?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Both in step, and both opposed', correct: true, feedback: S`Symmetry gives the equal blends, with slightly different frequencies.` },
            { text: 'Each circuit alone', feedback: S`Start one alone and the link passes its motion to the other. That is no normal mode.` },
            { text: S`A $90\%$ to $10\%$ mix`, feedback: S`Swapping identical circuits must leave each mode the same up to sign.` }
          ]
        },
        reveal: S`The same matrix problem describes classical and quantum degeneracy. A weak link fixes the right combinations, though it barely shifts them.`,
        tests: [
          { name: 'Large separation', result: S`For $|d| \gg g$ the gap is about $2|d| + g^2/|d|$, the nondegenerate result.` },
          { name: 'Exact degeneracy', result: S`At $d = 0$ the splitting is $2|g|$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Diagonalize $V$ inside a degenerate level to find its first-order split.`,
          'Choose the combinations that the perturbation selects.',
          S`Explain a minimum gap of $2|g|$ and when a true crossing can happen.`
        ]
      }
    ]
  });

  register('angular-momentum-coupling', {
    objective: S`Add two angular momenta, count the states, and find spin energies from the total.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'share',
        title: 'Share one up and one down',
        body: S`Two spins of $\tfrac12$ make four pairs, drawn as dots. The pair $\uparrow\downarrow$ has $m_1 = \tfrac12$ and $m_2 = -\tfrac12$. Each tile is one combination of pairs with total $j$. Move the marker among the tiles. Colored discs show the mix.`,
        figure: { widget: 'quantum.coupling', params: { a: 1, b: 1, drop: 0, m2: 2 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'shared' }, prompt: S`Pick the total-1 state that shares $\uparrow\downarrow$ and $\downarrow\uparrow$ equally.` },
        reveal: S`Two product states have $m = 0$. They combine into two different states: one in the set of three with $j = 1$, one alone with $j = 0$.`
      },
      {
        type: 'predict', id: 'bigger',
        title: 'Make one spin larger',
        body: S`The figure adds $\tfrac12$ and $\tfrac12$. Now the first angular momentum becomes $1$ while the second stays $\tfrac12$.`,
        question: S`Which totals $j$ will appear?`,
        figure: { widget: 'quantum.coupling', params: { a: 1, b: 1, drop: 0, m2: 0 }, controls: [], readout: false },
        then: { set: { a: 2 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\tfrac32$ and $\tfrac12$`, correct: true, feedback: S`Their $4 + 2 = 6$ states match $3 \times 2$.` },
            { text: S`$\tfrac32$ only`, feedback: S`That holds four states, but $3 \times 2 = 6$ product states need a home.` },
            { text: S`$\tfrac32$, $1$, and $\tfrac12$`, feedback: S`The totals step by whole numbers from $|j_1-j_2|$ to $j_1+j_2$.` }
          ]
        },
        reveal: S`The totals run from $|j_1 - j_2|$ to $j_1 + j_2$ in steps of $1$, and each has $2j+1$ values of $m$.`
      },
      {
        type: 'check', id: 'count-m',
        title: 'Count one column',
        body: S`Take $j_1 = \tfrac32$ and $j_2 = 1$. The parts along $z$ add: $m = m_1 + m_2$.`,
        question: S`How many product states have $m = \tfrac12$?`,
        figure: { widget: 'quantum.coupling', params: { a: 3, b: 2, drop: 0, m2: -5 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'number', accept: [3], tolerance: 0,
          verify: () => [1.5, 0.5, -0.5, -1.5].filter(m => Math.abs(0.5 - m) <= 1).length,
          feedback: {
            12: S`That counts every product state. Keep only those with $m_1 + m_2 = \tfrac12$.`,
            4: S`$m_1 = -\tfrac32$ would need $m_2 = 2$, which is too large.`,
            2: S`Check $m_2 = 1, 0, -1$ in turn. All three have a partner.`
          }
        },
        reveal: S`The pairs are $(\tfrac32,-1)$, $(\tfrac12,0)$, and $(-\tfrac12,1)$. The same three states sit in the three totals $j = \tfrac52, \tfrac32, \tfrac12$.`
      },
      {
        type: 'derive', id: 'dot',
        title: 'Turn a coupling into numbers',
        body: S`Spins interact through $\mathbf J_1\cdot\mathbf J_2$. The total is $\mathbf J = \mathbf J_1 + \mathbf J_2$.`,
        steps: [
          { tex: S`\mathbf J^2 = \mathbf J_1^2 + \mathbf J_2^2 + 2\,\mathbf J_1\cdot\mathbf J_2`, why: S`Parts of different particles commute, so the cross terms combine.` },
          { ask: 'Which values does each square take in a coupled state?', tex: S`\mathbf J^2 = \hbar^2 j(j+1),\quad \mathbf J_i^2 = \hbar^2 j_i(j_i+1)`, why: S`A coupled state has definite $j$, $j_1$, and $j_2$.` },
          { tex: S`\mathbf J_1\cdot\mathbf J_2 = \tfrac{\hbar^2}{2}\big[j(j+1) - j_1(j_1+1) - j_2(j_2+1)\big]`, why: S`Solve the first line for the product.` },
          { tex: S`\text{two spins } \tfrac12:\ \ j=1 \to \tfrac14\hbar^2,\qquad j=0 \to -\tfrac34\hbar^2`, why: S`Each $j_i(j_i+1)$ equals $\tfrac34$.` }
        ]
      },
      {
        type: 'check', id: 'other-pair',
        title: 'Try an unequal pair',
        body: S`Let $j_1 = 1$ and $j_2 = \tfrac12$, and take the total $j = \tfrac12$.`,
        question: S`What is $\mathbf J_1\cdot\mathbf J_2$ in units of $\hbar^2$?`,
        answer: {
          kind: 'number', accept: [-1], tolerance: 0, verify: () => (0.5 * 1.5 - 1 * 2 - 0.5 * 1.5) / 2,
          feedback: {
            0.5: S`That is the value for $j = \tfrac32$.`,
            '-2': S`That is the bracket. The product is half of it.`,
            '-0.75': S`That belongs to two spins of $\tfrac12$. Here $j_1 = 1$.`
          }
        },
        reveal: S`$\tfrac12\big[\tfrac34 - 2 - \tfrac34\big] = -1$. A negative value means the two tend to point against each other.`
      },
      {
        type: 'define', id: 'statement',
        title: 'Adding angular momenta',
        term: 'Coupled basis',
        symbol: S`$|j, m\rangle$`,
        statement: S`The product space splits into one multiplet of $2j+1$ states for each $j = |j_1-j_2|, \ldots, j_1+j_2$.`,
        hypotheses: [S`$\mathbf J_1$ and $\mathbf J_2$ each satisfy the angular momentum commutation rules.`, S`They act on different degrees of freedom, so they commute with each other.`, S`$j_1$ and $j_2$ are fixed, each one of $0, \tfrac12, 1, \tfrac32, \ldots$`]
      },
      {
        type: 'discover', id: 'lean',
        title: 'Tilt toward the axis',
        body: S`This sketch shows one angular momentum. Its length is $\sqrt{l(l+1)}\,\hbar$ and its part along $z$ is $m\hbar$.`,
        figure: { widget: 'lab.angular-harmonics', params: { view: 'vector', l: 1, m: 0 }, controls: ['l', 'm'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'steep' }, prompt: S`Set $l = 3$ and bring $\mathbf L$ as close to the axis as it can get.` },
        reveal: S`Even at $m = l$ the angle stays above zero, because $\sqrt{l(l+1)} > l$. The other two parts have no definite values, so the arrow is only a sketch.`
      },
      {
        type: 'counterexample', id: 'product',
        title: 'A product has no total',
        claim: 'Every product state of two spins has a definite total spin.',
        body: S`The state $\uparrow\downarrow$ is half $j=1$ and half $j=0$. Here $\mathbf S^2$ means the square of the total spin.`,
        question: S`What is the average of $\mathbf S^2$ over many measurements, in $\hbar^2$?`,
        answer: {
          kind: 'number', accept: [1], tolerance: 0, verify: () => 0.5 * 1 * 2 + 0.5 * 0,
          feedback: {
            2: S`That is the value for $j = 1$ alone. Half the runs give $0$.`,
            0: S`That is the value for $j = 0$ alone. Half the runs give $2$.`,
            0.5: S`Each value is $j(j+1)$: it is $2$ for $j=1$, not $1$.`
          }
        },
        reveal: S`The average is $1$, yet no run gives $1$: each gives $0$ or $2$. So $\uparrow\downarrow$ has no definite total.`,
        drops: S`The claim drops the condition that the state lies in a single multiplet. This product mixes two.`
      },
      {
        type: 'check', id: 'orbit-spin',
        title: 'Split an atomic level',
        body: S`An electron with orbital $l = 2$ has spin $\tfrac12$. Spin and orbit couple.`,
        question: 'Complete the decomposition.',
        answer: {
          kind: 'slots',
          template: S`The totals are $j =$ {0} and {1}, with {2} states in all.`,
          tiles: [S`$5/2$`, S`$3/2$`, S`$10$`, S`$2$`, S`$5$`],
          solution: [S`$5/2$`, S`$3/2$`, S`$10$`],
          also: [[S`$3/2$`, S`$5/2$`, S`$10$`]],
          feedback: {
            '0:$2$': S`Adding spin $\tfrac12$ to $2$ gives half-integer totals.`,
            '2:$5$': S`That is the orbital count alone. Multiply by the two spin states.`,
            '1:$2$': S`The totals differ by one step from $l + \tfrac12$.`
          }
        },
        reveal: S`$j = \tfrac52$ has $6$ states and $j = \tfrac32$ has $4$. Together they are $5 \times 2 = 10$.`
      },
      {
        type: 'limits', id: 'nothing',
        title: 'Add nothing',
        question: S`Which totals appear if $j_1 = 2$ and $j_2 = 0$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`Only $j = 2$`, correct: true, feedback: S`The range from $|2-0|$ to $2+0$ is one value.` },
            { text: S`$0$, $1$, and $2$`, feedback: S`Those would hold $1+3+5 = 9$ states, but only $5 \times 1$ exist.` },
            { text: S`Only $j = 0$`, feedback: S`A zero partner cannot cancel the first angular momentum.` }
          ]
        },
        reveal: S`Adding zero changes nothing, as it should.`,
        tests: [
          { name: 'Dimension', result: S`$\sum_j (2j+1) = (2j_1+1)(2j_2+1)$.` },
          { name: 'Stretched state', result: S`The top state $m = j_1 + j_2$ is always a single product.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'List the totals and check them by counting states.',
          S`Find $\mathbf J_1\cdot\mathbf J_2$ from $j$, $j_1$, and $j_2$.`,
          'Tell a product state from a state of definite total.'
        ]
      }
    ]
  });

  register('scattering-cross-sections', {
    objective: S`Turn a scattering amplitude into counting rates and a total cross section, and state the model limits.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'slow',
        title: 'A long wave meets a small ball',
        body: S`Particles hit a hard sphere of radius $a$, with a shadow of area $\pi a^2$. The cross section $\sigma$ is the area of beam that gets scattered, all the bars together. Now slow the particles until their wavelength is about $60$ times the radius.`,
        question: S`What happens to the cross section $\sigma$?`,
        figure: { widget: 'quantum.partial-waves', params: { kind: 'hard', k: 2.5, l: 0 }, controls: [], readout: false },
        then: { set: { k: 0.1 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It grows to four shadows', correct: true, feedback: S`At $ka = 0.1$ it is about $3.99\,\pi a^2$.` },
            { text: 'It settles at one shadow', feedback: S`A shadow counts straight rays. A long wave is disturbed far beyond the edge of the sphere.` },
            { text: 'It shrinks toward zero', feedback: S`Long light waves do pass small grains. This wave must vanish on the hard surface at every wavelength.` }
          ]
        },
        reveal: S`The cross section counts scattered particles per unit incoming flux. It is not the outline of the object. For slow particles on a hard sphere it tends to $4\pi a^2$.`
      },
      {
        type: 'idea', id: 'waves',
        title: 'Sort the beam into waves',
        body: S`The beam splits into <strong>partial waves</strong>, one for each angular momentum: s, p, d for $l = 0, 1, 2$. The blue curve is one of them. Far away, its shift against the dashed wave is the <strong>phase shift</strong> $\delta_l$.`,
        figure: { widget: 'quantum.partial-waves', params: { kind: 'hard', k: 1, l: 0 }, controls: ['l'], readout: true }
      },
      {
        type: 'idea', id: 'amplitude',
        title: 'Amplitude, then probability',
        body: S`Far from the target, $\psi \approx e^{ikz} + f(\theta,\phi)\,\dfrac{e^{ikr}}{r}$: the incoming wave plus an outgoing one. The amplitude $f$ is a length. The rate per solid angle and unit incoming flux is $d\sigma/d\Omega = |f|^2$, the red curve.`,
        figure: { widget: 'quantum.partial-waves', params: { kind: 'hard', k: 2.5, l: 0, show: 'angle' }, controls: [], readout: false }
      },
      {
        type: 'predict', id: 'angles',
        title: 'Where do they go?',
        body: S`The sphere is small compared with the wavelength, $ka = 0.1$. The lower picture will plot $|f|^2$ against angle.`,
        question: 'How will the rate per solid angle depend on angle?',
        figure: { widget: 'quantum.partial-waves', params: { kind: 'hard', k: 0.1, l: 0, show: 'waves' }, controls: [], readout: false },
        then: { set: { show: 'angle' } },
        answer: {
          kind: 'choice',
          options: [
            { text: 'About equal in all directions', correct: true, feedback: S`Only the $l = 0$ wave is strong, and it has no direction. The rate varies by about $2\%$.` },
            { text: 'Mostly straight ahead', feedback: S`Forward peaking needs many partial waves, as for short wavelengths.` },
            { text: 'Mostly straight back', feedback: S`A head-on bounce is a picture of rays. Here the wave is much longer than the sphere.` }
          ]
        },
        reveal: S`At small $ka$ the amplitude is nearly the constant $-a$. So $|f|^2 \approx a^2$ in every direction. The full sphere has $4\pi$ steradians, which gives $\sigma \approx 4\pi a^2$.`
      },
      {
        type: 'check', id: 'detector',
        title: 'Count clicks',
        body: S`One target has $|f|^2 = 0.5\ \mathrm{nm^2}$ per steradian. The beam carries $10^{22}$ particles per $\mathrm{m^2}$ per second.`,
        question: S`A detector covers $0.03$ steradian. How many particles reach it each second?`,
        answer: {
          kind: 'number', accept: [150], tolerance: 0.5, unit: 'per second', verify: () => 1e22 * 0.5e-18 * 0.03,
          feedback: {
            5000: S`That is the rate per steradian. Multiply by the detector's $0.03$.`,
            1.5e20: S`Convert the area: $1\ \mathrm{nm^2} = 10^{-18}\ \mathrm{m^2}$.`,
            300: S`Use $|f|^2 = 0.5\ \mathrm{nm^2}$, not $1\ \mathrm{nm^2}$.`
          }
        },
        reveal: S`Rate $=$ flux $\times |f|^2 \times \Delta\Omega = 10^{22} \times 5\times10^{-19} \times 0.03 = 150$ per second.`
      },
      {
        type: 'derive', id: 'flux',
        title: S`Why the square of $f$`,
        body: S`Compare the particles that leave with the particles that arrive. Take elastic scattering, large $r$, and a detector outside the direct beam.`,
        steps: [
          { tex: S`j_{\rm in} = \frac{\hbar k}{m}`, why: S`The incoming wave $e^{ikz}$ has density $1$ and speed $\hbar k/m$.` },
          { ask: 'What flux does the outgoing wave carry along the radius?', tex: S`j_{r} = \frac{\hbar k}{m}\,\frac{|f|^2}{r^2}`, why: S`The same speed, with density $|f/r|^2$, to leading order in $1/r$.` },
          { tex: S`dN = j_r\, r^2 d\Omega`, why: S`A patch of a large sphere has area $r^2 d\Omega$.` },
          { tex: S`d\sigma = \frac{dN}{j_{\rm in}} = |f|^2 d\Omega`, why: S`The definition of cross section: scattered rate over incoming flux.` }
        ]
      },
      {
        type: 'check', id: 's-wave',
        title: 'Estimate a total rate',
        body: S`In the $s$-wave model $\sigma = 4\pi a^2/(1 + k^2a^2)$, where $a$ is now the scattering length of the target. Take $a = 5$ fm and $k = 0.4\ \mathrm{fm^{-1}}$.`,
        question: S`Estimate $\sigma$ in $\mathrm{fm^2}$.`,
        answer: { kind: 'estimate', min: 0, max: 320, step: 1, value: 63, tolerance: 8, unit: 'fm²', verify: () => 4 * Math.PI * 25 / (1 + 4) },
        hint: S`First find $ka$. Then $4\pi \cdot 25 \approx 314$.`,
        reveal: S`$ka = 2$, so $\sigma = 4\pi \cdot 25/5 = 20\pi \approx 63\ \mathrm{fm^2}$. This model neglects effective range and absorption.`
      },
      {
        type: 'define', id: 'statement',
        title: 'Cross section',
        term: 'Differential cross section',
        symbol: S`$\dfrac{d\sigma}{d\Omega} = |f(\theta,\phi)|^2$`,
        statement: S`The number scattered per second and per unit solid angle, for one target and unit incoming flux. The total is $\sigma = \int |f|^2\, d\Omega$.`,
        hypotheses: [S`The scattering is elastic, so the speed out equals the speed in.`, S`The particles are nonrelativistic and see a fixed potential of finite range.`, S`The detector is far from the target and outside the direct beam.`]
      },
      {
        type: 'discover', id: 'resonance',
        title: 'Tune a well to resonance',
        body: S`Now the target is an attractive well, and $ka = 0.5$. Change its depth until the $l = 0$ wave is shifted by about $90^\circ$.`,
        figure: { widget: 'quantum.partial-waves', params: { kind: 'well', k: 0.5, depth: 0.3, l: 0 }, controls: ['depth'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'limit' }, prompt: 'Make the s wave scatter as strongly as it can.' },
        reveal: S`Each partial wave adds at most $4\pi(2l+1)/k^2$, reached at a phase shift of $\pm 90^\circ$. A small change of depth can change the cross section a great deal.`
      },
      {
        type: 'counterexample', id: 'geometry',
        title: 'Bigger than the object',
        claim: 'A cross section is about the geometric area of the target.',
        body: S`A slow wave has $ka = 0.2$. Its $s$ wave can add up to $4\pi/k^2$.`,
        question: S`How large is that, in units of $\pi a^2$?`,
        answer: {
          kind: 'number', accept: [100], tolerance: 0.5, verify: () => 4 / (0.2 * 0.2),
          feedback: {
            20: S`Square $ka$: the bound has $k^2$ in the denominator.`,
            4: S`That is the hard sphere at very low energy. A resonant well can do far more.`,
            314: S`That is in units of $a^2$. Divide by $\pi$.`
          }
        },
        reveal: S`$4\pi/k^2 = 100\,\pi a^2$, one hundred times the shadow. Resonant slow scattering is set by the wavelength.`,
        drops: S`The classical ray picture, which needs a wavelength much shorter than the target.`
      },
      {
        type: 'limits', id: 'units',
        title: 'Which can be an area?',
        body: S`A length $a$ and a wave number $k$ (inverse length) are all you have.`,
        question: S`Which expressions have the units of $\sigma$?`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$a^2/(1 + k^2a^2)$`, correct: true, feedback: S`$ka$ is a pure number, so this is an area.` },
            { text: S`$1/k^2$`, correct: true, feedback: S`A length squared, the wavelength scale.` },
            { text: S`$a/(1 + ka)$`, feedback: S`This is a length, such as $|f|$ itself. Squaring gives an area.` },
            { text: S`$k\,a^2$`, feedback: S`$k$ times $a$ is a number, so $ka^2$ is a length.` }
          ]
        },
        reveal: S`A dimension check catches a forgotten square of $f$.`,
        tests: [
          { name: 'Slow limit', result: S`$ka \to 0$ gives $\sigma \to 4\pi a^2$ in the $s$-wave model.` },
          { name: 'Weak target', result: S`The first Born approximation takes $f$ from the Fourier transform of $V$. It can fail for strong or resonant wells.` }
        ]
      },
      {
        type: 'check', id: 'free-path',
        title: 'Air molecules',
        body: S`Gas molecules have number density $n = 2.5\times10^{25}\ \mathrm{m^{-3}}$ and cross section $\sigma = 5\times10^{-19}\ \mathrm{m^2}$. A free path is about $1/(n\sigma)$.`,
        question: 'What is this length in nanometers?',
        answer: {
          kind: 'number', accept: [80], tolerance: 0.5, unit: 'nm', verify: () => 1e9 / (2.5e25 * 5e-19),
          feedback: {
            1.25e7: S`That is $n\sigma$ per meter. Take its inverse, then convert to nm.`,
            8e-8: S`That is the length in meters. One nm is $10^{-9}$ m.`
          }
        },
        reveal: S`$1/(2.5\times10^{25} \times 5\times10^{-19}) = 8\times10^{-8}$ m, or $80$ nm. That is hundreds of molecule widths. Cross sections link single collisions to transport in gases.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Compute a counting rate from flux, $|f|^2$, and solid angle.`,
          'Read a total cross section as an effective area, which can far exceed the object.',
          'Check units, the slow limit, and the range of the model.'
        ]
      }
    ]
  });

  register('exchange-and-identical-particles', {
    objective: S`Build symmetric and antisymmetric two-particle states and say when two fermions can share a level.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'avoid',
        title: 'Find a pair that avoids itself',
        body: S`The square maps the joint density of two particles in a box, one axis per particle. On the dashed diagonal both are at one place. Change the kind of pair.`,
        figure: { widget: 'quantum.exchange', params: { kind: 'labelled', a: 1, b: 2 }, controls: ['kind'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'never' }, prompt: 'Choose a pair that is never found at one place together.' },
        reveal: S`For same-spin fermions the density vanishes on the diagonal $x_1 = x_2$. No force does this. The wave changes sign under swapping, so it must be zero where the places coincide.`
      },
      {
        type: 'predict', id: 'gather',
        title: 'Now try bosons',
        body: S`The dot marks $x_1 = x_2 = 0.3$: both particles at one point. This pair is labeled, so the two can be told apart.`,
        question: 'Make them identical bosons. What happens to the density there?',
        figure: { widget: 'quantum.exchange', params: { kind: 'labelled', a: 1, b: 2, x: 0.3, y: 0.3 }, controls: [], readout: true },
        then: { set: { kind: 'bosons' }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It doubles', correct: true, feedback: S`The two equal terms add before squaring.` },
            { text: 'It stays the same', feedback: S`That would ignore the second term of the symmetric state.` },
            { text: 'It drops to zero', feedback: S`That happens for the minus sign. Bosons add the two terms.` }
          ]
        },
        reveal: S`The two products are equal at $x_1 = x_2$. Their sum over $\sqrt2$ is $\sqrt2$ times one, and the square is twice as large.`
      },
      {
        type: 'idea', id: 'form',
        title: 'Add or subtract the swap',
        body: S`Take orthonormal orbitals $a$ and $b$. Identical particles cannot carry labels, so the state combines both ways:<br>$\Psi_\pm = \dfrac{a(1)b(2) \pm b(1)a(2)}{\sqrt2}$.<br>Plus gives spinless bosons, minus gives same-spin fermions.`,
        figure: { widget: 'quantum.exchange', params: { kind: 'bosons', a: 1, b: 2 }, controls: ['kind'], readout: false }
      },
      {
        type: 'check', id: 'numbers',
        title: 'Compute one density',
        body: S`Orbital values: $a(x_1) = 1$, $b(x_2) = -1$, $b(x_1) = 0.5$, $a(x_2) = 0.5$.`,
        question: S`What is $|\Psi_-|^2$ for two same-spin fermions?`,
        answer: {
          kind: 'number', accept: [0.781], tolerance: 0.002, verify: () => Math.pow((1 * -1 - 0.5 * 0.5) / Math.SQRT2, 2),
          feedback: {
            0.281: S`That uses the plus sign, the boson state.`,
            1.563: S`Divide by $\sqrt2$ before squaring, which halves the result.`,
            0.531: S`That adds the two probabilities. Combine the amplitudes first, then square.`
          }
        },
        reveal: S`$a(1)b(2) = -1$ and $b(1)a(2) = 0.25$. So $|\Psi_-|^2 = (-1.25)^2/2 \approx 0.781$. Here fermions are denser than bosons: the signs of the orbitals matter.`
      },
      {
        type: 'derive', id: 'sign',
        title: 'Why only two signs',
        body: S`Swapping two identical particles cannot change anything you could measure.`,
        steps: [
          { tex: S`\Psi(2,1) = e^{i\theta}\,\Psi(1,2)`, why: S`The same physical state can differ only by a phase.` },
          { ask: 'What do two swaps do?', tex: S`e^{2i\theta} = 1, \quad e^{i\theta} = \pm 1`, why: S`Two swaps restore the original labels. This holds for particles in three dimensions.` },
          { text: S`Integer spin takes $+1$ and half-integer spin takes $-1$.`, why: S`This is the spin-statistics connection, an established fact of nature, derived in relativistic field theory.` },
          { tex: S`\Psi_- = 0 \ \text{ if } a = b`, why: S`The two terms in $a(1)b(2) - b(1)a(2)$ are then equal and cancel.` }
        ]
      },
      {
        type: 'define', id: 'statement',
        title: 'Exchange symmetry',
        term: 'Bosons and fermions',
        symbol: S`$\Psi(2,1) = \pm\Psi(1,2)$`,
        statement: S`The complete state of identical particles is symmetric for bosons and antisymmetric for fermions. Complete means space and spin together.`,
        hypotheses: [S`The particles are identical: same mass, charge, and spin.`, S`The swap exchanges every label of both particles.`, S`The setting is ordinary three-dimensional space.`]
      },
      {
        type: 'check', id: 'helium',
        title: 'Two electrons, one orbital',
        body: S`Two electrons share the lowest orbital of an atom, so the space part is $a(1)a(2)$. Their spins form either the singlet, which is antisymmetric, or one of three symmetric states, the triplet.`,
        question: 'Complete the allowed state.',
        answer: {
          kind: 'slots',
          template: S`Space is {0}, spin is the {1}, and the pair is {2} overall.`,
          tiles: ['symmetric', 'singlet', 'antisymmetric', 'triplet'],
          solution: ['symmetric', 'singlet', 'antisymmetric'],
          feedback: {
            '0:antisymmetric': S`$a(1)a(2)$ is unchanged by a swap.`,
            '1:triplet': S`Triplet spin states are symmetric, which would make the total symmetric.`,
            '2:symmetric': S`Electrons are fermions.`
          }
        },
        reveal: S`A symmetric space part needs the antisymmetric spin singlet, total spin $0$. So an orbital holds at most two electrons, paired in a singlet.`
      },
      {
        type: 'counterexample', id: 'meet',
        title: 'Fermions can meet',
        claim: 'Two fermions can never be found at the same place.',
        body: S`Two electrons in the spin singlet have a symmetric space part. The map shows it.`,
        question: 'How likely are both at one point, compared with a labeled pair?',
        figure: { widget: 'quantum.exchange', params: { kind: 'bosons', a: 1, b: 2, x: 0.3, y: 0.3 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Twice as likely', correct: true, feedback: S`The symmetric space part behaves like a boson wave.` },
            { text: 'Never found there', feedback: S`That holds for equal spins. The singlet puts the minus sign in the spin part.` },
            { text: 'Equally likely', feedback: S`The two space terms still interfere, although no force acts.` }
          ]
        },
        reveal: S`Antisymmetry applies to the whole state. The hard rule is about equal complete states, not equal places.`,
        drops: S`The claim drops the condition that the two spins are the same.`
      },
      {
        type: 'discover', id: 'one-level',
        title: 'Force them together',
        body: S`Change the levels of the two same-spin fermions.`,
        figure: { widget: 'quantum.exchange', params: { kind: 'fermions', a: 1, b: 2 }, controls: ['a', 'b'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'forbidden' }, prompt: 'Try to put both fermions into one level.' },
        reveal: S`The density is zero everywhere: there is no state to normalize. Bosons in one level have the state $a(1)a(2)$, with no factor $\sqrt2$.`
      },
      {
        type: 'check', id: 'box-energy',
        title: 'Fill a box',
        body: S`A box level $n$ has energy $n^2E_1$. Each holds one spin-up and one spin-down electron. Five non-interacting electrons take the lowest total energy.`,
        question: S`What is that energy, in units of $E_1$?`,
        answer: {
          kind: 'number', accept: [19], tolerance: 0, verify: () => 2 * 1 + 2 * 4 + 1 * 9,
          feedback: {
            5: S`That puts all five in level $1$, as bosons would.`,
            55: S`That uses one electron per level. Each level holds two spins.`,
            14: S`That counts each of three levels once. Two levels are full.`
          }
        },
        reveal: S`Fill $2 + 2 + 1$: $2\cdot1 + 2\cdot4 + 9 = 19\,E_1$. Exclusion raises the energy of a gas of fermions.`
      },
      {
        type: 'limits', id: 'apart',
        title: 'Far apart',
        question: S`Orbitals $a$ and $b$ sit on two atoms a meter apart and do not overlap. Does exchange change where you find a particle near $a$ and one near $b$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'No measurable change', correct: true, feedback: S`The cross term $a(x)b(x)$ vanishes everywhere.` },
            { text: 'Yes, density doubles', feedback: S`Doubling needs both products to be large at the same pair of points.` },
            { text: 'Yes, density vanishes', feedback: S`That is for equal positions, where the two orbitals must both be present.` }
          ]
        },
        reveal: S`Interference needs overlap. Far apart, the pair behaves like labeled particles for local measurements.`,
        tests: [
          { name: 'Normalization', result: S`$\Psi_\pm$ has norm $1$ only for orthogonal orbitals.` },
          { name: 'Same orbital', result: S`Fermion state is $0$, boson state is $a(1)a(2)$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Write the symmetric or antisymmetric state of two orbitals.',
          'Choose a spin part that makes an electron pair antisymmetric.',
          'Count fermion filling with one particle per complete state.'
        ]
      }
    ]
  });

  register('mean-field-criticality', {
    objective: S`Find the equilibrium order parameter of a mean-field free energy, its critical exponents, and its limits.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'cool',
        title: 'Cool the system down',
        body: S`The curve is a free energy $f$ against an order parameter $m$, such as magnetization. The state sits at the lowest point. Here $T = 6.5$ and no field.`,
        question: S`Cool to $T = 3$. What happens to the curve?`,
        figure: { widget: 'stat.phase-diagram', params: { kind: 'field', T: 6.5, h: 0 }, controls: [], readout: false },
        then: { set: { T: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It splits into two equal valleys', correct: true, feedback: S`The middle becomes a hill, with a valley on each side.` },
            { text: 'The single valley gets deeper', feedback: S`Below the critical temperature the curvature at $m = 0$ turns negative.` },
            { text: 'The valley slides to one side', feedback: S`With no field, the curve stays symmetric in $m$ and $-m$.` }
          ]
        },
        reveal: S`The two valleys are equally good. A real sample picks one of them, although the free energy treats both alike.`
      },
      {
        type: 'idea', id: 'model',
        title: 'Keep the lowest terms',
        body: S`Near the critical point $m$ is small. Symmetry allows only even powers:<br>$f = f_0 + \tfrac12 a(T - T_c)m^2 + \tfrac14 b m^4 - hm$, with $a, b > 0$.<br>Equilibrium is the global minimum. The figure has $a = 2$, $b = 1$, $T_c = 5$.`,
        figure: { widget: 'stat.phase-diagram', params: { kind: 'field', T: 3, h: 0 }, controls: ['T'], readout: true }
      },
      {
        type: 'discover', id: 'tilt',
        title: 'Remove one valley',
        body: S`At $T = 3$ there are two valleys. Drag the pink dot in the map of $T$ and $h$ to add a field.`,
        figure: { widget: 'stat.phase-diagram', params: { kind: 'field', T: 3, h: 0 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'alone' }, prompt: 'Keep the temperature at 4 or below and leave one valley.' },
        reveal: S`A field tilts the curve. A weak field keeps a second, higher valley. A strong field removes it, and the sign of $h$ chooses the side.`
      },
      {
        type: 'check', id: 'branch',
        title: 'Find the order',
        body: S`Use $a = 2$, $b = 1$, $T_c = 5$, and $h = 0$. The temperature is $T = 4.5$.`,
        question: S`What is the positive equilibrium value of $m$?`,
        answer: {
          kind: 'number', accept: [1], tolerance: 0, verify: () => Math.sqrt(2 * (5 - 4.5) / 1),
          feedback: {
            0: S`$m = 0$ is stationary, but below $T_c$ it is a maximum.`,
            0.707: S`Include $a = 2$: the value is $\sqrt{a(T_c - T)/b}$.`,
            1.414: S`Use $T_c - T = 0.5$, not $1$.`
          }
        },
        reveal: S`Stationarity gives $-m + m^3 = 0$, so $m = \pm 1$. The curvature there is positive.`
      },
      {
        type: 'derive', id: 'exponents',
        title: 'Order and response',
        body: S`Start from stationarity and write $t = T - T_c$.`,
        steps: [
          { tex: S`a t\, m + b m^3 = h`, why: S`Set the derivative of $f$ with respect to $m$ to zero.` },
          { ask: S`With $h = 0$ and $t < 0$, which nonzero $m$ solves this?`, tex: S`m = \pm\sqrt{-at/b}`, why: S`Divide by $m$. The square root grows from zero at $T_c$.` },
          { tex: S`\chi = \frac{\partial m}{\partial h} = \frac{1}{at + 3bm^2}`, why: S`Differentiate the equation with respect to $h$.` },
          { tex: S`\chi_{t > 0} = \frac{1}{at},\qquad \chi_{t < 0} = \frac{1}{2a|t|}`, why: S`Insert $m = 0$ above and $bm^2 = a|t|$ below.` }
        ]
      },
      {
        type: 'check', id: 'powers',
        title: 'Collect the exponents',
        question: 'Fill in the mean-field powers.',
        answer: {
          kind: 'slots',
          template: S`$m \propto |t|^{\,\text{ {0} }}$, $\chi \propto |t|^{\,\text{ {1} }}$. At the critical temperature, $m \propto h^{\,\text{ {2} }}$.`,
          tiles: [S`$1/2$`, S`$-1$`, S`$1/3$`, S`$2$`, S`$1$`],
          solution: [S`$1/2$`, S`$-1$`, S`$1/3$`],
          feedback: {
            '1:$1$': S`The response grows without bound as $t \to 0$, so the power is negative.`,
            '2:$1$': S`At $T_c$ the linear term vanishes. Then $bm^3 = h$.`,
            '0:$2$': S`$m^2$ is proportional to $|t|$, so $m$ is its square root.`
          }
        },
        reveal: S`These are $\beta = \tfrac12$, $\gamma = 1$, and $\delta = 3$. The exponent $\delta$ is written as $h \propto m^\delta$.`
      },
      {
        type: 'define', id: 'statement',
        title: 'The mean-field model',
        term: 'Landau mean-field free energy',
        symbol: S`$f(m) = f_0 + \tfrac12 a t\,m^2 + \tfrac14 b m^4 - hm$`,
        statement: S`The equilibrium order parameter is the global minimum of $f$ over uniform $m$.`,
        hypotheses: [S`$a > 0$ and $b > 0$, so the energy is bounded below.`, S`$m$ is small, so higher powers can be dropped.`, S`$m$ is the same everywhere: fluctuations are neglected.`]
      },
      {
        type: 'counterexample', id: 'metastable',
        title: 'Any valley will do?',
        claim: 'Every local minimum of the free energy is the equilibrium state.',
        body: S`At $T = 3$ and $h = 1$ the curve has two valleys.`,
        question: 'Which one is equilibrium?',
        figure: { widget: 'stat.phase-diagram', params: { kind: 'field', T: 3, h: 1 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Only the deeper valley', correct: true, feedback: S`The field favors $m$ with the same sign as $h$.` },
            { text: 'Both equally', feedback: S`The two depths differ when $h \ne 0$.` },
            { text: 'The hill between them', feedback: S`A hill is stationary and unstable.` }
          ]
        },
        reveal: S`The higher valley is metastable: it can last for a long time, yet it is not the lowest free energy.`,
        drops: S`The claim drops the word global. A local minimum need not be the lowest point.`
      },
      {
        type: 'check', id: 'critical-h',
        title: 'A small push at the point',
        body: S`Set $T = T_c$ with $b = 1$. A tiny field $h = 0.001$ is applied.`,
        question: S`Estimate the equilibrium $m$.`,
        answer: { kind: 'estimate', min: 0, max: 0.5, step: 0.005, value: 0.1, tolerance: 0.02, verify: () => Math.cbrt(0.001) },
        hint: S`Only $bm^3$ balances $h$.`,
        reveal: S`$m = h^{1/3} = 0.1$. A field of $0.001$ gives an order parameter a hundred times larger than a linear response with $\chi = 1$ would.`
      },
      {
        type: 'discover', id: 'jump',
        title: 'A jump instead of a split',
        body: S`This model has a negative $m^4$ term and a positive $m^6$ term. Lower the temperature and watch the valleys.`,
        figure: { widget: 'stat.phase-diagram', params: { kind: 'six', T: 7 }, controls: ['T'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'tie' }, prompt: 'Find the temperature where three valleys are equally deep.' },
        reveal: S`At the tie, the equilibrium $m$ can jump from $0$ to a nonzero value. This is a first-order transition. The quartic model above changes continuously.`
      },
      {
        type: 'limits', id: 'limits',
        title: 'Where the model breaks',
        question: S`What goes wrong if $b < 0$ and you keep nothing beyond $m^4$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'The energy has no lowest value', correct: true, feedback: S`For large $m$ the term $bm^4/4$ drives $f$ to $-\infty$.` },
            { text: 'Nothing changes', feedback: S`The sign of $b$ decides what happens at large $m$.` },
            { text: 'The temperature turns negative', feedback: S`$b$ does not affect $T$.` }
          ]
        },
        reveal: S`A stabilizing higher term, such as $m^6$, is then needed.`,
        tests: [
          { name: 'Fluctuations', result: S`With short-range forces they change the exponents near $T_c$ in fewer than four dimensions.` },
          { name: 'Finite size', result: S`A finite system has no sharp divergence.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find equilibrium as the global minimum, including with a field.',
          S`Read $\tfrac12$, $1$, and $3$ from the stationarity equation.`,
          'State the assumptions that make a mean-field result approximate.'
        ]
      }
    ]
  });

  register('ising-mean-field', {
    objective: S`Derive the self-consistency equation for interacting spins and test where mean field fails.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'melt',
        title: 'Melt an ordered lattice',
        body: S`Every spin points up, and neighbors prefer to agree. Raise the temperature, then run at least $100$ rounds.`,
        figure: { widget: 'stat.ising', params: { T: 1.5, h: 0, start: 'up', sweeps: 0 }, controls: ['sweeps', 'T'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'melt' }, prompt: S`Heat until the average $|m|$, the size of the magnetization, falls below $0.25$.` },
        reveal: S`Heat wins over agreement. The lattice has only $24$ by $24$ spins, so the change is rounded and has no sharp point.`
      },
      {
        type: 'idea', id: 'replace',
        title: 'Replace neighbors by their mean',
        body: S`The energy is $H = -J\sum_{\langle ij\rangle} s_is_j - h\sum_i s_i$, with $s_i = \pm1$, $J > 0$, and each pair counted once. Each spin has $z$ neighbors. Mean field replaces them by $m = \langle s\rangle$. One spin then sees an effective field $zJm + h$.`
      },
      {
        type: 'derive', id: 'self',
        title: 'Make it agree with itself',
        body: S`Treat one spin in the field $zJm + h$ at temperature $T$, with $\beta = 1/(k_BT)$.`,
        steps: [
          { tex: S`Z_1 = e^{\beta(zJm+h)} + e^{-\beta(zJm+h)}`, why: S`The spin has two states, weighted by the Boltzmann factor.` },
          { ask: 'What is the average of s?', tex: S`\langle s\rangle = \tanh\!\big[\beta(zJm+h)\big]`, why: S`Subtract the two weights and divide by $Z_1$.` },
          { tex: S`m = \tanh\!\big[\beta(zJm+h)\big]`, why: S`The assumed neighbor average must equal the computed average.` },
          { tex: S`k_BT_c = zJ`, why: S`At $h = 0$ and small $m$, $\tanh x \approx x$. A nonzero $m$ first appears when the slope $\beta zJ$ reaches $1$.` }
        ]
      },
      {
        type: 'discover', id: 'three',
        title: 'Look for crossings',
        body: S`The curve is $\tanh$, and the line is $m$ itself. Each crossing solves the equation. Temperature is in units of $zJ/k_B$.`,
        figure: { widget: 'stat.mean-field', params: { t: 1.3, h: 0, guess: 0.8 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'three' }, prompt: 'Cool until there are three crossings.' },
        reveal: S`Below $t = 1$ the curve is steeper than the line at the origin, so two new solutions appear. The solution $m = 0$ is then unstable.`
      },
      {
        type: 'check', id: 'iron',
        title: 'Put in numbers',
        body: S`A simple cubic lattice has $z = 6$. Take $J = 2$ meV and $k_B = 0.08617$ meV/K.`,
        question: S`What is the mean-field $T_c$, in kelvin?`,
        answer: {
          kind: 'number', accept: [139.3], tolerance: 0.5, unit: 'K', verify: () => 6 * 2 / 0.08617,
          feedback: {
            12: S`That is $k_BT_c$ in meV. Divide by $k_B$.`,
            23.21: S`That uses $J/k_B$. Multiply by the $6$ neighbors.`,
            69.6: S`Check $z$: a cubic lattice has six neighbors.`
          }
        },
        reveal: S`$T_c = zJ/k_B = 12/0.08617 \approx 139$ K.`
      },
      {
        type: 'predict', id: 'guess',
        title: 'Start against the field',
        body: S`A weak field $h = 0.05$, in units of $zJ$, points up. The staircase repeats $m \to \tanh\frac{m+h}{t}$ from a first guess of $-0.9$. Here $t = 1.3$.`,
        question: S`Cool to $t = 0.7$. Where does the staircase end?`,
        figure: { widget: 'stat.mean-field', params: { t: 1.3, h: 0.05, guess: -0.9 }, controls: [], readout: false },
        then: { set: { t: 0.7 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'At a negative value', correct: true, feedback: S`It ends near $-0.78$, opposite to the field.` },
            { text: 'At a positive value', feedback: S`That solution exists, near $0.86$. From $-0.9$ the staircase meets another stable solution first.` },
            { text: 'At zero', feedback: S`With a field, $m = 0$ solves nothing: $\tanh(h/t)$ is not $0$.` }
          ]
        },
        reveal: S`At low temperature and weak field, two solutions are stable, and the start decides between them. The negative one has the higher free energy, so it is metastable. Equilibrium is the positive one.`
      },
      {
        type: 'define', id: 'statement',
        title: 'Self-consistency',
        term: 'Mean-field equation of state',
        symbol: S`$m = \tanh\dfrac{zJm + h}{k_BT}$`,
        statement: S`The average spin of one site, computed in the mean field of its neighbors, must equal the neighbor average used to make that field.`,
        hypotheses: [S`Spins are classical, $s_i = \pm1$, on a regular lattice.`, S`The average $m$ is the same on every site.`, S`Correlations between fluctuations on different sites are neglected.`]
      },
      {
        type: 'counterexample', id: 'chain',
        title: 'Try a single line',
        claim: S`Mean field's $T_c = zJ/k_B$ marks a real transition for any lattice.`,
        body: S`A chain of spins has $z = 2$, so mean field predicts order below $k_BT = 2J$. The exact one-dimensional model can be solved.`,
        question: 'What does the exact solution show?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'No order at any temperature above zero', correct: true, feedback: S`One broken bond costs only $2J$ and splits the order anywhere along the chain.` },
            { text: 'Order below $k_BT = 2J$', feedback: S`That is the mean-field prediction under test.` },
            { text: 'Order below a slightly lower temperature', feedback: S`In one dimension thermal fluctuations destroy long-range order at every $T > 0$.` }
          ]
        },
        reveal: S`Fluctuations dominate in one dimension. Mean field improves as each spin has more neighbors.`,
        drops: S`The claim drops the condition that fluctuations are small. With two neighbors per spin they are large.`
      },
      {
        type: 'check', id: 'free-energy',
        title: 'Count pairs once',
        body: S`The mean-field free energy per spin corrects for counting each bond twice.`,
        question: 'Complete the formula.',
        answer: {
          kind: 'slots',
          template: S`$f =$ {0} $- k_BT\ln$ {1}`,
          tiles: [S`$\tfrac12 zJm^2$`, S`$2\cosh\beta(zJm+h)$`, S`$zJm^2$`, S`$\tanh\beta(zJm+h)$`],
          solution: [S`$\tfrac12 zJm^2$`, S`$2\cosh\beta(zJm+h)$`],
          feedback: {
            '0:$zJm^2$': S`Each bond is shared by two spins.`,
            '1:$\\tanh\\beta(zJm+h)$': S`The logarithm takes the partition function $Z_1$.`
          }
        },
        reveal: S`Setting $df/dm = 0$ returns $m = \tanh[\beta(zJm+h)]$. That confirms the factor $\tfrac12$.`
      },
      {
        type: 'limits', id: 'square',
        title: 'Against the exact square lattice',
        body: S`On the square lattice $z = 4$. The exact result for the infinite lattice is $k_BT_c \approx 2.27J$.`,
        question: S`By what factor is the mean-field value too high?`,
        answer: {
          kind: 'number', accept: [1.76], tolerance: 0.011, verify: () => 4 / (2 / Math.log(1 + Math.SQRT2)),
          feedback: {
            4: S`That is the mean-field value of $k_BT_c/J$. Divide it by the exact one.`,
            0.57: S`That is exact over mean field. Invert it.`,
            0.88: S`Use all $z = 4$ neighbors.`
          }
        },
        reveal: S`Mean field gives $k_BT_c = 4J$, and $4/2.27 \approx 1.76$. Ignoring fluctuations overstates the tendency to order.`,
        tests: [
          { name: 'No coupling', result: S`At $J = 0$ the equation is $m = \tanh(\beta h)$, exact for a single spin.` },
          { name: 'Strong field', result: S`As $h$ grows, $m \to 1$.` }
        ]
      },
      {
        type: 'check', id: 'response',
        title: 'Response above the point',
        body: S`Above $T_c$ the zero-field slope is $\chi = 1/(k_BT - zJ)$, with $h$ as an energy. Take $zJ = 10$ meV.`,
        question: S`How many times larger is $\chi$ at $k_BT = 11$ meV than at $12$ meV?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0, verify: () => (12 - 10) / (11 - 10),
          feedback: {
            0.5: S`Closer to $T_c$ the response is larger, not smaller.`,
            1.09: S`Use the distance from $T_c$, $k_BT - zJ$, not $k_BT$ alone.`
          }
        },
        reveal: S`The distances are $1$ and $2$ meV, so the ratio is $2$. This law is the Curie-Weiss law, with $\chi \propto 1/(T - T_c)$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Derive the self-consistency equation from one spin in an average field.',
          S`Find $T_c = zJ/k_B$ and read stability from the slope.`,
          'Say where mean field fails: few neighbors and strong fluctuations.'
        ]
      }
    ]
  });

})();
