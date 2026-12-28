/* Template: a card lesson for the topic in templates/topic.js. Format: docs/widget-sdk.md, section 5.
   CHANGE marks what a new lesson replaces. To use it, add a register() call to js/lessons/<module-id>.js. If that
   file is new, also add the module id to the `authored` list in js/lesson_library.js, and write a lesson for
   every topic of the course. Lesson files are loaded on demand and have no script tag in index.html.
   A lesson has 8 to 16 cards. Give each card one job, and ask something on at least half of them. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;

  /* CHANGE: the module id and topic id. Both must exist. */
  window.LessonLibrary.register('algebra-advanced', 'template-fixed-perimeter', {
    /* Start with a verb that the learner can show, such as explain, find, or prove. */
    objective: S`Explain why equal parts give the largest product when their sum is fixed, and say when equal parts are the wrong choice.`,
    minutes: 9,
    cards: [
      /* The first card is discover or predict. The learner acts before any rule is stated. */
      {
        type: 'discover', id: 'drag',
        title: 'Twenty meters of fence',
        body: S`This rectangle always uses $20$ m of fence. Its corner slides along the dashed line.`,
        /* controls lists the parameters that get a control below the figure. readout: false hides the numbers. */
        figure: { widget: 'template.fixed-perimeter', params: { w: 2 }, controls: ['w'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'largest' }, prompt: 'Drag the corner until the area is as large as you can make it.' },
        reveal: S`At $5$ by $5$ the area is $25$. Every other position you tried held less.`
      },
      /* A prediction is never scored. After the learner commits, "then" plays the result in the figure. */
      {
        type: 'predict', id: 'twin',
        title: 'Find the twin',
        body: S`At width $3$ the area is $21$.`,
        question: S`Which other width gives an area of $21$?`,
        figure: { widget: 'template.fixed-perimeter', params: { w: 3 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`Width $7$`, correct: true, feedback: S`Widths $3$ and $7$ lie equally far from $5$. The rectangle only turns on its side.` },
            { text: S`Width $4$`, feedback: S`At width $4$ the height is $6$, so the area is $24$.` },
            { text: 'No other width', feedback: S`Swap the width and the height. The fence and the area stay the same.` }
          ]
        },
        then: { set: { w: 7 }, animate: 'glide' },
        reveal: S`What matters is the distance from $5$, not the side on which the width lies.`
      },
      {
        type: 'idea', id: 'distance',
        title: 'Measure from the middle',
        body: S`<p>Width and height add to $10$. If one is $t$ above $5$, the other is $t$ below it:</p><p>$$(5 + t)(5 - t) = 25 - t^2$$</p><p>The term $t^2$ is the area you lose by leaving the square. A square of a real number is never negative, so no rectangle does better than $25$.</p>`,
        figure: { widget: 'template.fixed-perimeter', params: { w: 3, square: true }, controls: ['w'], readout: true }
      },
      /* Each message under feedback names the slip behind one wrong answer. verify recomputes the answer. */
      {
        type: 'check', id: 'near-miss',
        title: 'A small step from the square',
        question: S`The width is $4.5$ m and the fence is still $20$ m. How much area is lost compared with the square?`,
        answer: {
          kind: 'number', accept: [0.25], tolerance: 0, unit: S`m²`,
          verify: () => 5 * 5 - 4.5 * (10 - 4.5),
          feedback: {
            0.5: S`That is $t$, the distance from $5$. The loss is its square.`,
            24.75: 'That is the area that remains. The question asks for the loss.'
          }
        },
        hint: S`How far is $4.5$ from $5$?`,
        reveal: S`$t = 0.5$, so the loss is $0.5^2 = 0.25$. Near the best shape, a small error in the width costs very little.`
      },
      /* Steps open one at a time. "ask" gives the learner a chance to think before the step appears. */
      {
        type: 'derive', id: 'identity',
        title: 'The same idea for any sum',
        body: S`Let $x$ and $y$ be any two real numbers.`,
        steps: [
          { tex: S`(x+y)^2 = x^2 + 2xy + y^2`, why: 'Expand the square of the sum.' },
          { tex: S`(x-y)^2 = x^2 - 2xy + y^2`, why: 'Expand the square of the difference.' },
          { ask: 'What remains when you subtract the second line from the first?', tex: S`(x+y)^2 - (x-y)^2 = 4xy`, why: 'The squares cancel and the two middle terms add.' },
          { ask: 'The sum is fixed. When is the product largest?', text: S`The product is largest when $(x-y)^2 = 0$, which means $x = y$.`, why: S`The first term cannot change. Any difference between $x$ and $y$ is subtracted from it.` }
        ]
      },
      {
        type: 'check', id: 'fill-in',
        title: 'Build the formula',
        question: S`A rectangle has perimeter $24$ and width $6 + t$. Complete its area.`,
        answer: {
          kind: 'slots',
          template: S`area $= {0} - {1}$`,
          tiles: ['36', '12', '$t^2$', '$2t$'],
          solution: ['36', '$t^2$'],
          feedback: {
            '0:12': S`$12$ is the sum of the two sides. The first term is the product $6 \cdot 6$.`,
            '1:$2t$': S`The terms $+6t$ and $-6t$ cancel. The product of $t$ and $-t$ is left.`
          }
        },
        hint: S`The height is $6 - t$.`,
        reveal: S`$(6 + t)(6 - t) = 36 - t^2$.`
      },
      /* The formal statement comes after the idea. List every hypothesis that the proof uses. */
      {
        type: 'define', id: 'statement',
        title: 'The result',
        term: 'Largest product for a fixed sum',
        symbol: S`$xy \le \frac{S^2}{4}$`,
        statement: S`If two real numbers $x$ and $y$ add to $S$, their product is at most $\frac{S^2}{4}$. It reaches that value only when $x = y$.`,
        hypotheses: ['The sum of the two numbers is fixed.', 'Both numbers enter the sum with the same weight.', S`The value $x = y = \frac{S}{2}$ is allowed.`]
      },
      {
        type: 'check', id: 'bigger-pen',
        title: 'Judge the size',
        body: S`A shelter has $50$ m of fence for a rectangular run.`,
        question: 'About how much area can the run have at most?',
        answer: { kind: 'estimate', min: 0, max: 400, step: 5, value: 156.25, tolerance: 15, unit: S`m²`, verify: () => (50 / 4) ** 2 },
        reveal: S`Each side is $12.5$ m, so the area is $12.5^2 = 156.25$ square meters.`
      },
      /* Drop one hypothesis and show what breaks. */
      {
        type: 'counterexample', id: 'wall',
        title: 'Use a wall',
        claim: 'The square is the best rectangle in every fence problem.',
        body: S`A wall forms one side of a pen, so $24$ m of fence covers three sides. A square pen is $8$ by $8$ and holds $64$. Try $6$ m out from the wall instead.`,
        question: 'How much area does that pen hold?',
        answer: {
          kind: 'number', accept: [72], tolerance: 0, unit: S`m²`,
          verify: () => 6 * (24 - 6 - 6),
          feedback: {
            108: S`Two sides of $6$ m leave the wall, so subtract $6$ twice.`,
            36: S`This is a $6$ by $6$ pen, which leaves fence unused.`
          }
        },
        reveal: S`The pen is $6$ by $12$. The equal shares of the fence are $2x = 12$ and $y = 12$.`,
        drops: 'Both sides must use the same amount of fence. Here one direction is fenced twice and the other once.'
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push it to the edge',
        tests: [
          { name: 'Width near zero', result: S`The area approaches $0$ although the fence keeps its length.` },
          { name: 'Swap the sides', result: S`$x$ and $y$ play the same role, so the formula cannot prefer one of them.` },
          { name: 'Units', result: S`$\frac{S^2}{4}$ is a length squared, as an area must be.` },
          { name: 'Whole meters only', result: S`With $x + y = 15$, equal sides are not allowed. The best pair is $7$ and $8$.` }
        ]
      },
      /* A new setting shows whether the idea transfers. A 3D lab works in a card like any other figure. */
      {
        type: 'check', id: 'three-parts',
        title: 'Three parts',
        body: S`Width, depth, and height add to $9$. The knob sets the width.`,
        figure: { widget: 'lab.template-fixed-edges', params: { w: 1.5, d: 2 }, controls: ['d'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'cube' }, prompt: 'Find the box with the largest volume.' },
        hint: 'Hold one edge fixed. What does the result for two parts say about the others?',
        reveal: S`The cube with edge $3$ holds $27$. While two edges differ, making them equal keeps their sum and raises the volume.`
      },
      /* A sweep can hit the target by chance. The next question asks for the idea with other numbers. */
      {
        type: 'check', id: 'three-parts-again',
        title: 'Use the reason',
        body: S`Three edges of a box add to $12$.`,
        question: S`What is the largest volume?`,
        answer: {
          kind: 'number', accept: [64], tolerance: 0, verify: () => (12 / 3) ** 3,
          feedback: {
            48: S`Edges such as $2$, $4$, and $6$ still differ. Make them equal.`,
            12: S`That is one edge three times, added. The volume multiplies the edges.`
          }
        },
        reveal: S`Equal edges give the most, so each edge is $12 / 3 = 4$ and the volume is $4^3 = 64$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Write two numbers with a fixed sum as $\frac{S}{2} + t$ and $\frac{S}{2} - t$.`,
          S`Explain why their product is $\frac{S^2}{4} - t^2$.`,
          'Find the shares that enter the total equally before you set anything equal.'
        ]
      }
    ]
  });
})();
