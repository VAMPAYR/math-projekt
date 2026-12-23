/* Deeper practice for beginning-algebra. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const S = String.raw;

  /* Small builders that keep the item shapes uniform. Wrong-answer notes follow the option order. */
  const notes = (correct, list) => {
    const out = {};
    let next = 0;
    for (let i = 0; i <= list.length; i += 1) if (i !== correct) out[i] = list[next++];
    return out;
  };
  const num = (difficulty, question, answer, verify, hint, explanation, tolerance = 0) =>
    ({ difficulty, question, accept: [answer], tolerance, verify, placeholder: 'Number', hint: `<p>${hint}</p>`, explanation });
  const part = (question, answer, verify, explanation, tolerance = 0) =>
    ({ question, accept: [answer], tolerance, verify, placeholder: 'Number', explanation });
  const chain = (difficulty, question, parts, completionMessage) => ({ difficulty, question, parts, completionMessage });
  const mc = (difficulty, question, options, correctIndex, hint, correctExplanation, wrong) =>
    ({ difficulty, question, options, correctIndex, hint: `<p>${hint}</p>`, correctExplanation, wrongExplanations: notes(correctIndex, wrong) });
  const pick = (difficulty, scenario, options, correctIndex, explanation, wrong) =>
    ({ difficulty, scenario, options, correctIndex, explanation, wrongExplanations: notes(correctIndex, wrong) });
  const card = (type, front, back) => ({ type, front, back });
  const habit = (check, detail) => ({ check, detail });
  const counter = (claim, breaks, lesson) => ({ claim, breaks, lesson });

  window.DeepenContent.add('beginning-algebra', {
    'variables-expressions': {
      freeResponse: [
        num('easy', S`A jacket costs $p$ dollars. It is reduced by $20\%$, and then $10\%$ tax is added. The amount paid is $kp$. What is $k$?`,
          0.88, () => 0.8 * 1.1, S`Write each change as a factor.`,
          S`The factors are $0.8$ and $1.1$, so the amount is $0.88p$. Adding $-20$ and $+10$ would give $0.9p$, which is wrong.`, 0.0005),
        num('medium', S`A bag holds red and blue beads in the ratio $2:5$. There are $84$ beads in all. How many are blue?`,
          60, () => 84 * 5 / 7, S`Call the numbers $2k$ and $5k$.`,
          S`$2k + 5k = 84$ gives $k = 12$, so there are $5k = 60$ blue beads.`),
        num('medium', S`You add $x$ liters of water to $4$ liters of syrup that is $30\%$ sugar. The sugar percent is $\frac{120}{4 + x}$. What is the percent when $x = 2$?`,
          20, () => 4 * 30 / (4 + 2), S`Substitute, then divide.`,
          S`$\frac{120}{6} = 20$. The sugar stays at $1.2$ liters while the total grows, so the percent falls.`),
        num('easy', S`A ball moves so that its distance in meters after $t$ seconds is $4t + \frac12 \cdot 3t^2$. Evaluate the distance at $t = 2$.`,
          14, () => 4 * 2 + 0.5 * 3 * 2 ** 2, S`Square before you multiply.`,
          S`$4 \cdot 2 + \frac12 \cdot 3 \cdot 4 = 8 + 6 = 14$ meters.`),
        num('hard', S`The expression $\frac{6}{3x - 12}$ has no value for one number $x$. Which number?`,
          4, () => 12 / 3, S`Division by zero is undefined.`,
          S`The denominator is zero when $3x = 12$, so $x = 4$. Evaluating blindly would hide this restriction.`),
        num('hard', S`A value rises by $r\%$ and then falls by the same $r\%$, with $r > 0$. It ends at $0.96$ times the start. What is $r$?`,
          20, () => 100 * Math.sqrt(1 - 0.96), S`Let $x = \frac{r}{100}$. Write the two factors as $1 + x$ and $1 - x$ and multiply them.`,
          S`$(1 + x)(1 - x) = 1 - x^2 = 0.96$, so $x^2 = 0.04$, $x = 0.2$, and $r = 20$. The changes do not cancel, since the fall uses the larger value as its base.`, 0.0005)
      ],
      strategySelect: [
        pick('medium', S`You must evaluate $\frac{(x - y)^2}{x^2 - y^2}$ at $x = 1001$, $y = 999$.`,
          [S`Square $1001$ and $999$ first`, S`Factor $x^2 - y^2$ as $(x-y)(x+y)$ and cancel one factor, since $x \ne y$`, S`Cancel the squares to get $1$`, S`Estimate both numbers as $1000$`], 1,
          S`The fraction equals $\frac{x-y}{x+y} = \frac{2}{2000} = 0.001$.`,
          [S`It works but invites arithmetic slips.`, S`$(x-y)^2$ is not $x^2 - y^2$, so nothing cancels that way.`, S`Equal estimates give $0/0$, which has no value.`])
      ],
      flashCards: [
        card('define', S`What factor matches a rise of $r\%$? A fall of $r\%$?`, S`Rise: $1 + \frac{r}{100}$. Fall: $1 - \frac{r}{100}$.`),
        card('how', S`How do you write two quantities in the ratio $a:b$?`, S`As $ak$ and $bk$ for one unknown multiplier $k$.`),
        card('why', S`Why are parentheses needed when you substitute a negative number?`, S`$x^2$ at $x = -3$ is $(-3)^2 = 9$. Without parentheses you may compute $-9$.`)
      ],
      verificationHabits: [
        habit('Special value', S`Test a simplification with a simple number such as $x = 1$ and $x = 2$. Both sides must agree.`),
        habit('Domain', S`Note every value that makes a denominator zero before you cancel.`),
        habit('Dimensions', S`Terms you add must measure the same thing. Meters cannot be added to seconds.`),
        habit('Sign', S`A minus sign before parentheses changes every term inside.`)
      ],
      counterexamples: [
        counter(S`$(x + y)^2 = x^2 + y^2$.`, S`At $x = y = 1$ the left side is $4$ and the right side is $2$.`, S`The cross term $2xy$ is missing.`),
        counter(S`$\frac{x + 3}{x} = 3$ after cancelling $x$.`, S`At $x = 3$ the fraction is $\frac{6}{3} = 2$.`, S`You may cancel factors, never single terms of a sum.`)
      ]
    },

    'linear-equations-one-var': {
      freeResponse: [
        num('medium', S`Machine A does a job in $10$ hours and machine B in $15$ hours. A runs alone for $4$ hours, then both run together. How many more hours until the job is done? Give $1$ decimal place.`,
          3.6, () => (1 - 4 / 10) / (1 / 10 + 1 / 15), S`Find the fraction left, then divide by the combined rate.`,
          S`A finishes $0.4$ of the job. The remaining $0.6$ goes at $\frac1{10} + \frac1{15} = \frac16$ per hour, so $0.6 \times 6 = 3.6$ hours.`, 0.05),
        num('medium', S`A shop takes $25\%$ off a coat and then subtracts an $8$ dollar coupon. You pay $52$ dollars. What was the original price in dollars?`,
          80, () => (52 + 8) / 0.75, S`Undo the steps in reverse order.`,
          S`$0.75p - 8 = 52$, so $0.75p = 60$ and $p = 80$.`),
        num('medium', S`You mix $2$ kg of an alloy that is $35\%$ copper with $x$ kg of an alloy that is $80\%$ copper. The result is $50\%$ copper. What is $x$, in kg?`,
          1, () => (2 * 50 - 2 * 35) / (80 - 50), S`Balance the mass of copper.`,
          S`$0.7 + 0.8x = 0.5(2 + x)$ gives $0.3x = 0.3$, so $x = 1$ kg.`),
        num('hard', S`How many solutions does $\frac{x}{x - 3} = \frac{3}{x - 3}$ have?`,
          0, () => [3].filter(x => x !== 3).length, S`Note which value of $x$ is forbidden before you multiply.`,
          S`Multiplying by $x - 3$ gives $x = 3$, but $x = 3$ makes the denominators zero. There are $0$ solutions.`),
        num('easy', S`Your first three test scores are $72$, $85$, and $78$. What score on the fourth test gives an average of $82$?`,
          93, () => 4 * 82 - (72 + 85 + 78), S`An average of $82$ over four tests means a fixed total.`,
          S`The total must be $328$. The first three add to $235$, so you need $93$.`)
      ],
      strategySelect: [
        pick('hard', S`You face the equation $\frac{3(x - 4)}{3} + 0 \cdot x = x - 4$.`,
          [S`Divide both sides by $x$`, S`Set $x = 4$ and stop`, S`Simplify both sides and see that they are the same expression`, S`Multiply both sides by zero`], 2,
          S`Both sides are $x - 4$, so every real $x$ is a solution.`,
          [S`Dividing by $x$ fails at $x = 0$ and hides solutions.`, S`$x = 4$ is one solution among all real numbers.`, S`Multiplying by zero turns any equation into $0 = 0$, which tells you nothing about the original.`])
      ],
      flashCards: [
        card('how', S`How do you set up a mixture equation?`, S`Count the pure ingredient: amount from each part adds to the amount in the mixture.`),
        card('how', S`How do you set up a shared work equation?`, S`Add the fractions of the job done per unit time, and set the total fraction done equal to $1$.`),
        card('define', S`What does an equation that reduces to $0 = 5$ mean?`, S`No value of the unknown satisfies it.`)
      ],
      verificationHabits: [
        habit('Special value', S`Put your answer back into the original equation, not into a later line.`),
        habit('Domain', S`Reject any value that makes an original denominator zero.`),
        habit('Order of magnitude', S`A mixture strength lies between the two starting strengths. Shared work is faster than either worker.`)
      ],
      counterexamples: [
        counter(S`Every linear equation has exactly one solution.`, S`$2x + 1 = 2x + 3$ has none, and $2x + 1 = 2x + 1$ has infinitely many.`, S`Exactly one solution needs the coefficients of $x$ on the two sides to differ.`),
        counter(S`Squaring both sides keeps the same solutions.`, S`$x = 2$ has one solution, but $x^2 = 4$ also allows $x = -2$.`, S`Squaring is not reversible.`)
      ]
    },

    'integer-operations': {
      freeResponse: [
        num('easy', S`A lift starts on floor $-3$. It goes up $11$ floors and then down $6$. On which floor does it stop?`,
          2, () => -3 + 11 - 6, S`Up is adding and down is subtracting.`,
          S`$-3 + 11 = 8$ and $8 - 6 = 2$.`),
        num('medium', S`Compute $-7 - (-12) \cdot (-2)$.`,
          -31, () => -7 - (-12) * (-2), S`Multiply first.`,
          S`$(-12)(-2) = 24$, and $-7 - 24 = -31$.`),
        num('hard', S`Compute $(-1)^{101} + (-1)^{100} + (-1)^{99}$.`,
          -1, () => (-1) ** 101 + (-1) ** 100 + (-1) ** 99, S`You do not need to multiply out. Look at whether each exponent is even or odd.`,
          S`Odd powers give $-1$ and even powers give $1$, so the sum is $-1 + 1 - 1 = -1$.`),
        num('medium', S`A thermometer reads $-14$ degrees at dawn and $9$ degrees at noon. By how many degrees did it rise?`,
          23, () => 9 - (-14), S`Subtract the start from the end.`,
          S`$9 - (-14) = 23$. On a number line this is the distance from $-14$ to $9$.`)
      ],
      strategySelect: [
        pick('medium', S`You want the sum $(-37) + 58 + (-63) + 42$.`,
          [S`Add from left to right only`, S`Add all the absolute values`, S`Group $(-37) + (-63)$ and $58 + 42$`, S`Change every sign to positive, then subtract`], 2,
          S`The groups give $-100 + 100 = 0$. Addition of integers can be reordered and regrouped.`,
          [S`It works but misses the easy pairs.`, S`Adding absolute values ignores the signs.`, S`Changing signs changes the sum.`])
      ],
      flashCards: [
        card('define', S`What is the absolute value of an integer?`, S`Its distance from $0$, never negative.`),
        card('define', S`What sign does a product of several negatives have?`, S`Positive for an even number of negative factors, negative for an odd number, provided no factor is zero.`),
        card('how', S`How do you turn a subtraction into an addition?`, S`Add the opposite: $a - b = a + (-b)$.`)
      ],
      verificationHabits: [
        habit('Sign', S`Decide the sign of the answer before you compute its size.`),
        habit('Special value', S`Zero has no sign. Check that no factor or divisor is zero before applying sign rules.`),
        habit('Order of magnitude', S`$|a + b|$ can never exceed $|a| + |b|$.`)
      ],
      counterexamples: [
        counter(S`Subtracting a number always makes the result smaller.`, S`$5 - (-3) = 8$, which is larger than $5$.`, S`Subtraction shrinks only when the subtracted number is positive.`),
        counter(S`$|a + b| = |a| + |b|$.`, S`At $a = 3$, $b = -3$, the left side is $0$ and the right side is $6$.`, S`Equality needs $a$ and $b$ not to have opposite signs.`)
      ]
    },

    'linear-inequalities': {
      freeResponse: [
        num('easy', S`What is the smallest integer $x$ with $4x - 7 > 18$?`,
          7, () => Math.floor((18 + 7) / 4) + 1, S`Solve, then pick the first integer past the boundary.`,
          S`$x > 6.25$, so the smallest integer is $7$.`),
        num('medium', S`What is the largest integer $x$ with $5 - 2x \ge -8$?`,
          6, () => Math.floor((5 + 8) / 2), S`Dividing by a negative number reverses the sign.`,
          S`$-2x \ge -13$ gives $x \le 6.5$, so the largest integer is $6$.`),
        num('medium', S`How many integers $x$ satisfy $-5 < 3x + 1 \le 13$?`,
          6, () => { let c = 0; for (let x = -20; x <= 20; x += 1) if (-5 < 3 * x + 1 && 3 * x + 1 <= 13) c += 1; return c; }, S`Subtract $1$ from all three parts, then divide by $3$.`,
          S`$-2 < x \le 4$ allows $-1, 0, 1, 2, 3, 4$: six integers.`),
        num('easy', S`A booking costs $35$ dollars plus $12$ dollars per ticket. You have $200$ dollars. What is the largest number of tickets you can buy?`,
          13, () => Math.floor((200 - 35) / 12), S`Write $35 + 12n \le 200$.`,
          S`$n \le 13.75$. Tickets are whole, so round down to $13$.`),
        num('medium', S`You scored $68$, $74$, and $81$. What is the lowest fourth score that gives an average of at least $78$?`,
          89, () => 4 * 78 - (68 + 74 + 81), S`The total must be at least $4 \times 78$.`,
          S`$68 + 74 + 81 + s \ge 312$ gives $s \ge 89$.`),
        num('hard', S`How many real numbers satisfy $2(x + 1) > 2x + 5$?`,
          0, () => (2 > 5 ? 1 : 0), S`Expand and compare.`,
          S`The statement becomes $2 > 5$, which is false for every $x$. No number satisfies it, so the count is $0$. Isolating $x$ is impossible here.`),
        num('medium', S`A stall costs $900$ dollars to set up plus $7$ dollars per item made. Each item sells for $12$ dollars. What is the smallest number of items that gives a profit above zero?`,
          181, () => Math.floor(900 / (12 - 7)) + 1, S`Profit is revenue minus all costs.`,
          S`$12n > 900 + 7n$ gives $n > 180$, so $181$ items. At $180$ the profit is exactly zero.`),
        num('hard', S`Solve $-3(x - 4) < 2x + 2$. What is the smallest integer solution?`,
          3, () => { let x = -50; while (!(-3 * (x - 4) < 2 * x + 2)) x += 1; return x; }, S`Gather $x$ on the side where its coefficient stays positive.`,
          S`$-3x + 12 < 2x + 2$ gives $10 < 5x$, so $x > 2$ and the smallest integer is $3$.`),
        num('easy', S`You must travel $150$ km in at most $2.5$ hours. What is the lowest average speed in km/h that works?`,
          60, () => 150 / 2.5, S`Time is distance divided by speed.`,
          S`$\frac{150}{v} \le 2.5$ with $v > 0$ gives $v \ge 60$.`)
      ],
      strategySelect: [
        pick('medium', S`You want to solve $7 - 3x \le 2x - 8$ with as little sign risk as possible.`,
          [S`Add $3x$ to both sides first, so the coefficient of $x$ stays positive`, S`Divide both sides by $x$`, S`Square both sides`, S`Swap the two sides and keep the symbol`], 0,
          S`$7 \le 5x - 8$ gives $x \ge 3$, with no reversal needed.`,
          [S`The sign of $x$ is unknown, and dividing by it is unsafe.`, S`Squaring does not preserve order.`, S`Swapping sides must also reverse the symbol.`])
      ],
      flashCards: [
        card('define', S`When does an inequality symbol reverse?`, S`When you multiply or divide both sides by a negative number.`),
        card('define', S`What does $a < x \le b$ look like in interval notation?`, S`$(a, b]$.`),
        card('why', S`Why round down for "at most" counts of whole objects?`, S`Rounding up would exceed the limit.`)
      ],
      verificationHabits: [
        habit('Special value', S`Test one number inside your solution and one outside in the original inequality.`),
        habit('Sign', S`Each time you multiply by a negative, check the symbol reversed.`),
        habit('Domain', S`If the unknown counts objects, keep only whole numbers that make sense.`),
        habit('Limiting case', S`At the boundary the two sides are equal. Decide whether it is included.`)
      ],
      counterexamples: [
        counter(S`If $a < b$, then $a^2 < b^2$.`, S`$-5 < 2$, but $25 > 4$.`, S`Squaring keeps order only for nonnegative numbers.`),
        counter(S`If $a < b$ and $c < d$, then $a - c < b - d$.`, S`With $0 < 1$ and $0 < 5$, the left side is $0$ and the right side is $-4$.`, S`Inequalities may be added, not subtracted.`)
      ]
    },

    'systems-linear': {
      freeResponse: [
        num('easy', S`A show sells $300$ tickets: adults pay $12$ dollars and children pay $5$. Sales total $2550$ dollars. How many adult tickets were sold?`,
          150, () => (2550 - 5 * 300) / (12 - 5), S`Write one equation for tickets and one for money.`,
          S`$a + c = 300$ and $12a + 5c = 2550$. Substituting $c = 300 - a$ gives $7a = 1050$, so $a = 150$.`),
        num('medium', S`You mix a $10\%$ salt solution with a $40\%$ one to get $10$ liters at $22\%$. How many liters of the $40\%$ solution do you use?`,
          4, () => 10 * (22 - 10) / (40 - 10), S`One equation for total liters, one for liters of salt.`,
          S`$x + y = 10$ and $0.1x + 0.4y = 2.2$. Then $0.3y = 1.2$, so $y = 4$.`),
        num('medium', S`Two numbers are in the ratio $3:4$. Adding $6$ to each makes the ratio $4:5$. What is the smaller original number?`,
          18, () => { for (let k = 1; k < 100; k += 1) if ((3 * k + 6) * 5 === (4 * k + 6) * 4) return 3 * k; return NaN; }, S`Write the numbers as $3k$ and $4k$.`,
          S`$5(3k + 6) = 4(4k + 6)$ gives $k = 6$, so the smaller number is $18$. Adding the same amount changes a ratio.`),
        num('hard', S`A and B together finish a job in $12$ days. Instead, A works alone for $10$ days and then B works alone for $15$ days, which also finishes it. How many days would A need alone?`,
          20, () => { const b = (1 - 10 / 12) / (15 - 10); return 1 / (1 / 12 - b); }, S`Let $a$ and $b$ be the fractions of the job each does per day.`,
          S`$a + b = \frac1{12}$ and $10a + 15b = 1$. Since $10a + 10b = \frac56$, you get $5b = \frac16$, so $b = \frac1{30}$ and $a = \frac1{20}$. A needs $20$ days.`),
        num('medium', S`A boat covers $48$ km downstream in $3$ hours and returns in $4$ hours. Its speed in still water and the current are constant. How many hours does a raft need to drift the $48$ km on the current alone?`,
          24, () => 48 / ((48 / 3 - 48 / 4) / 2), S`Downstream speed is boat plus current, upstream is boat minus current. The raft moves at the speed of the current.`,
          S`$b + c = 16$ and $b - c = 12$, so $c = 2$ km/h. The raft needs $\frac{48}{2} = 24$ hours.`),
        num('hard', S`How many solutions does $2x + 3y = 7$, $4x + 6y = 15$ have?`,
          0, () => (2 * 6 === 4 * 3 && 2 * 15 !== 4 * 7 ? 0 : 1), S`Double the first equation and compare.`,
          S`Doubling gives $4x + 6y = 14$, which contradicts $15$. The lines are parallel, so there are $0$ solutions. Elimination removes both variables at once.`),
        num('medium', S`The digits of a two-digit number add to $11$. Swapping the digits makes the number $27$ larger. What is the original number?`,
          47, () => { for (let n = 10; n < 100; n += 1) { const t = Math.floor(n / 10), u = n % 10; if (t + u === 11 && 10 * u + t === n + 27) return n; } return NaN; }, S`Write the number as $10t + u$ and the swapped number as $10u + t$.`,
          S`$t + u = 11$, and $(10u + t) - (10t + u) = 27$ gives $u - t = 3$. So $u = 7$ and $t = 4$, and the number is $47$. Check: $74 - 47 = 27$.`),
        num('hard', S`Given $2x + y = 11$ and $x + 2y = 13$, find $3x + 3y$ without solving for $x$ and $y$.`,
          24, () => 11 + 13, S`Look at the sum of the two equations.`,
          S`Adding gives $3x + 3y = 24$. Reading the target first saves the elimination.`),
        num('hard', S`For which number $k$ does $3x + ky = 5$, $6x + 8y = 1$ have no solution?`,
          4, () => 3 * 8 / 6, S`The left sides must be proportional while the right sides are not.`,
          S`The left sides are proportional when $3 \cdot 8 = 6k$, so $k = 4$. Then doubling the first gives $10$ against $1$, a contradiction.`)
      ],
      strategySelect: [
        pick('medium', S`A mixture problem gives you total volume and total amount of pure acid from two solutions.`,
          [S`Average the two percentages`, S`Write two equations, one for volume and one for acid, then eliminate`, S`Divide the total volume by two`, S`Use only the volume equation`], 1,
          S`Two unknown amounts need two independent equations.`,
          [S`The average holds only when both amounts are equal.`, S`Equal halves give only one possible strength.`, S`One equation in two unknowns has many solutions.`])
      ],
      flashCards: [
        card('define', S`What does a system with no solution look like after elimination?`, S`Both variables vanish and a false statement remains, such as $0 = 1$.`),
        card('define', S`What does a system with infinitely many solutions look like?`, S`Both variables vanish and a true statement remains, such as $0 = 0$.`),
        card('how', S`How many independent equations do two unknowns need?`, S`Two. A repeated or multiplied copy does not count.`)
      ],
      verificationHabits: [
        habit('Special value', S`Substitute the pair into both original equations.`),
        habit('Sign', S`Counts and amounts of liquid cannot be negative. A negative value signals a wrong equation.`),
        habit('Dimensions', S`Each equation must balance one kind of quantity: tickets with tickets, money with money.`),
        habit('Failure condition', S`If the two lines have equal slopes, check whether they coincide or never meet.`)
      ],
      counterexamples: [
        counter(S`Two linear equations in two unknowns always have exactly one solution.`, S`$x + y = 1$ and $x + y = 2$ have none.`, S`The lines must have different slopes.`),
        counter(S`A pair that satisfies one equation solves the system.`, S`$(3, 1)$ satisfies $x + y = 4$ but not $x - y = 0$.`, S`A solution must satisfy every equation.`)
      ]
    },

    'linear-functions-slope': {
      exercises: [
        mc('easy', S`A taxi fare is $y = 2.5x + 4$, with $x$ in km and $y$ in dollars. What does $2.5$ mean?`,
          [S`The fare for zero km`, S`Dollars added per km`, S`Km traveled per dollar`, S`The total fare`], 1, S`Look at the units of rise over run.`,
          S`Slope is change in dollars per change in km.`,
          [S`The fare at zero km is the intercept $4$.`, S`That would be the reciprocal of the slope.`, S`The total depends on $x$.`]),
        mc('medium', S`Which line is parallel to $4x - 2y = 7$?`,
          [S`$y = -2x + 1$`, S`$y = 4x + 7$`, S`$y = \frac12 x - 3$`, S`$y = 2x + 9$`], 3, S`Solve for $y$ first.`,
          S`$4x - 2y = 7$ gives $y = 2x - 3.5$, so parallel lines have slope $2$.`,
          [S`Slope $-2$ has the sign wrong after solving for $y$.`, S`$4$ is the coefficient before dividing by $2$.`, S`$\frac12$ is the reciprocal of the slope.`]),
        mc('hard', S`Which statement about the line $x = 3$ is true?`,
          [S`Its slope is $0$`, S`Its slope is $3$`, S`It has no slope, since the run is zero`, S`It is the graph of a function $y = mx + b$`], 2, S`Pick two points on the line and compute rise over run.`,
          S`Every point has $x = 3$, so the run between two points is zero and the slope is undefined.`,
          [S`Slope $0$ belongs to horizontal lines.`, S`$3$ is the $x$-intercept.`, S`$y = mx + b$ gives exactly one $y$ for each $x$. This line has every $y$ at $x = 3$.`])
      ],
      freeResponse: [
        num('easy', S`What is the slope of the line through $(-2, 7)$ and $(4, -5)$?`,
          -2, () => (-5 - 7) / (4 - (-2)), S`Subtract the coordinates in the same order.`,
          S`$m = \frac{-5 - 7}{4 - (-2)} = \frac{-12}{6} = -2$.`),
        num('medium', S`What is the $y$-intercept of the line through $(2, 3)$ and $(6, 11)$?`,
          -1, () => 3 - (11 - 3) / (6 - 2) * 2, S`Find the slope, then use one point.`,
          S`$m = 2$, and $3 = 2 \cdot 2 + b$ gives $b = -1$.`),
        num('medium', S`A line has slope $-1.5$ and passes through $(4, 20)$. What is $y$ when $x = 10$?`,
          11, () => 20 - 1.5 * (10 - 4), S`The change in $y$ is slope times change in $x$.`,
          S`$x$ increases by $6$, so $y$ changes by $-9$ to $11$.`),
        num('easy', S`Where does $5x + 2y = 20$ cross the $x$-axis? Enter the $x$ value.`,
          4, () => 20 / 5, S`On the $x$-axis, $y = 0$.`,
          S`$5x = 20$ gives $x = 4$.`),
        num('medium', S`A cart at constant velocity is at $12$ m when $t = 2$ s and at $27$ m when $t = 7$ s. At what time in seconds does it reach $60$ m?`,
          18, () => 2 + (60 - 12) / ((27 - 12) / (7 - 2)), S`Velocity is the slope of position against time. Here you know the output and want the input.`,
          S`The velocity is $3$ m/s. From $12$ m the cart has $48$ m to go, which takes $16$ s, so it arrives at $t = 2 + 16 = 18$ s.`),
        num('easy', S`A tank holds $480$ liters and drains at $15$ liters per minute. After how many minutes is it empty?`,
          32, () => 480 / 15, S`Write volume as $480 - 15t$.`,
          S`$480 - 15t = 0$ gives $t = 32$ minutes. The model stops there, since volume cannot be negative.`),
        num('medium', S`A line through $(1, 4)$ is parallel to $6x - 2y = 5$. What is its $y$-intercept?`,
          1, () => 4 - (6 / 2) * 1, S`Parallel lines share a slope.`,
          S`The slope is $3$, and $4 = 3 + b$ gives $b = 1$.`),
        num('medium', S`A line is perpendicular to a line with slope $\frac45$. What is its slope as a decimal?`,
          -1.25, () => -1 / (4 / 5), S`Take the negative reciprocal.`,
          S`$-\frac{5}{4} = -1.25$. The product of the two slopes is $-1$.`, 0.0005),
        num('hard', S`The points $(1, 2)$, $(3, 8)$, and $(5, k)$ lie on one line. What is $k$?`,
          14, () => 8 + (8 - 2) / (3 - 1) * (5 - 3), S`Equal slopes between neighboring points.`,
          S`The slope is $3$, so from $(3, 8)$ two more steps in $x$ give $k = 14$.`),
        num('hard', S`The line $y = -2x + b$, with $b > 0$, forms a triangle with the two axes. The area of the triangle is $16$. What is $b$?`,
          8, () => Math.sqrt(16 * 2 * 2), S`Find both intercepts in terms of $b$. They give the legs of a right triangle.`,
          S`The line crosses the axes at $y = b$ and at $x = \frac{b}{2}$. The area is $\frac12 \cdot b \cdot \frac{b}{2} = \frac{b^2}{4} = 16$, so $b^2 = 64$ and $b = 8$.`)
      ],
      multiPart: [
        chain('medium', S`A water bill is linear in the volume used. Using $10$ cubic meters costs $31$ dollars, and using $25$ costs $61$ dollars.`, [
          part(S`What is the price per cubic meter in dollars?`, 2, () => (61 - 31) / (25 - 10), S`$\frac{30}{15} = 2$.`),
          part(S`What is the fixed charge in dollars?`, 11, () => 31 - 2 * 10, S`$31 - 2 \cdot 10 = 11$.`),
          part(S`What is the bill in dollars for $40$ cubic meters?`, 91, () => 11 + 2 * 40, S`$11 + 80 = 91$.`),
          part(S`Check with an independent route: how much more than $61$ is this bill?`, 30, () => 2 * (40 - 25), S`$15$ more cubic meters at $2$ dollars each is $30$, and $61 + 30 = 91$.`)
        ], S`Two data points fix a linear model: the slope is a rate and the intercept is a fixed cost.`)
      ],
      strategySelect: [
        pick('easy', S`You know two points on a line and want its equation.`,
          [S`Guess the intercept from a sketch`, S`Compute the slope, then use point-slope form with either point`, S`Add the two points`, S`Use the $x$-coordinate of one point as the slope`], 1,
          S`Point-slope form needs only a slope and one point.`,
          [S`A sketch gives only approximate values.`, S`Adding coordinates has no geometric meaning here.`, S`Slope compares changes, not single coordinates.`])
      ],
      flashCards: [
        card('define', S`What are the units of slope?`, S`Units of $y$ per unit of $x$.`),
        card('how', S`How do you find the intercepts of $Ax + By = C$?`, S`Set $x = 0$ for the $y$-intercept and $y = 0$ for the $x$-intercept.`),
        card('define', S`Which lines have zero slope and which have none?`, S`Horizontal lines have slope $0$. Vertical lines have no slope.`)
      ],
      verificationHabits: [
        habit('Sign', S`A line falling from left to right has negative slope.`),
        habit('Special value', S`Substitute both given points into your final equation.`),
        habit('Dimensions', S`Keep the units of the slope. Dollars per kilometer differs from kilometers per dollar.`),
        habit('Domain', S`State where the model applies. A tank cannot hold a negative volume.`)
      ],
      counterexamples: [
        counter(S`Every straight line is the graph of $y = mx + b$.`, S`$x = 3$ contains $(3,0)$ and $(3,5)$, and no $m$ and $b$ fit both.`, S`Vertical lines have no slope.`),
        counter(S`Two lines with different intercepts never meet.`, S`$y = x$ and $y = 2x + 1$ meet at $(-1, -1)$.`, S`Parallel lines need equal slopes.`)
      ]
    },

    'absolute-value-variation': {
      exercises: [
        mc('medium', S`Which set solves $|x| > 3$?`,
          [S`$-3 < x < 3$`, S`$x > 3$ only`, S`$x < -3$ or $x > 3$`, S`$x > -3$`], 2, S`Which numbers are more than $3$ units from zero?`,
          S`Distance from $0$ exceeds $3$ on both sides.`,
          [S`Those numbers are within $3$ of zero.`, S`This misses the negative side.`, S`This includes $0$, whose distance is $0$.`]),
        mc('hard', S`Which expression equals $\sqrt{x^2}$ for every real $x$?`,
          [S`$|x|$`, S`$x$`, S`$-x$`, S`$\pm x$`], 0, S`Test $x = -5$.`,
          S`The square root is never negative, so $\sqrt{x^2} = |x|$.`,
          [S`At $x = -5$ it gives $-5$, but the root is $5$.`, S`At $x = 5$ it gives $-5$.`, S`The symbol $\sqrt{\ }$ names one value, the nonnegative root.`]),
        mc('easy', S`If $y$ varies inversely with $x$, which quantity stays constant?`,
          [S`$x + y$`, S`$xy$`, S`$y/x$`, S`$x - y$`], 1, S`Write $y = k/x$.`,
          S`$xy = k$.`,
          [S`A constant sum is a different relation.`, S`$y/x$ is constant for direct variation.`, S`A constant difference describes a line of slope $1$.`])
      ],
      freeResponse: [
        num('easy', S`What is the sum of the solutions of $|x - 5| = 8$?`,
          10, () => (5 + 8) + (5 - 8), S`Solve both cases.`,
          S`The solutions are $13$ and $-3$, with sum $10$, twice the center.`),
        num('medium', S`How many real solutions does $|2x + 1| = -3$ have?`,
          0, () => (-3 < 0 ? 0 : 2), S`Can a distance be negative?`,
          S`Absolute value is never negative, so there are $0$ solutions. Writing two cases would produce false answers.`),
        num('easy', S`What is the larger solution of $|3x - 6| = 12$?`,
          6, () => (6 + 12) / 3, S`Set $3x - 6 = \pm 12$.`,
          S`$x = 6$ or $x = -2$, so the larger is $6$.`),
        num('medium', S`How many integers $x$ satisfy $|x - 2| \le 3$?`,
          7, () => (2 + 3) - (2 - 3) + 1, S`Find the interval first.`,
          S`$-1 \le x \le 5$ holds $7$ integers. Both ends count.`),
        num('easy', S`What is the distance on a number line between $-8$ and $5$?`,
          13, () => Math.abs(5 - (-8)), S`Distance is $|b - a|$.`,
          S`$|5 - (-8)| = 13$.`),
        num('medium', S`$y$ varies directly with $x$, and $y = 35$ when $x = 5$. What is $y$ when $x = 12$?`,
          84, () => 35 / 5 * 12, S`Find $k$ first.`,
          S`$k = 7$, so $y = 84$.`),
        num('medium', S`$6$ equal pumps empty a pit in $10$ hours. How many hours do $15$ such pumps need?`,
          4, () => 6 * 10 / 15, S`Pump-hours stay fixed.`,
          S`The job is $60$ pump-hours, so $15$ pumps need $4$ hours.`),
        num('hard', S`$y$ varies directly with $x^2$, and $y = 20$ when $x = 2$. What is $y$ when $x = 5$?`,
          125, () => 20 / 2 ** 2 * 5 ** 2, S`Find $k$ in $y = kx^2$.`,
          S`$k = 5$, so $y = 125$. Scaling $x$ by $2.5$ scales $y$ by $6.25$.`),
        num('hard', S`Solve $|x - 1| = |x - 7|$.`,
          4, () => (1 + 7) / 2, S`Which point is equally far from $1$ and $7$?`,
          S`The midpoint $x = 4$ is the only solution. Thinking in distances beats four sign cases.`),
        num('hard', S`How many integers $x$ satisfy $|x| + |x - 4| = 4$?`,
          5, () => { let c = 0; for (let x = -20; x <= 20; x += 1) if (Math.abs(x) + Math.abs(x - 4) === 4) c += 1; return c; }, S`Read it as a sum of two distances.`,
          S`The distances to $0$ and to $4$ add to $4$ exactly when $x$ lies between them: $0, 1, 2, 3, 4$.`),
        num('medium', S`The light level from a small lamp varies inversely with the square of the distance. It is $90$ lux at $2$ m. What is it in lux at $6$ m?`,
          10, () => 90 * 2 ** 2 / 6 ** 2, S`Write $E = \frac{k}{d^2}$ and find $k$.`,
          S`$k = 90 \cdot 2^2 = 360$, so $E = \frac{360}{36} = 10$ lux. Three times the distance leaves one ninth of the light.`)
      ],
      multiPart: [
        chain('medium', S`A part must be $12.00$ mm long, within $0.05$ mm. So its length $L$ satisfies $|L - 12| \le 0.05$.`, [
          part(S`What is the smallest allowed length in mm?`, 11.95, () => 12 - 0.05, S`$12 - 0.05 = 11.95$.`, 0.0005),
          part(S`What is the largest allowed length in mm?`, 12.05, () => 12 + 0.05, S`$12 + 0.05 = 12.05$.`, 0.0005),
          part(S`How wide is the allowed interval in mm?`, 0.1, () => 2 * 0.05, S`The width is twice the tolerance.`, 0.0005),
          part(S`Check with a part of length $12.08$ mm: how far in mm is it beyond the limit?`, 0.03, () => 12.08 - 12.05, S`$12.08 - 12.05 = 0.03$, so it fails.`, 0.0005)
        ], S`$|x - a| \le r$ describes the interval of radius $r$ about $a$.`)
      ],
      strategySelect: [
        pick('medium', S`You want to solve $|2x - 5| < 9$.`,
          [S`Solve only $2x - 5 < 9$`, S`Rewrite as $-9 < 2x - 5 < 9$`, S`Square and drop the sign`, S`Write two equations and stop`], 1,
          S`Within $9$ of zero means between $-9$ and $9$, so $-2 < x < 7$.`,
          [S`This allows very negative $x$, whose distance is large.`, S`Squaring can work, but you must still solve the quadratic inequality.`, S`Equations give only the endpoints.`])
      ],
      flashCards: [
        card('define', S`What does $|x - a|$ measure?`, S`The distance between $x$ and $a$ on the number line.`),
        card('define', S`In $y = kx$, what happens to $y$ when $x$ doubles? In $y = k/x$?`, S`Direct: $y$ doubles. Inverse: $y$ halves.`),
        card('how', S`How do you find the constant of variation?`, S`Substitute one known pair and solve for $k$.`)
      ],
      verificationHabits: [
        habit('Sign', S`An absolute value cannot equal a negative number.`),
        habit('Special value', S`Substitute each solution back into the original equation.`),
        habit('Limiting case', S`For inverse variation, very large $x$ should make $y$ small.`),
        habit('Dimensions', S`The constant $k$ carries units. Compute them from one data pair.`)
      ],
      counterexamples: [
        counter(S`$|a - b| = |a| - |b|$.`, S`At $a = 2$, $b = 5$, the left side is $3$ and the right side is $-3$.`, S`Absolute value does not distribute over subtraction.`),
        counter(S`If $y$ increases when $x$ increases, then $y$ varies directly with $x$.`, S`$y = x + 2$ increases, but $y/x$ is $3$ at $x = 1$ and $2$ at $x = 2$.`, S`Direct variation needs a constant ratio, so the line passes through the origin.`)
      ]
    }
  });
})();
