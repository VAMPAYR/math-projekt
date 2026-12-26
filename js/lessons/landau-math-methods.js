/* Card lessons for the module "landau-math-methods". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('landau-math-methods', topicId, spec);

  register('analytic-functions', {
    objective: S`Test whether a function has a complex derivative, and say what that derivative does to a small square.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'double',
        title: 'Double the square',
        body: S`Drag $z$. The map $w = z^2$ carries its square to the lower grid, drawn at half scale. Each quotient below is the change in $w$ divided by a tiny step in $z$. A quotient of $3 + 4i$ has length $5$, so that step grows $5$ times.`,
        figure: { widget: 'field.conformal', params: { map: 'square', x: 1.1, y: 0.5 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'stretch-two' }, prompt: S`Find a point where tiny sides come out twice as long.` },
        reveal: S`Every point at distance $1$ from the origin works. A tiny square there doubles its sides, may turn, and keeps its right angles. The square you see is large enough to bend a little.`
      },
      {
        type: 'predict', id: 'conjugate',
        title: 'Now mirror the plane',
        body: S`A quotient is the change in $w$ divided by a tiny step in $z$, real or imaginary. For $z^2$ the two agree. Next: $w = \overline z = x - iy$.`,
        question: S`What will the two quotients read for $\overline z$?`,
        figure: { widget: 'field.conformal', params: { map: 'square', x: 1, y: 0.5 }, controls: [] },
        then: { set: { map: 'mirror' } },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$1$ and $-1$`, correct: true, feedback: S`A real step $h$ changes $\overline z$ by $h$. An imaginary step $ih$ changes it by $-ih$. The quotients are $1$ and $-1$.` },
            { text: S`Both $1$`, feedback: S`Try the imaginary step: $\overline{z + ih} = \overline z - ih$, and dividing by $ih$ gives $-1$.` },
            { text: S`$1$ and $i$`, feedback: S`Divide the change by the step itself. The change is $-ih$ and the step is $ih$, so the quotient is real.` }
          ]
        },
        reveal: S`The map is smooth, yet no single complex number describes it near a point. It flips the square over, and no turn or scaling can do that.`
      },
      {
        type: 'idea', id: 'one-number',
        title: 'One number, every direction',
        body: S`<p>The <strong>complex derivative</strong> is the limit of $\dfrac{f(z + \Delta z) - f(z)}{\Delta z}$ as $\Delta z \to 0$ from <em>any</em> direction.</p><p>When it exists, a tiny step is multiplied by $f'(z)$, to first order: scaled by $|f'(z)|$ and, where $f'(z) \ne 0$, turned by its angle. For $z^2$ that number is $2z$.</p>`,
        figure: { widget: 'field.conformal', params: { map: 'square', x: 0.6, y: 0.8 }, controls: [] }
      },
      {
        type: 'check', id: 'act-like',
        title: 'Act like the derivative',
        body: S`At the point $i/2$, the derivative of $f(z) = z^2$ is a single number. Every tiny arrow leaving that point gets multiplied by it. In this figure the letters change jobs: $z$ is one such arrow, drawn large, and $w$ is your multiplier.`,
        figure: { widget: 'functions.complex-multiply', params: { mode: 'product', zx: 1.4, zy: 0.7, wx: 0.6, wy: 1.4 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'quarter-turn' }, prompt: S`Set $w$ to $f'(i/2)$.` },
        hint: S`$f'(z) = 2z$, taken at the point $i/2$.`,
        reveal: S`$f'(i/2) = i$. Multiplying by $i$ keeps every length and turns every arrow a quarter turn.`
      },
      {
        type: 'derive', id: 'cauchy-riemann',
        title: 'Two steps must agree',
        body: S`Write $f = u + iv$ with $z = x + iy$. Compare a real step with an imaginary one, two sides of the square in the $z$ plane.`,
        figure: { widget: 'field.conformal', params: { map: 'square', x: 1, y: 0.5 }, controls: [] },
        steps: [
          { tex: S`f'(z) = u_x + i\,v_x`, why: S`A real step $h$ changes only $x$, so the quotient tends to the $x$ derivatives.` },
          { ask: 'What do you divide by for an imaginary step?', tex: S`f'(z) = \frac{u_y + i\,v_y}{i} = v_y - i\,u_y`, why: S`The step is $ih$. It changes only $y$, and $1/i = -i$.` },
          { tex: S`u_x = v_y, \qquad u_y = -v_x`, why: S`One limit cannot have two values. Match real parts, then imaginary parts. These are the Cauchy–Riemann equations.` }
        ]
      },
      {
        type: 'check', id: 'partner',
        title: 'Build the partner',
        body: S`Take $u = 2xy$. You want $v$ with $u_x = v_y$ and $u_y = -v_x$, and $v(0,0) = 0$.`,
        question: S`Fill in $v$.`,
        answer: {
          kind: 'slots',
          template: S`$v = {0}^2 - {1}^2$`,
          tiles: [S`$x$`, S`$y$`, S`$2x$`, S`$2y$`],
          solution: [S`$y$`, S`$x$`],
          feedback: {
            [S`0:$x$`]: S`Then no term $+y^2$ is left. You need $v_y = u_x = 2y$, so $y^2$ comes with a plus sign.`,
            [S`0:$2x$`]: S`The first square needs a $y$ in it, because $v_y = u_x = 2y$.`,
            [S`0:$2y$`]: S`Differentiate $(2y)^2$: you get $8y$. You need $v_y = 2y$.`,
            [S`1:$2x$`]: S`Then $v_x = -8x$. The second equation asks for $v_x = -u_y = -2x$.`,
            [S`1:$2y$`]: S`The second square needs an $x$ in it, because $v_x = -u_y = -2x$.`
          }
        },
        hint: S`Integrate $v_y = 2y$ in $y$, then fix the $x$ part with $v_x = -2x$.`,
        reveal: S`$v = y^2 - x^2$, and $u + iv = -i z^2$. On the whole plane, the real part alone fixes the function, up to an added imaginary constant.`
      },
      {
        type: 'define', id: 'analytic',
        title: 'Analytic on a region',
        term: 'Analytic function',
        symbol: S`$u_x = v_y,\; u_y = -v_x$`,
        statement: S`$f = u + iv$ is analytic on an open set $U$ when $f'(z)$ exists at every point of $U$. The two equations with continuous first partials on $U$ guarantee it.`,
        hypotheses: [S`$U$ is open: every point has a small disk inside $U$.`, S`$u_x, u_y, v_x, v_y$ are continuous on $U$.`, S`Both equations hold everywhere in $U$.`]
      },
      {
        type: 'check', id: 'critical',
        title: 'Where angles break',
        body: S`The map $z^2$ is analytic everywhere, yet angles fail to be preserved at one point. Drag $z$ to that point.`,
        figure: { widget: 'field.conformal', params: { map: 'square', x: 1.1, y: 0.5 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'lost' }, prompt: S`Move $z$ to the point where the right angle fails.` },
        hint: S`A tiny step gets multiplied by $f'(z)$. Which value of $f'$ leaves nothing to turn?`,
        reveal: S`At $z = 0$, $f' = 0$. The linear part vanishes and the $z^2$ term takes over: it doubles the angle between rays. Angles are kept only where $f' \ne 0$.`
      },
      {
        type: 'counterexample', id: 'root-xy',
        title: 'Equations at one point',
        claim: S`If both equations hold at $z = 0$, then $f'(0)$ exists.`,
        body: S`Try $f = \sqrt{|xy|}$. It vanishes on both axes, so all four partials at $0$ are $0$. Now step along the diagonal: $\Delta z = h(1 + i)$ with $h > 0$.`,
        question: S`What is the size of the quotient $|f(\Delta z)/\Delta z|$? Give two decimals.`,
        answer: {
          kind: 'number', accept: [0.71], tolerance: 0.006,
          verify: () => Math.sqrt(Math.abs(0.001 * 0.001)) / Math.hypot(0.001, 0.001),
          feedback: {
            0: S`The axes give $0$. On the diagonal $f = \sqrt{h \cdot h} = h$, which is not zero.`,
            1: S`$f = h$, but the step has length $|h(1 + i)| = h\sqrt 2$.`
          }
        },
        reveal: S`The quotient has size $1/\sqrt2$ on the diagonal and $0$ on the axes, so there is no limit. The partials are not continuous at $0$, and only two directions were ever tested.`,
        drops: S`Continuity of the partials at the point. Without it, the two axes say nothing about the other directions.`
      },
      {
        type: 'check', id: 'area', confidence: true,
        title: 'Scale an area',
        body: S`A heat map of a plate is redrawn with $w = e^z$. Lengths near a point scale by $|f'(z)|$.`,
        question: S`By about what factor does a tiny area near $z = 1 + 2i$ grow?`,
        answer: { kind: 'estimate', min: 0, max: 12, step: 0.1, value: 7.4, tolerance: 0.5, unit: 'times', verify: () => Math.exp(1) ** 2 },
        hint: S`Both sides of a tiny square stretch. $|e^{x + iy}| = e^x$.`,
        reveal: S`$|f'| = e^1$, so areas grow by $e^2 \approx 7.4$. The angle $y = 2$ only turns the square.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Where it holds',
        tests: [
          { name: 'Constant', result: S`$f' = 0$ everywhere and both equations read $0 = 0$.` },
          { name: 'Harmonic', result: S`With smooth parts, $u_{xx} = v_{yx}$ and $u_{yy} = -v_{xy}$, so $u_{xx} + u_{yy} = 0$. The same holds for $v$.` },
          { name: 'A hole', result: S`$1/z$ is analytic only away from $0$. Claim nothing at the excluded point.` },
          { name: 'Logarithm', result: S`$\ln z$ has derivative $1/z$, but a full turn around $0$ adds $2\pi i$. A single branch needs a cut.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Test a derivative by comparing a real step with an imaginary step.`,
          S`Read $f'(z)$ as a turn and a scaling, with areas growing by $|f'|^2$.`,
          S`State the open set and continuity that the Cauchy–Riemann test needs.`
        ]
      }
    ]
  });

  register('residues-and-contours', {
    objective: S`Evaluate a contour integral from the residues inside it, and check the direction, the poles, and the arc.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'cancel',
        title: 'Catch two, get zero',
        body: S`Walk the loop and a running total of $\oint f\,dz$ builds up. Each cross is a pole, a point where $f$ blows up. Drag the loop and its size handle, and compare the total with the labels on the crosses inside.`,
        figure: { widget: 'field.contour-poles', params: { fn: 'three', cx: -1.7, cy: -0.1, r: 1, turn: 1 }, controls: ['walk'] },
        answer: { kind: 'manipulate', goal: { named: 'cancel' }, prompt: 'Enclose two crosses and still bring the total back to zero.' },
        reveal: S`Each enclosed cross adds its label times $2\pi i$, and $1$ and $-1$ cancel. A zero total does not mean the inside is free of trouble.`
      },
      {
        type: 'predict', id: 'grow',
        title: 'Shrink the loop',
        body: 'Now the loop runs around one cross only. Soon it shrinks toward that cross.',
        question: S`What happens to the total for a full turn?`,
        figure: { widget: 'field.contour-poles', params: { fn: 'three', cx: -1.3, cy: 0.5, r: 1.4, turn: 1 }, controls: [] },
        then: { set: { r: 0.5 } },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It stays the same', correct: true, feedback: S`The path of the running total changes shape, but it ends at the same point.` },
            { text: 'It shrinks with the radius', feedback: S`The path is shorter, but $f$ is larger close to the point. The two effects cancel exactly.` },
            { text: 'It grows, because $f$ is larger', feedback: S`$f$ is larger near the point, but the path is shorter by the same factor.` }
          ]
        },
        reveal: S`Between the two loops the function has a derivative everywhere, so both loops give the same total. Only the enclosed crosses matter.`
      },
      {
        type: 'derive', id: 'one-power',
        title: 'Only one power survives',
        body: S`Near a bad point $z_0$, write $f$ in powers of $z - z_0$. Integrate one power on a circle $z = z_0 + \epsilon e^{i\theta}$.`,
        steps: [
          { tex: S`\oint (z - z_0)^n\,dz = i\,\epsilon^{n+1} \int_0^{2\pi} e^{i(n+1)\theta}\,d\theta`, why: S`$dz = i\epsilon e^{i\theta} d\theta$.` },
          { ask: 'When does the integral over a full turn survive?', text: S`For $n \ne -1$ the exponential runs through whole turns and integrates to $0$.`, why: S`Its values point every way equally.` },
          { tex: S`\oint \frac{dz}{z - z_0} = 2\pi i`, why: S`For $n = -1$ the integrand is the constant $i$. The radius $\epsilon$ has dropped out.` },
          { text: S`So a loop around $z_0$ reads off one coefficient: that of $(z - z_0)^{-1}$. It is the <strong>residue</strong>.`, why: S`The series must converge on a punctured disk around $z_0$, and the circle must lie in that disk.` }
        ]
      },
      {
        type: 'define', id: 'theorem',
        title: 'The residue theorem',
        term: 'Residue theorem',
        symbol: S`$\oint_C f\,dz = 2\pi i \sum \mathrm{Res}$`,
        statement: S`The integral equals $2\pi i$ times the sum of the residues at the singularities inside $C$.`,
        hypotheses: [S`$C$ is a simple closed loop, run counterclockwise.`, S`$f$ is analytic on and inside $C$, apart from finitely many isolated singularities.`, S`No singularity lies on $C$.`]
      },
      {
        type: 'check', id: 'double-pole',
        title: 'A louder blow-up',
        body: S`$1/z^2$ blows up faster than $1/z$. Drag the loop around the origin and read the total.`,
        figure: { widget: 'field.contour-poles', params: { fn: 'double', cx: -1.7, cy: -0.1, r: 1, turn: 1 }, controls: ['walk'] },
        answer: { kind: 'manipulate', goal: { named: 'double-zero' }, prompt: 'Enclose the pole.' },
        reveal: S`The total is $0$, because $1/z^2$ has no $1/z$ term. How fast a function blows up does not set its residue.`
      },
      {
        type: 'check', id: 'clockwise',
        title: 'Run it backwards',
        body: S`A loop runs <strong>clockwise</strong> around two poles with residues $2$ and $-1$, and no others.`,
        question: S`What is $\oint f\,dz$ divided by $2\pi i$?`,
        answer: {
          kind: 'number', accept: [-1], tolerance: 0, verify: () => -(2 + -1),
          feedback: {
            1: S`That is the counterclockwise value. Reversing the direction reverses every step $dz$.`,
            '-3': S`Keep the sign of each residue: add $2$ and $-1$ first, then reverse.`,
            3: S`Add the residues with their signs, then account for the clockwise direction.`
          }
        },
        reveal: S`$2 + (-1) = 1$, and clockwise flips the sign: $-1$.`
      },
      {
        type: 'idea', id: 'real-line',
        title: 'Close a real integral',
        body: S`<p>To find $\int_{-\infty}^{\infty} f(x)\,dx$, take the segment $[-R, R]$ and add a semicircle of radius $R$.</p><p>The loop integral comes from residues. Let $R \to \infty$. If the real integral converges and the arc's part tends to $0$, the loop value <em>is</em> the real integral.</p>`,
        figure: { widget: 'field.contour-poles', params: { fn: 'lorentz', cx: 0, cy: 1, r: 0.8, turn: 1 }, controls: [], caption: S`The circle stands in for the semicircle. Both hold the pole at $i$ and no other.` }
      },
      {
        type: 'check', id: 'upper',
        title: 'Reach plus pi',
        body: S`The poles of $1/(1 + z^2)$ sit at $i$ and $-i$. Any loop around the same pole in the same direction gives the same value, so a circle can stand in for a large semicircle.`,
        figure: { widget: 'field.contour-poles', params: { fn: 'lorentz', cx: 0, cy: -1, r: 0.8, turn: 1 }, controls: ['walk', 'turn'] },
        answer: { kind: 'manipulate', goal: { named: 'upper' }, prompt: S`Make $\oint f\,dz$ equal to $+\pi$.` },
        hint: S`The pole at $i$ has residue $-i/2$. Which direction around it gives $+\pi$?`,
        reveal: S`Counterclockwise around $i$: $2\pi i \cdot (-i/2) = \pi$. Clockwise around $-i$ also gives $\pi$, because two signs change. The integrand is positive on the real line, so $-\pi$ would expose a slip.`
      },
      {
        type: 'counterexample', id: 'arc',
        title: 'An arc that stays',
        claim: S`If $f(z) \to 0$ on a growing arc, the arc integral tends to $0$.`,
        body: S`Take $f = 1/z$ on the upper semicircle $z = Re^{i\theta}$, $0 \le \theta \le \pi$.`,
        question: S`What is the size of $\int_{\text{arc}} dz/z$? Give two decimals.`,
        answer: {
          kind: 'number', accept: [3.14], tolerance: 0.006, verify: () => Math.PI,
          feedback: {
            0: S`Substitute: $dz/z = i\,d\theta$. No $R$ is left to send the integral to zero.`,
            6.28: S`The arc covers half a turn, $0$ to $\pi$.`
          }
        },
        reveal: S`The arc gives $i\pi$ for every $R$. The integrand shrinks like $1/R$ while the length grows like $R$.`,
        drops: S`It is enough that the largest $|f|$ on the arc times the arc length tends to $0$. Decay of $|f|$ alone is too weak.`
      },
      {
        type: 'check', id: 'fill', confidence: true,
        title: 'Do one yourself',
        body: S`For $\int_{-\infty}^{\infty} \frac{dx}{x^2 + 4}$, close upward. The only pole inside is $z = 2i$, and the arc is at most $\pi R/(R^2 - 4) \to 0$.`,
        question: 'Fill in the residue and the integral.',
        answer: {
          kind: 'slots',
          template: S`$2\pi i \times {0} = {1}$`,
          tiles: [S`$\frac{1}{4i}$`, S`$\frac{1}{2i}$`, S`$\frac{\pi}{2}$`, S`$\pi$`],
          solution: [S`$\frac{1}{4i}$`, S`$\frac{\pi}{2}$`],
          feedback: {
            [S`0:$\frac{1}{2i}$`]: S`$z^2 + 4 = (z - 2i)(z + 2i)$. At $z = 2i$ the other factor is $4i$.`,
            [S`0:$\frac{\pi}{2}$`]: S`This place holds the residue at $2i$, before the factor $2\pi i$ goes in.`,
            [S`0:$\pi$`]: S`This place holds the residue at $2i$, before the factor $2\pi i$ goes in.`,
            [S`1:$\pi$`]: S`$2\pi i$ divided by $4i$ leaves $\pi/2$.`
          }
        },
        hint: S`For a simple pole of $1/q(z)$, the residue is $1/q'(z_0)$.`,
        reveal: S`$\mathrm{Res} = 1/(4i)$, so the integral is $\pi/2$. Check: the arctangent gives $\tfrac12(\pi/2 + \pi/2) = \pi/2$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Before you trust it',
        tests: [
          { name: 'Close below', result: S`In the last integral you would take the pole at $-2i$ clockwise. Two sign changes cancel and the answer is the same.` },
          { name: 'Waves', result: S`With $e^{ikz}$ and $k > 0$, close upward, where $|e^{ikz}| = e^{-ky} \le 1$. Then it is enough that the other factor tends to $0$ uniformly on the arc (Jordan's lemma).` },
          { name: 'On the path', result: 'A pole on the real axis needs a stated rule, such as a small detour or a principal value.' },
          { name: 'Branch cuts', result: 'A cut is a whole line of jumps. It needs its own contour, never a residue.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Read a loop integral as $2\pi i$ times the enclosed residues, with the sign set by direction.`,
          'Close a real integral and prove the arc vanishes before you equate.',
          S`Pick the half plane where an oscillating factor stays bounded.`
        ]
      }
    ]
  });

  register('laplace-response', {
    objective: S`Read a time response from the poles of its transform, and recover it with initial data and conditions intact.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'steady',
        title: 'Hold the swing steady',
        body: S`The plane holds two marks, mirror images of each other. The curve is the signal in time that they describe. Drag the upper mark and watch the curve.`,
        figure: { widget: 'field.laplace-poles', params: { sigma: -0.6, omega: 3, drive: 'push', sides: false }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'swing' }, prompt: 'Make the swing keep the same height forever.' },
        reveal: S`Both marks sit on the vertical axis. Left of it the swing fades. The distance from the horizontal axis sets how fast the signal swings.`
      },
      {
        type: 'predict', id: 'cross-over',
        title: 'Step to the right',
        body: S`Soon both marks move to the right of the vertical axis, to real part $+0.4$. They stay $3$ units from the horizontal axis.`,
        question: 'What will the signal do?',
        figure: { widget: 'field.laplace-poles', params: { sigma: 0, omega: 3, drive: 'push', sides: false }, controls: [] },
        then: { set: { sigma: 0.4, sides: true }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Swing with growing height', correct: true, feedback: S`The height follows $e^{0.4t}$.` },
            { text: 'Swing faster at the same height', feedback: S`Speed comes from the distance to the horizontal axis, which has not changed.` },
            { text: 'Fade more slowly', feedback: S`Fading belongs to the left side. The sign of the real part has changed.` }
          ]
        },
        reveal: S`The marks at $\sigma \pm i\omega$ stand for $e^{\sigma t}$ times a swing of angular frequency $\omega$.`
      },
      {
        type: 'idea', id: 'transform',
        title: 'What the marks are',
        body: S`<p>The <strong>Laplace transform</strong> of $f(t)$, $t \ge 0$, is $F(s) = \int_0^\infty e^{-st} f(t)\,dt$, where the integral converges.</p><p>For $f = e^{pt}$ it gives $F = \dfrac{1}{s - p}$, valid for $\mathrm{Re}\,s > \mathrm{Re}\,p$. The <strong>pole</strong> at $s = p$ records the exponential.</p>`,
        figure: { widget: 'field.laplace-poles', params: { sigma: -1, omega: 0, drive: 'push' }, controls: [] }
      },
      {
        type: 'derive', id: 'derivative-rule',
        title: 'Why initial values appear',
        body: S`Let $f$ be continuous for $t \ge 0$, with a derivative $f'$ that has at most a few jumps. Transform $f'$.`,
        steps: [
          { tex: S`\begin{aligned} \int_0^T e^{-st} f'\,dt = {} & e^{-sT} f(T) - f(0) \\ & + s\int_0^T e^{-st} f\,dt \end{aligned}`, why: S`Integrate by parts.` },
          { ask: 'What happens to the first term as $T$ grows?', tex: S`e^{-sT} f(T) \to 0`, why: S`Assume $f$ grows no faster than $e^{at}$ and take $\mathrm{Re}\,s > a$.` },
          { tex: S`\mathcal L\{f'\} = sF(s) - f(0)`, why: S`The starting value enters at once. No constant is left to fit later.` }
        ]
      },
      {
        type: 'check', id: 'translate',
        title: 'Turn an equation',
        body: S`A cup is $y$ degrees warmer than the room. With $t$ in hours it cools by $y' + 3y = 0$, and $y(0) = 2$.`,
        question: 'Build the transformed equation.',
        answer: {
          kind: 'slots',
          template: S`$(s + {0})\,Y(s) = {1}$`,
          tiles: ['3', '2', '0', '6'],
          solution: ['3', '2'],
          feedback: {
            '1:0': S`Then the start is lost. $\mathcal L\{y'\} = sY - y(0)$, and $y(0) = 2$ moves to the right side.`,
            '1:6': S`The starting value stands alone. The rate $3$ multiplies $Y$, not $y(0)$.`,
            '0:2': S`The number beside $s$ comes from the term $3y$.`
          }
        },
        reveal: S`$Y = 2/(s + 3)$: one pole at $-3$ with residue $2$, so $y = 2e^{-3t}$.`
      },
      {
        type: 'check', id: 'switch-on',
        title: 'Settle at a half',
        body: S`Now a steady input switches on: $y' + ay = 1$ with $y(0) = 0$. The input adds a pole at $s = 0$. The system's own pole, at $-a$, is yours to move.`,
        figure: { widget: 'field.laplace-poles', params: { sigma: -0.8, omega: 0, drive: 'step' }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'settle-half' }, prompt: S`Keep your pole on the real axis and make the signal settle at $\tfrac12$.` },
        hint: S`The signal stops changing when $ay = 1$.`,
        reveal: S`The pole is at $-2$, so $a = 2$. The residue at $s = 0$ gives the level $1/2$, and the pole at $-2$ gives the part that dies away.`
      },
      {
        type: 'define', id: 'inverse',
        title: 'Going back',
        term: 'Bromwich inversion',
        symbol: S`$f(t) = \frac{1}{2\pi i}\int_{c - i\infty}^{c + i\infty} e^{st}F\,ds$`,
        statement: S`The path runs upward on the line $\mathrm{Re}\,s = c$. For $t > 0$, close it with a large arc on the left: $f(t)$ is the sum of the residues of $e^{st}F(s)$.`,
        hypotheses: [S`$c$ lies to the right of every singularity of $F$.`, S`$F \to 0$ uniformly on the closing arc.`, S`Every singularity of $F$ is an isolated pole. A branch cut needs its own contour.`]
      },
      {
        type: 'check', id: 'two-poles',
        title: 'Add two residues',
        body: S`Let $F(s) = \dfrac{1}{(s+1)(s+3)}$.`,
        question: S`Which is $f(t)$ for $t > 0$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\tfrac12(e^{-t} - e^{-3t})$`, correct: true, feedback: S`The residues of $e^{st}F$ are $e^{-t}/2$ and $-e^{-3t}/2$, and $f(0) = 0$.` },
            { text: S`$\tfrac12(e^{-t} + e^{-3t})$`, feedback: S`At $s = -3$ the other factor is $-3 + 1 = -2$, so that residue is negative.` },
            { text: S`$e^{-t}\,e^{-3t}$`, feedback: S`A product of factors in $s$ becomes a convolution in $t$. Add the residues instead.` },
            { text: S`$\tfrac12(e^{t} - e^{3t})$`, feedback: S`The poles are at $-1$ and $-3$, so both exponentials fade.` }
          ]
        },
        hint: S`Residue at $s = -1$: cover the factor $s + 1$ and put $s = -1$ into the rest.`,
        reveal: S`Check two things: $f(0) = 0$, matching $sF(s) \to 0$ for large $s$, and the slower pole at $-1$ rules late times.`
      },
      {
        type: 'counterexample', id: 'never-settles',
        title: 'A limit that lies',
        claim: S`$\lim_{s \to 0^+} sF(s)$ is always the long-time value of $f$.`,
        body: S`Take $F = s/(s^2 + 4)$, so $f = \cos 2t$. Then $sF \to 0$ as $s \to 0$. The figure shows the poles and the signal.`,
        question: 'What does the signal do at late times?',
        figure: { widget: 'field.laplace-poles', params: { sigma: 0, omega: 2, drive: 'push' }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`It swings between $-1$ and $1$ forever`, correct: true, feedback: 'Both poles sit on the vertical axis, so nothing fades.' },
            { text: S`It settles at $0$`, feedback: S`That is what $sF$ predicts. Follow the curve: every swing is as high as the one before.` },
            { text: S`It settles at $1$`, feedback: S`$1$ is the starting value, the limit of $sF$ for large $s$. It belongs to early times.` }
          ]
        },
        reveal: S`The oscillation never decays, so $\lim_{t \to \infty} f(t)$ does not exist. The value $0$ is its long-time average.`,
        drops: S`All poles of $sF(s)$ must lie strictly left of the vertical axis.`
      },
      {
        type: 'check', id: 'half-life',
        title: 'Read a half-life',
        body: S`A drug leaves the blood. The transform of its amount has a single pole, at $s = -0.2$ per hour.`,
        question: 'After about how many hours is half of it gone?',
        answer: { kind: 'estimate', min: 0, max: 10, step: 0.1, value: 3.5, tolerance: 0.3, unit: 'hours', verify: () => Math.log(2) / 0.2 },
        hint: S`Solve $e^{-0.2t} = \tfrac12$.`,
        reveal: S`$t = \frac{\ln 2}{0.2} \approx 3.5$ hours. A pole carries units of one over time, so $1/0.2 = 5$ hours is the $e$-folding time.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Check any inverse',
        tests: [
          { name: 'Early time', result: S`$\lim_{s \to \infty} sF(s)$ gives $f(0^+)$ when that limit of $f$ exists.` },
          { name: 'Before zero', result: S`For $t < 0$, close to the right of the line. No poles lie there, so $f = 0$.` },
          { name: 'Double pole', result: S`$1/(s+a)^2$ inverts to $t\,e^{-at}$. The residue picks up a factor of $t$.` },
          { name: 'Units', result: S`With $t$ in seconds, $s$ is in inverse seconds.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Read growth and swing from where the poles sit.`,
          S`Transform an equation with its starting value built in.`,
          S`Invert by residues of $e^{st}F(s)$ and check both time limits.`
        ]
      }
    ]
  });

  register('asymptotic-methods', {
    objective: S`Find the part of an integral that matters when a parameter is large, and say how good the estimate is.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'sharpen',
        title: 'Sharpen the peak',
        body: S`The solid curve is the integrand for $n!$, rescaled so its peak sits at $x = 1$ with height $1$. The dashed bell has the same height and curvature there. Raise $\lambda$, which plays the part of $n$.`,
        figure: { widget: 'field.saddle', params: { mode: 'factorial', lambda: 4 }, controls: ['lambda'] },
        answer: { kind: 'manipulate', goal: { named: 'percent' }, prompt: S`Bring the bell's area within $1\%$ of the truth.` },
        reveal: S`The peak narrows like $1/\sqrt\lambda$, and over a narrow stretch the curve stays close to a bell. The bell falls short by about $1/(12\lambda)$ of the truth, so $1\%$ needs $\lambda \ge 9$.`
      },
      {
        type: 'derive', id: 'laplace-method',
        title: 'Keep the top of the hill',
        body: S`Take $I(\lambda) = \int_a^b e^{\lambda\varphi(x)}\,dx$, where smooth $\varphi$ has one highest point $x_0$ inside, with $\varphi''(x_0) < 0$.`,
        steps: [
          { tex: S`\varphi(x) \approx \varphi(x_0) + \tfrac12 \varphi''(x_0)(x - x_0)^2`, why: S`The slope vanishes at an interior maximum.` },
          { ask: 'Why may the limits move to infinity?', tex: S`I \approx e^{\lambda\varphi(x_0)} \int_{-\infty}^{\infty} e^{-\lambda|\varphi''(x_0)|u^2/2}\,du`, why: S`Away from the peak the integrand is exponentially smaller.` },
          { tex: S`I \sim e^{\lambda\varphi(x_0)} \sqrt{\frac{2\pi}{\lambda\,|\varphi''(x_0)|}}`, why: S`A Gaussian integral. This is Laplace's method. Its relative error is of order $1/\lambda$.` }
        ]
      },
      {
        type: 'check', id: 'apply',
        title: 'Read off the parts',
        body: S`Let $\varphi(x) = 3 - 2(x-1)^2$ on the whole line.`,
        question: 'Fill in the estimate.',
        answer: {
          kind: 'slots',
          template: S`$I \sim e^{{0}\lambda}\,\sqrt{2\pi/({1}\lambda)}$`,
          tiles: ['3', '4', '1', '2'],
          solution: ['3', '4'],
          feedback: {
            '0:1': S`The exponent needs the height of the peak, $\varphi(1)$, not its position.`,
            '1:2': S`$2$ is the coefficient. Differentiate $-2(x-1)^2$ twice.`
          }
        },
        reveal: S`$\varphi(1) = 3$ and $|\varphi''| = 4$. Here the quadratic is exact, so the formula is exact.`
      },
      {
        type: 'check', id: 'two-peaks',
        title: 'Let one peak win',
        body: S`This integrand has two peaks of unequal height. Raise $\lambda$ and watch the lower one.`,
        figure: { widget: 'field.saddle', params: { mode: 'two', lambda: 4 }, controls: ['lambda'] },
        answer: { kind: 'manipulate', goal: { named: 'dominant' }, prompt: S`Give the tall peak at least $99\%$ of the area.` },
        reveal: S`The lower peak loses by a factor near $e^{-\lambda \Delta}$, where $\Delta$ is the height gap. Only the highest point counts in the leading term.`
      },
      {
        type: 'define', id: 'asymptotic',
        title: 'Asymptotic to',
        term: 'Asymptotic equivalence',
        symbol: S`$f \sim g$`,
        statement: S`$f(\lambda) \sim g(\lambda)$ as $\lambda \to \infty$ means $f(\lambda)/g(\lambda) \to 1$.`,
        hypotheses: [S`A limit is named. Here $\lambda \to \infty$.`, S`$g$ is not zero for large $\lambda$.`]
      },
      {
        type: 'counterexample', id: 'exponentiate',
        title: 'Do not exponentiate it',
        claim: S`If $f \sim g$, then $e^f \sim e^g$.`,
        body: S`Take $f = \lambda + 1$ and $g = \lambda$. Their ratio tends to $1$.`,
        question: S`What does $e^f / e^g$ equal? Give two decimals.`,
        answer: {
          kind: 'number', accept: [2.72], tolerance: 0.006, verify: () => Math.exp(5 + 1) / Math.exp(5),
          feedback: { 1: S`Subtract the exponents: $(\lambda + 1) - \lambda = 1$, so the ratio is $e^1$.` }
        },
        reveal: S`The ratio stays $e$ for every $\lambda$. A small relative error in an exponent can still be a large factor outside it.`,
        drops: S`Exponentiating requires the difference $f - g$ to tend to $0$; a ratio $f/g \to 1$ leaves the factor $e^{f - g}$ unconstrained.`
      },
      {
        type: 'check', id: 'best-cut',
        title: 'Stop in time',
        body: S`The integrand of $\int_0^\infty e^{-\lambda x}/(1+x)\,dx$ peaks at its end, $x = 0$. Expanding $1/(1+x)$ gives the terms $\pm n!/\lambda^{n+1}$. Here $\lambda = 8$. More terms help only for a while.`,
        figure: { widget: 'field.saddle', params: { mode: 'end', rate: 8, terms: 1, mark: false }, controls: [] },
        then: { set: { mark: true } },
        answer: { kind: 'manipulate', goal: { named: 'best-cut' }, prompt: 'Keep the number of terms with the smallest error.' },
        hint: S`Drag the point on the graph of errors to its lowest place.`,
        reveal: S`Eight terms leave an error near $0.1\%$ of the integral. The terms $n!/\lambda^{n+1}$ shrink while $n < \lambda$ and grow afterwards, so the full series diverges.`
      },
      {
        type: 'check', id: 'coins', confidence: true,
        title: 'Fifty heads exactly',
        body: S`Stirling's formula, $n! \sim \sqrt{2\pi n}\,(n/e)^n$, gives $\dbinom{100}{50}/2^{100} \approx 1/\sqrt{50\pi}$.`,
        question: 'About how likely are exactly 50 heads in 100 fair flips?',
        answer: {
          kind: 'estimate', min: 0, max: 60, step: 0.5, value: 8, tolerance: 1, unit: '%',
          verify: () => { let p = 1; for (let k = 1; k <= 50; k++) p *= (50 + k) / (4 * k); return 100 * p; }
        },
        hint: S`$50\pi \approx 157$, and its square root is near $12.5$.`,
        reveal: S`$1/\sqrt{50\pi} \approx 0.080$. The exact value is $0.0796$. Fifty is the most likely count, and it still comes up only about $8$ times in $100$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'When the recipe changes',
        tests: [
          { name: 'Peak at an end', result: S`If $\varphi$ peaks at $a$ with $\varphi'(a) < 0$, then $I \sim e^{\lambda\varphi(a)}/(\lambda|\varphi'(a)|)$: a power $1/\lambda$, not $1/\sqrt\lambda$.` },
          { name: 'Flat top', result: S`If $\varphi''(x_0) = 0$, the quadratic step fails. A quartic top gives width $\lambda^{-1/4}$.` },
          { name: 'Tied peaks', result: 'Equal heights both count. Add their contributions.' },
          { name: 'Error size', result: S`While terms still shrink, compare the first omitted term with the answer.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Find the highest point of the exponent and fit a Gaussian there.`,
          S`State $f \sim g$ as a ratio limit and keep it out of exponents.`,
          S`Cut a divergent series near its smallest term.`
        ]
      }
    ]
  });

  register('gamma-bessel', {
    objective: S`Extend the factorial with an integral, and find a drum's allowed frequencies from the zeros of a Bessel function.`,
    minutes: 9,
    cards: [
      {
        type: 'predict', id: 'next-area',
        title: 'Guess the next area',
        body: S`The shaded area under $t^{x-1}e^{-t}$ is $1$ for $x = 1$ and for $x = 2$. For $x = 3$, shown here, it is $2$.`,
        question: S`What will the area be for $x = 4$?`,
        figure: { widget: 'field.special-functions', params: { kind: 'gamma', look: 'area', x: 3 }, controls: [] },
        then: { set: { x: 4 }, animate: 'glide' },
        answer: {
          kind: 'choice',
          options: [
            { text: '3', feedback: S`That adds the last two areas. Look at the factors from one area to the next: $1$, then $2$.` },
            { text: '4', feedback: S`The last step doubled the area, and the step before it multiplied by $1$. The factor itself grows.` },
            { text: '6', correct: true, feedback: S`$6 = 3 \times 2$. The areas $1, 1, 2, 6$ are factorials.` }
          ]
        },
        reveal: S`This area is called $\Gamma(x)$. At whole numbers $x \ge 1$ it equals $(x-1)!$, and it also has values between them.`
      },
      {
        type: 'derive', id: 'recurrence',
        title: 'Why it multiplies',
        steps: [
          { tex: S`\Gamma(x+1) = \int_0^\infty t^{x} e^{-t}\,dt`, why: S`The definition, for $x > 0$.` },
          { ask: 'Which factor should you differentiate?', tex: S`\begin{aligned} \Gamma(x+1) = {} & \left[-t^x e^{-t}\right]_0^\infty \\ & + x\int_0^\infty t^{x-1}e^{-t}\,dt \end{aligned}`, why: S`Integrate by parts, lowering the power.` },
          { tex: S`\Gamma(x+1) = x\,\Gamma(x)`, why: S`The boundary term is $0$ at both ends when $x > 0$.` }
        ]
      },
      {
        type: 'check', id: 'ratio',
        title: 'Step between halves',
        body: S`No integral is needed here, only the rule $\Gamma(x+1) = x\,\Gamma(x)$.`,
        question: S`What is $\Gamma(7/2)/\Gamma(3/2)$?`,
        answer: {
          kind: 'number', accept: [3.75], tolerance: 0, verify: () => 2.5 * 1.5,
          feedback: {
            2: S`The ratio is not the difference of the arguments. Apply the rule twice.`,
            2.5: S`That is one step, $\Gamma(7/2)/\Gamma(5/2)$. There is one more.`,
            8.75: S`Start at $3/2$: the factors are $3/2$ and $5/2$.`
          }
        },
        reveal: S`$\Gamma(7/2) = \tfrac52 \cdot \tfrac32\,\Gamma(3/2)$, so the ratio is $15/4$.`
      },
      {
        type: 'check', id: 'drum-zero',
        title: 'Find the drum rim',
        body: S`A round drum skin vibrates. At distance $r$ from its center, the height of a symmetric shape follows $J_0(kr)$ with a constant $k$: a wave that fades as it spreads. The rim cannot move, so the curve must be $0$ there. Slide the point along the curve.`,
        figure: { widget: 'field.special-functions', params: { kind: 'bessel', look: 'graph', n: 0, r: 1 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'first-zero' }, prompt: S`Move to the first zero of $J_0$.` },
        reveal: S`The first zero is near $2.405$. The lowest note of a drum of radius $R$ has $kR = 2.405$, so its wave number is $k = 2.405/R$.`
      },
      {
        type: 'derive', id: 'bessel-equation',
        title: 'Where it comes from',
        body: S`A membrane obeys $u_{tt} = c^2 \nabla^2 u$. Try a shape without angle: $u = R(r)\cos(ckt)$.`,
        steps: [
          { tex: S`R'' + \frac1r R' + k^2 R = 0`, why: S`The radial Laplacian. $R'/r$ comes from circles growing with $r$.` },
          { ask: S`Which substitution removes $k$?`, tex: S`x^2 y'' + x y' + x^2 y = 0`, why: S`Set $x = kr$ and $y(x) = R(r)$. This is Bessel's equation of order $0$.` },
          { text: S`One solution is finite at $0$. It is $J_0$, fixed by $J_0(0) = 1$. The other diverges like $\ln x$.`, why: S`A solid drum must be finite at its center.` }
        ]
      },
      {
        type: 'define', id: 'functions',
        title: 'Two named functions',
        term: 'Gamma and Bessel',
        symbol: S`$\Gamma(x), \; J_0(x)$`,
        statement: S`$\Gamma(x) = \int_0^\infty t^{x-1}e^{-t}\,dt$.<br>$J_0(x) = \sum_{m \ge 0} \frac{(-1)^m}{(m!)^2}\left(\frac x2\right)^{2m}$.`,
        hypotheses: [S`The integral converges when $x > 0$.`, S`The series converges for every $x$.`, S`$J_0$ is the solution regular at $0$ with value $1$.`]
      },
      {
        type: 'counterexample', id: 'overtones',
        title: 'Drums are not strings',
        claim: S`Overtones are whole multiples of the lowest frequency.`,
        body: S`The first three zeros of $J_0$ are $2.405$, $5.520$ and $8.654$. Each gives a symmetric note with $k = \text{zero}/R$ and frequency $ck/2\pi$.`,
        question: 'What is the third symmetric frequency divided by the first?',
        figure: { widget: 'field.special-functions', params: { kind: 'bessel', look: 'graph', n: 0, r: 8.65 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: '2.30', feedback: 'That is the second zero over the first.' },
            { text: '3', feedback: S`A string would give exactly $3$. Divide the two zeros.` },
            { text: '3.60', correct: true, feedback: S`$8.654/2.405 \approx 3.60$.` },
            { text: '6.25', feedback: S`That is the gap $8.654 - 2.405$. A frequency ratio divides the zeros.` }
          ]
        },
        reveal: S`A string's zeros are whole multiples of the first one. A drum's are not, which is one reason a plain drum has no clear pitch.`,
        drops: S`Whole-number ratios need zeros at whole multiples of the first, as for $\sin x$ on a string.`
      },
      {
        type: 'check', id: 'orthogonal', confidence: true,
        title: 'Two shapes, one area',
        body: S`Two drum shapes, with the rim at $r = 1$, are multiplied together and by $r$. Mode $p$ stays at $1$. Change mode $q$ and watch the signed area.`,
        question: 'What does a zero area let you do?',
        figure: { widget: 'field.special-functions', params: { kind: 'bessel', look: 'area', n: 0, p: 1, q: 1 }, controls: ['q'] },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Find each mode strength separately', correct: true, feedback: S`Multiply by one mode with weight $r$ and integrate. All other modes drop out.` },
            { text: 'Keep only the lowest mode', feedback: S`Zero overlap says the modes are independent. It says nothing about their sizes.` },
            { text: S`Drop the weight $r$`, feedback: S`Only the weight $r$ makes every pair cancel. It counts the area of each ring.` }
          ]
        },
        reveal: S`Modes with the same order and rim condition are orthogonal with weight $r$, just as sines are on a string.`
      },
      {
        type: 'check', id: 'fourth-zero',
        title: 'Predict a far zero',
        body: S`For large $x$, $J_0(x) \approx \sqrt{2/(\pi x)}\cos(x - \pi/4)$. The fourth zero of this cosine has $x - \pi/4 = 7\pi/2$.`,
        question: S`About where is the fourth zero of $J_0$?`,
        answer: { kind: 'estimate', min: 6, max: 16, step: 0.1, value: 11.8, tolerance: 0.3, verify: () => 7 * Math.PI / 2 + Math.PI / 4 },
        hint: S`Solve for $x$: it is $\tfrac{15}{4}\pi$.`,
        reveal: S`$15\pi/4 \approx 11.78$. The true zero is $11.79$. The same formula puts the first zero at $2.36$, against the true $2.405$: the error shrinks as $x$ grows.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Check the ends',
        tests: [
          { name: 'Near zero', result: S`$\Gamma(x) = \Gamma(x+1)/x$ grows like $1/x$ as $x \to 0$. Continued this way, poles appear at $0, -1, -2, \ldots$` },
          { name: 'A half', result: S`$\Gamma(1/2) = \sqrt\pi$, from $t = u^2$ and the Gaussian integral.` },
          { name: 'Far out', result: S`$J_0$ fades like $x^{-1/2}$: the same energy spreads over longer circles.` },
          { name: 'Bigger drum', result: S`Doubling $R$ halves every frequency when the wave speed $c$ stays the same.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Step the Gamma function with $\Gamma(x+1) = x\,\Gamma(x)$.`,
          S`Turn a rim condition into a zero of $J_0$ and a frequency.`,
          S`Pick the solution that stays finite at the center.`
        ]
      }
    ]
  });

  register('legendre-boundary-modes', {
    objective: S`Split a boundary value on a sphere into Legendre modes and continue each mode inward or outward.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'cancel',
        title: 'Make the areas cancel',
        body: S`Two curves are multiplied, and the area under the product is counted with sign. Right now both are the same curve. Change one.`,
        figure: { widget: 'field.special-functions', params: { kind: 'legendre', look: 'area', p: 1, q: 1 }, controls: ['p', 'q'] },
        answer: { kind: 'manipulate', goal: { named: 'cancel' }, prompt: 'Make the signed area exactly zero.' },
        reveal: S`Any two different curves in this family give zero. These are the Legendre polynomials $P_\ell$, and this property is <strong>orthogonality</strong>.`
      },
      {
        type: 'idea', id: 'where',
        title: 'Why these curves',
        body: S`<p>On a sphere with symmetry about an axis, a source-free potential splits into pieces $R(r)\,\Theta(\theta)$. With $x = \cos\theta$, the angle part obeys</p><p>$$\big[(1-x^2)P'\big]' + \ell(\ell+1)P = 0.$$</p><p>It stays finite at both poles, $x = \pm1$, only for $\ell = 0, 1, 2, \ldots$</p>`,
        figure: { widget: 'field.special-functions', params: { kind: 'legendre', look: 'graph', l: 2, c: 0.3 }, controls: ['l'] }
      },
      {
        type: 'check', id: 'order-proof',
        title: 'Prove the zero area',
        question: S`Order the steps for $\ell \ne m$.`,
        answer: {
          kind: 'order',
          items: [
            S`Write the equation once for $P_\ell$ and once for $P_m$.`,
            S`Multiply each by the other polynomial and subtract.`,
            S`Integrate from $-1$ to $1$ by parts; the factor $1 - x^2$ removes the end terms.`,
            S`Obtain $[\ell(\ell+1) - m(m+1)]\int P_\ell P_m\,dx = 0$.`,
            S`The bracket is nonzero, so the integral is $0$.`
          ],
          feedback: {
            0: S`Start from what each polynomial satisfies.`,
            1: S`Combine the two equations so the other polynomial appears in each.`,
            2: S`Integrate before you read off a factor.`,
            3: S`The product of the bracket and the integral comes before the conclusion.`
          }
        },
        reveal: S`Orthogonality follows from the equation and finite values at the ends. No integral of a particular polynomial was computed.`
      },
      {
        type: 'check', id: 'build-p2',
        title: 'Build the next one',
        body: S`Seek $P_2$ as an even quadratic, orthogonal to $P_0 = 1$, with $P_2(1) = 1$.`,
        question: 'Fill in the numbers.',
        answer: {
          kind: 'slots',
          template: S`$P_2(x) = \dfrac{{0}x^2 - {1}}{2}$`,
          tiles: ['3', '1', '2', '5'],
          solution: ['3', '1'],
          feedback: {
            '0:5': S`Check $\int_{-1}^{1}(5x^2 - 1)\,dx = \tfrac{10}{3} - 2$. It is not zero.`,
            '0:2': S`Zero area needs the first number to be three times the second.`,
            '1:2': S`Zero area needs $a = 3b$, and $P_2(1) = 1$ needs $a - b = 2$.`
          }
        },
        hint: S`For $(ax^2 - b)/2$, zero area means $2a/3 = 2b$.`,
        reveal: S`$a = 3$, $b = 1$. So $P_2 = (3x^2 - 1)/2$.`
      },
      {
        type: 'check', id: 'even-only',
        title: 'Lose the odd modes',
        body: S`Each point of a sphere is held at a fixed value, warm or cold. The bars show how much of each $P_\ell$ the surface pattern needs. Try the patterns.`,
        figure: { widget: 'field.sphere-modes', params: { shape: 'halves', r: 1 }, controls: ['shape'] },
        answer: { kind: 'manipulate', goal: { named: 'only-even' }, prompt: 'Choose a surface pattern that needs no odd modes.' },
        hint: 'Look for a pattern that stays the same when you turn the sphere upside down.',
        reveal: S`The belt looks the same above and below the equator. Even modes do too, and odd modes change sign: $P_\ell(-x) = (-1)^\ell P_\ell(x)$.`
      },
      {
        type: 'define', id: 'expansion',
        title: 'The expansion',
        term: 'Legendre series',
        symbol: S`$g(x) = \sum a_\ell P_\ell(x)$`,
        statement: S`$a_\ell = \dfrac{2\ell+1}{2}\int_{-1}^{1} g(x)P_\ell(x)\,dx$. The series converges to $g$ in the mean-square sense.`,
        hypotheses: [S`$g$ is square integrable on $[-1,1]$.`, S`$x = \cos\theta$, and the data do not depend on $\phi$.`, S`At a jump, pointwise convergence needs extra care.`]
      },
      {
        type: 'check', id: 'smooth',
        title: 'Smooth it from inside',
        body: S`The northern half of the surface is held at $1$ and the southern half at $-1$. Nothing inside is a source. The ring marks where you read the potential. Drag it.`,
        figure: { widget: 'field.sphere-modes', params: { shape: 'halves', r: 0.9, compare: true }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'smooth' }, prompt: S`Move inward until mode $3$ is below $5\%$ of mode $1$.` },
        hint: S`Inside, mode $\ell$ shrinks like $(r/R)^\ell$, so mode $3$ loses two more powers than mode $1$.`,
        reveal: S`On the surface mode $3$ has $7/12$ of the size of mode $1$. Inside it loses an extra $(r/R)^2$, so you need $r < 0.29R$. The jump at the equator has become a smooth tilt.`
      },
      {
        type: 'check', id: 'inside',
        title: 'Reach inside',
        body: S`A ball of radius $R$ has no charge inside, and its surface is held at $V = 2 + 3\cos\theta$ volts. Inside, mode $\ell$ carries $(r/R)^\ell$.`,
        question: S`What is $V$ at $r = R/2$, $\theta = \pi$?`,
        answer: {
          kind: 'number', accept: [0.5], tolerance: 0, unit: 'volts', verify: () => 2 + 3 * 0.5 * Math.cos(Math.PI),
          feedback: {
            '-1': S`That is the surface value. Inside, the $\cos\theta$ part is scaled by $r/R$.`,
            3.5: S`$\cos\pi = -1$.`,
            '-0.5': S`The constant mode has $\ell = 0$ and is not scaled.`
          }
        },
        reveal: S`$V = 2 + 3(r/R)\cos\theta = 2 - 1.5 = 0.5$ volts. At the center it equals the surface average, $2$.`
      },
      {
        type: 'counterexample', id: 'second-solution',
        title: 'The solution thrown out',
        claim: S`Every solution of the $\ell = 0$ equation is constant.`,
        body: S`Also try $Q_0 = \tfrac12\ln\dfrac{1+x}{1-x}$. Then $(1-x^2)Q_0' = 1$, whose derivative is $0$.`,
        question: S`What is $Q_0(0.5)$? Two decimals.`,
        answer: {
          kind: 'number', accept: [0.55], tolerance: 0.006, verify: () => Math.atanh(0.5),
          feedback: { 1.1: S`Keep the factor $\tfrac12$ in front of $\ln 3$.` }
        },
        reveal: S`$\tfrac12 \ln 3 \approx 0.55$. It solves the equation and diverges at $x = \pm1$. A sphere that includes both poles must drop it.`,
        drops: S`Finiteness at both poles. On a domain that excludes the axis, $Q_\ell$ may belong.`
      },
      {
        type: 'check', id: 'fade', confidence: true,
        title: 'Look from farther away',
        body: S`Outside a charged sphere, mode $\ell$ falls as $(R/r)^{\ell+1}$. Take the $\ell = 2$ part.`,
        question: S`What percent of its surface size remains at $r = 3R$?`,
        answer: { kind: 'estimate', min: 0, max: 40, step: 0.5, value: 3.7, tolerance: 1, unit: '%', verify: () => 100 / 27 },
        hint: S`The power is $\ell + 1 = 3$.`,
        reveal: S`$(1/3)^3 = 1/27 \approx 3.7\%$. Fine angular detail fades fastest, so far away a body looks simple.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Check the picture',
        tests: [
          { name: 'Ends', result: S`$P_\ell(1) = 1$ for every $\ell$.` },
          { name: 'Center', result: S`Only $\ell = 0$ survives at $r = 0$: the average of the surface.` },
          { name: 'Surface', result: S`At $r = R$ both $(r/R)^\ell$ and $(R/r)^{\ell+1}$ equal $1$, so the inside and outside potentials meet.` },
          { name: 'Not axial', result: S`Data such as $\sin\theta\cos\phi$ need spherical harmonics, which carry $\phi$ too.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Explain why regularity at the poles selects integer $\ell$.`,
          S`Project boundary data onto modes with $(2\ell+1)/2$.`,
          S`Use $r^\ell$ inside and $r^{-\ell-1}$ outside.`
        ]
      }
    ]
  });

  register('elliptic-hypergeometric', {
    objective: S`Express a swinging pendulum's period as an elliptic integral, and use its series only where it converges.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'one-percent',
        title: 'Find where it slips',
        body: S`A pendulum's period is its time to swing there and back. The school formula $T_0 = 2\pi\sqrt{L/g}$ uses its length $L$ and gravity $g$, and ignores how far it swings. Release it at different angles and compare with the true period.`,
        figure: { widget: 'field.pendulum-period', params: { amp: 60, length: 1 }, controls: ['amp'] },
        answer: { kind: 'manipulate', goal: { named: 'one-percent' }, prompt: S`Find where the formula is off by $1\%$.` },
        reveal: S`Near $23^\circ$ the true period is already $1\%$ longer. The formula is a small-angle limit.`
      },
      {
        type: 'derive', id: 'energy',
        title: 'Turn energy into time',
        body: S`Release from rest at angle $\theta_0 < \pi$. A quarter swing takes $T/4$.`,
        steps: [
          { tex: S`\begin{gathered} \dot\theta^2 = \frac{4g}{L}\left(k^2 - \sin^2\tfrac\theta2\right) \\ k = \sin\tfrac{\theta_0}{2} \end{gathered}`, why: S`Energy is conserved, and $\cos\theta = 1 - 2\sin^2(\theta/2)$.` },
          { ask: 'Which substitution removes the square root at the turning point?', tex: S`\sin\tfrac\theta2 = k\sin\phi`, why: S`$\phi$ runs from $0$ to $\pi/2$ as $\theta$ runs from $0$ to $\theta_0$.` },
          { tex: S`T = 4\sqrt{\frac Lg}\int_0^{\pi/2}\frac{d\phi}{\sqrt{1 - k^2\sin^2\phi}}`, why: S`Change variables. The singularity at the turn has gone.` }
        ]
      },
      {
        type: 'define', id: 'k-integral',
        title: 'Name the integral',
        term: 'Complete elliptic integral',
        symbol: S`$K(k)$`,
        statement: S`$K(k) = \int_0^{\pi/2} \dfrac{d\phi}{\sqrt{1 - k^2\sin^2\phi}}$, so $T = 4\sqrt{L/g}\,K(k)$.`,
        hypotheses: [S`Real modulus with $0 \le |k| < 1$.`, S`$k$ is the modulus. Some tables use $m = k^2$.`, S`An ideal pendulum: rigid light rod, point mass, no friction.`]
      },
      {
        type: 'check', id: 'grow',
        title: 'Double the integral',
        body: S`This graph shows $K(k)$. At $k = 0$ it equals $\pi/2$, the limit of a very small swing. Push $k$ upward.`,
        figure: { widget: 'field.special-functions', params: { kind: 'elliptic', look: 'graph', k: 0.5 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'double' }, prompt: S`Make $K$ at least twice $\pi/2$.` },
        reveal: S`You need $k$ above $0.984$, a release near $160^\circ$. As $k \to 1$, $K$ grows like $\ln\bigl(4/\sqrt{1-k^2}\bigr)$: without bound, but slowly.`
      },
      {
        type: 'check', id: 'convention',
        title: 'Read the right column',
        body: S`A pendulum is released at $60^\circ$. A table lists $K$ by the parameter $m = k^2$.`,
        question: S`Which $m$ do you look up?`,
        answer: {
          kind: 'number', accept: [0.25], tolerance: 0.001, verify: () => Math.sin(Math.PI / 6) ** 2,
          feedback: {
            0.5: S`That is $k = \sin 30^\circ$. The table wants $k^2$.`,
            0.75: S`Use half the release angle: $\sin 30^\circ$, then square.`
          }
        },
        reveal: S`$k = \sin 30^\circ = 0.5$ and $m = 0.25$, which gives $K \approx 1.686$. Looking up $m = 0.5$ would give $1.854$.`
      },
      {
        type: 'check', id: 'agm', confidence: true,
        title: 'A wide release',
        body: S`At $150^\circ$, $k = \sin 75^\circ$. Start with $1$ and $\cos 75^\circ \approx 0.259$. Replace the pair by its average and the root of its product, again and again. Both settle near $0.567$, and $T/T_0$ is one over it.`,
        question: S`About how large is $T/T_0$?`,
        answer: {
          kind: 'estimate', min: 1, max: 3, step: 0.02, value: 1.76, tolerance: 0.08,
          verify: () => { let a = 1, b = Math.cos(75 * Math.PI / 180); for (let i = 0; i < 6; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return 1 / a; }
        },
        reveal: S`$1/0.567 \approx 1.76$. This averaging recipe, the arithmetic-geometric mean, closes in very fast.`
      },
      {
        type: 'derive', id: 'series',
        title: 'Expand in the modulus',
        body: S`The figure adds a series in $z = k^2$, term by term. The wide pale curve is the true $\frac{2}{\pi}K$. Where do its coefficients come from?`,
        figure: { widget: 'field.hypergeometric', params: { a: 0.5, b: 0.5, c: 1, z: 0.25, n: 3 }, controls: [] },
        steps: [
          { tex: S`(1 - u)^{-1/2} = 1 + \tfrac12 u + \tfrac38 u^2 + \cdots`, why: S`The binomial series, for $|u| < 1$.` },
          { ask: S`What is the average of $\sin^4\phi$ on $[0, \pi/2]$?`, tex: S`\overline{\sin^2\phi} = \tfrac12,\qquad \overline{\sin^4\phi} = \tfrac38`, why: S`Put $u = k^2\sin^2\phi$ and integrate term by term, allowed for $|k| < 1$.` },
          { tex: S`K = \frac\pi2\left(1 + \tfrac14 k^2 + \tfrac{9}{64}k^4 + \cdots\right)`, why: S`Multiply each binomial coefficient by its average.` }
        ]
      },
      {
        type: 'idea', id: 'family',
        title: 'A larger family',
        body: S`<p>The <strong>hypergeometric series</strong> is</p><p>$$\,{}_2F_1(a,b;c;z) = \sum_{n \ge 0} \frac{(a)_n (b)_n}{(c)_n}\frac{z^n}{n!},$$</p><p>with $(a)_n = a(a+1)\cdots(a+n-1)$, $(a)_0 = 1$, and $c \ne 0, -1, -2, \ldots$ It converges for $|z| < 1$. The buttons set $(a, b; c)$ to $(1, 1; 2)$ and to the pendulum's $(\tfrac12, \tfrac12; 1)$ with $z = k^2$.</p>`,
        figure: { widget: 'field.hypergeometric', params: { a: 1, b: 1, c: 2, z: 0.5, n: 4 }, controls: ['log', 'period'], readout: false }
      },
      {
        type: 'check', id: 'match',
        title: 'Spot a geometric series',
        body: S`Set $a = 1$ and $b = c$. The factors $(b)_n$ and $(c)_n$ cancel.`,
        question: 'Fill in the term and the sum.',
        answer: {
          kind: 'slots',
          template: S`$\sum_{n \ge 0} {0} = {1}$`,
          tiles: [S`$z^n$`, S`$\dfrac{z^n}{n!}$`, S`$\dfrac{1}{1-z}$`, S`$e^z$`],
          solution: [S`$z^n$`, S`$\dfrac{1}{1-z}$`],
          feedback: {
            [S`0:$\dfrac{z^n}{n!}$`]: S`$(1)_n = n!$, which cancels the $n!$ below.`,
            [S`1:$e^z$`]: S`The exponential has $n!$ in the denominator. Here it canceled.`
          }
        },
        reveal: S`$\,{}_2F_1(1,b;b;z) = 1/(1-z)$, for $|z| < 1$. A named function should reduce to ones you know.`
      },
      {
        type: 'counterexample', id: 'outside',
        title: 'Past the radius',
        claim: 'The series gives the function wherever the function is defined.',
        body: S`The wide curve is $1/(1 - z)$. The narrow one adds terms of $1 + z + z^2 + \cdots$ Drag $z$ and the number of terms.`,
        figure: { widget: 'field.hypergeometric', params: { a: 1, b: 1, c: 1, z: 0.5, n: 6 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'worse' }, prompt: 'Find a $z$ where more terms spoil the sum.' },
        hint: S`Each term is $z$ times the one before. When do the terms grow? Then add enough of them to see it.`,
        reveal: S`For $|z| > 1$, the terms grow in magnitude and the partial sums diverge. At $z = 2$ the function equals $-1$, while the series $1 + 2 + 4 + 8 + \cdots$ diverges. Outside the disk of convergence, analytic continuation with a stated branch is required.`,
        drops: S`$|z| < 1$, unless the series stops after finitely many terms.`
      },
      {
        type: 'check', id: 'safe-point',
        title: 'Check the distance first',
        question: S`At which $z$ does the sum $1 + z + z^2 + \cdots$ approach $\dfrac{1}{1 - z}$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$z = -0.9$`, correct: true },
            { text: S`$z = 1.1$`, feedback: S`Here $|z| > 1$, so every term is larger than the one before.` },
            { text: S`$z = -1$`, feedback: S`The sums jump between $1$ and $0$. They never settle at $\tfrac12$.` }
          ]
        },
        reveal: S`The sums approach $1/(1 - z)$ exactly when $|z| < 1$. At $-0.9$ the terms change sign and still shrink to zero.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Test the period',
        tests: [
          { name: 'Small swing', result: S`$k \to 0$ gives $K \to \pi/2$ and $T \to 2\pi\sqrt{L/g}$.` },
          { name: 'Near the top', result: S`$\theta_0 \to \pi$ gives $k \to 1$ and $T \to \infty$: it lingers where the force almost vanishes.` },
          { name: 'Units', result: S`$\sqrt{L/g}$ is a time, and $K$ is a pure number.` },
          { name: 'First fix', result: S`$k \approx \theta_0/2$, so $T \approx T_0(1 + \theta_0^2/16)$ in radians.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Derive the pendulum period as $4\sqrt{L/g}\,K(k)$.`,
          S`Check whether a table uses $k$ or $m = k^2$.`,
          S`Use a hypergeometric series only inside $|z| < 1$.`
        ]
      }
    ]
  });
})();
