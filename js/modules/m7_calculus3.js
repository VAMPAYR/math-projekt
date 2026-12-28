/* ============================================================
   MODULE 7: Calculus 3 (Multivariable Calculus)
   Vectors, Partial Derivatives, Multiple Integrals
   ============================================================ */
(function() {
  if (!window.MATH_MODULES) window.MATH_MODULES = [];
  const WHY = (title, body) => `<div class="why-box"><div class="why-box-header" onclick="MathEngine.toggleWhyBox(this)">${title}</div><div class="why-box-body">${body}</div></div>`;
  window.MATH_MODULES.push({
    id: 'calculus-3',
    order: 12,
    title: 'Calculus 3A: Vectors, Partials, and Multiple Integrals',
    description: 'Study vectors, partial derivatives, and multiple integrals, building on Calculus 2B: Series, Applications, and Differential Equations.',
    topics: [
      {
        id: 'vectors',
        title: 'Vectors and Vector Operations',
        description: 'Vectors in $\\mathbb{R}^2$ and $\\mathbb{R}^3$, component operations, dot products, cross products, and projections.',
        prereqRecap: [
          { term: 'Coordinate Plane', definition: 'Points $(x, y)$ in 2D. In 3D: $(x, y, z)$.' },
          { term: 'Pythagorean Theorem', definition: '$a^2 + b^2 = c^2$. Distance in any dimension extends from this.' },
          { term: 'Trigonometry', definition: '$\\cos\\theta$ and $\\sin\\theta$ decompose a magnitude into horizontal and vertical components.' }
        ],
        whyExists: { html: `
          <p><strong>Role of vectors.</strong> Physical quantities such as force, velocity, and displacement carry both magnitude and direction. A vector $\\vec{v} = \\langle v_1, v_2, v_3 \\rangle$ represents both attributes through its coordinate components and its length $\\|\\vec{v}\\|$.</p>
          <p><strong>Component form.</strong> Writing a vector by its coordinate components decomposes it along the coordinate axes, reducing vector addition and scalar multiplication to independent arithmetic on each coordinate.</p>
          <p><strong>Applications.</strong> Force analysis in mechanics, velocity composition in navigation, three-dimensional transformations in computer graphics, and feature representations in machine learning all use vector operations.</p>
          ${WHY('Scalar dot product vs. vector cross product', '<p>The <strong>dot product</strong> $\\vec{u} \\cdot \\vec{v} = \\|\\vec{u}\\|\\|\\vec{v}\\|\\cos\\theta$ returns a scalar measuring alignment between two vectors, equaling zero when they are perpendicular. The <strong>cross product</strong> $\\vec{u} \\times \\vec{v}$ in $\\mathbb{R}^3$ specifies both a direction perpendicular to $\\vec{u}$ and $\\vec{v}$ and a magnitude $\\|\\vec{u}\\|\\|\\vec{v}\\|\\sin\\theta$ equal to the area of the spanned parallelogram, so its output is a vector.</p>')}
        ` },
        hook: { html: `
          <div class="callout callout-puzzle"><h4>Example: Velocity Composition</h4>
          <p>A swimmer moves across a river at $3$ m/s perpendicular to a current flowing at $4$ m/s.</p>
          <p>Because velocities add as <strong>vectors</strong>, the resultant velocity is $\\langle 3, 4 \\rangle$ m/s, giving a resultant speed of $\\sqrt{3^2 + 4^2} = 5$ m/s at an angle $\\theta = \\arctan\\left(\\frac{4}{3}\\right) \\approx 53°$ downstream.</p></div>` },
        formalDefinitions: [
      { term: 'Vector', symbol: '$\\vec{v} = \\langle v_1, v_2, \\ldots, v_n \\rangle$', definition: 'An ordered $n$-tuple of real numbers. Has both magnitude ($|\\vec{v}| = \\sqrt{v_1^2 + \\cdots + v_n^2}$) and direction. Elements of the vector space $\\mathbb{R}^n$.' },
      { term: 'Dot Product', symbol: '$\\vec{a} \\cdot \\vec{b} = \\sum a_ib_i = |\\vec{a}||\\vec{b}|\\cos\\theta$', definition: 'Returns a scalar. Equal to zero if and only if the vectors are orthogonal (perpendicular). Used to compute projections and angles.' },
      { term: 'Cross Product', symbol: '$\\vec{a} \\times \\vec{b}$', definition: 'Defined in $\\mathbb{R}^3$ only. Returns a vector perpendicular to both $\\vec{a}$ and $\\vec{b}$. Magnitude: $|\\vec{a}||\\vec{b}|\\sin\\theta$ (area of parallelogram). Anti-commutative: $\\vec{a} \\times \\vec{b} = -(\\vec{b} \\times \\vec{a})$.' }
    ],
    mathGrammar: [
      { question: 'What is a vector and how is it different from a number?', answer: 'A scalar specifies magnitude alone, such as 5 kilograms, whereas a vector specifies both magnitude and direction, such as 5 meters east. In coordinates, $\\vec{v} = \\langle 3, 4 \\rangle$ denotes a displacement of 3 units right and 4 units up, with the overhead arrow marking $\\vec{v}$ as a vector.' },
      { question: 'Why does the dot product give a number, not a vector?', answer: '$\\vec{a} \\cdot \\vec{b} = a_1b_1 + a_2b_2$ adds up products of matching components. This sum is a single number. It measures how much two vectors point in the same direction. If perpendicular, the dot product is zero.' },
      { question: 'When do I use dot product vs cross product?', answer: '<strong>Dot product</strong>: when you need an angle, a projection, or a number (e.g., work = force dot displacement). <strong>Cross product</strong>: when you need a vector perpendicular to two others (e.g., torque, surface normals). Dot gives a scalar; cross gives a vector.' }
    ],
    concept: { html: `
          <h4>Start with two walks</h4>
          <p>Walk $3$ blocks east and $4$ blocks north. You end $5$ blocks from the start in a straight line, in one definite direction. Write the walk as $\\langle 3, 4 \\rangle$, one number per axis. Now add a second walk, $\\langle 2, -1 \\rangle$. The east parts add and the north parts add, so the total is $\\langle 5, 3 \\rangle$. You end at the same place whichever walk comes first.</p>
          <p>The total has length $\\sqrt{5^2 + 3^2} \\approx 5.83$ blocks. The separate lengths add to $5 + \\sqrt{5} \\approx 7.24$. Lengths add only when the two walks point the same way.</p>

<div class="math-diagram">
<svg viewBox="0 0 460 250" width="460" height="250" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="vector-addition-title vector-addition-desc">
  <title id="vector-addition-title">Vector components and tip-to-tail addition</title>
  <desc id="vector-addition-desc">Vectors v and w start at the origin. A dashed copy of w starts at the tip of v. The orange resultant v plus w runs from the origin to the tip of that copy.</desc>
  <defs>
    <marker id="vector-v-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 Z" fill="#3b82f6"/></marker>
    <marker id="vector-w-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 Z" fill="#8b5cf6"/></marker>
    <marker id="vector-sum-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 Z" fill="#f59e0b"/></marker>
  </defs>
  <line x1="30" y1="200" x2="440" y2="200" stroke="#94a3b8" stroke-width="1"/>
  <line x1="80" y1="20" x2="80" y2="230" stroke="#94a3b8" stroke-width="1"/>
  <line data-vector="v" x1="80" y1="200" x2="220" y2="100" stroke="#3b82f6" stroke-width="2.5" marker-end="url(#vector-v-arrow)"/>
  <text x="155" y="135" fill="#3b82f6" font-size="12" font-family="Inter,sans-serif" transform="rotate(-35 155 135)">v = &lt;a, b&gt;</text>
  <line x1="80" y1="200" x2="220" y2="200" stroke="#10b981" stroke-width="1" stroke-dasharray="4,3"/>
  <line x1="220" y1="200" x2="220" y2="100" stroke="#ef4444" stroke-width="1" stroke-dasharray="4,3"/>
  <text x="150" y="215" fill="#10b981" font-size="11" text-anchor="middle" font-family="Inter,sans-serif">a (x-component)</text>
  <text x="235" y="155" fill="#ef4444" font-size="11" font-family="Inter,sans-serif">b (y-component)</text>
  <line data-vector="w" x1="80" y1="200" x2="280" y2="160" stroke="#8b5cf6" stroke-width="2" marker-end="url(#vector-w-arrow)"/>
  <text x="195" y="195" fill="#8b5cf6" font-size="10" font-family="Inter,sans-serif">w</text>
  <line data-vector="translated-w" x1="220" y1="100" x2="420" y2="60" stroke="#8b5cf6" stroke-width="1.5" stroke-dasharray="4,3" marker-end="url(#vector-w-arrow)"/>
  <text x="320" y="68" fill="#8b5cf6" font-size="11" font-family="Inter,sans-serif">w (translated)</text>
  <line data-vector="sum" x1="80" y1="200" x2="420" y2="60" stroke="#f59e0b" stroke-width="2.5" marker-end="url(#vector-sum-arrow)"/>
  <text x="315" y="122" fill="#f59e0b" font-size="12" font-family="Inter,sans-serif">v + w</text>
  <circle cx="80" cy="200" r="3" fill="#e2e8f0"/>
  <text x="65" y="217" fill="#94a3b8" font-size="11" font-family="Inter,sans-serif">O</text>
  <text x="255" y="25" fill="#e2e8f0" font-size="12" text-anchor="middle" font-family="Inter,sans-serif">Vector addition: tip-to-tail</text>
</svg>
</div>
<p class="math-diagram-label">Vectors: components (a, b), magnitude, and tip-to-tail addition</p>

          <p>A <strong>vector</strong> $\\vec{v} = \\langle v_1, v_2, v_3 \\rangle$ has components along each axis. Its <strong>magnitude</strong> is $\\|\\vec{v}\\| = \\sqrt{v_1^2 + v_2^2 + v_3^2}$.</p>
          <div class="callout callout-key"><h4>Vector Operations</h4>
          <ul>
            <li><strong>Addition:</strong> $\\vec{u} + \\vec{v} = \\langle u_1+v_1, u_2+v_2, u_3+v_3 \\rangle$</li>
            <li><strong>Scalar multiplication:</strong> $c\\vec{v} = \\langle cv_1, cv_2, cv_3 \\rangle$</li>
            <li><strong>Dot product:</strong> $\\vec{u} \\cdot \\vec{v} = u_1v_1 + u_2v_2 + u_3v_3 = \\|\\vec{u}\\|\\|\\vec{v}\\|\\cos\\theta$</li>
            <li><strong>Cross product:</strong> $\\vec{u} \\times \\vec{v} = \\langle u_2v_3-u_3v_2,\\; u_3v_1-u_1v_3,\\; u_1v_2-u_2v_1 \\rangle$</li>
          </ul></div>
          <h4>What the dot product measures</h4>
          <p>You pull a sled $6$ m along level ground with a force of $50$ N. The rope makes a $60°$ angle with the ground. Only the part of the pull along the motion does work: $50\\cos 60° = 25$ N, so the work is $25 \\cdot 6 = 150$ J. Components give the same number: $\\langle 25, 43.3 \\rangle \\cdot \\langle 6, 0 \\rangle = 150$.</p>
          <p>The two formulas always agree, and the law of cosines shows why. The vectors $\\vec{u}$, $\\vec{v}$, and $\\vec{u} - \\vec{v}$ form a triangle, so $\\|\\vec{u} - \\vec{v}\\|^2 = \\|\\vec{u}\\|^2 + \\|\\vec{v}\\|^2 - 2\\|\\vec{u}\\|\\|\\vec{v}\\|\\cos\\theta$. Expand the left side in components. The squares cancel, and $\\vec{u} \\cdot \\vec{v} = \\|\\vec{u}\\|\\|\\vec{v}\\|\\cos\\theta$ remains. The result is a number. For nonzero vectors it is positive for an acute angle, zero for a right angle, and negative for an obtuse angle.</p>
          <h4>What the cross product measures</h4>
          <p>Lay $\\langle 2, 0, 0 \\rangle$ and $\\langle 1, 3, 0 \\rangle$ on the floor. They span a parallelogram with base $2$ and height $3$, so its area is $6$. Their cross product is $\\langle 0, 0, 6 \\rangle$. Its length is that area, $\\|\\vec{u}\\|\\|\\vec{v}\\|\\sin\\theta$. Its direction is straight up, perpendicular to both.</p>
          <p>The right-hand rule chooses up over down. Point your fingers along $\\vec{u}$ and curl them toward $\\vec{v}$. Your thumb gives the direction. Swap the factors and the arrow flips. This product belongs to three dimensions, while the dot product works in any number of them.</p>` },
        definition: { html: `
          <p><strong>Unit Vector:</strong> $\\hat{v} = \\frac{\\vec{v}}{\\|\\vec{v}\\|}$ (magnitude 1, same direction).</p>
          <p><strong>Projection of $\\vec{u}$ onto $\\vec{v}$:</strong></p>
          <div class="math-block">$$\\text{proj}_{\\vec{v}}\\vec{u} = \\frac{\\vec{u} \\cdot \\vec{v}}{\\|\\vec{v}\\|^2}\\vec{v}$$</div>
          <p><strong>Geometric meaning:</strong> This vector is the component of $\\vec{u}$ parallel to $\\vec{v}$, obtained by dropping a perpendicular from the tip of $\\vec{u}$ onto the line spanned by $\\vec{v}$.</p>` },
        examples: [{
          title: 'Computing a Cross Product',
          problem: 'Find $\\vec{u} \\times \\vec{v}$ where $\\vec{u} = \\langle 1, 2, 3 \\rangle$ and $\\vec{v} = \\langle 4, 5, 6 \\rangle$.',
          steps: [
            { title: 'Apply the formula', content: '$\\vec{u} \\times \\vec{v} = \\langle (2)(6)-(3)(5),\\; (3)(4)-(1)(6),\\; (1)(5)-(2)(4) \\rangle$', why: 'Each component uses the "other two" components in a specific pattern.' },
            { title: 'Compute', content: '$= \\langle 12-15,\\; 12-6,\\; 5-8 \\rangle = \\langle -3, 6, -3 \\rangle$', why: 'Arithmetic.' },
            { title: 'Verify perpendicularity', content: '$\\vec{u} \\cdot (\\vec{u} \\times \\vec{v}) = (1)(-3)+(2)(6)+(3)(-3) = -3+12-9 = 0$ ', why: 'The cross product is always perpendicular to both input vectors.' }
          ]
        }],
        flashCards: [
      { type: 'define', front: 'What is a vector?', back: 'A quantity with both magnitude and direction, written in component form as $\\langle a, b \\rangle$ in $\\mathbb{R}^2$ or $\\langle a, b, c \\rangle$ in $\\mathbb{R}^3$.' },
      { type: 'why', front: 'Why vectors instead of numbers?', back: 'Velocity, force, wind all have direction. A single number (scalar) cannot capture which way.' },
      { type: 'how', front: 'How does the dot product work?', back: '$\\mathbf{a} \\cdot \\mathbf{b} = |\\mathbf{a}||\\mathbf{b}|\\cos \\theta = a_1b_1+a_2b_2$. Measures alignment. Zero means perpendicular.' }
    ],
    exercises: [{
          difficulty: 'easy',
          question: 'What is $\\langle 1, 2 \\rangle \\cdot \\langle 3, 4 \\rangle$?',
          options: ['$\\langle 3, 8 \\rangle$', '$11$', '$7$', '$5$'],
          correctIndex: 1,
          hint: '<p>Dot product: multiply corresponding components and add.</p>',
          correctExplanation: '$1 \\cdot 3 + 2 \\cdot 4 = 3 + 8 = 11$.',
          wrongExplanations: { 0: 'That is component-wise multiplication, not dot product.', 2: 'Add the products of components: $3+8=11$.', 3: 'That is $\\|\\langle 3,4\\rangle\\|$.' }
        },
        {
          difficulty: 'easy',
          question: 'The magnitude of $\\langle 3, 4 \\rangle$ is:',
          options: ['$7$', '$5$', '$25$', '$\\sqrt{7}$'],
          correctIndex: 1,
          hint: '<p>$\\|\\vec{v}\\| = \\sqrt{v_1^2 + v_2^2}$.</p>',
          correctExplanation: '$\\sqrt{9 + 16} = \\sqrt{25} = 5$.',
          wrongExplanations: { 0: '$3+4=7$ but magnitude uses square root of sum of squares.', 2: '$25$ is $\\|\\vec{v}\\|^2$, not $\\|\\vec{v}\\|$.', 3: '$\\sqrt{7}$ comes from $3+4$. Use $\\sqrt{9+16}$.' }
        },
        {
          difficulty: 'medium',
          question: 'Two vectors are perpendicular when their dot product equals:',
          options: ['$1$', '$-1$', '$0$', 'their magnitudes'],
          correctIndex: 2,
          hint: '<p>$\\vec{u} \\cdot \\vec{v} = \\|\\vec{u}\\|\\|\\vec{v}\\|\\cos\\theta$.</p>',
          correctExplanation: 'Perpendicular means $\\theta = 90°$, so $\\cos 90° = 0$.',
          wrongExplanations: { 0: '$1 = \\cos 0°$ (parallel, same direction).', 1: '$-1 = \\cos 180°$ (antiparallel).', 3: 'Magnitudes are factors, not the product itself.' }
        },
        {
          difficulty: 'hard',
          question: 'The area of the parallelogram spanned by $\\langle 1,0,0 \\rangle$ and $\\langle 0,1,0 \\rangle$ is:',
          options: ['$0$', '$1$', '$2$', '$\\sqrt{2}$'],
          correctIndex: 1,
          hint: '<p>Area = $\\|\\vec{u} \\times \\vec{v}\\|$.</p>',
          correctExplanation: '$\\langle 1,0,0 \\rangle \\times \\langle 0,1,0 \\rangle = \\langle 0,0,1 \\rangle$. $\\|\\langle 0,0,1 \\rangle\\| = 1$.',
          wrongExplanations: { 0: 'Cross product is $\\langle 0,0,1 \\rangle \\neq \\vec{0}$.', 2: 'The parallelogram is a unit square (area 1).', 3: 'The magnitude of $\\langle 0,0,1 \\rangle$ is 1.' }
        },

    /* Vector intuition */
    {
      question: 'If a = <1,0> and b = <0,1>, what is the dot product a . b?',
      type: 'mc',
      options: ['$0$', '$1$', '$-1$', '$\\sqrt{2}$'],
      correctIndex: 0,
      solution: { steps: ['a . b = (1)(0) + (0)(1) = 0.', 'This makes sense: the x-axis and y-axis are perpendicular, and perpendicular vectors have dot product 0.'] }
    },
    {
      question: 'What is |<3, 4, 0>|?',
      type: 'mc',
      options: ['$5$', '$7$', '$25$', '$\\sqrt{7}$'],
      correctIndex: 0,
      solution: { steps: ['$|\\langle 3,4,0 \\rangle| = \\sqrt{3^2 + 4^2 + 0^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5$.', 'The nonzero components $3$ and $4$ form a $3$-$4$-$5$ right triangle.'] }
    },
    {
      question: 'If two vectors point in the exact same direction, their dot product equals:',
      type: 'mc',
      options: ['The product of their magnitudes', '0', '1', 'The sum of their magnitudes'],
      correctIndex: 0,
      solution: { steps: ['$\\mathbf{a} \\cdot \\mathbf{b} = |\\mathbf{a}||\\mathbf{b}|\\cos \\theta$. Same direction means $\\theta = 0$, and $\\cos 0 = 1$.', 'So a . b = |a||b|.'] }
    }
    ],
        freeResponse: [
          { difficulty: 'easy', question: '$\\|\\langle 3, 4 \\rangle\\| =$?', accept: [5, '5'], placeholder: 'Number', explanation: '$\\sqrt{9+16} = 5$.' },
          { difficulty: 'easy', question: '$\\langle 2, 3 \\rangle \\cdot \\langle 1, -1 \\rangle =$?', accept: [-1, '-1'], placeholder: 'Number', explanation: '$2(1) + 3(-1) = -1$.' },
          { difficulty: 'medium', question: '$\\langle 1,0,0 \\rangle \\times \\langle 0,1,0 \\rangle =$ (write as &lt;a,b,c&gt;):', accept: ['<0,0,1>', '0,0,1'], placeholder: '<a,b,c>', explanation: '$= \\langle 0-0, 0-0, 1-0 \\rangle = \\langle 0,0,1 \\rangle$.' },
          { difficulty: 'hard', question: 'Find the angle between $\\langle 1,1 \\rangle$ and $\\langle 1,0 \\rangle$ in degrees:', accept: [45, '45'], placeholder: 'degrees', explanation: '$\\cos\\theta = \\frac{1}{\\sqrt{2}} \\Rightarrow \\theta = 45°$.' },
    { difficulty: 'easy', question: '$\\langle 1,2 \\rangle + \\langle 3,4 \\rangle =$?', accept: ['<4,6>', '(4,6)', '<4, 6>'], placeholder: 'Vector', explanation: 'Add componentwise: $\\langle 1+3, 2+4 \\rangle = \\langle 4, 6 \\rangle$.' },
    { difficulty: 'medium', question: 'What is the distance between the points $(1, 2, 3)$ and $(2, 4, 5)$?', accept: [3], placeholder: 'Number', hint: '<p>Subtract the points, then take the length of the difference.</p>', explanation: 'The differences of the coordinates are $1$, $2$, and $2$. The distance is $\\sqrt{1 + 4 + 4} = \\sqrt{9} = 3$.' },
    { difficulty: 'hard', question: 'Find $\\langle 2, 1, 3 \\rangle \\times \\langle 1, 4, -2 \\rangle$. Write it as &lt;a,b,c&gt;.', accept: ['<-14,7,7>', '<-14, 7, 7>', '(-14,7,7)'], placeholder: 'Vector', hint: '<p>Work out one component at a time.</p>', explanation: 'First component: $1 \\cdot (-2) - 3 \\cdot 4 = -14$. Second: $3 \\cdot 1 - 2 \\cdot (-2) = 7$. Third: $2 \\cdot 4 - 1 \\cdot 1 = 7$. The product is $\\langle -14, 7, 7 \\rangle$.' },
    { difficulty: 'easy', question: '$2\\langle 1, 3 \\rangle =$?', accept: ['<2,6>', '(2,6)', '<2, 6>'], placeholder: 'Vector', explanation: 'Scalar multiplication: $2\\langle 1,3 \\rangle = \\langle 2, 6 \\rangle$.' },
    { difficulty: 'medium', question: 'For which number $k$ are $\\langle 6, k \\rangle$ and $\\langle 3, 2 \\rangle$ perpendicular?', accept: [-9], placeholder: 'Number', hint: '<p>Perpendicular vectors have a dot product of zero.</p>', explanation: 'The dot product must be 0: $6 \\cdot 3 = 18$, so $18 + 2k = 0$ and $k = -9$.' },
    { difficulty: 'hard', question: 'Unit vector in direction of $\\langle 3, 4 \\rangle$:', accept: ['<3/5,4/5>', '<0.6,0.8>'], placeholder: 'Vector', explanation: '$|\\vec{v}| = 5$. $\\hat{v} = \\langle 3/5, 4/5 \\rangle$.' },
    { difficulty: 'easy', question: 'What is the vector from the point $A(1, 4, -2)$ to the point $B(6, 1, 3)$? Write it as &lt;a,b,c&gt;.', accept: ['<5,-3,5>', '<5, -3, 5>', '(5,-3,5)'], placeholder: 'Vector', hint: '<p>Subtract the starting point from the end point.</p>', explanation: 'Subtract the coordinates of $A$ from those of $B$: $\\langle 6 - 1, 1 - 4, 3 + 2 \\rangle = \\langle 5, -3, 5 \\rangle$.' },
    { difficulty: 'hard', question: 'Volume of parallelepiped with edges $\\vec{a}$, $\\vec{b}$, $\\vec{c}$: $V = |\\vec{a} \\cdot (\\vec{b} \\times \\vec{c})|$. If this equals 0, the vectors are:', accept: ['coplanar'], placeholder: 'Property', explanation: 'Zero volume means all three vectors lie in the same plane.' },
    { difficulty: 'medium', question: 'Projection of $\\langle 3, 4 \\rangle$ onto $\\langle 1, 0 \\rangle$:', accept: ['<3,0>', '(3,0)', '<3, 0>'], placeholder: 'Vector', explanation: '$\\text{proj}_{\\hat{i}} \\langle 3,4 \\rangle = \\langle 3, 0 \\rangle$.' },
    { difficulty: 'hard', question: 'Parametric line through $(1,2,3)$ in direction $\\langle 1,0,-1 \\rangle$: $z(t) =$?', accept: ['3-t', '3 - t'], placeholder: 'Expression', explanation: '$z = 3 + (-1)t = 3 - t$.' },
    { difficulty: 'easy', question: 'For which number $k$ is $\\langle 6, k \\rangle$ parallel to $\\langle 2, 5 \\rangle$?', accept: [15], placeholder: 'Number', hint: '<p>Parallel vectors are multiples of each other.</p>', explanation: 'Parallel vectors are multiples: $6 = 3 \\cdot 2$, so $k = 3 \\cdot 5 = 15$.' },
    { difficulty: 'medium', question: 'Equation of plane with normal $\\langle 1,2,3 \\rangle$ through $(0,0,0)$:', accept: ['x+2y+3z=0'], placeholder: 'Equation', explanation: '$1(x-0) + 2(y-0) + 3(z-0) = 0$.' },
    { difficulty: 'hard', question: 'A parallelepiped is a box with slanted sides. Its three edges from one corner are $\\vec{a} = \\langle 1, 2, 1 \\rangle$, $\\vec{b} = \\langle 0, 3, 1 \\rangle$, and $\\vec{c} = \\langle 2, 1, 4 \\rangle$. What is its volume?', accept: [9], placeholder: 'Number', hint: '<p>Use the scalar triple product and take its absolute value.</p>', explanation: '$\\vec{b} \\times \\vec{c} = \\langle 11, 2, -6 \\rangle$. Then $\\vec{a} \\cdot (\\vec{b} \\times \\vec{c}) = 1 \\cdot 11 + 2 \\cdot 2 + 1 \\cdot (-6) = 9$, so the volume is $|9| = 9$.' },
    { difficulty: 'medium', question: 'What is the cosine of the angle between $\\langle 1, 2, 2 \\rangle$ and $\\langle 2, 3, 6 \\rangle$? Answer with a fraction.', accept: ['20/21'], placeholder: 'e.g. 3/11', hint: '<p>Divide the dot product by the two lengths.</p>', explanation: 'The dot product is $20$, and the lengths are $3$ and $7$. So $\\cos\\theta = \\frac{20}{3 \\cdot 7} = \\frac{20}{21}$.' },
    { difficulty: 'hard', question: 'Area of parallelogram formed by $\\vec{a} = \\langle 1,0,0 \\rangle$ and $\\vec{b} = \\langle 0,2,0 \\rangle$:', accept: [2, '2'], placeholder: 'Area', explanation: '$|\\vec{a} \\times \\vec{b}| = |\\langle 0,0,2 \\rangle| = 2$.' },
    { difficulty: 'easy', question: 'Let $\\vec{a} = \\langle 1, -2, 3 \\rangle$ and $\\vec{b} = \\langle 4, 1, -1 \\rangle$. What is $2\\vec{a} + 3\\vec{b}$? Write it as &lt;a,b,c&gt;.', accept: ['<14,-1,3>', '<14, -1, 3>', '(14,-1,3)'], placeholder: 'Vector', hint: '<p>Multiply each vector by its number first.</p>', explanation: '$2\\vec{a} = \\langle 2, -4, 6 \\rangle$ and $3\\vec{b} = \\langle 12, 3, -3 \\rangle$. Their sum is $\\langle 14, -1, 3 \\rangle$.' },
    { difficulty: 'easy', question: '$\\langle 1,2,3 \\rangle \\cdot \\langle 4,5,6 \\rangle =$?', accept: [32, '32'], placeholder: 'Number', explanation: '$1(4) + 2(5) + 3(6) = 4 + 10 + 18 = 32$.' },
    { difficulty: 'medium', question: 'What is the vector of length 15 in the direction of $\\langle 3, 4 \\rangle$? Write it as &lt;a,b&gt;.', accept: ['<9,12>', '<9, 12>', '(9,12)'], placeholder: 'Vector', hint: '<p>Make a unit vector first, then stretch it.</p>', explanation: 'The given vector has length 5, and $\\frac{15}{5} = 3$. So the answer is $3\\langle 3, 4 \\rangle = \\langle 9, 12 \\rangle$.' },
    { difficulty: 'hard', question: 'How far is the point $(3, 1, 2)$ from the plane $x + 2y - 2z = -11$?', accept: [4], placeholder: 'Number', hint: '<p>Put the point into the plane equation and divide by the length of the normal vector.</p>', explanation: 'At the point, the left side equals $1$. The normal vector has length $3$. The distance is $\\frac{|1 + 11|}{3} = 4$.' },
    { difficulty: 'easy', question: 'Magnitude of $\\langle 0, 0, 5 \\rangle$:', accept: [5, '5'], placeholder: 'Number', explanation: '$\\sqrt{0 + 0 + 25} = 5$.' },
    { difficulty: 'medium', question: 'The plane through $(2, -1, 3)$ with normal vector $\\langle 4, 2, -1 \\rangle$ has the equation $4x + 2y - z = d$. What is $d$?', accept: [3], placeholder: 'Number', hint: '<p>The point has to satisfy the equation.</p>', explanation: 'Put the point into the left side: $d = 4 \\cdot 2 + 2 \\cdot (-1) + (-1) \\cdot 3 = 3$.' },
    { difficulty: 'easy', question: 'What is the midpoint of the segment from $(1, 4, 3)$ to $(5, -2, 5)$? Write it as (a,b,c).', accept: ['(3,1,4)', '(3, 1, 4)', '<3,1,4>'], placeholder: 'e.g. (7,0,9)', hint: '<p>Average the coordinates of the two points.</p>', explanation: 'Take the average of each coordinate: $\\frac{1 + 5}{2} = 3$, $\\frac{4 - 2}{2} = 1$, and $\\frac{3 + 5}{2} = 4$. The midpoint is $(3, 1, 4)$.' },
    { difficulty: 'hard', question: 'What is the area of the triangle with the corners $(1, 2)$, $(5, 3)$, and $(3, 7)$?', accept: [9], placeholder: 'Number', hint: '<p>Form two edge vectors from one corner.</p>', explanation: 'Two edge vectors from the first corner are $\\langle 4, 1 \\rangle$ and $\\langle 2, 5 \\rangle$. The cross product gives $4 \\cdot 5 - 1 \\cdot 2 = 18$, and the area is $\\frac{|18|}{2} = 9$.' },
    { difficulty: 'medium', question: 'A line is given by $\\vec{r}(t) = \\langle 2, 5, 8 \\rangle + t\\langle 1, 3, -2 \\rangle$. At which value of $t$ does it meet the plane $z = 0$?', accept: [4], placeholder: 'Number', hint: '<p>Only the third coordinate matters for this plane.</p>', explanation: 'The third coordinate is $z(t) = 8 - 2t$. It is 0 when $t = 4$.' },
    { difficulty: 'hard', question: 'Two vectors have $|\\vec{a}| = 4$, $|\\vec{b}| = 5$, and $\\vec{a} \\cdot \\vec{b} = 10$. What is the angle between them, in degrees?', accept: [60], placeholder: 'Number', hint: '<p>The dot product gives the cosine of the angle.</p>', explanation: '$\\cos\\theta = \\frac{10}{4 \\cdot 5} = \\frac{1}{2}$, so the angle is $60^\\circ$.' },
    { difficulty: 'easy', question: 'Two forces of 9 N and 12 N pull on the same point at a right angle. What is the size of their sum, in newtons?', accept: [15], placeholder: 'Number', hint: '<p>The two forces form the legs of a right triangle.</p>', explanation: 'The forces are perpendicular, so the size of the sum is $\\sqrt{81 + 144} = 15$ N.' },
    { difficulty: 'hard', question: 'What is the vector projection of $\\vec{a} = \\langle 5, 5 \\rangle$ onto $\\vec{b} = \\langle 2, 1 \\rangle$? Write it as &lt;a,b&gt;.', accept: ['<6,3>', '<6, 3>', '(6,3)'], placeholder: 'Vector', hint: '<p>Divide one dot product by another, then multiply the vector you project onto.</p>', explanation: '$\\frac{\\vec{a} \\cdot \\vec{b}}{\\vec{b} \\cdot \\vec{b}} = \\frac{15}{5} = 3$, so the projection is $3\\vec{b} = \\langle 6, 3 \\rangle$.' },
    { difficulty: 'easy', question: 'Let $\\vec{a} = \\langle 3, 1 \\rangle$ and $\\vec{b} = \\langle -1, 2 \\rangle$. What is $2\\vec{a} - 3\\vec{b}$? Write it as &lt;a,b&gt;.', accept: ['<9,-4>', '<9, -4>', '(9,-4)'], placeholder: 'Vector', hint: '<p>Multiply first, then subtract component by component.</p>', explanation: '$2\\vec{a} = \\langle 6, 2 \\rangle$ and $3\\vec{b} = \\langle -3, 6 \\rangle$. Subtract the second from the first to get $\\langle 9, -4 \\rangle$.' },
    { difficulty: 'hard', question: 'At which value of $t$ does the line $x = 1 + 2t$, $y = 2 + t$, $z = 3 + t$ meet the plane $x + 2y + z = 18$?', accept: [2], placeholder: 'Number', hint: '<p>Substitute the coordinates of the line into the plane equation.</p>', explanation: 'Substituting the line into the left side gives $8 + 5t$. Set $8 + 5t = 18$ and solve: $t = 2$.' },
    { difficulty: 'easy', question: 'Dot product zero means vectors are:', accept: ['perpendicular', 'orthogonal'], placeholder: 'Relation', explanation: '$\\vec{a} \\cdot \\vec{b} = 0$: orthogonal.' },
    { difficulty: 'hard', question: 'A force of 80 N acts at the end of a wrench that is 0.3 m long. The angle between the wrench and the force is $30^\\circ$. What is the size of the torque, in newton meters?', accept: [12], placeholder: 'Number', hint: '<p>The size of a cross product uses the sine of the angle.</p>', explanation: '$|\\vec{\\tau}| = rF\\sin\\theta = 0.3 \\cdot 80 \\cdot 0.5 = 12$ newton meters.' },
    { difficulty: 'easy', question: 'A force of 50 N points at $60^\\circ$ above the positive $x$-axis. What is its $x$-component, in newtons?', accept: [25], placeholder: 'Number', hint: '<p>A component along an axis uses the cosine of the angle with that axis.</p>', explanation: 'The $x$-component is $50 \\cdot \\cos 60^\\circ = 25$ N.' },
    { difficulty: 'hard', question: 'Two vectors have $|\\vec{a}| = 3$, $|\\vec{b}| = 5$, and $\\vec{a} \\cdot \\vec{b} = 7.5$. What is $|\\vec{a} + \\vec{b}|$?', accept: [7], placeholder: 'Number', hint: '<p>Write the squared length of the sum as a dot product of the sum with itself.</p>', explanation: '$|\\vec{a} + \\vec{b}|^2 = |\\vec{a}|^2 + 2\\,\\vec{a} \\cdot \\vec{b} + |\\vec{b}|^2$. This is $9 + 25 + 15 = 49$, so $|\\vec{a} + \\vec{b}| = \\sqrt{49} = 7$.' },
    { difficulty: 'medium', question: 'A force of 40 N moves a box 6 m. The angle between the force and the motion is $60^\\circ$. How much work does the force do, in joules?', accept: [120], placeholder: 'Number', hint: '<p>Only the part of the force along the motion does work.</p>', explanation: '$W = Fd\\cos 60^\\circ = 40 \\cdot 6 \\cdot 0.5 = 120$ J.' },
    { difficulty: 'hard', question: 'What is the area of the parallelogram formed by $\\vec{a} = \\langle 1, -2, 0 \\rangle$ and $\\vec{b} = \\langle -2, 0, -2 \\rangle$?', accept: [6], placeholder: 'Number', hint: '<p>Find the length of the cross product.</p>', explanation: '$\\vec{a} \\times \\vec{b} = \\langle 4, 2, -4 \\rangle$. Its length is $\\sqrt{36} = 6$, and that is the area.' },
    { difficulty: 'medium', question: 'What is the scalar projection of $\\vec{a} = \\langle 3, 1, 2 \\rangle$ onto $\\vec{b} = \\langle 1, 2, 2 \\rangle$, that is, the component of $\\vec{a}$ along $\\vec{b}$?', accept: ['3'], placeholder: 'e.g. 3/11', hint: '<p>Divide the dot product by the length of the vector you project onto.</p>', explanation: '$\\vec{a} \\cdot \\vec{b} = 9$ and $|\\vec{b}| = 3$. The component is $\\frac{9}{3} = 3$.' },
    { difficulty: 'hard', question: 'Let $\\vec{a} = \\langle 2, 1 \\rangle$, $\\vec{b} = \\langle 1, 3 \\rangle$, and $\\vec{c} = \\langle 8, 9 \\rangle$. The numbers $s$ and $t$ satisfy $\\vec{c} = s\\vec{a} + t\\vec{b}$. What is $s$?', accept: [3], placeholder: 'Number', hint: '<p>Each component gives one equation.</p>', explanation: 'The components give $2s + t = 8$ and $s + 3t = 9$. Eliminate $t$: $s = \\frac{8 \\cdot 3 - 9 \\cdot 1}{5} = 3$.' },
    { difficulty: 'medium', question: 'The point $(2, 3, z)$ lies on the plane $x + 2y + 4z = 16$. What is $z$?', accept: [2], placeholder: 'Number', hint: '<p>A point on a plane satisfies its equation.</p>', explanation: 'Substituting the point gives $8 + 4z = 16$, so $z = 2$.' },
    { difficulty: 'hard', question: 'How far apart are the parallel planes $x + 2y + 2z = 2$ and $x + 2y + 2z = 14$?', accept: [4], placeholder: 'Number', hint: '<p>Both planes have the same normal vector.</p>', explanation: 'The normal vector has length 3. The distance is $\\frac{|14 - 2|}{3} = 4$.' }
        ],
        stepBuilder: [
          { difficulty: 'medium', question: 'Find the projection of $\\vec{u} = \\langle 4, 2 \\rangle$ onto $\\vec{v} = \\langle 3, 0 \\rangle$.', steps: [
            { content: '$\\vec{u} \\cdot \\vec{v} = 4(3) + 2(0) = 12$.' },
            { content: '$\\|\\vec{v}\\|^2 = 9 + 0 = 9$.' },
            { content: '$\\text{proj}_{\\vec{v}}\\vec{u} = \\frac{12}{9}\\langle 3, 0 \\rangle = \\langle 4, 0 \\rangle$.' },
    { difficulty: 'hard', question: 'Find the angle between $\\vec{a} = \\langle 1, 1 \\rangle$ and $\\vec{b} = \\langle 1, 0 \\rangle$.', steps: [
      { content: '$\\vec{a} \\cdot \\vec{b} = 1(1) + 1(0) = 1$.' },
      { content: '$|\\vec{a}| = \\sqrt{2}$, $|\\vec{b}| = 1$.' },
      { content: '$\\cos\\theta = \\frac{1}{\\sqrt{2}} \\Rightarrow \\theta = 45°$.' }
    ], explanation: '$\\cos\\theta = \\frac{\\vec{a} \\cdot \\vec{b}}{|\\vec{a}||\\vec{b}|}$.' }
          ], explanation: 'The projection drops the component perpendicular to $\\vec{v}$.' }
        ],
        matching: [
          { difficulty: 'easy', instruction: 'Match each vector operation to its result type:', pairs: [
            { left: 'Dot product', right: 'Scalar' },
            { left: 'Cross product', right: 'Vector' },
            { left: 'Scalar multiplication', right: 'Vector' },
            { left: 'Magnitude', right: 'Scalar' }
          ] }
        ],
        fillBlanks: [
          { difficulty: 'easy', context: 'Perpendicularity test:', expression: 'Two vectors are perpendicular when $\\vec{u} \\cdot \\vec{v} =$ {{0}}.', blanks: [ { accept: ['0'], size: 3 } ], explanation: '$\\cos 90° = 0$.' },
          { difficulty: 'medium', context: 'Cross product magnitude:', expression: '$\\|\\vec{u} \\times \\vec{v}\\| =$ area of the {{0}} spanned by $\\vec{u}$ and $\\vec{v}$.', blanks: [ { accept: ['parallelogram'], size: 14 } ], explanation: 'Cross product magnitude = parallelogram area.' },
    { difficulty: 'easy', context: 'Cross product:', expression: 'The cross product $\\vec{a} \\times \\vec{b}$ is always {{0}} to both $\\vec{a}$ and $\\vec{b}$.', blanks: [ { accept: ['perpendicular', 'orthogonal'], size: 12 } ], explanation: 'Cross product is perpendicular to both input vectors.' }
        ],
        multiPart: [
          { difficulty: 'hard', question: 'Geometry: Find the area of the triangle with vertices $A(1,0,0)$, $B(0,1,0)$, $C(0,0,1)$.', parts: [
            { question: '$\\vec{AB} = B - A =$?', accept: ['<-1,1,0>', '-1,1,0'], placeholder: '<a,b,c>', explanation: '$(0-1, 1-0, 0-0) = \\langle -1,1,0 \\rangle$.' },
            { question: '$\\vec{AC} = C - A =$?', accept: ['<-1,0,1>', '-1,0,1'], placeholder: '<a,b,c>', explanation: '$(0-1, 0-0, 1-0) = \\langle -1,0,1 \\rangle$.' },
            { question: 'Triangle area = $\\frac{1}{2}\\|\\vec{AB} \\times \\vec{AC}\\|$. Cross product = $\\langle 1,1,1 \\rangle$. Area:', accept: ['sqrt(3)/2'], placeholder: 'Area', explanation: '$\\|\\langle 1,1,1 \\rangle\\| = \\sqrt{3}$. Triangle area = $\\frac{\\sqrt{3}}{2}$.' },
    { difficulty: 'hard', question: 'A particle moves along $\\vec{r}(t) = \\langle t^2, 3t \\rangle$.', parts: [
      { question: 'Find velocity $\\vec{v}(t)$:', accept: ['<2t, 3>', '(2t, 3)'], placeholder: 'Vector', explanation: '$\\vec{v}(t) = \\vec{r}\'(t) = \\langle 2t, 3 \\rangle$.' },
      { question: 'Find speed $|\\vec{v}(1)|$:', accept: ['sqrt(13)', '3.61'], placeholder: 'Number', explanation: '$|\\vec{v}(1)| = \\sqrt{4 + 9} = \\sqrt{13}$.' }
    ], completionMessage: 'Speed is the magnitude of velocity: $|\\vec{v}| = \\sqrt{v_x^2 + v_y^2}$.' }
          ], completionMessage: 'Triangle area in 3D: half the cross product magnitude of two edge vectors.' }
        ],
        stuckGuide: { html: `<div class="callout callout-tip"><h4> Vector Operation Selection</h4>
          <ul><li>Need a <strong>scalar</strong> (angle, projection, work)? → <strong>Dot product.</strong></li>
          <li>Need a <strong>perpendicular vector</strong> (area, torque, normal)? → <strong>Cross product.</strong></li>
          <li>Checking perpendicularity? → Dot product = 0.</li>
          <li>Checking parallelism? → Cross product = $\\vec{0}$.</li></ul></div>` }
      },
      {
        id: 'partial-derivatives',
        title: 'Partial Derivatives and Gradients',
        description: 'Partial derivatives, differentiability, gradients, directional derivatives, and the second derivative test for multivariable functions.',
        prereqRecap: [
          { term: 'Derivative', definition: '$f\'(x)$ measures rate of change of $f$ with respect to $x$. For single-variable functions.' },
          { term: 'Gradient', definition: 'The vector of all partial derivatives: $\\nabla f = \\langle f_x, f_y \\rangle$. Points in the direction of steepest increase.' },
          { term: 'Chain Rule', definition: '$\\frac{d}{dx}f(g(x)) = f\'(g(x))g\'(x)$. Generalizes to multivariable.' }
        ],
        whyExists: { html: `
          <p><strong>Partial derivatives.</strong> For a function $f(x, y)$ of two variables, the partial derivative $\\frac{\\partial f}{\\partial x}$ holds $y$ fixed and measures the rate of change of $f$ with respect to $x$ alone. Holding all other variables constant isolates the rate of change along each coordinate axis.</p>
          <p><strong>The gradient vector.</strong> Collecting the partial derivatives into $\\nabla f = \\langle f_x, f_y \\rangle$ produces a vector that, where nonzero for differentiable $f$, points in the direction of <strong>steepest ascent</strong> and has magnitude equal to the maximum directional rate of increase.</p>
          <p><strong>Applications.</strong> Gradient descent algorithms step in the direction of $-\\nabla f$ to minimize objective functions in machine learning. Pressure gradients determine wind direction in meteorology, and elevation gradients determine slope direction on topographic maps.</p>
          ${WHY('Orthogonality of $\\nabla f$ to level curves', '<p>Along a level curve $f(x,y) = c$, the value of $f$ remains constant, so the differential satisfies $df = 0$. Since $df = \\nabla f \\cdot d\\vec{r}$ for a tangent displacement $d\\vec{r}$ along the curve, $\\nabla f \\cdot d\\vec{r} = 0$, showing that $\\nabla f$ is perpendicular to the level curve at every point where $\\nabla f \\neq \\vec{0}$.</p>')}
        ` },
        hook: { html: `
          <div class="callout callout-puzzle"><h4>Example: Directional Slopes on a Surface</h4>
          <p>Suppose elevation on a surface is given by $h(x,y) = 1000 - x^2 - 2y^2$, with positive $x$ pointing east and positive $y$ pointing north.</p>
          <p>The partial derivatives $\\frac{\\partial h}{\\partial x} = -2x$ and $\\frac{\\partial h}{\\partial y} = -4y$ give the slopes in the east and north directions. At $(1, 1)$, $\\frac{\\partial h}{\\partial x} = -2$ and $\\frac{\\partial h}{\\partial y} = -4$, so elevation decreases twice as rapidly northward as eastward.</p></div>` },
        concept: { html: `
          <h4>One variable at a time</h4>
          <p>A metal plate has temperature $T(x, y) = 20 + 2x^2 + xy$ in °C, with $x$ and $y$ in meters. A probe sits at $(1, 3)$, where $T = 25$. Slide it in the $x$ direction only. Then $y$ stays at $3$, the formula becomes $20 + 2x^2 + 3x$, and its ordinary derivative at $x = 1$ is $7$ degrees per meter. Slide it in the $y$ direction only. Then $x$ stays at $1$, the formula is $22 + y$, and the slope is $1$ degree per meter.</p>
          <p>These two slopes are the partial derivatives. For $f(x, y)$, the <strong>partial derivative</strong> $\\frac{\\partial f}{\\partial x}$ treats $y$ as a constant and differentiates with respect to $x$.</p>
          <h4>Put the slopes together</h4>
          <p>Now move the probe by $0.01$ in $x$ and $0.02$ in $y$. The slopes predict a change of $7(0.01) + 1(0.02) = 0.09$ degrees. The true change is $0.0904$. A function is <strong>differentiable</strong> at a point when the error of this prediction shrinks faster than the step. Continuous partial derivatives near the point guarantee it.</p>
          <p>The prediction is the dot product of $\\langle 7, 1 \\rangle$ with the step $\\langle 0.01, 0.02 \\rangle$. So collect the slopes into one vector, the gradient.</p>
          <div class="callout callout-key"><h4>The Gradient Vector</h4>
          <p>$\\nabla f = \\left\\langle \\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y} \\right\\rangle$. Where $f$ is differentiable and $\\nabla f \\neq \\vec{0}$, it points in the direction of <strong>steepest ascent</strong>, and its magnitude is the rate of steepest ascent.</p>
          <p>The negative gradient $-\\nabla f$ points in the direction of steepest <strong>descent</strong>, which is the update direction used in gradient descent optimization.</p></div>
          <p><strong>Directional Derivative:</strong> for differentiable $f$, the rate of change in the direction of the unit vector $\\hat{u}$ is</p>
          <div class="math-block">$$D_{\\hat{u}} f = \\nabla f \\cdot \\hat{u}$$</div>
          <p>If $\\hat{u}$ makes angle $\\theta$ with $\\nabla f$, then $D_{\\hat{u}} f = \\|\\nabla f\\|\\cos\\theta$, which reaches its maximum $\\|\\nabla f\\|$ at $\\theta = 0$ (along $\\nabla f$) and equals zero at $\\theta = 90°$ (tangent to the level curve). For the plate at $(1, 3)$, the maximum rate of increase is $\\sqrt{7^2 + 1^2} \\approx 7.07$ degrees per meter. Using a non-unit vector scales the dot product by that vector's length.</p>
          <p><strong>Second Partial Derivatives and the Hessian:</strong> differentiate each partial once more. The Hessian is the $2 \\times 2$ matrix that holds the four results.</p>
          <ul>
            <li>$f_{xx} = \\frac{\\partial^2 f}{\\partial x^2}$, $f_{yy} = \\frac{\\partial^2 f}{\\partial y^2}$, $f_{xy} = \\frac{\\partial^2 f}{\\partial y \\partial x}$</li>
            <li><strong>Clairaut's Theorem:</strong> If $f_{xy}$ and $f_{yx}$ are continuous near a point, then $f_{xy} = f_{yx}$ there.</li>
          </ul>` },
        definition: { html: `
          <p><strong>Second Derivative Test for Functions of Two Variables:</strong></p>
          <p>Let $D = f_{xx}f_{yy} - (f_{xy})^2$ at a critical point $(a, b)$ where $f_x = f_y = 0$, and let the second partials be continuous near that point:</p>
          <ul>
            <li>$D \\gt 0$ and $f_{xx} \\gt 0$: local minimum</li>
            <li>$D \\gt 0$ and $f_{xx} \\lt 0$: local maximum</li>
            <li>$D \\lt 0$: saddle point</li>
            <li>$D = 0$: inconclusive</li>
          </ul>` },
        examples: [{
          title: 'Finding the Gradient and Directional Derivative',
          problem: 'For $f(x,y) = x^2 y + y^3$, find $\\nabla f$ at $(1, 2)$ and the directional derivative in the direction $\\vec{v} = \\langle 3, 4 \\rangle$.',
          steps: [
            { title: 'Compute partial derivatives', content: '$f_x = 2xy$, $f_y = x^2 + 3y^2$', why: 'Differentiate with respect to one variable, treating the other as constant.' },
            { title: 'Evaluate at $(1, 2)$', content: '$\\nabla f(1,2) = \\langle 2(1)(2),\\; 1^2 + 3(4) \\rangle = \\langle 4, 13 \\rangle$', why: 'Substitute the point into the partial derivatives.' },
            { title: 'Find the unit vector', content: '$\\hat{v} = \\frac{\\langle 3,4 \\rangle}{\\sqrt{9+16}} = \\frac{\\langle 3,4 \\rangle}{5} = \\langle 0.6, 0.8 \\rangle$', why: 'Directional derivatives require a unit vector (magnitude 1).' },
            { title: 'Compute $D_{\\hat{v}} f$', content: '$D_{\\hat{v}} f = \\langle 4, 13 \\rangle \\cdot \\langle 0.6, 0.8 \\rangle = 2.4 + 10.4 = 12.8$', why: 'The dot product of the gradient with the direction gives the rate of change in that direction.' }
          ]
        }],
        exercises: [{
          difficulty: 'easy',
          question: 'If $f(x,y) = x^3 + 2xy$, what is $\\frac{\\partial f}{\\partial y}$?',
          options: ['$3x^2 + 2y$', '$2x$', '$3x^2 + 2x$', '$x^3 + 2x$'],
          correctIndex: 1,
          hint: '<p>Treat $x$ as a constant when differentiating with respect to $y$.</p>',
          correctExplanation: '$\\frac{\\partial}{\\partial y}[x^3] = 0$, $\\frac{\\partial}{\\partial y}[2xy] = 2x$. Total: $2x$.',
          wrongExplanations: { 0: '$3x^2$ comes from $\\partial/\\partial x$, not $\\partial/\\partial y$.', 2: 'Both terms differentiated w.r.t. $x$.', 3: '$x^3$ has $\\partial/\\partial y = 0$.' }
        },
        {
          difficulty: 'medium',
          question: 'For $f(x,y) = \\sin(xy)$, what is $f_x$?',
          options: ['$\\cos(xy)$', '$y\\cos(xy)$', '$x\\cos(xy)$', '$xy\\cos(xy)$'],
          correctIndex: 1,
          hint: '<p>Chain rule: derivative of $\\sin(u)$ is $\\cos(u) \\cdot u_x$.</p>',
          correctExplanation: '$f_x = \\cos(xy) \\cdot \\frac{\\partial(xy)}{\\partial x} = y\\cos(xy)$.',
          wrongExplanations: { 0: 'Missing the chain rule factor $y$.', 2: 'The chain rule factor is $y$ (derivative of $xy$ w.r.t. $x$), not $x$.', 3: 'Chain rule: $\\frac{\\partial(xy)}{\\partial x} = y$, not $xy$.' }
        },

    {
      question: 'For $f(x,y) = xy + y^2$, what is the partial derivative $\\partial f/\\partial x$?',
      type: 'mc',
      options: ['y', 'x + 2y', 'xy', '1'],
      correctIndex: 0,
      solution: { steps: ['Treat y as a constant.', '$\\frac{\\partial}{\\partial x}(xy) = y$ ($y$ is treated as a constant coefficient).', '$\\frac{\\partial}{\\partial x}(y^2) = 0$ ($y^2$ is a constant in $x$).', '$\\partial f/\\partial x = y + 0 = y$.'] }
    },
    {
      question: 'For $f(x,y) = xy + y^2$, what is $\\partial f/\\partial y$?',
      type: 'mc',
      options: ['x + 2y', 'y', '2y', 'x'],
      correctIndex: 0,
      solution: { steps: ['Treat x as a constant.', '$\\frac{\\partial}{\\partial y}(xy) = x$ ($x$ is the constant coefficient).', '$\\frac{\\partial}{\\partial y}(y^2) = 2y$.', '$\\partial f/\\partial y = x + 2y$.'] }
    }
    ],
        freeResponse: [
          { difficulty: 'easy', question: 'If $f(x,y) = x^2 + y^2$, what is $f_x$?', accept: ['2x'], placeholder: 'e.g. 7y', explanation: '$\\partial/\\partial x[x^2] = 2x$, $\\partial/\\partial x[y^2] = 0$.' },
          { difficulty: 'easy', question: 'If $f(x,y) = 5xy$, what is $f_y$?', accept: ['5x'], placeholder: 'e.g. 3y', explanation: 'Treat $x$ as constant: $f_y = 5x$.' },
          { difficulty: 'medium', question: '$\\nabla f$ for $f(x,y) = 3x - 2y + 1$:', accept: ['<3,-2>', '3,-2'], placeholder: '<a,b>', explanation: '$f_x = 3$, $f_y = -2$. $\\nabla f = \\langle 3, -2 \\rangle$.' },
          { difficulty: 'medium', question: 'If $f(x,y) = e^{xy}$, what is $f_x$?', accept: ['ye^(xy)', 'ye^{xy}'], placeholder: 'Expression', explanation: 'Chain rule: $e^{xy} \\cdot y = ye^{xy}$.' },
          { difficulty: 'hard', question: 'Find $f_{xy}$ for $f(x,y) = x^2y^3$:', accept: ['6xy^2', '6xy2'], placeholder: 'Expression', explanation: '$f_x = 2xy^3$. $f_{xy} = \\partial/\\partial y[2xy^3] = 6xy^2$.' },
    { difficulty: 'easy', question: '$\\frac{\\partial}{\\partial x}(3x + 2y) =$?', accept: [3, '3'], placeholder: 'Number', explanation: 'Treat $y$ as constant. $\\frac{\\partial}{\\partial x}(3x) = 3$.' },
    { difficulty: 'medium', question: '$\\frac{\\partial}{\\partial y}(x^2y^3) =$?', accept: ['3x^2y^2', '3x2y2'], placeholder: 'Expression', explanation: 'Hold $x$ constant, differentiate $y^3$: $x^2 \\cdot 3y^2 = 3x^2y^2$.' },
    { difficulty: 'easy', question: 'If $f(x,y) = \\frac{5x}{y}$, what is $f_x$?', accept: ['5/y', '5y^(-1)'], placeholder: 'Expression', hint: '<p>Treat y as a constant number.</p>', explanation: 'Here $\\frac{1}{y}$ is a constant factor. The derivative of $5x$ is 5, so $f_x = \\frac{5}{y}$.' },
    { difficulty: 'hard', question: '$\\frac{\\partial^2}{\\partial x^2}(x^3y + xy^2) =$?', accept: ['6xy', '6xy'], placeholder: 'Expression', explanation: '$\\frac{\\partial}{\\partial x} = 3x^2y + y^2$. $\\frac{\\partial^2}{\\partial x^2} = 6xy$.' },
    { difficulty: 'easy', question: 'If $f(x,y) = 4x^2 + 7y$, what is $f_y$?', accept: [7], placeholder: 'Number', hint: '<p>Hold x constant.</p>', explanation: 'The term $4x^2$ is a constant when $x$ is held fixed, and the derivative of $7y$ with respect to $y$ is 7.' },
    { difficulty: 'medium', question: 'Find $f_{xy}$ for $f(x,y) = x^2y + xy^3$:', accept: ['2x+3y^2', '2x + 3y^2'], placeholder: 'Expression', explanation: '$f_x = 2xy + y^3$. $f_{xy} = 2x + 3y^2$.' },
    { difficulty: 'medium', question: 'Gradient of $f(x,y) = x^2 + y^2$ at $(1, 1)$:', accept: ['<2,2>', '(2,2)', '<2, 2>'], placeholder: 'Vector', explanation: '$\\nabla f = \\langle 2x, 2y \\rangle$. At $(1,1)$: $\\langle 2, 2 \\rangle$.' },
    { difficulty: 'hard', question: 'Directional derivative of $f = xy$ at $(1,1)$ in direction $\\langle 1,1 \\rangle$:', accept: ['sqrt(2)', '1.41'], placeholder: 'Number', explanation: '$\\nabla f = \\langle y, x \\rangle = \\langle 1,1 \\rangle$. Unit: $\\langle 1/\\sqrt{2}, 1/\\sqrt{2} \\rangle$. $D_u f = 2/\\sqrt{2} = \\sqrt{2}$.' },
    { difficulty: 'hard', question: 'Critical point of $f(x,y) = x^2 + y^2 - 2x$: $(x,y) =$?', accept: ['(1,0)'], placeholder: 'Point', explanation: '$f_x = 2x-2 = 0 \\Rightarrow x=1$. $f_y = 2y = 0 \\Rightarrow y=0$.' },
    { difficulty: 'hard', question: 'The Laplacian of $f$ is the sum $f_{xx} + f_{yy}$. What is it for $f(x,y) = 3x^2 + 5y^2$?', accept: [16], placeholder: 'Number', hint: '<p>Differentiate twice in each variable, then add.</p>', explanation: '$f_{xx} = 6$ and $f_{yy} = 10$, so the sum is $6 + 10 = 16$.' },
    { difficulty: 'medium', question: 'Let $f(x,y) = x^3y^2$. What is $f_{xx}(2, 3)$?', accept: [108], placeholder: 'Number', hint: '<p>Differentiate twice in x before you put in the point.</p>', explanation: '$f_{xx} = 6xy^2$. At $(2, 3)$ this equals $108$.' },
    { difficulty: 'easy', question: '$\\frac{\\partial}{\\partial x}(xy^2 + z) =$?', accept: ['y^2', 'y2'], placeholder: 'Expression', explanation: 'Hold $y, z$ constant: $y^2$.' },
    { difficulty: 'medium', question: 'Let $f(x,y) = x^2y + 2y^3$. What is $f_{yy}(1, 3)$?', accept: [36], placeholder: 'Number', hint: '<p>A term with y only to the first power drops out after two derivatives.</p>', explanation: '$f_y = x^2 + 3 \\cdot 2 y^2$, so $f_{yy} = 12y$. At $y = 3$ this is $36$.' },
    { difficulty: 'easy', question: '$\\frac{\\partial}{\\partial y}(3x + 5y^2) =$?', accept: ['10y'], placeholder: 'Expression', explanation: 'Hold $x$ constant: $10y$.' },
    { difficulty: 'hard', question: 'Let $f(x,y) = 4x^2 + kxy + 9y^2$ and $D = f_{xx}f_{yy} - (f_{xy})^2$. For which positive number $k$ is $D = 0$?', accept: [12], placeholder: 'Number', hint: '<p>Write the three second derivatives, then solve D = 0.</p>', explanation: '$f_{xx} = 8$, $f_{yy} = 18$, and $f_{xy} = k$. So $D = 144 - k^2 = 0$, and the positive solution is $k = 12$.' },
    { difficulty: 'hard', question: 'Saddle point: $D = f_{xx}f_{yy} - (f_{xy})^2$. If $D < 0$, the critical point is a:', accept: ['saddle point', 'saddle'], placeholder: 'Type', explanation: '$D < 0$: saddle point (neither max nor min).' },
    { difficulty: 'easy', question: '$\\frac{\\partial}{\\partial x}(5x^2 y) =$?', accept: ['10xy'], placeholder: 'Expression', explanation: 'Hold $y$ constant: $10xy$.' },
    { difficulty: 'hard', question: 'Find $D = f_{xx}f_{yy} - (f_{xy})^2$ for $f(x,y) = 2x^2 + 3xy + 4y^2$.', accept: [23], placeholder: 'Number', hint: '<p>Find all three second derivatives first.</p>', explanation: '$f_{xx} = 4$, $f_{yy} = 8$, and $f_{xy} = 3$. So $D = 4 \\cdot 8 - 3^2 = 23$.' },
    { difficulty: 'medium', question: 'At a point, $\\nabla f = \\langle 10, 5 \\rangle$. What is the directional derivative of $f$ there in the direction of the unit vector $\\langle \\frac{3}{5}, \\frac{4}{5} \\rangle$?', accept: [10], placeholder: 'Number', hint: '<p>Take the dot product of the gradient with the unit vector.</p>', explanation: '$D_u f = 10 \\cdot \\frac{3}{5} + 5 \\cdot \\left(\\frac{4}{5}\\right) = 10$.' },
    { difficulty: 'hard', question: 'What is the largest rate of change of $f(x,y) = x^2 + 6y$ at the point $(4, 2)$?', accept: [10], placeholder: 'Number', hint: '<p>The largest directional derivative is the length of the gradient.</p>', explanation: '$\\nabla f = \\langle 2x, 6 \\rangle$, which is $\\langle 8, 6 \\rangle$ at the point. Its length is $\\sqrt{64 + 36} = 10$.' },
    { difficulty: 'easy', question: 'The function $f(x,y) = x^2 + y^2 - 6x - 10y$ has one critical point. What is its $x$-coordinate?', accept: [3], placeholder: 'Number', hint: '<p>Set both first derivatives to zero.</p>', explanation: '$f_x = 2x - 6 = 0$ gives $x = 3$.' },
    { difficulty: 'hard', question: 'The function $f(x,y) = x^2 + xy + y^2 - 7x - 5y$ has one critical point. What is its $x$-coordinate?', accept: [3], placeholder: 'Number', hint: '<p>Set both first derivatives to zero and solve the two equations together.</p>', explanation: '$f_x = 0$ gives $2x + y = 7$, and $f_y = 0$ gives $x + 2y = 5$. Solving the pair gives $x = 3$ and $y = 1$.' },
    { difficulty: 'easy', question: 'At a point, $f_x = 4$ and $f_y = 3$. If $dx = 0.2$ and $dy = 0.1$, what is the total differential $df$?', accept: [1.1], placeholder: 'Number', hint: '<p>Multiply each partial derivative by its own change, then add.</p>', explanation: '$df = f_x\\,dx + f_y\\,dy = 4 \\cdot 0.2 + 3 \\cdot 0.1 = 1.1$.' },
    { difficulty: 'hard', question: 'Second derivative test in 2D: $D = f_{xx}f_{yy} - f_{xy}^2 > 0$ and $f_{xx} > 0$ means:', accept: ['local minimum', 'local min'], placeholder: 'Classification', explanation: '$D > 0, f_{xx} > 0$: local minimum.' },
    { difficulty: 'easy', question: 'A temperature is $T(x,y) = 30 - 2x - 5y$, in degrees Celsius. By how many degrees does $T$ change when $x$ grows by 1 and $y$ stays fixed? Write a drop as a negative number.', accept: [-2], placeholder: 'Number', hint: '<p>See which term changes when only x grows.</p>', explanation: 'Only the term $-2x$ changes, so the change equals $T_x = -2$ degrees.' },
    { difficulty: 'hard', question: 'At a point, $f_x = 3$ and $f_y = 4$. What is the slope $\\frac{dy}{dx}$ of the level curve of $f$ through that point?', accept: ['-3/4'], placeholder: 'e.g. -13/11', hint: '<p>Along a level curve the total change of f is zero.</p>', explanation: 'Along the curve $f$ stays constant, so $3\\,dx + 4\\,dy = 0$. Then $\\frac{dy}{dx} = -\\frac{3}{4}$.' },
    { difficulty: 'easy', question: 'At the point $(2, 3)$ a function has $f = 10$, $f_x = 4$, and $f_y = -1$. Use the tangent plane to estimate $f(2.1, 2.9)$.', accept: [10.5], placeholder: 'Number', hint: '<p>Start at the known value and add the two linear changes.</p>', explanation: 'The changes are $dx = 0.1$ and $dy = -0.1$. The estimate is $10 + 4 \\cdot 0.1 + (-1) \\cdot (-0.1) = 10.5$.' },
    { difficulty: 'hard', question: 'The point $(1, 3)$ lies on the curve $x^2 + 2xy + y^2 = 16$. What is $\\frac{dy}{dx}$ there?', accept: ['-1'], placeholder: 'e.g. -13/11', hint: '<p>Differentiate both sides with respect to x and solve for the slope.</p>', explanation: 'With $F = x^2 + 2xy + y^2$, the partial derivatives at the point are $F_x = 8$ and $F_y = 8$. So $\\frac{dy}{dx} = -\\frac{F_x}{F_y} = -1$.' },
    { difficulty: 'medium', question: 'Use the tangent plane of $f(x,y) = x^2y$ at $(2, 3)$ to estimate $f(2.1, 2.9)$.', accept: [12.8], placeholder: 'Number', hint: '<p>Find the value and both slopes at the given point.</p>', explanation: 'At the point, $f = 12$, $f_x = 12$, and $f_y = 4$. The estimate is $12 + 12 \\cdot 0.1 + 4 \\cdot (-0.1) = 12.8$.' },
    { difficulty: 'hard', question: 'A factory has the output $Q = 6\\sqrt{LK}$, where $L$ is labor and $K$ is capital. The marginal product of labor is $\\frac{\\partial Q}{\\partial L}$. What is it when $L = 4$ and $K = 9$?', accept: ['9/2'], placeholder: 'e.g. 13/11', hint: '<p>Differentiate with respect to L while K stays fixed.</p>', explanation: '$\\frac{\\partial Q}{\\partial L} = \\frac{6}{2}\\sqrt{\\frac{K}{L}}$. At the point this is $\\frac{18}{4} = \\frac{9}{2}$.' },
    { difficulty: 'medium', question: 'What is the least value of $f(x,y) = x^2 + y^2 - 4x - 6y + 20$?', accept: [7], placeholder: 'Number', hint: '<p>Find the critical point, then put it into the function.</p>', explanation: 'Completing the squares gives $f(x,y) = (x - 2)^2 + (y - 3)^2 + 7$. The squares are never negative, and both are zero at $(2, 3)$. So the least value is $7$.' },
    { difficulty: 'hard', question: 'For which number $k$ does $f(x,y) = 2x^3 + kxy^2$ satisfy $f_{xx} + f_{yy} = 0$ at every point?', accept: [-6], placeholder: 'Number', hint: '<p>Find both second derivatives and make their sum zero for every x.</p>', explanation: '$f_{xx} = 12x$ and $f_{yy} = 2kx$, so the sum is $(12 + 2k)x$. It is zero for every $x$ when $k = -6$.' }
        ],
        stepBuilder: [
          { difficulty: 'medium', question: 'Find gradient of $f(x,y) = x^2y - y^2$ at $(2,1)$.', steps: [
            { content: '$f_x = 2xy$. At $(2,1)$: $f_x = 4$.' },
            { content: '$f_y = x^2 - 2y$. At $(2,1)$: $f_y = 4 - 2 = 2$.' },
            { content: '$\\nabla f(2,1) = \\langle 4, 2 \\rangle$.' },
    { difficulty: 'hard', question: 'Find the tangent plane to $f(x,y) = x^2 + y^2$ at $(1, 1, 2)$.', steps: [
      { content: '$f_x = 2x \\Rightarrow f_x(1,1) = 2$.' },
      { content: '$f_y = 2y \\Rightarrow f_y(1,1) = 2$.' },
      { content: '$z - 2 = 2(x-1) + 2(y-1)$. $z = 2x + 2y - 2$.' }
    ], explanation: 'Tangent plane: $z - f(a,b) = f_x(a,b)(x-a) + f_y(a,b)(y-b)$.' }
          ], explanation: 'Gradient: compute each partial, then evaluate at the point.' }
        ],
        matching: [
          { difficulty: 'easy', instruction: 'Match each concept:', pairs: [
            { left: '$\\nabla f$', right: 'Direction of steepest ascent' },
            { left: '$-\\nabla f$', right: 'Direction of steepest descent' },
            { left: '$D_{\\hat{u}}f$', right: 'Rate of change in direction $\\hat{u}$' },
            { left: '$f_{xy} = f_{yx}$', right: 'Clairaut\'s Theorem' }
          ] }
        ],
        fillBlanks: [
          { difficulty: 'easy', context: 'Partial derivatives:', expression: 'When computing $\\frac{\\partial f}{\\partial x}$, treat {{0}} as a constant.', blanks: [ { accept: ['y'], size: 3 } ], explanation: 'Hold other variables constant.' },
    { difficulty: 'medium', context: 'Gradient:', expression: '$\\nabla f = \\langle \\frac{\\partial f}{\\partial x},$ {{0}} $\\rangle$', blanks: [ { accept: ['df/dy', '\\frac{\\partial f}{\\partial y}'], size: 8 } ], explanation: 'Gradient: partial derivatives as components.' }
        ],
        stuckGuide: { html: `<div class="callout callout-tip"><h4> Partial Derivative Strategy</h4>
          <ol><li><strong>Cover up</strong> all other variables: treat them as constants.</li>
          <li><strong>Differentiate</strong> using standard single-variable rules.</li>
          <li><strong>Gradient</strong> = vector of all partial derivatives.</li>
          <li><strong>Direction of steepest ascent</strong> = direction of the gradient.</li></ol></div>` }
      },
      {
        id: 'multiple-integrals',
        title: 'Multiple Integrals',
        description: 'Integration over regions in 2D and 3D. Computing area, volume, mass, and total quantities.',
        prereqRecap: [
          { term: 'Definite Integral', definition: '$\\int_a^b f(x)\\,dx$ computes signed area under $f$ from $a$ to $b$.' },
          { term: 'Iterated Integration', definition: 'Integrating one variable at a time: $\\int\\int f(x,y)\\,dy\\,dx$.' },
          { term: 'Polar Coordinates', definition: '$(r, \\theta)$ where $x = r\\cos\\theta$, $y = r\\sin\\theta$. Useful for circular regions.' }
        ],
        whyExists: { html: `
          <p><strong>Double and triple integrals.</strong> A single integral accumulates a quantity over a one-dimensional interval, whereas a <strong>double integral</strong> $\\iint f(x,y)\\,dA$ accumulates a quantity over a planar region, computing volume under a surface, mass of a thin plate, or total surface charge. A <strong>triple integral</strong> extends accumulation to three-dimensional solids for volume and mass calculations.</p>
          <p><strong>Coordinate transformations.</strong> Regions with circular or spherical symmetry have simpler boundary limits in polar, cylindrical, or spherical coordinates than in Cartesian coordinates. The <strong>Jacobian</strong> ($r$ for polar, $r^2\\sin\\phi$ for spherical) supplies the area or volume scaling factor of the coordinate transformation.</p>
          <p><strong>Applications.</strong> Multiple integrals compute centers of mass, moments of inertia, and fluid flux in engineering, probabilities from joint densities in probability theory, and total charge from spatial densities in electromagnetism.</p>
          ${WHY('Iterated integration via Fubini\'s theorem', '<p>Fubini\'s theorem writes $\\iint_R f(x,y)\\,dA = \\int_a^b\\left(\\int_{c(x)}^{d(x)} f(x,y)\\,dy\\right)dx$. The inner integral holds $x$ fixed and integrates along $y$ over a vertical cross-section, and the outer integral sums those cross-sections along $x$. For continuous $f$ on a bounded region, either integration order gives the same value once the limits are adjusted.</p>')}
        ` },
        hook: { html: `
          <div class="callout callout-puzzle"><h4>Example: Volume Under a Paraboloid</h4>
          <p>The paraboloid $z = 4 - x^2 - y^2$ lies above the $xy$-plane over the disk $x^2 + y^2 \\leq 4$.</p>
          <p>Summing the heights $z = 4 - x^2 - y^2$ over small area elements $dA$ in that disk gives the enclosed volume as the <strong>double integral</strong> $\\iint (4 - x^2 - y^2)\\,dA$.</p></div>` },
        concept: { html: `
          <h4>Add up small squares</h4>
          <p>A square metal plate covers $0 \\leq x \\leq 2$, $0 \\leq y \\leq 2$, in meters. Its density at $(x, y)$ is $x^2 + y$ kilograms per square meter. To approximate its mass, partition the plate into four squares of side $1$ and evaluate the density at the center of each: $0.75$, $2.75$, $1.75$, and $3.75$. Each square has area $1$, so the estimate is $9$ kg. Sixteen squares of side $0.5$ give $9.25$ kg. As the squares shrink, the estimates settle at $\\frac{28}{3} \\approx 9.33$ kg.</p>
          <p>That limit is the <strong>double integral</strong> $\\iint_R f\\,dA$. If $f$ is a density, it gives a mass. If $f$ is a height and $f \\geq 0$, it gives the volume under the surface $z = f(x,y)$.</p>
          <h4>Integrate one direction at a time</h4>
          <p>Slicing avoids the limit of sums. Fix $x$ and add along $y$: $\\int_0^2 (x^2 + y)\\,dy = 2x^2 + 2$. This is the mass per meter of width for a thin strip at $x$. Now add the strips: $\\int_0^2 (2x^2 + 2)\\,dx = \\frac{16}{3} + 4 = \\frac{28}{3}$. Slicing the other way gives $\\frac{8}{3} + 2y$ first, and then the same total.</p>
          <div class="callout callout-key"><h4>Double Integrals</h4>
          <p><strong>Iterated Integrals (Fubini's Theorem):</strong> let $f$ be continuous and let $R$ be the region $a \\leq x \\leq b$, $g_1(x) \\leq y \\leq g_2(x)$ with continuous $g_1, g_2$. Then:</p>
          $$\\iint_R f(x,y)\\,dA = \\int_a^b \\int_{g_1(x)}^{g_2(x)} f(x,y)\\,dy\\,dx$$
          <p>Integrate the inner variable first, then the outer.</p></div>
          <h4>Read the limits from a sketch</h4>
          <p>Take the triangle with corners $(0,0)$, $(2,0)$, and $(0,4)$. For a fixed $x$ between $0$ and $2$, $y$ runs from $0$ up to the slanted side $y = 4 - 2x$. For a fixed $y$ between $0$ and $4$, $x$ runs from $0$ to $2 - \\frac{y}{2}$. The outer limits are always constants. If you change the order, find new limits from the sketch.</p>
          <div class="callout callout-key"><h4>Coordinate Systems</h4>
          <ul>
            <li><strong>Polar ($r, \\theta$):</strong> $dA = r\\,dr\\,d\\theta$. Use for circular symmetry.</li>
            <li><strong>Cylindrical ($r, \\theta, z$):</strong> $dV = r\\,dr\\,d\\theta\\,dz$. Polar + height.</li>
            <li><strong>Spherical ($\\rho, \\theta, \\phi$):</strong> $dV = \\rho^2 \\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta$. For spheres.</li>
          </ul></div>
          <p><strong>Origin of the polar Jacobian $r$:</strong> A small polar cell has radial side $dr$ and circular arc side $r\\,d\\theta$, because a fixed angular step $d\\theta$ spans a longer arc at larger radius $r$, giving $dA = r\\,dr\\,d\\theta$. For a disk of radius $a$, $\\int_0^{2\\pi}\\int_0^a r\\,dr\\,d\\theta = \\pi a^2$, matching the geometric area.</p>` },
        definition: { html: `
          <p><strong>Integral Theorems of Vector Calculus:</strong></p>
          <div class="callout callout-key"><h4>Green's Theorem (2D)</h4>
          <p>$\\oint_C (P\\,dx + Q\\,dy) = \\iint_D \\left(\\frac{\\partial Q}{\\partial x} - \\frac{\\partial P}{\\partial y}\\right)dA$</p>
          <p>Relates a line integral around a closed curve to a double integral over the enclosed region. It needs $C$ simple, closed, piecewise smooth, and positively (counterclockwise) oriented, and $P, Q$ with continuous partials on an open set containing $D$.</p></div>
          <div class="callout callout-key"><h4>Stokes' Theorem (3D surfaces)</h4>
          <p>$\\oint_C \\vec{F} \\cdot d\\vec{r} = \\iint_S (\\nabla \\times \\vec{F}) \\cdot d\\vec{S}$</p>
          <p>Relates a line integral to a surface integral of the curl. It needs an oriented piecewise smooth surface $S$, its boundary $C$ oriented to match the normal by the right-hand rule, and $\\vec{F}$ with continuous partials near $S$.</p></div>
          <div class="callout callout-key"><h4>Divergence Theorem</h4>
          <p>$\\oiint_S \\vec{F} \\cdot d\\vec{S} = \\iiint_E (\\nabla \\cdot \\vec{F})\\,dV$</p>
          <p>Relates a surface integral (flux) to a volume integral of the divergence. It needs $S$ to be the closed piecewise smooth boundary of the solid $E$, with outward normal, and $\\vec{F}$ with continuous partials on an open set containing $E$.</p></div>
          <p>These three theorems are higher-dimensional generalizations of the Fundamental Theorem of Calculus.</p>` },
        examples: [{
          title: 'Evaluating a Double Integral',
          problem: 'Compute $\\int_0^2 \\int_0^x (x + y)\\,dy\\,dx$.',
          steps: [
            { title: 'Integrate inner (with respect to $y$)', content: '$\\int_0^x (x+y)\\,dy = \\left[xy + \\frac{y^2}{2}\\right]_0^x = x \\cdot x + \\frac{x^2}{2} = x^2 + \\frac{x^2}{2} = \\frac{3x^2}{2}$', why: 'Treat $x$ as a constant when integrating with respect to $y$. Evaluate at the bounds $y = 0$ and $y = x$.' },
            { title: 'Integrate outer (with respect to $x$)', content: '$\\int_0^2 \\frac{3x^2}{2}\\,dx = \\frac{3}{2} \\cdot \\frac{x^3}{3}\\Big|_0^2 = \\frac{3}{2} \\cdot \\frac{8}{3} = 4$', why: 'Now $x$ is the variable. Standard power rule integration.' }
          ]
        }],
        exercises: [{
          difficulty: 'easy',
          question: 'In a double integral $\\int_a^b \\int_{c}^{d} f(x,y)\\,dy\\,dx$, which variable do you integrate first?',
          options: ['$x$', '$y$', 'Either', 'Neither'],
          correctIndex: 1,
          hint: '<p>Inner integral first.</p>',
          correctExplanation: 'The inner integral (closest to $f$) is integrated first: $y$.',
          wrongExplanations: { 0: 'The outer variable $x$ is integrated last.', 2: 'Order matters: inner first, then outer.', 3: 'Both are integrated.' }
        },
        {
          difficulty: 'medium',
          question: 'Convert $\\iint_R f(x,y)\\,dA$ to polar coordinates. What replaces $dA$?',
          options: ['$dr\\,d\\theta$', '$r\\,dr\\,d\\theta$', '$r^2\\,dr\\,d\\theta$', '$\\frac{1}{r}\\,dr\\,d\\theta$'],
          correctIndex: 1,
          hint: '<p>Jacobian of polar transformation.</p>',
          correctExplanation: 'Jacobian is $r$, so $dA = r\\,dr\\,d\\theta$.',
          wrongExplanations: { 0: 'Missing the $r$ factor.', 2: '$r^2$ is for spherical.', 3: 'Jacobian multiplies, not divides.' }
        },
        {
          difficulty: 'medium',
          question: 'What does $\\iiint_E 1\\,dV$ compute?',
          options: ['The volume of $E$', 'The surface area of $E$', 'The boundary curve of $E$', 'The average value of $E$'],
          correctIndex: 0,
          hint: '<p>Integrating 1 over a region measures the size of that region.</p>',
          correctExplanation: '$\\iiint_E 1\\,dV$ adds one unit of volume over every small volume piece in $E$, so it gives the volume of $E$.',
          wrongExplanations: {
            1: 'Surface area uses a surface integral, not a volume integral.',
            2: 'A boundary curve belongs to a line integral, not a triple integral over a region.',
            3: 'Average value requires dividing the integral by the volume of the region.'
          }
        }],
        freeResponse: [
          { difficulty: 'easy', question: '$\\int_0^1 \\int_0^1 1\\,dy\\,dx =$? (area of unit square)', accept: [1, '1'], placeholder: 'Number', explanation: '$\\int_0^1 1\\,dx = 1$. Total: $1$.' },
          { difficulty: 'easy', question: '$\\int_0^2 \\int_0^1 x\\,dy\\,dx =$?', accept: [2, '2'], placeholder: 'Number', explanation: 'Inner: $\\int_0^1 x\\,dy = x$. Outer: $\\int_0^2 x\\,dx = 2$.' },
          { difficulty: 'medium', question: '$\\int_0^1 \\int_0^x y\\,dy\\,dx =$?', accept: ['1/6'], placeholder: 'Fraction', explanation: 'Inner: $\\frac{x^2}{2}$. Outer: $\\int_0^1 \\frac{x^2}{2}\\,dx = \\frac{1}{6}$.' },
          { difficulty: 'medium', question: 'In polar coordinates, $dA =$?', accept: ['r dr dtheta', 'r*dr*dtheta'], placeholder: 'e.g. x dx dy', explanation: '$dA = r\\,dr\\,d\\theta$. The $r$ is the Jacobian.' },
          { difficulty: 'hard', question: 'In polar, the area of the unit disk ($r \\leq 1$) using $\\int\\int r\\,dr\\,d\\theta$:', accept: ['pi', '\\pi', '3.14'], placeholder: 'Area', explanation: '$\\int_0^{2\\pi}\\int_0^1 r\\,dr\\,d\\theta = 2\\pi \\cdot \\frac{1}{2} = \\pi$.' },
    { difficulty: 'easy', question: 'Let $R$ be the rectangle $0 \\le x \\le 4$, $0 \\le y \\le 3$. What is $\\iint_R 5\\,dA$?', accept: [60], placeholder: 'Number', hint: '<p>A constant comes out of the integral.</p>', explanation: 'The integral is the constant times the area: $5 \\cdot 12 = 60$.' },
    { difficulty: 'medium', question: '$\\int_0^1 \\int_0^2 xy\\,dx\\,dy =$?', accept: [1, '1'], placeholder: 'Number', explanation: '$\\int_0^1 [x^2y/2]_0^2 dy = \\int_0^1 2y\\,dy = [y^2]_0^1 = 1$.' },
    { difficulty: 'easy', question: 'For a region $R$, $\\iint_R f\\,dA = 7$ and $\\iint_R g\\,dA = 4$. What is $\\iint_R (3f - 2g)\\,dA$?', accept: [13], placeholder: 'Number', hint: '<p>Integrals add, and constant factors move in front.</p>', explanation: 'The integral of a sum is the sum of the integrals, and constant factors move in front. So the value is $3 \\cdot 7 - 2 \\cdot 4 = 21 - 8 = 13$.' },
    { difficulty: 'hard', question: '$\\int_0^1 \\int_0^x 2\\,dy\\,dx =$?', accept: [1, '1'], placeholder: 'Number', explanation: '$\\int_0^1 2x\\,dx = [x^2]_0^1 = 1$.' },
    { difficulty: 'easy', question: '$\\int_0^1 \\int_0^1 (x + y)\\,dx\\,dy =$?', accept: [1, '1'], placeholder: 'Number', explanation: '$\\int_0^1 [x^2/2 + xy]_0^1\\,dy = \\int_0^1 (1/2 + y)\\,dy = 1/2 + 1/2 = 1$.' },
    { difficulty: 'hard', question: 'Use polar coordinates to find the area of the ring $4 \\le x^2 + y^2 \\le 25$. Write your answer with pi.', accept: ['21pi'], placeholder: 'e.g. 13pi/2', hint: '<p>Integrate r from the inner radius to the outer radius.</p>', explanation: 'The radius runs from 2 to 5. So the area is $\\int_0^{2\\pi}\\int_{2}^{5} r\\,dr\\,d\\theta = 21\\pi$.' },
    { difficulty: 'medium', question: 'The triangle $R$ is given by $0 \\le y \\le x \\le 3$. What is $\\iint_R (x + y)\\,dA$?', accept: ['27/2'], placeholder: 'e.g. 13/11', hint: '<p>Let y run from the lower edge to the line, then integrate over x.</p>', explanation: 'The inner integral from 0 to $x$ is $x^2 + \\frac{x^2}{2} = \\frac{3x^2}{2}$. Then $\\int_0^{3} \\frac{3x^2}{2}\\,dx = \\frac{27}{2}$.' },
    { difficulty: 'medium', question: 'The region is $0 \\le x \\le 3$, $0 \\le y \\le 2x$. To change the order to $dx\\,dy$, the outer integral runs over $y$ from 0 to which number?', accept: [6], placeholder: 'Number', hint: '<p>Find the largest height that the region reaches.</p>', explanation: 'The top edge $y = 2x$ is highest at $x = 3$, so $y$ runs from 0 to $2 \\cdot 3 = 6$.' },
    { difficulty: 'medium', question: 'Let $R$ be the rectangle $0 \\le x \\le 2$, $0 \\le y \\le 3$. What is $\\iint_R (3x + 2y)\\,dA$?', accept: [36], placeholder: 'Number', hint: '<p>Integrate one variable at a time and keep the other constant.</p>', explanation: 'The term $3x$ gives $\\frac{3 \\cdot 2^2 \\cdot 3}{2} = 18$, and $2y$ gives $\\frac{2 \\cdot 2 \\cdot 3^2}{2} = 18$. The sum is $18 + 18 = 36$.' },
    { difficulty: 'hard', question: 'Let $x = 2u + v$ and $y = u + 3v$. What is the absolute value of the Jacobian determinant $\\frac{\\partial(x,y)}{\\partial(u,v)}$?', accept: [5], placeholder: 'Number', hint: '<p>Arrange the four partial derivatives in a two by two determinant.</p>', explanation: 'The determinant is $2 \\cdot 3 - 1 \\cdot 1 = 5$, and its absolute value is $|5| = 5$.' },
    { difficulty: 'hard', question: 'Volume of solid under $z = 4 - x^2 - y^2$ above $xy$-plane:', accept: ['8pi', '25.13'], placeholder: 'Volume', explanation: 'Use polar: $\\int_0^{2\\pi}\\int_0^2 (4-r^2)r\\,dr\\,d\\theta = 2\\pi[2r^2 - r^4/4]_0^2 = 8\\pi$.' },
    { difficulty: 'easy', question: '$\\int_0^{3} \\int_0^{4} 2x\\,dy\\,dx =$?', accept: [36], placeholder: 'Number', hint: '<p>The inner variable does not appear in the integrand.</p>', explanation: 'The inner integral is $2x \\cdot 4 = 8x$. Its antiderivative is $4x^2$, so the value is $4 \\cdot 3^2 = 36$.' },
    { difficulty: 'medium', question: 'The box $B$ is $0 \\le x \\le 2$, $0 \\le y \\le 3$, $0 \\le z \\le 4$. What is $\\iiint_B z\\,dV$?', accept: [48], placeholder: 'Number', hint: '<p>Integrate over z first.</p>', explanation: 'The integral over $z$ is $\\frac{16}{2}$. Multiply by the area of the base: $6 \\cdot 8 = 48$.' },
    { difficulty: 'hard', question: 'The solid cylinder $E$ is given by $x^2 + y^2 \\le 9$ and $0 \\le z \\le 4$. Use cylindrical coordinates to find $\\iiint_E z\\,dV$. Write your answer with pi.', accept: ['72pi'], placeholder: 'e.g. 13pi/3', hint: '<p>Use dV = r dr dθ dz and integrate one variable at a time.</p>', explanation: '$\\int_0^{2\\pi}\\int_0^{3}\\int_0^{4} zr\\,dz\\,dr\\,d\\theta = 72\\pi$.' },
    { difficulty: 'medium', question: 'The region $R$ lies between the curves $y = x^2$ and $y = x + 2$. Find its area, $\\iint_R 1\\,dA$.', accept: [4.5, '9/2'], placeholder: 'Number', explanation: 'The curves meet where $x^2 = x + 2$, at $x = -1$ and $x = 2$. Then $\\int_{-1}^{2} \\int_{x^2}^{x+2} 1\\,dy\\,dx = \\int_{-1}^{2} (x + 2 - x^2)\\,dx = \\frac{9}{2}$.' },
    { difficulty: 'hard', question: 'Reverse the order to evaluate $\\int_0^1 \\int_y^1 e^{x^2}\\,dx\\,dy$ to 3 decimals.', accept: [0.859], tolerance: 0.0006, placeholder: 'Number', explanation: 'The region is $0 \\le y \\le x \\le 1$, so the integral is $\\int_0^1 x e^{x^2}\\,dx = \\frac{e - 1}{2} \\approx 0.859$.' },
    { difficulty: 'medium', question: 'Let $D$ be the disk $x^2 + y^2 \\le 4$. What is $\\iint_D (x^2 + y^2)\\,dA$? Write your answer with pi.', accept: ['8pi'], placeholder: 'e.g. 13pi/3', hint: '<p>In polar coordinates the integrand depends on r only.</p>', explanation: 'In polar coordinates the integral is $\\int_0^{2\\pi}\\int_0^{2} r^3\\,dr\\,d\\theta = 8\\pi$.' },
    { difficulty: 'hard', question: 'What is the area of the region $\\frac{x^2}{9} + \\frac{y^2}{4} \\le 1$? Write your answer with pi.', accept: ['6pi'], placeholder: 'e.g. 13pi/2', hint: '<p>Stretch the unit disk in each direction.</p>', explanation: 'Set $x = 3u$ and $y = 2v$. The region becomes the unit disk, and the Jacobian is $3 \\cdot 2 = 6$. The area is $6\\pi$.' },
    { difficulty: 'easy', question: 'Work out the inner integral $\\int_0^{3} 2xy\\,dy$. Write the result as an expression in $x$.', accept: ['9x', '9*x'], placeholder: 'Expression', hint: '<p>Treat x as a constant.</p>', explanation: 'With $x$ constant, the antiderivative is $xy^2$. From 0 to 3 this gives $9x$.' },
    { difficulty: 'hard', question: 'Use spherical coordinates to find the volume of a ball of radius 3. Write your answer with pi.', accept: ['36pi'], placeholder: 'e.g. 13pi/5', hint: '<p>Integrate over the radius and both angles with the spherical volume element.</p>', explanation: '$\\int_0^{2\\pi}\\int_0^{\\pi}\\int_0^{3} \\rho^2 \\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta = 36\\pi$.' },
    { difficulty: 'easy', question: 'In cylindrical: $x = r\\cos\\theta$, $y = r\\sin\\theta$. Volume element $dV =$?', accept: ['r dr dtheta dz', 'r dz dr dtheta'], placeholder: 'Element', explanation: '$dV = r\\,dr\\,d\\theta\\,dz$.' },
    { difficulty: 'hard', question: 'A thin plate with even density fills the triangle with corners $(0,0)$, $(6,0)$, and $(0,4)$. What is the $x$-coordinate of its center of mass?', accept: ['2'], placeholder: 'e.g. 13/11', hint: '<p>Divide the integral of x over the triangle by its area.</p>', explanation: 'The area is $12$. The slanted side is $y = 4\\left(1 - \\frac{x}{6}\\right)$, so $\\iint x\\,dA = \\int_0^{6} x \\cdot 4\\left(1 - \\frac{x}{6}\\right)dx = 24$. Dividing by the area gives $\\frac{6}{3} = 2$.' },
    { difficulty: 'medium', question: 'Find the average value of $f(x,y) = xy^2$ on the rectangle $0 \\leq x \\leq 2$, $0 \\leq y \\leq 3$.', accept: [3, '3'], placeholder: 'Number', explanation: 'The integral is $\\int_0^2 x\\,dx \\cdot \\int_0^3 y^2\\,dy = 2 \\cdot 9 = 18$. Divide by the area $6$ to get the average, $3$.' },
    { difficulty: 'hard', question: 'Jacobian for polar: $|J| = $ ?', accept: ['r'], placeholder: 'Factor', explanation: '$x = r\\cos\\theta, y = r\\sin\\theta$. $|J| = r$.' },
    { difficulty: 'easy', question: 'The region $R$ is given by $0 \\le y \\le x \\le 5$. What is $\\iint_R 1\\,dA$?', accept: ['25/2'], placeholder: 'e.g. 13/11', hint: '<p>The double integral of one is the area of the region.</p>', explanation: 'The integral is $\\int_0^{5} x\\,dx = \\frac{25}{2}$.' },
    { difficulty: 'hard', question: 'The integral of $e^{-(x^2+y^2)}$ over the whole plane equals $\\pi$. What is $\\iint_{\\mathbb{R}^2} e^{-2(x^2+y^2)}\\,dA$, to 4 decimals?', accept: [1.5708], tolerance: 0.00006, placeholder: 'Number', hint: '<p>Change to polar coordinates and substitute for the exponent.</p>', explanation: 'In polar coordinates, with $u = 2r^2$, the integral is $\\frac{\\pi}{2} \\approx 1.5708$.' },
    { difficulty: 'medium', question: 'What is the average value of $f(x,y) = x + y$ on the rectangle $0 \\le x \\le 4$, $0 \\le y \\le 6$?', accept: ['5'], placeholder: 'e.g. 13/11', hint: '<p>Divide the double integral by the area.</p>', explanation: 'On this rectangle the average of $x$ is $\\frac{4}{2}$ and the average of $y$ is $\\frac{6}{2}$. The average of a sum is the sum of the averages: $\\frac{4}{2} + \\frac{6}{2} = 5$.' },
    { difficulty: 'hard', question: 'The plane $\\frac{x}{2} + \\frac{y}{3} + \\frac{z}{4} = 1$ and the three coordinate planes bound a solid in the first octant, where $x, y, z \\ge 0$. What is its volume?', accept: ['4'], placeholder: 'e.g. 13/11', hint: '<p>The base is a triangle in the xy-plane and the height shrinks to zero.</p>', explanation: 'The solid is a pyramid on a right triangle with legs 2 and 3, and its height is 4. The volume is $\\frac{1}{3} \\cdot \\frac{2 \\cdot 3}{2} \\cdot 4 = 4$.' },
    { difficulty: 'medium', question: 'A plate covers $0 \\le x \\le 4$, $0 \\le y \\le 2$, with lengths in cm. Its density at $(x,y)$ is $3x$ g/cm². What is its mass in grams?', accept: [48], placeholder: 'Number', hint: '<p>Integrate the density over the plate.</p>', explanation: 'The mass is $\\int_0^{4}\\int_0^{2} 3x\\,dy\\,dx = \\frac{3 \\cdot 16 \\cdot 2}{2} = 48$ g.' },
    { difficulty: 'hard', question: 'Improper double integral: $\\iint_{\\mathbb{R}^2} e^{-(x^2+y^2)}\\,dA =$?', accept: ['pi', '\\pi'], placeholder: 'Value', explanation: 'Gaussian integral in 2D: $\\pi$. (Related to $\\int e^{-x^2}dx = \\sqrt{\\pi}$.)' }
        ],
        stepBuilder: [
          { difficulty: 'medium', question: 'Evaluate $\\int_0^2 \\int_0^x (x+y)\\,dy\\,dx$.', steps: [
            { content: 'Inner: $\\int_0^x (x+y)\\,dy = [xy + y^2/2]_0^x = x^2 + x^2/2 = 3x^2/2$.' },
            { content: 'Outer: $\\int_0^2 \\frac{3x^2}{2}\\,dx = \\frac{3}{2} \\cdot \\frac{8}{3} = 4$.' }
          ], explanation: 'Inner integral treats $x$ as constant. Then integrate result over $x$.' }
        ],
        matching: [
          { difficulty: 'easy', instruction: 'Match coordinate system to its volume element:', pairs: [
            { left: 'Cartesian', right: '$dx\\,dy\\,dz$' },
            { left: 'Polar/Cylindrical', right: '$r\\,dr\\,d\\theta\\,dz$' },
            { left: 'Spherical', right: '$\\rho^2\\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta$' }
          ] }
        ],
        fillBlanks: [
          { difficulty: 'medium', context: 'Polar conversion:', expression: 'In polar coordinates, $dA = $ {{0}} $dr\\,d\\theta$.', blanks: [ { accept: ['r'], size: 3 } ], explanation: 'The Jacobian of the polar transformation is $r$.' }
        ],
        stuckGuide: { html: `<div class="callout callout-tip"><h4> Multiple Integral Strategy</h4>
          <ol><li><strong>Sketch the region.</strong> Understand its boundaries before setting up limits.</li>
          <li><strong>Choose coordinates:</strong> Use polar coordinates for circular regions and spherical coordinates for spherical regions.</li>
          <li><strong>Set up limits:</strong> Inner limits can be functions of the outer variable. Outer limits are constants.</li>
          <li><strong>Include the Jacobian:</strong> $r$ for polar/cylindrical, $\\rho^2\\sin\\phi$ for spherical.</li></ol></div>` }
      }
    ]
  });
})();
