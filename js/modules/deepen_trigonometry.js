/* Deeper practice for trigonometry. See docs/contributor-blueprint.md. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  // Numeric free response: literal answer, independent computation, rounding tolerance.
  const num = (difficulty, question, answer, verify, hint, explanation, tolerance) =>
    ({ difficulty, question, accept: [answer], verify, tolerance: tolerance || 0, placeholder: 'Number', hint: `<p>${hint}</p>`, explanation });
  const part = (question, answer, verify, explanation, tolerance) =>
    ({ question, accept: [answer], verify, tolerance: tolerance || 0, placeholder: 'Number', explanation });
  // Multiple choice: `wrong` is a list of [option, slip]; the right option lands at index `at`.
  const choice = (at, right, wrong) => {
    const options = wrong.map(w => w[0]);
    options.splice(at, 0, right);
    const wrongExplanations = {};
    wrong.forEach((w, i) => { wrongExplanations[i < at ? i : i + 1] = w[1]; });
    return { options, correctIndex: at, wrongExplanations };
  };
  const mc = (difficulty, question, at, right, wrong, hint, correctExplanation) =>
    Object.assign({ difficulty, question, hint: `<p>${hint}</p>`, correctExplanation }, choice(at, right, wrong));
  const plan = (difficulty, scenario, at, right, wrong, explanation) =>
    Object.assign({ difficulty, scenario, explanation }, choice(at, right, wrong));
  const card = (type, front, back) => ({ type, front, back });
  const habit = (check, detail) => ({ check, detail });
  const counter = (claim, breaks, lesson) => ({ claim, breaks, lesson });

  window.DeepenContent.add('trigonometry', {
    'unit-circle': {
      freeResponse: [
        num('hard', S`A wheel of radius 0.35 m rolls without slipping and turns through 40 radians. How far does its center move, in meters?`, 14, () => 0.35 * 40,
          'Rolling lays the arc on the ground.', S`$s = r\theta = 0.35 \cdot 40 = 14$ m. The angle must be in radians.`)
      ],
      strategySelect: [
        plan('medium', S`You need $\sin 510^\circ$ without a calculator.`, 2,
          S`Subtract $360^\circ$, then use the reference angle and the quadrant sign.`, [
            [S`Use $\sin 510^\circ = 510 \sin 1^\circ$.`, S`Sine is not linear in the angle.`],
            [S`Draw a right triangle with an angle of $510^\circ$.`, S`A right triangle cannot hold an angle that large.`],
            [S`Take the reference angle and always keep it positive.`, S`The sign depends on the quadrant, so it must be checked.`]
          ], S`$510^\circ - 360^\circ = 150^\circ$, so the value is $\sin 30^\circ = \frac{1}{2}$.`)
      ],
      flashCards: [
        card('define', S`How does the unit circle define $\cos\theta$ and $\sin\theta$?`, S`They are the coordinates of the point reached by turning $\theta$ from $(1, 0)$, counterclockwise for positive $\theta$.`),
        card('use', S`How do you find an arc length from an angle?`, S`$s = r\theta$ with $\theta$ in radians.`),
        card('why', S`Why does sine repeat every $2\pi$?`, S`A full turn returns to the same point on the circle.`)
      ],
      verificationHabits: [
        habit('Sign', S`Name the quadrant and check the sign of each coordinate.`),
        habit('Special value', S`Compare with $0$, $\frac{\pi}{2}$, $\pi$, and $\frac{3\pi}{2}$, where values are 0 or $\pm 1$.`),
        habit('Domain', S`Sine and cosine stay in $[-1, 1]$ for real angles. A larger value signals an error.`),
        habit('Dimensions', S`Use radians in $s = r\theta$. A degree measure in that formula is off by a factor of $\frac{180}{\pi}$.`)
      ],
      counterexamples: [
        counter(S`$\sin\theta = \frac{1}{2}$ forces $\theta = 30^\circ$.`, S`$\sin 150^\circ = \frac{1}{2}$ too.`, S`A sine value fixes the height of a point, and two points on the circle usually share it.`),
        counter(S`$\tan\theta$ is defined for every angle.`, S`At $\theta = 90^\circ$ the point is $(0, 1)$, and $\frac{1}{0}$ is undefined.`, S`Tangent requires $\cos\theta \neq 0$.`)
      ]
    },

    'trig-identities': {
      freeResponse: [
        num('hard', S`Solve $\sin^2 x + \sin x = 0$ on $[0, 2\pi)$. How many solutions are there?`, 3, () => [0, Math.PI, 3 * Math.PI / 2].filter(x => Math.abs(Math.sin(x) ** 2 + Math.sin(x)) < 1e-12).length,
          'Factor. Do not divide by the sine.', S`$\sin x (\sin x + 1) = 0$ gives $x = 0, \pi, \frac{3\pi}{2}$. Dividing by $\sin x$ would lose two of them.`)
      ],
      strategySelect: [
        plan('medium', S`You must simplify $\frac{\sin x}{1 + \cos x}$ into a half angle form, where $\cos x \neq -1$.`, 1,
          S`Write $\sin x$ and $\cos x$ with double angle formulas in $x/2$.`, [
            [S`Cancel $\sin x$ with $\cos x$.`, S`They are different functions and neither is a factor of the whole denominator.`],
            [S`Replace $1 + \cos x$ by $\sin^2 x$.`, S`The identity is $1 - \cos^2 x = \sin^2 x$.`],
            [S`Split into $\frac{\sin x}{1} + \frac{\sin x}{\cos x}$.`, S`A sum in a denominator cannot be split.`]
          ], S`$\frac{2\sin(x/2)\cos(x/2)}{2\cos^2(x/2)} = \tan\frac{x}{2}$.`)
      ],
      flashCards: [
        card('define', S`What is a trigonometric identity?`, S`An equation that holds for every value in the common domain of both sides.`),
        card('use', S`State the three forms of $\cos 2\theta$.`, S`$\cos^2\theta - \sin^2\theta = 2\cos^2\theta - 1 = 1 - 2\sin^2\theta$.`),
        card('contrast', S`Identity or equation: $\sin x = \cos x$?`, S`An equation. It holds only at special angles such as $\frac{\pi}{4}$.`)
      ],
      verificationHabits: [
        habit('Special value', S`Test both sides at $x = \frac{\pi}{6}$. Zero and $\frac{\pi}{2}$ can hide errors.`),
        habit('Domain', S`State where denominators are not 0.`),
        habit('Symmetry', S`Replace $x$ by $-x$. If one side of an identity is odd or even, the other side must be too.`)
      ],
      counterexamples: [
        counter(S`$\sin(a + b) = \sin a + \sin b$.`, S`With $a = b = \frac{\pi}{2}$ the left side is 0 and the right side is 2.`, S`Sine is not additive. Use the sum formula.`),
        counter(S`$\sqrt{1 - \cos^2 x} = \sin x$ for all $x$.`, S`At $x = \frac{3\pi}{2}$ the root is 1 and the sine is $-1$.`, S`The square root is never negative. The result is $|\sin x|$.`)
      ]
    },

    'law-sines-cosines': {
      exercises: [
        mc('medium', S`A triangle has sides 5, 8, and an included angle of $120^\circ$. What is the third side squared?`, 2, S`$129$`, [
          [S`$49$`, S`$\cos 120^\circ = -\frac{1}{2}$, so the last term adds 40. It was subtracted.`],
          [S`$89$`, S`This drops the term $-2ab\cos C$, which vanishes only at $90^\circ$.`],
          [S`$169$`, S`This squares the sum of the sides, which assumes the angle is $180^\circ$.`]
        ], 'Apply the Law of Cosines.', S`$25 + 64 - 2 \cdot 5 \cdot 8 \cdot (-\tfrac{1}{2}) = 129$.`),
        mc('hard', S`Given $A = 30^\circ$, $a = 6$, and $b = 12$, how many triangles exist?`, 1, S`Exactly one, with a right angle at $B$`, [
          [S`Two`, S`Two need $b \sin A \lt a \lt b$. Here $a$ equals $b \sin A$.`],
          [S`None`, S`None needs $a \lt b \sin A = 6$.`],
          [S`Infinitely many`, S`Two sides and a non-included angle fix at most two triangles.`]
        ], 'Compare $a$ with $b \\sin A$.', S`$\sin B = \frac{12 \cdot 0.5}{6} = 1$, so $B = 90^\circ$.`)
      ],
      freeResponse: [
        num('hard', S`Two observers stand 100 m apart on level ground. A balloon floats above the segment that joins them. They see it at elevation angles of $45^\circ$ and $60^\circ$. How high is it, to the nearest meter?`, 63, () => 100 / (1 / Math.tan(Math.PI / 4) + 1 / Math.tan(Math.PI / 3)),
          'Each observer’s horizontal distance is the height divided by the tangent.', S`$h \left(1 + \frac{1}{\sqrt{3}}\right) = 100$ gives $h \approx 63$ m.`, 0.5)
      ],
      strategySelect: [
        plan('medium', S`You know two angles and the side between them and want another side.`, 0,
          S`Find the third angle, then use the Law of Sines.`, [
            [S`Start with the Law of Cosines.`, S`It needs two sides, and only one is known.`],
            [S`Assume a right triangle.`, S`Nothing states that any angle is $90^\circ$.`],
            [S`Use Heron's formula.`, S`Heron's formula needs all three sides.`]
          ], S`Angles sum to $180^\circ$, and the known side now has its opposite angle.`)
      ],
      flashCards: [
        card('define', S`State the area formula from two sides and the included angle.`, S`$K = \frac{1}{2} ab \sin C$.`),
        card('use', S`How do you avoid the ambiguity when solving for an angle from three sides?`, S`Use the Law of Cosines. It returns one angle in $(0^\circ, 180^\circ)$.`),
        card('why', S`Why is the Pythagorean theorem a special case of the Law of Cosines?`, S`At $C = 90^\circ$ the cosine is 0, so the last term vanishes.`)
      ],
      verificationHabits: [
        habit('Limiting case', S`At $C = 90^\circ$ your formula must give the Pythagorean theorem.`),
        habit('Order of magnitude', S`The longest side faces the largest angle.`),
        habit('Failure condition', S`Each side must be shorter than the sum of the other two, and every sine must lie in $[-1, 1]$.`)
      ],
      counterexamples: [
        counter(S`Knowing two sides and any angle fixes the triangle.`, S`With $A = 30^\circ$, $a = 7$, $b = 10$, both $B \approx 45.6^\circ$ and $B \approx 134.4^\circ$ work.`, S`The angle must lie between the two sides to guarantee one triangle.`),
        counter(S`The angle found from $\sin B = 0.8$ is always acute.`, S`$\sin 126.9^\circ \approx 0.8$ as well.`, S`An inverse sine returns only the acute choice. Test the supplement.`)
      ]
    },

    'trig-graphs-inverse': {
      exercises: [
        mc('medium', S`Which function has amplitude 2, period $\pi$, and midline $y = -1$?`, 3, S`$y = 2\cos(2x) - 1$`, [
          [S`$y = 2\cos(\pi x) - 1$`, S`This has period $\frac{2\pi}{\pi} = 2$, not $\pi$.`],
          [S`$y = 2\cos(\tfrac{x}{2}) - 1$`, S`This period is $4\pi$. The coefficient is $\frac{2\pi}{\text{period}}$.`],
          [S`$y = -\cos(2x) + 2$`, S`Amplitude and midline are exchanged.`]
        ], 'Amplitude is $|A|$, period is $\\frac{2\\pi}{|B|}$, midline is $y = D$.', S`$A = 2$, $B = 2$, $D = -1$.`),
        mc('hard', S`What is $\arcsin(\sin(5\pi/6))$?`, 1, S`$\frac{\pi}{6}$`, [
          [S`$\frac{5\pi}{6}$`, S`Arcsine returns values only in $[-\frac{\pi}{2}, \frac{\pi}{2}]$.`],
          [S`$-\frac{\pi}{6}$`, S`The sine of $\frac{5\pi}{6}$ is positive, so the output is positive.`],
          [S`Undefined`, S`The input to arcsine is $\frac{1}{2}$, which is allowed.`]
        ], 'First evaluate the inner sine, then pick the principal angle.', S`$\sin\frac{5\pi}{6} = \frac{1}{2}$ and $\arcsin\frac{1}{2} = \frac{\pi}{6}$.`),
        mc('medium', S`Where are the vertical asymptotes of $y = \tan x$? Here $k$ stands for every integer.`, 0, S`$x = \frac{\pi}{2} + k\pi$`, [
          [S`$x = k\pi$`, S`Those are the zeros of tangent.`],
          [S`$x = 2k\pi$`, S`Cosine equals 1 there, so tangent is 0.`],
          [S`$x = \frac{\pi}{2} + 2k\pi$ only`, S`Cosine is also 0 at $\frac{3\pi}{2}$, so the spacing is $\pi$.`]
        ], 'Find where $\\cos x = 0$.', S`$\tan x = \frac{\sin x}{\cos x}$ is undefined where $\cos x = 0$.`),
        mc('easy', S`What is the range of $y = 5\sin x + 2$?`, 2, S`$[-3, 7]$`, [
          [S`$[-5, 5]$`, S`The vertical shift of 2 was left out.`],
          [S`$[-1, 1]$`, S`This is the range of $\sin x$ before scaling.`],
          [S`$[2, 7]$`, S`The wave also goes 5 below the midline.`]
        ], 'The values run from midline minus amplitude to midline plus amplitude.', S`$2 - 5 = -3$ and $2 + 5 = 7$.`)
      ],
      freeResponse: [
        num('easy', S`What is the amplitude of $y = -6\sin(x) + 1$?`, 6, () => Math.abs(-6), 'Amplitude is never negative.', S`$|-6| = 6$.`),
        num('easy', S`A wave has maximum 9 and minimum 1. What is its amplitude?`, 4, () => (9 - 1) / 2, 'Take half the total height.', S`$\frac{9 - 1}{2} = 4$.`),
        num('easy', S`Find the period of $y = \cos\left(\frac{\pi}{6} x\right)$.`, 12, () => 2 * Math.PI / (Math.PI / 6), S`The period is $\frac{2\pi}{B}$.`, S`$\frac{2\pi}{\pi/6} = 12$.`),
        num('medium', S`Find the phase shift of $y = \sin(4x - 8)$, the distance moved right.`, 2, () => 8 / 4, 'Factor out the coefficient of $x$.', S`$4x - 8 = 4(x - 2)$, so the shift is 2.`),
        num('medium', S`Evaluate $\arctan(1)$ in degrees.`, 45, () => Math.atan(1) * 180 / Math.PI, S`Find the angle in $(-90^\circ, 90^\circ)$.`, S`$\tan 45^\circ = 1$.`),
        num('medium', S`Evaluate $\cos(\arcsin(0.6))$ as a decimal.`, 0.8, () => Math.sqrt(1 - 0.6 ** 2), 'Draw a right triangle with opposite 3 and hypotenuse 5.', S`The adjacent side is 4, so the cosine is $0.8$. The range of arcsine makes it nonnegative.`),
        num('medium', S`Water depth is $d(t) = 3\cos\left(\frac{\pi}{6} t\right) + 7$ meters with $t$ in hours. What is the depth at $t = 4$?`, 5.5, () => 3 * Math.cos(Math.PI / 6 * 4) + 7, S`Evaluate the angle $\frac{2\pi}{3}$.`, S`$3 \cdot (-\tfrac{1}{2}) + 7 = 5.5$ m.`),
        num('hard', S`For the same tide $d(t) = 3\cos\left(\frac{\pi}{6} t\right) + 7$, at what first time $t$ in $[0, 12]$ is the depth at its minimum?`, 6, () => Math.PI / (Math.PI / 6), 'The minimum occurs where the cosine equals $-1$.', S`$\frac{\pi}{6} t = \pi$ gives $t = 6$.`),
        num('hard', S`A ramp rises 1 m over 8 m of horizontal run. Find its angle with the ground in degrees, to 3 significant figures.`, 7.13, () => Math.atan(1 / 8) * 180 / Math.PI, S`Use $\arctan$ of rise over run.`, S`$\arctan(0.125) \approx 7.13^\circ$.`, 0.005),
        num('hard', S`Evaluate $\arccos(\cos(4))$ with angles in radians, to 3 significant figures.`, 2.28, () => Math.acos(Math.cos(4)), S`4 lies outside $[0, \pi]$, so find the angle in that interval with the same cosine.`, S`$\cos 4 = \cos(2\pi - 4)$, and $2\pi - 4 \approx 2.28$ lies in the principal range.`, 0.005),
        num('hard', S`How many solutions does $\cos x = 0.5$ have on $[0, 4\pi]$? A calculator gives only one value of $\arccos$.`, 4, () => [1, 5, 7, 11].map(k => k * Math.PI / 3).filter(x => Math.abs(Math.cos(x) - 0.5) < 1e-12 && x <= 4 * Math.PI).length, 'Use symmetry and then add a period.', S`In each period there are two, $\frac{\pi}{3}$ and $\frac{5\pi}{3}$, so four in all.`)
      ],
      multiPart: [
        {
          difficulty: 'hard',
          question: S`A Ferris wheel seat has height $h(t) = 12 - 10\cos\left(\frac{\pi}{20} t\right)$ meters after $t$ seconds.`,
          parts: [
            part(S`What is the period in seconds?`, 40, () => 2 * Math.PI / (Math.PI / 20), S`$\frac{2\pi}{\pi/20} = 40$.`),
            part(S`What is the greatest height in meters?`, 22, () => 12 + 10, S`The cosine reaches $-1$.`),
            part(S`At what first time is the height 17 m, to 3 significant figures?`, 13.3, () => 20 / Math.PI * Math.acos((12 - 17) / 10), S`$\cos\left(\frac{\pi t}{20}\right) = -\frac{1}{2}$ gives $t = \frac{40}{3} \approx 13.3$.`, 0.05),
            part(S`Check by symmetry: what is the next time the height is 17 m, to 3 significant figures?`, 26.7, () => 40 - 40 / 3, S`The motion mirrors about $t = 20$, so $t = 40 - 13.3 = 26.7$.`, 0.05)
          ],
          completionMessage: S`Period, extremes, and symmetry give every crossing time from one inverse cosine.`
        }
      ],
      strategySelect: [
        plan('medium', S`A table of a periodic signal shows highest value 30, lowest 10, with successive highest values at $t = 2$ and $t = 10$. You need a model.`, 2,
          S`Use $y = 10\cos\left(\frac{2\pi}{8}(t - 2)\right) + 20$.`, [
            [S`Use amplitude 30 and midline 10.`, S`Amplitude is half the range and the midline is the average.`],
            [S`Use period 2.`, S`The period is the gap between successive maxima, which is 8.`],
            [S`Use $y = 10\cos\left(\frac{2\pi}{8} t\right) + 20$.`, S`This peaks at $t = 0$ and $t = 8$, not at $t = 2$ and $t = 10$.`]
          ], S`A cosine peaks when its input is 0, so shifting by 2 matches the first maximum.`)
      ],
      flashCards: [
        card('define', S`What are the amplitude and midline of a sinusoid?`, S`The amplitude is half the difference of the maximum and minimum. The midline is their average.`),
        card('use', S`How do you find all solutions of $\sin x = c$ with $|c| \leq 1$?`, S`Take $\alpha = \arcsin c$. Then $x = \alpha + 2k\pi$ or $x = \pi - \alpha + 2k\pi$.`),
        card('why', S`Why must sine be restricted before it has an inverse?`, S`It repeats values, so it is not one-to-one until limited to $[-\frac{\pi}{2}, \frac{\pi}{2}]$.`)
      ],
      verificationHabits: [
        habit('Special value', S`Evaluate the model at $t = 0$ and at one peak.`),
        habit('Domain', S`Arcsine and arccosine need inputs in $[-1, 1]$.`),
        habit('Symmetry', S`A sinusoid mirrors about each maximum and minimum.`),
        habit('Order of magnitude', S`Read the period from the graph and compare it with $\frac{2\pi}{|B|}$.`)
      ],
      counterexamples: [
        counter(S`$\arcsin(\sin x) = x$ for every $x$.`, S`For $x = \pi$, $\arcsin(\sin\pi) = 0$.`, S`The identity holds only on $[-\frac{\pi}{2}, \frac{\pi}{2}]$.`),
        counter(S`A larger $B$ in $\sin(Bx)$ gives a longer period.`, S`$\sin(4x)$ has period $\frac{\pi}{2}$, shorter than the $2\pi$ of $\sin x$.`, S`The period is $\frac{2\pi}{|B|}$, so it shrinks as $|B|$ grows.`)
      ]
    }
  });
})();
