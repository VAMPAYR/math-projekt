/* Card lessons for the module "algebra-advanced". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('algebra-advanced', topicId, spec);

  register('polynomials-factoring', {
    objective: S`Connect factors with zeros, and use that link to split a polynomial into pieces.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'rectangle',
        title: 'Make one rectangle',
        body: S`These tiles are one $x$ by $x$ square, six strips and eight small units. Share the strips so that every tile fits into one rectangle.`,
        figure: { widget: 'algebra.tiles', params: { mode: 'factor', a: 1, b: 5, c: 8 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'rectangle' }, prompt: 'Share the strips so the tiles form one rectangle.' },
        reveal: S`The rectangle has sides $x + 2$ and $x + 4$. So $x^2 + 6x + 8 = (x+2)(x+4)$. Finding the sides is called <strong>factoring</strong>.`
      },
      {
        type: 'predict', id: 'nine',
        title: 'One more unit',
        body: S`Keep the six strips and add one small unit, for nine in all.`,
        question: 'What shape can the tiles now fill?',
        figure: { widget: 'algebra.tiles', params: { mode: 'factor', a: 2, b: 4, c: 8 }, controls: [], readout: false },
        then: { set: { c: 9, a: 3, b: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'A square', correct: true, feedback: S`Three strips on each side leave a $3$ by $3$ corner.` },
            { text: 'The same rectangle, with a 2 by 4 corner', feedback: S`A $2$ by $4$ corner holds only $8$ units. One would be left over.` },
            { text: 'No rectangle at all', feedback: S`Nine units fill a $3$ by $3$ corner, and $3 + 3 = 6$ strips.` }
          ]
        },
        reveal: S`$x^2 + 6x + 9 = (x+3)^2$. It is a perfect square.`
      },
      {
        type: 'idea', id: 'sum-product',
        title: 'Sum and product',
        body: S`<p>For $(x+p)(x+q)$, expanding gives</p><p>$$x^2 + (p+q)x + pq.$$</p><p>So to factor $x^2 + bx + c$ you look for two numbers with <strong>sum</strong> $b$ and <strong>product</strong> $c$.</p>`
      },
      {
        type: 'check', id: 'pair',
        title: 'Find the pair',
        question: S`Complete the factoring of $x^2 + 9x + 20$.`,
        answer: {
          kind: 'slots',
          template: S`$(x + {0})(x + {1})$`,
          tiles: ['4', '5', '2', '10'],
          solution: ['4', '5'],
          also: [['5', '4']],
          feedback: {
            '0:2': S`$2$ and $10$ multiply to $20$ but add to $12$. The middle term needs $9$.`,
            '0:10': S`$10$ and $2$ multiply to $20$ but add to $12$.`,
            '1:10': S`Check the sum: it must be $9$.`,
            '1:2': S`Check the sum: it must be $9$.`
          }
        },
        hint: S`List pairs with product $20$, then add them.`,
        reveal: S`$4 + 5 = 9$ and $4 \cdot 5 = 20$, so $x^2 + 9x + 20 = (x+4)(x+5)$.`
      },
      {
        type: 'discover', id: 'touch',
        title: 'Touch without crossing',
        body: S`Each handle on the axis is a <strong>root</strong>, a value of $x$ where the curve is at height zero. Drag the roots.`,
        figure: { widget: 'functions.polynomial-roots', params: { n: 3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'touch' }, prompt: 'Make the curve touch the axis without crossing it.' },
        reveal: S`Two roots moved together. The factor appears twice, as in $(x - r)^2$, and a square never changes sign.`
      },
      {
        type: 'define', id: 'factor-theorem',
        title: 'The factor theorem',
        term: 'Factor theorem',
        statement: S`A number $c$ is a root of the polynomial $P$ exactly when $x - c$ divides $P(x)$ with no remainder.`,
        figure: { widget: 'functions.polynomial-roots', params: { n: 2, r1: -2, r2: 1 }, controls: [], readout: true, caption: 'Drag a root and watch its factor change.' },
        hypotheses: [S`$P$ is a polynomial.`, S`Coefficients and $c$ are real or complex numbers.`]
      },
      {
        type: 'derive', id: 'why',
        title: 'Why a root gives a factor',
        body: S`Divide $P(x)$ by $x - c$. Call the quotient $Q(x)$ and the remainder $r$.`,
        steps: [
          { tex: S`P(x) = (x - c)\,Q(x) + r`, why: S`Division leaves a remainder of degree below $1$, so $r$ is a constant.` },
          { ask: S`What happens if you set $x = c$?`, tex: S`P(c) = r`, why: S`The first term vanishes because $c - c = 0$.` },
          { tex: S`P(c) = 0 \iff r = 0`, why: S`The remainder is exactly the value at $c$.` },
          { text: S`So $x - c$ is a factor exactly when $c$ is a root.`, why: S`A zero remainder means exact division.` }
        ]
      },
      {
        type: 'check', id: 'solve-k',
        title: 'Force a factor',
        body: S`$P(x) = 2x^3 - 3x + k$.`,
        question: S`Which $k$ makes $x + 2$ a factor?`,
        answer: {
          kind: 'number', accept: [10], tolerance: 0, verify: () => -(2 * (-2) ** 3 - 3 * (-2)),
          feedback: {
            '-10': S`That makes $x - 2$ a factor. For $x + 2$, put in $x = -2$.`,
            22: S`Watch the sign of $-3x$ at $x = -2$: it gives $+6$.`,
            '-22': S`At $x = -2$, $-3x$ is $+6$, and the sum is $-10 + k$.`
          }
        },
        hint: S`At which $x$ is $x + 2$ equal to zero?`,
        reveal: S`$P(-2) = -16 + 6 + k = 0$, so $k = 10$.`
      },
      {
        type: 'check', id: 'cubic',
        title: 'Take apart a cubic',
        question: S`Order the steps that factor $x^3 - 4x^2 + x + 6$.`,
        answer: {
          kind: 'order',
          items: [
            S`List the divisors of $6$, positive and negative, as candidate roots.`,
            S`Test $x = -1$ and get zero.`,
            S`Divide by $x + 1$, leaving $x^2 - 5x + 6$.`,
            S`Factor the quadratic into $(x-2)(x-3)$.`
          ],
          feedback: {
            0: S`Start with candidates you can test. Whole roots must divide $6$.`,
            1: S`Find a root before you divide.`,
            2: S`Divide out the root you found.`
          }
        },
        reveal: S`The result is $(x+1)(x-2)(x-3)$. Each root found lowers the degree by one.`
      },
      {
        type: 'counterexample', id: 'over-integers',
        title: 'Not always factorable',
        claim: S`Every quadratic with whole coefficients factors using whole numbers.`,
        question: 'Which quadratic breaks the claim?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$x^2 - 2$`, correct: true, feedback: S`Its roots are $\pm\sqrt{2}$, which are not even fractions.` },
            { text: S`$x^2 - 9$`, feedback: S`$x^2 - 9 = (x-3)(x+3)$.` },
            { text: S`$x^2 + 5x + 6$`, feedback: S`It factors as $(x+2)(x+3)$.` },
            { text: S`$x^2 - 2x + 1$`, feedback: S`It is the square $(x-1)^2$.` }
          ]
        },
        reveal: S`Over the real numbers $x^2 - 2 = (x - \sqrt2)(x + \sqrt2)$. Whether something factors depends on the numbers you allow.`,
        drops: S`The claim must name the numbers you allow. $x^2 - 2$ splits over the real numbers and does not split over the whole numbers.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Count the roots',
        figure: { widget: 'functions.polynomial-roots', params: { n: 3 }, controls: ['n'], readout: false },
        tests: [
          { name: 'Degree', result: S`A nonzero polynomial of degree $n$ has at most $n$ distinct roots.` },
          { name: 'No real roots', result: S`$x^2 + 1$ never reaches zero for real $x$. Its roots are $\pm i$.` },
          { name: 'Ends', result: S`With real coefficients and odd degree, the ends point opposite ways, so the curve meets the axis at least once.` }
        ]
      },
      {
        type: 'check', id: 'box',
        title: 'Fold a tray',
        body: S`Cut a square of side $x$ from each corner of a $10$ by $8$ sheet, and fold up the sides. The volume is $V(x) = x(10-2x)(8-2x)$.`,
        question: S`At which $x$ is $V(x) = 0$? Pick every one.`,
        answer: {
          kind: 'multi',
          keepOrder: true,
          options: [
            { text: S`$x = 0$`, correct: true, feedback: S`No cut means no height.` },
            { text: S`$x = 4$`, correct: true, feedback: S`$8 - 2 \cdot 4 = 0$: the width is used up.` },
            { text: S`$x = 5$`, correct: true, feedback: S`$10 - 2 \cdot 5 = 0$. The formula has this root, though a tray cannot exist there.` },
            { text: S`$x = 8$`, feedback: S`Set each factor to zero: $8 - 2x = 0$ gives $x = 4$, not $8$.` },
            { text: S`$x = 10$`, feedback: S`Set $10 - 2x = 0$: that gives $x = 5$.` }
          ]
        },
        hint: 'A product is zero when one factor is zero.',
        reveal: S`The factored form shows the roots at once. Only $0 < x < 4$ makes a real tray.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Factor a trinomial by finding a sum and a product.',
          S`Test a root and divide out $x - c$.`,
          'Read the zeros of a factored polynomial, and check which ones make sense.'
        ]
      }
    ]
  });

  register('quadratic-equations', {
    objective: S`Find where a parabola meets the axis, and say how many answers to expect.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'one-root',
        title: 'Rest on the axis',
        body: S`Drag the vertex, the lowest point of the curve, until it just touches the $x$-axis.`,
        figure: { widget: 'algebra.parabola', params: { a: 1, h: 1, k: -4 }, readout: false },
        answer: { kind: 'manipulate', goal: { named: 'one-root' }, prompt: 'Move the vertex so the curve touches the axis once.' },
        reveal: S`When the vertex sits on the axis, the two crossing points have merged into one.`
      },
      {
        type: 'predict', id: 'lift',
        title: 'Lift it higher',
        body: S`Next the vertex rises above the axis. The curve still opens upward.`,
        question: 'How many real solutions will $y = 0$ have?',
        figure: { widget: 'algebra.parabola', params: { a: 1, h: 1, k: 0 }, controls: [], readout: false, locked: true },
        then: { set: { k: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'None', correct: true, feedback: S`The whole curve stays above the axis.` },
            { text: 'One', feedback: S`One solution needs the vertex on the axis.` },
            { text: 'Two', feedback: S`Two solutions need the curve to dip below the axis.` }
          ]
        },
        reveal: S`With no point at height zero, the equation has no real solution. It has two complex ones.`
      },
      {
        type: 'idea', id: 'vertex-form',
        title: 'Vertex form',
        body: S`<p>$y = a(x - h)^2 + k$ shows the vertex $(h, k)$. Solving $y = 0$ means</p><p>$$(x-h)^2 = -\frac{k}{a}.$$</p><p>A square cannot be negative, so real roots need $-k/a \ge 0$.</p>`
      },
      {
        type: 'check', id: 'down',
        title: 'Build from roots',
        body: S`Drag the handles until the curve opens downward and crosses the $x$-axis at $-1$ and $3$.`,
        figure: { widget: 'algebra.parabola', params: { a: 1, h: 0, k: -1 }, readout: true },
        answer: { kind: 'manipulate', goal: { named: 'opens-down' }, prompt: S`Open downward with roots $-1$ and $3$.` },
        hint: 'The vertex lies midway between the roots.',
        reveal: S`The vertex is at $x = 1$, midway between the roots, and $a$ is negative.`
      },
      {
        type: 'check', id: 'square',
        title: 'Complete the square',
        body: S`The tiles show $x^2 + 8x + 3$: one square, eight strips and three units. Share the strips evenly. How many units are missing from the corner?`,
        figure: { widget: 'algebra.tiles', params: { mode: 'factor', a: 3, b: 5, c: 3 }, controls: [], readout: false },
        question: S`Rewrite $x^2 + 8x + 3$ in vertex form.`,
        answer: {
          kind: 'slots',
          template: S`$(x + {0})^2 - {1}$`,
          tiles: ['4', '8', '13', '19'],
          solution: ['4', '13'],
          feedback: {
            '0:8': S`Half of the middle coefficient goes inside: $(x+8)^2$ would give $16x$.`,
            '1:19': S`$(x+4)^2 = x^2 + 8x + 16$. To reach $+3$ you subtract $13$, not $19$.`
          }
        },
        hint: S`Expand $(x+4)^2$ first.`,
        reveal: S`$(x+4)^2 = x^2 + 8x + 16$, and $16 - 13 = 3$.`
      },
      {
        type: 'derive', id: 'formula',
        title: 'Derive the formula',
        body: S`Solve $ax^2 + bx + c = 0$ with $a \ne 0$.`,
        steps: [
          { tex: S`x^2 + \tfrac{b}{a}x = -\tfrac{c}{a}`, why: S`Divide by $a$, which is not zero.` },
          { ask: 'What must be added to make a square?', tex: S`\left(x + \tfrac{b}{2a}\right)^2 = \tfrac{b^2 - 4ac}{4a^2}`, why: S`Add $\left(\tfrac{b}{2a}\right)^2$ to both sides.` },
          { tex: S`x + \tfrac{b}{2a} = \pm \frac{\sqrt{b^2 - 4ac}}{2a}`, why: S`Take both square roots. The sign $\pm$ also covers a negative $a$. The root is real only when $b^2 - 4ac \ge 0$.` },
          { tex: S`x = \frac{-b \pm \sqrt{b^2-4ac}}{2a}`, why: S`Subtract $\tfrac{b}{2a}$.` }
        ]
      },
      {
        type: 'define', id: 'quadratic',
        title: 'Quadratic formula',
        term: 'Quadratic formula',
        symbol: S`$x = \dfrac{-b \pm \sqrt{\Delta}}{2a}$`,
        statement: S`The solutions of $ax^2 + bx + c = 0$ are given by the formula, where $\Delta = b^2 - 4ac$ is the <strong>discriminant</strong>. Its sign tells how many real solutions there are.`,
        hypotheses: [S`$a \ne 0$.`, S`$a$, $b$, $c$ are real numbers.`]
      },
      {
        type: 'idea', id: 'sign',
        title: 'See the sign change',
        body: S`Drag the vertex up through the axis and watch the discriminant. It is positive while the curve crosses twice, zero when the curve touches, and negative when the curve misses the axis.`,
        figure: { widget: 'algebra.parabola', params: { a: 1, h: 1, k: -4 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'count',
        title: 'Count before solving',
        question: 'Which equations have two different real solutions? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$x^2 - 3x + 1 = 0$`, correct: true, feedback: S`$\Delta = 9 - 4 = 5 > 0$.` },
            { text: S`$2x^2 + x - 6 = 0$`, correct: true, feedback: S`$\Delta = 1 + 48 = 49 > 0$.` },
            { text: S`$x^2 - 6x + 9 = 0$`, feedback: S`$\Delta = 36 - 36 = 0$: one repeated solution.` },
            { text: S`$x^2 + x + 5 = 0$`, feedback: S`$\Delta = 1 - 20 = -19 < 0$: no real solutions.` }
          ]
        },
        hint: S`Compute $b^2 - 4ac$ and look only at its sign.`,
        reveal: S`A positive $\Delta$ gives two real roots, zero gives one, negative gives none.`
      },
      {
        type: 'counterexample', id: 'not-zero',
        title: 'Zero is special',
        claim: S`From $(x-2)(x-3) = 2$ it follows that $x - 2 = 2$ or $x - 3 = 2$.`,
        body: S`The guesses are $x = 4$ and $x = 5$. Check them, then solve properly.`,
        question: 'What is the larger true solution?',
        answer: {
          kind: 'number', accept: [4], tolerance: 0, verify: () => (5 + Math.sqrt(25 - 16)) / 2,
          feedback: {
            5: S`At $x = 5$ the product is $3 \cdot 2 = 6$, not $2$.`,
            1: S`$x = 1$ does work, but it is the smaller solution.`,
            3: S`At $x = 3$ the product is $0$.`
          }
        },
        reveal: S`Expand: $x^2 - 5x + 4 = 0 = (x-1)(x-4)$. The roots are $1$ and $4$. The false rule found $4$ by luck and missed $1$.`,
        drops: S`Only a product equal to <em>zero</em> forces a factor to be zero.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push it to the edge',
        tests: [
          { name: S`$a$ near zero`, result: S`When $b \ne 0$, the curve flattens into a line, and one root runs off far away.` },
          { name: 'Sum of roots', result: S`The roots add to $-b/a$ and multiply to $c/a$.` },
          { name: 'Domain', result: S`In a model, keep only roots that make sense, such as positive times.` }
        ]
      },
      {
        type: 'check', id: 'ball',
        title: 'When does it land?',
        body: S`A ball is thrown from a height of $1$ m. Without air drag, $h = 1 + 14t - 5t^2$ meters after $t$ seconds.`,
        question: 'About when does it hit the ground?',
        answer: { kind: 'estimate', min: 0, max: 6, step: 0.1, value: 2.9, tolerance: 0.2, unit: 's', verify: () => (14 + Math.sqrt(196 + 20)) / 10 },
        reveal: S`Solving $5t^2 - 14t - 1 = 0$ gives $t \approx 2.87$ or $t \approx -0.07$. Only the positive time is after the throw.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read the vertex and roots from the picture and the formulas.',
          'Use the discriminant to count real solutions before solving.',
          'Factor only after moving everything to one side.'
        ]
      }
    ]
  });

  register('exponents-logarithms', {
    objective: S`Use exponent rules, and read a logarithm as the exponent that answers a question.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'fold',
        title: 'Fold a sheet',
        body: S`Start with one layer. Fold the sheet until the stack is $8$ layers high.`,
        figure: { widget: 'numbers.doubling', params: { n: 0, mode: 'fold' }, controls: ['fold'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'eight' }, prompt: 'Fold until the stack is 8 high.' },
        reveal: S`Three folds give $2 \cdot 2 \cdot 2 = 2^3 = 8$. The exponent counts the folds.`
      },
      {
        type: 'predict', id: 'unfold',
        title: 'Unfold past the start',
        body: S`Unfolding halves the height. You start at one layer, $2^0$, and unfold twice.`,
        question: S`What is $2^{-2}$?`,
        figure: { widget: 'numbers.doubling', params: { n: 0, mode: 'fold' }, controls: [], readout: true },
        then: { set: { n: -2 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\tfrac14$`, correct: true, feedback: S`Each unfold halves: $1 \to \tfrac12 \to \tfrac14$.` },
            { text: S`$-4$`, feedback: S`A negative exponent halves again and again. It never makes the height negative.` },
            { text: S`$0$`, feedback: S`Halving a positive number never reaches zero.` }
          ]
        },
        reveal: S`$2^{-2} = 1/2^2 = \tfrac14$. A negative exponent means divide.`
      },
      {
        type: 'idea', id: 'rules',
        title: 'Rules from counting',
        body: S`<p>Folding $m$ times then $n$ times folds $m+n$ times:</p><p>$$b^m b^n = b^{m+n}.$$</p><p>For $b > 0$, keep this rule for every exponent. Then $b^0 = 1$ and $b^{-n} = 1/b^n$. Also $b^{1/2} \cdot b^{1/2} = b$, so $b^{1/2} = \sqrt{b}$.</p>`
      },
      {
        type: 'check', id: 'half',
        title: 'Find the input',
        body: S`The curve is $y = 4^x$. Drag the blue point along it until the height is $2$.`,
        figure: { widget: 'functions.exp-log', params: { b: 4, x: 1, mode: 'inverse', partner: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'height-two' }, prompt: 'Find the input where the height is 2.' },
        hint: S`Which power of $4$ is a square root?`,
        reveal: S`$x = \tfrac12$, since $4^{1/2} = \sqrt4 = 2$. The next card writes this as $\log_4 2 = \tfrac12$.`
      },
      {
        type: 'define', id: 'log',
        title: 'Logarithm',
        term: 'Logarithm',
        symbol: S`$\log_b y = x \iff b^x = y$`,
        statement: S`The logarithm of $y$ to base $b$ is the exponent $x$ that turns $b$ into $y$. The graphs of $b^x$ and $\log_b x$ are mirror images in the line $y = x$.`,
        figure: { widget: 'functions.exp-log', params: { b: 2, x: 1.5, mode: 'inverse' }, controls: [], readout: true },
        hypotheses: [S`$b > 0$ and $b \ne 1$.`, S`$y > 0$.`]
      },
      {
        type: 'check', id: 'product',
        title: 'Split a product',
        question: S`Complete the count of doublings in $8 \cdot 4$.`,
        answer: {
          kind: 'slots',
          template: S`$\log_2(8 \cdot 4) = {0} + {1}$`,
          tiles: ['3', '2', '8', '4'],
          solution: ['3', '2'],
          also: [['2', '3']],
          feedback: {
            '0:8': S`$8$ is the number. Its logarithm counts the doublings to reach it.`,
            '0:4': S`$4$ is a number to split. Its logarithm counts the doublings from $1$ to $4$.`,
            '1:8': S`$8$ is a number to split. Its logarithm counts the doublings from $1$ to $8$.`,
            '1:4': S`$4$ is the number. Its logarithm is the number of doublings.`
          }
        },
        reveal: S`$8 = 2^3$ and $4 = 2^2$, so $\log_2 32 = 3 + 2 = 5$.`
      },
      {
        type: 'derive', id: 'log-law',
        title: 'Why logs add',
        body: S`Let $u, v > 0$.`,
        steps: [
          { tex: S`m = \log_b u,\quad n = \log_b v`, why: S`Name the two exponents.` },
          { ask: S`Write $u$ and $v$ as powers.`, tex: S`u = b^m,\quad v = b^n`, why: S`That is what a logarithm means.` },
          { tex: S`uv = b^{m+n}`, why: S`Exponents add under multiplication.` },
          { tex: S`\log_b(uv) = m + n`, why: S`Read the exponent of $uv$.` }
        ]
      },
      {
        type: 'check', id: 'equal-ratios',
        title: 'Equal ratios, equal steps',
        body: S`Each value is the last one times a fixed factor. On the <strong>logarithmic</strong> axis, each power of $10$ takes equal height.`,
        figure: { widget: 'functions.log-scale', params: { kind: 'multiply', ratio: 1.5 }, controls: ['ratio'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'tenfold' }, prompt: 'Make two steps multiply the value by 10.' },
        hint: S`You need a number that gives $10$ when you multiply it by itself.`,
        reveal: S`The factor is $\sqrt{10} = 10^{1/2} \approx 3.16$. Its logarithm is $0.5$, so each step climbs half a power of ten. Multiplying values adds logarithms, and the points form a straight line.`
      },
      {
        type: 'counterexample', id: 'sum',
        title: 'Sums do not split',
        claim: S`$\log_2(u + v) = \log_2 u + \log_2 v$.`,
        body: S`Try $u = v = 4$.`,
        question: S`What is the left side, $\log_2(4 + 4)$?`,
        answer: {
          kind: 'number', accept: [3], tolerance: 0, verify: () => Math.log2(4 + 4),
          feedback: {
            4: S`That is $\log_2 4 + \log_2 4$, the right side. Add inside first: $4 + 4 = 8$.`,
            8: S`$8$ is the number inside. Ask which power of $2$ it is.`
          }
        },
        reveal: S`The left is $3$ and the right is $4$. The claim fails.`,
        drops: S`The law needs a product inside the logarithm. A sum has no such rule, even though the pair $u = v = 2$ happens to agree.`
      },
      {
        type: 'check', id: 'natural',
        title: 'The natural base',
        body: S`Tune the base until the slope of $b^x$ equals its height.`,
        figure: { widget: 'functions.exp-log', params: { b: 2, x: 0.8, mode: 'slope' }, controls: ['b'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'natural-base' }, prompt: 'Make the slope equal the height.' },
        reveal: S`The base is $e \approx 2.718$. The slope of $e^x$ equals its height at every point. The logarithm to base $e$ is written $\ln$.`
      },
      {
        type: 'check', id: 'solve',
        title: 'Undo the power',
        question: S`Order the steps that solve $3 \cdot 2^x = 48$.`,
        answer: {
          kind: 'order',
          items: [
            S`Divide both sides by $3$.`,
            S`The equation reads $2^x = 16$.`,
            S`Take $\log_2$ of both sides.`,
            S`Conclude $x = 4$.`
          ],
          feedback: {
            0: S`Free the power first. The $3$ is multiplied outside it.`,
            1: S`Write the simplified equation before you take a logarithm.`,
            2: S`The logarithm is what brings $x$ down.`
          }
        },
        reveal: S`Check: $3 \cdot 2^4 = 48$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push it to the edge',
        tests: [
          { name: 'Base one', result: S`$1^x$ is always $1$, so it has no inverse.` },
          { name: 'Domain', result: S`$\log_b y$ needs $y > 0$. No power of a positive base is zero or negative.` },
          { name: 'Squares', result: S`$\log(x^2) = 2 \log |x|$ for $x \ne 0$.` }
        ]
      },
      {
        type: 'check', id: 'doubling',
        title: 'Time to double',
        body: S`Money grows by $6$ percent each year, with a rate assumed to stay fixed.`,
        question: 'About how many years until it doubles?',
        answer: { kind: 'estimate', min: 0, max: 30, step: 0.5, value: 12, tolerance: 1, unit: 'years', verify: () => Math.log(2) / Math.log(1.06) },
        hint: S`Solve $1.06^t = 2$.`,
        reveal: S`$t = \ln 2 / \ln 1.06 \approx 11.9$ years.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read a zero exponent as one layer, and a negative exponent as repeated halving.',
          'Say what a logarithm asks: which exponent gives this number.',
          'Split the logarithm of a product, and never of a sum.'
        ]
      }
    ]
  });
})();
