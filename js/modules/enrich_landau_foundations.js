/* Original enrichment layer for Landau Batch 1:
   landau-math (8), landau-math-methods (7), landau-mechanics (9),
   landau-analytical-mechanics (5) = 29 topics.
   Idempotent via topic.__enrichedLandau1; preserves all existing authored content. */
(function () {
  if (!window.MATH_MODULES) return;
  const S = String.raw;

  function applyEnrichment(moduleId, topicId, data) {
    const mod = window.MATH_MODULES.find(m => m && m.id === moduleId);
    if (!mod || !Array.isArray(mod.topics)) return;
    const topic = mod.topics.find(t => t && t.id === topicId);
    if (!topic || topic.__enrichedLandau1) return;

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

    topic.__enrichedLandau1 = true;
  }

  /* ============================================================
     MODULE 1: landau-math (8 topics)
     ============================================================ */

  applyEnrichment('landau-math', 'complex-phase', {
    hook: { html: S`<p>Compute $\sqrt{-1}\cdot\sqrt{-1}$ naively using the real rule $\sqrt{a}\sqrt{b}=\sqrt{ab}$. That rule yields $\sqrt{(-1)(-1)}=\sqrt{1}=+1$, contradicting $i^2=-1$. The failure shows that principal complex roots and logarithms depend on branch choices because phase angles wrap around by $2\pi$.</p>` },
    definition: { html: S`<p>A complex number $z=a+ib$ consists of real coordinates $a=\operatorname{Re}z$ and $b=\operatorname{Im}z$ with $i^2=-1$. Its modulus is $|z|=\sqrt{a^2+b^2}\ge 0$ and its conjugate is $\overline z=a-ib$, satisfying $z\overline z=|z|^2$. For $z\ne 0$, polar form $z=re^{i\theta}=r(\cos\theta+i\sin\theta)$ holds with $r=|z|>0$ and $\theta$ in radians defined modulo $2\pi$.</p>` },
    formalDefinitions: [
      { term: 'Euler Formula', symbol: S`e^{i\theta}=\cos\theta+i\sin\theta`, definition: S`Holds for all real angles $\theta$ measured in radians (and extends to complex $\theta$ via power series). Encodes unit-modulus rotation in the complex plane.` },
      { term: 'Principal Complex Logarithm', symbol: S`\operatorname{Log} z=\ln|z|+i\operatorname{Arg} z`, definition: S`Defined for $z\in\mathbb C\setminus(-\infty,0]$ with $\operatorname{Arg} z\in(-\pi,\pi)$. The identity $\operatorname{Log}(zw)=\operatorname{Log} z+\operatorname{Log} w$ fails when $\operatorname{Arg} z+\operatorname{Arg} w$ crosses $\pm\pi$.` }
    ],
    stuckGuide: { html: S`<ol><li>Separate real and imaginary parts before comparing magnitudes or signs.</li><li>Convert to polar form $re^{i\theta}$ for multiplication, division, and integer powers; convert to Cartesian form $a+ib$ for addition.</li><li>Confirm $\theta$ is in radians and track modulo $2\pi$ wrapping whenever taking roots or logarithms.</li><li>Take the real part only at the end of linear calculations representing real oscillations.</li></ol>` },
    selfStudyGuide: {
      title: 'Complex Phase Study Notes',
      intro: 'Treat complex numbers as combined scaling and rotation operators with explicit branch tracking.',
      cards: [
        { title: 'Core Task', content: S`Translate between Cartesian form $a+ib$ and polar form $re^{i\theta}$, compute products and quotients, and recover real oscillatory signals via $\operatorname{Re}(Ae^{i(\omega t+\phi)})$.` },
        { title: 'Method', content: S`Use Cartesian form for sums and conjugates; use polar form for products, ratios, and powers: $(r_1e^{i\theta_1})(r_2e^{i\theta_2})=r_1r_2e^{i(\theta_1+\theta_2)}$. Multiply numerator and denominator by the conjugate to remove $i$ from a denominator.` },
        { title: 'Contrasting / Limiting Case', content: S`When $\theta=0$, multiplication reduces to positive real scaling; when $r=1$, multiplication is a pure rotation preserving distance. At $z=0$, the argument is undefined and no multiplicative inverse exists.` },
        { title: 'When This Method Fails', content: S`Representing a real oscillation as $\operatorname{Re}(Ae^{i\omega t})$ fails for nonlinear operations such as squaring, because $[\operatorname{Re}(z)]^2\ne \operatorname{Re}(z^2)$ in general. Real power-series identities for $\ln(zw)$ fail across principal branch cuts.` }
      ]
    },
    universityWalkthrough: {
      title: 'From Phasors to Real Signals',
      intro: 'Track linearity and branch conventions when replacing trigonometric algebra with complex exponentials.',
      sections: [
        { title: 'Core Argument', content: S`Multiplying $z=re^{i\theta}$ by $e^{i\Delta\theta}$ leaves $r$ invariant and shifts the angle by $\Delta\theta$. Differentiation of $e^{i\omega t}$ yields $i\omega e^{i\omega t}$, turning time derivatives into algebraic factors of $i\omega$ for linear constant-coefficient systems.` },
        { title: 'Worked Transfer Chain', content: S`Consider $x(t)=\operatorname{Re}(z(t))$ with $z(t)=2e^{i(\omega t+\pi/3)}$. Its derivative is $\dot x(t)=\operatorname{Re}(i\omega z(t))=\operatorname{Re}(2\omega e^{i(\omega t+5\pi/6)})=-2\omega\sin(\omega t+\pi/3)$. The factor $i=e^{i\pi/2}$ advances phase by $\pi/2$ radians and scales amplitude by $\omega$.` },
        { title: 'Check for Understanding', content: S`Compare $[\operatorname{Re}(e^{i\pi/4})]^2$ with $\operatorname{Re}[(e^{i\pi/4})^2]$. The first equals $(1/\sqrt2)^2=1/2$, while the second equals $\operatorname{Re}(i)=0$. Always return to real parts before multiplying two physical signals.` }
      ]
    },
    cliffhanger: {
      question: 'Once a complex variable z moves continuously across the plane, what single condition forces the derivative of f(z) to agree along every approach direction?',
      targetModuleId: 'landau-math-methods',
      targetTopicId: 'analytic-functions',
      label: 'Open Analytic Functions'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`Why does $\operatorname{Re}(z_1 z_2)=\operatorname{Re}(z_1)\operatorname{Re}(z_2)$ fail for general complex signals $z_1, z_2$?`,
        options: [
          S`Because $\operatorname{Re}(z_1 z_2)=\operatorname{Re}(z_1)\operatorname{Re}(z_2)-\operatorname{Im}(z_1)\operatorname{Im}(z_2)$`,
          S`Because complex multiplication changes the modulus linearly`,
          S`Because $\operatorname{Re}(z)$ is defined only when $|z|=1$`,
          S`Because Euler's formula uses degrees instead of radians`
        ],
        correctIndex: 0,
        hint: S`<p>Expand $(a_1+ib_1)(a_2+ib_2)$ and extract the real part.</p>`,
        correctExplanation: S`Expanding yields $(a_1a_2-b_1b_2)+i(a_1b_2+a_2b_1)$, so the cross term $-b_1b_2$ makes $\operatorname{Re}$ non-multiplicative.`,
        wrongExplanations: {
          1: S`Moduli multiply ($|z_1z_2|=|z_1||z_2|$); the discrepancy comes from the imaginary-times-imaginary term.`,
          2: S`The real part is defined for every complex number.`,
          3: S`Euler's formula requires radians, which has no bearing on multiplying Cartesian components.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`Compute the real part of $(1+i)^2$.`,
        accept: [0],
        tolerance: 0,
        placeholder: 'Enter an integer',
        hint: S`<p>Expand $(1+i)(1+i)$ using $i^2=-1$.</p>`,
        explanation: S`$(1+i)^2=1+2i+i^2=2i$, whose real part is $0$.`,
        solution: S`$(1+i)^2=2i$, so $\operatorname{Re}[(1+i)^2]=0$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need to evaluate $(1+i\sqrt3)^6$ quickly without expanding a six-term binomial.`,
        options: [
          'Convert to polar form, raise the modulus to the 6th power, and multiply the angle by 6',
          S`Expand $(a+b)^6$ term by term in Cartesian form`,
          'Take the real part first and raise only the real part to the 6th power',
          S`Replace $i$ by $-i$ before squaring`
        ],
        correctIndex: 0,
        explanation: S`Polar form writes $1+i\sqrt3=2e^{i\pi/3}$, giving $2^6 e^{i2\pi}=64$ in one step.`,
        wrongExplanations: {
          1: 'Binomial expansion works algebraically but is slow and error-prone compared to polar form.',
          2: 'Taking the real part before raising to a power discards the imaginary contribution and gives the wrong value (1 instead of 64).',
          3: 'Conjugating alters the angle sign; for an exponent producing a real answer it masks the phase mechanics.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Evaluate the modulus of $z=\frac{3+4i}{1-i\sqrt3}$.`,
        steps: [
          { given: S`The modulus of a quotient equals the quotient of moduli: $|z|=|3+4i|/|1-i\sqrt3|$.` },
          { given: S`Numerator modulus: $|3+4i|=\sqrt{3^2+4^2}=5$.` },
          { prompt: S`Enter the denominator modulus $|1-i\sqrt3|$.`, accept: [2], tolerance: 0, placeholder: 'Number', explanation: S`$\sqrt{1^2+(-\sqrt3)^2}=\sqrt{1+3}=2$.`, wrongHint: 'Compute the square root of 1 plus 3.' },
          { prompt: S`Enter $|z|$ as a decimal or fraction.`, accept: [2.5, '5/2'], tolerance: 1e-6, placeholder: 'e.g. 5/2', explanation: S`$|z|=5/2=2.5$.`, wrongHint: 'Divide the numerator modulus by the denominator modulus.' }
        ],
        completionMessage: S`Exact result verified: $|z|=5/2$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute $\operatorname{Re}[(1+i)^4]$ via polar form.`,
        steps: [
          { content: S`Compute the modulus $r=\sqrt{1^2+1^2}=\sqrt2$ and angle $\theta=\pi/4$.` },
          { content: S`Write $1+i=\sqrt2\,e^{i\pi/4}$.` },
          { content: S`Raise to the fourth power: $(\sqrt2)^4 e^{i4(\pi/4)}=4e^{i\pi}=-4$.` },
          { content: S`Extract the real part: $\operatorname{Re}(-4)=-4$.` }
        ],
        explanation: S`Converting to polar form first simplifies exponentiation to scaling $r^4$ and rotating $4\theta$.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the geometric effect of multiplying a nonzero complex number by $re^{i\theta}$?`, back: S`It scales the distance from the origin by $r>0$ and rotates counterclockwise by $\theta$ radians.` },
      { type: 'why', front: S`Why can $\operatorname{Log}(z_1z_2)=\operatorname{Log}(z_1)+\operatorname{Log}(z_2)$ fail for complex numbers?`, back: S`The principal argument is restricted to $(-\pi,\pi]$; summing two angles can cross the branch cut and shift the result by $\pm 2\pi i$.` },
      { type: 'how', front: S`How do you recover a real oscillatory signal from a linear phasor solution $z(t)$?`, back: S`Keep all operations linear in complex form, differentiate or integrate $z(t)$ directly, and take $\operatorname{Re}(z(t))$ at the end.` }
    ]
  });

  applyEnrichment('landau-math', 'eigenmodes', {
    hook: { html: S`<p>A $2\times 2$ matrix with a repeated eigenvalue $\lambda=1$ looks just like the identity matrix on paper. Yet $J=\begin{pmatrix}1&1\\0&1\end{pmatrix}$ shears the plane and possesses only one independent eigenvector direction. Counting roots of the characteristic polynomial alone cannot guarantee independent modes.</p>` },
    definition: { html: S`<p>For a linear operator $A$ on a complex or real vector space $V$, a nonzero vector $v\in V$ is an eigenvector with eigenvalue $\lambda$ if $Av=\lambda v$. On finite-dimensional $\mathbb C^n$, a Hermitian matrix satisfies $A^\dagger=A$, guaranteeing strictly real eigenvalues and an orthonormal eigenbasis. Units of $\lambda$ equal units of output divided by units of input.</p>` },
    formalDefinitions: [
      { term: 'Characteristic Equation', symbol: S`\det(A-\lambda I)=0`, definition: S`Determines candidate eigenvalues $\lambda$ of an $n\times n$ matrix $A$. Algebraic multiplicity equals root multiplicity; geometric multiplicity equals $\dim\ker(A-\lambda I)$.` },
      { term: 'Hermitian Operator (Finite Dim.)', symbol: S`A^\dagger = A`, definition: S`Equals its conjugate transpose. All eigenvalues are real, and eigenvectors belonging to distinct eigenvalues are orthogonal under $\langle u,v\rangle=u^\dagger v$.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify linearity and specify the basis and inner product before computing matrix entries.</li><li>Solve $\det(A-\lambda I)=0$ for candidate eigenvalues.</li><li>For each $\lambda$, solve $(A-\lambda I)v=0$ and count linearly independent eigenvectors.</li><li>Normalize with the conjugate inner product when constructing an orthonormal basis, and check $Av=\lambda v$ directly.</li></ol>` },
    selfStudyGuide: {
      title: 'Eigenmodes Study Notes',
      intro: 'Separate algebraic root multiplicity from the dimension of the available eigenspace.',
      cards: [
        { title: 'Core Task', content: S`Compute eigenvalues and eigenvectors of a linear map, test diagonalizability, and change to an eigenbasis to decouple linear evolution or quadratic forms.` },
        { title: 'Method', content: S`Compute $\det(A-\lambda I)=0$, find $\ker(A-\lambda I)$ for each root, assemble $P$ from independent eigenvectors, and check $P^{-1}AP=D$. For Hermitian $A$, use $P^\dagger AP=D$.` },
        { title: 'Contrasting / Limiting Case', content: S`A real symmetric matrix $\begin{pmatrix}2&1\\1&2\end{pmatrix}$ is Hermitian and yields orthogonal eigenvectors $(1,1)^T$ and $(1,-1)^T$. A diagonal matrix already lists its eigenvalues on the diagonal.` },
        { title: 'When This Method Fails', content: S`Diagonalization fails for defective matrices where geometric multiplicity is strictly less than algebraic multiplicity. For infinite-dimensional operators, domain conditions distinguish symmetric from truly self-adjoint operators.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why Hermitian Operators Have Real Orthogonal Modes',
      intro: 'Derive reality and orthogonality directly from the conjugate inner product.',
      sections: [
        { title: 'Core Argument', content: S`For $A^\dagger=A$ and nonzero $Av=\lambda v$, compute $v^\dagger Av=\lambda v^\dagger v$. Taking the conjugate transpose gives $v^\dagger A^\dagger v=\overline\lambda v^\dagger v$. Since $A^\dagger=A$ and $v^\dagger v>0$, $\lambda=\overline\lambda$, so $\lambda\in\mathbb R$.` },
        { title: 'Worked Transfer Chain', content: S`If $Av_1=\lambda_1 v_1$ and $Av_2=\lambda_2 v_2$ with $\lambda_1\ne\lambda_2$, then $\lambda_2(v_1^\dagger v_2)=v_1^\dagger Av_2=(Av_1)^\dagger v_2=\lambda_1(v_1^\dagger v_2)$. Thus $(\lambda_2-\lambda_1)(v_1^\dagger v_2)=0$, forcing $v_1^\dagger v_2=0$. This holds identically for real symmetric stiffness matrices and finite quantum Hamiltonians.` },
        { title: 'Check for Understanding', content: S`Check whether $M=\begin{pmatrix}0&-1\\1&0\end{pmatrix}$ is Hermitian. Here $M^\dagger=-M$ (skew-Hermitian), and its eigenvalues are $\pm i$, purely imaginary rather than real.` }
      ]
    },
    cliffhanger: {
      question: 'When two masses are linked by springs, how do eigenvectors of the stiffness-and-mass system turn coupled differential equations into independent frequencies?',
      targetModuleId: 'landau-mechanics',
      targetTopicId: 'mechanics-normal-modes',
      label: 'Open Coupled Normal Modes'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`For a $2\times 2$ matrix with characteristic polynomial $(1-\lambda)^2=0$, which conclusion is valid without further calculation?`,
        options: [
          S`The matrix has at least one eigenvector for $\lambda=1$, and diagonalizability requires checking $\dim\ker(A-I)$.`,
          S`The matrix must equal the identity matrix $I$.`,
          'The matrix is guaranteed to have two orthogonal eigenvectors.',
          'The matrix has no real eigenvalues.'
        ],
        correctIndex: 0,
        hint: S`<p>Compare the identity matrix $I$ with the shear matrix $J=\begin{pmatrix}1&1\\0&1\end{pmatrix}$.</p>`,
        correctExplanation: S`Both $I$ and $J$ share the characteristic polynomial $(1-\lambda)^2$, yet $I$ has geometric multiplicity 2 while $J$ has geometric multiplicity 1.`,
        wrongExplanations: {
          1: S`The shear matrix $J$ has the same characteristic polynomial and is distinct from $I$.`,
          2: S`The defective matrix $J$ has only one independent eigenvector.`,
          3: S`$\lambda=1$ is a real root.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`What is the sum of the eigenvalues (the trace) of $A=\begin{pmatrix}2&1\\1&2\end{pmatrix}$?`,
        accept: [4],
        tolerance: 0,
        placeholder: 'Enter an integer',
        hint: S`<p>Add the diagonal entries, or sum the eigenvalues 3 and 1.</p>`,
        explanation: S`$\operatorname{tr}(A)=2+2=4=3+1$.`,
        solution: S`$\operatorname{tr}(A)=2+2=4$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A finite complex $3\times 3$ matrix satisfies $A^\dagger=A$ and has distinct eigenvalues. You need an orthonormal eigenbasis with minimal calculation.`,
        options: [
          S`Solve for one eigenvector per eigenvalue and divide each by its Euclidean norm $\sqrt{v^\dagger v}$`,
          'Apply Gram-Schmidt across all pairs even though the eigenvalues are distinct',
          'Invert the matrix before computing its determinant',
          S`Use only the real transpose $A^T$`
        ],
        correctIndex: 0,
        explanation: S`Distinct eigenvalues of a Hermitian matrix automatically produce mutually orthogonal eigenvectors, so normalizing each vector suffices.`,
        wrongExplanations: {
          1: S`Gram-Schmidt is needed only inside a degenerate eigenspace with dimension $\ge 2$.`,
          2: 'Inverting is unnecessary and fails if 0 is an eigenvalue.',
          3: S`For complex matrices, orthogonality requires the conjugate transpose $A^\dagger$, not $A^T$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Find the smaller eigenvalue and check orthogonality for $A=\begin{pmatrix}5&2\\2&2\end{pmatrix}$.`,
        steps: [
          { given: S`Characteristic equation: $\det(A-\lambda I)=(5-\lambda)(2-\lambda)-4=\lambda^2-7\lambda+6=0$.` },
          { given: S`Factor: $(\lambda-6)(\lambda-1)=0$.` },
          { prompt: S`Enter the smaller eigenvalue $\lambda_{\min}$.`, accept: [1], tolerance: 0, placeholder: 'Number', explanation: S`The roots are 6 and 1, so $\lambda_{\min}=1$.`, wrongHint: S`Solve $\lambda-1=0$ and $\lambda-6=0$.` },
          { prompt: S`Check the trace: enter $\lambda_1+\lambda_2$.`, accept: [7], tolerance: 0, placeholder: 'Number', explanation: S`$6+1=7=5+2=\operatorname{tr}(A)$.`, wrongHint: 'Add the two eigenvalues (or the diagonal entries 5 and 2).' }
        ],
        completionMessage: S`Eigenvalues verified: 1 and 6, summing to $\operatorname{tr}(A)=7$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to diagonalize a real symmetric matrix $A$.`,
        steps: [
          { content: S`Verify $A^T=A$ so real eigenvalues and an orthogonal eigenbasis are guaranteed.` },
          { content: S`Solve $\det(A-\lambda I)=0$ for all eigenvalues.` },
          { content: S`Solve $(A-\lambda I)v=0$ for each eigenvalue and normalize to an orthonormal basis (applying Gram-Schmidt within any degenerate eigenspace).` },
          { content: S`Form $P$ from the orthonormal eigenvectors as columns and verify $P^TAP=D$.` }
        ],
        explanation: S`Symmetry guarantees orthogonality across distinct eigenvalues and permits $P^{-1}=P^T$.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`Why is the zero vector excluded from the definition of an eigenvector?`, back: S`Because $A(0)=\lambda(0)$ holds identically for every scalar $\lambda$ and conveys no information about invariant directions.` },
      { type: 'why', front: S`Why can a repeated characteristic root prevent diagonalization?`, back: S`Its eigenspace dimension (geometric multiplicity) may be strictly smaller than the root's algebraic multiplicity, leaving fewer than $n$ independent eigenvectors.` },
      { type: 'how', front: S`How do you verify a candidate eigenpair $(\lambda,v)$ rapidly?`, back: S`Confirm $v\ne 0$ and compute $Av$ directly to check component-wise equality with $\lambda v$.` }
    ]
  });

  applyEnrichment('landau-math', 'vector-integral-theorems', {
    hook: { html: S`<p>Consider the inverse-square field $F=\mathbf r/r^3$ in three dimensions. Its divergence vanishes identically at every point where $r>0$, yet its outward flux through a unit sphere centered at the origin equals $4\pi$, rather than $0$. The apparent contradiction vanishes once the singularity at $r=0$ is excluded from the divergence-theorem domain.</p>` },
    definition: { html: S`<p>For a continuously differentiable vector field $F$ on a compact region $V\subset\mathbb R^3$ with piecewise smooth boundary $\partial V$ and outward unit normal $n$, the divergence theorem states $\iiint_V (\nabla\cdot F)\,dV=\iint_{\partial V} F\cdot n\,dS$. For an oriented surface $S$ with compatible boundary orientation $\partial S$ (right-hand rule), Stokes' theorem states $\iint_S (\nabla\times F)\cdot n\,dS=\oint_{\partial S} F\cdot d\mathbf r$.</p>` },
    formalDefinitions: [
      { term: 'Divergence Theorem', symbol: S`\iiint_V\nabla\cdot F\,dV=\iint_{\partial V}F\cdot n\,dS`, definition: S`Requires $F\in C^1$ on $V$ (including its boundary) and outward unit normal $n$. Links local source density to total outward flux.` },
      { term: 'Stokes Theorem', symbol: S`\iint_S(\nabla\times F)\cdot n\,dS=\oint_{\partial S}F\cdot d\mathbf r`, definition: S`Requires $F\in C^1$ on the oriented surface $S$ and right-hand-rule agreement between normal $n$ and boundary curve $\partial S$.` }
    ],
    stuckGuide: { html: S`<ol><li>Identify whether the integral is a closed-surface flux (divergence theorem) or a closed-loop circulation (Stokes' theorem).</li><li>Check for singularities or discontinuities inside the domain before differentiating.</li><li>Mark the surface normal and boundary traversal directions explicitly using the right-hand rule.</li><li>Verify that units of $(\nabla\cdot F)\,dV$ match $F\cdot n\,dS$.</li></ol>` },
    selfStudyGuide: {
      title: 'Vector Integral Theorems Study Notes',
      intro: 'Treat smoothness and orientation as active hypotheses rather than decorative footnotes.',
      cards: [
        { title: 'Core Task', content: S`Convert between volume/surface integrals of derivatives and boundary flux/circulation integrals while respecting orientation and domain singularities.` },
        { title: 'Method', content: S`Sketch the domain and its full boundary, test smoothness of $F$ everywhere inside, compute $\nabla\cdot F$ or $\nabla\times F$, and integrate over the simpler domain.` },
        { title: 'Contrasting / Limiting Case', content: S`For $F=\mathbf r/r^3$ on the spherical shell $a\le r\le b$, $F$ is smooth and $\nabla\cdot F=0$, so the flux through the outer sphere equals the flux through the inner sphere ($4\pi$ each).` },
        { title: 'When This Method Fails', content: S`Applying the divergence theorem across an interior singularity (such as $r=0$ for $\mathbf r/r^3$) omits the inner boundary flux. Stokes' theorem fails if the bounding curve cuts across a surface singularity or if the surface is non-orientable (e.g. a Mobius strip).` }
      ]
    },
    universityWalkthrough: {
      title: 'Excising a Singularity in Gauss Law',
      intro: 'Handle the inverse-square field rigorously without silently dividing by zero.',
      sections: [
        { title: 'Core Argument', content: S`Define $V_\epsilon=\{x\in V: |x|\ge \epsilon\}$ excluding a small ball $B_\epsilon$ around the singularity. On $V_\epsilon$, $F=\mathbf r/r^3$ is smooth and $\nabla\cdot F=0$. The boundary of $V_\epsilon$ consists of $\partial V$ (outward normal) and $\partial B_\epsilon$ (normal pointing toward the origin, i.e., $-\hat{\mathbf r}$).` },
        { title: 'Worked Transfer Chain', content: S`By the divergence theorem on $V_\epsilon$, $0=\iint_{\partial V}F\cdot n\,dS+\iint_{\partial B_\epsilon}F\cdot(-\hat{\mathbf r})\,dS$. Since $F\cdot\hat{\mathbf r}=1/\epsilon^2$ on $\partial B_\epsilon$ and the area is $4\pi\epsilon^2$, the inner integral is $-4\pi$. Therefore $\iint_{\partial V}F\cdot n\,dS=4\pi$ for every closed surface enclosing the origin once.` },
        { title: 'Check for Understanding', content: S`If the origin lies strictly outside $\partial V$, no ball needs to be excised, so $F$ is smooth everywhere inside $V$ and the net outward flux equals $0$.` }
      ]
    },
    cliffhanger: {
      question: 'How does the divergence theorem turn a point-source electric charge distribution into an exact integral law for the electric field?',
      targetModuleId: 'landau-fields-relativity',
      targetTopicId: 'electrostatic-fields',
      label: 'Open Electrostatic Fields'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`For $F=\mathbf r/r^3$ on the closed unit ball $r\le 1$, why does $\iiint_{r\le 1}\nabla\cdot F\,dV=0$ fail to equal the surface flux $4\pi$?`,
        options: [
          S`$F$ is singular at $r=0$, so the smoothness hypothesis of the divergence theorem fails inside the ball.`,
          S`The unit sphere is non-orientable.`,
          S`The divergence of $\mathbf r/r^3$ equals $3$ everywhere.`,
          S`Outward normals point toward the origin for a sphere.`
        ],
        correctIndex: 0,
        hint: S`<p>Evaluate $F$ and its derivatives at the origin $r=0$.</p>`,
        correctExplanation: S`The ordinary divergence vanishes for $r>0$ only; the singularity at $r=0$ violates $C^1$ smoothness and carries a point-source flux of $4\pi$.`,
        wrongExplanations: {
          1: 'A sphere is orientable with a well-defined outward normal.',
          2: S`$\nabla\cdot(x,y,z)=3$, whereas $\nabla\cdot(\mathbf r/r^3)=0$ for $r>0$.`,
          3: 'Outward normals point away from the interior of the ball.'
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`What is the outward flux of $F=(2x,3y,z)$ through the unit sphere (radius $1$, volume $4\pi/3$), divided by $\pi$?`,
        accept: [8],
        tolerance: 0,
        placeholder: 'Enter an integer',
        hint: S`<p>Compute $\nabla\cdot F$ and multiply by the volume of the unit ball, then divide by $\pi$.</p>`,
        explanation: S`$\nabla\cdot F=2+3+1=6$. Flux $=6\cdot(4\pi/3)=8\pi$, so dividing by $\pi$ yields $8$.`,
        solution: S`$\iiint_V 6\,dV = 6(4\pi/3)=8\pi$; flux$/\pi=8$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need the circulation $\oint_C F\cdot d\mathbf r$ around the unit circle in the $xy$-plane for a complicated smooth vector field $F$ whose curl is simply $(0,0,5)$.`,
        options: [
          S`Apply Stokes theorem over the flat unit disk $x^2+y^2\le 1$ with compatible normal $\pm\hat z$`,
          'Apply the divergence theorem over the unit sphere',
          S`Integrate $F$ directly around the circle without computing curl`,
          S`Drop the $z$-component of curl because the circle lies in $z=0$`
        ],
        correctIndex: 0,
        explanation: S`Stokes' theorem replaces the line integral with $5$ times the disk area $\pi$ (with sign fixed by traversal orientation).`,
        wrongExplanations: {
          1: 'The divergence theorem converts a closed-surface flux integral, not a closed-loop circulation.',
          2: 'Direct parametrization works but ignores the constant curl simplification.',
          3: S`Only the component of curl parallel to the disk normal $\hat z$ contributes to the flux.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Use the divergence theorem to find the outward flux of $F=(x^2,y,2z)$ through the unit cube $[0,1]^3$.`,
        steps: [
          { given: S`$F$ is polynomial, hence smooth throughout the cube.` },
          { given: S`Compute divergence: $\nabla\cdot F=2x+1+2=2x+3$.` },
          { prompt: S`Evaluate $\int_0^1 (2x+3)\,dx$ as a number.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$[x^2+3x]_0^1=1+3=4$.`, wrongHint: S`Antiderivative is $x^2+3x$ evaluated from 0 to 1.` },
          { prompt: S`Multiply by $\int_0^1 dy \int_0^1 dz$ to enter the total outward flux.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`The remaining unit-square integral equals $1$, so total flux is $4$.`, wrongHint: S`The integrand depends only on $x$, and both $y$ and $z$ span length 1.` }
        ],
        completionMessage: S`Outward flux through the unit cube equals $4$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to evaluate a closed-surface flux via the divergence theorem.`,
        steps: [
          { content: S`Verify that the surface is closed, oriented outward, and encloses a region $V$ where $F$ is continuously differentiable.` },
          { content: S`Compute the scalar divergence $\nabla\cdot F=\partial F_x/\partial x+\partial F_y/\partial y+\partial F_z/\partial z$.` },
          { content: S`Set up and evaluate the volume integral $\iiint_V(\nabla\cdot F)\,dV$ in coordinates adapted to $V$.` },
          { content: S`Check sign, dimensions, and (if any singularity was excluded) add the inner boundary flux contribution.` }
        ],
        explanation: S`Smoothness validation and orientation precede differentiation and integration.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What local quantity equals the limit of outward flux per unit volume as the region shrinks?`, back: S`The divergence $\nabla\cdot F$.` },
      { type: 'why', front: S`Why does reversing the chosen surface normal reverse the sign of the boundary curve in Stokes theorem?`, back: S`The right-hand rule binds the normal direction and boundary traversal direction; flipping one without the other reverses the sign of one side of the identity.` },
      { type: 'how', front: S`How do you apply the divergence theorem when $F$ has an isolated singularity inside $V$?`, back: S`Excise a small ball around the singularity, apply the theorem on the remaining smooth shell, and retain the flux across the inner boundary with outward normal pointing toward the singularity.` }
    ]
  });

  applyEnrichment('landau-math', 'tensor-basics', {
    hook: { html: S`<p>In an orthonormal Cartesian basis, the gradient components $(\partial f/\partial x,\partial f/\partial y)$ and a displacement $(dx,dy)$ transform as identical column lists under rotations. Switch to a stretched basis where the new axis is twice as long: displacement components halve, whereas gradient components double. They are distinct geometric types that only coincide numerically when the metric is the identity matrix.</p>` },
    definition: { html: S`<p>A covector $\alpha$ on a vector space $V$ is a linear map $\alpha:V\to\mathbb R$ (or $\mathbb C$). A covariant rank-two tensor $T$ is a bilinear map $T:V\times V\to\mathbb R$ with components $T_{ij}=T(e_i,e_j)$. Under a passive basis change $e'=eP$ with invertible $P$, vector components transform as $v'=P^{-1}v$, covector components as $\alpha'=\alpha P$, and covariant rank-two components as $T'=P^TTP$, leaving contractions invariant.</p>` },
    formalDefinitions: [
      { term: 'Passive Basis Transformation', symbol: S`v'=P^{-1}v,\;\alpha'=\alpha P,\;T'=P^TTP`, definition: S`For $e'=eP$ with invertible $P$, upper-index (contravariant) and lower-index (covariant) components transform oppositely so scalar evaluations $\alpha v$ and $v^TTw$ stay unchanged.` },
      { term: 'Metric Tensor', symbol: S`g_{ij}=e_i\cdot e_j`, definition: S`Symmetric bilinear form defining lengths and inner products in the basis $\{e_i\}$. Maps vectors to covectors via $v_i=g_{ij}v^j$; reduces to $\delta_{ij}$ only in orthonormal Euclidean bases.` }
    ],
    stuckGuide: { html: S`<ol><li>Distinguish vectors (upper indices, displacements/velocities) from covectors (lower indices, gradients/differentials).</li><li>Write the change-of-basis matrix $P$ explicitly from $e'=eP$.</li><li>Transform every contracted index pair oppositely so the scalar value stays invariant.</li><li>Check whether the basis is orthonormal before equating upper and lower numerical components.</li></ol>` },
    selfStudyGuide: {
      title: 'Tensors Study Notes',
      intro: 'Define tensors by linearity and transformation law rather than by arrays of numbers.',
      cards: [
        { title: 'Core Task', content: S`Separate geometric objects from coordinate arrays, compute invariant contractions, and apply the correct transformation law under passive basis changes.` },
        { title: 'Method', content: S`For $e'=eP$, replace $v$ with $P^{-1}v$, $\alpha$ with $\alpha P$, and $T$ with $P^TTP$. Verify invariance by computing $\alpha'v'$ and $(v')^TT'w'$ explicitly.` },
        { title: 'Contrasting / Limiting Case', content: S`For an orthogonal rotation matrix $R$ ($R^{-1}=R^T$), vectors and covector columns obey identical formulas ($R^Tv$), explaining why introductory vector calculus blurs them.` },
        { title: 'When This Method Fails', content: S`Partial derivatives $\partial_i v^j$ of vector components fail to transform as a tensor under nonlinear coordinate changes (e.g., polar coordinates) because basis vectors vary from point to point; a covariant derivative is required.` }
      ]
    },
    universityWalkthrough: {
      title: 'Testing Invariance Under Non-Orthogonal Scaling',
      intro: 'Confirm directly why a matrix array must transform as a tensor to represent a physical response.',
      sections: [
        { title: 'Core Argument', content: S`A bilinear map $T(v,w)$ produces a physical scalar independent of coordinates. Writing $v=e\mathbf v=e'\mathbf v'$ with $e'=eP$ enforces $\mathbf v'=P^{-1}\mathbf v$. Requiring $(\mathbf v')^T T' \mathbf w'=\mathbf v^T T \mathbf w$ for all inputs forces $T'=P^TTP$.` },
        { title: 'Worked Transfer Chain', content: S`In a basis stretched by $P=\operatorname{diag}(3,1)$, a displacement $(3,2)$ has new components $v'=(1,2)$. The differential $df=2\,dx+5\,dy$ has new covector row $\alpha'=(2,5)P=(6,5)$. The evaluation gives $\alpha'v'=6(1)+5(2)=16$, matching $\alpha v=2(3)+5(2)=16$.` },
        { title: 'Check for Understanding', content: S`If someone mistakenly transformed $\alpha$ with $P^{-1}$ instead of $P$, the product would yield $(2/3)(1)+5(2)=32/3\ne 16$, violating geometric invariance.` }
      ]
    },
    cliffhanger: {
      question: 'When the metric tensor varies from point to point in curved spacetime, how does it measure proper lengths and durations?',
      targetModuleId: 'landau-gravity',
      targetTopicId: 'gravity-metric',
      label: 'Open Spacetime Metric'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`Under a passive basis change $e'=eP$ with $P=2I$ (new basis vectors are twice as long), how do the components of a displacement vector $v$ and a covector $\alpha$ change?`,
        options: [
          S`$v'=v/2$ and $\alpha'=2\alpha$.`,
          S`$v'=2v$ and $\alpha'=\alpha/2$.`,
          S`$v'=2v$ and $\alpha'=2\alpha$.`,
          S`$v'=v/2$ and $\alpha'=\alpha/2$.`
        ],
        correctIndex: 0,
        hint: S`<p>Maintain the scalar invariance $\alpha'v'=\alpha v$ and $e'v'=ev$.</p>`,
        correctExplanation: S`With $P=2I$, $v'=P^{-1}v=v/2$ and $\alpha'=\alpha P=2\alpha$, keeping both the geometric vector and scalar contraction invariant.`,
        wrongExplanations: {
          1: 'Doubling the basis vector halves the required component count for a fixed vector.',
          2: S`Both doubling would multiply $\alpha v$ by 4, breaking invariance.`,
          3: S`Both halving would divide $\alpha v$ by 4, breaking invariance.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`For a passive basis scaling $P=\operatorname{diag}(2,1)$, a covariant matrix has entry $T_{11}=3$. Enter the transformed entry $T'_{11}$ from $T'=P^TTP$.`,
        accept: [12],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Multiply $T_{11}$ by the first diagonal entry of $P$ twice.</p>`,
        explanation: S`$T'_{11}=P_{11}T_{11}P_{11}=2\cdot 3\cdot 2=12$.`,
        solution: S`$T'_{11}=(2)(3)(2)=12$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You work in plane polar coordinates $(r,\theta)$ and want to check whether the divergence of a vector field equals $\partial v^r/\partial r+\partial v^\theta/\partial\theta$.`,
        options: [
          'Reject the naive partial-derivative sum and include metric/basis-change terms from the covariant derivative',
          'Keep the naive sum because it matches Cartesian coordinates',
          S`Multiply the sum by $r^2$ without differentiating the basis vectors`,
          S`Replace $v^\theta$ by $-v^\theta$`
        ],
        correctIndex: 0,
        explanation: S`Polar basis vectors rotate with $\theta$ and vary in length, so ordinary partial derivatives fail to transform as a tensor; the covariant divergence is $\frac{1}{r}\partial_r(rv^r)+\partial_\theta v^\theta$.`,
        wrongExplanations: {
          1: 'The naive Cartesian formula holds only for constant-basis coordinates.',
          2: 'An arbitrary factor does not restore tensor transformation properties.',
          3: 'Sign reversal does not supply the missing metric connection term.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Verify invariance of $T(v,w)$ for $T=\operatorname{diag}(1,4)$, $v=(2,1)$, $w=(3,2)$ under $P=\operatorname{diag}(2,1)$.`,
        steps: [
          { given: S`Original contraction: $v^TTw=1(2)(3)+4(1)(2)=6+8=14$.` },
          { given: S`Transformed vectors: $v'=P^{-1}v=(1,1)$ and $w'=P^{-1}w=(3/2,2)$.` },
          { prompt: S`Enter the transformed component $T'_{11}$ of $T'=P^TTP$.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$T'_{11}=2^2\cdot 1=4$, while $T'_{22}=1^2\cdot 4=4$.`, wrongHint: S`Compute $P_{11}^2 T_{11}$.` },
          { prompt: S`Enter the invariant contraction $(v')^TT'w'$.`, accept: [14], tolerance: 0, placeholder: 'Number', explanation: S`$4(1)(3/2)+4(1)(2)=6+8=14$, matching the original scalar.`, wrongHint: S`Compute $4(1)(1.5)+4(1)(2)$.` }
        ],
        completionMessage: S`Scalar invariance confirmed: both bases yield $T(v,w)=14$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to transform a bilinear form $T(v,w)$ under a new basis $e'=eP$.`,
        steps: [
          { content: S`Express the new basis matrix $P$ by reading its columns from $e'=eP$.` },
          { content: S`Transform vector components contravariantly via $v'=P^{-1}v$ and $w'=P^{-1}w$.` },
          { content: S`Transform covariant tensor components via $T'=P^TTP$.` },
          { content: S`Verify geometric invariance by checking $(v')^TT'w'=v^TTw$.` }
        ],
        explanation: S`Consistent opposing transformations on basis vectors, components, and tensor entries preserve every scalar contraction.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is a covector?`, back: S`A linear map taking a vector to a scalar (for example, the differential $df$ of a smooth scalar field).` },
      { type: 'why', front: S`Why do vectors and covectors share identical numerical components in an orthonormal Cartesian basis?`, back: S`Because the metric matrix $g_{ij}=\delta_{ij}$ is the identity and rotation matrices satisfy $R^{-1}=R^T$.` },
      { type: 'how', front: S`How do you check if a transformation preserves the scalar contraction $\alpha v$?`, back: S`Multiply the transformed row $\alpha'=\alpha P$ by the transformed column $v'=P^{-1}v$ and confirm $PP^{-1}=I$ cancels.` }
    ]
  });

  applyEnrichment('landau-math', 'differential-equations', {
    hook: { html: S`<p>A student solves the coupled oscillator $M\ddot{\mathbf x}+K\mathbf x=0$ with unequal masses by finding eigenvalues of $K$ alone. The resulting frequencies fail to match the physical system because diagonalizing $K$ ignores the inertia weights encoded in $M$. Normal modes satisfy the generalized eigenproblem $Kv=\omega^2Mv$.</p>` },
    definition: { html: S`<p>A second-order linear homogeneous ODE with constant coefficients, $\ddot x+\omega^2 x=0$ ($\omega>0$), has general real solution $x(t)=A\cos(\omega t)+B\sin(\omega t)$ uniquely selected by one initial pair $(x(0),\dot x(0))$. For coupled conservative systems $M\ddot{\mathbf x}+K\mathbf x=0$ with symmetric positive-definite $M$ and symmetric $K$, normal modes satisfy $Kv=\omega^2Mv$.</p>` },
    formalDefinitions: [
      { term: 'Generalized Normal-Mode Problem', symbol: S`Kv=\omega^2 Mv`, definition: S`Determines squared angular frequencies $\omega^2$ and relative-motion patterns $v$ for $M\ddot{\mathbf x}+K\mathbf x=0$. Requires $\det(K-\omega^2 M)=0$.` },
      { term: 'Superposition Principle', symbol: S`\mathcal L[c_1x_1+c_2x_2]=0`, definition: S`Holds for homogeneous linear differential operators $\mathcal L$. For forced equations $\mathcal L[x]=f(t)$, add one particular solution to the homogeneous family.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify whether the equation is linear, homogeneous or forced, and constant-coefficient.</li><li>Check units of coefficients (for $\ddot x+\omega^2 x=0$, $\omega^2$ has units $\mathrm{s}^{-2}$).</li><li>Solve the characteristic or generalized eigenproblem for the homogeneous family, adding a particular solution if forced.</li><li>Apply initial or boundary conditions last and substitute the result back into the ODE.</li></ol>` },
    selfStudyGuide: {
      title: 'Differential Equations Study Notes',
      intro: 'Match the algebraic trial and condition count to the order and type of the differential equation.',
      cards: [
        { title: 'Core Task', content: S`Solve linear oscillator equations with initial data, decouple symmetric coupled systems via normal modes, and construct particular solutions for forcing (including resonance).` },
        { title: 'Method', content: S`For $\ddot x+\omega^2 x=0$, use $x(t)=A\cos(\omega t)+B\sin(\omega t)$ and solve for $A,B$ from $x(0),\dot x(0)$. For forced equations, test a trial of the forcing form; multiply by $t$ if it solves the homogeneous equation.` },
        { title: 'Contrasting / Limiting Case', content: S`For an initial-value problem on $\ddot x+\omega^2 x=0$, $(x(0),\dot x(0))$ yields a unique solution for every $\omega>0$. For a boundary-value problem $x(0)=x(\pi)=0$, nonzero solutions exist only at integer $\omega=n$.` },
        { title: 'When This Method Fails', content: S`Superposition fails for nonlinear equations (e.g. $\ddot x+\sin x=0$). Ignoring $M$ in $M\ddot{\mathbf x}+K\mathbf x=0$ fails whenever $M$ is not proportional to the identity matrix. Using a plain sinusoidal trial fails at exact resonance.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why Resonance Needs a Secular Factor t',
      intro: 'See why the standard trial collapses when driving frequency matches natural frequency.',
      sections: [
        { title: 'Core Argument', content: S`In $\ddot x+\omega_0^2 x=\cos(\omega t)$ with $\omega\ne\omega_0$, substituting $x_p=C\cos(\omega t)$ yields $C(\omega_0^2-\omega^2)=1$, giving $C=1/(\omega_0^2-\omega^2)$. As $\omega\to\omega_0$, the denominator vanishes because $\cos(\omega_0 t)$ already lies in the kernel of $d^2/dt^2+\omega_0^2$.` },
        { title: 'Worked Transfer Chain', content: S`At $\omega=\omega_0$, try $x_p=Ct\sin(\omega_0 t)$. Differentiating twice gives $\ddot x_p+\omega_0^2 x_p=2C\omega_0\cos(\omega_0 t)$. Matching the forcing sets $C=1/(2\omega_0)$, so amplitude grows linearly in time until damping or nonlinearity invalidates the linear model.` },
        { title: 'Check for Understanding', content: S`Check units: if $\cos(\omega_0 t)$ represents acceleration ($\mathrm{m/s^2}$), then $t/(2\omega_0)$ has units $\mathrm{s}/(\mathrm{s}^{-1})=\mathrm{s}^2$, matching the displacement amplitude once multiplied by $\mathrm{m/s^2}$.` }
      ]
    },
    cliffhanger: {
      question: 'When a smooth nonlinear potential replaces an ideal spring, how does local curvature at an equilibrium determine the small-oscillation frequency?',
      targetModuleId: 'landau-mechanics',
      targetTopicId: 'mechanics-oscillations',
      label: 'Open Oscillations and Stability'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`For the undamped forced oscillator $\ddot x+4x=\cos(2t)$, why does the trial $x_p(t)=C\cos(2t)$ fail?`,
        options: [
          S`Because $\cos(2t)$ is already a homogeneous solution, so $(\frac{d^2}{dt^2}+4)[C\cos(2t)]=0$ identically.`,
          S`Because the equation is nonlinear.`,
          S`Because $\omega=2$ has the wrong sign.`,
          S`Because homogeneous solutions never apply to forced equations.`
        ],
        correctIndex: 0,
        hint: S`<p>Substitute $C\cos(2t)$ directly into the left-hand side.</p>`,
        correctExplanation: S`The differential operator annihilates $\cos(2t)$, leaving $0=\cos(2t)$ with no solution for $C$; a secular trial $Ct\sin(2t)$ is required.`,
        wrongExplanations: {
          1: 'The equation is linear with constant coefficients.',
          2: S`The sign of $\omega$ does not affect $\cos(2t)$ since cosine is even.`,
          3: 'A forced linear solution is always the sum of a particular solution and the homogeneous family.'
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`For $\ddot x+9x=0$ with $x(0)=2$ and $\dot x(0)=6$, find the coefficient $B$ in $x(t)=A\cos(3t)+B\sin(3t)$.`,
        accept: [2],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Differentiate $x(t)$ and evaluate at $t=0$ to find $3B=\dot x(0)$.</p>`,
        explanation: S`$\dot x(0)=3B=6$, so $B=2$.`,
        solution: S`$3B=6 \implies B=2$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You model two carts of unequal masses $m_1=1\,\mathrm{kg}$ and $m_2=4\,\mathrm{kg}$ connected by ideal springs: $M\ddot{\mathbf x}+K\mathbf x=0$.`,
        options: [
          S`Solve the generalized eigenvalue problem $\det(K-\omega^2 M)=0$`,
          S`Solve $\det(K-\omega^2 I)=0$ ignoring the unequal masses`,
          S`Assume both carts oscillate at the single frequency $\sqrt{k/m_1}$`,
          S`Drop the second derivative and solve $K\mathbf x=0$`
        ],
        correctIndex: 0,
        explanation: S`Unequal masses make $M$ non-scalar, so exact normal modes require the generalized eigenproblem $Kv=\omega^2 Mv$.`,
        wrongExplanations: {
          1: S`Ignoring $M$ treats both masses as equal to $1$ and produces incorrect frequencies and mode shapes.`,
          2: 'Coupled two-mass systems possess two mode frequencies involving both masses.',
          3: S`Setting $\ddot{\mathbf x}=0$ yields only static equilibrium.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Solve $\ddot x+16x=0$ with $x(0)=5$ and $\dot x(0)=8$.`,
        steps: [
          { given: S`Match $\omega^2=16$, so $\omega=4$ and $x(t)=A\cos(4t)+B\sin(4t)$.` },
          { given: S`Position initial data gives $A=x(0)=5$.` },
          { prompt: S`From $\dot x(0)=4B=8$, enter $B$.`, accept: [2], tolerance: 0, placeholder: 'Number', explanation: S`$B=8/4=2$.`, wrongHint: S`Divide $\dot x(0)$ by $\omega=4$.` },
          { prompt: S`Enter the amplitude $\sqrt{A^2+B^2}$ squared, i.e., $A^2+B^2$.`, accept: [29], tolerance: 0, placeholder: 'Number', explanation: S`$5^2+2^2=25+4=29$.`, wrongHint: 'Sum the squares of A and B.' }
        ],
        completionMessage: S`$x(t)=5\cos(4t)+2\sin(4t)$ with squared amplitude $29$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to solve a constant-coefficient forced oscillator $\ddot x+\omega_0^2 x=F_0\cos(\omega t)$ ($\omega\ne\omega_0$) with given initial data.`,
        steps: [
          { content: S`Solve the homogeneous equation to obtain $x_h(t)=A\cos(\omega_0 t)+B\sin(\omega_0 t)$.` },
          { content: S`Substitute the particular trial $x_p(t)=C\cos(\omega t)$ to determine $C=F_0/(\omega_0^2-\omega^2)$.` },
          { content: S`Form the general solution $x(t)=x_h(t)+x_p(t)$.` },
          { content: S`Impose $x(0)$ and $\dot x(0)$ on the full sum $x(t)$ (not on $x_h$ alone) to fix $A$ and $B$.` }
        ],
        explanation: S`Initial conditions apply to the complete solution $x_h+x_p$, because $x_p(0)$ is generally nonzero.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What distinguishes a normal mode from motion of a single coordinate?`, back: S`A normal mode is a collective pattern $v$ in which all coordinates oscillate coherently at one frequency $\omega$, solving $Kv=\omega^2Mv$.` },
      { type: 'why', front: S`Why does adding two solutions fail for nonlinear differential equations?`, back: S`Nonlinear terms introduce cross products (e.g. $x_1x_2$) that prevent $\mathcal L[x_1+x_2]=\mathcal L[x_1]+\mathcal L[x_2]$.` },
      { type: 'how', front: S`How do you handle exact resonance in $\ddot x+\omega_0^2 x=\cos(\omega_0 t)$?`, back: S`Multiply the standard sinusoidal trial by $t$ (trying $Ct\sin(\omega_0 t)$) and substitute directly to determine $C$.` }
    ]
  });

  applyEnrichment('landau-math', 'fourier-analysis', {
    hook: { html: S`<p>Approximate a periodic square wave with a thousand smooth sine waves. At every point away from the jump, the error shrinks toward zero; yet right next to the discontinuity, a stubborn overshoot persists near 9% of the jump height (the Gibbs phenomenon). Mean-square convergence does not force uniform pointwise agreement across a jump.</p>` },
    definition: { html: S`<p>For a periodic integrable function $f$ on $[-\pi,\pi]$, the Fourier series is $f(x)\sim \frac{a_0}{2}+\sum_{n=1}^\infty (a_n\cos nx+b_n\sin nx)$, with $a_n=\frac1\pi\int_{-\pi}^\pi f(x)\cos(nx)\,dx$ and $b_n=\frac1\pi\int_{-\pi}^\pi f(x)\sin(nx)\,dx$. For an integrable function on $\mathbb R$, the Fourier transform convention $\widehat f(k)=\int_{-\infty}^\infty f(x)e^{-ikx}\,dx$ has inverse $f(x)=\frac{1}{2\pi}\int_{-\infty}^\infty \widehat f(k)e^{ikx}\,dk$ under standard inversion hypotheses.</p>` },
    formalDefinitions: [
      { term: 'Orthogonality Projection', symbol: S`\int_{-\pi}^\pi \cos(nx)\cos(mx)\,dx=\pi\delta_{nm}\;(n,m\ge 1)`, definition: S`Distinct integer-frequency sines and cosines are mutually orthogonal on $[-\pi,\pi]$, isolating each coefficient independently via integration.` },
      { term: 'Parseval Identity (Periodic)', symbol: S`\frac1\pi\int_{-\pi}^\pi |f(x)|^2\,dx=\frac{a_0^2}{2}+\sum_{n=1}^\infty(a_n^2+b_n^2)`, definition: S`Links total signal energy in position space to summed squared mode amplitudes in frequency space for square-integrable $f$.` }
    ],
    stuckGuide: { html: S`<ol><li>State the interval and normalization convention (where $2\pi$ or $1/2$ sits) before integrating.</li><li>Check even/odd symmetry on a symmetric interval to zero out half the coefficients immediately.</li><li>Integrate against the target basis mode using orthogonality.</li><li>At any jump discontinuity, evaluate the midpoint of the left and right limits.</li></ol>` },
    selfStudyGuide: {
      title: 'Fourier Analysis Study Notes',
      intro: 'Treat Fourier series and transforms as orthogonal projections with explicit convergence norms.',
      cards: [
        { title: 'Core Task', content: S`Compute Fourier coefficients using parity and orthogonality, evaluate series at jumps, and transform localized profiles into wavenumber space.` },
        { title: 'Method', content: S`Inspect symmetry first ($f$ even $\Rightarrow b_n=0$; $f$ odd $\Rightarrow a_n=0$ including $a_0$). For transforms, match the stated sign of $e^{\pm ikx}$ and $2\pi$ prefactor before inverting.` },
        { title: 'Contrasting / Limiting Case', content: S`A pure sinusoid $f(x)=3\cos(2x)$ has only $a_2=3$. A narrower spatial profile $e^{-a|x|}$ (larger $a$) produces a broader transform $2a/(a^2+k^2)$.` },
        { title: 'When This Method Fails', content: S`Term-by-term differentiation fails at jumps where coefficients decay only like $1/n$ (multiplying by $n$ destroys convergence). Nonlinear terms couple modes so Fourier amplitudes do not evolve independently.` }
      ]
    },
    universityWalkthrough: {
      title: 'Symmetry, Decay Rate, and Localization',
      intro: 'Connect smoothness in space to coefficient decay in frequency space.',
      sections: [
        { title: 'Core Argument', content: S`Integrating $a_n$ by parts pulls out a factor of $1/n$ per continuous derivative. A discontinuous square wave decays as $O(1/n)$; a continuous triangle wave with a discontinuous slope decays as $O(1/n^2)$.` },
        { title: 'Worked Transfer Chain', content: S`For $f(x)=e^{-a|x|}$ ($a>0$), the width scales as $1/a$. Its transform $\widehat f(k)=2a/(a^2+k^2)$ drops to half its peak at $k=a$. Multiplying the two widths yields $(1/a)(a)=1$, independent of $a$, illustrating the Fourier uncertainty trade-off.` },
        { title: 'Check for Understanding', content: S`If $x$ is measured in meters and $f$ in volts, then $k$ has units $\mathrm{m}^{-1}$ and $\widehat f(k)$ has units $\mathrm{V\cdot m}$. The product $\widehat f(k)\,dk$ recovers volts.` }
      ]
    },
    cliffhanger: {
      question: 'When a spatial profile evolves under the heat equation on a finite rod, why do higher Fourier modes vanish far more rapidly than lower modes?',
      targetModuleId: 'landau-math',
      targetTopicId: 'pde-green-functions',
      label: 'Open PDEs and Green Functions'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`A piecewise smooth $2\pi$-periodic function has left limit $2$ and right limit $6$ at $x=x_0$. To what value does its Fourier series converge at $x_0$?`,
        options: [S`$4$`, S`$2$`, S`$6$`, S`$0$`],
        correctIndex: 0,
        hint: S`<p>At a jump discontinuity, a Fourier series averages the one-sided limits.</p>`,
        correctExplanation: S`The Dirichlet convergence theorem gives $\tfrac12(f(x_0^-)+f(x_0^+))=\tfrac12(2+6)=4$.`,
        wrongExplanations: {
          1: 'It does not pick the left limit alone.',
          2: 'It does not pick the right limit alone.',
          3: 'Zero occurs only when the left and right limits are exact negatives of each other.'
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`Using $\widehat f(k)=\int_{-\infty}^\infty e^{-a|x|}e^{-ikx}\,dx=\frac{2a}{a^2+k^2}$, enter $\widehat f(0)$ when $a=4$.`,
        accept: [0.5, '1/2'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.5 or 1/2',
        hint: S`<p>Substitute $k=0$ and $a=4$ into $2a/(a^2+k^2)$.</p>`,
        explanation: S`$\widehat f(0)=2/a=2/4=1/2$, which equals the total area under $e^{-4|x|}$.`,
        solution: S`$\widehat f(0)=2(4)/16=1/2$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need the cosine coefficients $a_n$ ($n\ge 0$) of the odd periodic function $f(x)=x^3$ on $[-\pi,\pi]$.`,
        options: [
          S`Invoke parity: $x^3\cos(nx)$ is odd on a symmetric interval, so every $a_n=0$ immediately`,
          S`Integrate by parts three times for each $a_n$`,
          S`Take the Fourier transform on $(-\infty,\infty)$`,
          'Differentiate the series term by term before integrating'
        ],
        correctIndex: 0,
        explanation: S`Checking parity before integrating eliminates all cosine integrals (including $a_0$) with zero algebra.`,
        wrongExplanations: {
          1: 'Repeated integration by parts yields 0 after lengthy unnecessary work.',
          2: S`The problem asks for periodic Fourier series coefficients on $[-\pi,\pi]$, not a transform on the whole line.`,
          3: 'Differentiating changes the function and breaks parity tracking.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Compute $a_0$ and the constant mean term $a_0/2$ for $f(x)=x^2$ on $[-\pi,\pi]$ divided by $\pi^2$, i.e. $g(x)=(x/\pi)^2$.`,
        steps: [
          { given: S`$g(x)=(x/\pi)^2$ is even, so all sine coefficients $b_n=0$.` },
          { given: S`$a_0=\frac1\pi\int_{-\pi}^\pi (x/\pi)^2\,dx=\frac{2}{\pi^3}\int_0^\pi x^2\,dx$.` },
          { prompt: S`Evaluate $\frac{2}{\pi^3}\cdot\frac{\pi^3}{3}$ to enter $a_0$ as a fraction.`, accept: ['2/3'], tolerance: 1e-6, placeholder: 'e.g. 2/3', explanation: S`$a_0=2/3$.`, wrongHint: S`The $\pi^3$ factors cancel cleanly.` },
          { prompt: S`Enter the series constant term $a_0/2$ as a fraction.`, accept: ['1/3'], tolerance: 1e-6, placeholder: 'e.g. 1/3', explanation: S`The average value of $(x/\pi)^2$ on $[-\pi,\pi]$ is $a_0/2=1/3$.`, wrongHint: S`Divide $a_0$ by 2.` }
        ],
        completionMessage: S`Mean value verified: $a_0/2=1/3$ matches the average of $(x/\pi)^2$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the Fourier series of a periodic function on $[-\pi,\pi]$.`,
        steps: [
          { content: S`Verify the normalization convention ($a_0/2$ versus $a_0$) and check whether $f$ is even or odd.` },
          { content: S`Zero out the vanishing family (sine terms for even $f$; cosine terms and $a_0$ for odd $f$).` },
          { content: S`Compute the remaining projection integrals against $\cos(nx)$ or $\sin(nx)$ divided by $\pi$.` },
          { content: S`Check convergence behavior at interior points and use the midpoint of one-sided limits at any jump.` }
        ],
        explanation: S`Symmetry checks eliminate redundant work, and jump checks protect pointwise claims.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the geometric role of the Fourier coefficient integral?`, back: S`It is an orthogonal inner-product projection isolating the amplitude of one basis mode over the period.` },
      { type: 'why', front: S`Why does differentiating a Fourier series term by term require extra smoothness?`, back: S`Differentiating multiplies mode $n$ by $n$, which can destroy convergence if the original coefficients decay only as $O(1/n)$.` },
      { type: 'how', front: S`How do you determine the Fourier series value at a jump discontinuity?`, back: S`Average the left-hand and right-hand limits of the periodic extension at the jump.` }
    ]
  });

  applyEnrichment('landau-math', 'pde-green-functions', {
    hook: { html: S`<p>Two identical metal rods obey the exact same heat equation $u_t=\kappa u_{xx}$ and start with the exact same temperature profile. One rod has ends held at zero temperature; the other has insulated ends. Their spatial modes change completely from $\sin(n\pi x/L)$ to $\cos(n\pi x/L)$, and one rod cools to zero while the other relaxes to a nonzero constant average. The boundary conditions belong to the operator definition itself.</p>` },
    definition: { html: S`<p>A linear boundary-value problem specifies both a PDE (or ODE operator $\mathcal L$) on a domain $\Omega$ and boundary conditions on $\partial\Omega$. A Green function $G(x,\xi)$ solves $\mathcal L_x G(x,\xi)=\delta(x-\xi)$ subject to the associated homogeneous boundary conditions. When $\mathcal L$ is invertible, the forced solution is $u(x)=\int_\Omega G(x,\xi)f(\xi)\,d\xi$.</p>` },
    formalDefinitions: [
      { term: 'Dirac Delta Distribution', symbol: S`\int \delta(x-\xi)\varphi(x)\,dx=\varphi(\xi)`, definition: S`Defined by its sifting action on smooth test functions $\varphi$. For $-G_{xx}=\delta(x-\xi)$, integrating across $\xi$ enforces the slope jump $G_x(\xi^-)-G_x(\xi^+)=1$.` },
      { term: 'Heat Mode Decay Factor', symbol: S`\exp[-\kappa(n\pi/L)^2 t]`, definition: S`Time evolution of the $n$-th Dirichlet mode $\sin(n\pi x/L)$ on $(0,L)$ with constant diffusivity $\kappa>0$ (units $\mathrm{m^2/s}$).` }
    ],
    stuckGuide: { html: S`<ol><li>Specify the domain, operator sign convention, and boundary conditions before picking basis modes.</li><li>For a 1D Green function, solve the homogeneous equation separately on $x<\xi$ and $x>\xi$ using each side's boundary condition.</li><li>Impose continuity of $G$ at $x=\xi$ and the exact derivative jump dictated by integrating across $\delta(x-\xi)$.</li><li>Check symmetry (if self-adjoint), boundary values, and the sign of the response to a positive point source.</li></ol>` },
    selfStudyGuide: {
      title: 'PDEs and Green Functions Study Notes',
      intro: 'Pair every differential operator with its boundary conditions and verify the derivative jump sign.',
      cards: [
        { title: 'Core Task', content: S`Evolve eigenmodes of linear PDEs, construct 1D Green functions from homogeneous pieces and jump matching, and superpose responses against distributed sources.` },
        { title: 'Method', content: S`For $-G''=\delta(x-\xi)$: solve $G''=0$ on both sides, impose boundary conditions, match $G(\xi^-)=G(\xi^+)$, and enforce $G'(\xi^-)-G'(\xi^+)=1$.` },
        { title: 'Contrasting / Limiting Case', content: S`Dirichlet ends ($u(0)=u(L)=0$) select $\sin(n\pi x/L)$ with strictly positive eigenvalues $(n\pi/L)^2$, ensuring invertibility. Neumann ends ($u'(0)=u'(L)=0$) admit the constant mode $n=0$.` },
        { title: 'When This Method Fails', content: S`A standard Green function fails to exist for $-u''=f$ with pure Neumann boundary conditions because constants lie in the nullspace; a compatibility condition $\int f=0$ and modified Green function are required.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why the Slope Jumps by 1 Across a Point Source',
      intro: S`Derive the exact matching condition for $-G_{xx}=\delta(x-\xi)$ by local integration.`,
      sections: [
        { title: 'Core Argument', content: S`Integrate $-G_{xx}=\delta(x-\xi)$ over $[\xi-\epsilon,\xi+\epsilon]$: $-[G_x(\xi+\epsilon)-G_x(\xi-\epsilon)]=1$. Letting $\epsilon\to 0^+$ yields $G_x(\xi^-)-G_x(\xi^+)=1$. If $G$ jumped discontinuously at $\xi$, $G_{xx}$ would contain a $\delta'$ singularity absent from the right-hand side.` },
        { title: 'Worked Transfer Chain', content: S`For $-G_{xx}=\delta(x-\xi)$ on $(0,1)$ with $G(0)=G(1)=0$, $G=x(1-\xi)$ for $x\le\xi$ and $\xi(1-x)$ for $x\ge\xi$. Physically, a unit downward point load on a pinned string creates a tent peak of height $\xi(1-\xi)$ at the load, highest at $\xi=1/2$ where $G(1/2,1/2)=1/4$.` },
        { title: 'Check for Understanding', content: S`If the operator sign flips to $+G_{xx}=\delta(x-\xi)$, the jump becomes $G_x(\xi^+)-G_x(\xi^-)=1$, reversing the sign of the entire Green function.` }
      ]
    },
    cliffhanger: {
      question: 'When the wave equation replaces the heat equation, how do space and time derivatives combine to carry electromagnetic energy at constant speed?',
      targetModuleId: 'landau-fields-relativity',
      targetTopicId: 'maxwell-waves',
      label: 'Open Maxwell Waves'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`For $-u''=f(x)$ on $0< x<1$ with insulated (Neumann) boundary conditions $u'(0)=u'(1)=0$, why does a standard Green function fail to exist?`,
        options: [
          'Constant functions satisfy both the homogeneous PDE and boundary conditions, creating a nontrivial nullspace.',
          S`The Dirac delta distribution cannot be integrated over $[0,1]$.`,
          S`Neumann conditions force $u(x)=0$ identically.`,
          'The equation is nonlinear.'
        ],
        correctIndex: 0,
        hint: S`<p>Test $u(x)=C$ in both $-u''=0$ and $u'(0)=u'(1)=0$, and integrate $-u''=f$ from $0$ to $1$.</p>`,
        correctExplanation: S`Integrating $-u''=f$ gives $0=u'(0)-u'(1)=\int_0^1 f\,dx$, so no solution exists for a single point source $\delta(x-\xi)$ whose integral is $1$.`,
        wrongExplanations: {
          1: S`The delta integrates to $1$ on $[0,1]$; that nonzero integral violates the Neumann compatibility condition.`,
          2: 'Neumann conditions fix the slope, leaving an arbitrary additive constant.',
          3: S`$-u''=f$ is linear.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`For $-G_{xx}=\delta(x-\xi)$ on $(0,1)$ with $G(0)=G(1)=0$, evaluate the peak value $G(1/2,1/2)$.`,
        accept: [0.25, '1/4'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.25 or 1/4',
        hint: S`<p>Use $G(x,\xi)=x(1-\xi)$ for $x\le\xi$.</p>`,
        explanation: S`$G(1/2,1/2)=(1/2)(1-1/2)=1/4$.`,
        solution: S`$G(1/2,1/2)=1/4$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need to solve $u_t=u_{xx}$ on $0< x< L$ with insulated ends ($u_x(0,t)=u_x(L,t)=0$) and a smooth initial temperature profile.`,
        options: [
          S`Expand the initial profile in cosine modes $\cos(n\pi x/L)$ including $n=0$`,
          S`Expand the initial profile in sine modes $\sin(n\pi x/L)$`,
          'Set the constant term to zero automatically',
          S`Construct a Green function for $-u''=\delta$`
        ],
        correctIndex: 0,
        explanation: S`Zero-derivative boundary conditions select cosine modes, including the constant $n=0$ mode that conserves total heat.`,
        wrongExplanations: {
          1: 'Sine modes vanish at the ends (Dirichlet) and have nonzero slope there.',
          2: S`With insulated ends, the spatial mean temperature ($n=0$ mode) stays constant rather than decaying to zero.`,
          3: 'That solves a steady Poisson problem with Dirichlet ends, not time-dependent diffusion with insulated ends.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Compute the derivative jump and midpoint value for $-G_{xx}=\delta(x-1/2)$ on $(0,1)$ with $G(0)=G(1)=0$.`,
        steps: [
          { given: S`On $x<1/2$, $G=Ax$; on $x>1/2$, $G=B(1-x)$.` },
          { given: S`Continuity at $x=1/2$ gives $A/2=B/2$, so $A=B$.` },
          { prompt: S`From $G_x(1/2^-)-G_x(1/2^+)=A-(-B)=1$, enter $A$.`, accept: [0.5, '1/2'], tolerance: 1e-6, placeholder: 'e.g. 0.5 or 1/2', explanation: S`$2A=1\implies A=B=1/2$.`, wrongHint: S`Solve $A+B=1$ with $A=B$.` },
          { prompt: S`Enter the height $G(1/2,1/2)=A(1/2)$.`, accept: [0.25, '1/4'], tolerance: 1e-6, placeholder: 'e.g. 0.25 or 1/4', explanation: S`$G(1/2,1/2)=(1/2)(1/2)=1/4$.`, wrongHint: S`Multiply $A$ by $1/2$.` }
        ],
        completionMessage: S`Tent Green function verified: slope jump $1$ and peak height $1/4$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to construct a 1D Green function for $-G_{xx}=\delta(x-\xi)$ on $(0,L)$ with $G(0)=G(L)=0$.`,
        steps: [
          { content: S`Solve $G_{xx}=0$ separately on $0< x<\xi$ and $\xi< x< L$ using the two boundary conditions: $G=Ax$ and $G=B(L-x)$.` },
          { content: S`Impose continuity at $x=\xi$: $A\xi=B(L-\xi)$.` },
          { content: S`Integrate the PDE across $\xi$ to enforce the slope jump $G_x(\xi^-)-G_x(\xi^+)=A+B=1$.` },
          { content: S`Solve for $A=(L-\xi)/L$ and $B=\xi/L$, then verify symmetry $G(x,\xi)=G(\xi,x)$.` }
        ],
        explanation: S`Homogeneous pieces plus continuity and the exact delta slope jump determine $G$ uniquely.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What does a Green function $G(x,\xi)$ represent?`, back: S`The response of a specified linear operator and its boundary conditions to a unit point source $\delta(x-\xi)$ located at $\xi$.` },
      { type: 'why', front: S`Why do high-index heat modes $\sin(n\pi x/L)$ smooth out rapidly?`, back: S`Their decay rate scales as $\kappa(n\pi/L)^2$, growing quadratically with mode number $n$.` },
      { type: 'how', front: S`How do you check the sign of the slope jump for a second-order Green function?`, back: S`Integrate the PDE across $[\xi-\epsilon,\xi+\epsilon]$ and take $\epsilon\to 0^+$.` }
    ]
  });

  applyEnrichment('landau-math', 'variational-calculus', {
    // Note: topic.hook, 2 MCQs, and 2 FRs already exist; guard preserves them.
    definition: { html: S`<p>Given a sufficiently smooth integrand $L(x,y,y')$ on $[a,b]$, the functional $J[y]=\int_a^b L(x,y,y')\,dx$ is stationary at $y$ if $\delta J[y;\eta]=\left.\frac{d}{d\epsilon}J[y+\epsilon\eta]\right|_{\epsilon=0}=0$ for all admissible smooth variations $\eta$. Fixed endpoints yield the Euler-Lagrange equation $L_y-\frac{d}{dx}L_{y'}=0$; a free value $y(b)$ with fixed $b$ adds the natural boundary condition $L_{y'}(b)=0$.</p>` },
    formalDefinitions: [
      { term: 'Euler-Lagrange Equation', symbol: S`\frac{\partial L}{\partial y}-\frac{d}{dx}\left(\frac{\partial L}{\partial y'}\right)=0`, definition: S`Necessary interior condition for stationarity of $J[y]=\int_a^b L(x,y,y')\,dx$. Derivatives $L_y$ and $L_{y'}$ treat $y$ and $y'$ as independent arguments.` },
      { term: 'Natural Boundary Condition', symbol: S`\left.L_{y'}\right|_{x=b}=0`, definition: S`Required when $b$ is fixed, $y(b)$ is unconstrained, and no endpoint term appears in $J[y]$, forcing the boundary term $[L_{y'}\eta]_a^b$ to vanish.` }
    ],
    stuckGuide: { html: S`<ol><li>Specify the admissible path class and mark which endpoints are fixed versus free.</li><li>Write the perturbed path $y+\epsilon\eta$ and differentiate under the integral sign at $\epsilon=0$.</li><li>Integrate the $\eta'$ term by parts, keeping the boundary term $[L_{y'}\eta]_a^b$ visible.</li><li>Extract the interior Euler-Lagrange ODE and any natural boundary condition, then separately verify minimum/maximum status.</li></ol>` },
    selfStudyGuide: {
      title: 'Variational Calculus Study Notes',
      intro: 'Derive both interior equations and boundary terms from the same first variation.',
      cards: [
        { title: 'Core Task', content: S`Derive Euler-Lagrange equations and natural boundary conditions for functionals, include integral constraints via Lagrange multipliers, and test stationarity versus true extrema.` },
        { title: 'Method', content: S`Keep $y$ and $y'$ independent when computing $L_y$ and $L_{y'}$. For an integral constraint $\int g(y)\,dx=C$, replace $L$ with $\widetilde L=L+\lambda g$ before varying.` },
        { title: 'Contrasting / Limiting Case', content: S`For $J[y]=\int_0^1 (y')^2\,dx$ with $y(0)=0, y(1)=1$, the stationary line $y=x$ is a strict minimum because $J[x+\eta]=1+\int_0^1(\eta')^2\,dx\ge 1$. Negating the integrand makes $y=x$ a strict maximum.` },
        { title: 'When This Method Fails', content: S`Euler-Lagrange yields only candidates; it cannot distinguish minima, maxima, and saddles. Freeing an endpoint without checking $[L_{y'}\eta]_a^b$ misses the required natural boundary condition.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why Stationarity Does Not Guarantee a Minimum',
      intro: 'Track the second variation and endpoint terms explicitly.',
      sections: [
        { title: 'Core Argument', content: S`The first variation sets the linear term in $\epsilon$ to zero. For $J[y]=\int_0^1 (y')^2\,dx$, expanding $J[y+\epsilon\eta]$ gives a quadratic remainder $+\epsilon^2\int_0^1(\eta')^2\,dx\ge 0$, proving minimality. Flipping the sign gives $-\epsilon^2\int_0^1(\eta')^2\,dx\le 0$, proving maximality with the exact same Euler-Lagrange equation $y''=0$.` },
        { title: 'Worked Transfer Chain', content: S`In mechanics, $S[q]=\int_{t_0}^{t_1}(T-V)\,dt$ yields $m\ddot x=-V'(x)$. Over short times a free-particle or harmonic path may minimize $S$, while past a focal point (conjugate point) the action becomes merely a saddle point yet still obeys Newton's law.` },
        { title: 'Check for Understanding', content: S`For $J[y]=\int_0^1 (y'-2)^2\,dx$ with $y(0)=0$ and $y(1)$ free, the natural condition $2(y'(1)-2)=0$ selects $y(x)=2x$ and gives the global minimum $J=0$.` }
      ]
    },
    cliffhanger: {
      question: 'When the integrand becomes kinetic energy minus potential energy, how does stationary action reproduce Newton laws in arbitrary coordinates?',
      targetModuleId: 'landau-mechanics',
      targetTopicId: 'mechanics-lagrange',
      label: 'Open Action and Lagrange Equations'
    },
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You want to find the stationary curve for $J[y]=\int_0^1 (y')^2\,dx$ subject to $y(0)=y(1)=0$ and fixed area $\int_0^1 y\,dx=1/6$.`,
        options: [
          S`Form the augmented integrand $\widetilde L=(y')^2+\lambda y$, solve Euler-Lagrange, then fix $\lambda$ using the area constraint`,
          S`Solve $y''=0$ first and discard the area constraint`,
          S`Impose the natural boundary condition $L_{y'}(1)=0$ even though $y(1)=0$ is fixed`,
          S`Set $L_y=0$ and ignore the derivative term $d(L_{y'})/dx$`
        ],
        correctIndex: 0,
        explanation: S`An integral (isoperimetric) constraint couples into the first variation through a constant Lagrange multiplier $\lambda$.`,
        wrongExplanations: {
          1: S`Solving $y''=0$ with $y(0)=y(1)=0$ yields $y\equiv 0$, violating the area constraint.`,
          2: S`The endpoint value is prescribed, so $\eta(1)=0$ and no natural condition applies.`,
          3: 'Ignoring the derivative term removes the Euler-Lagrange dynamics completely.'
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Minimize $J[y]=\int_0^1 (y'-3)^2\,dx$ with $y(0)=1$ and $y(1)$ free.`,
        steps: [
          { given: S`Euler-Lagrange gives $\frac{d}{dx}[2(y'-3)]=0$, so $y''=0$ and $y(x)=A+Bx$.` },
          { given: S`Fixed start $y(0)=1$ sets $A=1$.` },
          { prompt: S`Use the natural boundary condition $L_{y'}(1)=2(B-3)=0$ to enter $B$.`, accept: [3], tolerance: 0, placeholder: 'Number', explanation: S`$B=3$, so $y(x)=1+3x$.`, wrongHint: S`Solve $2(B-3)=0$.` },
          { prompt: S`Enter the minimum value $J[1+3x]$.`, accept: [0], tolerance: 0, placeholder: 'Number', explanation: S`Since $y'=3$ identically, the integrand $(3-3)^2=0$ everywhere, confirming the minimum.`, wrongHint: S`Substitute $y'=3$ into $(y'-3)^2$.` }
        ],
        completionMessage: S`Natural boundary condition verified: $y(x)=1+3x$ attains $J=0$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to apply the Euler-Lagrange method to a fixed-endpoint functional $J[y]=\int_a^b L(x,y,y')\,dx$.`,
        steps: [
          { content: S`Identify admissible paths and verify that endpoint variations satisfy $\eta(a)=\eta(b)=0$.` },
          { content: S`Compute partial derivatives $L_y$ and $L_{y'}$ treating $y$ and $y'$ as independent arguments.` },
          { content: S`Form and solve the differential equation $L_y-\frac{d}{dx}L_{y'}=0$ using the boundary conditions.` },
          { content: S`Use a comparison, convexity argument, or second variation to test whether the stationary candidate is a minimum or maximum.` }
        ],
        explanation: S`Stationarity delivers candidates; endpoint and second-order checks finish the proof.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is a functional?`, back: S`A mapping that assigns a scalar number to an entire function or path (such as action $S[q]$).` },
      { type: 'why', front: S`Why does a free endpoint $y(b)$ impose $L_{y'}(b)=0$?`, back: S`Because $\eta(b)$ is arbitrary in the integration-by-parts boundary term $L_{y'}(b)\eta(b)$, forcing its coefficient to vanish.` },
      { type: 'how', front: S`How do you prove $y=x$ uniquely minimizes $\int_0^1 (y')^2\,dx$ for $y(0)=0,y(1)=1$?`, back: S`Substitute $y=x+\eta$ with $\eta(0)=\eta(1)=0$ to obtain $1+\int_0^1(\eta')^2\,dx\ge 1$, with equality only for $\eta\equiv 0$.` }
    ]
  });

  /* ============================================================
     MODULE 2: landau-math-methods (7 topics — 2 new MCQs each)
     ============================================================ */

  applyEnrichment('landau-math-methods', 'analytic-functions', {
    hook: { html: S`<p>The function $f(z)=\overline z=x-iy$ is smooth everywhere in $\mathbb R^2$ with constant partial derivatives. Yet approaching $z=0$ along the real axis yields a difference quotient of $+1$, while approaching along the imaginary axis yields $-1$. Smoothness as a map $\mathbb R^2\to\mathbb R^2$ does not imply complex differentiability.</p>` },
    definition: { html: S`<p>A function $f(z)=u(x,y)+iv(x,y)$ on an open set $U\subset\mathbb C$ is analytic (holomorphic) on $U$ if $f'(z)=\lim_{\Delta z\to 0}\frac{f(z+\Delta z)-f(z)}{\Delta z}$ exists at every point of $U$ independently of direction. Equivalently, $u$ and $v$ have continuous first partial derivatives on $U$ obeying the Cauchy-Riemann equations $u_x=v_y$ and $u_y=-v_x$.</p>` },
    formalDefinitions: [
      { term: 'Cauchy-Riemann Equations', symbol: S`u_x=v_y,\qquad u_y=-v_x`, definition: S`Necessary for complex differentiability where real partials exist; sufficient on an open neighborhood when $u_x,u_y,v_x,v_y$ are continuous there.` },
      { term: 'Harmonic Conjugate Property', symbol: S`u_{xx}+u_{yy}=0,\qquad v_{xx}+v_{yy}=0`, definition: S`On any open set where $f=u+iv$ is analytic, both real and imaginary parts satisfy Laplace's equation (smoothness follows automatically from analyticity).` }
    ],
    stuckGuide: { html: S`<ol><li>Split $f(x+iy)$ cleanly into real part $u(x,y)$ and imaginary part $v(x,y)$.</li><li>Compute all four first partial derivatives $u_x, u_y, v_x, v_y$ and check continuity.</li><li>Test both Cauchy-Riemann equations $u_x=v_y$ and $u_y=-v_x$ across the open domain (not just at isolated points).</li><li>For potential or logarithm questions, check excluded singularities and branch cuts before declaring analyticity.</li></ol>` },
    selfStudyGuide: {
      title: 'Analytic Functions Study Notes',
      intro: 'Treat complex differentiability as a strict directional-invariance constraint coupling two real fields.',
      cards: [
        { title: 'Core Task', content: S`Test complex differentiability via Cauchy-Riemann equations, compute complex derivatives, verify harmonicity, and track branch cuts for multi-valued functions like $\ln z$.` },
        { title: 'Method', content: S`Write $f=u+iv$, check $u_x=v_y$ and $u_y=-v_x$, confirm continuity of partials, and compute $f'=u_x+iv_x$ when valid.` },
        { title: 'Contrasting / Limiting Case', content: S`$f(z)=z^2=(x^2-y^2)+i(2xy)$ obeys Cauchy-Riemann everywhere (entire), while $f(z)=|z|^2=x^2+y^2$ satisfies them only at the single point $z=0$ and is nowhere analytic.` },
        { title: 'When This Method Fails', content: S`Pointwise Cauchy-Riemann satisfaction at one point (such as $z=0$ for $|z|^2$) fails to imply analyticity on any open neighborhood. Single-valued analytic logarithms fail on any domain enclosing the origin in a closed loop.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why Cauchy-Riemann Equations Force Harmonicity',
      intro: 'Link first-order complex rigidity directly to two-dimensional Laplace fields.',
      sections: [
        { title: 'Core Argument', content: S`For an analytic function $f=u+iv$, all derivatives exist and are continuous. Differentiating $u_x=v_y$ with respect to $x$ gives $u_{xx}=v_{yx}$; differentiating $u_y=-v_x$ with respect to $y$ gives $u_{yy}=-v_{xy}$. By equality of mixed partials, $u_{xx}+u_{yy}=0$.` },
        { title: 'Worked Transfer Chain', content: S`For $f(z)=z^2$, $u=x^2-y^2$ satisfies $u_{xx}+u_{yy}=2+(-2)=0$ and $v=2xy$ satisfies $v_{xx}+v_{yy}=0$. In source-free 2D electrostatics, curves of constant $u$ (equipotentials) intersect curves of constant $v$ (field lines) orthogonally because $\nabla u\cdot\nabla v=u_xv_x+u_yv_y=u_x(-u_y)+u_y(u_x)=0$.` },
        { title: 'Check for Understanding', content: S`For $u=x^2+y^2$, $\nabla^2 u=4\ne 0$. Hence no harmonic conjugate $v$ exists on any open disk, regardless of trial formulas.` }
      ]
    },
    cliffhanger: {
      question: 'When a function is analytic everywhere except at isolated points inside a closed curve, how do those singular points determine the entire contour integral?',
      targetModuleId: 'landau-math-methods',
      targetTopicId: 'residues-and-contours',
      label: 'Open Residues and Contours'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`For $f(z)=|z|^2=x^2+y^2$, where do the Cauchy-Riemann equations $u_x=v_y$ and $u_y=-v_x$ hold?`,
        options: [
          S`Only at the single point $z=0$, so $f$ is nowhere analytic.`,
          S`Everywhere in $\mathbb C$, so $f$ is entire.`,
          S`Along the entire real axis $y=0$.`,
          S`Nowhere in $\mathbb C$, including $z=0$.`
        ],
        correctIndex: 0,
        hint: S`<p>Here $u=x^2+y^2$ and $v=0$; equate $u_x=v_y$ and $u_y=-v_x$.</p>`,
        correctExplanation: S`$u_x=2x=0$ and $u_y=2y=0$ simultaneously only at $(x,y)=(0,0)$. Analyticity requires an open neighborhood, so $f$ is nowhere analytic.`,
        wrongExplanations: {
          1: S`For $x\ne 0$ or $y\ne 0$, the partial derivatives fail Cauchy-Riemann.`,
          2: S`On $y=0$ with $x\ne 0$, $u_x=2x\ne 0=v_y$.`,
          3: S`At $(0,0)$, all four partial derivatives equal $0$, so the equations hold at that isolated point.`
        }
      },
      {
        difficulty: 'hard',
        question: S`Why does no single-valued analytic branch of $\ln z$ exist on the punctured disk $0<|z|<2$?`,
        options: [
          S`Traversing a closed circle around $z=0$ shifts the continuous argument $\arg z$ by $2\pi$, adding $2\pi i$ to the logarithm.`,
          S`Because $\ln|z|$ is undefined for $0<|z|<1$.`,
          S`Because $1/z$ fails the Cauchy-Riemann equations on $0<|z|<2$.`,
          S`Because logarithms have zero derivative everywhere.`
        ],
        correctIndex: 0,
        hint: S`<p>Follow $z=re^{i\theta}$ continuously from $\theta=0$ to $\theta=2\pi$.</p>`,
        correctExplanation: S`Single-valuedness requires $\ln(re^{i\cdot 2\pi})=\ln(re^{i\cdot 0})$, which conflicts with the continuous increase of $\arg z$ by $2\pi$ around the origin.`,
        wrongExplanations: {
          1: S`$\ln|z|$ is real and smooth for all $|z|>0$; it is merely negative for $0<|z|<1$.`,
          2: S`$1/z$ is analytic everywhere on $z\ne 0$.`,
          3: S`The derivative of any local branch of $\ln z$ is $1/z\ne 0$.`
        }
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You are asked whether $u(x,y)=x^3+y^3$ can be the real part of an analytic function on an open disk around $(1,1)$.`,
        options: [
          S`Compute the Laplacian $u_{xx}+u_{yy}$ first to test the necessary harmonic condition`,
          S`Integrate $u_x$ with respect to $y$ directly without checking Laplace's equation`,
          S`Assume $u$ is analytic because it is a polynomial`,
          S`Evaluate $u(1,1)$ and check if it is nonzero`
        ],
        correctIndex: 0,
        explanation: S`$u_{xx}+u_{yy}=6x+6y$, which is nonzero on any open disk around $(1,1)$; harmonicity rules it out immediately.`,
        wrongExplanations: {
          1: S`Attempting to construct $v$ wastes effort when no harmonic conjugate can exist.`,
          2: S`Only harmonic polynomials (like $\operatorname{Re}(z^n)$) are real parts of analytic functions.`,
          3: S`The value at a single point says nothing about analyticity or harmonicity.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Verify Cauchy-Riemann and find $f'(z)$ for $f(z)=z^2+3iz$.`,
        steps: [
          { given: S`Write $z=x+iy$: $u=x^2-y^2-3y$ and $v=2xy+3x$.` },
          { given: S`Compute $u_x=2x$ and $v_y=2x$, so $u_x=v_y$.` },
          { prompt: S`Enter $u_y$ evaluated at $(x,y)=(1,2)$ to check $u_y=-v_x$.`, accept: [-7], tolerance: 0, placeholder: 'Number', explanation: S`$u_y=-2y-3$; at $y=2$, $u_y=-7$. Notice $v_x=2y+3=7=-u_y$.`, wrongHint: S`Differentiate $x^2-y^2-3y$ with respect to $y$, then plug in $y=2$.` },
          { prompt: S`Since $f'(z)=2z+3i$, enter $\operatorname{Im}[f'(1+2i)]$.`, accept: [7], tolerance: 0, placeholder: 'Number', explanation: S`$f'(1+2i)=2(1+2i)+3i=2+7i$, so the imaginary part is $7$.`, wrongHint: S`Compute $2(2)+3$ for the coefficient of $i$.` }
        ],
        completionMessage: S`Cauchy-Riemann check and derivative verified: $\operatorname{Im}[f'(1+2i)]=7$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to determine whether $f(z)=u(x,y)+iv(x,y)$ is analytic on an open domain $U$.`,
        steps: [
          { content: S`Express $z=x+iy$ and separate $f(z)$ into real functions $u(x,y)$ and $v(x,y)$.` },
          { content: S`Compute all four first partial derivatives $u_x,u_y,v_x,v_y$ and verify they are continuous on $U$.` },
          { content: S`Verify both Cauchy-Riemann equations $u_x=v_y$ and $u_y=-v_x$ everywhere on $U$.` },
          { content: S`Conclude analyticity on $U$ and evaluate $f'(z)=u_x+iv_x$ where needed.` }
        ],
        explanation: S`Continuity of the first partials on an open set turns the Cauchy-Riemann equations into a sufficient condition for analyticity.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What are the Cauchy-Riemann equations for $f(x+iy)=u+iv$?`, back: S`$u_x=v_y$ and $u_y=-v_x$.` },
      { type: 'why', front: S`Why is $f(z)=\overline z$ nowhere complex differentiable?`, back: S`Its difference quotient equals $+1$ along real increments and $-1$ along imaginary increments, failing directional independence ($u_x=1\ne -1=v_y$).` },
      { type: 'how', front: S`How do you quickly rule out a candidate real part $u(x,y)$ for an analytic function?`, back: S`Compute $u_{xx}+u_{yy}$; if it is nonzero anywhere on the open region, $u$ cannot be the real part of an analytic function there.` }
    ]
  });

  applyEnrichment('landau-math-methods', 'residues-and-contours', {
    hook: { html: S`<p>Compute $\int_{-\infty}^\infty \frac{dx}{1+x^2}$ using the residue theorem and obtain $\pi$. Now carelessly include the pole $z=-i$ from the lower half-plane as well: the two residues cancel to give $0$, contradicting a strictly positive integrand. The contour orientation and enclosed half-plane determine which residues contribute.</p>` },
    definition: { html: S`<p>For a simple closed, positively (counterclockwise) oriented piecewise smooth contour $C$ and a function $f$ analytic on and inside $C$ except for finitely many isolated singularities $\{z_k\}$ strictly inside $C$, the residue theorem states $\oint_C f(z)\,dz = 2\pi i\sum_k \operatorname{Res}(f;z_k)$, where $\operatorname{Res}(f;z_k)$ is the coefficient of $(z-z_k)^{-1}$ in the Laurent expansion around $z_k$.</p>` },
    formalDefinitions: [
      { term: 'Simple Pole Residue Formula', symbol: S`\operatorname{Res}(f;z_0)=\lim_{z\to z_0}(z-z_0)f(z)`, definition: S`Valid exclusively for a simple (first-order) pole at $z_0$. For a quotient $p(z)/q(z)$ with $p(z_0)\ne 0$, $q(z_0)=0$, $q'(z_0)\ne 0$, equals $p(z_0)/q'(z_0)$.` },
      { term: 'ML Estimation Lemma', symbol: S`\left|\int_{\Gamma} f(z)\,dz\right|\le M\cdot L(\Gamma)`, definition: S`Bounds a closing-arc integral using the maximum magnitude $M=\sup_{z\in\Gamma}|f(z)|$ times arc length $L(\Gamma)$ before taking $R\to\infty$.` }
    ],
    stuckGuide: { html: S`<ol><li>Find all singularities of $f(z)$ and classify each (isolated pole of order $m$, essential singularity, or branch point).</li><li>Sketch the closed contour with explicit orientation arrows and list only singularities strictly inside it.</li><li>Compute the residue at each enclosed singularity using the formula appropriate to its order.</li><li>Bound every auxiliary arc integral with ML estimation (or Jordan's lemma) before equating the contour integral to the real integral.</li></ol>` },
    selfStudyGuide: {
      title: 'Contours and Residues Study Notes',
      intro: 'Pair every residue sum with an orientation check and a vanishing-arc proof.',
      cards: [
        { title: 'Core Task', content: S`Identify enclosed isolated singularities, compute residues, apply orientation signs correctly, and evaluate improper real integrals via justified contour closure.` },
        { title: 'Method', content: S`Close the real segment $[-R,R]$ with a large semicircle, apply $\oint_C f\,dz=2\pi i\sum_{\text{inside}}\operatorname{Res}$, and prove the arc tends to $0$ via the ML bound.` },
        { title: 'Contrasting / Limiting Case', content: S`For $\oint_{|z|=2}\frac{dz}{z-1}$: counterclockwise gives $+2\pi i$, clockwise gives $-2\pi i$, and shrinking to $|z|=1/2$ encloses no pole and yields $0$.` },
        { title: 'When This Method Fails', content: S`Simple-pole formulas fail at double or higher-order poles. Branch points and branch cuts cannot be treated as isolated poles. Poles lying directly on the contour require indentation or principal-value definitions.` }
      ]
    },
    universityWalkthrough: {
      title: 'Closing the Semicircle for Rational Integrals',
      intro: 'Verify both the pole selection and the decay of the closing arc.',
      sections: [
        { title: 'Core Argument', content: S`For $f(z)=1/(1+z^2)=1/[(z-i)(z+i)]$, closing $[-R,R]$ with an upper semicircle $C_R$ (radius $R>1$, counterclockwise) encloses only $z=i$. Its simple-pole residue is $\lim_{z\to i}(z-i)f(z)=1/(2i)$.` },
        { title: 'Worked Transfer Chain', content: S`On $C_R$, the reverse triangle inequality gives $|z^2+1|\ge |z|^2-1=R^2-1$. Thus $M\le 1/(R^2-1)$ and $L(C_R)=\pi R$, so $|\int_{C_R}f(z)\,dz|\le \pi R/(R^2-1)\to 0$ as $R\to\infty$. Therefore $\int_{-\infty}^\infty \frac{dx}{1+x^2}=2\pi i\cdot\frac{1}{2i}=\pi$.` },
        { title: 'Check for Understanding', content: S`Closing in the lower half-plane runs clockwise around $z=-i$, giving $-2\pi i\cdot \operatorname{Res}(f;-i)=-2\pi i\cdot\frac{1}{-2i}=\pi$: the exact same real integral.` }
      ]
    },
    cliffhanger: {
      question: 'When the integrand is $e^{st} F(s)$ along a vertical line in the complex s-plane, how do the poles of F(s) govern whether a physical system decays or blows up in time?',
      targetModuleId: 'landau-math-methods',
      targetTopicId: 'laplace-response',
      label: 'Open Laplace Response'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`Let $C$ be the clockwise circle $|z|=2$. What is $\oint_C \frac{dz}{(z-1)(z-5)}$?`,
        options: [
          S`$\frac{\pi i}{2}$`,
          S`$-\frac{\pi i}{2}$`,
          S`$0$`,
          S`$2\pi i$`
        ],
        correctIndex: 0,
        hint: S`<p>Check which pole lies inside $|z|=2$, compute its residue, and apply the minus sign for clockwise orientation.</p>`,
        correctExplanation: S`Only $z=1$ lies inside $|z|=2$, with residue $\frac{1}{1-5}=-\frac{1}{4}$. Clockwise orientation gives $-2\pi i\left(-\frac{1}{4}\right)=\frac{\pi i}{2}$.`,
        wrongExplanations: {
          1: S`That omits the minus sign from clockwise orientation.`,
          2: S`$z=1$ is strictly inside $|z|=2$, so the integral is nonzero.`,
          3: S`The residue at $z=1$ is $-1/4$, not $1$.`
        }
      },
      {
        difficulty: 'hard',
        question: S`Why does $\lim_{z\to 0} z\cdot \frac{1}{z^2}$ fail to give the residue of $f(z)=\frac{1}{z^2}$ at $z=0$?`,
        options: [
          S`Because $z=0$ is a second-order pole, so the simple-pole limit diverges while the actual coefficient of $z^{-1}$ is $0$.`,
          S`Because $f(z)=1/z^2$ is analytic at $z=0$.`,
          S`Because residues are defined only for real poles.`,
          S`Because the residue of $1/z^2$ at $z=0$ equals $2$.`
        ],
        correctIndex: 0,
        hint: S`<p>Read the Laurent series $f(z)=0\cdot z^{-1}+1\cdot z^{-2}$ directly.</p>`,
        correctExplanation: S`The simple-pole formula applies only to order-1 poles. For $f(z)=1/z^2$, the $z^{-1}$ coefficient is $0$, so $\operatorname{Res}(1/z^2;0)=0$.`,
        wrongExplanations: {
          1: S`$1/z^2$ has a double pole at $z=0$ and is not analytic there.`,
          2: S`Residues are defined for isolated complex singularities in general.`,
          3: S`The residue is the coefficient of $z^{-1}$, which is $0$.`
        }
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need to evaluate $\int_{-\infty}^\infty \frac{dx}{(x^2+a^2)^2}$ with $a>0$ by closing in the upper half-plane.`,
        options: [
          S`Use the order-2 pole residue formula $\lim_{z\to ia}\frac{d}{dz}[(z-ia)^2 f(z)]$ at $z=ia$`,
          S`Use the simple-pole formula $\lim_{z\to ia}(z-ia)f(z)$`,
          S`Sum residues at both $z=+ia$ and $z=-ia$ inside the upper semicircle`,
          S`Set the integral to zero because the integrand is even`
        ],
        correctIndex: 0,
        explanation: S`$(x^2+a^2)^2=(x-ia)^2(x+ia)^2$ has a double pole at $z=ia$ strictly inside the upper half-plane, requiring the derivative residue formula.`,
        wrongExplanations: {
          1: S`The simple-pole limit blows up for a double pole.`,
          2: S`$z=-ia$ lies outside the upper half-plane contour.`,
          3: S`Even integrands double over $[0,\infty)$ rather than canceling.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Evaluate $\int_{-\infty}^\infty \frac{dx}{x^2+4}$ via the upper semicircle.`,
        steps: [
          { given: S`Factor $z^2+4=(z-2i)(z+2i)$; only $z=2i$ lies inside the upper semicircle.` },
          { given: S`Arc bound for $R>2$: $|\int_{C_R}f(z)\,dz|\le \frac{\pi R}{R^2-4}\to 0$.` },
          { prompt: S`Compute the coefficient $c$ in $\operatorname{Res}(f;2i)=\frac{1}{c i}$.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$\operatorname{Res}(f;2i)=\frac{1}{2i+2i}=\frac{1}{4i}$, so $c=4$.`, wrongHint: S`Evaluate $z+2i$ at $z=2i$.` },
          { prompt: S`Enter $\frac{1}{\pi}\int_{-\infty}^\infty \frac{dx}{x^2+4}$ as a decimal or fraction.`, accept: [0.5, '1/2'], tolerance: 1e-6, placeholder: 'e.g. 0.5 or 1/2', explanation: S`The integral is $2\pi i\cdot\frac{1}{4i}=\frac{\pi}{2}$; dividing by $\pi$ gives $1/2$.`, wrongHint: S`Divide $2\pi i / (4i)$ by $\pi$.` }
        ],
        completionMessage: S`Integral verified: $\int_{-\infty}^\infty \frac{dx}{x^2+4}=\pi/2$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to evaluate $\int_{-\infty}^\infty \frac{dx}{x^2+a^2}$ ($a>0$) with the residue theorem.`,
        steps: [
          { content: S`Identify all poles ($z=\pm ia$) and select the upper semicircle contour $C_R$ enclosing only $z=+ia$.` },
          { content: S`Bound the arc integral using $|1/(z^2+a^2)|\le 1/(R^2-a^2)$ to prove it vanishes as $R\to\infty$.` },
          { content: S`Compute the simple-pole residue $\operatorname{Res}(f;ia)=\frac{1}{2ia}$.` },
          { content: S`Multiply by $2\pi i$ (counterclockwise orientation) to obtain $\pi/a$.` }
        ],
        explanation: S`Always prove the closing arc vanishes before equating the residue sum to the real integral.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the residue of $f(z)$ at an isolated singularity $z_0$?`, back: S`The coefficient $c_{-1}$ of $(z-z_0)^{-1}$ in the Laurent series expansion of $f$ centered at $z_0$.` },
      { type: 'why', front: S`Why can you ignore poles on the opposite half-plane when closing an integral along the real axis?`, back: S`Because the residue theorem sums strictly over singularities enclosed inside the chosen closed contour.` },
      { type: 'how', front: S`How do you prove a large semicircle arc contributes zero to a contour integral?`, back: S`Apply the ML bound: multiply an upper bound $M$ on $|f(z)|$ along the arc by the arc length $\pi R$, and verify $M\pi R\to 0$ as $R\to\infty$.` }
    ]
  });

  applyEnrichment('landau-math-methods', 'laplace-response', {
    hook: { html: S`<p>Solve $y'+2y=0$ with $y(0)=5$ by Laplace transform, then accidentally drop the $-y(0)$ term in $\mathcal L\{y'\}=sY(s)-y(0)$. You get $Y(s)=0$ and predict the trivial solution $y(t)\equiv 0$, completely erasing the initial state. The Laplace transform embeds initial conditions directly into the algebra.</p>` },
    definition: { html: S`<p>For a locally integrable function $f(t)$ defined on $t\ge 0$ of exponential order ($\exists M,\sigma_0$ with $|f(t)|\le Me^{\sigma_0 t}$), the unilateral Laplace transform is $F(s)=\mathcal L\{f\}(s)=\int_0^\infty e^{-st}f(t)\,dt$ for $\operatorname{Re}s>\sigma_0$. The inverse Bromwich integral integrates $(2\pi i)^{-1}e^{st}F(s)\,ds$ along a vertical line $\operatorname{Re}s=c>\sigma_0$ to the right of all singularities.</p>` },
    formalDefinitions: [
      { term: 'Derivative Property', symbol: S`\mathcal L\{f'\}(s)=sF(s)-f(0^+)`, definition: S`Assumes $f$ is continuous on $[0,\infty)$ (piecewise smooth) and of exponential order, folding the initial condition into the algebraic equation.` },
      { term: 'Bromwich Inversion Contour', symbol: S`f(t)=\frac{1}{2\pi i}\int_{c-i\infty}^{c+i\infty} e^{st}F(s)\,ds`, definition: S`Evaluated for $t>0$ with $c$ strictly greater than the real parts of all singularities of $F(s)$ (inside the region of convergence).` }
    ],
    stuckGuide: { html: S`<ol><li>Transform every term of the linear constant-coefficient ODE including initial values $-y(0)$ and $-y'(0)$.</li><li>Solve algebraically for $Y(s)$ and track the region of convergence $\operatorname{Re}s>\sigma_0$.</li><li>Decompose $Y(s)$ into partial fractions (or locate poles and residues of $e^{st}F(s)$ to the left of $\operatorname{Re}s=c$).</li><li>Invert for $t\ge 0$ and verify both the ODE and initial conditions directly.</li></ol>` },
    selfStudyGuide: {
      title: 'Laplace Response Study Notes',
      intro: 'Read pole positions directly as exponential decay, oscillation, or growth rates.',
      cards: [
        { title: 'Core Task', content: S`Solve causal linear initial-value problems via Laplace transforms, decompose rational transforms into poles, and infer long-time stability from pole locations.` },
        { title: 'Method', content: S`Apply $\mathcal L\{y'\}=sY-y(0)$, factor the denominator of $Y(s)$, perform partial fractions, and invert $\frac{1}{s+a}\leftrightarrow e^{-at}$ ($t\ge 0$).` },
        { title: 'Contrasting / Limiting Case', content: S`A pole at $s=-a$ ($a>0$) decays as $e^{-at}$; a pole at $s=0$ yields a constant step response; a pole at $s=+a$ ($a>0$) grows exponentially as $e^{+at}$.` },
        { title: 'When This Method Fails', content: S`Forcing the Bromwich contour to the left of a right-half-plane pole breaks causality for the unilateral transform. Nonlinear ODEs do not transform into linear algebraic equations in $Y(s)$.` }
      ]
    },
    universityWalkthrough: {
      title: 'Mapping Complex Poles to Time-Domain Behavior',
      intro: 'Connect Bromwich closure directly to residues and stability.',
      sections: [
        { title: 'Core Argument', content: S`For $t>0$ and $s=\sigma+i\omega$, $|e^{st}|=e^{\sigma t}$ decays rapidly in the left half-plane ($\sigma\to-\infty$). Closing the vertical line $\operatorname{Re}s=c$ to the left captures all singularities of $F(s)$, turning each simple pole $s_k$ with residue $r_k$ into $r_k e^{s_k t}$.` },
        { title: 'Worked Transfer Chain', content: S`For $y'+2y=1$, $y(0)=0$, transforming gives $Y(s)=\frac{1}{s(s+2)}=\frac{1}{2}\left(\frac{1}{s}-\frac{1}{s+2}\right)$. The pole at $s=0$ has residue $+1/2$ (steady state $1/2$), while $s=-2$ has residue $-1/2$ (transient $-\frac12 e^{-2t}$), giving $y(t)=\frac12(1-e^{-2t})$ for $t\ge 0$.` },
        { title: 'Check for Understanding', content: S`If the coefficient of $y$ flips sign to $y'-2y=1$, the transient pole moves to $s=+2$ (right half-plane), producing an exponentially growing mode $e^{+2t}$.` }
      ]
    },
    cliffhanger: {
      question: 'In optical and dielectric media, how do complex-frequency pole locations enforce causality and link absorption to refractive dispersion?',
      targetModuleId: 'landau-advanced-fields',
      targetTopicId: 'advanced-dispersion-lorentz',
      label: 'Open Dispersion and Causality'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`For a causal linear system ($t\ge 0$) whose rational Laplace transform $F(s)$ has a simple pole at $s=+2$ (with nonzero residue), how does that pole's mode behave as $t\to\infty$?`,
        options: [
          S`It grows exponentially like $e^{+2t}$.`,
          S`It decays exponentially like $e^{-2t}$.`,
          S`It approaches a nonzero constant.`,
          S`It oscillates with constant amplitude.`
        ],
        correctIndex: 0,
        hint: S`<p>Evaluate the residue contribution of $e^{st}/(s-2)$ at $s=+2$.</p>`,
        correctExplanation: S`The inverse transform of $1/(s-2)$ is $e^{+2t}$ for $t\ge 0$; positive real part in the $s$-plane indicates exponential growth (instability).`,
        wrongExplanations: {
          1: S`Exponential decay $e^{-2t}$ corresponds to a pole at $s=-2$.`,
          2: S`A constant steady-state term corresponds to a pole at $s=0$.`,
          3: S`Pure constant-amplitude oscillation corresponds to imaginary-axis poles $s=\pm i\omega$.`
        }
      },
      {
        difficulty: 'hard',
        question: S`Why must the Bromwich inversion line $\operatorname{Re}s=c$ lie strictly to the right of all singularities of $F(s)$ for a causal unilateral transform?`,
        options: [
          S`Because the contour must stay inside the transform's half-plane of convergence so left-closure captures all causal modes for $t>0$.`,
          S`Because closing to the right is required for all $t>0$.`,
          S`Because poles on the left half-plane never contribute to $f(t)$.`,
          S`Because the Laplace transform converges only when $\operatorname{Re}s<0$.`
        ],
        correctIndex: 0,
        hint: S`<p>Recall the region of convergence of $\int_0^\infty e^{-st}e^{\sigma_0 t}\,dt$.</p>`,
        correctExplanation: S`The unilateral transform converges for $\operatorname{Re}s>\sigma_0$. Keeping $\operatorname{Re}s=c>\sigma_0$ ensures convergence and places every singularity inside the left-hand closure for $t>0$.`,
        wrongExplanations: {
          1: S`For $t>0$, $e^{st}$ decays as $\operatorname{Re}s\to-\infty$, so you close to the left.`,
          2: S`Left-half-plane poles produce the decaying transient modes of $f(t)$.`,
          3: S`For functions of exponential order, convergence holds in a right half-plane $\operatorname{Re}s>\sigma_0$.`
        }
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need to solve $y'+5y=3e^{-2t}$ for $t\ge 0$ with $y(0)=4$, and you want to handle the initial condition and forcing in one algebraic step.`,
        options: [
          S`Take the unilateral Laplace transform, keeping $-y(0)=-4$, then use partial fractions`,
          S`Take the Laplace transform and set $y(0)=0$ first`,
          S`Use the Fourier series on $[-\pi,\pi]$`,
          S`Evaluate the Bromwich line at $\operatorname{Re}s=-10$`
        ],
        correctIndex: 0,
        explanation: S`The unilateral Laplace transform turns $\dot y+5y$ into $(s+5)Y(s)-4$ and $3e^{-2t}$ into $3/(s+2)$ directly.`,
        wrongExplanations: {
          1: S`Dropping $y(0)=4$ solves a different initial-value problem.`,
          2: S`The forcing is non-periodic on $[0,\infty)$, making a periodic Fourier series unsuitable.`,
          3: S`$\operatorname{Re}s=-10$ lies to the left of both poles ($-2$ and $-5$), outside the convergence region.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Solve $y'+3y=6$ for $t\ge 0$ with $y(0)=1$ via Laplace transform.`,
        steps: [
          { given: S`Transform: $sY(s)-1+3Y(s)=\frac{6}{s}$.` },
          { given: S`Solve for $Y(s)$: $Y(s)=\frac{1}{s+3}+\frac{6}{s(s+3)}=\frac{2}{s}-\frac{1}{s+3}$.` },
          { prompt: S`Enter the steady-state limit $\lim_{t\to\infty} y(t)$.`, accept: [2], tolerance: 0, placeholder: 'Number', explanation: S`$y(t)=2-e^{-3t}\to 2$ as $t\to\infty$.`, wrongHint: S`Read the residue of the pole at $s=0$.` },
          { prompt: S`Check $y(0)$ by entering $2-e^{0}$.`, accept: [1], tolerance: 0, placeholder: 'Number', explanation: S`$2-1=1$, matching the given initial condition $y(0)=1$.`, wrongHint: S`Remember $e^0=1$.` }
        ],
        completionMessage: S`Solution verified: $y(t)=2-e^{-3t}$ satisfies both the ODE and $y(0)=1$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to solve a causal linear ODE $y'+ay=f(t)$ ($t\ge 0$) with given $y(0)$ using Laplace transforms.`,
        steps: [
          { content: S`Apply the unilateral transform, substituting $\mathcal L\{y'\}=sY(s)-y(0)$.` },
          { content: S`Solve algebraically for $Y(s)$ and note the region of convergence to the right of all poles.` },
          { content: S`Decompose $Y(s)$ into partial fractions (or compute residues of $e^{st}Y(s)$).` },
          { content: S`Invert for $t\ge 0$ and verify both $y(0)$ and $y'+ay=f(t)$ directly.` }
        ],
        explanation: S`Always verify the inverted function against the original ODE and initial condition.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the Laplace transform of $f'(t)$ for causal $f$?`, back: S`$sF(s)-f(0^+)$, assuming $f$ is continuous (piecewise smooth) on $[0,\infty)$ and of exponential order.` },
      { type: 'why', front: S`Why do poles in the left half-plane ($\operatorname{Re}s<0$) correspond to decaying transients?`, back: S`Each simple pole $s_k=\sigma_k+i\omega_k$ contributes $r_k e^{\sigma_k t}e^{i\omega_k t}$, whose magnitude shrinks when $\sigma_k<0$.` },
      { type: 'how', front: S`How do you locate the vertical Bromwich contour for inversion?`, back: S`Place $\operatorname{Re}s=c$ strictly to the right of every singularity of $F(s)$ within the transform's region of convergence.` }
    ]
  });

  applyEnrichment('landau-math-methods', 'asymptotic-methods', {
    hook: { html: S`<p>Compute the integral $I(\lambda)=\int_0^\infty \frac{e^{-\lambda x}}{1+x}\,dx$ by expanding $\frac{1}{1+x}=\sum_{n=0}^\infty (-1)^n x^n$ term by term. The resulting series $\sum_{n=0}^\infty (-1)^n \frac{n!}{\lambda^{n+1}}$ diverges at every finite $\lambda>0$ because $n!$ eventually swamps $\lambda^{n+1}$. Yet truncating after just two terms at $\lambda=10$ is accurate to within $0.002$. Divergence of the infinite sum and asymptotic accuracy at fixed truncation are distinct properties.</p>` },
    definition: { html: S`<p>Two functions obey $f(\lambda)\sim g(\lambda)$ as $\lambda\to\infty$ if $\lim_{\lambda\to\infty}\frac{f(\lambda)}{g(\lambda)}=1$. A truncated asymptotic expansion $f(\lambda)=\sum_{n=0}^N a_n \phi_n(\lambda)+R_N(\lambda)$ requires $\phi_{n+1}=o(\phi_n)$ and $|R_N(\lambda)|=o(\phi_N(\lambda))$ as $\lambda\to\infty$, with no requirement that the series converge as $N\to\infty$ at fixed $\lambda$.</p>` },
    formalDefinitions: [
      { term: 'Asymptotic Equivalence', symbol: S`f(\lambda)\sim g(\lambda)\iff \lim_{\lambda\to\infty}\frac{f(\lambda)}{g(\lambda)}=1`, definition: S`Tracks relative accuracy in the stated limit; does not imply $|f(\lambda)-g(\lambda)|\to 0$ when $g(\lambda)$ itself grows.` },
      { term: 'Optimal Truncation Principle', symbol: S`|R_N(\lambda)|\le C\,\phi_{N+1}(\lambda)`, definition: S`In a divergent asymptotic series, stop adding terms near the smallest term (before factorial growth turns terms upward again).` }
    ],
    stuckGuide: { html: S`<ol><li>Name the exact limiting parameter and limit direction (e.g., $\lambda\to\infty$ or $\epsilon\to 0^+$).</li><li>Rescale the integration variable so the dominant region sits at $O(1)$ width.</li><li>Expand the smooth factor using an exact identity with an explicit remainder term, avoiding unproved infinite term-by-term swaps.</li><li>Bound the remainder magnitude and compare it against the last retained term.</li></ol>` },
    selfStudyGuide: {
      title: 'Asymptotic Methods Study Notes',
      intro: 'Control the remainder at fixed truncation order instead of chasing infinite convergence.',
      cards: [
        { title: 'Core Task', content: S`Extract leading and subleading behavior of parameter-dependent integrals, rescale to identify dominant widths, and prove explicit remainder bounds.` },
        { title: 'Method', content: S`Use finite Taylor expansions with exact remainders (like $\frac{1}{1+x}=1-x+\frac{x^2}{1+x}$), integrate term by term, and bound the positive remainder integrand.` },
        { title: 'Contrasting / Limiting Case', content: S`For $I(\lambda)=\int_0^\infty \frac{e^{-\lambda x}}{1+x}\,dx$ at $\lambda=10$, the two-term value is $0.09$ with $0< R\le 0.002$; at $\lambda=100$, the bound shrinks by $1000\times$ to $0.000002$.` },
        { title: 'When This Method Fails', content: S`At small $\lambda$ (e.g. $\lambda=0.5$), $1/\lambda-1/\lambda^2=-2$ is completely wrong (even negative for a positive integral!). Summing too many terms past the smallest term degrades accuracy.` }
      ]
    },
    universityWalkthrough: {
      title: 'Bounding the Remainder Without Pretending Convergence',
      intro: 'Derive the exact error control for the Laplace-type integral.',
      sections: [
        { title: 'Core Argument', content: S`For all $x\ge 0$, the exact algebraic identity $\frac{1}{1+x}=1-x+\frac{x^2}{1+x}$ holds without any radius-of-convergence restriction ($|x|<1$ is never required). Because $1+x\ge 1$, the remainder obeys $0\le \frac{x^2}{1+x}\le x^2$.` },
        { title: 'Worked Transfer Chain', content: S`Multiplying by $e^{-\lambda x}$ and integrating over $[0,\infty)$ yields $I(\lambda)=\frac{1}{\lambda}-\frac{1}{\lambda^2}+R(\lambda)$ with $0< R(\lambda)=\int_0^\infty e^{-\lambda x}\frac{x^2}{1+x}\,dx\le \int_0^\infty x^2 e^{-\lambda x}\,dx=\frac{2}{\lambda^3}$. For $\lambda=10$, $0.09< I(10)\le 0.092$.` },
        { title: 'Check for Understanding', content: S`Comparing the remainder bound $2/\lambda^3$ with the last kept term $1/\lambda^2$ gives a ratio $2/\lambda\to 0$ as $\lambda\to\infty$, proving asymptotic validity.` }
      ]
    },
    cliffhanger: {
      question: 'When a quantum wavefunction passes a classical turning point where kinetic energy hits zero, why does the simplest WKB asymptotic approximation blow up and require matching?',
      targetModuleId: 'landau-quantum-methods',
      targetTopicId: 'wkb-turning-points',
      label: 'Open WKB Turning Points'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`For $I(\lambda)=\int_0^\infty \frac{e^{-\lambda x}}{1+x}\,dx=\frac{1}{\lambda}-\frac{1}{\lambda^2}+R(\lambda)$ with $0< R(\lambda)\le \frac{2}{\lambda^3}$, why is the two-term approximation unusable at $\lambda=0.5$?`,
        options: [
          S`Because $\frac{1}{0.5}-\frac{1}{0.25}=-2$ violates positivity and the bound $\frac{2}{\lambda^3}=16$ is larger than the kept terms.`,
          S`Because the integral diverges at $\lambda=0.5$.`,
          S`Because $\frac{1}{1+x}$ is negative for $x>0$.`,
          S`Because the geometric series diverges at $x=0$.`
        ],
        correctIndex: 0,
        hint: S`<p>Evaluate $\frac{1}{\lambda}-\frac{1}{\lambda^2}$ and $\frac{2}{\lambda^3}$ at $\lambda=0.5$.</p>`,
        correctExplanation: S`Asymptotic validity requires large $\lambda$ so $2/\lambda^3 \ll 1/\lambda^2$. At $\lambda=0.5$ the approximation gives a nonsensical negative value with a huge error bound.`,
        wrongExplanations: {
          1: S`$e^{-0.5x}/(1+x)$ is strictly positive and decays exponentially, so the integral converges to a positive number.`,
          2: S`For $x\ge 0$, $1/(1+x)>0$ everywhere.`,
          3: S`At $x=0$ the geometric series is $1$, which converges trivially.`
        }
      },
      {
        difficulty: 'hard',
        question: S`What is the exact difference between an asymptotic series as $\lambda\to\infty$ and a convergent power series in $1/\lambda$?`,
        options: [
          S`An asymptotic series requires $R_N(\lambda)=o(\phi_N(\lambda))$ as $\lambda\to\infty$ for each fixed $N$, without requiring $R_N(\lambda)\to 0$ as $N\to\infty$ at fixed $\lambda$.`,
          S`An asymptotic series must converge for all finite $\lambda>0$.`,
          S`A convergent series always has larger error than an asymptotic series after two terms.`,
          S`An asymptotic series ignores remainder estimates completely.`
        ],
        correctIndex: 0,
        hint: S`<p>Contrast the two limits: $\lambda\to\infty$ at fixed $N$ versus $N\to\infty$ at fixed $\lambda$.</p>`,
        correctExplanation: S`Asymptotic expansions fix the truncation order $N$ and send $\lambda\to\infty$; convergence fixes $\lambda$ and sends $N\to\infty$.`,
        wrongExplanations: {
          1: S`Many classic asymptotic series (like Stirling's series and the Laplace integral above) diverge as $N\to\infty$ for every finite $\lambda$.`,
          2: S`Accuracy depends on the specific function and truncation order.`,
          3: S`Explicit remainder bounds justify every asymptotic expansion.`
        }
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need the leading behavior of $\int_{-\infty}^\infty e^{-\lambda x^2}\cos(x)\,dx$ as $\lambda\to\infty$.`,
        options: [
          S`Rescale $u=\sqrt{\lambda}\,x$ so the Gaussian concentrates on $x=O(\lambda^{-1/2})$, then expand $\cos(u/\sqrt\lambda)=1-O(u^2/\lambda)$`,
          S`Evaluate the integral at $\lambda=0$ and assume the answer is independent of $\lambda$`,
          S`Drop the exponential factor $e^{-\lambda x^2}$ because it vanishes as $x\to\infty$`,
          S`Keep only the tail region $|x|>10$`
        ],
        correctIndex: 0,
        explanation: S`Rescaling aligns the integrand with the narrow dominant region $|x|=O(\lambda^{-1/2})$, yielding $\sqrt{\pi/\lambda}[1+O(\lambda^{-1})]$.`,
        wrongExplanations: {
          1: S`At $\lambda=0$ the integral does not even converge.`,
          2: S`The exponential controls the entire contribution and determines the $\lambda^{-1/2}$ scale.`,
          3: S`For large $\lambda$, the region $|x|>10$ is suppressed by $e^{-100\lambda}$ and is exponentially negligible.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Approximate $I(20)=\int_0^\infty \frac{e^{-20x}}{1+x}\,dx$ with two terms and bound the remainder.`,
        steps: [
          { given: S`Use $I(\lambda)=\frac{1}{\lambda}-\frac{1}{\lambda^2}+R(\lambda)$ with $0< R(\lambda)\le \frac{2}{\lambda^3}$.` },
          { given: S`Compute terms: $1/20=0.05$ and $1/400=0.0025$.` },
          { prompt: S`Enter the two-term approximation $0.05-0.0025$.`, accept: [0.0475], tolerance: 1e-6, placeholder: 'Decimal', explanation: S`$0.05-0.0025=0.0475$.`, wrongHint: 'Subtract 0.0025 from 0.05.' },
          { prompt: S`Enter the remainder upper bound $2/20^3$.`, accept: [0.00025], tolerance: 1e-7, placeholder: 'Decimal', explanation: S`$2/8000=0.00025$, so $0.0475< I(20)\le 0.04775$.`, wrongHint: S`Compute $20^3=8000$ and divide 2 by 8000.` }
        ],
        completionMessage: S`Controlled estimate verified: $0.0475< I(20)\le 0.04775$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to build a rigorous two-term asymptotic expansion for $I(\lambda)=\int_0^\infty \frac{e^{-\lambda x}}{1+x}\,dx$ as $\lambda\to\infty$.`,
        steps: [
          { content: S`Identify the limiting parameter ($\lambda\to\infty$) and the dominant contribution scale ($x\sim 1/\lambda$).` },
          { content: S`Replace $\frac{1}{1+x}$ with the exact identity $1-x+\frac{x^2}{1+x}$ valid for all $x\ge 0$.` },
          { content: S`Integrate the polynomial terms explicitly using $\int_0^\infty x^n e^{-\lambda x}\,dx=n!/\lambda^{n+1}$ to get $\frac{1}{\lambda}-\frac{1}{\lambda^2}$.` },
          { content: S`Bound the remainder by $0< R(\lambda)\le \frac{2}{\lambda^3}$ and verify it is asymptotically smaller than $\frac{1}{\lambda^2}$.` }
        ],
        explanation: S`Exact algebraic identities plus remainder bounds prevent unjustified infinite series swaps.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What does $f(\lambda)\sim g(\lambda)$ as $\lambda\to\infty$ mean?`, back: S`$\lim_{\lambda\to\infty} f(\lambda)/g(\lambda)=1$ (relative error tends to zero).` },
      { type: 'why', front: S`Why can a divergent asymptotic series still give highly accurate approximations?`, back: S`At large $\lambda$, the remainder after a small fixed number of terms $N$ is bounded by a higher inverse power of $\lambda$, even though sending $N\to\infty$ at fixed $\lambda$ diverges.` },
      { type: 'how', front: S`How do you determine the dominant width of a Gaussian integral $\int_{-\infty}^\infty e^{-\lambda x^2}\,dx$?`, back: S`Rescale $u=\sqrt\lambda\,x$ so the exponent is $O(1)$; the contributing width scales as $\lambda^{-1/2}$.` }
    ]
  });

  applyEnrichment('landau-math-methods', 'gamma-bessel', {
    hook: { html: S`<p>Solve the wave equation on a circular drumhead with fixed rim at radius $R$. Every cylindrical radial equation admits two linearly independent Bessel solutions, $J_0(kr)$ and $Y_0(kr)$. Yet $Y_0(kr)$ blows up logarithmically toward $-\infty$ at the drum's center $r=0$. Physical finiteness at the center eliminates $Y_0$, while the clamped rim fixes the discrete zeros of $J_0(kR)=0$.</p>` },
    definition: { html: S`<p>For $\operatorname{Re}x>0$, the Gamma function is $\Gamma(x)=\int_0^\infty t^{x-1}e^{-t}\,dt$, obeying $\Gamma(x+1)=x\Gamma(x)$ and $\Gamma(n+1)=n!$ for integers $n\ge 0$. Bessel's equation of order $\nu$ is $x^2y''+xy'+(x^2-\nu^2)y=0$; the Bessel function of the first kind $J_\nu(x)$ is the solution regular at $x=0$ for integer $\nu\ge 0$ (with $J_0(0)=1$ and $J_0'(0)=0$).</p>` },
    formalDefinitions: [
      { term: 'Gamma Recurrence & Half-Integer Seed', symbol: S`\Gamma(x+1)=x\Gamma(x),\quad \Gamma(1/2)=\sqrt\pi`, definition: S`Extends factorial values smoothly and analytically continues to $\mathbb C\setminus\{0,-1,-2,\dots\}$ with simple poles at nonpositive integers.` },
      { term: S`Bessel Equation (Order $\nu$)`, symbol: S`x^2y''+xy'+(x^2-\nu^2)y=0`, definition: S`Arises from separating the Helmholtz equation $\nabla^2 u+k^2 u=0$ in cylindrical coordinates with dimensionless argument $x=kr$.` }
    ],
    stuckGuide: { html: S`<ol><li>For $\Gamma(x)$, verify the domain ($x>0$ for the integral definition) and reduce repeatedly via $\Gamma(x+1)=x\Gamma(x)$.</li><li>For cylindrical PDEs, form the dimensionless variable $x=kr$ before writing Bessel's equation.</li><li>Test regularity at $r=0$ to discard the singular solution $Y_0$ when the origin is inside the domain.</li><li>Apply the outer boundary condition (e.g. $J_0(kR)=0$ for a fixed rim) to quantize the allowed wave numbers $k$.</li></ol>` },
    selfStudyGuide: {
      title: 'Gamma and Bessel Study Notes',
      intro: 'Treat special functions as solutions defined by their equations, regularity, and boundary data.',
      cards: [
        { title: 'Core Task', content: S`Evaluate integer and half-integer $\Gamma$ values via recurrence, pick regular radial Bessel modes, and scale mode wave numbers with domain radius $R$.` },
        { title: 'Method', content: S`Use $\Gamma(n)=(n-1)!$ for positive integers and $\Gamma(1/2)=\sqrt\pi$ for half-integers. For a fixed circular rim, solve $J_0(kR)=\alpha_{0,n}$ ($kR\approx 2.4048$ for the fundamental).` },
        { title: 'Contrasting / Limiting Case', content: S`If the origin $r=0$ is excluded (an annular drum $a\le r\le b$), the singular solution $Y_0(kr)$ becomes physically admissible and must be retained to meet both inner and outer boundary conditions.` },
        { title: 'When This Method Fails', content: S`The integral $\int_0^\infty t^{x-1}e^{-t}\,dt$ diverges for $x\le 0$. Using $J_0(kR)=0$ fails for a free-rim membrane, which instead imposes the derivative condition $J_0'(kR)=0$.` }
      ]
    },
    universityWalkthrough: {
      title: 'How Regularity and Rim Conditions Quantize a Drumhead',
      intro: 'See why a fixed circular membrane exhibits non-uniform frequency spacing.',
      sections: [
        { title: 'Core Argument', content: S`An axisymmetric mode $u(r,t)=R(r)\cos(\omega t)$ of $\partial_{tt}u=c^2\nabla^2 u$ obeys $r^2R''+rR'+(kr)^2R=0$ with $k=\omega/c$. The general solution is $R(r)=AJ_0(kr)+BY_0(kr)$.` },
        { title: 'Worked Transfer Chain', content: S`Because $Y_0(kr)\sim \frac{2}{\pi}\ln(kr)$ diverges as $r\to 0$, finite displacement at the center forces $B=0$. Fixing the rim $R(a)=0$ gives $J_0(ka)=0$, so $k_1\approx 2.4048/a$ and $k_2\approx 5.5201/a$. Their ratio is $k_2/k_1\approx 2.30$, distinct from the integer ratio $2$ of a 1D string.` },
        { title: 'Check for Understanding', content: S`If the drum radius triples from $a$ to $3a$ with the same wave speed $c$, the fundamental frequency drops to $\omega_1/3$ because $k_1a\approx 2.4048$ stays fixed.` }
      ]
    },
    cliffhanger: {
      question: 'When the geometry shifts from a flat cylinder to a sphere, which orthogonal polynomial family replaces Bessel functions for axisymmetric angular modes?',
      targetModuleId: 'landau-math-methods',
      targetTopicId: 'legendre-boundary-modes',
      label: 'Open Legendre Modes'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`Why is the second linearly independent solution $Y_0(kr)$ discarded for an axisymmetric wave mode on a solid circular membrane $0\le r\le R$?`,
        options: [
          S`Because $Y_0(kr)$ diverges logarithmically as $r\to 0$, violating regularity at the center.`,
          S`Because $Y_0(kr)$ does not solve Bessel's equation.`,
          S`Because $Y_0(kR)$ can never equal zero for any $k>0$.`,
          S`Because Bessel equations have only one solution.`
        ],
        correctIndex: 0,
        hint: S`<p>Check the behavior of both $J_0(x)$ and $Y_0(x)$ near $x=0$.</p>`,
        correctExplanation: S`On a solid disk containing $r=0$, physical finiteness eliminates the singular solution $Y_0(kr)$, leaving only multiples of $J_0(kr)$.`,
        wrongExplanations: {
          1: S`$Y_0(kr)$ is a valid linearly independent solution for $r>0$.`,
          2: S`$Y_0(x)$ has infinitely many positive zeros; it is excluded by regularity at $r=0$, not by the rim condition.`,
          3: S`Every linear second-order ODE has two linearly independent solutions.`
        }
      },
      {
        difficulty: 'hard',
        question: S`For what real values of $x$ does the integral definition $\Gamma(x)=\int_0^\infty t^{x-1}e^{-t}\,dt$ converge?`,
        options: [
          S`$x>0$ only.`,
          S`All real $x$, including $x=0$ and negative integers.`,
          S`$x\ge 0$ only.`,
          S`Positive integers $x=1,2,3,\dots$ only.`
        ],
        correctIndex: 0,
        hint: S`<p>Inspect the integrand singularity near $t=0^+$.</p>`,
        correctExplanation: S`Near $t=0^+$, $t^{x-1}e^{-t}\sim t^{x-1}$, whose integral converges if and only if $x-1>-1$, i.e. $x>0$.`,
        wrongExplanations: {
          1: S`At $x\le 0$ the integral diverges at $t=0$; values outside $x>0$ require analytic continuation and still have poles at $0,-1,-2,\dots$.`,
          2: S`At $x=0$, $\int_0^1 t^{-1}\,dt$ diverges logarithmically.`,
          3: S`The integral converges for all real $x>0$, including half-integers like $x=1/2$.`
        }
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You solve the axisymmetric Helmholtz equation on an annular membrane $a\le r\le b$ (with a central hole of radius $a>0$) clamped at both edges.`,
        options: [
          S`Retain the full general solution $AJ_0(kr)+BY_0(kr)$ and apply both boundary conditions at $r=a$ and $r=b$`,
          S`Discard $Y_0(kr)$ automatically because Bessel problems never use it`,
          S`Use $\Gamma(kR)$ to set the boundary zeros`,
          S`Impose $J_0(ka)=0$ and ignore $r=b$`
        ],
        correctIndex: 0,
        explanation: S`Because the hole excludes $r=0$, $Y_0(kr)$ is completely regular on $[a,b]$ and is needed to satisfy two boundary conditions.`,
        wrongExplanations: {
          1: S`Discarding $Y_0$ leaves only one constant for two independent boundary conditions.`,
          2: S`The Gamma function has no zeros in the complex plane and does not solve Bessel's equation.`,
          3: S`Both rims constrain the standing wave mode.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Evaluate $\frac{\Gamma(7/2)}{\sqrt\pi}$ using $\Gamma(x+1)=x\Gamma(x)$ and $\Gamma(1/2)=\sqrt\pi$.`,
        steps: [
          { given: S`First step: $\Gamma(7/2)=\frac{5}{2}\Gamma(5/2)$.` },
          { given: S`Second step: $\Gamma(5/2)=\frac{3}{2}\Gamma(3/2)=\frac{3}{2}\cdot\frac{1}{2}\Gamma(1/2)$.` },
          { prompt: S`Enter the numerical ratio $\frac{\Gamma(5/2)}{\sqrt\pi}$.`, accept: [0.75, '3/4'], tolerance: 1e-6, placeholder: 'e.g. 3/4', explanation: S`$\frac{3}{2}\cdot\frac{1}{2}=\frac{3}{4}=0.75$.`, wrongHint: S`Multiply $3/2$ by $1/2$.` },
          { prompt: S`Enter $\frac{\Gamma(7/2)}{\sqrt\pi}$.`, accept: [1.875, '15/8'], tolerance: 1e-6, placeholder: 'e.g. 15/8', explanation: S`$\frac{5}{2}\cdot\frac{3}{4}=\frac{15}{8}=1.875$.`, wrongHint: S`Multiply $5/2$ by $3/4$.` }
        ],
        completionMessage: S`Verified: $\Gamma(7/2)=\frac{15}{8}\sqrt\pi$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to find the fundamental axisymmetric frequency of a clamped circular membrane of radius $R$ and wave speed $c$.`,
        steps: [
          { content: S`Separate variables with $u(r,t)=R_0(r)\cos(\omega t)$ and set $k=\omega/c$ to get Bessel's equation of order $0$.` },
          { content: S`Write the general solution $AJ_0(kr)+BY_0(kr)$ and set $B=0$ by regularity at $r=0$.` },
          { content: S`Impose the fixed-rim boundary condition $J_0(kR)=0$, selecting the smallest positive zero $kR\approx 2.4048$.` },
          { content: S`Solve for the fundamental angular frequency $\omega_1=ck_1\approx 2.4048\,c/R$ and check units ($\mathrm{s}^{-1}$).` }
        ],
        explanation: S`Regularity selects $J_0$, the rim quantizes $kR$, and $c$ converts wavenumber to frequency.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`How is $\Gamma(x)$ related to factorials for nonnegative integers $n$?`, back: S`$\Gamma(n+1)=n!$ (for example, $\Gamma(4)=3!=6$).` },
      { type: 'why', front: S`Why do the zeros of $J_0(kR)$ determine the allowed modes of a fixed circular drum?`, back: S`Because regularity at $r=0$ selects $J_0(kr)$, and zero displacement at the rim $r=R$ forces $J_0(kR)=0$.` },
      { type: 'how', front: S`How does the fundamental wave number $k_1$ of a fixed circular membrane scale if the radius doubles?`, back: S`Since $k_1R\approx 2.4048$ is dimensionless and fixed, doubling $R$ halves $k_1$.` }
    ]
  });

  applyEnrichment('landau-math-methods', 'legendre-boundary-modes', {
    hook: { html: S`<p>Solve the angular Laplace equation in spherical coordinates with polar variable $x=\cos\theta\in[-1,1]$. Its Frobenius power series diverges at the north and south poles ($x=\pm 1$) unless the series terminates at a finite integer degree $\ell\ge 0$. Regularity at the poles selects the Legendre polynomials $P_\ell(\cos\theta)$ automatically.</p>` },
    definition: { html: S`<p>For integers $\ell\ge 0$, the Legendre polynomial $P_\ell(x)$ is the unique polynomial solution of $\frac{d}{dx}[(1-x^2)P_\ell'(x)]+\ell(\ell+1)P_\ell(x)=0$ on $[-1,1]$ normalized by $P_\ell(1)=1$. They satisfy orthogonality $\int_{-1}^1 P_\ell(x)P_m(x)\,dx=\frac{2}{2\ell+1}\delta_{\ell m}$.</p>` },
    formalDefinitions: [
      { term: 'Legendre Differential Equation', symbol: S`\frac{d}{dx}[(1-x^2)y']+\ell(\ell+1)y=0`, definition: S`Regularity at the singular endpoints $x=\pm 1$ forces integer $\ell\ge 0$ and selects the polynomial family $P_\ell(x)$.` },
      { term: 'Orthogonality & Normalization', symbol: S`\int_{-1}^1 P_\ell(x)P_m(x)\,dx=\frac{2}{2\ell+1}\delta_{\ell m}`, definition: S`Determines expansion coefficients $a_\ell=\frac{2\ell+1}{2}\int_{-1}^1 g(x)P_\ell(x)\,dx$ for well-behaved axisymmetric boundary data $g(\cos\theta)$.` }
    ],
    stuckGuide: { html: S`<ol><li>Check whether the boundary data depend only on $\theta$ (axisymmetric $\Rightarrow P_\ell(\cos\theta)$) or also on $\phi$ (requires full spherical harmonics $Y_{\ell m}$).</li><li>Substitute $x=\cos\theta$ so the domain becomes $x\in[-1,1]$.</li><li>Express low-degree polynomials directly in terms of $P_0=1$, $P_1=x$, $P_2=\frac{1}{2}(3x^2-1)$, or integrate against $P_\ell$.</li><li>Verify endpoint normalization $P_\ell(1)=1$ and parity $P_\ell(-x)=(-1)^\ell P_\ell(x)$.</li></ol>` },
    selfStudyGuide: {
      title: 'Legendre Modes Study Notes',
      intro: S`Exploit orthogonality and parity on $x=\cos\theta\in[-1,1]$ to match spherical boundaries cleanly.`,
      cards: [
        { title: 'Core Task', content: S`Verify Legendre polynomial solutions, decompose axisymmetric angular data $g(\cos\theta)$ into $P_\ell(\cos\theta)$, and apply orthogonality integrals.` },
        { title: 'Method', content: S`For polynomial data, invert low-order definitions ($x^2=\frac13 P_0+\frac23 P_2$) directly. For general $g(x)$, compute $a_\ell=\frac{2\ell+1}{2}\int_{-1}^1 g(x)P_\ell(x)\,dx$.` },
        { title: 'Contrasting / Limiting Case', content: S`If $g(x)$ is even (symmetric across the equator $\theta=\pi/2$), all odd-$\ell$ coefficients vanish; if odd, all even-$\ell$ coefficients vanish.` },
        { title: 'When This Method Fails', content: S`Axisymmetric $P_\ell(\cos\theta)$ alone cannot represent data depending on the azimuthal angle $\phi$; associated Legendre functions and spherical harmonics $Y_{\ell m}(\theta,\phi)$ are required.` }
      ]
    },
    universityWalkthrough: {
      title: 'Matching Spherical Potentials via Orthogonality',
      intro: S`See how a quadrupole surface charge selects only $\ell=0$ and $\ell=2$.`,
      sections: [
        { title: 'Core Argument', content: S`In spherical coordinates without $\phi$-dependence, separable solutions of Laplace's equation take the form $(A_\ell r^\ell+B_\ell r^{-\ell-1})P_\ell(\cos\theta)$. Regularity at $r=0$ eliminates $r^{-\ell-1}$ inside a sphere; decay at $r\to\infty$ eliminates $r^\ell$ outside.` },
        { title: 'Worked Transfer Chain', content: S`Suppose a spherical shell of radius $R$ has surface potential $V(R,\theta)=V_0\cos^2\theta$. Writing $x=\cos\theta$, we have $x^2=\frac13 P_0(x)+\frac23 P_2(x)$. Inside ($r\le R$), $V(r,\theta)=V_0\left[\frac13+\frac23(r/R)^2 P_2(\cos\theta)\right]$; outside ($r\ge R$), $V(r,\theta)=V_0\left[\frac13(R/r)+\frac23(R/r)^3 P_2(\cos\theta)\right]$.` },
        { title: 'Check for Understanding', content: S`At the equator ($\theta=\pi/2$, $x=0$), $P_2(0)=-1/2$, giving $V(R,\pi/2)=V_0[\frac13+\frac23(-\frac12)]=0=V_0\cos^2(\pi/2)$.` }
      ]
    },
    cliffhanger: {
      question: 'When the full three-dimensional spherical symmetry of the hydrogen atom enters quantum mechanics, how do angular eigenfunctions quantize both orbital magnitude and its z-projection?',
      targetModuleId: 'landau-quantum-methods',
      targetTopicId: 'central-potential-hydrogen',
      label: 'Open Hydrogen Central Potential'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`Why do the Legendre polynomials $P_\ell(x)$ have strictly nonnegative integer index $\ell$ in spherical boundary-value problems?`,
        options: [
          S`Regularity at the poles $x=\pm 1$ ($\theta=0,\pi$) requires the power series to terminate as a polynomial.`,
          S`Because $\cos\theta$ can only equal integers.`,
          S`Because the Legendre equation has constant coefficients.`,
          S`Because negative $\ell$ violates the Pythagorean identity.`
        ],
        correctIndex: 0,
        hint: S`<p>Examine the factor $(1-x^2)$ multiplying $y'$ at $x=\pm 1$.</p>`,
        correctExplanation: S`The endpoints $x=\pm 1$ are regular singular points; non-terminating solutions diverge logarithmically there, so physical regularity selects polynomial degrees $\ell=0,1,2,\dots$.`,
        wrongExplanations: {
          1: S`$\cos\theta$ spans the continuous interval $[-1,1]$.`,
          2: S`The coefficient $(1-x^2)$ depends explicitly on $x$.`,
          3: S`Note $\ell$ enters via $\ell(\ell+1)$, which is symmetric under $\ell\mapsto -\ell-1$; termination picks $\ell\ge 0$.`
        }
      },
      {
        difficulty: 'hard',
        question: S`Suppose a spherical boundary condition is $V(R,\theta,\phi)=V_0\sin\theta\cos\phi$. Why is an expansion solely in $P_\ell(\cos\theta)$ insufficient?`,
        options: [
          S`Because $V$ depends explicitly on the azimuthal angle $\phi$, breaking axial symmetry and requiring spherical harmonics $Y_{\ell m}(\theta,\phi)$ with $m\ne 0$.`,
          S`Because $\sin\theta$ is discontinuous at $\theta=\pi/2$.`,
          S`Because $P_\ell$ fails to be orthogonal on $[-1,1]$.`,
          S`Because $\ell=1$ is forbidden in spherical coordinates.`
        ],
        correctIndex: 0,
        hint: S`<p>Check which angular coordinates appear in $P_\ell(\cos\theta)$.</p>`,
        correctExplanation: S`Legendre polynomials depend only on $\theta$ (the $m=0$ sector); azimuthal variation $\cos\phi$ demands nonzero $m$ spherical harmonics.`,
        wrongExplanations: {
          1: S`$\sin\theta$ is smooth everywhere on $[0,\pi]$.`,
          2: S`Legendre polynomials are mutually orthogonal on $[-1,1]$.`,
          3: S`$\ell=1$ is allowed and in fact carries the $Y_{1,\pm 1}$ terms of $\sin\theta\cos\phi$.`
        }
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You need the Legendre expansion of $g(x)=x^2+x$ on $[-1,1]$ in the basis $P_0=1$, $P_1=x$, $P_2=\frac12(3x^2-1)$.`,
        options: [
          S`Rearrange $P_2$ algebraically to substitute $x^2=\frac13 P_0+\frac23 P_2$ and keep $x=P_1$`,
          S`Compute numerical Simpson integrals for $\ell=0,1,\dots,10$`,
          S`Use a Fourier sine series on $[-\pi,\pi]$`,
          S`Set $a_0=0$ because $x^2$ is even`
        ],
        correctIndex: 0,
        explanation: S`Low-degree polynomials decompose exactly in a single line into $P_0,P_1,P_2$, with all $\ell\ge 3$ coefficients vanishing identically.`,
        wrongExplanations: {
          1: S`Exact algebraic rewriting beats approximate integration and terminates at $\ell=2$.`,
          2: S`A Fourier sine series does not match the spherical angular eigenbasis.`,
          3: S`Even functions can have nonzero $a_0$; $x^2$ has mean $1/3\ne 0$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Compute the normalization integral $\int_{-1}^1 [P_2(x)]^2\,dx$ directly from the orthogonality formula $\frac{2}{2\ell+1}$.`,
        steps: [
          { given: S`For Legendre polynomials, $\int_{-1}^1 P_\ell(x)P_m(x)\,dx=\frac{2}{2\ell+1}\delta_{\ell m}$.` },
          { given: S`For $\ell=2$, the denominator is $2(2)+1=5$.` },
          { prompt: S`Enter $\int_{-1}^1 [P_2(x)]^2\,dx$ as a decimal or fraction.`, accept: [0.4, '2/5'], tolerance: 1e-6, placeholder: 'e.g. 2/5', explanation: S`$\frac{2}{2(2)+1}=\frac{2}{5}=0.4$.`, wrongHint: S`Substitute $\ell=2$ into $2/(2\ell+1)$.` },
          { prompt: S`Enter $\int_{-1}^1 P_1(x)P_2(x)\,dx$ by orthogonality.`, accept: [0], tolerance: 0, placeholder: 'Number', explanation: S`Distinct degrees ($\ell=1\ne 2$) are orthogonal, so the integral equals $0$.`, wrongHint: S`Use $\delta_{1,2}=0$.` }
        ],
        completionMessage: S`Verified: $\int_{-1}^1 P_2^2\,dx=2/5$ and $\int_{-1}^1 P_1P_2\,dx=0$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to solve an axisymmetric Laplace problem inside a sphere $r\le R$ with given $V(R,\theta)=g(\cos\theta)$.`,
        steps: [
          { content: S`Write the separable axisymmetric solution $\sum_{\ell=0}^\infty (A_\ell r^\ell+B_\ell r^{-\ell-1})P_\ell(\cos\theta)$.` },
          { content: S`Set every $B_\ell=0$ to enforce finite potential at the center $r=0$.` },
          { content: S`Match the boundary $r=R$ by projecting $g(x)$ onto each $P_\ell(x)$: $A_\ell R^\ell=\frac{2\ell+1}{2}\int_{-1}^1 g(x)P_\ell(x)\,dx$.` },
          { content: S`Check $V(R,0)=\sum A_\ell R^\ell=g(1)$ using the normalization $P_\ell(1)=1$.` }
        ],
        explanation: S`Interior regularity removes singular $r^{-\ell-1}$ terms; orthogonality determines the remaining coefficients.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the value of $P_\ell(1)$ for every integer $\ell\ge 0$?`, back: S`$P_\ell(1)=1$ (standard normalization of Legendre polynomials).` },
      { type: 'why', front: S`Why do $P_\ell(x)$ satisfy orthogonality over $[-1,1]$ with weight $1$?`, back: S`Because the Legendre operator $\frac{d}{dx}[(1-x^2)\frac{d}{dx}]$ is self-adjoint (Sturm-Liouville form) on $[-1,1]$ with endpoint weight $(1-x^2)$ vanishing at $\pm 1$.` },
      { type: 'how', front: S`How do you isolate coefficient $a_\ell$ in $g(x)=\sum a_m P_m(x)$?`, back: S`Multiply both sides by $P_\ell(x)$, integrate over $[-1,1]$, and divide by $\frac{2}{2\ell+1}$ to get $a_\ell=\frac{2\ell+1}{2}\int_{-1}^1 g(x)P_\ell(x)\,dx$.` }
    ]
  });

  applyEnrichment('landau-math-methods', 'elliptic-hypergeometric', {
    hook: { html: S`<p>Compute the period of a simple pendulum released from $179^\circ$ (just below upright balance) using the textbook formula $T=2\pi\sqrt{\ell/g}$. That formula predicts the exact same period as a $1^\circ$ swing, while the real pendulum lingers near the top and takes several times longer. The exact period involves the complete elliptic integral $K(k)$, which diverges logarithmically as $k=\sin(\theta_0/2)\to 1^-$.</p>` },
    definition: { html: S`<p>For real modulus $|k|<1$, the complete elliptic integral of the first kind is $K(k)=\int_0^{\pi/2}\frac{d\theta}{\sqrt{1-k^2\sin^2\theta}}$ (some conventions write $m=k^2$). For $|z|<1$ and $c\notin\{0,-1,-2,\dots\}$, the Gauss hypergeometric function is $ {}_2F_1(a,b;c;z)=\sum_{n=0}^\infty \frac{(a)_n(b)_n}{(c)_n}\frac{z^n}{n!}$, where $(a)_0=1$ and $(a)_n=a(a+1)\cdots(a+n-1)$.</p>` },
    formalDefinitions: [
      { term: S`Complete Elliptic Integral $K(k)$`, symbol: S`K(k)=\int_0^{\pi/2}[1-k^2\sin^2\theta]^{-1/2}\,d\theta`, definition: S`Defined for real $|k|<1$; satisfies $K(0)=\pi/2$ and diverges as $k\to 1^-$. Note convention distinction between modulus $k$ and parameter $m=k^2$.` },
      { term: 'Hypergeometric Connection', symbol: S`K(k)=\frac{\pi}{2}\,{}_2F_1\!\left(\frac12,\frac12;1;k^2\right)`, definition: S`Links the elliptic integral directly to a power series convergent strictly on $|k|<1$.` }
    ],
    stuckGuide: { html: S`<ol><li>Verify whether the source uses modulus $k$ or parameter $m=k^2$ before substituting numbers.</li><li>Check the convergence domain ($|k|<1$ or $|z|<1$) before truncating a series.</li><li>For $n$-th series terms, compute rising factorials $(a)_n$ step by step starting from $(a)_0=1$.</li><li>Test the $k=0$ or $z=0$ limit to anchor both prefactors and physical units.</li></ol>` },
    selfStudyGuide: {
      title: 'Elliptic and Hypergeometric Study Notes',
      intro: S`Track parameter conventions ($k$ vs $m=k^2$) and convergence disks strictly.`,
      cards: [
        { title: 'Core Task', content: S`Evaluate $K(0)$ and low-order series expansions of $K(k)$ and $ {}_2F_1(a,b;c;z)$ within their convergence domain, and identify failure near the boundary $|k|=1$.` },
        { title: 'Method', content: S`Expand $(1-k^2\sin^2\theta)^{-1/2}=1+\frac12 k^2\sin^2\theta+O(k^4)$ and integrate term by term on $[0,\pi/2]$ (or use the $ {}_2F_1$ formula directly).` },
        { title: 'Contrasting / Limiting Case', content: S`For a small pendulum amplitude $\theta_0\ll 1$, $k=\sin(\theta_0/2)\approx \theta_0/2$, giving $T=4\sqrt{\ell/g}\,K(k)\approx 2\pi\sqrt{\ell/g}(1+\theta_0^2/16)$.` },
        { title: 'When This Method Fails', content: S`Evaluating the $ {}_2F_1$ series at $|z|\ge 1$ fails outside its convergence disk. Replacing $k$ with $m=k^2$ silently introduces a large numerical error whenever $0< k<1$.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why the Nonlinear Pendulum Period Diverges Near the Top',
      intro: 'Connect the exact integral directly to physical slowing near an unstable equilibrium.',
      sections: [
        { title: 'Core Argument', content: S`Conservation of energy for a pendulum of length $\ell$ released from angle $\theta_0\in(0,\pi)$ gives $T=4\sqrt{\ell/g}\,K(k)$ with $k=\sin(\theta_0/2)$. At small $\theta_0$, $k\to 0$ and $K(0)=\pi/2$ recovers $T_0=2\pi\sqrt{\ell/g}$.` },
        { title: 'Worked Transfer Chain', content: S`From $K(k)=\frac{\pi}{2}\,{}_2F_1(\frac12,\frac12;1;k^2)$, the $n=1$ term is $\frac{\pi}{2}\cdot\frac{(1/2)(1/2)}{1\cdot 1}k^2=\frac{\pi}{2}\cdot\frac{k^2}{4}$. Thus $T/T_0=1+\frac{1}{4}k^2+O(k^4)\approx 1+\frac{\theta_0^2}{16}$. Even at $\theta_0=60^\circ$ ($k=1/2$), the first correction alone adds $1/16=6.25\%$ to the period.` },
        { title: 'Check for Understanding', content: S`As $\theta_0\to\pi^-$, $k\to 1^-$ and the integrand $(1-\sin^2\theta)^{-1/2}=1/\cos\theta$ becomes non-integrable at $\theta=\pi/2$, matching the infinite time required to approach the upright unstable equilibrium.` }
      ]
    },
    cliffhanger: {
      question: 'When small oscillations generalize to arbitrary smooth potentials near equilibrium, how does the quadratic curvature replace the exact nonlinear force law?',
      targetModuleId: 'landau-mechanics',
      targetTopicId: 'mechanics-oscillations',
      label: 'Open Oscillations and Stability'
    },
    addExercises: [
      {
        difficulty: 'medium',
        question: S`What happens to the complete elliptic integral $K(k)=\int_0^{\pi/2}[1-k^2\sin^2\theta]^{-1/2}\,d\theta$ as $k\to 1^-$?`,
        options: [
          S`It diverges to $+\infty$, reflecting the infinite period at the pendulum separatrix.`,
          S`It approaches $0$.`,
          S`It approaches $\pi/2$.`,
          S`It approaches $1$.`
        ],
        correctIndex: 0,
        hint: S`<p>Examine the denominator $\sqrt{1-\sin^2\theta}=\cos\theta$ near the upper limit $\theta=\pi/2$.</p>`,
        correctExplanation: S`At $k=1$, the integrand becomes $\sec\theta$, whose integral on $[0,\pi/2)$ diverges logarithmically to $+\infty$.`,
        wrongExplanations: {
          1: S`The integrand is strictly $\ge 1$ everywhere on $[0,\pi/2)$, so $K(k)\ge \pi/2$ always.`,
          2: S`$\pi/2$ is the $k=0$ value, the minimum of $K(k)$ on $[0,1)$.`,
          3: S`The integral exceeds $\pi/2\approx 1.57$ for all $k\in(0,1)$.`
        }
      },
      {
        difficulty: 'hard',
        question: S`Why is the parameter $c$ restricted to avoid nonpositive integers ($c\ne 0,-1,-2,\dots$) in $ {}_2F_1(a,b;c;z)=\sum_{n=0}^\infty \frac{(a)_n(b)_n}{(c)_n}\frac{z^n}{n!}$?`,
        options: [
          S`Because the rising factorial $(c)_n=c(c+1)\cdots(c+n-1)$ hits zero for sufficiently large $n$, causing division by zero.`,
          S`Because the series converges only when $c$ is negative.`,
          S`Because $(a)_n$ vanishes when $c=0$.`,
          S`Because $z^n$ is undefined for $c\le 0$.`
        ],
        correctIndex: 0,
        hint: S`<p>Evaluate $(c)_n$ when $c=-1$ and $n=2$.</p>`,
        correctExplanation: S`If $c=-k$ (integer $k\ge 0$), the factor $(c+k)=0$ appears in $(c)_n$ for every $n\ge k+1$, producing undefined terms unless terminated earlier.`,
        wrongExplanations: {
          1: S`Positive $c$ never produces a zero denominator.`,
          2: S`$(a)_n$ is independent of $c$.`,
          3: S`$z^n$ depends only on $z$ and $n$, not on $c$.`
        }
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A software table lists elliptic integrals parameterized by $m=k^2$, and your pendulum has modulus $k=\sin(\theta_0/2)=0.5$.`,
        options: [
          S`Look up $m=0.25$ in the table so the integrand $[1-m\sin^2\theta]^{-1/2}$ matches your model`,
          S`Look up $m=0.5$ directly without squaring`,
          S`Look up $m=\sqrt{0.5}\approx 0.707$`,
          S`Ignore $m$ and substitute $m=1$`
        ],
        correctIndex: 0,
        explanation: S`Always align the parameter convention: $m=k^2=(0.5)^2=0.25$.`,
        wrongExplanations: {
          1: S`Using $m=0.5$ actually evaluates $k=\sqrt{0.5}\approx 0.707$, overestimating the nonlinear period shift.`,
          2: S`Taking a square root moves in the wrong direction.`,
          3: S`At $m=1$ the complete elliptic integral diverges.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Compute the coefficient of $k^2$ in $\frac{2}{\pi}K(k)={}_2F_1(\frac12,\frac12;1;k^2)$.`,
        steps: [
          { given: S`The $n=0$ term is $1$.` },
          { given: S`The $n=1$ term is $\frac{(1/2)_1(1/2)_1}{(1)_1\cdot 1!}k^2$.` },
          { prompt: S`Enter the $n=1$ coefficient as a decimal or fraction.`, accept: [0.25, '1/4'], tolerance: 1e-6, placeholder: 'e.g. 0.25 or 1/4', explanation: S`$\frac{(1/2)(1/2)}{1\cdot 1}=1/4=0.25$.`, wrongHint: S`Multiply $1/2$ by $1/2$ and divide by $1$.` },
          { prompt: S`For $k=0.2$, enter the two-term approximation $1+\frac{1}{4}k^2$.`, accept: [1.01], tolerance: 1e-6, placeholder: 'Decimal', explanation: S`$1+\frac14(0.04)=1.01$.`, wrongHint: S`Square $0.2$ to get $0.04$, divide by $4$, and add $1$.` }
        ],
        completionMessage: S`Series check verified: $1+\frac14(0.2)^2=1.01$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the first nonlinear correction to the pendulum period $T/T_0=\frac{2}{\pi}K(k)$ at small amplitude $\theta_0\ll 1$.`,
        steps: [
          { content: S`Identify the modulus $k=\sin(\theta_0/2)$ and verify $|k|<1$ lies strictly inside the convergence disk.` },
          { content: S`Express $\frac{2}{\pi}K(k)={}_2F_1(\frac12,\frac12;1;k^2)$ in matching convention ($m=k^2$).` },
          { content: S`Compute the $n=0$ and $n=1$ terms to obtain $1+\frac14 k^2+O(k^4)$.` },
          { content: S`Substitute $k\approx \theta_0/2$ (radians) to get $T/T_0\approx 1+\theta_0^2/16$.` }
        ],
        explanation: S`Verifying parameter convention and convergence domain precedes expanding and substituting small $\theta_0$.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the exact value of $K(0)$?`, back: S`$K(0)=\int_0^{\pi/2} 1\,d\theta=\pi/2$.` },
      { type: 'why', front: S`Why does confusing modulus $k$ with parameter $m=k^2$ produce wrong elliptic integral values?`, back: S`Because for $0< k<1$, $k^2< k$; inserting $k$ where $m=k^2$ is expected evaluates a strictly larger integral.` },
      { type: 'how', front: S`How do you compute the rising factorial $(a)_n$?`, back: S`Set $(a)_0=1$ and multiply $n$ consecutive steps: $(a)_n=a(a+1)\cdots(a+n-1)$.` }
    ]
  });

  /* ============================================================
     MODULE 3: landau-mechanics (9 topics)
     ============================================================ */

  applyEnrichment('landau-mechanics', 'mechanics-models-newton', {
    hook: { html: S`<p>A rocket burns fuel continuously and sheds mass while accelerating through empty space. Writing $\mathbf F=d(m\mathbf v)/dt$ for the rocket alone, with its changing mass $m(t)$, produces a wrong equation of motion: the extra term $\dot m\mathbf v$ depends on the observer's velocity and breaks Galilean invariance. The balance $\sum\mathbf F_{\rm ext}=d\mathbf p/dt$ holds when $\mathbf p$ also counts the momentum that the exhaust carries across the boundary.</p>` },
    definition: { html: S`<p>In an inertial reference frame, a particle or fixed-mass body with constant mass $m>0$ ($\mathrm{kg}$) obeys $\sum\mathbf F=m\mathbf a$, where $\mathbf v=d\mathbf r/dt$ ($\mathrm{m/s}$), $\mathbf a=d\mathbf v/dt$ ($\mathrm{m/s^2}$), and $\mathbf F$ ($\mathrm{N}=\mathrm{kg\,m/s^2}$) sums exclusively external forces acting on the chosen object.</p>` },
    formalDefinitions: [
      { term: 'Newton Second Law (Constant Mass)', symbol: S`\sum\mathbf F_{\rm ext}=m\frac{d^2\mathbf r}{dt^2}`, definition: S`Valid in an inertial frame for constant mass $m>0$. Variable-mass systems require momentum-flux accounting rather than writing $m(t)\mathbf a$.` },
      { term: 'Galilean Velocity Addition', symbol: S`\mathbf v_{P,G}=\mathbf v_{P,C}+\mathbf v_{C,G}`, definition: S`Relates nonrelativistic velocities ($|\mathbf v|\ll c$) measured across frames moving at constant relative velocity.` }
    ],
    // mechanics-models-newton already has stuckGuide; helper preserves it.
    selfStudyGuide: {
      title: 'Newtonian Modeling Study Notes',
      intro: 'Fix the system boundary, inertial frame, and axes before writing a single component equation.',
      cards: [
        { title: 'Core Task', content: S`Isolate one object, catalog every external force acting on it, decompose vectors into axes, and distinguish average rate $\Delta x/\Delta t$ from instantaneous rate $dx/dt$.` },
        { title: 'Method', content: S`Draw the free-body diagram, choose positive axes, write $\sum F_x=ma_x$ and $\sum F_y=ma_y$ separately, and verify units ($\mathrm N/\mathrm{kg}=\mathrm{m/s^2}$).` },
        { title: 'Contrasting / Limiting Case', content: S`At constant velocity ($\mathbf a=0$), net force vanishes identically. At the peak of a vertical throw, $\mathbf v=0$ momentarily while $\mathbf a=-g\hat y\ne 0$.` },
        { title: 'When This Method Fails', content: S`Substituting changing mass into $\mathbf F=m\mathbf a$ fails for rockets and conveyor belts. Treating a rotating platform as inertial omits apparent Coriolis and centrifugal terms. Near light speed $c$, Newtonian kinematics fails.` }
      ]
    },
    universityWalkthrough: {
      title: 'Separating Force Pairs from Net Force',
      intro: 'Why action-reaction pairs never cancel on one free-body diagram.',
      sections: [
        { title: 'Core Argument', content: S`Newton's third law pairs forces between two distinct bodies: $\mathbf F_{A\text{ on }B}=-\mathbf F_{B\text{ on }A}$. Because $\mathbf F_{A\text{ on }B}$ acts on $B$ and $\mathbf F_{B\text{ on }A}$ acts on $A$, they appear in separate equations of motion and never cancel inside a single-body sum.` },
        { title: 'Worked Transfer Chain', content: S`For a $2\,\mathrm{kg}$ block pushed by $6\,\mathrm N$ on a frictionless table, gravity ($-19.6\,\mathrm N$) and normal force ($+19.6\,\mathrm N$) both act on the block (balancing vertically because $a_y=0$); the reaction force to weight acts on the Earth, outside the block's diagram. Horizontally, $a_x=6/2=3\,\mathrm{m/s^2}$.` },
        { title: 'Check for Understanding', content: S`If the block is pulled up by a light rope accelerating upward at $2\,\mathrm{m/s^2}$ ($g=9.8\,\mathrm{m/s^2}$), tension exceeds weight: $T=m(g+a)=2(11.8)=23.6\,\mathrm N$.` }
      ]
    },
    cliffhanger: {
      question: 'When only speed or maximum compression is needed along a path, how does integrating force over displacement eliminate time from the calculation?',
      targetModuleId: 'landau-mechanics',
      targetTopicId: 'mechanics-work-energy',
      label: 'Open Work and Energy'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`Why does substituting a time-varying mass $m(t)$ directly into $\sum\mathbf F_{\rm ext}=m(t)\mathbf a$ fail for a rocket expelling exhaust?`,
        options: [
          S`Because gravity vanishes in space.`,
          S`Because momentum leaves across the system boundary, requiring momentum balance that includes exhaust velocity relative to the rocket.`,
          S`Because acceleration is undefined when mass decreases.`,
          S`Because $\mathrm N/\mathrm{kg}$ differs from $\mathrm{m/s^2}$.`
        ],
        correctIndex: 1,
        hint: S`<p>Apply $\sum\mathbf F_{\rm ext}=d\mathbf p/dt$ to the fixed-mass system of rocket plus expelled exhaust packet over $dt$.</p>`,
        correctExplanation: S`A closed-boundary momentum balance over $dt$ accounts for the momentum carried away by exhaust mass $dm$, producing the thrust term $v_{\rm rel}(dm/dt)$.`,
        wrongExplanations: {
          0: S`The variable-mass flaw holds identically in zero gravity.`,
          2: S`Acceleration $\mathbf a=d\mathbf v/dt$ remains completely well-defined.`,
          3: S`The unit equivalence $1\,\mathrm N/\mathrm{kg}=1\,\mathrm{m/s^2}$ holds universally.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`For $x(t)=2t^2$ (meters, $t$ in seconds), find the average velocity in $\mathrm{m/s}$ over $[1,3]\,\mathrm s$.`,
        accept: [8],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Compute $[x(3)-x(1)]/(3-1)$.</p>`,
        explanation: S`$x(3)=18\,\mathrm m$, $x(1)=2\,\mathrm m$, so $\bar v=(18-2)/2=8\,\mathrm{m/s}$.`,
        solution: S`$(18-2)/(3-1)=8\,\mathrm{m/s}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A $5\,\mathrm{kg}$ crate moves on a rough floor with constant velocity $3\,\mathrm{m/s}$ while pulled horizontally by a $20\,\mathrm N$ rope. You need the kinetic friction magnitude.`,
        options: [
          S`Compute $F=m(3)=15\,\mathrm N$`,
          S`Apply equilibrium $\sum F_x=0$ because constant velocity implies zero acceleration, giving $f_k=20\,\mathrm N$`,
          S`Integrate force over distance to find work`,
          S`Include the crate's reaction force on the rope inside the crate's free-body diagram`
        ],
        correctIndex: 1,
        explanation: S`Constant velocity means $a_x=0$, so horizontal force balance immediately gives $f_k=20\,\mathrm N$.`,
        wrongExplanations: {
          0: S`Velocity is not acceleration; multiplying mass by velocity computes momentum, not force.`,
          2: S`Force balance answers this directly without needing work-energy.`,
          3: S`Action-reaction forces act on different bodies and never appear on the same diagram.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A $4\,\mathrm{kg}$ cart moves along $x$ with $x(t)=3t^2$ ($\mathrm m$, $t$ in $\mathrm s$). Find the constant net force acting on it.`,
        steps: [
          { given: S`Velocity: $v(t)=dx/dt=6t\,\mathrm{m/s}$.` },
          { prompt: S`Enter the constant acceleration $a=dv/dt$ in $\mathrm{m/s^2}$.`, accept: [6], tolerance: 0, placeholder: 'Number', explanation: S`$a=d(6t)/dt=6\,\mathrm{m/s^2}$.`, wrongHint: S`Differentiate $6t$ with respect to $t$.` },
          { prompt: S`Enter the net force $F=ma$ in newtons.`, accept: [24], tolerance: 0, placeholder: 'Number', explanation: S`$F=4\times 6=24\,\mathrm N$.`, wrongHint: S`Multiply mass $4\,\mathrm{kg}$ by acceleration.` }
        ],
        completionMessage: S`Verified: $a=6\,\mathrm{m/s^2}$ and $F=24\,\mathrm N$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to solve a constant-mass Newtonian dynamics problem.`,
        steps: [
          { content: S`Define the target object (system boundary) and confirm an inertial reference frame.` },
          { content: S`List all external forces acting on the object and select orthogonal coordinate axes.` },
          { content: S`Write $\sum F_i=ma_i$ component by component using consistent sign conventions.` },
          { content: S`Integrate with initial data $(x_0,v_0)$ and check units, signs, and limiting cases.` }
        ],
        explanation: S`System choice and inertial frame precede force sums and kinematic integration.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is an inertial reference frame in Newtonian mechanics?`, back: S`A frame in which a free object subject to zero net external force moves with constant velocity ($\mathbf a=0$).` },
      { type: 'why', front: S`Why do velocity and acceleration differ at the top of a vertical throw?`, back: S`Velocity measures instantaneous motion (briefly zero as direction reverses), whereas acceleration measures rate of velocity change (continuously $-g$ due to gravity).` },
      { type: 'how', front: S`How do you translate velocities between two frames moving at constant relative velocity?`, back: S`Add signed vectors head-to-tail: $\mathbf v_{P,G}=\mathbf v_{P,C}+\mathbf v_{C,G}$ in the nonrelativistic limit.` }
    ]
  });

  applyEnrichment('landau-mechanics', 'mechanics-work-energy', {
    hook: { html: S`<p>A $2\,\mathrm{kg}$ block slides $3\,\mathrm m$ east and then $3\,\mathrm m$ west against constant kinetic friction of $4\,\mathrm N$. It returns to its exact starting point, yet it has lost $24\,\mathrm J$ of kinetic energy rather than $0$. Nonconservative friction produces path-dependent work, so no potential function $U(x)$ can represent it.</p>` },
    definition: { html: S`<p>Along a piecewise smooth curve $C$, the work done by force $\mathbf F$ is $W=\int_C \mathbf F\cdot d\mathbf r$ (units $\mathrm J=\mathrm{N\,m}$). The work-energy theorem gives $W_{\rm net}=\Delta K$, with $K=\tfrac12 mv^2$ for constant mass $m$. A force is conservative on a region if $\oint \mathbf F\cdot d\mathbf r=0$ for every closed loop there, permitting $\mathbf F=-\nabla U$ and conserved mechanical energy $E=K+U$ when no explicit time dependence or nonconservative work enters.</p>` },
    formalDefinitions: [
      { term: 'Work-Energy Theorem', symbol: S`W_{\rm net}=\int_C \mathbf F_{\rm net}\cdot d\mathbf r=\Delta\left(\tfrac12 mv^2\right)`, definition: S`Holds for both conservative and nonconservative forces on a constant-mass particle in an inertial frame.` },
      { term: 'Conservative Potential Relation', symbol: S`\mathbf F=-\nabla U(x,y,z)`, definition: S`Valid on simply connected regions when $\nabla\times\mathbf F=0$ and $\mathbf F$ has no explicit time or velocity dependence; $U$ is defined up to an additive constant.` }
    ],
    stuckGuide: { html: S`<ol><li>Separate conservative forces (assign $U$) from nonconservative forces (compute $W_{\rm nc}$ explicitly).</li><li>Choose a single zero-reference level for each potential energy term and keep it fixed.</li><li>Apply $K_i+U_i+W_{\rm nc}=K_f+U_f$, ensuring signed dot products for $\mathbf F\cdot d\mathbf r$.</li><li>Verify $K\ge 0$ everywhere along the allowed region $U(x)\le E$.</li></ol>` },
    selfStudyGuide: {
      title: 'Work and Energy Study Notes',
      intro: S`Account for every force once: either inside $U$ or inside $W_{\rm nc}$, never both and never neither.`,
      cards: [
        { title: 'Core Task', content: S`Compute signed work along paths, check whether a force admits a potential $U$, locate turning points via $U(x)=E$, and handle friction via $W_{\rm nc}$.` },
        { title: 'Method', content: S`Use $\Delta K + \Delta U = W_{\rm nc}$. For a 1D force, integrate $U(x)=-\int_{x_0}^x F(s)\,ds$ and check $-dU/dx=F(x)$.` },
        { title: 'Contrasting / Limiting Case', content: S`A magnetic Lorentz force $q\mathbf v\times\mathbf B$ or ideal normal force on a fixed track acts perpendicular to $d\mathbf r$ and performs zero work ($W=0$), even when force magnitude is large.` },
        { title: 'When This Method Fails', content: S`Setting $K_i+U_i=K_f+U_f$ fails whenever friction, drag, or time-dependent driving adds or removes mechanical energy. Defining a scalar potential fails for non-zero-curl forces ($\nabla\times\mathbf F\ne 0$).` }
      ]
    },
    universityWalkthrough: {
      title: 'Reading Dynamics Directly from a Potential Graph',
      intro: S`Convert $E=K+U(x)$ into a feasibility and force-direction map.`,
      sections: [
        { title: 'Core Argument', content: S`Because $K=\tfrac12 m\dot x^2\ge 0$, motion at fixed energy $E$ is restricted to regions where $U(x)\le E$. The force $F=-U'(x)$ points downhill along the potential curve, accelerating the particle away from local maxima and back toward local minima.` },
        { title: 'Worked Transfer Chain', content: S`For $U(x)=\tfrac12(100)x^2$ and a $1\,\mathrm{kg}$ mass at $x=0$ with $v_0=2\,\mathrm{m/s}$, $E=\tfrac12(1)(4)=2\,\mathrm J$. Turning points satisfy $50x^2=2\implies x=\pm 0.2\,\mathrm m$. At $x=+0.2\,\mathrm m$, $K=0$ momentarily, while $F=-100(0.2)=-20\,\mathrm N$ pulls it back toward $x=0$.` },
        { title: 'Check for Understanding', content: S`Adding $+10\,\mathrm J$ to $U(x)$ shifts $E$ from $2\,\mathrm J$ to $12\,\mathrm J$ and leaves $E-U(x)$, turning points, and $F=-U'(x)$ completely unchanged.` }
      ]
    },
    cliffhanger: {
      question: 'When a particle sits near the bottom of a smooth potential well U(x), how does Taylor expansion turn any curved valley into a harmonic oscillator?',
      targetModuleId: 'landau-mechanics',
      targetTopicId: 'mechanics-oscillations',
      label: 'Open Oscillations and Stability'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`Why is kinetic friction along a rough floor unable to be written as $F=-dU/dx$ for a single-valued potential $U(x)$?`,
        options: [
          S`Because friction always acts opposite to velocity, doing strictly negative work on any closed round trip rather than zero.`,
          S`Because friction has units of newtons instead of joules.`,
          S`Because friction is always perpendicular to displacement.`,
          S`Because $U(x)$ cannot include an additive constant.`
        ],
        correctIndex: 0,
        hint: S`<p>Compute the work done by friction moving from $x=0$ to $x=L$ and back to $x=0$.</p>`,
        correctExplanation: S`On a closed trip of length $2L$, kinetic friction does work $-2f_kL<0\ne 0$, violating path independence required for a conservative potential.`,
        wrongExplanations: {
          1: S`All forces have units of newtons; $-dU/dx$ has units $\mathrm J/\mathrm m=\mathrm N$.`,
          2: S`Kinetic friction acts antiparallel to sliding velocity, not perpendicular.`,
          3: S`Conservative potentials always allow an arbitrary additive constant.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A constant $10\,\mathrm N$ force points east while a body moves $5\,\mathrm m$ east and then $2\,\mathrm m$ west. Enter the total work in joules done by this force.`,
        accept: [30],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Multiply the force by the signed net displacement ($+5-2=+3\,\mathrm m$).</p>`,
        explanation: S`$W=10(5)+10(-2)=50-20=30\,\mathrm J$.`,
        solution: S`$W=10\times(5-2)=30\,\mathrm J$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A $2\,\mathrm{kg}$ block slides down a curved frictionless ramp of vertical drop $5\,\mathrm m$ from rest. You need only the speed at the bottom (not the travel time).`,
        options: [
          S`Integrate Newton's second law along the unknown ramp curve as a function of time`,
          S`Apply conservation of mechanical energy $mgh=\tfrac12 mv^2$ because normal force does zero work`,
          S`Assume constant acceleration $a=g$ along the curved ramp`,
          S`Include the normal force inside $W_{\rm nc}$`
        ],
        correctIndex: 1,
        explanation: S`The normal force stays perpendicular to the track ($W_N=0$) and gravity is conservative, yielding $v=\sqrt{2gh}$ immediately.`,
        wrongExplanations: {
          0: S`The ramp shape is not even specified; force-in-time integration is impossible and unnecessary.`,
          2: S`Along a curved track, acceleration varies continuously with slope angle.`,
          3: S`The normal force on a fixed frictionless track performs zero work.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A $2\,\mathrm{kg}$ block starts at $v_0=4\,\mathrm{m/s}$ on a rough level floor with constant friction $f_k=5\,\mathrm N$. Find the stopping distance $d$.`,
        steps: [
          { given: S`Initial kinetic energy: $K_i=\tfrac12(2)(4^2)=16\,\mathrm J$.` },
          { prompt: S`Enter the final kinetic energy $K_f$ at stopping (in joules).`, accept: [0], tolerance: 0, placeholder: 'Number', explanation: S`At rest, $K_f=0\,\mathrm J$.`, wrongHint: 'Speed is zero at the stopping point.' },
          { prompt: S`From $W_f=-f_k d=K_f-K_i=-16$, enter $d$ in meters.`, accept: [3.2, '16/5'], tolerance: 1e-6, placeholder: 'e.g. 3.2', explanation: S`$d=16/5=3.2\,\mathrm m$.`, wrongHint: S`Divide $16$ by $5$.` }
        ],
        completionMessage: S`Stopping distance verified: $d=3.2\,\mathrm m$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to solve a speed problem involving both gravity and kinetic friction.`,
        steps: [
          { content: S`Identify conservative forces (gravity, ideal springs) and nonconservative forces (kinetic friction).` },
          { content: S`Choose a zero-potential reference height and evaluate initial energy $K_i+U_i$.` },
          { content: S`Compute signed nonconservative work $W_{\rm nc}=-\int f_k\,ds$ along the actual path traveled.` },
          { content: S`Solve $K_i+U_i+W_{\rm nc}=K_f+U_f$ for the target speed and verify $K_f\ge 0$.` }
        ],
        explanation: S`Always account for nonconservative work along the true path length, never net displacement.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What does $W_{\rm net}=\Delta K$ state?`, back: S`The total work done by all forces acting on a constant-mass body equals the change in its kinetic energy $\tfrac12 mv^2$.` },
      { type: 'why', front: S`Why does adding a constant $C$ to potential energy $U$ leave motion unchanged?`, back: S`Because physical forces depend on $-\nabla U$, and energy differences $U_f-U_i$ cancel the constant $C$.` },
      { type: 'how', front: S`How do you locate turning points on a 1D energy diagram?`, back: S`Find positions where $U(x)=E$ (so $K=0$) and check whether $U'(x)\ne 0$ drives the particle back into the allowed region $U(x)\le E$.` }
    ]
  });

  applyEnrichment('landau-mechanics', 'mechanics-oscillations', {
    hook: { html: S`<p>A bead sits at $x=0$ in the quartic potential $U(x)=x^4$. Its first derivative vanishes ($U'(0)=0$), so $x=0$ is an equilibrium. Yet its second derivative also vanishes ($U''(0)=0$), predicting $\omega=0$ and failing completely to describe its oscillation period, which shrinks whenever amplitude grows. Quadratic linearization loses validity at degenerate minima.</p>` },
    definition: { html: S`<p>For a 1D conservative system with constant mass $m>0$ and smooth potential $U(x)$, an equilibrium $x_0$ obeys $U'(x_0)=0$. If $U''(x_0)>0$, the small-displacement variable $\xi=x-x_0$ satisfies the linearized ODE $\ddot\xi+\omega^2\xi=0$ with angular frequency $\omega=\sqrt{U''(x_0)/m}$ ($\mathrm{rad/s}$) and period $T=2\pi/\omega$ ($\mathrm s$).</p>` },
    formalDefinitions: [
      { term: 'Effective Spring Constant', symbol: S`k_{\rm eff}=U''(x_0)`, definition: S`Equals twice the coefficient of $\xi^2$ in the Taylor series $U(x_0+\xi)=U(x_0)+\tfrac12 U''(x_0)\xi^2+O(\xi^3)$.` },
      { term: 'Linear Stability Criterion (1D)', symbol: S`U'(x_0)=0,\quad U''(x_0)>0`, definition: S`Local minimum yields bounded small oscillations; $U''(x_0)<0$ yields exponential growth; $U''(x_0)=0$ requires higher-order terms.` }
    ],
    stuckGuide: { html: S`<ol><li>Solve $U'(x_0)=0$ first to locate all equilibria.</li><li>Compute $U''(x_0)$ carefully (watch the factor of $2$ in $\tfrac12 k_{\rm eff}\xi^2$).</li><li>Check the sign of $U''(x_0)$ before taking any square root.</li><li>Compute $\omega=\sqrt{U''(x_0)/m}$ and confirm amplitude is small enough that higher-order terms stay negligible.</li></ol>` },
    selfStudyGuide: {
      title: 'Oscillations and Stability Study Notes',
      intro: 'Extract curvature correctly and state the local amplitude limit.',
      cards: [
        { title: 'Core Task', content: S`Find equilibria, classify stability via second derivative $U''(x_0)$, and calculate small-oscillation frequency $\omega$ and period $T$.` },
        { title: 'Method', content: S`Differentiate $U$ twice, evaluate at $x_0$, check $U''(x_0)>0$, then compute $\omega=\sqrt{U''(x_0)/m}$ and $T=2\pi/\omega$.` },
        { title: 'Contrasting / Limiting Case', content: S`For a simple pendulum, $\ddot\theta+(g/\ell)\sin\theta=0$ linearizes to $\omega=\sqrt{g/\ell}$ for $|\theta|\ll 1$ rad; mass cancels out completely in a uniform gravitational field.` },
        { title: 'When This Method Fails', content: S`Fails for large amplitudes where $\xi^3$ or $\xi^4$ terms matter (period becomes amplitude-dependent), at inflection points/quartic wells where $U''(x_0)=0$, or with strong damping/driving.` }
      ]
    },
    universityWalkthrough: {
      title: S`Why the Factor of 2 Matters in $U(x)=cx^2$`,
      intro: S`Avoid the classic factor-of-$\sqrt2$ error when reading potentials.`,
      sections: [
        { title: 'Core Argument', content: S`Taylor expansion produces $U(x_0+\xi)=U(x_0)+\tfrac12 U''(x_0)\xi^2+\cdots$. Comparing with $U_0+c\xi^2$ equates $\tfrac12 U''(x_0)=c$, so $k_{\rm eff}=U''(x_0)=2c$, rather than $c$.` },
        { title: 'Worked Transfer Chain', content: S`Suppose $U(x)=3x^4-6x^2$ (with $x$ in meters, $U$ in joules) and $m=3\,\mathrm{kg}$. Equilibria satisfy $U'(x)=12x^3-12x=0$, giving $x=0,\pm 1$. At $x=0$, $U''(0)=-12<0$ (unstable). At $x=\pm 1$, $U''(\pm 1)=36(1)-12=24\,\mathrm{N/m}>0$ (stable), yielding $\omega=\sqrt{24/3}=2\sqrt2\,\mathrm{rad/s}$.` },
        { title: 'Check for Understanding', content: S`At the unstable hilltop $x=0$, trying $\xi\sim e^{\gamma t}$ gives $\gamma=\sqrt{|U''(0)|/m}=\sqrt{12/3}=2\,\mathrm{s}^{-1}$, the local exponential departure rate.` }
      ]
    },
    cliffhanger: {
      question: 'When several coordinates share a quadratic potential well, how does matrix curvature turn coupled oscillations into independent normal modes?',
      targetModuleId: 'landau-mechanics',
      targetTopicId: 'mechanics-normal-modes',
      label: 'Open Normal Modes'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`For a particle in $U(x)=x^4$, why does the small-oscillation formula $\omega=\sqrt{U''(0)/m}$ fail at the stable minimum $x=0$?`,
        options: [
          S`Because $U''(0)=0$, so the leading restoring term is cubic ($-4x^3$) and the oscillation period depends strongly on amplitude.`,
          S`Because $x=0$ is an unstable maximum.`,
          S`Because $U(x)=x^4$ is not differentiable at $x=0$.`,
          S`Because mass enters $U''(0)$.`
        ],
        correctIndex: 0,
        hint: S`<p>Compute the first and second derivatives of $x^4$ at $x=0$.</p>`,
        correctExplanation: S`$U''(0)=0$ leaves no linear restoring force; the dynamics are intrinsically nonlinear with amplitude-dependent frequency ($\omega\propto A$).`,
        wrongExplanations: {
          1: S`$x^4>0$ for all $x\ne 0$, so $x=0$ is a strict global minimum.`,
          2: S`Polynomials are infinitely differentiable everywhere.`,
          3: S`The potential $U(x)$ does not depend on mass $m$.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A $2\,\mathrm{kg}$ mass moves in $U(x)=9x^2$ (joules, $x$ in meters). Enter the small-oscillation angular frequency $\omega$ in $\mathrm{rad/s}$.`,
        accept: [3],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Differentiate $9x^2$ twice to get $k_{\rm eff}=18$, then compute $\sqrt{k_{\rm eff}/m}$.</p>`,
        explanation: S`$U''(x)=18\,\mathrm{N/m}$, so $\omega=\sqrt{18/2}=\sqrt 9=3\,\mathrm{rad/s}$.`,
        solution: S`$\omega=\sqrt{U''(0)/m}=\sqrt{18/2}=3\,\mathrm{rad/s}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You find an equilibrium $x_0$ of $U(x)=x^3$ with $U'(0)=0$ and $U''(0)=0$.`,
        options: [
          S`Examine higher-order derivatives (or plot $U(x)$ near $0$) because the second-derivative test is inconclusive`,
          S`Conclude $x_0=0$ is neutrally stable with constant equilibrium everywhere`,
          S`Substitute $U''(0)=0$ into $T=2\pi/\sqrt{U''/m}$ to claim oscillation`,
          S`Ignore $U(x)$ and apply constant force`
        ],
        correctIndex: 0,
        explanation: S`When $U''(x_0)=0$, the quadratic test gives no verdict; $x^3$ decreases for $x<0$, proving $x=0$ is unstable.`,
        wrongExplanations: {
          1: S`Neutral equilibrium requires $U(x)$ constant in a neighborhood; $x^3$ slopes downward for $x<0$.`,
          2: S`Dividing by zero yields no valid finite period.`,
          3: S`The force $F=-3x^2$ varies quadratically with position.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Locate the stable equilibrium of $U(x)=x^2-4x+7$ (joules, $x$ in meters) and find $\omega$ for $m=0.5\,\mathrm{kg}$.`,
        steps: [
          { given: S`First derivative: $U'(x)=2x-4=0\implies x_0=2\,\mathrm m$.` },
          { prompt: S`Enter the curvature $U''(2)$ in $\mathrm{N/m}$.`, accept: [2], tolerance: 0, placeholder: 'Number', explanation: S`$U''(x)=2\,\mathrm{N/m}>0$, confirming stability.`, wrongHint: S`Differentiate $2x-4$.` },
          { prompt: S`Enter $\omega=\sqrt{U''(2)/m}$ in $\mathrm{rad/s}$ for $m=0.5\,\mathrm{kg}$.`, accept: [2], tolerance: 0, placeholder: 'Number', explanation: S`$\omega=\sqrt{2/0.5}=\sqrt 4=2\,\mathrm{rad/s}$.`, wrongHint: S`Divide $2$ by $0.5$ and take the square root.` }
        ],
        completionMessage: S`Verified: stable minimum at $x_0=2\,\mathrm m$ with $\omega=2\,\mathrm{rad/s}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the small-oscillation period of a particle of mass $m$ in a smooth 1D potential $U(x)$.`,
        steps: [
          { content: S`Solve $U'(x_0)=0$ to identify candidate equilibrium points.` },
          { content: S`Compute $U''(x_0)$ and verify $U''(x_0)>0$ (strict local minimum).` },
          { content: S`Linearize around $x_0$ to get $\omega=\sqrt{U''(x_0)/m}$ in $\mathrm{rad/s}$.` },
          { content: S`Compute $T=2\pi/\omega$ and state the small-amplitude validity limit.` }
        ],
        explanation: S`Always verify the sign of curvature before forming the square root for $\omega$.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the effective spring constant of a smooth 1D potential at a stable minimum $x_0$?`, back: S`$k_{\rm eff}=U''(x_0)>0$.` },
      { type: 'why', front: S`Why does the small-angle pendulum period fail at large release angles?`, back: S`Because $\sin\theta=\theta-\theta^3/6+\cdots$; the cubic softening term lowers the restoring torque and lengthens the period.` },
      { type: 'how', front: S`How do you handle an equilibrium where $U''(x_0)=0$?`, back: S`Keep the first nonzero higher-order term in the Taylor expansion of $U(x_0+\xi)$ to classify stability and dynamics.` }
    ]
  });

  applyEnrichment('landau-mechanics', 'mechanics-symmetry-orbits', {
    hook: { html: S`<p>Compute the radial acceleration of a planet in a circular orbit and add a "centrifugal force" outward on the inertial free-body diagram to make $\sum F_r=0$. That double-counts the inertia term: in an inertial frame, gravity supplies the sole inward force causing centripetal acceleration $v^2/r$. The repulsive term $\ell^2/(2mr^2)$ appears strictly inside the reduced radial effective potential $U_{\rm eff}(r)$.</p>` },
    definition: { html: S`<p>For a particle of mass $m$ under a central force $\mathbf F=f(r)\hat{\mathbf r}$, torque about the origin vanishes ($\mathbf r\times\mathbf F=0$), conserving angular momentum $\mathbf L=\mathbf r\times\mathbf p$ (planar magnitude $\ell=mr^2\dot\theta$). Conservation of $\ell$ reduces radial energy to $E=\tfrac12 m\dot r^2+U_{\rm eff}(r)$, where $U_{\rm eff}(r)=U(r)+\frac{\ell^2}{2mr^2}$.</p>` },
    formalDefinitions: [
      { term: 'Angular Momentum Conservation', symbol: S`\frac{d\mathbf L}{dt}=\mathbf r\times\mathbf F=0`, definition: S`Holds for every central force directed along $\mathbf r$ (including time-dependent central forces). Forces $\mathbf r\perp\mathbf L$, confining nonzero-$\ell$ orbits to a fixed plane.` },
      { term: 'Effective Radial Potential', symbol: S`U_{\rm eff}(r)=U(r)+\frac{\ell^2}{2mr^2}`, definition: S`Combines true potential $U(r)$ with the rotational kinetic barrier $\ell^2/(2mr^2)$. Circular orbits satisfy $U'_{\rm eff}(r_0)=0$; radial stability requires $U''_{\rm eff}(r_0)>0$.` }
    ],
    stuckGuide: { html: S`<ol><li>Identify the symmetry: spatial translation gives conserved $\mathbf p$; rotation about the center gives conserved $\mathbf L$; time translation gives conserved $E$.</li><li>In collisions, check whether external impulses are negligible before conserving $\mathbf p$, and check separately whether kinetic energy is conserved.</li><li>For central orbits, eliminate $\dot\theta=\ell/(mr^2)$ to build $U_{\rm eff}(r)$.</li><li>Differentiate $U_{\rm eff}(r)$ to locate circular orbits and test radial stability.</li></ol>` },
    selfStudyGuide: {
      title: 'Symmetry and Central Orbits Study Notes',
      intro: 'Reduce dimensions with conserved quantities while tracking which assumptions each law requires.',
      cards: [
        { title: 'Core Task', content: S`Apply momentum conservation to collisions, angular momentum conservation to central forces, and reduce planar orbits to 1D motion in $U_{\rm eff}(r)$.` },
        { title: 'Method', content: S`Substitute $\dot\theta=\ell/(mr^2)$ into $E=\tfrac12 m(\dot r^2+r^2\dot\theta^2)+U(r)$ to obtain $U_{\rm eff}(r)=U(r)+\ell^2/(2mr^2)$.` },
        { title: 'Contrasting / Limiting Case', content: S`For $\ell>0$, the centrifugal barrier $+\ell^2/(2mr^2)$ prevents a particle from reaching $r=0$ under Newtonian gravity ($-GMm/r$), whereas for $\ell=0$ it falls straight to the center.` },
        { title: 'When This Method Fails', content: S`Conserving kinetic energy fails in inelastic collisions even when total momentum is conserved. Conserving $E$ fails for time-dependent central forces even though $\mathbf L$ remains conserved.` }
      ]
    },
    universityWalkthrough: {
      title: S`Testing Circular Orbit Stability via $U_{\rm eff}(r)$`,
      intro: 'See why inverse-square gravity allows stable circular orbits while steeper laws can spiral.',
      sections: [
        { title: 'Core Argument', content: S`Circular orbits occur at $U'_{\rm eff}(r_0)=U'(r_0)-\frac{\ell^2}{mr_0^3}=0$, equivalent to $mv^2/r_0=U'(r_0)$. Radial perturbations obey $m\ddot r\approx -U''_{\rm eff}(r_0)(r-r_0)$, stable only when $U''_{\rm eff}(r_0)>0$.` },
        { title: 'Worked Transfer Chain', content: S`For $U(r)=-\kappa/r$ ($\kappa>0$), $U'_{\rm eff}=\kappa/r^2-\ell^2/(mr^3)=0$ fixes $r_0=\ell^2/(m\kappa)$. The second derivative at $r_0$ is $U''_{\rm eff}(r_0)=-2\kappa/r_0^3+3\ell^2/(mr_0^4)=+\kappa/r_0^3>0$, confirming radial stability for every $\ell>0$.` },
        { title: 'Check for Understanding', content: S`For a steeper attractive law $U(r)=-\kappa/r^3$, the exact same calculation gives $U''_{\rm eff}(r_0)<0$: circular orbits exist mathematically, yet any tiny nudge sends the particle spiraling inward or escaping.` }
      ]
    },
    cliffhanger: {
      question: 'For unbound hyperbolic trajectories passing a repulsive central potential, how does the impact parameter map to an observable scattering cross section?',
      targetModuleId: 'landau-analytical-mechanics',
      targetTopicId: 'central-force-scattering',
      label: 'Open Central-Force Scattering'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`In a completely inelastic collision between two isolated carts, which conservation statement holds?`,
        options: [
          S`Total linear momentum is conserved; total kinetic energy decreases as mechanical energy converts to internal forms.`,
          S`Both total linear momentum and total kinetic energy are conserved.`,
          S`Kinetic energy is conserved while linear momentum decreases.`,
          S`Neither linear momentum nor total energy is conserved.`
        ],
        correctIndex: 0,
        hint: S`<p>Check external impulse first, then compare $\tfrac12(m_1v_1^2+m_2v_2^2)$ before and after sticking.</p>`,
        correctExplanation: S`Internal collision forces cancel in pairs, conserving $\mathbf p$. Deformation converts part of kinetic energy into heat/sound, lowering $K$.`,
        wrongExplanations: {
          1: S`Kinetic energy is strictly reduced when two moving bodies stick together in a common frame.`,
          2: S`External horizontal impulse is zero, so total momentum cannot change.`,
          3: S`Total momentum and total energy (including internal energy) are both conserved.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A satellite circles a fixed mass $M$ at radius $r_1$ with speed $12\,\mathrm{km/s}$. Enter its circular orbital speed in $\mathrm{km/s}$ at radius $r_2=4r_1$.`,
        accept: [6],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Use $v=\sqrt{GM/r}$, so speed scales as $r^{-1/2}$.</p>`,
        explanation: S`Multiplying radius by $4$ divides circular speed by $\sqrt 4=2$, giving $12/2=6\,\mathrm{km/s}$.`,
        solution: S`$v_2=v_1/\sqrt 4=6\,\mathrm{km/s}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A particle moves under a central force $\mathbf F(r,t)=-k(t)\mathbf r$ whose spring stiffness varies explicitly with time.`,
        options: [
          S`Conserve total mechanical energy $K+\tfrac12 k(t)r^2$`,
          S`Assume the trajectory is a closed ellipse`,
          S`Conserve angular momentum $\mathbf L=\mathbf r\times\mathbf p$, but do not assume energy $E$ is conserved`,
          S`Set $\mathbf L=0$ for all initial velocities`
        ],
        correctIndex: 2,
        explanation: S`The force stays parallel to $\mathbf r$ at every instant, so $\mathbf r\times\mathbf F=0$ still conserves $\mathbf L$. Explicit time dependence in $k(t)$ breaks energy conservation.`,
        wrongExplanations: {
          0: S`Explicit time dependence adds/removes energy: $dE/dt=\tfrac12 \dot k(t)r^2\ne 0$.`,
          1: S`Time-varying stiffness need not produce closed orbits.`,
          3: S`Nonzero transverse initial velocity gives nonzero $\mathbf L$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A $3\,\mathrm{kg}$ cart at $4\,\mathrm{m/s}$ sticks to a stationary $1\,\mathrm{kg}$ cart (no external horizontal impulse). Find the lost kinetic energy.`,
        steps: [
          { given: S`Momentum conservation: $3(4)+1(0)=(3+1)v_f\implies v_f=3\,\mathrm{m/s}$.` },
          { prompt: S`Enter initial kinetic energy $K_i$ in joules.`, accept: [24], tolerance: 0, placeholder: 'Number', explanation: S`$K_i=\tfrac12(3)(4^2)=24\,\mathrm J$.`, wrongHint: S`Compute $\tfrac12(3)(16)$.` },
          { prompt: S`Enter final kinetic energy $K_f$ in joules.`, accept: [18], tolerance: 0, placeholder: 'Number', explanation: S`$K_f=\tfrac12(4)(3^2)=18\,\mathrm J$.`, wrongHint: S`Compute $\tfrac12(4)(9)$.` },
          { prompt: S`Enter kinetic energy lost, $K_i-K_f$, in joules.`, accept: [6], tolerance: 0, placeholder: 'Number', explanation: S`$24-18=6\,\mathrm J$ transferred to internal energy.`, wrongHint: S`Subtract $K_f$ from $K_i$.` }
        ],
        completionMessage: S`Verified: $v_f=3\,\mathrm{m/s}$ with $6\,\mathrm J$ dissipated.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to reduce a planar central-force problem to a 1D radial equation.`,
        steps: [
          { content: S`Verify $\mathbf r\times\mathbf F=0$ so $\mathbf L$ is constant and motion remains in one plane.` },
          { content: S`Express kinetic energy in polar coordinates: $K=\tfrac12 m(\dot r^2+r^2\dot\theta^2)$.` },
          { content: S`Substitute conserved angular momentum $\dot\theta=\ell/(mr^2)$ to form $U_{\rm eff}(r)=U(r)+\ell^2/(2mr^2)$.` },
          { content: S`Analyze allowed regions ($U_{\rm eff}\le E$) and circular orbits ($U'_{\rm eff}=0$, $U''_{\rm eff}>0$).` }
        ],
        explanation: S`Angular momentum conservation eliminates $\dot\theta$ cleanly and constructs the centrifugal barrier.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the effective radial potential $U_{\rm eff}(r)$ for planar central-force motion?`, back: S`$U_{\rm eff}(r)=U(r)+\frac{\ell^2}{2mr^2}$, combining potential energy with the angular-momentum kinetic term.` },
      { type: 'why', front: S`Why does a central force confine motion to a fixed plane?`, back: S`Because $\mathbf r\times\mathbf F=0$ makes $\mathbf L=\mathbf r\times\mathbf p$ constant; for $\mathbf L\ne 0$, $\mathbf r\cdot\mathbf L=0$ keeps $\mathbf r$ perpendicular to that fixed vector.` },
      { type: 'how', front: S`How do you check whether a circular orbit at $r_0$ is radially stable?`, back: S`Verify $U'_{\rm eff}(r_0)=0$ and test whether $U''_{\rm eff}(r_0)>0$.` }
    ]
  });

  applyEnrichment('landau-mechanics', 'mechanics-lagrange', {
    hook: { html: S`<p>Compute the motion of a bead sliding on a spinning curved wire using Newton's laws: you must introduce unknown constraint normal forces in three dimensions and eliminate them algebraically. In Lagrangian mechanics, picking the arc coordinate $q$ along the wire eliminates ideal constraint forces automatically from the start.</p>` },
    definition: { html: S`<p>For independent generalized coordinates $q=(q_1,\dots,q_n)$ and a smooth Lagrangian $L(q,\dot q,t)$ (often $L=T-U$ for ideal holonomic constraints and conservative forces), stationary action $S[q]=\int_{t_1}^{t_2} L\,dt$ with fixed endpoints yields the Euler-Lagrange equations $\frac{d}{dt}\left(\frac{\partial L}{\partial\dot q_i}\right)-\frac{\partial L}{\partial q_i}=0$.</p>` },
    formalDefinitions: [
      { term: 'Canonical (Conjugate) Momentum', symbol: S`p_i=\frac{\partial L}{\partial\dot q_i}`, definition: S`Units equal action per unit $q_i$ (angular momentum when $q_i$ is an angle). Equals ordinary $m\dot x$ only in Cartesian coordinates without velocity-dependent potentials.` },
      { term: 'Cyclic Coordinate Theorem', symbol: S`\frac{\partial L}{\partial q_i}=0 \implies \frac{dp_i}{dt}=0`, definition: S`Whenever $L$ has no explicit dependence on $q_i$, its conjugate momentum $p_i$ is strictly conserved along solutions.` }
    ],
    stuckGuide: { html: S`<ol><li>Select independent generalized coordinates matching the degrees of freedom.</li><li>Express kinetic energy $T$ and potential energy $U$ in $(q,\dot q,t)$ (check all constraint relations first).</li><li>Form $L=T-U$ (confirm no nonconservative forces or velocity-dependent terms are omitted).</li><li>Differentiate $\partial L/\partial\dot q_i$ and $\partial L/\partial q_i$ treating $q$ and $\dot q$ as independent variables, then apply $d/dt$ last.</li></ol>` },
    selfStudyGuide: {
      title: 'Lagrangian Mechanics Study Notes',
      intro: 'Choose coordinates that absorb ideal constraints, and watch cyclic symmetries immediately.',
      cards: [
        { title: 'Core Task', content: S`Build $L=T-U$ in generalized coordinates, derive Euler-Lagrange equations, and identify conserved conjugate momenta from cyclic coordinates.` },
        { title: 'Method', content: S`Write $T$ and $U$ via Cartesian positions expressed in $q_i$, compute $\partial L/\partial\dot q_i$ and $\partial L/\partial q_i$, then take total time derivative $d/dt(\partial L/\partial\dot q_i)$ including the chain rule.` },
        { title: 'Contrasting / Limiting Case', content: S`In polar coordinates for a central potential, $L=\tfrac12 m(\dot r^2+r^2\dot\theta^2)-U(r)$ omits $\theta$ explicitly, giving conserved $p_\theta=mr^2\dot\theta=\ell$.` },
        { title: 'When This Method Fails', content: S`Setting $L=T-U$ omits sliding friction and nonconservative generalized forces unless appended to the right-hand side as $Q_i^{\rm nc}$. Nonholonomic velocity constraints cannot be eliminated simply by reducing coordinates.` }
      ]
    },
    universityWalkthrough: {
      title: S`Why $q$ and $\dot q$ Are Independent During Partial Differentiation`,
      intro: 'Separate algebraic argument differentiation from total time differentiation.',
      sections: [
        { title: 'Core Argument', content: S`In the action $S[q]=\int L(q(t),\dot q(t),t)\,dt$, $L$ is a scalar function of $2n+1$ independent slots. Computing $\partial L/\partial q_i$ asks how $L$ shifts when position changes at fixed velocity; $\partial L/\partial\dot q_i$ asks how $L$ shifts when velocity changes at fixed position. Only afterward is the path $q(t)$ plugged in for $d/dt$.` },
        { title: 'Worked Transfer Chain', content: S`For $L=\tfrac12 m(\dot r^2+r^2\dot\theta^2)-U(r)$, $\partial L/\partial r=mr\dot\theta^2-U'(r)$ (treating $\dot\theta$ as fixed!) and $\partial L/\partial\dot r=m\dot r$. Thus $m\ddot r=mr\dot\theta^2-U'(r)$, producing the exact centrifugal acceleration term automatically.` },
        { title: 'Check for Understanding', content: S`If someone differentiates $r$ inside $\tfrac12 mr^2\dot\theta^2$ using the product rule with $d\dot\theta/dr$, they break the partial-derivative rule and lose the correct radial equation.` }
      ]
    },
    cliffhanger: {
      question: 'How does replacing velocities with conjugate momenta via a Legendre transform convert second-order Euler-Lagrange equations into first-order flow on phase space?',
      targetModuleId: 'landau-mechanics',
      targetTopicId: 'mechanics-hamilton',
      label: 'Open Hamiltonian Dynamics'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`For a planar central-force Lagrangian $L=\tfrac12 m(\dot r^2+r^2\dot\theta^2)-U(r)$, what is the conjugate momentum $p_\theta=\partial L/\partial\dot\theta$ and its physical status?`,
        options: [
          S`$p_\theta=mr\dot\theta$, which is never conserved.`,
          S`$p_\theta=mr^2\dot\theta$, which is conserved because $\theta$ is cyclic ($\partial L/\partial\theta=0$).`,
          S`$p_\theta=m\dot\theta$, which has units of linear momentum.`,
          S`$p_\theta=-U'(r)$, which equals the radial force.`
        ],
        correctIndex: 1,
        hint: S`<p>Differentiate $\tfrac12 mr^2\dot\theta^2$ with respect to $\dot\theta$ and check whether $\theta$ appears explicitly in $L$.</p>`,
        correctExplanation: S`$\partial L/\partial\dot\theta=mr^2\dot\theta$ (angular momentum); since $\theta$ does not appear in $L$, $dp_\theta/dt=0$.`,
        wrongExplanations: {
          0: S`The power of $r$ is $r^2$, not $r$, and $p_\theta$ is strictly conserved.`,
          2: S`Missing $r^2$ gives the wrong units for angular momentum.`,
          3: S`$-U'(r)$ is $\partial L/\partial r$, not $\partial L/\partial\dot\theta$.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`For $L=\tfrac12 m(\dot r^2+r^2\dot\theta^2)-U(r)$ with $m=2\,\mathrm{kg}$, $r=3\,\mathrm m$, and $\dot\theta=2\,\mathrm{rad/s}$, enter the conserved angular momentum $p_\theta$ in $\mathrm{kg\,m^2/s}$.`,
        accept: [36],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Compute $mr^2\dot\theta$.</p>`,
        explanation: S`$p_\theta=2(3^2)(2)=2(9)(2)=36\,\mathrm{kg\,m^2/s}$.`,
        solution: S`$p_\theta=mr^2\dot\theta=2(9)(2)=36\,\mathrm{kg\,m^2/s}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A particle slides without friction on a horizontal table with a hole, tied to a hanging mass below via a massless inextensible string (2 degrees of freedom: $r,\theta$). You want the equations of motion without computing string tension.`,
        options: [
          S`Write Newton's laws for both masses in Cartesian coordinates with unknown tension $T$`,
          S`Use $L=T-U$ in the independent coordinates $(r,\theta)$ so the ideal tension constraint drops out automatically`,
          S`Ignore the hanging mass's kinetic energy`,
          S`Use $L=T+U$`
        ],
        correctIndex: 1,
        explanation: S`The inextensible string is an ideal holonomic constraint; choosing $(r,\theta)$ eliminates tension completely and exposes $\theta$ as cyclic.`,
        wrongExplanations: {
          0: S`Cartesian Newton laws introduce unknown tension components that must be solved and eliminated.`,
          2: S`Both masses move when $\dot r\ne 0$, so both kinetic energies belong in $T$.`,
          3: S`$T+U$ is total energy, not the Lagrangian $T-U$; using $T+U$ reverses the sign of every conservative force.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For $L=2\dot x^2+3x\dot x-5x^2$, compute the Euler-Lagrange equation $d/dt(\partial L/\partial\dot x)-\partial L/\partial x=0$.`,
        steps: [
          { given: S`Compute $\partial L/\partial\dot x=4\dot x+3x$.` },
          { given: S`Time derivative: $\frac{d}{dt}(4\dot x+3x)=4\ddot x+3\dot x$.` },
          { prompt: S`Enter the coefficient of $\dot x$ in $\partial L/\partial x=a\dot x-10x$.`, accept: [3], tolerance: 0, placeholder: 'Number', explanation: S`$\partial(3x\dot x)/\partial x=3\dot x$, so $a=3$. Notice $3\dot x$ cancels cleanly in Euler-Lagrange!`, wrongHint: S`Differentiate $3x\dot x$ with respect to $x$ at fixed $\dot x$.` },
          { prompt: S`The resulting equation is $4\ddot x+kx=0$. Enter $k$.`, accept: [10], tolerance: 0, placeholder: 'Number', explanation: S`$(4\ddot x+3\dot x)-(3\dot x-10x)=4\ddot x+10x=0$, so $k=10$.`, wrongHint: S`Subtract $-10x$ to get $+10x$.` }
        ],
        completionMessage: S`Notice how adding a total time derivative $\frac{d}{dt}(\frac32 x^2)=3x\dot x$ leaves the equation of motion $4\ddot x+10x=0$ unchanged!`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive an equation of motion using Lagrange's equations.`,
        steps: [
          { content: S`Choose independent generalized coordinates $q_1,\dots,q_n$ matching all holonomic constraints.` },
          { content: S`Compute kinetic energy $T$ and potential energy $U$ in terms of $(q,\dot q,t)$ and form $L=T-U$.` },
          { content: S`Evaluate partial derivatives $\partial L/\partial\dot q_i$ and $\partial L/\partial q_i$ keeping $q$ and $\dot q$ independent.` },
          { content: S`Apply $\frac{d}{dt}(\partial L/\partial\dot q_i)-\partial L/\partial q_i=0$ and check cyclic coordinates and units.` }
        ],
        explanation: S`Always take partial derivatives before the total time derivative.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is a cyclic (ignorable) coordinate in Lagrangian mechanics?`, back: S`A generalized coordinate $q_i$ that does not appear explicitly in $L$ ($\partial L/\partial q_i=0$), guaranteeing conservation of $p_i=\partial L/\partial\dot q_i$.` },
      { type: 'why', front: S`Why does $L=T-U$ eliminate ideal constraint forces automatically?`, back: S`Virtual displacements compatible with ideal constraints do zero work, and choosing independent coordinates restricts variations solely to allowed directions.` },
      { type: 'how', front: S`How do you handle a cross term like $3x\dot x$ in $L$?`, back: S`Notice $3x\dot x=\frac{d}{dt}(\frac32 x^2)$ is a total time derivative, which adds only a fixed endpoint term to action and cancels out of Euler-Lagrange.` }
    ]
  });

  applyEnrichment('landau-mechanics', 'mechanics-hamilton', {
    hook: { html: S`<p>Compute the Hamiltonian by simply writing $H=T+U$ for a bead on a wire spinning at constant angular speed $\Omega$ (a time-dependent constraint), or for a particle in a magnetic field. In the spinning wire, the conserved Jacobi integral $H=\sum p_i\dot q_i-L$ differs from $T+U$ by $-m\Omega^2 r^2$! Always construct $H$ via the Legendre transform rather than guessing $T+U$.</p>` },
    definition: { html: S`<p>For a regular Lagrangian ($\det[\partial^2 L/\partial\dot q_i\partial\dot q_j]\ne 0$), define $p_i=\partial L/\partial\dot q_i$, invert for $\dot q(q,p,t)$, and form the Legendre transform $H(q,p,t)=\sum_i p_i\dot q_i-L(q,\dot q,t)$. Hamilton's first-order equations are $\dot q_i=\frac{\partial H}{\partial p_i}$ and $\dot p_i=-\frac{\partial H}{\partial q_i}$, giving $\frac{dH}{dt}=\frac{\partial H}{\partial t}$ along solutions.</p>` },
    formalDefinitions: [
      { term: 'Hamilton Canonical Equations', symbol: S`\dot q_i=\frac{\partial H}{\partial p_i},\qquad \dot p_i=-\frac{\partial H}{\partial q_i}`, definition: S`First-order system on $2n$-dimensional phase space $(q,p)$. Each derivative holds all other canonical variables fixed.` },
      { term: 'Energy Rate Identity', symbol: S`\frac{dH}{dt}=\frac{\partial H}{\partial t}`, definition: S`Implies $H$ is conserved whenever $H$ has no explicit time dependence ($\partial H/\partial t=0$), even when $H\ne T+U$.` }
    ],
    stuckGuide: { html: S`<ol><li>Compute $p_i=\partial L/\partial\dot q_i$ and confirm you can invert for every $\dot q_i$ in terms of $(q,p,t)$.</li><li>Form $H=\sum p_i\dot q_i-L$ and eliminate all $\dot q_i$ completely before differentiating.</li><li>Apply $\dot q_i=\partial H/\partial p_i$ and $\dot p_i=-\partial H/\partial q_i$ with explicit minus sign on $\dot p_i$.</li><li>Check $dH/dt=\partial H/\partial t$ and inspect phase-space contours $(q,p)$ qualitatively.</li></ol>` },
    selfStudyGuide: {
      title: 'Hamiltonian Mechanics Study Notes',
      intro: S`Eliminate every velocity $\dot q$ completely after the Legendre transform.`,
      cards: [
        { title: 'Core Task', content: S`Transform a regular $L(q,\dot q,t)$ into $H(q,p,t)$, derive Hamilton's first-order equations, and read phase-space energy contours.` },
        { title: 'Method', content: S`Compute $p_i=\partial L/\partial\dot q_i$, solve for $\dot q_i(q,p,t)$, substitute into $H=\sum p_i\dot q_i-L$, then differentiate $H$ holding the opposite canonical variable fixed.` },
        { title: 'Contrasting / Limiting Case', content: S`For a standard time-independent quadratic $T$ and $U(q)$, $H=T+U$. For a harmonic oscillator $H=p^2/2+q^2/2$ (scaled units), constant-energy contours are circles $q^2+p^2=2E$.` },
        { title: 'When This Method Fails', content: S`Fails to produce a unique standard $H(q,p)$ when $L$ is singular (non-invertible $\dot q\mapsto p$, e.g. gauge theories). Guessing $H=T+U$ fails for moving/rotating constraints and velocity-dependent potentials.` }
      ]
    },
    universityWalkthrough: {
      title: S`Proving $dH/dt=\partial H/\partial t$ in One Line`,
      intro: 'Exact cancellation inside the chain rule guarantees autonomous conservation.',
      sections: [
        { title: 'Core Argument', content: S`Along any trajectory solving Hamilton's equations, $\frac{dH}{dt}=\sum_i\left(\frac{\partial H}{\partial q_i}\dot q_i+\frac{\partial H}{\partial p_i}\dot p_i\right)+\frac{\partial H}{\partial t}$. Substituting $\dot q_i=\partial H/\partial p_i$ and $\dot p_i=-\partial H/\partial q_i$ cancels every pair identically, leaving $dH/dt=\partial H/\partial t$.` },
        { title: 'Worked Transfer Chain', content: S`For $H=\frac{p^2}{2m}+\frac12 kq^2$, the contours satisfy $p^2/(2mE)+q^2/(2E/k)=1$, ellipses of semi-axes $\sqrt{2E/k}$ and $\sqrt{2mE}$. Increasing energy $E$ nests larger concentric ellipses; trajectories traverse them clockwise ($\dot q>0$ for $p>0$, $\dot p<0$ for $q>0$).` },
        { title: 'Check for Understanding', content: S`Check why leaving $\dot q$ inside $H(q,\dot q)$ ruins Hamilton's equations: differentiating $\partial(p\dot q-\frac12 m\dot q^2)/\partial p$ at fixed $\dot q$ would return $\dot q$, while differentiating w.r.t. $q$ misses the momentum dependence.` }
      ]
    },
    cliffhanger: {
      question: 'Which coordinate changes on phase space preserve the exact form of Hamilton equations without breaking the symplectic structure?',
      targetModuleId: 'landau-analytical-mechanics',
      targetTopicId: 'canonical-transformations',
      label: 'Open Canonical Transformations'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`Why does substituting $\dot q=p/m$ fail to equal $H=T+U$ when a bead moves along a wire forced to rotate at constant angular speed $\Omega$?`,
        options: [
          S`Because the kinetic energy contains a term independent of the relative velocity $\dot r$, so the Legendre transform $p_r\dot r-L$ flips the sign of that term rather than keeping $+T$.`,
          S`Because the wire violates Newton's third law.`,
          S`Because $H$ cannot be differentiated with respect to $p_r$.`,
          S`Because $r$ is always constant.`
        ],
        correctIndex: 0,
        hint: S`<p>Compute $p_r\dot r-L$ for $L=\tfrac12 m(\dot r^2+r^2\Omega^2)-U(r)$.</p>`,
        correctExplanation: S`With $p_r=m\dot r$, $H=p_r\dot r-L=\frac{p_r^2}{2m}-\tfrac12 m\Omega^2 r^2+U(r)$, whereas $T+U=\frac{p_r^2}{2m}+\tfrac12 m\Omega^2 r^2+U(r)$. The difference is $-m\Omega^2 r^2$.`,
        wrongExplanations: {
          1: S`Newton's third law holds; the motor simply supplies external work.`,
          2: S`$H$ is a smooth polynomial in $p_r$ and is easily differentiated.`,
          3: S`The bead slides freely along $r$.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`For $H(q,p)=\frac{p^2}{2m}+\tfrac12 kq^2$ with $k=5\,\mathrm{N/m}$ and $q=4\,\mathrm m$, enter $\dot p$ in newtons.`,
        accept: [-20],
        tolerance: 0,
        placeholder: 'Enter a signed number',
        hint: S`<p>Use $\dot p=-\partial H/\partial q=-kq$.</p>`,
        explanation: S`$\dot p=-kq=-5(4)=-20\,\mathrm N$.`,
        solution: S`$\dot p=-\partial H/\partial q=-5(4)=-20\,\mathrm N$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You have a regular Lagrangian $L(x,\dot x)=\tfrac12 m\dot x^2+q_0\dot x A(x)-U(x)$ containing a term linear in velocity.`,
        options: [
          S`Simply replace $\tfrac12 m\dot x^2$ by $p^2/(2m)$ and add $U(x)$`,
          S`Compute $p=\partial L/\partial\dot x=m\dot x+q_0A(x)$, solve for $\dot x=(p-q_0A)/m$, and substitute into $H=p\dot x-L$`,
          S`Set $p=m\dot x$ and keep $q_0\dot x A(x)$ unchanged inside $H$`,
          S`Drop the linear-velocity term because it looks small`
        ],
        correctIndex: 1,
        explanation: S`The velocity-dependent term shifts canonical momentum away from mechanical momentum $m\dot x$, giving $H=\frac{(p-q_0A)^2}{2m}+U(x)$.`,
        wrongExplanations: {
          0: S`Dropping $A(x)$ completely alters the physical force law.`,
          2: S`Mixing $\dot x$ and $p$ breaks the Legendre transform and invalidates Hamilton's equations.`,
          3: S`Linear-velocity terms encode real forces (such as electromagnetic coupling) and cannot be discarded.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Perform the Legendre transform for $L=\tfrac12(2)\dot x^2-3x^2=\dot x^2-3x^2$.`,
        steps: [
          { given: S`Compute canonical momentum: $p=\partial L/\partial\dot x=2\dot x$.` },
          { prompt: S`Invert for $\dot x=c p$; enter the coefficient $c$.`, accept: [0.5, '1/2'], tolerance: 1e-6, placeholder: 'e.g. 0.5 or 1/2', explanation: S`$\dot x=p/2$, so $c=1/2$.`, wrongHint: S`Solve $p=2\dot x$ for $\dot x$.` },
          { prompt: S`Evaluate $H=p\dot x-L=a p^2+3x^2$; enter $a$.`, accept: [0.25, '1/4'], tolerance: 1e-6, placeholder: 'e.g. 0.25 or 1/4', explanation: S`$H=p(p/2)-(p/2)^2+3x^2=\frac14 p^2+3x^2$, so $a=1/4$.`, wrongHint: S`Compute $1/2 - 1/4$.` }
        ],
        completionMessage: S`Verified: $H=\frac{p^2}{4}+3x^2$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to pass from a regular Lagrangian $L(q,\dot q,t)$ to Hamilton's equations.`,
        steps: [
          { content: S`Compute canonical momenta $p_i=\partial L/\partial\dot q_i$ and confirm local invertibility.` },
          { content: S`Solve explicitly for all velocities $\dot q_i$ in terms of $(q,p,t)$.` },
          { content: S`Form $H(q,p,t)=\sum p_i\dot q_i-L$ with all velocities eliminated.` },
          { content: S`Differentiate to obtain $\dot q_i=\partial H/\partial p_i$ and $\dot p_i=-\partial H/\partial q_i$.` }
        ],
        explanation: S`Velocities must be completely eliminated before evaluating canonical partial derivatives.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the Legendre transform defining the Hamiltonian $H$?`, back: S`$H(q,p,t)=\sum_i p_i\dot q_i-L(q,\dot q,t)$ after eliminating $\dot q$ via $p_i=\partial L/\partial\dot q_i$.` },
      { type: 'why', front: S`Why must $L$ be regular ($\det[\partial^2 L/\partial\dot q_i\partial\dot q_j]\ne 0$) for standard Hamiltonian dynamics?`, back: S`Regularity guarantees by the inverse function theorem that $\dot q\mapsto p$ can be inverted locally to express $H$ strictly in $(q,p,t)$.` },
      { type: 'how', front: S`How do you check rapidly whether $H$ is conserved along solutions?`, back: S`Compute $\partial H/\partial t$; if $H$ has no explicit time dependence, $dH/dt=0$ automatically.` }
    ]
  });

  applyEnrichment('landau-mechanics', 'mechanics-normal-modes', {
    hook: { html: S`<p>Pull back one mass of two coupled identical pendulums and release from rest. It stops dead after a few seconds while the other pendulum swings wildly, then the energy sloshes back and forth (beats). A single-coordinate picture looks messy, yet superposing two rigid-pattern normal modes explains the entire beat cycle effortlessly.</p>` },
    definition: { html: S`<p>Near a stable equilibrium of a conservative $n$-DOF system, small displacements $\mathbf q$ obey $M\ddot{\mathbf q}+K\mathbf q=0$, with symmetric positive-definite mass matrix $M$ and symmetric stiffness matrix $K$. A normal mode $\mathbf q(t)=\mathbf a\cos(\omega t+\phi)$ satisfies the generalized eigenproblem $K\mathbf a=\omega^2 M\mathbf a$ ($\det(K-\omega^2 M)=0$).</p>` },
    formalDefinitions: [
      { term: 'Generalized Secular Equation', symbol: S`\det(K-\omega^2 M)=0`, definition: S`Finds all squared mode frequencies $\omega^2$. Positive $\omega^2$ oscillates; zero $\omega^2$ reflects a rigid/free shift; negative $\omega^2$ signals instability.` },
      { term: 'Mode Orthogonality (M-Weighted)', symbol: S`\mathbf a_r^{\mathsf T} M \mathbf a_s = 0\quad (\omega_r^2\ne\omega_s^2)`, definition: S`Distinct normal modes are orthogonal with respect to the kinetic-energy mass matrix $M$, decoupling both $T$ and $U$.` }
    ],
    stuckGuide: { html: S`<ol><li>Expand $T$ and $U$ to quadratic order around equilibrium to read off symmetric matrices $M$ and $K$.</li><li>Watch the factor of $\tfrac12$ and cross terms ($-kx_1x_2$ contributes $-k$ to both $K_{12}$ and $K_{21}$).</li><li>Solve $\det(K-\omega^2 M)=0$ for $\omega^2$ (remembering to take the square root for $\omega$).</li><li>Solve $(K-\omega^2 M)\mathbf a=0$ for each mode pattern and match both initial positions and velocities.</li></ol>` },
    selfStudyGuide: {
      title: 'Normal Modes Study Notes',
      intro: S`Read symmetric matrices carefully from $\tfrac12\mathbf q^{\mathsf T}K\mathbf q$ and $\tfrac12\dot{\mathbf q}^{\mathsf T}M\dot{\mathbf q}$.`,
      cards: [
        { title: 'Core Task', content: S`Build $M$ and $K$ from quadratic $T$ and $U$, solve $\det(K-\omega^2 M)=0$, extract mode shapes, and match initial data as a superposition of modes.` },
        { title: 'Method', content: S`Verify off-diagonal symmetry ($K_{12}=K_{21}$ from the coefficient of $q_1q_2$ in $U$ because $\tfrac12(K_{12}+K_{21})=K_{12}$). Check modes physically by testing spring stretches.` },
        { title: 'Contrasting / Limiting Case', content: S`For two equal masses between walls with three equal springs $k$, the in-phase mode $(1,1)$ leaves the middle spring unstretched ($\omega_+=\sqrt{k/m}$), while $(1,-1)$ doubles its compression ($\omega_-=\sqrt{3k/m}$).` },
        { title: 'When This Method Fails', content: S`Large amplitudes (nonlinear coupling), sliding friction/damping (non-proportional damping mixes real modes), or explicitly time-varying stiffness/mass break simple real normal-mode decoupling.` }
      ]
    },
    universityWalkthrough: {
      title: 'How Superposing Two Modes Creates Beats',
      intro: 'Recover the energy-transfer oscillation directly from mode addition.',
      sections: [
        { title: 'Core Argument', content: S`Starting the equal-mass, equal-spring system from $x_1(0)=A$, $x_2(0)=0$, $\dot x_1(0)=\dot x_2(0)=0$ decomposes as $\frac{A}{2}(1,1)+\frac{A}{2}(1,-1)$. Each mode oscillates independently at $\omega_+$ and $\omega_-$.` },
        { title: 'Worked Transfer Chain', content: S`Thus $x_1(t)=\frac{A}{2}(\cos\omega_+ t+\cos\omega_- t)=A\cos\!\left(\frac{\omega_--\omega_+}{2}t\right)\cos\!\left(\frac{\omega_-+\omega_+}{2}t\right)$, and $x_2(t)=A\sin\!\left(\frac{\omega_--\omega_+}{2}t\right)\sin\!\left(\frac{\omega_-+\omega_+}{2}t\right)$. For weak coupling ($\omega_-\approx\omega_+$), energy transfers smoothly back and forth between masses.` },
        { title: 'Check for Understanding', content: S`Check $t=0$: $x_1(0)=A\cdot 1\cdot 1=A$, $x_2(0)=A\cdot 0\cdot 0=0$, matching both initial positions exactly.` }
      ]
    },
    cliffhanger: {
      question: 'When the number of coupled masses grows to infinity with shrinking spacing, how do discrete normal modes merge into continuous elastic waves?',
      targetModuleId: 'landau-continuum-kinetics',
      targetTopicId: 'elastic-waves',
      label: 'Open Elastic Waves'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`In the quadratic potential $U=\tfrac12 k x_1^2+\tfrac12 k(x_2-x_1)^2+\tfrac12 k x_2^2$, what is the off-diagonal entry $K_{12}$ of the symmetric matrix $K$ in $U=\tfrac12\mathbf x^{\mathsf T}K\mathbf x$?`,
        options: [
          S`$-2k$`,
          S`$-k$`,
          S`$+k$`,
          S`$0$`
        ],
        correctIndex: 1,
        hint: S`<p>Expand $(x_2-x_1)^2$ and equate $\tfrac12(K_{12}+K_{21})x_1x_2=K_{12}x_1x_2$ to the cross term.</p>`,
        correctExplanation: S`Expanding gives $U=k x_1^2-k x_1x_2+k x_2^2=\tfrac12(2k x_1^2-2k x_1x_2+2k x_2^2)$, so $K_{12}=K_{21}=-k$.`,
        wrongExplanations: {
          0: S`$-2k$ forgets the factor $\tfrac12$ multiplying $\mathbf x^{\mathsf T}K\mathbf x$, double-counting $K_{12}$ and $K_{21}$.`,
          2: S`The cross term from $(x_2-x_1)^2$ carries a minus sign.`,
          3: S`The middle spring couples $x_1$ and $x_2$, making $K_{12}\ne 0$.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`For the equal-mass, equal-spring two-mass system between walls with $k=16\,\mathrm{N/m}$ and $m=4\,\mathrm{kg}$, enter the in-phase mode angular frequency $\omega_+$ in $\mathrm{rad/s}$.`,
        accept: [2],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>In the $(1,1)$ mode the middle spring stays unstretched, so $\omega_+^2=k/m$.</p>`,
        explanation: S`$\omega_+=\sqrt{k/m}=\sqrt{16/4}=2\,\mathrm{rad/s}$.`,
        solution: S`$\omega_+=\sqrt{16/4}=2\,\mathrm{rad/s}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You obtain a mode eigenvalue $\omega^2=0$ for a two-mass system joined by one spring with no walls attached.`,
        options: [
          S`Discard it as an algebra mistake`,
          S`Interpret $\omega^2=0$ as the rigid center-of-mass translation mode ($x_1=x_2$) experiencing zero restoring force`,
          S`Take the square root to get an exponentially growing instability`,
          S`Assume the spring constant is zero`
        ],
        correctIndex: 1,
        explanation: S`Without walls, translating both masses equally stretches zero springs, producing a legitimate zero-frequency rigid-body mode.`,
        wrongExplanations: {
          0: S`Translation symmetry naturally yields $\omega^2=0$.`,
          2: S`Exponential growth requires strictly negative $\omega^2<0$, not zero.`,
          3: S`The internal spring still gives the second mode $\omega^2=2k/m>0$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Two equal masses $m=1\,\mathrm{kg}$ are joined by a single free spring $k=5\,\mathrm{N/m}$ (no walls). Find both $\omega^2$ eigenvalues.`,
        steps: [
          { given: S`$U=\tfrac12 k(x_2-x_1)^2$, so $K=5\begin{pmatrix}1&-1\\-1&1\end{pmatrix}$ and $M=I$.` },
          { given: S`Characteristic equation: $(5-\omega^2)^2-25=\omega^2(\omega^2-10)=0$.` },
          { prompt: S`Enter the smaller eigenvalue $\omega_1^2$ (rigid translation).`, accept: [0], tolerance: 0, placeholder: 'Number', explanation: S`$\omega_1^2=0$ corresponds to $(1,1)$, uniform translation.`, wrongHint: S`Solve $\omega^2=0$.` },
          { prompt: S`Enter the larger eigenvalue $\omega_2^2$ (opposite stretch) in $\mathrm{s}^{-2}$.`, accept: [10], tolerance: 0, placeholder: 'Number', explanation: S`$\omega_2^2=2k/m=10\,\mathrm{s}^{-2}$ corresponds to $(1,-1)$.`, wrongHint: S`Solve $\omega^2-10=0$.` }
        ],
        completionMessage: S`Verified: rigid mode $\omega_1^2=0$ and stretch mode $\omega_2^2=10\,\mathrm{s}^{-2}$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to find normal modes of a small coupled conservative system.`,
        steps: [
          { content: S`Write $T=\tfrac12\dot{\mathbf q}^{\mathsf T}M\dot{\mathbf q}$ and quadratic $U=\tfrac12\mathbf q^{\mathsf T}K\mathbf q$ near equilibrium.` },
          { content: S`Solve the generalized secular equation $\det(K-\omega^2 M)=0$ for all $\omega^2$.` },
          { content: S`Find each mode eigenvector $\mathbf a_r$ from $(K-\omega_r^2 M)\mathbf a_r=0$.` },
          { content: S`Superpose modes $\mathbf q(t)=\sum \mathbf a_r(A_r\cos\omega_r t+B_r\sin\omega_r t)$ and match initial data.` }
        ],
        explanation: S`Symmetry of $M$ and $K$ guarantees real $\omega^2$ and $M$-orthogonal modes across distinct eigenvalues.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What equation defines the normal-mode frequencies and shapes of $M\ddot{\mathbf q}+K\mathbf q=0$?`, back: S`The generalized eigenproblem $K\mathbf a=\omega^2 M\mathbf a$ with secular equation $\det(K-\omega^2 M)=0$.` },
      { type: 'why', front: S`Why can a free (unanchored) coupled system possess an $\omega^2=0$ mode?`, back: S`Because rigid translation or rotation shifts all coordinates together without stretching any spring, producing zero restoring force.` },
      { type: 'how', front: S`How do you check the off-diagonal term $K_{12}$ quickly from $U$?`, back: S`Take the mixed second partial derivative $\partial^2 U/\partial q_1\partial q_2$ at the equilibrium. It equals the coefficient of $q_1q_2$ in the quadratic form of $U$.` }
    ]
  });

  applyEnrichment('landau-mechanics', 'mechanics-rigid-bodies', {
    hook: { html: S`<p>Apply the parallel-axis theorem between two parallel axes on a uniform disk, neither passing through the center of mass: $I_{\rm rim}=I_{\rm chord}+Md^2$. That calculation fails dramatically because the formula $I=I_{\rm CM}+Md^2$ requires one axis to pass through the center of mass so the linear cross term $\int \mathbf r'\,dM$ vanishes identically.</p>` },
    definition: { html: S`<p>For a rigid body of total mass $M$, kinetic energy splits into $K=\tfrac12 Mv_{\rm CM}^2+\tfrac12\boldsymbol\omega^{\mathsf T}I_{\rm CM}\boldsymbol\omega$, where $I_{\rm CM}$ is the symmetric inertia tensor ($\mathrm{kg\,m^2}$) about the center of mass. For fixed-axis rotation about a principal/symmetric axis, $\tau=I\alpha$. For parallel axes with one through the CM separated by distance $d$, $I=I_{\rm CM}+Md^2$.</p>` },
    formalDefinitions: [
      { term: 'Parallel-Axis Theorem', symbol: S`I=I_{\rm CM}+Md^2`, definition: S`Valid strictly when the reference axis passes through the center of mass and the target axis is parallel to it at perpendicular distance $d$.` },
      { term: 'Inertia Tensor Action', symbol: S`\mathbf L_{\rm CM}=I_{\rm CM}\boldsymbol\omega`, definition: S`Linear map relating angular velocity to angular momentum about the CM. Parallel to $\boldsymbol\omega$ if and only if $\boldsymbol\omega$ lies along a principal axis (eigenvector of $I_{\rm CM}$).` }
    ],
    stuckGuide: { html: S`<ol><li>Specify the exact reference point/axis (fixed pivot or center of mass) before writing $I$, $\mathbf L$, or $\boldsymbol\tau$.</li><li>Check whether the rotation axis is a principal axis before assuming $\mathbf L\parallel\boldsymbol\omega$.</li><li>When shifting parallel axes, always step through $I_{\rm CM}$ first ($I_2=I_1-Md_1^2+Md_2^2$).</li><li>Verify torque work $\tau\Delta\theta$ equals rotational kinetic energy gain $\Delta(\tfrac12 I\omega^2)$ for fixed-axis checks.</li></ol>` },
    selfStudyGuide: {
      title: 'Rigid Bodies Study Notes',
      intro: 'Inertia belongs to the mass distribution plus the chosen axis, never to mass alone.',
      cards: [
        { title: 'Core Task', content: S`Separate translational and rotational kinetic energy, apply fixed-axis $\tau=I\alpha$, shift parallel axes via $I_{\rm CM}$, and explain why $\mathbf L$ and $\boldsymbol\omega$ can point differently.` },
        { title: 'Method', content: S`Compute $I_{\rm CM}$ for the symmetry axis, apply $I=I_{\rm CM}+Md^2$ only from the CM, and use $\alpha=\tau/I$ with consistent sign conventions.` },
        { title: 'Contrasting / Limiting Case', content: S`A uniform disk ($I_{\rm CM}=\tfrac12 MR^2$) shifted to a perpendicular axis through its rim gives $I=\tfrac12 MR^2+MR^2=\tfrac32 MR^2$, three times harder to spin up.` },
        { title: 'When This Method Fails', content: S`Applying $I_B=I_A+Md_{AB}^2$ between two non-CM axes omits the cross term. Using scalar $\tau=I\alpha$ fails for general 3D torque-free wobble when $\boldsymbol\omega$ tilts off a principal axis.` }
      ]
    },
    universityWalkthrough: {
      title: 'Shifting Between Two Non-CM Parallel Axes Safely',
      intro: 'Always route parallel-axis shifts through the center of mass.',
      sections: [
        { title: 'Core Argument', content: S`Expanding $|\mathbf r'+\mathbf d|^2=|\mathbf r'|^2+2\mathbf d\cdot\mathbf r'+d^2$ produces a cross term $2\mathbf d\cdot\int \mathbf r'\,dm$. That cross term vanishes precisely when the origin of $\mathbf r'$ sits at the center of mass ($\int\mathbf r'\,dm=0$).` },
        { title: 'Worked Transfer Chain', content: S`A uniform rod of mass $M$ and length $L$ has $I_{\rm end}=\tfrac13 ML^2$. To find $I$ at a point $L/4$ from that end, do NOT add $M(L/4)^2$. First go back to the CM ($d_1=L/2$): $I_{\rm CM}=\tfrac13 ML^2-M(L/2)^2=\tfrac{1}{12}ML^2$. Then shift out by $d_2=L/4$: $I=\tfrac{1}{12}ML^2+\tfrac{1}{16}ML^2=\tfrac{7}{48}ML^2$.` },
        { title: 'Check for Understanding', content: S`Notice $I$ is always strictly minimized at the center of mass: moving closer to the CM must decrease $I$, confirming $\tfrac{7}{48}<\tfrac13$.` }
      ]
    },
    cliffhanger: {
      question: 'When a rigid body tumbles in 3D space with angular velocity off every principal axis, how do Euler equations describe the body-frame wobble?',
      targetModuleId: 'landau-analytical-mechanics',
      targetTopicId: 'euler-rigid-body',
      label: 'Open Euler Rigid-Body Equations'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`Why does $I_B=I_A+Md_{AB}^2$ fail when neither parallel axis $A$ nor $B$ passes through the center of mass?`,
        options: [
          S`Because the cross term $2\mathbf d\cdot\int \mathbf r'\,dm$ vanishes only when the reference axis passes through the center of mass.`,
          S`Because moment of inertia cannot depend on distance $d$.`,
          S`Because $M$ must be squared instead of $d$.`,
          S`Because parallel axes always have identical moments of inertia.`
        ],
        correctIndex: 0,
        hint: S`<p>Recall the defining condition $\int \mathbf r'\,dm=0$ for the center of mass.</p>`,
        correctExplanation: S`Shifting from an arbitrary axis $A$ leaves a nonzero cross term; you must shift $A\to\text{CM}\to B$.`,
        wrongExplanations: {
          1: S`Inertia depends quadratically on distance from the CM axis.`,
          2: S`Dimensions require $Md^2$ ($\mathrm{kg\,m^2}$).`,
          3: S`Moments strictly increase as parallel axes move away from the center of mass.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A uniform disk ($M=4\,\mathrm{kg}$, $R=0.5\,\mathrm m$, $I_{\rm CM}=\tfrac12 MR^2$) pivots about a perpendicular axis through its rim. Enter its moment of inertia in $\mathrm{kg\,m^2}$.`,
        accept: [1.5, '3/2'],
        tolerance: 1e-6,
        placeholder: 'e.g. 1.5 or 3/2',
        hint: S`<p>Use $I=I_{\rm CM}+MR^2=\tfrac32 MR^2$.</p>`,
        explanation: S`$I=\tfrac32(4)(0.5)^2=\tfrac32(4)(0.25)=1.5\,\mathrm{kg\,m^2}$.`,
        solution: S`$I=0.5+4(0.25)=1.5\,\mathrm{kg\,m^2}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A flywheel ($I=0.5\,\mathrm{kg\,m^2}$) on a fixed axle spins at $\omega=4\,\mathrm{rad/s}$ and is stopped by a constant braking torque over an angle of $8\,\mathrm{rad}$. You need the braking torque magnitude.`,
        options: [
          S`Use rotational work-energy $\tau\Delta\theta=\tfrac12 I\omega^2$ directly`,
          S`Use the parallel-axis theorem to shift the axle to the rim`,
          S`Set $\mathbf L=I\boldsymbol\omega$ and drop the kinetic energy`,
          S`Integrate torque over time even though time is unknown`
        ],
        correctIndex: 0,
        explanation: S`Constant torque over a given angle $\Delta\theta$ directly converts rotational kinetic energy $\tfrac12(0.5)(16)=4\,\mathrm J$ into $\tau=4/8=0.5\,\mathrm{N\,m}$.`,
        wrongExplanations: {
          1: S`The axle position did not change.`,
          2: S`Angular momentum alone does not use the given stopping angle.`,
          3: S`Stopping time is not given; work-energy eliminates time.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A uniform disk ($M=2\,\mathrm{kg}$, $R=1\,\mathrm m$) starts from rest under constant axial torque $\tau=3\,\mathrm{N\,m}$ about its CM for $t=2\,\mathrm s$.`,
        steps: [
          { given: S`Central moment: $I=\tfrac12 MR^2=\tfrac12(2)(1^2)=1\,\mathrm{kg\,m^2}$.` },
          { prompt: S`Enter angular acceleration $\alpha=\tau/I$ in $\mathrm{rad/s^2}$.`, accept: [3], tolerance: 0, placeholder: 'Number', explanation: S`$\alpha=3/1=3\,\mathrm{rad/s^2}$.`, wrongHint: 'Divide torque by moment of inertia.' },
          { prompt: S`Enter rotational kinetic energy $\tfrac12 I\omega^2$ at $t=2\,\mathrm s$ (in joules).`, accept: [18], tolerance: 0, placeholder: 'Number', explanation: S`$\omega=\alpha t=6\,\mathrm{rad/s}$, so $K=\tfrac12(1)(6^2)=18\,\mathrm J$.`, wrongHint: S`Compute $\omega=3\times 2$ first, then $\tfrac12(1)\omega^2$.` }
        ],
        completionMessage: S`Verified: $\alpha=3\,\mathrm{rad/s^2}$, $\omega=6\,\mathrm{rad/s}$, $K=18\,\mathrm J$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the moment of inertia about an axis parallel to a known non-CM axis $A$.`,
        steps: [
          { content: S`Verify the two axes are parallel and measure both perpendicular distances $d_A$ and $d_B$ from the center of mass.` },
          { content: S`Subtract $Md_A^2$ from $I_A$ to recover the minimum moment $I_{\rm CM}$.` },
          { content: S`Add $Md_B^2$ to $I_{\rm CM}$ to obtain $I_B=I_{\rm CM}+Md_B^2$.` },
          { content: S`Check units ($\mathrm{kg\,m^2}$) and confirm $I_B\ge I_{\rm CM}$.` }
        ],
        explanation: S`Always pass through the center of mass when using the parallel-axis theorem.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is a principal axis of a rigid body?`, back: S`An eigenvector direction of the inertia tensor $I_{\rm CM}$, along which angular momentum $\mathbf L=I_{\rm CM}\boldsymbol\omega$ is parallel to $\boldsymbol\omega$.` },
      { type: 'why', front: S`Why does $I_{\rm CM}$ appear in the parallel-axis theorem $I=I_{\rm CM}+Md^2$?`, back: S`Because centering coordinates at the CM sets $\int\mathbf r'\,dm=0$, eliminating the linear cross term.` },
      { type: 'how', front: S`How do you double-check a constant-torque fixed-axis calculation?`, back: S`Verify that rotational work $\tau\Delta\theta$ equals the change in rotational kinetic energy $\Delta(\tfrac12 I\omega^2)$.` }
    ]
  });

  applyEnrichment('landau-mechanics', 'mechanics-noninertial-frames', {
    hook: { html: S`<p>Drop a coin straight down inside an elevator accelerating upward, or fire a projectile northward across a rotating carousel. An observer standing still in those coordinates sees unexplained sideways deflection or extra weight. No new physical interaction appeared: apparent forces arise solely from differentiating vectors in an accelerating or rotating coordinate basis.</p>` },
    definition: { html: S`<p>Relative to an inertial frame, let a rigid frame have origin acceleration $\mathbf a_O$, angular velocity $\boldsymbol\omega$ ($\mathrm{rad/s}$), and angular acceleration $\dot{\boldsymbol\omega}$. Then $m\mathbf a_{\rm rel}=\mathbf F_{\rm real}-m\mathbf a_O-2m\boldsymbol\omega\times\mathbf v_{\rm rel}-m\dot{\boldsymbol\omega}\times\mathbf r-m\boldsymbol\omega\times(\boldsymbol\omega\times\mathbf r)$, introducing translational, Coriolis, Euler, and centrifugal apparent forces.</p>` },
    formalDefinitions: [
      { term: 'Coriolis Apparent Force', symbol: S`\mathbf F_{\rm Cor}=-2m\boldsymbol\omega\times\mathbf v_{\rm rel}`, definition: S`Acts strictly on objects moving relative to the rotating frame ($\mathbf v_{\rm rel}\ne 0$). Perpendicular to $\mathbf v_{\rm rel}$, so it does zero work in the rotating frame.` },
      { term: 'Centrifugal Apparent Force', symbol: S`\mathbf F_{\rm cf}=-m\boldsymbol\omega\times(\boldsymbol\omega\times\mathbf r)`, definition: S`Points radially outward perpendicular to the rotation axis with magnitude $m\omega^2 r_\perp$, even when $\mathbf v_{\rm rel}=0$.` }
    ],
    stuckGuide: { html: S`<ol><li>Choose one frame (inertial OR rotating) and do not mix apparent forces onto an inertial diagram.</li><li>List $\mathbf a_O$, $\boldsymbol\omega$, $\dot{\boldsymbol\omega}$, $\mathbf r$, and $\mathbf v_{\rm rel}$ as explicit vectors.</li><li>Compute each cross product carefully with the right-hand rule before applying the leading minus sign.</li><li>Check which terms vanish ($\boldsymbol\omega=0$ for pure translation; $\mathbf v_{\rm rel}=0$ kills Coriolis; $\dot{\boldsymbol\omega}=0$ kills Euler).</li></ol>` },
    selfStudyGuide: {
      title: 'Noninertial Frames Study Notes',
      intro: 'Classify every apparent term by which derivative produces it, and never double-count it.',
      cards: [
        { title: 'Core Task', content: S`Transform accelerations between inertial and noninertial frames, identify translational, Coriolis, Euler, and centrifugal terms, and evaluate their directions via cross products.` },
        { title: 'Method', content: S`Start from $\mathbf a_{\rm inert}=\mathbf a_O+\mathbf a_{\rm rel}+2\boldsymbol\omega\times\mathbf v_{\rm rel}+\dot{\boldsymbol\omega}\times\mathbf r+\boldsymbol\omega\times(\boldsymbol\omega\times\mathbf r)$, multiply by $m$, and move frame terms to the force side with minus signs.` },
        { title: 'Contrasting / Limiting Case', content: S`A particle sitting still on a uniformly spinning carousel has zero Coriolis and Euler terms, leaving centrifugal force outward balancing real inward static friction.` },
        { title: 'When This Method Fails', content: S`Adding centrifugal force onto an inertial free-body diagram double-counts centripetal acceleration and yields $F=0$ erroneously. Constant-velocity frames have $\mathbf a_O=\boldsymbol\omega=0$ and need zero apparent forces.` }
      ]
    },
    universityWalkthrough: {
      title: 'Why Coriolis Carries the Factor of 2',
      intro: S`Two distinct rotating-frame effects add equally to produce $2\boldsymbol\omega\times\mathbf v_{\rm rel}$.`,
      sections: [
        { title: 'Core Argument', content: S`Using the transport theorem $\left(\frac{d\mathbf A}{dt}\right)_{\rm inert}=\left(\frac{d\mathbf A}{dt}\right)_{\rm rel}+\boldsymbol\omega\times\mathbf A$ twice on $\mathbf r$ produces one $\boldsymbol\omega\times\mathbf v_{\rm rel}$ from differentiating $\mathbf r$ (moving radially into faster/slower tangent speed rings) and a second $\boldsymbol\omega\times\mathbf v_{\rm rel}$ from rotating the direction of $\mathbf v_{\rm rel}$ itself.` },
        { title: 'Worked Transfer Chain', content: S`With $\boldsymbol\omega=2\hat{\mathbf z}\,\mathrm{rad/s}$ and $\mathbf v_{\rm rel}=3\hat{\mathbf x}\,\mathrm{m/s}$, $\boldsymbol\omega\times\mathbf v_{\rm rel}=6\hat{\mathbf y}\,\mathrm{m/s^2}$. Moving $+2\boldsymbol\omega\times\mathbf v_{\rm rel}$ to the apparent-force side yields $-12\hat{\mathbf y}\,\mathrm{m/s^2}$ (to the right of motion when viewed from $+\hat{\mathbf z}$).` },
        { title: 'Check for Understanding', content: S`Check work done by Coriolis force: $\mathbf F_{\rm Cor}\cdot\mathbf v_{\rm rel}=-2m(\boldsymbol\omega\times\mathbf v_{\rm rel})\cdot\mathbf v_{\rm rel}=0$ identically because a cross product is perpendicular to both factors.` }
      ]
    },
    cliffhanger: {
      question: 'If an accelerating elevator produces a uniform apparent gravitational field indistinguishable locally from real gravity, what does that equivalence principle imply for spacetime geometry?',
      targetModuleId: 'landau-gravity',
      targetTopicId: 'gravity-equivalence',
      label: 'Open Equivalence Principle'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`Why does the Coriolis apparent force $-2m\boldsymbol\omega\times\mathbf v_{\rm rel}$ never change the speed $|\mathbf v_{\rm rel}|$ of a particle in a rotating frame?`,
        options: [
          S`Because it is always perpendicular to $\mathbf v_{\rm rel}$, so $\mathbf F_{\rm Cor}\cdot\mathbf v_{\rm rel}=0$ identically.`,
          S`Because it points radially outward from the axis.`,
          S`Because it vanishes whenever $\mathbf v_{\rm rel}\ne 0$.`,
          S`Because it acts only when $\dot{\boldsymbol\omega}\ne 0$.`
        ],
        correctIndex: 0,
        hint: S`<p>Compute the dot product of $(\boldsymbol\omega\times\mathbf v_{\rm rel})$ with $\mathbf v_{\rm rel}$.</p>`,
        correctExplanation: S`Like a magnetic force, the Coriolis force deflects velocity direction without doing work or changing kinetic energy measured in the rotating frame.`,
        wrongExplanations: {
          1: S`Outward radial force is the centrifugal term, not the Coriolis term.`,
          2: S`It vanishes when $\mathbf v_{\rm rel}=0$ (or parallel to $\boldsymbol\omega$), not whenever nonzero.`,
          3: S`The Euler term requires $\dot{\boldsymbol\omega}\ne 0$; Coriolis occurs even at constant $\boldsymbol\omega$.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`In a uniformly rotating frame with $\boldsymbol\omega=3\hat{\mathbf z}\,\mathrm{rad/s}$, a particle moves at $\mathbf v_{\rm rel}=2\hat{\mathbf x}\,\mathrm{m/s}$. Enter the $y$-component of its Coriolis apparent acceleration $-2\boldsymbol\omega\times\mathbf v_{\rm rel}$ in $\mathrm{m/s^2}$.`,
        accept: [-12],
        tolerance: 0,
        placeholder: 'Enter a signed number',
        hint: S`<p>Compute $\hat{\mathbf z}\times\hat{\mathbf x}=+\hat{\mathbf y}$, multiply by $-2(3)(2)$.</p>`,
        explanation: S`$-2(3\hat{\mathbf z}\times 2\hat{\mathbf x})=-12\hat{\mathbf y}\,\mathrm{m/s^2}$, so the $y$-component is $-12$.`,
        solution: S`$-2(3)(2)=-12\,\mathrm{m/s^2}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A turntable spins up with nonzero angular acceleration $\dot{\boldsymbol\omega}\ne 0$ while a marble sits momentarily at rest relative to the turntable at radius $r>0$.`,
        options: [
          S`Include only the centrifugal force and drop all other terms`,
          S`Include both centrifugal ($-m\boldsymbol\omega\times(\boldsymbol\omega\times\mathbf r)$) and Euler ($-m\dot{\boldsymbol\omega}\times\mathbf r$) apparent forces; Coriolis vanishes because $\mathbf v_{\rm rel}=0$`,
          S`Include only the Coriolis force`,
          S`Include zero apparent forces because $\mathbf v_{\rm rel}=0$`
        ],
        correctIndex: 1,
        explanation: S`Even at $\mathbf v_{\rm rel}=0$, nonzero $\boldsymbol\omega$ gives centrifugal force and nonzero $\dot{\boldsymbol\omega}$ adds the tangential Euler force.`,
        wrongExplanations: {
          0: S`Omitting the Euler force misses the tangential push from angular acceleration.`,
          2: S`Coriolis is strictly zero when $\mathbf v_{\rm rel}=0$.`,
          3: S`Being at rest in an accelerating/rotating frame still requires real forces to maintain that state.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A $2\,\mathrm{kg}$ block rests on a flat turntable spinning uniformly at $\omega=4\,\mathrm{rad/s}$ at distance $r=0.5\,\mathrm m$ from the center. Find the minimum static friction force needed.`,
        steps: [
          { given: S`With $\mathbf v_{\rm rel}=0$, $\mathbf a_{\rm rel}=0$, $\dot{\boldsymbol\omega}=0$, $\mathbf a_O=0$, only the centrifugal balance enters.` },
          { prompt: S`Enter the centripetal acceleration magnitude $\omega^2 r$ in $\mathrm{m/s^2}$.`, accept: [8], tolerance: 0, placeholder: 'Number', explanation: S`$4^2(0.5)=16(0.5)=8\,\mathrm{m/s^2}$.`, wrongHint: S`Square $4$ and multiply by $0.5$.` },
          { prompt: S`Enter the required inward static friction magnitude $m\omega^2 r$ in newtons.`, accept: [16], tolerance: 0, placeholder: 'Number', explanation: S`$f_s=2(8)=16\,\mathrm N$ directed toward the axis.`, wrongHint: S`Multiply mass $2\,\mathrm{kg}$ by $8\,\mathrm{m/s^2}$.` }
        ],
        completionMessage: S`Verified: required inward friction is $16\,\mathrm N$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to compute the equation of motion in a rotating frame.`,
        steps: [
          { content: S`Identify origin acceleration $\mathbf a_O$, angular velocity $\boldsymbol\omega$, and angular acceleration $\dot{\boldsymbol\omega}$ relative to an inertial frame.` },
          { content: S`Catalog all real physical interaction forces $\mathbf F_{\rm real}$ acting on the mass $m$.` },
          { content: S`Evaluate the four apparent terms ($-m\mathbf a_O$, Coriolis, Euler, centrifugal) using right-hand-rule cross products.` },
          { content: S`Set $m\mathbf a_{\rm rel}=\mathbf F_{\rm real}+\mathbf F_{\rm apparent}$ and cross-check any simple limit ($\boldsymbol\omega=0$ or $\mathbf v_{\rm rel}=0$).` }
        ],
        explanation: S`Always separate real interactions from coordinate-frame bookkeeping terms.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`List the four apparent forces in a general rigid rotating and accelerating frame.`, back: S`Translational ($-m\mathbf a_O$), Coriolis ($-2m\boldsymbol\omega\times\mathbf v_{\rm rel}$), Euler ($-m\dot{\boldsymbol\omega}\times\mathbf r$), and centrifugal ($-m\boldsymbol\omega\times(\boldsymbol\omega\times\mathbf r)$).` },
      { type: 'why', front: S`Why does adding centrifugal force to an inertial-frame equation give the wrong answer?`, back: S`In an inertial frame, $\mathbf F_{\rm real}=m\mathbf a_{\rm inert}$ already contains centripetal acceleration; adding $-m\boldsymbol\omega\times(\boldsymbol\omega\times\mathbf r)$ double-counts it.` },
      { type: 'how', front: S`How do you decide whether the Euler force is present?`, back: S`Check whether $\dot{\boldsymbol\omega}\ne 0$ (the frame's rotation rate or axis direction changes in time).` }
    ]
  });

  /* ============================================================
     MODULE 4: landau-analytical-mechanics (5 topics)
     ============================================================ */

  applyEnrichment('landau-analytical-mechanics', 'constraints-rolling', {
    hook: { html: S`<p>Place a uniform disk and a thin hoop at the top of the same incline and release them from rest without slipping. Their masses and radii cancel out completely, yet the disk wins every race ($a_{\rm disk}=\frac23 g\sin\alpha$ vs $a_{\rm hoop}=\frac12 g\sin\alpha$). Rotational inertia acts like an effective extra mass proportional to $I/R^2$, and the static friction enforcing no-slip does zero work on a fixed track.</p>` },
    definition: { html: S`<p>A holonomic constraint restricts coordinates via $f(q_1,\dots,q_n,t)=0$ and, when regular, eliminates one degree of freedom. A rolling body of mass $M$, radius $R$, and central moment $I$ obeys the no-slip kinematic relation $v=R\omega$ on a fixed surface (integrable in 1D as $x=R\phi+C$), with total kinetic energy $T=\tfrac12 Mv^2+\tfrac12 I(v/R)^2=\tfrac12 M(1+\frac{I}{MR^2})v^2$.</p>` },
    formalDefinitions: [
      { term: 'Rolling Acceleration (Fixed Incline)', symbol: S`a=\frac{g\sin\alpha}{1+I/(MR^2)}`, definition: S`Assumes rolling without slipping on a fixed incline of angle $\alpha$, requiring static friction $f=\frac{Mg\sin\alpha}{1+MR^2/I}\le \mu_s Mg\cos\alpha$.` },
      { term: 'Holonomic vs Nonholonomic', symbol: S`f(q,t)=0\quad \text{vs}\quad \sum_i a_i(q)\dot q_i=0`, definition: S`A velocity constraint is holonomic only if integrable to a coordinate relation $f(q,t)=0$; non-integrable rolling on a 2D plane cannot simply eliminate a coordinate.` }
    ],
    stuckGuide: { html: S`<ol><li>Test whether the no-slip velocity condition is integrable (1D line) or nonholonomic (2D plane with steering/rolling).</li><li>Write both translation and rotation equations ($Mg\sin\alpha-f=Ma$ and $fR=I\dot\omega$) with consistent signs for $a=R\dot\omega$.</li><li>Solve for both $a$ and the required static friction $f$ explicitly.</li><li>Check feasibility: confirm $f\le \mu_s N$; if exceeded, switch to a kinetic-friction slipping model with $a\ne R\dot\omega$.</li></ol>` },
    selfStudyGuide: {
      title: 'Constraints and Rolling Study Notes',
      intro: S`Always solve for the constraint force $f$ and verify that the physical surface can supply it.`,
      cards: [
        { title: 'Core Task', content: S`Distinguish holonomic from nonholonomic constraints, write rolling kinetic energy $T=\tfrac12 Mv^2+\tfrac12 I\omega^2$, compute incline acceleration, and test the no-slip friction bound.` },
        { title: 'Method', content: S`Use dimensionless inertia factor $\beta=I/(MR^2)$: $T=\tfrac12(1+\beta)Mv^2$ and $a=\frac{g\sin\alpha}{1+\beta}$. For a uniform disk $\beta=1/2$; solid sphere $\beta=2/5$; thin hoop $\beta=1$.` },
        { title: 'Contrasting / Limiting Case', content: S`As $\beta\to 0$ (point mass / frictionless slide), $a\to g\sin\alpha$. For a thin hoop ($\beta=1$), half of released gravitational potential enters rotation, halving the acceleration to $\tfrac12 g\sin\alpha$.` },
        { title: 'When This Method Fails', content: S`If required static friction exceeds $\mu_s Mg\cos\alpha$, the body slips ($v\ne R\omega$) and mechanical energy is dissipated by kinetic friction. On a moving belt or conveyor, the contact point moves, so static friction performs nonzero work.` }
      ]
    },
    universityWalkthrough: {
      title: 'Checking the Friction Threshold for No-Slip Rolling',
      intro: 'A constraint formula is valid only inside its physical friction cone.',
      sections: [
        { title: 'Core Argument', content: S`Eliminating $a$ from $Mg\sin\alpha-f=Ma$ and $fR=I(a/R)$ gives the required static friction $f=\frac{\beta}{1+\beta}Mg\sin\alpha$, where $\beta=I/(MR^2)$. Comparing against $f_{\max}=\mu_s Mg\cos\alpha$ gives the exact no-slip criterion $\tan\alpha\le \mu_s\left(1+\frac{1}{\beta}\right)$.` },
        { title: 'Worked Transfer Chain', content: S`For a uniform disk ($\beta=1/2$), $\tan\alpha\le 3\mu_s$. With $\mu_s=0.1$, slopes gentler than $\tan\alpha=0.3$ sustain pure rolling ($a=\frac23 g\sin\alpha$); steeper slopes force simultaneous slipping and rolling with $f=\mu_k Mg\cos\alpha$.` },
        { title: 'Check for Understanding', content: S`For a thin hoop ($\beta=1$), the criterion drops to $\tan\alpha\le 2\mu_s$: the hoop begins to slip at a gentler angle than the disk because it demands a larger fraction of $Mg\sin\alpha$ as static friction.` }
      ]
    },
    cliffhanger: {
      question: 'When a rigid body leaves a flat track and spins freely in three dimensions, how does its inertia tensor link angular momentum to angular velocity?',
      targetModuleId: 'landau-mechanics',
      targetTopicId: 'mechanics-rigid-bodies',
      label: 'Open Rigid Bodies and Rotation'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`Why does static friction perform zero work on a disk rolling without slipping down a fixed incline, even though $f\ne 0$?`,
        options: [
          S`Because the disk's mass cancels out of $fR=I\dot\omega$.`,
          S`Because the instantaneous velocity of the material point at contact equals zero on a fixed track, so $f\cdot v_{\rm contact}=0$.`,
          S`Because static friction points perpendicular to the incline.`,
          S`Because rolling acceleration is always zero.`
        ],
        correctIndex: 1,
        hint: S`<p>Compute the power $P=\mathbf f\cdot\mathbf v_{\rm contact}$ at the bottom contact point.</p>`,
        correctExplanation: S`With $v_{\rm CM}=R\omega$, the bottom rim point has backward rotational velocity $-R\omega$ canceling $+v_{\rm CM}$, so power transferred by static friction vanishes instantaneously on a fixed surface.`,
        wrongExplanations: {
          0: S`Mass cancellation does not eliminate force or work.`,
          2: S`Static friction acts parallel to the incline; the normal force is perpendicular.`,
          3: S`The disk accelerates down the incline at $a=\frac23 g\sin\alpha$.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A thin hoop ($I=MR^2$, $M=3\,\mathrm{kg}$) rolls without slipping at $v=2\,\mathrm{m/s}$ on a fixed level floor. Enter its total kinetic energy in joules.`,
        accept: [12],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>For a thin hoop, $T=\tfrac12 Mv^2+\tfrac12 MR^2(v/R)^2=Mv^2$.</p>`,
        explanation: S`$T=Mv^2=3(2^2)=12\,\mathrm J$ (6 J translation + 6 J rotation).`,
        solution: S`$T=\tfrac12(3)(4)+\tfrac12(3)(4)=12\,\mathrm J$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A disk rests on a very steep icy incline where static friction is $\mu_s=0.05$ and $\tan\alpha=0.8$. You need its linear acceleration.`,
        options: [
          S`Plug straight into $a=\frac23 g\sin\alpha$ assuming no-slip`,
          S`Conclude no-slip fails ($\tan\alpha=0.8 > 3\mu_s=0.15$) and write separate translation/rotation equations with kinetic friction $f_k=\mu_k Mg\cos\alpha$`,
          S`Set $a=0$ because friction is small`,
          S`Conserve mechanical energy $K+U=$ const including sliding friction`
        ],
        correctIndex: 1,
        explanation: S`Always test the static friction bound before imposing $a=R\dot\omega$; here slipping occurs and decouples $a$ from $R\dot\omega$.`,
        wrongExplanations: {
          0: S`The required static friction exceeds the maximum available by more than a factor of 5.`,
          2: S`Low friction makes the disk accelerate faster, not stop.`,
          3: S`Kinetic friction during slipping dissipates mechanical energy as heat.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`A solid sphere ($I=\tfrac25 MR^2$) rolls without slipping down a fixed incline with $g=10\,\mathrm{m/s^2}$ and $\sin\alpha=0.7$. Find its acceleration.`,
        steps: [
          { given: S`Compute dimensionless factor $\beta=I/(MR^2)=2/5=0.4$.` },
          { prompt: S`Enter the denominator $1+\beta=1+I/(MR^2)$.`, accept: [1.4, '7/5'], tolerance: 1e-6, placeholder: 'e.g. 1.4 or 7/5', explanation: S`$1+2/5=7/5=1.4$.`, wrongHint: S`Add $1$ and $0.4$.` },
          { prompt: S`Enter the linear acceleration $a=\frac{g\sin\alpha}{1+\beta}$ in $\mathrm{m/s^2}$.`, accept: [5], tolerance: 1e-6, placeholder: 'Number', explanation: S`$a=\frac{10(0.7)}{1.4}=\frac{7}{1.4}=5\,\mathrm{m/s^2}$.`, wrongHint: S`Divide $7$ by $1.4$.` }
        ],
        completionMessage: S`Verified: solid sphere rolls down at $a=5\,\mathrm{m/s^2}$ (faster than disk at $4.67$ and hoop at $3.5\,\mathrm{m/s^2}$).`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to solve a rolling-down-an-incline problem without assuming no-slip blindly.`,
        steps: [
          { content: S`Write translational balance $Mg\sin\alpha-f=Ma$ and rotational balance $fR=I\dot\omega$ with consistent signs.` },
          { content: S`Impose the trial no-slip constraint $a=R\dot\omega$ to solve for candidate acceleration $a$ and static friction $f$.` },
          { content: S`Check whether the required static friction satisfies $f\le \mu_s Mg\cos\alpha$.` },
          { content: S`Keep $a$ if feasible; otherwise drop $a=R\dot\omega$ and resolve with kinetic friction $f_k=\mu_k Mg\cos\alpha$.` }
        ],
        explanation: S`Always validate the constraint force against its physical upper bound.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What distinguishes a holonomic constraint from a nonholonomic constraint?`, back: S`A holonomic constraint reduces to a relation among coordinates and time $f(q,t)=0$; a nonholonomic constraint restricts velocities in a non-integrable way.` },
      { type: 'why', front: S`Why does a solid disk beat a thin hoop of equal mass and radius down a fixed incline?`, back: S`The disk has a smaller inertia ratio $I/(MR^2)=1/2$ versus $1$, so a larger share of gravitational potential converts into translational kinetic energy.` },
      { type: 'how', front: S`How do you check whether pure rolling persists on an incline of angle $\alpha$?`, back: S`Compute the required static friction $f=\frac{\beta}{1+\beta}Mg\sin\alpha$ and verify $f\le \mu_s Mg\cos\alpha$.` }
    ]
  });

  applyEnrichment('landau-analytical-mechanics', 'euler-rigid-body', {
    hook: { html: S`<p>Spin a rectangular book about its intermediate principal axis (neither the longest nor the shortest inertia axis) and toss it in the air: it flips over cleanly mid-flight despite zero external torque! Even with $\boldsymbol\tau=0$, the body-frame angular velocity vector wanders dramatically because the basis itself rotates with the body.</p>` },
    definition: { html: S`<p>In body-fixed principal axes through the CM (or fixed pivot) with constant principal moments $I_1,I_2,I_3$, angular momentum has components $L_i=I_i\omega_i$, and $\boldsymbol\tau=(d\mathbf L/dt)_{\rm body}+\boldsymbol\omega\times\mathbf L$ yields Euler's equations: $I_1\dot\omega_1+(I_3-I_2)\omega_2\omega_3=\tau_1$, and its two cyclic permutations.</p>` },
    formalDefinitions: [
      { term: 'Euler Rigid-Body Equations', symbol: S`I_1\dot\omega_1+(I_3-I_2)\omega_2\omega_3=\tau_1\;\text{(cyclic)}`, definition: S`Valid strictly in body-fixed principal axes with constant $I_1,I_2,I_3$. Torque-free solutions conserve both rotational kinetic energy and $|\mathbf L|^2$.` },
      { term: 'Body-Frame Precession Rate (Sym. Top)', symbol: S`\alpha=\frac{I_3-I}{I}\Omega`, definition: S`For a torque-free symmetric top ($I_1=I_2=I$, $\omega_3=\Omega$), transverse components $(\omega_1,\omega_2)$ rotate in the body frame at signed rate $\alpha$.` }
    ],
    stuckGuide: { html: S`<ol><li>Choose principal axes attached to the rigid body so $I$ stays diagonal and constant in time.</li><li>Write the cyclic triad carefully: $(1,2,3)\to(2,3,1)\to(3,1,2)$ (watch the sign of $(I_3-I_2)$, $(I_1-I_3)$, $(I_2-I_1)$).</li><li>Set $\tau_i=0$ for torque-free motion and immediately exploit the two conserved scalars $2K=\sum I_i\omega_i^2$ and $L^2=\sum I_i^2\omega_i^2$.</li><li>Distinguish body-frame rotation rate $\alpha$ of $\boldsymbol\omega$ from space-frame precession rate of the symmetry axis.</li></ol>` },
    selfStudyGuide: {
      title: 'Euler Equations Study Notes',
      intro: S`Track rotating-basis derivatives explicitly and check energy and $L^2$ conservation.`,
      cards: [
        { title: 'Core Task', content: S`Write Euler's equations in principal axes, solve the torque-free symmetric top, and test stability of steady spin about each principal axis.` },
        { title: 'Method', content: S`Apply cyclic indices to $I_1\dot\omega_1+(I_3-I_2)\omega_2\omega_3=\tau_1$. For small perturbations around spin $\omega_3=\Omega$, linearize the $\dot\omega_1,\dot\omega_2$ pair and inspect the sign of the coefficient.` },
        { title: 'Contrasting / Limiting Case', content: S`For a spherical top ($I_1=I_2=I_3$), all $(I_j-I_k)$ vanish, leaving $\dot{\boldsymbol\omega}=0$ when $\boldsymbol\tau=0$. For a symmetric top with $I_3>I$ (oblate), $\alpha>0$; with $I_3< I$ (prolate), $\alpha<0$.` },
        { title: 'When This Method Fails', content: S`Applying Euler's diagonal form in arbitrary non-principal axes omits off-diagonal products of inertia. Confusing body-frame rate $\alpha$ with space-frame nutation/precession rate mispredicts laboratory motion.` }
      ]
    },
    universityWalkthrough: {
      title: 'Explaining the Intermediate-Axis Instability',
      intro: 'Linearize Euler equations around each principal axis in four lines.',
      sections: [
        { title: 'Core Argument', content: S`Consider steady torque-free spin $\omega_3=\Omega$ with tiny transverse perturbations $\omega_1,\omega_2\ll\Omega$. Then $\dot\omega_3\approx 0$, so $\omega_3\approx\Omega$ stays constant to first order. The other two equations give $\dot\omega_1=\frac{I_2-I_3}{I_1}\Omega\omega_2$ and $\dot\omega_2=\frac{I_3-I_1}{I_2}\Omega\omega_1$.` },
        { title: 'Worked Transfer Chain', content: S`Differentiating once gives $\ddot\omega_1+\left[\frac{(I_3-I_2)(I_3-I_1)}{I_1I_2}\Omega^2\right]\omega_1=0$. If $I_3$ is the largest ($I_3>I_1,I_2$) OR the smallest ($I_3< I_1,I_2$), the bracketed product is strictly positive (stable oscillation). If $I_1< I_3< I_2$ (intermediate axis), the product is negative, yielding exponential growth and the classic mid-air flip.` },
        { title: 'Check for Understanding', content: S`For a rigid rectangular block with $I_1=1$, $I_2=3$, $I_3=2$, spinning around axis 2 is stable, axis 1 is stable, and axis 3 (the intermediate moment) is unstable.` }
      ]
    },
    cliffhanger: {
      question: 'How does the same rotating-basis derivative idea generalize to parallel transport along geodesics in curved spacetime?',
      targetModuleId: 'landau-gravity',
      targetTopicId: 'gravity-geodesics',
      label: 'Open Geodesics in Spacetime'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`A torque-free asymmetric rigid body has distinct principal moments $I_1< I_2< I_3$. Steady rotation about which principal axis is linearly unstable?`,
        options: [
          S`The axis with the intermediate moment $I_2$.`,
          S`The axis with the largest moment $I_3$.`,
          S`The axis with the smallest moment $I_1$.`,
          S`All three axes are unstable.`
        ],
        correctIndex: 0,
        hint: S`<p>Check the sign of $(I_k-I_i)(I_k-I_j)$ in the linearized $\ddot\omega$ equation for each choice of spin axis $k$.</p>`,
        correctExplanation: S`Only when $I_2$ lies strictly between $I_1$ and $I_3$ do $(I_2-I_1)$ and $(I_2-I_3)$ carry opposite signs, yielding exponential departure.`,
        wrongExplanations: {
          1: S`For $I_3$, both $(I_3-I_1)$ and $(I_3-I_2)$ are positive, giving stable oscillation.`,
          2: S`For $I_1$, both $(I_1-I_2)$ and $(I_1-I_3)$ are negative; their product is positive, giving stable oscillation.`,
          3: S`Both extremal axes ($I_1$ and $I_3$) are linearly stable in torque-free motion.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A torque-free symmetric top has $I_1=I_2=4$, $I_3=2$ (consistent inertia units), and $\Omega=\omega_3=6\,\mathrm{rad/s}$. Enter the signed body-frame transverse rotation rate $\alpha=(I_3-I)\Omega/I$ in $\mathrm{rad/s}$.`,
        accept: [-3],
        tolerance: 0,
        placeholder: 'Enter a signed number',
        hint: S`<p>Substitute $I=4, I_3=2, \Omega=6$ into $(I_3-I)\Omega/I$.</p>`,
        explanation: S`$\alpha=(2-4)(6)/4=-12/4=-3\,\mathrm{rad/s}$ (prolate sign is negative).`,
        solution: S`$\alpha=(2-4)(6)/4=-3\,\mathrm{rad/s}$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`A satellite tumbles freely ($\boldsymbol\tau=0$) with $I_1=I_2=10$, $I_3=15$. You need to verify that a proposed numerical solution for $(\omega_1(t),\omega_2(t),\omega_3(t))$ has not drifted.`,
        options: [
          S`Check that $\omega_1(t)$ stays constant in time`,
          S`Verify that both $2K=I_1\omega_1^2+I_2\omega_2^2+I_3\omega_3^2$ and $L^2=I_1^2\omega_1^2+I_2^2\omega_2^2+I_3^2\omega_3^2$ stay constant`,
          S`Check that $\omega_1+\omega_2+\omega_3$ stays constant`,
          S`Set all three components equal to zero`
        ],
        correctIndex: 1,
        explanation: S`Torque-free rigid motion always conserves both rotational kinetic energy $K$ and squared angular momentum magnitude $L^2$.`,
        wrongExplanations: {
          0: S`Transverse components $\omega_1,\omega_2$ oscillate periodically for $I_3\ne I$.`,
          2: S`The linear sum of angular velocity components is not a conserved quantity.`,
          3: S`Zero motion ignores the spinning satellite's initial state.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`For a torque-free symmetric top with $I=5$, $I_3=8$, $\Omega=10\,\mathrm{rad/s}$, and initial $(\omega_1,\omega_2)=(2,0)\,\mathrm{rad/s}$, find $\alpha$ and the transverse speed squared $\omega_1^2+\omega_2^2$.`,
        steps: [
          { given: S`Since $I_1=I_2$, the third Euler equation gives $\omega_3=\Omega=10\,\mathrm{rad/s}$ constant.` },
          { prompt: S`Enter $\alpha=(I_3-I)\Omega/I$ in $\mathrm{rad/s}$.`, accept: [6], tolerance: 0, placeholder: 'Number', explanation: S`$\alpha=(8-5)(10)/5=30/5=6\,\mathrm{rad/s}$.`, wrongHint: S`Compute $(8-5)\times 10 / 5$.` },
          { prompt: S`With $\omega_1=2\cos(6t)$ and $\omega_2=2\sin(6t)$, enter the constant $\omega_1^2+\omega_2^2$ in $\mathrm{rad^2/s^2}$.`, accept: [4], tolerance: 0, placeholder: 'Number', explanation: S`$4\cos^2(6t)+4\sin^2(6t)=4$, conserving both energy and $L^2$.`, wrongHint: S`Evaluate $2^2+0^2$.` }
        ],
        completionMessage: S`Verified: $\alpha=6\,\mathrm{rad/s}$ and constant $\omega_1^2+\omega_2^2=4$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to solve torque-free motion of a symmetric top ($I_1=I_2=I$).`,
        steps: [
          { content: S`Express $\boldsymbol\omega$ in body-fixed principal axes where $I=\operatorname{diag}(I,I,I_3)$.` },
          { content: S`Use the third Euler equation $I_3\dot\omega_3+(I_2-I_1)\omega_1\omega_2=0$ to establish $\omega_3=\Omega$ constant.` },
          { content: S`Define $\alpha=(I_3-I)\Omega/I$ to reduce the remaining pair to $\dot\omega_1=-\alpha\omega_2$, $\dot\omega_2=\alpha\omega_1$.` },
          { content: S`Integrate the rotating pair and verify conservation of both $K$ and $|\mathbf L|^2$.` }
        ],
        explanation: S`Symmetry decouples $\omega_3$ immediately, reducing the transverse pair to uniform body-frame rotation.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What extra term relates the inertial derivative of $\mathbf L$ to its body-frame derivative?`, back: S`The rotating-frame transport term $\boldsymbol\omega\times\mathbf L$: $\boldsymbol\tau=(d\mathbf L/dt)_{\rm body}+\boldsymbol\omega\times\mathbf L$.` },
      { type: 'why', front: S`Why can body-frame components of $\boldsymbol\omega$ vary when external torque is zero?`, back: S`Because the principal axes rotate with the body; fixed inertial $\mathbf L$ sweeps out a cone relative to those moving axes whenever $\mathbf L$ is not aligned with a principal axis.` },
      { type: 'how', front: S`How do you distinguish the three principal axes' stability under torque-free spin?`, back: S`Linearize Euler's equations around each axis: extremal moments ($I_{\min}, I_{\max}$) oscillate stably, while the intermediate moment grows exponentially.` }
    ]
  });

  applyEnrichment('landau-analytical-mechanics', 'canonical-transformations', {
    hook: { html: S`<p>Try the simple scaling map $Q=2q$, $P=2p$ on a harmonic oscillator. Both coordinates look cleaner, yet Hamilton's equations break by a factor of $4$ because $\{Q,P\}=4\ne 1$ (area in phase space expanded fourfold!). Canonical transformations must preserve the symplectic area element $dq\wedge dp=dQ\wedge dP$, not merely be smooth and invertible.</p>` },
    definition: { html: S`<p>In 1 degree of freedom, a smooth invertible map $(q,p)\mapsto(Q,P)$ is canonical if it preserves the fundamental Poisson bracket $\{Q,P\}_{q,p}=\frac{\partial Q}{\partial q}\frac{\partial P}{\partial p}-\frac{\partial Q}{\partial p}\frac{\partial P}{\partial q}=1$ on its domain. When generated by a type-2 function $F_2(q,P,t)$, we have $p=\frac{\partial F_2}{\partial q}$, $Q=\frac{\partial F_2}{\partial P}$, and new Hamiltonian $K(Q,P,t)=H+\frac{\partial F_2}{\partial t}$.</p>` },
    formalDefinitions: [
      { term: 'Poisson Bracket (1 DOF)', symbol: S`\{Q,P\}_{q,p}=\frac{\partial Q}{\partial q}\frac{\partial P}{\partial p}-\frac{\partial Q}{\partial p}\frac{\partial P}{\partial q}`, definition: S`Equals $+1$ for every canonical map in 1 DOF. In $n>1$ DOF, all brackets $\{Q_i,P_j\}=\delta_{ij}$ and $\{Q_i,Q_j\}=\{P_i,P_j\}=0$ are required.` },
      { term: 'Type-2 Generating Relations', symbol: S`p=\frac{\partial F_2}{\partial q},\;Q=\frac{\partial F_2}{\partial P},\;K=H+\frac{\partial F_2}{\partial t}`, definition: S`Constructs canonical transformations automatically when $\det[\partial^2 F_2/\partial q\partial P]\ne 0$ ensures local invertibility.` }
    ],
    stuckGuide: { html: S`<ol><li>Specify the domain where the coordinate map is smooth and bijective (watch for branch cuts or $q=0$ singularities).</li><li>Check $\{Q,P\}_{q,p}=1$ (or full Jacobian symplectic condition in $n>1$ DOF).</li><li>If time-dependent, derive $K=H+\partial F_2/\partial t$ instead of just substituting into $H$.</li><li>Express $K$ exclusively in the new variables $(Q,P,t)$ before applying Hamilton's equations.</li></ol>` },
    selfStudyGuide: {
      title: 'Canonical Transformations Study Notes',
      intro: 'Verify bracket preservation, invertibility domain, and explicit time terms together.',
      cards: [
        { title: 'Core Task', content: S`Test whether a phase-space map is canonical via $\{Q,P\}$, apply type-2 generating functions $F_2(q,P,t)$, and transform Hamiltonians cleanly.` },
        { title: 'Method', content: S`Compute $Q_q,Q_p,P_q,P_p$, verify $Q_qP_p-Q_pP_q=1$, invert to write $(q,p)$ in terms of $(Q,P)$, and form $K(Q,P,t)=H(q(Q,P),p(Q,P),t)+\partial F_2/\partial t$.` },
        { title: 'Contrasting / Limiting Case', content: S`For $Q=p$, $P=-q$, $\{Q,P\}=0-(1)(-1)=+1$: swapping position and momentum (with one minus sign) is canonical! Swapping without the minus sign ($Q=p, P=q$) gives $\{Q,P\}=-1$, failing canonicity.` },
        { title: 'When This Method Fails', content: S`In $n\ge 2$ DOF, $\det(J)=1$ alone is NOT sufficient to guarantee a map is canonical; all pairwise brackets must match. A chart like $Q=q^2/2, P=p/q$ breaks down at $q=0$ and loses the sign of $q$.` }
      ]
    },
    universityWalkthrough: {
      title: S`Why Time-Dependent Maps Add $\partial F_2/\partial t$ to $H$`,
      intro: 'Connect the transformed Hamiltonian directly to the variational action.',
      sections: [
        { title: 'Core Argument', content: S`Two Lagrangians yield identical equations of motion if they differ by a total time derivative: $p\dot q-H=P\dot Q-K+\frac{d\Phi}{dt}$. For type-2 generating function $F_2(q,P,t)$, setting $\Phi=F_2-QP$ cancels $P\dot Q$ and leaves $(p-\partial F_2/\partial q)\dot q+(Q-\partial F_2/\partial P)\dot P+(K-H-\partial F_2/\partial t)=0$.` },
        { title: 'Worked Transfer Chain', content: S`Consider $F_2(q,P,t)=(q-vt)P$, generating a Galilean boost to a frame moving at speed $v$: $p=P$, $Q=q-vt$, and $\partial F_2/\partial t=-vP$. For a free particle $H=p^2/(2m)$, the new Hamiltonian becomes $K=P^2/(2m)-vP=\frac{(P-mv)^2}{2m}-\frac12 mv^2$, yielding $\dot Q=P/m-v=\dot q-v$ exactly.` },
        { title: 'Check for Understanding', content: S`Dropping $\partial F_2/\partial t$ would give $K=P^2/(2m)$ and wrongly claim $\dot Q=P/m=\dot q$, contradicting $Q=q-vt$.` }
      ]
    },
    cliffhanger: {
      question: 'What special generating function transforms the Hamiltonian all the way to K = 0 so every trajectory becomes a pair of constants?',
      targetModuleId: 'landau-analytical-mechanics',
      targetTopicId: 'hamilton-jacobi-actions',
      label: 'Open Hamilton-Jacobi Theory'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`For the phase-space map $Q=p$, $P=q$ (swapping without a minus sign), what is $\{Q,P\}_{q,p}$, and is it canonical?`,
        options: [
          S`$\{Q,P\}=-1$, so it is NOT canonical (it reverses phase-space orientation).`,
          S`$\{Q,P\}=+1$, so it is canonical.`,
          S`$\{Q,P\}=0$, so it is singular.`,
          S`$\{Q,P\}=2$, so it doubles energy.`
        ],
        correctIndex: 0,
        hint: S`<p>Evaluate $Q_qP_p-Q_pP_q$ for $Q=p$ and $P=q$.</p>`,
        correctExplanation: S`$Q_q=0, Q_p=1, P_q=1, P_p=0$, giving $\{Q,P\}=0-(1)(1)=-1\ne +1$. To be canonical, write $Q=p, P=-q$.`,
        wrongExplanations: {
          1: S`Missing the minus sign flips the bracket sign to $-1$.`,
          2: S`The swap is invertible and has Jacobian determinant $-1$, not $0$.`,
          3: S`The bracket equals $-1$, independent of energy.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`For a scaled transformation $Q=aq$ and $P=bp$ to be canonical ($\{Q,P\}=1$), enter the required value of $b$ when $a=4$.`,
        accept: [0.25, '1/4'],
        tolerance: 1e-6,
        placeholder: 'e.g. 0.25 or 1/4',
        hint: S`<p>Compute $\{aq,bp\}=ab=1$.</p>`,
        explanation: S`$ab=1\implies b=1/4=0.25$.`,
        solution: S`$4b=1\implies b=1/4$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You generate a transformation from $F_2(q,P,t)=qP+cPt$ (with constant $c\ne 0$) and want the correct new Hamiltonian $K(Q,P,t)$.`,
        options: [
          S`Substitute $q=Q-ct$ and $p=P$ into $H$ and stop`,
          S`Substitute $(q,p)$ in terms of $(Q,P,t)$ into $H$ and add $\partial F_2/\partial t=cP$`,
          S`Add $\partial F_2/\partial q=P$ to $H$`,
          S`Subtract $\partial F_2/\partial P$ from $H$`
        ],
        correctIndex: 1,
        explanation: S`Explicit time dependence in $F_2$ shifts the Hamiltonian by $+\partial F_2/\partial t=+cP$ so Hamilton's equations stay exact.`,
        wrongExplanations: {
          0: S`Omitting $\partial F_2/\partial t$ produces $\dot Q=P/m$ instead of $P/m+c$.`,
          2: S`$\partial F_2/\partial q$ gives the old momentum $p$, not the Hamiltonian shift.`,
          3: S`$\partial F_2/\partial P$ gives the new coordinate $Q$, not the Hamiltonian shift.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Verify canonicity of the rescaling $Q=2q$ and $P=\tfrac12 p+3q$ by computing $\{Q,P\}_{q,p}$.`,
        steps: [
          { given: S`Compute $Q_q=2$ and $Q_p=0$.` },
          { prompt: S`Enter $P_p=\partial(\tfrac12 p+3q)/\partial p$.`, accept: [0.5, '1/2'], tolerance: 1e-6, placeholder: 'e.g. 0.5 or 1/2', explanation: S`$P_p=1/2$.`, wrongHint: S`Differentiate $\tfrac12 p+3q$ with respect to $p$ holding $q$ fixed.` },
          { prompt: S`Enter the Poisson bracket $\{Q,P\}=Q_qP_p-Q_pP_q$.`, accept: [1], tolerance: 1e-6, placeholder: 'Number', explanation: S`$2(1/2)-0(3)=1$, confirming the map is canonical (a shear plus area-preserving scaling).`, wrongHint: S`Compute $2\times(1/2)-0$.` }
        ],
        completionMessage: S`Verified: $\{Q,P\}=1$, so the map is canonical on all of $\mathbb R^2$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to transform a 1-DOF Hamiltonian $H(q,p,t)$ using a type-2 generating function $F_2(q,P,t)$.`,
        steps: [
          { content: S`Compute $p=\partial F_2/\partial q$ and $Q=\partial F_2/\partial P$, checking $\partial^2 F_2/\partial q\partial P\ne 0$.` },
          { content: S`Invert the relations to express old variables $(q,p)$ purely in terms of $(Q,P,t)$ on the valid domain.` },
          { content: S`Compute $K(Q,P,t)=H(q,p,t)+\partial F_2/\partial t$ with all old variables eliminated.` },
          { content: S`Cross-check by verifying $\{Q,P\}_{q,p}=1$ and comparing $\dot Q=\partial K/\partial P$ against direct differentiation.` }
        ],
        explanation: S`Always verify domain invertibility and include $\partial F_2/\partial t$ when time appears explicitly.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What condition makes a smooth invertible 1-DOF map $(q,p)\mapsto(Q,P)$ canonical?`, back: S`Its Poisson bracket satisfies $\{Q,P\}_{q,p}=Q_qP_p-Q_pP_q=1$ everywhere on its domain.` },
      { type: 'why', front: S`Why is $\det(J)=1$ insufficient in $n\ge 2$ degrees of freedom?`, back: S`Volume preservation does not preserve pairwise symplectic area forms; all $n(2n-1)$ fundamental brackets $\{Q_i,P_j\}=\delta_{ij}$ and $\{Q_i,Q_j\}=\{P_i,P_j\}=0$ are required.` },
      { type: 'how', front: S`How does the Hamiltonian transform under a time-dependent type-2 generator $F_2(q,P,t)$?`, back: S`$K(Q,P,t)=H(q(Q,P,t),p(Q,P,t),t)+\partial F_2/\partial t$.` }
    ]
  });

  applyEnrichment('landau-analytical-mechanics', 'hamilton-jacobi-actions', {
    hook: { html: S`<p>Solve a periodic harmonic oscillator with action-angle variables $(J,\theta)$: the entire phase-space ellipse collapses into a straight line $\theta(t)=\omega t+\theta_0$ at constant $J=E/\omega$. Try the same angle chart at zero energy ($E=0$): the ellipse shrinks to a single point and the angle $\theta$ becomes completely undefined. Action-angle coordinates shine on regular bound orbits and become singular at fixed points and separatrices.</p>` },
    definition: { html: S`<p>A Hamilton principal function $S(q,t)$ solves the first-order PDE $\frac{\partial S}{\partial t}+H\!\left(q,\frac{\partial S}{\partial q},t\right)=0$. For a periodic 1-DOF bound orbit of energy $E$, the action variable is $J=\frac{1}{2\pi}\oint p\,dq$ (units $\mathrm{J\,s}$, equal to enclosed phase-space area divided by $2\pi$), and when $H=H(J)$, the conjugate angle advances uniformly at $\dot\theta=\frac{\partial H}{\partial J}=\omega(J)$.</p>` },
    formalDefinitions: [
      { term: 'Hamilton-Jacobi Equation', symbol: S`\frac{\partial S}{\partial t}+H\!\left(q,\frac{\partial S}{\partial q},t\right)=0`, definition: S`Obtained by requiring a type-2 generating function $S(q,P,t)$ to send $K=H+\partial S/\partial t=0$, rendering all new coordinates and momenta constant.` },
      { term: 'Action-Angle Frequency', symbol: S`J=\frac{1}{2\pi}\oint p\,dq,\qquad \omega(J)=\frac{dH}{dJ}`, definition: S`Extracts the exact oscillation frequency $\omega=2\pi/T$ of any smooth periodic 1-DOF system directly from the phase-space area derivative, without solving for $q(t)$.` }
    ],
    stuckGuide: { html: S`<ol><li>For autonomous $H(q,p)=E$, separate time via $S(q,t)=W(q)-Et$ so $H(q,W'(q))=E$.</li><li>Solve for $p=W'(q)=\pm\sqrt{2m[E-U(q)]}$ between the two turning points.</li><li>Compute $J=\frac{1}{2\pi}\oint p\,dq$ (area enclosed by the phase-space orbit divided by $2\pi$).</li><li>Invert for $H(J)$ and differentiate $\omega(J)=dH/dJ$, checking units ($\mathrm{J/(J\cdot s)=rad/s}$).</li></ol>` },
    selfStudyGuide: {
      title: 'Hamilton-Jacobi and Action-Angle Study Notes',
      intro: 'Read enclosed phase-space area as an adiabatic invariant and its derivative as frequency.',
      cards: [
        { title: 'Core Task', content: S`Verify complete solutions $S(q,t;\alpha)$ of the Hamilton-Jacobi PDE, recover trajectories via $\beta=\partial S/\partial\alpha$, and compute $J(E)$ and $\omega(J)$ for periodic 1-DOF systems.` },
        { title: 'Method', content: S`For a harmonic oscillator ($H=p^2/(2m)+m\omega^2q^2/2$), compute the ellipse area $\pi a b=\pi\sqrt{2E/(m\omega^2)}\sqrt{2mE}=2\pi E/\omega$, divide by $2\pi$ to get $J=E/\omega$, so $H=\omega J$.` },
        { title: 'Contrasting / Limiting Case', content: S`For a harmonic oscillator, $\omega(J)=dH/dJ=\omega$ is strictly independent of $J$ (isochronous). For a nonlinear pendulum or box potential, $H(J)$ is nonlinear in $J$, so frequency depends on energy.` },
        { title: 'When This Method Fails', content: S`Action-angle variables fail on unbound scattering orbits (no closed loop), at equilibrium fixed points ($E=0$ where angle $\theta$ is undefined), and on separatrices (where period $T\to\infty$). Classical $J$ alone is not quantized without quantum rules.` }
      ]
    },
    universityWalkthrough: {
      title: 'Computing the Exact Frequency of a Particle in a 1D Box',
      intro: S`Find $T(E)$ solely from phase-space area without touching a differential equation.`,
      sections: [
        { title: 'Core Argument', content: S`A particle of mass $m$ bounces elastically between rigid walls at $q=0$ and $q=L$ with energy $E>0$. Its momentum is $+p_0=+\sqrt{2mE}$ going right and $-p_0$ going left, tracing a rectangle of width $L$ and height $2p_0$ in the $q$-$p$ plane.` },
        { title: 'Worked Transfer Chain', content: S`The action variable is $J=\frac{1}{2\pi}(2Lp_0)=\frac{L}{\pi}\sqrt{2mE}$. Inverting yields $H(J)=\frac{\pi^2 J^2}{2mL^2}$. Differentiating gives $\omega(J)=\frac{dH}{dJ}=\frac{\pi^2 J}{mL^2}=\frac{\pi}{L}\sqrt{\frac{2E}{m}}=\frac{\pi v}{L}$, matching $T=2\pi/\omega=2L/v$ (round-trip time!) identically.` },
        { title: 'Check for Understanding', content: S`Notice units: $J$ has units $\mathrm{m\cdot kg\,m/s=J\,s}$; $H(J)$ has units $\mathrm{J^2 s^2/(kg\,m^2)=J}$; and $dH/dJ$ has units $\mathrm{s}^{-1}$.` }
      ]
    },
    cliffhanger: {
      question: 'How does the classical action integral along a bound orbit turn directly into Bohr-Sommerfeld quantization inside the WKB approximation?',
      targetModuleId: 'landau-quantum-methods',
      targetTopicId: 'wkb-turning-points',
      label: 'Open WKB Turning Points'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`For a 1D periodic system with $H(J)=c J^2$ ($c>0$), how does the oscillation frequency $\omega=dH/dJ$ depend on the action $J$?`,
        options: [
          S`$\omega=2cJ$, growing linearly with $J$ (and proportional to $\sqrt{E}$).`,
          S`$\omega=c$, strictly independent of energy.`,
          S`$\omega=\frac13 cJ^3$.`,
          S`$\omega=0$ for all $J>0$.`
        ],
        correctIndex: 0,
        hint: S`<p>Differentiate $H(J)=cJ^2$ with respect to $J$.</p>`,
        correctExplanation: S`$\omega=\partial H/\partial J=2cJ$. Only linear $H(J)=\omega_0 J$, as for the harmonic oscillator, gives a frequency that does not depend on energy.`,
        wrongExplanations: {
          1: S`Constant frequency requires linear $H(J)=cJ$, not quadratic $cJ^2$.`,
          2: S`That integrates $H(J)$ rather than differentiating it.`,
          3: S`The derivative $2cJ$ is strictly positive for all $J>0$.`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`A free particle ($m=2\,\mathrm{kg}$, $p_0=8\,\mathrm{kg\,m/s}$) has principal function $S(q,t;p_0)=p_0q-\frac{p_0^2}{2m}t$. With $\beta=\partial S/\partial p_0=3\,\mathrm m$, enter its position $q$ in meters at $t=2\,\mathrm s$.`,
        accept: [11],
        tolerance: 0,
        placeholder: 'Enter a number',
        hint: S`<p>Compute $\beta=q-\frac{p_0}{m}t$, then solve for $q$.</p>`,
        explanation: S`$q(t)=\beta+\frac{p_0}{m}t=3+\frac{8}{2}(2)=3+8=11\,\mathrm m$.`,
        solution: S`$q(2)=3+4(2)=11\,\mathrm m$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`You know the phase-space area $A(E)=\oint p\,dq$ enclosed by a smooth bound 1-DOF orbit as a function of energy $E$, and you want its exact oscillation period $T(E)$.`,
        options: [
          S`Divide $A(E)$ by $2\pi$ to get $J(E)$, invert or use $T=2\pi/(dH/dJ)=dA/dE$`,
          S`Divide $E$ by $A(E)$`,
          S`Assume $T=2\pi\sqrt{m/k}$ regardless of the potential shape`,
          S`Set $J=0$ because the loop is closed`
        ],
        correctIndex: 0,
        explanation: S`By the inverse-function rule, $T=2\pi/\omega=2\pi(dJ/dE)=dA/dE$ gives the exact period of any smooth closed 1-DOF orbit directly.`,
        wrongExplanations: {
          1: S`Units of $E/A$ are $\mathrm{s}^{-1}$, giving an order-of-magnitude rate rather than the period $T$.`,
          2: S`That holds exclusively for harmonic oscillators.`,
          3: S`The area enclosed by a positive-energy orbit is strictly positive.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Verify the Hamilton-Jacobi equation for a free particle $S(q,t)=p_0q-\frac{p_0^2}{2m}t$ with $m=2$, $p_0=6$.`,
        steps: [
          { given: S`Momentum: $p=\partial S/\partial q=p_0=6$.` },
          { prompt: S`Enter the Hamiltonian value $H(q,p)=\frac{p^2}{2m}$.`, accept: [9], tolerance: 0, placeholder: 'Number', explanation: S`$H=\frac{6^2}{2(2)}=\frac{36}{4}=9$.`, wrongHint: S`Compute $6^2 / 4$.` },
          { prompt: S`Enter $\partial S/\partial t=-\frac{p_0^2}{2m}$ to verify $\partial S/\partial t+H=0$.`, accept: [-9], tolerance: 0, placeholder: 'Signed number', explanation: S`$\partial S/\partial t=-9$, so $-9+9=0$ identically.`, wrongHint: S`Negate $p_0^2/(2m)$.` }
        ],
        completionMessage: S`Hamilton-Jacobi equation satisfied identically: $-9+9=0$.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to find the exact frequency $\omega(J)$ of a bound 1-DOF conservative system via action-angle variables.`,
        steps: [
          { content: S`Express momentum $p(q,E)=\pm\sqrt{2m[E-U(q)]}$ between the two turning points where $U(q)=E$.` },
          { content: S`Evaluate the action integral $J(E)=\frac{1}{2\pi}\oint p\,dq$ (enclosed phase-space area divided by $2\pi$).` },
          { content: S`Invert $J(E)$ to express the Hamiltonian $H(J)$ solely as a function of $J$.` },
          { content: S`Differentiate $\omega(J)=dH/dJ$ and verify units ($\mathrm{rad/s}$) and the small-energy harmonic limit.` }
        ],
        explanation: S`Action measures enclosed area; differentiating $H(J)$ yields the exact orbital frequency.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What is the action variable $J$ for a periodic 1-DOF orbit?`, back: S`$J=\frac{1}{2\pi}\oint p\,dq$, the enclosed phase-space area divided by $2\pi$ (units $\mathrm{J\,s}$).` },
      { type: 'why', front: S`Why are action-angle coordinates singular at a harmonic oscillator's equilibrium $E=0$?`, back: S`At $E=0$, the phase-space ellipse collapses to a single point ($J=0$), leaving the angle coordinate $\theta$ undefined.` },
      { type: 'how', front: S`How do you recover the trajectory $q(t)$ from a complete Hamilton-Jacobi solution $S(q,t;\alpha)$?`, back: S`Differentiate with respect to the constant parameter $\alpha$, set $\partial S/\partial\alpha=\beta$ (a second constant), and solve algebraically for $q(t)$.` }
    ]
  });

  applyEnrichment('landau-analytical-mechanics', 'central-force-scattering', {
    hook: { html: S`<p>Compute the total cross section $\sigma_{\rm tot}=\int (d\sigma/d\Omega)\,d\Omega$ for unshielded classical Rutherford scattering ($V(r)=\kappa/r$). Because $d\sigma/d\Omega\propto \sin^{-4}(\chi/2)$ diverges violently as $\chi\to 0$, the integral over all angles equals $+\infty$! An ideal $1/r$ force has infinite range, so every passing particle (no matter how huge its impact parameter $b$) gets deflected slightly.</p>` },
    definition: { html: S`<p>For a two-body central potential $V(r)$ in relative coordinates with reduced mass $\mu=\frac{m_1m_2}{m_1+m_2}$, incident relative energy $E=\tfrac12\mu v^2>0$, and impact parameter $b>0$, the differential cross section maps beam ring area to solid angle: $\frac{d\sigma}{d\Omega}=\frac{b}{\sin\chi}\left|\frac{db}{d\chi}\right|$ (units $\mathrm{m^2/sr}$). For repulsive $V(r)=\kappa/r$ ($\kappa>0$), $\tan(\chi/2)=\frac{\kappa}{2Eb}$ and $\frac{d\sigma}{d\Omega}=\frac{\kappa^2}{16E^2\sin^4(\chi/2)}$.</p>` },
    formalDefinitions: [
      { term: 'Differential Cross Section', symbol: S`\frac{d\sigma}{d\Omega}=\frac{b}{\sin\chi}\left|\frac{db}{d\chi}\right|`, definition: S`Assumes an azimuthally symmetric, uniform incident beam and monotonic $b(\chi)$ mapping (sum over branches if multiple $b$ scatter to the same $\chi$).` },
      { term: 'Rutherford Deflection & Cross Section', symbol: S`\tan\frac{\chi}{2}=\frac{\kappa}{2Eb},\quad \frac{d\sigma}{d\Omega}=\frac{\kappa^2}{16E^2\sin^4(\chi/2)}`, definition: S`Exact classical result for unshielded repulsive $V(r)=\kappa/r$ ($\kappa>0$, $0<\chi<\pi$). Diverges as $\chi\to 0$ (long-range tail).` }
    ],
    stuckGuide: { html: S`<ol><li>Reduce a two-body interaction to one effective particle with reduced mass $\mu=m_1m_2/(m_1+m_2)$.</li><li>Check the sign of $\kappa$ (repulsive $\kappa>0$) and the physical range $0<\chi<\pi$ for deflection angle $\chi$.</li><li>Compute $b(\chi)$ and its absolute derivative $|db/d\chi|$ before dividing by $\sin\chi$.</li><li>Keep $d\sigma/d\Omega$ (area per steradian) distinct from total cross section $\sigma_{\rm tot}=\int (d\sigma/d\Omega)\sin\chi\,d\chi\,d\phi$.</li></ol>` },
    selfStudyGuide: {
      title: 'Central-Force Scattering Study Notes',
      intro: 'Translate individual impact parameters into beam-level angular distributions via the area Jacobian.',
      cards: [
        { title: 'Core Task', content: S`Compute deflection angles $\chi(b,E)$, invert to $b(\chi)$, evaluate $d\sigma/d\Omega$ via the Jacobian, and diagnose the forward divergence as $\chi\to 0$.` },
        { title: 'Method', content: S`Use $\frac{d\sigma}{d\Omega}=\frac{b}{\sin\chi}\left|\frac{db}{d\chi}\right|$. For Rutherford scattering, check scaling: doubling energy $E$ cuts $d\sigma/d\Omega$ by $4\times$; doubling $\kappa$ multiplies it by $4\times$.` },
        { title: 'Contrasting / Limiting Case', content: S`For a hard sphere of radius $R$ ($b=R\cos(\chi/2)$), $d\sigma/d\Omega=R^2/4$ is strictly isotropic and integrates to the finite geometric area $\sigma_{\rm tot}=\pi R^2$.` },
        { title: 'When This Method Fails', content: S`Integrating unshielded Rutherford $d\sigma/d\Omega$ down to $\chi=0$ diverges ($\sigma_{\rm tot}=\infty$); real systems have screening or angular cutoffs. When quantum wavelength $\lambda\sim d$, classical trajectories break down.` }
      ]
    },
    universityWalkthrough: {
      title: S`Deriving Rutherford $1/\sin^4(\chi/2)$ from Impact Parameter`,
      intro: S`Verify every factor of $2$ and the exact power of $\sin(\chi/2)$ directly.`,
      sections: [
        { title: 'Core Argument', content: S`Particles entering the ring $[b,b+db]$ carry area $d\sigma=2\pi b\,|db|$ and exit into the solid-angle cone $d\Omega=2\pi\sin\chi\,d\chi$. Taking the ratio cancels $2\pi$ and leaves $\frac{d\sigma}{d\Omega}=\frac{b}{\sin\chi}\left|\frac{db}{d\chi}\right|$.` },
        { title: 'Worked Transfer Chain', content: S`From $\tan(\chi/2)=\frac{\kappa}{2Eb}$, we invert to $b=\frac{\kappa}{2E}\cot(\chi/2)$. Differentiating gives $\left|\frac{db}{d\chi}\right|=\frac{\kappa}{4E\sin^2(\chi/2)}$. Using $\sin\chi=2\sin(\chi/2)\cos(\chi/2)$ gives $\frac{d\sigma}{d\Omega}=\frac{(\kappa/2E)[\cos(\chi/2)/\sin(\chi/2)]}{2\sin(\chi/2)\cos(\chi/2)}\cdot\frac{\kappa}{4E\sin^2(\chi/2)}=\frac{\kappa^2}{16E^2\sin^4(\chi/2)}$.` },
        { title: 'Check for Understanding', content: S`Check backward scattering ($\chi=\pi$, head-on $b=0$): $\sin^4(\pi/2)=1$, giving the minimum nonzero cross section $\frac{\kappa^2}{16E^2}$ (units: energy$^2\cdot$length$^2$/energy$^2=$ length$^2$/sr).` }
      ]
    },
    cliffhanger: {
      question: 'When quantum waves replace definite classical trajectories and impact parameters, how does a scattering amplitude determine the angular cross section?',
      targetModuleId: 'landau-advanced-quantum',
      targetTopicId: 'scattering-cross-sections',
      label: 'Open Quantum Scattering'
    },
    addExercises: [
      {
        difficulty: 'hard',
        question: S`Why does the total cross section $\sigma_{\rm tot}=\int \frac{d\sigma}{d\Omega}\,d\Omega$ diverge for unshielded classical Rutherford scattering $V(r)=\kappa/r$?`,
        options: [
          S`Because the $1/r$ force has infinite range, causing arbitrarily large impact parameters $b\to\infty$ to deflect slightly into $\chi\to 0$, where $d\sigma/d\Omega\propto \sin^{-4}(\chi/2)$ is non-integrable.`,
          S`Because the backward scattering cross section at $\chi=\pi$ equals infinity.`,
          S`Because the reduced mass $\mu$ becomes negative as $b\to\infty$.`,
          S`Because solid angle $\int d\Omega=4\pi$ is infinite.`
        ],
        correctIndex: 0,
        hint: S`<p>Examine the integrand $\sin^{-4}(\chi/2)\sin\chi\,d\chi\sim \chi^{-3}\,d\chi$ near $\chi=0^+$.</p>`,
        correctExplanation: S`Every finite-range interaction yields finite $\sigma_{\rm tot}$; the unshielded $1/r$ tail deflects particles at all $b$, causing a non-integrable $\chi^{-3}$ divergence at small angle.`,
        wrongExplanations: {
          1: S`At $\chi=\pi$, $\sin^4(\pi/2)=1$, giving the finite minimum value $\kappa^2/(16E^2)$.`,
          2: S`Reduced mass is a fixed positive constant independent of $b$.`,
          3: S`The total solid angle of a sphere is finite ($4\pi$ steradians).`
        }
      }
    ],
    addFreeResponse: [
      {
        difficulty: 'medium',
        question: S`In Rutherford scattering at fixed $\kappa$ and fixed angle $\chi$, if the incident relative energy $E$ triples ($E\to 3E$), enter the ratio of the new $d\sigma/d\Omega$ to the old value.`,
        accept: ['1/9'],
        tolerance: 1e-6,
        placeholder: 'e.g. 1/9',
        hint: S`<p>Check the power of $E$ in $\frac{\kappa^2}{16E^2\sin^4(\chi/2)}$.</p>`,
        explanation: S`$d\sigma/d\Omega\propto E^{-2}$, so tripling $E$ multiplies $d\sigma/d\Omega$ by $1/3^2=1/9$.`,
        solution: S`$(3E)^{-2}/E^{-2}=1/9$.`
      }
    ],
    strategySelect: [
      {
        difficulty: 'medium',
        scenario: S`Two bodies of equal mass $m_1=m_2=m$ scatter off each other via a central repulsive potential $V(r)=\kappa/r$, and you want to apply the one-body deflection formula $\tan(\chi/2)=\kappa/(2Eb)$.`,
        options: [
          S`Use the reduced mass $\mu=m/2$ and relative center-of-mass energy $E=\tfrac12\mu v_{\rm rel}^2$ in the formula`,
          S`Substitute $m_1+m_2=2m$ as the effective mass`,
          S`Keep the lab-frame kinetic energy of the projectile unchanged`,
          S`Ignore the target's recoil even though $m_1=m_2$`
        ],
        correctIndex: 0,
        explanation: S`The exact two-body central problem reduces to a fixed-center one-body problem with reduced mass $\mu=m_1m_2/(m_1+m_2)=m/2$ and relative energy $E$.`,
        wrongExplanations: {
          1: S`Total mass $m_1+m_2$ governs center-of-mass translation, not relative scattering.`,
          2: S`Lab-frame energy includes center-of-mass kinetic energy, which does not participate in scattering.`,
          3: S`Equal masses recoil strongly; ignoring recoil fails except when $m_2\gg m_1$.`
        }
      }
    ],
    fadedExamples: [
      {
        difficulty: 'medium',
        problem: S`Evaluate $d\sigma/d\Omega$ at $\chi=\pi$ (backward scattering) for repulsive Rutherford scattering with $\kappa=8$ and $E=2$ (consistent units).`,
        steps: [
          { given: S`Formula: $\frac{d\sigma}{d\Omega}=\frac{\kappa^2}{16E^2\sin^4(\chi/2)}$.` },
          { prompt: S`Enter $\sin^4(\pi/2)$.`, accept: [1], tolerance: 0, placeholder: 'Number', explanation: S`$\sin(\pi/2)=1$, so $1^4=1$.`, wrongHint: S`Evaluate $\sin(\pi/2)$ first.` },
          { prompt: S`Enter $\frac{d\sigma}{d\Omega}$ at $\chi=\pi$ (in square-length units per steradian).`, accept: [1], tolerance: 1e-6, placeholder: 'Number', explanation: S`$\frac{8^2}{16(2^2)(1)}=\frac{64}{64}=1$.`, wrongHint: S`Compute $64/(16\times 4)$.` }
        ],
        completionMessage: S`Verified: backward differential cross section equals $1$ square-length unit per steradian.`
      }
    ],
    stepBuilder: [
      {
        difficulty: 'medium',
        question: S`Order the steps to derive a differential cross section $d\sigma/d\Omega$ from a known scattering relation $\chi(b,E)$.`,
        steps: [
          { content: S`Reduce the two-body problem to relative coordinates with reduced mass $\mu=m_1m_2/(m_1+m_2)$ and relative energy $E$.` },
          { content: S`Invert the deflection relation to obtain impact parameter $b(\chi)$ on $0<\chi<\pi$.` },
          { content: S`Compute the derivative magnitude $|db/d\chi|$ and form $\frac{d\sigma}{d\Omega}=\frac{b}{\sin\chi}\left|\frac{db}{d\chi}\right|$.` },
          { content: S`Verify units (area/sr), check scaling with $E$, and note any small-angle divergence.` }
        ],
        explanation: S`Always track the Jacobian from beam ring area $2\pi b\,|db|$ to solid angle $2\pi\sin\chi\,d\chi$.`
      }
    ],
    flashCards: [
      { type: 'define', front: S`What are the dimensions of differential cross section $d\sigma/d\Omega$?`, back: S`Area per unit solid angle ($\mathrm{m^2/sr}$).` },
      { type: 'why', front: S`Why does the formula $\frac{d\sigma}{d\Omega}=\frac{b}{\sin\chi}\left|\frac{db}{d\chi}\right|$ carry absolute-value bars?`, back: S`Because for typical repulsive potentials, increasing $b$ decreases $\chi$ (so $db/d\chi<0$), while cross section is nonnegative.` },
      { type: 'how', front: S`How do you convert a two-body scattering problem to a fixed-center problem?`, back: S`Switch to center-of-mass relative coordinate $\mathbf r=\mathbf r_1-\mathbf r_2$ using reduced mass $\mu=m_1m_2/(m_1+m_2)$.` }
    ]
  });

})();
