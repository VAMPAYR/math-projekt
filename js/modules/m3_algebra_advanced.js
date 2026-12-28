/* ============================================================
   MODULE 3: Advanced Algebra
   Polynomials, Quadratics, Exponents, Logarithms
   ============================================================ */

(function() {
  if (!window.MATH_MODULES) window.MATH_MODULES = [];
  const WHY = (title, body) => `<div class="why-box"><div class="why-box-header" onclick="MathEngine.toggleWhyBox(this)">${title}</div><div class="why-box-body">${body}</div></div>`;
  // Equal 40-pixel units make swapping (x, y) a true reflection across y = x.
  const inversePaths = (() => {
    const values = [];
    const last = Math.log2(6.25);
    for (let x = -3; x < last; x += 0.025) values.push(x);
    values.push(last);
    const point = (x, y) => `${(150 + 40 * x).toFixed(3)} ${(270 - 40 * y).toFixed(3)}`;
    return {
      exponential: values.map((x, i) => `${i ? 'L' : 'M'} ${point(x, 2 ** x)}`).join(' '),
      logarithm: values.filter(x => x >= -1.5 - 1e-9)
        .map((x, i) => `${i ? 'L' : 'M'} ${point(2 ** x, x)}`).join(' ')
    };
  })();

  window.MATH_MODULES.push({
    id: 'algebra-advanced',
    order: 5,
    title: 'Advanced Algebra',
    description: 'Quadratic equations, exponentials, and logarithms. The equations that model growth, decay, and optimization. Requires: intermediate algebra.',
    topics: [
      /* ============ TOPIC 1: Polynomials & Factoring ============ */
      {
        id: 'polynomials-factoring',
        title: 'Polynomials and Factoring',
        description: 'Breaking polynomials into multiplicative pieces. Factoring is to algebra what prime factorization is to arithmetic.',

        prereqRecap: [
          { term: 'Multiplication', definition: '$3 \\times 4 = 12$. Multiplication combines quantities. Factoring reverses this: $12 = 3 \\times 4$.' },
          { term: 'Distributive Property', definition: '$a(b + c) = ab + ac$. This axiom is WHY factoring works: we "un-distribute."' },
          { term: 'Variable', definition: 'A letter representing an unknown quantity. $x$, $y$, $n$ are common.' }
        ],
        whyExists: { html: `
          <p><strong>Why factor polynomials?</strong> Factoring transforms addition/subtraction into multiplication. Multiplication has a property that addition lacks: <strong>the zero product property</strong>. If $ab = 0$, then $a = 0$ or $b = 0$. This property lets us solve equations.</p>
          <p><strong>Practical application:</strong> Every time an engineer calculates where a projectile hits the ground ($h(t) = 0$), they factor a polynomial. Revenue optimization, structural load analysis, and circuit design all reduce to finding polynomial roots.</p>
          ${WHY('Why does the distributive property make factoring possible?', '<p>The distributive axiom states $a(b + c) = ab + ac$. Factoring reads this equation <strong>right to left</strong>: if you see $ab + ac$, you can rewrite it as $a(b + c)$. Every factoring technique is a pattern-matched application of this single axiom. Without the distributive property, factoring would be impossible.</p>')}
          ${WHY('Why can\'t all polynomials be factored over the integers?', '<p>Consider $x^2 + 1$. For this to factor as $(x + a)(x + b)$, we need $ab = 1$ and $a + b = 0$. No pair of integers satisfies both conditions simultaneously. Over the <strong>complex numbers</strong>, it factors as $(x + i)(x - i)$. The algebraic closure of a number system determines what can be factored.</p>')}
        ` },

        hook: {
          html: `
            <div class="callout callout-puzzle">
              <h4> Puzzle: Area of a Garden</h4>
              <p>A rectangular garden has area $x^2 + 5x + 6$ square meters. What are the possible dimensions?</p>
              <p>If the area is length times width, we need two expressions that multiply to give $x^2 + 5x + 6$. We need two numbers that <strong>multiply to 6</strong> and <strong>add to 5</strong>. Those are 2 and 3.</p>
              <p>So $x^2 + 5x + 6 = (x + 2)(x + 3)$. The garden is $(x+2)$ meters by $(x+3)$ meters.</p>
            </div>
          `
        },

        concept: {
          html: `
            <p>A <strong>polynomial</strong> of degree $n$ is $a_n x^n + a_{n-1}x^{n-1} + \\cdots + a_1 x + a_0$ where $a_n \\neq 0$.</p>
            <div class="callout callout-key">
              <h4>Factoring Strategy Hierarchy</h4>
              <ol>
                <li><strong>GCF first:</strong> Always extract the greatest common factor. $6x^2 + 9x = 3x(2x + 3)$.</li>
                <li><strong>Difference of squares:</strong> $a^2 - b^2 = (a-b)(a+b)$.</li>
                <li><strong>Perfect square trinomial:</strong> $a^2 \\pm 2ab + b^2 = (a \\pm b)^2$.</li>
                <li><strong>Trinomial $x^2 + bx + c$:</strong> Find two numbers that multiply to $c$ and add to $b$.</li>
                <li><strong>Trinomial $ax^2 + bx + c$ (a ≠ 1):</strong> AC method: find two numbers that multiply to $ac$ and add to $b$, then factor by grouping.</li>
                <li><strong>Sum/Difference of cubes:</strong> $a^3 \\pm b^3 = (a \\pm b)(a^2 \\mp ab + b^2)$.</li>
                <li><strong>Factor by grouping:</strong> Group terms in pairs and extract common factors from each pair.</li>
              </ol>
            </div>
          `
        },

        definition: {
          html: `
            <p><strong>Factor Theorem:</strong> $(x - r)$ is a factor of polynomial $P(x)$ if and only if $P(r) = 0$.</p>
            <p><strong>Remainder Theorem:</strong> When $P(x)$ is divided by $(x - r)$, the remainder is $P(r)$.</p>
            <div class="math-block">$$P(x) = (x - r) \\cdot Q(x) + P(r)$$</div>
            <p><strong>Fundamental Theorem of Algebra:</strong> Every polynomial of degree $n \\geq 1$ with complex coefficients has exactly $n$ roots (counted with multiplicity) in $\\mathbb{C}$.</p>
          `
        },

        examples: [
          {
            title: 'Factoring a Trinomial ($a \\neq 1$)',
            problem: 'Factor $6x^2 + 11x - 10$.',
            steps: [
              { title: 'Compute $ac$', content: '$a \\cdot c = 6 \\cdot (-10) = -60$', why: 'The AC method: find two numbers whose product is $ac$ and whose sum is $b$.' },
              { title: 'Find the pair', content: 'We need two numbers that multiply to $-60$ and add to $11$. Try: $15$ and $-4$. Check: $15 \\times (-4) = -60$  and $15 + (-4) = 11$ .', why: 'Systematic search: start with factor pairs of 60 and assign signs to get the right sum.' },
              { title: 'Rewrite the middle term', content: '$6x^2 + 15x - 4x - 10$', why: 'Replace $11x$ with $15x - 4x$. The polynomial is unchanged; the middle term is split.' },
              { title: 'Factor by grouping', content: '$3x(2x + 5) - 2(2x + 5) = (3x - 2)(2x + 5)$', why: 'Group first two and last two terms. Extract the GCF from each group. The common binomial factor $(2x + 5)$ emerges.' },
              { title: 'Verify by expanding', content: '$(3x - 2)(2x + 5) = 6x^2 + 15x - 4x - 10 = 6x^2 + 11x - 10$ ', why: 'Always multiply back to confirm.' }
            ]
          }
        ],

        flashCards: [
      { type: 'how', front: 'How to factor a difference of squares?', back: '$a^2 - b^2 = (a+b)(a-b)$. Always. Example: $x^2 - 9 = (x+3)(x-3)$. Works because the middle terms cancel: $(a+b)(a-b) = a^2 - ab + ab - b^2 = a^2 - b^2$.' },
      { type: 'why', front: 'Why can you factor a sum of cubes but not a sum of squares?', back: '$a^3 + b^3 = (a+b)(a^2-ab+b^2)$. But $a^2+b^2$ has no real factors: (a+bi)(a-bi) requires complex numbers. Sum of squares is irreducible over the reals.' },
      { type: 'how', front: 'How to factor by grouping?', back: 'Split into two pairs, factor each. Example: $x^3+x^2+2x+2 = x^2(x+1)+2(x+1) = (x^2+2)(x+1)$. The common binomial factor emerges.' }
    ],
    exercises: [
          {
            difficulty: 'easy',
            question: 'Factor: $x^2 - 9$',
            options: ['$(x-3)^2$', '$(x-3)(x+3)$', '$(x-9)(x+1)$', 'Cannot be factored'],
            correctIndex: 1,
            hint: '<p>$a^2 - b^2 = (a-b)(a+b)$.</p>',
            correctExplanation: '$x^2 - 9 = (x-3)(x+3)$.',
            wrongExplanations: { 0: '$(x-3)^2 = x^2 - 6x + 9$.', 2: '$(x-9)(x+1) = x^2 - 8x - 9$.', 3: 'Difference of squares.' }
          },
          {
            difficulty: 'easy',
            question: 'GCF of $6x^2 + 9x$:',
            options: ['$3x$', '$3$', '$6x$', '$x$'],
            correctIndex: 0,
            hint: '<p>Find the largest factor common to both terms.</p>',
            correctExplanation: '$6x^2 + 9x = 3x(2x + 3)$. GCF = $3x$.',
            wrongExplanations: { 1: '$3$ divides coefficients but $x$ is also common.', 2: '$6x$ does not divide $9x$ evenly.', 3: '$x$ divides variables but $3$ is also common.' }
          },
          {
            difficulty: 'medium',
            question: 'Factor: $2x^2 + 7x + 3$',
            options: ['$(2x+1)(x+3)$', '$(2x+3)(x+1)$', '$(x+3)(2x-1)$', '$(2x-1)(x-3)$'],
            correctIndex: 0,
            hint: '<p>$ac = 6$. Find two numbers multiplying to 6 and adding to 7.</p>',
            correctExplanation: 'AC method: $6$ and $1$. Rewrite: $2x^2 + 6x + x + 3 = 2x(x+3) + 1(x+3) = (2x+1)(x+3)$.',
            wrongExplanations: { 1: '$(2x+3)(x+1) = 2x^2 + 5x + 3 \\neq 2x^2 + 7x + 3$.', 2: '$(x+3)(2x-1) = 2x^2 + 5x - 3$.', 3: '$(2x-1)(x-3) = 2x^2 - 7x + 3$.' }
          },
          {
            difficulty: 'hard',
            question: 'Factor: $x^3 - 8$',
            options: ['$(x-2)(x^2+2x+4)$', '$(x-2)^3$', '$(x-2)(x^2-4)$', '$(x-2)(x^2+4)$'],
            correctIndex: 0,
            hint: '<p>Difference of cubes: $a^3 - b^3 = (a-b)(a^2+ab+b^2)$.</p>',
            correctExplanation: '$x^3 - 2^3 = (x-2)(x^2 + 2x + 4)$.',
            wrongExplanations: { 1: '$(x-2)^3 = x^3 - 6x^2 + 12x - 8 \\neq x^3 - 8$.', 2: '$x^2-4$ factors further; the correct second factor is $x^2+2x+4$.', 3: 'Missing the $+2x$ middle term.' }
          }
        ],
        freeResponse: [
          { difficulty: 'easy', question: 'Factor $x^2 - 25$:', accept: ['(x-5)(x+5)', '(x+5)(x-5)'], placeholder: 'e.g. (x-a)(x+b)', explanation: 'Difference of squares: $(x-5)(x+5)$.' },
          { difficulty: 'easy', question: 'Factor out the GCF: $4x^3 + 8x^2$:', accept: ['4x^2(x+2)'], placeholder: 'e.g. ax(bx+c)', explanation: 'GCF = $4x^2$. $4x^2(x + 2)$.' },
          { difficulty: 'medium', question: 'Factor $x^2 + 5x + 6$:', accept: ['(x+2)(x+3)', '(x+3)(x+2)'], placeholder: 'e.g. (x+a)(x+b)', explanation: '$2 \\times 3 = 6$, $2 + 3 = 5$. $(x+2)(x+3)$.' },
          { difficulty: 'hard', question: 'Factor $x^3 + 27$:', accept: ['(x+3)(x^2-3x+9)'], placeholder: 'Sum of cubes', explanation: '$x^3 + 3^3 = (x+3)(x^2 - 3x + 9)$.' },
    { difficulty: 'easy', question: 'What is the degree of $3x^4 + 2x^2 - x + 7$?', accept: [4, '4'], placeholder: 'Number', explanation: 'Highest power of $x$ is 4.' },
    { difficulty: 'medium', question: 'Is $(x - 2)$ a factor of $x^3 - 8$? (yes/no)', accept: ['yes'], placeholder: 'yes/no', explanation: '$f(2) = 8 - 8 = 0$. By the factor theorem, $(x-2)$ is a factor.' },
    { difficulty: 'hard', question: 'Divide $x^3 + 1$ by $x + 1$. Quotient:', accept: ['x^2-x+1', 'x^2 - x + 1'], placeholder: 'Expression', explanation: '$x^3 + 1 = (x+1)(x^2 - x + 1)$. Sum of cubes.' },
    { difficulty: 'easy', question: 'How many roots (counting multiplicity) does a degree-5 polynomial have?', accept: [5, '5'], placeholder: 'Number', explanation: 'Fundamental theorem of algebra: a degree-$n$ polynomial has exactly $n$ roots (counting multiplicity, including complex).' },
    { difficulty: 'hard', question: 'If $f(x) = x^4 - 1$, find all real roots:', accept: ['1, -1', '-1, 1', '1,-1'], placeholder: 'Roots', explanation: '$x^4 - 1 = (x^2-1)(x^2+1) = (x-1)(x+1)(x^2+1)$. Real roots: $\\pm 1$.' },
    { difficulty: 'medium', question: 'The remainder when $x^3 + 2x - 1$ is divided by $(x - 1)$:', accept: [2, '2'], placeholder: 'Number', explanation: 'Remainder theorem: $f(1) = 1 + 2 - 1 = 2$.' },
    { difficulty: 'hard', question: 'Descartes\' rule: $f(x) = x^3 - 3x + 2$. Number of sign changes:', accept: [2, '2'], placeholder: 'Number', explanation: 'Coefficients: $+, -, +$. Two sign changes: at most 2 positive real roots.' },
    { difficulty: 'medium', question: 'Synthetic division of $x^3 + 2x^2 - x - 2$ by $(x - 1)$ gives remainder:', accept: [0, '0'], placeholder: 'Number', explanation: '$f(1) = 1 + 2 - 1 - 2 = 0$. No remainder.' },
    { difficulty: 'easy', question: '$x^2 + bx - 28 = (x + 7)(x - 4)$ for every $x$. What is $b$?', accept: [3], placeholder: 'Number', hint: '<p>Multiply the two brackets, or add the right pair of numbers.</p>', explanation: 'Multiplying out gives two terms with $x$, so $b$ is the sum of the two numbers: $b = 7 - 4 = 3$.' },
    { difficulty: 'medium', question: 'Leading coefficient of $-5x^3 + 2x^2 + 1$:', accept: [-5, '-5'], placeholder: 'Number', explanation: 'Leading coefficient is the coefficient of the highest-degree term: $-5$.' },
    { difficulty: 'hard', question: 'If $f(x) = x^3 - 6x^2 + 11x - 6$, then $f(1) =$?', accept: [0, '0'], placeholder: 'Number', explanation: '$1 - 6 + 11 - 6 = 0$. So $x = 1$ is a root.' },
    { difficulty: 'easy', question: 'What is the constant term of $(x + 2)(x - 5)(x + 3)$?', accept: [-30], placeholder: 'Number', hint: '<p>Only one product of three terms has no $x$.</p>', explanation: 'Multiply the three numbers: $2 \\cdot (-5) \\cdot 3 = -30$. Every other product contains an $x$.' },
    { difficulty: 'hard', question: 'Rational root theorem: candidate roots for $x^3 - 2x + 1$:', accept: ['1, -1', '-1, 1', 'pm 1'], placeholder: 'Roots', explanation: 'Constant = 1, leading = 1. Candidates: $\\pm 1$.' },
    { difficulty: 'medium', question: 'What is the coefficient of $x^2$ in $(x + 3)(x^2 - 5x + 7)$?', accept: [-2], placeholder: 'Number', hint: '<p>Two products contribute to $x^2$.</p>', explanation: '$x^2$ comes from $x$ times $-5x$ and from $3$ times $x^2$. The coefficient is $3 - 5 = -2$.' },
    { difficulty: 'hard', question: 'How many turning points can a degree-4 polynomial have at most?', accept: [3, '3'], placeholder: 'Number', explanation: 'At most $n - 1 = 3$ turning points.' },
    { difficulty: 'hard', question: 'Factor $3x^2 + 13x - 10$:', accept: ['(3x-2)(x+5)', '(x+5)(3x-2)'], placeholder: 'e.g. (2x+1)(x+5)', hint: '<p>Look for two numbers whose product is $ac$ and whose sum is $b$.</p>', explanation: 'The numbers $15$ and $-2$ have the product $-30$ and the sum $13$. Split the middle term with them and factor by grouping. The result is $(3x - 2)(x + 5)$.' },
    { difficulty: 'medium', question: 'What is the degree of $(x^3 + 1)^4(x^2 - 2)$?', accept: [14], placeholder: 'Number', hint: '<p>Powers of a power multiply, and factors add their degrees.</p>', explanation: 'The first factor has the degree $3 \\cdot 4 = 12$, and the second has the degree 2. The product has the degree $12 + 2 = 14$.' },
    { difficulty: 'medium', question: 'Multiplicity of root $x = 2$ in $(x-2)^3(x+1)$:', accept: [3, '3'], placeholder: 'Number', explanation: 'Exponent on $(x-2)$: multiplicity 3.' },
    { difficulty: 'medium', question: 'End behavior: even degree, negative leading coefficient. As $x \\to \\pm\\infty$, $f \\to$:', accept: ['-infinity', '-inf'], placeholder: 'Direction', explanation: 'Even degree + negative LC: both ends go to $-\\infty$.' },
    { difficulty: 'hard', question: 'Synthetic division of $x^3 - 2x^2 + x - 3$ by $(x - 1)$: remainder:', accept: [-3, '-3'], placeholder: 'Number', explanation: '$f(1) = 1 - 2 + 1 - 3 = -3$.' },
    { difficulty: 'hard', question: 'Factor by grouping: $x^3 + 4x^2 + 7x + 28$', accept: ['(x^2+7)(x+4)', '(x+4)(x^2+7)'], placeholder: 'e.g. (x^2+3)(x+5)', hint: '<p>Take the first two terms and the last two terms as groups.</p>', explanation: '$x^2(x + 4) + 7(x + 4)$ has the common factor $(x + 4)$. The result is $(x^2 + 7)(x + 4)$.' },
    { difficulty: 'hard', question: 'Descartes: $f(x) = x^4 - x^2 + 1$ sign changes:', accept: [2, '2'], placeholder: 'Count', explanation: '$+, -, +$: two sign changes. At most 2 positive real roots.' },
    { difficulty: 'medium', question: '$x = 3$ is a zero of $x^2 - 11x + k$. What is $k$?', accept: [24], placeholder: 'Number', hint: '<p>A zero makes the whole polynomial equal to 0.</p>', explanation: 'Put in $x = 3$: $9 - 33 + k = 0$. So $k = 33 - 9 = 24$.' },
    { difficulty: 'medium', question: 'A polynomial has the degree 9. The number $2$ is a zero of multiplicity 3, and $-5$ is a zero of multiplicity 2. How many complex zeros are left, counted with multiplicity?', accept: [4], placeholder: 'Number', hint: '<p>Count every zero as often as its multiplicity says.</p>', explanation: 'A polynomial of degree 9 has exactly 9 complex zeros, counted with multiplicity. So $9 - 3 - 2 = 4$ are left.' },
    { difficulty: 'easy', question: 'Work out $53^2 - 47^2$ without squaring either number.', accept: [600], placeholder: 'Number', hint: '<p>Use $a^2 - b^2 = (a - b)(a + b)$.</p>', explanation: '$53^2 - 47^2 = (53 - 47)(53 + 47) = 6 \\cdot 100 = 600$.' },
    { difficulty: 'hard', question: 'Complex conjugate of $3 + 4i$:', accept: ['3-4i', '3 - 4i'], placeholder: 'Number', explanation: 'Conjugate: flip the sign of the imaginary part.' },
    { difficulty: 'hard', question: 'Factor $x^4 - 13x^2 + 36$ into linear factors.', accept: ['(x-2)(x+2)(x-3)(x+3)'], placeholder: 'e.g. (x-1)(x+1)(x-4)(x+4)', hint: '<p>Write $u = x^2$ and factor the quadratic in $u$ first.</p>', explanation: '$x^4 - 13x^2 + 36 = (x^2 - 4)(x^2 - 9)$. Both factors are differences of squares, so the result is $(x - 2)(x + 2)(x - 3)(x + 3)$.' },
    { difficulty: 'hard', question: '$(2+3i)(2-3i) =$?', accept: [13, '13'], placeholder: 'Number', explanation: '$4 + 9 = 13$. Product of conjugates: $a^2 + b^2$.' },
    { difficulty: 'medium', question: 'What is the remainder when $x^3 + 4x^2 - 3x + 5$ is divided by $x + 2$?', accept: [19], placeholder: 'Number', hint: '<p>The remainder is the value of the polynomial at one number.</p>', explanation: 'Put in $x = -2$, because $x + 2$ is 0 there: $-8 + 16 + 6 + 5 = 19$.' },
    { difficulty: 'medium', question: 'A rectangle has the area $x^2 + 11x + 24$, and one side is $x + 3$. How long is the other side when $x = 10$?', accept: [18], placeholder: 'Number', hint: '<p>Factor the area to find the other side.</p>', explanation: '$x^2 + 11x + 24 = (x + 3)(x + 8)$, so the other side is $x + 8$. At $x = 10$ it is $10 + 8 = 18$.' },
    { difficulty: 'medium', question: 'Conjugate pairs: if $3 - 2i$ is root, so is:', accept: ['3+2i', '3 + 2i'], placeholder: 'Root', explanation: 'Complex roots come in conjugate pairs (for real coefficients).' },
    { difficulty: 'easy', question: 'Two numbers add to $14$ and multiply to $45$. What is the larger one?', accept: [9], placeholder: 'Number', hint: '<p>List the pairs of factors of the product.</p>', explanation: '$9 \\cdot 5 = 45$ and $9 + 5 = 14$. The two numbers are $5$ and $9$, and the larger one is $9$.' },
    { difficulty: 'medium', question: 'Divide $3x^2 - x - 10$ by $x - 2$. What is the quotient?', accept: ['3x+5'], placeholder: 'e.g. 3x+4', hint: '<p>Divide the leading terms first, and then look at what is left.</p>', explanation: '$3x \\cdot (x - 2)$ takes care of $3x^2$ and leaves $5x - 10$, which is $5$ times $(x - 2)$. The quotient is $3x + 5$, with no remainder.' },
    { difficulty: 'hard', question: 'How many different numbers does the rational root theorem allow as zeros of $x^3 + 2x^2 - 5x + 12$?', accept: [12], placeholder: 'Number', hint: '<p>Every candidate divides the constant term, and it may have either sign.</p>', explanation: 'The leading coefficient is 1, so every candidate divides 12. The positive divisors are 1, 2, 3, 4, 6, 12. With both signs there are $2 \\cdot 6 = 12$ candidates.' }
        ],
        stepBuilder: [
          { difficulty: 'medium', question: 'Factor $6x^2 + 11x - 10$ by the AC method.', steps: [
            { content: '$ac = 6 \\times (-10) = -60$.' },
            { content: 'Find pair: $15 \\times (-4) = -60$ and $15 + (-4) = 11$.' },
            { content: 'Rewrite: $6x^2 + 15x - 4x - 10$.' },
            { content: 'Group: $3x(2x+5) - 2(2x+5) = (3x-2)(2x+5)$.' },
    { difficulty: 'hard', question: 'Factor $x^3 - 6x^2 + 11x - 6$ completely.', steps: [
      { content: 'Try $x = 1$: $1 - 6 + 11 - 6 = 0$. So $(x-1)$ is a factor.' },
      { content: 'Divide: $x^3 - 6x^2 + 11x - 6 = (x-1)(x^2 - 5x + 6)$.' },
      { content: 'Factor the quadratic: $x^2 - 5x + 6 = (x-2)(x-3)$.' },
      { content: 'Result: $(x-1)(x-2)(x-3)$.' }
    ], explanation: 'Rational root theorem: test integer divisors of the constant term. Then factor the remaining quadratic.' }
          ], explanation: 'AC method: multiply $a \\times c$, find factor pair summing to $b$, then group.' }
        ],
        matching: [
          { difficulty: 'easy', instruction: 'Match each pattern to its factored form:', pairs: [
            { left: '$a^2 - b^2$', right: '$(a-b)(a+b)$' },
            { left: '$a^2 + 2ab + b^2$', right: '$(a+b)^2$' },
            { left: '$a^3 - b^3$', right: '$(a-b)(a^2+ab+b^2)$' },
            { left: '$a^3 + b^3$', right: '$(a+b)(a^2-ab+b^2)$' }
          ] }
        ],
        fillBlanks: [
          { difficulty: 'easy', context: 'Factoring strategy:', expression: 'Always extract the {{0}} first before other methods.', blanks: [ { accept: ['GCF', 'greatest common factor'], size: 6 } ], explanation: 'GCF is always step 1.' },
          { difficulty: 'medium', context: 'Factor Theorem:', expression: '$(x-r)$ is a factor of $P(x)$ if and only if $P(r) =$ {{0}}.', blanks: [ { accept: ['0'], size: 3 } ], explanation: 'The Factor Theorem: $P(r) = 0$ iff $(x-r)$ divides $P(x)$.' },
    { difficulty: 'medium', context: 'Polynomial end behavior:', expression: 'A polynomial with positive leading coefficient and odd degree goes to $+\\infty$ as $x \\to$ {{0}}.', blanks: [ { accept: ['+infinity', 'infinity', 'inf'], size: 8 } ], explanation: 'Odd degree, positive leading coefficient: rises to right, falls to left.' }
        ],
        multiPart: [
          { difficulty: 'hard', question: 'Factor $x^4 - 16$ completely.', parts: [
            { question: 'First step: difference of squares gives:', accept: ['(x^2-4)(x^2+4)'], placeholder: '(a)(b)', explanation: '$x^4 - 16 = (x^2)^2 - 4^2 = (x^2-4)(x^2+4)$.' },
            { question: '$x^2 - 4$ factors further to:', accept: ['(x-2)(x+2)'], placeholder: '(a)(b)', explanation: 'Another difference of squares.' },
            { question: 'Does $x^2 + 4$ factor over reals? (yes/no)', accept: ['no', 'No'], placeholder: 'yes/no', explanation: 'Sum of squares does not factor over $\\mathbb{R}$.' }
          ], completionMessage: 'Complete factoring: $(x-2)(x+2)(x^2+4)$. Always check if factors can be factored further.' }
        ],

        stuckGuide: {
          html: `
            <div class="callout callout-tip">
              <h4> Factoring Decision Tree</h4>
              <ol>
                <li>Is there a GCF? Factor it out first.</li>
                <li>How many terms? <p>2 terms:</strong> check difference of squares or sum/difference of cubes. <p>3 terms:</strong> use the trinomial methods. <p>4 terms:</strong> try grouping.</li>
                <li>After factoring, check: can any factor be factored further?</li>
                <li>Always verify by multiplying the factors back together.</li>
              </ol>
            </div>
          `
        }
      },

      /* ============ TOPIC 2: Quadratic Equations ============ */
      {
        id: 'quadratic-equations',
        title: 'Quadratic Equations',
        description: 'Second-degree equations, the quadratic formula, and the geometry of parabolas.',

        prereqRecap: [
          { term: 'Polynomial', definition: 'An expression like $ax^2 + bx + c$. A quadratic is a polynomial of degree 2.' },
          { term: 'Factoring', definition: 'Rewriting a polynomial as a product of simpler expressions. $(x-2)(x-3) = x^2 - 5x + 6$.' },
          { term: 'Square Root', definition: '$\\sqrt{a}$ is the number whose square is $a$. $\\sqrt{9} = 3$ because $3^2 = 9$.' }
        ],
        whyExists: { html: `
          <p><strong>Why do quadratic equations matter?</strong> Linear equations ($ax + b = 0$) model constant-rate change. Quadratics ($ax^2 + bx + c = 0$) model <strong>acceleration</strong>: falling objects, projectile trajectories, area optimization, and any situation where the rate of change itself changes.</p>
          <p><strong>Why does the quadratic formula exist?</strong> Factoring only works when the roots are "nice" numbers. The quadratic formula gives the roots of ANY quadratic, even when they are irrational or complex. It is derived by <strong>completing the square</strong> on the general equation $ax^2 + bx + c = 0$. This derivation is an algebraic proof: every step follows from field axioms.</p>
          <p><strong>Practical application:</strong> Structural engineers use the discriminant ($b^2 - 4ac$) to determine whether a bridge support can handle two distinct load points, one critical load point, or no real failure point. Economists use quadratics to model supply-demand equilibrium.</p>
          ${WHY('Why does completing the square work?', '<p>Completing the square exploits the identity $(x + k)^2 = x^2 + 2kx + k^2$. By adding and subtracting $k^2$, we force a perfect square out of any trinomial. This transforms $ax^2 + bx + c = 0$ into $(x + \\frac{b}{2a})^2 = \\frac{b^2 - 4ac}{4a^2}$. Taking square roots yields the quadratic formula. The technique works because the field axioms guarantee that adding the same quantity to both sides preserves equality.</p>')}
        ` },

        hook: {
          html: `
            <div class="callout callout-puzzle">
              <h4> Puzzle: The Thrown Ball</h4>
              <p>A ball is thrown upward at 20 m/s from a height of 1.5 m. Its height at time $t$ is $h(t) = -4.9t^2 + 20t + 1.5$. When does it hit the ground?</p>
              <p>Ground means $h(t) = 0$. This is a quadratic equation: $-4.9t^2 + 20t + 1.5 = 0$. Solving it reveals the exact moment of impact.</p>
            </div>
          `
        },

        concept: {
          html: `

<div class="math-diagram">
<svg viewBox="0 0 400 300" width="400" height="300" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="m3-parabola-title m3-parabola-desc">
  <title id="m3-parabola-title">A downward-opening parabola</title>
  <desc id="m3-parabola-desc">The curve crosses the horizontal axis at two roots, equally spaced from its axis of symmetry. The vertex is its highest point.</desc>
  <line x1="40" y1="240" x2="380" y2="240" stroke="var(--text-secondary)" stroke-width="1"/>
  <line x1="200" y1="20" x2="200" y2="275" stroke="var(--text-secondary)" stroke-width="1"/>
  <!-- This exact quadratic has y = 40 + (2/81)(x - 200)^2 in SVG coordinates. -->
  <path data-curve="parabola" d="M 101 282 Q 200 -202 299 282" fill="none" stroke="var(--accent-blue)" stroke-width="2.5"/>
  <line data-axis="symmetry" x1="200" y1="20" x2="200" y2="275" stroke="var(--accent-amber)" stroke-width="1" stroke-dasharray="4,3"/>
  <circle data-point="vertex" cx="200" cy="40" r="5" fill="var(--accent-green)"/>
  <text x="210" y="35" fill="var(--accent-green)" font-size="11" font-family="Inter,sans-serif">vertex (h, k)</text>
  <circle data-point="root" cx="110" cy="240" r="4" fill="var(--accent-red)"/>
  <circle data-point="root" cx="290" cy="240" r="4" fill="var(--accent-red)"/>
  <text x="76" y="258" fill="var(--accent-red)" font-size="10" font-family="Inter,sans-serif">root r₁</text>
  <text x="302" y="258" fill="var(--accent-red)" font-size="10" font-family="Inter,sans-serif">root r₂</text>
  <text x="155" y="15" fill="var(--accent-amber)" font-size="10" font-family="Inter,sans-serif">axis: x = h</text>
  <text x="265" y="100" fill="var(--accent-blue)" font-size="12" font-family="Inter,sans-serif">y = a(x-h)² + k</text>
  <text x="280" y="118" fill="var(--text-secondary)" font-size="10" font-family="Inter,sans-serif">a &lt; 0 here</text>
</svg>
</div>
<p class="math-diagram-label">For a &lt; 0, the parabola opens downward. Its vertex is (h, k), its roots lie on the x-axis, and its axis of symmetry is x = h.</p>

            <p>A <strong>quadratic equation</strong> has the standard form $ax^2 + bx + c = 0$ where $a \\neq 0$. The word "quadratic" comes from the Latin <em>quadratus</em> (squared). These equations model projectile motion, optimization, area problems, and any phenomenon with a squared relationship.</p>

            <div class="callout callout-key"><h4>Three Methods to Solve $ax^2 + bx + c = 0$</h4>
            <p><strong>Method 1: Factoring.</strong> If the quadratic factors over integers, this is the fastest approach. Set each factor to zero (Zero Product Property: if $AB = 0$, then $A = 0$ or $B = 0$).</p>
            <p>Example: $x^2 - 5x + 6 = 0 \\Rightarrow (x-2)(x-3) = 0 \\Rightarrow x = 2$ or $x = 3$.</p>

            <p><strong>Method 2: Completing the Square.</strong> This transforms $ax^2 + bx + c = 0$ into the form $(x-h)^2 = k$. The procedure:</p>
            <ol>
              <li>Divide both sides by $a$ (make the leading coefficient 1): $x^2 + \\frac{b}{a}x = -\\frac{c}{a}$</li>
              <li>Take half the coefficient of $x$: $\\frac{b}{2a}$. Square it: $\\frac{b^2}{4a^2}$.</li>
              <li>Add $\\frac{b^2}{4a^2}$ to both sides: $x^2 + \\frac{b}{a}x + \\frac{b^2}{4a^2} = \\frac{b^2}{4a^2} - \\frac{c}{a}$</li>
              <li>Left side is now a perfect square: $\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}$</li>
              <li>Take square roots: $x + \\frac{b}{2a} = \\pm \\frac{\\sqrt{b^2 - 4ac}}{2a}$</li>
              <li>Solve for $x$: $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ (the Quadratic Formula)</li>
            </ol>
            <p>This derivation proves why the quadratic formula works. It is completing the square on the general equation.</p>

            <p><strong>Method 3: Quadratic Formula.</strong> Works universally for any quadratic, including those that do not factor over integers.</p>
            </div>

            <div class="callout callout-key"><h4>The Discriminant: $\\Delta = b^2 - 4ac$</h4>
            <p>The expression under the square root determines the nature of the solutions:</p>
            <ul>
              <li>$\\Delta \\gt 0$: <strong>Two distinct real solutions.</strong> The parabola crosses the x-axis at two points. If $\\Delta$ is a perfect square, the roots are rational.</li>
              <li>$\\Delta = 0$: <strong>One repeated real solution</strong> (a double root). The parabola touches the x-axis at its vertex. The equation $(x-r)^2 = 0$ has $r$ as a double root.</li>
              <li>$\\Delta \\lt 0$: <strong>No real solutions</strong> (two complex conjugate solutions $a \\pm bi$). The parabola does not intersect the x-axis.</li>
            </ul></div>

            <div class="callout callout-key"><h4>Vieta's Formulas (Root-Coefficient Relations)</h4>
            <p>If $r_1$ and $r_2$ are the roots of $ax^2 + bx + c = 0$, then:</p>
            <ul>
              <li><strong>Sum of roots:</strong> $r_1 + r_2 = -\\frac{b}{a}$</li>
              <li><strong>Product of roots:</strong> $r_1 \\cdot r_2 = \\frac{c}{a}$</li>
            </ul>
            <p>These follow directly from $a(x-r_1)(x-r_2) = ax^2 - a(r_1+r_2)x + ar_1r_2$, comparing coefficients.</p>
            <p>Practical use: check your solutions without re-substituting. For $x^2 - 5x + 6 = 0$: roots $2, 3$. Sum = $5 = -(-5)/1$ . Product = $6 = 6/1$ .</p></div>

            <div class="callout callout-key"><h4>Geometry: The Parabola $y = ax^2 + bx + c$</h4>
            <p><strong>Vertex Form:</strong> $y = a(x-h)^2 + k$ where $(h,k)$ is the vertex.</p>
            <p>Conversion formulas: $h = -\\frac{b}{2a}$, $k = c - \\frac{b^2}{4a}$.</p>
            <p><strong>Direction:</strong> $a \\gt 0$ opens upward (vertex is minimum). $a \\lt 0$ opens downward (vertex is maximum).</p>
            <p><strong>Axis of Symmetry:</strong> The vertical line $x = h = -\\frac{b}{2a}$.</p>
            <p><strong>y-intercept:</strong> The point $(0, c)$. Set $x = 0$.</p>
            <p><strong>x-intercepts:</strong> The solutions to $ax^2 + bx + c = 0$ (the roots). These are where the parabola crosses the x-axis.</p></div>
          `
        },

        definition: {
          html: `
            <p><strong>The Quadratic Formula:</strong></p>
            <div class="math-block">$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$</div>
            <div class="callout callout-notation">
              <h4> Reading This Formula</h4>
              <p>$\\pm$ means "plus or minus," yielding two solutions. $b^2 - 4ac$ is under the square root (the discriminant $\\Delta$). The entire expression is divided by $2a$. This formula is derived by completing the square on the general form $ax^2 + bx + c = 0$.</p>
            </div>
            <p><strong>Vertex Form:</strong> $y = a(x - h)^2 + k$ where $(h, k)$ is the vertex of the parabola.</p>
            <p>Conversion: $h = -\\frac{b}{2a}$ and $k = f(h) = c - \\frac{b^2}{4a}$.</p>
          `
        },

        examples: [
          {
            title: 'Solving with the Quadratic Formula',
            problem: 'Solve $2x^2 - 5x - 3 = 0$.',
            steps: [
              { title: 'Identify $a$, $b$, $c$', content: '$a = 2$, $b = -5$, $c = -3$.', why: 'Match coefficients to the standard form $ax^2 + bx + c = 0$. Pay attention to signs.' },
              { title: 'Compute the discriminant', content: '$\\Delta = (-5)^2 - 4(2)(-3) = 25 + 24 = 49$', why: '$\\Delta \\gt 0$ means two distinct real roots. $\\Delta = 49 = 7^2$, so the roots will be rational.' },
              { title: 'Apply the formula', content: '$x = \\frac{-(-5) \\pm \\sqrt{49}}{2(2)} = \\frac{5 \\pm 7}{4}$', why: 'Substitute into the quadratic formula. The $\\pm$ splits into two cases.' },
              { title: 'Compute both solutions', content: '$x_1 = \\frac{5 + 7}{4} = \\frac{12}{4} = 3$ and $x_2 = \\frac{5 - 7}{4} = \\frac{-2}{4} = -\\frac{1}{2}$', why: 'The two signs of $\\pm$ give the two roots.' },
              { title: 'Verify $x = 3$', content: '$2(9) - 5(3) - 3 = 18 - 15 - 3 = 0$ ', why: 'Always substitute back. Both roots should produce zero.' }
            ]
          },
          {
            title: 'Completing the Square',
            problem: 'Solve $x^2 + 6x + 2 = 0$ by completing the square.',
            steps: [
              { title: 'Move the constant', content: '$x^2 + 6x = -2$', why: 'Isolate the variable terms on one side.' },
              { title: 'Complete the square', content: 'Half of $6$ is $3$. Square it: $9$. Add $9$ to both sides: $x^2 + 6x + 9 = -2 + 9 = 7$', why: 'Adding $(b/2)^2$ to both sides creates a perfect square trinomial on the left.' },
              { title: 'Factor the left side', content: '$(x + 3)^2 = 7$', why: '$x^2 + 6x + 9 = (x + 3)^2$. This is why we added $9$: to make a perfect square.' },
              { title: 'Take square roots', content: '$x + 3 = \\pm\\sqrt{7}$, so $x = -3 \\pm \\sqrt{7}$', why: 'Taking the square root of both sides introduces $\\pm$. Two solutions.' }
            ]
          }
        ],

        flashCards: [
      { type: 'define', front: 'What is a quadratic?', back: '$ax^2+bx+c=0$, a not zero. At most 2 solutions (roots). Graph is a parabola.' },
      { type: 'why', front: 'Why does the quadratic formula work?', back: 'Derived by completing the square on $ax^2+bx+c=0$. Systematic algebra isolates x.' },
      { type: 'how', front: 'What does the discriminant tell you?', back: '$b^2-4ac$: positive=2 roots, zero=1 root, negative=no real roots.' },
      { type: 'why', front: 'Why does a parabola have a vertex?', back: '$x^2$ forces the function to change direction. Vertex is the turning point at $x=-b/(2a)$.' }
    ],
    exercises: [
          {
            difficulty: 'easy',
            question: 'What is the discriminant of $x^2 - 4x + 4 = 0$?',
            options: ['$0$', '$32$', '$-32$', '$8$'],
            correctIndex: 0,
            hint: '<p>$\\Delta = b^2 - 4ac$.</p>',
            correctExplanation: '$(-4)^2 - 4(1)(4) = 16 - 16 = 0$. One repeated root.',
            wrongExplanations: { 1: '$16 + 16$ is wrong; formula subtracts.', 2: '$c = +4$, so $4ac = 16$.', 3: 'That is $2b$.' }
          },
          {
            difficulty: 'medium',
            question: 'Solve $x^2 - 2x - 8 = 0$. What are the solutions?',
            options: ['$x = 4, x = -2$', '$x = -4, x = 2$', '$x = 4, x = 2$', '$x = -4, x = -2$'],
            correctIndex: 0,
            hint: '<p>Factor: find two numbers that multiply to $-8$ and add to $-2$.</p>',
            correctExplanation: '$x^2 - 2x - 8 = (x - 4)(x + 2) = 0$. So $x = 4$ or $x = -2$. Check: $-4 \\times 2 = -8$  and $-4 + 2 = -2$ .',
            wrongExplanations: { 1: 'Check the signs in your factoring. $(-4)(2) = -8$ , but $-4 + 2 = -2$  gives factors $(x - 4)(x + 2)$.', 2: 'These multiply to $8$, not $-8$. One factor must be negative.', 3: 'These add to $-6$, not $-2$.' }
          },
          {
            difficulty: 'hard',
            question: 'Solve $3x^2 - 2x - 1 = 0$ using the quadratic formula. Solutions:',
            options: ['$x = 1, x = -1/3$', '$x = -1, x = 1/3$', '$x = 1, x = 1/3$', '$x = 2, x = -1$'],
            correctIndex: 0,
            hint: '<p>$x = \\frac{2 \\pm \\sqrt{4+12}}{6} = \\frac{2 \\pm 4}{6}$.</p>',
            correctExplanation: '$\\Delta = 4 + 12 = 16$. $x = \\frac{2+4}{6} = 1$ or $x = \\frac{2-4}{6} = -\\frac{1}{3}$.',
            wrongExplanations: { 1: 'Check $\\frac{2+4}{6} = 1$, not $-1$.', 2: '$\\frac{2-4}{6} = -1/3$, not $+1/3$.', 3: 'Use the formula, not guessing.' }
          }
        ,

    /* Quadratic intuition */
    {
      question: 'A ball thrown upward follows $y = -16t^2 + 48t$. When does it hit the ground $(y = 0)$?',
      type: 'mc',
      options: ['t = 0 and t = 3', 't = 3 only', 't = 0 and t = 48', 't = 16'],
      correctIndex: 0,
      solution: { steps: ['Set $y = 0$: $-16t^2 + 48t = 0$.', 'Factor: -16t(t - 3) = 0.', 'So t = 0 (launch) or t = 3 (landing). The ball is in the air for 3 seconds.'] }
    },
    {
      question: 'Without solving, how many real solutions does $x^2 + 4 = 0$ have?',
      type: 'mc',
      options: ['0 (no real solutions)', '1', '2', 'Infinitely many'],
      correctIndex: 0,
      solution: { steps: ['$x^2 + 4 = 0$ means $x^2 = -4$.', 'No real number squared gives a negative. $x^2 \\ge 0$ always.', 'Discriminant: $b^2 - 4ac = 0 - 16 = -16 < 0$, confirming no real roots.'] }
    },
    {
      question: 'If a parabola opens downward, what does that tell you about the value of a in $ax^2 + bx + c$?',
      type: 'mc',
      options: ['a < 0', 'a > 0', 'a = 0', 'a = 1'],
      correctIndex: 0,
      solution: { steps: ['The sign of a determines if the parabola opens up (a > 0) or down (a < 0).', 'A negative leading coefficient means the parabola eventually decreases on both sides.'] }
    }
    ],
        freeResponse: [
          { difficulty: 'easy', question: 'Discriminant of $x^2 + 6x + 9 = 0$:', accept: [0, '0'], placeholder: 'Number', explanation: '$36 - 36 = 0$. Perfect square: $(x+3)^2 = 0$.' },
          { difficulty: 'easy', question: 'Solve $x^2 = 49$. List both solutions:', accept: ['7, -7', '-7, 7', '7,-7', '-7,7'], placeholder: 'x values', explanation: '$x = \\pm 7$.' },
          { difficulty: 'medium', question: 'Vertex of $y = x^2 - 6x + 5$ is at $x =$?', accept: [3, '3'], placeholder: 'x-coordinate', explanation: '$x = -b/2a = 6/2 = 3$.' },
          { difficulty: 'medium', question: 'How many real solutions does $x^2 + 4 = 0$ have?', accept: [0, '0', 'none', 'zero'], placeholder: 'Number', explanation: '$\\Delta = 0 - 16 = -16 < 0$. No real solutions.' },
          { difficulty: 'hard', question: 'Sum of the roots of $2x^2 - 10x + 3 = 0$:', accept: [5, '5'], placeholder: 'Number', explanation: 'Vieta: sum $= -b/a = 10/2 = 5$.' },
    { difficulty: 'easy', question: 'Solve: $3x^2 = 75$. What is the positive solution?', accept: [5], placeholder: 'Number', hint: '<p>Divide first, and then take the square root.</p>', explanation: '$x^2 = \\frac{75}{3} = 25$, so the positive solution is $x = \\sqrt{25} = 5$.' },
    { difficulty: 'medium', question: 'Sum of roots of $x^2 - 7x + 10 = 0$:', accept: [7, '7'], placeholder: 'Number', explanation: 'By Vieta: sum = $-(-7)/1 = 7$. (Roots are 2 and 5.)' },
    { difficulty: 'hard', question: 'What is the greatest whole number $c$ for which $x^2 - 7x + c = 0$ has two different real solutions?', accept: [12], placeholder: 'Number', hint: '<p>Two different real solutions need a positive discriminant.</p>', explanation: 'The discriminant $49 - 4c$ must be positive, so $c \\lt \\frac{49}{4}$, which is 12.25. The greatest whole number below that is 12.' },
    { difficulty: 'easy', question: 'The vertex of $y = (x-3)^2 + 5$ is:', accept: ['(3,5)', '3, 5', '(3, 5)'], placeholder: 'Point', explanation: 'Vertex form $y = (x-h)^2 + k$: vertex $(3, 5)$.' },
    { difficulty: 'easy', question: 'A parabola crosses the $x$-axis at $x = -3$ and $x = 9$. What is the $x$-coordinate of its vertex?', accept: [3], placeholder: 'Number', hint: '<p>A parabola is symmetric.</p>', explanation: 'The vertex lies halfway between the two zeros: $\\frac{9 - 3}{2} = 3$.' },
    { difficulty: 'easy', question: 'Solve: $x^2 - 4 = 0$:', accept: ['2, -2', '-2, 2', '2,-2'], placeholder: 'Solutions', explanation: '$(x-2)(x+2) = 0$. $x = \\pm 2$.' },
    { difficulty: 'medium', question: 'One solution of $2x^2 - 7x + 3 = 0$ is $x = 3$. What is the other one?', accept: ['1/2', '0.5'], placeholder: 'e.g. 2/3', hint: '<p>The product of both solutions is $\\frac{c}{a}$.</p>', explanation: 'The two solutions multiply to $\\frac{3}{2}$. Divide by the known one: $\\frac{3}{2 \\cdot 3} = \\frac{1}{2}$.' },
    { difficulty: 'medium', question: 'Which number must you add to $x^2 + 6x$ to complete the square $(x+3)^2$?', accept: [9, '9'], placeholder: 'Number', explanation: '$(6/2)^2 = 9$. $x^2 + 6x + 9 = (x+3)^2$.' },
    { difficulty: 'medium', question: 'For which $k$ does $2x^2 + 12x + k = 0$ have exactly one real solution?', accept: [18], placeholder: 'Number', hint: '<p>One solution means that the discriminant is 0.</p>', explanation: 'The discriminant must be 0: $12^2 - 4 \\cdot 2 \\cdot k = 0$. This gives $8k = 144$ and $k = \\frac{144}{8} = 18$.' },
    { difficulty: 'medium', question: 'What is the smallest value of $y = x^2 - 6x + 4$?', accept: [-5], placeholder: 'Number', hint: '<p>Complete the square, or put the vertex into the formula.</p>', explanation: '$y = (x - 3)^2 - 9 + 4$. The square is never negative, so the smallest value is $-9 + 4 = -5$.' },
    { difficulty: 'medium', question: 'A ball is $h(t) = -5t^2 + 20t + 3$ meters high after $t$ seconds. What is its greatest height, in meters?', accept: [23], placeholder: 'Number', hint: '<p>Find the time at the vertex first.</p>', explanation: 'The vertex is at $t = \\frac{20}{2 \\cdot 5} = 2$. The height there is $-5 \\cdot 2^2 + 20 \\cdot 2 + 3 = -20 + 40 + 3 = 23$ meters.' },
    { difficulty: 'hard', question: 'Discriminant of $3x^2 + 2x + 1$:', accept: [-8, '-8'], placeholder: 'Number', explanation: '$b^2 - 4ac = 4 - 12 = -8 < 0$. No real roots.' },
    { difficulty: 'easy', question: 'A shop that sells $n$ lamps a day earns $P(n) = -n^2 + 40n - 150$ dollars. For which $n$ is the profit greatest?', accept: [20], placeholder: 'Number', hint: '<p>The greatest value of a parabola that opens downward lies at its vertex.</p>', explanation: 'The vertex is at $n = \\frac{40}{2 \\cdot 1} = 20$.' },
    { difficulty: 'hard', question: 'You have 36 m of fence for a rectangular garden. What is the largest area you can enclose, in square meters?', accept: [81], placeholder: 'Number', hint: '<p>Write the area as a function of one side.</p>', explanation: 'If one side is $x$, the other is $18 - x$, and the area is $A = 18x - x^2$. The vertex is at $x = 9$, so the best rectangle is a square with $9 \\cdot 9 = 81$ square meters.' },
    { difficulty: 'hard', question: 'A parabola $y = a(x - 3)^2 + 1$ passes through the point $(5, -7)$. What is $a$?', accept: [-2], placeholder: 'e.g. 3', hint: '<p>Put the known point into the vertex form.</p>', explanation: 'At $x = 5$ the bracket is $2$, so $-7 = a \\cdot 4 + 1$. This gives $4a = -8$ and $a = -2$.' },
    { difficulty: 'medium', question: 'For which $c$ is $x^2 - 5x + c$ the square of a binomial? Enter a fraction or decimal.', accept: [6.25], verify: () => (-5 / 2) ** 2, placeholder: 'Number', explanation: 'Half of $-5$ is $-\\frac{5}{2}$, and its square is $\\frac{25}{4} = 6.25$. Then $x^2 - 5x + \\frac{25}{4} = \\left(x - \\frac{5}{2}\\right)^2$.' },
    { difficulty: 'hard', question: 'Vertex of $y = x^2 - 8x + 12$:', accept: ['(4,-4)', '(4, -4)'], placeholder: 'Point', explanation: '$x = -(-8)/(2) = 4$. $y = 16 - 32 + 12 = -4$.' },
    { difficulty: 'easy', question: 'The $x$-coordinate of the vertex is $-b/(2a)$. For $y = 2x^2 + 4x + 1$, it is:', accept: [-1, '-1'], placeholder: 'Number', explanation: '$-4/(2 \\cdot 2) = -1$.' },
    { difficulty: 'medium', question: 'How far apart are the two solutions of $x^2 - 5x - 14 = 0$ on the number line?', accept: [9], placeholder: 'Number', hint: '<p>Find both solutions and subtract.</p>', explanation: 'The solutions are $-2$ and $7$. The distance is $7 + 2 = 9$.' },
    { difficulty: 'hard', question: 'The solutions of $x^2 - 7x + 10 = 0$ are $u$ and $v$. What is $u^2 + v^2$?', accept: [29], placeholder: 'Number', hint: '<p>Expand $(u + v)^2$.</p>', explanation: '$u + v = 7$ and $uv = 10$. So $u^2 + v^2 = (u + v)^2 - 2uv = 7^2 - 20 = 29$.' },
    { difficulty: 'hard', question: 'The line $y = 4x + 12$ meets the parabola $y = x^2$ at two points. What is the larger $x$-coordinate?', accept: [6], placeholder: 'Number', hint: '<p>Set the two expressions for $y$ equal.</p>', explanation: '$x^2 = 4x + 12$ gives $x^2 - 4x - 12 = 0$, which factors into $(x - 6)(x + 2) = 0$. The larger solution is $x = 6$.' },
    { difficulty: 'easy', question: 'Write $3x^2 + 5x = 9x - 2$ in the form $ax^2 + bx + c = 0$. What is $b$?', accept: [-4], placeholder: 'Number', hint: '<p>Bring every term to the left side.</p>', explanation: 'Subtract $9x$ and add 2 on both sides. The terms with $x$ give $b = 5 - 9 = -4$.' },
    { difficulty: 'hard', question: 'Sum of roots times product of roots: for $x^2 - 5x + 6$: $(-b/a)(c/a) =$?', accept: [30, '30'], placeholder: 'Number', explanation: 'Sum $= 5$, product $= 6$. $5 \\times 6 = 30$.' },
    { difficulty: 'easy', question: 'Solve: $(x - 4)^2 = 25$. What is the larger solution?', accept: [9], placeholder: 'Number', hint: '<p>Take the square root of both sides first.</p>', explanation: '$x - 4 = 5$ or $x - 4 = -5$. The solutions are $9$ and $-1$, and the larger one is $9$.' },
    { difficulty: 'medium', question: 'A positive number and its square add to 72. What is the number?', accept: [8], placeholder: 'Number', hint: '<p>Write the sentence as an equation, and bring it to the form $= 0$.</p>', explanation: '$x^2 + x - 72 = 0$ factors into $(x - 8)(x + 9) = 0$. The positive solution is 8: $64 + 8 = 72$.' },
    { difficulty: 'medium', question: 'Product of roots of $x^2 + 3x - 10 = 0$:', accept: [-10, '-10'], placeholder: 'Number', explanation: 'Vieta: product = $c/a = -10$.' },
    { difficulty: 'hard', question: 'Solve: $x - 5\\sqrt{x} + 6 = 0$. What is the larger solution?', accept: [9], placeholder: 'Number', hint: '<p>Write $u = \\sqrt{x}$, so that $x = u^2$.</p>', explanation: 'With $u = \\sqrt{x}$ the equation reads $u^2 - 5u + 6 = 0$, or $(u - 2)(u - 3) = 0$. The larger value is $\\sqrt{x} = 3$, so $x = 3^2 = 9$.' },
    { difficulty: 'medium', question: '$x^2 + bx + c = 0$ has the solutions $-3$ and $8$. What is $b$?', accept: [-5], placeholder: 'Number', hint: '<p>Multiply out $(x - u)(x - v)$ for the two solutions.</p>', explanation: '$(x + 3)(x - 8) = 0$ has these solutions. The solutions add to $-3 + 8 = 5$, and $b$ is the opposite of that sum: $b = -5$.' },
    { difficulty: 'medium', question: 'Solve: $x^2 + 3x - 5 = 0$. What is the positive solution, to two decimals?', accept: [1.19], tolerance: 0.011, placeholder: 'Number', hint: '<p>Use the quadratic formula.</p>', explanation: 'The discriminant is $9 + 4 \\cdot 5 = 29$, so $x = \\frac{-3 + \\sqrt{29}}{2} \\approx 1.19$.' },
    { difficulty: 'hard', question: 'The numbers $1 + 2 + 3 + \\ldots + n$ add to 78. What is $n$?', accept: [12], placeholder: 'Number', hint: '<p>The sum of the first $n$ whole numbers is $\\frac{n(n + 1)}{2}$.</p>', explanation: '$\\frac{n(n + 1)}{2} = 78$ gives $n^2 + n - 156 = 0$, or $(n - 12)(n + 13) = 0$. A count is positive, so $n = 12$.' },
    { difficulty: 'medium', question: 'A rectangle is 4 cm longer than it is wide, and its area is 96 square centimeters. How wide is it, in cm?', accept: [8], placeholder: 'Number', hint: '<p>Call the width $x$ and write the area as an equation.</p>', explanation: '$x(x + 4) = 96$ gives $x^2 + 4x - 96 = 0$, or $(x - 8)(x + 12) = 0$. A width is positive, so it is 8 cm, and $8 \\cdot 12 = 96$.' }
        ],
        stepBuilder: [
          { difficulty: 'medium', question: 'Solve $x^2 + 6x + 2 = 0$ by completing the square.', steps: [
            { content: 'Move constant: $x^2 + 6x = -2$.' },
            { content: 'Half of $6$ is $3$. $3^2 = 9$. Add: $x^2 + 6x + 9 = 7$.' },
            { content: '$(x+3)^2 = 7$.' },
            { content: '$x = -3 \\pm \\sqrt{7}$.' },
    { difficulty: 'medium', question: 'Convert $y = x^2 + 8x + 12$ to vertex form.', steps: [
      { content: 'Half the $x$ coefficient: $8/2 = 4$. Square it: $4^2 = 16$.' },
      { content: 'Add and subtract 16: $y = (x^2 + 8x + 16) - 16 + 12$.' },
      { content: '$y = (x + 4)^2 - 4$. Vertex: $(-4, -4)$.' },
    { difficulty: 'hard', question: 'Solve $x^2 - 4x + 1 = 0$ using the quadratic formula.', steps: [
      { content: '$a=1, b=-4, c=1$. Discriminant: $16 - 4 = 12$.' },
      { content: '$x = \\frac{4 \\pm \\sqrt{12}}{2} = \\frac{4 \\pm 2\\sqrt{3}}{2}$.' },
      { content: '$x = 2 \\pm \\sqrt{3}$.' }
    ], explanation: '$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$.' }
    ], explanation: 'Completing the square converts standard form to vertex form: $y = (x-h)^2 + k$.' }
          ], explanation: 'Completing the square: add $(b/2)^2$ to both sides.' }
        ],
        matching: [
          { difficulty: 'easy', instruction: 'Match discriminant value to number of real solutions:', pairs: [
            { left: '$\\Delta \\gt 0$', right: 'Two distinct real roots' },
            { left: '$\\Delta = 0$', right: 'One repeated root' },
            { left: '$\\Delta \\lt 0$', right: 'No real roots' }
          ] }
        ],
        fillBlanks: [
          { difficulty: 'easy', context: 'Quadratic formula:', expression: '$x = \\frac{-b \\pm \\sqrt{b^2 - {{0}}}}{2a}$', blanks: [ { accept: ['4ac'], size: 5 } ], explanation: 'Discriminant: $b^2 - 4ac$.' },
          { difficulty: 'medium', context: 'Vertex form:', expression: 'The vertex of $y = a(x-h)^2 + k$ is at {{0}}.', blanks: [ { accept: ['(h,k)', '(h, k)'], size: 6 } ], explanation: 'Vertex is $(h, k)$.' }
        ],

        visualizations: [
          {
            render: (containerId) => {
              Viz.plotFunction(containerId, [
                x => x*x - 2*x - 8
              ], {
                xMin: -4, xMax: 7, yMin: -10, yMax: 12,
                labels: ['y = x² - 2x - 8'],
                title: 'Parabola: Roots at x = -2 and x = 4',
                width: 550, height: 380
              });
            }
          }
        ],

        stuckGuide: {
          html: `
            <div class="callout callout-tip">
              <h4> Quadratic Strategy Selection</h4>
              <ul>
                <li><strong>Try factoring first</strong> if coefficients are small and the discriminant is a perfect square.</li>
                <li><strong>Use completing the square</strong> when converting to vertex form or when the question specifically asks for it.</li>
                <li><strong>Use the quadratic formula</strong> when factoring is not obvious. It always works.</li>
                <li><strong>Check the discriminant first</strong> to know how many solutions to expect before solving.</li>
              </ul>
            </div>
          `
        }
      },

      /* ============ TOPIC 3: Exponents and Logarithms ============ */
      {
        id: 'exponents-logarithms',
        title: 'Exponents and Logarithms',
        description: 'Exponential growth, logarithmic scales, and the inverse relationship between them.',

        prereqRecap: [
          { term: 'Exponent', definition: '$a^n = a \\cdot a \\cdot \\ldots \\cdot a$ ($n$ times). $2^3 = 8$.' },
          { term: 'Inverse Operation', definition: 'An operation that undoes another. Addition and subtraction are inverses. Squaring and square roots are inverses.' },
          { term: 'Function', definition: 'A rule assigning each input exactly one output. $f(x) = 2^x$ is an exponential function.' }
        ],
        whyExists: { html: `
          <p><strong>Why do we need exponents?</strong> Exponents encode <strong>repeated multiplication</strong>, just as multiplication encodes repeated addition. Nature operates on multiplicative scales: populations double, radioactive atoms halve, investments compound. Linear models fail for these phenomena.</p>
          <p><strong>Why do logarithms exist?</strong> If $2^x = 8$, what is $x$? We need an operation that "undoes" exponentiation. That operation is the <strong>logarithm</strong>: $\\log_2(8) = 3$. Logarithms ask: "what exponent produces this result?" They are defined as the <strong>inverse function</strong> of $b^x$.</p>
          <p><strong>Practical application:</strong> The Richter earthquake scale, pH in chemistry, decibels in sound, and the number of binary digits needed to store $n$ items ($\\lceil\\log_2 n\\rceil$) all use logarithms. Interest compounding ($A = P(1 + r/n)^{nt}$) is pure exponential growth.</p>
          ${WHY('Why is $e \\approx 2.718$ special?', '<p>$e$ is the base where the exponential function equals its own derivative: $\\frac{d}{dx}e^x = e^x$. It emerges naturally from continuous compounding: $\\lim_{n \\to \\infty}(1 + 1/n)^n = e$. This means $e^x$ is the unique function that grows at a rate <strong>exactly proportional to its current value</strong>. No other base has this property.</p>')}
          ${WHY('Why do log rules mirror exponent rules?', '<p>Every logarithm rule is a direct consequence of the corresponding exponent rule. $\\log(ab) = \\log a + \\log b$ because $b^{m+n} = b^m \\cdot b^n$. The product of exponentials becomes the sum of exponents. Since $\\log$ is the inverse of exponentiation, it converts multiplication back to addition. This made logarithms valuable for computation before electronic calculators.</p>')}
        ` },

        hook: {
          html: `
            <div class="callout callout-puzzle">
              <h4> Puzzle: The Rice on the Chessboard</h4>
              <p>A king offers a reward: 1 grain of rice on the first square of a chessboard, 2 on the second, 4 on the third, doubling each time. How many grains on the 64th square?</p>
              <p>Square 64 has $2^{63}$ grains. That is approximately $9.2 \\times 10^{18}$ grains, roughly 400 times the world's annual rice production. Doubling looks harmless for the first few squares.</p>
            </div>
          `
        },

        concept: {
          html: `

<div class="math-diagram">
<svg viewBox="0 0 460 350" width="460" height="350" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="m3-inverse-title m3-inverse-desc">
  <title id="m3-inverse-title">The exponential 2 to the x and its inverse logarithm</title>
  <desc id="m3-inverse-desc">Both axes use the same scale. Swapping an exponential point's coordinates gives a point on the logarithm. The curves reflect across the diagonal y equals x. The exponential passes through zero, one; the logarithm passes through one, zero and is defined only for positive x.</desc>
  <line data-axis="x" x1="30" y1="270" x2="420" y2="270" stroke="var(--text-secondary)" stroke-width="1"/>
  <line data-axis="y" x1="150" y1="20" x2="150" y2="330" stroke="var(--text-secondary)" stroke-width="1"/>
  <line data-axis="reflection" x1="90" y1="330" x2="400" y2="20" stroke="var(--accent-amber)" stroke-width="1" stroke-dasharray="4,3"/>
  <path data-curve="exponential" d="${inversePaths.exponential}" fill="none" stroke="var(--accent-blue)" stroke-width="2.5"/>
  <path data-curve="logarithm" d="${inversePaths.logarithm}" fill="none" stroke="var(--accent-green)" stroke-width="2.5"/>
  <text x="190" y="34" fill="var(--accent-blue)" font-size="12" font-family="Inter,sans-serif">y = 2ˣ</text>
  <text x="316" y="152" fill="var(--accent-green)" font-size="12" font-family="Inter,sans-serif">y = log₂(x)</text>
  <text x="355" y="65" fill="var(--accent-amber)" font-size="11" font-family="Inter,sans-serif">y = x</text>
  <circle data-point="exponential-intercept" cx="150" cy="230" r="4" fill="var(--accent-blue)"/>
  <text x="103" y="222" fill="var(--accent-blue)" font-size="11" font-family="Inter,sans-serif">(0, 1)</text>
  <circle data-point="logarithm-intercept" cx="190" cy="270" r="4" fill="var(--accent-green)"/>
  <text x="201" y="287" fill="var(--accent-green)" font-size="11" font-family="Inter,sans-serif">(1, 0)</text>
  <text x="426" y="274" fill="var(--text-secondary)" font-size="11" font-family="Inter,sans-serif">x</text>
  <text x="146" y="14" fill="var(--text-secondary)" font-size="11" font-family="Inter,sans-serif">y</text>
  <text x="133" y="286" fill="var(--text-secondary)" font-size="10" font-family="Inter,sans-serif">0</text>
</svg>
</div>
<p class="math-diagram-label">The curves y = 2ˣ and y = log₂(x) reflect across y = x because inverse functions swap input and output. Equal unit scales make that reflection visible.</p>

            <div class="callout callout-key">
              <h4>Laws of Exponents</h4>
              <p>These laws hold for all integer exponents when the bases are nonzero, and for all real exponents when the bases are positive.</p>
              <ul>
                <li>$a^m \\cdot a^n = a^{m+n}$ : WHY: $a^3 \\cdot a^2 = (a \\cdot a \\cdot a)(a \\cdot a) = a^5$. You have $m$ copies of $a$ multiplied by $n$ copies, totaling $m+n$ copies.</li>
                <li>$\\frac{a^m}{a^n} = a^{m-n}$ : WHY: Division cancels copies. $\\frac{a^5}{a^2} = \\frac{a \\cdot a \\cdot a \\cdot a \\cdot a}{a \\cdot a} = a^3$. You cancel $n$ copies from $m$.</li>
                <li>$(a^m)^n = a^{mn}$ : WHY: $(a^3)^2 = a^3 \\cdot a^3 = a^6$. You have $n$ groups of $m$ copies, totaling $mn$.</li>
                <li>$(ab)^n = a^n b^n$ : WHY: $(ab)^3 = (ab)(ab)(ab) = (aaa)(bbb) = a^3 b^3$. Multiplication is commutative, so factors rearrange.</li>
                <li>$a^0 = 1$ for $a \\neq 0$ : WHY: $a^n / a^n = a^{n-n} = a^0$. Any nonzero number divided by itself is $1$.</li>
                <li>$a^{-n} = \\frac{1}{a^n}$ : WHY: $a^{-n} = a^{0-n} = \\frac{a^0}{a^n} = \\frac{1}{a^n}$. Negative exponents extend the pattern of subtracting.</li>
                <li>$a^{1/n} = \\sqrt[n]{a}$ for a positive integer $n$, with $a \\ge 0$ when $n$ is even : WHY: If $x = a^{1/n}$, then $x^n = (a^{1/n})^n = a^{n/n} = a^1 = a$. So $x$ is the $n$th root of $a$.</li>
              </ul>
            </div>
            <p>A <strong>logarithm</strong> answers: "To what power must I raise the base to get this number?"</p>
            <div class="math-block">$$\\log_b(x) = y \\quad \\Longleftrightarrow \\quad b^y = x$$</div>
            <p>The logarithm is the <strong>inverse function</strong> of the exponential: $\\log_b(b^x) = x$ and $b^{\\log_b(x)} = x$.</p>
          `
        },

        definition: {
          html: `
            <div class="callout callout-key">
              <h4>Laws of Logarithms</h4>
              <p>For $x, y \\gt 0$, $b \\gt 0$, and $b \\neq 1$:</p>
              <ul>
                <li>$\\log_b(xy) = \\log_b x + \\log_b y$ (product → sum)</li>
                <li>$\\log_b\\left(\\frac{x}{y}\\right) = \\log_b x - \\log_b y$ (quotient → difference)</li>
                <li>$\\log_b(x^n) = n \\log_b x$ (power rule)</li>
                <li><strong>Change of base:</strong> $\\log_b x = \\frac{\\ln x}{\\ln b}$ (convert to natural log)</li>
              </ul>
            </div>
            <div class="callout callout-notation">
              <h4> Common Notation</h4>
              <p>$\\log x$ (no base) typically means $\\log_{10} x$ in applied contexts. $\\ln x$ means $\\log_e x$ (natural logarithm, base $e \\approx 2.718$). In pure mathematics, $\\log$ often means $\\ln$. Context determines the convention.</p>
            </div>
          `
        },

        examples: [
          {
            title: 'Solving an Exponential Equation',
            problem: 'Solve $3^{2x-1} = 27$.',
            steps: [
              { title: 'Express both sides with the same base', content: '$27 = 3^3$, so the equation becomes $3^{2x-1} = 3^3$', why: 'When both sides have the same base, the exponents must be equal. This is the most direct approach.' },
              { title: 'Set exponents equal', content: '$2x - 1 = 3$', why: 'If $b^a = b^c$ and $b \\gt 0$, $b \\neq 1$, then $a = c$. This is the one-to-one property of exponential functions.' },
              { title: 'Solve', content: '$2x = 4$, so $x = 2$', why: 'Standard linear equation solving.' },
              { title: 'Verify', content: '$3^{2(2)-1} = 3^3 = 27$ ', why: 'Substitution confirms the solution.' }
            ]
          },
          {
            title: 'Solving a Logarithmic Equation',
            problem: 'Solve $\\log_2(x) + \\log_2(x-2) = 3$.',
            steps: [
              { title: 'Combine using product rule', content: '$\\log_2(x(x-2)) = 3$, so $\\log_2(x^2 - 2x) = 3$', why: 'Product rule: $\\log_b A + \\log_b B = \\log_b(AB)$.' },
              { title: 'Convert to exponential form', content: '$x^2 - 2x = 2^3 = 8$', why: '$\\log_b(N) = k$ means $N = b^k$. This eliminates the logarithm.' },
              { title: 'Solve the quadratic', content: '$x^2 - 2x - 8 = 0 \\Rightarrow (x-4)(x+2) = 0 \\Rightarrow x = 4$ or $x = -2$', why: 'Standard factoring of a quadratic.' },
              { title: 'Check domain restrictions', content: '$\\log_2(x)$ requires $x \\gt 0$ and $\\log_2(x-2)$ requires $x \\gt 2$. So $x \\gt 2$. $x = -2$ is rejected. Solution: $x = 4$.', why: 'Logarithms are defined only for positive arguments. Always check that solutions satisfy domain constraints.' }
            ]
          }
        ],

        flashCards: [
      { type: 'define', front: 'What is a logarithm?', back: '$\\log_b(x)=y$ means $b^y=x$. It answers: what power of b gives x? Inverse of exponentiation.' },
      { type: 'why', front: 'Why is ln(e) = 1?', back: '$\\ln = \\log_e$. "What power of e gives e?" Answer: 1, because $e^1 = e$.' },
      { type: 'how', front: 'Why log(ab) = log(a) + log(b)?', back: 'If $a=b^m$, $c=b^n$, then $ac=b^{m+n}$. Taking log: $\\log(ac)=m+n=\\log(a)+\\log(c)$. Multiplication becomes addition.' },
      { type: 'why', front: 'Why are exponentials important?', back: 'Population growth, decay, compound interest all follow exponentials. Any quantity whose rate equals its value is exponential.' }
    ],
    exercises: [
          {
            difficulty: 'easy',
            question: 'Simplify: $2^3 \\cdot 2^4$',
            options: ['$2^{12}$', '$2^7 = 128$', '$4^7$', '$2^{4/3}$'],
            correctIndex: 1,
            hint: '<p>Same base: add exponents.</p>',
            correctExplanation: '$2^{3+4} = 2^7 = 128$.',
            wrongExplanations: { 0: 'Multiply exponents is for $(a^m)^n$, not $a^m \\cdot a^n$.', 2: 'Base stays as 2.', 3: 'Division gives $a^{m-n}$; here we add.' }
          },
          {
            difficulty: 'easy',
            question: '$\\log_2(8) =$?',
            options: ['$2$', '$3$', '$4$', '$8$'],
            correctIndex: 1,
            hint: '<p>$2$ to what power equals $8$?</p>',
            correctExplanation: '$2^3 = 8$, so $\\log_2(8) = 3$.',
            wrongExplanations: { 0: '$2^2 = 4 \\neq 8$.', 2: '$2^4 = 16 \\neq 8$.', 3: '$\\log$ returns the exponent, not the argument.' }
          },
          {
            difficulty: 'medium',
            question: '$\\log_3(81) =$?',
            options: ['$3$', '$4$', '$27$', '$9$'],
            correctIndex: 1,
            hint: '<p>$3^? = 81$.</p>',
            correctExplanation: '$3^4 = 81$.',
            wrongExplanations: { 0: '$3^3 = 27$.', 2: '27 is $3^3$.', 3: '$9 = 3^2$.' }
          },
          {
            difficulty: 'hard',
            question: 'Solve $5^{x} = 125$:',
            options: ['$x = 2$', '$x = 3$', '$x = 25$', '$x = 5$'],
            correctIndex: 1,
            hint: '<p>$125 = 5^?$</p>',
            correctExplanation: '$125 = 5^3$, so $x = 3$.',
            wrongExplanations: { 0: '$5^2 = 25 \\neq 125$.', 2: '$x$ is the exponent, not a large number.', 3: '$5^5 = 3125 \\neq 125$.' }
          }
        ],
        freeResponse: [
          { difficulty: 'easy', question: '$3^0 =$?', accept: [1, '1'], placeholder: 'Number', explanation: 'Any nonzero base to the 0 power = 1.' },
          { difficulty: 'easy', question: '$\\log_{10}(100) =$?', accept: [2, '2'], placeholder: 'Number', explanation: '$10^2 = 100$.' },
          { difficulty: 'medium', question: 'Simplify $\\log_2(32)$:', accept: [5, '5'], placeholder: 'Number', explanation: '$2^5 = 32$.' },
          { difficulty: 'medium', question: 'Simplify $\\log_b(b^7)$:', accept: [7, '7'], placeholder: 'Number', explanation: '$\\log_b(b^x) = x$. So $\\log_b(b^7) = 7$.' },
          { difficulty: 'hard', question: 'If $\\log_b(x) = 3$ and $b = 4$, then $x =$?', accept: [64, '64'], placeholder: 'Number', explanation: '$4^3 = 64$.' },
          { difficulty: 'hard', question: '$\\ln(e^5) =$?', accept: [5, '5'], placeholder: 'Number', explanation: '$\\ln(e^x) = x$. So $\\ln(e^5) = 5$.' },
    { difficulty: 'easy', question: 'Write $\\frac{7^5 \\cdot 7^4}{7^3}$ as one power of 7. What is the exponent?', accept: [6], placeholder: 'Number', hint: '<p>The base stays the same, and only the exponents change.</p>', explanation: 'Multiplying adds the exponents, and dividing subtracts them: $5 + 4 - 3 = 6$.' },
    { difficulty: 'medium', question: 'Solve: $\\ln(x) = 3$. $x =$?', accept: ['e^3', '20.09'], placeholder: 'Value', explanation: '$x = e^3 \\approx 20.09$.' },
    { difficulty: 'hard', question: 'Solve: $\\log_2(x) + \\log_2(4) = 5$. $x =$?', accept: [8, '8'], placeholder: 'Number', explanation: '$\\log_2(4x) = 5$. $4x = 32$. $x = 8$.' },
    { difficulty: 'easy', question: '$2^3 =$?', accept: [8, '8'], placeholder: 'Number', explanation: '$2 \\times 2 \\times 2 = 8$.' },
    { difficulty: 'medium', question: 'Solve: $e^{2x} = e^6$. $x =$?', accept: [3, '3'], placeholder: 'Number', explanation: 'Equal bases: $2x = 6$. $x = 3$.' },
    { difficulty: 'hard', question: 'Solve: $\\log_3(x - 1) = 2$. $x =$?', accept: [10, '10'], placeholder: 'Number', explanation: '$x - 1 = 3^2 = 9$. $x = 10$.' },
    { difficulty: 'medium', question: '$\\log_{10}(1000) =$?', accept: [3, '3'], placeholder: 'Number', explanation: '$10^3 = 1000$. So $\\log_{10}(1000) = 3$.' },
    { difficulty: 'medium', question: 'Solve: $4^x = 8$. Give $x$ as a fraction.', accept: ['3/2', '1.5'], placeholder: 'e.g. 5/2', hint: '<p>Write both numbers as powers of the same base.</p>', explanation: '$4 = 2^2$ and $8 = 2^3$, so $2^{2x} = 2^3$. The exponents are equal: $2x = 3$, and $x = \\frac{3}{2}$.' },
    { difficulty: 'hard', question: 'Change of base writes $\\log_2(8)$ as $\\ln(8)$ divided by the natural logarithm of which number?', accept: [2, '2'], placeholder: 'Number', explanation: 'Change of base: $\\log_b a = \\frac{\\ln a}{\\ln b}$. Here $b = 2$.' },
    { difficulty: 'medium', question: '$e^{\\ln(5)} =$?', accept: [5, '5'], placeholder: 'Number', explanation: '$e$ and $\\ln$ are inverses. $e^{\\ln 5} = 5$.' },
    { difficulty: 'easy', question: '$\\log_2(1) =$?', accept: [0, '0'], placeholder: 'Number', explanation: '$2^0 = 1$. $\\log_2(1) = 0$.' },
    { difficulty: 'medium', question: '$3^{\\log_{3} 7 + 2} =$?', accept: [63], placeholder: 'Number', hint: '<p>Split the power into two factors.</p>', explanation: '$3^{\\log_{3} 7} \\cdot 3^{2}$ has the same value. The first factor is 7 and the second is 9, so the answer is $7 \\cdot 9 = 63$.' },
    { difficulty: 'hard', question: '$\\log_2(8) + \\log_2(4) =$?', accept: [5, '5'], placeholder: 'Number', explanation: '$\\log_2(8) = 3$, $\\log_2(4) = 2$. $3 + 2 = 5$. Or: $\\log_2(32) = 5$.' },
    { difficulty: 'medium', question: '$\\log_{6} 4 + \\log_{6} 9 =$?', accept: [2], placeholder: 'Number', hint: '<p>Put both numbers into one logarithm.</p>', explanation: '$\\log_{6} 4 + \\log_{6} 9 = \\log_{6}(4 \\cdot 9) = \\log_{6} 36$. Since $6^{2} = 36$, the value is 2.' },
    { difficulty: 'medium', question: 'Growth rate $5\\%$: multiplier is:', accept: ['1.05'], placeholder: 'Number', explanation: '$1 + 0.05 = 1.05$.' },
    { difficulty: 'medium', question: 'The amount of a medicine in the blood halves every 6 hours. The dose is 200 mg. How many mg are left after 18 hours?', accept: [25], placeholder: 'Number', hint: '<p>How often does the amount halve?</p>', explanation: 'The amount halves $\\frac{18}{6} = 3$ times. What is left is $\\frac{200}{2^3} = \\frac{200}{8} = 25$ mg.' },
    { difficulty: 'hard', question: 'Solve: $\\log_3(x) = 4$. $x =$?', accept: [81, '81'], placeholder: 'Number', explanation: '$3^4 = 81$.' },
    { difficulty: 'medium', question: 'A step of 1 in pH changes the acid concentration by a factor of 10, and a lower pH means more acid. One liquid has a pH of 3 and another has a pH of 7. How many times as high is the acid concentration in the first one?', accept: [10000], placeholder: 'Number', hint: '<p>Each step of 1 in pH multiplies the concentration by 10.</p>', explanation: 'The pH values differ by $7 - 3 = 4$. The factor is $10^4 = 10000$.' },
    { difficulty: 'easy', question: 'A colony of bacteria doubles every 20 minutes. There are 50 bacteria now. How many are there after 80 minutes?', accept: [800], placeholder: 'Number', hint: '<p>How often does the number double in this time?</p>', explanation: 'The number doubles $\\frac{80}{20} = 4$ times. So there are $50 \\cdot 2^4 = 50 \\cdot 16 = 800$ bacteria.' },
    { difficulty: 'medium', question: 'What is the smallest whole number $n$ with $3^n \\gt 1310$?', accept: [7], placeholder: 'Number', hint: '<p>List the powers until one is large enough.</p>', explanation: '$3^{6} = 729$ is too small, and $3^{7} = 2187$ is large enough. So $n = 7$.' },
    { difficulty: 'medium', question: 'Solve: $5 \\cdot 2^x = 320$. $x =$?', accept: [6], placeholder: 'Number', hint: '<p>Free the power before you compare exponents.</p>', explanation: 'Divide by 5: $2^x = 64$. Since $2^6 = 64$, the solution is $x = 6$.' },
    { difficulty: 'medium', question: 'Solve: $5^{3x - 5} = 5^{x + 7}$. $x =$?', accept: [6], placeholder: 'Number', hint: '<p>Powers with the same base are equal only when their exponents are equal.</p>', explanation: 'The bases are equal, so $3x - 5 = x + 7$. This gives $2x = 12$ and $x = 6$.' },
    { difficulty: 'hard', question: 'When the magnitude of an earthquake is 1 higher, its energy is $10^{1.5}$ times as large. One earthquake has $10^{6}$ times the energy of another. By how much do their magnitudes differ?', accept: [4], placeholder: 'Number', hint: '<p>Each step of 1 adds 1.5 to the exponent.</p>', explanation: 'A difference of $d$ multiplies the energy by $(10^{1.5})^d = 10^{1.5d}$. So $1.5d = 6$, and $d = 6 \\div 1.5 = 4$.' },
    { difficulty: 'easy', question: 'Doubling time: time for exponential to double. If $r = 7\\%$, rule of 70 gives:', accept: [10, '10'], placeholder: 'Years', explanation: '$70/7 = 10$ years.' },
    { difficulty: 'medium', question: 'Solve: $e^{2x} = 15$. Round $x$ to two decimals.', accept: [1.35], tolerance: 0.011, placeholder: 'Number', hint: '<p>Take the natural logarithm of both sides.</p>', explanation: '$2x = \\ln 15$, so $x = \\frac{\\ln 15}{2} \\approx \\frac{2.708}{2} \\approx 1.35$.' },
    { difficulty: 'medium', question: 'Compound interest: $A = 1000(1.05)^{10} \\approx$?', accept: ['1628.89', '1629'], placeholder: 'Amount', explanation: '$1000(1.05)^{10} \\approx 1628.89$.' },
    { difficulty: 'hard', question: 'Tea has a temperature of $80^\\circ$C in a room of $20^\\circ$C. The difference between the two halves every 10 minutes. How warm is the tea after 20 minutes, in $^\\circ$C?', accept: [35], placeholder: 'Number', hint: '<p>Only the difference to the room temperature halves.</p>', explanation: 'At the start the difference is $80 - 20 = 60$ degrees. After 20 minutes it has halved 2 times: $\\frac{60}{2^2} = 15$. The tea has $20 + 15 = 35$ degrees.' },
    { difficulty: 'easy', question: 'Solve: $\\ln x + \\ln 4 = \\ln 28$. $x =$?', accept: [7], placeholder: 'Number', hint: '<p>Combine the two logarithms on the left side.</p>', explanation: '$\\ln(4x) = \\ln 28$, so $4x = 28$ and $x = 7$.' },
    { difficulty: 'hard', question: 'Solve: $(\\log_{10} x)^2 - 4\\log_{10} x + 3 = 0$. What is the larger solution?', accept: [1000], placeholder: 'Number', hint: '<p>Write $u = \\log_{10} x$ and solve for $u$.</p>', explanation: 'With $u = \\log_{10} x$ the equation reads $u^2 - 4u + 3 = 0$, or $(u - 1)(u - 3) = 0$. The larger value is $\\log_{10} x = 3$, so $x = 10^3 = 1000$.' },
    { difficulty: 'medium', question: 'Solve: $5^x = 125$. $x =$?', accept: [3, '3'], placeholder: 'Number', explanation: '$5^3 = 125$.' },
    { difficulty: 'hard', question: '$\\log_2(x) + \\log_2(x-2) = 3$. $x =$?', accept: [4, '4'], placeholder: 'Number', explanation: '$\\log_2(x(x-2)) = 3$. $x^2-2x=8$. $x=4$.' }
        ],
        stepBuilder: [
          { difficulty: 'medium', question: 'Solve $\\log_2(x) + \\log_2(x-2) = 3$.', steps: [
            { content: 'Product rule: $\\log_2(x(x-2)) = 3$.' },
            { content: 'Exponential form: $x^2 - 2x = 2^3 = 8$.' },
            { content: '$x^2 - 2x - 8 = 0 \\Rightarrow (x-4)(x+2) = 0$.' },
            { content: '$x = 4$ or $x = -2$. Check domain: $x \\gt 2$. Solution: $x = 4$.' },
          ], explanation: 'Combine logs, convert to exponential, solve quadratic, check domain.' }
        ],
        matching: [
          { difficulty: 'easy', instruction: 'Match each exponent/log law:', pairs: [
            { left: '$a^m \\cdot a^n$', right: '$a^{m+n}$' },
            { left: '$(a^m)^n$', right: '$a^{mn}$' },
            { left: '$\\log_b(xy)$', right: '$\\log_b x + \\log_b y$' },
            { left: '$\\log_b(x^n)$', right: '$n\\log_b x$' }
          ] }
        ],
        fillBlanks: [
          { difficulty: 'easy', context: 'Log-exponential inverse:', expression: '$\\log_b(b^x) =$ {{0}} and $b^{\\log_b(x)} =$ {{1}}.', blanks: [ { accept: ['x'], size: 3 }, { accept: ['x'], size: 3 } ], explanation: 'Logs and exponentials are inverses.' },
          { difficulty: 'medium', context: 'Change of base:', expression: '$\\log_b(x) = \\frac{\\ln x}{\\ln {{0}}}$.', blanks: [ { accept: ['b'], size: 3 } ], explanation: 'Change of base formula.' }
        ],
        multiPart: [
          { difficulty: 'hard', question: 'Solve $2^{2x} - 5 \\cdot 2^x + 4 = 0$.', parts: [
            { question: 'Let $u = 2^x$. Rewrite the equation:', accept: ['u^2 - 5u + 4 = 0', 'u^2-5u+4=0'], placeholder: 'Equation in u', explanation: '$2^{2x} = (2^x)^2 = u^2$.' },
            { question: 'Factor and solve for $u$:', accept: ['u=1, u=4', '1, 4', 'u=4, u=1'], placeholder: 'u values', explanation: '$(u-1)(u-4) = 0$. $u = 1$ or $u = 4$.' },
            { question: 'Convert back: $2^x = 1 \\Rightarrow x =$? and $2^x = 4 \\Rightarrow x =$?', accept: ['0, 2', 'x=0, x=2', '0,2'], placeholder: 'x values', explanation: '$2^0 = 1$ and $2^2 = 4$.' }
          ], completionMessage: 'Exponential equations quadratic in form: substitute $u = b^x$, solve, convert back.' }
        ],

        visualizations: [
          {
            render: (containerId) => {
              Viz.plotFunction(containerId, [
                x => Math.pow(2, x),
                x => Math.log2(Math.max(0.001, x))
              ], {
                xMin: -4, xMax: 8, yMin: -4, yMax: 10,
                labels: ['y = 2ˣ', 'y = log₂(x)'],
                title: 'Exponential and Its Inverse (Logarithm)',
                width: 550, height: 400
              });
            }
          }
        ],

        stuckGuide: {
          html: `
            <div class="callout callout-tip">
              <h4> Exponent/Log Problem Strategy</h4>
              <ol>
                <li><strong>Exponential equation:</strong> Try to express both sides with the same base. If impossible, take $\\log$ of both sides.</li>
                <li><strong>Logarithmic equation:</strong> Combine logs using product/quotient rules, convert to exponential form, solve the resulting equation.</li>
                <li><strong>Always check domain:</strong> $\\log_b(x)$ requires $x \\gt 0$. Reject extraneous solutions.</li>
              </ol>
            </div>
          `
        }
      }
    ]
  });
})();
