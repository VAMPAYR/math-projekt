/* Card lessons for the module "calculus1". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('calculus1', topicId, spec);

  register('limits-continuity', {
    objective: 'Prove that a limit holds by answering any tolerance with a distance, and use the laws only when their hypotheses hold.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'game',
        title: 'Answer a tolerance',
        body: S`Here is a game. Someone names a tolerance $\varepsilon$, the half-height of the teal band around $L = 3$. You answer with a distance $\delta$, the half-width of the red column around $a = 2$. Inside the column, the graph must stay in the band.`,
        figure: { widget: 'calculus.limit-window', params: { fn: 'curve', eps: 1, delta: 1.2 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'tight' }, prompt: 'Set the tolerance to 0.25 or less, then fit the column.' },
        reveal: S`You may choose your distance $\delta$ after seeing the tolerance $\varepsilon$, and $\delta$ may shrink as $\varepsilon$ does.`
      },
      {
        type: 'define', id: 'epsilon-delta',
        title: 'The formal limit',
        term: 'Limit',
        symbol: S`$\lim_{x\to a} f(x) = L$`,
        statement: S`For every $\varepsilon > 0$ there is a $\delta > 0$ so that $0 < |x-a| < \delta$ forces $|f(x) - L| < \varepsilon$.`,
        hypotheses: [S`$f$ is defined on both sides of $a$.`, S`$\varepsilon > 0$ is arbitrary and comes first.`, S`$\delta$ may depend on $\varepsilon$, never on $x$.`],
        figure: { widget: 'calculus.limit-window', params: { fn: 'curve', eps: 0.5, delta: 0.2 }, controls: [], readout: false, locked: true }
      },
      {
        type: 'check', id: 'largest-delta',
        title: 'Find the distance',
        body: S`Take $f(x) = 3x + 1$ near $a = 2$, where $L = 7$.`,
        question: S`For $\varepsilon = 0.06$, what is the largest $\delta$ that works?`,
        answer: {
          kind: 'number', accept: [0.02], tolerance: 0,
          verify: () => 0.06 / 3,
          feedback: {
            0.06: S`The output error is three times the input distance. Divide $\varepsilon$ by the slope.`,
            0.18: S`Multiply goes the wrong way. $|f(x) - 7| = 3|x-2|$ must stay below $\varepsilon$.`,
            0.03: S`The slope is $3$, not $2$.`
          }
        },
        reveal: S`$|3x + 1 - 7| = 3|x - 2|$. This is below $0.06$ exactly when $|x-2| < 0.02$.`
      },
      {
        type: 'check', id: 'proof-order',
        title: 'Write the proof',
        question: S`Order a proof that $\lim_{x\to1}(5x - 2) = 3$.`,
        answer: {
          kind: 'order',
          items: [
            S`Let $\varepsilon > 0$ be given.`,
            S`Choose $\delta = \varepsilon/5$.`,
            S`Suppose $0 < |x - 1| < \delta$.`,
            S`Then $|(5x-2) - 3| = 5|x-1|$.`,
            S`This is less than $5\delta = \varepsilon$.`
          ],
          feedback: {
            0: S`The tolerance comes from outside. Accept it before you name anything.`,
            1: S`$\delta$ must be fixed before you assume anything about $x$.`,
            2: S`Now take any $x$ inside the chosen distance.`,
            3: S`Simplify the output error before you bound it.`
          }
        },
        reveal: S`A proof is a strategy for the game. It names $\delta$ for any $\varepsilon$, then verifies it.`
      },
      {
        type: 'predict', id: 'wobble',
        title: 'A restless graph',
        body: S`Toward $x = 2$ this graph swings ever faster between $2$ and $4$. Soon the teal band narrows to $\varepsilon = 0.5$ around $L = 3$.`,
        question: 'Will any red column, however narrow, keep the graph in the band?',
        figure: { widget: 'calculus.limit-window', params: { fn: 'wobble', eps: 1.2, delta: 0.6 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, none will', correct: true, feedback: S`Every column near $2$ still holds peaks at $4$ and troughs at $2$.` },
            { text: 'Yes, a tiny enough one', feedback: S`Shrink the column as far as you like. It still contains full swings from $2$ to $4$.` },
            { text: 'Yes, at x = 2 exactly', feedback: S`The point $x = 2$ is excluded, and a single point cannot make a column.` }
          ]
        },
        then: { set: { eps: 0.5, delta: 0.1 }, animate: 'glide' },
        reveal: S`The same argument works for every $L$: the graph visits values $2$ apart inside any column. So no limit exists.`
      },
      {
        type: 'counterexample', id: 'product-law',
        title: 'The product law runs one way',
        claim: S`If $\lim fg$ exists, then $\lim f$ and $\lim g$ exist.`,
        body: S`Let $f(x) = g(x)$ equal $1$ for $x \ge 0$ and $-1$ for $x < 0$.`,
        question: S`As $x \to 0$, which of $f$ and $fg$ has a limit?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`Only $fg$, with limit $1$`, correct: true, feedback: S`$fg = 1$ everywhere, while $f$ jumps.` },
            { text: 'Both of them', feedback: S`From the left $f$ is $-1$, from the right it is $1$. The two sides disagree.` },
            { text: 'Neither of them', feedback: S`The product is $(-1)(-1) = 1$ on the left and $1 \cdot 1 = 1$ on the right.` }
          ]
        },
        reveal: S`Limit laws start from existing factor limits and give the product limit, never the reverse.`,
        drops: S`The laws assume $\lim f$ and $\lim g$ exist.`
      },
      {
        type: 'check', id: 'squeeze-pinch',
        title: 'Three areas',
        body: S`For $0 < \theta < \pi/2$, three nested regions on a unit circle give $\cos\theta \le \dfrac{\sin\theta}{\theta} \le 1$. Drag the angle down until the two outer bounds nearly meet.`,
        figure: { widget: 'calculus.squeeze', params: { theta: 0.85 }, controls: ['theta'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'pinch' }, prompt: 'Bring the bounds within 0.01 of each other.' },
        reveal: S`Both bounds head to $1$, so the ratio trapped between them must too. This is the <strong>squeeze theorem</strong>.`
      },
      {
        type: 'derive', id: 'sine-limit',
        title: 'Squeeze the ratio',
        body: S`Take $0 < \theta < \pi/2$, measured in radians.`,
        figure: { widget: 'calculus.squeeze', params: { theta: 0.6 }, controls: [], readout: false, locked: true },
        steps: [
          { tex: S`\tfrac12\sin\theta \le \tfrac12\theta \le \tfrac12\tan\theta`, why: 'Triangle inside sector inside larger triangle.' },
          { ask: 'Divide everything by half of sin θ.', tex: S`1 \le \frac{\theta}{\sin\theta} \le \frac{1}{\cos\theta}`, why: S`$\sin\theta > 0$ here, so the inequalities keep their direction.` },
          { tex: S`\cos\theta \le \frac{\sin\theta}{\theta} \le 1`, why: 'Take reciprocals of positive numbers, which reverses the order.' },
          { ask: 'Let θ shrink to zero.', tex: S`\lim_{\theta\to0}\frac{\sin\theta}{\theta} = 1`, why: S`$\cos\theta \to 1$. The ratio is an even function, so the limit from the left agrees.` }
        ]
      },
      {
        type: 'check', id: 'sine-ratio',
        title: 'Use the limit',
        question: S`Find $\lim_{x\to0} \dfrac{\sin 4x}{\sin 6x}$. Give a fraction.`,
        answer: {
          kind: 'number', accept: [0.6666666666666666], tolerance: 0.005,
          verify: () => 4 / 6,
          feedback: {
            1: S`The two sines do not cancel. Each behaves like its own angle near $0$.`,
            1.5: S`You inverted the ratio. The top has $4x$.`,
            0: S`Both top and bottom go to $0$, and their ratio survives.`
          }
        },
        hint: S`Write $\frac{\sin 4x}{4x} \cdot \frac{6x}{\sin 6x} \cdot \frac{4}{6}$.`,
        reveal: S`Both sine ratios tend to $1$, leaving $4/6 = 2/3$.`
      },
      {
        type: 'check', id: 'bounded',
        title: 'Which hypothesis is missing?',
        body: S`The <strong>extreme value theorem</strong> promises a maximum and a minimum to every continuous function on a closed interval $[a,b]$. On $(0, 1)$ the function $1/x$ has neither.`,
        question: 'What does this case lack?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'A closed interval', correct: true, feedback: S`Both ends are missing. Near $0$ the values grow without bound, and near $1$ they approach $1$ without reaching it.` },
            { text: 'A continuous function', feedback: S`$1/x$ is continuous at every point of $(0, 1)$. The trouble sits at the ends, which are left out.` },
            { text: 'A longer interval', feedback: S`Length does not matter. On $[1, 2]$, which is just as long, $1/x$ has a maximum and a minimum.` }
          ]
        },
        reveal: S`Close the interval inside the domain and the theorem applies. On $[0.1, 1]$ the maximum of $1/x$ is $10$ and the minimum is $1$.`
      },
      {
        type: 'check', id: 'tile',
        title: 'Tolerance in a workshop',
        body: S`A square plate must have area $100$ cm² within $1$ cm². Its side is close to $10$ cm.`,
        question: 'About how far may the side be above 10 cm?',
        answer: {
          kind: 'estimate', min: 0, max: 0.2, step: 0.005, value: 0.05, tolerance: 0.01, unit: 'cm',
          verify: () => Math.sqrt(101) - 10
        },
        reveal: S`$\sqrt{101} - 10 \approx 0.0499$. That is $\delta$ for $\varepsilon = 1$ on $A(x) = x^2$. The slope $20$ explains why it is near $1/20$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Read the definition closely',
        tests: [
          { name: 'The point itself', result: S`$0 < |x - a|$ means $f(a)$ never enters the test.` },
          { name: 'One-sided', result: S`Use $a < x < a + \delta$ for the right-hand limit. The two-sided limit exists exactly when both one-sided limits exist and agree.` },
          { name: 'At infinity', result: S`Replace $\delta$ with a cutoff: $x > N$ forces $|f(x) - L| < \varepsilon$.` },
          { name: 'Continuity', result: S`Set $L = f(a)$ and drop the $0 <$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`State the definition and choose $\delta$ for a linear function.`,
          'Prove that a limit fails by finding a tolerance no distance can meet.',
          'Use laws and the squeeze theorem only when their hypotheses hold.'
        ]
      }
    ]
  });

  register('derivatives-rules', {
    objective: 'Prove and use the product, quotient, chain, implicit, and inverse rules.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'corner-piece',
        title: 'The growing rectangle',
        body: S`Both sides of a rectangle grow. The new area is two strips and a corner.`,
        figure: { widget: 'calculus.product-rectangle', params: { u: 2.8, v: 1.8, du: 1.4, dv: 0.9, step: 1 }, controls: ['step'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'tiny-corner' }, prompt: 'Shrink the step until the corner is under 1% of the change.' },
        reveal: S`The strips shrink with the step, and the corner shrinks with its square. Divide the change by the step, and in the limit only the strips remain.`
      },
      {
        type: 'derive', id: 'product-proof',
        title: 'Turn the picture into proof',
        body: S`Let $f$ and $g$ be differentiable at $x$. Add and subtract one mixed term.`,
        steps: [
          { tex: S`\frac{f(x+h)g(x+h) - f(x)g(x)}{h}`, why: 'The definition applied to the product.' },
          { ask: 'Which term splits this into two quotients?', tex: S`f(x+h)\,\frac{g(x+h)-g(x)}{h} + g(x)\,\frac{f(x+h)-f(x)}{h}`, why: S`We subtracted and added $f(x+h)g(x)$.` },
          { ask: 'Why may f(x+h) go to f(x)?', text: S`A differentiable function is continuous, so $f(x+h) \to f(x)$.`, why: 'This is the hypothesis at work.' },
          { tex: S`(fg)' = f g' + g f'`, why: 'Each quotient tends to a derivative.' }
        ]
      },
      {
        type: 'check', id: 'quotient-slots',
        title: 'A quotient',
        body: S`The rule is $\left(\dfrac{f}{g}\right)' = \dfrac{f'g - fg'}{g^2}$, where $g \ne 0$.`,
        question: S`Complete the numerator for $\dfrac{x}{x^2+1}$.`,
        answer: {
          kind: 'slots',
          template: S`${'$'}{0} - {1}$`,
          tiles: [S`$1\cdot(x^2+1)$`, S`$x \cdot 2x$`, S`$1 \cdot 2x$`, S`$x\cdot(x^2+1)$`],
          solution: [S`$1\cdot(x^2+1)$`, S`$x \cdot 2x$`],
          feedback: {
            [S`0:$x \cdot 2x$`]: S`Order matters. The derivative of the top comes first.`,
            [S`0:$1 \cdot 2x$`]: S`That multiplies both derivatives. Each term has one derivative and one original.`,
            [S`1:$x\cdot(x^2+1)$`]: S`The second term is the top times the derivative of the bottom.`
          }
        },
        reveal: S`The numerator is $(x^2+1) - 2x^2 = 1 - x^2$, so the slope is positive for $|x| < 1$.`
      },
      {
        type: 'check', id: 'quiet-point',
        title: 'Where nothing happens',
        body: S`On the number lines, $u = x^2$ and $y = \sin u$. Drag $x$ to where $y$ barely moves although $u$ does.`,
        figure: { widget: 'calculus.chain-gears', params: { mode: 'scales', pair: 'sine', x: 0.8, dx: 0.1 }, controls: ['dx'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'still' }, prompt: 'Find an x past 0.5 where y hardly moves.' },
        reveal: S`The rates multiply: $\frac{dy}{dx} = \cos(x^2) \cdot 2x$. At $x^2 = \pi/2$ the outer rate is zero, so the product is zero.`
      },
      {
        type: 'counterexample', id: 'cancel-du',
        title: 'Canceling du',
        claim: S`Since $\dfrac{\Delta y}{\Delta x} = \dfrac{\Delta y}{\Delta u}\cdot\dfrac{\Delta u}{\Delta x}$, taking limits always proves the chain rule.`,
        body: S`The line looks like harmless canceling while $\Delta x$ shrinks to $0$.`,
        question: 'When does this argument break?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`When $\Delta u = 0$ for tiny steps $\Delta x$`, correct: true, feedback: S`Then the first fraction divides by zero.` },
            { text: S`When $\Delta x$ is small`, feedback: S`Small steps are exactly what a limit uses. Look for a denominator that can be zero.` },
            { text: S`When $y$ is differentiable in $u$`, feedback: S`The rule needs that. It does not stop $\Delta u$ from vanishing.` }
          ]
        },
        reveal: S`If $u$ is constant near $x$, then $\Delta u = 0$ there. A full proof treats that case separately, and the rule itself still holds.`,
        drops: S`The shortcut needs $\Delta u \ne 0$ near the point.`
      },
      {
        type: 'define', id: 'chain',
        title: 'The chain rule',
        term: 'Chain rule',
        symbol: S`$(f\circ g)'(x) = f'(g(x))\,g'(x)$`,
        statement: S`Differentiate the outer function at the inner value, then multiply by the inner rate.`,
        hypotheses: [S`$g$ is differentiable at $x$.`, S`$f$ is differentiable at $g(x)$.`]
      },
      {
        type: 'check', id: 'exp-sine',
        title: 'Three layers',
        body: S`Let $h(x) = e^{\sin 2x}$.`,
        question: S`Find $h'(0)$.`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0,
          verify: () => Math.exp(Math.sin(0)) * Math.cos(0) * 2,
          feedback: {
            1: S`Count the innermost layer too. The derivative of $2x$ is $2$.`,
            0: S`$\sin 0 = 0$ goes into the exponential, giving $e^0 = 1$. The cosine then is $1$.`
          }
        },
        hint: 'Work from the outside: exponential, then sine, then 2x.',
        reveal: S`$h'(x) = e^{\sin 2x}\cdot\cos 2x\cdot 2$, so $h'(0) = 2$.`
      },
      {
        type: 'check', id: 'folium',
        title: 'A hidden function',
        body: S`The curve $x^3 + y^3 = 6xy$ passes through $(3, 3)$. Near there, $y$ is a function of $x$.`,
        question: S`What is $\dfrac{dy}{dx}$ at $(3,3)$?`,
        answer: {
          kind: 'number', accept: [-1], tolerance: 0,
          verify: () => (6 * 3 - 3 * 9) / (3 * 9 - 6 * 3),
          feedback: {
            1: S`Check the signs: $y' = (6y - 3x^2)/(3y^2 - 6x)$.`,
            '-3': S`You kept $6xy'$ and lost $6y$. The product rule turns $6xy$ into both terms.`,
            '-1/3': S`You kept $6y$ and lost $6xy'$. The product rule turns $6xy$ into both terms.`
          }
        },
        hint: S`Differentiate both sides in $x$, treating $y$ as $y(x)$.`,
        reveal: S`$3x^2 + 3y^2 y' = 6y + 6xy'$. At $(3,3)$ this reads $27 + 27y' = 18 + 18y'$, so $y' = -1$. It needs $3y^2 - 6x \ne 0$.`
      },
      {
        type: 'check', id: 'inverse',
        title: 'Flip the slope',
        body: S`The mirror line $y = x$ turns $e^x$ into its inverse, and each tangent into a mirrored tangent. Drag the blue point.`,
        figure: { widget: 'calculus.inverse-tangent-slopes', params: { fn: 'exp', a: 0.6 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'inverse-two' }, prompt: 'Make the slope of the inverse equal to 2.' },
        reveal: S`A reflection swaps rise and run: $(f^{-1})'(b) = 1/f'(a)$ with $b = f(a)$, provided $f'(a) \ne 0$. So $e^a = \frac12$.`
      },
      {
        type: 'check', id: 'log-diff',
        title: 'A moving exponent',
        question: S`Order the steps to differentiate $y = x^{\sin x}$, $x > 0$.`,
        answer: {
          kind: 'order',
          items: [
            S`Take logs: $\ln y = \sin x \cdot \ln x$.`,
            S`Differentiate: $\dfrac{y'}{y} = \cos x\ln x + \dfrac{\sin x}{x}$.`,
            S`Multiply both sides by $y$.`,
            S`Replace $y$ with $x^{\sin x}$.`
          ],
          feedback: {
            0: 'The log turns the exponent into a factor. Do it first.',
            1: 'Differentiate the logged equation before solving for y′.',
            2: 'You have y′ divided by y. Free y′.',
            3: 'Substitute y at the end.'
          }
        },
        reveal: S`The power rule needs a fixed exponent, and the exponential rule needs a fixed base. Logs handle a case where both move.`
      },
      {
        type: 'check', id: 'slope-estimate',
        title: 'Two rates, one slope',
        body: S`A tiny step at $x = 1.5$ passes through $u = x^2$, then $y = \sin u$. The labels are rates.`,
        question: S`About what is the slope of $\sin(x^2)$ there?`,
        figure: { widget: 'calculus.chain-gears', params: { mode: 'scales', pair: 'sine', x: 1.5, dx: 0.01 }, controls: [], readout: false, locked: true },
        answer: {
          kind: 'estimate', min: -4, max: 4, step: 0.1, value: -1.9, tolerance: 0.3,
          verify: () => Math.cos(2.25) * 3
        },
        reveal: S`The rates multiply: $\cos(2.25)\cdot 3 \approx -1.9$. The angle $2.25$ is past $\pi/2$, so the cosine is negative.`
      },
      {
        type: 'check', id: 'hiker',
        title: 'Temperature on a climb',
        body: S`Air cools by $6.5$ °C for each km of height. A hiker climbs at $0.4$ km per hour.`,
        question: S`How fast does the temperature around the hiker change, in °C per hour?`,
        answer: {
          kind: 'number', accept: [-2.6], tolerance: 0.001, unit: '°C/h',
          verify: () => -6.5 * 0.4,
          feedback: {
            2.6: S`Climbing cools the air. The rate is negative.`,
            '-16.25': S`Divide leads the wrong way. Multiply the two rates so that km cancel.`
          }
        },
        reveal: S`$\frac{dT}{dt} = \frac{dT}{dz}\cdot\frac{dz}{dt} = (-6.5)(0.4) = -2.6$ °C per hour.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Where rules stop',
        tests: [
          { name: 'Zero denominator', result: 'The quotient rule needs a nonzero denominator at the point.' },
          { name: 'Vertical tangent', result: S`$\sqrt[3]{x}$ has no derivative at $0$, though it is the inverse of a smooth cube.` },
          { name: 'Derivative not continuous', result: S`$x^2\sin(1/x)$, with value $0$ at $0$, is differentiable everywhere, yet $f'$ has no limit at $0$.` },
          { name: 'Units', result: 'The middle unit cancels: degrees per km times km per hour gives degrees per hour.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Prove the product rule and use the quotient rule with $g \ne 0$.`,
          'Apply the chain rule in layers, and in implicit equations.',
          'Turn a slope of a function into the slope of its inverse.'
        ]
      }
    ]
  });

  register('lhopital-indeterminate-forms', {
    objective: 'Decide whether a limit is indeterminate, apply L’Hôpital’s rule only when its hypotheses hold, and reshape other forms into quotients.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'meet',
        title: 'Two ratios',
        body: S`Take the ratio $f(x)/g(x)$, with $f(x) = e^x - 1$ in blue and $g(x) = x + \sin x$ in purple. Both are $0$ at $x = 0$. Compare the ratio of their heights with the ratio of their slopes as you drag $x$ toward $0$.`,
        figure: { widget: 'calculus.lhopital', params: { fn: 'simple', x: 0.8 }, controls: ['x'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'meet' }, prompt: 'Make the two ratios agree to 0.02, without using x = 0.' },
        reveal: S`Both ratios settle on $\frac12$. Near $0$ each function is close to its tangent line, so the ratio of the heights matches the ratio of the slopes.`
      },
      {
        type: 'derive', id: 'why',
        title: 'Why slopes decide',
        body: S`Suppose $f(a) = g(a) = 0$, both are differentiable at $a$, and $g'(a) \ne 0$.`,
        steps: [
          { tex: S`\frac{f(x)}{g(x)} = \frac{f(x)-f(a)}{g(x)-g(a)}`, why: S`Both values at $a$ are zero.` },
          { ask: 'Divide top and bottom by the same thing.', tex: S`\frac{(f(x)-f(a))/(x-a)}{(g(x)-g(a))/(x-a)}`, why: S`$x \ne a$ near the point.` },
          { ask: 'Now let x approach a.', tex: S`\lim_{x\to a}\frac{f(x)}{g(x)} = \frac{f'(a)}{g'(a)}`, why: S`Each quotient tends to a derivative, and $g'(a) \ne 0$.` }
        ]
      },
      {
        type: 'define', id: 'rule',
        title: 'The rule',
        term: 'L’Hôpital’s rule',
        symbol: S`$\lim \dfrac{f}{g} = \lim \dfrac{f'}{g'}$`,
        statement: S`The limit of the quotient equals the limit of the quotient of derivatives. Here $x$ may approach $a$ from both sides, from one side, or run to $\pm\infty$.`,
        hypotheses: [S`Both $f \to 0$ and $g \to 0$, or else $|g| \to \infty$.`, S`$f$ and $g$ are differentiable near $a$, except perhaps at $a$.`, S`$g' \ne 0$ near $a$, except perhaps at $a$.`, S`$f'/g'$ has a limit, finite or infinite.`]
      },
      {
        type: 'check', id: 'twice',
        title: 'Apply it twice',
        question: S`Find $\lim_{x\to0} \dfrac{e^{2x} - 1 - 2x}{x^2}$.`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0,
          verify: () => 4 / 2,
          feedback: {
            0: S`After one step you still have $0/0$. Differentiate again.`,
            4: S`The bottom also gives a factor: $(x^2)'' = 2$.`,
            1: S`Each derivative of $e^{2x}$ brings a factor $2$. Two give $4$.`
          }
        },
        hint: 'Check for $0/0$ before each step.',
        reveal: S`First step: $(2e^{2x} - 2)/(2x)$, still $0/0$. Second: $4e^{2x}/2 \to 2$.`
      },
      {
        type: 'check', id: 'fails',
        title: 'No zeros, no rule',
        body: S`Choose the quotient $\frac{x+1}{x+2}$ and bring $x$ near $0$.`,
        figure: { widget: 'calculus.lhopital', params: { fn: 'simple', x: 0.6 }, controls: ['fn', 'x'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'fails' }, prompt: 'Find the quotient whose ratios stay apart.' },
        reveal: S`The heights give $\frac12$ and the slopes give $1$. Neither part vanishes, so the rule does not apply. The limit is just $\frac12$.`
      },
      {
        type: 'counterexample', id: 'oscillate',
        title: 'No limit of slopes',
        claim: S`If $\lim f'/g'$ does not exist, then $\lim f/g$ does not exist.`,
        body: S`Take $f(x) = x + \sin x$ and $g(x) = x$ as $x \to \infty$.`,
        question: 'What happens?',
        answer: {
          kind: 'choice',
          options: [
            { text: '$f/g$ tends to 1', correct: true, feedback: S`$f/g = 1 + \sin x / x$, and the second term vanishes.` },
            { text: '$f/g$ oscillates forever', feedback: S`The derivatives give $1 + \cos x$, which oscillates. The quotient itself does not: $\sin x / x \to 0$.` },
            { text: '$f/g$ goes to infinity', feedback: S`$x + \sin x$ is at most $x + 1$, so the ratio stays near $1$.` }
          ]
        },
        reveal: S`The rule speaks only when $f'/g'$ has a limit, finite or infinite. Here $1 + \cos x$ has none, so the rule is silent and algebra finds the answer.`,
        drops: 'The quotient of derivatives must have a limit.'
      },
      {
        type: 'check', id: 'product-form',
        title: 'Turn a product into a quotient',
        body: S`$x\ln x$ as $x \to 0^+$ is $0 \cdot (-\infty)$.`,
        question: 'Build a quotient the rule can use.',
        answer: {
          kind: 'slots',
          template: S`$x\ln x = \dfrac{ {0} }{ {1} }$`,
          tiles: [S`$\ln x$`, S`$1/x$`, S`$x$`, S`$1/\ln x$`],
          solution: [S`$\ln x$`, S`$1/x$`],
          also: [[S`$x$`, S`$1/\ln x$`]],
          feedback: {
            [S`0:$1/x$`]: S`Dividing by $1/x$ means multiplying by $x$. Put the factor that stays on top.`
          }
        },
        reveal: S`$\dfrac{\ln x}{1/x}$ is $-\infty/\infty$. Differentiating gives $(1/x)/(-1/x^2) = -x$, which tends to $0$. The other split, $\dfrac{x}{1/\ln x}$, is a valid $0/0$, but its derivatives only get messier.`
      },
      {
        type: 'check', id: 'which-forms',
        title: 'Undecided forms',
        body: S`A form is <strong>indeterminate</strong> when the limits of its parts do not settle the limit of the whole, as with $0/0$.`,
        question: 'Pick every indeterminate form.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\infty - \infty$`, correct: true, feedback: S`The gap between two large quantities can be anything.` },
            { text: S`$1^\infty$`, correct: true, feedback: S`A base near $1$ raised to a large power can tend to $1$, to $e$, or to any other positive number.` },
            { text: S`$0^\infty$`, feedback: S`A small positive base raised to a huge power goes to $0$. Nothing is left undecided.` },
            { text: S`$1/0$`, feedback: S`A number near $1$ over something near $0$ grows without bound in size. No other outcome is possible.` }
          ]
        },
        reveal: S`In an indeterminate form the parts pull in opposite directions. There are seven: $0/0$, $\infty/\infty$, $0\cdot\infty$, $\infty - \infty$, $1^\infty$, $0^0$, and $\infty^0$.`
      },
      {
        type: 'check', id: 'combine',
        title: 'Infinity minus infinity',
        question: S`Order the work for $\lim_{x\to0}\left(\dfrac1x - \dfrac1{\sin x}\right)$.`,
        answer: {
          kind: 'order',
          items: [
            S`Combine into $\dfrac{\sin x - x}{x\sin x}$.`,
            S`Check that top and bottom both tend to $0$.`,
            S`Differentiate: $\dfrac{\cos x - 1}{\sin x + x\cos x}$.`,
            S`This is still $0/0$, so differentiate again.`,
            S`Get $\dfrac{-\sin x}{2\cos x - x\sin x} \to 0$.`
          ],
          feedback: {
            0: 'The rule needs one quotient. Combine first.',
            1: 'Check the form before you differentiate.',
            2: 'Differentiate top and bottom separately.',
            3: 'Test the new quotient before you use the rule again.'
          }
        },
        reveal: S`The two large terms nearly cancel, so their difference tends to $0$.`
      },
      {
        type: 'check', id: 'one-infinity',
        title: 'Compound growth',
        body: S`A balance grows by $50\%$ a year, split into $n$ equal steps. After one year it has been multiplied by $\left(1 + \dfrac{1}{2n}\right)^n$.`,
        question: S`About what does this factor approach as $n \to \infty$?`,
        answer: {
          kind: 'estimate', min: 1, max: 3, step: 0.05, value: 1.65, tolerance: 0.1,
          verify: () => Math.exp(0.5)
        },
        reveal: S`This is $1^\infty$, so take logs. The log is $n\ln\left(1 + \frac{1}{2n}\right) \to \frac12$, and the limit is $e^{1/2} \approx 1.65$.`
      },
      {
        type: 'check', id: 'drag',
        title: 'A fall with little drag',
        body: S`With drag constant $k$, in $1$/s, the speed of a dropped ball after time $t$ is $v = \dfrac{g}{k}\left(1 - e^{-kt}\right)$.`,
        question: S`As $k \to 0$, what is $v$ at $t = 2$ s with $g = 9.8$ m/s²?`,
        answer: {
          kind: 'number', accept: [19.6], tolerance: 0.001, unit: 'm/s',
          verify: () => 9.8 * 2,
          feedback: {
            0: S`Top and bottom both vanish. Differentiate in $k$: the top becomes $gt\,e^{-kt}$.`,
            9.8: S`Multiply by $t = 2$.`
          }
        },
        reveal: S`Differentiate top and bottom in $k$: $\dfrac{gt\,e^{-kt}}{1} \to gt = 19.6$ m/s. Removing drag recovers free fall.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'What the rule settles, and what it cannot',
        tests: [
          { name: 'Logs against powers', result: S`As $x \to \infty$, $\ln x / x^p \to 0$ for every $p > 0$.` },
          { name: 'Powers against exponentials', result: S`As $x \to \infty$, $x^p / e^x \to 0$ for every $p$.` },
          { name: 'A loop', result: S`$\dfrac{\sqrt{x^2+1}}{x}$ turns into its own reciprocal under the rule. Divide top and bottom by $x$ instead: the limit at $\infty$ is $1$.` },
          { name: 'A circle', result: S`The rule gives $\sin x / x \to 1$, but the derivative of $\sin x$ rests on that limit. It confirms the value and proves nothing new.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Test the form before you use the rule, and after each step.',
          'Reshape products, differences, and powers into quotients.',
          'Say when the rule is silent and use algebra instead.'
        ]
      }
    ]
  });

  register('derivative-applications', {
    objective: 'Prove what the derivative guarantees about a function, starting from the mean value theorem.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'break',
        title: 'Break the theorem',
        body: S`Usually some tangent is parallel to the chord. Choose a curve where none is.`,
        figure: { widget: 'calculus.mean-value', params: { fn: 'cubic', a: -1.8, b: 2.1, c: 0.3 }, controls: ['fn'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'no-match' }, prompt: 'Leave no matching tangent.' },
        reveal: S`The slope skips the value that the chord needs. A corner breaks differentiability. A jump breaks continuity, and differentiability with it.`
      },
      {
        type: 'define', id: 'mvt',
        title: 'Mean value theorem',
        term: 'Mean value theorem',
        symbol: S`$f'(c) = \dfrac{f(b) - f(a)}{b - a}$`,
        statement: S`Some point $c$ in $(a, b)$ has instantaneous slope equal to the average slope.`,
        hypotheses: [S`$f$ is continuous on $[a, b]$.`, S`$f$ is differentiable on $(a, b)$.`]
      },
      {
        type: 'check', id: 'level',
        title: 'The level case',
        body: S`When the ends have equal height, the chord is flat. Move the ends and $c$ until you find that case.`,
        figure: { widget: 'calculus.mean-value', params: { fn: 'cubic', a: -1.8, b: 2.1, c: 0.3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'level' }, prompt: 'Make the ends level, then find a flat tangent.' },
        reveal: S`This is <strong>Rolle's theorem</strong>. A curve that is continuous on $[a,b]$, differentiable inside, and equally high at both ends has a flat tangent between them. The general theorem is a tilted copy.`
      },
      {
        type: 'derive', id: 'proof',
        title: 'From extreme values to slopes',
        body: S`Let $f$ be continuous on $[a,b]$ and differentiable on $(a,b)$. Let $m = \dfrac{f(b)-f(a)}{b-a}$ be the slope of the chord. Subtract the chord from $f$.`,
        steps: [
          { tex: S`g(x) = f(x) - f(a) - m\,(x-a)`, why: 'Height of the curve above the chord.' },
          { ask: 'What is g at the two ends?', tex: S`g(a) = g(b) = 0`, why: 'The chord touches the curve at both ends.' },
          { text: S`If $g$ is not constant, it has a maximum or minimum inside $(a,b)$.`, why: 'Extreme value theorem, using continuity on the closed interval.' },
          { ask: 'What is g′ there?', text: S`At that point $c$, $g'(c) = 0$.`, why: S`Fermat: an interior extremum of a differentiable function is flat. If $g$ is constant, any $c$ works.` },
          { tex: S`f'(c) = m = \frac{f(b)-f(a)}{b-a}`, why: S`Because $g'(c) = f'(c) - m$.` }
        ]
      },
      {
        type: 'check', id: 'constant-proof',
        title: 'Zero slope means constant',
        question: S`Order a proof that $f' = 0$ on an interval makes $f$ constant.`,
        answer: {
          kind: 'order',
          items: [
            S`Take any two points $p < q$ in the interval.`,
            S`$f$ is differentiable, so it is continuous on $[p, q]$.`,
            S`Some $c$ gives $f(q) - f(p) = f'(c)(q - p)$.`,
            S`Since $f'(c) = 0$, $f(q) = f(p)$.`
          ],
          feedback: {
            0: 'The claim concerns any two points. Name them first.',
            1: 'Confirm the hypotheses before you use the theorem.',
            2: 'Apply the theorem before you use f′ = 0.',
            3: 'The conclusion comes from f′(c) = 0.'
          }
        },
        reveal: S`The same argument shows that $f' > 0$ on an interval makes $f$ increasing: then $f'(c)(q - p) > 0$.`
      },
      {
        type: 'counterexample', id: 'two-pieces',
        title: 'Not one interval',
        claim: S`If $f' = 0$ everywhere $f$ is defined, then $f$ is constant.`,
        body: S`Let $f(x) = 1$ for $x > 0$ and $f(x) = -1$ for $x < 0$.`,
        question: 'Why does the proof on the last card fail for this f?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'The domain is not one interval', correct: true, feedback: S`The segment from $-1$ to $1$ passes through $0$, where $f$ is not defined.` },
            { text: 'f is not differentiable', feedback: S`At every point of the domain $f$ is constant nearby, so $f' = 0$ there.` },
            { text: 'The values are integers', feedback: S`The values are unimportant. The gap in the domain is the issue.` }
          ]
        },
        reveal: S`The theorem needs the whole segment between two points. A gap breaks it.`,
        drops: 'The domain must be an interval.'
      },
      {
        type: 'check', id: 'steepest-chord',
        title: 'How steep can a chord be?',
        body: S`This is $\sin x$ with a chord. Drag the ends $a$ and $b$ to make the chord as steep as you can.`,
        figure: { widget: 'calculus.mean-value', params: { fn: 'sine', a: -1.8, b: 2.1, c: 0.3 }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { state: 'chord', between: [0.95, 1] }, solution: { a: -0.25, b: 0.25, c: 0 }, prompt: 'Raise the average slope above 0.95.' },
        reveal: S`The average slope climbs toward $1$ and never passes it. Some tangent always matches the chord, and every tangent slope here is a cosine.`
      },
      {
        type: 'check', id: 'sine-bound',
        title: 'A bound for free',
        body: S`The derivative of $\sin x$ is $\cos x$, and $|\cos x| \le 1$.`,
        question: S`What does the mean value theorem give for any $a$ and $b$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$|\sin a - \sin b| \le |a - b|$`, correct: true, feedback: S`The average slope equals a cosine, so its size is at most $1$.` },
            { text: S`$\sin a - \sin b = a - b$`, feedback: S`That would need the average slope to equal $1$ always. The slope is some cosine.` },
            { text: S`$|\sin a - \sin b| \ge |a - b|$`, feedback: S`A slope no larger than $1$ limits the change from above.` }
          ]
        },
        hint: S`Write $\sin a - \sin b = \cos c\,(a - b)$.`,
        reveal: S`This bounds how far the sine can move, without computing it.`
      },
      {
        type: 'check', id: 'find-c',
        title: 'Find the point',
        body: S`Take $f(x) = 1/x$ on $[1, 4]$.`,
        question: S`Which $c$ does the mean value theorem promise?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0,
          verify: () => Math.sqrt(-1 / ((1 / 4 - 1) / (4 - 1))),
          feedback: {
            2.5: S`The midpoint works for parabolas, not for $1/x$. Solve $-1/c^2 = -1/4$.`,
            4: S`$4$ is an end. The point lies inside.`
          }
        },
        hint: S`The chord slope is $(1/4 - 1)/3$.`,
        reveal: S`The chord slope is $-1/4$. Solving $-1/c^2 = -1/4$ with $c > 0$ gives $c = 2$.`
      },

      {
        type: 'check', id: 'no-max',
        title: 'A missing maximum',
        body: S`Let $f(x) = x$ for $0 \le x < 1$ and $f(1) = 0$.`,
        question: 'Why does f have no largest value on [0, 1]?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It gets near 1 but never reaches it', correct: true, feedback: S`The extreme value theorem needs continuity, and $f$ jumps at $1$.` },
            { text: 'The interval is open', feedback: S`The interval $[0, 1]$ is closed. The failure is the jump at $x = 1$.` },
            { text: 'Its largest value is 1', feedback: S`No input gives $1$: at $x = 1$ the value is $0$.` }
          ]
        },
        reveal: S`Without continuity a function can approach a bound it never takes.`
      },
      {
        type: 'check', id: 'runners',
        title: 'A shared finish',
        body: S`Two runners start together and finish together. Their positions are smooth functions of time.`,
        question: 'What must happen during the race?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'At some moment their speeds match', correct: true, feedback: S`The gap starts and ends at $0$, so Rolle gives a moment where it has slope $0$.` },
            { text: 'They run side by side throughout', feedback: S`The gap may grow and shrink. Only its ends are fixed at $0$.` },
            { text: 'One leads the whole way', feedback: S`The lead can change many times. The theorem speaks about speeds.` }
          ]
        },
        reveal: S`Apply Rolle's theorem to the difference of the positions.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'What each theorem buys',
        tests: [
          { name: 'Extreme values', result: 'Continuity on a closed interval gives a maximum and a minimum.' },
          { name: 'Interior extrema', result: S`At a maximum or minimum inside the interval, $f' = 0$ if $f$ is differentiable there.` },
          { name: 'Mean value', result: 'Turns local slopes into statements about large changes.' },
          { name: 'Limit of the claim', result: S`It names no location for $c$ and can offer many.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'State the mean value theorem with both hypotheses, and prove it from Rolle.',
          'Deduce constancy and monotonicity on an interval.',
          'Bound a change using a bound on the derivative.'
        ]
      }
    ]
  });

  register('curve-sketching', {
    objective: 'Draw a graph from the signs of its derivatives, its limits, and a few exact points.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'hill-valley',
        title: 'Draw from signs',
        body: S`Each strip below the graph sets a sign of $f'$ or $f''$ on one interval. Tap the signs and watch the curve.`,
        figure: { widget: 'calculus.sketch-strips', params: { rise: '++--', bend: '++++' }, readout: true },
        answer: { kind: 'manipulate', goal: { named: 'hill-valley' }, prompt: 'Make a smooth hill, then a smooth valley.' },
        reveal: S`A hill needs $f'$ to change from plus to minus while $f''$ is negative. A valley is the mirror case.`
      },
      {
        type: 'check', id: 'pure-inflection',
        title: 'Bend without turning',
        body: S`At an <strong>inflection point</strong> the bend switches, from upward to downward or back. Build a curve that has one, with no highest or lowest point inside.`,
        figure: { widget: 'calculus.sketch-strips', params: { rise: '++++', bend: '++++' }, readout: true },
        answer: { kind: 'manipulate', goal: { named: 'pure-inflection' }, prompt: 'Draw an inflection with no maximum or minimum.' },
        reveal: S`Keep $f'$ at one sign and switch $f''$. The sign of the slope and the sign of the bend are independent facts.`
      },
      {
        type: 'define', id: 'tests',
        title: 'Two tests',
        term: 'Derivative tests',
        symbol: S`$f' : + \to -$ gives a local maximum`,
        statement: S`First test: a change of $f'$ from $-$ to $+$ at $c$ gives a local minimum instead. Second test: $f''(c) < 0$ gives a local maximum and $f''(c) > 0$ a local minimum.`,
        hypotheses: [S`Both tests: $f$ is continuous at $c$.`, S`First test: $f$ is differentiable near $c$, except perhaps at $c$.`, S`Second test: $f'(c) = 0$, and $f''(c)$ exists. If $f''(c) = 0$, it decides nothing.`]
      },
      {
        type: 'derive', id: 'sketch-bump',
        title: 'Sketch a bump',
        body: S`Draw $f(x) = \dfrac{x}{x^2+1}$ without plotting points.`,
        steps: [
          { tex: S`f(-x) = -f(x), \quad f(0) = 0`, why: 'Odd symmetry: draw one half, then give it half a turn about the origin.' },
          { ask: 'What happens far out?', tex: S`f(x) \to 0 \text{ as } x \to \pm\infty`, why: 'The bottom grows faster than the top.' },
          { ask: 'Where is the slope zero?', tex: S`f'(x) = \frac{1 - x^2}{(x^2+1)^2}`, why: S`Zero at $x = \pm1$. The sign is positive only between them.` },
          { tex: S`f(1) = \tfrac12, \quad f(-1) = -\tfrac12`, why: 'A peak on the right and a valley on the left.' }
        ]
      },
      {
        type: 'counterexample', id: 'cross-asymptote',
        title: 'Crossing an asymptote',
        claim: 'A graph never crosses its horizontal asymptote.',
        body: S`Use the same $f(x) = x/(x^2+1)$, whose asymptote is $y = 0$.`,
        question: 'Does it cross?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Yes, at x = 0', correct: true, feedback: S`$f(0) = 0$ and the sign changes there.` },
            { text: 'No, it only approaches', feedback: S`Evaluate $f(0)$. The curve passes through $y = 0$.` },
            { text: 'Only if it has a pole', feedback: S`This function has no pole, yet it meets its asymptote.` }
          ]
        },
        reveal: S`A horizontal asymptote describes far-away behavior only. Nothing stops the curve from meeting it nearby.`,
        drops: 'An asymptote is a limit at infinity, with no rule about finite points.'
      },
      {
        type: 'check', id: 'false-alarm',
        title: 'A false alarm',
        body: S`Choose $\tfrac14x^4$. Does it cross its tangent where $f'' = 0$?`,
        figure: { widget: 'calculus.concavity', params: { fn: 'sine', x: -1.4 }, controls: ['fn'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'false-alarm' }, prompt: 'Find where f″ = 0 on the quartic.' },
        reveal: S`The curve stays above its tangent on both sides. $f''(0) = 0$ does not make an inflection point. The sign of $f''$ must change.`
      },
      {
        type: 'check', id: 'inflection-x',
        title: 'Find the bend change',
        body: S`Let $f(x) = x^3 - 6x^2$.`,
        question: S`At which $x$ does $f$ have its inflection point?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0,
          verify: () => 12 / 6,
          feedback: {
            0: S`$x = 0$ is a critical point. Set the second derivative $6x - 12$ to zero.`,
            4: S`$x = 4$ is the other critical point. The bend changes where $f'' = 0$.`,
            12: S`Divide: $6x = 12$.`
          }
        },
        reveal: S`$f''(x) = 6x - 12$ changes sign at $x = 2$.`
      },
      {
        type: 'check', id: 'slant',
        title: 'A tilted asymptote',
        body: S`Add factors on top until the curve follows a slanted line far away.`,
        figure: { widget: 'functions.rational', params: { zeros: 1, poles: 1 }, controls: ['zeros', 'poles'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'slant' }, prompt: 'Make the curve approach a slanted line.' },
        reveal: S`With no common factors, a slant asymptote appears when the degree of the top is one more than the degree of the bottom.`
      },
      {
        type: 'check', id: 'divide',
        title: 'Divide to find it',
        body: S`The graph of $\dfrac{2x^2 - x}{x+1}$ approaches the line $y = 2x + b$.`,
        question: S`What is $b$?`,
        answer: {
          kind: 'number', accept: [-3], tolerance: 0,
          verify: () => -1 - 2,
          feedback: {
            '-1': S`Leading terms give the slope. Divide fully to get the intercept.`,
            3: S`$2x^2 - x = (x+1)(2x-3) + 3$. The line is the quotient.`
          }
        },
        hint: 'Do polynomial long division.',
        reveal: S`$\frac{2x^2 - x}{x+1} = 2x - 3 + \frac{3}{x+1}$, so $b = -3$.`
      },
      {
        type: 'check', id: 'order',
        title: 'A sketching routine',
        question: 'Put the steps in order.',
        answer: {
          kind: 'order',
          items: [
            'Find the domain, symmetry, and intercepts.',
            'Find the limits at the edges and the asymptotes.',
            S`Find where $f'$ and $f''$ are zero or missing.`,
            'Chart the signs on each interval between those points.',
            'Plot the key points and join them with the shapes the signs give.'
          ],
          feedback: {
            0: 'Know where the function lives before you study its edges.',
            1: 'Look at the edges before the interior.',
            2: 'Find the boundary points before charting signs.',
            3: 'Chart signs before you draw.'
          }
        },
        reveal: 'Each step narrows what the picture can look like.'
      },
      {
        type: 'check', id: 'inflection-guess',
        title: 'The bell',
        body: S`The bell curve $e^{-x^2}$ changes from bending down to bending up.`,
        question: S`About which positive $x$?`,
        answer: {
          kind: 'estimate', min: 0, max: 2, step: 0.05, value: 0.7, tolerance: 0.1,
          verify: () => Math.SQRT1_2
        },
        reveal: S`$f''(x) = (4x^2 - 2)e^{-x^2}$ is zero at $x = 1/\sqrt2 \approx 0.71$.`
      },
      {
        type: 'check', id: 'drug',
        title: 'A dose over time',
        body: S`A drug level follows $C(t) = t\,e^{-t/2}$ with $t$ in hours.`,
        question: 'At what time is it highest?',
        answer: {
          kind: 'number', accept: [2], tolerance: 0, unit: 'h',
          verify: () => 1 / 0.5,
          feedback: {
            0: S`$C(0) = 0$. Solve $C'(t) = e^{-t/2}(1 - t/2) = 0$.`,
            1: S`The inner factor is $1 - t/2$, not $1 - t$.`
          }
        },
        reveal: S`$C'$ changes from positive to negative at $t = 2$. The curve then falls toward $0$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Traps',
        tests: [
          { name: S`$f'(c) = 0$`, result: S`$x^3$ has it at $0$ with no extremum.` },
          { name: S`$f''(c) = 0$`, result: S`$x^4$ has it at $0$ with no inflection.` },
          { name: 'Missing derivative', result: 'Corners and cusps can still be extrema.' },
          { name: 'Domain gaps', result: 'Signs may not carry across a pole. Chart each side.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read shape from the signs of the first two derivatives.',
          'Find asymptotes by limits and division.',
          S`Check that a sign really changes before naming a point.`
        ]
      }
    ]
  });

  register('integration-ftc', {
    objective: 'Define area as a limit of sums, and evaluate it with the fundamental theorem.',
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'strips',
        title: 'Fill the area',
        say: S`How much area lies under this curve, between one and five? Cover it with strips. Try other rules and other counts until the error almost disappears.`,
        sayWhy: S`Thinner strips close the gap, and some rules close it much sooner than others. The area is the number that all these sums approach.`,
        body: S`Cover the region under this curve with strips. Try other rules and other counts.`,
        figure: { widget: 'calculus.riemann', params: { fn: 'climb', rule: 'left', n: 4, a: 1, b: 5 }, controls: ['rule', 'n'], readout: true },
        answer: { kind: 'manipulate', goal: { all: [{ named: 'close' }, { state: 'a', near: 1, tolerance: 0.001 }, { state: 'b', near: 5, tolerance: 0.001 }] }, prompt: 'Error below 0.02, from 1 to 5.' },
        reveal: S`More and thinner strips close the gap, and some rules close it much faster. The area is the number all these sums approach.`
      },
      {
        type: 'define', id: 'integral',
        title: 'The definite integral',
        say: S`The definite integral of f from a to b is the limit of the strip sums as the strips get thinner. Strips below the axis count as negative. Whenever f is continuous from a to b, the limit exists.`,
        term: 'Riemann integral',
        symbol: S`$\displaystyle\int_a^b f(x)\,dx = \lim_{n\to\infty}\sum_{i=1}^n f(x_i^*)\,\Delta x$`,
        statement: S`The limit of sums of strip areas, counted as negative where $f < 0$.`,
        hypotheses: [S`$f$ is continuous on $[a, b]$.`, S`$\Delta x = (b-a)/n$ and $x_i^*$ lies in the $i$th strip.`]
      },
      {
        type: 'check', id: 'left-rule',
        title: 'Too high or too low?',
        say: S`Take a function that climbs from a to b, and let the left edge of each strip set its height. Does the sum come out too low, too high, or exact?`,
        sayWhy: S`Too low, because the left edge of a climbing curve is the lowest point of its strip. If the curve falls, the left rule comes out too high.`,
        body: S`A function increases on $[a,b]$. You use left endpoints.`,
        question: 'What does the sum do?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It underestimates', correct: true, feedback: S`Each strip takes the smallest value on its piece.` },
            { text: 'It overestimates', feedback: S`The left edge of an increasing function is its lowest point on each strip.` },
            { text: 'It is exact', feedback: S`It is exact only if the function is constant on every strip.` }
          ]
        },
        reveal: S`For a decreasing function the left rule overestimates instead.`
      },
      {
        type: 'check', id: 'signed',
        title: 'Area below counts negative',
        say: S`Area below the axis counts as negative. Drag the right end until the part below cancels the part above.`,
        sayWhy: S`After one full wave, the two parts cancel and the integral is zero. An integral measures signed area.`,
        body: S`Drag the right end until the area below the axis cancels the area above it.`,
        figure: { widget: 'calculus.accumulator', params: { fn: 'wave', a: 0, x: 1.2 }, controls: ['x'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'cancel' }, prompt: 'Bring the signed area back to zero.' },
        reveal: S`After a full wave the positive and negative parts cancel. An integral is signed area.`
      },
      {
        type: 'check', id: 'fastest',
        title: 'How fast does area grow?',
        say: S`The lower graph keeps track of the area collected so far. Where does it climb fastest? Drag the end to that point.`,
        sayWhy: S`It climbs fastest where the curve above is tallest. The growth rate of the area is the height of the curve.`,
        body: S`The lower graph is the area so far. Drag to where it grows fastest.`,
        figure: { widget: 'calculus.accumulator', params: { fn: 'wave', a: 0, x: 0.3 }, controls: ['x'], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'fastest' }, prompt: 'Stop where the area climbs fastest.' },
        reveal: S`The area climbs fastest where the curve is tallest. Its growth rate is the height $f(x)$.`
      },
      {
        type: 'derive', id: 'ftc1',
        title: 'Why the rate is the height',
        say: S`The area grows as fast as the curve is high, and the film shows why. The steps then turn the same picture into a proof, for a function that is continuous.`,
        body: S`Let $A(x) = \int_a^x f(t)\,dt$ with $f$ continuous.`,
        steps: [
          { say: S`When x moves on by h, the area gains one thin sliver. The gain divided by h is the sliver's average height.`, tex: S`\frac{A(x+h) - A(x)}{h} = \frac1h\int_x^{x+h} f(t)\,dt`, why: 'Only the new sliver remains.' },
          { say: S`An average can't leave the range of its values, so it lies between the lowest and the highest value of the function on the sliver.`, ask: 'How tall is the sliver on average?', text: S`The average height of the sliver lies between $\min f$ and $\max f$ on $[x, x+h]$.`, why: 'A strip cannot average outside its own heights.' },
          { say: S`Let h shrink to zero. Continuity pulls both of those bounds to f of x, so the derivative of the area is the height.`, tex: S`\lim_{h\to0}\frac{A(x+h) - A(x)}{h} = f(x)`, why: S`Continuity squeezes both bounds to $f(x)$.` }
        ]
      },
      {
        type: 'define', id: 'ftc',
        title: 'Fundamental theorem',
        say: S`This is the fundamental theorem of calculus, and it works in both directions. Differentiate the area function, and you are back at f. Take any antiderivative, capital F, and the integral from a to b is F at b minus F at a. Both need f to be continuous on the whole interval.`,
        term: 'Fundamental theorem of calculus',
        symbol: S`$\int_a^b f(x)\,dx = F(b) - F(a)$`,
        statement: S`Differentiating the area function returns $f$, and any antiderivative $F$ evaluates the integral.`,
        hypotheses: [S`$f$ is continuous on $[a,b]$.`, S`$F' = f$ on the whole interval.`]
      },
      {
        type: 'check', id: 'slots',
        title: 'Evaluate at the ends',
        say: S`Try it on two x, whose antiderivative is x squared. Which two numbers do you subtract to get the integral from one to three?`,
        sayWhy: S`Nine minus one is eight. The region is a trapezoid, and its area confirms the answer.`,
        body: S`An antiderivative of $2x$ is $x^2$.`,
        question: S`Complete $\int_1^3 2x\,dx$.`,
        answer: {
          kind: 'slots',
          template: S`${'$'}\int_1^3 2x\,dx = {0} - {1}$`,
          tiles: ['9', '1', '6', '2'],
          solution: ['9', '1'],
          feedback: {
            '0:6': S`$6$ is $2x$ at $3$. Evaluate the antiderivative $x^2$, not the integrand.`,
            '1:2': S`$2$ is $2x$ at $1$. Use $x^2$.`,
            '0:1': S`Upper end minus lower end. The $3$ goes first.`
          }
        },
        reveal: S`$9 - 1 = 8$. The trapezoid under $y = 2x$ from $1$ to $3$ confirms it.`
      },
      {
        type: 'counterexample', id: 'pole',
        title: 'A pole inside the interval',
        say: S`This function is positive wherever it is defined, yet the formula gives an area of negative two. What went wrong?`,
        sayWhy: S`The function has a pole at zero, inside the interval, so the theorem does not apply. Treat the two sides as improper integrals, and both diverge.`,
        claim: S`$\int_{-1}^{1} x^{-2}\,dx = \left[-x^{-1}\right]_{-1}^{1} = -2$.`,
        body: S`The integrand $x^{-2}$ is positive everywhere it is defined.`,
        question: 'What is wrong?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'f is not defined or bounded at 0', correct: true, feedback: S`The interval contains a pole, so the theorem does not apply.` },
            { text: 'The antiderivative is wrong', feedback: S`$-x^{-1}$ does differentiate to $x^{-2}$ on each side. The interval crosses $0$.`, say: S`The antiderivative works on each side of zero, but the interval crosses zero.` },
            { text: 'Negative areas are allowed', feedback: S`A positive function cannot have negative area. The computation is invalid.` }
          ]
        },
        reveal: S`Across a pole the formula gives nonsense. Treat the two sides as improper integrals, and here they diverge.`,
        drops: 'The integrand must be continuous on the whole interval.'
      },
      {
        type: 'check', id: 'substitute',
        title: 'Change the variable',
        say: S`A change of variable can make an integral easier. Set u equal to x squared, then drag the blue point from two to four and watch the red strip.`,
        sayWhy: S`Every strip changes its width, its height adjusts, and its area stays the same. That is what d u equals two x d x means.`,
        body: S`In $\int_0^2 \frac{2x}{1+x^2}\,dx$, set $u = x^2$. Drag the blue point on the axis from $2$ to $4$ and watch the red strip.`,
        figure: { widget: 'calculus.substitution', params: { fn: 'square', t: 0, rescale: true }, controls: [], readout: true },
        answer: { kind: 'manipulate', goal: { named: 'changed' }, prompt: 'Change the variable completely.' },
        reveal: S`Each strip changes width, and its height rescales so the area stays. That is $du = 2x\,dx$.`
      },
      {
        type: 'check', id: 'log-area',
        title: 'Finish the integral',
        say: S`In terms of u, the function is one over one plus u, and its antiderivative is the natural log of one plus u. Fill in the value, and remember that the ends have moved too.`,
        sayWhy: S`In u, the integral runs from zero to four, so its value is the natural log of five, about one point six one.`,
        body: S`With $u = x^2$, the integrand becomes $\frac{1}{1+u}$. For $u > -1$ an antiderivative is $\ln(1+u)$.`,
        question: S`Complete the value of $\int_0^2 \frac{2x}{1+x^2}\,dx$.`,
        answer: {
          kind: 'slots',
          template: S`$\ln {0} - \ln {1}$`,
          tiles: ['5', '1', '3', '4'],
          solution: ['5', '1'],
          feedback: {
            '0:3': S`$3 = 1 + 2$ uses the old end $x = 2$. In $u$ the upper end is $2^2 = 4$.`,
            '0:4': S`$4$ is the upper end in $u$. The antiderivative is $\ln(1+u)$, so add $1$.`,
            '0:1': 'Upper end minus lower end. The larger number goes first.'
          }
        },
        reveal: S`In $u$ the ends are $0$ and $4$, so the value is $\ln 5 - \ln 1 = \ln 5 \approx 1.61$. The strips kept this total while the axis stretched.`
      },
      {
        type: 'check', id: 'tank',
        title: 'Water through a pipe',
        say: S`Water flows into a tank at three t squared liters per minute, so the flow keeps growing. How many liters enter during the first four minutes?`,
        sayWhy: S`Sixty-four liters. The integral adds up the flow, and liters per minute times minutes gives liters.`,
        body: S`Water enters a tank at $r(t) = 3t^2$ liters per minute, from $t = 0$ to $t = 4$.`,
        question: 'How many liters enter?',
        answer: {
          kind: 'number', accept: [64], tolerance: 0, unit: 'L',
          verify: () => 4 ** 3 - 0 ** 3,
          feedback: {
            48: S`$48$ is the rate at $t = 4$. Add up the rate over time.`,
            192: S`That is the final rate times $4$ minutes. The rate was lower earlier.`
          }
        },
        reveal: S`$\int_0^4 3t^2\,dt = t^3\Big|_0^4 = 64$ L. Liters per minute times minutes gives liters.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Sanity checks',
        say: S`An integral over no width is zero, and if you swap the two ends, its sign flips. Divide an integral by the width of its interval, and you get the average value, in the units of f. Some functions, such as e to the minus x squared, have an antiderivative that no elementary formula can express.`,
        tests: [
          { name: 'Zero width', result: S`$\int_a^a f = 0$.` },
          { name: 'Swapped limits', result: S`$\int_b^a f = -\int_a^b f$.` },
          { name: 'Average value', result: S`$\frac{1}{b-a}\int_a^b f$ has the units of $f$.` },
          { name: 'No elementary formula', result: S`$e^{-x^2}$ has an antiderivative, but no formula in elementary functions.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        say: S`You can read an integral as the limit of signed strips, and you know why the area grows at a rate equal to the height. Before you use the formula, check that the function does not break inside the interval.`,
        points: [
          'Read an integral as a limit of signed strip areas.',
          'Explain why the area function has slope f, and apply the theorem.',
          'Refuse the formula when the integrand breaks on the interval.'
        ]
      }
    ]
  });
})();
