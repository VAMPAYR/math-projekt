/* Card lessons for the module "calculus-3". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('calculus-3', topicId, spec);

  register('vectors', {
    objective: S`Add and scale vectors, measure their lengths, and read what the dot and cross products say about direction.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'two-walks',
        title: 'Walk to the target',
        body: S`Change how many times you walk arrow $\mathbf{u}$ and then arrow $\mathbf{v}$. Negative amounts walk backward.`,
        figure: { widget: 'linear.combination', params: { a: 1, b: -0.5, kind: false }, controls: ['a', 'b'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'reach' }, prompt: 'Finish your walk on the target.' },
        reveal: S`Two of $\mathbf{u}$ and two of $\mathbf{v}$ end on the target. Each arrow is a fixed step with a length and a direction. You chose only how much of each to take.`
      },
      {
        type: 'predict', id: 'double-both',
        title: 'Double both amounts',
        body: S`Now you take one $\mathbf{u}$ and then one $\mathbf{v}$.`,
        question: 'You double both amounts. Where does the walk end?',
        figure: { widget: 'linear.combination', params: { a: 1, b: 1, kind: false }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Twice as far along the same line from the start', correct: true, feedback: S`Both legs stretch by the same factor, so the whole triangle grows without turning.` },
            { text: 'Twice as far, in a new direction', feedback: S`A turn needs one leg to grow more than the other. Both grow by the same factor here.` },
            { text: 'At the same point, by a longer route', feedback: S`A longer step in the same direction cannot cancel. Watch where the path ends.` }
          ]
        },
        then: { set: { a: 2, b: 2 }, animate: 'glide' },
        reveal: S`Doubling both amounts doubles the result: $2\mathbf{u} + 2\mathbf{v} = 2(\mathbf{u} + \mathbf{v})$.`
      },
      {
        type: 'idea', id: 'components',
        title: 'One number per axis',
        body: S`<p>A <strong>vector</strong> records a step: so much along $x$, so much along $y$. Here $\mathbf{u} = \langle 2, 0.5\rangle$ and $\mathbf{v} = \langle -1, 1\rangle$.</p><p>Add vectors component by component. Scale every component by the same number. The length comes from the right triangle: $\|\langle a, b\rangle\| = \sqrt{a^2 + b^2}$.</p>`,
        figure: { widget: 'linear.combination', params: { a: 2, b: 2, kind: false }, controls: ['a', 'b'], readout: true }
      },
      {
        type: 'check', id: 'drone',
        title: 'Three directions',
        body: S`A drone moves by $\langle 2, -3, 6\rangle$ meters: east, north, and up.`,
        question: 'How far is it from where it started, in meters?',
        answer: {
          kind: 'number', accept: [7], tolerance: 0, unit: 'm',
          verify: () => Math.hypot(2, -3, 6),
          feedback: {
            11: S`Adding the sizes $2 + 3 + 6$ measures a route along the axes. The straight distance uses squares.`,
            5: S`The components were added with their signs. Square each one first, so that $-3$ counts as $9$.`,
            49: S`$49$ is the squared distance. Take the square root.`
          }
        },
        hint: 'The right triangle rule works twice: once on the floor, then upward.',
        reveal: S`$\sqrt{2^2 + (-3)^2 + 6^2} = \sqrt{49} = 7$ m. The third component joins the sum of squares exactly like the other two.`
      },
      {
        type: 'discover', id: 'shadow-zero',
        title: 'Cast no shadow',
        body: S`The thick bar is the shadow of $\mathbf{v}$ on the line of $\mathbf{u}$. The readout finds one number in two ways. That number is the <strong>dot product</strong> of $\mathbf{u}$ and $\mathbf{v}$. Drag the arrow tips.`,
        figure: { widget: 'linear.dot-projection', params: { ux: 3, uy: 1, vx: 1, vy: 3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'perpendicular' }, prompt: 'Make the dot product zero with two nonzero arrows.' },
        reveal: S`The shadow vanishes when the arrows meet at a right angle. The component sum $u_1v_1 + u_2v_2$ reaches $0$ at the same moment.`
      },
      {
        type: 'derive', id: 'two-formulas',
        title: 'Why both counts agree',
        body: S`In the last figure, the component sum and length times shadow gave the same number. To see why, look at the triangle that the new arrow $\mathbf{u} - \mathbf{v}$ closes. It joins the two tips.`,
        figure: { widget: 'linear.dot-projection', params: { ux: 4, uy: 0, vx: 2, vy: 3, third: true }, controls: [], readout: false },
        steps: [
          { text: S`The third side of the triangle is $\mathbf{u} - \mathbf{v}$.`, why: S`Walking $\mathbf{v}$ and then $\mathbf{u} - \mathbf{v}$ ends at the tip of $\mathbf{u}$.` },
          { ask: 'What does the law of cosines say about that side?', tex: S`\|\mathbf{u}-\mathbf{v}\|^2 = \|\mathbf{u}\|^2 + \|\mathbf{v}\|^2 - 2\|\mathbf{u}\|\,\|\mathbf{v}\|\cos\theta`, why: S`Here $\theta$ is the angle between the two arrows.` },
          { tex: S`\|\mathbf{u}-\mathbf{v}\|^2 = \|\mathbf{u}\|^2 + \|\mathbf{v}\|^2 - 2(u_1v_1 + u_2v_2)`, why: S`Expand $(u_1-v_1)^2 + (u_2-v_2)^2$ and collect the squares.` },
          { ask: 'Compare the two lines.', tex: S`u_1v_1 + u_2v_2 = \|\mathbf{u}\|\,\|\mathbf{v}\|\cos\theta`, why: 'The squared lengths cancel. The component sum is length times shadow.' }
        ]
      },
      {
        type: 'define', id: 'dot-product',
        title: 'The dot product',
        term: 'Dot product',
        symbol: S`$\mathbf{u}\cdot\mathbf{v}$`,
        statement: S`$\mathbf{u}\cdot\mathbf{v} = u_1v_1 + u_2v_2 + u_3v_3$. It equals $\|\mathbf{u}\|\,\|\mathbf{v}\|\cos\theta$, where $\theta$ is the angle between the vectors.`,
        hypotheses: ['Both vectors have the same number of components.', 'The angle formula needs both vectors to be nonzero.', S`$\theta$ lies between $0^\circ$ and $180^\circ$.`]
      },
      {
        type: 'check', id: 'angle',
        title: 'Find an angle',
        question: S`For $\mathbf{u} = \langle 3, 4\rangle$ and $\mathbf{v} = \langle 4, 3\rangle$, fill in the cosine of the angle between them.`,
        answer: {
          kind: 'slots',
          template: S`$\cos\theta = {0} \div {1}$`,
          tiles: ['49', '25', '24', '10'],
          solution: ['24', '25'],
          feedback: {
            '0:49': S`$49$ is $7 \cdot 7$, from adding the components first. The top is $3\cdot4 + 4\cdot3$.`,
            '1:10': S`$10$ is the sum of the two lengths. The bottom is their product.`,
            '1:49': S`Each arrow has length $5$. Multiply the two lengths.`,
            '0:25': S`$25$ is the product of the lengths, which belongs below. The top is the dot product.`
          }
        },
        hint: 'The top is the component sum. The bottom is the product of two lengths.',
        reveal: S`$\mathbf{u}\cdot\mathbf{v} = 12 + 12 = 24$ and each length is $5$, so $\cos\theta = 24/25$. The angle is about $16^\circ$.`
      },
      {
        type: 'counterexample', id: 'no-cancel',
        title: 'Cancel nothing',
        claim: S`If $\mathbf{u}\cdot\mathbf{v} = \mathbf{u}\cdot\mathbf{w}$ and $\mathbf{u} \neq \mathbf{0}$, then $\mathbf{v} = \mathbf{w}$.`,
        body: S`Here $\mathbf{u} = \langle 2, 1\rangle$, $\mathbf{v} = \langle 1, 2\rangle$, and $\mathbf{u}\cdot\mathbf{v} = 4$.`,
        figure: { widget: 'linear.dot-projection', params: { ux: 2, uy: 1, vx: 1, vy: 2 }, controls: [], readout: true },
        answer: {
          kind: 'manipulate',
          goal: { all: [
            { state: 'dot', near: 4, tolerance: 0.01 }, { state: 'ux', is: 2 }, { state: 'uy', is: 1 },
            { any: [{ state: 'vx', between: [1.25, 4.5] }, { state: 'vx', between: [-4.5, 0.75] }] }
          ] },
          solution: { ux: 2, uy: 1, vx: 2, vy: 0 },
          prompt: S`Keep $\mathbf{u}$. Drag $\mathbf{v}$ to a new place $\mathbf{w}$ where the dot product is again $4$.`
        },
        hint: S`Slide the tip of $\mathbf{v}$ at right angles to $\mathbf{u}$. Try $\langle 2, 0\rangle$.`,
        reveal: S`Every tip on one line across $\mathbf{u}$ casts the same shadow.`,
        drops: S`A dot product sees only the part of $\mathbf{v}$ along $\mathbf{u}$. It takes products with two independent directions to fix a plane vector.`
      },
      {
        type: 'idea', id: 'cross',
        title: 'A product that points',
        body: S`<p>In three dimensions the <strong>cross product</strong> $\mathbf{u}\times\mathbf{v}$ is a new vector.</p><p>It is perpendicular to both $\mathbf{u}$ and $\mathbf{v}$. Its length is the area of their parallelogram, $\|\mathbf{u}\|\,\|\mathbf{v}\|\sin\theta$. Curl the fingers of your right hand from $\mathbf{u}$ to $\mathbf{v}$: your thumb gives the direction.</p>`
      },
      {
        type: 'check', id: 'floor-area',
        title: 'Read the floor',
        body: S`$\mathbf{u} = \langle 4, 0, 0\rangle$ and $\mathbf{v} = \langle 1, 3, 0\rangle$ lie flat on the floor. The $z$ axis points up.`,
        question: S`What is $\mathbf{u}\times\mathbf{v}$?`,
        figure: { widget: 'linear.matrix-grid', params: { a: 4, c: 0, b: 1, d: 3, ask: true, showLetter: false, showMatrix: false, firstName: '\\mathbf{u}', secondName: '\\mathbf{v}' }, controls: [], readout: false, locked: true, caption: 'The floor, seen from above.' },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\langle 0, 0, 12\rangle$`, correct: true, feedback: S`Base $4$ and height $3$ give area $12$, and the right hand points up.` },
            { text: S`$\langle 0, 0, -12\rangle$`, feedback: S`That is $\mathbf{v}\times\mathbf{u}$. Turning from $\mathbf{u}$ toward $\mathbf{v}$ is counterclockwise seen from above.` },
            { text: S`$\langle 4, 0, 0\rangle$`, feedback: S`This multiplies matching components. The cross product must be perpendicular to $\mathbf{u}$.` },
            { text: S`$4$`, feedback: S`$4$ is the dot product, a number. The cross product is a vector.` }
          ]
        },
        hint: 'Find the area of the parallelogram first, then its direction.',
        reveal: S`The parallelogram has base $4$ and height $3$. The vector of that length standing on the floor is $\langle 0, 0, 12\rangle$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Check the extremes',
        body: S`Drag $\mathbf{v}$ to try the first two cases.`,
        figure: { widget: 'linear.dot-projection', params: { ux: 3, uy: 0, vx: 2, vy: 2 }, controls: [], readout: false },
        tests: [
          { name: 'Same direction', result: S`$\theta = 0$: the dot product is $\|\mathbf{u}\|\,\|\mathbf{v}\|$ and the cross product is $\mathbf{0}$.` },
          { name: 'Right angle', result: 'The dot product is zero. For arrows of these lengths, the cross product is as long as it can be.' },
          { name: 'Lengths', result: S`$\|\mathbf{u}+\mathbf{v}\| \le \|\mathbf{u}\| + \|\mathbf{v}\|$, with equality when both point the same way or one is zero.` }
        ]
      },
      {
        type: 'check', id: 'sled',
        title: 'Pull a sled',
        body: S`You pull a sled $5$ m along level ground with a steady $40$ N. The rope makes $60^\circ$ with the ground.`,
        question: 'How much work does the rope do, in joules?',
        answer: {
          kind: 'number', accept: [100], tolerance: 0.5, unit: 'J',
          verify: () => 40 * Math.cos(Math.PI / 3) * 5,
          feedback: {
            20: S`$20$ N is the part of the pull along the ground. Multiply it by the $5$ m.`,
            200: S`That counts all $40$ N. Only the part of the pull along the ground does work.`,
            173: S`That uses $\sin 60^\circ$, the upward part of the pull. The motion is horizontal.`,
            173.2: S`That uses $\sin 60^\circ$, the upward part of the pull. The motion is horizontal.`
          }
        },
        hint: S`Work is force dotted with displacement.`,
        reveal: S`The force has shadow $40\cos 60^\circ = 20$ N along the motion, so the work is $20 \cdot 5 = 100$ J.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Add, scale, and measure vectors in two and three dimensions.',
          'Use the dot product to find shadows, angles, work, and right angles.',
          'Use the cross product to get a perpendicular direction and a parallelogram area.'
        ]
      }
    ]
  });

  register('limits-several-variables', {
    objective: S`Disprove a limit of two variables with two paths, prove one with a bound, and tell continuity from partial derivatives.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'choose-a-road',
        title: 'Choose your road',
        body: S`You walk toward the origin, where $f = \dfrac{2xy}{x^2+y^2}$ is not defined. Drag the far end of your path to change its direction, then press Approach.`,
        figure: { widget: 'multi.path-limit', params: { f: 'ratio', path: 'line', angle: 20 }, controls: ['s'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'negative' }, prompt: S`Find a path whose values head below $-0.5$.` },
        reveal: S`Along a straight line the value never changes, yet each direction keeps its own value. Arriving at one point, $f$ can head toward different numbers.`
      },
      {
        type: 'predict', id: 'all-lines-zero',
        title: 'Every line agrees',
        body: S`A new function, $f = \dfrac{2x^2y}{x^4+y^2}$, approaches $0$ along every straight line into the origin.`,
        question: 'Must it also approach zero along a curved path?',
        figure: { widget: 'multi.path-limit', params: { f: 'trap', path: 'line', angle: 30, s: 0.6 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, a curve can end at a different value', correct: true, feedback: S`Lines are only some of the ways in. The parabola $y = x^2$ keeps $f$ at $1$.` },
            { text: 'Yes, lines cover every direction', feedback: S`Lines cover every direction, but a curve can change direction on the way in. Watch the parabola.` },
            { text: 'Yes, because the function is a ratio of polynomials', feedback: S`A ratio of polynomials is continuous where its denominator is nonzero. At the origin this denominator is zero.` }
          ]
        },
        then: { set: { path: 'parabola', k: 1, s: 0.3 }, animate: 'glide' },
        reveal: S`On $y = x^2$, $f = \dfrac{2x^4}{2x^4} = 1$ all the way in, while every line gives $0$. So $f$ has no limit at the origin.`
      },
      {
        type: 'idea', id: 'all-ways',
        title: 'All ways in',
        body: S`<p>In one variable you approach a point from two sides. In two variables there are endlessly many routes: lines, parabolas, spirals.</p><p>A <strong>limit</strong> $L$ exists when $f$ is close to $L$ at <em>every</em> nearby point. The route does not matter.</p><p>So two routes that head to different values disprove a limit. Agreeing routes, however many you try, do not prove one.</p>`,
        figure: { widget: 'multi.path-limit', params: { f: 'trap', path: 'parabola', k: -1, s: 0.5 }, controls: ['s'], readout: true }
      },
      {
        type: 'check', id: 'what-disproves',
        title: 'What counts as evidence',
        question: 'Which findings show that a limit does not exist? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: 'Two paths give different limits', correct: true, feedback: S`One more finding counts. Could a single $L$ be close to two different numbers?` },
            { text: 'Along one path the values do not settle at all', correct: true, feedback: S`One more finding counts. A limit forces every path to settle on it, so one path that never settles is enough.` },
            { text: S`Every line gives the value $3$`, feedback: S`Agreement on lines leaves all the curves untested. It suggests $3$ and proves nothing.` },
            { text: S`Two paths both give $0$`, feedback: S`Two agreeing paths are consistent with a limit of $0$ and also with no limit.` }
          ]
        },
        hint: 'Ask what a limit would force each path to do.',
        reveal: 'Paths can only refute. To confirm a limit you must control all nearby points at once.'
      },
      {
        type: 'check', id: 'along-a-line',
        title: 'Walk one line',
        question: S`Along the line $y = 2x$, what value does $\dfrac{x^2-y^2}{x^2+y^2}$ approach at the origin?`,
        answer: {
          kind: 'number', accept: [-0.6], tolerance: 0.001,
          verify: () => (1 - 4) / (1 + 4),
          feedback: {
            0.6: S`Substitute carefully: $x^2 - y^2 = x^2 - 4x^2$ is negative.`,
            0: S`Top and bottom both go to $0$, but their ratio stays fixed on the line. Substitute $y = 2x$ first.`
          }
        },
        hint: S`Replace $y$ by $2x$ and cancel $x^2$.`,
        reveal: S`$\dfrac{x^2 - 4x^2}{x^2 + 4x^2} = -\dfrac{3}{5}$. Along $y = 0$ the value is $1$, so this function has no limit there.`
      },
      {
        type: 'derive', id: 'squeeze',
        title: 'Trap the function',
        body: S`Show that $g = \dfrac{x^2y}{x^2+y^2}$ approaches $0$ from every side.`,
        figure: { widget: 'multi.path-limit', params: { f: 'tame', path: 'line', angle: 60, s: 0.6 }, controls: ['s'], readout: true },
        steps: [
          { text: S`Away from the origin, $\dfrac{x^2}{x^2+y^2}$ lies between $0$ and $1$.`, why: 'The top is one of the two nonnegative terms in the bottom.' },
          { ask: S`What does that say about $|g|$?`, tex: S`0 \le |g(x,y)| \le |y|`, why: S`$g$ is that fraction times $y$.` },
          { tex: S`|y| \to 0 \text{ as } (x,y) \to (0,0)`, why: S`$|y|$ is never larger than the distance to the origin.` },
          { ask: 'Finish the argument.', tex: S`\lim_{(x,y)\to(0,0)} g(x,y) = 0`, why: 'The squeeze theorem: the bound holds at every nearby point, whatever path reaches it.' }
        ]
      },
      {
        type: 'define', id: 'limit',
        title: 'The definition',
        term: 'Limit',
        symbol: S`$f(x,y) \to L$`,
        statement: S`$f(x,y) \to L$ as $(x,y) \to (a,b)$ when every $\varepsilon > 0$ has a $\delta > 0$ such that $|f(x,y) - L| < \varepsilon$ whenever the point is within $\delta$ of $(a,b)$ and differs from it.`,
        hypotheses: [S`Only points in the domain of $f$ count.`, S`Domain points come arbitrarily close to $(a,b)$.`, S`The value $f(a,b)$ plays no part.`]
      },
      {
        type: 'check', id: 'fill-the-hole',
        title: 'Fill the hole',
        body: S`$h(x,y) = \dfrac{\sin\big(3(x^2+y^2)\big)}{x^2+y^2}$ is undefined at the origin. A function is <strong>continuous</strong> at a point when its limit there equals its value.`,
        question: S`Which value of $h(0,0)$ makes $h$ continuous?`,
        answer: {
          kind: 'number', accept: [3], tolerance: 0,
          verify: () => Math.round(Math.sin(3e-8) / 1e-8),
          feedback: {
            1: S`$\sin t / t \to 1$ needs the same $t$ above and below. Here the sine holds $3t$.`,
            0: S`The top goes to $0$, but so does the bottom. Compare how fast they shrink.`
          }
        },
        hint: S`Set $t = x^2 + y^2$. It goes to $0$ along every path.`,
        reveal: S`With $t = x^2+y^2 \to 0^+$, $\dfrac{\sin 3t}{t} = 3 \cdot \dfrac{\sin 3t}{3t} \to 3$. The function depends on position only through $t$, so one limit covers every path.`
      },
      {
        type: 'counterexample', id: 'partials-not-enough',
        title: 'Two slopes are not enough',
        claim: 'If both partial derivatives exist at a point, the function is continuous there.',
        body: S`A <strong>partial derivative</strong> is the slope along one axis. This surface, $\frac{xy}{x^2+y^2}$ with $0$ at the origin, is flat along both axes, so both are $0$ there. Drag the starts of the two paths.`,
        figure: { widget: 'lab.two-paths', params: { surface: 'ridge', a: 20, b: 290 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'widest' }, prompt: 'Make the two arrival heights differ as much as possible.' },
        hint: S`Try one path along $y = x$ and the other along $y = -x$.`,
        reveal: S`The paths arrive at $\tfrac12$ and $-\tfrac12$, while the value at the origin is $0$.`,
        drops: S`Partial derivatives test only two lines through the point. Continuity is a claim about every approach.`
      },
      {
        type: 'idea', id: 'differentiable',
        title: 'Flat when magnified',
        body: S`<p>A stronger property repairs this. $f$ is <strong>differentiable</strong> at a point when one plane fits so well that the error divided by the distance goes to $0$, from every side.</p><p>A differentiable function is continuous. Write $f_x$ and $f_y$ for the partial derivatives along $x$ and $y$. If both exist nearby and are continuous at the point, then $f$ is differentiable there.</p>`
      },
      {
        type: 'check', id: 'order-the-logic',
        title: 'Chain the properties',
        question: 'Order the properties so that each one guarantees the next.',
        answer: {
          kind: 'order',
          items: [
            'Both partial derivatives are continuous near the point',
            'The function is differentiable at the point',
            'The function is continuous at the point',
            S`The limit at the point exists`
          ],
          feedback: {
            0: 'Start with the condition that guarantees all the others.',
            1: 'Continuous partials give a good plane fit. The fit is the next property down.',
            2: 'A good plane fit forces the values to approach the value at the point.',
            3: 'Continuity is a limit plus the matching value, so the bare limit is weaker.'
          }
        },
        reveal: S`Each property gives the next one, and no step can be reversed. For example, $\sqrt{x^2+y^2}$ is continuous at the origin but has a sharp tip there, so it is not differentiable.`
      },
      {
        type: 'limits', id: 'habits',
        title: 'Work in this order',
        tests: [
          { name: 'Substitute', result: 'A combination of continuous functions, with a nonzero denominator, has its limit equal to its value.' },
          { name: 'Suspect', result: S`At $0/0$, try the axes, lines $y = mx$, then a curve that balances the powers in the denominator.` },
          { name: 'Prove', result: S`Bound $|f - L|$ by something that shrinks to $0$ with the distance. Polar form helps when the bound holds for every angle.` },
          { name: 'A trap', result: S`A polar limit for each fixed angle is only the test along lines.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Disprove a limit with two paths that disagree.',
          'Prove a limit with a bound that works at every nearby point.',
          'Say why partial derivatives alone do not give continuity or a tangent plane.'
        ]
      }
    ]
  });

  register('partial-derivatives', {
    objective: S`Read partial derivatives as slopes of slices, build the tangent plane, and classify flat points with the second derivative test.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'level-the-plane',
        title: 'Level the plane',
        body: S`A flat plane touches a hill at one point. Drag that point across the floor until the plane is level.`,
        figure: { widget: 'lab.tangent-plane', params: { surface: 'hill', px: 0.9, py: -0.7, gradient: false }, controls: ['slices'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'level' }, prompt: 'Find the point where the plane is flat.' },
        reveal: S`At the summit both slopes, $f_x$ and $f_y$, are zero. Anywhere else the plane tilts, and the two numbers say how much in each direction.`
      },
      {
        type: 'predict', id: 'step-east',
        title: 'Step east',
        body: S`The point stands at $(0.5, -0.4)$ on the hill. East is the direction of increasing $x$.`,
        question: S`Here $f_x \approx -0.67$. One small step east goes where?`,
        figure: { widget: 'lab.tangent-plane', params: { surface: 'hill', px: 0.5, py: -0.4, gradient: false }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Downhill', correct: true, feedback: 'A negative slope along x means the height falls as x grows.' },
            { text: 'Uphill', feedback: S`Uphill would need $f_x > 0$. The summit is at $x = 0$, behind you.` },
            { text: 'Level', feedback: S`Level would need $f_x = 0$.` }
          ]
        },
        then: { set: { px: 1.2 }, animate: 'glide' },
        reveal: S`You moved east with $y$ held fixed, and the height dropped. That walk traces one slice of the surface.`
      },
      {
        type: 'idea', id: 'freeze-one',
        title: 'Freeze one variable',
        body: S`<p>The <strong>partial derivative</strong> $f_x$ is the slope of the slice where $y$ stays fixed. To compute it, treat $y$ as a constant and differentiate in $x$. For $f_y$, swap the roles.</p><p>Drag the point and watch each slice and its slope.</p>`,
        figure: { widget: 'lab.tangent-plane', params: { surface: 'waves', px: 0.4, py: 0.3, gradient: false }, controls: ['surface', 'slices'], readout: true }
      },
      {
        type: 'check', id: 'two-slopes',
        title: 'Differentiate twice over',
        question: S`For $f = x^3y^2 + 5y$, fill in both partial derivatives.`,
        answer: {
          kind: 'slots',
          template: S`$f_x = {0} , \qquad f_y = {1}$`,
          tiles: [S`$2x^3y + 5$`, S`$3x^2y^2$`, S`$3x^2y^2 + 5$`, S`$6x^2y$`],
          solution: [S`$3x^2y^2$`, S`$2x^3y + 5$`],
          feedback: {
            '0:$3x^2y^2 + 5$': S`In $f_x$ the term $5y$ is a constant, so it differentiates to $0$.`,
            '0:$2x^3y + 5$': S`That is $f_y$. For $f_x$, differentiate the power of $x$ and hold $y$ fixed.`,
            '0:$6x^2y$': S`That differentiates in both variables, one after the other. $f_x$ changes only $x$.`,
            '1:$6x^2y$': S`That is a second derivative. $f_y$ keeps $x^3$ as a constant factor.`,
            '1:$3x^2y^2$': S`$f_y$ differentiates the power of $y$ and keeps $x^3$.`,
            '1:$3x^2y^2 + 5$': S`The $5$ is right. The $3x^2$ comes from differentiating in $x$, so keep $x^3$ and differentiate $y^2$.`
          }
        },
        hint: 'Cover one variable with your thumb and call it a number.',
        reveal: S`In $f_x$, $y^2$ is a constant factor: $3x^2y^2$. In $f_y$, $x^3$ is the constant: $2x^3y + 5$.`
      },
      {
        type: 'check', id: 'mixed',
        title: 'Mix the order',
        body: S`Differentiate again to get second partials. $f_{xy}$ means first in $x$, then in $y$. When the second partials are continuous, the order does not matter.`,
        question: S`For $f = x^3y^2$, what is $f_{yx}$ at the point $(1, 2)$?`,
        answer: {
          kind: 'number', accept: [12], tolerance: 0,
          verify: () => 6 * 1 ** 2 * 2,
          feedback: {
            4: S`That is $f_y = 2x^3y$ at the point. Differentiate it once more, in $x$.`,
            24: S`That is $f_{xx} = 6xy^2$. Differentiate once in each variable.`,
            2: S`That is $f_{yy} = 2x^3$. One of the two steps must be in $x$.`
          }
        },
        hint: S`Start with $f_y = 2x^3y$.`,
        reveal: S`$f_y = 2x^3y$, then $f_{yx} = 6x^2y = 12$. Starting from $f_x = 3x^2y^2$ gives $6x^2y$ too.`
      },
      {
        type: 'define', id: 'tangent-plane',
        title: 'The tangent plane',
        term: 'Tangent plane',
        statement: S`The tangent plane at $(a,b)$ is $z = f(a,b) + f_x(a,b)(x-a) + f_y(a,b)(y-b)$. The vector $\nabla f = \langle f_x, f_y\rangle$ collects the two slopes and is called the gradient.`,
        hypotheses: [S`$f$ is differentiable at $(a,b)$.`, S`The plane approximates $f$ only near $(a,b)$.`]
      },
      {
        type: 'check', id: 'estimate-nearby',
        title: 'Use the plane',
        body: S`Let $f = x^2 + y^2$. At $(1,2)$ the value is $5$ and the slopes are $2$ and $4$.`,
        question: S`What does the tangent plane predict for $f(1.1, 1.9)$?`,
        answer: {
          kind: 'number', accept: [4.8], tolerance: 0.001,
          verify: () => 5 + 2 * 0.1 + 4 * -0.1,
          feedback: {
            5.6: S`The $y$ step is $-0.1$, because $y$ went down.`,
            4.82: S`That is the true value. The plane predicts it to within $0.02$.`
          }
        },
        hint: S`Add $f_x$ times the $x$ step and $f_y$ times the $y$ step to $5$.`,
        reveal: S`$5 + 2(0.1) + 4(-0.1) = 4.8$. The true value is $4.82$. The gap is $0.1^2 + 0.1^2$, much smaller than the steps.`
      },
      {
        type: 'discover', id: 'hidden-saddle',
        title: 'Hide a saddle',
        body: S`Each slider sets one second partial of $f = \tfrac12 f_{xx}x^2 + f_{xy}xy + \tfrac12 f_{yy}y^2$, which is level at the origin. At a <strong>saddle</strong>, $f$ rises in one direction and falls in another.`,
        figure: { widget: 'lab.critical-points', params: { a: 0.9, c: 0.5, b: 0, test: false }, controls: ['a', 'c', 'b'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'hidden' }, prompt: S`Keep $f_{xx}$ and $f_{yy}$ positive and still make a saddle.` },
        reveal: S`A large $f_{xy}$ bends the surface down along a diagonal, although both axis slices curve up. You must test all directions, and the axes are only two of them.`
      },
      {
        type: 'derive', id: 'why-d',
        title: 'Where the test comes from',
        body: S`Take a flat point where the second partials are continuous, and a small step $(h,k)$. Write $a = f_{xx}$, $b = f_{xy}$, $c = f_{yy}$.`,
        steps: [
          { text: S`Near the point, $f$ changes by about $\tfrac12\left(ah^2 + 2bhk + ck^2\right)$.`, why: 'The first derivatives vanish, so the second-order terms lead.' },
          { ask: S`Complete the square in $h$, assuming $a \neq 0$.`, tex: S`ah^2 + 2bhk + ck^2 = a\left(h + \tfrac{b}{a}k\right)^2 + \tfrac{ac - b^2}{a}k^2`, why: 'Expand the right side to check it.' },
          { tex: S`D = ac - b^2`, why: 'This number decides whether the two squares carry the same sign.' },
          { ask: S`What happens when $D > 0$?`, text: S`Both squares share the sign of $a$: a minimum if $a > 0$, a maximum if $a < 0$.`, why: S`A sum of two positive squares is positive for every step except zero.` },
          { text: S`When $D < 0$ the two squares have opposite signs, so the point is a saddle.`, why: S`Some steps go up and others go down. If $a = 0$, the form is $k(2bh + ck)$, which also takes both signs.` }
        ]
      },
      {
        type: 'check', id: 'classify',
        title: 'Classify the point',
        question: S`What kind of point is the origin for $f = x^2 + 4xy + y^2$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'A saddle', correct: true, feedback: S`$D = 2\cdot2 - 4^2 = -12$. Along $y = -x$ the function is $-2x^2$.` },
            { text: 'A minimum', feedback: S`Both pure terms curve up, but try $y = -x$: the value is $-2x^2$.` },
            { text: 'A maximum', feedback: S`Along the $x$ axis the function is $x^2$, which rises.` },
            { text: 'The test cannot decide', feedback: S`That needs $D = 0$. Here $D = -12$.` }
          ]
        },
        hint: S`Find $f_{xx}$, $f_{yy}$, and $f_{xy}$, then $D$.`,
        reveal: S`$f_{xx} = f_{yy} = 2$ and $f_{xy} = 4$, so $D = 4 - 16 < 0$.`
      },
      {
        type: 'counterexample', id: 'd-zero',
        title: 'When D is zero',
        claim: S`A flat point with $D = 0$ is never a minimum.`,
        body: S`Look at $g = x^4 + y^4$ and $h = x^4 - y^4.$ All second partials of both vanish at the origin.`,
        question: 'What does each function have at the origin?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$g$ has a minimum, $h$ has a saddle`, correct: true, feedback: S`$g$ is positive away from the origin. $h$ is positive along $x$ and negative along $y$.` },
            { text: 'Both have minima', feedback: S`Set $x = 0$ in $h$: it becomes $-y^4$, which falls.` },
            { text: 'Both are saddles', feedback: S`$x^4 + y^4$ is never negative, so no direction goes down.` }
          ]
        },
        hint: 'Check the sign of each function along both axes.',
        reveal: S`Both have $D = 0$ and they behave differently.`,
        drops: S`The test needs $D \neq 0$. At $D = 0$ the higher-order terms decide, so you must study the function itself.`
      },
      {
        type: 'limits', id: 'where-it-stops',
        title: 'Know the limits',
        tests: [
          { name: 'Flat is not enough', result: S`$\nabla f = \mathbf{0}$ allows a minimum, a maximum, or a saddle.` },
          { name: 'Corners and tips', result: S`$\sqrt{x^2+y^2}$ has its minimum at the origin, where neither partial derivative exists.` },
          { name: 'Edges', result: 'On a region with a boundary, the largest value can sit on the edge, where the slopes need not vanish.' },
          { name: 'Units', result: S`$f_x$ carries the units of $f$ divided by those of $x$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Compute a partial derivative by holding the other variables fixed.',
          'Estimate a nearby value with the tangent plane.',
          S`Classify a flat point with $D = f_{xx}f_{yy} - f_{xy}^2$, and say when the test is silent.`
        ]
      }
    ]
  });

  register('constrained-optimization', {
    objective: S`Find the largest and smallest values on a curve or a closed region, and explain why the two gradients line up there.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'highest-on-track',
        title: 'Stay on the track',
        body: S`You may stand only on the ellipse. Your score is $x + 2y$, and each straight line joins points with equal score. On the yellow part of the track the score is higher than yours. Drag your point around.`,
        figure: { widget: 'multi.lagrange', params: { aim: 'plane', track: 'ellipse', t: 130, arrows: false }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'max' }, prompt: 'Reach the highest score on the track.' },
        reveal: S`Off the track the score keeps rising. On the track, the best point is the last one the score lines reach.`
      },
      {
        type: 'predict', id: 'how-they-meet',
        title: 'At the best point',
        body: S`The thick line is the score line through your point. Your point is about to slide to the best place on the track, and the line moves with it.`,
        question: 'How will the thick line meet the track there?',
        figure: { widget: 'multi.lagrange', params: { aim: 'plane', track: 'ellipse', t: 110, arrows: false }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It touches the track without crossing', correct: true, feedback: S`If it crossed, one side of the crossing would hold higher scores on the track.` },
            { text: 'It crosses at a right angle', feedback: S`Crossing means that a step along the track reaches a higher line.` },
            { text: 'It crosses at a shallow angle', feedback: S`Any crossing, however shallow, leaves room to climb one way.` }
          ]
        },
        then: { set: { t: 52 }, animate: 'glide' },
        reveal: S`At the top, the score line and the track share a tangent.`
      },
      {
        type: 'idea', id: 'gradients-align',
        title: 'Two arrows, one line',
        body: S`<p>Call the score $f$ and the track $g = c$. The gradient $\nabla f$ is perpendicular to the score line, and $\nabla g$ to the track.</p><p>At the best point, line and track touch, so the two gradients lie along one line:</p><p>$$\nabla f = \lambda\,\nabla g$$</p><p>The number $\lambda$ is the <strong>Lagrange multiplier</strong>. Drag the point and watch the arrows.</p>`,
        figure: { widget: 'multi.lagrange', params: { aim: 'product', track: 'circle', t: 100 }, controls: ['aim', 'track'], readout: true }
      },
      {
        type: 'discover', id: 'lowest',
        title: 'Find the low point',
        body: S`The same idea in space: the path is a circle on the floor, lifted onto a tilted ramp.`,
        figure: { widget: 'lab.lagrange', params: { field: 'ramp', limit: 'circle', t: 0.94 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'lowest' }, prompt: 'Move to the lowest point of the path.' },
        reveal: S`The gradients line up again, now pointing in opposite directions. The equation covers both ends: $\lambda$ changes sign.`
      },
      {
        type: 'check', id: 'circle-max',
        title: 'Solve it yourself',
        question: S`What is the largest value of $x + y$ on the circle $x^2 + y^2 = 18$?`,
        answer: {
          kind: 'number', accept: [6], tolerance: 0,
          verify: () => Math.sqrt(2 * 18),
          feedback: {
            18: S`$18$ is the constraint value. Find the point first, then add its coordinates.`,
            3: S`$3$ is each coordinate. The question asks for $x + y$.`,
            4.24: S`$\sqrt{18} \approx 4.24$ is the radius. The sum has that value on an axis. Between the axes it is larger.`,
            4.243: S`$\sqrt{18} \approx 4.243$ is the radius. The sum has that value on an axis. Between the axes it is larger.`
          }
        },
        hint: S`$\langle 1,1\rangle = \lambda\langle 2x, 2y\rangle$ tells you how $x$ and $y$ compare.`,
        reveal: S`The equations give $x = y = \dfrac{1}{2\lambda}$. The constraint gives $x = y = 3$ at the top, so the maximum is $6$.`
      },
      {
        type: 'define', id: 'theorem',
        title: 'The multiplier theorem',
        term: 'Lagrange condition',
        symbol: S`$\nabla f = \lambda\nabla g$`,
        statement: S`If $f$ has a local maximum or minimum at $P$ among the points with $g = c$, then $\nabla f(P) = \lambda\,\nabla g(P)$ for some number $\lambda$.`,
        hypotheses: [S`$f$ and $g$ have continuous partial derivatives near $P$.`, S`$\nabla g(P) \neq \mathbf{0}$.`, S`$P$ lies on the constraint $g = c$.`]
      },
      {
        type: 'derive', id: 'why-parallel',
        title: 'Why it holds',
        body: S`Because $\nabla g(P) \neq \mathbf{0}$, the constraint is a smooth curve near $P$. Walk along it with position $\mathbf{r}(t)$, passing $P$ at $t = 0$ with $\mathbf{r}'(0) \neq \mathbf{0}$.`,
        figure: { widget: 'multi.lagrange', params: { aim: 'plane', track: 'ellipse', t: 52.125 }, controls: [], readout: false, locked: true },
        steps: [
          { text: S`The value along your walk, $f(\mathbf{r}(t))$, has a local maximum or minimum at $t = 0$, so its derivative is zero there.`, why: 'This is the one-variable test.' },
          { ask: 'What does the chain rule give?', tex: S`\nabla f(P)\cdot\mathbf{r}'(0) = 0`, why: S`$\nabla f$ is perpendicular to the direction of travel.` },
          { tex: S`g(\mathbf{r}(t)) = c \;\Rightarrow\; \nabla g(P)\cdot\mathbf{r}'(0) = 0`, why: 'A constant has derivative zero.' },
          { ask: 'Two plane vectors are perpendicular to the same nonzero direction. What follows?', tex: S`\nabla f(P) = \lambda\,\nabla g(P)`, why: S`They lie on one line, and $\nabla g \neq \mathbf{0}$ so it spans that line.` }
        ]
      },
      {
        type: 'check', id: 'build-system',
        title: 'Set up the equations',
        question: S`Maximize $xy$ subject to $x + y = 10$. Complete the two gradient equations and the answer.`,
        figure: { widget: 'multi.lagrange', params: { aim: 'product', track: 'line', t: 198 }, controls: [], readout: false, locked: true, caption: S`A line like this one touches a curve of equal $xy$ at its best point.` },
        answer: {
          kind: 'slots',
          template: S`${'$'}{0} = \lambda, \quad {1} = \lambda, \quad x = {2}$`,
          tiles: ['y', 'x', '5', '10'],
          solution: ['y', 'x', '5'],
          also: [['x', 'y', '5']],
          feedback: {
            '2:10': S`$10$ is the whole sum. Both equations say $x = y$, and they share it.`
          }
        },
        hint: S`$\nabla(xy) = \langle y, x\rangle$ and $\nabla(x+y) = \langle 1, 1\rangle$.`,
        reveal: S`$y = \lambda$ and $x = \lambda$ force $x = y = 5$, with product $25$. Check a neighbor: $4 \cdot 6 = 24$.`
      },
      {
        type: 'counterexample', id: 'cusp',
        title: 'A sharp point',
        claim: 'Every constrained minimum satisfies the multiplier equation.',
        body: S`Minimize $f = x$ on the curve $y^2 = x^3$. Write the curve as $g = y^2 - x^3 = 0$. Every point of the curve has $x \ge 0$.`,
        question: 'What happens at the minimum?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`At $(0,0)$, $\nabla g = \mathbf{0}$, so no $\lambda$ works`, correct: true, feedback: S`$\nabla g = \langle -3x^2, 2y\rangle$ vanishes there, while $\nabla f = \langle 1, 0\rangle$.` },
            { text: S`At $(0,0)$ with $\lambda = 0$`, feedback: S`$\lambda = 0$ would need $\nabla f = \mathbf{0}$, but $\nabla f = \langle 1, 0\rangle$.` },
            { text: 'There is no minimum', feedback: S`$x \ge 0$ on the curve and $x = 0$ is reached at the origin.` }
          ]
        },
        hint: S`Find the point with the smallest $x$. Then compute $\nabla g$ there.`,
        reveal: 'The minimum exists, at the sharp tip of the curve.',
        drops: S`The theorem needs $\nabla g \neq \mathbf{0}$. Check the points where it vanishes separately.`
      },
      {
        type: 'counterexample', id: 'only-candidates',
        title: 'Lined up, not best',
        claim: 'Gradients line up only at the highest and lowest points of a path.',
        body: S`This path is an ellipse on the floor, lifted onto a bowl.`,
        figure: { widget: 'lab.lagrange', params: { field: 'bowl', limit: 'ellipse', t: 0.35 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'local' }, prompt: 'Line up the gradients at a point that is neither the highest nor the lowest.' },
        hint: 'The angle reaches zero at four places on this path. Compare their heights.',
        reveal: S`This point beats only its neighbors on the path.`,
        drops: S`The equation $\nabla f = \lambda\nabla g$ lists candidates. Compare the heights of all of them to find the largest and the smallest.`
      },
      {
        type: 'check', id: 'closed-region',
        title: 'Search a whole region',
        body: S`A continuous function on a closed, bounded region has a largest value. Find it for a differentiable $f$ on a disk.`,
        question: 'Put the search in order, working from the inside outward.',
        answer: {
          kind: 'order',
          items: [
            'Find the points inside where both partial derivatives vanish',
            'Find the candidates on the boundary circle',
            'Evaluate f at every candidate',
            'Keep the largest of those values'
          ],
          feedback: {
            0: 'Start in the interior, where a maximum needs a flat tangent plane.',
            1: 'The interior is done. The edge is where the gradient need not vanish.',
            2: 'Collect the numbers before you compare them.'
          }
        },
        reveal: S`No second derivative test is needed here. The largest value is attained somewhere, and it is one of the candidates.`
      },
      {
        type: 'check', id: 'budget',
        title: 'Spend a budget',
        body: S`A workshop's output is $Q = xy$, where $x$ counts machines and $y$ counts hours of labor. A machine costs 4 USD, an hour costs 1 USD, and you have 40 USD.`,
        question: 'What is the largest possible output?',
        answer: {
          kind: 'number', accept: [100], tolerance: 0,
          verify: () => { let best = 0; for (let x = 0; x <= 10; x += 0.5) best = Math.max(best, x * (40 - 4 * x)); return best; },
          feedback: {
            400: S`That sets $x = y = 20$, which costs 100 USD. Keep $4x + y = 40$.`,
            64: S`Equal amounts, $x = y = 8$, are not best when the prices differ.`
          }
        },
        hint: S`$\langle y, x\rangle = \lambda\langle 4, 1\rangle$.`,
        reveal: S`$y = 4\lambda$ and $x = \lambda$, so $y = 4x$. Then $8x = 40$ gives $x = 5$, $y = 20$, $Q = 100$. Half the money goes to each.`
      },
      {
        type: 'check', id: 'price-of-c',
        title: 'Loosen the constraint',
        body: S`The maximum $M$ of $x + y$ on $x^2 + y^2 = c$ is $M = 6$ when $c = 18.$ There $\lambda = \tfrac16$, and $\lambda$ is the rate $dM/dc$.`,
        question: S`Estimate $M$ when $c = 19$.`,
        answer: { kind: 'estimate', min: 5.5, max: 7.5, step: 0.01, value: 6.16, tolerance: 0.04, verify: () => Math.sqrt(2 * 19) },
        reveal: S`$M \approx 6 + \tfrac16 \cdot 1 \approx 6.17$. The exact value $\sqrt{38} \approx 6.16$ agrees closely. The multiplier prices one more unit of the constraint.`
      },
      {
        type: 'limits', id: 'fine-print',
        title: 'Before you trust it',
        tests: [
          { name: 'Existence', result: S`On the line $y = -x + 1$, the function $x^2$ has no maximum, so no solution of the equations can be one.` },
          { name: 'End points', result: 'A path that stops needs its end points checked too. The best value can sit there without parallel gradients.' },
          { name: 'Zero multiplier', result: S`$\lambda = 0$ means the unconstrained flat point already lies on the constraint.` },
          { name: 'Do not divide blindly', result: 'Dividing by a variable can lose the solutions where it equals zero.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Explain $\nabla f = \lambda\nabla g$ as a score line touching the constraint.`,
          'Solve the equations together with the constraint and compare candidate values.',
          'Search a closed region: interior flat points, then the boundary.'
        ]
      }
    ]
  });

  register('multiple-integrals', {
    objective: S`Build volumes and totals from thin columns, turn them into iterated integrals, and choose limits from a picture of the region.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'columns',
        title: 'Fill the dome',
        body: S`Square columns stand under a curved roof. Each is as tall as the roof above its middle. Make them thinner.`,
        figure: { widget: 'lab.double-integral', params: { n: 4, roof: 'dome', region: 'square', tag: false }, controls: ['n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'close' }, prompt: 'Get within 1 percent of the volume.' },
        reveal: S`Thinner columns follow the roof more closely. The total settles on one number, the volume under the surface.`
      },
      {
        type: 'predict', id: 'halve-width',
        title: 'Halve the width',
        body: S`With $4$ columns along each side, their sum is $28.40$. The excess over the volume is about $0.67$.`,
        question: S`With $8$ per side, how large is the excess?`,
        figure: { widget: 'lab.double-integral', params: { n: 4, roof: 'dome', region: 'square', tag: false }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`About $0.17$, a quarter`, correct: true, feedback: S`For this roof, halving the width divides the excess by four.` },
            { text: S`About $0.33$, half`, feedback: S`Each middle-height column balances its first-order error, so the excess shrinks faster.` },
            { text: S`About $0.67$, unchanged`, feedback: S`Four times as many columns follow the curve far more closely.` }
          ]
        },
        then: { set: { n: 8 }, animate: 'snap' },
        reveal: S`The sum falls to $27.90$. The excess is now $0.17$, a quarter of $0.67$.`
      },
      {
        type: 'idea', id: 'the-integral',
        title: 'The double integral',
        body: S`<p>Cut the region $R$ into small pieces of area $\Delta A$. Multiply each by the height above it and add.</p><p>The limit of these sums is the <strong>double integral</strong></p><p>$$\iint_R f\,dA$$</p><p>It adds a quantity spread over an area: volume from height, mass from density, people from population per square kilometer.</p>`,
        figure: { widget: 'lab.double-integral', params: { n: 6, roof: 'dome', region: 'disc' }, controls: ['n', 'region'], readout: true }
      },
      {
        type: 'derive', id: 'slice-the-dome',
        title: 'Slice, then add',
        body: S`The roof is $z = 2.4 - 0.3x^2 - 0.2y^2$ over $-2 \le x, y \le 2$. Cut it into slabs of fixed $x$.`,
        figure: { widget: 'lab.double-integral', params: { n: 12, roof: 'dome', region: 'square', sheet: true }, controls: [], readout: false },
        steps: [
          { ask: 'What is the area of one slice?', tex: S`A(x) = \int_{-2}^{2} \left(2.4 - 0.3x^2 - 0.2y^2\right) dy`, why: S`Inside one slice, $x$ is a constant.` },
          { tex: S`A(x) = \tfrac{128}{15} - 1.2x^2`, why: S`$9.6 - 1.2x^2 - 0.2\cdot\tfrac{16}{3} = \tfrac{128}{15} - 1.2x^2$.` },
          { ask: 'How do you add all the slices?', tex: S`V = \int_{-2}^{2} A(x)\,dx`, why: S`Each slice has thickness $dx$.` },
          { tex: S`V = \tfrac{512}{15} - \tfrac{32}{5} = \tfrac{416}{15} \approx 27.73`, why: 'This is the number the columns were approaching.' }
        ]
      },
      {
        type: 'check', id: 'iterated',
        title: 'Work inside out',
        question: S`What is $\displaystyle\int_0^2\!\int_0^3 (x + y)\,dy\,dx$?`,
        answer: {
          kind: 'number', accept: [15], tolerance: 0,
          verify: () => { let sum = 0; for (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) sum += ((i + 0.5) * 0.02 + (j + 0.5) * 0.03) * 0.02 * 0.03; return Math.round(sum * 1000) / 1000; },
          feedback: {
            5: S`That is $2 + 3$, the sum of the limits. Integrate over the whole rectangle.`,
            12: S`Check the inner step: $\int_0^3 y\,dy = 4.5$, and the term $x$ becomes $3x$.`
          }
        },
        hint: S`Integrate in $y$ first, holding $x$ fixed.`,
        reveal: S`Inside: $3x + \tfrac92$. Outside: $\int_0^2 \left(3x + \tfrac92\right)dx = 6 + 9 = 15$.`
      },
      {
        type: 'discover', id: 'sweep-region',
        title: 'Sweep a curved region',
        body: S`This region lies between $y = x^2$ and $y = 2x$. Drag the red knob along the $x$ axis and watch each strip stretch from the lower curve to the upper one.`,
        figure: { widget: 'multi.region-order', params: { region: 'lens', order: 'dydx', p: 0.15 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'half' }, prompt: 'Stop when the strips cover half the area.' },
        reveal: S`You stopped at $x = 1$. The inner limits change with $x$, and the outer limits are plain numbers: the first and last strip.`
      },
      {
        type: 'check', id: 'write-limits',
        title: 'Turn the strips',
        question: S`Cut the same region into level strips instead, for $0 \le y \le 4$. Fill in the inner limits.`,
        figure: { widget: 'multi.region-order', params: { region: 'lens', order: 'dxdy', p: 0.6, ask: true }, controls: [], readout: false },
        then: { set: { ask: false } },
        answer: {
          kind: 'slots',
          template: S`from $x = {0}$ to $x = {1}$`,
          tiles: [S`$2x$`, S`$y/2$`, S`$x^2$`, S`$\sqrt{y}$`],
          solution: [S`$y/2$`, S`$\sqrt{y}$`],
          feedback: {
            '0:$\\sqrt{y}$': S`That is the right end. At $y = 1$ it gives $1$, and the line is already at $\tfrac12$.`,
            '0:$2x$': S`$2x$ is a height, the top of an upright strip. Solve $y = 2x$ for $x$.`,
            '0:$x^2$': S`$x^2$ is a height, the bottom of an upright strip. Limits for $dx$ may depend on $y$ only.`,
            '1:$x^2$': S`The strip does end on the parabola. Solve $y = x^2$ for $x$.`,
            '1:$2x$': S`$2x$ is a height. The strip ends on the other curve, the parabola, so solve $y = x^2$ for $x$.`,
            '1:$y/2$': S`That is the left end, on the line. The strip ends on the parabola.`
          }
        },
        hint: 'Solve each boundary for x. Then read one level strip from left to right.',
        reveal: S`A level strip starts on the line, at $x = y/2$, and ends on the parabola, at $x = \sqrt{y}$. The highest strip is at $y = 4$, where the two curves meet.`
      },
      {
        type: 'discover', id: 'two-pieces',
        title: 'When one order splits',
        body: S`Switch between upright and level strips, and between the three regions.`,
        figure: { widget: 'multi.region-order', params: { region: 'lens', order: 'dydx', p: 0.55 }, controls: ['order', 'region'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'two-pieces' }, prompt: 'Find a case that needs two integrals.' },
        reveal: S`In the tent, the top edge changes formula at $x = 1$, so upright strips need two integrals. Level strips run from $x = y$ to $x = 2 - y$ and need one.`
      },
      {
        type: 'define', id: 'fubini',
        title: 'Either order',
        term: 'Fubini theorem',
        statement: S`A double integral over a region equals the iterated integral in either order, with limits that describe that same region.`,
        hypotheses: [S`$f$ is continuous on the region.`, 'The region is closed and bounded, with a piecewise smooth edge.', 'Each set of limits covers the region exactly once.']
      },
      {
        type: 'counterexample', id: 'no-swap',
        title: 'A rough integrand',
        claim: 'The two orders always give the same number.',
        body: S`For $f = \dfrac{x^2-y^2}{(x^2+y^2)^2}$ on the unit square, integrating $y$ first gives $\dfrac{\pi}{4}.$ The function blows up at the origin, and swapping $x$ with $y$ flips its sign.`,
        question: S`What does integrating $x$ first give?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$-\dfrac{\pi}{4}$`, correct: true, feedback: S`Renaming the variables turns one computation into the other with the sign reversed.` },
            { text: S`$\dfrac{\pi}{4}$`, feedback: S`Rename $x$ and $y$ in the first computation. The integrand changes sign.` },
            { text: S`$0$`, feedback: S`Antisymmetry would give zero only if the integral existed as a double integral.` }
          ]
        },
        hint: S`What happens to $f$ when you swap the letters?`,
        reveal: S`The orders give $\tfrac{\pi}{4}$ and $-\tfrac{\pi}{4}$.`,
        drops: S`$f$ is not continuous on the closed square, and $|f|$ has an infinite integral there.`
      },
      {
        type: 'check', id: 'rings',
        title: 'Add by rings',
        body: S`A disk of radius $1$ has density $\sigma = 6r$, in grams per square unit, where $r$ is the distance from the center. A thin ring has area about $2\pi r\,dr$.`,
        question: 'Which integral gives its mass?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\int_0^1 6r \cdot 2\pi r\,dr$`, correct: true, feedback: S`Density times ring area, added from the center out. The result is $4\pi$ grams.` },
            { text: S`$\int_0^1 6r\,dr$`, feedback: S`This adds densities along one radius. Outer rings hold more area.` },
            { text: S`$6r \cdot \pi$`, feedback: S`The density varies, so no single value of $r$ describes the disk.` }
          ]
        },
        hint: 'Each ring has one density. What is its mass?',
        reveal: S`$12\pi\int_0^1 r^2\,dr = 4\pi$ grams. When a quantity depends only on distance, rings are the natural pieces.`
      },
      {
        type: 'check', id: 'average-height',
        title: 'Average height',
        body: S`The dome holds a volume of $27.73$ over a square of area $16$. Picture it melting into a flat slab on the same square.`,
        question: 'How high is the slab?',
        figure: { widget: 'lab.double-integral', params: { n: 12, roof: 'dome', region: 'square' }, controls: [], readout: true },
        answer: { kind: 'estimate', min: 0, max: 3, step: 0.01, value: 1.73, tolerance: 0.1, verify: () => (416 / 15) / 16 },
        reveal: S`The average value is $\dfrac{1}{\text{area}}\iint_R f\,dA = \dfrac{27.73}{16} \approx 1.73$.`
      },
      {
        type: 'limits', id: 'sanity',
        title: 'Check your result',
        tests: [
          { name: 'Height one', result: S`$\iint_R 1\,dA$ is the area of $R$.` },
          { name: 'Sign', result: 'Where the function is negative, its columns subtract.' },
          { name: 'Limits', result: 'The outer limits are numbers. A variable left in the answer means the limits are wrong.' },
          { name: 'Symmetry', result: S`When $R$ has a mirror line, a continuous integrand with opposite values at mirror points integrates to zero.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Explain a double integral as a limit of column sums.',
          'Draw the region, pick a strip direction, and read the limits from one strip.',
          'Switch the order when the other strips give a simpler integral.'
        ]
      }
    ]
  });
})();
