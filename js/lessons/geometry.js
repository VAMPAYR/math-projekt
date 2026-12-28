/* Card lessons for the module "geometry". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('geometry', topicId, spec);

  /* Still drawings for scenes that no widget shows. The theme colors keep them readable on light and dark. */
  const scene = (label, height, inner, caption) => Object.assign({
    html: `<svg viewBox="0 0 320 ${height}" role="img" aria-label="${label}" style="display:block;width:100%;max-width:440px;height:auto;margin:0 auto" fill="none" stroke="var(--fig-ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" font-size="15" font-weight="600">${inner}</svg>`
  }, caption ? { caption } : null);
  const word = (x, y, text, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="var(--fig-ink)" stroke="none">${text}</text>`;
  const spot = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--fig-ink)" stroke="none"/>`;
  const path = (d, color = 'fig-ink', more = '') => `<path d="${d}" stroke="var(--${color})" ${more}/>`;
  const shape = (d, color) => `<path d="${d}" fill="var(--${color}-soft)" stroke="none"/>`;

  register('triangles', {
    objective: S`Explain why the squares on the legs of a right triangle fill the square on its hypotenuse, and use the fact in both directions.`,
    minutes: 12,
    cards: [
      {
        type: 'predict', id: 'square-corner',
        title: 'Check a corner',
        body: S`A builder joins two boards and wants a perfect right angle. One board is marked $3$ m from the corner and the other $4$ m from the corner. The tape between the two marks reads exactly $5$ m.`,
        question: 'What does this say about the corner?',
        figure: scene('Two boards meet at a corner. A mark on the level board is 4 meters from the corner, and a mark on the upright board is 3 meters from it. The tape between the marks is 5 meters long. The angle at the corner is marked with a question mark.', 170,
          shape('M90 134H226V32Z', 'marigold') + path('M226 134H40', 'cobalt', 'stroke-width="9"') + path('M226 134V10', 'cobalt', 'stroke-width="9"') + path('M90 134L226 32', 'persimmon', 'stroke-width="4"')
          + path('M90 122V146M214 32H238', 'fig-ink', 'stroke-width="3"') + word(158, 160, '4 m') + word(246, 88, '3 m', 'start') + word(146, 78, '5 m', 'end') + word(206, 122, '?')),
        answer: {
          kind: 'choice',
          options: [
            { text: S`It is exactly $90^\circ$`, correct: true, feedback: S`The three lengths settle the angle.` },
            { text: S`It is close to $90^\circ$, but the builder cannot be sure`, feedback: S`With exact lengths there is no doubt. Three fixed sides allow only one angle at the corner.` },
            { text: 'Nothing, until someone measures the angle', feedback: S`The tape is enough. Three fixed sides leave the corner no freedom to open or close.` }
          ]
        },
        reveal: S`Builders check corners with $3$, $4$, and $5$, and they need no tool for angles. This lesson shows why these lengths work.`
      },
      {
        type: 'discover', id: 'slide',
        title: 'Slide four triangles',
        body: S`Four equal right triangles sit in a square tray. They leave one tilted square uncovered. Its side is $c$, the longest side of each triangle.`,
        figure: { widget: 'reasoning.pythagoras-dissection', params: { a: 3.5, slide: 0 }, controls: ['slide'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'two-squares' }, prompt: 'Slide the triangles until the uncovered area splits into two squares.' },
        reveal: S`The uncovered area never changed. The same four triangles lie in the same tray, so they always leave the same amount of floor. First it was one square of side $c$. Now it is two squares, with sides $a$ and $b$.`
      },
      {
        type: 'predict', id: 'other-legs',
        title: 'Change the triangle',
        body: S`Next, side $a$ gets longer and side $b$ gets shorter. The tray keeps its size.`,
        question: 'Will the two small squares still cover as much floor as the tilted one?',
        figure: { widget: 'reasoning.pythagoras-dissection', params: { a: 3.5, slide: 1 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`Yes, for every $a$ and $b$`, correct: true, feedback: S`The argument used four equal triangles and one tray. It never used the lengths themselves.` },
            { text: S`Only when $a = b$`, feedback: S`Equal sides make the picture symmetric. The floor count works without that: four equal triangles leave the same area wherever they lie.` },
            { text: 'Only for whole-number lengths', feedback: S`Whole numbers make the arithmetic pleasant. The triangles in the tray do not care: now $a = 6.4$ and $b = 3.6$.` }
          ]
        },
        then: { set: { a: 6.4, slide: 0 }, animate: 'glide' },
        reveal: S`Compare the two readouts. They agree for these lengths and for any others you try.`
      },
      {
        type: 'idea', id: 'areas-add',
        title: 'Areas add up',
        body: S`<p>Look at the triangle in the lower left corner. Sides $a$ and $b$ form its right angle: they are the <strong>legs</strong>. Side $c$, across from the right angle, is the <strong>hypotenuse</strong>.</p><p>You just saw that the squares on the two legs cover the same area as the square on the hypotenuse:</p><p>$$a^2 + b^2 = c^2$$</p><p>Read each term as an area.</p>`,
        figure: { widget: 'reasoning.pythagoras-dissection', params: { a: 4, slide: 0 }, controls: ['slide'], readout: true }
      },
      {
        type: 'check', id: 'find-the-slip',
        title: 'Find the slip',
        body: S`A right triangle has legs $6$ and $8$. A student writes $c = 6 + 8 = 14$.`,
        question: 'What went wrong?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'The areas add. The lengths do not.', correct: true, feedback: S`$6^2 + 8^2 = 36 + 64 = 100$, so $c = 10$.` },
            { text: S`Nothing. The hypotenuse is $14$.`, feedback: S`Walking along both legs covers $14$. The hypotenuse is the straight shortcut between the same two corners, so it must be shorter.` },
            { text: S`The student should subtract: $8 - 6 = 2$.`, feedback: S`The hypotenuse is the longest side. A length of $2$ is shorter than both legs.` },
            { text: S`The student forgot to halve: $c = 7$.`, feedback: S`The longest side must exceed $8$, and $7$ does not. Square each leg before you combine them.` }
          ]
        },
        hint: S`Compare the student's $14$ with a walk along both legs.`,
        reveal: S`A quick test catches this slip: $c$ is longer than either leg and shorter than the two legs together.`
      },
      {
        type: 'derive', id: 'algebra',
        title: 'The same proof in algebra',
        body: S`Count the area of the tray in two ways. Its side is $a + b$.`,
        figure: { widget: 'reasoning.pythagoras-dissection', params: { a: 3.5, slide: 0 }, controls: [], readout: false, locked: true },
        steps: [
          { text: S`The tilted shape is a square with side $c$.`, why: S`Its sides are four equal hypotenuses. At each corner sit two acute angles, one from each neighboring triangle. They add to $90^\circ$, which leaves $180^\circ - 90^\circ = 90^\circ$.` },
          { ask: 'What fills the tray besides the tilted square?', tex: S`(a+b)^2 = c^2 + 4 \cdot \tfrac{1}{2}ab`, why: S`Four triangles, each with area $\tfrac{1}{2}ab$.` },
          { tex: S`a^2 + 2ab + b^2 = c^2 + 2ab`, why: 'Expand the left side and simplify the right side.' },
          { ask: 'Which term appears on both sides?', tex: S`a^2 + b^2 = c^2`, why: S`Subtract $2ab$ from both sides. This is the moment the triangles leave the picture.` }
        ]
      },
      {
        type: 'define', id: 'theorem',
        title: 'The Pythagorean theorem',
        term: 'Pythagorean theorem',
        symbol: S`$a^2 + b^2 = c^2$`,
        statement: S`In a right triangle with legs $a$ and $b$ and hypotenuse $c$, the squares on the legs together have the same area as the square on the hypotenuse.`,
        hypotheses: ['The triangle lies in a flat plane.', S`One angle is exactly $90^\circ$.`, S`$c$ is the side across from that angle.`]
      },
      {
        type: 'check', id: 'mast',
        title: 'Find a leg',
        body: S`A straight cable of length $29$ m runs from the top of an upright mast to a point on level ground. That point is $20$ m from the foot of the mast.`,
        question: S`Build the equation for the height $h$ of the mast.`,
        answer: {
          kind: 'slots',
          template: S`$h^2 = {0}^2 - {1}^2$`,
          tiles: ['20', '49', '29', '9'],
          solution: ['29', '20'],
          feedback: {
            '0:20': S`The cable faces the right angle, so it is the hypotenuse. Its square is the largest of the three, and the subtraction starts there.`,
            '0:49': S`$49$ is $29 + 20$. Lengths do not combine that way. Start from the longest side.`,
            '0:9': S`$9$ is $29 - 20$. Square the two lengths first. The subtraction starts from the longest side.`,
            '1:29': S`The square of $29$ comes first. Take away the square of the leg you already know.`,
            '1:9': S`$9$ is $29 - 20$. Square the two lengths first, then subtract.`,
            '1:49': S`$49$ is $29 + 20$. The second square belongs to the leg you already know.`
          }
        },
        hint: 'Sketch the triangle. Which side lies across from the foot of the mast?',
        reveal: [S`$h^2 = 29^2 - 20^2 = 841 - 400 = 441$, so $h = 21$ m.`, S`The height is shorter than the cable, as a leg must be.`]
      },
      {
        type: 'idea', id: 'converse',
        title: 'Turn the sentence around',
        body: S`<p>The theorem goes from a right angle to lengths. The reversed sentence is the <strong>converse</strong>: if $a^2 + b^2 = c^2$, then the angle across from $c$ is a right angle.</p><p>Open the angle and compare the bars. They match at $90^\circ$. A converse can fail even when the theorem is true, so this one needs its own proof.</p>`,
        figure: { widget: 'trig.cosine-law', params: { a: 3, b: 4, gamma: 60 }, controls: ['gamma'], readout: false, caption: S`The thin line beside the bars shows the gap. Its cosine label belongs to trigonometry.` }
      },
      {
        type: 'check', id: 'converse-proof',
        title: 'Prove the converse',
        question: 'Put the steps in order.',
        answer: {
          kind: 'order',
          items: [
            S`Take a triangle $T$ whose sides satisfy $a^2 + b^2 = c^2$.`,
            S`Build a new right triangle with legs $a$ and $b$.`,
            S`By the theorem, its hypotenuse $h$ satisfies $h^2 = a^2 + b^2$.`,
            S`So $h^2 = c^2$, and $h = c$ because lengths are positive.`,
            S`Both triangles have sides $a$, $b$, $c$. They match exactly, so $T$ has a right angle.`
          ],
          feedback: {
            0: S`Begin with what is given: the triangle $T$ and its three lengths.`,
            1: S`The theorem needs a right triangle. Build one before you use it.`,
            2: S`You have a right triangle now. Say what the theorem gives for its hypotenuse.`,
            3: S`Compare the two equations before you compare the triangles.`
          }
        },
        reveal: S`The theorem is applied to the new triangle, never to $T$. Assuming that $T$ has a right angle would assume the conclusion.`
      },
      {
        type: 'check', id: 'which-are-right', confidence: true,
        title: 'Test three lengths',
        question: 'Which lengths form a right triangle? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$8,\ 15,\ 17$`, correct: true, feedback: S`One more triple works. Check $64 + 225$ against $289$.` },
            { text: S`$9,\ 40,\ 41$`, correct: true, feedback: S`One more triple works. Check $81 + 1600$ against $1681$.` },
            { text: S`$5,\ 6,\ 8$`, feedback: S`$25 + 36 = 61$, and $8^2 = 64$. The triple $5, 6, 8$ comes close and misses.` },
            { text: S`$4,\ 5,\ 6$`, feedback: S`$16 + 25 = 41$, and $6^2 = 36$. The triple $4, 5, 6$ overshoots.` }
          ]
        },
        hint: 'Square the two shorter lengths, add them, and compare with the square of the longest.',
        reveal: S`$64 + 225 = 289 = 17^2$ and $81 + 1600 = 1681 = 41^2$. The equation must hold exactly. A near miss means an angle near $90^\circ$, and that is a different triangle.`
      },
      {
        type: 'counterexample', id: 'sixty',
        title: 'Drop the right angle',
        claim: S`In every triangle, $a^2 + b^2 = c^2$ when $c$ is a longest side.`,
        body: S`Two sides of length $5$ meet at $60^\circ$. The third side then also measures $5$.`,
        question: S`By how much does $a^2 + b^2$ exceed $c^2$?`,
        answer: {
          kind: 'number', accept: [25], tolerance: 0,
          verify: () => 5 * 5 + 5 * 5 - 5 * 5,
          feedback: {
            50: S`That is $a^2 + b^2$ alone. Now take away $c^2$.`,
            0: S`A gap of zero would mean a right angle. This angle is $60^\circ$.`,
            5: S`Compare the squares of the sides, since the claim is about areas.`
          }
        },
        reveal: S`$25 + 25 - 25 = 25$. Close the angle below $90^\circ$ and the squares on the two sides hold too much. Open it past $90^\circ$ and they hold too little.`,
        drops: S`The angle across from $c$ must be exactly $90^\circ$. With $a$ and $b$ fixed, the gap widens as the angle moves away from $90^\circ$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push it to the edge',
        tests: [
          { name: 'Equal legs', result: S`$c = a\sqrt{2} \approx 1.41a$, the diagonal of a square.` },
          { name: 'One leg shrinks to zero', result: S`$c$ approaches the other leg, and the triangle flattens into a segment.` },
          { name: 'Units', result: 'Every term is an area. Convert both legs to the same unit before you square.' },
          { name: 'A curved surface', result: S`On a globe, a triangle can have three right angles and three equal sides. Then $a^2 + b^2 = 2c^2$. The theorem belongs to flat space.` }
        ]
      },
      {
        type: 'check', id: 'errors',
        title: 'Right angles without a triangle',
        body: S`Two independent errors combine like legs: their squares add. Marking a board is typically off by $2$ mm, and cutting it by $3$ mm.`,
        question: 'About how large is the combined error?',
        answer: { kind: 'estimate', min: 0, max: 6, step: 0.1, value: 3.6, tolerance: 0.4, unit: 'mm', verify: () => Math.hypot(2, 3) },
        reveal: S`$\sqrt{2^2 + 3^2} = \sqrt{13} \approx 3.6$ mm. Independence plays the part of the right angle. Errors that always push the same way would add as lengths and give $5$ mm.`
      },
      {
        type: 'check', id: 'deck-corner',
        title: 'Square up a deck',
        body: S`On a larger deck the builder marks $6$ m along one side and $8$ m along the other. This time the tape between the marks reads $10.1$ m.`,
        question: 'What is true about the corner?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`It is wider than $90^\circ$`, correct: true, feedback: S`The tape is longer than the $10$ m that a right angle needs.` },
            { text: S`It is exactly $90^\circ$`, feedback: S`A right angle needs $6^2 + 8^2 = 100$ to equal the square of the tape. Here $10.1^2 = 102.01$.` },
            { text: S`It is narrower than $90^\circ$`, feedback: S`Closing the corner brings the two marks together, so the tape would read less than $10$ m.` }
          ]
        },
        hint: S`Which length would the tape show at a right angle?`,
        reveal: S`At $90^\circ$ the tape reads $\sqrt{36 + 64} = 10$ m. It reads more, so the corner is open too wide. The builder pushes the two sides together until the tape reads $10$ m.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Show with four triangles and a tray why $a^2 + b^2 = c^2$.`,
          'Find a missing side: add squares for the hypotenuse, subtract them for a leg.',
          'Test an angle with three lengths, and say that you are using the converse.'
        ]
      }
    ]
  });

  register('points-lines-angles', {
    objective: S`Find an unknown angle from crossing and parallel lines, and say which fact allows each step.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'two-lines',
        title: 'Open a folding table',
        body: S`This is a folding table, seen from the side. Its two crossed supports turn around one bolt. Drag one support until the yellow angle reads $110^\circ$. Keep an eye on the blue angle across from it while you drag.`,
        figure: { widget: 'geometry.crossing-angles', params: { theta: 62 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { state: 'theta', near: 110, tolerance: 1 }, prompt: S`Make the yellow angle $110^\circ$.` },
        reveal: S`The blue angle matched the yellow one the whole way. They sit opposite each other where the two lines cross, and turning one support changes both by the same amount.`
      },
      {
        type: 'idea', id: 'parts',
        title: 'Names for the parts',
        body: S`<p>The point where two lines cross is the <strong>vertex</strong> of all four angles there.</p><p><strong>Opposite</strong> angles, also called <strong>vertical angles</strong>, face each other across the vertex. <strong>Adjacent</strong> angles are <strong>next to</strong> each other: they share a side.</p><p>Switch between the two in the figure.</p>`,
        figure: { widget: 'geometry.crossing-angles', params: { theta: 62, names: true }, controls: ['mark'], readout: false }
      },
      {
        type: 'predict', id: 'neighbor',
        title: 'Look next door',
        body: S`Now the two angles next to yellow are blue. Soon the line will turn until yellow reads $140^\circ$.`,
        question: 'How large will each blue angle be?',
        figure: { widget: 'geometry.crossing-angles', params: { theta: 110, mark: 'beside', ask: true }, controls: [], readout: false },
        then: { set: { theta: 140, ask: false }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$40^\circ$`, correct: true, feedback: S`Together the two angles fill a straight line, which is $180^\circ$.` },
            { text: S`$140^\circ$`, feedback: S`That is the opposite angle, across the vertex. A blue angle shares a side with yellow and fills the rest of a straight line.` },
            { text: S`$220^\circ$`, feedback: S`$220^\circ$ is what is left of a full turn. A blue angle only reaches to the straight line.` }
          ]
        },
        reveal: S`Yellow and one blue angle make a half turn, so each blue angle is $180^\circ - 140^\circ = 40^\circ$.`
      },
      {
        type: 'idea', id: 'words',
        title: 'Names for the sums',
        body: S`<p>An angle measures the turn from one side to the other around the vertex. A full turn is $360^\circ$ and a straight line is $180^\circ$.</p><p>Two angles that add to $180^\circ$ are <strong>supplementary</strong>, like yellow and one blue angle. Two angles that add to $90^\circ$ are <strong>complementary</strong>.</p>`,
        figure: { widget: 'geometry.crossing-angles', params: { theta: 140, mark: 'beside' }, controls: [], readout: true }
      },
      {
        type: 'derive', id: 'vertical-proof',
        title: 'Why opposite angles match',
        body: S`Yellow is $x$, the angle next to it is $y$, and the blue angle opposite is $z$.`,
        figure: { widget: 'geometry.crossing-angles', params: { theta: 70, letters: true }, controls: [], readout: false, locked: true },
        steps: [
          { tex: S`x + y = 180^\circ`, why: S`$x$ and $y$ sit together on one straight line.` },
          { ask: S`Which other line contains $y$?`, tex: S`y + z = 180^\circ`, why: S`$y$ and $z$ sit together on the second line.` },
          { tex: S`x + y = y + z`, why: S`Both sums equal $180^\circ$.` },
          { tex: S`x = z`, why: S`Subtract $y$ from both sides. No measuring was needed.` }
        ]
      },
      {
        type: 'check', id: 'crossing',
        title: 'Fill in a crossing',
        body: S`Two lines cross. The yellow angle measures $37^\circ$, and the blue angles are next to it.`,
        question: 'How large, in degrees, is each blue angle?',
        figure: { widget: 'geometry.crossing-angles', params: { theta: 37, mark: 'beside', ask: true }, controls: [], readout: false, locked: true },
        then: { set: { ask: false } },
        answer: {
          kind: 'number', accept: [143], tolerance: 0, unit: 'degrees', verify: () => 180 - 37,
          feedback: {
            37: S`That is the opposite angle. A blue angle shares a straight line with yellow.`,
            106: S`That takes away both $37^\circ$ angles. Only one of them shares a straight line with a blue angle.`,
            53: S`$53^\circ$ completes a right angle. The two angles here complete a straight line.`,
            323: S`That is the rest of a full turn. Use the straight line.`
          }
        },
        hint: 'Follow one straight line. Which two angles sit side by side on it?',
        reveal: S`$180^\circ - 37^\circ = 143^\circ$. The four angles are $37, 143, 37, 143$, and they total $360^\circ$.`
      },
      {
        type: 'discover', id: 'carry',
        title: 'Carry an angle',
        body: S`Now a line crosses two lines that run side by side. Press the button to carry the yellow angle down to the other crossing.`,
        figure: { widget: 'geometry.parallel-transversal', params: { theta: 62, pair: 'corresponding' }, controls: ['carry'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'carried' }, prompt: 'Carry the yellow angle onto the blue one.' },
        reveal: S`It fits exactly. Sliding along the crossing line does not turn the angle. The two lines it crosses are <strong>parallel</strong>: they lie in one plane and never meet.`
      },
      {
        type: 'counterexample', id: 'tilt',
        title: 'Tilt the lower line',
        claim: S`A line crossing two lines always makes equal angles at both crossings.`,
        body: S`Break the claim. Drag the red knob to turn the lower line out of parallel.`,
        figure: { widget: 'geometry.parallel-transversal', params: { theta: 62, pair: 'corresponding' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'broken' }, prompt: S`Tilt the lower line until the yellow and blue angles differ by $10^\circ$ or more.` },
        reveal: S`The angles drift apart by the amount of the tilt.`,
        drops: S`The two lines must be parallel. The gap between the angles measures how far from parallel they are.`
      },
      {
        type: 'idea', id: 'three-pairs',
        title: 'Three kinds of pair',
        body: S`<p>Each kind names one angle from each crossing. <strong>Corresponding</strong> angles sit in the same corner.</p><p>The other two kinds lie between the parallel lines. <strong>Alternate interior</strong> angles are on opposite sides of the crossing line. <strong>Co-interior</strong> angles are on the same side.</p>`,
        figure: { widget: 'geometry.parallel-transversal', params: { theta: 62, pair: 'corresponding' }, controls: ['pair'], readout: true }
      },
      {
        type: 'define', id: 'parallel-facts',
        title: 'Parallel line angles',
        term: 'Parallel line angle facts',
        symbol: S`$\ell \parallel m$`,
        statement: S`When a line crosses two parallel lines, corresponding angles are equal, alternate interior angles are equal, and co-interior angles add to $180^\circ$.`,
        hypotheses: [S`The lines $\ell$ and $m$ are parallel.`, 'All three lines lie in one flat plane.', 'One line crosses both of the others.']
      },
      {
        type: 'check', id: 'name-the-pairs',
        title: 'Two kinds of pair',
        body: S`The two level lines are parallel. The yellow angle lies between them and measures $72^\circ$.`,
        question: 'How large is each blue angle?',
        figure: { widget: 'geometry.parallel-transversal', params: { theta: 72, pair: 'alternate', inside: true, ask: true }, controls: [], readout: false, locked: true },
        then: { set: { ask: false } },
        answer: {
          kind: 'slots',
          template: S`Alternate interior $= {0}^\circ$<br>Co-interior $= {1}^\circ$`,
          tiles: ['72', '108', '18', '144'],
          solution: ['72', '108'],
          feedback: {
            '0:108': S`Alternate angles sit on opposite sides of the crossing line and match, like the angles you carried over.`,
            '1:72': S`Co-interior angles sit on the same side. They add to $180^\circ$ and match only when both are $90^\circ$.`,
            '1:18': S`$18^\circ$ completes $90^\circ$. Co-interior angles complete $180^\circ$.`,
            '0:18': S`$18^\circ$ completes a right angle. Alternate interior angles are equal.`,
            '1:144': S`$144^\circ$ is twice $72^\circ$. Co-interior angles add to $180^\circ$.`,
            '0:144': S`Nothing doubles the angle. Alternate interior angles are equal.`
          }
        },
        reveal: S`Alternate interior angles copy the $72^\circ$. Co-interior angles take up the rest of $180^\circ$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push it to the edge',
        tests: [
          { name: 'Right angles', result: S`At $90^\circ$ all eight angles are equal, and co-interior angles still add to $180^\circ$.` },
          { name: 'Nearly flat', result: S`As the crossing line leans toward the parallels, one angle nears $0^\circ$ and its neighbor nears $180^\circ$.` },
          { name: 'A curved surface', result: S`On a globe, two paths due north both cross the equator at $90^\circ$, yet they meet at the pole.` }
        ]
      },
      {
        type: 'check', id: 'level-table',
        title: 'Level the table',
        body: S`The folding table stands on a level floor. The blue support makes an angle of $35^\circ$ with the floor and $38^\circ$ with the table top. The two angles lie on opposite sides of the support.`,
        question: 'By how many degrees does the top lean?',
        figure: scene('A folding table seen from the side. One support rises from the floor on the left to the table top on the right. It makes 35 degrees with the floor and 38 degrees with the top. The second support crosses it. The top leans down to the right.', 174,
          path('M14 150H306', 'fig-axis', 'stroke-width="3"') + path('M250 150L95 23', 'fig-axis', 'stroke-width="6"') + path('M70 150L220 45', 'cobalt', 'stroke-width="6"') + path('M42.7 13.7L298.8 58.9', 'persimmon', 'stroke-width="6"')
          + path('M104 150A34 34 0 0 0 97.9 130.5M186.5 39.1A34 34 0 0 0 192.1 64.5', 'fig-ink', 'stroke-width="2"') + word(123, 143, '35°') + word(165, 61, '38°') + word(286, 168, 'floor') + word(60, 38, 'top'),
          'The lean is drawn larger than it is.'),
        answer: {
          kind: 'number', accept: [3], tolerance: 0, unit: '°', verify: () => 180 - 35 - (180 - 38),
          feedback: {
            73: S`That adds the two angles. Compare them, since a level top would make them equal.`,
            0: S`A level top is parallel to the floor, and then the two angles would be equal.`,
            38: S`That is the angle between the support and the top. The question asks for the angle between the top and the floor.`
          }
        },
        hint: S`How large would the upper angle be if the top were parallel to the floor?`,
        reveal: S`Alternate interior angles are equal when the lines are parallel, so a level top would also read $35^\circ$. It reads $38^\circ$, so the top leans by $3^\circ$.`
      },
      {
        type: 'check', id: 'earth',
        title: 'Measure the Earth',
        body: S`Sun rays arrive parallel. At noon one town sees the Sun straight overhead. A town $800$ km due north sees it $7.2^\circ$ from overhead.`,
        question: S`Assume a round Earth. Estimate its circumference, the distance once around.`,
        figure: scene('Parallel Sun rays reach two towns on a round Earth. The ray at the first town points straight at the center. The ray at the north town makes an angle of 7.2 degrees with the overhead line of the north town. The towns are 800 kilometers apart, and the angle between them at the center is unknown.', 182,
          '<g transform="translate(0 -14)">' + shape('M120 190V70A120 120 0 0 1 190.5 92.9Z', 'marigold')
          + path('M16 130A120 120 0 0 1 224 130', 'fig-axis') + path('M120 70A120 120 0 0 1 190.5 92.9', 'persimmon', 'stroke-width="6"')
          + path('M120 190V70M120 190L237.6 28.2', 'fig-ink', 'stroke-dasharray="6 6"')
          + path('M120 18V62M114 54l6 8l6 -8M190.5 18V85M184.5 77l6 8l6 -8M56 18V62M50 54l6 8l6 -8', 'marigold')
          + path('M190.5 52.9A40 40 0 0 1 214 60.5M120 156A34 34 0 0 1 140 162.5')
          + spot(120, 70) + spot(190.5, 92.9) + spot(120, 190)
          + word(210, 38, '7.2°') + word(136, 147, '?') + word(152, 103, '800 km') + word(243, 36, 'overhead', 'start') + word(204, 95, 'north town', 'start') + word(110, 118, 'first town', 'end') + word(48, 32, 'Sun', 'end') + '</g>',
          'The angles are drawn larger than they are.'),
        answer: { kind: 'estimate', min: 10000, max: 60000, step: 1000, value: 40000, tolerance: 2000, unit: 'km', verify: () => 360 / 7.2 * 800 },
        hint: S`The two towns are $7.2^\circ$ apart, seen from the center of the Earth. What share of a full turn is that?`,
        reveal: S`Alternate interior angles put the same $7.2^\circ$ at the center. That is $\tfrac{1}{50}$ of a turn, so the circle is $50 \cdot 800 = 40000$ km.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find all four angles at a crossing from one of them.',
          'Use parallel lines to copy an angle, and check they are parallel first.',
          'Turn an angle you can measure into a distance you cannot walk.'
        ]
      }
    ]
  });

  register('geometric-proof', {
    objective: S`Decide which facts force two triangles to match, and write a proof where every line has a reason.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'three-sides',
        title: 'Build from three sides',
        body: S`Cranes and roof supports are built from bars joined in triangles. Here are three metal bars of lengths $4$, $5$ and $6$. One is fixed. Swing the other two until their ends meet, ready to be bolted together.`,
        figure: { widget: 'geometry.congruence-build', params: { given: 'SSS' }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'sss' }, prompt: 'Swing the two sides until their ends meet.' },
        reveal: S`Only one triangle fits, apart from its mirror image on the other side of the fixed bar. The lengths leave no freedom to change the angles, so the bolted triangle keeps its shape under a load.`
      },
      {
        type: 'predict', id: 'two-sides-angle',
        title: 'Now a loose end',
        body: S`This time you know side $b = 5$, side $a = 3.4,$ and the angle $A = 35^\circ$. The angle is not between the two sides.`,
        question: 'How many different triangles fit these three facts?',
        figure: { widget: 'geometry.congruence-build', params: { given: 'SSA', w: -75 }, controls: [], readout: false },
        then: { set: { found: 3 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Two', correct: true, feedback: S`The swinging side of length $3.4$ reaches the base line at two points.` },
            { text: 'One', feedback: S`Three facts often fix a triangle. Here the short side swings like a compass and meets the base twice.` },
            { text: 'Infinitely many', feedback: S`The side has a fixed length, so it can only meet the base line where the swinging circle crosses it.` }
          ]
        },
        reveal: S`Both triangles share $a$, $b$ and $A$, and their third sides differ. Matching those three facts does not prove two triangles match.`
      },
      {
        type: 'idea', id: 'congruent',
        title: 'Same shape and size',
        body: S`<p>Two figures are <strong>congruent</strong> when slides, turns and flips can lay one exactly on the other.</p><p>Some short lists of facts force this: all three sides (SSS), two sides with the angle between them (SAS), or two angles with a side (ASA or AAS). Others leave room for a second triangle. Try SAS and ASA in the figure.</p>`,
        figure: { widget: 'geometry.congruence-build', params: { given: 'SAS' }, controls: ['given'], readout: true }
      },
      {
        type: 'check', id: 'which-force',
        title: 'Which facts are enough',
        question: 'Which lists of matching parts force two triangles to be congruent? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Two sides and the angle between them', correct: true, feedback: S`The angle fixes the two sides in place, so the third side is settled.` },
            { text: 'Two angles and any one side', correct: true, feedback: S`Two angles fix the third, and one side sets the size.` },
            { text: 'All three angles', feedback: S`A triangle and its enlargement share all three angles. Angles fix shape, and leave size open.` },
            { text: 'Two sides and an angle that is not between them', feedback: S`That is the case you just saw, with two different triangles.` }
          ]
        },
        hint: 'For each list, try to picture a second triangle that fits.',
        reveal: S`SAS, ASA and AAS each leave one triangle. AAA allows any size. Two sides with an angle that is not between them can allow two shapes.`
      },
      {
        type: 'define', id: 'proof-form',
        title: 'What a proof contains',
        term: 'Geometric proof',
        statement: S`A geometric proof runs from the <strong>given</strong> facts to the <strong>claim</strong>. Each line gives a statement and its reason: a given, a definition, a postulate (a basic fact accepted without proof), or an earlier theorem.`,
        hypotheses: ['The givens are stated first.', 'No length or angle is read from a drawing.', 'The claim never serves as its own reason.']
      },
      {
        type: 'check', id: 'angle-sum',
        title: 'Prove the angle sum',
        body: S`Corner $C$ is at the top, and $AB$ is the base. The figure shows the finished drawing. Equal colors mark equal angles.`,
        question: S`Order the proof that a triangle's angles add to $180^\circ$.`,
        figure: { widget: 'geometry.triangle-angles', params: { ax: -2.6, ay: -1.2, bx: 2.8, by: -1.2, cx: 0.4, cy: 3.2, cut: 'parallel', values: false }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'order',
          items: [
            S`Draw the line through $C$ parallel to $AB$.`,
            S`Alternate interior angles copy $A$ and $B$ at $C$.`,
            S`The copies and angle $C$ fill one side of the line.`,
            S`A straight line is $180^\circ$, so $A + B + C = 180^\circ$.`
          ],
          feedback: {
            0: S`The parallel line must exist before anything about it can be said.`,
            1: S`Bring copies of the two base angles up to $C$ before you add.`,
            2: S`Say that three angles fill the line before you name its total.`
          }
        },
        reveal: S`One fact is borrowed, the parallel postulate of flat geometry: only one parallel to $AB$ passes through $C$. The equality of alternate angles rests on it.`
      },
      {
        type: 'derive', id: 'isosceles',
        title: 'Equal sides, equal angles',
        body: S`In triangle $ABC$, $CA = CB$. Show that the angles at $A$ and $B$ are equal. A name like $\angle ACM$ puts the vertex in the middle: the angle at $C$ between $CA$ and $CM$.`,
        figure: { widget: 'geometry.triangle-angles', params: { ax: -3, ay: -0.9, bx: 3, by: -0.9, cx: 0, cy: 3.4, cut: 'bisector', values: false }, controls: [], readout: false, locked: true },
        steps: [
          { text: S`Draw the ray from $C$ that halves angle $C$. It meets $AB$ at $M$.`, why: S`Every angle has a bisector.` },
          { ask: 'Which two sides and angle match in the two halves?', text: S`$CA = CB$, $\angle ACM = \angle BCM$, and $CM = CM$.`, why: 'Given, the definition of bisector, and a shared side.' },
          { text: S`So triangles $ACM$ and $BCM$ are congruent.`, why: S`SAS: the angle sits between the two sides.` },
          { ask: 'What do congruent triangles give you?', text: S`$\angle A = \angle B$.`, why: 'Matching parts of congruent triangles are equal.' }
        ]
      },
      {
        type: 'check', id: 'midpoint',
        title: 'Cross two segments',
        body: S`Segments $AD$ and $BC$ cross at $M$, the midpoint of both. Theorem: parallel lines make equal alternate angles. Converse: equal alternate angles make parallel lines.`,
        question: S`Complete the proof that $AB \parallel CD$.`,
        figure: scene('Segments AD and BC cross at M. Equal marks show that M halves both. Side AB closes the upper triangle, and side CD closes the lower one.', 112,
          shape('M160 56L40 26L262 12Z', 'cobalt') + shape('M160 56L280 86L58 100Z', 'persimmon')
          + path('M40 26L262 12', 'cobalt', 'stroke-width="4"') + path('M280 86L58 100', 'persimmon', 'stroke-width="4"') + path('M40 26L280 86M262 12L58 100')
          + path('M101.7 34.2L98.3 47.8M218.3 77.8L221.7 64.2M217 39L211.4 26.2M210.6 41.8L205 29M103 73L108.6 85.8M109.4 70.2L115 83', 'fig-ink', 'stroke-width="2"')
          + spot(160, 56) + word(27, 27, 'A') + word(275, 17, 'B') + word(45, 106, 'C') + word(293, 92, 'D') + word(160, 82, 'M')),
        answer: {
          kind: 'slots',
          template: S`Triangles $AMB$ and $DMC$ match by {0}, so $\angle BAM = \angle CDM$, and the {1} gives $AB \parallel CD$.`,
          tiles: ['SAS', 'SSA', 'converse', 'theorem'],
          solution: ['SAS', 'converse'],
          feedback: {
            '0:SSA': S`The angles at $M$ are vertical, and they sit between the two known sides. SSA needs an angle outside them.`,
            '1:theorem': S`The theorem starts from parallel lines. Here you end with them, so you need its converse.`
          }
        },
        hint: S`At $M$ there are vertical angles. Which sides surround them?`,
        reveal: S`$MA = MD$ and $MB = MC$ surround equal vertical angles, so SAS applies. Equal alternate angles then force the lines to be parallel.`
      },
      {
        type: 'counterexample', id: 'aaa',
        title: 'Same angles, new size',
        claim: S`Triangles with the same three angles are congruent.`,
        body: S`The large triangle keeps every angle of the small one, and its sides are twice as long. Keep enlarging it.`,
        figure: { widget: 'geometry.similar-triangles', params: { scene: 'tiles', k: 2 }, controls: ['k'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'nine' }, prompt: 'Make the large triangle hold nine small ones.' },
        reveal: S`At factor $3$ the angles are unchanged and the triangle holds nine copies. It is clearly not congruent to the small one.`,
        drops: S`A congruence list needs at least one length. Angles alone give <em>similar</em> triangles.`
      },
      {
        type: 'check', id: 'altitude',
        title: 'Fold two into one',
        body: S`The height $h$, also called the <strong>altitude</strong>, cuts a right triangle into two smaller ones, on base parts $p$ and $q$. Fold both into one corner of the large triangle.`,
        figure: { widget: 'geometry.altitude-similar', params: { p: 3.2 }, controls: ['fold-button'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'nested' }, prompt: 'Fold the two small triangles into the corner.' },
        reveal: S`Each small triangle has a right angle and shares one more angle with the large one, so all three are similar. Matching sides give $\dfrac{h}{p} = \dfrac{q}{h}$, so $h^2 = pq$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Where the rules stop',
        tests: [
          { name: 'Flat plane', result: S`On a sphere, three angles do fix the size, and the angle sum exceeds $180^\circ$.` },
          { name: 'A right angle', result: S`Two sides and an angle that is not between them do force a match when that angle is a right angle. This also works whenever the side across from the angle is at least as long as the other.` },
          { name: 'A drawing', result: 'A sketch can look symmetric while the givens allow a lopsided case.' }
        ]
      },
      {
        type: 'check', id: 'gate',
        title: 'Repair a gate',
        body: S`A gate is a rectangle of four boards with one bolt at each corner. It hangs from a post and has sagged, although no board has changed its length.`,
        question: 'Which repair makes the shape hold?',
        figure: scene('A gate hangs from a post on the left. The dashed outline is the rectangle it used to be. The four boards now form a slanted shape, and the free end has dropped.', 172,
          path('M58 10V162', 'fig-axis', 'stroke-width="8"') + path('M14 162H306', 'fig-axis', 'stroke-width="3"') + path('M72 28H242V118H72', 'fig-axis', 'stroke-width="2.5" stroke-dasharray="6 6"')
          + path('M72 28L238.3 60V150L72 118Z', 'cobalt', 'stroke-width="7"') + spot(72, 28) + spot(238.3, 60) + spot(238.3, 150) + spot(72, 118) + word(40, 90, 'post', 'end')),
        answer: {
          kind: 'choice',
          options: [
            { text: 'A board along one diagonal', correct: true, feedback: S`It turns the gate into two triangles, and three fixed sides leave no freedom.` },
            { text: 'A board from the middle of the top to the middle of the bottom', feedback: S`Those two middles stay equally far apart while the gate sags. The new board would sag along with the ends.` },
            { text: 'Four heavier boards of the same lengths', feedback: S`Four fixed sides still allow many shapes. Weight does not fix the angles.` }
          ]
        },
        hint: 'Which shape cannot change while its sides keep their lengths?',
        reveal: S`The diagonal gives two triangles with three fixed sides each. By SSS neither can change its shape, so the corners of the gate stay at $90^\circ$.`
      },
      {
        type: 'check', id: 'river',
        title: 'Measure across a river',
        body: S`Stand on a straight bank, directly across from a tree on the far bank. Walk $30$ m along the bank to a stake, then $30$ m more. Turn away from the river at a right angle and walk until the stake lines up with the tree: $47$ m.`,
        question: 'How wide is the river, in meters?',
        figure: scene('A river seen from above. The tree stands on the far bank, straight across from the start. The stake is 30 meters along the near bank, and the walk goes on for 30 meters more. Then it turns away from the river at a right angle for 47 meters. The line from there to the tree passes through the stake. The width of the river is unknown.', 228,
          shape('M10 14H310V118H10Z', 'teal') + path('M10 14H310M10 118H310', 'teal')
          + path('M90 14V118', 'persimmon', 'stroke-width="4" stroke-dasharray="8 7"') + path('M230 118V222', 'marigold', 'stroke-width="4"') + path('M90 118H230', 'cobalt', 'stroke-width="5"')
          + path('M90 14L230 222', 'fig-ink', 'stroke-dasharray="5 6"') + path('M90 106H102V118M218 118V130H230', 'fig-ink', 'stroke-width="2"')
          + '<circle cx="90" cy="14" r="8" fill="var(--jade)"/>' + spot(90, 118) + spot(160, 118) + spot(230, 118) + spot(230, 222)
          + word(104, 31, 'tree', 'start') + word(76, 72, '?') + word(82, 136, 'start', 'end') + word(122, 137, '30 m') + word(202, 147, '30 m') + word(170, 108, 'stake', 'start') + word(240, 176, '47 m', 'start') + word(296, 70, 'river', 'end')),
        answer: {
          kind: 'number', accept: [47], tolerance: 0, unit: 'm', verify: () => 47 * (30 / 30),
          feedback: {
            77: S`Adding $30$ and $47$ mixes the bank with the width. The two triangles are matching copies.`,
            60: S`$60$ m is the whole walk along the bank. Look for the side that matches the width.`,
            30: S`$30$ m matches the walk along the bank. The width matches the walk away from the river.`
          }
        },
        hint: 'Which two triangles share equal sides at the stake?',
        reveal: S`Both have a right angle, a $30$ m side, and equal vertical angles at the stake. ASA makes them congruent, so the width is $47$ m.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Say which lists of facts force two triangles to match, and which leave a choice.',
          'Write each line of a proof with its reason.',
          'Use a theorem or its converse in the right direction.'
        ]
      }
    ]
  });

  register('quadrilaterals-polygons', {
    objective: S`Predict the angle sum of any polygon, and decide which properties name a quadrilateral.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'cut-up',
        title: 'Plan a window',
        body: S`A carpenter plans a window with five sides and needs to know what its inside angles add to. Cut the pentagon into triangles from one corner.`,
        figure: { widget: 'geometry.polygon-angles', params: { n: 5 }, controls: ['cut'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'cut' }, prompt: 'Press the button to cut the pentagon.' },
        reveal: S`Three triangles, and their angles together make up all the angles of the pentagon. That gives $3 \cdot 180^\circ = 540^\circ$.`
      },
      {
        type: 'predict', id: 'more-sides',
        title: 'One more side',
        body: S`The pentagon has five sides and gave three triangles. A hexagon has six sides.`,
        question: 'How many degrees will the inside angles of the hexagon add to?',
        figure: { widget: 'geometry.polygon-angles', params: { n: 5, fan: 1 }, controls: [], readout: false },
        then: { set: { n: 6 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$720^\circ$`, correct: true, feedback: S`Six sides give four triangles.` },
            { text: S`$1080^\circ$`, feedback: S`That counts one triangle per side. The two sides that meet at the cutting corner have no triangle of their own.` },
            { text: S`$600^\circ$`, feedback: S`Each new side adds a whole triangle, so the total climbs by $180^\circ$.` }
          ]
        },
        reveal: S`Four triangles give $4 \cdot 180^\circ = 720^\circ$. Each new side adds one triangle.`
      },
      {
        type: 'idea', id: 'sum-rule',
        title: 'The angle sum',
        body: S`<p>A polygon is <strong>simple</strong> when its sides do not cross. With $n$ sides it splits into $n - 2$ triangles. A <strong>convex</strong> polygon has no corner that points inward, and it splits from a single corner. So the inside angles add to</p><p>$$(n-2) \cdot 180^\circ.$$</p><p>A <strong>regular</strong> polygon has equal sides and equal angles, so each angle is that total divided by $n$.</p>`,
        figure: { widget: 'geometry.polygon-angles', params: { n: 7, fan: 1 }, controls: ['n'], readout: true }
      },
      {
        type: 'check', id: 'regular-angle',
        title: 'One corner of a nonagon',
        question: 'Build the size of each inside angle of a regular 9-sided polygon.',
        answer: {
          kind: 'slots',
          template: S`$\theta = \dfrac{{0} \cdot 180^\circ}{{1}}$`,
          tiles: ['7', '9', '8', '2'],
          solution: ['7', '9'],
          feedback: {
            '0:9': S`Nine triangles would need a point inside the polygon. From one corner you get $n - 2$.`,
            '0:8': S`Count again: a pentagon gave $3$, so nine sides give $7$.`,
            '0:2': S`Two is what you subtract. Count the triangles you get from one corner.`,
            '1:8': S`Count the corners again. A 9-sided polygon has nine.`,
            '1:7': S`The total is shared among the corners. Count the corners.`,
            '1:2': S`Two is what you subtract to count triangles. The share is per corner.`
          }
        },
        hint: 'Total first, then divide by the number of corners.',
        reveal: S`$7 \cdot 180^\circ = 1260^\circ$, and sharing among $9$ corners gives $140^\circ$.`
      },
      {
        type: 'discover', id: 'walk',
        title: 'Walk the boundary',
        body: S`Picture walking around the edge and turning at each corner. Shrink the polygon and watch the turns gather.`,
        figure: { widget: 'geometry.polygon-angles', params: { n: 6, mode: 'turns' }, controls: ['shrink-button', 'n'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'one-turn' }, prompt: 'Shrink the polygon until the turns meet.' },
        reveal: S`The turns make exactly one full circle, $360^\circ$, for any number of sides. This works because a convex walk turns the same way and comes home facing as it began.`
      },
      {
        type: 'define', id: 'parallelogram',
        title: 'Parallelogram',
        term: 'Parallelogram',
        symbol: S`$AB \parallel CD,\ BC \parallel DA$`,
        statement: S`A parallelogram is a quadrilateral, a shape with four sides, whose opposite sides are parallel. Then opposite sides are equal and opposite angles are equal. The diagonals, which join opposite corners, cut each other in half.`,
        hypotheses: ['The four corners lie in one plane.', 'The sides do not cross each other.', 'Both pairs of opposite sides are parallel.']
      },
      {
        type: 'derive', id: 'diagonals',
        title: 'Why the diagonals halve',
        body: S`The corners of a parallelogram run $A, B, C, D$ counterclockwise from the lower left. Diagonals $AC$ and $BD$ cross at $M$.`,
        figure: { widget: 'geometry.quadrilateral-family', params: { kind: 'parallelogram', middle: true }, controls: [], readout: false },
        steps: [
          { text: S`$AB = CD$.`, why: 'Opposite sides of a parallelogram are equal.' },
          { ask: S`Which angles match, given $AB \parallel CD$?`, text: S`$\angle MAB = \angle MCD$ and $\angle MBA = \angle MDC$.`, why: 'Alternate interior angles.' },
          { text: S`Triangles $MAB$ and $MCD$ are congruent.`, why: 'ASA: two angles and the side between them.' },
          { ask: 'What matches in the two triangles?', tex: S`MA = MC,\quad MB = MD`, why: 'Matching sides of congruent triangles.' }
        ]
      },
      {
        type: 'check', id: 'what-names',
        title: 'Read the diagonals',
        body: S`Picture a long, thin rectangle before you answer.`,
        question: 'Which facts always hold in a rectangle? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: 'The diagonals are equal', correct: true, feedback: S`The corner angles are right angles, so both diagonals are hypotenuses of matching triangles.` },
            { text: 'The diagonals halve each other', correct: true, feedback: S`A rectangle is a parallelogram.` },
            { text: 'The diagonals meet at right angles', feedback: S`Stretch a rectangle long and thin: the diagonals cross at a sharp angle. Only a square gives $90^\circ$.` },
            { text: 'All four sides are equal', feedback: S`A rectangle may be long and thin. Equal sides is what a rhombus promises.` }
          ]
        },
        hint: 'Sketch a rectangle five times as long as it is wide, with both diagonals.',
        reveal: S`In a rectangle the diagonals are equal and halve each other. In a rhombus they halve each other and cross at right angles. A square has all three properties.`
      },
      {
        type: 'counterexample', id: 'kite',
        title: 'Perpendicular is not enough',
        claim: S`A quadrilateral with perpendicular diagonals is a rhombus.`,
        body: S`A <strong>rhombus</strong> has four equal sides. Turn this kite into one, then compare it with the start.`,
        figure: { widget: 'geometry.quadrilateral-family', params: { kind: 'kite', ax: -2.5, ay: 0, bx: -0.75, by: -1.75, cx: 2.5, cy: 0, dx: -0.75, dy: 1.75 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'kite-rhombus' }, prompt: 'Make all four sides equal.' },
        reveal: S`The kite you began with already had perpendicular diagonals and unequal sides. It only became a rhombus once its diagonals also halved each other.`,
        drops: S`The test needs a parallelogram. In a parallelogram, perpendicular diagonals do force equal sides.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push it to the edge',
        tests: [
          { name: 'Three sides', result: S`$(3-2) \cdot 180 = 180^\circ$, the triangle.` },
          { name: 'Many sides', result: S`Each regular angle $180^\circ - \tfrac{360^\circ}{n}$ approaches $180^\circ$, and the shape looks like a circle.` },
          { name: 'A crossed shape', result: 'If two sides cross, the polygon is not simple and the sum rule does not apply.' }
        ]
      },
      {
        type: 'check', id: 'tiling',
        title: 'Tile a floor',
        body: S`Tiles fit around a point with no gap when their angles there add to $360^\circ$.`,
        question: 'Which regular shape alone cannot tile a floor?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Regular pentagon', correct: true, feedback: S`Its angle is $108^\circ$, and $360 \div 108$ is not a whole number.` },
            { text: 'Equilateral triangle', feedback: S`Six angles of $60^\circ$ make $360^\circ$.` },
            { text: 'Square', feedback: S`Four angles of $90^\circ$ make $360^\circ$.` },
            { text: 'Regular hexagon', feedback: S`Three angles of $120^\circ$ make $360^\circ$.` }
          ]
        },
        reveal: S`The angle must divide $360^\circ$ exactly. Triangles, squares and hexagons pass the test. Three regular pentagons leave a gap of $36^\circ$.`
      },
      {
        type: 'check', id: 'mirror-frame',
        title: 'Cut a mirror frame',
        body: S`The carpenter also frames a mirror in the shape of a regular 8-sided polygon. Two boards meet at each corner, and their cut ends share the corner angle equally.`,
        question: 'What angle does each cut make with the outer edge of the board, in degrees?',
        figure: scene('One corner of the frame. Two boards of equal width meet along a cut that runs straight down from the outer corner. The angle between the outer edge of the right board and the cut is marked with a question mark.', 136,
          shape('M160 34L30.6 87.6L47.5 128.3L160 81.6Z', 'cobalt') + shape('M160 34L289.4 87.6L272.5 128.3L160 81.6Z', 'marigold') + path('M30.6 87.6L160 34L289.4 87.6M47.5 128.3L160 81.6L272.5 128.3', 'fig-ink', 'stroke-width="3.5"')
          + path('M160 34V81.6', 'persimmon', 'stroke-width="5"') + path('M182.2 43.2A24 24 0 0 1 160 58', 'fig-ink', 'stroke-width="2"') + word(182, 69, '?') + word(160, 102, 'cut') + word(224, 48, 'outer edge', 'start')),
        answer: {
          kind: 'number', accept: [67.5], tolerance: 0, unit: '°', verify: () => 90 - 360 / 8 / 2,
          feedback: {
            135: S`That is the whole corner. Two boards share it.`,
            45: S`That is the turn at each corner of the walk around the edge. The boards share the inside angle.`,
            22.5: S`That is the angle to a straight cut across the board. The question asks for the angle to the outer edge.`
          }
        },
        hint: 'Find one inside angle of a regular 8-sided polygon first.',
        reveal: S`Each corner is $\dfrac{6 \cdot 180^\circ}{8} = 135^\circ$, and half of it is $67.5^\circ$. Many saws measure from a straight cut instead, so their scale reads $90^\circ - 67.5^\circ = 22.5^\circ$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Find a polygon's angle sum by cutting it into triangles.`,
          S`Explain why the turns around a convex polygon total $360^\circ$.`,
          'Name a quadrilateral from its sides and diagonals, and check which hypothesis each test needs.'
        ]
      }
    ]
  });

  register('circles', {
    objective: S`Explain where $\pi$, the circle's area, and the angle at its rim come from, and use them.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'roll',
        title: 'Roll a wheel',
        body: S`This is the wheel of a toy truck. Press play to roll it once around. The ribbon shows how far it traveled. The blue bar across the wheel is its <strong>diameter</strong>.`,
        figure: { widget: 'geometry.circle-unroll', params: { d: 6 }, controls: ['roll'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'turn' }, prompt: 'Roll the wheel through one full turn.' },
        reveal: S`One turn lays out the whole rim. It covers a little more than three diameters: $3.14\ldots$ of them.`
      },
      {
        type: 'predict', id: 'bigger',
        title: 'A bigger wheel',
        body: S`Next comes a wheel with a longer diameter.`,
        question: 'Will one turn still cover the same number of diameters?',
        figure: { widget: 'geometry.circle-unroll', params: { d: 6, roll: 1 }, controls: [], readout: true },
        then: { set: { d: 8 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Yes, the same number', correct: true, feedback: S`Every circle is an enlargement of every other, so the ratio stays.` },
            { text: 'No, more diameters', feedback: S`The rim is longer, but so is the diameter. Both grow by the same factor.` },
            { text: 'No, fewer diameters', feedback: S`The diameter grows and the rim grows with it, in step.` }
          ]
        },
        reveal: S`The rim length is called the <strong>circumference</strong>. Circumference divided by diameter is the same for every circle, and it is named $\pi$.`
      },
      {
        type: 'idea', id: 'pi',
        title: 'One number for every circle',
        body: S`<p>The ratio $\pi = C / d$ is about $3.14159$. With radius $r$, half the diameter, this gives</p><p>$$C = \pi d = 2\pi r.$$</p><p>$\pi$ is irrational: its decimals never end and never settle into a repeating block.</p>`
      },
      {
        type: 'check', id: 'bike',
        title: 'Ride ten turns',
        body: S`A bicycle wheel has a diameter of $0.7$ m and rolls without slipping.`,
        question: 'How far does ten turns carry it, to the nearest meter?',
        answer: {
          kind: 'number', accept: [22], tolerance: 0.5, unit: 'm', verify: () => Math.PI * 0.7 * 10,
          feedback: {
            7: S`That is ten diameters. One turn covers $\pi$ diameters.`,
            44: S`That uses $0.7$ as the radius. It is the diameter, so $C = \pi d$.`,
            2: S`That is one turn. The wheel makes ten.`
          }
        },
        hint: S`One turn covers $\pi d$.`,
        reveal: S`$10 \cdot \pi \cdot 0.7 = 7\pi \approx 22$ m.`
      },
      {
        type: 'discover', id: 'slices',
        title: 'Slice it open',
        body: S`The disc is cut into slices like a pie. Press the button to lay them in a row, pointing up and down by turns.`,
        figure: { widget: 'geometry.circle-slices', params: { n: 12 }, controls: ['rearrange', 'n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'row' }, prompt: 'Rearrange the slices into a row.' },
        reveal: S`Raise the number of slices. The row looks more and more like a rectangle.`
      },
      {
        type: 'check', id: 'long-side',
        title: 'Measure the row',
        body: S`With many thin slices the row is close to a rectangle. Its height is the radius $r$.`,
        question: S`How long is its long side?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`Half the circumference, $\pi r$`, correct: true },
            { text: S`The circumference, $2\pi r$`, feedback: S`Every second slice has its curved edge at the top, so the bottom gets only half of them.` },
            { text: S`The diameter, $2r$`, feedback: S`The long side is made of curved edges. Half of the rim is longer than the diameter.` }
          ]
        },
        reveal: S`All curved edges together make $2\pi r$. Half of them lie along the top and half along the bottom, so each long side is $\pi r$.`
      },
      {
        type: 'derive', id: 'area',
        title: 'Area of a disc',
        body: S`Use many thin slices.`,
        figure: { widget: 'geometry.circle-slices', params: { n: 40, open: 1 }, controls: [], readout: false, locked: true },
        steps: [
          { text: S`The row is nearly a rectangle of height $r$.`, why: S`Each slice reaches from the center to the rim.` },
          { ask: 'How much of the rim lies along the bottom?', text: S`Its width is half the circumference, $\pi r$.`, why: S`The slices point up and down by turns, so half the rim is on each side.` },
          { tex: S`A = r \cdot \pi r = \pi r^2`, why: S`With more slices the error shrinks toward zero.` }
        ]
      },
      {
        type: 'predict', id: 'rim',
        title: 'Choose a seat',
        body: S`This is a round theater seen from above. The green <strong>chord</strong> $AB$, which joins two points of the circle, is the stage. You sit at $P$ on the upper <strong>arc</strong>, the curve over the top from $A$ to $B$. The yellow angle shows how wide the stage looks from your seat.`,
        question: S`You move along that arc to another seat. What happens to the yellow angle at $P$?`,
        figure: { widget: 'geometry.inscribed-angle', params: { a: 215, b: 325, p: 72, chord: true }, controls: [], readout: true },
        then: { set: { p: 130 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays the same', correct: true, feedback: S`It reads $55^\circ$ before and after.` },
            { text: S`It grows as $P$ nears $A$`, feedback: S`Compare the readouts before and after. One side gets short and the other long, and the angle holds.` },
            { text: 'It is largest at the top', feedback: S`The angle does not depend on where $P$ is on that arc. Check the readout.` }
          ]
        },
        reveal: S`The angle at $P$ is $55^\circ$, exactly half of the $110^\circ$ angle at the center that looks at the same chord. Every seat on that arc sees the stage equally wide.`
      },
      {
        type: 'define', id: 'theorem',
        title: 'Inscribed angle theorem',
        figure: { widget: 'geometry.inscribed-angle', params: { a: 215, b: 325, p: 72, center: true }, controls: [], readout: false, locked: true },
        term: 'Inscribed angle theorem',
        symbol: S`$\angle APB = \tfrac12 \angle AOB$`,
        statement: S`An angle with its vertex on a circle is half the central angle $AOB$ that stands on the same arc $AB$. That central angle may exceed $180^\circ$. An angle that stands on a diameter is therefore $90^\circ$.`,
        hypotheses: [S`$A$, $B$ and $P$ lie on one circle with center $O$.`, S`The arc $AB$ used does not contain $P$.`]
      },
      {
        type: 'check', id: 'center-on-side',
        title: 'Put the center on a side',
        body: S`Every triangle has one circle through its three corners. Each dashed line crosses the middle of a side at a right angle, and all three meet at the center. Drag the corners.`,
        figure: { widget: 'geometry.triangle-centers', params: { center: 'circumcenter' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'on-edge' }, prompt: 'Move the center of the circle onto a side.' },
        hint: S`A side through the center is a diameter. What did the theorem say about a diameter?`,
        reveal: S`The side through the center is a diameter, so the angle across from it is $90^\circ$. The center of a right triangle's circle is the midpoint of its hypotenuse.`
      },
      {
        type: 'counterexample', id: 'other-arc',
        title: 'Cross the chord',
        claim: S`Every viewpoint on the circle sees chord $AB$ under the same angle.`,
        body: S`The green chord splits the circle into a long arc and a short arc. Drag $P$ past $A$ or $B$ to the short one.`,
        figure: { widget: 'geometry.inscribed-angle', params: { a: 215, b: 325, p: 72, chord: true }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'short-arc' }, prompt: S`Move $P$ to the short arc between $A$ and $B$.` },
        reveal: S`The angle jumps to $125^\circ$, which is $180^\circ - 55^\circ$.`,
        drops: S`The viewpoints must lie on the same arc. Across the chord, $P$ sees the other, larger arc.`
      },
      {
        type: 'check', id: 'sector',
        title: 'Measure a slice',
        body: S`A <strong>sector</strong> is a slice with radius $r$ and angle $\theta$ at the center. Here $\theta$ is in <strong>radians</strong>, the unit in which a full turn is $2\pi$.`,
        question: 'Complete the formulas for the length of the red arc and the area of the blue slice.',
        figure: scene('A circle with one slice shaded. The slice has radius r and angle theta at the center. Its curved edge is the arc.', 152,
          shape('M160 76H226A66 66 0 0 0 132.1 16.2Z', 'cobalt') + '<circle cx="160" cy="76" r="66" stroke="var(--fig-axis)" stroke-dasharray="6 6"/>'
          + path('M226 76A66 66 0 0 0 132.1 16.2', 'persimmon', 'stroke-width="6"') + path('M132.1 16.2L160 76H226') + path('M182 76A22 22 0 0 0 150.7 56.1') + spot(160, 76)
          + word(194, 94, 'r') + word(183, 53, 'θ') + word(214, 22, 'arc', 'start')),
        answer: {
          kind: 'slots',
          template: S`Arc $= {0}$<br>Area $= {1}$`,
          tiles: [S`$r\theta$`, S`$r^2\theta$`, S`$\tfrac12 r^2\theta$`, S`$\pi r\theta$`],
          solution: [S`$r\theta$`, S`$\tfrac12 r^2\theta$`],
          feedback: {
            '0:$\\pi r\\theta$': S`A full turn is $\theta = 2\pi$. This gives $2\pi^2 r$, too long by a factor of $\pi$.`,
            '0:$r^2\\theta$': S`This grows with $r^2$, so it measures an area. An arc is a length.`,
            '0:$\\tfrac12 r^2\\theta$': S`This grows with $r^2$, so it measures an area. An arc is a length.`,
            '1:$r\\theta$': S`This grows with $r$ alone, so it measures a length. Look for a square.`,
            '1:$r^2\\theta$': S`Set $\theta = 2\pi$: that gives $2\pi r^2$, twice the disc.`
          }
        },
        hint: S`Test each tile at $\theta = 2\pi$, the whole circle.`,
        reveal: S`A sector is the fraction $\theta / 2\pi$ of the disc, so it takes that fraction of $2\pi r$ and of $\pi r^2$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push it to the edge',
        tests: [
          { name: 'Full turn', result: S`At $\theta = 2\pi$ the arc is $2\pi r$ and the area is $\pi r^2$.` },
          { name: 'Units', result: S`Length grows with $r$, area with $r^2$.` },
          { name: 'Degrees', result: S`In $s = r\theta$ a degree measure gives an arc about $57$ times too long. Convert with $\theta = \text{degrees} \cdot \pi/180$.` }
        ]
      },
      {
        type: 'check', id: 'pizza',
        title: 'Which pizza is more?',
        body: S`A shop sells a $30$ cm pizza and a $40$ cm pizza of the same thickness. The sizes are diameters.`,
        question: 'About how many times as much pizza is in the larger one?',
        answer: { kind: 'estimate', min: 1, max: 3, step: 0.02, value: 1.78, tolerance: 0.12, unit: 'times', verify: () => (40 / 30) ** 2 },
        reveal: S`Area grows with the square of the radius: $(40/30)^2 \approx 1.78$. The wider pizza is about three quarters bigger, though only a third wider.`
      },
      {
        type: 'check', id: 'bike-computer',
        title: 'Correct a bike computer',
        body: S`A bike computer counts the turns of the wheel and multiplies by the circumference. It is set for a wheel $0.70$ m in diameter. With new, thinner tires the wheel is $0.68$ m in diameter. The display says $10$ km.`,
        question: 'How far did you really ride, in km, to 2 decimal places?',
        answer: {
          kind: 'number', accept: [9.71], tolerance: 0.005, unit: 'km',
          verify: () => 10000 / (Math.PI * 0.7) * Math.PI * 0.68 / 1000,
          feedback: {
            10.29: S`That divides the wrong way. The smaller wheel covers less ground in each turn.`,
            9.44: S`That squares the ratio. Area grows with the square of the diameter, and distance grows with the diameter itself.`,
            9.98: S`That takes $0.02$ away from the kilometers. The missing $0.02$ m belongs to the diameter, so compare the two diameters.`
          }
        },
        hint: 'The number of turns is the same for both wheels.',
        reveal: S`The number of turns is the same, so the distance shrinks in step with the diameter: $10 \cdot \dfrac{0.68}{0.70} \approx 9.71$ km. The factor $\pi$ cancels.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Say why $C = 2\pi r$ and $A = \pi r^2$.`,
          'Use the angle at the rim as half the angle at the center, on the right arc.',
          'Scale a disc and predict how its area changes.'
        ]
      }
    ]
  });

  register('area-volume', {
    objective: S`Use bases, heights and slices to find areas and volumes, and predict how they scale.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'lean',
        title: 'Push a stack over',
        body: S`This is a stack of cards, seen from the side. Drag its top edge sideways and watch the area readout.`,
        figure: { widget: 'geometry.shear-area', params: { base: 4, height: 3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'lean' }, prompt: 'Slide the top at least 3 units sideways.' },
        reveal: S`The area stayed at $12$. The cards only slid over one another, so the base and the vertical height did not change.`
      },
      {
        type: 'predict', id: 'edge-length',
        title: 'What about the outline?',
        body: S`Next, the top slides further to the right.`,
        question: 'What happens to the perimeter, the length once around the whole shape?',
        figure: { widget: 'geometry.shear-area', params: { base: 4, height: 3, shift: 2 }, controls: [], readout: true },
        then: { set: { shift: 4 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It grows', correct: true, feedback: S`The slanted sides stretch while the area stays put.` },
            { text: 'It stays the same', feedback: S`Area stayed, but the two slanted sides got longer. Read the perimeter.` },
            { text: 'It shrinks', feedback: S`A slanted side is longer than the upright distance it covers, and more slant means longer.` }
          ]
        },
        reveal: S`Perimeter and area are different measurements. One can change while the other holds.`
      },
      {
        type: 'idea', id: 'base-height',
        title: 'Base and height',
        body: S`<p>The <strong>height</strong> is measured straight up from the base, at a right angle to it.</p><p>Parallelogram: $A = bh$. A triangle is half of a parallelogram: $A = \tfrac12 bh$.</p><p>The slanted side is not the height unless the shape stands upright.</p>`,
        figure: { widget: 'geometry.shear-area', params: { shape: 'triangle', base: 4, height: 3, shift: 2, proof: 1 }, controls: ['copy'], readout: true }
      },
      {
        type: 'check', id: 'make-five',
        title: 'Design a sail',
        body: S`A small boat needs a triangular sail with an area of $5$ m². The lengths are in meters. Choose a base and height of your own.`,
        figure: { widget: 'geometry.shear-area', params: { shape: 'triangle', base: 4, height: 3 }, controls: ['base', 'height'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'area-five' }, prompt: 'Make a triangle with area 5.' },
        hint: S`You need $b \cdot h = 10$.`,
        reveal: S`Any base and height with product $10$ works, such as $5$ and $2$.`
      },
      {
        type: 'check', id: 'slanted-side',
        title: 'Pick the height',
        body: S`A slanted parking space is a parallelogram. It takes up $3$ m of the curb. Its painted side lines are $5.5$ m long, and it reaches $5$ m out from the curb.`,
        question: S`What is its area, in square meters?`,
        figure: scene('A slanted parking space beside a curb, seen from above. It is 3 meters wide along the curb. Its side lines are 5.5 meters long and lean to the right. Its far edge is 5 meters from the curb.', 190,
          shape('M90 164H174L238 24H154Z', 'cobalt') + path('M14 164H306', 'fig-axis', 'stroke-width="6"') + path('M90 164L154 24M174 164L238 24', 'cobalt', 'stroke-width="5"') + path('M154 24H238', 'cobalt', 'stroke-width="2.5" stroke-dasharray="6 6"') + path('M262 24V164', 'persimmon', 'stroke-width="3"') + path('M254 24H270M254 164H270', 'persimmon', 'stroke-width="3"')
          + word(132, 184, '3 m') + word(112, 90, '5.5 m', 'end') + word(272, 99, '5 m', 'start') + word(40, 184, 'curb')),
        answer: {
          kind: 'number', accept: [15], tolerance: 0, unit: 'm²', verify: () => 3 * 5,
          feedback: {
            7.5: S`That is a triangle with this base and height. The parallelogram is twice as large.`,
            17: S`That is the perimeter, the length around the shape.`,
            16.5: S`You multiplied by the slanted side. The height is measured at a right angle to the base.`
          }
        },
        reveal: S`Area is base times height, $3 \cdot 5 = 15$ m². The slanted side says how far the space leans, and leaning keeps the area.`
      },
      {
        type: 'check', id: 'net',
        title: 'Unfold a box',
        body: S`Flatten the cube to see all of its surface at once.`,
        figure: { widget: 'lab.solids-explorer', params: { solid: 'cube', edge: 2 }, controls: ['unfold'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'net' }, prompt: 'Unfold the cube until every face lies flat.' },
        reveal: S`Six squares of side $2$: the surface area is $6 \cdot 4 = 24$. Surface area is the area of the flat pattern.`
      },
      {
        type: 'check', id: 'box-surface',
        title: 'Wrap a parcel',
        body: S`A closed parcel has edges of length $20$ cm, $30$ cm, and $40$ cm. You cover every face with paper, with no overlap.`,
        question: S`How much paper do you need, in square centimeters?`,
        answer: {
          kind: 'number', accept: [5200], tolerance: 0, unit: 'cm²', verify: () => 2 * (20 * 30 + 20 * 40 + 30 * 40),
          feedback: {
            24000: S`That is the volume. The paper covers the area of all six faces.`,
            2600: S`That counts three faces. Each of them has a twin on the opposite side.`
          }
        },
        reveal: S`The faces come in pairs: $2(20 \cdot 30 + 20 \cdot 40 + 30 \cdot 40) = 5200$ cm². Real wrapping takes more, because the paper overlaps.`
      },
      {
        type: 'discover', id: 'cube',
        title: 'Stack unit cubes',
        body: S`Grow the edge of the cube until it holds $27$ small cubes.`,
        figure: { widget: 'geometry.scale-solid', params: { k: 2 }, controls: ['k'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'volume-27' }, prompt: 'Make a cube of 27 unit cubes.' },
        reveal: S`Edge $3$ gives $3^3 = 27$ small cubes. The surface is $3^2 = 9$ times the surface of one small cube. Scaling every length by $k$ multiplies area by $k^2$ and volume by $k^3$.`
      },
      {
        type: 'discover', id: 'slices',
        title: 'Cut two solids',
        body: S`Half a ball stands beside a cylinder with a cone cut out. Drag the yellow knob to the floor and read the slice area. Then raise it until that area halves.`,
        figure: { widget: 'lab.cavalieri', params: { h: 1 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: 'Raise the plane until each slice has half the base area.' },
        reveal: S`At every height the disc and the ring have the same area, even though their shapes differ.`
      },
      {
        type: 'define', id: 'cavalieri',
        title: 'Cavalieri principle',
        term: 'Cavalieri principle',
        statement: S`Two solids that stand between the same two parallel planes and have equal slice areas at every height have equal volumes.`,
        hypotheses: ['Both solids fit between the same two planes.', 'Slices are cut parallel to those planes.', 'The slice areas match at every height between the planes.']
      },
      {
        type: 'derive', id: 'sphere',
        title: 'Volume of a ball',
        body: S`Compare half a ball of radius $R$ with a cylinder of radius $R$ and height $R$, minus a cone. The yellow knob moves the cut to height $h$ above the base.`,
        figure: { widget: 'lab.cavalieri', params: { h: 1.5 }, controls: [], readout: false },
        steps: [
          { text: S`The half ball and the hollowed cylinder have equal slices.`, why: S`Both slices have area $\pi (R^2 - h^2)$.` },
          { ask: 'What is the volume of the hollowed cylinder?', tex: S`V_{\text{half}} = \pi R^3 - \tfrac13 \pi R^3`, why: S`Cylinder minus cone. A cone holds one third of the cylinder with the same base and height.` },
          { tex: S`V_{\text{ball}} = \tfrac43 \pi R^3`, why: S`Double $\tfrac23 \pi R^3$.` }
        ]
      },
      {
        type: 'counterexample', id: 'cone',
        title: 'Only the base matches',
        claim: S`Solids with the same base and height have the same volume.`,
        body: S`A cylinder and a cone share a base of area $12$ and a height of $5$.`,
        question: 'By how many cubic units does the cylinder exceed the cone?',
        answer: {
          kind: 'number', accept: [40], tolerance: 0, unit: 'cubic units', verify: () => 12 * 5 - (12 * 5) / 3,
          feedback: {
            20: S`$20$ is the cone itself. Take it from the cylinder, $12 \cdot 5$.`,
            60: S`$60$ is the cylinder. Now subtract the cone.`,
            3: S`The cylinder holds $3$ cones. The question asks for the difference of the volumes.`,
            30: S`A cone is a third of the cylinder, not half.`
          }
        },
        reveal: S`Cylinder $12 \cdot 5 = 60$, cone $\tfrac13 \cdot 60 = 20$.`,
        drops: S`The slices must match at every height. The cone slices shrink toward the tip.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push it to the edge',
        tests: [
          { name: 'Units', result: S`Areas come in m$^2$, volumes in m$^3$. $1$ m$^3$ holds $1000$ liters.` },
          { name: 'A leaning cylinder', result: S`A slanted cylinder keeps volume $Bh$, with $h$ measured upright.` },
          { name: 'Flat solid', result: S`At $h = 0$ every formula with a factor $h$ gives zero, as a flat shape should.` }
        ]
      },
      {
        type: 'check', id: 'paper-stack',
        title: 'Measure a crooked stack',
        body: S`A stack of printer paper has slid over, so it leans. Each sheet is $21$ cm by $29.7$ cm. The top sheet lies $5$ cm above the table, and the leaning edge is $6$ cm long.`,
        question: 'What volume does the paper fill, in cubic centimeters, to the nearest ten?',
        answer: {
          kind: 'number', accept: [3120], tolerance: 5, unit: 'cm³',
          verify: () => { let total = 0; for (let sheet = 0; sheet < 500; sheet++) total += 21 * 29.7 * 0.01; return total; },
          feedback: {
            3740: S`That multiplies by the leaning edge. The height is measured straight up from the table.`,
            624: S`That is the area of one sheet. Multiply it by the height of the stack.`,
            1560: S`That halves the result. A leaning stack still has a full sheet at every height.`
          }
        },
        hint: S`Compare it with a straight stack of the same sheets, slice by slice.`,
        reveal: S`At every height the slice is one whole sheet, $21 \cdot 29.7 = 623.7$ cm². A straight stack has the same slices, so both fill $623.7 \cdot 5 \approx 3120$ cm³. This is the Cavalieri principle at work.`
      },
      {
        type: 'check', id: 'clay',
        title: 'Reshape the clay',
        body: S`One clay ball of radius $3$ cm is split into equal small balls of radius $1$ cm, with no waste.`,
        question: 'How many small balls do you get?',
        answer: { kind: 'estimate', min: 0, max: 60, step: 1, value: 27, tolerance: 2, unit: 'balls', verify: () => (3 / 1) ** 3 },
        reveal: S`Volumes scale with the cube of the radius: $3^3 = 27$. Their total surface is three times that of the big ball.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find areas from a base and the upright height.',
          'Compare two solids slice by slice.',
          S`Scale a shape by $k$ and expect area by $k^2$ and volume by $k^3$.`
        ]
      }
    ]
  });

  register('coordinate-geometry', {
    objective: S`Turn distance, midpoint and circle questions into arithmetic on coordinates.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'place',
        title: 'Reach the edge of range',
        body: S`A phone mast at $C$ reaches $5$ km in every direction, and one unit on this map is $1$ km. Drag your phone $P$ to the edge of its range, $5$ units from $C$. Choose a spot that is neither level with $C$ nor straight above or below it.`,
        figure: { widget: 'geometry.distance-circle', params: { circle: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'five' }, prompt: S`Place $P$ at distance $5$ from $C$, with a step across and a step up or down.` },
        reveal: S`You made a right triangle: the steps across and up are its legs, and the distance is the hypotenuse.`
      },
      {
        type: 'predict', id: 'every-spot',
        title: 'Every such point',
        body: S`The phone $P$ is $5$ units from the mast $C$. Suppose $P$ keeps that distance and goes everywhere it can.`,
        question: 'What shape do all those points form?',
        figure: { widget: 'geometry.distance-circle', params: { circle: false, h: 0, k: 0, x: 3, y: 4, r: 5 }, controls: [], readout: false },
        then: { set: { circle: true, hold: true }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'A circle', correct: true, feedback: S`All points at one distance from a center make a circle.` },
            { text: 'A square', feedback: S`Corners of a square are farther from its center than its sides are.` },
            { text: 'Two straight lines', feedback: S`Along a line, the distance to $C$ keeps changing.` }
          ]
        },
        reveal: S`A circle is the set of points at one distance, the radius, from a center. Here it is the edge of the area that the mast covers.`
      },
      {
        type: 'idea', id: 'distance',
        title: 'Pythagoras on a grid',
        body: S`<p>Between $(x_1, y_1)$ and $(x_2, y_2)$, the legs are the differences $x_2 - x_1$ and $y_2 - y_1$. So</p><p>$$d = \sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}.$$</p><p>Squaring removes the signs, so the order of the points does not matter.</p>`,
        figure: { widget: 'geometry.distance-circle', params: { circle: false, h: -1, k: -1, x: 3, y: 2 }, controls: [], readout: false }
      },
      {
        type: 'check', id: 'measure',
        title: 'Measure without a ruler',
        question: S`How far apart are $(1, -2)$ and $(7, 6)$?`,
        answer: {
          kind: 'number', accept: [10], tolerance: 0, verify: () => Math.hypot(7 - 1, 6 - -2),
          feedback: {
            14: S`That adds the legs, $6 + 8$. The straight line is shorter: add squares, then take the root.`,
            100: S`That is $d^2$. Take the square root.`,
            7.21: S`Check the second leg: $6 - (-2) = 8$.`
          }
        },
        hint: 'Find the two legs first.',
        reveal: S`The legs are $6$ and $8$, so $d = \sqrt{36 + 64} = 10$.`
      },
      {
        type: 'derive', id: 'equation',
        title: 'Write the circle',
        body: S`In the figure, the center is $C = (h, k)$, the radius is $r$, and $P = (x, y)$ is a point on the circle.`,
        figure: { widget: 'geometry.distance-circle', params: { circle: true, hold: true, h: 1, k: -1, x: 3.5, y: 2, r: 4 }, controls: [], readout: false },
        steps: [
          { text: S`The distance from $(x, y)$ to $(h, k)$ is $r$.`, why: S`That is what being on the circle means.` },
          { ask: 'Put that in the distance formula.', tex: S`\sqrt{(x-h)^2 + (y-k)^2} = r`, why: S`The distance formula.` },
          { tex: S`(x-h)^2 + (y-k)^2 = r^2`, why: S`Neither side is negative, so squaring loses nothing.` }
        ]
      },
      {
        type: 'check', id: 'build',
        title: 'Build from an equation',
        body: S`Drag the center and set the radius.`,
        figure: { widget: 'geometry.distance-circle', params: {}, controls: ['r'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'equation' }, prompt: S`Build $(x-1)^2 + (y+2)^2 = 9$.` },
        hint: S`Ask which $x$ and $y$ make each bracket zero.`,
        reveal: S`The center is $(1, -2)$ and the radius is $3$, since $r^2 = 9$. The signs inside the brackets are opposite to the coordinates.`
      },
      {
        type: 'define', id: 'circle-eq',
        title: 'Equation of a circle',
        term: 'Circle in the plane',
        statement: S`The circle with center $(h, k)$ and radius $r$ is the set of all points $(x, y)$ with $(x-h)^2 + (y-k)^2 = r^2$.`,
        hypotheses: [S`$r > 0$.`, 'The axes are perpendicular and use the same unit of length.']
      },
      {
        type: 'check', id: 'midpoint',
        title: 'Find the middle',
        body: S`A trail runs straight from $(-3, 4)$ to $(9, -2)$. Its midpoint lies halfway in both coordinates.`,
        question: 'Complete its midpoint.',
        answer: {
          kind: 'slots',
          template: S`$M = ({0},\ {1})$`,
          tiles: ['3', '6', '1', '-1'],
          solution: ['3', '1'],
          feedback: {
            '0:6': S`$6$ is half of the difference of the $x$ values. Average the two: $(-3 + 9)/2$.`,
            '1:3': S`$3$ is half of the difference of the $y$ values. Average the two: $(4 + (-2))/2$.`,
            '1:-1': S`Keep the signs: $(4 + (-2))/2$ is positive.`
          }
        },
        hint: 'The number halfway between two numbers is their average.',
        reveal: S`Average each coordinate: $\left(\tfrac{-3+9}{2}, \tfrac{4-2}{2}\right) = (3, 1)$.`
      },
      {
        type: 'check', id: 'two-thirds',
        title: 'Stop part of the way',
        body: S`$M$ moves from $A(-3, -1)$ to $B(3, 2)$. The fraction $t$ says how much of the way it has gone.`,
        figure: { widget: 'geometry.midpoint', params: { ax: -3, ay: -1, bx: 3, by: 2, t: 0.25 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'two-to-one' }, prompt: 'Make AM twice as long as MB.' },
        hint: S`Cut the segment into three equal parts. $AM$ takes two of them.`,
        reveal: S`Two parts of three means $t = \tfrac23$. Each coordinate goes two thirds of its own change: $M = (-3 + 4,\ -1 + 2) = (1, 1)$. The midpoint is the case $t = \tfrac12$.`
      },
      {
        type: 'counterexample', id: 'slopes',
        title: 'Perpendicular lines',
        claim: S`Two perpendicular lines always have slopes whose product is $-1$.`,
        body: S`Slopes $2$ and $-\tfrac12$ belong to perpendicular lines, and $2 \cdot (-\tfrac12) = -1$. Now look at the two coordinate axes. They also meet at $90^\circ$.`,
        question: 'Why does the claim fail for the axes?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'The vertical line has no slope', correct: true, feedback: S`Its run is zero, so rise over run is undefined.` },
            { text: 'Their product is 0', feedback: S`The $x$-axis has slope $0$, but the other slope does not exist, so there is no product.` },
            { text: 'They are not perpendicular', feedback: S`The axes cross at a right angle.` }
          ]
        },
        reveal: S`The rule holds when neither line is vertical. A quarter turn swaps rise and run and flips one sign, so slope $m$ becomes $-1/m$.`,
        drops: S`Both lines must have a slope. A horizontal and a vertical line are perpendicular without it.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push it to the edge',
        tests: [
          { name: 'Same point', result: S`Identical points give $d = 0$.` },
          { name: 'Level points', result: S`When $y_1 = y_2$, the formula gives $|x_2 - x_1|$.` },
          { name: 'Unequal units', result: S`If the axes use different units, the formula is not a length.` }
        ]
      },
      {
        type: 'check', id: 'shortcut',
        title: 'Take the diagonal',
        body: S`A town lies $12$ km east and $5$ km north. Roads run only east and north, but a new path goes straight.`,
        question: 'About how many kilometers does the path save?',
        answer: { kind: 'estimate', min: 0, max: 12, step: 0.5, value: 4, tolerance: 0.5, unit: 'km', verify: () => (12 + 5) - Math.hypot(12, 5) },
        reveal: S`The roads cover $17$ km and the path $\sqrt{144 + 25} = 13$ km, saving $4$ km.`
      },
      {
        type: 'check', id: 'three-masts',
        title: 'Locate a phone',
        body: S`Three masts stand at $(0, 0)$, $(8, 0)$, and $(4, 8)$ on a map with units of $1$ km. A phone is exactly $5$ km from each of them.`,
        question: 'Where is the phone?',
        figure: scene('Three masts at (0, 0), (8, 0), and (4, 8), each with a circle of radius 5 around it. The three circles pass through one common point, which is marked with a question mark.', 192,
          '<circle cx="120" cy="136" r="50" stroke="var(--cobalt)"/><circle cx="200" cy="136" r="50" stroke="var(--marigold)"/><circle cx="160" cy="56" r="50" stroke="var(--teal)"/>'
          + spot(120, 136) + spot(200, 136) + spot(160, 56) + '<circle cx="160" cy="106" r="6.5" fill="var(--persimmon)"/>'
          + word(110, 157, '(0, 0)') + word(210, 157, '(8, 0)') + word(160, 45, '(4, 8)') + word(160, 131, '?')),
        answer: {
          kind: 'slots',
          template: S`$P = ({0},\ {1})$`,
          tiles: ['4', '3', '-3', '5'],
          solution: ['4', '3'],
          feedback: {
            '0:3': S`The phone is equally far from $(0, 0)$ and $(8, 0)$, so its first coordinate lies halfway between $0$ and $8$.`,
            '0:5': S`$5$ is the distance. The first coordinate lies halfway between $0$ and $8$.`,
            '1:-3': S`$(4, -3)$ is $5$ km from the first two masts, but $11$ km from the third.`,
            '1:5': S`$(4, 5)$ is $\sqrt{41} \approx 6.4$ km from the first mast. Solve $4^2 + y^2 = 5^2$.`
          }
        },
        hint: S`Every point equally far from the first two masts has the same first coordinate.`,
        reveal: S`The first two masts give $x = 4$, and $4^2 + y^2 = 5^2$ leaves $y = 3$ or $y = -3$. The third mast decides: only $(4, 3)$ is $5$ km from $(4, 8)$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find a distance by squaring the differences, adding, and taking a root.',
          'Read a circle equation for its center and radius.',
          'Find a midpoint by averaging coordinates.'
        ]
      }
    ]
  });

  register('transformations-symmetry', {
    objective: S`Describe how shapes move, turn, flip and grow, and which moves leave a figure unchanged.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'match',
        title: 'Lay the last tile',
        body: S`One tile is missing from a wooden floor, and the dashed outline shows the gap. The tile looks the same on both sides. Drag it, turn it with its knob, and flip it over if you need to.`,
        figure: { widget: 'geometry.rigid-motions', params: { x: -2.5, y: -1.25 }, controls: ['flip'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'matched' }, prompt: 'Cover the dashed target with the tile.' },
        reveal: S`Sliding, turning and flipping moved the tile without stretching it. Lengths and angles stayed the same.`
      },
      {
        type: 'predict', id: 'two-mirrors',
        title: 'Reflect twice',
        body: S`Two mirrors meet at $35^\circ$. Reflect the tile in one, then in the other.`,
        question: 'What single move gives the same result?',
        figure: { widget: 'geometry.rigid-motions', params: { mode: 'mirrors', phi: 35 }, controls: [], readout: false },
        then: { set: { pass: 2 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'A turn of $70^\\circ$', correct: true, feedback: S`Twice the angle between the mirrors, about their meeting point.` },
            { text: 'A turn of $35^\\circ$', feedback: S`$35^\circ$ is the angle between the mirrors. The tile turns by twice that.` },
            { text: 'Another reflection', feedback: S`One reflection turns the tile over. The second turns it back, so the result is a turn.` }
          ]
        },
        reveal: S`Two reflections across crossing mirrors make a rotation by twice the angle between them.`
      },
      {
        type: 'idea', id: 'rigid',
        title: 'Rigid motions',
        body: S`<p>A <strong>rigid motion</strong> keeps every distance. Translations slide, rotations turn, reflections flip.</p><p>Two figures are congruent exactly when some rigid motion carries one onto the other.</p>`
      },
      {
        type: 'check', id: 'quarter',
        title: 'Make a quarter turn',
        body: S`Drag a mirror to change the angle, then reflect twice.`,
        figure: { widget: 'geometry.rigid-motions', params: { mode: 'mirrors', phi: 35 }, controls: ['reflect'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'quarter-turn' }, prompt: 'Set the mirrors so two reflections turn the tile 90 degrees.' },
        hint: S`The turn is twice the angle between the mirrors.`,
        reveal: S`Mirrors at $45^\circ$ give a turn of $90^\circ$.`
      },
      {
        type: 'check', id: 'two-flips',
        title: 'Reflect twice',
        body: S`A tile with the letter F is reflected in one mirror, and then in a second mirror that crosses the first.`,
        question: S`How does the F end up?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`Turned, but not reversed`, correct: true },
            { text: S`Reversed, as in a mirror`, feedback: S`One reflection reverses it. The second reflection reverses it back.` },
            { text: S`Exactly where it started`, feedback: S`The mirrors cross at an angle, so the F ends up turned by twice that angle.` }
          ]
        },
        reveal: S`Each reflection swaps left and right. Two swaps cancel, and what remains is a turn by twice the angle between the mirrors.`
      },
      {
        type: 'discover', id: 'symmetry',
        title: 'Leave it looking the same',
        body: S`Use the two buttons to find every position where the square looks unchanged.`,
        figure: { widget: 'geometry.symmetry', params: { n: 4 }, controls: ['turn-step', 'flip-button'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'all' }, prompt: 'Find all the positions that fit.' },
        reveal: S`There are $8$: four turns, counting the turn by $0^\circ$, and four flips. These moves are the <strong>symmetries</strong> of the square.`
      },
      {
        type: 'define', id: 'sym-def',
        title: 'Symmetry',
        term: 'Symmetry of a figure',
        symbol: S`$T(F) = F$`,
        statement: S`A symmetry of a figure $F$ is a rigid motion that maps $F$ onto itself. Doing one symmetry after another gives a symmetry again.`,
        hypotheses: ['The motion keeps all distances.', 'The figure ends exactly where it began, though points may swap places.']
      },
      {
        type: 'discover', id: 'grow',
        title: 'Grow from a center',
        body: S`Zooming in on a building plan scales it from one fixed point. Scale the house from the fixed center.`,
        figure: { widget: 'geometry.dilation', params: { k: 1.5 }, controls: ['k'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'double' }, prompt: 'Make every length twice as long.' },
        reveal: S`A <strong>dilation</strong> with factor $2$ doubles every length and multiplies area by $4$, while the angles stay. It changes size, so it is not rigid. It produces similar figures.`
      },
      {
        type: 'check', id: 'rotate-rule',
        title: 'Turn a point',
        body: S`Rotate the point $(x, y)$ by $90^\circ$ counterclockwise about the origin.`,
        question: 'Complete the rule.',
        answer: {
          kind: 'slots',
          template: S`$(x, y) \to ({0},\ {1})$`,
          tiles: [S`$y$`, S`$x$`, S`$-y$`, S`$-x$`],
          solution: [S`$-y$`, S`$x$`],
          feedback: {
            '0:$y$': S`Test $(1, 0)$: it must go to $(0, 1)$, and $(0, 1)$ must go to $(-1, 0)$.`,
            '0:$x$': S`Test $(0, 1)$: it must go to $(-1, 0)$, so the new first coordinate comes from $y$.`,
            '0:$-x$': S`Test $(0, 1)$: it must go to $(-1, 0)$, so the new first coordinate comes from $y$.`,
            '1:$-x$': S`Test $(1, 0)$: a second coordinate of $-x$ sends it down. It should move up.`
          }
        },
        hint: S`Where does $(1, 0)$ go? Where does $(0, 1)$ go?`,
        reveal: S`$(1, 0)$ goes to $(0, 1)$ and $(0, 1)$ to $(-1, 0)$, so $(x, y) \to (-y, x)$.`
      },
      {
        type: 'counterexample', id: 'area-only',
        title: 'Same area is not enough',
        claim: S`A move that keeps every area is a rigid motion.`,
        body: S`Slide the top of this shape sideways. This move is called a <strong>shear</strong>. Read the area and perimeter.`,
        figure: { widget: 'geometry.shear-area', params: { base: 4, height: 3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'lean' }, prompt: 'Slide the top at least 3 units sideways.' },
        reveal: S`The area stays $12$ while the outline grows longer, so some distances changed.`,
        drops: S`A rigid motion must keep every distance. Keeping areas is a weaker demand.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push it to the edge',
        tests: [
          { name: 'Factor one', result: S`A dilation with $k = 1$ changes nothing.` },
          { name: 'Factor zero', result: S`$k = 0$ would squash everything to one point, so it is excluded.` },
          { name: 'Full turn', result: S`A rotation by $360^\circ$ equals doing nothing.` }
        ]
      },
      {
        type: 'check', id: 'kaleidoscope',
        title: 'Inside a kaleidoscope',
        body: S`Two mirrors in a kaleidoscope meet at $60^\circ$. The space between them is one wedge. Reflecting back and forth fills a circle with copies of that wedge.`,
        question: 'How many wedges fill the circle, counting the real one?',
        answer: {
          kind: 'number', accept: [6], tolerance: 0, verify: () => 360 / 60,
          feedback: {
            3: S`Three turns of $120^\circ$ give rotations only. The reflected wedges count too.`,
            2: S`Those are only the first two reflections. Keep reflecting until the circle closes.`,
            5: S`That leaves out the real wedge. Count it.`
          }
        },
        hint: S`Each wedge spans $60^\circ$.`,
        reveal: S`$360 / 60 = 6$ wedges: three turned copies and three mirrored ones.`
      },
      {
        type: 'check', id: 'glazed-tile',
        title: 'Order the right tile',
        body: S`A bathroom tile has the shape of the letter F. Only one side is glazed, so it cannot be flipped over. One gap in the floor is the mirror image of the tile.`,
        question: 'Can you fit the tile into that gap?',
        figure: scene('On the left, a tile in the shape of the letter F. On the right, a dashed gap in the shape of the same letter seen in a mirror.', 150,
          '<path d="M66 16H122V36H88V54H110V74H88V116H66Z" fill="var(--cobalt)"/>' + shape('M254 16H198V36H232V54H210V74H232V116H254Z', 'marigold') + path('M254 16H198V36H232V54H210V74H232V116H254Z', 'fig-ink', 'stroke-dasharray="6 6"')
          + word(94, 140, 'tile') + word(226, 140, 'gap')),
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, the gap needs a mirrored tile', correct: true, feedback: S`Slides and turns never reverse a shape.` },
            { text: 'Yes, after a half turn', feedback: S`A half turn puts the F upside down. It still reads as an F when you turn your head, so it is not reversed.` },
            { text: 'Yes, after enough slides and turns', feedback: S`Any chain of slides and turns gives one slide or one turn. None of them reverses the F.` }
          ]
        },
        hint: 'Which rigid motion turns a shape into its mirror image?',
        reveal: S`Only a reflection reverses a shape, and here that would mean flipping the tile over. A square tile avoids the problem: it has a mirror line, so it equals its own mirror image.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Name a slide, turn or flip, and combine two of them.',
          'Count the symmetries of a regular shape.',
          'Tell a rigid motion from a dilation or a shear.'
        ]
      }
    ]
  });
})();
