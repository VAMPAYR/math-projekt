/* Card lessons for the module "calculus2". Format: docs/widget-sdk.md section 5. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const S = String.raw;
  const register = (topicId, spec) => window.LessonLibrary.register('calculus2', topicId, spec);

  register('integration-by-parts', {
    objective: S`Use integration by parts, choose which factor to differentiate, and check the answer by differentiating.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'two-parts',
        title: 'Cut a rectangle',
        body: S`Drag the point on the curve $u = \ln x$. It is the corner of a rectangle of width $v = x$ and height $u$. The curve cuts that rectangle into two colored parts.`,
        figure: { widget: 'calculus.parts-rectangle', params: { fn: 'log', share: 0.45 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'halves' }, prompt: 'Drag the point until the two parts have equal area.' },
        reveal: S`Wherever you put the point, the two parts fill the rectangle. So if you know one part, subtraction gives the other.`
      },
      {
        type: 'idea', id: 'rectangle',
        title: 'One rectangle',
        body: S`<p>The part under the curve is $\int u\,dv$: height times small widths. The part to the left is $\int v\,du$: width times small heights.</p><p>Together they make the rectangle:</p><p>$$\int u\,dv = uv - \int v\,du$$</p><p>Both integrals start where the curve starts, at $x = 1$. There $u = 0$, so $uv$ is the whole rectangle.</p>`,
        figure: { widget: 'calculus.parts-rectangle', params: { fn: 'log', share: 0.6 }, controls: [] }
      },
      {
        type: 'check', id: 'log-area',
        title: 'Area under a logarithm',
        body: S`Take $x = e$. The rectangle is $e$ wide and $\ln e = 1$ high. Its red part is $\int v\,du = \int_1^e x \cdot \tfrac{dx}{x}$.`,
        figure: { widget: 'calculus.parts-rectangle', params: { fn: 'log', share: 0.41, amounts: false }, controls: [], readout: false, locked: true },
        question: S`Find the blue part, $\int_1^e \ln x\,dx$.`,
        answer: {
          kind: 'number', accept: [1], tolerance: 0,
          verify: () => Math.E * Math.log(Math.E) - (Math.E - 1),
          feedback: {
            '2.718': S`That is the whole rectangle. Take away the red part.`,
            '2.72': S`That is the whole rectangle. Take away the red part.`,
            '1.718': S`That is the red part, $\int v\,du = e - 1$. Subtract it from the rectangle.`,
            '1.72': S`That is the red part, $\int v\,du = e - 1$. Subtract it from the rectangle.`
          }
        },
        hint: S`The red part is $\int_1^e 1\,dx$.`,
        reveal: S`The rectangle has area $e$ and the red part has area $e - 1$. The difference is $1$.`
      },
      {
        type: 'define', id: 'formula',
        title: 'Integration by parts',
        term: 'Integration by parts',
        symbol: S`$\int_a^b u\,v'\,dx = \big[uv\big]_a^b - \int_a^b u'\,v\,dx$`,
        statement: S`Split the integrand into a factor $u$ to differentiate and a factor $v'$ to integrate. The new integral holds $u'v$.`,
        hypotheses: [S`$u$ and $v$ have continuous derivatives on $[a, b]$.`, S`$v$ is any one antiderivative of $v'$.`]
      },
      {
        type: 'derive', id: 'product',
        title: 'From the product rule',
        steps: [
          { ask: S`What is the derivative of $uv$?`, tex: S`(uv)' = u'v + uv'`, why: 'The product rule.' },
          { tex: S`uv = \int u'v\,dx + \int uv'\,dx`, why: 'Integrate both sides. The constant can wait.' },
          { ask: 'Which integral did we want?', tex: S`\int uv'\,dx = uv - \int u'v\,dx`, why: S`Solve for it. We have traded one integral for another.` }
        ]
      },
      {
        type: 'check', id: 'slots',
        title: 'Choose and fill',
        question: S`Take $u = x$ and $dv = \cos 3x\,dx$. Fill in the formula.`,
        answer: {
          kind: 'slots',
          template: S`$\int x\cos 3x\,dx = {0} - \int {1}\,dx$`,
          tiles: ['\\tfrac{x}{3}\\sin 3x', '\\tfrac{1}{3}\\sin 3x', 'x\\sin 3x', '\\sin 3x'],
          solution: ['\\tfrac{x}{3}\\sin 3x', '\\tfrac{1}{3}\\sin 3x'],
          feedback: {
            '0:x\\sin 3x': S`$v$ is an antiderivative of $\cos 3x$. It needs the factor $\tfrac13$.`,
            '1:\\sin 3x': S`The new integrand is $v\,du = \tfrac13\sin 3x\,dx$. Keep the $\tfrac13$.`,
            '0:\\tfrac{1}{3}\\sin 3x': S`That is $v$ alone. The first term is $uv$.`
          }
        },
        hint: S`Find $v$ first. Then write $uv$ and $v\,du$.`,
        reveal: S`$v = \tfrac13 \sin 3x$, so the integral is $\tfrac{x}{3}\sin 3x + \tfrac19\cos 3x + C$. Differentiate it: the $\sin 3x$ terms cancel and $x\cos 3x$ remains.`
      },
      {
        type: 'predict', id: 'wrong-way',
        title: 'Swap the roles',
        body: S`For $\int x e^x\,dx$, a student takes $u = e^x$ and $dv = x\,dx$.`,
        question: 'What happens to the new integral?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'It gets harder', correct: true, feedback: S`$v = x^2/2$, so the new integrand is $\tfrac{x^2}{2}e^x$. The power went up.` },
            { text: 'It gets simpler', feedback: S`Integrating $x$ raises the power to $x^2/2$, so the new integral holds $x^2 e^x$.` },
            { text: 'The formula fails', feedback: S`The identity still holds. It just leads to a harder integral.` }
          ]
        },
        reveal: S`Choose $u$ to become simpler when differentiated, and $v'$ to be easy to integrate. Here $u = x$ gives $u' = 1$.`
      },
      {
        type: 'check', id: 'order',
        title: 'Log times power',
        question: S`Find $\int x^3 \ln x\,dx$ for $x > 0$. Put the steps in order.`,
        answer: {
          kind: 'order',
          items: [
            S`Take $u = \ln x$ and $dv = x^3\,dx$.`,
            S`Then $du = dx/x$ and $v = x^4/4$.`,
            S`The integral equals $\tfrac{x^4}{4}\ln x - \int \tfrac{x^3}{4}\,dx$.`,
            S`So it equals $\tfrac{x^4}{4}\ln x - \tfrac{x^4}{16} + C$.`
          ],
          feedback: {
            0: S`Decide which factor to differentiate. A logarithm becomes a power, so it is $u$.`,
            1: S`Work out $du$ and $v$ before you fill the formula.`,
            2: S`Assemble $uv - \int v\,du$ before you finish.`
          }
        },
        reveal: S`Differentiating the answer gives $x^3\ln x + \tfrac{x^3}{4} - \tfrac{x^3}{4} = x^3\ln x$.`
      },
      {
        type: 'discover', id: 'quarter-turn',
        title: 'A product with cosine',
        body: S`Now $u = x$ and $v = \sin x$. The two parts are $\int x\cos x\,dx$ and $\int \sin x\,dx$.`,
        figure: { widget: 'calculus.parts-rectangle', params: { fn: 'trig', share: 0.5 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'quarter' }, prompt: S`Drag the point along the curve until $x$ reaches $\pi/2$, about $1.57$.` },
        reveal: S`At $x = \pi/2$ the rectangle has area $\tfrac{\pi}{2} \cdot 1$. The part $\int_0^{\pi/2} \sin x\,dx$ is $1$, so what remains is $\tfrac{\pi}{2} - 1$.`
      },
      {
        type: 'check', id: 'loop',
        title: 'Find the slip',
        body: S`With $u = 1/x$ and $v = x$: $\int \tfrac{dx}{x} = \tfrac1x \cdot x + \int x \cdot \tfrac{1}{x^2}\,dx = 1 + \int \tfrac{dx}{x}$. So $0 = 1$.`,
        question: 'Where is the error?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'The two sides may differ by a constant', correct: true, feedback: S`An indefinite integral is a family. The families are equal, and the $1$ joins the constant.` },
            { text: S`The choice $u = 1/x$ is not allowed`, feedback: S`It is allowed for $x > 0$: both $u$ and $v$ have continuous derivatives there.` },
            { text: 'The sign in the formula is wrong', feedback: S`$du = -dx/x^2$, so minus $\int v\,du$ becomes plus. The sign is right.` }
          ]
        },
        reveal: S`You cannot cancel the two integrals as if they were single numbers. With limits, the boundary term is $\big[1\big]_a^b = 0$ and the paradox disappears.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Know when to stop',
        tests: [
          { name: S`$u$ constant`, result: S`Then $du = 0$ and nothing is traded: $\int u\,dv = uv$.` },
          { name: S`A polynomial factor`, result: S`Beside $e^x$, $\sin x$, or $\cos x$, differentiate it each round. It reaches zero after finitely many rounds.` },
          { name: S`Two factors that cycle`, result: S`For $e^x \sin x$, two rounds return the original integral. Solve for it algebraically.` },
          { name: 'Check', result: 'Differentiate the answer. It must give back the integrand.' }
        ]
      },
      {
        type: 'check', id: 'waiting',
        title: 'Average waiting time',
        body: S`Calls arrive so that the waiting time $t$ (minutes) has density $2e^{-2t}$. The mean waiting time is $\int_0^\infty t \cdot 2e^{-2t}\,dt$.`,
        question: 'Find the mean in minutes.',
        answer: {
          kind: 'number', accept: [0.5], tolerance: 0, unit: 'min',
          verify: () => Array.from({ length: 200000 }, (_, i) => (i + 0.5) * 1e-4).reduce((sum, t) => sum + t * 2 * Math.exp(-2 * t) * 1e-4, 0),
          feedback: {
            2: S`That is the rate. The mean wait is its reciprocal.`,
            1: S`That is $\int_0^\infty 2e^{-2t}\,dt$, the total probability. The extra factor $t$ needs parts.`
          }
        },
        hint: S`Take $u = t$ and $dv = 2e^{-2t}\,dt$, so $v = -e^{-2t}$.`,
        reveal: S`The boundary term $-te^{-2t}$ is $0$ at $t = 0$ and tends to $0$ as $t \to \infty$. What remains is $\int_0^\infty e^{-2t}\,dt = \tfrac12$.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Read $\int u\,dv = uv - \int v\,du$ as two parts of one rectangle.`,
          S`Pick $u$ so that differentiating it simplifies the new integral.`,
          'Keep track of constants and boundary terms, and check by differentiating.'
        ]
      }
    ]
  });

  register('sequences', {
    objective: S`Say what it means for a sequence to settle on a limit, and tell when one must.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'shrink',
        title: 'Watch terms shrink',
        body: S`Add terms and watch the newest bar. The first bar is $4$, and every next one is half the one before.`,
        figure: { widget: 'functions.sequences', params: { kind: 'geometric', first: 4, r: 0.5, n: 4 }, controls: ['n'], readout: false },
        answer: { kind: 'manipulate', goal: { state: 'last', near: 0, tolerance: 0.1 }, solution: { n: 7 }, prompt: 'Show terms until the last one is below 0.1.' },
        reveal: S`Seven terms reach $0.0625$. After that every term is smaller still. No term is ever $0$, yet the terms get as close to $0$ as you like.`
      },
      {
        type: 'predict', id: 'flip',
        title: 'A negative ratio',
        body: S`These bars still use the ratio $0.5$. Soon each term will be the previous one times $-0.9$.`,
        question: 'What will the terms do in the long run?',
        figure: { widget: 'functions.sequences', params: { kind: 'geometric', first: 4, r: 0.5, n: 6 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Swing and shrink toward 0', correct: true, feedback: S`The sign alternates while the size is multiplied by $0.9$ each step.` },
            { text: 'Swing forever at full size', feedback: S`That happens for ratio $-1$. Here the size drops by a tenth each step.` },
            { text: 'Settle at a negative value', feedback: S`Negative terms are followed by positive ones, so they cannot stay on one side.` }
          ]
        },
        then: { set: { r: -0.9, n: 12 }, animate: 'glide' },
        reveal: S`The size is $4 \cdot 0.9^{n-1}$, which tends to $0$. So the sequence converges to $0$, swinging on the way.`
      },
      {
        type: 'discover', id: 'band',
        title: 'A band around the limit',
        body: S`Drag the edge of the band to narrow it. The dots are the terms $1 + \tfrac2n$. The band holds every value within $\varepsilon$ of $1$. After the place $N$, all terms lie inside.`,
        figure: { widget: 'calculus.sequence-band', params: { seq: 'above', eps: 0.8 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'tight' }, prompt: S`Narrow the band to $\varepsilon = 0.1$ or less.` },
        reveal: S`At $\varepsilon = 0.1$ the place moved out to $N = 20$. A narrower band needs a later place, and here some place always works. That is what it means for the terms to tend to $1$.`
      },
      {
        type: 'define', id: 'limit',
        title: 'The limit of a sequence',
        term: 'Convergent sequence',
        symbol: S`$a_n \to L$`,
        statement: S`For every tolerance $\varepsilon > 0$ there is a place $N$ after which every term lies within $\varepsilon$ of $L$.`,
        hypotheses: [S`The tolerance $\varepsilon$ is chosen first, and it may be as small as you like.`, S`$N$ may depend on $\varepsilon$.`, S`Every term after place $N$ stays close. A few close terms are not enough.`]
      },
      {
        type: 'check', id: 'find-n',
        title: 'Find the first close term',
        body: S`Take $a_n = \dfrac{3n}{n+2}$, which tends to $3$. Its distance from $3$ is $\dfrac{6}{n+2}$.`,
        question: S`What is the first $n$ whose distance from $3$ is below $0.01$?`,
        answer: {
          kind: 'number', accept: [599], tolerance: 0,
          verify: () => Array.from({ length: 1000 }, (_, i) => i + 1).find(n => (3 * n) / (n + 2) > 2.99 + 1e-12),
          feedback: {
            598: S`At $n = 598$ the distance is exactly $0.01$, which is not below it.`,
            600: S`It already works one place earlier. Test $n = 599$.`
          }
        },
        hint: S`Solve $\tfrac{6}{n+2} < 0.01$.`,
        reveal: S`$n + 2 > 600$, so $n > 598$. The first such $n$ is $599$.`
      },
      {
        type: 'idea', id: 'two-families',
        title: 'Two families',
        body: S`<p>An <strong>arithmetic</strong> sequence adds a fixed $d$: $a_n = a_1 + (n-1)d$. It has a limit only when $d = 0$.</p><p>A <strong>geometric</strong> sequence multiplies by a fixed $r$: $a_n = a_1 r^{n-1}$. Take $a_1 \neq 0$. The sequence tends to $0$ when $|r| < 1$ and stays put when $r = 1$. It has no limit when $r = -1$ or $|r| > 1$.</p>`,
        figure: { widget: 'functions.sequences', params: { kind: 'arithmetic', first: 4, d: -0.5, n: 8 }, controls: ['kind', 'd', 'r'], readout: false }
      },
      {
        type: 'check', id: 'twentieth',
        title: 'Jump ahead',
        body: S`An arithmetic sequence starts at $7$ and adds $-3$ each step.`,
        question: S`What is $a_{20}$?`,
        answer: {
          kind: 'number', accept: [-50], tolerance: 0,
          verify: () => 7 + 19 * -3,
          feedback: {
            '-53': S`From $a_1$ to $a_{20}$ there are $19$ steps, not $20$.`,
            50: S`The step is negative, so the terms fall below zero.`
          }
        },
        reveal: S`$a_{20} = 7 + 19 \cdot (-3) = -50$.`
      },
      {
        type: 'discover', id: 'no-place',
        title: 'A band that fails',
        body: S`Drag the edge of this band. The terms $1 + (-1)^n$ jump between $0$ and $2$ forever. The proposed limit is $L = 1$, and a wide band hides the problem.`,
        figure: { widget: 'calculus.sequence-band', params: { seq: 'swing', eps: 1.2, level: 1 }, controls: [] },
        answer: { kind: 'manipulate', goal: { state: 'served', is: false }, solution: { eps: 0.5 }, prompt: S`Find a band for which no place $N$ works.` },
        reveal: S`Once $\varepsilon \le 1$, terms fall outside the band no matter how far you go. One such $\varepsilon$ is enough to reject the limit. Moving $L$ does not help: $0$ and $2$ are $2$ apart, so one of them is always at least $1$ away.`
      },
      {
        type: 'check', id: 'which-settle',
        title: 'Which settle?',
        question: 'Which sequences converge? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$a_n = \dfrac{n}{n+1}$`, correct: true, feedback: S`It climbs to $1$.` },
            { text: S`$a_n = \dfrac{(-1)^n}{n}$`, correct: true, feedback: S`It swings, but the size shrinks to $0$.` },
            { text: S`$a_n = (-1)^n \dfrac{n}{n+1}$`, feedback: S`Even terms approach $1$ and odd terms approach $-1$. No single number works.` },
            { text: S`$a_n = \ln n$`, feedback: S`It grows without bound, although its steps shrink.` }
          ]
        },
        reveal: S`Convergence needs all late terms near one number. Swinging is allowed only if the swings die out.`
      },
      {
        type: 'define', id: 'monotone',
        title: 'A guarantee',
        term: 'Monotone convergence theorem',
        statement: S`A sequence of real numbers that only rises, and never passes a fixed ceiling, converges. So does a falling sequence with a floor.`,
        hypotheses: ['The sequence is monotone: it never turns back.', 'It is bounded on the side it moves toward.', 'The numbers are real, so there are no gaps to fall into.']
      },
      {
        type: 'derive', id: 'nested',
        title: 'Nested roots',
        body: S`Let $a_1 = \sqrt{2}$ and $a_{n+1} = \sqrt{2 + a_n}$.`,
        steps: [
          { ask: S`Why is every $a_n < 2$?`, text: S`If $a_n < 2$, then $a_{n+1} = \sqrt{2 + a_n} < \sqrt{4} = 2$.`, why: S`It is true for $a_1$, and each term passes it on.` },
          { ask: 'Why does the sequence rise?', text: S`$a_{n+1}^2 - a_n^2 = (2 - a_n)(1 + a_n) > 0$.`, why: S`Both factors are positive since $0 < a_n < 2$.` },
          { text: S`So a limit $L$ exists.`, why: 'Monotone and bounded.' },
          { ask: 'What equation must L satisfy?', tex: S`L = \sqrt{2 + L}\ \Rightarrow\ L = 2`, why: S`The square root is continuous, so both sides of the rule tend to these values. The other root $-1$ cannot be a limit of positive terms.` }
        ]
      },
      {
        type: 'counterexample', id: 'fake-limit',
        title: 'A limit that is not there',
        claim: S`To find the limit of $a_{n+1} = 2a_n + 1$, solve $L = 2L + 1$, so $L = -1$.`,
        body: S`Start at $a_1 = 1$.`,
        question: 'What is wrong?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'No limit exists, so solving for it proves nothing', correct: true, feedback: S`The terms are $1, 3, 7, 15$. Solving for $L$ assumes the limit exists.` },
            { text: S`The algebra gives $L = 1$`, feedback: S`$L = 2L + 1$ does give $L = -1$. The problem is earlier.` },
            { text: 'The limit of positive terms can be negative', feedback: S`A limit of positive terms is never negative. That is a sign that no limit exists.` }
          ]
        },
        reveal: S`First prove that the limit exists. Only then take limits on both sides.`,
        drops: 'The method needs a limit to exist. The monotone convergence theorem is one way to prove that.'
      },
      {
        type: 'check', id: 'fish',
        title: 'A fish farm',
        body: S`A pond keeps $80\%$ of its fish each year, and the farmer adds $500$. So $x_{n+1} = 0.8x_n + 500$.`,
        question: 'Near what number does the stock settle?',
        answer: { kind: 'estimate', min: 0, max: 5000, step: 50, value: 2500, tolerance: 200, verify: () => 500 / (1 - 0.8) },
        hint: 'At the level where nothing changes, the loss equals the addition.',
        reveal: S`Set $L = 0.8L + 500$, so $L = 2500$. The distance from $L$ shrinks by a factor $0.8$ each year, so the limit exists for any start.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          S`Use $\varepsilon$ and $N$ to say what a limit is.`,
          'Recognize arithmetic and geometric sequences and their long-run behavior.',
          'Prove a limit exists before you solve for it.'
        ]
      }
    ]
  });

  register('series-convergence', {
    objective: S`Define the sum of an infinite series through its partial sums, and test whether it exists.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'three',
        title: 'Add forever',
        body: S`Change the ratio $r$ and watch where the rows head. Each row adds one more term of $1 + r + r^2 + \cdots$.`,
        figure: { widget: 'calculus.series-sums', params: { series: 'geometric', r: 0.5, n: 10 }, controls: ['r'] },
        answer: { kind: 'manipulate', goal: { named: 'limit-three' }, prompt: 'Choose the ratio so that the limit is 3.' },
        reveal: S`At $r = \tfrac23$ the limit is $\tfrac{1}{1-r} = 3$. The rows creep toward a fixed line, so infinitely many terms have a finite total.`
      },
      {
        type: 'define', id: 'sum',
        title: 'What a sum means',
        term: 'Convergent series',
        symbol: S`$\sum_{k=1}^{\infty} a_k = \lim_{N\to\infty} s_N$`,
        statement: S`Add only the first $N$ terms to get the partial sum $s_N$. The series converges when the sequence $s_N$ has a limit, and that limit is its sum.`,
        hypotheses: [S`Each partial sum $s_N$ is a finite addition.`, S`The limit of $s_N$ exists and is finite.`]
      },
      {
        type: 'predict', id: 'harmonic',
        title: 'Smaller and smaller',
        body: S`The harmonic series adds $1 + \tfrac12 + \tfrac13 + \cdots$. Its terms shrink to $0$.`,
        question: 'Will the partial sums level off?',
        figure: { widget: 'calculus.series-sums', params: { series: 'harmonic', n: 5 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, they keep growing', correct: true, feedback: S`Slowly, but without any ceiling. The next card shows why.` },
            { text: 'Yes, because the terms vanish', feedback: S`Small terms can still add up past any bound. The terms vanishing is not enough.` },
            { text: 'Yes, somewhere near 4', feedback: S`After $40$ terms they pass $4.2$ and are still climbing.` }
          ]
        },
        then: { set: { n: 40 }, animate: 'glide' },
        reveal: S`The growth is like $\ln N$: very slow, never ending.`
      },
      {
        type: 'check', id: 'group',
        title: 'Group the terms',
        question: 'Order the argument that the harmonic series diverges.',
        answer: {
          kind: 'order',
          items: [
            S`Group the terms after $1$ into blocks of length $1, 2, 4, 8, \ldots$`,
            S`Each term in a block is at least its last term.`,
            S`So each block adds at least $\tfrac12$.`,
            S`Endlessly many halves pass any ceiling.`
          ],
          feedback: {
            0: 'Set up the blocks first.',
            1: 'Compare the terms in a block before adding them.',
            2: 'Count what one block gives, then add the blocks.'
          }
        },
        reveal: S`For example $\tfrac13 + \tfrac14 > \tfrac14 + \tfrac14 = \tfrac12$. The next block of four exceeds $\tfrac48$.`
      },
      {
        type: 'discover', id: 'slide-bars',
        title: 'Bars against a curve',
        body: S`The bars have heights $1/k^{1.5}$, and the curve is $1/x^{1.5}$. The purple pieces are what is left of the bars above the curve. Press the button and see where they go.`,
        figure: { widget: 'calculus.integral-test', params: { p: 1.5, n: 8, side: 'above', slide: 0 }, controls: ['slide-button'] },
        answer: { kind: 'manipulate', goal: { named: 'stack' }, prompt: 'Slide the purple leftovers into the first column.' },
        reveal: S`They fit inside one unit square, for any number of bars. So the bars exceed the area under the curve by less than $1$. Sum and area stay finite together.`
      },
      {
        type: 'define', id: 'integral-test',
        title: 'The integral test',
        term: 'Integral test',
        statement: S`The series $\sum_{k \ge 1} f(k)$ and the integral $\int_1^\infty f(x)\,dx$ both converge, or both diverge. So $\sum 1/k^p$ converges exactly when $p > 1$.`,
        hypotheses: [S`$f$ is continuous on $[1, \infty)$.`, S`$f$ is positive.`, S`$f$ is decreasing.`]
      },
      {
        type: 'check', id: 'geometric',
        title: 'An alternating ratio',
        question: S`Find $\sum_{k=1}^{\infty} 3\left(-\tfrac12\right)^{k-1}$.`,
        answer: {
          kind: 'number', accept: [2], tolerance: 0,
          verify: () => 3 / (1 - -0.5),
          feedback: {
            6: S`The ratio is $-\tfrac12$. The denominator is $1 - (-\tfrac12) = \tfrac32$.`,
            '1.5': S`That is $3$ times $\tfrac12$. The formula is $\tfrac{a}{1-r}$.`
          }
        },
        hint: S`Use $\tfrac{a}{1-r}$ with $a = 3$.`,
        reveal: S`$\tfrac{3}{1 + 1/2} = 2$. The partial sums $3, 1.5, 2.25, 1.875$ close in on $2$.`
      },
      {
        type: 'discover', id: 'trap',
        title: 'Trap the limit',
        body: S`Signs now alternate: $1 - \tfrac12 + \tfrac13 - \cdots$. The total lies between each partial sum and the next one. The teal bar in each row covers that stretch.`,
        figure: { widget: 'calculus.series-sums', params: { series: 'alternating', n: 5 }, controls: ['n'] },
        answer: { kind: 'manipulate', goal: { named: 'trap' }, prompt: 'Add terms until the last teal bar is shorter than 0.1.' },
        reveal: S`The last teal bar has the length of the next term, $\tfrac{1}{N+1}$. Alternating shrinking terms tell you how close you are.`
      },
      {
        type: 'counterexample', id: 'roots',
        title: 'Vanishing terms',
        claim: S`If $a_k \to 0$, then $\sum a_k$ converges.`,
        body: S`Take $a_k = 1/\sqrt{k}$. Each of the first $100$ terms is at least $1/10$.`,
        question: S`What lower bound does that give for $s_{100}$?`,
        answer: {
          kind: 'number', accept: [10], tolerance: 0,
          verify: () => 100 * (1 / 10),
          feedback: { 1: S`There are $100$ terms, each at least $\tfrac1{10}$.` }
        },
        reveal: S`$s_{100} \ge 10$. With $N$ terms, $s_N \ge N / \sqrt{N} = \sqrt{N}$, which grows without bound.`,
        drops: S`These terms go to $0$ too slowly. Every convergent series has $a_k \to 0$, yet $a_k \to 0$ alone proves nothing.`
      },
      {
        type: 'limits', id: 'tail',
        title: 'What the tail decides',
        tests: [
          { name: 'Finite changes', result: 'Changing the first thousand terms changes the sum, not whether it converges.' },
          { name: 'Terms that do not vanish', result: S`If $a_k$ does not tend to $0$, the series diverges.` },
          { name: 'Order of terms', result: S`If $\sum |a_k|$ converges, any order gives the same sum. If only $\sum a_k$ converges, a new order can change the sum.` }
        ]
      },
      {
        type: 'check', id: 'spending',
        title: 'Money that circulates',
        body: S`A project pays USD $100$. Each receiver spends $80\%$ of what arrives, again and again.`,
        question: S`What do all the payments add up to, in USD, with the first $100$ included?`,
        answer: { kind: 'estimate', min: 0, max: 1000, step: 10, value: 500, tolerance: 30, unit: 'USD', verify: () => 100 / (1 - 0.8) },
        hint: S`The payments are $100, 80, 64, \ldots$`,
        reveal: S`$\tfrac{100}{1 - 0.8} = 500$. The model assumes the same share is spent in every round, which real economies only roughly follow.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Define a series sum as the limit of partial sums.',
          'Sum a geometric series, and decide p-series with the integral test.',
          'Reject the claim that vanishing terms are enough.'
        ]
      }
    ]
  });

  register('choosing-convergence-tests', {
    objective: S`Pick a convergence test from the shape of the terms, and say what it proves.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'partner',
        title: 'Find a partner',
        body: S`The blue dots are your terms, $\tfrac{3n+1}{n^3+2}$. The red dashed line is $1/n^p$. The lower graph shows your term divided by $1/n^p$. Change $p$ and watch that ratio.`,
        figure: { widget: 'calculus.test-chooser', params: { series: 'rational', family: 'p', p: 1 }, controls: ['p'] },
        answer: { kind: 'manipulate', goal: { named: 'match' }, prompt: S`Choose $p$ so the ratio settles on a number other than 0.` },
        reveal: S`At $p = 2$ the ratio tends to $3$. Far out, your terms behave like $3/n^2$, so the two series share a fate. $\sum 1/n^2$ converges.`
      },
      {
        type: 'idea', id: 'first-look',
        title: 'Look at the size first',
        body: S`<p>Before any clever test, ask where $a_n$ goes. If it does not go to $0$, the series <strong>diverges</strong> and you are done. This is the <strong>term test</strong>.</p><p>If it does go to $0$, keep looking. That alone proves nothing.</p>`
      },
      {
        type: 'check', id: 'nth-term',
        title: 'Stop early',
        question: 'Which series fail the term test, and so diverge at once? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\sum \cos(1/n)$`, correct: true, feedback: S`The terms tend to $\cos 0 = 1$.` },
            { text: S`$\sum \left(1 + \tfrac1n\right)^n$`, correct: true, feedback: S`The terms tend to $e$.` },
            { text: S`$\sum \tfrac{1}{n}$`, feedback: S`The terms tend to $0$, so this test says nothing. Another test shows divergence.` },
            { text: S`$\sum \tfrac{1}{n^2}$`, feedback: S`The terms tend to $0$, and this one converges.` }
          ]
        },
        reveal: 'The term test can prove divergence. It never proves convergence.'
      },
      {
        type: 'predict', id: 'roots',
        title: 'A square root on top',
        body: S`The terms are now $\dfrac{2\sqrt{n}}{n^2+1}$.`,
        question: S`Which power of $1/n$ do these behave like?`,
        figure: { widget: 'calculus.test-chooser', params: { series: 'root', family: 'p', p: 1 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: S`$1/n^{3/2}$`, correct: true, feedback: S`Top grows like $n^{1/2}$, bottom like $n^2$, so the quotient behaves like $n^{-3/2}$.` },
            { text: S`$1/n^2$`, feedback: S`That ignores the $\sqrt{n}$ on top.` },
            { text: S`$1/n^{1/2}$`, feedback: S`That ignores the $n^2$ below. Subtract the powers.` }
          ]
        },
        then: { set: { p: 1.5 }, animate: 'glide' },
        reveal: S`The ratio settles at $2$. Since $p = 1.5 > 1$, the series converges.`
      },
      {
        type: 'define', id: 'limit-comparison',
        title: 'Limit comparison',
        term: 'Limit comparison test',
        statement: S`If $a_n / b_n$ tends to a finite number $c > 0$, then $\sum a_n$ and $\sum b_n$ both converge or both diverge.`,
        hypotheses: [S`$a_n > 0$ and $b_n > 0$ for large $n$.`, S`The limit of $a_n/b_n$ exists.`, S`That limit is neither $0$ nor infinite.`]
      },
      {
        type: 'discover', id: 'diverge',
        title: 'Prove divergence',
        body: S`Now the terms are $\dfrac{1}{n+5}$. The starting partner $1/n^2$ decides nothing.`,
        figure: { widget: 'calculus.test-chooser', params: { series: 'shifted', family: 'p', p: 2 }, controls: ['p'] },
        answer: { kind: 'manipulate', goal: { named: 'diverge' }, prompt: S`Change $p$ until the comparison proves divergence.` },
        reveal: S`With $p = 1$ the ratio tends to $1$. The series shares the fate of the harmonic series, which diverges.`
      },
      {
        type: 'discover', id: 'geometric-partner',
        title: 'When powers are too slow',
        body: S`The terms $\dfrac{1}{2^n - 1}$ fall faster than every power of $1/n$. Compare them with a geometric series $\sum r^n$ instead.`,
        figure: { widget: 'calculus.test-chooser', params: { series: 'power', family: 'geometric', r: 0.8 }, controls: ['r'] },
        answer: { kind: 'manipulate', goal: { named: 'match' }, prompt: S`Choose $r$ so the ratio settles on a number other than 0.` },
        reveal: S`At $r = \tfrac12$ the ratio tends to $1$. Since $\sum (\tfrac12)^n$ converges, so does this series. The next test finds such an $r$ without a guess.`
      },
      {
        type: 'check', id: 'ratio',
        title: 'Factorials and powers',
        body: S`The ratio test looks at $\lim |a_{n+1}/a_n|$. Below $1$ the series converges, above $1$ it diverges.`,
        question: S`Find that limit for $a_n = \dfrac{(2n)!}{(n!)^2\,5^n}$.`,
        answer: {
          kind: 'number', accept: [0.8], tolerance: 0.001,
          verify: () => { const n = 1e7; return (2 * n + 2) * (2 * n + 1) / ((n + 1) ** 2 * 5); },
          feedback: {
            4: S`That is the factorial part alone. Divide by the $5$ from $5^{n+1}/5^n$.`,
            0.2: S`The factorials contribute $\tfrac{(2n+2)(2n+1)}{(n+1)^2} \to 4$.`
          }
        },
        hint: S`Write $a_{n+1}/a_n$ and cancel the factorials.`,
        reveal: S`$\tfrac{(2n+2)(2n+1)}{5(n+1)^2} \to \tfrac45$, which is below $1$, so the series converges.`
      },
      {
        type: 'counterexample', id: 'ratio-one',
        title: 'When the ratio is 1',
        claim: S`If the ratio limit is $1$, the series diverges.`,
        body: S`Compute it for $\sum 1/n$ and for $\sum 1/n^2$.`,
        question: 'What do you find?',
        answer: {
          kind: 'choice',
          options: [
            { text: 'Both limits are 1, yet only one series converges', correct: true, feedback: S`$\sum 1/n$ diverges and $\sum 1/n^2$ converges.` },
            { text: 'Both series diverge', feedback: S`$\sum 1/n^2$ converges, to $\pi^2/6$.` },
            { text: S`The limit for $\sum 1/n^2$ is below 1`, feedback: S`$\tfrac{n^2}{(n+1)^2} \to 1$, the same as for $1/n$.` }
          ]
        },
        reveal: S`At a ratio of $1$ the test is silent. Powers of $n$ need a comparison or the integral test.`,
        drops: 'The ratio test decides only when the limit differs from 1.'
      },
      {
        type: 'check', id: 'signs',
        title: 'Alternating signs',
        body: S`The <strong>alternating test</strong>: when signs alternate and the sizes fall steadily to $0$, the series converges. It converges <strong>absolutely</strong> when even the sum of the sizes, $\sum |a_n|$, converges.`,
        question: S`Settle $\sum_{n \ge 1} (-1)^n \dfrac{n}{n^2+1}$. Put the argument in order.`,
        answer: {
          kind: 'order',
          items: [
            S`The terms tend to $0$, so the term test decides nothing.`,
            S`Drop the signs. The sizes behave like $1/n$, so $\sum |a_n|$ diverges.`,
            S`Put the signs back. The sizes fall steadily to $0$, so the alternating test gives convergence.`,
            S`So the series converges, but not absolutely.`
          ],
          feedback: {
            0: 'Start with the test that could end the work at once.',
            1: S`Test the sizes next. If $\sum |a_n|$ converged, you could stop there.`,
            2: 'The conclusion needs both facts: what the sizes do, and what the signed series does.'
          }
        },
        reveal: S`This is called conditional convergence. The order saves work: first the terms, then the sizes, and only then the signs.`
      },
      {
        type: 'check', id: 'match', confidence: true,
        title: 'Which converge?',
        question: 'Which of these converge? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$\sum \dfrac{(-1)^n}{\ln(n+1)}$`, correct: true, feedback: S`Alternating, with sizes falling to $0$.` },
            { text: S`$\sum \dfrac{n^{10}}{2^n}$`, correct: true, feedback: S`The ratio tends to $\tfrac12$.` },
            { text: S`$\sum \dfrac{1}{\ln(n+1)}$`, feedback: S`$\tfrac{1}{\ln(n+1)} > \tfrac{1}{n}$, so it diverges by comparison.` },
            { text: S`$\sum \dfrac{n}{n+100}$`, feedback: S`The terms tend to $1$, so it diverges.` }
          ]
        },
        reveal: S`Signs can rescue a series: $\sum (-1)^n/\ln(n+1)$ converges although the sum of its sizes does not.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Conditions to check',
        tests: [
          { name: 'Positive terms', result: 'Comparison tests need them. For mixed signs, test the sizes first.' },
          { name: 'Absolute convergence', result: S`If $\sum |a_n|$ converges, so does $\sum a_n$.` },
          { name: 'Alternating test', result: 'Sizes must fall steadily from some point on and go to 0.' }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Discard a series when its terms do not vanish.',
          S`Compare with a power of $n$ by matching the leading growth.`,
          'Use the ratio test for factorials, and know when it says nothing.'
        ]
      }
    ]
  });

  register('power-series', {
    objective: S`Find where a power series converges, and work with it inside that interval.`,
    minutes: 9,
    cards: [
      {
        type: 'discover', id: 'outside',
        title: 'Push x out',
        body: S`Drag $x$ and watch the partial sums of $1 + x + x^2 + \cdots$.`,
        figure: { widget: 'calculus.power-series-window', params: { series: 'plain', x: 0.6 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'outside' }, prompt: S`Move $x$ to where the sums no longer settle.` },
        reveal: S`Once $|x| > 1$ the terms grow, so the sums cannot settle. The formula $\tfrac{1}{1-x}$ still has a value there, but the series does not.`
      },
      {
        type: 'discover', id: 'endpoint',
        title: 'Stand on the edge',
        body: S`Choose another series and an $x$ exactly at an edge of its interval.`,
        figure: { widget: 'calculus.power-series-window', params: { series: 'plain', x: 0.5 }, controls: ['series'] },
        answer: { kind: 'manipulate', goal: { named: 'endpoint' }, prompt: 'Find a series that converges at an endpoint, and stand there.' },
        reveal: S`At an edge the outcome depends on the series. $\sum x^n/n$ converges at $-1$ and diverges at $1$. Test each endpoint by hand.`
      },
      {
        type: 'define', id: 'radius',
        title: 'Radius of convergence',
        term: 'Radius of convergence',
        symbol: S`$\sum c_n (x-a)^n$`,
        statement: S`There is a number $R$, possibly $0$ or infinite, such that the series converges absolutely for $|x-a| < R$ and diverges for $|x-a| > R$.`,
        hypotheses: [S`The series is in powers of $x - a$ around one center $a$.`, S`At $|x-a| = R$ the statement says nothing.`]
      },
      {
        type: 'derive', id: 'ratio',
        title: 'Find R with ratios',
        body: S`Take $\sum \dfrac{x^n}{n\,3^n}$.`,
        steps: [
          { ask: 'Form the ratio of consecutive term sizes.', tex: S`\frac{|x|^{n+1}}{3^{n+1}(n+1)} \cdot \frac{3^n n}{|x|^n} = \frac{|x|}{3} \cdot \frac{n}{n+1}`, why: 'Most factors cancel.' },
          { tex: S`\lim = \frac{|x|}{3}`, why: S`$n/(n+1) \to 1$.` },
          { ask: 'When is the limit below 1?', tex: S`|x| < 3`, why: S`So $R = 3$. The test says nothing at $|x| = 3$.` }
        ]
      },
      {
        type: 'check', id: 'interval',
        title: 'Both endpoints',
        question: S`For $\sum x^n/(3^n n)$, at which of these $x$ does it converge?`,
        answer: {
          kind: 'multi',
          options: [
            { text: S`$x = -3$`, correct: true, feedback: S`It becomes $\sum (-1)^n/n$, which converges by the alternating test.` },
            { text: S`$x = 2.9$`, correct: true, feedback: S`Inside the radius.` },
            { text: S`$x = 3$`, feedback: S`It becomes the harmonic series.` },
            { text: S`$x = -3.1$`, feedback: S`Outside the radius. The terms grow.` }
          ]
        },
        reveal: S`The interval is $[-3, 3)$. The radius is the same on both sides, but the endpoints differ.`
      },
      {
        type: 'predict', id: 'wall',
        title: 'Past the wall',
        body: S`The blue curve is $\tfrac{1}{1-x}$. It has a vertical wall at $x = 1$, where it shoots up without bound. The red curve is its Taylor polynomial of degree $2$ at $0$. Soon the degree rises to $16$.`,
        question: S`Will the red curve match the blue one past $x = 1$?`,
        figure: { widget: 'calculus.taylor', params: { fn: 'geometric', n: 2, a: 0, showRadius: false }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'No, the radius is 1', correct: true, feedback: S`The wall at $1$ sits at distance $1$ from the center, and the series stops there on both sides.` },
            { text: 'Yes, with enough terms', feedback: S`Past $1$ the terms $x^n$ grow, so more of them make things worse.` },
            { text: 'Yes, but only to the left of 0', feedback: S`A power series is symmetric in reach: distance $1$ on each side of the center.` }
          ]
        },
        then: { set: { n: 16, showRadius: true }, animate: 'glide' },
        reveal: S`The match tightens inside $|x| < 1$ and fails outside, on both sides of the center.`
      },
      {
        type: 'check', id: 'term-by-term',
        title: 'Integrate term by term',
        body: S`Inside $|x| < 1$ you may integrate a power series one term at a time.`,
        question: S`$\tfrac{1}{1+x} = 1 - x + x^2 - \cdots$. Fill in the series for $\ln(1+x)$.`,
        answer: {
          kind: 'slots',
          template: S`$\ln(1+x) = x - {0} + {1} - \cdots$`,
          tiles: ['\\tfrac{x^2}{2}', '\\tfrac{x^3}{3}', 'x^2', '\\tfrac{x^3}{6}'],
          solution: ['\\tfrac{x^2}{2}', '\\tfrac{x^3}{3}'],
          feedback: {
            '0:x^2': S`$\int x\,dx = x^2/2$.`,
            '1:\\tfrac{x^3}{6}': S`Integrate $x^2$. The result is $x^3/3$.`
          }
        },
        reveal: S`The radius stays $1$. The constant is $0$ since $\ln 1 = 0$. At $x = 1$ this series gives $\ln 2$.`
      },
      {
        type: 'discover', id: 'hidden-wall',
        title: 'A hidden wall',
        body: S`$\tfrac{1}{1+x^2}$ is smooth on the whole line. Yet its series at $0$ has radius $1$. Drag the red point, the center of the series.`,
        figure: { widget: 'calculus.taylor', params: { fn: 'runge', n: 8, a: 0 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'wider-window' }, prompt: 'Move the center until the radius exceeds 1.5.' },
        reveal: S`The radius is $\sqrt{1 + a^2}$: the distance from $a$ to $\pm i$, where the formula blows up in the complex plane. Real graphs cannot show this wall.`
      },
      {
        type: 'counterexample', id: 'derivative-edge',
        title: 'Differentiate at the edge',
        claim: 'A series and its derivative converge at the same points, endpoints included.',
        body: S`$\sum x^n/n^2$ converges at $x = 1$. Its derivative is $\sum x^{n-1}/n$.`,
        question: S`What happens to the derivative at $x = 1$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: 'It diverges', correct: true, feedback: S`At $x = 1$ it is the harmonic series.` },
            { text: 'It converges', feedback: S`Put $x = 1$: the terms are $1/n$.` },
            { text: 'It has a different radius', feedback: S`The radius stays $1$. Only the endpoint behaves differently.` }
          ]
        },
        reveal: 'Differentiating keeps the radius but can lose endpoints.',
        drops: 'Term by term work is safe strictly inside the radius.'
      },
      {
        type: 'check', id: 'arctan',
        title: 'Estimate an area',
        body: S`Integrate $\tfrac{1}{1+t^2} = 1 - t^2 + t^4 - \cdots$ from $0$ to $\tfrac12$.`,
        question: 'Estimate the area with the first three terms.',
        answer: { kind: 'estimate', min: 0, max: 1, step: 0.01, value: 0.46, tolerance: 0.02, verify: () => 0.5 - 0.5 ** 3 / 3 + 0.5 ** 5 / 5 },
        hint: S`Integrate to get $t - t^3/3 + t^5/5$.`,
        reveal: S`$0.5 - 0.0417 + 0.0063 = 0.4646$. The true value is $\arctan\tfrac12 \approx 0.4636$. The signs alternate and the terms shrink, so the error is below the first omitted term.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Find the radius with the ratio test and check each endpoint.',
          'Integrate or differentiate term by term inside the radius.',
          'Look for the nearest blow-up, even off the real line.'
        ]
      }
    ]
  });

  register('applications-integrals', {
    objective: S`Turn a volume, a length, or an average into an integral by slicing it into small pieces.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'sweep',
        title: 'Slice a dome',
        say: S`This dome comes from spinning the region under the curve y equals four minus x squared around the vertical axis. Drag one slice up through it, all the way to the top, and watch how its area changes.`,
        sayWhy: S`Each slice is a thin disk, and its volume is its area times its thickness. Adding all of them gives the volume of the whole dome.`,
        body: S`Drag one slice up through the solid and watch its area. The solid comes from the region under $y = 4 - x^2$, spun around the vertical axis.`,
        figure: { widget: 'calculus.washer', params: { region: 'dome', method: 'washer', t: 0.2 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'full' }, prompt: 'Carry the slice all the way to the top.' },
        reveal: S`Each slice is a thin disk. Its volume is area times thickness, and adding all of them gives the whole volume.`
      },
      {
        type: 'check', id: 'slice-area',
        title: 'Read one slice',
        say: S`Stop the slice at a single height y. It is a disk, and its rim sits on the curve y equals four minus x squared. What is its area?`,
        sayWhy: S`The area is pi times the quantity four minus y. The radius is x, and the curve already tells you that x squared is four minus y, so there is no root to take.`,
        body: S`A slice at height $y$ is a disk. Its rim lies on the curve $y = 4 - x^2$.`,
        question: S`What is the area of the slice at height $y$?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$\pi(4 - y)$`, correct: true },
            { text: S`$\pi(4 - y)^2$`, feedback: S`The curve gives $x^2 = 4 - y$. That is already the square of the radius.` },
            { text: S`$\pi y$`, feedback: S`This grows toward the top. At the top, $y = 4$, the slice shrinks to a point.` }
          ]
        },
        reveal: S`The radius is $x$, and the curve gives $x^2 = 4 - y$. A disk has area $\pi x^2 = \pi(4 - y)$.`
      },
      {
        type: 'idea', id: 'recipe',
        title: 'Slice, then add',
        say: S`Cutting something into pieces and adding them up works for many quantities. Give each piece a simple shape, and as the pieces get thinner, the sum turns into an integral. The hard part is choosing the piece.`,
        body: S`<p>One recipe serves many quantities. Cut the object into thin pieces, approximate each piece by a simple shape, and add.</p><p>As the pieces get thinner, the sum becomes an integral. The hard part is choosing the piece.</p>`
      },
      {
        type: 'predict', id: 'shells',
        title: 'Change the cut',
        say: S`The same dome can also be cut into thin cylinders, nested one inside another around the axis. These are called shells. Will adding up shells give the same volume as adding up disks?`,
        sayWhy: S`Yes, both come to eight pi. It is one solid, filled exactly once either way, and only the shape of the pieces differs.`,
        body: S`The same solid can be cut into thin cylinders around the axis, called shells.`,
        question: 'Will shells give the same volume as disks?',
        figure: { widget: 'calculus.washer', params: { region: 'dome', method: 'washer', t: 0.5 }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'Yes, the same volume', correct: true, feedback: S`It is the same solid. Only the pieces differ.` },
            { text: 'No, shells give more', feedback: S`Both methods fill the same region exactly once.` },
            { text: 'No, shells give less', feedback: S`Shells differ in radius and height, and together they still fill the whole solid.` }
          ]
        },
        then: { set: { method: 'shell' }, animate: 'glide' },
        reveal: S`Disks give $\int_0^4 \pi (4 - y)\,dy = 8\pi$. Shells give $\int_0^2 2\pi x (4 - x^2)\,dx = 8\pi$.`
      },
      {
        type: 'discover', id: 'largest',
        title: 'The biggest shell',
        say: S`Unrolled, one shell is a thin sheet, so its side area is its circumference times its height. Slide the shell in and out, and find the radius where that area is largest.`,
        sayWhy: S`The largest area comes at a radius of two over the square root of three, about one point one five. Tall shells are narrow and wide shells are short, so the best one sits in between.`,
        body: S`Drag the shell in and out. At radius $x$ its side area is $2\pi x (4 - x^2)$: circumference times height.`,
        figure: { widget: 'calculus.washer', params: { region: 'dome', method: 'shell', t: 0.2 }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'largest-shell' }, prompt: 'Find the shell with the largest area.' },
        reveal: S`Tall shells are narrow, and wide ones are short. The best balance is at $x = 2/\sqrt{3} \approx 1.15$.`
      },
      {
        type: 'define', id: 'volume',
        title: 'Volumes of revolution',
        say: S`Spinning a region like this makes a solid of revolution, and the film takes its volume apart in two ways. Both formulas need a region where x is zero or more, so that the axis does not cut through it. The radii and the heights must be continuous.`,
        term: 'Solid of revolution',
        symbol: S`$V = \int \pi (R^2 - r^2)\,dy = \int 2\pi x\,h(x)\,dx$`,
        statement: S`These hold for a region with $x \ge 0$ that turns once around the vertical axis. Washers are cut across the axis, with outer radius $R$ and inner radius $r$. Shells wrap around it, with radius $x$ and height $h$.`,
        hypotheses: ['The axis does not cut through the region.', 'The radii and heights are continuous.']
      },
      {
        type: 'discover', id: 'hole',
        title: 'Drill a hole',
        say: S`This half ball can have a hole drilled through it. Raise the hole radius, and see what happens to each disk.`,
        sayWhy: S`Each disk becomes a washer, a big disk with a small one removed, so you square each radius first and then subtract. Squaring the difference of the radii gives something else.`,
        body: S`Drill a hole through this half ball and see what each slice becomes.`,
        figure: { widget: 'lab.revolution', params: { shape: 'dome', method: 'washers', turn: 360, hole: 0, n: 6 }, controls: ['hole'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'washers' }, prompt: 'Make the disks into washers.' },
        reveal: S`A washer is a disk minus a disk, $\pi R^2 - \pi r^2$. It is not $\pi (R - r)^2$: square each radius first.`
      },
      {
        type: 'check', id: 'ring-volume',
        title: 'Spin a gap',
        say: S`The region between the line two x and the parabola x squared, for x from zero to two, spins around the y axis. The picture shows one shell of this solid, both standing and unrolled. What is the volume?`,
        sayWhy: S`The volume is eight pi over three, about eight point three seven eight. Each shell has height two x minus x squared, and you integrate that height times the circumference.`,
        body: S`The region between $y = x^2$ and $y = 2x$, for $0 \le x \le 2$, spins around the $y$-axis.`,
        figure: { widget: 'calculus.washer', params: { region: 'ring', method: 'shell', t: 0.5, amounts: false }, controls: [], readout: false, locked: true, caption: S`The solid, with one thin shell at $x = 1$. The same shell is unrolled beside it.` },
        question: S`Find the volume. Give 3 decimals or a multiple of $\pi$.`,
        answer: {
          kind: 'number', accept: [8.378], tolerance: 0.002,
          verify: () => 2 * Math.PI * (2 * 2 ** 3 / 3 - 2 ** 4 / 4),
          feedback: {
            '2.667': S`That is missing the factor $\pi$ from the circumference.`,
            '8/3': S`That is missing the factor $\pi$ from the circumference.`,
            '4π/3': S`Shells use circumference $2\pi x$. Keep the $2$.`,
            '4.189': S`Shells use circumference $2\pi x$. Keep the $2$.`
          }
        },
        hint: S`By shells, $h = 2x - x^2$ and $V = \int_0^2 2\pi x\,h\,dx$.`,
        reveal: S`$2\pi \int_0^2 (2x^2 - x^3)\,dx = 2\pi (\tfrac{16}{3} - 4) = \tfrac{8\pi}{3} \approx 8.378$.`
      },
      {
        type: 'discover', id: 'chords',
        title: 'Straighten a curve',
        say: S`Slicing also measures length. Straight chords follow a quarter circle here, and the two bars show the chain and the curve, each pulled straight. Add chords until the lengths differ by less than zero point zero one.`,
        sayWhy: S`Six chords are enough. Pythagoras gives the length of each straight chord, and the length of the curve is the limit of these sums.`,
        body: S`Add chords and compare the bars. One is the chain of chords pulled straight. The other is the quarter circle itself, of length $\pi$.`,
        figure: { widget: 'calculus.arc-length', params: { curve: 'quarter', mode: 'chords', n: 2 }, controls: ['n'] },
        answer: { kind: 'manipulate', goal: { named: 'settle' }, prompt: 'Bring the chain within 0.01 of the length of the curve.' },
        reveal: S`Six chords are enough. Each chord is straight, so Pythagoras gives its length. The length of the curve is the limit of these sums.`
      },
      {
        type: 'check', id: 'length',
        title: 'Length of a curve',
        say: S`To get an integral, look at one tiny piece of a curve. It is the long side of a right triangle, with a run of d x and a rise equal to the slope times d x. For the length of y equals x squared, from zero to one, the square root holds one plus something. What is that something?`,
        sayWhy: S`The missing term is four x squared, because the slope of x squared is two x, and it is the slope that gets squared. The length comes to about one point four seven nine, a little more than the straight chord.`,
        body: S`A tiny piece of a curve is the hypotenuse of a triangle with legs $dx$ and $dy = f'(x)\,dx$.`,
        question: S`Fill in the length of $y = x^2$ from $0$ to $1$.`,
        answer: {
          kind: 'slots',
          template: S`$L = \int_0^1 \sqrt{1 + {0}}\;dx$`,
          tiles: ['4x^2', '2x', 'x^4', '4x'],
          solution: ['4x^2'],
          feedback: {
            '0:2x': S`Square the slope: $(2x)^2$.`,
            '0:x^4': S`That squares $f$. Square the slope $f'$ instead.`,
            '0:4x': S`$(2x)^2 = 4x^2$.`
          }
        },
        reveal: S`$\sqrt{dx^2 + dy^2} = \sqrt{1 + (2x)^2}\,dx$. The value is about $1.479$, more than the straight chord $\sqrt{2}$.`
      },
      {
        type: 'counterexample', id: 'staircase',
        title: 'The staircase',
        say: S`If curves get close to a line, it seems that their lengths should get close to its length too. Test that with a staircase that hugs the diagonal of a square with side two. Refine it to thirty two steps or more, and watch the two bars.`,
        sayWhy: S`The claim fails, because the staircase is always four long while the diagonal is about two point eight three. The steps come close in position, but their directions stay wrong. Lengths do converge when the slopes converge too, which is why the formula uses the derivative.`,
        claim: 'If curves get close to a line, their lengths get close to the line length.',
        body: S`This staircase hugs the diagonal of a square with side $2$. Make its steps finer and compare the bars.`,
        figure: { widget: 'calculus.arc-length', params: { curve: 'line', mode: 'stairs', n: 2 }, controls: ['n'], readout: false },
        answer: { kind: 'manipulate', goal: { named: 'stairs' }, prompt: 'Refine the staircase to 32 steps or more.' },
        reveal: S`The staircase bar never changes. Its horizontal parts add to $2$ and its vertical parts to $2$, so it is always $4$ long. The diagonal is $2\sqrt{2} \approx 2.83$. The steps get close in position, and their directions stay wrong.`,
        drops: S`Lengths converge when the slopes converge too. That is why the formula uses $f'$.`
      },
      {
        type: 'check', id: 'average',
        title: 'An average temperature',
        say: S`An integral also gives an average, once you divide it by the length of the interval. The temperature here is fifteen degrees plus eight times a sine, which rises to a peak and falls back during the twelve hours after six in the morning. Roughly what is its average over that time?`,
        sayWhy: S`About twenty point one degrees. One arch of sine averages two over pi, so you add eight times that to fifteen. The arch is fuller than a triangle, which would have averaged only nineteen.`,
        body: S`The temperature, $t$ hours after $6$ a.m., is $15 + 8\sin(\pi t/12)$ degrees. The average is the integral divided by the length of the interval.`,
        question: 'Estimate the average over the first 12 hours.',
        answer: { kind: 'estimate', min: 10, max: 25, step: 0.1, value: 20.1, tolerance: 0.5, unit: '°C', verify: () => 15 + 16 / Math.PI },
        hint: S`The average of one arch of sine is $2/\pi$.`,
        reveal: S`$15 + 8 \cdot \tfrac{2}{\pi} \approx 20.1$. It is above $15 + 4$ since a sine arch is fatter than a triangle.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Check the pieces',
        say: S`A product of only two lengths cannot be a volume. A cylinder of radius capital R and height H should come out as pi R squared H. With no hole, a washer turns back into a disk.`,
        tests: [
          { name: 'Units', result: S`Area times thickness is a volume. Length times length is not.` },
          { name: 'A cylinder', result: S`Constant radius $R$ and height $H$ give $\pi R^2 H$, as it should.` },
          { name: 'No hole', result: S`With $r = 0$ a washer is a disk, and $\pi(R^2 - r^2)$ is $\pi R^2$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        say: S`You can pick washers or shells by the way your slice runs. You can also get arc length from the slope, and an average from an integral.`,
        points: [
          'Choose washers or shells by the direction of the slice.',
          'Find arc length from the slope, and an average from an integral.',
          'Check the units and a familiar shape before trusting a formula.'
        ]
      }
    ]
  });

  register('parametric-polar', {
    objective: S`Describe a curve by a moving point or by distance and angle, then find its slope, length, and area.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'pen',
        title: 'A pen on rails',
        body: S`Change $t$ and watch the point. It moves with $x = 3\cos t$ and $y = 3\sin t$, and the arrow shows its velocity.`,
        figure: { widget: 'functions.parametric', params: { curve: 'circle', t: 1.2 }, controls: ['t'] },
        answer: { kind: 'manipulate', goal: { named: 'up' }, prompt: 'Stop the point at a moment when it moves straight up.' },
        reveal: S`At $t = 0$ the horizontal speed is zero and the vertical one is positive. The curve is vertical there. Near that point $y$ is not a function of $x$, yet the moving point describes the curve without trouble.`
      },
      {
        type: 'idea', id: 'slope',
        title: 'Slope from velocities',
        body: S`<p>Both coordinates depend on a parameter $t$, such as time. The slope is how fast $y$ changes compared with $x$:</p><p>$$\frac{dy}{dx} = \frac{y'(t)}{x'(t)}, \qquad x'(t) \neq 0$$</p>`,
        figure: { widget: 'functions.parametric', params: { curve: 'circle', t: 0.8 }, controls: ['t'] }
      },
      {
        type: 'check', id: 'slope-number',
        title: 'A crossing curve',
        question: S`For $x = t^2$, $y = t^3 - 3t$, find $dy/dx$ at $t = 2$.`,
        answer: {
          kind: 'number', accept: [2.25], tolerance: 0,
          verify: () => (3 * 2 ** 2 - 3) / (2 * 2),
          feedback: {
            '9': S`That is $y'(2)$ alone. Divide by $x'(2) = 4$.`,
            '4/9': S`Upside down. Divide $y'$ by $x'$.`
          }
        },
        reveal: S`$y' = 3t^2 - 3 = 9$ and $x' = 2t = 4$, so the slope is $\tfrac94$.`
      },
      {
        type: 'discover', id: 'cusp',
        title: 'A moment of rest',
        body: S`A point on a rolling wheel traces a cycloid: $x = t - \sin t$, $y = 1 - \cos t$. Find a moment when the point is not moving.`,
        figure: { widget: 'functions.parametric', params: { curve: 'cycloid', t: 3 }, controls: ['t'] },
        answer: { kind: 'manipulate', goal: { named: 'rest' }, prompt: 'Find a moment when the point stands still.' },
        reveal: S`At $t = 0$ and $t = 2\pi$ both velocities vanish, and the path has a sharp cusp. The point touches the ground there and is momentarily still. That is what rolling without slipping means.`
      },
      {
        type: 'check', id: 'speed',
        title: 'Length from speed',
        body: S`The point travels $ds = \sqrt{x'^2 + y'^2}\,dt$ in a short time.`,
        question: S`Fill in the length of $x = 2t$, $y = t^2$ for $0 \le t \le 1$.`,
        answer: {
          kind: 'slots',
          template: S`$L = \int_0^1 \sqrt{ {0} + {1} }\;dt$`,
          tiles: ['4', '4t^2', '2', 't^4'],
          solution: ['4', '4t^2'],
          also: [['4t^2', '4']],
          feedback: {
            '0:2': S`$x' = 2$, and the formula needs $x'^2$.`,
            '1:t^4': S`Square the velocity $y' = 2t$, not $y$.`
          }
        },
        reveal: S`$x'^2 = 4$ and $y'^2 = 4t^2$. Speed is the length of the velocity arrow.`
      },
      {
        type: 'discover', id: 'negative-r',
        title: 'Distance by angle',
        body: S`Polar coordinates give a distance $r$ from the origin at angle $\theta$. Here $r = 3\cos 2\theta$. Turn the ray until $r$ is negative.`,
        figure: { widget: 'functions.polar', params: { curve: 'rose', k: 2, theta: 0.4 }, controls: ['theta'] },
        answer: { kind: 'manipulate', goal: { named: 'negative' }, prompt: S`Find an angle where $r$ is negative.` },
        reveal: S`A negative $r$ plots the point backwards along the ray, on the opposite side. That is how this rose gets four petals.`
      },
      {
        type: 'check', id: 'plot-negative',
        title: 'Plot a negative distance',
        body: S`A point has $r = -2$ at $\theta = 30^\circ$.`,
        question: S`Which description gives the same point?`,
        answer: {
          kind: 'choice',
          options: [
            { text: S`$r = 2$ at $210^\circ$`, correct: true },
            { text: S`$r = 2$ at $30^\circ$`, feedback: S`That lies on the ray at $30^\circ$. A negative $r$ goes the opposite way.` },
            { text: S`$r = 2$ at $-30^\circ$`, feedback: S`That is a mirror image across the horizontal axis. A negative $r$ goes half way around.` }
          ]
        },
        reveal: S`Two steps backward along the ray at $30^\circ$ lead to distance $2$ in the direction $30^\circ + 180^\circ = 210^\circ$.`
      },
      {
        type: 'discover', id: 'loop',
        title: 'Grow a loop',
        body: S`The limaçon is $r = 1 + m\cos\theta$. Change $m$ until a small loop appears inside.`,
        figure: { widget: 'functions.polar', params: { curve: 'limacon', m: 0.6, theta: 6.283185307179586 }, controls: ['m'] },
        answer: { kind: 'manipulate', goal: { named: 'inner-loop' }, prompt: 'Give the limaçon an inner loop.' },
        reveal: S`The loop appears once $m > 1$. Then $r = 1 + m\cos\theta$ is negative for angles near $\pi$, and those points land on the opposite side.`
      },
      {
        type: 'discover', id: 'sectors',
        title: 'Fill it with sectors',
        body: S`Add sectors and watch their outer edge. The curve is $r = 1 + \cos\theta$. Each piece is a sector of a circle, so its area is easy to find.`,
        figure: { widget: 'calculus.polar-area', params: { curve: 'cardioid', n: 5, share: 0.35 }, controls: ['n'] },
        answer: { kind: 'manipulate', goal: { named: 'close' }, solution: { n: 40 }, prompt: 'Add sectors until their sum is within 3% of the exact area.' },
        reveal: S`Over a narrow angle $r$ barely changes, so a sector of a circle fits the curve well. The exact area is the limit of these sums.`
      },
      {
        type: 'derive', id: 'polar-area',
        title: 'Area in polar form',
        steps: [
          { ask: 'What shape is a thin slice of angle?', text: S`A thin sector of a circle with radius $r$ and angle $d\theta$.`, why: S`$r$ barely changes over a small angle.` },
          { tex: S`dA = \tfrac12 r^2\,d\theta`, why: S`A sector is the fraction $d\theta/2\pi$ of the disk $\pi r^2$.` },
          { ask: 'Add the sectors.', tex: S`A = \tfrac12 \int_\alpha^\beta r(\theta)^2\,d\theta`, why: 'Each angle of the region must be swept once.' }
        ]
      },
      {
        type: 'define', id: 'formulas',
        title: 'Three measurements',
        term: 'Parametric and polar measures',
        symbol: S`$L = \int_a^b \sqrt{x'(t)^2 + y'(t)^2}\,dt$`,
        statement: S`Length adds up speed. The slope is a quotient of velocities, $\dfrac{dy}{dx} = \dfrac{y'}{x'}$. Polar area adds thin sectors, $A = \tfrac12\int_\alpha^\beta r^2\,d\theta$.`,
        hypotheses: [S`$x'$, $y'$, and $r$ are continuous.`, S`For slope, $x' \neq 0$.`, 'The range of the parameter traces the curve once.']
      },
      {
        type: 'counterexample', id: 'twice',
        title: 'Traced twice',
        claim: S`The area inside $r = 4\cos\theta$ is $\tfrac12\int_0^{2\pi} r^2\,d\theta$.`,
        body: S`The curve is a circle of radius $2$ centered at $(2, 0)$. From $0$ to $\pi$ the ray draws it once.`,
        question: 'By what factor is the claim too large?',
        answer: {
          kind: 'number', accept: [2], tolerance: 0,
          verify: () => (0.5 * 16 * Math.PI) / (Math.PI * 2 ** 2),
          feedback: { 4: S`The claim gives $8\pi$. A circle of radius $2$ has area $4\pi$.` }
        },
        reveal: S`The integral gives $8\pi$, while the disk has area $4\pi$. The second half turn retraces the circle with negative $r$.`,
        drops: 'The angle range must trace the region exactly once.'
      },
      {
        type: 'check', id: 'apex',
        title: 'Top of a throw',
        body: S`A ball follows $x = 20t$, $y = 15t - 5t^2$, in meters and seconds. Its highest point is at $t = 1.5$.`,
        question: 'What is its speed there?',
        answer: {
          kind: 'choice',
          options: [
            { text: '20 m/s', correct: true, feedback: S`$y' = 15 - 10t = 0$, leaving $x' = 20$.` },
            { text: '0 m/s', feedback: S`Only the vertical velocity is zero at the top. The ball still moves sideways.` },
            { text: '25 m/s', feedback: S`That is the launch speed, $\sqrt{20^2 + 15^2}$.` }
          ]
        },
        reveal: S`Speed is $\sqrt{x'^2 + y'^2} = \sqrt{20^2 + 0} = 20$ m/s. The model ignores air resistance.`
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read slope and speed from the velocity of a moving point.',
          S`Plot a negative $r$ on the opposite side of the origin.`,
          'Compute polar area with a range that traces the region once.'
        ]
      }
    ]
  });

  register('first-order-differential-equations', {
    objective: S`Read a slope field, solve separable equations, and check a solution against its starting value.`,
    minutes: 10,
    cards: [
      {
        type: 'discover', id: 'rest',
        title: 'Find the still line',
        body: S`Drag the starting point. The equation $y' = 1 - y$ gives a slope at every point, and the curve follows those slopes from your start.`,
        figure: { widget: 'calculus.slope-field', params: { fn: 'cooling', x0: 0.4, y0: 2.8, showEuler: false, restLines: 'hidden' }, controls: [] },
        answer: { kind: 'manipulate', goal: { named: 'rest' }, prompt: 'Start where the solution stays level.' },
        reveal: S`At $y = 1$ the slope is zero, so nothing changes. That constant is an equilibrium. All other solutions approach it.`
      },
      {
        type: 'predict', id: 'logistic',
        title: 'Above the ceiling',
        body: S`Now $y' = y\,(1 - y/2)$. Solutions starting at $0.3$ climb toward $2$. Start at $3.2$ instead.`,
        question: 'What happens?',
        figure: { widget: 'calculus.slope-field', params: { fn: 'logistic', x0: 0, y0: 0.3, showEuler: false, restLines: 'plain' }, controls: [], readout: false },
        answer: {
          kind: 'choice',
          options: [
            { text: 'It falls toward 2', correct: true, feedback: S`Above $2$ the factor $1 - y/2$ is negative, so the slope points down.` },
            { text: 'It keeps rising', feedback: S`At $y = 3.2$ the slope is $3.2 \cdot (1 - 1.6) < 0$.` },
            { text: 'It falls to 0', feedback: S`The line $y = 2$ is itself a solution, and two solutions of this equation never cross.` }
          ]
        },
        then: { set: { y0: 3.2 }, animate: 'glide' },
        reveal: S`Solutions that start just above or just below $2$ are drawn to it. That makes $2$ a stable equilibrium.`
      },
      {
        type: 'idea', id: 'ivp',
        title: 'Rule and start',
        body: S`<p>A differential equation gives the <strong>slope rule</strong>. It has a whole family of solutions.</p><p>An <strong>initial condition</strong> $y(x_0) = y_0$ picks one of them. Together they form an initial value problem.</p>`
      },
      {
        type: 'discover', id: 'euler',
        title: 'Walk in steps',
        body: S`Shorten the step $h$ and watch the broken line. Euler's method follows the slope for one step, then reads it again. The smooth curve is the true solution of $y' = \tfrac35 y$.`,
        figure: { widget: 'calculus.slope-field', params: { fn: 'growth', x0: 2, y0: 0.3, h: 0.8, showEuler: true, restLines: 'hidden' }, controls: ['h'] },
        answer: {
          kind: 'manipulate',
          goal: { all: [{ state: 'error', near: 0, tolerance: 0.1 }, { state: 'x0', near: 2, tolerance: 0.01 }, { state: 'y0', near: 0.3, tolerance: 0.01 }] },
          solution: { h: 0.1, x0: 2, y0: 0.3 },
          prompt: 'Keep the start. Shrink the step until the final error is below 0.1.'
        },
        reveal: S`Smaller steps drift less. Once $h$ is small, halving it roughly halves the error: about $0.09$ at $h = 0.1$ and $0.05$ at $h = 0.05$. Such a method is called first order.`
      },
      {
        type: 'check', id: 'two-steps',
        title: 'Two steps by hand',
        question: S`For $y' = -2y$ with $y(0) = 4$ and $h = 0.25$, what is Euler's estimate of $y(0.5)$?`,
        answer: {
          kind: 'number', accept: [1], tolerance: 0,
          verify: () => [0, 1].reduce(y => y + 0.25 * (-2 * y), 4),
          feedback: {
            2: S`That is after one step. Take a second step from $y = 2$.`,
            0: S`That takes both steps with the first slope. Recompute the slope at $y = 2$.`,
            1.47: S`That is the exact value, $4e^{-1}$. Euler's estimate takes two straight steps of $0.25$.`
          }
        },
        reveal: S`$4 \to 4 - 2 = 2 \to 2 - 1 = 1$. The exact value is $4e^{-1} \approx 1.47$.`
      },
      {
        type: 'derive', id: 'separate',
        title: 'Separate the variables',
        body: S`Solve $y' = ky$ with $y(0) = y_0 > 0$. The figure shows the case $k = \tfrac35$.`,
        figure: { widget: 'calculus.slope-field', params: { fn: 'growth', x0: 0, y0: 0.5, showEuler: false, restLines: 'hidden' }, controls: [], readout: false },
        steps: [
          { ask: S`Move every $y$ to one side.`, tex: S`\frac{dy}{y} = k\,dt`, why: S`Valid while $y \neq 0$.` },
          { tex: S`\ln|y| = kt + C`, why: 'Integrate both sides.' },
          { ask: S`Solve for $y$.`, tex: S`y = A e^{kt}`, why: S`$A = \pm e^C$, and $A = 0$ also solves it.` },
          { tex: S`y = y_0 e^{kt}`, why: 'Put in the starting value.' }
        ]
      },
      {
        type: 'define', id: 'unique',
        title: 'When a solution is unique',
        term: 'Existence and uniqueness',
        statement: S`For $y' = F(x, y)$ with $y(x_0) = y_0$, there is exactly one solution on some interval around $x_0$.`,
        hypotheses: [S`$F$ is continuous near $(x_0, y_0)$.`, S`$\partial F/\partial y$, the derivative of $F$ in $y$ with $x$ held fixed, is continuous there too.`, 'The guarantee is local: the interval may be short.']
      },
      {
        type: 'check', id: 'separable',
        title: 'Run the method',
        question: S`Solve $y' = x/y$ with $y(0) = 3$. Order the steps.`,
        answer: {
          kind: 'order',
          items: [
            S`Rewrite as $y\,dy = x\,dx$.`,
            S`Integrate: $y^2/2 = x^2/2 + C$.`,
            S`Use $y(0) = 3$: $C = 9/2$.`,
            S`Take the positive root: $y = \sqrt{x^2 + 9}$.`
          ],
          feedback: {
            0: 'Separate the variables before integrating.',
            1: 'Integrate before you use the starting value.',
            2: 'Find the constant before you solve for y.'
          }
        },
        reveal: S`The positive root matches $y(0) = 3 > 0$.`
      },
      {
        type: 'check', id: 'factor',
        title: 'An integrating factor',
        body: S`For $y' + 3y = 6$, multiply both sides by $e^{3x}$ so that the left side becomes the derivative of a product.`,
        question: 'Complete the line.',
        answer: {
          kind: 'slots',
          template: S`$\dfrac{d}{dx}\big({0}\, y\big) = {1}$`,
          tiles: ['e^{3x}', '6e^{3x}', '3x', '6'],
          solution: ['e^{3x}', '6e^{3x}'],
          feedback: {
            '1:6': S`Multiply the right side by the factor too.`,
            '0:3x': S`The factor is $e^{\int 3\,dx} = e^{3x}$.`
          }
        },
        reveal: S`Integrating gives $e^{3x}y = 2e^{3x} + C$, so $y = 2 + Ce^{-3x}$.`
      },
      {
        type: 'counterexample', id: 'two-answers',
        title: 'Many solutions',
        claim: S`Every initial value problem has only one solution.`,
        body: S`Take $y' = 2\sqrt{|y|}$ with $y(0) = 0$, for $x \ge 0$.`,
        question: 'Which functions solve it? Pick every one.',
        answer: {
          kind: 'multi',
          options: [
            { text: S`$y = 0$`, correct: true, feedback: S`Both sides are $0$.` },
            { text: S`$y = x^2$`, correct: true, feedback: S`$y' = 2x$ and $2\sqrt{x^2} = 2x$ for $x \ge 0$.` },
            { text: S`$y = 0$ up to $x = 1$, then $y = {(x-1)^2}$`, correct: true, feedback: S`It rests, then leaves. Both pieces have slope $0$ at $x = 1$, so they join smoothly.` },
            { text: S`$y = x$`, feedback: S`$y' = 1$, but $2\sqrt{x}$ is not $1$ for every $x$.` }
          ]
        },
        reveal: S`All three start at $0$. For $y > 0$ the derivative $\partial F/\partial y = 1/\sqrt{y}$ blows up as $y \to 0$, so the theorem does not apply.`,
        drops: S`A continuous $\partial F/\partial y$ guarantees uniqueness. Without it, nothing is promised.`
      },
      {
        type: 'check', id: 'capacitor',
        title: 'A charging capacitor',
        body: S`A capacitor charges from $0$ V by $V' = (9 - V)/2$, with $t$ in milliseconds. In the figure, $y = V/9$ and $x = t/2$.`,
        figure: { widget: 'calculus.slope-field', params: { fn: 'cooling', x0: 0, y0: 0, showEuler: false }, controls: [], readout: false },
        question: S`Estimate $V$ at $t = 2$ ms.`,
        answer: { kind: 'estimate', min: 0, max: 9, step: 0.1, value: 5.7, tolerance: 0.3, unit: 'V', verify: () => 9 * (1 - Math.exp(-1)) },
        hint: S`The gap $9 - V$ decays like $e^{-t/2}$.`,
        reveal: S`$V = 9(1 - e^{-t/2})$, so $V(2) = 9(1 - e^{-1}) \approx 5.7$ V. After one time constant it covers about $63\%$ of the way.`
      },
      {
        type: 'limits', id: 'edges',
        title: 'Check a solution',
        tests: [
          { name: 'Substitute', result: 'Differentiate it and put it back into the equation.' },
          { name: 'Start', result: 'It must give the initial value.' },
          { name: 'Blow-up', result: S`$y' = y^2$, $y(0) = 1$ gives $y = 1/(1-t)$, which ends at $t = 1$.` }
        ]
      },
      {
        type: 'recap', id: 'keep',
        title: 'What you can do now',
        points: [
          'Read equilibria and trends from a slope field.',
          'Solve separable and linear first-order equations.',
          'Say when a solution is unique, and check it by substitution.'
        ]
      }
    ]
  });
})();
