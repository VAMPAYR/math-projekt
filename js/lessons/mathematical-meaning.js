/* Card lessons for the module "mathematical-meaning". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('mathematical-meaning', topicId, spec);

  register('operations-and-quantities', {
    objective: 'Say what each operation means for the quantities in front of you, and check the units of the answer.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'floor',
        title: 'Lay a floor',
        body: S`This floor is measured in meters. Three knobs sit at its corner. Drag the middle one to change the width and the height. Make it cover exactly $60$ square meters.`,
        figure: { widget: 'numbers.area-product', params: { mode: 'whole', a: 8, b: 5, splitA: 20, splitB: 14 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'sixty' }, prompt: S`Set width times height to $60$.` },
        reveal: S`Meters times meters gives square meters, a new kind of quantity. The product counts unit squares: so many columns, each with the same number of squares.`
      },
      {
        type: 'predict', id: 'part-of-part',
        title: 'Take a part',
        body: S`A square garden has side $1$. A bed covers $\tfrac{3}{4}$ of its width and, for now, its full height.`,
        question: S`Cut the height to $\tfrac{2}{3}$. What happens to the area of the bed?`,
        figure: { widget: 'numbers.area-product', params: { mode: 'fraction', n1: 3, d1: 4, n2: 3, d2: 3 }, controls: [], readout: true },
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: S`It drops to $\tfrac{1}{2}$`, correct: true, feedback: S`$\tfrac{2}{3}$ of $\tfrac{3}{4}$ is $6$ cells of $12$.` },
            { text: 'It grows, because you multiply', feedback: S`A factor below $1$ keeps only a part of what was there.` },
            { text: S`It drops to $\tfrac{1}{12}$`, feedback: S`That subtracts $\tfrac{2}{3}$. Multiplying takes $\tfrac{2}{3}$ of the bed.` }
          ]
        },
        then: { set: { n2: 2 }, animate: true },
        reveal: S`Two of the three rows stay, so $\tfrac{2}{3}$ of $\tfrac{3}{4}$ remains: $\tfrac{1}{2}$ of the square.`
      },
      {
        type: 'idea', id: 'what-products-mean',
        title: 'What a product says',
        body: S`<p>One sign, several meanings. $4 \times 250$ g is four equal groups. $3 \text{ m} \times 2 \text{ m}$ is an area. $80$ km/h $\times\ 2$ h is a distance piling up at a steady rate.</p><p>A factor between $0$ and $1$ takes a part, so a positive quantity shrinks.</p>`
      },
      {
        type: 'check', id: 'which-length',
        title: 'Follow the units',
        question: S`Which calculations give a length in meters? Pick every one.`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$4$ boards $\times\ 2$ m per board`, correct: true, feedback: S`Boards cancel and meters remain.` },
            { text: S`$1.5$ m/s $\times\ 6$ s`, correct: true, feedback: S`Seconds cancel, leaving $9$ m.` },
            { text: S`$3$ m $\times\ 2$ m`, feedback: S`Meters times meters is an area, $6$ square meters.` },
            { text: S`$3$ m $+\ 2$ s`, feedback: S`A length and a time cannot be added at all.` }
          ]
        },
        reveal: S`Sums need matching units. Products combine units, and matching parts cancel.`
      },
      {
        type: 'discover', id: 'gap',
        title: 'Across zero',
        body: S`Drag the two points on the line. Put one on each side of zero, $8$ units apart.`,
        figure: { widget: 'numbers.line-jumps', params: { mode: 'distance', start: 2, jump: 3, jumps: 1, fixStart: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'cross-zero' }, prompt: S`Set the distance to $8$ across zero.` },
        reveal: S`Each point adds its own distance from zero, so $-3$ and $5$ are $3 + 5 = 8$ apart. The distance is written $|a - b|$: the size of the difference, whichever point you call first.`
      },
      {
        type: 'check', id: 'dive',
        title: 'Signed change',
        body: S`A diver moves from $-4$ m to $-19$ m. Count upward as positive.`,
        question: S`What is the signed change in meters, final position minus starting position?`,
        answer: {
          kind: 'number', accept: [-15], unit: 'm', verify: () => -19 - -4,
          feedback: {
            '15': S`The size is right. The diver went down, so the change is negative.`,
            '-23': S`Subtract the start, $-4$. That means adding $4$ to $-19$.`
          }
        },
        reveal: S`$-19 - (-4) = -15$. The sign records direction. The distance traveled is $15$ m.`
      },
      {
        type: 'check', id: 'two-divisions',
        title: 'Read the quotient',
        body: S`A car uses $10$ liters of fuel to drive $150$ km.`,
        question: S`Which unit belongs to each quotient?`,
        answer: {
          kind: 'slots',
          template: S`$150 \div 10 = 15$ {0}, and $10 \div 150 = 1/15$ {1}.`,
          tiles: ['km per liter', 'liters per km', 'km', 'liters'],
          solution: ['km per liter', 'liters per km'],
          feedback: {
            '0:liters per km': S`The order matters. Kilometers are on top, so they come first in the unit.`,
            '0:km': S`Dividing by liters keeps a "per liter" in the unit.`,
            '1:km per liter': S`Here the liters are on top.`,
            '1:liters': S`Dividing by kilometers leaves a "per km" in the unit.`
          }
        },
        reveal: S`The same two numbers answer two questions: how far one liter takes you, and how much fuel one kilometer needs.`
      },
      {
        type: 'define', id: 'division',
        title: 'Division',
        term: 'Quotient',
        symbol: S`$a \div b = q \iff bq = a$`,
        statement: S`The quotient $a \div b$ is the number $q$ that gives back $a$ when multiplied by $b$.`,
        hypotheses: [S`The divisor $b$ is not zero.`, S`The unit of $q$ is the unit of $a$ per unit of $b$.`]
      },
      {
        type: 'counterexample', id: 'zero',
        title: 'Divide by zero',
        claim: S`Every division has exactly one answer.`,
        body: S`The area stays $12$. Drag the corner to make the rectangle narrower.`,
        figure: { widget: 'lines.inverse-variation', params: { mode: 'inverse', area: 12, x: 4, family: false }, controls: [], readout: false },
        question: S`For width $0$, which height $q$ gives $0 \cdot q = 12$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'No number', correct: true, feedback: S`Zero times anything is zero, never $12$.` },
            { text: S`$0$`, feedback: S`$0 \cdot 0 = 0$, which is not $12$.` },
            { text: S`$12$`, feedback: S`$0 \cdot 12 = 0$, not $12$.` },
            { text: 'Every number', feedback: S`Try $q = 1$: $0 \cdot 1 = 0$, not $12$.` }
          ]
        },
        reveal: S`A rectangle of width $0$ has no area, however tall it is. So $12 \div 0$ has no value. For $0 \div 0$ every $q$ works, so no single value can be chosen.`,
        drops: S`The condition $b \neq 0$ is what guarantees one answer.`
      },
      {
        type: 'derive', id: 'fraction-divisor',
        title: 'Dividing by a fraction',
        body: S`How many $\tfrac{3}{4}$ m pieces fit in $6$ m?`,
        steps: [
          { tex: S`6 \text{ m} = 24 \text{ quarter meters}`, why: S`Each meter holds $4$ quarters.` },
          { tex: S`24 \div 3 = 8`, why: S`Each piece takes $3$ quarters.`, ask: S`How many quarters does one piece use?` },
          { tex: S`6 \div \tfrac{3}{4} = \dfrac{6 \cdot 4}{3} = 6 \cdot \tfrac{4}{3}`, why: S`You multiplied by $4$ and divided by $3$: that is multiplying by the reciprocal.` },
          { tex: S`\tfrac{3}{4} \cdot 8 = 6`, why: S`Eight pieces rebuild the whole length.` }
        ]
      },
      {
        type: 'check', id: 'bath',
        title: 'Judge before you compute',
        body: S`A tap delivers $9$ liters each minute. A bath holds $150$ liters.`,
        question: S`About how many minutes does it take to fill?`,
        answer: { kind: 'estimate', min: 0, max: 40, step: 0.5, value: 16.7, tolerance: 2, unit: 'min', verify: () => 150 / 9 },
        reveal: S`Liters divided by liters per minute leaves minutes: $150 \div 9 \approx 16.7$. Ten minutes gives $90$ liters and twenty gives $180$, so the answer lies between.`
      },
      {
        type: 'check', id: 'density',
        title: 'A lab measurement',
        body: S`A metal block of $100$ cm³ has a mass of $270$ g.`,
        question: S`What is the mass in grams of $40$ cm³ of the same metal?`,
        answer: {
          kind: 'number', accept: [108], unit: 'g', verify: () => (270 / 100) * 40,
          feedback: {
            '2.7': S`That is the mass of one cubic centimeter. Now take $40$ of them.`,
            '675': S`That divides the wrong way. A smaller block has less mass.`
          }
        },
        reveal: S`Divide for grams per cubic centimeter, $2.7$. Then multiply by $40$ cm³, and the volume units cancel.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Say whether a product means groups, an area, a rate piling up, or a part.',
          'Choose division by asking how much each gets, or how many fit.',
          'Check an answer by its units, and refuse to divide by zero.'
        ]
      }
    ]
  });

  register('equality-inverses', {
    objective: 'Tell which steps in an equation can be undone, and catch the solutions that other steps add or lose.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'undo-jump',
        title: 'Undo a jump',
        body: S`Start at $2$. The first jump adds $5$. Drag the end of the second jump until you are back at $2$.`,
        figure: { widget: 'numbers.line-jumps', params: { mode: 'add', start: 2, jump: 5, jump2: -3, jumps: 2, fixStart: true }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'cancel' }, prompt: S`Make the second jump undo the first.` },
        reveal: S`Subtracting $5$ undoes adding $5$, from any starting number. Solving an equation relies on steps like this. Some steps cannot be undone, and the next card shows one.`
      },
      {
        type: 'discover', id: 'square-both',
        title: 'Square both sides',
        body: S`Which $x$ makes $\sqrt{x + 3}$ equal to $x - 3$? Each side has its own graph, and the sides are equal where the graphs cross. Count the crossings, then press Square both sides.`,
        figure: { widget: 'algebra.radical-power', params: { mode: 'square', c: 3, d: 3, squared: 0 }, controls: ['squared'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'extra' }, prompt: S`Square both sides and watch the crossings.` },
        reveal: S`One crossing becomes two. Squaring adds the lower half of the curve, so $x = 1$ appears. It does not solve the original equation.`
      },
      {
        type: 'check', id: 'test-both',
        title: 'Keep the true one',
        question: S`Squaring gives the candidates $x = 1$ and $x = 6$. Which solve $\sqrt{x + 3} = x - 3$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`Only $x = 6$`, correct: true, feedback: S`$\sqrt{9} = 3$ and $6 - 3 = 3$.` },
            { text: S`Only $x = 1$`, feedback: S`$\sqrt{4} = 2$, but $1 - 3 = -2$.` },
            { text: 'Both', feedback: S`Put $1$ into the original: the root is $2$, but $1 - 3 = -2$.` },
            { text: 'Neither', feedback: S`Put $6$ into the original: both sides are $3$.` }
          ]
        },
        reveal: S`A square cannot tell $2$ from $-2$, so test each candidate in the equation you started with.`
      },
      {
        type: 'predict', id: 'divide-by-x',
        title: 'Divide by x',
        body: S`Take $x^2 = 5x$. A classmate divides both sides by $x$ and gets $x = 5$.`,
        question: S`Did the step keep every solution?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`No, it lost $x = 0$`, correct: true, feedback: S`$0^2 = 5 \cdot 0$, so $0$ is a solution too.` },
            { text: 'Yes, both sides were treated alike', feedback: S`Try $x = 0$ in the original. It works, yet it vanished.` },
            { text: S`No, it added $x = 5$`, feedback: S`$25 = 25$, so $5$ belongs to the original.` }
          ]
        },
        reveal: S`Dividing by $x$ assumes $x \neq 0$. Rewrite as $x(x - 5) = 0$ and both solutions survive.`
      },
      {
        type: 'idea', id: 'one-way',
        title: 'Two kinds of step',
        body: '<p>If two numbers are equal, the same step keeps them equal: $a = b$ gives ${a + 3 = b + 3}$ and ${a^2 = b^2}$.</p><p>The way back can fail. From ${a + 3 = b + 3}$ you do get $a = b$. From ${a^2 = b^2}$ you may not: $3$ and $-3$ both square to $9$.</p>'
      },
      {
        type: 'discover', id: 'trim',
        title: 'Make a square reversible',
        body: S`The blue curve is $y = x^2 - 2$. Its red mirror image swaps input and output. Drag the two knobs on the $x$-axis to keep fewer inputs, until no two of them share an output.`,
        figure: { widget: 'functions.inverse-mirror', params: { fn: 'square', lo: -3, hi: 3, x: 1 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'one-to-one' }, prompt: S`Keep one input for each output.` },
        hint: S`Cut away one side of the parabola.`,
        reveal: S`With only one side kept, each height comes from one input, so the step can be undone. For $x \ge 0$, take the height, add $2$, and take the square root: $\sqrt{y + 2}$. The set of inputs you keep is the <strong>domain</strong>.`
      },
      {
        type: 'define', id: 'injective',
        title: 'One-to-one',
        term: 'One-to-one function',
        symbol: S`$f(a) = f(b) \implies a = b$`,
        statement: S`A function is one-to-one on a set when different inputs from that set always give different outputs. Only such a step can be undone.`,
        hypotheses: [S`The set of inputs is stated.`, S`Both $a$ and $b$ lie in that set.`]
      },
      {
        type: 'check', id: 'sort-steps',
        title: 'Which can be undone?',
        question: S`Which steps keep exactly the same solutions for every real equation? Pick every one.`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`Add $7$ to both sides`, correct: true, feedback: S`Subtracting $7$ undoes it.` },
            { text: S`Divide both sides by $-2$`, correct: true, feedback: S`Multiplying by $-2$ undoes it.` },
            { text: S`Multiply both sides by $0$`, feedback: S`It turns everything into $0 = 0$, and nothing recovers the start.` },
            { text: S`Square both sides`, feedback: S`$x = 2$ becomes $x^2 = 4$, which also allows $-2$.` }
          ]
        },
        reveal: S`A step is reversible when another step takes you back.`
      },
      {
        type: 'check', id: 'order-inverse',
        title: 'Undo in reverse',
        question: S`The rule $3x - 4$ gives the output $17$. Put the steps that undo the rule and find $x$ in order.`,
        answer: {
          kind: 'order',
          items: [
            S`Start with the output $17$.`,
            S`Add $4$ to reach $21$.`,
            S`Divide by $3$ to reach $7$.`,
            S`Check: $3 \cdot 7 - 4 = 17$.`
          ],
          feedback: {
            0: S`Begin from the known output.`,
            1: S`The rule multiplied first and subtracted last, so undo the subtraction first.`,
            2: S`After removing the $-4$, undo the multiplication.`
          }
        },
        reveal: S`You peel the rule from the outside in, like taking off a coat before a shirt.`
      },
      {
        type: 'counterexample', id: 'same-op',
        title: 'Same to both sides',
        claim: S`Doing the same thing to both sides never changes the solutions.`,
        body: S`Multiply both numbers on the upper line by a number you choose. The lower line shows the results.`,
        figure: { widget: 'lines.inequality', params: { kind: 'pair', lo: 2, hi: 5, op: 'multiply', k: 1 }, controls: ['k'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'lost' }, prompt: S`Find the multiplier that sends both numbers to one point.` },
        reveal: S`Multiplying by $0$ sends every number to $0$, and nothing tells you where it came from. The equation $x = 2$ turns into $0 = 0$, which every number satisfies. One solution became infinitely many.`,
        drops: S`The step must be one you can undo. Multiplying by $0$ is not.`
      },
      {
        type: 'derive', id: 'zero-product',
        title: 'Why factoring loses nothing',
        body: S`Solve $x^2 = 5x$ safely.`,
        steps: [
          { tex: S`x^2 - 5x = 0`, why: S`Subtracting $5x$ is reversible.` },
          { tex: S`x(x - 5) = 0`, why: S`Both forms agree for every $x$.`, ask: S`What common factor is there?` },
          { tex: S`x = 0 \text{ or } x = 5`, why: S`A product of real numbers is zero exactly when a factor is zero.` }
        ]
      },
      {
        type: 'check', id: 'how-many',
        title: 'A rule that folds',
        body: 'Two lab temperatures $T$, in degrees, satisfy ${(T - 20)^2 = 16}$.',
        question: S`What is the sum of the two temperatures?`,
        answer: {
          kind: 'number', accept: [40], verify: () => (20 + 4) + (20 - 4),
          feedback: { '24': S`A square hides a sign: $T - 20$ can be $4$ or $-4$.`, '8': S`Add the two temperatures themselves, $24$ and $16$.` }
        },
        hint: 'What can a number be if its square is 16?',
        reveal: S`$T = 24$ or $T = 16$, so the sum is $40$, twice the center.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Say whether a step can be undone before you rely on it.',
          'Test candidates after squaring, and check the zero case before dividing by a variable.',
          'Keep fewer inputs so that squaring can be undone.'
        ]
      }
    ]
  });

  register('functions-and-representations', {
    objective: 'Say what makes a rule a function, and what a table or graph can and cannot tell you.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'break-it',
        title: 'Break the rule',
        body: S`Arrows go from inputs in $A$ to outputs in $B$. This picture is a <strong>function</strong>, because each input has exactly one arrow. Change it so that it stops being a function.`,
        figure: { widget: 'algebra.function-arrows', params: { mode: 'one', nA: 3, nB: 3, badges: 'function' }, controls: ['extra'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'not-a-function' }, prompt: S`Give one input two outputs.` },
        reveal: S`A function promises one output for each input. A second arrow from $1$ breaks that promise, since you can no longer say what $1$ becomes.`
      },
      {
        type: 'check', id: 'shared-output',
        title: 'Shared outputs',
        question: S`Which of these are functions from people to numbers? Pick every one.`,
        answer: {
          kind: 'multi',
          options: [
            { text: 'Each person to their age in years today', correct: true, feedback: S`One age each. Two people may share it.` },
            { text: 'Each person to the number of siblings they have', correct: true, feedback: S`Zero counts as one answer too.` },
            { text: 'Each person to their phone numbers', feedback: S`Someone may have two numbers or none.` },
            { text: 'Each person to the ages of their children', feedback: S`A parent of two has two ages, and others have none.` }
          ]
        },
        reveal: S`Many inputs may share one output. One input may not have two.`
      },
      {
        type: 'define', id: 'function',
        title: 'Function',
        term: 'Function',
        symbol: S`$f : D \to Y$`,
        statement: S`A function assigns exactly one output $f(x)$ in $Y$ to every input $x$ in its domain $D$. The domain is part of the function.`,
        hypotheses: [S`Every input in $D$ gets an output.`, S`No input gets two outputs.`]
      },
      {
        type: 'predict', id: 'table',
        title: 'Two points, two rules',
        body: S`A table shows $f(0) = 1$ and $f(1) = 3$. One rule that fits is $1 + 2x$.`,
        question: S`Must $f(2)$ equal $5$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, other rules fit the same table', correct: true, feedback: S`$1 + 2x + x(x - 1)$ fits both rows and gives $7$ at $x = 2$.` },
            { text: 'Yes, the table fixes a line', feedback: S`A line is an assumption you add. The table holds only two rows.` },
            { text: 'No, a table is not a function', feedback: S`The table is a function on the inputs $0$ and $1$.` }
          ]
        },
        reveal: S`Data limit the possible rules but rarely pin one down. Choosing a line is a modeling decision.`
      },
      {
        type: 'check', id: 'hidden',
        title: 'Another fit',
        body: S`Let $g(x) = 1 + 2x + 3x(x - 1)$. It matches both rows of the table.`,
        question: S`What is $g(3)$?`,
        answer: {
          kind: 'number', accept: [25], verify: () => 1 + 2 * 3 + 3 * 3 * (3 - 1),
          feedback: { '7': S`That is $1 + 2x$ alone. Add $3x(x - 1) = 18$.` }
        },
        reveal: S`$1 + 6 + 18 = 25$, far from the line's $7$.`
      },
      {
        type: 'discover', id: 'machine',
        title: 'Find two that match',
        body: S`The rule of this machine is hidden. Press inputs until two of them give the same output.`,
        figure: { widget: 'algebra.function-machine', params: { rule: 'square' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'same-output' }, prompt: S`Find two inputs with equal outputs.` },
        reveal: S`The rule is $x^2 + 1$, so opposite inputs such as $-2$ and $2$ land on the same output. It is still a function. It cannot be run backwards, because the output $5$ does not say which input you pressed.`
      },
      {
        type: 'counterexample', id: 'domain',
        title: 'Which inputs are allowed?',
        claim: S`A formula gives an output for every real number you put in.`,
        question: S`Take $f(x) = \dfrac{1}{x - 4}$. Which input breaks the claim?`,
        answer: {
          kind: 'number', accept: [4], verify: () => { for (let x = -50; x <= 50; x++) if (!Number.isFinite(1 / (x - 4))) return x; return NaN; },
          feedback: { '0': S`At $0$ the value is $-\tfrac{1}{4}$, which is fine. Look at the denominator.`, '-4': S`At $-4$ the denominator is $-8$, which is fine.` }
        },
        reveal: S`At $x = 4$ the denominator is zero, so no output exists. Every other real number works.`,
        drops: S`A formula needs its domain, the set of inputs it accepts. Here that is every real number except $4$.`
      },
      {
        type: 'check', id: 'scooter',
        title: 'Read a formula',
        body: S`A scooter ride of $x$ km costs $2 + 0.5x$ USD. The graph shows this line.`,
        figure: { widget: 'lines.slope-intercept', params: { mode: 'form', drag: 'triangle', m: 0.5, b: 2, x0: 0, run: 4 }, controls: [], readout: false },
        question: S`What do $2$ and $0.5$ mean?`,
        answer: {
          kind: 'slots',
          template: '$2$ is the {0}, and $0.5$ is the {1}.',
          tiles: ['starting fee', 'cost per km', 'number of km', 'total cost'],
          solution: ['starting fee', 'cost per km'],
          feedback: {
            '0:cost per km': S`$2$ is paid once, even for $0$ km.`,
            '1:starting fee': S`$0.5$ is paid again for every km.`,
            '1:number of km': S`The number of km is $x$.`,
            '0:total cost': S`The total is the whole expression, $2 + 0.5x$.`
          }
        },
        reveal: S`At $0$ km the graph has height $2$. It climbs $2$ for every $4$ km, which is $0.5$ per km. The story uses only $x \ge 0$, although the formula accepts negative numbers. The same shape serves many stories once you name the units.`
      },
      {
        type: 'limits', id: 'vertical',
        title: 'Check a graph',
        body: S`The blue curve is $y = x^2 - 2$. Its red mirror image is $y^2 = x + 2$. Is the red curve the graph of a function of $x$?`,
        figure: { widget: 'functions.inverse-mirror', params: { fn: 'square', x: 2, lo: -2.4, hi: 2.4, showDomain: false }, controls: [], readout: false, locked: true },
        tests: [
          { name: 'Upright line', result: S`At $x = 2$ the dashed upright line meets the red curve twice, at $y = 2$ and $y = -2$. So it is not a function of $x$.` },
          { name: 'Keep one half', result: S`With $y \ge 0$ only $y = \sqrt{x + 2}$ is left, one output for each input.` },
          { name: 'Domain', result: S`No real $y$ exists when $x < -2$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Decide whether a rule gives exactly one output for every allowed input.',
          'State the domain along with the formula.',
          'Treat a table as evidence, and name the assumption that fills the gaps.'
        ]
      }
    ]
  });

  register('rates-ratios-and-scaling', {
    objective: 'Compare quantities against the right reference, and know how lengths, areas, and rates scale.',
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'one-more-cup',
        title: 'One more cup of each',
        body: S`A drink has $2$ cups of syrup and $3$ cups of water. You add one cup of each.`,
        question: S`How does the taste change?`,
        figure: { widget: 'algebra.ratio-mixer', params: { ta: 2, tb: 3, a: 2, b: 3 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It gets sweeter', correct: true, feedback: S`The extra pair is half syrup, more than the $\tfrac{2}{5}$ in the drink.` },
            { text: 'It stays the same', feedback: S`There is still one cup more water, but taste follows the share of syrup: $\tfrac{2}{5}$ before and $\tfrac{3}{7}$ after.` },
            { text: 'It gets weaker', feedback: S`The water grew by a third, and the syrup grew by half.` }
          ]
        },
        then: { set: { a: 3, b: 4 }, animate: true },
        reveal: S`Adding the same amount keeps the difference and changes the ratio. To keep the taste, multiply both amounts by the same number: $4 : 6$ or $8 : 12$.`
      },
      {
        type: 'discover', id: 'lose-a-quarter',
        title: 'Up and down by the same percent',
        body: S`A value of $200$ rises by $20\%$ and then falls by $20\%$, and it ends below $200$. Change both percents, keep them equal, and make the total loss exactly one quarter.`,
        figure: { widget: 'numbers.percent-bar', params: { mode: 'change', base: 200, p1: 20, p2: -20, steps: 2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'quarter' }, prompt: S`Rise and fall by the same percent, and lose $25\%$ in total.` },
        hint: 'Try larger percents. The second one acts on a larger value.',
        reveal: S`Up $50\%$ and down $50\%$ gives $200 \cdot 1.5 \cdot 0.5 = 150$. The rise is half of $200$, and the fall is half of $300$, so the two percents have different bases.`
      },
      {
        type: 'idea', id: 'factors',
        title: 'Think in factors',
        body: S`<p>Write a percent change as a decimal $r$: $0.2$ for a rise of $20\%$, and $-0.2$ for a fall. The change multiplies by $1 + r$, so by $1.2$ or by $0.8$.</p><p>For changes in a row, multiply the factors. Do not add the percents.</p><p>A <strong>rate</strong> compares quantities with units, such as km per hour.</p>`
      },
      {
        type: 'check', id: 'two-falls',
        title: 'Two falls in a row',
        body: S`A phone loses $20\%$ of its value in each of two years.`,
        question: S`What percent of the price is left?`,
        answer: {
          kind: 'number', accept: [64], unit: '%', verify: () => 100 * 80 * 80 / 10000,
          feedback: {
            '60': S`That takes both losses from the full price. The second loss is $20\%$ of the $80\%$ that is left.`,
            '36': S`That is the loss. The question asks what is left.`,
            '80': S`That is after one year. Multiply by $0.8$ once more.`
          }
        },
        hint: S`Start from $100$ and multiply by $0.8$ twice.`,
        reveal: S`$0.8 \cdot 0.8 = 0.64$, so $64\%$ is left. The second fall is smaller in USD, because it starts from less.`
      },
      {
        type: 'check', id: 'trip',
        title: 'Slow for longer',
        body: S`You drive for $2$ hours at $30$ km/h and then for $1$ hour at $60$ km/h.`,
        question: S`What is the average speed for the whole trip, in km/h?`,
        answer: {
          kind: 'number', accept: [40], unit: 'km/h', verify: () => (2 * 30 + 1 * 60) / (2 + 1),
          feedback: { '45': S`That gives both speeds the same weight. You spend twice as long at $30$ km/h.`, '120': S`That is the distance in km. Divide it by the total time.` }
        },
        hint: 'Total distance over total time.',
        reveal: S`The two parts cover $60$ km each, so $120$ km in $3$ hours is $40$ km/h. The plain average of two different speeds is right only when they last equally long.`
      },
      {
        type: 'discover', id: 'similar',
        title: 'Grow a shape',
        body: S`Stretch the triangle until the large one holds exactly nine small ones.`,
        figure: { widget: 'geometry.similar-triangles', params: { scene: 'tiles', k: 2 }, controls: ['k'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'nine' }, prompt: S`Fit nine small triangles.` },
        reveal: S`Every side grew by $3$ and the area by $9 = 3^2$. Area uses two directions at once.`
      },
      {
        type: 'define', id: 'proportional',
        title: 'Proportional',
        term: 'Proportional relation',
        symbol: S`$y = kx$`,
        statement: S`Two quantities are proportional when $y = kx$ for a fixed constant $k$: the ratio $y/x$ stays the same whenever $x \neq 0$.`,
        hypotheses: [S`$k$ is one fixed number for all pairs.`, S`There is no starting amount: $x = 0$ gives $y = 0$.`]
      },
      {
        type: 'counterexample', id: 'offset',
        title: 'Steady, but not proportional',
        claim: S`A steady rate means proportional quantities.`,
        body: S`Solid line: a ride for $1$ USD plus $0.5$ USD per km. Dashed line: the same rate, no fee.`,
        figure: { widget: 'lines.slope-intercept', params: { mode: 'form', drag: 'triangle', m: 0.5, b: 1, x0: 2, run: 2, names: false, ghost: true, gm: 0.5, gb: 0 }, controls: [], readout: false, locked: true },
        question: S`The price for $4$ km is how many times the price for $2$ km?`,
        answer: {
          kind: 'choice', keepOrder: true,
          options: [
            { text: S`$1$`, feedback: S`That is the difference in USD, $3 - 2$. Divide the prices.` },
            { text: S`$1.5$`, correct: true, feedback: S`The prices are $3$ and $2$ USD, and $3 \div 2 = 1.5$.` },
            { text: S`$2$`, feedback: S`That fits the dashed line. With the fee the prices are $3$ and $2$ USD.` },
            { text: S`$3$`, feedback: S`That is the price for $4$ km. Divide it by the price for $2$ km.` }
          ]
        },
        reveal: S`Twice the distance costs only $1.5$ times as much, because the fee is paid once. On the dashed line, twice the distance costs twice as much.`,
        drops: S`Proportional quantities also need a zero starting value.`
      },
      {
        type: 'check', id: 'cubes',
        title: 'Scale a volume',
        body: S`A sculptor doubles every length of a statue made of the same material.`,
        question: S`By which factors do length, surface area, and mass grow?`,
        answer: {
          kind: 'slots',
          template: 'Length times {0}, surface area times {1}, mass times {2}.',
          tiles: ['2', '4', '8', '6'],
          solution: ['2', '4', '8'],
          feedback: {
            '1:2': S`Area grows in two directions: $2^2$.`,
            '2:4': S`Mass follows volume, which grows in three directions.`,
            '2:6': S`Multiply the factors, do not add them: $2 \cdot 2 \cdot 2$.`
          }
        },
        reveal: S`Powers $1$, $2$, $3$ of the scale factor. This is why large animals need thicker legs for their weight.`
      },
      {
        type: 'check', id: 'paint',
        title: 'Judge a scale-up',
        body: S`A wall $3$ m wide needs $2$ L of paint. A larger wall is $9$ m wide and has the same shape, so its height grew by the same factor.`,
        question: S`About how many liters does the larger wall need?`,
        answer: { kind: 'estimate', min: 0, max: 40, step: 1, value: 18, tolerance: 2, unit: 'L', verify: () => 2 * (9 / 3) ** 2 },
        reveal: S`Paint covers area. Width times $3$ means area times $9$: $18$ L.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Compare mixtures by ratio, and multiply the factors of percent changes.',
          'Average speed by total distance over total time.',
          'Scale lengths by $s$, areas by $s^2$, and volumes by $s^3$.'
        ]
      }
    ]
  });

  register('structures-and-transformations', {
    objective: 'Test whether order matters, and spot the structure that two different settings share.',
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'socks',
        title: 'Socks and shoes',
        body: S`Start with $3$. One machine doubles, the other adds $1$.`,
        question: S`Does the order of the two machines change the result?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`Yes, you get $7$ or $8$`, correct: true, feedback: S`Double first: $6 + 1 = 7$. Add first: $4 \cdot 2 = 8$.` },
            { text: 'No, both give 7', feedback: S`Add $1$ first, then double: $4 \cdot 2$.` },
            { text: S`No, since $ab = ba$`, feedback: S`That rule is about multiplying numbers. These are actions.` }
          ]
        },
        reveal: S`Socks then shoes is not shoes then socks. Actions can care about order even when numbers do not.`
      },
      {
        type: 'discover', id: 'meeting',
        title: 'Where the orders agree',
        body: S`Here $g$ adds $2$ and $f$ squares. Drag the input $x$ until both orders give the same output.`,
        figure: { widget: 'functions.composition', params: { x: 1, g: 'plus', f: 'square' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'agree' }, prompt: S`Find an input where both orders match.` },
        reveal: S`Only $x = -\tfrac{1}{2}$ works: $(x + 2)^2 = x^2 + 2$ gives $4x = -2$. Agreeing at one input does not make the two rules equal.`
      },
      {
        type: 'define', id: 'compose',
        title: 'Composition',
        term: 'Composition of functions',
        symbol: S`$(f \circ g)(x) = f(g(x))$`,
        statement: S`Apply $g$ first, then $f$ to the result. In general $f \circ g \neq g \circ f$.`,
        hypotheses: [S`$x$ is in the domain of $g$.`, S`$g(x)$ is in the domain of $f$.`]
      },
      {
        type: 'check', id: 'evaluate',
        title: 'Inside out',
        question: S`With $f(x) = 2x$ and $g(x) = x - 5$, what is $(f \circ g)(9)$?`,
        answer: {
          kind: 'number', accept: [8], verify: () => 2 * (9 - 5),
          feedback: { '13': S`That applies $f$ first. The one written nearest to $x$ acts first.`, '72': S`That multiplies $f(9) = 18$ by $g(9) = 4$. The circle means one after the other: put $g(9)$ into $f$.`, '4': S`That is $g(9)$. Now apply $f$ to it.` }
        },
        reveal: S`$g(9) = 4$ and $f(4) = 8$.`
      },
      {
        type: 'discover', id: 'mirrors',
        title: 'Two flips make a turn',
        body: S`Reflect the tile in one mirror, then in the other. Drag the knob to set the angle, then press the button. Make a quarter turn.`,
        figure: { widget: 'geometry.rigid-motions', params: { mode: 'mirrors', phi: 35, pass: 0 }, controls: ['reflect'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'quarter-turn' }, prompt: S`Turn the tile by $90$ degrees.` },
        reveal: S`Mirrors at $45$ degrees make a turn of $90$. The turn is twice the angle between them, and swapping their order turns the other way.`
      },
      {
        type: 'check', id: 'square-symmetry',
        title: 'What stays the same?',
        question: S`Which turns about the center put a square back onto itself? Pick every one.`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$90$ degrees`, correct: true, feedback: S`Each corner moves to the next corner.` },
            { text: S`$180$ degrees`, correct: true, feedback: S`Opposite corners swap.` },
            { text: S`$45$ degrees`, feedback: S`The corners now point where the middles of the sides were, and they stick out past the old edge.` },
            { text: S`$60$ degrees`, feedback: S`That turn fits a regular hexagon, not a square.` }
          ]
        },
        reveal: S`A <strong>symmetry</strong> is a move that leaves the object looking unchanged. A square allows quarter turns and nothing smaller.`
      },
      {
        type: 'idea', id: 'structure',
        title: 'Same rules, new objects',
        body: S`<p>A <strong>structure</strong> is a set of objects with operations that obey stated rules.</p><p>Turns of a square combine like adding hours on a clock. An argument carries over only if every rule it uses still holds.</p>`
      },
      {
        type: 'check', id: 'clock',
        title: 'Turns like hours',
        body: S`Count quarter turns on a clock with $4$ hours. Press Clock to wind up $7$ of them.`,
        figure: { widget: 'numbers.clock', params: { m: 4, a: 7, sum: false, wrap: 0 }, controls: ['wrap'], readout: false },
        question: S`Where do $7$ quarter turns end up?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`Same as $3$ turns`, correct: true, feedback: S`Four turns change nothing, so $7 = 4 + 3$ leaves $3$.` },
            { text: S`Same as $1$ turn`, feedback: S`Take away one full round: $7 - 4 = 3$. One turn is missing before the next round is complete.` },
            { text: 'Back at the start', feedback: S`That needs a multiple of $4$, such as $8$.` }
          ]
        },
        reveal: S`Only the remainder after dividing by $4$ matters.`
      },
      {
        type: 'counterexample', id: 'square-sum',
        title: 'Borrowing a rule',
        claim: S`Squaring respects addition: $(a + b)^2 = a^2 + b^2$.`,
        question: S`At $a = 2$ and $b = 3$, how much larger is the left side?`,
        answer: {
          kind: 'number', accept: [12], verify: () => (2 + 3) ** 2 - (2 ** 2 + 3 ** 2),
          feedback: { '25': S`That is the left side. Subtract $13$.`, '13': S`That is the right side.` }
        },
        reveal: S`The gap is $2ab = 12$. It vanishes only when $ab = 0$.`,
        drops: S`Multiplying by a number respects sums, but squaring does not.`
      },
      {
        type: 'check', id: 'sum-order',
        title: 'Prove that order matters',
        body: S`Let $f(x) = x + 1$ and $g(x) = 2x$. Show that $f \circ g$ and $g \circ f$ are different.`,
        question: S`Put the steps in order.`,
        answer: {
          kind: 'order',
          items: [
            S`Apply $g$ first: $f(g(x)) = 2x + 1$`,
            S`Now the other order: $g(f(x)) = 2x + 2$`,
            S`Subtract the two results: $1$ for every $x$`,
            S`A difference of $1$ is never $0$, so $f \circ g \neq g \circ f$`
          ],
          feedback: {
            0: S`Begin with one composition. The line that says "the other order" comes after it.`,
            1: S`You need both results before you can subtract them.`,
            2: S`The conclusion uses the difference, so find the difference first.`
          }
        },
        reveal: S`The two rules give different outputs for every input. One such input would already be enough to show that they are different.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Test the order before you rearrange actions or functions.',
          'Name what a transformation leaves unchanged.',
          'Carry an argument to a new setting only after checking its rules hold there.'
        ]
      }
    ]
  });

  register('models-evidence-and-limits', {
    objective: 'Decide what an example, a counterexample, a proof, and a check on a model can each tell you.',
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'odd-squares',
        title: 'Add odd numbers',
        body: S`Each colored layer is one odd number of dots: $1$, then $3$, then $5$.`,
        figure: { widget: 'reasoning.sum-of-odds', params: { n: 3, fold: 1 }, controls: ['n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'thirty-six' }, prompt: S`Add layers until the total is $36$.` },
        reveal: S`Six odd numbers make a square of side $6$. Every total along the way was a square too: $1, 4, 9, 16, 25, 36$.`
      },
      {
        type: 'predict', id: 'circle-regions',
        title: 'Another pattern',
        body: S`<p>Put points on a circle, join every pair with a straight line, and count the regions inside. No three lines meet at one inner point. The figure shows $4$ points.</p><p>$2, 3, 4, 5$ points give $2, 4, 8, 16$ regions.</p>`,
        question: S`How many regions do $6$ points give?`,
        figure: { html: S`<svg viewBox="0 0 320 180" role="img" aria-label="Four points on a circle, joined by six straight lines. The regions inside are numbered from 1 to 8." style="display:block;width:100%;max-width:200px;height:auto;margin:0 auto" fill="none" stroke="currentColor" stroke-width="2"><circle cx="160" cy="90" r="82"/><path d="M102 32H218V148H102ZM102 32L218 148M218 32L102 148"/><g fill="currentColor" stroke="none"><circle cx="102" cy="32" r="6"/><circle cx="218" cy="32" r="6"/><circle cx="218" cy="148" r="6"/><circle cx="102" cy="148" r="6"/></g><g fill="currentColor" stroke="none" font-size="19" font-weight="600" text-anchor="middle"><text x="160" y="27">1</text><text x="230" y="97">2</text><text x="160" y="167">3</text><text x="90" y="97">4</text><text x="160" y="63">5</text><text x="194" y="97">6</text><text x="160" y="131">7</text><text x="126" y="97">8</text></g></svg>` },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$32$`, feedback: S`Doubling fits every case so far. The sixth point still gives only $31$ regions.` },
            { text: S`$31$`, correct: true, feedback: S`The doubling stops here, one region short.` },
            { text: S`$24$`, feedback: S`The count keeps growing faster than that. It reaches $31$, one short of doubling.` }
          ]
        },
        reveal: S`The count is $1$, plus one for each line, plus one for each inner crossing. Six points give $15$ lines and $15$ crossings: $1 + 15 + 15 = 31$. Four matching cases did not make doubling the rule.`
      },
      {
        type: 'idea', id: 'what-cases-do',
        title: 'What cases can do',
        body: S`<p>You have met two patterns. One keeps going forever. One breaks at the sixth point. From the first few cases they look equally convincing.</p><p>Matching cases <strong>suggest</strong> a claim about all cases. They cannot settle it, because the next case is still untested. A single case that fails <strong>does</strong> settle it: the claim is false.</p>`
      },
      {
        type: 'check', id: 'one-example',
        title: 'When one example is enough',
        question: 'Which statements can a single example establish? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Some prime number is even.', correct: true, feedback: S`One more fits. The word "some" asks for a single case, and $2$ is prime and even.` },
            { text: 'The claim "every odd number is prime" is false.', correct: true, feedback: S`One more fits. To show that an "every" claim is false, one failing case such as $9$ is enough.` },
            { text: S`Every multiple of $4$ is even.`, feedback: S`"Every multiple of $4$" covers infinitely many cases. Checking $4$, $8$, and $12$ leaves the rest open.` },
            { text: S`No square number ends in $7$.`, feedback: S`"No square" speaks about all squares at once. An example can only show one square that behaves.` }
          ]
        },
        hint: 'Look for the words that count cases: some, every, no.',
        reveal: S`"Some" needs one case that works. The denial of "every" needs one case that fails. "Every" and "no" need an argument that covers all cases.`
      },
      {
        type: 'discover', id: 'staircases',
        title: 'Cover every case at once',
        body: S`This staircase holds $1 + 2 + 3 + 4 + 5$ squares. A second copy stands beside it.`,
        figure: { widget: 'reasoning.triangular-pairing', params: { n: 5, join: 0 }, readout: false },
        answer: { kind: 'manipulate', goal: { named: 'joined' }, prompt: 'Turn the copy and fit the two staircases together.' },
        reveal: S`They form a full rectangle. Change the number of steps and it happens again, because the row that lacks $k$ squares always receives $k$. The picture uses no special property of $5$.`
      },
      {
        type: 'define', id: 'proof',
        title: 'Proof',
        term: 'Proof',
        statement: 'A proof of a claim about every case is a chain of statements. It starts from the assumptions and reaches the claim, and it applies to each case the claim covers.',
        hypotheses: ['Every assumption is stated.', 'Each step follows from earlier steps or known facts.', 'No step relies on a feature that only some cases have.']
      },
      {
        type: 'check', id: 'write-it-down',
        title: 'Write down what you saw',
        body: S`Two staircases with $n$ steps form one rectangle. The figure starts with $n = 6$.`,
        question: 'Fill in the sides of the rectangle for any number of steps.',
        figure: { widget: 'reasoning.triangular-pairing', params: { n: 6, join: 1, ask: true }, controls: ['n'], readout: false },
        then: { set: { ask: false } },
        answer: {
          kind: 'slots',
          template: S`$2\,(1 + 2 + \cdots + n) = {0} \cdot ({1})$`,
          tiles: ['2n', 'n - 1', 'n', 'n + 1'],
          solution: ['n', 'n + 1'],
          also: [['n + 1', 'n']],
          feedback: {
            '1:n - 1': S`Count the bottom row of the rectangle. One staircase gives $n$ squares, and the other adds one more.`,
            '0:n - 1': S`Count the rows of the rectangle. There is one for each step of the staircase.`,
            '0:2n': S`The left side already counts both staircases. Count the rows and the columns of the rectangle.`,
            '1:2n': S`The left side already counts both staircases. Count the rows and the columns of the rectangle.`
          }
        },
        hint: 'Count the rows, then the columns.',
        reveal: S`The rectangle has $n$ rows and $n + 1$ columns. Half of it is one staircase: $1 + 2 + \cdots + n = \tfrac{1}{2}n(n+1)$.`
      },
      {
        type: 'check', id: 'forty',
        title: 'Use the formula',
        question: S`What is $1 + 2 + 3 + \cdots + 40$?`,
        answer: {
          kind: 'number', accept: [820], tolerance: 0,
          verify: () => Array.from({ length: 40 }, (_, i) => i + 1).reduce((sum, k) => sum + k, 0),
          feedback: {
            1640: 'That fills the whole rectangle, which holds two staircases. Take half.',
            800: S`That comes from a $40 \times 40$ square. The rectangle is one column wider.`,
            780: S`That is the sum up to $39$. The last step of $40$ is missing.`
          }
        },
        hint: S`The rectangle measures $40$ by $41$.`,
        reveal: S`$\tfrac{1}{2} \cdot 40 \cdot 41 = 820$. Nobody had to test the case $40$. The proof had covered it already.`
      },
      {
        type: 'check', id: 'even-squares',
        title: 'Build a proof',
        question: S`Prove that the square of every even number is divisible by $4$. Put the steps in order.`,
        answer: {
          kind: 'order',
          items: [
            S`Let $m$ be any even number.`,
            S`Then $m = 2k$ for some integer $k$.`,
            S`Squaring gives $m^2 = 4k^2$.`,
            S`Since $k^2$ is an integer, $4$ divides $m^2$.`
          ],
          feedback: {
            0: S`Introduce $m$ before you say anything about it.`,
            1: 'Use the meaning of "even" first. It turns a word into an equation you can work with.',
            2: S`The last line needs $m^2$ written as a multiple of $4$. Do that first.`
          }
        },
        reveal: S`The word "any" carries the weight. The steps use one fact about $m$, that it is even, so they hold for every even number.`
      },
      {
        type: 'check', id: 'break-the-rule',
        title: 'Break a promise',
        body: S`A league promises: "If it rains ($P$), the match is moved ($Q$)." The lamp glows while the promise is kept.`,
        figure: { widget: 'reasoning.implication-switch', params: { p: true, q: true }, readout: false },
        answer: { kind: 'manipulate', goal: { named: 'broken' }, prompt: 'Find the one case in which the promise is broken.' },
        hint: 'On a dry day the promise says nothing. Keep the rain.',
        reveal: S`Only rain without a moved match breaks it. A counterexample to "if $P$ then $Q$" must do two jobs: meet the condition $P$ and miss the conclusion $Q$.`
      },
      {
        type: 'counterexample', id: 'twelve',
        title: 'Test a claim',
        claim: S`If a number is divisible by $2$ and by $6$, then it is divisible by $12$.`,
        question: 'Which number shows that the claim is false?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$18$`, correct: true, feedback: S`$18 = 2 \cdot 9 = 6 \cdot 3$, and $18 \div 12$ leaves a remainder of $6$.` },
            { text: S`$24$`, feedback: S`$24$ is divisible by $2$, $6$, and $12$. It agrees with the claim.` },
            { text: S`$10$`, feedback: S`$10$ is not divisible by $6$, so the claim says nothing about it.` },
            { text: S`$9$`, feedback: S`$9$ is not divisible by $2$, so the claim says nothing about it.` }
          ]
        },
        hint: S`Meet both conditions first. Then check $12$.`,
        reveal: S`$18$ meets both conditions and misses the conclusion.`,
        drops: S`The two divisors must share no factor. Divisibility by $3$ and by $4$ does give divisibility by $12$. Here $2$ already divides $6$, so the first condition adds nothing.`
      },
      {
        type: 'limits', id: 'model-checks',
        title: 'Check a model',
        body: S`A model describes the world, so no proof can confirm it. Test it. For braking distance, take $d = \dfrac{v^2}{2a}$, with speed $v$ and constant braking $a$.`,
        tests: [
          { name: 'Units', result: S`$\dfrac{\text{m}^2/\text{s}^2}{\text{m}/\text{s}^2} = \text{m}$, a distance.` },
          { name: 'A limiting case', result: S`A parked car has $v = 0$, and the model gives $d = 0$.` },
          { name: 'Direction', result: S`Stronger braking means a larger $a$ and a shorter distance.` },
          { name: 'Where it stops', result: 'It leaves out reaction time, and it needs steady braking. On patchy ice, trust a measurement.' }
        ]
      },
      {
        type: 'check', id: 'double-speed',
        title: 'Read the model',
        body: S`A car brakes from $50$ km/h in $12$ m. The model says $d = \dfrac{v^2}{2a}$, and the brakes stay the same.`,
        question: S`Estimate the braking distance from $100$ km/h.`,
        answer: { kind: 'estimate', min: 0, max: 80, step: 1, value: 48, tolerance: 4, unit: 'm', verify: () => 12 * (100 / 50) ** 2 },
        reveal: S`Doubling $v$ multiplies $v^2$ by $4$, so the distance is $4 \cdot 12 = 48$ m. The structure of the model gave the answer without the value of $a$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Say what an example settles: a "some" claim, or the failure of an "every" claim.',
          'Read a proof and check that no step depends on a special case.',
          'Test a model with units, a limiting case, and its stated assumptions.'
        ]
      }
    ]
  });
})();
