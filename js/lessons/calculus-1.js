/* Card lessons for the module "calculus-1". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('calculus-1', topicId, spec);

  register('limits-continuity', {
    objective: 'Say where a function is heading, and use that to tell when a graph has no break.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'hole',
        title: 'Aim at a missing point',
        body: S`Drag the red column narrower until every visible point of the line inside it sits in the teal band. The line has a hole at $x = 2$.`,
        figure: { widget: 'calculus.limit-window', params: { fn: 'hole', eps: 1, delta: 1.4, letters: 'none' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'fit' }, prompt: 'Narrow the column until the line stays in the band.' },
        reveal: S`The point at $x = 2$ is missing, yet the nearby heights crowd around $3$. You never needed the value at $2$ to see where the line was going.`
      },
      {
        type: 'predict', id: 'tighter',
        title: 'Shrink the band',
        body: S`Here the line stays in the teal band all the way across the red column. Soon the band gets much thinner.`,
        question: 'Will some narrower column still keep the line in the band?',
        figure: { widget: 'calculus.limit-window', params: { fn: 'hole', eps: 1, delta: 0.9, letters: 'none' }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Yes, for any band, however thin', correct: true, feedback: S`On this line, staying within $0.25$ of $x = 2$ keeps the height within $0.25$ of $3$.` },
            { text: 'No, the hole spoils thin bands', feedback: S`The hole is a single missing point. The column only tests points that exist, and the ones near $2$ sit close to height $3$.` },
            { text: 'Only if the column has zero width', feedback: S`A column of zero width holds no points to test. The line passes with a small positive width.` }
          ]
        },
        then: { set: { eps: 0.25, delta: 0.24 }, animate: 'glide' },
        reveal: S`The column narrowed with the band. Whatever thinness you ask for, a column exists. That is what "heading to $3$" means.`
      },
      {
        type: 'idea', id: 'limit-idea',
        title: 'The limit',
        body: S`<p>When the heights of $f(x)$ settle toward one number $L$ as $x$ closes in on $a$, we call $L$ the <strong>limit</strong> and write</p><p>$$\lim_{x\to a} f(x) = L$$</p><p>The limit looks at the neighbors of $a$. It ignores what happens at $a$ itself.</p>`,
        figure: { widget: 'calculus.limit-window', params: { fn: 'hole', eps: 0.5, delta: 0.45, letters: 'limit' }, controls: [], readout: false }
      },
      {
        type: 'check', id: 'cancel',
        title: 'Fill the hole',
        body: S`At $x = 5$ the formula $f(x) = \dfrac{x^2 - 25}{x - 5}$ reads $0/0$, so it has no value there.`,
        question: S`Find $\lim_{x\to 5} f(x)$.`,
        answer: {
          kind: 'number', accept: [10], tolerance: 0,
          verify: () => 5 + 5,
          feedback: {
            0: S`$0/0$ is a warning, not an answer. Factor the top and look at nearby inputs.`,
            5: S`That is the input you approach. After canceling, $f(x) = x + 5$ near $5$.`,
            25: S`$25$ comes from the top alone. Factor $x^2 - 25 = (x-5)(x+5)$.`
          }
        },
        hint: 'Factor the numerator. What cancels when x is not 5?',
        reveal: S`For $x \ne 5$, $f(x) = x + 5$. The limit only looks near $5$, so it equals $10$.`
      },
      {
        type: 'discover', id: 'jump',
        title: 'Break the window',
        body: S`This graph jumps at $x = 2$. Drag the teal band thinner until no column width can keep the graph inside it.`,
        figure: { widget: 'calculus.limit-window', params: { fn: 'jump', level: 2.75, eps: 1.2, delta: 0.6, letters: 'limit' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'no-delta' }, prompt: 'Find a band no column can satisfy.' },
        reveal: S`Left of $2$ the graph heads to $2$. Right of $2$ it heads to $3.5$. No single $L$ is near both once the band is thinner than the gap, so no limit exists at $2$.`
      },
      {
        type: 'define', id: 'continuity',
        title: 'Continuity at a point',
        term: 'Continuous at a',
        symbol: S`$\lim_{x\to a} f(x) = f(a)$`,
        statement: S`A function is continuous at $a$ when the value it heads toward is the value it takes.`,
        hypotheses: [S`$f(a)$ is defined.`, S`$\lim_{x\to a} f(x)$ exists, so both sides agree.`, S`The limit equals $f(a)$.`]
      },
      {
        type: 'check', id: 'repair',
        title: 'Close the gap',
        body: S`The two pieces miss each other at the break. Lift the right piece by its large red handle until they meet.`,
        figure: { widget: 'functions.piecewise', params: { left: 'line', cut: 1, k: -1, m: 0.5, owner: 'right' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'continuous' }, prompt: 'Make the graph continuous.' },
        reveal: S`Continuity asks the two one-sided limits and the value to agree. Once the right piece starts where the left piece ends, all three match.`
      },
      {
        type: 'check', id: 'piece-k',
        title: 'Choose the constant',
        body: S`Let $f(x) = x^2$ for $x < 3$ and $f(x) = kx$ for $x \ge 3$.`,
        question: 'Fill in the matching condition that makes f continuous at 3.',
        answer: {
          kind: 'slots',
          template: S`${'$'}{0} = {1} \cdot k$`,
          tiles: ['9', '3', '6', '27'],
          solution: ['9', '3'],
          feedback: {
            '0:3': S`$3$ is the input. The left piece squares it.`,
            '0:6': S`The left piece is $x^2$, so at $3$ it reads $3^2$, not $2 \cdot 3$.`,
            '0:27': S`$27$ is $3^3$. The left piece is a square.`,
            '1:9': S`The right piece is $k$ times $x$, and $x = 3$ at the break.`
          }
        },
        hint: 'Both pieces must give the same height at x = 3.',
        reveal: S`The left side heads to $9$, and the right piece takes the value $3k$. So $9 = 3k$ and $k = 3$.`
      },
      {
        type: 'check', id: 'ivt-order',
        title: 'Trap a solution',
        body: S`Where does $\cos x$ equal $x$? No algebra isolates $x$ here, yet you can prove that a solution exists.`,
        question: 'Put the argument in order.',
        answer: {
          kind: 'order',
          items: [
            S`Set $g(x) = x - \cos x$, which has no breaks on $[0, 1]$.`,
            S`Compute $g(0) = -1 < 0$ and $g(1) = 1 - \cos 1 > 0$.`,
            S`The value $0$ lies between $g(0)$ and $g(1)$.`,
            S`So $g(c) = 0$ for some $c$ in $(0, 1)$.`,
            S`At that $c$, $\cos c = c$.`
          ],
          feedback: {
            0: 'Name the function and say why it has no breaks first.',
            1: 'Evaluate the two ends before you compare anything with 0.',
            2: 'Check that 0 sits between the two end values.',
            3: 'The theorem gives a point c before you can rewrite it.'
          }
        },
        reveal: S`This is the <strong>intermediate value theorem</strong>: a continuous function on $[a,b]$ takes every value between $f(a)$ and $f(b)$.`
      },
      {
        type: 'check', id: 'root-halving',
        title: 'Close in on it',
        body: S`This is $\cos x - x$ on $[0, 1]$. The marks $+$ and $-$ give its sign at both ends and in the middle. Keep the half whose two ends have different signs, again and again.`,
        figure: { widget: 'calculus.interval-halving', params: { fn: 'cosine', a: 0, b: 1, verdict: false }, controls: ['back'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'tenth' }, prompt: 'Trap the solution in an interval shorter than 0.1.' },
        hint: 'If both ends show the same sign, step back and take the other half.',
        reveal: S`Each test cuts the search in half. Four halvings leave $0.6875$ to $0.75$. More of them close in on $c \approx 0.739$.`
      },
      {
        type: 'counterexample', id: 'no-zero',
        title: 'Drop continuity',
        claim: S`If $f(a) < 0$ and $f(b) > 0$, then $f(c) = 0$ for some $c$ between $a$ and $b$.`,
        body: S`Here $f(-5) = -1.5$ and $f(0) = 2$.`,
        question: 'Why is there no zero between them?',
        figure: { widget: 'functions.piecewise', params: { left: 'line', cut: -3, k: 2, m: 0, owner: 'right', knobs: false }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'f jumps over the height 0', correct: true, feedback: S`Just before $-3$ the height is near $-0.5$. At $-3$ it is $2$.` },
            { text: 'The interval is too long', feedback: S`Halve it as often as you like. Every interval around $-3$ holds both signs and no zero.` },
            { text: S`$f(-3)$ is positive`, feedback: S`Set $f(-3) = -0.5$ instead, and there is still no zero. The jump skips $0$ either way.` }
          ]
        },
        drops: 'Continuity on the whole closed interval is what forces every value in between.',
        reveal: S`A sign change traps a zero only when the graph cannot jump. This one skips every height between $-0.5$ and $2$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Ways a limit can fail',
        tests: [
          { name: 'Jump', result: 'The two sides head to different numbers.' },
          { name: 'Blow-up', result: S`$1/x^2$ grows without bound near $0$. Writing $\infty$ describes this behavior; it is no real number.` },
          { name: 'Endless wiggle', result: S`$\sin(1/x)$ keeps swinging between $-1$ and $1$ near $0$ and never settles.` },
          { name: 'End of the domain', result: S`$\sqrt{x}$ exists only for $x \ge 0$, so at $0$ you can only approach from the right. At the ends of $[a, b]$, continuity asks for the one-sided limit.` }
        ]
      },
      {
        type: 'check', id: 'hiker',
        title: 'Two days on one trail',
        body: S`A hiker climbs from $7$ a.m. to $7$ p.m. The next day the hiker walks down the same trail over the same hours.`,
        question: 'Is there a time of day when the hiker is at the same spot on both days?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Yes, always', correct: true, feedback: S`Imagine both days at once: two walkers on one trail, starting at opposite ends, must meet.` },
            { text: 'Only if the speeds are equal', feedback: S`Speeds never enter the argument. Picture both walks on the same day and ask whether the two walkers can miss each other.` },
            { text: 'Only if the hiker never stops', feedback: S`Resting keeps the position continuous. The difference of the two positions still changes sign.` }
          ]
        },
        hint: 'Picture both walks happening on the same day.',
        reveal: S`Measure position along the trail from the bottom. Let $d(t)$ be the first day's position minus the second day's. It starts at minus the trail length and ends at plus it. A walker cannot teleport, so $d$ is continuous and takes the value $0$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read a limit from nearby heights, even where the function has no value.',
          'Check continuity: a value, a limit, and agreement between them.',
          'Use continuity and a sign change to prove that a solution exists.'
        ]
      }
    ]
  });

  register('derivatives', {
    objective: 'Find the slope of a curve at one point, and draw the slope as a new function.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'slide-q',
        title: 'Bring Q to P',
        body: S`Drag the point $Q$ toward $P$. The line through them is a <strong>secant</strong>, and its slope is rise over run. Which number does the slope approach?`,
        figure: { widget: 'calculus.secant-tangent', params: { fn: 'square', a: 1, h: 1, showTangent: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { any: [{ state: 'h', between: [0.01, 0.2] }, { state: 'h', between: [-0.2, -0.01] }] }, prompt: 'Bring Q within 0.2 of P, but not on top of it.' },
        reveal: S`The slope started at $3$ and crept toward $2$. On top of $P$ there is no line to measure: the slope reads $0 \div 0$.`
      },
      {
        type: 'predict', id: 'guess-slope',
        title: 'Move P',
        body: S`Now $P$ sits at $x = -1.5$ on $y = x^2$. Imagine $Q$ closing in on it.`,
        question: 'What slope will the secant settle toward?',
        figure: { widget: 'calculus.secant-tangent', params: { fn: 'square', a: -1.5, h: 1, showTangent: false }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$-3$`, correct: true, feedback: S`The slope at any point of $y = x^2$ is twice its $x$-coordinate.` },
            { text: S`$2.25$`, feedback: S`$2.25$ is the height of $P$. The secant slope compares two heights.` },
            { text: S`$0$`, feedback: S`Run shrinking to zero does not make the slope zero. Rise shrinks too, and their ratio survives.` },
            { text: S`$3$`, feedback: S`$P$ is left of the vertex, where the curve falls. The slope is negative.` }
          ]
        },
        then: { set: { h: 0.05, showTangent: true }, animate: 'glide' },
        reveal: S`With $h = 0.05$ the slope reads $-2.95$, and it approaches $-3$ as $h$ shrinks.`
      },
      {
        type: 'derive', id: 'square-rule',
        title: 'Why it is 2a',
        body: S`Compute the secant slope of $y = x^2$ between $x = a$ and $x = a + h$. The figure shows $a = 0.6$ and $h = 1.2$.`,
        figure: { widget: 'calculus.secant-tangent', params: { fn: 'square', a: 0.6, h: 1.2, showTangent: false }, controls: [], readout: true, locked: true },
        steps: [
          { tex: S`\frac{(a+h)^2 - a^2}{h}`, why: 'Rise over run.' },
          { ask: 'What cancels after you expand the square?', tex: S`\frac{2ah + h^2}{h}`, why: S`The two $a^2$ terms cancel.` },
          { tex: S`2a + h \quad (h \ne 0)`, why: S`Divide by $h$, which is allowed because $h$ is not zero. In the figure this is $1.2 + 1.2 = 2.4$.` },
          { ask: 'What happens as h approaches 0?', tex: S`\lim_{h\to0} (2a + h) = 2a`, why: 'Only now let h go to zero.' }
        ]
      },
      {
        type: 'define', id: 'derivative',
        title: 'The derivative',
        term: 'Derivative at a',
        symbol: S`$f'(a) = \lim_{h\to0} \dfrac{f(a+h) - f(a)}{h}$`,
        statement: S`The limit of secant slopes. It is the slope of the tangent line, and the instantaneous rate of change. Finding it is called <strong>differentiating</strong>.`,
        hypotheses: [S`$f$ is defined at $a$ and near it, on both sides.`, S`$h$ is never $0$ inside the fraction.`, 'The limit exists and is finite.']
      },
      {
        type: 'check', id: 'speed',
        title: 'Speed at an instant',
        body: S`A ball has fallen $s(t) = 5t^2$ meters after $t$ seconds.`,
        question: 'How fast is it moving at 2 seconds, in m/s?',
        answer: {
          kind: 'number', accept: [20], tolerance: 0, unit: 'm/s',
          verify: () => 2 * 5 * 2,
          feedback: {
            10: S`$10$ is the average speed over the first $2$ s, $20$ m in $2$ s. Use the slope at $t = 2$.`,
            40: S`$5 \cdot 2^2 \cdot 2$ is not a slope. Differentiate first: $s'(t) = 10t$.`,
            5: S`The coefficient $5$ is not the speed. The slope of $5t^2$ is $5 \cdot 2t$.`
          }
        },
        reveal: S`$s'(t) = 10t$, so $s'(2) = 20$ m/s. The constant $5$ just multiplies the slope of $t^2$.`
      },
      {
        type: 'check', id: 'trace',
        title: 'Draw the slope',
        body: S`Press play, or drag the point along the curve. The lower graph records the slope above it.`,
        figure: { widget: 'calculus.derivative-trace', params: { fn: 'cubic', x: -2.3, reach: -2.3 }, controls: ['x'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'sweep' }, prompt: 'Move the point to the far right.' },
        reveal: S`You drew a new function, $f'$. Where the top curve climbs, $f'$ is above zero. Where it falls, $f'$ is below.`
      },
      {
        type: 'check', id: 'read-zero',
        title: 'Read the trace',
        body: S`The lower graph is $f'$, the slope of the blue curve $f$. It crosses zero at two places. A dashed line joins each one to the point of $f$ above it.`,
        figure: { widget: 'calculus.derivative-trace', params: { fn: 'cubic', x: -1.9, reach: 2.7 }, controls: [], readout: false, locked: true },
        question: S`What does the blue curve $f$ do at those two points?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'It turns, with a flat tangent', correct: true, feedback: S`A zero slope means a flat tangent, and here the sign of the slope changes.` },
            { text: 'It crosses the horizontal axis', feedback: S`Zeros of $f'$ are flat spots. Zeros of $f$ are where the top curve meets the axis, which is a different question.` },
            { text: 'It climbs fastest', feedback: S`Climbing fastest is where $f'$ is largest, not where it is zero.` }
          ]
        },
        reveal: S`Zeros of $f'$ mark flat tangents. Heights of $f'$ mark steepness.`
      },
      {
        type: 'counterexample', id: 'corner',
        title: 'A corner',
        claim: S`Every continuous function has a derivative at every point.`,
        body: S`This is $f(x) = |x|$. Drag the right-hand point $Q$ to the left of the corner and compare.`,
        figure: { widget: 'calculus.secant-tangent', params: { fn: 'abs', a: 0, h: 1.2, showTangent: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { all: [{ state: 'fn', is: 'abs' }, { state: 'run', between: [-3, -0.05] }] }, solution: { h: -1 }, prompt: 'Bring Q in from the left of P.' },
        reveal: S`From the right every secant has slope $1$. From the left every secant has slope $-1$. The two disagree, so no single limit exists at $0$.`,
        drops: 'Continuity alone is not enough. The two one-sided slopes must agree.'
      },
      {
        type: 'discover', id: 'gears',
        title: 'Linked rates',
        body: S`Two chains link three shafts. Turns of $x$ drive $u$, and turns of $u$ drive $y$.`,
        figure: { widget: 'calculus.chain-gears', params: { mode: 'gears', first: 2, second: 1.5 }, controls: ['first', 'second'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'six' }, prompt: 'Make y turn 6 times as fast as x.' },
        reveal: S`The rates multiply, for example $3 \times 2 = 6$. Write $\frac{dy}{dx}$ for the rate of $y$ per unit of $x$, which is the derivative. The <strong>chain rule</strong> says $\dfrac{dy}{dx} = \dfrac{dy}{du}\cdot\dfrac{du}{dx}$ whenever both rates on the right exist.`
      },
      {
        type: 'check', id: 'chain-slots',
        title: 'Outer, then inner',
        body: S`The slope of $u^n$ is $n\,u^{n-1}$. This is the <strong>power rule</strong>. Use it on the outer power, then multiply by the rate of the inside, $u = 5x + 1$.`,
        question: S`Complete the derivative of $(5x+1)^4$.`,
        answer: {
          kind: 'slots',
          template: S`${'$'}{0} \cdot (5x+1)^3 \cdot {1}$`,
          tiles: ['4', '5', '1', '20'],
          solution: ['4', '5'],
          also: [['5', '4']],
          feedback: {
            '0:20': S`$20$ is the two factors already multiplied. Give each factor its own slot.`,
            '1:1': S`The derivative of $5x + 1$ is $5$. The constant $1$ adds no slope.`
          }
        },
        reveal: S`The outer power gives $4(5x+1)^3$. The inside $5x+1$ changes $5$ times as fast as $x$, so the result is $20(5x+1)^3$.`
      },
      {
        type: 'check', id: 'product-slots',
        title: 'Two things growing',
        body: S`When both sides of a rectangle grow, its area gains two strips: $(uv)' = u'v + uv'$.`,
        figure: { widget: 'calculus.product-rectangle', params: { u: 3, v: 1.9, du: 0.7, dv: 0.5, step: 1 }, controls: [], readout: false, locked: true },
        question: S`Complete the derivative of $x^2 \sin x$.`,
        answer: {
          kind: 'slots',
          template: S`${'$'}{0} \cdot \sin x + x^2 \cdot {1}$`,
          tiles: [S`$2x$`, S`$\cos x$`, S`$x^2$`, S`$-\cos x$`],
          solution: [S`$2x$`, S`$\cos x$`],
          feedback: {
            [S`0:$x^2$`]: S`The first slot takes the derivative of $x^2$.`,
            [S`0:$\cos x$`]: S`$\cos x$ is the derivative of $\sin x$. The first slot takes the derivative of $x^2$.`,
            [S`1:$2x$`]: S`$2x$ is the derivative of $x^2$. The last slot takes the derivative of $\sin x$.`,
            [S`1:$-\cos x$`]: S`The derivative of $\sin x$ is $+\cos x$. The minus sign belongs to $\cos x$.`
          }
        },
        reveal: S`Differentiate one factor at a time and add: $2x\sin x + x^2\cos x$. Differentiating both at once, to get $2x\cos x$, is the slip to avoid.`
      },
      {
        type: 'limits', id: 'sense',
        title: 'Check your answer',
        tests: [
          { name: 'Units', result: S`$f'$ has the units of $f$ divided by the units of $x$: meters per second for position over time.` },
          { name: 'Constant', result: 'A flat line has slope 0, so constants vanish.' },
          { name: 'Straight line', result: S`For $f(x) = mx + b$, every secant has slope $m$.` },
          { name: 'Corner or jump', result: 'No derivative there, though the slopes on each side may exist.' }
        ]
      },
      {
        type: 'check', id: 'cost',
        title: 'The cost of one more',
        body: S`A bakery's daily cost in USD for $q$ loaves is $C(q) = 40 + 3q + 0.01q^2$.`,
        question: S`The bakery has made $100$ loaves. Use the derivative at $q = 100$ to estimate the cost of one more.`,
        answer: {
          kind: 'number', accept: [5], tolerance: 0, unit: 'USD per loaf',
          verify: () => 3 + 0.02 * 100,
          feedback: {
            440: S`$440$ is the total cost of $100$ loaves. Differentiate to get the cost per extra loaf.`,
            3: S`You dropped the curved term. The derivative of $0.01q^2$ is $0.02q$.`,
            4: S`The derivative of $0.01q^2$ is $0.02q$, not $0.01q$.`,
            5.01: S`That is the exact cost of loaf $101$, $C(101) - C(100)$. The derivative $C'(100)$ gives a quicker estimate.`
          }
        },
        reveal: S`$C'(q) = 3 + 0.02q$, so $C'(100) = 5$. The true cost of loaf $101$ is $5.01$ USD, very close.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read a derivative as the limit of secant slopes, and as a rate.',
          'Sketch the derivative from the shape of a curve.',
          'Combine rates with the chain and product rules.'
        ]
      }
    ]
  });

  register('linearization-differentials', {
    objective: 'Use a tangent line to estimate values, and say how far the estimate can miss.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'zoom',
        title: 'Zoom until it straightens',
        body: S`Zoom in on the blue curve, $\sin x$, at the marked point. Watch what it starts to look like.`,
        figure: { widget: 'calculus.zoom-linear', params: { fn: 'sine', rough: 'corner', zoom: 0 }, controls: ['zoom'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'straight' }, prompt: 'Zoom until the blue curve is within 1% of a straight line.' },
        reveal: S`Up close, a smooth curve looks like its tangent line. That is why a line can stand in for it near one point.`
      },
      {
        type: 'predict', id: 'corner-zoom',
        title: 'What about the corner?',
        body: S`The other curve is $|x|$, with a sharp corner at $0$. You are about to zoom in by a factor of $100$.`,
        question: 'Will the corner smooth out?',
        figure: { widget: 'calculus.zoom-linear', params: { fn: 'sine', rough: 'corner', zoom: 0 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, it looks the same', correct: true, feedback: S`$|x|$ looks identical at every scale.` },
            { text: 'Yes, everything straightens', feedback: S`The blue curve straightened because it has a tangent. The corner has two different slopes at every scale.` },
            { text: 'It turns into a horizontal line', feedback: S`Both arms keep their slopes $-1$ and $1$ however close you look.` }
          ]
        },
        then: { set: { zoom: 2 }, animate: 'glide' },
        reveal: S`Linear approximation needs a derivative. A corner has none.`
      },
      {
        type: 'idea', id: 'tangent-line',
        title: 'The linearization',
        body: S`<p>Keep the tangent line at $a$ and use it as a stand-in:</p><p>$$L(x) = f(a) + f'(a)\,(x - a)$$</p><p>Start at the known value $f(a)$. Add the slope times the step away from $a$.</p>`,
        figure: { widget: 'calculus.linearize', params: { fn: 'root', a: 1, h: 1.2, showStep: true }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'cube-root',
        title: 'A cube root by hand',
        body: S`You know $\sqrt[3]{8} = 2$. Use the tangent line to $\sqrt[3]{x}$ at $8$.`,
        question: S`Estimate $\sqrt[3]{8.12}$.`,
        answer: {
          kind: 'number', accept: [2.01], tolerance: 0.0005,
          verify: () => Math.cbrt(8) + (1 / (3 * Math.cbrt(8) ** 2)) * 0.12,
          feedback: {
            2.04: S`You used slope $1/3$. The derivative is $\frac{1}{3}x^{-2/3}$, which at $8$ equals $\frac{1}{12}$.`,
            2.12: S`You added the whole step to $2$. Multiply the step by the slope first.`,
            0.01: S`That is the change. Add it to $\sqrt[3]{8} = 2$.`
          }
        },
        hint: S`The slope is $\frac{1}{3}x^{-2/3}$ at $x = 8$. The step is $0.12$.`,
        reveal: S`$2 + \frac{1}{12}(0.12) = 2.01$. The true value is $2.00995$, so the error is below $0.0001$.`
      },
      {
        type: 'check', id: 'close',
        title: 'Keep the step small',
        body: S`The line and the curve $\sqrt{x}$ part company as you step away. The teal bar on the axis is the step, from $a$ to the blue point. Drag the blue point until the error is below $0.01$ and the step is still at least $0.2$.`,
        figure: { widget: 'calculus.linearize', params: { fn: 'root', a: 1, h: 1.8, showStep: true }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'close' }, prompt: 'Find a step of at least 0.2 with error below 0.01.' },
        reveal: S`Near the point the gap is tiny, and it grows faster than the step does.`
      },
      {
        type: 'predict', id: 'tenth',
        title: 'Cut the step to a tenth',
        body: S`The step is $h = 0.5$. The bars show what each halving does to the error. Next the step drops to $0.05$.`,
        question: 'How large will the new error be, compared with the error now?',
        figure: { widget: 'calculus.linearize', params: { fn: 'root', a: 1, h: 0.5 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'About a hundredth as large', correct: true, feedback: S`The error behaves like a constant times $h^2$, and a tenth squared is a hundredth.` },
            { text: 'About a tenth as large', feedback: S`That is what happens to the step. The bars show the error falling faster than the step.` },
            { text: 'About a quarter as large', feedback: S`One halving gives about a quarter. A tenth is more than three halvings in a row.` }
          ]
        },
        then: { set: { h: 0.05 }, animate: 'glide' },
        reveal: S`The error fell from $0.0253$ to $0.0003$, a factor of about $83$. As the steps shrink, the factor approaches $100$, because the gap starts with an $h^2$ term.`
      },
      {
        type: 'define', id: 'bound',
        title: 'How far off can it be?',
        term: 'Linear error bound',
        symbol: S`$|f(x) - L(x)| \le \dfrac{M}{2}(x-a)^2$`,
        statement: S`The tangent line misses by at most half of $M$ times the square of the step. $M$ caps the size of $f''$ on the way from $a$ to $x$. Here $f''$ is the <strong>second derivative</strong>, the slope of $f'$. It says how fast the slope of $f$ changes.`,
        hypotheses: [S`$f'$ is continuous on the closed interval from $a$ to $x$.`, S`$f''$ exists inside that interval.`, S`$|f''| \le M$ there.`]
      },
      {
        type: 'check', id: 'over-under',
        title: 'Above or below?',
        body: S`$\sqrt{x}$ bends downward. Its tangent line at $25$ estimates $\sqrt{26}$ as $5.1$.`,
        question: 'Is 5.1 too big or too small?',
        figure: { widget: 'calculus.linearize', params: { fn: 'root', a: 1, h: 1.8 }, controls: [], readout: false, locked: true, caption: 'The same curve with its tangent at x = 1.' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Too big', correct: true, feedback: S`A curve that bends down stays below its tangents.` },
            { text: 'Too small', feedback: S`That would happen on a curve that bends up, like $x^2$. $\sqrt{x}$ bends down, so the tangent runs above it.` },
            { text: 'Exactly right', feedback: S`$5.1^2 = 26.01$, not $26$. The curve has left the line.` }
          ]
        },
        reveal: S`The second derivative of $\sqrt{x}$ is negative, so the curve lies under the tangent. The bound says how far: $|f''| \le \frac{1}{500}$ on $[25, 26]$, so the miss is at most $0.001$.`
      },
      {
        type: 'check', id: 'tile',
        title: 'A measurement error',
        body: S`A square tile has side $s = 20$ cm, give or take $ds = 0.1$ cm. Its area is $A = s^2$, and $dA = A'(s)\,ds$ estimates the error in the area.`,
        question: 'About how uncertain is the area?',
        figure: { widget: 'calculus.product-rectangle', params: { u: 2.4, v: 2.4, du: 0.5, dv: 0.5, step: 1 }, controls: [], readout: false, locked: true, caption: S`Here $u$ and $v$ are both the side $s$. Each colored strip is as wide as the error $ds$.` },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0.01$ cm²`, feedback: S`That is $0.1^2$, the small corner piece. The two strips carry the main change.` },
            { text: S`$0.1$ cm²`, feedback: S`The side error is not the area error. Multiply by the slope $2s = 40$.` },
            { text: S`$2$ cm²`, feedback: S`That is one strip, $20 \cdot 0.1$. Two strips run along two sides of the square.` },
            { text: S`$4$ cm²`, correct: true, feedback: S`Each strip is $20 \cdot 0.1 = 2$ cm², and there are two.` }
          ]
        },
        reveal: S`$dA = 2 \cdot 20 \cdot 0.1 = 4$ cm². The <strong>differential</strong> $dA$ is the change along the tangent. The true change is $4.01$ cm².`
      },
      {
        type: 'check', id: 'newton',
        title: 'Run the line backward',
        body: S`To find where $x^2 - 2$ is zero, follow the tangent to the axis and start again there.`,
        figure: { widget: 'calculus.newton', params: { fn: 'parabola', start: 0.6, n: 1, basins: false }, controls: ['n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'root' }, prompt: S`Step until $f$ is within one millionth of zero.` },
        reveal: S`This is <strong>Newton's method</strong>. Each step is a linearization solved for zero. Near a root where $f' \ne 0$, the number of correct digits roughly doubles each time.`
      },
      {
        type: 'check', id: 'newton-slots',
        title: 'Write the step',
        body: S`Newton's method goes from one guess, $x_n$, to the next guess, $x_{n+1}$: where the tangent at $x_n$ meets the axis.`,
        question: 'Build the formula for the next guess.',
        answer: {
          kind: 'slots',
          template: S`$x_{n+1} = x_n - \dfrac{ {0} }{ {1} }$`,
          tiles: [S`$f(x_n)$`, S`$f'(x_n)$`, S`$x_n$`, S`$f''(x_n)$`],
          solution: [S`$f(x_n)$`, S`$f'(x_n)$`],
          feedback: {
            [S`0:$f'(x_n)$`]: S`The height to remove goes on top, the slope underneath.`,
            [S`1:$f''(x_n)$`]: S`The tangent line uses the first derivative only.`
          }
        },
        hint: S`Solve $f(x_n) + f'(x_n)(x - x_n) = 0$ for $x$.`,
        reveal: S`From $0 = f(x_n) + f'(x_n)(x - x_n)$ you get $x = x_n - f(x_n)/f'(x_n)$. It needs $f'(x_n) \ne 0$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Where the line misleads',
        tests: [
          { name: 'Far from a', result: 'The bound grows with the square of the step, so a distant estimate can be badly wrong.' },
          { name: 'Corner', result: S`$|x|$ at $0$ has no tangent, so no linearization exists.` },
          { name: 'Flat tangent in Newton', result: S`If $f'(x_n)$ is near $0$ while $f(x_n)$ is not, the next guess flies far away.` },
          { name: 'Units', result: S`$dA = 2s\,ds$ is cm times cm, an area.` }
        ]
      },
      {
        type: 'check', id: 'radius',
        title: 'A quick percentage',
        body: S`A circle's radius grows by $3\%$.`,
        question: 'By about what percent does its area grow?',
        answer: { kind: 'estimate', min: 0, max: 12, step: 0.1, value: 6, tolerance: 0.3, unit: '%', verify: () => 2 * 3 },
        reveal: S`$dA/A = 2\,dr/r$, so $3\%$ in the radius gives about $6\%$ in the area. The exact value is $1.03^2 - 1 = 6.09\%$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Estimate a value with the tangent line at a friendly point.',
          'Bound the miss with the second derivative, and predict its direction.',
          'Turn a tangent line into a Newton step.'
        ]
      }
    ]
  });

  register('derivative-applications', {
    objective: 'Find the best value of a quantity by reading the sign of its derivative.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'box',
        title: 'Build the biggest box',
        body: S`Cut equal squares from the corners of a $12$ by $12$ sheet and fold up the sides. Drag the cut until the box holds as much as possible.`,
        figure: { widget: 'calculus.optimize-box', params: { width: 12, depth: 12, cut: 0.6, fold: 1 }, controls: ['cut'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'largest' }, prompt: 'Find the cut with the largest volume.' },
        reveal: S`Volume rose, peaked, and fell. A tiny cut gives a shallow tray. A huge cut leaves no floor. The best cut is $2$, and the volume is $128$.`
      },
      {
        type: 'check', id: 'flat-top',
        title: 'What happens at the peak',
        body: S`The volume is $V(x) = x(12 - 2x)^2$.`,
        question: S`What is $V'(x)$ at the best cut?`,
        figure: { widget: 'calculus.optimize-box', params: { width: 12, depth: 12, cut: 2, fold: 1 }, controls: [], readout: true, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Zero', correct: true, feedback: S`At a smooth peak the tangent is flat.` },
            { text: 'Its largest value', feedback: S`$V'$ is largest where the volume climbs fastest, near the start. At the top the climbing stops.` },
            { text: 'Negative', feedback: S`A negative slope would mean the volume is already falling, so the peak would lie earlier.` }
          ]
        },
        reveal: S`The volume climbs ($V' > 0$), stops, then falls ($V' < 0$). Between the two signs the slope is zero.`
      },
      {
        type: 'check', id: 'bigger-sheet',
        title: 'A bigger sheet',
        body: S`Now the sheet is $18$ by $18$, so $V(x) = x(18-2x)^2$.`,
        question: 'Which cut gives the largest box?',
        answer: {
          kind: 'number', accept: [3], tolerance: 0,
          verify: () => 18 / 6,
          feedback: {
            9: S`A cut of $9$ uses up the whole sheet and the volume is $0$. That is the other zero of $V'$.`,
            2: S`That was the best cut for side $12$. Set $V'(x) = (18-2x)(18-6x)$ to zero again.`,
            6: S`Check $V'(6)$: it is negative there. The root you want solves $18 - 6x = 0$.`
          }
        },
        hint: S`By the product and chain rules, $V'(x) = (18-2x)(18-6x)$.`,
        reveal: S`$V'(x) = 0$ at $x = 3$ and $x = 9$. The volume is $0$ at both ends of $[0, 9]$, so the largest value sits at $x = 3$. It is $3 \cdot 12^2 = 432$.`
      },
      {
        type: 'define', id: 'critical',
        title: 'Critical points',
        term: 'Critical point',
        symbol: S`$f'(c) = 0$ or $f'(c)$ does not exist`,
        statement: S`At a <strong>local maximum</strong> the graph is at least as high as at every nearby point. At a <strong>local minimum</strong> it is at least as low. Inside the domain, either one can only happen at a critical point.`,
        hypotheses: [S`$c$ lies inside an interval of the domain, away from its ends.`, S`$f$ has a local maximum or minimum at $c$. Either one is called a local extremum.`]
      },
      {
        type: 'check', id: 'signs',
        title: 'Read the signs',
        body: S`A function has $f'(x) = (x - 1)(x - 4)$.`,
        question: 'Which statements are true? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`Local maximum at $x = 1$`, correct: true, feedback: S`$f'$ goes from positive to negative at $1$.` },
            { text: S`Local minimum at $x = 4$`, correct: true, feedback: S`$f'$ goes from negative to positive at $4$.` },
            { text: S`Increasing between $1$ and $4$`, feedback: S`Test $x = 2$: $f'(2) = -2$, so $f$ falls there.` },
            { text: S`Local minimum at $x = 1$`, feedback: S`Before $1$ the product is positive, after it negative. Climbing then falling is a maximum.` }
          ]
        },
        hint: S`Find the sign of $f'$ to the left, between, and to the right of the two zeros.`,
        reveal: S`The signs are $+,-,+$. A change from $+$ to $-$ marks a maximum, and from $-$ to $+$ a minimum.`
      },
      {
        type: 'counterexample', id: 'x-cubed',
        title: 'Flat is not enough',
        claim: S`If $f'(c) = 0$, then $c$ is a local maximum or minimum.`,
        body: S`Take $f(x) = x^3$. Its derivative is $3x^2$.`,
        question: S`What happens at $x = 0$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'Flat tangent, still climbing', correct: true, feedback: S`$3x^2$ is positive on both sides of $0$.` },
            { text: 'A local minimum', feedback: S`Values just left of $0$ are below $0$, so $0$ is no minimum.` },
            { text: 'A local maximum', feedback: S`Values just right of $0$ are above $0$, so $0$ is no maximum.` }
          ]
        },
        reveal: S`The slope touches zero without changing sign, so the curve keeps climbing. For a continuous function, a sign change in $f'$ at $c$ guarantees an extremum.`,
        drops: S`A change of sign in $f'$ across $c$.`
      },
      {
        type: 'check', id: 'bend',
        title: 'Below the tangent',
        body: S`Drag the point until the curve lies below its own tangent line.`,
        figure: { widget: 'calculus.concavity', params: { fn: 'cubic', x: 1.2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'below' }, prompt: 'Find where the curve bends downward.' },
        reveal: S`Where $f'' < 0$, the slope is falling and the curve is <strong>concave down</strong>. A flat point there is a local maximum. Where $f'' > 0$, a flat point is a local minimum.`
      },
      {
        type: 'check', id: 'endpoints',
        title: 'Do not forget the ends',
        body: S`Let $g(x) = x^2 - 4x + 1$ on the interval $[0, 5]$.`,
        question: S`What is the largest value of $g$ there?`,
        answer: {
          kind: 'number', accept: [6], tolerance: 0,
          verify: () => Math.max(1, 4 - 8 + 1, 25 - 20 + 1),
          feedback: {
            '-3': S`$-3$ sits at the critical point $x = 2$. That is the smallest value. Compare with the ends.`,
            1: S`$1$ is the value at the left end. Check the right end too.`,
            5: S`$5$ is the input. Evaluate $g(5)$.`
          }
        },
        hint: 'Compare the value at the critical point with both ends.',
        reveal: S`$g(0) = 1$, $g(2) = -3$, $g(5) = 6$. A continuous function on a closed interval has a largest value, and it sits at a critical point or at an end.`
      },
      {
        type: 'check', id: 'tangent-chord',
        title: 'Match the average',
        body: S`The teal chord joins the points $a$ and $b$ on the curve. Drag the red point $c$ until its tangent is parallel to the chord.`,
        figure: { widget: 'calculus.mean-value', params: { fn: 'cubic', a: -1.8, b: 2.1, c: 0.3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'parallel' }, prompt: 'Find a tangent parallel to the chord.' },
        reveal: S`At some inner point the instantaneous slope equals the average slope. This is the <strong>mean value theorem</strong>, for a curve that is continuous on $[a,b]$ and differentiable inside.`
      },
      {
        type: 'check', id: 'speed-camera',
        title: 'Two cameras',
        body: S`Two cameras stand $150$ km apart along a road. A car passes the first, and $1.5$ hours later passes the second. Drivers may go at most $90$ km/h.`,
        question: 'What can the officer prove?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'At some moment it did 100 km/h', correct: true, feedback: S`The average is $150 / 1.5 = 100$ km/h, so some instant matches it.` },
            { text: 'It drove 100 km/h the whole way', feedback: S`The theorem promises one moment. The speed could vary widely.` },
            { text: 'Nothing about any single moment', feedback: S`Position changes smoothly, so the mean value theorem applies.` },
            { text: 'Its top speed was 100 km/h', feedback: S`$100$ is one value the speed took. The top speed could be higher.` }
          ]
        },
        reveal: S`The average speed is above $90$ km/h, so the speed at some instant did too. Two times and one distance prove it.`
      },
      {
        type: 'check', id: 'recipe',
        title: 'A recipe for optimizing',
        question: 'Put the steps in order.',
        answer: {
          kind: 'order',
          items: [
            'Draw the situation and name the variables.',
            'Write the quantity to optimize as a formula.',
            'Use the constraint, the equation that ties the variables together, to reduce the formula to one variable.',
            'State which values of that one variable make sense.',
            'Solve for critical points, then compare them with the ends.'
          ],
          feedback: {
            0: 'Name what you can choose before you write a formula.',
            1: 'Write the target quantity before you simplify it.',
            2: 'Remove the second variable with the constraint first.',
            3: 'A domain is needed before you compare any values.'
          }
        },
        reveal: S`The domain decides which critical points count, and whether an end might win.`
      },
      {
        type: 'check', id: 'guess-cut',
        title: 'Guess, then check',
        body: S`A $12$ by $16$ sheet gives $V(x) = x(12-2x)(16-2x)$, with $0 < x < 6$.`,
        question: 'About which cut gives the largest box?',
        answer: {
          kind: 'estimate', min: 0, max: 6, step: 0.1, value: 2.3, tolerance: 0.3,
          verify: () => (28 - Math.sqrt(28 * 28 - 12 * 48)) / 6
        },
        reveal: S`$V'(x) = 12x^2 - 112x + 192 = 0$ gives $x \approx 2.26$ and $x \approx 7.07$. Only the first lies in the domain.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Where the method needs care',
        tests: [
          { name: 'Open interval', result: S`$f(x) = x$ on $(0, 1)$ has no largest value, however close you get to $1$.` },
          { name: 'Corner', result: S`$|x|$ has its minimum at $0$, where $f'$ does not exist. Corners are critical points.` },
          { name: 'Sign', result: S`If $f'$ keeps one sign on both sides of its zero, there is no extremum.` },
          { name: 'Model', result: 'A box optimum ignores glue tabs and material thickness.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Locate critical points and judge them with the sign of $f'$.`,
          'Find the extreme values of a continuous function on a closed interval, ends included.',
          'Promise a moment with the average rate, using the mean value theorem.'
        ]
      }
    ]
  });

  register('related-rates', {
    objective: 'Link two changing quantities by an equation, then differentiate it in time to connect their rates.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'ladder',
        title: 'Pull the ladder',
        body: S`A $5$ m ladder leans on a wall. Press play, or drag the foot, and watch the top fall. Stop where both move equally fast.`,
        figure: { widget: 'calculus.related-ladder', params: { x: 1, speed: 1 }, controls: ['x'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'equal' }, prompt: 'Find where the top and the foot move at the same speed.' },
        reveal: S`The speeds match when the foot and the top are equally far from the corner. There $x = y \approx 3.54$ m.`
      },
      {
        type: 'predict', id: 'twice-as-fast',
        title: 'Pull twice as fast',
        body: S`The foot is $3$ m out and moves at $1$ m/s, and the top falls at $0.75$ m/s. At this same spot, double the speed of the foot.`,
        question: 'What happens to the speed of the top?',
        figure: { widget: 'calculus.related-ladder', params: { x: 3, speed: 1 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It doubles', correct: true, feedback: S`At this spot the top always falls at $\frac34$ of the foot's speed.` },
            { text: 'It gains 1 m/s too', feedback: S`The two speeds are tied by a factor. Here the top gets $\frac34$ of whatever the foot gets.` },
            { text: 'It stays the same', feedback: S`The spot is the same, but the ladder ties the ends together. A faster foot forces a faster top.` }
          ]
        },
        then: { set: { speed: 2 }, animate: 'glide' },
        reveal: S`At one spot the two speeds keep a fixed ratio, so $0.75$ becomes $1.5$ m/s. The ratio itself changes as the ladder slides. Near the floor the top falls many times faster than the foot moves.`
      },
      {
        type: 'derive', id: 'ladder-rates',
        title: 'Differentiate the link',
        body: S`The foot is $x$ from the wall and the top is $y$ up it, both depending on time $t$.`,
        figure: { widget: 'calculus.related-ladder', params: { x: 3, speed: 1 }, controls: [], readout: false, locked: true },
        steps: [
          { tex: S`x^2 + y^2 = 25`, why: 'The ladder has a fixed length, at every instant.' },
          { ask: 'Differentiate each term in t.', tex: S`2x\,\frac{dx}{dt} + 2y\,\frac{dy}{dt} = 0`, why: S`The chain rule: $x^2$ changes through $x$.` },
          { tex: S`\frac{dy}{dt} = -\frac{x}{y}\,\frac{dx}{dt}`, why: S`Solve for the unknown rate, with $y > 0$.` },
          { ask: 'What is $x/y$ when the ladder is nearly flat?', text: S`It is huge, so the top drops very fast. The minus sign says the height falls.`, why: S`$y \to 0$ while $x \to 5$.` }
        ]
      },
      {
        type: 'check', id: 'at-four',
        title: 'One instant',
        body: S`The foot is $4$ m out and moving away at $0.5$ m/s. Up is positive.`,
        question: S`What is $\dfrac{dy}{dt}$ in m/s, to 2 decimals?`,
        answer: {
          kind: 'number', accept: [-0.67], tolerance: 0.01, unit: 'm/s',
          verify: () => -(4 / Math.sqrt(25 - 16)) * 0.5,
          feedback: {
            '0.67': S`The size is right. The top is falling, so the rate is negative.`,
            '-0.38': S`You used $x = 3$, $y = 4$. Here the foot is $4$ out, so $y = 3$.`,
            '-0.375': S`You used $x = 3$, $y = 4$. Here the foot is $4$ out, so $y = 3$.`,
            '-0.5': S`The top does not copy the foot. Multiply by $x/y = 4/3$.`
          }
        },
        hint: S`First find $y$ from $x^2 + y^2 = 25$.`,
        reveal: S`$y = 3$, so $dy/dt = -\frac{4}{3}(0.5) \approx -0.67$ m/s.`
      },
      {
        type: 'define', id: 'method',
        title: 'Rates from a relation',
        term: 'Related rates',
        symbol: S`$\dfrac{d}{dt}F(x(t), y(t)) = 0$`,
        statement: S`If an equation links quantities at every instant, differentiating it links their rates. Here $F(x, y) = 0$ stands for the equation, such as $x^2 + y^2 - 25 = 0$ for the ladder.`,
        hypotheses: [S`The equation holds for all $t$ in an open interval.`, S`$x$ and $y$ are differentiable in $t$, and $F$ is differentiable.`, 'You substitute the instant only after differentiating.']
      },
      {
        type: 'counterexample', id: 'plug-early',
        title: 'Plug in too early',
        claim: 'You may put the numbers of the instant in first.',
        body: S`A student substitutes $x = 3$ into $x^2 + y^2 = 25$, then differentiates $9 + y^2 = 25$.`,
        question: 'What goes wrong?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It forces y to stay put', correct: true, feedback: S`$9 + y^2 = 25$ gives $2y\,y' = 0$, so $y' = 0$.` },
            { text: 'Nothing, the answer matches', feedback: S`That gives $y' = 0$, yet the ladder is sliding.` },
            { text: 'The chain rule stops working', feedback: S`The chain rule is fine. The student treated a moving $x$ as a constant.` }
          ]
        },
        drops: 'The equation must hold while time passes, with variables that can move.',
        reveal: S`Freezing $x$ removes its rate from the equation. Differentiate the general relation first.`
      },
      {
        type: 'check', id: 'ripple',
        title: 'A spreading ripple',
        body: S`A circular ripple has radius $r$, growing at $3$ cm/s. Its area is $A = \pi r^2$.`,
        question: S`Complete $dA/dt$ when $r = 5$ cm.`,
        answer: {
          kind: 'slots',
          template: S`${'$'}{0} \cdot \pi \cdot {1} \cdot {2}$`,
          tiles: ['2', '5', '3', '25'],
          solution: ['2', '5', '3'],
          also: [['2', '3', '5'], ['5', '2', '3'], ['5', '3', '2'], ['3', '2', '5'], ['3', '5', '2']],
          feedback: {
            '1:25': S`Differentiate first: $dA/dt = 2\pi r\,dr/dt$. The radius appears once.`,
            '2:25': S`$25$ is $r^2$. The last factor is $dr/dt$.`
          }
        },
        reveal: S`$dA/dt = 2\pi(5)(3) = 30\pi \approx 94$ cm²/s. The new area is a thin ring of length $2\pi r$, widening at $3$ cm/s.`
      },
      {
        type: 'check', id: 'rectangle',
        title: 'Two rates at once',
        body: S`A rectangle is $4$ cm wide and $3$ cm tall. Its width grows at $1$ cm/s and its height shrinks at $0.5$ cm/s. Shrink the time step and watch the three bars.`,
        question: 'How fast is the area changing at this instant?',
        figure: { widget: 'calculus.shrinking-rectangle', params: { x: 4, y: 3, rx: 1, ry: -0.5, dt: 1 }, controls: ['dt'], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0.5$ cm²/s`, feedback: S`That adds all three bars at a time step of $1$. The corner bar vanishes as the step shrinks.` },
            { text: S`$1$ cm²/s`, correct: true, feedback: S`The side strip adds $3$ per second and the top strip removes $2$.` },
            { text: S`$3$ cm²/s`, feedback: S`That counts only the growing width. The height changes too.` },
            { text: S`$5$ cm²/s`, feedback: S`The height shrinks, so its strip is subtracted: $4 \cdot (-0.5) = -2$.` }
          ]
        },
        reveal: S`$A' = x'y + xy' = 1 \cdot 3 + 4 \cdot (-0.5) = 1$ cm²/s. The corner contributes $x'y'\,\Delta t$, which goes to $0$ with the time step.`
      },
      {
        type: 'check', id: 'steps',
        title: 'A plan',
        question: 'Put the steps in order.',
        answer: {
          kind: 'order',
          items: [
            'Name the changing quantities and draw the picture.',
            'Write an equation that holds at every instant.',
            'Differentiate both sides in time.',
            'Put in the values of the instant and find the unknown rate.',
            'Check the sign and state the units.'
          ],
          feedback: {
            0: 'You need names before you can write an equation.',
            1: 'An equation must exist before you differentiate it.',
            2: 'Differentiate before you put numbers in.',
            3: 'Find the rate before you judge its sign.'
          }
        },
        reveal: 'Numbers go in last, so that every changing quantity keeps its rate.'
      },
      {
        type: 'check', id: 'shadow',
        title: 'A shadow on the pavement',
        body: S`A $6$ m lamp post lights a $1.8$ m walker, who walks straight away from it at $1.4$ m/s. The walker is $x$ from the post, and the tip of the shadow is $p$ from the post.`,
        question: 'How fast does the tip of the shadow move, in m/s?',
        figure: {
          html: S`<svg viewBox="0 0 320 156" role="img" aria-label="A lamp on a post 6 meters tall. A walker 1.8 meters tall stands x from the post. The ray over the walker's head meets the ground at the tip of the shadow, p from the post." style="display:block;width:100%;max-width:440px;height:auto;margin:0 auto" fill="none" stroke="var(--fig-ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" font-size="15" font-weight="600"><path d="M40 20L300 104" stroke="var(--marigold)"/><path d="M222 104H300" stroke="var(--fig-ink)" stroke-width="8" stroke-linecap="butt"/><path d="M24 104H312"/><path d="M40 104V20" stroke-width="4"/><circle cx="40" cy="20" r="7" fill="var(--marigold)"/><path d="M222 104V88" stroke="var(--cobalt)" stroke-width="6"/><circle cx="222" cy="83" r="4.5" fill="var(--cobalt)" stroke="none"/><g stroke-width="1.75"><path d="M40 124H124M140 124H222M40 119V129M222 119V129" stroke="var(--cobalt)"/><path d="M40 146H162M178 146H300M40 141V151M300 141V151" stroke="var(--persimmon)"/></g><g stroke="none" fill="var(--fig-ink)" text-anchor="middle"><text x="18" y="67">6 m</text><text x="212" y="96" text-anchor="end">1.8 m</text><text x="264" y="126">shadow</text><text x="132" y="129" font-style="italic">x</text><text x="170" y="150" font-style="italic">p</text></g></svg>`
        },
        answer: {
          kind: 'number', accept: [2], tolerance: 0.01, unit: 'm/s',
          verify: () => 1.4 / (1 - 1.8 / 6),
          feedback: {
            '0.6': S`$0.6$ m/s is how fast the shadow lengthens. The tip also travels with the walker.`,
            '1.4': S`The walker moves at $1.4$. The tip is farther out and moves faster.`
          }
        },
        hint: S`The shadow is $p - x$ long. Similar triangles give $\dfrac{p - x}{1.8} = \dfrac{p}{6}$.`,
        reveal: S`From similar triangles $p = x/0.7$, so $dp/dt = 1.4/0.7 = 2$ m/s, the same at every instant.`
      },
      {
        type: 'check', id: 'fast-top',
        title: 'Feel the speed-up',
        body: S`The foot is $4.8$ m out on the $5$ m ladder and moves at $0.5$ m/s.`,
        question: 'About how fast is the top falling?',
        answer: {
          kind: 'estimate', min: 0, max: 5, step: 0.1, value: 1.7, tolerance: 0.3, unit: 'm/s',
          verify: () => 0.5 * 4.8 / Math.sqrt(25 - 4.8 ** 2)
        },
        reveal: S`$y = 1.4$ m, so the speed is $\frac{4.8}{1.4}(0.5) \approx 1.7$ m/s, more than three times the speed of the foot.`
      },
      {
        type: 'limits', id: 'model',
        title: 'Where the model breaks',
        tests: [
          { name: 'Ladder flat', result: S`The formula predicts an unbounded speed as $y \to 0$. A real top leaves the wall before that.` },
          { name: 'Upright start', result: S`At $x = 0$ the top has speed $0$ even though the foot moves.` },
          { name: 'Units', result: S`$\frac{x}{y}$ has no units, so $\frac{dy}{dt}$ matches $\frac{dx}{dt}$.` },
          { name: 'Signs', result: 'A shrinking quantity has a negative rate. State which direction is positive.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Turn a moving picture into an equation that holds at every instant.',
          'Differentiate in time and solve for the rate you want.',
          'Keep signs and units, and delay substitution until after differentiating.'
        ]
      }
    ]
  });
})();
