/* Original enrichment layer for Landau Batch 3:
   landau-quantum-statistical (12), landau-advanced-quantum (7),
   landau-quantum-methods (4), landau-continuum-kinetics (9),
   landau-advanced-kinetics (5) = 37 topics.
   Idempotent via topic.__enrichedLandau3; preserves all existing authored content. */
(function () {
  if (!window.MATH_MODULES) return;
  const S = String.raw;

  function applyEnrichment(moduleId, topicId, data) {
    const mod = window.MATH_MODULES.find(m => m && m.id === moduleId);
    if (!mod || !Array.isArray(mod.topics)) return;
    const topic = mod.topics.find(t => t && t.id === topicId);
    if (!topic || topic.__enrichedLandau3) return;

    if (!topic.hook && data.hook) topic.hook = data.hook;
    if (!topic.definition && data.definition) topic.definition = data.definition;
    if ((!topic.formalDefinitions || !topic.formalDefinitions.length) && data.formalDefinitions) {
      topic.formalDefinitions = data.formalDefinitions;
    }
    if (!topic.stuckGuide && data.stuckGuide) topic.stuckGuide = data.stuckGuide;
    if (!topic.selfStudyGuide && data.selfStudyGuide) topic.selfStudyGuide = data.selfStudyGuide;
    if (!topic.universityWalkthrough && data.universityWalkthrough) topic.universityWalkthrough = data.universityWalkthrough;
    if (!topic.cliffhanger && data.cliffhanger) topic.cliffhanger = data.cliffhanger;

    if (Array.isArray(data.addExercises) && data.addExercises.length) {
      if (!Array.isArray(topic.exercises)) topic.exercises = [];
      const seen = new Set(topic.exercises.map(e => e && e.question));
      data.addExercises.forEach(ex => {
        if (ex && !seen.has(ex.question)) {
          topic.exercises.push(ex);
          seen.add(ex.question);
        }
      });
    }

    if (Array.isArray(data.addFreeResponse) && data.addFreeResponse.length) {
      if (!Array.isArray(topic.freeResponse)) topic.freeResponse = [];
      const seen = new Set(topic.freeResponse.map(e => e && e.question));
      data.addFreeResponse.forEach(fr => {
        if (fr && !seen.has(fr.question)) {
          topic.freeResponse.push(fr);
          seen.add(fr.question);
        }
      });
    }

    if ((!topic.strategySelect || !topic.strategySelect.length) && data.strategySelect) {
      topic.strategySelect = data.strategySelect;
    }
    if ((!topic.fadedExamples || !topic.fadedExamples.length) && data.fadedExamples) {
      topic.fadedExamples = data.fadedExamples;
    }
    if ((!topic.stepBuilder || !topic.stepBuilder.length) && data.stepBuilder) {
      topic.stepBuilder = data.stepBuilder;
    }
    if ((!topic.flashCards || !topic.flashCards.length) && data.flashCards) {
      topic.flashCards = data.flashCards;
    }

    topic.__enrichedLandau3 = true;
  }

  /* ============================================================
     MODULE 1: landau-quantum-statistical (12 topics)
     ============================================================ */

  applyEnrichment('landau-quantum-statistical', 'quantum-states-amplitudes', {
    hook: { html: S`<p>Two coherent paths each contribute probability $1/4$ individually to a detector port. Adding probabilities naively predicts $1/2$, yet an interferometer can register either $1$ or $0$ depending on the relative phase between the two amplitudes.</p>` },
    definition: { html: S`<p>A pure quantum state is a unit ray $|\psi\rangle$ in a complex Hilbert space $\mathcal{H}$. Expanded in an orthonormal basis $\{|n\rangle\}$, $|\psi\rangle=\sum_n c_n|n\rangle$ satisfies $\sum_n |c_n|^2=1$, and projective measurement yields outcome $n$ with dimensionless probability $P(n)=|c_n|^2$.</p>` },
    formalDefinitions: [
      { term: 'Born Rule (Discrete Basis)', symbol: S`P(n)=|\langle n|\psi\rangle|^2`, definition: S`Valid for normalized pure states ($\langle\psi|\psi\rangle=1$) and orthonormal basis states ($\langle m|n\rangle=\delta_{mn}$). Produces dimensionless probabilities summing to $1$.` },
      { term: 'Continuous Normalization', symbol: S`\int_{-\infty}^{\infty} |\psi(x)|^2\,dx = 1`, definition: S`For a one-dimensional nonrelativistic particle, $|\psi(x)|^2$ is a probability density with units of $\mathrm{m}^{-1}$. Probability of finding the particle in $[a,b]$ is $\int_a^b |\psi(x)|^2\,dx$.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify basis orthonormality before summing squared magnitudes.</li><li>Normalize by the square root of $\sum_n |a_n|^2$, never by the sum of components.</li><li>Determine whether alternative paths remain coherent (add amplitudes) or leave an ignored distinguishing record (use a mixed state).</li><li>Square the combined magnitude only at the end to extract a real probability in $[0,1]$.</li></ol>` },
    selfStudyGuide: {
      title: 'Quantum States and Amplitudes Study Notes',
      intro: 'Separate complex amplitude arithmetic from real probability rules.',
      cards: [
        { title: 'Core Task', content: S`Normalize discrete or continuous pure states, compute projective measurement probabilities, and evaluate two-path interference terms.` },
        { title: 'Method', content: S`Set $A=(\sum_n |a_n|^2)^{-1/2}$ for discrete states or $A=(\int |\phi(x)|^2\,dx)^{-1/2}$ for wavefunctions. For coherent alternatives $a$ and $b$, compute $|a+b|^2=|a|^2+|b|^2+2\operatorname{Re}(a^*b)$.` },
        { title: 'Contrasting / Limiting Case', content: S`A global phase factor $e^{i\phi}|\psi\rangle$ leaves every probability $|e^{i\phi}c_n|^2=|c_n|^2$ unchanged. When the relative phase equals $\pi/2$, the cross term $2\operatorname{Re}(a^*b)$ vanishes and probabilities add as $|a|^2+|b|^2$.` },
        { title: 'When This Method Fails', content: S`Adding amplitudes fails when paths become distinguishable through entanglement with an unobserved environment or detector record. Unnormalizable states such as the zero vector or ideal plane waves on $\mathbb{R}$ cannot directly feed the discrete Born rule.` }
      ]
    },
    universityWalkthrough: {
      title: 'Global Phase Versus Relative Phase in Interference',
      intro: 'Track which complex phases cancel in inner products and which alter detector rates.',
      sections: [
        { title: 'Core Argument', content: S`Write $|\psi\rangle=a|u\rangle+b|v\rangle$ with orthogonal unit vectors $|u\rangle,|v\rangle$. Projecting onto a rotated state $|w\rangle=(|u\rangle+|v\rangle)/\sqrt2$ yields $P(w)=\frac12|a+b|^2=\frac12(|a|^2+|b|^2+2\operatorname{Re}(a^*b))$.` },
        { title: 'Worked Transfer Chain', content: S`Multiply $|\psi\rangle$ by a global phase $e^{i\alpha}$. Then $(e^{i\alpha}a)^*(e^{i\alpha}b)=a^*b$, leaving $P(w)$ invariant. Now multiply only $b$ by $e^{i\pi}=-1$: the cross term flips sign from $+2\operatorname{Re}(a^*b)$ to $-2\operatorname{Re}(a^*b)$, shifting probability to the orthogonal port $(|u\rangle-|v\rangle)/\sqrt2$.` },
        { title: 'Check for Understanding', content: S`Take $a=b=1/\sqrt2$. In the original state, $P(w)=1$. After sending $b\to ib$, $a^*b=i/2$, whose real part vanishes, giving $P(w)=1/2$.` }
      ]
    },
    cliffhanger: {
      question: 'When a physical property is represented by a self-adjoint operator rather than a basis label, what sets the minimum spread between two incompatible observables?',
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'quantum-observables-uncertainty',
      label: 'Open Observables and Uncertainty'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A normalized state is $|\psi\rangle=(3|0\rangle+4i|1\rangle)/5$ in an orthonormal basis. Enter the probability of outcome $1$ as a decimal.`,
        accept: [0.64, '16/25'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.64',
        hint: S`<p>Compute the squared modulus of the complex coefficient $4i/5$.</p>`,
        explanation: S`$|4i/5|^2=16/25=0.64$. The imaginary unit contributes magnitude $1$, leaving a positive real probability.`,
        solution: S`$P(1)=|4i/5|^2=16/25=0.64$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`Two indistinguishable paths reach a single output port with amplitudes $1/2$ and $e^{i\phi}/2$, and no which-path record exists.`,
        options: [
          'Add the complex amplitudes first, then take the squared modulus',
          'Square each amplitude separately and add the resulting probabilities',
          'Multiply the two amplitudes together before squaring',
          'Drop the complex phase factor before adding'
        ],
        correctIndex: 0,
        explanation: S`Coherent indistinguishable alternatives interfere, so $P=|1/2+e^{i\phi}/2|^2=\cos^2(\phi/2)$.`,
        wrongExplanations: {
          1: S`Adding probabilities omits the interference term $\frac12\cos\phi$.`,
          2: 'Products describe sequential independent events, whereas these are parallel paths to one outcome.',
          3: S`Discarding relative phase forces constructive interference regardless of $\phi$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Normalize $|\psi\rangle=A(|0\rangle+2i|1\rangle+2|2\rangle)$ with $A>0$ in an orthonormal basis and find $P(1)$.`,
        steps: [
          { given: S`Sum the squared moduli of the unnormalized components: $|1|^2+|2i|^2+|2|^2=1+4+4=9$.` },
          { prompt: S`Enter the positive normalization constant $A$.`, accept: [0.3333, '1/3'], tolerance: 1e-3, placeholder: 'e.g. 1/3', explanation: S`$A^2\cdot 9=1\implies A=1/3$.`, wrongHint: S`Solve $9A^2=1$ for $A>0$.` },
          { prompt: S`Enter the probability $P(1)=|2iA|^2$.`, accept: [0.4444, '4/9'], tolerance: 1e-3, placeholder: 'e.g. 4/9', explanation: S`$|2i/3|^2=4/9\approx 0.4444$.`, wrongHint: S`Multiply $A$ by $|2i|=2$ and square.` }
        ],
        completionMessage: S`Normalized cleanly: $A=1/3$ and $P(1)=4/9$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the outcome probability for an unnormalized coherent superposition $|\tilde\psi\rangle=a|0\rangle+b|1\rangle$ measured in the $|+\rangle=(|0\rangle+|1\rangle)/\sqrt2$ basis.`,
        steps: [
          { content: S`Verify that $|0\rangle$ and $|1\rangle$ are orthonormal and compute $N=|a|^2+|b|^2>0$.` },
          { content: S`Form the normalized state $|\psi\rangle=(a|0\rangle+b|1\rangle)/\sqrt{N}$.` },
          { content: S`Project onto the measurement vector: $\langle +|\psi\rangle=(a+b)/\sqrt{2N}$.` },
          { content: S`Take the squared modulus to obtain $P(+)=|a+b|^2/(2N)$.` }
        ],
        explanation: S`Normalization, projection, and squaring must proceed in that order to preserve relative phase and total probability.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the Born rule for a normalized state $|\psi\rangle$ and orthonormal basis state $|n\rangle$?`, back: S`$P(n)=|\langle n|\psi\rangle|^2$, a dimensionless probability between $0$ and $1$ summing to $1$ over the complete basis.` },
      { type: 'why', front: S`Why does global phase vanish while relative phase changes measurement statistics?`, back: S`Multiplying the whole state by $e^{i\phi}$ multiplies every inner product by $e^{i\phi}$, which cancels in $|\langle m|\psi\rangle|^2$. A relative phase modifies the cross term $2\operatorname{Re}(a^*b)$.` },
      { type: 'how', front: S`How do you compute the probability of finding a continuous 1D particle in $[a,b]$?`, back: S`Ensure $\int_{-\infty}^\infty |\psi(x)|^2\,dx=1$, then integrate the density: $P=\int_a^b |\psi(x)|^2\,dx$.` }
    ]
  });

  applyEnrichment('landau-quantum-statistical', 'quantum-observables-uncertainty', {
    hook: { html: S`<p>Prepare identical copies of a spin state and measure $S_z$ repeatedly: every single trial returns $+\hbar/2$ or $-\hbar/2$. Yet the expectation value $\langle S_z\rangle$ can equal $0$, a value that never appears in any individual readout.</p>` },
    definition: { html: S`<p>An observable is a self-adjoint operator $A$ on a Hilbert space $\mathcal{H}$. For a normalized state $|\psi\rangle$ in the operator domain, its ensemble mean is $\langle A\rangle=\langle\psi|A|\psi\rangle$ and its variance is $(\Delta A)^2=\langle A^2\rangle-\langle A\rangle^2\ge 0$, carrying the units of $A$ and $A^2$ respectively.</p>` },
    formalDefinitions: [
      { term: 'Robertson Uncertainty Relation', symbol: S`\Delta A\,\Delta B \ge \tfrac12 |\langle [A,B]\rangle|`, definition: S`Holds for self-adjoint operators $A,B$ when $|\psi\rangle$ lies in the domains of $AB$ and $BA$. Bounds the product of preparation standard deviations.` },
      { term: 'Canonical Commutation Relation', symbol: S`[x,p] = i\hbar`, definition: S`For 1D position ($x$ in m) and momentum ($p$ in $\mathrm{kg\,m/s}$), with reduced Planck constant $\hbar\approx 1.055\times 10^{-34}\,\mathrm{J\,s}$, implies $\Delta x\,\Delta p\ge \hbar/2$.` }
    ],
    stuckGuide: { html: S`<ol><li>Check normalization before evaluating $\langle\psi|A|\psi\rangle$.</li><li>Separate single-trial eigenvalues from the probability-weighted mean $\langle A\rangle$.</li><li>Compute $\langle A^2\rangle$ by squaring the eigenvalues before weighting by probabilities, never by squaring $\langle A\rangle$.</li><li>Verify domain assumptions before applying commutator uncertainty bounds.</li></ol>` },
    selfStudyGuide: {
      title: 'Observables and Uncertainty Study Notes',
      intro: 'Treat quantum uncertainty as a property of an identically prepared ensemble.',
      cards: [
        { title: 'Core Task', content: S`Compute expectation values, variances, and commutator lower bounds for discrete and continuous observables.` },
        { title: 'Method', content: S`Use $\langle A\rangle=\sum_j a_j P(a_j)$ and $\langle A^2\rangle=\sum_j a_j^2 P(a_j)$, then compute $\Delta A=\sqrt{\langle A^2\rangle-\langle A\rangle^2}$. Evaluate $[A,B]\psi=(AB-BA)\psi$ on a test function.` },
        { title: 'Contrasting / Limiting Case', content: S`If $|\psi\rangle$ is an eigenstate of $A$, then $\Delta A=0$. If two self-adjoint operators share a complete eigenbasis, $[A,B]=0$ and compatible eigenstates attain $\Delta A=\Delta B=0$ simultaneously.` },
        { title: 'When This Method Fails', content: S`The Robertson bound becomes trivial ($0\ge 0$) when $\langle [A,B]\rangle=0$, even when $A$ and $B$ do not commute. Unbounded operators require domain checks so boundary terms do not spoil self-adjointness.` }
      ]
    },
    universityWalkthrough: {
      title: 'Zero Variance Characterizes Eigenstates',
      intro: 'Connect the variance formula to operator geometry in Hilbert space.',
      sections: [
        { title: 'Core Argument', content: S`Define the shifted operator $\delta A = A-\langle A\rangle I$, which is self-adjoint whenever $A$ is. Then $(\Delta A)^2=\langle\psi|(\delta A)^2|\psi\rangle=\|\delta A|\psi\rangle\|^2\ge 0$.` },
        { title: 'Worked Transfer Chain', content: S`Because a Hilbert-space norm vanishes strictly for the zero vector, $\Delta A=0$ holds if and only if $(A-\langle A\rangle I)|\psi\rangle=0$, meaning $|\psi\rangle$ is an eigenstate with eigenvalue $\langle A\rangle$. Applying Cauchy–Schwarz to $\|\delta A|\psi\rangle\|\,\|\delta B|\psi\rangle\|$ immediately produces $\Delta A\,\Delta B\ge \frac12|\langle [A,B]\rangle|$.` },
        { title: 'Check for Understanding', content: S`Suppose $A$ returns $+1$ with probability $1/2$ and $-1$ with probability $1/2$. Then $\langle A\rangle=0$, $\langle A^2\rangle=1$, and $\Delta A=1>0$, confirming that $|\psi\rangle$ is a superposition rather than an eigenstate of $A$.` }
      ]
    },
    cliffhanger: {
      question: 'Once an energy operator is known, what differential equation governs how relative phases rotate between its eigenstates over time?',
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'quantum-dynamics',
      label: 'Open Schrödinger Evolution'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`An observable yields $+2$ with probability $1/4$ and $-2$ with probability $3/4$. Enter its variance $(\Delta A)^2$.`,
        accept: [3],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Compute $\langle A\rangle$ and $\langle A^2\rangle$, then evaluate $\langle A^2\rangle-\langle A\rangle^2$.</p>`,
        explanation: S`$\langle A\rangle=2(1/4)-2(3/4)=-1$ and $\langle A^2\rangle=4$, so $(\Delta A)^2=4-(-1)^2=3$.`,
        solution: S`$\langle A^2\rangle-\langle A\rangle^2=4-1=3$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You are given a state $|\psi\rangle$ and an operator $A$ with known orthonormal eigenbasis $\{|a_j\rangle\}$ and eigenvalues $a_j$. You need $\Delta A$.`,
        options: [
          S`Expand $|\psi\rangle$ in $\{|a_j\rangle\}$, compute $\langle A\rangle$ and $\langle A^2\rangle$ from $|c_j|^2$, then take $\sqrt{\langle A^2\rangle-\langle A\rangle^2}$`,
          'Subtract the smallest eigenvalue from the largest and divide by two',
          S`Square the expectation value $\langle A\rangle$ and take its square root`,
          S`Use the Heisenberg bound $\hbar/(2\Delta B)$ as an equality`
        ],
        correctIndex: 0,
        explanation: S`Eigenbasis expansion turns operator expectations into weighted sums over outcome probabilities.`,
        wrongExplanations: {
          1: 'Range divided by two ignores the state probabilities.',
          2: S`That yields $|\langle A\rangle|$, omitting the spread across outcomes.`,
          3: S`The uncertainty relation is an inequality, and it requires the commutator and $\Delta B$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`An observable takes values $0$, $2$, and $4$ with probabilities $1/2$, $1/4$, and $1/4$. Find its mean and variance.`,
        steps: [
          { given: S`Confirm normalization: $1/2+1/4+1/4=1$.` },
          { prompt: S`Enter the expectation value $\langle A\rangle$.`, accept: [1.5, '3/2'], tolerance: 1e-6, placeholder: 'e.g. 1.5', explanation: S`$\langle A\rangle=0(1/2)+2(1/4)+4(1/4)=1.5$.`, wrongHint: 'Weight each outcome by its probability and sum.' },
          { given: S`Compute the second moment: $\langle A^2\rangle=0^2(1/2)+2^2(1/4)+4^2(1/4)=0+1+4=5$.` },
          { prompt: S`Enter the variance $(\Delta A)^2=\langle A^2\rangle-\langle A\rangle^2$.`, accept: [2.75, '11/4'], tolerance: 1e-6, placeholder: 'e.g. 2.75', explanation: S`$5-(1.5)^2=5-2.25=2.75$.`, wrongHint: S`Subtract $1.5^2$ from $5$.` }
        ],
        completionMessage: S`Complete: $\langle A\rangle=1.5$ and $(\Delta A)^2=2.75$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive $\Delta x\,\Delta p\ge \hbar/2$ from the Robertson uncertainty relation.`,
        steps: [
          { content: S`Verify that the normalized state lies in the domains of $xp$ and $px$.` },
          { content: S`Apply $[x,p]\psi=x(-i\hbar\psi')-(-i\hbar)(x\psi)'=i\hbar\psi$ to identify $[x,p]=i\hbar I$.` },
          { content: S`Evaluate $|\langle[x,p]\rangle|=|i\hbar\langle\psi|\psi\rangle|=\hbar$.` },
          { content: S`Substitute into $\Delta A\,\Delta B\ge\frac12|\langle[A,B]\rangle|$ to obtain $\Delta x\,\Delta p\ge\hbar/2$.` }
        ],
        explanation: S`Domain validity, commutator action, normalization, and the general inequality establish the canonical bound.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the variance $(\Delta A)^2$ of an observable $A$ in a normalized state $|\psi\rangle$?`, back: S`$(\Delta A)^2=\langle A^2\rangle-\langle A\rangle^2=\|(A-\langle A\rangle I)|\psi\rangle\|^2\ge 0$.` },
      { type: 'why', front: S`Why does $\Delta x\,\Delta p\ge\hbar/2$ apply to preparation statistics?`, back: S`It relates the standard deviations across repeated identically prepared copies of $|\psi\rangle$ rather than prescribing the disturbance of a single measurement.` },
      { type: 'how', front: S`How do you compute $[x,p]$ in the position representation?`, back: S`Act on a smooth test function $\psi(x)$: $(x(-i\hbar\partial_x)-(-i\hbar\partial_x)x)\psi(x)=i\hbar\psi(x)$, yielding $[x,p]=i\hbar$.` }
    ]
  });

  applyEnrichment('landau-quantum-statistical', 'quantum-dynamics', {
    hook: { html: S`<p>Shifting every energy level by the same constant $V_0$ changes the time phase of every eigenstate, yet zero observable probabilities move. Physical clocks tick at frequencies set strictly by energy differences divided by $\hbar$.</p>` },
    definition: { html: S`<p>Closed nonrelativistic quantum evolution satisfies $i\hbar\partial_t|\psi(t)\rangle=H|\psi(t)\rangle$. For a time-independent self-adjoint Hamiltonian $H$, the unitary propagator $U(t)=e^{-iHt/\hbar}$ preserves inner products, norms, and transition probabilities.</p>` },
    formalDefinitions: [
      { term: 'Stationary-State Expansion', symbol: S`|\psi(t)\rangle = \sum_n c_n e^{-iE_nt/\hbar}|n\rangle`, definition: S`Valid for time-independent $H$ with discrete eigenbasis $H|n\rangle=E_n|n\rangle$ and initial coefficients $c_n=\langle n|\psi(0)\rangle$. Units of $E_nt/\hbar$ are dimensionless radians.` },
      { term: 'Nonrelativistic 1D Hamiltonian', symbol: S`H = -\frac{\hbar^2}{2m}\frac{\partial^2}{\partial x^2}+V(x)`, definition: S`Applies to a single particle of mass $m>0$ at speeds much smaller than $c$, with domain and boundary conditions ensuring self-adjointness.` }
    ],
    stuckGuide: { html: S`<ol><li>Check whether $H$ depends on time before writing $e^{-iHt/\hbar}$.</li><li>Expand $|\psi(0)\rangle$ in the eigenbasis of $H$, never in an incompatible basis.</li><li>Attach $e^{-iE_nt/\hbar}$ separately to each energy eigencomponent.</li><li>Project onto the target observable basis at time $t$ and square the magnitude.</li></ol>` },
    selfStudyGuide: {
      title: 'Schrödinger Evolution Study Notes',
      intro: 'Diagonalize the generator first, then propagate phases component by component.',
      cards: [
        { title: 'Core Task', content: S`Evolve discrete superpositions under time-independent Hamiltonians and compute oscillating probabilities for observables that do not commute with $H$.` },
        { title: 'Method', content: S`Find $H|n\rangle=E_n|n\rangle$, project $|\psi(0)\rangle$ to obtain $c_n$, propagate $c_n(t)=c_n e^{-iE_nt/\hbar}$, and evaluate $\langle\phi|\psi(t)\rangle$.` },
        { title: 'Contrasting / Limiting Case', content: S`For a single energy eigenstate $|\psi(0)\rangle=|n\rangle$, every time-independent observable $A$ has constant probabilities because $e^{-iE_nt/\hbar}$ is a global phase. Adding a constant $V_0I$ to $H$ shifts all phases identically.` },
        { title: 'When This Method Fails', content: S`Simple exponential propagation $e^{-iHt/\hbar}$ fails when $H(t)$ varies with time and fails to commute with itself at different times; time-ordered evolution is required instead. Open systems exchanging energy with a bath evolve non-unitarily.` }
      ]
    },
    universityWalkthrough: {
      title: 'Two-Level Rabi Beats from Energy Splitting',
      intro: 'Show explicitly how energy differences control oscillation frequency.',
      sections: [
        { title: 'Core Argument', content: S`Let $|\psi(0)\rangle=(|0\rangle+|1\rangle)/\sqrt2$ with $H|0\rangle=E_0|0\rangle$ and $H|1\rangle=E_1|1\rangle$. At time $t$, factoring out $e^{-iE_0t/\hbar}$ yields $|\psi(t)\rangle=e^{-iE_0t/\hbar}(|0\rangle+e^{-i\Delta E t/\hbar}|1\rangle)/\sqrt2$, where $\Delta E=E_1-E_0$.` },
        { title: 'Worked Transfer Chain', content: S`Project onto $|+x\rangle=(|0\rangle+|1\rangle)/\sqrt2$: $\langle +x|\psi(t)\rangle=e^{-iE_0t/\hbar}(1+e^{-i\Delta E t/\hbar})/2$. Taking the squared modulus gives $P(+x,t)=\frac12(1+\cos(\Delta E t/\hbar))=\cos^2(\Delta E t/(2\hbar))$.` },
        { title: 'Check for Understanding', content: S`The probability returns to $1$ whenever $\Delta E t/\hbar=2\pi k$ for integer $k$. Thus the full oscillation period is $T=2\pi\hbar/|\Delta E|$, independent of any uniform energy offset.` }
      ]
    },
    cliffhanger: {
      question: S`When a particle is trapped between impenetrable walls rather than moving freely, what selects the discrete allowed energies $E_n$?`,
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'quantum-bound-states',
      label: 'Open Quantized Bound States'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`In units $\hbar=1$, a two-level system has $E_0=1$, $E_1=4$, and initial state $(|0\rangle+|1\rangle)/\sqrt2$. Enter the probability of finding $|+x\rangle=(|0\rangle+|1\rangle)/\sqrt2$ at $t=\pi/3$.`,
        accept: [0],
        tolerance: 1e-6,
        placeholder: 'Enter a number',
        hint: S`<p>Compute the relative phase $\Delta E\cdot t/\hbar$ and evaluate $\cos^2(\Delta E\cdot t/(2\hbar))$.</p>`,
        explanation: S`$\Delta E=3$, so at $t=\pi/3$ the relative phase is $3(\pi/3)=\pi$, making the state orthogonal to $|+x\rangle$ with probability $0$.`,
        solution: S`$P(+x)=\cos^2(3(\pi/3)/2)=\cos^2(\pi/2)=0$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A particle starts in a superposition of two energy eigenstates of a static Hamiltonian, and you want the oscillation frequency of $\langle x\rangle(t)$.`,
        options: [
          S`Multiply each eigenstate by $e^{-iE_nt/\hbar}$ and read the angular frequency from $|E_1-E_0|/\hbar$`,
          S`Apply $e^{-iHt/\hbar}$ directly to the operator $x$ using its eigenvalues`,
          S`Divide the average energy $(E_0+E_1)/2$ by $\hbar$`,
          S`Set the frequency equal to $E_0/\hbar$ because the ground state sets the clock`
        ],
        correctIndex: 0,
        explanation: S`Cross terms in $\langle\psi(t)|x|\psi(t)\rangle$ carry factors $e^{\pm i(E_1-E_0)t/\hbar}$, oscillating at $|E_1-E_0|/\hbar$.`,
        wrongExplanations: {
          1: S`Position operators do not generally commute with $H$, so position eigenvalues do not evolve by simple phase factors.`,
          2: 'The average energy enters only as a common global phase that cancels in expectations.',
          3: 'A single energy level contributes only a global phase.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`In units $\hbar=1$, a system starts in $(|0\rangle+|1\rangle)/\sqrt2$ with $E_0=2$ and $E_1=6$. Find the relative-phase angular frequency $\omega$ and its period $T$.`,
        steps: [
          { given: S`The relative factor is $e^{-i(E_1-E_0)t/\hbar}=e^{-i\omega t}$.` },
          { prompt: S`Enter the angular frequency $\omega=|E_1-E_0|/\hbar$.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$\omega=(6-2)/1=4$.`, wrongHint: S`Subtract $E_0$ from $E_1$ and divide by $\hbar=1$.` },
          { prompt: S`The full period is $T=2\pi/\omega=c\pi$. Enter $c$.`, accept: [0.5, '1/2'], tolerance: 1e-6, placeholder: 'e.g. 0.5', explanation: S`$T=2\pi/4=\pi/2$, so $c=1/2$.`, wrongHint: S`Divide $2$ by $\omega=4$.` }
        ],
        completionMessage: S`Verified: $\omega=4$ and $T=\pi/2$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute $|\psi(t)\rangle$ for a time-independent self-adjoint Hamiltonian $H$.`,
        steps: [
          { content: S`Solve the eigenvalue equation $H|n\rangle=E_n|n\rangle$ subject to the system boundary conditions.` },
          { content: S`Expand the initial state as $|\psi(0)\rangle=\sum_n c_n|n\rangle$ with $c_n=\langle n|\psi(0)\rangle$.` },
          { content: S`Multiply each coefficient by its stationary phase factor $e^{-iE_nt/\hbar}$.` },
          { content: S`Reassemble $|\psi(t)\rangle=\sum_n c_n e^{-iE_nt/\hbar}|n\rangle$ and verify unit norm.` }
        ],
        explanation: S`Solving the static spectrum turns the PDE into independent phase rotations.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What does unitarity of $U(t)=e^{-iHt/\hbar}$ guarantee?`, back: S`$U^\dagger(t)U(t)=I$, preserving all inner products, state norms, and total probability across time.` },
      { type: 'why', front: S`Why are energy eigenstates called stationary states?`, back: S`Under time evolution they acquire only a global phase $e^{-iE_nt/\hbar}$, leaving all probabilities of time-independent observables constant.` },
      { type: 'how', front: S`How do you determine whether $\langle A\rangle(t)$ oscillates for a closed system?`, back: S`Expand $|\psi(0)\rangle$ in energy eigenstates; oscillation requires nonzero amplitude on at least two distinct energies connected by a nonzero matrix element $\langle m|A|n\rangle$.` }
    ]
  });

  applyEnrichment('landau-quantum-statistical', 'quantum-bound-states', {
    hook: { html: S`<p>Inside a one-dimensional box of width $L$ with zero potential, the local Schrödinger equation $-\hbar^2\psi''/(2m)=E\psi$ permits every positive energy. Imposing $\psi(0)=\psi(L)=0$ eliminates almost all of them, leaving a discrete ladder scaling as $n^2$.</p>` },
    definition: { html: S`<p>For a particle of mass $m>0$ confined to $0< x< L$ by impenetrable walls, the stationary states are $\psi_n(x)=\sqrt{2/L}\sin(n\pi x/L)$ with discrete energies $E_n=n^2\pi^2\hbar^2/(2mL^2)$ for integers $n=1,2,3,\ldots$. The wavefunctions have units of $\mathrm{m}^{-1/2}$.</p>` },
    formalDefinitions: [
      { term: 'Infinite Well Quantization', symbol: S`k_n L = n\pi \quad (n=1,2,3,\ldots)`, definition: S`Arises from $\psi(0)=0$ eliminating cosine terms and $\psi(L)=0$ fixing $k_n=\sqrt{2mE_n}/\hbar$. Excludes $n=0$ because $\sin(0)\equiv 0$ cannot be normalized.` },
      { term: 'Well Energy Scaling', symbol: S`E_n = \frac{n^2\pi^2\hbar^2}{2mL^2}`, definition: S`Scales as $n^2$, $m^{-1}$, and $L^{-2}$. Requires infinite wall barriers; finite wells lower energies due to exponential penetration into classically forbidden regions.` }
    ],
    stuckGuide: { html: S`<ol><li>Write the general interior solution $A\sin(kx)+B\cos(kx)$ with $k=\sqrt{2mE}/\hbar$.</li><li>Apply boundary conditions at both walls before normalizing.</li><li>Discard $n=0$ because the zero wavefunction has zero norm.</li><li>Check scaling ($E_n\propto n^2/(mL^2)$) before performing numerical substitution.</li></ol>` },
    selfStudyGuide: {
      title: 'Bound States and Boundary Conditions Study Notes',
      intro: 'Treat quantization as a boundary-value consequence of the differential equation.',
      cards: [
        { title: 'Core Task', content: S`Derive allowed wavefunctions and energies for an infinite well, normalize them, and compare energy gaps under changes of $n$, $m$, or $L$.` },
        { title: 'Method', content: S`Impose $\psi(0)=\psi(L)=0$ to obtain $k_n=n\pi/L$, compute $E_n=\hbar^2k_n^2/(2m)$, and normalize via $\int_0^L\sin^2(n\pi x/L)\,dx=L/2$.` },
        { title: 'Contrasting / Limiting Case', content: S`As $L\to\infty$, the level spacing $E_{n+1}-E_n=(2n+1)E_1$ shrinks as $1/L^2$, approaching the free-particle continuum. Higher $n$ yields $n-1$ interior nodes.` },
        { title: 'When This Method Fails', content: S`The $\psi=0$ wall condition fails for finite potential wells, where both $\psi$ and $\psi'$ must be continuous across the boundary and the wave penetrates into the barrier. Relativistic confinement requires a different wave equation.` }
      ]
    },
    universityWalkthrough: {
      title: 'Zero-Point Energy from Confinement',
      intro: 'Link the positive ground energy both to boundary conditions and to uncertainty.',
      sections: [
        { title: 'Core Argument', content: S`Setting $E=0$ yields $\psi''=0$, whose general solution $\psi(x)=ax+b$ satisfies $\psi(0)=\psi(L)=0$ only when $a=b=0$. Thus no nonzero normalized $E=0$ state exists.` },
        { title: 'Worked Transfer Chain', content: S`For $E>0$, $\psi(x)=A\sin(kx)+B\cos(kx)$ requires $B=0$ at $x=0$ and $\sin(kL)=0$ at $x=L$. The smallest positive solution is $k_1=\pi/L$, giving $E_1=\pi^2\hbar^2/(2mL^2)$ and $\Delta p\sim \hbar/L$ consistent with $\Delta x\Delta p\ge \hbar/2$.` },
        { title: 'Check for Understanding', content: S`Double $L$ while holding $m$ and $n$ fixed. The allowed wavevector halves ($k_n\to k_n/2$), so $E_n\propto k_n^2$ falls to one quarter of its original value.` }
      ]
    },
    cliffhanger: {
      question: S`What happens when a quantum state lives in an abstract two-dimensional complex space with no spatial coordinate $x$ at all?`,
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'quantum-spin',
      label: 'Open Spin and Entanglement'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`An infinite square well has ground-state energy $E_1=2\,\mathrm{eV}$. Enter the energy gap $E_3-E_2$ in eV.`,
        accept: [10],
        tolerance: 0,
        placeholder: 'Enter eV',
        hint: S`<p>Use $E_n=n^2E_1$ to compute $E_3$ and $E_2$.</p>`,
        explanation: S`$E_3=9(2)=18\,\mathrm{eV}$ and $E_2=4(2)=8\,\mathrm{eV}$, so $E_3-E_2=10\,\mathrm{eV}$.`,
        solution: S`$(3^2-2^2)E_1=5(2)=10\,\mathrm{eV}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need to compare the ground-state energy of a muon ($m_\mu\approx 207 m_e$) and an electron in two identical infinite wells of width $L$.`,
        options: [
          S`Use the scaling relation $E_1\propto 1/(mL^2)$ directly without plugging in $\hbar$ or $\pi$`,
          'Solve the full second-order ODE numerically from scratch for each mass',
          S`Assume $E_1$ is independent of mass because $\psi_1(x)$ does not contain $m$`,
          S`Multiply $E_1$ by $207$ for the muon`
        ],
        correctIndex: 0,
        explanation: S`Identical geometry cancels $\pi^2\hbar^2/(2L^2)$, immediately giving $E_{1,\mu}=E_{1,e}/207$.`,
        wrongExplanations: {
          1: 'Numerical solution is unnecessary when an exact scaling ratio applies.',
          2: S`The wavefunction shape is independent of $m$, while the kinetic energy eigenvalue contains $1/m$.`,
          3: 'Mass sits in the denominator, so the heavier particle has the lower energy.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`An infinite well spans $0< x<2\,\mathrm{nm}$. For the $n=2$ eigenstate $\psi_2(x)=A\sin(\pi x)$ (with $x$ in nm), find $A$ and $P(0< x<1\,\mathrm{nm})$.`,
        steps: [
          { given: S`Check boundary conditions: $\sin(0)=0$ and $\sin(2\pi)=0$.` },
          { given: S`Evaluate the integral: $\int_0^2 \sin^2(\pi x)\,dx=L/2=1\,\mathrm{nm}$.` },
          { prompt: S`Enter the positive normalization constant $A$ in $\mathrm{nm}^{-1/2}$.`, accept: [1], tolerance: 0, placeholder: 'Number', explanation: S`$A^2\cdot 1=1\implies A=1\,\mathrm{nm}^{-1/2}$.`, wrongHint: S`Use $A=\sqrt{2/L}$ with $L=2$.` },
          { prompt: S`Enter the probability $P(0< x<1\,\mathrm{nm})$ of finding the particle in the left half.`, accept: [0.5, '1/2'], tolerance: 1e-6, placeholder: 'e.g. 0.5', explanation: S`$|\psi_2(x)|^2$ is symmetric around $x=1\,\mathrm{nm}$, so half the total probability lies in $(0,1)$.`, wrongHint: S`Integrate $\sin^2(\pi x)$ from $0$ to $1$.` }
        ],
        completionMessage: S`Verified: $A=1\,\mathrm{nm}^{-1/2}$ and $P(0< x<1)=1/2$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive the energy eigenvalues of an infinite square well on $[0,L]$.`,
        steps: [
          { content: S`Write the general solution $\psi(x)=A\sin(kx)+B\cos(kx)$ inside $0< x< L$ with $k=\sqrt{2mE}/\hbar$.` },
          { content: S`Enforce $\psi(0)=0$ to eliminate the cosine term ($B=0$).` },
          { content: S`Enforce $\psi(L)=0$ for nonzero $A$ to obtain $k_n=n\pi/L$ with $n=1,2,3,\ldots$.` },
          { content: S`Substitute $k_n$ into $E_n=\hbar^2k_n^2/(2m)$ to get $E_n=n^2\pi^2\hbar^2/(2mL^2)$.` }
        ],
        explanation: S`Both wall conditions select the discrete wavevectors before the energy formula is inverted.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`Write the normalized eigenfunctions and energies of a 1D infinite well of width $L$.`, back: S`$\psi_n(x)=\sqrt{2/L}\sin(n\pi x/L)$ and $E_n=n^2\pi^2\hbar^2/(2mL^2)$ for $n=1,2,\ldots$.` },
      { type: 'why', front: S`Why is $n=0$ excluded from the infinite-well spectrum?`, back: S`Setting $n=0$ makes $\psi(x)\equiv 0$, which cannot satisfy $\int_0^L|\psi|^2\,dx=1$.` },
      { type: 'how', front: S`How does the infinite-well energy change if $L$ doubles and $m$ stays fixed?`, back: S`Because $E_n\propto L^{-2}$, doubling $L$ multiplies every energy level by $1/4$.` }
    ]
  });

  applyEnrichment('landau-quantum-statistical', 'quantum-spin', {
    hook: { html: S`<p>Prepare a beam of spins strictly in $|+z\rangle$. Measure $S_x$, discard $-x$, and immediately measure $S_z$ again: half the surviving spins flip to $|-z\rangle$, showing that the intermediate $x$-measurement erased the definite $z$-preparation.</p>` },
    definition: { html: S`<p>A spin-$1/2$ particle resides in a two-dimensional complex Hilbert space $\mathbb{C}^2$ with spin operators $S_i=(\hbar/2)\sigma_i$ ($i=x,y,z$), where $\sigma_i$ are the Hermitian, unitary Pauli matrices satisfying $[\sigma_x,\sigma_y]=2i\sigma_z$ cyclically.</p>` },
    formalDefinitions: [
      { term: 'x-Basis in the z-Basis', symbol: S`|\pm x\rangle = \frac{|+z\rangle \pm |-z\rangle}{\sqrt2}`, definition: S`Normalized eigenvectors of $S_x$ with eigenvalues $\pm\hbar/2$. Demonstrates unitary basis change preserving inner products.` },
      { term: 'Two-Spin Singlet State', symbol: S`|\Psi^-\rangle = \frac{|+z,-z\rangle - |-z,+z\rangle}{\sqrt2}`, definition: S`Antisymmetric entangled state in $\mathbb{C}^2\otimes\mathbb{C}^2$. Cannot be factored as $|\psi_1\rangle\otimes|\psi_2\rangle$; yields opposite outcomes along every shared spin axis.` }
    ],
    stuckGuide: { html: S`<ol><li>Specify the exact measurement basis before squaring any amplitude.</li><li>Expand the current state in the target eigenbasis using $\langle\text{target}|\text{state}\rangle$.</li><li>For sequential measurements, distinguish conditional probability (given the previous outcome) from joint probability (product of branch probabilities).</li><li>For two-particle states, check whether the joint state factors before treating particles as independent.</li></ol>` },
    selfStudyGuide: {
      title: 'Spin, Basis Changes, and Entanglement Study Notes',
      intro: 'Track basis rotations and post-measurement updates explicitly.',
      cards: [
        { title: 'Core Task', content: S`Compute outcome probabilities in rotated spin bases, analyze successive incompatible spin measurements, and calculate joint versus marginal probabilities for entangled pairs.` },
        { title: 'Method', content: S`Use $P(b|a)=|\langle b|a\rangle|^2$ for ideal projective spin readouts. For a two-spin state, sum joint probabilities over the unobserved partner to obtain marginals.` },
        { title: 'Contrasting / Limiting Case', content: S`A product state $|+z\rangle\otimes|+z\rangle$ has independent outcomes ($P(+,+)=P(+)P(+)=1$). The singlet $|\Psi^-\rangle$ has $P(+,+)=0$ along the same axis yet marginal $P_1(+)=1/2$.` },
        { title: 'When This Method Fails', content: S`Treating each particle in an entangled pair as holding its own pure state vector fails to predict joint correlations. Measuring an intermediate component without recording or conditioning changes the final distribution from coherent evolution to an incoherent mixture.` }
      ]
    },
    universityWalkthrough: {
      title: 'Marginal Randomness Inside Perfect Correlation',
      intro: 'Separate single-subsystem statistics from joint two-spin probabilities.',
      sections: [
        { title: 'Core Argument', content: S`In $|\Psi^-\rangle=(|+z,-z\rangle-|-z,+z\rangle)/\sqrt2$, the four $z$-basis joint probabilities are $P(+,+)=0$, $P(-,-)=0$, $P(+,-)=1/2$, and $P(-,+)=1/2$.` },
        { title: 'Worked Transfer Chain', content: S`Sum over the second spin to obtain the first spin marginal: $P_1(+)=P(+,+)+P(+,-)=1/2$ and $P_1(-)=P(-,+)+P(-,-)=1/2$. Rotating both spins by the same unitary $U$ leaves the singlet invariant up to a global phase, so opposite correlation holds along every shared axis.` },
        { title: 'Check for Understanding', content: S`Compare with the product state $|+z,-z\rangle$: along $z$ it also yields opposite signs, yet measuring both along $x$ gives $P(+x,+x)=1/4\ne 0$, unlike the singlet.` }
      ]
    },
    cliffhanger: {
      question: 'When a system exchanges energy with a macroscopic bath rather than staying isolated in a pure state, how do state variables like entropy constrain allowed changes?',
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'thermodynamics-entropy',
      label: 'Open Thermodynamics and Entropy'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`Start in $|+z\rangle$, measure $S_x$, then measure $S_z$. Enter the joint probability of obtaining $+x$ followed by $-z$.`,
        accept: [0.25, '1/4'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.25',
        hint: S`<p>Multiply $P(+x|+z)$ by the conditional probability $P(-z|+x)$.</p>`,
        explanation: S`$P(+x|+z)=1/2$ and $P(-z|+x)=1/2$, so the joint probability is $(1/2)(1/2)=1/4=0.25$.`,
        solution: S`$P(+x,-z)=|\langle +x|+z\rangle|^2|\langle -z|+x\rangle|^2=1/4$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`Two spins are prepared in the singlet $|\Psi^-\rangle$, and you need the probability that spin 1 yields $+z$ when spin 2 is not measured.`,
        options: [
          S`Sum the joint probabilities $P(+z,+z)+P(+z,-z)$ over all partner outcomes`,
          S`Attempt to factor $|\Psi^-\rangle$ into $|\psi_1\rangle\otimes|\psi_2\rangle$ and square $\langle +z|\psi_1\rangle$`,
          S`Assign probability $1$ because the outcomes are perfectly correlated`,
          S`Multiply $P(+z,-z)$ by $P(-z,+z)$`
        ],
        correctIndex: 0,
        explanation: S`Marginalizing over the unobserved partner gives $0+1/2=1/2$ directly from the joint distribution.`,
        wrongExplanations: {
          1: 'The singlet is entangled and cannot be factored into pure single-spin vectors.',
          2: 'Correlation links the two signs without fixing either local sign.',
          3: 'Multiplying probabilities of mutually exclusive outcomes misapplies the probability rules.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For $|\psi\rangle=(3|+z\rangle+4|-z\rangle)/5$, find $P(+z)$ and the dimensionless expectation $\langle S_z\rangle/\hbar$.`,
        steps: [
          { given: S`Check normalization: $(3^2+4^2)/25=25/25=1$.` },
          { prompt: S`Enter $P(+z)=|\langle +z|\psi\rangle|^2$.`, accept: [0.36, '9/25'], tolerance: 1e-6, placeholder: 'e.g. 0.36', explanation: S`$(3/5)^2=9/25=0.36$.`, wrongHint: S`Square $3/5$.` },
          { given: S`Therefore $P(-z)=1-0.36=0.64$.` },
          { prompt: S`Enter $\langle S_z\rangle/\hbar=\frac12[P(+z)-P(-z)]$.`, accept: [-0.14, '-7/50'], tolerance: 1e-6, placeholder: 'e.g. -0.14', explanation: S`$\frac12(0.36-0.64)=-0.14$.`, wrongHint: S`Compute $(0.36-0.64)/2$.` }
        ],
        completionMessage: S`Verified: $P(+z)=0.36$ and $\langle S_z\rangle/\hbar=-0.14$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the conditional probability of obtaining $-z$ after selecting $+x$ from an initial $|+z\rangle$ state.`,
        steps: [
          { content: S`Express $|+z\rangle=(|+x\rangle+|-x\rangle)/\sqrt2$ to obtain $P(+x)=1/2$.` },
          { content: S`Update the post-measurement state to the selected eigenstate $|+x\rangle$.` },
          { content: S`Expand $|+x\rangle=(|+z\rangle+|-z\rangle)/\sqrt2$ in the final measurement basis.` },
          { content: S`Square the coefficient of $|-z\rangle$ to obtain $P(-z|+x)=1/2$.` }
        ],
        explanation: S`An ideal projective readout resets the state before the next basis projection.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What distinguishes an entangled two-spin state from a product state?`, back: S`An entangled state in $\mathbb{C}^2\otimes\mathbb{C}^2$ cannot be written as $|\psi_1\rangle\otimes|\psi_2\rangle$ for any single-spin vectors $|\psi_1\rangle,|\psi_2\rangle$.` },
      { type: 'why', front: S`Why does measuring $S_x$ between two $S_z$ measurements randomize the second $S_z$ result?`, back: S`Each $S_x$ eigenstate is an equal superposition of $|+z\rangle$ and $|-z\rangle$, giving probability $1/2$ for either $S_z$ outcome.` },
      { type: 'how', front: S`How do you compute the probability of observing $+x$ on the singlet's first spin?`, back: S`Note that the singlet has identical form in the $x$ basis, giving $P_1(+x)=1/2$.` }
    ]
  });

  applyEnrichment('landau-quantum-statistical', 'thermodynamics-entropy', {
    hook: { html: S`<p>Connect two equilibrium states of an ideal gas by a reversible isothermal expansion and by a sudden free expansion into vacuum. Internal energy and entropy change identically along both paths, while heat and work differ completely.</p>` },
    definition: { html: S`<p>For a simple compressible equilibrium system with fixed particle number, internal energy $U$ and entropy $S$ are state functions satisfying the fundamental identity $dU=T\,dS-p\,dV$, where $T>0$ is absolute temperature (K), $p$ is pressure (Pa), and $V$ is volume ($\mathrm{m}^3$).</p>` },
    formalDefinitions: [
      { term: 'First Law (Work by System)', symbol: S`dU = \delta Q - \delta W_{\mathrm{by}}`, definition: S`Uses inexact differentials $\delta Q$ (heat entering, J) and $\delta W_{\mathrm{by}}$ (work performed by the system, J). Reversing the work sign convention flips the minus sign to plus.` },
      { term: 'Helmholtz Free Energy', symbol: S`F = U - TS,\quad dF = -S\,dT - p\,dV`, definition: S`Legendre transform suited to fixed $(T,V,N)$, yielding $S=-(\partial F/\partial T)_V$ and $p=-(\partial F/\partial V)_T$ in J/K and Pa respectively.` }
    ],
    stuckGuide: { html: S`<ol><li>Fix the sign convention for work (done by vs done on the system) before substituting numbers.</li><li>Classify each quantity as a state function ($U,S,F$) or a path quantity ($Q,W$).</li><li>To evaluate $\Delta S$ for an irreversible process, build a reversible path linking the same initial and final equilibrium states.</li><li>Always list which variables remain fixed inside every thermodynamic partial derivative.</li></ol>` },
    selfStudyGuide: {
      title: 'Thermodynamics and Entropy Study Notes',
      intro: 'Separate path-independent potentials from process transfers.',
      cards: [
        { title: 'Core Task', content: S`Apply first-law energy accounting, compute entropy changes via reversible reference paths, and extract $S$ and $p$ from $F(T,V)$.` },
        { title: 'Method', content: S`Evaluate $\Delta U=Q-W_{\mathrm{by}}$, integrate $dS=\delta Q_{\mathrm{rev}}/T$ along any reversible path between endpoints, and keep track of held-fixed variables in $(\partial F/\partial T)_V$ and $(\partial F/\partial V)_T$.` },
        { title: 'Contrasting / Limiting Case', content: S`For a reversible process at constant $T$, $\Delta S=Q_{\mathrm{rev}}/T$. In a reversible adiabatic process ($\delta Q_{\mathrm{rev}}=0$), $\Delta S=0$ (isentropic).` },
        { title: 'When This Method Fails', content: S`Evaluating $\int \delta Q_{\mathrm{actual}}/T$ fails to yield $\Delta S$ for irreversible processes such as free expansion, where $Q_{\mathrm{actual}}=0$ yet $\Delta S>0$. Adding particle exchange requires adding $+\mu\,dN$ to $dU$ and $dF$.` }
      ]
    },
    universityWalkthrough: {
      title: 'Free Expansion Exposes State vs Path Quantities',
      intro: 'Verify the second law by tracking system, reservoir, and total entropy.',
      sections: [
        { title: 'Core Argument', content: S`An ideal gas doubles its volume freely in an insulated rigid container: $Q_{\mathrm{actual}}=0$ and $W_{\mathrm{by}}=0$, so $\Delta U=0$ and temperature stays constant.` },
        { title: 'Worked Transfer Chain', content: S`Replace this irreversible jump with a reversible isothermal expansion between the same $(T,V_i)$ and $(T,2V_i)$ endpoints. Then $\delta Q_{\mathrm{rev}}=p\,dV=Nk_BT\,dV/V$, giving $\Delta S_{\mathrm{sys}}=Nk_B\ln 2>0$. Because the real container is insulated, $\Delta S_{\mathrm{env}}=0$, so $\Delta S_{\mathrm{tot}}=Nk_B\ln 2>0$.` },
        { title: 'Check for Understanding', content: S`If you used $Q_{\mathrm{actual}}/T=0$ for the free expansion, you would falsely claim $\Delta S_{\mathrm{sys}}=0$, contradicting the existence of a nonzero state-function difference.` }
      ]
    },
    cliffhanger: {
      question: S`How does the Helmholtz free energy $F=-k_BT\ln Z$ emerge directly from summing Boltzmann weights over microscopic states?`,
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'statistical-ensembles',
      label: 'Open Statistical Ensembles'
    },
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`A system undergoes a reversible isothermal process absorbing $600\,\mathrm{J}$ of heat at $T=300\,\mathrm{K}$. Enter $\Delta S$ of the system in J/K.`,
        accept: [2],
        tolerance: 0,
        placeholder: 'Enter J/K',
        hint: S`<p>Divide the reversible heat absorbed by the constant absolute temperature.</p>`,
        explanation: S`$\Delta S=Q_{\mathrm{rev}}/T=600/300=2\,\mathrm{J/K}$.`,
        solution: S`$\Delta S=2\,\mathrm{J/K}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`An isolated ideal gas undergoes a turbulent irreversible free expansion between two known equilibrium states, and you need $\Delta S_{\mathrm{sys}}$.`,
        options: [
          S`Connect the same initial and final equilibrium states with a convenient reversible path and integrate $\delta Q_{\mathrm{rev}}/T$`,
          S`Substitute the actual heat transfer $Q_{\mathrm{actual}}=0$ into $\Delta S=Q/T$`,
          S`Set $\Delta S_{\mathrm{sys}}=\Delta U/T$ because work is zero`,
          'Ignore the volume change because the process is adiabatic'
        ],
        correctIndex: 0,
        explanation: S`Entropy is a state function, so any reversible path connecting identical equilibrium endpoints yields the exact $\Delta S_{\mathrm{sys}}$.`,
        wrongExplanations: {
          1: S`Using $Q_{\mathrm{actual}}/T$ yields $0$, missing the irreversible entropy generation.`,
          2: S`Internal energy omits the $p\,dV$ expansion term in $T\,dS=dU+p\,dV$.`,
          3: S`Volume change drives entropy increase even when $\delta Q_{\mathrm{actual}}=0$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A system absorbs $500\,\mathrm{J}$ of heat and performs $200\,\mathrm{J}$ of work. Separately, a reversible isothermal step transfers $400\,\mathrm{J}$ into a system at $400\,\mathrm{K}$. Find $\Delta U$ and $\Delta S_{\mathrm{rev}}$.`,
        steps: [
          { given: S`Use $\Delta U=Q-W_{\mathrm{by}}$ with heat absorbed positive and work by the system positive.` },
          { prompt: S`Enter $\Delta U$ in joules.`, accept: [300], tolerance: 0, placeholder: 'Number', explanation: S`$500-200=300\,\mathrm{J}$.`, wrongHint: 'Subtract work done by the system from heat absorbed.' },
          { prompt: S`Enter $\Delta S_{\mathrm{rev}}$ in J/K for the isothermal transfer.`, accept: [1], tolerance: 0, placeholder: 'Number', explanation: S`$400/400=1\,\mathrm{J/K}$.`, wrongHint: S`Divide $400\,\mathrm{J}$ by $400\,\mathrm{K}$.` }
        ],
        completionMessage: S`Verified: $\Delta U=300\,\mathrm{J}$ and $\Delta S_{\mathrm{rev}}=1\,\mathrm{J/K}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to extract pressure from the Helmholtz free energy $F(T,V)$ of a simple fixed-$N$ system.`,
        steps: [
          { content: S`Start with $F=U-TS$ and differentiate to obtain $dF=dU-T\,dS-S\,dT$.` },
          { content: S`Substitute $dU=T\,dS-p\,dV$ to cancel $T\,dS$ and get $dF=-S\,dT-p\,dV$.` },
          { content: S`Hold $T$ constant ($dT=0$) to isolate the volume derivative.` },
          { content: S`Read off $p=-(\partial F/\partial V)_T$ with temperature and $N$ held fixed.` }
        ],
        explanation: S`The Legendre transform replaces entropy by temperature as the natural control variable.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`Write the fundamental thermodynamic identity for a simple fixed-$N$ system.`, back: S`$dU=T\,dS-p\,dV$, linking state functions $U,S,V$ with intensive variables $T,p$.` },
      { type: 'why', front: S`Why can $\Delta S$ of a system be computed along a different reversible path?`, back: S`Entropy is a state function whose change depends strictly on the initial and final equilibrium states.` },
      { type: 'how', front: S`How do you recover entropy from $F(T,V)$?`, back: S`Differentiate with respect to temperature at fixed volume and particle number: $S=-(\partial F/\partial T)_{V,N}$.` }
    ]
  });

  applyEnrichment('landau-quantum-statistical', 'statistical-ensembles', {
    hook: { html: S`<p>Doubling a system's temperature does not automatically double its mean energy. A two-level system saturates at $\Delta/2$ (or higher when the upper level is degenerate), because state multiplicity competes with the Boltzmann exponential factor.</p>` },
    definition: { html: S`<p>In the canonical ensemble at fixed $(T,V,N)$ with $\beta=1/(k_BT)>0$, microstate $i$ of energy $E_i$ carries probability $p_i=e^{-\beta E_i}/Z$, where the partition function $Z=\sum_i e^{-\beta E_i}$ sums over every distinct microstate (counting degeneracies explicitly).</p>` },
    formalDefinitions: [
      { term: 'Canonical Partition Function', symbol: S`Z(\beta,V,N) = \sum_{\text{microstates } i} e^{-\beta E_i} = \sum_E g(E)e^{-\beta E}`, definition: S`Dimensionless normalization factor. Degeneracy $g(E)$ counts distinct microstates sharing energy $E$.` },
      { term: 'Energy Cumulants', symbol: S`U = -\partial_\beta \ln Z,\quad \operatorname{Var}(E) = \partial_\beta^2 \ln Z`, definition: S`Derivatives hold energy levels $E_i$ fixed. Since $\operatorname{Var}(E)=k_BT^2 C_V\ge 0$, canonical heat capacity at constant volume is nonnegative.` }
    ],
    stuckGuide: { html: S`<ol><li>Enumerate microstates first and multiply each distinct energy term by its degeneracy $g(E)$.</li><li>Form $Z$ before dividing any weight to obtain a probability.</li><li>Keep energy levels fixed when differentiating $\ln Z$ with respect to $\beta$.</li><li>Check low-$T$ ($\beta\to\infty$, ground state dominates) and high-$T$ ($\beta\to 0$, uniform over finite states) limits.</li></ol>` },
    selfStudyGuide: {
      title: 'Canonical Ensembles and Fluctuations Study Notes',
      intro: S`Treat $\ln Z$ as the cumulant generator for microscopic energies.`,
      cards: [
        { title: 'Core Task', content: S`Compute canonical partition functions with degeneracy, normalized state probabilities, mean energy $U$, free energy $F=-k_BT\ln Z$, and energy variance.` },
        { title: 'Method', content: S`Sum $Z=\sum_E g(E)e^{-\beta E}$, normalize $p(E)=g(E)e^{-\beta E}/Z$, and differentiate: $U=-\partial_\beta\ln Z$ and $\langle E^2\rangle-\langle E\rangle^2=\partial_\beta^2\ln Z$.` },
        { title: 'Contrasting / Limiting Case', content: S`As $T\to 0^+$, the lowest energy level dominates with probability $1$ (shared equally across ground degeneracy). As $T\to\infty$ for a finite spectrum, every microstate approaches equal probability $1/\Omega$.` },
        { title: 'When This Method Fails', content: S`Unbounded spectra or continuous phase spaces require convergence checks before claiming uniform high-$T$ limits. Small isolated systems without a heat bath follow the microcanonical ensemble rather than the canonical Boltzmann factor.` }
      ]
    },
    universityWalkthrough: {
      title: 'Deriving Energy Variance from Log Partition Curvature',
      intro: S`Prove directly why $C_V\ge 0$ in the canonical ensemble.`,
      sections: [
        { title: 'Core Argument', content: S`Differentiate $\ln Z$ with respect to $\beta$ at fixed spectrum: $\partial_\beta\ln Z = Z^{-1}\sum_i (-E_i)e^{-\beta E_i}=-\langle E\rangle$.` },
        { title: 'Worked Transfer Chain', content: S`Differentiate again using the quotient rule: $\partial_\beta^2\ln Z=-\partial_\beta\langle E\rangle = Z^{-1}\sum_i E_i^2 e^{-\beta E_i} - (Z^{-1}\sum_i E_i e^{-\beta E_i})^2 = \langle E^2\rangle-\langle E\rangle^2$. Using $\partial_\beta=-k_BT^2\partial_T$ yields $C_V=(\partial U/\partial T)_V=\operatorname{Var}(E)/(k_BT^2)\ge 0$.` },
        { title: 'Check for Understanding', content: S`For a nondegenerate two-level system with energies $0,\Delta$ and $q=e^{-\beta\Delta}$, $p_1=q/(1+q)$, so $\operatorname{Var}(E)=\Delta^2 p_1(1-p_1)=\Delta^2 q/(1+q)^2\ge 0$, vanishing both as $T\to 0$ and as $T\to\infty$.` }
      ]
    },
    cliffhanger: {
      question: 'When multiple identical particles share a set of single-particle energy levels, why does exchange symmetry prevent classical counting?',
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'quantum-statistics',
      label: 'Open Quantum Statistics'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A system has one ground microstate at energy $0$ and two degenerate excited microstates at energy $\epsilon$. If $e^{-\beta\epsilon}=1/2$, enter the ground-state probability.`,
        accept: [0.5, '1/2'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.5',
        hint: S`<p>Compute $Z=1+2e^{-\beta\epsilon}$ and divide the ground weight by $Z$.</p>`,
        explanation: S`$Z=1+2(1/2)=2$, so $p_0=1/2=0.5$.`,
        solution: S`$p_0=1/(1+2\cdot 0.5)=0.5$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A molecule has a nondegenerate ground level at $E=0$ and a threefold-degenerate excited level at $E=\Delta$. You need the total probability of finding the molecule at energy $\Delta$.`,
        options: [
          S`Compute $Z=1+3e^{-\beta\Delta}$ and divide $3e^{-\beta\Delta}$ by $Z$`,
          S`Compute $Z=1+e^{-\beta\Delta}$ and ignore the threefold multiplicity`,
          S`Multiply the partition function by $e^{-3\beta\Delta}$`,
          S`Use the microcanonical formula $1/4$ independent of temperature`
        ],
        correctIndex: 0,
        explanation: S`Each of the three excited microstates contributes $e^{-\beta\Delta}$ to $Z$, so their sum is $3e^{-\beta\Delta}$.`,
        wrongExplanations: {
          1: S`Omitting degeneracy undercounts the excited probability by a factor of $3$ in the numerator and changes $Z$.`,
          2: S`A single molecule sits in one state of energy $\Delta$, not three simultaneous states of total energy $3\Delta$.`,
          3: S`Equal weighting occurs strictly in the $T\to\infty$ limit.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A system has one state at $E_0=0$ and three degenerate states at $E_1$, with $q=e^{-\beta E_1}=1/3$. Find $Z$ and the total excited probability $P(E_1)$.`,
        steps: [
          { given: S`Sum over all four microstates: $Z=1\cdot e^0+3\cdot q=1+3q$.` },
          { prompt: S`Enter the numerical value of $Z$.`, accept: [2], tolerance: 0, placeholder: 'Number', explanation: S`$Z=1+3(1/3)=2$.`, wrongHint: S`Evaluate $1+3(1/3)$.` },
          { prompt: S`Enter the total excited probability $P(E_1)=3q/Z$.`, accept: [0.5, '1/2'], tolerance: 1e-6, placeholder: 'e.g. 0.5', explanation: S`$P(E_1)=1/2=0.5$.`, wrongHint: S`Divide $3(1/3)=1$ by $Z=2$.` }
        ],
        completionMessage: S`Verified: $Z=2$ and $P(E_1)=1/2$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the canonical heat capacity $C_V$ from an energy spectrum $\{E_i\}$.`,
        steps: [
          { content: S`Sum Boltzmann weights across all microstates (including degeneracies) to form $Z(\beta)=\sum_i e^{-\beta E_i}$.` },
          { content: S`Take the logarithm $\ln Z(\beta)$ while keeping all energy levels $E_i$ fixed.` },
          { content: S`Compute $U(\beta)=-\partial_\beta\ln Z$ (or variance $\partial_\beta^2\ln Z$).` },
          { content: S`Evaluate $C_V=(\partial U/\partial T)_V=k_B\beta^2\partial_\beta^2\ln Z$.` }
        ],
        explanation: S`Converting $\partial_T$ to $-k_B\beta^2\partial_\beta$ links heat capacity directly to energy fluctuations.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the canonical probability of microstate $i$ at inverse temperature $\beta=1/(k_BT)$?`, back: S`$p_i=e^{-\beta E_i}/Z$ with $Z=\sum_j e^{-\beta E_j}$ summed over all microstates.` },
      { type: 'why', front: S`Why must degeneracies be included in the partition function sum?`, back: S`Each distinct microstate carries its own Boltzmann weight; omitting multiplicity treats multiple physical states as one.` },
      { type: 'how', front: S`How do you compute energy variance directly from $Z(\beta)$?`, back: S`Differentiate $\ln Z$ twice with respect to $\beta$ at fixed energy levels: $\operatorname{Var}(E)=\partial_\beta^2\ln Z$.` }
    ]
  });

  applyEnrichment('landau-quantum-statistical', 'quantum-statistics', {
    hook: { html: S`<p>Place two identical coins into two labeled boxes and you get four classical outcomes. Replace the coins with two identical fermions in two complete one-particle states and only a single state survives: exchange symmetry changes the state space itself.</p>` },
    definition: { html: S`<p>Identical bosons possess exchange-symmetric multiparticle states (unbounded integer mode occupation $n=0,1,2,\ldots$), while identical fermions possess exchange-antisymmetric states (Pauli exclusion restricting each complete one-particle state, including spin, to $n=0$ or $1$).</p>` },
    formalDefinitions: [
      { term: 'Fermi–Dirac Occupation', symbol: S`\bar n_F(\epsilon) = \frac{1}{e^{\beta(\epsilon-\mu)}+1}`, definition: S`Mean occupancy of one complete noninteracting fermionic mode at energy $\epsilon$, chemical potential $\mu$, and $\beta=1/(k_BT)>0$. Always satisfies $0<\bar n_F<1$.` },
      { term: 'Bose–Einstein Occupation', symbol: S`\bar n_B(\epsilon) = \frac{1}{e^{\beta(\epsilon-\mu)}-1}`, definition: S`Mean occupancy of one noninteracting bosonic mode. Requires $\mu<\epsilon$ so the geometric sum converges to a positive finite mean.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify whether particles are identical bosons, identical fermions, or distinguishable.</li><li>Include all quantum numbers (spatial and spin) when defining one-particle states.</li><li>Check the sign of $\epsilon-\mu$ before applying the Bose–Einstein formula.</li><li>Use Maxwell–Boltzmann $e^{-\beta(\epsilon-\mu)}$ strictly when $e^{\beta(\epsilon-\mu)}\gg 1$.</li></ol>` },
    selfStudyGuide: {
      title: 'Quantum Statistics Study Notes',
      intro: 'Match particle exchange symmetry to the exact counting rule and occupation factor.',
      cards: [
        { title: 'Core Task', content: S`Count allowed multiparticle occupation patterns for bosons and fermions, evaluate $\bar n_F$ and $\bar n_B$, and test the dilute classical limit.` },
        { title: 'Method', content: S`For $N$ fermions in $g$ complete states, count $\binom{g}{N}$. For $N$ bosons in $g$ states, count $\binom{N+g-1}{N}$. For grand-canonical averages, insert $e^{\beta(\epsilon-\mu)}$ into the exact $\pm 1$ denominator.` },
        { title: 'Contrasting / Limiting Case', content: S`When $e^{\beta(\epsilon-\mu)}\gg 1$, the $\pm 1$ becomes negligible and both $\bar n_F$ and $\bar n_B$ converge to $e^{-\beta(\epsilon-\mu)}$. When $\epsilon=\mu$, $\bar n_F=1/2$ while $\bar n_B$ diverges.` },
        { title: 'When This Method Fails', content: S`Using $\bar n_B$ with $\mu\ge \epsilon$ yields unphysical negative or infinite values, signaling failure of the single-mode noncondensed assumption. Interactions modify single-particle energies and invalidate independent-mode formulas.` }
      ]
    },
    universityWalkthrough: {
      title: 'Same-Sign Denominators Separate Bosons and Fermions',
      intro: S`Compare how exchange statistics alter the occupancy of one mode at fixed $(\epsilon,\mu,T)$.`,
      sections: [
        { title: 'Core Argument', content: S`Let $x=e^{\beta(\epsilon-\mu)}>0$. For fermions, summing over $n\in\{0,1\}$ gives $\Xi_F=1+x^{-1}$, yielding $\bar n_F=x^{-1}/(1+x^{-1})=1/(x+1)$.` },
        { title: 'Worked Transfer Chain', content: S`For bosons, summing over $n=0,1,2,\ldots$ gives a geometric series $\Xi_B=\sum_{n=0}^\infty x^{-n}=1/(1-x^{-1})$ strictly for $x>1$ (equivalently $\mu<\epsilon$). Differentiating $\ln\Xi_B$ yields $\bar n_B=1/(x-1)$. Thus $\bar n_F < e^{-\beta(\epsilon-\mu)} < \bar n_B$ whenever $x>1$.` },
        { title: 'Check for Understanding', content: S`At $x=10$, $\bar n_F=1/11\approx 0.091$, Maxwell–Boltzmann gives $0.100$, and $\bar n_B=1/9\approx 0.111$. By $x=1000$, all three agree within $0.1\%$.` }
      ]
    },
    cliffhanger: {
      question: 'How does factoring a quadratic Hamiltonian into ladder operators yield exact equally spaced levels and a geometric partition function?',
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'quantum-oscillator',
      label: 'Open Quantum Harmonic Oscillator'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`Three indistinguishable noninteracting bosons occupy two available complete one-particle states. Enter the number of distinct occupation patterns.`,
        accept: [4],
        tolerance: 0,
        placeholder: 'Enter an integer',
        hint: S`<p>List pairs $(n_1,n_2)$ of nonnegative integers summing to $3$.</p>`,
        explanation: S`Allowed patterns are $(3,0)$, $(2,1)$, $(1,2)$, and $(0,3)$, giving $4$ distinct states.`,
        solution: S`$\binom{3+2-1}{3}=\binom{4}{3}=4$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A grand-canonical mode has $e^{\beta(\epsilon-\mu)}=0.5$, and you are asked to evaluate both $\bar n_F$ and the noncondensed $\bar n_B$.`,
        options: [
          S`Evaluate $\bar n_F=1/(0.5+1)=2/3$ and flag that the noncondensed $\bar n_B$ formula violates $\mu<\epsilon$`,
          S`Evaluate both using the same formula because $\epsilon-\mu$ is small`,
          S`Report $\bar n_B=1/(0.5-1)=-2$ as a physical negative particle count`,
          S`Approximate both by $e^{-\beta(\epsilon-\mu)}=2$`
        ],
        correctIndex: 0,
        explanation: S`Fermion occupancy accepts any sign of $\epsilon-\mu$, whereas the geometric Bose sum diverges unless $e^{\beta(\epsilon-\mu)}>1$.`,
        wrongExplanations: {
          1: S`The $\pm 1$ terms produce opposite behaviors near $x=1$.`,
          2: 'Negative occupation indicates the formula left its domain of validity.',
          3: S`A dilute approximation fails completely when $x=0.5\not\gg 1$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`An independent single-particle mode has $e^{\beta(\epsilon-\mu)}=4$. Compute both $\bar n_F$ and $\bar n_B$.`,
        steps: [
          { given: S`Since $e^{\beta(\epsilon-\mu)}=4>1$, both the Fermi and noncondensed Bose formulas are valid.` },
          { prompt: S`Enter the fermionic mean occupation $\bar n_F=1/(4+1)$.`, accept: [0.2, '1/5'], tolerance: 1e-6, placeholder: 'e.g. 0.2', explanation: S`$\bar n_F=1/5=0.2$.`, wrongHint: S`Evaluate $1/(4+1)$.` },
          { prompt: S`Enter the bosonic mean occupation $\bar n_B=1/(4-1)$.`, accept: [0.3333, '1/3'], tolerance: 1e-3, placeholder: 'e.g. 1/3', explanation: S`$\bar n_B=1/3\approx 0.3333$.`, wrongHint: S`Evaluate $1/(4-1)$.` }
        ],
        completionMessage: S`Verified: $\bar n_F=0.2 < 0.25 < \bar n_B=1/3$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to decide which occupation formula applies to a noninteracting mode of energy $\epsilon$ at $(T,\mu)$.`,
        steps: [
          { content: S`Identify particle exchange symmetry (fermion, boson, or distinguishable).` },
          { content: S`Compute the dimensionless factor $x=e^{\beta(\epsilon-\mu)}$ with $\beta=1/(k_BT)$.` },
          { content: S`Check domain conditions: for bosons require $x>1$ ($\mu<\epsilon$); for fermions all $x>0$ are allowed.` },
          { content: S`Apply $1/(x+1)$, $1/(x-1)$, or (only if $x\gg 1$) the dilute approximation $1/x$.` }
        ],
        explanation: S`Symmetry and convergence domain checks prevent unphysical occupations.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What does the Pauli exclusion principle forbid?`, back: S`Two identical fermions occupying the same complete one-particle quantum state, including spin.` },
      { type: 'why', front: S`Why does the Bose–Einstein occupation require $\mu<\epsilon$?`, back: S`The grand-canonical sum $\sum_{n=0}^\infty e^{-n\beta(\epsilon-\mu)}$ converges only when the ratio $e^{-\beta(\epsilon-\mu)}$ is strictly less than $1$.` },
      { type: 'how', front: S`How do $\bar n_F$ and $\bar n_B$ compare to Maxwell–Boltzmann $e^{-\beta(\epsilon-\mu)}$ when $x=e^{\beta(\epsilon-\mu)}>1$?`, back: S`$\bar n_F < 1/x < \bar n_B$, and all three merge as $x\to\infty$.` }
    ]
  });

  applyEnrichment('landau-quantum-statistical', 'quantum-oscillator', {
    hook: { html: S`<p>A classical oscillator at rest holds zero energy. Confining a quantum oscillator to $V(x)=\frac12 m\omega^2x^2$ forces a positive ground energy $\hbar\omega/2$, because zero position spread and zero momentum spread cannot coexist.</p>` },
    definition: { html: S`<p>The 1D quantum harmonic oscillator $H=p^2/(2m)+m\omega^2x^2/2$ ($m,\omega>0$) factors via ladder operators satisfying $[a,a^\dagger]=1$ into $H=\hbar\omega(a^\dagger a+1/2)$, producing nondegenerate energies $E_n=\hbar\omega(n+1/2)$ for $n=0,1,2,\ldots$.</p>` },
    formalDefinitions: [
      { term: 'Ladder Operators', symbol: S`a = \sqrt{\frac{m\omega}{2\hbar}}\,x + i\frac{p}{\sqrt{2m\hbar\omega}}`, definition: S`Dimensionless non-Hermitian operators obeying $[a,a^\dagger]=1$, $a|n\rangle=\sqrt{n}|n-1\rangle$, and $a^\dagger|n\rangle=\sqrt{n+1}|n+1\rangle$, with $a|0\rangle=0$.` },
      { term: 'Thermal Oscillator Energy', symbol: S`U = \hbar\omega\left(\frac12 + \frac{1}{e^{\beta\hbar\omega}-1}\right)`, definition: S`Exact canonical average energy for a single oscillator of fixed angular frequency $\omega$ at $T>0$. Approaches $\hbar\omega/2$ as $T\to 0^+$ and $k_BT$ as $k_BT\gg \hbar\omega$.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify $V(x)$ is quadratic around a stable minimum ($V''(x_0)>0$).</li><li>Use $a|0\rangle=0$ and $[a,a^\dagger]=1$ instead of solving Hermite ODEs for algebraic matrix elements.</li><li>Remember the $+1/2$ zero-point offset in $E_n=\hbar\omega(n+1/2)$, while canceling it in energy gaps $E_{n+k}-E_n=k\hbar\omega$.</li><li>Confirm $e^{-\beta\hbar\omega}<1$ before summing the geometric partition series.</li></ol>` },
    selfStudyGuide: {
      title: 'Quantum Harmonic Oscillator Study Notes',
      intro: 'Replace second-order differential equations with ladder-operator algebra.',
      cards: [
        { title: 'Core Task', content: S`Compute oscillator energy levels, spacing, matrix elements via $a$ and $a^\dagger$, and exact canonical thermal averages $Z$ and $U$.` },
        { title: 'Method', content: S`Write $x=\sqrt{\hbar/(2m\omega)}(a+a^\dagger)$ and $p=i\sqrt{m\hbar\omega/2}(a^\dagger-a)$, evaluate actions on $|n\rangle$, and sum $Z=e^{-\beta\hbar\omega/2}/(1-e^{-\beta\hbar\omega})$.` },
        { title: 'Contrasting / Limiting Case', content: S`For $k_BT\gg\hbar\omega$, $e^{\beta\hbar\omega}-1\approx \beta\hbar\omega$, recovering classical equipartition $U\to k_BT$. For $k_BT\ll\hbar\omega$, excitations freeze out and $U\to\hbar\omega/2$.` },
        { title: 'When This Method Fails', content: S`Large displacements probe cubic or quartic anharmonic terms in $V(x)$, breaking equal level spacing. Unstable maxima ($V''(x_0)<0$) have no harmonic bound states.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why the Ladder Must Terminate at a Ground State',
      intro: 'Prove nonnegativity of the number operator directly from Hilbert-space norms.',
      sections: [
        { title: 'Core Argument', content: S`For any normalized eigenstate $|n\rangle$ of $N=a^\dagger a$ with eigenvalue $\lambda$, $\lambda=\langle n|a^\dagger a|n\rangle=\|a|n\rangle\|^2\ge 0$.` },
        { title: 'Worked Transfer Chain', content: S`Using $[a,a^\dagger]=1$, applying $a$ shifts the eigenvalue to $\lambda-1$. Repeating $a$ indefinitely would yield a negative eigenvalue unless some nonzero state satisfies $a|0\rangle=0$, fixing $\lambda=0$ and integer ladder values $n=0,1,2,\ldots$ with $E_0=\hbar\omega/2$.` },
        { title: 'Check for Understanding', content: S`Compute $\langle 0|x^2|0\rangle$: write $x^2=\frac{\hbar}{2m\omega}(a^2+aa^\dagger+a^\dagger a+(a^\dagger)^2)$. On $|0\rangle$, only $aa^\dagger|0\rangle=(a^\dagger a+1)|0\rangle=|0\rangle$ survives, yielding $\hbar/(2m\omega)$.` }
      ]
    },
    cliffhanger: {
      question: 'How do you represent classical uncertainty over preparations alongside quantum superposition in one unified matrix?',
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'density-matrices',
      label: 'Open Density Matrices'
    },
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`A quantum harmonic oscillator has level spacing $\hbar\omega=4\,\mathrm{meV}$. Enter the energy $E_2$ in meV.`,
        accept: [10],
        tolerance: 0,
        placeholder: 'Enter meV',
        hint: S`<p>Substitute $n=2$ into $E_n=\hbar\omega(n+1/2)$.</p>`,
        explanation: S`$E_2=4(2+1/2)=4(2.5)=10\,\mathrm{meV}$.`,
        solution: S`$E_2=10\,\mathrm{meV}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need to evaluate $\langle 0|x^4|0\rangle$ for a 1D quantum harmonic oscillator without computing Gaussian moments by integration.`,
        options: [
          S`Substitute $x=\sqrt{\hbar/(2m\omega)}(a+a^\dagger)$ and act on $|0\rangle$ using $a|0\rangle=0$ and $[a,a^\dagger]=1$`,
          S`Compute $\langle 0|x|0\rangle^4$ directly`,
          S`Approximate $\langle 0|x^4|0\rangle$ using the classical turning point $x_0^4$`,
          S`Set $a$ and $a^\dagger$ to commute before expanding $(a+a^\dagger)^4$`
        ],
        correctIndex: 0,
        explanation: S`Operator algebra tracks exact index contractions directly from $a|0\rangle=0$ and $a^\dagger|n\rangle=\sqrt{n+1}|n+1\rangle$.`,
        wrongExplanations: {
          1: S`$\langle 0|x|0\rangle=0$, whereas $\langle 0|x^4|0\rangle>0$.`,
          2: 'The ground state extends past classical turning points and is strongly non-classical.',
          3: S`Treating $a$ and $a^\dagger$ as commuting drops the commutator terms that produce the exact value $3[\hbar/(2m\omega)]^2$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A quantum oscillator sits in thermal equilibrium with $\beta\hbar\omega=\ln 3$. Find $\langle n\rangle$ and $U/(\hbar\omega)$.`,
        steps: [
          { given: S`Compute $e^{\beta\hbar\omega}=3$.` },
          { prompt: S`Enter the mean excitation number $\langle n\rangle=1/(e^{\beta\hbar\omega}-1)$.`, accept: [0.5, '1/2'], tolerance: 1e-6, placeholder: 'e.g. 0.5', explanation: S`$1/(3-1)=1/2=0.5$.`, wrongHint: S`Evaluate $1/(3-1)$.` },
          { prompt: S`Enter the dimensionless mean energy $U/(\hbar\omega)=\langle n\rangle+1/2$.`, accept: [1], tolerance: 0, placeholder: 'Number', explanation: S`$0.5+0.5=1$.`, wrongHint: S`Add the zero-point energy $1/2$ to $\langle n\rangle$.` }
        ],
        completionMessage: S`Verified: $\langle n\rangle=0.5$ and $U=\hbar\omega$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive the exact canonical partition function $Z$ of a single harmonic oscillator.`,
        steps: [
          { content: S`Write the energy spectrum $E_n=\hbar\omega(n+1/2)$ for $n=0,1,2,\ldots$.` },
          { content: S`Factor out the ground-state weight: $Z=e^{-\beta\hbar\omega/2}\sum_{n=0}^\infty(e^{-\beta\hbar\omega})^n$.` },
          { content: S`Confirm $0< e^{-\beta\hbar\omega}<1$ for positive $T$ and $\omega$ so the geometric series converges.` },
          { content: S`Sum the series to obtain $Z=e^{-\beta\hbar\omega/2}/(1-e^{-\beta\hbar\omega})$.` }
        ],
        explanation: S`Factoring zero-point energy leaves a convergent geometric series at every positive temperature.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the commutator $[a,a^\dagger]$ and the Hamiltonian in terms of $N=a^\dagger a$?`, back: S`$[a,a^\dagger]=1$ and $H=\hbar\omega(N+1/2)$ with spectrum $E_n=\hbar\omega(n+1/2)$.` },
      { type: 'why', front: S`Why does the harmonic oscillator possess nonzero ground-state energy $\hbar\omega/2$?`, back: S`Zero energy would require both $\langle x^2\rangle=0$ and $\langle p^2\rangle=0$, violating $\Delta x\,\Delta p\ge\hbar/2$.` },
      { type: 'how', front: S`How does the oscillator's mean thermal energy behave at $k_BT\gg\hbar\omega$?`, back: S`Expanding $e^{\beta\hbar\omega}-1\approx \beta\hbar\omega$ yields $U\to k_BT$, recovering classical equipartition.` }
    ]
  });

  applyEnrichment('landau-quantum-statistical', 'density-matrices', {
    hook: { html: S`<p>In the $z$ basis, the pure state $|+x\rangle$ and a $50/50$ coin-flip mixture of $|+z\rangle$ and $|-z\rangle$ share identical diagonal populations $(1/2,1/2)$. Only the off-diagonal coherence terms distinguish a quantum superposition from classical ignorance.</p>` },
    definition: { html: S`<p>A density operator $\rho$ on a Hilbert space $\mathcal{H}$ is self-adjoint ($\rho^\dagger=\rho$), positive semidefinite ($\rho\ge 0$), and normalized ($\operatorname{Tr}\rho=1$). Expectation values satisfy $\langle A\rangle=\operatorname{Tr}(\rho A)$.</p>` },
    formalDefinitions: [
      { term: 'Purity Diagnostic', symbol: S`\operatorname{Tr}(\rho^2) \le 1`, definition: S`Basis-independent scalar invariant. Equals $1$ strictly for pure states ($\rho^2=\rho$) and falls strictly below $1$ for mixed states (minimum $1/d$ on $\mathbb{C}^d$).` },
      { term: 'Reduced Density Operator', symbol: S`\rho_A = \operatorname{Tr}_B(\rho_{AB})`, definition: S`Obtained by summing diagonal blocks over an orthonormal basis of subsystem $B$. Captures all measurement statistics accessible locally on $A$.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify all three density-matrix axioms: Hermitian, nonnegative eigenvalues, and trace $1$.</li><li>Never judge purity from diagonal entries alone; compute $\operatorname{Tr}(\rho^2)$.</li><li>Remember that off-diagonal coherences depend on the basis while trace invariants do not.</li><li>For bipartite pure entangled states, take the partial trace over $B$ to explain mixed local statistics on $A$.</li></ol>` },
    selfStudyGuide: {
      title: 'Density Matrices and Reduced Systems Study Notes',
      intro: 'Distinguish coherent phase information from classical ensemble mixing.',
      cards: [
        { title: 'Core Task', content: S`Construct density matrices for pure and mixed preparations, test purity via $\operatorname{Tr}(\rho^2)$, compute expectations $\operatorname{Tr}(\rho A)$, and evaluate partial traces.` },
        { title: 'Method', content: S`Form $\rho=\sum_i p_i|\psi_i\rangle\langle\psi_i|$, verify $\operatorname{Tr}\rho=1$, evaluate $\operatorname{Tr}(\rho^2)=\sum_{j,k}|\rho_{jk}|^2$, and sum $\langle b|\rho_{AB}|b\rangle$ over $b$ to obtain $\rho_A$.` },
        { title: 'Contrasting / Limiting Case', content: S`For $\rho=|+x\rangle\langle +x|=\frac12\begin{pmatrix}1&1\\1&1\end{pmatrix}$, off-diagonal entries equal $1/2$ and $\operatorname{Tr}(\rho^2)=1$. For the maximally mixed state $I/d$, off-diagonals vanish and $\operatorname{Tr}(\rho^2)=1/d$.` },
        { title: 'When This Method Fails', content: S`Multiplying reduced states $\rho_A\otimes\rho_B$ fails to reproduce $\rho_{AB}$ whenever classical or quantum correlations exist between $A$ and $B$. Matrices with negative eigenvalues are unphysical density operators.` }
      ]
    },
    universityWalkthrough: {
      title: 'Off-Diagonal Terms Carry Purity and Interference',
      intro: 'See quantitatively why dropping off-diagonals transforms a pure state into a mixture.',
      sections: [
        { title: 'Core Argument', content: S`For any Hermitian matrix $\rho$, $\operatorname{Tr}(\rho^2)=\sum_j \rho_{jj}^2 + \sum_{j\ne k}|\rho_{jk}|^2$. Off-diagonal coherences strictly increase purity.` },
        { title: 'Worked Transfer Chain', content: S`Compare $|+x\rangle\langle +x|$ with $\rho_{\mathrm{mix}}=\frac12 I$. Diagonals yield $(1/2)^2+(1/2)^2=1/2$ for both. The two off-diagonal entries $1/2$ add $1/4+1/4=1/2$ to $|+x\rangle\langle +x|$, lifting its purity to $1$, and give $\langle\sigma_x\rangle=\operatorname{Tr}(\rho\sigma_x)=1$ instead of $0$.` },
        { title: 'Check for Understanding', content: S`If $\rho$ is written in its own eigenbasis with eigenvalues $\lambda_i\ge 0$ summing to $1$, then $\sum_i\lambda_i^2\le \sum_i\lambda_i=1$, with equality only when one eigenvalue is $1$ and all others are $0$.` }
      ]
    },
    cliffhanger: {
      question: 'When a system exchanges both energy and particles with a reservoir, what extra parameter weights each added particle?',
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'grand-canonical',
      label: 'Open Grand Canonical Ensemble'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`Enter the difference in purity $\operatorname{Tr}(\rho_{\mathrm{pure}}^2)-\operatorname{Tr}(\rho_{\mathrm{mix}}^2)$ between the pure state $|+x\rangle\langle +x|$ and the equal incoherent mixture $I/2$.`,
        accept: [0.5, '1/2'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.5',
        hint: S`<p>Evaluate purity of a pure state and purity of $\operatorname{diag}(1/2,1/2)$.</p>`,
        explanation: S`$\operatorname{Tr}(\rho_{\mathrm{pure}}^2)=1$ and $\operatorname{Tr}((I/2)^2)=1/4+1/4=1/2$, so their difference is $0.5$.`,
        solution: S`$1-0.5=0.5$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A colleague inspects the $z$-basis diagonal entries of an unknown qubit density matrix, sees $(1/2,1/2)$, and concludes the state is maximally mixed.`,
        options: [
          S`Check off-diagonal entries $\rho_{01}$ or measure in another basis such as $S_x$ before concluding purity`,
          'Accept the conclusion because diagonal entries fix the entire density matrix',
          S`Check only whether $\operatorname{Tr}(\rho)=1$`,
          'Compute the determinant alone without checking unit trace'
        ],
        correctIndex: 0,
        explanation: S`Pure states on the equator of the Bloch sphere (like $|+x\rangle$ and $|+y\rangle$) also have $z$-basis populations $(1/2,1/2)$.`,
        wrongExplanations: {
          1: 'Off-diagonal coherences encode phase relations absent from diagonal populations.',
          2: 'Unit trace holds for every valid pure and mixed state alike.',
          3: S`Measuring $\operatorname{Tr}(\rho^2)$ or off-diagonals directly identifies coherence.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A qubit has density matrix $\rho=\operatorname{diag}(0.8,0.2)$ in the $z$ basis. Compute its purity $\operatorname{Tr}(\rho^2)$ and $\langle\sigma_z\rangle=\operatorname{Tr}(\rho\sigma_z)$.`,
        steps: [
          { given: S`With $\sigma_z=\operatorname{diag}(1,-1)$, multiply diagonal entries elementwise.` },
          { prompt: S`Enter the purity $\operatorname{Tr}(\rho^2)=0.8^2+0.2^2$.`, accept: [0.68, '17/25'], tolerance: 1e-6, placeholder: 'e.g. 0.68', explanation: S`$0.64+0.04=0.68<1$, confirming a mixed state.`, wrongHint: S`Add $0.64$ and $0.04$.` },
          { prompt: S`Enter $\langle\sigma_z\rangle=0.8(1)+0.2(-1)$.`, accept: [0.6, '3/5'], tolerance: 1e-6, placeholder: 'e.g. 0.6', explanation: S`$0.8-0.2=0.6$.`, wrongHint: S`Subtract $0.2$ from $0.8$.` }
        ],
        completionMessage: S`Verified: purity is $0.68$ and $\langle\sigma_z\rangle=0.6$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to obtain the reduced state $\rho_A$ of spin $A$ from a pure two-spin state $|\Psi\rangle$.`,
        steps: [
          { content: S`Form the full bipartite density operator $\rho_{AB}=|\Psi\rangle\langle\Psi|$.` },
          { content: S`Select an orthonormal basis $\{|b_k\rangle\}$ for subsystem $B$.` },
          { content: S`Evaluate the partial trace $\rho_A=\sum_k \langle b_k|\rho_{AB}|b_k\rangle$.` },
          { content: S`Check $\operatorname{Tr}\rho_A=1$ and compute $\operatorname{Tr}(\rho_A^2)$ to test whether $A$ is entangled with $B$.` }
        ],
        explanation: S`Summing over a complete basis of $B$ yields a valid trace-1 reduced operator for $A$.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What three properties define a valid density operator $\rho$?`, back: S`Self-adjoint ($\rho^\dagger=\rho$), positive semidefinite ($\rho\ge 0$), and unit trace ($\operatorname{Tr}\rho=1$).` },
      { type: 'why', front: S`Why can a pure entangled two-particle state yield a mixed reduced state?`, back: S`Tracing out one partner drops correlations stored in the joint state, yielding $\operatorname{Tr}(\rho_A^2)<1$.` },
      { type: 'how', front: S`How do you compute the expectation of an observable $A$ from $\rho$?`, back: S`Take the trace $\langle A\rangle=\operatorname{Tr}(\rho A)$, which is invariant under unitary basis changes.` }
    ]
  });

  applyEnrichment('landau-quantum-statistical', 'grand-canonical', {
    hook: { html: S`<p>Fixing particle number $N$ in a many-body Fermi or Bose gas forces awkward global constraints. Coupling the system to a particle reservoir at chemical potential $\mu$ decouples every single-particle mode into an independent small sum.</p>` },
    definition: { html: S`<p>In the grand canonical ensemble at fixed $(T,V,\mu)$ with $\beta=1/(k_BT)>0$, microstate $(i,N)$ receives weight $e^{-\beta(E_{i,N}-\mu N)}/\Xi$, where $\Xi=\sum_{N,i}e^{-\beta(E_{i,N}-\mu N)}$ and the grand potential is $\Omega=-k_BT\ln\Xi$.</p>` },
    formalDefinitions: [
      { term: 'Mean Particle Number', symbol: S`\langle N\rangle = \frac{1}{\beta}\left(\frac{\partial\ln\Xi}{\partial\mu}\right)_{T,V} = -\left(\frac{\partial\Omega}{\partial\mu}\right)_{T,V}`, definition: S`Dimensionless average particle count. Fixed-$T,V$ assumption holds energy levels fixed during differentiation.` },
      { term: 'Particle Number Variance', symbol: S`\operatorname{Var}(N) = \frac{1}{\beta}\left(\frac{\partial\langle N\rangle}{\partial\mu}\right)_{T,V} \ge 0`, definition: S`Second derivative of $\ln\Xi$ links particle fluctuations to chemical response $\partial_\mu\langle N\rangle$, with units of inverse energy for the derivative.` }
    ],
    stuckGuide: { html: S`<ol><li>Include both energy $E$ and particle count $N$ in the exponent $-\beta(E-\mu N)$.</li><li>Verify whether the particle reservoir fixes $\mu$ (grand canonical) or $N$ (canonical).</li><li>Factor $\Xi=\prod_k \Xi_k$ whenever single-particle modes are independent.</li><li>Remember that $\mu$ can be negative, zero, or positive depending on statistics and energy zero.</li></ol>` },
    selfStudyGuide: {
      title: 'Grand Canonical Ensemble Study Notes',
      intro: S`Trade a hard fixed-$N$ constraint for a chemical potential multiplier $\mu$.`,
      cards: [
        { title: 'Core Task', content: S`Compute grand partition functions $\Xi$, mean particle number $\langle N\rangle$, grand potential $\Omega$, and variance $\operatorname{Var}(N)$ for open systems.` },
        { title: 'Method', content: S`Sum $\Xi=\sum_N e^{\beta\mu N}Z_N$, compute $\Omega=-k_BT\ln\Xi$, and differentiate with respect to $\mu$ at fixed $(T,V)$ for $\langle N\rangle$ and $\operatorname{Var}(N)$.` },
        { title: 'Contrasting / Limiting Case', content: S`At $\mu=\epsilon$, a single fermionic mode has equal empty and occupied weights ($1$ and $1$), giving $\langle n\rangle=1/2$ and maximal variance $\operatorname{Var}(n)=1/4$.` },
        { title: 'When This Method Fails', content: S`Small closed systems with strictly conserved $N$ in a heat bath show no particle fluctuations and require the canonical ensemble. At phase coexistence or Bose condensation, $\mu$ pins near a boundary and fluctuations can become macroscopic.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why Particle Fluctuations Cannot Be Negative',
      intro: S`Differentiate $\ln\Xi$ twice with respect to $\beta\mu$.`,
      sections: [
        { title: 'Core Argument', content: S`Treat $\alpha=\beta\mu$ as the control parameter with $T,V$ held fixed: $\Xi=\sum_s e^{-\beta E_s+\alpha N_s}$. Then $\partial_\alpha\ln\Xi=\langle N\rangle$.` },
        { title: 'Worked Transfer Chain', content: S`A second derivative gives $\partial_\alpha^2\ln\Xi=\langle N^2\rangle-\langle N\rangle^2=\operatorname{Var}(N)\ge 0$. Converting back via $\partial_\alpha=\beta^{-1}\partial_\mu$ yields $\partial_\mu\langle N\rangle=\beta\operatorname{Var}(N)\ge 0$, guaranteeing $\langle N\rangle$ rises monotonically with $\mu$.` },
        { title: 'Check for Understanding', content: S`For one fermionic mode with $n\in\{0,1\}$, $\langle n\rangle=p$, so $\operatorname{Var}(n)=p(1-p)$ and $\partial_\mu\langle n\rangle=\beta p(1-p)$, peaking at $\mu=\epsilon$ ($p=1/2$).` }
      ]
    },
    cliffhanger: {
      question: S`Why does a finite partition function stay completely smooth in $T$ and $h$, while a macroscopic system can exhibit a sharp phase transition?`,
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'phase-transitions',
      label: 'Open Phase Transitions'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A single fermionic mode has $\beta(\epsilon-\mu)=-\ln 4$. Enter its mean occupation $\langle n\rangle$ as a decimal.`,
        accept: [0.8, '4/5'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.8',
        hint: S`<p>Compute $e^{\beta(\epsilon-\mu)}=e^{-\ln 4}=1/4$ and substitute into $1/[e^{\beta(\epsilon-\mu)}+1]$.</p>`,
        explanation: S`$\langle n\rangle=1/(1/4+1)=4/5=0.8$. Because $\mu>\epsilon$, occupancy exceeds $1/2$.`,
        solution: S`$\langle n\rangle=4/5=0.8$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You are studying a small trapped gas of strictly fixed $N=5$ particles inside a closed box with a thermal bath at temperature $T$.`,
        options: [
          S`Use the canonical ensemble because energy exchanges while $N$ is strictly fixed`,
          S`Use the grand canonical ensemble and report $\operatorname{Var}(N)>0$ as exact`,
          S`Set $\mu=0$ regardless of density`,
          S`Replace $e^{-\beta E}$ with $e^{-\beta(E-\mu N)}$ and drop the fixed-$N$ constraint`
        ],
        correctIndex: 0,
        explanation: S`Exact fixed particle number in a small system matches the canonical ensemble; grand-canonical equivalence requires the thermodynamic limit.`,
        wrongExplanations: {
          1: S`Grand-canonical particle variance is unphysical when $N$ cannot actually fluctuate in a tiny closed box.`,
          2: S`Setting $\mu=0$ is valid only for nonconserved species such as photons.`,
          3: 'Dropping the constraint changes the physical system being modeled.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A single fermionic mode at $\beta=4\,\mathrm{eV}^{-1}$ has mean occupancy $\langle n\rangle=0.25$. Find $\operatorname{Var}(n)$ and $\partial_\mu\langle n\rangle$.`,
        steps: [
          { given: S`Since $n\in\{0,1\}$, we have $n^2=n$, so $\operatorname{Var}(n)=\langle n\rangle(1-\langle n\rangle)$.` },
          { prompt: S`Enter $\operatorname{Var}(n)=0.25(0.75)$.`, accept: [0.1875, '3/16'], tolerance: 1e-6, placeholder: 'e.g. 0.1875', explanation: S`$0.25\times 0.75=3/16=0.1875$.`, wrongHint: S`Multiply $1/4$ by $3/4$.` },
          { prompt: S`Enter $\partial_\mu\langle n\rangle=\beta\operatorname{Var}(n)$ in $\mathrm{eV}^{-1}$.`, accept: [0.75, '3/4'], tolerance: 1e-6, placeholder: 'e.g. 0.75', explanation: S`$4\times 0.1875=0.75\,\mathrm{eV}^{-1}$.`, wrongHint: S`Multiply $\operatorname{Var}(n)$ by $\beta=4$.` }
        ],
        completionMessage: S`Verified: $\operatorname{Var}(n)=0.1875$ and $\partial_\mu\langle n\rangle=0.75\,\mathrm{eV}^{-1}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive the Fermi–Dirac occupancy of one mode of energy $\epsilon$ from the grand canonical ensemble.`,
        steps: [
          { content: S`List the two allowed occupations: $n=0$ (energy $0$) and $n=1$ (energy $\epsilon$).` },
          { content: S`Form the grand partition sum $\Xi=1+e^{-\beta(\epsilon-\mu)}$.` },
          { content: S`Compute $\Omega=-k_BT\ln\Xi$ or divide the $n=1$ weight by $\Xi$.` },
          { content: S`Simplify to obtain $\langle n\rangle=1/[e^{\beta(\epsilon-\mu)}+1]$.` }
        ],
        explanation: S`Factorizing single-mode weights turns a many-body problem into a two-term sum.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`Which variables are fixed and which fluctuate in the grand canonical ensemble?`, back: S`$(T,V,\mu)$ are fixed by the reservoir, while total energy $E$ and particle number $N$ fluctuate.` },
      { type: 'why', front: S`Why is $\langle N\rangle$ always a nondecreasing function of chemical potential $\mu$ at fixed $(T,V)$?`, back: S`Because $\partial_\mu\langle N\rangle=\beta\operatorname{Var}(N)\ge 0$ for $\beta>0$.` },
      { type: 'how', front: S`How do you compute $\Omega$ and $\langle N\rangle$ from $\Xi$?`, back: S`$\Omega=-k_BT\ln\Xi$ and $\langle N\rangle=-(\partial\Omega/\partial\mu)_{T,V}=\beta^{-1}(\partial\ln\Xi/\partial\mu)_{T,V}$.` }
    ]
  });

  applyEnrichment('landau-quantum-statistical', 'phase-transitions', {
    hook: { html: S`<p>A finite set of $100$ interacting spins can show an arbitrarily steep magnetization curve near $T_c$, yet its exact partition function $Z(T,h)$ is a finite sum of positive exponentials and never develops a mathematical kink.</p>` },
    definition: { html: S`<p>An equilibrium phase transition is a nonanalyticity in the free energy density $f(T,h)=-\lim_{N\to\infty}(k_BT/N)\ln Z_N$ arising strictly in the thermodynamic limit. Spontaneous symmetry breaking uses a noncommuting order of limits: take $N\to\infty$ before sending symmetry-breaking field $h\to 0$.</p>` },
    formalDefinitions: [
      { term: 'Mean-Field Ising Free Energy', symbol: S`f(m) = \tfrac12 Jm^2 - k_BT\ln[2\cosh(\beta(Jm+h))]`, definition: S`Phenomenological/variational model per spin with coupling $J>0$, energy field $h$, and order parameter $m\in[-1,1]$. Stationary points obey $m=\tanh[\beta(Jm+h)]$.` },
      { term: 'Order-of-Limits Criterion', symbol: S`\lim_{h\to 0^+}\lim_{N\to\infty}\langle m\rangle \ne \lim_{N\to\infty}\lim_{h\to 0^+}\langle m\rangle`, definition: S`Distinguishes spontaneous symmetry breaking ($m_s\ne 0$ for $T< T_c$) from finite-system spin-reversal averaging ($\langle m\rangle=0$ at exact $h=0$).` }
    ],
    stuckGuide: { html: S`<ol><li>Check system size: finite sums of analytic positive terms stay analytic at $T>0$.</li><li>Identify the order parameter and its symmetry transformation (e.g. $m\to -m$).</li><li>Expand $f(m)$ near $m=0$ to locate where the quadratic stability coefficient changes sign.</li><li>State whether the result uses mean-field theory and note that fluctuations can modify low-dimensional transitions.</li></ol>` },
    selfStudyGuide: {
      title: 'Phase Transitions and Symmetry Study Notes',
      intro: 'Treat sharp transitions as limiting phenomena governed by order of limits and symmetry.',
      cards: [
        { title: 'Core Task', content: S`Distinguish finite crossovers from thermodynamic-limit transitions, test symmetry cancellation at $h=0$, and locate mean-field instability thresholds.` },
        { title: 'Method', content: S`Expand $\ln\cosh x = x^2/2 - x^4/12 + O(x^6)$ to find the quadratic coefficient $c_2(T)=J/2-J^2/(2k_BT)$ in $f(m)$, setting $c_2(T_c)=0$.` },
        { title: 'Contrasting / Limiting Case', content: S`For $T>T_c$, $c_2>0$ and $m=0$ is the unique global minimum. For $T< T_c$, $c_2<0$ makes $m=0$ a local maximum while two symmetric minima $\pm m_s$ emerge.` },
        { title: 'When This Method Fails', content: S`Mean-field theory predicts a transition in 1D Ising chains where fluctuations destroy long-range order at every $T>0$. Steep graphs at finite $N$ are crossovers rather than exact singularities.` }
      ]
    },
    universityWalkthrough: {
      title: S`Stability Flip at $T_c$ from a Local Taylor Expansion`,
      intro: 'Connect the sign of the quadratic free-energy term to symmetry breaking.',
      sections: [
        { title: 'Core Argument', content: S`At $h=0$, $f(m)=\frac12 Jm^2 - k_BT\ln[2\cosh(\beta Jm)]$. Because $\cosh$ is even, $f(-m)=f(m)$, forbidding odd powers of $m$.` },
        { title: 'Worked Transfer Chain', content: S`Insert $\ln\cosh(\beta Jm)=\frac12\beta^2 J^2 m^2 - \frac{1}{12}\beta^4 J^4 m^4 + O(m^6)$ into $f(m)$ to obtain $f(m)=-k_BT\ln 2 + \frac{J}{2}(1-J/(k_BT))m^2 + \frac{J^4}{12(k_BT)^3}m^4 + O(m^6)$. The coefficient of $m^2$ switches from positive to negative at $k_BT_c=J$.` },
        { title: 'Check for Understanding', content: S`At $T=T_c$, the quadratic term vanishes while the quartic coefficient $J/12>0$ remains positive, keeping $m=0$ stable against large fluctuations.` }
      ]
    },
    cliffhanger: {
      question: 'When a weak external interaction perturbs an isolated energy level of a solvable quantum Hamiltonian, how do its energy and eigenstate shift?',
      targetModuleId: 'landau-advanced-quantum',
      targetTopicId: 'nondegenerate-perturbation',
      label: 'Open Nondegenerate Perturbation'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`In $f(m)=-k_BT\ln 2 + c_2 m^2 + O(m^4)$ with $c_2=J/2-J^2/(2k_BT)$, let $J=6\,\mathrm{meV}$ and $k_BT=2\,\mathrm{meV}$. Enter $c_2$ in meV.`,
        accept: [-6],
        tolerance: 0,
        placeholder: 'Enter meV',
        hint: S`<p>Substitute $J=6$ and $k_BT=2$ directly into $J/2-J^2/(2k_BT)$.</p>`,
        explanation: S`$c_2=6/2-36/4=3-9=-6\,\mathrm{meV}$. The negative sign signals instability of $m=0$.`,
        solution: S`$c_2=3-9=-6\,\mathrm{meV}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A simulation of $N=12$ Ising spins at $h=0$ produces $\langle m\rangle=0$ at every temperature down to $T\ll T_c$.`,
        options: [
          S`Recognize exact spin-reversal symmetry at finite $N$; apply a tiny field $h\to 0^+$ after increasing $N$, or track $\langle|m|\rangle$`,
          S`Conclude the Ising interaction constant $J$ must be zero`,
          'Assume the random number generator failed to sample low energies',
          'Claim no ordered phase can ever exist in the thermodynamic limit'
        ],
        correctIndex: 0,
        explanation: S`Every spin configuration pairs with its inverted partner of equal Boltzmann weight at $h=0$, forcing $\langle m\rangle=0$ identically for finite $N$.`,
        wrongExplanations: {
          1: S`Even strong ferromagnetic coupling gives $\langle m\rangle=0$ at exact zero field for finite $N$.`,
          2: S`Proper ergodic sampling produces exact cancellation between $+m$ and $-m$ sectors.`,
          3: S`In $d\ge 2$, taking $N\to\infty$ before $h\to 0^+$ reveals spontaneous magnetization.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For the mean-field Ising model with $J=4\,\mathrm{meV}$, find $k_BT_c$ and the quadratic coefficient $c_2=J/2-J^2/(2k_BT)$ at $k_BT=8\,\mathrm{meV}$.`,
        steps: [
          { given: S`Instability occurs when $c_2=0$, giving $J/2=J^2/(2k_BT_c)$.` },
          { prompt: S`Enter the critical scale $k_BT_c$ in meV.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$k_BT_c=J=4\,\mathrm{meV}$.`, wrongHint: S`Solve $J/2=J^2/(2k_BT_c)$ with $J=4$.` },
          { prompt: S`Enter $c_2$ in meV at $k_BT=8\,\mathrm{meV}$.`, accept: [1], tolerance: 0, placeholder: 'Number', explanation: S`$c_2=4/2-16/16=2-1=1\,\mathrm{meV}>0$, confirming $m=0$ is stable above $T_c$.`, wrongHint: S`Compute $2-16/(2\cdot 8)$.` }
        ],
        completionMessage: S`Verified: $k_BT_c=4\,\mathrm{meV}$ and $c_2=1\,\mathrm{meV}$ at $k_BT=8\,\mathrm{meV}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to locate a mean-field symmetry-breaking threshold from $f(m)$.`,
        steps: [
          { content: S`Identify the symmetry of $f(m)$ at $h=0$ (here $f(-m)=f(m)$).` },
          { content: S`Expand $f(m)$ in a Taylor series around the symmetric point $m=0$.` },
          { content: S`Set the coefficient of $m^2$ to zero to solve for $T_c$.` },
          { content: S`Check that the coefficient of $m^4$ is positive so $f(m)$ remains bounded below.` }
        ],
        explanation: S`Stability sign change in $m^2$ combined with positive $m^4$ yields a continuous transition in mean field.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What distinguishes a sharp equilibrium phase transition from a finite-system crossover?`, back: S`A true transition requires a nonanalyticity in the free energy density emerging in the thermodynamic limit ($N\to\infty$).` },
      { type: 'why', front: S`Why does $\langle m\rangle$ vanish identically at $h=0$ for a finite Ising model?`, back: S`Global spin reversal maps every configuration of magnetization $+m$ to an equal-energy, equal-weight partner of magnetization $-m$.` },
      { type: 'how', front: S`How do you compute spontaneous magnetization mathematically?`, back: S`Take the thermodynamic limit $N\to\infty$ first at nonzero symmetry-breaking field $h$, then let $h\to 0^+$.` }
    ]
  });

  /* ============================================================
     MODULE 2: landau-advanced-quantum (7 topics)
     ============================================================ */

  applyEnrichment('landau-advanced-quantum', 'nondegenerate-perturbation', {
    hook: { html: S`<p>Adding a tiny off-diagonal coupling $\lambda=0.01$ between two levels separated by energy $4$ shifts the energy by only $\lambda^2/4=2.5\times 10^{-5}$. Shrink the gap from $4$ to $0.001$ and the exact same formula blows up by a factor of $4000$, signaling breakdown of the isolated-level expansion.</p>` },
    definition: { html: S`<p>For $H(\lambda)=H_0+\lambda V$ with real dimensionless $\lambda$, Hermitian $V$, and an isolated nondegenerate eigenstate $H_0|n\rangle=E_n^{(0)}|n\rangle$, Rayleigh–Schrödinger perturbation theory expands $E_n(\lambda)=E_n^{(0)}+\lambda E_n^{(1)}+\lambda^2 E_n^{(2)}+O(\lambda^3)$ whenever $|\lambda V_{mn}|\ll |E_n^{(0)}-E_m^{(0)}|$ for every $m\ne n$.</p>` },
    formalDefinitions: [
      { term: 'First- and Second-Order Energy Shifts', symbol: S`E_n^{(1)}=\langle n|V|n\rangle,\quad E_n^{(2)}=\sum_{m\ne n}\frac{|\langle m|V|n\rangle|^2}{E_n^{(0)}-E_m^{(0)}}`, definition: S`Valid for isolated nondegenerate eigenstates of $H_0$. Ground-state $E_0^{(2)}$ is always nonpositive because every denominator $E_0^{(0)}-E_m^{(0)}$ is negative.` },
      { term: 'Validity Ratio', symbol: S`\left|\frac{\lambda\langle m|V|n\rangle}{E_n^{(0)}-E_m^{(0)}}\right| \ll 1`, definition: S`Dimensionless control parameter required for the first-order state correction to remain small across every $m\ne n$.` }
    ],
    stuckGuide: { html: S`<ol><li>Confirm the unperturbed eigenvalue $E_n^{(0)}$ is strictly nondegenerate and well separated from neighboring levels.</li><li>Keep track of the sign in the denominator: $E_n^{(0)}-E_m^{(0)}$ puts the perturbed state first.</li><li>Verify that the perturbation parameter $\lambda$ multiplies $E_n^{(1)}$ linearly and $E_n^{(2)}$ quadratically.</li><li>If any gap is comparable to or smaller than $|\lambda V_{mn}|$, switch to exact diagonalization inside the near-degenerate subspace.</li></ol>` },
    selfStudyGuide: {
      title: 'Nondegenerate Perturbation Study Notes',
      intro: 'Control every term by the ratio of coupling matrix element to energy gap.',
      cards: [
        { title: 'Core Task', content: S`Calculate first- and second-order energy shifts and judge when the nondegenerate series remains trustworthy.` },
        { title: 'Method', content: S`Compute $E_n^{(1)}=V_{nn}$ directly from the unperturbed eigenstate. Sum $|V_{mn}|^2/(E_n^{(0)}-E_m^{(0)})$ over all $m\ne n$ for $E_n^{(2)}$.` },
        { title: 'Contrasting / Limiting Case', content: S`For the ground state $n=0$, every term in $E_0^{(2)}$ is nonpositive, guaranteeing that second-order level repulsion pushes the ground energy downward. For a two-level system, exact eigenvalues confirm the series to $O(\lambda^2)$.` },
        { title: 'When This Method Fails', content: S`Vanishing or tiny gaps ($E_n^{(0)}\approx E_m^{(0)}$) cause denominators to explode. Strong couplings ($\lambda\sim 1$ relative to gaps) or singular potentials invalidate low-order truncations.` }
      ]
    },
    universityWalkthrough: {
      title: 'Level Repulsion from a Two-State Benchmark',
      intro: 'Compare the exact square root with the perturbative expansion term by term.',
      sections: [
        { title: 'Core Argument', content: S`Take $H(\lambda)=\begin{pmatrix}0&\lambda g\\\lambda g&\Delta\end{pmatrix}$ with $\Delta>0$ and real $g$. Exact eigenvalues are $\frac{\Delta}{2}\mp\sqrt{(\Delta/2)^2+\lambda^2 g^2}$.` },
        { title: 'Worked Transfer Chain', content: S`Factor out $\Delta/2$ and expand $\sqrt{1+4\lambda^2 g^2/\Delta^2}=1+2\lambda^2 g^2/\Delta^2+O(\lambda^4)$. The lower eigenvalue becomes $-\lambda^2 g^2/\Delta + O(\lambda^4)$, matching $E_0^{(1)}=0$ and $E_0^{(2)}=|g|^2/(0-\Delta)=-g^2/\Delta$.` },
        { title: 'Check for Understanding', content: S`The binomial series converges only for $|2\lambda g/\Delta|<1$. At $|\lambda g|\gg\Delta$, the eigenvalues approach $\pm|\lambda g|$, which behaves linearly in $\lambda$ rather than quadratically.` }
      ]
    },
    cliffhanger: {
      question: S`When two unperturbed levels share the exact same energy $E_0$, how do you resolve the vanishing denominator at first order?`,
      targetModuleId: 'landau-advanced-quantum',
      targetTopicId: 'degenerate-perturbation',
      label: 'Open Degenerate Perturbation'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`Let $H_0=\operatorname{diag}(1,6)$ and $V=\begin{pmatrix}0&2\\2&3\end{pmatrix}$ in energy units. Enter the second-order energy coefficient $E_0^{(2)}$ for the lower level ($E_0^{(0)}=1$).`,
        accept: [-0.8, '-4/5'],
        tolerance: 1e-6,
        placeholder: 'e.g. -0.8',
        hint: S`<p>Evaluate $|V_{10}|^2/(E_0^{(0)}-E_1^{(0)})$.</p>`,
        explanation: S`$E_0^{(2)}=2^2/(1-6)=4/(-5)=-0.8$.`,
        solution: S`$E_0^{(2)}=-4/5=-0.8$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A two-level system has unperturbed energies $E_1^{(0)}=5.00\,\mathrm{eV}$ and $E_2^{(0)}=5.01\,\mathrm{eV}$, coupled by $\lambda V_{12}=0.20\,\mathrm{eV}$.`,
        options: [
          S`Diagonalize the $2\times 2$ Hamiltonian inside the near-degenerate subspace directly`,
          S`Apply second-order nondegenerate perturbation theory with gap $0.01\,\mathrm{eV}$`,
          S`Ignore the off-diagonal term because $0.20\,\mathrm{eV}\ll 5\,\mathrm{eV}$`,
          S`Set the energy shift equal to $V_{11}$ alone`
        ],
        correctIndex: 0,
        explanation: S`Coupling $0.20\,\mathrm{eV}$ is $20$ times the gap $0.01\,\mathrm{eV}$, making the nondegenerate expansion invalid.`,
        wrongExplanations: {
          1: S`The ratio $|V_{12}/\Delta E|=20$ causes the perturbative series to diverge catastrophically.`,
          2: 'What matters is coupling relative to the level gap, not relative to absolute energy zero.',
          3: 'Off-diagonal coupling dominates when it far exceeds the gap.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For $H_0=\operatorname{diag}(0,5)$ and $V=\begin{pmatrix}3&2\\2&-1\end{pmatrix}$, find $E_0^{(1)}$ and $E_0^{(2)}$ for the lower unperturbed state $|0\rangle$.`,
        steps: [
          { given: S`The lower unperturbed state is $(1,0)^T$ with $E_0^{(0)}=0$, coupled to $(0,1)^T$ with $E_1^{(0)}=5$.` },
          { prompt: S`Enter the first-order coefficient $E_0^{(1)}=\langle 0|V|0\rangle$.`, accept: [3], tolerance: 0, placeholder: 'Number', explanation: S`$V_{00}=3$.`, wrongHint: S`Read the upper-left entry of $V$.` },
          { prompt: S`Enter the second-order coefficient $E_0^{(2)}=|V_{10}|^2/(E_0^{(0)}-E_1^{(0)})$.`, accept: [-0.8, '-4/5'], tolerance: 1e-6, placeholder: 'e.g. -0.8', explanation: S`$2^2/(0-5)=-4/5=-0.8$.`, wrongHint: S`Divide $2^2$ by $(0-5)$.` }
        ],
        completionMessage: S`Verified: $E_0(\lambda)=3\lambda-0.8\lambda^2+O(\lambda^3)$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the energy of a nondegenerate state $|n\rangle$ through $O(\lambda^2)$.`,
        steps: [
          { content: S`Verify $E_n^{(0)}$ is isolated and $|\lambda V_{mn}|\ll |E_n^{(0)}-E_m^{(0)}|$ for all $m\ne n$.` },
          { content: S`Compute the first-order shift $\lambda\langle n|V|n\rangle$.` },
          { content: S`Sum $\lambda^2|\langle m|V|n\rangle|^2/(E_n^{(0)}-E_m^{(0)})$ over all $m\ne n$.` },
          { content: S`Combine $E_n^{(0)}+\lambda E_n^{(1)}+\lambda^2 E_n^{(2)}$ and check sign consistency for the ground state.` }
        ],
        explanation: S`Checking the gap ratio before summing guarantees the truncated series is meaningful.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the second-order energy correction $E_n^{(2)}$ in nondegenerate perturbation theory?`, back: S`$E_n^{(2)}=\sum_{m\ne n}|\langle m|V|n\rangle|^2/(E_n^{(0)}-E_m^{(0)})$.` },
      { type: 'why', front: S`Why is the second-order shift of a nondegenerate ground state always nonpositive?`, back: S`Every numerator $|\langle m|V|0\rangle|^2\ge 0$ while every denominator $E_0^{(0)}-E_m^{(0)}<0$.` },
      { type: 'how', front: S`How do you test whether nondegenerate perturbation theory is reliable for state $|n\rangle$?`, back: S`Check that $|\lambda\langle m|V|n\rangle/(E_n^{(0)}-E_m^{(0)})|\ll 1$ for every coupled state $m\ne n$.` }
    ]
  });

  applyEnrichment('landau-advanced-quantum', 'degenerate-perturbation', {
    hook: { html: S`<p>Two degenerate states share $V_{11}=V_{22}=0$. Looking at diagonal entries alone suggests zero splitting, yet a nonzero off-diagonal element $V_{12}=2$ immediately splits them to $E_0\pm 2\lambda$.</p>` },
    definition: { html: S`<p>When $d$ orthonormal eigenstates $\{|i\rangle\}$ of $H_0$ share energy $E_0$, first-order degenerate perturbation theory restricts $V$ to the $d$-dimensional eigenspace, forming $W_{ij}=\langle i|V|j\rangle$. The eigenvalues of $W$ are the first-order shifts $E^{(1)}$, and its eigenvectors are the correct zeroth-order "good" basis combinations.</p>` },
    formalDefinitions: [
      { term: 'Degenerate Subspace Matrix', symbol: S`W_{ij} = \langle i|V|j\rangle \quad (1\le i,j\le d)`, definition: S`Hermitian $d\times d$ block of $V$ inside the degenerate eigenspace of $E_0$. Eigenvalues give first-order splittings even when diagonal entries vanish.` },
      { term: 'Avoided-Crossing Model', symbol: S`E_\pm(\delta) = \pm\sqrt{\delta^2 + |g|^2}`, definition: S`Exact spectrum of $\begin{pmatrix}\delta&g\\g^*&-\delta\end{pmatrix}$ for real detuning $\delta$ and coupling $g$. Minimum gap equals $2|g|$ at $\delta=0$.` }
    ],
    stuckGuide: { html: S`<ol><li>Identify the full degenerate (or nearly degenerate) subspace sharing $E_0$.</li><li>Assemble the entire Hermitian matrix $W_{ij}=\langle i|V|j\rangle$, including off-diagonal terms.</li><li>Diagonalize $W$ to find eigenvalues (first-order shifts) and eigenvectors (correct basis).</li><li>Check whether a symmetry operator commuting with both $H_0$ and $V$ already diagonalizes $W$.</li></ol>` },
    selfStudyGuide: {
      title: 'Degenerate Perturbation and Avoided Crossings Study Notes',
      intro: 'Diagonalize inside the degenerate block before trusting any basis label.',
      cards: [
        { title: 'Core Task', content: S`Compute first-order energy splittings for degenerate multiplets and determine minimum gaps and branches across avoided crossings.` },
        { title: 'Method', content: S`Build $W_{ij}=\langle i|V|j\rangle$, solve $\det(W-\mu I)=0$, and compute eigenvectors of $W$. For two-level crossings, evaluate $E_\pm=\pm\sqrt{\delta^2+|g|^2}$.` },
        { title: 'Contrasting / Limiting Case', content: S`If $g=0$ (for example forbidden by symmetry), levels cross linearly at $\delta=0$ with energies $\pm\delta$. If $g\ne 0$, the levels repel and maintain minimum separation $2|g|$.` },
        { title: 'When This Method Fails', content: S`If $W$ itself has repeated eigenvalues, first-order theory leaves residual degeneracy requiring second-order effective coupling via distant states. Large couplings mixing distant multiplets invalidate projecting onto the $d$-state block alone.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why an Arbitrary Degenerate Basis Fails',
      intro: 'Connect zero-denominator errors to eigenvector selection.',
      sections: [
        { title: 'Core Argument', content: S`If $W$ is not diagonal in your initial basis $\{|1\rangle,|2\rangle\}$, then $V_{21}\ne 0$ while $E_1^{(0)}-E_2^{(0)}=0$, breaking the nondegenerate state expansion immediately.` },
        { title: 'Worked Transfer Chain', content: S`Transforming to the eigenbasis of $W$ sets all off-diagonal couplings within the degenerate block to zero. For $W=\begin{pmatrix}0&g\\g&0\end{pmatrix}$ with real $g>0$, the good basis is $(|1\rangle\pm|2\rangle)/\sqrt2$ with first-order energies $E_0\pm\lambda g$.` },
        { title: 'Check for Understanding', content: S`In the avoided-crossing Hamiltonian $\begin{pmatrix}\delta&g\\g&-\delta\end{pmatrix}$, far from resonance ($|\delta|\gg|g|$) the eigenstates approach the bare basis states; right at $\delta=0$, they are equal superpositions separated by $2|g|$.` }
      ]
    },
    cliffhanger: {
      question: 'How does switching between uncoupled and coupled angular-momentum bases diagonalize a rotationally invariant spin interaction?',
      targetModuleId: 'landau-advanced-quantum',
      targetTopicId: 'angular-momentum-coupling',
      label: 'Open Angular Momentum Coupling'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A degenerate subspace perturbation matrix is $W=\begin{pmatrix}1&3\\3&1\end{pmatrix}$ in energy units. Enter the larger first-order energy eigenvalue of $W$.`,
        accept: [4],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Solve $\det(W-\mu I)=(1-\mu)^2-9=0$.</p>`,
        explanation: S`Eigenvalues satisfy $1-\mu=\pm 3$, giving $\mu=4$ and $\mu=-2$. The larger value is $4$.`,
        solution: S`$\mu_{\max}=1+3=4$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`Two unperturbed states share energy $E_0$. A symmetry operator $P$ commutes with both $H_0$ and $V$ and has distinct eigenvalues $+1$ and $-1$ on the two states.`,
        options: [
          S`Use the $P$ eigenstates directly because $\langle +|V|-\rangle=0$, diagonalizing $W$ immediately`,
          'Ignore the symmetry and add random rotations',
          'Assume both first-order shifts must equal zero',
          S`Set the off-diagonal coupling equal to $E_0$`
        ],
        correctIndex: 0,
        explanation: S`Commutation $[P,V]=0$ forces $V$ to be block-diagonal across distinct $P$ eigenvalues, automatically yielding the good basis.`,
        wrongExplanations: {
          1: S`Random rotations reintroduce off-diagonal terms inside $W$.`,
          2: S`Diagonal matrix elements $\langle +|V|+\rangle$ and $\langle -|V|-\rangle$ can differ and split the degeneracy.`,
          3: S`Symmetry selection rules zero out the coupling rather than equating it to $E_0$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`An avoided-crossing model $H=\begin{pmatrix}\delta&g\\g&-\delta\end{pmatrix}$ has $\delta=4\,\mathrm{meV}$ and $g=3\,\mathrm{meV}$. Find the upper energy eigenvalue $E_+$ and full gap $E_+-E_-$.`,
        steps: [
          { given: S`The eigenvalues are $E_\pm=\pm\sqrt{\delta^2+g^2}$.` },
          { prompt: S`Enter the upper eigenvalue $E_+$ in meV.`, accept: [5], tolerance: 0, placeholder: 'Number', explanation: S`$\sqrt{4^2+3^2}=\sqrt{25}=5\,\mathrm{meV}$.`, wrongHint: S`Compute $\sqrt{16+9}$.` },
          { prompt: S`Enter the full energy separation $E_+-E_-$ in meV.`, accept: [10], tolerance: 0, placeholder: 'Number', explanation: S`$5-(-5)=10\,\mathrm{meV}$.`, wrongHint: S`Subtract $E_-=-5$ from $E_+=5$.` }
        ],
        completionMessage: S`Verified: $E_+=5\,\mathrm{meV}$ and full gap is $10\,\mathrm{meV}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute first-order energy shifts for a $d$-fold degenerate eigenvalue $E_0$.`,
        steps: [
          { content: S`Select an orthonormal basis $\{|1\rangle,\ldots,|d\rangle\}$ spanning the $E_0$ eigenspace.` },
          { content: S`Form the $d\times d$ Hermitian matrix $W_{ij}=\langle i|V|j\rangle$.` },
          { content: S`Diagonalize $W$ (using symmetry if available) to find its eigenvalues $\mu_k$ and eigenvectors.` },
          { content: S`Write the perturbed branches as $E_k(\lambda)=E_0+\lambda\mu_k+O(\lambda^2)$.` }
        ],
        explanation: S`Diagonalizing $W$ eliminates intra-subspace zero-denominator divergences at leading order.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the minimum energy gap of $H=\begin{pmatrix}\delta&g\\g&-\delta\end{pmatrix}$ as real $\delta$ varies?`, back: S`$2|g|$, attained at $\delta=0$.` },
      { type: 'why', front: S`Why can a symmetry operator commuting with $H_0$ and $V$ simplify degenerate perturbation theory?`, back: S`Matrix elements of $V$ between states with different symmetry eigenvalues vanish, diagonalizing $W$ in whole or in blocks.` },
      { type: 'how', front: S`How do you handle a degenerate level when diagonal entries of $V$ vanish?`, back: S`Include all off-diagonal entries inside the degenerate subspace and diagonalize the full matrix $W$.` }
    ]
  });

  applyEnrichment('landau-advanced-quantum', 'angular-momentum-coupling', {
    hook: { html: S`<p>Two spin-$1/2$ particles have four independent product states $|\uparrow\uparrow\rangle,|\uparrow\downarrow\rangle,|\downarrow\uparrow\rangle,|\downarrow\downarrow\rangle$. Coupling them through an isotropic exchange term $J\mathbf S_1\cdot\mathbf S_2/\hbar^2$ splits them cleanly into one singlet ($-3J/4$) and three degenerate triplets ($+J/4$).</p>` },
    definition: { html: S`<p>Combining two angular momenta $\mathbf J_1$ and $\mathbf J_2$ into $\mathbf J=\mathbf J_1+\mathbf J_2$ decomposes the tensor-product space into total angular momentum multiplets $j=|j_1-j_2|,|j_1-j_2|+1,\ldots,j_1+j_2$, each of dimension $2j+1$.</p>` },
    formalDefinitions: [
      { term: 'Dimension Conservation', symbol: S`(2j_1+1)(2j_2+1) = \sum_{j=|j_1-j_2|}^{j_1+j_2} (2j+1)`, definition: S`Exact counting check confirming the coupled basis spans the same Hilbert space as the uncoupled product basis.` },
      { term: 'Dot-Product Identity', symbol: S`\mathbf S_1\cdot\mathbf S_2 = \tfrac12(\mathbf S^2 - \mathbf S_1^2 - \mathbf S_2^2)`, definition: S`Converts an interacting two-spin operator into a diagonal function of $s(s+1)\hbar^2$ in the coupled basis. Gives $-3\hbar^2/4$ ($s=0$) and $+\hbar^2/4$ ($s=1$) for two spin-$1/2$ particles.` }
    ],
    stuckGuide: { html: S`<ol><li>List allowed total $j$ from $|j_1-j_2|$ to $j_1+j_2$ in integer steps.</li><li>Check dimension sum $\sum(2j+1)=(2j_1+1)(2j_2+1)$ before doing any algebra.</li><li>Choose the product basis for individual $S_{1z},S_{2z}$ readouts and the coupled basis for $\mathbf S^2$ or $\mathbf S_1\cdot\mathbf S_2$.</li><li>Track the sign of exchange coupling $J$: $J>0$ puts the singlet lower; $J<0$ puts the triplet lower.</li></ol>` },
    selfStudyGuide: {
      title: 'Coupled Angular Momentum Study Notes',
      intro: 'Match the basis to the conserved operator before computing eigenvalues.',
      cards: [
        { title: 'Core Task', content: S`Determine allowed total-$j$ multiplets, verify Hilbert-space dimensions, and evaluate eigenvalues of $\mathbf J_1\cdot\mathbf J_2$.` },
        { title: 'Method', content: S`Apply the triangle rule for $j$, expand $\mathbf J^2=(\mathbf J_1+\mathbf J_2)^2$, and insert $\mathbf J^2\to j(j+1)\hbar^2$ in the coupled basis.` },
        { title: 'Contrasting / Limiting Case', content: S`The stretched state $|j_1+j_2, j_1+j_2\rangle$ equals the single product state $|j_1,j_1\rangle|j_2,j_2\rangle$. In contrast, $|1,0\rangle$ and $|0,0\rangle$ are symmetric and antisymmetric superpositions of $|\uparrow\downarrow\rangle$ and $|\downarrow\uparrow\rangle$.` },
        { title: 'When This Method Fails', content: S`Applying $\mathbf S_1\cdot\mathbf S_2$ directly to $|\uparrow\downarrow\rangle$ gives neither eigenvalue because $|\uparrow\downarrow\rangle$ mixes $s=1$ and $s=0$. A magnetic field that acts on the two spins with different strengths breaks rotational invariance and mixes $s=0$ with $s=1$ at $m=0$. A uniform field on two equal spins does not mix them.` }
      ]
    },
    universityWalkthrough: {
      title: S`Diagonalizing Exchange Energy Without a $4\times 4$ Determinant`,
      intro: 'Use operator squares to read off singlet and triplet energies immediately.',
      sections: [
        { title: 'Core Argument', content: S`Because $\mathbf S_1$ and $\mathbf S_2$ act on distinct particles, they commute, so $\mathbf S^2=\mathbf S_1^2+\mathbf S_2^2+2\mathbf S_1\cdot\mathbf S_2$.` },
        { title: 'Worked Transfer Chain', content: S`For two spin-$1/2$ particles, each $\mathbf S_i^2=\frac34\hbar^2$, so $\mathbf S_1\cdot\mathbf S_2=\frac12[s(s+1)-\frac32]\hbar^2$. Inserting $s=0$ gives $-\frac34\hbar^2$ (singlet), and $s=1$ gives $+\frac14\hbar^2$ (triplet). The triplet–singlet gap equals $J/4-(-3J/4)=J$.` },
        { title: 'Check for Understanding', content: S`Notice the trace check: one singlet times $(-3/4)$ plus three triplets times $(+1/4)$ equals $0$, matching $\operatorname{Tr}(\mathbf S_1\cdot\mathbf S_2)=0$.` }
      ]
    },
    cliffhanger: {
      question: 'When a particle wave strikes a localized potential in 3D, how do you turn the asymptotic scattered wave amplitude into a measurable cross section?',
      targetModuleId: 'landau-advanced-quantum',
      targetTopicId: 'scattering-cross-sections',
      label: 'Open Scattering Cross Sections'
    },
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`When coupling $j_1=1$ and $j_2=1/2$, enter the number of states ($2j+1$) in the largest total-angular-momentum multiplet.`,
        accept: [4],
        tolerance: 0,
        placeholder: 'Enter an integer',
        hint: S`<p>Compute $j_{\max}=j_1+j_2$ and evaluate $2j_{\max}+1$.</p>`,
        explanation: S`$j_{\max}=3/2$, which has $2(3/2)+1=4$ states (plus $2$ states for $j=1/2$, totaling $6=3\times 2$).`,
        solution: S`$2(3/2)+1=4$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need the energy levels of $H=J\mathbf S_1\cdot\mathbf S_2/\hbar^2$ for two spin-$1/2$ particles without diagonalizing a $4\times 4$ matrix.`,
        options: [
          S`Rewrite $\mathbf S_1\cdot\mathbf S_2=(\mathbf S^2-\mathbf S_1^2-\mathbf S_2^2)/2$ and evaluate in the coupled $(s,m)$ basis`,
          S`Substitute $S_{1z}S_{2z}$ eigenvalues into every term`,
          S`Assume $|\uparrow\downarrow\rangle$ is already an energy eigenstate`,
          'Set the triplet energy equal to zero'
        ],
        correctIndex: 0,
        explanation: S`The operator-square identity immediately gives $E_s=-3J/4$ and $E_t=J/4$.`,
        wrongExplanations: {
          1: S`Dropping $S_{1x}S_{2x}+S_{1y}S_{2y}$ omits the spin-flip terms that split $|1,0\rangle$ from $|0,0\rangle$.`,
          2: S`$|\uparrow\downarrow\rangle=(|1,0\rangle+|0,0\rangle)/\sqrt2$ is a superposition of two distinct energies.`,
          3: S`Both triplet ($+J/4$) and singlet ($-3J/4$) are nonzero when $J\ne 0$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For $H=J\mathbf S_1\cdot\mathbf S_2/\hbar^2$ with $J=16\,\mathrm{meV}$, find the triplet energy $E_t$ and singlet energy $E_s$.`,
        steps: [
          { given: S`In the coupled basis, $E(s)=\frac{J}{2}[s(s+1)-\frac32]$.` },
          { prompt: S`Enter the triplet energy $E_t$ ($s=1$) in meV.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$E_t=J/4=16/4=4\,\mathrm{meV}$.`, wrongHint: S`Multiply $J=16$ by $1/4$.` },
          { prompt: S`Enter the singlet energy $E_s$ ($s=0$) in meV.`, accept: [-12], tolerance: 0, placeholder: 'Number', explanation: S`$E_s=-3J/4=-3(16)/4=-12\,\mathrm{meV}$.`, wrongHint: S`Multiply $J=16$ by $-3/4$.` }
        ],
        completionMessage: S`Verified: $E_t=4\,\mathrm{meV}$, $E_s=-12\,\mathrm{meV}$, and gap $E_t-E_s=16\,\mathrm{meV}=J$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to verify the decomposition of $j_1=1\otimes j_2=1/2$ and find its multiplet energies under $H=J\mathbf J_1\cdot\mathbf J_2/\hbar^2$.`,
        steps: [
          { content: S`Apply the triangle rule to list allowed $j$ values: $1/2$ and $3/2$.` },
          { content: S`Confirm dimension conservation: $(2\cdot 1+1)(2\cdot\frac12+1)=6=2+4$.` },
          { content: S`Rewrite $\mathbf J_1\cdot\mathbf J_2=\frac12(\mathbf J^2-\mathbf J_1^2-\mathbf J_2^2)$.` },
          { content: S`Substitute $j_1(j_1+1)=2$, $j_2(j_2+1)=3/4$, and each $j(j+1)$ to obtain $E_{3/2}=J/2$ and $E_{1/2}=-J$.` }
        ],
        explanation: S`Triangle rule, dimension check, and operator-square rewriting solve isotropic coupling in four lines.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What are the allowed total angular momentum values when coupling $j_1$ and $j_2$?`, back: S`$j=|j_1-j_2|, |j_1-j_2|+1,\ldots,j_1+j_2$, with $2j+1$ states per multiplet.` },
      { type: 'why', front: S`Why does $\mathbf S_1\cdot\mathbf S_2$ take different values in the singlet and triplet states?`, back: S`Its eigenvalue depends on $\mathbf S^2=s(s+1)\hbar^2$, which equals $0$ for $s=0$ and $2\hbar^2$ for $s=1$.` },
      { type: 'how', front: S`How do you check you listed all coupled multiplets without missing one?`, back: S`Verify $\sum_j(2j+1)=(2j_1+1)(2j_2+1)$.` }
    ]
  });

  applyEnrichment('landau-advanced-quantum', 'scattering-cross-sections', {
    hook: { html: S`<p>A quantum scatterer's total cross section can exceed its classical geometric area $\pi R^2$ by a factor of $4$ even at very low energies: isotropic $s$-wave scattering from a hard sphere of radius $a$ yields $\sigma=4\pi a^2$, reflecting wave diffraction around the obstacle.</p>` },
    definition: { html: S`<p>For elastic nonrelativistic scattering from a localized fixed center, $\psi(\mathbf r)\sim e^{ikz}+f(\theta,\phi)e^{ikr}/r$ as $r\to\infty$. The scattering amplitude $f$ has units of length, differential cross section is $d\sigma/d\Omega=|f|^2$ (area per steradian), and total cross section is $\sigma=\int |f|^2\,d\Omega$ (area).</p>` },
    formalDefinitions: [
      { term: 'Differential & Total Cross Section', symbol: S`\frac{d\sigma}{d\Omega}=|f(\theta,\phi)|^2,\quad \sigma=\int_0^{2\pi}d\phi\int_0^\pi |f|^2\sin\theta\,d\theta`, definition: S`Assumes elastic scattering ($k_{\mathrm{out}}=k_{\mathrm{in}}$) in 3D from a short-range target. Inelastic channels require multiplying by $k_{\mathrm{out}}/k_{\mathrm{in}}$.` },
      { term: 'Low-Energy s-Wave Model', symbol: S`f(k)=\frac{-a}{1+ika},\quad \sigma=\frac{4\pi a^2}{1+k^2a^2}`, definition: S`Valid for single-channel elastic isotropic scattering with scattering length $a$ when effective-range and higher partial waves are negligible.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify units: $f$ has length units, so $|f|^2$ and $\sigma$ have area units.</li><li>Include the spherical Jacobian $\sin\theta\,d\theta\,d\phi$ before integrating over angles.</li><li>Test whether the first Born approximation is justified (weak potential, away from resonance).</li><li>For inelastic processes, account for unequal incident and outgoing wave numbers.</li></ol>` },
    selfStudyGuide: {
      title: 'Scattering Amplitudes and Cross Sections Study Notes',
      intro: 'Move cleanly from asymptotic wave amplitudes to integrated angular rates.',
      cards: [
        { title: 'Core Task', content: S`Compute $d\sigma/d\Omega=|f|^2$, integrate over solid angle (including $\sin\theta$) to obtain $\sigma$, and evaluate low-energy $s$-wave scattering.` },
        { title: 'Method', content: S`Square $|f(\theta,\phi)|$ first (never discard relative phase across coherent paths), then integrate $\int_0^{2\pi}d\phi\int_0^\pi |f|^2\sin\theta\,d\theta$.` },
        { title: 'Contrasting / Limiting Case', content: S`For isotropic scattering ($f=$ const), $\sigma=4\pi|f|^2$. For $f(\theta)=b\cos\theta$, angular averaging cuts the result to $\sigma=4\pi b^2/3$ rather than $4\pi b^2$.` },
        { title: 'When This Method Fails', content: S`The first Born approximation fails for strong potentials, hard walls, or near bound-state resonances. Long-range Coulomb potentials decay too slowly for the plain $e^{ikz}+fe^{ikr}/r$ asymptotic form.` }
      ]
    },
    universityWalkthrough: {
      title: S`Integrating $\cos^2\theta$ Over the Unit Sphere`,
      intro: 'Separate peak forward intensity from total scattered rate.',
      sections: [
        { title: 'Core Argument', content: S`If $f(\theta)=b\cos\theta$, forward scattering ($\theta=0$) gives $d\sigma/d\Omega=b^2$, whereas the equatorial plane ($\theta=\pi/2$) contributes zero.` },
        { title: 'Worked Transfer Chain', content: S`Integrate with $u=\cos\theta$ ($du=-\sin\theta\,d\theta$): $\sigma=2\pi b^2\int_{-1}^{1}u^2\,du=2\pi b^2\left[\frac{u^3}{3}\right]_{-1}^{1}=\frac{4\pi b^2}{3}$. Dividing by total solid angle $4\pi$ yields average $|f|^2$ equal to $b^2/3$.` },
        { title: 'Check for Understanding', content: S`Verify units: $b$ has units of length, so $4\pi b^2/3$ has units of area. Omitting $\sin\theta$ would misweight the poles relative to the equator.` }
      ]
    },
    cliffhanger: {
      question: 'When two identical particles scatter or share orbitals, how does exchange symmetry modify both normalization and allowed joint states?',
      targetModuleId: 'landau-advanced-quantum',
      targetTopicId: 'exchange-and-identical-particles',
      label: 'Open Exchange Symmetry'
    },
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`An elastic isotropic scatterer has constant amplitude $|f|=3\,\mathrm{nm}$. Enter the coefficient $c$ in the total cross section $\sigma=c\pi\,\mathrm{nm}^2$.`,
        accept: [36],
        tolerance: 0,
        placeholder: 'Enter c',
        hint: S`<p>Integrate $|f|^2$ over the full solid angle $4\pi$.</p>`,
        explanation: S`$\sigma=4\pi|f|^2=4\pi(3^2)=36\pi\,\mathrm{nm}^2$, so $c=36$.`,
        solution: S`$c=4\cdot 9=36$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You are given an anisotropic elastic scattering amplitude $f(\theta)=b\cos\theta$ and need the total cross section $\sigma$.`,
        options: [
          S`Evaluate $2\pi\int_0^\pi b^2\cos^2\theta\sin\theta\,d\theta$ with the spherical solid-angle element`,
          S`Multiply the forward differential cross section $b^2$ by $4\pi$`,
          S`Integrate $b\cos\theta$ over $\theta$ first, then square the result`,
          S`Drop the $\sin\theta$ factor when integrating over $\theta\in[0,\pi]$`
        ],
        correctIndex: 0,
        explanation: S`Differential cross section is $|f|^2$, and solid angle on the sphere carries the Jacobian $\sin\theta\,d\theta\,d\phi$.`,
        wrongExplanations: {
          1: S`Multiplying forward peak $b^2$ by $4\pi$ overestimates the integral by a factor of $3$.`,
          2: S`Cross section integrates squared amplitude, which is strictly positive even where $\cos\theta$ changes sign.`,
          3: S`Omitting $\sin\theta$ integrates over a circle rather than a 3D sphere.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For $f(\theta)=b\cos\theta$ with $b=2\,\mathrm{nm}$, compute $d\sigma/d\Omega$ at $\theta=0$ and the coefficient $c$ in $\sigma=c\pi\,\mathrm{nm}^2$.`,
        steps: [
          { given: S`Square the amplitude: $d\sigma/d\Omega=b^2\cos^2\theta=4\cos^2\theta\,\mathrm{nm}^2/\mathrm{sr}$.` },
          { prompt: S`Enter $d\sigma/d\Omega$ at $\theta=0$ in $\mathrm{nm}^2/\mathrm{sr}$.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$4\cos^2(0)=4\,\mathrm{nm}^2/\mathrm{sr}$.`, wrongHint: S`Substitute $\theta=0$ into $4\cos^2\theta$.` },
          { prompt: S`Enter $c$ in $\sigma=c\pi=4\pi b^2/3\,\mathrm{nm}^2$.`, accept: [5.3333, '16/3'], tolerance: 1e-3, placeholder: 'e.g. 16/3', explanation: S`$4(2^2)/3=16/3\approx 5.3333$.`, wrongHint: S`Compute $4b^2/3$ with $b=2$.` }
        ],
        completionMessage: S`Verified: forward peak is $4\,\mathrm{nm}^2/\mathrm{sr}$ and $\sigma=(16/3)\pi\,\mathrm{nm}^2$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the total elastic cross section $\sigma$ from an asymptotic amplitude $f(\theta,\phi)$.`,
        steps: [
          { content: S`Verify the incident and scattered wave numbers match ($k_{\mathrm{out}}=k_{\mathrm{in}}$).` },
          { content: S`Compute the differential cross section $d\sigma/d\Omega=|f(\theta,\phi)|^2$ (keeping full complex phases until squaring).` },
          { content: S`Integrate against the spherical solid-angle element $d\Omega=\sin\theta\,d\theta\,d\phi$ over the detector acceptance.` },
          { content: S`Confirm final units are area (length squared) and verify the approximation regime (e.g. weak potential for first Born).` }
        ],
        explanation: S`Flux balance, squaring, spherical Jacobian, and unit checks guarantee a valid cross section.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What are the physical units of $f(\theta,\phi)$, $d\sigma/d\Omega$, and $\sigma$ in 3D scattering?`, back: S`$f$ has length units; $d\sigma/d\Omega=|f|^2$ has area per steradian; $\sigma$ has area units.` },
      { type: 'why', front: S`Why can the low-energy $s$-wave cross section $\sigma=4\pi a^2$ exceed the classical area $\pi a^2$?`, back: S`Wave diffraction gives isotropic scattering with amplitude $|f|=a$ over the full $4\pi$ solid angle.` },
      { type: 'how', front: S`How must the cross-section formula change for an inelastic channel?`, back: S`Multiply $|f|^2$ by the ratio of outgoing to incident flux speeds, $k_{\mathrm{out}}/k_{\mathrm{in}}$.` }
    ]
  });

  applyEnrichment('landau-advanced-quantum', 'exchange-and-identical-particles', {
    hook: { html: S`<p>Two electrons can sit in the exact same spatial orbital $a(1)a(2)$, seemingly violating Pauli exclusion. They succeed strictly because their spin state forms the antisymmetric singlet, keeping the complete space-plus-spin wavefunction antisymmetric.</p>` },
    definition: { html: S`<p>Under exchange of two identical particles ($1\leftrightarrow 2$), the complete state (including spatial and spin coordinates) obeys $P_{12}\Psi=+\Psi$ for bosons and $P_{12}\Psi=-\Psi$ for fermions. Normalization must be recomputed after symmetrizing or antisymmetrizing.</p>` },
    formalDefinitions: [
      { term: S`Two-Particle Symmetrization (Orthonormal $a,b$)`, symbol: S`\Psi_\pm(1,2) = \frac{a(1)b(2)\pm b(1)a(2)}{\sqrt2}`, definition: S`Valid only when $\langle a|b\rangle=0$. For $a=b$, $\Psi_-=0$ (exclusion) and the properly normalized bosonic state is $\Psi_+=a(1)a(2)$, without $\sqrt2$.` },
      { term: 'Spin-Space Parity Factoring', symbol: S`(-1)_{\mathrm{total}} = (\text{space parity})\times(\text{spin parity})`, definition: S`For two spin-$1/2$ fermions, symmetric space pairs with antisymmetric spin singlet ($s=0$), while antisymmetric space pairs with symmetric spin triplet ($s=1$).` }
    ],
    stuckGuide: { html: S`<ol><li>Include every degree of freedom (space and spin) when applying the exchange operator $P_{12}$.</li><li>Check overlap $\langle a|b\rangle$ before inserting the normalization factor $1/\sqrt2$.</li><li>For two spin-$1/2$ fermions, match space symmetry with opposite spin symmetry.</li><li>Never apply classical distinguishable labels to compute identical-particle state counts.</li></ol>` },
    selfStudyGuide: {
      title: 'Exchange Symmetry Study Notes',
      intro: 'Impose complete symmetry first, then normalize the surviving vector.',
      cards: [
        { title: 'Core Task', content: S`Construct properly normalized bosonic and fermionic two-particle states and count valid spin-space combinations.` },
        { title: 'Method', content: S`Apply $P_{12}$ to the full product state, project onto the symmetric ($+$) or antisymmetric ($-$) sector, discard identically zero vectors, and normalize.` },
        { title: 'Contrasting / Limiting Case', content: S`For two orthonormal orbitals $a,b$, bosons have $3$ basis states ($aa$, $bb$, $(ab+ba)/\sqrt2$) whereas spinless fermions have only $1$ ($(ab-ba)/\sqrt2$).` },
        { title: 'When This Method Fails', content: S`Reusing $1/\sqrt2$ when $a=b$ produces $\sqrt2\,a(1)a(2)$, violating normalization ($\|\Psi\|^2=2$). Applying antisymmetry to the spatial factor alone forbids doubly occupied atomic orbitals that exist physically via spin singlets.` }
      ]
    },
    universityWalkthrough: {
      title: 'Counting Two Electrons in Two Spatial Orbitals',
      intro: 'Show why both spin-triplet and spin-singlet pairings contribute to the exact dimension.',
      sections: [
        { title: 'Core Argument', content: S`Two orthonormal spatial orbitals $a,b$ combined with two spin states $\uparrow,\downarrow$ create $4$ complete single-particle spin-orbitals.` },
        { title: 'Worked Transfer Chain', content: S`Pauli exclusion lets two electrons choose any $2$ distinct spin-orbitals: $\binom{4}{2}=6$ states. Equivalently, symmetric spatial combinations ($aa, bb, (ab+ba)/\sqrt2$: $3$ states) pair with the antisymmetric spin singlet ($1$ state), while the antisymmetric spatial combination ($(ab-ba)/\sqrt2$: $1$ state) pairs with the symmetric spin triplet ($3$ states), yielding $3\cdot 1 + 1\cdot 3 = 6$.` },
        { title: 'Check for Understanding', content: S`Notice that for the same spatial setup, two spin-$1/2$ bosons would have $\binom{4+2-1}{2}=10$ complete states ($3\cdot 3 + 1\cdot 1 = 10$).` }
      ]
    },
    cliffhanger: {
      question: S`When trillions of interacting degrees of freedom align collectively, how does a phenomenological free energy $f(m)$ predict ordered phases and susceptibility?`,
      targetModuleId: 'landau-advanced-quantum',
      targetTopicId: 'mean-field-criticality',
      label: 'Open Mean-Field Criticality'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`Two identical spin-$1/2$ fermions occupy two orthonormal spatial orbitals $a$ and $b$. Enter the total number of distinct normalized two-electron basis states (including spin).`,
        accept: [6],
        tolerance: 0,
        placeholder: 'Enter an integer',
        hint: S`<p>Count pairs chosen from $4$ complete spin-orbitals, or sum (3 sym. space $\times$ 1 singlet) + (1 antisym. space $\times$ 3 triplet).</p>`,
        explanation: S`$\binom{4}{2}=6$ distinct antisymmetric two-electron states.`,
        solution: S`$3(1)+1(3)=6$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You construct the symmetric two-boson state $\Psi_+(1,2)=C[a(1)b(2)+b(1)a(2)]$ and then set $b=a$ (with normalized $a$).`,
        options: [
          S`Recompute the norm from scratch to obtain $C=1/2$, yielding $\Psi_+=a(1)a(2)$`,
          S`Keep $C=1/\sqrt2$ so $\Psi_+=\sqrt2\,a(1)a(2)$`,
          'Declare the state forbidden by exchange symmetry',
          S`Set $C=0$ because the two terms cancel`
        ],
        correctIndex: 0,
        explanation: S`When $b=a$, the expression becomes $2C\,a(1)a(2)$, so normalization requires $2C=1$, i.e., $C=1/2$.`,
        wrongExplanations: {
          1: S`Keeping $1/\sqrt2$ yields squared norm $2$, violating total probability $1$.`,
          2: 'Bosons are permitted to occupy the same orbital.',
          3: 'Addition doubles identical terms rather than canceling them.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Given two orthonormal orbitals $a$ and $b$, count the allowed two-particle basis states for (i) spinless bosons and (ii) spinless fermions.`,
        steps: [
          { given: S`For spinless particles, spatial symmetry alone determines allowed states.` },
          { prompt: S`Enter the number of normalized symmetric two-boson basis states.`, accept: [3], tolerance: 0, placeholder: 'Number', explanation: S`The three states are $a(1)a(2)$, $b(1)b(2)$, and $[a(1)b(2)+b(1)a(2)]/\sqrt2$.`, wrongHint: S`Count $(2,0)$, $(1,1)$, and $(0,2)$.` },
          { prompt: S`Enter the number of normalized antisymmetric two-fermion basis states.`, accept: [1], tolerance: 0, placeholder: 'Number', explanation: S`Only $[a(1)b(2)-b(1)a(2)]/\sqrt2$ survives; $a(1)a(2)$ and $b(1)b(2)$ vanish.`, wrongHint: 'Use Pauli exclusion on two spinless states.' }
        ],
        completionMessage: S`Verified: $3$ bosonic states and $1$ fermionic state (summing to the $4$ distinguishable product states).`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to construct a valid two-electron ground state when both electrons occupy the lowest spatial orbital $a$.`,
        steps: [
          { content: S`Verify the spatial product $a(1)a(2)$ is symmetric under exchange ($1\leftrightarrow 2$).` },
          { content: S`Require the total state to be antisymmetric under complete exchange of both space and spin.` },
          { content: S`Select the antisymmetric spin singlet $(|\uparrow\downarrow\rangle-|\downarrow\uparrow\rangle)/\sqrt2$.` },
          { content: S`Form the product $a(1)a(2)\otimes(|\uparrow\downarrow\rangle-|\downarrow\uparrow\rangle)/\sqrt2$ and confirm unit norm.` }
        ],
        explanation: S`Double spatial occupancy succeeds specifically because the spin singlet supplies the required minus sign.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What exchange rule governs identical fermions with spin?`, back: S`The complete state including both spatial and spin coordinates changes sign ($-1$) under particle exchange.` },
      { type: 'why', front: S`Why does $\Psi_+=[a(1)b(2)+b(1)a(2)]/\sqrt2$ lose normalization when $b=a$?`, back: S`The two terms are no longer orthogonal; they collapse to $2a(1)a(2)/\sqrt2=\sqrt2\,a(1)a(2)$, which has norm squared $2$.` },
      { type: 'how', front: S`How can two electrons occupy the same spatial orbital?`, back: S`By pairing the symmetric spatial factor $a(1)a(2)$ with the antisymmetric spin singlet state.` }
    ]
  });

  applyEnrichment('landau-advanced-quantum', 'mean-field-criticality', {
    hook: { html: S`<p>Right below $T_c$, the susceptibility $\chi=1/[2a(T_c-T)]$ is strictly half the value obtained at the same distance $|T-T_c|$ above $T_c$: ordering stiffens the system against an external field by a universal factor of $2$ in mean-field theory.</p>` },
    definition: { html: S`<p>The quartic Landau mean-field free-energy density is $f(m,T,h)=f_0+\frac12 a(T-T_c)m^2+\frac14 bm^4-hm$ with $a,b>0$, real order parameter $m$, and conjugate field $h$. Uniform equilibrium selects the global minimum of $f$ over $m$.</p>` },
    formalDefinitions: [
      { term: 'Equation of State & Curvature', symbol: S`a(T-T_c)m + bm^3 = h,\quad f''(m)=a(T-T_c)+3bm^2`, definition: S`Stationarity yields candidate extrema; strict local stability requires $f''(m)>0$. Quartic $b>0$ ensures $f(m)\to +\infty$ as $|m|\to\infty$.` },
      { term: 'Mean-Field Susceptibility', symbol: S`\chi = \left(\frac{\partial m}{\partial h}\right)_{h=0} = \begin{cases}[a(T-T_c)]^{-1}, & T>T_c,\\ [2a(T_c-T)]^{-1}, & T<T_c.\end{cases}`, definition: S`Diverges as $|T-T_c|^{-1}$ in the thermodynamic-limit mean-field model. Real low-dimensional systems display fluctuation-modified critical exponents.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify $b>0$ so the free energy is bounded below.</li><li>Differentiate $f(m)$ to find all real stationary roots.</li><li>Evaluate $f''(m)$ at every root to separate local minima from maxima.</li><li>Compare $f(m)$ values among local minima when $h\ne 0$ to select the global equilibrium.</li></ol>` },
    selfStudyGuide: {
      title: 'Mean-Field Criticality Study Notes',
      intro: 'Treat equilibrium as global minimization and response as inverse curvature.',
      cards: [
        { title: 'Core Task', content: S`Solve the Landau equation of state, classify stationary branches via curvature, and compute linear susceptibility above and below $T_c$.` },
        { title: 'Method', content: S`Set $f'(m)=0$, test $f''(m)>0$, and differentiate the equation of state implicitly to obtain $\chi=1/f''(m)$.` },
        { title: 'Contrasting / Limiting Case', content: S`Above $T_c$ ($h=0$), $m=0$ is the single minimum with $f''(0)=a(T-T_c)$. Below $T_c$, $m=\pm\sqrt{a(T_c-T)/b}$ yields $f''(m)=2a(T_c-T)$, twice as stiff at equal $|T-T_c|$.` },
        { title: 'When This Method Fails', content: S`Mean-field exponents fail when spatial fluctuations dominate (e.g. near $T_c$ in $d<4$ for Ising symmetry). If $b<0$, the quartic model is unbounded below and requires a $+cm^6$ stabilizing term.` }
      ]
    },
    universityWalkthrough: {
      title: 'Inverse Curvature Gives the Susceptibility Factor of Two',
      intro: S`Derive the exact ratio $\chi(T_c+\Delta T)/\chi(T_c-\Delta T)=2$ in three lines.`,
      sections: [
        { title: 'Core Argument', content: S`Implicitly differentiate $f'(m)=h$ with respect to $h$ at fixed $T$: $f''(m)(\partial m/\partial h)=1$, so $\chi=1/f''(m)$.` },
        { title: 'Worked Transfer Chain', content: S`Above $T_c$ at $m=0$: $f''(0)=a\Delta T$, giving $\chi_+=1/(a\Delta T)$. Below $T_c$ at $m^2=a\Delta T/b$: $f''(m)=-a\Delta T+3b(a\Delta T/b)=2a\Delta T$, giving $\chi_-=1/(2a\Delta T)$.` },
        { title: 'Check for Understanding', content: S`At $T=T_c$, $f'(m)=bm^3=h$, yielding $m=(h/b)^{1/3}$: nonlinear response with divergent zero-field slope.` }
      ]
    },
    cliffhanger: {
      question: 'How does replacing interacting lattice neighbors by their average turn a microscopic Ising Hamiltonian into this exact self-consistent picture?',
      targetModuleId: 'landau-advanced-quantum',
      targetTopicId: 'ising-mean-field',
      label: 'Open Ising Mean Field'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`With $a=4$, $T_c=10$, and $T=8$ in consistent units ($h=0$), enter the stable-branch susceptibility $\chi=[2a(T_c-T)]^{-1}$ as a decimal.`,
        accept: [0.0625, '1/16'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.0625',
        hint: S`<p>Evaluate $1/[2a(T_c-T)]$ with $T_c-T=2$.</p>`,
        explanation: S`$\chi=1/[2(4)(2)]=1/16=0.0625$.`,
        solution: S`$\chi=1/16=0.0625$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`For $T< T_c$ and $h=0$, you solve $a(T-T_c)m+bm^3=0$ and obtain three roots: $m=0$ and $m=\pm m_s$.`,
        options: [
          S`Evaluate the curvature $f''(m)=a(T-T_c)+3bm^2$ to reject $m=0$ (maximum) and keep $\pm m_s$ (minima)`,
          S`Choose $m=0$ because it is always the simplest root`,
          S`Average all three roots together to get $m=0$`,
          S`Discard the quartic term $bm^3$ before classifying stability`
        ],
        correctIndex: 0,
        explanation: S`Stationarity detects maxima and minima alike; second-derivative curvature separates unstable from stable branches.`,
        wrongExplanations: {
          1: S`Below $T_c$, $f''(0)=a(T-T_c)<0$, so $m=0$ is a local maximum.`,
          2: 'Equilibrium occupies a single symmetry-broken minimum rather than the arithmetic average of roots.',
          3: S`Dropping $bm^3$ erases the nonzero ordered minima entirely.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For $a=1$, $b=1$, $T_c=9$, $T=5$, and $h=0$, find the positive equilibrium order parameter $m_s$ and the curvature $f''(m_s)$.`,
        steps: [
          { given: S`The equation of state is $(5-9)m+m^3=-4m+m^3=0$.` },
          { prompt: S`Enter the positive root $m_s=\sqrt{a(T_c-T)/b}$.`, accept: [2], tolerance: 0, placeholder: 'Number', explanation: S`$m_s=\sqrt{1(4)/1}=2$.`, wrongHint: S`Take the positive square root of $4$.` },
          { prompt: S`Enter the curvature $f''(m_s)=-4+3m_s^2$.`, accept: [8], tolerance: 0, placeholder: 'Number', explanation: S`$-4+3(4)=8>0$, confirming stability.`, wrongHint: S`Substitute $m_s=2$ into $-4+3m_s^2$.` }
        ],
        completionMessage: S`Verified: $m_s=2$ is stable with $f''(2)=8$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the zero-field susceptibility $\chi$ on a stable ordered branch for $T< T_c$.`,
        steps: [
          { content: S`Differentiate $f(m,T,h)$ with respect to $m$ to obtain $a(T-T_c)m+bm^3=h$.` },
          { content: S`Solve at $h=0$ and select a stable root $m_s^2=a(T_c-T)/b$ (confirming $f''(m_s)>0$).` },
          { content: S`Differentiate the equation of state implicitly with respect to $h$ to get $[a(T-T_c)+3bm^2]\chi=1$.` },
          { content: S`Substitute $bm_s^2=a(T_c-T)$ to obtain $\chi=[2a(T_c-T)]^{-1}$.` }
        ],
        explanation: S`Implicit differentiation along the selected stable minimum yields the response directly.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What parameter requirement ensures $f(m)=\frac12 a(T-T_c)m^2+\frac14 bm^4-hm$ is bounded below?`, back: S`$b>0$, so the positive quartic term dominates as $|m|\to\infty$.` },
      { type: 'why', front: S`Why is $m=0$ unstable below $T_c$ at $h=0$?`, back: S`Its second derivative $f''(0)=a(T-T_c)$ is strictly negative for $T< T_c$, making it a local maximum.` },
      { type: 'how', front: S`How does mean-field susceptibility compare at equal $|T-T_c|$ above and below $T_c$?`, back: S`$\chi(T_c+\Delta T)=2\chi(T_c-\Delta T)$ because curvature jumps from $a\Delta T$ above $T_c$ to $2a\Delta T$ below $T_c$.` }
    ]
  });

  applyEnrichment('landau-advanced-quantum', 'ising-mean-field', {
    hook: { html: S`<p>In 1D, an exact Ising chain never orders at any positive temperature $T>0$. Yet mean-field theory with $z=2$ predicts $k_BT_c=2J>0$, illustrating dramatically what happens when site-to-site fluctuation correlations are neglected.</p>` },
    definition: { html: S`<p>For classical spins $s_i=\pm 1$ on a lattice of coordination number $z$ with $H=-J\sum_{\langle i,j\rangle}s_i s_j-h\sum_i s_i$ ($J>0$), mean-field theory replaces each neighbor $s_j$ by the uniform mean $m=\langle s_i\rangle$, giving the self-consistency equation $m=\tanh[\beta(zJm+h)]$.</p>` },
    formalDefinitions: [
      { term: 'Mean-Field Critical Scale', symbol: S`k_B T_c = zJ`, definition: S`Follows from linearizing $\tanh(\beta zJm)\approx \beta zJm$ at $h=0$. Increases linearly with neighbor count $z$; predicts wrong existence/exponents in low dimensions.` },
      { term: 'Mean-Field Free Energy per Spin', symbol: S`f_{\mathrm{mf}} = \tfrac12 zJm^2 - k_BT\ln[2\cosh(\beta(zJm+h))]`, definition: S`The $+\frac12 zJm^2$ counterterm prevents double counting pair interactions. Stationarity $\partial_m f_{\mathrm{mf}}=0$ reproduces $m=\tanh[\beta(zJm+h)]$.` }
    ],
    stuckGuide: { html: S`<ol><li>Count unique nearest neighbors $z$ for the specified lattice ($z=2$ chain, $z=4$ square, $z=6$ cubic).</li><li>Keep the double-counting counterterm $+\frac12 zJm^2$ in $f_{\mathrm{mf}}$.</li><li>Check whether $T>T_c$ (linear susceptibility $1/(k_BT-zJ)$) or $T< T_c$ (solve fixed-point equation numerically/graphically).</li><li>State clearly that fluctuations between neighboring spins are omitted.</li></ol>` },
    selfStudyGuide: {
      title: 'Ising Mean-Field Study Notes',
      intro: 'Convert a coupled lattice into a self-consistent single-spin problem.',
      cards: [
        { title: 'Core Task', content: S`Derive $m=\tanh[\beta(zJm+h)]$, compute $k_BT_c=zJ$, evaluate high-temperature susceptibility $\chi=1/(k_BT-zJ)$, and verify the double-counting correction.` },
        { title: 'Method', content: S`Write $s_i s_j = m^2 + m(\delta s_i+\delta s_j) + \delta s_i\delta s_j$, drop $\delta s_i\delta s_j$, solve the 1-spin partition function $Z_1=2\cosh[\beta(zJm+h)]$, and enforce $\langle s\rangle=m$.` },
        { title: 'Contrasting / Limiting Case', content: S`For $J=0$ (noninteracting paramagnet), $T_c=0$ and $\chi=\beta=1/(k_BT)$ (Curie law). For $J>0$ above $T_c$, interaction amplifies susceptibility to $1/(k_BT-zJ)$ (Curie–Weiss law).` },
        { title: 'When This Method Fails', content: S`Dropping $\delta s_i\delta s_j$ fails catastrophically in 1D (predicts a nonexistent transition) and alters critical exponents in 2D and 3D. Even when accurate for large $z$, finite-size systems smooth out singularities.` }
      ]
    },
    universityWalkthrough: {
      title: S`Why $\frac12 zJm^2$ Prevents Double Counting`,
      intro: 'Check the exact high-field ground-state energy per spin.',
      sections: [
        { title: 'Core Argument', content: S`With $N$ spins and $z$ neighbors each, the lattice contains $Nz/2$ distinct nearest-neighbor bonds $\langle i,j\rangle$.` },
        { title: 'Worked Transfer Chain', content: S`At $T=0$ and $h=0$ with all spins aligned ($m=+1$), the exact energy per spin is $-zJ/2$. Check the naive effective single-spin term: $-zJm\cdot s$ gives $-zJ$, double counting every bond. Adding the counterterm $+\frac12 zJm^2$ yields $f_{\mathrm{mf}}(T=0,m=1)=\frac12 zJ - zJ = -\frac12 zJ$, matching the exact value.` },
        { title: 'Check for Understanding', content: S`Differentiating $f_{\mathrm{mf}}$ yields $zJm - zJ\tanh[\beta(zJm+h)]=0$, proving stationarity recovers self-consistency automatically.` }
      ]
    },
    cliffhanger: {
      question: 'For a finite-dimensional Hermitian observable vs an unbounded operator like momentum, how do eigenvectors and domains govern spectral measurement?',
      targetModuleId: 'landau-quantum-methods',
      targetTopicId: 'spectral-measurement',
      label: 'Open Spectral Measurement'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`On a simple cubic lattice ($z=6$) with $J=2\,\mathrm{meV}$ and $k_BT=16\,\mathrm{meV}$, enter the zero-field mean-field susceptibility $\chi=1/(k_BT-zJ)$ in $\mathrm{meV}^{-1}$.`,
        accept: [0.25, '1/4'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.25',
        hint: S`<p>Compute $zJ=12\,\mathrm{meV}$ and evaluate $1/(k_BT-zJ)$.</p>`,
        explanation: S`$\chi=1/(16-12)=1/4=0.25\,\mathrm{meV}^{-1}$.`,
        solution: S`$\chi=0.25\,\mathrm{meV}^{-1}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A classmate writes the mean-field Ising free energy per spin as $-k_BT\ln[2\cosh(\beta(zJm+h))]$ without any quadratic term.`,
        options: [
          S`Add $+\frac12 zJm^2$ to remove bond double counting and recover the true stationary equation`,
          S`Multiply the logarithm by $2$ instead`,
          S`Drop the factor of $z$ from inside $\cosh$`,
          S`Accept it because constants never depend on $m$`
        ],
        correctIndex: 0,
        explanation: S`Without $+\frac12 zJm^2$, differentiating with respect to $m$ fails to reproduce $m=\tanh[\beta(zJm+h)]$ and double-counts pair energy at $T=0$.`,
        wrongExplanations: {
          1: S`Doubling the log changes entropy per spin from $\ln 2$ to $2\ln 2$.`,
          2: S`Each spin truly interacts with all $z$ nearest neighbors.`,
          3: S`The term $\frac12 zJm^2$ depends directly on the order parameter $m$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For a cubic lattice Ising mean-field model with $z=6$ and $J=1\,\mathrm{meV}$, find $k_BT_c$ and $\chi$ at $k_BT=10\,\mathrm{meV}$.`,
        steps: [
          { given: S`Linearizing $m=\tanh(\beta zJm)$ at $m=0$ sets $\beta_c zJ=1$.` },
          { prompt: S`Enter the critical energy scale $k_BT_c=zJ$ in meV.`, accept: [6], tolerance: 0, placeholder: 'Number', explanation: S`$k_BT_c=6(1)=6\,\mathrm{meV}$.`, wrongHint: S`Multiply $z=6$ by $J=1$.` },
          { prompt: S`Enter $\chi=1/(k_BT-zJ)$ at $k_BT=10\,\mathrm{meV}$ in $\mathrm{meV}^{-1}$.`, accept: [0.25, '1/4'], tolerance: 1e-6, placeholder: 'e.g. 0.25', explanation: S`$1/(10-6)=0.25\,\mathrm{meV}^{-1}$.`, wrongHint: S`Compute $1/(10-6)$.` }
        ],
        completionMessage: S`Verified: $k_BT_c=6\,\mathrm{meV}$ and $\chi=0.25\,\mathrm{meV}^{-1}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive the mean-field self-consistency equation and Curie–Weiss law for the Ising model.`,
        steps: [
          { content: S`Write $s_i=m+\delta s_i$ and discard the quadratic fluctuation product $\delta s_i\delta s_j$.` },
          { content: S`Form the effective one-spin partition function $Z_1=2\cosh[\beta(zJm+h)]$.` },
          { content: S`Enforce $\langle s_i\rangle=m$ to obtain $m=\tanh[\beta(zJm+h)]$.` },
          { content: S`Linearize for small $m,h$ above $k_BT_c=zJ$ to solve $\chi=1/(k_BT-zJ)$.` }
        ],
        explanation: S`Neglecting fluctuation correlations turns the many-body sum into a solvable fixed-point equation.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the self-consistency equation for the uniform Ising mean-field model?`, back: S`$m=\tanh[\beta(zJm+h)]$, where $z$ is the coordination number and $h$ is energy field.` },
      { type: 'why', front: S`Why does $f_{\mathrm{mf}}$ include the term $+\frac12 zJm^2$?`, back: S`To cancel double counting of each nearest-neighbor bond when summing effective single-spin energies.` },
      { type: 'how', front: S`How does the mean-field susceptibility behave for $T>T_c$?`, back: S`It obeys the Curie–Weiss law $\chi=1/(k_BT-zJ)$, diverging at $k_BT_c=zJ$.` }
    ]
  });

  /* ============================================================
     MODULE 3: landau-quantum-methods (4 topics)
     ============================================================ */

  applyEnrichment('landau-quantum-methods', 'spectral-measurement', {
    hook: { html: S`<p>Two matrices can be symmetric on paper while one infinite-dimensional differential operator $-i\hbar\,d/dx$ fails to be self-adjoint on $[0,L]$ unless boundary conditions match its adjoint domain. The domain is part of the operator definition.</p>` },
    definition: { html: S`<p>By the finite-dimensional spectral theorem, every Hermitian matrix $A$ admits an orthonormal eigenbasis $\{|a_j\rangle\}$ with real eigenvalues $a_j$. A normalized state $|\psi\rangle=\sum_j c_j|a_j\rangle$ yields outcome probability $P(a)=\sum_{j:a_j=a}|c_j|^2$. Unbounded operators on infinite-dimensional spaces require specified dense domains for self-adjointness.</p>` },
    formalDefinitions: [
      { term: 'Spectral Projector Probability', symbol: S`P(a) = \langle\psi|\Pi_a|\psi\rangle`, definition: S`$\Pi_a$ projects orthogonally onto the full eigenspace of eigenvalue $a$. Sums squared coefficients over every degenerate eigenvector sharing $a$.` },
      { term: 'Symmetric vs Self-Adjoint Domain', symbol: S`\mathcal{D}(A) = \mathcal{D}(A^\dagger)`, definition: S`Required for unbounded operators (like $x$ and $p$) to guarantee a real spectrum and unitary time evolution $e^{-iAt}$.` }
    ],
    stuckGuide: { html: S`<ol><li>For finite matrices, confirm $A^\dagger=A$, then compute eigenvalues and orthonormal eigenvectors.</li><li>When an eigenvalue is degenerate, sum probabilities across all orthogonal vectors in its eigenspace.</li><li>Verify expectations via both $\sum_j a_j P(a_j)$ and direct matrix multiplication $\langle\psi|A|\psi\rangle$.</li><li>For differential operators, state the domain and boundary conditions before claiming self-adjointness.</li></ol>` },
    selfStudyGuide: {
      title: 'Spectra and Operator Domains Study Notes',
      intro: 'Pair every operator formula with its orthonormal basis or explicit domain.',
      cards: [
        { title: 'Core Task', content: S`Diagonalize Hermitian matrices to find outcome probabilities, means, and variances, and identify domain requirements for unbounded operators.` },
        { title: 'Method', content: S`Compute $P(a_j)=|\langle a_j|\psi\rangle|^2$ in the orthonormal eigenbasis. Cross-check with $\langle A\rangle=\langle\psi|A|\psi\rangle$ and $\langle A^2\rangle=\langle\psi|A^2|\psi\rangle$.` },
        { title: 'Contrasting / Limiting Case', content: S`For a Pauli matrix with $B^2=I$ and eigenvalues $\pm 1$, any state with $\langle B\rangle=0$ must give $P(+1)=P(-1)=1/2$ automatically.` },
        { title: 'When This Method Fails', content: S`Applying $-i\hbar\partial_x$ to arbitrary $L^2$ functions fails because not all $L^2$ functions are differentiable with $L^2$ derivative. Ideal position eigenstates $\delta(x-x_0)$ are generalized distributions outside $\mathcal{H}$.` }
      ]
    },
    universityWalkthrough: {
      title: 'Independent Check of Expectation and Variance',
      intro: 'Verify eigenbasis probabilities directly using matrix powers.',
      sections: [
        { title: 'Core Argument', content: S`Because $\langle\psi|A^k|\psi\rangle=\sum_j a_j^k|c_j|^2$, diagonal entries of $A$ and $A^2$ yield exact moments without computing eigenvectors.` },
        { title: 'Worked Transfer Chain', content: S`For $A=\begin{pmatrix}3&1\\1&3\end{pmatrix}$ and $|\psi\rangle=(1,0)^T$, $\langle A\rangle=A_{11}=3$. Compute $A^2=\begin{pmatrix}10&6\\6&10\end{pmatrix}$, giving $\langle A^2\rangle=10$ and $(\Delta A)^2=10-3^2=1$. This matches the eigenbasis result ($P(4)=P(2)=1/2$, mean $3$, variance $1$).` },
        { title: 'Check for Understanding', content: S`If $A$ acts on a state with zero variance, the matrix check gives $(A^2)_{11}=(A_{11})^2$, meaning all off-diagonal couplings in row $1$ must vanish.` }
      ]
    },
    cliffhanger: {
      question: 'When a particle moves in a 3D spherically symmetric potential, how does separating angle and radius reduce the problem to a 1D radial equation?',
      targetModuleId: 'landau-quantum-methods',
      targetTopicId: 'central-potential-hydrogen',
      label: 'Open Central Potentials'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`For $A=\begin{pmatrix}3&1\\1&3\end{pmatrix}$ and normalized state $|\psi\rangle=(1,0)^T$, enter the variance $(\Delta A)^2$.`,
        accept: [1],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Compute $\langle A\rangle=A_{11}$ and $\langle A^2\rangle=(A^2)_{11}$, then subtract $\langle A\rangle^2$.</p>`,
        explanation: S`$A_{11}=3$ and $(A^2)_{11}=3^2+1^2=10$, so $(\Delta A)^2=10-9=1$.`,
        solution: S`$(\Delta A)^2=10-9=1$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A student evaluates $-i\hbar\frac{d}{dx}$ on the interval $[0,L]$ with Dirichlet condition $\psi(0)=\psi(L)=0$ and claims it is self-adjoint because integration by parts gives zero boundary term.`,
        options: [
          S`Check the adjoint domain: the adjoint leaves boundary values free, so $\mathcal{D}(p)\subsetneq\mathcal{D}(p^\dagger)$ and self-adjointness fails`,
          'Accept the claim immediately because zero boundary term always proves self-adjointness',
          S`Replace $L^2[0,L]$ with a $2\times 2$ matrix automatically`,
          S`Drop the factor of $i$ to make the operator real`
        ],
        correctIndex: 0,
        explanation: S`Symmetry alone allows boundary mismatches; Dirichlet momentum has no self-adjoint extension without switching to periodic or quasi-periodic conditions.`,
        wrongExplanations: {
          1: 'Integration by parts shows symmetry, whereas self-adjointness demands identical domains.',
          2: 'Differential operators on an interval remain infinite-dimensional.',
          3: S`Removing $i$ turns the operator skew-symmetric rather than Hermitian.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For $A=\begin{pmatrix}2&1\\1&2\end{pmatrix}$ (eigenvalues $3,1$ with $|\pm\rangle=(1,\pm 1)^T/\sqrt2$) and $|\psi\rangle=(1,0)^T$, find $P(3)$ and $(\Delta A)^2$.`,
        steps: [
          { given: S`Project onto $|+\rangle$: $\langle +|\psi\rangle=1/\sqrt2$.` },
          { prompt: S`Enter the probability $P(3)$ of measuring eigenvalue $3$.`, accept: [0.5, '1/2'], tolerance: 1e-6, placeholder: 'e.g. 0.5', explanation: S`$|\langle +|\psi\rangle|^2=1/2=0.5$.`, wrongHint: S`Square $1/\sqrt2$.` },
          { given: S`Mean is $\langle A\rangle=2$ and $(A^2)_{11}=2^2+1^2=5$.` },
          { prompt: S`Enter the variance $(\Delta A)^2=(A^2)_{11}-\langle A\rangle^2$.`, accept: [1], tolerance: 0, placeholder: 'Number', explanation: S`$5-4=1$.`, wrongHint: S`Subtract $2^2$ from $5$.` }
        ],
        completionMessage: S`Verified: $P(3)=0.5$ and $(\Delta A)^2=1$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the probability distribution of a finite Hermitian matrix $A$ in normalized state $|\psi\rangle$.`,
        steps: [
          { content: S`Verify $A^\dagger=A$ so eigenvalues are real and eigenvectors can be chosen orthonormal.` },
          { content: S`Solve $A|a_j\rangle=a_j|a_j\rangle$ and orthonormalize within any degenerate eigenspace.` },
          { content: S`Compute expansion coefficients $c_j=\langle a_j|\psi\rangle$.` },
          { content: S`Sum $|c_j|^2$ over all eigenvectors sharing each distinct eigenvalue $a$ to obtain $P(a)$.` }
        ],
        explanation: S`Orthonormal eigenspace projection avoids double-counting or missing degenerate components.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What extra condition separates a self-adjoint unbounded operator from a merely symmetric one?`, back: S`Equality of domains: $\mathcal{D}(A)=\mathcal{D}(A^\dagger)$, enforced by matching boundary conditions.` },
      { type: 'why', front: S`Why is an ideal position eigenstate $\delta(x-x_0)$ not a normalized state vector in $L^2(\mathbb{R})$?`, back: S`Its squared integral $\int |\delta(x-x_0)|^2\,dx$ diverges; it acts as a generalized distribution.` },
      { type: 'how', front: S`How do you compute the variance of a Hermitian matrix $A$ without finding its eigenvalues?`, back: S`Evaluate $(\Delta A)^2=\langle\psi|A^2|\psi\rangle-\langle\psi|A|\psi\rangle^2$ directly.` }
    ]
  });

  applyEnrichment('landau-quantum-methods', 'central-potential-hydrogen', {
    hook: { html: S`<p>The hydrogen ground-state radial function $R_{10}(r)=2a^{-3/2}e^{-r/a}$ reaches its maximum right at the nucleus $r=0$. Yet the most probable radius is $r=a$, because the spherical shell volume $4\pi r^2\,dr$ multiplies $|R_{10}(r)|^2$ and vanishes at the origin.</p>` },
    definition: { html: S`<p>In a central potential $V(r)$, separating $\psi=R_\ell(r)Y_{\ell m}(\theta,\phi)$ and setting $u(r)=rR_\ell(r)$ yields the 1D radial equation $-\frac{\hbar^2}{2\mu}u''+[V(r)+\frac{\hbar^2\ell(\ell+1)}{2\mu r^2}]u=Eu$ on $r>0$ with normalized radial probability density $|u(r)|^2\,dr$.</p>` },
    formalDefinitions: [
      { term: 'Radial Probability Density', symbol: S`P(r_1<r<r_2)=\int_{r_1}^{r_2} |u(r)|^2\,dr = \int_{r_1}^{r_2} |R_\ell(r)|^2 r^2\,dr`, definition: S`Assumes normalized spherical harmonics $\int |Y_{\ell m}|^2\,d\Omega=1$. Units of $|u(r)|^2$ are $\mathrm{m}^{-1}$.` },
      { term: 'Hydrogenic Bound Spectrum', symbol: S`E_n = -\frac{\mu Z^2 e^4}{2(4\pi\epsilon_0)^2\hbar^2 n^2} \approx -13.6\,\frac{Z^2}{n^2}\,\mathrm{eV}`, definition: S`Nonrelativistic point-nucleus approximation for $n=1,2,\ldots$ and $\ell=0,\ldots,n-1$. Omits fine structure, Lamb shift, nuclear size, and recoil.` }
    ],
    stuckGuide: { html: S`<ol><li>Always substitute $u(r)=rR(r)$ so the radial equation matches the standard 1D Schrödinger form.</li><li>Include the $r^2$ Jacobian whenever integrating $|R(r)|^2$ for radial probabilities.</li><li>Impose $u(0)=0$ and square-integrability as $r\to\infty$ to select regular bound states.</li><li>Track $Z^2$ scaling for hydrogenic ions ($\mathrm{He}^+$, $\mathrm{Li}^{2+}$) in addition to $1/n^2$.</li></ol>` },
    selfStudyGuide: {
      title: 'Central Potentials and Hydrogen Study Notes',
      intro: 'Pair the effective centrifugal barrier with the exact spherical radial measure.',
      cards: [
        { title: 'Core Task', content: S`Write the effective radial potential, compute radial shell probabilities including $r^2\,dr$, and evaluate hydrogenic energies and photon transitions.` },
        { title: 'Method', content: S`Add $\hbar^2\ell(\ell+1)/(2\mu r^2)$ to $V(r)$, enforce $u(0)=0$ and $\int_0^\infty |u|^2\,dr=1$, and scale energies by $-13.6\,Z^2/n^2\,\mathrm{eV}$.` },
        { title: 'Contrasting / Limiting Case', content: S`For $\ell=0$ ($s$-waves), the centrifugal barrier vanishes, leaving nonzero $R(0)$ even though $u(0)=0$. For $\ell\ge 1$, the $1/r^2$ barrier forces $R(r)\sim r^\ell\to 0$ near the origin.` },
        { title: 'When This Method Fails', content: S`Integrating $|R|^2\,dr$ without $r^2$ gives wrong dimensions and wrong probabilities. Simple $-Z^2/n^2$ energies omit relativistic spin-orbit coupling, nuclear finite-size corrections, and multi-electron screening.` }
      ]
    },
    universityWalkthrough: {
      title: 'Finding the Most Probable Radius of the Hydrogen Ground State',
      intro: S`Show explicitly why $r^2$ shifts the peak from $r=0$ to $r=a$.`,
      sections: [
        { title: 'Core Argument', content: S`With $R_{10}(r)=2a^{-3/2}e^{-r/a}$, the radial probability density is $p(r)=|u_{10}(r)|^2=r^2|R_{10}(r)|^2=4a^{-3}r^2e^{-2r/a}$.` },
        { title: 'Worked Transfer Chain', content: S`Differentiate: $p'(r)=4a^{-3}(2r-2r^2/a)e^{-2r/a}=8a^{-3}r(1-r/a)e^{-2r/a}$. Setting $p'(r)=0$ for $r>0$ selects $r=a$, the Bohr radius.` },
        { title: 'Check for Understanding', content: S`Check normalization with $t=2r/a$: $\int_0^\infty 4a^{-3}r^2e^{-2r/a}\,dr=\frac12\int_0^\infty t^2 e^{-t}\,dt=\frac12(2!)=1$.` }
      ]
    },
    cliffhanger: {
      question: S`When a potential has no exact analytical radial solution, how can a trial function still deliver a rigorous upper bound on $E_0$?`,
      targetModuleId: 'landau-quantum-methods',
      targetTopicId: 'variational-bounds',
      label: 'Open Variational Bounds'
    },
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`Using $E_n=-13.6\,Z^2/n^2\,\mathrm{eV}$ for a $\mathrm{He}^+$ ion ($Z=2$) in the same reduced-mass approximation, enter the energy $E_2$ in eV.`,
        accept: [-13.6],
        tolerance: 1e-4,
        placeholder: 'e.g. -13.6',
        hint: S`<p>Substitute $Z=2$ and $n=2$ into $-13.6\,Z^2/n^2$.</p>`,
        explanation: S`$E_2=-13.6(2^2/2^2)=-13.6\,\mathrm{eV}$, matching the hydrogen $n=1$ level.`,
        solution: S`$E_2=-13.6\,\mathrm{eV}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You are given a normalized hydrogen radial wavefunction $R_{n\ell}(r)$ and asked for the probability that the electron lies between $r=a$ and $r=2a$.`,
        options: [
          S`Integrate $|R_{n\ell}(r)|^2 r^2\,dr$ from $a$ to $2a$`,
          S`Integrate $|R_{n\ell}(r)|^2\,dr$ without the $r^2$ factor`,
          S`Evaluate $|R_{n\ell}(2a)|^2-|R_{n\ell}(a)|^2$`,
          S`Multiply $|R_{n\ell}(1.5a)|^2$ by $4\pi$`
        ],
        correctIndex: 0,
        explanation: S`For normalized angular harmonics, spherical volume integration contributes $r^2\,dr$, making $|u(r)|^2\,dr=|R(r)|^2r^2\,dr$ the radial probability.`,
        wrongExplanations: {
          1: S`Omitting $r^2$ leaves units of $\mathrm{m}^{-2}$ instead of dimensionless probability.`,
          2: 'Subtracting density values does not integrate probability across an interval.',
          3: 'A single-point evaluation replaces the radial integral over a finite shell.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Using $E_n=-13.6/n^2\,\mathrm{eV}$ for hydrogen, find $E_3$ and the emitted photon energy in the $3\to 1$ transition.`,
        steps: [
          { given: S`The ground-state energy is $E_1=-13.6\,\mathrm{eV}$.` },
          { prompt: S`Enter $E_3$ in eV (to two decimal places).`, accept: [-1.51, -1.5111], tolerance: 0.02, placeholder: 'e.g. -1.51', explanation: S`$E_3=-13.6/9\approx -1.511\,\mathrm{eV}$.`, wrongHint: S`Divide $-13.6$ by $3^2=9$.` },
          { prompt: S`Enter the emitted photon energy $E_3-E_1$ in eV.`, accept: [12.09, 12.0889], tolerance: 0.02, placeholder: 'e.g. 12.09', explanation: S`$-1.511-(-13.6)\approx 12.089\,\mathrm{eV}$.`, wrongHint: S`Subtract $E_1=-13.6$ from $E_3$.` }
        ],
        completionMessage: S`Verified: $E_3\approx -1.51\,\mathrm{eV}$ and photon energy is $\approx 12.09\,\mathrm{eV}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to reduce a 3D central-potential Schrödinger equation to a 1D radial problem.`,
        steps: [
          { content: S`Separate variables in spherical coordinates as $\psi(r,\theta,\phi)=R_\ell(r)Y_{\ell m}(\theta,\phi)$.` },
          { content: S`Replace $\mathbf L^2 Y_{\ell m}$ with $\hbar^2\ell(\ell+1)Y_{\ell m}$ to isolate the centrifugal term.` },
          { content: S`Substitute $u(r)=rR_\ell(r)$ to eliminate the first-derivative radial term.` },
          { content: S`Impose $u(0)=0$ and $\int_0^\infty |u(r)|^2\,dr=1$ to pick discrete bound-state energies.` }
        ],
        explanation: S`Setting $u=rR$ produces an exact 1D Schrödinger equation with effective potential $V_{\mathrm{eff}}(r)$.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the effective radial potential for angular momentum quantum number $\ell$?`, back: S`$V_{\mathrm{eff}}(r)=V(r)+\hbar^2\ell(\ell+1)/(2\mu r^2)$ for reduced mass $\mu$.` },
      { type: 'why', front: S`Why does $P(r<a)$ use $|R(r)|^2 r^2\,dr$ rather than $|R(r)|^2\,dr$?`, back: S`The 3D spherical volume element is $r^2\sin\theta\,dr\,d\theta\,d\phi$; integrating out normalized $Y_{\ell m}$ leaves $r^2\,dr$.` },
      { type: 'how', front: S`How does the hydrogenic bound spectrum scale with nuclear charge $Z$ and level $n$?`, back: S`$E_n\propto -Z^2/n^2$ in the nonrelativistic point-nucleus approximation.` }
    ]
  });

  applyEnrichment('landau-quantum-methods', 'variational-bounds', {
    hook: { html: S`<p>Compute $\langle\psi|H|\psi\rangle=0.52$ for a normalized trial wavefunction whose exact ground energy is $0.50$. You instantly know $E_0\le 0.52$, yet the trial value alone never tells you whether the true ground energy is $0.50$ or $-500$.</p>` },
    definition: { html: S`<p>For a self-adjoint Hamiltonian $H$ bounded below with ground-state infimum $E_0$, the Rayleigh–Ritz variational principle guarantees $E_0\le \langle\psi|H|\psi\rangle/\langle\psi|\psi\rangle$ for every nonzero trial state $\psi$ in the energy form domain.</p>` },
    formalDefinitions: [
      { term: 'Rayleigh Quotient', symbol: S`E[\psi] = \frac{\langle\psi|H|\psi\rangle}{\langle\psi|\psi\rangle} \ge E_0`, definition: S`Scale-invariant functional giving a strict upper bound on $E_0$. Requires $\psi$ to satisfy essential boundary conditions (e.g. vanishing at infinite walls).` },
      { term: 'Excited-State Orthogonality', symbol: S`\langle\psi|\psi_0\rangle = 0 \implies E[\psi] \ge E_1`, definition: S`Restricting trial states to the subspace orthogonal to the exact ground state (e.g. via opposite parity) produces an upper bound on $E_1$.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify the trial function satisfies boundary conditions and lies in the domain of $H$.</li><li>Normalize $\psi$ explicitly (or divide by $\langle\psi|\psi\rangle$) before evaluating $\langle H\rangle$.</li><li>Differentiate $E(\alpha)$ with respect to variational parameters and confirm a global minimum.</li><li>Remember the inequality direction: $E_0\le E_{\mathrm{trial}}$ gives an upper bound only.</li></ol>` },
    selfStudyGuide: {
      title: 'Variational Bounds Study Notes',
      intro: 'Optimize over admissible trial families while respecting the one-sided inequality.',
      cards: [
        { title: 'Core Task', content: S`Compute Rayleigh quotients for parametric trial states, minimize over parameters, and interpret the resulting upper bound on $E_0$.` },
        { title: 'Method', content: S`Check admissibility and normalization, compute kinetic plus potential expectation $E(\alpha)=\langle T\rangle+\langle V\rangle$, set $E'(\alpha)=0$, and evaluate the minimum.` },
        { title: 'Contrasting / Limiting Case', content: S`When the exact ground state belongs to the trial family (like Gaussians for the harmonic oscillator), optimization attains $E(\alpha^*)=E_0$. For any mismatched family, $E(\alpha^*)>E_0$ strictly.` },
        { title: 'When This Method Fails', content: S`Trial functions violating boundary conditions (e.g. nonzero at an infinite wall) or with discontinuous jumps have undefined kinetic energy and can produce falsely low numbers below $E_0$. Unbounded-below Hamiltonians invalidate the infimum bound.` }
      ]
    },
    universityWalkthrough: {
      title: 'Proof of the Rayleigh–Ritz Upper Bound',
      intro: 'Expand any admissible trial vector in the exact eigenbasis.',
      sections: [
        { title: 'Core Argument', content: S`Assume a discrete spectrum $E_0\le E_1\le E_2\le\cdots$ and expand normalized $|\psi\rangle=\sum_n c_n|n\rangle$ with $\sum_n|c_n|^2=1$.` },
        { title: 'Worked Transfer Chain', content: S`Compute $\langle\psi|H|\psi\rangle=\sum_n E_n|c_n|^2 = E_0 + \sum_n(E_n-E_0)|c_n|^2$. Because every $(E_n-E_0)\ge 0$ and $|c_n|^2\ge 0$, the sum is nonnegative, proving $\langle\psi|H|\psi\rangle\ge E_0$.` },
        { title: 'Check for Understanding', content: S`For a first-order error $\epsilon$ in $|\psi\rangle$, the missing weight sits in $|c_n|^2\sim\epsilon^2$, making the energy error second order ($O(\epsilon^2)$), which explains why variational energies are surprisingly accurate.` }
      ]
    },
    cliffhanger: {
      question: 'When a potential varies slowly on the scale of the local de Broglie wavelength, how does WKB turn phase integrals into approximate spectra?',
      targetModuleId: 'landau-quantum-methods',
      targetTopicId: 'wkb-turning-points',
      label: 'Open WKB and Tunneling'
    },
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`For the Gaussian oscillator trial energy $E(a)=(a+1/a)/4$ ($\hbar=m=\omega=1$), enter the upper bound obtained at $a=4$.`,
        accept: [1.0625, '17/16'],
        tolerance: 1e-6,
        placeholder: 'e.g. 1.0625',
        hint: S`<p>Substitute $a=4$ into $(a+1/a)/4$.</p>`,
        explanation: S`$E(4)=(4+0.25)/4=17/16=1.0625\ge 0.5$.`,
        solution: S`$E(4)=1.0625$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You propose a trial wavefunction $\psi(x)=1$ on $[0,L]$ for a 1D infinite square well because it is trivial to normalize and gives $\langle T\rangle=0$.`,
        options: [
          S`Reject it because $\psi(0)=\psi(L)=1\ne 0$ violates the infinite-well boundary conditions`,
          S`Accept it as proof that the infinite-well ground energy is $0$`,
          S`Average $0$ with $E_1$ to get a tighter bound`,
          S`Keep $\psi(x)=1$ and simply drop the walls`
        ],
        correctIndex: 0,
        explanation: S`The variational theorem requires trial functions to lie in the Hamiltonian's form domain, meaning $\psi(0)=\psi(L)=0$ for infinite walls.`,
        wrongExplanations: {
          1: S`A constant violates Dirichlet walls, producing an invalid result below $E_1>0$.`,
          2: 'Invalid bounds cannot be repaired by averaging.',
          3: 'Removing walls changes the physical Hamiltonian to a free particle.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For $H=(p^2+x^2)/2$ ($\hbar=m=\omega=1$), a shifted Gaussian gives $E(d)=0.5+d^2/2$. Find $E(2)$ and the optimal shift $d^*$.`,
        steps: [
          { given: S`The kinetic term stays $1/2$ while the shift adds $d^2/2$ to $\langle x^2\rangle/2$.` },
          { prompt: S`Enter the upper bound $E(2)$ at $d=2$.`, accept: [2.5, '5/2'], tolerance: 1e-6, placeholder: 'e.g. 2.5', explanation: S`$E(2)=0.5+4/2=2.5$.`, wrongHint: S`Substitute $d=2$ into $0.5+d^2/2$.` },
          { prompt: S`Enter the real shift $d^*$ that minimizes $E(d)$.`, accept: [0], tolerance: 0, placeholder: 'Number', explanation: S`$d^2/2\ge 0$ attains its unique minimum at $d^*=0$, giving $E(0)=0.5$.`, wrongHint: S`Minimize $d^2/2$ over real $d$.` }
        ],
        completionMessage: S`Verified: $E(2)=2.5$ and optimal shift is $d^*=0$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute a valid variational upper bound on $E_0$.`,
        steps: [
          { content: S`Verify the Hamiltonian is self-adjoint and bounded below, and choose a parametric trial family meeting all boundary conditions.` },
          { content: S`Normalize $\psi_\alpha$ (or set up the Rayleigh quotient $\langle\psi_\alpha|H|\psi_\alpha\rangle/\langle\psi_\alpha|\psi_\alpha\rangle$).` },
          { content: S`Evaluate $E(\alpha)$ and minimize over all admissible parameter values $\alpha$.` },
          { content: S`Report $E_0\le E(\alpha^*)$ strictly as an upper bound (equality only if $\psi_{\alpha^*}$ is an exact ground state).` }
        ],
        explanation: S`Admissibility, normalization, minimization, and proper inequality direction ensure a rigorous bound.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What inequality does the Rayleigh–Ritz variational principle guarantee?`, back: S`$E_0\le \langle\psi|H|\psi\rangle/\langle\psi|\psi\rangle$ for any nonzero admissible trial state $\psi$ in the energy form domain.` },
      { type: 'why', front: S`Why does a trial energy of $4$ fail to prove that $E_0$ is close to $4$?`, back: S`The bound is strictly one-sided from above; without a lower bound or overlap estimate, the exact error $E_{\mathrm{trial}}-E_0$ remains unknown.` },
      { type: 'how', front: S`How can you obtain a variational upper bound for the first excited energy $E_1$?`, back: S`Minimize the Rayleigh quotient over trial states orthogonal to the exact ground state $\psi_0$.` }
    ]
  });

  applyEnrichment('landau-quantum-methods', 'wkb-turning-points', {
    hook: { html: S`<p>In a 1D harmonic oscillator, leading WKB quantization happens to reproduce every single energy level $\hbar\omega(n+1/2)$ identically. Try the same $n+1/2$ rule on an infinite square well and every level shifts off by $1/2$, because hard walls change the boundary phase from $\pi/2$ to $\pi$.</p>` },
    definition: { html: S`<p>The WKB semiclassical approximation applies when the local de Broglie wavelength varies slowly away from turning points. For two smooth simple turning points $x_1< x_2$ with $p(x)=\sqrt{2m(E-V(x))}$, Bohr–Sommerfeld quantization gives $\int_{x_1}^{x_2}p(x)\,dx\approx\pi\hbar(n+1/2)$ ($n=0,1,2,\ldots$).</p>` },
    formalDefinitions: [
      { term: 'WKB Smooth-Turning-Point Quantization', symbol: S`\int_{x_1}^{x_2}\sqrt{2m(E-V(x))}\,dx \approx \pi\hbar\left(n+\tfrac12\right)`, definition: S`Assumes two smooth linear turning points ($V'(x_{1,2})\ne 0$). Hard walls require replacing $1/2$ by a different Maslov offset (e.g. $n+1$ for two infinite walls).` },
      { term: 'Thick-Barrier Tunneling Factor', symbol: S`T \propto \exp\left(-2\int_{x_a}^{x_b}\kappa(x)\,dx\right),\quad \kappa(x)=\frac{\sqrt{2m(V(x)-E)}}{\hbar}`, definition: S`Leading exponential suppression across a classically forbidden region ($V>E$) where $\int\kappa\,dx\gg 1$. Omits prefactors and multiple-reflection resonances.` }
    ],
    stuckGuide: { html: S`<ol><li>Classify each boundary as a smooth simple turning point or an abrupt hard wall before selecting the $+1/2$ offset.</li><li>Check the slow-variation condition $|d\lambda/dx|\ll 1$ away from turning points.</li><li>Include the factor of $2$ in the tunneling exponent $-2\int\kappa\,dx$ (since transmission squares amplitude).</li><li>Treat the exponential alone as the leading scaling factor, neglecting $O(1)$ prefactors.</li></ol>` },
    selfStudyGuide: {
      title: 'WKB and Tunneling Study Notes',
      intro: 'Match boundary types to phase shifts and distinguish amplitude decay from transmission probability.',
      cards: [
        { title: 'Core Task', content: S`Evaluate WKB action integrals for bound spectra and compute exponential tunneling suppression factors across potential barriers.` },
        { title: 'Method', content: S`Locate classical turning points $V(x)=E$, integrate $p(x)$ inside the allowed region (equating to $\pi\hbar(n+1/2)$ for two smooth turning points), or integrate $\kappa(x)$ inside the forbidden region for $e^{-2\int\kappa\,dx}$.` },
        { title: 'Contrasting / Limiting Case', content: S`Two infinite walls impose zero wavefunction at both ends, giving $\int_0^L p\,dx=\pi\hbar n$ ($n=1,2,\ldots$, exact!). One hard wall plus one smooth turning point yields $\pi\hbar(n+3/4)$.` },
        { title: 'When This Method Fails', content: S`Right at a turning point $p(x)\to 0$, so the local wavelength diverges and the naive WKB wave diverges unless Airy connection formulas match both sides. Thin barriers ($\int\kappa\,dx\lesssim 1$) and double-well resonances require full matching.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why the Tunneling Exponent Carries a Factor of Two',
      intro: 'Separate wavefunction decay from probability transmission.',
      sections: [
        { title: 'Core Argument', content: S`Inside a constant barrier $V>E$ of width $L$, the decaying Schrödinger solution satisfies $\psi''=\kappa^2\psi$ with $\kappa=\sqrt{2m(V-E)}/\hbar$.` },
        { title: 'Worked Transfer Chain', content: S`Across the barrier, the wave amplitude drops roughly by $e^{-\kappa L}$. Transmission probability $T$ equals the ratio of outgoing to incident probability flux, proportional to $|\psi_{\mathrm{out}}/\psi_{\mathrm{in}}|^2\sim (e^{-\kappa L})^2=e^{-2\kappa L}$.` },
        { title: 'Check for Understanding', content: S`Doubling barrier width $L\to 2L$ squares the suppression factor ($e^{-2\kappa L}\to e^{-4\kappa L}$) rather than halving it. Doubling $\kappa$ (quadrupling $V-E$) produces the same squaring effect.` }
      ]
    },
    cliffhanger: {
      question: 'Stepping up from single particles to macroscopic matter, how do local conservation laws turn boundary fluxes into fluid PDEs?',
      targetModuleId: 'landau-continuum-kinetics',
      targetTopicId: 'continuum-conservation',
      label: 'Open Continuum Conservation'
    },
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`In units $\hbar=m=1$, a rectangular barrier has $V-E=4.5$. Enter the spatial decay constant $\kappa=\sqrt{2m(V-E)}/\hbar$.`,
        accept: [3],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Compute $\sqrt{2\times 4.5}$.</p>`,
        explanation: S`$\kappa=\sqrt{2(4.5)}=\sqrt{9}=3$.`,
        solution: S`$\kappa=3$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A particle sits in a half-harmonic potential ($V=\frac12 m\omega^2x^2$ for $x>0$, infinite hard wall at $x=0$). You apply WKB quantization.`,
        options: [
          S`Replace the $+1/2$ offset by $+3/4$ (or keep odd states of the full oscillator with $n_{\mathrm{full}}=2n+1$) because one boundary is a hard wall`,
          S`Use $\pi\hbar(n+1/2)$ unchanged for both boundaries`,
          S`Ignore the hard wall and integrate over $x\in(-\infty,\infty)$`,
          S`Use the tunneling factor $e^{-2\kappa L}$ to find bound-state energies`
        ],
        correctIndex: 0,
        explanation: S`The hard wall contributes phase $\pi/2$ (node) while the smooth turning point contributes $\pi/4$, totaling $3\pi/4$ per half-cycle: $\int_0^{x_0} p\,dx=\pi\hbar(n+3/4)$.`,
        wrongExplanations: {
          1: S`The $+1/2$ offset belongs specifically to two smooth turning points.`,
          2: S`The infinite wall at $x=0$ eliminates all even-parity states.`,
          3: 'A single bound well needs the allowed-region action integral rather than a barrier transmission factor.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`In units $\hbar=m=1$, a thick rectangular barrier has $V-E=2$ and width $L=1.5$. Find $\kappa$ and the magnitude of the negative exponent $2\kappa L$ in $e^{-2\kappa L}$.`,
        steps: [
          { given: S`In the forbidden region, $\kappa=\sqrt{2(V-E)}$.` },
          { prompt: S`Enter the decay constant $\kappa$.`, accept: [2], tolerance: 0, placeholder: 'Number', explanation: S`$\kappa=\sqrt{2(2)}=2$.`, wrongHint: S`Evaluate $\sqrt{4}$.` },
          { prompt: S`Enter the positive exponent magnitude $2\kappa L$.`, accept: [6], tolerance: 0, placeholder: 'Number', explanation: S`$2(2)(1.5)=6$, giving leading suppression $e^{-6}$.`, wrongHint: S`Multiply $2\cdot\kappa\cdot 1.5$.` }
        ],
        completionMessage: S`Verified: $\kappa=2$ and leading factor is $e^{-6}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to apply the WKB approximation to a 1D bound state between smooth turning points $x_1< x_2$.`,
        steps: [
          { content: S`Identify the classical turning points where $V(x)=E$ and verify $V'(x_{1,2})\ne 0$ (smooth, simple).` },
          { content: S`Check that the local de Broglie wavelength varies slowly away from the turning points.` },
          { content: S`Evaluate the classical action integral $I(E)=\int_{x_1}^{x_2}\sqrt{2m(E-V(x))}\,dx$.` },
          { content: S`Set $I(E)=\pi\hbar(n+1/2)$ ($n=0,1,2,\ldots$) and invert for the approximate energies $E_n$.` }
        ],
        explanation: S`Checking turning-point type and slow variation first ensures the $+1/2$ quantization rule applies.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the leading WKB quantization condition for two smooth simple turning points?`, back: S`$\int_{x_1}^{x_2}\sqrt{2m(E-V(x))}\,dx\approx \pi\hbar(n+1/2)$ for $n=0,1,2,\ldots$.` },
      { type: 'why', front: S`Why does the tunneling probability exponent contain $-2\int\kappa\,dx$ instead of $-\int\kappa\,dx$?`, back: S`The wavefunction amplitude decays as $e^{-\int\kappa\,dx}$, and probability flux is proportional to the squared amplitude.` },
      { type: 'how', front: S`How does replacing a smooth turning point with an infinite wall affect the WKB rule?`, back: S`It changes the connection phase shift (e.g. from $n+1/2$ to $n+1$ for two hard walls).` }
    ]
  });

  /* ============================================================
     MODULE 4: landau-continuum-kinetics (9 topics: 0 -> 2+ MCQs each)
     ============================================================ */

  applyEnrichment('landau-continuum-kinetics', 'continuum-conservation', {
    hook: { html: S`<p>A fluid field $\mathbf v=(2x,-2y,0)$ is nonzero everywhere except on the $z$ axis, stretching fluid elements horizontally while squeezing them vertically. Yet $\nabla\cdot\mathbf v=0$ identically, proving zero divergence forbids net expansion rather than motion itself.</p>` },
    definition: { html: S`<p>For a smooth density field $\rho(\mathbf x,t)$ ($\mathrm{kg/m^3}$) and velocity field $\mathbf v(\mathbf x,t)$ ($\mathrm{m/s}$), mass flux is $\mathbf j=\rho\mathbf v$ ($\mathrm{kg/(m^2 s)}$). Local mass conservation with source density $s$ ($\mathrm{kg/(m^3 s)}$) takes the continuity form $\partial_t\rho+\nabla\cdot(\rho\mathbf v)=s$.</p>` },
    formalDefinitions: [
      { term: 'Integral Balance Law', symbol: S`\frac{d}{dt}\int_V \rho\,dV = -\oint_{\partial V}\rho\mathbf v\cdot\mathbf n\,dA + \int_V s\,dV`, definition: S`Applies to any fixed control volume $V$ with outward unit normal $\mathbf n$. Minus sign converts outward boundary flux into interior mass loss.` },
      { term: 'Incompressibility Condition', symbol: S`\nabla\cdot\mathbf v = 0`, definition: S`Equivalent to $\partial_t\rho+\nabla\cdot(\rho\mathbf v)=0$ strictly when $\rho$ is constant and $s=0$. Allows shear, rotation, and volume-preserving stretching.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify continuum validity: observation scale must far exceed molecular spacing.</li><li>Check whether density $\rho$ is truly constant before simplifying $\nabla\cdot(\rho\mathbf v)$ to $\rho\nabla\cdot\mathbf v$.</li><li>Use the outward unit normal $\mathbf n$ so outflow enters with a negative sign inside $dM/dt$.</li><li>Match units of every term ($\partial_t\rho$, $\nabla\cdot(\rho\mathbf v)$, and $s$) to $\mathrm{kg/(m^3 s)}$.</li></ol>` },
    selfStudyGuide: {
      title: 'Continuum Conservation Study Notes',
      intro: 'Translate integral boundary accounting into local partial differential equations.',
      cards: [
        { title: 'Core Task', content: S`Apply the divergence theorem to convert integral conservation into local continuity PDEs and diagnose compressibility or missing source terms.` },
        { title: 'Method', content: S`Compute $\partial_t\rho + \partial_x(\rho v_x)+\partial_y(\rho v_y)+\partial_z(\rho v_z)$ explicitly; equate to $0$ (source-free) or to local source density $s$.` },
        { title: 'Contrasting / Limiting Case', content: S`If $\rho=$ const and $s=0$, $\nabla\cdot\mathbf v=0$ holds even for nonzero shear or vortices. Conversely, a steady variable-density flow can have $\nabla\cdot(\rho\mathbf v)=0$ while $\nabla\cdot\mathbf v\ne 0$.` },
        { title: 'When This Method Fails', content: S`Differentiating $\rho$ and $\mathbf v$ fails across shock discontinuities (requiring integral jump conditions) and in rarefied gases where the mean free path approaches the observation scale.` }
      ]
    },
    universityWalkthrough: {
      title: 'From Global Control Volume to Local Continuity PDE',
      intro: 'Show every sign step using the divergence theorem.',
      sections: [
        { title: 'Core Argument', content: S`In a fixed smooth region $V$ with no sources, the rate of change of enclosed mass equals minus the net outward mass flux: $\int_V \partial_t\rho\,dV = -\oint_{\partial V}(\rho\mathbf v)\cdot\mathbf n\,dA$.` },
        { title: 'Worked Transfer Chain', content: S`Apply the divergence theorem to the right-hand side: $-\int_V \nabla\cdot(\rho\mathbf v)\,dV$. Moving it left gives $\int_V[\partial_t\rho+\nabla\cdot(\rho\mathbf v)]\,dV=0$. Because $V$ is arbitrary and the integrand is continuous, $\partial_t\rho+\nabla\cdot(\rho\mathbf v)=0$ holds pointwise.` },
        { title: 'Check for Understanding', content: S`Check $\mathbf v=(4x,2y,0)\,\mathrm{s}^{-1}$ at steady constant density $\rho=2\,\mathrm{kg/m^3}$: $\nabla\cdot(\rho\mathbf v)=2(4+2)=12\,\mathrm{kg/(m^3 s)}$, requiring an external mass source of $+12\,\mathrm{kg/(m^3 s)}$.` }
      ]
    },
    cliffhanger: {
      question: 'When mass conservation is paired with pressure and gravitational work along a streamline, what assumptions allow Bernoulli energy balance?',
      targetModuleId: 'landau-continuum-kinetics',
      targetTopicId: 'fluid-flow-energy',
      label: 'Open Fluid Flow and Energy'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`For a steady, source-free flow with spatially varying density $\rho(\mathbf x)$, which equation follows directly from mass conservation?`,
        options: [
          S`$\nabla\cdot(\rho\mathbf v)=0$`,
          S`$\nabla\cdot\mathbf v=0$`,
          S`$\mathbf v=\mathbf 0$ everywhere`,
          S`$\nabla\rho=\mathbf 0$ automatically`
        ],
        correctIndex: 0,
        hint: S`<p>Set $\partial_t\rho=0$ and $s=0$ in the general continuity equation without pulling $\rho$ outside the divergence.</p>`,
        correctExplanation: S`With $\partial_t\rho=0$ and $s=0$, $\nabla\cdot(\rho\mathbf v)=\mathbf v\cdot\nabla\rho+\rho\nabla\cdot\mathbf v=0$.`,
        wrongExplanations: {
          1: S`Dropping $\mathbf v\cdot\nabla\rho$ is valid strictly when density is uniform or perpendicular to velocity.`,
          2: S`Steady flow allows nonzero motion whenever flux divergence vanishes.`,
          3: S`Density may vary spatially so long as $\rho\nabla\cdot\mathbf v=-\mathbf v\cdot\nabla\rho$.`
        }
      },
      {
        difficulty: 'hard',
        question: S`When does the differential continuity equation $\partial_t\rho+\nabla\cdot(\rho\mathbf v)=0$ break down as written?`,
        options: [
          S`Across a shock discontinuity or when molecular spacing matches the observation scale`,
          S`Whenever a fluid undergoes pure rotation (nonzero curl)`,
          S`Whenever the velocity field stretches in $x$ and compresses equally in $y$`,
          S`Whenever mass is exchanged with electric charge in an analogy`
        ],
        correctIndex: 0,
        hint: S`<p>Inspect the smoothness and continuum assumptions needed to take derivatives of $\rho$ and $\mathbf v$.</p>`,
        correctExplanation: S`Differentiable field PDEs require smooth continuum fields; shocks demand integral jump relations and rarefied flows demand kinetic equations.`,
        wrongExplanations: {
          1: S`Solid-body rotation has zero divergence and satisfies the PDE smoothly.`,
          2: S`Equal stretching and compression gives $\nabla\cdot\mathbf v=0$, obeying the PDE.`,
          3: S`Charge conservation obeys the exact same PDE with charge density and current density.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A steady fluid of constant density $\rho=2\,\mathrm{kg/m^3}$ has $\mathbf v=(4x,2y,0)$ (coordinates in m, velocity in m/s). Enter the mass source density $s=\nabla\cdot(\rho\mathbf v)$ in $\mathrm{kg/(m^3\,s)}$.`,
        accept: [12],
        tolerance: 0,
        placeholder: 'Enter kg/(m^3 s)',
        hint: S`<p>Compute $\nabla\cdot\mathbf v=\partial_x v_x+\partial_y v_y$ and multiply by constant $\rho$.</p>`,
        explanation: S`$\nabla\cdot\mathbf v=4+2=6\,\mathrm{s}^{-1}$, so $s=2(6)=12\,\mathrm{kg/(m^3\,s)}$.`,
        solution: S`$s=2(4+2)=12\,\mathrm{kg/(m^3\,s)}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You are handed a velocity field $\mathbf v=(y,-x,0)\,\mathrm{s}^{-1}$ and constant density $\rho$ and asked whether mass conservation holds with zero sources.`,
        options: [
          S`Evaluate $\partial_x v_x+\partial_y v_y+\partial_z v_z=0+0+0=0$ directly`,
          'Conclude conservation fails because the fluid moves in circles',
          S`Check only whether $|\mathbf v|$ is zero at the origin`,
          S`Compute the curl $\nabla\times\mathbf v$ to test compressibility`
        ],
        correctIndex: 0,
        explanation: S`Pure rotation has nonzero curl yet identically zero divergence, preserving density everywhere.`,
        wrongExplanations: {
          1: 'Circular motion transports mass cleanly with zero net outflow from any fixed region.',
          2: 'Stagnation points do not test conservation elsewhere in the domain.',
          3: 'Curl measures local rotation rather than expansion or compression.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A steady flow with uniform $\rho=3\,\mathrm{kg/m^3}$ has $\mathbf v=(2x,-y,0)$ (m, m/s). Find $\nabla\cdot\mathbf v$ and required source density $s$.`,
        steps: [
          { given: S`For uniform steady density, $s=\nabla\cdot(\rho\mathbf v)=\rho(\nabla\cdot\mathbf v)$.` },
          { prompt: S`Enter $\nabla\cdot\mathbf v$ in $\mathrm{s}^{-1}$.`, accept: [1], tolerance: 0, placeholder: 'Number', explanation: S`$\partial_x(2x)+\partial_y(-y)=2-1=1\,\mathrm{s}^{-1}$.`, wrongHint: S`Add $\partial_x(2x)$ and $\partial_y(-y)$.` },
          { prompt: S`Enter the required mass source density $s$ in $\mathrm{kg/(m^3\,s)}$.`, accept: [3], tolerance: 0, placeholder: 'Number', explanation: S`$s=3(1)=3\,\mathrm{kg/(m^3\,s)}$.`, wrongHint: S`Multiply $\rho=3$ by $\nabla\cdot\mathbf v$.` }
        ],
        completionMessage: S`Verified: $\nabla\cdot\mathbf v=1\,\mathrm{s}^{-1}$ and $s=3\,\mathrm{kg/(m^3\,s)}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive $\partial_t\rho+\nabla\cdot(\rho\mathbf v)=0$ for a smooth source-free fluid.`,
        steps: [
          { content: S`Select an arbitrary fixed region $V$ with outward normal $\mathbf n$ on boundary $\partial V$.` },
          { content: S`Set $\frac{d}{dt}\int_V\rho\,dV=-\oint_{\partial V}\rho\mathbf v\cdot\mathbf n\,dA$.` },
          { content: S`Apply the divergence theorem to rewrite the boundary flux as $-\int_V\nabla\cdot(\rho\mathbf v)\,dV$.` },
          { content: S`Combine inside one integral and invoke arbitrariness of $V$ to conclude $\partial_t\rho+\nabla\cdot(\rho\mathbf v)=0$.` }
        ],
        explanation: S`Global balance plus the divergence theorem yields the exact local conservation PDE.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What does the divergence $\nabla\cdot\mathbf v=0$ state physically?`, back: S`Zero local net volume expansion rate; required for source-free constant-density fluids.` },
      { type: 'why', front: S`Why does the integral balance contain a minus sign before $\oint_{\partial V}\rho\mathbf v\cdot\mathbf n\,dA$?`, back: S`The outward normal makes $\rho\mathbf v\cdot\mathbf n>0$ for outflow, which decreases mass inside $V$.` },
      { type: 'how', front: S`How do you adapt the continuity equation to electric charge conservation?`, back: S`Replace mass density $\rho$ with charge density $\rho_e$ and mass flux $\rho\mathbf v$ with current density $\mathbf J$: $\partial_t\rho_e+\nabla\cdot\mathbf J=0$.` }
    ]
  });

  applyEnrichment('landau-continuum-kinetics', 'fluid-flow-energy', {
    hook: { html: S`<p>Water accelerates through a level constriction in a garden nozzle, and its static pressure drops even as the fluid rushes forward. No paradox occurs: the upstream higher pressure pushes harder than the downstream lower pressure, doing positive net work to raise kinetic energy.</p>` },
    definition: { html: S`<p>For steady incompressible inviscid flow with constant density $\rho$ along a streamline in uniform gravity $g$, Bernoulli's equation states $p+\frac12\rho v^2+\rho gh=\text{const}$ (each term in Pa), paired with cross-sectional continuity $A_1v_1=A_2v_2$ ($\mathrm{m^3/s}$).</p>` },
    formalDefinitions: [
      { term: 'Steady Incompressible Continuity', symbol: S`A_1 v_1 = A_2 v_2`, definition: S`Uses cross-section average speeds $v_1,v_2$ in a rigid non-leaking pipe with constant density $\rho$.` },
      { term: 'Bernoulli Streamline Invariant', symbol: S`p + \tfrac12\rho v^2 + \rho gh = \mathrm{const}`, definition: S`Valid strictly for steady, incompressible, inviscid, shaft-work-free flow along a single streamline. Adding pumps or friction requires explicit head-gain or head-loss terms.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify all four Bernoulli conditions: steady, incompressible, inviscid, and same streamline (no pump).</li><li>Use $A_1v_1=A_2v_2$ first to find the unknown speed (consistent area units cancel in ratios).</li><li>Convert density to $\mathrm{kg/m^3}$, speeds to $\mathrm{m/s}$, and heights to m before computing pressure in Pa.</li><li>Interpret pressure drops in constrictions as acceleration driven by pressure gradients rather than backward flow.</li></ol>` },
    selfStudyGuide: {
      title: 'Fluid Flow and Energy Study Notes',
      intro: 'Pair conservation of volume flow with explicit checks of energy-loss assumptions.',
      cards: [
        { title: 'Core Task', content: S`Compute downstream speeds from $A_1v_1=A_2v_2$ and pressure changes from $p+\frac12\rho v^2+\rho gh=\mathrm{const}$.` },
        { title: 'Method', content: S`Solve continuity for $v_2=(A_1/A_2)v_1$, substitute into $p_2-p_1=\frac12\rho(v_1^2-v_2^2)+\rho g(h_1-h_2)$, and check sign and units (Pa).` },
        { title: 'Contrasting / Limiting Case', content: S`At rest ($v_1=v_2=0$), Bernoulli collapses to hydrostatic balance $p_2-p_1=\rho g(h_1-h_2)$. At equal elevation ($h_1=h_2$), doubling speed drops pressure by $\frac32\rho v_1^2$.` },
        { title: 'When This Method Fails', content: S`Applying ideal Bernoulli to a long narrow viscous pipe, turbulent fitting, or pump ignores dissipation and external shaft work. Compressible gas flows at high Mach number require enthalpy rather than $\frac12\rho v^2$.` }
      ]
    },
    universityWalkthrough: {
      title: 'Energy Balance Along a Horizontal Constriction',
      intro: 'Track sign consistency between speed gain and static pressure drop.',
      sections: [
        { title: 'Core Argument', content: S`In a horizontal pipe ($h_1=h_2$) under steady incompressible inviscid flow, $p_1+\frac12\rho v_1^2 = p_2+\frac12\rho v_2^2$.` },
        { title: 'Worked Transfer Chain', content: S`Rearranging gives $p_2-p_1=\frac12\rho(v_1^2-v_2^2)$. If area halves, $v_2=2v_1$, so $v_1^2-v_2^2=-3v_1^2<0$, making $p_2< p_1$. For water ($\rho=1000\,\mathrm{kg/m^3}$) going from $2\,\mathrm{m/s}$ to $4\,\mathrm{m/s}$, $p_2-p_1=500(4-16)=-6000\,\mathrm{Pa}$.` },
        { title: 'Check for Understanding', content: S`Verify units: $(\mathrm{kg/m^3})(\mathrm{m^2/s^2})=\mathrm{kg/(m\,s^2)}=\mathrm{N/m^2}=\mathrm{Pa}$.` }
      ]
    },
    cliffhanger: {
      question: 'When a solid deforms under external force rather than flowing freely, how do stress and strain tensors separate geometry from material stiffness?',
      targetModuleId: 'landau-continuum-kinetics',
      targetTopicId: 'elasticity-and-tensors',
      label: 'Open Elasticity and Tensors'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`In a level pipe carrying ideal steady incompressible fluid, the cross-sectional area drops by half. How does static pressure change downstream?`,
        options: [
          S`It decreases by $\frac32\rho v_1^2$`,
          S`It increases by $\frac32\rho v_1^2$`,
          S`It stays constant because elevation is unchanged`,
          S`It decreases by $\frac12\rho v_1^2$`
        ],
        correctIndex: 0,
        hint: S`<p>Find $v_2=2v_1$ from continuity, then compute $\frac12\rho(v_1^2-v_2^2)$.</p>`,
        correctExplanation: S`$v_2=2v_1$ gives $p_2-p_1=\frac12\rho(v_1^2-4v_1^2)=-\frac32\rho v_1^2$.`,
        wrongExplanations: {
          1: S`Kinetic energy rises, requiring static pressure to fall.`,
          2: S`Velocity change exchanges kinetic energy with pressure work even on level ground.`,
          3: S`That omits subtracting $v_2^2=4v_1^2$ from $v_1^2$.`
        }
      },
      {
        difficulty: 'hard',
        question: S`Which condition invalidates applying $p_1+\frac12\rho v_1^2+\rho gh_1=p_2+\frac12\rho v_2^2+\rho gh_2$ unchanged?`,
        options: [
          S`Significant viscous friction loss or a pump positioned between sections $1$ and $2$`,
          S`Fluid density equal to $1000\,\mathrm{kg/m^3}$`,
          S`Horizontal orientation with $h_1=h_2$`,
          S`Comparing two points along the same steady streamline`
        ],
        correctIndex: 0,
        hint: S`<p>Check which factors add or remove mechanical energy between points $1$ and $2$.</p>`,
        correctExplanation: S`Friction dissipates mechanical energy into heat, and pumps inject shaft work; both break the ideal invariant.`,
        wrongExplanations: {
          1: S`Any constant density fits Bernoulli's equation.`,
          2: S`Equal elevation simply cancels $\rho gh$ from both sides.`,
          3: S`Points on one steady streamline satisfy the ideal hypothesis.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`An ideal steady incompressible fluid ($\rho=1000\,\mathrm{kg/m^3}$) accelerates in a level pipe from $v_1=2\,\mathrm{m/s}$ to $v_2=4\,\mathrm{m/s}$. Enter $p_2-p_1$ in pascals.`,
        accept: [-6000],
        tolerance: 0,
        placeholder: 'Enter Pa',
        hint: S`<p>Evaluate $\frac12\rho(v_1^2-v_2^2)$ carefully noting the sign.</p>`,
        explanation: S`$p_2-p_1=500(4-16)=-6000\,\mathrm{Pa}$.`,
        solution: S`$p_2-p_1=-6000\,\mathrm{Pa}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A long, thin capillary pipe pushes thick honey steadily from a high-pressure inlet to an open outlet at constant diameter ($v_1=v_2$, $h_1=h_2$).`,
        options: [
          'Include viscous shear balance (Poiseuille model) because Bernoulli predicts zero pressure drop and ignores viscosity',
          'Apply ideal Bernoulli and conclude inlet pressure equals outlet pressure',
          'Halve the outlet diameter to make Bernoulli valid',
          'Assume honey compresses like an ideal gas'
        ],
        correctIndex: 0,
        explanation: S`Constant speed and height leave Bernoulli predicting $\Delta p=0$, completely missing the dominant viscous pressure drop.`,
        wrongExplanations: {
          1: 'Pushing honey through a capillary requires substantial pressure strictly to overcome viscous drag.',
          2: 'Narrowing the pipe increases viscous loss rather than removing it.',
          3: 'Liquid honey is nearly incompressible.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Ideal water ($\rho=1000\,\mathrm{kg/m^3}$) flows in a level pipe from $A_1=4\,\mathrm{cm^2}$ at $v_1=1\,\mathrm{m/s}$ to $A_2=2\,\mathrm{cm^2}$. Find $v_2$ and $p_2-p_1$.`,
        steps: [
          { given: S`Apply continuity $A_1v_1=A_2v_2$ (identical area units cancel).` },
          { prompt: S`Enter the downstream speed $v_2$ in m/s.`, accept: [2], tolerance: 0, placeholder: 'Number', explanation: S`$v_2=(4/2)(1)=2\,\mathrm{m/s}$.`, wrongHint: S`Compute $(A_1/A_2)v_1$.` },
          { prompt: S`Enter $p_2-p_1=\frac12\rho(v_1^2-v_2^2)$ in Pa.`, accept: [-1500], tolerance: 0, placeholder: 'Number', explanation: S`$500(1^2-2^2)=-1500\,\mathrm{Pa}$.`, wrongHint: S`Evaluate $500(1-4)$.` }
        ],
        completionMessage: S`Verified: $v_2=2\,\mathrm{m/s}$ and $p_2-p_1=-1500\,\mathrm{Pa}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the pressure drop across a horizontal constriction in an ideal steady flow.`,
        steps: [
          { content: S`Verify flow is steady, incompressible, inviscid, and free of pumps or friction loss.` },
          { content: S`Apply $A_1v_1=A_2v_2$ to solve for the downstream speed $v_2$.` },
          { content: S`Drop $\rho gh$ since $h_1=h_2$ and write $p_2-p_1=\frac12\rho(v_1^2-v_2^2)$.` },
          { content: S`Substitute SI values and confirm pressure drops where speed increases.` }
        ],
        explanation: S`Scope checks, continuity, Bernoulli rearrangement, and SI verification prevent sign and regime mistakes.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`List the four core assumptions of $p+\frac12\rho v^2+\rho gh=\mathrm{const}$.`, back: S`Steady, incompressible, inviscid flow along a single streamline with no shaft work or heat-loss exchange.` },
      { type: 'why', front: S`Why does static pressure drop inside a level pipe constriction?`, back: S`Higher upstream pressure accelerates the fluid from $v_1$ to $v_2>v_1$, converting pressure work into kinetic energy density.` },
      { type: 'how', front: S`How do you check the SI units of $\frac12\rho v^2$?`, back: S`$(\mathrm{kg/m^3})(\mathrm{m/s})^2=\mathrm{kg/(m\,s^2)}=\mathrm{N/m^2}=\mathrm{Pa}$.` }
    ]
  });

  applyEnrichment('landau-continuum-kinetics', 'elasticity-and-tensors', {
    hook: { html: S`<p>Hang the same $1000\,\mathrm{N}$ weight from a thick short bar and a thin long wire made of identical steel. The thin wire stretches enormously more even though force and material match: stress and strain factor out geometry so constitutive laws compare materials fairly.</p>` },
    definition: { html: S`<p>For a uniform bar under axial force $F$ (N), normal stress is $\sigma=F/A$ (Pa) and small axial strain is $\epsilon=\Delta L/L$ (dimensionless). In the linear elastic uniaxial regime, $\sigma=E\epsilon$, where Young's modulus $E$ has units of Pa. In 3D, stress $\sigma_{ij}$ and infinitesimal strain $\epsilon_{ij}=\frac12(\partial_i u_j+\partial_j u_i)$ are rank-2 tensors.</p>` },
    formalDefinitions: [
      { term: 'Uniaxial Linear Elasticity', symbol: S`\sigma = E\epsilon \implies \Delta L = \frac{FL}{AE}`, definition: S`Holds for small elastic strains on a uniform bar free to contract laterally without buckling or plastic yield.` },
      { term: 'Infinitesimal Strain Tensor', symbol: S`\epsilon_{ij} = \tfrac12(\partial_i u_j + \partial_j u_i)`, definition: S`Symmetric dimensionless gradient of displacement $\mathbf u(\mathbf x)$. Automatically vanishes for infinitesimal rigid-body rotations.` }
    ],
    stuckGuide: { html: S`<ol><li>Convert area to $\mathrm{m}^2$, force to N, modulus to Pa, and length to m before evaluating $\Delta L$.</li><li>Verify uniaxial loading and free lateral contraction before applying the scalar rule $\sigma=E\epsilon$.</li><li>Check physical scaling: larger $L$ increases $\Delta L$; larger $A$ or $E$ decreases $\Delta L$.</li><li>For 3D deformations, keep full tensor indices $\sigma_{ij}$ and $\epsilon_{ij}$.</li></ol>` },
    selfStudyGuide: {
      title: 'Elasticity, Stress, and Strain Study Notes',
      intro: 'Separate geometric loading factors from intrinsic material stiffness.',
      cards: [
        { title: 'Core Task', content: S`Compute uniaxial stress, strain, and extension $\Delta L$, and construct the 3D infinitesimal strain tensor $\epsilon_{ij}$ from a displacement field.` },
        { title: 'Method', content: S`Evaluate $\sigma=F/A$, $\epsilon=\sigma/E$, and $\Delta L=\epsilon L$. In 3D, symmetrize the displacement gradient: $\epsilon_{ij}=\frac12(\partial_i u_j+\partial_j u_i)$.` },
        { title: 'Contrasting / Limiting Case', content: S`A pure small rigid rotation $\mathbf u=(-ay,ax,0)$ gives $\partial_x u_y=a$ and $\partial_y u_x=-a$, so $\epsilon_{xy}=\frac12(a-a)=0$: zero true deformation.` },
        { title: 'When This Method Fails', content: S`Exceeding the elastic limit causes permanent plastic deformation. Large finite rotations or stretches invalidate the linearized strain formula $\frac12(\partial_i u_j+\partial_j u_i)$. Laterally constrained rods behave stiffer than the uniaxial formula predicts.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why Infinitesimal Strain Symmetrizes the Gradient',
      intro: 'Separate stretching from rigid rotation explicitly.',
      sections: [
        { title: 'Core Argument', content: S`Any displacement gradient matrix $\partial_i u_j$ decomposes uniquely into its symmetric part $\epsilon_{ij}=\frac12(\partial_i u_j+\partial_j u_i)$ and antisymmetric part $\omega_{ij}=\frac12(\partial_i u_j-\partial_j u_i)$.` },
        { title: 'Worked Transfer Chain', content: S`Take $\mathbf u=(-\theta y,\theta x,0)$ for small angle $\theta$. Its gradient is $\begin{pmatrix}0&-\theta&0\\\theta&0&0\\0&0&0\end{pmatrix}$, purely antisymmetric. Thus $\epsilon_{ij}=0$ identically, reflecting that rotating a rigid solid stores zero elastic energy.` },
        { title: 'Check for Understanding', content: S`Now take pure shear $\mathbf u=(\gamma y,0,0)$. Then $\epsilon_{xy}=\epsilon_{yx}=\gamma/2\ne 0$: shear strain measures angle distortion rather than rotation.` }
      ]
    },
    cliffhanger: {
      question: 'When microscopic particle motion produces net macroscopic drift down a density gradient, how does Fick’s law lead to the diffusion PDE?',
      targetModuleId: 'landau-continuum-kinetics',
      targetTopicId: 'diffusion-from-kinetics',
      label: 'Open Kinetics and Diffusion'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`For an elastic bar obeying $\Delta L=FL/(AE)$, if both length $L$ and cross-sectional area $A$ double while $F$ and $E$ stay fixed, how does $\Delta L$ change?`,
        options: [
          S`It remains unchanged`,
          S`It doubles`,
          S`It halves`,
          S`It quadruples`
        ],
        correctIndex: 0,
        hint: S`<p>Track the ratio $L/A$ when both numerator and denominator multiply by $2$.</p>`,
        correctExplanation: S`$\Delta L\propto L/A$; multiplying both by $2$ cancels identically.`,
        wrongExplanations: {
          1: S`That accounts for doubling $L$ while ignoring doubled $A$.`,
          2: S`That accounts for doubling $A$ while ignoring doubled $L$.`,
          3: S`The area sits in the denominator rather than the numerator.`
        }
      },
      {
        difficulty: 'hard',
        question: S`Why does $\epsilon_{ij}=\frac12(\partial_i u_j+\partial_j u_i)$ fail for large finite rotations of a solid?`,
        options: [
          S`It omits quadratic displacement-gradient terms $\frac12(\partial_i u_k)(\partial_j u_k)$, predicting spurious strain during finite rotation`,
          S`Stress is always zero for large rotations`,
          S`Strain has units of pascals at large angles`,
          S`Young's modulus becomes negative under rotation`
        ],
        correctIndex: 0,
        hint: S`<p>Recall that true distance changes depend on $(1+\nabla u)^T(1+\nabla u)-I$.</p>`,
        correctExplanation: S`The linearized expression drops the quadratic term needed to stay invariant under finite rotations (e.g. a $90^\circ$ turn).`,
        wrongExplanations: {
          1: S`Internal stress vanishes for a rigid finite rotation; the linearized strain tensor fails to vanish.`,
          2: S`Strain remains dimensionless at every deformation scale.`,
          3: S`Material stiffness does not turn negative under rigid rotation.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A uniform bar has $L=4\,\mathrm{m}$, $A=2\times 10^{-4}\,\mathrm{m}^2$, $E=2\times 10^{11}\,\mathrm{Pa}$, and axial force $F=10000\,\mathrm{N}$. Enter its extension $\Delta L$ in millimeters.`,
        accept: [1],
        tolerance: 0,
        placeholder: 'Enter mm',
        hint: S`<p>Compute $\Delta L=FL/(AE)$ in meters, then multiply by $1000$.</p>`,
        explanation: S`$\sigma=5\times 10^7\,\mathrm{Pa}$, $\epsilon=2.5\times 10^{-4}$, $\Delta L=10^{-3}\,\mathrm{m}=1\,\mathrm{mm}$.`,
        solution: S`$\Delta L=1\,\mathrm{mm}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A steel cube is compressed axially while steel plates completely prevent lateral expansion along $x$ and $y$.`,
        options: [
          S`Apply the 3D isotropic Hooke tensor law using the zero-lateral-strain boundary condition rather than scalar $\sigma=E\epsilon$`,
          S`Use $\Delta L=FL/(AE)$ unchanged because the load is axial`,
          S`Set all stress components $\sigma_{xx},\sigma_{yy}$ equal to zero automatically`,
          'Assume the cube cannot deform along the load axis'
        ],
        correctIndex: 0,
        explanation: S`Lateral constraint generates nonzero transverse stresses $\sigma_{xx},\sigma_{yy}$, stiffening the axial response above $E$.`,
        wrongExplanations: {
          1: S`The uniaxial scalar rule assumes free lateral contraction ($\sigma_{xx}=\sigma_{yy}=0$).`,
          2: 'Rigid walls push inward to enforce zero lateral strain.',
          3: 'Axial compression still occurs, governed by the constrained elastic modulus.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A linear elastic bar has $L=2\,\mathrm{m}$, $A=10^{-4}\,\mathrm{m}^2$, $E=10^{11}\,\mathrm{Pa}$, and force $F=2000\,\mathrm{N}$. Find stress $\sigma$ (in MPa) and extension $\Delta L$ (in mm).`,
        steps: [
          { given: S`Compute $\sigma=F/A$ in pascals, remembering $1\,\mathrm{MPa}=10^6\,\mathrm{Pa}$.` },
          { prompt: S`Enter the normal stress $\sigma$ in MPa.`, accept: [20], tolerance: 0, placeholder: 'Number', explanation: S`$2000/10^{-4}=2\times 10^7\,\mathrm{Pa}=20\,\mathrm{MPa}$.`, wrongHint: S`Divide $2000$ by $10^{-4}$ and divide by $10^6$.` },
          { prompt: S`Enter the extension $\Delta L=(\sigma/E)L$ in mm.`, accept: [0.4, '2/5'], tolerance: 1e-6, placeholder: 'e.g. 0.4', explanation: S`$\epsilon=2\times 10^7/10^{11}=2\times 10^{-4}$, so $\Delta L=4\times 10^{-4}\,\mathrm{m}=0.4\,\mathrm{mm}$.`, wrongHint: S`Multiply strain by $2000\,\mathrm{mm}$.` }
        ],
        completionMessage: S`Verified: $\sigma=20\,\mathrm{MPa}$ and $\Delta L=0.4\,\mathrm{mm}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the small elastic extension of a uniform bar under uniaxial tension.`,
        steps: [
          { content: S`Verify uniform cross-section, free lateral contraction, and small linear elastic loading.` },
          { content: S`Compute axial normal stress $\sigma=F/A$ in pascals.` },
          { content: S`Apply Hooke's law $\epsilon=\sigma/E$ to obtain dimensionless axial strain.` },
          { content: S`Recover extension $\Delta L=\epsilon L$ and check units and scaling with $L$ and $A$.` }
        ],
        explanation: S`Converting force to stress, stress to strain, and strain to extension separates material from geometry.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What do the indices of the 3D stress tensor $\sigma_{ij}$ represent?`, back: S`The $i$-component of force per unit area acting on a surface whose unit normal points along direction $j$.` },
      { type: 'why', front: S`Why does $\epsilon_{ij}=\frac12(\partial_i u_j+\partial_j u_i)$ vanish for a small rigid rotation?`, back: S`A small rigid rotation has a purely antisymmetric displacement gradient ($\partial_i u_j=-\partial_j u_i$), which cancels upon symmetrizing.` },
      { type: 'how', front: S`How do units confirm consistency in $\sigma=E\epsilon$?`, back: S`Both $\sigma$ and $E$ have pressure units (Pa), while strain $\epsilon=\Delta L/L$ is dimensionless.` }
    ]
  });

  applyEnrichment('landau-continuum-kinetics', 'diffusion-from-kinetics', {
    hook: { html: S`<p>Doubling the spatial frequency $k$ of a concentration ripple cuts its wavelength in half, yet makes it flatten out four times faster under diffusion. Sharp spatial gradients dissipate quadratically faster than broad ones.</p>` },
    definition: { html: S`<p>Integrating the phase-space density $f(\mathbf x,\mathbf v,t)$ over velocity yields number density $n$ ($\mathrm{m}^{-3}$) and particle flux $\mathbf J$ ($\mathrm{m}^{-2}\mathrm{s}^{-1}$). Under Fick's isotropic constitutive law $\mathbf J=-D\nabla n$ ($D>0$ in $\mathrm{m^2/s}$), constant $D$ with no sources or bulk flow gives $\partial_t n=D\nabla^2 n$.</p>` },
    formalDefinitions: [
      { term: 'Fick’s First Law', symbol: S`\mathbf J = -D\nabla n`, definition: S`Assumes gentle density gradients relative to the mean free path and zero bulk advection. Minus sign directs diffusive flux from high to low density.` },
      { term: 'Fourier Mode Decay Rate', symbol: S`n(x,t) = n_0 + A\cos(kx)e^{-Dk^2 t}`, definition: S`Solves $\partial_t n=D\partial_x^2 n$ for constant $D>0$. Requires $n_0\ge |A|$ for nonnegative initial physical density.` }
    ],
    stuckGuide: { html: S`<ol><li>Include the minus sign in $\mathbf J=-D\nabla n$ so particles move down the density slope.</li><li>Check whether $D$ varies spatially before replacing $\nabla\cdot(D\nabla n)$ with $D\nabla^2 n$.</li><li>Square $k$ in the decay rate $\gamma=Dk^2$ and confirm units are $\mathrm{s}^{-1}$.</li><li>Verify initial and boundary conditions alongside the PDE for a unique physical solution.</li></ol>` },
    selfStudyGuide: {
      title: 'Kinetics and Diffusion Study Notes',
      intro: 'Combine a microscopic flux law with local particle conservation.',
      cards: [
        { title: 'Core Task', content: S`Compute diffusive flux from Fick's law, combine with continuity to obtain the diffusion PDE, and evaluate Fourier-mode decay rates.` },
        { title: 'Method', content: S`Substitute $\mathbf J=-D\nabla n$ into $\partial_t n+\nabla\cdot\mathbf J=0$, then test modes $e^{ikx-\gamma t}$ to extract $\gamma=Dk^2$.` },
        { title: 'Contrasting / Limiting Case', content: S`Long-wavelength modes ($k\to 0$) decay arbitrarily slowly ($\gamma\to 0$): total particle number is conserved. Short-wavelength ripples ($k$ large) damp rapidly as $k^2$.` },
        { title: 'When This Method Fails', content: S`When $D=D(\mathbf x)$ varies spatially, $\nabla\cdot(D\nabla n)=D\nabla^2 n+\nabla D\cdot\nabla n\ne D\nabla^2 n$. Bulk flow adds $+\mathbf u\cdot\nabla n$, and steep gradients on the mean-free-path scale violate Fick's local approximation.` }
      ]
    },
    universityWalkthrough: {
      title: 'Checking Conservation Consistency with Fick’s Law',
      intro: 'Diagnose hidden source terms using a single spatial gradient.',
      sections: [
        { title: 'Core Argument', content: S`If $n(x,t)$ varies linearly in $x$ with $\partial_x n=-5\,\mathrm{m}^{-4}$ and constant $D=2\,\mathrm{m^2/s}$, Fick's law gives uniform flux $J_x=-D\partial_x n=+10\,\mathrm{m}^{-2}\mathrm{s}^{-1}$ in the $+x$ direction.` },
        { title: 'Worked Transfer Chain', content: S`Take the divergence of that constant flux: $\partial_x J_x=0$. Source-free continuity $\partial_t n+\partial_x J_x=0$ therefore forces $\partial_t n=0$ at that point. Any observed nonzero $\partial_t n$ proves a source, sink, or spatially varying $D$ is present.` },
        { title: 'Check for Understanding', content: S`For a cosine mode $A\cos(kx)e^{-Dk^2t}$, $\partial_x n$ is proportional to $\sin(kx)$, so $\partial_x J_x$ is proportional to $+Dk^2\cos(kx)$, matching $-\partial_t n$ identically.` }
      ]
    },
    cliffhanger: {
      question: 'When momentum diffuses alongside mass, what single dimensionless ratio weighs fluid inertia against viscous drag?',
      targetModuleId: 'landau-continuum-kinetics',
      targetTopicId: 'viscosity-and-reynolds',
      label: 'Open Viscosity and Reynolds'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`For constant-diffusivity decay $n(x,t)=n_0+A\cos(kx)e^{-Dk^2 t}$, if the wavelength $\lambda=2\pi/k$ halves while $D$ stays fixed, how does the decay rate $Dk^2$ change?`,
        options: [
          S`It quadruples`,
          S`It doubles`,
          S`It halves`,
          S`It stays constant`
        ],
        correctIndex: 0,
        hint: S`<p>Halving wavelength doubles $k$, and the rate contains $k^2$.</p>`,
        correctExplanation: S`$k\to 2k$ multiplies $Dk^2$ by $2^2=4$.`,
        wrongExplanations: {
          1: S`The wavenumber enters squared, not linearly.`,
          2: S`Shorter wavelengths smooth out faster, not slower.`,
          3: S`The decay rate depends directly on the spatial wavenumber.`
        }
      },
      {
        difficulty: 'hard',
        question: S`When is replacing $\partial_t n+\nabla\cdot\mathbf J=0$ and $\mathbf J=-D\nabla n$ by $\partial_t n=D\nabla^2 n$ incorrect?`,
        options: [
          S`When diffusivity $D(\mathbf x)$ depends on position, bulk advection occurs, or sources are present`,
          S`Whenever $D$ is expressed in $\mathrm{m^2/s}$`,
          S`Whenever $\nabla n$ points toward decreasing density`,
          S`Whenever the initial density profile is nonnegative`
        ],
        correctIndex: 0,
        hint: S`<p>Pull $D$ outside $\nabla\cdot(D\nabla n)$ only if it is spatially constant.</p>`,
        correctExplanation: S`Variable $D$ contributes an extra $\nabla D\cdot\nabla n$ term; sources and advection add extra terms to continuity.`,
        wrongExplanations: {
          1: S`$\mathrm{m^2/s}$ is the standard SI unit for diffusivity.`,
          2: S`$\nabla n$ always points toward increasing density while $-D\nabla n$ points toward decreasing density.`,
          3: S`Nonnegative density is required for a physical particle distribution.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`With diffusivity $D=2\,\mathrm{m^2/s}$ and density gradient $\partial_x n=-5\,\mathrm{m}^{-4}$, enter the Fick flux $J_x=-D\partial_x n$ in $\mathrm{m}^{-2}\mathrm{s}^{-1}$.`,
        accept: [10],
        tolerance: 0,
        placeholder: 'Enter flux',
        hint: S`<p>Include the minus sign in $-D\partial_x n$.</p>`,
        explanation: S`$J_x=-2(-5)=+10\,\mathrm{m}^{-2}\mathrm{s}^{-1}$, directed toward lower density ($+x$).`,
        solution: S`$J_x=+10\,\mathrm{m}^{-2}\mathrm{s}^{-1}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A heterogeneous porous medium has diffusivity $D(x)=D_0(1+x/L)$ varying strongly with position $x$, with no sources or bulk flow.`,
        options: [
          S`Substitute $\mathbf J=-D(x)\nabla n$ into $\partial_t n+\nabla\cdot\mathbf J=0$ and keep the $\partial_x D\cdot\partial_x n$ product-rule term`,
          S`Write $\partial_t n=D(x)\partial_x^2 n$ and discard $\partial_x D$`,
          'Drop the minus sign from Fick’s law',
          S`Replace $D(x)$ by zero wherever $\partial_x n=0$`
        ],
        correctIndex: 0,
        explanation: S`The divergence operator differentiates both $D(x)$ and $\partial_x n$, yielding $\partial_t n=\partial_x(D\partial_x n)$.`,
        wrongExplanations: {
          1: S`Dropping $(\partial_x D)(\partial_x n)$ violates local particle conservation.`,
          2: 'Reversing the sign produces unphysical uphill diffusion.',
          3: 'Diffusivity is a medium property independent of instantaneous local gradient.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A concentration ripple has $D=0.5\,\mathrm{m^2/s}$ and $k=4\,\mathrm{m}^{-1}$. Find its decay rate $\gamma=Dk^2$ and decay time $\tau=1/\gamma$.`,
        steps: [
          { given: S`The Fourier amplitude obeys $A(t)=A(0)e^{-Dk^2 t}=A(0)e^{-t/\tau}$.` },
          { prompt: S`Enter the decay rate $\gamma=Dk^2$ in $\mathrm{s}^{-1}$.`, accept: [8], tolerance: 0, placeholder: 'Number', explanation: S`$0.5(4^2)=0.5(16)=8\,\mathrm{s}^{-1}$.`, wrongHint: S`Square $k=4$ before multiplying by $0.5$.` },
          { prompt: S`Enter the characteristic decay time $\tau=1/\gamma$ in seconds.`, accept: [0.125, '1/8'], tolerance: 1e-6, placeholder: 'e.g. 0.125', explanation: S`$\tau=1/8=0.125\,\mathrm{s}$.`, wrongHint: S`Take the reciprocal of $8$.` }
        ],
        completionMessage: S`Verified: $\gamma=8\,\mathrm{s}^{-1}$ and $\tau=0.125\,\mathrm{s}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive $\partial_t n=D\nabla^2 n$ from kinetic conservation and Fick's law.`,
        steps: [
          { content: S`Integrate the kinetic equation over velocity (for number-conserving collisions) to obtain $\partial_t n+\nabla\cdot\mathbf J=0$.` },
          { content: S`Assume gentle gradients and zero bulk flow to apply Fick's law $\mathbf J=-D\nabla n$.` },
          { content: S`Substitute to obtain $\partial_t n=\nabla\cdot(D\nabla n)$.` },
          { content: S`Require spatially constant $D$ to factor it outside the divergence, giving $\partial_t n=D\nabla^2 n$.` }
        ],
        explanation: S`Each simplification corresponds to an explicit physical restriction on the model.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What are the SI units of diffusivity $D$ in Fick's law $\mathbf J=-D\nabla n$?`, back: S`$\mathrm{m^2/s}$ (length squared per time), matching $\partial_t n/\nabla^2 n$.` },
      { type: 'why', front: S`Why does Fick's law carry a negative sign?`, back: S`Because $\nabla n$ points toward higher density, whereas diffusive net transport runs from higher toward lower density.` },
      { type: 'how', front: S`How do short-wavelength ripples respond under diffusion compared with long wavelengths?`, back: S`Decay rate $\gamma=Dk^2$ grows as $k^2$, damping short wavelengths far faster.` }
    ]
  });

  applyEnrichment('landau-continuum-kinetics', 'viscosity-and-reynolds', {
    hook: { html: S`<p>A microbe swimming in water feels water as thick as molasses to a human swimmer, even though $\rho$ and $\eta$ are identical. Shrink the length scale $L$ and speed $U$ enough and the dimensionless Reynolds number $\mathrm{Re}=\rho UL/\eta$ plunges far below $1$.</p>` },
    definition: { html: S`<p>In simple shear of a Newtonian fluid, shear stress obeys $\tau=\eta\,du/dy$ where dynamic viscosity $\eta$ has units of $\mathrm{Pa\,s}$. The dimensionless Reynolds number $\mathrm{Re}=\rho UL/\eta$ compares characteristic inertial forces ($\sim \rho U^2/L$) to viscous forces ($\sim \eta U/L^2$).</p>` },
    formalDefinitions: [
      { term: 'Newtonian Shear Law', symbol: S`\tau = \eta\,\frac{du}{dy}`, definition: S`Linear constitutive relation with constant $\eta$ independent of shear rate $du/dy$ (fails for shear-thinning or yield-stress fluids).` },
      { term: 'Reynolds Number', symbol: S`\mathrm{Re} = \frac{\rho U L}{\eta}`, definition: S`Dimensionless ratio of inertia to viscosity using characteristic density $\rho$, speed $U$, and length $L$. Requires matching geometry and boundary conditions for flow similarity.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify all four quantities ($\rho,U,L,\eta$) sit in consistent SI units so $\mathrm{Re}$ cancels to a pure number.</li><li>Identify the physically relevant length scale $L$ (pipe diameter vs boundary-layer length).</li><li>Check Newtonian linearity before applying $\tau=\eta\,du/dy$.</li><li>Avoid assuming one universal $\mathrm{Re}$ threshold governs turbulence across every geometry.</li></ol>` },
    selfStudyGuide: {
      title: 'Viscosity and Reynolds Scaling Study Notes',
      intro: 'Use dimensionless groups to decide which terms dominate before solving PDEs.',
      cards: [
        { title: 'Core Task', content: S`Compute Newtonian shear stress $\tau$, evaluate $\mathrm{Re}=\rho UL/\eta$, and scale model experiments across sizes and fluids.` },
        { title: 'Method', content: S`Check SI units: $\frac{(\mathrm{kg/m^3})(\mathrm{m/s})(\mathrm{m})}{\mathrm{kg/(m\,s)}}=1$. Compare scaled ratios rather than single raw parameters like viscosity alone.` },
        { title: 'Contrasting / Limiting Case', content: S`For $\mathrm{Re}\ll 1$, viscous terms dominate inertia (Stokes flow, reversible kinematics). For $\mathrm{Re}\gg 1$, inertia dominates in bulk regions while thin viscous boundary layers persist near walls.` },
        { title: 'When This Method Fails', content: S`Matching $\mathrm{Re}$ alone fails to guarantee similar flows when geometry, wall roughness, compressibility (Mach number), or free-surface waves (Froude number) differ. Non-Newtonian pastes disobey constant $\eta$.` }
      ]
    },
    universityWalkthrough: {
      title: S`Deriving $\mathrm{Re}$ Directly from Navier–Stokes Scales`,
      intro: S`Read $\mathrm{Re}$ as a ratio of two force densities in the momentum equation.`,
      sections: [
        { title: 'Core Argument', content: S`In steady momentum balance, advective inertia scales as $\rho|(\mathbf v\cdot\nabla)\mathbf v|\sim \rho U^2/L$, while viscous force per volume scales as $\eta|\nabla^2\mathbf v|\sim \eta U/L^2$.` },
        { title: 'Worked Transfer Chain', content: S`Take their ratio: $(\rho U^2/L)/(\eta U/L^2)=\rho UL/\eta=\mathrm{Re}$. At $\mathrm{Re}=1$ both terms carry comparable magnitude; at $\mathrm{Re}=10^{-4}$ dropping inertia introduces negligible bulk error.` },
        { title: 'Check for Understanding', content: S`Verify SI units of $\eta$: $\tau$ in Pa divided by $du/dy$ in $\mathrm{s}^{-1}$ gives $\mathrm{Pa\,s}=\mathrm{kg/(m\,s)}$.` }
      ]
    },
    cliffhanger: {
      question: 'When a solid experiences elastic restoring stress alongside inertia, how do longitudinal and transverse waves emerge at different speeds?',
      targetModuleId: 'landau-continuum-kinetics',
      targetTopicId: 'elastic-waves',
      label: 'Open Elastic Waves'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`What is the ratio of characteristic inertial force density ($\rho U^2/L$) to viscous force density ($\eta U/L^2$)?`,
        options: [
          S`$\rho UL/\eta$`,
          S`$\eta/(\rho UL)$`,
          S`$\rho U^2 L/\eta$`,
          S`$\rho L/(\eta U)$`
        ],
        correctIndex: 0,
        hint: S`<p>Divide $\rho U^2/L$ by $\eta U/L^2$ and simplify exponents.</p>`,
        correctExplanation: S`$(\rho U^2/L)/(\eta U/L^2)=\rho UL/\eta=\mathrm{Re}$, strictly dimensionless.`,
        wrongExplanations: {
          1: S`That computes viscous-to-inertial ratio ($1/\mathrm{Re}$).`,
          2: S`The extra power of $U$ carries units of $\mathrm{m/s}$.`,
          3: S`Speed $U$ belongs in the numerator, not the denominator.`
        }
      },
      {
        difficulty: 'hard',
        question: S`Two flows share the exact same Reynolds number $\mathrm{Re}=5000$. When can their behavior still differ substantially?`,
        options: [
          S`When their geometries, surface roughness, inlet disturbances, or Mach/Froude numbers differ`,
          S`Never, because $\mathrm{Re}$ uniquely determines every flow in physics`,
          S`Only when density is expressed in $\mathrm{kg/m^3}$`,
          S`Only when viscosity is strictly positive`
        ],
        correctIndex: 0,
        hint: S`<p>Consider additional dimensionless parameters and boundary conditions beyond $\mathrm{Re}$.</p>`,
        correctExplanation: S`Dynamic similarity requires matching geometry, boundary conditions, and every other active dimensionless group.`,
        wrongExplanations: {
          1: S`A single ratio cannot capture compressibility, gravity waves, roughness, or geometry changes.`,
          2: S`Dimensionless numbers are invariant under unit choices.`,
          3: S`All real fluids have positive viscosity.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`A Newtonian fluid with dynamic viscosity $\eta=0.5\,\mathrm{Pa\,s}$ undergoes simple shear with $du/dy=8\,\mathrm{s}^{-1}$. Enter the shear stress $\tau$ in pascals.`,
        accept: [4],
        tolerance: 0,
        placeholder: 'Enter Pa',
        hint: S`<p>Multiply $\eta$ by the velocity gradient $du/dy$.</p>`,
        explanation: S`$\tau=(0.5)(8)=4\,\mathrm{Pa}$.`,
        solution: S`$\tau=4\,\mathrm{Pa}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`To test a $1{:}2$ scale model car in air at the same Reynolds number as the full-size car moving at $20\,\mathrm{m/s}$, you keep $\rho$ and $\eta$ identical.`,
        options: [
          S`Double the wind-tunnel speed to $40\,\mathrm{m/s}$ so $UL$ stays constant`,
          S`Halve the wind-tunnel speed to $10\,\mathrm{m/s}$`,
          S`Keep the wind-tunnel speed at $20\,\mathrm{m/s}$`,
          S`Quadruple the wind-tunnel speed to $80\,\mathrm{m/s}$`
        ],
        correctIndex: 0,
        explanation: S`With $\rho,\eta$ unchanged, halving $L$ requires doubling $U$ to keep $\mathrm{Re}=\rho UL/\eta$ matched.`,
        wrongExplanations: {
          1: S`Halving both $L$ and $U$ cuts $\mathrm{Re}$ by a factor of $4$.`,
          2: S`Keeping $U$ equal cuts $\mathrm{Re}$ in half.`,
          3: S`Quadrupling $U$ doubles $\mathrm{Re}$ instead of matching it.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A fluid has $\rho=1000\,\mathrm{kg/m^3}$, $U=0.2\,\mathrm{m/s}$, $L=0.05\,\mathrm{m}$, and $\eta=0.1\,\mathrm{Pa\,s}$. Compute $\rho UL$ and $\mathrm{Re}$.`,
        steps: [
          { given: S`Check SI units so numerator has $\mathrm{kg/(m\,s)}$, matching $\eta$ in $\mathrm{Pa\,s}$.` },
          { prompt: S`Enter the numerator $\rho UL$ in $\mathrm{kg/(m\,s)}$.`, accept: [10], tolerance: 0, placeholder: 'Number', explanation: S`$1000(0.2)(0.05)=10\,\mathrm{kg/(m\,s)}$.`, wrongHint: S`Multiply $1000\times 0.2\times 0.05$.` },
          { prompt: S`Enter the dimensionless Reynolds number $\mathrm{Re}=\rho UL/\eta$.`, accept: [100], tolerance: 0, placeholder: 'Number', explanation: S`$\mathrm{Re}=10/0.1=100$.`, wrongHint: S`Divide $10$ by $0.1$.` }
        ],
        completionMessage: S`Verified: $\rho UL=10\,\mathrm{kg/(m\,s)}$ and $\mathrm{Re}=100$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to assess whether inertia can be neglected in a fluid problem.`,
        steps: [
          { content: S`Verify the fluid behaves approximately as Newtonian with constant $\rho$ and $\eta$.` },
          { content: S`Identify the characteristic speed $U$ and gradient length scale $L$ dictated by the geometry.` },
          { content: S`Compute $\mathrm{Re}=\rho UL/\eta$ in consistent SI units and verify dimensions cancel.` },
          { content: S`Drop inertia only when $\mathrm{Re}\ll 1$ and no other dimensionless parameter dominates.` }
        ],
        explanation: S`Scale identification and unit cancellation anchor valid model reduction.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`Write the Reynolds number and state its physical meaning.`, back: S`$\mathrm{Re}=\rho UL/\eta$, the dimensionless ratio of inertial forces to viscous forces.` },
      { type: 'why', front: S`Why does $\tau=\eta\,du/dy$ fail for some complex fluids like paint or ketchup?`, back: S`Their effective viscosity depends on shear rate (non-Newtonian rheology) rather than staying constant.` },
      { type: 'how', front: S`How do units of $\eta$ relate to $\mathrm{kg,m,s}$?`, back: S`$\mathrm{Pa\,s}=(\mathrm{N/m^2})\,\mathrm{s}=\mathrm{kg/(m\,s)}$.` }
    ]
  });

  applyEnrichment('landau-continuum-kinetics', 'elastic-waves', {
    hook: { html: S`<p>Earthquakes generate two distinct seismic arrivals from the exact same rupture. Because the longitudinal modulus $\lambda+2\mu$ always exceeds the shear modulus $\mu$ (for $\lambda>0$), compressional waves strictly outrun transverse shear waves through identical rock.</p>` },
    definition: { html: S`<p>In a homogeneous isotropic linearly elastic solid of constant density $\rho$ ($\mathrm{kg/m^3}$) and Lamé moduli $\lambda,\mu$ (Pa), small displacement $\mathbf u$ obeys $\rho\partial_t^2\mathbf u=(\lambda+\mu)\nabla(\nabla\cdot\mathbf u)+\mu\nabla^2\mathbf u$. Plane waves separate into longitudinal ($\mathbf a\parallel\mathbf k$) and transverse ($\mathbf a\perp\mathbf k$) modes.</p>` },
    formalDefinitions: [
      { term: 'Longitudinal Wave Speed', symbol: S`c_L = \sqrt{\frac{\lambda+2\mu}{\rho}}`, definition: S`Speed of compressional waves ($\mathbf a\parallel\mathbf k$) in an unbounded isotropic elastic solid. Requires $\lambda+2\mu>0$.` },
      { term: 'Transverse Shear Wave Speed', symbol: S`c_T = \sqrt{\frac{\mu}{\rho}}`, definition: S`Speed of volume-preserving shear waves ($\mathbf a\perp\mathbf k$). Vanishes in ideal inviscid fluids where shear modulus $\mu=0$.` }
    ],
    stuckGuide: { html: S`<ol><li>Classify polarization first: $\mathbf a\parallel\mathbf k$ uses $\lambda+2\mu$; $\mathbf a\perp\mathbf k$ uses $\mu$.</li><li>Verify units: $(\mathrm{Pa})/(\mathrm{kg/m^3})=\mathrm{m^2/s^2}$, so take the square root for $\mathrm{m/s}$.</li><li>Check that $c_L>c_T$ whenever $\lambda+\mu>0$ (indeed $c_L^2-c_T^2=(\lambda+\mu)/\rho$).</li><li>Remember that finite boundaries create discrete standing modes and surface waves beyond bulk plane waves.</li></ol>` },
    selfStudyGuide: {
      title: 'Elastic Waves and Normal Modes Study Notes',
      intro: 'Decompose plane-wave displacement into parallel and perpendicular components.',
      cards: [
        { title: 'Core Task', content: S`Compute longitudinal ($c_L$) and transverse ($c_T$) speeds from $(\lambda,\mu,\rho)$ and verify the harmonic-oscillator equation for each Fourier mode.` },
        { title: 'Method', content: S`Insert $\mathbf u=\mathbf a\cos(\mathbf k\cdot\mathbf x-\omega t)$ into the Navier–Lamé PDE to obtain $\rho\omega^2\mathbf a=(\lambda+\mu)(\mathbf k\cdot\mathbf a)\mathbf k+\mu k^2\mathbf a$, reading off eigenvalues for $\mathbf a\parallel\mathbf k$ and $\mathbf a\perp\mathbf k$.` },
        { title: 'Contrasting / Limiting Case', content: S`When $\mu=0$ (ideal compressible fluid), transverse waves vanish ($c_T=0$) while longitudinal sound waves remain with $c_L=\sqrt{\lambda/\rho}$ ($\lambda$ equals the bulk modulus).` },
        { title: 'When This Method Fails', content: S`Anisotropic crystals mix longitudinal and transverse polarizations so pure speeds depend on propagation direction. Finite bars, layered media, or viscous damping modify dispersion beyond constant bulk $c_L,c_T$.` }
      ]
    },
    universityWalkthrough: {
      title: 'Algebraic Polarization Splitting from a Plane-Wave Ansatz',
      intro: S`Turn the vector PDE into an eigenvalue problem for $\mathbf a$.`,
      sections: [
        { title: 'Core Argument', content: S`Differentiating $\mathbf u=\mathbf a\cos(\mathbf k\cdot\mathbf x-\omega t)$ twice replaces $\partial_t^2\to -\omega^2$, $\nabla^2\to -k^2$, and $\nabla(\nabla\cdot\mathbf u)\to -\mathbf k(\mathbf k\cdot\mathbf a)$.` },
        { title: 'Worked Transfer Chain', content: S`Cancel minus signs to get $\rho\omega^2\mathbf a=(\lambda+\mu)(\mathbf k\cdot\mathbf a)\mathbf k+\mu k^2\mathbf a$. If $\mathbf a\parallel\mathbf k$, $(\mathbf k\cdot\mathbf a)\mathbf k=k^2\mathbf a$, giving $\rho\omega^2=(\lambda+2\mu)k^2$. If $\mathbf a\perp\mathbf k$, $\mathbf k\cdot\mathbf a=0$, giving $\rho\omega^2=\mu k^2$.` },
        { title: 'Check for Understanding', content: S`At $\lambda=7\times 10^9\,\mathrm{Pa}$, $\mu=9\times 10^9\,\mathrm{Pa}$, $\rho=1000\,\mathrm{kg/m^3}$: $c_L=\sqrt{25\times 10^6}=5000\,\mathrm{m/s}$ and $c_T=\sqrt{9\times 10^6}=3000\,\mathrm{m/s}$.` }
      ]
    },
    cliffhanger: {
      question: 'Stepping back to phase space, how does a kinetic collision operator drive a nonequilibrium distribution toward equilibrium?',
      targetModuleId: 'landau-continuum-kinetics',
      targetTopicId: 'kinetic-relaxation',
      label: 'Open Kinetic Relaxation'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`For a transverse elastic wave ($\mathbf a\perp\mathbf k$) in a homogeneous isotropic solid, which wave speed formula applies?`,
        options: [
          S`$c_T=\sqrt{\mu/\rho}$`,
          S`$c_T=\sqrt{(\lambda+2\mu)/\rho}$`,
          S`$c_T=\sqrt{\lambda/\rho}$`,
          S`$c_T=\sqrt{(\lambda+\mu)/\rho}$`
        ],
        correctIndex: 0,
        hint: S`<p>Evaluate $\mathbf k\cdot\mathbf a=0$ in the plane-wave elastic equation.</p>`,
        correctExplanation: S`Zero divergence kills the $(\lambda+\mu)\nabla(\nabla\cdot\mathbf u)$ term, leaving $\rho\omega^2=\mu k^2$.`,
        wrongExplanations: {
          1: S`That describes longitudinal compression waves ($\mathbf a\parallel\mathbf k$).`,
          2: S`Shear waves depend strictly on the shear modulus $\mu$, never $\lambda$ alone.`,
          3: S`That omits the factor of $2$ and belongs to neither polarization.`
        }
      },
      {
        difficulty: 'hard',
        question: S`Why does setting $\mu=0$ eliminate bulk transverse waves while preserving longitudinal waves?`,
        options: [
          S`A fluid with $\mu=0$ supplies zero restoring stress against pure shear distortion`,
          S`Density $\rho$ vanishes when $\mu=0$`,
          S`Longitudinal waves require $\mathbf k\cdot\mathbf a=0$`,
          S`Setting $\mu=0$ forces $\lambda$ to become negative`
        ],
        correctIndex: 0,
        hint: S`<p>Inspect $c_T=\sqrt{\mu/\rho}$ and the physical meaning of shear modulus $\mu$.</p>`,
        correctExplanation: S`Without shear elasticity ($\mu=0$), nothing restores perpendicular displacements, giving $c_T=0$.`,
        wrongExplanations: {
          1: S`Fluids retain positive mass density $\rho>0$.`,
          2: S`Longitudinal waves satisfy $\mathbf a\parallel\mathbf k$, with $\mathbf k\cdot\mathbf a\ne 0$.`,
          3: S`Fluids keep positive bulk modulus $\lambda>0$ supporting acoustic waves.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`An isotropic solid has $\lambda=4\,\mathrm{Pa}$, $\mu=4\,\mathrm{Pa}$, and $\rho=3\,\mathrm{kg/m^3}$. Enter the longitudinal wave speed $c_L$ in $\mathrm{m/s}$.`,
        accept: [2],
        tolerance: 0,
        placeholder: 'Enter m/s',
        hint: S`<p>Compute $\sqrt{(\lambda+2\mu)/\rho}$.</p>`,
        explanation: S`$c_L=\sqrt{(4+2\cdot 4)/3}=\sqrt{12/3}=\sqrt{4}=2\,\mathrm{m/s}$.`,
        solution: S`$c_L=2\,\mathrm{m/s}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A seismometer in homogeneous isotropic rock records a P-wave (longitudinal) arriving sooner than an S-wave (transverse) from the same distant quake.`,
        options: [
          S`Use $c_L=\sqrt{(\lambda+2\mu)/\rho}$ for the P-wave and $c_T=\sqrt{\mu/\rho}$ for the slower S-wave`,
          S`Assign $c_T$ to the P-wave because it arrives first`,
          S`Use a single speed $\sqrt{(\lambda+\mu)/\rho}$ for both arrivals`,
          S`Ignore density $\rho$ because both waves cross the same rock`
        ],
        correctIndex: 0,
        explanation: S`Compression engages both $\lambda$ and $2\mu$, yielding strictly higher speed than pure shear ($\mu$) in the same rock.`,
        wrongExplanations: {
          1: 'P-waves are longitudinal and travel faster than transverse S-waves.',
          2: 'The two polarizations have distinct speeds determined by different modulus combinations.',
          3: S`Density sets inertia in both formulas (though it cancels in their speed ratio $c_L/c_T$).`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`An ideal solid has $\lambda=7\times 10^9\,\mathrm{Pa}$, $\mu=9\times 10^9\,\mathrm{Pa}$, and $\rho=1000\,\mathrm{kg/m^3}$. Find both $c_T$ and $c_L$.`,
        steps: [
          { given: S`Compute moduli divided by $\rho$: $\mu/\rho=9\times 10^6\,\mathrm{m^2/s^2}$ and $(\lambda+2\mu)/\rho=25\times 10^6\,\mathrm{m^2/s^2}$.` },
          { prompt: S`Enter the transverse speed $c_T$ in m/s.`, accept: [3000], tolerance: 0, placeholder: 'Number', explanation: S`$\sqrt{9\times 10^6}=3000\,\mathrm{m/s}$.`, wrongHint: S`Take the square root of $9\times 10^6$.` },
          { prompt: S`Enter the longitudinal speed $c_L$ in m/s.`, accept: [5000], tolerance: 0, placeholder: 'Number', explanation: S`$\sqrt{25\times 10^6}=5000\,\mathrm{m/s}$.`, wrongHint: S`Take the square root of $25\times 10^6$.` }
        ],
        completionMessage: S`Verified: $c_T=3000\,\mathrm{m/s}$ and $c_L=5000\,\mathrm{m/s}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to extract bulk wave speeds from $\rho\partial_t^2\mathbf u=(\lambda+\mu)\nabla(\nabla\cdot\mathbf u)+\mu\nabla^2\mathbf u$.`,
        steps: [
          { content: S`Substitute the plane-wave ansatz $\mathbf u=\mathbf a\cos(\mathbf k\cdot\mathbf x-\omega t)$.` },
          { content: S`Replace space and time derivatives with factors of $\mathbf k$ and $\omega$ to obtain $\rho\omega^2\mathbf a=(\lambda+\mu)(\mathbf k\cdot\mathbf a)\mathbf k+\mu k^2\mathbf a$.` },
          { content: S`Project parallel ($\mathbf a\parallel\mathbf k$) to get $c_L=\sqrt{(\lambda+2\mu)/\rho}$.` },
          { content: S`Project perpendicular ($\mathbf a\perp\mathbf k$) to get $c_T=\sqrt{\mu/\rho}$ and verify units are $\mathrm{m/s}$.` }
        ],
        explanation: S`Plane-wave substitution decouples the PDE into two algebraic polarization modes.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What are the longitudinal and transverse wave speeds in an isotropic elastic solid?`, back: S`$c_L=\sqrt{(\lambda+2\mu)/\rho}$ and $c_T=\sqrt{\mu/\rho}$.` },
      { type: 'why', front: S`Why are longitudinal waves always faster than shear waves when $\lambda>0$?`, back: S`Because $\lambda+2\mu>\mu$, giving greater restoring stiffness per unit inertia for compression than for shear.` },
      { type: 'how', front: S`How does each fixed wavevector $\mathbf k$ behave in time?`, back: S`Each polarization amplitude satisfies the harmonic-oscillator ODE $\ddot A+\omega^2A=0$ with $\omega=ck$.` }
    ]
  });

  applyEnrichment('landau-continuum-kinetics', 'kinetic-relaxation', {
    hook: { html: S`<p>Replace a complex collision operator with $\partial_t f=-(f-f_{\mathrm{eq}})/\tau$, choosing $f_{\mathrm{eq}}$ carelessly with the wrong particle density. Every velocity moment relaxes smoothly, while total mass silently leaks out of the container.</p>` },
    definition: { html: S`<p>The kinetic equation $\partial_t f+\mathbf v\cdot\nabla_x f+(\mathbf F/m)\cdot\nabla_v f=C[f]$ tracks the one-particle phase-space density $f(\mathbf x,\mathbf v,t)$. In homogeneous relaxation toward a fixed target $f_{\mathrm{eq}}$ with constant $\tau>0$ (s), $C[f]=-(f-f_{\mathrm{eq}})/\tau$ yields $f(t)=f_{\mathrm{eq}}+[f(0)-f_{\mathrm{eq}}]e^{-t/\tau}$.</p>` },
    formalDefinitions: [
      { term: 'Collision Number Conservation', symbol: S`\int C[f]\,d^3v = 0`, definition: S`Required for collisions to conserve total particle number. Integrating the kinetic equation (with velocity-independent $\mathbf F$) yields $\partial_t n+\nabla\cdot\mathbf J=0$.` },
      { term: 'Relaxation-Time Solution', symbol: S`f(t) = f_{\mathrm{eq}} + [f(0)-f_{\mathrm{eq}}]e^{-t/\tau}`, definition: S`Exact solution for spatially uniform $\partial_t f=-(f-f_{\mathrm{eq}})/\tau$ with constant $\tau>0$ and time-independent $f_{\mathrm{eq}}$.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify whether the force $\mathbf F$ is independent of velocity before dropping the $\nabla_v\cdot(\mathbf F f)$ boundary term.</li><li>Check moment matching ($\int f_{\mathrm{eq}}\psi\,d^3v=\int f\psi\,d^3v$) for every quantity ($\psi=1,m\mathbf v,mv^2/2$) that collisions must conserve.</li><li>Use $-t/\tau$ (dimensionless) inside the exponential; note $t=\tau$ reduces deviations to $1/e\approx 0.368$, never zero.</li><li>For half-life, solve $e^{-t/\tau}=1/2$ to obtain $t_{1/2}=\tau\ln 2$.</li></ol>` },
    selfStudyGuide: {
      title: 'Kinetic Equations and Relaxation Study Notes',
      intro: 'Match microscopic target moments to macroscopic conservation laws.',
      cards: [
        { title: 'Core Task', content: S`Identify streaming vs collision terms, verify conserved velocity moments of $C[f]$, and solve exponential homogeneous relaxation.` },
        { title: 'Method', content: S`Multiply the kinetic equation by $\psi(\mathbf v)$ and integrate over $d^3v$; check $\int \psi C[f]\,d^3v=0$. For uniform relaxation, solve $g(t)=g(0)e^{-t/\tau}$ with $g=f-f_{\mathrm{eq}}$.` },
        { title: 'Contrasting / Limiting Case', content: S`For $t\ll\tau$, $f(t)\approx f(0)-g(0)(t/\tau)$ decays linearly. For $t\gg\tau$, $f(t)$ approaches $f_{\mathrm{eq}}$ exponentially without reaching exact equality in finite time.` },
        { title: 'When This Method Fails', content: S`A constant-target relaxation model violates particle, momentum, or energy conservation if $f_{\mathrm{eq}}$ lacks matching moments. Velocity-dependent forces (e.g. magnetic Lorentz force) require care when integrating by parts in velocity space.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why Conserving Number Does Not Guarantee Energy Conservation',
      intro: 'Test each moment independently in the relaxation-time model.',
      sections: [
        { title: 'Core Argument', content: S`For $C[f]=-(f-f_{\mathrm{eq}})/\tau$, multiplying by $\psi(\mathbf v)$ and integrating gives $-\tau^{-1}(\int\psi f\,d^3v - \int\psi f_{\mathrm{eq}}\,d^3v)$.` },
        { title: 'Worked Transfer Chain', content: S`Suppose $f_{\mathrm{eq}}$ shares the exact same density $n$ as $f$ ($\psi=1$ gives $0$), yet carries a lower temperature $T_{\mathrm{eq}}< T$. Then $\int\frac12 mv^2 C[f]\,d^3v<0$: particle number is conserved while kinetic energy relaxes downward, modeling cooling to an external bath rather than isolated gas collisions.` },
        { title: 'Check for Understanding', content: S`To model isolated elastic collisions, $f_{\mathrm{eq}}$ must simultaneously match density, mean velocity, and temperature of $f$.` }
      ]
    },
    cliffhanger: {
      question: 'When pressure forces and viscous drag compete inside a pipe, how does Navier–Stokes produce the parabolic Poiseuille profile?',
      targetModuleId: 'landau-continuum-kinetics',
      targetTopicId: 'viscous-pipe-flow',
      label: 'Open Viscous Pipe Flow'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`Under homogeneous relaxation $f(t)=f_{\mathrm{eq}}+[f(0)-f_{\mathrm{eq}}]e^{-t/\tau}$ with constant $\tau>0$, what fraction of the initial deviation remains after $t=\tau$?`,
        options: [
          S`$e^{-1}\approx 0.368$`,
          S`$0$ exactly`,
          S`$0.500$ exactly`,
          S`$1-e^{-1}\approx 0.632$`
        ],
        correctIndex: 0,
        hint: S`<p>Evaluate $e^{-t/\tau}$ at $t=\tau$.</p>`,
        correctExplanation: S`Setting $t=\tau$ gives $e^{-1}\approx 0.368$ remaining (and $1-e^{-1}$ decayed away).`,
        wrongExplanations: {
          1: S`Exponential decay never reaches zero strictly at finite time.`,
          2: S`Half the deviation remains at $t=\tau\ln 2\approx 0.693\tau$.`,
          3: S`That is the fraction decayed away rather than remaining.`
        }
      },
      {
        difficulty: 'hard',
        question: S`In the model $C[f]=-(f-f_{\mathrm{eq}})/\tau$, suppose $f_{\mathrm{eq}}$ matches the number density of $f$ but has a different mean velocity. What happens?`,
        options: [
          S`Particle number is conserved, while total momentum is not conserved by $C[f]$`,
          S`All collision invariants are automatically conserved`,
          S`Particle number must decay to zero`,
          S`The relaxation time $\tau$ becomes negative`
        ],
        correctIndex: 0,
        hint: S`<p>Evaluate $\int m\mathbf v(f-f_{\mathrm{eq}})\,d^3v$ separately from $\int (f-f_{\mathrm{eq}})\,d^3v$.</p>`,
        correctExplanation: S`Matching the zeroth moment preserves number only; mismatched first moment drives momentum toward the target.`,
        wrongExplanations: {
          1: S`Every conserved quantity requires its own matching moment between $f$ and $f_{\mathrm{eq}}$.`,
          2: S`Matched zeroth moment keeps $\int C[f]\,d^3v=0$.`,
          3: S`$\tau>0$ is a fixed parameter of the collision rate.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`A deviation obeys $g(t)=16e^{-t/\tau}$ with $\tau=3\,\mathrm{s}$. Enter the time $t$ (in seconds) when $g(t)=16e^{-2}$.`,
        accept: [6],
        tolerance: 0,
        placeholder: 'Enter seconds',
        hint: S`<p>Match the exponents $-t/\tau=-2$.</p>`,
        explanation: S`$-t/3=-2\implies t=6\,\mathrm{s}$.`,
        solution: S`$t=2\tau=6\,\mathrm{s}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need the exact time $t_{1/2}$ for a homogeneous perturbation obeying $g'=-g/\tau$ to fall to half its initial amplitude.`,
        options: [
          S`Solve $e^{-t/\tau}=1/2$ to obtain $t_{1/2}=\tau\ln 2$`,
          S`Set $t_{1/2}=\tau$ directly`,
          S`Set $t_{1/2}=\tau/2$`,
          S`Integrate $-g/\tau$ from $0$ to $1$ ignoring the exponential`
        ],
        correctIndex: 0,
        explanation: S`Taking natural logs of $e^{-t_{1/2}/\tau}=1/2$ gives $t_{1/2}=\tau\ln 2\approx 0.693\tau$.`,
        wrongExplanations: {
          1: S`At $t=\tau$, $e^{-1}\approx 0.368$ remains rather than $0.5$.`,
          2: S`At $t=\tau/2$, $e^{-0.5}\approx 0.607$ remains.`,
          3: 'A linear approximation misstates the exact exponential decay time.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A homogeneous deviation starts at $g(0)=10$ and relaxes with $\tau=5\,\mathrm{s}$. Find $e^{-t/\tau}$ and $g(t)$ at $t=5\ln 2\,\mathrm{s}$.`,
        steps: [
          { given: S`Substitute $t=5\ln 2$ and $\tau=5$ into $g(t)=10e^{-t/\tau}$.` },
          { prompt: S`Enter the decay factor $e^{-t/\tau}$.`, accept: [0.5, '1/2'], tolerance: 1e-6, placeholder: 'e.g. 0.5', explanation: S`$e^{-(5\ln 2)/5}=e^{-\ln 2}=1/2=0.5$.`, wrongHint: S`Simplify $e^{-\ln 2}$.` },
          { prompt: S`Enter the remaining deviation $g(t)$.`, accept: [5], tolerance: 0, placeholder: 'Number', explanation: S`$10(0.5)=5$.`, wrongHint: S`Multiply $g(0)=10$ by $0.5$.` }
        ],
        completionMessage: S`Verified: decay factor is $0.5$ and $g(5\ln 2)=5$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive the continuity equation $\partial_t n+\nabla\cdot\mathbf J=0$ from the kinetic equation.`,
        steps: [
          { content: S`Start from $\partial_t f+\mathbf v\cdot\nabla_x f+(\mathbf F/m)\cdot\nabla_v f=C[f]$ with velocity-independent $\mathbf F$.` },
          { content: S`Integrate every term over all velocity space $\int d^3v$, assuming rapid decay of $f$ as $|\mathbf v|\to\infty$.` },
          { content: S`Drop the force integral via the velocity divergence theorem and set $\int C[f]\,d^3v=0$ by number conservation.` },
          { content: S`Identify $n=\int f\,d^3v$ and $\mathbf J=\int \mathbf v f\,d^3v$ to conclude $\partial_t n+\nabla\cdot\mathbf J=0$.` }
        ],
        explanation: S`Decay at large velocity, velocity-independent force, and vanishing collision moment yield exact mass conservation.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What condition guarantees a collision operator $C[f]$ conserves particle number?`, back: S`$\int C[f]\,d^3v=0$ for every admissible distribution $f$.` },
      { type: 'why', front: S`Why is $f(t)=f_{\mathrm{eq}}$ never strictly reached in finite time under $\partial_t f=-(f-f_{\mathrm{eq}})/\tau$?`, back: S`The exponential $e^{-t/\tau}$ stays strictly positive for every finite $t$.` },
      { type: 'how', front: S`How do you compute macroscopic density and flux from $f(\mathbf x,\mathbf v,t)$?`, back: S`Integrate $n=\int f\,d^3v$ and $\mathbf J=\int \mathbf v f\,d^3v$.` }
    ]
  });

  applyEnrichment('landau-continuum-kinetics', 'viscous-pipe-flow', {
    hook: { html: S`<p>Cut the radius of a laminar blood vessel in half while keeping driving pressure drop, length, and viscosity constant. The flow rate does not halve or quarter: it collapses by a factor of $16$ because Poiseuille discharge scales as $R^4$.</p>` },
    definition: { html: S`<p>For steady, fully developed, axisymmetric laminar flow of a constant-$\rho$, constant-$\eta$ Newtonian fluid through a straight circular pipe of radius $R$ and length $L$ with no-slip walls $v(R)=0$ and pressure drop $\Delta p>0$, the profile is $v(r)=\frac{\Delta p(R^2-r^2)}{4\eta L}$ and volume flow rate is $Q=\frac{\pi\Delta p R^4}{8\eta L}$.</p>` },
    formalDefinitions: [
      { term: 'Poiseuille Velocity Profile', symbol: S`v(r) = \frac{\Delta p}{4\eta L}(R^2 - r^2)`, definition: S`Exact solution to the incompressible Navier–Stokes equation in a rigid circular pipe with zero axial body force, finite $v(0)$, and no slip $v(R)=0$.` },
      { term: 'Hagen–Poiseuille Flow Rate', symbol: S`Q = \int_0^R v(r)2\pi r\,dr = \frac{\pi\Delta p R^4}{8\eta L}`, definition: S`Gives volume discharge in $\mathrm{m^3/s}$. Implies mean speed $v_{\mathrm{avg}}=Q/(\pi R^2)=\frac{1}{2}v(0)$.` }
    ],
    stuckGuide: { html: S`<ol><li>Confirm all laminar Poiseuille conditions: steady, fully developed, circular pipe, constant $\eta$, no slip, zero entrance effect.</li><li>Use the radial area element $2\pi r\,dr$ when integrating $v(r)$ across the pipe cross section.</li><li>Check the factor of $2$ between centerline maximum $v(0)$ and cross-section average $v_{\mathrm{avg}}$.</li><li>Convert radius (not diameter) to meters before raising to the fourth power in $Q$.</li></ol>` },
    selfStudyGuide: {
      title: 'Navier–Stokes and Pipe Flow Study Notes',
      intro: 'Pair local momentum balance with radial symmetry and no-slip boundaries.',
      cards: [
        { title: 'Core Task', content: S`Apply the parabolic Poiseuille profile, integrate $Q=\int_0^R v(r)2\pi r\,dr$, compare $v_{\max}$ with $v_{\mathrm{avg}}$, and scale $Q$ with $R^4$.` },
        { title: 'Method', content: S`Reduce Navier–Stokes to $\frac{\Delta p}{L}+\frac{\eta}{r}\frac{d}{dr}(r\frac{dv}{dr})=0$, integrate twice, set $C_1=0$ (finite axis) and $v(R)=0$ (no slip), then integrate over annuli.` },
        { title: 'Contrasting / Limiting Case', content: S`With radius doubled ($R\to 2R$) at fixed $\Delta p,\eta,L$, discharge climbs $2^4=16\times$. At fixed flow rate $Q$, required pressure drop plunges by $16\times$.` },
        { title: 'When This Method Fails', content: S`Turbulence at high $\mathrm{Re}$, short entrance regions, non-Newtonian fluids, wall slip, or elastic/non-circular conduits break the exact $R^4$ formula.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why Mean Speed Is Half the Centerline Speed',
      intro: 'Integrate the parabolic profile across annular rings explicitly.',
      sections: [
        { title: 'Core Argument', content: S`Write $v(r)=v_{\max}(1-r^2/R^2)$ with $v_{\max}=\Delta p R^2/(4\eta L)$. The cross-section average weights each radius by its ring area $2\pi r\,dr$.` },
        { title: 'Worked Transfer Chain', content: S`Compute $Q=2\pi v_{\max}\int_0^R(r-r^3/R^2)\,dr = 2\pi v_{\max}[\frac{R^2}{2}-\frac{R^2}{4}] = \frac12\pi R^2 v_{\max}$. Dividing by pipe area $\pi R^2$ yields $v_{\mathrm{avg}}=v_{\max}/2=\Delta p R^2/(8\eta L)$.` },
        { title: 'Check for Understanding', content: S`At $r=R/\sqrt2$, the fluid moves at exactly $v_{\mathrm{avg}}$, splitting the cross-sectional area into equal inner and outer halves.` }
      ]
    },
    cliffhanger: {
      question: 'How does the exact same linear relaxation balance turn an applied electric field into macroscopic Ohm conductivity?',
      targetModuleId: 'landau-continuum-kinetics',
      targetTopicId: 'drude-transport',
      label: 'Open Drude Transport'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`In steady laminar Poiseuille pipe flow with no-slip walls, how does the cross-section average speed $v_{\mathrm{avg}}$ compare with the centerline speed $v_{\max}$?`,
        options: [
          S`$v_{\mathrm{avg}} = v_{\max}/2$`,
          S`$v_{\mathrm{avg}} = v_{\max}$`,
          S`$v_{\mathrm{avg}} = 2v_{\max}$`,
          S`$v_{\mathrm{avg}} = v_{\max}/4$`
        ],
        correctIndex: 0,
        hint: S`<p>Divide $Q=\pi\Delta p R^4/(8\eta L)$ by area $\pi R^2$ and compare with $v(0)=\Delta p R^2/(4\eta L)$.</p>`,
        correctExplanation: S`$v_{\mathrm{avg}}=Q/(\pi R^2)=\Delta p R^2/(8\eta L)=\frac12 v_{\max}$.`,
        wrongExplanations: {
          1: S`Equal speeds describe ideal plug flow with wall slip rather than parabolic viscous flow.`,
          2: S`An average cannot exceed the maximum speed on the axis.`,
          3: S`The exact annular integral gives $1/2$, not $1/4$.`
        }
      },
      {
        difficulty: 'hard',
        question: S`Which condition makes the Hagen–Poiseuille relation $Q=\pi\Delta p R^4/(8\eta L)$ invalid?`,
        options: [
          S`Turbulent flow, entrance effects, significant wall slip, or shear-dependent viscosity`,
          S`Using a circular pipe with smooth rigid walls at low Reynolds number`,
          S`Driving flow with a constant pressure drop $\Delta p>0$`,
          S`Requiring finite velocity along the centerline $r=0$`
        ],
        correctIndex: 0,
        hint: S`<p>Check which assumptions produce the quadratic profile $v(r)\propto R^2-r^2$.</p>`,
        correctExplanation: S`Turbulence, entrance development, slip boundaries, and non-Newtonian rheology all replace the laminar parabolic solution.`,
        wrongExplanations: {
          1: S`Those are precisely the ideal conditions where Poiseuille flow holds.`,
          2: S`A steady positive pressure drop is the standard driving term.`,
          3: S`Centerline regularity eliminates the singular $\ln r$ term.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`In steady laminar Poiseuille pipe flow, the centerline speed is $v_{\max}=0.8\,\mathrm{m/s}$. Enter the cross-section average speed $v_{\mathrm{avg}}$ in $\mathrm{m/s}$.`,
        accept: [0.4, '2/5'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.4',
        hint: S`<p>Use $v_{\mathrm{avg}}=v_{\max}/2$ for a parabolic pipe profile.</p>`,
        explanation: S`$v_{\mathrm{avg}}=0.8/2=0.4\,\mathrm{m/s}$.`,
        solution: S`$v_{\mathrm{avg}}=0.4\,\mathrm{m/s}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`To double the volume flow rate through a laminar circular pipe without changing $\eta$, $L$, or $\Delta p$, you plan to adjust the pipe radius $R$.`,
        options: [
          S`Multiply $R$ by $2^{1/4}\approx 1.189$ because $Q\propto R^4$`,
          S`Double $R$ to $2R$`,
          S`Multiply $R$ by $\sqrt2\approx 1.414$`,
          S`Quadruple $R$ to $4R$`
        ],
        correctIndex: 0,
        explanation: S`From $Q\propto R^4$, achieving $Q_{\mathrm{new}}=2Q$ requires $(R_{\mathrm{new}}/R)^4=2$, so $R_{\mathrm{new}}=2^{1/4}R$.`,
        wrongExplanations: {
          1: S`Doubling $R$ boosts flow sixteenfold rather than twofold.`,
          2: S`Multiplying $R$ by $\sqrt2$ quadruples flow because $(\sqrt2)^4=4$.`,
          3: S`Quadrupling $R$ multiplies flow by $256$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A laminar Poiseuille profile is $v(r)=8(1-r^2/R^2)\,\mathrm{cm/s}$. Find $v(R/2)$ and the cross-section average speed $v_{\mathrm{avg}}$.`,
        steps: [
          { given: S`Centerline maximum speed is $v_{\max}=v(0)=8\,\mathrm{cm/s}$.` },
          { prompt: S`Enter the speed $v(R/2)$ at half radius in cm/s.`, accept: [6], tolerance: 0, placeholder: 'Number', explanation: S`$v(R/2)=8(1-1/4)=8(3/4)=6\,\mathrm{cm/s}$.`, wrongHint: S`Substitute $r/R=1/2$ into $8(1-r^2/R^2)$.` },
          { prompt: S`Enter the average speed $v_{\mathrm{avg}}=v_{\max}/2$ in cm/s.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$v_{\mathrm{avg}}=8/2=4\,\mathrm{cm/s}$.`, wrongHint: S`Divide $v_{\max}=8$ by $2$.` }
        ],
        completionMessage: S`Verified: $v(R/2)=6\,\mathrm{cm/s}$ and $v_{\mathrm{avg}}=4\,\mathrm{cm/s}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive Hagen–Poiseuille flow $Q=\pi\Delta p R^4/(8\eta L)$ from Navier–Stokes.`,
        steps: [
          { content: S`Assume steady, fully developed, axisymmetric laminar flow so inertial terms vanish: $0=\Delta p/L+\eta r^{-1}(r v')'$.` },
          { content: S`Integrate twice in $r$ to get $v(r)=-\Delta p\,r^2/(4\eta L)+C_1\ln r+C_2$.` },
          { content: S`Set $C_1=0$ for finite axis speed and enforce $v(R)=0$ (no slip) to find $v(r)=\Delta p(R^2-r^2)/(4\eta L)$.` },
          { content: S`Integrate $Q=\int_0^R v(r)2\pi r\,dr$ across annular rings to obtain $Q=\pi\Delta p R^4/(8\eta L)$.` }
        ],
        explanation: S`Symmetry kills advection; axis regularity and no-slip walls fix both integration constants.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`Write the Hagen–Poiseuille formula for laminar volume flow in a circular pipe.`, back: S`$Q=\pi\Delta p R^4/(8\eta L)$ in $\mathrm{m^3/s}$.` },
      { type: 'why', front: S`Why does doubling pipe radius boost Poiseuille flow by $16$ instead of $4$?`, back: S`Area scales as $R^2$ and mean viscous velocity also scales as $R^2$, multiplying together as $R^4$.` },
      { type: 'how', front: S`How are the two integration constants fixed in the circular pipe ODE?`, back: S`Finite speed at $r=0$ forces the $\ln r$ coefficient to $0$, and no-slip $v(R)=0$ fixes the additive constant.` }
    ]
  });

  applyEnrichment('landau-continuum-kinetics', 'drude-transport', {
    hook: { html: S`<p>Reverse the sign of charge carriers from $+e$ (holes) to $-e$ (electrons): drift velocity reverses direction immediately, yet electrical conductivity $\sigma=nq^2\tau/m$ stays strictly positive because charge enters squared.</p>` },
    definition: { html: S`<p>In the simple Drude relaxation model with uniform static field $\mathbf E$ and zero magnetic field, carriers of mass $m$, charge $q$, density $n$, and momentum relaxation time $\tau>0$ satisfy $m\,d\mathbf v/dt=q\mathbf E-m\mathbf v/\tau$, giving steady current density $\mathbf j=\sigma\mathbf E$ with $\sigma=nq^2\tau/m$.</p>` },
    formalDefinitions: [
      { term: 'Drude Drift Transient', symbol: S`\mathbf v(t) = \frac{q\tau}{m}\mathbf E\left(1 - e^{-t/\tau}\right)`, definition: S`Exact solution starting from $\mathbf v(0)=\mathbf 0$ under constant uniform $\mathbf E$ and constant $\tau>0$.` },
      { term: 'Drude DC Conductivity', symbol: S`\sigma = \frac{nq^2\tau}{m}`, definition: S`Long-time ($t\gg\tau$) real conductivity linking $\mathbf j=nq\mathbf v$ to $\mathbf E$. Always positive for either sign of $q$; requires nonequilibrium energy dissipation.` }
    ],
    stuckGuide: { html: S`<ol><li>Track carrier sign separately for drift velocity ($\propto q\mathbf E$) vs conductivity ($\propto q^2$).</li><li>Use $1-e^{-t/\tau}$ for approach from rest toward steady state (never $e^{-t/\tau}$ alone).</li><li>Verify scaling: $\sigma\propto n, q^2, \tau, m^{-1}$.</li><li>State regime limits: oscillating fields, quantum degeneracy, or strong interactions require extensions beyond constant DC $\sigma$.</li></ol>` },
    selfStudyGuide: {
      title: 'Drude Transport Study Notes',
      intro: 'Treat steady electrical conduction as a driven nonequilibrium balance.',
      cards: [
        { title: 'Core Task', content: S`Solve the Drude drift ODE from rest, compute transient fractions $1-e^{-t/\tau}$, and evaluate DC conductivity $\sigma=nq^2\tau/m$.` },
        { title: 'Method', content: S`Set $d\mathbf v/dt=0$ for steady drift $\mathbf v_{\infty}=(q\tau/m)\mathbf E$, multiply by $nq$ to get $\mathbf j=\sigma\mathbf E$, and attach $(1-e^{-t/\tau})$ for startup.` },
        { title: 'Contrasting / Limiting Case', content: S`For $t\ll\tau$, $1-e^{-t/\tau}\approx t/\tau$ yields ballistic acceleration $\mathbf v(t)\approx (q/m)\mathbf E t$. For $t\gg\tau$, drag balances electric force at constant $\mathbf v_\infty$.` },
        { title: 'When This Method Fails', content: S`High-frequency AC fields ($\omega\tau\gtrsim 1$) introduce phase lag and complex conductivity $\sigma(\omega)=\sigma_0/(1-i\omega\tau)$. Metals at low $T$ involve Fermi-surface quantum transport rather than classical independent carriers.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why Steady Current Is a Nonequilibrium State',
      intro: 'Separate constant drift from thermal equilibrium, where no entropy is produced.',
      sections: [
        { title: 'Core Argument', content: S`In steady state ($d\mathbf v/dt=0$), the electric force $q\mathbf E$ equals the resistive damping force $m\mathbf v/\tau$ on average.` },
        { title: 'Worked Transfer Chain', content: S`The field continuously supplies Joule power per unit volume $\mathbf j\cdot\mathbf E = \sigma|\mathbf E|^2 > 0$. The relaxation term removes that exact power via microscopic collisions, transferring it into heat rather than accelerating carriers endlessly.` },
        { title: 'Check for Understanding', content: S`If you set $\tau\to\infty$ (zero scattering), DC conductivity diverges and $\mathbf v(t)=(q/m)\mathbf E t$ accelerates without bound, showing resistance is required for finite steady $\mathbf j$.` }
      ]
    },
    cliffhanger: {
      question: 'Stepping inside the collision integral itself, which microscopic invariants force exact macroscopic conservation laws?',
      targetModuleId: 'landau-advanced-kinetics',
      targetTopicId: 'collision-invariants',
      label: 'Open Collision Invariants'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`In the Drude model, if carrier charge $q$ is negated ($q\to -q$) with all other parameters and $\mathbf E$ unchanged, what happens to drift velocity $\mathbf v_\infty$ and conductivity $\sigma$?`,
        options: [
          S`$\mathbf v_\infty$ reverses sign while $\sigma$ stays positive and unchanged`,
          S`Both $\mathbf v_\infty$ and $\sigma$ reverse sign`,
          S`Neither $\mathbf v_\infty$ nor $\sigma$ changes`,
          S`$\sigma$ becomes zero`
        ],
        correctIndex: 0,
        hint: S`<p>Compare the exponent of $q$ in $\mathbf v_\infty=(q\tau/m)\mathbf E$ versus $\sigma=nq^2\tau/m$.</p>`,
        correctExplanation: S`Negative carriers drift opposite $\mathbf E$, while $\mathbf j=nq\mathbf v_\infty$ carries two factors of $q$, keeping $\sigma>0$.`,
        wrongExplanations: {
          1: S`Conductivity contains $q^2$, so it cannot become negative.`,
          2: S`Opposite charges feel opposite electric forces $q\mathbf E$.`,
          3: S`Nonzero charge density and finite $\tau$ give positive conductivity.`
        }
      },
      {
        difficulty: 'hard',
        question: S`Which condition invalidates using the constant real Drude conductivity $\sigma=nq^2\tau/m$ unchanged?`,
        options: [
          S`An oscillating electric field with $\omega\tau\gtrsim 1$, strong correlations, or quantum-degenerate multi-band transport`,
          S`Carriers having negative charge $q=-e$`,
          S`Computing $\mathbf j$ after waiting many relaxation times ($t\gg\tau$)`,
          S`Evaluating $\mathbf v_\infty$ in a uniform static field with $\mathbf B=\mathbf 0$`
        ],
        correctIndex: 0,
        hint: S`<p>Check the static uniform field and simple relaxation assumptions of the DC formula.</p>`,
        correctExplanation: S`High-frequency AC fields introduce inertial phase lag (complex $\sigma(\omega)$), and multi-band or correlated systems require richer transport models.`,
        wrongExplanations: {
          1: S`The formula handles either charge sign directly via $q^2$.`,
          2: S`$t\gg\tau$ is exactly where steady DC conductivity applies.`,
          3: S`Those are the core simplifying assumptions of the stated model.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`In $\sigma=nq^2\tau/m$, if $q$ doubles and $\tau$ halves while $n$ and $m$ remain fixed, by what factor does $\sigma$ change?`,
        accept: [2],
        tolerance: 0,
        placeholder: 'Enter factor',
        hint: S`<p>Track the factor $q^2\tau$ under $q\to 2q$ and $\tau\to \tau/2$.</p>`,
        explanation: S`$(2)^2\times(1/2)=4\times 0.5=2$.`,
        solution: S`$\sigma$ doubles (factor of $2$).`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`An engineer measures a metal's conductivity at $t=0.5\tau$ immediately after switching on a step DC field $\mathbf E$ from zero initial drift.`,
        options: [
          S`Use the transient solution $\mathbf j(t)=\sigma\mathbf E(1-e^{-t/\tau})$ rather than assuming full steady state`,
          S`Apply steady $\mathbf j=\sigma\mathbf E$ immediately at $t=0.5\tau$`,
          S`Use $\mathbf j(t)=\sigma\mathbf E\,e^{-t/\tau}$`,
          S`Ignore the relaxation term because $t<\tau$`
        ],
        correctIndex: 0,
        explanation: S`At $t=0.5\tau$, drift has reached only $1-e^{-0.5}\approx 39.3\%$ of its steady-state value.`,
        wrongExplanations: {
          1: S`Steady state requires $t\gg\tau$.`,
          2: 'That decays toward zero instead of building up from zero.',
          3: S`Even at $0.5\tau$, relaxation appreciably alters the velocity curve relative to pure ballistic growth.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`In consistent units, Drude carriers have $n=2$, $q=-3$, $m=6$, and $\tau=2$. Compute $\sigma=nq^2\tau/m$ and the startup fraction $v(\tau)/v(\infty)=1-e^{-1}$.`,
        steps: [
          { given: S`Note $(-3)^2=9$, ensuring positive conductivity despite negative charge.` },
          { prompt: S`Enter the DC conductivity $\sigma=nq^2\tau/m$.`, accept: [6], tolerance: 0, placeholder: 'Number', explanation: S`$2(9)(2)/6=36/6=6$.`, wrongHint: S`Evaluate $2\times 9\times 2/6$.` },
          { prompt: S`Enter the startup fraction $1-e^{-1}$ (to three decimal places).`, accept: [0.632, 0.6321], tolerance: 0.005, placeholder: 'e.g. 0.632', explanation: S`$1-e^{-1}\approx 1-0.3679=0.6321$.`, wrongHint: S`Compute $1-0.3679$.` }
        ],
        completionMessage: S`Verified: $\sigma=6$ and $v(\tau)/v(\infty)\approx 0.632$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive DC conductivity $\sigma=nq^2\tau/m$ from the Drude equation of motion.`,
        steps: [
          { content: S`Write the average momentum balance $m\,d\mathbf v/dt=q\mathbf E-m\mathbf v/\tau$ for uniform static $\mathbf E$.` },
          { content: S`Set $d\mathbf v/dt=0$ in steady state to obtain $\mathbf v_\infty=(q\tau/m)\mathbf E$.` },
          { content: S`Multiply by carrier number density and charge to form $\mathbf j=nq\mathbf v_\infty=(nq^2\tau/m)\mathbf E$.` },
          { content: S`Read off $\sigma=nq^2\tau/m$ and check positivity and units.` }
        ],
        explanation: S`Balancing electric force against relaxation yields linear response directly.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the Drude DC electrical conductivity formula?`, back: S`$\sigma=nq^2\tau/m$ for carrier density $n$, charge $q$, mass $m$, and relaxation time $\tau>0$.` },
      { type: 'why', front: S`Why is $\sigma$ positive even for negatively charged electrons?`, back: S`Current density $\mathbf j=nq\mathbf v$ multiplies charge $q$ by drift velocity $\mathbf v\propto q\mathbf E$, giving $q^2>0$.` },
      { type: 'how', front: S`How fast does Drude drift approach steady state from rest?`, back: S`As $1-e^{-t/\tau}$, reaching $1-e^{-1}\approx 63.2\%$ after one relaxation time $\tau$.` }
    ]
  });

  /* ============================================================
     MODULE 5: landau-advanced-kinetics (5 topics: 1 -> 2 MCQs each)
     ============================================================ */

  applyEnrichment('landau-advanced-kinetics', 'collision-invariants', {
    hook: { html: S`<p>Binary collisions scramble individual particle speeds at every velocity $\mathbf v$, so $C[f](\mathbf v)$ is rarely zero pointwise. Yet integrating $C[f]$ against $1$, $m\mathbf v$, or $\frac12 m|\mathbf v|^2$ always collapses identically to zero.</p>` },
    definition: { html: S`<p>For a dilute single-species classical gas obeying molecular chaos, the elastic Boltzmann collision operator $C[f]$ satisfies $\int \psi(\mathbf v)C[f](\mathbf v)\,d^3v=0$ for every collision invariant obeying $\psi+\psi_1=\psi'+\psi_1'$: specifically $\psi\in\{1,\,m\mathbf v,\,\frac12 m|\mathbf v|^2\}$.</p>` },
    formalDefinitions: [
      { term: 'Collision Invariant Identity', symbol: S`\psi(\mathbf v)+\psi(\mathbf v_1)=\psi(\mathbf v')+\psi(\mathbf v_1') \implies \int\psi C[f]\,d^3v=0`, definition: S`Uses nonnegative forward/reverse-symmetric collision kernel $B$ and exchange symmetry between collision partners.` },
      { term: 'Boltzmann Streaming Balance', symbol: S`\partial_t f + \mathbf v\cdot\nabla_x f + \frac{\mathbf F}{m}\cdot\nabla_v f = C[f]`, definition: S`Relates phase-space drift to net binary gain/loss. External force $\mathbf F$ assumed velocity-independent in standard moment derivations.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify molecular chaos and elastic same-species collisions before claiming all five invariants vanish.</li><li>Distinguish pointwise vanishing ($C[f](\mathbf v)=0$, equilibrium) from integrated moment vanishing ($\int\psi C[f]\,d^3v=0$, always).</li><li>Remember that zero collision moment does NOT mean local density is constant if spatial flux or external force acts.</li><li>Check both total momentum and total kinetic energy before classifying a pair event as elastic.</li></ol>` },
    selfStudyGuide: {
      title: 'Boltzmann Collision Invariants Study Notes',
      intro: 'Turn microscopic pairwise conservation rules into macroscopic moment equations.',
      cards: [
        { title: 'Core Task', content: S`Test candidate collision invariants, distinguish local equilibrium from conservation, and compute macroscopic force densities alongside vanishing collision moments.` },
        { title: 'Method', content: S`Compare $\psi(\mathbf v)+\psi(\mathbf v_1)$ with $\psi(\mathbf v')+\psi(\mathbf v_1')$ in a binary elastic encounter. Integrate the Boltzmann equation against $\psi$ to isolate flux divergence and external force terms.` },
        { title: 'Contrasting / Limiting Case', content: S`At local Maxwell equilibrium $f'f_1'=ff_1$, $C[f](\mathbf v)=0$ pointwise. Away from equilibrium, $C[f](\mathbf v)\ne 0$, yet $\int(1,m\mathbf v,mv^2/2)C[f]\,d^3v=0$ still holds.` },
        { title: 'When This Method Fails', content: S`Inelastic collisions destroy kinetic-energy invariance ($\int mv^2 C[f]\,d^3v\ne 0$). Dense gases violate molecular chaos (incoming pair factorization). External forces change total momentum even when $\int m\mathbf v C[f]\,d^3v=0$.` }
      ]
    },
    universityWalkthrough: {
      title: 'Symmetrizing the Collision Moment Integral',
      intro: S`Show why $\int\psi C[f]\,d^3v=0$ follows from swapping partners and reversing time.`,
      sections: [
        { title: 'Core Argument', content: S`Write $I=\int\psi(\mathbf v)B(f'f_1'-ff_1)\,d\Omega\,d^3v_1\,d^3v$. Relabeling $\mathbf v\leftrightarrow\mathbf v_1$ leaves $B$ and $f'f_1'-ff_1$ unchanged while changing $\psi$ to $\psi_1$.` },
        { title: 'Worked Transfer Chain', content: S`Swapping pre- and post-collision pairs $(\mathbf v,\mathbf v_1)\leftrightarrow(\mathbf v',\mathbf v_1')$ reverses the sign of $(f'f_1'-ff_1)$ while preserving the symmetric measure. Averaging all four equivalent forms yields $I=\frac14\int(\psi+\psi_1-\psi'-\psi_1')B(f'f_1'-ff_1)\,d\Omega\,d^3v_1\,d^3v$, vanishing identically when $\psi$ is conserved in each encounter.` },
        { title: 'Check for Understanding', content: S`Test $\psi=v_x^4$: in $(2,0,0)+(-2,0,0)\to(0,2,0)+(0,-2,0)$, $\psi+\psi_1=32$ while $\psi'+\psi_1'=0$, so fourth moments are not collision invariants.` }
      ]
    },
    cliffhanger: {
      question: S`Setting $\psi=\ln(f/f_*)$ inside that exact symmetrized integral delivers Boltzmann’s H theorem: why must its sign always be nonpositive?`,
      targetModuleId: 'landau-advanced-kinetics',
      targetTopicId: 'h-theorem-equilibrium',
      label: 'Open H Theorem and Equilibrium'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`Suppose a gas obeys the standard elastic Boltzmann equation while experiencing a uniform external electric field $\mathbf E\ne\mathbf 0$. Which statement is valid?`,
        options: [
          S`$\int m\mathbf v\,C[f]\,d^3v=0$ still holds, while total momentum density can change due to the field force density $nq\mathbf E$`,
          S`Total momentum density must stay strictly constant in time`,
          S`$C[f](\mathbf v)$ must equal zero at every velocity`,
          S`Kinetic energy conservation fails inside binary collisions`
        ],
        correctIndex: 0,
        hint: S`<p>Separate the collision operator integral on the right side from the streaming force term on the left side.</p>`,
        correctExplanation: S`Collisions redistribute momentum among particles with zero net loss, while the external field supplies net force per unit volume $nq\mathbf E$.`,
        wrongExplanations: {
          1: S`An external force directly accelerates total momentum density.`,
          2: S`A driven gas is generally out of equilibrium with nonzero pointwise $C[f]$.`,
          3: S`Elastic binary collisions still conserve pairwise kinetic energy.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`Two identical particles each of mass $2\,\mathrm{kg}$ have velocities $(3,0,0)$ and $(-1,0,0)\,\mathrm{m/s}$ before an elastic collision. Enter their conserved total $x$-momentum in $\mathrm{kg\,m/s}$.`,
        accept: [4],
        tolerance: 0,
        placeholder: 'Enter kg m/s',
        hint: S`<p>Add $mv_{1x}+mv_{2x}$.</p>`,
        explanation: S`$2(3)+2(-1)=6-2=4\,\mathrm{kg\,m/s}$.`,
        solution: S`$p_x=4\,\mathrm{kg\,m/s}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You are testing whether a proposed binary collision $(2,0,0)+(-2,0,0)\to(1,1,0)+(-1,-1,0)\,\mathrm{m/s}$ for equal-mass particles is elastic.`,
        options: [
          'Check both total momentum sum AND total squared speed sum before and after',
          'Check total momentum alone because momentum conservation guarantees elasticity',
          'Check only the direction change of the first particle',
          S`Check whether $v_x^4$ is unchanged`
        ],
        correctIndex: 0,
        explanation: S`Total momentum stays $(0,0,0)$, yet squared speed drops from $4+4=8$ to $2+2=4$, proving the event is inelastic.`,
        wrongExplanations: {
          1: 'Inelastic collisions also conserve momentum while dissipating kinetic energy.',
          2: 'Deflection angle alone does not test energy conservation.',
          3: 'Fourth velocity moments are not conserved even in elastic collisions.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Two identical $1\,\mathrm{kg}$ particles enter an elastic collision with velocities $(4,0,0)$ and $(0,0,0)\,\mathrm{m/s}$. Find their conserved total $x$-momentum and total kinetic energy.`,
        steps: [
          { given: S`Sum both collision invariants before the encounter.` },
          { prompt: S`Enter total $x$-momentum $p_x$ in $\mathrm{kg\,m/s}$.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$1(4)+1(0)=4\,\mathrm{kg\,m/s}$.`, wrongHint: S`Add $mv_x$ for both particles.` },
          { prompt: S`Enter total kinetic energy $K$ in joules.`, accept: [8], tolerance: 0, placeholder: 'Number', explanation: S`$\frac12(1)(4^2)+0=8\,\mathrm{J}$.`, wrongHint: S`Compute $\frac12 m v^2$ for the moving particle.` }
        ],
        completionMessage: S`Verified: $p_x=4\,\mathrm{kg\,m/s}$ and $K=8\,\mathrm{J}$ remain fixed after any elastic encounter.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive a local conservation law from the Boltzmann equation using a collision invariant $\psi(\mathbf v)$.`,
        steps: [
          { content: S`Verify $\psi+\psi_1=\psi'+\psi_1'$ for every allowed binary collision.` },
          { content: S`Multiply $\partial_t f+\mathbf v\cdot\nabla_x f+(\mathbf F/m)\cdot\nabla_v f=C[f]$ by $\psi(\mathbf v)$ and integrate over $d^3v$.` },
          { content: S`Use the symmetrized collision integral to set $\int\psi C[f]\,d^3v=0$.` },
          { content: S`Integrate the force term by parts (checking large-$v$ decay) to obtain the macroscopic balance law.` }
        ],
        explanation: S`Microscopic invariance zeroes the right-hand side while streaming and force supply flux and source terms.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What are the five scalar collision invariants of a single-species elastic Boltzmann gas?`, back: S`$1$ (particle number), $mv_x,mv_y,mv_z$ (momentum), and $\frac12 m|\mathbf v|^2$ (kinetic energy).` },
      { type: 'why', front: S`Why does $\int m\mathbf v\,C[f]\,d^3v=0$ hold even far from equilibrium?`, back: S`Every individual elastic collision conserves pairwise momentum; integrating over all collisions cancels every gain and loss.` },
      { type: 'how', front: S`How do you handle a term like $\nabla_v\cdot(\mathbf F f)$ when taking velocity moments?`, back: S`Check $\mathbf F$ is velocity-independent and $f$ decays fast enough at $|\mathbf v|\to\infty$ to drop boundary terms via integration by parts.` }
    ]
  });

  applyEnrichment('landau-advanced-kinetics', 'h-theorem-equilibrium', {
    hook: { html: S`<p>Individual Newtonian collisions are completely time-reversible: swap velocities back and the pair retraces its trajectory. Yet Boltzmann’s kinetic functional $H=\int f\ln(f/f_*)\,d^3v$ decreases monotonically toward equilibrium because molecular chaos drops pre-collision correlations.</p>` },
    definition: { html: S`<p>For a spatially uniform, closed classical gas evolving strictly under elastic Boltzmann collisions, $H(t)=\int f\ln(f/f_*)\,d^3v$ (with positive reference $f_*$) satisfies $dH/dt=-\frac14\int B(X-Y)\ln(X/Y)\,d\Omega\,d^3v_1\,d^3v\le 0$, where $X=f'f_1'$ and $Y=ff_1$. Kinetic entropy is $S=-k_B H$ up to a constant.</p>` },
    formalDefinitions: [
      { term: 'Monotonicity Inequality', symbol: S`(X-Y)\ln(X/Y) \ge 0 \quad (X,Y>0)`, definition: S`Holds because $\ln$ is strictly increasing: $X-Y$ and $\ln(X/Y)$ always share the same sign, vanishing strictly at detailed balance $X=Y$.` },
      { term: 'Drifting Maxwellian Equilibrium', symbol: S`f_M = n\left(\frac{m}{2\pi k_BT}\right)^{3/2}\exp\!\left[-\frac{m|\mathbf v-\mathbf u|^2}{2k_BT}\right]`, definition: S`Unique ergodic equilibrium at $T>0$. Parameters $(n,\mathbf u,T)$ are fixed by the five conserved moments.` }
    ],
    stuckGuide: { html: S`<ol><li>Include a positive reference constant $f_*$ inside $\ln(f/f_*)$ so the logarithm argument stays dimensionless.</li><li>Recall the sign flip between $H$ ($dH/dt\le 0$) and entropy $S=-k_BH$ ($dS/dt\ge 0$).</li><li>Identify all assumptions required: spatially uniform, closed, dilute molecular chaos, classical elastic collisions.</li><li>Separate bulk kinetic energy $\frac12 m|\mathbf u|^2$ from thermal random kinetic energy $\frac32 k_BT$.</li></ol>` },
    selfStudyGuide: {
      title: 'H Theorem and Maxwell Equilibrium Study Notes',
      intro: 'Connect detailed balance to the unique quadratic-exponent Gaussian distribution.',
      cards: [
        { title: 'Core Task', content: S`Verify the sign of $dH/dt$, derive why $\ln f_M$ is linear in collision invariants, and compute Maxwellian velocity moments.` },
        { title: 'Method', content: S`Write $dH/dt=\int C[f]\ln(f/f_*)\,d^3v$, symmetrize into $-\frac14\int B(X-Y)\ln(X/Y)$, and match $\operatorname{Var}(v_x)=k_BT/m$ and $\langle K_{\mathrm{rand}}\rangle=\frac32 k_BT$.` },
        { title: 'Contrasting / Limiting Case', content: S`When $X=Y$ for every collision (detailed balance), $dH/dt=0$ and $\ln f$ becomes $a+\mathbf b\cdot\mathbf v+c|\mathbf v|^2$, yielding $f_M$ with $c<0$ for normalizability.` },
        { title: 'When This Method Fails', content: S`In quantum gases, blocking/enhancement factors $(1\mp f)$ modify the logarithm. Open forced systems, external heat baths, spatial gradients, or correlated dense fluids break the closed $dH/dt\le 0$ conclusion.` }
      ]
    },
    universityWalkthrough: {
      title: 'Detailed Balance Forces the Maxwellian Form',
      intro: S`Trace the exact bridge from $(X-Y)\ln(X/Y)=0$ to $f_M(\mathbf v)$.`,
      sections: [
        { title: 'Core Argument', content: S`With nonnegative $B>0$ on active encounters, $dH/dt=0$ forces $f'f_1'=ff_1$ everywhere, equivalently $\ln f'+\ln f_1'=\ln f+\ln f_1$.` },
        { title: 'Worked Transfer Chain', content: S`Thus $\ln f(\mathbf v)$ must itself be a collision invariant: $\ln f(\mathbf v)=a+\mathbf b\cdot\mathbf v+c|\mathbf v|^2$. Completing the square gives $f_M(\mathbf v)=C\exp[-\alpha|\mathbf v-\mathbf u|^2]$ with $\alpha>0$ required for finite density. Matching $\int f_M\,d^3v=n$ and $\operatorname{Var}(v_i)=k_BT/m$ fixes $\alpha=m/(2k_BT)$.` },
        { title: 'Check for Understanding', content: S`For $X=e^2$ and $Y=1$, $(X-Y)\ln(X/Y)=(e^2-1)(2)>0$; swapping to $X=1, Y=e^2$ gives $(1-e^2)(-2)>0$, still strictly positive.` }
      ]
    },
    cliffhanger: {
      question: S`When a gas is slightly perturbed away from $f_M$, how do collision times and mean free paths yield the diffusion coefficient $D$?`,
      targetModuleId: 'landau-advanced-kinetics',
      targetTopicId: 'relaxation-and-transport',
      label: 'Open Relaxation and Transport'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`Why does the classical H theorem ($dH/dt\le 0$) NOT prove that every individual microscopic mechanical trajectory is irreversible?`,
        options: [
          S`The theorem relies on statistical kinetic assumptions (such as molecular chaos) rather than breaking time-reversal symmetry of individual elastic collisions`,
          S`Individual binary elastic collisions have no reverse partners`,
          S`$(X-Y)\ln(X/Y)$ changes sign randomly in time`,
          S`The Maxwellian distribution has negative density`
        ],
        correctIndex: 0,
        hint: S`<p>Examine where the arrow of time enters the Boltzmann equation derivation.</p>`,
        correctExplanation: S`Molecular chaos factorizes incoming pairs before collision while allowing post-collision correlations to develop, introducing kinetic irreversibility.`,
        wrongExplanations: {
          1: S`Elastic binary encounters are time-reversible with valid inverse partners.`,
          2: S`Monotonicity of $\ln$ guarantees $(X-Y)\ln(X/Y)\ge 0$ unconditionally for $X,Y>0$.`,
          3: S`The Maxwellian is strictly positive everywhere.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`In a dilute classical Maxwellian gas, $m=4\,\mathrm{kg}$ and $k_BT=12\,\mathrm{J}$. Enter the variance $\operatorname{Var}(v_x)$ of one velocity component in $\mathrm{m^2/s^2}$.`,
        accept: [3],
        tolerance: 0,
        placeholder: 'Enter m^2/s^2',
        hint: S`<p>Use $\operatorname{Var}(v_x)=k_BT/m$.</p>`,
        explanation: S`$\operatorname{Var}(v_x)=12/4=3\,\mathrm{m^2/s^2}$.`,
        solution: S`$\operatorname{Var}(v_x)=3\,\mathrm{m^2/s^2}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A gas flows steadily down a pipe at bulk speed $u=10\,\mathrm{m/s}$ while staying in local Maxwellian equilibrium at temperature $T$. You need the thermal random kinetic energy per particle.`,
        options: [
          S`Compute $\frac32 k_BT$ relative to the mean flow velocity $\mathbf u$, excluding $\frac12 mu^2$`,
          S`Add $\frac12 mu^2$ into the temperature definition`,
          S`Set $T=0$ because the flow is steady`,
          S`Use $\frac12 k_BT$ because flow moves in one direction`
        ],
        correctIndex: 0,
        explanation: S`Temperature measures the variance of random velocities $|\mathbf v-\mathbf u|^2$ in the fluid rest frame; bulk kinetic energy sits separately.`,
        wrongExplanations: {
          1: 'A cold jet moving rapidly has large bulk KE and low temperature.',
          2: 'Steady flow still carries nonzero thermal velocity spread.',
          3: S`Random thermal motion spans all three velocity components ($\frac32 k_BT$).`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Evaluate $\ln(X/Y)$ in $(X-Y)\ln(X/Y)$ for $X=e^2, Y=1$, and find the mean random kinetic energy per particle of a 3D Maxwellian gas with $k_BT=10\,\mathrm{J}$.`,
        steps: [
          { given: S`Check sign: $X>Y>0$, so both $(X-Y)$ and $\ln(X/Y)$ are positive.` },
          { prompt: S`Enter the exact value of $\ln(e^2/1)$.`, accept: [2], tolerance: 0, placeholder: 'Number', explanation: S`$\ln(e^2)=2$.`, wrongHint: S`Simplify $\ln(e^2)$.` },
          { prompt: S`Enter the mean random kinetic energy $\frac32 k_BT$ in joules.`, accept: [15], tolerance: 0, placeholder: 'Number', explanation: S`$\frac32(10)=15\,\mathrm{J}$.`, wrongHint: S`Multiply $1.5$ by $10$.` }
        ],
        completionMessage: S`Verified: $\ln(X/Y)=2$ and mean random kinetic energy is $15\,\mathrm{J}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to prove $dH/dt\le 0$ for a closed uniform elastic Boltzmann gas.`,
        steps: [
          { content: S`Differentiate $H=\int f\ln(f/f_*)\,d^3v$ and use $\int C[f]\,d^3v=0$ to write $dH/dt=\int C[f]\ln(f/f_*)\,d^3v$.` },
          { content: S`Symmetrize over partner exchange and forward/reverse collisions to get $-\frac14\int B(X-Y)\ln(X/Y)\,d\Omega\,d^3v_1\,d^3v$.` },
          { content: S`Invoke monotonicity of $\ln$ so $(X-Y)\ln(X/Y)\ge 0$ everywhere alongside $B\ge 0$.` },
          { content: S`Conclude $dH/dt\le 0$, with equality forcing $\ln f$ to be a linear combination of collision invariants ($f=f_M$).` }
        ],
        explanation: S`Symmetrization plus monotonicity of $\ln$ drives the entropy inequality and equilibrium shape.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the classical Boltzmann H functional (with positive constant $f_*$)?`, back: S`$H=\int f\ln(f/f_*)\,d^3v$, linked to kinetic entropy per volume by $S=-k_BH$ up to a constant.` },
      { type: 'why', front: S`Why is the constant $f_*$ placed inside $\ln(f/f_*)$?`, back: S`To make the logarithm argument dimensionless without changing $dH/dt$ (since $\int C[f]\,d^3v=0$).` },
      { type: 'how', front: S`How is the variance of a single velocity component related to $T$ in a Maxwellian gas?`, back: S`$\operatorname{Var}(v_x)=\operatorname{Var}(v_y)=\operatorname{Var}(v_z)=k_BT/m$.` }
    ]
  });

  applyEnrichment('landau-advanced-kinetics', 'relaxation-and-transport', {
    hook: { html: S`<p>Track one particle whose velocity autocorrelation decays as $\sigma_v^2 e^{-|t|/\tau}$. For $t\ll\tau$, mean-squared displacement grows ballistically as $t^2$; only for $t\gg\tau$ does random scattering bend the curve into diffusive $2Dt$ scaling.</p>` },
    definition: { html: S`<p>The BGK relaxation model $C_{\mathrm{BGK}}=-(f-f_M)/\tau$ ($\tau>0$) conserves number, momentum, and energy strictly when $f_M$ shares those exact local moments with $f$. The Knudsen number $\mathrm{Kn}=\ell/L$ compares mean free path $\ell$ with actual gradient length $L$.</p>` },
    formalDefinitions: [
      { term: 'Knudsen Number', symbol: S`\mathrm{Kn} = \frac{\ell}{L}`, definition: S`Dimensionless ratio governing continuum validity: $\mathrm{Kn}\ll 1$ supports local hydrodynamic equations; $\mathrm{Kn}\gtrsim 1$ demands kinetic treatment.` },
      { term: 'Exponential-Correlation Diffusion', symbol: S`\langle[\Delta x(t)]^2\rangle = 2\sigma_v^2\tau\left[t-\tau(1-e^{-t/\tau})\right]`, definition: S`Gives ballistic $\sigma_v^2 t^2$ for $t\ll\tau$ and diffusive $2Dt$ with $D=\sigma_v^2\tau$ ($\mathrm{m^2/s}$) for $t\gg\tau$.` }
    ],
    stuckGuide: { html: S`<ol><li>Choose $L$ in $\mathrm{Kn}=\ell/L$ as the scale of actual macroscopic gradients (not just total vessel size).</li><li>Verify $f_M$ matches density, mean velocity, and energy of $f$ before claiming BGK conservation.</li><li>Compare observation time $t$ with correlation time $\tau$ before replacing ballistic $t^2$ by diffusive $2Dt$.</li><li>Keep half-time ($\tau\ln 2$) distinct from relaxation time ($\tau$).</li></ol>` },
    selfStudyGuide: {
      title: 'Relaxation, Mean Free Paths, and Transport Study Notes',
      intro: S`Compare microscopic scales ($\ell,\tau$) directly against observation scales ($L,t$).`,
      cards: [
        { title: 'Core Task', content: S`Compute $\mathrm{Kn}=\ell/L$, evaluate $D=\sigma_v^2\tau$ in exponential velocity-correlation models, and verify BGK moment matching.` },
        { title: 'Method', content: S`Test $\mathrm{Kn}\ll 1$ for continuum validity. Integrate $C_v(t)=\sigma_v^2 e^{-|t|/\tau}$ twice: $D=\int_0^\infty C_v(t)\,dt=\sigma_v^2\tau$.` },
        { title: 'Contrasting / Limiting Case', content: S`At $t\ll\tau$, $1-e^{-t/\tau}\approx t/\tau - t^2/(2\tau^2)$, leaving $\langle(\Delta x)^2\rangle\approx\sigma_v^2 t^2$. At $t\gg\tau$, the linear term $2\sigma_v^2\tau t=2Dt$ dominates.` },
        { title: 'When This Method Fails', content: S`Using $\langle(\Delta x)^2\rangle\approx 2Dt$ at times shorter than $\tau$ grossly overestimates displacement. Non-exponential velocity tails or boundary reflections at $\mathrm{Kn}\sim 1$ break the simple $D=\sigma_v^2\tau$ relation.` }
      ]
    },
    universityWalkthrough: {
      title: 'Bridging Ballistic Flight to Diffusion',
      intro: 'Check both asymptotics of the exact Green–Kubo integral.',
      sections: [
        { title: 'Core Argument', content: S`With stationary autocorrelation $C_v(s)=\sigma_v^2 e^{-|s|/\tau}$, mean-squared displacement equals $\langle[\Delta x(t)]^2\rangle = 2\int_0^t (t-s)C_v(s)\,ds$.` },
        { title: 'Worked Transfer Chain', content: S`Evaluate the integral directly: $2\sigma_v^2\tau[t-\tau(1-e^{-t/\tau})]$. Check $t\to 0^+$: expanding $e^{-t/\tau}=1-t/\tau+t^2/(2\tau^2)+\cdots$ cancels the $t$ term and leaves $\sigma_v^2 t^2$. Check $t\to\infty$: dropping $\tau$ next to $t$ leaves $2(\sigma_v^2\tau)t=2Dt$.` },
        { title: 'Check for Understanding', content: S`For $\sigma_v^2=6\,\mathrm{m^2/s^2}$ and $\tau=2\,\mathrm{s}$, $D=12\,\mathrm{m^2/s}$, giving $2Dt=240\,\mathrm{m^2}$ at $t=10\,\mathrm{s}$ (where $e^{-5}<0.01$ is small, though the $-\tau=-2\,\mathrm{s}$ offset still trims the exact value slightly).` }
      ]
    },
    cliffhanger: {
      question: S`In canonical equilibrium, how does differentiating the partition function turn spontaneous fluctuations directly into linear response $\chi$?`,
      targetModuleId: 'landau-advanced-kinetics',
      targetTopicId: 'fluctuation-response',
      label: 'Open Fluctuation-Response'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`In the exponential velocity-correlation model $\langle[\Delta x(t)]^2\rangle=2\sigma_v^2\tau[t-\tau(1-e^{-t/\tau})]$, when does approximating $\langle[\Delta x(t)]^2\rangle\approx 2Dt$ fail?`,
        options: [
          S`When observation time $t$ is comparable to or much smaller than the correlation time $\tau$`,
          S`When $t\gg\tau$`,
          S`Whenever $\sigma_v^2$ is expressed in $\mathrm{m^2/s^2}$`,
          S`Whenever $D$ equals $\sigma_v^2\tau$`
        ],
        correctIndex: 0,
        hint: S`<p>Compare $t$ with the subtracted term $\tau(1-e^{-t/\tau})$.</p>`,
        correctExplanation: S`For $t\ll\tau$, motion is ballistic ($\sigma_v^2 t^2$), making the diffusive linear formula $2Dt$ invalid.`,
        wrongExplanations: {
          1: S`$t\gg\tau$ is precisely the regime where $2Dt$ becomes accurate.`,
          2: S`Standard SI units match $D=\sigma_v^2\tau$ in $\mathrm{m^2/s}$.`,
          3: S`That equality defines $D$ for the exponential correlation model.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`A gas has mean free path $\ell=0.05\,\mathrm{mm}$ and macroscopic gradient length $L=2\,\mathrm{mm}$. Enter the dimensionless Knudsen number $\mathrm{Kn}=\ell/L$.`,
        accept: [0.025, '1/40'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.025',
        hint: S`<p>Divide $\ell$ by $L$ in matching length units.</p>`,
        explanation: S`$\mathrm{Kn}=0.05/2=0.025\ll 1$, supporting a local continuum model.`,
        solution: S`$\mathrm{Kn}=0.025$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A shock wave thickness spans $L=0.2\,\mu\mathrm{m}$ inside a chamber of width $10\,\mathrm{cm}$, while the gas mean free path is $\ell=0.1\,\mu\mathrm{m}$.`,
        options: [
          S`Evaluate $\mathrm{Kn}=\ell/L=0.5$ using the gradient length $0.2\,\mu\mathrm{m}$ and choose a kinetic description inside the shock`,
          S`Compute $\mathrm{Kn}=10^{-7}/0.1=10^{-6}$ from the chamber width and assume Navier–Stokes is exact inside the shock`,
          S`Set $\mathrm{Kn}=0$ because the chamber is macroscopic`,
          'Assume the BGK target is zero inside the shock'
        ],
        correctIndex: 0,
        explanation: S`The relevant scale $L$ is where fields actually vary sharply; $\mathrm{Kn}=0.5$ signals breakdown of local hydrodynamics inside the shock layer.`,
        wrongExplanations: {
          1: 'Chamber width misses the steep local density gradient across the thin shock.',
          2: 'Global size never guarantees small local Knudsen number.',
          3: 'A zero target destroys particle conservation.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`In the exponential velocity-correlation model, $\sigma_v^2=6\,\mathrm{m^2/s^2}$ and $\tau=2\,\mathrm{s}$. Find $D$ and the asymptotic approximation $2Dt$ at $t=10\,\mathrm{s}$.`,
        steps: [
          { given: S`Check regime: $t=10\,\mathrm{s}=5\tau\gg\tau$, approaching the diffusive regime.` },
          { prompt: S`Enter the diffusion coefficient $D=\sigma_v^2\tau$ in $\mathrm{m^2/s}$.`, accept: [12], tolerance: 0, placeholder: 'Number', explanation: S`$D=6(2)=12\,\mathrm{m^2/s}$.`, wrongHint: S`Multiply $6$ by $2$.` },
          { prompt: S`Enter the asymptotic value $2Dt$ at $t=10\,\mathrm{s}$ in $\mathrm{m^2}$.`, accept: [240], tolerance: 0, placeholder: 'Number', explanation: S`$2(12)(10)=240\,\mathrm{m^2}$.`, wrongHint: S`Compute $2\cdot D\cdot 10$.` }
        ],
        completionMessage: S`Verified: $D=12\,\mathrm{m^2/s}$ and $2Dt=240\,\mathrm{m^2}$ (exact value is $24(10-2(1-e^{-5}))\approx 192.3\,\mathrm{m^2}$).`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to decide whether a continuum diffusion model applies to a gas experiment.`,
        steps: [
          { content: S`Measure the microscopic mean free path $\ell$ and correlation/collision time $\tau$.` },
          { content: S`Identify the shortest macroscopic gradient length $L$ and observation time $t$.` },
          { content: S`Check both $\mathrm{Kn}=\ell/L\ll 1$ and $t\gg\tau$.` },
          { content: S`If both hold, apply the diffusion limit ($D=\sigma_v^2\tau$ in the exponential model); otherwise keep a kinetic description.` }
        ],
        explanation: S`Both spatial and temporal scale separations must hold to pass from kinetics to diffusion.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the Knudsen number $\mathrm{Kn}$?`, back: S`$\mathrm{Kn}=\ell/L$, the ratio of mean free path $\ell$ to macroscopic gradient length $L$.` },
      { type: 'why', front: S`Why must $f_M$ in $C_{\mathrm{BGK}}=-(f-f_M)/\tau$ match the local moments of $f$?`, back: S`Otherwise the model collision term artificially creates or destroys particle number, momentum, or energy.` },
      { type: 'how', front: S`How does mean-squared displacement scale at $t\ll\tau$ vs $t\gg\tau$?`, back: S`Ballistically as $\sigma_v^2 t^2$ for $t\ll\tau$, and diffusively as $2Dt$ for $t\gg\tau$.` }
    ]
  });

  applyEnrichment('landau-advanced-kinetics', 'fluctuation-response', {
    hook: { html: S`<p>Positive correlations between two spins double their cooperative susceptibility; negative (antiferromagnetic) correlations cancel fluctuations and suppress the exact same response to a fraction of the independent value.</p>` },
    definition: { html: S`<p>In classical canonical equilibrium at $\beta=1/(k_BT)>0$ with $H=H_0-hA$ (differentiable finite-system $Z(h)$), the static equilibrium response satisfies $\chi=(\partial\langle A\rangle/\partial h)_T=\beta\operatorname{Var}(A)=\beta[\langle A^2\rangle-\langle A\rangle^2]\ge 0$.</p>` },
    formalDefinitions: [
      { term: 'Static Fluctuation-Response Identity', symbol: S`\chi = \frac{\partial\langle A\rangle}{\partial h} = \beta\operatorname{Var}(A)`, definition: S`Exact for classical commuting coupling $H=H_0-hA$ at fixed $T>0$. Noncommuting quantum observables require Kubo response formulas.` },
      { term: 'Sum-of-Parts Variance Expansion', symbol: S`\operatorname{Var}\!\left(\sum_i A_i\right) = \sum_i \operatorname{Var}(A_i) + 2\sum_{i<j}\operatorname{Cov}(A_i,A_j)`, definition: S`Shows how inter-site correlations amplify (positive covariance) or suppress (negative covariance) collective susceptibility.` }
    ],
    stuckGuide: { html: S`<ol><li>Confirm the sign in the coupling Hamiltonian: $H=H_0-hA$ gives $+\beta\operatorname{Var}(A)$.</li><li>Verify classical commutativity before applying simple variance rather than quantum Kubo response.</li><li>Include all pairwise covariance terms $2\sum_{i< j}\operatorname{Cov}(A_i,A_j)$ whenever components interact.</li><li>Check units: if $A$ is dimensionless and $h$ is energy, $\chi$ has units of inverse energy ($\mathrm{J}^{-1}$).</li></ol>` },
    selfStudyGuide: {
      title: 'Fluctuation-Response Study Notes',
      intro: 'Read macroscopic sensitivity straight from equilibrium covariance.',
      cards: [
        { title: 'Core Task', content: S`Derive $\chi=\beta\operatorname{Var}(A)$ from $\ln Z(h)$ and compute collective responses including positive or negative covariances.` },
        { title: 'Method', content: S`Compute $\langle A\rangle=\beta^{-1}\partial_h\ln Z$, differentiate once more for $\beta\operatorname{Var}(A)$, and expand $\operatorname{Var}(\sum A_i)$ explicitly.` },
        { title: 'Contrasting / Limiting Case', content: S`Independent identical spins have $\operatorname{Cov}=0$, so $\chi_N=N\chi_1$. Positively correlated spins yield $\chi_N>N\chi_1$ (diverging near critical points); anticorrelated spins yield $\chi_N< N\chi_1$.` },
        { title: 'When This Method Fails', content: S`Applying $\chi=\beta\operatorname{Var}(A)$ to a frequency-dependent AC drive misses dissipation/retardation. Applying it blindly to a quantum operator $[A,H_0]\ne 0$ (like transverse spin $\sigma_x$ in a $z$-field) gives incorrect results.` }
      ]
    },
    universityWalkthrough: {
      title: 'How Pairwise Covariance Controls Collective Susceptibility',
      intro: S`Compare independent, aligned, and anti-aligned spin pairs at identical $\beta$.`,
      sections: [
        { title: 'Core Argument', content: S`Let $A=s_1+s_2$ with $\operatorname{Var}(s_1)=\operatorname{Var}(s_2)=1$. Then $\operatorname{Var}(A)=2+2\operatorname{Cov}(s_1,s_2)$.` },
        { title: 'Worked Transfer Chain', content: S`For independent spins ($\operatorname{Cov}=0$), $\chi=2\beta$. With positive correlation $\operatorname{Cov}=+0.5$, $\operatorname{Var}(A)=3$ and $\chi=3\beta$. With negative correlation $\operatorname{Cov}=-0.5$, $\operatorname{Var}(A)=1$ and $\chi=\beta$, half the independent response.` },
        { title: 'Check for Understanding', content: S`Notice $\operatorname{Var}(A)\ge 0$ restricts $\operatorname{Cov}(s_1,s_2)\ge -1$; perfect anti-alignment ($\operatorname{Cov}=-1$) locks $s_1+s_2=0$ identically, giving $\chi=0$.` }
      ]
    },
    cliffhanger: {
      question: 'When single-particle modes obey Fermi or Bose statistics in grand-canonical equilibrium, how do their exact occupations differ from classical Boltzmann weights?',
      targetModuleId: 'landau-advanced-kinetics',
      targetTopicId: 'quantum-occupations',
      label: 'Open Quantum Occupations'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`When does substituting $\chi=\beta\operatorname{Var}(A)$ directly for $\partial_h\langle A\rangle$ fail?`,
        options: [
          S`When $A$ is a quantum operator that does not commute with $H_0$ or when evaluating a finite-frequency dynamic response`,
          S`When $A$ is a sum of independent classical spins`,
          S`When temperature $T$ is strictly positive and finite`,
          S`When the partition function is differentiable in $h$`
        ],
        correctIndex: 0,
        hint: S`<p>Check the commutativity and static-equilibrium hypotheses in the derivation of $\partial_h\ln Z$.</p>`,
        correctExplanation: S`Noncommuting quantum operators require the imaginary-time Kubo integral, and dynamic drives require frequency-dependent response.`,
        wrongExplanations: {
          1: S`Independent classical spins obey $\chi=\beta\sum\operatorname{Var}(A_i)$ identically.`,
          2: S`Positive finite $T$ ensures finite $\beta>0$.`,
          3: S`Differentiability of $Z(h)$ is the exact condition enabling the identity.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`Two correlated spins $s_1,s_2=\pm 1$ each have $\operatorname{Var}(s_i)=1$ and $\operatorname{Cov}(s_1,s_2)=0.5$ at $\beta=2\,\mathrm{J}^{-1}$. Enter the static response $\chi=\beta\operatorname{Var}(s_1+s_2)$ in $\mathrm{J}^{-1}$.`,
        accept: [6],
        tolerance: 0,
        placeholder: 'Enter 1/J',
        hint: S`<p>Use $\operatorname{Var}(s_1+s_2)=\operatorname{Var}(s_1)+\operatorname{Var}(s_2)+2\operatorname{Cov}(s_1,s_2)$.</p>`,
        explanation: S`$\operatorname{Var}(s_1+s_2)=1+1+2(0.5)=3$, so $\chi=2(3)=6\,\mathrm{J}^{-1}$.`,
        solution: S`$\chi=6\,\mathrm{J}^{-1}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`Two strongly interacting spins fluctuate with $\operatorname{Cov}(s_1,s_2)=-0.8$ and $\operatorname{Var}(s_1)=\operatorname{Var}(s_2)=1$ at known $\beta$. You need $\partial_h\langle s_1+s_2\rangle$.`,
        options: [
          S`Include the negative covariance term $2(-0.8)$ inside $\operatorname{Var}(s_1+s_2)$ before multiplying by $\beta$`,
          S`Compute $2\beta\operatorname{Var}(s_1)$ assuming independence`,
          'Take the absolute value of covariance so response stays larger',
          S`Divide $\operatorname{Var}(s_1+s_2)$ by $\beta$`
        ],
        correctIndex: 0,
        explanation: S`Anticorrelation suppresses total fluctuations to $2-1.6=0.4$, yielding $\chi=0.4\beta$.`,
        wrongExplanations: {
          1: S`Assuming independence overestimates $\chi$ by a factor of $5$.`,
          2: 'Covariance sign directly distinguishes cooperative enhancement from suppression.',
          3: S`Differentiating $e^{\beta hA}$ multiplies by $\beta$, never dividing by it.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Two spins have $\operatorname{Var}(s_1)=\operatorname{Var}(s_2)=1$ and $\operatorname{Cov}(s_1,s_2)=-0.5$ at $\beta=4\,\mathrm{J}^{-1}$. Find $\operatorname{Var}(s_1+s_2)$ and $\chi$.`,
        steps: [
          { given: S`Expand $\operatorname{Var}(s_1+s_2)=\operatorname{Var}(s_1)+\operatorname{Var}(s_2)+2\operatorname{Cov}(s_1,s_2)$.` },
          { prompt: S`Enter $\operatorname{Var}(s_1+s_2)$.`, accept: [1], tolerance: 0, placeholder: 'Number', explanation: S`$1+1+2(-0.5)=2-1=1$.`, wrongHint: S`Add $1+1-1$.` },
          { prompt: S`Enter the static response $\chi=\beta\operatorname{Var}(s_1+s_2)$ in $\mathrm{J}^{-1}$.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$\chi=4(1)=4\,\mathrm{J}^{-1}$.`, wrongHint: S`Multiply $\beta=4$ by $\operatorname{Var}(s_1+s_2)$.` }
        ],
        completionMessage: S`Verified: $\operatorname{Var}(s_1+s_2)=1$ and $\chi=4\,\mathrm{J}^{-1}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive $\chi=\beta\operatorname{Var}(A)$ from a classical canonical partition function.`,
        steps: [
          { content: S`Write $Z(h)=\sum_s e^{-\beta[H_0(s)-hA(s)]}$ assuming differentiability at fixed $T>0$.` },
          { content: S`Take $\beta^{-1}\partial_h\ln Z$ to obtain $\langle A\rangle=Z^{-1}\sum_s A(s)e^{-\beta[H_0(s)-hA(s)]}$.` },
          { content: S`Differentiate $\langle A\rangle$ with respect to $h$ via the quotient rule.` },
          { content: S`Recognize $\beta(\langle A^2\rangle-\langle A\rangle^2)=\beta\operatorname{Var}(A)\ge 0$.` }
        ],
        explanation: S`Two derivatives of $\ln Z$ link mean response directly to equilibrium variance.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the classical static fluctuation-response identity for $H=H_0-hA$?`, back: S`$\chi=\partial_h\langle A\rangle=\beta\operatorname{Var}(A)\ge 0$.` },
      { type: 'why', front: S`Why can an interacting system show a much larger susceptibility than $N$ independent spins?`, back: S`Positive pairwise covariances $2\sum_{i< j}\operatorname{Cov}(A_i,A_j)$ add coherently to $\operatorname{Var}(\sum_i A_i)$.` },
      { type: 'how', front: S`How do units verify $\chi=\beta\operatorname{Var}(A)$ when $A$ is dimensionless and $h$ is an energy?`, back: S`$\beta=1/(k_BT)$ has units of $\mathrm{J}^{-1}$, matching $\partial(\text{dimless})/\partial(\mathrm{J})$.` }
    ]
  });

  applyEnrichment('landau-advanced-kinetics', 'quantum-occupations', {
    hook: { html: S`<p>Plug $e^{\beta(\epsilon-\mu)}=1/4$ into both formulas side by side: Fermi–Dirac cleanly gives $\bar n_F=0.8$, Maxwell–Boltzmann absurdly claims $4$ particles in a single state, and noncondensed Bose–Einstein crashes into a negative number $-4/3$.</p>` },
    definition: { html: S`<p>For independent single-particle modes in grand-canonical equilibrium at $T>0$ ($\beta=1/(k_BT)$), mean occupations are $\bar n_F=1/[e^{\beta(\epsilon-\mu)}+1]$ (fermions, valid for all real $\epsilon-\mu$) and $\bar n_B=1/[e^{\beta(\epsilon-\mu)}-1]$ (noncondensed bosons, requiring $\mu<\epsilon$).</p>` },
    formalDefinitions: [
      { term: S`Convergence Domain of $\bar n_B$`, symbol: S`\mu < \epsilon \iff e^{\beta(\epsilon-\mu)} > 1`, definition: S`Required so the geometric occupation series $\sum_{n=0}^\infty e^{-n\beta(\epsilon-\mu)}$ converges to a positive finite occupation.` },
      { term: 'Classical Dilute Limit', symbol: S`e^{\beta(\epsilon-\mu)} \gg 1 \implies \bar n_{F,B} \approx e^{-\beta(\epsilon-\mu)}`, definition: S`Uniform asymptotic regime where the $\pm 1$ denominator offsets become negligible relative to the exponential.` }
    ],
    stuckGuide: { html: S`<ol><li>Evaluate $x=e^{\beta(\epsilon-\mu)}$ first before picking any occupation formula.</li><li>Check particle statistics: fermions allow $x>0$ (always $0<\bar n_F<1$); noncondensed bosons strictly require $x>1$.</li><li>Use the classical dilute form $1/x$ strictly when $x\gg 1$.</li><li>In quantum kinetics, include Pauli blocking $(1-n)$ or Bose enhancement $(1+n)$ factors rather than reusing classical collision products blindly.</li></ol>` },
    selfStudyGuide: {
      title: 'Quantum Occupations Study Notes',
      intro: 'Test domain bounds before trusting a denominator or its classical limit.',
      cards: [
        { title: 'Core Task', content: S`Compare $\bar n_F$, $\bar n_B$, and $e^{-\beta(\epsilon-\mu)}$ at specified $x=e^{\beta(\epsilon-\mu)}$ and diagnose domain violations.` },
        { title: 'Method', content: S`Substitute $x=e^{\beta(\epsilon-\mu)}$ into $1/(x+1)$ (fermions), $1/(x-1)$ (bosons if $x>1$), and $1/x$ (dilute check if $x\gg 1$).` },
        { title: 'Contrasting / Limiting Case', content: S`When $x=1$ ($\mu=\epsilon$), $\bar n_F=1/2$ while $\bar n_B$ diverges. When $x=100$, $\bar n_F\approx 0.00990$, $1/x=0.01000$, and $\bar n_B\approx 0.01010$.` },
        { title: 'When This Method Fails', content: S`Inserting $\mu\ge\epsilon$ into $\bar n_B$ produces unphysical infinite or negative occupations, signaling breakdown of the single-mode noncondensed formula. Substituting $\bar n_F$ or $\bar n_B$ into a classical Boltzmann collision integral omits quantum blocking/enhancement factors.` }
      ]
    },
    universityWalkthrough: {
      title: 'Diagnosing Classical Failure Below the Chemical Potential',
      intro: S`Compare all three formulas at $x=e^{\beta(\epsilon-\mu)}=1/4$.`,
      sections: [
        { title: 'Core Argument', content: S`Let $\epsilon<\mu$ such that $x=e^{\beta(\epsilon-\mu)}=1/4<1$.` },
        { title: 'Worked Transfer Chain', content: S`For fermions, $\bar n_F=1/(1/4+1)=4/5=0.8\in(0,1)$ is completely physical. For bosons, $x-1=-3/4<0$ violates convergence of $\sum_{n=0}^\infty x^{-n}$, so the formula fails rather than predicting $-4/3$. Meanwhile classical $1/x=4$ ignores Pauli exclusion entirely.` },
        { title: 'Check for Understanding', content: S`At $x=5$, both formulas are valid and satisfy $\bar n_F=1/6 < 1/x=1/5 < \bar n_B=1/4$.` }
      ]
    },
    cliffhanger: {
      question: 'Return to the foundations of quantum amplitudes and check how a pure superposition differs from a thermal mixture.',
      targetModuleId: 'landau-quantum-statistical',
      targetTopicId: 'density-matrices',
      label: 'Revisit Density Matrices'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`If $e^{\beta(\epsilon-\mu)}=1/2$ for an ideal gas mode, which conclusion is justified?`,
        options: [
          S`The fermion occupation is $\bar n_F=2/3$, while the noncondensed boson formula leaves its convergence domain ($\mu<\epsilon$)`,
          S`Both fermions and bosons have negative occupation`,
          S`The dilute Maxwell–Boltzmann approximation $e^{-\beta(\epsilon-\mu)}=2$ applies to fermions`,
          S`Quantum collision products are identical to classical $ff_1$`
        ],
        correctIndex: 0,
        hint: S`<p>Check the sign of $e^{\beta(\epsilon-\mu)}-1$ and bound $0<\bar n_F<1$.</p>`,
        correctExplanation: S`Fermion formula stays valid for all $x>0$ giving $1/(1.5)=2/3$, whereas $x=1/2<1$ breaks the Bose geometric sum.`,
        wrongExplanations: {
          1: S`Mean particle occupations are strictly nonnegative; $\bar n_F=2/3>0$.`,
          2: S`A fermion occupation can never exceed $1$, so $2$ is unphysical.`,
          3: S`Quantum kinetics requires blocking/enhancement factors absent from classical $ff_1$.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'easy',
        question: S`For an ideal noncondensed bosonic mode with $e^{\beta(\epsilon-\mu)}=5$, enter its mean occupation $\bar n_B$ as a decimal.`,
        accept: [0.25, '1/4'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.25',
        hint: S`<p>Use $\bar n_B=1/[e^{\beta(\epsilon-\mu)}-1]$.</p>`,
        explanation: S`$\bar n_B=1/(5-1)=1/4=0.25$.`,
        solution: S`$\bar n_B=0.25$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You are writing a quantum Boltzmann collision integral and a peer suggests simply replacing $f$ by the equilibrium Fermi–Dirac function inside the classical product $f'f_1'-ff_1$.`,
        options: [
          S`Include Pauli blocking factors $(1-f)(1-f_1)$ for outgoing states (and $(1+f)$ for bosons) and re-derive the H theorem`,
          S`Keep the classical product $f'f_1'-ff_1$ unchanged`,
          S`Replace $1-f$ with $1/f$ inside the gain term`,
          S`Ignore chemical potential $\mu$ completely`
        ],
        correctIndex: 0,
        explanation: S`Quantum detailed balance holds for $f'f_1'(1\mp f)(1\mp f_1)-ff_1(1\mp f')(1\mp f_1')$, giving $\bar n_{F,B}$ as stationary targets.`,
        wrongExplanations: {
          1: 'Classical products yield Maxwell–Boltzmann equilibrium rather than Fermi–Dirac or Bose–Einstein.',
          2: S`Pauli blocking suppresses scattering into occupied states via $(1-f)$, never $1/f$.`,
          3: 'Chemical potential fixes particle conservation in quantum equilibrium.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For a mode with $e^{\beta(\epsilon-\mu)}=1/4$, evaluate the valid fermionic occupation $\bar n_F$ and the naive classical factor $e^{-\beta(\epsilon-\mu)}$.`,
        steps: [
          { given: S`Check $\epsilon<\mu$ since $x=e^{\beta(\epsilon-\mu)}=1/4<1$ (noncondensed $\bar n_B$ is invalid here).` },
          { prompt: S`Enter the exact fermionic occupation $\bar n_F=1/(1/4+1)$.`, accept: [0.8, '4/5'], tolerance: 1e-6, placeholder: 'e.g. 0.8', explanation: S`$1/(5/4)=4/5=0.8$.`, wrongHint: S`Simplify $1/(1.25)$.` },
          { prompt: S`Enter the naive classical value $e^{-\beta(\epsilon-\mu)}=1/x$.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$1/(1/4)=4>1$, clearly violating the Pauli limit $\bar n_F\le 1$.`, wrongHint: S`Take the reciprocal of $1/4$.` }
        ],
        completionMessage: S`Verified: $\bar n_F=0.8$ stays valid while naive classical $4$ fails completely.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to evaluate and verify an equilibrium mode occupation at energy $\epsilon$, temperature $T>0$, and chemical potential $\mu$.`,
        steps: [
          { content: S`Identify particle statistics (fermion vs boson) and independence of the single-particle mode.` },
          { content: S`Compute the dimensionless factor $x=e^{\beta(\epsilon-\mu)}$ with $\beta=1/(k_BT)$.` },
          { content: S`Verify convergence domain: bosons require $x>1$ ($\mu<\epsilon$); fermions allow all $x>0$.` },
          { content: S`Compute $1/(x+1)$ or $1/(x-1)$, checking whether $x\gg 1$ justifies the classical approximation $1/x$.` }
        ],
        explanation: S`Checking domain and statistics before applying formulas prevents unphysical negative or $>1$ fermionic values.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`When is the noncondensed Bose–Einstein formula $\bar n_B=1/[e^{\beta(\epsilon-\mu)}-1]$ valid?`, back: S`Strictly when $\mu<\epsilon$ (so $e^{\beta(\epsilon-\mu)}>1$) at $T>0$ for independent modes.` },
      { type: 'why', front: S`Why does $\bar n_F=1/[e^{\beta(\epsilon-\mu)}+1]$ remain valid even when $\mu>\epsilon$?`, back: S`The $+1$ in the denominator guarantees $e^{\beta(\epsilon-\mu)}+1>1$ and $0<\bar n_F<1$ for every real $\epsilon-\mu$.` },
      { type: 'how', front: S`How must classical collision products change in quantum kinetic theory?`, back: S`Multiply transition terms by blocking factors $(1-f)$ for fermions or enhancement factors $(1+f)$ for bosons.` }
    ]
  });
})();
