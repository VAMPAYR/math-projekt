/* ============================================================
   MODULE 6: Calculus 1 : Limits & Derivatives (4 topics)
   ============================================================ */
(function() {
if (!window.MATH_MODULES) window.MATH_MODULES = [];
const WHY = (title, body) => `<div class="why-box"><div class="why-box-header" onclick="MathEngine.toggleWhyBox(this)">${title}</div><div class="why-box-body">${body}</div></div>`;
const secantFigure = (() => {
  const start = [80, 180], firstControl = [140, 100], join = [200, 60];
  const secondControl = [260, 30], end = [340, 25];
  const point = (p0, p1, p2, t) => p0.map((value, i) =>
    (1 - t) ** 2 * value + 2 * (1 - t) * t * p1[i] + t ** 2 * p2[i]);
  // Both secant endpoints come from the same quadratic segments we render.
  const a = point(start, firstControl, join, 0.5);
  const b = point(join, secondControl, end, 0.25);
  return `<svg viewBox="0 0 400 250" width="400" height="250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Average rate of change is the slope of a secant joining two points on a curve">
  <title>Average rate of change</title>
  <desc>The two marked points lie on the blue curve. The dashed green secant joins them. Its horizontal change is b minus a and its vertical change is f of b minus f of a.</desc>
  <line x1="40" y1="210" x2="380" y2="210" stroke="var(--text-secondary)" stroke-width="1"/>
  <line x1="60" y1="20" x2="60" y2="220" stroke="var(--text-secondary)" stroke-width="1"/>
  <path data-figure="curve" d="M ${start.join(' ')} Q ${firstControl.join(' ')} ${join.join(' ')} Q ${secondControl.join(' ')} ${end.join(' ')}" fill="none" stroke="var(--accent-blue)" stroke-width="2.5"/>
  <line data-figure="secant" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--accent-green)" stroke-width="1.5" stroke-dasharray="5,4"/>
  <line data-figure="run" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${a[1]}" stroke="var(--accent-red)" stroke-width="1" stroke-dasharray="3,3"/>
  <line data-figure="rise" x1="${b[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--accent-amber)" stroke-width="1" stroke-dasharray="3,3"/>
  <circle data-figure="secant-start" cx="${a[0]}" cy="${a[1]}" r="4" fill="var(--accent-purple)"/>
  <circle data-figure="secant-end" cx="${b[0]}" cy="${b[1]}" r="4" fill="var(--accent-purple)"/>
  <text x="87" y="106" fill="var(--accent-purple)" font-size="10" font-family="Inter,sans-serif">(a, f(a))</text>
  <text x="241" y="69" fill="var(--accent-purple)" font-size="10" font-family="Inter,sans-serif">(b, f(b))</text>
  <text x="${(a[0] + b[0]) / 2}" y="132" fill="var(--accent-red)" font-size="10" text-anchor="middle" font-family="Inter,sans-serif">b - a</text>
  <text x="241" y="96" fill="var(--accent-amber)" font-size="10" font-family="Inter,sans-serif">f(b)-f(a)</text>
  <text x="105" y="25" fill="var(--text-primary)" font-size="11" font-family="Inter,sans-serif">Average rate = [f(b)-f(a)] / (b-a)</text>
  <text x="345" y="22" fill="var(--accent-blue)" font-size="11" font-family="Inter,sans-serif">f(x)</text>
</svg>`;
})();

window.MATH_MODULES.push({
id: 'calculus1',
order: 9,
title: 'Calculus 1B: Rules, Applications, and the Integral',
description: 'Practice limits and continuity, differentiation rules, applications of derivatives, and integration with the Fundamental Theorem, building on Calculus 1A: Limits and Derivatives.',
topics: [

/* TOPIC 6.1: Limits & Continuity */
{
  id: 'limits-continuity',
  title: 'Limits & Continuity',
  description: 'Limits, limit laws, algebraic evaluation methods, continuity, and the Intermediate Value Theorem.',
  prereqRecap: [
    { term: 'Function', definition: 'A rule assigning each input $x$ exactly one output $f(x)$.' },
    { term: 'Domain', definition: 'The set of valid inputs for a function.' },
    { term: 'Absolute Value', definition: '$|a|$ = distance of $a$ from 0.' }
  ],
  whyExists: { html: `
    <p><strong>Role of limits.</strong> Finding the slope of a curve at a single point involves the difference quotient $\\frac{\\Delta y}{\\Delta x}$ as $\\Delta x \\to 0$, which cannot be evaluated directly at $\\Delta x = 0$. Limits define this value rigorously by describing the behavior of the quotient as $\\Delta x$ approaches zero without setting $\\Delta x = 0$.</p>
    ${WHY('The epsilon-delta definition', '<p>$\\lim_{x \\to a} f(x) = L$ means: for every $\\epsilon \\gt 0$, there exists $\\delta \\gt 0$ such that $0 < |x - a| < \\delta \\Rightarrow |f(x) - L| < \\epsilon$. In words: we can make $f(x)$ as close to $L$ as desired by making $x$ sufficiently close to $a$.</p>')}
  ` },
  concept: { html: `

<div class="math-diagram">
${secantFigure}
</div>
<p class="math-diagram-label">Average rate of change: slope of the secant line between two points on f(x)</p>

    <div class="callout callout-key"><h4>Limit Laws</h4>
    <p>If $\\lim_{x \\to a} f(x) = L$ and $\\lim_{x \\to a} g(x) = M$:</p>
    <ul>
      <li>$\\lim (f \\pm g) = L \\pm M$</li>
      <li>$\\lim (f \\cdot g) = L \\cdot M$</li>
      <li>$\\lim \\frac{f}{g} = \\frac{L}{M}$ (if $M \\neq 0$)</li>
      <li>$\\lim [f(x)]^n = L^n$</li>
    </ul></div>
    <div class="callout callout-key"><h4>Evaluating Limits : Strategies</h4>
    <ol>
      <li><strong>Direct substitution:</strong> Try $f(a)$. If defined, that is the limit.</li>
      <li><strong>Factor and cancel:</strong> If $\\frac{0}{0}$ form, factor numerator/denominator, cancel common factor.</li>
      <li><strong>Conjugate:</strong> For square root expressions, multiply by conjugate.</li>
      <li><strong>L'Hôpital's Rule:</strong> $\\frac{0}{0}$ or $\\frac{\\infty}{\\infty}$ → $\\lim \\frac{f}{g} = \\lim \\frac{f'}{g'}$ when $f$ and $g$ are differentiable near the point (except possibly at it), $g'(x) \\ne 0$ there, and $\\lim \\frac{f'}{g'}$ exists or is infinite (derivatives come in the next topic).</li>
    </ol></div>
    <div class="callout callout-key"><h4>Continuity</h4>
    <p>$f$ is <strong>continuous at $a$</strong> if: (1) $f(a)$ is defined, (2) $\\lim_{x \\to a} f(x)$ exists, (3) $\\lim_{x \\to a} f(x) = f(a)$.</p>
    <p>Polynomials, exponentials, and trig functions are continuous everywhere in their domains.</p>
    ${WHY('Consequence of continuity: the Intermediate Value Theorem', '<p>Continuous functions satisfy the <strong>Intermediate Value Theorem</strong>: if $f$ is continuous on $[a,b]$ and $f(a) \\lt 0 \\lt f(b)$, then there exists $c \\in (a,b)$ with $f(c) = 0$. Continuity guarantees that the function takes every value between $f(a)$ and $f(b)$ and cannot skip over intermediate values.</p>')}</div>
    <div class="callout callout-key"><h4>Important Special Limits</h4>
    <p>$\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$ (requires $x$ in radians)</p>
    <p>$\\lim_{x \\to 0} \\frac{1 - \\cos x}{x} = 0$</p></div>
  ` },
  definition: { html: `<p><strong>Limit:</strong> $\\lim_{x \\to a} f(x) = L$ if $f(x)$ can be made arbitrarily close to $L$ by taking $x$ sufficiently close to $a$ (but $x \\neq a$).</p>` },
  examples: [{
    title: 'Evaluating Limits',
    problem: 'Find $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$.',
    steps: [
      { title: 'Direct substitution', content: '$\\frac{2^2 - 4}{2 - 2} = \\frac{0}{0}$. Indeterminate form.', why: 'An indeterminate $\\frac{0}{0}$ form leaves the limit unresolved, so algebraic rewriting is needed before taking the limit.' },
      { title: 'Factor', content: '$\\frac{(x+2)(x-2)}{x-2} = x + 2$ for $x \\neq 2$.', why: 'Cancel the common factor $(x-2)$. Valid because we approach 2 but never equal 2.' },
      { title: 'Evaluate', content: '$\\lim_{x \\to 2} (x + 2) = 4$.', why: 'After cancellation, direct substitution works.' }
    ]
  }],
  exercises: [
    { difficulty: 'easy', question: '$\\lim_{x \\to 3} (2x + 1) = $?', options: ['$5$', '$7$', '$6$', '$3$'], correctIndex: 1, hint: '<p>Direct substitution: polynomial is continuous.</p>', correctExplanation: '$2(3) + 1 = 7$.', wrongExplanations: { 0: '$2(3) = 6$, not $4$. Then $6 + 1 = 7$.', 2: 'You forgot the $+1$: $2(3) = 6$, then $6 + 1 = 7$.', 3: '3 is the value $x$ approaches, not the limit.' } },
    { difficulty: 'easy', question: '$\\lim_{x \\to 0} \\frac{\\sin x}{x} = $?', options: ['$0$', '$1$', '$\\infty$', 'Does not exist'], correctIndex: 1, hint: '<p>This is a famous limit. Requires proof from geometry (squeeze theorem).</p>', correctExplanation: '$\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$ (in radians). This is fundamental to differentiating sine.', wrongExplanations: { 0: 'Both numerator and denominator approach 0, but the ratio approaches 1, not 0.', 2: 'The ratio stays bounded near 1, not growing to infinity.', 3: 'The limit does exist; it equals 1.' } },
    { difficulty: 'medium', question: '$\\lim_{x \\to 1} \\frac{x^2 - 1}{x - 1} = $?', options: ['$0$', '$1$', '$2$', 'Undefined'], correctIndex: 2, hint: '<p>Factor the numerator.</p>', correctExplanation: '$\\frac{(x+1)(x-1)}{x-1} = x+1$ for $x \\neq 1$. $\\lim_{x \\to 1}(x+1) = 2$.', wrongExplanations: { 0: '$\\frac{0}{0}$ is indeterminate, not zero. Factor first.', 1: 'After cancellation: $x + 1$ at $x = 1$ gives 2.', 3: 'The limit exists even though $f(1)$ is undefined. Limits ignore the point itself.' } },
    { difficulty: 'medium', question: 'Is $f(x) = \\frac{|x|}{x}$ continuous at $x = 0$?', options: ['Yes', 'No, $f(0)$ is undefined', 'No, but the limit exists', 'Yes, with value 1'], correctIndex: 1, hint: '<p>Can you evaluate $f(0) = \\frac{|0|}{0}$?</p>', correctExplanation: '$f(0) = \\frac{0}{0}$, undefined. Continuity requires $f(a)$ to exist. The left and right limits differ: $\\lim_{x \\to 0^-} = -1$, $\\lim_{x \\to 0^+} = 1$.', wrongExplanations: { 0: '$f(0)$ is undefined ($0/0$). First condition of continuity fails.', 2: 'The two-sided limit fails to exist because the left and right limits differ: $\\lim_{x \\to 0^-} f(x) = -1$ and $\\lim_{x \\to 0^+} f(x) = 1$.', 3: '$f(0)$ is undefined, so continuity fails.' } },
    { difficulty: 'hard', question: '$\\lim_{x \\to \\infty} \\frac{3x^2 + x}{5x^2 - 2} = $?', options: ['$0$', '$\\frac{3}{5}$', '$\\infty$', '$1$'], correctIndex: 1, hint: '<p>Divide numerator and denominator by $x^2$.</p>', correctExplanation: '$\\frac{3 + 1/x}{5 - 2/x^2} \\to \\frac{3}{5}$ as $x \\to \\infty$ (lower terms → 0).', wrongExplanations: { 0: 'Same degree: ratio of leading coefficients, not 0.', 2: 'Infinity occurs when numerator degree exceeds denominator.', 3: 'Ratio is $3/5$, not $1$.' } },
    { difficulty: 'hard', question: '$\\lim_{x \\to 0} \\frac{\\sqrt{x+4} - 2}{x} = $?', options: ['$0$', '$\\frac{1}{4}$', '$\\frac{1}{2}$', 'Does not exist'], correctIndex: 1, hint: '<p>Multiply by conjugate $\\frac{\\sqrt{x+4}+2}{\\sqrt{x+4}+2}$.</p>', correctExplanation: '$\\frac{(\\sqrt{x+4}-2)(\\sqrt{x+4}+2)}{x(\\sqrt{x+4}+2)} = \\frac{x+4-4}{x(\\sqrt{x+4}+2)} = \\frac{1}{\\sqrt{x+4}+2} \\to \\frac{1}{4}$.', wrongExplanations: { 0: 'The $\\frac{0}{0}$ form is resolved by the conjugate trick, giving $\\frac{1}{4}$.', 2: '$\\sqrt{0+4} + 2 = 4$, so the limit is $1/4$, not $1/2$.', 3: 'The limit exists; the conjugate method reveals it.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: '$\\lim_{x \\to 3} (2x + 1) =$?', accept: [7, '7'], placeholder: 'Enter a number', explanation: 'Direct substitution: $2(3) + 1 = 7$.' },
    { difficulty: 'easy', question: '$\\lim_{x \\to 0} (x^2 + 3) =$?', accept: [3, '3'], placeholder: 'Enter a number', explanation: 'Direct substitution: $0 + 3 = 3$.' },
    { difficulty: 'medium', question: '$\\lim_{x \\to 0} \\frac{\\sin x}{x} =$?', accept: [1, '1'], placeholder: 'Enter a number', explanation: 'Famous limit = 1 (squeeze theorem).' },
    { difficulty: 'medium', question: '$\\lim_{x \\to 2} \\frac{x^2-4}{x-2} =$?', accept: [4, '4'], placeholder: 'Enter a number', explanation: 'Factor: $\\frac{(x-2)(x+2)}{x-2} = x+2 \\to 4$.' },
    { difficulty: 'hard', question: '$\\lim_{x \\to \\infty} \\frac{5x^3 + 1}{2x^3 - x} =$?', accept: ['5/2', '2.5'], placeholder: 'Enter a number', explanation: 'Same degree: ratio of leading coefficients = $5/2$.' },
    { difficulty: 'hard', question: 'Is $f(x) = |x|/x$ continuous at $x = 0$? (yes/no)', accept: ['no', 'No'], placeholder: 'yes or no', explanation: 'Left limit = $-1$, right limit = $1$. Limits differ: discontinuous.' },
    { difficulty: 'easy', question: 'A table gives $f(1.9) = 4.8$, $f(1.99) = 4.98$, $f(2.01) = 5.02$, $f(2.1) = 5.2$. What value does $\\lim_{x \\to 2} f(x)$ appear to have?', accept: [5], placeholder: 'Number', explanation: 'From both sides the values close in on $5$. A table suggests a limit; a proof needs the formula.' },
    { difficulty: 'medium', question: 'For which $a$ is $\\lim_{x \\to 3} \\frac{x^2 + ax - 6}{x - 3}$ a finite number?', accept: [-1], placeholder: 'a', explanation: 'The numerator must vanish at $3$: $9 + 3a - 6 = 0$, so $a = -1$. Then $\\frac{(x - 3)(x + 2)}{x - 3} \\to 5$.' },
    { difficulty: 'hard', question: '$\\lim_{x \\to 9} \\frac{\\sqrt{x} - 3}{x - 9} =$?', accept: ['1/6', 0.1667], tolerance: 0.0005, placeholder: 'Fraction or decimal', explanation: 'Write $x - 9 = (\\sqrt{x} - 3)(\\sqrt{x} + 3)$, cancel, and get $\\frac{1}{6}$.' },
    { difficulty: 'medium', question: '$\\lim_{x \\to 0} \\frac{\\sin 5x}{x} =$?', accept: [5], placeholder: 'Number', explanation: 'Write it as $5 \\cdot \\frac{\\sin 5x}{5x} \\to 5$.' },
    { difficulty: 'hard', question: '$\\lim_{x \\to 0} \\frac{1 - \\cos x}{x^2} =$?', accept: ['1/2', 0.5], placeholder: 'Number', explanation: 'Multiply by $1 + \\cos x$: the quotient becomes $\\frac{\\sin^2 x}{x^2} \\cdot \\frac{1}{1 + \\cos x} \\to \\frac{1}{2}$.' },
    { difficulty: 'easy', question: '$\\lim_{x \\to 5} f(x) = 3$ and $\\lim_{x \\to 5} g(x) = -2$. Find $\\lim_{x \\to 5} \\left(2f(x) - g(x)^2\\right)$.', accept: [2], placeholder: 'Number', explanation: 'Both limits exist, so the limit laws apply: $2(3) - (-2)^2 = 2$.' },
    { difficulty: 'easy', question: '$\\lim_{x \\to 9} (\\sqrt{x} + 1) =$?', accept: [4], placeholder: 'Number', explanation: 'The square root is continuous at $9$, so the limit is $3 + 1 = 4$.' },
    { difficulty: 'medium', question: '$\\lim_{x \\to \\infty} \\frac{5 + e^{-x}}{2 - e^{-x}} =$?', accept: ['5/2', 2.5], placeholder: 'Number', explanation: '$e^{-x} \\to 0$, so the quotient tends to $\\frac{5}{2}$.' },
    { difficulty: 'hard', question: 'For which $k$ is $f$ continuous, where $f(x) = kx + 1$ for $x \\le 2$ and $f(x) = x^2 - k$ for $x > 2$?', accept: [1], placeholder: 'k', explanation: 'The one-sided values must agree: $2k + 1 = 4 - k$, so $k = 1$.' },
    { difficulty: 'hard', question: '$\\lim_{x \\to \\infty} \\left(\\sqrt{x^2 + 6x} - x\\right) =$?', accept: [3], placeholder: 'Number', explanation: 'Multiply by the conjugate: $\\frac{6x}{\\sqrt{x^2 + 6x} + x} \\to \\frac{6}{2} = 3$.' },
    { difficulty: 'medium', question: '$\\lim_{x \\to 5} \\frac{x^2 - 6x + 5}{x - 5} =$?', accept: [4], placeholder: 'Number', explanation: 'Factor as $(x - 5)(x - 1)$ and cancel: the limit is $4$.' },
    { difficulty: 'easy', question: '$\\lim_{x \\to 1} \\frac{x + 5}{x + 2} =$?', accept: [2], placeholder: 'Number', explanation: 'The denominator is not zero at $1$, so substitute: $\\frac{6}{3} = 2$.' },
    { difficulty: 'hard', question: '$\\lim_{x \\to 0} \\frac{\\tan 3x}{\\sin 2x} =$?', accept: ['3/2', 1.5], placeholder: 'Number', explanation: 'Near $0$, compare each function with its angle: $\\frac{3x}{2x} \\cdot \\frac{\\tan 3x / 3x}{\\sin 2x / 2x} \\to \\frac{3}{2}$.' },
    { difficulty: 'medium', question: '$f(x) = \\frac{x^2 - 1}{x - 1}$ for $x \\ne 1$ and $f(1) = k$. Which $k$ makes $f$ continuous at $1$?', accept: [2], placeholder: 'k', explanation: 'For $x \\ne 1$, $f(x) = x + 1 \\to 2$, so set $k = 2$.' },
    { difficulty: 'hard', question: '$\\lim_{x \\to -\\infty} \\frac{\\sqrt{4x^2 + 1}}{x} =$?', accept: [-2], placeholder: 'Number', explanation: '$\\sqrt{x^2} = |x| = -x$ for negative $x$, so the quotient tends to $-2$.' },
    { difficulty: 'easy', question: '$\\lim_{x \\to 0^+} \\frac{|x|}{x} =$?', accept: [1], placeholder: 'Number', explanation: 'To the right of $0$, $|x| = x$, so the quotient equals $1$.' },
    { difficulty: 'hard', question: '$\\lim_{x \\to 0} \\frac{\\frac{1}{x+2} - \\frac{1}{2}}{x} =$?', accept: ['-1/4', -0.25], placeholder: 'Number', explanation: 'The numerator equals $\\frac{-x}{2(x+2)}$. Cancel $x$ and get $-\\frac{1}{4}$.' },
    { difficulty: 'easy', question: '$\\lim_{x \\to \\infty} \\frac{1}{x^2} =$?', accept: [0], placeholder: 'Number', explanation: 'The denominator grows without bound, so the quotient tends to $0$.' },
    { difficulty: 'hard', question: '$\\lim_{x \\to 0} x^2 \\sin\\frac{1}{x} =$?', accept: [0], placeholder: 'Number', explanation: 'The sine stays between $-1$ and $1$, so the product is squeezed between $-x^2$ and $x^2$.' },
    { difficulty: 'easy', question: 'At which $x$ is $f(x) = \\frac{1}{x - 6}$ discontinuous?', accept: [6], placeholder: 'x', explanation: 'The function is undefined where the denominator is zero, at $x = 6$.' },
    { difficulty: 'hard', question: '$\\lim_{x \\to 1} \\frac{x^3 - 1}{x^2 - 1} =$?', accept: ['3/2', 1.5], placeholder: 'Number', explanation: 'Cancel $x - 1$: $\\frac{x^2 + x + 1}{x + 1} \\to \\frac{3}{2}$.' },
    { difficulty: 'easy', question: '$f(x) = 2x$ for $x < 3$ and $f(x) = x + 10$ for $x \\ge 3$. Find $\\lim_{x \\to 3^-} f(x)$.', accept: [6], placeholder: 'Number', explanation: 'From the left use $2x$, which tends to $6$. The value $f(3) = 13$ does not matter.' },
    { difficulty: 'hard', question: '$x^3 + x - 3 = 0$ has a root between consecutive integers $n$ and $n + 1$. Find $n$.', accept: [1], placeholder: 'n', explanation: '$f(1) = -1$ and $f(2) = 7$ change sign, and $f$ is continuous, so the Intermediate Value Theorem gives a root in $(1, 2)$.' },
    { difficulty: 'medium', question: '$\\lim_{x \\to \\infty} \\frac{3x + 1}{x^2 + 4} =$?', accept: [0], placeholder: 'Number', explanation: 'The denominator has the higher degree, so the limit is $0$.' },
    { difficulty: 'hard', question: '$\\lim_{x \\to 2^-} \\frac{|x - 2|}{x - 2} =$?', accept: [-1], placeholder: 'Number', explanation: 'Left of $2$, $|x - 2| = -(x - 2)$, so the quotient is $-1$.' },
    { difficulty: 'medium', question: '$\\lim_{h \\to 0} \\frac{(2 + h)^2 - 4}{h} =$?', accept: [4], placeholder: 'Number', explanation: 'The numerator is $4h + h^2$. Divide by $h$ and let $h \\to 0$.' },
    { difficulty: 'hard', question: '$\\lim_{x \\to \\infty} x \\sin\\frac{2}{x} =$?', accept: [2], placeholder: 'Number', explanation: 'Set $t = \\frac{1}{x}$: $\\frac{\\sin 2t}{t} \\to 2$.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Evaluate $\\lim_{x \\to 4} \\frac{\\sqrt{x} - 2}{x - 4}$.', steps: [
      { content: 'Direct sub: $\\frac{\\sqrt{4}-2}{4-4} = \\frac{0}{0}$ (indeterminate).' },
      { content: 'Multiply by conjugate: $\\frac{\\sqrt{x}-2}{x-4} \\cdot \\frac{\\sqrt{x}+2}{\\sqrt{x}+2}$.' },
      { content: 'Numerator becomes: $(\\sqrt{x})^2 - 4 = x - 4$.' },
      { content: 'Cancel: $\\frac{x-4}{(x-4)(\\sqrt{x}+2)} = \\frac{1}{\\sqrt{x}+2}$.' },
      { content: '$\\lim_{x \\to 4} \\frac{1}{\\sqrt{x}+2} = \\frac{1}{4}$.' },
    { difficulty: 'hard', question: 'Find $F(x)$ if $F\'(x) = 6x^2 - 4x + 1$ and $F(0) = 3$.', steps: [
      { content: '$F(x) = 2x^3 - 2x^2 + x + C$.' },
      { content: '$F(0) = 0 - 0 + 0 + C = 3$. So $C = 3$.' },
      { content: '$F(x) = 2x^3 - 2x^2 + x + 3$.' }
    ], explanation: 'Initial value problem: integrate, then use the given condition to find $C$.' }
    ], explanation: 'Conjugate multiplication resolves $0/0$ forms with square roots.' },
    { difficulty: 'hard', question: 'Evaluate $\\lim_{x \\to 0} \\frac{1-\\cos x}{x^2}$.', steps: [
      { content: 'Direct sub: $\\frac{0}{0}$ (indeterminate).' },
      { content: 'Multiply num/den by $\\frac{1+\\cos x}{1+\\cos x}$: $\\frac{(1-\\cos x)(1+\\cos x)}{x^2(1+\\cos x)}$.' },
      { content: 'Numerator: $1-\\cos^2 x = \\sin^2 x$.' },
      { content: '$\\frac{\\sin^2 x}{x^2(1+\\cos x)} = \\left(\\frac{\\sin x}{x}\\right)^2 \\cdot \\frac{1}{1+\\cos x}$.' },
      { content: '$= 1^2 \\cdot \\frac{1}{1+1} = \\frac{1}{2}$.' }
    ], explanation: 'Use the identity $1-\\cos^2 x = \\sin^2 x$ and the known limit $\\sin x / x \\to 1$.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Analyze continuity of $f(x) = \\frac{x^2-1}{x-1}$.', parts: [
      { question: 'What is the domain of $f$?', accept: ['all x except 1', 'x != 1', 'x not equal to 1', 'R\\{1}'], placeholder: 'Domain', explanation: '$x - 1 = 0$ when $x = 1$. Domain: all reals except 1.' },
      { question: 'Simplify $f(x)$ for $x \\neq 1$:', accept: ['x+1'], placeholder: 'Simplified form', explanation: '$\\frac{(x-1)(x+1)}{x-1} = x+1$ for $x \\neq 1$.' },
      { question: '$\\lim_{x \\to 1} f(x) =$?', accept: [2, '2'], placeholder: 'Limit value', explanation: '$\\lim_{x \\to 1}(x+1) = 2$.' },
      { question: 'What type of discontinuity at $x = 1$?', accept: ['removable', 'hole'], placeholder: 'Type', explanation: 'Limit exists but $f(1)$ undefined: removable discontinuity (hole).' }
    ], completionMessage: 'Removable discontinuities occur when a common factor cancels but the original function is undefined at that point.' }
  ],
  matching: [
    { difficulty: 'medium', instruction: 'Match each limit strategy to when it applies:', pairs: [
      { left: 'Direct substitution', right: 'Function is continuous at point' },
      { left: 'Factor and cancel', right: '$0/0$ from polynomial' },
      { left: 'Conjugate multiplication', right: '$0/0$ involving square roots' },
      { left: 'Divide by highest power', right: '$\\infty/\\infty$ at infinity' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Continuity definition:', expression: '$f$ is continuous at $a$ if $\\lim_{x \\to a} f(x) =$ {{0}}.', blanks: [ { accept: ['f(a)'], size: 6 } ], explanation: 'Continuity: limit must equal function value.' },
    { difficulty: 'medium', context: 'Limits at infinity:', expression: 'If $\\deg(\\text{num}) < \\deg(\\text{den})$, then $\\lim_{x \\to \\infty} \\frac{P(x)}{Q(x)} =$ {{0}}.', blanks: [ { accept: ['0'], size: 3 } ], explanation: 'Denominator grows faster: ratio approaches 0.' },
    { difficulty: 'easy', context: 'Equal degrees:', expression: 'If $P$ and $Q$ have the same degree, then $\\lim_{x \\to \\infty} \\frac{P(x)}{Q(x)}$ is the ratio of their {{0}} coefficients.', blanks: [ { accept: ['leading'], size: 9 } ], explanation: 'Divide both by the highest power of $x$. The other terms go to $0$, and the leading coefficients are left.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4> Limits Strategy</h4>
    <ol><li><strong>Try direct substitution first.</strong></li>
    <li><strong>$\\frac{0}{0}$?</strong> Factor, cancel. Or multiply by conjugate for roots.</li>
    <li><strong>$\\frac{\\infty}{\\infty}$?</strong> Divide by highest power of $x$.</li>
    <li><strong>One-sided limits:</strong> If left ≠ right, the two-sided limit DNE.</li></ol></div>` }
},

/* TOPIC 6.2: Derivatives : Definition & Rules */
{
  id: 'derivatives-rules',
  title: 'Derivatives: Definition & Differentiation Rules',
  description: 'The derivative measures instantaneous rate of change. It is the slope of the tangent line to a curve at a point.',
  prereqRecap: [
    { term: 'Limit', definition: '$\\lim_{x \\to a} f(x) = L$: the value $f(x)$ approaches as $x$ approaches $a$ (Topic 6.1).' },
    { term: 'Slope', definition: 'For a line through $(x_1,y_1)$ and $(x_2,y_2)$: $m = \\frac{y_2 - y_1}{x_2 - x_1}$.' },
    { term: 'Tangent Line', definition: 'A line that touches a curve at exactly one point (locally) and has the same slope as the curve at that point.' }
  ],
  whyExists: { html: `
    <p><strong>Role of derivatives.</strong> Velocity is the derivative of position, acceleration is the derivative of velocity, and marginal cost is the derivative of total cost. In general, the derivative of a differentiable quantity gives its instantaneous rate of change with respect to its input.</p>
    ${WHY('The limit definition', '<p>$$f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}$$</p><p>The difference quotient $\\frac{f(x+h) - f(x)}{h}$ gives the slope of a secant line through $(x, f(x))$ and $(x+h, f(x+h))$. Taking the limit as $h \\to 0$ produces the slope of the tangent line at $x$.</p>')}
  ` },
  concept: { html: `
    <div class="callout callout-key"><h4>Basic Differentiation Rules</h4>
    <ul>
      <li><strong>Constant:</strong> $\\frac{d}{dx}[c] = 0$</li>
      <li><strong>Power Rule:</strong> $\\frac{d}{dx}[x^n] = nx^{n-1}$ ${WHY('Derivation of the power rule', '<p>From the limit definition: $\\frac{(x+h)^n - x^n}{h}$. Expand using binomial theorem, cancel, take limit. The leading term is $nx^{n-1}$. This binomial argument covers positive integers $n$. The rule holds for every real $n$ when $x \\gt 0$; other points need a domain check.</p>')}</li>
      <li><strong>Constant Multiple:</strong> $\\frac{d}{dx}[cf(x)] = cf\'(x)$</li>
      <li><strong>Sum/Difference:</strong> $(f \\pm g)\' = f\' \\pm g\'$</li>
      <li><strong>Product Rule:</strong> $(fg)\' = f\'g + fg\'$ ${WHY('Counterexample to $f\' \\cdot g\'$', '<p>For $f(x) = x$ and $g(x) = x$, the product is $fg(x) = x^2$ with derivative $(fg)\'(x) = 2x$, whereas $f\'(x)g\'(x) = 1 \\cdot 1 = 1$. The product rule $f\'g + fg\'$ accounts for the simultaneous change of both factors.</p>')}</li>
      <li><strong>Quotient Rule:</strong> $(\\frac{f}{g})\' = \\frac{f\'g - fg\'}{g^2}$</li>
      <li><strong>Chain Rule:</strong> $\\frac{d}{dx}[f(g(x))] = f\'(g(x)) \\cdot g\'(x)$ ${WHY('Composite rates of change', '<p>The chain rule handles composition. If $y = f(u)$ and $u = g(x)$, then $\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}$. Rates multiply: if $y$ changes 3 times as fast as $u$, and $u$ changes 2 times as fast as $x$, then $y$ changes 6 times as fast as $x$.</p>')}</li>
    </ul></div>
    <div class="callout callout-key"><h4>Common Derivatives</h4>
    <ul>
      <li>$\\frac{d}{dx}[\\sin x] = \\cos x$, $\\frac{d}{dx}[\\cos x] = -\\sin x$</li>
      <li>$\\frac{d}{dx}[e^x] = e^x$, $\\frac{d}{dx}[\\ln x] = \\frac{1}{x}$</li>
      <li>$\\frac{d}{dx}[\\tan x] = \\sec^2 x$</li>
    </ul></div>
  ` },
  definition: { html: `<p><strong>Derivative:</strong> $f\'(a) = \\lim_{h \\to 0}\\frac{f(a+h)-f(a)}{h}$, the instantaneous rate of change of $f$ at $x = a$.</p>` },
  examples: [{
    title: 'Applying Differentiation Rules',
    problem: 'Find $\\frac{d}{dx}[3x^4 - 5\\sin x + e^x]$ and $\\frac{d}{dx}[x^2 \\ln x]$.',
    steps: [
      { title: 'Sum/constant multiple', content: '$12x^3 - 5\\cos x + e^x$', why: 'Power rule: $4 \\cdot 3x^3 = 12x^3$. $\\frac{d}{dx}[\\sin x] = \\cos x$. $\\frac{d}{dx}[e^x] = e^x$.' },
      { title: 'Product rule for $x^2 \\ln x$', content: '$f = x^2, g = \\ln x$. $f\' = 2x, g\' = \\frac{1}{x}$. $(fg)\' = 2x \\ln x + x^2 \\cdot \\frac{1}{x} = 2x\\ln x + x$.', why: '$(fg)\' = f\'g + fg\'$. Each factor is differentiated while the other is held constant.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is a derivative?', back: 'Instantaneous rate of change: $\\lim_{h \\to 0} \\frac{f(a+h)-f(a)}{h}$. Slope of tangent line at a point.' },
      { type: 'why', front: 'Why is the derivative a limit?', back: 'Slope between two points = $\\frac{f(a+h)-f(a)}{h}$. As $h \\to 0$, secant becomes tangent. Limit gives exact slope.' },
      { type: 'how', front: 'Why does the power rule work?', back: 'For a positive integer n: expand $(x+h)^n$ by binomial theorem. After subtracting, dividing by h, and letting $h \\to 0$: $nx^{n-1}$.' },
      { type: 'why', front: 'Why chain rule uses multiplication?', back: 'For $y = f(u)$ and $u = g(x)$, the composite rate equals the product of the component rates: $\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}$.' }
    ],
    exercises: [
    { difficulty: 'easy', question: '$\\frac{d}{dx}[x^5] = $?', options: ['$5x^4$', '$5x^5$', '$x^4$', '$4x^5$'], correctIndex: 0, hint: '<p>Power rule: bring down the exponent, reduce by 1.</p>', correctExplanation: 'Power rule: $nx^{n-1} = 5x^4$.', wrongExplanations: { 1: 'The exponent decreases by 1: $x^{5-1} = x^4$.', 2: 'The original exponent becomes a coefficient, giving $5x^4$.', 3: 'The coefficient comes from the old exponent (5), and the new exponent is $5-1=4$.' } },
    { difficulty: 'easy', question: '$\\frac{d}{dx}[\\cos x] = $?', options: ['$\\sin x$', '$-\\sin x$', '$-\\cos x$', '$\\sec^2 x$'], correctIndex: 1, hint: '<p>The derivative of cosine has a negative sign.</p>', correctExplanation: '$\\frac{d}{dx}[\\cos x] = -\\sin x$.', wrongExplanations: { 0: 'Missing the negative sign. $\\cos\' = -\\sin$, not $+\\sin$.', 2: 'The derivative of $\\cos x$ is $-\\sin x$; differentiating $\\sin x$ yields $\\cos x$.', 3: 'That is the derivative of $\\tan x$.' } },
    { difficulty: 'medium', question: 'Find $f\'(x)$ if $f(x) = (3x + 1)^5$:', options: ['$5(3x+1)^4$', '$15(3x+1)^4$', '$5(3x+1)^4 \\cdot 3x$', '$(15x+5)^4$'], correctIndex: 1, hint: '<p>Chain rule: outer derivative times inner derivative.</p>', correctExplanation: 'Outer: $5(3x+1)^4$. Inner derivative: $3$. Product: $15(3x+1)^4$.', wrongExplanations: { 0: 'Missing the inner derivative. Chain rule requires multiplying by $\\frac{d}{dx}[3x+1] = 3$.', 2: 'Inner derivative is $3$, not $3x$.', 3: 'You cannot distribute the 5 inside the parentheses.' } },
    { difficulty: 'medium', question: '$\\frac{d}{dx}[x \\cdot e^x] = $?', options: ['$e^x$', '$xe^x$', '$e^x + xe^x$', '$xe^x + e^{x-1}$'], correctIndex: 2, hint: '<p>Product rule: $f = x, g = e^x$.</p>', correctExplanation: '$f\'g + fg\' = (1)(e^x) + (x)(e^x) = e^x + xe^x = (1+x)e^x$.', wrongExplanations: { 0: 'The product rule produces two terms, $f\'g + fg\'$, giving $e^x + xe^x$.', 1: 'Missing the $f\'g = 1 \\cdot e^x = e^x$ term.', 3: '$\\frac{d}{dx}[e^x] = e^x$, not $e^{x-1}$.' } },
    { difficulty: 'hard', question: '$\\frac{d}{dx}[\\sin(x^2)] = $?', options: ['$\\cos(x^2)$', '$2x\\cos(x^2)$', '$2x\\sin(x^2)$', '$\\cos(2x)$'], correctIndex: 1, hint: '<p>Chain rule: outer = $\\sin(u)$, inner = $u = x^2$.</p>', correctExplanation: 'Outer derivative: $\\cos(x^2)$. Inner derivative: $2x$. Chain rule: $2x\\cos(x^2)$.', wrongExplanations: { 0: 'Missing the inner derivative $2x$. Chain rule is essential here.', 2: 'The outer derivative of $\\sin$ is $\\cos$, not $\\sin$.', 3: '$\\cos(2x)$ is the derivative of $\\sin(2x)$, not $\\sin(x^2)$.' } },
    { difficulty: 'hard', question: '$\\frac{d}{dx}\\left[\\frac{x}{x+1}\\right] = $?', options: ['$\\frac{1}{x+1}$', '$\\frac{1}{(x+1)^2}$', '$\\frac{x}{(x+1)^2}$', '$\\frac{-1}{(x+1)^2}$'], correctIndex: 1, hint: '<p>Quotient rule: $\\frac{f\'g - fg\'}{g^2}$.</p>', correctExplanation: '$f = x, g = x+1. f\' = 1, g\' = 1$. $\\frac{1(x+1) - x(1)}{(x+1)^2} = \\frac{1}{(x+1)^2}$.', wrongExplanations: { 0: 'Denominator should be $(x+1)^2$, not $(x+1)$.', 2: 'Numerator: $(x+1) - x = 1$, not $x$.', 3: 'Numerator is $+1$, not $-1$.' } }
  ,

    {
      question: 'The derivative of $f(x) = x^4 - 3x^2 + 5$ is:',
      type: 'mc',
      options: ['$4x^3 - 6x$', '$4x^3 - 6x + 5$', '$x^5/5 - x^3$', '$4x^4 - 6x^2$'],
      correctIndex: 0,
      solution: { steps: ['Power rule: $d/dx(x^n) = nx^{n-1}$.', '$d/dx(x^4) = 4x^3$.', '$d/dx(-3x^2) = -6x$.', '$d/dx(5) = 0$.', '$f\'(x) = 4x^3 - 6x$.'] }
    },
    {
      question: 'If $f(x) = \\sin(x) \\cdot x^2$, then $f\'(x)$ uses which rule?',
      type: 'mc',
      options: ['Product rule: $f\' = 2x \\sin x + x^2 \\cos x$', 'Chain rule', 'Power rule only', 'Quotient rule'],
      correctIndex: 0,
      solution: { steps: ['$f(x)$ is a product of two functions: $\\sin(x)$ and $x^2$.', 'Product rule: (uv)\' = u\'v + uv\'.', '$f\'(x) = x^2 \\cos x + 2x \\sin x$.'] }
    }
    ],
  freeResponse: [
    { difficulty: 'easy', question: '$\\frac{d}{dx}[x^5] =$?', accept: ['5x^4', '5x4'], placeholder: 'e.g. 2x^7', explanation: 'Power rule: $5x^4$.' },
    { difficulty: 'easy', question: '$\\frac{d}{dx}[7] =$?', accept: [0, '0'], placeholder: 'Enter a number', explanation: 'Derivative of a constant is 0.' },
    { difficulty: 'medium', question: '$\\frac{d}{dx}[3x^2 + 2x - 7] =$?', accept: ['6x+2', '6x + 2'], placeholder: 'e.g. 4x-3', explanation: '$6x + 2$.' },
    { difficulty: 'medium', question: 'The normal line to a curve is perpendicular to the tangent line. What is the slope of the normal line to $y = x^2$ at $x = 3$?', accept: ['-1/6'], placeholder: 'e.g. 7/9', hint: '<p>Perpendicular lines have slopes with the product $-1$.</p>', explanation: 'The tangent has the slope $2x = 6$. The product of the two slopes is $-1$, so the normal line has the slope $-\\frac{1}{6}$.' },
    { difficulty: 'hard', question: '$\\frac{d}{dx}[e^{3x}] =$?', accept: ['3e^(3x)', '3e^{3x}', '3e^3x'], placeholder: 'e.g. 7e^(2x)', explanation: 'Chain rule: $e^{3x} \\cdot 3 = 3e^{3x}$.' },
    { difficulty: 'hard', question: '$\\frac{d}{dx}[\\ln(x^2+1)] =$?', accept: ['2x/(x^2+1)', '2x/(x^2 + 1)'], placeholder: 'e.g. 3/(x^4+2)', explanation: 'Chain rule: $\\frac{1}{x^2+1} \\cdot 2x$.' },
    { difficulty: 'easy', question: 'If $f(x) = 4x^3$, find $f\'(2)$.', accept: [48], placeholder: 'Number', explanation: '$f\'(x) = 12x^2$, so $f\'(2) = 48$.' },
    { difficulty: 'medium', question: 'If $f(x) = (2x + 1)^3$, find $f\'(1)$.', accept: [54], placeholder: 'Number', explanation: 'Chain rule: $3(2x + 1)^2 \\cdot 2 = 6 \\cdot 9 = 54$.' },
    { difficulty: 'medium', question: 'If $f(x) = x^2 e^x$, find $f\'(1)$ to 2 decimals.', accept: [8.15], tolerance: 0.006, placeholder: 'Number', explanation: 'Product rule: $(2x + x^2)e^x$, which is $3e \\approx 8.15$ at $x = 1$.' },
    { difficulty: 'hard', question: 'If $f(x) = \\sqrt{x^2 + 9}$, find $f\'(4)$.', accept: ['4/5', 0.8], placeholder: 'Number', explanation: 'Chain rule: $\\frac{x}{\\sqrt{x^2 + 9}} = \\frac{4}{5}$.' },
    { difficulty: 'medium', question: 'If $f(x) = \\frac{x}{x + 1}$, find $f\'(1)$.', accept: ['1/4', 0.25], placeholder: 'Number', explanation: 'Quotient rule: $\\frac{1}{(x + 1)^2} = \\frac{1}{4}$.' },
    { difficulty: 'hard', question: 'If $f(x) = \\sin^2 x$, find $f\'(\\pi/4)$.', accept: [1], placeholder: 'Number', explanation: 'Chain rule: $2\\sin x\\cos x = \\sin 2x$, and $\\sin(\\pi/2) = 1$.' },
    { difficulty: 'hard', question: 'If $f(x) = x\\ln x$, find $f\'(e)$.', accept: [2], placeholder: 'Number', explanation: 'Product rule: $\\ln x + 1$, which is $2$ at $e$.' },
    { difficulty: 'easy', question: 'At which $x$ is the tangent to $y = x^2 + 5x$ horizontal?', accept: ['-5/2', -2.5], placeholder: 'x', explanation: '$2x + 5 = 0$ gives $x = -\\frac{5}{2}$.' },
    { difficulty: 'medium', question: 'If $f(x) = \\ln(3x)$, find $f\'(6)$.', accept: ['1/6', 0.1667], tolerance: 0.0005, placeholder: 'Fraction or decimal', explanation: '$\\frac{3}{3x} = \\frac{1}{x}$, so $f\'(6) = \\frac{1}{6}$.' },
    { difficulty: 'medium', question: 'If $f(x) = \\cos 2x$, find $f\'(\\pi/4)$.', accept: [-2], placeholder: 'Number', explanation: 'Chain rule: $-2\\sin 2x = -2\\sin(\\pi/2) = -2$.' },
    { difficulty: 'hard', question: 'On the circle $x^2 + y^2 = 25$, find $\\frac{dy}{dx}$ at $(3, 4)$.', accept: ['-3/4', -0.75], placeholder: 'Number', explanation: 'Differentiate implicitly: $2x + 2y\\,y\' = 0$, so $y\' = -\\frac{x}{y}$.' },
    { difficulty: 'easy', question: 'If $f(x) = \\sin x$, find $f\'(0)$.', accept: [1], placeholder: 'Number', explanation: '$f\'(x) = \\cos x$ and $\\cos 0 = 1$.' },
    { difficulty: 'hard', question: 'If $f(x) = e^{x^2}$, find $f\'(1)$ to 2 decimals.', accept: [5.44], tolerance: 0.006, placeholder: 'Number', explanation: 'Chain rule: $2x e^{x^2}$, so $f\'(1) = 2e \\approx 5.44$.' },
    { difficulty: 'easy', question: 'If $f(x) = 6\\sqrt{x}$, find $f\'(9)$.', accept: [1], placeholder: 'Number', explanation: '$f\'(x) = \\frac{3}{\\sqrt{x}}$, so $f\'(9) = 1$.' },
    { difficulty: 'hard', question: '$h(x) = f(g(x))$ with $g(1) = 4$, $g\'(1) = 3$, and $f\'(4) = -2$. Find $h\'(1)$.', accept: [-6], placeholder: 'Number', explanation: '$h\'(1) = f\'(g(1))\\,g\'(1) = (-2)(3) = -6$.' },
    { difficulty: 'easy', question: 'If $f(x) = e^x + 3x$, find $f\'(0)$.', accept: [4], placeholder: 'Number', explanation: '$f\'(x) = e^x + 3$.' },
    { difficulty: 'hard', question: 'If $f(x) = \\tan x$, find $f\'(\\pi/4)$.', accept: [2], placeholder: 'Number', explanation: '$f\'(x) = \\sec^2 x = 1 + \\tan^2 x = 2$.' },
    { difficulty: 'easy', question: 'If $f(x) = \\frac{1}{x}$, find $f\'(2)$.', accept: ['-1/4', -0.25], placeholder: 'Number', explanation: '$f\'(x) = -x^{-2}$.' },
    { difficulty: 'hard', question: 'If $f(x) = x^x$ for $x > 0$, find $f\'(2)$ to 2 decimals.', accept: [6.77], tolerance: 0.006, placeholder: 'Number', explanation: 'Logarithmic differentiation gives $x^x(\\ln x + 1)$, so $f\'(2) = 4(\\ln 2 + 1) \\approx 6.77$.' },
    { difficulty: 'medium', question: 'If $f(x) = (x^2 + 1)(x - 3)$, find $f\'(2)$.', accept: [1], placeholder: 'Number', explanation: 'Product rule: $2x(x - 3) + (x^2 + 1) = -4 + 5 = 1$.' },
    { difficulty: 'hard', question: 'If $f(x) = \\arctan 2x$, find $f\'(1/2)$.', accept: [1], placeholder: 'Number', explanation: '$f\'(x) = \\frac{2}{1 + 4x^2}$, which is $1$ at $\\frac{1}{2}$.' },
    { difficulty: 'medium', question: 'If $f(x) = x^4$, find $f\'\'(1)$.', accept: [12], placeholder: 'Number', explanation: '$f\'\'(x) = 12x^2$.' },
    { difficulty: 'hard', question: '$f(x) = x^3 + 2x$ is increasing and $f(1) = 3$. Find $(f^{-1})\'(3)$.', accept: ['1/5', 0.2], placeholder: 'Number', explanation: 'The inverse rule gives $\\frac{1}{f\'(1)} = \\frac{1}{5}$.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Differentiate $f(x) = x^3 \\cdot e^x$ using the product rule.', steps: [
      { content: 'Identify: $u = x^3$, $v = e^x$.' },
      { content: '$u\' = 3x^2$, $v\' = e^x$.' },
      { content: 'Product rule: $u\'v + uv\' = 3x^2 e^x + x^3 e^x$.' },
      { content: 'Factor: $e^x(3x^2 + x^3) = x^2 e^x(3 + x)$.' }
    ], explanation: 'Product rule: $(uv)\' = u\'v + uv\'$. Factor when possible.' },
    { difficulty: 'hard', question: 'Differentiate $f(x) = \\frac{\\sin x}{x^2}$ using the quotient rule.', steps: [
      { content: '$u = \\sin x$, $v = x^2$. $u\' = \\cos x$, $v\' = 2x$.' },
      { content: 'Quotient rule: $\\frac{u\'v - uv\'}{v^2} = \\frac{\\cos x \\cdot x^2 - \\sin x \\cdot 2x}{x^4}$.' },
      { content: 'Factor numerator: $\\frac{x(x\\cos x - 2\\sin x)}{x^4} = \\frac{x\\cos x - 2\\sin x}{x^3}$.' }
    ], explanation: 'Quotient rule: $(u/v)\' = (u\'v - uv\') / v^2$.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Find the equation of the tangent line to $y = x^3$ at $x = 2$.', parts: [
      { question: 'Find $y(2)$:', accept: [8, '8'], placeholder: 'y(2) = ?', explanation: '$2^3 = 8$.' },
      { question: 'Find $y\'(x)$:', accept: ['3x^2', '3x2'], placeholder: 'y\' = ?', explanation: 'Power rule: $3x^2$.' },
      { question: 'Find the slope at $x = 2$:', accept: [12, '12'], placeholder: 'slope = ?', explanation: '$3(2)^2 = 12$.' },
      { question: 'Write the tangent line: $y - 8 = 12(x - 2)$. Simplify:', accept: ['y=12x-16', 'y = 12x - 16'], placeholder: 'y = ?', explanation: '$y = 12x - 24 + 8 = 12x - 16$.' },
    { difficulty: 'medium', question: 'Use Riemann sums on $f(x) = x^2$, $[0,2]$, $n=2$ (right endpoints).', parts: [
      { question: '$\\Delta x =$?', accept: [1, '1'], placeholder: 'Width', explanation: '$\\Delta x = (2-0)/2 = 1$.' },
      { question: 'Sum: $f(1)\\cdot 1 + f(2)\\cdot 1 =$?', accept: [5, '5'], placeholder: 'Sum', explanation: '$1 + 4 = 5$.' }
    ], completionMessage: 'Riemann sum approximates $\\int_a^b f$. Exact value is $8/3 \\approx 2.67$.' }
    ], completionMessage: 'Tangent line at $(a, f(a))$: $y - f(a) = f\'(a)(x - a)$.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each rule to its formula:', pairs: [
      { left: 'Power rule', right: '$\\frac{d}{dx}[x^n] = nx^{n-1}$' },
      { left: 'Product rule', right: '$(fg)\' = f\'g + fg\'$' },
      { left: 'Chain rule', right: '$[f(g(x))]\' = f\'(g(x)) \\cdot g\'(x)$' },
      { left: 'Quotient rule', right: '$(f/g)\' = \\frac{f\'g - fg\'}{g^2}$' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Power rule:', expression: '$\\frac{d}{dx}[x^n] =$ {{0}} $\\cdot x^{n-1}$', blanks: [ { accept: ['n'], size: 3 } ], explanation: 'Bring down the exponent.' },
    { difficulty: 'medium', context: 'Chain rule:', expression: '$\\frac{d}{dx}[f(g(x))] = f\'($ {{0}} $) \\cdot$ {{1}}', blanks: [ { accept: ['g(x)'], size: 6 }, { accept: ["g'(x)"], size: 6 } ], explanation: 'Derivative of outside at inside, times derivative of inside.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4> Derivative Strategy</h4>
    <ol><li><strong>Identify the structure:</strong> Is it a sum, product, quotient, or composition?</li>
    <li><strong>Apply the matching rule:</strong> Sum → term by term. Product → $f'g + fg'$. Quotient → $\\frac{f'g-fg'}{g^2}$. Composition → chain rule.</li>
    <li><strong>Chain rule:</strong> "Derivative of the outside times derivative of the inside."</li></ol></div>` }
},

/* TOPIC 6.3: Applications of Derivatives */
{
  id: 'derivative-applications',
  title: 'Applications of Derivatives',
  description: 'Using derivatives to find extrema, sketch curves, and solve optimization problems.',
  prereqRecap: [
    { term: 'Derivative', definition: '$f\'(x)$ = instantaneous rate of change = slope of tangent line (Topic 6.2).' },
    { term: 'Critical Point', definition: 'A value $c$ where $f\'(c) = 0$ or $f\'(c)$ is undefined.' },
    { term: 'Interval', definition: 'A connected subset of $\\mathbb{R}$: $(a,b)$, $[a,b]$, etc..' }
  ],
  whyExists: { html: `
    <p><strong>Applications of derivatives.</strong> Derivatives solve optimization problems such as maximizing volume or profit and determining the peak height of a projectile. The sign of $f'(x)$ determines the intervals where $f$ increases or decreases and locates candidate extrema.</p>
  ` },
  formalDefinitions: [
      { term: 'Critical Point', symbol: '', definition: 'A value $c$ in the domain of $f$ where $f\\prime(c) = 0$ or $f\\prime(c)$ does not exist. Local extrema can only occur at critical points (Fermat\'s Theorem).' },
      { term: 'Mean Value Theorem', symbol: '', definition: 'If $f$ is continuous on $[a,b]$ and differentiable on $(a,b)$, then there exists $c \\in (a,b)$ such that $f\\prime(c) = \\frac{f(b) - f(a)}{b - a}$. The average rate of change equals the instantaneous rate somewhere.' },
      { term: 'Concavity', symbol: '', definition: '$f$ is concave up on an interval if $f\\prime\\prime > 0$ (tangent lines lie below the graph). Concave down if $f\\prime\\prime < 0$. Inflection point: where concavity changes.' }
    ],
    concept: { html: `
    <div class="callout callout-key"><h4>Mean Value Theorem (MVT)</h4>
    <p>If $f$ is continuous on $[a,b]$ and differentiable on $(a,b)$, then $\\exists c \\in (a,b)$ such that:</p>
    <div class="math-block">$$f'(c) = \\frac{f(b) - f(a)}{b - a}$$</div>
    <p>Geometrically, there is a point $c \\in (a,b)$ where the tangent line is parallel to the secant line joining $(a, f(a))$ and $(b, f(b))$. The Mean Value Theorem provides the proof of the First Derivative Test.</p>
    <p>Special case (Rolle's Theorem): if $f(a) = f(b)$, then $\\exists c$ with $f'(c) = 0$.</p></div>

    <div class="callout callout-key"><h4>L'H\u00f4pital's Rule</h4>
    <p>If $\\lim_{x \\to a} \\frac{f(x)}{g(x)}$ yields $\\frac{0}{0}$ or $\\frac{\\infty}{\\infty}$, then:</p>
    <div class="math-block">$$\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f'(x)}{g'(x)}$$</div>
    <p>provided the right side exists. Can be applied repeatedly. Also works for $x \\to \\pm\\infty$.</p>
    <p>Example: $\\lim_{x \\to 0}\\frac{\\sin x}{x} = \\lim_{x \\to 0}\\frac{\\cos x}{1} = 1$.</p></div>

    <div class="callout callout-key"><h4>Extreme Value Theorem</h4>
    <p>If $f$ is continuous on a closed interval $[a,b]$, then $f$ attains both an absolute maximum and an absolute minimum on $[a,b]$.</p>
    <p>To find them, evaluate $f$ at all critical points in $(a,b)$ and at both endpoints $a$ and $b$. The largest resulting value is the absolute maximum, and the smallest is the absolute minimum.</p></div>

    <div class="callout callout-key"><h4>First Derivative Test</h4>
    <ul>
      <li>$f'(x) \\gt 0$ on an interval: $f$ is <strong>increasing</strong> there.</li>
      <li>$f'(x) \\lt 0$ on an interval: $f$ is <strong>decreasing</strong> there.</li>
      <li>$f$ continuous at $c$ and $f'$ changes from $+$ to $-$ at $c$: <strong>local maximum</strong>.</li>
      <li>$f$ continuous at $c$ and $f'$ changes from $-$ to $+$ at $c$: <strong>local minimum</strong>.</li>
    </ul></div>

    <div class="callout callout-key"><h4>Second Derivative Test</h4>
    <p>At a critical point $c$ (where $f'(c) = 0$):</p>
    <ul>
      <li>$f''(c) \\gt 0$: concave up, <strong>local minimum</strong>.</li>
      <li>$f''(c) \\lt 0$: concave down, <strong>local maximum</strong>.</li>
      <li>$f''(c) = 0$: test is inconclusive (use first derivative test instead).</li>
    </ul>
    ${WHY('Concavity and local extrema', '<p>When $f\'\'(c) \\gt 0$, the first derivative $f\'$ is increasing near $c$. Because $f\'(c) = 0$, $f\'$ changes from negative to positive at $c$, so $f$ has a local minimum there. When $f\'\'(c) \\lt 0$, $f\'$ decreases through zero from positive to negative, giving a local maximum.</p>')}</div>

    <div class="callout callout-key"><h4>Curve Sketching Procedure</h4>
    <ol>
      <li><strong>Domain</strong>: where is $f$ defined?</li>
      <li><strong>Intercepts</strong>: $y$-intercept ($x=0$), $x$-intercepts ($f(x)=0$).</li>
      <li><strong>Symmetry</strong>: even ($f(-x)=f(x)$), odd ($f(-x)=-f(x)$)?</li>
      <li><strong>Asymptotes</strong>: vertical and horizontal.</li>
      <li><strong>Increasing/Decreasing</strong>: sign chart of $f'$.</li>
      <li><strong>Local extrema</strong>: critical points + first/second derivative test.</li>
      <li><strong>Concavity</strong>: sign chart of $f''$. Inflection points where $f''$ changes sign.</li>
    </ol></div>

    <div class="callout callout-key"><h4>Related Rates Strategy</h4>
    <ol>
      <li>Draw a diagram. Label all quantities that change with time as functions of $t$.</li>
      <li>Write an equation relating the variables (geometric, physical, etc.).</li>
      <li>Differentiate both sides with respect to $t$ (implicit differentiation).</li>
      <li>Substitute known values and solve for the unknown rate.</li>
    </ol>
    <p>Example: A ladder 10 ft long leans against a wall. Base slides away at 2 ft/s. How fast does the top slide down when base is 6 ft out? $x^2 + y^2 = 100$. Differentiating: $2x\\frac{dx}{dt} + 2y\\frac{dy}{dt} = 0$. At $x=6$: $y=8$. $\\frac{dy}{dt} = -\\frac{6}{8}(2) = -1.5$ ft/s.</p></div>

    <div class="callout callout-key"><h4>Optimization Strategy</h4>
    <ol>
      <li>Identify the quantity to maximize/minimize. Write it as a function of one variable.</li>
      <li>Find the domain (physical constraints).</li>
      <li>Take the derivative, set = 0, solve for critical points.</li>
      <li>Check endpoints and critical points. The largest/smallest value is the answer.</li>
    </ol></div>
  ` },
  definition: { html: `<p><strong>Local Maximum:</strong> $f(c) \\geq f(x)$ for all $x$ in some open interval around $c$. <strong>Global Maximum:</strong> $f(c) \\geq f(x)$ for every $x$ in the domain of $f$.</p>` },
  examples: [{
    title: 'Finding Extrema',
    problem: 'Find the local extrema of $f(x) = x^3 - 3x + 2$.',
    steps: [
      { title: 'Differentiate', content: '$f\'(x) = 3x^2 - 3$.', why: 'Power rule on each term.' },
      { title: 'Find critical points', content: '$3x^2 - 3 = 0 \\Rightarrow x^2 = 1 \\Rightarrow x = \\pm 1$.', why: 'Set derivative = 0 and solve.' },
      { title: 'Second derivative test', content: '$f\'\'(x) = 6x$. $f\'\'(-1) = -6 \\lt 0$: local max at $x = -1$. $f\'\'(1) = 6 \\gt 0$: local min at $x = 1$.', why: 'Negative second derivative = concave down = max. Positive = concave up = min.' },
      { title: 'Values', content: '$f(-1) = -1 + 3 + 2 = 4$ (local max). $f(1) = 1 - 3 + 2 = 0$ (local min).', why: 'Substitute critical points into the original function.' }
    ]
  },
  {
    title: 'Related Rates: Expanding Circle',
    problem: 'A stone is dropped in a pond, creating a circular ripple. The radius expands at 3 ft/s. How fast is the area increasing when $r = 10$ ft?',
    steps: [
      { title: 'Write the relationship', content: '$A = \\pi r^2$.', why: 'Area of a circle relates to radius.' },
      { title: 'Differentiate with respect to $t$', content: '$\\frac{dA}{dt} = 2\\pi r \\cdot \\frac{dr}{dt}$.', why: 'Chain rule: $r$ is a function of time. Both sides are differentiated with respect to $t$.' },
      { title: 'Substitute known values', content: '$\\frac{dA}{dt} = 2\\pi(10)(3) = 60\\pi \\approx 188.5$ square feet per second.', why: '$r = 10$ and $\\frac{dr}{dt} = 3$.' }
    ]
  },
  {
    title: 'Optimization: Open-Top Box',
    problem: 'A sheet of cardboard is 20 cm by 20 cm. Cut equal squares from corners and fold up to make an open-top box. What cut size $x$ maximizes volume?',
    steps: [
      { title: 'Express volume', content: 'Base: $(20-2x)$ by $(20-2x)$. Height: $x$. $V = x(20-2x)^2$.', why: 'Each side loses $2x$ from the cut squares. The cut depth becomes the height.' },
      { title: 'Expand and differentiate', content: '$V = x(400 - 80x + 4x^2) = 4x^3 - 80x^2 + 400x$. $\\frac{dV}{dx} = 12x^2 - 160x + 400$.', why: 'Polynomial multiplication, then power rule.' },
      { title: 'Set derivative = 0', content: '$12x^2 - 160x + 400 = 0$. $3x^2 - 40x + 100 = 0$. Quadratic formula: $x = \\frac{40 \\pm \\sqrt{1600-1200}}{6} = \\frac{40 \\pm 20}{6}$. $x = 10$ or $x = 10/3$.', why: 'Divide by 4, then use the quadratic formula.' },
      { title: 'Choose valid solution', content: '$x = 10$ makes base width $= 0$ (no box). So $x = 10/3 \\approx 3.33$ cm.', why: 'Physical constraint: $0 < x \\lt 10$. Only $x = 10/3$ gives a real box.' },
      { title: 'Max volume', content: '$V = \\frac{10}{3}(20 - \\frac{20}{3})^2 = \\frac{10}{3} \\cdot (\\frac{40}{3})^2 = \\frac{10 \\cdot 1600}{27} \\approx 592.6$ cubic centimeters.', why: 'Substitute $x = 10/3$ into the volume formula.' }
    ]
  }],
  flashCards: [
      { type: 'why', front: 'Why does the derivative equal zero at a maximum or minimum?', back: 'At a peak, the function stops increasing and starts decreasing. The slope (derivative) transitions from positive to negative, passing through zero. Same logic for minima (negative to positive).' },
      { type: 'how', front: 'How do you find absolute extrema on a closed interval?', back: 'Three steps: (1) find critical points where the first derivative equals 0 or is undefined, (2) evaluate f at critical points and endpoints, (3) the largest value is the absolute max, smallest is the absolute min.' },
      { type: 'how', front: 'How does the second derivative test work?', back: 'At a critical point c: second derivative positive means concave up (valley) = local min. Second derivative negative means concave down (hill) = local max. Second derivative equal to 0 is inconclusive.' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'If $f\'(x) \\gt 0$ on $(a, b)$, then $f$ is:', options: ['Decreasing', 'Increasing', 'Constant', 'Concave up'], correctIndex: 1, hint: '<p>Positive derivative means positive slope.</p>', correctExplanation: 'Positive derivative → function is increasing on that interval.', wrongExplanations: { 0: 'Negative derivative means decreasing. Positive means increasing.', 2: 'Constant requires $f\'(x) = 0$, not $ \\gt 0$.', 3: 'Concavity depends on the sign of the second derivative $f\'\'(x)$; the first derivative determines monotonicity.' } },
    { difficulty: 'easy', question: 'Critical points of $f(x) = x^2 - 4x$:', options: ['$x = 0$', '$x = 2$', '$x = 4$', '$x = -2$'], correctIndex: 1, hint: '<p>Set $f\'(x) = 0$.</p>', correctExplanation: '$f\'(x) = 2x - 4 = 0 \\Rightarrow x = 2$.', wrongExplanations: { 0: '$f\'(0) = -4 \\neq 0$.', 2: '$f\'(4) = 4 \\neq 0$.', 3: '$f\'(-2) = -8 \\neq 0$.' } },
    { difficulty: 'medium', question: '$f(x) = x^3 - 12x$ has a local minimum at:', options: ['$x = 0$', '$x = 2$', '$x = -2$', '$x = 12$'], correctIndex: 1, hint: '<p>$f\'(x) = 3x^2 - 12 = 0$. Then use second derivative test.</p>', correctExplanation: '$3x^2 = 12 \\Rightarrow x = \\pm 2$. $f\'\'(x) = 6x$. $f\'\'(2) = 12 \\gt 0$: local min at $x = 2$.', wrongExplanations: { 0: '$x = 0$: $f\'(0) = -12 \\neq 0$. Not a critical point.', 2: 'At $x = -2$, $f\'\'(-2) = -12 \\lt 0$, which indicates a local maximum.', 3: '$x = 12$ is not a critical point.' } },
    { difficulty: 'medium', question: 'An inflection point is where:', options: ['$f\'(x) = 0$', '$f\'\'(x) = 0$ and concavity changes', '$f(x) = 0$', '$f\'\'(x) \\gt 0$'], correctIndex: 1, hint: '<p>Inflection = change in concavity.</p>', correctExplanation: 'An inflection point occurs where the concavity changes sign, so $f\'\'(x)$ changes sign across the point (typically where $f\'\'(x) = 0$ or is undefined).', wrongExplanations: { 0: '$f\'(x) = 0$ gives critical points, not inflection points.', 2: '$f(x) = 0$ gives zeros/roots, unrelated to inflection.', 3: '$f\'\' > 0$ means concave up, not an inflection point.' } },
    { difficulty: 'hard', question: 'Find the absolute maximum of $f(x) = x^2$ on $[-1, 3]$:', options: ['$1$', '$9$', '$0$', '$3$'], correctIndex: 1, hint: '<p>Evaluate the function at every critical point in the interval and at both endpoints.</p>', correctExplanation: '$f\'(x) = 2x = 0 \\Rightarrow x = 0$. Evaluate: $f(-1) = 1$, $f(0) = 0$, $f(3) = 9$. Maximum = 9 at $x = 3$.', wrongExplanations: { 0: 'That is $f(-1) = 1$. But $f(3) = 9 \\gt 1$.', 2: 'That is the local (and global) minimum inside the interval.', 3: 'The maximum is attained at $x = 3$, and the maximum value itself is $f(3) = 9$.' } },
    { difficulty: 'hard', question: 'A box with square base and no top has volume 32 cm³. Minimize surface area. Base side $x$, height $h$. Which equation relates them?', options: ['$x^2 + h = 32$', '$x^2 h = 32$', '$2x + h = 32$', '$xh^2 = 32$'], correctIndex: 1, hint: '<p>Volume of a box with square base: $V = x^2 \\cdot h$.</p>', correctExplanation: 'Volume = base area times height = $x^2 \\cdot h = 32$. This is the constraint.', wrongExplanations: { 0: 'This would be a dimension sum, not a volume formula.', 2: 'This is a perimeter-like constraint, not volume.', 3: 'Volume is $x^2 h$, not $xh^2$. The base is square ($x \\times x$).' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'Find the critical point of $f(x) = x^2 - 6x$. $x =$?', accept: [3, '3'], placeholder: 'x = ?', explanation: '$f\'(x) = 2x - 6 = 0 \\Rightarrow x = 3$.' },
    { difficulty: 'easy', question: 'If $f\'(x) \\gt 0$ on an interval, the function is {{?}}:', accept: ['increasing'], placeholder: 'increasing or decreasing', explanation: 'Positive derivative = increasing.' },
    { difficulty: 'medium', question: 'Is $x = 3$ a local min or max for $f(x) = x^2 - 6x$?', accept: ['min', 'minimum', 'local min'], placeholder: 'min or max', explanation: '$f\'\'(x) = 2 \\gt 0$, concave up, so local minimum.' },
    { difficulty: 'medium', question: 'At which $x$ does $f(x) = x^3 - 12x + 5$ have its local minimum?', accept: [2], placeholder: 'Number', hint: '<p>Set the derivative to zero, then test which point is the minimum.</p>', explanation: '$f\'(x) = 3x^2 - 12 = 0$ at $x = \\pm 2$. The sign of $f\'$ goes from minus to plus at $x = 2$.' },
    { difficulty: 'hard', question: 'Find the absolute max of $f(x) = -x^2 + 4x$ on $[0, 5]$:', accept: [4, '4'], placeholder: 'Max value', explanation: '$f\'(x) = -2x + 4 = 0 \\Rightarrow x = 2$. $f(0)=0, f(2)=4, f(5)=-5$. Max = 4.' },
    { difficulty: 'easy', question: 'A farmer has 100 m of fence for a rectangular pen. If one side is $x$ meters long, the other is $50 - x$, and the area is $A = x(50 - x)$. Which $x$ gives the largest area?', accept: [25], placeholder: 'Number', hint: '<p>The area is largest where its derivative is zero.</p>', explanation: '$A\' = 50 - 2x$ is zero at $x = 50 / 2 = 25$. The pen is then a square with the area $25 \\cdot 25 = 625$ m².' },
    { difficulty: 'hard', question: 'A right triangle has legs of 8 cm and 6 cm. A rectangle fits inside it with two of its sides along the legs. What is the largest area it can have, in square centimeters?', accept: [12], placeholder: 'Number', hint: '<p>Write the area with one side of the rectangle as the variable.</p>', explanation: 'With width $w$ along the leg of 8 cm, the height is $6(1 - w/8)$, so $A(w) = 6w(1 - w/8)$. Then $A\'(w) = 6(1 - 2w/8) = 0$ at $w = 4$, where the height is 3. The area is $4 \\cdot 3 = 12$.' },
    { difficulty: 'hard', question: 'A drug level is $C(t) = \\frac{12t}{t^2 + 9}$ mg/L, $t$ hours after a dose. After how many hours is the level highest?', accept: [3], placeholder: 'Number', hint: '<p>Differentiate with the quotient rule and set the numerator to zero.</p>', explanation: '$C\'(t) = \\frac{12(9 - t^2)}{(t^2 + 9)^2}$. It is zero at $t = 3$ hours, where it changes from plus to minus.' },
    { difficulty: 'medium', question: 'A workshop earns a profit of $P(x) = -x^2 + 40x - 150$ dollars when it makes $x$ items. How many items give the largest profit?', accept: [20], placeholder: 'Number', hint: '<p>The largest profit comes where the derivative is zero.</p>', explanation: '$P\'(x) = -2x + 40 = 0$ gives $x = 20$. $P\'$ changes from plus to minus there.' },
    { difficulty: 'easy', question: 'A particle is at position $s(t) = t^2 - 8t + 7$ meters after $t$ seconds. At what time, in seconds, is it at rest?', accept: [4], placeholder: 'Number', hint: '<p>At rest, the velocity is zero.</p>', explanation: 'The velocity is $s\'(t) = 2t - 8$. It is zero at $t = 4$ seconds.' },
    { difficulty: 'hard', question: 'What is the largest value of $f(x) = x\\sqrt{16 - x^2}$ for $0 \\le x \\le 4$?', accept: [8], placeholder: 'Number', hint: '<p>Differentiate with the product rule, or maximize the square of the function.</p>', explanation: '$f\'(x) = \\frac{16 - 2x^2}{\\sqrt{16 - x^2}}$ is zero at $x^2 = 8$. There both factors equal $\\sqrt{8}$, so the largest value is $8$.' },
    { difficulty: 'medium', question: 'Find the $y$-intercept of the tangent line to $y = x^2$ at $x = 3$. Enter the $y$-value.', accept: [-9], placeholder: 'Number', hint: '<p>Find the slope and the point, then write the line.</p>', explanation: 'The line is $y = 9 + 6(x - 3)$. At $x = 0$ this gives $y = 9 - 6 \\cdot 3 = -9$.' },
    { difficulty: 'easy', question: 'A function has the derivative $f\'(x) = 3x - 12$. At which $x$ can $f$ have a local maximum or minimum?', accept: [4], placeholder: 'Number', hint: '<p>A local extremum needs a zero derivative where the sign changes.</p>', explanation: '$f\'(x) = 0$ means $3x - 12 = 0$, so $x = 4$. The sign of $f\'$ changes there.' },
    { difficulty: 'hard', question: 'A rectangle stands inside a semicircle of radius 6 cm, with one side on the diameter. What is the largest area it can have, in square centimeters?', accept: [36], placeholder: 'Number', hint: '<p>Let x be half of the base, so the height follows from the circle.</p>', explanation: 'With half-base $u$, the area is $A(u) = 2u\\sqrt{36 - u^2}$. $A\'(u) = 0$ at $u^2 = \\frac{36}{2}$, and then $A = 36$.' },
    { difficulty: 'medium', question: 'Two positive numbers have the sum 14. What is the smallest value that the sum of their squares can take?', accept: [98], placeholder: 'Number', hint: '<p>Write the second number with the first, then minimize the sum of the squares.</p>', explanation: 'The sum of the squares is $S(x) = x^2 + (14 - x)^2$, and $S\'(x) = 2x - 2(14 - x) = 0$ at $x = 7$. So the smallest value is $2 \\cdot 7^2 = 98$.' },
    { difficulty: 'medium', question: 'At a speed of $v$ km/h, a truck costs $C(v) = \\frac{v}{4} + \\frac{900}{v}$ cents per kilometer. Which speed, in km/h, is cheapest?', accept: [60], placeholder: 'Number', hint: '<p>Differentiate the cost with respect to the speed.</p>', explanation: '$C\'(v) = \\frac{1}{4} - \\frac{900}{v^2} = 0$ gives $v^2 = 3600$, so $v = 60$ km/h.' },
    { difficulty: 'hard', question: 'For which number $k$ does $f(x) = x^3 + kx^2$ have a local minimum at $x = 4$?', accept: ['-6'], placeholder: 'Number', hint: '<p>The derivative must be zero at the given point.</p>', explanation: '$f\'(x) = 3x^2 + 2kx$, so $f\'(4) = 48 + 8k = 0$ and $k = -6$. Then $f\'\'(4) \\gt 0$, so it is a minimum.' },
    { difficulty: 'easy', question: 'The function $f(x) = x^2 - 10x + 3$ decreases for all $x$ less than which number?', accept: [5], placeholder: 'Number', hint: '<p>The function decreases where its derivative is negative.</p>', explanation: '$f\'(x) = 2x - 10$ is negative exactly when $x \\lt 5$.' },
    { difficulty: 'hard', question: 'A farmer has 120 m of fence for two equal rectangular pens side by side with one shared wall. How long should the shared wall be, in meters, so that the total area is largest?', accept: [20], placeholder: 'Number', hint: '<p>Write the total area with the shared length as the variable.</p>', explanation: 'With shared length $h$ and total width $W$, the fence is $2W + 3h = 120$. The area is $A(h) = h(120 - 3h)/2$, and $A\'(h) = 0$ gives $h = \\frac{120}{6} = 20$ meters.' },
    { difficulty: 'easy', question: 'A stone falls from a height of 80 meters. Its height after $t$ seconds is $h(t) = 80 - 5t^2$ meters. What is its speed after 3 seconds, in m/s?', accept: [30], placeholder: 'Number', hint: '<p>Speed is the size of the derivative of the height.</p>', explanation: 'The velocity is $h\'(t) = -10t$. At $t = 3$ its size is $10 \\cdot 3 = 30$ m/s.' },
    { difficulty: 'hard', question: 'Two positive numbers $x$ and $y$ have $x + y = 12$. Which $y$ makes $xy^2$ as large as possible?', accept: [8], placeholder: 'Number', hint: '<p>Replace x by an expression in y, then differentiate.</p>', explanation: 'Put $x = 12 - y$. Then $P(y) = (12 - y)y^2$ and $P\'(y) = 24y - 3y^2 = 0$ gives $y = 8$.' },
    { difficulty: 'easy', question: 'A function has the second derivative $f\'\'(x) = 2x - 10$. At which $x$ does its graph have an inflection point?', accept: [5], placeholder: 'Number', hint: '<p>An inflection point needs the second derivative to change sign.</p>', explanation: '$f\'\'(x) = 0$ means $2x - 10 = 0$, so $x = 5$. The sign of $f\'\'$ changes there.' },
    { difficulty: 'hard', question: 'For which number $k$ does $f(x) = x^2 + \\frac{k}{x}$ have a critical point at $x = 2$?', accept: [16], placeholder: 'Number', hint: '<p>The derivative must be zero at the given point.</p>', explanation: '$f\'(x) = 2x - \\frac{k}{x^2}$. At $x = 2$ this gives $4 - \\frac{k}{4} = 0$, so $k = 2 \\cdot 2^3 = 16$.' },
    { difficulty: 'easy', question: 'A differentiable function $f$ on $[0, 6]$ has critical points only at $x = 2$ and $x = 5$. Its values are $f(0) = 4$, $f(2) = 11$, $f(5) = -1$, and $f(6) = 8$. What is the absolute maximum value of $f$ on $[0, 6]$?', accept: [11], placeholder: 'Number', hint: '<p>Compare the values at all critical points and both endpoints.</p>', explanation: 'On a closed interval the maximum lies at an endpoint or a critical point. The largest of $4$, $11$, $-1$, and $8$ is $11$.' },
    { difficulty: 'hard', question: 'A beam is cut from a round log of diameter 30 cm. Its strength is proportional to $wd^2$, where $w$ is its width and $d$ is its depth, and $w^2 + d^2 = 900$. Which width, in cm, gives the strongest beam? Give 2 decimals.', accept: [17.32], tolerance: 0.006, placeholder: 'Number', hint: '<p>Use the circle equation to write the strength with the width alone.</p>', explanation: 'The strength is $S(w) = w(900 - w^2)$, and $S\'(w) = 900 - 3w^2 = 0$ gives $w = \\frac{30}{\\sqrt{3}} \\approx 17.32$ cm.' },
    { difficulty: 'easy', question: 'A function has the derivative $f\'(x) = x^2 - 7x + 10$. What is the smaller critical number of $f$?', accept: [2], placeholder: 'Number', hint: '<p>Critical numbers are the zeros of the derivative.</p>', explanation: 'Factor: $f\'(x) = (x - 2)(x - 5)$. The zeros are $2$ and $5$, and the smaller one is $2$.' },
    { difficulty: 'hard', question: 'At a price of 20 dollars a ticket, a train has 160 passengers. Each extra dollar of price loses 4 passengers. Which ticket price, in dollars, gives the largest income?', accept: [30], placeholder: 'Number', hint: '<p>Write the income with the price increase as the variable.</p>', explanation: 'With $u$ extra dollars the income is $R(u) = (20 + u)(160 - 4u)$. Then $R\'(u) = 80 - 8u = 0$ gives $u = 10$, so the price is $20 + 10 = 30$ dollars.' },
    { difficulty: 'medium', question: 'The function $f(x) = x^3 - 12x^2$ decreases for $0 \\lt x \\lt b$ and increases for $x \\gt b$. What is $b$?', accept: [8], placeholder: 'Number', hint: '<p>Find where the derivative returns to zero.</p>', explanation: '$f\'(x) = 3x^2 - 24x = 3x(x - 8)$, which is negative between 0 and 8. So $b = 8$.' },
    { difficulty: 'hard', question: 'What is the largest vertical distance between the line $y = 6x$ and the curve $y = x^2$ for $0 \\le x \\le 6$?', accept: [9], placeholder: 'Number', hint: '<p>Maximize the difference of the two heights.</p>', explanation: 'The distance is $D(x) = 6x - x^2$, and $D\'(x) = 6 - 2x = 0$ at $x = 3$. So $D = 6 \\cdot 3 - 3^2 = 9$.' },
    { difficulty: 'medium', question: 'A particle is at position $s(t) = t^3 - 6t^2 + 9t$ meters at time $t \\ge 0$ seconds. At what time, in seconds, is its velocity zero for the second time?', accept: [3], placeholder: 'Number', hint: '<p>The velocity is the derivative of the position.</p>', explanation: '$s\'(t) = 3t^2 - 12t + 9 = 3(t - 1)(t - 3)$. The second zero is $t = 3$ seconds.' },
    { difficulty: 'hard', question: 'An outbreak has $N(t) = 12t^2 - t^3$ cases after $t$ days, for $0 \\le t \\le 8$. After how many days is the number of cases growing fastest?', accept: [4], placeholder: 'Number', hint: '<p>Growth is fastest where the derivative of N is largest.</p>', explanation: 'The growth rate is $N\'(t) = 24t - 3t^2$. Its derivative $24 - 6t$ is zero at $t = 4$ days.' }
  ],
  stepBuilder: [
    { difficulty: 'hard', question: 'Optimization: Maximize the area of a rectangle inscribed in the semicircle $y = \\sqrt{4-x^2}$.', steps: [
      { content: 'Rectangle has corners at $(\\pm x, 0)$ and $(\\pm x, \\sqrt{4-x^2})$.' },
      { content: 'Area $A = 2x \\cdot \\sqrt{4-x^2}$ (base = $2x$, height = $\\sqrt{4-x^2}$).' },
      { content: '$A\' = 2\\sqrt{4-x^2} + 2x \\cdot \\frac{-x}{\\sqrt{4-x^2}} = \\frac{2(4-x^2) - 2x^2}{\\sqrt{4-x^2}} = \\frac{8-4x^2}{\\sqrt{4-x^2}}$.' },
      { content: 'Set numerator = 0: $8 - 4x^2 = 0 \\Rightarrow x = \\sqrt{2}$.' },
      { content: 'Max area: $A = 2\\sqrt{2} \\cdot \\sqrt{2} = 4$.' },
    { difficulty: 'medium', question: 'Evaluate $\\frac{d}{dx}\\int_0^x t^2\\,dt$.', steps: [
      { content: 'FTC Part 1: $\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x)$.' },
      { content: 'Here $f(t) = t^2$.' },
      { content: 'So $\\frac{d}{dx}\\int_0^x t^2\\,dt = x^2$.' }
    ], explanation: 'FTC1: the derivative of the integral of $f$ from $a$ to $x$ is $f(x)$.' }
    ], explanation: 'Optimization requires: (1) express quantity in one variable, (2) differentiate, (3) set = 0, (4) verify.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Complete curve sketch of $f(x) = x^3 - 3x + 2$.', parts: [
      { question: 'Find $f\'(x)$:', accept: ['3x^2-3', '3x^2 - 3'], placeholder: 'f\'(x) = ?', explanation: '$3x^2 - 3$.' },
      { question: 'Find critical points:', accept: ['1, -1', '-1, 1', '-1,1', '1,-1'], placeholder: 'List x-values', explanation: '$3x^2 = 3 \\Rightarrow x = \\pm 1$.' },
      { question: 'Classify $x = -1$ (local min or max):', accept: ['max', 'local max', 'maximum'], placeholder: 'min or max', explanation: '$f\'\'(-1) = -6 \\lt 0$: concave down = local max.' },
      { question: 'Classify $x = 1$:', accept: ['min', 'local min', 'minimum'], placeholder: 'min or max', explanation: '$f\'\'(1) = 6 \\gt 0$: concave up = local min.' }
    ], completionMessage: 'Curve sketching combines first and second derivative tests to fully characterize a function.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4> Optimization Strategy</h4>
    <ol><li><strong>Draw a picture.</strong> Label variables.</li>
    <li><strong>Write the objective function</strong> (what to maximize/minimize).</li>
    <li><strong>Write the constraint</strong> and use it to eliminate one variable.</li>
    <li><strong>Differentiate, set = 0, solve.</strong></li>
    <li><strong>Verify</strong> with second derivative test or endpoint comparison.</li></ol></div>` }
},

/* TOPIC 6.4: Integration : Antiderivatives & FTC */
{
  id: 'integration-ftc',
  title: 'Integration: Antiderivatives & the Fundamental Theorem',
  description: 'Antiderivatives, definite integrals, signed area, accumulation, and the Fundamental Theorem of Calculus.',
  prereqRecap: [
    { term: 'Derivative', definition: '$f\'(x)$ = instantaneous rate of change (Topic 6.2).' },
    { term: 'Antiderivative', definition: '$F$ is an antiderivative of $f$ if $F\' = f$. Example: $F(x) = x^3$ is an antiderivative of $f(x) = 3x^2$.' },
    { term: 'Area', definition: 'The measure of a region in the plane. For rectangles: $A = \\text{length} \\times \\text{width}$.' }
  ],
  whyExists: { html: `
    <p><strong>Accumulation and total change.</strong> Integration computes total accumulated change from a rate of change. Integrating velocity over a time interval yields displacement, and integrating a production rate yields total output.</p>
    ${WHY('Fundamental Theorem of Calculus', '<p>The <strong>Fundamental Theorem of Calculus</strong> states that if $f$ is continuous on $[a,b]$ and $F\' = f$ on $[a,b]$, then $\\int_a^b f(x)\\,dx = F(b) - F(a)$. This identity evaluates a definite integral directly from any antiderivative $F$, avoiding direct evaluation of Riemann sum limits.</p>')}
  ` },
  formalDefinitions: [
      { term: 'Definite Integral', symbol: '$\\int_a^b f(x)\\,dx$', definition: 'The signed area between the graph of $f$ and the $x$-axis from $x=a$ to $x=b$. Defined as the limit of Riemann sums: $\\lim_{n\\to\\infty} \\sum_{i=1}^n f(x_i^*)\\Delta x$.' },
      { term: 'Antiderivative', symbol: '$F\\prime(x) = f(x)$', definition: 'A function $F$ whose derivative is $f$. Not unique: if $F$ is an antiderivative, so is $F + C$ for any constant $C$.' },
      { term: 'Fundamental Theorem of Calculus', symbol: '', definition: 'Let $f$ be continuous on $[a,b]$. Part 1: $\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x)$. Part 2: $\\int_a^b f(x)\\,dx = F(b) - F(a)$ where $F\\prime = f$ on all of $[a,b]$. Links differentiation and integration as inverse operations.' }
    ],
    background: {
      title: 'The Fundamental Theorem of Calculus',
      content: '<p>The <strong>Fundamental Theorem of Calculus</strong> (FTC) establishes that differentiation and integration are inverse operations.</p><p><strong>Part 1:</strong> If $f$ is continuous on $[a,b]$, the accumulation function $G(x) = \\int_a^x f(t)\\,dt$ is differentiable on $(a,b)$ and satisfies $G\'(x) = f(x)$.</p><p><strong>Part 2:</strong> If $f$ is continuous on $[a,b]$ and $F$ is any antiderivative of $f$ on $[a,b]$, then $\\int_a^b f(x)\\,dx = F(b) - F(a)$. Evaluating the definite integral requires finding an antiderivative and taking the difference at the endpoints.</p><p>Prior to the seventeenth century, area calculations depended on problem-specific geometric exhaustion arguments. The FTC provided a general analytical method for evaluating definite integrals across mathematics, physics, and engineering.</p>'
    },
    mathGrammar: [
      { question: 'What does $\\int f(x)\\,dx$ mean?', answer: 'Read $\\int f(x)\\,dx$ as "the integral of $f(x)$ with respect to $x$." It denotes the family of functions whose derivative equals $f(x)$, where $dx$ specifies the variable of integration and $\\int$ originates from the letter S for sum.' },
      { question: 'Why is there a $+ C$ at the end of indefinite integrals?', answer: 'Adding any constant $C$ leaves the derivative unchanged because $\\frac{d}{dx}[C] = 0$; for instance, both $x^2$ and $x^2 + 7$ have derivative $2x$. Writing $x^2 + C$ represents the complete family of antiderivatives, and an initial condition is needed to fix a specific value of $C$.' },
      { question: 'Why does $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$?', answer: 'Because the reverse of the power rule must undo it. If $\\frac{d}{dx}[x^{n+1}] = (n+1)x^n$, then to get $x^n$ from a derivative, the original must have been $\\frac{x^{n+1}}{n+1}$. Dividing by $(n+1)$ cancels the coefficient the power rule creates.' },
      { question: 'What is the difference between definite and indefinite integrals?', answer: 'Indefinite: $\\int f(x)\\,dx = F(x) + C$ (a family of functions). Definite: $\\int_a^b f(x)\\,dx = F(b) - F(a)$ (a single number). The definite integral computes the accumulated total (area, distance, etc.) between $a$ and $b$.' }
    ],
    concept: { html: `
    <div class="callout callout-key"><h4>Basic Antiderivative Rules</h4>
    <ul>
      <li><strong>Power Rule:</strong> $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$ (for $n \\neq -1$)</li>
      <li><strong>Special case:</strong> $\\int x^{-1}\\,dx = \\int \\frac{1}{x}\\,dx = \\ln|x| + C$</li>
      <li>$\\int e^x\\,dx = e^x + C$</li>
      <li>$\\int \\sin x\\,dx = -\\cos x + C$, $\\int \\cos x\\,dx = \\sin x + C$</li>
      <li>$\\int \\sec^2 x\\,dx = \\tan x + C$</li>
    </ul>
    ${WHY('Constant of integration $+ C$', '<p>If $F\' = f$, then $(F + C)\' = f$ for every constant $C$. On an interval, any two antiderivatives of $f$ differ by a constant, and $+C$ denotes this family.</p>')}</div>
    <div class="callout callout-key"><h4>Definite Integrals (FTC)</h4>
    <p>$$\\int_a^b f(x)\\,dx = F(b) - F(a)$$</p>
    <p>This value equals the net signed area between the graph of $f(x)$ and the $x$-axis from $x = a$ to $x = b$.</p></div>
    <div class="callout callout-key"><h4>U-Substitution</h4>
    <p>If $\\int f(g(x)) g\'(x)\\,dx$, let $u = g(x)$, $du = g\'(x)\\,dx$. Then $\\int f(u)\\,du$.</p>
    ${WHY('Derivation of u-substitution', '<p>Substitution reverses the chain rule. If $F\' = f$, then $\\frac{d}{dx}[F(g(x))] = F\'(g(x))g\'(x) = f(g(x))g\'(x)$, so $\\int f(g(x))g\'(x)\\,dx = F(g(x)) + C$.</p>')}</div>
  ` },
  definition: { html: `<p><strong>Indefinite Integral:</strong> $\\int f(x)\\,dx = F(x) + C$ where $F\' = f$.</p><p><strong>Definite Integral:</strong> $\\int_a^b f(x)\\,dx$ = net signed area under $f$ from $a$ to $b$.</p>` },
  examples: [{
    title: 'Computing Integrals',
    problem: 'Find $\\int (3x^2 + 2x - 1)\\,dx$ and $\\int_0^1 e^x\\,dx$.',
    steps: [
      { title: 'Indefinite integral', content: '$\\int 3x^2\\,dx + \\int 2x\\,dx - \\int 1\\,dx = x^3 + x^2 - x + C$.', why: 'Apply power rule to each term: $\\frac{3x^3}{3} + \\frac{2x^2}{2} - x + C$.' },
      { title: 'Definite integral', content: '$\\int_0^1 e^x\\,dx = [e^x]_0^1 = e^1 - e^0 = e - 1 \\approx 1.718$.', why: 'Antiderivative of $e^x$ is $e^x$. Evaluate at bounds and subtract.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is the Fundamental Theorem of Calculus?', back: 'For $f$ continuous on $[a,b]$. Part 1: $\\frac{d}{dx} \\int_a^x f(t)\\,dt = f(x)$. Part 2: $\\int_a^b f(x)\\,dx = F(b)-F(a)$, where $F$ is an antiderivative of $f$ on the whole interval. Differentiation and integration are inverse operations.' },
      { type: 'why', front: 'Why is the FTC so important?', back: 'The Fundamental Theorem of Calculus evaluates definite integrals via antiderivatives, $\\int_a^b f(x)\\,dx = F(b) - F(a)$, avoiding direct evaluation of Riemann sum limits.' },
      { type: 'how', front: 'How to evaluate a definite integral?', back: 'Find an antiderivative $F(x)$, then compute $F(b) - F(a)$. Example: $\\int_1^3 2x\\,dx = 3^2 - 1^2 = 8$.' }
    ],
    exercises: [
    { difficulty: 'easy', question: '$\\int x^3\\,dx = $?', options: ['$3x^2 + C$', '$\\frac{x^4}{4} + C$', '$x^4 + C$', '$\\frac{x^3}{3} + C$'], correctIndex: 1, hint: '<p>Power rule for integration: add 1 to exponent, divide by new exponent.</p>', correctExplanation: '$\\frac{x^{3+1}}{3+1} + C = \\frac{x^4}{4} + C$.', wrongExplanations: { 0: 'The expression $3x^2$ is the derivative of $x^3$; integrating raises the exponent to $4$ and divides by $4$.', 2: 'Must divide by the new exponent: $\\frac{x^4}{4}$, not $x^4$.', 3: '$\\frac{x^3}{3}$ is $\\int x^2\\,dx$, not $\\int x^3\\,dx$.' } },
    { difficulty: 'easy', question: '$\\int \\cos x\\,dx = $?', options: ['$-\\sin x + C$', '$\\sin x + C$', '$\\cos x + C$', '$-\\cos x + C$'], correctIndex: 1, hint: '<p>What function has derivative $\\cos x$?</p>', correctExplanation: '$\\frac{d}{dx}[\\sin x] = \\cos x$, so $\\int \\cos x\\,dx = \\sin x + C$.', wrongExplanations: { 0: '$\\frac{d}{dx}[-\\sin x] = -\\cos x$, not $\\cos x$.', 2: '$\\frac{d}{dx}[\\cos x] = -\\sin x \\neq \\cos x$.', 3: '$-\\cos x$ is the antiderivative of $\\sin x$.' } },
    { difficulty: 'medium', question: '$\\int_1^2 3x^2\\,dx = $?', options: ['$7$', '$8$', '$9$', '$12$'], correctIndex: 0, hint: '<p>Antiderivative of $3x^2$ is $x^3$. Evaluate at bounds.</p>', correctExplanation: '$[x^3]_1^2 = 2^3 - 1^3 = 8 - 1 = 7$.', wrongExplanations: { 1: '$2^3 = 8$ is the upper bound evaluation only. Subtract $1^3 = 1$.', 2: 'The Fundamental Theorem subtracts the lower-bound value from the upper-bound value: $2^3 - 1^3 = 8 - 1 = 7$.', 3: '$3 \\cdot 2^2 = 12$ is $f(2)$, not the integral. Integrate first, then evaluate.' } },
    { difficulty: 'medium', question: '$\\int 2xe^{x^2}\\,dx = $?', options: ['$2e^{x^2} + C$', '$e^{x^2} + C$', '$x^2 e^{x^2} + C$', '$\\frac{e^{x^3}}{3} + C$'], correctIndex: 1, hint: '<p>Let $u = x^2$, $du = 2x\\,dx$.</p>', correctExplanation: '$u = x^2$, $du = 2x\\,dx$. $\\int e^u\\,du = e^u + C = e^{x^2} + C$.', wrongExplanations: { 0: 'The $2x$ is absorbed by $du = 2x\\,dx$. No extra factor of 2.', 2: 'The antiderivative of $e^u$ is $e^u$, not $ue^u$.', 3: 'The substitution is $u = x^2$, not $u = x^3$.' } },
    { difficulty: 'hard', question: '$\\int_0^{\\pi} \\sin x\\,dx = $?', options: ['$0$', '$1$', '$2$', '$-2$'], correctIndex: 2, hint: '<p>Antiderivative of $\\sin x$ is $-\\cos x$.</p>', correctExplanation: '$[-\\cos x]_0^{\\pi} = -\\cos(\\pi) - (-\\cos(0)) = -(-1) - (-1) = 1 + 1 = 2$.', wrongExplanations: { 0: 'The integral of $\\sin x$ from $0$ to $2\\pi$ is 0 (symmetric), but from $0$ to $\\pi$ it is 2.', 1: 'Check: $-\\cos(\\pi) = 1$ and $-\\cos(0) = -1$. $1 - (-1) = 2$.', 3: 'The area under $\\sin x$ from $0$ to $\\pi$ is positive: the curve is above the x-axis.' } },
    { difficulty: 'hard', question: 'If $F\'(x) = f(x)$ and $\\int_1^3 f(x)\\,dx = 10$, what is $F(3) - F(1)$?', options: ['$10$', '$-10$', '$f(3) - f(1)$', 'Cannot determine'], correctIndex: 0, hint: '<p>This is the FTC directly.</p>', correctExplanation: 'FTC: $\\int_1^3 f(x)\\,dx = F(3) - F(1) = 10$.', wrongExplanations: { 1: 'By the Fundamental Theorem of Calculus, $\\int_1^3 f(x)\\,dx = F(3) - F(1) = 10$, retaining the same sign.', 2: '$f(3) - f(1)$ would involve the integrand values, not the antiderivative.', 3: 'The FTC gives the exact answer: $F(3) - F(1) = 10$.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: '$\\int x^3\\,dx =$? (include +C)', accept: ['x^4/4+C', 'x^4/4 + C'], placeholder: 'e.g. x^7/7+C', explanation: '$\\frac{x^4}{4} + C$.' },
    { difficulty: 'easy', question: '$\\int 5\\,dx =$?', accept: ['5x+C', '5x + C'], placeholder: 'e.g. x^2+C', explanation: '$5x + C$.' },
    { difficulty: 'medium', question: '$\\int_0^2 x^2\\,dx =$?', accept: ['8/3'], placeholder: 'Fraction', explanation: '$[x^3/3]_0^2 = 8/3$.' },
    { difficulty: 'medium', question: '$\\int e^x\\,dx =$?', accept: ['e^x+C', 'e^x + C'], placeholder: 'e.g. ln(x)+C', explanation: '$e^x + C$.' },
    { difficulty: 'hard', question: '$\\int_0^{\\pi/6} 6\\cos x\\,dx =$?', accept: [3], placeholder: 'Number', hint: '<p>Find the antiderivative, then subtract its value at the lower limit.</p>', explanation: '$[6\\sin x]_0^{\\pi/6} = 3$.' },
    { difficulty: 'hard', question: '$\\int (3x^2 + 2x)\\,dx =$?', accept: ['x^3+x^2+C', 'x^3 + x^2 + C'], placeholder: 'e.g. x^5-4x+C', explanation: '$x^3 + x^2 + C$.' },
    { difficulty: 'easy', question: 'Area under $f(x) = 4$ from $x = 0$ to $x = 5$ is:', accept: [20, '20'], placeholder: 'Number', explanation: 'Rectangle: $4 \\times 5 = 20$.' },
    { difficulty: 'medium', question: '$\\int_0^3 (6 - 2x)\\,dx =$?', accept: [9, '9'], placeholder: 'Number', explanation: '$[6x - x^2]_0^3 = 18 - 9 = 9$.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Evaluate $\\int_1^4 (2x + 1)\\,dx$ using the FTC.', steps: [
      { content: 'Antiderivative: $F(x) = x^2 + x$.' },
      { content: '$F(4) = 16 + 4 = 20$.' },
      { content: '$F(1) = 1 + 1 = 2$.' },
      { content: '$F(4) - F(1) = 20 - 2 = 18$.' }
    ], explanation: 'FTC: $\\int_a^b f(x)\\,dx = F(b) - F(a)$.' },
    { difficulty: 'hard', question: 'Evaluate $\\int 2x\\sqrt{x^2+1}\\,dx$ by u-substitution.', steps: [
      { content: 'Let $u = x^2 + 1$, so $du = 2x\\,dx$.' },
      { content: '$\\int \\sqrt{u}\\,du = \\int u^{1/2}\\,du$.' },
      { content: '$= \\frac{u^{3/2}}{3/2} + C = \\frac{2}{3}u^{3/2} + C$.' },
      { content: 'Back-substitute: $\\frac{2}{3}(x^2+1)^{3/2} + C$.' }
    ], explanation: 'U-substitution reverses the chain rule.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'A car has velocity $v(t) = 3t^2$ m/s.', parts: [
      { question: 'Displacement from $t=0$ to $t=3$:', accept: [27, '27'], placeholder: 'meters', explanation: '$\\int_0^3 3t^2\\,dt = [t^3]_0^3 = 27$.' },
      { question: 'Acceleration $a(t) = v\'(t) =$:', accept: ['6t'], placeholder: 'e.g. 4t+1', explanation: '$v\'(t) = 6t$.' },
      { question: 'Position $s(t)$ if $s(0)=5$:', accept: ['t^3+5', 't^3 + 5'], placeholder: 'e.g. 2t^4+1', explanation: '$s(t) = t^3 + C$. $s(0)=5 \\Rightarrow C=5$.' }
    ], completionMessage: 'FTC connects derivatives (rates) and integrals (accumulation): $s\' = v$, $v\' = a$.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each integral to its antiderivative:', pairs: [
      { left: '$\\int x^n\\,dx$', right: '$\\frac{x^{n+1}}{n+1} + C$' },
      { left: '$\\int e^x\\,dx$', right: '$e^x + C$' },
      { left: '$\\int \\cos x\\,dx$', right: '$\\sin x + C$' },
      { left: '$\\int \\sin x\\,dx$', right: '$-\\cos x + C$' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'FTC statement:', expression: '$\\int_a^b f(x)\\,dx = F($ {{0}} $) - F($ {{1}} $)$', blanks: [ { accept: ['b'], size: 3 }, { accept: ['a'], size: 3 } ], explanation: 'Upper bound minus lower bound.' },
    { difficulty: 'medium', context: 'Derivative of an integral:', expression: 'For a continuous $f$, $\\frac{d}{dx} \\int_a^x f(t)\\,dt =$ {{0}}.', blanks: [ { accept: ['f(x)'], size: 6 } ], explanation: 'When the upper limit moves a little to the right, the area grows at the rate $f(x)$. So the derivative of the integral is $f(x)$.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4> Integration Strategy</h4>
    <ol><li><strong>Recognize a basic form:</strong> power, trig, exponential.</li>
    <li><strong>Try u-substitution</strong> if you see a function and its derivative together.</li>
    <li><strong>Definite integrals:</strong> find antiderivative, then evaluate $F(b) - F(a)$.</li>
    <li><strong>Don't forget $+ C$</strong> for indefinite integrals.</li></ol></div>` }
}

] // end topics array
}); // end module push
})();
