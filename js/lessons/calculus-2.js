/* Card lessons for the module "calculus-2". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('calculus-2', topicId, spec);

  register('integration-fundamentals', {
    objective: S`Read a definite integral as a net change, and compute it with an antiderivative.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'cart',
        title: 'Roll the cart',
        body: S`Drag the end of the shaded area. The upper graph is a cart's velocity over time. Below the axis the cart rolls backward. The lower graph records the signed area so far, which is how far ahead of its start the cart is.`,
        figure: { widget: 'calculus.accumulator', params: { fn: 'line', a: 0, x: 1, ahead: false }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'peak' }, prompt: 'Stop where the cart is farthest ahead of its start.' },
        reveal: S`The lead grows while the velocity is positive. It peaks at $t = 3$, the moment the velocity crosses zero. After that the cart rolls backward.`
      },
      {
        type: 'predict', id: 'back-again',
        title: 'Keep rolling',
        body: S`The velocity keeps falling until $t = 6$, as far below zero as it started above.`,
        question: S`Where is the cart at $t = 6$?`,
        figure: { widget: 'calculus.accumulator', params: { fn: 'line', a: 0, x: 3, ahead: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Back at its start', correct: true, feedback: S`The triangle below the axis matches the one above it, and it counts as negative.` },
            { text: 'Twice as far ahead', feedback: S`That would add the second triangle. It lies below the axis, so the cart is moving backward there.` },
            { text: S`Still where it was at $t = 3$`, feedback: S`The velocity is zero only at the instant $t = 3$. After it the cart moves backward.` }
          ]
        },
        then: { set: { x: 6 }, animate: 'glide' },
        reveal: S`The two triangles each have area $3$. One counts forward and one counts backward, so the net change is $3 - 3 = 0$. The cart still traveled $6$ units in all.`
      },
      {
        type: 'idea', id: 'net-change',
        title: 'Area with a sign',
        body: S`<p>You measured area under a velocity curve, counting regions below the axis as negative. That number is the <strong>definite integral</strong>:</p><p>$$\int_a^b v(t)\,dt$$</p><p>The product $v(t)\,dt$ is a tiny signed distance: velocity times a tiny time. The sign $\int$ adds all of them.</p>`,
        figure: { widget: 'calculus.accumulator', params: { fn: 'line', a: 0, x: 5 }, controls: [] }
      },
      {
        type: 'check', id: 'net-number',
        title: 'Net or total',
        body: S`Another cart has velocity $v(t) = 6 - 2t$ meters per second for $0 \le t \le 5$.`,
        question: S`Find $\int_0^5 v(t)\,dt$ in meters.`,
        answer: {
          kind: 'number', accept: [5], tolerance: 0, unit: 'm',
          verify: () => 6 * 5 - 5 * 5,
          feedback: {
            13: S`That is the total distance, $9$ forward plus $4$ back. The integral subtracts the backward part.`,
            9: S`That stops at $t = 3$. The cart rolls back from $3$ to $5$.`
          }
        },
        hint: S`The graph is a line. It crosses zero at $t = 3$, giving two triangles.`,
        reveal: S`The forward triangle has area $\tfrac12 \cdot 3 \cdot 6 = 9$. The backward one has area $\tfrac12 \cdot 2 \cdot 4 = 4$. The integral is $9 - 4 = 5$ m.`
      },
      {
        type: 'check', id: 'strips',
        title: 'Areas of curves',
        body: S`A curved graph has no triangle formula. Cover it with strips, one rectangle each, and add their areas.`,
        figure: { widget: 'calculus.riemann', params: { fn: 'decay', rule: 'left', n: 4, a: 1, b: 5 }, controls: ['n'] },
        answer: {
          kind: 'manipulate',
          goal: { all: [{ state: 'error', near: 0, tolerance: 0.2 }, { state: 'a', near: 1, tolerance: 0.01 }, { state: 'b', near: 5, tolerance: 0.01 }] },
          solution: { n: 40, a: 1, b: 5 },
          prompt: 'Keep the interval. Add strips until the error is below 0.2.'
        },
        hint: 'Each strip covers a small sliver too much. Narrower strips waste less.',
        reveal: S`The strips close in on the area under $4e^{-x/2}$. The integral is the limit of these sums as the strips become thin. Adding forever is not practical, so we need a shortcut.`
      },
      {
        type: 'discover', id: 'two-graphs',
        title: 'Watch the slope',
        body: S`Now the velocity is a wave. Drag the end and watch how steeply the lower graph climbs, compared with the height of the upper one.`,
        figure: { widget: 'calculus.accumulator', params: { fn: 'wave', a: 0, x: 0.4 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'fastest' }, prompt: 'Stop where the area is growing fastest.' },
        reveal: S`The area grows fastest where the upper graph is tallest. The height of the upper graph is the slope of the lower one. That single fact connects integrals with derivatives.`
      },
      {
        type: 'derive', id: 'why',
        title: 'Why the slope is the height',
        body: S`Let $A(x) = \int_a^x f(t)\,dt$, the area up to $x$, for a continuous $f$.`,
        figure: { widget: 'calculus.accumulator', params: { fn: 'mound', a: 0, x: 2 }, controls: [], readout: false },
        steps: [
          { text: S`Move the end from $x$ to $x + h$. The area gains a thin strip.`, why: S`Both areas start at $a$, so everything before $x$ cancels.` },
          { ask: 'How wide is the strip, and roughly how tall?', tex: S`A(x+h) - A(x) \approx f(x)\,h`, why: S`It has width $h$, and a continuous $f$ barely changes across a narrow strip.` },
          { tex: S`\frac{A(x+h) - A(x)}{h} \approx f(x)`, why: 'Divide by the width.' },
          { ask: S`What happens as $h$ shrinks to zero?`, tex: S`A'(x) = f(x)`, why: S`The strip's height settles on $f(x)$, so the approximation becomes exact.` }
        ]
      },
      {
        type: 'define', id: 'ftc',
        title: 'The fundamental theorem',
        term: 'Fundamental theorem of calculus',
        symbol: S`$\int_a^b f(x)\,dx = F(b) - F(a)$`,
        statement: S`If $F' = f$, then the integral of $f$ from $a$ to $b$ is the change in $F$. Such an $F$ is an antiderivative of $f$.`,
        hypotheses: [S`$f$ is continuous on the whole interval $[a, b]$.`, S`$F'(x) = f(x)$ at every point of $[a, b]$.`]
      },
      {
        type: 'check', id: 'slots',
        title: 'Use the theorem',
        question: S`A velocity is $v(t) = 3t^2$. Fill in the change in position from $t = 1$ to $t = 2$.`,
        answer: {
          kind: 'slots',
          template: S`$\int_1^2 3t^2\,dt = {0} - {1}$`,
          tiles: ['8', '12', '1', '3'],
          solution: ['8', '1'],
          feedback: {
            '0:12': S`$12$ is $3 \cdot 2^2$, the velocity at $t = 2$. Use an antiderivative, $t^3$, instead.`,
            '1:3': S`$3$ is the velocity at $t = 1$. Put $t = 1$ into the antiderivative $t^3$.`,
            '0:1': S`Upper limit first: $F(b) - F(a)$.`,
            '1:8': S`The lower limit goes second.`
          }
        },
        hint: S`Which function has derivative $3t^2$?`,
        reveal: S`$F(t) = t^3$, so the change is $2^3 - 1^3 = 7$.`
      },
      {
        type: 'check', id: 'family',
        title: 'Many antiderivatives',
        question: S`Which functions are antiderivatives of $\cos x$? Pick every one.`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\sin x$`, correct: true, feedback: S`Its derivative is $\cos x$.` },
            { text: S`$\sin x + 7$`, correct: true, feedback: S`The constant has derivative zero, so it changes nothing.` },
            { text: S`$-\sin x$`, feedback: S`Its derivative is $-\cos x$, the wrong sign.` },
            { text: S`$x \cos x$`, feedback: S`Differentiating gives $\cos x - x\sin x$. Multiplying by $x$ does not integrate.` }
          ]
        },
        reveal: S`Antiderivatives of one function differ by a constant on an interval. So we write $\int \cos x\,dx = \sin x + C$. In $F(b) - F(a)$ the constant cancels.`
      },
      {
        type: 'counterexample', id: 'blow-up',
        title: 'A negative area?',
        claim: S`Any antiderivative formula can be plugged in at the two limits.`,
        body: S`Take $f(x) = x^{-2}$ and $F(x) = -x^{-1}$. Plugging in gives $F(1) - F(-1) = -2$. Yet $f$ is positive everywhere it is defined.`,
        question: 'What broke?',
        answer: {
          kind: 'choice',
          options: [
            { text: S`$f$ is not continuous on $[-1, 1]$`, correct: true, feedback: S`At $x = 0$ the function blows up, so the theorem never applied.` },
            { text: S`$F$ is the wrong antiderivative`, feedback: S`Check it: the derivative of $-x^{-1}$ is $x^{-2}$. The formula is right away from zero.` },
            { text: S`A constant $C$ is missing`, feedback: S`A constant cancels in $F(1) - F(-1)$, so it cannot repair the sign.` }
          ]
        },
        reveal: S`The interval contains $x = 0$, where $f$ has no value. From $0.1$ to $1$ the area is already $9$, and it grows without bound as you start closer to $0$. The integral diverges.`,
        drops: S`$f$ must be continuous on the whole interval, including every point between the limits.`
      },
      {
        type: 'limits', id: 'checks',
        title: 'Test an answer',
        tests: [
          { name: 'Equal limits', result: S`$\int_a^a f = 0$. No width, no area.` },
          { name: 'Swapped limits', result: S`$\int_b^a f = -\int_a^b f$, matching $F(a) - F(b)$.` },
          { name: 'Units', result: S`The units of $\int f\,dx$ are the units of $f$ times the units of $x$.` },
          { name: 'Products', result: S`Sums and constant factors pass through. A product does not: $\int_0^1 x \cdot x\,dx = \tfrac13$, while $\left(\int_0^1 x\,dx\right)^2 = \tfrac14$.` }
        ]
      },
      {
        type: 'check', id: 'solar',
        title: 'Energy from power',
        body: S`A solar panel delivers $3 \sin(\pi t / 12)$ kilowatts, $t$ hours after sunrise, until sunset at $t = 12$.`,
        question: 'About how much energy does it deliver in the day?',
        answer: { kind: 'estimate', min: 0, max: 40, step: 1, value: 23, tolerance: 3, unit: 'kWh', verify: () => 72 / Math.PI },
        hint: 'A rectangle of height 3 over 12 hours holds 36. The arch holds about two thirds of it.',
        reveal: S`An antiderivative is $-\tfrac{36}{\pi}\cos(\pi t/12)$. The change from $0$ to $12$ is $\tfrac{72}{\pi} \approx 22.9$ kWh. Kilowatts times hours gave kilowatt-hours.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read a definite integral as signed area and as a net change.',
          S`Explain why the area function has slope $f(x)$.`,
          S`Compute $\int_a^b f$ as $F(b) - F(a)$, after checking that $f$ is continuous.`
        ]
      }
    ]
  });

  register('integration-techniques', {
    objective: S`Change the variable in an integral, move the limits with it, and choose between substitution and partial fractions.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'stretch',
        title: 'Stretch the axis',
        body: S`Drag the blue point to the right and watch the widths and heights of the strips. They fill the area under $\tfrac{2x}{1+x^2}$ from $x = 0$ to $x = 2$. The axis changes from $x$ to the new variable $u = x^2$.`,
        figure: { widget: 'calculus.substitution', params: { fn: 'square', t: 0 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'changed' }, prompt: 'Change the variable all the way.' },
        reveal: S`Strips near $x = 0$ grew narrow and tall, and those further out grew wide and low. Each strip kept its area, so the total never moved. The new curve is $\dfrac{1}{1+u}$, much simpler.`
      },
      {
        type: 'predict', id: 'no-rescale',
        title: 'Keep the old heights',
        body: S`Suppose someone moves both edges of every strip from $x$ to $u = x^2$, but leaves the strip at its old height.`,
        question: 'What happens to the total area?',
        figure: { widget: 'calculus.substitution', params: { fn: 'square', t: 0, rescale: true }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It grows', correct: true, feedback: S`The axis now reaches $4$, and the strips far out got much wider.` },
            { text: 'It stays the same', feedback: S`It stayed the same only because the heights shrank as the widths grew. Without that, the widths win.` },
            { text: 'It shrinks', feedback: S`Together the strips stretch from a width of $2$ to a width of $4$. The tall ones on the outside gain the most.` }
          ]
        },
        then: { set: { rescale: false, t: 1 }, animate: 'glide' },
        reveal: S`The total jumps from $1.61$ to about $3.6$. A change of variable that ignores the heights changes the integral.`
      },
      {
        type: 'idea', id: 'rule',
        title: 'Width times height',
        body: S`<p>Let $u = g(x)$ with $g'(x) > 0$. A strip of width $dx$ becomes a strip of width $du = g'(x)\,dx$. It is $g'(x)$ times as wide, so its height must be divided by $g'(x)$.</p><p>In practice you look for the factor $g'(x)$ already sitting in the integrand, and rename $g'(x)\,dx$ as $du$.</p>`,
        figure: { widget: 'calculus.substitution', params: { fn: 'square', t: 1, rescale: true }, controls: [] }
      },
      {
        type: 'check', id: 'new-limits',
        title: 'Move the limits',
        question: S`Substitute $u = x^2 + 1$. Fill in the new limits.`,
        answer: {
          kind: 'slots',
          template: S`$\int_0^1 2x\,(x^2+1)^3\,dx = \int u^3\,du$, from {0} to {1}`,
          tiles: ['0', '1', '2', '5'],
          solution: ['1', '2'],
          feedback: {
            '0:0': S`$0$ is the old lower limit. Put $x = 0$ into $u = x^2 + 1$.`,
            '1:1': S`$1$ is the old upper limit. Put $x = 1$ into $u = x^2 + 1$.`,
            '1:5': S`That uses $x = 2$. The upper limit of $x$ is $1$.`
          }
        },
        hint: S`Each limit is a value of $x$. Translate it into a value of $u$.`,
        reveal: S`At $x = 0$, $u = 1$. At $x = 1$, $u = 2$. With new limits you never need to return to $x$.`
      },
      {
        type: 'check', id: 'finish',
        title: 'Finish it',
        question: S`Evaluate $\int_1^2 u^3\,du$.`,
        answer: {
          kind: 'number', accept: [3.75], tolerance: 0,
          verify: () => (2 ** 4 - 1 ** 4) / 4,
          feedback: {
            4: S`That is $\tfrac{2^4}{4}$. Subtract the value at the lower limit, $\tfrac14$.`,
            15: S`The antiderivative is $\tfrac{u^4}{4}$. Divide by $4$.`
          }
        },
        reveal: S`$\tfrac{u^4}{4}$ goes from $\tfrac14$ to $4$, a change of $\tfrac{15}{4}$.`
      },
      {
        type: 'discover', id: 'shorter',
        title: 'Shrink the axis',
        body: S`Now $u = \sin x$ in $\int_0^{\pi/2} \sin^2 x \cos x\,dx$. The stretching factor $\cos x$ never exceeds $1$ there. Drag the blue point again and watch the last strips.`,
        figure: { widget: 'calculus.substitution', params: { fn: 'sine', t: 0 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'shorter' }, prompt: S`Carry the change to $u$ all the way.` },
        reveal: S`Near $x = \pi/2$ the factor $\cos x$ is close to $0$, so the last strips became narrow and tall. The limits $0$ and $\pi/2$ became $0$ and $1$. What is left is $\int_0^1 u^2\,du = \tfrac13$.`
      },
      {
        type: 'define', id: 'substitution',
        title: 'Substitution',
        term: 'Substitution rule',
        symbol: S`$\int_a^b f(g(x))\,g'(x)\,dx = \int_{g(a)}^{g(b)} f(u)\,du$`,
        statement: S`Rename $g(x)$ as $u$ and $g'(x)\,dx$ as $du$, and translate both limits into $u$ values.`,
        hypotheses: [S`$g$ has a continuous derivative on $[a, b]$.`, S`$f$ is continuous on every value that $g$ takes there.`]
      },
      {
        type: 'derive', id: 'chain',
        title: 'The chain rule backwards',
        steps: [
          { text: S`Let $F$ be an antiderivative of $f$.`, why: S`A continuous $f$ has one.` },
          { ask: S`What is the derivative of $F(g(x))$?`, tex: S`\frac{d}{dx} F(g(x)) = f(g(x))\,g'(x)`, why: 'The chain rule.' },
          { tex: S`\int_a^b f(g(x))\,g'(x)\,dx = F(g(b)) - F(g(a))`, why: 'The fundamental theorem applied to the left side.' },
          { ask: S`Which integral in $u$ has the same value?`, tex: S`F(g(b)) - F(g(a)) = \int_{g(a)}^{g(b)} f(u)\,du`, why: 'The fundamental theorem again, now in the variable $u$.' }
        ]
      },
      {
        type: 'check', id: 'which-yield', confidence: true,
        title: 'Spot the derivative',
        question: S`Which yield to one substitution, using an inner function you can see? Pick every one.`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\int x\,e^{x^2}\,dx$`, correct: true, feedback: S`Take $u = x^2$. The factor $x\,dx$ is $\tfrac12 du$.` },
            { text: S`$\int \sin^3 x \cos x\,dx$`, correct: true, feedback: S`Take $u = \sin x$, so $du = \cos x\,dx$.` },
            { text: S`$\int e^{x^2}\,dx$`, feedback: S`No factor $x$ is there to build $du$. This one has no elementary antiderivative at all.` },
            { text: S`$\int x\,e^{x}\,dx$`, feedback: S`The inner function of $e^x$ is just $x$, so renaming changes nothing. Integration by parts handles this.` }
          ]
        },
        hint: S`Find an inner function whose derivative also appears as a factor.`,
        reveal: S`Substitution needs the derivative of the inner function, up to a constant factor.`
      },
      {
        type: 'check', id: 'split',
        title: 'Split a fraction',
        body: S`Here the bottom is a product of two different linear factors. Split the fraction into two simple pieces. Each piece integrates to a logarithm.`,
        question: S`Fill in the two coefficients.`,
        answer: {
          kind: 'slots',
          template: S`$\dfrac{ 5 }{(x-2)(x+3)} = {0} \cdot \dfrac{ 1 }{x-2} + {1} \cdot \dfrac{ 1 }{x+3}$`,
          tiles: ['1', '-1', '5', '-5'],
          solution: ['1', '-1'],
          feedback: {
            '0:5': S`Multiply by $x - 2$ and set $x = 2$. You get $\tfrac{5}{2+3} = 1$.`,
            '0:-1': S`At $x = 2$ the other factor is $+5$, so this coefficient is positive.`,
            '1:1': S`At $x = -3$ the other factor is $-5$, so the coefficient is $\tfrac{5}{-5}$.`,
            '1:-5': S`Set $x = -3$ in $\tfrac{5}{x-2}$. The quotient is $-1$.`
          }
        },
        hint: S`Cover the factor $x - 2$ and put $x = 2$ into what remains, $\tfrac{5}{x+3}$. Then cover $x + 3$ and use $x = -3$.`,
        reveal: S`The integral is $\ln|x-2| - \ln|x+3| + C$. Adding the two fractions back gives $\tfrac{(x+3)-(x-2)}{(x-2)(x+3)} = \tfrac{5}{(x-2)(x+3)}$.`
      },
      {
        type: 'counterexample', id: 'divide-by-inner',
        title: 'A tempting shortcut',
        claim: S`To integrate $\cos(x^2)$, integrate the cosine and divide by the inner derivative: $\dfrac{\sin(x^2)}{2x}$.`,
        question: S`What does differentiating $\dfrac{\sin(x^2)}{2x}$ give?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\cos(x^2) - \dfrac{\sin(x^2)}{2x^2}$`, correct: true, feedback: S`The quotient rule leaves a second term, so this is not $\cos(x^2)$.` },
            { text: S`$\cos(x^2)$`, feedback: S`The $2x$ in the bottom also varies. The quotient rule gives a second term.` },
            { text: S`$-\sin(x^2)$`, feedback: S`That is the derivative of $\cos(x^2)$ without its inner factor. Differentiate the quotient.` }
          ]
        },
        reveal: S`$\dfrac{d}{dx}\dfrac{\sin(x^2)}{2x} = \cos(x^2) - \dfrac{\sin(x^2)}{2x^2}$. The extra term does not vanish.`,
        drops: S`Dividing works only when the inner derivative is a constant, as in $\int \cos(5x)\,dx = \tfrac15 \sin(5x) + C$.`
      },
      {
        type: 'check', id: 'order-steps',
        title: 'Run the method',
        question: S`Evaluate $\int_0^2 x\,e^{-x^2/2}\,dx$. Put the steps in order.`,
        answer: {
          kind: 'order',
          items: [
            S`Choose $u = x^2/2$, so that $du = x\,dx$.`,
            S`Translate the limits: $u$ runs from $0$ to $2$.`,
            S`The integral becomes $\int_0^2 e^{-u}\,du$.`,
            S`Evaluate: $1 - e^{-2}$.`
          ],
          feedback: {
            0: 'Name the new variable first. Everything else is written in it.',
            1: 'Find where the new variable starts and ends before you write the new integral.',
            2: 'Write the integral in the new variable, then evaluate it.'
          }
        },
        reveal: S`The upper limit is $2^2/2 = 2$. It matches the old one by coincidence here, so compute it each time.`
      },
      {
        type: 'check', id: 'probability',
        title: 'A chance from an area',
        body: S`A measured distance has probability density $x\,e^{-x^2/2}$ for $x \ge 0$. The chance that it is at most $2$ is the integral you just ordered.`,
        question: 'About what is that probability?',
        answer: { kind: 'estimate', min: 0, max: 1, step: 0.01, value: 0.86, tolerance: 0.05, verify: () => 1 - Math.exp(-2) },
        hint: S`$e^{-2}$ is about one seventh.`,
        reveal: S`$1 - e^{-2} \approx 0.86$. It stays below $1$, as a probability must.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Substitute, and move the limits along with the variable.',
          'Explain the new factor as the stretching of each strip.',
          'Split a simple rational function into fractions that integrate to logarithms.'
        ]
      }
    ]
  });

  register('numerical-integration', {
    objective: S`Choose a numerical rule for an integral, and say how large its error can be.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'better-rule',
        title: 'Same strips, better rule',
        body: S`Four left-hand strips miss the area under $\tfrac18 x^2$, from $1$ to $5$, by $1.42$. Change the rule or add strips.`,
        figure: { widget: 'calculus.riemann', params: { fn: 'climb', rule: 'left', n: 4, a: 1, b: 5 }, controls: ['rule', 'n'] },
        answer: {
          kind: 'manipulate',
          goal: { all: [{ named: 'close' }, { state: 'a', near: 1, tolerance: 0.01 }, { state: 'b', near: 5, tolerance: 0.01 }] },
          solution: { rule: 'mid', n: 8, a: 1, b: 5 },
          prompt: 'Keep the interval and bring the error below 0.02.'
        },
        reveal: S`Midpoint gets there with $6$ strips and trapezoid with $9$. The left rule needs $300$. Here the way a strip reads the curve matters more than how thin it is.`
      },
      {
        type: 'predict', id: 'double',
        title: 'Double the strips',
        body: S`Here is the trapezoid rule on $\int_0^2 e^x\,dx$ with $4$ strips.`,
        question: 'Doubling to 8 strips divides the error by about how much?',
        figure: { widget: 'calculus.numeric-rules', params: { fn: 'exp', rule: 'trap', n: 4 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'About 2', feedback: S`That is the pace of the left and right rules. The trapezoid averages those two, and most of their opposite errors cancels.` },
            { text: 'About 4', correct: true, feedback: S`Half the width, a quarter of the error.` },
            { text: 'About 16', feedback: S`That pace belongs to a rule that bends with the curve. The straight tops used here do not reach it.` }
          ]
        },
        then: { set: { n: 8 }, animate: 'glide' },
        reveal: S`The error falls from $0.133$ to $0.033$. It scales like the width squared, so halving the width divides it by about $4$.`
      },
      {
        type: 'discover', id: 'find-sixteen',
        title: 'Find the fastest rule',
        body: S`Switch between the rules. For each one, read how much the error shrinks when the strips double.`,
        figure: { widget: 'calculus.numeric-rules', params: { fn: 'exp', rule: 'trap', n: 4 }, controls: ['rule'] },
        answer: { kind: 'manipulate', goal: { named: 'sixteen' }, prompt: 'Find a rule whose error falls about 16 times when the strips double.' },
        reveal: S`That is Simpson's rule. It lays a parabola over each pair of strips, so its top bends with the curve.`
      },
      {
        type: 'idea', id: 'orders',
        title: 'Orders of accuracy',
        body: S`<p>With strip width $h$, the errors shrink like this for smooth functions:</p><p>Left and right: like $h$. Midpoint and trapezoid: like $h^2$. <strong>Simpson</strong>, with a parabola on each pair of strips: like $h^4$. Halving $h$ divides $h^4$ by $16$.</p>`,
        figure: { widget: 'calculus.numeric-rules', params: { fn: 'exp', rule: 'mid', n: 8 }, controls: ['rule'] }
      },
      {
        type: 'check', id: 'river',
        title: 'Measure a river',
        body: S`Depths across a $20$ m river, every $5$ m, are $0, 2, 3, 2, 0$ m. Join neighboring points by straight lines.`,
        question: S`What is the cross-section area in $\text{m}^2$?`,
        answer: {
          kind: 'number', accept: [35], tolerance: 0, unit: 'm²',
          verify: () => [0, 2, 3, 2, 0].slice(1).reduce((s, y, i) => s + 5 * (y + [0, 2, 3, 2, 0][i]) / 2, 0),
          feedback: {
            7: S`That is the sum of the depths. Multiply by the strip width of $5$ m.`,
            70: S`Each trapezoid uses the average of its two sides. You doubled the area.`
          }
        },
        hint: S`Four trapezoids, each $5$ m wide.`,
        reveal: S`The areas are $5, 12.5, 12.5, 5$, so the total is $35\ \text{m}^2$. The rule needs only the measurements.`
      },
      {
        type: 'check', id: 'weights',
        title: 'Simpson weights',
        body: S`Four strips of width $h$ have five edges. The curve's heights there are $f_0, f_1, f_2, f_3, f_4$, from left to right. One parabola covers two strips, with area $\tfrac{h}{3}(f_{\text{left}} + 4 f_{\text{mid}} + f_{\text{right}})$.`,
        question: S`Add the two parabolas to get Simpson's estimate $S_4$. Fill in the weights.`,
        answer: {
          kind: 'slots',
          template: S`$S_4 = \tfrac{h}{3}\,\big(f_0 + {0}\,(f_1 + f_3) + {1}\,f_2 + f_4\big)$`,
          tiles: ['4', '2', '1', '3'],
          solution: ['4', '2'],
          feedback: {
            '0:2': S`The odd points are the middles of the parabolas. They carry the larger weight, $4$.`,
            '1:4': S`$f_2$ is the shared end of two parabolas. It counts once from each, so $2$.`,
            '1:1': S`$f_2$ belongs to both parabolas, so it appears twice.`
          }
        },
        reveal: S`The first parabola gives $f_0 + 4f_1 + f_2$, and the second gives $f_2 + 4f_3 + f_4$. The sum counts the shared height $f_2$ twice.`
      },
      {
        type: 'derive', id: 'blend',
        title: 'Mix two rules',
        body: S`Compare the errors of the midpoint and trapezoid rules. For a smooth function and narrow strips, the trapezoid misses about twice as far, on the opposite side.`,
        figure: { widget: 'calculus.numeric-rules', params: { fn: 'exp', rule: 'mid', n: 4 }, controls: ['rule'] },
        steps: [
          { tex: S`I - T \approx -2\,(I - M)`, why: S`$T$ and $M$ are the two estimates and $I$ is the true value.` },
          { ask: S`Solve for $I$.`, tex: S`I \approx \frac{2M + T}{3}`, why: S`Expand: $I - T \approx -2I + 2M$, so $3I \approx 2M + T$.` },
          { text: S`This mix is Simpson's rule on the finer points.`, why: S`The midpoints become the odd points, with weight $4$.` }
        ]
      },
      {
        type: 'define', id: 'bounds',
        title: 'Guaranteed error bounds',
        term: 'Error bounds',
        symbol: S`$|E_T| \le \dfrac{K_2 (b-a)^3}{12 n^2}$`,
        statement: S`This holds for the trapezoid rule with $n$ strips, when $K_2$ bounds the size of $f''$. For Simpson's rule with $n$ even, $|E_S| \le \dfrac{K_4 (b-a)^5}{180 n^4}$, when $K_4$ bounds the size of $f''''$.`,
        hypotheses: [S`$f''$ is continuous on $[a, b]$ with $|f''| \le K_2$.`, S`For Simpson, $f''''$ is continuous with $|f''''| \le K_4$.`]
      },
      {
        type: 'counterexample', id: 'agreement',
        title: 'Two estimates agree',
        claim: 'If two successive estimates agree, the answer is right.',
        body: S`Apply the trapezoid rule to $\cos(2\pi x)$ on $[0, 2]$ with $2$ strips. It reads the curve at $x = 0, 1, 2$.`,
        question: S`What estimate does it give?`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0,
          verify: () => 1 * (Math.cos(0) / 2 + Math.cos(2 * Math.PI) + Math.cos(4 * Math.PI) / 2),
          feedback: { 0: S`That is the true integral. The rule sees only the three samples, all equal to $1$.` }
        },
        reveal: S`All three samples are $1$, so the estimate is $2$. The true integral is $0$. With one strip the rule also gives $2$, so two estimates agree and both are wrong.`,
        drops: S`Agreement is no guarantee. A derivative bound is, because it limits how fast $f$ can wiggle between samples.`
      },
      {
        type: 'discover', id: 'stubborn',
        title: 'A curve that resists',
        body: S`Simpson's rule gains a factor of $16$ on $e^x$. Try the other functions.`,
        figure: { widget: 'calculus.numeric-rules', params: { fn: 'exp', rule: 'simpson', n: 4 }, controls: ['fn'] },
        answer: { kind: 'manipulate', goal: { named: 'stubborn' }, prompt: 'Find a function where doubling gains less than a factor of 4.' },
        reveal: S`For $\sqrt{x}$ every derivative blows up at $0$, so no $K_4$ exists. The hypothesis fails, and each doubling gains only a factor of about $2.8$.`
      },
      {
        type: 'limits', id: 'exact-cases',
        title: 'Where rules are exact',
        tests: [
          { name: 'Straight lines', result: S`Trapezoid and midpoint are exact, since $f'' = 0$.` },
          { name: 'Cubics', result: S`Simpson is exact up to cubics, since $f'''' = 0$.` },
          { name: 'Noisy data', result: 'A higher order rule does not remove measurement error.' }
        ]
      },
      {
        type: 'check', id: 'car',
        title: 'Distance from a log',
        body: S`A car's speed at $t = 0, 2, 4, 6, 8$ s is $0, 9, 16, 21, 24$ m/s.`,
        question: 'Estimate the distance with Simpson, in meters.',
        answer: { kind: 'estimate', min: 0, max: 200, step: 1, value: 117, tolerance: 5, unit: 'm', verify: () => (2 / 3) * (0 + 4 * 9 + 2 * 16 + 4 * 21 + 24) },
        hint: S`The weights are $1, 4, 2, 4, 1$ and the factor is $\tfrac{2}{3}$.`,
        reveal: S`$\tfrac23 (0 + 36 + 32 + 84 + 24) = \tfrac{352}{3} \approx 117$ m. All five readings lie on one parabola, and Simpson is exact for that parabola.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Apply trapezoid and Simpson rules to a formula or a table of data.',
          S`Predict how the error shrinks when you halve the width.`,
          'Use a derivative bound to guarantee accuracy, and check that the derivative exists.'
        ]
      }
    ]
  });

  register('improper-integrals', {
    objective: S`Define an integral over an endless interval or past a blow-up, and decide whether it converges.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'endless',
        title: 'Area without end',
        body: S`Drag the point on the lower graph. It pushes the right edge $b$ of the region under $1/x^2$ outward. The region starts at $x = 1$ and has no end. The lower graph records the area so far.`,
        figure: { widget: 'calculus.improper-tail', params: { p: 2, k: 0.5 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'tiny-tail' }, solution: { k: 2.1 }, prompt: 'Collect all but 0.01 of the whole area.' },
        reveal: S`An edge a little beyond $100$ is enough. The area from $1$ to $b$ is $1 - \tfrac1b$, which never passes $1$. An endless region can hold a finite area.`
      },
      {
        type: 'predict', id: 'slower',
        title: 'Slow the fall',
        body: S`The whole area under $1/x^2$ from $1$ on is $1$. The curve $1/x^{1.5}$ falls more slowly.`,
        question: 'What happens to the whole area?',
        figure: { widget: 'calculus.improper-tail', params: { p: 2, k: 2 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It grows and stays finite', correct: true, feedback: S`The new curve lies higher, and it still falls fast enough for the total to settle.` },
            { text: 'It becomes infinite', feedback: S`The new curve lies higher, so there is more area. It still falls fast enough for the total to settle.` },
            { text: 'It stays at 1', feedback: S`Beyond $x = 1$ the new curve lies above the old one, so it covers more area.` }
          ]
        },
        then: { set: { p: 1.5 }, animate: 'glide' },
        reveal: S`The whole area is now $2$. A slower fall leaves more area in the tail.`
      },
      {
        type: 'idea', id: 'limit',
        title: 'Area as a limit',
        body: S`<p>No rectangle reaches infinity. So you cut the region at $t$, compute an ordinary integral, and then let $t$ grow:</p><p>$$\int_1^\infty f(x)\,dx = \lim_{t \to \infty} \int_1^t f(x)\,dx$$</p><p>If the limit is a number, the integral <strong>converges</strong>. Otherwise it <strong>diverges</strong>.</p>`
      },
      {
        type: 'check', id: 'quartic',
        title: 'Take the limit',
        question: S`Find $\int_1^\infty x^{-4}\,dx$. Give a fraction or 3 decimals.`,
        answer: {
          kind: 'number', accept: [0.333333], tolerance: 0.001,
          verify: () => 1 / 3,
          feedback: {
            '-1/3': S`The integrand is positive, so the area is positive. Subtract the lower value from the upper.`,
            1: S`The antiderivative is $-\tfrac{x^{-3}}{3}$. Keep the $\tfrac13$.`
          }
        },
        hint: S`Integrate from $1$ to $t$, then let $t$ grow.`,
        reveal: S`$\int_1^t x^{-4}\,dx = \tfrac13 - \tfrac{1}{3t^3}$, which tends to $\tfrac13$.`
      },
      {
        type: 'discover', id: 'border',
        title: 'The borderline',
        body: S`The upper curve is $1/x^p$, and the slider sets the power $p$. The solid blocks on the lower graph show how much area each further factor of ten adds.`,
        figure: { widget: 'calculus.improper-tail', params: { p: 1.5, k: 2 }, controls: ['p'] },
        answer: { kind: 'manipulate', goal: { named: 'even' }, prompt: S`Find the $p$ where every factor of ten adds the same area.` },
        reveal: S`At $p = 1$ each factor of ten adds $\ln 10 \approx 2.30$. There are endlessly many factors of ten, so $\int_1^\infty \tfrac{dx}{x}$ diverges, although $\tfrac1x \to 0$.`
      },
      {
        type: 'derive', id: 'p-test',
        title: 'The p-test',
        body: S`Take $p \neq 1$.`,
        steps: [
          { tex: S`\int_1^t x^{-p}\,dx = \frac{t^{1-p} - 1}{1 - p}`, why: 'The power rule.' },
          { ask: S`When does $t^{1-p}$ tend to $0$?`, tex: S`p > 1`, why: S`A negative power of a growing number shrinks to zero.` },
          { tex: S`\int_1^\infty x^{-p}\,dx = \frac{1}{p-1}\quad (p > 1)`, why: S`The $t^{1-p}$ term is gone.` },
          { ask: S`And when $p < 1$?`, text: S`The power $t^{1-p}$ grows without bound, so the integral diverges.`, why: S`The case $p = 1$ gives $\ln t$, which grows without bound too.` }
        ]
      },
      {
        type: 'discover', id: 'spike',
        title: 'Turn to the spike',
        body: S`The region now runs from $x = 1$ in toward $0$, where $1/x^p$ shoots up. On the lower graph, each mark to the right brings the edge ten times closer to $0$.`,
        figure: { widget: 'calculus.improper-tail', params: { p: 1.5, k: 2, end: 'zero' }, controls: ['p'] },
        answer: { kind: 'manipulate', goal: { state: 'total', near: 2, tolerance: 0.02 }, solution: { p: 0.5 }, prompt: S`Choose $p$ so that the whole area from $0$ to $1$ is $2$.` },
        reveal: S`At $p = \tfrac12$ the area from $\varepsilon$ to $1$ is $2 - 2\sqrt{\varepsilon}$, which tends to $2$. A spike at $0$ has finite area when $p < 1$, the opposite of the tail.`
      },
      {
        type: 'define', id: 'convergence',
        title: 'Converging improper integrals',
        term: 'Improper integral',
        statement: S`Replace each trouble spot, an infinite end or a blow-up, by a moving limit. The integral converges only if every piece has a finite limit on its own.`,
        hypotheses: [S`$f$ is continuous away from the trouble spots.`, 'Each trouble spot gets its own separate limit.', 'Every one of those limits is finite.']
      },
      {
        type: 'check', id: 'spikes', confidence: true,
        title: 'Spikes and tails',
        question: 'Which of these converge? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\int_0^1 x^{-1/2}\,dx$`, correct: true, feedback: S`This is the spike you tuned. A spike needs $p < 1$, and here $p = \tfrac12$.` },
            { text: S`$\int_1^\infty x^{-1.01}\,dx$`, correct: true, feedback: S`$p$ is above $1$, so the total is $\tfrac{1}{0.01} = 100$.` },
            { text: S`$\int_1^\infty x^{-1/2}\,dx$`, feedback: S`A tail needs $p > 1$. Here $2\sqrt{t}$ grows forever.` },
            { text: S`$\int_0^1 x^{-2}\,dx$`, feedback: S`A spike needs $p < 1$. Here the area from $\varepsilon$ is $\tfrac1\varepsilon - 1$, which grows without bound.` }
          ]
        },
        hint: 'A spike at zero and a tail at infinity use opposite conditions.',
        reveal: S`At infinity, $x^{-p}$ converges for $p > 1$. At zero it converges for $p < 1$.`
      },
      {
        type: 'counterexample', id: 'symmetric',
        title: 'Cancel to zero?',
        claim: S`$\int_{-\infty}^{\infty} x\,dx = 0$, because the two sides cancel.`,
        body: S`Cut off at $-t$ and $2t$ instead of $-t$ and $t$.`,
        question: S`What is $\int_{-t}^{2t} x\,dx$ when $t = 2$?`,
        answer: {
          kind: 'number', accept: [6], tolerance: 0,
          verify: () => (4 ** 2 - (-2) ** 2) / 2,
          feedback: { 0: S`Symmetric cuts give $0$. These cuts are $-2$ and $4$.` }
        },
        reveal: S`It is $\tfrac{3}{2}t^2$, which grows without bound. The "value" depends on how you cut, so there is no value.`,
        drops: 'Each infinite end needs its own limit. The integral diverges.'
      },
      {
        type: 'check', id: 'compare',
        title: 'Compare without integrating',
        body: S`$e^{-x^2}$ has no elementary antiderivative.`,
        question: S`Show that $\int_1^\infty e^{-x^2}\,dx$ converges. Order the steps.`,
        answer: {
          kind: 'order',
          items: [
            S`For $x \ge 1$, $x^2 \ge x$.`,
            S`So $0 < e^{-x^2} \le e^{-x}$.`,
            S`$\int_1^\infty e^{-x}\,dx = e^{-1}$ is finite.`,
            S`So the smaller integral converges too.`
          ],
          feedback: {
            0: 'Start with an inequality between the exponents.',
            1: 'Turn it into an inequality between the functions.',
            2: 'Show the bigger function has a finite integral first.'
          }
        },
        reveal: S`A continuous positive function that stays below one with finite area has finite area too. The value here is below $e^{-1} \approx 0.37$.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Edge checks',
        tests: [
          { name: 'Vanishing is not enough', result: S`$f \to 0$ does not guarantee convergence. $1/x$ is the standard case.` },
          { name: 'Interior blow-up', result: S`$\int_{-1}^1 x^{-2}\,dx$ must split at $0$, and both halves diverge.` },
          { name: 'Comparison direction', result: 'Being below a divergent integral proves nothing.' }
        ]
      },
      {
        type: 'check', id: 'leak',
        title: 'Total leak',
        body: S`A tank leaks at $6e^{-t/4}$ liters per hour, forever.`,
        question: 'About how many liters leak out in total?',
        answer: { kind: 'estimate', min: 0, max: 60, step: 1, value: 24, tolerance: 3, unit: 'L', verify: () => 6 * 4 },
        hint: S`Integrate from $0$ to $t$, then let $t$ grow.`,
        reveal: S`$\int_0^t 6e^{-s/4}\,ds = 24\,(1 - e^{-t/4}) \to 24$ liters. A leak that never stops can still be finite.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Write an improper integral as a limit of ordinary integrals.',
          S`Apply the p-test at infinity and at zero.`,
          'Prove convergence by comparing with a function you can integrate.'
        ]
      }
    ]
  });

  register('taylor-series', {
    objective: S`Build a polynomial that matches a function at a point, and bound how far it can stray.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'reach',
        title: 'Stretch the fit',
        say: S`The curve marked P is a polynomial, and everything in it comes from sine x at the single point zero. Raise the degree until the two curves agree, to within zero point one, all the way out to pi.`,
        sayWhy: S`Degree seven is enough. Each new odd power stretches the match farther out from the center.`,
        body: S`Raise the degree and watch the curve marked $P$ follow the wave. It is a polynomial built from $\sin x$ at the single point $0$. The teal bar on the axis shows how far the two curves agree to within $0.1$.`,
        figure: { widget: 'calculus.taylor', params: { fn: 'sine', n: 1, a: 0, showRadius: false }, controls: ['n'] },
        answer: { kind: 'manipulate', goal: { named: 'reach-pi' }, prompt: S`Raise the degree until the curves agree out to $x = \pi$, about $3.14$.` },
        reveal: S`Degree $7$ is enough. Each new odd power extends the match, although all the information came from the single point $x = 0$.`
      },
      {
        type: 'idea', id: 'match',
        title: 'Match the derivatives',
        say: S`A Taylor polynomial copies a function at one point. It takes the same value and slope there, and then matches higher derivatives up to the degree you choose.`,
        body: S`<p>A Taylor polynomial copies the function at one point. It has the same value there, the same slope, the same bending, and so on up to the degree you choose.</p><p>Each extra derivative you match removes one more kind of mismatch.</p>`,
        figure: { widget: 'calculus.taylor', params: { fn: 'exp', n: 2, a: 0, showRadius: false }, controls: ['n'] }
      },
      {
        type: 'check', id: 'fill-quadratic',
        title: 'Build a quadratic',
        say: S`Try building one for a function that you know only at zero. Its value there is five, its first derivative is negative two, and its second derivative is six. Which numbers make a quadratic match all three?`,
        sayWhy: S`Five, negative two, and three. Differentiating x squared twice brings down a factor of two, so the six has to be divided by two.`,
        body: S`A function has $f(0) = 5$, $f'(0) = -2$, and $f''(0) = 6$.`,
        question: 'Fill in the quadratic that matches all three.',
        answer: {
          kind: 'slots',
          template: S`$p(x) = {0} + ({1})\,x + {2}\,x^2$`,
          tiles: ['5', '-2', '3', '6'],
          solution: ['5', '-2', '3'],
          feedback: {
            '2:6': S`$p''(x) = 2c_2$. To get $p''(0) = 6$, you need $c_2 = 3$.`,
            '1:3': S`The linear coefficient must give $p'(0) = -2$.`,
            '0:-2': S`The constant term is the value at $0$.`
          }
        },
        reveal: S`$p'(0) = -2$ and $p''(0) = 2 \cdot 3 = 6$. The second derivative brings down a factor $2$, so you divide it out.`
      },
      {
        type: 'derive', id: 'factorial',
        title: 'Where the factorial comes from',
        say: S`To match a derivative of any order, you need a formula for each coefficient. On the screen, a raised k in brackets means that you differentiate k times.`,
        body: S`Write $p^{(k)}$ for the $k$-th derivative of $p$: differentiate $k$ times. So $p^{(2)}$ is $p''$.`,
        steps: [
          { say: S`Start with a general polynomial and treat its coefficients as unknowns.`, text: S`Write $p(x) = c_0 + c_1 x + c_2 x^2 + c_3 x^3 + \cdots$`, why: 'The unknowns are the coefficients.' },
          { say: S`Differentiate x to the k exactly k times. The factors k, then k minus one, and on down to one come out in turn, which gives k factorial.`, ask: S`Differentiate $x^k$ exactly $k$ times.`, tex: S`\frac{d^k}{dx^k} x^k = k!`, why: S`The factors $k, k-1, \ldots, 1$ come down one at a time.` },
          { say: S`Do the same to the whole polynomial, and then set x to zero. The lower powers have vanished and the higher ones are zero there, so only coefficient number k survives, times k factorial.`, tex: S`p^{(k)}(0) = k!\,c_k`, why: 'Lower powers vanish after differentiating, and higher powers vanish at 0.' },
          { say: S`Require the polynomial and the function to have the same k-th derivative at zero. Solving gives the coefficient, which is that derivative of f divided by k factorial.`, ask: S`Require $p^{(k)}(0) = f^{(k)}(0)$.`, tex: S`c_k = \frac{f^{(k)}(0)}{k!}`, why: 'Solve for the coefficient.' }
        ]
      },
      {
        type: 'define', id: 'polynomial',
        title: 'Taylor polynomial',
        say: S`This is the Taylor polynomial of degree n, and the point a where the matching happens is called its center. The function needs derivatives up to order n there. With the center at zero, it is also called a Maclaurin polynomial.`,
        term: 'Taylor polynomial',
        symbol: S`$P_n(x) = \sum_{k=0}^{n} \dfrac{f^{(k)}(a)}{k!}(x-a)^k$`,
        statement: S`$P_n$ matches $f$ and its first $n$ derivatives at the center $a$. With $a = 0$ it is called a Maclaurin polynomial.`,
        hypotheses: [S`$f$ has derivatives up to order $n$ at $a$.`]
      },
      {
        type: 'check', id: 'cosine',
        title: 'Cosine by hand',
        say: S`Use it on cosine. Build the polynomial of degree four at zero, and estimate the cosine of zero point five, to four decimals.`,
        sayWhy: S`The estimate is zero point eight seven seven six. You take one, subtract zero point one two five, and add back about zero point zero zero two six. The true cosine agrees to about four places.`,
        question: S`Use $P_4$ for $\cos x$ at $0$ to estimate $\cos 0.5$, to 4 decimals.`,
        answer: {
          kind: 'number', accept: [0.8776], tolerance: 0.0001,
          verify: () => 1 - 0.5 ** 2 / 2 + 0.5 ** 4 / 24,
          feedback: {
            0.875: S`That stops at $x^2$. Add $x^4/4!$.`,
            0.8906: S`The $x^4$ term is divided by $4! = 24$, not by $4$.`
          }
        },
        hint: S`$P_4(x) = 1 - \tfrac{x^2}{2} + \tfrac{x^4}{24}$.`,
        reveal: S`$1 - 0.125 + 0.002604 \\approx 0.8776$. The true value is $0.87758$.`
      },
      {
        type: 'predict', id: 'new-center',
        title: 'Move the center',
        say: S`You are looking at the quadratic for e to the x, built at zero. Suppose you rebuild it with its center at negative two. Where will the new one be accurate?`,
        sayWhy: S`Near the new center, because every coefficient is now read off at negative two.`,
        body: S`Here is the quadratic for $e^x$ built at $0$. Now build it at $x = -2$ instead.`,
        question: 'Where will the new quadratic be accurate?',
        figure: { widget: 'calculus.taylor', params: { fn: 'exp', n: 2, a: 0 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Near the new center', correct: true, feedback: S`A Taylor polynomial is tuned to its center. The match moves with it.` },
            { text: 'Still near zero', feedback: S`Nothing about $0$ is in the new coefficients. Every one is taken at $-2$.` },
            { text: 'Equally well everywhere', feedback: S`A polynomial cannot follow $e^x$ everywhere. It leaves the curve away from its center.` }
          ]
        },
        then: { set: { a: -2 }, animate: 'glide' },
        reveal: S`The coefficients use $f^{(k)}(-2) = e^{-2}$, so the polynomial hugs the curve near $-2$.`
      },
      {
        type: 'define', id: 'remainder',
        title: 'How far off',
        say: S`To limit how far off such an estimate can be, let M be a ceiling on the size of derivative number n plus one, between a and x. Raise the distance from a to x to the power n plus one, and divide by the factorial of n plus one. The error is at most M times that. This needs f to have n plus one derivatives on an interval that holds both points.`,
        term: 'Lagrange remainder bound',
        symbol: S`$|f(x) - P_n(x)| \le \dfrac{M\,|x-a|^{n+1}}{(n+1)!}$`,
        statement: S`$M$ bounds the size of the next derivative $f^{(n+1)}$ between $a$ and $x$. The bound turns a polynomial into an estimate with a guarantee.`,
        hypotheses: [S`$f$ has $n+1$ derivatives on an interval that contains $a$ and $x$.`, S`$|f^{(n+1)}(t)| \le M$ for every $t$ between $a$ and $x$.`]
      },
      {
        type: 'check', id: 'use-bound',
        title: 'Put the bound to work',
        say: S`Take the square root of one plus x, replaced near zero by its tangent line, one plus x over two. For x at zero or above, the second derivative is at most one quarter in size. At x equal to zero point two the line gives one point one. How large can its error be, according to the bound?`,
        sayWhy: S`At most zero point zero zero five. The degree is one, so you take one quarter times zero point two squared, over two factorial. The actual error is about zero point zero zero four six, safely inside.`,
        body: S`Near $0$, $\sqrt{1+x} \approx P_1(x) = 1 + \tfrac{x}{2}$. For $x \ge 0$ the second derivative of $\sqrt{1+x}$ is at most $\tfrac14$ in size.`,
        question: S`How large can the error of $P_1(0.2) = 1.1$ be, according to the bound?`,
        answer: {
          kind: 'number', accept: [0.005], tolerance: 0,
          verify: () => 0.25 * 0.2 ** 2 / 2,
          feedback: {
            0.01: S`Divide by $(n+1)! = 2! = 2$ as well.`,
            0.02: S`That takes $M = 1$. The second derivative is at most $\tfrac14$.`,
            0.025: S`With $n = 1$ the distance is squared: $0.2^2 = 0.04$.`
          }
        },
        hint: S`Here $n = 1$, $M = \tfrac14$, and $|x - a| = 0.2$.`,
        reveal: S`$\tfrac14 \cdot \tfrac{0.2^2}{2} = 0.005$, so $\sqrt{1.2}$ lies within $0.005$ of $1.1$. The true error is about $0.0046$.`
      },
      {
        type: 'check', id: 'small-angle',
        title: 'The small angle',
        say: S`Physicists often replace sine theta by theta itself, which is the tangent line at zero. At an angle of zero point five radians, the line already sits a little above the wave. By what percent does theta overshoot sine theta?`,
        sayWhy: S`About four point three percent. The line leaves out the cubic term first, and that is about zero point zero two. Compare it with a sine of about zero point four seven nine.`,
        body: S`Physicists often replace $\sin\theta$ by $\theta$, the tangent line at $0$. Take $\theta = 0.5$ radians.`,
        figure: { widget: 'calculus.taylor', params: { fn: 'sine', n: 1, a: 0 }, controls: [], readout: false },
        question: S`By what percent does $\theta$ overshoot $\sin\theta$?`,
        answer: { kind: 'estimate', min: 0, max: 10, step: 0.1, value: 4.3, tolerance: 0.8, unit: '%', verify: () => 100 * (0.5 - Math.sin(0.5)) / Math.sin(0.5) },
        hint: S`The next term is $-\theta^3/6$. Compare it with $\sin\theta$.`,
        reveal: S`The first omitted term is $\tfrac{0.125}{6} \approx 0.0208$. Divided by $\sin 0.5 \approx 0.479$, that is about $4.3\%$.`
      },
      {
        type: 'counterexample', id: 'flat',
        title: 'A flat point',
        say: S`A Taylor series is a Taylor polynomial that never stops, and you might expect it to equal any function that has every derivative. Consider e to the negative one over x squared, set to zero at the origin, where every derivative turns out to be zero. What does its series at zero give at x equals one?`,
        sayWhy: S`It gives zero, although the function there is about zero point three seven. The series converges everywhere, but to the wrong function. It equals f only where the remainder shrinks to zero.`,
        claim: 'A function with every derivative is equal to its Taylor series near the center.',
        body: S`A <strong>Taylor series</strong> is a Taylor polynomial that never stops: it has a term for every power. Let $f(x) = e^{-1/x^2}$ with $f(0) = 0$. All its derivatives at $0$ are $0$.`,
        question: S`What does its series at $0$ give at $x = 1$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$0$, which differs from $f(1)$`, correct: true, feedback: S`Every coefficient is zero, while $f(1) = e^{-1} \approx 0.37$.` },
            { text: S`$e^{-1}$`, feedback: S`Every coefficient is $0$, so the series adds only zeros.` },
            { text: 'The series does not exist', feedback: S`All derivatives exist and equal $0$. The series is $0 + 0x + 0x^2 + \cdots$`, say: S`The series does exist. All the derivatives are zero, so every term is zero.` }
          ]
        },
        reveal: S`The series converges everywhere, to the wrong function. Only the remainder shrinking to zero makes the series equal $f$.`,
        drops: 'Smoothness alone is not enough. The remainder must go to zero.'
      },
      {
        type: 'limits', id: 'edges',
        title: 'Sanity checks',
        say: S`At the center the polynomial equals the function, so the error there is zero. A polynomial of degree at most n comes back exactly, and an odd function such as sine keeps only odd powers at zero.`,
        tests: [
          { name: 'At the center', result: S`$P_n(a) = f(a)$, so the error there is zero.` },
          { name: 'Polynomials', result: S`If $f$ has degree at most $n$, then $P_n = f$.` },
          { name: 'Parity', result: S`An odd function such as $\sin x$ keeps only odd powers at $0$.` }
        ]
      },
      {
        type: 'check', id: 'relativity',
        title: 'Recover an old formula',
        say: S`In relativity, a mass m moving at speed v has kinetic energy m c squared times gamma minus one. The factor gamma depends on v compared with the speed of light. Put the steps in order to find what this becomes at slow speeds.`,
        sayWhy: S`The first term left is one half m v squared, the kinetic energy of ordinary mechanics. The next one stays tiny until v gets close to the speed of light.`,
        body: S`An object of mass $m$ moves at speed $v$, and $c$ is the speed of light. Relativity gives its kinetic energy as $mc^2(\gamma - 1)$, with $\gamma = (1 - v^2/c^2)^{-1/2}$.`,
        question: 'Put the steps in order to find it for slow speeds.',
        answer: {
          kind: 'order',
          items: [
            S`Set $x = v^2/c^2$, small for slow speeds.`,
            S`Expand $(1-x)^{-1/2} = 1 + \tfrac12 x + \tfrac38 x^2 + \cdots$`,
            S`Subtract $1$ and multiply by $mc^2$.`,
            S`Keep the first term: $\tfrac12 m v^2$.`
          ],
          feedback: {
            0: 'Name the small quantity first. It is what you expand in.',
            1: 'Expand before you subtract.',
            2: 'Restore the energy factor before you drop terms.'
          }
        },
        reveal: S`The familiar $\tfrac12 mv^2$ is the first Taylor term. The next term, $\tfrac38 mv^4/c^2$, is tiny until $v$ nears $c$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        say: S`You can build a Taylor polynomial by matching derivatives at a center, and bound its error with the next derivative. You can also explain why a smooth function may still differ from its series.`,
        points: [
          'Build a Taylor polynomial by matching derivatives at a center.',
          'Bound the error with the next derivative.',
          'Say why a smooth function can still differ from its series.'
        ]
      }
    ]
  });
})();
