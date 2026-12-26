/* ============================================================
   MODULE 4: Precalculus : Functions & Graphs (4 topics)
   ============================================================ */
(function() {
if (!window.MATH_MODULES) window.MATH_MODULES = [];
const WHY = (title, body) => `<div class="why-box"><div class="why-box-header" onclick="MathEngine.toggleWhyBox(this)">${title}</div><div class="why-box-body">${body}</div></div>`;
// The first quadratic curve has x(t) = 80 + 120t. The input x = 160
// corresponds to t = 2/3; its output must come from the same curve.
const functionDiagramT = (160 - 80) / (200 - 80);
const functionPointY = (1 - functionDiagramT) ** 2 * 180
  + 2 * (1 - functionDiagramT) * functionDiagramT * 40
  + functionDiagramT ** 2 * 120;

window.MATH_MODULES.push({
id: 'precalculus',
order: 6,
title: 'Precalculus: Functions & Graphs',
description: 'Functions, domains, transformations, exponential and logarithmic functions, and graph analysis. Prerequisite: advanced algebra.',
topics: [

/* TOPIC 4.1: Functions : Domain, Range, Composition */
{
  id: 'functions-domain-range',
  title: 'Functions: Domain, Range & Composition',
  description: 'A function is a rule that assigns exactly one output to each input. Functions are the central object of study in calculus.',
  prereqRecap: [
    { term: 'Set', definition: 'A well-defined collection of distinct objects.' },
    { term: 'Variable', definition: 'A letter representing an unknown or varying quantity.' },
    { term: 'Expression', definition: 'A combination of numbers, variables, and operations.' },
    { term: 'Interval Notation', definition: '$(a,b)$ = all $x$ with $a < x < b$; $[a,b]$ = $a \\leq x \\leq b$. Parenthesis excludes endpoint, bracket includes it.' }
  ],
  whyExists: { html: `
    <p><strong>Role of functions.</strong> A function defines a deterministic rule: each permitted input $x$ determines a unique output $f(x)$. Examples include the position of an object as a function of time and a cost formula assigning one total cost to each quantity.</p>
    <p>Calculus analyzes rates of change and accumulation of functions, so a precise definition of domain, range, and function notation is required first.</p>
    ${WHY('Formal definition', '<p>A function $f: A \\to B$ assigns to each element $x \\in A$ exactly one element $f(x) \\in B$. The set $A$ is the <strong>domain</strong> (all permitted inputs), and $\\{f(x) : x \\in A\\}$ is the <strong>range</strong> (all outputs produced). Different inputs may share an output, as in $f(2) = f(-2) = 4$ for $f(x) = x^2$, whereas each single input corresponds to exactly one output.</p>')}
  ` },
  hook: { html: `<div class="callout callout-puzzle"><h4>The Vertical Line Test</h4>
    <p>A curve in the coordinate plane represents a function $y = f(x)$ if and only if every vertical line intersects the curve at most once. If a vertical line crosses the curve at two points with the same $x$-coordinate, that input has two distinct outputs and violates the definition of a function.</p></div>` },
  formalDefinitions: [
      { term: 'Function', symbol: '$f: A \\to B$', definition: 'A rule that assigns to each element $x \\in A$ exactly one element $f(x) \\in B$. $A$ is the domain, $B$ is the codomain. The range is $\\{f(x) : x \\in A\\} \\subseteq B$.' },
      { term: 'Domain', symbol: '$\\text{Dom}(f)$', definition: 'The set of all input values for which the function is defined. For $f(x) = \\frac{1}{x}$, $\\text{Dom}(f) = \\mathbb{R} \\setminus \\{0\\}$.' },
      { term: 'Range', symbol: '$\\text{Ran}(f)$', definition: 'The set of all output values attained by the function over its domain. For $f(x) = x^2$ on $\\mathbb{R}$, $\\text{Ran}(f) = [0, \\infty)$.' },
      { term: 'Injective (One-to-One)', symbol: '', definition: '$f(a) = f(b) \\implies a = b$. Different inputs always produce different outputs. Passes the horizontal line test.' },
      { term: 'Surjective (Onto)', symbol: '', definition: 'For every $y \\in B$, there exists $x \\in A$ such that $f(x) = y$. Every element of the codomain is hit.' },
      { term: 'Bijective', symbol: '', definition: 'Both injective and surjective. Has an inverse function $f^{-1}: B \\to A$.' }
    ],
    graphExplorer: [
      { latex: 'y = x^2' },
      { latex: 'y = \\sqrt{x}' },
      { latex: 'y = \\frac{1}{x}' }
    ],
    background: {
      title: 'Functions and Mathematical Models',
      content: '<p>A <strong>function</strong> assigns exactly one output to each permitted input; inputs and outputs may be numbers, vectors, functions, or other mathematical objects. Using a function in an application requires checking whether measurements and domain limits match the model.</p><p><strong>Domain restrictions:</strong> The domain is the specified set of inputs, determined by the formula, mathematical setting, or application. For example, $f(x)=x^2$ models the area of a square on $x \\geq 0$, although the algebraic formula is defined for all real $x$.</p><p><strong>Models in science:</strong> $F=ma$ expresses force as a function of mass and acceleration within classical mechanics. Other relationships require implicit relations, differential equations, operators, or probability distributions depending on the problem.</p>'
    },
    mathGrammar: [
      { question: 'What does $f(x)$ mean?', answer: '$f(x)$ is read "f of x" and denotes the output obtained by applying the function $f$ to the input $x$. If $f(x) = 2x + 1$, then $f(3) = 2(3) + 1 = 7$. In this notation, the parentheses enclose the argument of the function rather than indicating multiplication.' },
      { question: 'Why do we use functions?', answer: 'Functions specify one output for each allowed input. For a constant-speed model, distance depends on speed and time; force can depend on both mass and acceleration. Other scientific models use relations, operators, or probability rather than a single-valued function of one input.' },
      { question: 'How do I find the domain?', answer: 'Start with the domain stated in the problem or model, then check that the rule is defined there. In real-valued examples, exclude zero denominators and negative square-root inputs. A model may impose additional restrictions: $f(t)=t^2$ may be used only for $t \\geq 0$ when t is elapsed time.' },
      { question: 'What does "undefined" mean?', answer: 'A function is undefined at an input when the rule assigns no output to that value. For example, $f(x) = \\frac{1}{x}$ is undefined at $x = 0$ because division by zero has no real value.' }
    ],
    concept: { html: `

<div class="math-diagram">
<svg data-figure="function-mapping" viewBox="0 0 400 250" width="400" height="250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A function with a point and guides showing its input a and output f(a)">
  <title>Each input has one output</title>
  <desc>The highlighted point lies on the blue curve. The vertical guide identifies input a, and the horizontal guide identifies output f(a).</desc>
  <line x1="40" y1="200" x2="380" y2="200" stroke="#94a3b8" stroke-width="1"/>
  <line x1="60" y1="20" x2="60" y2="220" stroke="#94a3b8" stroke-width="1"/>
  <path d="M 80 180 Q 140 40 200 120 Q 260 200 320 60" fill="none" stroke="#3b82f6" stroke-width="2.5"/>
  <line x1="160" y1="20" x2="160" y2="200" stroke="#10b981" stroke-width="1" stroke-dasharray="4,3"/>
  <text x="165" y="18" fill="#10b981" font-size="10" font-family="Inter,sans-serif">x = a</text>
  <line x1="60" y1="${functionPointY}" x2="160" y2="${functionPointY}" stroke="#ef4444" stroke-width="1" stroke-dasharray="4,3"/>
  <circle cx="160" cy="${functionPointY}" r="4" fill="#f59e0b"/>
  <text x="168" y="${functionPointY - 6}" fill="#f59e0b" font-size="10" font-family="Inter,sans-serif">(a, f(a))</text>
  <text x="62" y="${functionPointY - 6}" fill="#ef4444" font-size="10" font-family="Inter,sans-serif">f(a)</text>
  <text x="200" y="30" fill="#e2e8f0" font-size="12" text-anchor="middle" font-family="Inter,sans-serif">A function: each input maps to exactly one output</text>
  <text x="330" y="55" fill="#3b82f6" font-size="12" font-family="Inter,sans-serif">f(x)</text>
</svg>
</div>
<p class="math-diagram-label">A function f(x): for every input x, there is exactly one output f(x)</p>

    <div class="callout callout-key"><h4>Function Notation</h4>
    <p>$f(x) = x^2 + 3$ means: the function named $f$, when given input $x$, produces output $x^2 + 3$.</p>
    <p>$f(5) = 25 + 3 = 28$. Replace every $x$ with $5$.</p>
    ${WHY('Function notation $f(x)$ versus $y$', '<p>Writing $y = x^2 + 3$ does not name the rule separately from the output variable. Writing $f(x) = x^2 + 3$ names the function $f$ and displays the input $x$, supporting evaluations such as $f(2)$ and $f(a+h)$, distinguishing multiple functions such as $g(x)$, and expressing compositions such as $f(g(x))$.</p>')}</div>
    <div class="callout callout-key"><h4>Domain: Finding Valid Inputs</h4>
    <p>Start with the domain stated for the function. If a real formula is given without a specified domain, its <em>natural domain</em> is the set of real inputs for which the formula is defined. A model may restrict this set further. Common restrictions include:</p>
    <ul>
      <li>Values that make a <strong>denominator zero</strong>: $f(x) = \\frac{1}{x-3}$ has domain $\\mathbb{R} \\setminus \\{3\\}$.</li>
      <li>Values that make a <strong>square root negative</strong>: $f(x) = \\sqrt{x-2}$ has domain $[2, \\infty)$.</li>
      <li>Values that make a <strong>logarithm non-positive</strong>: $f(x) = \\ln(x)$ has domain $(0, \\infty)$.</li>
    </ul></div>
    <div class="callout callout-key"><h4>Composition of Functions</h4>
    <p>$(f \\circ g)(x) = f(g(x))$: Apply $g$ first, then $f$ to the result.</p>
    <p>Example: $f(x) = x^2$, $g(x) = x + 1$. $(f \\circ g)(x) = f(x+1) = (x+1)^2$.</p>
    <p>$(g \\circ f)(x) = g(x^2) = x^2 + 1$. In general, $f \\circ g \\neq g \\circ f$.</p>
    ${WHY('Order in composition', '<p>Function composition is generally non-commutative because the outer function acts on the output of the inner function. In $(f \\circ g)(x) = f(g(x))$, $g$ transforms $x$ first and $f$ acts on $g(x)$, which usually differs from $g(f(x))$.</p>')}</div>
  ` },
  definition: { html: `
    <p><strong>Function:</strong> A rule $f: A \\to B$ assigning each $x \\in A$ exactly one $f(x) \\in B$.</p>
    <p><strong>Domain:</strong> Set of all valid inputs $A$. <strong>Range:</strong> Set of all actual outputs $\\{f(x) : x \\in A\\}$.</p>
    <p><strong>Inverse Function:</strong> If $f:A \\to B$ is one-to-one, it has an inverse from its range $f(A)$ to $A$: $f^{-1}(f(x))=x$. To have an inverse defined on all of the stated codomain $B$, $f$ must also be onto $B$. For example, $f(x)=x^2$ on $[0,\\infty)$ has inverse $\\sqrt{y}$ on its range $[0,\\infty)$; choosing a larger codomain does not make negative inputs valid for that inverse.</p>
  ` },
  examples: [{
    title: 'Domain and Composition',
    problem: 'Find the domain of $f(x) = \\frac{\\sqrt{x+1}}{x-2}$ and compute $(f \\circ g)(x)$ where $g(x) = 3x$.',
    steps: [
      { title: 'Square root constraint', content: '$x + 1 \\geq 0 \\Rightarrow x \\geq -1$.', why: 'The expression under a square root must be non-negative in real numbers.' },
      { title: 'Denominator constraint', content: '$x - 2 \\neq 0 \\Rightarrow x \\neq 2$.', why: 'Division by zero is undefined.' },
      { title: 'Combine', content: 'Domain: $[-1, 2) \\cup (2, \\infty)$.', why: 'Intersect both constraints: $x \\geq -1$ and $x \\neq 2$.' },
      { title: 'Compose', content: '$(f \\circ g)(x) = f(3x) = \\frac{\\sqrt{3x+1}}{3x-2}$.', why: 'Replace every $x$ in $f$ with $g(x) = 3x$.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is a function?', back: 'A rule assigning each input $x$ in the domain exactly one output $f(x)$. On a graph, no vertical line intersects the curve more than once.' },
      { type: 'why', front: 'Why does domain matter?', back: 'Not every input works. You cannot divide by 0, take the square root of a negative number, or take the log of 0. Domain = set of valid inputs.' },
      { type: 'define', front: 'What is composition f(g(x))?', back: 'Feed output of g into f. First compute g(x), then apply f. $f(g(3))$ with $f=x^2$, $g=x+1$: $f(4) = 16$.' },
      { type: 'how', front: 'How to find the inverse?', back: 'Replace f(x) with y, swap x and y, solve for y. The inverse undoes the function: $f^{-1}(f(x)) = x$.' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'If $f(x) = 2x + 3$, find $f(4)$:', options: ['$8$', '$11$', '$14$', '$7$'], correctIndex: 1, hint: '<p>Replace $x$ with 4.</p>', correctExplanation: '$f(4) = 2(4) + 3 = 8 + 3 = 11$.', wrongExplanations: { 0: 'You forgot to add 3: $2(4) = 8$, then $8 + 3 = 11$.', 2: '$2(4) + 3 = 11$, not $14$. You may have computed $2(4+3) = 14$.', 3: '$4 + 3 = 7$ ignores the coefficient 2.' } },
    { difficulty: 'easy', question: 'What is the domain of $f(x) = \\frac{1}{x}$?', options: ['$\\mathbb{R}$', '$\\mathbb{R} \\setminus \\{0\\}$', '$(0, \\infty)$', '$\\{1\\}$'], correctIndex: 1, hint: '<p>Where is the denominator zero?</p>', correctExplanation: '$x = 0$ makes the denominator zero. Domain: all reals except 0.', wrongExplanations: { 0: '$f(0) = 1/0$ is undefined. Not all reals work.', 2: 'Negative values work too: $f(-2) = -1/2$. Only $x = 0$ is excluded.', 3: 'The domain is not a single point; it is all reals except 0.' } },
    { difficulty: 'medium', question: 'Find the domain of $f(x) = \\sqrt{5-x}$:', options: ['$(-\\infty, 5]$', '$[5, \\infty)$', '$(-\\infty, 5)$', '$(5, \\infty)$'], correctIndex: 0, hint: '<p>Need $5 - x \\geq 0$.</p>', correctExplanation: '$5 - x \\geq 0 \\Rightarrow x \\leq 5$. Domain: $(-\\infty, 5]$.', wrongExplanations: { 1: 'You flipped the inequality. $5 - x \\geq 0$ gives $x \\leq 5$, not $x \\geq 5$.', 2: 'The endpoint $x = 5$ gives $\\sqrt{0} = 0$, which is defined. Include it: use $]$ not $)$.', 3: 'Wrong direction and wrong endpoint inclusion.' } },
    { difficulty: 'medium', question: 'If $f(x) = x^2$ and $g(x) = x - 3$, find $(g \\circ f)(2)$:', options: ['$1$', '$-1$', '$7$', '$4$'], correctIndex: 0, hint: '<p>$(g \\circ f)(2) = g(f(2))$. Compute $f(2)$ first.</p>', correctExplanation: '$f(2) = 4$. $g(4) = 4 - 3 = 1$.', wrongExplanations: { 1: '$g(f(2)) = g(4) = 1$, not $-1$.', 2: 'That would be $f(2) + g(2) = 4 + (-1) = 3$ or $(f \\circ g)(2) = f(-1) = 1$. Order matters.', 3: '$f(2) = 4$ is intermediate, not the final answer. Apply $g$ next.' } },
    { difficulty: 'hard', question: 'Does $f(x) = x^2$ have an inverse function (on domain $\\mathbb{R}$)?', options: ['Yes: $f^{-1}(x) = \\sqrt{x}$', 'Yes: $f^{-1}(x) = \\pm\\sqrt{x}$', 'No, because $f$ is not one-to-one', 'No, because $f$ has no range'], correctIndex: 2, hint: '<p>Does $f$ pass the horizontal line test?</p>', correctExplanation: 'Because $f(2) = f(-2) = 4$, two distinct inputs share the same output, so $f$ is not one-to-one and has no inverse on $\\mathbb{R}$. Restricting the domain to $[0,\\infty)$ gives the inverse $f^{-1}(x) = \\sqrt{x}$.', wrongExplanations: { 0: '$\\sqrt{x}$ is the inverse only on $[0, \\infty)$, not all of $\\mathbb{R}$.', 1: '$\\pm\\sqrt{x}$ gives two values, so it is not a function.', 3: '$f$ does have a range: $[0, \\infty)$. The issue is one-to-one-ness.' } },
    { difficulty: 'hard', question: 'Domain of $f(x) = \\ln(x^2 - 4)$:', options: ['$(-\\infty,-2) \\cup (2,\\infty)$', '$(-2, 2)$', '$[{-}2, 2]$', '$\\mathbb{R} \\setminus \\{\\pm 2\\}$'], correctIndex: 0, hint: '<p>Logarithm requires a strictly positive argument: $x^2 - 4 \\gt 0$.</p>', correctExplanation: '$x^2 - 4 \\gt 0 \\Rightarrow x^2 \\gt 4 \\Rightarrow |x| \\gt 2 \\Rightarrow x < -2$ or $x \\gt 2$. Domain: $(-\\infty,-2) \\cup (2,\\infty)$.', wrongExplanations: { 1: '$(-2,2)$ gives $x^2 \\lt 4$, making the argument negative. Log of a negative is undefined.', 2: 'At $x = \\pm 2$: $x^2 - 4 = 0$, and $\\ln(0)$ is undefined.', 3: 'This excludes only $x = \\pm 2$ but includes $x = 0$: $\\ln(0-4) = \\ln(-4)$, undefined.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'If $f(x) = 3x - 1$, find $f(5)$:', accept: [14, '14'], placeholder: 'Enter a number', explanation: '$f(5) = 3(5) - 1 = 14$.' },
    { difficulty: 'easy', question: 'If $f(x) = x^2 - 1$, find $f(-3)$:', accept: [8, '8'], placeholder: 'Enter a number', explanation: '$f(-3) = (-3)^2 - 1 = 9 - 1 = 8$.' },
    { difficulty: 'medium', question: 'What is the domain of $f(x) = \\sqrt{x - 4}$? Write in interval notation:', accept: ['[4, inf)', '[4,inf)', '[4, infinity)', '[4,\u221e)'], placeholder: 'e.g. (-2, 9]', explanation: '$x - 4 \\geq 0 \\Rightarrow x \\geq 4$. Domain: $[4, \\infty)$.' },
    { difficulty: 'medium', question: 'Find the domain of $f(x) = \\frac{1}{x^2 - 9}$. What two values must be excluded?', accept: ['3, -3', '-3, 3', '3,-3', '-3,3'], placeholder: 'a, b', explanation: '$x^2 - 9 = 0 \\Rightarrow x = \\pm 3$. Domain: $\\mathbb{R} \\setminus \\{-3, 3\\}$.' },
    { difficulty: 'hard', question: 'If $f(x) = x^2$ and $g(x) = 2x+1$, find $(f \\circ g)(3)$:', accept: [49], placeholder: 'Enter a number', explanation: '$g(3) = 7$. $f(7) = 49$.' },
    { difficulty: 'hard', question: 'Find $f^{-1}(x)$ if $f(x) = 2x + 6$. Write as $f^{-1}(x) = \\ldots$:', accept: ['(x-6)/2', '(x - 6)/2', 'x/2-3', 'x/2 - 3'], placeholder: 'e.g. (x+1)/7', explanation: '$y = 2x+6$. Swap: $x = 2y+6$. Solve: $y = \\frac{x-6}{2}$.' },
    { difficulty: 'hard', question: 'If $f(x) = \\frac{x+1}{x-2}$, find $f(f(3))$.', accept: ['5/2', '2.5', 2.5], placeholder: 'Enter a number', hint: '<p>Compute $f(3)$ first, then apply $f$ again.</p>', explanation: '$f(3) = \\frac{3+1}{3-2} = \\frac{4}{1} = 4$. Then $f(4) = \\frac{4+1}{4-2} = \\frac{5}{2}$.' },
    { difficulty: 'medium', question: 'If $f(x) = x^2$ and $g(x) = x + 1$, then $(f \\circ g)(2) =$?', accept: [9, '9'], placeholder: 'Number', explanation: '$g(2) = 3$. $f(3) = 9$.' },
    { difficulty: 'hard', question: 'Range of $f(x) = \\sqrt{x - 1}$:', accept: ['[0,inf)', '[0, infinity)', 'y >= 0'], placeholder: 'Interval', explanation: 'Square root outputs $\\geq 0$. Range: $[0, \\infty)$.' },
    { difficulty: 'easy', question: 'A function $f$ has an inverse, and $f(4) = 11$. What is $f^{-1}(11)$?', accept: [4], placeholder: 'Number', hint: '<p>An inverse function runs the rule backward.</p>', explanation: '$f$ takes 4 to 11. The inverse goes back from 11 to 4, so $f^{-1}(11) = 4$.' },
    { difficulty: 'medium', question: 'Domain of $f(x) = \\frac{1}{x - 3}$:', accept: ['x != 3', 'all reals except 3', 'R\\{3}'], placeholder: 'Domain', explanation: 'Undefined at $x = 3$ (division by zero). Domain: $x \\neq 3$.' },
    { difficulty: 'hard', question: 'Is $f(x) = x^3$ even, odd, or neither?', accept: ['odd'], placeholder: 'Type', explanation: '$f(-x) = (-x)^3 = -x^3 = -f(x)$. Odd function.' },
    { difficulty: 'easy', question: 'If $f(x) = 2x + 1$, then $f(3) =$?', accept: [7, '7'], placeholder: 'Number', explanation: '$f(3) = 2(3) + 1 = 7$.' },
    { difficulty: 'easy', question: 'Domain of $f(x) = \\sqrt{x}$:', accept: ['x >= 0', '[0, inf)', 'x \\geq 0'], placeholder: 'Domain', explanation: 'Cannot take square root of negative. Domain: $x \\geq 0$.' },
    { difficulty: 'medium', question: 'The domain of $f(x) = \\sqrt{15 - 4x}$ is $x \\le$ which number?', accept: ['15/4', '3.75'], placeholder: 'e.g. 3/4', hint: '<p>A square root needs a number that is not negative.</p>', explanation: '$15 - 4x \\ge 0$ means $4x \\le 15$, so $x \\le \\frac{15}{4}$.' },
    { difficulty: 'medium', question: 'The function $f(x) = -3x + 10$ has the domain $-2 \\le x \\le 4$. What is the greatest value in its range?', accept: [16], placeholder: 'Number', hint: '<p>Which end of the domain gives the larger output?</p>', explanation: 'The line falls, so the greatest value comes from the left end: $f(-2) = -3 \\cdot (-2) + 10 = 16$.' },
    { difficulty: 'medium', question: '$f(x) = 4x - 7$. What is $f^{-1}(13)$?', accept: [5], placeholder: 'Number', hint: '<p>Set the rule equal to the output, and solve for $x$.</p>', explanation: 'Solve $4x - 7 = 13$. This gives $4x = 20$ and $x = 5$, so $f^{-1}(13) = 5$.' },
    { difficulty: 'medium', question: 'Piecewise function: if $f(x) = x^2$ for $x < 0$ and $f(x) = x$ for $x \\geq 0$, then $f(-2) =$?', accept: [4, '4'], placeholder: 'Number', explanation: '$x = -2 < 0$: use $x^2$ piece. $(-2)^2 = 4$.' },
    { difficulty: 'easy', question: '$f(x) = |x|$: $f(-3) =$?', accept: [3, '3'], placeholder: 'Number', explanation: '$|-3| = 3$.' },
    { difficulty: 'medium', question: 'What is the smallest whole number in the domain of $f(x) = \\frac{3}{\\sqrt{x - 7}}$?', accept: [8], placeholder: 'Number', hint: '<p>The root stands in the denominator, so it may not be 0.</p>', explanation: 'The number under the root must be positive, because a denominator of 0 is not allowed. So $x \\gt 7$, and the smallest whole number is $7 + 1 = 8$.' },
    { difficulty: 'hard', question: '$f(x) = 2x + 1$ and $g(x) = x^2$. What is $g(f(3)) - f(g(3))$?', accept: [30], placeholder: 'Number', hint: '<p>Work out both compositions, from the inside out.</p>', explanation: '$f(3) = 7$, so $g(f(3)) = 7^2 = 49$. $g(3) = 9$, so $f(g(3)) = 2 \\cdot 9 + 1 = 19$. The difference is $49 - 19 = 30$.' },
    { difficulty: 'medium', question: '$f(x) = x^2 - 10x$ gives the same output for $x = 3$ and for one other input. Which input is that?', accept: [7], placeholder: 'Number', hint: '<p>Set the two outputs equal, or use the symmetry of the parabola.</p>', explanation: 'The parabola is symmetric about $x = 5$, half of 10. The two inputs add to 10, so the other one is $10 - 3 = 7$.' },
    { difficulty: 'easy', question: '$f(x) = 3x - 1$. $f^{-1}(x) =$?', accept: ['(x+1)/3'], placeholder: 'Expression', explanation: 'Swap $x,y$: $x = 3y - 1$. $y = (x+1)/3$.' },
    { difficulty: 'medium', question: '$f(x) = 2x + 5$ for $x \\lt 3$, and $f(x) = x^2 - 4$ for $x \\ge 3$. What is $f(3)$?', accept: [5], placeholder: 'Number', hint: '<p>Which rule covers the point where the two parts meet?</p>', explanation: 'The second rule holds for $x \\ge 3$, and that includes 3 itself. So $f(3) = 3^2 - 4 = 5$.' },
    { difficulty: 'easy', question: 'Range of $f(x) = x^2$:', accept: ['[0, inf)', 'y >= 0', 'y \\geq 0'], placeholder: 'Range', explanation: '$x^2 \\geq 0$ always. Range: $[0, \\infty)$.' },
    { difficulty: 'easy', question: 'A function has the values $f(1) = 3$, $f(2) = 5$, $f(3) = 2$, $f(4) = 1$, and $f(5) = 4$. What is $f(f(2))$?', accept: [4], placeholder: 'Number', hint: '<p>Read the inner value first.</p>', explanation: '$f(2) = 5$, so $f(f(2)) = f(5) = 4$.' },
    { difficulty: 'easy', question: 'A tank holds 360 liters and loses 15 liters per minute, so $V(t) = 360 - 15t$. What is the greatest $t$ in the domain of this model, in minutes?', accept: [24], placeholder: 'Number', hint: '<p>The model stops making sense when the tank is empty.</p>', explanation: 'The volume cannot be negative. The tank is empty when $360 - 15t = 0$, and that is at $t = \\frac{360}{15} = 24$ minutes.' },
    { difficulty: 'hard', question: '$g(x) = x + 2$, and $f(g(x)) = 3x + 10$. What is $f(7)$?', accept: [25], placeholder: 'Number', hint: '<p>Write $x$ in terms of the inner function $u = g(x)$.</p>', explanation: '$g(x) = 7$ when $x = 7 - 2 = 5$. So $f(7) = f(g(5)) = 3 \\cdot 5 + 10 = 25$.' },
    { difficulty: 'easy', question: 'Domain of $f(x) = \\frac{1}{x}$: all reals except:', accept: [0, '0', 'x=0'], placeholder: 'Value', explanation: 'Division by zero: exclude $x = 0$.' },
    { difficulty: 'medium', question: '$f$ is an odd function with $f(2) = 7$ and $f(5) = 12$. What is $f(-2) + f(5)$?', accept: [5], placeholder: 'Number', hint: '<p>An odd function satisfies $f(-x) = -f(x)$.</p>', explanation: '$f(-2) = -f(2) = -7$, so the sum is $-7 + 12 = 5$.' },
    { difficulty: 'hard', question: 'How many whole numbers are in the domain of $f(x) = \\sqrt{11 - x} + \\sqrt{x - 3}$?', accept: [9], placeholder: 'Number', hint: '<p>Both roots must exist at the same time.</p>', explanation: 'The roots need $x \\le 11$ and $x \\ge 3$. The whole numbers from 3 to 11 fit, and there are $11 - 3 + 1 = 9$ of them.' },
    { difficulty: 'hard', question: '$f(x) = \\sqrt{x + 3}$ and $g(x) = x - 10$. The domain of $f(g(x))$ is $x \\ge$ which number?', accept: [7], placeholder: 'Number', hint: '<p>Write out $f(g(x))$ before you look at the root.</p>', explanation: '$f(g(x)) = \\sqrt{(x - 10) + 3} = \\sqrt{x - 7}$. The number under the root must not be negative, so $x \\ge 10 - 3$, which is 7.' },
    { difficulty: 'hard', question: '$f(x) = x^2 - 5$ has the domain $x \\ge 0$. What is $f^{-1}(11)$?', accept: [4], placeholder: 'Number', hint: '<p>The restriction $x \\ge 0$ decides the sign of the root.</p>', explanation: 'Solve $x^2 - 5 = 11$. This gives $x^2 = 16$, and with $x \\ge 0$ the answer is $x = 4$.' },
    { difficulty: 'hard', question: 'A shop can lower a price $x$ in two ways: $f(x) = 0.8x$ takes off 20%, and $g(x) = x - 15$ takes off 15 dollars. By how many dollars is $f(g(x))$ larger than $g(f(x))$?', accept: [3], placeholder: 'Number', hint: '<p>Write out $f(g(x))$ and $g(f(x))$ for any price $x$.</p>', explanation: '$f(g(x)) = 0.8(x - 15) = 0.8x - 12$, and $g(f(x)) = 0.8x - 15$. The difference is $15 - 12 = 3$ dollars, whatever the price is.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Find the domain of $f(x) = \\frac{\\sqrt{x+3}}{x-1}$ step by step.', steps: [
      { content: 'Square root constraint: $x + 3 \\geq 0 \\Rightarrow x \\geq -3$.' },
      { content: 'Denominator constraint: $x - 1 \\neq 0 \\Rightarrow x \\neq 1$.' },
      { content: 'Combine both constraints: $x \\geq -3$ and $x \\neq 1$.' },
      { content: 'Domain: $[-3, 1) \\cup (1, \\infty)$.' },
    { difficulty: 'medium', question: 'Find the inverse of $f(x) = 2x + 5$.', steps: [
      { content: 'Write $y = 2x + 5$.' },
      { content: 'Swap $x$ and $y$: $x = 2y + 5$.' },
      { content: 'Solve for $y$: $y = \\frac{x - 5}{2}$. So $f^{-1}(x) = \\frac{x-5}{2}$.' }
    ], explanation: 'Inverse: swap $x$ and $y$, then solve for $y$.' }
    ], explanation: 'Check every domain restriction and take their intersection.' },
    { difficulty: 'hard', question: 'Find the inverse of $f(x) = \\frac{x+3}{x-1}$.', steps: [
      { content: 'Write $y = \\frac{x+3}{x-1}$.' },
      { content: 'Swap $x$ and $y$: $x = \\frac{y+3}{y-1}$.' },
      { content: 'Multiply both sides by $(y-1)$: $x(y-1) = y+3$.' },
      { content: 'Distribute: $xy - x = y + 3$.' },
      { content: 'Collect $y$ terms: $xy - y = x + 3$.' },
      { content: '$y(x-1) = x+3$, so $y = \\frac{x+3}{x-1}$.' },
      { content: '$f^{-1}(x) = \\frac{x+3}{x-1}$. This function is its own inverse.' }
    ], explanation: 'A function that equals its own inverse is called an involution: $f(f(x)) = x$.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Let $f(x) = x^2 - 4$ and $g(x) = \\sqrt{x}$.', parts: [
      { question: 'Find the domain of $g$:', accept: ['[0, inf)', '[0,inf)'], placeholder: 'Interval notation', explanation: '$\\sqrt{x}$ requires $x \\geq 0$.' },
      { question: 'Find $(f \\circ g)(x)$:', accept: ['x-4', 'x - 4'], placeholder: 'Simplified expression', explanation: '$f(g(x)) = f(\\sqrt{x}) = (\\sqrt{x})^2 - 4 = x - 4$.' },
      { question: 'What is the domain of $f \\circ g$?', accept: ['[0, inf)', '[0,inf)'], placeholder: 'Interval notation', explanation: 'Domain of $g$ is $[0,\\infty)$. On this domain, $f(g(x)) = x-4$ is defined for all $x \\geq 0$.' },
      { question: 'Find $(g \\circ f)(x)$:', accept: ['sqrt(x^2-4)', 'sqrt(x^2 - 4)'], placeholder: 'Expression', explanation: '$g(f(x)) = \\sqrt{x^2 - 4}$. Domain: $x^2 \\geq 4$, so $|x| \\geq 2$.' },
    { difficulty: 'medium', question: 'Analyze $f(x) = |x - 2| + 1$.', parts: [
      { question: 'Vertex of the absolute value:', accept: ['(2,1)', '(2, 1)'], placeholder: 'Point', explanation: 'Vertex at $(h, k) = (2, 1)$.' },
      { question: 'Minimum value of $f$:', accept: [1, '1'], placeholder: 'Number', explanation: '$|x-2| \\geq 0$, so $f \\geq 1$.' }
    ], completionMessage: '$|x - h| + k$ has vertex $(h, k)$ and minimum value $k$.' }
    ], completionMessage: 'Composition requires checking domains at each stage. $f \\circ g \\neq g \\circ f$ in general.' }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Complete the function evaluation steps:', expression: '$f(x) = 2x^2 - 3$. $f(4) = 2($ {{0}} $) - 3 =$ {{1}}', blanks: [ { accept: ['16'], size: 4 }, { accept: ['29'], size: 4 } ], explanation: '$f(4) = 2(16) - 3 = 32 - 3 = 29$.' },
    { difficulty: 'medium', context: 'Complete the domain analysis:', expression: 'For $f(x) = \\ln(x-5)$, we need $x - 5$ {{0}} $0$, so $x$ {{1}} $5$.', blanks: [ { accept: ['>', '\\gt'], size: 3 }, { accept: ['>', '\\gt'], size: 3 } ], explanation: 'Logarithm requires strictly positive argument: $x - 5 \\gt 0 \\Rightarrow x \\gt 5$.' },
    { difficulty: 'medium', context: 'Function transformations:', expression: '$f(x - h)$ shifts the graph {{0}} by $h$ units.', blanks: [ { accept: ['right'], size: 6 } ], explanation: '$f(x - h)$: horizontal shift right by $h$. $f(x + h)$: shift left.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each domain restriction to its cause:', pairs: [
      { left: 'Denominator = 0', right: 'Division by zero' },
      { left: 'Square root of negative', right: 'Not real' },
      { left: 'Log of non-positive', right: 'Undefined' }
    ] },
    { difficulty: 'medium', instruction: 'Match each function type to its main property:', pairs: [
      { left: 'One-to-one', right: 'Passes horizontal line test' },
      { left: 'Even function', right: '$f(-x) = f(x)$' },
      { left: 'Odd function', right: '$f(-x) = -f(x)$' },
      { left: 'Inverse exists', right: 'Function is one-to-one' }
    ] }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Functions Strategy</h4>
    <ol><li><strong>Domain:</strong> Start from $\\mathbb{R}$ and exclude values that produce division by zero, negative radicands under even roots, or non-positive logarithm arguments.</li>
    <li><strong>Composition:</strong> In $(f \\circ g)(x) = f(g(x))$, evaluate the inner function first by substituting the expression $g(x)$ for $x$ in $f$.</li>
    <li><strong>Inverse:</strong> Swap $x$ and $y$ in $y = f(x)$ and solve for $y$; an inverse function exists when $f$ is one-to-one on its domain.</li></ol></div>` }
},

/* TOPIC 4.2: Graphs & Transformations */
{
  id: 'graph-transformations',
  title: 'Graphs & Transformations',
  description: 'How shifting, stretching, reflecting, and compressing modify the graph of a function. Transformations let you graph complex functions from simple parent functions.',
  prereqRecap: [
    { term: 'Function', definition: 'A rule $f: A \\to B$ assigning each input exactly one output (Topic 4.1).' },
    { term: 'Coordinate Plane', definition: 'Two perpendicular number lines (axes) forming a plane. Points are $(x, y)$.' },
    { term: 'Graph', definition: 'The set of all points $(x, f(x))$ for $x$ in the domain. Visually represents the function.' }
  ],
  whyExists: { html: `
    <p><strong>Purpose of graph transformations.</strong> A small set of parent functions ($x^2$, $|x|$, $\\sqrt{x}$, $1/x$) generates a wide family of graphs through four operations: translation, scaling, compression, and reflection.</p>
    ${WHY('Parameters in $y = af(b(x-h)) + k$', '<p>Starting from a known graph $y = f(x)$, the general form $y = af(b(x-h)) + k$ modifies it systematically. Each constant $a, b, h, k$ controls a single geometric transformation, allowing the graph to be sketched directly from the parent curve.</p>')}
  ` },
  background: {
    title: 'Background and Use',
    tabs: [
      {
        title: 'Historical Context',
        content: '<p>Graph transformations build on analytic geometry, which represents plane curves as sets of coordinates satisfying equations such as $y = x^2$.</p><p>Function notation separates vertical and horizontal modifications. Adding $k$ outside the function in $f(x) + k$ shifts every output vertically, whereas subtracting $h$ inside the function in $f(x - h)$ shifts the required input horizontally.</p><p>Reading these parameters directly from an equation identifies translations, stretches, compressions, and reflections relative to the parent graph without plotting a full table of points.</p>'
      },
      {
        title: 'How to Read It',
        content: '<p>Outside changes affect output. In $f(x) + k$, every output increases by $k$, so the graph moves vertically. In $af(x)$, every output is multiplied by $a$, so vertical distances from the $x$-axis stretch or compress.</p><p>Inside changes affect input. In $f(x-h)$, the graph moves right by $h$ because the original input happens when $x-h$ reaches the old value. In $f(bx)$, features happen at smaller $x$-values when $b$ is larger than 1, so the graph compresses horizontally.</p>'
      },
      {
        title: 'Practical Grounding',
        content: '<p>The height of a projectile can be modeled by transforming the downward-opening parabola $f(t) = -t^2$. Adding parameters yields a vertex-form model such as $h(t) = -2(t - 3)^2 + 18$.</p><p>In $h(t) = -2(t - 3)^2 + 18$, replacing $t$ with $t - 3$ shifts the maximum from $t = 0$ to $t = 3$ seconds, multiplying by $-2$ narrows the parabola while keeping it opening downward, and adding $18$ sets the maximum height to $18$ units.</p><p>In general, vertex form $a(t - h)^2 + k$ gives the vertex $(h, k)$ directly, and the sign of $a$ determines whether the parabola opens upward or downward.</p>'
      }
    ]
  },
  concept: { html: `

<div class="math-diagram">
<svg viewBox="0 0 560 300" width="560" height="300" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="560" height="300" fill="transparent"/>
  <line x1="260" y1="44" x2="260" y2="244" stroke="#94a3b8" stroke-width="1"/>
  <line x1="42" y1="164" x2="392" y2="164" stroke="#94a3b8" stroke-width="1"/>
  <path d="M 95 216 Q 150 96 205 164 Q 260 224 330 102" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6,5"/>
  <path d="M 95 160 Q 150 40 205 108 Q 260 168 330 46" fill="none" stroke="#3b82f6" stroke-width="2.25"/>
  <path d="M 150 216 Q 205 96 260 164 Q 315 224 385 102" fill="none" stroke="#10b981" stroke-width="2.25"/>
  <path d="M 150 130 Q 178 196 205 164 Q 232 132 260 196" fill="none" stroke="#ef4444" stroke-width="2.25"/>

  <g font-family="Inter,sans-serif" font-size="12">
    <rect x="406" y="54" width="132" height="116" rx="6" fill="rgba(15,23,42,0.6)" stroke="#334155"/>
    <line x1="418" y1="78" x2="444" y2="78" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6,5"/>
    <text x="452" y="82" fill="#cbd5e1">f(x)</text>
    <line x1="418" y1="106" x2="444" y2="106" stroke="#3b82f6" stroke-width="2.25"/>
    <text x="452" y="110" fill="#93c5fd">f(x) + k</text>
    <line x1="418" y1="134" x2="444" y2="134" stroke="#10b981" stroke-width="2.25"/>
    <text x="452" y="138" fill="#6ee7b7">f(x - h)</text>
    <line x1="418" y1="158" x2="444" y2="158" stroke="#ef4444" stroke-width="2.25"/>
    <text x="452" y="162" fill="#fca5a5">f(bx)</text>
  </g>

  <g font-family="Inter,sans-serif" font-size="12" fill="#e2e8f0">
    <text x="42" y="268">Outside changes move or scale outputs.</text>
    <text x="42" y="286">Inside changes move or scale inputs.</text>
  </g>
</svg>
</div>
<p class="math-diagram-label">Graph transformations: vertical shift f(x)+c, horizontal shift f(x-h), horizontal compress f(2x)</p>

    <div class="callout callout-key"><h4>Standard Parent Functions</h4>
    <ul>
      <li>$f(x) = x$ (line), $f(x) = x^2$ (parabola), $f(x) = x^3$ (cubic)</li>
      <li>$f(x) = |x|$ (V-shape), $f(x) = \\sqrt{x}$ (half-parabola), $f(x) = \\frac{1}{x}$ (hyperbola)</li>
    </ul></div>
    <div class="callout callout-key"><h4>Transformation Rules</h4>
    <p>Starting from $y = f(x)$:</p>
    <ul>
      <li><strong>Vertical shift:</strong> $y = f(x) + k$ moves up $k$ units (down if $k \\lt 0$).</li>
      <li><strong>Horizontal shift:</strong> $y = f(x - h)$ moves right $h$ units (left if $h \\lt 0$).</li>
      <li><strong>Vertical stretch/compress:</strong> $y = af(x)$. $|a| \\gt 1$ stretches, $0 \\lt |a| \\lt 1$ compresses.</li>
      <li><strong>Horizontal stretch/compress:</strong> $y = f(bx)$. $|b| \\gt 1$ compresses, $0 \\lt |b| \\lt 1$ stretches.</li>
      <li><strong>Reflection over x-axis:</strong> $y = -f(x)$.</li>
      <li><strong>Reflection over y-axis:</strong> $y = f(-x)$.</li>
    </ul>
    ${WHY('Direction of horizontal shift $f(x-h)$', '<p>The expression $f(x - 3)$ takes the value $f(0)$ when $x - 3 = 0$, that is, at $x = 3$. Every point $(x_0, f(x_0))$ on the graph of $f$ moves to $(x_0 + 3, f(x_0))$ on the graph of $f(x - 3)$, shifting the graph right by $3$ units because $x$ must be $3$ units larger to supply the same input to $f$.</p>')}</div>
  ` },
  definition: { html: `<p><strong>Transformation:</strong> An operation that modifies a function\'s graph (position, shape, or orientation) without changing its fundamental behavior.</p><p><strong>Even Function:</strong> $f(-x) = f(x)$ (symmetric about y-axis). <strong>Odd Function:</strong> $f(-x) = -f(x)$ (symmetric about origin).</p>` },
  examples: [{
    title: 'Reading Transformations',
    problem: 'Describe all transformations of $y = -2(x+1)^2 + 3$ from the parent $y = x^2$.',
    steps: [
      { title: 'Horizontal shift', content: '$(x+1) = (x - (-1))$: shift left 1 unit.', why: '$h = -1$. The graph moves in the opposite direction of the sign inside the parentheses.' },
      { title: 'Vertical stretch', content: 'Factor of $|{-}2| = 2$: vertical stretch by 2.', why: 'Every $y$-value is multiplied by 2, making the parabola narrower.' },
      { title: 'Reflection', content: 'The negative sign ($-2$): reflect over the x-axis.', why: 'The parabola opens downward instead of upward.' },
      { title: 'Vertical shift', content: '$+3$: shift up 3 units. Vertex: $(-1, 3)$.', why: 'The $k = 3$ added outside moves every point up 3.' }
    ]
  }],
  flashCards: [
      { type: 'how', front: 'What does f(x)+c do?', back: 'Shifts the graph up by c units. Every y-value increases by c, leaving the shape unchanged.' },
      { type: 'how', front: 'What does f(x-h) do?', back: 'Shifts the graph right by h units, because x must be h units larger to produce the same output.' },
      { type: 'why', front: 'Why does -f(x) reflect over x-axis?', back: 'Negating the output flips positive y to negative and vice versa. Mirror image across x-axis.' },
      { type: 'how', front: 'What does f(2x) do?', back: 'Compresses horizontally by factor 2. Graph features happen at half the x-values.' }
    ],
    exercises: [
    { difficulty: 'easy', question: '$y = x^2 + 5$ is the graph of $y = x^2$ shifted:', options: ['Right 5', 'Left 5', 'Up 5', 'Down 5'], correctIndex: 2, hint: '<p>$+5$ is outside the function, so it is a vertical shift.</p>', correctExplanation: '$f(x) + 5$ shifts the graph up by 5 units.', wrongExplanations: { 0: 'A shift right by 5 units is written $f(x-5) = (x-5)^2$; here $+5$ is added outside the square.', 1: 'A shift left by 5 units is written $f(x+5) = (x+5)^2$; here $+5$ is added outside the square.', 3: 'Adding a positive constant $+5$ shifts the graph upward by 5 units.' } },
    { difficulty: 'easy', question: '$y = (x-3)^2$ has its vertex at:', options: ['$(0, 3)$', '$(3, 0)$', '$(-3, 0)$', '$(0, -3)$'], correctIndex: 1, hint: '<p>$f(x-h)$ shifts right by $h$. Vertex of $x^2$ is at origin.</p>', correctExplanation: 'Shift right 3: vertex at $(3, 0)$.', wrongExplanations: { 0: 'The shift is horizontal (inside the function), not vertical.', 2: 'In $(x - 3)^2$, $h = 3$, which shifts the graph right by 3 units; $(x + 3)^2$ shifts left.', 3: 'No vertical shift occurs. The vertex stays at $y = 0$.' } },
    { difficulty: 'medium', question: 'Which represents $y = x^2$ reflected over the x-axis and shifted up 4?', options: ['$y = -(x-4)^2$', '$y = -x^2 + 4$', '$y = (-x)^2 + 4$', '$y = -(x^2 + 4)$'], correctIndex: 1, hint: '<p>Reflect: $-f(x)$. Then shift up: $+4$.</p>', correctExplanation: 'Reflect: $-x^2$. Shift up 4: $-x^2 + 4$.', wrongExplanations: { 0: '$(x-4)^2$ is a horizontal shift, not a vertical one.', 2: '$(-x)^2 = x^2$ (reflecting over y-axis has no effect on $x^2$).', 3: '$-(x^2 + 4) = -x^2 - 4$, which shifts the graph down by 4 units.' } },
    { difficulty: 'medium', question: 'Is $f(x) = x^3 + x$ even, odd, or neither?', options: ['Even', 'Odd', 'Neither', 'Both'], correctIndex: 1, hint: '<p>Compute $f(-x)$ and compare to $f(x)$ and $-f(x)$.</p>', correctExplanation: '$f(-x) = (-x)^3 + (-x) = -x^3 - x = -(x^3 + x) = -f(x)$. Since $f(-x) = -f(x)$, $f$ is odd.', wrongExplanations: { 0: 'Even requires $f(-x) = f(x)$, but $f(-x) = -f(x) \\neq f(x)$.', 2: 'The calculation gives $f(-x) = -f(x)$ for all $x$, which is the definition of an odd function.', 3: 'A nonzero function cannot be both even and odd (except $f(x) = 0$).' } },
    { difficulty: 'hard', question: 'The graph of $y = 3|x + 2| - 1$ has vertex at:', options: ['$(2, -1)$', '$(-2, -1)$', '$(-2, 1)$', '$(2, 1)$'], correctIndex: 1, hint: '<p>Parent $|x|$ has vertex at origin. Apply shifts.</p>', correctExplanation: '$|x + 2| = |x - (-2)|$: shift left 2. Vertex at $(-2, 0)$. Then $-1$: shift down 1. Vertex: $(-2, -1)$.', wrongExplanations: { 0: 'Writing $x + 2 = x - (-2)$ gives $h = -2$, so the graph shifts left by 2 units.', 2: 'The vertical shift is $-1$ (down), not $+1$ (up).', 3: 'Both the horizontal and vertical shifts have the wrong sign here.' } },
    { difficulty: 'hard', question: 'If $f(x)$ passes through $(2, 5)$, what point is on $y = f(x - 3) + 1$?', options: ['$(5, 6)$', '$(-1, 6)$', '$(5, 4)$', '$(2, 6)$'], correctIndex: 0, hint: '<p>$f(x-3)$ shifts right 3. $+1$ shifts up 1. Transform the point $(2,5)$.</p>', correctExplanation: 'Right 3: $x = 2 + 3 = 5$. Up 1: $y = 5 + 1 = 6$. Point: $(5, 6)$.', wrongExplanations: { 1: 'The transformation $f(x - 3)$ shifts right by 3 units, giving $x = 2 + 3 = 5$.', 2: 'Up 1: $5 + 1 = 6$. You subtracted instead of adding.', 3: 'The $x$-coordinate changes too: $2 + 3 = 5$.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'The vertex of $y = (x-2)^2 + 5$ is at what point? Write as (x,y):', accept: ['(2,5)', '(2, 5)'], placeholder: '(x,y)', explanation: '$h=2, k=5$. Vertex: $(2,5)$.' },
    { difficulty: 'easy', question: 'Is $f(x) = x^4$ even, odd, or neither?', accept: ['even'], placeholder: 'even, odd, or neither', explanation: '$f(-x) = (-x)^4 = x^4 = f(x)$. Even function.' },
    { difficulty: 'medium', question: 'If $f(x)$ passes through $(3,8)$, what point is on $y = f(x) + 4$?', accept: ['(3,12)', '(3, 12)'], placeholder: '(x,y)', explanation: 'Vertical shift up 4: $(3, 8+4) = (3, 12)$.' },
    { difficulty: 'medium', question: 'What is the vertex of $y = |x + 4| - 2$? Write as (x,y):', accept: ['(-4,-2)', '(-4, -2)'], placeholder: '(x,y)', explanation: '$|x+4| = |x-(-4)|$: shift left 4, down 2. Vertex: $(-4, -2)$.' },
    { difficulty: 'hard', question: 'Describe: $y = -3(x-1)^2 + 7$. What is the maximum value of this function?', accept: [7, '7'], placeholder: 'Maximum value', explanation: 'Opens down ($a=-3$), vertex at $(1,7)$. Maximum value = 7.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Identify all transformations of $y = 2|x - 3| + 1$ from the parent $y = |x|$.', steps: [
      { content: 'Parent function: $y = |x|$ (V-shape, vertex at origin).' },
      { content: 'Inside: $(x-3)$ shifts the graph right by 3 units.' },
      { content: 'Coefficient 2: vertical stretch by a factor of 2.' },
      { content: 'Outside: $+1$ shifts the graph up by 1 unit.' },
      { content: 'Vertex: $(3, 1)$. No reflection because $a > 0$.' }
    ], explanation: 'Read transformations inside-to-outside: horizontal first, then vertical.' }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Complete the transformation rules:', expression: '$y = f(x) + k$ shifts the graph {{0}} by $k$ units. $y = f(x - h)$ shifts the graph {{1}} by $h$ units.', blanks: [ { accept: ['up', 'vertically up'], size: 6 }, { accept: ['right'], size: 6 } ], explanation: 'Vertical changes are outside $f$. Horizontal changes are inside, with opposite sign.' },
    { difficulty: 'medium', context: 'Identify the transformation type:', expression: '$y = -f(x)$ reflects over the {{0}}-axis. $y = f(-x)$ reflects over the {{1}}-axis.', blanks: [ { accept: ['x'], size: 3 }, { accept: ['y'], size: 3 } ], explanation: 'Negating $y$ (outside) = x-axis reflection. Negating $x$ (inside) = y-axis reflection.' }
  ],
  matching: [
    { difficulty: 'medium', instruction: 'Match each transformation to its effect:', pairs: [
      { left: '$f(x) + 3$', right: 'Shift up 3' },
      { left: '$f(x - 2)$', right: 'Shift right 2' },
      { left: '$-f(x)$', right: 'Reflect over x-axis' },
      { left: '$f(-x)$', right: 'Reflect over y-axis' },
      { left: '$3f(x)$', right: 'Vertical stretch by 3' }
    ] }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Transformations Strategy</h4>
    <ol><li><strong>Inside changes</strong> (acting on $x$): horizontal translations and scalings, where $f(x - h)$ shifts right by $h$ and $f(bx)$ scales horizontally by $1/b$.</li>
    <li><strong>Outside changes</strong> (acting on $y$): vertical translations and scalings, where $f(x) + k$ shifts up by $k$ and $af(x)$ scales vertically by $a$.</li>
    <li><strong>Order:</strong> Apply horizontal transformations inside the argument first, then vertical transformations outside.</li></ol></div>` }
},

/* TOPIC 4.3: Exponential & Logarithmic Functions */
{
  id: 'exponentials-logarithms',
  title: 'Exponential & Logarithmic Functions',
  description: 'Functions where the variable is in the exponent. Exponentials model growth/decay; logarithms are their inverses.',
  prereqRecap: [
    { term: 'Exponent', definition: 'In $a^n$, $n$ is the exponent. $a^n = a \\cdot a \\cdots a$ ($n$ times) for positive integers.' },
    { term: 'Inverse Function', definition: '$f^{-1}$ reverses $f$: if $f(a) = b$, then $f^{-1}(b) = a$ (Topic 4.1).' },
    { term: 'Domain/Range', definition: 'Domain = valid inputs, Range = actual outputs (Topic 4.1).' }
  ],
  whyExists: { html: `
    <p><strong>Exponential functions.</strong> Quantities whose rate of change is proportional to their current value follow exponential models, including population growth, radioactive decay, and compound interest.</p>
    <p><strong>Logarithmic functions.</strong> A logarithm recovers the exponent in an exponential equation: $\\log_2(8) = 3$ because $2^3 = 8$. Logarithms convert multiplication into addition, forming the basis of logarithmic scales and slide-rule computation.</p>
    ${WHY('The natural base $e \\approx 2.718$', '<p>The base $e = \\lim_{n \\to \\infty}(1 + 1/n)^n$ is the unique positive base for which the derivative of $a^x$ equals $a^x$ itself: $\\frac{d}{dx}e^x = e^x$. This property makes $e$ the standard base in calculus and continuous compounding.</p>')}
  ` },
  concept: { html: `
    <div class="callout callout-key"><h4>Exponential Function</h4>
    <p>$f(x) = a^x$ where $a \\gt 0, a \\neq 1$.</p>
    <ul>
      <li>Domain: $(-\\infty, \\infty)$. Range: $(0, \\infty)$. Always positive.</li>
      <li>$a \\gt 1$: growth. $0 < a \\lt 1$: decay.</li>
      <li>$y$-intercept: $(0, 1)$ because $a^0 = 1$.</li>
    </ul></div>
    <div class="callout callout-key"><h4>Logarithmic Function</h4>
    <p>$\\log_a(x) = y \\iff a^y = x$. The logarithm is the inverse of the exponential.</p>
    <ul>
      <li>Domain: $(0, \\infty)$. Range: $(-\\infty, \\infty)$.</li>
      <li>$\\ln(x) = \\log_e(x)$ (natural log). $\\log(x) = \\log_{10}(x)$ (common log).</li>
    </ul></div>
    <div class="callout callout-key"><h4>Logarithm Properties</h4>
    <p>For $x, y \\gt 0$, $a \\gt 0$, and $a \\neq 1$:</p>
    <ul>
      <li>$\\log_a(xy) = \\log_a(x) + \\log_a(y)$ (product rule)</li>
      <li>$\\log_a(x/y) = \\log_a(x) - \\log_a(y)$ (quotient rule)</li>
      <li>$\\log_a(x^n) = n \\log_a(x)$ (power rule)</li>
      <li>$\\log_a(a) = 1$ and $\\log_a(1) = 0$</li>
    </ul>
    ${WHY('Proof of the product rule $\\log_a(xy) = \\log_a(x) + \\log_a(y)$', '<p>Let $\\log_a(x) = m$ and $\\log_a(y) = n$. Then $x = a^m$ and $y = a^n$, so $xy = a^m \\cdot a^n = a^{m+n}$. By definition of the logarithm, $\\log_a(xy) = m + n = \\log_a(x) + \\log_a(y)$.</p>')}</div>
  ` },
  definition: { html: `<p><strong>$\\log_a(x)$:</strong> The exponent to which base $a$ must be raised to produce $x$. $\\log_a(x) = y \\iff a^y = x$.</p>` },
  examples: [{
    title: 'Solving Exponential and Log Equations',
    problem: 'Solve: (a) $3^{2x} = 81$. (b) $\\ln(x - 1) = 2$.',
    steps: [
      { title: 'Rewrite 81 as a power of 3', content: '$81 = 3^4$. So $3^{2x} = 3^4 \\Rightarrow 2x = 4 \\Rightarrow x = 2$.', why: 'When bases are equal, exponents must be equal: $a^m = a^n \\Rightarrow m = n$.' },
      { title: 'Convert log to exponential', content: '$\\ln(x-1) = 2 \\iff e^2 = x - 1 \\iff x = e^2 + 1 \\approx 8.389$.', why: '$\\log_a(y) = c \\iff a^c = y$. Here base is $e$.' }
    ]
  }],
  exercises: [
    { difficulty: 'easy', question: '$\\log_2(8) = $?', options: ['$2$', '$3$', '$4$', '$8$'], correctIndex: 1, hint: '<p>$2^? = 8$.</p>', correctExplanation: '$2^3 = 8$, so $\\log_2(8) = 3$.', wrongExplanations: { 0: '$2^2 = 4 \\neq 8$.', 2: '$2^4 = 16 \\neq 8$.', 3: '$\\log_2(8)$ is the exponent, not the argument.' } },
    { difficulty: 'easy', question: '$e^{\\ln 5} = $?', options: ['$e^5$', '$5$', '$\\ln 5$', '$5e$'], correctIndex: 1, hint: '<p>$e$ and $\\ln$ are inverse functions.</p>', correctExplanation: '$e^{\\ln x} = x$ for all $x \\gt 0$. So $e^{\\ln 5} = 5$.', wrongExplanations: { 0: '$e^{\\ln 5} \\neq e^5$. The $\\ln$ and $e$ cancel.', 2: 'The result is a number, not a logarithm.', 3: '$e$ and $\\ln$ cancel, leaving just 5.' } },
    { difficulty: 'medium', question: 'Simplify: $\\log_3(27) + \\log_3(9)$', options: ['$\\log_3(36)$', '$\\log_3(243)$', '$6$', '$8$'], correctIndex: 1, hint: '<p>$\\log_a(x) + \\log_a(y) = \\log_a(xy)$, or evaluate each separately.</p>', correctExplanation: '$\\log_3(27) = 3$ and $\\log_3(9) = 2$ (since $3^3 = 27$, $3^2 = 9$). Sum: $3 + 2 = 5$. Equivalently, product rule: $\\log_3(27 \\cdot 9) = \\log_3(243) = \\log_3(3^5) = 5$.', wrongExplanations: { 0: '$\\log_3(36)$: you added the arguments instead of multiplying.', 2: '$3 + 2 = 5$, not 6.', 3: '$\\log_3(27) = 3$, not 4.' } },
    { difficulty: 'medium', question: 'Solve: $5^x = 125$', options: ['$x = 25$', '$x = 5$', '$x = 3$', '$x = 2$'], correctIndex: 2, hint: '<p>$125 = 5^?$.</p>', correctExplanation: '$125 = 5^3$. So $5^x = 5^3 \\Rightarrow x = 3$.', wrongExplanations: { 0: '$x = 25 = 5^2$. But $5^{25}$ is enormous.', 1: '$5^5 = 3125 \\neq 125$.', 3: '$5^2 = 25 \\neq 125$.' } },
    { difficulty: 'hard', question: 'Solve: $\\log_2(x) + \\log_2(x-2) = 3$', options: ['$x = 4$', '$x = -2$', '$x = 4$ and $x = -2$', '$x = 8$'], correctIndex: 0, hint: '<p>Combine using product rule, convert to exponential, solve quadratic.</p>', correctExplanation: '$\\log_2(x(x-2)) = 3 \\Rightarrow x^2 - 2x = 8 \\Rightarrow x^2 - 2x - 8 = 0 \\Rightarrow (x-4)(x+2) = 0$. $x = 4$ or $x = -2$. But $\\log_2(-2)$ is undefined, so $x = -2$ is extraneous. Only $x = 4$.', wrongExplanations: { 1: '$x = -2$ gives $\\log_2(-2)$, which is undefined. Extraneous.', 2: '$x = -2$ is extraneous (log of negative). Only $x = 4$ is valid.', 3: '$x = 8$: $\\log_2(8) + \\log_2(6) = 3 + \\log_2(6) \\neq 3$.' } },
    { difficulty: 'hard', question: 'What is $\\log_a(a^{2x+1})$?', options: ['$a^{2x+1}$', '$2x + 1$', '$(2x+1)\\log_a(a)$', '$2x$'], correctIndex: 1, hint: '<p>$\\log_a(a^n) = n$.</p>', correctExplanation: '$\\log_a(a^{2x+1}) = 2x + 1$. The log and exponential are inverses.', wrongExplanations: { 0: 'That is $a^{2x+1}$ itself, not its logarithm.', 2: 'Correct but simplifies: $\\log_a(a) = 1$, so $(2x+1)(1) = 2x+1$.', 3: 'The logarithm returns the entire exponent $2x + 1$, including the constant term $+1$.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: '$\\log_5(25) =$?', accept: [2, '2'], placeholder: 'Enter a number', explanation: '$5^2 = 25$, so $\\log_5(25) = 2$.' },
    { difficulty: 'easy', question: '$\\ln(1) =$?', accept: [0, '0'], placeholder: 'Number', explanation: '$e^0 = 1$, so $\\ln(1) = 0$.' },
    { difficulty: 'medium', question: 'Solve: $2^x = 32$. $x =$?', accept: [5, '5'], placeholder: 'x = ?', explanation: '$32 = 2^5$, so $x = 5$.' },
    { difficulty: 'medium', question: 'Express $\\log_8(2)$ as a fraction:', accept: ['1/3'], placeholder: 'Fraction', explanation: '$8^{1/3} = 2$, so $\\log_8(2) = 1/3$.' },
    { difficulty: 'hard', question: 'Expand: $\\log_2(8x^3)$ using log properties. What is the result?', accept: ['3+3log2(x)', '3+3log_2(x)', '3+3log2x', '3+3log_2x'], placeholder: 'e.g. 1+7log2(x)', explanation: '$\\log_2(8) + \\log_2(x^3) = 3 + 3\\log_2(x)$.' },
    { difficulty: 'hard', question: 'Half-life formula: $N(t) = N_0 \\cdot (1/2)^{t/h}$. If $h = 5$ years, fraction remaining after 15 years:', accept: ['1/8', '0.125'], placeholder: 'Fraction', explanation: '$(1/2)^{15/5} = (1/2)^3 = 1/8$.' },
    { difficulty: 'easy', question: '$\\log_b x = 2.5$ and $\\log_b y = 1.3$. What is $\\log_b(xy)$?', accept: [3.8], placeholder: 'Number', hint: '<p>A logarithm turns a product into a sum.</p>', explanation: '$\\log_b(xy) = \\log_b x + \\log_b y = 2.5 + 1.3 = 3.8$.' },
    { difficulty: 'hard', question: '$\\log_b x = 4$ and $\\log_b y = 5$. What is $\\log_b \\frac{x^3}{y}$?', accept: [7], placeholder: 'Number', hint: '<p>Treat the power and the quotient one after the other.</p>', explanation: '$\\log_b \\frac{x^3}{y} = 3\\log_b x - \\log_b y = 3 \\cdot 4 - 5 = 7$.' },
    { difficulty: 'easy', question: '$\\log_{10}(100) =$?', accept: [2, '2'], placeholder: 'Number', explanation: '$10^2 = 100$. $\\log_{10}(100) = 2$.' },
    { difficulty: 'medium', question: 'Continuous compounding: $A = Pe^{rt}$. If $P = 1000, r = 0.05, t = 10$:', accept: ['1648.72', '1648.7', '1649'], placeholder: 'Amount', explanation: '$1000 e^{0.5} \\approx 1648.72$.' },
    { difficulty: 'hard', question: 'How many digits does the number $2^{50}$ have? Use $\\log_{10} 2 \\approx 0.301$.', accept: [16], placeholder: 'Number', hint: '<p>Find the power of 10 that equals the number.</p>', explanation: '$50 \\cdot 0.301 \\approx 15.05$, so $2^{50} \\approx 10^{15.05}$. A number between $10^{15}$ and $10^{16}$ has $15 + 1 = 16$ digits.' },
    { difficulty: 'medium', question: 'A bank pays 6% interest per year and adds it 12 times a year in equal parts. By which factor does the money grow each time?', accept: [1.005], placeholder: 'e.g. 1.02', hint: '<p>Split the yearly rate into equal parts.</p>', explanation: 'Each time the bank adds $\\frac{6}{12} = 0.5$ percent. The factor is $1 + \\frac{0.5}{100} = 1.005$.' },
    { difficulty: 'easy', question: '$\\log_4(64) =$?', accept: [3, '3'], placeholder: 'Number', explanation: '$4^3 = 64$.' },
    { difficulty: 'hard', question: 'Natural log: $\\ln(e^{-2}) =$?', accept: [-2, '-2'], placeholder: 'Number', explanation: '$\\ln(e^{-2}) = -2$.' },
    { difficulty: 'medium', question: '$\\log_2 90$ lies between two whole numbers that follow each other. What is the smaller one?', accept: [6], placeholder: 'Number', hint: '<p>Find the powers just below and just above the number.</p>', explanation: '$2^{6} = 64$ and $2^{7} = 128$. The number 90 lies between them, so its logarithm lies between 6 and 7.' },
    { difficulty: 'hard', question: 'Solve: $2^{x+1} = 16$. $x =$?', accept: [3, '3'], placeholder: 'Number', explanation: '$2^{x+1} = 2^4$. $x + 1 = 4$. $x = 3$.' },
    { difficulty: 'medium', question: '$e^{\\ln 4 + \\ln 9} =$?', accept: [36], placeholder: 'Number', hint: '<p>Turn the sum of the logarithms into one logarithm.</p>', explanation: '$\\ln 4 + \\ln 9 = \\ln(4 \\cdot 9) = \\ln 36$, and $e^{\\ln 36} = 36$.' },
    { difficulty: 'hard', question: 'Solve: $\\log_x(64) = 3$. $x =$?', accept: [4, '4'], placeholder: 'Number', explanation: '$x^3 = 64$. $x = 4$.' },
    { difficulty: 'medium', question: 'A machine loses 20% of its value each year. It costs 4500 dollars now. What is it worth after 2 years, in dollars?', accept: [2880], placeholder: 'Number', hint: '<p>Each year multiplies the value by the same factor.</p>', explanation: 'Each year leaves the factor $1 - \\frac{20}{100} = 0.8$. After 2 years the value is $4500 \\cdot 0.8^2 = 2880$ dollars.' },
    { difficulty: 'hard', question: 'Half-life of 100g substance: after 3 half-lives, remaining:', accept: ['12.5', '12.5g'], placeholder: 'Grams', explanation: '$100 \\to 50 \\to 25 \\to 12.5$g.' },
    { difficulty: 'medium', question: 'A population grows from 400 to 900 in 2 years and is multiplied by the same factor each year. What is the yearly factor?', accept: [1.5], placeholder: 'Number', hint: '<p>The total factor is the yearly factor raised to a power.</p>', explanation: 'The total factor is $\\frac{900}{400} = 2.25$. A factor $q$ with $q^2 = 2.25$ is $q = 1.5$.' },
    { difficulty: 'medium', question: 'The number of users of an app follows $N(t) = \\frac{2000}{1 + 9 \\cdot 2^{-t}}$, with $t$ in months. How many users are there at the start?', accept: [200], placeholder: 'Number', hint: '<p>Put $t = 0$ into the formula.</p>', explanation: 'At $t = 0$ the power $2^0$ equals 1. So $N(0) = \\frac{2000}{1 + 9} = 200$.' },
    { difficulty: 'easy', question: 'Decay rate 3%: multiplier is:', accept: ['0.97'], placeholder: 'Number', explanation: '$1 - 0.03 = 0.97$.' },
    { difficulty: 'medium', question: '$\\log_{10} 2 \\approx 0.301$ and $\\log_{10} 7 \\approx 0.845$. What is $\\log_2 7$, to two decimals?', accept: [2.81], tolerance: 0.011, placeholder: 'Number', hint: '<p>Divide two logarithms with the same base.</p>', explanation: '$\\log_2 7 = \\frac{\\log_{10} 7}{\\log_{10} 2} \\approx \\frac{0.845}{0.301} \\approx 2.81$.' },
    { difficulty: 'medium', question: 'Solve: $\\log_2 x - \\log_2 5 = 3$. $x =$?', accept: [40], placeholder: 'Number', hint: '<p>Combine the two logarithms into one.</p>', explanation: '$\\log_2 \\frac{x}{5} = 3$ means $\\frac{x}{5} = 2^3 = 8$. So $x = 5 \\cdot 8 = 40$.' },
    { difficulty: 'hard', question: 'Solve: $3^{2x} = 27$. $x =$?', accept: ['3/2', '1.5'], placeholder: 'Number', explanation: '$3^{2x} = 3^3$. $2x = 3$. $x = 3/2$.' },
    { difficulty: 'medium', question: 'A value grows by the factor $e^{0.05t}$ in $t$ years. After how many years has it doubled? Use $\\ln 2 \\approx 0.693$ and round to one decimal.', accept: [13.9], tolerance: 0.051, placeholder: 'Number', hint: '<p>The value has doubled when the factor equals 2.</p>', explanation: '$e^{0.05t} = 2$ means $0.05t = \\ln 2$. So $t \\approx \\frac{0.693}{0.05} \\approx 13.9$ years.' },
    { difficulty: 'hard', question: '$2^{2x} - 18 \\cdot 2^x + 32 = 0$ has two solutions. What is the larger one?', accept: [4], placeholder: 'Number', hint: '<p>Write $u = 2^x$, so that $2^{2x} = u^2$.</p>', explanation: 'With $u = 2^x$ the equation reads $u^2 - 18u + 32 = 0$, or $(u - 2)(u - 16) = 0$. The larger value is $2^x = 16$, so $x = 4$.' }
  ],
  matching: [
    { difficulty: 'medium', instruction: 'Match each log property to its formula:', pairs: [
      { left: 'Product Rule', right: '$\\log(xy) = \\log x + \\log y$' },
      { left: 'Quotient Rule', right: '$\\log(x/y) = \\log x - \\log y$' },
      { left: 'Power Rule', right: '$\\log(x^n) = n \\log x$' },
      { left: 'Inverse', right: '$\\log_a(a^x) = x$' }
    ] }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4> Exp/Log Strategy</h4>
    <ol><li><strong>Convert:</strong> $\\log_a(x) = y \\iff a^y = x$. Switch between forms as needed.</li>
    <li><strong>Same base:</strong> $a^m = a^n \\Rightarrow m = n$.</li>
    <li><strong>Log properties</strong> convert products/quotients/powers to sums/differences/multiples.</li>
    <li><strong>Check for extraneous solutions</strong> (log arguments must be positive).</li></ol></div>` }
},

/* TOPIC 4.4: Polynomial & Rational Function Graphs */
{
  id: 'poly-rational-graphs',
  title: 'Polynomial & Rational Function Graphs',
  description: 'End behavior, zeros, multiplicity, and asymptotes for polynomial and rational function graphs.',
  prereqRecap: [
    { term: 'Polynomial', definition: '$p(x) = a_n x^n + \\cdots + a_0$, degree $n$, leading term $a_n x^n$.' },
    { term: 'Rational Expression', definition: '$\\frac{P(x)}{Q(x)}$ where $P, Q$ are polynomials.' },
    { term: 'Factoring', definition: 'Writing a polynomial as a product.' },
    { term: 'Domain', definition: 'Valid inputs. Rational functions: exclude where denominator = 0 (Topic 4.1).' }
  ],
  whyExists: { html: `
    <p><strong>Purpose of graph analysis.</strong> Analyzing a function's graph identifies its zeros, intervals of increase and decrease, asymptotes, and end behavior directly from its algebraic structure.</p>
  ` },
  concept: { html: `

<div class="math-diagram">
<svg viewBox="0 0 400 200" width="400" height="200" xmlns="http://www.w3.org/2000/svg">
  <line x1="100" y1="100" x2="100" y2="195" stroke="#94a3b8" stroke-width="0.5"/>
  <line x1="20" y1="180" x2="180" y2="180" stroke="#94a3b8" stroke-width="0.5"/>
  <path d="M 30 30 Q 60 180 100 120 Q 140 60 170 170" fill="none" stroke="#3b82f6" stroke-width="2"/>
  <text x="100" y="15" fill="#e2e8f0" font-size="9" text-anchor="middle" font-family="Inter,sans-serif">Odd degree: opposite ends</text>
  <line x1="300" y1="100" x2="300" y2="195" stroke="#94a3b8" stroke-width="0.5"/>
  <line x1="220" y1="180" x2="380" y2="180" stroke="#94a3b8" stroke-width="0.5"/>
  <path d="M 230 30 Q 260 180 300 120 Q 340 60 370 30" fill="none" stroke="#10b981" stroke-width="2"/>
  <text x="300" y="15" fill="#e2e8f0" font-size="9" text-anchor="middle" font-family="Inter,sans-serif">Even degree: same ends</text>
</svg>
</div>
<p class="math-diagram-label">End behavior: odd-degree polynomials go in opposite directions; even-degree go in the same direction</p>

    <div class="callout callout-key"><h4>Polynomial End Behavior</h4>
    <p>Determined by the <strong>leading term</strong> $a_n x^n$:</p>
    <ul>
      <li>Degree even, $a_n \\gt 0$: $\\uparrow \\uparrow$ (both ends up)</li>
      <li>Degree even, $a_n \\lt 0$: $\\downarrow \\downarrow$ (both ends down)</li>
      <li>Degree odd, $a_n \\gt 0$: $\\downarrow \\uparrow$ (left down, right up)</li>
      <li>Degree odd, $a_n \\lt 0$: $\\uparrow \\downarrow$ (left up, right down)</li>
    </ul>
    <p>A degree-$n$ polynomial has at most $n$ real zeros and at most $n-1$ turning points.</p></div>
    <div class="callout callout-key"><h4>Zeros and Multiplicity</h4>
    <p>If $(x-r)^k$ is a factor, then $r$ is a zero with <strong>multiplicity $k$</strong>.</p>
    <ul>
      <li>Odd multiplicity: graph crosses the x-axis at $x = r$.</li>
      <li>Even multiplicity: graph touches and bounces off the x-axis at $x = r$.</li>
      <li>Higher multiplicity = flatter approach to the x-axis near $r$.</li>
    </ul></div>
    <div class="callout callout-key"><h4>Rational Root Theorem</h4>
    <p>For $a_n x^n + \\cdots + a_0 = 0$ with integer coefficients, any rational root $p/q$ (in lowest terms) satisfies:</p>
    <p>$p$ divides $a_0$ (constant) and $q$ divides $a_n$ (leading coefficient).</p>
    ${WHY('Using the Rational Root Theorem', '<p>The theorem produces a finite list of candidate rational roots to test. For $2x^3 - 3x^2 + 1 = 0$, the possible rational roots are $\\pm\\{1, 1/2\\}$. Testing candidates locates rational roots, allowing the polynomial to be factored into lower-degree factors.</p>')}</div>
    <div class="callout callout-key"><h4>Intermediate Value Theorem (IVT)</h4>
    <p>If $f$ is continuous on $[a,b]$ and $f(a)$ and $f(b)$ have opposite signs, then $f(c) = 0$ for some $c \\in (a,b)$.</p>
    <p>Application: to show a polynomial has a root between two values, evaluate at both and check for a sign change.</p></div>
    <div class="callout callout-key"><h4>Rational Function Asymptotes</h4>
    <ul>
      <li><strong>Vertical Asymptotes:</strong> $x = a$ where denominator = 0 (after cancellation). Holes occur when the factor cancels.</li>
      <li><strong>Horizontal Asymptote:</strong> Compare degrees: deg(num) < deg(den): $y = 0$. Equal degrees: $y = \\frac{\\text{leading coeff of num}}{\\text{leading coeff of den}}$.</li>
      <li><strong>Oblique (Slant) Asymptote:</strong> When deg(num) = deg(den) + 1, perform polynomial long division. The quotient (ignoring remainder) is the oblique asymptote.</li>
    </ul>
    ${WHY('Origin of asymptotes', '<p>Vertical asymptotes occur as $x \\to a$ where $Q(a) = 0$ and the numerator is nonzero, forcing $|f(x)| \\to \\infty$. Horizontal asymptotes arise as $x \\to \\pm\\infty$ because the highest-degree terms determine the ratio. Oblique asymptotes occur when the numerator degree exceeds the denominator degree by $1$, so the quotient approaches a linear function.</p>')}</div>
  ` },
  definition: { html: `<p><strong>Asymptote:</strong> A line that the graph approaches but never (or rarely) reaches.</p><p><strong>Zero/Root:</strong> A value $r$ where $f(r) = 0$.</p>` },
  examples: [{
    title: 'Analyzing a Rational Function',
    problem: 'Sketch the key features of $f(x) = \\frac{2x}{x^2 - 1}$.',
    steps: [
      { title: 'Factor denominator', content: '$x^2 - 1 = (x+1)(x-1)$. Vertical asymptotes at $x = -1$ and $x = 1$.', why: 'Denominator zero at $x = \\pm 1$, numerator nonzero there.' },
      { title: 'Horizontal asymptote', content: 'deg(num) = 1 < deg(den) = 2, so $y = 0$.', why: 'When the denominator grows faster, the fraction shrinks to 0.' },
      { title: 'Zeros', content: '$2x = 0 \\Rightarrow x = 0$. The only x-intercept is $(0, 0)$.', why: 'Set numerator = 0.' },
      { title: 'Symmetry', content: '$f(-x) = \\frac{-2x}{x^2-1} = -f(x)$, so the function is odd.', why: 'Graph is symmetric about the origin.' }
    ]
  }],
  exercises: [
    { difficulty: 'easy', question: 'What is the end behavior of $f(x) = -x^3$?', options: ['Both ends up', 'Both ends down', 'Left up, right down', 'Left down, right up'], correctIndex: 2, hint: '<p>Odd degree, negative leading coefficient.</p>', correctExplanation: 'Odd degree: opposite ends. Negative leading coefficient: right end goes down, left goes up.', wrongExplanations: { 0: 'Both up requires even degree with positive leading coefficient.', 1: 'Both down requires even degree with negative leading coefficient.', 3: 'That would be positive leading coefficient with odd degree.' } },
    { difficulty: 'easy', question: 'The vertical asymptote of $f(x) = \\frac{1}{x+5}$ is:', options: ['$x = 5$', '$x = -5$', '$y = 0$', '$y = 5$'], correctIndex: 1, hint: '<p>Set denominator = 0.</p>', correctExplanation: '$x + 5 = 0 \\Rightarrow x = -5$.', wrongExplanations: { 0: '$x + 5 = 0$ gives $x = -5$, not $+5$.', 2: '$y = 0$ is the horizontal asymptote, not vertical.', 3: 'Vertical asymptotes are of the form $x = c$.' } },
    { difficulty: 'medium', question: 'If $f(x) = (x-1)^2(x+3)$, what happens at $x = 1$?', options: ['Crosses x-axis', 'Touches and bounces', 'Vertical asymptote', 'No intersection'], correctIndex: 1, hint: '<p>What is the multiplicity of the zero at $x = 1$?</p>', correctExplanation: '$(x-1)^2$: multiplicity 2 (even). Even multiplicity means the graph touches and bounces.', wrongExplanations: { 0: 'Crosses occurs at odd multiplicity. Here multiplicity is 2 (even).', 2: 'Asymptotes occur in rational functions, not polynomials.', 3: '$f(1) = 0$, so the graph does intersect the x-axis at $x = 1$.' } },
    { difficulty: 'medium', question: 'Horizontal asymptote of $f(x) = \\frac{3x^2 + 1}{x^2 - 4}$:', options: ['$y = 0$', '$y = 3$', '$y = -3$', 'No horizontal asymptote'], correctIndex: 1, hint: '<p>Compare degrees and leading coefficients.</p>', correctExplanation: 'Same degree (2). Ratio of leading coefficients: $3/1 = 3$. HA: $y = 3$.', wrongExplanations: { 0: '$y = 0$ applies when deg(num) < deg(den).', 2: 'Both leading coefficients are positive: $3/1 = 3$, not $-3$.', 3: 'When numerator and denominator have equal degree, a horizontal asymptote exists at the ratio of their leading coefficients.' } },
    { difficulty: 'hard', question: 'How many real zeros can $f(x) = x^4 - 1$ have?', options: ['4', '2', '1', '0'], correctIndex: 1, hint: '<p>Factor completely over $\\mathbb{R}$.</p>', correctExplanation: '$x^4 - 1 = (x^2+1)(x^2-1) = (x^2+1)(x+1)(x-1)$. Because $x^2 + 1 = 0$ has no real roots, the real zeros are $x = 1$ and $x = -1$ (two real zeros).', wrongExplanations: { 0: 'A degree-4 polynomial has at most 4 real zeros; since $x^2 + 1 \\gt 0$ for all real $x$, only 2 real zeros occur here.', 2: 'Both $x = 1$ and $x = -1$ are zeros.', 3: '$f(1) = 0$, so there is at least one real zero.' } },
    { difficulty: 'hard', question: 'Does $f(x) = \\frac{x^2-4}{x-2}$ have a vertical asymptote at $x = 2$?', options: ['Yes', 'No, it has a hole at $x = 2$', 'No, it is defined at $x = 2$', 'Cannot determine'], correctIndex: 1, hint: '<p>Factor and simplify. Does the factor cancel?</p>', correctExplanation: '$\\frac{(x+2)(x-2)}{x-2} = x+2$ for $x \\neq 2$. Canceling the common factor $(x-2)$ produces a <strong>hole</strong> (removable discontinuity) at $x = 2$ rather than a vertical asymptote.', wrongExplanations: { 0: 'The common factor cancels. Only non-canceling zeros of the denominator create vertical asymptotes.', 2: '$f(2) = \\frac{0}{0}$ is indeterminate, so the function is undefined at $x = 2$.', 3: 'It is determinable: factor and check for cancellation.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'What is the vertical asymptote of $f(x) = \\frac{1}{x-3}$?', accept: ['x=3', 'x = 3', '3'], placeholder: 'x = ?', explanation: '$x - 3 = 0 \\Rightarrow x = 3$.' },
    { difficulty: 'easy', question: 'What is the degree of $f(x) = 4x^3 - x + 7$?', accept: [3, '3'], placeholder: 'Enter a number', explanation: 'Highest power of $x$ is 3.' },
    { difficulty: 'medium', question: 'What is the horizontal asymptote of $f(x) = \\frac{5x}{x+1}$?', accept: ['y=5', 'y = 5', '5'], placeholder: 'y = ?', explanation: 'Same degree: $y = 5/1 = 5$.' },
    { difficulty: 'medium', question: 'Find all real zeros of $f(x) = x^3 - 4x$:', accept: ['0, 2, -2', '-2, 0, 2', '0,2,-2', '0, -2, 2'], placeholder: 'List zeros', explanation: '$x(x^2-4) = x(x-2)(x+2) = 0$. Zeros: $x = -2, 0, 2$.' },
    { difficulty: 'hard', question: 'How many turning points can a degree-5 polynomial have at most?', accept: [4, '4'], placeholder: 'Enter a number', explanation: 'At most $n-1 = 4$ turning points for degree $n$.' },
    { difficulty: 'hard', question: 'Does $f(x) = \\frac{x^2 + 1}{x^2 - 4}$ have a horizontal asymptote? If yes, $y =$?', accept: ['y=1', 'y = 1', '1'], placeholder: 'y = ? or no', explanation: 'Same degree (2). Ratio of leading coefficients: $1/1 = 1$. HA: $y = 1$.' },
    { difficulty: 'medium', question: 'At how many of its zeros does the graph of $f(x) = (x + 2)^2 (x - 1)^3 (x - 5)^5$ cross the $x$-axis?', accept: [2], placeholder: 'Number', hint: '<p>At a zero with an even power, the graph touches the axis and turns back.</p>', explanation: 'The graph crosses the axis at a zero with an odd exponent and only touches it at a zero with an even one. The exponents are even, odd, odd, so the graph crosses 2 times.' },
    { difficulty: 'medium', question: 'At which $x$ does $f(x) = \\frac{(x - 2)(x + 3)}{(x - 2)(x - 7)}$ have a vertical asymptote?', accept: [7], placeholder: 'Number', hint: '<p>Cancel the common factor before you look at the denominator.</p>', explanation: 'The factor $x - 2$ cancels, so $x = 2$ is only a hole. The factor $x - 7$ stays in the denominator, so the asymptote is at $x = 7$.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Find all asymptotes of $f(x) = \\frac{2x+1}{x-3}$.', steps: [
      { content: 'Vertical asymptote: Set denominator = 0. $x - 3 = 0 \\Rightarrow x = 3$.' },
      { content: 'Horizontal asymptote: Degrees are equal (both 1).' },
      { content: 'Ratio of leading coefficients: $\\frac{2}{1} = 2$.' },
      { content: 'Horizontal asymptote: $y = 2$.' },
      { content: 'Final: VA at $x = 3$, HA at $y = 2$.' }
    ], explanation: 'For rational functions: VA from denominator zeros, HA from degree comparison.' },
    { difficulty: 'hard', question: 'Sketch features of $f(x) = \\frac{x^2 - 9}{x^2 - x - 6}$.', steps: [
      { content: 'Factor: $\\frac{(x-3)(x+3)}{(x-3)(x+2)}$.' },
      { content: '$(x-3)$ cancels: hole at $x = 3$, not a VA.' },
      { content: 'Simplified: $\\frac{x+3}{x+2}$ for $x \\neq 3$.' },
      { content: 'VA: $x + 2 = 0 \\Rightarrow x = -2$.' },
      { content: 'HA: Same degree, ratio $= 1/1 = 1$. So $y = 1$.' },
      { content: 'Hole value: $f(3) = \\frac{6}{5} = 1.2$. Hole at $(3, 1.2)$.' },
      { content: 'Zero: $x + 3 = 0 \\Rightarrow x = -3$.' }
    ], explanation: 'Always factor first. Common factors create holes, remaining denominator zeros create VAs.' },
    { difficulty: 'hard', question: 'Find all zeros of $f(x) = x^3 - 3x^2 + 2x$.', steps: [
      { content: 'Factor out $x$: $x(x^2 - 3x + 2)$.' },
      { content: 'Factor quadratic: $x(x-1)(x-2)$.' },
      { content: 'Zeros: $x = 0, 1, 2$.' }
    ], explanation: 'Factor completely first. Each factor gives a zero.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Analyze $f(x) = (x-1)^2(x+2)^3$.', parts: [
      { question: 'What is the degree of this polynomial?', accept: [5, '5'], placeholder: 'Degree', explanation: 'Multiply degrees: $2 + 3 = 5$.' },
      { question: 'What is the end behavior? (up-up, down-down, down-up, up-down)', accept: ['down-up', 'down up'], placeholder: 'One of the four', explanation: 'Degree 5 (odd), positive leading coefficient: left down, right up.' },
      { question: 'What happens at $x = 1$? (crosses or bounces)', accept: ['bounces', 'touches', 'bounce'], placeholder: 'crosses or bounces', explanation: 'Multiplicity 2 (even): graph bounces off the x-axis.' },
      { question: 'What happens at $x = -2$? (crosses or bounces)', accept: ['crosses', 'cross'], placeholder: 'crosses or bounces', explanation: 'Multiplicity 3 (odd): graph crosses the x-axis with a flattening.' }
    ], completionMessage: 'Multiplicity determines behavior at zeros: even = bounce, odd = cross.' }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Complete the asymptote rules:', expression: 'If $\\deg(\\text{num}) < \\deg(\\text{den})$, the horizontal asymptote is $y =$ {{0}}.', blanks: [ { accept: ['0'], size: 3 } ], explanation: 'When the denominator grows faster, the ratio approaches 0.' },
    { difficulty: 'medium', context: 'Polynomial zeros:', expression: 'A zero with multiplicity 2 means the graph {{0}} the x-axis. A zero with multiplicity 3 means the graph {{1}} the x-axis.', blanks: [ { accept: ['touches', 'bounces off', 'bounces'], size: 10 }, { accept: ['crosses'], size: 8 } ], explanation: 'Even multiplicity: touch/bounce. Odd multiplicity: cross.' }
  ],
  matching: [
    { difficulty: 'medium', instruction: 'Match end behavior to polynomial type:', pairs: [
      { left: 'Even degree, $a_n \\gt 0$', right: 'Both ends up' },
      { left: 'Even degree, $a_n \\lt 0$', right: 'Both ends down' },
      { left: 'Odd degree, $a_n \\gt 0$', right: 'Left down, right up' },
      { left: 'Odd degree, $a_n \\lt 0$', right: 'Left up, right down' }
    ] }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Graph Analysis Strategy</h4>
    <ol><li><strong>End behavior:</strong> Look at leading term only.</li>
    <li><strong>Zeros:</strong> Factor, set = 0. Check multiplicity for cross vs. bounce.</li>
    <li><strong>Asymptotes:</strong> Vertical from denominator zeros (after cancellation). Horizontal from degree comparison.</li>
    <li><strong>Holes:</strong> Common factors that cancel between numerator and denominator produce removable discontinuities rather than vertical asymptotes.</li></ol></div>` }
}

] // end topics array
}); // end module push
})();
