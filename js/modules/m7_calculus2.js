/* ============================================================
   MODULE 7: Calculus 2 : Integration Techniques & Series (4 topics)
   ============================================================ */
(function() {
if (!window.MATH_MODULES) window.MATH_MODULES = [];
const WHY = (title, body) => `<div class="why-box"><div class="why-box-header" onclick="MathEngine.toggleWhyBox(this)">${title}</div><div class="why-box-body">${body}</div></div>`;

window.MATH_MODULES.push({
id: 'calculus2',
order: 11,
title: 'Calculus 2B: Series, Applications, and Differential Equations',
description: 'Cover integration by parts, sequences, series convergence, applications of integrals, parametric and polar curves, and first-order differential equations, building on Calculus 2A: Integration Techniques and Taylor Series.',
topics: [

/* TOPIC 7.1: Integration by Parts */
{
  id: 'integration-by-parts',
  title: 'Integration by Parts',
  description: 'The product rule in reverse: integrating products of functions.',
  prereqRecap: [
    { term: 'Product Rule', definition: '$(fg)\' = f\'g + fg\'$.' },
    { term: 'Integral', definition: '$\\int f(x)\\,dx = F(x) + C$ where $F\' = f$.' },
    { term: 'U-Substitution', definition: 'Let $u = g(x)$ to simplify $\\int f(g(x))g\'(x)\\,dx$.' }
  ],
  whyExists: { html: `
    <p><strong>Why integration by parts?</strong> U-substitution handles compositions. Integration by parts handles products: $\\int x e^x\\,dx$, $\\int x \\sin x\\,dx$, $\\int \\ln x\\,dx$. It comes from integrating the product rule.</p>
    ${WHY('Derivation', '<p>Product rule: $(uv)\' = u\'v + uv\'$. Integrate both sides: $uv = \\int u\'v\\,dx + \\int uv\'\\,dx$. Rearrange: $$\\int uv\'\\,dx = uv - \\int u\'v\\,dx$$ Or in differential form: $\\int u\\,dv = uv - \\int v\\,du$.</p>')}
  ` },
  concept: { html: `

<div class="callout callout-key"><h4>Integration by Parts Formula</h4>
    <p>$$\\int u\\,dv = uv - \\int v\\,du$$</p>
    <p>Choose $u$ and $dv$ from the integrand. Then compute $du$ and $v$.</p></div>
    <div class="callout callout-key"><h4>LIATE Rule (choosing $u$)</h4>
    <p>Choose $u$ from the first type you encounter in this list:</p>
    <ol>
      <li><strong>L</strong>ogarithmic: $\\ln x$</li>
      <li><strong>I</strong>nverse trig: $\\arctan x$</li>
      <li><strong>A</strong>lgebraic: $x^n$</li>
      <li><strong>T</strong>rigonometric: $\\sin x, \\cos x$</li>
      <li><strong>E</strong>xponential: $e^x$</li>
    </ol>
    ${WHY('Why this order?', '<p>Functions at the top of LIATE simplify when differentiated ($\\frac{d}{dx}\\ln x = \\frac{1}{x}$), while those at the bottom simplify when integrated ($\\int e^x\\,dx = e^x$). Choosing $u$ from the top makes $du$ simpler and $v$ manageable.</p>')}</div>
  ` },
  definition: { html: `<p><strong>Integration by Parts:</strong> $\\int u\\,dv = uv - \\int v\\,du$. Trades one integral for (hopefully) a simpler one.</p>` },
  examples: [{
    title: 'IBP Example',
    problem: 'Evaluate $\\int x e^x\\,dx$.',
    steps: [
      { title: 'Choose $u$ and $dv$', content: '$u = x$ (algebraic), $dv = e^x\\,dx$.', why: 'LIATE: $x$ (algebraic) comes before $e^x$ (exponential).' },
      { title: 'Compute $du$ and $v$', content: '$du = dx$, $v = e^x$.', why: 'Differentiate $u$, integrate $dv$.' },
      { title: 'Apply formula', content: '$xe^x - \\int e^x\\,dx = xe^x - e^x + C = e^x(x-1) + C$.', why: '$uv - \\int v\\,du = xe^x - \\int e^x\\,dx$.' }
    ]
  },
  {
    title: 'IBP with Tabular Method (Repeated IBP)',
    problem: 'Evaluate $\\int x^2 e^x\\,dx$.',
    steps: [
      { title: 'Set up tabular method', content: 'Differentiate $u = x^2$ repeatedly; integrate $dv = e^x\\,dx$ repeatedly. Signs alternate: $+, -, +$.', why: 'The tabular method organizes repeated IBP into a table when one factor eventually differentiates to 0.' },
      { title: 'Build the table', content: 'Derivatives of $x^2$: $x^2 \\to 2x \\to 2 \\to 0$. Antiderivatives of $e^x$: $e^x \\to e^x \\to e^x$.', why: 'Each row pairs a derivative with the next antiderivative, with alternating signs.' },
      { title: 'Combine', content: '$+ x^2 e^x - 2x e^x + 2e^x + C = e^x(x^2 - 2x + 2) + C$.', why: 'Multiply diagonally with alternating signs: $(+)(x^2)(e^x) + (-)(2x)(e^x) + (+)(2)(e^x)$.' }
    ]
  }],
  flashCards: [
      { type: 'how', front: 'How does integration by parts work?', back: 'integral(u dv) = uv - integral(v du). Choose u and dv wisely. LIATE: Log, Inverse trig, Algebraic, Trig, Exponential.' },
      { type: 'why', front: 'Why does it work?', back: 'Reverses the product rule: d(uv) = u dv + v du. Integrate both sides and rearrange.' },
      { type: 'how', front: 'When to use tabular integration?', back: 'When one factor is a polynomial (differentiates to 0) and the other integrates easily. Create a table: differentiate down, integrate down, alternate signs.' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'In $\\int x\\cos x\\,dx$, the best choice for $u$ is:', options: ['$\\cos x$', '$x$', '$x\\cos x$', '$dx$'], correctIndex: 1, hint: '<p>LIATE: Algebraic before Trigonometric.</p>', correctExplanation: '$u = x$ (algebraic). $dv = \\cos x\\,dx$. Then $du = dx$, $v = \\sin x$.', wrongExplanations: { 0: 'Choosing $u = \\cos x$ makes $du = -\\sin x\\,dx$ and $v = x^2/2$, creating a harder integral.', 2: 'You must split the integrand into $u$ and $dv$.', 3: '$dx$ is part of $dv$, not $u$.' } },
    { difficulty: 'medium', question: '$\\int \\ln x\\,dx = $?', options: ['$\\frac{1}{x} + C$', '$x\\ln x - x + C$', '$x\\ln x + C$', '$\\frac{(\\ln x)^2}{2} + C$'], correctIndex: 1, hint: '<p>$u = \\ln x$, $dv = dx$.</p>', correctExplanation: '$u = \\ln x, du = \\frac{1}{x}dx, v = x$. $x\\ln x - \\int x \\cdot \\frac{1}{x}\\,dx = x\\ln x - x + C$.', wrongExplanations: { 0: 'That is the derivative of $\\ln x$, not its integral.', 2: 'Missing the $-x$ term from $-\\int 1\\,dx$.', 3: 'That would be $\\int \\frac{\\ln x}{x}\\,dx$, not $\\int \\ln x\\,dx$.' } },
    { difficulty: 'medium', question: '$\\int x^2 e^x\\,dx$ requires IBP how many times?', options: ['0', '1', '2', '3'], correctIndex: 2, hint: '<p>Each application reduces the power of $x$ by 1.</p>', correctExplanation: 'First IBP: $x^2 e^x - 2\\int xe^x\\,dx$. Second IBP on $\\int xe^x\\,dx$.', wrongExplanations: { 0: 'This is not a basic integral; IBP is required.', 1: 'One application leaves $\\int xe^x\\,dx$, which still needs IBP.', 3: 'Two applications reduce $x^2 \\to x \\to 1$, and $\\int e^x\\,dx = e^x$ is basic.' } },
    { difficulty: 'hard', question: '$\\int e^x \\sin x\\,dx$ requires:', options: ['One IBP', 'Two IBPs + solving for the integral', 'U-substitution', 'Cannot be integrated'], correctIndex: 1, hint: '<p>After two IBPs, the original integral reappears.</p>', correctExplanation: 'After two applications, you get $\\int e^x\\sin x\\,dx = e^x\\sin x - e^x\\cos x - \\int e^x\\sin x\\,dx$. Move the integral to the left: $2\\int e^x\\sin x\\,dx = e^x(\\sin x - \\cos x)$.', wrongExplanations: { 0: 'One IBP leaves another integral that requires IBP again.', 2: 'No obvious substitution simplifies this.', 3: 'It is integrable. Solve the algebraic equation for the integral.' } },
    { difficulty: 'hard', question: 'Evaluate $\\int_0^1 x e^{-x}\\,dx$ (to 3 decimal places):', options: ['$0.264$', '$0.368$', '$0.632$', '$1.000$'], correctIndex: 0, hint: '<p>IBP: $u = x, dv = e^{-x}dx$. Then evaluate at bounds.</p>', correctExplanation: '$u=x, v=-e^{-x}$. $[-xe^{-x}]_0^1 + \\int_0^1 e^{-x}\\,dx = -e^{-1} + [-e^{-x}]_0^1 = -e^{-1} + (-e^{-1}+1) = 1-2e^{-1} \\approx 0.264$.', wrongExplanations: { 1: '$e^{-1} \\approx 0.368$, but that is not the full computation.', 2: '$1 - e^{-1} \\approx 0.632$. The correct answer is $1 - 2e^{-1} \\approx 0.264$.', 3: 'The integral is less than the area of the unit square.' } },
    { difficulty: 'easy', question: 'The IBP formula $\\int u\\,dv = uv - \\int v\\,du$ is derived from which rule?', options: ['Chain rule', 'Product rule', 'Quotient rule', 'Power rule'], correctIndex: 1, hint: '<p>Which differentiation rule involves products?</p>', correctExplanation: 'IBP comes from integrating the product rule: $(uv)\' = u\'v + uv\'$.', wrongExplanations: { 0: 'The chain rule gives u-substitution, not IBP.', 2: 'The quotient rule is not directly integrated in standard techniques.', 3: 'The power rule gives the power rule for integration.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'In $\\int x e^x\\,dx$, what should $u$ be? (LIATE rule)', accept: ['x'], placeholder: 'u = ?', explanation: 'LIATE: Algebraic ($x$) before Exponential ($e^x$). $u = x$.' },
    { difficulty: 'easy', question: 'The IBP formula is $\\int u\\,dv = uv -$ ?', accept: ['int v du', '\\int v du', 'integral of v du'], placeholder: 'What is subtracted?', explanation: '$\\int u\\,dv = uv - \\int v\\,du$.' },
    { difficulty: 'medium', question: '$\\int \\ln x\\,dx = x\\ln x - $ ?$+ C$', accept: ['x'], placeholder: 'What term?', explanation: '$\\int \\ln x\\,dx = x\\ln x - x + C$.' },
    { difficulty: 'hard', question: '$\\int x^2 e^x\\,dx$ requires how many rounds of IBP?', accept: [2, '2'], placeholder: 'Number', explanation: 'Each round reduces $x^n$ by 1. $x^2 \\to x \\to$ constant: 2 rounds.' },
    { difficulty: 'medium', question: '$f$ has a continuous derivative, $f(1) = 7$, and $\\int_0^1 f(x)\\,dx = 3$. What is $\\int_0^1 x f\'(x)\\,dx$?', accept: [4], placeholder: 'Number', hint: '<p>Take $u = x$ and $dv = f\'(x)\\,dx$.</p>', explanation: 'With $u = x$ and $dv = f\'(x)\\,dx$ you have $du = dx$ and $v = f(x)$. So $\\int_0^1 x f\'(x)\\,dx = [x f(x)]_0^1 - \\int_0^1 f(x)\\,dx$. This is $7 - 3 = 4$.' },
    { difficulty: 'hard', question: '$\\int_0^{\\pi} x \\sin x\\, dx =$? (exact)', accept: ['pi', '3.14'], placeholder: 'Value', explanation: '$u=x, dv=\\sin x\\,dx$. $[-x\\cos x + \\sin x]_0^{\\pi} = \\pi$.' },
    { difficulty: 'easy', question: 'For $\\int x e^{4x}\\,dx$ take $u = x$ and $dv = e^{4x}\\,dx$. What is $v$, with constant $0$?', accept: ['e^(4x)/4', '(1/4)e^(4x)'], placeholder: 'Expression', hint: '<p>Integrate dv to get v.</p>', explanation: '$v = \\int e^{4x}\\,dx = \\frac{1}{4} e^{4x}$, because the derivative of the exponent is $4$.' },
    { difficulty: 'hard', question: 'Find $\\int_0^1 5x^2 e^x\\,dx$. Give 3 decimals.', accept: [3.591], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Integrate by parts twice, with the power of x as u each time.</p>', explanation: 'Two rounds of parts give $\\int x^2 e^x\\,dx = (x^2 - 2x + 2)e^x + C$. So the value is $5(e - 2) \\approx 3.591$.' },
    { difficulty: 'easy', question: 'In an integration by parts, $u = f(x)$ and $dv = dx$ give $uv = x f(x)$. If $f(2) = 3$ and $f(5) = 4$, what is $\\left[x f(x)\\right]_{2}^{5}$?', accept: [14], placeholder: 'Number', hint: '<p>Put each limit in for x, then subtract.</p>', explanation: 'The bracket is the value at the upper limit minus the value at the lower limit: $5 \\cdot 4 - 2 \\cdot 3 = 14$.' },
    { difficulty: 'hard', question: 'Find $\\int x e^{3x}\\,dx$.', accept: ['xe^(3x)/3 - e^(3x)/9 + C', '(x/3 - 1/9)e^(3x) + C', '(3x - 1)e^(3x)/9 + C'], placeholder: 'Expression', hint: '<p>Take u = x, so that du = dx.</p>', explanation: 'With $u = x$ and $dv = e^{3x}\\,dx$ you get $v = \\frac{1}{3} e^{3x}$. The integral is $uv$ minus the integral of $v$, which gives $\\frac{x}{3}e^{3x} - \\frac{1}{9} e^{3x} + C$.' },
    { difficulty: 'medium', question: 'Find $\\int_1^{4} \\ln x\\,dx$. Give 3 decimals.', accept: [2.545], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Take $u = \\ln x$ and $dv = dx$.</p>', explanation: 'An antiderivative is $x\\ln x - x$. From 1 to 4 this gives $4\\ln 4 - 3 \\approx 2.545$.' },
    { difficulty: 'hard', question: 'Reduction formula relates $\\int \\sin^n x\\,dx$ to $\\int \\sin^{n-2} x\\,dx$. For $n = 2$: $\\int \\sin^2 x\\,dx =$?', accept: ['x/2-sin(2x)/4+C', '(x-sin(x)cos(x))/2+C'], placeholder: 'Expression', explanation: 'Using $\\sin^2 x = \\frac{1-\\cos(2x)}{2}$: $\\frac{x}{2} - \\frac{\\sin(2x)}{4} + C$.' },
    { difficulty: 'medium', question: 'Find $\\int (x + 5)e^x\\,dx$. Write the factor in front of $e^x$ as one sum.', accept: ['(x + 4)e^x + C', 'xe^x + 4e^x + C'], placeholder: 'Expression', hint: '<p>Take $u$ as the factor with $x$ and $dv = e^x\\,dx$.</p>', explanation: 'With $u = x + 5$ and $dv = e^x\\,dx$: $(x + 5)e^x - \\int e^x\\,dx = (x + 4)e^x + C$.' },
    { difficulty: 'hard', question: 'Find $\\int_1^{3} x \\ln x\\,dx$. Give 3 decimals.', accept: [2.944], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Let the logarithm be u.</p>', explanation: 'With $u = \\ln x$ and $dv = x\\,dx$, an antiderivative is $\\frac{x^2}{2}\\ln x - \\frac{x^2}{4}$. From 1 to 3 this gives $\\frac{9}{2}\\ln 3 - 2 \\approx 2.944$.' },
    { difficulty: 'medium', question: 'Find $\\int_0^{\\pi/2} 4x \\cos x\\,dx$. Give 3 decimals.', accept: [2.283], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Take $u$ as the factor with $x$ and $dv = \\cos x\\,dx$.</p>', explanation: 'An antiderivative of $x\\cos x$ is $x\\sin x + \\cos x$. So the value is $4\\left(\\frac{\\pi}{2} - 1\\right) \\approx 2.283$.' },
    { difficulty: 'easy', question: 'For $\\int x \\cos(3x)\\,dx$ take $u = x$ and $dv = \\cos(3x)\\,dx$. What is $v$, with constant $0$?', accept: ['sin(3x)/3', '(1/3)sin(3x)'], placeholder: 'Expression', hint: '<p>Integrate dv to get v.</p>', explanation: '$v = \\int \\cos(3x)\\,dx = \\frac{1}{3}\\sin(3x)$, because the derivative of $3x$ is 3.' },
    { difficulty: 'hard', question: 'Find $\\int_0^{\\pi} 3 e^x \\sin x\\,dx$. Give 2 decimals.', accept: [36.21], tolerance: 0.006, placeholder: 'Number', hint: '<p>After two rounds the first integral comes back.</p>', explanation: 'Two rounds of parts give $\\int e^x \\sin x\\,dx = \\frac{1}{2}e^x(\\sin x - \\cos x) + C$. So the value is $3 \\cdot \\frac{e^{\\pi} + 1}{2} \\approx 36.21$.' },
    { difficulty: 'medium', question: 'Let $I_n = \\int_0^{\\pi/2} \\sin^n x\\,dx$. Integration by parts gives $I_n = \\frac{n-1}{n} I_{n-2}$ for $n \\ge 2$. What is $\\frac{I_{8}}{I_{4}}$?', accept: ['35/48'], placeholder: 'e.g. 5/9', hint: '<p>Apply the formula twice.</p>', explanation: '$I_{8} = \\frac{7}{8} I_{6}$ and $I_{6} = \\frac{5}{6} I_{4}$. So the ratio is $\\frac{7}{8} \\cdot \\frac{5}{6} = \\frac{35}{48}$.' },
    { difficulty: 'hard', question: '$\\int_0^1 \\ln(x)\\,dx =$?', accept: [-1, '-1'], placeholder: 'Number', explanation: 'IBP: $[x\\ln x - x]_0^1 = (0 - 1) - \\lim_{x \\to 0^+}(x\\ln x - x) = -1$.' },
    { difficulty: 'medium', question: 'Find $\\int_0^{2} x e^{-x}\\,dx$. Give 4 decimals.', accept: [0.594], tolerance: 0.00006, placeholder: 'Number', hint: '<p>Take $u = x$ and $dv = e^{-x}\\,dx$.</p>', explanation: 'An antiderivative is $-(x + 1)e^{-x}$. From 0 to 2 this gives $1 - 3e^{-2} \\approx 0.594$.' },
    { difficulty: 'easy', question: 'For an integration by parts you choose $u = 3x + 7$. Then $du = k\\,dx$. What is $k$?', accept: [3], placeholder: 'Number', hint: '<p>Differentiate u.</p>', explanation: '$du$ is the derivative of $u$ times $dx$. The derivative of $3x + 7$ is $3$, so $k = 3$.' },
    { difficulty: 'hard', question: 'Find $\\int_0^1 6 \\arctan x\\,dx$. Give 3 decimals.', accept: [2.633], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Take $u = \\arctan x$ and $dv = dx$.</p>', explanation: 'An antiderivative of $\\arctan x$ is $x\\arctan x - \\frac{1}{2}\\ln(1 + x^2)$. So the value is $6\\left(\\frac{\\pi}{4} - \\frac{\\ln 2}{2}\\right) \\approx 2.633$.' },
    { difficulty: 'medium', question: 'Find $\\int x \\sin(2x)\\,dx$.', accept: ['-xcos(2x)/2 + sin(2x)/4 + C', '(sin(2x) - 2xcos(2x))/4 + C'], placeholder: 'Expression', hint: '<p>Take u = x and dv as the sine factor.</p>', explanation: 'With $u = x$ and $v = -\\frac{1}{2}\\cos(2x)$ the integral is $-\\frac{x}{2}\\cos(2x) + \\frac{1}{4}\\sin(2x) + C$.' },
    { difficulty: 'hard', question: '$\\int (x^2 + 5x)e^x\\,dx = (x^2 + Ax + B)e^x + C$. What is $B$?', accept: [-3], placeholder: 'Number', hint: '<p>Differentiate the right side and compare.</p>', explanation: 'The derivative of the right side is $(x^2 + (A + 2)x + A + B)e^x$. So $A + 2 = 5$ and $A + B = 0$. This gives $A = 3$ and $B = -3$.' },
    { difficulty: 'easy', question: 'In an integration by parts, $\\left[uv\\right]_a^b = 12$ and $\\int_a^b v\\,du = 5$. What is $\\int_a^b u\\,dv$?', accept: [7], placeholder: 'Number', hint: '<p>Use the formula for integration by parts.</p>', explanation: 'The formula is $\\int_a^b u\\,dv = \\left[uv\\right]_a^b - \\int_a^b v\\,du$. So the value is $12 - 5 = 7$.' },
    { difficulty: 'hard', question: 'A business receives income at the rate of $1000t$ dollars per year, where $t$ is the time in years. With a continuous interest rate of 5% per year, the present value of the income of the first 10 years is $\\int_0^{10} 1000t e^{-0.05 t}\\,dt$. Find it in dollars, to 2 decimals.', accept: [36081.6], tolerance: 0.006, placeholder: 'Number', hint: '<p>Take u = t and let dv be the exponential part.</p>', explanation: 'Integration by parts gives $\\frac{1000}{0.0025}\\left(1 - 1.5e^{-0.5}\\right) \\approx 36081.6$ dollars.' },
    { difficulty: 'easy', question: 'For $\\int x^{4} \\ln x\\,dx$ take $u = \\ln x$ and $dv = x^{4}\\,dx$. What is $v$, with constant $0$?', accept: ['x^5/5', '(1/5)x^5'], placeholder: 'Expression', hint: '<p>Integrate dv to get v.</p>', explanation: '$v = \\int x^{4}\\,dx = \\frac{x^{5}}{5}$.' },
    { difficulty: 'hard', question: 'Find $\\int_0^{\\infty} 5x^2 e^{-3x}\\,dx$.', accept: ['10/27'], placeholder: 'e.g. 5/7', hint: '<p>Integrate by parts twice. The boundary terms vanish at infinity.</p>', explanation: 'Two rounds of parts give $\\int_0^{\\infty} x^2 e^{-3x}\\,dx = \\frac{2}{27}$. So the value is $5 \\cdot \\frac{2}{27} = \\frac{10}{27}$.' },
    { difficulty: 'easy', question: 'For $\\int x\\sin x\\,dx$ take $u = x$ and $dv = \\sin x\\,dx$. What is $v$, with constant $0$?', accept: ['-cos(x)', '-cosx'], placeholder: 'Expression', explanation: '$v = \\int \\sin x\\,dx = -\\cos x$.' },
    { difficulty: 'hard', question: 'Find $\\int_0^1 x(1 - x)^{5}\\,dx$.', accept: ['1/42'], placeholder: 'e.g. 1/17', hint: '<p>Let u = x, so that the other factor is integrated.</p>', explanation: 'With $u = x$ and $v = -\\frac{(1 - x)^{6}}{6}$ the boundary term is 0. What remains is $\\frac{1}{6} \\cdot \\frac{1}{7} = \\frac{1}{42}$.' },
    { difficulty: 'hard', question: 'Find $\\int_1^e 7 x^2 \\ln x\\,dx$. Give 3 decimals.', accept: [32.022], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Take u = ln x, so that the power of x is integrated.</p>', explanation: 'With $u = \\ln x$ an antiderivative of $x^2\\ln x$ is $\\frac{x^3\\ln x}{3} - \\frac{x^3}{9}$. It equals $\\frac{2e^3}{9}$ at $e$ and $-\\frac{1}{9}$ at 1. So the value is $7 \\cdot \\frac{2e^3 + 1}{9} \\approx 32.022$.' },
    { difficulty: 'hard', question: '$\\int_0^{\\pi/2} \\cos^3 x\\,dx =$?', accept: ['2/3'], placeholder: 'Number', explanation: 'Use $\\cos^2 x = 1 - \\sin^2 x$: $\\int (1-\\sin^2 x)\\cos x\\,dx = 2/3$.' },
    { difficulty: 'medium', question: 'Find $\\int \\ln(5x)\\,dx$ for $x \\gt 0$.', accept: ['xln(5x) - x + C', 'x(ln(5x) - 1) + C'], placeholder: 'Expression', hint: '<p>Take $u$ as the logarithm and $dv = dx$.</p>', explanation: 'With $u = \\ln(5x)$ you have $du = \\frac{1}{x}\\,dx$. So the integral is $x\\ln(5x) - \\int 1\\,dx$, which is $x\\ln(5x) - x + C$.' },
    { difficulty: 'hard', question: '$f$ has a continuous second derivative, $f(0) = 1$, $f(2) = 7$, and $f\'(2) = 5$. What is $\\int_0^2 x f\'\'(x)\\,dx$?', accept: [4], placeholder: 'Number', hint: '<p>Take $u = x$ and $dv = f\'\'(x)\\,dx$.</p>', explanation: 'Parts give $[x f\'(x)]_0^2 - \\int_0^2 f\'(x)\\,dx = 2f\'(2) - (f(2) - f(0))$. This is $2 \\cdot 5 - (7 - 1) = 4$.' },
    { difficulty: 'medium', question: 'Find $\\int_0^1 3x e^{2x}\\,dx$. Give 3 decimals.', accept: [6.292], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Take u as the factor with x, and let dv hold the exponential.</p>', explanation: 'An antiderivative of $x e^{2x}$ is $\\frac{x}{2}e^{2x} - \\frac{1}{4}e^{2x}$. So the value is $3 \\cdot \\frac{e^2 + 1}{4} \\approx 6.292$.' },
    { difficulty: 'hard', question: 'A cart rolls with velocity $v(t) = 5t^2 e^{-t}$ m/s, with $t$ in seconds. How far does it travel in the first 3 seconds? Give the distance in meters to 3 decimals.', accept: [5.768], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Distance is the integral of the velocity. Integrate by parts twice.</p>', explanation: 'An antiderivative of $t^2 e^{-t}$ is $-(t^2 + 2t + 2)e^{-t}$. From 0 to 3 this gives the distance $5\\left(2 - 17e^{-3}\\right) \\approx 5.768$ meters.' },
    { difficulty: 'medium', question: 'Find $\\int_0^1 (2x + 5)e^x\\,dx$. Give 3 decimals.', accept: [10.591], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Take the linear factor as u.</p>', explanation: 'An antiderivative is $(2x + 3)e^x$. From 0 to 1 this gives $5e - 3 \\approx 10.591$.' },
    { difficulty: 'hard', question: 'Find $\\int_1^{3} (\\ln x)^2\\,dx$. Give 3 decimals.', accept: [1.029], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Take $u$ as the square of the logarithm and $dv = dx$.</p>', explanation: 'Two rounds of parts give the antiderivative $x(\\ln x)^2 - 2x\\ln x + 2x$. From 1 to 3 this gives $3(\\ln 3)^2 - 6\\ln 3 + 4 \\approx 1.029$.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Evaluate $\\int x \\cos x\\,dx$ by integration by parts.', steps: [
      { content: 'Choose: $u = x$ (algebraic), $dv = \\cos x\\,dx$.' },
      { content: '$du = dx$, $v = \\sin x$.' },
      { content: 'IBP: $uv - \\int v\\,du = x\\sin x - \\int \\sin x\\,dx$.' },
      { content: '$= x\\sin x - (-\\cos x) + C = x\\sin x + \\cos x + C$.' },
    { difficulty: 'hard', question: 'Evaluate $\\int x^2 e^x\\,dx$ using tabular integration.', steps: [
      { content: 'D column: $x^2, 2x, 2, 0$. I column: $e^x, e^x, e^x, e^x$.' },
      { content: 'Alternating signs: $+x^2 e^x - 2xe^x + 2e^x + C$.' },
      { content: '$= e^x(x^2 - 2x + 2) + C$.' }
    ], explanation: 'Tabular (DI) method: differentiate one column, integrate the other, alternate signs.' }
    ], explanation: 'LIATE: choose $u$ as the algebraic part. IBP formula: $\\int u\\,dv = uv - \\int v\\,du$.' },
    { difficulty: 'hard', question: 'Evaluate $\\int e^x \\sin x\\,dx$ (requires 2 rounds of IBP).', steps: [
      { content: 'Round 1: $u = \\sin x, dv = e^x dx$. $du = \\cos x\\,dx, v = e^x$.' },
      { content: '$I = e^x \\sin x - \\int e^x \\cos x\\,dx$.' },
      { content: 'Round 2: $u = \\cos x, dv = e^x dx$. $du = -\\sin x\\,dx, v = e^x$.' },
      { content: '$I = e^x \\sin x - e^x \\cos x - \\int e^x \\sin x\\,dx = e^x(\\sin x - \\cos x) - I$.' },
      { content: '$2I = e^x(\\sin x - \\cos x)$. $I = \\frac{e^x(\\sin x - \\cos x)}{2} + C$.' }
    ], explanation: 'When IBP reproduces the original integral, solve algebraically for $I$.' }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'LIATE priority order:', expression: '$L$ = {{0}}, $I$ = {{1}}, $A$ = Algebraic, $T$ = Trig, $E$ = Exponential', blanks: [ { accept: ['Logarithmic', 'Log'], size: 12 }, { accept: ['Inverse trig', 'Inverse Trig'], size: 12 } ], explanation: 'LIATE: Logarithmic > Inverse trig > Algebraic > Trig > Exponential for choosing $u$.' },
    { difficulty: 'medium', context: 'Integration by parts:', expression: '$\\int u\\,dv = uv -$ {{0}}.', blanks: [ { accept: ['int v du', '\\int v\\,du'], size: 10 } ], explanation: 'IBP formula: $\\int u\\,dv = uv - \\int v\\,du$.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4> IBP Strategy</h4>
    <ol><li><strong>LIATE</strong>: choose $u$ from the first matching type.</li>
    <li>If IBP creates a HARDER integral, switch your choices.</li>
    <li>If the original integral reappears after 2 rounds, solve algebraically.</li></ol></div>` }
},

/* TOPIC 7.2: Sequences */
{
  id: 'sequences',
  title: 'Sequences: Arithmetic, Geometric \u0026 Convergence',
  description: 'Ordered lists of numbers defined by rules. The foundation of series: before summing infinitely many terms, understand the terms themselves.',
  prereqRecap: [
    { term: 'Function', definition: 'A rule assigning each input one output. $f(n)$ gives the $n$th value.' },
    { term: 'Limit', definition: '$\\lim_{x \\to a} f(x) = L$ means $f(x) \\to L$ as $x \\to a$.' },
    { term: 'Exponent Rules', definition: '$a^m \\cdot a^n = a^{m+n}$, $(a^m)^n = a^{mn}$.' }
  ],
  whyExists: { html: `
    <p><strong>Why sequences?</strong> A sequence $a_1, a_2, a_3, \\ldots$ is the raw material for series ($\\sum a_n$). Knowing whether $a_n \\to 0$ is the first test for series convergence. Sequences model growth patterns: population growth (geometric), even spacing (arithmetic), and decay ($1/n$).</p>
    ${WHY('Sequence vs. Series', '<p>A <strong>sequence</strong> is a list: $1, 1/2, 1/4, 1/8, \\ldots$ A <strong>series</strong> is a sum: $1 + 1/2 + 1/4 + 1/8 + \\cdots$ The sequence gives the individual terms; the series asks what happens when you add them all up.</p>')}
  ` },
  formalDefinitions: [
      { term: 'Sequence', symbol: '$\\{a_n\\}_{n=1}^\\infty$', definition: 'A function from $\\mathbb{N}$ to $\\mathbb{R}$. Each natural number $n$ maps to a real number $a_n$. A sequence converges to $L$ if $\\lim_{n\\to\\infty} a_n = L$.' },
      { term: 'Series', symbol: '$\\sum_{n=1}^\\infty a_n$', definition: 'The sum of the terms of a sequence. Defined as $\\lim_{N\\to\\infty} \\sum_{n=1}^N a_n$ (limit of partial sums). Converges if this limit exists and is finite.' },
      { term: 'Geometric Series', symbol: '$\\sum_{n=0}^\\infty ar^n = \\frac{a}{1-r}$', definition: 'Converges if and only if $|r| < 1$. The sum equals $\\frac{a}{1-r}$. Diverges if $|r| \\geq 1$.' }
    ],
    concept: { html: `
    <div class="callout callout-key"><h4>Arithmetic Sequences</h4>
    <p>Each term differs from the previous by a constant <strong>common difference</strong> $d$:</p>
    <p>$a_n = a_1 + (n-1)d$</p>
    <p>Examples: $2, 5, 8, 11, \\ldots$ ($d = 3$). $10, 7, 4, 1, \\ldots$ ($d = -3$).</p>
    <p><strong>Sum of first $n$ terms:</strong> $S_n = \\frac{n}{2}(a_1 + a_n) = \\frac{n}{2}(2a_1 + (n-1)d)$</p>
    ${WHY('Why this sum formula?', '<p>Pair the first and last terms: $a_1 + a_n = a_2 + a_{n-1} = \\ldots$ Each pair sums to $a_1 + a_n$, and there are $n/2$ pairs. For $1 + 2 + \\cdots + 100$, the formula gives $\\frac{100 \\cdot 101}{2} = 5050$.</p>')}</div>
    <div class="callout callout-key"><h4>Geometric Sequences</h4>
    <p>Each term is a constant <strong>ratio</strong> $r$ times the previous:</p>
    <p>$a_n = a_1 \\cdot r^{n-1}$</p>
    <p>Examples: $3, 6, 12, 24, \\ldots$ ($r = 2$). $100, 50, 25, \\ldots$ ($r = 1/2$).</p>
    <p><strong>Partial sum:</strong> $S_n = a_1 \\cdot \\frac{1 - r^n}{1 - r}$ (when $r \\neq 1$)</p>
    <p><strong>Infinite sum:</strong> $S = \\frac{a_1}{1 - r}$ when $|r| \\lt 1$.</p>
    ${WHY('Why does the infinite sum work only for $|r| \\lt 1$?', '<p>When $|r| \\lt 1$, $r^n \\to 0$ as $n \\to \\infty$, so $S_n = a_1 \\cdot \\frac{1 - r^n}{1 - r} \\to \\frac{a_1}{1 - r}$. When $|r| \\geq 1$, the terms do not shrink to zero, and the sum grows without bound.</p>')}</div>
    <div class="callout callout-key"><h4>Sequence Convergence</h4>
    <p>$\\{a_n\\}$ <strong>converges</strong> if $\\lim_{n \\to \\infty} a_n = L$ (a finite number). Otherwise, it <strong>diverges</strong>.</p>
    <ul>
      <li>$a_n = \\frac{1}{n} \\to 0$ (converges)</li>
      <li>$a_n = (-1)^n$ oscillates (diverges)</li>
      <li>$a_n = n^2$ grows without bound (diverges)</li>
      <li><strong>Monotone Convergence Theorem:</strong> A bounded, monotone sequence converges.</li>
    </ul></div>
<div class="math-diagram">
<svg viewBox="0 0 400 200" width="400" height="200" xmlns="http://www.w3.org/2000/svg">
  <line x1="40" y1="170" x2="380" y2="170" stroke="#94a3b8" stroke-width="1"/>
  <line x1="60" y1="20" x2="60" y2="180" stroke="#94a3b8" stroke-width="1"/>
  <line x1="40" y1="80" x2="380" y2="80" stroke="#f59e0b" stroke-width="1" stroke-dasharray="5,5"/>
  <text x="385" y="83" fill="#f59e0b" font-size="10" font-family="Inter,sans-serif">L</text>
  <circle cx="80" cy="150" r="3" fill="#3b82f6"/><circle cx="105" cy="31" r="3" fill="#3b82f6"/><circle cx="130" cy="114.3" r="3" fill="#3b82f6"/><circle cx="155" cy="55.99000000000001" r="3" fill="#3b82f6"/><circle cx="180" cy="96.80699999999999" r="3" fill="#3b82f6"/><circle cx="205" cy="68.2351" r="3" fill="#3b82f6"/><circle cx="230" cy="88.23543" r="3" fill="#3b82f6"/><circle cx="255" cy="74.23519900000001" r="3" fill="#3b82f6"/><circle cx="280" cy="84.0353607" r="3" fill="#3b82f6"/><circle cx="305" cy="77.17524751" r="3" fill="#3b82f6"/><circle cx="330" cy="81.97732674299999" r="3" fill="#3b82f6"/><circle cx="355" cy="78.6158712799" r="3" fill="#3b82f6"/>
  <text x="200" y="18" fill="#e2e8f0" font-size="12" text-anchor="middle" font-family="Inter,sans-serif">Sequence converging to limit L</text>
  <text x="200" y="38" fill="#94a3b8" font-size="10" text-anchor="middle" font-family="Inter,sans-serif">Terms oscillate but approach L as n → ∞</text>
  <text x="80" y="185" fill="#94a3b8" font-size="9" font-family="Inter,sans-serif">a₁</text>
  <text x="105" y="185" fill="#94a3b8" font-size="9" font-family="Inter,sans-serif">a₂</text>
  <text x="130" y="185" fill="#94a3b8" font-size="9" font-family="Inter,sans-serif">a₃</text>
  <text x="310" y="185" fill="#94a3b8" font-size="9" font-family="Inter,sans-serif">aₙ</text>
</svg>
</div>
<p class="math-diagram-label">A converging sequence: each term gets closer to the limit L</p>
  ` },
  definition: { html: '<p><strong>Sequence:</strong> A function from $\\mathbb{N}$ to $\\mathbb{R}$: $a: n \\mapsto a_n$. Written $\\{a_n\\}_{n=1}^{\\infty}$ or $a_1, a_2, a_3, \\ldots$</p><p><strong>Monotone:</strong> Increasing ($a_{n+1} \\geq a_n$ for all $n$) or decreasing ($a_{n+1} \\leq a_n$).</p>' },
  examples: [{
    title: 'Finding Arithmetic Sequence Terms',
    problem: 'Find the 20th term and the sum of the first 20 terms of the arithmetic sequence $3, 7, 11, 15, \\ldots$',
    steps: [
      { title: 'Identify $a_1$ and $d$', content: '$a_1 = 3$, $d = 7 - 3 = 4$.', why: 'The common difference is found by subtracting consecutive terms.' },
      { title: 'Find $a_{20}$', content: '$a_{20} = 3 + (20-1)(4) = 3 + 76 = 79$.', why: '$a_n = a_1 + (n-1)d$.' },
      { title: 'Find $S_{20}$', content: '$S_{20} = \\frac{20}{2}(3 + 79) = 10 \\cdot 82 = 820$.', why: '$S_n = \\frac{n}{2}(a_1 + a_n)$. Average of first and last, times count.' }
    ]
  },
  {
    title: 'Geometric Sequence Convergence',
    problem: 'Does $\\sum_{n=0}^{\\infty} 5 \\cdot (0.8)^n$ converge? If so, find the sum.',
    steps: [
      { title: 'Identify as geometric', content: '$a_1 = 5$, $r = 0.8$.', why: 'Each term is $0.8$ times the previous.' },
      { title: 'Check convergence', content: '$|r| = 0.8 \\lt 1$, so the series CONVERGES.', why: 'Geometric series converges iff $|r| \\lt 1$.' },
      { title: 'Compute sum', content: '$S = \\frac{5}{1 - 0.8} = \\frac{5}{0.2} = 25$.', why: '$S = \\frac{a_1}{1 - r}$ for convergent geometric series.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is a sequence?', back: 'An ordered list of numbers: $a_1, a_2, a_3, \\ldots$ Each number is a term. A sequence converges if its terms approach a limit L.' },
      { type: 'how', front: 'How to determine if a sequence converges?', back: 'Compute $\\lim_{n \\to \\infty} a_n$. If the limit exists and is finite, the sequence converges. Common techniques include L Hopital, squeeze theorem, and dominant term comparison.' },
      { type: 'why', front: 'Why study sequences before series?', back: 'A series is a sum of sequence terms. If the terms do not approach 0, the series diverges (nth term test). Understanding sequences is prerequisite to series.' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'What is the 10th term of $2, 5, 8, 11, \\ldots$?', options: ['$29$', '$32$', '$27$', '$30$'], correctIndex: 0, hint: '<p>$a_n = a_1 + (n-1)d$. $a_1 = 2$, $d = 3$.</p>', correctExplanation: '$a_{10} = 2 + 9(3) = 29$.', wrongExplanations: { 1: '$2 + 10(3) = 32$, but it is $n-1 = 9$, not $n = 10$.', 2: '$a_9 = 2 + 8(3) = 26$. Close but one off.', 3: '$a_{10} = 2 + 9 \\times 3 = 29$, not 30.' } },
    { difficulty: 'easy', question: 'What type is $3, 6, 12, 24, \\ldots$?', options: ['Arithmetic', 'Geometric', 'Neither', 'Both'], correctIndex: 1, hint: '<p>Check: is the difference constant, or the ratio constant?</p>', correctExplanation: 'Ratio: $6/3 = 12/6 = 24/12 = 2$. Geometric with $r = 2$.', wrongExplanations: { 0: 'Differences: $3, 6, 12$. Not constant, so not arithmetic.', 2: 'The ratio IS constant ($r = 2$), so this is geometric.', 3: 'A sequence cannot be both arithmetic and geometric (unless constant).' } },
    { difficulty: 'medium', question: '$S = 1 + 1/3 + 1/9 + 1/27 + \\cdots =$?', options: ['$3/2$', '$2$', '$3$', 'Diverges'], correctIndex: 0, hint: '<p>Geometric: $a = 1$, $r = 1/3$.</p>', correctExplanation: '$S = \\frac{1}{1 - 1/3} = \\frac{1}{2/3} = 3/2$.', wrongExplanations: { 1: '$\\frac{1}{1-1/3} = \\frac{1}{2/3} = 3/2$, not 2.', 2: '$\\frac{a}{1-r} = \\frac{1}{2/3} = 3/2$, not 3.', 3: '$|r| = 1/3 \\lt 1$, so it converges.' } },
    { difficulty: 'medium', question: 'Find the sum: $1 + 2 + 3 + \\cdots + 100$', options: ['$5050$', '$10000$', '$5000$', '$10100$'], correctIndex: 0, hint: '<p>$S_n = \\frac{n}{2}(a_1 + a_n)$.</p>', correctExplanation: '$S_{100} = \\frac{100}{2}(1 + 100) = 50 \\times 101 = 5050$.', wrongExplanations: { 1: '$100 \\times 100 = 10000$, but the sum formula gives $\\frac{100 \\times 101}{2} = 5050$.', 2: 'Close: $\\frac{100 \\times 100}{2} = 5000$, but the last term is 100, so $\\frac{100 \\times 101}{2} = 5050$.', 3: '$100 \\times 101 = 10100$, but divide by 2.' } },
    { difficulty: 'hard', question: 'Does $a_n = \\frac{(-1)^n}{n}$ converge?', options: ['Yes, to 0', 'Yes, to 1', 'No, oscillates', 'No, diverges to $\\infty$'], correctIndex: 0, hint: '<p>$|a_n| = 1/n \\to 0$.</p>', correctExplanation: '$|a_n| = 1/n \\to 0$. The oscillation shrinks to zero, so $a_n \\to 0$.', wrongExplanations: { 1: '$1/n \\to 0$, not 1.', 2: 'It oscillates, but the amplitude shrinks to 0, so it converges.', 3: '$1/n$ shrinks, it does not grow.' } },
    { difficulty: 'hard', question: 'Arithmetic: $a_5 = 17$, $a_{12} = 38$. Find $d$:', options: ['$3$', '$7$', '$2$', '$5$'], correctIndex: 0, hint: '<p>$a_{12} - a_5 = (12-5)d$.</p>', correctExplanation: '$38 - 17 = 7d \\Rightarrow d = 21/7 = 3$.', wrongExplanations: { 1: '$12 - 5 = 7$, not $d = 7$.', 2: '$21/7 = 3$, not 2.', 3: '$38 - 17 = 21$, and $21/7 = 3$.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'Find $a_1$ of the geometric sequence: $?,\\ 6,\\ 18,\\ 54$', accept: [2, '2'], placeholder: 'a_1 = ?', explanation: '$r = 18/6 = 3$. $a_1 = 6/3 = 2$.' },
    { difficulty: 'medium', question: 'Sum of first 50 terms of $1, 2, 3, \\ldots, 50$:', accept: [1275, '1275'], placeholder: 'S = ?', explanation: '$S = \\frac{50}{2}(1 + 50) = 1275$.' },
    { difficulty: 'hard', question: '$\\lim_{n \\to \\infty} \\frac{3n + 1}{n + 5} =$?', accept: [3, '3'], placeholder: 'Number', explanation: 'Divide top and bottom by $n$: $\\frac{3 + 1/n}{1 + 5/n} \\to 3$.' },
    { difficulty: 'easy', question: 'The 5th term of the sequence $a_n = 2n + 1$ is:', accept: [11, '11'], placeholder: 'Number', explanation: '$a_5 = 2(5) + 1 = 11$.' },
    { difficulty: 'hard', question: 'Sum of infinite geometric series: $3 + 1 + 1/3 + 1/9 + \\cdots =$?', accept: ['4.5', '9/2'], placeholder: 'Number', explanation: '$a = 3, r = 1/3$. $S = a/(1-r) = 3/(2/3) = 9/2 = 4.5$.' },
    { difficulty: 'easy', question: 'The 10th term of $a_n = n^2$:', accept: [100, '100'], placeholder: 'Number', explanation: '$a_{10} = 10^2 = 100$.' },
    { difficulty: 'medium', question: 'Is the sequence $a_n = (-1)^n$ convergent?', accept: ['no', 'divergent'], placeholder: 'yes/no', explanation: 'Alternates between $-1$ and $1$. Never settles. Divergent.' },
    { difficulty: 'easy', question: 'First 4 terms of $a_n = 2^n$:', accept: ['2,4,8,16', '2, 4, 8, 16'], placeholder: 'Terms', explanation: '$2^1=2, 2^2=4, 2^3=8, 2^4=16$.' },
    { difficulty: 'hard', question: 'Sum of first 5 terms of $a_n = 3(0.5)^{n-1}$:', accept: ['5.8125', '93/16'], placeholder: 'Number', explanation: '$S_5 = 3 \\cdot \\frac{1 - 0.5^5}{1 - 0.5} = 3 \\cdot \\frac{0.96875}{0.5} = 5.8125$.' },
    { difficulty: 'medium', question: 'In an arithmetic sequence, $a_{3} = 12$ and $a_{7} = 32$. What is the common difference?', accept: [5], placeholder: 'Number', hint: '<p>Count the steps between the two terms.</p>', explanation: 'From term 3 to term 7 there are 4 steps. So $d = \\frac{a_{7} - a_{3}}{4} = 5$.' },
    { difficulty: 'hard', question: 'Telescoping sum: $\\sum_{n=1}^{N} (\\frac{1}{n} - \\frac{1}{n+1})$ simplifies to:', accept: ['1-1/(N+1)'], placeholder: 'Expression', explanation: 'Most terms cancel: $1 - \\frac{1}{N+1}$.' },
    { difficulty: 'hard', question: 'The sequence with $a_1 = 1$ and $a_{n+1} = \\sqrt{a_n + 6}$ converges. What is its limit?', accept: [3], placeholder: 'Number', hint: '<p>A limit L satisfies the same equation as the terms.</p>', explanation: 'The limit satisfies $L = \\sqrt{L + 6}$, so $L^2 - L - 6 = 0$ and $(L - 3)(L + 2) = 0$. The terms are positive, so $L = 3$.' },
    { difficulty: 'medium', question: 'Geometric series $\\sum ar^n$ converges when $|r|$ is:', accept: ['< 1', 'less than 1'], placeholder: 'Condition', explanation: 'Convergence: $|r| < 1$. Sum: $\\frac{a}{1-r}$.' },
    { difficulty: 'easy', question: 'First 3 terms of $a_n = 1/n$:', accept: ['1, 1/2, 1/3'], placeholder: 'Terms', explanation: '$a_1 = 1, a_2 = 1/2, a_3 = 1/3$.' },
    { difficulty: 'medium', question: 'Harmonic series $\\sum 1/n$ converges or diverges?', accept: ['diverges'], placeholder: 'Result', explanation: 'Harmonic series diverges (p-series with $p = 1$).' },
    { difficulty: 'easy', question: 'In this sequence each term is the sum of the two terms before it: $2, 5, 7, 12, 19, \\ldots$ What is the next term?', accept: [31], placeholder: 'Number', hint: '<p>Look at how each term comes from the terms before it.</p>', explanation: 'The next term is the sum of the last two: $12 + 19 = 31$.' },
    { difficulty: 'hard', question: 'Find $\\lim_{n \\to \\infty} \\left(1 + \\frac{3}{n}\\right)^n$. Give 3 decimals.', accept: [20.086], tolerance: 0.0006, placeholder: 'Number', hint: '<p>The limit is a power of e.</p>', explanation: '$\\left(1 + \\frac{a}{n}\\right)^n$ tends to $e^a$. Here $a = 3$, so the limit is $e^{3} \\approx 20.086$.' },
    { difficulty: 'hard', question: 'Find $\\lim_{n \\to \\infty} \\left(\\sqrt{n^2 + 6n} - n\\right)$.', accept: ['3', '3'], placeholder: 'Number', hint: '<p>Multiply by the conjugate.</p>', explanation: 'Multiply and divide by $\\sqrt{n^2 + 6n} + n$. This gives $\\frac{6n}{\\sqrt{n^2 + 6n} + n}$, which tends to $\\frac{6}{2} = 3$.' },
    { difficulty: 'easy', question: 'Recursive sequence: $a_1 = 1, a_{n+1} = a_n + 3$. $a_4 =$?', accept: [10, '10'], placeholder: 'Number', explanation: '$a_2 = 4, a_3 = 7, a_4 = 10$.' },
    { difficulty: 'medium', question: 'Find $\\lim_{n \\to \\infty} \\frac{6n^2 + 5}{4n^2 + 7n}$.', accept: ['3/2'], placeholder: 'e.g. 5/7', hint: '<p>Divide by the highest power of n.</p>', explanation: 'Divide top and bottom by $n^2$. The other terms tend to 0, so the limit is $\\frac{3}{2}$.' },
    { difficulty: 'medium', question: 'In the arithmetic sequence $4, 11, 18, \\ldots$, which term equals 207? Give its position $n$.', accept: [30], placeholder: 'Number', hint: '<p>Use the formula for the nth term and solve for n.</p>', explanation: 'The difference is 7, so $4 + (n - 1) \\cdot 7 = 207$. This gives $n - 1 = 29$ and $n = 30$.' },
    { difficulty: 'hard', question: '$a_n = 3 + \\frac{2}{n}$. Find the smallest whole number $N$ such that every term after $a_N$ is closer to 3 than 0.01.', accept: [200], placeholder: 'Number', hint: '<p>Find the distance between a term and the limit.</p>', explanation: 'The distance from 3 is $\\frac{2}{n}$. It is smaller than 0.01 when $n \\gt \\frac{2}{0.01} = 200$. So $N = 200$.' },
    { difficulty: 'easy', question: 'A geometric sequence has first term 5 and common ratio 2. What is its 6th term?', accept: [160], placeholder: 'Number', hint: '<p>Each step multiplies by the ratio.</p>', explanation: '$a_{6} = 5 \\cdot 2^{5} = 160$.' },
    { difficulty: 'hard', question: 'The sum of the first $n$ terms of a sequence is $S_n = n^2 + 3n$ for every $n \\ge 1$. What is the single term $a_{10}$?', accept: [22], placeholder: 'Number', hint: '<p>A term is the difference of two neighboring sums.</p>', explanation: '$a_{10} = S_{10} - S_{9} = 130 - 108 = 22$.' },
    { difficulty: 'easy', question: 'Two neighboring terms of a geometric sequence are $8$ and then $12$. What is the common ratio?', accept: ['3/2'], placeholder: 'e.g. 7/9', hint: '<p>Divide a term by the term before it.</p>', explanation: 'Divide the later term by the earlier one: $\\frac{12}{8} = \\frac{3}{2}$.' },
    { difficulty: 'hard', question: 'Find $\\lim_{n \\to \\infty} 3n \\sin\\left(\\frac{5}{n}\\right)$.', accept: [15], placeholder: 'Number', hint: '<p>For a small angle, the sine is close to the angle.</p>', explanation: 'Write the product as $3 \\cdot 5 \\cdot \\frac{\\sin(5/n)}{5/n}$. The last factor tends to 1, so the limit is $3 \\cdot 5 = 15$.' },
    { difficulty: 'easy', question: 'nth term test: if $a_n \\not\\to 0$, then $\\sum a_n$:', accept: ['diverges'], placeholder: 'Result', explanation: 'If $\\lim a_n \\neq 0$: series diverges.' },
    { difficulty: 'hard', question: 'Let $a_n = 2 + 5(-1)^n + \\frac{1}{n}$. A subsequence takes some of the terms in order. What is the largest limit that a subsequence of $a_n$ can have?', accept: [7], placeholder: 'Number', hint: '<p>Look at the even terms and the odd terms separately.</p>', explanation: 'The even terms and the odd terms approach $2 + 5$ and $2 - 5$ in one order or the other. The larger limit is $2 + 5 = 7$.' },
    { difficulty: 'easy', question: '$a_n = 1/n$ is: increasing, decreasing, or constant?', accept: ['decreasing'], placeholder: 'Behavior', explanation: '$1/1 > 1/2 > 1/3 > \\ldots$: decreasing.' },
    { difficulty: 'hard', question: '$a_n = 5 \\cdot 2^n$ for $n \\ge 1$. What is the first $n$ for which $a_n \\gt 448$?', accept: [7], placeholder: 'Number', hint: '<p>Divide by the factor in front, then compare powers.</p>', explanation: '$a_{6} = 320$ is not larger than 448, and $a_{7} = 640$ is larger. So the first such $n$ is 7.' },
    { difficulty: 'medium', question: 'The sequence $a_n = \\frac{7n}{n + 3}$ rises. What is the smallest number that no term ever passes?', accept: [7], placeholder: 'Number', hint: '<p>The terms rise toward their limit.</p>', explanation: 'The terms rise toward the limit of $\\frac{7n}{n + 3}$, which is 7. So no term passes 7, and every smaller number is passed.' },
    { difficulty: 'hard', question: 'A savings account holds 2000 dollars. At the end of each year the bank adds 5% interest, and then you deposit 300 dollars. What is the balance after 3 years, in dollars to 2 decimals?', accept: [3261], tolerance: 0.006, placeholder: 'Number', hint: '<p>Update the balance one year at a time.</p>', explanation: 'Each year the balance is multiplied by 1.05 and then 300 is added. After 3 years it is $2000 \\cdot 1.05^3 + 300(1.05^2 + 1.05 + 1) \\approx 3261$ dollars.' },
    { difficulty: 'medium', question: 'How many terms of $1 + \\frac{1}{2} + \\frac{1}{3} + \\cdots$ must you add before the partial sum first exceeds $2$?', accept: [4], verify: () => { let n = 0; let sum = 0; while (sum <= 2) { n++; sum += 1 / n; } return n; }, placeholder: 'Whole number', explanation: 'Three terms give $\\frac{11}{6} \\approx 1.83$. The fourth adds $\\frac{1}{4}$, giving $\\frac{25}{12} \\approx 2.08$. The partial sums pass every bound, although each new term is smaller.' },
    { difficulty: 'hard', question: 'Find $\\lim_{n \\to \\infty} \\left(7^n + 4^n\\right)^{1/n}$.', accept: [7], placeholder: 'Number', hint: '<p>Factor out the larger power.</p>', explanation: 'Write it as $7\\left(1 + \\left(\\frac{4}{7}\\right)^n\\right)^{1/n}$. The second factor tends to 1, so the limit is 7.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Find the sum $S = 2 + 6 + 18 + 54 + \\cdots + 2(3)^9$.', steps: [
      { content: 'Identify: geometric with $a_1 = 2$, $r = 3$, $n = 10$ terms.' },
      { content: '$S_{10} = 2 \\cdot \\frac{1 - 3^{10}}{1 - 3} = 2 \\cdot \\frac{1 - 59049}{-2}$.' },
      { content: '$= 2 \\cdot \\frac{-59048}{-2} = 59048$.' }
    ], explanation: 'Geometric partial sum: $S_n = a_1 \\cdot \\frac{1-r^n}{1-r}$.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each sequence type to its formula:', pairs: [
      { left: 'Arithmetic', right: '$a_n = a_1 + (n-1)d$' },
      { left: 'Geometric', right: '$a_n = a_1 \\cdot r^{n-1}$' },
      { left: 'Harmonic', right: '$a_n = 1/n$' }
    ] },
    { difficulty: 'medium', instruction: 'Match each integral to its technique:', pairs: [
      { left: '$\\int x e^x dx$', right: 'Integration by parts' },
      { left: '$\\int \\sin^2 x\\,dx$', right: 'Trig identity' },
      { left: '$\\int \\frac{1}{x^2+1}\\,dx$', right: 'Known antiderivative' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Geometric series convergence:', expression: 'A geometric series $\\sum ar^n$ converges when $|r|$ {{0}} $1$.', blanks: [ { accept: ['<', 'is less than'], size: 3 } ], explanation: '$|r| \\lt 1$ makes the terms shrink to zero.' },
    { difficulty: 'medium', context: 'Arithmetic sum:', expression: '$1 + 2 + 3 + \\cdots + n = \\frac{n(n+{{0}})}{2}$', blanks: [ { accept: ['1'], size: 3 } ], explanation: '$\\frac{n(n+1)}{2}$ follows by pairing first and last terms.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4> Sequence Strategy</h4>
    <ol><li><strong>Identify type:</strong> Constant difference = arithmetic. Constant ratio = geometric.</li>
    <li><strong>Use the formula:</strong> Arithmetic: $a_n = a_1 + (n-1)d$. Geometric: $a_n = a_1 r^{n-1}$.</li>
    <li><strong>Convergence:</strong> Does $a_n \\to L$? Check by computing $\\lim_{n \\to \\infty} a_n$.</li>
    <li><strong>Geometric infinite sum:</strong> Only when $|r| \\lt 1$. Sum $= \\frac{a_1}{1-r}$.</li></ol></div>` }
},

/* TOPIC 7.3: Infinite Series & Convergence */
{
  id: 'series-convergence',
  title: 'Infinite Series & Convergence Tests',
  description: 'Can an infinite sum have a finite value? Convergence tests determine when this happens.',
  prereqRecap: [
    { term: 'Sequence', definition: 'An ordered list of numbers: $a_1, a_2, a_3, \\ldots$ Often defined by a formula: $a_n = \\frac{1}{n}$.' },
    { term: 'Limit', definition: '$\\lim_{n \\to \\infty} a_n = L$ if $a_n$ gets arbitrarily close to $L$.' },
    { term: 'Geometric Series', definition: '$\\sum_{n=0}^{\\infty} ar^n = \\frac{a}{1-r}$ when $|r| \\lt 1$.' }
  ],
  whyExists: { html: `
    <p><strong>Why series?</strong> Many functions are DEFINED by infinite sums: $e^x = \\sum_{n=0}^{\\infty} \\frac{x^n}{n!}$, $\\sin x = \\sum_{n=0}^{\\infty} \\frac{(-1)^n x^{2n+1}}{(2n+1)!}$. Taylor series let us approximate ANY smooth function with polynomials. Convergence tests tell you when these sums make sense.</p>
    ${WHY('Why can an infinite sum be finite?', '<p>$\\frac{1}{2} + \\frac{1}{4} + \\frac{1}{8} + \\cdots = 1$. Each term fills half the remaining gap to 1. The partial sums $S_n = 1 - (1/2)^n$ approach 1 as $n \\to \\infty$.</p>')}
  ` },
  concept: { html: `

<div class="math-diagram">
<svg viewBox="0 0 400 180" width="400" height="180" xmlns="http://www.w3.org/2000/svg">
  <line x1="40" y1="150" x2="380" y2="150" stroke="#94a3b8" stroke-width="1"/>
  <line x1="60" y1="10" x2="60" y2="160" stroke="#94a3b8" stroke-width="1"/>
  <line x1="40" y1="50" x2="380" y2="50" stroke="#f59e0b" stroke-width="1" stroke-dasharray="5,5"/>
  <text x="385" y="53" fill="#f59e0b" font-size="10" font-family="Inter,sans-serif">S</text>
  <rect x="77" y="130" width="6" height="20" fill="#3b82f6" opacity="0.6"/>
    <circle cx="80" cy="130" r="2.5" fill="#10b981"/><rect x="99" y="2" width="6" height="148" fill="#3b82f6" opacity="0.6"/>
    <circle cx="102" cy="2" r="2.5" fill="#10b981"/><rect x="121" y="78.8" width="6" height="71.2" fill="#3b82f6" opacity="0.6"/>
    <circle cx="124" cy="78.8" r="2.5" fill="#10b981"/><rect x="143" y="32.72" width="6" height="117.28" fill="#3b82f6" opacity="0.6"/>
    <circle cx="146" cy="32.72" r="2.5" fill="#10b981"/><rect x="165" y="60.367999999999995" width="6" height="89.632" fill="#3b82f6" opacity="0.6"/>
    <circle cx="168" cy="60.367999999999995" r="2.5" fill="#10b981"/><rect x="187" y="43.7792" width="6" height="106.2208" fill="#3b82f6" opacity="0.6"/>
    <circle cx="190" cy="43.7792" r="2.5" fill="#10b981"/><rect x="209" y="53.732479999999995" width="6" height="96.26752" fill="#3b82f6" opacity="0.6"/>
    <circle cx="212" cy="53.732479999999995" r="2.5" fill="#10b981"/><rect x="231" y="47.760512" width="6" height="102.239488" fill="#3b82f6" opacity="0.6"/>
    <circle cx="234" cy="47.760512" r="2.5" fill="#10b981"/><rect x="253" y="51.3436928" width="6" height="98.6563072" fill="#3b82f6" opacity="0.6"/>
    <circle cx="256" cy="51.3436928" r="2.5" fill="#10b981"/><rect x="275" y="49.19378432" width="6" height="100.80621568000001" fill="#3b82f6" opacity="0.6"/>
    <circle cx="278" cy="49.19378432" r="2.5" fill="#10b981"/><rect x="297" y="50.483729408" width="6" height="99.516270592" fill="#3b82f6" opacity="0.6"/>
    <circle cx="300" cy="50.483729408" r="2.5" fill="#10b981"/><rect x="319" y="49.7097623552" width="6" height="100.2902376448" fill="#3b82f6" opacity="0.6"/>
    <circle cx="322" cy="49.7097623552" r="2.5" fill="#10b981"/><rect x="341" y="50.17414258688" width="6" height="99.82585741311999" fill="#3b82f6" opacity="0.6"/>
    <circle cx="344" cy="50.17414258688" r="2.5" fill="#10b981"/>
  <text x="200" y="18" fill="#e2e8f0" font-size="11" text-anchor="middle" font-family="Inter,sans-serif">Partial sums S_n approaching the series sum S</text>
  <text x="80" y="168" fill="#94a3b8" font-size="9" font-family="Inter,sans-serif">S₁</text>
  <text x="124" y="168" fill="#94a3b8" font-size="9" font-family="Inter,sans-serif">S₃</text>
  <text x="168" y="168" fill="#94a3b8" font-size="9" font-family="Inter,sans-serif">S₅</text>
</svg>
</div>
<p class="math-diagram-label">A convergent series: partial sums $S_n$ approach the total sum $S$ as $n$ increases</p>

    <div class="callout callout-key"><h4>Key Convergence Tests</h4>
    <ol>
      <li><strong>Divergence Test:</strong> If $\\lim_{n\\to\\infty} a_n \\neq 0$, the series DIVERGES. (Converse is FALSE.)</li>
      <li><strong>Geometric Series:</strong> $\\sum ar^n$ converges iff $|r| \\lt 1$. Sum = $\\frac{a}{1-r}$.</li>
      <li><strong>p-Series:</strong> $\\sum \\frac{1}{n^p}$ converges iff $p \\gt 1$.</li>
      <li><strong>Ratio Test:</strong> for nonzero terms, $L = \\lim \\frac{|a_{n+1}|}{|a_n|}$. $L \\lt 1$: converges absolutely. $L \\gt 1$: diverges. $L = 1$: inconclusive.</li>
      <li><strong>Root Test:</strong> $L = \\lim \\sqrt[n]{|a_n|}$. Same thresholds as ratio test.</li>
      <li><strong>Integral Test:</strong> If $f$ is positive, continuous, decreasing, and $a_n = f(n)$, then $\\sum a_n$ and $\\int_1^\\infty f(x)\\,dx$ both converge or both diverge.</li>
      <li><strong>Comparison Test:</strong> If $0 \\leq a_n \\leq b_n$ and $\\sum b_n$ converges, then $\\sum a_n$ converges.</li>
      <li><strong>Limit Comparison:</strong> For positive terms $a_n, b_n$, if $\\lim \\frac{a_n}{b_n} = c$ with $0 < c < \\infty$, then $\\sum a_n$ and $\\sum b_n$ converge or diverge together.</li>
    </ol></div>
    <div class="callout callout-key"><h4>Alternating Series Test</h4>
    <p>$\\sum (-1)^n b_n$ converges if: (1) $b_n \\gt 0$, (2) $b_{n+1} \\leq b_n$ (decreasing), (3) $\\lim b_n = 0$.</p>
    <p>Error bound: $|S - S_N| \\leq b_{N+1}$ (the error is at most the first omitted term).</p></div>
    <div class="callout callout-key"><h4>Absolute vs. Conditional Convergence</h4>
    <p><strong>Absolute:</strong> $\\sum |a_n|$ converges. <strong>Conditional:</strong> $\\sum a_n$ converges but $\\sum |a_n|$ diverges.</p>
    <p>Example: $\\sum (-1)^n / n$ converges conditionally. $\\sum 1/n$ diverges, so convergence is conditional.</p></div>
    <div class="callout callout-key"><h4>Power Series & Radius of Convergence</h4>
    <p>$\\sum c_n (x-a)^n$ converges on $(a-R, a+R)$ where $R$ = radius of convergence.</p>
    <p>Find $R$ using ratio test: $R = \\lim \\frac{|c_n|}{|c_{n+1}|}$ or $R = \\frac{1}{\\lim\\sqrt[n]{|c_n|}}$.</p>
    <p>Must check endpoints ($x = a \\pm R$) separately.</p></div>
    <div class="callout callout-key"><h4>Taylor & Maclaurin Series</h4>
    <p>$$f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x-a)^n$$</p>
    <p>When $a = 0$, this is the Maclaurin series. Key series:</p>
    <ul>
      <li>$e^x = \\sum \\frac{x^n}{n!}$ ($R = \\infty$)</li>
      <li>$\\sin x = \\sum \\frac{(-1)^n x^{2n+1}}{(2n+1)!}$ ($R = \\infty$)</li>
      <li>$\\cos x = \\sum \\frac{(-1)^n x^{2n}}{(2n)!}$ ($R = \\infty$)</li>
      <li>$\\frac{1}{1-x} = \\sum x^n$ ($R = 1$)</li>
      <li>$\\ln(1+x) = \\sum \\frac{(-1)^{n+1} x^n}{n}$ ($R = 1$)</li>
    </ul></div>
  ` },
  definition: { html: `<p><strong>Convergent Series:</strong> $\\sum_{n=1}^{\\infty} a_n = S$ if the partial sums $S_N = \\sum_{n=1}^{N} a_n$ approach $S$ as $N \\to \\infty$.</p>` },
  examples: [{
    title: 'Testing Convergence',
    problem: 'Does $\\sum_{n=1}^{\\infty} \\frac{n}{2^n}$ converge?',
    steps: [
      { title: 'Ratio test', content: '$\\frac{a_{n+1}}{a_n} = \\frac{(n+1)/2^{n+1}}{n/2^n} = \\frac{n+1}{2n}$.', why: 'The ratio test is ideal when factorial or exponential terms are present.' },
      { title: 'Take limit', content: '$\\lim_{n\\to\\infty} \\frac{n+1}{2n} = \\frac{1}{2} \\lt 1$.', why: 'Divide numerator and denominator by $n$: $\\frac{1+1/n}{2} \\to 1/2$.' },
      { title: 'Conclusion', content: 'Since $L = 1/2 \\lt 1$, the series converges.', why: 'Ratio test: $L \\lt 1$ guarantees absolute convergence.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is an infinite series?', back: 'Sum a1+a2+a3+... Its value is the limit of partial sums. Converges if this limit exists and is finite.' },
      { type: 'why', front: 'Why does the harmonic series diverge?', back: 'Group terms to show each group exceeds $1/2$. Infinitely many groups of $1/2$ add up without bound.' },
      { type: 'how', front: 'How to choose a convergence test?', back: 'Geometric? Ratio test. Terms not going to 0? Divergence test. Alternating? Alternating series test. Compare to known series.' }
    ],
    exercises: [
    { difficulty: 'easy', question: '$\\sum_{n=0}^\\infty (1/3)^n = $?', options: ['$3$', '$3/2$', '$1/3$', 'Diverges'], correctIndex: 1, hint: '<p>Geometric series: $\\frac{a}{1-r}$ where $a = 1, r = 1/3$.</p>', correctExplanation: '$\\frac{1}{1-1/3} = \\frac{1}{2/3} = \\frac{3}{2}$.', wrongExplanations: { 0: '$\\frac{1}{1-1/3} = 3/2$, not $3$.', 2: '$1/3$ is the common ratio, not the sum.', 3: '$|r| = 1/3 \\lt 1$, so it converges.' } },
    { difficulty: 'easy', question: 'If $\\lim_{n\\to\\infty} a_n = 5$, what can we conclude about $\\sum a_n$?', options: ['Converges to 5', 'Converges', 'Diverges', 'Cannot determine'], correctIndex: 2, hint: '<p>Divergence test.</p>', correctExplanation: 'If the terms do not approach 0, the series DIVERGES. $\\lim a_n = 5 \\neq 0$, so the series diverges.', wrongExplanations: { 0: 'The limit of the TERMS is 5, but the SUM of infinitely many 5s is infinite.', 1: 'A necessary condition for convergence is $\\lim a_n = 0$. This fails.', 3: 'We CAN determine: it diverges by the divergence test.' } },
    { difficulty: 'medium', question: 'Does $\\sum \\frac{1}{n^2}$ converge?', options: ['Yes (p-series, $p=2 \\gt 1$)', 'No (harmonic series)', 'Yes (geometric)', 'Cannot determine'], correctIndex: 0, hint: '<p>p-series test: $\\sum 1/n^p$ converges when $p \\gt 1$.</p>', correctExplanation: '$p = 2 \\gt 1$, so the series converges. (Its sum is $\\pi^2/6$, proven by Euler.)', wrongExplanations: { 1: 'The harmonic series is $\\sum 1/n$ ($p = 1$), which diverges. But $p = 2 \\gt 1$ converges.', 2: 'This is not geometric; the ratio between terms is not constant.', 3: 'The p-series test conclusively determines convergence.' } },
    { difficulty: 'medium', question: 'The Maclaurin series for $e^x$ is:', options: ['$\\sum \\frac{x^n}{n}$', '$\\sum \\frac{x^n}{n!}$', '$\\sum \\frac{x^n}{2^n}$', '$\\sum nx^{n-1}$'], correctIndex: 1, hint: '<p>$f^{(n)}(0) = 1$ for all $n$ when $f(x) = e^x$.</p>', correctExplanation: '$e^x = \\sum_{n=0}^{\\infty} \\frac{x^n}{n!} = 1 + x + \\frac{x^2}{2} + \\frac{x^3}{6} + \\cdots$', wrongExplanations: { 0: 'That is related to $-\\ln(1-x)$, not $e^x$.', 2: 'That would be a geometric series with ratio $x/2$.', 3: 'That is the derivative of $\\sum x^n$, not $e^x$.' } },
    { difficulty: 'hard', question: 'Apply the ratio test to $\\sum \\frac{n!}{n^n}$:', options: ['$L = 0$, converges', '$L = 1/e$, converges', '$L = 1$, inconclusive', '$L = e$, diverges'], correctIndex: 1, hint: '<p>$\\frac{(n+1)!/(n+1)^{n+1}}{n!/n^n}$.</p>', correctExplanation: 'Ratio: $\\frac{(n+1)n^n}{(n+1)^{n+1}} = \\frac{n^n}{(n+1)^n} = \\left(\\frac{n}{n+1}\\right)^n = \\left(1 - \\frac{1}{n+1}\\right)^n \\to e^{-1} = 1/e \\lt 1$. Converges.', wrongExplanations: { 0: 'The limit is $1/e \\approx 0.368$, not 0.', 2: 'The limit is $1/e \\neq 1$.', 3: '$L = 1/e \\lt 1$, not $e \\gt 1$.' } },
    { difficulty: 'hard', question: 'The radius of convergence of $\\sum \\frac{x^n}{n \\cdot 2^n}$ is:', options: ['$1$', '$2$', '$1/2$', '$\\infty$'], correctIndex: 1, hint: '<p>Ratio test: $\\lim \\frac{|a_{n+1}|}{|a_n|} = |x| \\cdot \\lim \\frac{n}{(n+1) \\cdot 2}$.</p>', correctExplanation: '$\\lim \\frac{n}{(n+1)} \\cdot \\frac{|x|}{2} = \\frac{|x|}{2}$. Converges when $\\frac{|x|}{2} \\lt 1$, i.e., $|x| \\lt 2$. Radius $R = 2$.', wrongExplanations: { 0: 'The $2^n$ in the denominator doubles the radius from 1 to 2.', 2: 'You inverted: convergence when $|x|/2 \\lt 1$, so $|x| \\lt 2$.', 3: 'Infinite radius occurs for $e^x$. Here the $2^n$ limits convergence.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: '$\\sum_{n=0}^{\\infty} (\\frac{1}{2})^n =$?', accept: [2, '2'], placeholder: 'Enter a number', explanation: 'Geometric: $\\frac{1}{1-1/2} = 2$.' },
    { difficulty: 'easy', question: 'Does $\\sum \\frac{1}{n}$ converge? (yes/no)', accept: ['no'], placeholder: 'yes or no', explanation: 'Harmonic series diverges ($p = 1$).' },
    { difficulty: 'medium', question: 'For what values of $p$ does $\\sum 1/n^p$ converge?', accept: ['p \\gt 1', 'p > 1'], placeholder: 'e.g. p < 3', explanation: 'p-series: converges when $p \\gt 1$.' },
    { difficulty: 'medium', question: 'What is the radius of convergence of $\\sum x^n/n!$?', accept: ['infinity', 'inf', '\\infty'], placeholder: 'R = ?', explanation: 'This is $e^x$. Ratio test: $|x|/(n+1) \\to 0 \\lt 1$ for all $x$. $R = \\infty$.' },
    { difficulty: 'hard', question: 'Find $\\sum_{n=0}^{\\infty} \\frac{2^n + 3^n}{5^n}$.', accept: ['25/6'], placeholder: 'e.g. 17/7', hint: '<p>Split it into two geometric series.</p>', explanation: 'The series of $\\left(\\frac{2}{5}\\right)^n$ has the sum $\\frac{5}{3}$, and the series of $\\left(\\frac{3}{5}\\right)^n$ has the sum $\\frac{5}{2}$. Together this is $\\frac{25}{6}$.' },
    { difficulty: 'hard', question: 'The first 3 terms of the Taylor series for $\\sin x$ around $x=0$:', accept: ['x-x^3/6+x^5/120', 'x - x^3/6 + x^5/120'], placeholder: 'e.g. 1+x/3+x^2/5', explanation: '$\\sin x = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\cdots$' },
    { difficulty: 'easy', question: '$\\sum_{n=1}^{4} n =$?', accept: [10, '10'], placeholder: 'Number', explanation: '$1 + 2 + 3 + 4 = 10$.' },
    { difficulty: 'medium', question: 'Find $\\sum_{n=1}^{\\infty} 6\\left(\\frac{1}{3}\\right)^n$.', accept: ['3'], placeholder: 'e.g. 17/7', hint: '<p>Find the first term and the ratio.</p>', explanation: 'The first term is $2$ and the ratio is $\\frac{1}{3}$. So the sum is $\\frac{2}{1 - 1/3} = 3$.' },
    { difficulty: 'easy', question: '$\\sum_{n=0}^{3} 2^n =$?', accept: [15, '15'], placeholder: 'Number', explanation: '$1 + 2 + 4 + 8 = 15$.' },
    { difficulty: 'medium', question: 'A geometric series has the first term 4 and the sum 6. What is its common ratio?', accept: ['1/3'], placeholder: 'e.g. 7/9', hint: '<p>Put both values into the formula for the sum.</p>', explanation: 'From $\\frac{4}{1 - r} = 6$ you get $1 - r = \\frac{4}{6}$. So the ratio is $1 - \\frac{4}{6} = \\frac{1}{3}$.' },
    { difficulty: 'hard', question: 'For $\\sum_{n=1}^{\\infty} \\frac{1}{n^3}$, the tail after $N$ terms is at most $\\frac{1}{2N^2}$. What is the smallest $N$ for which this bound is at most 0.005?', accept: [10], placeholder: 'Number', hint: '<p>Set the bound less than or equal to the given size.</p>', explanation: '$\\frac{1}{2N^2} \\le 0.005$ means $N^2 \\ge 100$. The smallest whole number that works is $N = 10$.' },
    { difficulty: 'medium', question: 'Ratio test: if $\\lim |a_{n+1}/a_n| = L < 1$, the series:', accept: ['converges', 'converges absolutely'], placeholder: 'Result', explanation: 'Ratio test: $L < 1$ implies absolute convergence.' },
    { difficulty: 'hard', question: 'For $|r| \\lt 1$ you have $\\sum_{n=1}^{\\infty} n r^n = \\frac{r}{(1 - r)^2}$. Use this to find $\\sum_{n=1}^{\\infty} \\frac{n}{4^n}$.', accept: ['4/9'], placeholder: 'e.g. 7/9', hint: '<p>Read off r, then use the formula.</p>', explanation: 'Here $r = \\frac{1}{4}$. So the sum is $\\frac{1/4}{(1 - 1/4)^2} = \\frac{4}{9}$.' },
    { difficulty: 'easy', question: '$\\sum_{n=0}^{\\infty} x^n = \\frac{1}{1-x}$ when $|x| <$ ?', accept: [1, '1'], placeholder: 'Number', explanation: 'Geometric series converges for $|x| < 1$.' },
    { difficulty: 'medium', question: 'The terms of a series are $a_n = \\frac{3n}{4n + 1}$. Which number do the terms approach?', accept: ['3/4'], placeholder: 'e.g. 7/9', hint: '<p>What does the limit of the terms say about the series?</p>', explanation: 'Divide top and bottom by $n$: the terms approach $\\frac{3}{4}$. This is not 0, so the series diverges.' },
    { difficulty: 'hard', question: 'Find $\\sum_{n=1}^{\\infty} \\frac{1}{n(n + 2)}$.', accept: ['3/4'], placeholder: 'e.g. 7/9', hint: '<p>Partial fractions make the sum collapse.</p>', explanation: 'The term equals $\\frac{1}{2}\\left(\\frac{1}{n} - \\frac{1}{n + 2}\\right)$. The first 2 of the fractions $\\frac{1}{n}$ survive, with the total $\\frac{3}{2}$. So the sum is $\\frac{1}{2} \\cdot \\frac{3}{2} = \\frac{3}{4}$.' },
    { difficulty: 'medium', question: 'The partial sums of a series are $s_N = \\frac{5N}{N + 2}$. What is the sum of the series?', accept: [5], placeholder: 'Number', hint: '<p>The sum of a series is the limit of its partial sums.</p>', explanation: 'The sum is the limit of $\\frac{5N}{N + 2}$ as $N$ grows, which is 5.' },
    { difficulty: 'medium', question: 'Write $0.2777\\ldots$ as a fraction. The last digit repeats forever.', accept: ['5/18'], placeholder: 'e.g. 5/11', hint: '<p>Split off the first digit. The rest is a geometric series.</p>', explanation: 'Split the number into $0.2$ and $0.0777\\ldots$. The second part is a geometric series with first term $0.07$ and ratio $\\frac{1}{10}$, so its sum is $\\frac{0.07}{0.9} = \\frac{7}{90}$. Together they give $\\frac{2}{10} + \\frac{7}{90} = \\frac{5}{18}$.' },
    { difficulty: 'hard', question: 'You add the first $N$ terms of $\\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1}}{n^2}$. What is the smallest $N$ for which the first term left out is smaller in size than 0.01?', accept: [10], placeholder: 'Number', hint: '<p>Find the first term that is small enough.</p>', explanation: 'The first term left out has the size $\\frac{1}{(N + 1)^2}$. It is smaller than 0.01 when $(N + 1)^2 \\gt 100$. The smallest such $N$ is 10.' },
    { difficulty: 'medium', question: 'What is the smallest whole number $p$ for which $\\sum_{n=1}^{\\infty} \\frac{n^{3}}{n^p}$ converges?', accept: [5], placeholder: 'Number', hint: '<p>Compare with a p-series.</p>', explanation: 'The term is $\\frac{1}{n^{p - 3}}$. It converges when $p - 3 \\gt 1$. The smallest whole number is $p = 3 + 2 = 5$.' },
    { difficulty: 'medium', question: 'The series $\\sum_{n=0}^{\\infty} \\left(\\frac{x}{4}\\right)^n$ has the sum 3. What is $x$?', accept: ['8/3'], placeholder: 'e.g. 7/9', hint: '<p>Set the formula for the sum equal to the value.</p>', explanation: '$\\frac{1}{1 - x/4} = 3$ gives $\\frac{x}{4} = \\frac{2}{3}$. So $x = 4 \\cdot \\frac{2}{3} = \\frac{8}{3}$.' },
    { difficulty: 'easy', question: 'Find the third partial sum $s_3$ of $\\sum_{n=1}^{\\infty} \\frac{3}{2^n}$.', accept: ['21/8'], placeholder: 'e.g. 7/9', hint: '<p>Add the first three terms.</p>', explanation: '$s_3 = \\frac{3}{2} + \\frac{3}{4} + \\frac{3}{8} = \\frac{21}{8}$.' },
    { difficulty: 'hard', question: 'Write $0.\\overline{27}$ as a fraction in lowest terms. The bar marks digits that repeat forever.', accept: ['3/11'], placeholder: 'e.g. 5/13', hint: '<p>A block of two digits repeats, so the ratio is one hundredth.</p>', explanation: 'This is a geometric series with first term $\\frac{27}{100}$ and ratio $\\frac{1}{100}$. Its sum is $\\frac{27}{99} = \\frac{3}{11}$.' },
    { difficulty: 'easy', question: 'A series has the partial sums $s_{7} = 20$ and $s_{8} = 23$. What is the term $a_{8}$?', accept: [3], placeholder: 'Number', hint: '<p>A partial sum is the one before it plus one term.</p>', explanation: '$a_{8} = s_{8} - s_{7} = 23 - 20 = 3$.' },
    { difficulty: 'hard', question: 'A visitor spends 600 dollars in a town. Everyone who receives money from this spends 80% of it again in the town, and this goes on without end. What is the total spending in dollars, counting the first amount?', accept: [3000], placeholder: 'Number', hint: '<p>The rounds of spending form a geometric series.</p>', explanation: 'The rounds are a geometric series with ratio $0.8$: the total is $\\frac{600}{1 - 0.8} = 3000$ dollars.' },
    { difficulty: 'easy', question: 'Find the sum of the first 6 terms of the geometric series $5 + 10 + 20 + \\cdots$.', accept: [315], placeholder: 'Number', hint: '<p>Use the formula for a finite geometric sum.</p>', explanation: 'The ratio is 2. The sum is $5 \\cdot \\frac{2^{6} - 1}{2 - 1} = 315$.' },
    { difficulty: 'hard', question: 'Find the limit that the root test uses for $\\sum \\left(\\frac{3n + 1}{5n + 3}\\right)^n$.', accept: ['3/5'], placeholder: 'e.g. 7/9', hint: '<p>Take the nth root of the term.</p>', explanation: 'The $n$th root of the term is $\\frac{3n + 1}{5n + 3}$, which tends to $\\frac{3}{5}$.' },
    { difficulty: 'easy', question: 'Suppose $\\sum a_n = 7$ and $\\sum b_n = 4$. What is $\\sum (2a_n - b_n)$?', accept: [10], placeholder: 'Number', hint: '<p>Convergent series can be added term by term.</p>', explanation: 'Sums and constant factors pass through: $2 \\cdot 7 - 4 = 10$.' },
    { difficulty: 'hard', question: 'Find $\\sum_{n=0}^{\\infty} 6\\left(-\\frac{1}{2}\\right)^n$.', accept: ['4'], placeholder: 'e.g. 17/7', hint: '<p>The ratio is negative.</p>', explanation: 'The first term is 6 and the ratio is $-\\frac{1}{2}$. So the sum is $\\frac{6}{1 + 1/2} = 4$.' },
    { difficulty: 'medium', question: 'Find $\\sum_{n=4}^{\\infty} \\left(\\frac{1}{2}\\right)^n$.', accept: ['1/8'], placeholder: 'e.g. 7/9', hint: '<p>Find the first term of this series.</p>', explanation: 'The first term is $\\frac{1}{16}$ and the ratio is $\\frac{1}{2}$. So the sum is $\\frac{1/16}{1 - 1/2} = \\frac{1}{8}$.' },
    { difficulty: 'hard', question: 'Find the limit of the ratio $\\frac{a_{n+1}}{a_n}$ for $a_n = \\frac{2^n\\,n!}{n^n}$. Give 3 decimals.', accept: [0.736], tolerance: 0.0006, placeholder: 'Number', hint: '<p>Simplify the ratio of two neighboring terms.</p>', explanation: 'The ratio is $2\\left(\\frac{n}{n + 1}\\right)^n$, which tends to $\\frac{2}{e} \\approx 0.736$. This is below 1, so the series converges.' },
    { difficulty: 'medium', question: 'For $a_n = \\frac{4n + 1}{2n^3 + 7}$, find $\\lim_{n \\to \\infty} \\frac{a_n}{1/n^2}$.', accept: ['2'], placeholder: 'e.g. 7/9', hint: '<p>Multiply the term by n squared.</p>', explanation: '$\\frac{a_n}{1/n^2} = \\frac{4n^3 + n^2}{2n^3 + 7}$, which tends to $2$. This limit is positive and $\\sum \\frac{1}{n^2}$ converges, so $\\sum a_n$ converges too.' },
    { difficulty: 'hard', question: 'How many terms of $\\sum_{n=0}^{\\infty} \\left(\\frac{1}{2}\\right)^n$ must you add, at least, so that the part still missing from the full sum is smaller than $\\frac{1}{100}$?', accept: [8], placeholder: 'Number', hint: '<p>The missing part is itself a geometric series.</p>', explanation: 'After $N$ terms the missing part is the sum from $n = N$ on, which is $\\frac{1}{2^{N-1} \\cdot 1}$. It is smaller than $\\frac{1}{100}$ first when $N = 8$.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Determine if $\\sum_{n=1}^{\\infty} \\frac{n}{2^n}$ converges using the ratio test.', steps: [
      { content: '$a_n = \\frac{n}{2^n}$. $a_{n+1} = \\frac{n+1}{2^{n+1}}$.' },
      { content: 'Ratio: $\\frac{a_{n+1}}{a_n} = \\frac{n+1}{2^{n+1}} \\cdot \\frac{2^n}{n} = \\frac{n+1}{2n}$.' },
      { content: '$L = \\lim_{n \\to \\infty} \\frac{n+1}{2n} = \\frac{1}{2}$.' },
      { content: '$L = 1/2 \\lt 1$: the series CONVERGES by the ratio test.' }
    ], explanation: 'Ratio test: if $L \\lt 1$, converges absolutely. If $L \\gt 1$, diverges. If $L = 1$, inconclusive.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Find the Taylor series for $f(x) = \\frac{1}{1-x}$ and use it.', parts: [
      { question: 'Write the geometric series: $\\frac{1}{1-x} = \\sum_{n=0}^{\\infty}$ ?', accept: ['x^n'], placeholder: 'General term', explanation: '$\\frac{1}{1-x} = \\sum x^n = 1 + x + x^2 + x^3 + \\cdots$' },
      { question: 'What is the radius of convergence?', accept: [1, '1'], placeholder: 'R = ?', explanation: '$|x| \\lt 1$ for convergence. $R = 1$.' },
      { question: 'Differentiate term by term: $\\frac{1}{(1-x)^2} = \\sum$ ?', accept: ['nx^{n-1}', 'n*x^(n-1)'], placeholder: 'General term', explanation: 'Derivative: $\\sum_{n=1}^{\\infty} nx^{n-1}$.' }
    ], completionMessage: 'Known series can generate new series through differentiation, integration, and substitution.' },
    { difficulty: 'hard', question: 'Test $\\sum_{n=1}^{\\infty} \\frac{n}{2^n}$ for convergence.', parts: [
      { question: 'Compute $\\frac{a_{n+1}}{a_n}$:', accept: ['(n+1)/(2n)', '(n+1)/2n'], placeholder: 'Ratio', explanation: '$\\frac{(n+1)/2^{n+1}}{n/2^n} = \\frac{n+1}{2n}$.' },
      { question: '$\\lim_{n \\to \\infty} \\frac{n+1}{2n} =$?', accept: ['1/2', '0.5'], placeholder: 'Limit', explanation: '$\\frac{n+1}{2n} \\to 1/2$.' },
      { question: 'Does the series converge or diverge?', accept: ['converge', 'converges'], placeholder: 'converge/diverge', explanation: '$L = 1/2 < 1$: converges by the ratio test.' }
    ], completionMessage: 'Ratio test: $L < 1$ means absolute convergence.' }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Geometric series formula:', expression: '$\\sum_{n=0}^{\\infty} ar^n = \\frac{a}{1-{{0}}}$ when $|r| < {{1}}$', blanks: [ { accept: ['r'], size: 3 }, { accept: ['1'], size: 3 } ], explanation: 'Geometric series converges to $a/(1-r)$ when $|r| \\lt 1$.' },
    { difficulty: 'medium', context: 'Divergence test:', expression: 'If $\\lim_{n \\to \\infty} a_n \\neq$ {{0}}, then $\\sum a_n$ {{1}}.', blanks: [ { accept: ['0'], size: 3 }, { accept: ['diverges'], size: 10 } ], explanation: 'If terms do not approach 0, the series diverges.' }
  ],
  matching: [
    { difficulty: 'medium', instruction: 'Match each test to its criterion:', pairs: [
      { left: 'Divergence test', right: 'Terms must approach 0' },
      { left: 'Geometric', right: '$|r| \\lt 1$' },
      { left: 'p-series', right: '$p \\gt 1$' },
      { left: 'Ratio test', right: '$L \\lt 1$' }
    ] },
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4> Series Strategy</h4>
    <ol><li><strong>Divergence test first:</strong> If $\\lim a_n \\neq 0$, it diverges. Done.</li>
    <li><strong>Recognize</strong> geometric ($ar^n$) or p-series ($1/n^p$).</li>
    <li><strong>Ratio test</strong> for factorials and exponentials.</li>
    <li><strong>Comparison</strong> when you can bound by a known series.</li></ol></div>` }
}

] // end topics array
}); // end module push
})();
