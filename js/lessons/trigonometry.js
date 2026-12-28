/* Card lessons for the module "trigonometry". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('trigonometry', topicId, spec);
  const DEG = Math.PI / 180;

  /* Still drawings for scenes that no widget shows. The theme colors keep them readable on light and dark. */
  const scene = (label, height, inner) => ({
    html: `<svg viewBox="0 0 320 ${height}" role="img" aria-label="${label}" style="display:block;width:100%;max-width:440px;height:auto;margin:0 auto" fill="none" stroke="var(--fig-ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" font-size="15" font-weight="600">${inner}</svg>`
  });
  const word = (x, y, text, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="var(--fig-ink)" stroke="none">${text}</text>`;
  const spot = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--fig-ink)" stroke="none"/>`;
  const path = (d, color = 'fig-ink', more = '') => `<path d="${d}" stroke="var(--${color})" ${more}/>`;
  const shape = (d, color) => `<path d="${d}" fill="var(--${color}-soft)" stroke="none"/>`;
  const arrow = (x1, y1, x2, y2, color, more = '') => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const tip = d => `${(x2 - 11 * Math.cos(a + d)).toFixed(1)} ${(y2 - 11 * Math.sin(a + d)).toFixed(1)}`;
    return path(`M${x1} ${y1}L${x2} ${y2}`, color, `stroke-width="4" ${more}`) + path(`M${tip(0.5)}L${x2} ${y2}L${tip(-0.5)}`, color, 'stroke-width="4"');
  };

  /* The water in the harbor card: 6 m deep at the height 80, 20 units to a meter, 12 hours from left to right. */
  const tide = 'M' + Array.from({ length: 49 }, (_, i) => `${(40 + 260 * i / 48).toFixed(1)} ${(80 - 50 * Math.sin(2 * Math.PI * i / 48)).toFixed(1)}`).join('L');

  register('right-triangle-ratios', {
    objective: 'Explain why sine, cosine, and tangent depend only on an angle, and use them to find lengths.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'grow',
        title: 'Make a bigger roof',
        body: S`The triangle is half of a garage roof, measured in meters. The slanted side is the <strong>rafter</strong>, the beam that carries the roof. Now plan a barn with the same $35^\circ$ roof angle. Drag the right end of the base outward until the rafter is at least $8$ m long. Watch the three divisions under the picture.`,
        figure: { widget: 'trig.right-triangle', params: { angle: 35, hyp: 4, words: 'plain', showGauges: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'grow' }, prompt: 'Grow the roof until the slanted side is at least 8.' },
        reveal: S`Every side grew, and every ratio stayed put. The barn roof is a scaled copy of the garage roof, so the scale factor cancels when you divide one side by another.`
      },
      {
        type: 'predict', id: 'double-angle',
        title: 'Double the angle',
        body: S`At $30^\circ$ the upright side is exactly half the slanted side.`,
        question: S`At $60^\circ$, what fraction of the slanted side will the upright side be?`,
        figure: { widget: 'trig.right-triangle', params: { angle: 30, hyp: 6, words: 'plain', showGauges: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'About 0.87', correct: true, feedback: S`The upright side grows, but it does not double. The ratio moves from $0.50$ to about $0.87$.` },
            { text: 'Exactly 1', feedback: S`A ratio of $1$ would make the upright side as long as the slanted side. The figure shows it stays shorter.` },
            { text: 'Still 0.50', feedback: S`Resizing keeps the ratio. Changing the angle changes the shape, and the ratio changes with it.` }
          ]
        },
        then: { set: { angle: 60 }, animate: 'glide' },
        reveal: S`Now the upright side is $5.2$ and the slanted side is $6.0$, and $5.2 \div 6.0 \approx 0.87$. Size does not change the ratio. The angle does, and not in proportion.`
      },
      {
        type: 'idea', id: 'names',
        title: 'Name the sides',
        body: S`<p>The side facing the right angle is the <strong>hypotenuse</strong>. Call the marked angle $\theta$. The leg facing it is <strong>opposite</strong>, and the leg beside it is <strong>adjacent</strong>.</p><p>$$\sin\theta = \frac{\text{opp}}{\text{hyp}}, \quad \cos\theta = \frac{\text{adj}}{\text{hyp}}, \quad \tan\theta = \frac{\text{opp}}{\text{adj}}$$</p><p>Two right triangles with the same $\theta$ are similar, so each ratio belongs to the angle alone.</p>`,
        figure: { widget: 'trig.right-triangle', params: { angle: 40, hyp: 6 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'zip-line',
        title: 'Pick the ratio',
        body: S`A straight zip line is $80$ m long. It runs downhill at $12^\circ$ below the horizontal.`,
        question: S`Build the height $d$ that a rider loses.`,
        figure: scene('A right triangle. The zip line, 80 meters long, starts at the top left and runs down at 12 degrees below a level line. The height d drops from the level line to the lower end of the zip line.', 104,
          shape('M24 34H296V92Z', 'cobalt') + path('M24 34H296', 'fig-axis', 'stroke-dasharray="6 6"') + path('M24 34L296 92', 'fig-ink', 'stroke-width="4"') + path('M296 34V92', 'persimmon', 'stroke-width="5"')
          + path('M284 34V46H296M84 34A60 60 0 0 1 82.7 46.5', 'fig-ink', 'stroke-width="2"') + spot(24, 34) + spot(296, 92)
          + word(160, 24, 'level') + word(116, 50, '12°') + word(150, 84, '80 m') + word(306, 69, 'd', 'start')),
        answer: {
          kind: 'slots',
          template: S`$d = {0} \cdot {1}$`,
          tiles: ['80', S`\sin 12^\circ`, S`\cos 12^\circ`, S`\tan 12^\circ`],
          solution: ['80', S`\sin 12^\circ`],
          also: [[S`\sin 12^\circ`, '80']],
          feedback: {
            [S`1:\cos 12^\circ`]: S`Cosine gives the adjacent leg, which is the horizontal distance. The height lost faces the $12^\circ$ angle.`,
            [S`1:\tan 12^\circ`]: S`Tangent compares the two legs. The $80$ m cable is the hypotenuse, not a leg.`
          }
        },
        hint: 'Which side is the cable? Which side faces the angle?',
        reveal: S`The cable is the hypotenuse and the drop is opposite the angle, so $d = 80 \sin 12^\circ \approx 16.6$ m.`
      },
      {
        type: 'check', id: 'three-four-five',
        title: 'Aim for 3, 4, 5',
        body: S`Drag the top corner. It changes the angle and the size together.`,
        figure: { widget: 'trig.right-triangle', params: { angle: 25, hyp: 6 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'three-four-five' }, prompt: 'Make the upright leg 3.0 and the base 4.0.' },
        hint: 'The slanted side must be 5. Then turn it to about 37 degrees.',
        reveal: S`The angle is about $37^\circ$, with $\sin\theta = 0.6$, $\cos\theta = 0.8$, $\tan\theta = 0.75$. Reading an angle back from a ratio is what the $\arcsin$ and $\arctan$ keys do.`
      },
      {
        type: 'define', id: 'definition',
        title: 'The three ratios',
        term: 'Sine, cosine, tangent of an acute angle',
        symbol: S`$\sin\theta,\ \cos\theta,\ \tan\theta$`,
        statement: S`In a right triangle with acute angle $\theta$, $\sin\theta = \text{opp}/\text{hyp}$, $\cos\theta = \text{adj}/\text{hyp}$, and $\tan\theta = \text{opp}/\text{adj}$.`,
        hypotheses: ['The triangle has a right angle.', S`$\theta$ is one of the two acute angles.`, S`"Opposite" and "adjacent" are read from $\theta$.`]
      },
      {
        type: 'counterexample', id: 'no-right-angle',
        title: 'Lose the right angle',
        claim: S`In any triangle, take the side facing an acute angle and divide by the longer side next to it. The result is that angle's sine.`,
        question: 'Which triangle shows that this is false?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Equilateral, all sides 2', correct: true, feedback: S`Every such ratio is $2 \div 2 = 1$, but $\sin 60^\circ \approx 0.87$.` },
            { text: 'Sides 3, 4, 5, angle facing 3', feedback: S`This triangle has a right angle. The longer side next to the angle is the hypotenuse, and $3 \div 5$ is indeed the sine.` },
            { text: S`Angles $30^\circ, 60^\circ, 90^\circ$`, feedback: S`This triangle has a right angle. The longer side next to either acute angle is the hypotenuse, so the claim holds here.` }
          ]
        },
        hint: 'Look for a triangle without a right angle.',
        reveal: S`The equilateral triangle has no right angle, so none of its sides is a hypotenuse.`,
        drops: S`The right angle makes all triangles with the same $\theta$ similar. Without it, the angle no longer fixes the shape.`
      },
      {
        type: 'derive', id: 'exact',
        title: 'Cut a triangle',
        body: S`Get exact values from an equilateral triangle with side $2$.`,
        figure: scene('An equilateral triangle with all sides 2. A dashed line from the top corner to the middle of the bottom side cuts it into two halves, and the right half is shaded.', 172,
          shape('M160 18V148H235Z', 'cobalt') + path('M85 148H235L160 18Z') + path('M160 18V148', 'fig-ink', 'stroke-dasharray="6 6"') + path('M160 136H172V148', 'fig-ink', 'stroke-width="2"')
          + word(111, 80, '2') + word(209, 80, '2') + word(160, 168, '2')),
        steps: [
          { text: S`Cut it down its axis into two halves.`, why: S`Each half has angles $30^\circ$, $60^\circ$, and $90^\circ$.` },
          { ask: 'How long are the hypotenuse and the short leg?', text: S`The hypotenuse is $2$ and the short leg is $1$.`, why: 'The cut halves the bottom side.' },
          { ask: 'How long is the other leg?', tex: S`\sqrt{2^2 - 1^2} = \sqrt{3}`, why: 'The Pythagorean theorem.' },
          { tex: S`\sin 30^\circ = \tfrac{1}{2}, \quad \sin 60^\circ = \tfrac{\sqrt{3}}{2}`, why: S`The short leg faces $30^\circ$. The long leg faces $60^\circ$.` }
        ]
      },
      {
        type: 'check', id: 'crater',
        title: 'Measure a crater',
        body: S`On the Moon, the Sun stands $28^\circ$ above a flat crater floor. A vertical rim wall casts a shadow $1.5$ km long.`,
        question: 'How tall is the wall, in km, to 2 decimal places?',
        figure: scene('A right triangle. The upright wall has height h. Its shadow lies flat and is 1.5 kilometers long. A Sun ray passes the top of the wall and meets the end of the shadow at 28 degrees.', 176,
          shape('M60 33V150H280Z', 'marigold') + path('M30 17L280 150', 'marigold', 'stroke-width="3"') + path('M14 150H306', 'fig-axis') + path('M60 150H280', 'cobalt', 'stroke-width="5"') + path('M60 33V150', 'persimmon', 'stroke-width="6"')
          + path('M60 138H72V150M236 150A44 44 0 0 1 241.2 129.3', 'fig-ink', 'stroke-width="2"') + '<circle cx="30" cy="17" r="9" fill="var(--marigold)" stroke="none"/>'
          + word(46, 98, 'h') + word(212, 143, '28°') + word(170, 170, 'shadow 1.5 km')),
        answer: {
          kind: 'number', accept: [0.8], tolerance: 0.005, unit: 'km',
          verify: () => 1.5 * Math.tan(28 * DEG),
          feedback: {
            '0.7': S`That is $1.5 \sin 28^\circ$, which treats the shadow as the slanted ray. The shadow lies flat, so it is a leg.`,
            '2.82': S`The ratio is upside down. $\tan 28^\circ$ is height over shadow, so multiply.`,
            '1.32': S`Cosine does not link the two legs. The wall and the shadow are both legs.`
          }
        },
        hint: 'Both lengths you care about are legs.',
        reveal: S`$h = 1.5 \tan 28^\circ \approx 0.80$ km. Astronomers have estimated lunar heights from shadow lengths this way.`
      },
      {
        type: 'check', id: 'rafter',
        title: 'Cut the rafter',
        body: S`Back to the barn with the $35^\circ$ roof. The <strong>ridge</strong> is the top edge of the roof. From the wall to the point below the ridge, the flat distance is $5$ m.`,
        question: S`How long is the rafter $L$ from the wall to the ridge, in meters, to 1 decimal place?`,
        figure: scene('Half of a barn roof as a right triangle. The rafter L rises at 35 degrees from the top of the wall to the ridge. The flat distance from the wall to the point below the ridge is 5 meters. The other half of the roof is dashed.', 176,
          shape('M50 144H230V18Z', 'cobalt') + path('M230 18L306 71.2', 'fig-axis', 'stroke-dasharray="6 6"') + path('M50 146V174', 'fig-axis', 'stroke-width="6"') + path('M230 144V18', 'persimmon', 'stroke-width="4"') + path('M50 144H230', 'cobalt', 'stroke-width="5"')
          + path('M50 144L230 18', 'fig-ink', 'stroke-width="5"') + path('M218 144V132H230M90 144A40 40 0 0 0 82.8 121.1', 'fig-ink', 'stroke-width="2"')
          + word(108, 137, '35°') + word(130, 72, 'L') + word(140, 166, '5 m') + word(242, 16, 'ridge', 'start') + word(40, 168, 'wall', 'end')),
        answer: {
          kind: 'number', accept: [6.1], tolerance: 0.05, unit: 'm',
          verify: () => Math.hypot(5, 5 * Math.tan(35 * DEG)),
          feedback: {
            '4.1': S`That is $5 \cos 35^\circ$. The rafter is the hypotenuse, so it must be longer than the $5$ m base.`,
            '8.7': S`That divides by the sine. The $5$ m side lies next to the $35^\circ$ angle, so it belongs with the cosine.`,
            '3.5': S`That is $5 \tan 35^\circ$, the height of the ridge above the wall.`
          }
        },
        hint: S`The $5$ m side is adjacent, and the rafter is the hypotenuse. Which ratio links them?`,
        reveal: S`$\cos 35^\circ = \dfrac{5}{L}$, so $L = \dfrac{5}{\cos 35^\circ} \approx 6.1$ m. The unknown side is in the denominator, so you divide.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push the angle',
        body: S`Keep the hypotenuse fixed and let $\theta$ approach $90^\circ$. The picture goes as far as $75^\circ$.`,
        question: S`What happens to $\tan\theta$?`,
        figure: { widget: 'trig.right-triangle', params: { angle: 45, hyp: 5.5, showGauges: false }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It grows without bound', correct: true, feedback: S`The adjacent leg shrinks toward zero while the opposite leg does not.` },
            { text: 'It approaches 1', feedback: S`The sine approaches $1$. The tangent divides by the adjacent leg, which is shrinking.` },
            { text: 'It approaches 0', feedback: S`A small tangent means a low, flat triangle. That happens near $0^\circ$.` }
          ]
        },
        reveal: S`The opposite leg approaches the hypotenuse and the adjacent leg approaches $0$. Their ratio passes every bound, so $\tan 90^\circ$ has no value.`,
        tests: [
          { name: 'Range', result: S`For acute $\theta$, $\sin\theta$ and $\cos\theta$ lie between $0$ and $1$. A leg is shorter than the hypotenuse.` },
          { name: 'Units', result: 'A ratio of lengths has no unit. A side you solve for carries the unit of the given side.' }
        ]
      },
      {
        type: 'check', id: 'enlarge',
        title: 'Enlarge three times',
        question: 'Every side of a right triangle becomes three times as long. What stays the same? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\sin\theta$`, correct: true, feedback: 'One more fits. Both sides of the ratio triple, so the factor cancels.' },
            { text: 'Both acute angles', correct: true, feedback: 'One more fits. Enlarging keeps the shape, and the angles with it.' },
            { text: 'The length of the opposite leg', feedback: 'A length is not a ratio. It triples.' },
            { text: 'The area', feedback: 'Area multiplies two lengths, so it grows ninefold.' }
          ]
        },
        reveal: 'Angles and ratios of lengths survive a change of size. Lengths and areas do not.'
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Explain with similar triangles why each ratio depends only on the angle.',
          'Choose the ratio that links the side you know to the side you want.',
          'Derive the exact ratios for 30 and 60 degrees from an equilateral triangle.'
        ]
      }
    ]
  });

  register('angle-measure-radians', {
    objective: 'Measure an angle by the length of its arc, convert to degrees, and find arcs and sectors.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'one-radius',
        title: 'Turn a sprinkler arm',
        body: S`Seen from above, a long sprinkler arm turns around a post in the middle of a field. The blue radius shows where the arm started, and the thin solid line shows where it is now. Drag the end of the arc until the tip of the arm has traveled exactly one arm length along the circle.`,
        figure: { widget: 'trig.radian-wrap', params: { theta: 2.4, r: 2, showArea: false }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'one' }, prompt: 'Make the arc exactly one radius long.' },
        reveal: S`The arm turned through one <strong>radian</strong>. It is a little under $60^\circ$. At $60^\circ$ the straight line between the two ends is one radius long, and the arc that bends around it is longer.`
      },
      {
        type: 'predict', id: 'bigger',
        title: 'Grow the circle',
        body: S`The arc is one radius long. Now the sprinkler gets a longer arm. The whole circle grows, and the new arc is again one new radius long.`,
        question: 'How does the angle compare with before?',
        figure: { widget: 'trig.radian-wrap', params: { theta: 1, r: 1.25, showArea: true }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'The same angle', correct: true, feedback: S`The arc and the radius grow by the same factor.` },
            { text: 'A larger angle', feedback: S`The arc is longer in the picture, but so is the radius it is measured against. Watch the angle readout.` },
            { text: 'A smaller angle', feedback: S`A bigger circle would spread a fixed arc over less angle. Here the arc grows with the circle.` }
          ]
        },
        then: { set: { r: 2.5 }, animate: 'glide' },
        reveal: S`All circles are scaled copies of one another. Arc divided by radius therefore depends only on the angle.`
      },
      {
        type: 'idea', id: 'radian',
        title: 'Arc over radius',
        body: S`<p>The <strong>radian measure</strong> of a central angle counts how many radius lengths fit on its arc:</p><p>$$\theta = \frac{s}{r}$$</p><p>Here $s$ is the arc length and $r$ the radius. A length divided by a length has no unit. The numbers on the circle count those pieces.</p>`,
        figure: { widget: 'trig.radian-wrap', params: { theta: 3, r: 2, showArea: false }, controls: ['r'], readout: true }
      },
      {
        type: 'check', id: 'whole-circle',
        title: 'Go all the way',
        question: 'How many radius lengths fit around the whole circle? Estimate.',
        figure: { widget: 'trig.radian-wrap', params: { theta: 1, r: 2, showArea: false, ask: true }, controls: [], readout: false, locked: true },
        answer: { kind: 'estimate', min: 3, max: 10, step: 0.1, value: 6.3, tolerance: 0.25, unit: 'radii', verify: () => 2 * Math.PI },
        reveal: S`The circumference is $2\pi r$, so exactly $2\pi \approx 6.28$ radii fit. That holds for every circle. Six pieces fit, with a short gap left over.`
      },
      {
        type: 'derive', id: 'convert',
        title: 'Trade units',
        body: 'Connect radians to degrees.',
        steps: [
          { text: S`A full turn has arc length $2\pi r$.`, why: 'That is the circumference.' },
          { ask: 'What is its radian measure?', tex: S`\theta = \frac{2\pi r}{r} = 2\pi`, why: 'Arc divided by radius.' },
          { tex: S`2\pi \text{ rad} = 360^\circ, \quad \pi \text{ rad} = 180^\circ`, why: 'The same turn, written in two units.' },
          { ask: 'What is one radian in degrees?', tex: S`1 \text{ rad} = \frac{180^\circ}{\pi} \approx 57.3^\circ`, why: S`Divide both sides by $\pi$.` }
        ]
      },
      {
        type: 'check', id: 'seventy-two',
        title: 'Convert 72 degrees',
        question: S`Build the radian measure of $72^\circ$.`,
        answer: {
          kind: 'slots',
          template: S`$72^\circ = 72 \cdot {0} = {1}$`,
          tiles: [S`$\frac{\pi}{180}$`, S`$\frac{180}{\pi}$`, S`$\frac{2\pi}{5}$`, S`$\frac{5\pi}{2}$`],
          solution: [S`$\frac{\pi}{180}$`, S`$\frac{2\pi}{5}$`],
          feedback: {
            [S`0:$\frac{180}{\pi}$`]: S`That factor turns radians into degrees. It would give a number in the thousands.`,
            [S`1:$\frac{5\pi}{2}$`]: S`$\frac{5\pi}{2}$ is more than a full turn. Reduce $\frac{72}{180}$ again.`
          }
        },
        hint: S`$180^\circ$ equals $\pi$ radians.`,
        reveal: S`$\frac{72}{180} = \frac{2}{5}$, so $72^\circ = \frac{2\pi}{5}$. It is one fifth of a turn.`
      },
      {
        type: 'check', id: 'sector-square',
        title: 'Fill a square',
        body: S`The shaded slice is a <strong>sector</strong>. It is the fraction $\frac{\theta}{2\pi}$ of the disk, so its area is $\frac{1}{2}r^2\theta$. Drag the end of the arc.`,
        figure: { widget: 'trig.radian-wrap', params: { theta: 0.8, r: 2, showArea: true }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'area' }, prompt: 'Make the sector area equal to the radius squared.' },
        hint: S`The radius is $2$, so aim for an area of $4$.`,
        reveal: S`$\frac{1}{2}r^2\theta = r^2$ needs $\theta = 2$. The radius drops out, so two radians does this on every circle.`
      },
      {
        type: 'define', id: 'definition',
        title: 'Radian measure',
        term: 'Radian measure',
        symbol: S`$\theta = s / r$`,
        statement: S`A rotation that sweeps a directed arc of length $s$ on a circle of radius $r$ has radian measure $s/r$.`,
        hypotheses: [S`The radius satisfies $r > 0$.`, 'The vertex of the angle is the center of the circle.', 'Counterclockwise counts positive, clockwise negative, and full turns add up.']
      },
      {
        type: 'counterexample', id: 'degrees-in',
        title: 'Feed it degrees',
        claim: S`$s = r\theta$ works with any angle unit.`,
        body: S`A radius of $2$ m sweeps $90^\circ$. Putting $\theta = 90$ into the formula gives $180$ m.`,
        question: 'What is the true arc length in meters, to 2 decimal places?',
        figure: { widget: 'trig.radian-wrap', params: { theta: Math.PI / 2, r: 2, showArea: false, unit: 'deg', ask: true }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'number', accept: [3.14], tolerance: 0.005, unit: 'm',
          verify: () => 2 * (90 * DEG),
          feedback: {
            '180': S`That is the faulty value. Convert $90^\circ$ to radians first.`,
            '12.57': S`That is the whole circumference. $90^\circ$ is a quarter of the turn.`
          }
        },
        hint: 'A quarter turn is a quarter of the circumference.',
        reveal: S`$90^\circ = \frac{\pi}{2}$, so $s = 2 \cdot \frac{\pi}{2} = \pi \approx 3.14$ m.`,
        drops: S`The formula assumes radians. The degree number $90$ counts units that are not radius lengths.`
      },
      {
        type: 'check', id: 'back-around',
        title: 'Reduce a big angle',
        body: S`The <strong>reference angle</strong> is the acute angle between the ray of an angle and the horizontal axis.`,
        question: S`Find the reference angle of $-\frac{19\pi}{6}$. Order the steps.`,
        answer: {
          kind: 'order',
          items: [
            S`Add two full turns: $-\frac{19\pi}{6} + 4\pi = \frac{5\pi}{6}$.`,
            S`Since $\frac{\pi}{2} < \frac{5\pi}{6} < \pi$, the ray is in quadrant II.`,
            S`In quadrant II, the reference angle is $\pi - \theta$.`,
            S`So the reference angle is $\frac{\pi}{6}$.`
          ],
          feedback: {
            0: S`Start by adding whole turns until the angle lies between $0$ and $2\pi$.`,
            1: 'Find the quadrant before you choose a rule.',
            2: 'State the rule for that quadrant before the result.'
          }
        },
        reveal: S`Whole turns leave the ray where it was, so the reduced angle points the same way.`
      },
      {
        type: 'check', id: 'moon',
        title: 'Size up the Moon',
        body: S`Seen from Earth, the Moon spans about $0.0090$ radians. Its distance is about $384\,000$ km. For such a small angle, the arc is very close to the diameter.`,
        question: 'Estimate the diameter of the Moon in km.',
        answer: {
          kind: 'number', accept: [3456], tolerance: 50, unit: 'km',
          verify: () => 384000 * 0.009,
          feedback: {
            '1728': S`You used the sector formula. The arc length is $r\theta$, with no half.`,
            '42666667': S`You divided. The arc is the radius multiplied by the angle.`
          }
        },
        hint: S`Treat the diameter as an arc $s = r\theta$.`,
        reveal: S`$s \approx 384\,000 \cdot 0.0090 \approx 3\,500$ km. Radians let an angle turn a distance into a size.`
      },
      {
        type: 'check', id: 'watered',
        title: 'Water a slice',
        body: S`A sprinkler arm on a large farm is $400$ m long. It turns through $1.2$ radians and waters every place it passes over.`,
        question: S`How many hectares does it water, to 1 decimal place? One hectare is $10\,000$ m².`,
        figure: scene('A field seen from above. The sprinkler arm, 400 meters long, turns around a post at the lower left through 1.2 radians. The shaded sector is the watered part.', 176,
          shape('M60 150H190A130 130 0 0 0 107.1 28.8Z', 'cobalt') + path('M190 150A130 130 0 0 0 107.1 28.8', 'cobalt', 'stroke-width="5"') + path('M60 150H190', 'fig-axis', 'stroke-width="3" stroke-dasharray="7 7"') + path('M60 150L107.1 28.8', 'fig-ink', 'stroke-width="5"')
          + path('M86 150A26 26 0 0 0 69.4 125.8', 'fig-ink', 'stroke-width="2"') + spot(60, 150) + word(88, 134, '1.2 rad', 'start') + word(132, 92, 'watered') + word(125, 170, '400 m') + word(52, 154, 'post', 'end')),
        answer: {
          kind: 'number', accept: [9.6], tolerance: 0.05, unit: 'ha',
          verify: () => 1.2 / (2 * Math.PI) * (Math.PI * 400 ** 2) / 10000,
          feedback: {
            '19.2': S`That is $r^2\theta$. A sector is half of that, because a full turn must give $\pi r^2$.`,
            '96000': S`That is the area in square meters. Divide by $10\,000$ to get hectares.`,
            '480': S`That is $r\theta$, the path of the tip in meters. The question asks for an area.`
          }
        },
        hint: S`Find the sector area $\frac{1}{2}r^2\theta$ in square meters first.`,
        reveal: S`$\frac{1}{2} \cdot 400^2 \cdot 1.2 = 96\,000$ m², which is $9.6$ hectares. During the same turn the tip travels $400 \cdot 1.2 = 480$ m.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Check the formulas',
        tests: [
          { name: 'Full turn', result: S`$\theta = 2\pi$ gives $s = 2\pi r$ and area $\pi r^2$, the whole circle.` },
          { name: 'Zero angle', result: 'Arc and area both vanish.' },
          { name: 'Units', result: S`$r\theta$ is a length and $\frac{1}{2}r^2\theta$ is a length squared, because $\theta$ has no unit.` },
          { name: 'Where it stops', result: S`A negative angle records direction. Lengths and areas use $|\theta|$, up to one full turn.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read an angle as the number of radius lengths on its arc.',
          S`Convert between units using $\pi$ radians $= 180^\circ$.`,
          'Find arcs and sector areas, with the angle in radians.'
        ]
      }
    ]
  });

  register('unit-circle', {
    objective: 'Read sine and cosine of any angle as the coordinates of a point on the unit circle.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'half-high',
        title: 'Ride a Ferris wheel',
        body: S`The circle is a Ferris wheel seen from the side, and the point is your seat. Count the radius of the wheel as $1$. Drag the seat until it is $\frac{1}{2}$ above the center, on the left side of the wheel.`,
        figure: { widget: 'trig.unit-circle', params: { theta: 40, showSigns: false }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'half-left' }, prompt: 'Put the seat half a radius up, on the left.' },
        reveal: S`The angle is $150^\circ$, measured from the right side of the wheel. Its mirror image at $30^\circ$ has the same height. No right triangle holds a $150^\circ$ angle beside a right angle, yet the seat still has a height.`
      },
      {
        type: 'predict', id: 'mirror',
        title: 'Mirror the point',
        body: S`The point sits at $40^\circ$. It is about to flip across the vertical axis, to $140^\circ$.`,
        question: 'What happens to its two coordinates?',
        figure: { widget: 'trig.unit-circle', params: { theta: 40 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Across flips sign, height stays', correct: true, feedback: 'A mirror across the vertical axis swaps left with right and leaves up alone.' },
            { text: 'Height flips sign, across stays', feedback: 'That describes a mirror across the horizontal axis.' },
            { text: 'Both coordinates flip sign', feedback: 'That is a half turn. It would land the point below the axis.' }
          ]
        },
        then: { set: { theta: 140 }, animate: 'glide' },
        reveal: 'Compare the blue and red readouts before and after. Symmetry of the circle turns one known value into several.'
      },
      {
        type: 'idea', id: 'coordinates',
        title: 'Coordinates are values',
        body: S`<p>Turn from the positive horizontal axis by $\theta$. The point you reach on the unit circle is</p><p>$$(\cos\theta,\ \sin\theta)$$</p><p>Cosine is the across value and sine is the up value. Both may be negative. For acute $\theta$ they match the triangle ratios, because the hypotenuse is $1$.</p>`,
        figure: { widget: 'trig.unit-circle', params: { theta: 55 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'clockwise',
        title: 'Turn clockwise',
        body: S`A negative angle turns clockwise. Drag the point to where a turn of $-120^\circ$ ends.`,
        figure: { widget: 'trig.unit-circle', params: { theta: 30 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { state: 'theta', near: 240, tolerance: 1 }, prompt: 'Place the point where a turn of −120° ends.' },
        hint: S`Add one full turn to $-120^\circ$.`,
        reveal: S`$-120^\circ$ and $240^\circ$ end at the same point, so they share sine and cosine.`
      },
      {
        type: 'check', id: 'half-turn',
        title: 'Add a half turn',
        body: S`At angle $\theta$ the point is $(0.28,\ 0.96)$.`,
        question: S`Where is the point at $\theta + 180^\circ$?`,
        answer: {
          kind: 'slots',
          template: S`$({0},\ {1})$`,
          tiles: ['-0.28', '-0.96', '0.28', '0.96'],
          solution: ['-0.28', '-0.96'],
          feedback: {
            '0:0.28': S`A half turn carries the point straight through the center. The across value changes sign.`,
            '0:-0.96': 'The coordinates keep their order. A half turn does not swap across with up.',
            '1:0.96': 'The height changes sign too under a half turn.'
          }
        },
        reveal: S`A half turn sends $(x, y)$ to $(-x, -y)$.`
      },
      {
        type: 'define', id: 'definition',
        title: 'Three functions',
        term: 'Unit circle values',
        symbol: S`$\tan\theta = \dfrac{\sin\theta}{\cos\theta}$`,
        statement: S`Let $P$ be the point reached by rotating $(1, 0)$ through $\theta$. Then $\cos\theta$ and $\sin\theta$ are the coordinates of $P$, and $\tan\theta$ is the slope of $OP$.`,
        hypotheses: [S`The circle has radius $1$ and center $O = (0, 0)$.`, 'Positive angles turn counterclockwise.', S`Tangent requires $\cos\theta \neq 0$.`]
      },
      {
        type: 'counterexample', id: 'growing',
        title: 'Bigger angle, bigger sine?',
        claim: S`A larger angle always has a larger sine.`,
        question: 'Which pair of angles shows this is false?',
        figure: { widget: 'trig.unit-circle', params: { theta: 100 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$100^\circ$ and $140^\circ$`, correct: true, feedback: S`The point falls from about $0.98$ high to about $0.64$ high.` },
            { text: S`$20^\circ$ and $80^\circ$`, feedback: S`Between $20^\circ$ and $80^\circ$ the point climbs. This pair agrees with the claim.` },
            { text: S`$280^\circ$ and $340^\circ$`, feedback: S`The point climbs from near the bottom toward the axis. The sine increases here.` }
          ]
        },
        hint: 'Drag the point past the top of the circle.',
        reveal: S`Height rises only on the right half of the circle and falls on the left half.`,
        drops: S`The claim holds while $\theta$ stays between $-90^\circ$ and $90^\circ$.`
      },
      {
        type: 'derive', id: 'exact',
        title: 'Evaluate 330 degrees',
        body: S`Work out $\cos 330^\circ$ and $\sin 330^\circ$ without a calculator.`,
        figure: { widget: 'trig.unit-circle', params: { theta: 330, showRef: true }, controls: [], readout: false },
        steps: [
          { ask: 'Which quadrant holds the point?', text: 'The point is in quadrant IV, to the right and below.', why: S`$270^\circ < 330^\circ < 360^\circ$.` },
          { ask: 'How far is it from the horizontal axis, in degrees?', tex: S`360^\circ - 330^\circ = 30^\circ`, why: 'This is the reference angle.' },
          { text: S`The sizes are $\cos 30^\circ = \frac{\sqrt{3}}{2}$ and $\sin 30^\circ = \frac{1}{2}$.`, why: 'The triangle under the point matches the one in quadrant I.' },
          { tex: S`\cos 330^\circ = \tfrac{\sqrt{3}}{2}, \quad \sin 330^\circ = -\tfrac{1}{2}`, why: 'Attach the signs of the quadrant.' }
        ]
      },
      {
        type: 'check', id: 'slope',
        title: 'Read a slope',
        body: S`The point at angle $\theta$ is $(-0.6,\ 0.8)$.`,
        question: S`What is $\tan\theta$, to 2 decimal places?`,
        answer: {
          kind: 'number', accept: [-1.33], tolerance: 0.005,
          verify: () => 0.8 / -0.6,
          feedback: {
            '-0.75': S`That is across over up. Slope is rise over run: $\frac{0.8}{-0.6}$.`,
            '1.33': 'The line from the center to this point falls from left to right. Its slope is negative.'
          }
        },
        reveal: S`$\tan\theta = \frac{0.8}{-0.6} = -\frac{4}{3}$.`
      },
      {
        type: 'check', id: 'three-radians',
        title: 'Picture 3 radians',
        question: S`Estimate $\sin 3$, where $3$ is in radians. Picture where the point lands.`,
        answer: { kind: 'estimate', min: -1, max: 1, step: 0.02, value: 0.14, tolerance: 0.12, verify: () => Math.sin(3) },
        reveal: S`Three radians falls just short of $\pi \approx 3.14$, a half turn. The point is just above $(-1, 0)$, so the height is small and positive: about $0.14$.`
      },
      {
        type: 'check', id: 'always',
        title: 'True for every angle',
        body: 'Drag the point to picture each turn or mirror.',
        figure: { widget: 'trig.unit-circle', params: { theta: 35, showSigns: false }, controls: [], readout: false },
        question: S`Which equations hold for every real $\theta$? Pick every one.`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\cos(-\theta) = \cos\theta$`, correct: true, feedback: 'One more fits. A mirror across the horizontal axis keeps the across value.' },
            { text: S`$\sin(\theta + 2\pi) = \sin\theta$`, correct: true, feedback: 'One more fits. A full turn returns to the same point.' },
            { text: S`$\sin(\theta + \pi) = \sin\theta$`, feedback: S`A half turn lands on the opposite point, where the height has the other sign.` },
            { text: S`$\sin(-\theta) = \sin\theta$`, feedback: 'Turning the other way mirrors the point to the other side of the horizontal axis.' }
          ]
        },
        reveal: S`Cosine is even and sine repeats every $2\pi$. A half turn negates both.`
      },
      {
        type: 'check', id: 'robot-arm',
        title: 'Place a robot arm',
        body: S`A robot arm of length $0.8$ m turns about a joint at the origin. It points at $150^\circ$ from the positive horizontal axis.`,
        question: 'What is the horizontal coordinate of its tip, in meters, to 2 decimal places?',
        answer: {
          kind: 'number', accept: [-0.69], tolerance: 0.005, unit: 'm',
          verify: () => 0.8 * Math.cos(150 * DEG),
          feedback: {
            '0.69': 'The arm points to the left of the joint, so the coordinate is negative.',
            '0.4': S`That is $0.8 \sin 150^\circ$, the height. Across uses cosine.`,
            '-0.87': S`That is the value for an arm of length $1$. Multiply by $0.8$.`
          }
        },
        reveal: S`A circle of radius $r$ scales the point to $(r\cos\theta,\ r\sin\theta)$. Here $0.8 \cos 150^\circ \approx -0.69$ m.`
      },
      {
        type: 'check', id: 'seat-height',
        title: 'Board at the bottom',
        body: S`A large Ferris wheel has a radius of $60$ m, and its center is $70$ m above the ground. You board at the lowest point. The wheel then turns $120^\circ$ counterclockwise.`,
        question: 'How high is your seat above the ground now, in meters?',
        figure: scene('A Ferris wheel seen from the side, with radius 60 meters and its center 70 meters above the ground. The seat starts at the lowest point and has turned 120 degrees counterclockwise. Its height above the ground is marked with a question mark.', 174,
          '<circle cx="150" cy="80" r="66"/>' + path('M14 157H306', 'fig-axis', 'stroke-width="3"') + path('M62 80H150', 'fig-axis', 'stroke-width="2" stroke-dasharray="4 6"') + path('M150 80V146', 'fig-axis', 'stroke-width="3" stroke-dasharray="7 7"')
          + path('M56 80H68M62 80V157', 'fig-ink', 'stroke-width="2"') + path('M150 80L207.2 47', 'fig-ink', 'stroke-width="4"') + path('M150 106A26 26 0 0 0 172.5 67', 'fig-ink', 'stroke-width="2"') + path('M207.2 47H270', 'persimmon', 'stroke-width="2" stroke-dasharray="4 6"') + path('M270 47V157', 'persimmon', 'stroke-width="5"')
          + '<circle cx="150" cy="146" r="6" fill="var(--fig-bg)"/><circle cx="207.2" cy="47" r="7" fill="var(--persimmon)"/>' + spot(150, 80)
          + word(188, 107, '120°') + word(172, 54, '60 m', 'end') + word(54, 123, '70 m', 'end') + word(282, 107, '?', 'start') + word(116, 152, 'start', 'end')),
        answer: {
          kind: 'number', accept: [100], tolerance: 0.5, unit: 'm',
          verify: () => 70 - 60 * Math.cos(120 * DEG),
          feedback: {
            '122': S`That uses $\sin 120^\circ$, which measures from the right side of the wheel. You boarded at the bottom, at $-90^\circ$.`,
            '30': S`That is the height above the center. The center itself is $70$ m up.`,
            '40': S`That places the seat below the center. The turn passes the right side of the wheel and goes $30^\circ$ beyond it.`
          }
        },
        hint: S`The bottom of the wheel is at $-90^\circ$. Add the turn.`,
        reveal: S`You start at $-90^\circ$, so the turn ends at $-90^\circ + 120^\circ = 30^\circ$. The seat is $60 \sin 30^\circ = 30$ m above the center, which makes $70 + 30 = 100$ m above the ground.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read cosine and sine as the across and up values of a point.',
          'Evaluate an angle from its quadrant and reference angle.',
          'Use mirrors and turns of the circle to get new values from known ones.'
        ]
      }
    ]
  });

  register('trig-identities', {
    objective: 'Explain where the main identities come from, and use them with the right domain.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'equal-squares',
        title: 'Dim a screen',
        body: S`Many flat screens send out <strong>polarized</strong> light, whose waves swing in one direction only. Turn polarizing sunglasses in front of one, and it goes dim. Count all of the light as $1$. After a turn of $\theta$ from the brightest position, the lenses pass the blue part, $\cos^2\theta$, and block the red part, $\sin^2\theta$. Drag the top corner of the triangle until they pass half of the light.`,
        figure: { widget: 'trig.identity-squares', params: { angle: 30 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'equal' }, prompt: 'Make the two smaller squares equal.' },
        reveal: S`At $45^\circ$ each leg square has area $\frac{1}{2}$: half of the light passes, and half is blocked. Together the two squares fill the large square, whose area is $1$. Real lenses pass slightly less than this ideal filter.`
      },
      {
        type: 'predict', id: 'unbalance',
        title: 'Tilt it further',
        body: S`The angle is about to move from $45^\circ$ to $65^\circ$. One small square will grow and the other will shrink.`,
        question: 'What happens to the sum of their areas?',
        figure: { widget: 'trig.identity-squares', params: { angle: 45 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays exactly 1', correct: true, feedback: 'What one square loses, the other gains.' },
            { text: 'It grows above 1', feedback: S`The growing square is balanced by the shrinking one. The hypotenuse is still $1$.` },
            { text: 'It drops below 1', feedback: S`The triangle still has a right angle, so the leg squares still add to the hypotenuse square.` }
          ]
        },
        then: { set: { angle: 65 }, animate: 'glide' },
        reveal: S`The legs are $\cos\theta$ and $\sin\theta$, so $\cos^2\theta + \sin^2\theta = 1$. It is the Pythagorean theorem on the unit circle. For the sunglasses it says that passed light and blocked light always add to all of the light.`
      },
      {
        type: 'check', id: 'recover',
        title: 'Recover the cosine',
        body: S`You know $\sin\theta = 0.28$, and $\theta$ lies in quadrant II.`,
        question: S`What is $\cos\theta$?`,
        answer: {
          kind: 'number', accept: [-0.96], tolerance: 0.001,
          verify: () => -Math.sqrt(1 - 0.28 ** 2),
          feedback: {
            '0.96': S`The size is right. Quadrant II lies left of the vertical axis, so cosine is negative.`,
            '0.72': S`That is $1 - 0.28$. The identity links the squares of the two values.`,
            '0.9216': S`That is $\cos^2\theta$. Take a square root, then choose the sign.`,
            '0.92': S`That is $\cos^2\theta$ rounded. Take a square root, then choose the sign.`
          }
        },
        hint: S`Solve $\cos^2\theta = 1 - \sin^2\theta$, then pick the sign.`,
        reveal: S`$\cos^2\theta = 1 - 0.0784 = 0.9216$. The quadrant selects the root $-0.96$.`
      },
      {
        type: 'check', id: 'secant',
        title: 'Change the unit',
        body: S`Divide every area by $\cos^2\theta$ and the identity takes a new form. The <strong>secant</strong> is $\sec\theta = 1/\cos\theta$. Then move the corner.`,
        figure: { widget: 'trig.identity-squares', params: { angle: 40, divide: 'one' }, controls: ['divide'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'secant-four' }, prompt: 'Divide by cos² θ and make sec² θ equal 4.' },
        hint: S`$\sec^2\theta = 4$ means $\sec\theta = 2$, so you need $\cos\theta = \frac{1}{2}$.`,
        reveal: S`At $60^\circ$ the areas read $1 + 3 = 4$, which is $1 + \tan^2\theta = \sec^2\theta$. One picture, measured with a different unit of area.`
      },
      {
        type: 'define', id: 'pythagorean',
        title: 'Pythagorean identity',
        term: 'Pythagorean identity',
        symbol: S`$\sin^2\theta + \cos^2\theta = 1$`,
        statement: S`For every real $\theta$, $\sin^2\theta + \cos^2\theta = 1$. Dividing by $\cos^2\theta$ gives $\tan^2\theta + 1 = \sec^2\theta$. Dividing by $\sin^2\theta$ gives $1 + \cot^2\theta = \csc^2\theta$, where $\cot\theta = \cos\theta / \sin\theta$ is the cotangent and $\csc\theta = 1 / \sin\theta$ the cosecant.`,
        hypotheses: [S`The first form holds for every real $\theta$.`, S`The tangent form needs $\cos\theta \neq 0$.`, S`The cotangent form needs $\sin\theta \neq 0$.`]
      },
      {
        type: 'check', id: 'sum-formula',
        title: 'Stack two angles',
        body: S`The tilted triangle turns by $\beta$ on top of a turn by $\alpha$. The blue piece and the red piece, each marked with a question mark, stack to the full height.`,
        question: S`Build that height, $\sin(\alpha + \beta)$.`,
        figure: { widget: 'trig.sum-angle', params: { alpha: 35, beta: 40, ask: true }, controls: [], readout: false },
        then: { set: { ask: false } },
        answer: {
          kind: 'slots',
          template: S`$= {0} \, {1} + {2} \, {3}$`,
          tiles: [S`$\sin\alpha$`, S`$\cos\beta$`, S`$\cos\alpha$`, S`$\sin\beta$`],
          solution: [S`$\sin\alpha$`, S`$\cos\beta$`, S`$\cos\alpha$`, S`$\sin\beta$`],
          also: [
            [S`$\cos\beta$`, S`$\sin\alpha$`, S`$\cos\alpha$`, S`$\sin\beta$`],
            [S`$\sin\alpha$`, S`$\cos\beta$`, S`$\sin\beta$`, S`$\cos\alpha$`],
            [S`$\cos\beta$`, S`$\sin\alpha$`, S`$\sin\beta$`, S`$\cos\alpha$`],
            [S`$\cos\alpha$`, S`$\sin\beta$`, S`$\sin\alpha$`, S`$\cos\beta$`],
            [S`$\sin\beta$`, S`$\cos\alpha$`, S`$\sin\alpha$`, S`$\cos\beta$`],
            [S`$\cos\alpha$`, S`$\sin\beta$`, S`$\cos\beta$`, S`$\sin\alpha$`],
            [S`$\sin\beta$`, S`$\cos\alpha$`, S`$\cos\beta$`, S`$\sin\alpha$`]
          ],
          feedback: {
            [S`0:$\cos\alpha$`]: S`Start with the blue lower piece. It is the height at angle $\alpha$ of a side of length $\cos\beta$.`,
            [S`1:$\sin\beta$`]: S`$\sin\alpha\sin\beta$ is the step back in the cosine formula. The height pairs a sine with a cosine.`
          }
        },
        hint: 'The full height is a lower piece plus an upper piece. Each is a product.',
        reveal: S`The lower piece is $\sin\alpha\cos\beta$ and the upper piece is $\cos\alpha\sin\beta$. The picture needs acute angles with a sum of at most $90^\circ$. The formula holds for all angles.`
      },
      {
        type: 'check', id: 'no-width',
        title: 'Lose the width',
        body: S`Drag the two corners. The thick line along the bottom is the width $\cos(\alpha + \beta)$. Watch it shrink.`,
        figure: { widget: 'trig.sum-angle', params: { alpha: 25, beta: 30, show: 'cosine' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'right' }, prompt: 'Make the width vanish.' },
        reveal: S`At $90^\circ$ the two products in $\cos\alpha\cos\beta - \sin\alpha\sin\beta$ are equal, so they cancel. The minus sign is the part that steps back to the left.`
      },
      {
        type: 'counterexample', id: 'double',
        title: 'Test a shortcut',
        claim: S`$\sin 2\theta = 2\sin\theta$ for every $\theta$.`,
        question: 'Which angle shows that the claim is false?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\theta = 30^\circ$`, correct: true, feedback: S`$\sin 60^\circ \approx 0.87$, while $2\sin 30^\circ = 1$.` },
            { text: S`$\theta = 0^\circ$`, feedback: S`Both sides are $0$ here. One agreement cannot prove the claim, and this one cannot refute it.` },
            { text: S`$\theta = 180^\circ$`, feedback: S`Both sides are $0$ again. Choose an angle where the sine is not zero.` }
          ]
        },
        hint: 'Skip angles where the sine is zero.',
        reveal: S`The correct formula is $\sin 2\theta = 2\sin\theta\cos\theta$, the sum formula with $\alpha = \beta = \theta$.`,
        drops: S`The shortcut drops the factor $\cos\theta$. It holds only where $\sin\theta = 0$.`
      },
      {
        type: 'check', id: 'square-sum',
        title: 'Prove an identity',
        question: S`Prove $(\sin\theta + \cos\theta)^2 = 1 + \sin 2\theta$. Order the lines.`,
        answer: {
          kind: 'order',
          items: [
            S`Start with $(\sin\theta + \cos\theta)^2$.`,
            S`Expand: $\sin^2\theta + 2\sin\theta\cos\theta + \cos^2\theta$.`,
            S`Replace the two squares by $1$: $1 + 2\sin\theta\cos\theta$.`,
            S`Use the double angle formula: $1 + \sin 2\theta$.`
          ],
          feedback: {
            0: 'Begin with one side of the identity and transform it.',
            1: 'Expand the square before you use any identity.',
            2: 'The squares are still there. Combine them first.'
          }
        },
        reveal: S`A proof transforms one side into the other. Writing the goal as a starting fact would assume what you want to show.`
      },
      {
        type: 'check', id: 'range',
        title: 'Aim a launcher',
        body: S`Without air drag, a ball launched from level ground at speed $v$ and angle $\alpha$ lands at distance $R = \dfrac{v^2 \sin 2\alpha}{g}$. For $\alpha = 15^\circ$, the circle shows $\theta = 2\alpha = 30^\circ$.`,
        question: S`At one speed, which other angle between $0^\circ$ and $90^\circ$ lands the ball as far as $15^\circ$ does?`,
        figure: { widget: 'trig.unit-circle', params: { theta: 30, showSigns: false }, controls: [], readout: false },
        answer: {
          kind: 'number', accept: [75], tolerance: 0, unit: '°',
          verify: () => 90 - 15,
          feedback: {
            '30': S`That is $2\alpha$. You need a second launch angle with the same value of $\sin 2\alpha$.`,
            '165': S`$165^\circ$ would throw the ball backward. Solve $\sin 2\alpha = \sin 30^\circ$ with $2\alpha$ below $180^\circ$.`
          }
        },
        hint: S`Which other angle below $180^\circ$ has the same sine as $30^\circ$?`,
        reveal: S`$\sin 150^\circ = \sin 30^\circ$, so $2\alpha = 150^\circ$ and $\alpha = 75^\circ$. The identity $\sin(180^\circ - x) = \sin x$ pairs a low shot with a high one.`
      },
      {
        type: 'check', id: 'third-filter',
        title: 'Add a third filter',
        body: S`Two polarizing filters at right angles let no light through. Now slide a third one between them, turned by $\theta$ from the first. It passes $\cos^2\theta$ of the light that leaves the first filter. The last filter passes $\sin^2\theta$ of what reaches it.`,
        question: 'Write the part that gets through all three with a double angle.',
        figure: scene('Three filters in a row with light passing from left to right. The line on the first filter is upright, the line on the middle one is turned by the angle theta, and the line on the last one is level.', 132,
          path('M6 56H38M102 56H128M192 56H218', 'marigold', 'stroke-width="5"') + path('M282 56H312', 'marigold', 'stroke-width="2.5"') + path('M42 8H98V104H42ZM132 8H188V104H132ZM222 8H278V104H222Z', 'fig-axis') + shape('M42 8H98V104H42ZM132 8H188V104H132ZM222 8H278V104H222Z', 'cobalt')
          + path('M160 28V84', 'fig-axis', 'stroke-width="2" stroke-dasharray="4 6"') + path('M70 26V86M142.8 80.6L177.2 31.4M224 56H276', 'fig-ink', 'stroke-width="5"') + path('M160 34A22 22 0 0 1 172.6 38', 'fig-ink', 'stroke-width="2"')
          + word(168, 26, 'θ') + word(70, 124, 'first') + word(160, 124, 'third') + word(250, 124, 'last')),
        answer: {
          kind: 'slots',
          template: S`$\cos^2\theta \, \sin^2\theta = {0} \, \sin^2 {1}$`,
          tiles: [S`$\frac{1}{4}$`, S`$\frac{1}{2}$`, S`$2\theta$`, S`$\theta$`],
          solution: [S`$\frac{1}{4}$`, S`$2\theta$`],
          feedback: {
            [S`0:$\frac{1}{2}$`]: S`$\sin\theta\cos\theta = \frac{1}{2}\sin 2\theta$, and here both sides are squared. The half is squared too.`,
            [S`1:$\theta$`]: S`At $90^\circ$ the middle filter blocks everything, yet $\sin^2 90^\circ = 1$. The product needs the double angle.`
          }
        },
        hint: S`Square both sides of $\sin\theta\cos\theta = \frac{1}{2}\sin 2\theta$.`,
        reveal: S`The part is $\frac{1}{4}\sin^2 2\theta$, which is largest at $\theta = 45^\circ$. There one quarter of the light gets through, although the two outer filters alone pass none.`
      },
      {
        type: 'limits', id: 'testing',
        title: 'Test a formula',
        body: S`Before you trust a formula you half remember, try it on angles you know.`,
        tests: [
          { name: 'Zero angle', result: S`$\sin(\alpha + 0)$ must give $\sin\alpha$, and the sum formula does.` },
          { name: 'Equal angles', result: S`Setting $\beta = \alpha$ gives $2\sin\alpha\cos\alpha$.` },
          { name: 'Domain', result: S`Where a formula divides by a sine or cosine, the zeros are excluded.` },
          { name: 'Limit of testing', result: 'A passing angle cannot prove an identity. A failing angle does disprove it.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Derive the Pythagorean identity from a right triangle of hypotenuse 1.',
          'Read the sum formulas from two stacked angles, and get double angles from them.',
          'Prove an identity by transforming one side, keeping excluded angles in mind.'
        ]
      }
    ]
  });

  register('trig-equations', {
    objective: 'Find every solution of a trigonometric equation, and say what an inverse function leaves out.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'touch',
        title: 'Wait for the tide',
        body: S`The wave is the water level in a harbor as time $x$ passes, measured from its average. A ship can enter while the water stands above the flat line, at height $c$. Each dot marks a moment when the water passes the line, so $\sin x = c$. Move the line until it only grazes the wave.`,
        figure: { widget: 'trig.equation-lines', params: { c: -0.5 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'crest' }, prompt: 'Make the line just touch the wave.' },
        reveal: S`At $c = \pm 1$, high tide or low tide, two solutions merge into one. Beyond that the line misses the wave, because $\sin x$ never leaves $[-1, 1]$. A ship that needs more water than high tide brings can never enter.`
      },
      {
        type: 'predict', id: 'longer',
        title: 'Widen the window',
        body: S`On $[0, 2\pi]$ the line $c = 0.5$ crosses twice. The window is about to stretch to $[0, 4\pi]$.`,
        question: 'How many crossings will it hold?',
        figure: { widget: 'trig.equation-lines', params: { c: 0.5, only: true }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Four', correct: true, feedback: 'The second turn repeats the first.' },
            { text: 'Three', feedback: S`The whole pattern repeats every $2\pi$, so both crossings return.` },
            { text: 'Two', feedback: 'The wave keeps going. A second stretch of it crosses the line again.' }
          ]
        },
        then: { set: { hi: 4 * Math.PI }, animate: 'glide' },
        reveal: S`Over all real $x$ there are infinitely many solutions, spaced in two repeating sets.`
      },
      {
        type: 'idea', id: 'families',
        title: 'Two families',
        body: S`<p>For any integer $k$, one family of solutions is $x = \alpha + 2\pi k$ and the other is $x = \pi - \alpha + 2\pi k$.</p><p>Here $\alpha = \arcsin c$, the one angle a calculator returns. The two colors on the figure show the two families. Within one color the gap is $2\pi$.</p>`,
        figure: { widget: 'trig.equation-lines', params: { c: 0.5, hi: 4 * Math.PI }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'set-up',
        title: 'Switch the wave',
        body: S`Show the equation $\cos x = -\frac{1}{2}$. Choose the wave, then drag the line.`,
        figure: { widget: 'trig.equation-lines', params: { c: 0.5 }, controls: ['fn'], readout: true },
        answer: { kind: 'manipulate', goal: { all: [{ state: 'fn', is: 'cos' }, { state: 'c', near: -0.5, tolerance: 0.004 }] }, prompt: 'Set up $\\cos x = -1/2$.' },
        reveal: S`Cosine solutions mirror each other: $x = \pm \frac{2\pi}{3} + 2\pi k$.`
      },
      {
        type: 'check', id: 'largest',
        title: 'Reach the end',
        question: S`What is the largest solution of $\cos x = -\frac{1}{2}$ with $0^\circ \le x < 720^\circ$? Answer in degrees.`,
        figure: { widget: 'trig.equation-lines', params: { fn: 'cos', c: -0.5, hi: 4 * Math.PI }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'number', accept: [600], tolerance: 0, unit: '°',
          verify: () => Math.max(...Array.from({ length: 720 }, (_, d) => d).filter(d => Math.abs(Math.cos(d * DEG) + 0.5) < 1e-9)),
          feedback: {
            '240': S`That is the largest in the first turn. The interval holds two turns.`,
            '480': S`That is $120^\circ + 360^\circ$. The other family reaches further: $240^\circ + 360^\circ$.`
          }
        },
        hint: 'List both solutions in one turn, then add a full turn.',
        reveal: S`The solutions are $120^\circ, 240^\circ, 480^\circ, 600^\circ$.`
      },
      {
        type: 'define', id: 'general',
        title: 'All sine solutions',
        term: 'General solution of sin x = c',
        symbol: S`$x = \alpha + 2\pi k \ \text{ or } \ x = \pi - \alpha + 2\pi k$`,
        statement: S`With $\alpha = \arcsin c$, the real solutions of $\sin x = c$ are exactly these two families, $k \in \mathbb{Z}$.`,
        hypotheses: [S`The level satisfies $|c| \le 1$.`, S`Angles are in radians.`, S`At $c = \pm 1$ the two families coincide.`]
      },
      {
        type: 'derive', id: 'triple',
        title: 'A faster wave',
        body: S`Solve $\cos 3x = 0$ on $[0, 2\pi)$.`,
        steps: [
          { ask: 'Where is cosine zero?', tex: S`3x = \tfrac{\pi}{2} + \pi k`, why: 'Solve for the whole angle first.' },
          { tex: S`x = \tfrac{\pi}{6} + \tfrac{\pi}{3} k`, why: 'Divide every term by 3, the period included.' },
          { ask: 'Which integers keep x in the interval?', tex: S`k = 0, 1, 2, 3, 4, 5`, why: S`$k = 6$ gives $\frac{13\pi}{6}$, which is past $2\pi$.` },
          { text: S`There are six solutions.`, why: S`Three times the frequency packs in three times as many zeros.` }
        ]
      },
      {
        type: 'check', id: 'count-five',
        title: 'Count without solving',
        question: S`About how many solutions does $\sin 5x = 0.2$ have on $[0, 2\pi)$?`,
        answer: {
          kind: 'estimate', min: 0, max: 20, step: 1, value: 10, tolerance: 0.5,
          verify: () => {
            let count = 0;
            const f = x => Math.sin(5 * x) - 0.2;
            for (let i = 0; i < 4000; i++) if (f(2 * Math.PI * i / 4000) * f(2 * Math.PI * (i + 1) / 4000) < 0) count++;
            return count;
          }
        },
        reveal: S`The wave completes $5$ cycles on the interval, and each cycle crosses the level twice. That makes $10$.`
      },
      {
        type: 'counterexample', id: 'squaring',
        title: 'Square both sides',
        claim: S`Squaring both sides keeps the same solutions.`,
        body: S`Start with $\tan x = 1$ on $[0^\circ, 360^\circ)$. Square it to get $\tan^2 x = 1$.`,
        figure: { widget: 'trig.equation-lines', params: { fn: 'tan', c: 1 }, controls: [], readout: true },
        question: 'How many solutions does squaring add?',
        answer: {
          kind: 'number', accept: [2], tolerance: 0,
          verify: () => [...Array(360).keys()].filter(d => d % 180 !== 90 && Math.abs(Math.tan(d * DEG) ** 2 - 1) < 1e-9 && Math.abs(Math.tan(d * DEG) - 1) > 1e-9).length,
          feedback: {
            '4': S`That is the total for the squared equation. Two of those already solved the original.`,
            '0': S`$\tan^2 x = 1$ also allows $\tan x = -1$.`
          }
        },
        reveal: S`$\tan x = -1$ at $135^\circ$ and $315^\circ$ satisfies the square and fails the original.`,
        drops: S`Squaring reverses only when both sides have the same sign. Test every candidate in the first equation.`
      },
      {
        type: 'check', id: 'factor',
        title: 'Solve a quadratic',
        question: S`Order the work for $2\sin^2 x + 3\sin x + 1 = 0$ with $0^\circ \le x < 360^\circ$.`,
        answer: {
          kind: 'order',
          items: [
            S`Let $u = \sin x$, so $2u^2 + 3u + 1 = 0$.`,
            S`Factor: $(2u + 1)(u + 1) = 0$.`,
            S`So $\sin x = -\frac{1}{2}$ or $\sin x = -1$.`,
            S`So $x = 210^\circ, 270^\circ, 330^\circ$.`
          ],
          feedback: {
            0: 'Give the sine a short name first, so the quadratic is visible.',
            1: 'Factor before you set anything equal to zero.',
            2: 'Turn each factor into a value of the sine before you find angles.'
          }
        },
        reveal: S`Both values lie in $[-1, 1]$, so both count. A value outside that range would give no angle.`
      },
      {
        type: 'check', id: 'mains',
        title: 'Time a voltage',
        body: S`A wall socket voltage is modeled by $v(t) = 170 \sin(120\pi t)$, with $t$ in seconds.`,
        question: S`At what first time after $0$ does it reach $85$ volts? Give milliseconds, to 2 decimal places.`,
        answer: {
          kind: 'number', accept: [1.39], tolerance: 0.005, unit: 'ms',
          verify: () => 1000 * Math.asin(85 / 170) / (120 * Math.PI),
          feedback: {
            '6.94': S`That is the second solution, $120\pi t = \frac{5\pi}{6}$. The first is $\frac{\pi}{6}$.`,
            '8.33': S`That is a half period, when the voltage returns to $0$.`
          }
        },
        hint: S`Solve $\sin(120\pi t) = \frac{1}{2}$ for the whole angle first.`,
        reveal: S`$120\pi t = \frac{\pi}{6}$ gives $t = \frac{1}{720}$ s, about $1.39$ ms.`
      },
      {
        type: 'check', id: 'harbor',
        title: 'Enter the harbor',
        body: S`A harbor is $d(t) = 6 + 2.5 \sin\!\left(\dfrac{\pi t}{6}\right)$ meters deep, with $t$ in hours. A ship needs at least $7.25$ m of water. The model rounds the time between high tides to $12$ hours.`,
        question: S`For how many hours in each $12$-hour cycle can the ship enter?`,
        figure: scene('The depth of the harbor over 12 hours. The wave starts at 6 meters, rises above the dashed level of 7.25 meters, falls below it again, and returns to 6 meters.', 172,
          path('M40 10V146H308', 'fig-axis', 'stroke-width="2"') + path('M40 80H304', 'fig-axis', 'stroke-width="1.75" stroke-dasharray="3 6"') + path('M40 55H304', 'persimmon', 'stroke-width="3" stroke-dasharray="8 6"') + path(tide, 'cobalt', 'stroke-width="4.5"')
          + path('M170 141V151M300 141V151', 'fig-axis', 'stroke-width="2"') + word(34, 85, '6 m', 'end') + word(306, 47, '7.25 m', 'end') + word(40, 166, '0') + word(170, 166, '6 h') + word(300, 166, '12 h')),
        answer: {
          kind: 'number', accept: [4], tolerance: 0.01, unit: 'h',
          verify: () => { let wet = 0; for (let i = 0; i < 12000; i++) if (6 + 2.5 * Math.sin(Math.PI * (i + 0.5) / 6000) >= 7.25) wet++; return wet / 1000; },
          feedback: {
            '1': S`At $t = 1$ the water is deep enough for the first time. Find when it gets too shallow again.`,
            '5': S`At $t = 5$ the water gets too shallow again. Subtract the time when the ship could first enter.`,
            '8': S`That counts the hours when the water is too shallow.`,
            '6': S`For $6$ hours the water stands above its average of $6$ m. The ship needs $7.25$ m.`
          }
        },
        hint: S`Solve $\sin\!\left(\frac{\pi t}{6}\right) = \frac{1}{2}$. You need both solutions in the cycle.`,
        reveal: S`$\frac{\pi t}{6}$ equals $\frac{\pi}{6}$ or $\frac{5\pi}{6}$, so $t = 1$ or $t = 5$. The ship can enter during the $4$ hours between them. An inverse key gives only $t = 1$. On many real coasts, high tides come about $12$ hours and $25$ minutes apart.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Know the edges',
        tests: [
          { name: 'Too high', result: S`If $|c| > 1$, neither $\sin x = c$ nor $\cos x = c$ has a real solution.` },
          { name: 'Tangent', result: S`$\tan x = c$ has solutions for every real $c$: $x = \arctan c + \pi k$.` },
          { name: 'Dividing', result: S`Dividing by $\sin x$ loses the solutions where $\sin x = 0$. Factor it out.` },
          { name: 'One key press', result: 'An inverse key returns one angle. The equation may have many.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Picture solutions as crossings of a level line and a wave.',
          'Write both families, then keep the angles in the interval.',
          'Solve for a whole angle or a whole function first, and test candidates after squaring.'
        ]
      }
    ]
  });

  register('law-sines-cosines', {
    objective: 'Solve triangles without a right angle, and decide how many triangles fit the data.',
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'open',
        title: 'Measure across a lake',
        body: S`You stand on a lake shore at the lower left corner of the triangle. The blue sides $a$ and $b$ lead over land to two other points on the shore. The red side $c$ crosses the water, so you cannot pace it out. The bars below compare $c^2$ with $a^2 + b^2$. Drag the upper corner.`,
        figure: { widget: 'trig.cosine-law', params: { gamma: 55 }, controls: [], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'right' }, prompt: 'Make the lower bar exactly as long as the upper pair.' },
        reveal: S`The bars match at $90^\circ$, which is the Pythagorean theorem. A square corner would give you the distance across the water at once. Every other angle leaves a gap, and this lesson measures that gap.`
      },
      {
        type: 'predict', id: 'wider',
        title: 'Open past square',
        body: S`Think of the lower left corner, $C$, as a hinge. It is at $90^\circ$, and it is about to open to $130^\circ$.`,
        question: S`How will $c^2$ compare with $a^2 + b^2$?`,
        figure: { widget: 'trig.cosine-law', params: { gamma: 90 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$c^2$ will be larger`, correct: true, feedback: 'A wider hinge pushes the ends apart.' },
            { text: S`$c^2$ will be smaller`, feedback: 'Watch the third side as the hinge opens. It gets longer.' },
            { text: 'They stay equal', feedback: S`Equality belongs to the right angle only.` }
          ]
        },
        then: { set: { gamma: 130 }, animate: 'glide' },
        reveal: S`The gap is exactly $-2ab\cos C$. Past $90^\circ$ the cosine is negative, so the gap adds.`
      },
      {
        type: 'idea', id: 'cosine-law',
        title: 'Pythagoras, corrected',
        body: S`<p>In any triangle, with side $c$ facing angle $C$:</p><p>$$c^2 = a^2 + b^2 - 2ab\cos C$$</p><p>The last term corrects for an angle that is not square. An acute angle shortens $c$, and an obtuse angle lengthens it.</p>`,
        figure: { widget: 'trig.cosine-law', params: { gamma: 60 }, controls: [], readout: true }
      },
      {
        type: 'check', id: 'third-side',
        title: 'Find the distance across',
        body: S`From your place on the shore, one point is $500$ m away and the other is $700$ m away. The two directions differ by $40^\circ$.`,
        question: 'How far apart are the two points across the water, in meters, to the nearest meter?',
        answer: {
          kind: 'number', accept: [451], tolerance: 0.5, unit: 'm',
          verify: () => Math.hypot(700 - 500 * Math.cos(40 * DEG), 500 * Math.sin(40 * DEG)),
          feedback: {
            '860': S`That is $\sqrt{500^2 + 700^2}$, which assumes a right angle. Subtract $2ab\cos 40^\circ$.`,
            '203769': S`That is $c^2$. Take the square root.`,
            '1130': S`The correction was added. At an acute angle it is subtracted.`
          }
        },
        hint: S`Compute $c^2 = 500^2 + 700^2 - 2 \cdot 500 \cdot 700 \cos 40^\circ$ first.`,
        reveal: S`$c^2 \approx 740\,000 - 536\,231 = 203\,769$, so $c \approx 451$ m. You found the distance without crossing the water.`
      },
      {
        type: 'derive', id: 'coordinates',
        title: 'Why it holds',
        body: S`Place corner $C$ at the origin with $B$ on the horizontal axis. Side $c$ lies across from $C$.`,
        figure: scene('A triangle on coordinate axes. Corner C is at the origin and corner B on the horizontal axis at distance a. Corner A lies above, at distance b from C. Side c joins A and B.', 172,
          shape('M70 146H250L156 23.1Z', 'cobalt') + path('M30 146H306M70 168V10', 'fig-axis', 'stroke-width="2"') + path('M300 140l6 6l-6 6M64 16l6 -6l6 6', 'fig-axis', 'stroke-width="2"')
          + path('M156 23.1L70 146H250', 'cobalt', 'stroke-width="4.5"') + path('M156 23.1L250 146', 'persimmon', 'stroke-width="5"') + path('M100 146A30 30 0 0 0 87.2 121.4', 'fig-ink', 'stroke-width="2"')
          + spot(70, 146) + spot(250, 146) + spot(156, 23.1) + word(56, 163, 'C') + word(252, 166, 'B') + word(172, 20, 'A') + word(162, 165, 'a') + word(101, 82, 'b') + word(217, 82, 'c')),
        steps: [
          { ask: 'Where are the corners B and A?', tex: S`B = (a, 0), \quad A = (b\cos C,\ b\sin C)`, why: S`$A$ sits at distance $b$ in the direction $C$.` },
          { tex: S`c^2 = (b\cos C - a)^2 + (b\sin C)^2`, why: 'The distance formula.' },
          { tex: S`c^2 = a^2 - 2ab\cos C + b^2(\cos^2 C + \sin^2 C)`, why: 'Expand and group.' },
          { ask: 'What does the bracket equal?', tex: S`c^2 = a^2 + b^2 - 2ab\cos C`, why: S`The Pythagorean identity makes the bracket $1$. This works for acute and obtuse $C$.` }
        ]
      },
      {
        type: 'check', id: 'two-fit',
        title: 'Swing a side',
        body: S`Now you know an angle of $35^\circ$, a side $b = 4.5$ next to it, and the side $a$ facing it. Side $a$ hangs from the top corner. Change its length.`,
        figure: { widget: 'trig.cosine-law', params: { mode: 'swing', swing: 2.1 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'two' }, prompt: 'Choose a length that makes two triangles.' },
        reveal: S`Two triangles fit when $a$ is longer than the straight drop to the base but shorter than $b$. This is the ambiguous case.`
      },
      {
        type: 'check', id: 'which-two',
        title: 'Predict the count',
        body: S`The angle is $35^\circ$ and $b = 4.5$. The blue side $a$ hangs from the top corner, about $2.58$ above the base.`,
        question: S`Which lengths of $a$ give exactly two triangles? Pick every one.`,
        figure: { widget: 'trig.cosine-law', params: { mode: 'swing', swing: 2.1 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'multi',
          options: [
            { text: S`$a = 3$`, correct: true, feedback: S`One more fits. $3$ lies between the height and $b$.` },
            { text: S`$a = 4$`, correct: true, feedback: S`One more fits. $4$ lies between the height and $b$.` },
            { text: S`$a = 2$`, feedback: S`$2$ is shorter than the height, so the side never reaches the base.` },
            { text: S`$a = 5$`, feedback: S`$5$ is longer than $b$. The second landing point falls on the wrong side of the angle.` }
          ]
        },
        hint: S`Compare each length with $2.58$ and with $4.5$.`,
        reveal: S`For an acute angle $A$, two triangles need $b\sin A < a < b$.`
      },
      {
        type: 'check', id: 'sines-proof',
        title: 'Build the sine law',
        question: S`Drop a height $h$ from corner $C$ to side $c$. Assume angles $A$ and $B$ are acute. Order the proof.`,
        figure: { widget: 'geometry.triangle-angles', params: { ax: -3.2, ay: -1.2, bx: 2.8, by: -1.2, cx: 0.6, cy: 3, cut: 'height', sides: true, values: false }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'order',
          items: [
            S`First, in the triangle with angle $A$: $h = b\sin A$.`,
            S`Next, in the triangle with angle $B$: $h = a\sin B$.`,
            S`Both are the same height, so $b\sin A = a\sin B$.`,
            S`Divide by $\sin A \sin B$: $\dfrac{a}{\sin A} = \dfrac{b}{\sin B}$.`
          ],
          feedback: {
            0: 'Start by writing the height from one side of the split.',
            1: 'Write the height a second way before you compare.',
            2: 'Set the two heights equal before dividing.'
          }
        },
        reveal: S`The same height measured twice links a side to the sine of the angle across from it. With an obtuse angle the height lands outside, and the identity $\sin(180^\circ - A) = \sin A$ saves the proof.`
      },
      {
        type: 'define', id: 'laws',
        title: 'The two laws',
        term: 'Law of sines and law of cosines',
        symbol: S`$\dfrac{a}{\sin A} = \dfrac{b}{\sin B} = \dfrac{c}{\sin C}$`,
        statement: S`In every triangle the ratio of a side to the sine of its opposite angle is constant, and $c^2 = a^2 + b^2 - 2ab\cos C$.`,
        hypotheses: ['The triangle is flat and has positive area.', S`Side $a$ faces angle $A$, and likewise for $b$ and $c$.`, 'Sines: you know a side and its opposite angle.', 'Cosines: you know two sides and the angle between, or all three sides.']
      },
      {
        type: 'counterexample', id: 'obtuse',
        title: 'Trust the key?',
        claim: S`$\arcsin(\sin C)$ always returns the angle $C$ of a triangle.`,
        body: S`A triangle has sides $a = 3.5$, $b = 4$, and $c = 6.5$. Here $\sin C = \frac{\sqrt{3}}{2}$, and the key gives $60^\circ$. The picture uses that angle.`,
        figure: { widget: 'trig.cosine-law', params: { a: 3.5, b: 4, gamma: 60 }, controls: [], readout: true },
        answer: {
          kind: 'manipulate', prompt: 'Open the hinge until side c is 6.5 long.',
          goal: { all: [{ state: 'gamma', near: 120, tolerance: 0.6 }, { state: 'a', near: 3.5, tolerance: 0.02 }, { state: 'b', near: 4, tolerance: 0.02 }] }
        },
        hint: S`Use $\cos C = \dfrac{a^2 + b^2 - c^2}{2ab}$.`,
        reveal: S`The angle is $120^\circ$. The law of cosines finds it directly: $\cos C = \frac{12.25 + 16 - 42.25}{28} = -\frac{1}{2}$. The cosine keeps the sign that tells acute from obtuse.`,
        drops: S`$\arcsin$ returns only angles up to $90^\circ$. An obtuse angle needs $180^\circ$ minus that value.`
      },
      {
        type: 'check', id: 'forces',
        title: 'Add two forces',
        body: S`Forces of $30$ N and $40$ N pull on a ring with $60^\circ$ between them. Move the $40$ N arrow to the tip of the other one. The arrows now form a triangle whose inside angle is $120^\circ$.`,
        question: 'How large is the total force, the red arrow, in newtons, to 1 decimal place?',
        figure: scene('Two arrows start at a ring: 30 newtons to the right and 40 newtons at 60 degrees above it. A copy of the 40 newton arrow starts at the tip of the first. A red arrow from the ring to the end of the copy is the total force. The triangle has an inside angle of 120 degrees.', 176,
          arrow(34, 150, 114, 11.4, 'fig-axis', 'stroke-dasharray="7 7"') + arrow(34, 150, 154, 150, 'cobalt') + arrow(154, 150, 234, 11.4, 'cobalt') + arrow(34, 150, 234, 11.4, 'persimmon')
          + path('M62 150A28 28 0 0 0 48 125.8M132 150A22 22 0 0 1 165 130.9', 'fig-ink', 'stroke-width="2"') + '<circle cx="34" cy="150" r="7" fill="var(--fig-bg)"/>'
          + word(98, 170, '30 N') + word(44, 78, '40 N', 'end') + word(206, 92, '40 N', 'start') + word(83, 143, '60°') + word(136, 123, '120°') + word(148, 60, '?')),
        answer: {
          kind: 'number', accept: [60.8], tolerance: 0.05, unit: 'N',
          verify: () => Math.hypot(30 + 40 * Math.cos(60 * DEG), 40 * Math.sin(60 * DEG)),
          feedback: {
            '36.1': S`That uses $60^\circ$ inside the triangle. The inside angle is $180^\circ - 60^\circ$.`,
            '50': S`That treats the forces as perpendicular.`,
            '70': S`Magnitudes add only when the forces point the same way.`
          }
        },
        reveal: S`$R^2 = 900 + 1600 - 2400\cos 120^\circ = 3700$, so $R \approx 60.8$ N.`
      },
      {
        type: 'check', id: 'rock',
        title: 'Locate a rock',
        body: S`A rock stands out in the lake. You mark two points $A$ and $B$, $200$ m apart on a straight shore. The angle between the shore and the rock is $62^\circ$ at $A$ and $71^\circ$ at $B$.`,
        question: 'How far is the rock from A, in meters, to the nearest meter?',
        figure: scene('A triangle over the water of a lake. A and B are 200 meters apart on the shore at the bottom. The rock is the top corner. The angle at A is 62 degrees and the angle at B is 71 degrees. The side from A to the rock is marked with a question mark.', 178,
          shape('M14 10H306V152H14Z', 'cobalt') + path('M14 152H306', 'fig-axis', 'stroke-width="3"') + path('M214 152L169.2 21.9', 'fig-ink', 'stroke-width="3"') + path('M100 152L169.2 21.9', 'persimmon', 'stroke-width="5"') + path('M100 152H214', 'fig-ink', 'stroke-width="5"')
          + path('M124 152A24 24 0 0 0 111.3 130.8M192 152A22 22 0 0 1 206.8 131.2', 'fig-ink', 'stroke-width="2"') + spot(100, 152) + spot(214, 152) + '<circle cx="169.2" cy="21.9" r="7" fill="var(--fig-ink)" stroke="none"/>'
          + word(136, 139, '62°') + word(181, 137, '71°') + word(122, 84, '?', 'end') + word(182, 27, 'rock', 'start') + word(54, 60, 'lake') + word(90, 170, 'A') + word(224, 170, 'B') + word(157, 172, '200 m')),
        answer: {
          kind: 'number', accept: [259], tolerance: 0.5, unit: 'm',
          verify: () => { const [p, q] = [Math.tan(62 * DEG), Math.tan(71 * DEG)]; const x = 200 * q / (p + q); return Math.hypot(x, x * p); },
          feedback: {
            '241': S`That is the distance from $B$. The side from $A$ to the rock faces the angle at $B$.`,
            '214': S`That puts the $200$ m side across from the angle at $A$. It faces the angle at the rock.`,
            '155': S`The ratio is upside down. The side you want faces $71^\circ$, so $\sin 71^\circ$ goes on top.`
          }
        },
        hint: S`Find the angle at the rock first. The $200$ m side faces it.`,
        reveal: S`The angle at the rock is $180^\circ - 62^\circ - 71^\circ = 47^\circ$. The sine law gives $\dfrac{200 \sin 71^\circ}{\sin 47^\circ} \approx 259$ m. Surveyors call this method <strong>triangulation</strong>.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Push the hinge',
        body: S`Drag the corner and compare $c$ with each case.`,
        figure: { widget: 'trig.cosine-law', params: { a: 3, b: 4, gamma: 60 }, controls: [], readout: true },
        tests: [
          { name: 'Closed hinge', result: S`As $C \to 0^\circ$, $c \to |a - b|$.` },
          { name: 'Flat hinge', result: S`As $C \to 180^\circ$, $c \to a + b$.` },
          { name: 'Right angle', result: S`$\cos 90^\circ = 0$ leaves $c^2 = a^2 + b^2$.` },
          { name: 'Possible sides', result: 'Three lengths form a triangle only if each is shorter than the other two together.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find a third side from two sides and the angle between them.',
          'Choose sines or cosines from what you know.',
          'Count the triangles that fit two sides and an angle facing one of them, and check for obtuse angles.'
        ]
      }
    ]
  });

  register('trig-graphs-inverse', {
    objective: 'Read a wave from its formula, build a formula from a wave, and use arcsine within its range.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'lift',
        title: 'Follow a tire valve',
        body: S`The circle is a bicycle wheel, and the point on it is the valve of the tire. The wave shows the height of the valve while the wheel turns. The horizontal axis is the road, so the wheel is half sunk. Raise the wave until its lowest points rest on the road.`,
        figure: { widget: 'trig.wave', params: { showTarget: false }, controls: ['D'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'above-axis' }, prompt: 'Raise the wave until it only touches the axis from above.' },
        reveal: S`The wheel moved up with the wave. The new center line, the <strong>midline</strong>, sits one radius above the road, level with the center of the wheel.`
      },
      {
        type: 'predict', id: 'faster',
        title: 'Spin faster',
        body: S`The wheel is about to turn twice as fast: $\sin x$ becomes $\sin 2x$.`,
        question: S`What happens to the length of one cycle?`,
        figure: { widget: 'trig.wave', params: { showTarget: false }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`It halves to $\pi$`, correct: true, feedback: 'A full lap takes half the distance.' },
            { text: S`It doubles to $4\pi$`, feedback: S`A faster point finishes a lap sooner, so the cycle gets shorter.` },
            { text: 'It stays the same', feedback: S`The angle is now $2x$. It reaches $2\pi$ when $x = \pi$.` }
          ]
        },
        then: { set: { B: 2 }, animate: 'glide' },
        reveal: S`For $\sin Bx$ with $B \neq 0$, the period is $\frac{2\pi}{|B|}$.`
      },
      {
        type: 'idea', id: 'four-dials',
        title: 'Four dials',
        body: S`<p>In $y = A\sin(B(x - h)) + D$:</p><p>$|A|$ is the <strong>amplitude</strong>, the height from midline to crest. $\frac{2\pi}{|B|}$ is the <strong>period</strong>. $h$ slides the wave right. $D$ sets the midline.</p>`,
        figure: { widget: 'trig.wave', params: { A: 1.5, D: 0.5, showTarget: false }, controls: ['B', 'D'], readout: true }
      },
      {
        type: 'check', id: 'cover',
        title: 'Cover the target',
        body: S`Use the sliders for frequency and midline. Drag the crest to set height and shift.`,
        figure: { widget: 'trig.wave', params: {}, controls: ['B', 'D'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'match' }, prompt: 'Cover the dashed wave.' },
        hint: 'Match the midline first, then the period, then the crest.',
        reveal: 'Midline, amplitude, period, and shift each control one feature, so you can set them one at a time.'
      },
      {
        type: 'check', id: 'from-data',
        title: 'Write the formula',
        body: S`A wave climbs from its midline at $x = 0$. Its highest value is $7$, its lowest is $1$, and it repeats every $10$.`,
        question: 'Complete the formula.',
        answer: {
          kind: 'slots',
          template: S`$y = {0} \sin({1}\, x) + {2}$`,
          tiles: ['3', '6', S`$\frac{\pi}{5}$`, '10', '4'],
          solution: ['3', S`$\frac{\pi}{5}$`, '4'],
          feedback: {
            '0:6': S`$6$ is the distance from bottom to top. Amplitude is half of it.`,
            '1:10': S`$10$ is the period. The coefficient is $\frac{2\pi}{10}$.`,
            '2:3': S`The midline is halfway between $7$ and $1$.`
          }
        },
        hint: 'Average the extremes for the midline.',
        reveal: S`Amplitude $\frac{7 - 1}{2} = 3$, midline $\frac{7 + 1}{2} = 4$, and $B = \frac{2\pi}{10} = \frac{\pi}{5}$.`
      },
      {
        type: 'check', id: 'shift',
        title: 'Find the shift',
        question: S`How far right is $y = \sin(3x - \pi)$ shifted from $y = \sin 3x$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\frac{\pi}{3}$`, correct: true, feedback: S`$3x - \pi = 3\left(x - \frac{\pi}{3}\right)$.` },
            { text: S`$\pi$`, feedback: S`Factor out the $3$ first: the shift applies to $x$, not to $3x$.` },
            { text: S`$3\pi$`, feedback: S`Divide by the frequency. Multiplying moves the wrong way.` }
          ]
        },
        reveal: S`Write the angle as $B(x - h)$ before you read the shift $h$.`
      },
      {
        type: 'check', id: 'trim',
        title: 'Make it reversible',
        body: S`The wave $y = 2\sin x$ is reflected across the dashed line. Some heights occur more than once, so the mirror image is not a function yet. Drag the two ends of the domain.`,
        figure: { widget: 'functions.inverse-mirror', params: { fn: 'sine', lo: -3, hi: 3, x: 0.5 }, controls: [], readout: false },
        answer: {
          kind: 'manipulate',
          goal: { any: [
            { all: [{ state: 'lo', near: -1.5, tolerance: 0.02 }, { state: 'hi', near: 1.5, tolerance: 0.02 }] },
            { all: [{ state: 'oneToOne', is: true }, { state: 'width', between: [2.9, 3.2] }, { state: 'lo', between: [-1.6, -1.4] }] }
          ] },
          prompt: 'Keep the widest one-to-one piece around 0.'
        },
        reveal: S`The widest such piece is $\left[-\frac{\pi}{2}, \frac{\pi}{2}\right]$. On it $2\sin x$ takes each value from $-2$ to $2$ exactly once. Arcsine uses this same piece of $\sin x$.`
      },
      {
        type: 'define', id: 'arcsine',
        title: 'Arcsine',
        term: 'Arcsine',
        symbol: S`$y = \arcsin a$`,
        statement: S`For $a$ in $[-1, 1]$, $\arcsin a$ is the one angle $y$ in $\left[-\frac{\pi}{2}, \frac{\pi}{2}\right]$ with $\sin y = a$.`,
        hypotheses: [S`The input satisfies $-1 \le a \le 1$.`, S`The output lies in $\left[-\frac{\pi}{2}, \frac{\pi}{2}\right]$.`, 'Angles are in radians.']
      },
      {
        type: 'counterexample', id: 'undo',
        title: 'Does it undo?',
        claim: S`$\arcsin(\sin x) = x$ for every real $x$.`,
        question: S`What is $\arcsin(\sin 2.5)$, to 2 decimal places?`,
        figure: { widget: 'trig.unit-circle', params: { theta: 143.24, unit: 'radians', showSigns: false }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'number', accept: [0.64], tolerance: 0.005,
          verify: () => Math.asin(Math.sin(2.5)),
          feedback: {
            '2.5': S`$2.5$ lies beyond $\frac{\pi}{2} \approx 1.57$, so arcsine cannot return it.`,
            '-0.64': S`$\sin 2.5$ is positive, so the answer is positive.`
          }
        },
        hint: S`Which angle in the range has the same height as $2.5$?`,
        reveal: S`$\sin 2.5 = \sin(\pi - 2.5)$, and $\pi - 2.5 \approx 0.64$ lies in the range.`,
        drops: S`The claim needs $x$ in $\left[-\frac{\pi}{2}, \frac{\pi}{2}\right]$.`
      },
      {
        type: 'check', id: 'afternoon',
        title: 'Read a day',
        body: S`A model of one day's temperature in °C is $T(t) = 18 + 6\sin\!\left(\dfrac{\pi (t - 9)}{12}\right)$, with $t$ in hours after midnight.`,
        question: S`Estimate the temperature at $13{:}00$.`,
        answer: { kind: 'estimate', min: 10, max: 30, step: 0.1, value: 23.2, tolerance: 0.6, unit: '°C', verify: () => 18 + 6 * Math.sin(Math.PI * (13 - 9) / 12) },
        reveal: S`At $t = 13$ the angle is $\frac{\pi}{3}$, so $T = 18 + 6 \cdot \frac{\sqrt{3}}{2} \approx 23.2$ °C. The model describes one smooth day, not real weather.`
      },
      {
        type: 'check', id: 'quiet',
        title: 'Cancel a sound',
        body: S`Noise-canceling headphones add a second wave to the noise. Each turning arrow draws one wave, and the thick curve is their sum.`,
        figure: { widget: 'trig.phasor-sum', params: {}, controls: ['phi'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'cancel' }, prompt: 'Make the two waves cancel.' },
        hint: 'Match the two lengths, then set the phase difference.',
        reveal: S`Equal amplitudes and a phase difference of $180^\circ$ give $\sin x + \sin(x + \pi) = 0$. Real headphones must also match timing closely, which is hard for high pitches.`
      },
      {
        type: 'check', id: 'half-strength',
        title: 'Answer too softly',
        body: S`The noise is $\sin x$. The headphones answer with $\sin(x + \pi)$, but at half the strength.`,
        question: S`What do you still hear?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\tfrac12\sin x$`, correct: true },
            { text: S`Nothing`, feedback: S`The second wave must be as strong as the noise to cancel it.` },
            { text: S`$\tfrac32\sin x$`, feedback: S`$\sin(x + \pi) = -\sin x$, so the second wave subtracts.` }
          ]
        },
        reveal: S`The sum is $\sin x - \tfrac12\sin x = \tfrac12\sin x$. Half of the noise is left.`
      },
      {
        type: 'check', id: 'pedal',
        title: 'Follow a pedal',
        body: S`Now watch a pedal of the bicycle. Its arm is $0.17$ m long and turns around a point $0.28$ m above the road, $1.5$ times each second. At $t = 0$ the pedal is level with that point and rising.`,
        question: S`Write the height of the pedal above the road, in meters, after $t$ seconds.`,
        figure: scene('A pedal on an arm 0.17 meters long moves in a circle. The center of the circle is 0.28 meters above the road. The pedal is level with the center, on the left, and moves up.', 172,
          path('M14 152H306', 'fig-axis', 'stroke-width="3"') + '<circle cx="160" cy="68" r="51" stroke="var(--fig-axis)" stroke-dasharray="4 6"/>' + path('M160 68V152', 'fig-ink', 'stroke-width="2"') + path('M160 68H109', 'cobalt', 'stroke-width="6"') + arrow(109, 58, 109, 24, 'persimmon')
          + spot(160, 68) + '<circle cx="109" cy="68" r="7" fill="var(--persimmon)"/>' + word(134, 89, '0.17 m') + word(168, 140, '0.28 m', 'start') + word(94, 73, 'pedal', 'end') + word(290, 145, 'road')),
        answer: {
          kind: 'slots',
          template: S`$h = {0} \sin({1}\, t) + {2}$`,
          tiles: ['0.17', '0.28', '0.45', S`$3\pi$`, '1.5'],
          solution: ['0.17', S`$3\pi$`, '0.28'],
          feedback: {
            '0:0.28': S`$0.28$ m is the height of the center. The amplitude is the length of the arm.`,
            '0:0.45': S`$0.45$ m is the highest point of the pedal. The amplitude is measured from the midline.`,
            '1:1.5': S`$1.5$ counts turns per second. Each turn adds $2\pi$ to the angle.`,
            '2:0.45': S`$0.45$ m is the highest point of the pedal. The midline is the height of the center.`
          }
        },
        hint: S`How far does the angle grow in one second, in radians?`,
        reveal: S`The arm gives the amplitude $0.17$, and the center gives the midline $0.28$. In one second the angle grows by $1.5 \cdot 2\pi = 3\pi$. The pedal stays between $0.11$ m and $0.45$ m above the road.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Check the extremes',
        tests: [
          { name: 'Range', result: S`The wave stays between $D - |A|$ and $D + |A|$.` },
          { name: 'Zero amplitude', result: S`$A = 0$ leaves the flat line $y = D$, which has no smallest period.` },
          { name: 'Negative A', result: 'The wave flips over its midline. The amplitude stays positive.' },
          { name: 'Frequency', result: S`As $|B|$ grows, the period $\frac{2\pi}{|B|}$ shrinks.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read amplitude, period, shift, and midline from a formula or a graph.',
          'Build a wave that fits a highest value, lowest value, and period.',
          'Use arcsine knowing that it answers with one angle in a fixed range.'
        ]
      }
    ]
  });
})();
