/* Card lessons for the module "intermediate-algebra". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('intermediate-algebra', topicId, spec);

  register('polynomials-exponents', {
    objective: S`Multiply polynomials and use the exponent laws by counting factors.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'grow-cube',
        title: 'Grow the cube',
        body: S`Change the edge length until the blue cube is built from $27$ small cubes.`,
        figure: { widget: 'geometry.scale-solid', params: { k: 1, count: 'volume' }, controls: ['k'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'volume-27' }, prompt: 'Build a cube of 27 small cubes.' },
        reveal: S`An edge of $3$ gives $3 \cdot 3 \cdot 3 = 27$ cubes. Length, width and height each bring one factor of $3$, written $3^3$.`
      },
      {
        type: 'predict', id: 'four-times',
        title: 'Make the edge 4',
        question: S`Next the edge will be $4$ small cubes long. How many small cubes will the large cube hold?`,
        figure: { widget: 'geometry.scale-solid', params: { k: 3, count: 'volume' }, controls: [], readout: true },
        then: { set: { k: 4 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$64$`, correct: true, feedback: S`Each layer holds $16$, and there are $4$ layers.` },
            { text: S`$12$`, feedback: S`$12$ is $3 \cdot 4$. Volume uses the edge as a factor three times: $4 \cdot 4 \cdot 4$.` },
            { text: S`$48$`, feedback: S`$48$ is $3 \cdot 4^2$, which counts three faces. The inside holds cubes too.` }
          ]
        },
        reveal: S`$4^3 = 4 \cdot 4 \cdot 4 = 64$. The exponent says how many copies of the base you multiply.`
      },
      {
        type: 'idea', id: 'count-factors',
        title: 'Exponents count factors',
        body: S`<p>Now give the small cube an edge of $x$ and the large one an edge of $2x$. Its volume is</p><p>$$(2x)(2x)(2x) = 2^3 x^3 = 8x^3.$$</p><p>The exponent reaches <strong>every factor</strong> inside the brackets, the number as well as the letter.</p>`,
        figure: { widget: 'geometry.scale-solid', params: { k: 2, count: 'volume' }, controls: [], readout: false }
      },
      {
        type: 'check', id: 'power-of-power',
        title: 'Cube a term',
        question: S`Count the factors in $(2x^4)^3$. Fill in the result.`,
        answer: {
          kind: 'slots',
          template: S`number in front: {0}<br>exponent of $x$: {1}`,
          tiles: ['8', '12', '6', '7'],
          solution: ['8', '12'],
          feedback: {
            '0:6': S`$6$ is $2 \cdot 3$. Three copies of $2$ multiply to $2 \cdot 2 \cdot 2$.`,
            '1:7': S`$7$ is $4 + 3$. Three copies of $x^4$ give $4 + 4 + 4$ factors of $x$.`,
            '0:12': S`$12$ counts factors of $x$. It belongs to the exponent.`,
            '1:6': S`Write out $x^4 \cdot x^4 \cdot x^4$ and count.`
          }
        },
        hint: S`Write $(2x^4)(2x^4)(2x^4)$.`,
        reveal: S`$(2x^4)^3 = 2^3 \cdot x^{4+4+4} = 8x^{12}$.`
      },
      {
        type: 'discover', id: 'split-product',
        title: 'Cut the rectangle',
        body: S`This rectangle is $14$ wide and $12$ high, so its area is $14 \cdot 12$. Two blue knobs on its edges move the cuts. Slide them so that one of the four pieces is $10$ by $10$.`,
        figure: { widget: 'numbers.area-product', params: { mode: 'whole', a: 14, b: 12, splitA: 7, splitB: 5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { all: [{ named: 'ten-by-ten' }, { state: 'a', is: 14 }, { state: 'b', is: 12 }] }, prompt: 'Make one piece 10 by 10.' },
        hint: S`Keep the whole rectangle at $14$ by $12$. One split belongs to the width and one to the height.`,
        reveal: S`The pieces are $100$, $40$, $20$ and $8$, which add to $168$. Each part of one side meets each part of the other side.`
      },
      {
        type: 'idea', id: 'every-pair',
        title: 'Every pair meets',
        body: S`<p>Letters follow the same picture. A rectangle with sides $x + 3$ and $x + 4$ splits into a square, strips and units:</p><p>$$(x+3)(x+4) = x^2 + 4x + 3x + 12.$$</p><p>Then <strong>like terms</strong>, those with the same power of $x$, combine to $7x$.</p>`,
        figure: { widget: 'algebra.tiles', params: { mode: 'expand', a: 3, b: 4 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'middle-term',
        title: 'Find the middle term',
        question: S`Expand $(2x+3)(x+4)$ and combine like terms. Which term has $x$ to the first power?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$11x$`, correct: true, feedback: S`$2x \cdot 4 = 8x$ and $3 \cdot x = 3x$.` },
            { text: S`$7x$`, feedback: S`$7$ is $3 + 4$. The $4$ meets $2x$, so it counts twice.` },
            { text: S`$12x$`, feedback: S`$3 \cdot 4 = 12$ is the number with no $x$.` },
            { text: S`$5x$`, feedback: S`You added $2x + 3x$. Pair $2x$ with $4$ and $3$ with $x$.` }
          ]
        },
        hint: 'Which two of the four products contain exactly one x?',
        reveal: S`$(2x+3)(x+4) = 2x^2 + 8x + 3x + 12 = 2x^2 + 11x + 12$.`
      },
      {
        type: 'counterexample', id: 'square-of-sum',
        title: 'The missing strips',
        claim: S`$(a+b)^2 = a^2 + b^2$.`,
        body: S`This square has side $13$, split into $10$ and $3$.`,
        question: S`By how much is $13^2$ larger than $10^2 + 3^2$?`,
        figure: { widget: 'numbers.area-product', params: { mode: 'whole', a: 13, b: 13, splitA: 10, splitB: 10 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0$`, feedback: S`That is the claim. Look at the two pieces that are not squares.` },
            { text: S`$9$`, feedback: S`$9$ is the small corner, and $3^2$ already counts it.` },
            { text: S`$30$`, feedback: S`That is one strip. The figure has two of them.` },
            { text: S`$60$`, correct: true, feedback: S`$169 - 109 = 60$, the area of two strips of $10$ by $3$.` }
          ]
        },
        hint: 'Look at the two pieces that are not squares.',
        reveal: S`The two strips are $10 \cdot 3$ each. In general $(a+b)^2 = a^2 + 2ab + b^2$, so the claim holds only when $a$ or $b$ is $0$.`,
        drops: S`The two strips, $2ab$. A power passes through a product. A sum has to be multiplied out.`
      },
      {
        type: 'check', id: 'cancel-factors',
        title: 'Cancel the factors',
        body: S`Write out every factor of $\dfrac{x^3}{x^5}$: three on top and five below. Take $x \ne 0$.`,
        question: 'What is left after the common factors cancel?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\dfrac{1}{x^2}$`, correct: true, feedback: S`Three factors cancel, and two stay below.` },
            { text: S`$x^2$`, feedback: S`Two factors do stay. They stay below, where there were more of them.` },
            { text: S`$x^8$`, feedback: S`Exponents add when you multiply. Dividing takes factors away.` },
            { text: S`$x^{3/5}$`, feedback: S`You divided the exponents. Factors cancel one by one, so the exponents subtract.` }
          ]
        },
        hint: S`Write $\dfrac{x \cdot x \cdot x}{x \cdot x \cdot x \cdot x \cdot x}$ and cancel in pairs.`,
        reveal: S`Subtracting exponents gives $x^{3-5} = x^{-2}$, so $x^{-2}$ means $\dfrac{1}{x^2}$. With equal exponents everything cancels, and $x^0 = 1$.`
      },
      {
        type: 'define', id: 'laws',
        title: 'The exponent laws',
        term: 'Exponent laws',
        symbol: S`$\begin{gathered}a^m a^n = a^{m+n}\\ a^m / a^n = a^{m-n}\\ (a^m)^n = a^{mn}\\ (ab)^n = a^n b^n\end{gathered}$`,
        statement: S`Multiplying powers of one base adds exponents, and dividing subtracts them. A power of a power multiplies them. A power of a product reaches each factor.`,
        hypotheses: [S`$m$ and $n$ are integers: positive, zero or negative.`, S`A base is not $0$ when you divide by it, or when its exponent is zero or negative.`, S`The laws cover products, quotients and powers, never sums.`]
      },
      {
        type: 'derive', id: 'degree',
        title: 'Degrees add',
        body: S`A <strong>polynomial</strong> adds terms such as $3x^2$, $5x$ and $7$. Its <strong>degree</strong> is its highest exponent. Multiply one of degree $m$ by one of degree $n$.`,
        steps: [
          { tex: S`(a x^m + \dots)(b x^n + \dots)`, why: S`Write the terms with the highest powers first. Here $a \ne 0$ and $b \ne 0$.` },
          { ask: 'Which product of terms has the highest power?', tex: S`a x^m \cdot b x^n = ab\,x^{m+n}`, why: 'Both factors use their highest power.' },
          { text: S`Every other product has a smaller exponent.`, why: S`At least one of its two powers is lower.` },
          { tex: S`\text{degree} = m + n`, why: S`$ab \ne 0$, so this term cannot vanish.` }
        ]
      },
      {
        type: 'limits', id: 'edges',
        title: 'Where the rules stop',
        tests: [
          { name: 'Unlike powers', result: S`$x^2 + x^3$ does not combine. At $x = 2$ it is $12$, while $x^5 = 32$.` },
          { name: 'Adding can lower degree', result: S`$(x^2 + x) + (-x^2 + 1) = x + 1$. Leading terms may cancel.` },
          { name: 'Zero base', result: S`$0^{-1}$ would mean $\tfrac10$, so it has no value.` },
          { name: 'Signs', result: S`$(-3)^2 = 9$, but $-3^2 = -9$.` }
        ]
      },
      {
        type: 'check', id: 'statue',
        title: 'A bigger statue',
        body: S`A solid clay figure uses $40$ g of clay. A copy of the same shape and material is $3$ times as tall.`,
        question: 'How much clay does the copy need?',
        figure: { widget: 'geometry.scale-solid', params: { k: 3, count: 'edge' }, controls: [], readout: false, locked: true, caption: 'The same change of size, shown on a cube.' },
        answer: { kind: 'estimate', min: 0, max: 1600, step: 20, value: 1080, tolerance: 60, unit: 'g', verify: () => 40 * 3 ** 3 },
        hint: 'Width and depth grow too.',
        reveal: S`Mass follows volume, so it grows by a factor of $3^3 = 27$. The copy needs $40 \cdot 27 = 1080$ g.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Count factors to decide whether exponents add or multiply.',
          'Multiply two polynomials by pairing every term with every term.',
          'Predict the degree of a product before you expand it.'
        ]
      }
    ]
  });

  register('radicals-rational-exponents', {
    objective: S`Read a root as a fractional power, and check every answer to a radical equation.`,
    minutes: 8,
    cards: [
      {
        type: 'discover', id: 'double-area',
        title: 'Double the area',
        body: S`Stretch the yellow triangle. A large outline grows around it. Stop when the outline has twice the area of the yellow triangle.`,
        figure: { widget: 'geometry.similar-triangles', params: { scene: 'tiles', k: 1 }, controls: ['k'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'double-area' }, prompt: 'Find the scale factor that doubles the area.' },
        reveal: S`The factor is about $1.41$. Areas scale by $k^2$, so you need $k^2 = 2$. That positive number is written $\sqrt{2}$.`
      },
      {
        type: 'predict', id: 'half-power',
        title: 'Try half a power',
        body: S`This is the curve $y = x^2$ for $x \ge 0$, with the dotted line $y = x$. Next the exponent changes to $\tfrac12$.`,
        question: S`What will $y = x^{1/2}$ look like?`,
        figure: { widget: 'algebra.radical-power', params: { mode: 'power', p: 2, mirror: false, family: false }, controls: [], readout: false },
        then: { set: { p: 0.5, mirror: true }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Its mirror image in the dotted line', correct: true, feedback: S`Half a power undoes squaring, so inputs and outputs trade places.` },
            { text: 'A straight line', feedback: S`Exponent $1$ gives the line. Exponent $\tfrac12$ still bends: at $x = 4$ the height is $2$.` },
            { text: 'The same curve upside down', feedback: S`Upside down, the heights would be negative. A power of a positive number stays positive.` }
          ]
        },
        reveal: S`If $y = x^{1/2}$, then $y^2 = x$ with $y \ge 0$. The new curve is the old one with the axes swapped, shown dashed.`
      },
      {
        type: 'idea', id: 'why-half',
        title: 'Why one half means root',
        body: S`<p>Take $a \ge 0$. We want the old law $(a^m)^n = a^{mn}$ to survive. Then</p><p>$$\left(a^{1/2}\right)^2 = a^1 = a.$$</p><p>So $a^{1/2}$ squares to $a$. We pick the value that is not negative, $\sqrt a$. In the same way $a^{1/n} = \sqrt[n]{a}$, the number whose $n$th power is $a$. And $a^{m/n}$ is that root raised to the power $m$.</p><p>Slide the exponent and read the roots.</p>`,
        figure: { widget: 'algebra.radical-power', params: { mode: 'power', p: 0.5, mirror: false }, controls: ['p'], readout: true }
      },
      {
        type: 'check', id: 'three-quarters',
        title: 'Root first',
        question: S`What is $81^{3/4}$?`,
        answer: {
          kind: 'number', accept: [27], tolerance: 0, verify: () => Math.round(Math.pow(Math.round(Math.pow(81, 1 / 4)), 3)),
          feedback: {
            60.75: S`That is $81 \cdot \tfrac34$. The exponent counts factors of the fourth root.`,
            3: S`That is the fourth root of $81$. Now raise it to the third power.`,
            9: S`That is the square root, or the fourth root squared. The exponent $\tfrac34$ asks for the fourth root cubed.`
          }
        },
        hint: S`Which number to the fourth power gives $81$?`,
        reveal: S`$81^{1/4} = 3$, so $81^{3/4} = 3^3 = 27$. Taking the root first keeps the numbers small.`
      },
      {
        type: 'check', id: 'pull-out',
        title: 'Pull out a square',
        body: S`Since $\sqrt{ab} = \sqrt a\,\sqrt b$ for $a, b \ge 0$, a square factor can leave the root.`,
        question: S`Simplify $\sqrt{98}$.`,
        answer: {
          kind: 'slots',
          template: S`$\sqrt{{98}} = {0}\,\sqrt{{1}}$`,
          tiles: ['7', '2', '49', '14'],
          solution: ['7', '2'],
          feedback: {
            '0:49': S`$49$ is the square factor. What leaves the root is its root, $7$.`,
            '1:14': S`$98 = 49 \cdot 2$. The part left inside is $2$.`,
            '0:14': S`$14^2 = 196$, not $98$.`,
            '1:49': S`$49$ is a square, so it should leave the root.`,
            '0:2': S`The factor $2$ stays inside the radical; place the square root of the square factor outside.`
          }
        },
        hint: S`Write $98$ as a square times something.`,
        reveal: S`$\sqrt{98} = \sqrt{49}\,\sqrt{2} = 7\sqrt2 \approx 9.9$. The estimate fits: $98$ is just under $100$.`
      },
      {
        type: 'counterexample', id: 'sum-split',
        title: 'The shortcut is shorter',
        claim: S`$\sqrt{a+b} = \sqrt a + \sqrt b$ for all $a, b \ge 0$.`,
        body: S`Take $a = 16$ and $b = 9$, the squares of the two short sides of this right triangle.`,
        question: S`How much larger is $\sqrt{16} + \sqrt{9}$ than $\sqrt{16+9}$?`,
        figure: { widget: 'geometry.distance-circle', params: { h: 0, k: 0, x: 4, y: 3, circle: false }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0$`, feedback: S`That is the claim. Compute each side: $4 + 3$ on one, $\sqrt{25}$ on the other.` },
            { text: S`$2$`, correct: true, feedback: S`$4 + 3 = 7$ along the short sides, and $\sqrt{25} = 5$ straight across.` },
            { text: S`$5$`, feedback: S`That is $\sqrt{16+9}$. Compare it with $4 + 3$.` },
            { text: S`$7$`, feedback: S`That is $\sqrt{16} + \sqrt9$. Now subtract $\sqrt{25}$.` }
          ]
        },
        reveal: S`$7$ against $5$. The two short sides of a right triangle always add to more than the long side.`,
        drops: S`A product under the root. A sum splits only when $a$ or $b$ is $0$.`
      },
      {
        type: 'define', id: 'principal',
        title: 'Principal square root',
        term: 'Principal square root',
        symbol: S`$\sqrt a$`,
        statement: S`For $a \ge 0$, $\sqrt a$ is the number that is <strong>not negative</strong> and whose square is $a$.`,
        hypotheses: [S`$a \ge 0$, for real square roots.`, S`The result is never negative.`, S`Both $5$ and $-5$ square to $25$, but $\sqrt{25} = 5$.`]
      },
      {
        type: 'discover', id: 'false-crossing',
        title: 'Square and watch',
        body: S`The curve is $y = \sqrt{x+3}$ and the line is $y = x - 3$. They cross where $\sqrt{x+3} = x - 3$. Now square both sides of this equation.`,
        figure: { widget: 'algebra.radical-power', params: { mode: 'square', c: 3, d: 3, squared: 0 }, controls: ['squared'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'extra' }, prompt: 'Square both sides and look for a new crossing.' },
        reveal: S`Squaring adds the lower half of the curve, $y = -\sqrt{x+3}$. The line meets that half at $x = 1$, which does not solve your equation.`
      },
      {
        type: 'derive', id: 'solve-check',
        title: 'Solve, then check',
        body: S`Solve $\sqrt{x+3} = x - 3$.`,
        steps: [
          { tex: S`x + 3 = (x-3)^2`, why: S`Square both sides. This can only add solutions.` },
          { ask: 'Expand and move everything to one side.', tex: S`x^2 - 7x + 6 = 0`, why: S`$(x-3)^2 = x^2 - 6x + 9$.` },
          { tex: S`(x-1)(x-6) = 0`, why: S`So $x = 1$ or $x = 6$.` },
          { ask: 'Which value survives in the original?', tex: S`x = 6`, why: S`$\sqrt9 = 3 = 6 - 3$. At $x = 1$ the sides are $2$ and $-2$.` }
        ]
      },
      {
        type: 'check', id: 'order-steps',
        title: 'Put it in order',
        question: S`Order the steps that solve $\sqrt{x} = x - 2$.`,
        answer: {
          kind: 'order',
          items: [
            S`Square both sides: $x = x^2 - 4x + 4$.`,
            S`Collect terms: $x^2 - 5x + 4 = 0$.`,
            S`Factor: $(x-1)(x-4) = 0$.`,
            S`Test $1$ and $4$ in $\sqrt x = x - 2$.`,
            S`Keep only $x = 4$.`
          ],
          feedback: {
            0: 'Start by removing the root. It already stands alone.',
            1: 'A zero on one side comes before factoring.',
            2: 'Now that one side is zero, look for factors.',
            3: 'Test both candidates in the original equation before you choose.'
          }
        },
        reveal: S`At $x = 1$ the left side is $1$ and the right side is $-1$. At $x = 4$ both are $2$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Know the edges',
        tests: [
          { name: 'Root of a square', result: S`$\sqrt{x^2} = |x|$. At $x = -3$ it gives $3$.` },
          { name: 'Odd roots', result: S`$\sqrt[3]{-27} = -3$. Negative inputs are fine.` },
          { name: 'Impossible equation', result: S`$\sqrt{x} = -1$ has no solution, since a principal root is never negative.` },
          { name: 'Negative bases', result: S`$\left((-4)^2\right)^{1/2} = 4$, but multiplying the exponents gives $-4$. The laws with fractional exponents need a positive base.` }
        ]
      },
      {
        type: 'check', id: 'pendulum',
        title: 'Slow the clock',
        body: S`For small swings, the time of one swing of a pendulum is proportional to $\sqrt{L}$, where $L$ is its length.`,
        question: 'To make each swing take twice as long, multiply the length by what?',
        answer: {
          kind: 'choice',
          options: [
            { text: '4', correct: true, feedback: S`$\sqrt{4L} = 2\sqrt L$.` },
            { text: '2', feedback: S`$\sqrt{2L} = \sqrt2\,\sqrt L$, only about $1.41$ times as long.` },
            { text: S`$\sqrt2$`, feedback: S`The time grows by the root of that, only about $1.19$ times.` },
            { text: '16', feedback: S`$\sqrt{16L} = 4\sqrt L$, four times as long.` }
          ]
        },
        reveal: S`To double a square root you multiply the inside by $2^2 = 4$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Rewrite $a^{m/n}$ as a root and a power.`,
          'Simplify a root by pulling out square factors.',
          'Test every candidate in the original radical equation.'
        ]
      }
    ]
  });

  register('functions-intro', {
    objective: S`Treat a rule as a machine with one output per input, and find where it is allowed to run.`,
    minutes: 8,
    cards: [
      {
        type: 'discover', id: 'mystery',
        title: 'Guess the machine',
        body: S`Press inputs to feed the machine, at least three of them. Then pick the rule that explains every output.`,
        figure: { widget: 'algebra.function-machine', params: { rule: 'linear', mystery: true }, controls: ['guess'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'found' }, prompt: 'Test three inputs and choose the rule.' },
        reveal: S`The machine doubles and adds one, $f(x) = 2x + 1$. One input always came out the same way.`
      },
      {
        type: 'discover', id: 'break-it',
        title: 'Break the machine',
        body: S`Each dot in $A$ sends one arrow to a dot in $B$. That makes this a function. Change the arrows until it is no longer one.`,
        figure: { widget: 'algebra.function-arrows', params: { mode: 'one', nA: 3, nB: 3, badges: 'function' }, controls: ['extra'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'not-a-function' }, prompt: 'Make it stop being a function.' },
        reveal: S`A function gives each input exactly one output. A second arrow from one dot breaks that, and so does a dot with no arrow.`
      },
      {
        type: 'idea', id: 'one-output',
        title: 'One output each',
        body: S`<p>A <strong>function</strong> gives each allowed input exactly one output. We write $f(x)$ for the output at $x$.</p><p>Two inputs may share an output, as $2$ and $3$ do here. What is forbidden is one input with two outputs.</p>`,
        figure: { widget: 'algebra.function-arrows', params: { mode: 'one', nA: 4, nB: 3, f: [0, 1, 1, 2], badges: 'function' }, controls: [], readout: true, locked: true }
      },
      {
        type: 'check', id: 'which-functions',
        title: 'Function or not',
        question: 'Which rules are functions? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Each person to their birth date', correct: true, feedback: S`Each person has one birth date, even when many share it.` },
            { text: S`Each number $x$ to $x^2$`, correct: true, feedback: S`One square for each input. $3$ and $-3$ may share $9$.` },
            { text: 'Each birth date to a person born then', feedback: S`Many people share a date, so one input has many outputs.` },
            { text: S`Each $x \gt 0$ to a number whose square is $x$`, feedback: S`Both $2$ and $-2$ square to $4$. One input, two outputs.` }
          ]
        },
        reveal: S`Check each input. If it can lead to two different outputs, the rule is not a function.`
      },
      {
        type: 'check', id: 'evaluate',
        title: 'Feed it a number',
        question: S`For $g(t) = 10 - t^2$, what is $g(-2)$?`,
        answer: {
          kind: 'number', accept: [6], tolerance: 0, verify: () => 10 - (-2) ** 2,
          feedback: {
            14: S`Put the input in brackets: $(-2)^2 = 4$, and $10 - 4$ is what remains.`,
            8: S`Square before you subtract: $(-2)^2 = 4$, not $2$.`,
            64: S`Only $t$ is squared. Square first, then subtract from $10$.`
          }
        },
        hint: S`Write $10 - (-2)^2$ first.`,
        reveal: S`$g(-2) = 10 - 4 = 6$. Brackets around the input protect the sign.`
      },
      {
        type: 'counterexample', id: 'circle',
        title: 'A curve that fails',
        claim: S`Every curve in the plane is the graph of a function of $x$.`,
        body: S`This circle is $x^2 + y^2 = 25$. It passes through $(3, 4)$.`,
        question: S`Which other height does it have at $x = 3$?`,
        figure: { widget: 'geometry.distance-circle', params: { h: 0, k: 0, r: 5, x: 3, y: 4 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$-4$`, correct: true, feedback: S`$3^2 + (-4)^2 = 25$, so $(3, -4)$ is on the circle too.` },
            { text: S`$-3$`, feedback: S`$3^2 + (-3)^2 = 18$, not $25$. That point is inside the circle.` },
            { text: S`$0$`, feedback: S`At height $0$ the circle is at $x = 5$ or $x = -5$.` },
            { text: S`$-5$`, feedback: S`$-5$ is the lowest point of the circle, at $x = 0$. Slide straight down from $(3, 4)$ instead.` }
          ]
        },
        reveal: S`The points $(3,4)$ and $(3,-4)$ lie on one vertical line, so the input $3$ would need two outputs.`,
        drops: S`One output for each input. On the graph of a function, no vertical line meets the curve twice.`
      },
      {
        type: 'define', id: 'function',
        title: 'Function, domain, range',
        term: 'Function',
        symbol: S`$f : D \to \mathbb{R}$`,
        statement: S`A function assigns to each input in its <strong>domain</strong> $D$ exactly one output. The <strong>range</strong> is the set of all outputs produced by inputs in $D$.`,
        hypotheses: ['Every input in the domain gets an output.', 'No input gets two outputs.', 'The domain is part of the function.']
      },
      {
        type: 'check', id: 'domain',
        title: 'Which inputs work',
        question: S`Find the domain of $h(x) = \dfrac{\sqrt{x-4}}{x-7}$.`,
        answer: {
          kind: 'slots',
          template: S`$x \ge {0}$ and $x \ne {1}$`,
          tiles: ['4', '7', '-4', '0'],
          solution: ['4', '7'],
          feedback: {
            '0:7': S`The root needs $x - 4 \ge 0$. The $7$ comes from the bottom.`,
            '1:4': S`At $x = 4$ the top is $0$ and the bottom is $-3$. That is fine.`,
            '0:-4': S`Solve $x - 4 \ge 0$ for $x$.`,
            '0:0': S`Zero under the root comes from $x = 4$, not $x = 0$.`
          }
        },
        hint: 'Check the root and the denominator separately.',
        reveal: S`The root needs $x \ge 4$. The fraction forbids $x = 7$.`
      },
      {
        type: 'discover', id: 'join',
        title: 'Two rules, one graph',
        body: S`A <strong>piecewise</strong> function uses different rules on different intervals. Here the rule changes at $x = 1$. Drag the line on the right up or down until the graph has no jump.`,
        figure: { widget: 'functions.piecewise', params: { left: 'line', cut: 1, k: -1, m: 0.5, owner: 'right' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'continuous' }, prompt: 'Close the jump.' },
        reveal: S`The pieces meet when both rules give the same height at the break. In the formula, the $\ge$ sign shows which rule owns that input.`
      },
      {
        type: 'check', id: 'parking',
        title: 'Pay by the hour',
        body: S`A garage charges $3$ USD for each started hour. The graph gives the bill for every length of stay. Open circles are left out, and filled circles are included.`,
        figure: { widget: 'functions.steps', params: { kind: 'bill', fee: 3, x: 1.6 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'bill' }, prompt: 'Find the longest stay that costs four hourly fees.' },
        reveal: S`A stay of exactly $4$ hours costs $12$ USD. One minute more starts a fifth hour. Each time gets one bill, so this is a function, although many times share the same bill.`
      },
      {
        type: 'derive', id: 'line-model',
        title: 'Build a model',
        body: S`A plant is $4$ cm tall in week $2$ and $10$ cm tall in week $5$. It grows at a steady rate.`,
        steps: [
          { tex: S`m = \frac{10 - 4}{5 - 2} = 2`, why: S`The change in height per change in time, in cm per week.` },
          { ask: 'What form does a steady rate give?', tex: S`H(t) = 2t + b`, why: 'Equal time steps add equal heights.' },
          { tex: S`4 = 2 \cdot 2 + b \;\Rightarrow\; b = 0`, why: 'Use the first measurement.' },
          { tex: S`H(t) = 2t`, why: S`Check week $5$: $H(5) = 10$.` }
        ]
      },
      {
        type: 'limits', id: 'edges',
        title: 'Trust the model carefully',
        tests: [
          { name: 'Domain', result: S`$H(-1) = -2$, and no plant has a negative height. The formula cannot say so. You state $t \ge 0$.` },
          { name: 'Far ahead', result: S`A steady rate is an assumption. In week $100$ the formula gives a plant $2$ m tall.` },
          { name: 'Constant rule', result: S`$f(x) = 3$ is a function. Every input shares one output.` },
          { name: 'Vertical line', result: S`$x = 2$ is not a function of $x$. One input gets every height.` }
        ]
      },
      {
        type: 'check', id: 'freezing-height',
        title: 'Where does it freeze?',
        body: S`One day the air is $17$ °C at a height of $0.5$ km and $11$ °C at $1.5$ km. Assume it cools at a steady rate as you climb.`,
        question: 'At about what height does the air reach 0 °C?',
        answer: { kind: 'estimate', min: 0, max: 8, step: 0.1, value: 3.3, tolerance: 0.3, unit: 'km', verify: () => 0.5 + 17 / ((17 - 11) / (1.5 - 0.5)) },
        hint: 'How many degrees does the air lose in each kilometer?',
        reveal: S`The slope is $\dfrac{11 - 17}{1.5 - 0.5} = -6$ °C per km, so $T(h) = 20 - 6h$. It is $0$ at $h = \tfrac{20}{6} \approx 3.3$ km. The model fits only the lower air. Much higher up, the cooling stops.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Decide whether a rule, table or graph is a function.',
          'Find a domain by ruling out zero denominators and negative radicands.',
          'Build a linear model from two points and say where it applies.'
        ]
      }
    ]
  });

  register('factoring', {
    objective: S`Turn a sum into a product by finding common factors and patterns, and check the result.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'tiles-floor',
        title: 'Find the biggest tile',
        body: S`Square tiles cover this floor. The largest square that fits goes down first, then the largest that fits in the rest, and so on. Drag the corner until the smallest tile has side $6$.`,
        figure: { widget: 'numbers.euclid-tiles', params: { a: 21, b: 15, t: 1 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'six' }, prompt: 'Make the smallest tile 6.' },
        reveal: S`The smallest side divides both floor sides. It is the <strong>greatest common factor</strong>, here $6$.`
      },
      {
        type: 'check', id: 'gcf-letters',
        title: 'Take out the most',
        question: S`Pull the greatest common factor out of $15x^4 + 10x^2$.`,
        answer: {
          kind: 'slots',
          template: S`{0} times ( {1} )`,
          tiles: [S`$5x^2$`, S`$3x^2 + 2$`, S`$5x$`, S`$3x^2 + 2x$`],
          solution: [S`$5x^2$`, S`$3x^2 + 2$`],
          feedback: {
            '0:$5x$': S`$5x$ is common, but both terms also share another $x$. Take $x^2$.`,
            '1:$3x^2 + 2x$': S`Divide each term by $5x^2$: $10x^2$ gives $2$, with no $x$ left.`,
            '0:$3x^2 + 2$': S`This factor goes inside the brackets.`,
            '1:$5x^2$': S`This is the common factor itself.`
          }
        },
        hint: 'Take the largest number and the lowest power of x that both terms have.',
        reveal: S`$15x^4 + 10x^2 = 5x^2(3x^2 + 2)$. Expanding it returns the original.`
      },
      {
        type: 'discover', id: 'cut-square',
        title: 'A square with a bite',
        body: S`A square of side $a = 7$ lost a square of side $b$. The L shape that is left has area $7^2 - b^2$. Cut it and move one piece.`,
        figure: { widget: 'reasoning.visual-proof-difference-squares', params: { b: 3, move: 0 }, readout: true },
        answer: { kind: 'manipulate', goal: { named: 'rearranged' }, prompt: 'Turn the L into a rectangle.' },
        reveal: S`The rectangle is $7 - b$ by $7 + b$, and no area was added or lost. For $b = 3$ that is $4 \cdot 10 = 40 = 49 - 9$.`
      },
      {
        type: 'predict', id: 'bigger-bite',
        title: 'Take a bigger bite',
        body: S`The big square still has side $7$. Now the missing square has side $5$.`,
        question: 'Which rectangle will the pieces make?',
        figure: { widget: 'reasoning.visual-proof-difference-squares', params: { b: 3, move: 1 }, controls: [], readout: false },
        then: { set: { b: 5 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: '2 by 12', correct: true, feedback: S`$7 - 5$ and $7 + 5$. Its area is $24 = 49 - 25$.` },
            { text: '4 by 10', feedback: S`That was the rectangle for side $3$.` },
            { text: '2 by 2', feedback: S`That is $(7-5)^2 = 4$. The area left is $49 - 25 = 24$.` }
          ]
        },
        reveal: S`The same move works for every bite: $7^2 - b^2 = (7-b)(7+b)$.`
      },
      {
        type: 'idea', id: 'difference-squares',
        title: 'Difference of squares',
        body: S`<p>For any numbers $a$ and $b$,</p><p>$$a^2 - b^2 = (a - b)(a + b).$$</p><p>Expanding shows why: the two middle terms, $ab$ and $-ab$, cancel. Look for two squares with a minus between them.</p>`,
        figure: { widget: 'reasoning.visual-proof-difference-squares', params: { b: 4, move: 1 }, controls: ['b'], readout: true }
      },
      {
        type: 'check', id: 'mental',
        title: 'Do it in your head',
        question: S`What is $53^2 - 47^2$?`,
        answer: {
          kind: 'number', accept: [600], tolerance: 0, verify: () => 53 ** 2 - 47 ** 2,
          feedback: {
            36: S`That is $(53 - 47)^2$. The factors are the difference and the sum.`,
            100: S`That is the sum. Multiply it by the difference.`
          }
        },
        hint: S`Find $53 - 47$ and $53 + 47$.`,
        reveal: S`$(53 - 47)(53 + 47) = 6 \cdot 100 = 600$.`
      },
      {
        type: 'counterexample', id: 'sum-squares',
        title: 'Plus is different',
        claim: S`$x^2 + 16 = (x+4)(x+4)$.`,
        body: S`The figure shows $(x+4)(x+4)$ as a square of side $x + 4$.`,
        question: S`Which tiles does $x^2 + 16$ leave out?`,
        figure: { widget: 'algebra.tiles', params: { mode: 'factor', a: 4, b: 4, c: 16 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'The eight strips', correct: true, feedback: S`The square is $x^2 + 8x + 16$. The claim forgot $8x$.` },
            { text: 'The sixteen units', feedback: S`Those are the $16$ in $x^2 + 16$. Look at the pieces with one side $x$.` },
            { text: 'None of them', feedback: S`Try $x = 1$: one side is $17$ and the other is $5 \cdot 5 = 25$.` }
          ]
        },
        reveal: S`At $x = 1$ the sides are $17$ and $25$. The gap of $8$ is the missing $8x$.`,
        drops: S`A minus between the squares. $x^2 + 16$ is never $0$ for real $x$, so it has no factor $x - r$ with $r$ real.`
      },
      {
        type: 'derive', id: 'grouping',
        title: 'Split the middle',
        body: S`Factor $3x^2 + 10x + 8$, where the leading number is not $1$.`,
        figure: { widget: 'numbers.area-product', params: { mode: 'whole', a: 19, b: 7, splitA: 15, splitB: 5 }, controls: [], readout: false, locked: true, caption: S`At $x = 5$ the value is $75 + 50 + 8 = 133$. This rectangle has that area, with the $50$ cut in two.` },
        steps: [
          { tex: S`3 \cdot 8 = 24`, why: 'Multiply the first and last numbers.' },
          { ask: 'Which two numbers multiply to 24 and add to 10?', tex: S`6 + 4 = 10,\quad 6 \cdot 4 = 24`, why: 'They let the middle term split.' },
          { tex: S`3x^2 + 6x + 4x + 8`, why: 'The value has not changed.' },
          { tex: S`3x(x+2) + 4(x+2)`, why: 'Take a common factor from each pair.' },
          { tex: S`(3x+4)(x+2)`, why: S`The bracket $x+2$ is now common.` }
        ]
      },
      {
        type: 'check', id: 'complete-order',
        title: 'Factor all the way',
        question: S`Order the steps that factor $3x^4 - 3$ completely.`,
        answer: {
          kind: 'order',
          items: [
            S`Common factor: $3(x^4 - 1)$.`,
            S`Split the squares: $3(x^2 - 1)(x^2 + 1)$.`,
            S`Split again: $3(x-1)(x+1)(x^2+1)$.`,
            S`Test $x = 2$: both forms give $45$.`
          ],
          feedback: {
            0: 'Start with what every term shares.',
            1: S`$x^4$ is the square of $x^2$. Split that difference next.`,
            2: 'One of the new factors is again a difference of squares.'
          }
        },
        reveal: S`$3 \cdot 16 - 3 = 45$ and $3 \cdot 1 \cdot 3 \cdot 5 = 45$. The factor $x^2 + 1$ stays, because it is never $0$ for real $x$.`
      },
      {
        type: 'define', id: 'factored',
        title: 'Factored completely',
        term: 'Factored completely',
        statement: S`A polynomial is factored completely when no factor splits into factors of lower degree, using the numbers you allow.`,
        hypotheses: ['Say which numbers are allowed: integers or all real numbers.', 'Every common factor is taken out.', 'Expanding returns the original polynomial.']
      },
      {
        type: 'limits', id: 'edges',
        title: 'Know when to stop',
        tests: [
          { name: 'Wider numbers', result: S`$x^2 - 5$ does not split with integers. With real numbers it is $(x-\sqrt5)(x+\sqrt5)$.` },
          { name: 'A sum of squares', result: S`$4x^2 + 36 = 4(x^2 + 9)$. Take out the common factor, then stop.` },
          { name: 'Leading number 1', result: S`The split still works. For $x^2 + 8x + 15$ use $3$ and $5$ to get $(x+3)(x+5)$.` },
          { name: 'Quick test', result: S`Put in one number. A mismatch proves an error. A match can be luck: $x^2 + 9$ and $(x+3)^2$ agree at $x = 0$.` }
        ]
      },
      {
        type: 'check', id: 'ring',
        title: 'A thin ring',
        body: S`A flat ring has outer radius $R = 10.5$ cm and inner radius $r = 9.5$ cm. Its area is $\pi(R^2 - r^2)$.`,
        question: 'Estimate its area.',
        answer: { kind: 'estimate', min: 0, max: 150, step: 1, value: 63, tolerance: 3, unit: 'cm²', verify: () => Math.PI * (10.5 ** 2 - 9.5 ** 2) },
        hint: 'Factor before you multiply.',
        reveal: S`$R^2 - r^2 = (R - r)(R + r) = 1 \cdot 20$, so the area is $20\pi \approx 62.8$ cm².`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Take out the greatest common factor first.',
          'Spot a difference of squares and split it.',
          'Split the middle term, group, and check by expanding.'
        ]
      }
    ]
  });

  register('quadratic-equations', {
    objective: S`Solve quadratic equations by zero products, square roots and completing the square.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'plant-zeros',
        title: 'Plant two zeros',
        body: S`The curve has height $0$ at two places, its <strong>zeros</strong>. Drag them, watch the formula below the graph, and make it read $(x+2)(x-3)$.`,
        figure: { widget: 'functions.polynomial-roots', params: { n: 2, r1: -3.5, r2: 1 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { any: [{ all: [{ state: 'r1', near: -2, tolerance: 0.1 }, { state: 'r2', near: 3, tolerance: 0.1 }] }, { all: [{ state: 'r1', near: 3, tolerance: 0.1 }, { state: 'r2', near: -2, tolerance: 0.1 }] }] }, prompt: S`Make the formula $(x+2)(x-3)$.` },
        hint: S`Move one zero to $-2$ and see which factor appears.`,
        reveal: S`The zeros sit at $-2$ and $3$. At $x = -2$ the factor $x + 2$ is $0$, and at $x = 3$ the factor $x - 3$ is $0$. Either one makes the whole product $0$.`
      },
      {
        type: 'idea', id: 'zero-product',
        title: 'A product of zero',
        body: S`<p>A product is $0$ only when one of its factors is $0$. So to solve</p><p>$$(x + 2)(x - 3) = 0,$$</p><p>set each factor to zero on its own. You get $x = -2$ or $x = 3$. These solutions are also called <strong>roots</strong>.</p>`,
        figure: { widget: 'functions.polynomial-roots', params: { n: 2, r1: -2, r2: 3 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'read-factors',
        title: 'Read the factors',
        question: S`Which values solve $(2x - 1)(x + 4) = 0$? Pick every one.`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$x = \tfrac12$`, correct: true, feedback: S`$2 \cdot \tfrac12 - 1 = 0$.` },
            { text: S`$x = -4$`, correct: true, feedback: S`$-4 + 4 = 0$.` },
            { text: S`$x = -\tfrac12$`, feedback: S`Solve $2x - 1 = 0$: add $1$ first.` },
            { text: S`$x = 4$`, feedback: S`$x + 4 = 0$ needs $x = -4$.` }
          ]
        },
        hint: 'Set each factor to zero by itself.',
        reveal: S`Each factor gives one solution.`
      },
      {
        type: 'check', id: 'lost-zero',
        title: 'Find the lost root',
        body: S`A student solves $x^2 = 5x$ by dividing both sides by $x$, and gets $x = 5$.`,
        question: 'What went wrong?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`Dividing by $x$ hid the solution $x = 0$.`, correct: true, feedback: S`$0^2 = 5 \cdot 0$ is true, and dividing by zero is not allowed.` },
            { text: 'Nothing. There is one solution.', feedback: S`Try $x = 0$ in $x^2 = 5x$.` },
            { text: S`It should be $x = \sqrt5$.`, feedback: S`Put it in: $(\sqrt5)^2 = 5$, but $5\sqrt5 \approx 11.2$.` }
          ]
        },
        reveal: S`Move $5x$ across: $x(x - 5) = 0$, so $x = 0$ or $x = 5$.`
      },
      {
        type: 'discover', id: 'complete-square',
        title: 'Fill the corner',
        body: S`You have one $x$ by $x$ tile and four strips, all on one side. Share the strips and add unit tiles until everything forms a square.`,
        figure: { widget: 'algebra.tiles', params: { mode: 'factor', a: 4, b: 0, c: 0 }, controls: ['c'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'square' }, prompt: 'Make a square.' },
        reveal: S`Two strips go on each side, and the corner needs $2^2 = 4$ units. So $x^2 + 4x + 4 = (x+2)^2$. Half the number of strips, squared, fills the corner.`
      },
      {
        type: 'derive', id: 'use-square',
        title: 'Solve with a square',
        body: S`Solve $x^2 + 4x = 5$.`,
        figure: { widget: 'algebra.tiles', params: { mode: 'factor', a: 2, b: 2, c: 4 }, controls: [], readout: false, locked: true },
        steps: [
          { tex: S`x^2 + 4x + 4 = 5 + 4`, why: 'Add the corner to both sides.' },
          { ask: 'Write the left side as a square.', tex: S`(x+2)^2 = 9`, why: S`The tiles form a square of side $x + 2$. The algebra holds for negative $x$ too.` },
          { ask: 'Which numbers have square 9?', tex: S`x + 2 = \pm 3`, why: S`Both $3$ and $-3$ do.` },
          { tex: S`x = 1 \text{ or } x = -5`, why: S`Check $x = -5$: $25 - 20 = 5$.` }
        ]
      },
      {
        type: 'check', id: 'try-ten',
        title: 'Your turn',
        question: S`What is the positive solution of $x^2 + 10x = 24$?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0, verify: () => -5 + Math.sqrt(24 + 25),
          feedback: {
            12: S`$-12$ is the other solution, with a minus sign. Find the positive one.`,
            '-12': S`That is the negative solution. The question asks for the positive one.`,
            7: S`That is $x + 5$. Subtract $5$.`
          }
        },
        hint: S`Half of $10$ is $5$, so add $25$ to both sides.`,
        reveal: S`$(x+5)^2 = 49$, so $x + 5 = \pm 7$ and $x = 2$ or $-12$.`
      },
      {
        type: 'counterexample', id: 'one-sign',
        title: 'Two square roots',
        claim: S`$(x-2)^2 = 49$ has only the solution $x = 9$.`,
        question: 'What is the other solution?',
        answer: {
          kind: 'number', accept: [-5], tolerance: 0, verify: () => 2 - Math.sqrt(49),
          feedback: {
            5: S`Check it: $(5-2)^2 = 9$. Try the negative root.`,
            '-9': S`You subtracted $2$ from $-7$. To undo $x - 2$, add $2$.`,
            '-7': S`That is $x - 2$. Add $2$ to find $x$.`,
            9: S`That one was given. Which other number has square $49$ after subtracting $2$?`
          }
        },
        reveal: S`$x - 2 = -7$ also works, since $(-7)^2 = 49$. So $x = -5$.`,
        drops: S`A positive number has two square roots, so keep both signs.`
      },
      {
        type: 'define', id: 'zero-property',
        title: 'Zero product property',
        term: 'Zero product property',
        symbol: S`$\begin{gathered}ab = 0 \iff\\ a = 0 \text{ or } b = 0\end{gathered}$`,
        statement: S`A product of two numbers is zero exactly when at least one of them is zero.`,
        hypotheses: [S`$a$ and $b$ are real or complex numbers.`, 'One side of the equation is exactly zero.']
      },
      {
        type: 'check', id: 'formula-parts',
        title: 'Load the formula',
        body: S`The quadratic formula $x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}$ solves $ax^2 + bx + c = 0$ with $a \ne 0$. Use it on $2x^2 + 3x - 2 = 0$.`,
        question: 'Fill in the three numbers.',
        answer: {
          kind: 'slots',
          template: S`$x = \dfrac{ {0} \pm \sqrt{ {1} } }{ {2} }$`,
          tiles: ['-3', '25', '4', '3', '-7'],
          solution: ['-3', '25', '4'],
          feedback: {
            '0:3': S`$b = 3$, so $-b = -3$.`,
            '1:4': S`$4$ is $2a$. Under the root goes $b^2 - 4ac$.`,
            '1:-7': S`$b^2 = 9$ and $-4ac = -4 \cdot 2 \cdot (-2) = +16$. Add them, since $c$ is negative.`,
            '1:3': S`$3$ is $b$. Under the root goes $b^2 - 4ac$.`,
            '2:-3': S`$2a$ is twice the number on $x^2$.`,
            '2:3': S`$2a$ is twice the number on $x^2$.`
          }
        },
        hint: S`Here $a = 2$, $b = 3$, $c = -2$.`,
        reveal: S`$x = \dfrac{-3 \pm 5}{4}$, so $x = \tfrac12$ or $x = -2$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Keep what makes sense',
        tests: [
          { name: 'Square below zero', result: S`$(x-1)^2 = -4$ has no real solution.` },
          { name: 'One repeated root', result: S`$(x-5)^2 = 0$ gives only $x = 5$.` },
          { name: 'Domain constraints', result: S`A length cannot be negative. State why you reject an extraneous root.` },
          { name: 'Check', result: S`Put each root into the original equation.` }
        ]
      },
      {
        type: 'check', id: 'golden',
        title: 'The same shape again',
        body: S`Cut a $1$ by $1$ square off a rectangle $x$ by $1$. The rest has the same shape as before, so $x : 1 = 1 : (x - 1)$. That is $x^2 - x - 1 = 0$.`,
        figure: { widget: 'numbers.euclid-tiles', params: { a: 21, b: 13, t: 1 }, controls: [], readout: false, locked: true, caption: S`$21$ by $13$ comes close to this shape.` },
        question: S`Estimate the positive root $x$.`,
        answer: { kind: 'estimate', min: 1, max: 3, step: 0.01, value: 1.62, tolerance: 0.05, verify: () => (1 + Math.sqrt(5)) / 2 },
        hint: S`Try $x = 1.5$ and $x = 2$ in $x^2 - x - 1$.`,
        reveal: S`$x = \dfrac{1 + \sqrt5}{2} \approx 1.618$, close to $\tfrac{21}{13} \approx 1.615$. The other root is negative, so it cannot be a side.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Solve a factored equation one factor at a time.',
          'Complete a square and keep both square roots.',
          'Use the quadratic formula, then check each root against the problem constraints.'
        ]
      }
    ]
  });

  register('rational-expressions', {
    objective: S`Simplify and solve fractions with letters while keeping every excluded value.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'hole',
        title: 'Cancel on the graph',
        body: S`Drag the blue zero along the $x$-axis until it sits on the vertical dashed line. Watch the curve and the fraction below it.`,
        figure: { widget: 'functions.rational', params: { zeros: 1, poles: 1, z1: -1, p1: 1.5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'hole' }, prompt: 'Turn the vertical dashed line into a hole.' },
        reveal: S`Top and bottom are now the same factor, so the fraction equals $1$ at every input but one. The curve is flat with a single missing point.`
      },
      {
        type: 'idea', id: 'keep-hole',
        title: 'The hole stays',
        body: S`<p>Canceling divides top and bottom by the same factor. That is allowed only where the factor is not $0$:</p><p>$$\frac{x - 1}{x - 1} = 1 \quad (x \ne 1).$$</p><p>The factor disappears from view, and its excluded value stays.</p>`,
        figure: { widget: 'functions.rational', params: { zeros: 1, poles: 1, z1: 1, p1: 1 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'check', id: 'simplify',
        title: 'Cancel carefully',
        question: S`Simplify $\dfrac{x^2 - 9}{x^2 + x - 6}$, and record the values you must exclude.`,
        answer: {
          kind: 'slots',
          template: S`$\dfrac{x - {0} }{x - {1} }$<br>with $x \ne 2$ and $x \ne {2}$`,
          tiles: ['3', '2', '-3', '-2'],
          solution: ['3', '2', '-3'],
          feedback: {
            '0:2': S`Factor the top: $(x-3)(x+3)$. Which factor remains?`,
            '0:-3': S`$x - (-3)$ is $x + 3$, the factor that cancels.`,
            '1:3': S`The bottom is $(x+3)(x-2)$. After canceling $x + 3$, the factor left is $x - 2$.`,
            '2:3': S`The canceled factor is $x + 3$. It is zero at $-3$.`,
            '2:-2': S`The top and bottom share $x + 3$. It is zero at $-3$.`
          }
        },
        hint: S`Factor: $(x-3)(x+3)$ over $(x+3)(x-2)$.`,
        reveal: S`The result is $\dfrac{x-3}{x-2}$, with $x \ne 2$ and $x \ne -3$.`
      },
      {
        type: 'counterexample', id: 'cancel-terms',
        title: 'Terms do not cancel',
        claim: S`$\dfrac{x+8}{x+2} = 4$, by canceling the $x$.`,
        body: S`Test the claim at $x = 4$.`,
        question: S`What is $\dfrac{x+8}{x+2}$ at $x = 4$?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0, verify: () => (4 + 8) / (4 + 2),
          feedback: {
            4: S`That is the claim. Put $x = 4$ into both top and bottom: $\dfrac{12}{6}$.`,
            6: S`That is the bottom. Divide the top, $4 + 8$, by it.`
          }
        },
        reveal: S`$\dfrac{12}{6} = 2$, so the claim fails. The two sides agree only at $x = 0$.`,
        drops: S`Only a <strong>factor</strong> of the whole top and bottom cancels. Here $x$ is a term.`
      },
      {
        type: 'discover', id: 'same-pieces',
        title: 'Make the pieces match',
        body: S`The bars show $\tfrac14$ and $\tfrac16$. Cut the pieces until both bars use pieces of one size.`,
        figure: { widget: 'numbers.fraction-bars', params: { n1: 1, d1: 4, n2: 1, d2: 6 }, controls: ['cut1', 'cut2'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'aligned' }, prompt: 'Give both bars equal pieces.' },
        reveal: S`Twelfths work: $\tfrac14 = \tfrac{3}{12}$ and $\tfrac16 = \tfrac{2}{12}$. Now you can add counts, $\tfrac{5}{12}$.`
      },
      {
        type: 'check', id: 'lcd',
        title: 'Pick the denominator',
        question: S`What is the smallest common denominator of $\dfrac{1}{x^2 - 4}$ and $\dfrac{1}{x+2}$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$(x-2)(x+2)$`, correct: true, feedback: S`$x^2 - 4$ already contains $x + 2$.` },
            { text: S`$(x^2-4)(x+2)$`, feedback: S`This works, but it repeats $x + 2$. Factor $x^2 - 4$ first.` },
            { text: S`$x + 2$`, feedback: S`$x^2 - 4$ does not divide $x + 2$.` },
            { text: S`$x^2 + x - 2$`, feedback: S`Adding the denominators is not how you find a common one.` }
          ]
        },
        reveal: S`Factor first, then take each different factor once.`
      },
      {
        type: 'check', id: 'subtract',
        title: 'Subtract with brackets',
        question: S`Order the steps for $\dfrac{3}{x-1} - \dfrac{2}{x+1}$.`,
        answer: {
          kind: 'order',
          items: [
            S`Use the common denominator $(x-1)(x+1)$.`,
            S`Write the numerators as $3(x+1) - 2(x-1)$.`,
            S`Expand: $3x + 3 - 2x + 2$.`,
            S`Collect: $x + 5$ over $(x-1)(x+1)$.`
          ],
          feedback: {
            0: 'Both fractions need one denominator before their numerators can combine.',
            1: 'Keep the brackets, so the minus sign reaches both terms.',
            2: 'Expand before you collect.'
          }
        },
        reveal: S`At $x = 0$: $-3 - 2 = -5$, and $\dfrac{5}{-1} = -5$. The forms agree.`
      },
      {
        type: 'define', id: 'rational',
        title: 'Rational expression',
        term: 'Rational expression',
        symbol: S`$\dfrac{P(x)}{Q(x)}$`,
        statement: S`A quotient of two polynomials, defined for every $x$ where $Q(x) \ne 0$.`,
        hypotheses: [S`$P$ and $Q$ are polynomials, and $Q$ is not the zero polynomial.`, S`Every $x$ with $Q(x) = 0$ is excluded.`, 'After canceling, the excluded values of the original stay excluded.']
      },
      {
        type: 'derive', id: 'extraneous',
        title: 'A root that vanishes',
        body: S`Solve $\dfrac{x^2}{x-2} = \dfrac{4}{x-2}$. The graph shows the difference of the two sides, $\dfrac{x^2 - 4}{x-2}$. A solution is a place where it is $0$.`,
        figure: { widget: 'functions.rational', params: { zeros: 2, poles: 1, z1: -2, z2: 2, p1: 2 }, controls: [], readout: false, locked: true },
        steps: [
          { tex: S`x \ne 2`, why: 'Note the excluded value before you touch anything.' },
          { ask: S`Multiply both sides by $x - 2$.`, tex: S`x^2 = 4`, why: S`Valid because $x - 2 \ne 0$.` },
          { tex: S`x = 2 \text{ or } x = -2`, why: 'Both square roots.' },
          { ask: 'Which one is a solution?', tex: S`x = -2`, why: S`The value $2$ was excluded, and the graph has a hole there. At $x = -2$ both sides are $-1$.` }
        ]
      },
      {
        type: 'limits', id: 'edges',
        title: 'Zeros above and below',
        tests: [
          { name: 'Zero on the bottom', result: S`$\dfrac{5}{0}$ has no value. It is not zero.` },
          { name: 'Zero on the top', result: S`$\dfrac{0}{5} = 0$ is fine.` },
          { name: 'Division', result: S`In $\dfrac{A}{B} \div \dfrac{C}{D}$, none of $B$, $C$, $D$ may be zero.` },
          { name: 'Far away', result: S`$\dfrac{3x}{x+1}$ approaches $3$ as $x$ moves far from $0$ either way.` }
        ]
      },
      {
        type: 'check', id: 'lens',
        title: 'Where is the image?',
        body: S`A thin converging lens obeys $\dfrac1f = \dfrac1{d_o} + \dfrac1{d_i}$. The focal length is $f = 10$ cm and the object is $d_o = 30$ cm away.`,
        question: S`Estimate the image distance $d_i$.`,
        answer: { kind: 'estimate', min: 0, max: 40, step: 1, value: 15, tolerance: 1, unit: 'cm', verify: () => 1 / (1 / 10 - 1 / 30) },
        hint: S`Find $\tfrac1{d_i} = \tfrac1{10} - \tfrac1{30}$.`,
        reveal: S`$\tfrac1{d_i} = \tfrac{3 - 1}{30} = \tfrac{1}{15}$, so $d_i = 15$ cm. This thin lens model assumes rays near the axis.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'List the excluded values before simplifying or solving.',
          'Cancel factors only, never terms.',
          'Combine fractions over one denominator, then check the result.'
        ]
      }
    ]
  });

  register('inequalities-sign-charts', {
    objective: S`Solve inequalities by finding where an expression changes sign.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'within',
        title: 'Stay within reach',
        body: S`The inequality $|x - a| \lt r$ keeps the numbers within $r$ of $a$. Drag the blue center $a$ and the red limit $r$ until the solution runs from $-1$ to $6$.`,
        figure: { widget: 'algebra.absolute-distance', params: { a: 0, b: 2, x: 4, mode: 'less', showTest: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'interval' }, prompt: 'Make the solution run from −1 to 6.' },
        reveal: S`The center is halfway, at $2.5$, and the limit is half the length, $3.5$. So $|x - 2.5| \lt 3.5$.`
      },
      {
        type: 'predict', id: 'farther',
        title: 'Turn it around',
        question: S`Which numbers solve $|x - 2.5| \gt 3.5$?`,
        figure: { widget: 'algebra.absolute-distance', params: { a: 2.5, b: 3.5, x: 4, mode: 'less', showTest: false }, controls: [], readout: true },
        then: { set: { mode: 'greater' }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Two rays, outside the old interval', correct: true, feedback: S`Farther than $3.5$ means left of $-1$ or right of $6$.` },
            { text: 'The same interval', feedback: S`Those points are closer than $3.5$, which is the opposite of farther.` },
            { text: 'Only the two endpoints', feedback: S`At the endpoints the distance equals $3.5$. A strict sign leaves them out.` }
          ]
        },
        reveal: S`The answer is $x \lt -1$ or $x \gt 6$.`
      },
      {
        type: 'check', id: 'read-distance',
        title: 'Read a distance',
        question: S`Which interval solves $|x + 3| \le 2$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$[-5, -1]$`, correct: true, feedback: S`Distance at most $2$ from $-3$.` },
            { text: S`$[1, 5]$`, feedback: S`$x + 3 = x - (-3)$, so the center is $-3$.` },
            { text: S`$(-5, -1)$`, feedback: S`The sign is $\le$, so the endpoints count.` },
            { text: S`$[-3, 2]$`, feedback: S`$-3$ is the center and $2$ is the reach.` }
          ]
        },
        reveal: S`Go $2$ to each side of $-3$.`
      },
      {
        type: 'discover', id: 'product-signs',
        title: 'Move the roots',
        body: S`Each row shows the sign of one factor. The last row multiplies them. Drag the roots and pick one of the comparison signs below the figure so that the solution is $-1 \le x \le 4$.`,
        figure: { widget: 'algebra.sign-chart', params: { mode: 'product', a: -2, b: 3, rel: 'gt' }, controls: ['rel'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'closed' }, prompt: S`Make the solution $-1 \le x \le 4$.` },
        reveal: S`Between the roots one factor is positive and one negative, so the product is negative. The solid ends belong because $0 \le 0$.`
      },
      {
        type: 'idea', id: 'sign-constant',
        title: 'Signs change only at zeros',
        body: S`<p>The graph of a polynomial has no jumps, so it cannot get from positive to negative without passing through $0$. Its zeros cut the line into intervals, and the sign is constant on each.</p><p>Test <strong>one point</strong> in each interval. That settles the whole interval.</p>`,
        figure: { widget: 'algebra.sign-chart', params: { mode: 'product', a: -1, b: 4, rel: 'le' }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'integers',
        title: 'Count the integers',
        question: S`How many integers satisfy $x^2 - 3x - 10 \lt 0$?`,
        answer: {
          kind: 'number', accept: [6], tolerance: 0, verify: () => Array.from({ length: 41 }, (_, i) => i - 20).filter(x => x * x - 3 * x - 10 < 0).length,
          feedback: {
            8: S`At $x = -2$ and $x = 5$ the value is $0$, which is not less than $0$.`,
            7: S`Check each end: neither $-2$ nor $5$ counts.`,
            2: S`Those are the two zeros. Count the integers between them.`,
            5: S`Count $0$ as well. It lies between the zeros.`
          }
        },
        hint: S`Factor into $(x - 5)(x + 2)$.`,
        reveal: S`The solution is $-2 \lt x \lt 5$, holding $-1, 0, 1, 2, 3, 4$.`
      },
      {
        type: 'counterexample', id: 'multiply-x',
        title: 'Never multiply blindly',
        claim: S`From $\dfrac1x \lt 1$ it follows that $x \gt 1$.`,
        question: 'Which number breaks the claim?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$x = -2$`, correct: true, feedback: S`$-\tfrac12 \lt 1$ is true, but $-2 \gt 1$ is false.` },
            { text: S`$x = 2$`, feedback: S`$\tfrac12 \lt 1$ and $2 \gt 1$ agree.` },
            { text: S`$x = \tfrac12$`, feedback: S`$\tfrac1x = 2$, which is not below $1$.` },
            { text: S`$x = 1$`, feedback: S`$\tfrac11 = 1$, which is not below $1$.` }
          ]
        },
        reveal: S`Every negative $x$ solves $\tfrac1x \lt 1$, so the true answer is $x \lt 0$ or $x \gt 1$.`,
        drops: S`The sign of $x$. Multiplying by $x$ keeps the direction of the inequality if $x \gt 0$ and reverses it if $x \lt 0$.`
      },
      {
        type: 'derive', id: 'move-first',
        title: 'Move, combine, test',
        body: S`Solve $x \lt \dfrac4x$. The chart shows where the steps lead.`,
        figure: { widget: 'algebra.sign-chart', params: { mode: 'quotient', a: -2, b: 2, c: 0, rel: 'lt' }, controls: [], readout: false, locked: true },
        steps: [
          { tex: S`x - \frac4x \lt 0`, why: S`Compare with zero. Do not multiply by $x$, because its sign is unknown.` },
          { ask: 'Combine into one fraction and factor the top.', tex: S`\frac{(x+2)(x-2)}{x} \lt 0`, why: S`$x - \tfrac4x = \tfrac{x^2 - 4}{x}$.` },
          { text: S`The sign can change only at $-2$, $0$ and $2$.`, why: S`The top is zero at $-2$ and $2$. The bottom is zero at $0$, where the quotient jumps.` },
          { ask: S`Test $-3$, $-1$, $1$ and $3$.`, tex: S`x \lt -2 \text{ or } 0 \lt x \lt 2`, why: S`The signs are $-$, $+$, $-$, $+$. Multiplying by $x$ would have given $-2 \lt x \lt 2$, which is wrong at $-1$ and at $-3$.` }
        ]
      },
      {
        type: 'define', id: 'method',
        title: 'The sign chart method',
        term: 'Sign chart',
        statement: S`To compare an expression with zero, mark every point where it is zero or undefined, then test one value in each interval.`,
        hypotheses: ['The expression is a product or quotient of polynomials.', 'One side of the inequality is zero.', 'Every zero of top and bottom is marked.']
      },
      {
        type: 'check', id: 'ends',
        title: 'Which ends count',
        question: S`The solution of $\dfrac{x-5}{x+1} \le 0$ runs from $-1$ to $5$. Choose the signs.`,
        answer: {
          kind: 'slots',
          template: S`$-1$ {0} $x$ {1} $5$`,
          tiles: [S`$\lt$`, S`$\le$`, S`$\gt$`, S`$\ge$`],
          solution: [S`$\lt$`, S`$\le$`],
          feedback: {
            '0:$\\le$': S`At $x = -1$ the bottom is zero, so the expression is undefined there.`,
            '1:$\\lt$': S`At $x = 5$ the value is $0$, and $0 \le 0$ is true.`,
            '0:$\\gt$': S`The number $-1$ sits below $x$, so use a less than sign.`,
            '1:$\\ge$': S`$x$ sits below $5$, so use a less than sign.`
          }
        },
        hint: 'Put each endpoint into the original expression.',
        reveal: S`The solution is $-1 \lt x \le 5$. A zero of the top may count, and a zero of the bottom never does.`
      },
      {
        type: 'check', id: 'test-point',
        title: 'Test a point in the plane',
        body: S`With two variables, a line plays the role of a zero: each side of it satisfies or fails the inequality as a whole. Three inequalities are drawn. The readout marks each one for your test point.`,
        figure: { widget: 'algebra.half-planes', params: { n: 3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'inside' }, prompt: 'Move the point until all three hold.' },
        hint: S`Look for the mark that fails, and cross that line.`,
        reveal: S`The points that pass all three tests form the region where the kept sides overlap. One test point tells you which side of a line to keep, just as it settles an interval on the number line.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Check the edges',
        tests: [
          { name: 'A squared factor', result: S`$(x-2)^2 \gt 0$ holds for every $x$ except $2$. The sign does not change there.` },
          { name: 'Negative limit', result: S`$|x| \lt -1$ has no solution, and $|x| \gt -1$ holds for every $x$.` },
          { name: 'Negative multiplier', result: S`Multiplying by a negative number reverses the inequality: $2 \lt 3$, but $-2 \gt -3$.` },
          { name: 'Safe multiplier', result: S`$x^2 + 1$ is positive for every real $x$, so multiplying by it never reverses the inequality.` }
        ]
      },
      {
        type: 'check', id: 'stopping',
        title: 'Can the car stop?',
        body: S`A rule of thumb for hard braking on a dry road: at $v$ km/h a car needs $0.3v + 0.005v^2$ meters to stop. Before a bend you can see $36$ m of road.`,
        question: 'What is the highest speed that lets you stop within 36 m?',
        answer: { kind: 'estimate', min: 0, max: 120, step: 1, value: 60, tolerance: 4, unit: 'km/h', verify: () => (-0.3 + Math.sqrt(0.3 ** 2 + 4 * 0.005 * 36)) / (2 * 0.005) },
        hint: S`Move everything to one side and multiply by $200$. Then factor $v^2 + 60v - 7200$.`,
        reveal: S`Multiplying by the positive number $200$ gives $v^2 + 60v - 7200 \le 0$, or $(v - 60)(v + 120) \le 0$. So $-120 \le v \le 60$. A speed is not negative here, which leaves $0 \le v \le 60$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read absolute value as a distance and solve both directions.',
          'Build a sign chart from the zeros of factors.',
          'Move everything to one side before touching a denominator.'
        ]
      }
    ]
  });
})();
