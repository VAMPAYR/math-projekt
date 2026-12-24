/* Changing numbers for beginning-algebra. docs/changing-numbers.md explains the form.
   The first row gives the problem as its author wrote it. */
(window.MathNumbers = window.MathNumbers || {})['beginning-algebra::linear-equations-one-var'] = (() => {
  const S = String.raw;
  return [
    {
      question: 'A taxi charges @f dollars plus @r dollars per kilometer. If the total is @t dollars, how many kilometers were traveled?',
      rows: [{ f: 4, r: 3, t: 22, p: 18, x: 6 }, { f: 5, r: 2, t: 19, p: 14, x: 7 }, { f: 3, r: 4, t: 35, p: 32, x: 8 }, { f: 6, r: 5, t: 51, p: 45, x: 9 }],
      check: v => v.f + v.r * v.x === v.t && v.r * v.x === v.p,
      explanation: S`$@f+@rd=@t$, so $@rd=@p$ and $d=@x$ km. Check: $@f+@r(@x)=@t$ dollars.`,
      slips: [
        [v => v.t / v.r, 'You divided the whole price by $@r$. The first $@f$ dollars are a fixed fee. Take them off, then divide.'],
        [v => v.p, '$@p$ dollars is the part for the distance. Each kilometer costs $@r$ dollars, so one division is left.']
      ]
    },
    {
      question: 'Solve: $x + @a = @b$. $x =$?',
      rows: [{ a: 7, b: 12, x: 5 }, { a: 9, b: 15, x: 6 }, { a: 4, b: 13, x: 9 }, { a: 8, b: 19, x: 11 }],
      check: v => v.x + v.a === v.b,
      explanation: '$x = @b - @a = @x$.',
      slips: [[v => v.a + v.b, 'You added $@a$. To undo “plus $@a$”, subtract $@a$ from both sides.']]
    },
    {
      question: 'Solve: $@ax - @b = 0$. $x =$?',
      rows: [{ a: 3, b: 9, x: 3 }, { a: 4, b: 20, x: 5 }, { a: 6, b: 42, x: 7 }, { a: 5, b: 40, x: 8 }],
      check: v => v.a * v.x === v.b,
      explanation: S`$@ax = @b \Rightarrow x = @x$.`,
      slips: [
        [v => -v.x, 'Check the sign. Adding $@b$ to both sides makes the right side positive.'],
        [v => v.b, 'You have $@ax = @b$. One step is left: divide both sides by $@a$.']
      ]
    },
    {
      question: 'Solve: $@ax + @b = @cx + @d$. $x =$?',
      rows: [{ a: 5, b: 2, c: 3, d: 10, p: 2, q: 8, x: 4 }, { a: 7, b: 3, c: 4, d: 18, p: 3, q: 15, x: 5 }, { a: 9, b: 1, c: 5, d: 25, p: 4, q: 24, x: 6 }, { a: 8, b: 5, c: 6, d: 19, p: 2, q: 14, x: 7 }],
      check: v => v.a * v.x + v.b === v.c * v.x + v.d && v.p === v.a - v.c && v.q === v.d - v.b,
      explanation: S`$@ax - @cx = @d - @b \Rightarrow @px = @q \Rightarrow x = @x$.`,
      slips: [
        [v => (v.d + v.b) / v.p, 'The $@b$ changed sides but kept its sign. Subtract $@b$ from both sides.'],
        [v => v.q / (v.a + v.c), 'You added the $x$ terms. Subtract $@cx$ from both sides, so that $x$ stays on one side.']
      ]
    },
    {
      question: S`Solve: $\frac{x}{@a} + \frac{x}{@b} = @c$. $x =$?`,
      rows: [{ a: 3, b: 4, c: 7, m: 12, p: 4, q: 3, s: 7, t: 84, x: 12 }, { a: 2, b: 3, c: 15, m: 6, p: 3, q: 2, s: 5, t: 90, x: 18 }, { a: 4, b: 5, c: 9, m: 20, p: 5, q: 4, s: 9, t: 180, x: 20 }, { a: 3, b: 5, c: 16, m: 15, p: 5, q: 3, s: 8, t: 240, x: 30 }],
      check: v => v.x / v.a + v.x / v.b === v.c && v.p === v.m / v.a && v.q === v.m / v.b && v.s === v.p + v.q && v.t === v.m * v.c && v.s * v.x === v.t,
      hint: '<p>Multiply everything by @m to clear fractions.</p>',
      explanation: S`$@px + @qx = @t \Rightarrow @sx = @t \Rightarrow x = @x$.`,
      slips: [
        [v => v.c / v.s, 'The right side needs the factor $@m$ too.'],
        [v => v.c * (v.a + v.b) / 2, 'Fractions do not add by their denominators. Multiply every term by $@m$ first.']
      ]
    },
    {
      question: 'Solve: $x - @a = @b$. $x =$?',
      rows: [{ a: 4, b: 9, x: 13 }, { a: 6, b: 8, x: 14 }, { a: 7, b: 5, x: 12 }, { a: 3, b: 14, x: 17 }],
      check: v => v.x - v.a === v.b,
      explanation: 'Add $@a$ to both sides: $x = @x$. Check: $@x - @a = @b$.',
      slips: [[v => v.b - v.a, 'You subtracted $@a$. To undo “minus $@a$”, add $@a$ to both sides.']]
    },
    {
      question: 'Solve: $@a(x - @b) = @c$. $x =$?',
      rows: [{ a: 4, b: 3, c: 20, q: 5, x: 8 }, { a: 3, b: 5, c: 18, q: 6, x: 11 }, { a: 6, b: 2, c: 42, q: 7, x: 9 }, { a: 5, b: 4, c: 45, q: 9, x: 13 }],
      check: v => v.a * (v.x - v.b) === v.c && v.q === v.x - v.b,
      explanation: 'Divide by $@a$: $x - @b = @q$, so $x = @x$.',
      slips: [
        [v => (v.c + v.b) / v.a, 'The $@a$ multiplies the $@b$ too. Divide both sides by $@a$ first.'],
        [v => v.q, 'That is $x - @b$. Add $@b$ to reach $x$.'],
        [v => v.q - v.b, 'After the division you have $x - @b = @q$. Undo “minus $@b$” with an addition.']
      ]
    },
    {
      question: S`After a $@p\%$ increase, a price is $@n$ dollars. What was the original price in dollars?`,
      rows: [{ p: 15, g: 1.15, n: 69, x: 60 }, { p: 25, g: 1.25, n: 50, x: 40 }, { p: 20, g: 1.2, n: 96, x: 80 }, { p: 30, g: 1.3, n: 91, x: 70 }],
      check: v => near(v.g, 1 + v.p / 100) && near(v.g * v.x, v.n),
      explanation: S`$@gp = @n$, so $p = @x$. The $@p\%$ is taken on the original price, so subtracting $@p\%$ of $@n$ would be wrong.`,
      slips: [[v => v.n * (1 - v.p / 100), S`You took $@p\%$ off the new price. The increase was $@p\%$ of the old price, so divide by $@g$.`]]
    },
    {
      question: S`Solve: $\frac{2x - @b}{3} = \frac{x + @c}{2}$. $x =$?`,
      rows: [{ b: 1, c: 4, p: 2, q: 12, x: 14 }, { b: 2, c: 3, p: 4, q: 9, x: 13 }, { b: 3, c: 4, p: 6, q: 12, x: 18 }, { b: 4, c: 5, p: 8, q: 15, x: 23 }],
      check: v => (2 * v.x - v.b) / 3 === (v.x + v.c) / 2 && v.p === 2 * v.b && v.q === 3 * v.c,
      explanation: 'Multiply by $6$: $2(2x - @b) = 3(x + @c)$, so $4x - @p = 3x + @q$ and $x = @x$.',
      slips: [[v => v.b + v.c, 'The factors $2$ and $3$ multiply both terms in each bracket.']]
    },
    {
      question: 'Solve: $@ax = @b$. $x =$?',
      rows: [{ a: 6, b: 42, x: 7 }, { a: 8, b: 72, x: 9 }, { a: 7, b: 56, x: 8 }, { a: 9, b: 54, x: 6 }],
      check: v => v.a * v.x === v.b,
      explanation: 'Divide both sides by $@a$: $x = @x$.',
      slips: [[v => v.b - v.a, '$@ax$ means $@a$ times $x$. Undo it with a division.']]
    },
    {
      question: 'Solve: $@a - @bx = @c$. $x =$?',
      rows: [{ a: 7, b: 2, c: 1, d: 6, x: 3 }, { a: 9, b: 3, c: 3, d: 6, x: 2 }, { a: 17, b: 4, c: 1, d: 16, x: 4 }, { a: 22, b: 3, c: 4, d: 18, x: 6 }],
      check: v => v.a - v.b * v.x === v.c && v.d === v.b * v.x,
      explanation: '$-@bx = -@d$, so $x = @x$. Check: $@a - @d = @c$.',
      slips: [
        [v => -v.x, 'Both sides are negative here. A negative number divided by a negative number is positive.'],
        [v => (v.a + v.c) / v.b, 'Subtract $@a$ from both sides. The right side becomes $@c - @a$.']
      ]
    },
    {
      question: 'Solve: $@ax + @b = @cx - @d$. $x =$?',
      rows: [{ a: 2, b: 5, c: 5, d: 10, s: 15, k: 3, x: 5 }, { a: 3, b: 4, c: 7, d: 8, s: 12, k: 4, x: 3 }, { a: 4, b: 6, c: 9, d: 24, s: 30, k: 5, x: 6 }, { a: 2, b: 9, c: 4, d: 5, s: 14, k: 2, x: 7 }],
      check: v => v.a * v.x + v.b === v.c * v.x - v.d && v.s === v.b + v.d && v.k === v.c - v.a,
      explanation: '$@s = @kx$, so $x = @x$.',
      slips: [
        [v => -v.x, 'The signs switched. Subtract $@ax$ from both sides, so the $x$ terms stay positive.'],
        [v => (v.b - v.d) / v.k, 'Undo “minus $@d$” by adding $@d$ to both sides.']
      ]
    },
    {
      question: S`How many liters of a $@h\%$ acid solution must you add to $@n$ liters of a $@l\%$ solution to get a $@m\%$ solution?`,
      rows: [
        { h: 40, n: 6, l: 10, m: 20, a: 0.6, b: 0.4, c: 0.2, d: 0.2, e: 0.6, x: 3 }, { h: 50, n: 8, l: 20, m: 30, a: 1.6, b: 0.5, c: 0.3, d: 0.2, e: 0.8, x: 4 },
        { h: 60, n: 15, l: 20, m: 30, a: 3, b: 0.6, c: 0.3, d: 0.3, e: 1.5, x: 5 }, { h: 70, n: 12, l: 10, m: 30, a: 1.2, b: 0.7, c: 0.3, d: 0.4, e: 2.4, x: 6 }
      ],
      check: v => near(v.l * v.n + v.h * v.x, v.m * (v.n + v.x)) && near(v.a, v.l * v.n / 100) && near(v.b, v.h / 100) && near(v.c, v.m / 100) && near(v.d, v.b - v.c) && near(v.e, v.c * v.n - v.a),
      explanation: 'Count pure acid: $@a + @bv = @c(@n + v)$, so $@dv = @e$ and $v = @x$ liters.',
      slips: [[v => v.n, S`Equal amounts give the middle of $@l\%$ and $@h\%$. That is stronger than $@m\%$.`]]
    },
    {
      question: S`$@p\%$ of a number is $@b$. What is the number?`,
      rows: [{ p: 30, b: 27, d: 0.3, x: 90 }, { p: 40, b: 28, d: 0.4, x: 70 }, { p: 15, b: 12, d: 0.15, x: 80 }, { p: 60, b: 36, d: 0.6, x: 60 }],
      check: v => near(v.d, v.p / 100) && near(v.d * v.x, v.b),
      explanation: '$@dn = @b$, so $n = @x$.',
      slips: [[v => v.b * v.p / 100, S`You took $@p\%$ of $@b$. Here $@b$ is the result, so the number itself is larger.`]]
    },
    {
      question: 'One hose fills a pool in $@a$ hours. With a second hose also open, filling takes $@b$ hours. How many hours would the second hose need alone?',
      rows: [{ a: 12, b: 4, x: 6 }, { a: 15, b: 6, x: 10 }, { a: 20, b: 4, x: 5 }, { a: 24, b: 8, x: 12 }],
      check: v => near(1 / v.a + 1 / v.x, 1 / v.b),
      explanation: S`Rates add: $\frac{1}{@a} + \frac{1}{t} = \frac{1}{@b}$, so $\frac{1}{t} = \frac{1}{@x}$ and $t = @x$.`,
      slips: [[v => v.a - v.b, 'Hours do not subtract. Compare how much of the pool each hose fills in one hour.']]
    },
    {
      question: 'Two numbers are in the ratio $@a:@b$ and add to $@s$. What is the smaller number?',
      rows: [{ a: 4, b: 7, s: 66, n: 11, k: 6, x: 24 }, { a: 3, b: 5, s: 56, n: 8, k: 7, x: 21 }, { a: 2, b: 7, s: 72, n: 9, k: 8, x: 16 }, { a: 5, b: 8, s: 65, n: 13, k: 5, x: 25 }],
      check: v => v.n === v.a + v.b && v.n * v.k === v.s && v.a * v.k === v.x,
      explanation: 'Write them as $@ak$ and $@bk$. Then $@nk = @s$, so $k = @k$ and the smaller is $@x$.',
      slips: [
        [v => v.k, 'That is one part. The smaller number has $@a$ of these parts.'],
        [v => v.b * v.k, 'That is the larger number. Read the question once more.']
      ]
    },
    {
      question: S`Solve: $\frac{x}{@a} + @b = @c$. $x =$?`,
      rows: [{ a: 5, b: 3, c: 8, q: 5, x: 25 }, { a: 4, b: 2, c: 9, q: 7, x: 28 }, { a: 3, b: 5, c: 11, q: 6, x: 18 }, { a: 6, b: 1, c: 5, q: 4, x: 24 }],
      check: v => v.x / v.a + v.b === v.c && v.q === v.c - v.b,
      explanation: S`$\frac{x}{@a} = @q$, so $x = @x$.`,
      slips: [
        [v => v.q / v.a, 'The $x$ is divided by $@a$. Undo that with a multiplication.'],
        [v => v.a * v.c - v.b, 'Take away the $@b$ first, then multiply by $@a$.']
      ]
    },
    {
      question: 'Solve: $3(x - @a) - 2(x + @b) = 4x + @c$. $x =$?',
      rows: [{ a: 2, b: 1, c: 1, p: 8, s: 9, x: -3 }, { a: 1, b: 3, c: 3, p: 9, s: 12, x: -4 }, { a: 2, b: 2, c: 5, p: 10, s: 15, x: -5 }, { a: 1, b: 1, c: 1, p: 5, s: 6, x: -2 }],
      check: v => 3 * (v.x - v.a) - 2 * (v.x + v.b) === 4 * v.x + v.c && v.p === 3 * v.a + 2 * v.b && v.s === v.p + v.c,
      explanation: 'The left side is $x - @p$. Then $x - @p = 4x + @c$ gives $-@s = 3x$, so $x = @x$.',
      slips: [
        [v => -v.x, 'Check the sign in the last step: $-@s = 3x$.'],
        [v => -(3 * v.a - 2 * v.b + v.c) / 3, 'The minus sign in front of $2(x + @b)$ changes both signs in the bracket.']
      ]
    },
    {
      question: S`Solve: $\frac{x}{@a} = @b$. $x =$?`,
      rows: [{ a: 3, b: 9, x: 27 }, { a: 4, b: 8, x: 32 }, { a: 6, b: 7, x: 42 }, { a: 5, b: 9, x: 45 }],
      check: v => v.x / v.a === v.b,
      explanation: 'Multiply both sides by $@a$: $x = @x$.',
      slips: [[v => v.b / v.a, 'You divided once more. Undo a division with a multiplication.']]
    },
    {
      question: 'Three consecutive integers add to $@s$. What is the smallest?',
      rows: [{ s: 96, p: 93, x: 31 }, { s: 72, p: 69, x: 23 }, { s: 111, p: 108, x: 36 }, { s: 57, p: 54, x: 18 }],
      check: v => 3 * v.x + 3 === v.s && v.p === 3 * v.x,
      explanation: '$n + (n+1) + (n+2) = @s$ gives $3n = @p$, so $n = @x$.',
      slips: [
        [v => v.s / 3, 'That is the middle number. The question asks for the smallest.'],
        [v => v.x + 2, 'That is the largest of the three. The question asks for the smallest.']
      ]
    },
    {
      question: 'Solve: $@ax + @b = @c$. $x =$?',
      rows: [{ a: 2, b: 1, c: 15, d: 14, x: 7 }, { a: 3, b: 2, c: 17, d: 15, x: 5 }, { a: 4, b: 3, c: 27, d: 24, x: 6 }, { a: 5, b: 4, c: 44, d: 40, x: 8 }],
      check: v => v.a * v.x + v.b === v.c && v.d === v.a * v.x,
      explanation: '$@ax = @d$, so $x = @x$.',
      slips: [
        [v => (v.c + v.b) / v.a, 'Undo “plus $@b$” by subtracting $@b$ from both sides.'],
        [v => v.d, 'You have $@ax = @d$. Divide both sides by $@a$ to finish.']
      ]
    },
    {
      question: 'Solve: $@a(x - @b) + @cx = @d$. $x =$?',
      rows: [{ a: 0.2, b: 5, c: 0.5, d: 6, p: 1, s: 0.7, t: 7, x: 10 }, { a: 0.3, b: 10, c: 0.2, d: 7, p: 3, s: 0.5, t: 10, x: 20 }, { a: 0.4, b: 5, c: 0.1, d: 13, p: 2, s: 0.5, t: 15, x: 30 }, { a: 0.5, b: 4, c: 0.3, d: 38, p: 2, s: 0.8, t: 40, x: 50 }],
      check: v => near(v.a * (v.x - v.b) + v.c * v.x, v.d) && near(v.p, v.a * v.b) && near(v.s, v.a + v.c) && v.t === v.d + v.p,
      explanation: '$@ax - @p + @cx = @d$, so $@sx = @t$ and $x = @x$.',
      slips: [[v => (v.d + v.b) / v.s, 'The $@a$ multiplies the $@b$ as well.']]
    },
    {
      question: 'Solve: $@a + x = @b$. $x =$?',
      rows: [{ a: 5, b: 2, x: -3 }, { a: 9, b: 4, x: -5 }, { a: 8, b: 1, x: -7 }, { a: 6, b: 2, x: -4 }],
      check: v => v.a + v.x === v.b,
      explanation: 'Subtract $@a$: $x = @x$.',
      slips: [
        [v => -v.x, 'Check the sign. $@a$ is already more than $@b$, so $x$ has to pull the sum down.'],
        [v => v.a + v.b, 'Undo “plus $@a$” by subtracting $@a$ from both sides.']
      ]
    },
    {
      question: 'Plan A costs $@a$ dollars plus $@b$ dollars per minute. Plan B costs $@c$ dollars plus $@d$ dollars per minute. After how many minutes do they cost the same?',
      rows: [
        { a: 20, b: '0.15', c: 35, d: '0.10', e: '0.05', f: 15, x: 300 }, { a: 10, b: '0.20', c: 22, d: '0.14', e: '0.06', f: 12, x: 200 },
        { a: 15, b: '0.25', c: 35, d: '0.20', e: '0.05', f: 20, x: 400 }, { a: 12, b: '0.18', c: 30, d: '0.06', e: '0.12', f: 18, x: 150 }
      ],
      check: v => near(v.a + v.b * v.x, v.c + v.d * v.x) && near(v.e, v.b - v.d) && v.f === v.c - v.a,
      explanation: '$@a + @bm = @c + @dm$ gives $@em = @f$, so $m = @x$.',
      slips: [[v => v.f / v.b, 'Both plans charge per minute. Use the difference between their prices per minute.']]
    },
    {
      question: 'Solve: $-@ax = @b$. $x =$?',
      rows: [{ a: 4, b: 28, x: -7 }, { a: 3, b: 24, x: -8 }, { a: 6, b: 54, x: -9 }, { a: 5, b: 30, x: -6 }],
      check: v => -v.a * v.x === v.b,
      explanation: 'Divide both sides by $-@a$: $x = @x$.',
      slips: [[v => -v.x, 'A negative number times $x$ gives a positive result here. Which sign must $x$ have?']]
    },
    {
      question: 'Ana is $@k$ times as old as Ben. In $@n$ years, Ana will be twice as old as Ben. How old is Ben now?',
      rows: [{ k: 3, n: 12, a: 36, c: 48, d: 24, x: 12 }, { k: 4, n: 10, a: 20, c: 30, d: 15, x: 5 }, { k: 5, n: 12, a: 20, c: 32, d: 16, x: 4 }, { k: 4, n: 16, a: 32, c: 48, d: 24, x: 8 }],
      check: v => v.a === v.k * v.x && v.c === v.a + v.n && v.d === v.x + v.n && v.c === 2 * v.d,
      explanation: '$@kb + @n = 2(b + @n)$ gives $b = @x$. Check: ages $@a$ and $@x$ become $@c$ and $@d$.',
      slips: [
        [v => v.a, 'That is the age of Ana. The question asks for Ben.'],
        [v => v.d, 'That is the age of Ben in $@n$ years. The question asks for his age now.']
      ]
    },
    {
      question: 'Solve: $@ax - @b = @cx + @d$. $x =$?',
      rows: [{ a: 8, b: 3, c: 5, d: 12, k: 3, s: 15, x: 5 }, { a: 7, b: 2, c: 3, d: 26, k: 4, s: 28, x: 7 }, { a: 9, b: 5, c: 4, d: 15, k: 5, s: 20, x: 4 }, { a: 6, b: 1, c: 4, d: 17, k: 2, s: 18, x: 9 }],
      check: v => v.a * v.x - v.b === v.c * v.x + v.d && v.k === v.a - v.c && v.s === v.b + v.d,
      explanation: '$@kx = @s$, so $x = @x$.',
      slips: [
        [v => (v.d - v.b) / v.k, 'Undo “minus $@b$” by adding $@b$ to both sides.'],
        [v => v.s / (v.a + v.c), 'You added the $x$ terms. Subtract $@cx$ from both sides.']
      ]
    },
    {
      question: S`A price rises by $@p\%$. By what percent must the new price fall to return to the start?`,
      rows: [{ p: 25, g: 1.25, f: 0.2, x: 20 }, { p: 100, g: 2, f: 0.5, x: 50 }, { p: 150, g: 2.5, f: 0.6, x: 60 }, { p: 300, g: 4, f: 0.75, x: 75 }],
      check: v => near(v.g, 1 + v.p / 100) && near(v.g * (1 - v.f), 1) && near(v.x, 100 * v.f),
      explanation: S`With $f$ the fraction removed, $@g(1 - f) = 1$, so $f = @f$, which is $@x\%$.`,
      slips: [[v => v.p, S`$@p\%$ of the new price is more than $@p\%$ of the old price. Start from $100$ dollars and try it.`]]
    },
    {
      question: 'Solve: $@ax + @b = @c$. $x =$?',
      rows: [{ a: 0.25, b: 2, c: 5, d: 3, x: 12 }, { a: 0.5, b: 3, c: 10, d: 7, x: 14 }, { a: 0.2, b: 1, c: 4, d: 3, x: 15 }, { a: 0.25, b: 1, c: 5, d: 4, x: 16 }],
      check: v => near(v.a * v.x + v.b, v.c) && v.d === v.c - v.b,
      explanation: '$@ax = @d$, so $x = @x$.',
      slips: [
        [v => v.d * v.a, 'You multiplied by $@a$. The $x$ has the factor $@a$, so divide by $@a$.'],
        [v => (v.c + v.b) / v.a, 'Undo “plus $@b$” by subtracting $@b$ from both sides.']
      ]
    },
    {
      question: 'Machine A does a job in $@a$ hours and machine B in $@b$ hours. A runs alone for $@c$ hours, then both run together. How many more hours until the job is done? Give $1$ decimal place.',
      rows: [{ a: 10, b: 15, c: 4, d: 0.4, e: 0.6, h: 6, x: 3.6 }, { a: 20, b: 30, c: 6, d: 0.3, e: 0.7, h: 12, x: 8.4 }, { a: 10, b: 40, c: 3, d: 0.3, e: 0.7, h: 8, x: 5.6 }, { a: 5, b: 20, c: 2, d: 0.4, e: 0.6, h: 4, x: 2.4 }],
      check: v => near(v.d, v.c / v.a) && near(v.e, 1 - v.d) && near(1 / v.a + 1 / v.b, 1 / v.h) && near(v.e * v.h, v.x),
      explanation: S`A finishes $@d$ of the job. The remaining $@e$ goes at $\frac{1}{@a} + \frac{1}{@b} = \frac{1}{@h}$ per hour, so $@e \times @h = @x$ hours.`,
      slips: [[v => v.h, 'Together they need $@h$ hours for a whole job. Part of the job is already done.']]
    },
    {
      question: S`A shop takes $@p\%$ off a coat and then subtracts an $8$ dollar coupon. You pay $@t$ dollars. What was the original price in dollars?`,
      rows: [{ p: 25, g: 0.75, t: 52, s: 60, x: 80 }, { p: 20, g: 0.8, t: 64, s: 72, x: 90 }, { p: 40, g: 0.6, t: 34, s: 42, x: 70 }, { p: 50, g: 0.5, t: 42, s: 50, x: 100 }],
      check: v => near(v.g, 1 - v.p / 100) && near(v.g * v.x - 8, v.t) && v.s === v.t + 8,
      explanation: '$@gp - 8 = @t$, so $@gp = @s$ and $p = @x$.',
      slips: [
        [v => (v.t - 8) / v.g, 'You paid less because of the coupon. Undo it by adding $8$ back.'],
        [v => v.s, S`$@s$ dollars is the price after the $@p\%$ discount. One step is left.`]
      ]
    },
    {
      question: S`You mix $@n$ kg of an alloy that is $@l\%$ copper with $x$ kg of an alloy that is $@h\%$ copper. The result is $@m\%$ copper. What is $x$, in kg?`,
      rows: [
        { n: 2, l: 35, h: 80, m: 50, a: 0.7, b: 0.8, c: 0.5, d: 0.3, e: 0.3, x: 1 }, { n: 3, l: 40, h: 70, m: 60, a: 1.2, b: 0.7, c: 0.6, d: 0.1, e: 0.6, x: 6 },
        { n: 4, l: 30, h: 90, m: 50, a: 1.2, b: 0.9, c: 0.5, d: 0.4, e: 0.8, x: 2 }, { n: 6, l: 20, h: 80, m: 40, a: 1.2, b: 0.8, c: 0.4, d: 0.4, e: 1.2, x: 3 }
      ],
      check: v => near(v.l * v.n + v.h * v.x, v.m * (v.n + v.x)) && near(v.a, v.l * v.n / 100) && near(v.b, v.h / 100) && near(v.c, v.m / 100) && near(v.d, v.b - v.c) && near(v.e, v.c * v.n - v.a),
      explanation: '$@a + @bx = @c(@n + x)$ gives $@dx = @e$, so $x = @x$ kg.',
      slips: [[v => v.n, S`Equal amounts would give the middle of $@l\%$ and $@h\%$, which is not $@m\%$.`]]
    },
    {
      question: 'Your first three test scores are $@a$, $@b$, and $@c$. What score on the fourth test gives an average of $@m$?',
      rows: [{ a: 72, b: 85, c: 78, m: 82, t: 328, s: 235, x: 93 }, { a: 81, b: 76, c: 88, m: 84, t: 336, s: 245, x: 91 }, { a: 68, b: 90, c: 79, m: 81, t: 324, s: 237, x: 87 }, { a: 77, b: 83, c: 74, m: 80, t: 320, s: 234, x: 86 }],
      check: v => v.s === v.a + v.b + v.c && v.t === 4 * v.m && v.x === v.t - v.s,
      hint: '<p>An average of $@m$ over four tests means a fixed total.</p>',
      explanation: 'The total must be $@t$. The first three add to $@s$, so you need $@x$.',
      slips: [[v => v.m, 'The first three scores average less than $@m$, so the fourth has to lift them.']]
    }
  ];

  function near(a, b) { return Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)); }
})();
