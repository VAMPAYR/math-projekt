/* Card lessons for the module "beginning-algebra". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('beginning-algebra', topicId, spec);

  register('variables-expressions', {
    objective: 'Read an expression as a recipe, evaluate it in the right order, and rewrite it without changing its value.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'machine',
        title: 'Find the rule',
        body: S`Press numbers to send them into the machine. In the rules below, $x$ is the number you send in, and $2x$ means $2$ times $x$.`,
        figure: { widget: 'algebra.function-machine', params: { rule: 'linear', guess: 'none' }, controls: ['guess'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'found' }, prompt: S`Test at least three inputs, then pick the rule.` },
        hint: S`What comes out for $0$? How much does the result grow when the input grows by $1$?`,
        reveal: S`The rule is $2x + 1$: double the input, then add $1$. The letter $x$ holds the place of whichever number you send in. One short line describes every run of the machine.`
      },
      {
        type: 'predict', id: 'order-guess',
        title: 'One line, one value',
        body: S`Two people read $2 + 3 \times 4^2$. They must get the same number, or the notation is useless.`,
        question: S`What value do you expect?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$50$`, correct: true, feedback: S`Square $4$ to get $16$, multiply by $3$ to get $48$, then add $2$.` },
            { text: S`$80$`, feedback: S`That adds $2 + 3$ first. Multiplication comes before addition unless parentheses say otherwise.` },
            { text: S`$146$`, feedback: S`That squares $3 \times 4$. The exponent sits on the $4$ alone.` },
            { text: S`$196$`, feedback: S`That works out $2 + 3 \times 4 = 14$ first and then squares all of it. The exponent belongs to $4$ only.` }
          ]
        },
        reveal: S`Powers first, then multiplication, then addition: $2 + 3 \cdot 16 = 50$.`
      },
      {
        type: 'idea', id: 'order-rule',
        title: 'The order of operations',
        body: S`<p>An <strong>expression</strong> is a recipe made of numbers, letters and operations. Everyone follows it in the same order:</p><ol><li>inside parentheses;</li><li>exponents;</li><li>multiplication and division, left to right;</li><li>addition and subtraction, left to right.</li></ol>`
      },
      {
        type: 'check', id: 'order-steps',
        title: 'Follow the recipe',
        question: S`Evaluate $20 - 2(7 - 4)^2$. Put the steps in order.`,
        answer: {
          kind: 'order',
          items: [
            S`Work inside the parentheses: $7 - 4 = 3$.`,
            'Apply the exponent: ${3^2 = 9}$.',
            S`Multiply: $2 \cdot 9 = 18$.`,
            S`Subtract: $20 - 18 = 2$.`
          ],
          feedback: {
            0: S`Parentheses come first. The exponent needs the number they produce.`,
            1: S`The exponent sits on the parentheses, so it acts before the $2$ multiplies.`,
            2: S`Do not subtract $2$ from $20$. The $2$ belongs to the square by multiplication.`
          }
        },
        reveal: S`The result is $2$. Each step used only the number the earlier step made.`
      },
      {
        type: 'check', id: 'negative-input',
        title: 'Put in a negative',
        body: S`Replace every $x$ with the number, in parentheses.`,
        question: S`What is $3x^2 - 2x$ when $x = -4$?`,
        answer: {
          kind: 'number', accept: [56], verify: () => 3 * (-4) ** 2 - 2 * (-4),
          feedback: {
            '-40': S`That squares only the $4$. With parentheses, $(-4)^2 = 16$.`,
            '40': S`Subtracting $2x$ means subtracting $2 \cdot (-4) = -8$, which adds $8$.`,
            '152': S`Square $x$ before you multiply by $3$.`
          }
        },
        hint: S`Write $3(-4)^2 - 2(-4)$.`,
        reveal: S`$3 \cdot 16 - (-8) = 48 + 8 = 56$. The parentheses keep the sign with the number.`
      },
      {
        type: 'discover', id: 'strips',
        title: 'Widen a square',
        body: S`The blue square is $x$ by $x$. Each green strip is $x$ tall and $1$ wide. Drag the green knob at the right edge until the rectangle is $x + 4$ wide.`,
        figure: { widget: 'algebra.tiles', params: { mode: 'expand', a: 1, b: 0, x: 4 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { all: [{ state: 'a', is: 4 }, { state: 'b', is: 0 }] }, prompt: S`Add strips on the right until there are $4$.` },
        reveal: S`One rectangle, two descriptions: height $x$ times width $x + 4$, or one square and four strips. So $x(x + 4) = x^2 + 4x$ for any length $x$.`
      },
      {
        type: 'define', id: 'distributive',
        title: 'Multiply over a sum',
        term: 'Distributive law',
        symbol: S`$a(b + c) = ab + ac$`,
        figure: { widget: 'numbers.area-product', params: { mode: 'whole', a: 12, b: 5, splitA: 7, splitB: 5 }, controls: [], readout: false, locked: true, caption: S`$5(7 + 5) = 5 \cdot 7 + 5 \cdot 5$, which is $35 + 25 = 60$.` },
        statement: S`A factor in front of a sum multiplies every term. Read backwards, the law pulls a shared factor out. <strong>Like terms</strong> have the same letters with the same exponents, so they add: $5x + 3x = 8x$.`,
        hypotheses: [S`$a$, $b$ and $c$ are any real numbers.`]
      },
      {
        type: 'check', id: 'simplify-slots',
        title: 'Tidy an expression',
        question: 'Complete the simplification of ${4(x + 3) + 2x}$.',
        answer: {
          kind: 'slots',
          template: S`$4(x + 3) + 2x = {0}x + {1}$`,
          tiles: ['6', '12', '4', '3', '14'],
          solution: ['6', '12'],
          feedback: {
            '1:3': S`The $4$ multiplies the $3$ as well as the $x$.`,
            '1:14': S`The $2$ in $2x$ counts copies of $x$. It joins the $4x$, and the $12$ stays alone.`,
            '0:4': S`The loose $2x$ joins the $4x$.`,
            '0:14': S`$2x$ and $12$ are not like terms, so they stay apart.`
          }
        },
        reveal: S`$4x + 12 + 2x = 6x + 12$. The $x$ terms combine, and the plain number stands alone.`
      },
      {
        type: 'counterexample', id: 'cancel',
        title: 'Find the slip',
        claim: S`$\dfrac{x + 6}{3} = x + 2$ for every number $x$.`,
        question: S`Test $x = 3$. What is the left side?`,
        answer: {
          kind: 'number', accept: [3], verify: () => (3 + 6) / 3,
          feedback: { '5': S`That is the right side, $3 + 2$. Compute $\dfrac{3 + 6}{3}$.` }
        },
        reveal: S`The left side is $3$ and the right side is $5$. One failing value sinks a claim about every number.`,
        drops: S`The divisor must divide every term. The correct rewrite is $\dfrac{x}{3} + 2$.`
      },
      {
        type: 'derive', id: 'minus-sign',
        title: 'A minus in front',
        body: S`See why $-(x - 5)$ becomes $-x + 5$.`,
        steps: [
          { tex: S`-(x - 5) = (-1)(x - 5)`, why: S`A leading minus means multiply by $-1$.` },
          { tex: S`= (-1) \cdot x + (-1) \cdot (-5)`, why: S`Distribute the $-1$ to both terms.`, ask: S`Which two products appear?` },
          { tex: S`= -x + 5`, why: S`Both signs inside the parentheses flip.` }
        ]
      },
      {
        type: 'check', id: 'like-terms',
        title: 'Which terms combine?',
        question: S`Pick every pair of like terms.`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$5x$ and $-2x$`, correct: true, feedback: S`Same letter, same exponent: together they make $3x$.` },
            { text: S`$4ab$ and $ba$`, correct: true, feedback: S`Order of factors does not matter, so both are multiples of $ab$.` },
            { text: S`$3x^2$ and $3x$`, feedback: S`The exponents differ. At $x = 10$ these are $300$ and $30$, two kinds of amount.` },
            { text: S`$7$ and $7x$`, feedback: S`One term has no $x$. It does not change when $x$ changes.` }
          ]
        },
        reveal: S`Like terms count the same thing, so their counts add. Different powers count different things, such as lengths and areas.`
      },
      {
        type: 'check', id: 'gym',
        title: 'Write it for a real price',
        body: S`A pool charges $25$ USD to join and $18$ USD each month. Two friends both join for $m$ months.`,
        question: S`Which expression gives their total in USD?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$2(25 + 18m)$`, correct: true, feedback: S`Each friend pays $25 + 18m$, and there are two. Expanded, it is $50 + 36m$.` },
            { text: S`$2 \cdot 25 + 18m$`, feedback: S`Only the joining fee was doubled. Each friend also pays every month.` },
            { text: S`$(25 + 18)\,2m$`, feedback: S`That charges the joining fee again every month.` },
            { text: S`$25 + 36m$`, feedback: S`The monthly part is doubled, but the second friend still has to join.` }
          ]
        },
        reveal: S`At $m = 3$ each pays $25 + 54 = 79$, so both pay $158$, and $2(25 + 18 \cdot 3) = 158$.`
      },
      {
        type: 'recap', id: 'recap',
        title: 'What you can do now',
        points: [
          'Read a letter as a place for a number, and an expression as a recipe.',
          'Evaluate in the standard order, keeping negative inputs in parentheses.',
          'Distribute a factor, then add only like terms, and test a doubtful rewrite with one value.'
        ]
      }
    ]
  });

  register('linear-equations-one-var', {
    objective: 'Solve a linear equation by doing the same thing to both sides, and say how many solutions it has.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'free-the-box',
        title: 'Free one box',
        body: S`Each blue box hides the same number. Change both pans together until one box stands alone.`,
        figure: { widget: 'algebra.balance', params: { la: 3, lb: 2, ra: 1, rb: 8, x: 3 }, controls: ['minus-one', 'plus-one', 'minus-x', 'divide'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'solved' }, prompt: S`Get one $x$ box alone on one side, with the scale level.` },
        reveal: S`You turned $3x + 2 = x + 8$ into $x = 3$. The scale stayed level because you did the same thing to both pans every time.`
      },
      {
        type: 'predict', id: 'one-side',
        title: 'Touch only one pan',
        body: S`The scale shows $x + 4 = 9$, and it is level. Someone removes one weight from the left pan and leaves the right alone.`,
        question: S`What happens?`,
        figure: { widget: 'algebra.balance', params: { la: 1, lb: 4, ra: 0, rb: 9, x: 5 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'The right side becomes heavier', correct: true, feedback: S`The box hides $5$. The left now holds $5 + 3 = 8$, and the right still holds $9$.` },
            { text: 'The scale stays level', feedback: S`The left lost a weight and the right did not, so the two totals differ.` },
            { text: 'The left side becomes heavier', feedback: S`Removing a weight makes that pan lighter.` }
          ]
        },
        then: { set: { lb: 3 }, animate: true },
        reveal: S`Equality survives a change only when both sides get the same change.`
      },
      {
        type: 'idea', id: 'same-both',
        title: 'Keep the balance',
        body: S`<p>An <strong>equation</strong> says two expressions have equal value. A <strong>solution</strong> is a number that makes it true.</p><p>Add or subtract the same amount on both sides, or multiply or divide both by the same nonzero number. The solutions stay exactly the same.</p>`
      },
      {
        type: 'check', id: 'order-solve',
        title: 'Plan the moves',
        question: S`Put the steps for $5x - 7 = 2x + 8$ in order.`,
        answer: {
          kind: 'order',
          items: [
            'Subtract $2x$ from both sides: ${3x - 7 = 8}$.',
            'Add $7$ to both sides: ${3x = 15}$.',
            S`Divide both sides by $3$: $x = 5$.`,
            S`Check: $5 \cdot 5 - 7 = 18$ and $2 \cdot 5 + 8 = 18$.`
          ],
          feedback: {
            0: S`Gather the $x$ terms on one side first.`,
            1: S`Remove the $-7$ before you divide, or every term gets divided.`,
            2: S`Divide both sides by $3$ to isolate $x$ before checking the solution.`
          }
        },
        reveal: S`Each step undoes one operation. The check returns to the original equation, where a slip would show.`
      },
      {
        type: 'discover', id: 'balloons',
        title: 'Weights that lift',
        body: S`A balloon marked $-1$ lifts its pan by one unit. Three of them sit beside two boxes.`,
        figure: { widget: 'algebra.balance', params: { la: 2, lb: -3, ra: 0, rb: 5, x: 4 }, controls: ['plus-one', 'minus-one', 'divide'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'solved' }, prompt: S`Find $x$ in $2x - 3 = 5$.` },
        hint: S`Cancel the balloons by adding weights to both pans.`,
        reveal: S`Adding $3$ to both sides removes the $-3$ and gives $2x = 8$. Sharing each pan into two equal parts gives $x = 4$.`
      },
      {
        type: 'check', id: 'parentheses',
        title: 'Open the parentheses',
        question: S`Solve $4(x - 2) = x + 13$. What is $x$?`,
        answer: {
          kind: 'number', accept: [7], verify: () => (13 + 8) / (4 - 1),
          feedback: {
            '5': S`The $4$ multiplies the $-2$ too: the left side is $4x - 8$.`,
            '-7': S`The size is right. If you reached $-3x = -21$, a negative divided by a negative is positive.`,
            '5/3': S`Add $8$ to both sides. Subtracting it on the right gives $3x = 5$.`
          }
        },
        hint: S`Distribute first.`,
        reveal: S`$4x - 8 = x + 13$, so $3x = 21$ and $x = 7$. Check: $4 \cdot 5 = 20$ and $7 + 13 = 20$.`
      },
      {
        type: 'check', id: 'fractions',
        title: 'Clear the fractions',
        question: S`Solve $\tfrac{x}{2} + \tfrac{x}{5} = 14$. First multiply both sides by $10$.`,
        answer: {
          kind: 'slots',
          template: '$10(x/2 + x/5) = 10 \\cdot 14$ becomes ${0}x + {1}x = {2}$.',
          tiles: ['5', '2', '140', '14', '10'],
          solution: ['5', '2', '140'],
          also: [['2', '5', '140']],
          feedback: {
            '2:14': S`Multiply the right side by $10$ as well.`,
            '0:10': S`Ten halves of $x$ make $5x$.`,
            '1:10': S`Ten fifths of $x$ make $2x$.`
          }
        },
        reveal: S`$7x = 140$ gives $x = 20$. Multiplying by $10$ is reversible, so no solution appears or disappears.`
      },
      {
        type: 'define', id: 'linear',
        title: 'Linear equation',
        term: 'Linear equation in one variable',
        symbol: S`$ax + b = 0$`,
        statement: S`An equation that can be rewritten as $ax + b = 0$. It has exactly one solution, $x = -\dfrac{b}{a}$.`,
        hypotheses: [S`$a$ and $b$ are fixed real numbers.`, S`The coefficient $a$ is not zero.`, S`The unknown appears only to the first power.`]
      },
      {
        type: 'counterexample', id: 'no-a',
        title: 'When x cancels',
        claim: S`$ax + b = cx + d$ always has one solution.`,
        question: S`Which $x$ solve $3x + 4 = 3x + 10$?`,
        figure: { widget: 'algebra.balance', params: { la: 3, lb: 4, ra: 3, rb: 10, x: 2 }, controls: ['minus-x'], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'None', correct: true, feedback: S`Taking $3x$ from both sides leaves $4 = 10$, which is false for every $x$.` },
            { text: S`Only $x = 1$`, feedback: S`That adds the $x$ terms to $6x = 6$. Take $3x$ from both sides instead, and no $x$ is left.` },
            { text: S`Only $x = 6$`, feedback: S`$6$ is the gap between $4$ and $10$. At $x = 6$ the sides are $22$ and $28$.` },
            { text: S`Every $x$`, feedback: S`That needs equal weights once the boxes are gone. Here the pans differ by $6$ whatever $x$ is.` }
          ]
        },
        reveal: S`With $4$ on both sides, every $x$ would work. With $4$ and $10$, none does.`,
        drops: S`The coefficients must differ: $a \neq c$. If $a = c$, the $x$ terms cancel, and the rest is either always true or never true.`
      },
      {
        type: 'derive', id: 'general',
        title: 'Solve them all at once',
        body: S`Solve $ax + b = cx + d$ with letters for the numbers.`,
        steps: [
          { tex: S`ax - cx + b = d`, why: S`Subtract $cx$ from both sides.` },
          { tex: S`(a - c)x = d - b`, why: S`Subtract $b$, then pull the shared factor $x$ out.`, ask: S`What goes in front of $x$?` },
          { tex: S`x = \dfrac{d - b}{a - c}`, why: S`Divide by $a - c$. This needs $a \neq c$.` },
          { text: S`If $a = c$, you cannot divide. The sides differ only by constants, as in the last card.`, why: S`The hypothesis marks where the method stops.` }
        ]
      },
      {
        type: 'check', id: 'car',
        title: 'Solve for a time',
        body: 'A car speeds up steadily. Its speed in meters per second is ${v = 6 + 4t}$, with $t$ in seconds.',
        question: S`After how many seconds is the speed $30$ meters per second?`,
        answer: {
          kind: 'number', accept: [6], unit: 's', verify: () => (30 - 6) / 4,
          feedback: {
            '9': S`That adds the starting $6$. It is already part of the $30$, so subtract it.`,
            '1.5': S`Subtract $6$ before you divide. The $4$ multiplies only $t$.`,
            '7.5': S`That leaves out the starting speed of $6$.`,
            '126': S`That puts $30$ in for $t$. Here $30$ is the speed $v$.`
          }
        },
        reveal: S`$30 = 6 + 4t$ gives $4t = 24$, so $t = 6$ seconds.`
      },
      {
        type: 'recap', id: 'recap',
        title: 'What you can do now',
        points: [
          'Undo operations on both sides until the unknown stands alone.',
          'Put your answer back into the original equation to test it.',
          'Recognize an equation with no solution, or with every number as a solution.'
        ]
      }
    ]
  });
  register('modeling-with-equations', {
    objective: 'Translate a word problem into an equation with a defined unknown, solve it, and verify the answer against the stated conditions.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'coins',
        title: 'Find Ben\'s coins',
        body: S`Ana has $3$ times as many coins as Ben, plus $4$ more. Together they have $44$. Drag the knob on Ben's bar until the bar named Both is as long as the bar named Total.`,
        figure: { widget: 'algebra.word-bars', params: { mode: 'compare', k: 3, d: 4, total: 44, x: 6 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'compare' }, prompt: S`Make the two amounts add to $44$.` },
        reveal: S`Ben has $10$ coins and Ana has $34$. The picture is the equation $x + (3x + 4) = 44$: each blue tile is one copy of Ben's amount.`
      },
      {
        type: 'idea', id: 'routine',
        title: 'Name the unknown first',
        body: S`<p>Start by defining the variable: "$x$ is the number of Ben's coins."</p><p>Express every other quantity in terms of $x$, translate the stated equality into an equation, solve it, and check the result against the problem conditions.</p>`
      },
      {
        type: 'check', id: 'consecutive',
        title: 'Three in a row',
        body: S`Consecutive even integers follow one another with no even number left out, like $4, 6, 8$.`,
        question: S`Three consecutive even integers add to $78$. Which equation models them, with $n$ the smallest?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$n + (n + 2) + (n + 4) = 78$`, correct: true, feedback: S`Even integers step by $2$. This gives $3n + 6 = 78$ and $n = 24$.` },
            { text: S`$n + (n + 1) + (n + 2) = 78$`, feedback: S`Those are consecutive integers. Even ones are two apart.` },
            { text: S`$n + 2n + 4n = 78$`, feedback: S`The next even number is $n + 2$, not twice $n$.` },
            { text: S`$3n + 2 = 78$`, feedback: S`Count both steps: the three terms add $2$ and $4$.` }
          ]
        },
        reveal: S`$24 + 26 + 28 = 78$. The check confirms all three are even.`
      },
      {
        type: 'discover', id: 'mixture',
        title: 'Mix two salt waters',
        body: S`You have $4$ liters of $10\%$ salt water. Add $40\%$ salt water until the mix is $20\%$. Drag the red knob. The thick line shows how strong the mix is.`,
        figure: { widget: 'algebra.word-bars', params: { mode: 'mixture', v1: 4, p1: 10, p2: 40, goalP: 20, y: 5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'mixture' }, prompt: S`Bring the thick line to the target.` },
        reveal: S`You need $2$ liters. The salt in the parts equals the salt in the whole: $0.1 \cdot 4 + 0.4 \cdot 2 = 0.2 \cdot 6$.`
      },
      {
        type: 'check', id: 'mixture-slots',
        title: 'Write the sugar balance',
        question: S`Mix $3$ L of $50\%$ syrup with $y$ L of $20\%$ syrup to get $30\%$. Complete the balance of sugar.`,
        answer: {
          kind: 'slots',
          template: '$0.5 \\cdot 3 + {0}\\, y = {1}\\,({2})$',
          tiles: ['0.2', '0.3', '3 + y', '3y', '0.5'],
          solution: ['0.2', '0.3', '3 + y'],
          feedback: {
            '0:0.3': S`The added syrup is $20\%$ sugar.`,
            '1:0.2': S`The final mix is $30\%$ sugar.`,
            '2:3y': S`Liquids add their volumes: $3 + y$ liters.`
          }
        },
        reveal: S`Solving $1.5 + 0.2y = 0.9 + 0.3y$ gives $y = 6$ liters.`
      },
      {
        type: 'predict', id: 'painters',
        title: 'Two painters',
        body: S`Ana paints a wall in $6$ hours. Ben paints it in $3$ hours.`,
        question: S`Working together, how long will they need?`,
        figure: { widget: 'algebra.word-bars', params: { mode: 'work', wa: 6, wb: 3, t: 0 }, controls: [], readout: false },
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: S`$2$ hours`, correct: true, feedback: S`In $2$ hours Ana does $\tfrac{1}{3}$ and Ben $\tfrac{2}{3}$: the whole wall.` },
            { text: S`$4.5$ hours`, feedback: S`That averages the two times. Together they beat the faster painter alone.` },
            { text: S`$9$ hours`, feedback: S`Adding times would mean help slows the job down.` }
          ]
        },
        then: { set: { t: 2 }, animate: true },
        reveal: S`Rates add, times do not. Per hour they paint $\tfrac{1}{6} + \tfrac{1}{3} = \tfrac{1}{2}$ of the wall.`
      },
      {
        type: 'define', id: 'model',
        title: 'What a model is',
        term: 'Mathematical model',
        statement: S`A model says which quantity each letter measures, with units, and gives the equations that relate them under named assumptions.`,
        hypotheses: [S`Each letter has a stated meaning and unit.`, S`The assumptions, such as a steady rate, are stated.`, S`The solution must satisfy all constraints of the problem.`]
      },
      {
        type: 'counterexample', id: 'no-integer',
        title: 'Check the constraints',
        claim: S`Every solution of the equation answers the problem.`,
        body: 'Someone looks for three consecutive integers with sum $100$ and writes ${n + (n + 1) + (n + 2) = 100}$.',
        question: S`Which $n$ solves $3n + 3 = 100$? Give a fraction or two decimals.`,
        answer: {
          kind: 'number', accept: [97 / 3], tolerance: 0.01, verify: () => (100 - 3) / 3,
          feedback: { '33': S`$33 + 34 + 35 = 102$. Solve the equation exactly.` }
        },
        reveal: S`$n = \tfrac{97}{3}$ is not an integer, so no three consecutive integers have the sum $100$. The equation has a solution, and the problem has none.`,
        drops: S`The problem requires $n$ to be an integer, a restriction omitted by the equation alone.`
      },
      {
        type: 'derive', id: 'catch-up',
        title: 'Catching up',
        body: S`A bus leaves at $50$ km/h. One hour later a car follows at $70$ km/h.`,
        steps: [
          { tex: S`t = \text{hours the car has driven}`, why: S`Name the unknown with its unit.` },
          { tex: S`\text{car: } 70t, \quad \text{bus: } 50(t + 1)`, why: S`Distance is speed times time. The bus has driven one hour longer.`, ask: S`How long has the bus been driving?` },
          { tex: S`70t = 50t + 50`, why: S`The car catches up when the distances match.` },
          { tex: S`t = 2.5`, why: S`Both have gone $175$ km, which confirms it.` }
        ]
      },
      {
        type: 'check', id: 'fahrenheit',
        title: 'Turn a formula around',
        body: S`The rule $F = \tfrac{9}{5}C + 32$ converts degrees Celsius to degrees Fahrenheit.`,
        question: S`At what Celsius temperature does the thermometer show $212$ degrees Fahrenheit?`,
        answer: {
          kind: 'number', accept: [100], unit: '°C', verify: () => (212 - 32) * 5 / 9,
          feedback: { '413.6': S`That treats $212$ as degrees Celsius. Here $212$ is $F$.`, '324': S`Subtracting $32$ was right. To undo a factor of $\tfrac{9}{5}$, multiply by $\tfrac{5}{9}$.`, '180': S`You removed the $32$. Now undo the factor $\tfrac{9}{5}$.` }
        },
        hint: S`Solve $212 = \tfrac{9}{5}C + 32$ for $C$.`,
        reveal: S`$180 = \tfrac{9}{5}C$, so $C = 100$: the boiling point of water at sea level.`
      },
      {
        type: 'check', id: 'tickets',
        title: 'Judge the size',
        body: S`A school play sells adult tickets for $9$ USD and child tickets for $5$ USD. It sells $100$ tickets for $660$ USD.`,
        question: S`About how many adult tickets were sold?`,
        answer: { kind: 'estimate', min: 0, max: 100, step: 1, value: 40, tolerance: 3, unit: 'tickets', verify: () => (660 - 5 * 100) / (9 - 5) },
        hint: S`If all $100$ were child tickets, the total would be $500$.`,
        reveal: S`$9a + 5(100 - a) = 660$ gives $4a = 160$, so $a = 40$. Each adult swapped in adds $4$ USD.`
      },
      {
        type: 'recap', id: 'recap',
        title: 'What you can do now',
        points: [
          'Say what the unknown stands for, with its unit, before writing anything.',
          'Turn each sentence of equality into an equation, using rates rather than times for shared work.',
          'Check the solution against the problem constraints, including integer and sign restrictions.'
        ]
      }
    ]
  });

  register('integer-operations', {
    objective: 'Add, subtract, and multiply signed numbers, and explain each sign rule with a picture or the distributive law.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'land',
        title: 'Land on minus three',
        body: S`Start at $2$. The first jump goes right $5$, the second goes left $4$. Drag the end of a jump so that the walk finishes at $-3$.`,
        figure: { widget: 'numbers.line-jumps', params: { mode: 'add', start: 2, jump: 5, jump2: -4, jumps: 2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'minus-three' }, prompt: S`Make the walk end at $-3$.` },
        reveal: S`Adding a positive number moves right. Adding a negative number moves left. Your endpoint is the sum.`
      },
      {
        type: 'predict', id: 'minus-negative',
        title: 'Take away a debt',
        body: S`Your balance of $3$ USD includes a debt, written $-5$. Someone takes the debt away.`,
        question: S`Where does $3 - (-5)$ land?`,
        figure: { widget: 'numbers.line-jumps', params: { mode: 'add', start: 3, jump: 0, jumps: 1, ask: true }, controls: [], readout: false },
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: S`$-2$`, feedback: S`That is $3 + (-5)$. Subtracting reverses the jump.` },
            { text: S`$8$`, correct: true, feedback: S`Removing $-5$ moves you right by $5$.` },
            { text: S`$-8$`, feedback: S`The jump starts at $3$ and goes right, so it cannot end below zero.` }
          ]
        },
        then: { set: { jump: 5, ask: false }, animate: true },
        reveal: S`Losing a debt makes you richer. Subtraction adds the opposite: $3 - (-5) = 3 + 5 = 8$.`
      },
      {
        type: 'define', id: 'opposite',
        title: 'Opposites',
        term: 'Additive inverse',
        symbol: S`$a + (-a) = 0$`,
        statement: 'The opposite of $a$ is the number $-a$ that brings the sum back to zero. Subtraction means adding the opposite: ${a - b = a + (-b)}$.',
        hypotheses: [S`$a$ and $b$ are any integers.`, S`The opposite of a negative number is positive.`]
      },
      {
        type: 'check', id: 'chain',
        title: 'Rewrite and add',
        question: S`Fill in the rewrite of $-6 - (-10)$.`,
        answer: {
          kind: 'slots',
          template: '$-6 - (-10) = -6 + {0} = {1}$',
          tiles: ['10', '-10', '4', '-16', '-4'],
          solution: ['10', '4'],
          feedback: {
            '0:-10': S`Subtracting $-10$ adds its opposite, which is positive.`,
            '1:-16': S`Adding a positive moves right from $-6$.`,
            '1:-4': S`The signs differ. Keep the sign of the larger distance from zero.`
          }
        },
        reveal: S`$-6 + 10 = 4$: the positive jump is longer than the distance from zero you started with.`
      },
      {
        type: 'discover', id: 'turn-over',
        title: 'Multiply by minus one',
        body: S`The upper line shows $-3$ and $2$. The lower line shows both numbers after a multiplication. Slide the multiplier down from $1$, through $0$, to $-1$.`,
        figure: { widget: 'lines.inequality', params: { kind: 'pair', lo: -3, hi: 2, op: 'multiply', k: 1 }, controls: ['k'], readout: false },
        answer: { kind: 'manipulate', goal: { state: 'k', near: -1, tolerance: 0.01 }, prompt: S`Set the multiplier to $-1$.` },
        reveal: S`Each number crosses to the other side of zero and keeps its distance. So $(-1) \cdot 2 = -2$ and $(-1)(-3) = 3$: multiplying by $-1$ gives the opposite.`
      },
      {
        type: 'derive', id: 'negative-times-negative',
        title: 'Why two negatives multiply to plus',
        body: 'Start from a product you can trust: ${(-3)(4) = -12}$, three units left, four times.',
        steps: [
          { tex: S`(-3) \cdot \big(4 + (-4)\big) = (-3) \cdot 0 = 0`, why: S`A number and its opposite add to zero.` },
          { tex: S`(-3) \cdot 4 + (-3)(-4) = 0`, why: S`Distribute the $-3$ over the sum.`, ask: S`What does the distributive law give?` },
          { tex: S`-12 + (-3)(-4) = 0`, why: S`Put in the trusted product.` },
          { tex: S`(-3)(-4) = 12`, why: S`Only $12$ brings $-12$ back to zero.` }
        ]
      },
      {
        type: 'check', id: 'sign-multi',
        title: 'Which are positive?',
        question: S`Which of these values are positive? Pick every one.`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$(-2)^4$`, correct: true, feedback: S`Four negative factors pair up into two positives.` },
            { text: S`$(-7)(-3)$`, correct: true, feedback: S`Matching signs give a positive product.` },
            { text: S`$-2^4$`, feedback: S`The exponent acts first on $2$. Then the minus gives $-16$.` },
            { text: S`$(-5)^3$`, feedback: S`Three negative factors leave one unpaired minus.` }
          ]
        },
        reveal: S`An even number of negative factors gives a positive product; an odd number gives a negative one.`
      },
      {
        type: 'check', id: 'mixed',
        title: 'Order and sign together',
        question: S`What is $-4 + (-3)(-5) - 20$?`,
        answer: {
          kind: 'number', accept: [-9], verify: () => -4 + (-3) * (-5) - 20,
          feedback: {
            '-39': S`$(-3)(-5)$ is $+15$, not $-15$.`,
            '15': S`Did you add $-4$ and $-3$ first, or stop at the product? Multiply first: $(-3)(-5) = 15$. Then work out $-4 + 15 - 20$.`,
            '9': S`Watch the last step: $11 - 20$ is negative.`
          }
        },
        hint: 'Multiply first.',
        reveal: S`$-4 + 15 - 20 = -9$.`
      },
      {
        type: 'counterexample', id: 'smaller',
        title: 'Subtraction shrinks?',
        claim: S`Subtracting a number always makes the result smaller.`,
        question: S`Which example shows the claim is false?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$5 - (-3)$`, correct: true, feedback: S`The result $8$ is larger than $5$.` },
            { text: S`$5 - 3$`, feedback: S`$2$ is smaller than $5$. This agrees with the claim.` },
            { text: S`$-5 - 3$`, feedback: S`$-8$ is further left than $-5$, so it is smaller.` }
          ]
        },
        reveal: S`Subtracting a negative moves right on the line.`,
        drops: S`The claim needs the subtracted number to be positive.`
      },
      {
        type: 'check', id: 'elevation',
        title: 'Below sea level',
        body: S`A submarine sits at $-240$ m. A drone flies at $65$ m above the sea.`,
        question: S`How many meters is the drone above the submarine?`,
        answer: {
          kind: 'number', accept: [305], unit: 'm', verify: () => 65 - -240,
          feedback: { '175': S`The two are on opposite sides of sea level, so the distances add.`, '-305': S`Ask for the height of the drone above: top minus bottom.` }
        },
        reveal: S`$65 - (-240) = 65 + 240 = 305$ m.`
      },
      {
        type: 'recap', id: 'recap',
        title: 'What you can do now',
        points: [
          'Read addition and subtraction as moves right and left on the number line.',
          'Turn any subtraction into adding the opposite.',
          'Explain why a negative times a negative is positive.'
        ]
      }
    ]
  });

  register('linear-inequalities', {
    objective: 'Solve a linear inequality, reverse the sign only when needed, and picture the whole set of solutions.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'mirror',
        title: 'Turn the order round',
        body: S`The upper line shows $2 < 5$. The lower line shows both numbers after a multiplication. Which multipliers turn the order round?`,
        figure: { widget: 'lines.inequality', params: { kind: 'pair', lo: 2, hi: 5, op: 'multiply', k: 1 }, controls: ['k'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'reverse' }, prompt: S`Slide the multiplier until the order is reversed.` },
        reveal: S`Every negative multiplier does it. For $-1$, the order $2 < 5$ becomes $-2 > -5$. Multiplying by $-1$ mirrors the line across zero, and a mirror swaps which point is on the left.`
      },
      {
        type: 'idea', id: 'rules',
        title: 'What keeps the order',
        body: S`<p>Adding or subtracting any number slides both points together, so the order stays.</p><p>Multiplying or dividing by a positive number stretches or shrinks the line, so the order stays.</p><p>Multiplying or dividing by a negative number also mirrors it, so you <strong>reverse</strong> the inequality sign: $<$ becomes $>$, and $>$ becomes $<$.</p><p>Multiplying by $0$ sends every number to $0$ and destroys the comparison.</p>`
      },
      {
        type: 'check', id: 'flip',
        title: 'Divide by a negative',
        body: S`The sign $\le$ means "less than or equal to", and $\ge$ means "greater than or equal to".`,
        question: S`Solve $-4x + 3 \le 19$.`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$x \ge -4$`, correct: true, feedback: S`Subtract $3$, then divide by $-4$ and turn $\le$ into $\ge$.` },
            { text: S`$x \le -4$`, feedback: S`Dividing by $-4$ reverses $\le$. Test $x = 0$: $3 \le 19$ holds, so $0$ must be in the set.` },
            { text: S`$x \ge 4$`, feedback: S`$19 - 3 = 16$, and $16 \div (-4)$ is negative.` },
            { text: S`$x \ge -\dfrac{11}{2}$`, feedback: S`You reversed the sign correctly. Subtract $3$ from $19$ first: $-4x \le 16$.` }
          ]
        },
        reveal: S`$-4x \le 16$ becomes $x \ge -4$. Testing one point on each side of $-4$ confirms the direction.`
      },
      {
        type: 'discover', id: 'picture',
        title: 'Read it from a graph',
        body: S`For each $x$, the blue line shows the height $2x - 1$. The flat red line stays at height $3$.`,
        figure: { widget: 'algebra.lines-system', params: { m1: 2, b1: -1, m2: 0, b2: 3 }, controls: [], readout: false, locked: true },
        question: 'For which $x$ is the blue line lower, so that ${2x - 1 < 3}$?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$x < 2$`, correct: true, feedback: S`Left of the meeting point $(2, 3)$, the blue line is below.` },
            { text: S`$x > 2$`, feedback: S`To the right of the meeting point, the blue line is above.` },
            { text: S`$x < 3$`, feedback: S`$3$ is the height of the meeting point. The set is about $x$.` }
          ]
        },
        reveal: S`The meeting point solves $2x - 1 = 3$. The inequality $2x - 1 < 3$ holds on one side of it.`
      },
      {
        type: 'define', id: 'solution-set',
        title: 'The whole set',
        term: 'Solution set',
        statement: S`The solution set holds every value that makes the inequality true. A square bracket includes an endpoint; a round one leaves it out. An infinity sign always takes a round bracket. For example, $[2, \infty)$ means $x \ge 2$, and $(2, 5]$ means $2 < x \le 5$.`,
        hypotheses: [S`Strict signs $<$ and $>$ leave the endpoint out.`, S`Signs $\le$ and $\ge$ include it.`]
      },
      {
        type: 'check', id: 'compound',
        title: 'Two conditions at once',
        question: S`Solve $-5 < 2x - 3 \le 7$. Complete the answer.`,
        answer: {
          kind: 'slots',
          template: '${0} < x \\le {1}$',
          tiles: ['-1', '5', '-4', '2', '10'],
          solution: ['-1', '5'],
          feedback: {
            '0:-4': S`Add $3$ to the $-5$, do not subtract it. Then divide by $2$.`,
            '1:10': S`After adding $3$, divide by $2$.`,
            '1:2': S`Add $3$ to the $7$, do not subtract it. Then divide by $2$.`
          }
        },
        reveal: S`Add $3$ to all three parts to get $-2 < 2x \le 10$, then halve.`
      },
      {
        type: 'check', id: 'draw-it',
        title: 'Draw the set',
        body: S`Drag the two ends. Then choose for each end whether it belongs to the set. A filled dot is included, and an empty dot is left out.`,
        figure: { widget: 'lines.inequality', params: { kind: 'between', lo: -3, hi: 3, loClosed: true, hiClosed: false, image: false }, controls: ['loClosed', 'hiClosed'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'two-to-five' }, prompt: S`Show $2 < x \le 5$.` },
        reveal: S`The empty dot at $2$ says that $2$ is left out, although $2.1$ and $2.01$ are in. The filled dot at $5$ is in. In brackets the set is $(2, 5]$.`
      },
      {
        type: 'counterexample', id: 'square',
        title: 'Squaring keeps order?',
        claim: S`If $a < b$, then $a^2 < b^2$.`,
        question: S`Which pair shows the claim is false?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$a = -5$, $b = 2$`, correct: true, feedback: S`$-5 < 2$, but $25 > 4$.` },
            { text: S`$a = 2$, $b = 5$`, feedback: S`$4 < 25$, which agrees with the claim.` },
            { text: S`$a = 5$, $b = 2$`, feedback: S`Here $a < b$ is false, so the claim says nothing.` }
          ]
        },
        reveal: S`A negative number far from zero has a large square.`,
        drops: S`Squaring keeps order when both numbers are zero or positive.`
      },
      {
        type: 'check', id: 'no-solution',
        title: 'When x disappears',
        question: S`Which values solve $3(x + 2) < 3x + 1$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'No real number', correct: true, feedback: S`It reduces to $6 < 1$, which is never true.` },
            { text: 'Every real number', feedback: S`Subtract $3x$ from both sides. What remains is $6 < 1$, which is false.` },
            { text: S`$x < -5$`, feedback: S`The $x$ terms cancel exactly, so no bound on $x$ is left.` }
          ]
        },
        reveal: S`Like equations, an inequality can lose $x$: then it is always true or never true.`
      },
      {
        type: 'check', id: 'budget',
        title: 'Spend within a limit',
        body: S`A printer costs $80$ USD and each cartridge $18$ USD. You have $200$ USD.`,
        question: S`What is the largest number of cartridges you can buy with the printer?`,
        answer: {
          kind: 'number', accept: [6], verify: () => Math.floor((200 - 80) / 18),
          feedback: { '7': S`$80 + 7 \cdot 18 = 206$, which is over $200$. Round down.`, '6.67': S`The division is right. Cartridges come whole, so round down.`, '11': S`Pay for the printer first.` }
        },
        reveal: S`$80 + 18n \le 200$ gives $n \le 6.67$. A whole number of cartridges means $6$.`
      },
      {
        type: 'recap', id: 'recap',
        title: 'What you can do now',
        points: [
          'Reverse the sign exactly when you multiply or divide by a negative number.',
          'Write a solution set with brackets, and check it with one test value.',
          'Round an applied bound in the direction the problem constraints allow.'
        ]
      }
    ]
  });

  register('systems-linear', {
    objective: 'Solve two linear equations together by substitution or elimination, and tell how many solutions they share.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'meet',
        title: 'Move the lines to a point',
        body: S`Each point on a line is a pair $(x, y)$ that fits the equation of that line. Drag the knobs until both lines pass through $(1, 2)$, the point $1$ to the right and $2$ up.`,
        figure: { widget: 'algebra.lines-system', params: { m1: 1, b1: -2, m2: -0.5, b2: 2.5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'meet' }, prompt: S`Make the lines meet at $(1, 2)$.` },
        reveal: S`A crossing point lies on both lines, so it satisfies both equations. That is a solution of the system.`
      },
      {
        type: 'define', id: 'system',
        title: 'Solution of a system',
        term: 'Solution of a linear system',
        statement: S`An ordered pair $(x, y)$ solves a system when it makes every equation true at once.`,
        hypotheses: [S`The equations are linear in $x$ and $y$.`, S`The same pair goes into every equation.`]
      },
      {
        type: 'check', id: 'test-pair',
        title: 'Test a pair',
        question: S`Which pair solves both $x + 2y = 11$ and $3x - y = 5$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$(3, 4)$`, correct: true, feedback: S`$3 + 8 = 11$ and $9 - 4 = 5$.` },
            { text: S`$(5, 3)$`, feedback: S`It fits the first equation, $5 + 6 = 11$, but $15 - 3 = 12$.` },
            { text: S`$(2, 1)$`, feedback: S`It fits the second, $6 - 1 = 5$, but $2 + 2 = 4$.` },
            { text: S`$(4, 3)$`, feedback: S`The first number is $x$ and the second is $y$. So $4 + 2 \cdot 3 = 10$, one short of $11$.` }
          ]
        },
        reveal: S`Only $(3, 4)$ passes both tests. A pair must satisfy every equation in the system.`
      },
      {
        type: 'check', id: 'substitute',
        title: 'Substitute',
        question: S`Solve $y = 2x - 1$ and $3x + y = 14$. Put the steps in order.`,
        answer: {
          kind: 'order',
          items: [
            'Replace $y$ in the second equation: ${3x + (2x - 1) = 14}$.',
            S`Combine: $5x - 1 = 14$.`,
            S`Solve: $x = 3$.`,
            S`Back into the first: $y = 5$.`
          ],
          feedback: {
            0: S`Use the equation that already gives $y$ alone, and put it in the other one.`,
            1: S`Combine like terms before you solve.`,
            2: S`You need $x$ before you can find $y$.`
          }
        },
        reveal: S`The pair $(3, 5)$ satisfies both: $6 - 1 = 5$ and $9 + 5 = 14$.`
      },
      {
        type: 'predict', id: 'same-slope',
        title: 'Turn one line',
        body: S`The red line will turn until it is as steep as the blue line and climbs the same way. It will still cross the $y$-axis at a different height.`,
        question: S`How many points will they share?`,
        figure: { widget: 'algebra.lines-system', params: { m1: 1, b1: -2, m2: -0.5, b2: 2.5 }, controls: [], readout: false },
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: 'None', correct: true, feedback: S`The lines are equally steep, so the gap between them stays the same. Such lines are called <strong>parallel</strong>.` },
            { text: 'One', feedback: S`A shared point needs the lines to close in on each other. These keep the same gap.` },
            { text: 'Infinitely many', feedback: S`For that, both lines must also cross the $y$-axis at the same height.` }
          ]
        },
        then: { set: { m2: 1 }, animate: true },
        reveal: S`A system can have one solution, none, or every point of a line.`
      },
      {
        type: 'check', id: 'eliminate',
        title: 'Eliminate y',
        body: S`Add the two left sides, and add the two right sides.`,
        question: S`What do $3x + 2y = 16$ and $5x - 2y = 8$ give for $x$?`,
        answer: {
          kind: 'slots',
          template: '${0}x = {1}$, so $x = {2}$.',
          tiles: ['8', '24', '3', '2', '-4'],
          solution: ['8', '24', '3'],
          feedback: {
            '0:2': S`Add the $x$ terms: $3x + 5x$.`,
            '1:8': S`Add both right sides: $16 + 8$.`,
            '2:8': S`Divide $24$ by the coefficient of $x$.`
          }
        },
        reveal: S`The $2y$ and $-2y$ cancel. Then $y = \tfrac{16 - 9}{2} = 3.5$.`
      },
      {
        type: 'discover', id: 'same',
        title: 'Infinitely many',
        body: S`Now make the red line lie exactly on top of the blue line $y = x - 2$.`,
        figure: { widget: 'algebra.lines-system', params: { m1: 1, b1: -2, m2: 0.5, b2: 1 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'same' }, prompt: S`Make a system with infinitely many solutions.` },
        hint: S`Turn the red line until it is as steep as the blue one. Then slide it up or down.`,
        reveal: S`When one equation is a multiple of the other, it adds no new information.`
      },
      {
        type: 'counterexample', id: 'always-one',
        title: 'Always one answer?',
        claim: S`Two linear equations in two unknowns always have exactly one solution.`,
        question: S`Which system shows the claim is false?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$x + y = 1$ and $2x + 2y = 5$`, correct: true, feedback: S`Doubling the first gives $2x + 2y = 2$, which contradicts $5$.` },
            { text: S`$x + y = 1$ and $x - y = 5$`, feedback: S`One line falls and the other climbs, so they cross once, at $(3, -2)$.` },
            { text: S`$x = 2$ and $y = 3$`, feedback: S`These cross once, at $(2, 3)$.` }
          ]
        },
        drops: S`The two lines must point in different directions.`,
        reveal: S`Equal left sides up to a factor with mismatched right sides leave nothing that fits both.`
      },
      {
        type: 'derive', id: 'why-eliminate',
        title: 'Why adding is allowed',
        body: S`Suppose $(x, y)$ fits both equations. Call the two sides of the first equation $a$ and $b$, and the two sides of the second $c$ and $d$. Then $a = b$ and $c = d$.`,
        steps: [
          { tex: S`a + c = b + c`, why: S`Add the same number $c$ to both sides of $a = b$.` },
          { tex: S`a + c = b + d`, why: S`Since $c = d$, swap $c$ for $d$ on the right.`, ask: S`What can replace $c$ on the right?` },
          { text: S`So every solution of the system also solves the sum.`, why: S`Nothing is lost.` },
          { text: S`Keep the second equation too. Subtract it from the sum and the first equation comes back, so nothing new appears.`, why: S`The new system has the same solutions.` }
        ]
      },
      {
        type: 'check', id: 'nuts',
        title: 'Two unknown prices',
        body: S`$2$ kg of almonds and $1$ kg of raisins cost $29$ USD. $1$ kg of almonds and $1$ kg of raisins cost $17$ USD.`,
        question: S`What does $1$ kg of almonds cost, in USD?`,
        answer: {
          kind: 'number', accept: [12], unit: 'USD', verify: () => 29 - 17,
          feedback: { '5': S`That is the price of raisins. The question asks for almonds.`, '14.5': S`The $29$ includes raisins too. Subtract the two bills.` }
        },
        hint: 'What is different between the two shopping bags?',
        reveal: S`Subtracting the bills leaves $1$ kg of almonds: $29 - 17 = 12$. Raisins then cost $5$.`
      },
      {
        type: 'recap', id: 'recap',
        title: 'What you can do now',
        points: [
          'Read a solution as the point where the two lines meet.',
          'Choose substitution when a variable is alone, and elimination when coefficients match or are opposites.',
          'Recognize parallel lines, which share no point, and repeated equations, which share every point.'
        ]
      }
    ]
  });

  register('linear-functions-slope', {
    objective: 'Read slope as a constant rate, write the line through data, and say when a line has no slope.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'build-a-line',
        title: 'Build a line',
        body: S`Make the line cross the $y$-axis at $-3$ and rise $2$ units for each unit to the right. The blue knob moves the crossing. The red knob changes the rise.`,
        figure: { widget: 'lines.slope-intercept', params: { mode: 'form', drag: 'line', m: 0.5, b: 2, run: 2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'build' }, prompt: S`Build $y = 2x - 3$.` },
        hint: 'Move the blue knob first. With a run of 2, how large must the rise be?',
        reveal: S`The intercept $-3$ is the height at $x = 0$. The slope $2$ is how much $y$ changes when $x$ grows by $1$: a rise of $4$ over a run of $2$.`
      },
      {
        type: 'idea', id: 'slope-form',
        title: 'Two numbers, one line',
        body: S`<p>In $y = mx + b$, the number $b$ is the height at $x = 0$, called the <strong>intercept</strong>, and $m$ is the <strong>slope</strong>.</p><p>The slope is rise over run. For two points $(x_1, y_1)$ and $(x_2, y_2)$ on the line, $m = \dfrac{y_2 - y_1}{x_2 - x_1}$. On a line that is not vertical, any two points give the same ratio.</p>`
      },
      {
        type: 'discover', id: 'same-ratio',
        title: 'Try another triangle',
        body: S`This line is $y = 0.5x + 2$. Slide the triangle with its lower knob, and stretch it with its upper knob. Watch the ratio.`,
        figure: { widget: 'lines.slope-intercept', params: { mode: 'form', drag: 'triangle', m: 0.5, b: 2, x0: 0, run: 2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'same-ratio' }, prompt: S`Make the run $4$.` },
        reveal: S`A run of $2$ gives a rise of $1$, and a run of $4$ gives a rise of $2$. Both ratios are $0.5$, wherever the triangle sits on the line.`
      },
      {
        type: 'check', id: 'two-points',
        title: 'Slope from two points',
        question: S`What is the slope of the line through $(2, 7)$ and $(6, -1)$?`,
        answer: {
          kind: 'number', accept: [-2], verify: () => (-1 - 7) / (6 - 2),
          feedback: { '2': S`The line falls from $7$ to $-1$, so the rise is negative.`, '-1.5': S`From $7$ down to $-1$ is $8$ steps, because $-1 - 7 = -8$.`, '-0.5': S`That is run over rise. Put the change in $y$ on top.` }
        },
        reveal: S`$\dfrac{-1 - 7}{6 - 2} = \dfrac{-8}{4} = -2$. Keep the points in the same order on top and bottom.`
      },
      {
        type: 'predict', id: 'shift-up',
        title: 'Change only b',
        body: S`The line is $y = x - 1$. Its intercept will rise by $3$. A dashed copy stays where the line is now.`,
        question: S`What happens to the line?`,
        figure: { widget: 'lines.slope-intercept', params: { mode: 'form', drag: 'line', m: 1, b: -1, run: 2, ghost: true, gm: 1, gb: -1 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It slides up and stays parallel to itself', correct: true, feedback: S`Every height grows by $3$, and the steepness stays.` },
            { text: 'It gets steeper', feedback: S`Steepness lives in $m$, which did not change.` },
            { text: 'It slides to the right', feedback: S`Raising $b$ raises each point. For slope $1$ that also looks like a shift to the left.` }
          ]
        },
        then: { set: { b: 2 }, animate: true },
        reveal: S`Changing $b$ moves every point straight up by the same amount.`
      },
      {
        type: 'check', id: 'from-point',
        title: 'Finish the equation',
        question: S`A line has slope $3$ and passes through $(2, 1)$. Complete its equation.`,
        answer: {
          kind: 'slots',
          template: '$y = {0}x + ({1})$',
          tiles: ['3', '-5', '1', '5', '2'],
          solution: ['3', '-5'],
          feedback: {
            '1:1': S`$1$ is the height at $x = 2$, not at $x = 0$.`,
            '1:5': S`Solve $1 = 3 \cdot 2 + b$. The sign is negative.`,
            '0:2': S`$2$ is the $x$ value of the point. The slope is $3$.`
          }
        },
        reveal: S`$1 = 6 + b$ gives $b = -5$.`
      },
      {
        type: 'discover', id: 'right-angle',
        title: 'Cross at a right angle',
        body: S`The red line has slope $-\tfrac{1}{2}$. Turn the blue line until the two cross at a right angle.`,
        figure: { widget: 'algebra.lines-system', params: { m1: 1, b1: -1, m2: -0.5, b2: 2.5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { state: 'm1', near: 2, tolerance: 0.01 }, prompt: S`Turn the blue line until it meets the red line at a right angle.` },
        reveal: S`The slope is $2$. Lines that cross at a right angle are <strong>perpendicular</strong>. If neither is vertical, they have slopes that multiply to $-1$, as $2 \cdot (-\tfrac{1}{2})$ does.`
      },
      {
        type: 'define', id: 'slope-define',
        title: 'Slope',
        term: 'Slope',
        symbol: S`$m = \dfrac{\Delta y}{\Delta x}$`,
        statement: S`The slope of a line is the change in $y$ divided by the change in $x$ between any two of its points. Its unit is the unit of $y$ per unit of $x$, such as cm per gram.`,
        hypotheses: [S`The line is not vertical, so the two $x$ values differ.`, S`Both changes are taken in the same order of the points.`]
      },
      {
        type: 'counterexample', id: 'vertical',
        title: 'A line with no slope',
        claim: S`Every straight line has a slope.`,
        body: S`Two points fix a line. Drag $A$ or $B$ to break the claim.`,
        figure: { widget: 'lines.slope-intercept', params: { mode: 'points', px: 1, py: -3, qx: 3, qy: -2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'vertical' }, prompt: S`Make a line whose rise over run has no value.` },
        hint: S`Which number may never stand below the fraction bar?`,
        reveal: S`When $A$ and $B$ have the same $x$ value, the run is $0$, and division by $0$ has no value. The equation is then $x = c$, not $y = mx + b$. A flat line is different: its rise is $0$, so its slope is $0$.`,
        drops: S`The two points must have different $x$ values.`
      },
      {
        type: 'derive', id: 'constant',
        title: 'Why the slope never changes',
        body: S`Take any two inputs $x_1 \neq x_2$ on the line $y = mx + b$ and compare their heights.`,
        steps: [
          { tex: S`y_2 - y_1 = (mx_2 + b) - (mx_1 + b)`, why: S`Put both inputs into the rule.` },
          { tex: S`= m(x_2 - x_1)`, why: S`The $b$ cancels.`, ask: S`Which term disappears?` },
          { tex: S`\dfrac{y_2 - y_1}{x_2 - x_1} = m`, why: S`Divide by $x_2 - x_1$, which is not zero.` }
        ]
      },
      {
        type: 'check', id: 'spring',
        title: 'Read a spring',
        body: S`A spring is $12$ cm long with no load and $18$ cm long with a $300$ g load. Its length grows at a steady rate.`,
        question: S`Estimate its length with a $500$ g load.`,
        answer: { kind: 'estimate', min: 0, max: 40, step: 1, value: 22, tolerance: 1, unit: 'cm', verify: () => 12 + (18 - 12) / 300 * 500 },
        reveal: S`The slope is $\tfrac{6}{300} = 0.02$ cm per gram, and $12 + 0.02 \cdot 500 = 22$ cm. The model holds only while the spring is not overstretched.`
      },
      {
        type: 'recap', id: 'recap',
        title: 'What you can do now',
        points: [
          'Read slope as a rate with units, and the intercept as a starting value.',
          'Write the line through a point with a given slope, or through two points.',
          'Spot vertical lines, which have no slope, and parallel or perpendicular pairs.'
        ]
      }
    ]
  });

  register('absolute-value-variation', {
    objective: 'Read absolute value as distance, solve distance statements, and model direct and inverse variation.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'interval',
        title: 'Keep numbers close',
        body: S`The green band on the number line holds every number whose distance from the center is less than the limit. Drag the blue center and the red limit until the band runs from $-1$ to $6$.`,
        figure: { widget: 'algebra.absolute-distance', params: { a: 1, b: 2, x: 4, mode: 'less', showTest: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'interval' }, prompt: S`Make the solution $-1 < x < 6$.` },
        reveal: S`The center is the midpoint, $2.5$, and the limit is half the width, $3.5$: $|x - 2.5| < 3.5$.`
      },
      {
        type: 'define', id: 'absolute',
        title: 'Distance, not sign',
        term: 'Absolute value',
        symbol: S`$|x - a|$`,
        statement: S`$|x|$ is $x$ when $x \ge 0$ and $-x$ when $x < 0$. So $|x - a|$ is the distance between $x$ and $a$ on the number line.`,
        hypotheses: [S`The result is never negative.`, S`It is zero only when $x = a$.`]
      },
      {
        type: 'check', id: 'two-answers',
        title: 'Two directions',
        question: S`Which values solve $|x + 4| = 6$? Pick every one.`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$2$`, correct: true, feedback: S`$2$ is $6$ units right of $-4$.` },
            { text: S`$-10$`, correct: true, feedback: S`$-10$ is $6$ units left of $-4$.` },
            { text: S`$10$`, feedback: S`$|10 + 4| = 14$. The center is $-4$, not $4$.` },
            { text: S`$-2$`, feedback: S`$|-2 + 4| = 2$, so it is closer than $6$.` }
          ]
        },
        reveal: S`$x + 4$ is $x - (-4)$, the distance from $-4$.`
      },
      {
        type: 'predict', id: 'farther',
        title: 'Flip the question',
        body: S`The green band shows $|x - 1| < 3$: every number closer than $3$ units to the center $1$.`,
        question: S`Where are the numbers farther than $3$ units from the center $1$?`,
        figure: { widget: 'algebra.absolute-distance', params: { a: 1, b: 3, x: 5, mode: 'less', showTest: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'On both sides, outside the band', correct: true, feedback: S`$x < -2$ or $x > 4$. Each part goes on without end in one direction and is called a <strong>ray</strong>.` },
            { text: 'Only to the right of the band', feedback: S`Distance counts both ways. The number $-5$ is $6$ units from $1$.` },
            { text: 'Inside the band', feedback: S`Numbers between the ends are closer than $3$ units.` }
          ]
        },
        then: { set: { mode: 'greater' }, animate: true },
        reveal: S`"Closer" gives one interval. "Farther" gives two rays, joined by "or".`
      },
      {
        type: 'check', id: 'split',
        title: 'Split into cases',
        question: S`Solve $|2x - 5| \le 7$. Complete the interval.`,
        answer: {
          kind: 'slots',
          template: '${0} \\le x \\le {1}$',
          tiles: ['-1', '6', '1', '-6', '12'],
          solution: ['-1', '6'],
          feedback: {
            '0:-6': S`Start from $-7 \le 2x - 5 \le 7$ and add $5$ before halving.`,
            '1:12': S`Halve the $12$.`,
            '0:1': S`$-7 + 5$ is negative.`
          }
        },
        reveal: S`$-7 \le 2x - 5 \le 7$ gives $-2 \le 2x \le 12$, so $-1 \le x \le 6$.`
      },
      {
        type: 'discover', id: 'direct',
        title: 'Direct variation',
        body: S`Each corner on the line $y = 1.5x$ belongs to a rectangle. Drag the corner and compare the height with the width.`,
        figure: { widget: 'lines.inverse-variation', params: { mode: 'direct', ratio: 1.5, x: 2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'height-six' }, prompt: S`Make the rectangle $6$ high.` },
        reveal: S`Width $4$ gives height $6$, and $6 \div 4 = 1.5$. In direct variation $y = kx$, the ratio $y / x$ stays $k$, and the line passes through the origin.`
      },
      {
        type: 'discover', id: 'inverse',
        title: 'Inverse variation',
        body: S`Now each corner on the curve belongs to a rectangle of area $12$. Drag the corner and compare again.`,
        figure: { widget: 'lines.inverse-variation', params: { mode: 'inverse', area: 12, x: 3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'three-times' }, prompt: S`Make the rectangle three times as wide as it is high.` },
        reveal: S`The rectangle is $6$ by $2$. From $3$ by $4$, the width doubled and the height halved. When $xy = k$, stretching one side by a factor shrinks the other by the same factor.`
      },
      {
        type: 'check', id: 'gears',
        title: 'Machines and hours',
        body: S`$8$ identical machines finish an order in $15$ hours. Each works at the same steady rate.`,
        question: S`How many hours do $20$ machines need?`,
        answer: {
          kind: 'number', accept: [6], unit: 'h', verify: () => 8 * 15 / 20,
          feedback: { '37.5': S`More machines should take less time, not more. The product machines times hours is fixed.`, '27': S`That adds the $12$ extra machines as hours. The product machines times hours stays fixed, so divide $120$ by $20$.`, '3': S`That subtracts the $12$ extra machines. The product stays fixed, so divide $120$ by $20$.` }
        },
        reveal: S`The work is $8 \cdot 15 = 120$ machine-hours, so $20$ machines need $6$.`
      },
      {
        type: 'counterexample', id: 'distribute',
        title: 'Can you drop the bars?',
        claim: S`$|x + 3| = x + 3$ for every real $x$.`,
        question: S`At which $x$ does the claim fail?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$x = -8$`, correct: true, feedback: S`$|-5| = 5$, but $x + 3 = -5$.` },
            { text: S`$x = 0$`, feedback: S`Both sides are $3$.` },
            { text: S`$x = -3$`, feedback: S`Both sides are $0$.` }
          ]
        },
        drops: S`The bars can be removed only when what is inside is not negative.`,
        reveal: S`The claim needs $x \ge -3$.`
      },
      {
        type: 'check', id: 'tolerance',
        title: 'A factory limit',
        body: S`A bolt should be $50$ mm long, with at most $0.4$ mm error either way.`,
        question: S`Which statement describes the accepted lengths $L$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$|L - 50| \le 0.4$`, correct: true, feedback: S`The distance from $50$ is at most $0.4$, so $49.6 \le L \le 50.4$.` },
            { text: S`$|L - 0.4| \le 50$`, feedback: S`The center is the target length, $50$.` },
            { text: S`$L - 50 \le 0.4$`, feedback: S`Without bars, a bolt of $10$ mm would pass.` },
            { text: S`$|L| \le 50.4$`, feedback: S`That allows very short bolts.` }
          ]
        },
        reveal: S`Accepted lengths lie within $0.4$ of $50$: from $49.6$ to $50.4$ mm.`
      },
      {
        type: 'recap', id: 'recap',
        title: 'What you can do now',
        points: [
          'Turn a distance statement into an interval or two rays.',
          'Spot direct variation by a constant ratio and inverse variation by a constant product.',
          'Check whether the inside of the bars is negative before removing them.'
        ]
      }
    ]
  });

})();
