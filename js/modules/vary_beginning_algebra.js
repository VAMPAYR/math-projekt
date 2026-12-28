/* Problems of Beginning Algebra that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs beginning-algebra tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};
  const whole = Number.isInteger;

  /* A negative number in brackets, as in 4 + (-3). */
  const inBrackets = n => (n < 0 ? `(${n})` : String(n));
  const divisorCount = n => { let k = 0; for (let d = 1; d <= n; d++) if (n % d === 0) k++; return k; };

  numbers['beginning-algebra::linear-equations-one-var'] = [
    {
      question: 'A taxi charges @f dollars plus @r dollars per kilometer. If the total is @t dollars, how many kilometers were traveled?',
      first: { f: 4, r: 3, x: 6 },
      draw: r => ({ f: r.int(3, 9), r: r.int(2, 6), x: r.int(4, 15) }),
      work: v => ({ p: v.r * v.x, t: v.f + v.r * v.x }),
      explanation: S`$@f+@rd=@t$, so $@rd=@p$ and $d=@x$ km. Check: $@f+@r(@x)=@t$ dollars.`,
      slips: [
        [v => v.t / v.r, 'You divided the whole price by $@r$. The first $@f$ dollars are a fixed fee. Take them off, then divide.'],
        [v => v.p, '$@p$ dollars is the part for the distance. Each kilometer costs $@r$ dollars, so one division is left.']
      ]
    },
    {
      question: 'Solve: $x + @a = @b$. $x =$?',
      first: { a: 7, x: 5 },
      draw: r => ({ a: r.int(3, 15), x: r.int(3, 15) }),
      work: v => ({ b: v.x + v.a }),
      explanation: '$x = @b - @a = @x$.',
      slips: [[v => v.a + v.b, 'You added $@a$. To undo “plus $@a$”, subtract $@a$ from both sides.']]
    },
    {
      question: 'Solve: $@ax - @b = 0$. $x =$?',
      first: { a: 3, x: 3 },
      draw: r => ({ a: r.int(2, 9), x: r.int(2, 12) }),
      work: v => ({ b: v.a * v.x }),
      explanation: S`$@ax = @b \Rightarrow x = @x$.`,
      slips: [
        [v => -v.x, 'Check the sign. Adding $@b$ to both sides makes the right side positive.'],
        [v => v.b, 'You have $@ax = @b$. One step is left: divide both sides by $@a$.']
      ]
    },
    {
      question: 'Solve: $@ax + @b = @cx + @d$. $x =$?',
      first: { c: 3, p: 2, b: 2, x: 4 },
      draw: r => ({ c: r.int(2, 6), p: r.int(2, 5), b: r.int(1, 9), x: r.int(2, 9) }),
      work: v => ({ a: v.c + v.p, d: v.p * v.x + v.b, q: v.p * v.x }),
      explanation: S`$@ax - @cx = @d - @b \Rightarrow @px = @q \Rightarrow x = @x$.`,
      slips: [
        [v => (v.d + v.b) / v.p, 'The $@b$ changed sides but kept its sign. Subtract $@b$ from both sides.'],
        [v => v.q / (v.a + v.c), 'You added the $x$ terms. Subtract $@cx$ from both sides, so that $x$ stays on one side.']
      ]
    },
    {
      question: S`Solve: $\frac{x}{@a} + \frac{x}{@b} = @c$. $x =$?`,
      first: { a: 3, b: 4, k: 1 },
      draw: r => { const [a, b] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6], [2, 7]]); return { a, b, k: r.int(1, 5) }; },
      work: (v, w) => { const m = v.a * v.b / w.gcd(v.a, v.b); const s = m / v.a + m / v.b; return { m, p: m / v.a, q: m / v.b, s, x: m * v.k, c: s * v.k, t: m * s * v.k }; },
      hint: '<p>Multiply everything by @m to clear fractions.</p>',
      explanation: S`$@px + @qx = @t \Rightarrow @sx = @t \Rightarrow x = @x$.`,
      slips: [
        [v => v.c / v.s, 'The right side needs the factor $@m$ too.'],
        [v => v.c * (v.a + v.b) / 2, 'Fractions do not add by their denominators. Multiply every term by $@m$ first.']
      ]
    },
    {
      question: 'Solve: $x - @a = @b$. $x =$?',
      first: { a: 4, b: 9 },
      draw: r => ({ a: r.int(2, 12), b: r.int(3, 15) }),
      work: v => ({ x: v.a + v.b }),
      explanation: 'Add $@a$ to both sides: $x = @x$. Check: $@x - @a = @b$.',
      slips: [[v => v.b - v.a, 'You subtracted $@a$. To undo “minus $@a$”, add $@a$ to both sides.']]
    },
    {
      question: 'Solve: $@a(x - @b) = @c$. $x =$?',
      first: { a: 4, b: 3, q: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), q: r.int(2, 9) }),
      work: v => ({ x: v.b + v.q, c: v.a * v.q }),
      explanation: 'Divide by $@a$: $x - @b = @q$, so $x = @x$.',
      slips: [
        [v => (v.c + v.b) / v.a, 'The $@a$ multiplies the $@b$ too. Divide both sides by $@a$ first.'],
        [v => v.q, 'That is $x - @b$. Add $@b$ to reach $x$.'],
        [v => v.q - v.b, 'After the division you have $x - @b = @q$. Undo “minus $@b$” with an addition.']
      ]
    },
    {
      question: S`After a $@p\%$ increase, a price is $@n$ dollars. What was the original price in dollars?`,
      first: { p: 15, x: 60 },
      draw: r => ({ p: r.pick([5, 10, 15, 20, 25, 30, 40, 50]), x: 20 * r.int(2, 12) }),
      work: (v, w) => ({ g: w.round(1 + v.p / 100, 2), n: w.round(v.x * (1 + v.p / 100), 2) }),
      explanation: S`$@gp = @n$, so $p = @x$. The $@p\%$ is taken on the original price, so subtracting $@p\%$ of $@n$ would be wrong.`,
      slips: [[v => v.n * (1 - v.p / 100), S`You took $@p\%$ off the new price. The increase was $@p\%$ of the old price, so divide by $@g$.`]]
    },
    {
      question: S`Solve: $\frac{2x - @b}{3} = \frac{x + @c}{2}$. $x =$?`,
      first: { b: 1, c: 4 },
      draw: r => ({ b: r.int(1, 9), c: r.int(1, 9) }),
      work: v => ({ p: 2 * v.b, q: 3 * v.c, x: 2 * v.b + 3 * v.c }),
      explanation: 'Multiply by $6$: $2(2x - @b) = 3(x + @c)$, so $4x - @p = 3x + @q$ and $x = @x$.',
      slips: [[v => v.b + v.c, 'The factors $2$ and $3$ multiply both terms in each bracket.']]
    },
    {
      question: 'Solve: $@ax = @b$. $x =$?',
      first: { a: 6, x: 7 },
      draw: r => ({ a: r.int(3, 12), x: r.int(3, 12) }),
      work: v => ({ b: v.a * v.x }),
      explanation: 'Divide both sides by $@a$: $x = @x$.',
      slips: [[v => v.b - v.a, '$@ax$ means $@a$ times $x$. Undo it with a division.']]
    },
    {
      question: 'Solve: $@a - @bx = @c$. $x =$?',
      first: { b: 2, c: 1, x: 3 },
      draw: r => ({ b: r.int(2, 6), c: r.int(1, 9), x: r.int(2, 9) }),
      work: v => ({ a: v.c + v.b * v.x, d: v.b * v.x }),
      explanation: '$-@bx = -@d$, so $x = @x$. Check: $@a - @d = @c$.',
      slips: [
        [v => -v.x, 'Both sides are negative here. A negative number divided by a negative number is positive.'],
        [v => (v.a + v.c) / v.b, 'Subtract $@a$ from both sides. The right side becomes $@c - @a$.']
      ]
    },
    {
      question: 'Solve: $@ax + @b = @cx - @d$. $x =$?',
      first: { a: 2, k: 3, b: 5, x: 5 },
      draw: r => ({ a: r.int(2, 6), k: r.int(2, 5), b: r.int(1, 12), x: r.int(2, 9) }),
      work: v => ({ c: v.a + v.k, s: v.k * v.x, d: v.k * v.x - v.b }),
      when: v => v.d >= 1,
      explanation: '$@s = @kx$, so $x = @x$.',
      slips: [
        [v => -v.x, 'The signs switched. Subtract $@ax$ from both sides, so the $x$ terms stay positive.'],
        [v => (v.b - v.d) / v.k, 'Undo “minus $@d$” by adding $@d$ to both sides.']
      ]
    },
    {
      question: S`How many liters of a $@h\%$ acid solution must you add to $@n$ liters of a $@l\%$ solution to get a $@m\%$ solution?`,
      first: { l: 10, i: 10, j: 20, n: 6 },
      draw: r => ({ l: 5 * r.int(1, 5), i: 5 * r.int(1, 5), j: 5 * r.int(1, 7), n: r.int(2, 20) }),
      work: (v, w) => ({
        m: v.l + v.i, h: v.l + v.i + v.j, x: v.n * v.i / v.j, a: w.round(v.l * v.n / 100, 4), b: (v.l + v.i + v.j) / 100, c: (v.l + v.i) / 100, d: v.j / 100, e: w.round(v.i * v.n / 100, 4)
      }),
      when: v => whole(v.x) && v.x >= 2 && v.x !== v.n && v.x <= 30,
      explanation: 'Count pure acid: $@a + @bv = @c(@n + v)$, so $@dv = @e$ and $v = @x$ liters.',
      slips: [[v => v.n, S`Equal amounts give the middle of $@l\%$ and $@h\%$, and $@m\%$ is not the middle.`]]
    },
    {
      question: S`$@p\%$ of a number is $@b$. What is the number?`,
      first: { p: 30, x: 90 },
      draw: r => ({ p: 5 * r.int(1, 16), x: 10 * r.int(3, 20) }),
      work: v => ({ d: v.p / 100, b: v.p * v.x / 100 }),
      when: v => whole(v.b) && v.p !== 50,
      explanation: '$@dn = @b$, so $n = @x$.',
      slips: [[v => v.b * v.p / 100, S`You took $@p\%$ of $@b$. Here $@b$ is the result, so the number itself is larger.`]]
    },
    {
      question: 'One hose fills a pool in $@a$ hours. With a second hose also open, filling takes $@b$ hours. How many hours would the second hose need alone?',
      first: { m: 2, n: 1, k: 2 },
      draw: r => ({ m: r.int(1, 4), n: r.int(1, 4), k: r.int(1, 4) }),
      work: v => ({ a: v.k * v.m * (v.m + v.n), x: v.k * v.n * (v.m + v.n), b: v.k * v.m * v.n }),
      when: v => v.m !== v.n && v.b > 1 && v.a <= 60 && v.x <= 60,
      explanation: S`Rates add: $\frac{1}{@a} + \frac{1}{t} = \frac{1}{@b}$, so $\frac{1}{t} = \frac{1}{@x}$ and $t = @x$.`,
      slips: [[v => v.a - v.b, 'Hours do not subtract. Compare how much of the pool each hose fills in one hour.']]
    },
    {
      question: 'Two numbers are in the ratio $@a:@b$ and add to $@s$. What is the smaller number?',
      first: { a: 4, i: 3, k: 6 },
      draw: r => ({ a: r.int(2, 7), i: r.int(1, 6), k: r.int(3, 12) }),
      work: (v, w) => ({ b: v.a + v.i, n: 2 * v.a + v.i, s: (2 * v.a + v.i) * v.k, x: v.a * v.k, g: w.gcd(v.a, v.i) }),
      when: v => v.g === 1,
      explanation: 'Write them as $@ak$ and $@bk$. Then $@nk = @s$, so $k = @k$ and the smaller is $@a(@k) = @x$.',
      slips: [
        [v => v.k, 'That is one part. The smaller number has $@a$ of these parts.'],
        [v => v.b * v.k, 'That is the larger number. Read the question once more.']
      ]
    },
    {
      question: S`Solve: $\frac{x}{@a} + @b = @c$. $x =$?`,
      first: { a: 5, b: 3, q: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 9), q: r.int(2, 9) }),
      work: v => ({ c: v.q + v.b, x: v.a * v.q }),
      explanation: S`$\frac{x}{@a} = @q$, so $x = @x$.`,
      slips: [
        [v => v.q / v.a, 'The $x$ is divided by $@a$. Undo that with a multiplication.'],
        [v => v.a * v.c - v.b, 'Take away the $@b$ first, then multiply by $@a$.']
      ]
    },
    {
      question: 'Solve: $3(x - @a) - 2(x + @b) = 4x + @c$. $x =$?',
      first: { a: 2, b: 1, x: -3 },
      draw: r => ({ a: r.int(1, 5), b: r.int(1, 5), x: r.int(-9, -2) }),
      work: v => ({ p: 3 * v.a + 2 * v.b, s: -3 * v.x, c: -3 * v.x - 3 * v.a - 2 * v.b }),
      when: v => v.c >= 1,
      explanation: 'The left side is $x - @p$. Then $x - @p = 4x + @c$ gives $-@s = 3x$, so $x = @x$.',
      slips: [
        [v => -v.x, 'Check the sign in the last step: $-@s = 3x$.'],
        [v => -(3 * v.a - 2 * v.b + v.c) / 3, 'The minus sign in front of $2(x + @b)$ changes both signs in the bracket.']
      ]
    },
    {
      question: S`Solve: $\frac{x}{@a} = @b$. $x =$?`,
      first: { a: 3, b: 9 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 12) }),
      work: v => ({ x: v.a * v.b }),
      explanation: 'Multiply both sides by $@a$: $x = @x$.',
      slips: [[v => v.b / v.a, 'You divided once more. Undo a division with a multiplication.']]
    },
    {
      question: 'Three consecutive integers add to $@s$. What is the smallest?',
      first: { x: 31 },
      draw: r => ({ x: r.int(6, 60) }),
      work: v => ({ s: 3 * v.x + 3, p: 3 * v.x }),
      explanation: '$n + (n+1) + (n+2) = @s$ gives $3n = @p$, so $n = @x$.',
      slips: [
        [v => v.s / 3, 'That is the middle number. The question asks for the smallest.'],
        [v => v.x + 2, 'That is the largest of the three. The question asks for the smallest.']
      ]
    },
    {
      question: 'Solve: $@ax + @b = @c$. $x =$?',
      first: { a: 2, b: 1, x: 7 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 12), x: r.int(2, 12) }),
      work: v => ({ d: v.a * v.x, c: v.a * v.x + v.b }),
      explanation: '$@ax = @d$, so $x = @x$.',
      slips: [
        [v => (v.c + v.b) / v.a, 'Undo “plus $@b$” by subtracting $@b$ from both sides.'],
        [v => v.d, 'You have $@ax = @d$. Divide both sides by $@a$ to finish.']
      ]
    },
    {
      question: 'Solve: $@a(x - @b) + @cx = @d$. $x =$?',
      first: { i: 2, j: 5, b: 5, x: 10 },
      draw: r => ({ i: r.int(1, 6), j: r.int(1, 6), b: r.pick([5, 10, 20]), x: 10 * r.int(1, 8) }),
      work: (v, w) => ({ a: v.i / 10, c: v.j / 10, p: w.round(v.i * v.b / 10, 2), s: (v.i + v.j) / 10, t: w.round((v.i + v.j) * v.x / 10, 2), d: w.round(((v.i + v.j) * v.x - v.i * v.b) / 10, 2) }),
      when: v => v.s !== 1 && v.x > v.b,
      explanation: '$@ax - @p + @cx = @d$, so $@sx = @t$ and $x = @x$.',
      slips: [[v => (v.d + v.b) / v.s, 'The $@a$ multiplies the $@b$ as well.']]
    },
    {
      question: 'Solve: $@a + x = @b$. $x =$?',
      first: { a: 5, x: -3 },
      draw: r => ({ a: r.int(4, 18), x: r.int(-12, -2) }),
      work: v => ({ b: v.a + v.x }),
      when: v => v.b >= 1,
      explanation: 'Subtract $@a$: $x = @b - @a = @x$.',
      slips: [
        [v => -v.x, 'Check the sign. $@a$ is already more than $@b$, so $x$ has to pull the sum down.'],
        [v => v.a + v.b, 'Undo “plus $@a$” by subtracting $@a$ from both sides.']
      ]
    },
    {
      question: 'Plan A costs $@a$ dollars plus $@b$ dollars per minute. Plan B costs $@c$ dollars plus $@d$ dollars per minute. After how many minutes do they cost the same?',
      first: { a: 20, i: 10, j: 5, x: 300 },
      draw: r => ({ a: r.int(8, 30), i: r.int(4, 15), j: r.int(3, 10), x: 50 * r.int(2, 10) }),
      work: v => ({ b: ((v.i + v.j) / 100).toFixed(2), d: (v.i / 100).toFixed(2), e: (v.j / 100).toFixed(2), f: v.j * v.x / 100, c: v.a + v.j * v.x / 100 }),
      when: v => whole(v.f) && v.f >= 5,
      explanation: '$@a + @bm = @c + @dm$ gives $@em = @f$, so $m = @x$.',
      slips: [[v => v.f / v.b, 'Both plans charge per minute. Use the difference between their prices per minute.']]
    },
    {
      question: 'Solve: $-@ax = @b$. $x =$?',
      first: { a: 4, x: -7 },
      draw: r => ({ a: r.int(2, 12), x: r.int(-12, -2) }),
      work: v => ({ b: -v.a * v.x }),
      explanation: 'Divide both sides by $-@a$: $x = @x$.',
      slips: [[v => -v.x, 'A negative number times $x$ gives a positive result here. Which sign must $x$ have?']]
    },
    {
      question: 'Ana is $@k$ times as old as Ben. In $@n$ years, Ana will be twice as old as Ben. How old is Ben now?',
      first: { k: 3, x: 12 },
      draw: r => ({ k: r.int(3, 6), x: r.int(3, 16) }),
      work: v => ({ n: (v.k - 2) * v.x, a: v.k * v.x, c: (2 * v.k - 2) * v.x, d: (v.k - 1) * v.x }),
      when: v => v.n <= 30 && v.a <= 60,
      explanation: '$@kb + @n = 2(b + @n)$ gives $b = @x$. Check: ages $@a$ and $@x$ become $@c$ and $@d$.',
      slips: [
        [v => v.a, 'That is the age of Ana. The question asks for Ben.'],
        [v => v.d, 'That is the age of Ben in $@n$ years. The question asks for his age now.']
      ]
    },
    {
      question: 'Solve: $@ax - @b = @cx + @d$. $x =$?',
      first: { c: 5, k: 3, b: 3, x: 5 },
      draw: r => ({ c: r.int(2, 6), k: r.int(2, 5), b: r.int(1, 12), x: r.int(2, 9) }),
      work: v => ({ a: v.c + v.k, s: v.k * v.x, d: v.k * v.x - v.b }),
      when: v => v.d >= 1,
      explanation: '$@kx = @s$, so $x = @x$.',
      slips: [
        [v => (v.d - v.b) / v.k, 'Undo “minus $@b$” by adding $@b$ to both sides.'],
        [v => v.s / (v.a + v.c), 'You added the $x$ terms. Subtract $@cx$ from both sides.']
      ]
    },
    {
      question: S`A price rises by $@p\%$. By what percent must the new price fall to return to the start?`,
      first: { p: 25 },
      draw: r => ({ p: r.pick([25, 60, 100, 150, 300, 400]) }), /* the few rises with a clean answer */
      work: (v, w) => ({ g: w.round(1 + v.p / 100, 2), f: w.round(v.p / (100 + v.p), 4), x: w.round(100 * v.p / (100 + v.p), 2) }),
      explanation: S`With $f$ the fraction removed, $@g(1 - f) = 1$, so $f = @f$, which is $@x\%$.`,
      check: v => Math.abs((1 + v.p / 100) * (1 - v.x / 100) - 1) < 1e-9,
      slips: [[v => v.p, S`$@p\%$ of the new price is more than $@p\%$ of the old price. Start from $100$ dollars and try it.`]]
    },
    {
      question: 'Solve: $@ax + @b = @c$. $x =$?',
      first: { a: 0.25, b: 2, x: 12 },
      draw: r => ({ a: r.pick([0.2, 0.25, 0.4, 0.5, 0.75, 1.5]), b: r.int(1, 9), x: 2 * r.int(2, 20) }),
      work: (v, w) => ({ d: w.round(v.a * v.x, 4), c: w.round(v.a * v.x + v.b, 4) }),
      when: v => whole(v.d),
      explanation: '$@ax = @d$, so $x = @x$.',
      slips: [
        [v => v.d * v.a, 'You multiplied by $@a$. The $x$ has the factor $@a$, so divide by $@a$.'],
        [v => (v.c + v.b) / v.a, 'Undo “plus $@b$” by subtracting $@b$ from both sides.']
      ]
    },
    {
      question: 'Machine A does a job in $@a$ hours and machine B in $@b$ hours. A runs alone for $@c$ hours, then both run together. How many more hours until the job is done? Give $1$ decimal place.',
      first: { a: 10, b: 15, d: 0.4 },
      draw: r => { const [a, b] = r.pick([[10, 15], [20, 30], [10, 40], [5, 20], [20, 80], [10, 90], [20, 5]]); return { a, b, d: r.int(1, 8) / 10 }; },
      work: (v, w) => { const h = w.round(v.a * v.b / (v.a + v.b), 4); return { h, c: w.round(v.a * v.d, 4), e: w.round(1 - v.d, 2), x: w.round((1 - v.d) * h, 4) }; },
      when: v => whole(v.c) && v.c >= 2 && v.x > 1,
      explanation: S`A finishes $@d$ of the job. The remaining $@e$ goes at $\frac{1}{@a} + \frac{1}{@b} = \frac{1}{@h}$ per hour, so $@e \times @h = @x$ hours.`,
      slips: [[v => v.h, 'Together they need $@h$ hours for a whole job. Part of the job is already done.']]
    },
    {
      question: S`A shop takes $@p\%$ off a coat and then subtracts an $8$ dollar coupon. You pay $@t$ dollars. What was the original price in dollars?`,
      first: { p: 25, x: 80 },
      draw: r => ({ p: r.pick([10, 15, 20, 25, 30, 40, 50]), x: 20 * r.int(2, 12) }),
      work: (v, w) => ({ g: w.round(1 - v.p / 100, 2), s: w.round(v.x * (1 - v.p / 100), 2), t: w.round(v.x * (1 - v.p / 100) - 8, 2) }),
      explanation: '$@gp - 8 = @t$, so $@gp = @s$ and $p = @x$.',
      slips: [
        [v => (v.t - 8) / v.g, 'You paid less because of the coupon. Undo it by adding $8$ back.'],
        [v => v.s, S`$@s$ dollars is the price after the $@p\%$ discount. One step is left.`]
      ]
    },
    {
      question: S`You mix $@n$ kg of an alloy that is $@l\%$ copper with $x$ kg of an alloy that is $@h\%$ copper. The result is $@m\%$ copper. What is $x$, in kg?`,
      first: { l: 35, i: 15, j: 30, n: 2 },
      draw: r => ({ l: 5 * r.int(4, 10), i: 5 * r.int(1, 4), j: 5 * r.int(1, 7), n: r.int(2, 12) }),
      work: (v, w) => ({
        m: v.l + v.i, h: v.l + v.i + v.j, x: v.n * v.i / v.j, a: w.round(v.l * v.n / 100, 4), b: (v.l + v.i + v.j) / 100, c: (v.l + v.i) / 100, d: v.j / 100, e: w.round(v.i * v.n / 100, 4)
      }),
      when: v => whole(v.x) && v.x !== v.n && v.h <= 95,
      explanation: '$@a + @bx = @c(@n + x)$ gives $@dx = @e$, so $x = @x$ kg.',
      slips: [[v => v.n, S`Equal amounts would give the middle of $@l\%$ and $@h\%$, which is not $@m\%$.`]]
    },
    {
      question: 'Your first three test scores are $@a$, $@b$, and $@c$. What score on the fourth test gives an average of $@m$?',
      first: { a: 72, b: 85, c: 78, m: 82 },
      draw: r => ({ a: r.int(64, 92), b: r.int(64, 92), c: r.int(64, 92), m: r.int(75, 90) }),
      work: v => ({ t: 4 * v.m, s: v.a + v.b + v.c, x: 4 * v.m - v.a - v.b - v.c }),
      when: v => v.x <= 100 && v.x > v.m,
      hint: '<p>An average of $@m$ over four tests means a fixed total.</p>',
      explanation: 'The total must be $4(@m) = @t$. The first three add to $@s$, so you need $@t - @s = @x$.',
      slips: [[v => v.m, 'The first three scores average less than $@m$, so the fourth has to lift them.']]
    }
  ];

  /* TeX for a signed x term, such as "- 3x" or "+ x", and the same term inside a typed answer. */
  const term = (n, name = 'x') => `${n < 0 ? '-' : '+'} ${Math.abs(n) === 1 ? '' : Math.abs(n)}${name}`;
  const typed = n => (n < 0 ? String(n) : `+${n}`);
  const power = (base, n) => [`${base}^${n}`, `${base}${n}`];

  numbers['beginning-algebra::variables-expressions'] = [
    {
      question: 'Simplify: $@ax + @bx$',
      first: { a: 5, b: 3 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: v => ({ s: v.a + v.b }),
      accept: v => [`${v.s}x`],
      explanation: '$@ax + @bx = @sx$ (combine like terms).',
      check: v => v.a * 7 + v.b * 7 === v.s * 7,
      slips: [
        [v => `${v.a * v.b}x`, 'You multiplied $@a$ and $@b$. Adding like terms adds the numbers in front of $x$.'],
        [v => `${v.s}x^2`, 'Addition leaves the power of $x$ as it is. Count how many copies of $x$ you have.']
      ]
    },
    {
      question: 'Evaluate $@a^@n$:',
      first: { a: 2, n: 4 },
      draw: r => { const [a, n] = r.pick([[2, 3], [2, 4], [2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3], [6, 3], [3, 5], [7, 3], [2, 7]]); return { a, n }; },
      work: v => ({ s: Array(v.n).fill(v.a).join(' \\times '), x: v.a ** v.n }),
      explanation: '$@a^@n = @s = @x$.',
      slips: [[v => v.a * v.n, 'You multiplied $@a$ by $@n$. The exponent says how many factors of $@a$ to multiply.']]
    },
    {
      question: 'Simplify: $@a(@bx - @c) + @d$',
      first: { a: 4, b: 2, c: 3, d: 5 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 6), c: r.int(1, 6), d: r.int(1, 12) }),
      work: (v, w) => ({ p: v.a * v.b, q: v.a * v.c, s: w.plus(v.d - v.a * v.c), k: v.d - v.a * v.c }),
      when: v => v.k !== 0 && v.d !== v.c,
      accept: v => [`${v.p}x${typed(v.k)}`, `${v.p}x ${v.s}`],
      hint: '<p>Distribute the $@a$, then combine constants.</p>',
      explanation: '$@px - @q + @d = @px @s$.',
      check: v => [2, 5].every(x => v.a * (v.b * x - v.c) + v.d === v.p * x + v.k),
      slips: [
        [v => `${v.p}x${typed(v.d - v.c)}`, 'The $@a$ multiplies both terms in the bracket, the $@c$ too.'],
        [v => `${v.p}x${typed(v.q + v.d)}`, 'The product $@a(-@c)$ is negative. Keep the minus sign when you combine the constants.']
      ]
    },
    {
      question: 'If $x = -@n$, evaluate $x^3 - @ax^2 + @bx - @c$:',
      first: { n: 2, a: 3, b: 2, c: 1 },
      draw: r => ({ n: r.int(2, 4), a: r.int(2, 5), b: r.int(2, 5), c: r.int(1, 9) }),
      work: v => ({ p: v.n ** 3, q: v.a * v.n * v.n, s: v.b * v.n, x: -(v.n ** 3) - v.a * v.n * v.n - v.b * v.n - v.c, t: v.n ** 3 + v.a * v.n * v.n + v.b * v.n + v.c }),
      when: v => v.a !== v.n,
      explanation: '$(-@n)^3 - @a(-@n)^2 + @b(-@n) - @c = -@p - @q - @s - @c = -@t$.',
      slips: [
        [v => -v.p + v.q - v.s - v.c, 'The square of $-@n$ is positive. After that the minus sign in front of $@a$ still applies.'],
        [v => v.p - v.q - v.s - v.c, 'A negative number cubed stays negative. Work out $(-@n)^3$ once more.']
      ]
    },
    {
      question: 'Solve: $x - @a = @b$. $x =$?',
      first: { a: 7, b: 3 },
      draw: r => ({ a: r.int(3, 15), b: r.int(2, 15) }),
      work: v => ({ x: v.a + v.b }),
      explanation: '$x = @b + @a = @x$.',
      slips: [[v => v.b - v.a, 'You subtracted $@a$. To undo “minus $@a$”, add $@a$ to both sides.']]
    },
    {
      question: S`Solve: $\frac{x}{@a} = @b$. $x =$?`,
      first: { a: 4, b: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(3, 12) }),
      work: v => ({ x: v.a * v.b }),
      explanation: S`$x = @b \times @a = @x$.`,
      slips: [[v => v.b / v.a, 'The $x$ is already divided by $@a$. Undo that with a multiplication.']]
    },
    {
      question: 'A taxi ride costs @a dollars at the start and @b dollars for each km. Write the price of a ride of $x$ km as an expression.',
      first: { a: 4, b: 3 },
      draw: r => ({ a: r.int(3, 9), b: r.int(2, 7) }),
      when: v => v.a !== v.b,
      accept: v => [`${v.b}x+${v.a}`],
      explanation: S`The $x$ km cost $@b \cdot x$ dollars. Add the @a dollars at the start: $@bx + @a$.`,
      check: v => v.a > 0 && v.b > 0,
      slips: [
        [v => `${v.a}x+${v.b}`, S`You swapped the two prices. The @a dollars are paid only once.`],
        [v => `${v.a + v.b}x`, S`Only the price per km is multiplied by $x$. The start costs the same for every ride.`]
      ]
    },
    {
      question: 'Solve: $@a(x + @b) = @c$. $x =$?',
      first: { a: 3, b: 2, x: 5 },
      draw: r => ({ a: r.int(2, 9), b: r.int(1, 9), x: r.int(2, 12) }),
      work: v => ({ c: v.a * (v.x + v.b), p: v.a * v.b, q: v.a * v.x }),
      explanation: '$@ax + @p = @c$. $@ax = @q$. $x = @x$.',
      slips: [
        [v => (v.c - v.b) / v.a, 'The $@a$ multiplies the $@b$ too. Distribute first, or divide both sides by $@a$ first.'],
        [v => v.x + v.b, 'That is the value of $x + @b$. One subtraction is left.']
      ]
    },
    {
      question: S`Simplify: $@ax - (@bx - @c)$`,
      first: { a: 7, b: 2, c: 5 },
      draw: r => ({ a: r.int(4, 12), b: r.int(2, 9), c: r.int(1, 12) }),
      work: v => ({ d: v.a - v.b }),
      when: v => v.d >= 2,
      accept: v => [`${v.d}x+${v.c}`],
      explanation: S`Without the bracket the signs change: $@ax - @bx + @c$. Then $@ax - @bx = @dx$, so the result is $@dx + @c$.`,
      check: v => [2, 5].every(x => v.a * x - (v.b * x - v.c) === v.d * x + v.c),
      slips: [
        [v => `${v.d}x-${v.c}`, 'The minus sign in front of the bracket also changes the sign of the number.'],
        [v => `${v.a + v.b}x+${v.c}`, 'The minus sign in front of the bracket belongs to the first term as well.']
      ]
    },
    {
      question: 'Solve: $x + @a = @b$. $x =$?',
      first: { a: 5, x: 7 },
      draw: r => ({ a: r.int(3, 15), x: r.int(2, 15) }),
      work: v => ({ b: v.a + v.x }),
      explanation: '$x = @b - @a = @x$.',
      slips: [[v => v.a + v.b, 'You added $@a$. To undo “plus $@a$”, subtract $@a$ from both sides.']]
    },
    {
      question: S`What is the value of $(@ax)^2 - @ax^2$ at $x = @v$?`,
      first: { a: 3, v: 4 },
      draw: r => ({ a: r.int(2, 6), v: r.int(2, 9) }),
      work: v => ({ p: v.a * v.v, q: (v.a * v.v) ** 2, s: v.v * v.v, t: v.a * v.v * v.v, x: (v.a * v.v) ** 2 - v.a * v.v * v.v }),
      explanation: S`In $(@ax)^2$ the whole product is squared: $@p^2 = @q$. In $@ax^2$ only $x$ is squared: $@a \cdot @s = @t$. The difference is $@q - @t = @x$.`,
      slips: [
        [v => 0, 'The two terms are different. The bracket in the first one puts the factor under the square as well.'],
        [v => v.q - v.p, 'In the second term, square $x$ before you multiply.']
      ]
    },
    {
      question: S`$@ax + @by = @s$. What is $@cx + @dy$?`,
      first: { a: 2, b: 3, k: 4, s: 7 },
      draw: r => ({ a: r.int(2, 7), b: r.int(2, 7), k: r.int(2, 6), s: r.int(5, 30) }),
      work: v => ({ c: v.k * v.a, d: v.k * v.b, x: v.k * v.s }),
      when: v => v.a !== v.b,
      explanation: S`Both coefficients are @k times as large: $@cx + @dy = @k(@ax + @by)$. So the value is $@k \cdot @s = @x$.`,
      slips: [
        [v => v.s + v.k, S`Both terms are multiplied by @k, so the value is multiplied by @k as well.`],
        [v => v.s, 'The coefficients have changed, so the value changes as well.']
      ]
    },
    {
      question: S`Evaluate $@a - @b(x - @c)^2$ at $x = @v$.`,
      first: { a: 50, b: 2, c: 3, d: 4 },
      draw: r => ({ a: r.int(20, 99), b: r.int(2, 5), c: r.int(1, 9), d: r.sign() * r.int(2, 5) }),
      work: v => ({ v: v.c + v.d, e: v.d < 0 ? `(${v.d})` : String(v.d), q: v.d * v.d, p: v.b * v.d * v.d, x: v.a - v.b * v.d * v.d }),
      when: v => v.v > 0 && v.x !== 0,
      explanation: S`The bracket is $@v - @c = @d$, and its square is $@q$. Then $@b \cdot @q = @p$ and $@a - @p = @x$.`,
      slips: [
        [v => (v.a - v.b) * v.q, 'The multiplication comes before the subtraction.'],
        [v => v.a - (v.b * v.d) ** 2, S`Only the bracket is squared. The factor @b stands outside.`]
      ]
    },
    {
      question: 'Distributive property: $@a(x + @b) =$?',
      first: { a: 3, b: 4 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 12) }),
      work: v => ({ p: v.a * v.b }),
      accept: v => [`${v.a}x+${v.p}`, `${v.a}x + ${v.p}`],
      explanation: S`$@a \cdot x + @a \cdot @b = @ax + @p$.`,
      check: v => [2, 5].every(x => v.a * (x + v.b) === v.a * x + v.p),
      slips: [[v => `${v.a}x+${v.b}`, 'The $@a$ multiplies every term in the bracket, so the $@b$ gets multiplied too.']]
    },
    {
      question: 'Matches form a row of @n @w. Each side is one match, and neighbors share one match. How many matches does the row need?',
      first: { k: 4, n: 12 },
      draw: r => ({ k: r.int(3, 6), n: r.int(5, 40) }),
      work: v => ({ w: { 3: 'triangles', 4: 'squares', 5: 'pentagons', 6: 'hexagons' }[v.k], m: v.k - 1, p: (v.k - 1) * v.n, x: (v.k - 1) * v.n + 1 }),
      explanation: S`The first shape needs @k matches, and every further one adds @m. With $n$ shapes that is $@m \cdot n + 1$, so the row needs $@m \cdot @n + 1 = @x$ matches.`,
      slips: [
        [v => v.k * v.n, 'Neighbors share a match. You counted the shared matches twice.'],
        [v => v.p, S`That is correct for all shapes except the first one, which needs one match more.`]
      ]
    },
    {
      question: 'Profit formula: Revenue $-$ Cost. If $R = @ax$ and $C = @bx + @f$, at which $x$ do revenue and cost match? Enter a fraction or round to 1 decimal.',
      first: { b: 2, k: 3, f: 100 },
      draw: r => ({ b: r.int(2, 8), k: r.int(3, 9), f: 10 * r.int(5, 40) }),
      work: (v, w) => ({ a: v.b + v.k, x: v.f / v.k, t: w.round(v.f / v.k, 1) }),
      explanation: S`$@ax = @bx + @f$. $@kx = @f$. $x = @f/@k \approx @t$.`,
      check: v => Math.abs(v.a * v.x - v.b * v.x - v.f) < 1e-9,
      slips: [
        [v => v.f / v.a, 'The cost also has a part that grows with $x$. Subtract $@bx$ from both sides first.'],
        [v => v.f / (v.a + v.b), 'You added the $x$ terms. Subtract $@bx$ from both sides.']
      ]
    },
    {
      question: 'Evaluate: $-@a + @b =$?',
      first: { a: 5, x: 3 },
      draw: r => ({ a: r.int(2, 12), x: r.int(1, 12) }),
      work: v => ({ b: v.a + v.x }),
      explanation: '$-@a + @b = @x$.',
      slips: [
        [v => -(v.a + v.b), 'The signs differ here. Start at $-@a$ on the number line and move $@b$ steps to the right.'],
        [v => v.a + v.b, 'The $@a$ is negative. It takes away from $@b$.']
      ]
    },
    {
      question: S`$@a(x + @b) - @ax$ has the same value for every $x$. Which value?`,
      first: { a: 4, b: 7 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 15) }),
      work: v => ({ x: v.a * v.b }),
      when: v => v.a !== v.b,
      explanation: S`$@a(x + @b) = @ax + @a \cdot @b$. The terms $@ax$ and $-@ax$ cancel, and $@a \cdot @b = @x$ is left.`,
      slips: [
        [v => v.b, S`The factor @a multiplies both terms in the bracket.`],
        [v => v.a + v.b, S`The factor multiplies the number in the bracket. You added them.`]
      ]
    },
    {
      question: 'Simple interest: $I = Prt$. $P = @p, r = @r, t = @t$. $I =$?',
      first: { p: 1000, r: 0.05, t: 3 },
      draw: r => ({ p: 100 * r.int(5, 40), r: r.pick([0.02, 0.03, 0.04, 0.05, 0.06, 0.08]), t: r.int(2, 9) }),
      work: (v, w) => ({ x: w.round(v.p * v.r * v.t, 2) }),
      explanation: '$@p(@r)(@t) = @x$.',
      slips: [
        [v => v.p * v.r, 'That is the interest for one year. The money stays for $@t$ years.'],
        [v => v.p + v.x, 'That is the principal plus the interest. The question asks for $I$ alone.']
      ]
    },
    {
      question: S`$@ax + kx - @bx = @cx$ for every $x$. What is $k$?`,
      first: { a: 5, b: 3, x: 6 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12), x: r.int(2, 12) }),
      work: v => ({ c: v.a + v.x - v.b }),
      when: v => v.c >= 2 && v.a !== v.b,
      explanation: S`Compare the coefficients: $@a + k - @b = @c$. So $k = @c - @a + @b = @x$.`,
      slips: [
        [v => v.c - v.a - v.b, S`The term $@bx$ is subtracted on the left side. Add @b to undo this.`],
        [v => v.c, 'That is the sum of all three coefficients. The other two are known.']
      ]
    },
    {
      question: '$@a - (-@b) =$?',
      first: { a: 15, b: 3 },
      draw: r => ({ a: r.int(5, 30), b: r.int(2, 12) }),
      work: v => ({ x: v.a + v.b }),
      explanation: 'Subtracting negative = adding: $@a + @b = @x$.',
      slips: [[v => v.a - v.b, 'The two minus signs together make an addition.']]
    },
    {
      question: 'A rectangle is $x$ cm wide, and it is @a cm longer than wide. Write its perimeter as an expression without brackets.',
      first: { a: 6 },
      draw: r => ({ a: r.int(2, 25) }),
      work: v => ({ b: 2 * v.a }),
      accept: v => [`4x+${v.b}`],
      explanation: S`The sides are $x$ and $x + @a$, and each occurs twice: $2x + 2(x + @a) = 4x + @b$.`,
      check: v => [2, 5].every(x => 2 * x + 2 * (x + v.a) === 4 * x + v.b),
      slips: [
        [v => `2x+${v.a}`, 'That is one width and one length. The perimeter contains each side twice.'],
        [v => `x^2+${v.a}x`, 'That is the area. The perimeter adds the four sides.']
      ]
    },
    {
      question: 'Solve: $@ax = @b$. $x =$?',
      first: { a: 3, x: 6 },
      draw: r => ({ a: r.int(2, 9), x: r.int(3, 12) }),
      work: v => ({ b: v.a * v.x }),
      explanation: 'Divide both sides by $@a$: $x = @b/@a = @x$.',
      slips: [[v => v.b - v.a, '$@ax$ means $@a$ times $x$. Undo it with a division.']]
    },
    {
      question: S`The numbers $@a, @b, @c, @e, \ldots$ grow by the same step each time. Write an expression for the number at position $n$.`,
      first: { d: 3, s: 2 },
      draw: r => ({ d: r.int(2, 9), s: r.sign() * r.int(1, 8) }),
      work: (v, w) => ({ a: v.d + v.s, b: 2 * v.d + v.s, c: 3 * v.d + v.s, e: 4 * v.d + v.s, t: w.plus(v.s) }),
      when: v => v.a >= 1,
      accept: v => [`${v.d}n${v.s < 0 ? '-' : '+'}${Math.abs(v.s)}`, `${v.a}+${v.d}(n-1)`],
      hint: S`<p>By how much do the numbers grow? Then test your expression with n = 1.</p>`,
      explanation: S`The step is @d, so the expression starts with $@dn$. At $n = 1$ the value must be @a, and $@d @t = @a$. The expression is $@dn @t$.`,
      check: v => v.d * 4 + v.s === v.e,
      slips: [
        [v => `${v.d}n+${v.a}`, 'Test it with $n = 1$. The first number must come out.'],
        [v => `n+${v.d}`, 'Each number grows by the step again. The step is multiplied by $n$.']
      ]
    },
    {
      question: 'Evaluate: $@a^@n =$?',
      first: { a: 2, n: 5 },
      draw: r => { const [a, n] = r.pick([[2, 4], [2, 5], [2, 6], [2, 7], [3, 3], [3, 4], [4, 3], [5, 3], [3, 5], [6, 3], [10, 4]]); return { a, n }; },
      work: v => ({ x: v.a ** v.n }),
      explanation: '$@a^{@n} = @x$.',
      slips: [
        [v => v.a * v.n, 'You multiplied the base by the exponent. The exponent counts the factors.'],
        [v => v.a ** (v.n - 1), 'That has one factor too few. Count the factors of $@a$.']
      ]
    },
    {
      question: S`Evaluate $x^2 - @axy$ at $x = -@b$ and $y = @c$.`,
      first: { a: 2, b: 3, c: 4 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 9), c: r.int(2, 7) }),
      work: v => ({ q: v.b * v.b, p: v.a * v.b * v.c, x: v.b * v.b + v.a * v.b * v.c }),
      explanation: S`$(-@b)^2 = @q$, and $@a \cdot (-@b) \cdot @c = -@p$. Subtracting a negative number means adding: $@q + @p = @x$.`,
      slips: [
        [v => v.q - v.p, S`The product $@axy$ is negative here, and subtracting a negative number means adding.`],
        [v => v.p - v.q, 'The square of a negative number is positive.']
      ]
    },
    {
      question: 'Average of @a, @b, @c:',
      first: { a: 10, b: 20, x: 20 },
      draw: r => ({ a: r.int(4, 20), b: r.int(12, 35), x: r.int(12, 40) }),
      work: v => ({ c: 3 * v.x - v.a - v.b }),
      when: v => v.c >= v.b && v.b > v.a && v.c <= 60,
      explanation: '$(@a+@b+@c)/3 = @x$.',
      slips: [
        [v => 3 * v.x, 'That is the sum. Divide by the number of values.'],
        [v => 3 * v.x / 2, 'Count the values again before you divide.']
      ]
    },
    {
      question: S`The formula $F = \frac{9}{5}C + 32$ changes degrees Celsius into degrees Fahrenheit. What is $F$ for $C = @c$?`,
      first: { k: 4 },
      draw: r => ({ k: r.int(-7, 20) }),
      work: v => ({ c: 5 * v.k, d: inBrackets(5 * v.k), p: 9 * v.k, x: 9 * v.k + 32 }),
      when: v => v.k !== 0 && v.k !== 1,
      explanation: S`$\frac{9}{5} \cdot @d = @p$, and $@p + 32 = @x$.`,
      slips: [
        [(v, w) => w.round(9 * (v.c + 32) / 5, 2), 'Multiply before you add 32.'],
        [v => v.p, 'Add 32 as the last step.']
      ]
    },
    {
      question: S`Proportion: $\frac{@a}{x} = \frac{@b}{@c}$. $x =$?`,
      first: { a: 3, k: 2, x: 5 },
      draw: r => ({ a: r.int(2, 9), k: r.int(2, 6), x: r.int(2, 12) }),
      work: v => ({ b: v.a * v.k, c: v.k * v.x, p: v.a * v.k * v.x }),
      when: v => v.c !== v.b,
      explanation: '$@bx = @p$. $x = @x$.',
      slips: [
        [v => v.b * v.c / v.a, 'Cross multiply along the diagonals: $x$ pairs with $@b$.'],
        [v => v.c - (v.b - v.a), 'A proportion keeps a common factor, and differences do not stay equal. Cross multiply.']
      ]
    },
    {
      question: S`Harmonic mean of $a$ and $b$: $H = \frac{2ab}{a+b}$. $H(@a,@b) =$?`,
      first: { a: 3, b: 6 },
      draw: r => { const [a, b] = r.pick([[3, 6], [4, 12], [2, 6], [10, 15], [12, 24], [5, 20], [6, 30], [20, 30], [8, 24], [9, 18], [6, 12], [15, 30]]); return { a, b }; },
      work: v => ({ p: 2 * v.a * v.b, s: v.a + v.b, x: 2 * v.a * v.b / (v.a + v.b) }),
      explanation: '$H = @p/@s = @x$.',
      slips: [
        [v => v.s / 2, 'That is the ordinary average. Put the two numbers into the formula for $H$.'],
        [v => v.x / 2, 'The numerator of the formula is $2ab$. The factor $2$ is missing.']
      ]
    },
    {
      question: S`Evaluate $|x - @a| - |x + @b|$ at $x = -@v$.`,
      first: { a: 4, b: 9, v: 6 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 20), v: r.int(2, 15) }),
      work: v => ({ i: -v.v - v.a, j: v.b - v.v, m: v.v + v.a, n: Math.abs(v.b - v.v), x: v.v + v.a - Math.abs(v.b - v.v) }),
      when: v => v.j !== 0 && v.x !== 0,
      explanation: S`Between the bars are $-@v - @a = @i$ and $-@v + @b = @j$. Their absolute values are @m and @n, and $@m - @n = @x$.`,
      slips: [
        [v => v.i - v.j, 'An absolute value is never negative. Work out both of them before you subtract.'],
        [v => v.m + v.n, 'The second absolute value is subtracted.']
      ]
    },
    {
      question: S`Simplify: $@ax + @by - @cx + @dy$`,
      first: { a: 7, b: 2, c: 4, d: 5 },
      draw: r => ({ a: r.int(5, 15), b: r.int(2, 9), c: r.int(2, 9), d: r.int(2, 9) }),
      work: v => ({ i: v.a - v.c, j: v.b + v.d }),
      when: v => v.i >= 2,
      accept: v => [`${v.i}x+${v.j}y`],
      explanation: S`The terms with $x$ give $@ax - @cx = @ix$, and the terms with $y$ give $@by + @dy = @jy$. The result is $@ix + @jy$.`,
      check: v => [[2, 3], [5, 1]].every(([x, y]) => v.a * x + v.b * y - v.c * x + v.d * y === v.i * x + v.j * y),
      slips: [
        [v => `${v.i + v.j}xy`, 'Terms with different letters stay apart.'],
        [v => `${v.a + v.c}x+${v.j}y`, S`The term $@cx$ is subtracted.`]
      ]
    },
    {
      question: S`A jacket costs $p$ dollars. It is reduced by $@a\%$, and then $@b\%$ tax is added. The amount paid is $kp$. What is $k$?`,
      first: { a: 20, b: 10 },
      draw: r => ({ a: r.pick([10, 15, 20, 25, 30, 40]), b: r.pick([5, 8, 10, 15, 20]) }),
      work: (v, w) => ({ f: w.round(1 - v.a / 100, 4), g: w.round(1 + v.b / 100, 4), h: w.round(1 + (v.b - v.a) / 100, 4), x: w.round((1 - v.a / 100) * (1 + v.b / 100), 4) }),
      when: v => v.a !== v.b,
      explanation: 'The factors are $@f$ and $@g$, so the amount is $@xp$. Adding $-@a$ and $+@b$ would give $@hp$, which is wrong.',
      check: v => Math.abs((100 - v.a) * (100 + v.b) / 10000 - v.x) < 1e-9,
      slips: [
        [v => v.h, 'The tax applies to the reduced price. Write each change as a factor and multiply.'],
        [v => v.f, 'That is the factor for the discount alone. The tax comes after it.']
      ]
    },
    {
      question: 'A bag holds red and blue beads in the ratio $@a:@b$. There are $@n$ beads in all. How many are blue?',
      first: { a: 2, b: 5, k: 12 },
      draw: r => { const [a, b] = r.pick([[2, 5], [2, 3], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6], [4, 7]]); return { a, b, k: r.int(4, 15) }; },
      work: v => ({ n: (v.a + v.b) * v.k, x: v.b * v.k }),
      hint: '<p>Call the numbers $@ak$ and $@bk$.</p>',
      explanation: '$@ak + @bk = @n$ gives $k = @k$, so there are $@bk = @x$ blue beads.',
      slips: [
        [v => v.a * v.k, 'That is the number of red beads.'],
        [v => v.k, 'That is one part. Blue has $@b$ parts.']
      ]
    },
    {
      question: S`You add $x$ liters of water to $@n$ liters of syrup that is $@s\%$ sugar. The sugar percent is $\frac{@m}{@n + x}$. What is the percent when $x = @y$?`,
      first: { n: 4, s: 30, y: 2 },
      draw: r => ({ n: r.int(2, 8), s: 5 * r.int(4, 12), y: r.int(1, 12) }),
      work: v => ({ m: v.n * v.s, t: v.n + v.y, g: v.n * v.s / 100, x: v.n * v.s / (v.n + v.y) }),
      when: v => whole(v.x) && v.g !== 1,
      hint: '<p>Substitute, then divide.</p>',
      explanation: S`$\frac{@m}{@t} = @x$. The sugar stays at $@g$ liters while the total grows, so the percent falls.`,
      slips: [
        [v => v.m / v.y, 'The denominator is the total volume, syrup plus water.'],
        [v => v.s, 'That is the percent before you add water.']
      ]
    },
    {
      question: S`A ball moves so that its distance in meters after $t$ seconds is $@at + \frac12 \cdot @bt^2$. Evaluate the distance at $t = @n$.`,
      first: { a: 4, b: 3, n: 2 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 8), n: r.int(2, 5) }),
      work: v => ({ s: v.n * v.n, p: v.a * v.n, q: v.b * v.n * v.n / 2, x: v.a * v.n + v.b * v.n * v.n / 2 }),
      when: v => whole(v.q),
      explanation: S`$@a \cdot @n + \frac12 \cdot @b \cdot @s = @p + @q = @x$ meters.`,
      slips: [
        [v => v.p + 2 * v.q, 'The factor $\\frac12$ on the second term is missing.'],
        [v => v.p + (v.b * v.n) ** 2 / 2, 'Only $t$ is squared. Square first, then multiply by $@b$.']
      ]
    },
    {
      question: S`The expression $\frac{@a}{@bx - @c}$ has no value for one number $x$. Which number?`,
      first: { a: 6, b: 3, x: 4 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 9), x: r.int(2, 9) }),
      work: v => ({ c: v.b * v.x }),
      explanation: 'The denominator is zero when $@bx = @c$, so $x = @x$. Evaluating blindly would hide this restriction.',
      slips: [
        [v => -v.x, 'Put your number into $@bx - @c$. The result has to be zero.'],
        [v => v.c, 'That is the value of $@bx$. Divide by $@b$.']
      ]
    },
    {
      question: S`A value rises by $r\%$ and then falls by the same $r\%$, with $r > 0$. It ends at $@k$ times the start. What is $r$?`,
      first: { x: 20 },
      draw: r => ({ x: r.pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90]) }),
      work: (v, w) => ({ d: w.round(v.x / 100, 4), s: w.round(v.x * v.x / 10000, 4), k: w.round(1 - v.x * v.x / 10000, 4) }),
      hint: S`<p>Let $x = \frac{r}{100}$. Write the two factors as $1 + x$ and $1 - x$ and multiply them.</p>`,
      explanation: '$(1 + x)(1 - x) = 1 - x^2 = @k$, so $x^2 = @s$, $x = @d$, and $r = @x$. The changes do not cancel, since the fall uses the larger value as its base.',
      slips: [
        [v => v.d, 'That is the value of $x$. The question asks for $r$, which is a percent.'],
        [(v, w) => w.round(100 * (1 - v.k), 2), 'That is the total loss in percent. It comes from the square of $\\frac{r}{100}$.']
      ]
    }
  ];

  numbers['beginning-algebra::modeling-with-equations'] = [
    {
      question: 'Three consecutive odd integers sum to $@s$. Enter the largest.',
      first: { n: 37 },
      draw: r => ({ n: 2 * r.int(5, 40) + 1 }),
      work: v => ({ s: 3 * v.n + 6, p: v.n + 2, x: v.n + 4 }),
      hint: '<p>Write n, n+2, n+4, and read which one is asked for.</p>',
      explanation: '$3n + 6 = @s$ gives $n = @n$, so the integers are $@n, @p, @x$.',
      check: v => v.x % 2 === 1 && 3 * v.x - 6 === v.s,
      slips: [
        [v => v.n, 'That is the smallest of the three. The question asks for the largest.'],
        [v => v.p, 'That is the middle number. The question asks for the largest.']
      ]
    },
    {
      question: 'A number increased by $@p$ percent of itself is $@m$. Enter the number.',
      first: { p: 18, x: 150 },
      draw: r => ({ p: r.pick([8, 12, 14, 18, 24, 26, 30, 36, 40]), x: 50 * r.int(1, 9) }),
      work: (v, w) => ({ g: w.round(1 + v.p / 100, 2), t: 100 + v.p, m: w.round(v.x * (100 + v.p) / 100, 2) }),
      hint: '<p>The result is @t percent of the number.</p>',
      explanation: '$@gn = @m$, so $n = @x$.',
      slips: [
        [v => v.m * (1 - v.p / 100), 'The $@p$ percent is taken of the unknown number, so divide $@m$ by $@g$.'],
        [v => v.m - v.p, 'A percent is a share of the number, so you cannot subtract $@p$ as it stands.']
      ]
    },
    {
      question: 'A rectangle has perimeter $@p$ cm and width $@b$ cm. Use $P = 2l + 2w$ to enter the length in cm.',
      first: { b: 11, x: 16 },
      draw: r => ({ b: r.int(4, 20), x: r.int(6, 35) }),
      work: v => ({ p: 2 * v.b + 2 * v.x, t: 2 * v.b }),
      when: v => v.x > v.b,
      hint: '<p>Solve for l.</p>',
      explanation: '$@p = 2l + @t$, so $l = @x$.',
      slips: [
        [v => v.p - v.t, 'That is $2l$. The rectangle has two lengths, so divide by $2$.'],
        [v => v.p - v.b, 'The perimeter counts each side twice. Subtract both widths, then halve.']
      ]
    },
    {
      question: S`Using $F = \frac95 C + 32$, enter the Celsius temperature when $F = @f$.`,
      first: { x: 25 },
      draw: r => ({ x: 5 * r.int(1, 24) }),
      work: v => ({ f: 9 * v.x / 5 + 32, d: 9 * v.x / 5 }),
      hint: '<p>Subtract $32$ first.</p>',
      explanation: S`$C = \frac59 \cdot @d = @x$.`,
      slips: [
        [v => v.f * 5 / 9 - 32, 'The order matters. Subtract $32$ before you multiply by the fraction.'],
        [v => v.d, 'That is $@f - 32$. Multiply it by $\\frac59$.']
      ]
    },
    {
      question: 'How many liters of $@h$ percent solution must be mixed with $@n$ liters of $@l$ percent solution to get a $@m$ percent solution?',
      first: { l: 20, i: 25, j: 15, n: 15 },
      draw: r => ({ l: 5 * r.int(1, 6), i: 5 * r.int(1, 6), j: 5 * r.int(1, 6), n: r.int(4, 30) }),
      work: (v, w) => ({ m: v.l + v.i, h: v.l + v.i + v.j, x: v.n * v.i / v.j, a: w.round(v.l / 100, 2), b: w.round((v.l + v.i + v.j) / 100, 2), c: w.round((v.l + v.i) / 100, 2), d: w.round(v.j / 100, 2), e: w.round(v.i * v.n / 100, 4) }),
      when: v => whole(v.x) && v.i !== v.j && v.x >= 2 && v.x <= 60 && v.h <= 90,
      hint: '<p>Balance the pure ingredient. The total is x + @n.</p>',
      explanation: S`$@bx + @a \cdot @n = @c(x + @n)$ gives $@dx = @e$, so $x = @x$.`,
      slips: [
        [v => v.n, 'Equal amounts give the middle of the two strengths, and $@m$ percent is not the middle.'],
        [v => v.n * v.j / v.i, 'The two gaps are swapped. Balance the pure ingredient with an equation.']
      ]
    },
    {
      question: 'One pipe fills a tank in $@a$ h. With a second pipe, the tank fills in $@t$ h. How many hours does the second pipe need alone?',
      first: { a: 4, x: 6 },
      draw: r => { const [a, x] = r.pick([[4, 6], [3, 6], [6, 12], [4, 12], [10, 15], [5, 20], [6, 3], [12, 4], [20, 30], [8, 24], [9, 18], [12, 24], [6, 4], [15, 10], [14, 35], [20, 5]]); return { a, x }; },
      work: v => ({ t: v.a * v.x / (v.a + v.x) }),
      hint: '<p>Subtract rates.</p>',
      explanation: S`$\frac{1}{@t} - \frac{1}{@a} = \frac{1}{@x}$ tank per hour, so the time is $@x$ hours.`,
      check: v => Math.abs(1 / v.a + 1 / v.x - 1 / v.t) < 1e-9,
      slips: [[(v, w) => w.round(v.a - v.t, 2), 'Times do not subtract. Compare how much of the tank fills in one hour.']]
    },
    {
      question: 'A taxi table shows $@a$ km costs $@c$ dollars and $@b$ km costs $@e$. The fare is linear. How many km cost $@t$ dollars?',
      first: { a: 2, g: 3, r: 2.5, f: 3, x: 8 },
      draw: r => ({ a: r.int(2, 4), g: r.int(2, 4), r: r.pick([1.5, 2, 2.5, 3, 3.5, 4]), f: r.int(2, 6), x: r.int(7, 25) }),
      work: v => { const cash = n => (Number.isInteger(n) ? String(n) : n.toFixed(2)); const b = v.a + v.g; return { b, c: cash(v.f + v.r * v.a), e: cash(v.f + v.r * b), t: cash(v.f + v.r * v.x), m: cash(v.r) }; },
      when: v => v.x > v.b,
      hint: '<p>Find the cost per km from the two rows.</p>',
      explanation: S`The rate is $@m$ per km with a starting fee of $@f$, so the trip is $(@t - @f) \div @m = @x$ km.`,
      slips: [
        [v => v.t / v.r, 'The fare also has a starting fee. Take it off before you divide by the rate.'],
        [v => v.x - v.b, 'Those are the kilometers beyond the second row. Add the $@b$ km of that row.']
      ]
    },
    {
      question: S`For $A = \frac12 h(a+b)$ with $A = @s$, $h = @h$, $a = @a$, enter $b$.`,
      first: { h: 8, a: 6, x: 9 },
      draw: r => ({ h: r.int(4, 12), a: r.int(3, 12), x: r.int(3, 15) }),
      work: v => ({ s: v.h * (v.a + v.x) / 2 }),
      when: v => whole(v.s),
      hint: '<p>Solve for b before substituting.</p>',
      explanation: S`$b = \frac{2A}{h} - a = \frac{2 \cdot @s}{@h} - @a = @x$.`,
      slips: [
        [v => v.s / v.h - v.a, 'The formula has a factor $\\frac12$. Double $A$ before you divide by $h$.'],
        [v => v.a + v.x, 'That is $a + b$. Subtract $a$.']
      ]
    },
    {
      question: 'A car leaves town at $@a$ km/h. @w later a second car follows at $@b$ km/h. How many hours after the second car starts does it catch the first?',
      first: { a: 60, d: 0.5, x: 2 },
      draw: r => ({ a: 5 * r.int(8, 18), d: r.pick([0.5, 1, 1.5, 2]), x: r.pick([1, 1.5, 2, 2.5, 3, 4, 5, 6]) }),
      work: (v, w) => ({ w: { 0.5: 'Half an hour', 1: 'One hour', 1.5: 'An hour and a half', 2: 'Two hours' }[v.d], b: w.round(v.a + v.a * v.d / v.x, 4), k: w.round(v.a * v.d / v.x, 4), p: w.round(v.a * v.d, 4) }),
      when: v => whole(v.b / 5) && v.b <= 130 && v.k >= 2,
      hint: '<p>Set the distances equal.</p>',
      explanation: '$@bt = @a(t + @d)$, so $@kt = @p$ and $t = @x$.',
      slips: [
        [v => v.x + v.d, 'That is the time since the first car left. Count from the start of the second car.'],
        [v => v.p / v.b, 'The second car gains only the difference of the speeds each hour.']
      ]
    },
    {
      question: 'After a $@a$ percent discount and then $@b$ percent tax, a bill is $@t$ dollars. Enter the original price.',
      first: { a: 20, b: 5, x: 80 },
      draw: r => ({ a: r.pick([10, 20, 25, 30, 40, 50]), b: r.pick([5, 8, 10, 15]), x: 20 * r.int(2, 15) }),
      work: (v, w) => { const k = w.round((100 - v.a) * (100 + v.b) / 10000, 4); const t = w.round(v.x * (100 - v.a) * (100 + v.b) / 10000, 4); return { k, t: Number.isInteger(t) ? String(t) : t.toFixed(2), y: t }; },
      when: v => Math.abs(v.y * 100 - Math.round(v.y * 100)) < 1e-9,
      hint: '<p>Multiply the two factors.</p>',
      explanation: '$@kp = @t$, so $p = @x$.',
      slips: [
        [(v, w) => w.round(v.y * (1 + (v.a - v.b) / 100), 2), 'Percents on different bases do not add. Divide by the product of the two factors.'],
        [(v, w) => w.round(v.y / (1 - v.a / 100), 2), 'The tax is still inside your price. Divide by the tax factor too.']
      ]
    },
    {
      question: 'How many grams of pure salt must be added to $@n$ g of $@l$ percent salt solution to reach $@h$ percent by mass?',
      first: { n: 200, l: 15, h: 32 },
      draw: r => ({ n: 50 * r.int(1, 12), l: r.int(5, 20), h: r.int(20, 50) }),
      work: (v, w) => ({ x: w.round(v.n * (v.h - v.l) / (100 - v.h), 4), a: w.round(v.n * v.l / 100, 4), c: w.round(v.h / 100, 2), d: w.round(1 - v.h / 100, 2), e: w.round(v.n * (v.h - v.l) / 100, 4) }),
      when: v => whole(v.x) && whole(v.a) && v.h > v.l + 4,
      hint: '<p>The total mass grows too.</p>',
      explanation: '$@a + s = @c(@n + s)$, so $@ds = @e$ and $s = @x$.',
      slips: [[v => v.e, 'The added salt raises the total mass too. Put $s$ on both sides of the equation.']]
    }
  ];

  numbers['beginning-algebra::integer-operations'] = [
    {
      question: '$(-@a) + (-@b) =$?',
      first: { a: 5, b: 3 },
      draw: r => ({ a: r.int(2, 15), b: r.int(2, 15) }),
      work: v => ({ s: v.a + v.b, x: -v.a - v.b }),
      explanation: 'Negative + negative: $(-@a) + (-@b) = -@s$.',
      slips: [
        [v => v.s, 'Both numbers are negative, so the sum lies below zero.'],
        [v => v.b - v.a, 'The two numbers have the same sign, so their sizes add.']
      ]
    },
    {
      question: S`$(-@a) \times (-@b) =$?`,
      first: { a: 4, b: 6 },
      draw: r => ({ a: r.int(2, 12), b: r.int(3, 12) }),
      work: v => ({ x: v.a * v.b }),
      explanation: S`Negative times negative: $(-@a) \times (-@b) = +@x$.`,
      slips: [
        [v => -v.x, 'Two negative factors give a positive product.'],
        [v => -(v.a + v.b), 'The sign between the brackets asks for a product. Multiply the two numbers.']
      ]
    },
    {
      question: '$(-@a)^@n =$?',
      first: { a: 2, n: 5 },
      draw: r => { const [a, n] = r.pick([[2, 3], [2, 5], [2, 7], [3, 3], [3, 5], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [9, 3], [10, 3]]); return { a, n }; },
      work: v => ({ p: v.a ** v.n, x: -(v.a ** v.n) }),
      explanation: 'Odd exponent: $(-@a)^@n = -@p$.',
      slips: [
        [v => v.p, 'Count the negative factors. An odd number of them leaves the product negative.'],
        [v => -v.a * v.n, 'The exponent says how many factors to multiply. It is no factor itself.']
      ]
    },
    {
      question: S`$\frac{(-@a)^@m}{(-@a)^@n} =$?`,
      first: { a: 3, n: 2, d: 1 },
      draw: r => ({ a: r.int(2, 9), n: r.int(2, 4), d: r.int(1, 2) }),
      work: v => ({ m: v.n + v.d, x: (-v.a) ** v.d }),
      explanation: '$(-@a)^{@m-@n} = @x$.',
      slips: [
        [v => -v.x, 'Check the sign. Count how many factors of $-@a$ remain after you cancel.'],
        [v => (-v.a) ** (v.m + v.n), 'In a quotient of powers with one base, you subtract the exponents.']
      ]
    },
    {
      question: S`$-@a + @b =$?`,
      first: { a: 9, b: 4 },
      draw: r => ({ a: r.int(2, 30), b: r.int(2, 30) }),
      work: v => ({ x: v.b - v.a, m: Math.max(v.a, v.b), n: Math.min(v.a, v.b), y: Math.abs(v.b - v.a), s: v.b > v.a ? 'positive' : 'negative' }),
      when: v => v.a !== v.b,
      explanation: S`The signs differ, so subtract the sizes: $@m - @n = @y$. The larger size decides the sign, and here it is @s. So $-@a + @b = @x$.`,
      slips: [
        [v => -v.a - v.b, 'You moved to the left. Adding a positive number moves to the right.'],
        [v => -v.x, 'The size is right. The number with the larger size decides the sign.']
      ]
    },
    {
      question: S`$-@a - (-@b) =$?`,
      first: { a: 6, b: 11 },
      draw: r => ({ a: r.int(2, 30), b: r.int(2, 30) }),
      work: v => ({ x: v.b - v.a }),
      when: v => v.a !== v.b,
      explanation: S`Subtracting $-@b$ means adding @b: $-@a + @b = @x$.`,
      slips: [
        [v => -v.a - v.b, 'The two minus signs in a row make a plus.'],
        [v => v.a + v.b, 'Only the second number changes its sign. The first one stays negative.']
      ]
    },
    {
      question: 'At noon it is @a degrees. By midnight the temperature falls by @b degrees. What is the temperature at midnight?',
      first: { a: 6, b: 15 },
      draw: r => ({ a: r.int(2, 15), b: r.int(5, 30) }),
      work: v => ({ x: v.a - v.b, d: v.b - v.a }),
      when: v => v.d >= 2 && v.d <= 25,
      hint: S`<p>Go down to 0 first, and then further.</p>`,
      explanation: S`It falls by @a degrees down to 0, and by another @d degrees below 0: $@a - @b = @x$.`,
      slips: [
        [v => v.d, 'The temperature falls below 0, so the number is negative.'],
        [v => v.a + v.b, 'The temperature falls. Subtract.']
      ]
    },
    {
      question: S`What do you get when you add all integers from $-@n$ to $@m$?`,
      first: { n: 10, d: 3 },
      draw: r => ({ n: r.int(4, 40), d: r.int(2, 4) }),
      work: v => { const rest = Array.from({ length: v.d }, (_, i) => v.n + 1 + i); return { m: v.n + v.d, s: rest.join(' + '), x: rest.reduce((a, b) => a + b, 0) }; },
      explanation: S`The numbers from $-@n$ to $@n$ cancel in pairs. What remains is $@s = @x$.`,
      slips: [
        [v => v.m * (v.m + 1) / 2, 'You added only the positive numbers. The negative ones cancel most of them.'],
        [v => v.m, 'After the pairs cancel, more than one number is left.']
      ]
    },
    {
      question: S`Which integer belongs in the gap? $@a + \square = @c$`,
      first: { a: -5, x: -8 },
      draw: r => ({ a: r.sign() * r.int(2, 20), x: r.sign() * r.int(2, 20) }),
      work: v => ({ c: v.a + v.x, b: inBrackets(v.a), y: inBrackets(v.x) }),
      when: v => v.c !== 0 && Math.abs(v.a) !== Math.abs(v.x),
      explanation: S`The gap is the difference $@c - @b = @x$. Test it: $@a + @y = @c$.`,
      slips: [
        [v => v.c + v.a, 'You added the first number to the result. Subtract it.'],
        [v => -v.x, 'The size is right. Test the sign in the equation.']
      ]
    },
    {
      question: S`Which number is larger, $-@a$ or $-@b$?`,
      first: { a: 17, b: 12 },
      draw: r => ({ a: r.int(2, 60), b: r.int(2, 60) }),
      work: v => ({ x: -Math.min(v.a, v.b), y: -Math.max(v.a, v.b) }),
      when: v => v.a !== v.b,
      explanation: S`On the number line, $@x$ lies to the right of $@y$, so $@x$ is larger.`,
      check: v => v.x > v.y,
      slips: [
        [v => v.y, 'This number lies further to the left. Among negative numbers, the one closer to 0 is larger.'],
        [v => -v.x, 'Keep the minus sign. Both numbers are negative.']
      ]
    },
    {
      question: S`On five mornings the temperatures are $@l$ degrees. What is their average?`,
      first: { a: -4, b: -7, c: 2, d: 0, e: -6 },
      draw: r => ({ a: r.int(-14, 6), b: r.int(-14, 6), c: r.int(-14, 6), d: r.int(-14, 6), e: r.int(-14, 6) }),
      work: v => { const all = [v.a, v.b, v.c, v.d, v.e], s = all.reduce((p, q) => p + q, 0); return { l: `${all.slice(0, 4).join('$, $')}$, and $${v.e}`, s, x: s / 5, y: all.reduce((p, q) => p + Math.abs(q), 0) / 5 }; },
      when: v => whole(v.x) && Math.abs(v.x) > 1 && Math.abs(v.e) !== 1 && new Set([v.a, v.b, v.c, v.d, v.e]).size === 5 && [v.a, v.b, v.c, v.d, v.e].some(n => n > 0),
      explanation: S`The sum is $@s$, and there are five numbers. The average is $\frac{@s}{5} = @x$ degrees.`,
      slips: [
        [v => v.y, 'You added the numbers without their signs.'],
        [v => v.s, 'That is the sum. Divide it by the number of mornings.']
      ]
    },
    {
      question: S`An account stands at $-@a$ dollars. Then @b dollars come in, and after that @c dollars go out. What is the new balance?`,
      first: { a: 40, b: 100, c: 85 },
      draw: r => ({ a: 5 * r.int(2, 30), b: 5 * r.int(4, 40), c: 5 * r.int(2, 40) }),
      work: v => ({ m: v.b - v.a, x: v.b - v.a - v.c }),
      when: v => v.x !== 0 && v.m !== 0,
      explanation: S`After the money comes in, the balance is $-@a + @b = @m$ dollars. Then $@m - @c = @x$ dollars.`,
      slips: [
        [v => v.a + v.b - v.c, 'The account starts below 0.'],
        [v => v.m + v.c, 'The second amount goes out. Subtract it.']
      ]
    },
    {
      question: S`$@a \div (-@b) =$?`,
      first: { b: 7, q: 6, s: 1 },
      draw: r => ({ b: r.int(2, 12), q: r.int(2, 12), s: r.sign() }),
      work: v => ({ a: v.s * v.b * v.q, m: v.b * v.q, x: -v.s * v.q, t: v.s > 0 ? 'The signs differ, so the result is negative' : 'Both numbers are negative, so the result is positive' }),
      explanation: S`$@m \div @b = @q$. @t: $@a \div (-@b) = @x$.`,
      slips: [
        [v => -v.x, 'Look at both signs. Equal signs give a positive result, and different signs give a negative one.'],
        [v => -v.a * v.b, 'You multiplied. Look for the number that gives the first one when you multiply it by the second.']
      ]
    },
    {
      question: S`Two integers add to $@s$ and multiply to $@p$. What is the smaller one?`,
      first: { x: -9, b: 5 },
      draw: r => ({ x: r.int(-15, -2), b: r.int(2, 15) }),
      work: v => ({ s: v.x + v.b, p: v.x * v.b }),
      when: v => v.s !== 0 && Math.abs(v.s) !== 1,
      explanation: S`The product is negative, so the numbers have different signs. They are $@x$ and $@b$, because $@b \cdot (@x) = @p$ and $@b + (@x) = @s$. The smaller one is $@x$.`,
      check: v => v.x + v.b === v.s && v.x * v.b === v.p && v.x < v.b,
      slips: [
        [v => v.b, 'That is the larger one of the two.'],
        [v => -v.b, 'Test your number with the sum as well.']
      ]
    },
    {
      question: S`$@a \cdot (-@b) =$?`,
      first: { a: 8, b: 6 },
      draw: r => ({ a: r.int(3, 15), b: r.int(3, 15) }),
      work: v => ({ m: v.a * v.b, x: -v.a * v.b }),
      explanation: S`$@a \cdot @b = @m$. One of the factors is negative, so the product is negative: $@a \cdot (-@b) = @x$.`,
      slips: [
        [v => v.m, 'One negative factor makes the product negative.'],
        [v => v.a - v.b, S`You added $-@b$. The dot between the numbers means multiplication.`]
      ]
    },
    {
      question: S`A submarine is at $-@a$ meters and rises by @b meters every minute. After how many minutes is it at $-@c$ meters?`,
      first: { b: 8, x: 6, c: 25 },
      draw: r => ({ b: r.int(3, 15), x: r.int(3, 15), c: r.int(5, 60) }),
      work: v => ({ a: v.c + v.b * v.x, d: v.b * v.x }),
      explanation: S`It rises by $-@c - (-@a) = @d$ meters. That takes $\frac{@d}{@b} = @x$ minutes.`,
      slips: [
        [(v, w) => w.round((v.a + v.c) / v.b, 2), 'Both depths lie on the same side of the surface. Subtract their sizes.'],
        [(v, w) => w.round(v.a / v.b, 2), 'That is the time up to the surface. The submarine stops below it.']
      ]
    },
    {
      question: S`Find a good order: $-@a + @b + @a - @c$`,
      first: { a: 37, b: 18, c: 25 },
      draw: r => ({ a: r.int(23, 98), b: r.int(5, 40), c: r.int(5, 40) }),
      work: v => ({ x: v.b - v.c }),
      when: v => v.b !== v.c && v.a !== v.b && v.a !== v.c,
      explanation: S`$-@a$ and $@a$ add to 0. What remains is $@b - @c = @x$.`,
      slips: [
        [v => v.b + v.c, 'The last number is subtracted.'],
        [v => -v.x, 'Check the signs of the two numbers that remain.']
      ]
    },
    {
      question: S`$-@a^2 + (-@b)^2 =$?`,
      first: { a: 5, b: 3 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12) }),
      work: v => ({ p: v.a * v.a, q: v.b * v.b, x: v.b * v.b - v.a * v.a }),
      when: v => v.a !== v.b,
      explanation: S`Without a bracket, only @a is squared: the first term is $-@p$. With the bracket, the minus sign is squared as well: $(-@b)^2 = @q$. So $-@p + @q = @x$.`,
      slips: [
        [v => v.p + v.q, 'The first minus sign stands outside of the square, so the first term is negative.'],
        [v => -v.p - v.q, 'The bracket puts the second minus sign under the square, so the second term is positive.']
      ]
    },
    {
      question: S`$|-@a| - |@b| =$?`,
      first: { a: 12, b: 7 },
      draw: r => ({ a: r.int(2, 30), b: r.int(2, 30) }),
      work: v => ({ x: v.a - v.b }),
      when: v => v.a !== v.b,
      hint: S`<p>An absolute value is the distance from 0.</p>`,
      explanation: S`$|-@a| = @a$ and $|@b| = @b$. So the result is $@a - @b = @x$.`,
      slips: [
        [v => -v.a - v.b, S`The distance from $-@a$ to 0 is positive.`],
        [v => v.a + v.b, 'The second absolute value is subtracted.']
      ]
    },
    {
      question: S`How many pairs of integers $(a, b)$ have the product @n? The pairs $(1, @n)$ and $(@n, 1)$ are different.`,
      first: { n: 12 },
      draw: r => ({ n: r.int(6, 60) }),
      work: v => ({ d: divisorCount(v.n), x: 2 * divisorCount(v.n) }),
      explanation: S`Each of the @d positive divisors of @n can be $a$, and then $b$ is fixed. The same pairs with two minus signs work as well, so there are $2 \cdot @d = @x$ pairs.`,
      slips: [
        [v => v.d, 'Two negative numbers also have a positive product.'],
        [v => 4 * v.d, 'The two numbers must have the same sign. With different signs the product is negative.']
      ]
    },
    {
      question: S`Which integer lies @d steps to the left of $-@a$ on the number line?`,
      first: { d: 7, a: 5 },
      draw: r => ({ d: r.int(2, 30), a: r.int(2, 30) }),
      work: v => ({ x: -v.a - v.d }),
      when: v => v.a !== v.d,
      explanation: S`Each step to the left subtracts 1: $-@a - @d = @x$.`,
      slips: [
        [v => v.d - v.a, 'You went to the right. To the left, the numbers get smaller.'],
        [v => v.a + v.d, 'All numbers to the left of a negative number are negative.']
      ]
    },
    {
      question: S`A frog sits at $@a$ on the number line. It jumps @b to the right, then @c to the left, then again @b to the right, and so on. Where is it after @n jumps?`,
      first: { a: 4, b: 3, c: 8, k: 5 },
      draw: r => ({ a: r.int(2, 20), b: r.int(2, 9), c: r.int(4, 15), k: r.int(3, 12) }),
      work: v => ({ n: 2 * v.k, d: v.c - v.b, e: v.b - v.c, p: v.k * (v.c - v.b), x: v.a - v.k * (v.c - v.b) }),
      when: v => v.d >= 2 && v.x < 0,
      explanation: S`Two jumps together change the position by $@b - @c = @e$. The @n jumps make @k such pairs, so the frog is at $@a - @k \cdot @d = @x$.`,
      slips: [
        [v => v.a - v.n * v.d, S`Two jumps make one pair. There are only @k pairs.`],
        [v => v.a + v.p, 'The jumps to the left are longer, so the frog moves to the left.']
      ]
    },
    {
      question: S`$(-@a) \cdot (-@b) \cdot (-@c) =$?`,
      first: { a: 2, b: 5, c: 7 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), c: r.int(2, 9) }),
      work: v => ({ p: v.a * v.b, x: -v.a * v.b * v.c }),
      explanation: S`The first two factors give $(-@a) \cdot (-@b) = @p$. The third minus sign makes the product negative: $@p \cdot (-@c) = @x$.`,
      slips: [
        [v => -v.x, 'Three minus signs are an odd number, so the product is negative.'],
        [v => -v.a - v.b - v.c, 'You added the numbers. Multiply them.']
      ]
    },
    {
      question: S`Choose two different numbers from the list $@a$, $@b$, $@c$, $@d$ and multiply them. What is the largest product you can get?`,
      first: { a: -9, b: -6, c: 4, d: 7 },
      draw: r => ({ a: r.int(-15, -4), b: r.int(-12, -2), c: r.int(2, 9), d: r.int(4, 12) }),
      work: v => ({ x: v.a * v.b, p: v.c * v.d }),
      when: v => v.a < v.b && v.c < v.d && v.x > v.p,
      explanation: S`A product is positive when both signs are equal. The two negative numbers give $(@a) \cdot (@b) = @x$, and the two positive ones give $@c \cdot @d = @p$. The largest product is @x.`,
      check: v => Math.max(v.a * v.b, v.c * v.d, v.a * v.c, v.a * v.d, v.b * v.c, v.b * v.d) === v.x,
      slips: [
        [v => v.p, 'Two negative numbers have a positive product as well. Compare it with this one.'],
        [v => v.a * v.d, 'One negative factor makes the product negative.']
      ]
    },
    {
      question: S`Which number must you subtract from $@a$ to get $@b$?`,
      first: { a: -5, x: -8 },
      draw: r => ({ a: r.sign() * r.int(2, 20), x: r.int(-25, -2) }),
      work: v => ({ b: v.a - v.x, c: inBrackets(v.a - v.x), m: -v.x }),
      when: v => v.b !== 0,
      explanation: S`The number is the difference $@a - @c = @x$. Test it: $@a - (@x) = @a + @m = @b$.`,
      slips: [
        [v => v.m, S`Subtracting this number makes $@a$ smaller, and the result must be larger.`],
        [v => v.a + v.b, 'Subtract the result from the first number. You added them.']
      ]
    },
    {
      question: S`A golf score tells how many strokes a round is above or below par, the expected number. A player has the scores $@a$, $@b$, and $@c$. Which fourth score gives a total of $@t$?`,
      first: { a: -3, b: 2, c: -5, x: -2 },
      draw: r => ({ a: r.sign() * r.int(1, 7), b: r.sign() * r.int(1, 7), c: r.sign() * r.int(1, 7), x: r.sign() * r.int(1, 7) }),
      work: v => { const s = v.a + v.b + v.c; return { s, t: s + v.x, e: inBrackets(s) }; },
      when: v => v.s !== 0 && v.t !== 0 && v.t < 0 && new Set([v.a, v.b, v.c]).size === 3,
      explanation: S`The first three scores add to $@s$. The fourth one is the difference $@t - @e = @x$.`,
      slips: [
        [v => v.t + v.s, 'Subtract the sum of the three scores from the total. You added it.'],
        [v => -v.x, 'The size is right. Add all four scores to test the sign.']
      ]
    },
    {
      question: S`It is $@a$ degrees now, and the temperature has fallen by @k degrees every hour. What was the temperature @n hours ago?`,
      first: { a: -10, k: 3, n: 4 },
      draw: r => ({ a: r.int(-25, -2), k: r.int(2, 5), n: r.int(2, 8) }),
      work: v => ({ p: v.k * v.n, x: v.a + v.k * v.n }),
      when: v => Math.abs(v.x) > 1 && v.x <= 25,
      explanation: S`In @n hours it has fallen by $@n \cdot @k = @p$ degrees. Go back up: $@a + @p = @x$ degrees.`,
      slips: [
        [v => v.a - v.p, 'That is the temperature later on, if it goes on falling. Earlier it was warmer.'],
        [v => v.a + v.k, 'That is the temperature one hour ago.']
      ]
    },
    {
      question: S`$\frac{@a \cdot (-@b) - @c}{-@d} =$?`,
      first: { a: 4, b: 5, c: 8, d: 7 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), c: r.int(2, 30), d: r.int(2, 9) }),
      work: v => ({ p: v.a * v.b, s: v.a * v.b + v.c, x: (v.a * v.b + v.c) / v.d }),
      when: v => whole(v.x) && v.x >= 2,
      explanation: S`The numerator is $-@p - @c = -@s$. Both signs are equal, so the result is positive: $-@s \div (-@d) = @x$.`,
      slips: [
        [v => -v.x, 'A negative number divided by a negative number is positive.'],
        [(v, w) => w.round((v.p - v.c) / v.d, 2), 'Both parts of the numerator are negative, so their sizes add.']
      ]
    },
    {
      question: 'A lift starts on floor $-@a$. It goes up $@b$ floors and then down $@c$. On which floor does it stop?',
      first: { a: 3, b: 11, c: 6 },
      draw: r => ({ a: r.int(1, 5), b: r.int(6, 18), c: r.int(2, 9) }),
      work: v => ({ m: v.b - v.a, x: v.b - v.a - v.c }),
      when: v => v.m > 0 && v.x !== 0 && v.x >= -5,
      hint: '<p>Up is adding and down is subtracting.</p>',
      explanation: '$-@a + @b = @m$ and $@m - @c = @x$.',
      slips: [
        [v => v.a + v.b - v.c, 'The start floor lies below zero, so it enters with a minus sign.'],
        [v => v.m + v.c, 'Going down takes floors away.']
      ]
    },
    {
      question: S`Compute $-@a - (-@b) \cdot (-@c)$.`,
      first: { a: 7, b: 12, c: 2 },
      draw: r => ({ a: r.int(2, 12), b: r.int(2, 12), c: r.int(2, 6) }),
      work: v => ({ p: v.b * v.c, s: v.a + v.b * v.c, x: -v.a - v.b * v.c }),
      when: v => v.a !== v.b,
      hint: '<p>Multiply first.</p>',
      explanation: S`$(-@b)(-@c) = @p$, and $-@a - @p = -@s$.`,
      slips: [
        [v => v.p - v.a, 'Find the product first and watch the minus sign in front of it.'],
        [v => (v.b - v.a) * -v.c, 'Multiplication comes before subtraction. Work out the two bracketed factors first.']
      ]
    },
    {
      question: 'A thermometer reads $-@a$ degrees at dawn and $@b$ degrees at noon. By how many degrees did it rise?',
      first: { a: 14, b: 9 },
      draw: r => ({ a: r.int(3, 25), b: r.int(2, 20) }),
      work: v => ({ x: v.a + v.b }),
      when: v => v.a !== v.b,
      hint: '<p>Subtract the start from the end.</p>',
      explanation: '$@b - (-@a) = @x$. On a number line this is the distance from $-@a$ to $@b$.',
      slips: [[v => Math.abs(v.b - v.a), 'The two readings lie on opposite sides of zero. Count the steps to zero and then past it.']]
    }
  ];

  numbers['beginning-algebra::linear-inequalities'] = [
    {
      question: S`Solve: $x + @a \gt @b$. Smallest integer solution:`,
      first: { a: 5, k: 3 },
      draw: r => ({ a: r.int(2, 12), k: r.int(2, 15) }),
      work: v => ({ b: v.a + v.k, x: v.k + 1 }),
      explanation: S`$x \gt @k$, so the smallest integer is $@k + 1 = @x$.`,
      slips: [[v => v.k, 'The sign is strict, so the boundary itself does not satisfy the inequality.']]
    },
    {
      question: 'Solve: $|x| = @a$. List both solutions:',
      first: { a: 7 },
      draw: r => ({ a: r.int(2, 30) }),
      accept: v => [`${v.a}, -${v.a}`, `-${v.a}, ${v.a}`, `${v.a},-${v.a}`],
      explanation: '$x = @a$ or $x = -@a$.',
      check: v => Math.abs(-v.a) === v.a,
      slips: [[v => `${v.a}`, 'Two numbers lie at this distance from zero. Look on the other side of zero too.']]
    },
    {
      question: S`Solve: $-@ax \geq @b$. $x \leq$ ?`,
      first: { a: 2, k: 3 },
      draw: r => ({ a: r.int(2, 9), k: r.int(2, 12) }),
      work: v => ({ b: v.a * v.k, x: -v.k }),
      explanation: S`Divide by $-@a$, flip: $x \leq -@k$.`,
      check: v => -v.a * v.x === v.b,
      slips: [
        [v => v.k, 'You divide by a negative number, so the result on the right side is negative.'],
        [v => v.b + v.a, '$-@ax$ is a product. Undo it with a division.']
      ]
    },
    {
      question: 'Solve: $|x - @a| < @r$. What is the interval?',
      first: { a: 3, r: 2 },
      draw: r => ({ a: r.int(2, 10), r: r.int(2, 8) }),
      work: v => ({ l: v.a - v.r, h: v.a + v.r }),
      when: v => v.l !== 0,
      accept: v => [`(${v.l},${v.h})`, `${v.l} < x < ${v.h}`, `${v.l}<x<${v.h}`],
      explanation: S`$-@r < x - @a < @r \Rightarrow @l < x < @h$.`,
      check: v => Math.abs(v.l - v.a) === v.r && Math.abs(v.h - v.a) === v.r,
      slips: [[v => `${-v.r} < x < ${v.r}`, 'That interval is for $x - @a$. Add $@a$ to all three parts.']]
    },
    {
      question: S`Solve: $@p \lt @ax - @b \leq @q$. Write as "a < x <= b".`,
      first: { a: 2, b: 1, l: 2, h: 5 },
      draw: r => ({ a: r.int(2, 5), b: r.int(1, 7), l: r.int(1, 5), h: r.int(3, 10) }),
      work: v => ({ p: v.a * v.l - v.b, q: v.a * v.h - v.b, s: v.a * v.l, t: v.a * v.h }),
      when: v => v.p >= 1 && v.h >= v.l + 2,
      accept: v => [`${v.l} < x <= ${v.h}`, `${v.l}<x<=${v.h}`],
      explanation: S`$@s \lt @ax \leq @t \Rightarrow @l < x \leq @h$.`,
      check: v => v.a * v.l - v.b === v.p && v.a * v.h - v.b === v.q,
      slips: [
        [(v, w) => `${w.slash(v.p, v.a)} < x <= ${w.slash(v.q, v.a)}`, 'Add $@b$ to all three parts before you divide by $@a$.'],
        [v => `${v.l} <= x < ${v.h}`, 'Each end keeps its own sign. Compare your signs with the question.']
      ]
    },
    {
      question: 'What is the smallest integer $x$ with $@ax - @b > @c$?',
      first: { a: 4, b: 7, c: 18 },
      draw: r => ({ a: r.pick([2, 4, 5, 8]), b: r.int(1, 12), c: r.int(5, 40) }),
      work: (v, w) => { const d = w.round((v.c + v.b) / v.a, 4); return { s: v.c + v.b, d, e: Math.floor(d), x: Math.floor(d) + 1 }; },
      when: v => !whole(v.d),
      hint: '<p>Solve, then pick the first integer past the boundary.</p>',
      explanation: 'Here $x > @d$, so the smallest integer is $@e + 1 = @x$.',
      check: v => v.a * v.x - v.b > v.c && v.a * (v.x - 1) - v.b <= v.c,
      slips: [
        [v => v.e, 'That integer lies below the boundary $@d$. The solutions lie above it.'],
        [v => Math.floor((v.c - v.b) / v.a) + 1, 'To undo “minus $@b$”, add $@b$ to both sides.']
      ]
    },
    {
      question: S`What is the largest integer $x$ with $@b - @ax \ge -@c$?`,
      first: { a: 2, b: 5, c: 8 },
      draw: r => ({ a: r.pick([2, 4, 5, 8]), b: r.int(1, 12), c: r.int(3, 30) }),
      work: (v, w) => { const d = w.round((v.b + v.c) / v.a, 4); return { s: v.b + v.c, d, x: Math.floor(d) }; },
      when: v => !whole(v.d),
      hint: '<p>Dividing by a negative number reverses the sign.</p>',
      explanation: S`$-@ax \ge -@s$ gives $x \le @d$, so the largest integer is $@x$.`,
      check: v => v.b - v.a * v.x >= -v.c && v.b - v.a * (v.x + 1) < -v.c,
      slips: [
        [v => v.x + 1, 'That integer lies above the boundary. Put it into the inequality to see that it fails.'],
        [v => Math.floor((v.c - v.b) / v.a), 'Move the $@b$ with a subtraction on both sides, so the right side becomes $-@c - @b$.']
      ]
    },
    {
      question: S`How many integers $x$ satisfy $-@p < @ax + @b \le @q$?`,
      first: { a: 3, b: 1, l: -2, x: 6 },
      draw: r => ({ a: r.int(2, 5), b: r.int(1, 6), l: r.int(-6, -2), x: r.int(4, 9) }),
      work: v => { const h = v.l + v.x; return { h, p: -(v.a * v.l + v.b), q: v.a * h + v.b, i: Array.from({ length: v.x }, (_, i) => v.l + 1 + i).join(', ') }; },
      when: v => v.p >= 1 && v.h >= 1,
      hint: '<p>Subtract $@b$ from all three parts, then divide by $@a$.</p>',
      explanation: S`From $@l < x \le @h$ you get the integers $@i$, which makes $@x$ of them.`,
      check: v => v.h - v.l === v.x && v.a * v.l + v.b === -v.p && v.a * v.h + v.b === v.q,
      slips: [
        [v => v.x + 1, 'The left sign is strict, so the lower end does not count.'],
        [v => v.x - 1, 'Count the integers one by one, and include zero and the upper end.']
      ]
    },
    {
      question: 'A booking costs $@f$ dollars plus $@p$ dollars per ticket. You have $@b$ dollars. What is the largest number of tickets you can buy?',
      first: { f: 35, p: 12, b: 200 },
      draw: r => ({ f: 5 * r.int(3, 10), p: r.pick([8, 10, 12, 16, 20]), b: 10 * r.int(10, 30) }),
      work: (v, w) => { const d = w.round((v.b - v.f) / v.p, 4); return { d, x: Math.floor(d) }; },
      when: v => !whole(v.d),
      hint: S`<p>Write $@f + @pn \le @b$.</p>`,
      explanation: S`$n \le @d$. Tickets are whole, so round down to $@x$.`,
      check: v => v.f + v.p * v.x <= v.b && v.f + v.p * (v.x + 1) > v.b,
      slips: [
        [v => Math.floor(v.b / v.p), 'The booking fee comes out of your money first.'],
        [v => v.x + 1, 'One more ticket costs more than you have. Round down.']
      ]
    },
    {
      question: 'You scored $@a$, $@b$, and $@c$. What is the lowest fourth score that gives an average of at least $@m$?',
      first: { a: 68, b: 74, c: 81, m: 78 },
      draw: r => ({ a: r.int(64, 92), b: r.int(64, 92), c: r.int(64, 92), m: r.int(75, 88) }),
      work: v => ({ t: 4 * v.m, x: 4 * v.m - v.a - v.b - v.c }),
      when: v => v.x <= 100 && v.x > v.m,
      hint: S`<p>The total must be at least $4 \times @m$.</p>`,
      explanation: S`$@a + @b + @c + s \ge @t$ gives $s \ge @x$.`,
      check: v => (v.a + v.b + v.c + v.x) / 4 === v.m,
      slips: [[v => v.m, 'The first three scores average less than $@m$, so the fourth has to lift them.']]
    },
    {
      question: 'A stall costs $@f$ dollars to set up plus $@c$ dollars per item made. Each item sells for $@p$ dollars. What is the smallest number of items that gives a profit above zero?',
      first: { c: 7, k: 5, m: 180 },
      draw: r => ({ c: r.int(2, 9), k: r.int(2, 8), m: 10 * r.int(4, 30) }),
      work: v => ({ p: v.c + v.k, f: v.k * v.m, x: v.m + 1 }),
      hint: '<p>Profit is revenue minus all costs.</p>',
      explanation: '$@pn > @f + @cn$ gives $n > @m$, so $@m + 1 = @x$ items. At $@m$ the profit is exactly zero.',
      check: v => v.p * v.x > v.f + v.c * v.x && v.p * (v.x - 1) === v.f + v.c * (v.x - 1),
      slips: [
        [v => v.m, 'At that number the profit is exactly zero. The question asks for a profit above zero.'],
        [v => Math.floor(v.f / v.p) + 1, 'Each item also costs $@c$ dollars to make.']
      ]
    },
    {
      question: 'Solve $-@a(x - @b) < @cx + @d$. What is the smallest integer solution?',
      first: { a: 3, b: 4, c: 2, k: 2 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 9), c: r.int(2, 6), k: r.int(1, 7) }),
      work: v => ({ p: v.a * v.b, d: v.a * v.b - (v.a + v.c) * v.k, s: v.a + v.c, q: (v.a + v.c) * v.k, x: v.k + 1 }),
      when: v => v.d >= 1,
      hint: '<p>Gather $x$ on the side where its coefficient stays positive.</p>',
      explanation: '$-@ax + @p < @cx + @d$ gives $@q < @sx$, so $x > @k$ and the smallest integer is $@x$.',
      check: v => -v.a * (v.x - v.b) < v.c * v.x + v.d && !(-v.a * (v.k - v.b) < v.c * v.k + v.d),
      slips: [
        [v => v.k, 'At that value the two sides are equal, and the sign is strict.'],
        [v => Math.floor((-v.p - v.d) / v.s) + 1, 'The factor $-@a$ multiplies $-@b$ too, and that product is positive.']
      ]
    },
    {
      question: 'You must travel $@d$ km in at most $@t$ hours. What is the lowest average speed in km/h that works?',
      first: { x: 60, t: 2.5 },
      draw: r => ({ x: 5 * r.int(8, 22), t: r.pick([1.5, 2, 2.5, 3, 3.5, 4, 5]) }),
      work: (v, w) => ({ d: w.round(v.x * v.t, 2) }),
      when: v => whole(v.d),
      hint: '<p>Time is distance divided by speed.</p>',
      explanation: S`$\frac{@d}{v} \le @t$ with $v > 0$ gives $v \ge @d \div @t = @x$.`,
      check: v => v.d / v.x === v.t,
      slips: [[v => v.d * v.t, 'Speed is distance divided by time.']]
    }
  ];

  numbers['beginning-algebra::systems-linear'] = [
    {
      question: 'Solve: $x + y = @s$, $x - y = @d$. $x =$?',
      first: { x: 7, y: 3 },
      draw: r => ({ x: r.int(4, 15), y: r.int(1, 12) }),
      work: v => ({ s: v.x + v.y, d: v.x - v.y, t: 2 * v.x }),
      when: v => v.x > v.y,
      explanation: S`Add: $2x = @t \Rightarrow x = @x$.`,
      slips: [
        [v => v.y, 'That is the value of $y$. The question asks for $x$.'],
        [v => v.t, 'Adding the equations gives $2x$. Halve it.']
      ]
    },
    {
      question: 'Solve: $x + y = @s$, $y = @b$. $x =$?',
      first: { x: 3, b: 2 },
      draw: r => ({ x: r.int(2, 14), b: r.int(2, 12) }),
      work: v => ({ s: v.x + v.b }),
      explanation: S`Substitute: $x + @b = @s \Rightarrow x = @x$.`,
      slips: [[v => v.s + v.b, 'Put $@b$ in place of $y$, then subtract it from both sides.']]
    },
    {
      question: 'Solve: $y = @mx$, $@ax + y = @c$. $x =$?',
      first: { m: 3, a: 2, x: 3 },
      draw: r => ({ m: r.int(2, 6), a: r.int(2, 6), x: r.int(2, 9) }),
      work: v => ({ s: v.a + v.m, c: (v.a + v.m) * v.x, y: v.m * v.x }),
      explanation: S`$@ax + @mx = @c \Rightarrow @sx = @c \Rightarrow x = @x$. $y = @y$.`,
      slips: [
        [v => v.c / v.a, 'The $y$ term stays in the equation. Put $@mx$ in its place.'],
        [v => v.y, 'That is the value of $y$. The question asks for $x$.']
      ]
    },
    {
      question: 'System: $@ax + y = @c$, $x - y = @d$. Find $y$:',
      first: { a: 2, p: 3, x: 1 },
      draw: r => ({ a: r.int(2, 4), p: r.int(2, 9), x: r.int(1, 8) }),
      work: v => ({ c: v.a * v.p + v.x, d: v.p - v.x, t: v.a + 1, u: (v.a + 1) * v.p, q: v.a * v.p }),
      when: v => v.d >= 1,
      explanation: S`Add: $@tx = @u \Rightarrow x = @p$. Then $y = @c - @q = @x$.`,
      slips: [
        [v => v.p, 'That is the value of $x$. Put it into one equation to get $y$.'],
        [v => v.d - v.p, 'In $x - y = @d$ the $y$ has a minus sign. Solve that line for $y$ with care.']
      ]
    },
    {
      question: 'A show sells $@n$ tickets: adults pay $@p$ dollars and children pay $@q$. Sales total $@s$ dollars. How many adult tickets were sold?',
      first: { n: 300, p: 12, q: 5, x: 150 },
      draw: r => ({ n: 50 * r.int(2, 10), p: r.int(9, 20), q: r.int(3, 8), x: 10 * r.int(3, 30) }),
      work: v => ({ s: v.p * v.x + v.q * (v.n - v.x), d: v.p - v.q, e: (v.p - v.q) * v.x }),
      when: v => v.x <= v.n - 30 && v.d >= 2,
      hint: '<p>Write one equation for tickets and one for money.</p>',
      explanation: '$a + c = @n$ and $@pa + @qc = @s$. Substituting $c = @n - a$ gives $@da = @e$, so $a = @x$.',
      slips: [
        [v => v.n - v.x, 'That is the number of child tickets.'],
        [(v, w) => w.round(v.s / (v.p + v.q), 1), 'The two ticket counts differ. Write the children as $@n - a$.']
      ]
    },
    {
      question: S`You mix a $@l\%$ salt solution with a $@h\%$ one to get $@n$ liters at $@m\%$. How many liters of the $@h\%$ solution do you use?`,
      first: { l: 10, h: 40, n: 10, x: 4 },
      draw: r => ({ l: 5 * r.int(1, 4), h: 5 * r.int(6, 12), n: r.int(5, 30), x: r.int(2, 20) }),
      work: (v, w) => { const m = w.round(v.l + (v.h - v.l) * v.x / v.n, 4); return { m, a: w.round(v.l / 100, 2), b: w.round(v.h / 100, 2), c: w.round(m * v.n / 100, 4), d: w.round((v.h - v.l) / 100, 2), e: w.round((v.h - v.l) * v.x / 100, 4) }; },
      when: v => whole(v.m) && v.x < v.n && 2 * v.x !== v.n,
      hint: '<p>One equation for total liters, one for liters of salt.</p>',
      explanation: '$x + y = @n$ and $@ax + @by = @c$. Then $@dy = @e$, so $y = @x$.',
      slips: [[v => v.n - v.x, S`That is the amount of the $@l\%$ solution. The question asks for the other one.`]]
    },
    {
      question: 'Two numbers are in the ratio $@a:@b$. Adding $@d$ to each makes the ratio $@b:@e$. What is the smaller original number?',
      first: { a: 3, j: 1, k: 6 },
      draw: r => ({ a: r.int(2, 6), j: 1, k: r.int(2, 15) }),
      work: v => ({ b: v.a + v.j, e: v.a + 2 * v.j, d: v.k * v.j, x: v.a * v.k }),
      hint: '<p>Write the numbers as $@ak$ and $@bk$.</p>',
      explanation: S`$@e(@ak + @d) = @b(@bk + @d)$ gives $k = @k$, so the smaller number is $@a \cdot @k = @x$. Adding the same amount changes a ratio.`,
      check: v => (v.x + v.d) * v.e === (v.b * v.k + v.d) * v.b,
      slips: [
        [v => v.k, 'That is one part. The smaller number has $@a$ parts.'],
        [v => v.b * v.k, 'That is the larger number. The question asks for the smaller one.']
      ]
    },
    {
      question: 'A and B together finish a job in $@t$ days. Instead, A works alone for $@p$ days and then B works alone for $@q$ days, which also finishes it. How many days would A need alone?',
      first: { x: 20, b: 30, p: 10 },
      draw: r => { const [x, b] = r.pick([[20, 30], [12, 24], [15, 30], [10, 15], [24, 48], [30, 60], [18, 36], [40, 60], [20, 80], [36, 45]]); return { x, b, p: r.int(2, 30) }; },
      work: (v, w) => { const t = v.x * v.b / (v.x + v.b); const q = w.round(v.b * (v.x - v.p) / v.x, 4); return { t, q, f: w.frac(v.p, t), g: w.frac(t - v.p, t), d: q - v.p }; },
      when: v => v.p < v.t && whole(v.q) && v.d >= 2,
      hint: '<p>Let $a$ and $b$ be the fractions of the job each does per day.</p>',
      explanation: S`$a + b = \frac{1}{@t}$ and $@pa + @qb = 1$. Since $@pa + @pb = @f$, you get $@db = @g$, so $b = \frac{1}{@b}$ and $a = \frac{1}{@x}$. A needs $@x$ days.`,
      check: v => Math.abs(v.p / v.x + v.q / v.b - 1) < 1e-9 && Math.abs(1 / v.x + 1 / v.b - 1 / v.t) < 1e-9,
      slips: [[v => v.b, 'That is the time for B alone. The question asks for A.']]
    },
    {
      question: 'A boat covers $@d$ km downstream in $@t$ hours and returns in $@u$ hours. Its speed in still water and the current are constant. How many hours does a raft need to drift the $@d$ km on the current alone?',
      first: { b: 14, c: 2, d: 48 },
      draw: r => ({ b: r.int(6, 25), c: r.int(2, 5), d: 12 * r.int(2, 20) }),
      work: (v, w) => ({ p: v.b + v.c, q: v.b - v.c, t: w.round(v.d / (v.b + v.c), 4), u: w.round(v.d / (v.b - v.c), 4), x: w.round(v.d / v.c, 4) }),
      when: v => v.q >= 4 && whole(v.t) && whole(v.u) && v.t >= 2 && v.u <= 24 && whole(v.x),
      hint: '<p>Downstream speed is boat plus current, upstream is boat minus current. The raft moves at the speed of the current.</p>',
      explanation: S`$b + c = @p$ and $b - c = @q$, so $c = @c$ km/h. The raft needs $\frac{@d}{@c} = @x$ hours.`,
      slips: [[v => v.x / 2, 'The difference of the two speeds is twice the current.']]
    },
    {
      question: 'The digits of a two-digit number add to $@s$. Swapping the digits makes the number $@d$ larger. What is the original number?',
      first: { t: 4, u: 7 },
      draw: r => ({ t: r.int(1, 7), u: r.int(3, 9) }),
      work: v => ({ s: v.t + v.u, j: v.u - v.t, d: 9 * (v.u - v.t), r: 10 * v.u + v.t, x: 10 * v.t + v.u }),
      when: v => v.j >= 2,
      hint: '<p>Write the number as $10t + u$ and the swapped number as $10u + t$.</p>',
      explanation: S`$t + u = @s$, and $(10u + t) - (10t + u) = @d$ gives $u - t = @j$. So $u = @u$ and $t = @t$, and the number is $10 \cdot @t + @u = @x$. Check: $@r - @x = @d$.`,
      slips: [[v => v.r, 'That is the number after the swap. The original one is smaller.']]
    },
    {
      question: 'Given $2x + y = @s$ and $x + 2y = @t$, find $3x + 3y$ without solving for $x$ and $y$.',
      first: { i: 3, j: 5 },
      draw: r => ({ i: r.int(1, 9), j: r.int(1, 9) }),
      work: v => ({ s: 2 * v.i + v.j, t: v.i + 2 * v.j, x: 3 * (v.i + v.j) }),
      when: v => v.i !== v.j,
      hint: '<p>Look at the sum of the two equations.</p>',
      explanation: 'Adding gives $3x + 3y = @x$.',
      check: v => v.s + v.t === v.x,
      slips: [[v => v.i + v.j, 'That is $x + y$. The question asks for three times as much.']]
    },
    {
      question: 'For which number $k$ does $@ax + ky = @e$, $@bx + @cy = @f$ have no solution?',
      first: { a: 3, m: 2, x: 4, e: 5, f: 1 },
      draw: r => ({ a: r.int(2, 5), m: r.int(2, 4), x: r.int(2, 9), e: r.int(2, 9), f: r.int(1, 9) }),
      work: v => ({ b: v.m * v.a, c: v.m * v.x, n: v.m * v.e }),
      when: v => v.n !== v.f,
      hint: '<p>The left sides must be proportional while the right sides are not.</p>',
      explanation: S`The left sides are proportional when $@a \cdot @c = @bk$, so $k = @x$. Then multiplying the first equation by $@m$ gives $@n$ against $@f$, a contradiction.`,
      slips: [[v => v.c * v.m, 'The ratio is upside down. The $x$ terms and the $y$ terms must change by the same factor.']]
    }
  ];

  numbers['beginning-algebra::linear-functions-slope'] = [
    {
      question: 'Find the y-intercept of $y=@mx+@b$.',
      first: { m: 4, x: 9 },
      draw: r => ({ m: r.int(2, 9), x: r.int(1, 15) }),
      work: v => ({ b: v.x }),
      when: v => v.m !== v.x,
      explanation: 'In $y=mx+b$, the y-intercept is $b=@b$.',
      slips: [[v => v.m, 'That number multiplies $x$, so it is the slope. Set $x = 0$ to find the intercept.']]
    },
    {
      question: 'Find the slope through $(@a,@b)$ and $(@c,@d)$.',
      first: { a: 1, b: 2, h: 3, x: 3 },
      draw: r => ({ a: r.int(1, 5), b: r.int(1, 8), h: r.int(2, 6), x: r.int(2, 6) }),
      work: v => ({ c: v.a + v.h, d: v.b + v.h * v.x }),
      explanation: S`$m=\frac{@d-@b}{@c-@a}=@x$.`,
      slips: [
        [(v, w) => w.slash(1, v.x), 'Slope is the change in $y$ over the change in $x$. Your fraction is upside down.'],
        [v => v.d - v.b, 'That is the change in $y$. Divide it by the change in $x$.']
      ]
    },
    {
      question: 'Write the equation of a line with slope $@m$ and y-intercept $-@b$.',
      first: { m: 5, b: 1 },
      draw: r => ({ m: r.int(2, 9), b: r.int(1, 12) }),
      accept: v => [`y=${v.m}x-${v.b}`, `y = ${v.m}x - ${v.b}`],
      explanation: 'Use $y=mx+b$ with $m=@m$ and $b=-@b$.',
      check: v => v.m * 0 - v.b === -v.b && (v.m * 3 - v.b) - (v.m * 2 - v.b) === v.m,
      slips: [
        [v => `y=${v.m}x+${v.b}`, 'The intercept is negative. Keep its sign in the equation.'],
        [v => `y=-${v.b}x+${v.m}`, 'The slope multiplies $x$, and the intercept stands alone.']
      ]
    },
    {
      question: 'What is the slope of the line through $(-@a, @p)$ and $(@c, -@q)$?',
      first: { a: 2, p: 7, c: 4, t: 2 },
      draw: r => ({ a: r.int(1, 5), p: r.int(1, 9), c: r.int(1, 6), t: r.int(2, 5) }),
      work: v => ({ s: v.c + v.a, e: v.t * (v.c + v.a), q: v.t * (v.c + v.a) - v.p, x: -v.t }),
      when: v => v.q >= 1,
      hint: '<p>Subtract the coordinates in the same order.</p>',
      explanation: S`$m = \frac{-@q - @p}{@c - (-@a)} = \frac{-@e}{@s} = -@t$.`,
      slips: [
        [v => v.t, 'The line falls from left to right. Subtract both coordinates in the same order.'],
        [(v, w) => w.slash(-1, v.t), 'Slope is the change in $y$ over the change in $x$.']
      ]
    },
    {
      question: 'What is the $y$-intercept of the line through $(@a, @b)$ and $(@c, @d)$?',
      first: { m: 2, a: 2, h: 4, x: -1 },
      draw: r => ({ m: r.int(2, 5), a: r.int(2, 4), h: r.int(2, 5), x: r.int(-9, 9) }),
      work: v => ({ b: v.m * v.a + v.x, c: v.a + v.h, d: v.m * (v.a + v.h) + v.x, p: v.m * v.a + v.x }),
      when: v => v.x !== 0 && v.b >= 1,
      hint: '<p>Find the slope, then use one point.</p>',
      explanation: S`$m = @m$, and $@b = @m \cdot @a + b$ gives $b = @x$.`,
      check: v => v.b - (v.d - v.b) / (v.c - v.a) * v.a === v.x,
      slips: [
        [v => v.m, 'That is the slope. Put it into $y = mx + b$ with one of the points.'],
        [v => v.b + v.m * v.a, 'Solve for $b$ by taking the slope term away from $y$.']
      ]
    },
    {
      question: 'A line has slope $-@m$ and passes through $(@a, @b)$. What is $y$ when $x = @c$?',
      first: { m: 1.5, a: 4, b: 20, d: 6 },
      draw: r => ({ m: r.pick([0.5, 1.5, 2, 2.5, 3]), a: r.int(2, 6), b: r.int(12, 40), d: 2 * r.int(1, 5) }),
      work: (v, w) => ({ c: v.a + v.d, p: w.round(v.m * v.d, 2), x: w.round(v.b - v.m * v.d, 2) }),
      hint: '<p>The change in $y$ is slope times change in $x$.</p>',
      explanation: '$x$ increases by $@d$, so $y$ changes by $-@p$ and $@b - @p = @x$.',
      slips: [
        [v => v.b + v.p, 'The slope is negative, so $y$ goes down as $x$ grows.'],
        [(v, w) => w.round(v.b - v.m * v.c, 2), 'Use the change in $x$ from the given point, which is smaller than $@c$.']
      ]
    },
    {
      question: 'Where does $@ax + @by = @c$ cross the $x$-axis? Enter the $x$ value.',
      first: { a: 5, b: 2, x: 4 },
      draw: r => ({ a: r.int(2, 9), b: r.int(2, 9), x: r.int(2, 12) }),
      work: v => ({ c: v.a * v.x }),
      when: v => v.a !== v.b,
      hint: '<p>On the $x$-axis, $y = 0$.</p>',
      explanation: '$@ax = @c$ gives $x = @x$.',
      slips: [[(v, w) => w.round(v.c / v.b, 2), 'That is where the line crosses the $y$-axis. On the $x$-axis, set $y$ to zero.']]
    },
    {
      question: 'A cart at constant velocity is at $@p$ m when $t = @a$ s and at $@q$ m when $t = @b$ s. At what time in seconds does it reach $@g$ m?',
      first: { p: 12, a: 2, h: 5, m: 3, n: 16 },
      draw: r => ({ p: r.int(4, 20), a: r.int(2, 5), h: r.int(2, 6), m: r.int(2, 6), n: r.int(8, 20) }),
      work: v => ({ b: v.a + v.h, q: v.p + v.m * v.h, g: v.p + v.m * v.n, d: v.m * v.n, x: v.a + v.n }),
      when: v => v.n > v.h,
      hint: '<p>Velocity is the slope of position against time. Here you know the output and want the input.</p>',
      explanation: 'The velocity is $@m$ m/s. From $@p$ m the cart has $@d$ m to go, which takes $@n$ s, so it arrives after $@a + @n = @x$ seconds on the clock.',
      slips: [
        [v => v.n, 'That is the travel time after the first reading. Add the time of that reading.'],
        [(v, w) => w.round(v.g / v.m, 2), 'The cart does not start at zero meters. Work from one of the two readings.']
      ]
    },
    {
      question: 'A tank holds $@v$ liters and drains at $@r$ liters per minute. After how many minutes is it empty?',
      first: { r: 15, x: 32 },
      draw: r => ({ r: r.int(6, 25), x: r.int(10, 60) }),
      work: v => ({ v: v.r * v.x }),
      hint: S`<p>Write volume as $@v - @rt$.</p>`,
      explanation: '$@v - @rt = 0$ gives $t = @x$ minutes. The model stops there, since volume cannot be negative.',
      slips: [[v => v.v - v.r, 'That is the volume after one minute. Find how many times $@r$ liters fit into the tank.']]
    },
    {
      question: 'A line through $(@p, @q)$ is parallel to $@ax - @by = @c$. What is its $y$-intercept?',
      first: { p: 1, m: 3, k: 2, c: 5, x: 1 },
      draw: r => ({ p: r.int(1, 4), m: r.int(2, 5), k: r.int(2, 4), c: r.int(1, 9), x: r.int(1, 9) }),
      work: v => ({ q: v.m * v.p + v.x, a: v.m * v.k, b: v.k, r: v.m * v.p }),
      hint: '<p>Parallel lines share a slope.</p>',
      explanation: 'The slope is $@m$, and $@q = @r + b$ gives $b = @x$.',
      slips: [
        [v => v.q - v.a * v.p, 'Solve the given equation for $y$ first. Its slope is not the number in front of $x$.'],
        [v => v.q + v.r, 'Subtract the slope term from $y$ to get $b$.']
      ]
    },
    {
      question: S`A line is perpendicular to a line with slope $\frac@p@q$. What is its slope as a decimal?`,
      first: { p: 4, q: 5 },
      draw: r => ({ p: r.pick([2, 4, 5, 8]), q: r.int(3, 9) }),
      work: (v, w) => ({ x: w.round(-v.q / v.p, 4), g: w.gcd(v.p, v.q) }),
      when: v => v.g === 1,
      hint: '<p>Take the negative reciprocal.</p>',
      explanation: S`$-\frac{@q}{@p} = @x$. The product of the two slopes is $-1$.`,
      slips: [
        [(v, w) => w.round(-v.p / v.q, 4), 'The sign is right. The fraction also has to be turned upside down.'],
        [v => -v.x, 'Perpendicular slopes have opposite signs.']
      ]
    },
    {
      question: 'The points $(@a, @b)$, $(@c, @d)$, and $(@e, k)$ lie on one line. What is $k$?',
      first: { a: 1, b: 2, h: 2, m: 3 },
      draw: r => ({ a: r.int(1, 4), b: r.int(1, 9), h: r.int(2, 4), m: r.int(2, 6) }),
      work: v => ({ c: v.a + v.h, d: v.b + v.m * v.h, e: v.a + 2 * v.h, x: v.b + 2 * v.m * v.h }),
      hint: '<p>Equal slopes between neighboring points.</p>',
      explanation: S`The slope is $@m$, so from $(@c, @d)$ a step of $@h$ in $x$ gives $k = @d + @m \cdot @h = @x$.`,
      slips: [
        [v => v.d + v.m, 'One step of the slope moves $x$ by $1$. The third point lies farther along.'],
        [v => v.d + v.h, 'That adds the step in $x$. Multiply it by the slope first.']
      ]
    },
    {
      question: 'The line $y = -@mx + b$, with $b > 0$, forms a triangle with the two axes. The area of the triangle is $@s$. What is $b$?',
      first: { m: 2, j: 4 },
      draw: r => ({ m: r.int(2, 6), j: r.int(2, 8) }),
      work: v => ({ x: v.m * v.j, s: v.m * v.j * v.j / 2, d: 2 * v.m, t: (v.m * v.j) ** 2 }),
      when: v => whole(v.s),
      hint: '<p>Find both intercepts in terms of $b$. They give the legs of a right triangle.</p>',
      explanation: S`The line crosses the axes at $y = b$ and at $x = \frac{b}{@m}$. The area is $\frac12 \cdot b \cdot \frac{b}{@m} = \frac{b^2}{@d} = @s$, so $b^2 = @t$ and $b = @x$.`,
      check: v => v.x * (v.x / v.m) / 2 === v.s,
      slips: [
        [v => v.t, 'That is $b^2$. Take the square root.'],
        [(v, w) => w.round(v.x / v.m, 4), 'That is the $x$-intercept. The question asks for $b$.']
      ]
    }
  ];

  numbers['beginning-algebra::absolute-value-variation'] = [
    {
      question: 'Solve $|x+@a|=@c$.',
      first: { a: 2, c: 9 },
      draw: r => ({ a: r.int(1, 9), c: r.int(4, 18) }),
      work: v => ({ p: v.c - v.a, q: v.c + v.a }),
      when: v => v.p > 0,
      accept: v => [`${v.p},-${v.q}`, `-${v.q},${v.p}`, `${v.p} and -${v.q}`, `-${v.q} and ${v.p}`],
      explanation: '$x+@a=@c$ gives $x=@p$. $x+@a=-@c$ gives $x=-@q$.',
      check: v => Math.abs(v.p + v.a) === v.c && Math.abs(-v.q + v.a) === v.c,
      slips: [
        [v => `${v.p}`, 'That is one case. The inside of the bars can also equal $-@c$.'],
        [v => `${v.p},-${v.p}`, 'Solve the second case on its own, starting from $x+@a=-@c$.']
      ]
    },
    {
      question: 'If $y=kx$ and $y=@y$ when $x=@a$, find $k$.',
      first: { x: 3, a: 6 },
      draw: r => ({ x: r.int(2, 12), a: r.int(2, 12) }),
      work: v => ({ y: v.x * v.a }),
      explanation: '$@y=@ak$, so $k=@x$.',
      slips: [
        [v => v.y - v.a, 'Direct variation multiplies $x$ by $k$. Undo that with a division.'],
        [(v, w) => w.round(v.a / v.y, 4), 'Divide $y$ by $x$, in that order.']
      ]
    },
    {
      question: 'What is the sum of the solutions of $|x - @a| = @c$?',
      first: { a: 5, c: 8 },
      draw: r => ({ a: r.int(2, 15), c: r.int(3, 20) }),
      work: v => ({ p: v.a + v.c, q: v.c - v.a, x: 2 * v.a }),
      when: v => v.q > 0,
      hint: '<p>Solve both cases.</p>',
      explanation: 'The solutions are $@p$ and $-@q$, with sum $@p + (-@q) = @x$, twice the center.',
      slips: [
        [v => v.p, 'That is one solution. Find the second one and add the two.'],
        [v => 2 * v.c, 'That is the distance between the two solutions. The question asks for their sum.']
      ]
    },
    {
      question: 'What is the larger solution of $|@ax - @b| = @c$?',
      first: { a: 3, h: 2, j: 4 },
      draw: r => ({ a: r.int(2, 7), h: r.int(1, 8), j: r.int(2, 10) }),
      work: v => ({ b: v.a * v.h, c: v.a * v.j, x: v.h + v.j, q: v.j - v.h }),
      when: v => v.q > 0,
      hint: S`<p>Set $@ax - @b = \pm @c$.</p>`,
      explanation: S`$x = \frac{@c + @b}{@a} = @x$ or $x = -@q$, so the larger is $@x$.`,
      slips: [
        [v => -v.q, 'That is the smaller of the two solutions.'],
        [v => v.q, 'To undo “minus $@b$”, add $@b$ to both sides.']
      ]
    },
    {
      question: S`How many integers $x$ satisfy $|x - @a| \le @r$?`,
      first: { a: 2, r: 3 },
      draw: r => ({ a: r.int(1, 9), r: r.int(3, 15) }),
      work: v => ({ l: v.a - v.r, h: v.a + v.r, x: 2 * v.r + 1 }),
      when: v => v.l < 0,
      hint: '<p>Find the interval first.</p>',
      explanation: S`$@l \le x \le @h$ holds $@h - (@l) + 1 = @x$ integers. Both ends count.`,
      slips: [
        [v => v.x - 1, 'Count both ends of the interval and the zero inside it.'],
        [v => v.r, 'That is the distance to one side of the center. The interval reaches to both sides.']
      ]
    },
    {
      question: 'What is the distance on a number line between $-@a$ and $@b$?',
      first: { a: 8, b: 5 },
      draw: r => ({ a: r.int(2, 20), b: r.int(2, 20) }),
      work: v => ({ x: v.a + v.b }),
      when: v => v.a !== v.b,
      hint: '<p>Distance is $|b - a|$.</p>',
      explanation: '$|@b - (-@a)| = @x$.',
      slips: [[v => Math.abs(v.b - v.a), 'The two points lie on opposite sides of zero, so their distances from zero add.']]
    },
    {
      question: '$y$ varies directly with $x$, and $y = @y$ when $x = @a$. What is $y$ when $x = @b$?',
      first: { k: 7, a: 5, b: 12 },
      draw: r => ({ k: r.int(2, 9), a: r.int(2, 9), b: r.int(3, 15) }),
      work: v => ({ y: v.k * v.a, x: v.k * v.b }),
      when: v => v.a !== v.b,
      hint: '<p>Find $k$ first.</p>',
      explanation: S`$k = @k$, so $y = @k \cdot @b = @x$.`,
      slips: [
        [v => v.y + v.b - v.a, 'Direct variation keeps the ratio of $y$ to $x$ fixed. A difference does not do that.'],
        [v => v.k, 'That is the constant $k$. Now use it at the new $x$.']
      ]
    },
    {
      question: '$@n$ equal pumps empty a pit in $@h$ hours. How many hours do $@m$ such pumps need?',
      first: { n: 6, h: 10, m: 15 },
      draw: r => ({ n: r.int(2, 12), h: r.int(4, 24), m: r.int(2, 20) }),
      work: v => ({ j: v.n * v.h, x: v.n * v.h / v.m }),
      when: v => whole(v.x) && v.x >= 2 && v.m !== v.n,
      hint: '<p>Pump-hours stay fixed.</p>',
      explanation: S`The job is $@j$ pump-hours, so $@m$ pumps need $\frac{@j}{@m} = @x$ hours.`,
      slips: [[(v, w) => w.round(v.h * v.m / v.n, 2), 'With a different number of pumps, the time moves the opposite way. Keep the pump-hours fixed.']]
    },
    {
      question: '$y$ varies directly with $x^2$, and $y = @y$ when $x = @a$. What is $y$ when $x = @b$?',
      first: { k: 5, a: 2, b: 5 },
      draw: r => ({ k: r.int(2, 6), a: r.pick([2, 4, 5]), b: r.int(3, 10) }),
      work: (v, w) => ({ y: v.k * v.a * v.a, x: v.k * v.b * v.b, s: w.round(v.b / v.a, 4), t: w.round((v.b / v.a) ** 2, 4) }),
      when: v => v.b > v.a,
      hint: '<p>Find $k$ in $y = kx^2$.</p>',
      explanation: S`$k = @k$, so $y = @k \cdot @b^2 = @x$. Scaling $x$ by $@s$ scales $y$ by $@t$.`,
      slips: [
        [(v, w) => w.round(v.y * v.b / v.a, 2), 'The variation uses the square of $x$.'],
        [v => v.k * v.b, 'You found $k$. Square the new $x$ before you multiply.']
      ]
    },
    {
      question: 'Solve $|x - @a| = |x - @b|$.',
      first: { a: 1, x: 4 },
      draw: r => ({ a: r.int(1, 12), x: r.int(4, 20) }),
      work: v => ({ b: 2 * v.x - v.a }),
      when: v => v.x >= v.a + 2,
      hint: '<p>Which point is equally far from $@a$ and $@b$?</p>',
      explanation: S`The midpoint $x = \frac{@a + @b}{2} = @x$ is the only solution. Thinking in distances beats four sign cases.`,
      slips: [
        [v => v.b - v.a, 'That is the distance between the two numbers. The solution lies halfway between them.'],
        [v => v.a + v.b, 'You added the two points. The middle is half of that sum.']
      ]
    },
    {
      question: 'How many integers $x$ satisfy $|x| + |x - @a| = @a$?',
      first: { a: 4 },
      draw: r => ({ a: r.int(3, 15) }),
      work: v => ({ x: v.a + 1, l: Array.from({ length: v.a + 1 }, (_, i) => i).join(', ') }),
      hint: '<p>Read it as a sum of two distances.</p>',
      explanation: 'The distances to $0$ and to $@a$ add to $@a$ exactly when $x$ lies between them: $@l$. That makes $@a + 1 = @x$ integers.',
      slips: [
        [v => v.a, 'Both endpoints satisfy the equation. Count them both.'],
        [v => 2, 'The endpoints work, and so do the points between them.']
      ]
    },
    {
      question: 'The light level from a small lamp varies inversely with the square of the distance. It is $@e$ lux at $@a$ m. What is it in lux at $@b$ m?',
      first: { a: 2, s: 3, x: 10 },
      draw: r => ({ a: r.int(2, 4), s: r.int(2, 4), x: r.int(3, 20) }),
      work: v => ({ b: v.a * v.s, e: v.x * v.s * v.s, k: v.x * v.s * v.s * v.a * v.a, q: v.a * v.a * v.s * v.s, w: ['Twice', 'Three times', 'Four times'][v.s - 2], f: ['one quarter', 'one ninth', 'one sixteenth'][v.s - 2] }),
      hint: S`<p>Write $E = \frac{k}{d^2}$ and find $k$.</p>`,
      explanation: S`$k = @e \cdot @a^2 = @k$, so $E = \frac{@k}{@q} = @x$ lux. @w the distance leaves @f of the light.`,
      slips: [
        [v => v.x * v.s, 'The distance enters squared. Square the factor by which it grew.'],
        [v => v.e * v.s * v.s, 'A greater distance gives less light, so divide.']
      ]
    }
  ];
})();
