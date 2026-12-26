/* Card lessons for the module "precalculus". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('precalculus', topicId, spec);

  register('functions-domain-range', {
    objective: S`Find the inputs a function or a chain of functions can accept, and explain why each one is allowed or refused.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'land-on-nine',
        title: 'Land on nine',
        body: S`Drag the input on the top line. It passes through $g(x) = x + 2$, then through $f(u) = u^2$.`,
        figure: { widget: 'functions.composition', params: { x: 0, g: 'plus', f: 'square' }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'nine' }, prompt: S`Find an input whose final output is $9$.` },
        reveal: S`Two inputs work, $1$ and $-5$. Each input still has only one output. A function may send two inputs to the same place.`
      },
      {
        type: 'predict', id: 'swap',
        title: 'Swap the order',
        body: S`The figure still adds $2$ first, so $1$ ends at $9$. Now swap the two machines: square first and add $2$ second. The input stays $x = 1$.`,
        question: 'What comes out of the swapped chain?',
        figure: { widget: 'functions.composition', params: { x: 1, g: 'plus', f: 'square', order: 'fg' }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$3$`, correct: true, feedback: S`$1^2 = 1$, then $1 + 2 = 3$.` },
            { text: S`$9$`, feedback: S`$9$ comes from adding first: $(1 + 2)^2$. Squaring first gives $1$, and then you add $2$.` },
            { text: S`$5$`, feedback: S`$5$ is $1^2 + 2^2$. The square acts on the input $1$ alone, before the $2$ arrives.` }
          ]
        },
        then: { set: { order: 'gf' }, animate: 'glide' },
        reveal: S`The same two machines give $9$ one way and $3$ the other. In a chain, order matters.`
      },
      {
        type: 'idea', id: 'what-is-function',
        title: 'One input, one output',
        body: S`<p>A <strong>function</strong> gives each allowed input exactly one output. The allowed inputs form its <strong>domain</strong>. The outputs that occur form its <strong>range</strong>.</p><p>$f(g(x))$ means: run $g$ first, then feed its output to $f$. Read it from the inside out.</p>`
      },
      {
        type: 'check', id: 'which-rules',
        title: 'Spot the functions',
        body: 'A pair lists the input first and the output second.',
        question: 'Which of these give exactly one output for each input? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`The pairs $(1, 4), (2, 4), (3, 7)$`, correct: true, feedback: S`This one counts too. Two inputs may share an output.` },
            { text: S`The rule $y = |x|$`, correct: true, feedback: S`This one counts too. Each $x$ has one distance from $0$.` },
            { text: S`The pairs $(1, 4), (1, 6)$`, feedback: S`Input $1$ is sent to both $4$ and $6$. That breaks the rule.` },
            { text: S`The curve $x = y^2$, with $y$ as output`, feedback: S`At $x = 4$ both $y = 2$ and $y = -2$ fit. A vertical line crosses the curve twice.` }
          ]
        },
        hint: 'Look for one input that has two outputs.',
        reveal: S`The test is about inputs: no input may have two outputs. On a graph, no vertical line may meet the curve twice.`
      },
      {
        type: 'discover', id: 'get-stuck',
        title: 'Break the chain',
        body: S`Now $g(x) = x + 2$ feeds a square root. Drag the input until the chain cannot reach the bottom line.`,
        figure: { widget: 'functions.composition', params: { x: 2, g: 'plus', f: 'root' }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'stuck' }, prompt: 'Find an input that gets stuck.' },
        reveal: S`Every $x < -2$ gives $g(x) < 0$, which lies outside the domain of the real square root. The input $x$ is valid for $g$, while its output $g(x)$ is invalid for $f$.`
      },
      {
        type: 'define', id: 'domain-of-chain',
        title: 'Domain of a chain',
        term: 'Domain of a composition',
        symbol: S`$(f \circ g)(x) = f(g(x))$`,
        statement: S`The domain of $f \circ g$ contains exactly those $x$ that survive both steps.`,
        hypotheses: [S`$x$ lies in the domain of $g$.`, S`The output $g(x)$ lies in the domain of $f$.`]
      },
      {
        type: 'counterexample', id: 'simplified',
        title: 'Do not trust the short form',
        claim: S`If $f(g(x))$ simplifies to $x$, then every real $x$ is allowed.`,
        body: S`Both machines take a reciprocal, so $f(g(x))$ simplifies to the short form $x$.`,
        figure: { widget: 'functions.composition', params: { x: 2, g: 'reciprocal', f: 'reciprocal' }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { state: 'x', near: 0, tolerance: 0.01 }, prompt: 'Find the input that the short form allows and the chain refuses.' },
        reveal: S`At $x = 0$ the first step computes $1/0$, which has no value. Simplifying afterwards cannot repair a step that never ran.`,
        drops: S`The inner function must be defined at $x$ before you simplify anything.`
      },
      {
        type: 'derive', id: 'two-rules',
        title: 'Two conditions at once',
        body: S`Find the domain of $h(x) = \dfrac{\sqrt{8 - 2x}}{x - 1}$ over the real numbers.`,
        steps: [
          { ask: 'What does the square root require?', tex: S`8 - 2x \ge 0`, why: S`A real square root needs a number that is zero or positive.` },
          { tex: S`x \le 4`, why: S`Subtract $8$, then divide by $-2$. Dividing by a negative number reverses the inequality.` },
          { ask: 'What does the fraction require?', tex: S`x - 1 \ne 0`, why: S`Division by zero has no value.` },
          { tex: S`(-\infty, 1) \cup (1, 4]`, why: S`Both conditions must hold together. Keep $4$, where the root is $0$. Remove $1$.` }
        ]
      },
      {
        type: 'check', id: 'root-below',
        title: 'Guard the root',
        body: S`Consider $k(x) = \dfrac{1}{\sqrt{x + 5}}$.`,
        question: S`Which values of $x$ are allowed?`,
        answer: {
          kind: 'slots',
          template: S`$x \; {0} \; {1}$`,
          tiles: [S`$\ge$`, S`$>$`, '-5', '5'],
          solution: [S`$>$`, '-5'],
          feedback: {
            [S`0:$\ge$`]: S`At $x = -5$ the root is $0$, and you would divide by it. The endpoint has to go.`,
            '1:5': S`Solve $x + 5 > 0$. Subtracting $5$ puts the boundary at a negative number.`
          }
        },
        hint: 'The root needs one condition and the division adds another.',
        reveal: S`You need $x + 5 \ge 0$ for the root and $\sqrt{x + 5} \ne 0$ for the division. Together that is $x > -5$.`
      },
      {
        type: 'check', id: 'read-range',
        title: 'Read the outputs',
        body: S`This curve accepts every real input. It keeps falling on both sides, past the frame.`,
        question: 'What is its range?',
        figure: { widget: 'functions.transformer', params: { base: 'square', a: -1, h: 1, k: 3, showTarget: false, showBase: false }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$y \le 3$`, correct: true, feedback: S`The highest point has height $3$, and every lower height occurs too.` },
            { text: S`$y \le 1$`, feedback: S`$1$ is the input where the top sits. The range lists heights, so read the vertical axis.` },
            { text: S`$y \ge 3$`, feedback: S`The curve hangs below its top. At the input $0$ the height is $2$.` },
            { text: 'All real numbers', feedback: S`That is the domain. No point of this curve has height $5$.` }
          ]
        },
        reveal: S`Here $y = 3 - (x - 1)^2$. A square is never negative, so the height never passes $3$. Domain means inputs, range means outputs.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Models add limits',
        body: S`A formula can accept more than the situation does.`,
        tests: [
          { name: 'A falling stone', result: S`$h(t) = 45 - 5t^2$ meters accepts any $t$. The model holds only from release, $t = 0$, to landing, $t = 3$ seconds.` },
          { name: 'Range of the stone', result: S`On that interval the height runs from $45$ m down to $0$ m.` },
          { name: 'Ticket counts', result: S`A price for $n$ tickets makes sense for whole numbers $n \ge 0$ only.` }
        ]
      },
      {
        type: 'check', id: 'unit-chain',
        title: 'Chain two conversions',
        body: S`A sensor reports $g(t) = 2t + 10$ degrees Celsius after $t$ minutes. A display converts with $f(c) = 1.8c + 32$ degrees Fahrenheit.`,
        question: S`What does the display show at $t = 5$?`,
        answer: {
          kind: 'number', accept: [68], tolerance: 0, unit: '°F',
          verify: () => 1.8 * (2 * 5 + 10) + 32,
          feedback: {
            20: S`That is $g(5)$, still in Celsius. Feed it to the display.`,
            92: S`That is $2 \cdot f(5) + 10$, the chain run backwards. The sensor acts first.`
          }
        },
        reveal: S`$g(5) = 20$, then $f(20) = 36 + 32 = 68$. The units show which order makes sense: the display expects Celsius.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Decide whether a rule is a function by looking for an input with two outputs.',
          'Run a chain from the inside out, and say why order matters.',
          'Find a domain by collecting every condition, and read a range from the heights.'
        ]
      }
    ]
  });

  register('graph-transformations', {
    objective: S`Predict how changes to a formula move, stretch, and flip its graph, and trace any point to its new place.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'cover',
        title: 'Cover the dashed curve',
        body: S`Drag the blue parabola by its lowest point until it lies on the dashed one.`,
        figure: { widget: 'functions.transformer', params: { base: 'square', ta: 1, th: 3, tk: -2 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'match' }, prompt: 'Move the curve onto the target.' },
        reveal: S`The vertex moved from $(0, 0)$ to $(3, -2)$. Every other point shifted by the same translation: $3$ right and $2$ down.`
      },
      {
        type: 'predict', id: 'plus-inside',
        title: 'A plus inside',
        body: S`The blue curve $g$ starts on top of $f(x) = |x|$. Then its rule changes to $g(x) = f(x + 2)$, with the $2$ inside the brackets.`,
        question: 'Which way will the blue curve move?',
        figure: { widget: 'functions.transformer', params: { base: 'abs', h: 0, k: 0, showTarget: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Left by 2', correct: true, feedback: S`At $x = -2$ the inside is $0$, so the corner now sits there.` },
            { text: 'Right by 2', feedback: S`The sign misleads here. Ask which $x$ makes the inside zero: it is $-2$.` },
            { text: 'Up by 2', feedback: S`Up would need the $2$ outside: $f(x) + 2$. Here it changes the input.` }
          ]
        },
        then: { set: { h: -2 }, animate: 'glide' },
        reveal: S`The new graph reaches each old output $2$ units earlier. That puts it on the left.`
      },
      {
        type: 'idea', id: 'inside-outside',
        title: 'Inside or outside',
        body: S`<p>A change <strong>outside</strong> $f$ acts on the output, so it moves or scales the graph up and down, just as written.</p><p>A change <strong>inside</strong> acts on the input. It moves or scales sideways, and it works backwards: $f(x - h)$ moves right by $h$.</p>`
      },
      {
        type: 'check', id: 'write-rule',
        title: 'Name this curve',
        body: S`The blue curve $g$ is a moved copy of the square root curve. It starts at $(2, -1)$.`,
        question: 'Fill in the formula of the blue curve.',
        figure: { widget: 'functions.transformer', params: { base: 'root', h: 2, k: -1, showTarget: false }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'slots',
          template: S`$g(x) = \sqrt{x \, {0}} \; {1}$`,
          tiles: ['-2', '+2', '-1', '+1'],
          solution: ['-2', '-1'],
          feedback: {
            '0:+2': S`$\sqrt{x + 2}$ starts where $x + 2 = 0$, at $x = -2$. The curve starts at $x = 2$.`,
            '1:+1': S`The start sits below the axis, at height $-1$. Outside changes keep their sign.`
          }
        },
        hint: 'Which x makes the inside zero?',
        reveal: S`$g(x) = \sqrt{x - 2} - 1$. The inside is zero at $x = 2$, and there the output is $-1$.`
      },
      {
        type: 'discover', id: 'flip-stretch',
        title: 'Flip and stretch',
        body: S`The target is a narrow upside-down V. Use the slider for the vertical factor $a$, then drag the corner.`,
        figure: { widget: 'functions.transformer', params: { base: 'abs', ta: -2, th: 0, tk: 3 }, controls: ['a'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'match' }, prompt: 'Cover the target.' },
        hint: S`A negative $a$ turns the V over. Its size sets the steepness.`,
        reveal: S`$a = -2$ doubles every height and flips its sign. Adding $3$ afterwards lifts the corner to $(0, 3)$.`
      },
      {
        type: 'check', id: 'follow-point',
        title: 'Follow one point',
        body: S`The point $(4, 3)$ lies on $y = f(x)$. Let $g(x) = 2f(x) - 7$.`,
        question: S`What is $g(4)$?`,
        answer: {
          kind: 'number', accept: [-1], tolerance: 0,
          verify: () => 2 * 3 - 7,
          feedback: {
            '-8': S`That is $2(3 - 7)$. Stretch the height first, then subtract $7$.`,
            1: S`$2 \cdot 4 - 7 = 1$ uses the input. The stretch acts on the height $3$.`
          }
        },
        reveal: S`The input stays $4$. The height $3$ doubles to $6$ and drops by $7$, giving $(4, -1)$.`
      },
      {
        type: 'define', id: 'rule',
        title: 'The four numbers',
        figure: { widget: 'functions.transformer', params: { base: 'abs', a: 2, h: 1, k: -1, showTarget: false }, controls: [], readout: true, caption: S`Drag either knob on $g$ and watch the numbers in its formula.` },
        term: 'Transformed graph',
        symbol: S`$a\,f(b(x - h)) + k$`,
        statement: S`For $g(x) = a f(b(x - h)) + k$, each point $(x_0, y_0)$ on $f$ moves to $\left(\dfrac{x_0}{b} + h,\; a y_0 + k\right)$ on $g$.`,
        hypotheses: [S`$a \ne 0$ and $b \ne 0$.`, S`$x_0$ lies in the domain of $f$.`]
      },
      {
        type: 'derive', id: 'why-backwards',
        title: 'Why inside works backwards',
        body: S`Where does the old point $(x_0, y_0)$ show up on $g(x) = a f(b(x - h)) + k$?`,
        steps: [
          { ask: 'What must the inside equal to reuse that point?', tex: S`b(x - h) = x_0`, why: S`Then $f$ returns its old value $y_0$.` },
          { tex: S`x = \dfrac{x_0}{b} + h`, why: S`Solve for $x$. You undo the inside operations, so they appear reversed.` },
          { tex: S`g(x) = a y_0 + k`, why: S`The outside operations apply to $y_0$ directly, in the order written.` }
        ]
      },
      {
        type: 'counterexample', id: 'factor-first',
        title: 'Factor before you read',
        claim: S`The graph of $(2x - 6)^2$ is the graph of $(2x)^2$ moved right by $6$.`,
        body: S`The blue curve is $y = (2x)^2$. The dashed curve is $y = (2x - 6)^2$.`,
        figure: { widget: 'functions.transformer', params: { base: 'square', b: 2, ta: 1, tb: 2, th: 3, tk: 0, showBase: false }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'match' }, prompt: 'Drag the lowest point until the curves coincide.' },
        reveal: S`The shift is $3$. The lowest point sits where $2x - 6 = 0$, and $(2x - 6)^2 = (2(x - 3))^2$.`,
        drops: S`The shift can be read off only after you factor out the input's coefficient $b$.`
      },
      {
        type: 'limits', id: 'extremes',
        title: 'Push the numbers',
        tests: [
          { name: S`$a$ shrinks to $0$`, result: S`The graph flattens toward the line $y = k$. At $a = 0$ the shape is lost.` },
          { name: S`$b = -1$`, result: S`$f(-x)$ mirrors the graph across the $y$-axis. If the graph stays the same, $f$ is called <strong>even</strong>.` },
          { name: 'Order outside', result: S`$2f(x) - 7$ stretches, then shifts. $2(f(x) - 7)$ shifts, then stretches. The heights differ by $7$.` },
          { name: 'Domain', result: S`Sideways moves carry the domain with them: $\sqrt{x - 2}$ starts at $2$.` }
        ]
      },
      {
        type: 'check', id: 'odd-cube',
        title: 'Swap left and right',
        body: S`The gray curve is $f(x) = x^3$. The blue curve is $g(x) = f(-x)$.`,
        question: 'Which rule do the two curves show?',
        figure: { widget: 'functions.transformer', params: { base: 'cube', b: -1, showTarget: false }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$f(-x) = -f(x)$`, correct: true, feedback: S`Every height changes sign. A function with this rule is called odd.` },
            { text: S`$f(-x) = f(x)$`, feedback: S`Then the curves would coincide, as they do for $x^2$. Compare the heights at $x = 1$.` },
            { text: S`$f(-x) = \dfrac{1}{f(x)}$`, feedback: S`A minus sign is not a reciprocal. At $x = 2$ the blue height is $-8$, and $1/8$ is positive.` }
          ]
        },
        reveal: S`$(-x)^3 = -x^3$, so for the cube a flip across the $y$-axis equals a flip across the $x$-axis. Most functions, such as $x^3 + 1$, are neither even nor odd.`
      },
      {
        type: 'check', id: 'wall',
        title: 'Heat through a wall',
        body: S`Outdoor temperature $f(t)$ peaks at $30$ °C at $t = 15$ hours. A thick-walled room follows $g(t) = 0.5 f(t - 3) + 12$.`,
        question: 'About how warm is the room at its warmest?',
        answer: { kind: 'estimate', min: 10, max: 50, step: 1, value: 27, tolerance: 1, unit: '°C', verify: () => 0.5 * 30 + 12 },
        reveal: S`The delay moves the peak to $t = 18$ and leaves its height alone. The height becomes $0.5 \cdot 30 + 12 = 27$ °C.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Say which changes act on outputs and which act on inputs.',
          S`Send a point $(x_0, y_0)$ to its image, factoring the inside first.`,
          'Read a formula from a moved curve by finding its lowest point, corner, or start.'
        ]
      }
    ]
  });

  register('average-rate-difference-quotient', {
    objective: S`Compute the average rate of change of a function, and simplify it for any step $h$ as a difference quotient.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'level-line',
        title: 'Level the line',
        body: S`The red line passes through $P$ and $Q$ on the curve $y = x^2$. The lower graph shows its slope. Drag $Q$ until the line is flat.`,
        figure: { widget: 'calculus.secant-tangent', params: { fn: 'square', a: -1.2, h: 0.6, showTangent: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { all: [{ state: 'slope', near: 0, tolerance: 0.11 }, { state: 'run', between: [1, 3] }] }, solution: { h: 2.4 }, prompt: 'Make the slope of the line zero, with Q well to the right of P.' },
        reveal: S`The line is flat when $Q$ is as high as $P$. With $P$ at $x = -1.2$, that happens at $x = 1.2$. The curve dips in between, and the line ignores that.`
      },
      {
        type: 'predict', id: 'shrink',
        title: 'Move Q close',
        body: S`$P$ is at $x = -1$ and $Q$ is at $x = 2$. The red line has slope $1$. Now $Q$ moves to $x = -0.5$.`,
        question: S`What sign will the slope of the red line have?`,
        figure: { widget: 'calculus.secant-tangent', params: { fn: 'square', a: -1, h: 3, showTangent: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Negative', correct: true, feedback: S`The heights go from $1$ down to $0.25$.` },
            { text: 'Still positive', feedback: S`On the left of $0$ the parabola goes down. From $x = -1$ to $-0.5$ it falls.` },
            { text: 'Exactly zero', feedback: S`A flat line needs equal heights. At $-1$ and $-0.5$ the heights are $1$ and $0.25$.` }
          ]
        },
        then: { set: { h: 0.5 }, animate: 'glide' },
        reveal: S`The slope is $\dfrac{0.25 - 1}{0.5} = -1.5$. The answer depends on which two points you pick.`
      },
      {
        type: 'idea', id: 'name-it',
        title: 'Average rate of change',
        body: S`<p>That slope has a name. The <strong>average rate of change</strong> from $a$ to $b$ is the change in output divided by the change in input:</p><p>$$\dfrac{f(b) - f(a)}{b - a}$$</p><p>The line through the two points is a <strong>secant line</strong>.</p>`
      },
      {
        type: 'check', id: 'tank',
        title: 'Fill a tank',
        body: S`A tank holds $40$ liters after $5$ minutes and $130$ liters after $20$ minutes.`,
        question: 'What is the average filling rate?',
        answer: {
          kind: 'number', accept: [6], tolerance: 0, unit: 'L/min',
          verify: () => (130 - 40) / (20 - 5),
          feedback: {
            90: S`$90$ liters is the change in volume. Divide it by the $15$ minutes it took.`,
            6.5: S`$130 \div 20$ measures from an empty tank at time $0$. Use the two readings.`
          }
        },
        reveal: S`$\dfrac{90 \text{ L}}{15 \text{ min}} = 6$ L/min. The units are output per input.`
      },
      {
        type: 'discover', id: 'steeper',
        title: 'Ask for a slope',
        body: S`$P$ stays at $x = 0.5$. Drag $Q$ until the secant line has slope $2.5$.`,
        figure: { widget: 'calculus.secant-tangent', params: { fn: 'square', a: 0.5, h: 0.5, showTangent: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { all: [{ state: 'slope', near: 2.5, tolerance: 0.11 }, { state: 'p', near: 0.5, tolerance: 0.08 }] }, solution: { a: 0.5, h: 1.5 }, prompt: 'Reach a slope of 2.5.' },
        reveal: S`A step of $h = 1.5$ puts $Q$ at $x = 2$, and $\dfrac{4 - 0.25}{1.5} = 2.5$. Must you compute both heights every time? The next card finds a shortcut.`
      },
      {
        type: 'derive', id: 'quotient',
        title: 'Do every step at once',
        body: S`Take $f(x) = x^2$. One point sits at $x$ and the other at $x + h$.`,
        figure: { widget: 'calculus.secant-tangent', params: { fn: 'square', a: 0.5, h: 1.5, showTangent: false }, controls: [], readout: false },
        steps: [
          { tex: S`\dfrac{f(x+h) - f(x)}{h}`, why: S`This is the average rate of change from $x$ to $x + h$.` },
          { ask: S`What is $f(x+h)$?`, tex: S`\dfrac{(x^2 + 2xh + h^2) - x^2}{h}`, why: S`Replace every $x$ in the rule by $x + h$, inside brackets.` },
          { tex: S`\dfrac{h(2x + h)}{h}`, why: S`The $x^2$ terms cancel, and $h$ is a common factor.` },
          { ask: 'When may you cancel $h$?', tex: S`2x + h \quad (h \ne 0)`, why: S`Canceling divides by $h$, so $h$ must not be zero.` }
        ]
      },
      {
        type: 'define', id: 'definition',
        title: 'The difference quotient',
        term: 'Difference quotient',
        symbol: S`$\dfrac{f(x+h) - f(x)}{h}$`,
        statement: S`The average rate of change of $f$ from $x$ to $x + h$, written for any starting point and any step.`,
        hypotheses: [S`$h \ne 0$.`, S`Both $x$ and $x + h$ lie in the domain of $f$.`]
      },
      {
        type: 'check', id: 'build',
        title: 'Build one yourself',
        body: S`Let $g(x) = x^2 + 4x$.`,
        question: 'Complete the simplified difference quotient.',
        answer: {
          kind: 'slots',
          template: S`$\dfrac{g(x+h) - g(x)}{h} = {0} + {1} + {2}$`,
          tiles: ['2x', 'h', '4', 'x^2', '4h'],
          solution: ['2x', 'h', '4'],
          also: [['2x', '4', 'h'], ['h', '2x', '4'], ['h', '4', '2x'], ['4', '2x', 'h'], ['4', 'h', '2x']],
          feedback: {
            '0:x^2': S`The $x^2$ from $g(x+h)$ cancels against $g(x)$.`,
            '1:x^2': S`The $x^2$ terms cancel when you subtract $g(x)$.`,
            '2:x^2': S`The $x^2$ terms cancel when you subtract $g(x)$.`,
            '0:4h': S`$4(x+h)$ gives $4x + 4h$. After subtracting $4x$ and dividing by $h$, only $4$ is left.`,
            '1:4h': S`Divide $4h$ by $h$ before you write it down.`,
            '2:4h': S`Divide $4h$ by $h$ before you write it down.`
          }
        },
        hint: S`Expand $g(x+h)$, then subtract all of $g(x)$.`,
        reveal: S`$g(x+h) - g(x) = 2xh + h^2 + 4h$. Dividing by $h$ leaves $2x + h + 4$. Test $x = 1$, $h = 1$: $(g(2) - g(1))/1 = 7$.`
      },
      {
        type: 'counterexample', id: 'rise-is-not-increasing',
        title: 'Averages hide dips',
        claim: S`A positive average rate means that the function always increases.`,
        question: S`What breaks the claim for $y = |x|$?`,
        figure: { widget: 'calculus.secant-tangent', params: { fn: 'abs', a: -1, h: 3, showTangent: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`It falls from $-1$ to $0$`, correct: true, feedback: S`On an increasing stretch, every later input gives a larger output.` },
            { text: S`It has a corner at $0$`, feedback: S`A curve can have a corner and still rise. Here the left part goes down.` },
            { text: S`The line lies above it`, feedback: S`Where the line sits does not decide rising or falling. Follow the graph from left to right.` }
          ]
        },
        reveal: S`From $x = -1$ to $x = 2$ the average rate is $\tfrac{1}{3}$, yet $|x|$ drops from $1$ to $0$ before it climbs to $2$. An average compares the two ends only.`,
        drops: S`Increasing is a statement about every pair of inputs, and an average uses one pair.`
      },
      {
        type: 'check', id: 'started-units',
        title: 'Charged by the started block',
        body: S`A bike share charges USD 2 for each started half hour. The floor $\lfloor x \rfloor$ rounds down to a whole number, and the ceiling $\lceil x \rceil$ rounds up.`,
        question: 'What is the fee for a ride of 100 minutes?',
        answer: {
          kind: 'number', accept: [8], tolerance: 0, unit: 'USD',
          verify: () => 2 * Math.ceil(100 / 30),
          feedback: { 6: S`$100/30 = 3.33\ldots$, and the floor gives $3$. A started half hour counts, so round up.`, 4: S`$4$ is the number of started half hours. Each of them costs USD 2.`, 6.67: S`That charges for part of a block. Every started block costs the full USD 2.` }
        },
        hint: 'How many half hours have started?',
        reveal: S`The fee is $2\lceil 100/30 \rceil = 8$ USD. Its graph is a staircase: flat on each block, so the average rate inside one block is $0$.`
      },
      {
        type: 'discover', id: 'step-left',
        title: 'Step to the left',
        body: S`Now $h$ may be negative, which puts $Q$ to the left of $P$. $P$ stays at $x = 1$. Use $2x + h$ to predict where $Q$ must go.`,
        figure: { widget: 'calculus.secant-tangent', params: { fn: 'square', a: 1, h: 1, showTangent: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { all: [{ state: 'h', near: -1, tolerance: 0.06 }, { state: 'a', near: 1, tolerance: 0.06 }] }, prompt: S`Give the secant line slope $1$.` },
        hint: S`Solve $2 \cdot 1 + h = 1$.`,
        reveal: S`$2 \cdot 1 + h = 1$ gives $h = -1$, so $Q$ sits at $x = 0$. Check: $\dfrac{0 - 1}{-1} = 1$. The formula holds for steps in both directions.`
      },
      {
        type: 'limits', id: 'cases',
        title: 'Test the quotient',
        body: S`Check $2x + h$ against cases you know.`,
        tests: [
          { name: 'A straight line', result: S`For $f(x) = mx + c$ the quotient is $m$ for every $x$ and $h$.` },
          { name: 'Very small steps', result: S`For $x^2$ the quotient approaches $2x$, which calculus calls the derivative. Setting $h = 0$ in the fraction gives $0/0$.` },
          { name: 'Units', result: S`Meters over seconds gives meters per second.` }
        ]
      },
      {
        type: 'check', id: 'medicine',
        title: 'A falling level',
        body: S`A medicine level is $9.0$ mg/L at $1$ hour and $3.6$ mg/L at $4$ hours.`,
        question: 'What is the average rate of change in mg/L per hour?',
        answer: {
          kind: 'number', accept: [-1.8], tolerance: 0.001,
          verify: () => (3.6 - 9) / (4 - 1),
          feedback: {
            1.8: S`The level fell, so the rate carries a minus sign.`,
            '-5.4': S`$-5.4$ is the total change. Divide by the $3$ hours between readings.`
          }
        },
        reveal: S`$\dfrac{3.6 - 9.0}{4 - 1} = -1.8$ mg/L per hour. It averages over three hours and says nothing about any single minute.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find an average rate of change and give its units and sign.',
          S`Simplify a difference quotient, canceling $h$ only because $h \ne 0$.`,
          'Say why a positive average does not prove that a function rises everywhere.'
        ]
      }
    ]
  });

  register('exponentials-logarithms', {
    objective: S`Recognize growth that multiplies by a fixed factor, and use logarithms to ask how many steps it takes.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'match-bars',
        title: 'Height meets slope',
        body: S`The blue bar is the height of the curve at the point. The thin straight line touches the curve there. Its slope is the red bar: the rise for one step to the right. Change the base until the bars are equally long.`,
        figure: { widget: 'functions.exp-log', params: { b: 2, x: 0.8, mode: 'slope' }, controls: ['b'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'natural-base' }, prompt: 'Make the two bars the same length.' },
        reveal: S`The base is about $2.72$, the number $e$. For $e^x$ the slope equals the height at every point. Drag the point and watch the two stay equal.`
      },
      {
        type: 'predict', id: 'two-steps',
        title: 'Two steps to the right',
        body: S`On $y = 2^x$ the point sits at $x = 0$, with height $1$. Move it $2$ to the right.`,
        question: 'What will the height be?',
        figure: { widget: 'functions.exp-log', params: { b: 2, x: 0, mode: 'slope' }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$4$`, correct: true, feedback: S`Each step of $1$ doubles: $1$, then $2$, then $4$.` },
            { text: S`$3$`, feedback: S`That adds $1$ each step. This curve multiplies by $2$ each step.` },
            { text: S`$2$`, feedback: S`$2$ is the height after one step. Take one more.` }
          ]
        },
        then: { set: { x: 2 }, animate: 'glide' },
        reveal: S`The second step doubled again. The amount added grows as the curve climbs.`
      },
      {
        type: 'idea', id: 'equal-factors',
        title: 'Equal steps, equal factors',
        body: S`<p>An <strong>exponential function</strong> $f(x) = c\,b^x$ multiplies by the same factor $b$ over every step of length $1$.</p><p>Here $b > 0$, $b \ne 1$, and $c$ is the value at $x = 0$. For $c > 0$ the curve grows when $b > 1$. When $0 < b < 1$ it shrinks toward zero and never reaches it.</p>`
      },
      {
        type: 'check', id: 'eight-percent',
        title: 'Write the growth rule',
        body: S`A town library lends $200$ e-books this year. The number grows by $8\%$ each year.`,
        question: 'Build the rule for the number after t years.',
        answer: {
          kind: 'slots',
          template: S`$N(t) = {0} \cdot {1}^t$`,
          tiles: ['200', '1.08', '0.08', '8'],
          solution: ['200', '1.08'],
          feedback: {
            '1:0.08': S`$0.08$ is only the added part. Keeping the old amount too gives $1 + 0.08$.`,
            '1:8': S`A factor of $8$ means eight times as many each year. $8\%$ means $1.08$.`
          }
        },
        hint: 'After one year you have the old 200 plus 8 percent of them.',
        reveal: S`$N(t) = 200 \cdot 1.08^t$. The starting value is what you get at $t = 0$.`
      },
      {
        type: 'check', id: 'overtake',
        title: 'Watch doubling catch up',
        body: S`Three rules run side by side: $20x$ adds the same amount, $5x^2$ adds more each step, and $2^x$ doubles. Drag along the steps.`,
        figure: { widget: 'algebra.growth-compare', params: { m: 20, c: 5, base: 2, x: 3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'overtake' }, prompt: 'Find the first whole step where doubling is ahead of both.' },
        hint: S`Compare all three values in the readout, one step at a time.`,
        reveal: S`At $x = 9$ the values are $180$, $405$, and $512$. One step earlier, $2^8 = 256$ still trails $5 \cdot 8^2 = 320$. A factor bigger than $1$, repeated long enough, beats any fixed power.`
      },
      {
        type: 'discover', id: 'mirror',
        title: 'Find zero in the mirror',
        body: S`The red curve mirrors $y = 2^x$. It answers the reverse question: which exponent gives this height? Drag the blue point until the red point has height $0$.`,
        figure: { widget: 'functions.exp-log', params: { b: 2, x: 1.2, mode: 'inverse' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'log-of-one' }, prompt: 'Make the exponent zero.' },
        reveal: S`Height $1$ needs exponent $0$. So $\log_2 1 = 0$, and the red curve crosses the horizontal axis at $1$.`
      },
      {
        type: 'define', id: 'logarithm',
        title: 'The logarithm',
        figure: { widget: 'functions.exp-log', params: { b: 2, x: 1.5, mode: 'inverse' }, controls: [], readout: true },
        term: 'Logarithm',
        symbol: S`$\log_b y = x \iff b^x = y$`,
        statement: S`$\log_b y$ is the exponent that turns the base $b$ into $y$.`,
        hypotheses: [S`$b > 0$.`, S`$b \ne 1$.`, S`$y > 0$.`]
      },
      {
        type: 'derive', id: 'product-law',
        title: 'Why logs add',
        body: S`Take positive numbers $M$ and $N$. Let $u = \log_b M$ and $v = \log_b N$.`,
        steps: [
          { ask: 'What do $u$ and $v$ say as powers?', tex: S`M = b^u, \quad N = b^v`, why: S`This is the definition read backwards.` },
          { tex: S`MN = b^u \cdot b^v = b^{u+v}`, why: S`Multiplying powers of one base adds the exponents.` },
          { tex: S`\log_b(MN) = u + v = \log_b M + \log_b N`, why: S`The exponent that gives $MN$ is $u + v$.` }
        ]
      },
      {
        type: 'counterexample', id: 'log-of-sum',
        title: 'A tempting shortcut',
        claim: S`$\log_2(M + N) = \log_2 M + \log_2 N$ for all positive $M$ and $N$.`,
        body: S`Test it with $M = 4$ and $N = 4$. The right side gives $2 + 2 = 4$.`,
        question: S`What does the left side give?`,
        answer: {
          kind: 'number', accept: [3], tolerance: 0,
          verify: () => Math.log2(4 + 4),
          feedback: { 4: S`That is the right side. Add inside first: $4 + 4 = 8$, then ask for the exponent.`, 8: S`$8$ is the number inside. Now find the power of $2$ that makes it.` }
        },
        reveal: S`$\log_2 8 = 3$, and $3 \ne 4$. The law turns a product into a sum, and this is a sum inside.`,
        drops: S`The product law needs $M \cdot N$ inside the logarithm.`
      },
      {
        type: 'discover', id: 'when-double',
        title: 'When has it doubled?',
        body: S`The blue curve starts at $1$ and grows by $30\%$ in each step, so $y = 1.3^x$. Drag the blue point until it has doubled.`,
        figure: { widget: 'functions.exp-log', params: { b: 1.3, x: 0, mode: 'inverse' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'height-two' }, prompt: S`Find the exponent that gives height $2$.` },
        reveal: S`It takes about $2.64$ steps, so $\log_{1.3} 2 \approx 2.64$. The guess $100 \div 30 \approx 3.3$ is too long, because each new $30\%$ acts on a larger amount.`
      },
      {
        type: 'check', id: 'double-time',
        title: 'Predict a doubling time',
        body: S`The library's count follows $200 \cdot 1.08^t$.`,
        question: 'About how many years until it reaches 400?',
        answer: { kind: 'estimate', min: 1, max: 25, step: 0.5, value: 9, tolerance: 1, unit: 'years', verify: () => Math.log(2) / Math.log(1.08) },
        reveal: S`Solve $1.08^t = 2$. With $\ln$, the logarithm to base $e$, both sides give $t \ln 1.08 = \ln 2$, so $t = \dfrac{\ln 2}{\ln 1.08} \approx 9.0$. The guess $100 \div 8 = 12.5$ years would hold only if every year added $8\%$ of the original $200$.`
      },
      {
        type: 'limits', id: 'model',
        title: 'Where growth stops',
        tests: [
          { name: 'Units', result: S`The exponent has no units. Write $b^{t/T}$, with $T$ the time for one factor of $b$.` },
          { name: 'Far past', result: S`As $t \to -\infty$, $b^t \to 0$ when $b > 1$, but the value stays positive.` },
          { name: 'Real populations', result: S`Food and space run out, so steady percent growth describes a limited period only.` },
          { name: 'Logs of zero', result: S`$\log_b 0$ does not exist, because no exponent makes $b^x$ equal $0$.` }
        ]
      },
      {
        type: 'check', id: 'carbon',
        title: 'Date a sample',
        body: S`Carbon-14 halves every $5730$ years. An old beam keeps $25\%$ of its original amount.`,
        question: 'How many years old is it?',
        answer: {
          kind: 'number', accept: [11460], tolerance: 0, unit: 'years',
          verify: () => 5730 * Math.log(0.25) / Math.log(0.5),
          feedback: { 2865: S`Half of a half-life would leave about $71\%$. Count how many halvings turn $100\%$ into $25\%$.`, 4297.5: S`Loss is not spread evenly over time. Count halvings: $100\%$, $50\%$, $25\%$.`, 5730: S`One half-life leaves $50\%$.` }
        },
        reveal: S`Two halvings give $25\%$, so the age is $2 \cdot 5730 = 11460$ years. The method assumes the starting level is known.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Tell steady multiplying apart from steady adding.',
          S`Read $\log_b y$ as the exponent that produces $y$, and use the product law.`,
          'Find how long a growth or decay takes by solving for the exponent.'
        ]
      }
    ]
  });

  register('poly-rational-graphs', {
    objective: S`Find the rational roots of a polynomial, and read a graph from its factors: where it crosses, touches, breaks, and settles.`,
    minutes: 13,
    cards: [
      {
        type: 'discover', id: 'touch',
        title: 'Make it bounce',
        body: S`The dots on the axis are roots. Drag one to the place of another and watch the curve.`,
        figure: { widget: 'functions.polynomial-roots', params: { n: 3, r1: -3, r2: -0.5, r3: 2 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'touch' }, prompt: 'Make the curve touch the axis without crossing it.' },
        reveal: S`Two equal roots make a factor $(x - r)^2$. A square is never negative, so near $r$ the sign cannot change.`
      },
      {
        type: 'predict', id: 'three-together',
        title: 'Stack three roots',
        body: S`All three roots move to $x = 1$, giving $(x - 1)^3$.`,
        question: S`How will the curve meet the horizontal axis at $x = 1$?`,
        figure: { widget: 'functions.polynomial-roots', params: { n: 3, r1: -3, r2: -0.5, r3: 2 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It flattens and still crosses', correct: true, feedback: S`A cube keeps the sign of $x - 1$, so the sides differ.` },
            { text: 'It touches and turns back', feedback: S`That needs an even power. $(x-1)^3$ is negative on one side and positive on the other.` },
            { text: 'It crosses as a straight line', feedback: S`A single root crosses at a slant. Three equal roots press the curve flat against the axis.` }
          ]
        },
        then: { set: { r1: 1, r2: 1, r3: 1 }, animate: 'glide' },
        reveal: S`Odd powers cross. Powers of $3$ and higher also flatten at the root.`
      },
      {
        type: 'idea', id: 'multiplicity',
        title: 'Multiplicity',
        body: S`<p>The <strong>multiplicity</strong> of a root is how often its factor appears.</p><p>Even multiplicity: the graph touches the axis and turns back. Odd multiplicity: it crosses, and flattens there if the multiplicity is $3$ or more.</p>`
      },
      {
        type: 'check', id: 'read-factors',
        title: 'Factors from a picture',
        body: S`The leading coefficient of this cubic is positive. Read its roots from the axis.`,
        question: 'Which factors build it?',
        figure: { widget: 'functions.polynomial-roots', params: { n: 3, r1: -2, r2: -2, r3: 3 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'slots',
          template: S`$p(x) = (x \, {0})^2 \, (x \, {1})$`,
          tiles: ['+2', '-2', '-3', '+3'],
          solution: ['+2', '-3'],
          feedback: {
            '0:-2': S`$x - 2 = 0$ at $x = 2$. The curve touches the axis at $-2$.`,
            '1:+3': S`$x + 3 = 0$ at $-3$. The curve crosses at $3$.`,
            '0:-3': S`The squared factor belongs where the curve touches and turns back.`
          }
        },
        hint: 'A root r gives the factor x minus r.',
        reveal: S`Touch at $-2$ gives $(x + 2)^2$ and a crossing at $3$ gives $(x - 3)$.`
      },
      {
        type: 'check', id: 'candidates',
        title: 'Which roots are worth trying?',
        body: S`<p>$P(x) = 2x^3 + x^2 - 5x + 2$ has whole-number coefficients. The <strong>rational root test</strong> says: if a fraction $\tfrac{p}{q}$ in lowest terms is a root, then $p$ divides the last coefficient, $2$, and $q$ divides the first coefficient, $2$.</p>`,
        question: 'Which numbers pass the test? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$-2$`, correct: true, feedback: S`This one counts too. $-2 = \tfrac{-2}{1}$, and signs do not matter for dividing.` },
            { text: S`$1/2$`, correct: true, feedback: S`This one counts too. $1$ divides the last coefficient and $2$ divides the first.` },
            { text: S`$3$`, feedback: S`$3 = \tfrac31$, and $3$ does not divide the last coefficient, $2$.` },
            { text: S`$1/4$`, feedback: S`The bottom $4$ does not divide the first coefficient, $2$.` }
          ]
        },
        hint: 'Check the top against the last coefficient and the bottom against the first.',
        reveal: S`The whole list is $\pm 1, \pm 2, \pm\tfrac12$. The test needs whole-number coefficients and a last coefficient other than $0$. It only names candidates. A root may also be irrational, and then it is not on the list.`,
        more: {
          title: 'Why does it work?',
          body: S`<p>Put $x = \tfrac{p}{q}$ into $P(x) = 0$ and multiply by $q^3$: $2p^3 + p^2 q - 5pq^2 + 2q^3 = 0$.</p><p>Every term after the first contains $q$, so $q$ divides $2p^3$. Since $p$ and $q$ share no factor, $q$ divides $2$. Every term before the last contains $p$, so $p$ divides $2q^3$, and in the same way $p$ divides $2$.</p>`
        }
      },
      {
        type: 'check', id: 'remainder',
        title: 'Test without dividing',
        body: S`<p>Dividing $P(x)$ by $x - c$ leaves a number $R$: $P(x) = (x - c)\,Q(x) + R$. Put $x = c$. The product vanishes, so $R = P(c)$.</p><p>Take $P(x) = 2x^3 + x^2 - 5x + 2$ again.</p>`,
        question: S`What remains when $P(x)$ is divided by $x + 1$?`,
        answer: {
          kind: 'number', accept: [6], tolerance: 0,
          verify: () => 2 * (-1) ** 3 + (-1) ** 2 - 5 * -1 + 2,
          feedback: {
            0: S`$P(1) = 0$ belongs to the divisor $x - 1$. Here $x + 1 = x - (-1)$, so $c = -1$.`,
            '-4': S`At $x = -1$ the term $-5x$ is $+5$.`,
            10: S`$(-1)^3 = -1$, so the first term is $-2$.`
          }
        },
        hint: S`Which $x$ makes $x + 1$ zero?`,
        reveal: S`$P(-1) = -2 + 1 + 5 + 2 = 6$. The remainder is not $0$, so $-1$ is not a root. A remainder of $0$ would make $x - c$ a factor.`
      },
      {
        type: 'discover', id: 'place-roots',
        title: 'Put the roots in place',
        body: S`Test the candidates $\pm 1, \pm 2, \pm\tfrac12$ in $P(x) = 2x^3 + x^2 - 5x + 2$. Three of them give $0$. Drag the dots there.`,
        figure: { widget: 'functions.polynomial-roots', params: { n: 3, r1: -3, r2: -1, r3: 3 }, controls: [], readout: false },
        answer: {
          kind: 'manipulate',
          goal: { any: [[-2, 0.5, 1], [-2, 1, 0.5], [0.5, -2, 1], [0.5, 1, -2], [1, -2, 0.5], [1, 0.5, -2]].map(roots => ({ all: roots.map((root, i) => ({ state: `r${i + 1}`, near: root, tolerance: 0.01 })) })) },
          prompt: S`Place the three dots on the roots of $P$.`
        },
        hint: S`$P(1) = 0$. Dividing by $x - 1$ leaves $2x^2 + 3x - 2$, which you can factor.`,
        reveal: S`$P(1) = P(-2) = P\!\left(\tfrac12\right) = 0$, so $P(x) = (x - 1)(x + 2)(2x - 1)$. All three roots are single, so the curve crosses at each.`
      },
      {
        type: 'discover', id: 'hole',
        title: 'Mend a wall',
        body: S`This is $\dfrac{x + 1}{x - 1.5}$. The upright dashed line at $x = 1.5$ is the wall. The blue point on the axis is the zero of the top. Drag it to the wall.`,
        figure: { widget: 'functions.rational', params: { zeros: 1, poles: 1, z1: -1, p1: 1.5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'hole' }, prompt: 'Turn the wall into a single missing point.' },
        reveal: S`Top and bottom now share one factor. It cancels and leaves the height $1$ everywhere except at one input, where the original fraction is $0/0$. That point is missing.`
      },
      {
        type: 'define', id: 'breaks',
        title: 'Walls and holes',
        term: 'Vertical asymptote and hole',
        symbol: S`$R(x) = \dfrac{P(x)}{Q(x)}$`,
        statement: S`At a root $c$ of $Q$, cancel common factors. If $Q$ still vanishes, $x = c$ is a vertical asymptote. If not, the graph has a hole.`,
        hypotheses: [S`$P$ and $Q$ are polynomials.`, S`$Q$ is not the zero polynomial.`, S`The point $c$ stays outside the domain even after canceling.`]
      },
      {
        type: 'predict', id: 'double-bottom',
        title: 'A doubled wall',
        body: S`This is $\dfrac{x + 1}{(x - 1)^2}$. The zero of the top now moves to the wall, giving $\dfrac{x - 1}{(x - 1)^2}$.`,
        question: 'What will be left at x = 1?',
        figure: { widget: 'functions.rational', params: { zeros: 1, poles: 2, z1: -1, p1: 1, p2: 1 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'A wall', correct: true, feedback: S`One factor survives below: the fraction equals $\dfrac{1}{x - 1}$.` },
            { text: 'A hole', feedback: S`Cancel one pair and count what is left. A factor $x - 1$ remains below.` },
            { text: 'A crossing of the axis', feedback: S`A fraction is zero only when its top is zero and its bottom is not. At $x = 1$ both are zero.` }
          ]
        },
        then: { set: { z1: 1 }, animate: 'glide' },
        reveal: S`The fraction equals $1/(x - 1)$ for $x \ne 1$, so its size still grows without bound near $1$. Canceling makes a hole only when the bottom factor cancels completely.`
      },
      {
        type: 'check', id: 'order-analysis',
        title: 'Analyze in order',
        question: S`Put the steps for $f(x) = \dfrac{x^2 - 4}{x^2 - x - 2}$ in order.`,
        answer: {
          kind: 'order',
          items: [
            S`Factor: $\dfrac{(x-2)(x+2)}{(x-2)(x+1)}$.`,
            S`Record the excluded inputs $2$ and $-1$.`,
            S`Cancel to get $\dfrac{x+2}{x+1}$.`,
            S`Read a hole at $x = 2$ and a wall at $x = -1$.`
          ],
          feedback: {
            0: S`Factoring comes first. You cannot see common factors before it.`,
            1: S`Note the excluded inputs before canceling, or you lose $x = 2$.`,
            2: S`Cancel before you decide between holes and walls.`
          }
        },
        reveal: S`The hole is at $\left(2, \tfrac{4}{3}\right)$, from the reduced form. The excluded list keeps it from vanishing.`
      },
      {
        type: 'check', id: 'far-away',
        title: 'Look far away',
        question: S`Which height does $\dfrac{6x^2 + 1}{2x^2 + 5x}$ approach for very large $x$?`,
        answer: {
          kind: 'number', accept: [3], tolerance: 0,
          verify: () => 6 / 2,
          feedback: { 6: S`Divide the leading coefficients: the bottom has $2x^2$.`, 0: S`Height $0$ happens when the bottom has the higher degree. Here the degrees are equal.` }
        },
        reveal: S`For large $x$ the $1$ and $5x$ matter little, leaving $6x^2 / 2x^2 = 3$.`
      },
      {
        type: 'discover', id: 'slant',
        title: 'Tilt the dashed line',
        body: 'The dashed line across the frame is what the curve approaches far away. Change how many factors stand above and below.',
        figure: { widget: 'functions.rational', params: { zeros: 1, poles: 1, z1: -1, z2: 3, p1: 1 }, controls: ['zeros', 'poles'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'slant' }, prompt: 'Make the curve approach a slanted line.' },
        reveal: S`Two factors above and one below work. Division gives $\dfrac{(x + 1)(x - 3)}{x - 1} = x - 1 - \dfrac{4}{x - 1}$. Far away the last fraction fades, and the line $y = x - 1$ remains.`
      },
      {
        type: 'limits', id: 'degrees',
        title: 'Compare degrees',
        tests: [
          { name: 'Bottom wins', result: S`$\dfrac{x}{x^2 + 1} \to 0$. A graph may cross this line, here at $x = 0$.` },
          { name: 'Top wins by one', result: S`Long division gives the slanted line that the graph approaches.` },
          { name: 'Even degree polynomial', result: S`Both ends point the same way: up if the leading coefficient is positive, down if it is negative.` },
          { name: 'Odd degree polynomial', result: S`The ends point opposite ways, so it has at least one real root.` }
        ]
      },
      {
        type: 'check', id: 'medicine-curve',
        title: 'Read a dose curve',
        body: S`A blood level model is $C(t) = \dfrac{8t}{t^2 + 4}$ in mg/L, with $t \ge 0$ in hours.`,
        question: 'About what level remains after 20 hours?',
        answer: { kind: 'estimate', min: 0, max: 4, step: 0.1, value: 0.4, tolerance: 0.2, unit: 'mg/L', verify: () => 8 * 20 / (20 * 20 + 4) },
        reveal: S`$160/404 \approx 0.4$. For large $t$ the level behaves like $8/t$ and fades toward $0$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`List the rational candidates $\tfrac{p}{q}$ and test each with $P(c)$, the remainder on division by $x - c$.`,
          'Use multiplicity to say whether a graph touches or crosses.',
          'Factor first, then separate holes from vertical asymptotes.',
          'Compare degrees to find what the graph does far away.'
        ]
      }
    ]
  });

  register('inverse-functions-modeling', {
    objective: S`Undo a function when you can, restrict its domain when you cannot, and read the inverse as an answer to a reversed question.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'fixed',
        title: 'The point that stays',
        body: S`The blue line $f$ is $y = 2x - 1$. The red line $f^{-1}$ is its mirror image in the dashed line. Drag the blue point until it and its image coincide.`,
        figure: { widget: 'functions.inverse-mirror', params: { fn: 'line', x: 2.2, lo: -3, hi: 3, showDomain: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'on-mirror' }, prompt: 'Find the point that the mirror does not move.' },
        reveal: S`Reflecting swaps the coordinates. Only a point with $x = y$ stays put, here $(1, 1)$.`
      },
      {
        type: 'predict', id: 'parabola',
        title: 'Mirror a parabola',
        body: S`The blue curve is $y = x^2 - 2$. The red curve is its mirror image in the dashed line.`,
        question: 'Is the red curve the graph of a function?',
        figure: { widget: 'functions.inverse-mirror', params: { fn: 'square', x: 0, lo: -3, hi: 3, showDomain: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, some inputs get two outputs', correct: true, feedback: S`Two points at equal height become two points on one vertical line.` },
            { text: 'Yes, mirrors keep functions', feedback: S`A mirror swaps the roles of inputs and outputs. Two inputs with the same output become one input with two outputs.` },
            { text: 'Yes, because it is smooth', feedback: S`Smoothness does not matter. Look for two points with the same height.` }
          ]
        },
        then: { set: { x: 1.8 }, animate: 'glide' },
        reveal: S`The dotted line shows a second point with the same height. After reflection it lies above or below the first.`
      },
      {
        type: 'discover', id: 'trim',
        title: 'Trim the domain',
        body: S`Drag the ends of the thick bar on the axis. Keep a stretch of the parabola where no height repeats.`,
        figure: { widget: 'functions.inverse-mirror', params: { fn: 'square', x: 1.5, lo: -3, hi: 3 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'one-to-one' }, prompt: 'Trim until the mirror image is a function.' },
        reveal: S`Keep one side of the bottom. On $x \ge 0$ or $x \le 0$ each height appears once.`
      },
      {
        type: 'define', id: 'inverse',
        title: 'Inverse function',
        term: 'Inverse function',
        symbol: S`$f^{-1}(f(x)) = x$`,
        statement: S`$f^{-1}$ takes each output of $f$ back to the input that produced it.`,
        hypotheses: [S`$f$ is one-to-one on its domain $A$.`, S`The domain of $f^{-1}$ is the range of $f$.`, S`The range of $f^{-1}$ is $A$.`]
      },
      {
        type: 'derive', id: 'sqrt-branch',
        title: 'Choose the branch',
        body: S`Let $f(x) = x^2 - 2$ for $x \ge 0$, the piece you kept.`,
        figure: { widget: 'functions.inverse-mirror', params: { fn: 'square', x: 1.5, lo: 0, hi: 3, showDomain: false }, controls: [], readout: false },
        steps: [
          { tex: S`y = x^2 - 2`, why: S`Write the output as $y$, then solve for the input.` },
          { ask: 'Which two values could $x$ have?', tex: S`x = \pm\sqrt{y + 2}`, why: S`Add $2$. Both signs square to $y + 2$.` },
          { tex: S`x = \sqrt{y + 2}`, why: S`The domain says $x \ge 0$, so only the plus sign fits.` },
          { tex: S`f^{-1}(y) = \sqrt{y + 2}, \quad y \ge -2`, why: S`The inputs of the inverse are the outputs of $f$, and those start at $-2$.` }
        ]
      },
      {
        type: 'check', id: 'undo-line',
        title: 'Undo a line',
        body: S`Let $g(x) = 5 - 2x$.`,
        question: 'Complete the formula for the inverse.',
        answer: {
          kind: 'slots',
          template: S`$g^{-1}(y) = \dfrac{{0} - {1}}{2}$`,
          tiles: ['5', 'y', '2', '-5'],
          solution: ['5', 'y'],
          feedback: {
            '0:y': S`Solve $y = 5 - 2x$ for $x$: $2x = 5 - y$.`,
            '0:-5': S`$2x = 5 - y$, with a positive $5$.`,
            '1:5': S`The subtraction starts from $5$ and removes $y$.`
          }
        },
        hint: 'Solve y = 5 - 2x for x.',
        reveal: S`$2x = 5 - y$, so $x = (5 - y)/2$. Check: $g(1) = 3$ and $g^{-1}(3) = 1$.`
      },
      {
        type: 'counterexample', id: 'reciprocal',
        title: 'The notation trap',
        claim: S`$f^{-1}(x) = \dfrac{1}{f(x)}$.`,
        body: S`Take $f(x) = 2x + 4$.`,
        question: S`What is $f^{-1}(10)$?`,
        answer: {
          kind: 'number', accept: [3], tolerance: 0,
          verify: () => (10 - 4) / 2,
          feedback: { 24: S`That is $f(10)$, which runs forward. Ask which input gives $10$.`, '1/24': S`That is $1/f(10)$, the claim itself. Ask which input gives $10$.` }
        },
        reveal: S`$f(3) = 10$, so $f^{-1}(10) = 3$. Yet $1/f(10) = 1/24$.`,
        drops: S`The superscript $-1$ denotes the inverse function; the reciprocal is written $(f(x))^{-1}$ or $1/f(x)$.`
      },
      {
        type: 'check', id: 'undo-order',
        title: 'Undo in reverse',
        body: S`A machine adds $2$, then cubes, then subtracts $1$.`,
        question: 'Put the steps that undo it in order.',
        answer: {
          kind: 'order',
          items: [S`Add $1$.`, S`Take the cube root.`, S`Subtract $2$.`],
          feedback: {
            0: S`Start with the last thing the machine did: it subtracted $1$.`,
            1: S`Next comes the cube, so undo it with a cube root.`
          }
        },
        reveal: S`Like shoes and socks, the last step comes off first: $x = \sqrt[3]{y + 1} - 2$.`
      },
      {
        type: 'discover', id: 'wave',
        title: 'Trim a wave',
        body: S`This wave repeats its heights again and again. Drag the ends of the bar to keep one stretch, at least $1$ wide, where no height repeats.`,
        figure: { widget: 'functions.inverse-mirror', params: { fn: 'sine', x: 0.8, lo: -4.5, hi: 4.5 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'one-to-one' }, prompt: 'Trim until the mirror image is a function.' },
        hint: 'Stay between one lowest point and the next highest point.',
        reveal: S`Any stretch without a turning point inside works. Between the turning points nearest $0$, near $x = -1.57$ and $x = 1.57$, the wave takes every one of its heights once. The inverse sine uses that stretch.`
      },
      {
        type: 'limits', id: 'care',
        title: 'Swaps to watch',
        tests: [
          { name: 'Units', result: S`If $f$ maps seconds to meters, $f^{-1}$ maps meters to seconds.` },
          { name: 'Domain and range', result: S`They trade places. $2^x$ has positive outputs, so $\log_2$ accepts positive inputs.` },
          { name: 'Flat stretch', result: S`A constant piece sends many inputs to one output, so the function has no inverse.` },
          { name: 'The other side', result: S`If you keep $x \le 0$ for $f(x) = x^2 - 2$, the inverse is $-\sqrt{y + 2}$.` }
        ]
      },
      {
        type: 'check', id: 'fall',
        title: 'Time a fall',
        body: S`A dropped stone falls $d = 4.9t^2$ meters in $t$ seconds, ignoring air.`,
        question: 'About how long does a 30 m fall take?',
        answer: { kind: 'estimate', min: 0, max: 8, step: 0.1, value: 2.5, tolerance: 0.2, unit: 's', verify: () => Math.sqrt(30 / 4.9) },
        reveal: S`$t = \sqrt{d/4.9} = \sqrt{30/4.9} \approx 2.5$ s. Only the positive root has meaning, because the stone falls after release.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Test whether a function can be undone by looking for repeated outputs.',
          'Restrict a domain and pick the matching branch of the inverse.',
          'Read an inverse as the input that produced a given result.'
        ]
      }
    ]
  });

  register('conic-sections', {
    objective: S`Recognize the four conics from how a plane cuts a cone, and from the distance rules that draw them.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'slice',
        title: 'Slice the cone',
        body: S`Tilt the flat plane. The red curve is its cut through the cone. At first it is a closed oval.`,
        figure: { widget: 'lab.cone-sections', params: { tilt: 20, shift: 1.15, half: 35 }, controls: ['tilt'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'parabola' }, prompt: 'Tilt the plane until it runs parallel to the side of the cone.' },
        reveal: S`The side of this cone rises at $55^\circ$. At that tilt the plane runs parallel to it and never meets the far side. This borderline curve is a parabola.`
      },
      {
        type: 'predict', id: 'steeper',
        title: 'Tilt past the edge',
        body: S`Here the plane is parallel to the side of the cone. Next it tilts further, until it is steeper than the side.`,
        question: 'What will the cut look like?',
        figure: { widget: 'lab.cone-sections', params: { tilt: 55, shift: 0.9, half: 35 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Two separate branches', correct: true, feedback: S`A steep plane reaches both halves of the cone.` },
            { text: 'A closed oval again', feedback: S`A steeper plane runs away from the far side and never returns to close the curve.` },
            { text: 'One curve, as before', feedback: S`Steeper than the side, the plane also hits the other half of the cone.` }
          ]
        },
        then: { set: { tilt: 80 }, animate: 'glide' },
        reveal: S`This is a hyperbola: one branch on each half.`
      },
      {
        type: 'discover', id: 'string',
        title: 'Spread the foci',
        body: S`A string of length $10$ is pinned at two points, the foci, and a pencil stretches it. <strong>Eccentricity</strong> is $0$ when the foci meet. Drag the red focus outward.`,
        figure: { widget: 'functions.conic-focus', params: { kind: 'ellipse', sum: 10, c: 3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'eccentricity' }, prompt: S`Bring the eccentricity to $0.80$.` },
        reveal: S`The oval got flatter, and its two distances still add to $10$. Each focus now sits $4$ from the center, and half the string is $5$: $4/5 = 0.8$.`
      },
      {
        type: 'define', id: 'ellipse',
        title: 'The ellipse',
        term: 'Ellipse',
        symbol: S`$\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1$`,
        statement: S`The points whose distances to two foci $(\pm c, 0)$ add to $2a$. Then $b^2 = a^2 - c^2$.`,
        hypotheses: [S`The sum $2a$ exceeds the distance $2c$ between the foci.`, S`The center is at the origin and the foci lie on the $x$-axis.`]
      },
      {
        type: 'derive', id: 'b-squared',
        title: 'Find the height',
        body: S`Put the pencil at the top of the oval, $(0, b)$.`,
        figure: { widget: 'functions.conic-focus', params: { kind: 'ellipse', sum: 10, c: 3, t: Math.PI / 2, parts: 'named' }, controls: [], readout: false, locked: true },
        steps: [
          { ask: 'How do the two string pieces compare?', text: S`By symmetry both pieces have the same length.`, why: S`The top point is as far from one focus as from the other.` },
          { tex: S`\text{each piece} = a`, why: S`Together they make $2a$.` },
          { tex: S`b^2 + c^2 = a^2`, why: S`A right triangle: legs $b$ and $c$, hypotenuse $a$.` }
        ]
      },
      {
        type: 'check', id: 'semi-minor',
        title: 'Use the triangle',
        body: S`Two pegs stand $24$ m apart. A gardener ties one end of a $26$ m rope to each and traces an oval bed with the rope pulled tight. The line marked $?$ runs from the center to the top edge.`,
        question: S`How long is the line marked $?$ in meters?`,
        figure: { widget: 'functions.conic-focus', params: { kind: 'ellipse', sum: 10.4, c: 4.8, unit: 2.5, t: Math.PI / 2, parts: 'ask' }, controls: [], readout: false, locked: true },
        then: { set: { parts: 'named' } },
        answer: {
          kind: 'number', accept: [5], tolerance: 0, unit: 'm',
          verify: () => Math.sqrt(13 * 13 - 12 * 12),
          feedback: { 13: S`$13$ is $a$, the half-width. The height uses $b^2 = a^2 - c^2$.`, 2: S`Take half of each length first: $a = 13$, $c = 12$. Then subtract squares.`, 10: S`The full lengths give $\sqrt{26^2 - 24^2} = 10$, the whole height. The question asks for half.` }
        },
        hint: 'Half the rope is a, and half the peg distance is c.',
        reveal: S`$a = 13$ and $c = 12$, so $b = \sqrt{169 - 144} = 5$.`
      },
      {
        type: 'discover', id: 'directrix',
        title: 'A point and a line',
        body: S`The bars compare two distances from the point on the curve. The blue one runs to the focus. The red one runs straight down to the dashed line, the <strong>directrix</strong>. Drag the point along the curve.`,
        figure: { widget: 'functions.conic-focus', params: { kind: 'parabola', p: 1, t: 2.6 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { state: 'd1', near: 3, tolerance: 0.15 }, solution: { p: 1, t: 5.15 }, prompt: S`Find a point about $3$ from the focus.` },
        reveal: S`The two distances changed together and stayed equal all the way. A <strong>parabola</strong> is every point equally far from a focus and a directrix.`,
        more: {
          title: 'Find the equation',
          body: S`<p>Put the focus at $(0, p)$ and the directrix at $y = -p$, with $p > 0$. Equal distances give $x^2 + (y - p)^2 = (y + p)^2$.</p><p>Expand and cancel: $x^2 = 4py$.</p>`
        }
      },
      {
        type: 'check', id: 'difference',
        title: 'Keep the difference',
        body: S`On this <strong>hyperbola</strong> the distances to the two foci always differ by $4$. Each focus is $3$ from the center. A <strong>vertex</strong> is the turning point of a branch, and the line marked $?$ runs to one from the center.`,
        question: 'How far is each vertex from the center?',
        figure: { widget: 'functions.conic-focus', params: { kind: 'hyperbola', diff: 4, c: 3, t: 2.9, parts: 'ask' }, controls: [], readout: false },
        then: { set: { parts: 'named' } },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$2$`, correct: true, feedback: S`At a vertex the distances are $3 + 2$ and $3 - 2$, which differ by $4$.` },
            { text: S`$4$`, feedback: S`$4$ is the distance from one vertex to the other. Each sits half as far from the center.` },
            { text: S`$1$`, feedback: S`$1$ is the gap from a vertex to its nearest focus.` }
          ]
        },
        reveal: S`With vertices at $\pm a$ and foci at $\pm c$, the difference is $(c + a) - (c - a) = 2a$. The equation is $\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1$ with $b^2 = c^2 - a^2$, here $5$.`
      },
      {
        type: 'check', id: 'complete-square',
        title: 'Find the circle',
        body: S`The equation $x^2 - 4x + y^2 + 10y = 7$ describes a circle.`,
        question: 'Complete the standard form.',
        answer: {
          kind: 'slots',
          template: S`$(x \, {0})^2 + (y \, {1})^2 = {2}$`,
          tiles: ['-2', '+5', '36', '+2', '-5', '7'],
          solution: ['-2', '+5', '36'],
          feedback: {
            '0:+2': S`$(x + 2)^2$ expands to $x^2 + 4x + 4$. The equation has $-4x$.`,
            '1:-5': S`$(y - 5)^2$ gives $-10y$. The equation has $+10y$.`,
            '2:7': S`Both completed squares added $4$ and $25$ to the left. Add them to the right too.`
          }
        },
        reveal: S`$7 + 4 + 25 = 36$, so the center is $(2, -5)$ and the radius is $6$.`
      },
      {
        type: 'limits', id: 'eccentricity',
        title: 'One number sorts them',
        body: S`The <strong>eccentricity</strong> $e$ measures how far a conic is from a circle. For an ellipse and a hyperbola, $e = c/a$.`,
        tests: [
          { name: 'Ellipse', result: S`$0 \le e < 1$. At $e = 0$ the foci meet and the oval is a circle. As $e \to 1$ it gets thinner compared with its length.` },
          { name: 'Parabola', result: S`$e = 1$: the distance to the focus equals the distance to the directrix.` },
          { name: 'Hyperbola', result: S`$e > 1$: each focus lies farther out than its vertex.` },
          { name: 'Through the tip', result: S`A plane through the tip of the cone cuts only a point, one line, or two crossing lines. These are the degenerate cases.` }
        ]
      },
      {
        type: 'check', id: 'orbit',
        title: 'How round is our orbit?',
        body: S`Earth's orbit has $a \approx 149.6$ million km and $e \approx 0.0167$. The Sun sits at one focus, $c = ae$ from the center.`,
        question: 'How much farther from the Sun is Earth at its farthest point than at its closest?',
        answer: { kind: 'estimate', min: 0, max: 30, step: 0.5, value: 5, tolerance: 1, unit: 'million km', verify: () => 2 * 149.6 * 0.0167 },
        reveal: S`The distances are $a + c$ and $a - c$, so they differ by $2c = 2ae \approx 5$ million km. The orbit is nearly a circle.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Name the conic from the tilt of the cutting plane.',
          'State the distance rule of an ellipse, a parabola, and a hyperbola.',
          S`Find an ellipse's height or focus with $b^2 = a^2 - c^2$.`,
          'Complete the square to read a center and radius.'
        ]
      }
    ]
  });

  register('systems-matrices', {
    objective: S`Solve linear systems with row operations, and use a determinant to tell whether one solution exists.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'both',
        title: 'Satisfy two equations',
        body: S`Move the point labeled $(1, 2)$ until both $2x - y = 3$ and $x + 2y = 4$ hold.`,
        figure: { widget: 'linear.row-picture', params: { x: 1, y: 2, system: 'one' }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'solve' }, prompt: 'Make both equations true.' },
        reveal: S`The answer $(2, 1)$ is where the two lines cross. In the picture named "Columns: one path", the same numbers say how much of each arrow you need to reach the target.`
      },
      {
        type: 'predict', id: 'add-rows',
        title: 'Subtract a multiple',
        body: S`Rows: $x + y = 3$ and $3x - y = 5$. Now replace row 2 by row 2 minus $3$ times row 1.`,
        question: 'What happens to the crossing point?',
        figure: { widget: 'linear.elimination', params: { k: 0, m: 0 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays where it is', correct: true, feedback: S`A point that satisfies both rows also satisfies any combination of them.` },
            { text: 'It moves along row 1', feedback: S`Row 1 is unchanged, but the new row 2 is still true at the old crossing.` },
            { text: 'It moves off both lines', feedback: S`Both equations held at that point, so their combination does too.` }
          ]
        },
        then: { set: { k: -3 }, animate: 'glide' },
        reveal: S`Row 2 became $-4y = -4$, a flat line through the same point. Now $y = 1$, and row 1 gives $x = 2$.`
      },
      {
        type: 'idea', id: 'row-ops',
        title: 'Three safe moves',
        body: S`<p>Write a system as a table of numbers, its <strong>augmented matrix</strong>. The equation $x + 2y = 5$ becomes the row $[1\;2 \mid 5]$, with the right side after the bar.</p><p>You may swap rows, multiply a row by a nonzero number, or add a multiple of one row to another. Each move can be undone, so the solutions stay the same.</p>`
      },
      {
        type: 'check', id: 'clear-x',
        title: 'Clear an x',
        body: S`Start with rows $[1\;2\mid 5]$ and $[2\;7\mid 16]$. Subtract $2$ times row 1 from row 2.`,
        question: 'What is the new row 2?',
        answer: {
          kind: 'slots',
          template: S`$[\,{0} \;\; {1} \mid {2}\,]$`,
          tiles: ['0', '3', '6', '2', '11'],
          solution: ['0', '3', '6'],
          feedback: {
            '1:2': S`$2$ is the entry of row 1. Row 2 becomes $7 - 2 \cdot 2 = 3$.`,
            '2:11': S`$16 - 5 = 11$ subtracts row 1 once. Subtract it twice: $16 - 2 \cdot 5 = 6$.`
          }
        },
        hint: 'Apply the same subtraction to every entry, including the constant.',
        reveal: S`The new row says $3y = 6$, so $y = 2$. Then $x + 4 = 5$ gives $x = 1$.`
      },
      {
        type: 'discover', id: 'collapse',
        title: 'Flatten the plane',
        body: S`Each arrow shows one column of a $2 \times 2$ matrix: across, then up. Drag an arrow until the whole grid collapses to a line.`,
        figure: { widget: 'linear.matrix-grid', params: { a: 2, c: 0.5, b: 0.5, d: 1.5, firstName: S`\text{column 1}`, secondName: S`\text{column 2}` }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'collapse' }, prompt: 'Make the two arrows lie on one line.' },
        reveal: S`Every point now lands on that line, so many inputs share an output. The area factor, the determinant, is $0$.`
      },
      {
        type: 'define', id: 'determinant',
        title: 'The determinant',
        term: 'Determinant of a 2 by 2 matrix',
        symbol: S`$\det \begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc$`,
        statement: S`Write a system as $Ax = v$: the matrix $A$ holds the coefficients, $x$ the unknowns, and $v$ the right sides. When $A$ is square, the system has exactly one solution for every $v$ precisely when $\det A \ne 0$.`,
        hypotheses: [S`$A$ is square.`, S`The test concerns the coefficient matrix, not the right side.`]
      },
      {
        type: 'counterexample', id: 'zero-det',
        title: 'Zero is not the same as none',
        claim: S`If $\det A = 0$, the system has no solution.`,
        body: S`Take $2x - y = 3$ and $-2x + y = -3$, with $\det A = 0$.`,
        figure: { widget: 'linear.row-picture', params: { x: 1, y: 2, system: 'many' }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { state: 'solved', is: true }, solution: { x: 1, y: -1 }, prompt: 'Drag the point to a solution.' },
        reveal: S`Row 2 is $-1$ times row 1, so both rows describe one line and every point of it is a solution. With $-2x + y = 1$ instead, the lines would be parallel and there would be none.`,
        drops: S`A zero determinant rules out exactly one solution, and the right side decides between none and many.`
      },
      {
        type: 'derive', id: 'inverse',
        title: 'Build the inverse',
        body: S`Solve $ax + by = p$ and $cx + dy = q$ for any right side.`,
        steps: [
          { ask: 'How can you remove $y$?', tex: S`adx + bdy = dp, \quad bcx + bdy = bq`, why: S`Multiply the first row by $d$ and the second by $b$.` },
          { tex: S`(ad - bc)\,x = dp - bq`, why: S`Subtract. The $y$ terms cancel.` },
          { ask: 'What does the same method give for $y$?', tex: S`(ad - bc)\,y = aq - cp`, why: S`Multiply the first row by $c$ and the second by $a$, then subtract to remove $x$.` },
          { tex: S`\begin{pmatrix} x \\ y \end{pmatrix} = \dfrac{1}{ad - bc} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix} \begin{pmatrix} p \\ q \end{pmatrix}`, why: S`Divide both by $ad - bc$, which must not be $0$. The matrix that turns the right side into the answer is the <strong>inverse</strong> $A^{-1}$.` }
        ]
      },
      {
        type: 'check', id: 'area',
        title: 'Scale an area',
        body: S`This matrix turns the unit square into the shaded shape. It stretches every area by the same factor, $|\det A|$.`,
        question: S`Another shape has area $4$. What area does it have after the same matrix acts on it?`,
        figure: { widget: 'linear.matrix-grid', params: { a: 3, c: 1, b: 1, d: 2, showLetter: false }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$20$`, correct: true, feedback: S`$\det A = 3 \cdot 2 - 1 \cdot 1 = 5$, and $5 \cdot 4 = 20$.` },
            { text: S`$5$`, feedback: S`$5$ is the new area of the unit square. This shape starts with area $4$.` },
            { text: S`$28$`, feedback: S`$28 = 7 \cdot 4$ adds the products. The determinant subtracts: $3 \cdot 2 - 1 \cdot 1$.` }
          ]
        },
        reveal: S`The shaded shape has area $|3 \cdot 2 - 1 \cdot 1| = 5$. Every area grows by that factor. A negative determinant would also flip the plane over.`
      },
      {
        type: 'limits', id: 'checks',
        title: 'Check a solution',
        tests: [
          { name: 'Substitute', result: S`Put the answer into every original equation, not the reduced ones.` },
          { name: 'Contradiction', result: S`A row $0 = 5$ means no solution.` },
          { name: 'Empty row', result: S`A row $0 = 0$ gives no information, so a free variable may remain.` },
          { name: 'Almost parallel', result: S`Lines that are almost parallel cross at a point that moves far when the data change a little.` }
        ]
      },
      {
        type: 'check', id: 'plan',
        title: 'Plan an elimination',
        question: 'Order the steps that solve a two equation system.',
        answer: {
          kind: 'order',
          items: [
            'Write the augmented matrix.',
            'Remove the first unknown from row 2.',
            'Solve row 2 for the second unknown.',
            'Put it into row 1 for the first unknown.',
            'Check both original equations.'
          ],
          feedback: {
            0: 'Set up the numbers before you change them.',
            1: 'Row 2 still has two unknowns. Clear one first.',
            2: 'Row 1 needs one value before it can give the other.'
          }
        },
        reveal: 'Elimination turns two unknowns into one, and back substitution returns the other.'
      },
      {
        type: 'check', id: 'nutrition',
        title: 'Mix two foods',
        body: S`Food A has $3$ g protein and $1$ g fat per portion. Food B has $1$ g protein and $2$ g fat. A meal needs $11$ g protein and $7$ g fat.`,
        question: 'How many portions of Food A?',
        answer: {
          kind: 'number', accept: [3], tolerance: 0,
          verify: () => (2 * 11 - 1 * 7) / (3 * 2 - 1 * 1),
          feedback: { 2: S`$2$ is the number of portions of Food B.` }
        },
        reveal: S`Solve $3a + b = 11$ and $a + 2b = 7$: $a = 3$ and $b = 2$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Solve a small system by row operations and back substitution.',
          'Use a determinant to tell one solution from the other cases.',
          'Check an answer in the original equations.'
        ]
      }
    ]
  });

  register('sequences-series-sums', {
    objective: S`Add arithmetic and geometric sums, say when an endless sum settles, and expand powers of a sum.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'ten',
        title: 'Aim for ten',
        body: S`Each bar is one term: $4$, then $4r$, then $4r^2$, and so on. Each starts at the height where the last one ended, so its end marks the running total. $S_{10}$ is the total of ten terms. Choose $r$ so the totals level off at $10$.`,
        figure: { widget: 'functions.sequences', params: { kind: 'geometric', first: 4, r: 0.5, n: 10, stack: 1 }, controls: ['r'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'limit-ten' }, prompt: 'Make the totals approach 10.' },
        reveal: S`From a first term of $4$, the ratio $r = 0.6$ works: the totals approach $4 / (1 - 0.6) = 10$. Every added piece is $0.6$ times the piece before it, and that fades fast enough for the total to settle.`
      },
      {
        type: 'predict', id: 'negative',
        title: 'Flip the sign',
        body: S`Now let $r = -0.5$, so the terms are $4, -2, 1, -0.5$, and so on.`,
        question: 'What will the running totals do?',
        figure: { widget: 'functions.sequences', params: { kind: 'geometric', first: 4, r: 0.5, n: 10, stack: 1 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Jump up and down and settle', correct: true, feedback: S`The jumps halve each time, around $8/3$.` },
            { text: 'Fall without end', feedback: S`The negative terms are each half the size of the previous one, so they cannot drag the total far.` },
            { text: 'Swing by the same amount forever', feedback: S`That needs $r = -1$. Here each jump is half the previous one.` }
          ]
        },
        then: { set: { r: -0.5 }, animate: 'glide' },
        reveal: S`The totals are $4, 2, 3, 2.5$, and close in on $4 / 1.5 = 8/3$.`
      },
      {
        type: 'idea', id: 'two-kinds',
        title: 'Add or multiply',
        body: S`<p>An <strong>arithmetic</strong> sequence adds a fixed difference $d$ at each step. A <strong>geometric</strong> sequence multiplies by a fixed ratio $r$.</p><p>A <strong>series</strong> is the sum of the terms. Its partial sums are the running totals you saw.</p>`
      },
      {
        type: 'discover', id: 'pairing',
        title: 'Add without adding',
        body: S`The blue staircase shows $1 + 2 + 3 + 4 + 5$. The second one is a copy.`,
        figure: { widget: 'reasoning.triangular-pairing', params: { n: 5, join: 0 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'joined' }, prompt: 'Drag the copy until the two staircases fit together.' },
        reveal: S`The rectangle holds $5 \cdot 6 = 30$ squares, so one staircase holds $15$. Each row pairs a first term with a last one. For any arithmetic sequence, twice the sum is $n \cdot (\text{first} + \text{last})$.`
      },
      {
        type: 'check', id: 'thirty',
        title: 'Sum thirty terms',
        body: S`A sequence starts $4, 9, 14, \ldots$ and keeps adding $5$.`,
        question: 'What is the sum of the first 30 terms?',
        answer: {
          kind: 'number', accept: [2295], tolerance: 0,
          verify: () => Array.from({ length: 30 }, (_, i) => 4 + 5 * i).reduce((a, b) => a + b, 0),
          feedback: { 149: S`$149$ is the last term. Now add all $30$.`, 4590: S`That is $30$ times first plus last. Each pair covers two terms, so halve.`, 2370: S`That takes $154$ as the last term. From term $1$ to term $30$ there are $29$ steps of $5$.` }
        },
        hint: 'Pair the first term with the last.',
        reveal: S`The last term is $4 + 29 \cdot 5 = 149$. Then $S = 30 \cdot (4 + 149)/2 = 2295$.`
      },
      {
        type: 'derive', id: 'geometric-limit',
        title: 'Cancel the middle',
        body: S`Let $S = 1 + r + r^2 + \cdots + r^{n-1}$, a sum of $n$ terms.`,
        steps: [
          { ask: 'Multiply by r. Which terms are shared?', tex: S`rS = r + r^2 + \cdots + r^n`, why: S`Every term shifts one place to the right.` },
          { tex: S`S - rS = 1 - r^n`, why: S`The shared terms cancel.` },
          { tex: S`S = \dfrac{1 - r^n}{1 - r}`, why: S`Divide, which needs $r \ne 1$.` },
          { tex: S`S \to \dfrac{1}{1 - r}`, why: S`When $|r| < 1$, the power $r^n$ shrinks to $0$.` }
        ]
      },
      {
        type: 'define', id: 'infinite',
        title: 'The endless geometric sum',
        term: 'Geometric series',
        symbol: S`$\sum_{k=0}^{\infty} a r^k = \dfrac{a}{1 - r}$`,
        statement: S`The partial sums of $a + ar + ar^2 + \cdots$ approach $\dfrac{a}{1 - r}$.`,
        hypotheses: [S`$|r| < 1$.`, S`$a$ is the first term.`]
      },
      {
        type: 'counterexample', id: 'harmonic',
        title: 'Small terms, big sum',
        claim: S`If the terms approach $0$, the endless sum is finite.`,
        body: S`Each row adds one term of $1 + \tfrac12 + \tfrac13 + \tfrac14 + \cdots$.`,
        figure: { widget: 'calculus.series-sums', params: { series: 'harmonic', n: 4 }, controls: ['n'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'past-three' }, prompt: S`Add terms until the sum passes $3$.` },
        reveal: [
          S`Eleven terms pass $3$, and the sum never stops growing. Group the terms: $\tfrac13 + \tfrac14 > 2 \cdot \tfrac14 = \tfrac12$, and $\tfrac15 + \cdots + \tfrac18 > 4 \cdot \tfrac18 = \tfrac12$.`,
          S`Each block has twice as many terms as the one before, so each adds more than $\tfrac12$. Endlessly many blocks carry the sum past every number.`
        ],
        drops: S`A finite sum needs terms that approach $0$. That condition alone does not guarantee one.`
      },
      {
        type: 'discover', id: 'ten-paths',
        title: 'Count the paths',
        body: S`Each number counts the paths from the top. Choose the row $n$ and place $k$ with exactly $10$ paths.`,
        figure: { widget: 'functions.binomial', params: { n: 4, k: 2 }, controls: ['n', 'k'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'ten' }, prompt: 'Find a place that 10 paths reach.' },
        reveal: S`Row $5$ holds $1, 5, 10, 10, 5, 1$. Each entry inside the triangle adds the two above it.`
      },
      {
        type: 'check', id: 'fourth-power',
        title: 'Expand a fourth power',
        body: S`To expand, take an $x$ or a $y$ from each of the four factors, just as a path steps left or right in each row. So the coefficients are the path counts in row $4$.`,
        question: 'Fill in the missing coefficients.',
        answer: {
          kind: 'slots',
          template: S`$(x + y)^4 = x^4 + {0}x^3y + {1}x^2y^2 + {2}xy^3 + y^4$`,
          tiles: ['4', '6', '3', '8', '4'],
          solution: ['4', '6', '4'],
          feedback: {
            '1:8': S`Add the neighbors in row $3$, which is $1, 3, 3, 1$: $3 + 3 = 6$.`,
            '0:3': S`The entries come from row $4$. There are $4$ ways to choose which factor gives the $y$.`,
            '2:3': S`Row $4$ is symmetric.`
          }
        },
        reveal: S`The coefficient of $x^3 y$ counts the $4$ factors that could give $y$. The entries total $2^4 = 16$.`
      },
      {
        type: 'check', id: 'odd-bars',
        title: 'Read sigma notation',
        body: S`The sign $\sum$ asks for a sum. Put each whole number $k$, from the lower number up to the upper one, into the rule, and add the results.`,
        figure: { widget: 'functions.sigma-bars', params: { rule: 'odd', from: 3, to: 7 }, controls: [], readout: false, locked: true },
        question: S`The blue bars show $\sum_{k=3}^{7} (2k + 1)$. What is the sum?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$55$`, correct: true, feedback: S`$7 + 9 + 11 + 13 + 15$, five terms from $k = 3$ to $k = 7$.` },
            { text: S`$63$`, feedback: S`$63$ starts at $k = 1$. The lower number says to start at $k = 3$.` },
            { text: S`$40$`, feedback: S`$40$ stops at $k = 6$. The upper number, $7$, is included.` },
            { text: S`$15$`, feedback: S`$15$ is the last term alone. The sign $\sum$ asks for the total.` }
          ]
        },
        reveal: S`There are $7 - 3 + 1 = 5$ terms. Pairing gives $5 \cdot (7 + 15)/2 = 55$.`
      },
      {
        type: 'check', id: 'multiplier',
        title: 'Money that circulates',
        body: S`A town spends USD 100 million on a bridge. Each recipient spends $80\%$ of what they receive, and so on.`,
        question: 'About how much spending happens in total, in millions, counting the bridge itself?',
        answer: { kind: 'estimate', min: 100, max: 1000, step: 10, value: 500, tolerance: 30, unit: 'million USD', verify: () => 100 / (1 - 0.8) },
        reveal: S`$100 + 80 + 64 + \cdots = 100 / (1 - 0.8) = 500$. The model assumes the same share each round and endless rounds.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Sum arithmetic and finite geometric series.',
          S`Decide when an endless geometric sum exists and find it.`,
          'Read binomial coefficients from rows of path counts.'
        ]
      }
    ]
  });

  register('polar-complex-plane', {
    objective: S`Locate points by distance and angle, multiply complex numbers as turns and stretches, and find roots of unity.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'quarter',
        title: 'A quarter turn',
        body: S`Each arrow is a complex number $a + bi$: $a$ across and $b$ up. The red arrow $zw$ is the product of $z$ and $w$. Drag $w$ until $zw$ is $z$ turned $90^\circ$ counterclockwise with the same length.`,
        figure: { widget: 'functions.complex-multiply', params: { mode: 'product', zx: 1.4, zy: 0.7, wx: 0.6, wy: 1.4 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'quarter-turn' }, prompt: 'Make the product a quarter turn of z.' },
        reveal: S`$w = i$, the point $(0, 1)$. Multiplying by $i$ turns every arrow $90^\circ$ counterclockwise. Doing it twice turns by $180^\circ$, so $i^2 = -1$.`
      },
      {
        type: 'predict', id: 'half-turn',
        title: 'Turn twice',
        body: S`The blue arrow $z$ stays where it is. Now replace $w = i$ by $w = -1$.`,
        question: S`Where will the red arrow $zw$ point, compared with $z$?`,
        figure: { widget: 'functions.complex-multiply', params: { mode: 'product', zx: 1.4, zy: 0.7, wx: 0, wy: 1 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`The opposite way: $z$ turned by $180^\circ$`, correct: true, feedback: S`$-1$ is $i \cdot i$, two quarter turns.` },
            { text: S`To the mirror image of $z$ in the real axis`, feedback: S`A mirror would keep the real part. Multiplying by $-1$ changes both signs.` },
            { text: S`The same way as $z$, but shorter`, feedback: S`The length of $-1$ is $1$, so lengths stay. Its angle is $180^\circ$, so the direction changes.` }
          ]
        },
        then: { set: { wx: -1, wy: 0 }, animate: 'glide' },
        reveal: S`The product points the opposite way. Both coordinates of $z$ changed sign.`
      },
      {
        type: 'idea', id: 'turn-stretch',
        title: 'Length and angle',
        body: S`<p>A complex number $z = a + bi$ is the point $(a, b)$. Its <strong>modulus</strong> $|z|$ is its distance from $0$. For $z \ne 0$, its <strong>argument</strong> is its angle from the positive real axis, up to full turns.</p><p>Multiplying multiplies the lengths and adds the angles.</p>`
      },
      {
        type: 'discover', id: 'negative-r',
        title: 'Point backwards',
        body: S`The ray from the center turns to the angle $\theta$. The rule $r = 3\cos 2\theta$ says how far to go along it. Drag the end of the ray until $r$ is negative.`,
        figure: { widget: 'functions.polar', params: { curve: 'rose', k: 2, theta: 0.5235987755982988 }, controls: ['theta'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'negative' }, prompt: 'Find an angle where r is negative.' },
        reveal: S`A negative $r$ means: go the distance $|r|$ in the opposite direction, at $\theta + 180^\circ$.`
      },
      {
        type: 'define', id: 'polar',
        title: 'Polar coordinates',
        term: 'Polar coordinates',
        symbol: S`$x = r\cos\theta, \; y = r\sin\theta$`,
        statement: S`The pair $(r, \theta)$ names the point reached by going $r$ along the direction $\theta$.`,
        hypotheses: [S`$r$ may be negative, meaning the opposite direction.`, S`A point has many names: adding $360^\circ$ to $\theta$ changes nothing. The origin is $r = 0$ with any $\theta$.`]
      },
      {
        type: 'check', id: 'convert',
        title: 'Name the point',
        body: S`Take the point $(-1, \sqrt{3})$.`,
        question: 'Give a polar pair with positive r.',
        answer: {
          kind: 'slots',
          template: S`$(r, \theta) = ({0},\; {1}^\circ)$`,
          tiles: ['2', '4', '120', '60'],
          solution: ['2', '120'],
          feedback: {
            '0:4': S`$4$ is $r^2$. Take the square root.`,
            '1:60': S`$60^\circ$ points into the upper right. The point has a negative $x$.`
          }
        },
        hint: 'Which quadrant is the point in?',
        reveal: S`$r = \sqrt{1 + 3} = 2$. The point is upper left with reference angle $60^\circ$, so $\theta = 120^\circ$.`
      },
      {
        type: 'counterexample', id: 'arctan',
        title: 'The calculator slip',
        claim: S`The argument of $a + bi$ is $\arctan(b/a)$.`,
        body: S`A calculator returns $\arctan(b/a)$ as the angle between $-90^\circ$ and $90^\circ$ whose tangent is $b/a$. For $-\sqrt{3} - i$ it gives $30^\circ$.`,
        question: 'What is the true argument, in degrees from 0 to 360?',
        answer: {
          kind: 'number', accept: [210], tolerance: 0, unit: 'degrees',
          verify: () => Math.round((Math.atan2(-1, -Math.sqrt(3)) * 180) / Math.PI + 360),
          feedback: { 30: S`$30^\circ$ points up and right. Both parts of this number are negative.`, 150: S`$150^\circ$ points up and left. The imaginary part is negative.` }
        },
        reveal: S`The point is in the lower left, so the argument is $180^\circ + 30^\circ = 210^\circ$.`,
        drops: S`The arctan formula gives the right direction only when $a > 0$.`
      },
      {
        type: 'derive', id: 'angles-add',
        title: 'Why angles add',
        body: S`Write $z = r(\cos\alpha + i\sin\alpha)$ and $w = s(\cos\beta + i\sin\beta)$.`,
        figure: { widget: 'functions.complex-multiply', params: { mode: 'product', zx: 1.2, zy: 0.5, wx: 0.8, wy: 0.9 }, controls: [], readout: true },
        steps: [
          { ask: 'Multiply out. Where does the minus come from?', tex: S`\begin{aligned} \tfrac{zw}{rs} &= \cos\alpha\cos\beta - \sin\alpha\sin\beta \\ &+ i\,(\sin\alpha\cos\beta + \cos\alpha\sin\beta) \end{aligned}`, why: S`The term $i \cdot i = -1$ gives the minus sign.` },
          { tex: S`zw = rs\,[\cos(\alpha + \beta) + i\sin(\alpha + \beta)]`, why: S`These are the angle sum formulas.` },
          { text: S`So the modulus is $rs$ and the argument is $\alpha + \beta$.`, why: S`Read them off the polar form.` }
        ]
      },
      {
        type: 'check', id: 'fourth',
        title: 'A fast power',
        body: S`$z$ has modulus $2$ and argument $30^\circ$.`,
        question: S`What is the real part of $z^4$?`,
        answer: {
          kind: 'number', accept: [-8], tolerance: 0,
          verify: () => Math.round(2 ** 4 * Math.cos((4 * 30 * Math.PI) / 180)),
          feedback: { 8: S`$120^\circ$ lies left of the imaginary axis, so the real part is negative.`, 16: S`$16$ is the length of $z^4$. Its real part is $16\cos 120^\circ$.` }
        },
        reveal: S`$|z^4| = 16$ and the angle is $120^\circ$, so the real part is $16 \cdot (-\tfrac12) = -8$.`
      },
      {
        type: 'discover', id: 'unity',
        title: 'Return to one',
        body: S`Drag $z$ until its third power lands on $1$. Do not choose $z = 1$ itself.`,
        figure: { widget: 'functions.complex-multiply', params: { mode: 'powers', zx: 0.9, zy: 0.5, n: 3, roots: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'root-of-unity' }, prompt: 'Find z other than 1 with z cubed equal to 1.' },
        reveal: S`$z$ sits $120^\circ$ or $240^\circ$ around the unit circle. Three turns of $120^\circ$ make one full circle, and three of $240^\circ$ make two.`
      },
      {
        type: 'limits', id: 'roots',
        title: 'Count the roots',
        tests: [
          { name: 'Equation', result: S`$z^n = 1$ has exactly $n$ complex solutions for a positive integer $n$.` },
          { name: 'Where they sit', result: S`For $n \ge 3$ they are the corners of a regular $n$-gon on the unit circle, with one corner at $1$.` },
          { name: 'Sum', result: S`For $n \ge 2$ the roots add to $0$, by symmetry.` },
          { name: 'Zero', result: S`The argument of $0$ is undefined.` }
        ]
      },
      {
        type: 'check', id: 'antenna',
        title: 'Two phases',
        body: S`An engineer writes a signal as a complex number of length $3$ and angle $20^\circ$. A filter multiplies it by another one, of length $0.5$ and angle $50^\circ$.`,
        question: 'About what is the output length?',
        answer: { kind: 'estimate', min: 0, max: 5, step: 0.1, value: 1.5, tolerance: 0.2, verify: () => 3 * 0.5 },
        reveal: S`Lengths multiply: $3 \cdot 0.5 = 1.5$. The angle becomes $20^\circ + 50^\circ = 70^\circ$. This models a single frequency.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Convert between points and polar pairs, checking the quadrant.',
          'Multiply complex numbers by multiplying lengths and adding angles.',
          'Place the roots of unity around a circle.'
        ]
      }
    ]
  });
})();
