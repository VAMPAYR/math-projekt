/* Deeper practice for mathematical-meaning. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  /* Small builders. Wrong explanations are listed in option order, with null at the correct option. */
  const p = text => `<p>${text}</p>`;
  const wrong = list => list.reduce((map, text, i) => { if (text) map[i] = text; return map; }, {});
  const F = (difficulty, question, answer, tolerance, verify, hint, explanation) =>
    ({ difficulty, question, accept: [answer], tolerance, verify, placeholder: 'Number', hint: p(hint), explanation });
  const M = (difficulty, question, options, correctIndex, hint, correctExplanation, wrongs) =>
    ({ difficulty, question, options, correctIndex, hint: p(hint), correctExplanation, wrongExplanations: wrong(wrongs) });
  const P = (question, answer, tolerance, verify, explanation) =>
    ({ question, accept: [answer], tolerance, verify, placeholder: 'Number', explanation });
  const Chain = (difficulty, question, parts, completionMessage) => ({ difficulty, question, parts, completionMessage });
  const T = (difficulty, scenario, options, correctIndex, explanation, wrongs) =>
    ({ difficulty, scenario, options, correctIndex, explanation, wrongExplanations: wrong(wrongs) });
  const card = (front, back) => ({ type: /^Why/.test(front) ? 'why' : /^How/.test(front) ? 'how' : 'define', front, back });
  const habit = (check, detail) => ({ check, detail });
  const counter = (claim, breaks, lesson) => ({ claim, breaks, lesson });

  window.DeepenContent.add('mathematical-meaning', {
    'operations-and-quantities': {
      freeResponse: [
        F('easy', S`A crate holds $4$ rows of $9$ jars, and each jar contains $250$ grams of honey. Enter the total mass of honey in kilograms.`, 9, 0, () => 4 * 9 * 250 / 1000,
          'Count the jars first, then give each jar its mass.', S`There are $4 \times 9 = 36$ jars. Their honey has mass $36 \times 0.25\ \text{kg} = 9\ \text{kg}$.`),
        F('easy', S`A thermometer reads $-7$ degrees Celsius at dawn and $5$ degrees Celsius at noon. Enter the signed change in degrees, taking a rise as positive.`, 12, 0, () => 5 - (-7),
          'A change is the final value minus the initial value.', S`The change is $5 - (-7) = 12$ degrees. The positive sign records a rise.`),
        F('medium', S`A school must move $47$ students in vans that each carry $8$ students. Enter the smallest number of vans that moves everyone in one trip.`, 6, 0, () => Math.ceil(47 / 8),
          'The quotient answers a question, and the story decides how to treat the remainder.', S`$47 \div 8 = 5.875$. Five vans leave $7$ students behind, so you need $6$ vans. Here the context requires rounding up.`),
        F('medium', S`A pump adds $6$ liters of water per minute to a tank with vertical sides and a floor $2.5$ m by $1.2$ m. Enter the rise of the water level in centimeters per minute.`, 0.2, 0.001, () => (6 / 1000) / (2.5 * 1.2) * 100,
          'Volume per minute divided by floor area gives height per minute. Use matching length units.', S`$6$ liters per minute is $0.006\ \text{m}^3$ per minute. Dividing by the floor area $3\ \text{m}^2$ gives $0.002$ m per minute, which is $0.2$ cm per minute.`),
        F('hard', S`A car uses $6$ liters of fuel per $100$ km. A volume divided by a length is an area. Enter that area in square millimeters.`, 0.06, 0.0005, () => (6 * 1e6) / (100 * 1e6),
          'Write both the volume and the distance in millimeter units. One liter is one million cubic millimeters.', S`$6$ liters is $6 \times 10^6\ \text{mm}^3$ and $100$ km is $10^8$ mm. The quotient is $0.06\ \text{mm}^2$. It is the cross-section of the thread of fuel the car would have to collect as it drives.`),
        F('hard', S`A gas sits at $10$ degrees Celsius. At what Celsius temperature is its absolute (kelvin) temperature twice as large? Use $T_K = T_C + 273.15$ and round to the nearest degree.`, 293, 0.5, () => 2 * (10 + 273.15) - 273.15,
          'Doubling is meaningful on a scale whose zero means none of the quantity.', S`Convert first: $10 + 273.15 = 283.15$ K. Double it to $566.3$ K, then convert back to $293.15$ degrees Celsius, about $293$. Doubling the Celsius number to $20$ would double a distance from an arbitrary zero.`)
      ],
      exercises: [
        M('easy', S`Each batch of flatbread uses $\tfrac{3}{4}$ cup of flour. Which expression gives the number of full batches that $6$ cups can make?`,
          [S`$6 \times \tfrac{3}{4}$`, S`$6 \div \tfrac{3}{4}$`, S`$\tfrac{3}{4} \div 6$`, S`$6 - \tfrac{3}{4}$`], 1, 'Ask how many portions of this size fit into the total.',
          S`This is measurement division: $6 \div \tfrac{3}{4} = 8$ batches.`,
          [S`This gives the flour needed for six batches, $4.5$ cups. It multiplies where you must measure how many portions fit.`, null, S`This reverses the dividend and divisor. It gives $\tfrac{1}{8}$, one batch of flour as a fraction of the total.`, 'This removes one batch worth of flour once. It does not count how many batches fit.']),
        M('medium', S`Why does $0 \div 0$ have no value in ordinary real arithmetic?`,
          [S`Because $0 \cdot q = 0$ has no solution`, S`Because the answer is infinitely large`, S`Because $0 \cdot q = 0$ holds for every real $q$, so no single quotient is selected`, S`Because every number divided by itself is $1$, which contradicts $0$`], 2,
          'Division asks for the number that, multiplied by the divisor, gives the dividend.', 'A quotient must be one specific number. Every real number passes the multiplication test here, so the test selects none.',
          [S`Every $q$ solves $0 \cdot q = 0$. The case with no solution is a nonzero number divided by zero.`, 'Infinity is not a real number, and no size argument selects it here.', null, 'The rule that a number divided by itself is one assumes the number is nonzero. It cannot be applied to zero.']),
        M('medium', S`A shop blends $2$ kg of rice costing $3$ USD per kg with $6$ kg costing $5$ USD per kg. Which expression gives the price per kilogram of the blend at cost?`,
          [S`$\dfrac{3+5}{2}$`, S`$\dfrac{2 \cdot 3 + 6 \cdot 5}{2 + 6}$`, S`$\dfrac{3}{2} + \dfrac{5}{6}$`, S`$\dfrac{2 \cdot 3 + 6 \cdot 5}{2}$`], 1, 'Price per kilogram means total money divided by total kilograms.',
          S`Total cost is $36$ USD for $8$ kg, so the blend costs $4.50$ USD per kg.`,
          ['This averages the two prices with equal weight and ignores that there is three times as much of the dearer rice.', null, 'This divides each price by a mass, which gives units of money per square kilogram.', 'This divides the total cost by the number of ingredients, not by the number of kilograms.']),
        M('hard', S`An object falls from rest through height $h$ with gravitational acceleration $g$, ignoring air. Which formula for the fall time has the unit of seconds and gives a longer time for a greater height?`,
          [S`$2h/g$`, S`$\sqrt{2gh}$`, S`$\sqrt{g/(2h)}$`, S`$\sqrt{2h/g}$`], 3, S`Write $h$ in meters and $g$ in meters per second squared.`,
          S`$h/g$ has unit $\text{s}^2$, so its square root is a time, and it grows with $h$.`,
          [S`$2h/g$ has unit seconds squared. It needs a square root.`, S`$\sqrt{2gh}$ has unit meters per second. It is the impact speed.`, S`$\sqrt{g/(2h)}$ has unit one per second and shrinks as the height grows.`, null])
      ],
      multiPart: [
        Chain('medium', S`A rectangular pool is $8$ m long, $4$ m wide, and is to be filled to a depth of $1.5$ m. A hose delivers $40$ liters per minute. Water costs $2.50$ USD per cubic meter.`, [
          P('Enter the volume of water in cubic meters.', 48, 0, () => 8 * 4 * 1.5, S`Three lengths multiply to a volume: $8 \times 4 \times 1.5 = 48\ \text{m}^3$.`),
          P('Enter the filling time in hours.', 20, 0, () => 48 * 1000 / 40 / 60, S`$48{,}000$ liters at $40$ liters per minute takes $1200$ minutes, or $20$ hours.`),
          P('Enter the cost of the water in USD.', 120, 0, () => 48 * 2.5, S`$48\ \text{m}^3 \times 2.50\ \text{USD/m}^3 = 120$ USD. Cubic meters cancel.`),
          P('Check by scaling: a second pool has every length doubled and uses the same hose. Enter its filling time in hours.', 160, 0, () => (16 * 8 * 3) * 1000 / 40 / 60, S`Doubling three lengths multiplies the volume by $8$, so the time is $8 \times 20 = 160$ hours.`)
        ], 'You carried units from geometry to a rate to a cost, then tested the chain with a scaling law.')
      ],
      strategySelect: [
        T('medium', S`You have a mass in kilograms and a density in kilograms per cubic meter. You need a volume and cannot recall whether to multiply or divide.`,
          ['Choose the operation whose units reduce to cubic meters', 'Multiply, since both numbers describe the same object', 'Divide the larger number by the smaller number', 'Add them and attach the unit cubic meters'], 0,
          S`$\text{kg} \div (\text{kg/m}^3) = \text{m}^3$. The units decide the operation before any arithmetic.`,
          [null, S`Multiplying gives $\text{kg}^2/\text{m}^3$, which is not a volume.`, 'The sizes of the numbers depend on the chosen units, so they cannot decide which quantity divides which.', 'Quantities with different units cannot be added.'])
      ],
      flashCards: [
        card('When may two quantities be added?', 'When they measure the same kind of quantity in matching units. Convert units first if needed.'),
        card('What does the sign of a signed change tell you?', 'Its direction relative to your chosen positive sense. The change is final value minus initial value.'),
        card('How can units choose an operation?', 'Write the units of each given. Pick the product or quotient whose units match what you want.')
      ],
      verificationHabits: [
        habit('Dimensions', 'Cancel units line by line. The leftover unit must be the unit of the quantity you were asked for.'),
        habit('Sign', 'Say in words what a positive and a negative result would mean before you accept the sign.'),
        habit('Order of magnitude', 'Round each number to one significant figure and confirm that the result lands near your answer.')
      ],
      counterexamples: [
        counter('Multiplying two positive numbers gives a result larger than either one.', S`$0.5 \times 0.4 = 0.2$, which is smaller than both factors.`, 'The claim needs both factors to exceed 1. A factor between 0 and 1 shrinks a positive quantity.')
      ]
    },

    'equality-inverses': {
      freeResponse: [
        F('easy', S`Solve $4x - 7 = 2x + 9$.`, 8, 0, () => (9 + 7) / (4 - 2), 'Apply the same reversible operation to both sides.', S`Subtract $2x$ and add $7$ to get $2x = 16$, so $x = 8$. Each step is reversible.`),
        F('easy', S`For $f(x) = 3x - 5$, find $f^{-1}(16)$.`, 7, 0, () => (16 + 5) / 3, 'The inverse asks which input produces the output.', S`Solve $3x - 5 = 16$: add $5$, then divide by $3$, giving $x = 7$.`),
        F('medium', S`Which real number is never an output of $f(x) = \dfrac{2x + 1}{x - 4}$, for $x \ne 4$?`, 2, 0, () => Array.from({ length: 21 }, (_, i) => i - 10).find(y => 2 - y * 1 === 0), S`Set the output equal to $y$ and solve for $x$. Look for the value of $y$ that blocks the last step.`, S`$y(x - 4) = 2x + 1$ gives $(y - 2)x = 4y + 1$. For $y \ne 2$ you can divide and find the input. At $y = 2$ the equation reads $0 = 9$, so no input produces $2$.`),
        F('medium', S`Find the sum of all real solutions of $|2x - 1| = x + 4$.`, 4, 0, () => (4 + 1) / (2 - 1) + (1 - 4) / (2 + 1), 'Split by the sign of the expression inside the bars, then check each result.', S`$2x - 1 = x + 4$ gives $x = 5$. $1 - 2x = x + 4$ gives $x = -1$. Both make $x + 4$ nonnegative, so the sum is $4$.`),
        F('hard', S`Solve $\log_2 x + \log_2 (x - 6) = 4$ over the reals.`, 8, 0, () => (6 + Math.sqrt(36 + 4 * 16)) / 2, 'Combining logarithms widens the set of allowed inputs. Note the original domain first.', S`The domain is $x \gt 6$. Combining gives $x(x-6) = 16$, with roots $8$ and $-2$. The root $-2$ is outside the domain, so $x = 8$.`),
        F('hard', S`A ball's height is $h(t) = 20t - 5t^2$ meters after $t$ seconds. It is $15$ m high twice. Enter the number of seconds between those two moments.`, 2, 0, () => Math.sqrt(20 * 20 - 4 * 5 * 15) / 5, 'Height does not determine time: the rule is not one-to-one.', S`$20t - 5t^2 = 15$ becomes $t^2 - 4t + 3 = 0$, so $t = 1$ or $t = 3$. The times differ by $2$ seconds: once rising, once falling.`)
      ],
      exercises: [
        M('easy', S`Which step on $(x-2)(x+1) = 5(x-2)$ is certain to keep the solution set unchanged?`,
          [S`Divide both sides by $x - 2$`, 'Square both sides', S`Subtract $5(x-2)$ from both sides`, S`Multiply both sides by $x$`], 2, 'Look for a step you can always undo.',
          S`Subtraction is reversible by adding back. It gives $(x-2)(x-4) = 0$, so $x = 2$ or $x = 4$.`,
          [S`This assumes $x - 2 \ne 0$. It leaves $x + 1 = 5$, so only $x = 4$ survives and the solution $x = 2$ is lost.`, S`Squaring can create candidates where the two sides had opposite signs. Here it adds $x = -6$.`, null, S`Multiplying by $x$ adds the candidate $x = 0$, which does not solve the original equation.`]),
        M('medium', S`Which implication holds for all real numbers $a$, $b$, and $c$?`,
          [S`If $a^2 = b^2$, then $a = b$`, S`If $a = b$, then $a^2 = b^2$`, S`If $ac = bc$, then $a = b$`, S`If $a \lt b$, then $a^2 \lt b^2$`], 1, 'Applying a function to equal inputs gives equal outputs. The reverse needs more.',
          'Squaring is a function, so equal inputs give equal squares.',
          [S`$a = 3$ and $b = -3$ have equal squares and are different.`, null, S`With $c = 0$, $a = 1$ and $b = 2$ give $ac = bc$.`, S`$-3 \lt 1$, yet $9 \gt 1$. Squaring does not preserve order for negative numbers.`]),
        M('medium', S`On the domain $x \le 1$, the function $f(x) = (x-1)^2$ is one-to-one. Which formula is its inverse for $y \ge 0$?`,
          [S`$f^{-1}(y) = 1 - \sqrt{y}$`, S`$f^{-1}(y) = 1 + \sqrt{y}$`, S`$f^{-1}(y) = \sqrt{y} - 1$`, S`$f^{-1}(y) = 1 \pm \sqrt{y}$`], 0, 'The inverse must return values in the original domain.',
          S`Since $x - 1 \le 0$, $\sqrt{y} = 1 - x$, so $x = 1 - \sqrt{y}$.`,
          [null, S`This returns inputs with $x \ge 1$, the other branch.`, S`This has the sign of $1$ reversed. At $y = 0$ it gives $-1$, but the input with $f(x) = 0$ is $1$.`, 'A function returns one value. Two signs describe both branches, which the domain restriction rules out.']),
        M('hard', S`Solve $\dfrac{x}{x-3} = \dfrac{3}{x-3} + 2$ over the reals.`,
          [S`$x = 3$`, S`Every real $x$ except $3$`, S`$x = -3$`, 'There is no real solution'], 3, 'Record which values make a denominator zero before clearing it.',
          S`Multiplying by $x - 3$ gives $x = 2x - 3$, so $x = 3$. That value is excluded, so nothing solves the equation.`,
          [S`$x = 3$ makes both denominators zero, so it cannot be substituted.`, S`For $x \ne 3$ the equation reduces to $1 = 2$ after moving the fraction: $\tfrac{x-3}{x-3} = 2$. It is never true.`, S`At $x = -3$ the left side is $\tfrac{1}{2}$ and the right side is $\tfrac{3}{2}$.`, null])
      ],
      multiPart: [
        Chain('hard', S`You will solve $\sqrt{3x + 4} = x - 2$ and account for every candidate.`, [
          P(S`A square root is never negative. Enter the smallest $x$ the right side allows.`, 2, 0, () => Array.from({ length: 21 }, (_, i) => i - 10).find(x => x - 2 >= 0), S`The right side must satisfy $x - 2 \ge 0$, so $x \ge 2$.`),
          P('Square both sides and enter the larger candidate.', 7, 0, () => (7 + Math.sqrt(49)) / 2, S`$3x + 4 = x^2 - 4x + 4$ gives $x^2 - 7x = 0$, so the candidates are $0$ and $7$.`),
          P(S`Test the smaller candidate: enter the left side minus the right side at $x = 0$.`, 4, 0, () => Math.sqrt(3 * 0 + 4) - (0 - 2), S`The left side is $2$ and the right side is $-2$, a gap of $4$. Squaring hid the sign, so $0$ is extraneous.`),
          P(S`Check the surviving solution: enter the common value of both sides at $x = 7$.`, 5, 0, () => Math.sqrt(3 * 7 + 4), S`Both sides equal $5$, so $x = 7$ is the only solution.`)
        ], 'You found the domain, solved the wider equation, and removed the candidate that squaring created.')
      ],
      strategySelect: [
        T('medium', S`You need all real solutions of $x^3 = 4x$.`,
          [S`Divide both sides by $x$, then take square roots`, 'Take the cube root of both sides and stop', S`Move everything to one side and factor out $x$`, 'Square both sides to make the powers even'], 2,
          S`$x(x-2)(x+2) = 0$ shows all three solutions $-2$, $0$, and $2$.`,
          [S`Dividing by $x$ discards the solution $x = 0$.`, S`This gives $x = \sqrt[3]{4x}$, which still contains the unknown on both sides.`, null, 'Squaring adds no information and raises the degree, which makes factoring harder.'])
      ],
      flashCards: [
        card('What is an extraneous solution?', 'A candidate that solves a later, wider equation but fails the original one.'),
        card('Which steps are always safe in an equation?', 'Adding or subtracting the same defined expression, and multiplying or dividing by a known nonzero number.'),
        card('How are the domains of a function and its inverse related?', 'The domain of the inverse is the range of the function, and the range of the inverse is the domain of the function.')
      ],
      verificationHabits: [
        habit('Domain', 'List excluded values before you transform an equation, and compare your answers with that list.'),
        habit('Special value', 'Whenever you divide by an expression, test the values that make it zero.'),
        habit('Failure condition', 'Name each step that runs only one way. Those steps require a check in the original equation.')
      ],
      counterexamples: [
        counter('Doing the same operation to both sides never changes the solutions of an equation.', S`Multiply $x = 2$ on both sides by $0$. The result $0 = 0$ holds for every real $x$.`, 'The operation must be reversible on the values involved.')
      ]
    },

    'functions-and-representations': {
      freeResponse: [
        F('easy', S`For $f(x) = x^2 - 3x$, enter $f(-2)$.`, 10, 0, () => (-2) ** 2 - 3 * (-2), 'Substitute with parentheses around the negative input.', S`$(-2)^2 - 3(-2) = 4 + 6 = 10$.`),
        F('easy', S`A linear function satisfies $f(1) = 7$ and $f(4) = 19$. Enter $f(10)$.`, 43, 0, () => 7 + (19 - 7) / (4 - 1) * (10 - 1), 'Find the constant change per unit of input.', S`The slope is $12/3 = 4$, so $f(10) = 7 + 4 \cdot 9 = 43$. The word linear is what fixes the values between and beyond the data.`),
        F('medium', S`A garage charges $4$ USD for the first hour and $3$ USD for each additional hour or part of an hour. Enter the charge in USD for $3$ hours $20$ minutes.`, 13, 0, () => 4 + 3 * Math.ceil(200 / 60 - 1), 'A part of an hour counts as a whole one. This rule is a step function.', S`After the first hour, $2$ hours $20$ minutes remain, which counts as $3$ hours. The charge is $4 + 3 \cdot 3 = 13$ USD.`),
        F('medium', S`How many integers lie in the domain of $f(x) = \sqrt{9 - x^2}$ over the reals?`, 7, 0, () => Array.from({ length: 21 }, (_, i) => i - 10).filter(x => 9 - x * x >= 0).length, 'The expression under the root must be nonnegative.', S`$9 - x^2 \ge 0$ means $-3 \le x \le 3$. That interval holds $7$ integers.`),
        F('hard', S`Every polynomial $p(x) = 2x + 1 + c\,x(x-1)(x-2)$ passes through $(0,1)$, $(1,3)$, and $(2,5)$. Enter the value of $c$ for which $p(3) = 19$.`, 2, 0, () => (19 - (2 * 3 + 1)) / (3 * 2 * 1), 'The extra term vanishes at each data point.', S`$p(3) = 7 + 6c = 19$ gives $c = 2$. Three data points allow any value at a fourth input.`),
        F('hard', S`Let $f(x) = 2x - 3$. Find the input that $f \circ f$ leaves unchanged.`, 3, 0, () => (2 * 3 + 3) / (2 * 2 - 1), S`Write out $f(f(x))$ before solving.`, S`$f(f(x)) = 2(2x-3) - 3 = 4x - 9$. Setting $4x - 9 = x$ gives $x = 3$, which $f$ itself also fixes.`)
      ],
      exercises: [
        M('easy', 'Which set of input and output pairs is a function?',
          [S`$\{(1,2), (1,3), (2,4)\}$`, S`$\{(1,2), (2,2), (3,2)\}$`, S`$\{(0,0), (4,2), (4,-2)\}$`, S`$\{(5,1), (6,2), (5,3)\}$`], 1, 'Each input may have only one output. Outputs may repeat.',
          'Each input appears once. A constant output is allowed.',
          [S`The input $1$ has two outputs.`, null, S`The input $4$ has two outputs, $2$ and $-2$.`, S`The input $5$ has two outputs, $1$ and $3$.`]),
        M('medium', S`A square pen has side $s$ meters and uses at most $40$ m of fencing. Which domain fits the area model $A(s) = s^2$ for a pen that exists?`,
          [S`All real $s$`, S`$0 \lt s \le 40$`, S`$0 \lt s \le 10$`, S`$s \ge 10$`], 2, 'The formula accepts more inputs than the situation does.',
          S`Four sides use $4s \le 40$ m, and a length is positive.`,
          [S`The formula accepts negative inputs, but a side length cannot be negative.`, 'This treats the whole fence as one side.', null, 'These sides use at least the full fence, so most of them need more than is available.']),
        M('medium', S`A graph shows distance traveled against time. What does the average speed from $t = 2$ to $t = 5$ correspond to?`,
          [S`The slope of the straight line joining the graph points at $t = 2$ and $t = 5$`, S`The height of the graph at $t = 5$`, S`The height at $t = 5$ divided by $3$`, S`The average of the heights at $t = 2$ and $t = 5$`], 0, 'Average speed is change in distance over change in time.',
          'The secant slope divides the change in height by the change in time.',
          [null, 'A height is a distance, not a speed.', 'This divides the total distance by the interval length and ignores the distance already covered at the start.', 'An average of two distances is still a distance.']),
        M('hard', S`Compare $f(x) = x^2/x$ and $g(x) = x$, each on its largest real domain. Which statement is correct?`,
          ['They are the same function because the formulas simplify to each other', S`They differ at every negative $x$`, 'Neither one is a function', S`They agree wherever both are defined, but only $g$ is defined at $0$`], 3, 'A function includes its domain.',
          S`$f$ is undefined at $0$, so the two functions have different domains.`,
          [S`The cancellation assumes $x \ne 0$, which changes nothing about the original domain of $f$.`, S`For negative $x$, $x^2/x = x$, so they agree there.`, 'Each rule assigns one output to every allowed input.', null])
      ],
      multiPart: [
        Chain('medium', S`Plan A costs $12 + 0.05m$ USD for $m$ minutes in a month. Plan B costs $24 + 0.02m$ USD.`, [
          P('Enter the cost of plan A in USD for 200 minutes.', 22, 0.001, () => 12 + 0.05 * 200, S`$12 + 0.05 \cdot 200 = 22$ USD.`),
          P('Enter the number of minutes at which the two plans cost the same.', 400, 0.001, () => (24 - 12) / (0.05 - 0.02), S`The fixed gap of $12$ USD closes at $0.03$ USD per minute, after $400$ minutes.`),
          P('Enter how many USD plan B saves at 1000 minutes.', 18, 0.001, () => (12 + 0.05 * 1000) - (24 + 0.02 * 1000), S`Plan A costs $62$ USD and plan B costs $44$ USD.`),
          P('Check the break-even point: enter the common monthly cost in USD there.', 32, 0.001, () => 24 + 0.02 * 400, S`Plan B gives $24 + 8 = 32$ USD, and plan A gives $12 + 20 = 32$ USD. The two formulas agree.`)
        ], 'You compared two functions by value, by intersection point, and by their behavior beyond it.')
      ],
      strategySelect: [
        T('medium', S`A table lists $f(1) = 1$, $f(2) = 4$, and $f(3) = 9$. You are asked for $f(10)$ and told nothing else.`,
          [S`Answer $100$, since the squares are the only rule that fits`, 'State that the table does not determine the value, and give 100 only under a stated square model', S`Extend the line through the last two points`, S`Average the three outputs`], 1,
          'Many rules fit three points. A prediction needs an assumption that you name.',
          [S`Adding $(x-1)(x-2)(x-3)$ to $x^2$ gives another rule with the same table and a different $f(10)$.`, null, 'A straight line is one more unstated assumption, and it misses the first data point.', 'An average of observed outputs is not a value of the function at a new input.'])
      ],
      flashCards: [
        card('What is the vertical line test?', 'A graph defines y as a function of x when no vertical line meets it more than once.'),
        card('When does a function have an inverse?', 'When different inputs always give different outputs. On a graph, no horizontal line meets it twice.'),
        card('What is the domain of a composition f(g(x))?', 'The inputs allowed by g whose outputs g(x) are allowed by f.')
      ],
      verificationHabits: [
        habit('Domain', 'Write the allowed inputs beside the formula, including limits that come from the story.'),
        habit('Special value', 'Substitute each given data point back into your rule.'),
        habit('Limiting case', 'Test the rule at zero and at very large inputs, and ask whether the output still makes sense.')
      ],
      counterexamples: [
        counter('A function splits over addition: f(a + b) = f(a) + f(b).', S`Take $f(x) = x^2$ with $a = 1$ and $b = 2$: $f(3) = 9$, while $f(1) + f(2) = 5$.`, 'Additivity is a special property that a particular function must be shown to have.')
      ]
    },

    'rates-ratios-and-scaling': {
      freeResponse: [
        F('easy', S`A map uses the scale $1 : 50{,}000$. A trail measures $6$ cm on the map. Enter its length in kilometers.`, 3, 0, () => 6 * 50000 / 100000, 'Scale the length first, then change units.', S`$6 \times 50{,}000 = 300{,}000$ cm, which is $3$ km.`),
        F('easy', S`A ticket price rises from $80$ USD to $92$ USD. Enter the percent increase.`, 15, 0, () => (92 - 80) / 80 * 100, 'The old price is the baseline.', S`$(92 - 80)/80 = 0.15$, a $15$ percent increase.`),
        F('medium', S`After a $30$ percent discount a jacket costs $84$ USD. Enter the price in USD before the discount.`, 120, 0.001, () => 84 / (1 - 0.30), 'The discount was taken from the unknown original price.', S`$0.70P = 84$ gives $P = 120$. Adding $30$ percent of $84$ would use the wrong baseline.`),
        F('medium', S`Two solid statues of the same shape and material are $20$ cm and $60$ cm tall. The small one has mass $0.5$ kg. Enter the mass of the large one in kilograms.`, 13.5, 0.001, () => 0.5 * (60 / 20) ** 3, 'Mass follows volume.', S`The length factor is $3$, so volume and mass grow by $27$: $0.5 \times 27 = 13.5$ kg.`),
        F('hard', S`Three painters paint $3$ equal walls in $3$ hours at constant equal rates. Enter the number of hours $9$ painters need for $9$ walls.`, 3, 0, () => 9 / (9 * (3 / (3 * 3))), 'Find the rate of one painter before scaling anything.', S`One painter paints one wall in $3$ hours. Nine painters take $3$ hours for nine walls. Tripling every number would be the wrong pattern.`),
        F('hard', S`The period of a simple pendulum at small amplitude is proportional to the square root of its length. A pendulum with period $1.2$ s is made $2.25$ times as long. Enter the new period in seconds.`, 1.8, 0.001, () => 1.2 * Math.sqrt(2.25), 'The period scales by the square root of the length factor.', S`$\sqrt{2.25} = 1.5$, so the period is $1.2 \times 1.5 = 1.8$ s.`),
        F('medium', S`A shop raises a price by $25$ percent and later cuts the new price by $30$ percent. Enter the net percent decrease from the original price.`, 12.5, 0.001, () => (1 - 1.25 * 0.70) * 100, 'Multiply the two factors, then compare with 1.', S`$1.25 \times 0.70 = 0.875$, so the final price is $12.5$ percent below the start. Subtracting $30 - 25$ would give $5$ and mix two different bases.`),
        F('medium', S`In a club, $40$ percent of the members play chess, and $25$ percent of the chess players are juniors. There are $18$ junior chess players. Enter the number of members.`, 180, 0.001, () => 18 / 0.25 / 0.40, 'Name the whole that each percentage refers to.', S`The chess players number $18/0.25 = 72$. They are $40$ percent of the club, so it has $72/0.40 = 180$ members. The two percentages have different bases.`),
        F('medium', S`One pipe fills a tank in $12$ minutes and a second fills it in $6$ minutes. Enter the number of minutes they take together, each at its constant rate.`, 4, 0.001, () => 1 / (1 / 12 + 1 / 6), 'Add rates in tanks per minute, not times.', S`The rates add to $1/12 + 1/6 = 1/4$ tank per minute, so filling takes $4$ minutes. That is less than either pipe alone, as it must be.`),
        F('hard', S`How many liters of pure water must be added to $6$ liters of a $20$ percent salt solution to make a $15$ percent solution? Treat the percentages as salt volume fractions and assume volumes add.`, 2, 0.001, () => 6 * 0.20 / 0.15 - 6, 'The amount of salt does not change.', S`The salt volume is $1.2$ liters. It is $15$ percent of $8$ liters, so you add $2$ liters.`)
      ],
      exercises: [
        M('easy', S`Red and blue beads are in the ratio $2 : 3$. What fraction of all the beads is red?`,
          [S`$\tfrac{2}{3}$`, S`$\tfrac{3}{5}$`, S`$\tfrac{2}{5}$`, S`$\tfrac{1}{2}$`], 2, 'Count the total number of parts.',
          S`There are $5$ parts, of which $2$ are red.`,
          ['This compares red with blue, not red with all beads.', 'This is the blue fraction.', null, 'This ignores the ratio and treats the colors as equal.']),
        M('medium', S`Which set of $(x, y)$ pairs is consistent with a proportional relation $y = kx$?`,
          [S`$(1,3), (2,5), (3,7)$`, S`$(1,1), (2,4), (3,9)$`, S`$(0,2), (3,6), (6,10)$`, S`$(2,5), (4,10), (6,15)$`], 3, S`Check whether $y/x$ is the same for every pair.`,
          S`Every ratio equals $2.5$.`,
          [S`The differences are constant, but $y/x$ changes. This is affine with intercept $1$.`, S`The ratios are $1$, $2$, $3$. This is quadratic.`, S`A proportional relation passes through $(0,0)$, and this data has $y = 2$ at $x = 0$.`, null]),
        M('medium', S`A town grows by $10$ percent in each of two successive years. What is the total percent growth?`,
          [S`$20$ percent`, S`$21$ percent`, S`$11$ percent`, S`$100$ percent`], 1, 'Multiply the growth factors.',
          S`$1.1 \times 1.1 = 1.21$. The second $10$ percent applies to the larger population.`,
          ['This adds the rates and misses the growth on the first year of growth.', null, 'This raises the rate by one point instead of compounding.', 'This multiplies the two percentages as if they were whole factors.']),
        M('hard', 'The radius of a solid ball doubles. What happens to its ratio of surface area to volume?',
          ['It is halved', 'It doubles', 'It stays the same', 'It is divided by 4'], 0, 'Surface grows with the square of the radius and volume with the cube.',
          S`The ratio is $3/r$, so doubling $r$ halves it. Large bodies lose heat slowly for this reason, other things being equal.`,
          [null, 'This inverts the ratio: it is volume over surface that doubles.', 'Area and volume scale by different powers, so their ratio cannot stay fixed.', 'This applies the area factor to the ratio and forgets that volume grows too.']),
        M('medium', S`Support for a proposal rises from $20$ percent to $30$ percent of voters. Which description is correct?`,
          ['A rise of 10 percent and of 50 percentage points', 'A rise of 10 percentage points, which is a 50 percent relative increase', 'A rise of 10 percentage points, which is a 10 percent relative increase', 'A rise of 50 percentage points'], 1, 'One measure subtracts the rates. The other compares that difference with the starting rate.',
          S`The difference is $30 - 20 = 10$ points, and $10/20 = 0.5$, which is $50$ percent of the starting level.`,
          ['This exchanges the two measures.', null, 'This reuses the point difference as a relative change and ignores the base of 20.', 'The rates differ by 10 points. The figure 50 is the relative change.']),
        M('hard', S`Mix $1$ liter of a $10$ percent solution with $3$ liters of a $50$ percent solution, with volumes adding. What is the concentration of the mixture?`,
          [S`$30$ percent`, S`$20$ percent`, S`$60$ percent`, S`$40$ percent`], 3, 'Track the amount of dissolved component, then divide by the total volume.',
          S`The component totals $0.1 + 1.5 = 1.6$ liters in $4$ liters, which is $40$ percent. The result lies nearer the larger portion.`,
          ['This is the plain average of the two percentages and ignores the unequal volumes.', 'This weights the two concentrations the wrong way round.', 'This adds the percentages. A mixture cannot be more concentrated than its strongest part.', null])
      ],
      multiPart: [
        Chain('hard', S`A $1 : 20$ scale model of a rectangular water tank has base area $150\ \text{cm}^2$ and height $12$ cm.`, [
          P('Enter the volume of the model in cubic centimeters.', 1800, 0, () => 150 * 12, S`$150 \times 12 = 1800\ \text{cm}^3$.`),
          P('Enter the volume of the real tank in cubic meters.', 14.4, 0.001, () => 150 * 12 * 20 ** 3 / 1e6, S`Volume scales by $20^3 = 8000$, giving $14{,}400{,}000\ \text{cm}^3 = 14.4\ \text{m}^3$.`),
          P('Enter the base area of the real tank in square meters.', 6, 0.001, () => 150 * 20 ** 2 / 1e4, S`Area scales by $20^2 = 400$, giving $60{,}000\ \text{cm}^2 = 6\ \text{m}^2$.`),
          P('Check by an independent route: enter the real volume divided by the real base area, in meters.', 2.4, 0.001, () => (150 * 12 * 20 ** 3 / 1e6) / (150 * 20 ** 2 / 1e4), S`$14.4/6 = 2.4$ m, which equals $20 \times 12$ cm. The area and volume factors agree with the length factor.`)
        ], 'You used three scaling powers and confirmed that they are consistent with one another.'),
        Chain('hard', S`Two printers work on a job of $600$ pages. Printer A prints $20$ pages per minute and printer B prints $30$ pages per minute. A works alone for the first $5$ minutes, then both work together.`, [
          P('Enter the number of pages left when printer B starts.', 500, 0, () => 600 - 20 * 5, S`A prints $100$ pages, leaving $500$.`),
          P('Enter the number of minutes both printers then need.', 10, 0.001, () => (600 - 20 * 5) / (20 + 30), S`The combined rate is $50$ pages per minute, so $500/50 = 10$ minutes.`),
          P('Enter the average rate in pages per minute over the whole job.', 40, 0.001, () => 600 / (5 + 10), S`The job takes $15$ minutes, so the average is $40$ pages per minute. It is weighted toward the longer stage.`),
          P('Check by adding shares: enter the percent of all pages that printer A printed.', 50, 0.001, () => 20 * 15 / 600 * 100, S`A runs for all $15$ minutes and prints $300$ pages. B prints $30 \times 10 = 300$ pages. The shares total $600$.`)
        ], 'You combined rates only while both machines were running, then confirmed the total by counting each share.')
      ],
      strategySelect: [
        T('medium', S`Drink A mixes $2$ parts syrup with $5$ parts water. Drink B mixes $3$ parts syrup with $8$ parts water. You want to know which tastes stronger.`,
          ['Compare the amounts of syrup, 2 and 3', S`Compare the differences $5 - 2$ and $8 - 3$`, 'Compare the total numbers of parts', 'Compare the syrup fraction of each whole drink'], 3,
          S`A has syrup fraction $2/7$ and B has $3/11$. Since $2 \cdot 11 \gt 3 \cdot 7$, A is stronger.`,
          ['The absolute amount of syrup says nothing without the size of the drink.', 'Differences change when you scale a recipe, while its strength does not.', 'A larger batch is not a stronger one.', null])
      ],
      flashCards: [
        card('How do you undo a p percent decrease?', 'Divide by the factor $1 - p/100$. Do not add p percent back.'),
        card('What distinguishes inverse proportion from direct proportion?', 'In direct proportion $y/x$ is constant. In inverse proportion the product xy is constant.'),
        card('Why does surface to volume ratio fall as a body grows?', 'Area grows with the square of a length and volume with the cube, so their ratio varies as one over the length.'),
        card('Which base does a percentage change use?', 'The value before that change. In a chain of changes each step has a new base.'),
        card('What stays fixed when you dilute a mixture?', 'The amount of the dissolved component. Only the total amount changes.')
      ],
      verificationHabits: [
        habit('Dimensions', 'Match each scale factor to its power: one for length, two for area, three for volume.'),
        habit('Limiting case', 'Set the scale factor to 1 or the percentage change to 0, and confirm that the quantity is unchanged.'),
        habit('Order of magnitude', 'After a unit change, picture the size. A trail on a hand map should be kilometers, not meters.')
      ],
      counterexamples: [
        counter('A round trip at 30 km/h out and 60 km/h back has an average speed of 45 km/h.', S`For $60$ km each way the trip takes $2 + 1 = 3$ hours over $120$ km, an average of $40$ km/h.`, 'The plain mean of speeds applies to equal times, not equal distances.')
      ]
    },

    'structures-and-transformations': {
      freeResponse: [
        F('easy', S`Let $f(x) = x^2$ and $g(x) = x + 3$. Enter $f(g(2))$.`, 25, 0, () => (2 + 3) ** 2, 'The inner function acts first.', S`$g(2) = 5$ and $f(5) = 25$.`),
        F('easy', S`Enter the smallest positive rotation, in degrees, that maps a regular hexagon onto itself about its center.`, 60, 0, () => 360 / 6, 'A full turn splits equally among the vertices.', S`Each vertex moves to the next after $360/6 = 60$ degrees.`),
        F('medium', S`Let $A = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$ and $B = \begin{pmatrix} 1 & 0 \\ 3 & 1 \end{pmatrix}$. Enter the top-left entry of $AB$ minus the top-left entry of $BA$.`, 6, 0, () => (1 * 1 + 2 * 3) - (1 * 1 + 0 * 0), 'Each entry is a row of the first matrix combined with a column of the second.', S`The top-left entry of $AB$ is $1 + 6 = 7$. That of $BA$ is $1 + 0 = 1$. The difference $6$ shows $AB \ne BA$.`),
        F('medium', S`The sums $1$, $1+3$, and $1+3+5$ form a pattern. Enter the sum of the first $12$ odd numbers.`, 144, 0, () => Array.from({ length: 12 }, (_, i) => 2 * i + 1).reduce((a, b) => a + b, 0), 'Picture each new odd number as an L-shaped border on a square.', S`Each odd number extends a $k \times k$ square to the next size, so the sum of the first $n$ is $n^2 = 144$.`),
        F('hard', S`Enter the units digit of $7^{2026}$.`, 9, 0, () => { let d = 1; for (let i = 0; i < 2026; i += 1) d = d * 7 % 10; return d; }, 'Only the last digit matters at each step, and it repeats in a short cycle.', S`The last digits run $7, 9, 3, 1$ with period $4$. Since $2026$ leaves remainder $2$ on division by $4$, the digit is $9$.`),
        F('hard', S`For $f(x) = x^3 - x + 2$, enter $f(-3) + f(-2) + f(-1) + f(0) + f(1) + f(2) + f(3)$.`, 14, 0, () => [-3, -2, -1, 0, 1, 2, 3].reduce((s, x) => s + x ** 3 - x + 2, 0), 'Split the rule into a part that changes sign with x and a part that does not.', S`$x^3 - x$ is odd, so its values at $\pm x$ cancel. Only the constant remains: $7 \times 2 = 14$.`)
      ],
      exercises: [
        M('easy', 'Which figure is unchanged by a half turn about its center but changed by a quarter turn?',
          ['A square', 'A parallelogram that is neither a rectangle nor a rhombus', 'An equilateral triangle', 'A circle'], 1, 'Test the half turn first, then the quarter turn.',
          'Opposite vertices of a parallelogram swap under a half turn. A quarter turn moves the sides to new directions.',
          ['A square is also unchanged by a quarter turn.', null, 'An equilateral triangle repeats after a third of a turn, not after a half turn.', 'A circle is unchanged by every rotation.']),
        M('medium', S`For invertible functions $f$ and $g$ with compatible domains, which expression equals $(f \circ g)^{-1}$?`,
          [S`$f^{-1} \circ g^{-1}$`, S`$f \circ g$`, S`$g^{-1} \circ f^{-1}$`, S`$g \circ f$`], 2, 'Undo the steps of getting dressed in reverse order.',
          S`$g$ acted first, so it is undone last.`,
          ['This undoes the first step first, which works only when the two inverses commute.', 'This applies the process again instead of reversing it.', null, 'This swaps the order without inverting either function.']),
        M('hard', 'Which operation is associative but not commutative?',
          ['Subtraction of real numbers', 'The mean of two real numbers', 'Addition of real numbers', 'Multiplication of 2 by 2 matrices'], 3, 'Associativity concerns grouping, and commutativity concerns order.',
          S`$(AB)C = A(BC)$ always, while $AB$ and $BA$ can differ.`,
          [S`Subtraction is not associative: $(5-3)-1 = 1$ and $5-(3-1) = 3$.`, S`The mean is commutative but not associative: grouping $0, 0, 4$ two ways gives $2$ or $1$.`, 'Real addition is both associative and commutative.', null]),
        M('medium', S`Which function satisfies $f(-x) = f(x)$ for every real $x$?`,
          [S`$f(x) = x^4 + x^2$`, S`$f(x) = x^3$`, S`$f(x) = x^2 + x$`, S`$f(x) = (x+1)^2$`], 0, 'Replace x by its negative and simplify.',
          'Both powers are even, so the sign of the input disappears.',
          [null, S`$(-x)^3 = -x^3$, which reverses the sign.`, S`$f(-1) = 0$ while $f(1) = 2$.`, S`This is symmetric about $x = -1$, not about $x = 0$.`])
      ],
      multiPart: [
        Chain('medium', S`Let $R$ be a counterclockwise quarter turn about the origin, so $R(x,y) = (-y,x)$. Apply $R$ seven times.`, [
          P('Seven quarter turns equal one counterclockwise turn of how many degrees, between 0 and 360?', 270, 0, () => (7 * 90) % 360, S`$630 - 360 = 270$ degrees.`),
          P('Enter the number of further quarter turns needed to return to the start.', 1, 0, () => (4 - 7 % 4) % 4, S`Four quarter turns make the identity, so one more completes eight.`),
          P(S`Enter the $x$-coordinate of $R^7(2,1)$.`, 1, 0, () => { let v = [2, 1]; for (let i = 0; i < 7; i += 1) v = [-v[1], v[0]]; return v[0]; }, S`$R^7 = R^3$, and $R^3(x,y) = (y,-x)$, so the image is $(1,-2)$.`),
          P('Check an invariant: enter the squared distance from the origin to the image.', 5, 0, () => 1 ** 2 + (-2) ** 2, S`$1^2 + (-2)^2 = 5 = 2^2 + 1^2$. Rotations preserve distance.`)
        ], 'You replaced a long composition by a short one and confirmed it with a quantity that rotations cannot change.')
      ],
      strategySelect: [
        T('medium', 'You want to decide whether reflecting across an axis and then translating gives the same result as translating and then reflecting.',
          ['Assume the order does not matter because both moves preserve distance', 'Try a point: a mismatch settles it, and a match calls for a general calculation', 'Try the origin only and accept the result as general', 'Compare the areas of an image triangle under both orders'], 1,
          'One mismatch disproves equality. A match at one point proves nothing about the others.',
          ['Preserving distance does not make two motions commute.', null, 'A single point can agree by accident, for example when it lies on the axis.', 'Both orders preserve area, so area cannot tell them apart.'])
      ],
      flashCards: [
        card('What is an identity transformation?', 'The transformation that leaves every object where it is. A transformation combined with its inverse gives the identity.'),
        card('How do you invert a sequence of steps?', 'Invert each step and apply the inverses in reverse order.'),
        card('What is an invariant?', 'A quantity or property that a transformation leaves unchanged, such as distance under a rotation.')
      ],
      verificationHabits: [
        habit('Symmetry', 'When a problem treats two inputs alike, check that your answer does too.'),
        habit('Special value', 'Test a claimed identity on small concrete objects, including a case where order could matter.'),
        habit('Failure condition', 'Before reusing a rule from arithmetic, name the property it needs and confirm the new objects have it.')
      ],
      counterexamples: [
        counter('Squaring distributes over addition: (a + b) squared equals a squared plus b squared.', S`At $a = b = 1$ the left side is $4$ and the right side is $2$.`, S`The cross term $2ab$ is missing. The claim holds only when $ab = 0$.`)
      ]
    },

    'models-evidence-and-limits': {
      freeResponse: [
        F('easy', S`A model for air temperature in degrees Celsius at height $h$ kilometers, for $0 \le h \le 10$, is $T(h) = 20 - 6.5h$. Enter the predicted temperature at $h = 2$.`, 7, 0.001, () => 20 - 6.5 * 2, 'Substitute, and check that the input lies in the stated range.', S`$20 - 13 = 7$ degrees.`),
        F('easy', S`Someone claims $2^n \gt n^2$ for every positive integer $n$. Enter the smallest positive integer that disproves the claim.`, 2, 0, () => [1, 2, 3, 4].find(n => !(2 ** n > n * n)), 'A strict inequality fails when the sides are equal.', S`At $n = 2$ both sides equal $4$, so the strict inequality is false.`),
        F('medium', S`The expression $n^2 + n + 41$ is prime for many small $n$. Enter the smallest $n \ge 0$ for which it is composite.`, 40, 0, () => { const prime = m => { for (let d = 2; d * d <= m; d += 1) if (m % d === 0) return false; return true; }; let n = 0; while (prime(n * n + n + 41)) n += 1; return n; }, 'Look for an input that makes 41 a factor in an obvious way.', S`At $n = 40$, $1600 + 40 + 41 = 1681 = 41^2$. Forty earlier successes did not prove the pattern.`),
        F('medium', S`A position is $s(t) = t^3$ meters. Enter the average velocity in m/s from $t = 1$ to $t = 1.1$ seconds.`, 3.31, 0.001, () => (1.1 ** 3 - 1) / 0.1, 'Divide the change in position by the change in time.', S`$(1.331 - 1)/0.1 = 3.31$ m/s. It is close to the instantaneous value $3$ m/s at $t = 1$.`),
        F('hard', S`A falling object's speed is modeled by $v(t) = 50\,(1 - e^{-t/5})$ m/s, with $t$ in seconds. Enter the acceleration the model gives at $t = 0$, in $\text{m/s}^2$.`, 10, 0.001, () => 50 / 5, 'Differentiate, or use the fact that the exponential changes at unit rate near zero.', S`$v'(t) = 10e^{-t/5}$, so $v'(0) = 10\ \text{m/s}^2$, close to free fall. For large $t$ the speed levels off near $50$ m/s.`),
        F('hard', S`A child is $100$ cm tall at age $4$ and $115$ cm at age $6$. Enter the height in cm that the straight line through these data predicts at age $40$.`, 370, 0, () => 100 + (115 - 100) / 2 * (40 - 4), 'Do the arithmetic first, then judge it.', S`The slope is $7.5$ cm per year, giving $370$ cm. The calculation is right and the model is wrong: growth stops, so the line cannot be extended that far.`)
      ],
      exercises: [
        M('easy', 'Which argument proves that the sum of any two odd integers is even?',
          ['Checking 100 pairs of odd integers', S`Writing $(2a+1) + (2b+1) = 2(a+b+1)$ for integers $a$ and $b$`, 'Noting that no counterexample is known', S`Showing that $3 + 5 = 8$`], 1, 'A proof must cover every pair at once.',
          'Every odd integer has this form, and the result is twice an integer.',
          ['A finite list leaves infinitely many pairs untested.', null, 'Failure to find a counterexample is not a proof.', 'One example shows the statement can hold, not that it must.']),
        M('medium', S`Two resistors in parallel have combined resistance $R = \dfrac{R_1 R_2}{R_1 + R_2}$. What should $R$ approach when $R_2$ becomes very large?`,
          [S`$0$`, 'A value without bound', S`$R_1$`, S`$R_2$`], 2, 'A very large resistance in a side branch carries almost no current.',
          S`Divide top and bottom by $R_2$: $R = R_1/(1 + R_1/R_2) \to R_1$.`,
          ['This is the limit when one branch is a short circuit, with resistance near zero.', 'Adding a parallel path cannot raise the resistance above that of the existing path.', null, 'The huge branch carries almost nothing, so it cannot set the total.']),
        M('medium', S`You compute $49.8 \times 20.3$ and get $10{,}109.4$. What does a rough estimate tell you?`,
          [S`The product should be near $1000$, so the decimal point is misplaced`, 'The result is right because its digits look reasonable', S`The product should be near $70$`, 'An estimate cannot detect errors in a product'], 0, 'Round each factor to one significant figure.',
          S`$50 \times 20 = 1000$. The correct product is $1010.94$.`,
          [null, 'The digits can be right while the size is wrong by a factor of ten.', 'This adds the factors instead of multiplying them.', 'An estimate readily detects an error in size.']),
        M('hard', 'Across many days, a town records that ice cream sales and sunburn cases rise together. Which conclusion does this observation support?',
          ['Ice cream causes sunburn', 'Sunburn causes people to buy ice cream', 'The two quantities are unrelated', 'The quantities are associated, and a shared influence such as sunny weather could explain it'], 3, 'Ask what else changes on the same days.',
          'The data show association. A study design that controls weather would be needed to separate causes.',
          ['Rising together does not show that one produces the other.', 'The observation gives no direction of cause.', 'Moving together is a relation, although its cause is not identified.', null])
      ],
      multiPart: [
        Chain('medium', S`A bacterial culture is modeled by $N(t) = 500 \cdot 2^{t/3}$ cells after $t$ hours.`, [
          P('Enter the number of cells at 6 hours.', 2000, 0, () => 500 * 2 ** (6 / 3), S`Two doublings give $500 \cdot 4 = 2000$.`),
          P('Enter the average growth rate in cells per hour over the first 6 hours.', 250, 0, () => (500 * 2 ** 2 - 500) / 6, S`$(2000 - 500)/6 = 250$ cells per hour.`),
          P('Enter the time in hours at which the model reaches 8000 cells.', 12, 0.001, () => 3 * Math.log2(8000 / 500), S`$2^{t/3} = 16$ gives $t = 12$.`),
          P('Stress the model: enter its prediction at 48 hours in millions of cells.', 32.768, 0.001, () => 500 * 2 ** 16 / 1e6, S`Sixteen doublings give $32.768$ million. Food and space limit real cultures, so this model is trustworthy only while resources are plentiful.`)
        ], 'You read values, rates, and times from a model, then identified where its assumption gives out.')
      ],
      strategySelect: [
        T('medium', S`A formula for the sum of the first $n$ integers agrees with direct addition for $n = 1$ to $5$. You need it for every positive integer $n$.`,
          ['Check n = 100 and stop', 'Accept it, since five cases form a pattern', 'Give a general argument, such as induction or pairing the terms', 'Plot the five values and draw a smooth curve'], 2,
          'Only an argument that uses a general n covers every case.',
          ['One more case, however large, is still one case.', 'A pattern in a few cases suggests a statement and does not establish it.', null, 'A curve through five points says nothing certain about other inputs.'])
      ],
      flashCards: [
        card('What is the difference between interpolation and extrapolation?', 'Interpolation predicts inside the range of the data. Extrapolation predicts outside it and depends more on the model being right.'),
        card('What does an association between two quantities leave open?', 'Which causes which, whether a third factor drives both, or whether the match is chance.'),
        card('What makes a valid counterexample?', 'It satisfies every hypothesis of the claim and fails the conclusion.')
      ],
      verificationHabits: [
        habit('Failure condition', 'Write down the assumption that would break the model, and the range where you expect it to hold.'),
        habit('Limiting case', 'Send a parameter to zero or make it very large and compare with what you already know.'),
        habit('Order of magnitude', 'Estimate before you compute, so that a wrong size stands out.')
      ],
      counterexamples: [
        counter('A function whose derivative is zero at a point has a maximum or a minimum there.', S`$f(x) = x^3$ has $f'(0) = 0$, yet $f(-0.1) = -0.001$ and $f(0.1) = 0.001$.`, 'A zero derivative identifies a candidate. The derivative must also change sign, or another test must apply.')
      ]
    }
  });
})();
