/* Card lessons for the module "calculus3". Format: docs/widget-sdk.md section 5.
   These lessons assume the ideas of "calculus-3": vectors and dot and cross products, partial derivatives, and iterated integrals. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('calculus3', topicId, spec);

  register('vectors-space', {
    objective: S`Use cross and dot products to measure areas and volumes, write planes, and find distances in space.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'stretch-a-square',
        title: 'Stretch a square',
        body: S`The two arrows carry a unit square to a parallelogram. The determinant in the readout is its signed area. Drag the arrow tips.`,
        figure: { widget: 'linear.matrix-grid', params: { a: 2, c: 0.5, b: 0.5, d: 1.5, showLetter: false, firstName: '\\mathbf{u}', secondName: '\\mathbf{v}' }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'area-two' }, prompt: 'Give the parallelogram area 2 without flipping it.' },
        reveal: S`The signed area is $ad - bc$ for arrows $\langle a, c\rangle$ and $\langle b, d\rangle$. You will meet the same number inside the cross product.`
      },
      {
        type: 'predict', id: 'swap-arrows',
        title: 'Swap the arrows',
        body: S`The readout shows a signed area of $+3$. Now the two arrows trade places.`,
        question: 'What happens to the signed area?',
        figure: { widget: 'linear.matrix-grid', params: { a: 2, c: 0, b: 1, d: 1.5, showLetter: false, firstName: '\\mathbf{u}', secondName: '\\mathbf{v}' }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`It becomes $-3$`, correct: true, feedback: S`Turning from the first arrow to the second now goes clockwise.` },
            { text: S`It stays $+3$`, feedback: S`The shape covers the same floor, but the turning direction from first to second arrow reverses.` },
            { text: S`It becomes $0$`, feedback: S`Zero area needs the arrows on one line. They only trade names.` }
          ]
        },
        then: { set: { a: 1, c: 1.5, b: 2, d: 0 }, animate: 'glide' },
        reveal: S`Swapping flips the sign. In space this reads $\mathbf{v}\times\mathbf{u} = -\,\mathbf{u}\times\mathbf{v}$.`
      },
      {
        type: 'check', id: 'compute-cross',
        title: 'Compute a normal',
        body: S`The components of $\mathbf{u}\times\mathbf{v}$ are $u_2v_3 - u_3v_2$, then $u_3v_1 - u_1v_3$, then $u_1v_2 - u_2v_1$. Each is a signed area made from the other two components.`,
        question: S`Fill in $\mathbf{u}\times\mathbf{v}$ for $\mathbf{u} = \langle 1, 2, 0\rangle$ and $\mathbf{v} = \langle 0, 1, 3\rangle$.`,
        answer: {
          kind: 'slots',
          template: S`$\mathbf{u}\times\mathbf{v} = \langle {0},\; {1},\; {2} \rangle$`,
          tiles: ['6', '-3', '3', '1', '-6'],
          solution: ['6', '-3', '1'],
          feedback: {
            '1:3': S`The middle component is $u_3v_1 - u_1v_3 = 0 - 3$. Its order is easy to reverse.`,
            '0:-6': S`The first component is $u_2v_3 - u_3v_2 = 6 - 0$. You swapped the order.`
          }
        },
        hint: 'Check your result: it must have dot product zero with each input.',
        reveal: S`$\mathbf{u}\times\mathbf{v} = \langle 6, -3, 1\rangle$. Dotting with $\mathbf{u}$ gives $6 - 6 = 0$, and with $\mathbf{v}$ gives $-3 + 3 = 0$.`
      },
      {
        type: 'idea', id: 'planes',
        title: 'One normal, one plane',
        body: S`<p>A plane through $P_0$ is every point whose step from $P_0$ is perpendicular to one nonzero vector $\mathbf{n}$, the <strong>normal</strong>:</p><p>$$\mathbf{n}\cdot(\mathbf{r} - \mathbf{r}_0) = 0$$</p><p>Written out, $ax + by + cz = d$, and the normal is $\langle a, b, c\rangle$. To find $\mathbf{n}$ from three points that are not on one line, cross two edge arrows.</p>`
      },
      {
        type: 'check', id: 'three-points',
        title: 'Three points',
        question: S`Which plane passes through $(1,0,0)$, $(0,2,0)$, and $(0,0,3)$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$6x + 3y + 2z = 6$`, correct: true, feedback: S`All three points satisfy it.` },
            { text: S`$x + 2y + 3z = 6$`, feedback: S`Try $(1,0,0)$: the left side gives $1$. The intercepts sit in the denominators.` },
            { text: S`$6x + 3y + 2z = 0$`, feedback: S`That plane passes through the origin. None of the three points satisfies it.` }
          ]
        },
        hint: 'Put each point into each equation.',
        reveal: S`The edges from $(1,0,0)$ are $\langle -1,2,0\rangle$ and $\langle -1,0,3\rangle$. Their cross product is $\langle 6,3,2\rangle$, the normal.`
      },
      {
        type: 'derive', id: 'distance',
        title: 'Distance to a plane',
        body: S`The shortest route from a point $Q$ to a plane runs along the normal.`,
        figure: { widget: 'lab.planes', params: { mode: 'distance' }, controls: [], readout: false, caption: S`$P$ lies on the plane, and $Q$ is the point whose distance you want.` },
        steps: [
          { text: S`Pick any point $P$ on the plane and form the step $\overrightarrow{PQ}$.`, why: 'The step goes from the plane to the point.' },
          { ask: 'Which part of that step leaves the plane?', text: S`Its shadow along $\mathbf{n}$.`, why: 'The other part runs parallel to the plane and changes nothing.' },
          { tex: S`\text{distance} = \frac{|\mathbf{n}\cdot\overrightarrow{PQ}|}{\|\mathbf{n}\|}`, why: 'Dot with a unit normal and drop the sign.' },
          { ask: S`Rewrite it for the plane $ax+by+cz = d$ and $Q = (x_0,y_0,z_0)$.`, tex: S`\text{distance} = \frac{|ax_0 + by_0 + cz_0 - d|}{\sqrt{a^2+b^2+c^2}}`, why: S`If $P$ has position $\mathbf{p}$, then $\mathbf{n}\cdot\mathbf{p} = d$ because $P$ lies on the plane.` }
        ]
      },
      {
        type: 'check', id: 'from-origin',
        title: 'From the origin',
        question: S`How far is the origin from $6x + 3y + 2z = 6$? Give 3 decimals.`,
        answer: {
          kind: 'number', accept: [0.857], tolerance: 0.001,
          verify: () => 6 / Math.hypot(6, 3, 2),
          feedback: {
            6: S`$6$ is the right side $d$. Divide by the length of the normal.`,
            0.122: S`Divide by $\sqrt{6^2+3^2+2^2} = 7$, not by the sum of squares.`
          }
        },
        hint: S`The length of $\langle 6,3,2\rangle$ is $7$.`,
        reveal: S`$\dfrac{|0 - 6|}{7} = \dfrac{6}{7} \approx 0.857$.`
      },
      {
        type: 'define', id: 'triple',
        title: 'Volume of a box',
        term: 'Scalar triple product',
        symbol: S`$\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})$`,
        statement: S`Its absolute value is the volume of the slanted box with edges $\mathbf{u}, \mathbf{v}, \mathbf{w}.$ It is the base area $\|\mathbf{v}\times\mathbf{w}\|$ times the height of $\mathbf{u}$ along the normal.`,
        hypotheses: ['The three vectors live in three dimensions.', 'The sign records the orientation of the triple.', 'Zero means the three vectors lie in one plane.']
      },
      {
        type: 'check', id: 'box-volume',
        title: 'Estimate a box',
        body: S`A slanted box has edges $\mathbf{v} = \langle 2,0,0\rangle$, $\mathbf{w} = \langle 1,3,0\rangle$, and $\mathbf{u} = \langle 1,1,2\rangle$.`,
        question: 'What is its volume?',
        figure: { widget: 'linear.matrix-grid', params: { a: 2, c: 0, b: 1, d: 3, ask: true, showLetter: false, showMatrix: false, firstName: '\\mathbf{v}', secondName: '\\mathbf{w}' }, controls: [], readout: false, locked: true, caption: S`The base of the box, seen from above. The edge $\mathbf{u}$ rises $2$ above it.` },
        answer: { kind: 'estimate', min: 0, max: 24, step: 1, value: 12, tolerance: 1, verify: () => 2 * 3 * 2 },
        reveal: S`The base is a parallelogram of area $2 \cdot 3 = 6$ on the floor. The height is the third component, $2$. Volume $6 \cdot 2 = 12$, whatever the lean.`
      },
      {
        type: 'counterexample', id: 'skew',
        title: 'Lines that pass',
        claim: 'Two lines in space that never meet must be parallel.',
        body: S`Take the line $(t, 0, 0)$ and the line $(0, 1, s)$. One runs along $x$, the other along $z$.`,
        question: 'What is the shortest distance between them?',
        answer: {
          kind: 'number', accept: [1], tolerance: 0,
          verify: () => { let best = Infinity; for (let t = -20; t <= 20; t++) for (let s = -20; s <= 20; s++) best = Math.min(best, Math.hypot(t / 10, 1, s / 10)); return best; },
          feedback: { 0: 'Zero would mean they meet. One line has y = 0 everywhere and the other y = 1.' }
        },
        hint: 'Which coordinate can neither line change?',
        reveal: S`The lines differ in direction and stay $1$ apart. They are called skew. In general, cross the two directions to get a common normal, then take the shadow on it of any step joining the lines.`,
        drops: S`The claim needs the lines to lie in one plane. In space, two directions can miss each other.`
      },
      {
        type: 'limits', id: 'rules',
        title: 'Rules that fail',
        tests: [
          { name: 'Self product', result: S`$\mathbf{u}\times\mathbf{u} = \mathbf{0}$: a parallelogram with no width.` },
          { name: 'Order', result: S`$\mathbf{u}\times\mathbf{v} = -\,\mathbf{v}\times\mathbf{u}$.` },
          { name: 'Brackets', result: S`$(\hat{\imath}\times\hat{\imath})\times\hat{\jmath} = \mathbf{0}$, while $\hat{\imath}\times(\hat{\imath}\times\hat{\jmath}) = -\hat{\jmath}$.` },
          { name: 'Dimension', result: S`$\|\mathbf{u}\times\mathbf{v}\|$ is an area and the triple product is a volume.` }
        ]
      },
      {
        type: 'check', id: 'wrench',
        title: 'Turn a wrench',
        body: S`You push with $80$ N at the end of a $0.25$ m wrench, at $30^\circ$ to the handle. The turning effect is the torque $\mathbf{r}\times\mathbf{F}$.`,
        question: 'How large is the torque, in newton meters?',
        answer: {
          kind: 'number', accept: [10], tolerance: 0.01, unit: 'N·m',
          verify: () => 0.25 * 80 * Math.sin(Math.PI / 6),
          feedback: {
            20: S`That takes the whole force. Only the part across the handle turns the bolt: use $\sin 30^\circ$.`,
            17.32: S`You used $\cos 30^\circ$, the part along the handle. It only pushes into the bolt.`
          }
        },
        hint: S`$\|\mathbf{r}\times\mathbf{F}\| = rF\sin\theta$.`,
        reveal: S`$0.25 \cdot 80 \cdot \sin 30^\circ = 10$ N·m. Pushing straight across the handle would double it.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find a normal vector and write a plane from three points.',
          'Measure a distance from a point to a plane, or between skew lines.',
          'Read a triple product as a signed volume.'
        ]
      }
    ]
  });

  register('partial-derivatives', {
    objective: S`Use the gradient to find the rate in any direction, read contour maps, and estimate how errors spread.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'walk-level',
        title: 'Keep your height',
        body: S`You stand on a hillside seen from above. The blue line $\mathbf{u}$ is your heading. Turn it with the slider and watch how steeply the ground rises.`,
        figure: { widget: 'multi.gradient', params: { land: 'hills', x: -0.35, y: 0.95, angle: 155 }, controls: ['angle'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'level' }, prompt: 'Find a heading along which your height stays level.' },
        reveal: S`Your level heading runs along the contour line under your feet. The gradient arrow $\nabla f$ stands at a right angle to it and points straight uphill.`
      },
      {
        type: 'predict', id: 'where-steepest',
        title: 'Turn halfway',
        body: S`Along $\nabla f$ the ground rises with slope $1.43$. You face the level heading, a right angle away.`,
        question: S`You turn to face halfway between the two, $45^\circ$ from each. How steep is it?`,
        figure: { widget: 'multi.gradient', params: { land: 'hills', x: -0.35, y: 0.95, angle: 126 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: S`About $1.0$, more than half of $1.43$`, correct: true, feedback: S`The slope is the shadow of $\nabla f$ on your heading: $1.43\cos 45^\circ \approx 1.0$.` },
            { text: S`About $0.7$, half of $1.43$`, feedback: S`Half the turn does not give half the slope. The slope follows the cosine of the angle.` },
            { text: S`Still $1.43$`, feedback: S`Only the heading along $\nabla f$ climbs that fast. Part of each step now runs along the contour.` }
          ]
        },
        then: { set: { angle: 171 }, animate: 'glide' },
        reveal: S`Zoomed in, the ground looks like a tilted plane. Its slope along a heading is the length of $\nabla f$ times the cosine of the angle between them.`
      },
      {
        type: 'idea', id: 'directional',
        title: 'Slope in any direction',
        body: S`<p>For a unit vector $\mathbf{u}$, the <strong>directional derivative</strong> is the rate of change of $f$ per unit distance along $\mathbf{u}$. For differentiable $f$,</p><p>$$D_{\mathbf{u}}f = \nabla f\cdot\mathbf{u} = |\nabla f|\cos\theta$$</p><p>It is largest along $\nabla f$, zero across it, and most negative in the direction opposite to $\nabla f$.</p>`,
        figure: { widget: 'multi.gradient', params: { land: 'saddle', x: 1.6, y: 0.9, angle: 20 }, controls: ['angle', 'land'], readout: true }
      },
      {
        type: 'check', id: 'directed-rate',
        title: 'Rate toward a point',
        question: S`For $f = x^2 + xy$ at $(1,2)$, what is the rate of change in the direction of $\langle 3, 4\rangle$?`,
        answer: {
          kind: 'number', accept: [3.2], tolerance: 0.001,
          verify: () => (4 * 3 + 1 * 4) / 5,
          feedback: {
            16: S`You dotted with $\langle 3,4\rangle$ itself. A direction needs a unit vector: divide by $5$.`,
            4.123: S`That is $|\nabla f|$, the largest possible rate.`
          }
        },
        hint: S`$\nabla f = \langle 2x+y,\; x\rangle$. Then make the direction have length $1$.`,
        reveal: S`$\nabla f = \langle 4, 1\rangle$ and $\mathbf{u} = \langle 0.6, 0.8\rangle$, so $D_{\mathbf{u}}f = 2.4 + 0.8 = 3.2$.`
      },
      {
        type: 'discover', id: 'contours',
        title: 'Cross the map',
        body: S`Each line joins points of equal height. Drag $A$ and $B$ to lay a walk, then watch its height profile.`,
        figure: { widget: 'multi.level-curves', params: { land: 'hills', ax: -3, ay: 1.4, bx: 1, by: 1.4 }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'long-cross' }, prompt: 'Cross at least ten contour lines in one walk.' },
        reveal: S`Where the lines crowd together, the height changes quickly and $|\nabla f|$ is large. A flat region has few lines.`
      },
      {
        type: 'derive', id: 'perpendicular',
        title: 'Why the right angle',
        body: S`Follow a level curve $f(x,y) = c$ of a differentiable $f$ with position $\mathbf{r}(t)$.`,
        figure: { widget: 'multi.gradient', params: { land: 'bowl', x: 2, y: 1, angle: 135 }, controls: [], readout: false, locked: true, caption: S`Here $\mathbf{u}$ points along $\mathbf{r}'$.` },
        steps: [
          { text: S`Along the curve, $f(\mathbf{r}(t)) = c$ for every $t$.`, why: 'That is what level means.' },
          { ask: 'Differentiate both sides.', tex: S`\nabla f(\mathbf{r}(t))\cdot\mathbf{r}'(t) = 0`, why: 'The chain rule on the left, a constant on the right.' },
          { tex: S`\nabla f \perp \mathbf{r}'`, why: S`A zero dot product of nonzero vectors means a right angle.` },
          { text: S`The same holds on a level surface $F(x,y,z) = c$: where $\nabla F \neq \mathbf{0}$, it is normal to the tangent plane.`, why: 'Every curve in the surface through the point satisfies the same equation.' }
        ]
      },
      {
        type: 'check', id: 'sphere-plane',
        title: 'Tangent to a ball',
        question: S`Which plane touches the sphere $x^2+y^2+z^2 = 9$ at $(1,2,2)$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$x + 2y + 2z = 9$`, correct: true, feedback: S`The normal $\nabla F = \langle 2,4,4\rangle$ points along the radius.` },
            { text: S`$x + 2y + 2z = 0$`, feedback: S`That plane has the right normal but passes through the center.` },
            { text: S`$2x + y + z = 6$`, feedback: S`The point satisfies it, but its normal is not along $\nabla F$, so it cuts the sphere.` }
          ]
        },
        hint: S`The normal is $\nabla F$ at the point.`,
        reveal: S`$\mathbf{n} = \langle 1,2,2\rangle$ and the plane passes through $(1,2,2)$: $x + 2y + 2z = 1 + 4 + 4 = 9$.`
      },
      {
        type: 'define', id: 'gradient',
        title: 'The gradient rule',
        term: 'Gradient',
        symbol: S`$\nabla f$`,
        statement: S`$\nabla f = \langle f_x, f_y\rangle$. Where $f$ is differentiable, $D_{\mathbf{u}}f = \nabla f\cdot\mathbf{u}$ for every unit vector $\mathbf{u}$.`,
        hypotheses: [S`$f$ is differentiable at the point.`, S`$\mathbf{u}$ has length $1$.`, S`A steepest direction exists only where $\nabla f \neq \mathbf{0}$.`]
      },
      {
        type: 'counterexample', id: 'no-plane',
        title: 'A rule without a plane',
        claim: S`The formula $D_{\mathbf{u}}f = \nabla f\cdot\mathbf{u}$ holds whenever both partial derivatives exist.`,
        body: S`$f = \sqrt[3]{x^2y}$ is zero on both axes, so $\nabla f(0,0) = \mathbf{0}$. Along $\mathbf{u} = \dfrac{\langle 1,1\rangle}{\sqrt2}$, $f(t\mathbf{u}) = t/\sqrt2.$`,
        question: S`What is the true rate along $\mathbf{u}$ at the origin?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\dfrac{1}{\sqrt2}$, though $\nabla f\cdot\mathbf{u} = 0$`, correct: true, feedback: S`The formula and the true slope disagree.` },
            { text: S`$0$, as the formula says`, feedback: S`Differentiate $t/\sqrt2$ directly. Its slope is not zero.` },
            { text: 'It does not exist', feedback: S`$t/\sqrt2$ is a straight line, so its slope exists.` }
          ]
        },
        hint: S`Differentiate $f(t\mathbf{u})$ in $t$.`,
        reveal: S`The true rate is $1/\sqrt2$, about $0.71$.`,
        drops: S`The function must be differentiable: one plane must fit in every direction, and here none does.`
      },
      {
        type: 'idea', id: 'differential',
        title: 'Small changes add',
        body: S`<p>The tangent plane gives the <strong>total differential</strong></p><p>$$df = f_x\,dx + f_y\,dy$$</p><p>It estimates the change in $f$ when inputs move a little. For the area $f = uv$, the two strips are the terms of $df$, and $df$ leaves out the corner.</p><p>With measurement errors, add the sizes $|f_x\,dx| + |f_y\,dy|$ to get a first-order bound.</p>`,
        figure: { widget: 'calculus.product-rectangle', params: { u: 2.8, v: 1.6, du: 1.2, dv: 0.8, step: 0.7 }, controls: ['step'], readout: false }
      },
      {
        type: 'check', id: 'area-error',
        title: 'Errors in an area',
        body: S`You measure a sheet as $20 \pm 0.1$ cm by $10 \pm 0.1$ cm.`,
        question: 'About how large can the error in its area be, in square centimeters?',
        answer: { kind: 'estimate', min: 0, max: 8, step: 0.1, value: 3, tolerance: 0.2, unit: 'cm²', verify: () => 10 * 0.1 + 20 * 0.1 },
        reveal: S`$dA = w\,dh + h\,dw$, so at most $20(0.1) + 10(0.1) = 3$ cm². The longer side multiplies the error in the shorter one.`
      },
      {
        type: 'check', id: 'relative',
        title: 'Relative errors',
        question: S`For a cylinder, $V = \pi r^2h$. Complete the rule for small relative changes.`,
        answer: {
          kind: 'slots',
          template: S`$\dfrac{dV}{V} = {0} \cdot \dfrac{dr}{r} + {1} \cdot \dfrac{dh}{h}$`,
          tiles: ['1', '2', '3', S`$\pi$`],
          solution: ['2', '1'],
          feedback: {
            '0:1': S`The radius appears squared. Its relative error counts twice.`,
            '0:$\\pi$': S`A constant factor cancels in the ratio $dV/V$.`,
            '1:2': S`The height appears to the first power.`
          }
        },
        hint: S`Compute $dV$ and divide by $V$.`,
        reveal: S`$\dfrac{dV}{V} = 2\dfrac{dr}{r} + \dfrac{dh}{h}$. A $1\%$ error in the radius costs $2\%$ in volume.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Find the rate of change in any direction with $\nabla f\cdot\mathbf{u}$.`,
          'Read slope from a contour map and draw the gradient across the lines.',
          'Estimate how measurement errors spread with the total differential.'
        ]
      }
    ]
  });

  register('multivariable-chain-rule', {
    objective: S`Add the rates along every path from input to output, and use that to differentiate curves and implicit equations.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'rates-tree',
        title: 'Two ways to feel time',
        body: S`Time $t$ moves $x$ and $y$, and each of them moves $z$. The label $\partial z/\partial x$ is the rate of $z$ when only $x$ moves. Drag the knob on each link to set its rate.`,
        figure: { widget: 'multi.chain-tree', params: { xt: 1.5, yt: 1, zx: 2, zy: -1 }, controls: ['pulse'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'six' }, prompt: S`Make $z$ change six times as fast as $t$.` },
        reveal: S`Along each branch the two rates multiply. The two branches then add.`
      },
      {
        type: 'predict', id: 'standing-still',
        title: 'Motion without change',
        body: S`Both $x$ and $y$ are changing with time.`,
        question: S`Can $z$ still have zero rate at this moment?`,
        figure: { widget: 'multi.chain-tree', params: { xt: 1, yt: 1, zx: 1, zy: 1 }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Yes, when the two branches cancel', correct: true, feedback: S`One branch pushes $z$ up exactly as fast as the other pulls it down.` },
            { text: 'No, a changing input forces a changing output', feedback: S`A branch can be positive and another negative. Watch the sum.` },
            { text: S`Only if $z$ ignores both inputs`, feedback: S`That is one way. Two opposite effects is another.` }
          ]
        },
        then: { set: { zy: -1 }, animate: 'glide' },
        reveal: S`The contributions $+1$ and $-1$ cancel. A walk along a contour line does this at every moment.`
      },
      {
        type: 'idea', id: 'the-rule',
        title: 'Add every route',
        body: S`<p>Let $z = f(x,y)$, where $x$ and $y$ depend on $t.$ Then</p><p>$$\frac{dz}{dt} = \frac{\partial z}{\partial x}\frac{dx}{dt} + \frac{\partial z}{\partial y}\frac{dy}{dt}$$</p><p>In words: one term for each route from $t$ to $z$. The curly $\partial$ marks a function of several variables, the straight $d$ a function of one.</p>`,
        figure: { widget: 'multi.chain-tree', params: { xt: 1, yt: -1, zx: 2, zy: -1 }, controls: ['pulse'], readout: true }
      },
      {
        type: 'check', id: 'moving-probe',
        title: 'A moving probe',
        body: S`A temperature is $T = x^2y$. A probe has $x = 1 + 2t$ and $y = 3 - t$.`,
        question: S`What is $dT/dt$ at $t = 1$?`,
        answer: {
          kind: 'number', accept: [15], tolerance: 0,
          verify: () => { const T = t => (1 + 2 * t) ** 2 * (3 - t); return Math.round((T(1 + 1e-5) - T(1 - 1e-5)) / 2e-5 * 1000) / 1000; },
          feedback: {
            33: S`The sign of $y'$ is $-1$. $y$ decreases.`,
            21: S`Include the factor $x' = 2$ and $y' = -1$ on their branches.`
          }
        },
        hint: S`At $t=1$ you are at $(3,2)$.`,
        reveal: S`$T_x = 2xy = 12$, $T_y = x^2 = 9$. So $dT/dt = 12\cdot2 + 9\cdot(-1) = 15$.`
      },
      {
        type: 'check', id: 'can',
        title: 'A changing can',
        body: S`A can has radius $3$ cm, growing at $0.1$ cm/s, and height $10$ cm, shrinking at $0.2$ cm/s. Here $V = \pi r^2 h$.`,
        question: 'Estimate the rate of change of the volume, in cubic centimeters per second.',
        answer: { kind: 'estimate', min: -20, max: 20, step: 0.1, value: 13.2, tolerance: 1, unit: 'cm³/s', verify: () => Math.PI * (2 * 3 * 10 * 0.1 - 9 * 0.2) },
        reveal: S`$V_r = 2\pi rh = 60\pi$ and $V_h = \pi r^2 = 9\pi$. So $V' = 60\pi(0.1) - 9\pi(0.2) = 4.2\pi \approx 13.2$. The volume rises.`
      },
      {
        type: 'derive', id: 'why',
        title: 'Where the sum comes from',
        body: S`Take a small time step $\Delta t$ and follow the change in $z$.`,
        steps: [
          { text: S`Because $f$ is differentiable, $\Delta z = f_x\,\Delta x + f_y\,\Delta y + E$.`, why: S`The error $E$ is small compared with the distance moved.` },
          { ask: S`Divide by $\Delta t$.`, tex: S`\frac{\Delta z}{\Delta t} = f_x\frac{\Delta x}{\Delta t} + f_y\frac{\Delta y}{\Delta t} + \frac{E}{\Delta t}`, why: 'Every term now is a rate.' },
          { tex: S`\frac{E}{\Delta t} \to 0`, why: S`$E$ divided by the distance goes to $0$, and distance over $\Delta t$ stays bounded.` },
          { ask: S`Let $\Delta t \to 0$.`, tex: S`\frac{dz}{dt} = f_x\,x'(t) + f_y\,y'(t)`, why: S`The inner derivatives exist, so each quotient has a limit.` }
        ]
      },
      {
        type: 'define', id: 'theorem',
        title: 'The chain rule',
        term: 'Chain rule',
        statement: S`$\dfrac{d}{dt}f(x(t), y(t)) = \nabla f\cdot\mathbf{r}'(t)$, where $\mathbf{r}(t) = \langle x(t), y(t)\rangle$.`,
        hypotheses: [S`$x$ and $y$ are differentiable at $t$.`, S`$f$ is differentiable at the point $(x(t), y(t))$.`]
      },
      {
        type: 'counterexample', id: 'kink',
        title: 'Partials are not enough',
        claim: 'The chain rule holds whenever the partial derivatives of the outer function exist.',
        body: S`Let $f = \dfrac{x^2y}{x^2+y^2}$ with $f(0,0) = 0$, and move along $x = y = t$. Both partials of $f$ are $0$ at the origin.`,
        question: S`What is $\dfrac{d}{dt}f$ at $t = 0$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\tfrac12$, although the formula gives $0$`, correct: true, feedback: S`Along the path, $f = t/2$.` },
            { text: S`$0$, from the formula`, feedback: S`Substitute $x = y = t$ first and differentiate what you get.` },
            { text: S`$1$`, feedback: S`$f = t^3/(2t^2) = t/2$, so the slope is one half.` }
          ]
        },
        hint: S`Simplify $f(t,t)$.`,
        reveal: S`The true slope is $\tfrac12$.`,
        drops: S`The outer function must be differentiable, which needs more than two partial derivatives.`
      },
      {
        type: 'check', id: 'two-inputs',
        title: 'Two inputs',
        body: S`Now $z = f(x,y)$ with $x = s + t$ and $y = st$. Hold $s$ fixed and change $t$.`,
        question: S`Complete $\partial z/\partial t$.`,
        figure: { widget: 'multi.chain-tree', params: { xt: 1, yt: 2, zx: 1, zy: 1, held: true, bars: false }, controls: [], readout: false },
        answer: {
          kind: 'slots',
          template: S`$\dfrac{\partial z}{\partial t} = f_x \cdot {0} + f_y \cdot {1}$`,
          tiles: ['1', '$s$', '$t$', '$st$'],
          solution: ['1', '$s$'],
          feedback: {
            '1:$t$': S`Differentiate $y = st$ with respect to $t$. Here $s$ is the constant factor.`,
            '1:$st$': S`Use the derivative of $y$, not $y$ itself.`,
            '0:$s$': S`$x = s + t$ grows by $1$ for each unit of $t$.`
          }
        },
        hint: S`Find $\partial x/\partial t$ and $\partial y/\partial t$.`,
        reveal: S`$\partial x/\partial t = 1$ and $\partial y/\partial t = s$, so $z_t = f_x + s\,f_y$.`
      },
      {
        type: 'check', id: 'implicit',
        title: 'Slope of a curve',
        body: S`On the curve $F(x,y) = c$, the chain rule gives $F_x + F_y\,\dfrac{dy}{dx} = 0$, so $\dfrac{dy}{dx} = -\dfrac{F_x}{F_y}$ when $F_y \neq 0$.`,
        question: S`What is the slope of $x^3 + y^3 = 9$ at $(1,2)$?`,
        answer: {
          kind: 'number', accept: [-0.25], tolerance: 0.001,
          verify: () => -(3 * 1 ** 2) / (3 * 2 ** 2),
          feedback: {
            0.25: S`Keep the minus sign: $dy/dx = -F_x/F_y$.`,
            '-4': S`The ratio is upside down. $F_x$ goes on top.`
          }
        },
        hint: S`$F_x = 3x^2$ and $F_y = 3y^2$.`,
        reveal: S`$-\dfrac{3}{12} = -\tfrac14$. The curve falls gently there.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Before you divide',
        tests: [
          { name: 'One input', result: S`If $z$ depends only on $x$, you recover $\dfrac{dz}{dt} = f'(x)\,x'(t)$.` },
          { name: 'Vertical tangent', result: S`Where $F_y = 0$ the formula for $dy/dx$ fails. $y^3 = x$ has a vertical tangent at $0$.` },
          { name: 'Units', result: 'Each term carries the units of z per unit of t. Mismatched terms reveal a missing factor.' },
          { name: 'Names', result: S`$\partial z/\partial x$ means little until you say which other variables stay fixed.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Draw the routes from input to output and add one product per route.',
          'Differentiate a quantity along a moving point.',
          S`Find the slope of a level curve with $-F_x/F_y$.`
        ]
      }
    ]
  });

  register('multiple-integrals', {
    objective: S`Change coordinates in double and triple integrals, and account for how the change stretches area and volume.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'polar-piece',
        title: 'A growing tile',
        body: S`This tile is bounded by two circles and two rays. Drag it away from the center, keeping the steps $dr$ and $d\theta$ fixed.`,
        figure: { widget: 'multi.polar-element', params: { r: 1.5, theta: 38, dr: 0.6, dth: 14 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'triple' }, prompt: S`Make the tile three times its size at $r = 1$.` },
        reveal: S`At $r = 3$ the arc through the middle of the tile is three times as long, while the width $dr$ is unchanged. Area grows in proportion to $r$.`
      },
      {
        type: 'idea', id: 'r-factor',
        title: 'The extra r',
        body: S`<p>The arc of the tile has length $r\,d\theta$ and its depth is $dr$. For small steps,</p><p>$$dA = r\,dr\,d\theta$$</p><p>Use polar coordinates when the region is a disk or ring, or the integrand depends on $x^2+y^2 = r^2$.</p>`,
        figure: { widget: 'multi.polar-element', params: { r: 2.4, theta: 45, dr: 0.5, dth: 18 }, controls: ['dr', 'dth'], readout: true }
      },
      {
        type: 'check', id: 'spread',
        title: 'Spread from the center',
        question: S`What is $\iint (x^2+y^2)\,dA$ over the disk of radius $2$? Give 2 decimals.`,
        answer: {
          kind: 'number', accept: [25.13], tolerance: 0.02,
          verify: () => { let sum = 0; const dr = 2 / 2000; for (let i = 0; i < 2000; i++) { const r = (i + 0.5) * dr; sum += r * r * r * dr; } return 2 * Math.PI * sum; },
          feedback: {
            16.76: S`You left out the factor $r$: the integrand becomes $r^2\cdot r$.`,
            50.27: S`Check the radial integral: $\int_0^2 r^3\,dr = 4$, not $8$.`
          }
        },
        hint: S`Integrand $r^2$, element $r\,dr\,d\theta$.`,
        reveal: S`$\int_0^{2\pi}\!\int_0^2 r^3\,dr\,d\theta = 2\pi\cdot4 = 8\pi \approx 25.13$.`
      },
      {
        type: 'predict', id: 'sphere-block',
        title: 'A block in space',
        body: S`This block is bounded by two spheres, two cones, and two half planes. It sits at distance $\rho = 1$.`,
        question: S`At distance $\rho = 2$ with the same steps, how many times as large is it?`,
        figure: { widget: 'lab.spherical-element', params: { r: 1, phi: 70, d: 0.4, ask: true }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'About four times', correct: true, feedback: S`Two of its edges grow with $\rho$, and the third does not.` },
            { text: 'About twice', feedback: S`Both arc edges stretch with the distance.` },
            { text: 'About eight times', feedback: S`The radial edge stays $d\rho$, so only two directions grow.` }
          ]
        },
        then: { set: { r: 2, ask: false }, animate: 'glide' },
        reveal: S`The volume grows like $\rho^2$.`
      },
      {
        type: 'derive', id: 'spherical',
        title: 'Three edges',
        body: S`Measure $\rho$ from the origin, $\phi$ down from the north pole, and $\theta$ around the axis.`,
        figure: { widget: 'lab.spherical-element', params: { r: 1.6, phi: 60, d: 0.4 }, controls: [], readout: false },
        steps: [
          { text: S`One edge runs outward with length $d\rho$.`, why: S`$\rho$ is a distance.` },
          { ask: 'How long is the edge along the meridian?', tex: S`\rho\,d\phi`, why: S`It is an arc of a circle of radius $\rho$.` },
          { ask: 'How long is the edge around the axis?', tex: S`\rho\sin\phi\,d\theta`, why: S`Its circle has radius $\rho\sin\phi$, the distance from the axis.` },
          { tex: S`dV = \rho^2\sin\phi\;d\rho\,d\phi\,d\theta`, why: 'The edges meet at right angles, so multiply them.' }
        ]
      },
      {
        type: 'check', id: 'cone',
        title: 'A cone of ice cream',
        body: S`A solid fills $0 \le \rho \le 2$ and $0 \le \phi \le \pi/3$, all the way around.`,
        question: 'What is its volume, to 2 decimals?',
        answer: {
          kind: 'number', accept: [8.38], tolerance: 0.02,
          verify: () => 2 * Math.PI * (8 / 3) * (1 - Math.cos(Math.PI / 3)),
          feedback: {
            16.76: S`$\int_0^{\pi/3}\sin\phi\,d\phi = 1 - \tfrac12$, not $1$.`,
            33.51: S`That is the whole ball. The cone takes only the top part.`
          }
        },
        hint: S`Three separate integrals multiply: in $\theta$, $\rho$, and $\phi$.`,
        reveal: S`$2\pi \cdot \tfrac{8}{3} \cdot \tfrac12 = \tfrac{8\pi}{3} \approx 8.38$.`
      },
      {
        type: 'check', id: 'elements',
        title: 'Name the elements',
        body: S`Cylindrical coordinates are polar coordinates $r$ and $\theta$ on the floor, plus a height $z$.`,
        question: 'Complete both volume elements.',
        answer: {
          kind: 'slots',
          template: S`Cylindrical: $dV = {0} \cdot dr\,d\theta\,dz.$<br>Spherical: $dV = {1} \cdot d\rho\,d\phi\,d\theta$.`,
          tiles: [S`$r$`, S`$r^2$`, S`$\rho^2\sin\phi$`, S`$\rho\sin\phi$`],
          solution: [S`$r$`, S`$\rho^2\sin\phi$`],
          feedback: {
            '0:$r^2$': S`In cylindrical coordinates only the $\theta$ edge is an arc.`,
            '1:$\\rho\\sin\\phi$': S`Two edges are arcs, and each carries a factor $\rho$.`
          }
        },
        hint: 'Count how many edges are arcs.',
        reveal: S`One arc edge gives one factor $r$. Two arc edges give $\rho\cdot\rho\sin\phi$.`
      },
      {
        type: 'discover', id: 'shrink-square',
        title: 'Shrink the square',
        body: S`The polar map carries a square of the $(r,\theta)$ plane to a curved patch. The dashed parallelogram has area $|J|$ times the square.`,
        figure: { widget: 'multi.jacobian-map', params: { map: 'polar', u: 1.4, v: 0.5, h: 0.8 }, controls: ['h'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'settle' }, prompt: S`Bring “Patch ÷ square” within $5$ percent of $|J|$.` },
        reveal: S`A small square is stretched almost evenly, so its area grows by the factor $|J|$ at the corner. For the polar map $|J| = r$, the extra factor you already know.`
      },
      {
        type: 'define', id: 'jacobian',
        title: 'Change of variables',
        term: 'Jacobian',
        symbol: S`$|J|$`,
        statement: S`For $x = x(u,v)$, $y = y(u,v)$: $\iint_R f\,dx\,dy = \iint_S f\,|J|\,du\,dv$, where $J = x_uy_v - x_vy_u$.`,
        hypotheses: [S`$f$ is continuous on $R$, and $S$ is closed and bounded.`, S`The map has continuous partial derivatives on $S$.`, S`It carries $S$ onto $R$ and is one to one inside $S$.`, S`$J \neq 0$ inside $S$, though it may vanish on the edge.`]
      },
      {
        type: 'check', id: 'ellipse',
        title: 'Area of an ellipse',
        body: S`The map $x = 2u$, $y = 3v$ carries the unit disk onto the region $\dfrac{x^2}{4} + \dfrac{y^2}{9} \le 1$.`,
        question: 'About how large is the area of the ellipse?',
        figure: { widget: 'linear.matrix-grid', params: { a: 2, b: 0, c: 0, d: 3, ask: true, showLetter: false, showMatrix: false, firstName: '2', secondName: '3' }, controls: [], readout: false, locked: true, caption: S`Each unit square of the $(u,v)$ grid becomes a $2$ by $3$ rectangle.` },
        answer: { kind: 'estimate', min: 0, max: 40, step: 0.1, value: 18.8, tolerance: 0.8, verify: () => 6 * Math.PI },
        reveal: S`$J = 2\cdot3 = 6$, so every small patch grows sixfold. The area is $6\pi \approx 18.8$.`
      },
      {
        type: 'counterexample', id: 'twice-around',
        title: 'Around twice',
        claim: 'Any range of angles that reaches every point of a disk gives the right integral.',
        body: S`Someone integrates $r\,dr\,d\theta$ with $0 \le r \le 1$ and $0 \le \theta \le 4\pi$.`,
        question: 'What number comes out for the unit disk?',
        answer: {
          kind: 'number', accept: [6.28], tolerance: 0.02,
          verify: () => 4 * Math.PI * 0.5,
          feedback: { 3.14: S`That is the true area. The limits sweep the disk twice.` }
        },
        hint: S`$\int_0^1 r\,dr = \tfrac12$.`,
        reveal: S`The result is $2\pi$, twice the area $\pi$.`,
        drops: S`The map must be one to one. Here each point is counted twice.`
      },
      {
        type: 'limits', id: 'checks',
        title: 'Check your setup',
        tests: [
          { name: 'Constant one', result: 'Integrating 1 must give the area or volume you know.' },
          { name: 'At the center', result: S`$r = 0$ and the poles make the factor vanish. That is allowed, since they are thin sets.` },
          { name: 'Units', result: S`$r\,dr\,d\theta$ is a length squared. Angles carry no unit.` },
          { name: 'Sign', result: S`Use $|J|$. A flipped map must not produce a negative area.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Switch to polar, cylindrical, or spherical coordinates when the region is round.',
          'Get each volume factor from the lengths of the edges.',
          'Use the Jacobian, and check that the map covers the region once.'
        ]
      }
    ]
  });

  register('vector-functions-motion', {
    objective: S`Describe motion with vectors: velocity, speed, the two parts of acceleration, and how sharply a path bends.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'tightest-circle',
        title: 'Find the sharp turn',
        body: S`A circle hugs the curve at your point and matches how it bends. Drag the point until that circle is as small as it gets.`,
        figure: { widget: 'multi.curvature', params: { trace: 'parabola', u: 0.8 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'tightest' }, prompt: 'Find the place where the curve bends most.' },
        reveal: S`The bottom of the parabola has the smallest circle. A small radius means a sharp turn.`
      },
      {
        type: 'idea', id: 'velocity',
        title: 'Position in motion',
        body: S`<p>A moving point has position $\mathbf{r}(t)$. Its <strong>velocity</strong> $\mathbf{v} = \mathbf{r}'(t)$ is tangent to the path, and its <strong>speed</strong> is $|\mathbf{v}|$. Acceleration is $\mathbf{a} = \mathbf{v}'(t)$.</p><p>Slide the point along this helix. The arrow $\mathbf{T}$ always points along the velocity.</p>`,
        figure: { widget: 'lab.space-curve', params: { curve: 'helix', u: 0.4, a: 1.2, b: 0.3 }, controls: ['u'], readout: false }
      },
      {
        type: 'check', id: 'speed-now',
        title: 'Speed at a moment',
        question: S`For $\mathbf{r}(t) = \langle t^2, 2t, t\rangle$, what is the speed at $t = 2$? Give 3 decimals.`,
        answer: {
          kind: 'number', accept: [4.583], tolerance: 0.001,
          verify: () => Math.hypot(4, 2, 1),
          feedback: {
            7: S`Adding components gives $4+2+1$. Speed is the length of $\mathbf{v}$.`,
            21: S`$21$ is the squared speed.`
          }
        },
        hint: S`Differentiate, then take the length.`,
        reveal: S`$\mathbf{v} = \langle 2t, 2, 1\rangle = \langle 4,2,1\rangle$, so the speed is $\sqrt{21} \approx 4.583$.`
      },
      {
        type: 'predict', id: 'circle-accel',
        title: 'Steady turning',
        body: S`A car rounds a bend at a steady speed. Picture its velocity arrow turning.`,
        question: 'Where does the acceleration point?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Toward the inside of the bend', correct: true, feedback: S`The velocity turns inward, so its change points inward.` },
            { text: 'Nowhere, since the speed is steady', feedback: S`Acceleration tracks velocity, a vector. A change of direction counts.` },
            { text: 'Along the direction of travel', feedback: S`A push along the motion would change the speed.` }
          ]
        },
        reveal: S`At constant speed, acceleration is perpendicular to velocity and points to the inside of the turn.`
      },
      {
        type: 'derive', id: 'why-perp',
        title: 'Why it is sideways',
        body: S`Suppose the speed stays constant.`,
        steps: [
          { text: S`Then $\mathbf{v}\cdot\mathbf{v}$ is constant.`, why: S`It is the speed squared.` },
          { ask: 'Differentiate that dot product.', tex: S`\mathbf{a}\cdot\mathbf{v} + \mathbf{v}\cdot\mathbf{a} = 0`, why: 'The product rule works for dot products.' },
          { tex: S`\mathbf{a}\cdot\mathbf{v} = 0`, why: 'The two terms are equal.' }
        ]
      },
      {
        type: 'idea', id: 'two-parts',
        title: 'Two kinds of change',
        body: S`<p>In general, acceleration splits into</p><p>$$\mathbf{a} = \underbrace{\frac{d|\mathbf{v}|}{dt}\,\mathbf{T}}_{\text{speeding up}} + \underbrace{\kappa|\mathbf{v}|^2\,\mathbf{N}}_{\text{turning}}$$</p><p>$\mathbf{T}$ points along the motion and $\mathbf{N}$ into the bend. The number $\kappa$ is the <strong>curvature</strong>, one over the radius of the hugging circle.</p>`,
        figure: { widget: 'multi.curvature', params: { trace: 'ellipse', u: 0.1 }, controls: [], readout: true }
      },
      {
        type: 'discover', id: 'split-gravity',
        title: 'Split gravity',
        body: S`A thrown ball has one steady acceleration, straight down. The figure splits it into $a_T$ along the path and $a_N$ across it.`,
        figure: { widget: 'multi.projectile', params: { speed: 14, angle: 55, progress: 0.15 }, controls: ['progress'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'top' }, prompt: 'Find the moment when gravity turns the ball without changing its speed.' },
        reveal: S`At the top the velocity is level, so gravity acts straight across it and $a_T = 0$. On the way up $a_T < 0$ and the ball slows. On the way down $a_T > 0$ and it speeds up.`
      },
      {
        type: 'define', id: 'curvature',
        title: 'Curvature',
        term: 'Curvature',
        symbol: S`$\kappa$`,
        statement: S`$\kappa = \left|\dfrac{d\mathbf{T}}{ds}\right| = \dfrac{|\mathbf{v}\times\mathbf{a}|}{|\mathbf{v}|^3}$, the rate at which the unit tangent turns per unit of distance.`,
        hypotheses: [S`$\mathbf{r}$ has two derivatives.`, S`$\mathbf{v} \neq \mathbf{0}$.`, S`$s$ is arc length along the path.`]
      },
      {
        type: 'discover', id: 'straight-moment',
        title: 'A straight moment',
        body: S`Now the path is a wave. Drag the point to a place where the circle opens into a line.`,
        figure: { widget: 'multi.curvature', params: { trace: 'wave', u: 0.3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'flat' }, prompt: 'Find a place with no bending.' },
        reveal: S`Where the wave changes from bending one way to the other, $\kappa = 0$. A car there needs no sideways force.`
      },
      {
        type: 'check', id: 'road',
        title: 'Design a bend',
        body: S`A road must let cars hold $20$ m/s while the sideways acceleration stays at most $4$ m/s². Model the bend as a circle.`,
        question: 'What is the smallest radius, in meters?',
        answer: {
          kind: 'number', accept: [100], tolerance: 0, unit: 'm',
          verify: () => 20 ** 2 / 4,
          feedback: { 5: S`You divided speed by acceleration. The sideways part is $v^2/R$.` }
        },
        hint: S`On a circle, $a = v^2/R$.`,
        reveal: S`$20^2/R \le 4$ gives $R \ge 100$ m. Doubling the speed would need four times the radius.`
      },
      {
        type: 'check', id: 'integrate',
        title: 'Run time backward',
        body: S`A ball starts at the origin with velocity $\langle 6, 8\rangle$ m/s. Its acceleration is $\langle 0, -10\rangle$ m/s².`,
        question: 'Complete its position after t seconds, in meters.',
        answer: {
          kind: 'slots',
          template: S`$\mathbf{r}(t) = \langle {0},\; {1} \rangle$`,
          tiles: [S`$6t$`, S`$8t - 5t^2$`, S`$8t - 10t^2$`, S`$6 - 10t$`],
          solution: [S`$6t$`, S`$8t - 5t^2$`],
          feedback: {
            '1:$8t - 10t^2$': S`Integrating $-10t$ gives $-5t^2$.`,
            '0:$6 - 10t$': S`There is no sideways acceleration. The horizontal speed stays $6$.`
          }
        },
        hint: 'Integrate once for velocity and again for position, adding the starting values.',
        reveal: S`$\mathbf{v} = \langle 6, 8 - 10t\rangle$ and $\mathbf{r} = \langle 6t, 8t - 5t^2\rangle$.`
      },
      {
        type: 'check', id: 'helix-length',
        title: 'Distance traveled',
        body: S`Arc length adds the speed: $L = \int |\mathbf{r}'(t)|\,dt$.`,
        question: S`About how long is one turn of $\mathbf{r} = \langle \cos t, \sin t, t\rangle$?`,
        answer: { kind: 'estimate', min: 0, max: 15, step: 0.1, value: 8.9, tolerance: 0.4, verify: () => 2 * Math.PI * Math.SQRT2 },
        reveal: S`The speed is $\sqrt{\sin^2 t + \cos^2 t + 1} = \sqrt2$ throughout, so $L = 2\pi\sqrt2 \approx 8.9$. One turn is longer than the flat circle of $6.3$.`
      },
      {
        type: 'counterexample', id: 'round-trip',
        title: 'Back where you began',
        claim: S`The length of $\int \mathbf{v}\,dt$ is the distance traveled.`,
        body: S`A runner goes once around a circle of radius $50$ m.`,
        question: S`What is $\left|\int \mathbf{v}\,dt\right|$ over the lap, in meters?`,
        answer: {
          kind: 'number', accept: [0], tolerance: 0, unit: 'm',
          verify: () => { let x = 0; let y = 0; const dt = Math.PI / 180; for (let i = 0; i < 360; i++) { const t = (i + 0.5) * dt; x -= 50 * Math.sin(t) * dt; y += 50 * Math.cos(t) * dt; } return Math.round(Math.hypot(x, y) * 1e6) / 1e6; },
          feedback: {
            314.16: S`That is the distance run. The integral of velocity is the change in position.`,
            314: S`That is the distance run. The integral of velocity is the change in position.`
          }
        },
        hint: 'Integrating velocity gives the change in position.',
        reveal: S`The runner ends at the start, so the displacement is $0$, while the distance is $100\pi \approx 314$ m.`,
        drops: S`Distance adds the speed $|\mathbf{v}|$. Integrate vectors for displacement, lengths for distance.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Differentiate a position to get velocity, speed, and acceleration.',
          'Split acceleration into speeding up and turning.',
          'Use curvature and arc length to describe a path.'
        ]
      }
    ]
  });

  register('vector-fields-line-integrals', {
    objective: S`Add up the work of a force along a path, and recognize fields where only the end points matter.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'no-work',
        title: 'Walk for free',
        body: S`Arrows show a force at every point. Drag the start, the end, and the bend of your path. The readout “Whole path” is the total work.`,
        figure: { widget: 'multi.line-integral', params: { field: 'swirl' }, controls: ['t'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'zero-work' }, prompt: 'Shape a path on which the total work is zero.' },
        reveal: S`Where the path runs along the force, work adds. Against it, work subtracts. Across it, nothing happens.`
      },
      {
        type: 'predict', id: 'bend-it',
        title: 'Bend the route',
        body: S`This force field is different. The start and end stay put, and only the middle of the path moves.`,
        question: 'Will the total work change?',
        figure: { widget: 'multi.line-integral', params: { field: 'slope', my: 1.2, compare: false }, controls: [], readout: true },
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, only the end points matter here', correct: true, feedback: S`This force is the gradient of one function, so the work is that function's change.` },
            { text: 'Yes, a longer path does more work', feedback: S`Length alone does nothing: parts against the force subtract.` },
            { text: 'Yes, in every force field', feedback: S`The swirl behaved that way. This field does not.` }
          ]
        },
        then: { set: { my: -1.4, mx: 1.5, compare: true }, animate: 'glide' },
        reveal: S`The work is the same. Fields with this property are called conservative.`
      },
      {
        type: 'idea', id: 'line-integral',
        title: 'Work along a curve',
        body: S`<p>Cut the path into short steps $d\mathbf{r}$. On each step the force does $\mathbf{F}\cdot d\mathbf{r}$. Add them:</p><p>$$W = \int_C \mathbf{F}\cdot d\mathbf{r} = \int_a^b \mathbf{F}(\mathbf{r}(t))\cdot\mathbf{r}'(t)\,dt$$</p><p>Traveling the other way flips the sign.</p>`,
        figure: { widget: 'multi.line-integral', params: { field: 'wind' }, controls: ['field', 't'], readout: true }
      },
      {
        type: 'check', id: 'method',
        title: 'Set up the integral',
        question: S`Put the steps for computing $\int_C \mathbf{F}\cdot d\mathbf{r}$ in order.`,
        answer: {
          kind: 'order',
          items: [
            S`Parametrize the path as $\mathbf{r}(t)$ for $a \le t \le b$`,
            S`Substitute the coordinates of $\mathbf{r}(t)$ into $\mathbf{F}$`,
            S`Dot the result with $\mathbf{r}'(t)$`,
            S`Integrate from $a$ to $b$`
          ],
          feedback: {
            0: 'Everything else depends on the parameter. Choose it first.',
            1: 'Evaluate the force on the path before you dot it.',
            2: S`The dot product turns two vectors into the integrand.`
          }
        },
        reveal: S`The direction of $t$ sets the orientation of $C$.`
      },
      {
        type: 'check', id: 'parabola-work',
        title: 'Follow a parabola',
        question: S`Find the work of $\mathbf{F} = \langle y, 2x\rangle$ along $\mathbf{r}(t) = \langle t, t^2\rangle$, $0 \le t \le 1$. Give 3 decimals.`,
        answer: {
          kind: 'number', accept: [1.667], tolerance: 0.001,
          verify: () => { let sum = 0; const dt = 1 / 2000; for (let i = 0; i < 2000; i++) { const t = (i + 0.5) * dt; sum += (t * t * 1 + 2 * t * 2 * t) * dt; } return Math.round(sum * 1e5) / 1e5; },
          feedback: {
            0.333: S`That keeps only the first component. Add $2x \cdot y'(t)$ as well.`,
            1.333: S`The integrand is $\mathbf{F}\cdot\mathbf{r}' = t^2 \cdot 1 + 2t \cdot 2t$. Check that you have both terms and the factor $2t$.`
          }
        },
        hint: S`$\mathbf{F}(\mathbf{r}(t)) = \langle t^2, 2t\rangle$.`,
        reveal: S`$\int_0^1 (t^2 + 4t^2)\,dt = \tfrac53 \approx 1.667$.`
      },
      {
        type: 'derive', id: 'ftc',
        title: 'The shortcut',
        body: S`Suppose $\mathbf{F} = \nabla f$ is continuous. Then $f$ is called a potential of $\mathbf{F}$. Take a smooth path $\mathbf{r}(t)$ for $a \le t \le b$.`,
        figure: { widget: 'multi.line-integral', params: { field: 'slope', my: 1.2, t: 0.4 }, controls: ['t'], readout: true, caption: 'This force is the gradient of a height. The work so far is the height gained.' },
        steps: [
          { text: S`$\int_C \nabla f\cdot d\mathbf{r} = \int_a^b \nabla f(\mathbf{r}(t))\cdot\mathbf{r}'(t)\,dt$.`, why: 'This is the definition.' },
          { ask: 'Which rule reads the integrand?', tex: S`\nabla f(\mathbf{r})\cdot\mathbf{r}' = \frac{d}{dt}f(\mathbf{r}(t))`, why: 'The chain rule.' },
          { ask: 'Now integrate a derivative.', tex: S`\int_C \nabla f\cdot d\mathbf{r} = f(B) - f(A)`, why: S`The fundamental theorem of calculus, with $B = \mathbf{r}(b)$ and $A = \mathbf{r}(a)$.` }
        ]
      },
      {
        type: 'check', id: 'potential',
        title: 'Find the potential',
        body: S`Let $\mathbf{F} = \langle 2xy,\; x^2 + 3\rangle$.`,
        question: 'Which function is a potential?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$x^2y + 3y$`, correct: true, feedback: S`Its partials are $2xy$ and $x^2+3$.` },
            { text: S`$x^2y + 3x$`, feedback: S`Then $f_x = 2xy + 3$. The $3$ belongs to $f_y$.` },
            { text: S`$x^2y + x^2y + 3y$`, feedback: S`Adding both integrals counts the shared term twice.` }
          ]
        },
        hint: S`Integrate the first component in $x$, then match the second.`,
        reveal: S`$\int 2xy\,dx = x^2y + g(y)$, and $g'(y) = 3$ gives $g = 3y$.`
      },
      {
        type: 'check', id: 'use-potential',
        title: 'Skip the path',
        question: S`What work does $\mathbf{F} = \langle 2xy,\; x^2 + 3\rangle$ do from $(0,0)$ to $(2,1)$, along any path?`,
        answer: {
          kind: 'number', accept: [7], tolerance: 0,
          verify: () => (2 * 2 * 1 + 3 * 1) - 0,
          feedback: { 4: S`You left out the $3y$ term of the potential.` }
        },
        hint: S`Evaluate $f = x^2y + 3y$ at both ends.`,
        reveal: S`$f(2,1) - f(0,0) = 4 + 3 = 7$.`
      },
      {
        type: 'define', id: 'conservative',
        title: 'Conservative fields',
        term: 'Conservative field',
        statement: S`These say the same thing: $\mathbf{F} = \nabla f$; work depends only on the end points; every closed loop gives zero work.`,
        hypotheses: [S`$\mathbf{F} = \langle P, Q\rangle$ is continuous.`, 'The domain is open and connected.', S`With continuous partials, $\mathbf{F} = \nabla f$ forces $P_y = Q_x$.`]
      },
      {
        type: 'check', id: 'which-conserve',
        title: 'Spot the gradients',
        question: S`Which fields $\langle P, Q\rangle$ pass the test $P_y = Q_x$ on the whole plane? Pick every one.`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\langle y, x\rangle$`, correct: true, feedback: S`One more field passes. Compare $P_y$ and $Q_x$ for $\langle y, x\rangle$.` },
            { text: S`$\langle 2x, 0\rangle$`, correct: true, feedback: S`One more field passes. In $\langle 2x, 0\rangle$, what are the derivative of $2x$ in $y$ and of $0$ in $x$?` },
            { text: S`$\langle -y, x\rangle$`, feedback: S`$P_y = -1$ and $Q_x = 1$. This field rotates.` },
            { text: S`$\langle 0, x\rangle$`, feedback: S`$P_y = 0$ and $Q_x = 1$. It pushes harder on one side than the other.` }
          ]
        },
        hint: S`Differentiate the first part in $y$ and the second in $x$.`,
        reveal: S`The potentials are $xy$ and $x^2$. On the whole plane, which has no holes, a field with continuous partials that passes the test has a potential.`
      },
      {
        type: 'counterexample', id: 'vortex',
        title: 'A hole matters',
        claim: S`If $P_y = Q_x$ at every point of the domain, the field is conservative.`,
        body: S`The field $\dfrac{\langle -y, x\rangle}{x^2+y^2}$ passes the test away from the origin. On a circle of radius $2$ it points along the path with size $\tfrac12$.`,
        question: 'About how much work does it do once counterclockwise around the red circle?',
        figure: { widget: 'multi.field-flow', params: { field: 'whirl', loop: 2 }, controls: [], readout: false, locked: true, caption: S`The red circle has radius $2$. The field is undefined at the open dot in the middle.` },
        answer: { kind: 'estimate', min: -10, max: 10, step: 0.1, value: 6.3, tolerance: 0.4, verify: () => 0.5 * 2 * Math.PI * 2 },
        reveal: S`The force lines up with every step, so nothing cancels. The work is size times length: $\tfrac12 \cdot 4\pi = 2\pi \approx 6.3$. A potential would give $0$ around a loop, so none exists on this domain.`,
        drops: S`The domain must also have no holes (simply connected). Here the origin is missing.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Direction and units',
        tests: [
          { name: 'Reversal', result: S`Work changes sign. The scalar integral $\int_C f\,ds$ does not.` },
          { name: 'Speed', result: 'Walking the same route faster gives the same work.' },
          { name: 'Perpendicular force', result: 'A force that stays perpendicular to the path does no work.' },
          { name: 'Units', result: 'Newtons times meters give joules.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Turn a path integral into a one-variable integral with $\mathbf{F}(\mathbf{r}(t))\cdot\mathbf{r}'(t)$.`,
          S`Find a potential and use $f(B) - f(A)$.`,
          'Check the domain for holes before trusting the derivative test.'
        ]
      }
    ]
  });

  register('surface-integrals-flux', {
    objective: S`Measure curved surfaces with small tiles, and compute how much of a field passes through one.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'tile-the-dome',
        title: 'Tile a dome',
        body: S`Flat tiles cover a curved dome. Use more, smaller tiles and compare their total with the true area.`,
        figure: { widget: 'lab.surface-area', params: { skin: 'dome', n: 4, arrows: false }, controls: ['n'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'close' }, prompt: 'Bring the miss below 0.2 percent.' },
        reveal: S`Each tile lies nearly flat against a small piece of the dome. Their areas add to a number that settles as the tiles shrink.`
      },
      {
        type: 'idea', id: 'patch-element',
        title: 'From grid to patch',
        body: S`<p>Describe a surface as $\mathbf{r}(u,v)$. A small $du$ by $dv$ rectangle in the parameters maps to a patch with edges $\mathbf{r}_u\,du$ and $\mathbf{r}_v\,dv$. Its area is</p><p>$$dS = |\mathbf{r}_u\times\mathbf{r}_v|\,du\,dv$$</p><p>Drag the cell on the flat grid and watch its patch.</p>`,
        figure: { widget: 'multi.surface-patch', params: { sheet: 'bowl', pu: 0.4, pv: 0.4 }, controls: ['sheet'], readout: true }
      },
      {
        type: 'discover', id: 'near-the-pole',
        title: 'Squeeze a cell',
        body: S`On the sphere, the parameters are the angle from the pole and the angle around it. Every flat cell has the same size.`,
        figure: { widget: 'multi.surface-patch', params: { sheet: 'sphere', pu: 0.4, pv: 0.4 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'pole' }, prompt: 'Find a cell that almost shrinks to nothing.' },
        reveal: S`Near a pole the circles of latitude are tiny. The stretch factor $\sin\varphi$ on the unit sphere goes to zero there.`
      },
      {
        type: 'check', id: 'tilted-square',
        title: 'A tilted square',
        body: S`For a graph $z = g(x,y)$, one gets $dS = \sqrt{1 + g_x^2 + g_y^2}\,dA$.`,
        question: S`What is the area of $z = 2x + 2y$ above the unit square?`,
        answer: {
          kind: 'number', accept: [3], tolerance: 0,
          verify: () => Math.sqrt(1 + 4 + 4),
          feedback: {
            1: S`$1$ is the shadow on the floor. The tilted sheet is larger.`,
            5: S`That is $1 + 2 + 2$. Square both slopes and take the root: $\sqrt{1 + 4 + 4}$.`,
            9: S`That is $1 + 4 + 4$. The factor is its square root.`
          }
        },
        hint: S`Both slopes are $2$.`,
        reveal: S`The factor is $\sqrt{9} = 3$ everywhere, so the area is $3$.`
      },
      {
        type: 'predict', id: 'rain',
        title: 'Rain on a dome',
        body: S`Rain falls straight down, steadily. A flat disk tarp and a dome cover the same circle of ground.`,
        question: 'Which one catches more water each second?',
        figure: { widget: 'lab.surface-area', params: { skin: 'dome', n: 10, u: 0.94, v: 0.2, arrows: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'They catch the same amount', correct: true, feedback: S`Every drop headed for the disk would meet the dome, and no other drop does.` },
            { text: 'The dome, because it has more area', feedback: S`The extra cloth is steep, so each square meter of it meets less rain.` },
            { text: 'The disk, because it is flat', feedback: S`Flat helps each square meter, but the disk has fewer of them.` }
          ]
        },
        then: { set: { v: 0.95 }, animate: 'glide' },
        reveal: S`The marked tile near the rim is large but steep, so its shadow on the ground is thin. The shadows of all the tiles together fill exactly the disk.`
      },
      {
        type: 'define', id: 'flux',
        title: 'Flux',
        term: 'Flux',
        symbol: S`$\iint_S \mathbf{F}\cdot\mathbf{n}\,dS$`,
        statement: S`Flux adds the part of $\mathbf{F}$ along the unit normal $\mathbf{n}$ over the surface. It is the volume per second crossing $S$ when $\mathbf{F}$ is a flow velocity.`,
        hypotheses: [S`$S$ is piecewise smooth.`, S`$S$ has two sides, and one normal is chosen.`, S`$\mathbf{F}$ is continuous on $S$.`]
      },
      {
        type: 'check', id: 'uniform',
        title: 'Uniform flow',
        body: S`The flow is $\mathbf{F} = \langle 2, 1, 3\rangle$ m/s. A flat $4$ m² window lies level.`,
        question: 'What is the upward flux, in cubic meters per second?',
        answer: {
          kind: 'number', accept: [12], tolerance: 0, unit: 'm³/s',
          verify: () => (2 * 0 + 1 * 0 + 3 * 1) * 4,
          feedback: {
            24: S`Adding the components counts sideways flow, which slides along the window.`,
            3: S`$3$ is the normal speed. Multiply by the area.`
          }
        },
        hint: S`The upward normal is $\langle 0,0,1\rangle$.`,
        reveal: S`$\mathbf{F}\cdot\mathbf{n} = 3$, and $3 \cdot 4 = 12$ m³/s.`
      },
      {
        type: 'derive', id: 'graph-formula',
        title: 'Flux over a graph',
        body: S`Take $z = g(x,y)$ with the normal pointing up, and $\mathbf{F} = \langle P, Q, R\rangle$. A small step in $x$ and one in $y$ span a patch.`,
        figure: { widget: 'multi.surface-patch', params: { sheet: 'sheet', pu: 0.4, pv: 0.4 }, controls: [], readout: false },
        steps: [
          { text: S`The edges are $\langle 1, 0, g_x\rangle\,dx$ and $\langle 0, 1, g_y\rangle\,dy$.`, why: 'A step in x or y along the surface.' },
          { ask: 'Cross them.', tex: S`\mathbf{n}\,dS = \langle -g_x, -g_y, 1\rangle\,dx\,dy`, why: 'The third component is positive, so it points up.' },
          { ask: S`Dot with $\mathbf{F}$.`, tex: S`\Phi = \iint_D (-Pg_x - Qg_y + R)\,dA`, why: S`$D$ is the shadow of $S$ on the floor. No square root remains.` }
        ]
      },
      {
        type: 'counterexample', id: 'bigger',
        title: 'More cloth, same flux',
        claim: 'A larger surface with the same rim always has larger flux.',
        body: S`Let $\mathbf{F} = \langle 0,0,1\rangle$. Compare the upward flux through the unit disk and through the unit hemisphere on the same rim, with area $2\pi$.`,
        question: 'What is the flux through the hemisphere?',
        answer: {
          kind: 'number', accept: [3.14], tolerance: 0.01,
          verify: () => { let sum = 0; const d = Math.PI / 2 / 1000; for (let i = 0; i < 1000; i++) { const p = (i + 0.5) * d; sum += Math.cos(p) * Math.sin(p) * d; } return 2 * Math.PI * sum; },
          feedback: { 6.28: S`That multiplies the field by the whole area. Only the normal component counts.` }
        },
        hint: 'Think of the rain.',
        reveal: S`Both fluxes are $\pi$.`,
        drops: S`Flux depends on the normal component, not on area alone.`
      },
      {
        type: 'check', id: 'sphere-out',
        title: 'Outward from a ball',
        body: S`$\mathbf{F} = \langle x,y,z\rangle$ points straight out, with size $2$ on the sphere of radius $2$.`,
        question: 'About how large is the outward flux?',
        answer: { kind: 'estimate', min: 0, max: 200, step: 1, value: 101, tolerance: 8, verify: () => 2 * 4 * Math.PI * 4 },
        reveal: S`$\mathbf{F}\cdot\mathbf{n} = 2$ everywhere, and the area is $4\pi\cdot2^2 = 16\pi$. So the flux is $32\pi \approx 101$. A constant normal part skips the integration.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Signs and edges',
        tests: [
          { name: 'Flip the normal', result: 'The flux changes sign.' },
          { name: 'Flow along the surface', result: 'A tangent field has zero flux.' },
          { name: 'One-sided surfaces', result: S`A Möbius band has no consistent normal, so flux through it is undefined.` },
          { name: 'Units', result: 'Velocity times area gives volume per second.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Build $dS$ from $|\mathbf{r}_u\times\mathbf{r}_v|$.`,
          'State which normal you chose, then dot the field with it.',
          'Use symmetry when the normal component is constant.'
        ]
      }
    ]
  });

  register('stokes-divergence-theorems', {
    objective: S`Trade an integral over a boundary for one over the inside, using the theorems of Green, Stokes, and Gauss.`,
    minutes: 11,
    cards: [
      {
        type: 'discover', id: 'glue-cells',
        title: 'Glue the cells',
        say: S`Each square cell shows the work that a field does in one trip around its edge, which is called its circulation. Watch the arrows where two cells meet, and push the cells together.`,
        sayWhy: S`Only the outer rim survives, and the total stays the same. Each shared edge is walked once in each direction, so those two contributions cancel.`,
        body: S`A field does work once around the edge of each cell. That work is the cell's <strong>circulation</strong>, the number inside it. Watch the arrows on the edges that meet.`,
        figure: { widget: 'multi.green-cells', params: { apart: 1 }, controls: ['apart'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'join' }, prompt: 'Push the cells together.' },
        reveal: S`Each shared edge is walked once in each direction, so it cancels. Only the outer rim survives, yet the total is the same.`
      },
      {
        type: 'idea', id: 'green',
        title: 'Green',
        say: S`Shrink the cells, and each one circulates by about its curl times its area. Adding them gives Green's theorem, in which the work around the boundary equals the curl added up over the region. Here P and Q are the field's components, and they need continuous partial derivatives on and around the region. Travel the boundary with that region on your left.`,
        body: S`<p>Shrink the cells. The circulation of one tiny cell is $(Q_x - P_y)\,dA$, the <strong>curl</strong> times its area. Adding all cells gives Green's theorem:</p><p>$$\oint_C P\,dx + Q\,dy = \iint_D (Q_x - P_y)\,dA$$</p><p>$D$ is bounded, and its boundary $C$ is piecewise smooth and traveled with $D$ on your left. $P$ and $Q$ need continuous partial derivatives on an open set that contains $D$.</p>`,
        figure: { widget: 'multi.green-cells', params: { apart: 0 }, controls: ['field'], readout: true }
      },
      {
        type: 'check', id: 'green-square',
        title: 'Go around a square',
        say: S`Put the theorem to use on the field with components x squared minus y, and x plus y squared. What is its circulation counterclockwise around a square of side three?`,
        sayWhy: S`Eighteen. The curl is two everywhere, one minus negative one, so you only need twice the area of the square.`,
        question: S`Find $\oint (x^2 - y)\,dx + (x + y^2)\,dy$ counterclockwise around a square of side $3$.`,
        answer: {
          kind: 'number', accept: [18], tolerance: 0,
          verify: () => (1 - -1) * 9,
          feedback: {
            0: S`$Q_x - P_y = 1 - (-1) = 2$. The signs add.`,
            9: S`The integrand is $2$, so the result is twice the area.`
          }
        },
        hint: S`Compute $Q_x - P_y$ first.`,
        reveal: S`The curl is $2$ everywhere, so the loop equals $2 \cdot 9 = 18$.`
      },
      {
        type: 'discover', id: 'membrane',
        title: 'Stretch a membrane',
        say: S`Green's theorem works in a flat region. For a surface in space, picture a membrane stretched on a fixed circular rim, with arrows showing the field's curl. Stretch it until its area is more than twice that of the flat disk, and watch the flux of the curl.`,
        sayWhy: S`The flux does not move, however far you stretch. It always equals the circulation around the rim, and the rim never changed.`,
        body: S`A membrane hangs on a fixed red rim, and the blue arrows are the field's curl. A flat disk on this rim would have area $6.16$. Pull the membrane far from flat.`,
        figure: { widget: 'lab.stokes', params: { field: 'mixed', h: 0.8 }, controls: ['h', 'ripple'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'double' }, prompt: 'Give the membrane more than twice the area of the flat disk.' },
        reveal: S`The area doubled and the flux of the curl did not move. It equals the circulation around the rim, and the rim never changed.`
      },
      {
        type: 'define', id: 'stokes',
        title: 'Stokes',
        say: S`By Stokes' theorem, the flux of the curl through a surface equals the circulation around its rim. The surface must be bounded, piecewise smooth, and two sided, and the field needs continuous partial derivatives on and around it. The direction around the rim follows your right hand. With the thumb along the normal, your fingers point the way.`,
        term: 'Stokes theorem',
        statement: S`$\displaystyle\oint_C \mathbf{F}\cdot d\mathbf{r} = \iint_S (\nabla\times\mathbf{F})\cdot\mathbf{n}\,dS$, where $C$ is the boundary of $S$ and $\nabla\times\mathbf{F}$ is the curl.`,
        hypotheses: [S`$S$ is bounded, piecewise smooth, and two-sided.`, S`$C$ follows the right hand rule: thumb along $\mathbf{n}$, fingers along $C.$`, S`$\mathbf{F}$ has continuous partials on an open set that contains $S.$`]
      },
      {
        type: 'check', id: 'closed-curl',
        title: 'No rim at all',
        say: S`Try it on a whole sphere, with a smooth field. What is the total flux of the curl going out through it?`,
        sayWhy: S`It is zero. A closed surface has no boundary, so the line integral in the theorem has nothing to add up.`,
        question: S`What is the flux of $\nabla\times\mathbf{F}$ out of a whole sphere, if $\mathbf{F}$ is smooth?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0$`, correct: true, feedback: S`Cut the sphere in two halves: their rim integrals cancel.` },
            { text: S`The circulation around the equator`, feedback: S`Each half has the equator as boundary, but in opposite directions.` },
            { text: S`It depends on $\mathbf{F}$`, feedback: S`Every smooth field gives the same value here.` }
          ]
        },
        hint: 'What boundary does a sphere have?',
        reveal: S`A closed surface has no boundary, so the line integral in Stokes has nothing to add up.`
      },
      {
        type: 'discover', id: 'box',
        title: 'Cancel a source',
        say: S`In this picture, flow comes out of sources, marked plus, and vanishes into drains, marked minus. Move and resize the box until it holds a source and a drain and the total flux is zero.`,
        sayWhy: S`The net outflow is what the sources inside make, minus what the drains inside swallow. A source outside adds nothing, since its flow enters the box and leaves it again.`,
        body: S`Flow comes out of the sources, marked $+$, and vanishes into the drain, marked $-$. The arrows on the box sides show what crosses them.`,
        figure: { widget: 'multi.flux-box', params: {}, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'cancel' }, prompt: 'Box a source and a drain so the flux is zero.' },
        reveal: S`The net outflow equals what the sources inside make, minus what the drains inside swallow. Flow from a source outside enters the box and leaves it again, so it adds nothing.`
      },
      {
        type: 'discover', id: 'gauss-surface',
        title: 'Step outside',
        say: S`A charge sends field lines out in all directions, and a closed surface measures how many leave it, net of those coming in. Drag the charge until that flux is zero.`,
        sayWhy: S`The flux is zero once the charge is outside, for the same reason as with the box. Only whether the charge is inside matters, whatever the shape of the surface.`,
        body: S`A charge sends lines out in all directions. A closed surface counts the net number that leave.`,
        figure: { widget: 'lab.gauss', params: { set: 'one', size: 1.4, bend: 0.3 }, controls: ['bend', 'size'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'outside' }, prompt: 'Move the charge until the flux is zero.' },
        reveal: S`A line that enters the surface from outside must leave it again, so entries and exits cancel. For any shape, the flux depends only on whether the charge is inside.`
      },
      {
        type: 'define', id: 'divergence',
        title: 'Divergence theorem',
        say: S`This is the divergence theorem. The flux going out through the surface of a solid equals the divergence added up over its inside. For a field with components P, Q, and R, the divergence adds each component's derivative in its own direction. The solid must be bounded, with a piecewise smooth boundary. The normal points outward, and the field must be as smooth as Stokes asked, now on and around the solid.`,
        term: 'Divergence theorem',
        statement: S`$\displaystyle\iint_{\partial E} \mathbf{F}\cdot\mathbf{n}\,dS = \iiint_E \nabla\cdot\mathbf{F}\,dV$. The outward flux through the surface $\partial E$ equals the total source strength inside. For $\mathbf{F} = \langle P, Q, R\rangle$, the divergence is $\nabla\cdot\mathbf{F} = P_x + Q_y + R_z$.`,
        hypotheses: [S`$E$ is a bounded solid with piecewise smooth boundary.`, S`$\mathbf{n}$ points outward.`, S`$\mathbf{F}$ has continuous partials on an open set that contains $E.$`]
      },
      {
        type: 'check', id: 'enclosed',
        title: 'Use the inside',
        say: S`A closed surface holds a volume of five, and the field has components two x, y, and negative z. How much flux goes out?`,
        sayWhy: S`Ten. The divergence is two plus one minus one, which is two everywhere, so you multiply it by the volume.`,
        body: S`A closed surface encloses a volume of $5$. The field is $\mathbf{F} = \langle 2x, y, -z\rangle$.`,
        question: 'What is the outward flux?',
        answer: {
          kind: 'number', accept: [10], tolerance: 0,
          verify: () => (2 + 1 - 1) * 5,
          feedback: {
            20: S`The third partial is $-1$, so the divergence is $2$, not $4$.`,
            2: S`$2$ is the divergence. Multiply by the volume.`
          }
        },
        hint: S`Differentiate the first component in $x$, the second in $y$, and the third in $z$. Add the results.`,
        reveal: S`$\nabla\cdot\mathbf{F} = 2 + 1 - 1 = 2$, so the flux is $2\cdot5 = 10$, whatever the shape.`
      },
      {
        type: 'check', id: 'match',
        title: 'One pattern',
        say: S`Stokes turns work around a rim into the flux of something, and the divergence theorem, also named for Gauss, turns surface flux into a volume integral. Which quantity does each one integrate?`,
        sayWhy: S`The curl goes with Stokes and the divergence with Gauss. In each theorem, a derivative added over a region equals the field added over its edge.`,
        question: 'Complete the two theorems.',
        answer: {
          kind: 'slots',
          template: S`Stokes: rim work equals surface flux of the {0}.<br>Gauss: surface flux equals the volume integral of the {1}.`,
          tiles: ['curl', 'divergence', 'gradient', 'potential'],
          solution: ['curl', 'divergence'],
          feedback: {
            '0:divergence': S`Circulation around a rim measures rotation, which is curl.`,
            '1:curl': S`Flux out of a solid counts sources, which is divergence.`,
            '0:gradient': S`A gradient has zero circulation. The rim integral needs the curl.`
          }
        },
        hint: 'One theorem measures spinning, the other spreading.',
        reveal: 'In each theorem, a derivative added over a region equals the field added over its edge.'
      },
      {
        type: 'counterexample', id: 'singular',
        title: 'A hidden source',
        say: S`You might expect a field with zero divergence to have no flux through any closed surface. Take the position vector r, divided by the cube of its length. Its divergence is zero away from the origin, and on the unit sphere it points outward with size one. What is its outward flux through that sphere?`,
        sayWhy: S`The flux is four pi, the area of the sphere times one, so the claim is false. The theorem needs continuous partial derivatives on the whole solid, and this field blows up at the center. A source sits there, like the charge you moved earlier.`,
        claim: 'A field with zero divergence has zero flux through every closed surface.',
        body: S`$\mathbf{F} = \mathbf{r}/|\mathbf{r}|^3$ has zero divergence away from the origin. On the unit sphere it points outward with size $1$.`,
        question: 'What is its outward flux through the unit sphere?',
        answer: {
          kind: 'number', accept: [12.57], tolerance: 0.02,
          verify: () => { let area = 0; const d = Math.PI / 1000; for (let i = 0; i < 1000; i++) area += 2 * Math.PI * Math.sin((i + 0.5) * d) * d; return 1 * area; },
          feedback: { 0: S`The field is $1$ along the normal at every point, so the flux cannot cancel.` }
        },
        hint: 'Size times area.',
        reveal: S`The flux is $1\cdot4\pi = 4\pi$.`,
        drops: S`The field needs continuous partials on the whole solid. This one blows up at the center, where a source sits, like the charge you moved earlier.`
      },
      {
        type: 'limits', id: 'checks',
        title: 'Check before using',
        say: S`Reversing the rim or the normal flips the sign. Before you trade one side of a theorem for the other, look for points inside where the field is undefined, and then pick whichever side is easier. For a flat surface in the plane z equals zero with the upward normal, Stokes turns back into Green.`,
        tests: [
          { name: 'Orientation', result: 'Reverse the rim or the normal and the sign flips.' },
          { name: 'Smoothness', result: 'Look for points where the field is undefined inside.' },
          { name: 'Easier side', result: 'Choose whichever side is simpler. Sometimes the boundary wins, sometimes the inside.' },
          { name: 'Flat case', result: S`For a flat surface in the plane $z=0$ with the upward normal, Stokes becomes Green.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        say: S`You can explain Green's theorem by the inner edges canceling, and you can choose the easiest surface on a given rim for Stokes. You can also turn flux through a closed surface into a volume integral.`,
        points: [
          'Explain Green as inner edges canceling.',
          'Choose the easiest surface with the given rim for Stokes.',
          'Turn a closed surface flux into a volume integral of the divergence.'
        ]
      }
    ]
  });
})();
