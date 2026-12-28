/* ============================================================
   MODULE 6: Calculus 2
   Integration, Techniques, Sequences & Series
   ============================================================ */
(function() {
  if (!window.MATH_MODULES) window.MATH_MODULES = [];
  const WHY = (title, body) => `<div class="why-box"><div class="why-box-header" onclick="MathEngine.toggleWhyBox(this)">${title}</div><div class="why-box-body">${body}</div></div>`;
  const integralFigure = (() => {
    const segments = [
      [[100, 180], [160, 60], [200, 80]],
      [[200, 80], [260, 110], [300, 50]],
      [[300, 50], [330, 20], [360, 40]]
    ];
    const a = 120, b = 300, axisY = 200;
    const point = (segment, t) => segment[0].map((value, i) =>
      (1 - t) ** 2 * value + 2 * (1 - t) * t * segment[1][i] + t ** 2 * segment[2][i]);
    const parameterAtX = (segment, x) => {
      let lo = 0, hi = 1;
      for (let i = 0; i < 48; i++) {
        const mid = (lo + hi) / 2;
        if (point(segment, mid)[0] < x) lo = mid;
        else hi = mid;
      }
      return (lo + hi) / 2;
    };
    const curveAtX = x => {
      const segment = segments.find(s => x >= s[0][0] && x <= s[2][0]);
      return point(segment, parameterAtX(segment, x));
    };
    const startT = parameterAtX(segments[0], a);
    const startPoint = point(segments[0], startT);
    // De Casteljau subdivision gives the exact remainder of the first
    // quadratic after a. The fill and slices therefore follow the same curve.
    const remainderControl = segments[0][1].map((value, i) =>
      (1 - startT) * value + startT * segments[0][2][i]);
    const endPoint = curveAtX(b);
    const curvePath = `M ${segments[0][0].join(' ')} ` + segments
      .map(s => `Q ${s[1].join(' ')} ${s[2].join(' ')}`).join(' ');
    const areaPath = `M ${startPoint.join(' ')} Q ${remainderControl.join(' ')} ${segments[0][2].join(' ')} Q ${segments[1][1].join(' ')} ${segments[1][2].join(' ')} L ${b} ${axisY} L ${a} ${axisY} Z`;
    const slices = Array.from({ length: 9 }, (_, i) => {
      const x = a + (b - a) * i / 8;
      return `<line data-figure="slice" x1="${x}" y1="${curveAtX(x)[1]}" x2="${x}" y2="${axisY}" stroke="var(--accent-blue)" stroke-width="0.7" opacity="0.35"/>`;
    }).join('\n  ');
    return `<svg viewBox="0 0 400 230" width="400" height="230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The definite integral is the area between a positive curve and the x-axis from a to b">
  <title>Definite integral as accumulated area</title>
  <desc>The shaded region follows the blue curve exactly between the vertical boundaries at a and b. The curve is above the x-axis on this interval, so the integral and the shaded area are positive.</desc>
  <line data-figure="axis" x1="40" y1="${axisY}" x2="380" y2="${axisY}" stroke="var(--text-secondary)" stroke-width="1"/>
  <line x1="60" y1="20" x2="60" y2="210" stroke="var(--text-secondary)" stroke-width="1"/>
  <path data-figure="area" d="${areaPath}" fill="var(--accent-blue)" fill-opacity="0.15" stroke="none"/>
  ${slices}
  <path data-figure="curve" d="${curvePath}" fill="none" stroke="var(--accent-blue)" stroke-width="2.5"/>
  <line data-figure="boundary-a" x1="${a}" y1="${startPoint[1]}" x2="${a}" y2="${axisY}" stroke="var(--accent-green)" stroke-width="1.5" stroke-dasharray="4,3"/>
  <line data-figure="boundary-b" x1="${b}" y1="${endPoint[1]}" x2="${b}" y2="${axisY}" stroke="var(--accent-green)" stroke-width="1.5" stroke-dasharray="4,3"/>
  <text x="${a}" y="215" fill="var(--accent-green)" font-size="12" text-anchor="middle" font-family="Inter,sans-serif">a</text>
  <text x="${b}" y="215" fill="var(--accent-green)" font-size="12" text-anchor="middle" font-family="Inter,sans-serif">b</text>
  <text x="365" y="38" fill="var(--accent-blue)" font-size="12" font-family="Inter,sans-serif">f(x)</text>
  <text x="210" y="165" fill="var(--text-primary)" font-size="12" text-anchor="middle" font-family="Inter,sans-serif">shaded area</text>
  <text x="210" y="184" fill="var(--text-primary)" font-size="12" text-anchor="middle" font-family="Inter,sans-serif">= ∫ₐᵇ f(x)dx</text>
</svg>`;
  })();
  window.MATH_MODULES.push({
    id: 'calculus-2',
    order: 10,
    title: 'Calculus 2A: Integration Techniques and Taylor Series',
    description: 'Work through integration fundamentals, integration techniques, and Taylor series, building on Calculus 1B: Rules, Applications, and the Integral.',
    topics: [
      {
        id: 'integration-fundamentals',
        title: 'Integration Fundamentals',
        description: 'The reverse of differentiation and the accumulation of area. The Fundamental Theorem of Calculus unites the two.',
        prereqRecap: [
          { term: 'Derivative', definition: '$f\'(x)$ measures the instantaneous rate of change of $f$. Module 7.' },
          { term: 'Area', definition: 'The amount of two-dimensional space enclosed by a shape.' },
          { term: 'Antiderivative', definition: 'A function $F$ where $F\' = f$. Example: $F(x) = x^3/3$ is an antiderivative of $f(x) = x^2$.' }
        ],
        whyExists: { html: `
          <p><strong>Why does integration exist?</strong> Differentiation can find velocity from position. Integrating velocity gives the change in position; an initial position determines the position itself. More broadly, integration computes <strong>accumulated totals</strong> from rates: distance from speed, profit change from marginal profit, and mass from density over a region.</p>
          <p><strong>Why is area under a curve the answer?</strong> If a car moves at speed $v(t)$, in a tiny time interval $dt$, it covers $v(t)\\,dt$ distance. The total distance is the sum of all these tiny rectangles: $\\sum v(t_i)\\Delta t$. As $\\Delta t \\to 0$, this Riemann sum becomes $\\int v(t)\\,dt$. The integral IS the area because area is what accumulation looks like geometrically.</p>
          <p><strong>The Fundamental Theorem of Calculus (FTC):</strong> If $f$ is continuous on $[a,b]$ and $F$ is an antiderivative of $f$ there, then $\\int_a^b f(x)\\,dx = F(b) - F(a)$. A definite integral is a number describing signed accumulation; an indefinite integral denotes a family of antiderivatives on an interval. The theorem connects these ideas under its hypotheses.</p>
          ${WHY('Why is FTC true?', '<p>For continuous $f$, define $G(x) = \\int_a^x f(t)\\,dt$. For $h \\ne 0$, the difference quotient is $\\frac{G(x+h) - G(x)}{h} = \\frac{1}{h}\\int_x^{x+h} f(t)\\,dt$. Continuity makes this average approach $f(x)$ as $h \\to 0$. So $G\'(x)=f(x)$ at interior points. An antiderivative differs from $G$ by a constant on the interval, which yields the endpoint formula.</p>')}
        ` },
        hook: { html: `
          <div class="callout callout-puzzle"><h4> Puzzle: Distance from Speed</h4>
          <p>A car accelerates: its speed at time $t$ is $v(t) = 2t$ m/s. How far does it travel from $t = 0$ to $t = 5$?</p>
          <p>Distance = area under the velocity curve = area of a triangle with base $5$ and height $10$: $\\frac{1}{2}(5)(10) = 25$ m. This "area under the curve" idea IS integration: $\\int_0^5 2t\\,dt = [t^2]_0^5 = 25$.</p></div>` },
        concept: { html: `

<div class="math-diagram">
${integralFigure}
</div>
<p class="math-diagram-label">The definite integral ∫ₐᵇ f(x)dx equals the signed area under the curve</p>

          <p>The <strong>definite integral</strong> $\\int_a^b f(x)\\,dx$ computes the <strong>signed area</strong> between $f(x)$ and the x-axis from $x = a$ to $x = b$. Area above the x-axis is positive; area below is negative.</p>

          <div class="callout callout-key"><h4>Fundamental Theorem of Calculus</h4>
          <p>The FTC is the central result of calculus. It connects the two main operations (differentiation and integration):</p>
          <p><strong>Part 1 (FTC1):</strong> If $f$ is continuous on $[a,b]$ and $F(x) = \\int_a^x f(t)\\,dt$, then $F'(x) = f(x)$.</p>
          <p>Interpretation: the derivative of the area function is the original function. Differentiation undoes integration.</p>
          <p><strong>Part 2 (FTC2):</strong> If $f$ is continuous on $[a,b]$ and $F' = f$ on that interval, then $\\int_a^b f(x)\\,dx = F(b) - F(a)$.</p>
          <p>Interpretation: an antiderivative defined across the whole interval gives the signed accumulation by its endpoint change. Check continuity and domain before applying the formula: $1/x$ on $[-1,1]$ cannot be evaluated across zero this way.</p></div>

          <div class="callout callout-key"><h4>Properties of Definite Integrals</h4>
          <ul>
            <li><strong>Linearity:</strong> $\\int_a^b [\\alpha f + \\beta g]\\,dx = \\alpha\\int_a^b f\\,dx + \\beta\\int_a^b g\\,dx$</li>
            <li><strong>Additivity:</strong> $\\int_a^c f\\,dx = \\int_a^b f\\,dx + \\int_b^c f\\,dx$</li>
            <li><strong>Reversal:</strong> $\\int_a^b f\\,dx = -\\int_b^a f\\,dx$</li>
            <li><strong>Zero width:</strong> $\\int_a^a f\\,dx = 0$</li>
            <li><strong>Comparison:</strong> If $f(x) \\geq 0$ on $[a,b]$, then $\\int_a^b f\\,dx \\geq 0$</li>
            <li><strong>Symmetry:</strong> If $f$ is even, $\\int_{-a}^a f = 2\\int_0^a f$. If $f$ is odd, $\\int_{-a}^a f = 0$.</li>
          </ul></div>

          <div class="callout callout-key"><h4>Complete Table of Basic Antiderivatives</h4>
          <ul>
            <li>$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$ (for $n \\neq -1$)</li>
            <li>$\\int \\frac{1}{x}\\,dx = \\ln|x| + C$</li>
            <li>$\\int e^x\\,dx = e^x + C$, \\ $\\int a^x\\,dx = \\frac{a^x}{\\ln a} + C$</li>
            <li>$\\int \\sin x\\,dx = -\\cos x + C$, \\ $\\int \\cos x\\,dx = \\sin x + C$</li>
            <li>$\\int \\sec^2 x\\,dx = \\tan x + C$, \\ $\\int \\csc^2 x\\,dx = -\\cot x + C$</li>
            <li>$\\int \\sec x\\tan x\\,dx = \\sec x + C$, \\ $\\int \\csc x\\cot x\\,dx = -\\csc x + C$</li>
            <li>$\\int \\frac{1}{1+x^2}\\,dx = \\tan^{-1}x + C$, \\ $\\int \\frac{1}{\\sqrt{1-x^2}}\\,dx = \\sin^{-1}x + C$</li>
          </ul>
          <p><strong>The $+C$:</strong> Since the derivative of a constant is zero, any constant could have been present before differentiation. The $+C$ represents the entire family of antiderivatives.</p></div>

          <div class="callout callout-key"><h4>Net Change Theorem</h4>
          <p>$\\int_a^b F'(x)\\,dx = F(b) - F(a)$. The integral of a rate of change gives the total change.</p>
          <p>Applications: Total distance = $\\int |v(t)|\\,dt$. Displacement = $\\int v(t)\\,dt$. Total growth = $\\int \\text{growth rate}\\,dt$.</p></div>` },
        definition: { html: `
          <p><strong>Riemann Sum Definition:</strong></p>
          <div class="math-block">$$\\int_a^b f(x)\\,dx = \\lim_{n \\to \\infty} \\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x$$</div>
          <p>where $\\Delta x = \\frac{b-a}{n}$ and $x_i^*$ is a sample point in the $i$-th subinterval.</p>
          <div class="callout callout-notation"><h4> Notation</h4>
          <p>$\\int$ is an elongated "S" for "sum." $dx$ indicates the variable of integration and the infinitesimal width. $C$ in indefinite integrals is the constant of integration: since $\\frac{d}{dx}[C] = 0$, any constant could be there.</p></div>` },
        examples: [{
          title: 'Evaluating a Definite Integral',
          problem: 'Compute $\\int_1^3 (3x^2 - 2x + 1)\\,dx$.',
          steps: [
            { title: 'Find the antiderivative', content: '$F(x) = x^3 - x^2 + x$', why: 'Antidifferentiate term by term: $\\int 3x^2 = x^3$, $\\int -2x = -x^2$, $\\int 1 = x$.' },
            { title: 'Evaluate at bounds', content: '$F(3) - F(1) = (27 - 9 + 3) - (1 - 1 + 1) = 21 - 1 = 20$', why: 'FTC Part 2: substitute upper limit, subtract value at lower limit.' }
          ]
        }],
        flashCards: [
      { type: 'define', front: 'What is an integral?', back: 'Signed area between f(x) and x-axis from a to b. Above = positive, below = negative.' },
      { type: 'why', front: 'Why is integration reverse of differentiation?', back: 'Fundamental Theorem: accumulating tiny rates rebuilds the total. If F is an antiderivative of f, integral = F(b)-F(a).' },
      { type: 'how', front: 'How does u-substitution work?', back: 'When the integrand has f(g(x)) times the derivative of g(x), let u = g(x). This reverses the chain rule.' },
      { type: 'why', front: 'Why does +C matter?', back: 'Many functions share the same derivative. $x^2$ and $x^2+5$ both give 2x. +C includes all antiderivatives.' }
    ],
    exercises: [{
          difficulty: 'easy',
          question: 'What is $\\int_0^2 3x^2\\,dx$?',
          options: ['$6$', '$8$', '$12$', '$4$'],
          correctIndex: 1,
          hint: '<p>Antiderivative of $3x^2$ is $x^3$.</p>',
          correctExplanation: '$[x^3]_0^2 = 8 - 0 = 8$.',
          wrongExplanations: { 0: '$2^3 = 8$, not 6.', 2: 'Check: $2^3 = 8$.', 3: '$2^2 = 4 \\neq 2^3$.' }
        },{
          difficulty: 'easy',
          question: '$\\int x^3\\,dx =$?',
          options: ['$3x^2 + C$', '$\\frac{x^4}{4} + C$', '$x^4 + C$', '$\\frac{x^3}{3} + C$'],
          correctIndex: 1,
          hint: '<p>Power rule: add 1 to exponent, divide by new exponent.</p>',
          correctExplanation: '$\\int x^3\\,dx = \\frac{x^{3+1}}{3+1} + C = \\frac{x^4}{4} + C$.',
          wrongExplanations: { 0: 'That is the derivative, not the integral.', 2: 'Missing the $1/4$ coefficient.', 3: 'Wrong exponent: $3+1=4$, not 3.' }
        },{
          difficulty: 'medium',
          question: '$\\int_0^{\\pi} \\sin x\\,dx =$?',
          options: ['$0$', '$1$', '$2$', '$-2$'],
          correctIndex: 2,
          hint: '<p>Antiderivative of $\\sin x$ is $-\\cos x$.</p>',
          correctExplanation: '$[-\\cos x]_0^{\\pi} = -\\cos\\pi - (-\\cos 0) = -(-1) + 1 = 2$.',
          wrongExplanations: { 0: 'The function is non-negative on $[0,\\pi]$, so the area is positive.', 1: '$-(-1) + 1 = 2$, not 1.', 3: 'Watch the signs: $-\\cos\\pi = 1$ and $-\\cos 0 = -1$.' }
        },{
          difficulty: 'hard',
          question: 'FTC Part 1: If $F(x) = \\int_1^x t^2\\,dt$, then $F\'(x) =$?',
          options: ['$x^2$', '$\\frac{x^3}{3} - \\frac{1}{3}$', '$2x$', '$\\int_1^x 2t\\,dt$'],
          correctIndex: 0,
          hint: '<p>FTC Part 1: $\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x)$.</p>',
          correctExplanation: 'FTC Part 1: the derivative of the integral is the integrand evaluated at $x$: $F\'(x) = x^2$.',
          wrongExplanations: { 1: 'That is $F(x)$ itself, not $F\'(x)$.', 2: 'That is $F\'\'(x) = 2x$.', 3: 'FTC says $F\'(x) = f(x)$ directly.' }
        },

    /* Intuition: estimating integrals */
    {
      question: 'Without computing, which is larger: $\\int_0^1 x\\,dx$ or $\\int_0^1 x^2\\,dx$? Explain why.',
      type: 'mc',
      options: ['$\\int_0^1 x\\,dx$ is larger', '$\\int_0^1 x^2\\,dx$ is larger', 'They are equal', 'Cannot determine'],
      correctIndex: 0,
      solution: { steps: ['For $0 < x < 1$, we have $x > x^2$ (because squaring a fraction makes it smaller).', 'Since $x > x^2$ on $[0,1]$, the area under x is larger.', 'Compute: $\\int_0^1 x\\,dx = 1/2$ and $\\int_0^1 x^2\\,dx = 1/3$. And $1/2 > 1/3$.'] }
    },
    {
      question: 'If F(x) is an antiderivative of f(x), and $F(2) = 5$, $F(5) = 11$, what is the integral of f(x) from 2 to 5?',
      type: 'mc',
      options: ['6', '16', '-6', 'Cannot determine'],
      correctIndex: 0,
      solution: { steps: ['By the Fundamental Theorem: $\\int_a^b f(x)\\,dx = F(b) - F(a)$.', '$F(5) - F(2) = 11 - 5 = 6$.'] }
    },
    {
      question: 'The integral of a constant c from a to b equals:',
      type: 'mc',
      options: ['c(b-a)', 'c(a-b)', 'c', '0'],
      correctIndex: 0,
      solution: { steps: ['The area of a rectangle with height c and width (b-a) is c(b-a).', 'Algebraically: antiderivative of c is cx, so [cx] from a to b = cb - ca = c(b-a).'] }
    }
    ],
        freeResponse: [
          { difficulty: 'easy', question: '$\\int 5\\,dx =$? (include + C)', accept: ['5x + C', '5x+C'], placeholder: 'Expression', explanation: '$\\int 5\\,dx = 5x + C$.' },
          { difficulty: 'easy', question: '$\\int_0^1 2x\\,dx =$?', accept: [1, '1'], placeholder: 'Number', explanation: '$[x^2]_0^1 = 1$.' },
          { difficulty: 'easy', question: '$\\int x^4\\,dx =$? (include + C)', accept: ['x^5/5 + C', '(1/5)x^5 + C'], placeholder: 'Expression', explanation: '$\\frac{x^5}{5} + C$.' },
          { difficulty: 'medium', question: '$\\int_1^{e^2} \\frac{5}{x}\\,dx =$?', accept: [10], placeholder: 'e.g. 7', hint: '<p>The antiderivative of one over x is a logarithm.</p>', explanation: '$\\left[5\\ln x\\right]_1^{e^2} = 5 \\cdot 2 = 10$, because $\\ln 1$ is zero.' },
          { difficulty: 'medium', question: '$\\int_0^{\\pi/2} (3\\cos x + 5\\sin x)\\,dx =$?', accept: [8], placeholder: 'Number', hint: '<p>Integrate each term on its own, then use both limits.</p>', explanation: '$\\left[3\\sin x - 5\\cos x\\right]_0^{\\pi/2} = 3 + 5 = 8$.' },
          { difficulty: 'hard', question: '$\\int_{-1}^{1} x^3\\,dx =$?', accept: [0, '0'], placeholder: 'Number', explanation: '$x^3$ is odd. Integral of odd function over symmetric interval = 0.' },
          { difficulty: 'hard', question: '$\\int_0^{4} \\sqrt{x}\\,dx =$?', accept: ['16/3'], placeholder: 'e.g. 7/4', hint: '<p>Write the root as a power of x.</p>', explanation: 'Write $\\sqrt{x}$ as $x^{1/2}$. An antiderivative is $\\frac{2}{3}x^{3/2}$, and at 4 it equals $\\frac{2}{3} \\cdot 8 = \\frac{16}{3}$.' },
    { difficulty: 'easy', question: '$\\int (6x + 5)\\,dx =$? (include + C)', accept: ['3x^2+5x+C'], placeholder: 'Expression', hint: '<p>Use the power rule on each term.</p>', explanation: '$\\int 6x\\,dx = 3x^2$ and $\\int 5\\,dx = 5x$, so the result is $3x^2 + 5x + C$.' },
    { difficulty: 'medium', question: '$\\int \\cos(2x)\\,dx =$?', accept: ['sin(2x)/2+C', '(1/2)sin(2x)+C'], placeholder: 'Expression', explanation: '$\\frac{1}{2}\\sin(2x) + C$.' },
    { difficulty: 'easy', question: '$\\int 0\\,dx =$?', accept: ['C', '0+C', 'c'], placeholder: 'Expression', explanation: 'Integral of 0 is a constant: $C$.' },
    { difficulty: 'hard', question: '$\\int \\frac{1}{\\sqrt{1-x^2}}\\,dx =$?', accept: ['arcsin(x)+C', 'sin^{-1}(x)+C'], placeholder: 'Expression', explanation: 'This is $\\arcsin(x) + C$.' },
    { difficulty: 'medium', question: '$\\int \\frac{1}{x+1}\\,dx =$?', accept: ['ln|x+1|+C', 'ln(x+1)+C'], placeholder: 'Expression', explanation: '$\\ln|x+1| + C$.' },
    { difficulty: 'hard', question: '$\\int \\frac{1}{x^2+1}\\,dx =$?', accept: ['arctan(x)+C', 'tan^(-1)(x)+C'], placeholder: 'Expression', explanation: '$\\arctan(x) + C$.' },
    { difficulty: 'hard', question: '$\\int \\tan(x)\\,dx =$?', accept: ['-ln|cos(x)|+C', 'ln|sec(x)|+C'], placeholder: 'Expression', explanation: '$\\int \\tan x\\,dx = -\\ln|\\cos x| + C = \\ln|\\sec x| + C$.' },
    { difficulty: 'medium', question: '$\\int x^{-1/2}\\,dx =$?', accept: ['2sqrt(x)+C', '2x^(1/2)+C', '2\\sqrt{x}+C'], placeholder: 'Expression', explanation: '$\\frac{x^{1/2}}{1/2} + C = 2\\sqrt{x} + C$.' },
    { difficulty: 'hard', question: '$\\int \\frac{x}{(x^2+1)^2}\\,dx =$?', accept: ['-1/(2(x^2+1))+C'], placeholder: 'Expression', explanation: 'Let $u = x^2+1$: $\\frac{1}{2}\\int u^{-2}\\,du = -\\frac{1}{2u} + C$.' },
    { difficulty: 'easy', question: '$\\int 4x^3\\,dx =$?', accept: ['x^4+C', 'x^4 + C'], placeholder: 'Expression', explanation: '$4 \\cdot x^4/4 + C = x^4 + C$.' },
    { difficulty: 'easy', question: '$\\int \\sin x\\,dx =$?', accept: ['-cos(x)+C', '-cosx+C'], placeholder: 'Expression', explanation: '$-\\cos x + C$.' },
    { difficulty: 'medium', question: '$\\int \\sin(4x)\\,dx =$? (include + C)', accept: ['-cos(4x)/4+C', '-(1/4)cos(4x)+C'], placeholder: 'Expression', hint: '<p>A constant inside the sine needs a matching factor outside.</p>', explanation: 'Let $u = 4x$, so $du = 4\\,dx$. The result is $-\\frac{1}{4}\\cos(4x) + C$.' },
    { difficulty: 'hard', question: '$\\int \\sec(x)\\,dx =$?', accept: ['ln|sec(x)+tan(x)|+C'], placeholder: 'Expression', explanation: '$\\ln|\\sec x + \\tan x| + C$.' },
    { difficulty: 'hard', question: '$\\int \\csc^2(x)\\,dx =$?', accept: ['-cot(x)+C', '-cotx+C'], placeholder: 'Expression', explanation: '$-\\cot x + C$.' },
    { difficulty: 'medium', question: '$\\int x \\cos(x)\\,dx$ by IBP: $u = x$, $dv = \\cos x\\,dx$. Result:', accept: ['xsin(x)+cos(x)+C', 'x sin x + cos x + C'], placeholder: 'Expression', explanation: '$x\\sin x - \\int \\sin x\\,dx = x\\sin x + \\cos x + C$.' },
    { difficulty: 'easy', question: '$\\int 3\\sin(x)\\,dx =$?', accept: ['-3cos(x)+C', '-3cosx+C'], placeholder: 'Expression', explanation: '$-3\\cos x + C$.' },
    { difficulty: 'hard', question: 'Integration by parts: $\\int \\ln(x)\\,dx =$?', accept: ['xln(x)-x+C', 'x ln x - x + C'], placeholder: 'Expression', explanation: 'Let $u = \\ln x$, $dv = dx$: $x\\ln x - x + C$.' },
    { difficulty: 'medium', question: '$\\int \\frac{e^x}{1+e^x}\\,dx =$?', accept: ['ln(1+e^x)+C', 'ln|1+e^x|+C'], placeholder: 'Expression', explanation: 'Let $u = 1 + e^x$: $\\ln|u| + C$.' },
    { difficulty: 'hard', question: 'Let $G(x) = \\int_1^{x^2} (t + 3)\\,dt$. What is $G\'(2)$?', accept: [28], placeholder: 'Number', hint: '<p>Differentiate with the fundamental theorem, then use the chain rule.</p>', explanation: '$G\'(x) = (x^2 + 3) \\cdot 2x$, so $G\'(2) = (4 + 3) \\cdot 4 = 28$.' },
    { difficulty: 'easy', question: '$\\int 2e^x\\,dx =$?', accept: ['2e^x+C', '2e^x + C'], placeholder: 'Expression', explanation: '$2e^x + C$.' },
    { difficulty: 'hard', question: 'What is $\\int_0^{5} |x - 2|\\,dx$?', accept: ['13/2', '6.5'], placeholder: 'e.g. 7/3', hint: '<p>Find where the inside changes sign, and split the integral there.</p>', explanation: 'The inside changes sign at $x = 2$. The graph makes two triangles with the areas $\\frac{4}{2}$ and $\\frac{9}{2}$, so the integral is $\\frac{4 + 9}{2} = \\frac{13}{2}$.' },
    { difficulty: 'easy', question: '$\\int (x+1)^3\\,dx$ by substitution: let $u =$?', accept: ['x+1'], placeholder: 'Substitution', explanation: '$u = x + 1$, $du = dx$.' },
    { difficulty: 'hard', question: 'Suppose $\\int_1^{5} f(x)\\,dx = 5$ and $\\int_1^{5} g(x)\\,dx = 2$. What is $\\int_1^{5} (3f(x) - 2g(x) + 1)\\,dx$?', accept: [15], placeholder: 'Number', hint: '<p>Integrals of sums and constant multiples split into separate integrals.</p>', explanation: 'Split the integral. The integral of 1 is the length of the interval, so the value is $3 \\cdot 5 - 2 \\cdot 2 + 4 = 15$.' },
    { difficulty: 'easy', question: '$\\int \\frac{3}{x^2}\\,dx =$? (include + C)', accept: ['-3/x+C', '-3x^(-1)+C'], placeholder: 'Expression', hint: '<p>Write the integrand as a power of x first.</p>', explanation: 'Write the integrand as $3x^{-2}$. The power rule gives $-\\frac{3}{x} + C$.' },
    { difficulty: 'hard', question: '$\\int_0^{3} x\\sqrt{9 - x^2}\\,dx =$?', accept: ['9'], placeholder: 'e.g. 7/2', hint: '<p>Substitute the expression under the root, and change the limits.</p>', explanation: 'Let $u = 9 - x^2$, so $x\\,dx = -\\frac{1}{2}\\,du$. The limits become 9 and 0, and the integral is $\\frac{1}{2}\\int_0^{9} u^{1/2}\\,du$. Its value is $\\frac{1}{3} \\cdot 27 = 9$.' },
    { difficulty: 'easy', question: 'A function has $F\'(x) = 2x + 3$ and $F(0) = 4$. What is $F(5)$?', accept: [44], placeholder: 'Number', hint: '<p>Integrate, then use the given value to find the constant.</p>', explanation: '$F(x) = x^2 + 3x + C$, and $F(0) = 4$ gives $C = 4$. So $F(5) = 25 + 15 + 4 = 44$.' },
    { difficulty: 'hard', question: '$\\int_1^{4} \\frac{x + 3}{\\sqrt{x}}\\,dx =$?', accept: ['32/3'], placeholder: 'e.g. 7/5', hint: '<p>Divide each term of the numerator by the root before you integrate.</p>', explanation: 'The integrand is $x^{1/2} + 3x^{-1/2}$. An antiderivative is $\\frac{2}{3}x^{3/2} + 6x^{1/2}$. The value is $\\left(\\frac{2}{3} \\cdot 8 + 6 \\cdot 2\\right) - \\left(\\frac{2}{3} + 6\\right) = \\frac{32}{3}$.' },
    { difficulty: 'medium', question: 'Water flows into a tank at a rate of $5 + 4t$ liters per minute, where $t$ is the time in minutes. How many liters flow in during the first 6 minutes?', accept: [102], placeholder: 'Number', hint: '<p>The amount is the integral of the rate over time.</p>', explanation: '$\\int_0^{6} (5 + 4t)\\,dt = 5 \\cdot 6 + 2 \\cdot 36 = 102$ liters.' },
    { difficulty: 'hard', question: 'For which positive number $k$ is $\\int_0^k (2x + 3)\\,dx = 28$?', accept: [4], placeholder: 'Number', hint: '<p>Integrate first, then solve the equation for the upper limit.</p>', explanation: 'The integral is $k^2 + 3k$. The equation $k^2 + 3k = 28$ has the roots $k = 4$ and $k = -7$, so the positive one is 4.' },
    { difficulty: 'medium', question: '$\\int_0^{\\pi/3} \\sin(3x)\\,dx =$?', accept: ['2/3'], placeholder: 'e.g. 3/7', hint: '<p>Find the antiderivative, keeping the factor from the inner function.</p>', explanation: 'An antiderivative is $-\\frac{1}{3}\\cos(3x)$. At the upper limit the cosine is $-1$, and at the lower limit it is 1, so the value is $\\frac{1}{3} \\cdot 2 = \\frac{2}{3}$.' },
    { difficulty: 'hard', question: 'Let $I_n = \\int_0^{\\pi/2} \\sin^n x\\,dx$. Parts gives $I_n = \\frac{n-1}{n} I_{n-2}$ for $n \\ge 2$, and $I_1 = 1$. Find $I_5$.', accept: ['8/15', 0.5333], tolerance: 0.0005, placeholder: 'Fraction or decimal', explanation: '$I_3 = \\frac{2}{3}$ and $I_5 = \\frac{4}{5} \\cdot \\frac{2}{3} = \\frac{8}{15}$.' }
        ],
        stepBuilder: [
          { difficulty: 'medium', question: 'Evaluate $\\int_1^4 (2\\sqrt{x} + 3)\\,dx$.', steps: [
            { content: 'Rewrite: $2x^{1/2} + 3$.' },
            { content: 'Antiderivative: $2 \\cdot \\frac{x^{3/2}}{3/2} + 3x = \\frac{4}{3}x^{3/2} + 3x$.' },
            { content: 'Evaluate: $\\left[\\frac{4}{3}(8) + 12\\right] - \\left[\\frac{4}{3}(1) + 3\\right] = \\frac{32}{3} + 12 - \\frac{4}{3} - 3 = \\frac{28}{3} + 9 = \\frac{55}{3}$.' },
    { difficulty: 'medium', question: 'Evaluate $\\int \\frac{3x}{x^2+1}\\,dx$.', steps: [
      { content: 'Substitution: $u = x^2 + 1$, $du = 2x\\,dx$.' },
      { content: '$\\frac{3}{2}\\int \\frac{du}{u}$.' },
      { content: '$\\frac{3}{2}\\ln|u| + C = \\frac{3}{2}\\ln(x^2+1) + C$.' }
    ], explanation: 'U-substitution: match the numerator to the derivative of the denominator.' }
          ], explanation: 'Rewrite roots as fractional powers before integrating.' }
        ],
        matching: [
          { difficulty: 'easy', instruction: 'Match each function to its antiderivative:', pairs: [
            { left: '$x^n$', right: '$\\frac{x^{n+1}}{n+1} + C$' },
            { left: '$\\sin x$', right: '$-\\cos x + C$' },
            { left: '$e^x$', right: '$e^x + C$' },
            { left: '$1/x$', right: '$\\ln|x| + C$' }
          ] }
        ],
        fillBlanks: [
          { difficulty: 'easy', context: 'FTC Part 2:', expression: '$\\int_a^b f(x)\\,dx = F(b) -$ {{0}}', blanks: [ { accept: ['F(a)'], size: 6 } ], explanation: 'Evaluate antiderivative at bounds and subtract.' },
          { difficulty: 'medium', context: 'Indefinite integrals:', expression: 'Every indefinite integral must include the constant {{0}}.', blanks: [ { accept: ['C', '+ C', '+C'], size: 4 } ], explanation: 'The $+C$ accounts for the family of antiderivatives.' },
    { difficulty: 'medium', context: 'U-substitution:', expression: 'For $\\int f(g(x))g\'(x)\\,dx$, let $u =$ {{0}}.', blanks: [ { accept: ['g(x)'], size: 5 } ], explanation: 'U-sub: let $u = g(x)$, $du = g\'(x)\\,dx$.' }
        ],
        multiPart: [
          { difficulty: 'hard', question: 'Use a Riemann sum to approximate $\\int_0^2 x^2\\,dx$ with $n = 2$ right endpoints.', parts: [
            { question: '$\\Delta x = (b-a)/n =$?', accept: [1, '1'], placeholder: 'Number', explanation: '$(2-0)/2 = 1$.' },
            { question: 'Right endpoints: $x_1 = 1, x_2 = 2$. Sum = $f(1)\\Delta x + f(2)\\Delta x =$?', accept: [5, '5'], placeholder: 'Number', explanation: '$1(1) + 4(1) = 5$.' },
            { question: 'Exact value of $\\int_0^2 x^2\\,dx =$?', accept: ['8/3', '2.67'], placeholder: 'Number', explanation: '$[x^3/3]_0^2 = 8/3 \\approx 2.67$. Riemann sum ($5$) overestimates.' },
    { difficulty: 'hard', question: 'Use trig substitution for $\\int \\frac{dx}{\\sqrt{4-x^2}}$.', parts: [
      { question: 'Let $x = 2\\sin\\theta$. Then $\\sqrt{4-x^2} =$?', accept: ['2cos(theta)', '2costheta', '2\\cos\\theta'], placeholder: 'Expression', explanation: '$\\sqrt{4 - 4\\sin^2\\theta} = 2\\cos\\theta$.' },
      { question: 'Final answer:', accept: ['arcsin(x/2)+C', 'sin^(-1)(x/2)+C'], placeholder: 'Integral', explanation: '$\\int \\frac{2\\cos\\theta\\,d\\theta}{2\\cos\\theta} = \\theta + C = \\arcsin(x/2) + C$.' }
    ], completionMessage: 'Trig sub for $\\sqrt{a^2 - x^2}$: let $x = a\\sin\\theta$.' }
          ], completionMessage: 'Riemann sums approximate; the integral gives the exact area.' }
        ],
        visualizations: [{
          render: (containerId) => {
            Viz.integralVisualizer(containerId, x => x * x, {
              xMin: -1, xMax: 5, yMin: -2, yMax: 18,
              a: 0, b: 3, n: 15,
              width: 600, height: 380
            });
          }
        }],
        stuckGuide: { html: `<div class="callout callout-tip"><h4> Integration Strategy</h4>
          <ol><li><strong>Recognize the form:</strong> Does it match a basic antiderivative?</li>
          <li><strong>Simplify first:</strong> Expand products, split fractions.</li>
          <li><strong>Don't forget $+C$</strong> for indefinite integrals.</li>
          <li><strong>FTC:</strong> Evaluate antiderivative at bounds and subtract.</li></ol></div>` }
      },
      {
        id: 'integration-techniques',
        title: 'Techniques of Integration',
        description: 'u-Substitution, integration by parts, partial fractions, and trigonometric integrals.',
        prereqRecap: [
          { term: 'Chain Rule', definition: '$\\frac{d}{dx}[f(g(x))] = f\'(g(x)) \\cdot g\'(x)$. Differentiation of compositions.' },
          { term: 'Antiderivative', definition: '$\\int f(x)\\,dx = F(x) + C$ where $F\' = f$.' },
          { term: 'Algebraic Fraction', definition: '$\\frac{P(x)}{Q(x)}$ where $P$ and $Q$ are polynomials.' }
        ],
        whyExists: { html: `
          <p><strong>Why do we need special techniques?</strong> Most functions do not have antiderivatives that match basic formulas. $\\int e^x\\,dx = e^x + C$ is straightforward. $\\int x e^x\\,dx$ is not. Integration techniques are <strong>algebraic transformations</strong> that convert complex integrands into recognizable basic forms.</p>
          <p><strong>Why does u-substitution work?</strong> It is the chain rule in reverse. The chain rule says $\\frac{d}{dx}F(g(x)) = F'(g(x)) \\cdot g'(x) = f(g(x)) \\cdot g'(x)$. Reading right to left: if you see $f(g(x)) \\cdot g'(x)$ inside an integral, its antiderivative is $F(g(x))$. Setting $u = g(x)$ makes this pattern visible.</p>
          <p><strong>Practical application:</strong> Signal processing uses Fourier integrals (requiring IBP and trig substitution). Probability density functions require integration techniques. Engineering stress analysis reduces to integrals of rational functions (partial fractions).</p>
          ${WHY('Why does partial fraction decomposition work?', '<p>Any proper rational function $P(x)/Q(x)$ can be decomposed into a sum of simpler fractions. This follows from the <strong>Fundamental Theorem of Algebra</strong>: every polynomial factors completely over the reals into linear and irreducible quadratic factors. Each factor contributes a term of the form $\\frac{A}{(x-r)^k}$ or $\\frac{Ax+B}{(x^2+bx+c)^k}$, and each of these CAN be integrated using basic formulas.</p>')}
        ` },
        hook: { html: `
          <div class="callout callout-puzzle"><h4> Puzzle: The Unsolvable Integral?</h4>
          <p>Try finding $\\int 2x \\cos(x^2)\\,dx$ directly. No basic formula matches. But if you let $u = x^2$, then $du = 2x\\,dx$, and the integral becomes $\\int \\cos(u)\\,du = \\sin(u) + C = \\sin(x^2) + C$. Substitution transforms hard integrals into easy ones.</p></div>` },
        concept: { html: `
          <div class="callout callout-key"><h4>1. u-Substitution (Reverse Chain Rule)</h4>
          <p>If you see $f(g(x)) \\cdot g'(x)$, let $u = g(x)$, $du = g'(x)\\,dx$.</p>
          <p>$$\\int f(g(x)) \\cdot g'(x)\\,dx = \\int f(u)\\,du$$</p>
          <p>For definite integrals: change the limits too ($u(a)$ to $u(b)$) or substitute back.</p></div>
          <div class="callout callout-key"><h4>2. Integration by Parts (Reverse Product Rule)</h4>
          <p>$$\\int u\\,dv = uv - \\int v\\,du$$</p>
          <p>LIATE priority for choosing $u$: <strong>L</strong>ogs, <strong>I</strong>nverse trig, <strong>A</strong>lgebraic, <strong>T</strong>rig, <strong>E</strong>xponential. Choose $u$ = the function that simplifies when differentiated.</p>
          <p>Tabular method: for $\\int x^n e^x\\,dx$ or $\\int x^n \\sin x\\,dx$, create columns of derivatives (of $u$) and antiderivatives (of $dv$) with alternating signs.</p></div>
          <div class="callout callout-key"><h4>3. Partial Fractions</h4>
          <p>Decompose $\\frac{P(x)}{Q(x)}$ (with $\\deg P < \\deg Q$) into simpler fractions:</p>
          <ul>
            <li><strong>Linear factors:</strong> $\\frac{A}{x-a} + \\frac{B}{x-b}$</li>
            <li><strong>Repeated linear:</strong> $\\frac{A}{x-a} + \\frac{B}{(x-a)^2}$</li>
            <li><strong>Irreducible quadratic:</strong> $\\frac{Ax+B}{x^2+bx+c}$</li>
          </ul>
          <p>If $\\deg P \\geq \\deg Q$, perform polynomial long division first.</p></div>
          <div class="callout callout-key"><h4>4. Trigonometric Integrals</h4>
          <ul>
            <li>$\\int \\sin^m x \\cos^n x\\,dx$: if one exponent is odd, save one factor and use $\\sin^2 + \\cos^2 = 1$.</li>
            <li>If both even: use half-angle identities: $\\sin^2 x = \\frac{1-\\cos 2x}{2}$, $\\cos^2 x = \\frac{1+\\cos 2x}{2}$.</li>
            <li>$\\int \\tan^n x\\,dx$: peel off $\\tan^2 = \\sec^2 - 1$ and reduce.</li>
          </ul></div>
          <div class="callout callout-key"><h4>5. Trigonometric Substitution</h4>
          <p>For integrands containing square roots of quadratic expressions:</p>
          <ul>
            <li>$\\sqrt{a^2 - x^2}$: let $x = a\\sin\\theta$</li>
            <li>$\\sqrt{a^2 + x^2}$: let $x = a\\tan\\theta$</li>
            <li>$\\sqrt{x^2 - a^2}$: let $x = a\\sec\\theta$</li>
          </ul>
          <p>After integrating in $\\theta$, convert back to $x$ using a right triangle diagram.</p></div>
          <div class="callout callout-key"><h4>6. Improper Integrals</h4>
          <p>$\\int_1^{\\infty} f(x)\\,dx = \\lim_{b \\to \\infty} \\int_1^b f(x)\\,dx$. If the limit exists, the integral <strong>converges</strong>; otherwise it <strong>diverges</strong>.</p>
          <p>Key result: $\\int_1^{\\infty} \\frac{1}{x^p}\\,dx$ converges iff $p \\gt 1$. ($p$-test)</p></div>
          <div class="callout callout-key"><h4>Strategy: Which Technique?</h4>
          <ol>
            <li>Is a basic antiderivative available? Use it directly.</li>
            <li>Is there a composite function with its derivative present? <strong>u-substitution</strong>.</li>
            <li>Is it a product of two different types of functions? <strong>Integration by parts</strong>.</li>
            <li>Is it a rational function? <strong>Partial fractions</strong>.</li>
            <li>Does it contain $\\sqrt{a^2 \\pm x^2}$ or $\\sqrt{x^2 - a^2}$? <strong>Trig substitution</strong>.</li>
            <li>Powers of $\\sin$ and $\\cos$? <strong>Trig integrals</strong> (identities).</li>
          </ol></div>
    ${WHY('Why does integration by parts work?', '<p>It reverses the product rule. If d(uv) = u dv + v du, integrating both sides: uv = integral(u dv) + integral(v du). Rearranging: integral(u dv) = uv - integral(v du). This transfers difficulty from one factor to another.</p>')}
    ${WHY('When to use partial fractions vs substitution?', '<p>Partial fractions work for rational functions (polynomial/polynomial) that can be decomposed into simpler fractions. Substitution works when the integrand contains a function and its derivative. If you see $f(g(x)) \\cdot g^{\\prime}(x)$, substitute. If you see a ratio of polynomials, decompose.</p>')}` },
        definition: { html: `
          <p><strong>Integration by Parts (Derived from Product Rule):</strong></p>
          <div class="math-block">$$\\int u\\,dv = uv - \\int v\\,du$$</div>
          <p><strong>Tabular Method:</strong> For repeated integration by parts (e.g., $\\int x^3 e^x\\,dx$), create a table of derivatives of $u$ and antiderivatives of $dv$, alternating signs: $+, -, +, -, \\ldots$</p>` },
        examples: [{
          title: 'Integration by Parts',
          problem: 'Evaluate $\\int x e^x\\,dx$.',
          steps: [
            { title: 'Choose $u$ and $dv$', content: 'Let $u = x$ (algebraic, differentiates to something simpler) and $dv = e^x\\,dx$.', why: 'LIATE: Algebraic before Exponential.' },
            { title: 'Compute $du$ and $v$', content: '$du = dx$ and $v = e^x$.', why: 'Differentiate $u$ and integrate $dv$.' },
            { title: 'Apply the formula', content: '$\\int x e^x\\,dx = xe^x - \\int e^x\\,dx = xe^x - e^x + C = e^x(x - 1) + C$', why: 'Substitute into $uv - \\int v\\,du$. The remaining integral is now elementary.' }
          ]
        },
        {
          title: 'Partial Fractions',
          problem: 'Evaluate $\\int \\frac{5x + 1}{(x+1)(x-2)}\\,dx$.',
          steps: [
            { title: 'Decompose', content: '$\\frac{5x+1}{(x+1)(x-2)} = \\frac{A}{x+1} + \\frac{B}{x-2}$.', why: 'Each distinct linear factor gets its own fraction with an unknown constant.' },
            { title: 'Clear denominators', content: '$5x + 1 = A(x-2) + B(x+1)$.', why: 'Multiply both sides by $(x+1)(x-2)$.' },
            { title: 'Find $A$ and $B$', content: 'Set $x = 2$: $11 = 3B \\Rightarrow B = 11/3$. Set $x = -1$: $-4 = -3A \\Rightarrow A = 4/3$.', why: 'Plugging in roots of each factor eliminates the other variable.' },
            { title: 'Integrate', content: '$\\int \\frac{4/3}{x+1}\\,dx + \\int \\frac{11/3}{x-2}\\,dx = \\frac{4}{3}\\ln|x+1| + \\frac{11}{3}\\ln|x-2| + C$.', why: 'Each piece is a standard $\\int \\frac{1}{u}\\,du = \\ln|u|$ integral.' }
          ]
        },
        {
          title: 'Trigonometric Substitution',
          problem: 'Evaluate $\\int \\frac{dx}{\\sqrt{4 - x^2}}$.',
          steps: [
            { title: 'Identify the form', content: '$\\sqrt{a^2 - x^2}$ with $a = 2$. Use $x = 2\\sin\\theta$.', why: 'The pattern $\\sqrt{a^2 - x^2}$ matches $x = a\\sin\\theta$ substitution.' },
            { title: 'Substitute', content: '$dx = 2\\cos\\theta\\,d\\theta$. $\\sqrt{4 - 4\\sin^2\\theta} = 2\\cos\\theta$.', why: '$4 - x^2 = 4(1-\\sin^2\\theta) = 4\\cos^2\\theta$. Square root: $2\\cos\\theta$.' },
            { title: 'Simplify and integrate', content: '$\\int \\frac{2\\cos\\theta}{2\\cos\\theta}\\,d\\theta = \\int d\\theta = \\theta + C$.', why: 'The cosines cancel. The integral is now trivial.' },
            { title: 'Convert back to $x$', content: '$\\theta = \\sin^{-1}(x/2)$. Answer: $\\sin^{-1}(x/2) + C$.', why: 'Since $x = 2\\sin\\theta$, we have $\\theta = \\arcsin(x/2)$. Differentiating $\\sin^{-1}(x/2)$ gives $\\frac{1}{\\sqrt{4-x^2}}$, which verifies the antiderivative.' }
          ]
        }],
        flashCards: [
      { type: 'how', front: 'How does integration by parts work?', back: 'integral(u dv) = uv - integral(v du). Choose u and dv using LIATE: Logarithmic, Inverse trig, Algebraic, Trig, Exponential.' },
      { type: 'why', front: 'Why does partial fraction decomposition work?', back: 'Any proper rational function $P(x)/Q(x)$ can be written as a sum of simpler fractions. Integrating simple fractions ($1/(x-a)$, $x/(x^2+1)$) is straightforward.' },
      { type: 'how', front: 'When to use trig substitution?', back: '$\\sqrt{a^2-x^2}$: let $x = a \\sin \\theta$. $\\sqrt{a^2+x^2}$: let $x = a \\tan \\theta$. $\\sqrt{x^2-a^2}$: let $x = a \\sec \\theta$. Each eliminates the square root.' }
    ],
    exercises: [{
          difficulty: 'easy',
          question: 'The technique for $\\int 2x\\cos(x^2)\\,dx$ is:',
          options: ['Integration by parts', 'u-Substitution', 'Partial fractions', 'Trig identity'],
          correctIndex: 1,
          hint: '<p>Is there a composite function with its derivative nearby?</p>',
          correctExplanation: '$u = x^2$, $du = 2x\\,dx$. The integral becomes $\\int \\cos u\\,du$.',
          wrongExplanations: { 0: 'IBP is for products; here we have a composition.', 2: 'No rational function.', 3: 'No trig powers to reduce.' }
        },{
          difficulty: 'medium',
          question: 'Evaluate $\\int 2x\\sin(x^2)\\,dx$.',
          options: ['$-\\cos(x^2) + C$', '$\\cos(x^2) + C$', '$\\sin(x^2) + C$', '$-2\\cos(x^2) + C$'],
          correctIndex: 0,
          hint: '<p>Let $u = x^2$.</p>',
          correctExplanation: '$u = x^2$, $du = 2x\\,dx$. $\\int \\sin u\\,du = -\\cos u + C = -\\cos(x^2) + C$.',
          wrongExplanations: { 1: 'Antiderivative of $\\sin$ is $-\\cos$.', 2: 'That is the derivative, not antiderivative.', 3: 'Factor of 2 absorbed by $du$.' }
        },{
          difficulty: 'hard',
          question: '$\\int \\frac{1}{x^2-1}\\,dx$ requires:',
          options: ['u-Substitution', 'Integration by parts', 'Partial fractions', 'Trig substitution'],
          correctIndex: 2,
          hint: '<p>Factor: $x^2-1 = (x-1)(x+1)$.</p>',
          correctExplanation: 'Decompose: $\\frac{1}{(x-1)(x+1)} = \\frac{A}{x-1} + \\frac{B}{x+1}$.',
          wrongExplanations: { 0: 'No composition or chain rule structure.', 1: 'No product of different function types.', 3: 'Denominators with linear factors use partial fractions.' }
        }],
        freeResponse: [
          { difficulty: 'easy', question: '$\\int e^{3x}\\,dx =$? (include + C)', accept: ['e^(3x)/3 + C', '(1/3)e^(3x) + C'], placeholder: 'Expression', explanation: '$u = 3x$, $du = 3dx$. $\\frac{1}{3}e^{3x} + C$.' },
          { difficulty: 'easy', question: '$\\int \\cos(5x)\\,dx =$? (include + C)', accept: ['sin(5x)/5 + C', '(1/5)sin(5x) + C'], placeholder: 'Expression', explanation: '$u = 5x$. $\\frac{1}{5}\\sin(5x) + C$.' },
          { difficulty: 'medium', question: 'In $\\int x e^x\\,dx$ (IBP), what should $u$ be?', accept: ['x'], placeholder: 'u = ?', explanation: 'LIATE: Algebraic ($x$) before Exponential ($e^x$).' },
          { difficulty: 'medium', question: '$\\int \\frac{2x}{x^2 + 1}\\,dx =$? (include + C)', accept: ['ln(x^2+1) + C', 'ln(x^2 + 1) + C'], placeholder: 'Expression', explanation: '$u = x^2+1$, $du = 2x\\,dx$. $\\ln(x^2+1) + C$.' },
          { difficulty: 'hard', question: '$\\int \\ln x\\,dx = x\\ln x -$ ? $+ C$', accept: ['x'], placeholder: 'Missing term', explanation: 'IBP: $u = \\ln x, dv = dx$. $x\\ln x - \\int 1\\,dx = x\\ln x - x + C$.' },
    { difficulty: 'easy', question: '$\\int_0^1 4x^3\\,dx =$?', accept: [1], placeholder: 'Number', explanation: '$[x^4]_0^1 = 1$.' },
    { difficulty: 'medium', question: '$\\int_0^{\\pi/2} 7\\sin^3 x\\cos x\\,dx =$?', accept: ['7/4'], placeholder: 'e.g. 7/9', hint: '<p>Substitute u for the sine, since its derivative is there.</p>', explanation: 'Let $u = \\sin x$. The limits become 0 and 1, so the value is $7 \\cdot \\frac{1}{4} = \\frac{7}{4}$.' },
    { difficulty: 'easy', question: 'In $\\int_0^4 2x(x^2 + 3)^5\\,dx$ you substitute $u = x^2 + 3$. What is the new upper limit?', accept: [19], placeholder: 'Number', hint: '<p>A limit for x becomes a limit for u through the substitution.</p>', explanation: 'The new limit is the value of $u$ at $x = 4$: $u = 4^2 + 3 = 19$.' },
    { difficulty: 'medium', question: '$\\int_0^{1.2} 2xe^{x^2}\\,dx =$? Give the answer to 2 decimals.', accept: [3.22], tolerance: 0.006, placeholder: 'Number', hint: '<p>The factor in front is the derivative of the exponent.</p>', explanation: 'Let $u = x^2$. The integral becomes $\\int e^u\\,du$ from 0 to 1.44, so it is $e^{1.44} - 1 \\approx 3.22$.' },
    { difficulty: 'easy', question: '$\\int_0^1 (x + 2)^2\\,dx =$?', accept: ['19/3'], placeholder: 'e.g. 7/4', hint: '<p>Integrate the bracket with the power rule, then use both limits.</p>', explanation: 'An antiderivative is $\\frac{(x + 2)^3}{3}$. The value is $\\frac{27 - 8}{3} = \\frac{19}{3}$.' },
    { difficulty: 'hard', question: '$\\int_0^{3} \\sqrt{9 - x^2}\\,dx =$? Give the answer to 2 decimals.', accept: [7.07], tolerance: 0.006, placeholder: 'Number', hint: '<p>Sketch the curve. It is part of a circle.</p>', explanation: 'The curve $y = \\sqrt{9 - x^2}$ is a quarter circle of radius 3 in this range. The area is $\\frac{\\pi \\cdot 9}{4} \\approx 7.07$.' },
    { difficulty: 'medium', question: 'In $\\frac{5x - 19}{(x - 2)(x - 5)} = \\frac{A}{x - 2} + \\frac{B}{x - 5}$, what is $A$?', accept: [3], placeholder: 'Number', hint: '<p>Clear the denominators, then pick a value of x that removes one term.</p>', explanation: 'Multiply by the denominator: $5x - 19 = A(x - 5) + B(x - 2)$. At $x = 2$ the second term is zero, so $-9 = A \\cdot (-3)$ and $A = 3$.' },
    { difficulty: 'hard', question: '$\\int_0^{\\pi/3} x\\sin(3x)\\,dx =$? Give the answer to 4 decimals.', accept: [0.3491], tolerance: 0.00005, placeholder: 'Number', hint: '<p>Use parts with the factor x as u.</p>', explanation: 'With $u = x$ and $dv = \\sin(3x)\\,dx$, the integral is $\\left[-\\frac{x}{3}\\cos(3x)\\right]_0^{\\pi/3} + \\frac{1}{3}\\int_0^{\\pi/3} \\cos(3x)\\,dx$. The last integral is zero, so the value is $\\frac{\\pi}{9} \\approx 0.3491$.' },
    { difficulty: 'hard', question: '$\\int \\frac{dx}{x^2 + 4x + 13} =$? (include + C)', accept: ['arctan((x+2)/3)/3+C', '(1/3)arctan((x+2)/3)+C'], placeholder: 'Expression', hint: '<p>Complete the square in the denominator.</p>', explanation: 'Complete the square: $x^2 + 4x + 13 = (x + 2)^2 + 9$. With $u = x + 2$, the result is $\\frac{1}{3}\\arctan\\frac{x + 2}{3} + C$.' },
    { difficulty: 'medium', question: '$\\int_1^{e^3} \\frac{\\ln x}{x}\\,dx =$?', accept: ['9/2', '4.5'], placeholder: 'e.g. 7/3', hint: '<p>Let u be the logarithm.</p>', explanation: 'Let $u = \\ln x$, so $du = \\frac{dx}{x}$. The limits become 0 and 3, and $\\int u\\,du$ gives $\\frac{3^2}{2} = \\frac{9}{2}$.' },
    { difficulty: 'easy', question: '$\\int \\sec^2(4x)\\,dx =$? (include + C)', accept: ['tan(4x)/4+C', '(1/4)tan(4x)+C'], placeholder: 'Expression', hint: '<p>Which function has the squared secant as its derivative?</p>', explanation: 'The derivative of $\\tan x$ is $\\sec^2 x$. With $u = 4x$ the result is $\\frac{1}{4}\\tan(4x) + C$.' },
    { difficulty: 'medium', question: '$\\int_0^{2} \\frac{dx}{4 + x^2} =$? Give the answer to 4 decimals.', accept: [0.3927], tolerance: 0.00005, placeholder: 'Number', hint: '<p>This form leads to the inverse tangent.</p>', explanation: 'An antiderivative is $\\frac{1}{2}\\arctan\\frac{x}{2}$. At the upper limit $\\arctan 1 = \\frac{\\pi}{4}$, so the value is $\\frac{\\pi}{8} \\approx 0.3927$.' },
    { difficulty: 'hard', question: '$\\int_{3}^{6} \\frac{dx}{x^2 - 4} =$? Give the answer to 4 decimals.', accept: [0.2291], tolerance: 0.00005, placeholder: 'Number', hint: '<p>Factor the denominator and use partial fractions.</p>', explanation: 'Partial fractions give the antiderivative $\\frac{1}{4}\\ln\\frac{x - 2}{x + 2}$. The value is $\\frac{1}{4}\\left(\\ln\\frac{4}{8} - \\ln\\frac{1}{5}\\right) \\approx 0.2291$.' },
    { difficulty: 'hard', question: '$\\int_0^{\\pi/2} \\sin^{2} x\\cos^3 x\\,dx =$?', accept: ['2/15'], placeholder: 'e.g. 3/7', hint: '<p>Keep one cosine for du and rewrite the rest with the sine.</p>', explanation: 'Write $\\cos^2 x = 1 - \\sin^2 x$ and let $u = \\sin x$. The integrand becomes $u^{2} - u^{4}$ on the interval from 0 to 1. Its value is $\\frac{1}{3} - \\frac{1}{5} = \\frac{2}{15}$.' },
    { difficulty: 'easy', question: '$\\int_0^1 \\frac{dx}{x + 3} =$? Give the answer to 4 decimals.', accept: [0.2877], tolerance: 0.00005, placeholder: 'Number', hint: '<p>The antiderivative is a logarithm.</p>', explanation: 'An antiderivative is $\\ln(x + 3)$, so the value is $\\ln 4 - \\ln 3 \\approx 0.2877$.' },
    { difficulty: 'hard', question: '$\\int_0^1 xe^{2x}\\,dx =$? Give the answer to 3 decimals.', accept: [2.097], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Use parts with the factor x as u.</p>', explanation: 'Parts gives the antiderivative $\\frac{x}{2}e^{2x} - \\frac{1}{4}e^{2x}$. The value is $\\frac{(2 - 1)e^{2} + 1}{4} \\approx 2.097$.' },
    { difficulty: 'medium', question: '$\\int_0^{\\pi} 3\\sin^2 x\\,dx =$? Give the answer to 2 decimals.', accept: [4.71], tolerance: 0.006, placeholder: 'Number', hint: '<p>A half-angle identity lowers the power.</p>', explanation: 'Use $\\sin^2 x = \\frac{1 - \\cos 2x}{2}$. The cosine term integrates to zero here, so the value is $\\frac{3 \\cdot \\pi}{2} \\approx 4.71$.' },
    { difficulty: 'hard', question: '$\\int_0^{4} \\frac{x + 5}{x + 2}\\,dx =$? Give the answer to 3 decimals.', accept: [7.296], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Divide before you integrate, because the degrees are equal.</p>', explanation: 'Divide: $\\frac{x + 5}{x + 2} = 1 + \\frac{3}{x + 2}$. Integrating gives $4 + 3\\ln\\frac{6}{2} \\approx 7.296$.' },
    { difficulty: 'easy', question: '$\\int_0^{3} \\frac{2x}{x^2 + 5}\\,dx =$? Give the answer to 3 decimals.', accept: [1.03], tolerance: 0.0006, placeholder: 'Number', hint: '<p>The top is the derivative of the bottom.</p>', explanation: 'An antiderivative is $\\ln(x^2 + 5)$, so the value is $\\ln 14 - \\ln 5 \\approx 1.03$.' },
    { difficulty: 'hard', question: '$\\int_0^{9} \\frac{dx}{1 + \\sqrt{x}} =$? Give the answer to 3 decimals.', accept: [3.227], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Substitute u for the square root, then divide.</p>', explanation: 'Let $u = \\sqrt{x}$, so $dx = 2u\\,du$. The integral is $\\int_0^{3} \\frac{2u}{1 + u}\\,du$, and its value is $2(3 - \\ln 4) \\approx 3.227$.' },
    { difficulty: 'easy', question: '$\\int (x + 4)^5\\,dx =$? (include + C)', accept: ['(x+4)^6/6+C', '(1/6)(x+4)^6+C'], placeholder: 'Expression', hint: '<p>Treat the bracket as one variable and use the power rule.</p>', explanation: 'Let $u = x + 4$, so $du = dx$. The result is $\\frac{(x + 4)^{6}}{6} + C$.' },
    { difficulty: 'hard', question: '$\\int_0^{4} x\\sqrt{x^2 + 9}\\,dx =$?', accept: ['98/3'], placeholder: 'e.g. 7/4', hint: '<p>Substitute for the expression under the root and change the limits.</p>', explanation: 'Let $u = x^2 + 9$. The limits become 9 and 25, and the integral is $\\frac{1}{2}\\int_{9}^{25} u^{1/2}\\,du$. Its value is $\\frac{125 - 27}{3} = \\frac{98}{3}$.' },
    { difficulty: 'easy', question: '$\\int_0^{\\pi/6} 6\\cos(3x)\\,dx =$?', accept: ['2'], placeholder: 'e.g. 7/9', hint: '<p>Integrate the cosine and keep the factor from the inner function.</p>', explanation: 'An antiderivative is $\\frac{6}{3}\\sin(3x)$. At the upper limit the sine is 1, and at 0 it is zero, so the value is $6 \\cdot \\frac{1}{3} = 2$.' },
    { difficulty: 'hard', question: '$\\int_1^{e} x^2\\ln x\\,dx =$? Give the answer to 2 decimals.', accept: [4.57], tolerance: 0.006, placeholder: 'Number', hint: '<p>Use parts and let u be the logarithm.</p>', explanation: 'With $u = \\ln x$ and $dv = x^2\\,dx$, the value is $\\frac{e^{3}}{3} - \\frac{e^{3} - 1}{9} \\approx 4.57$.' },
    { difficulty: 'easy', question: '$\\int_0^{\\ln 5} 3e^x\\,dx =$?', accept: [12], placeholder: 'Number', hint: '<p>The exponential of a logarithm gives back the number.</p>', explanation: 'An antiderivative is $3e^x$. At the limits it gives $3 \\cdot 5 - 3 = 12$.' },
    { difficulty: 'hard', question: '$\\int_0^{\\pi/4} 5\\tan x\\sec^2 x\\,dx =$?', accept: ['5/2', '2.5'], placeholder: 'e.g. 7/3', hint: '<p>One factor is the derivative of the other.</p>', explanation: 'Let $u = \\tan x$, which goes from 0 to 1. The integral of $5u$ is $\\frac{5}{2}u^2$, so the value is $5 \\cdot \\frac{1}{2} = \\frac{5}{2}$.' },
    { difficulty: 'medium', question: '$\\int_0^1 \\frac{2x + 3}{x^2 + 3x + 2}\\,dx =$? Give the answer to 4 decimals.', accept: [1.0986], tolerance: 0.00005, placeholder: 'Number', hint: '<p>Compare the numerator with the derivative of the denominator.</p>', explanation: 'The numerator is the derivative of the denominator, so an antiderivative is $\\ln(x^2 + 3x + 2)$. The value is $\\ln 6 - \\ln 2 \\approx 1.0986$.' },
    { difficulty: 'hard', question: 'In $\\frac{3x - 1}{(x - 2)^2} = \\frac{A}{x - 2} + \\frac{B}{(x - 2)^2}$, what is $B$?', accept: [5], placeholder: 'Number', hint: '<p>Clear the denominators, then use the root of the factor.</p>', explanation: 'Multiply by $(x - 2)^2$: $3x - 1 = A(x - 2) + B$. At $x = 2$ the first term is zero, so $B = 3 \\cdot 2 - 1 = 5$.' },
    { difficulty: 'medium', question: '$\\int_0^1 \\frac{x}{(x^2 + 3)^2}\\,dx =$?', accept: ['1/24'], placeholder: 'e.g. 3/7', hint: '<p>Substitute for the inside of the square.</p>', explanation: 'Let $u = x^2 + 3$, which goes from 3 to 4. The integral is $\\frac{1}{2}\\int_{3}^{4} u^{-2}\\,du$. Its value is $\\frac{1}{2}\\left(\\frac{1}{3} - \\frac{1}{4}\\right) = \\frac{1}{24}$.' },
    { difficulty: 'hard', question: '$\\int_0^{\\ln 3} \\frac{e^x}{(1 + e^x)^2}\\,dx =$?', accept: ['1/4'], placeholder: 'e.g. 3/7', hint: '<p>Let u be the whole denominator inside the square.</p>', explanation: 'Let $u = 1 + e^x$, which goes from 2 to 4. The integral of $u^{-2}$ is $-\\frac{1}{u}$, so the value is $\\frac{1}{2} - \\frac{1}{4} = \\frac{1}{4}$.' }
        ],
        stepBuilder: [
          { difficulty: 'medium', question: 'Evaluate $\\int \\frac{2x}{x^2+1}\\,dx$ by substitution.', steps: [
            { content: 'Let $u = x^2 + 1$. Then $du = 2x\\,dx$.' },
            { content: '$\\int \\frac{du}{u} = \\ln|u| + C$.' },
            { content: '$= \\ln(x^2+1) + C$. (Absolute value unnecessary since $x^2+1 \\gt 0$.)' },
    { difficulty: 'hard', question: 'Find the area between $y = x$ and $y = x^2$ on $[0,1]$.', steps: [
      { content: 'Top function: $y = x$ (above $y = x^2$ on $[0,1]$).' },
      { content: '$\\int_0^1 (x - x^2)\\,dx = [x^2/2 - x^3/3]_0^1$.' },
      { content: '$= 1/2 - 1/3 = 1/6$.' }
    ], explanation: 'Area between curves: $\\int (\\text{top} - \\text{bottom})\\,dx$.' }
          ], explanation: 'When the numerator is the derivative of the denominator, use u-sub.' }
        ],
        matching: [
          { difficulty: 'medium', instruction: 'Match integral type to technique:', pairs: [
            { left: '$\\int f(g(x))g\'(x)\\,dx$', right: 'u-Substitution' },
            { left: '$\\int x e^x\\,dx$', right: 'Integration by Parts' },
            { left: '$\\int \\frac{1}{(x-1)(x+2)}\\,dx$', right: 'Partial Fractions' },
            { left: '$\\int \\sin^2 x\\,dx$', right: 'Trig Identity' }
          ] }
        ],
        fillBlanks: [
          { difficulty: 'easy', context: 'u-Substitution:', expression: 'If $u = g(x)$, then $du =$ {{0}} $dx$.', blanks: [ { accept: ["g'(x)", 'g\'(x)'], size: 8 } ], explanation: 'Differentiate the substitution.' },
          { difficulty: 'medium', context: 'LIATE priority:', expression: 'In IBP, choose $u$ from: {{0}}, Inverse trig, Algebraic, Trig, Exponential.', blanks: [ { accept: ['Logarithmic', 'Log', 'Logs'], size: 12 } ], explanation: 'L = Logarithmic (first priority for $u$).' }
        ],
        stuckGuide: { html: `<div class="callout callout-tip"><h4> Integration Technique Selection</h4>
          <ol><li>Composite function with derivative? → <strong>u-substitution.</strong></li>
          <li>Product of two types? → <strong>IBP (LIATE).</strong></li>
          <li>Rational with factorable denominator? → <strong>Partial fractions.</strong></li>
          <li>Trig powers? → <strong>Trig identities.</strong></li></ol></div>` }
      },
      {
        id: 'taylor-series',
        title: 'Taylor and Maclaurin Series',
        description: 'Taylor polynomials, their infinite series, and when they represent a function.',
        prereqRecap: [
          { term: 'Derivative', definition: '$f\'(x)$ is the rate of change. $f^{(n)}(x)$ is the $n$th derivative.' },
          { term: 'Factorial', definition: '$n! = n \\times (n-1) \\times \\cdots \\times 1$. $0! = 1$ by convention.' },
          { term: 'Convergence', definition: 'An infinite sum has a finite value. $\\sum_{n=0}^{\\infty} \\frac{1}{2^n} = 2$.' }
        ],
        whyExists: { html: `
          <p><strong>Why use polynomial approximations?</strong> Polynomials use addition and multiplication. For example, $\\sin(x) = x - \\frac{x^3}{6} + \\frac{x^5}{120} - \\cdots$ can approximate $\\sin(0.5)$ by arithmetic. Numerical libraries may use different approximations and range-reduction methods.</p>
          <p><strong>Why do the coefficients have this form?</strong> If $f(x)$ equals a power series $\\sum c_n x^n$ near zero, differentiating the series gives $c_n = \\frac{f^{(n)}(0)}{n!}$. Derivatives at a point determine the formal Taylor coefficients, but they do not always determine the original function nearby. To establish equality, show that the Taylor remainder tends to zero at the input in question.</p>
          <p><strong>Practical application:</strong> Physics linearizes complex forces using Taylor expansions. $\\sin\\theta \\approx \\theta$ for small angles drives pendulum theory. Signal processing, numerical methods, and differential equation solvers all rely on Taylor approximations.</p>
          ${WHY('Why the factorial in the denominator?', '<p>When you differentiate $x^n$ repeatedly, each differentiation multiplies by the current power: $\\frac{d^n}{dx^n}x^n = n!$. The $n!$ in the denominator of $\\frac{f^{(n)}(a)}{n!}$ cancels this, so each coefficient matches its derivative. Without the factorial, the coefficients would grow uncontrollably.</p>')}
        ` },
        hook: { html: `
          <div class="callout callout-puzzle"><h4> Puzzle: How Does Your Calculator Compute $\\sin(0.5)$?</h4>
          <p>One way to approximate sine uses its Taylor series: $\\sin(x) = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\cdots$</p>
          <p>For $x = 0.5$: $0.5 - \\frac{0.125}{6} + \\frac{0.03125}{120} \\approx 0.4794$. Just three terms give 4 decimal places of accuracy.</p></div>` },
        concept: { html: `
          <p>If all derivatives exist at $a$, the <strong>Taylor series</strong> of $f$ centered there is the formal power series</p>
          <div class="math-block">$$\\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x-a)^n$$</div>
          <p>This series equals $f(x)$ only where the Taylor remainders tend to zero. Even convergence of the series is not enough: define $f(x)=e^{-1/x^2}$ for $x\\ne0$ and $f(0)=0$. Every derivative at zero is zero, so its Taylor series is identically zero, although $f(x)>0$ for $x\\ne0$.</p>
          <p>When $a = 0$, it is called a <strong>Maclaurin series</strong>.</p>
          <div class="callout callout-key"><h4>Essential Maclaurin Series</h4>
          <ul>
            <li>$e^x = \\sum_{n=0}^{\\infty} \\frac{x^n}{n!} = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\cdots$ (converges for all $x$)</li>
            <li>$\\sin x = \\sum_{n=0}^{\\infty} \\frac{(-1)^n x^{2n+1}}{(2n+1)!} = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\cdots$</li>
            <li>$\\cos x = \\sum_{n=0}^{\\infty} \\frac{(-1)^n x^{2n}}{(2n)!} = 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\cdots$</li>
            <li>$\\frac{1}{1-x} = \\sum_{n=0}^{\\infty} x^n = 1 + x + x^2 + x^3 + \\cdots$ (for $|x| \\lt 1$)</li>
            <li>$\\ln(1+x) = \\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1} x^n}{n} = x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\cdots$ (for $-1 < x \\leq 1$)</li>
          </ul></div>` },
        definition: { html: `
          <p><strong>Convergence Tests for Series:</strong></p>
          <ul>
            <li><strong>Ratio Test:</strong> for nonzero terms, let $L = \\lim_{n \\to \\infty} \\left|\\frac{a_{n+1}}{a_n}\\right|$. If $L \\lt 1$ the series converges absolutely, if $L \\gt 1$ it diverges, and $L = 1$ is inconclusive.</li>
            <li><strong>Root Test:</strong> $L = \\lim_{n \\to \\infty} \\sqrt[n]{|a_n|}$. If $L \\lt 1$ the series converges absolutely, if $L \\gt 1$ it diverges, and $L = 1$ is inconclusive.</li>
            <li><strong>Integral Test:</strong> If $f$ is positive, continuous and decreasing for all $x\\geq N$, and $a_n=f(n)$ for integers $n\\geq N$, then $\\sum_{n=N}^{\\infty}a_n$ and $\\int_N^\\infty f(x)\\,dx$ either both converge or both diverge. A finite initial part does not affect convergence.</li>
            <li><strong>Comparison Test:</strong> suppose $0 \\leq a_n \\leq b_n$. If $\\sum b_n$ converges, so does $\\sum a_n$. If $\\sum a_n$ diverges, so does $\\sum b_n$. The other two directions decide nothing.</li>
          </ul>
          <p><strong>Radius of Convergence:</strong> A power series converges for $|x-a|< R$ and diverges for $|x-a|>R$; check endpoints separately. The ratio or root test can sometimes find $R$, but either test may be inconclusive. Convergence still does not guarantee that a Taylor series equals its function.</p>` },
        examples: [{
          title: 'Finding a Taylor Series',
          problem: 'Find the Maclaurin series for $f(x) = e^{-x^2}$.',
          steps: [
            { title: 'Start with the known series for $e^u$', content: '$e^u = \\sum_{n=0}^{\\infty} \\frac{u^n}{n!}$', why: 'We already know the series for $e^u$. Substitution is faster than computing derivatives.' },
            { title: 'Substitute $u = -x^2$', content: '$e^{-x^2} = \\sum_{n=0}^{\\infty} \\frac{(-x^2)^n}{n!} = \\sum_{n=0}^{\\infty} \\frac{(-1)^n x^{2n}}{n!}$', why: '$(-x^2)^n = (-1)^n x^{2n}$. Every power of $x$ is even.' },
            { title: 'Write first few terms', content: '$e^{-x^2} = 1 - x^2 + \\frac{x^4}{2!} - \\frac{x^6}{3!} + \\cdots$', why: 'Expanding for $n = 0, 1, 2, 3$ gives these terms. Converges for all $x$.' }
          ]
        }],
        flashCards: [
      { type: 'define', front: 'What is a Taylor series?', back: 'The formal sum of $\\frac{f^{(n)}(a)}{n!}(x-a)^n$, when all derivatives exist at a. It equals f only where the remainders tend to zero. A series centered at 0 is called a Maclaurin series.' },
      { type: 'why', front: 'Why use Taylor series?', back: 'Taylor polynomials can approximate functions locally when their remainder is controlled. For example, $\\sin(x)$ near 0 is approximately $x - x^3/6$.' },
      { type: 'how', front: 'How to find the radius of convergence?', back: 'Use the ratio test. When the coefficients are eventually nonzero and the limit exists, $R = \\lim |a_n/a_{n+1}|$. The series converges for $|x-a| < R$ and diverges for $|x-a| > R$. At $|x-a| = R$, test separately.' }
    ],
    exercises: [{
          difficulty: 'easy',
          question: 'The Maclaurin series for $e^x$ starts with: $1 + x + \\frac{x^2}{2!} + \\ldots$ What is the next term?',
          options: ['$\\frac{x^3}{3!}$', '$\\frac{x^3}{3}$', '$x^3$', '$\\frac{x^4}{4!}$'],
          correctIndex: 0,
          hint: '<p>Pattern: $\\frac{x^n}{n!}$.</p>',
          correctExplanation: 'For $n = 3$: $\\frac{x^3}{3!} = \\frac{x^3}{6}$.',
          wrongExplanations: { 1: 'Denominator is $n! = 6$, not $n = 3$.', 2: 'Missing the $n!$ denominator.', 3: 'That is the $n=4$ term.' }
        },{
          difficulty: 'medium',
          question: 'The Maclaurin series for $\\sin x$ contains only:',
          options: ['Even powers of $x$', 'Odd powers of $x$', 'All powers of $x$', 'No negative terms'],
          correctIndex: 1,
          hint: '<p>$\\sin x = x - x^3/3! + x^5/5! - \\cdots$</p>',
          correctExplanation: '$\\sin x$ is an odd function, so its Taylor series contains only odd powers: $x, x^3, x^5, \\ldots$',
          wrongExplanations: { 0: 'Even powers appear in $\\cos x$, not $\\sin x$.', 2: 'Only odd powers appear.', 3: 'The series alternates: $+, -, +, -, \\ldots$' }
        },{
          difficulty: 'hard',
          question: 'The radius of convergence of $\\sum \\frac{x^n}{n!}$ is:',
          options: ['$R = 1$', '$R = e$', '$R = \\infty$', '$R = 0$'],
          correctIndex: 2,
          hint: '<p>Apply the Ratio Test.</p>',
          correctExplanation: 'Ratio: $\\frac{|x|}{n+1} \\to 0 \\lt 1$ for all $x$. Converges everywhere: $R = \\infty$.',
          wrongExplanations: { 0: 'That is $\\sum x^n$ (geometric). Factorial grows much faster.', 1: 'The series converges for all $x$, not just $|x| < e$.', 3: '$R = 0$ means convergence only at center.' }
        }],
        freeResponse: [
          { difficulty: 'easy', question: 'First 3 terms of $e^x$ Maclaurin series:', accept: ['1 + x + x^2/2', '1+x+x^2/2'], placeholder: 'e.g. 1+x+...', explanation: '$e^x = 1 + x + \\frac{x^2}{2} + \\cdots$' },
          { difficulty: 'easy', question: 'The Maclaurin series for $\\cos x$ starts with: $1 - $ ? $ + \\cdots$', accept: ['x^2/2', 'x^2/2!'], placeholder: 'Second term', explanation: '$\\cos x = 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\cdots$' },
          { difficulty: 'medium', question: 'Use $1 + x + \\frac{x^2}{2}$, the first three terms of the series of $e^x$, to estimate $e^{0.4}$.', accept: [1.48], placeholder: 'Number', hint: '<p>Put the number into each term and add.</p>', explanation: '$1 + 0.4 + \\frac{0.4^2}{2} = 1 + 0.4 + 0.08 = 1.48$.' },
          { difficulty: 'medium', question: 'Radius of convergence of $\\sum x^n/n!$:', accept: ['infinity', 'inf'], placeholder: 'R = ?', explanation: 'Ratio test: $\\frac{|x|}{n+1} \\to 0 < 1$ for all $x$. $R = \\infty$.' },
          { difficulty: 'hard', question: 'The polynomial $x - \\frac{x^3}{6}$ estimates $\\sin x$ at $x = 0.5$. The error is at most the size of the first term of the series that is left out. Find this bound to 5 decimals.', accept: [0.00026], tolerance: 0.000005, placeholder: 'Number', hint: '<p>The next term of the sine series gives the bound.</p>', explanation: 'The first term left out is $\\frac{x^5}{5!}$. The bound is $\\frac{0.5^5}{120} \\approx 0.00026$.' },
    { difficulty: 'easy', question: 'What is the coefficient of $x^2$ in the Maclaurin series of $e^{3x}$?', accept: ['9/2', '4.5'], placeholder: 'e.g. 7/3', hint: '<p>Put the whole exponent into the series of the exponential.</p>', explanation: 'The term is $\\frac{(3x)^2}{2!}$, so the coefficient is $\\frac{3^2}{2} = \\frac{9}{2}$.' },
    { difficulty: 'medium', question: 'What is the coefficient of $x^3$ in the Maclaurin series of $\\sin(2x)$?', accept: ['-4/3'], placeholder: 'e.g. 7/3', hint: '<p>Put the whole inside of the sine into its series.</p>', explanation: 'The cubic term is $-\\frac{(2x)^3}{3!}$, so the coefficient is $-\\frac{2^3}{6} = -\\frac{4}{3}$.' },
    { difficulty: 'easy', question: 'A function has $f(0) = 2$ and $f\'(0) = 3$. Estimate $f(0.2)$ with its Taylor polynomial of degree 1 at 0.', accept: [2.6], placeholder: 'Number', hint: '<p>A first degree polynomial follows the tangent line.</p>', explanation: '$f(x) \\approx f(0) + f\'(0)x$, so the estimate is $2 + 3 \\cdot 0.2 = 2.6$.' },
    { difficulty: 'medium', question: 'What is the coefficient of $x^4$ in the Maclaurin series of $e^{3x^2}$?', accept: ['9/2', '4.5'], placeholder: 'e.g. 7/3', hint: '<p>Put the whole exponent into the series of the exponential.</p>', explanation: 'Put $u = 3x^2$ into $1 + u + \\frac{u^2}{2}$. The $x^4$ term comes from $\\frac{u^2}{2}$, so the coefficient is $\\frac{3^2}{2} = \\frac{9}{2}$.' },
    { difficulty: 'hard', question: 'Use the first two nonzero terms of the series of $e^{-x^2}$ to estimate $\\int_0^{0.5} e^{-x^2}\\,dx$. Give 4 decimals.', accept: [0.4583], tolerance: 0.00005, placeholder: 'Number', hint: '<p>Expand the exponential, then integrate term by term.</p>', explanation: 'The first two terms are $1 - x^2$. Integrating them gives $0.5 - \\frac{0.5^3}{3} \\approx 0.4583$.' },
    { difficulty: 'easy', question: 'What is the coefficient of $x^3$ in the Maclaurin series of $\\frac{1}{1 - 2x}$?', accept: [8], placeholder: 'Number', hint: '<p>This is a geometric series.</p>', explanation: 'Use $\\frac{1}{1 - u} = 1 + u + u^2 + \\cdots$ with $u = 2x$. The coefficient is $2^3 = 8$.' },
    { difficulty: 'medium', question: 'A function has $f(0) = 1$, $f\'(0) = 3$, and $f\'\'(0) = 4$. What is the value at $x = 2$ of its Taylor polynomial of degree 2 at 0?', accept: [15], placeholder: 'Number', hint: '<p>Each derivative gives one coefficient of the polynomial.</p>', explanation: 'The polynomial is $f(0) + f\'(0)x + \\frac{f\'\'(0)}{2}x^2$. At $x = 2$ it is $1 + 3 \\cdot 2 + 2 \\cdot 2^2 = 15$.' },
    { difficulty: 'hard', question: 'Use the series to find $\\lim_{x \\to 0} \\frac{e^{3x} - 1 - 3x}{x^2}$.', accept: ['9/2', '4.5'], placeholder: 'e.g. 7/3', hint: '<p>Replace the exponential by its series and cancel.</p>', explanation: 'The first two terms of the series cancel with the other two terms of the top. The next one is $\\frac{(3x)^2}{2}$, so the limit is $\\frac{3^2}{2} = \\frac{9}{2}$.' },
    { difficulty: 'medium', question: 'What is the coefficient of $x^2$ in the Maclaurin series of $\\sqrt{1 + 2x}$?', accept: ['-1/2'], placeholder: 'e.g. -7/3', hint: '<p>Use the binomial series with exponent one half.</p>', explanation: 'The series of $\\sqrt{1 + u}$ is $1 + \\frac{u}{2} - \\frac{u^2}{8} + \\cdots$. With $u = 2x$ the coefficient is $-\\frac{2^2}{8} = -\\frac{1}{2}$.' },
    { difficulty: 'medium', question: 'A function is given by $f(x) = \\sum_{n=0}^{\\infty} c_nx^n$ near 0, and $c_3 = 5$. What is $f\'\'\'(0)$?', accept: [30], placeholder: 'Number', hint: '<p>Match the coefficient with the Taylor formula.</p>', explanation: 'The Taylor coefficient is $c_3 = \\frac{f\'\'\'(0)}{3!}$. So $f\'\'\'(0) = 6 \\cdot 5 = 30$.' },
    { difficulty: 'hard', question: 'Use series to find $\\lim_{x \\to 0} \\frac{1 - \\cos(3x)}{x\\sin(2x)}$.', accept: ['9/4'], placeholder: 'e.g. 7/3', hint: '<p>Keep the first nonzero term of the top and of the bottom.</p>', explanation: 'The top begins with $\\frac{9}{2}x^2$, and the bottom begins with $2x^2$. The limit is $\\frac{9}{2 \\cdot 2} = \\frac{9}{4}$.' },
    { difficulty: 'hard', question: 'A function satisfies $|f\'\'\'(x)| \\le 6$ for $0 \\le x \\le 0.5$. Its Taylor polynomial of degree 2 at 0 is used at $x = 0.5$. What is the largest error that the remainder formula allows? Give 4 decimals.', accept: [0.125], tolerance: 0.00005, placeholder: 'Number', hint: '<p>The remainder uses the next derivative and the next power.</p>', explanation: 'The bound is the largest third derivative times $\\frac{h^3}{3!}$. That is $\\frac{6 \\cdot 0.5^3}{6} \\approx 0.125$.' },
    { difficulty: 'medium', question: 'Find the radius of convergence of $\\sum_{n=0}^{\\infty} \\frac{(x - 2)^n}{3^n}$.', accept: [3], placeholder: 'Number', hint: '<p>Apply the ratio test and solve for the distance from the center.</p>', explanation: 'The series is geometric with ratio $\\frac{x - 2}{3}$. It converges when $|x - 2| \\lt 3$, so the radius is 3.' },
    { difficulty: 'easy', question: 'Use $1 - \\frac{x^2}{2}$ to estimate $\\cos(0.2)$, with the angle in radians.', accept: [0.98], placeholder: 'Number', hint: '<p>Put the number into the polynomial.</p>', explanation: '$1 - \\frac{0.2^2}{2} = 1 - 0.02 = 0.98$.' },
    { difficulty: 'hard', question: 'The series $1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\cdots$ for $\\cos x$ is used at $x = 1$. What is the smallest number of nonzero terms to keep so that the size of the first term left out is below $0.001$?', accept: [4], placeholder: 'Number', hint: '<p>Work out the sizes of the terms one by one.</p>', explanation: 'After 4 terms the first one left out is $\\frac{1^{8}}{8!}$, and it is below 0.001. The one before it, $\\frac{1^{6}}{6!}$, is not. So the answer is 4.' },
    { difficulty: 'medium', question: 'A function has $f(1) = 4$, $f\'(1) = 2$, and $f\'\'(1) = 6$. Estimate $f(1.1)$ with its Taylor polynomial of degree 2 at 1.', accept: [4.23], placeholder: 'Number', hint: '<p>The step is the distance from the center.</p>', explanation: 'The step is $1.1 - 1 = 0.1$. The estimate is $f(1) + f\'(1) \\cdot 0.1 + \\frac{f\'\'(1)}{2} \\cdot 0.1^2$, which is $4 + 2 \\cdot 0.1 + 3 \\cdot 0.1^2 = 4.23$.' },
    { difficulty: 'medium', question: 'Find $\\sum_{n=0}^{\\infty} \\frac{1.5^n}{n!}$ to 3 decimals.', accept: [4.482], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Which function has this series?</p>', explanation: 'This is the series of $e^x$ at $x = 1.5$. The sum is $e^{1.5} \\approx 4.482$.' },
    { difficulty: 'hard', question: 'What is the coefficient of $x^2$ in the Maclaurin series of $e^{3x}\\cos(2x)$?', accept: ['5/2', '2.5'], placeholder: 'e.g. 7/3', hint: '<p>Multiply the two series and collect the square terms.</p>', explanation: 'Multiply $1 + 3x + \\frac{9}{2}x^2$ by $1 - \\frac{4}{2}x^2$. The square terms give $\\frac{9 - 4}{2} = \\frac{5}{2}$.' },
    { difficulty: 'medium', question: 'What is the coefficient of $x^{4}$ in the Maclaurin series of $\\ln(1 + x)$? Give a fraction with its sign.', accept: ['-1/4'], placeholder: 'e.g. -3/7', hint: '<p>Write the first terms of the series and find the pattern.</p>', explanation: 'The series is $x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\cdots$, and the signs alternate. The coefficient of $x^{4}$ is $-\\frac{1}{4}$.' },
    { difficulty: 'hard', question: 'Find $4\\sum_{n=0}^{\\infty} \\frac{(-1)^n}{(2n+1)!}\\left(\\frac{\\pi}{6}\\right)^{2n+1}$.', accept: ['2'], placeholder: 'e.g. 7/3', hint: '<p>Compare the terms with the series you know.</p>', explanation: 'The sum is the sine series at $\\frac{\\pi}{6}$. So the value is $4\\sin\\frac{\\pi}{6} = 2$.' },
    { difficulty: 'easy', question: 'Use $x - \\frac{x^3}{6}$ to estimate $\\sin(0.3)$, with the angle in radians. Give 4 decimals.', accept: [0.2955], tolerance: 0.00005, placeholder: 'Number', hint: '<p>Put the number into the polynomial.</p>', explanation: '$0.3 - \\frac{0.3^3}{6} \\approx 0.2955$.' },
    { difficulty: 'hard', question: 'What is the right end of the interval of convergence of $\\sum_{n=1}^{\\infty} \\frac{n(x - 2)^n}{3^n}$?', accept: [5], placeholder: 'Number', hint: '<p>Find the center and the radius first.</p>', explanation: 'The ratio of neighboring terms tends to $\\frac{|x - 2|}{3}$. The radius is $3$ around the center $2$, so the right end is $2 + 3 = 5$.' },
    { difficulty: 'easy', question: 'Let $f(x) = 1 + 2x + 5x^2 + 3x^3$. What is $f\'\'(0)$?', accept: [10], placeholder: 'Number', hint: '<p>Differentiate twice, then put in zero.</p>', explanation: 'Only the square term is left after two derivatives at 0, so $f\'\'(0) = 2 \\cdot 5 = 10$.' },
    { difficulty: 'hard', question: 'The coefficient of $x^2$ in the Maclaurin series of $e^{ax}$ is $8$. Find the positive number $a$.', accept: [4], placeholder: 'Number', hint: '<p>Write the coefficient with the unknown, then solve.</p>', explanation: 'The coefficient is $\\frac{a^2}{2}$. So $a^2 = 16$, and the positive root is $a = 4$.' },
    { difficulty: 'easy', question: 'Use the first two terms of the binomial series, $1 + nx$, to estimate $(1.02)^{5}$.', accept: [1.1], placeholder: 'Number', hint: '<p>The first two terms of the binomial series are linear.</p>', explanation: 'Write $1.02 = 1 + 0.02$. Then $1 + nx$ is $1 + 0.1 = 1.1$.' },
    { difficulty: 'hard', question: 'What is the coefficient of $x^2$ in the binomial series of $(1 + x)^{1/2}$? Give a fraction.', accept: ['-1/8'], placeholder: 'e.g. 7/3', hint: '<p>Use the general binomial coefficient for the square term.</p>', explanation: 'The coefficient is $\\frac{r(r - 1)}{2!}$ with $r = \\frac{1}{2}$. It is $\\frac{1}{2} \\cdot \\left(\\frac{1}{2}\\right) \\cdot \\left(-\\frac{1}{2}\\right) = -\\frac{1}{8}$.' },
    { difficulty: 'easy', question: 'Near $x = 2$, a function is $f(x) = 3 + 5(x - 2) + 7(x - 2)^2 + \\cdots$. What is $f\'(2)$?', accept: [5], placeholder: 'Number', hint: '<p>Differentiate the series term by term.</p>', explanation: 'At $x = 2$ only the linear term has a derivative that is not zero. So $f\'(2) = 5$.' },
    { difficulty: 'hard', question: 'Let $f(x) = x^2e^{2x}$. Use its Maclaurin series to find $f^{(4)}(0)$.', accept: [48], placeholder: 'Number', hint: '<p>Find the coefficient of the fourth power, then use the Taylor formula.</p>', explanation: 'The $x^4$ term is $x^2 \\cdot \\frac{(2x)^2}{2}$, with coefficient $\\frac{4}{2}$. Multiply it by $4!$ to get $12 \\cdot 4 = 48$.' },
    { difficulty: 'medium', question: 'What is the coefficient of $x^4$ in the Maclaurin series of $\\cos(2x)$?', accept: ['2/3'], placeholder: 'e.g. 7/3', hint: '<p>Put the whole inside of the cosine into its series.</p>', explanation: 'The term is $\\frac{(2x)^4}{4!}$, so the coefficient is $\\frac{2^4}{24} = \\frac{2}{3}$.' },
    { difficulty: 'hard', question: 'Use $x - \\frac{x^3}{3} + \\frac{x^5}{5}$ to estimate $\\arctan(0.5)$. Give 4 decimals.', accept: [0.4646], tolerance: 0.00005, placeholder: 'Number', hint: '<p>Put the number into all three terms.</p>', explanation: '$0.5 - \\frac{0.5^3}{3} + \\frac{0.5^5}{5} \\approx 0.4646$.' },
    { difficulty: 'medium', question: 'Use $x - \\frac{x^2}{2}$, the start of the series of $\\ln(1 + x)$, to estimate $\\ln(1.2)$.', accept: [0.18], placeholder: 'Number', hint: '<p>Write the input as one plus a small number.</p>', explanation: 'Here $x = 0.2$, because 1.2 equals $1 + x$. Then $x - \\frac{x^2}{2}$ is $0.2 - 0.02 = 0.18$.' },
    { difficulty: 'hard', question: 'Use the series to find $\\lim_{x \\to 0} \\frac{\\ln(1 + 3x) - 3x}{x^2}$.', accept: ['-9/2', '-4.5'], placeholder: 'e.g. -7/3', hint: '<p>Expand the logarithm and cancel the linear term.</p>', explanation: 'The linear term of the logarithm cancels, and the next term is $-\\frac{(3x)^2}{2}$. The limit is $-\\frac{3^2}{2} = -\\frac{9}{2}$.' }
        ],
        stepBuilder: [
          { difficulty: 'medium', question: 'Find the Maclaurin series for $f(x) = \\frac{1}{1+x}$.', steps: [
            { content: 'Start with known: $\\frac{1}{1-u} = \\sum u^n$.' },
            { content: 'Substitute $u = -x$: $\\frac{1}{1+x} = \\sum (-x)^n = \\sum (-1)^n x^n$.' },
            { content: '$= 1 - x + x^2 - x^3 + \\cdots$ for $|x| \\lt 1$.' }
          ], explanation: 'Substitution into known series avoids computing derivatives.' }
        ],
        matching: [
          { difficulty: 'medium', instruction: 'Match convergence test to best use case:', pairs: [
            { left: 'Ratio Test', right: 'Series with factorials or exponentials' },
            { left: 'Integral Test', right: 'Positive, continuous, eventually decreasing functions' },
            { left: 'Comparison Test', right: 'Comparing to known series' },
            { left: 'Alternating Series Test', right: 'Series with $(-1)^n$ factor' }
          ] }
        ],
        fillBlanks: [
          { difficulty: 'easy', context: 'Taylor series:', expression: 'The Maclaurin series is centered at $a =$ {{0}}.', blanks: [ { accept: ['0'], size: 3 } ], explanation: 'Maclaurin = Taylor centered at 0.' },
          { difficulty: 'medium', context: 'Ratio test:', expression: 'If $\\lim |a_{n+1}/a_n| = L$ and $L \\lt 1$, the series {{0}}.', blanks: [ { accept: ['converges'], size: 10 } ], explanation: 'Ratio test: $L \\lt 1$ means absolute convergence.' }
        ],
        multiPart: [
          { difficulty: 'hard', question: 'p-series $\\sum 1/n^p$: determine convergence.', parts: [
            { question: 'Does $\\sum 1/n$ converge? (yes/no)', accept: ['no', 'No'], placeholder: 'yes/no', explanation: 'Harmonic series ($p=1$) diverges.' },
            { question: 'Does $\\sum 1/n^2$ converge? (yes/no)', accept: ['yes', 'Yes'], placeholder: 'yes/no', explanation: '$p = 2 \\gt 1$: converges.' },
            { question: 'Threshold: p-series converges when $p >$ ?', accept: [1, '1'], placeholder: 'Number', explanation: '$\\sum 1/n^p$ converges iff $p \\gt 1$.' }
          ], completionMessage: 'p-series test: converges iff $p \\gt 1$. The boundary $p = 1$ (harmonic) diverges.' }
        ],
        stuckGuide: { html: `<div class="callout callout-tip"><h4> Series Strategy</h4>
          <ol><li><strong>Use known series</strong> and substitute, rather than computing all derivatives.</li>
          <li><strong>Ratio Test</strong> is the default for convergence. Works on most series.</li>
          <li><strong>p-series:</strong> $\\sum 1/n^p$ converges iff $p \\gt 1$.</li>
          <li><strong>Partial sums</strong> give polynomial approximations.</li></ol></div>` }
      }
    ]
  });
})();
