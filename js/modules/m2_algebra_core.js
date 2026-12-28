/* ============================================================
   MODULE 2: Beginning Algebra (5 topics)
   ============================================================ */
(function() {
if (!window.MATH_MODULES) window.MATH_MODULES = [];

const WHY = (title, body) => `<div class="why-box"><div class="why-box-header" onclick="MathEngine.toggleWhyBox(this)">${title}</div><div class="why-box-body">${body}</div></div>`;

window.MATH_MODULES.push({
id: 'beginning-algebra',
order: 2,
title: 'Beginning Algebra',
description: 'Using letters for unknown numbers. Solving equations, graphing lines, and working with inequalities. Requires: arithmetic.',
topics: [

/* ============================================================
   TOPIC 2.1: Variables, Expressions & Order of Operations
   ============================================================ */
{
  id: 'variables-expressions',
  title: 'Variables, Expressions & Order of Operations',
  description: 'The transition from arithmetic to algebra: using letters to represent unknown quantities and the rules for evaluating expressions.',
  prereqRecap: [
    { term: 'Number', definition: 'An abstract object used to count or measure. Natural numbers: $0, 1, 2, \\ldots$ Integers include negatives: $\\ldots, -2, -1, 0, 1, 2, \\ldots$.' },
    { term: 'Operation', definition: 'A rule that takes numbers and produces a number: addition (+), subtraction (-), multiplication (*), division (/).' },
    { term: 'Expression', definition: 'A combination of numbers, variables, and operations without an equals sign, such as $3x + 5$.' },
    { term: 'Equation', definition: 'A statement that two expressions are equal: $3x + 5 = 14$. Contains an equals sign (=).' }
  ],
  whyExists: { html: `
    <p><strong>Purpose of variables:</strong> Arithmetic evaluates specific expressions such as $3 + 5$, whereas algebra solves general problems such as finding $x$ when $x + 5 = 8$. A variable is a letter representing an unknown or varying number.</p>
    <p>Variables turn a calculation into a general method. The equation $F = ma$ relates force, mass, and acceleration across all objects that fit the model rather than a single case.</p>
    ${WHY('Letter notation', '<p>Symbolic algebra replaced lengthy verbal procedures with compact notation. Letters such as $x, y, z$ commonly denote unknowns, while $a, b, c$ commonly denote constants. Any letter may be chosen, provided each symbol keeps a consistent meaning throughout the calculation.</p>')}
  ` },
  background: {
    title: 'Background and Use',
    tabs: [
      {
        title: 'Historical Development',
        content: '<p>Algebra developed to solve recurring problems involving unknown quantities. Early solutions stated procedures in prose: start with the total, reverse the added amount, then divide by the multiplier. Verbal procedures solve one problem type at a time while obscuring the underlying structure.</p><p>Symbolic notation makes that structure explicit. The equation $ax + b = c$ separates three roles: $x$ is the unknown, $a$ scales the unknown, and $b$ shifts the result. Once written in this form, the same solving method applies across cost, distance, mixture, and geometry problems.</p><p>Symbolic form compresses a long procedure into a compact expression that can be checked, transformed, and reused systematically.</p>'
      },
      {
        title: 'Conceptual Thread',
        content: '<p>A variable stands for an unknown, changing, or general numerical quantity. The expression $3x + 5$ specifies a fixed sequence of operations: multiply the input by 3, then add 5.</p><p>Order of operations fixes how expressions are evaluated. In $2 + 3 \\times 4$, multiplication precedes addition, yielding $14$. Parentheses override that default: $(2 + 3) \\times 4$ adds $2$ and $3$ first, then multiplies by $4$, yielding $20$.</p><p>In an algebraic expression, each symbol keeps one role throughout the problem: a coefficient scales, a constant shifts, and a variable holds the unknown. Solving an equation reverses those operations in opposite order.</p>'
      },
      {
        title: 'Practical Grounding',
        content: '<p>Consider a ride-share fare with a $4$ starting fee and $1.50$ per mile. Let $m$ represent miles traveled and let $C$ represent total cost. The pricing rule is $C = 4 + 1.5m$.</p><p>The formula answers specific questions by substitution. A $12$ mile trip costs $C = 4 + 1.5(12) = 4 + 18 = 22$, so the fare is $22$ dollars before taxes or tips. The same formula also solves inverse questions: if the budget is $31$, then $31 = 4 + 1.5m$, so $27 = 1.5m$ and $m = 18$.</p><p>The practical method has three steps. Name the changing quantity, write the relationship in symbols, and use inverse operations to isolate the unknown. This makes the problem checkable: substituting $m = 18$ gives $4 + 1.5(18) = 31$.</p>'
      }
    ]
  },
  hook: { html: `<div class="callout callout-puzzle"><h4>Example: Reversing Operations</h4>
    <p>To find the unknown in $? + 7 = 15$, reverse the addition of $7$ by subtracting $7$ from $15$ to obtain $8$.</p>
    <p>In the two-step equation $3 \\cdot ? - 5 = 43$, reversing the operations in opposite order adds $5$ to obtain $48$ and then divides by $3$ to obtain $16$. Replacing $?$ with a letter such as $x$ turns this calculation into a systematic algebraic method.</p></div>` },
  concept: { html: `
    <div class="callout callout-key"><h4>Key Vocabulary</h4>
    <ul>
      <li><strong>Variable:</strong> A letter representing an unknown or varying quantity. $x$, $y$, $n$, $t$ are common choices.</li>
      <li><strong>Constant:</strong> A fixed number. In $3x + 5$, the number 5 is a constant.</li>
      <li><strong>Coefficient:</strong> The number multiplied by a variable. In $3x$, the coefficient is 3. In $x$ (alone), the coefficient is 1.</li>
      <li><strong>Term:</strong> A product of numbers and variables. $3x$, $-5y^2$, and $7$ are all terms.</li>
      <li><strong>Like Terms:</strong> Terms with the same variable(s) raised to the same power(s). $3x$ and $7x$ are like terms; $3x$ and $3x^2$ are unlike terms.</li>
    </ul></div>
    <div class="callout callout-key"><h4>Order of Operations (PEMDAS/BODMAS)</h4>
    <p>When an expression contains multiple operations, evaluate in this order:</p>
    <ol>
      <li><strong>P</strong>arentheses (innermost first)</li>
      <li><strong>E</strong>xponents (powers and roots)</li>
      <li><strong>M</strong>ultiplication and <strong>D</strong>ivision (left to right)</li>
      <li><strong>A</strong>ddition and <strong>S</strong>ubtraction (left to right)</li>
    </ol>
    ${WHY('Order of operations convention', '<p>Order of operations is a standard convention that removes ambiguity. Without a fixed rule, $2 + 3 \\times 4$ could mean $(2+3) \\times 4 = 20$ or $2 + (3 \\times 4) = 14$. By convention, multiplication precedes addition, so $2 + 3 \\times 4 = 14$ across mathematics, science, and computing.</p>')}</div>
    <div class="callout callout-key"><h4>Combining Like Terms</h4>
    <p>$3x + 5x = (3+5)x = 8x$ (by the distributive property).</p>
    <p>$4x^2 + 3x - 2x^2 + 7x = (4-2)x^2 + (3+7)x = 2x^2 + 10x$.</p>
    ${WHY('Combining like terms via the distributive property', '<p>The <strong>distributive property</strong> justifies combining like terms: $3x + 5x = (3+5)x = 8x$, factoring out the common variable part. Terms with different variables or exponents, such as $x$ and $x^2$, share no common factor of the same degree and remain separate terms.</p>')}</div>
  ` },
  definition: { html: `
    <p><strong>Algebraic Expression:</strong> A mathematical phrase containing numbers, variables, and operations. No equals sign.</p>
    <p><strong>Evaluating an Expression:</strong> Substituting specific values for variables and computing the result using order of operations.</p>
    <p><strong>Simplifying an Expression:</strong> Combining like terms and applying properties to write the expression in a shorter equivalent form.</p>
  ` },
  examples: [{
    title: 'Evaluating and Simplifying',
    problem: 'Evaluate $3x^2 - 2x + 4$ when $x = -2$, then simplify $5(2x - 3) + 4x$.',
    steps: [
      { title: 'Substitute $x = -2$', content: '$3(-2)^2 - 2(-2) + 4$', why: 'Replace every $x$ with $(-2)$. Use parentheses around negative numbers to avoid sign errors.' },
      { title: 'Apply exponents first', content: '$3(4) - 2(-2) + 4 = 12 + 4 + 4 = 20$', why: 'The parentheses include the minus sign in the base, so $(-2)^2 = (-2)(-2) = 4$, whereas $-2^2 = -4$.' },
      { title: 'Simplify $5(2x-3) + 4x$', content: '$10x - 15 + 4x = 14x - 15$', why: 'Distribute the 5: $5 \\cdot 2x = 10x$, $5 \\cdot (-3) = -15$. Then combine like terms: $10x + 4x = 14x$.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is a variable?', back: 'A letter representing an unknown quantity. In 3x+5, x is the variable. It stands for a number we want to find.' },
      { type: 'why', front: 'Why use letters for unknowns?', back: 'Variables obey arithmetic rules such as $x + x = 2x$ and express general relationships valid for all permitted numbers.' },
      { type: 'define', front: 'Expression vs Equation?', back: 'An expression has no equals sign (such as $3x + 5$) and is simplified or evaluated. An equation contains an equals sign (such as $3x + 5 = 14$) and is solved for the unknown.' },
      { type: 'how', front: 'How do you combine like terms?', back: 'Same variable, same power: add coefficients. $3x + 7x = 10x$. Cannot combine 3x and $3x^2$ (different powers).' },
      { type: 'why', front: 'Why can we add the same thing to both sides?', back: 'By the Addition Property of Equality, if $a = b$, then $a + c = b + c$ for any real number $c$.' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'In the expression $7x^2 - 3x + 9$, what is the coefficient of $x$?', options: ['7', '-3', '9', '2'], correctIndex: 1, hint: '<p>The coefficient is the number directly multiplied by $x$ (not $x^2$).</p>', correctExplanation: 'The term containing $x$ (to the first power) is $-3x$. The coefficient is $-3$.', wrongExplanations: { 0: '7 is the coefficient of $x^2$, not $x$.', 2: '9 is a constant term (no variable attached).', 3: '2 is the exponent on $x^2$, not a coefficient.' } },
    { difficulty: 'easy', question: 'Evaluate: $2 + 3 \\times 4$', options: ['20', '14', '24', '9'], correctIndex: 1, hint: '<p>Order of operations: multiplication before addition.</p>', correctExplanation: 'Multiplication first: $3 \\times 4 = 12$. Then addition: $2 + 12 = 14$.', wrongExplanations: { 0: 'You added first: $(2+3) \\times 4 = 20$. Multiplication comes before addition.', 2: '$24 = 2 \\times 3 \\times 4$. The $+$ is addition, not multiplication.', 3: 'No standard order of operations produces 9 here.' } },
    { difficulty: 'medium', question: 'Simplify: $3(x + 4) - 2(x - 1)$', options: ['$x + 14$', '$x + 10$', '$5x + 10$', '$x + 3$'], correctIndex: 0, hint: '<p>Distribute both constants, then combine like terms.</p>', correctExplanation: '$3x + 12 - 2x + 2 = x + 14$. Distributing $-2$ across $(x - 1)$ gives $-2x + 2$ because $(-2)(-1) = +2$.', wrongExplanations: { 1: 'Check your distribution of $-2(-1)$. It is $+2$, not $-2$.', 2: 'You did not subtract the $2x$ term. $3x - 2x = x$, not $5x$.', 3: '$12 + 2 = 14$, not $3$.' } },
    { difficulty: 'medium', question: 'Evaluate $(-3)^2 - 3^2$:', options: ['0', '18', '-18', '6'], correctIndex: 0, hint: '<p>$(-3)^2$ means $(-3)(-3)$, while $-3^2$ means $-(3^2)$. But here we have $3^2$ without a leading negative.</p>', correctExplanation: '$(-3)^2 = 9$ and $3^2 = 9$. So $9 - 9 = 0$.', wrongExplanations: { 1: '$(-3)^2 = 9$, not $-9$. The parentheses square the entire $-3$.', 2: 'Both terms equal 9 (not one being $-9$), so the difference is 0.', 3: 'The result is 0 because both squares produce the same value.' } },
    { difficulty: 'hard', question: 'Simplify: $2x - [3 - (4x + 1)]$', options: ['$6x - 2$', '$-2x + 4$', '$6x - 4$', '$2x - 4$'], correctIndex: 0, hint: '<p>Work from the innermost grouping outward. First simplify $(4x+1)$, then apply the outer subtraction.</p>', correctExplanation: 'Inner: $3 - (4x+1) = 3 - 4x - 1 = 2 - 4x$. Outer: $2x - (2-4x) = 2x - 2 + 4x = 6x - 2$.', wrongExplanations: { 1: 'The bracket introduces a double negative: $-[-(4x)] = +4x$, giving $6x$, not $-2x$.', 2: '$3 - 1 = 2$, then $-(2) = -2$, not $-4$.', 3: 'You missed the double negation on $4x$. $2x + 4x = 6x$.' } },
    { difficulty: 'hard', question: 'If $x = -1$ and $y = 3$, evaluate $\\frac{x^2 - 2xy + y^2}{x + y}$:', options: ['8', '2', '4', '-8'], correctIndex: 0, hint: '<p>Notice that $x^2 - 2xy + y^2 = (x-y)^2$.</p>', correctExplanation: '$(x-y)^2 = (-1-3)^2 = (-4)^2 = 16$. $x+y = -1+3 = 2$. $\\frac{16}{2} = 8$.', wrongExplanations: { 1: 'Numerator is $(-4)^2 = 16$, not $4$. Then $16/2 = 8$.', 2: '$(-1-3)^2 = 16$, not $8$. Remember to square the $-4$.', 3: 'The numerator is positive ($(-4)^2 = 16$), and the denominator is positive ($2$). Result is $+8$.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'Simplify: $5x + 3x$', accept: ['8x'], placeholder: 'e.g. 21x', explanation: '$5x + 3x = 8x$ (combine like terms).' },
    { difficulty: 'easy', question: 'Evaluate $2^4$:', accept: [16, '16'], placeholder: 'Enter a number', explanation: '$2^4 = 2 \\times 2 \\times 2 \\times 2 = 16$.' },
    { difficulty: 'medium', question: 'Simplify: $4(2x - 3) + 5$', accept: ['8x-7', '8x - 7'], placeholder: 'e.g. 5x+9', hint: '<p>Distribute the 4, then combine constants.</p>', explanation: '$8x - 12 + 5 = 8x - 7$.' },
    { difficulty: 'hard', question: 'If $x = -2$, evaluate $x^3 - 3x^2 + 2x - 1$:', accept: [-25, '-25'], placeholder: 'Enter a number', explanation: '$(-2)^3 - 3(-2)^2 + 2(-2) - 1 = -8 - 12 - 4 - 1 = -25$.' },
    { difficulty: 'easy', question: 'Solve: $x - 7 = 3$. $x =$?', accept: [10, '10'], placeholder: 'Number', explanation: '$x = 3 + 7 = 10$.' },
    { difficulty: 'medium', question: 'Solve: $\\frac{x}{4} = 5$. $x =$?', accept: [20, '20'], placeholder: 'Number', explanation: '$x = 5 \\times 4 = 20$.' },
    { difficulty: 'easy', question: 'A taxi ride costs 4 dollars at the start and 3 dollars for each km. Write the price of a ride of $x$ km as an expression.', accept: ['3x+4'], placeholder: 'e.g. 10x+15', hint: '<p>The price per km counts once for every km.</p>', explanation: 'The $x$ km cost $3 \\cdot x$ dollars. Add the 4 dollars at the start: $3x + 4$.' },
    { difficulty: 'medium', question: 'Solve: $3(x + 2) = 21$. $x =$?', accept: [5, '5'], placeholder: 'Number', explanation: '$3x + 6 = 21$. $3x = 15$. $x = 5$.' },
    { difficulty: 'medium', question: 'Simplify: $7x - (2x - 5)$', accept: ['5x+5'], placeholder: 'e.g. 11x+20', hint: '<p>The minus sign belongs to every term in the bracket.</p>', explanation: 'Without the bracket the signs change: $7x - 2x + 5$. Then $7x - 2x = 5x$, so the result is $5x + 5$.' },
    { difficulty: 'easy', question: 'Solve: $x + 5 = 12$. $x =$?', accept: [7, '7'], placeholder: 'Number', explanation: '$x = 12 - 5 = 7$.' },
    { difficulty: 'hard', question: 'What is the value of $(3x)^2 - 3x^2$ at $x = 4$?', accept: [96], placeholder: 'Number', hint: '<p>A square belongs only to what stands directly in front of it.</p>', explanation: 'In $(3x)^2$ the whole product is squared: $12^2 = 144$. In $3x^2$ only $x$ is squared: $3 \\cdot 16 = 48$. The difference is $144 - 48 = 96$.' },
    { difficulty: 'medium', question: '$2x + 3y = 7$. What is $8x + 12y$?', accept: [28], placeholder: 'Number', hint: '<p>Compare the coefficients of both expressions.</p>', explanation: 'Both coefficients are 4 times as large: $8x + 12y = 4(2x + 3y)$. So the value is $4 \\cdot 7 = 28$.' },
    { difficulty: 'hard', question: 'Evaluate $50 - 2(x - 3)^2$ at $x = 7$.', accept: [18], placeholder: 'Number', hint: '<p>First the bracket, then the square, then the multiplication, and the subtraction last.</p>', explanation: 'The bracket is $7 - 3 = 4$, and its square is $16$. Then $2 \\cdot 16 = 32$ and $50 - 32 = 18$.' },
    { difficulty: 'easy', question: 'Distributive property: $3(x + 4) =$?', accept: ['3x+12', '3x + 12'], placeholder: 'Expression', explanation: '$3 \\cdot x + 3 \\cdot 4 = 3x + 12$.' },
    { difficulty: 'hard', question: 'Matches form a row of 12 squares. Each side is one match, and neighbors share one match. How many matches does the row need?', accept: [37], placeholder: 'Number', hint: '<p>How many matches does each further shape add?</p>', explanation: 'The first shape needs 4 matches, and every further one adds 3. With $n$ shapes that is $3 \\cdot n + 1$, so the row needs $3 \\cdot 12 + 1 = 37$ matches.' },
    { difficulty: 'medium', question: 'Profit formula: Revenue $-$ Cost. If $R = 5x$ and $C = 2x + 100$, at which $x$ do revenue and cost match? Enter a fraction or round to 1 decimal.', accept: [100 / 3], tolerance: 0.05, placeholder: 'Units', explanation: '$5x = 2x + 100$. $3x = 100$. $x = 100/3 \\approx 33.3$.' },
    { difficulty: 'easy', question: 'Evaluate: $-5 + 8 =$?', accept: [3, '3'], placeholder: 'Number', explanation: '$-5 + 8 = 3$.' },
    { difficulty: 'medium', question: '$4(x + 7) - 4x$ has the same value for every $x$. Which value?', accept: [28], placeholder: 'Number', hint: '<p>Remove the bracket first. What happens to the terms with x?</p>', explanation: '$4(x + 7) = 4x + 4 \\cdot 7$. The terms $4x$ and $-4x$ cancel, and $4 \\cdot 7 = 28$ is left.' },
    { difficulty: 'medium', question: 'Simple interest: $I = Prt$. $P = 1000, r = 0.05, t = 3$. $I =$?', accept: [150, '150'], placeholder: 'Interest', explanation: '$1000(0.05)(3) = 150$.' },
    { difficulty: 'medium', question: '$5x + kx - 3x = 8x$ for every $x$. What is $k$?', accept: [6], placeholder: 'Number', hint: '<p>Add and subtract only the numbers in front of x.</p>', explanation: 'Compare the coefficients: $5 + k - 3 = 8$. So $k = 8 - 5 + 3 = 6$.' },
    { difficulty: 'easy', question: '$15 - (-3) =$?', accept: [18, '18'], placeholder: 'Number', explanation: 'Subtracting negative = adding: $15 + 3 = 18$.' },
    { difficulty: 'medium', question: 'A rectangle is $x$ cm wide, and it is 6 cm longer than wide. Write its perimeter as an expression without brackets.', accept: ['4x+12'], placeholder: 'e.g. 3x+50', hint: '<p>Go once around the rectangle.</p>', explanation: 'The sides are $x$ and $x + 6$, and each occurs twice: $2x + 2(x + 6) = 4x + 12$.' },
    { difficulty: 'easy', question: 'Solve: $3x = 18$. $x =$?', accept: [6, '6'], placeholder: 'Number', explanation: '$x = 18/3 = 6$.' },
    { difficulty: 'hard', question: 'The numbers $5, 8, 11, 14, \\ldots$ grow by the same step each time. Write an expression for the number at position $n$.', accept: ['3n+2', '5+3(n-1)'], placeholder: 'e.g. 20n-15', hint: '<p>By how much do the numbers grow? Then test your expression with n = 1.</p>', explanation: 'The step is 3, so the expression starts with $3n$. At $n = 1$ the value must be 5, and $3 + 2 = 5$. The expression is $3n + 2$.' },
    { difficulty: 'easy', question: 'Evaluate: $2^5 =$?', accept: [32, '32'], placeholder: 'Number', explanation: '$2^5 = 32$.' },
    { difficulty: 'medium', question: 'Evaluate $x^2 - 2xy$ at $x = -3$ and $y = 4$.', accept: [33], placeholder: 'Number', hint: '<p>Put each negative number in brackets.</p>', explanation: '$(-3)^2 = 9$, and $2 \\cdot (-3) \\cdot 4 = -24$. Subtracting a negative number means adding: $9 + 24 = 33$.' },
    { difficulty: 'easy', question: 'Average of 10, 20, 30:', accept: [20, '20'], placeholder: 'Number', explanation: '$(10+20+30)/3 = 20$.' },
    { difficulty: 'medium', question: 'The formula $F = \\frac{9}{5}C + 32$ changes degrees Celsius into degrees Fahrenheit. What is $F$ for $C = 20$?', accept: [68], placeholder: 'Number', hint: '<p>Multiply first, and add after that.</p>', explanation: '$\\frac{9}{5} \\cdot 20 = 36$, and $36 + 32 = 68$.' },
    { difficulty: 'medium', question: 'Proportion: $\\frac{3}{x} = \\frac{6}{10}$. $x =$?', accept: [5, '5'], placeholder: 'Number', explanation: '$6x = 30$. $x = 5$.' },
    { difficulty: 'hard', question: 'Harmonic mean of $a$ and $b$: $H = \\frac{2ab}{a+b}$. $H(3,6) =$?', accept: [4, '4'], placeholder: 'Number', explanation: '$H = 12/3 = 4$.' },
    { difficulty: 'medium', question: 'Evaluate $|x - 4| - |x + 9|$ at $x = -6$.', accept: [7], placeholder: 'Number', hint: '<p>Work out what stands between the bars first.</p>', explanation: 'Between the bars are $-6 - 4 = -10$ and $-6 + 9 = 3$. Their absolute values are 10 and 3, and $10 - 3 = 7$.' },
    { difficulty: 'easy', question: 'Simplify: $7x + 2y - 4x + 5y$', accept: ['3x+7y'], placeholder: 'e.g. 20x+30y', hint: '<p>Only terms with the same letter can be added.</p>', explanation: 'The terms with $x$ give $7x - 4x = 3x$, and the terms with $y$ give $2y + 5y = 7y$. The result is $3x + 7y$.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each operation to its PEMDAS priority (1=first, 6=last):', pairs: [
      { left: 'Parentheses', right: '1st priority' },
      { left: 'Exponents', right: '2nd priority' },
      { left: 'Multiplication', right: '3rd priority' },
      { left: 'Addition', right: '5th priority' }
    ] }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Simplify $4(2x - 3) - 3(x + 1)$ step by step.', steps: [
      { content: 'Distribute 4: $8x - 12$.' },
      { content: 'Distribute $-3$: $-3x - 3$.' },
      { content: 'Combine: $8x - 3x = 5x$.' },
      { content: 'Constants: $-12 - 3 = -15$.' },
      { content: 'Result: $5x - 15$.' }
    ], explanation: 'Distributive property, then combine like terms.' }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Distributive property:', expression: '$a(b + c) = ab +$ {{0}}', blanks: [ { accept: ['ac'], size: 4 } ], explanation: '$a(b+c) = ab + ac$.' },
    { difficulty: 'medium', context: 'Combining like terms:', expression: '$7x^2 + 3x - 2x^2 + x =$ {{0}} $+$ {{1}}', blanks: [ { accept: ['5x^2'], size: 5 }, { accept: ['4x'], size: 4 } ], explanation: '$7x^2 - 2x^2 = 5x^2$ and $3x + x = 4x$.' },
    { difficulty: 'medium', context: 'Slope-intercept form:', expression: 'The equation $y = mx + b$ has slope {{0}} and y-intercept {{1}}.', blanks: [ { accept: ['m'], size: 3 }, { accept: ['b'], size: 3 } ], explanation: '$m$ is the slope, $b$ is the y-intercept.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'A rectangle has length $2x + 3$ and width $x - 1$.', parts: [
      { question: 'Perimeter $P = 2l + 2w =$?', accept: ['6x+4', '6x + 4'], placeholder: 'Simplified expression', explanation: '$2(2x+3) + 2(x-1) = 4x+6+2x-2 = 6x+4$.' },
      { question: 'Area $A = l \\cdot w =$?', accept: ['2x^2+x-3', '2x^2 + x - 3'], placeholder: 'Expanded product', explanation: '$(2x+3)(x-1) = 2x^2-2x+3x-3 = 2x^2+x-3$.' }
    ], completionMessage: 'Expressions model geometric quantities.' },
    { difficulty: 'medium', question: 'Solve the inequality $2x - 3 > 5$.', parts: [
      { question: 'Add 3 to both sides: $2x >$ ?', accept: [8, '8'], placeholder: 'Number', explanation: '$2x > 8$.' },
      { question: 'Divide by 2: $x >$ ?', accept: [4, '4'], placeholder: 'Number', explanation: '$x > 4$.' }
    ], completionMessage: 'Solve linear inequalities like equations, but flip the sign when multiplying/dividing by a negative.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Expression Strategy</h4>
    <ol><li><strong>PEMDAS/BODMAS</strong>: Parentheses, exponents, multiply or divide, add or subtract.</li>
    <li><strong>Distribution:</strong> $a(b+c) = ab + ac$. Watch signs: $-2(x-3) = -2x + 6$.</li>
    <li><strong>Like Terms:</strong> Only combine terms with identical variable parts. $3x + 5x = 8x$, but $3x + 5x^2$ cannot be simplified.</li></ol></div>` }
},

/* ============================================================
   TOPIC 2.2: Solving Linear Equations in One Variable
   ============================================================ */
{
  id: 'linear-equations-one-var',
  title: 'Solving Linear Equations in One Variable',
  description: 'Methods for isolating a variable in a one-variable linear equation, checking solutions, and identifying identities and contradictions.',
  foundationRefs: [
    { moduleId: 'foundations', topicId: 'basic-arithmetic', note: 'Division by a nonzero quantity reverses multiplication; keep track of the units and what is known.' },
    { moduleId: 'foundations', topicId: 'proof-techniques', note: 'A reversible step preserves the full solution set; a one-way step needs a separate check.' }
  ],
  prereqRecap: [
    { term: 'Variable', definition: 'A letter representing an unknown quantity. Example: $x$ in $2x + 3 = 7$ (Topic 2.1).' },
    { term: 'Expression', definition: 'A combination of numbers, variables, and operations without an equals sign (Topic 2.1).' },
    { term: 'Equation', definition: 'A statement that two expressions are equal: $\\text{left side} = \\text{right side}$.' },
    { term: 'Inverse Operation', definition: 'An operation that "undoes" another. Addition and subtraction are inverses. Multiplication and division are inverses. $+5$ is undone by $-5$; $\\times 3$ is undone by $\\div 3$.' }
  ],
  whyExists: { html: `
    <p><strong>Purpose of linear equations.</strong> An equation states an algebraic condition that an unknown value must satisfy. For example, if an item costs $x$ dollars with $8\\%$ tax and a total of $54$ dollars, the condition $1.08x = 54$ yields $x = 50$.</p>
    <p>Equations express quantitative relationships in science, engineering, and economics. The concepts of equality and solution sets extend to quadratic, exponential, and differential equations, though each class requires its own methods and domain conditions.</p>
    ${WHY('Operations on both sides of an equation', '<p>If $A = B$, applying the same operation to both sides preserves equality: $A + c = B + c$ and $A \\cdot c = B \\cdot c$ for any real $c$. These are the <strong>addition and multiplication properties of equality</strong>. Dividing both sides by $c$ requires $c \\neq 0$; multiplying by zero preserves equality while discarding information about the original solutions.</p>')}
  ` },
  hook: { html: `<div class="callout callout-puzzle"><h4>Example: Preserving Equality Step by Step</h4>
    <p>Suppose two equal masses satisfy $2x + 5 = 13$ grams. Subtracting $5$ grams from both sides preserves equality and gives $2x = 8$. Dividing both sides by $2$ gives $x = 4$.</p>
    <p>Applying the same invertible operation to both sides produces an equivalent equation with the same solution set.</p></div>` },
  formalDefinitions: [
      { term: 'Linear Equation', symbol: '$ax + b = 0$', definition: 'An equation where the variable appears only to the first power. General form: $ax + b = 0$ where $a \\neq 0$. Has exactly one solution: $x = -b/a$.' },
      { term: 'Solution Set', symbol: '$\\{x : ax + b = 0\\}$', definition: 'The set of all values of $x$ that make the equation true. For $ax+b=0$ with $a\\neq0$, it contains exactly one real value. A general equation $ax+b=cx+d$ can instead simplify to a contradiction with no solution, or an identity true for every real number.' },
      { term: 'Equivalent Equations', symbol: '', definition: 'Two equations with identical solution sets. Operations that preserve equivalence: adding/subtracting the same value from both sides, multiplying/dividing both sides by a nonzero constant.' }
    ],
    graphExplorer: [
      { latex: 'y = 2x + 1' },
      { latex: 'y = -x + 3' },
      { latex: 'y = 0.5x - 2' }
    ],
    background: {
      title: 'Equality and Solution Sets',
      content: '<p>An equation states that two expressions are equal. <strong>Solving</strong> an equation means finding all values of the variable that make the statement true.</p><p><strong>Addition Property of Equality:</strong> If $a = b$, then $a + c = b + c$ for any real number $c$. Subtracting $c$ is equivalent to adding $-c$, so adding or subtracting the same quantity on both sides preserves the solution set.</p><p><strong>Multiplication Property of Equality:</strong> If $a = b$, then $ac = bc$ for any real $c$. Dividing by $c$ reverses multiplication only when $c \\neq 0$. Multiplying by zero loses information because $0 \\cdot 5 = 0 \\cdot 7$ does not imply $5 = 7$.</p><p>Reversible steps preserve the exact solution set. Non-reversible steps, such as squaring both sides, can introduce extraneous candidates that must be checked in the original equation.</p>'
    },
    mathGrammar: [
      { question: 'Why do we "do the same thing to both sides"?', answer: 'If two expressions are equal, applying the same operation to both sides keeps them equal. For example, adding $5$ to both sides of $x - 5 = 12$ preserves equality and yields $x = 17$. Applying an operation to only one side changes the equation and alters its solutions.' },
      { question: 'How do I decide which operation to use?', answer: 'Identify the operations applied to the variable and apply their inverse operations. Addition ($x + 3 = 7$) is undone by subtraction, subtraction ($x - 5 = 2$) is undone by addition, multiplication ($3x = 12$) is undone by division, and division ($x/4 = 3$) is undone by multiplication.' },
      { question: 'What does "isolate the variable" mean?', answer: 'Isolating the variable means rewriting the equation so the variable stands alone on one side and a constant stands on the other. In $3x + 5 = 14$, subtracting $5$ gives $3x = 9$, and dividing by $3$ gives $x = 3$.' },
      { question: 'When is an equation unsolvable?', answer: 'When simplification leads to a false statement like $0 = 5$. This means no value of $x$ makes the equation true. Example: $2x + 1 = 2x + 5$ simplifies to $1 = 5$, which is never true.' },
      { question: 'What does a variable represent?', answer: 'A variable can represent an unknown, a changing quantity, or a general input. Its meaning depends on the problem. In the particular equation $3x+2=11$, the solution is the specific value $x=3$.' }
    ],
    concept: { html: `

<div class="math-diagram">
<svg viewBox="0 0 400 250" width="400" height="250" xmlns="http://www.w3.org/2000/svg">
  <line x1="40" y1="220" x2="380" y2="220" stroke="#94a3b8" stroke-width="1"/>
  <line x1="60" y1="20" x2="60" y2="230" stroke="#94a3b8" stroke-width="1"/>
  <line x1="80" y1="200" x2="340" y2="60" stroke="#3b82f6" stroke-width="2.5"/>
  <line x1="120" y1="178" x2="260" y2="178" stroke="#10b981" stroke-width="1.5" stroke-dasharray="6,4"/>
  <line x1="260" y1="178" x2="260" y2="102" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="6,4"/>
  <text x="185" y="195" fill="#10b981" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">run = Δx</text>
  <text x="275" y="145" fill="#ef4444" font-size="13" font-family="Inter,sans-serif">rise = Δy</text>
  <circle cx="120" cy="178" r="4" fill="#f59e0b"/>
  <text x="100" y="170" fill="#f59e0b" font-size="11" font-family="Inter,sans-serif">(x₁, y₁)</text>
  <circle cx="260" cy="102" r="4" fill="#f59e0b"/>
  <text x="265" y="95" fill="#f59e0b" font-size="11" font-family="Inter,sans-serif">(x₂, y₂)</text>
  <text x="380" y="80" fill="#3b82f6" font-size="14" text-anchor="end" font-family="Inter,sans-serif">y = mx + b</text>
  <text x="190" y="30" fill="#e2e8f0" font-size="14" font-family="Inter,sans-serif" text-anchor="middle">slope m = rise / run = Δy / Δx</text>
</svg>
</div>
<p class="math-diagram-label">The slope of a line: rise over run between two points</p>

    <div class="callout callout-key"><h4>Equality, reversibility, and division</h4>
    <p>An equation describes which values make two expressions equal. Applying the same defined operation to equal values preserves equality, but it does not automatically preserve <em>all and only</em> the original solutions. To reverse multiplication, the multiplier must be nonzero.</p>
    <p>For example, $5x=20$ has $x=4$ because $20/5=4$. But $0x=0$ is true for every real $x$, while $0x=6$ has no solution. Dividing either equation by zero is not a way to distinguish these cases. Multiplying both sides of $x=2$ by zero produces $0=0$, which is true for every $x$ and has lost the original information.</p>
    <p>Squaring gives another one-way step: $x=2$ implies $x^2=4$, but $x^2=4$ also admits $x=-2$. If a method introduces possible extra solutions, substitute each candidate into the original equation. This is the same distinction used when canceling factors, taking inverse functions, or solving a physical model with constraints.</p></div>
    <div class="callout callout-key"><h4>The Equation-Solving Algorithm</h4>
    <ol>
      <li><strong>Simplify</strong> each side separately (distribute, combine like terms).</li>
      <li><strong>Collect variable terms</strong> on one side (usually left) by adding/subtracting.</li>
      <li><strong>Collect constant terms</strong> on the other side by adding/subtracting.</li>
      <li><strong>Isolate the variable</strong> by dividing (or multiplying) both sides by its coefficient.</li>
      <li><strong>Check</strong> by substituting the solution back into the original equation.</li>
    </ol></div>
    <div class="callout callout-key"><h4>Special Cases</h4>
    <ul>
      <li><strong>Identity:</strong> Simplifying gives $0 = 0$ or $x = x$. The equation is true for all values, yielding infinitely many solutions.</li>
      <li><strong>Contradiction:</strong> Simplifying gives $0 = 5$ or another false equality. No solution exists.</li>
    </ul>
    ${WHY('Special cases of linear equations', '<p>A linear equation $ax + b = cx + d$ has a unique solution when $a \\neq c$. When $a = c$ and $b = d$, every real number satisfies the equation (an identity). When $a = c$ and $b \\neq d$, no real number satisfies it (a contradiction).</p>')}</div>
  
    ${WHY('Reversing the order of operations', '<p>Expressions are evaluated in PEMDAS order, so solving reverses that sequence: undo addition or subtraction first, then multiplication or division. In $3x + 5 = 14$, subtract $5$ first to obtain $3x = 9$, then divide by $3$ to obtain $x = 3$.</p>')}
    ${WHY('Meaning of no solution', '<p>An equation has no solution when valid algebraic steps reduce it to a false statement such as $0 = 5$. For example, $2(x + 1) = 2x + 5$ simplifies to $2 = 5$, showing that no real value of $x$ satisfies the equation. Graphically, $y = 2x + 2$ and $y = 2x + 5$ are parallel lines that never intersect.</p>')}` },
  definition: { html: `
    <p><strong>Linear Equation in One Variable:</strong> An equation that can be written as $ax + b = 0$ where $a \\neq 0$. The solution is $x = -\\frac{b}{a}$.</p>
    <p><strong>Solution:</strong> A value of the variable that makes the equation a true statement.</p>
    <p><strong>Equivalent Equations:</strong> Equations with the same solution set. $2x = 6$ and $x = 3$ are equivalent.</p>
  ` },
  examples: [{
    title: 'A fixed charge and a rate',
    problem: 'A trip costs 6 dollars plus 4 dollars per kilometer. The total is 26 dollars. How far was the trip?',
    steps: [
      { title: 'Name the unknown and build the equation', content: 'Let $d$ be distance in kilometers. The stated charge gives $6+4d=26$ dollars.', why: 'The rate times distance has units $(\\text{dollars}/\\text{km})(\\text{km})=\\text{dollars}$.' },
      { title: 'Undo the operations', content: 'Subtract the fixed charge: $4d=20$. Divide by the nonzero rate: $d=5$ km.', why: 'Division asks how many kilometers of 4 dollars each fit into the 20-dollar distance charge.' },
      { title: 'Check and change a condition', content: 'At 5 km the charge is $6+4(5)=26$ dollars. If the rate were zero and the fixed charge were 6 dollars, a total of 6 dollars would fit every distance; a total of 26 would fit none.', why: 'With a zero rate, the total does not determine distance. The original division step would be undefined.' }
    ]
  }, {
    title: 'Solving a Multi-Step Equation',
    problem: 'Solve: $3(2x - 4) = 5x + 2$',
    steps: [
      { title: 'Distribute', content: '$6x - 12 = 5x + 2$', why: '$3 \\cdot 2x = 6x$ and $3 \\cdot (-4) = -12$.' },
      { title: 'Collect variable terms on the left', content: '$6x - 5x - 12 = 2$, so $x - 12 = 2$', why: 'Subtract $5x$ from both sides to eliminate $x$ from the right.' },
      { title: 'Isolate $x$', content: '$x = 2 + 12 = 14$', why: 'Add 12 to both sides to move the constant to the right.' },
      { title: 'Check', content: 'Left: $3(2(14) - 4) = 3(24) = 72$. Right: $5(14) + 2 = 72$. ', why: 'Both sides equal 72 when $x = 14$, confirming the solution.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What makes an equation linear?', back: 'Variable to the first power only. No $x^2$, $\\sqrt{x}$. Graph is a straight line. Form: $ax + b = c$.' },
      { type: 'how', front: 'When multiply vs divide to solve?', back: 'Variable multiplied $(3x=12)$: divide. Variable divided $(x/4=3)$: multiply. Use the inverse operation.' },
      { type: 'why', front: 'Why do opposite operations?', back: 'Each operation has an inverse: +/- cancel, */div cancel. Applying the inverse isolates the variable.' },
      { type: 'why', front: 'Why isolate the variable?', back: 'To find what number the letter represents. Undo operations until x = [answer].' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'Solve: $x + 7 = 12$', options: ['$x = 5$', '$x = 19$', '$x = -5$', '$x = 7$'], correctIndex: 0, hint: '<p>Subtract 7 from both sides.</p>', correctExplanation: '$x = 12 - 7 = 5$. Check: $5 + 7 = 12$ .', wrongExplanations: { 1: 'You added instead of subtracting. $x + 7 = 12$ means $x = 12 - 7$.', 2: '$-5 + 7 = 2 \\neq 12$. The sign is wrong.', 3: '7 is what we subtract, not the answer.' } },
    { difficulty: 'easy', question: 'Solve: $3x = -18$', options: ['$x = -6$', '$x = 6$', '$x = -15$', '$x = -54$'], correctIndex: 0, hint: '<p>Divide both sides by 3.</p>', correctExplanation: '$x = \\frac{-18}{3} = -6$. Check: $3(-6) = -18$ .', wrongExplanations: { 1: '$3(6) = 18 \\neq -18$. The sign must be negative.', 2: 'You subtracted 3 instead of dividing. $\\frac{-18}{3} = -6$.', 3: 'You multiplied instead of dividing: $-18 \\times 3 = -54$.' } },
    { difficulty: 'medium', question: 'Solve: $\\frac{x}{4} - 3 = 5$', options: ['$x = 2$', '$x = 32$', '$x = 8$', '$x = 20$'], correctIndex: 1, hint: '<p>First add 3 to both sides, then multiply by 4.</p>', correctExplanation: '$\\frac{x}{4} = 8$, so $x = 32$. Check: $\\frac{32}{4} - 3 = 8 - 3 = 5$ .', wrongExplanations: { 0: 'You divided $8 \\div 4 = 2$ but should have multiplied: $8 \\times 4 = 32$.', 2: '$\\frac{8}{4} - 3 = -1 \\neq 5$. You solved $\\frac{x}{4} = 8$ incorrectly.', 3: 'You computed $5 \\times 4 = 20$ but forgot to add 3 first.' } },
    { difficulty: 'medium', question: 'Solve: $5(x - 2) = 3(x + 4)$', options: ['$x = 11$', '$x = -11$', '$x = 1$', '$x = 7$'], correctIndex: 0, hint: '<p>Distribute both sides, collect $x$ terms on one side.</p>', correctExplanation: '$5x - 10 = 3x + 12$. $2x = 22$. $x = 11$. Check: $5(9) = 45$, $3(15) = 45$ .', wrongExplanations: { 1: 'Sign error. $-10 - 12 = -22$, and dividing by $+2$ gives $+11$.', 2: 'Recheck distribution: $5(-2) = -10$ and $3(4) = 12$, giving $2x = 22$, not $2x = 2$.', 3: 'You may have computed $\\frac{22 - 8}{2} = 7$. The correct subtraction is $-10 - 12 = -22$ moved: $2x = 22$.' } },
    { difficulty: 'hard', question: 'Classify and solve: $2(3x + 1) = 6x + 2$', options: ['$x = 0$', 'No solution', 'All real numbers (identity)', '$x = 1$'], correctIndex: 2, hint: '<p>Distribute and simplify both sides to compare the resulting expressions.</p>', correctExplanation: '$6x + 2 = 6x + 2$. Subtracting $6x$ from both sides leaves $2 = 2$, which holds for every real number $x$. This equation is an identity.', wrongExplanations: { 0: '$x = 0$ satisfies the equation, as does every other real number.', 1: 'Because simplification yields the true statement $2 = 2$, every real number is a solution; a contradiction such as $0 = 5$ would indicate no solution.', 3: '$x = 1$ is one correct value, but so is $x = 2$, $x = -100$, etc. Every number works.' } },
    { difficulty: 'hard', question: 'Solve: $\\frac{x}{3} + \\frac{x}{6} = 5$', options: ['$x = 10$', '$x = 15$', '$x = 6$', '$x = 30$'], correctIndex: 0, hint: '<p>Multiply every term by the LCD (6) to clear fractions.</p>', correctExplanation: 'LCD = 6. $6 \\cdot \\frac{x}{3} + 6 \\cdot \\frac{x}{6} = 6 \\cdot 5$. $2x + x = 30$. $3x = 30$. $x = 10$. Check: $\\frac{10}{3} + \\frac{10}{6} = \\frac{20}{6} + \\frac{10}{6} = \\frac{30}{6} = 5$ .', wrongExplanations: { 1: '$3(15) = 45 \\neq 30$. Recheck your LCD multiplication.', 2: '$2(6) + 6 = 18 \\neq 30$.', 3: 'You multiplied 5 by 6 but then forgot to divide: $3x = 30 \\Rightarrow x = 10$.' } }
  ],
  freeResponse: [
    { difficulty: 'medium', question: 'A taxi charges 4 dollars plus 3 dollars per kilometer. If the total is 22 dollars, how many kilometers were traveled?', accept: [6], placeholder: 'Distance in kilometers', hint: '<p>Remove the fixed charge, then divide the remaining charge by the nonzero rate.</p>', explanation: '$4+3d=22$, so $3d=18$ and $d=6$ km. Check: $4+3(6)=22$ dollars.' },
    { difficulty: 'easy', question: 'Solve: $x + 7 = 12$. $x =$?', accept: [5, '5'], placeholder: 'x = ?', explanation: '$x = 12 - 7 = 5$.' },
    { difficulty: 'medium', question: 'Solve: $3x - 9 = 0$. $x =$?', accept: [3, '3'], placeholder: 'x = ?', explanation: '$3x = 9 \\Rightarrow x = 3$.' },
    { difficulty: 'medium', question: 'Solve: $5x + 2 = 3x + 10$. $x =$?', accept: [4, '4'], placeholder: 'x = ?', hint: '<p>Get all $x$ terms on one side.</p>', explanation: '$5x - 3x = 10 - 2 \\Rightarrow 2x = 8 \\Rightarrow x = 4$.' },
    { difficulty: 'hard', question: 'Solve: $\\frac{x}{3} + \\frac{x}{4} = 7$. $x =$?', accept: [12, '12'], placeholder: 'x = ?', hint: '<p>Multiply everything by 12 to clear fractions.</p>', explanation: '$4x + 3x = 84 \\Rightarrow 7x = 84 \\Rightarrow x = 12$.' },
    { difficulty: 'easy', question: 'Solve: $x - 4 = 9$. $x =$?', accept: [13, '13'], placeholder: 'Number', explanation: 'Add $4$ to both sides: $x = 13$. Check: $13 - 4 = 9$.' },
    { difficulty: 'medium', question: 'Solve: $4(x - 3) = 20$. $x =$?', accept: [8, '8'], placeholder: 'Number', explanation: 'Divide by $4$: $x - 3 = 5$, so $x = 8$.' },
    { difficulty: 'hard', question: 'After a $15\\%$ increase, a price is $69$ dollars. What was the original price in dollars?', accept: [60, '60'], placeholder: 'Number', explanation: '$1.15p = 69$, so $p = 60$. The $15\\%$ is taken on the original price, so subtracting $15\\%$ of $69$ would be wrong.' },
    { difficulty: 'hard', question: 'Solve: $\\frac{2x - 1}{3} = \\frac{x + 4}{2}$. $x =$?', accept: [14, '14'], placeholder: 'Number', explanation: 'Multiply by $6$: $2(2x - 1) = 3(x + 4)$, so $4x - 2 = 3x + 12$ and $x = 14$.' },
    { difficulty: 'easy', question: 'Solve: $6x = 42$. $x =$?', accept: [7, '7'], placeholder: 'Number', explanation: 'Divide both sides by $6$: $x = 7$.' },
    { difficulty: 'medium', question: 'Solve: $7 - 2x = 1$. $x =$?', accept: [3, '3'], placeholder: 'Number', explanation: '$-2x = -6$, so $x = 3$. Check: $7 - 6 = 1$.' },
    { difficulty: 'medium', question: 'Solve: $2x + 5 = 5x - 10$. $x =$?', accept: [5, '5'], placeholder: 'Number', explanation: '$15 = 3x$, so $x = 5$.' },
    { difficulty: 'hard', question: 'How many liters of a $40\\%$ acid solution must you add to $6$ liters of a $10\\%$ solution to get a $20\\%$ solution?', accept: [3, '3'], placeholder: 'Number', explanation: 'Count pure acid: $0.6 + 0.4v = 0.2(6 + v)$, so $0.2v = 0.6$ and $v = 3$ liters.' },
    { difficulty: 'medium', question: '$30\\%$ of a number is $27$. What is the number?', accept: [90, '90'], placeholder: 'Number', explanation: '$0.3n = 27$, so $n = 90$.' },
    { difficulty: 'hard', question: 'One hose fills a pool in $12$ hours. With a second hose also open, filling takes $4$ hours. How many hours would the second hose need alone?', accept: [6, '6'], placeholder: 'Number', explanation: 'Rates add: $\\frac{1}{12} + \\frac{1}{t} = \\frac14$, so $\\frac1t = \\frac16$ and $t = 6$.' },
    { difficulty: 'medium', question: 'Two numbers are in the ratio $4:7$ and add to $66$. What is the smaller number?', accept: [24, '24'], placeholder: 'Number', explanation: 'Write them as $4k$ and $7k$. Then $11k = 66$, so $k = 6$ and the smaller is $24$.' },
    { difficulty: 'medium', question: 'Solve: $\\frac{x}{5} + 3 = 8$. $x =$?', accept: [25, '25'], placeholder: 'Number', explanation: '$\\frac{x}{5} = 5$, so $x = 25$.' },
    { difficulty: 'hard', question: 'Solve: $3(x - 2) - 2(x + 1) = 4x + 1$. $x =$?', accept: [-3, '-3'], placeholder: 'Number', explanation: 'The left side is $x - 8$. Then $x - 8 = 4x + 1$ gives $-9 = 3x$, so $x = -3$.' },
    { difficulty: 'easy', question: 'Solve: $\\frac{x}{3} = 9$. $x =$?', accept: [27, '27'], placeholder: 'Number', explanation: 'Multiply both sides by $3$: $x = 27$.' },
    { difficulty: 'hard', question: 'Three consecutive integers add to $96$. What is the smallest?', accept: [31, '31'], placeholder: 'Number', explanation: '$n + (n+1) + (n+2) = 96$ gives $3n = 93$, so $n = 31$.' },
    { difficulty: 'easy', question: 'Solve: $2x + 1 = 15$. $x =$?', accept: [7, '7'], placeholder: 'Number', explanation: '$2x = 14$, so $x = 7$.' },
    { difficulty: 'hard', question: 'Solve: $0.2(x - 5) + 0.5x = 6$. $x =$?', accept: [10, '10'], placeholder: 'Number', explanation: '$0.2x - 1 + 0.5x = 6$, so $0.7x = 7$ and $x = 10$.' },
    { difficulty: 'easy', question: 'Solve: $5 + x = 2$. $x =$?', accept: [-3, '-3'], placeholder: 'Number', explanation: 'Subtract $5$: $x = -3$.' },
    { difficulty: 'hard', question: 'Plan A costs $20$ dollars plus $0.15$ dollars per minute. Plan B costs $35$ dollars plus $0.10$ dollars per minute. After how many minutes do they cost the same?', accept: [300, '300'], placeholder: 'Number', explanation: '$20 + 0.15m = 35 + 0.10m$ gives $0.05m = 15$, so $m = 300$.' },
    { difficulty: 'easy', question: 'Solve: $-4x = 28$. $x =$?', accept: [-7, '-7'], placeholder: 'Number', explanation: 'Divide both sides by $-4$: $x = -7$.' },
    { difficulty: 'hard', question: 'Ana is $3$ times as old as Ben. In $12$ years, Ana will be twice as old as Ben. How old is Ben now?', accept: [12, '12'], placeholder: 'Number', explanation: '$3b + 12 = 2(b + 12)$ gives $b = 12$. Check: ages $36$ and $12$ become $48$ and $24$.' },
    { difficulty: 'medium', question: 'Solve: $8x - 3 = 5x + 12$. $x =$?', accept: [5, '5'], placeholder: 'Number', explanation: '$3x = 15$, so $x = 5$.' },
    { difficulty: 'hard', question: 'A price rises by $25\\%$. By what percent must the new price fall to return to the start?', accept: [20, '20'], placeholder: 'Number', explanation: 'With $f$ the fraction removed, $1.25(1 - f) = 1$, so $f = 0.2$, which is $20\\%$.' },
    { difficulty: 'medium', question: 'Solve: $0.25x + 2 = 5$. $x =$?', accept: [12, '12'], placeholder: 'Number', explanation: '$0.25x = 3$, so $x = 12$.' },
    { difficulty: 'hard', question: 'How many solutions does $2(x + 3) = 2x + 5$ have? Enter a number.', accept: [0, '0', 'none', 'no solution'], placeholder: 'Number', explanation: 'Expanding gives $2x + 6 = 2x + 5$, so $6 = 5$. That is false for every $x$, so there are $0$ solutions.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Solve $2(x + 3) = 14$ step by step.', steps: [
      { content: 'Distribute: $2x + 6 = 14$.' },
      { content: 'Subtract 6: $2x = 8$.' },
      { content: 'Divide by 2: $x = 4$.' },
      { content: 'Check: $2(4 + 3) = 2(7) = 14$ ' },
    { difficulty: 'hard', question: 'Graph $y = -2x + 4$: find intercepts and slope.', steps: [
      { content: 'Slope: $m = -2$ (down 2, right 1).' },
      { content: 'y-intercept: set $x = 0$: $y = 4$. Point: $(0, 4)$.' },
      { content: 'x-intercept: set $y = 0$: $0 = -2x + 4$, $x = 2$. Point: $(2, 0)$.' },
      { content: 'Plot those two points and draw the line through them.' }
    ], explanation: 'Two intercepts uniquely determine a line.' }
    ], explanation: 'Always check your answer by substituting back.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each equation type to its number of solutions:', pairs: [
      { left: '$2x + 3 = 7$', right: 'Exactly one solution' },
      { left: '$2x + 3 = 2x + 3$', right: 'Infinitely many (identity)' },
      { left: '$2x + 3 = 2x + 5$', right: 'No solution (contradiction)' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Solving equations:', expression: 'To isolate $x$ in $5x = 20$, {{0}} both sides by {{1}}.', blanks: [ { accept: ['divide'], size: 7 }, { accept: ['5'], size: 3 } ], explanation: 'Divide both sides by the coefficient of $x$.' },
    { difficulty: 'medium', context: 'Clearing fractions:', expression: 'To eliminate fractions in $\\frac{x}{3} + \\frac{x}{4} = 7$, multiply every term by the LCD: {{0}}.', blanks: [ { accept: ['12'], size: 4 } ], explanation: 'LCD of 3 and 4 is 12.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Classify and solve: $4(x-2) = 4x + 3$.', parts: [
      { question: 'After distributing: $4x - 8 = 4x + 3$. Subtract $4x$:', accept: ['-8 = 3', '-8=3'], placeholder: 'What remains?', explanation: '$-8 = 3$ (contradiction).' },
      { question: 'How many solutions?', accept: [0, '0', 'none', 'no solution'], placeholder: 'Number', explanation: 'A false statement means no solution.' },
      { question: 'Which kind of equation is it: identity, contradiction, or conditional?', accept: ['contradiction'], placeholder: 'Kind of equation', explanation: 'A false statement like $-8 = 3$ is a contradiction.' }
    ], completionMessage: 'Three types: conditional (one solution), identity (all solutions), contradiction (no solution).' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Equation-Solving Strategy</h4>
    <ol><li><strong>Clear fractions first</strong> by multiplying by the LCD.</li>
    <li><strong>Distribute</strong> any parentheses.</li>
    <li><strong>Collect</strong> variables on one side, constants on the other.</li>
    <li><strong>Divide</strong> to isolate the variable.</li>
    <li><strong>Check</strong> by substituting back into the original equation.</li></ol></div>` }
},

/* ============================================================
   TOPIC 2.3: Integer Operations & the Number Line
   ============================================================ */
{
  id: 'integer-operations',
  title: 'Integer Operations & the Number Line',
  description: 'Addition, subtraction, multiplication, and division with positive and negative integers. The sign rules and why they work.',
  prereqRecap: [
    { term: 'Integer', definition: 'A whole number, positive, negative, or zero: $\\mathbb{Z} = \\{\\ldots, -3, -2, -1, 0, 1, 2, 3, \\ldots\\}$.' },
    { term: 'Absolute Value', definition: 'The distance of a number from 0 on the number line. Written $|x|$. Always non-negative. $|5| = 5$ and $|-5| = 5$.' },
    { term: 'Number Line', definition: 'A straight line where each point corresponds to a real number. Numbers increase to the right and decrease to the left.' }
  ],
  whyExists: { html: `
    <p><strong>Purpose of negative numbers.</strong> The nonnegative integers $\\{0, 1, 2, \\ldots\\}$ contain no solution to $x + 5 = 2$. Negative integers extend the number line to the left of zero so that subtraction is closed within $\\mathbb{Z}$.</p>
    <p>Common applications include temperatures below zero, debts, elevations below sea level, and negative net changes.</p>
    ${WHY('Negative times negative', '<p>Consider the pattern: $3 \\times (-2) = -6$, $2 \\times (-2) = -4$, $1 \\times (-2) = -2$, $0 \\times (-2) = 0$. Each step adds $+2$ to the result. Continuing: $(-1) \\times (-2) = 2$, $(-2) \\times (-2) = 4$. The pattern forces $(-)(-)=(+)$.</p><p>Formally: we need $(-1)(-1) + (-1)(1) = (-1)(-1+1) = (-1)(0) = 0$. Since $(-1)(1) = -1$, we get $(-1)(-1) = 1$.</p>')}
  ` },
  concept: { html: `
    <div class="callout callout-key"><h4>Sign Rules for Multiplication and Division</h4>
    <ul>
      <li>$(+)(+) = +$ and $(-)(-)= +$ (same signs → positive)</li>
      <li>$(+)(-) = -$ and $(-)(+) = -$ (different signs → negative)</li>
    </ul>
    ${WHY('Memory aid', '<p>"Agree = positive, disagree = negative." Two positives agree (+). Two negatives agree (+). A positive and negative disagree (−).</p>')}</div>
    <div class="callout callout-key"><h4>Addition of Integers</h4>
    <ul>
      <li><strong>Same sign:</strong> Add absolute values, keep the sign. $(-3) + (-5) = -(3+5) = -8$.</li>
      <li><strong>Different signs:</strong> Subtract absolute values, take the sign of the larger absolute value. $(-7) + 4 = -(7-4) = -3$.</li>
    </ul></div>
    <div class="callout callout-key"><h4>Subtraction as Addition</h4>
    <p>$a - b = a + (-b)$. Subtraction is adding the opposite.</p>
    <p>Example: $5 - (-3) = 5 + 3 = 8$.</p>
    ${WHY('Subtracting a negative number', '<p>Subtracting a negative value increases the total, just as canceling a debt of $3$ dollars raises a balance by $3$ dollars. Algebraically, $a - (-b) = a + (-(-b)) = a + b$ by double negation.</p>')}</div>
  ` },
  definition: { html: `
    <p><strong>Absolute Value:</strong> $|a| = a$ if $a \\geq 0$, and $|a| = -a$ if $a \\lt 0$. It measures distance from zero.</p>
    <p><strong>Additive Inverse:</strong> The additive inverse of $a$ is $-a$, because $a + (-a) = 0$.</p>
  ` },
  examples: [{
    title: 'Integer Arithmetic Practice',
    problem: 'Compute: (a) $(-8) + 5$, (b) $(-4)(-6)$, (c) $-12 \\div 3$, (d) $|(-3) - 7|$.',
    steps: [
      { title: '$(-8) + 5$', content: 'Different signs: $|{-}8| - |5| = 3$. Larger absolute value is 8 (negative), so result is $-3$.', why: 'When adding numbers with different signs, subtract and take the sign of the larger absolute value.' },
      { title: '$(-4)(-6)$', content: 'Same sign (both negative): $4 \\times 6 = 24$. Result is $+24$.', why: 'Two negatives multiplied give a positive.' },
      { title: '$-12 \\div 3$', content: 'Different signs: $12 \\div 3 = 4$. Result is $-4$.', why: 'Negative ÷ positive = negative.' },
      { title: '$|(-3) - 7|$', content: '$(-3) - 7 = -10$. $|-10| = 10$.', why: 'First compute the expression inside the absolute value, then take the absolute value (distance from 0).' }
    ]
  }],
  flashCards: [
      { type: 'why', front: 'Why does a negative times a negative equal a positive?', back: 'Pattern: $-3 \\cdot 3=-9$, $-3 \\cdot 2=-6$, $-3 \\cdot 1=-3$, $-3 \\cdot 0=0$, $-3 \\cdot (-1) =$ ? Each step adds 3. So $-3 \\cdot (-1)=3$. Negative times negative is positive.' },
      { type: 'how', front: 'How to add negative numbers?', back: 'Same sign: add magnitudes, keep sign. Different signs: subtract smaller from larger, take sign of the larger. -5+3 = -(5-3) = -2.' },
      { type: 'why', front: 'Why is subtracting a negative the same as adding?', back: '5-(-3) = 5+3 = 8. "Taking away a debt increases your balance." Formally: a-(-b) = a+b because -(-b) = b.' }
    ],
    exercises: [
    { difficulty: 'easy', question: '$(-5) + (-8) = $?', options: ['$-13$', '$13$', '$3$', '$-3$'], correctIndex: 0, hint: '<p>Same sign: add absolute values, keep the negative sign.</p>', correctExplanation: 'Both negative: $5 + 8 = 13$, sign is negative: $-13$.', wrongExplanations: { 1: 'Both numbers are negative, so the sum must be negative.', 2: 'When two integers share the same sign, add their absolute values and keep the common sign.', 3: 'This would be $(-5) + 8$ or $5 + (-8)$, not $(-5) + (-8)$.' } },
    { difficulty: 'easy', question: '$(-3)(7) = $?', options: ['$21$', '$-21$', '$-10$', '$10$'], correctIndex: 1, hint: '<p>Different signs give a negative result.</p>', correctExplanation: '$3 \\times 7 = 21$. Negative times positive gives $-21$.', wrongExplanations: { 0: 'Negative times positive gives a negative result, not a positive one.', 2: 'You added instead of multiplying: $(-3) + 7 = 4$, not $-10$.', 3: 'Multiplication, not addition. $3 \\times 7 = 21$.' } },
    { difficulty: 'medium', question: '$|(-4) - (-9)| = $?', options: ['$13$', '$-5$', '$5$', '$-13$'], correctIndex: 2, hint: '<p>First compute $(-4) - (-9) = (-4) + 9$, then take absolute value.</p>', correctExplanation: '$(-4) - (-9) = (-4) + 9 = 5$. $|5| = 5$.', wrongExplanations: { 0: '$(-4) + (-9) = -13$, but $-(-9) = +9$, not $-9$.', 1: 'Absolute value is always non-negative. $|{\\cdot}| \\geq 0$.', 3: 'Absolute value removes the sign. $|-13| = 13$, and $|-5| = 5$.' } },
    { difficulty: 'medium', question: '$\\frac{(-2)^3}{-4} = $?', options: ['$2$', '$-2$', '$-8$', '$8$'], correctIndex: 0, hint: '<p>$(-2)^3 = (-2)(-2)(-2)$. Then divide by $-4$.</p>', correctExplanation: '$(-2)^3 = -8$. $\\frac{-8}{-4} = 2$ (same signs → positive).', wrongExplanations: { 1: '$(-8) \\div (-4) = +2$, not $-2$. Same signs give positive.', 2: '$-8$ is the numerator, but you still need to divide by $-4$.', 3: '$(-2)^3 = -8$, not $+8$. An odd power preserves the negative sign.' } },
    { difficulty: 'hard', question: 'For which values of $x$ is $|x - 3| = 5$ true?', options: ['$x = 8$ only', '$x = -2$ only', '$x = 8$ and $x = -2$', '$x = 2$ and $x = 8$'], correctIndex: 2, hint: '<p>$|A| = 5$ means $A = 5$ or $A = -5$.</p>', correctExplanation: '$x - 3 = 5 \\Rightarrow x = 8$, or $x - 3 = -5 \\Rightarrow x = -2$. Both solutions are valid.', wrongExplanations: { 0: '$x = 8$ is one solution, but absolute value equations typically have two solutions.', 1: '$x = -2$ is one solution. You also need $x - 3 = 5$, giving $x = 8$.', 3: '$x = 2$: $|2-3| = 1 \\neq 5$. That is incorrect.' } },
    { difficulty: 'hard', question: 'Simplify: $-(-(-(-2)))$', options: ['$-2$', '$2$', '$-4$', '$4$'], correctIndex: 1, hint: '<p>Count the number of negation signs.</p>', correctExplanation: 'Start inside out: $(-2) \\to -(-2) = 2 \\to -(2) = -2 \\to -(-2) = 2$. Four negations cancel in pairs: even number of negations → positive. $(-1)^4 \\cdot 2 = 2$.', wrongExplanations: { 0: 'Four negations give an even number of sign flips. Even = positive.', 2: 'The operations are negations, not multiplications by 2.', 3: 'The number being negated is 2, not 4.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: '$(-5) + (-3) =$?', accept: [-8, '-8'], placeholder: 'Enter a number', explanation: 'Negative + negative: $-8$.' },
    { difficulty: 'easy', question: '$(-4) \\times (-6) =$?', accept: [24, '24'], placeholder: 'Enter a number', explanation: 'Negative times negative: $+24$.' },
    { difficulty: 'medium', question: '$(-2)^5 =$?', accept: [-32, '-32'], placeholder: 'Enter a number', explanation: 'Odd exponent: $-32$.' },
    { difficulty: 'hard', question: '$\\frac{(-3)^3}{(-3)^2} =$?', accept: [-3, '-3'], placeholder: 'Enter a number', explanation: '$(-3)^{3-2} = -3$.' },
    { difficulty: 'easy', question: '$-9 + 4 =$?', accept: [-5], placeholder: 'Number', hint: '<p>Start at the first number and move to the right.</p>', explanation: 'The signs differ, so subtract the sizes: $9 - 4 = 5$. The larger size decides the sign, and here it is negative. So $-9 + 4 = -5$.' },
    { difficulty: 'medium', question: '$-6 - (-11) =$?', accept: [5], placeholder: 'Number', hint: '<p>Subtracting a number is the same as adding its opposite.</p>', explanation: 'Subtracting $-11$ means adding 11: $-6 + 11 = 5$.' },
    { difficulty: 'medium', question: 'At noon it is 6 degrees. By midnight the temperature falls by 15 degrees. What is the temperature at midnight?', accept: [-9], placeholder: 'Number', hint: '<p>Go down to 0 first, and then further.</p>', explanation: 'It falls by 6 degrees down to 0, and by another 9 degrees below 0: $6 - 15 = -9$.' },
    { difficulty: 'hard', question: 'What do you get when you add all integers from $-10$ to $13$?', accept: [36], placeholder: 'Number', hint: '<p>Each negative number cancels with a positive one.</p>', explanation: 'The numbers from $-10$ to $10$ cancel in pairs. What remains is $11 + 12 + 13 = 36$.' },
    { difficulty: 'medium', question: 'Which integer belongs in the gap? $-5 + \\square = -13$', accept: [-8], placeholder: 'Number', hint: '<p>What must you add to get from the first number to the result?</p>', explanation: 'The gap is the difference $-13 - (-5) = -8$. Test it: $-5 + (-8) = -13$.' },
    { difficulty: 'easy', question: 'Which number is larger, $-17$ or $-12$?', accept: [-12], placeholder: 'Number', hint: '<p>Which of the two lies further to the right on the number line?</p>', explanation: 'On the number line, $-12$ lies to the right of $-17$, so $-12$ is larger.' },
    { difficulty: 'hard', question: 'On five mornings the temperatures are $-4$, $-7$, $2$, $0$, and $-6$ degrees. What is their average?', accept: [-3], placeholder: 'Number', hint: '<p>Add all five numbers with their signs, and then divide.</p>', explanation: 'The sum is $-15$, and there are five numbers. The average is $\\frac{-15}{5} = -3$ degrees.' },
    { difficulty: 'medium', question: 'An account stands at $-40$ dollars. Then 100 dollars come in, and after that 85 dollars go out. What is the new balance?', accept: [-25], placeholder: 'Number', hint: '<p>Money that comes in is added, and money that goes out is subtracted.</p>', explanation: 'After the money comes in, the balance is $-40 + 100 = 60$ dollars. Then $60 - 85 = -25$ dollars.' },
    { difficulty: 'easy', question: '$42 \\div (-7) =$?', accept: [-6], placeholder: 'Number', hint: '<p>Divide the sizes, and then decide the sign.</p>', explanation: '$42 \\div 7 = 6$. The signs differ, so the result is negative: $42 \\div (-7) = -6$.' },
    { difficulty: 'hard', question: 'Two integers add to $-4$ and multiply to $-45$. What is the smaller one?', accept: [-9], placeholder: 'Number', hint: '<p>The product is negative. What does that say about the signs?</p>', explanation: 'The product is negative, so the numbers have different signs. They are $-9$ and $5$, because $5 \\cdot (-9) = -45$ and $5 + (-9) = -4$. The smaller one is $-9$.' },
    { difficulty: 'easy', question: '$8 \\cdot (-6) =$?', accept: [-48], placeholder: 'Number', hint: '<p>Multiply the sizes, and then decide the sign.</p>', explanation: '$8 \\cdot 6 = 48$. One of the factors is negative, so the product is negative: $8 \\cdot (-6) = -48$.' },
    { difficulty: 'hard', question: 'A submarine is at $-73$ meters and rises by 8 meters every minute. After how many minutes is it at $-25$ meters?', accept: [6], placeholder: 'Number', hint: '<p>How many meters lie between the two depths?</p>', explanation: 'It rises by $-25 - (-73) = 48$ meters. That takes $\\frac{48}{8} = 6$ minutes.' },
    { difficulty: 'medium', question: 'Find a good order: $-37 + 18 + 37 - 25$', accept: [-7], placeholder: 'Number', hint: '<p>Which two numbers cancel?</p>', explanation: '$-37$ and $37$ add to 0. What remains is $18 - 25 = -7$.' },
    { difficulty: 'hard', question: '$-5^2 + (-3)^2 =$?', accept: [-16], placeholder: 'Number', hint: '<p>Where a bracket is missing, the square belongs only to the number.</p>', explanation: 'Without a bracket, only 5 is squared: the first term is $-25$. With the bracket, the minus sign is squared as well: $(-3)^2 = 9$. So $-25 + 9 = -16$.' },
    { difficulty: 'easy', question: '$|-12| - |7| =$?', accept: [5], placeholder: 'Number', hint: '<p>An absolute value is the distance from 0.</p>', explanation: '$|-12| = 12$ and $|7| = 7$. So the result is $12 - 7 = 5$.' },
    { difficulty: 'hard', question: 'How many pairs of integers $(a, b)$ have the product 12? The pairs $(1, 12)$ and $(12, 1)$ are different.', accept: [12], placeholder: 'Number', hint: '<p>Both numbers can be negative, too.</p>', explanation: 'Each of the 6 positive divisors of 12 can be $a$, and then $b$ is fixed. The same pairs with two minus signs work as well, so there are $2 \\cdot 6 = 12$ pairs.' },
    { difficulty: 'easy', question: 'Which integer lies 7 steps to the left of $-5$ on the number line?', accept: [-12], placeholder: 'Number', hint: '<p>Left on the number line means smaller.</p>', explanation: 'Each step to the left subtracts 1: $-5 - 7 = -12$.' },
    { difficulty: 'hard', question: 'A frog sits at $4$ on the number line. It jumps 3 to the right, then 8 to the left, then again 3 to the right, and so on. Where is it after 10 jumps?', accept: [-21], placeholder: 'Number', hint: '<p>How far does the frog get with two jumps together?</p>', explanation: 'Two jumps together change the position by $3 - 8 = -5$. The 10 jumps make 5 such pairs, so the frog is at $4 - 5 \\cdot 5 = -21$.' },
    { difficulty: 'medium', question: '$(-2) \\cdot (-5) \\cdot (-7) =$?', accept: [-70], placeholder: 'Number', hint: '<p>Count the minus signs.</p>', explanation: 'The first two factors give $(-2) \\cdot (-5) = 10$. The third minus sign makes the product negative: $10 \\cdot (-7) = -70$.' },
    { difficulty: 'hard', question: 'Choose two different numbers from the list $-9$, $-6$, $4$, $7$ and multiply them. What is the largest product you can get?', accept: [54], placeholder: 'Number', hint: '<p>Compare the product of the two negative numbers with the product of the two positive ones.</p>', explanation: 'A product is positive when both signs are equal. The two negative numbers give $(-9) \\cdot (-6) = 54$, and the two positive ones give $4 \\cdot 7 = 28$. The largest product is 54.' },
    { difficulty: 'medium', question: 'Which number must you subtract from $-5$ to get $3$?', accept: [-8], placeholder: 'Number', hint: '<p>Write the sentence as an equation with a gap.</p>', explanation: 'The number is the difference $-5 - 3 = -8$. Test it: $-5 - (-8) = -5 + 8 = 3$.' },
    { difficulty: 'medium', question: 'A golf score tells how many strokes a round is above or below par, the expected number. A player has the scores $-3$, $2$, and $-5$. Which fourth score gives a total of $-8$?', accept: [-2], placeholder: 'Number', hint: '<p>What do the first three rounds add to?</p>', explanation: 'The first three scores add to $-6$. The fourth one is the difference $-8 - (-6) = -2$.' },
    { difficulty: 'medium', question: 'It is $-10$ degrees now, and the temperature has fallen by 3 degrees every hour. What was the temperature 4 hours ago?', accept: [2], placeholder: 'Number', hint: '<p>Go back in time. Was it warmer or colder?</p>', explanation: 'In 4 hours it has fallen by $4 \\cdot 3 = 12$ degrees. Go back up: $-10 + 12 = 2$ degrees.' },
    { difficulty: 'hard', question: '$\\frac{4 \\cdot (-5) - 8}{-7} =$?', accept: [4], placeholder: 'Number', hint: '<p>Work out the whole numerator first.</p>', explanation: 'The numerator is $-20 - 8 = -28$. Both signs are equal, so the result is positive: $-28 \\div (-7) = 4$.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Compute $(-3)(4) + (-2)(-5) - 7$.', steps: [
      { content: '$(-3)(4) = -12$ (different signs = negative).' },
      { content: '$(-2)(-5) = 10$ (same signs = positive).' },
      { content: '$-12 + 10 = -2$.' },
      { content: '$-2 - 7 = -9$.' }
    ], explanation: 'Process each operation using sign rules, then combine.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each result\'s sign:', pairs: [
      { left: '$(+)(+)$', right: 'Positive' },
      { left: '$(+)(-)$', right: 'Negative' },
      { left: '$(-)(-) $', right: 'Positive' },
      { left: '$(-)(+)$', right: 'Negative' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Subtraction rule:', expression: '$a - b = a +$ {{0}}', blanks: [ { accept: ['(-b)', '-b'], size: 5 } ], explanation: 'Subtraction is adding the opposite.' },
    { difficulty: 'medium', context: 'Exponent sign rules:', expression: '$(-a)^n$ is negative when $n$ is {{0}}.', blanks: [ { accept: ['odd'], size: 5 } ], explanation: 'Odd exponents preserve the negative sign.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Evaluate $|(-3)^2 - (-2)^3| - |5 - 8|$.', parts: [
      { question: '$(-3)^2 =$?', accept: [9, '9'], placeholder: 'Number', explanation: '$(-3)^2 = 9$ (even power = positive).' },
      { question: '$(-2)^3 =$?', accept: [-8, '-8'], placeholder: 'Number', explanation: '$(-2)^3 = -8$ (odd power = negative).' },
      { question: '$9 - (-8) =$?', accept: [17, '17'], placeholder: 'Number', explanation: '$9 + 8 = 17$.' },
      { question: '$|17| - |5-8| = |17| - |-3| =$?', accept: [14, '14'], placeholder: 'Final answer', explanation: '$17 - 3 = 14$.' },
    { difficulty: 'hard', question: 'Expand and simplify $(2x + 3)(x - 4)$.', parts: [
      { question: 'First terms: $2x \\cdot x =$?', accept: ['2x^2', '2x2'], placeholder: 'Term', explanation: '$2x \\cdot x = 2x^2$.' },
      { question: 'Outer + Inner: $2x(-4) + 3(x) =$?', accept: ['-5x'], placeholder: 'Term', explanation: '$-8x + 3x = -5x$.' },
      { question: 'Last terms: $3 \\cdot (-4) =$?', accept: [-12, '-12'], placeholder: 'Number', explanation: '$3(-4) = -12$.' },
      { question: 'Combined: $2x^2 - 5x - 12$. Correct?', accept: ['yes', 'correct'], placeholder: 'yes/no', explanation: '$(2x+3)(x-4) = 2x^2 - 5x - 12$.' }
    ], completionMessage: 'FOIL: First, Outer, Inner, Last. Then combine like terms.' }
    ], completionMessage: 'Integer operations with absolute value: evaluate inside first, then apply $|\\cdot|$.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Integer Operations Strategy</h4>
    <ol><li><strong>Addition:</strong> With like signs, add absolute values and keep the common sign. With unlike signs, subtract the smaller absolute value from the larger and keep the sign of the term with larger absolute value.</li>
    <li><strong>Subtraction:</strong> Rewrite as addition of the opposite: $a - b = a + (-b)$.</li>
    <li><strong>Multiplication and division:</strong> Like signs give a positive result; unlike signs give a negative result.</li>
    <li><strong>Absolute value equations:</strong> For $k \\ge 0$, $|A| = k$ splits into two equations: $A = k$ or $A = -k$.</li></ol></div>` }
},

/* ============================================================
   TOPIC 2.4: Linear Inequalities
   ============================================================ */
{
  id: 'linear-inequalities',
  title: 'Linear Inequalities',
  description: 'Solving and graphing linear and absolute-value inequalities to determine the interval of values satisfying a condition.',
  prereqRecap: [
    { term: 'Linear Equation', definition: 'An equation of the form $ax + b = 0$ (Topic 2.2). Its solution is a single number.' },
    { term: 'Number Line', definition: 'A line where each point represents a real number. Numbers increase to the right (Topic 2.3).' },
    { term: 'Inverse Operation', definition: 'An operation that undoes another: $+5$ is undone by $-5$ (Topic 2.2).' }
  ],
  whyExists: { html: `
    <p><strong>Purpose of inequalities.</strong> Equations specify exact values, whereas inequalities specify intervals of permitted values. A passing score of at least $70$ is expressed by $x \\geq 70$. Budgets, speed limits, and safety bounds are modeled with inequalities.</p>
    ${WHY('Equations versus inequalities', '<p>A linear equation such as $2x + 1 = 7$ has a single solution ($x = 3$). The corresponding inequality $2x + 1 \\lt 7$ is satisfied by all real numbers $x \\lt 3$, forming a solution interval on the number line.</p>')}
  ` },
  concept: { html: `
    <div class="callout callout-key"><h4>Solving Linear Inequalities</h4>
    <p>Linear inequalities are solved by the same steps as linear equations, with one additional rule:</p>
    <p><strong>Multiplying or dividing both sides by a negative number reverses the inequality sign.</strong></p>
    <p>Example: $-2x \\gt 6$. Divide by $-2$: $x < -3$ (sign flips).</p>
    ${WHY('Reversing the inequality sign', '<p>Start with $3 \\lt 5$ and multiply both sides by $-1$ to get $-3$ and $-5$. On the number line, $-3$ lies to the right of $-5$, so $-3 > -5$. Multiplying by a negative factor reflects the number line across $0$ and reverses order.</p>')}</div>
    <div class="callout callout-key"><h4>Interval Notation</h4>
    <ul>
      <li>$x \\gt 3$: $(3, \\infty)$ : open parenthesis at 3 (not included), extends right forever.</li>
      <li>$x \\leq -2$: $(-\\infty, -2]$ : square bracket at $-2$ (included), extends left forever.</li>
      <li>$1 < x \\leq 5$: $(1, 5]$ : open at 1, closed at 5.</li>
    </ul>
    ${WHY('Brackets versus parentheses in interval notation', '<p>A square bracket $[$ or $]$ indicates an included endpoint ($\\leq$ or $\\geq$). A parenthesis $($ or $)$ indicates an excluded endpoint ($<$ or $>$). Infinity is always written with a parenthesis because $\\infty$ and $-\\infty$ are not real numbers.</p>')}</div>
  ` },
  definition: { html: `
    <p><strong>Inequality:</strong> A statement comparing two expressions: $<$, $>$, $\\leq$, $\\geq$.</p>
    <p><strong>Solution Set:</strong> The set of all values that make the inequality true.</p>
    <p><strong>Compound Inequality:</strong> Two inequalities joined by "and" or "or." Example: $1 < x \\leq 5$ means "$x > 1$ and $x \\leq 5$."</p>
  ` },
  examples: [{
    title: 'Solving and Graphing an Inequality',
    problem: 'Solve $-3x + 7 \\leq 1$ and write the solution in interval notation.',
    steps: [
      { title: 'Subtract 7 from both sides', content: '$-3x \\leq -6$', why: 'Isolate the $x$-term by removing the constant.' },
      { title: 'Divide by $-3$ and reverse the sign', content: '$x \\geq 2$', why: 'Dividing by a negative number reverses the inequality. $\\leq$ becomes $\\geq$.' },
      { title: 'Interval notation', content: '$[2, \\infty)$', why: 'Square bracket at 2 because $x = 2$ is included ($\\geq$). Round parenthesis at $\\infty$ because infinity is not a number.' },
      { title: 'Check with $x = 3$ (inside) and $x = 0$ (outside)', content: '$x = 3$: $-3(3)+7 = -2 \\leq 1$ . $x = 0$: $-3(0)+7 = 7 \\not\\leq 1$  (correctly excluded).', why: 'Always verify with a point inside and outside the solution set.' }
    ]
  }],
  flashCards: [
      { type: 'why', front: 'Why flip the inequality when multiplying by a negative?', back: '2 < 5, but multiply both by -1: -2 > -5. Negating reverses order on the number line. Every positive/negative comparison flips.' },
      { type: 'how', front: 'How to graph an inequality on a number line?', back: 'Open circle for < or > (endpoint excluded). Closed circle for <= or >= (endpoint included). Shade the direction of valid values.' },
      { type: 'define', front: 'What does the solution set of an inequality look like?', back: 'The solution set of a linear inequality is typically an interval of real numbers. For example, $x > 3$ includes every number greater than $3$, such as $3.1$, $4$, and $100$.' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'Solve: $x + 3 \\gt 8$', options: ['$x \\gt 5$', '$x \\gt 11$', '$x \\lt 5$', '$x > -5$'], correctIndex: 0, hint: '<p>Subtract 3 from both sides.</p>', correctExplanation: '$x \\gt 8 - 3 = 5$.', wrongExplanations: { 1: 'You added: $8 + 3 = 11$. Subtract instead.', 2: 'No sign flip needed here (we did not multiply/divide by a negative).', 3: 'Wrong sign: $8 - 3 = 5$, not $-5$.' } },
    { difficulty: 'easy', question: 'Write $x \\leq 4$ in interval notation:', options: ['$(4, \\infty)$', '$(-\\infty, 4]$', '$(-\\infty, 4)$', '$[4, \\infty)$'], correctIndex: 1, hint: '<p>The symbol $\\leq$ includes the endpoint $4$ (square bracket), covering all values from $-\\infty$ up to $4$.</p>', correctExplanation: '$x \\leq 4$ means all numbers up to and including 4: $(-\\infty, 4]$.', wrongExplanations: { 0: '$(4, \\infty)$ is $x \\gt 4$, the opposite direction.', 2: '$(- \\infty, 4)$ excludes 4. The $\\leq$ includes it, requiring $]$.', 3: '$[4, \\infty)$ is $x \\geq 4$, the wrong direction.' } },
    { difficulty: 'medium', question: 'Solve: $-2x \\lt 10$', options: ['$x < -5$', '$x > -5$', '$x \\lt 5$', '$x \\gt 5$'], correctIndex: 1, hint: '<p>Divide by $-2$. What happens to the inequality sign?</p>', correctExplanation: 'Dividing by $-2$ flips the sign: $x > -5$.', wrongExplanations: { 0: 'You divided correctly but forgot to flip the sign.', 2: '$\\frac{10}{-2} = -5$, not $5$.', 3: 'The quotient is $-5$, not $5$, and the sign flips to $>$.' } },
    { difficulty: 'medium', question: 'Solve the compound inequality: $-1 \\leq 2x + 3 \\lt 9$', options: ['$-2 \\leq x \\lt 3$', '$1 \\leq x \\lt 6$', '$-4 \\leq x \\lt 6$', '$-2 \\leq x \\lt 6$'], correctIndex: 0, hint: '<p>Subtract 3 from all three parts, then divide by 2.</p>', correctExplanation: '$-1 - 3 \\leq 2x \\lt 9 - 3 \\Rightarrow -4 \\leq 2x \\lt 6 \\Rightarrow -2 \\leq x \\lt 3$.', wrongExplanations: { 1: 'You forgot to subtract 3: $(-1-3)/2 = -2$, not $1$.', 2: 'You subtracted 3 only from the left: all three parts must be treated equally.', 3: 'You forgot to divide the right part: $6/2 = 3$.' } },
    { difficulty: 'hard', question: 'Solve: $3 - 5x \\geq 2x + 17$', options: ['$x \\leq -2$', '$x \\geq -2$', '$x \\leq 2$', '$x \\geq 2$'], correctIndex: 0, hint: '<p>Collect $x$ terms on one side, constants on the other. If you divide by a negative, flip.</p>', correctExplanation: '$3 - 17 \\geq 2x + 5x$. $-14 \\geq 7x$. $x \\leq -2$. (Dividing $-14/7 = -2$, and flipping because we switch sides: $-14 \\geq 7x$ is the same as $7x \\leq -14$, so $x \\leq -2$).', wrongExplanations: { 1: 'When dividing by a positive number, no flip. But the direction is $\\leq$, not $\\geq$.', 2: 'Check your subtraction: $3 - 17 = -14$, and $-14/7 = -2$, not $2$.', 3: 'The solution is $x \\leq -2$, not $x \\geq 2$.' } },
    { difficulty: 'hard', question: 'Which interval represents $|x| \\lt 3$?', options: ['$(-3, 3)$', '$(-\\infty, -3) \\cup (3, \\infty)$', '$[-3, 3]$', '$(0, 3)$'], correctIndex: 0, hint: '<p>$|x| \\lt 3$ means the distance from 0 is less than 3.</p>', correctExplanation: '$|x| \\lt 3 \\iff -3 < x \\lt 3$. Open interval: $(-3, 3)$.', wrongExplanations: { 1: 'That interval represents $|x| \\gt 3$, where distance from $0$ exceeds $3$.', 2: '$[-3, 3]$ includes the endpoints. Strict inequality $<$ excludes them.', 3: 'Negative values like $x = -2$ also satisfy $|{-}2| = 2 \\lt 3$.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'Solve: $x + 5 \\gt 8$. Smallest integer solution:', accept: [4, '4'], placeholder: 'Number', explanation: '$x \\gt 3$, so smallest integer is 4.' },
    { difficulty: 'easy', question: 'Solve: $|x| = 7$. List both solutions:', accept: ['7, -7', '-7, 7', '7,-7'], placeholder: 'x values', explanation: '$x = 7$ or $x = -7$.' },
    { difficulty: 'medium', question: 'Solve: $-2x \\geq 6$. $x \\leq$ ?', accept: [-3, '-3'], placeholder: 'x <= ?', explanation: 'Divide by $-2$, flip: $x \\leq -3$.' },
    { difficulty: 'medium', question: 'Solve: $|x - 3| < 2$. What is the interval?', accept: ['(1,5)', '1 < x < 5', '1<x<5'], placeholder: 'Interval', explanation: '$-2 < x - 3 < 2 \\Rightarrow 1 < x < 5$.' },
    { difficulty: 'hard', question: 'Solve: $3 \\lt 2x - 1 \\leq 9$. Write as "a < x <= b".', accept: ['2 < x <= 5', '2<x<=5'], placeholder: '? < x <= ?', explanation: '$4 \\lt 2x \\leq 10 \\Rightarrow 2 < x \\leq 5$.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Solve $-3x + 7 \\leq 1$ step by step.', steps: [
      { content: 'Subtract 7: $-3x \\leq -6$.' },
      { content: 'Divide by $-3$ and reverse the inequality sign: $x \\geq 2$.' },
      { content: 'Interval notation: $[2, \\infty)$.' },
      { content: 'Check $x=3$: $-9+7=-2 \\leq 1$, so it works. Check $x=0$: $7 \\not\\leq 1$, so it fails.' }
    ], explanation: 'Dividing by negative flips the inequality sign.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each inequality to its interval notation:', pairs: [
      { left: '$x \\gt 3$', right: '$(3, \\infty)$' },
      { left: '$x \\leq -2$', right: '$(-\\infty, -2]$' },
      { left: '$1 < x \\leq 5$', right: '$(1, 5]$' },
      { left: '$|x| \\lt 3$', right: '$(-3, 3)$' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Sign flip rule:', expression: 'When multiplying or dividing an inequality by a {{0}} number, you must {{1}} the inequality sign.', blanks: [ { accept: ['negative'], size: 8 }, { accept: ['flip', 'reverse'], size: 7 } ], explanation: 'Negative multiplication reverses order.' },
    { difficulty: 'medium', context: 'Absolute value inequality:', expression: '$|x| < k$ is equivalent to $-k$ {{0}} $x$ {{1}} $k$.', blanks: [ { accept: ['<'], size: 3 }, { accept: ['<'], size: 3 } ], explanation: '$|x| < k \\iff -k < x < k$.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'A phone plan charges 30 dollars base plus 0.10 dollars per text. Budget: 50 dollars per month.', parts: [
      { question: 'Write the inequality (t = texts):', accept: ['30+0.1t<=50', '30+0.10t<=50'], placeholder: 'e.g. 12 + 3t >= 40', explanation: '$30 + 0.10t \\leq 50$.' },
      { question: 'Max texts per month:', accept: [200, '200'], placeholder: 'Number', explanation: '$0.10t \\leq 20 \\Rightarrow t \\leq 200$.' }
    ], completionMessage: 'Budget constraints modeled as linear inequalities.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Inequality Strategy</h4>
    <ol><li><strong>Use equation-solving steps</strong> and <strong>reverse the inequality sign when multiplying or dividing by a negative number</strong>.</li>
    <li><strong>Interval notation:</strong> $[$ and $]$ include the endpoint ($\\leq$ or $\\geq$); $($ and $)$ exclude it ($<$ or $>$). Infinity always uses a parenthesis.</li>
    <li><strong>Compound inequalities:</strong> Apply each operation to all three parts simultaneously.</li>
    <li><strong>Absolute value:</strong> For $k > 0$, $|x| < k$ gives $-k < x < k$, and $|x| > k$ gives $x < -k$ or $x > k$.</li></ol></div>` }
},

/* ============================================================
   TOPIC 2.5: Systems of Linear Equations
   ============================================================ */
{
  id: 'systems-linear',
  title: 'Systems of Linear Equations',
  description: 'Solving two or more equations simultaneously. When one equation is not enough to determine the unknowns.',
  prereqRecap: [
    { term: 'Linear Equation', definition: '$ax+b=0$ has exactly one real solution when $a\\neq0$. A general equation can instead simplify to a contradiction or an identity (Topic 2.2).' },
    { term: 'Graphing Lines', definition: '$y = mx + b$ is a line with slope $m$ and y-intercept $b$.' },
    { term: 'Substitution', definition: 'Replacing a variable with an equivalent expression.' }
  ],
  whyExists: { html: `
    <p><strong>Purpose of linear systems.</strong> One nondegenerate linear equation in two real variables has infinitely many solutions; for instance, $x + y = 10$ is satisfied by $(1,9)$, $(5,5)$, and $(3,7)$. Adding a second equation imposes a second constraint, so the system can have one solution, no solution, or infinitely many solutions.</p>
    <p>Applications include pricing two products, finding market equilibrium where supply meets demand, and mixing solutions of different concentrations.</p>
    ${WHY('Geometric interpretation of a two-variable system', '<p>Each linear equation in two variables defines a line in the coordinate plane. Two lines either intersect at one point (one solution), are parallel with distinct intercepts (no solution), or coincide (infinitely many solutions). Algebraic elimination and substitution locate any intersection point.</p>')}
  ` },
  concept: { html: `

<div class="math-diagram">
<svg viewBox="0 0 350 280" width="350" height="280" xmlns="http://www.w3.org/2000/svg">
  <line x1="60" y1="20" x2="60" y2="260" stroke="#334155" stroke-width="0.3"/><line x1="40" y1="60" x2="310" y2="60" stroke="#334155" stroke-width="0.3"/><line x1="100" y1="20" x2="100" y2="260" stroke="#334155" stroke-width="0.3"/><line x1="40" y1="100" x2="310" y2="100" stroke="#334155" stroke-width="0.3"/><line x1="140" y1="20" x2="140" y2="260" stroke="#334155" stroke-width="0.3"/><line x1="40" y1="140" x2="310" y2="140" stroke="#334155" stroke-width="0.3"/><line x1="180" y1="20" x2="180" y2="260" stroke="#334155" stroke-width="0.3"/><line x1="40" y1="180" x2="310" y2="180" stroke="#334155" stroke-width="0.3"/><line x1="220" y1="20" x2="220" y2="260" stroke="#334155" stroke-width="0.3"/><line x1="40" y1="220" x2="310" y2="220" stroke="#334155" stroke-width="0.3"/><line x1="260" y1="20" x2="260" y2="260" stroke="#334155" stroke-width="0.3"/><line x1="40" y1="260" x2="310" y2="260" stroke="#334155" stroke-width="0.3"/>
  <line x1="180" y1="20" x2="180" y2="260" stroke="#94a3b8" stroke-width="1"/>
  <line x1="40" y1="140" x2="310" y2="140" stroke="#94a3b8" stroke-width="1"/>
  <line x1="60" y1="240" x2="300" y2="60" stroke="#3b82f6" stroke-width="2"/>
  <line x1="60" y1="60" x2="300" y2="220" stroke="#10b981" stroke-width="2"/>
  <circle cx="187.0588" cy="144.7059" r="6" fill="#ef4444" stroke="white" stroke-width="1.5"/>
  <text x="198" y="136" fill="#ef4444" font-size="11" font-family="Inter,sans-serif">solution</text>
  <text x="280" y="55" fill="#3b82f6" font-size="11" font-family="Inter,sans-serif">Line 1</text>
  <text x="280" y="235" fill="#10b981" font-size="11" font-family="Inter,sans-serif">Line 2</text>
  <text x="175" y="17" fill="#e2e8f0" font-size="12" text-anchor="middle" font-family="Inter,sans-serif">Two lines cross at the solution</text>
</svg>
</div>
<p class="math-diagram-label">A system of two linear equations: the intersection point is the solution (x, y)</p>

    <div class="callout callout-key"><h4>Method 1: Substitution</h4>
    <ol>
      <li>Solve one equation for one variable: $y = \\ldots$ or $x = \\ldots$</li>
      <li>Substitute into the other equation (now one equation, one unknown).</li>
      <li>Solve for the remaining variable.</li>
      <li>Back-substitute to find the other variable.</li>
    </ol></div>
    <div class="callout callout-key"><h4>Method 2: Elimination (Addition)</h4>
    <ol>
      <li>Multiply one or both equations so that one variable has equal and opposite coefficients.</li>
      <li>Add the equations to eliminate that variable.</li>
      <li>Solve the resulting one-variable equation.</li>
      <li>Back-substitute.</li>
    </ol>
    ${WHY('When to use which method?', '<p><strong>Substitution</strong> is best when one equation already has a variable isolated (e.g., $y = 3x + 1$). <strong>Elimination</strong> is best when both equations are in standard form ($ax + by = c$) and no variable is easily isolated.</p>')}</div>
    <div class="callout callout-key"><h4>Three Possible Outcomes</h4>
    <ul>
      <li><strong>One solution:</strong> Lines intersect. The system is <strong>consistent and independent</strong>.</li>
      <li><strong>No solution:</strong> Lines are parallel (same slope, different intercepts). The system is <strong>inconsistent</strong>. Algebra yields a contradiction like $0 = 5$.</li>
      <li><strong>Infinitely many solutions:</strong> Lines are identical. The system is <strong>consistent and dependent</strong>. Algebra yields an identity like $0 = 0$.</li>
    </ul></div>
  ` },
  definition: { html: `<p><strong>System of Equations:</strong> Two or more equations involving the same variables, solved simultaneously.</p><p><strong>Solution:</strong> An ordered pair $(x, y)$ that satisfies every equation in the system.</p>` },
  examples: [{
    title: 'Solving by Substitution',
    problem: 'Solve the system: $y = 2x - 1$ and $3x + y = 9$.',
    steps: [
      { title: 'Substitute $y = 2x - 1$ into the second equation', content: '$3x + (2x - 1) = 9$.', why: 'The first equation gives $y$ in terms of $x$, so replace $y$ in the second equation.' },
      { title: 'Solve for $x$', content: '$5x - 1 = 9 \\Rightarrow 5x = 10 \\Rightarrow x = 2$.', why: 'Combine like terms and isolate $x$.' },
      { title: 'Find $y$', content: '$y = 2(2) - 1 = 3$.', why: 'Back-substitute $x = 2$ into $y = 2x - 1$.' },
      { title: 'Verify', content: 'Check in equation 2: $3(2) + 3 = 9$, so the solution satisfies both equations.', why: 'Verify the ordered pair in both original equations.' }
    ]
  },
  {
    title: 'Solving by Elimination',
    problem: 'Solve: $2x + 3y = 12$ and $4x - 3y = 6$.',
    steps: [
      { title: 'Add the equations', content: '$(2x + 3y) + (4x - 3y) = 12 + 6 \\Rightarrow 6x = 18$.', why: 'The $3y$ and $-3y$ cancel out (they are additive inverses).' },
      { title: 'Solve for $x$', content: '$x = 3$.', why: '$6x = 18 \\Rightarrow x = 3$.' },
      { title: 'Find $y$', content: '$2(3) + 3y = 12 \\Rightarrow 3y = 6 \\Rightarrow y = 2$.', why: 'Substitute $x = 3$ into either original equation.' },
      { title: 'Solution', content: '$(x, y) = (3, 2)$.', why: 'Check: $4(3) - 3(2) = 12 - 6 = 6$, so the point satisfies the equation.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is slope?', back: 'Rise over run: (y2-y1)/(x2-x1). Measures steepness. Positive = uphill, negative = downhill, zero = flat.' },
      { type: 'how', front: 'How to find where two lines meet?', back: 'Set equations equal. If y=2x+1 and y=-x+7: 2x+1=-x+7, 3x=6, x=2, y=5. Intersection: (2,5).' },
      { type: 'why', front: 'Why does y=mx+b describe every line?', back: 'm = rate of change, b = y-intercept. A line has constant slope, so two numbers completely determine it.' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'Solve by substitution: $y = x + 1$, $x + y = 5$. Solution:', options: ['$(2, 3)$', '$(3, 2)$', '$(1, 4)$', '$(4, 1)$'], correctIndex: 0, hint: '<p>Replace $y$ with $x + 1$ in the second equation.</p>', correctExplanation: '$x + (x + 1) = 5 \\Rightarrow 2x + 1 = 5 \\Rightarrow x = 2$. $y = 3$. Solution: $(2, 3)$.', wrongExplanations: { 1: 'Check: $3 + 2 = 5$, but $y = x + 1$: $2 \\neq 3 + 1 = 4$. Wrong.', 2: 'Check: $1 + 4 = 5$, but $y = x + 1$: $4 \\neq 1 + 1 = 2$. Wrong.', 3: '$4 + 1 = 5$, but $y = x + 1$: $1 \\neq 5$. Wrong.' } },
    { difficulty: 'easy', question: 'If two lines have the same slope but different y-intercepts, the system has:', options: ['One solution', 'No solution', 'Infinitely many solutions', 'Two solutions'], correctIndex: 1, hint: '<p>Same slope = parallel lines.</p>', correctExplanation: 'Parallel lines never intersect. No solution (inconsistent system).', wrongExplanations: { 0: 'One solution requires lines to intersect (different slopes).', 2: 'Infinitely many solutions occur only when the two equations represent the same line, with equal slope and equal intercept.', 3: 'Two straight lines can intersect at most once.' } },
    { difficulty: 'medium', question: 'Solve: $x + y = 7$, $x - y = 3$. Find $x$:', options: ['$5$', '$2$', '$4$', '$10$'], correctIndex: 0, hint: '<p>Add the two equations to eliminate $y$.</p>', correctExplanation: 'Adding: $2x = 10 \\Rightarrow x = 5$. Then $y = 7 - 5 = 2$.', wrongExplanations: { 1: 'That is $y$, not $x$. $x = 5$ and $y = 2$.', 2: '$x = 4$: $4 + y = 7 \\Rightarrow y = 3$. Check: $4 - 3 = 1 \\neq 3$. Wrong.', 3: '$2x = 10$, so $x = 5$, not 10.' } },
    { difficulty: 'medium', question: 'Solve: $2x + y = 10$, $x = 3$. Find $y$:', options: ['$7$', '$4$', '$3$', '$13$'], correctIndex: 1, hint: '<p>Substitute $x = 3$ directly.</p>', correctExplanation: '$2(3) + y = 10 \\Rightarrow 6 + y = 10 \\Rightarrow y = 4$.', wrongExplanations: { 0: '$10 - 3 = 7$, but you need $10 - 2(3) = 4$.', 2: '$2(3) = 6$, not $7$. $y = 10 - 6 = 4$.', 3: 'You added instead of subtracting.' } },
    { difficulty: 'hard', question: 'Classify: $2x + 4y = 8$ and $x + 2y = 4$:', options: ['One solution', 'No solution', 'Infinitely many', 'Cannot determine'], correctIndex: 2, hint: '<p>Is the first equation a multiple of the second?</p>', correctExplanation: '$2(x + 2y) = 2(4) \\Rightarrow 2x + 4y = 8$. The equations are identical. Infinitely many solutions.', wrongExplanations: { 0: 'The equations are multiples of each other. They represent the same line.', 1: 'The equations are consistent (same line), not inconsistent.', 3: 'We can determine the relationship by inspection.' } },
    { difficulty: 'hard', question: 'Solve: $3x - 2y = 1$, $5x + 2y = 15$. Solution:', options: ['$(2, 2.5)$', '$(1, 1)$', '$(3, 0)$', '$(2, 5)$'], correctIndex: 0, hint: '<p>Add to eliminate $y$.</p>', correctExplanation: 'Add: $8x = 16 \\Rightarrow x = 2$. Then $3(2) - 2y = 1 \\Rightarrow 6 - 2y = 1 \\Rightarrow y = 2.5$. Solution: $(2, 2.5)$.', wrongExplanations: { 1: 'Check: $3(1) - 2(1) = 1$, but $5(1) + 2(1) = 7 \\neq 15$. Fails equation 2.', 2: '$3(3) - 2(0) = 9 \\neq 1$. Fails equation 1.', 3: '$3(2) - 2(5) = -4 \\neq 1$. Fails equation 1.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'Solve: $x + y = 10$, $x - y = 4$. $x =$?', accept: [7, '7'], placeholder: 'x = ?', explanation: 'Add: $2x = 14 \\Rightarrow x = 7$.' },
    { difficulty: 'easy', question: 'Solve: $x + y = 5$, $y = 2$. $x =$?', accept: [3, '3'], placeholder: 'x = ?', explanation: 'Substitute: $x + 2 = 5 \\Rightarrow x = 3$.' },
    { difficulty: 'medium', question: 'Solve: $y = 3x$, $2x + y = 15$. $x =$?', accept: [3, '3'], placeholder: 'x = ?', explanation: '$2x + 3x = 15 \\Rightarrow 5x = 15 \\Rightarrow x = 3$. $y = 9$.' },
    { difficulty: 'medium', question: 'System: $2x + y = 7$, $x - y = 2$. Find $y$:', accept: [1, '1'], placeholder: 'y = ?', explanation: 'Add: $3x = 9 \\Rightarrow x = 3$. Then $y = 7 - 6 = 1$.' },
    { difficulty: 'hard', question: 'System: $3x + y = 5$, $6x + 2y = 10$. How many solutions? (0, 1, or infinity)', accept: ['infinity', 'infinite', 'infinitely many'], placeholder: '0, 1, or infinity', explanation: 'Second equation = $2 \\times$ first. Same line. Infinitely many.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'A store sells notebooks for 3 dollars and pens for 1 dollar. You buy 10 items for 22 dollars.', parts: [
      { question: 'Write equation 1 (total items, n = notebooks, p = pens):', accept: ['n+p=10', 'n + p = 10'], placeholder: 'n + p = ?', explanation: '$n + p = 10$.' },
      { question: 'Write equation 2 (total cost):', accept: ['3n+p=22', '3n + p = 22'], placeholder: '3n + p = ?', explanation: '$3n + p = 22$.' },
      { question: 'How many notebooks?', accept: [6, '6'], placeholder: 'Number', explanation: 'Subtract: $2n = 12 \\Rightarrow n = 6$. Then $p = 4$.' }
    ], completionMessage: 'Word problems translate to systems: one equation per constraint.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Solve $x + y = 7$, $2x - y = 5$ by elimination.', steps: [
      { content: 'Add the equations: $(x + y) + (2x - y) = 7 + 5$.' },
      { content: '$3x = 12$.' },
      { content: '$x = 4$.' },
      { content: 'From equation 1: $4 + y = 7 \\Rightarrow y = 3$.' },
      { content: 'Solution: $(4, 3)$. Check: $2(4) - 3 = 5$, so the solution satisfies the equation.' }
    ], explanation: 'Elimination: add or subtract equations to cancel one variable.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each system type to its geometric meaning:', pairs: [
      { left: 'One solution', right: 'Lines intersect at a point' },
      { left: 'No solution', right: 'Lines are parallel' },
      { left: 'Infinitely many', right: 'Lines are identical' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'System classification:', expression: 'If solving a system gives $0 = 5$, the system has {{0}} solution(s). If it gives $0 = 0$, there are {{1}} solutions.', blanks: [ { accept: ['no', '0', 'zero'], size: 4 }, { accept: ['infinitely many', 'infinite'], size: 16 } ], explanation: 'Contradiction = no solution. Identity = infinitely many.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Systems Strategy</h4>
    <ol><li><strong>Substitution:</strong> Use when one variable is already isolated, as in $y = mx + b$.</li>
    <li><strong>Elimination:</strong> Use when both equations are in standard form $ax + by = c$.</li>
    <li><strong>Classify the result:</strong> A single pair $(x, y)$ gives one solution; a false statement such as $0 = 5$ indicates no solution; an identity such as $0 = 0$ indicates infinitely many solutions.</li>
    <li><strong>Check:</strong> Substitute the ordered pair into both original equations.</li></ol></div>` }
}

] // end topics array
}); // end module push
})();
